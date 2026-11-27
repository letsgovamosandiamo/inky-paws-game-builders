// Original supplied game CSS and runtime, with safe data serialization and transition guards.
function escapeHTML(value) { return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
function js(value) { return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029'); }
function selectedFonts(conf) {
 const names=['Montserrat',conf.titleFont,conf.btnFont,conf.fontFamily].map(value=>value.split(',')[0].replace(/['"]/g,'').trim());
 const licenses=names.map(name=>'/* '+(SpiderAssets.fontLicenses[name.toLowerCase().replace(/[^a-z0-9]/g,'')]||'')+' */').join('\n');
 return licenses+SpiderAssets.fontCSS.split('}').filter(rule=>names.some(name=>rule.includes("font-family: '"+name+"'")||rule.includes('font-family: '+name+';'))).map(rule=>rule+'}').join('\n');
}
function gameHTML(conf) {
            // Set up lives html inside game (supports both emojis and custom image URLs)
            let lifeIconsHtml = '';
            for(let i=0; i<conf.livesCount; i++) {
                if (conf.imgLife) {
                    if (conf.imgLife.length <= 4) {
                        lifeIconsHtml += '<div class="elt-heart emoji-heart" style="background: none; clip-path: none; font-size: 26px; display: inline-flex; align-items: center; justify-content: center; width: auto; height: auto;">' + conf.imgLife + '</div>';
                    } else {
                        lifeIconsHtml += '<div class="elt-heart img-heart" style="background: url(\'' + conf.imgLife + '\') center/contain no-repeat; clip-path: none; background-color: transparent;"></div>';
                    }
                } else {
                    lifeIconsHtml += '<div class="elt-heart"></div>';
                }
            }

            const rgbBg = hexToRgb(conf.boardBgColor);
            const boardBgString = 'rgba(' + rgbBg.r + ', ' + rgbBg.g + ', ' + rgbBg.b + ', ' + conf.boardOpacity + ')';

            const rgbTitleBg = hexToRgb(conf.titleBgColor);
            const titleBgString = 'rgba(' + rgbTitleBg.r + ', ' + rgbTitleBg.g + ', ' + rgbTitleBg.b + ', 0.95)';

            const boardNeonStyle = conf.useBoardNeon ?
                'border: 4px solid ' + conf.boardNeonColor + ' !important; box-shadow: 0 0 25px ' + conf.boardNeonColor + ', inset 0 0 15px ' + conf.boardNeonColor + ' !important;' :
                'border: 4px solid #ccc !important; box-shadow: 0 0 25px rgba(204, 204, 204, 0.6), inset 0 0 15px rgba(204, 204, 204, 0.4) !important;';

            // Safe HTML template for iframe
            let safeHtmlCode = '<!DOCTYPE html>' +
'<html lang="' + conf.lang.toLowerCase() + '">' +
'<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
'<style>' +
'    ' + selectedFonts(conf) +
'    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #000; }' +
'    #elt-app { position: absolute; inset: 0; width: 100%; height: 100%; background: url(\'' + conf.imgBg + '\') center/100% 100% no-repeat; user-select: none; box-sizing: border-box; overflow: hidden; font-family: \'Montserrat\', sans-serif;}' +
'    #elt-app:focus { outline: none; }' +
'    * { box-sizing: border-box; }' +
'    .elt-top-bar { position: absolute; top: 35px; right: 25px; left: 20px; display: flex; justify-content: space-between; z-index: 20; pointer-events: none;}' +
'    .elt-lives { display: flex; align-items: center; flex-wrap: wrap; justify-content: flex-end; max-width: 50%; }' +
'    .elt-heart { width: 30px; height: 30px; background-color: #ff4757; display: inline-block; position: relative; margin: 0 5px !important; clip-path: polygon(10% 0, 40% 0, 50% 10%, 60% 0, 90% 0, 100% 10%, 100% 40%, 50% 90%, 0 40%, 0 10%); transform: scale(1.1); transition: 0.3s;}' +
'    .elt-heart.lost { opacity: 0; transform: scale(0.2); }' +
'    .elt-heart.img-heart { background-color: transparent !important; clip-path: none !important; border-radius: 0 !important; }' +
'    .elt-heart.emoji-heart { background-color: transparent !important; clip-path: none !important; }' +
'    .elt-dot { position: absolute; width: 14px; height: 14px; background: #ffd700; border-radius: 50%; box-shadow: 0 0 10px #ffd700, 0 0 20px #ff8c00; transform: translate(-50%, -50%); z-index: 5; animation: dotFlicker 1.5s infinite alternate; transition: 0.4s; }' +
'    .elt-dot.done { background: #555; box-shadow: inset 0 0 5px #000; animation: none; }' +
'    @keyframes dotFlicker { from { opacity: 0.5; transform: translate(-50%, -50%) scale(0.8); } to { opacity: 1; transform: translate(-50%, -50%) scale(1.3); box-shadow: 0 0 15px #ffd700, 0 0 30px #ff8c00; } }' +
'    #elt-space-hint { position: absolute; background: #fff; color: #000; font-family: \'Montserrat\', sans-serif; font-weight: 800; padding: 4px 10px; border-radius: 5px; font-size: 14px; transform: translate(-50%, -160%); display: none; z-index: 15; pointer-events: none; box-shadow: 0 4px 10px rgba(0,0,0,0.5);}' +
'    #elt-spidey { position: absolute; width: ' + conf.spiderSize + 'px; height: ' + conf.spiderSize + 'px; background: url(\'' + conf.imgSpider + '\') center/contain no-repeat; transform: translate(-50%, -50%); transition: left 0.1s linear, top 0.1s linear; z-index: 10; filter: drop-shadow(0 5px 5px rgba(0,0,0,0.5)); display: none;}' +
'    #elt-spidey.flip { transform: translate(-50%, -50%) scaleX(-1); }' +
'    .elt-task-board { position: absolute; top: 26%; right: 6%; width: 40vw; max-width: 500px; min-height: 150px; background: ' + boardBgString + ' !important; border-radius: 20px; padding: 25px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 20px; opacity: 0; pointer-events: none; transition: transform 0.3s, opacity 0.3s; backdrop-filter: blur(5px); z-index: 40; ' + boardNeonStyle + ' }' +
'    .elt-task-board.show { opacity: 1; pointer-events: auto; transform: scale(1); }' +
'    @keyframes errorShake { 0%, 100% { transform: translateX(0) scale(1); } 20% { transform: translateX(-15px) scale(1); } 40% { transform: translateX(15px) scale(1); } 60% { transform: translateX(-15px) scale(1); } 80% { transform: translateX(15px) scale(1); } }' +
'    .elt-task-board.error-state { animation: errorShake 0.5s ease-in-out !important; border-color: #ff4757 !important; box-shadow: 0 0 30px rgba(255, 71, 87, 0.8), inset 0 0 20px rgba(255, 71, 87, 0.5) !important; }' +
'    @keyframes explodeBoard { 0% { transform: scale(1); opacity: 1; filter: brightness(1); } 30% { transform: scale(1.1); filter: brightness(1.5) contrast(1.2); box-shadow: 0 0 40px #ffd700; border-color: #ffd700;} 100% { transform: scale(0); opacity: 0; filter: brightness(2); } }' +
'    .elt-task-board.exploding { animation: explodeBoard 0.5s ease-out forwards !important; pointer-events: none !important; }' +
'    .elt-fragment { position: absolute; width: 10px; height: 10px; border-radius: 2px; pointer-events: none; z-index: 100; animation: fragmentFly 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards; box-shadow: 0 0 10px rgba(255,255,255,0.5); }' +
'    @keyframes fragmentFly { 0% { transform: translate(-50%, -50%) rotate(0deg) scale(1); opacity: 1; } 100% { transform: translate(calc(-50% + var(--tx)), calc(-50% + var(--ty))) rotate(var(--rot)) scale(0); opacity: 0; } }' +
'    .elt-question { font-family: ' + conf.fontFamily + ' !important; font-size: ' + conf.fontSize + 'px !important; color: ' + conf.fontColor + ' !important; text-shadow: 2px 2px 4px rgba(0,0,0,0.8); line-height: 1.4;}' +
'    .elt-ans-grid { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; width: 100%;}' +
'    .elt-btn-ans, .elt-btn-main { appearance: none !important; -webkit-appearance: none !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; text-transform: uppercase !important; letter-spacing: 1px !important; line-height: normal !important; text-align: center !important; text-decoration: none !important; }' +
'    .elt-btn-ans { background-color: rgba(255,255,255,0.1) !important; color: #ffffff !important; border: 2px solid #ccc !important; padding: 10px 20px !important; border-radius: 10px !important; font-family: ' + conf.fontFamily + ' !important; font-size: calc(' + conf.fontSize + 'px * 0.85) !important; cursor: pointer !important; transition: all 0.2s !important; box-shadow: 0 4px 10px rgba(0,0,0,0.5) !important;}' +
'    .elt-btn-ans:hover { background-color: #555 !important; transform: scale(1.05) !important; border-color: #fff !important;}' +
'    .elt-btn-check { padding: 8px 20px !important; font-size: 14px !important; background-color: #333333 !important; border-color: #555555 !important; text-shadow: none !important; box-shadow: 0 4px 8px rgba(0,0,0,0.5) !important; }' +
'    .elt-btn-check:hover { background-color: #444444 !important; border-color: #777777 !important; }' +
'    .elt-btn-main { background-color: #e50914 !important; color: #ffffff !important; font-family: \'Montserrat\', sans-serif !important; font-weight: 800 !important; padding: 15px 40px !important; font-size: 18px !important; border: 3px solid #e0e0e0 !important; border-radius: 12px !important; cursor: pointer !important; transition: all 0.2s !important; box-shadow: 0 0 15px rgba(224, 224, 224, 0.5), 0 4px 10px rgba(0,0,0,0.6) !important;}' +
'    .elt-btn-main:hover { background-color: #ff4757 !important; transform: scale(1.05) !important; border-color: #ffffff !important; box-shadow: 0 0 20px rgba(255, 255, 255, 0.8), 0 6px 15px rgba(0,0,0,0.7) !important;}' +
'    .elt-btn-custom-check { appearance: none !important; -webkit-appearance: none !important; background-color: #333333 !important; color: #ffffff !important; font-family: \'Montserrat\', sans-serif !important; font-weight: 800 !important; padding: 8px 24px !important; font-size: 14px !important; border: 2px solid #555555 !important; border-radius: 10px !important; cursor: pointer !important; transition: all 0.2s !important; box-shadow: 0 4px 10px rgba(0,0,0,0.5) !important; text-transform: uppercase !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; }' +
'    .elt-btn-custom-check:hover { background-color: #444444 !important; border-color: #777777 !important; transform: scale(1.05) !important; }' +
'    .elt-input-text { appearance: none !important; -webkit-appearance: none !important; width: 80% !important; max-width: 300px !important; padding: 12px 20px !important; font-family: \'Montserrat\', sans-serif !important; font-size: 20px !important; font-weight: 700 !important; color: #fff !important; background: rgba(0,0,0,0.6) !important; border: 2px solid #ffd700 !important; border-radius: 10px !important; text-align: center !important; margin-bottom: 10px !important; box-shadow: inset 0 0 10px rgba(0,0,0,0.8), 0 0 10px rgba(255,215,0,0.3) !important; outline: none !important; transition: 0.3s !important;}' +
'    .elt-input-text:focus { box-shadow: inset 0 0 10px rgba(0,0,0,0.8), 0 0 20px rgba(255,215,0,0.8) !important; border-color: #fff !important; }' +
'    .elt-word-bank, .elt-word-target { display: flex !important; flex-wrap: wrap !important; gap: 10px !important; align-items: center !important; justify-content: center !important; width: 100%; min-height: 60px; padding: 15px; border: 2px dashed #666; border-radius: 10px;}' +
'    .elt-word-target { border-color: #a1c4fd; background: rgba(161, 196, 253, 0.1);}' +
'    .elt-word { background: rgba(0,0,0,0.6) !important; color: #ffffff !important; padding: 8px 18px !important; margin: 5px !important; border-radius: 8px !important; font-family: \'Montserrat\', sans-serif !important; font-weight: 700 !important; cursor: pointer !important; transition: 0.2s !important; user-select: none !important; border: 2px solid #ffd700 !important; box-shadow: 0 0 10px rgba(255, 215, 0, 0.6), inset 0 0 10px rgba(255, 215, 0, 0.2) !important; height: auto !important; line-height: normal !important; display: inline-block !important;}' +
'    .elt-word:hover { transform: translateY(-3px) !important; box-shadow: 0 0 15px #ffd700, inset 0 0 15px #ffd700 !important; background: rgba(255, 215, 0, 0.2) !important; }' +
'    .elt-controls { position: absolute; bottom: 20px; right: 5%; display: flex; gap: 20px; align-items: center; z-index: 30; opacity: 0.6; transition: 0.2s;}' +
'    .elt-controls:hover { opacity: 1; }' +
'    .elt-dpad { width: 140px; height: 140px; display: grid; grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 1fr 1fr 1fr; gap: 4px; }' +
'    .elt-dbtn { background: rgba(255, 255, 255, 0.15); border: 2px solid rgba(255,255,255,0.4); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 26px; color: #ffffff !important; cursor: pointer; user-select: none; backdrop-filter: blur(2px);}' +
'    .elt-dbtn:active { background: rgba(255,255,255,0.4); transform: scale(0.9); }' +
'    .up { grid-column: 2; grid-row: 1; } .left { grid-column: 1; grid-row: 2; } .right { grid-column: 3; grid-row: 2; } .down { grid-column: 2; grid-row: 3; }' +
'    .elt-space-btn { width: 80px; height: 80px; border-radius: 50%; background: rgba(229, 9, 20, 0.5); border: 3px solid rgba(255,255,255,0.4); color: #ffffff !important; font-family: \'Montserrat\', sans-serif; font-weight: 800; font-size: 14px; display: flex; align-items: center; justify-content: center; cursor: pointer; user-select: none; backdrop-filter: blur(2px);}' +
'    .elt-space-btn:active { transform: scale(0.9); background: rgba(229, 9, 20, 0.8); }' +
'    #screen-start { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 50; padding: 20px; background: rgba(28, 28, 30, 0.85) !important; }' +
'    .elt-title-huge { background: ' + titleBgString + ' !important; color: ' + conf.titleColor + ' !important; font-family: ' + conf.titleFont + ' !important; font-weight: 800; font-size: clamp(24px, 4vw, 50px); padding: 20px 40px !important; border-radius: 20px; border: 4px solid ' + conf.titleColor + '; margin-bottom: 40px !important; box-shadow: 0 10px 30px rgba(0,0,0,0.5); text-align: center; max-width: 95%; line-height: normal !important; word-wrap: break-word;}' +
'    .elt-btn-huge { appearance: none !important; -webkit-appearance: none !important; background-color: ' + conf.btnColor + ' !important; color: ' + conf.btnTextColor + ' !important; font-family: ' + conf.btnFont + ' !important; font-weight: 800 !important; font-size: clamp(20px, 3vw, 30px) !important; padding: 20px 50px !important; border: none !important; border-radius: 40px !important; cursor: pointer !important; transition: all 0.2s !important; box-shadow: 0 5px 15px rgba(0,0,0,0.5) !important; display: inline-flex !important; align-items: center !important; justify-content: center !important; line-height: normal !important; text-transform: uppercase !important;}' +
'    .elt-btn-huge:hover { transform: scale(1.1) !important; background-color: ' + conf.btnHoverColor + ' !important; color: ' + conf.btnColor + ' !important;}' +
'    #screen-win { position: absolute; inset: 0; background: rgba(28, 28, 30, 0.85) !important; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 60; transition: 0.5s; overflow: hidden;}' +
'    .elt-win-img { width: 280px; height: 280px; object-fit: contain; filter: drop-shadow(0 0 25px rgba(255,255,255,0.9)); animation: floatImg 3s ease-in-out infinite; z-index: 2; margin-bottom: 20px;}' +
'    .elt-win-text { background: ' + titleBgString + ' !important; color: #ffffff !important; font-family: \'Montserrat\', sans-serif; font-weight: 800; font-size: clamp(24px, 4vw, 50px); padding: 20px 40px !important; border-radius: 20px; border: 4px solid #fff; margin-bottom: 40px !important; box-shadow: 0 10px 30px rgba(0,0,0,0.5); text-align: center; max-width: 95%; line-height: normal !important; word-wrap: break-word; z-index: 2;}' +
'    @keyframes floatImg { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-15px); } }' +
'    .elt-gold-spark { position: absolute; width: 6px; height: 6px; background: #fff; border-radius: 50%; box-shadow: 0 0 10px #fff, 0 0 20px #ffd700, 0 0 30px #ff8c00; animation: sparkFade 1s linear forwards; pointer-events: none; z-index: 1;}' +
'    @keyframes sparkFade { 0% { transform: scale(0) translateY(0); opacity: 1; } 50% { transform: scale(1.5) translateY(-30px); opacity: 1; } 100% { transform: scale(0) translateY(-60px); opacity: 0; } }' +
'    #screen-over { position: absolute; inset: 0; background: rgba(28, 28, 30, 0.85) !important; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 60; transition: 0.5s; padding: 20px;}' +
'    .elt-lose-img { width: 330px; height: 330px; object-fit: cover; border-radius: 20px; border: 5px solid #e50914; margin-bottom: 25px; box-shadow: 0 0 30px rgba(229,9,20,0.5); animation: popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275); }' +
'    .elt-lose-text { color: #ffffff !important; font-weight: 800; font-size: min(6vw, 36px); margin-bottom: 30px; text-align: center; font-family: \'Montserrat\', sans-serif;}' +
'    .elt-hidden { opacity: 0 !important; visibility: hidden !important; pointer-events: none !important; z-index: -10 !important; }' +
'    @keyframes popIn { from { transform: scale(0); } to { transform: scale(1); } }' +
'</style>' +
'</head>' +
'<body>' +
'<div id="elt-app" tabindex="0">' +
'    <div class="elt-top-bar"><div style="opacity:0;"></div><div class="elt-lives" id="elt-lives"></div></div>' +
'    <div id="dots-container"></div><div id="elt-spidey"></div><div id="elt-space-hint">SPACE</div>' +
'    <div class="elt-controls">' +
'        <div class="elt-dpad">' +
'            <div class="elt-dbtn up" onpointerdown="game.move(0,-1)" onpointerup="game.stopMove()" onpointerleave="game.stopMove()">⬆️</div>' +
'            <div class="elt-dbtn left" onpointerdown="game.move(-1,0)" onpointerup="game.stopMove()" onpointerleave="game.stopMove()">⬅️</div>' +
'            <div class="elt-dbtn right" onpointerdown="game.move(1,0)" onpointerup="game.stopMove()" onpointerleave="game.stopMove()">➡️</div>' +
'            <div class="elt-dbtn down" onpointerdown="game.move(0,1)" onpointerup="game.stopMove()" onpointerleave="game.stopMove()">⬇️</div>' +
'        </div>' +
'        <div class="elt-space-btn" onclick="game.triggerSpace()">SPACE</div>' +
'    </div>' +
'    <div class="elt-task-board" id="board-task"><div class="elt-question" id="lbl-question"></div><div id="box-answers"></div></div>' +
'    <div id="screen-start"><div class="elt-title-huge">' + escapeHTML(conf.title) + '</div><button class="elt-btn-huge" id="btn-start"></button></div>' +
'    <div id="screen-over" class="elt-hidden"><img src="' + conf.imgLose + '" class="elt-lose-img"><div class="elt-lose-text">' + escapeHTML(conf.loseText) + '</div><button class="elt-btn-main" id="btn-try"></button></div>' +
'    <div id="screen-win" class="elt-hidden"><img src="' + conf.imgWin + '" class="elt-win-img"><div class="elt-lose-text" style="color:#ffd700">' + escapeHTML(conf.winText) + '</div><button class="elt-btn-main" id="btn-win-restart" style="position:relative;z-index:10;"></button></div>' +
'</div>' +
'<script>' +
'(function(){' +
'    const dict = { EN: { start: "START", try: "RESTART", check: "CHECK", next: "NEXT", unscramble: "Put the words in the right order", playagain: "PLAY AGAIN" }, RU: { start: "ИГРАТЬ", try: "ЗАНОВО", check: "ПРОВЕРИТЬ", next: "ДАЛЕЕ", unscramble: "Расставьте слова в правильном порядке", playagain: "ИГРАТЬ ЕЩЕ РАЗ" }, ES: { start: "JUGAR", try: "REINICIAR", check: "COMPROBAR", next: "SIGUIENTE", unscramble: "Pon las palabras in el orden correcto", playagain: "JUGAR DE NUEVO" }, FR: { start: "JOUER", try: "RECOMMENCER", check: "VÉRIFIER", next: "SUIVANT", unscramble: "Mettez les mots dans le bon ordre", playagain: "REJOUER" }, DE: { start: "START", try: "NEUSTART", check: "PRÜFEN", next: "WEITER", unscramble: "Bringen Sie die Wörter in die richtige Reihenfolge", playagain: "NOCHMAL SPIELEN" }, IT: { start: "INIZIA", try: "RIAVVIA", check: "CONTROLLA", next: "AVANTI", unscramble: "Metti le parole nel giusto ordine", playagain: "GIOCA DI NUOVO" }};' +
'    const lang = dict[' + js(conf.lang) + '] || dict.EN;' +
'    document.getElementById(\'btn-start\').innerText = ' + js(conf.btnStartText) + ' || lang.start; document.getElementById(\'btn-try\').innerText=lang.try; document.getElementById(\'btn-win-restart\').innerText=lang.playagain;' +
'    const TASKS = ' + js(conf.tasks) + ';' +
'    const GRID = [{x:28.5,y:18.5},{x:38,y:18.5},{x:46.5,y:18.5},{x:28.5,y:34},{x:38,y:34},{x:46.5,y:34},{x:28.5,y:50.5},{x:38,y:50.5},{x:46.5,y:50.5},{x:28.5,y:67.5},{x:38,y:67.5},{x:46.5,y:67.5},{x:28.5,y:83.5},{x:38,y:83.5},{x:46.5,y:83.5}];' +
'    const MAX_LIVES = ' + conf.livesCount + ';' +
'    const game = {' +
'        lives:MAX_LIVES,isPlaying:false,isActive:false,tasksCompleted:0,spideyX:38,spideyY:95,moveX:0,moveY:0,fwInterval:null,focusInterval:null,allDots:[],currentNearDot:null,' +
'        spideyEl:document.getElementById(\'elt-spidey\'),hintEl:document.getElementById(\'elt-space-hint\'),appArea:document.getElementById(\'elt-app\'),boardTask:document.getElementById(\'board-task\'),dotsContainer:document.getElementById(\'dots-container\'),' +
'        init:function(){' +
'            document.getElementById(\'btn-start\').onclick=()=>this.startGame(); document.getElementById(\'btn-try\').onclick=()=>this.startGame(); document.getElementById(\'btn-win-restart\').onclick=()=>this.startGame();' +
'            const keys=[\'ArrowUp\',\'ArrowDown\',\'ArrowLeft\',\'ArrowRight\',\' \',\'Spacebar\'];' +
'            const onKDown=(e)=>{let i=e.target.tagName&&e.target.tagName.toLowerCase()===\'input\';if(keys.includes(e.key)||keys.includes(e.code)){if(!i){e.preventDefault();e.stopPropagation()}}if(i||!this.isPlaying)return;if(e.key===\'ArrowUp\'||e.code===\'ArrowUp\')this.move(0,-1);if(e.key===\'ArrowDown\'||e.code===\'ArrowDown\')this.move(0,1);if(e.key===\'ArrowLeft\'||e.code===\'ArrowLeft\')this.move(-1,0);if(e.key===\'ArrowRight\'||e.code===\'ArrowRight\')this.move(1,0);if(e.key===\' \'||e.code===\'Space\')this.triggerSpace()};' +
'            const onKUp=(e)=>{let i=e.target.tagName&&e.target.tagName.toLowerCase()===\'input\';if((keys.includes(e.key)||keys.includes(e.code))&&!i){e.preventDefault();e.stopPropagation();this.stopMove()}};' +
'            window.addEventListener(\'keydown\',onKDown,{passive:false,capture:true}); window.addEventListener(\'keyup\',onKUp,{passive:false,capture:true});' +
'            this.appArea.addEventListener(\'pointerdown\',(e)=>{if(e.target.tagName!==\'INPUT\'){window.focus();this.appArea.focus()}});' +
'        },' +
'        startGame:function(){' +
'            document.activeElement.blur(); window.focus(); this.appArea.focus(); this.isActive=true; clearInterval(this.focusInterval);' +
'            this.focusInterval=setInterval(()=>{if(this.isActive && window.parent === window){let a=document.activeElement;if(a&&a.tagName.toLowerCase()===\'input\')return;window.focus();this.appArea.focus()}},250);' +
'            document.getElementById(\'screen-start\').style.display=\'none\'; document.getElementById(\'screen-over\').classList.add(\'elt-hidden\'); document.getElementById(\'screen-win\').classList.add(\'elt-hidden\'); clearInterval(this.fwInterval);' +
'            this.stopMove();this.currentNearDot=null;this.hintEl.style.display=\'none\';this.lives=MAX_LIVES; this.tasksCompleted=0; this.updateLives(); this.spideyX=38; this.spideyY=95; this.spideyEl.style.display=\'block\'; this.updateSpidey(); this.generateDots(); this.boardTask.classList.remove(\'show\',\'error-state\',\'exploding\'); this.isPlaying=true; this.loop();' +
'        },' +
'        updateLives:function(){' +
'            let h="";' +
'            for(let i=0;i<this.lives;i++){' +
'                if (' + js(conf.imgLife) + ') {' +
'                    if (' + js(conf.imgLife) + '.length <= 4) {' +
'                        h += \'<div class="elt-heart emoji-heart" style="background: none; clip-path: none; font-size: 26px; display: inline-flex; align-items: center; justify-content: center; width: auto; height: auto;">\' + ' + js(conf.imgLife) + ' + \'</div>\';' +
'                    } else {' +
'                        h += \'<div class="elt-heart img-heart" style="background: url(\\\'' + conf.imgLife + '\\\') center/contain no-repeat; clip-path: none; background-color: transparent;"></div>\';' +
'                    }' +
'                } else {' +
'                    h += \'<div class="elt-heart"></div>\';' +
'                }' +
'            }' +
'            document.getElementById(\'elt-lives\').innerHTML=h;' +
'        },' +
'        generateDots:function(){' +
'            this.dotsContainer.innerHTML=\'\';this.allDots=[];let s=[...GRID].sort(()=>.5-Math.random());' +
'            s.forEach((c,i)=>{let d=document.createElement(\'div\');d.className=\'elt-dot\';d.style.left=c.x+\'%\';d.style.top=c.y+\'%\';let r=i<TASKS.length;let t=r?TASKS[i]:null;let o={el:d,x:c.x,y:c.y,isReal:r,task:t,done:false};this.allDots.push(o);this.dotsContainer.appendChild(d)})' +
'        },' +
'        move:function(dx,dy){if(!this.isPlaying)return;this.moveX=dx;this.moveY=dy;if(dx===-1)this.spideyEl.classList.add(\'flip\');if(dx===1)this.spideyEl.classList.remove(\'flip\')},' +
'        stopMove:function(){this.moveX=0;this.moveY=0},' +
'        triggerSpace:function(){if(!this.isPlaying||!this.currentNearDot)return;let d=this.currentNearDot;if(d.done)return;if(!d.isReal){d.done=true;d.el.classList.add(\'done\');this.hintEl.style.display=\'none\';return}this.isPlaying=false;this.stopMove();this.hintEl.style.display=\'none\';this.openTask(d.task,d)},' +
'        loop:function(){if(!this.isPlaying)return;if(this.moveX!==0||this.moveY!==0){this.spideyX+=this.moveX*.5;this.spideyY+=this.moveY*.5;if(this.spideyX<25.5)this.spideyX=25.5;if(this.spideyX>48.5)this.spideyX=48.5;if(this.spideyY<17.5)this.spideyY=17.5;if(this.spideyY>95)this.spideyY=95;this.updateSpidey();this.checkProximity()}requestAnimationFrame(()=>this.loop())},' +
'        updateSpidey:function(){this.spideyEl.style.left=this.spideyX+\'%\';this.spideyEl.style.top=this.spideyY+\'%\';this.hintEl.style.left=this.spideyX+\'%\';this.hintEl.style.top=this.spideyY+\'%\'},' +
'        checkProximity:function(){let f=null;this.allDots.forEach(d=>{if(d.done)return;let t=Math.hypot(this.spideyX-d.x,this.spideyY-d.y);if(t<5)f=d});this.currentNearDot=f;this.hintEl.style.display=f?\'block\':\'none\';if(this.tasksCompleted>=TASKS.length)this.win()},' +
'        openTask:function(t,d){' +
'            this.boardTask.classList.remove(\'error-state\');this.boardTask.classList.add(\'show\');let a=document.getElementById(\'box-answers\');a.innerHTML=\'\';' +
'            let curMode = t.mode || ' + js(conf.mode) + ';' +
'            if(curMode===\'discuss\'){document.getElementById(\'lbl-question\').innerText=t.q;let b=document.createElement(\'button\');b.className=\'elt-btn-custom-check\';b.innerText=' + js(conf.btnCheckText) + ' || lang.check;b.onclick=()=>this.taskSuccess(d);a.appendChild(b)}' +
'            else if(curMode===\'quiz\'){document.getElementById(\'lbl-question\').innerText=t.q;let g=document.createElement(\'div\');g.className=\'elt-ans-grid\';let o=[{t:t.c,corr:true}];t.w.forEach(w=>o.push({t:w,corr:false}));o.sort(()=>.5-Math.random());' +
'            o.forEach(opt=>{let b=document.createElement(\'button\');b.className=\'elt-btn-ans\';b.innerText=opt.t;b.onclick=()=>{if(opt.corr)this.taskSuccess(d);else this.taskFail()};g.appendChild(b)});a.appendChild(g)}' +
'            else if(curMode===\'fill\'){document.getElementById(\'lbl-question\').innerText=t.q;let i=document.createElement(\'input\');i.type=\'text\';i.className=\'elt-input-text\';i.autocomplete=\'off\';i.spellcheck=false;let c=document.createElement(\'button\');c.className=\'elt-btn-custom-check\';c.innerText=' + js(conf.btnCheckText) + ' || lang.check;const ch=()=>{let u=i.value.trim().toLowerCase(),r=t.c.trim().toLowerCase();if(u===r)this.taskSuccess(d);else{this.taskFail();setTimeout(()=>i.focus(),500)}};c.onclick=ch;i.onkeydown=(e)=>{if(e.key===\'Enter\'){e.preventDefault();ch()}};a.appendChild(i);a.appendChild(document.createElement(\'br\'));a.appendChild(c);setTimeout(()=>i.focus(),300)}' +
'            else if(curMode===\'unscramble\'){document.getElementById(\'lbl-question\').innerText=t.q || (lang.unscramble+\":\");let sentence=t.c || t.q;let w=sentence.split(\' \').sort(()=>.5-Math.random());let b=document.createElement(\'div\');b.className=\'elt-word-bank\';let tg=document.createElement(\'div\');tg.className=\'elt-word-target\';let c=document.createElement(\'button\');c.className=\'elt-btn-custom-check\';c.innerText=' + js(conf.btnCheckText) + ' || lang.check;c.style.marginTop=\"10px\";c.style.display=\"none\";const u=()=>{c.style.display=(b.children.length===0)?\"inline-block\":\"none\"};w.forEach(wd=>{let we=document.createElement(\'div\');we.className=\'elt-word\';we.innerText=wd;we.onclick=()=>{if(we.parentElement===b)tg.appendChild(we);else b.appendChild(we);u()};b.appendChild(we)});c.onclick=()=>{let an=Array.from(tg.children).map(el=>el.innerText).join(\' \');if(an===sentence)this.taskSuccess(d);else{this.taskFail();setTimeout(()=>{if(this.lives>0){while(tg.firstChild)b.appendChild(tg.firstChild);u()}},400)}};a.appendChild(tg);a.appendChild(b);a.appendChild(c)}' +
'        },' +
'        createShatterEffect:function(){let x=this.boardTask.offsetLeft+this.boardTask.offsetWidth/2,y=this.boardTask.offsetTop+this.boardTask.offsetHeight/2,c=[\'#1a1a1a\',\'#ccc\',\'#e50914\',\'#ffd700\'];for(let i=0;i<35;i++){let p=document.createElement(\'div\');p.className=\'elt-fragment\';let a=(Math.random()*360)*Math.PI/180,d=100+Math.random()*250;p.style.setProperty(\'--tx\',(Math.cos(a)*d)+\'px\');p.style.setProperty(\'--ty\',(Math.sin(a)*d)+\'px\');p.style.setProperty(\'--rot\',(Math.random()*720-360)+\'deg\');p.style.left=x+\'px\';p.style.top=y+\'px\';p.style.background=c[Math.floor(Math.random()*c.length)];p.style.width=(5+Math.random()*15)+\'px\';p.style.height=p.style.width;this.appArea.appendChild(p);setTimeout(()=>p.remove(),800)} },' +
'        taskSuccess:function(d){if(d.done||this.lives<=0)return;this.boardTask.classList.add(\'exploding\');this.createShatterEffect();d.done=true;d.el.classList.add(\'done\');this.tasksCompleted++;window.focus();this.appArea.focus();setTimeout(()=>{this.boardTask.classList.remove(\'show\',\'exploding\');this.isPlaying=true;this.loop();this.checkProximity()},600)},' +
'        taskFail:function(){if(this.lives<=0||this.boardTask.classList.contains(\'exploding\'))return;this.lives--;this.updateLives();if(this.lives<=0){this.isActive=false;clearInterval(this.focusInterval);this.boardTask.classList.remove(\'show\');setTimeout(()=>document.getElementById(\'screen-over\').classList.remove(\'elt-hidden\'),500)}else{this.boardTask.classList.remove(\'error-state\');void this.boardTask.offsetWidth;this.boardTask.classList.add(\'error-state\');setTimeout(()=>this.boardTask.classList.remove(\'error-state\'),500)}},' +
'        win:function(){this.isPlaying=false;this.isActive=false;clearInterval(this.focusInterval);document.getElementById(\'screen-win\').classList.remove(\'elt-hidden\');let w=document.getElementById(\'screen-win\');this.fwInterval=setInterval(()=>{let s=document.createElement(\'div\');s.className=\'elt-gold-spark\';s.style.left=(10+Math.random()*80)+\'%\';s.style.top=(10+Math.random()*80)+\'%\';w.appendChild(s);setTimeout(()=>s.remove(),1e3)},100)}' +
'    };' +
'    window.game = game; game.init();' +
'})();' +
'<\/script>' +
'</body>' +
'</html>';


return safeHtmlCode;
}
