
      const ASSET_DEFS=[
 ['background','1. Общий фон'],['header','2. Панель заголовка'],['gridFrame','3. Рамка игрового поля'],['closedTile','4. Закрытая клетка'],['openTile','5. Открытая клетка'],['player','6. Персонаж игрока'],['find','7. Изображение находки'],['progressOff','8. Пустой сегмент прогресса'],['progressOn','9. Заполненный сегмент'],['topActive','10. Верхний объект в процессе'],['topDone','11. Завершённый верхний объект'],['modal','12. Карточка задания'],['button','13. Фон основной кнопки'],['reward','14. Финальная награда'],['logo','15. Логотип / эмблема'],['progressFrame','16. Фон панели прогресса']
];
const assets={};
const assetGrid=document.getElementById('assetGrid');
assetGrid.querySelectorAll('.asset').forEach(box=>{const key=box.dataset.asset;box.querySelector('input').addEventListener('change',e=>readAsset(key,e.target.files[0]));box.querySelector('button').addEventListener('click',()=>{delete assets[key];box.querySelector('input').value='';showAsset(key);schedulePreview()})});
function readAsset(key,file){if(!file)return;if(file.size>4*1024*1024){showStatus('Файл слишком большой: '+file.name+'. Рекомендуемый максимум — 4 МБ.',false);return}const r=new FileReader();r.onload=()=>{assets[key]=r.result;showAsset(key);schedulePreview()};r.readAsDataURL(file)}
function showAsset(key){const p=document.getElementById('pv-'+key);p.innerHTML=assets[key]?`<img src="${assets[key]}" alt="">`:'<span>не загружен</span>'}
function parseQuestions(){const out=[],errors=[];
 for(const [id,type,label] of [['multipleChoiceList','choice','Multiple Choice'],['typedAnswerList','typed','Type the Answer']]){
  document.getElementById(id).value.split(/\r?\n/).forEach((line,i)=>{
   if(!line.trim())return;
   const p=line.split('|').map(s=>s.trim());
   if(p.some(s=>!s)|| (type==='choice'?(p.length<3||p.length>5):p.length!==2)){
    errors.push(label+', line '+(i+1)+': '+(type==='choice'?'use Question | Correct Answer | 1–3 wrong answers (2–4 options total).':'use Question | Correct Answer, with exactly two fields.')+' All fields must contain text.');return;
   }
   if(type==='choice'&&new Set(p.slice(1).map(x=>x.toLowerCase())).size!==p.length-1){errors.push(label+', line '+(i+1)+': answer options must be distinct.');return;}
   out.push({type,prompt:p[0],answer:p[1],...(type==='choice'?{choices:p.slice(2)}:{})});
  });
 }
 if(!out.length)errors.push('Add at least one valid question.');
 const n=+document.getElementById('gridSize').value;if(out.length>n*n-1)errors.push('This board supports at most '+(n*n-1)+' questions. Choose a larger board or reduce the question count.');
 return {out,errors};
}
function val(id){return document.getElementById(id).value.trim()}
function config(){const q=parseQuestions();return {title:val('title')||'Поиск находок',subtitle:val('subtitle'),findsLabel:val('findsLabel')||'находки',actionText:val('actionText')||'Исследуйте соседние клетки',uiLang:val('interfaceLang')||'ru',winTitle:val('winTitle')||'Миссия выполнена!',progressLabel:val('progressLabel')||'Прогресс',livesCount:+val('livesCount'),gridSize:+val('gridSize'),segments:+val('segments'),assets:{...assets},questions:q.out,errors:q.errors}}
function showStatus(text,ok){const e=document.getElementById('status');e.textContent=text;e.className='status show '+(ok?'ok':'bad')}
function project(){const ids=['livesCount','exportMode','title','findsLabel','subtitle','actionText','gridSize','segments','interfaceLang','winTitle','progressLabel','multipleChoiceList','typedAnswerList'],fields={};ids.forEach(id=>fields[id]=document.getElementById(id).value);return {version:6,fields,assets:{...assets}}}
document.getElementById('saveProject').onclick=()=>{const blob=new Blob([JSON.stringify(project(),null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='game_editor_project.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
