
      const themesMap = {
            night: "https://i.postimg.cc/MTkXcVRB/fon.png",
            fairytale: "https://i.postimg.cc/rm6zdxWy/44f23e72083e28c173e83ec4535cae30-4a1c3b8c-9eb3-4603-985a-e066f9078ddc.jpg",
            christmas: "https://i.postimg.cc/RFrq3KfZ/7cfdef9bc883c3763546ad6f3e76c558-dc3ad8ae-cb76-4353-a0bb-f5cc697454fa.jpg",
            day: "https://i.postimg.cc/76vbC07H/c59676c6471af18e7e6af19267c8eb1c-93749487-a595-4cb8-9af8-6866be5142f4.jpg",
            flowers: "https://i.postimg.cc/mDxhcCM2/c6a71dc3fb1973b5dcb3202bcab68a14-be11caf4-9077-4c8e-9d99-c5bace54c74f.jpg",
            halloween: "https://i.postimg.cc/bJXdGkbD/eea3c5d25d1a9b098f7aac538c5b1c34-ddbd20e4-d7cc-45d2-ab1b-c74115be0be7.jpg"
        };

        function switchTab(tabId, el) {
            document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
            document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
            el.classList.add('active');
            syncPreviewState();
        }

        function updateTaskBoardStyle() {
            try {
                const bgColor = document.getElementById('boardBgColor').value;
                const opacity = parseFloat(document.getElementById('boardOpacity').value) / 100;
                const rgb = hexToRgb(bgColor);
                const bgString = 'rgba(' + rgb.r + ', ' + rgb.g + ', ' + rgb.b + ', ' + opacity + ')';

                const fontFamily = document.getElementById('fontFamily').value;
                const fontColor = document.getElementById('fontColor').value;
                const fontSize = document.getElementById('fontSize').value + 'px';

                const useNeon = document.getElementById('useBoardNeon').checked;
                const neonColor = document.getElementById('boardNeonColor').value;

                // 1. Update Left Panel Live Preview Box
                const leftBoard = document.getElementById('editor-board-preview');
                if (leftBoard) {
                    leftBoard.style.setProperty('background', bgString, 'important');
                    leftBoard.style.setProperty('font-family', fontFamily, 'important');
                    if (useNeon) {
                        leftBoard.style.setProperty('border', '4px solid ' + neonColor, 'important');
                        leftBoard.style.setProperty('box-shadow', '0 0 25px ' + neonColor + ', inset 0 0 15px ' + neonColor, 'important');
                    } else {
                        leftBoard.style.setProperty('border', '4px solid #ccc', 'important');
                        leftBoard.style.setProperty('box-shadow', '0 0 25px rgba(204, 204, 204, 0.6), inset 0 0 15px rgba(204, 204, 204, 0.4)', 'important');
                    }
                }
                const leftQuestion = document.getElementById('editor-question-preview');
                if (leftQuestion) {
                    leftQuestion.style.setProperty('font-family', fontFamily, 'important');
                    leftQuestion.style.setProperty('font-size', fontSize, 'important');
                    leftQuestion.style.setProperty('color', fontColor, 'important');
                }
                document.querySelectorAll('.editor-btn-ans-preview').forEach(btn => {
                    btn.style.setProperty('font-family', fontFamily, 'important');
                    btn.style.setProperty('font-size', 'calc(' + fontSize + ' * 0.85)', 'important');
                });

            } catch (e) {
                console.log("Style update error:", e);
            }
        }

        function setLifeEmoji(emoji) {
            document.getElementById('imgLife').value = emoji;
            debounceGenerate();
        }

        function syncPreviewState() {
            try {
                updateTaskBoardStyle();
            } catch (err) {
                console.log("Preview sync notice:", err);
            }
        }

        function selectTheme(themeName, el) {
            document.querySelectorAll('.theme-card').forEach(card => card.classList.remove('active'));
            el.classList.add('active');
            document.getElementById('imgBg').value = themeName;
            debounceGenerate();
        }

        function fileToBase64(file, callback, targetId) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let maxDim = 400;
                    if (targetId === 'imgBg') maxDim = 1024;
                    if (targetId === 'imgSpider') maxDim = 250;

                    let width = img.width;
                    let height = img.height;
                    if (width > height) {
                        if (width > maxDim) {
                            height *= maxDim / width;
                            width = maxDim;
                        }
                    } else {
                        if (height > maxDim) {
                            width *= maxDim / height;
                            height = maxDim;
                        }
                    }
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    const base64 = canvas.toDataURL(file.type || 'image/png', 0.8);
                    callback(base64);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        }

        function handleFileUpload(event) {
            const file = event.target.files[0];
            const targetId = event.target.dataset.target;
            if (file) {
                fileToBase64(file, (base64) => {
                    document.getElementById(targetId).value = base64;
                    document.querySelectorAll('.theme-card').forEach(card => card.classList.remove('active'));
                    debounceGenerate();
                }, targetId);
            }
        }

        function setupImageUpload(inputId, targetId) {
            document.getElementById(inputId).addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    fileToBase64(file, (base64) => {
                        document.getElementById(targetId).value = base64;
                        debounceGenerate();
                    }, targetId);
                }
            });
        }

        setupImageUpload('file-spider', 'imgSpider');
        setupImageUpload('file-win', 'imgWin');
        setupImageUpload('file-lose', 'imgLose');

        document.getElementById('file-project').addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.uiLang !== undefined) document.getElementById('uiLang').value = data.uiLang;
                    if (data.gameTitle !== undefined) document.getElementById('gameTitle').value = data.gameTitle;
                    if (data.livesCount !== undefined) document.getElementById('livesCount').value = data.livesCount;
                    if (data.titleFont !== undefined) document.getElementById('titleFont').value = data.titleFont;
                    if (data.titleColor !== undefined) document.getElementById('titleColor').value = data.titleColor;
                    if (data.titleBgColor !== undefined) document.getElementById('titleBgColor').value = data.titleBgColor;
                    if (data.btnFont !== undefined) document.getElementById('btnFont').value = data.btnFont;
                    if (data.btnColor !== undefined) document.getElementById('btnColor').value = data.btnColor;
                    if (data.btnTextColor !== undefined) document.getElementById('btnTextColor').value = data.btnTextColor;
                    if (data.btnHoverColor !== undefined) document.getElementById('btnHoverBg').value = data.btnHoverColor;
                    if (data.imgBg !== undefined) {
                        document.getElementById('imgBg').value = data.imgBg;
                        document.querySelectorAll('.theme-grid .theme-card').forEach(card => {
                            card.classList.remove('active');
                            const titleText = card.querySelector('span').innerText.toLowerCase();
                            if ((data.imgBg === 'night' && titleText.includes('ночь')) ||
                                (data.imgBg === 'fairytale' && titleText.includes('сказочный')) ||
                                (data.imgBg === 'christmas' && titleText.includes('рождество')) ||
                                (data.imgBg === 'day' && titleText.includes('день')) ||
                                (data.imgBg === 'flowers' && titleText.includes('цветы')) ||
                                (data.imgBg === 'halloween' && titleText.includes('хэллоуин'))) {
                                card.classList.add('active');
                            }
                        });
                    }
                    if (data.boardBgColor !== undefined) document.getElementById('boardBgColor').value = data.boardBgColor;
                    if (data.boardOpacity !== undefined) document.getElementById('boardOpacity').value = data.boardOpacity;
                    if (data.fontFamily !== undefined) document.getElementById('fontFamily').value = data.fontFamily;
                    if (data.fontColor !== undefined) document.getElementById('fontColor').value = data.fontColor;
                    if (data.fontSize !== undefined) {
                        document.getElementById('fontSize').value = data.fontSize;
                        document.getElementById('fSizeLbl').innerText = data.fontSize;
                    }
                    if (data.useBoardNeon !== undefined) document.getElementById('useBoardNeon').checked = data.useBoardNeon;
                    if (data.boardNeonColor !== undefined) document.getElementById('boardNeonColor').value = data.boardNeonColor;
                    if (data.gameMode !== undefined) {
                        document.getElementById('gameMode').value = data.gameMode;
                        toggleTaskInputs();
                    }
                    if (data.qList !== undefined) document.getElementById('qList').value = data.qList;
                    if (data.aList !== undefined) document.getElementById('aList').value = data.aList;
                    if (data.simpleList !== undefined) document.getElementById('simpleList').value = data.simpleList;
                    if (data.fillQList !== undefined) document.getElementById('fillQList').value = data.fillQList;
                    if (data.fillAList !== undefined) document.getElementById('fillAList').value = data.fillAList;
                    if (data.imgSpider !== undefined) document.getElementById('imgSpider').value = data.imgSpider;
                    if (data.spiderSize !== undefined) {
                        document.getElementById('spiderSize').value = data.spiderSize;
                        document.getElementById('spiderSizeVal').innerText = data.spiderSize + 'px';
                    }
                    if (data.imgLife !== undefined) document.getElementById('imgLife').value = data.imgLife;
                    if (data.imgWin !== undefined) document.getElementById('imgWin').value = data.imgWin;
                    if (data.imgLose !== undefined) document.getElementById('imgLose').value = data.imgLose;
                    if (data.winText !== undefined) document.getElementById('winText').value = data.winText;
                    if (data.loseText !== undefined) document.getElementById('loseText').value = data.loseText;
                    if (data.btnCheckText !== undefined) document.getElementById('btnCheckText').value = data.btnCheckText;
                    if (data.btnStartText !== undefined) document.getElementById('btnStartText').value = data.btnStartText;
                    if (data.unscrambleQList !== undefined) document.getElementById('unscrambleQList').value = data.unscrambleQList;
                    if (data.unscrambleAList !== undefined) document.getElementById('unscrambleAList').value = data.unscrambleAList;

                    debounceGenerate();
                    event.target.value = '';
                } catch (err) {
                    alert('Ошибка при чтении файла проекта: ' + err.message);
                }
            };
            reader.readAsText(file);
        });

        function saveProject() {
            const projectData = {
                uiLang: document.getElementById('uiLang').value,
                gameTitle: document.getElementById('gameTitle').value,
                livesCount: document.getElementById('livesCount').value,
                titleFont: document.getElementById('titleFont').value,
                titleColor: document.getElementById('titleColor').value,
                titleBgColor: document.getElementById('titleBgColor').value,
                btnFont: document.getElementById('btnFont').value,
                btnColor: document.getElementById('btnColor').value,
                btnTextColor: document.getElementById('btnTextColor').value,
                btnHoverColor: document.getElementById('btnHoverBg').value,
                imgBg: document.getElementById('imgBg').value,
                boardBgColor: document.getElementById('boardBgColor').value,
                boardOpacity: document.getElementById('boardOpacity').value,
                fontFamily: document.getElementById('fontFamily').value,
                fontColor: document.getElementById('fontColor').value,
                fontSize: document.getElementById('fontSize').value,
                useBoardNeon: document.getElementById('useBoardNeon').checked,
                boardNeonColor: document.getElementById('boardNeonColor').value,
                gameMode: document.getElementById('gameMode').value,
                qList: document.getElementById('qList').value,
                aList: document.getElementById('aList').value,
                simpleList: document.getElementById('simpleList').value,
                fillQList: document.getElementById('fillQList').value,
                fillAList: document.getElementById('fillAList').value,
                imgSpider: document.getElementById('imgSpider').value,
                spiderSize: document.getElementById('spiderSize').value,
                imgLife: document.getElementById('imgLife').value,
                imgWin: document.getElementById('imgWin').value,
                imgLose: document.getElementById('imgLose').value,
                winText: document.getElementById('winText').value,
                loseText: document.getElementById('loseText').value,
                btnCheckText: document.getElementById('btnCheckText').value,
                btnStartText: document.getElementById('btnStartText').value,
                unscrambleQList: document.getElementById('unscrambleQList').value,
                unscrambleAList: document.getElementById('unscrambleAList').value
            };

            const jsonStr = JSON.stringify(projectData, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (projectData.gameTitle.trim() || 'spiderman_game') + '_project.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        function toggleTaskInputs() {
            let mode = document.getElementById('gameMode').value;
            document.getElementById('input-quiz').style.display = mode === 'quiz' ? 'block' : 'none';
            document.getElementById('input-simple').style.display = mode === 'discuss' ? 'block' : 'none';
            document.getElementById('input-fill').style.display = mode === 'fill' ? 'block' : 'none';
            document.getElementById('input-unscramble').style.display = mode === 'unscramble' ? 'block' : 'none';
        }

        function updateVal(inputId, displayId) {
            document.getElementById(displayId).innerText = document.getElementById(inputId).value + 'px';
        }

        function getInputs() {
            let mode = document.getElementById('gameMode').value;
            let tasks = [];
            if(mode === 'quiz') {
                let q = document.getElementById('qList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                let a = document.getElementById('aList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                for(let i=0; i<Math.min(q.length, a.length); i++) {
                    let p = a[i].split('|').map(s=>s.trim()).filter(s=>s);
                    if(p.length > 0) {
                        if (p.length === 1) {
                            tasks.push({q: q[i], c: p[0], mode: 'fill'});
                        } else {
                            tasks.push({q: q[i], c: p[0], w: p.slice(1), mode: 'quiz'});
                        }
                    }
                }
            }
            else if (mode === 'fill') {
                let q = document.getElementById('fillQList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                let a = document.getElementById('fillAList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                for(let i=0; i<Math.min(q.length,a.length); i++) tasks.push({q:q[i],c:a[i],mode:'fill'});
            }
            else if (mode === 'unscramble') {
                let q = document.getElementById('unscrambleQList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                let a = document.getElementById('unscrambleAList').value.split('\n').map(s=>s.trim()).filter(s=>s);
                for(let i=0; i<Math.min(q.length, a.length); i++) tasks.push({q:q[i] || "",c:a[i],mode:'unscramble'});
            }
            else {
                document.getElementById('simpleList').value.split('\n').map(s=>s.trim()).filter(s=>s).forEach(l=>tasks.push({q:l,mode:mode}));
            }
            if(tasks.length===0) tasks=[{q:"No tasks configured!", c:"Ok", w:[], mode:'quiz'}];

            // Resolve theme
            let resolvedBg = document.getElementById('imgBg').value.trim();
            if (themesMap[resolvedBg]) {
                resolvedBg = themesMap[resolvedBg];
            }

            return {
                lang: document.getElementById('uiLang').value,
                title: document.getElementById('gameTitle').value,
                livesCount: parseInt(document.getElementById('livesCount').value) || 3,
                titleFont: document.getElementById('titleFont').value,
                titleColor: document.getElementById('titleColor').value,
                titleBgColor: document.getElementById('titleBgColor').value,
                btnFont: document.getElementById('btnFont').value,
                btnColor: document.getElementById('btnColor').value,
                btnTextColor: document.getElementById('btnTextColor').value,
                btnHoverColor: document.getElementById('btnHoverBg').value,
                boardBgColor: document.getElementById('boardBgColor').value,
                boardOpacity: parseFloat(document.getElementById('boardOpacity').value) / 100,
                fontFamily: document.getElementById('fontFamily').value,
                fontColor: document.getElementById('fontColor').value,
                fontSize: document.getElementById('fontSize').value,
                useBoardNeon: document.getElementById('useBoardNeon').checked,
                boardNeonColor: document.getElementById('boardNeonColor').value,
                mode: mode,
                tasks: tasks,
                imgSpider: document.getElementById('imgSpider').value,
                spiderSize: parseInt(document.getElementById('spiderSize').value) || 65,
                imgLife: document.getElementById('imgLife').value,
                imgLose: document.getElementById('imgLose').value,
                imgWin: document.getElementById('imgWin').value,
                winText: document.getElementById('winText').value,
                loseText: document.getElementById('loseText').value,
                btnCheckText: document.getElementById('btnCheckText').value,
                btnStartText: document.getElementById('btnStartText').value,
                imgBg: resolvedBg
            };
        }

        function hexToRgb(hex) {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? {
                r: parseInt(result[1], 16),
                g: parseInt(result[2], 16),
                b: parseInt(result[3], 16)
            } : {r: 0, g: 0, b: 0};
        }

        function downloadHtmlFile() {
            if (!generateCode()) return;
            const htmlContent = document.getElementById('previewFrame').srcdoc;
            const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (document.getElementById('gameTitle').value.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'spiderman_game') + '.html';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            const btn = document.getElementById('downloadHtmlBtn');
            btn.innerText = 'ФАЙЛ СКАЧАН!';
            btn.style.background = '#2ecc71';
            setTimeout(() => {
                btn.innerText = 'Скачать HTML файл';
                btn.style.background = '#e50914';
            }, 2000);
        }

        function copyIframeCode() {
            if (!generateCode()) return;
            const htmlCode = document.getElementById('generated-code').value;

            const tempArea = document.createElement('textarea');
            tempArea.value = htmlCode;
            document.body.appendChild(tempArea);
            tempArea.select();
            document.execCommand('copy');
            document.body.removeChild(tempArea);

            const btn = document.getElementById('copyIframeBtn'); btn.innerText = 'iframe скопирован!'; btn.style.background = '#2ecc71';
            setTimeout(() => { btn.innerText = 'Скопировать iframe'; btn.style.background = 'linear-gradient(90deg, #fbc2eb, #a6c1ee); color: #1a1a2e;'; }, 2000);
        }

        let previewTimeout;
        function debounceGenerate() {
            clearTimeout(previewTimeout);
            previewTimeout = setTimeout(generateCode, 800);
        }

        document.querySelectorAll('input:not([type="range"]), select, textarea').forEach(el => {
            el.addEventListener('input', debounceGenerate);
            el.addEventListener('change', debounceGenerate);
        });



