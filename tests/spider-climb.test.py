"""Run with Python + Playwright Chromium: python tests/spider-climb.test.py."""
from pathlib import Path
import base64,json,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
passed=[]
def check(value,label):
    assert value,label
    passed.append(label)
def game_frame(page):
    return page.locator('#previewFrame').element_handle().content_frame()
def configure(page,mode,fields):
    page.evaluate('''({mode,fields})=>{document.getElementById('gameMode').value=mode; for(const [id,value] of Object.entries(fields)) document.getElementById(id).value=value;toggleTaskInputs();generateCode();}''',dict(mode=mode,fields=fields))
    page.wait_for_timeout(250)
    f=game_frame(page);f.locator('#btn-start').click();return f
def open_task(f):
    f.evaluate('''()=>{const d=game.allDots.find(d=>d.isReal&&!d.done);game.spideyX=d.x;game.spideyY=d.y;game.updateSpidey();game.checkProximity();}''')
    f.locator('.elt-space-btn').click()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--allow-file-access-from-files'])
    context=browser.new_context(viewport={'width':1440,'height':1000})
    context.route('https://**',lambda route:route.abort())
    page=context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto((ROOT/'builders/spider-climb/index.html').as_uri());page.wait_for_timeout(1200)
    check(not errors,'Builder initializes without JavaScript errors')
    check(page.locator('.task-card').count()==3,'Three supplied tasks are editable')
    check(not page.locator('#validation').inner_text(),'Default project validates')
    original_html=page.locator('#previewFrame').get_attribute('srcdoc')
    check('https://' not in re.sub(r'/\*.*?\*/','',original_html,flags=re.S),'Default game contains no external dependencies')
    check('data:font/' in original_html and 'data:image/' in original_html,'Artwork and fonts are embedded')
    f=game_frame(page);f.locator('#btn-start').click()
    check(f.evaluate('game.allDots.length===15 && game.allDots.filter(d=>d.isReal).length===3 && game.lives===3'),'Original grid, task count and lives')
    before=f.evaluate('game.spideyY');f.locator('#elt-app').focus();page.keyboard.down('ArrowUp');page.wait_for_timeout(180);page.keyboard.up('ArrowUp')
    check(f.evaluate('game.spideyY')<before,'Arrow key movement')
    before=f.evaluate('game.spideyX');f.locator('.elt-dbtn.right').dispatch_event('pointerdown');page.wait_for_timeout(100);f.locator('.elt-dbtn.right').dispatch_event('pointerup')
    check(f.evaluate('game.spideyX')>before,'Pointer controls move and stop the character')
    f.evaluate('''()=>{let d=game.allDots.find(d=>!d.isReal);game.spideyX=d.x;game.spideyY=d.y;game.checkProximity();game.triggerSpace();}''')
    check(f.evaluate('game.tasksCompleted===0 && game.allDots.some(d=>!d.isReal&&d.done)'),'Empty dots clear without scoring')
    for i in range(3):
        open_task(f)
        if i==0:
            wrong=f.evaluate('game.currentNearDot.task.w[0]');f.get_by_role('button',name=wrong,exact=True).click();check(f.evaluate('game.lives===2 && game.tasksCompleted===0'),'Wrong choice costs one life and retries')
        answer=f.evaluate('game.currentNearDot.task.c');f.get_by_role('button',name=answer,exact=True).click();page.wait_for_timeout(700)
    check(f.evaluate('game.tasksCompleted===3 && !game.isPlaying && !document.getElementById("screen-win").classList.contains("elt-hidden")'),'Completing all tasks wins with original animation')
    f.locator('#btn-win-restart').click();check(f.evaluate('game.tasksCompleted===0 && game.lives===3 && game.spideyY===95'),'Victory restart resets progress')
    open_task(f)
    for i in range(3):f.get_by_role('button',name=f.evaluate('game.currentNearDot.task.w[0]'),exact=True).click();page.wait_for_timeout(100)
    page.wait_for_timeout(550);check(f.locator('#screen-over').is_visible(),'Zero lives shows defeat');f.locator('#btn-try').click();check(f.evaluate('game.lives===3'),'Defeat restart restores lives')
    f=configure(page,'fill',{'fillQList':'Type the word','fillAList':'Hello'})
    open_task(f);f.locator('.elt-input-text').fill('  HELLO  ');f.locator('.elt-input-text').press('Enter');page.wait_for_timeout(700)
    check(f.evaluate('game.tasksCompleted===1'),'Typed answers preserve case and outer-whitespace rules and Enter submission')
    f=configure(page,'discuss',{'simpleList':'Tell us a story.'});open_task(f);f.locator('.elt-btn-custom-check').click();page.wait_for_timeout(700)
    check(f.evaluate('game.tasksCompleted===1'),'Discussion completion')
    f=configure(page,'unscramble',{'unscrambleQList':'Build a sentence','unscrambleAList':'We like cats'})
    open_task(f)
    for word in ['cats','like','We']:f.locator('.elt-word-bank .elt-word').filter(has_text=re.compile('^'+word+'$')).click()
    f.locator('.elt-btn-custom-check').click();page.wait_for_timeout(550)
    check(f.evaluate('game.lives===2 && document.querySelector(".elt-word-bank").children.length===3'),'Wrong word order loses a life and returns tokens')
    for word in ['We','like','cats']:f.locator('.elt-word-bank .elt-word').filter(has_text=re.compile('^'+word+'$')).click()
    f.locator('.elt-btn-custom-check').click();page.wait_for_timeout(700);check(f.evaluate('game.tasksCompleted===1'),'Correct word order wins')
    # Adversarial teacher text remains literal in HTML and JS contexts.
    text='O\'Brien "&" <script>window.injected=1</script>'
    f=configure(page,'fill',{'fillQList':text,'fillAList':'yes','gameTitle':text,'btnStartText':text,'btnCheckText':text,'winText':text})
    check(f.locator('.elt-title-huge').inner_text()==text,'Titles preserve quotes and markup as literal text')
    open_task(f);check(f.locator('#lbl-question').inner_text()==text and not f.evaluate('window.injected'),'Task text cannot execute markup')
    embed=page.locator('#generated-code').input_value();html=page.locator('#previewFrame').get_attribute('srcdoc')
    host=context.new_page();host.set_content(embed);host.wait_for_timeout(500);ef=host.frames[1]
    check(host.locator('iframe').get_attribute('srcdoc')==html and host.locator('iframe').get_attribute('src') is None,'Escaped srcdoc round-trips to the exact preview document')
    ef.locator('#btn-start').click();open_task(ef);ef.locator('.elt-input-text').fill('yes');ef.locator('.elt-btn-custom-check').click();host.wait_for_timeout(700)
    check(ef.evaluate('game.tasksCompleted===1 && !window.injected'),'Sandboxed exported iframe plays independently with network blocked')
    page.evaluate('''()=>{document.getElementById('gameMode').value='quiz';toggleTaskInputs();}''')
    page.locator('[onclick*="tab-questions"]').click()
    page.locator('#task-cards button').filter(has_text='+ Add task').click();check(page.locator('.task-card').count()==4,'Add task')
    page.locator('.task-card input').first.fill('Edited question');page.locator('.task-card button').last.click();page.wait_for_timeout(900)
    check(page.locator('.task-card').count()==3 and page.locator('#qList').input_value().startswith('Edited question'),'Edit and delete preserve remaining content')
    page.evaluate('''()=>{document.getElementById('qList').value=Array(16).fill('Q').join('\\n');document.getElementById('aList').value=Array(16).fill('Yes | No').join('\\n');generateCode();}''')
    check(page.locator('#downloadHtmlBtn').is_disabled() and not page.locator('#generated-code').input_value(),'More than 15 tasks blocks export without silent truncation')
    page.on('dialog',lambda d:d.accept());page.locator('#reset-content').click();page.wait_for_timeout(200)
    check(page.locator('#gameTitle').input_value()=='SPIDER CLIMB: TENSES' and page.locator('.task-card').count()==3,'Reset restores supplied content and settings')
    page.evaluate("document.getElementById('imgSpider').value='https://example.com/custom.png';generateCode()")
    check(page.locator('#copyIframeBtn').is_disabled(),'Custom remote images cannot escape self-contained export validation')
    page.locator('#file-spider').set_input_files({'name':'icon.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a54sAAAAASUVORK5CYII=')});page.wait_for_timeout(1000)
    check(page.locator('#imgSpider').input_value().startswith('data:image/png;base64,') and not page.locator('#copyIframeBtn').is_disabled(),'Image upload is embedded and re-enables export')
    configure(page,'unscramble',{'unscrambleQList':'Saved prompt','unscrambleAList':'Saved answer'})
    with page.expect_download() as download:page.evaluate('saveProject()')
    project=json.loads(Path(download.value.path()).read_text())
    check(project['unscrambleQList']=='Saved prompt' and project['unscrambleAList']=='Saved answer','Project save preserves sentence-order prompts and answers')
    page.locator('#reset-content').click()
    page.locator('#file-project').set_input_files({'name':'project.json','mimeType':'application/json','buffer':json.dumps(project).encode()});page.wait_for_timeout(1100)
    check(page.locator('#gameMode').input_value()=='unscramble' and page.locator('.task-card input').first.input_value()=='Saved prompt','Project load restores content and task cards')
    with page.expect_download() as download:page.locator('#downloadHtmlBtn').click()
    downloaded=Path(download.value.path()).read_text()
    check(downloaded==page.locator('#previewFrame').get_attribute('srcdoc'),'Downloaded HTML equals live preview')
    page.locator('#reset-content').click();page.wait_for_timeout(200)
    # Compare generated game against the decoded supplied source using identical bundled resources.
    bundle=json.loads((ROOT/'builders/spider-climb/assets/bundle.js').read_text().removeprefix('window.SpiderAssets = ').rstrip(';\n'))
    source=(ROOT/'builders/spider-climb/source-original.txt').read_text();import html as html_module
    source=html_module.unescape(source)
    original=context.new_page();original.set_content(source,wait_until='domcontentloaded');original.wait_for_timeout(1000)
    raw=original.locator('#previewFrame').get_attribute('srcdoc');check(bool(raw),'Decoded original generates a playable document')
    # Original font URL contains semicolons; replace the complete import up to closing parenthesis.
    raw=re.sub(r'@import url\(.*?\);',lambda m:bundle['fontCSS'],raw)
    for url,data in bundle['images'].items():raw=raw.replace(url,data)
    ref=context.new_page();ref.set_viewport_size({'width':900,'height':700});ref.set_content(raw);ref.wait_for_timeout(200)
    new=context.new_page();new.set_viewport_size({'width':900,'height':700});new.set_content(original_html);new.wait_for_timeout(200)
    props='''()=>['#elt-app','.elt-title-huge','.elt-btn-huge','.elt-task-board','.elt-dpad','#elt-spidey'].map(sel=>{let e=document.querySelector(sel),s=getComputedStyle(e);return [sel,...['color','fontFamily','fontSize','width','height','padding','borderRadius','backgroundColor','position','top','left','transform'].map(k=>s[k])];})'''
    check(ref.evaluate(props)==new.evaluate(props),'Original and generated default computed visual styles match at 900×700')
    ref.screenshot(path='/tmp/spider-original-game.png');new.screenshot(path='/tmp/spider-generated-game.png')
    page.set_viewport_size({'width':390,'height':900});page.wait_for_timeout(200)
    check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Builder fits a phone viewport')
    page.screenshot(path='/tmp/spider-mobile.png',full_page=True)
    check(not errors,'No runtime errors throughout customization and gameplay')
    print('\n'.join('PASS '+name for name in passed));print(f'{len(passed)} passed')
    browser.close()
