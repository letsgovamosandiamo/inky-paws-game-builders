// Supplied game template; safe serialization and offline assets preserve its presentation and mechanics.
function escapeHTML(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function safeJSON(value){return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
function gameHTML(cf) {
            const lang = dicts[cf.l] || dicts['EN'];
            const qJ = safeJSON(buildQ(cf.qR, cf.aR, cf.qTR, cf.aTR));

            const bgs = {
                grass: "background:#3b5e2b;background-image:radial-gradient(#2d4c1e 15%,transparent 16%),radial-gradient(#2d4c1e 15%,transparent 16%);background-size:60px 60px;background-position:0 0,30px 30px;",
                sand: "background:#e4c88a;background-image:radial-gradient(#d1b16a 15%,transparent 16%),radial-gradient(#d1b16a 15%,transparent 16%);background-size:60px 60px;background-position:0 0,30px 30px;",
                dirt: "background:#5c4033;background-image:radial-gradient(#422e25 15%,transparent 16%),radial-gradient(#422e25 15%,transparent 16%);background-size:60px 60px;background-position:0 0,30px 30px;",
                lava: "background:#b22222;background-image:radial-gradient(#ff4500 20%,transparent 20%),radial-gradient(#8b0000 20%,transparent 20%);background-size:60px 60px;background-position:0 0,30px 30px;",
                sky: "background:#70a5d7;background-image:radial-gradient(#9ac4eb 20%,transparent 20%),radial-gradient(#9ac4eb 20%,transparent 20%);background-size:80px 80px;background-position:0 0,40px 40px;",
                water: "background:#2b6a78;background-image:radial-gradient(#1e4d58 15%,transparent 16%),radial-gradient(#1e4d58 15%,transparent 16%);background-size:60px 60px;background-position:0 0,30px 30px;"
            };
            let bgCSS = "";
            if (cf.bT === 'custom' && cf.bI) {
                let url = cf.bI.replace(/['"]/g,'');
                let sz = (cf.bS === 'tile_large') ? '500px 500px' : '200px 200px';
                bgCSS = `background:#111 url('${url}') repeat; background-size:${sz};`;
            } else {
                bgCSS = bgs[cf.bT];
            }

            const gameScript = `
const $=id=>document.getElementById(id),$$=s=>document.querySelectorAll(s);
window.onload=()=>{window.focus();}; document.body.onclick=()=>{window.focus();};

function rO(v){const d=document.createElement('div');if(v.startsWith('http')||v.startsWith('data:')){const i=document.createElement('img');i.src=v;i.style.cssText='width:100%;height:100%;object-fit:contain;pointer-events:none;';d.append(i);}else d.textContent=v;return d.innerHTML;}
const qD=${qJ},hr=${safeJSON(cf.hr)};
let gSt=0; // 0:Start, 1:Play, 2:Quiz, 3:End
let pX=1250,pY=1250,sp=4.5,cL=${cf.mL},aC=0,tA=qD.length,iIn=0,isP=0;
let ks={u:0,d:0,l:0,r:0},en=[],ar=[],ob=[],hl=[],cAi=-1,aQt=null,qFi=0,hFi=0;
let vp=$('vp'),w=$('w'),pO=$('p'),sEn=${cf.uS},aCx,bgM=new Audio(${safeJSON(cf.bU)});bgM.loop=1;bgM.volume=0.2;

window.tS=function(){sEn=!sEn;$('s-b').innerText=sEn?'🔊':'🔇';if(sEn){iA();if(!isP)bgM.play().catch(()=>{});}else bgM.pause();};
window.tP=function(){
    if(gSt!==1)return;
    isP=!isP;
    $('p-b').innerText=isP?'▶️':'⏸️';
    $('pa-m').style.display=isP?'flex':'none';
    if(isP){
        ks={u:0,d:0,l:0,r:0}; // stop movement on pause
        if(sEn)bgM.pause();
    }else{
        if(sEn)bgM.play().catch(()=>{});
        requestAnimationFrame(gL);
    }
};

function iA(){if(!aCx)aCx=new(window.AudioContext||window.webkitAudioContext)();if(aCx.state==='suspended')aCx.resume();}
function pS(t){if(!sEn)return;iA();let o=aCx.createOscillator(),g=aCx.createGain(),n=aCx.currentTime;o.connect(g);g.connect(aCx.destination);
if(t==='h'||t==='w'){o.type='sawtooth';o.frequency.setValueAtTime(150,n);o.frequency.exponentialRampToValueAtTime(40,n+0.3);g.gain.setValueAtTime(0.3,n);g.gain.exponentialRampToValueAtTime(0.01,n+0.3);o.start(n);o.stop(n+0.3);}
else if(t==='c'){o.type='sine';o.frequency.setValueAtTime(400,n);o.frequency.exponentialRampToValueAtTime(800,n+0.2);g.gain.setValueAtTime(0.2,n);g.gain.exponentialRampToValueAtTime(0.01,n+0.2);o.start(n);o.stop(n+0.2);}
else if(t==='a'){o.type='square';o.frequency.setValueAtTime(600,n);o.frequency.exponentialRampToValueAtTime(1200,n+0.1);g.gain.setValueAtTime(0.1,n);g.gain.exponentialRampToValueAtTime(0.01,n+0.1);o.start(n);o.stop(n+0.1);}}

const gr=$('d-g'); let sH=hr[0]||'';
function rnH(){gr.innerHTML=''; hr.forEach((u,i)=>{let c=document.createElement('div');c.className='d-c'+(i===hFi?' s':'');c.innerHTML=rO(u);c.onclick=()=>{hFi=i;rnH();sH=u;$('st-b').style.display='inline-block';};gr.appendChild(c);}); sH=hr[hFi]; $('st-b').style.display='inline-block';}
rnH();

window.sG=function(){if(sEn){iA();bgM.play().catch(()=>{});}$('s-b').innerText=sEn?'🔊':'🔇';$('p-b').style.display='flex';$('s-s').style.display='none';pO.style.display='flex';pO.innerHTML=rO(sH);uL();iI();gO(60);sA();sE(${cf.eC});sHL(4);if('ontouchstart' in window||navigator.maxTouchPoints>0)$('dp').style.display='flex';gSt=1;window.focus();requestAnimationFrame(gL);};

function gO(c){
    let o1 = ${safeJSON(cf.o1)};
    let o2 = ${safeJSON(cf.o2)};
    if(!o1 && !o2) o1 = '🌴';

    for(let i=0;i<c;i++){
        let e=document.createElement('div');
        e.className='g-o ob';
        let iP=Math.random()>0.5;
        let imgChoice = (iP && o2) ? o2 : o1;
        if(!imgChoice) imgChoice = o1 || '🌴';

        e.innerHTML=rO(imgChoice);
        let s=iP?80:60;
        e.style.fontSize=s+'px';
        e.style.width=s+'px';
        e.style.height=s+'px';
        let x,y,sf,attempts=0;
        let r=s*0.35;
        do{
            sf=1;
            x=Math.random()*2300+100;
            y=Math.random()*2300+100;
            if(Math.abs(x-1250)<150&&Math.abs(y-1250)<150){sf=0;continue;}
            for(let o of ob){
                if(Math.sqrt((x-o.x)**2+(y-o.y)**2) < (r + o.r + 60)){sf=0;break;}
            }
            attempts++;
            if(attempts>200)break;
        }while(!sf);
        e.style.left=x+'px';
        e.style.top=y+'px';
        w.appendChild(e);
        ob.push({x:x,y:y,r:r});
    }
}

function sA(){qD.forEach((q,i)=>{let e=document.createElement('div');e.className='g-o ar';e.innerHTML=rO(${safeJSON(cf.aI)});let p=gP();e.style.left=p.x+'px';e.style.top=p.y+'px';w.appendChild(e);ar.push({e:e,x:p.x,y:p.y,a:1,q:q,i:i,r:25});});}
function sE(c){for(let i=0;i<c;i++){let e=document.createElement('div');e.className='g-o en';e.innerHTML=rO(${safeJSON(cf.eI)});let p=gP();e.style.left=p.x+'px';e.style.top=p.y+'px';w.appendChild(e);en.push({e:e,x:p.x,y:p.y,r:35,dx:(Math.random()>0.5?1:-1)*(Math.random()*1.5+0.5),dy:(Math.random()>0.5?1:-1)*(Math.random()*1.5+0.5)});}}
function sHL(c){for(let i=0;i<c;i++){let e=document.createElement('div');e.className='g-o hl';e.innerHTML=rO(${safeJSON(cf.apI)});let p=gP();e.style.left=p.x+'px';e.style.top=p.y+'px';w.appendChild(e);hl.push({e:e,x:p.x,y:p.y,a:1,r:20});}}
function gP(){let x,y,sf=0;while(!sf){x=Math.random()*2300+100;y=Math.random()*2300+100;sf=1;for(let o of ob)if(Math.sqrt((x-o.x)**2+(y-o.y)**2)<80)sf=0;}return{x,y};}
function uL(){let c=$('l-c');c.innerHTML='';for(let i=0;i<${cf.mL};i++){let d=document.createElement('div');d.className='ht'+(i>=cL?' ls':'');d.innerHTML=rO(${safeJSON(cf.lI)});c.appendChild(d);}if(cL<=0)eG(0);}
function iI(){let c=$('i-c');c.innerHTML='';for(let i=0;i<tA;i++)c.innerHTML+='<div class="i-s" id="sl-'+i+'"></div>';}

function gL(){if(gSt!==1||isP)return;hM();uC();uE();cC();requestAnimationFrame(gL);}

function hM(){let nX=pX,nY=pY;if(ks.u)nY-=sp;if(ks.d)nY+=sp;if(ks.l){nX-=sp;pO.style.transform="translate(-50%,-50%) scaleX(1)";}if(ks.r){nX+=sp;pO.style.transform="translate(-50%,-50%) scaleX(-1)";}if(nX<35)nX=35;if(nX>2465)nX=2465;if(nY<35)nY=35;if(nY>2465)nY=2465;let cX=1,cY=1;for(let o of ob){if(Math.sqrt((nX-o.x)**2+(pY-o.y)**2)<${Math.round(cf.cS*0.35)}+o.r)cX=0;if(Math.sqrt((pX-o.x)**2+(nY-o.y)**2)<${Math.round(cf.cS*0.35)}+o.r)cY=0;}if(cX)pX=nX;if(cY)pY=nY;pO.style.left=pX+'px';pO.style.top=pY+'px';}
function uC(){let cX=Math.max(0,Math.min(pX-vp.clientWidth/2,2500-vp.clientWidth)),cY=Math.max(0,Math.min(pY-vp.clientHeight/2,2500-vp.clientHeight));w.style.transform='translate('+(-cX)+'px,'+(-cY)+'px)';}
function uE(){en.forEach(e=>{e.x+=e.dx;e.y+=e.dy;if(e.x<=35||e.x>=2465)e.dx*=-1;if(e.y<=35||e.y>=2465)e.dy*=-1;if(e.dx>0)e.e.classList.add('fl');else e.e.classList.remove('fl');e.e.style.left=e.x+'px';e.e.style.top=e.y+'px';});}
function cC(){ar.forEach(a=>{if(a.a&&Math.sqrt((pX-a.x)**2+(pY-a.y)**2)<30+a.r)tQ(a);});if(!iIn)en.forEach(e=>{if(Math.sqrt((pX-e.x)**2+(pY-e.y)**2)<${Math.round(cf.cS*0.35)}+e.r){pS('h');tD();}});hl.forEach(h=>{if(!h.a)return;let d=Math.sqrt((pX-h.x)**2+(pY-h.y)**2);if(d<200)h.e.classList.add('v');else h.e.classList.remove('v');if(d<30+h.r){if(cL<${cf.mL}){pS('a');cL++;h.a=0;h.e.style.display='none';uL();sF("+1 LIFE",'#0f0');}}});}
function tD(){cL--;uL();sF('${lang.wr}','#f00');iIn=1;pO.classList.add('in');pY+=40;setTimeout(()=>{iIn=0;pO.classList.remove('in');},1500);}
function sF(t,c){let e=document.createElement('div');e.className='d-t';e.style.color=c;e.innerText=t;e.style.left=pX+'px';e.style.top=(pY-30)+'px';w.appendChild(e);setTimeout(()=>e.remove(),1000);}
function uQF(i){qFi=i;$$('.o-b').forEach((b,j)=>{if(j===i)b.classList.add('fc');else b.classList.remove('fc');});}
function tQ(a){gSt=2;cAi=a.i;aQt=a.q.t;ks={u:0,d:0,l:0,r:0};$('q-q').innerText=a.q.q;let oB=$('q-o');oB.innerHTML='';if(aQt==='c'){let os=[...a.q.o].sort(()=>Math.random()-0.5);qFi=0;os.forEach((o,i)=>{let b=document.createElement('button');b.className='o-b'+(i===0?' fc':'');b.innerText=o.t;b.onmouseenter=()=>uQF(i);b.onclick=()=>hA(b,o.c);oB.appendChild(b);});}else{let i=document.createElement('input');i.type='text';i.className='q-i';i.placeholder='${lang.ta}';let b=document.createElement('button');b.className='o-b fc';b.innerText='${lang.su}';b.onclick=()=>{let v=i.value.trim().toLowerCase();hA(b,v===a.q.a.trim().toLowerCase());};oB.appendChild(i);oB.appendChild(b);setTimeout(()=>i.focus(),100);}$('q-m').style.display='flex';pY+=20;hM();}
function hA(b,c){$$('.o-b,.q-i').forEach(x=>x.disabled=1);if(c){pS('c');b.classList.add('cr');setTimeout(()=>{document.getElementById('q-m').style.display='none';let a=ar[cAi];a.a=0;a.e.style.display='none';$('sl-'+aC).innerHTML=rO(${safeJSON(cf.aI)});aC++;gSt=1;window.focus();sF('${lang.ri}','#facc15');requestAnimationFrame(gL);if(aC>=tA)eG(1);},800);}else{pS('w');b.classList.add('wr');setTimeout(()=>{document.getElementById('q-m').style.display='none';tD();if(cL>0){gSt=1;window.focus();requestAnimationFrame(gL);}},800);}}
function eG(w){gSt=3;$('e-s').style.display='flex';let t=$('e-t');if(w){t.innerText='${lang.w}';t.style.color="#4caf50";}else{t.innerText='${lang.l}';t.style.color="#ef5350";}}

window.addEventListener('keydown',e=>{
    if(gSt===0){
        if(e.key==='ArrowLeft'||e.key==='a'){e.preventDefault();hFi=Math.max(0,hFi-1);rnH();}
        if(e.key==='ArrowRight'||e.key==='d'){e.preventDefault();hFi=Math.min(hr.length-1,hFi+1);rnH();}
        if(e.key==='Enter'){e.preventDefault();sG();}
    } else if(gSt===2){
        let bs=$$('.o-b');
        if(aQt==='c'){if(e.key==='ArrowUp'||e.key==='w'){e.preventDefault();uQF(Math.max(0,qFi-1));}if(e.key==='ArrowDown'||e.key==='s'){e.preventDefault();uQF(Math.min(bs.length-1,qFi+1));}if(e.key==='Enter'){e.preventDefault();bs[qFi].click();}}
        else if(aQt==='t'&&e.key==='Enter'){e.preventDefault();bs[0].click();}
    } else if(gSt===3){
        if(e.key==='Enter'){e.preventDefault();location.reload();}
    } else if(gSt===1){
        if(e.key.toLowerCase()==='p'||e.key==='Escape'){e.preventDefault();tP();}
        if(!isP) { 
            if(e.key==='ArrowUp'||e.key==='w')ks.u=1;if(e.key==='ArrowDown'||e.key==='s')ks.d=1;if(e.key==='ArrowLeft'||e.key==='a')ks.l=1;if(e.key==='ArrowRight'||e.key==='d')ks.r=1;
        }
    }
});
window.addEventListener('keyup',e=>{if(gSt===1){if(e.key==='ArrowUp'||e.key==='w')ks.u=0;if(e.key==='ArrowDown'||e.key==='s')ks.d=0;if(e.key==='ArrowLeft'||e.key==='a')ks.l=0;if(e.key==='ArrowRight'||e.key==='d')ks.r=0;}});
const sD=(id,k)=>{let b=$(id);if(!b)return;let p=e=>{e.preventDefault();ks[k]=1;};let r=e=>{e.preventDefault();ks[k]=0;};b.addEventListener('touchstart',p);b.addEventListener('touchend',r);b.addEventListener('mousedown',p);b.addEventListener('mouseup',r);b.addEventListener('mouseleave',r);};
sD('b-u','u');sD('b-d','d');sD('b-l','l');sD('b-r','r');
`;

            return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"><title>${escapeHTML(cf.gT)}</title><style>${JurassicAssets.fontCSS}body,html{margin:0;padding:0;background:#000;color:#fff;font-family:'Press Start 2P',cursive;overflow:hidden;width:100%;height:100%;user-select:none;-webkit-user-select:none;}#vp{position:relative;width:100vw;height:100vh;overflow:hidden;background:#000;outline:none;}#w{position:absolute;top:0;left:0;width:2500px;height:2500px;${bgCSS}transition:transform 0.05s linear;}.w-b{position:absolute;inset:0;border:20px solid rgba(0,0,0,0.5);pointer-events:none;z-index:10;box-shadow:inset 0 0 50px #000;}#s-s{position:absolute;inset:0;background:rgba(0,0,0,0.85);z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:20px;}h1{color:#facc15;text-shadow:3px 3px 0 #d97706;font-size:clamp(20px,4vw,30px);margin-bottom:10px;line-height:1.4;}.sub{font-size:10px;color:#aaa;margin-bottom:30px;line-height:1.5;max-width:80%;}#d-g{display:flex;gap:15px;flex-wrap:wrap;justify-content:center;max-width:600px;margin-bottom:30px;}.d-c{width:60px;height:60px;font-size:40px;border:3px solid #555;background:rgba(0,0,0,0.6);border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:0.2s;overflow:hidden;}.d-c.s{border-color:#facc15;background:rgba(90,75,18,0.8);box-shadow:0 0 15px #facc15;transform:scale(1.1);animation:bc 1s infinite;}@keyframes bc{0%,100%{transform:scale(1.1) translateY(0);}50%{transform:scale(1.1) translateY(-5px);}}.btn{background:#d97706;color:#fff;border:3px solid #facc15;padding:15px 30px;font-family:inherit;font-size:14px;cursor:pointer;text-transform:uppercase;box-shadow:4px 4px 0 #000;transition:0.1s;}.btn:active{transform:translate(4px,4px);box-shadow:0 0 0 #000;}#hud{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;z-index:500;pointer-events:none;}.ht{font-size:24px;display:flex;align-items:center;justify-content:center;width:24px;height:24px;filter:drop-shadow(2px 2px 0 #000);}.ht.ls{filter:grayscale(100%) brightness(0.3);}#i-c{display:flex;gap:5px;background:rgba(0,0,0,0.5);padding:5px;border:2px solid #555;border-radius:5px;}.i-s{font-size:20px;width:24px;height:24px;border:1px dashed #777;background:rgba(0,0,0,0.3);display:flex;justify-content:center;align-items:center;}.btn-c{pointer-events:auto;background:rgba(0,0,0,0.6);border:2px solid #555;border-radius:50%;width:36px;height:36px;display:flex;align-items:center;justify-content:center;font-size:16px;cursor:pointer;} .g-o{position:absolute;font-size:40px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 5px 5px rgba(0,0,0,0.5));transform:translate(-50%,-50%);}#p{width:${cf.cS}px;height:${cf.cS}px;font-size:${Math.round(cf.cS * 0.85)}px;z-index:20;}.en{width:70px;height:70px;font-size:60px;z-index:15;}#p.in{animation:bl 0.2s infinite;opacity:0.7;}@keyframes bl{0%{filter:brightness(2) sepia(1);}100%{filter:none;}}.en.fl{transform:translate(-50%,-50%) scaleX(-1);}.ob{z-index:12;filter:drop-shadow(0 8px 8px rgba(0,0,0,0.8));}.ar{font-size:30px;width:40px;height:40px;z-index:10;animation:fO 2s infinite ease-in-out;}.hl{font-size:24px;width:30px;height:30px;z-index:10;opacity:0;transition:opacity 0.5s ease;animation:fO 2s infinite reverse;}.hl.v{opacity:1;}@keyframes fO{0%,100%{margin-top:0;}50%{margin-top:-5px;}}#dp{position:absolute;bottom:20px;left:20px;width:140px;height:140px;z-index:600;display:flex;flex-wrap:wrap;opacity:0.5;}.d-b{width:33.33%;height:33.33%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,0.5);border:2px solid #555;font-size:16px;border-radius:10px;cursor:pointer;color:#fff;}.d-b:active{background:rgba(255,255,255,0.5);}.em{background:transparent;border:none;pointer-events:none;}#q-m{position:absolute;inset:0;background:rgba(0,0,0,0.8);z-index:1000;display:none;flex-direction:column;align-items:center;justify-content:center;padding:20px;text-align:center;}.q-b{background:#222;border:4px solid #facc15;padding:20px;width:90%;max-width:400px;box-shadow:8px 8px 0 #000;}#q-q{font-size:12px;margin-bottom:20px;line-height:1.6;color:#fff;}#q-o{display:flex;flex-direction:column;gap:10px;}.q-i{width:100%;box-sizing:border-box;padding:15px;font-family:inherit;font-size:12px;margin-bottom:5px;text-align:center;background:#111;color:#facc15;border:2px solid #555;text-transform:uppercase;}.q-i:focus{border-color:#facc15;outline:none;}.o-b{background:#111;color:#fff;border:2px solid #555;padding:15px;font-family:inherit;font-size:10px;cursor:pointer;text-align:left;}.o-b.fc,.o-b:hover:not(:disabled){border-color:#facc15;background:#333;}.o-b.cr{background:#2e7d32!important;border-color:#4caf50!important;}.o-b.wr{background:#c62828!important;border-color:#ef5350!important;}#e-s{position:absolute;inset:0;background:rgba(0,0,0,0.9);z-index:1500;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;}#e-t{font-size:clamp(24px,5vw,40px);margin-bottom:20px;text-shadow:4px 4px 0 #000;}.d-t{position:absolute;font-size:16px;text-shadow:2px 2px 0 #000;z-index:800;pointer-events:none;animation:fU 1s forwards;font-weight:bold;}@keyframes fU{0%{transform:translateY(0) scale(1);opacity:1;}100%{transform:translateY(-40px) scale(1.5);opacity:0;}}</style></head><body tabindex="0">
<div id="vp"><div id="w"><div class="w-b"></div><div id="p" class="g-o" style="display:none;"></div></div><div id="s-s"><h1 id="m-title">${escapeHTML(cf.gT)}</h1><div class="sub" id="m-sub">${escapeHTML(cf.gS)}</div><div id="d-g"></div><button class="btn" id="st-b" onclick="sG()" style="display:none;">${lang.st}</button></div><div id="hud"><div style="display:flex;gap:5px;" id="l-c"></div><div style="display:flex;align-items:flex-start;gap:10px;"><div id="i-c"></div><div style="display:flex;flex-direction:column;gap:5px;"><div class="btn-c" id="s-b" onclick="tS()">🔇</div><div class="btn-c" id="p-b" onclick="tP()" style="display:none;">⏸️</div></div></div></div><div id="dp" style="display:none;"><div class="em"></div><div class="d-b" id="b-u">▲</div><div class="em"></div><div class="d-b" id="b-l">◀</div><div class="d-b" id="b-d">▼</div><div class="d-b" id="b-r">▶</div></div><div id="q-m"><div class="q-b"><div id="q-q"></div><div id="q-o"></div></div></div><div id="e-s"><div id="e-t"></div><button class="btn" onclick="location.reload()">${lang.r}</button></div><div id="pa-m" style="display:none;position:absolute;inset:0;background:rgba(0,0,0,0.7);z-index:900;align-items:center;justify-content:center;font-size:clamp(24px,5vw,50px);color:#facc15;text-shadow:4px 4px 0 #000;">${lang.pa}</div></div>
<script>${gameScript}<\/script></body></html>`;


        }

