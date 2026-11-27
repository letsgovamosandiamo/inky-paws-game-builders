"""Verify the initial independent copies. Run with Python + Playwright Chromium."""
from pathlib import Path
import hashlib,json,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
PAIRS=[('spider-climb','spider-climb-new','Spider Climb Builder New','#btn-start'),('evolution','evolution-new','Evolution Builder New','#start-btn'),('dungeon-escape','dragon-escape-new','Dragon Escape Builder New','#btn-start'),('jurassic-rpg','jurassic-rpg-new','Jurassic RPG Builder New','#st-b')]
checks=[]
def check(ok,name):
 assert ok,name
 checks.append(name);print('PASS '+name,flush=True)
def frame(page):return page.locator('#previewFrame').element_handle().content_frame()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--allow-file-access-from-files']);context=browser.new_context(viewport={'width':1440,'height':1000});context.route('https://**',lambda r:r.abort())
 gallery=context.new_page();gallery.goto((ROOT/'index.html').as_uri());check(gallery.locator('.open-builder').count()==14,'Gallery contains all fourteen builders')
 for old,new,title,start in PAIRS:
  src=ROOT/'builders'/old;dst=ROOT/'builders'/new
  originals={str(p.relative_to(src)):p for p in src.rglob('*') if p.is_file()};copies={str(p.relative_to(dst)):p for p in dst.rglob('*') if p.is_file()}
  check(originals.keys()==copies.keys(),new+': complete file tree copied')
  check(all(p.read_bytes()==copies[name].read_bytes() for name,p in originals.items() if name not in ['index.html','README.md']),new+': all game code, assets, styles and source archives byte-identical')
  check(all(not p.is_symlink() and p.stat().st_ino!=originals[name].stat().st_ino for name,p in copies.items()),new+': separate files, no symlinks or hard links')
  for name in [old,new]:check(gallery.locator('a[href="builders/'+name+'/index.html"]').count()==1,name+': accessible from gallery')
  pages=[];errors=[]
  for slug in [old,new]:
   page=context.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.goto((ROOT/'builders'/slug/'index.html').as_uri());page.wait_for_timeout(700);pages.append(page)
  original,copy=pages
  check(title in copy.title() and copy.locator('.project-heading h1').text_content()==title,new+': requested builder identity')
  controls="""()=>[...document.querySelectorAll('.editor-panel input,.editor-panel select,.editor-panel textarea')].filter(e=>e.id!=='generated-code').map(e=>[e.tagName,e.id,e.type,e.value,e.checked,[...e.options||[]].map(o=>o.value)])"""
  check(original.evaluate(controls)==copy.evaluate(controls),new+': identical editing controls and default values')
  baseline=original.locator('#previewFrame').get_attribute('srcdoc');check(baseline==copy.locator('#previewFrame').get_attribute('srcdoc'),new+': preview HTML exactly matches original')
  check(original.locator('#generated-code').input_value()==copy.locator('#generated-code').input_value(),new+': iframe export exactly matches original')
  # Only stable shared site styling and gallery links may leave the copy directory.
  local=copy.locator('script[src],link[rel=stylesheet]').evaluate_all("els=>els.map(e=>e.getAttribute('src')||e.getAttribute('href'))")
  check(all(not u.startswith('../') or u=='../flying-quiz/css/builder.css' for u in local),new+': no original-specific implementation dependencies')
  copy.locator('#startTitle' if old=='evolution' else '#gameTitle').fill('Independent NEW content');copy.wait_for_timeout(700)
  check(original.locator('#previewFrame').get_attribute('srcdoc')==baseline and 'Independent NEW content' in copy.locator('#previewFrame').get_attribute('srcdoc'),new+': editing updates only its own live preview')
  host=context.new_page();host.set_content(copy.locator('#generated-code').input_value());embedded=host.locator('iframe').element_handle().content_frame();embedded.locator(start).click()
  check(host.locator('iframe').get_attribute('src') is None and host.locator('iframe').get_attribute('srcdoc')==copy.locator('#previewFrame').get_attribute('srcdoc'),new+': independent offline srcdoc starts and matches preview')
  copy.on('dialog',lambda d:d.accept());copy.locator('#reset-content').click();copy.wait_for_timeout(200);check(copy.locator('#previewFrame').get_attribute('srcdoc')==baseline,new+': reset restores original game')
  frame(original).locator(start).click();check(not errors,new+': original and copy start without JavaScript errors')
  copy.locator('.gallery-link').click();check(copy.url==(ROOT/'index.html').as_uri(),new+': back navigation works')
  for tab in [original,copy,host]:tab.close()
 before=Path('/tmp/builder-copies-before.json')
 if before.exists():check(all(hashlib.sha256((ROOT/f).read_bytes()).hexdigest()==digest for f,digest in json.loads(before.read_text()).items()),'Every pre-existing builder file remains unchanged')
 browser.close()
print(str(len(checks))+' checks passed')
