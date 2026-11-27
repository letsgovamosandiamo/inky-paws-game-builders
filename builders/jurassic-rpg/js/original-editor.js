      function handleFileUpload(event) {
            const fileInput = event.target;
            const targetInputId = fileInput.dataset.target;
            const sizeLimit = parseInt(fileInput.dataset.limit);
            const targetInput = document.getElementById(targetInputId);

            const file = fileInput.files[0];
            if (!file) return;

            if (file.size > sizeLimit) {
                alert(`Файл слишком большой! Макс. размер: ${(sizeLimit / 1024 / 1024).toFixed(1)} МБ.`);
                fileInput.value = '';
                return;
            }

            const reader = new FileReader();
            reader.onload = function(e) {
                targetInput.value = e.target.result;
                debounceGenerate();
            };
            reader.onerror = () => alert('Не удалось прочитать файл.');
            reader.readAsDataURL(file);
            fileInput.value = '';
        }

        function handleHeroesUpload(event) {
            const fileInput = event.target;
            const files = fileInput.files;
            if (!files || files.length === 0) return;

            const heroesTextarea = document.getElementById('heroesImg');
            let loadedCount = 0;

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                if (file.size > 2097152) {
                    alert(`Файл ${file.name} слишком большой! Пропущен (Макс. 2 МБ).`);
                    continue;
                }

                const reader = new FileReader();
                reader.onload = function(e) {
                    if (heroesTextarea.value.trim() !== "") {
                        heroesTextarea.value += "\n";
                    }
                    heroesTextarea.value += e.target.result;
                    loadedCount++;
                    if (loadedCount === files.length) {
                        debounceGenerate();
                    }
                };
                reader.readAsDataURL(file);
            }
            fileInput.value = '';
        }

        function toggleCustomBg() { document.getElementById('customBgGroup').style.display = document.getElementById('bgType').value === 'custom' ? 'block' : 'none'; }

        const dicts = { 
            EN: { t: "JURASSIC ADVENTURE", s: "Find artifacts. Avoid predators!", st: "START GAME", w: "YOU SURVIVED!", l: "GAME OVER", r: "TRY AGAIN", ri: "CORRECT!", wr: "-1 HP", ta: "Type answer...", su: "SUBMIT", pa: "PAUSED" },
            RU: { t: "ЮРСКИЕ ПРИКЛЮЧЕНИЯ", s: "Найди артефакты. Избегай хищников!", st: "ИГРАТЬ", w: "ВЫ ПОБЕДИЛИ!", l: "ИГРА ОКОНЧЕНА", r: "ИГРАТЬ СНОВА", ri: "ВЕРНО!", wr: "-1 HP", ta: "Введите ответ...", su: "ОТВЕТИТЬ", pa: "ПАУЗА" },
            ES: { t: "AVENTURA JURÁSICA", s: "Encuentra artefactos. Evita depredadores!", st: "JUGAR", w: "¡SOBREVIVISTE!", l: "FIN DEL JUEGO", r: "REINTENTAR", ri: "¡CORRECTO!", wr: "-1 HP", ta: "Respuesta...", su: "ENVIAR", pa: "PAUSA" },
            FR: { t: "AVENTURE JURASSIQUE", s: "Trouvez tous les artefacts.", st: "JOUER", w: "VOUS AVEZ SURVÉCU!", l: "FIN DE PARTIE", r: "RÉESSAYER", ri: "CORRECT!", wr: "-1 HP", ta: "Tapez votre réponse...", su: "SOUMETTRE", pa: "PAUSE" },
            DE: { t: "JURA-ABENTEUER", s: "Finde alle Artefakte.", st: "STARTEN", w: "ÜBERLEBT!", l: "SPIEL VORBEI", r: "NOCHMAL", ri: "RICHTIG!", wr: "-1 HP", ta: "Antwort eingeben...", su: "ABSENDEN", pa: "PAUSE" },
            IT: { t: "AVVENTURA GIURASSICA", s: "Trova gli artefatti.", st: "GIOCA", w: "SEI SOPRAVVISSUTO!", l: "FINE GIOCO", r: "RIPROVA", ri: "CORRETTO!", wr: "-1 HP", ta: "Scrivi la risposta...", su: "INVIA", pa: "PAUSA" },
            PT: { t: "AVENTURA JURÁSSICA", s: "Encontre os artefatos.", st: "JOGAR", w: "VOCÊ SOBREVIVEU!", l: "FIM DE JOGO", r: "TENTAR NOVAMENTE", ri: "CORRETO!", wr: "-1 HP", ta: "Digite a resposta...", su: "ENVIAR", pa: "PAUSA" },
            TR: { t: "JURA MACERASI", s: "Eserleri bul.", st: "BAŞLA", w: "HAYATTA KALDIN!", l: "OYUN BİTTİ", r: "TEKRAR DENE", ri: "DOĞRU!", wr: "-1 HP", ta: "Cevabı yazın...", su: "GÖNDER", pa: "DURAKLATILDI" }
        };

        function getInputs() {
            return {
                l: document.getElementById('uiLang').value, 
                mL: parseInt(document.getElementById('maxLives').value) || 3, 
                eC: parseInt(document.getElementById('enemyCount').value),
                gT: document.getElementById('gameTitle').value,
                gS: document.getElementById('gameSubtitle').value,
                cS: parseInt(document.getElementById('charSize').value) || 70,
                uS: document.getElementById('useSound').checked, 
                bU: document.getElementById('bgmUrl').value.trim(), 
                bT: document.getElementById('bgType').value, 
                bI: document.getElementById('bgImg').value.trim(),
                bS: document.getElementById('bgSize').value,
                o1: document.getElementById('obs1Img').value.trim(), 
                o2: document.getElementById('obs2Img').value.trim(), 
                eI: document.getElementById('enemyImg').value.trim(),
                aI: document.getElementById('artImg').value.trim(), 
                lI: document.getElementById('lifeImg').value.trim(), 
                apI: document.getElementById('appleImg').value.trim(),
                hr: document.getElementById('heroesImg').value.split('\n').map(x=>x.trim()).filter(x=>x!==''), 
                qR: document.getElementById('qData').value, 
                aR: document.getElementById('aData').value,
                qTR: document.getElementById('qDataText').value, 
                aTR: document.getElementById('aDataText').value
            };
        }

        function saveProject() {
            const data = {
                gameTitle: document.getElementById('gameTitle').value,
                gameSubtitle: document.getElementById('gameSubtitle').value,
                uiLang: document.getElementById('uiLang').value,
                maxLives: document.getElementById('maxLives').value,
                enemyCount: document.getElementById('enemyCount').value,
                charSize: document.getElementById('charSize').value,
                bgmUrl: document.getElementById('bgmUrl').value,
                bgType: document.getElementById('bgType').value,
                bgImg: document.getElementById('bgImg').value,
                bgSize: document.getElementById('bgSize').value,
                useSound: document.getElementById('useSound').checked,
                heroesImg: document.getElementById('heroesImg').value,
                obs1Img: document.getElementById('obs1Img').value,
                obs2Img: document.getElementById('obs2Img').value,
                enemyImg: document.getElementById('enemyImg').value,
                artImg: document.getElementById('artImg').value,
                appleImg: document.getElementById('appleImg').value,
                lifeImg: document.getElementById('lifeImg').value,
                qData: document.getElementById('qData').value,
                aData: document.getElementById('aData').value,
                qDataText: document.getElementById('qDataText').value,
                aDataText: document.getElementById('aDataText').value
            };
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (data.gameTitle.trim() || 'jurassic_rpg') + '_project.json';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }

        function loadProject(event) {
            const file = event.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = JSON.parse(e.target.result);
                    if (data.gameTitle !== undefined) document.getElementById('gameTitle').value = data.gameTitle;
                    if (data.gameSubtitle !== undefined) document.getElementById('gameSubtitle').value = data.gameSubtitle;
                    if (data.uiLang !== undefined) document.getElementById('uiLang').value = data.uiLang;
                    if (data.maxLives !== undefined) document.getElementById('maxLives').value = data.maxLives;
                    if (data.enemyCount !== undefined) document.getElementById('enemyCount').value = data.enemyCount;
                    if (data.charSize !== undefined) document.getElementById('charSize').value = data.charSize;
                    if (data.bgmUrl !== undefined) document.getElementById('bgmUrl').value = data.bgmUrl;
                    if (data.bgType !== undefined) {
                        document.getElementById('bgType').value = data.bgType;
                        toggleCustomBg();
                    }
                    if (data.bgImg !== undefined) document.getElementById('bgImg').value = data.bgImg;
                    if (data.bgSize !== undefined) document.getElementById('bgSize').value = data.bgSize;
                    if (data.useSound !== undefined) document.getElementById('useSound').checked = data.useSound;
                    if (data.heroesImg !== undefined) document.getElementById('heroesImg').value = data.heroesImg;
                    if (data.obs1Img !== undefined) document.getElementById('obs1Img').value = data.obs1Img;
                    if (data.obs2Img !== undefined) document.getElementById('obs2Img').value = data.obs2Img;
                    if (data.enemyImg !== undefined) document.getElementById('enemyImg').value = data.enemyImg;
                    if (data.artImg !== undefined) document.getElementById('artImg').value = data.artImg;
                    if (data.appleImg !== undefined) document.getElementById('appleImg').value = data.appleImg;
                    if (data.lifeImg !== undefined) document.getElementById('lifeImg').value = data.lifeImg;
                    if (data.qData !== undefined) document.getElementById('qData').value = data.qData;
                    if (data.aData !== undefined) document.getElementById('aData').value = data.aData;
                    if (data.qDataText !== undefined) document.getElementById('qDataText').value = data.qDataText;
                    if (data.aDataText !== undefined) document.getElementById('aDataText').value = data.aDataText;

                    renderCards();debounceGenerate();
                    alert('Проект успешно загружен!');
                } catch (err) {
                    alert('Ошибка при чтении файла проекта: ' + err.message);
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }

        function buildQ(qc, ac, qt, at) {
            let d = [];
            let qA = qc.split('\n').map(x=>x.trim()).filter(x=>x!==''); let aA = ac.split('\n').map(x=>x.trim()).filter(x=>x!=='');
            for(let i=0; i<Math.min(qA.length, aA.length); i++) {
                let p = aA[i].split('|').map(x=>x.trim()); if(p.length < 1) continue;
                if(p.length === 1) {
                    d.push({ t: 't', q: qA[i], a: p[0] });
                } else {
                    d.push({ t: 'c', q: qA[i], o: p.map((tx, idx) => ({ t: tx, c: idx === 0 })) });
                }
            }
            let qTA = qt.split('\n').map(x=>x.trim()).filter(x=>x!==''); let aTA = at.split('\n').map(x=>x.trim()).filter(x=>x!=='');
            for(let i=0; i<Math.min(qTA.length, aTA.length); i++) d.push({ t: 't', q: qTA[i], a: aTA[i] });
            return d.length ? d : [{ t: 'c', q: "No questions!", o: [{t:"Ok", c:true}] }];
        }


let previewTimeout; function debounceGenerate(){clearTimeout(previewTimeout);previewTimeout=setTimeout(generateCode,500);}
