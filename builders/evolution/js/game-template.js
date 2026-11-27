// Original supplied game template. Only serialization and asset inlining are adapted.
function escapeHTML(value){return String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');}
function safeJSON(value){return JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');}
function selectedFonts(conf){
 const names=['Montserrat',conf.aFont.split(',')[0].replace(/['"]/g,'').trim()];
 const licenses=names.map(name=>'/* '+(EvolutionAssets.fontLicenses[name.toLowerCase().replace(/[^a-z0-9]/g,'')]||'')+' */').join('\n');
 return licenses+EvolutionAssets.fontCSS.split('}').filter(rule=>names.some(name=>rule.includes("font-family: '"+name+"'")||rule.includes('font-family: '+name+';'))).map(rule=>rule+'}').join('\n');
}
        function gameHTML(conf) {
            const quizJSON = safeJSON(buildQuizJSON(conf.qRaw, conf.aRaw));

            const isDnaImgUrl = /^(https?:\/\/|data:image\/)/i.test(conf.dnaImg.trim());
            const dnaCrystalContent = isDnaImgUrl ? `<img src="${conf.dnaImg}" style="max-width:70%; max-height:70%; object-fit:contain; pointer-events:none;">` : escapeHTML(conf.dnaImg);

            const gameScript = `(function(){
    const dict = {
        RU: { ok: "ОК", replay: "ИГРАТЬ СНОВА", check: "ПРОВЕРИТЬ", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        EN: { ok: "OK", replay: "PLAY AGAIN", check: "CHECK", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        ES: { ok: "OK", replay: "JUGAR DE NUEVO", check: "COMPROBAR", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        FR: { ok: "OK", replay: "REJOUER", check: "VÉRIFIER", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        DE: { ok: "OK", replay: "NOCHMAL SPIELEN", check: "PRÜFEN", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        IT: { ok: "OK", replay: "GIOCA DI NUOVO", check: "CONTROLLA", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        PT: { ok: "OK", replay: "JOGAR NOVAMENTE", check: "VERIFICAR", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} },
        TR: { ok: "TAMAM", replay: "TEKRAR OYNA", check: "KONTROL ET", evoTitle: ${safeJSON(conf.evoAlertTitle)}, evoDesc: ${safeJSON(conf.evoAlertText)} }
    };
    const lang = dict[${safeJSON(conf.lang)}] || dict['RU'];

    document.getElementById('replay-btn').innerText = lang.replay;
    document.getElementById('evo-alert-title').innerText = lang.evoTitle;
    document.getElementById('evo-alert-desc').innerText = lang.evoDesc;
    document.getElementById('evo-alert-ok').innerText = lang.ok;

    const quizData = ${quizJSON};
    const maxErrors = ${conf.maxErrors};
    const useTimer = ${conf.useTimer};
    const timerSeconds = ${conf.timerSeconds};
    const heartImg = ${safeJSON(conf.heartImg)};
    let soundEnabled = ${conf.useSound};
    const useDayNight = ${conf.useDayNight};

    const stages = ${safeJSON(conf.stages)};
    let currentQ = 0, errors = 0, currentStageIdx = 0, correctForNextStage = 0;
    let timerInterval, timeLeft = timerSeconds, fwId;
    let matchedPairs = [];

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    let audioCtx;

    window.toggleSound = function() {
        soundEnabled = !soundEnabled;
        document.getElementById('sound-btn').innerText = soundEnabled ? '🔊' : '🔇';
        if(soundEnabled && !audioCtx) audioCtx = new AudioContext();
    };

    function playSound(type) {
        if(!soundEnabled) return;
        if(!audioCtx) audioCtx = new AudioContext();
        if(audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain); gain.connect(audioCtx.destination);
        let now = audioCtx.currentTime;
        if(type === 'hit') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.15);
            gain.gain.setValueAtTime(0.2, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            osc.start(now); osc.stop(now + 0.15);
        } else if(type === 'evo') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(300, now);
            osc.frequency.setValueAtTime(450, now + 0.1);
            osc.frequency.setValueAtTime(600, now + 0.2);
            osc.frequency.exponentialRampToValueAtTime(1000, now + 0.4);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            osc.start(now); osc.stop(now + 0.4);
        } else {
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(120, now);
            osc.frequency.exponentialRampToValueAtTime(50, now + 0.3);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            osc.start(now); osc.stop(now + 0.3);
        }
    }

    function createSparks(cx, cy) {
        const colors = ['#39ff14', '#00ffff', '#ffff00', '#ff00ff', '#ffffff'];
        for(let i=0; i<45; i++) {
            let p = document.createElement('div'); p.className = 'fw-particle'; p.style.left = cx + 'px'; p.style.top = cy + 'px';
            p.style.background = colors[Math.floor(Math.random() * colors.length)]; let a = Math.random() * Math.PI * 2; let v = 70 + Math.random() * 190;
            p.style.setProperty('--tx', Math.cos(a)*v + 'px'); p.style.setProperty('--ty', Math.sin(a)*v + 'px');
            document.body.appendChild(p); setTimeout(() => p.remove(), 1000);
        }
    }

    window.clickStart = function(e) {
        playSound('evo');
        let cx = e.clientX || window.innerWidth / 2;
        let cy = e.clientY || window.innerHeight / 2;
        createSparks(cx, cy);

        document.getElementById('start-btn').disabled = true;

        setTimeout(() => {
            document.getElementById('start-btn').disabled = false;
            window.startGame();
        }, 750);
    };

    window.startGame = function() {
        if(soundEnabled && !audioCtx) audioCtx = new AudioContext();
        document.getElementById('select-screen').style.display = 'none';
        document.getElementById('end-screen').style.display = 'none';
        document.getElementById('game-screen').style.display = 'flex';
        document.getElementById('sound-btn').innerText = soundEnabled ? '🔊' : '🔇';

        if (${conf.randomizeQuestions}) {
            for (let i = quizData.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [quizData[i], quizData[j]] = [quizData[j], quizData[i]];
            }
        }

        currentQ = 0; errors = 0; currentStageIdx = 0; correctForNextStage = 0;
        updateStageUI(); renderHearts();

        document.getElementById('question-panel').style.display = 'none';
        document.getElementById('question-panel').classList.remove('active');
        document.getElementById('dna-crystal').style.display = 'flex';
        document.getElementById('dna-crystal').classList.remove('active');

        if (useDayNight) {
            document.getElementById('game-container').classList.remove('night-mode');
        }
    };

    function renderHearts() {
        const hc = document.getElementById('hearts-container'); hc.innerHTML = '';
        for(let i=0; i<maxErrors; i++) {
            let img = document.createElement('img'); img.src = heartImg; img.className = 'heart';
            if (i >= maxErrors - errors) img.classList.add('lost');
            hc.appendChild(img);
        }
    }

    function updateStageUI() {
        let idx = Math.min(currentStageIdx, stages.length - 1);
        let curStage = stages[idx];
        document.getElementById('evo-avatar').src = curStage.img;
        document.getElementById('evo-stage-name').innerText = curStage.name;

        let progressHTML = '';
        for(let i=1; i<=2; i++) {
            let activeClass = (correctForNextStage >= i) ? 'filled' : '';
            progressHTML += '<div class="progress-step ' + activeClass + '"></div>';
        }
        document.getElementById('evo-progress-steps').innerHTML = progressHTML;
    }

    window.activateDNA = function() {
        let panel = document.getElementById('question-panel');
        if (panel.classList.contains('active')) return;

        document.getElementById('dna-crystal').style.display = 'none';

        panel.style.display = 'flex';
        panel.classList.add('active');
        loadQuestion();
    };

    function loadQuestion() {
        if (currentQ >= quizData.length || errors >= maxErrors) {
            endGame();
            return;
        }

        document.getElementById('q-counter').innerText = (currentQ + 1) + " / " + quizData.length;

        if (useDayNight) {
            const isNight = Math.floor(currentQ / 2) % 2 === 1;
            if (isNight) {
                document.getElementById('game-container').classList.add('night-mode');
            } else {
                document.getElementById('game-container').classList.remove('night-mode');
            }
        }

        let q = quizData[currentQ];
        document.getElementById('q-text').innerText = q.question;
        let grid = document.getElementById('options-grid'); grid.innerHTML = '';

        if (q.type === 'quiz') {
            let opts = [...q.options].sort(() => Math.random() - 0.5);
            opts.forEach(opt => {
                let btn = document.createElement('button');
                btn.className = 'option-btn'; btn.innerText = opt.text;
                btn.onclick = () => handleAnswer(btn, opt.correct, 'quiz');
                grid.appendChild(btn);
            });
        }
        else if (q.type === 'multiple') {
            let opts = [...q.options].sort(() => Math.random() - 0.5);
            let btnContainer = document.createElement('div');
            btnContainer.style.display = 'flex';
            btnContainer.style.flexDirection = 'column';
            btnContainer.style.gap = '8px';
            btnContainer.style.width = '100%';

            opts.forEach(opt => {
                let btn = document.createElement('button');
                btn.className = 'option-btn'; btn.innerText = opt.text;
                btn.dataset.correct = opt.correct;
                btn.onclick = () => {
                    btn.classList.toggle('selected');
                };
                btnContainer.appendChild(btn);
            });
            grid.appendChild(btnContainer);

            let checkBtn = document.createElement('button');
            checkBtn.className = 'submit-btn';
            checkBtn.innerText = lang.ok;
            checkBtn.style.marginTop = '8px';
            checkBtn.onclick = () => {
                let allCorrectSelected = true;
                let wrongSelected = false;

                btnContainer.querySelectorAll('.option-btn').forEach(btn => {
                    let isCorrect = (btn.dataset.correct === 'true');
                    let isSelected = btn.classList.contains('selected');
                    if (isCorrect && !isSelected) allCorrectSelected = false;
                    if (!isCorrect && isSelected) wrongSelected = true;
                });

                let isCorrectAnswer = allCorrectSelected && !wrongSelected;

                btnContainer.querySelectorAll('.option-btn').forEach(btn => {
                    let isCorrect = (btn.dataset.correct === 'true');
                    let isSelected = btn.classList.contains('selected');
                    btn.disabled = true;
                    if (isSelected) {
                        if (isCorrect) {
                            btn.classList.add('correct');
                        } else {
                            btn.classList.add('wrong');
                        }
                    }
                });
                checkBtn.disabled = true;
                handleAnswer(null, isCorrectAnswer, 'multiple');
            };
            grid.appendChild(checkBtn);
        }
        else if (q.type === 'input') {
            let cont = document.createElement('div'); cont.className = 'input-mode-container';
            let inp = document.createElement('input'); inp.type = 'text'; inp.className = 'word-input'; inp.placeholder = '...';
            let btn = document.createElement('button'); btn.className = 'submit-btn'; btn.innerText = lang.ok;

            let correctText = q.answer;

            let checkFunc = () => {
                if(inp.disabled) return;
                let val = inp.value.trim().toLowerCase();
                let isCorrect = (val === correctText.toLowerCase());
                inp.disabled = true; btn.disabled = true;
                if(isCorrect) {
                    inp.style.borderColor = '#39ff14'; inp.style.boxShadow = '0 0 20px #39ff14';
                } else {
                    inp.style.borderColor = '#ff4d4d'; inp.style.color = '#ff4d4d';
                    inp.style.boxShadow = '0 0 20px #ff4d4d';
                }
                handleAnswer(null, isCorrect, 'input');
            };

            btn.onclick = checkFunc;
            inp.onkeypress = (e) => { if(e.key === 'Enter') checkFunc(); };

            cont.appendChild(inp); cont.appendChild(btn); grid.appendChild(cont);
            setTimeout(() => inp.focus(), 100);
        }
        else if (q.type === 'match') {
            let leftItems = q.pairs.map((p, idx) => ({ text: p.left, id: idx })).sort(() => Math.random() - 0.5);
            let rightItems = q.pairs.map((p, idx) => ({ text: p.right, id: idx })).sort(() => Math.random() - 0.5);

            let matchContainer = document.createElement('div');
            matchContainer.className = 'matching-container';
            matchContainer.style.display = 'flex';
            matchContainer.style.gap = '10px';
            matchContainer.style.width = '100%';

            let leftCol = document.createElement('div');
            leftCol.style.display = 'flex';
            leftCol.style.flexDirection = 'column';
            leftCol.style.gap = '6px';
            leftCol.style.flex = '1';

            let rightCol = document.createElement('div');
            rightCol.style.display = 'flex';
            rightCol.style.flexDirection = 'column';
            rightCol.style.gap = '6px';
            rightCol.style.flex = '1';

            matchedPairs = [];
            let activeLeft = null;
            let lBtns = {}, rBtns = {};

            leftItems.forEach(item => {
                let btn = document.createElement('button');
                btn.className = 'match-item'; btn.innerText = item.text;
                btn.onclick = () => {
                    let existingIndex = matchedPairs.findIndex(p => p.left === item.text);
                    if (existingIndex !== -1) {
                        let p = matchedPairs[existingIndex];
                        p.leftBtn.classList.remove('connected');
                        p.leftBtn.style.borderColor = '';
                        p.leftBtn.style.boxShadow = '';
                        p.rightBtn.classList.remove('connected');
                        p.rightBtn.style.borderColor = '';
                        p.rightBtn.style.boxShadow = '';
                        matchedPairs.splice(existingIndex, 1);
                        checkBtn.style.display = 'none';
                    }

                    document.querySelectorAll('.match-item').forEach(b => b.classList.remove('active-select'));
                    activeLeft = item;
                    btn.classList.add('active-select');
                };
                leftCol.appendChild(btn);
                lBtns[item.text] = btn;
            });

            rightItems.forEach(item => {
                let btn = document.createElement('button');
                btn.className = 'match-item'; btn.innerText = item.text;
                btn.onclick = () => {
                    let existingIndex = matchedPairs.findIndex(p => p.right === item.text);
                    if (existingIndex !== -1) {
                        let p = matchedPairs[existingIndex];
                        p.leftBtn.classList.remove('connected');
                        p.leftBtn.style.borderColor = '';
                        p.leftBtn.style.boxShadow = '';
                        p.rightBtn.classList.remove('connected');
                        p.rightBtn.style.borderColor = '';
                        p.rightBtn.style.boxShadow = '';
                        matchedPairs.splice(existingIndex, 1);
                        checkBtn.style.display = 'none';
                    }

                    if (!activeLeft) return;

                    let leftBtn = lBtns[activeLeft.text];
                    leftBtn.classList.remove('active-select');

                    const colors = ['#00ffff', '#ff00ff', '#ffff00', '#ff3366', '#33ff57', '#ff9933', '#9933ff', '#33ffea', '#ff66b2', '#00ff00'];
                    let usedColors = matchedPairs.map(p => p.color);
                    let color = colors.find(c => !usedColors.includes(c)) || colors[matchedPairs.length % colors.length];

                    matchedPairs.push({
                        left: activeLeft.text,
                        right: item.text,
                        leftBtn: leftBtn,
                        rightBtn: btn,
                        color: color
                    });

                    leftBtn.classList.add('connected');
                    leftBtn.style.borderColor = color;
                    leftBtn.style.boxShadow = '0 0 10px ' + color + ', inset 0 0 5px ' + color;

                    btn.classList.add('connected');
                    btn.style.borderColor = color;
                    btn.style.boxShadow = '0 0 10px ' + color + ', inset 0 0 5px ' + color;

                    activeLeft = null;
                    if (matchedPairs.length === q.pairs.length) {
                        checkBtn.style.display = 'block';
                    }
                };
                rightCol.appendChild(btn);
                rBtns[item.text] = btn;
            });

            matchContainer.appendChild(leftCol);
            matchContainer.appendChild(rightCol);
            grid.appendChild(matchContainer);

            let checkBtn = document.createElement('button');
            checkBtn.className = 'submit-btn'; checkBtn.innerText = lang.check;
            checkBtn.style.marginTop = '8px'; checkBtn.style.display = 'none';
            checkBtn.onclick = () => {
                let allCorrect = true;
                matchedPairs.forEach(p => {
                    p.leftBtn.style.borderColor = '';
                    p.leftBtn.style.boxShadow = '';
                    p.rightBtn.style.borderColor = '';
                    p.rightBtn.style.boxShadow = '';

                    let correctMatch = q.pairs.find(orig => orig.left === p.left && orig.right === p.right);
                    if (correctMatch) {
                        p.leftBtn.classList.add('correct');
                        p.rightBtn.classList.add('correct');
                    } else {
                        p.leftBtn.classList.add('wrong');
                        p.rightBtn.classList.add('wrong');
                        allCorrect = false;
                    }
                });
                checkBtn.disabled = true;
                document.querySelectorAll('.match-item').forEach(b => b.disabled = true);
                handleAnswer(null, allCorrect, 'match');
            };
            grid.appendChild(checkBtn);
        }
        startTimer();
    }

    // Supplied source calls startTimer but omits its definition. Complete the existing timer controls.
    function startTimer() {
        clearInterval(timerInterval);
        if (!useTimer) return;
        timeLeft = timerSeconds;
        const bar = document.getElementById('timer-bar');
        bar.style.width = '100%';
        bar.classList.remove('warning');
        timerInterval = setInterval(() => {
            timeLeft--;
            bar.style.width = Math.max(0, timeLeft / timerSeconds * 100) + '%';
            bar.classList.toggle('warning', timeLeft <= 5);
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                handleAnswer(null, false, quizData[currentQ].type);
            }
        }, 1000);
    }

    function handleAnswer(btn, isCorrect, type) {
        clearInterval(timerInterval);
        document.querySelectorAll('.option-btn, .word-input, .submit-btn, .match-item').forEach(b => b.disabled = true);

        let q = quizData[currentQ];

        if (isCorrect) {
            if(btn) btn.classList.add('correct');
            playSound('hit');
            correctForNextStage++;

            if (correctForNextStage >= 2) {
                correctForNextStage = 0;
                currentStageIdx++;

                if (currentStageIdx < stages.length) {
                    setTimeout(() => {
                        playSound('evo');
                        updateStageUI();

                        let alertPopup = document.getElementById('evo-alert');
                        alertPopup.classList.add('active');

                        document.getElementById('evo-alert-ok').onclick = () => {
                            alertPopup.classList.remove('active');
                            currentQ++;
                            loadQuestion();
                        };
                    }, 800);
                } else {
                    setTimeout(() => {
                        endGame();
                    }, 800);
                }
            } else {
                updateStageUI();
                setTimeout(() => {
                    currentQ++;
                    loadQuestion();
                }, 1200);
            }
        } else {
            if(btn) btn.classList.add('wrong');
            playSound('error');

            errors++;
            renderHearts();

            let card = document.getElementById('evo-card-container');
            card.classList.add('error-pulse');
            setTimeout(() => card.classList.remove('error-pulse'), 500);

            let overlay = document.getElementById('dmg-overlay');
            overlay.style.opacity = '0.3';
            setTimeout(() => overlay.style.opacity = '0', 200);

            if (errors >= maxErrors) {
                setTimeout(() => {
                    endGame();
                }, 1200);
            } else {
                setTimeout(() => {
                    if (q.type === 'quiz') {
                        document.querySelectorAll('.option-btn').forEach(b => {
                            if (!b.classList.contains('wrong')) {
                                b.disabled = false;
                            }
                        });
                    }
                    else if (q.type === 'multiple') {
                        document.querySelectorAll('.option-btn').forEach(b => {
                            b.disabled = false;
                            b.classList.remove('wrong', 'correct', 'selected');
                        });
                        const sBtn = document.querySelector('.submit-btn');
                        if (sBtn) sBtn.disabled = false;
                    }
                    else if (q.type === 'input') {
                        const inp = document.querySelector('.word-input');
                        const sBtn = document.querySelector('.submit-btn');
                        if (inp) {
                            inp.disabled = false;
                            inp.value = '';
                            inp.style.borderColor = '';
                            inp.style.color = '';
                            inp.style.boxShadow = '';
                            inp.focus();
                        }
                        if (sBtn) sBtn.disabled = false;
                    }
                    else if (q.type === 'match') {
                        matchedPairs = matchedPairs.filter(p => {
                            let correctMatch = q.pairs.find(orig => orig.left === p.left && orig.right === p.right);
                            return correctMatch;
                        });

                        document.querySelectorAll('.match-item').forEach(b => {
                            if (b.classList.contains('wrong')) {
                                b.classList.remove('wrong', 'connected');
                                b.style.borderColor = '';
                                b.style.boxShadow = '';
                            }
                            if (!b.classList.contains('correct')) {
                                b.disabled = false;
                            }
                        });

                        const sBtn = document.querySelector('.submit-btn');
                        if (sBtn) {
                            sBtn.disabled = false;
                            sBtn.style.display = 'none';
                        }
                    }
                    startTimer();
                }, 1500);
            }
        }
    }

    function endGame() {
        clearInterval(timerInterval);
        let screen = document.getElementById('end-screen'); let msg = document.getElementById('end-msg');
        let endImg = document.getElementById('end-screen-img');
        screen.style.display = 'flex';

        let reachedFinalStage = (currentStageIdx >= stages.length);
        if (reachedFinalStage) {
            msg.innerText = ${safeJSON(conf.winMsg)}; msg.style.color = "var(--neon)"; msg.style.textShadow = "0 0 30px var(--neon)";

            let winImgUrl = ${safeJSON(conf.winImg)} || (stages.length > 0 ? stages[stages.length - 1].img : "");
            if (winImgUrl) {
                endImg.src = winImgUrl;
                endImg.style.display = 'block';
            } else {
                endImg.style.display = 'none';
            }
            fireworks(); fwId = setInterval(fireworks, 1500);
        } else {
            msg.innerText = ${safeJSON(conf.loseMsg)}; msg.style.color = "#ff4d4d"; msg.style.textShadow = "0 0 30px #ff4d4d";
            if (${safeJSON(conf.loseImg)}) {
                endImg.src = ${safeJSON(conf.loseImg)};
                endImg.style.display = 'block';
            } else {
                endImg.style.display = 'none';
            }
        }

        document.getElementById('replay-btn').onclick = () => {
            clearInterval(fwId);
            document.getElementById('end-screen').style.display = 'none';
            document.getElementById('game-screen').style.display = 'none';
            document.getElementById('select-screen').style.display = 'flex';
        };
    }

    function fireworks() {
        let cx = window.innerWidth / 2; let cy = window.innerHeight / 2; const c = ['#39ff14', '#00ffff', '#ffff00', '#ff00ff', '#ffffff'];
        for(let i=0; i<50; i++) {
            let p = document.createElement('div'); p.className = 'fw-particle'; p.style.left = cx + 'px'; p.style.top = cy + 'px';
            p.style.background = c[Math.floor(Math.random() * c.length)]; let a = Math.random() * Math.PI * 2; let v = 50 + Math.random() * 200;
            p.style.setProperty('--tx', Math.cos(a)*v + 'px'); p.style.setProperty('--ty', Math.sin(a)*v + 'px');
            document.body.appendChild(p); setTimeout(() => p.remove(), 1000);
        }
    }

    window.game = { init: function() {
        document.getElementById('start-btn').addEventListener('click', (e) => window.clickStart(e));
    }};
    window.game.init();
})();
`;

            const innerHTML = `<!DOCTYPE html>
<html lang="${conf.lang.toLowerCase()}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<style>
    ${selectedFonts(conf)}

    :root {
        --neon: ${conf.neonColor};
        --panel-glow: ${conf.panelGlowColor};
        --image-glow: ${conf.imageGlowColor};
        --evo-alert-col: ${conf.evoAlertColor};
        --text-col: ${conf.aColor};
        --font: ${conf.aFont};
        --q-size: ${conf.qSize};
        --a-size: ${conf.aSize};
        --stage-title-size: ${conf.stageTitleSize};
        --img-scale: ${conf.imgScale};
    }

    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent;}
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; background-color: #000; overflow: hidden; font-family: var(--font); color: var(--text-col); letter-spacing: 1px;}

    #game-container {
        position: absolute; inset: 0; width: 100%; height: 100%;
        background: #000 url('${conf.bgImg}') center/cover no-repeat;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
    }
    .damage-overlay { position: absolute; inset: 0; background: red; opacity: 0; pointer-events: none; z-index: 99; transition: opacity 0.1s;}

    #select-screen { display: flex; flex-direction: column; align-items: center; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); z-index: 100; width: 100%; height: 100%; justify-content: center; position: absolute; border: 3px solid var(--neon); box-shadow: inset 0 0 30px var(--neon);}
    .select-title { font-size: ${conf.startTitleSize}; text-shadow: 0 0 20px var(--neon); margin-bottom: 40px; text-align: center; font-weight: 800;}

    .start-btn {
        display: block;
        background: rgba(10, 30, 15, 0.9);
        color: var(--neon);
        border: 2px solid var(--neon);
        padding: 18px 55px;
        font-size: 24px;
        font-family: var(--font);
        font-weight: 800;
        text-transform: uppercase;
        border-radius: 35px;
        cursor: pointer;
        transition: 0.3s;
        box-shadow: 0 0 20px rgba(57, 255, 20, 0.3), inset 0 0 15px rgba(57, 255, 20, 0.2);
        letter-spacing: 2px;
        position: relative;
        overflow: hidden;
    }
    .start-btn::before {
        content: '';
        position: absolute;
        top: 0; left: -100%;
        width: 50%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(57, 255, 20, 0.4), transparent);
        transition: 0.5s;
    }
    .start-btn:hover::before {
        left: 150%;
        transition: 0.5s;
    }
    .start-btn:hover {
        background: var(--neon);
        color: #000;
        box-shadow: 0 0 40px var(--neon), 0 0 10px #fff;
        transform: translateY(-2px);
    }

    #game-screen {
        display: none; width: 100%; height: 100%; position: relative;
        flex-direction: row; justify-content: center; align-items: center; padding: 30px; gap: 40px;
    }

    /* Left panel: Large bio container with permanent neon glow */
    .evo-panel-left {
        width: 32%; max-width: 380px; height: 72%; display: flex; flex-direction: column; align-items: center; justify-content: center;
        background: rgba(0,0,0,0.85); border: 2px solid var(--panel-glow); box-shadow: 0 0 25px var(--panel-glow), inset 0 0 15px rgba(57, 255, 20, 0.15); border-radius: 18px; padding: 20px;
    }
    .evo-card {
        width: 100%; flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: space-between; border-radius: 12px; overflow: hidden; position: relative; transition: 0.3s; padding: 10px 0;
    }
    .evo-card-img-wrapper {
        width: 100%;
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        min-height: 160px;
    }
    .evo-card-img {
        width: var(--img-scale); height: var(--img-scale); max-width: 100%; max-height: 100%; object-fit: contain;
        filter: drop-shadow(0 0 12px var(--image-glow)) drop-shadow(0 5px 15px rgba(0,0,0,0.8));
    }
    .evo-card-img.pulsing {
        animation: pulseStage 3s infinite ease-in-out;
    }
    @keyframes pulseStage { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05) translateY(-5px); } }

    .evo-card-name {
        font-size: var(--stage-title-size); font-weight: 800; text-shadow: 0 2px 4px #000; color: #fff; text-transform: uppercase; margin-top: auto; margin-bottom: auto; letter-spacing: 2px; text-align: center; width: 100%;
    }

    .evo-progress-box {
        width: 100%; display: flex; flex-direction: column; align-items: center; margin-top: auto; gap: 6px;
    }
    .evo-progress-label {
        font-size: 11px; font-weight: 800; color: #ffffff; text-transform: uppercase; letter-spacing: 0.5px; text-shadow: 0 1px 3px rgba(0,0,0,0.8);
    }
    .evo-progress-steps {
        display: flex; gap: 10px;
    }
    .progress-step {
        width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--neon); background: rgba(0,0,0,0.8); transition: 0.3s;
    }
    .progress-step.filled {
        background: var(--neon); box-shadow: 0 0 10px var(--neon);
    }
    .error-pulse {
        animation: pulseRed 0.5s ease;
    }
    @keyframes pulseRed {
        0%, 100% { border-color: var(--panel-glow); box-shadow: 0 0 25px var(--panel-glow); }
        50% { border-color: #ff4d4d; box-shadow: 0 0 30px #ff4d4d; }
    }

    /* Right panel wrapper */
    .evo-panel-right {
        width: 50%; max-width: 620px; height: 72%; display: flex; flex-direction: column; align-items: center; justify-content: center; position: relative;
    }

    /* Interactive DNA Orb */
    .dna-crystal-container {
        display: flex; flex-direction: column; align-items: center; justify-content: center; cursor: pointer; transition: 0.3s;
    }
    .dna-crystal-container:hover { transform: scale(1.08); }
    .dna-crystal {
        width: 150px; height: 150px; border-radius: 50%; border: 3px solid var(--neon); background: radial-gradient(circle, rgba(57,255,20,0.2) 0%, rgba(0,0,0,0.9) 100%); display: flex; justify-content: center; align-items: center; font-size: 65px; text-shadow: 0 0 15px var(--neon); box-shadow: 0 0 30px var(--neon), inset 0 0 20px var(--neon); animation: rotateDNA 8s infinite linear; overflow: hidden;
    }
    @keyframes rotateDNA { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .dna-crystal.active { animation: rotateDNAFast 1s infinite linear; opacity: 0.2; pointer-events: none;}
    @keyframes rotateDNAFast { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .dna-label {
        font-size: 15px; font-weight: 800; color: #fff; margin-top: 15px; text-shadow: 0 0 10px var(--neon); text-transform: uppercase; animation: flashTxt 1.5s infinite ease-in-out alternate; letter-spacing: 1px;
    }

    /* Horizontal question panel - flexible height with scrollbar */
    .question-panel {
        position: absolute;
        width: 100%;
        max-height: 100%;
        background: rgba(10, 20, 12, 0.95);
        border: 2px solid var(--panel-glow);
        box-shadow: 0 0 25px var(--panel-glow), inset 0 0 15px rgba(57, 255, 20, 0.1);
        border-radius: 18px;
        padding: 25px;
        display: none;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        overflow-y: auto;
        z-index: 10;
        top: 50%;
        transform: translateY(-50%);
    }
    .question-panel::-webkit-scrollbar { width: 6px; }
    .question-panel::-webkit-scrollbar-thumb { background: var(--neon); border-radius: 3px; }

    .question-panel.active { display: flex; animation: fadeInScale 0.3s ease-out forwards; }
    @keyframes fadeInScale {
        0% { opacity: 0; transform: translateY(-50%) scale(0.95); }
        100% { opacity: 1; transform: translateY(-50%) scale(1); }
    }

    .question-text { font-size: var(--q-size); font-weight: 800; text-align: center; margin-bottom: 15px; text-shadow: 0 2px 5px #000; line-height: 1.3; width: 100%; word-break: break-word;}

    .options-grid { display: flex; flex-direction: column; gap: 8px; width: 100%; justify-content: center; margin-top: 10px; }
    .option-btn { background: rgba(255,255,255,0.05); color: var(--text-col); border: 1px solid rgba(255,255,255,0.3); padding: 12px 18px; border-radius: 10px; font-family: var(--font); font-size: var(--a-size); cursor: pointer; transition: 0.2s; text-align: left; position: relative; overflow: hidden; font-weight: 600; text-shadow: 0 1px 3px #000; width: 100%; word-break: break-word;}
    .option-btn:hover:not(:disabled) { border-color: var(--neon); background: rgba(255,255,255,0.15); box-shadow: 0 0 15px var(--neon); transform: translateX(5px);}
    .option-btn.selected { border-color: var(--neon); background: rgba(255,255,255,0.25) !important; box-shadow: inset 0 0 10px rgba(255,255,255,0.2), 0 0 15px var(--neon);}
    .option-btn.correct { background: rgba(46, 204, 113, 0.4) !important; border-color: #2ecc71 !important; box-shadow: 0 0 20px #2ecc71 !important; color: #fff;}
    .option-btn.wrong { background: rgba(231, 76, 60, 0.4) !important; border-color: #e74c3c !important; box-shadow: 0 0 20px #e74c3c !important; color: #fff;}

    .input-mode-container { display: flex; gap: 10px; width: 100%; justify-content: center; align-items: stretch;}
    .word-input { flex: 1; padding: 12px 15px; border-radius: 10px; border: 2px solid rgba(255,255,255,0.3); background: rgba(0,0,0,0.6); color: #fff; font-family: var(--font); font-size: var(--a-size); text-align: center; outline: none; transition: 0.3s; font-weight: bold;}
    .word-input:focus { border-color: var(--neon); box-shadow: 0 0 15px rgba(0,0,0,0.5), inset 0 0 10px rgba(255,255,255,0.1);}
    .submit-btn { background: rgba(0,0,0,0.5); color: var(--neon); border: 2px solid var(--neon); padding: 12px 25px; border-radius: 10px; cursor: pointer; font-family: var(--font); font-size: var(--a-size); font-weight: bold; transition: 0.3s; text-transform: uppercase; width: 100%;}
    .submit-btn:hover:not(:disabled) { background: var(--neon); color: #000; box-shadow: 0 0 15px var(--neon);}

    /* Match Game styles */
    .matching-container { display: flex; gap: 15px; width: 100%; margin-bottom: 5px; }
    .match-column { display: flex; flex-direction: column; gap: 8px; flex: 1; }
    .match-item { background: rgba(255,255,255,0.05); color: var(--text-col); border: 1px solid rgba(255,255,255,0.3); padding: 10px 12px; border-radius: 8px; font-family: var(--font); font-size: calc(var(--a-size) * 0.95); cursor: pointer; transition: 0.25s; text-align: center; font-weight: bold; text-shadow: 0 1px 3px #000; width: 100%; border-width: 2px; }
    .match-item:hover:not(:disabled) { border-color: var(--neon); background: rgba(255,255,255,0.1); }
    .match-item.active-select { border-color: var(--neon); background: rgba(255,255,255,0.2) !important; box-shadow: 0 0 10px var(--neon); }
    .match-item.connected { background: rgba(255, 255, 255, 0.15); opacity: 0.9; }
    .match-item.correct { background: rgba(46, 204, 113, 0.4) !important; border-color: #2ecc71 !important; color: #fff; border-style: solid; box-shadow: 0 0 10px #2ecc71, inset 0 0 5px #2ecc71 !important; }
    .match-item.wrong { background: rgba(231, 76, 60, 0.4) !important; border-color: #e74c3c !important; color: #fff; border-style: solid; box-shadow: 0 0 10px #e74c3c, inset 0 0 5px #e74c3c !important; }

    .timer-container { width: 100%; height: 6px; background: rgba(0,0,0,0.8); border-radius: 3px; margin-bottom: 12px; overflow: hidden; display: ${conf.useTimer ? 'block' : 'none'}; box-shadow: inset 0 0 5px #000;}
    .timer-bar { height: 100%; width: 100%; background: var(--neon); box-shadow: 0 0 10px var(--neon); transition: width 1s linear, background-color 0.5s; }
    .timer-bar.warning { background: #e74c3c; box-shadow: 0 0 15px #e74c3c; }

    /* Evolution Alert Overlay */
    .evo-alert-overlay {
        position: absolute; inset: 0; background: rgba(10, 30, 15, 0.35); backdrop-filter: blur(6px); z-index: 150; display: none; flex-direction: column; align-items: center; justify-content: center; padding: 30px; transition: 0.3s;
    }
    .evo-alert-overlay.active { display: flex; }

    .evo-alert-title {
        font-size: clamp(36px, 6vw, 70px);
        color: var(--evo-alert-col);
        text-shadow: 0 0 20px var(--evo-alert-col), 0 0 40px var(--evo-alert-col);
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 2px;
        margin-bottom: 20px;
        animation: pulseText 1.5s infinite alternate;
        text-align: center;
    }
    @keyframes pulseText {
        0% { transform: scale(0.95); text-shadow: 0 0 20px var(--evo-alert-col); }
        100% { transform: scale(1.05); text-shadow: 0 0 30px var(--evo-alert-col), 0 0 50px var(--evo-alert-col); }
    }

    .hud-header { position: absolute; top: 20px; left: 20px; display: flex; flex-direction: row; align-items: center; gap: 15px; z-index: 10; background: rgba(0,0,0,0.6); padding: 10px 20px; border-radius: 50px; border: 1px solid rgba(255,255,255,0.2);}
    .hearts-container { display: flex; gap: 8px; flex-wrap: wrap; align-items: center;}
    .heart { width: 30px; height: 30px; object-fit: contain; filter: drop-shadow(0 2px 4px #000); transition: 0.3s;}
    .heart.lost { filter: grayscale(100%) opacity(0.3); transform: scale(0.8);}

    .hud-center { position: absolute; top: 20px; left: 50%; transform: translateX(-50%); z-index: 10; background: rgba(0,0,0,0.6); padding: 10px 25px; border-radius: 50px; border: 1px solid rgba(255,255,255,0.2); font-weight: 800; font-size: 14px; color: var(--neon); text-shadow: 0 0 5px var(--neon);}

    .hud-right { position: absolute; top: 20px; right: 20px; z-index: 10; }
    .sound-toggle { width: 36px; height: 36px; border-radius: 50%; background: rgba(0,0,0,0.6); border: 1px solid rgba(255,255,255,0.3); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 18px; transition: 0.3s; user-select: none;}
    .sound-toggle:hover { border-color: var(--neon); box-shadow: 0 0 10px var(--neon); transform: scale(1.1);}

    #end-screen { display: none; position: absolute; inset: 0; background: rgba(0,0,0,0.9); backdrop-filter: blur(8px); flex-direction: column; align-items: center; justify-content: center; z-index: 200; border: 3px solid var(--neon); box-shadow: 0 0 40px var(--neon);}
    .end-msg { font-size: clamp(24px, 5vw, 42px); font-weight: 800; text-align: center; text-shadow: 0 0 20px var(--neon); margin-bottom: 30px; line-height: 1.2; padding: 0 20px; animation: popIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;}

    #end-screen-img {
        max-width: 400px;
        max-height: 400px;
        margin-bottom: 30px;
        object-fit: contain;
        filter: drop-shadow(0 0 20px var(--neon));
        display: none;
        animation: popIn 0.5s ease-out;
    }

    .replay-btn { background: #111; color: var(--neon); border: 3px solid var(--neon); border-radius: 12px; padding: 15px 40px; font-family: var(--font); font-size: 24px; font-weight: 800; text-transform: uppercase; cursor: pointer; transition: 0.3s; box-shadow: 0 0 20px rgba(0,0,0,0.8); letter-spacing: 1px;}
    .replay-btn:hover { background: var(--neon); color: #000; box-shadow: 0 0 40px var(--neon); transform: scale(1.05);}

    @keyframes popIn { 0% { transform: scale(0.5); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
    .fw-particle { position: fixed; width: 10px; height: 10px; border-radius: 50%; pointer-events: none; z-index: 9999; animation: shoot 1s ease-out forwards; }
    @keyframes shoot { 0% { transform: translate(0,0) scale(1); opacity: 1; } 100% { transform: translate(var(--tx), var(--ty)) scale(0); opacity: 0; } }

    .evo-panel-left, .evo-panel-right, .hud-header, .hud-right, .hud-center, .evo-alert-overlay, #end-screen {
        z-index: 10;
    }

    #game-container.night-mode::after {
        content: '';
        position: absolute;
        inset: 0;
        background: rgba(2, 4, 15, 0.82);
        pointer-events: none;
        z-index: 2;
        transition: background-color 1s ease;
    }

    .night-mode .evo-panel-left,
    .night-mode .question-panel,
    .night-mode .hud-header,
    .night-mode .hud-center {
        box-shadow: 0 0 25px rgba(0,0,0,0.9), inset 0 0 15px rgba(57, 255, 20, 0.15), 0 0 22px #e2e8f0, inset 0 0 10px #cbd5e1 !important;
        border-color: #cbd5e1 !important;
    }

    .night-mode .evo-card-img {
        filter: drop-shadow(0 0 12px #e2e8f0) drop-shadow(0 5px 15px rgba(0,0,0,0.8)) !important;
    }

    .night-mode .sound-toggle {
        box-shadow: 0 0 15px #e2e8f0 !important;
        border-color: #cbd5e1 !important;
        color: #e2e8f0 !important;
    }
</style>
</head>
<body>

<div id="game-container">
    <div class="damage-overlay" id="dmg-overlay"></div>

    <div id="select-screen">
        <div class="select-title">${escapeHTML(conf.startTitle)}</div>
        <button class="start-btn" id="start-btn">${escapeHTML(conf.startBtnText)}</button>
    </div>

    <div id="game-screen">
        <div class="hud-header">
            <div class="hearts-container" id="hearts-container"></div>
        </div>

        <div class="hud-center" id="q-counter">1 / 14</div>

        <div class="hud-right">
            <div class="sound-toggle" id="sound-btn" onclick="window.toggleSound()">🔊</div>
        </div>

        <div class="evo-panel-left" id="evo-card-container">
            <div class="evo-card">
                <div class="evo-card-img-wrapper">
                    <img src="" class="evo-card-img ${conf.pulseImage ? 'pulsing' : ''}" id="evo-avatar">
                </div>
                <div class="evo-card-name" id="evo-stage-name">ЯЙЦО</div>
            </div>
            <div class="evo-progress-box">
                <div class="evo-progress-label">${escapeHTML(conf.progressLabelText)}</div>
                <div class="evo-progress-steps" id="evo-progress-steps"></div>
            </div>
        </div>

        <div class="evo-panel-right">
            <div class="dna-crystal-container" id="dna-crystal" onclick="window.activateDNA()">
                <div class="dna-crystal">${dnaCrystalContent}</div>
                <div class="dna-label">${escapeHTML(conf.dnaLabelText)}</div>
            </div>

            <div class="question-panel" id="question-panel">
                <div class="timer-container"><div class="timer-bar" id="timer-bar"></div></div>
                <div class="question-text" id="q-text"></div>
                <div class="options-grid" id="options-grid"></div>
            </div>
        </div>

        <div class="evo-alert-overlay" id="evo-alert">
            <div class="evo-alert-title" id="evo-alert-title">ЭВОЛЮЦИЯ!</div>
            <p id="evo-alert-desc" style="font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 30px; text-shadow: 0 0 10px var(--neon); text-align: center;"></p>
            <button class="start-btn" id="evo-alert-ok">ОК</button>
        </div>
    </div>

    <div id="end-screen">
        <img id="end-screen-img" style="max-width: 400px; max-height: 400px; margin-bottom: 30px; object-fit: contain; display: none;">
        <div class="end-msg" id="end-msg"></div>
        <button class="replay-btn" id="replay-btn">PLAY AGAIN</button>
    </div>
</div>

<script>
${gameScript}
<\/script>
</body>
</html>`;


return innerHTML;
}
