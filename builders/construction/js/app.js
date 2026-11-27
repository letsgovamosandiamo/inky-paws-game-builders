/* Builder editor, live preview, project persistence and self-contained exports. */
const defaults=project();
function validate(c){
 const errors=[...c.errors];if(!Number.isSafeInteger(c.livesCount)||c.livesCount<1)errors.push('Lives Count must be a whole number of at least 1.');for(const id of ['gridSize','segments','interfaceLang','exportMode']){const el=document.getElementById(id);if(![...el.options].some(o=>o.value===el.value))errors.push('Choose a valid '+id+'.');}

 for(const [key,value] of Object.entries(c.assets)){if(!ASSET_DEFS.some(([k])=>k===key)||typeof value!=='string'||!/^data:image\/(png|jpeg|webp|gif);base64,[a-z0-9+/=]+$/i.test(value))errors.push('Upload a PNG, JPEG, WebP or GIF for '+key+'.');}
 return errors;
}
let lastHTML='',wait,pendingAssets=0;
function embedCode(html,title){if(val('exportMode')==='web')return '<iframe title="'+escapeHTML(title)+'" sandbox="allow-scripts" srcdoc="'+escapeHTML(html)+'" style="width:100%;height:800px;border:0" allow="fullscreen; autoplay" allowfullscreen></iframe>';return '<div style="position:relative;width:100%;max-width:1600px;aspect-ratio:16/9;overflow:hidden;margin:0 auto;background:#000"><iframe title="'+escapeHTML(title)+'" sandbox="allow-scripts" srcdoc="'+escapeHTML(html)+'" style="position:absolute;inset:0;width:100%;height:100%;border:0;display:block;overflow:hidden" scrolling="no" allow="fullscreen; autoplay" allowfullscreen></iframe></div>';}
function refresh(force=false){const c=config(),errors=validate(c);if(pendingAssets)errors.push('Wait for image uploads to finish.');document.getElementById('questionCount').textContent=c.questions.length+' valid questions';
 for(const id of ['downloadGame','buildGenially','copyGenially','testGame'])document.getElementById(id).disabled=!!errors.length;
 if(errors.length){document.getElementById('geniallyCode').value='';showStatus(errors.join(' • '),false);return false;}
 try{lastHTML=gameHTML(c,val('exportMode'));document.getElementById('preview').classList.toggle('web-layout',val('exportMode')==='web');const frame=document.getElementById('previewFrame');if(force===true||frame.srcdoc!==lastHTML)frame.srcdoc=lastHTML;document.getElementById('geniallyCode').value=embedCode(lastHTML,c.title);showStatus(`Готово: ${c.questions.length} заданий, поле ${c.gridSize}×${c.gridSize}.`,true);return true;}catch(e){document.getElementById('geniallyCode').value='';showStatus(e.message,false);return false;}}
