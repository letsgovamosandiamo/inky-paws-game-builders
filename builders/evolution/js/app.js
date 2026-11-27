/* Builder integration. Game rules, timing and effects live in the supplied template. */
const $=id=>document.getElementById(id);
const defaults=[...document.querySelectorAll('input[id]:not([type=file]),select[id],textarea[id]:not([readonly])')].map(el=>({id:el.id,value:el.value,checked:el.checked}));
const questionSection=$('qData').closest('.flex-row');
const cards=document.createElement('div');cards.id='task-cards';questionSection.before(cards);
const bulk=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Bulk text editing / Редактировать списком';questionSection.before(bulk);bulk.append(summary,questionSection);
const rows=id=>$(id).value.trim().split('\n').map(s=>s.trim());
const kindNames={quiz:'Single choice',input:'Typed answer',multiple:'Multiple correct answers',match:'Matching pairs'};
function renderCards(){
 const qs=rows('qData'),as=rows('aData');cards.replaceChildren();
 const help=document.createElement('p');help.className='export-note';help.textContent='Two correct answers per stage. Answer formats: correct | wrong; one typed answer; +correct | +correct | -wrong; left:right | left:right.';cards.append(help);
 for(let i=0;i<Math.max(qs.length,as.length);i++){
  if(qs.length===1&&!qs[0]&&as.length===1&&!as[0])break;
  const card=document.createElement('div');card.className='task-card';
  const title=document.createElement('strong');const type=buildQuizJSON(qs[i]||'Question',as[i]||'Answer')[0].type;title.textContent='Task '+(i+1)+' · '+kindNames[type];card.append(title);
  for(const [id,labelText,value] of [['qData','Question / instructions',qs[i]],['aData','Answer(s)',as[i]]]){
   const label=document.createElement('label');label.textContent=labelText;const input=document.createElement('input');input.type='text';input.value=value||'';input.dataset.field=id;label.append(input);card.append(label);
   input.oninput=()=>{for(const id of ['qData','aData'])$(id).value=[...cards.querySelectorAll('[data-field="'+id+'"]')].map(el=>el.value).join('\n');title.textContent='Task '+(i+1)+' · '+kindNames[buildQuizJSON('Question',card.querySelector('[data-field="aData"]').value)[0].type];debounceGenerate();};
  }
  const del=document.createElement('button');del.type='button';del.textContent='Delete task';del.onclick=()=>{for(const id of ['qData','aData'])$(id).value=$(id).value.trim().split('\n').filter((_,index)=>index!==i).join('\n');renderCards();debounceGenerate();};card.append(del);cards.append(card);
 }
 const select=document.createElement('select');select.id='new-task-type';select.setAttribute('aria-label','New task type');for(const [value,name] of Object.entries(kindNames)){const option=document.createElement('option');option.value=value;option.textContent=name;select.append(option);}cards.append(select);
 const add=document.createElement('button');add.id='add-task';add.textContent='+ Add task';add.onclick=()=>{const answers={quiz:'Correct | Incorrect',input:'Answer',multiple:'+Correct | +Also correct | -Incorrect',match:'Cat:Kitten | Dog:Puppy'};for(const [id,value] of [['qData','New question'],['aData',answers[select.value]]])$(id).value=($(id).value.trim()?$(id).value.trim()+'\n':'')+value;renderCards();debounceGenerate();};cards.append(add);
}
function validate(){
 for(const field of document.querySelectorAll('input[type=number],select'))if(!field.value||!field.checkValidity())throw Error('Choose a valid value for '+field.id+'.');
 const questions=rows('qData'),answers=rows('aData');
 if(questions.some(q=>!q)||answers.some(a=>!a)||questions.length!==answers.length)throw Error('Complete every question and answer; both lists must have matching nonempty rows.');
 if(questions.length<Number($('stagesCount').value)*2)throw Error('Add at least '+(Number($('stagesCount').value)*2)+' questions: the original game requires two correct answers per stage.');
 answers.forEach((answer,i)=>{
  const parts=answer.split('|').map(s=>s.trim());if(parts.some(p=>!p))throw Error('Task '+(i+1)+': remove empty answers.');
  const task=buildQuizJSON('Q',answer)[0];
  if(task.type==='multiple'&&(!task.options.some(o=>o.correct)||task.options.some(o=>!o.text)))throw Error('Task '+(i+1)+': mark at least one correct answer with + and provide text for every option.');
  if(task.type==='match'){
   if(parts.some(p=>p.split(':').length!==2)||task.pairs.some(p=>!p.left||!p.right))throw Error('Task '+(i+1)+': use left:right for each pair.');
   for(const key of ['left','right'])if(new Set(task.pairs.map(p=>p[key])).size!==task.pairs.length)throw Error('Task '+(i+1)+': matching labels must be unique on each side.');
  }
 });
}
function media(value,emoji=false){
 value=value.trim();if(!value)return value;
 if(EvolutionAssets.images[value])return EvolutionAssets.images[value];
 if(emoji&&!/^https?:|^data:/i.test(value))return value;
 if(!/^https?:\/\//i.test(value)&&!/^data:image\/(png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i.test(value))throw Error('Use an HTTP(S) image URL or upload a PNG, JPEG, GIF, WebP, AVIF or BMP.');
 return value.replace(/["'<>\\\s()]/g,c=>encodeURIComponent(c).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29'));
}
let lastHTML='',pendingMedia=0;
function generateCode(force=false){
 try{
  validate();if(pendingMedia)throw Error('Wait for image processing to finish.');const conf=getInputs();
  for(const key of ['bgImg','heartImg','winImg','loseImg','dnaImg'])conf[key]=media(conf[key],key==='dnaImg');
  conf.stages=conf.stages.map(stage=>({...stage,img:media(stage.img)}));
  const html=gameHTML(conf);lastHTML=html;
  if(force===true||$('previewFrame').srcdoc!==html)$('previewFrame').srcdoc=html;
  if([conf.bgImg,conf.heartImg,conf.winImg,conf.loseImg,conf.dnaImg,...conf.stages.map(s=>s.img)].some(value=>/^https?:/i.test(value)))throw Error('Embed custom image URLs or upload files before exporting a self-contained game.');
  $('generated-code').value='<iframe title="'+escapeHTML(conf.startTitle)+'" style="width:100%;height:700px;border:0;background:transparent" sandbox="allow-scripts" allow="autoplay; fullscreen" allowfullscreen srcdoc="'+escapeHTML(html)+'"></iframe>';
  for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=false;$('validation').textContent='';return true;
 }catch(e){$('validation').textContent=e.message;$('generated-code').value='';for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=true;return false;}
}
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function downloadHtmlFile(){if(generateCode())download(lastHTML,'text/html;charset=utf-8',($('startTitle').value.replace(/[^a-z0-9]/gi,'_')||'evolution')+'.html');}
async function copyIframeCode(){if(!generateCode())return;try{await navigator.clipboard.writeText($('generated-code').value);$('validation').textContent='Iframe copied.';}catch(e){$('generated-code').focus();$('generated-code').select();$('validation').textContent=document.execCommand('copy')?'Iframe copied.':'Copy the selected iframe code.';}}
function openNewWindow(){if(!generateCode())return;const popup=window.open('','_blank','popup,width=1000,height=800,resizable=yes,scrollbars=yes');if(!popup){$('validation').textContent='Allow pop-ups to open the game.';return;}popup.opener=null;popup.document.open();popup.document.write(lastHTML);popup.document.close();}
liveUpdateScale=function(value){$('imgScaleVal').textContent=value;debounceGenerate();};
$('reset-content').onclick=()=>{if(!confirm('Reset all content and settings to the supplied example?'))return;for(const def of defaults){$(def.id).value=def.value;$(def.id).checked=def.checked;}$('imgScaleVal').textContent=$('imgScale').value;toggleStageInputs();renderCards();generateCode(true);};
function readImage(file,target,limit){
 if(!/^image\/(png|jpeg|gif|webp|avif|bmp)$/.test(file.type)||file.size>limit){$('validation').textContent='Choose a supported image up to '+(limit/1048576)+' MB.';return;}
 pendingMedia++;const reader=new FileReader();reader.onload=()=>{pendingMedia--;$(target).value=reader.result;generateCode();};reader.onerror=()=>{pendingMedia--;$('validation').textContent='Could not read this image.';};reader.readAsDataURL(file);
}
handleImageUpload=function(event){const input=event.target;if(input.files[0])readImage(input.files[0],input.dataset.target,Number(input.dataset.limit));input.value='';};
for(const input of document.querySelectorAll('input[type=file][data-target]')){
 const button=document.createElement('button');button.type='button';button.className='embed-image';button.textContent='Embed image URL';
 button.onclick=async()=>{const target=input.dataset.target;const url=$(target).value.trim();if(!/^https?:\/\//i.test(url)){$('validation').textContent='Enter an HTTP(S) image URL first.';return;}button.disabled=true;pendingMedia++;try{const response=await fetch(url);if(!response.ok)throw Error('Download failed');const blob=await response.blob();pendingMedia--;readImage(blob,target,Number(input.dataset.limit));}catch(e){pendingMedia--;$('validation').textContent='This host could not supply the image. Upload the image file instead.';}finally{button.disabled=false;}};
 input.after(button);
}
for(const id of ['qData','aData'])$(id).addEventListener('input',renderCards);
for(const input of document.querySelectorAll('input:not([type=file]),select,textarea:not([readonly])')){input.addEventListener('input',debounceGenerate);input.addEventListener('change',debounceGenerate);}
for(const label of document.querySelectorAll('label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control&&!label.querySelector('input'))label.htmlFor=control.id;}
toggleStageInputs();renderCards();generateCode();
