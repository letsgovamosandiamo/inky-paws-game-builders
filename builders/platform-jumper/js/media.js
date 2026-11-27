(function () {
  'use strict';
  const S=window.InkyJumper;
  function read(file,kind) {
    return new Promise((resolve,reject)=>{
      const limit=kind==='audio'?12:5;
      if(file.size>limit*1024*1024)return reject(new Error('Choose a '+kind+' smaller than '+limit+' MB.'));
      if(!file.type.startsWith(kind+'/')||file.type==='image/svg+xml')return reject(new Error('Choose a supported '+kind+' file. For images use PNG, JPEG, GIF, WebP, AVIF, or BMP.'));
      const reader=new FileReader();reader.onerror=()=>reject(new Error('Could not read that file.'));
      reader.onload=()=>{try{resolve(S.Project.media(reader.result,kind));}catch(e){reject(e);}};reader.readAsDataURL(file);
    });
  }
  function control({label,kind='image',value='',onChange}) {
    const wrap=document.createElement('div');wrap.className='media-control';
    const title=document.createElement('label');title.textContent=label;
    const url=document.createElement('input');url.type='url';url.placeholder='https://…';url.setAttribute('aria-label',label+' URL');title.append(url);
    const file=document.createElement('input');file.type='file';file.accept=kind==='image'?'image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif':'audio/*';file.setAttribute('aria-label','Upload '+label.toLowerCase());
    const clear=document.createElement('button');clear.type='button';clear.textContent='Clear';
    const row=document.createElement('div');row.className='media-row';row.append(file,clear);
    const status=document.createElement('div');status.className='media-status';
    let src=value,ticket=0;
    function render(){url.value=src.startsWith('data:')?'':src;url.placeholder=src.startsWith('data:')?'Uploaded file included · URL replaces it':'https://…';status.replaceChildren();
      const note=document.createElement('span');note.textContent=src?(src.startsWith('data:')?'Included in project and exported game':'Linked media · internet required'):'Optional · built-in default / no media';
      if(src){const preview=document.createElement(kind==='audio'?'audio':'img');preview.src=src;if(kind==='audio'){preview.controls=true;preview.preload='none';}else preview.alt='';preview.onerror=()=>{preview.remove();note.textContent='Could not load this media. Check the URL or upload a file.';};status.append(preview);}status.append(note);
    }
    url.addEventListener('input',()=>url.setCustomValidity(''));
    url.addEventListener('change',()=>{try{const next=S.Project.media(url.value,kind);ticket++;src=next;onChange(src);render();}catch(e){url.setCustomValidity(e.message);url.reportValidity();}});
    clear.onclick=()=>{ticket++;src='';file.value='';url.setCustomValidity('');onChange(src);render();};
    file.onchange=async()=>{const f=file.files[0];if(!f)return;const token=++ticket;S.pendingMedia=(S.pendingMedia||0)+1;file.disabled=true;
      try{const result=await read(f,kind);if(token!==ticket||!wrap.isConnected)return;src=result;onChange(src);render();}catch(e){S.notify(e.message,true);}finally{file.disabled=false;file.value='';S.pendingMedia--;}
    };
    wrap.append(title,row,status);render();return wrap;
  }
  S.Media={read,control};
})();
