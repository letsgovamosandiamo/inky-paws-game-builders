
      function toggleStageInputs() {
            let count = parseInt(document.getElementById('stagesCount').value);
            for(let i=1; i<=7; i++) {
                let el = document.getElementById('group-stage' + i);
                if (i <= count) {
                    el.style.display = 'block';
                } else {
                    el.style.display = 'none';
                }
            }
        }

        function removeStage(num) {
            let currentCount = parseInt(document.getElementById('stagesCount').value);
            if (currentCount <= 1) {
                alert('Нельзя удалить последнюю ступень! Должна остаться хотя бы 1 ступень.');
                return;
            }
            for (let i = num; i < 7; i++) {
                let nextNameEl = document.getElementById('stageName' + (i + 1));
                let nextImgEl = document.getElementById('stageImg' + (i + 1));
                if (nextNameEl && nextImgEl) {
                    document.getElementById('stageName' + i).value = nextNameEl.value;
                    document.getElementById('stageImg' + i).value = nextImgEl.value;
                }
            }
            document.getElementById('stageName7').value = '';
            document.getElementById('stageImg7').value = '';

            document.getElementById('stagesCount').value = currentCount - 1;
            toggleStageInputs();
            debounceGenerate();
        }

        function handleImageUpload(event) {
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

        function getInputs() {
            let count = parseInt(document.getElementById('stagesCount').value);
            let stages = [];
            for (let i = 1; i <= count; i++) {
                stages.push({
                    name: document.getElementById('stageName' + i).value.trim() || `Ступень ${i}`,
                    img: document.getElementById('stageImg' + i).value.trim() || 'https://i.postimg.cc/sD9sWCV9/3.png'
                });
            }

            return {
                stagesCount: count,
                lang: document.getElementById('uiLang').value,
                startTitle: document.getElementById('startTitle').value,
                startTitleSize: document.getElementById('startTitleSize').value + 'px',
                startBtnText: document.getElementById('startBtnText').value,
                aFont: document.getElementById('aFont').value,
                aColor: document.getElementById('aColor').value,
                neonColor: document.getElementById('neonColor').value,
                panelGlowColor: document.getElementById('panelGlowColor').value,
                imageGlowColor: document.getElementById('imageGlowColor').value,
                evoAlertColor: document.getElementById('evoAlertColor').value,
                qSize: document.getElementById('qSize').value + 'px',
                aSize: document.getElementById('aSize').value + 'px',
                stageTitleSize: document.getElementById('stageTitleSize').value + 'px',
                imgScale: document.getElementById('imgScale').value + '%',
                dnaImg: document.getElementById('dnaImg').value,
                bgImg: document.getElementById('bgImg').value,
                heartImg: document.getElementById('heartImg').value,
                winImg: document.getElementById('winImg').value,
                loseImg: document.getElementById('loseImg').value,
                evoAlertTitle: document.getElementById('evoAlertTitle').value,
                evoAlertText: document.getElementById('evoAlertText').value,
                dnaLabelText: document.getElementById('dnaLabelText').value,
                progressLabelText: document.getElementById('progressLabelText').value,
                stages: stages,
                useSound: document.getElementById('useSound').checked,
                useDayNight: document.getElementById('useDayNight').checked,
                pulseImage: document.getElementById('pulseImage').checked,
                maxErrors: parseInt(document.getElementById('maxErrors').value) || 3,
                useTimer: document.getElementById('useTimer').checked,
                timerSeconds: parseInt(document.getElementById('timerSeconds').value) || 15,
                randomizeQuestions: document.getElementById('randomizeQuestions').checked,
                winMsg: document.getElementById('winMsg').value,
                loseMsg: document.getElementById('loseMsg').value,
                qRaw: document.getElementById('qData').value,
                aRaw: document.getElementById('aData').value
            };
        }

        function liveUpdateScale(val) {
            const iframe = document.getElementById('previewFrame');
            if (iframe && iframe.contentDocument) {
                iframe.contentDocument.documentElement.style.setProperty('--img-scale', val + '%');
            }
        }

        function buildQuizJSON(qText, aText) {
            let qArr = qText.split('\n').map(x=>x.trim()).filter(x=>x!=='');
            let aArr = aText.split('\n').map(x=>x.trim()).filter(x=>x!=='');
            let data = [];
            for(let i=0; i<Math.min(qArr.length, aArr.length); i++) {
                let question = qArr[i];
                let rawAnswerLine = aArr[i];
                let parts = rawAnswerLine.split('|').map(x=>x.trim()).filter(x=>x!=='');
                if (parts.length === 0) continue;

                let isMatch = parts.every(p => p.includes(':'));
                let isMultiple = parts.some(p => p.startsWith('+') || p.startsWith('-'));

                if (isMatch) {
                    let pairs = parts.map(p => {
                        let pairParts = p.split(':').map(x => x.trim());
                        return { left: pairParts[0], right: pairParts[1] };
                    });
                    data.push({ type: 'match', question: question, pairs: pairs });
                } else if (isMultiple) {
                    let opts = parts.map(p => {
                        let correct = p.startsWith('+');
                        let text = p.replace(/^[\+\-]/, '').trim();
                        return { text: text, correct: correct };
                    });
                    data.push({ type: 'multiple', question: question, options: opts });
                } else if (parts.length === 1) {
                    data.push({ type: 'input', question: question, answer: parts[0] });
                } else {
                    let opts = parts.map((p, idx) => ({ text: p, correct: idx === 0 }));
                    data.push({ type: 'quiz', question: question, options: opts });
                }
            }
            return data.length ? data : [{ type: 'quiz', question: "Добавьте вопросы!", options: [{text:"Ок", correct:true}] }];
        }

        function validateQuestionCount() {
            const conf = getInputs();
            const activeQs = buildQuizJSON(conf.qRaw, conf.aRaw).length;
            const reqQs = conf.stagesCount * 2;
            if (activeQs < reqQs) {
                alert("Ошибка! Недостаточно вопросов.\n\nВы выбрали " + conf.stagesCount + " ступеней эволюции. Чтобы пройти все эти ступени до конца (по 2 правильных ответа на каждую ступень), вам обязательно требуется минимум " + reqQs + " вопросов.\n\nВы ввели только " + activeQs + " вопросов. Пожалуйста, добавьте еще " + (reqQs - activeQs) + " вопросов в текстовых полях.");
                return false;
            }
            return true;
        }

        function saveProject() {
            const conf = getInputs();
            const data = {
                stagesCount: conf.stagesCount,
                uiLang: conf.lang,
                aFont: conf.aFont,
                aColor: conf.aColor,
                neonColor: conf.neonColor,
                panelGlowColor: conf.panelGlowColor,
                imageGlowColor: conf.imageGlowColor,
                evoAlertColor: conf.evoAlertColor,
                qSize: document.getElementById('qSize').value,
                aSize: document.getElementById('aSize').value,
                stageTitleSize: document.getElementById('stageTitleSize').value,
                imgScale: document.getElementById('imgScale').value,
                useSound: conf.useSound,
                useDayNight: conf.useDayNight,
                pulseImage: conf.pulseImage,
                startTitle: conf.startTitle,
                startTitleSize: document.getElementById('startTitleSize').value,
                startBtnText: conf.startBtnText,
                evoAlertTitle: conf.evoAlertTitle,
                evoAlertText: conf.evoAlertText,
                dnaLabelText: conf.dnaLabelText,
                progressLabelText: conf.progressLabelText,
                dnaImg: conf.dnaImg,
                bgImg: conf.bgImg,
                heartImg: conf.heartImg,
                winImg: conf.winImg,
                loseImg: conf.loseImg,
                maxErrors: conf.maxErrors,
                useTimer: conf.useTimer,
                timerSeconds: conf.timerSeconds,
                randomizeQuestions: conf.randomizeQuestions,
                winMsg: conf.winMsg,
                loseMsg: conf.loseMsg,
                qData: conf.qRaw,
                aData: conf.aRaw
            };
            for(let i=1; i<=7; i++) {
                let nameEl = document.getElementById('stageName' + i);
                let imgEl = document.getElementById('stageImg' + i);
                if (nameEl) data['stageName' + i] = nameEl.value;
                if (imgEl) data['stageImg' + i] = imgEl.value;
            }

            const jsonStr = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonStr], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (data.startTitle.trim().toLowerCase().replace(/[^a-z0-9]/g, '_') || 'evolution') + '_project.json';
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
                    if (data.stagesCount !== undefined) {
                        document.getElementById('stagesCount').value = data.stagesCount;
                        toggleStageInputs();
                    }
                    if (data.uiLang !== undefined) document.getElementById('uiLang').value = data.uiLang;
                    if (data.aFont !== undefined) document.getElementById('aFont').value = data.aFont;
                    if (data.aColor !== undefined) document.getElementById('aColor').value = data.aColor;
                    if (data.neonColor !== undefined) document.getElementById('neonColor').value = data.neonColor;
                    if (data.panelGlowColor !== undefined) document.getElementById('panelGlowColor').value = data.panelGlowColor;
                    if (data.imageGlowColor !== undefined) document.getElementById('imageGlowColor').value = data.imageGlowColor;
                    if (data.evoAlertColor !== undefined) document.getElementById('evoAlertColor').value = data.evoAlertColor;
                    if (data.qSize !== undefined) document.getElementById('qSize').value = data.qSize;
                    if (data.aSize !== undefined) document.getElementById('aSize').value = data.aSize;
                    if (data.stageTitleSize !== undefined) document.getElementById('stageTitleSize').value = data.stageTitleSize;
                    if (data.imgScale !== undefined) {
                        document.getElementById('imgScale').value = data.imgScale;
                        document.getElementById('imgScaleVal').innerText = data.imgScale;
                    }
                    if (data.useSound !== undefined) document.getElementById('useSound').checked = data.useSound;
                    if (data.useDayNight !== undefined) document.getElementById('useDayNight').checked = data.useDayNight;
                    if (data.pulseImage !== undefined) document.getElementById('pulseImage').checked = data.pulseImage;
                    if (data.startTitle !== undefined) document.getElementById('startTitle').value = data.startTitle;
                    if (data.startTitleSize !== undefined) document.getElementById('startTitleSize').value = data.startTitleSize;
                    if (data.startBtnText !== undefined) document.getElementById('startBtnText').value = data.startBtnText;
                    if (data.evoAlertTitle !== undefined) document.getElementById('evoAlertTitle').value = data.evoAlertTitle;
                    if (data.evoAlertText !== undefined) document.getElementById('evoAlertText').value = data.evoAlertText;
                    if (data.dnaLabelText !== undefined) document.getElementById('dnaLabelText').value = data.dnaLabelText;
                    if (data.progressLabelText !== undefined) document.getElementById('progressLabelText').value = data.progressLabelText;
                    if (data.dnaImg !== undefined) document.getElementById('dnaImg').value = data.dnaImg;
                    if (data.bgImg !== undefined) document.getElementById('bgImg').value = data.bgImg;
                    if (data.heartImg !== undefined) document.getElementById('heartImg').value = data.heartImg;
                    if (data.winImg !== undefined) document.getElementById('winImg').value = data.winImg;
                    if (data.loseImg !== undefined) document.getElementById('loseImg').value = data.loseImg;
                    if (data.maxErrors !== undefined) document.getElementById('maxErrors').value = data.maxErrors;
                    if (data.useTimer !== undefined) document.getElementById('useTimer').checked = data.useTimer;
                    if (data.timerSeconds !== undefined) document.getElementById('timerSeconds').value = data.timerSeconds;
                    if (data.randomizeQuestions !== undefined) document.getElementById('randomizeQuestions').checked = data.randomizeQuestions;
                    if (data.winMsg !== undefined) document.getElementById('winMsg').value = data.winMsg;
                    if (data.loseMsg !== undefined) document.getElementById('loseMsg').value = data.loseMsg;
                    if (data.qData !== undefined) document.getElementById('qData').value = data.qData;
                    if (data.aData !== undefined) document.getElementById('aData').value = data.aData;

                    for(let i=1; i<=7; i++) {
                        if (data['stageName' + i] !== undefined) document.getElementById('stageName' + i).value = data['stageName' + i];
                        if (data['stageImg' + i] !== undefined) document.getElementById('stageImg' + i).value = data['stageImg' + i];
                    }

                    debounceGenerate();
                    renderCards(); document.getElementById('validation').textContent='Project loaded.';
                } catch (err) {
                    alert('Ошибка при чтении файла проекта: ' + err.message);
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }


let previewTimeout;
function debounceGenerate(){clearTimeout(previewTimeout);previewTimeout=setTimeout(generateCode,300);}
