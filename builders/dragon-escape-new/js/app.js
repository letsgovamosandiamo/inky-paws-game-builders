/* Site integration, validation and export; the supplied game runtime is kept separately. */
const $=id=>document.getElementById(id);
const defaults=[...document.querySelectorAll('input[id]:not([type=file]),select[id],textarea[id]:not([readonly])')].map(el=>({id:el.id,value:el.value}));
const questionSection=$('qList').closest('.flex-row');const cards=document.createElement('div');cards.id='task-cards';questionSection.before(cards);
const bulk=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Bulk text editing / Редактировать списком';questionSection.before(bulk);bulk.append(summary,questionSection);
const kinds={quiz:'Single choice',fill:'Typed answer',discuss:'Discussion',order:'Word order',multi:'Multiple correct answers'};
function readRows(){const questions=$('qList').value.split('\n'),answers=$('aList').value.split('\n');return questions.map((q,i)=>({q:q.trim(),a:(answers[i]||'').trim()})).filter(row=>row.q);}
function writeRows(rows){$('qList').value=rows.map(r=>r.q).join('\n');$('aList').value=rows.map(r=>r.a).join('\n');}
function renderCards(){
 const rows=readRows(),tasks=getInputs().tasks;cards.replaceChildren();
 const help=document.createElement('p');help.className='export-note';help.textContent='1–58 tasks. Blank answer = discussion; one answer = typed; correct | wrong = quiz; +correct | wrong = multiple selection; order:I / am / here = word order. Seven monsters are always placed; tasks repeat if fewer than seven are supplied. Reach the exit to win.';cards.append(help);
 rows.forEach((row,i)=>{
  const card=document.createElement('div');card.className='task-card';const title=document.createElement('strong');title.textContent='Task '+(i+1)+' · '+kinds[tasks[i].type];card.append(title);
  for(const [key,labelText] of [['q','Question / instructions'],['a','Answer(s) — leave blank for discussion']]){
   const label=document.createElement('label');label.textContent=labelText;const input=document.createElement('input');input.type='text';input.value=row[key];input.dataset.field=key;label.append(input);card.append(label);
   input.oninput=()=>{const values=[...cards.querySelectorAll('.task-card')].map(c=>({q:c.querySelector('[data-field=q]').value,a:c.querySelector('[data-field=a]').value}));writeRows(values);const task=getInputs().tasks[i];if(task)title.textContent='Task '+(i+1)+' · '+kinds[task.type];debounceGenerate();};
  }
  const del=document.createElement('button');del.textContent='Delete task';del.onclick=()=>{writeRows(readRows().filter((_,index)=>index!==i));renderCards();debounceGenerate();};card.append(del);cards.append(card);
 });
 const select=document.createElement('select');select.id='new-task-type';select.setAttribute('aria-label','New task type');for(const [type,name] of Object.entries(kinds)){const option=document.createElement('option');option.value=type;option.textContent=name;select.append(option);}cards.append(select);
 const add=document.createElement('button');add.id='add-task';add.textContent='+ Add task';add.disabled=rows.length>=58;add.onclick=()=>{const answers={quiz:'Correct | Incorrect',fill:'Answer',discuss:'',order:'order:I / am / here',multi:'+Apple | +Pear | Stone'};writeRows([...readRows(),{q:'New question',a:answers[select.value]}]);renderCards();debounceGenerate();};cards.append(add);
}
function validate(){
 for(const field of document.querySelectorAll('input[type=number],select'))if(!field.value||!field.checkValidity())throw Error('Choose a valid value for '+field.id+'.');
 if(!Number.isInteger(exitX)||!Number.isInteger(exitY)||exitX<0||exitX>9||exitY<0||exitY>5||exitX===0&&exitY===0)throw Error('Choose an exit on the map other than the starting square.');
 const qs=$('qList').value.split('\n'),as=$('aList').value.split('\n'),rows=readRows();
 if(rows.length<1||rows.length>58)throw Error('Provide 1–58 tasks: the original board has 58 available encounter cells.');
 const first=qs.findIndex(q=>q.trim()),last=qs.length-1-[...qs].reverse().findIndex(q=>q.trim());
 if(qs.slice(first,last+1).some(q=>!q.trim())||as.some((a,i)=>a.trim()&&!(qs[i]||'').trim()))throw Error('Complete each question and align the answer rows. A blank answer deliberately creates a discussion task.');
 const tasks=getInputs().tasks;tasks.forEach((task,i)=>{const row=rows[i];
  if(task.type==='order'&&(!task.sentence||task.sentence.split('/').some(s=>!s.trim())))throw Error('Task '+(i+1)+': provide nonempty word-order tokens separated by /.');
  if(task.type==='multi'&&(!task.options.some(o=>o.corr)||task.options.some(o=>!o.t)))throw Error('Task '+(i+1)+': mark a correct answer with + and give every option text.');
  if((task.type==='quiz'||task.type==='multi')&&row.a.split('|').some(a=>!a.trim()))throw Error('Task '+(i+1)+': remove empty answer options.');
 });
}
function media(value,{audio=false,emoji=false}={}){
 value=value.trim();if(!value)return value;if(Object.prototype.hasOwnProperty.call(DungeonAssets.media,value))return DungeonAssets.media[value];
 if(emoji&&!/^https?:|^data:/i.test(value))return value;
 const data=audio?/^data:audio\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i:/^data:image\/(png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i;
 if(!/^https?:\/\//i.test(value)&&!data.test(value))throw Error('Use an HTTP(S) media URL or upload a supported '+(audio?'audio':'image')+' file.');
 return value.replace(/["'<>\\\s()]/g,c=>encodeURIComponent(c).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29'));
}
let lastHTML='',pendingMedia=0;
function generateCode(force=false){
 try{
  validate();if(pendingMedia)throw Error('Wait for media processing to finish.');const conf=getInputs();
  for(const key of ['playerImg','monsterImg','bgUrl','lifeImg','winBg','loseBg'])conf[key]=media(conf[key],{emoji:key==='lifeImg'});
  conf.monsterSound=media(conf.monsterSound,{audio:true});lastHTML=gameHTML(conf);
  if(force===true||$('previewFrame').srcdoc!==lastHTML)$('previewFrame').srcdoc=lastHTML;
  if(['playerImg','monsterImg','bgUrl','lifeImg','winBg','loseBg','monsterSound'].some(key=>/^https?:/i.test(conf[key])))throw Error('Embed custom media URLs or upload files before exporting the self-contained game.');
  $('generated-code').value='<iframe title="'+escapeHTML(conf.title)+'" style="width:100%;height:600px;border:0;background:transparent" sandbox="allow-scripts" allow="autoplay; fullscreen" allowfullscreen srcdoc="'+escapeHTML(lastHTML)+'"></iframe>';
  for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=false;$('validation').textContent='';return true;
 }catch(e){$('validation').textContent=e.message;$('generated-code').value='';for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=true;return false;}
}
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type}));const link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function downloadHtmlFile(){if(generateCode())download(lastHTML,'text/html;charset=utf-8',($('gameTitle').value.replace(/[^a-z0-9]/gi,'_')||'dungeon_escape')+'.html');}
async function copyIframeCode(){if(!generateCode())return;try{await navigator.clipboard.writeText($('generated-code').value);$('validation').textContent='Iframe copied.';}catch(e){$('generated-code').focus();$('generated-code').select();$('validation').textContent=document.execCommand('copy')?'Iframe copied.':'Copy the selected iframe code.';}}
function openNewWindow(){if(!generateCode())return;const popup=window.open('','_blank','popup,width=1000,height=800,resizable=yes,scrollbars=yes');if(!popup){$('validation').textContent='Allow pop-ups to open the game.';return;}popup.opener=null;popup.document.open();popup.document.write(lastHTML);popup.document.close();}
$('reset-content').onclick=()=>{if(!confirm('Reset all content and settings to the supplied example?'))return;for(const def of defaults)$(def.id).value=def.value;exitX=9;exitY=5;renderMiniGrid();renderCards();generateCode(true);};
function readMedia(file,target,limit){
 const supported=target==='monsterSound'?/^audio\/[a-z0-9.+-]+$/i.test(file.type):/^image\/(png|jpeg|gif|webp|avif|bmp)$/.test(file.type);
 if(!supported||file.size>limit){$('validation').textContent='Choose a supported '+(target==='monsterSound'?'audio':'image')+' file up to '+limit/1048576+' MB.';return;}
 pendingMedia++;const reader=new FileReader();reader.onload=()=>{pendingMedia--;$(target).value=reader.result;generateCode();};reader.onerror=()=>{pendingMedia--;$('validation').textContent='Could not read this file.';};reader.readAsDataURL(file);
}
handleFileUpload=function(event){const input=event.target;if(input.files[0])readMedia(input.files[0],input.dataset.target,Number(input.dataset.limit));input.value='';};
for(const input of document.querySelectorAll('input[type=file][data-target]')){
 const button=document.createElement('button');button.type='button';button.className='embed-media';button.textContent='Embed '+(input.dataset.target==='monsterSound'?'audio':'image')+' URL';
 button.onclick=async()=>{const target=input.dataset.target,url=$(target).value.trim();if(!/^https?:\/\//i.test(url)){$('validation').textContent='Enter an HTTP(S) media URL first.';return;}button.disabled=true;pendingMedia++;try{const response=await fetch(url);if(!response.ok)throw Error('Download failed');const blob=await response.blob();pendingMedia--;readMedia(blob,target,Number(input.dataset.limit));}catch(e){pendingMedia--;$('validation').textContent='This host could not supply the media. Upload the file instead.';}finally{button.disabled=false;}};input.after(button);
}
for(const id of ['qList','aList'])$(id).addEventListener('input',renderCards);
for(const input of document.querySelectorAll('input:not([type=file]),select,textarea:not([readonly])')){input.addEventListener('input',debounceGenerate);input.addEventListener('change',debounceGenerate);}
for(const label of document.querySelectorAll('label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control&&!label.querySelector('input'))label.htmlFor=control.id;}
renderCards();generateCode();
