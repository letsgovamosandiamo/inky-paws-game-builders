/* Editor integration; the supplied game runtime lives in game-template.js. */
const $=id=>document.getElementById(id);
const defaults=[...document.querySelectorAll('input[id]:not([type=file]),select[id],textarea[id]:not([readonly])')].map(el=>({id:el.id,value:el.value,checked:el.checked}));
const pairs=[['qData','aData'],['qDataText','aDataText']];
const cards=document.createElement('div');cards.id='task-cards';$('qData').closest('.flex-row').previousElementSibling.before(cards);
for(const [q,a] of pairs){const row=$(q).closest('.flex-row'),details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Bulk text editing / Редактировать списком';row.before(details);details.append(summary,row);}
function readRows(){return pairs.flatMap(([q,a],type)=>{const answers=$(a).value.split('\n');return $(q).value.split('\n').map((text,i)=>({q:text.trim(),a:(answers[i]||'').trim(),type})).filter(r=>r.q||r.a);});}
function writeRows(rows){pairs.forEach(([q,a],type)=>{const group=rows.filter(r=>r.type===type);$(q).value=group.map(r=>r.q).join('\n');$(a).value=group.map(r=>r.a).join('\n');});}
function renderCards(){
 cards.replaceChildren();const help=document.createElement('p');help.className='export-note';help.textContent='Each question creates one artifact. Multiple choice: first answer is correct; separate options with |. Typed answers ignore case and surrounding spaces.';cards.append(help);
 readRows().forEach((row,i)=>{const card=document.createElement('div');card.className='task-card';const title=document.createElement('strong');title.textContent='Question '+(i+1)+' · '+(row.type?'Typed answer':'Multiple choice');card.append(title);
 for(const [key,text] of [['q','Question'],['a',row.type?'Answer':'Correct | Wrong | Wrong']]){const label=document.createElement('label');label.textContent=text;const input=document.createElement('input');input.type='text';input.value=row[key];input.dataset.field=key;label.append(input);card.append(label);input.oninput=()=>{const rows=readRows();rows[i][key]=input.value;writeRows(rows);debounceGenerate();};}
 const del=document.createElement('button');del.textContent='Delete question';del.onclick=()=>{writeRows(readRows().filter((r,n)=>n!==i));renderCards();debounceGenerate();};card.append(del);cards.append(card);});
 for(const [type,label] of [[0,'multiple choice'],[1,'typed answer']]){const add=document.createElement('button');add.id='add-'+type;add.textContent='+ Add '+label;add.onclick=()=>{writeRows([...readRows(),{q:'New question',a:type?'Answer':'Correct | Wrong',type}]);renderCards();debounceGenerate();};cards.append(add);}
}
function validate(){
 for(const field of document.querySelectorAll('input[type=number],input[type=range],select'))if(!field.value||!field.checkValidity())throw Error('Choose a valid value for '+field.id+'.');
 for(const id of ['maxLives','enemyCount'])if(!Number.isInteger(Number($(id).value)))throw Error('Use a whole number for '+id+'.');
 if(!readRows().length)throw Error('Add at least one question.');
 for(const [q,a] of pairs){const qs=$(q).value.trim(),as=$(a).value.trim();if(!qs&&!as)continue;if(qs.split('\n').length!==as.split('\n').length)throw Error('Each question needs its corresponding answer row.');if(qs.split('\n').some(v=>!v.trim())||as.split('\n').some(v=>!v.trim()))throw Error('Complete every question and answer.');}
 for(const row of readRows())if(!row.type&&row.a.split('|').some(v=>!v.trim()))throw Error('Remove empty answer options.');
 if(!getInputs().hr.length)throw Error('Provide at least one hero.');
}
function media(value,{audio=false,emoji=false}={}){
 value=value.trim();if(!value)return value;if(Object.prototype.hasOwnProperty.call(JurassicAssets.media,value))return JurassicAssets.media[value];
 if(emoji&&!/^https?:|^data:/i.test(value))return value;
 const data=audio?/^data:audio\/[a-z0-9.+-]+;base64,[a-z0-9+/=]+$/i:/^data:image\/(png|jpeg|gif|webp|avif|bmp);base64,[a-z0-9+/=]+$/i;
 if(!/^https?:\/\//i.test(value)&&!data.test(value))throw Error('Use an HTTP(S) media URL or upload a supported '+(audio?'audio':'image')+' file.');
 return value.replace(/["'<>\\\s()]/g,c=>encodeURIComponent(c).replace(/'/g,'%27').replace(/\(/g,'%28').replace(/\)/g,'%29'));
}
let lastHTML='',pendingMedia=0;
function generateCode(force=false){try{
 validate();if(pendingMedia)throw Error('Wait for media processing to finish.');const cf=getInputs();
 for(const key of ['o1','o2','eI','aI','lI','apI'])cf[key]=media(cf[key],{emoji:true});cf.hr=cf.hr.map(v=>media(v,{emoji:true}));cf.bI=cf.bT==='custom'?media(cf.bI):'';cf.bU=media(cf.bU,{audio:true});
 lastHTML=gameHTML(cf);if(force===true||$('previewFrame').srcdoc!==lastHTML)$('previewFrame').srcdoc=lastHTML;
 if([...cf.hr,...['o1','o2','eI','aI','lI','apI','bI','bU'].map(k=>cf[k])].some(v=>/^https?:/i.test(v)))throw Error('Embed custom media URLs or upload files before exporting the self-contained game.');
 $('generated-code').value='<iframe title="'+escapeHTML(cf.gT)+'" style="width:100%;height:700px;border:0;background:#000" sandbox="allow-scripts" allow="autoplay; fullscreen" allowfullscreen srcdoc="'+escapeHTML(lastHTML)+'"></iframe>';
 $('validation').textContent='';for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=false;return true;
 }catch(e){$('validation').textContent=e.message;$('generated-code').value='';for(const id of ['downloadHtmlBtn','copyIframeBtn'])$(id).disabled=true;return false;}}
function download(content,type,name){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function downloadHTML(){if(generateCode())download(lastHTML,'text/html;charset=utf-8','jurassic_game.html');}
async function copyIframeCode(){if(!generateCode())return;try{await navigator.clipboard.writeText($('generated-code').value);$('validation').textContent='Iframe copied.';}catch(e){$('generated-code').focus();$('generated-code').select();$('validation').textContent=document.execCommand('copy')?'Iframe copied.':'Copy the selected iframe code.';}}
function openNewWindow(){if(!generateCode())return;const popup=window.open('','_blank','popup,width=1000,height=800,resizable=yes,scrollbars=yes');if(!popup){$('validation').textContent='Allow pop-ups to open the game.';return;}popup.opener=null;popup.document.open();popup.document.write(lastHTML);popup.document.close();}
$('reset-content').onclick=()=>{if(!confirm('Reset all content and settings to the supplied example?'))return;for(const d of defaults){$(d.id).value=d.value;$(d.id).checked=d.checked;}toggleCustomBg();renderCards();generateCode(true);};
async function readMedia(file,target,limit){
 const audio=target==='bgmUrl';if(!(audio?/^audio\/[a-z0-9.+-]+$/i:/^image\/(png|jpeg|gif|webp|avif|bmp)$/).test(file.type)||file.size>limit)throw Error('Choose a supported '+(audio?'audio':'image')+' file up to '+limit/1048576+' MB.');
 return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Could not read file.'));r.readAsDataURL(file);});
}
handleFileUpload=async function(event){const el=event.target,file=el.files[0];el.value='';if(!file)return;pendingMedia++;try{$(el.dataset.target).value=await readMedia(file,el.dataset.target,Number(el.dataset.limit));pendingMedia--;generateCode();}catch(e){pendingMedia--;$('validation').textContent=e.message;}};
handleHeroesUpload=async function(event){const files=[...event.target.files];event.target.value='';pendingMedia++;try{const images=await Promise.all(files.map(f=>readMedia(f,'heroesImg',2097152)));$('heroesImg').value=[$('heroesImg').value.trim(),...images].filter(Boolean).join('\n');pendingMedia--;generateCode();}catch(e){pendingMedia--;$('validation').textContent=e.message;}};
async function embedUrls(target,limit){const values=target==='heroesImg'?$(target).value.trim().split('\n'):[$(target).value.trim()];pendingMedia++;try{const embedded=[];for(const value of values){if(!/^https?:\/\//i.test(value)||JurassicAssets.media[value]){embedded.push(value);continue;}const response=await fetch(value);if(!response.ok)throw Error('Download failed');embedded.push(await readMedia(await response.blob(),target,limit));}$(target).value=embedded.join('\n');pendingMedia--;generateCode();}catch(e){pendingMedia--;$('validation').textContent='Could not embed media: '+e.message+' Upload the file if its host blocks downloads.';}}
for(const input of document.querySelectorAll('input[type=file][data-target],#heroes-files')){const button=document.createElement('button');button.type='button';button.textContent='Embed media URL'+(input.id==='heroes-files'?'s':'');button.onclick=()=>embedUrls(input.dataset.target||'heroesImg',Number(input.dataset.limit)||2097152);input.after(button);}
for(const pair of pairs)for(const id of pair)$(id).addEventListener('input',renderCards);
for(const el of document.querySelectorAll('input:not([type=file]),select,textarea:not([readonly])')){el.addEventListener('input',debounceGenerate);el.addEventListener('change',debounceGenerate);}
for(const label of document.querySelectorAll('label')){const control=label.parentElement.querySelector('input[id],select[id],textarea[id]');if(control&&!label.querySelector('input'))label.htmlFor=control.id;}
renderCards();generateCode();