function schedulePreview(){clearTimeout(wait);wait=setTimeout(refresh,350);}
function makeGeniallyCode(){return refresh()?document.getElementById('geniallyCode').value:'';}
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
document.getElementById('downloadGame').onclick=()=>{if(refresh())download(lastHTML,'text/html;charset=utf-8',(val('title').replace(/[^a-zа-я0-9]+/gi,'_')||'construction')+'.html');};
document.getElementById('buildGenially').onclick=makeGeniallyCode;
document.getElementById('copyGenially').onclick=async()=>{const code=makeGeniallyCode();if(!code)return;try{await navigator.clipboard.writeText(code);showStatus('Iframe copied / Код скопирован.',true);}catch(e){const out=document.getElementById('geniallyCode');out.focus();out.select();showStatus(document.execCommand('copy')?'Iframe copied / Код скопирован.':'Copy the selected iframe code.',true);}};
document.getElementById('testGame').onclick=()=>{if(!refresh())return;const url=URL.createObjectURL(new Blob([lastHTML],{type:'text/html;charset=utf-8'}));const win=window.open(url,'_blank');if(!win)showStatus('Allow pop-ups to open the game.',false);setTimeout(()=>URL.revokeObjectURL(url),60000);};
document.getElementById('refresh').onclick=()=>refresh(true);
document.getElementById('restartPreview').onclick=()=>refresh(true);
document.getElementById('fullscreenPreview').onclick=()=>document.getElementById('previewFrame').requestFullscreen();
function applyProject(p){
 if(!p||typeof p.fields!=='object'||!p.fields||typeof p.assets!=='object'||!p.assets)throw Error('Invalid project format.');
 // Migrate saved vocabulary-era projects into the two supported question formats.
 if(!('multipleChoiceList' in p.fields)&&!('typedAnswerList' in p.fields)){
  const fields={...p.fields},choice=[],typed=[];
  for(const id of ['definitionList','contextList','fillList']){
   if(fields[id]!==undefined&&typeof fields[id]!=='string')throw Error('Invalid project field: '+id);
   for(const line of (fields[id]||'').split(/\r?\n/).filter(x=>x.trim())){
    const parts=line.split('|').map(x=>x.trim());
    if(id==='fillList')typed.push([parts[2]||'',(parts[1]||'').split(';')[0].trim()].join(' | '));
    else choice.push([parts[1]||'',parts[0]||'',...(parts[2]||'').split(';').map(x=>x.trim())].join(' | '));
   }
  }
  fields.multipleChoiceList=choice.join('\n');fields.typedAnswerList=typed.join('\n');
  p={...p,fields};
 }
 if(typeof p.fields.multipleChoiceList!=='string'||typeof p.fields.typedAnswerList!=='string')throw Error('Both question input areas must be included in the project.');
 const previous=project();
 try{document.getElementById('livesCount').value=defaults.fields.livesCount;for(const id of Object.keys(defaults.fields))if(Object.prototype.hasOwnProperty.call(p.fields,id)){if(typeof p.fields[id]!=='string')throw Error('Invalid project field: '+id);document.getElementById(id).value=p.fields[id];}
 Object.keys(assets).forEach(k=>delete assets[k]);Object.assign(assets,Object.fromEntries(Object.entries(p.assets).filter(([key])=>!/^dictionary(Card|Button)$/.test(key))));const errors=validate(config());if(errors.length)throw Error(errors.join(' • '));
 }catch(e){for(const [id,value] of Object.entries(previous.fields))document.getElementById(id).value=value;Object.keys(assets).forEach(k=>delete assets[k]);Object.assign(assets,previous.assets);throw e;}
 ASSET_DEFS.forEach(([key])=>showAsset(key));refresh(true);
}
const projectFile=document.createElement('input');projectFile.type='file';projectFile.id='projectFile';projectFile.accept='.json,application/json';projectFile.hidden=true;document.body.append(projectFile);
document.getElementById('loadProject').onclick=()=>projectFile.click();projectFile.onchange=()=>{const file=projectFile.files[0];projectFile.value='';if(!file)return;const r=new FileReader();r.onload=()=>{try{applyProject(JSON.parse(String(r.result).replace(/^\uFEFF/,'')));}catch(e){showStatus('Could not load project: '+e.message,false);}};r.onerror=()=>showStatus('Could not read project.',false);r.readAsText(file);};
document.getElementById('reset-content').onclick=()=>{if(confirm('Reset all content and artwork to the supplied example?'))applyProject(defaults);};
readAsset=function(key,file){if(!file)return;if(!/^image\/(png|jpeg|webp|gif)$/i.test(file.type)||file.size>4*1024*1024){showStatus('Choose PNG, JPEG, WebP or GIF up to 4 MB.',false);return;}pendingAssets++;refresh();const r=new FileReader();r.onload=()=>{pendingAssets--;assets[key]=r.result;showAsset(key);refresh();};r.onerror=()=>{pendingAssets--;showStatus('Could not read image.',false);};r.readAsDataURL(file);};
for(const el of document.querySelectorAll('input:not([type=file]),select,textarea:not([readonly])'))el.addEventListener('input',schedulePreview);
for(const label of document.querySelectorAll('.field>label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control)label.htmlFor=control.id;}
refresh();
