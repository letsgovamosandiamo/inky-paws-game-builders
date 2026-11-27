// Original supplied game template. Only serialization, literal life text and asset inlining are adapted.
function escapeHTML(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function safeJSON(value){return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
function selectedFonts(conf){
 const names=['Montserrat',...([conf.titleFont,conf.qFont].map(value=>value.split(',')[0].replace(/['"]/g,'').trim()))];
 const licenses=names.map(name=>'/* '+(DungeonAssets.fontLicenses[name.toLowerCase().replace(/[^a-z0-9]/g,'')]||'')+' */').join('\n');
 return licenses+DungeonAssets.fontCSS.split('}').filter(rule=>names.some(name=>rule.includes("font-family: '"+name+"'")||rule.includes('font-family: '+name+';'))).map(rule=>rule+'}').join('\n');
}
                function gameHTML(conf) {
            let winImgHtml = conf.winBg ? `<img src="${conf.winBg}" class="result-img">` : '';
            let loseImgHtml = conf.loseBg ? `<img src="${conf.loseBg}" class="result-img">` : '';

            const safeHtmlCode = `<!DOCTYPE html>
<html lang="${conf.lang.toLowerCase()}">
<head>
<meta charset="UTF-8">
<style>
    ${selectedFonts(conf)}

    html, body { margin: 0 !important; padding: 0 !important; width: 100% !important; height: 100% !important; overflow: hidden !important; background: #000 !important; font-family: 'Montserrat', sans-serif !important;}
    #game-container { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; background: url('${conf.bgUrl}') center/cover no-repeat !important; user-select: none !important; box-sizing: border-box !important; overflow: hidden !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; }
    #game-container::before { content: '' !important; position: absolute !important; inset: 0 !important; background: rgba(0,0,0,0.15) !important; pointer-events: none !important; z-index: 1 !important; transition: opacity 1.5s ease !important; }
    #game-container.game-won::before { opacity: 0 !important; }
    #game-container:focus { outline: none !important; }
    * { box-sizing: border-box !important; }

    .top-bar { position: absolute !important; top: 10px !important; left: 15px !important; z-index: 200 !important; pointer-events: none !important;}
    .lives { display: flex !important; gap: 4px !important; align-items: center; }
    .heart { width: 30px !important; height: 30px !important; display: flex !important; align-items: center !important; justify-content: center !important; font-size: 26px !important; filter: drop-shadow(0 0 5px rgba(0,0,0,0.9)) !important; transition: 0.3s !important; }
    .heart.lost { filter: grayscale(1) opacity(0.2) !important; }

    .grid-board { position: absolute !important; top: 15px !important; left: 15px !important; right: 15px !important; bottom: 15px !important; display: grid !important; grid-template-columns: repeat(10, 1fr) !important; grid-template-rows: repeat(6, 1fr) !important; background: transparent !important; z-index: 10 !important; gap: 4px !important; }
    .cell { position: relative !important; background: #080808 !important; border-radius: 6px !important; border: 1px solid rgba(255, 215, 0, 0.5) !important; display: flex !important; align-items: center !important; justify-content: center !important; transition: background 0.8s ease, box-shadow 0.8s ease, border-color 0.8s ease !important; cursor: pointer !important; box-shadow: 0 0 15px 9px rgba(255, 215, 0, 0.25), inset 0 0 20px #000 !important; z-index: 5 !important;}
    .cell.visited { background: rgba(0, 0, 0, 0.1) !important; border-color: rgba(255, 255, 255, 0.05) !important; box-shadow: none !important; z-index: 1 !important; }
    .cell.monster-active { z-index: 9999 !important; }
    .cell .exit-door { font-size: clamp(20px, 4vw, 40px) !important; opacity: 0 !important; transition: 0.5s !important; position: absolute !important; top: 50% !important; left: 50% !important; transform: translate(-50%, -50%) !important; filter: drop-shadow(0 0 10px rgba(0,0,0,0.8)) !important;}
    .cell.visited .exit-door { opacity: 1 !important; }
    .cell.door-glow { background: rgba(255, 215, 0, 0.2) !important; border-color: #fff !important; box-shadow: 0 0 40px 15px rgba(255, 215, 0, 0.8), inset 0 0 20px #f39c12 !important; z-index: 150 !important; }

    .player { position: absolute !important; top: 50% !important; left: 50% !important; width: 70% !important; height: 70% !important; object-fit: contain !important; filter: drop-shadow(0 0 10px rgba(255,255,255,0.5)) !important; transition: transform 0.2s ease, opacity 1s ease !important; z-index: 100 !important; pointer-events: none !important; }

    .jump-ghost { position: absolute !important; top: 50% !important; left: 50% !important; width: 100% !important; height: 100% !important; object-fit: contain !important; pointer-events: none !important; z-index: 20 !important; opacity: 0 !important; transform: translate(-50%, -50%) scale(0.1); filter: drop-shadow(0 0 20px #e50914) !important; }
    .jump-ghost.scare { opacity: 1 !important; transform: translate(calc(-50% + var(--ox)), calc(-50% + var(--oy))) scale(8) !important; transition: opacity 0.6s ease, transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; z-index: 200 !important; }
    .jump-ghost.shrink { opacity: 1 !important; transform: translate(-50%, -50%) scale(0.9) !important; transition: transform 1.2s cubic-bezier(0.25, 0.8, 0.25, 1) !important; z-index: 200 !important; }
    .jump-ghost.float { opacity: 0.8 !important; animation: floatGhost 3s infinite ease-in-out !important; filter: drop-shadow(0 0 15px rgba(100, 200, 255, 0.6)) !important; z-index: 40 !important; }
    .jump-ghost.fade-out { opacity: 0 !important; transition: opacity 1s ease !important; }
    @keyframes floatGhost { 0%, 100% { transform: translate(-50%, -60%) scale(0.8); } 50% { transform: translate(-50%, -70%) scale(0.8); } }

    .dpad { position: absolute !important; bottom: 20px !important; left: 50% !important; transform: translateX(-50%) !important; display: flex !important; flex-direction: row !important; gap: 15px !important; z-index: 200 !important; opacity: 0.9 !important; transition: opacity 1s ease !important;}
    .game-won .dpad { opacity: 0 !important; pointer-events: none !important; }
    .dbtn { width: 45px !important; height: 45px !important; background: rgba(15, 52, 96, 0.95) !important; border: 2px solid #535c91 !important; border-radius: 8px !important; display: flex !important; align-items: center !important; justify-content: center !important; font-size: 20px !important; color: #fff !important; cursor: pointer !important; user-select: none !important; backdrop-filter: blur(5px) !important; transition: 0.1s !important; box-shadow: 0 4px 10px rgba(0,0,0,0.5) !important;}
    .dbtn:active { background: #f39c12 !important; transform: scale(0.9) !important; border-color: #f39c12 !important; box-shadow: none !important;}

    .modal-overlay { position: absolute !important; inset: 0 !important; background: rgba(0,0,0,0.2) !important; z-index: 99999 !important; display: flex !important; align-items: center !important; justify-content: center !important; opacity: 0 !important; pointer-events: none !important; transition: 0.3s !important;}
    .modal-overlay.show { opacity: 1 !important; pointer-events: auto !important; }

    .task-box { background-color: #111111 !important; border: 5px solid #444 !important; border-radius: 20px !important; padding: 30px !important; text-align: center !important; max-width: 90% !important; width: 500px !important; box-shadow: 0 15px 50px rgba(0, 0, 0, 0.9) !important; transform: scale(0.8) !important; transition: transform 0.3s ease, border-color 0.3s, background-color 0.3s, box-shadow 0.3s !important; color: #ffffff !important; opacity: 1 !important;}
    .modal-overlay.show .task-box { transform: scale(1) !important; }
    .task-box.monster-mode { border-color: #e50914 !important; box-shadow: 0 0 60px rgba(229, 9, 20, 0.8) !important; background-color: #1a0505 !important; }

    .error-state { border-color: #e50914 !important; box-shadow: 0 0 40px rgba(229, 9, 20, 0.8) !important; }
    .success-glow { border-color: #2ecc71 !important; box-shadow: 0 0 60px rgba(46, 204, 113, 0.8) !important; background-color: rgba(10, 30, 15, 0.95) !important; transition: 0.2s !important;}

    .icon-normal { font-size: 50px !important; margin-bottom: 10px !important; display: none !important; line-height: 1 !important; filter: drop-shadow(0 0 10px rgba(255,255,255,0.5)) !important;}
    .timer-container { position: relative !important; width: 100% !important; height: 40px !important; background-color: #333333 !important; border-radius: 20px !important; margin-bottom: 25px !important; border: 3px solid #555555 !important; overflow: hidden !important; display: none !important; box-shadow: inset 0 0 15px #000 !important;}
    .timer-container.active { display: block !important; }
    .timer-bar { position: absolute !important; top: 0 !important; left: 0 !important; bottom: 0 !important; width: 100% !important; background-color: #e50914 !important; transition: width 1s linear !important; z-index: 1 !important; }
    .timer-text { position: absolute !important; inset: 0 !important; display: flex !important; align-items: center !important; justify-content: center !important; color: #ffffff !important; font-size: 24px !important; font-weight: 900 !important; z-index: 2 !important; font-family: 'Montserrat', sans-serif !important; letter-spacing: 2px !important;}

    .question { font-family: ${conf.qFont} !important; font-size: 26px !important; color: #ffffff !important; margin-bottom: 25px !important; line-height: 1.4 !important; font-weight: bold !important; }

    @keyframes shakeBtn { 0%, 100% { transform: translateX(0); } 20%, 60% { transform: translateX(-10px); } 40%, 80% { transform: translateX(10px); } }

    .ans-btn { background-color: #333333 !important; border: 2px solid #777 !important; color: #ffffff !important; font-family: ${conf.qFont} !important; font-weight: bold !important; font-size: 20px !important; padding: 15px 20px !important; margin: 6px auto !important; border-radius: 10px !important; cursor: pointer !important; transition: 0.2s !important; width: 100% !important; box-shadow: 0 4px 10px rgba(0,0,0,0.5) !important; outline: none !important; display: block !important;}
    .ans-btn:hover, .ans-btn.focused { background-color: #555555 !important; border-color: #f39c12 !important; transform: scale(1.02) !important; box-shadow: 0 0 15px rgba(243, 156, 18, 0.5) !important;}
    .ans-btn.selected { background-color: #f39c12 !important; border-color: #fff !important; color: #111 !important; }
    .ans-btn.wrong-ans { animation: shakeBtn 0.4s ease-in-out !important; background-color: #4a0000 !important; border-color: #e50914 !important; color: #ffaaaa !important; pointer-events: none !important; box-shadow: inset 0 0 10px #000 !important; transform: scale(0.98) !important; }

    .fill-input { width: 80% !important; max-width: 300px !important; padding: 12px 20px !important; font-family: ${conf.qFont} !important; font-size: 20px !important; font-weight: 700 !important; color: #fff !important; background-color: rgba(0,0,0,0.6) !important; border: 2px solid #f39c12 !important; border-radius: 10px !important; text-align: center !important; margin-bottom: 15px !important; outline: none !important; transition: 0.3s !important;}
    .fill-input:focus { box-shadow: inset 0 0 10px rgba(0,0,0,0.8), 0 0 20px rgba(243,156,18,0.8) !important; border-color: #fff !important; }
    .fill-input.wrong-ans { animation: shakeBtn 0.4s ease-in-out !important; border-color: #e50914 !important; background-color: rgba(100,0,0,0.8) !important; }

    .btn-main { font-family: ${conf.titleFont} !important; background-color: #f39c12 !important; color: #111 !important; font-weight: 800 !important; font-size: 24px !important; padding: 15px 40px !important; border: 3px solid #fff !important; border-radius: 30px !important; cursor: pointer !important; transition: 0.2s !important; text-transform: uppercase !important; box-shadow: 0 5px 15px rgba(0,0,0,0.5) !important;}
    .btn-main:hover { transform: scale(1.05) !important; background-color: #fff !important; color: #f39c12 !important; border-color: #f39c12 !important;}

    .title-huge { font-family: ${conf.titleFont} !important; background-color: #111 !important; color: ${conf.startColor} !important; font-size: clamp(30px, 6vw, 60px) !important; padding: 20px 40px !important; border-radius: 20px !important; border: 4px solid ${conf.startColor} !important; margin-bottom: 40px !important; box-shadow: 0 10px 40px ${conf.startColor} !important; text-align: center !important; text-transform: uppercase !important; line-height: 1.2 !important;}

    #btn-start { background-color: ${conf.startColor} !important; border-color: #fff !important; color: #111 !important; }
    #btn-start:hover { background-color: #fff !important; color: ${conf.startColor} !important; border-color: ${conf.startColor} !important; }

    .word-bank-box, .word-target-box { display: flex !important; flex-wrap: wrap !important; gap: 8px !important; justify-content: center !important; width: 100% !important; min-height: 50px !important; border: 2px dashed rgba(255,255,255,0.2) !important; padding: 10px !important; border-radius: 10px !important; margin-bottom: 12px !important; }
    .word-target-box { border-color: #f39c12 !important; background-color: rgba(243,156,18,0.05) !important; }
    .word-badge { background: #333 !important; border: 1.5px solid #666 !important; color: #fff !important; padding: 8px 14px !important; border-radius: 6px !important; font-size: 16px !important; font-weight: bold !important; cursor: pointer !important; user-select: none !important; transition: 0.15s !important;}
    .word-badge:hover { transform: translateY(-2px) !important; border-color: #f39c12 !important; background: #444 !important;}

    .screen { position: absolute !important; inset: 0 !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; z-index: 999999 !important; padding: 20px !important; transition: 0.8s ease !important; background-color: rgba(0,0,0,0.2) !important; }
    .screen.hidden { opacity: 0 !important; pointer-events: none !important; z-index: -10 !important; }

    #screen-start { background-color: rgba(0,0,0,0.95) !important; }
    .result-box { text-align: center !important; width: 100% !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; transform: scale(0.9) !important; transition: 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important; }
    .result-img { max-width: 90vw !important; max-height: 50vh !important; object-fit: contain !important; margin-bottom: 20px !important; filter: drop-shadow(0 0 20px rgba(0,0,0,0.8)) !important; }

    #screen-win:not(.hidden) .result-box, #screen-over:not(.hidden) .result-box { transform: scale(1) !important; }
    .res-text { font-family: ${conf.titleFont} !important; color: #fff !important; font-size: 36px !important; font-weight: 800 !important; text-align: center !important; margin-bottom: 30px !important; text-shadow: 2px 2px 10px #000 !important; line-height: 1.3 !important;}
</style>
</head>
<body>

<div id="game-container" tabindex="0">
    <div class="top-bar"><div class="lives" id="lives-box"></div></div>
    <div class="grid-board" id="board"></div>
    <div class="dpad">
        <div class="dbtn" onpointerdown="game.requestMove(-1, 0)">⬅️</div>
        <div class="dbtn" onpointerdown="game.requestMove(0, -1)">⬆️</div>
        <div class="dbtn" onpointerdown="game.requestMove(0, 1)">⬇️</div>
        <div class="dbtn" onpointerdown="game.requestMove(1, 0)">➡️</div>
    </div>

    <div class="modal-overlay" id="task-modal">
        <div class="task-box" id="task-box">
            <div class="icon-normal" id="icon-normal">❓</div>
            <div class="timer-container" id="timer-cont"><div class="timer-bar" id="timer-bar"></div><div class="timer-text" id="timer-text">⏳</div></div>
            <div class="question" id="question-text">Question?</div>
            <div id="answers-container"></div>
        </div>
    </div>

    <div id="screen-start" class="screen">
        <div class="title-huge">${escapeHTML(conf.title)}</div>
        <button class="btn-main" id="btn-start" onclick="if(window.game) game.start()">${escapeHTML(conf.startText)}</button>
    </div>

    <div id="screen-over" class="screen hidden">
        <div class="result-box">
            ${loseImgHtml}
            <div class="res-text">${escapeHTML(conf.loseText)}</div>
            <button class="btn-main" id="btn-try" onclick="if(window.game) game.start()">TRY AGAIN</button>
        </div>
    </div>

    <div id="screen-win" class="screen hidden">
        <div class="result-box">
            ${winImgHtml}
            <div class="res-text">${escapeHTML(conf.winText)}</div>
            <button class="btn-main" id="btn-win-restart" onclick="if(window.game) game.start()">PLAY AGAIN</button>
        </div>
    </div>
</div>

<script>
(function(){
    const dict = {
        EN: { try: "TRY AGAIN", win: "PLAY AGAIN", next: "NEXT", check: "CHECK" },
        RU: { try: "ЗАНОВО", win: "ИГРАТЬ ЕЩЕ", next: "ДАЛЕЕ", check: "ПРОВЕРИТЬ" },
        ES: { try: "REINTENTAR", win: "JUGAR DE NUEVO", next: "SIGUIENTE", check: "COMPROBAR" },
        FR: { try: "RÉESSAYER", win: "REJOUER", next: "SUIVANT", check: "VÉRIFIER" },
        DE: { try: "NEUSTART", win: "NOCHMAL", next: "WEITER", check: "PRÜFEN" }
    };
    const lang = dict[${safeJSON(conf.lang)}] || dict['EN'];
    document.getElementById('btn-try').innerText = lang.try;
    document.getElementById('btn-win-restart').innerText = lang.win;

    const TASKS = ${safeJSON(conf.tasks)};
    const PLAYER_IMG = ${safeJSON(conf.playerImg)};
    const MONSTER_IMG = ${safeJSON(conf.monsterImg)};
    const SOUND_URL = ${safeJSON(conf.monsterSound)};
    const TIME_SEC = parseInt(${safeJSON(conf.timer)}) || 15;
    const MAX_LIVES = parseInt(${safeJSON(conf.maxLives)}) || 3;
    const LIFE_IMG_VAL = ${safeJSON(conf.lifeImg)};
    const EXIT_X = parseInt(${safeJSON(conf.exitX)});
    const EXIT_Y = parseInt(${safeJSON(conf.exitY)});
    const ROWS = 6; const COLS = 10; 
    let audioObj = null; if(SOUND_URL) audioObj = new Audio(SOUND_URL);

    const game = {
        lives: MAX_LIVES, px: 0, py: 0, currentScaleX: 1, grid: [], 
        isActive: false, isModalOpen: false, isAnimatingResult: false, pendingMove: null, currentGhostEl: null,
        timerInterval: null, currentFocusIdx: 0, currentButtons: [],

        init: function() {
            this.container = document.getElementById('game-container');
            this.boardEl = document.getElementById('board');
            this.modal = document.getElementById('task-modal');
            this.tBox = document.getElementById('task-box');
            this.timerCont = document.getElementById('timer-cont');
            this.timerBar = document.getElementById('timer-bar');
            this.timerText = document.getElementById('timer-text');
            this.iconNormal = document.getElementById('icon-normal');

            window.addEventListener('keydown', (e) => {
                e.stopPropagation();
                const isInput = e.target.tagName === 'INPUT';

                if (isInput) {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        this.triggerEnter();
                    }
                    return; 
                }

                if (this.isModalOpen) {
                    if (['ArrowUp','ArrowDown'].includes(e.key)) {
                        e.preventDefault();
                        if (this.currentButtons.length > 0) {
                            this.currentButtons[this.currentFocusIdx].classList.remove('focused');
                            if (e.key === 'ArrowDown') this.currentFocusIdx = (this.currentFocusIdx + 1) % this.currentButtons.length;
                            if (e.key === 'ArrowUp') this.currentFocusIdx = (this.currentFocusIdx - 1 + this.currentButtons.length) % this.currentButtons.length;
                            this.currentButtons[this.currentFocusIdx].classList.add('focused');
                        }
                    }
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.triggerEnter();
                    }
                    return;
                }

                if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
                    e.preventDefault();
                    if(this.isActive) {
                        if(e.key === 'ArrowUp') this.requestMove(0, -1);
                        if(e.key === 'ArrowDown') this.requestMove(0, 1);
                        if(e.key === 'ArrowLeft') this.requestMove(-1, 0);
                        if(e.key === 'ArrowRight') this.requestMove(1, 0);
                    }
                }
            }, {passive: false});

            this.container.addEventListener('pointerdown', (e) => { if (e.target.tagName !== 'INPUT' && this.isActive) this.container.focus(); });
        },

        triggerEnter: function() { if (this.isModalOpen && this.currentButtons.length > 0) this.currentButtons[this.currentFocusIdx].click(); },

        start: function() {
            try {
                document.getElementById('screen-start').classList.add('hidden');
                document.getElementById('screen-over').classList.add('hidden');
                document.getElementById('screen-win').classList.add('hidden');
                this.container.classList.remove('game-won');
                this.lives = MAX_LIVES; this.updateLives();
                this.px = 0; this.py = 0; this.currentScaleX = 1; this.isModalOpen = false; this.isAnimatingResult = false;
                this.buildGrid(); this.isActive = true; setTimeout(() => this.container.focus(), 100);
            } catch(e) { console.error(e); }
        },

        updateLives: function() {
            let html = ""; 
            let isUrl = LIFE_IMG_VAL.startsWith('http') || LIFE_IMG_VAL.startsWith('data:');
            for(let i=0; i<MAX_LIVES; i++) {
                let content = isUrl ? \`<img src="\${LIFE_IMG_VAL}" style="width:100%;height:100%;object-fit:contain;">\` : LIFE_IMG_VAL.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
                html += \`<div class="heart \${i >= this.lives ? 'lost' : ''}">\${content}</div>\`;
            }
            document.getElementById('lives-box').innerHTML = html;
        },

        buildGrid: function() {
            this.boardEl.innerHTML = ''; this.grid = []; let cellPool = [];
            for(let y=0; y<ROWS; y++) {
                let row = [];
                for(let x=0; x<COLS; x++) {
                    let cellDiv = document.createElement('div'); cellDiv.className = 'cell'; cellDiv.onclick = () => this.requestClickMove(x, y);
                    if(x === EXIT_X && y === EXIT_Y) cellDiv.innerHTML = '<div class="exit-door">🚪</div>';
                    this.boardEl.appendChild(cellDiv);
                    let cellData = { x: x, y: y, el: cellDiv, visited: false, hasEncounter: false, isMonster: false, task: null };
                    row.push(cellData);
                    if (!(x===0 && y===0) && !(x===EXIT_X && y===EXIT_Y)) cellPool.push(cellData);
                }
                this.grid.push(row);
            }
            for (let i = cellPool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cellPool[i], cellPool[j]] = [cellPool[j], cellPool[i]]; }
            let availableTasks = [...TASKS];
            for (let i = availableTasks.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [availableTasks[i], availableTasks[j]] = [availableTasks[j], availableTasks[i]]; }
            let numMonsters = Math.min(7, cellPool.length);
            for(let i=0; i<numMonsters; i++) {
                let c = cellPool.pop(); c.hasEncounter = true; c.isMonster = true;
                if (availableTasks.length > 0) c.task = availableTasks.pop(); else c.task = TASKS[Math.floor(Math.random() * TASKS.length)];
            }
            while(availableTasks.length > 0 && cellPool.length > 0) {
                let c = cellPool.pop(); c.hasEncounter = true; c.isMonster = false; c.task = availableTasks.pop();
            }
            this.grid[0][0].visited = true; this.grid[0][0].el.classList.add('visited'); this.movePlayerVisuals();
        },

        movePlayerVisuals: function() {
            let pEl = document.getElementById('player-sprite');
            if(!pEl) { pEl = document.createElement('img'); pEl.id='player-sprite'; pEl.className='player'; pEl.src=PLAYER_IMG; }
            pEl.style.transform = \`translate(-50%, -50%) scaleX(\${this.currentScaleX})\`;
            this.grid[this.py][this.px].el.appendChild(pEl);
        },

        requestClickMove: function(tx, ty) {
            if(!this.isActive || this.isModalOpen) return;
            if(Math.abs(tx - this.px) + Math.abs(ty - this.py) !== 1) return; 
            this.updateRotation(tx - this.px); this.processMove(tx, ty);
        },

        requestMove: function(dx, dy) {
            if(!this.isActive || this.isModalOpen) return;
            let tx = this.px + dx, ty = this.py + dy;
            if(tx < 0 || tx >= COLS || ty < 0 || ty >= ROWS) return;
            this.updateRotation(dx); this.processMove(tx, ty);
        },

        updateRotation: function(dx) { if(dx === 1) this.currentScaleX = 1; else if(dx === -1) this.currentScaleX = -1; },

        processMove: function(tx, ty) {
            let targetCell = this.grid[ty][tx];
            if(targetCell.visited) { this.px = tx; this.py = ty; this.movePlayerVisuals(); this.checkWin(); } 
            else {
                if(targetCell.hasEncounter) {
                    this.pendingMove = {x: tx, y: ty, cell: targetCell};
                    if(targetCell.isMonster) {
                        this.isActive = false; targetCell.el.classList.add('monster-active');
                        let ghost = document.createElement('img'); ghost.src = MONSTER_IMG; ghost.className = 'jump-ghost';
                        let rect = targetCell.el.getBoundingClientRect(); let contRect = this.container.getBoundingClientRect();
                        ghost.style.setProperty('--ox', (contRect.left + contRect.width / 2) - (rect.left + rect.width / 2) + 'px');
                        ghost.style.setProperty('--oy', (contRect.top + contRect.height / 2) - (rect.top + rect.height / 2) + 'px');
                        targetCell.el.appendChild(ghost); this.currentGhostEl = ghost;
                        if(audioObj) { audioObj.currentTime = 0; audioObj.play().catch(e=>{}); }
                        setTimeout(() => ghost.classList.add('scare'), 50);
                        setTimeout(() => { ghost.classList.remove('scare'); ghost.classList.add('shrink'); }, 1800);
                        setTimeout(() => { ghost.classList.remove('shrink'); ghost.classList.add('float'); this.showTask(targetCell); }, 3000);
                    } else { this.showTask(targetCell); }
                } else {
                    targetCell.visited = true; targetCell.el.classList.add('visited'); 
                    this.px = tx; this.py = ty; this.movePlayerVisuals(); this.checkWin();
                }
            }
        },

        showTask: function(cellData) {
            this.isAnimatingResult = false;
            clearInterval(this.timerInterval); this.isModalOpen = true;
            let task = cellData.task, isMonster = cellData.isMonster;
            document.getElementById('question-text').innerText = task.q;
            let box = document.getElementById('answers-container'); box.innerHTML = '';
            this.currentButtons = []; this.currentFocusIdx = 0;

            if (task.type === 'discuss') {
                let btn = document.createElement('button'); btn.className = 'ans-btn focused'; btn.innerText = lang.next;
                btn.onclick = () => { this.taskWin(); }; box.appendChild(btn); this.currentButtons.push(btn);
            } else if (task.type === 'fill') {
                let inp = document.createElement('input'); inp.type = 'text'; inp.className = 'fill-input'; inp.placeholder = "..."; inp.autocomplete = 'off'; inp.spellcheck = false;
                let btn = document.createElement('button'); btn.className = 'ans-btn focused'; btn.innerText = lang.check;

                inp.oninput = () => inp.classList.remove('wrong-ans');
                inp.onkeydown = (e) => { 
                    e.stopPropagation(); 
                    if(e.key === 'Enter') { e.preventDefault(); checkAns(); } 
                };

                const checkAns = () => { 
                    if(this.isAnimatingResult) return;
                    if(inp.value.trim().toLowerCase() === task.c.trim().toLowerCase()) { this.taskWin(); } 
                    else { this.taskFail(inp); setTimeout(()=>inp.focus(), 50); } 
                };
                btn.onclick = checkAns; 
                box.appendChild(inp); box.appendChild(btn); this.currentButtons.push(btn); setTimeout(() => inp.focus(), 100);
            } else if (task.type === 'order') {
                let targetBox = document.createElement('div'); targetBox.className = 'word-target-box';
                let bankBox = document.createElement('div'); bankBox.className = 'word-bank-box';
                let words = task.sentence.split('/').map(w => w.trim()).filter(Boolean);
                let shuffled = [...words].sort(() => Math.random() - 0.5);

                shuffled.forEach(w => {
                    let badge = document.createElement('div'); badge.className = 'word-badge'; badge.innerText = w;
                    badge.onclick = () => {
                        if (badge.parentElement === bankBox) {
                            targetBox.appendChild(badge);
                        } else {
                            bankBox.appendChild(badge);
                        }
                    };
                    bankBox.appendChild(badge);
                });

                let checkBtn = document.createElement('button'); checkBtn.className = 'ans-btn focused'; checkBtn.innerText = lang.check;
                checkBtn.onclick = () => {
                    if (this.isAnimatingResult) return;
                    let currentPhrase = Array.from(targetBox.children).map(c => c.innerText).join(' ');
                    let correctPhrase = words.join(' ');
                    if (currentPhrase.toLowerCase() === correctPhrase.toLowerCase()) {
                        this.taskWin();
                    } else {
                        this.taskFail(targetBox);
                        setTimeout(() => {
                            Array.from(targetBox.children).forEach(c => bankBox.appendChild(c));
                        }, 500);
                    }
                };

                box.appendChild(targetBox);
                box.appendChild(bankBox);
                box.appendChild(checkBtn);
                this.currentButtons.push(checkBtn);
            } else if (task.type === 'multi') {
                let options = [...task.options].sort(() => Math.random() - 0.5);
                let selectedIndices = new Set();

                options.forEach((opt, idx) => {
                    let btn = document.createElement('button'); btn.className = 'ans-btn'; btn.innerText = opt.t;
                    btn.onclick = () => {
                        if (this.isAnimatingResult) return;
                        if (selectedIndices.has(idx)) {
                            selectedIndices.delete(idx);
                            btn.classList.remove('selected');
                        } else {
                            selectedIndices.add(idx);
                            btn.classList.add('selected');
                        }
                    };
                    box.appendChild(btn);
                });

                let checkBtn = document.createElement('button'); checkBtn.className = 'ans-btn focused'; checkBtn.innerText = lang.check;
                checkBtn.style.marginTop = '15px';
                checkBtn.onclick = () => {
                    if (this.isAnimatingResult) return;
                    let allCorrect = true;
                    options.forEach((opt, idx) => {
                        let isSelected = selectedIndices.has(idx);
                        if (opt.corr && !isSelected) allCorrect = false;
                        if (!opt.corr && isSelected) allCorrect = false;
                    });

                    if (allCorrect) {
                        this.taskWin();
                    } else {
                        this.taskFail(null);
                        Array.from(box.children).forEach((btn, idx) => {
                            if (btn !== checkBtn) {
                                let isSelected = selectedIndices.has(idx);
                                if (isSelected && !options[idx].corr) {
                                    btn.classList.add('wrong-ans');
                                    setTimeout(() => btn.classList.remove('wrong-ans'), 500);
                                }
                            }
                        });
                    }
                };
                box.appendChild(checkBtn);
                this.currentButtons.push(checkBtn);
            } else { 
                let opts = [{t: task.c, corr: true}]; task.w.forEach(w => opts.push({t: w, corr: false}));
                opts.sort(() => Math.random() - 0.5);
                opts.forEach((opt, idx) => {
                    let btn = document.createElement('button'); btn.className = 'ans-btn'; if (idx === 0) btn.classList.add('focused');
                    btn.innerText = opt.t; 
                    btn.onclick = (e) => { 
                        if(this.isAnimatingResult) return; 
                        if(opt.corr) this.taskWin(); 
                        else this.taskFail(e.target); 
                    };
                    box.appendChild(btn); this.currentButtons.push(btn);
                });
            }
            this.tBox.classList.remove('monster-mode', 'error-state', 'success-glow');
            if(isMonster) { this.tBox.classList.add('monster-mode'); this.iconNormal.style.display = 'none'; this.timerCont.classList.add('active'); this.startTimer(); } 
            else { this.iconNormal.style.display = 'block'; this.timerCont.classList.remove('active'); }
            this.modal.classList.add('show');
        },

        startTimer: function() {
            this.timerBar.style.transition = 'none'; this.timerBar.style.width = '100%'; this.timerText.innerText = \`⏳ \${TIME_SEC}\`; void this.timerBar.offsetWidth; 
            let timeLeft = TIME_SEC; this.timerBar.style.transition = \`width \${TIME_SEC}s linear\`; this.timerBar.style.width = '0%';
            this.timerInterval = setInterval(() => {
                timeLeft--; if(timeLeft > 0) this.timerText.innerText = \`⏳ \${timeLeft}\`;
                else { this.timerText.innerText = \`⏳ 0\`; clearInterval(this.timerInterval); this.taskFail(null); }
            }, 1000);
        },

        taskWin: function() {
            if (this.isAnimatingResult) return;
            this.isAnimatingResult = true;
            clearInterval(this.timerInterval); 

            this.tBox.classList.remove('error-state', 'monster-mode');
            this.tBox.classList.add('success-glow');

            setTimeout(() => {
                this.tBox.classList.remove('success-glow');
                this.modal.classList.remove('show');
                setTimeout(() => {
                    let cell = this.pendingMove.cell; cell.el.classList.remove('monster-active'); cell.visited = true; cell.el.classList.add('visited'); cell.hasEncounter = false;
                    this.currentGhostEl = null; this.px = this.pendingMove.x; this.py = this.pendingMove.y;
                    this.movePlayerVisuals(); this.isModalOpen = false; this.isActive = true; this.container.focus(); this.checkWin();
                }, 300);
            }, 800);
        },

        taskFail: function(failedElement) {
            if (this.isAnimatingResult) return;

            if (failedElement) {
                failedElement.classList.remove('wrong-ans');
                void failedElement.offsetWidth;
                failedElement.classList.add('wrong-ans');
            }

            this.tBox.classList.remove('error-state');
            void this.tBox.offsetWidth;
            this.tBox.classList.add('error-state');

            this.lives--; this.updateLives();
            if(this.lives <= 0) {
                this.isAnimatingResult = true;
                clearInterval(this.timerInterval);
                setTimeout(() => {
                    this.modal.classList.remove('show'); this.isActive = false; 
                    setTimeout(() => document.getElementById('screen-over').classList.remove('hidden'), 500); 
                }, 400);
            } 
        },

        checkWin: function() {
            if(this.px === EXIT_X && this.py === EXIT_Y) {
                this.isActive = false; this.grid[this.py][this.px].el.classList.add('door-glow');
                for(let y=0; y<ROWS; y++) {
                    for(let x=0; x<COLS; x++) {
                        let cEl = this.grid[y][x].el; cEl.classList.add('visited'); 
                        let ghost = cEl.querySelector('.jump-ghost'); if(ghost) ghost.classList.add('fade-out');
                    }
                }
                this.container.classList.add('game-won'); setTimeout(() => document.getElementById('screen-win').classList.remove('hidden'), 2000);
            }
        }
    };
    window.game = game; game.init();
})();
<\/script>
</body>
</html>`;


return safeHtmlCode;
}
