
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

        const fontOptions = `
            <option value="'Montserrat', sans-serif">Montserrat (Базовый)</option>
            <option value="'Russo One', sans-serif" selected>Russo One (Мощный)</option>
            <option value="'Creepster', system-ui">Creepster (Хоррор)</option>
            <option value="'Caveat', cursive">Caveat (Рукописный)</option>
            <option value="'Amatic SC', cursive">Amatic SC (Тонкий хоррор)</option>
            <option value="'Neucha', cursive">Neucha (Мягкий маркер)</option>
            <option value="'Comic Neue', cursive">Comic Neue (Комикс)</option>
            <option value="'Playfair Display', serif">Playfair (Элегантный)</option>
            <option value="'Oswald', sans-serif">Oswald (Узкий)</option>
            <option value="'Lobster', cursive">Lobster (Ретро)</option>
            <option value="'Pacifico', cursive">Pacifico (Кисть)</option>
            <option value="'Comfortaa', sans-serif">Comfortaa (Округлый)</option>
            <option value="'Bebas Neue', sans-serif">Bebas Neue (Плакатный)</option>
            <option value="'Righteous', cursive">Righteous (Футуристичный)</option>
            <option value="'Permanent Marker', cursive">Permanent Marker (Маркер)</option>
            <option value="'Cinzel', serif">Cinzel (Кино/Эпик)</option>
            <option value="'Press Start 2P', system-ui">Press Start 2P (Пиксельный 8-bit)</option>
            <option value="'Anton', sans-serif">Anton (Жирный гротеск)</option>
            <option value="'Dancing Script', cursive">Dancing Script (Каллиграфия)</option>
            <option value="'Josefin Sans', sans-serif">Josefin Sans (Геометрический)</option>
        `;
        document.querySelectorAll('.font-selector').forEach(select => select.innerHTML = fontOptions);
        document.getElementById('qFontFamily').value = "'Montserrat', sans-serif"; 

        let exitX = 9, exitY = 5;

        function renderMiniGrid() {
            const mg = document.getElementById('miniGridUI');
            mg.innerHTML = '';
            for(let y=0; y<6; y++) { 
                for(let x=0; x<10; x++) { 
                    let cell = document.createElement('div');
                    cell.className = 'm-cell';
                    if(x===0 && y===0) { cell.classList.add('start'); cell.innerText = 'S'; } 
                    else if (x===exitX && y===exitY) { cell.classList.add('exit'); cell.innerText = '🚪'; } 
                    else { cell.onclick = () => { exitX = x; exitY = y; renderMiniGrid(); debounceGenerate(); }; }
                    mg.appendChild(cell);
                }
            }
        }
        renderMiniGrid();

        function saveProject() {
            const projectData = {
                gameTitle: document.getElementById('gameTitle').value,
                titleFontFamily: document.getElementById('titleFontFamily').value,
                startText: document.getElementById('startText').value,
                startColor: document.getElementById('startColor').value,
                uiLang: document.getElementById('uiLang').value,
                qFontFamily: document.getElementById('qFontFamily').value,
                playerImg: document.getElementById('playerImg').value,
                bgUrl: document.getElementById('bgUrl').value,
                maxLives: document.getElementById('maxLives').value,
                lifeImg: document.getElementById('lifeImg').value,
                monsterImg: document.getElementById('monsterImg').value,
                monsterSound: document.getElementById('monsterSound').value,
                timerSec: document.getElementById('timerSec').value,
                qList: document.getElementById('qList').value,
                aList: document.getElementById('aList').value,
                winText: document.getElementById('winText').value,
                winBg: document.getElementById('winBg').value,
                loseText: document.getElementById('loseText').value,
                loseBg: document.getElementById('loseBg').value,
                exitX: exitX,
                exitY: exitY
            };
            const jsonStr = JSON.stringify(projectData, null, 2);
            const blob = new Blob(['\uFEFF' + jsonStr], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = (projectData.gameTitle.trim() || 'dungeon_escape') + '_project.json';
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
                    const data = JSON.parse(e.target.result.replace(/^\uFEFF/, ''));
                    if (data.gameTitle !== undefined) document.getElementById('gameTitle').value = data.gameTitle;
                    if (data.titleFontFamily !== undefined) document.getElementById('titleFontFamily').value = data.titleFontFamily;
                    if (data.startText !== undefined) document.getElementById('startText').value = data.startText;
                    if (data.startColor !== undefined) document.getElementById('startColor').value = data.startColor;
                    if (data.uiLang !== undefined) document.getElementById('uiLang').value = data.uiLang;
                    if (data.qFontFamily !== undefined) document.getElementById('qFontFamily').value = data.qFontFamily;
                    if (data.playerImg !== undefined) document.getElementById('playerImg').value = data.playerImg;
                    if (data.bgUrl !== undefined) document.getElementById('bgUrl').value = data.bgUrl;
                    if (data.maxLives !== undefined) document.getElementById('maxLives').value = data.maxLives;
                    if (data.lifeImg !== undefined) document.getElementById('lifeImg').value = data.lifeImg;
                    if (data.monsterImg !== undefined) document.getElementById('monsterImg').value = data.monsterImg;
                    if (data.monsterSound !== undefined) document.getElementById('monsterSound').value = data.monsterSound;
                    if (data.timerSec !== undefined) document.getElementById('timerSec').value = data.timerSec;
                    if (data.qList !== undefined) document.getElementById('qList').value = data.qList;
                    if (data.aList !== undefined) document.getElementById('aList').value = data.aList;
                    if (data.winText !== undefined) document.getElementById('winText').value = data.winText;
                    if (data.winBg !== undefined) document.getElementById('winBg').value = data.winBg;
                    if (data.loseText !== undefined) document.getElementById('loseText').value = data.loseText;
                    if (data.loseBg !== undefined) document.getElementById('loseBg').value = data.loseBg;
                    if (data.exitX !== undefined) exitX = data.exitX;
                    if (data.exitY !== undefined) exitY = data.exitY;

                    renderMiniGrid();
                    debounceGenerate();
                    renderCards();
                } catch (err) {
                    alert('Ошибка при чтении файла проекта: ' + err.message);
                }
            };
            reader.readAsText(file);
            event.target.value = '';
        }

        function getInputs() {
            let tasks = [];
            let qLines = document.getElementById('qList').value.split('\n');
            let aLines = document.getElementById('aList').value.split('\n');

            for(let i=0; i<qLines.length; i++) {
                let q = qLines[i].trim();
                if(!q) continue; 
                let ansString = aLines[i] ? aLines[i].trim() : "";
                if (ansString === "") {
                    tasks.push({ type: 'discuss', q: q });
                } else if (ansString.toLowerCase().startsWith('order:')) {
                    let sentence = ansString.substring(6).trim();
                    tasks.push({ type: 'order', q: q, sentence: sentence });
                } else if (ansString.includes('+')) {
                    let parts = ansString.split('|').map(s=>s.trim()).filter(s=>s);
                    let options = [];
                    parts.forEach(p => {
                        if (p.startsWith('+')) {
                            options.push({ t: p.substring(1).trim(), corr: true });
                        } else {
                            options.push({ t: p, corr: false });
                        }
                    });
                    tasks.push({ type: 'multi', q: q, options: options });
                } else if (!ansString.includes('|')) {
                    tasks.push({ type: 'fill', q: q, c: ansString });
                } else {
                    let parts = ansString.split('|').map(s=>s.trim()).filter(s=>s);
                    tasks.push({ type: 'quiz', q: q, c: parts[0], w: parts.slice(1) });
                }
            }
            if(tasks.length === 0) tasks = [{type: 'discuss', q: "No tasks configured!"}];

            return {
                lang: document.getElementById('uiLang').value,
                title: document.getElementById('gameTitle').value,
                startText: document.getElementById('startText').value || 'START',
                startColor: document.getElementById('startColor').value || '#f39c12',
                titleFont: document.getElementById('titleFontFamily').value,
                qFont: document.getElementById('qFontFamily').value,
                playerImg: document.getElementById('playerImg').value || 'https://i.postimg.cc/TwfvJZhB/fiska.png',
                monsterImg: document.getElementById('monsterImg').value || 'https://i.postimg.cc/XYTD97Dv/ghost-(2).png',
                timer: document.getElementById('timerSec').value || 15,
                monsterSound: document.getElementById('monsterSound').value || '',
                maxLives: document.getElementById('maxLives').value || 3,
                lifeImg: document.getElementById('lifeImg').value || '❤️',
                exitX: exitX, exitY: exitY, tasks: tasks,
                bgUrl: document.getElementById('bgUrl').value || 'https://i.postimg.cc/hj7TFTLk/49581d354f7fe9e4db35c30ef5f33045-d4e8a47e-5a0e-4a7d-b8ae-c0020c60d2cc.jpg',
                winText: document.getElementById('winText').value,
                winBg: document.getElementById('winBg').value,
                loseText: document.getElementById('loseText').value || 'YOU DIED',
                loseBg: document.getElementById('loseBg').value
            };
        }


let previewTimeout;
function debounceGenerate(){clearTimeout(previewTimeout);previewTimeout=setTimeout(generateCode,300);}
