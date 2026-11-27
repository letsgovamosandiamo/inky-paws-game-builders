/* Integration layer: original controls and mechanics remain in their own files. */
const $ = id => document.getElementById(id);
const fieldDefaults = [...document.querySelectorAll('input[id]:not([type=file]),select[id],textarea[id]:not([readonly])')].map(el => ({id:el.id,value:el.value,checked:el.checked}));
const modeFields = {quiz:['qList','aList'],fill:['fillQList','fillAList'],unscramble:['unscrambleQList','unscrambleAList'],discuss:['simpleList']};
const lines = id => $(id).value.split('\n').map(s=>s.trim()).filter(Boolean);
const cardBox = document.createElement('div');
cardBox.id='task-cards';
$('gameMode').closest('.form-group').after(cardBox);
function renderCards() {
  const mode=$('gameMode').value, ids=modeFields[mode], rows=ids.map(lines);
  cardBox.replaceChildren();
  const help=document.createElement('p');help.textContent='1–15 tasks · Add, edit or delete cards. The remaining grid points stay empty, as in the original game.';help.className='embed-note';cardBox.append(help);
  for(let i=0;i<Math.max(...rows.map(r=>r.length));i++) {
    const card=document.createElement('div');card.className='task-card';
    const title=document.createElement('strong');title.textContent='Task '+(i+1);card.append(title);
    ids.forEach((id,j)=>{
      const label=document.createElement('label');label.textContent=j===0?'Question / prompt':mode==='quiz'?'Correct answer | wrong answer | wrong answer':'Correct answer / sentence';
      const input=document.createElement('input');input.type='text';input.value=rows[j][i]||'';input.dataset.field=id;input.dataset.row=i;
      input.oninput=()=>{ids.forEach(field=>{$(field).value=[...cardBox.querySelectorAll('[data-field="'+field+'"]')].map(el=>el.value).join('\n');});debounceGenerate();};
      label.append(input);card.append(label);
    });
    const del=document.createElement('button');del.textContent='Delete task';del.onclick=()=>{ids.forEach((id,j)=>{$(id).value=$(id).value.split('\n').filter((_,index)=>index!==i).join('\n');});renderCards();debounceGenerate();};card.append(del);cardBox.append(card);
  }
  const add=document.createElement('button');add.textContent='+ Add task';add.disabled=rows[0].length>=15;add.onclick=()=>{ids.forEach((id,j)=>{$(id).value=lines(id).concat(j===0?'New question':mode==='quiz'?'Correct | Incorrect':'Answer').join('\n');});renderCards();debounceGenerate();};cardBox.append(add);
}
const originalToggle=toggleTaskInputs;
toggleTaskInputs=function(){originalToggle();renderCards();};
for(const id of Object.values(modeFields).flat())$(id).addEventListener('input',renderCards);
// Preserve the original bulk editor as an optional alternative to cards.
for(const name of ['quiz','simple','fill','unscramble']){
 const panel=$('input-'+name), details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Bulk text editing / Редактировать списком';
 while(panel.firstChild)details.append(panel.firstChild);details.prepend(summary);panel.append(details);
}
function mediaValue(value,allowEmoji=false){
 value=value.trim();
 if(!value || (allowEmoji && value.length<=4 && !/[<>"'&]/.test(value)))return value;
 if(SpiderAssets.images[value])return SpiderAssets.images[value];
 if(!/^https?:\/\//i.test(value)&&!/^data:image\/(png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i.test(value))throw Error('Images must be HTTP(S) URLs or uploaded PNG, JPEG, GIF, WebP, AVIF or BMP images.');
 return value.replace(/["'<>\\\s()]/g,c=>encodeURIComponent(c).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29'));
}
function generateCode(force=false){
 try {
  const ids=modeFields[$('gameMode').value],rows=ids.map(id=>$(id).value.trim().split('\n').map(s=>s.trim()));
  if(rows.some(row=>!row.length||row.some(v=>!v)))throw Error('Complete every task and answer before previewing or exporting.');
  if(rows.some(row=>row.length!==rows[0].length))throw Error('Questions and answers must have matching row counts.');
  if(rows[0].length>15)throw Error('The original grid supports at most 15 tasks. Delete extra tasks to export.');
  if(!$('livesCount').checkValidity()||!$('livesCount').value)throw Error('Choose 1–10 lives.');
  const conf=getInputs();
  for(const key of ['imgBg','imgSpider','imgWin','imgLose','imgLife'])conf[key]=mediaValue(conf[key],key==='imgLife');
  const html=gameHTML(conf);
  const code='<iframe title="'+escapeHTML(conf.title)+'" style="width:100%;height:700px;border:0;background:transparent" sandbox="allow-scripts" allow="fullscreen" allowfullscreen srcdoc="'+escapeHTML(html)+'"></iframe>';
  $('generated-code').value=code;
  if(force===true||$('previewFrame').srcdoc!==html)$('previewFrame').srcdoc=html;

  if(['imgBg','imgSpider','imgWin','imgLose','imgLife'].some(key=>/^https?:/.test(conf[key])))throw Error('Embed custom image URLs or upload images to make the export self-contained.');
  $('validation').textContent='';$('downloadHtmlBtn').disabled=false;$('copyIframeBtn').disabled=false;
  return true;
 }catch(e){$('validation').textContent=e.message+' The preview shows the last valid game.';$('generated-code').value='';$('downloadHtmlBtn').disabled=true;$('copyIframeBtn').disabled=true;return false;}
}
$('reset-content').onclick=()=>{if(!confirm('Reset all content and settings to the supplied example?'))return;for(const def of fieldDefaults){$(def.id).value=def.value;$(def.id).checked=def.checked;}toggleTaskInputs();updateVal('spiderSize','spiderSizeVal');$('fSizeLbl').textContent=$('fontSize').value;generateCode();};
// Read original files without canvas conversion, preserving animated GIFs and image quality.
fileToBase64=function(file,callback){
 if(!/^image\/(png|jpeg|gif|webp|avif|bmp)$/.test(file.type)||file.size>10*1024*1024){$('validation').textContent='Choose a supported image up to 10 MB.';return;}
 const reader=new FileReader();reader.onload=()=>callback(reader.result);reader.onerror=()=>{$('validation').textContent='Could not read the image.';};reader.readAsDataURL(file);
};
// Refresh cards after the original project loader updates its fields.
$('file-project').addEventListener('change',()=>{const file=$('file-project').files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>setTimeout(renderCards,100);reader.readAsText(file);});
copyIframeCode=async function(){if(!generateCode())return;try{await navigator.clipboard.writeText($('generated-code').value);$('validation').textContent='Iframe copied.';}catch(e){$('generated-code').focus();$('generated-code').select();$('validation').textContent=document.execCommand('copy')?'Iframe copied.':'Select and copy the iframe code below.';}};
for(const label of document.querySelectorAll('label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control&&!label.querySelector('input'))label.htmlFor=control.id;}
for(const img of document.querySelectorAll('.theme-card img'))if(SpiderAssets.images[img.getAttribute('src')])img.src=SpiderAssets.images[img.getAttribute('src')];
renderCards();generateCode();

for(const id of ['imgBg','imgSpider','imgWin','imgLose','imgLife']){
 const button=document.createElement('button');button.type='button';button.className='upload-btn';button.textContent='Embed image URL';
 button.onclick=async()=>{button.disabled=true;try{const url=$(id).value.trim();if(!/^https?:\/\//i.test(url))throw Error('Enter an HTTP(S) image URL first.');const response=await fetch(url);if(!response.ok)throw Error('Image download failed.');const blob=await response.blob();fileToBase64(blob,data=>{$(id).value=data;generateCode();});}catch(e){$('validation').textContent='This host does not allow image embedding. Upload the image file instead.';}finally{button.disabled=false;}};
 $(id).after(button);
}
const lifeUpload=document.createElement('input');lifeUpload.type='file';lifeUpload.accept='image/png,image/jpeg,image/gif,image/webp,image/avif,image/bmp';lifeUpload.setAttribute('aria-label','Upload life icon');lifeUpload.onchange=()=>{if(lifeUpload.files[0])fileToBase64(lifeUpload.files[0],data=>{$('imgLife').value=data;generateCode();});};$('imgLife').after(lifeUpload);
