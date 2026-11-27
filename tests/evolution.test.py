"""Browser checks: Python + Playwright Chromium; run from any working directory."""
from pathlib import Path
import base64,hashlib,html,json,re
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
passed=[]
def check(ok,name):
 assert ok,name
 passed.append(name);print('PASS '+name,flush=True)
def frame(page):return page.locator('#previewFrame').element_handle().content_frame()
def configure(page,fields):
 page.evaluate('''fields=>{for(const [id,value] of Object.entries(fields)){const el=document.getElementById(id);if(el.type==='checkbox')el.checked=value;else el.value=value;}toggleStageInputs();renderCards();generateCode();}''',fields)
 page.wait_for_timeout(150);return frame(page)
def start(f):
 f.locator('#start-btn').click();f.locator('#dna-crystal').wait_for(state='visible');f.locator('#dna-crystal').click()
def pair(f,left,right):
 f.locator('.matching-container>div').nth(0).get_by_role('button',name=left,exact=True).click()
 f.locator('.matching-container>div').nth(1).get_by_role('button',name=right,exact=True).click()
def solve(f,task):
 if task['type']=='quiz':f.get_by_role('button',name=next(o['text'] for o in task['options'] if o['correct']),exact=True).click()
 elif task['type']=='input':f.locator('.word-input').fill(task['answer']);f.locator('.word-input').press('Enter')
 elif task['type']=='multiple':
  for opt in task['options']:
   if opt['correct']:f.get_by_role('button',name=opt['text'],exact=True).click()
  f.locator('.submit-btn').click()
 else:
  for p in task['pairs']:pair(f,p['left'],p['right'])
  f.locator('.submit-btn').click()
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True,args=['--allow-file-access-from-files'])
 context=browser.new_context(viewport={'width':1440,'height':1000});context.route('https://**',lambda route:route.abort())
 page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((ROOT/'builders/evolution/index.html').as_uri());page.wait_for_timeout(600)
 check(not errors and not page.locator('#validation').inner_text(),'Builder initializes without errors')
 check(page.locator('.task-card').count()==14,'Fourteen original tasks are editable')
 default_html=page.locator('#previewFrame').get_attribute('srcdoc')
 check('https://' not in re.sub(r'/\*.*?\*/','',default_html,flags=re.S),'Default export has no external dependencies')
 check('data:image/' in default_html and 'data:font/' in default_html,'Original images and fonts are embedded')
 check(page.evaluate('''async()=>{const results=await Promise.all(Object.values(EvolutionAssets.images).map(src=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img.naturalWidth>0);img.onerror=()=>resolve(false);img.src=src;})));return results.every(Boolean);}'''),'Every bundled original image decodes successfully')
 # Full default journey across all seven stages and all four task types.
 f=configure(page,{'randomizeQuestions':False,'useDayNight':True})
 tasks=page.evaluate('buildQuizJSON(document.getElementById("qData").value,document.getElementById("aData").value)')
 f.locator('#start-btn').click();f.locator('#dna-crystal').wait_for(state='visible')
 check(f.locator('.heart').count()==3 and not f.locator('#question-panel').is_visible(),'Start preserves DNA gate and three lives')
 f.locator('#sound-btn').click();check(f.locator('#sound-btn').inner_text()=='🔇','Sound toggle off');f.locator('#sound-btn').click();check(f.locator('#sound-btn').inner_text()=='🔊','Sound toggle on')
 f.locator('#dna-crystal').click()
 for i,task in enumerate(tasks):
  f.locator('#q-text').filter(has_text=task['question']).wait_for()
  check(f.locator('#q-text').inner_text()==task['question'],'Original authored task '+str(i+1)+' renders')
  if i==0:
   wrong=task['options'][1]['text'];f.get_by_role('button',name=wrong,exact=True).click();page.wait_for_timeout(1600)
   check(f.locator('.heart.lost').count()==1 and f.get_by_role('button',name=wrong,exact=True).is_disabled(),'Wrong choice costs a life, disables that choice, and retries')
  solve(f,task)
  if i%2==0:
   check(f.locator('.progress-step.filled').count()==1,'First correct answer fills one progress step at stage '+str(i//2+1))
   page.wait_for_timeout(1300)
  elif i<13:
   f.locator('#evo-alert.active').wait_for();check(f.locator('#evo-stage-name').text_content()==page.locator('#stageName'+str(i//2+2)).input_value(),'Two correct answers evolve to stage '+str(i//2+2))
   f.locator('#evo-alert-ok').click()
   check(('night-mode' in (f.locator('#game-container').get_attribute('class') or ''))==((i+1)//2%2==1),'Day/night alternates at stage boundary '+str(i//2+1))
 f.locator('#end-screen').wait_for(state='visible');check(f.locator('#end-msg').text_content()==page.locator('#winMsg').input_value(),'All seven stages reach victory')
 check(f.locator('#end-screen-img').evaluate('(img)=>img.complete&&img.naturalWidth>0'),'Victory displays final-stage fallback image')
 check(f.locator('.fw-particle').count()>0,'Victory fireworks')
 f.locator('#replay-btn').click();check(f.locator('#select-screen').is_visible(),'Replay returns to the original start screen')
 start(f);check(f.locator('.heart.lost').count()==0 and f.locator('#q-counter').inner_text()=='1 / 14','Replay resets lives and progress')
 # Input, multi-select and matching retries.
 f=configure(page,{'stagesCount':'1','qData':'Type hello\nNext','aData':'Hello\nYes | No','useSound':False,'useDayNight':False});start(f)
 f.locator('.word-input').fill('wrong');f.locator('.word-input').press('Enter');page.wait_for_timeout(1600)
 check(f.locator('.word-input').input_value()=='' and f.locator('.heart.lost').count()==1,'Typed-answer retry clears the input')
 f.locator('.word-input').fill('  HELLO  ');f.locator('.word-input').press('Enter');page.wait_for_timeout(1300);check(f.locator('#q-text').inner_text()=='Next','Typed answers ignore case and outer whitespace')
 f=configure(page,{'qData':'Select fruits\nNext','aData':'+Apple | +Pear | -Stone\nYes | No'});start(f)
 f.get_by_role('button',name='Apple',exact=True).click();f.get_by_role('button',name='Apple',exact=True).click();check(f.locator('.option-btn.selected').count()==0,'Multiple-choice options can be deselected')
 f.get_by_role('button',name='Stone',exact=True).click();f.locator('.submit-btn').click();page.wait_for_timeout(1600)
 check(f.locator('.heart.lost').count()==1 and f.locator('.option-btn.selected').count()==0,'Incorrect multiple selection loses a life and resets options')
 solve(f,{'type':'multiple','options':[{'text':'Apple','correct':True},{'text':'Pear','correct':True}]});page.wait_for_timeout(1300);check(f.locator('#q-text').inner_text()=='Next','All correct multi-select options advance')
 f=configure(page,{'qData':'Match animals\nNext','aData':'Cat:Kitten | Dog:Puppy | Cow:Calf\nYes | No'});start(f)
 pair(f,'Cat','Kitten');f.locator('.matching-container>div').nth(1).get_by_role('button',name='Kitten',exact=True).click();check(f.locator('.match-item.connected').count()==0,'Clicking an existing match disconnects it')
 pair(f,'Cat','Kitten');pair(f,'Dog','Calf');pair(f,'Cow','Puppy');f.locator('.submit-btn').click();page.wait_for_timeout(1600)
 check(f.locator('.match-item.correct').count()==2 and f.locator('.heart.lost').count()==1,'Matching retry retains correct pairs and clears incorrect pairs')
 pair(f,'Dog','Puppy');pair(f,'Cow','Calf');f.locator('.submit-btn').click();page.wait_for_timeout(1300);check(f.locator('#q-text').inner_text()=='Next','Corrected matching answer advances')
 # Missing source timer is repaired using existing failure path.
 f=configure(page,{'qData':'Timed question\nNext','aData':'Yes | No\nYes | No','useTimer':True,'timerSeconds':'3','maxErrors':'2'});start(f)
 page.wait_for_timeout(1100);check(f.locator('#timer-bar').evaluate('(el)=>parseFloat(el.style.width)<100') and 'warning' in f.locator('#timer-bar').get_attribute('class'),'Timer counts down using original bar and warning style')
 page.wait_for_timeout(3500);check(f.locator('.heart.lost').count()==1 and f.locator('.option-btn:enabled').count()==2,'Timeout costs a life and restarts the same question')
 f.locator('#end-screen').wait_for(state='visible',timeout=7000);check(f.locator('#end-msg').text_content()==page.locator('#loseMsg').input_value(),'Repeated timeout reaches defeat at zero lives')
 # Literal customization, independent sandbox export, upload and project round trip.
 text='O\'Brien "&" <script>window.injected=1</script>'
 f=configure(page,{'startTitle':text,'startBtnText':text,'evoAlertTitle':text,'evoAlertText':text,'dnaLabelText':text,'progressLabelText':text,'winMsg':text,'qData':text+'\nSecond','aData':'yes\nyes','stageName1':text,'dnaImg':text,'useTimer':False})
 check(f.locator('.select-title').text_content()==text and not f.evaluate('window.injected'),'Custom titles and DNA text remain literal, safe text')
 embed=page.locator('#generated-code').input_value();export_html=page.locator('#previewFrame').get_attribute('srcdoc')
 host=context.new_page();host.set_content(embed);host.wait_for_timeout(250);ef=host.frames[1]
 check(host.locator('iframe').get_attribute('srcdoc')==export_html and host.locator('iframe').get_attribute('src') is None,'Iframe escaping reconstructs the exact preview document without src')
 start(ef);check(ef.locator('#q-text').inner_text()==text and ef.locator('#evo-stage-name').text_content()==text,'Custom questions and stage names survive independent export')
 for _ in range(2):ef.locator('.word-input').fill('yes');ef.locator('.word-input').press('Enter');host.wait_for_timeout(1300)
 check(ef.locator('#end-msg').text_content()==text and not ef.evaluate('window.injected'),'Independent sandboxed iframe completes offline')
 configure(page,{'bgImg':'https://example.com/custom.png'});check(page.locator('#copyIframeBtn').is_disabled(),'Custom remote images block export until embedded')
 page.locator('#bgImg-file').set_input_files({'name':'pixel.png','mimeType':'image/png','buffer':base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a54sAAAAASUVORK5CYII=')});page.wait_for_timeout(500)
 check(page.locator('#bgImg').input_value().startswith('data:image/png') and not page.locator('#copyIframeBtn').is_disabled(),'Image upload is embedded and enables export')
 page.locator('#new-task-type').select_option('match');page.locator('#add-task').click();check(page.locator('.task-card').count()==3,'Add a matching task')
 page.locator('.task-card input').first.fill('Edited question');page.locator('.task-card button').last.click();page.wait_for_timeout(500)
 check(page.locator('.task-card').count()==2 and page.locator('#qData').input_value().startswith('Edited question'),'Edit and delete tasks preserve remaining content')
 with page.expect_download() as d:page.evaluate('saveProject()')
 project=Path(d.value.path()).read_text();page.on('dialog',lambda d:d.accept());page.locator('#reset-content').click();check(page.locator('.task-card').count()==14 and page.locator('#stagesCount').input_value()=='7','Reset restores all supplied content')
 page.locator('#projectFile').set_input_files({'name':'project.json','mimeType':'application/json','buffer':project.encode()});page.wait_for_timeout(600)
 check(page.locator('.task-card').count()==2 and page.locator('#stageName1').input_value()==text,'Project load restores custom content and cards')
 with page.expect_download() as d:page.locator('#downloadHtmlBtn').click()
 check(Path(d.value.path()).read_text()==page.locator('#previewFrame').get_attribute('srcdoc'),'Downloaded HTML equals preview')
 configure(page,{'stagesCount':'7'});check(page.locator('#downloadHtmlBtn').is_disabled(),'Too few questions for configured stages blocks export')
 configure(page,{'stagesCount':'1','aData':'A:B | A:C\nyes'});check(page.locator('#copyIframeBtn').is_disabled(),'Ambiguous duplicate matching labels are rejected')
 page.locator('#reset-content').click();page.wait_for_timeout(200)
 page.evaluate('removeStage(2)');check(page.locator('#stagesCount').input_value()=='6' and page.locator('#stageName2').input_value()=='рыбы','Deleting a stage preserves original shift behavior')
 page.locator('#stagesCount').select_option('7');check(page.locator('#group-stage7').is_visible(),'Stage count control adds a stage')
 page.locator('#reset-content').click();page.wait_for_timeout(200)
 page.locator('#imgScale').fill('60');page.locator('#imgScale').dispatch_event('input');page.wait_for_timeout(500)
 check(frame(page).evaluate('getComputedStyle(document.documentElement).getPropertyValue("--img-scale").trim()')=='60%' and '--img-scale: 60%' in page.locator('#generated-code').input_value(),'Scale edits update both preview and export')
 check(not errors,'No game or builder JavaScript errors through all interactions')
 # Authoritative source comparison. Reference retains missing startTimer defect.
 bundle=json.loads((ROOT/'builders/evolution/assets/bundle.js').read_text().removeprefix('window.EvolutionAssets = ').rstrip(';\n'))
 original=context.new_page();original.set_content(html.unescape((ROOT/'builders/evolution/source-original.txt').read_text()),wait_until='domcontentloaded');original.wait_for_timeout(400)
 raw=original.locator('#previewFrame').get_attribute('srcdoc');check(bool(raw),'Supplied source generates its original game')
 raw=re.sub(r'@import url\(.*?\);',lambda m:bundle['fontCSS'],raw)
 for url,data in bundle['images'].items():raw=raw.replace(url,data)
 ref=context.new_page();new=context.new_page()
 for tab,doc in [(ref,raw),(new,default_html)]:
  tab.set_viewport_size({'width':900,'height':700});tab.set_content(doc);tab.evaluate('document.fonts.ready');tab.add_style_tag(content='*{animation:none!important;transition:none!important}')
 ref.screenshot(path='/tmp/evolution-original-game.png');new.screenshot(path='/tmp/evolution-generated-game.png')
 check(Path('/tmp/evolution-original-game.png').read_bytes()==Path('/tmp/evolution-generated-game.png').read_bytes(),'Original and generated start screens are pixel-identical at 900×700 (animations frozen)')
 for tab in [ref,new]:
  tab.locator('#start-btn').click();tab.locator('#dna-crystal').wait_for(state='visible');tab.evaluate("document.querySelectorAll('.fw-particle').forEach(el=>el.remove())");tab.wait_for_function("document.getElementById('evo-avatar').complete&&document.getElementById('evo-avatar').naturalWidth>0")
 ref.screenshot(path='/tmp/evolution-original-play.png');new.screenshot(path='/tmp/evolution-generated-play.png')
 check(Path('/tmp/evolution-original-play.png').read_bytes()==Path('/tmp/evolution-generated-play.png').read_bytes(),'Original and generated DNA/stage screens are pixel-identical (animations frozen)')
 ref_errors=[];ref.on('pageerror',lambda e:ref_errors.append(str(e)));ref.locator('#dna-crystal').click();check(any('startTimer is not defined' in e for e in ref_errors),'Confirmed missing startTimer defect in supplied source')
 page.set_viewport_size({'width':390,'height':900});page.wait_for_timeout(200);check(page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'Builder fits a phone viewport');page.screenshot(path='/tmp/evolution-mobile.png',full_page=True)
 for tab in [ref,new]:tab.set_viewport_size({'width':390,'height':800});tab.evaluate('startGame()')
 props="""()=>['#game-container','.evo-panel-left','.evo-panel-right','.evo-card','.dna-crystal'].map(sel=>{let e=document.querySelector(sel),s=getComputedStyle(e);return [sel,...['width','height','fontFamily','fontSize','padding','position','left','top','backgroundColor','borderRadius'].map(k=>s[k])];})"""
 check(ref.evaluate(props)==new.evaluate(props),'Original narrow-screen game layout is preserved')
 before=Path('/tmp/evolution-before.json')
 if before.exists():check(all(Path(ROOT/f).exists() and hashlib.sha256(Path(ROOT/f).read_bytes()).hexdigest()==digest for f,digest in json.loads(before.read_text()).items()),'All pre-existing builder files remain byte-for-byte unchanged')
 print(str(len(passed))+' passed',flush=True);browser.close()
