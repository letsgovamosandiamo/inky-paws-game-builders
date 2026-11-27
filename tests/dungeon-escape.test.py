"""Run with Python + Playwright Chromium: python tests/dungeon-escape.test.py."""
from pathlib import Path
import base64,hashlib,html,io,json,re,wave,sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];passed=[]
def check(ok,name):
 assert ok,name
 passed.append(name);print('PASS '+name,flush=True)
def frame(p):return p.locator('#previewFrame').element_handle().content_frame()
def configure(page,fields):
 page.evaluate('''fields=>{for(const [id,value] of Object.entries(fields))document.getElementById(id).value=value;renderCards();generateCode(true);}''',fields);page.wait_for_timeout(150);return frame(page)
def encounter(page,answer,monster=False,question='Question'):
 f=configure(page,{'qList':question,'aList':answer});task=page.evaluate('getInputs().tasks[0]');f.locator('#btn-start').click()
 f.evaluate('''({task,monster})=>{const cell=game.grid[0][1];cell.hasEncounter=true;cell.isMonster=monster;cell.task=task;}''',{'task':task,'monster':monster})
 f.locator('.cell').nth(1).click();return f
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--allow-file-access-from-files']);context=browser.new_context(viewport={'width':1440,'height':1000});context.route('https://**',lambda r:r.abort())
 page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.goto((ROOT/'builders/dungeon-escape/index.html').as_uri());page.wait_for_timeout(500)
 check(not errors and not page.locator('#validation').inner_text(),'Builder initializes without errors')
 check(page.locator('.task-card').count()==5,'Five supplied questions are editable')
 default=page.locator('#previewFrame').get_attribute('srcdoc');check('https://' not in re.sub(r'/\*.*?\*/','',default,flags=re.S),'Default export is self-contained without external dependencies')
 check(page.evaluate('''async()=>{const values=Object.values(DungeonAssets.media).filter(v=>v.startsWith('data:image'));return (await Promise.all(values.map(src=>new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(i.naturalWidth>0);i.onerror=()=>resolve(false);i.src=src;})))).every(Boolean);}'''),'Every original image decodes')
 check('404' in page.locator('.editor-panel').inner_text(),'Unavailable original sound is explicitly disclosed')
 if '--visual-only' not in sys.argv:
  f=frame(page);f.locator('#btn-start').click()
  check(f.locator('.cell').count()==60 and f.evaluate('game.grid.flat().filter(c=>c.isMonster).length')==7,'Original 10×6 board and exactly seven monsters')
  check(f.evaluate('game.grid[0][0].visited && !game.grid[0][0].hasEncounter && !game.grid[5][9].hasEncounter'),'Start and exit remain encounter-free')
  check(f.evaluate('game.grid.flat().filter(c=>c.hasEncounter).length')==7,'Tasks repeat to populate seven monsters when fewer tasks are supplied')
  f.locator('.cell').nth(22).click();check(f.evaluate('game.px===0&&game.py===0'),'Nonadjacent cell clicks are ignored')
  f.evaluate('game.grid[0][1].hasEncounter=false;game.grid[1][1].hasEncounter=false;game.grid[1][0].hasEncounter=false');f.locator('#game-container').focus();page.keyboard.press('ArrowRight')
  check(f.evaluate('game.px===1&&game.py===0&&game.grid[0][1].visited'),'Arrow keys move and reveal empty cells')
  f.locator('.dbtn').nth(2).dispatch_event('pointerdown');check(f.evaluate('game.py===1'),'Touch direction control moves the player')
  f.locator('.cell').nth(10).click();check(f.evaluate('game.px===0&&game.currentScaleX===-1'),'Adjacent click movement flips the player left')
  f.evaluate('game.requestMove(-1,0)');check(f.evaluate('game.px===0'),'Movement stays within board bounds')
  f.locator('.cell').nth(0).click();check(f.evaluate('game.px===0&&game.py===0'),'Revisiting a cleared cell needs no task')
  # All five modes, including original keyboard navigation and retries.
  f=encounter(page,'Correct | Wrong');check(f.evaluate('game.isModalOpen&&game.px===0'),'Encounter holds movement until solved')
  f.get_by_role('button',name='Wrong',exact=True).click();check(f.evaluate('game.lives===2') and f.locator('.wrong-ans').count()==1,'Wrong quiz answer loses one life with original feedback')
  check(not f.locator('#timer-cont').evaluate('(el)=>el.classList.contains("active")'),'Ordinary tasks are untimed')
  f.evaluate('''()=>{game.currentFocusIdx=game.currentButtons.findIndex(b=>b.textContent==='Correct');game.container.focus();}''');page.keyboard.press('Enter');page.wait_for_timeout(1200)
  check(f.evaluate('game.px===1&&game.grid[0][1].visited&&!game.grid[0][1].hasEncounter'),'Keyboard submission clears the encounter and completes the pending move')
  f=encounter(page,'Hello');f.locator('.fill-input').fill('wrong');f.locator('.fill-input').press('Enter');check(f.evaluate('game.lives===2'),'Wrong typed answer loses one life')
  f.locator('.fill-input').fill('  HELLO  ');f.locator('.fill-input').press('Enter');page.wait_for_timeout(1200);check(f.evaluate('game.px===1'),'Typed answer trims whitespace and ignores case')
  f=encounter(page,'');f.locator('#game-container').focus();page.keyboard.press(' ');page.wait_for_timeout(1200);check(f.evaluate('game.px===1'),'Blank-answer discussion completes with NEXT or Space')
  f=encounter(page,'order:I / like / cats');f.locator('.word-bank-box .word-badge').filter(has_text=re.compile('^I$')).click();f.locator('.word-target-box .word-badge').click();check(f.locator('.word-target-box .word-badge').count()==0,'Word tokens can be returned to the bank')
  for word in ['cats','like','I']:f.locator('.word-bank-box .word-badge').filter(has_text=re.compile('^'+word+'$')).click()
  f.get_by_role('button',name='CHECK',exact=True).click();page.wait_for_timeout(550);check(f.evaluate('game.lives===2') and f.locator('.word-bank-box .word-badge').count()==3,'Wrong word order loses a life and returns the words')
  for word in ['I','like','cats']:f.locator('.word-bank-box .word-badge').filter(has_text=re.compile('^'+word+'$')).click()
  f.get_by_role('button',name='CHECK',exact=True).click();page.wait_for_timeout(1200);check(f.evaluate('game.px===1'),'Correct word order advances')
  f=encounter(page,'+Apple | +Pear | Stone');f.get_by_role('button',name='Apple',exact=True).click();f.get_by_role('button',name='Apple',exact=True).click();check(f.locator('.selected').count()==0,'Multi-select options can be deselected')
  f.get_by_role('button',name='Stone',exact=True).click();f.get_by_role('button',name='CHECK',exact=True).click();check(f.evaluate('game.lives===2') and f.locator('.selected').count()==1,'Incorrect multi-select retains selection for retry, as supplied')
  f.get_by_role('button',name='Stone',exact=True).click();f.get_by_role('button',name='Apple',exact=True).click();f.get_by_role('button',name='Pear',exact=True).click();f.get_by_role('button',name='CHECK',exact=True).click();page.wait_for_timeout(1200);check(f.evaluate('game.px===1'),'All and only correct multi-select choices advance')
  # Original scare stages and timer semantics.
  configure(page,{'timerSec':'3','maxLives':'3'});f=encounter(page,'Hello',True)
  f.locator('.jump-ghost.scare').wait_for();check(f.evaluate('!game.isActive'),'Monster scare locks movement')
  f.locator('.jump-ghost.shrink').wait_for();check(True,'Original scare transitions to shrink')
  f.locator('.jump-ghost.float').wait_for();check(f.locator('#task-box').evaluate('(el)=>el.classList.contains("monster-mode")'),'Floating ghost opens the red timed task')
  f.wait_for_function('game.lives===2',timeout=5000);check(f.locator('#timer-text').inner_text()=='⏳ 0','Timer expiry removes one life')
  page.wait_for_timeout(1200);check(f.evaluate('game.lives===2&&game.isModalOpen'),'Original expired timer stops; learner can continue without a restarted countdown')
  f.locator('.fill-input').fill('Hello');f.locator('.fill-input').press('Enter');page.wait_for_timeout(1200);check(f.evaluate('game.px===1&&game.isActive'),'Correct answer after timeout still advances')
  f=encounter(page,'Answer');
  for _ in range(3):f.locator('.fill-input').fill('wrong');f.locator('.fill-input').press('Enter')
  f.wait_for_function('!document.getElementById("screen-over").classList.contains("hidden")');check(f.locator('#screen-over .res-text').text_content()=='YOU DIED IN THE DARKNESS','Zero lives produces original defeat screen')
  f.locator('#btn-try').click();check(f.evaluate('game.lives===3&&game.px===0&&game.py===0&&game.isActive'),'Defeat restart resets the board, lives and position')
  # Exit picker and completion do not require clearing all tasks.
  page.locator('#miniGridUI .m-cell').nth(1).click();page.wait_for_timeout(450);f=frame(page);f.locator('#btn-start').click();f.locator('.cell').nth(1).click();f.wait_for_function('!document.getElementById("screen-win").classList.contains("hidden")')
  check(f.locator('.door-glow').count()==1 and f.locator('.cell.visited').count()==60,'Reaching chosen exit reveals the board and glows the door')
  check(f.evaluate('game.grid.flat().some(c=>c.hasEncounter)'),'Victory does not require clearing every encounter')
  f.locator('#btn-win-restart').click();check(f.evaluate('!game.container.classList.contains("game-won")&&game.px===0'),'Victory replay restores original board state')
  # Audio upload and original audio invocation, independent of unavailable default URL.
  wav=io.BytesIO()
  with wave.open(wav,'wb') as out:out.setnchannels(1);out.setsampwidth(2);out.setframerate(8000);out.writeframes(b'\x00\x00'*800)
  page.locator('#monsterSound-file').set_input_files({'name':'test.wav','mimeType':'audio/wav','buffer':wav.getvalue()});page.wait_for_timeout(400)
  check(page.locator('#monsterSound').input_value().startswith('data:audio/wav'),'Uploaded audio is embedded')
  page.evaluate('exitX=9;exitY=5;renderMiniGrid();generateCode(true)');page.wait_for_timeout(150);f=frame(page)
  check(f.evaluate('''async src=>new Promise(resolve=>{const audio=new Audio();audio.onloadedmetadata=()=>resolve(audio.duration>0);audio.onerror=()=>resolve(false);audio.src=src;audio.load();})''',page.locator('#monsterSound').input_value()),'Embedded audio decodes in the independent game document')
  f.evaluate("HTMLMediaElement.prototype.play=function(){window.audioPlayed=this.src;return Promise.resolve()}");f.locator('#btn-start').click();f.evaluate("game.grid[0][1].hasEncounter=true;game.grid[0][1].isMonster=true;game.grid[0][1].task={type:'discuss',q:'Speak'}");f.locator('.cell').nth(1).click();check(f.evaluate("window.audioPlayed.startsWith('data:audio/wav')"),'Monster encounter invokes uploaded sound')
  # Text safety and exported iframe.
  text='O\'Brien "&" <script>window.injected=1</script>'
  f=configure(page,{'gameTitle':text,'startText':text,'winText':text,'loseText':text,'lifeImg':text,'qList':text,'aList':'yes'})
  check(f.locator('.title-huge').text_content()==text,'Custom title is safely rendered as literal text')
  embed=page.locator('#generated-code').input_value();document=page.locator('#previewFrame').get_attribute('srcdoc');host=context.new_page();host.set_content(embed);host.wait_for_timeout(200);ef=host.frames[1]
  check(host.locator('iframe').get_attribute('srcdoc')==document and host.locator('iframe').get_attribute('src') is None,'Escaped srcdoc reconstructs the exact preview without external src')
  ef.locator('#btn-start').click();check(ef.locator('.heart').first.text_content()==text and not ef.evaluate('window.injected'),'Life text is literal and cannot execute HTML')
  ef.evaluate('''q=>{const c=game.grid[0][1];c.hasEncounter=true;c.isMonster=false;c.task={type:'fill',q,c:'yes'};}''',text);ef.locator('.cell').nth(1).click();check(ef.locator('#question-text').text_content()==text,'Customized task text survives export')
  ef.locator('.fill-input').fill('yes');ef.locator('.fill-input').press('Enter');host.wait_for_timeout(1200);check(ef.evaluate('game.px===1&&!window.injected'),'Sandboxed iframe runs independently with network blocked')
  page.locator('#new-task-type').select_option('discuss');page.locator('#add-task').click();page.locator('#new-task-type').select_option('fill');page.locator('#add-task').click();check(page.locator('.task-card').count()==3 and page.evaluate('getInputs().tasks[1].type')=='discuss','Adding after a blank discussion answer keeps row alignment')
  page.locator('.task-card input').first.fill('Edited');page.locator('.task-card button').last.click();page.wait_for_timeout(400);check(page.locator('.task-card').count()==2 and page.locator('#qList').input_value().startswith('Edited'),'Task editing and deletion work')
  with page.expect_download() as d:page.evaluate('saveProject()')
  project=Path(d.value.path()).read_bytes();check(project.startswith(b'\xef\xbb\xbf'),'Original BOM-prefixed project format is retained')
  page.on('dialog',lambda d:d.accept());page.locator('#reset-content').click();check(page.locator('.task-card').count()==5,'Reset restores supplied questions and settings')
  page.locator('#projectFile').set_input_files({'name':'project.json','mimeType':'application/json','buffer':project});page.wait_for_timeout(500);check(page.locator('.task-card').count()==2 and page.locator('#gameTitle').input_value()==text,'BOM project round-trip loads custom content successfully')
  with page.expect_download() as d:page.locator('#downloadHtmlBtn').click()
  check(Path(d.value.path()).read_text()==page.locator('#previewFrame').get_attribute('srcdoc'),'HTML download equals preview')
  configure(page,{'bgUrl':'https://example.com/custom.jpg'});check(page.locator('#copyIframeBtn').is_disabled(),'External custom media cannot leak into self-contained export')
  page.locator('#bgUrl-file').set_input_files({'name':'pixel.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a54sAAAAASUVORK5CYII=')});page.wait_for_timeout(400);check(not page.locator('#copyIframeBtn').is_disabled(),'Image upload embeds the image and restores export')
  configure(page,{'qList':'\n'.join(['Q']*59),'aList':'\n'.join(['A']*59)});check(page.locator('#copyIframeBtn').is_disabled(),'More than 58 tasks blocks export instead of silently dropping tasks')
  page.locator('#reset-content').click();page.wait_for_timeout(200);check(not errors,'No runtime errors through all game and builder interactions')
 # Exact source comparison at equal viewport and animation phase.
 bundle=json.loads((ROOT/'builders/dungeon-escape/assets/bundle.js').read_text().removeprefix('window.DungeonAssets = ').rstrip(';\n'))
 original=context.new_page();original.set_content(html.unescape((ROOT/'builders/dungeon-escape/source-original.txt').read_text()),wait_until='domcontentloaded');original.wait_for_timeout(250);raw=original.locator('#previewFrame').get_attribute('srcdoc')
 raw=re.sub(r'@import url\(.*?\);',lambda m:bundle['fontCSS'],raw)
 for url,data in bundle['media'].items():raw=raw.replace(url,data)
 ref=context.new_page();new=context.new_page()
 for tab,doc in [(ref,raw),(new,default)]:
  tab.set_viewport_size({'width':900,'height':700});tab.set_content(doc);tab.evaluate('document.fonts.ready');tab.add_style_tag(content='html body #game-container,html body #game-container *{animation:none!important;transition:none!important}');tab.evaluate('Math.random=()=>0.4')
 ref.screenshot(path='/tmp/dungeon-original-start.png');new.screenshot(path='/tmp/dungeon-generated-start.png');check(Path('/tmp/dungeon-original-start.png').read_bytes()==Path('/tmp/dungeon-generated-start.png').read_bytes(),'Original and generated start screens are pixel-identical (animations frozen)')
 for tab in [ref,new]:tab.locator('#btn-start').click();tab.wait_for_function('document.getElementById("player-sprite").complete&&document.getElementById("player-sprite").naturalWidth>0')
 ref.screenshot(path='/tmp/dungeon-original-grid.png');new.screenshot(path='/tmp/dungeon-generated-grid.png');check(Path('/tmp/dungeon-original-grid.png').read_bytes()==Path('/tmp/dungeon-generated-grid.png').read_bytes(),'Original and generated grid screens are pixel-identical')
 for tab in [ref,new]:tab.evaluate("const c=game.grid[0][1];c.hasEncounter=true;c.isMonster=false;c.task={type:'quiz',q:'Choose an answer',c:'Correct',w:['Wrong']};game.requestMove(1,0)")
 ref.screenshot(path='/tmp/dungeon-original-task.png');new.screenshot(path='/tmp/dungeon-generated-task.png');check(Path('/tmp/dungeon-original-task.png').read_bytes()==Path('/tmp/dungeon-generated-task.png').read_bytes(),'Original and generated task screens are pixel-identical')
 page.set_viewport_size({'width':390,'height':900});page.wait_for_timeout(150);check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Builder fits a phone viewport');page.screenshot(path='/tmp/dungeon-mobile.png',full_page=True)
 for tab in [ref,new]:tab.set_viewport_size({'width':390,'height':800})
 props="""()=>['.grid-board','.cell','.dpad','.task-box','.question'].map(sel=>{const s=getComputedStyle(document.querySelector(sel));return [sel,...['width','height','padding','fontFamily','fontSize','color','position'].map(k=>s[k])];})"""
 check(ref.evaluate(props)==new.evaluate(props),'Original responsive game layout is preserved')
 before=Path('/tmp/dungeon-before.json')
 if before.exists():check(all(hashlib.sha256((ROOT/f).read_bytes()).hexdigest()==digest for f,digest in json.loads(before.read_text()).items()),'All existing builder files remain byte-for-byte unchanged')
 print(str(len(passed))+' passed',flush=True);browser.close()
