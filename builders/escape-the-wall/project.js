globalThis.EscapeWallProject = (() => {
    const fields = {
  "s-wall-url": {
    "type": "image",
    "value": ""
  },
  "s-bg-url": {
    "type": "image",
    "value": ""
  },
  "s-color-theme": {
    "type": "color",
    "value": "#00e5ff"
  },
  "s-color-text": {
    "type": "color",
    "value": "#ffffff"
  },
  "s-lang": {
    "type": "select",
    "value": "MATH",
    "options": [
      "RU",
      "EN",
      "FR",
      "ES",
      "DE",
      "ZH",
      "JA",
      "KO",
      "MATH"
    ]
  },
  "s-font": {
    "type": "select",
    "value": "Montserrat",
    "options": [
      "Montserrat",
      "PT Sans",
      "Open Sans",
      "Roboto",
      "Rubik",
      "Nunito",
      "Oswald",
      "Comfortaa",
      "Yeseva One",
      "Marck Script"
    ]
  },
  "s-neon-border": {
    "type": "checkbox",
    "value": true
  },
  "s-particles": {
    "type": "checkbox",
    "value": true
  },
  "s-neon-text": {
    "type": "checkbox",
    "value": true
  },
  "s-wall-glow": {
    "type": "checkbox",
    "value": true
  },
  "s-char-happy-url": {
    "type": "image",
    "value": ""
  },
  "s-char-scared-url": {
    "type": "image",
    "value": ""
  },
  "s-anim-idle": {
    "type": "select",
    "value": "float",
    "options": [
      "float",
      "none",
      "jump",
      "shake",
      "pulse",
      "spin"
    ]
  },
  "s-anim-correct": {
    "type": "select",
    "value": "jump",
    "options": [
      "jump",
      "none",
      "float",
      "shake",
      "pulse",
      "spin"
    ]
  },
  "s-anim-wrong": {
    "type": "select",
    "value": "shake",
    "options": [
      "shake",
      "none",
      "float",
      "jump",
      "pulse",
      "spin"
    ]
  },
  "s-char-size": {
    "type": "range",
    "value": "12",
    "min": 6.0,
    "max": 30.0
  },
  "s-char-pos": {
    "type": "range",
    "value": "42",
    "min": 4.0,
    "max": 80.0
  },
  "s-char-pos-x": {
    "type": "range",
    "value": "0",
    "min": 0.0,
    "max": 100.0
  },
  "s-mistakes": { "type": "number", "value": "2", "min": 0, "max": 1000000 },
  "s-correct-steps": { "type": "number", "value": "1", "min": 1, "max": 1000000 },
  "s-incorrect-steps": { "type": "number", "value": "2", "min": 2, "max": 1000001 },
  "s-retry": { "type": "select", "value": "end", "options": ["immediate", "end"] },
  "s-timer": {
    "type": "number",
    "value": "0",
    "min": 0.0,
    "max": 3600.0
  },
  "s-txt-win": {
    "type": "text",
    "value": "YOU SURVIVED!"
  },
  "s-txt-lose": {
    "type": "text",
    "value": "ВЫ ПРОИГРАЛИ!"
  },
  "s-color-win": {
    "type": "color",
    "value": "#2ecc71"
  },
  "s-color-lose": {
    "type": "color",
    "value": "#e74c3c"
  },
  "s-txt-btn": {
    "type": "text",
    "value": "PLAY AGAIN"
  },
  "s-color-hearts": {
    "type": "color",
    "value": "#ff2d55"
  },
  "s-color-hearts-neon": {
    "type": "color",
    "value": "#ff2d55"
  },
  "s-neon-hearts": {
    "type": "checkbox",
    "value": true
  },
  "s-show-remaining-steps": { "type": "checkbox", "value": false },
  "s-show-danger-hearts": { "type": "checkbox", "value": false },
  "s-lives-size": {
    "type": "range",
    "value": "6.5",
    "min": 3.0,
    "max": 15.0
  },
  "s-lives-per-row": {
    "type": "number",
    "value": "0",
    "min": 0.0,
    "max": 3600.0
  },
  "s-lives-pos-y": {
    "type": "range",
    "value": "2.5",
    "min": 0.0,
    "max": 100.0
  },
  "s-lives-pos-x": {
    "type": "range",
    "value": "2",
    "min": 0.0,
    "max": 100.0
  },
  "s-show-start-screen": {
    "type": "checkbox",
    "value": true
  },
  "s-rules-enabled": {
    "type": "checkbox",
    "value": true
  },
  "s-rules-text": {
    "type": "textarea",
    "value": "У тебя 3 жизни. За каждый неправильный ответ стена опускается ближе к герою. Когда жизни закончатся, стена накроет героя. Выполни все задания, чтобы спасти героя."
  },
  "s-rules-scale": {
    "type": "range",
    "value": "100",
    "min": 50.0,
    "max": 200.0
  },
  "s-task-decoration": {
    "type": "checkbox",
    "value": true
  },
  "s-task-bg-color": {
    "type": "color",
    "value": "#0a0a0f"
  },
  "s-task-bg-alpha": {
    "type": "range",
    "value": "0.1",
    "min": 0.0,
    "max": 1.0
  },
  "s-task-y": {
    "type": "number",
    "value": "58",
    "min": 0.0,
    "max": 3600.0
  },
  "s-task-h": {
    "type": "number",
    "value": "40",
    "min": 0.0,
    "max": 3600.0
  },
  "s-task-font-size": {
    "type": "number",
    "value": "2.5",
    "min": 1.0,
    "max": 6.0
  },
  "s-random-order": {
    "type": "checkbox",
    "value": true
  }
};
    const rules = {
    "RU": "Каждый ответ приближает угрозу. Ошибки и истечение времени приближают её сильнее, а вопрос возвращается. Ответьте на все вопросы, пока угроза не догнала героя.",
    "EN": "Every answer brings the threat closer. Wrong answers and timeouts move it farther and return the question to the queue. Answer every question before the threat catches the hero.",
    "FR": "Chaque réponse rapproche la menace. Une erreur ou un délai dépassé la rapproche davantage, et la question revient. Réponds à tout avant que la menace ne rattrape le héros.",
    "ES": "Cada respuesta acerca la amenaza. Los errores y el tiempo agotado la acercan más, y la pregunta vuelve. Responde a todo antes de que atrape al héroe.",
    "DE": "Jede Antwort bringt die Gefahr näher. Fehler und abgelaufene Zeit lassen sie weiter vorrücken und die Frage kommt zurück. Beantworte alle Fragen, bevor sie die Figur einholt.",
    "ZH": "每次回答都会让威胁靠近。答错或超时会让它前进更多，题目会重新出现。请在主角被追上前答对所有题目。",
    "JA": "答えるたびに脅威が近づきます。間違いや時間切れではさらに近づき、その問題は再出題されます。追いつかれる前に全問正解しましょう。",
    "KO": "답할 때마다 위협이 다가옵니다. 오답이거나 시간이 끝나면 더 가까이 다가오고 그 문제가 다시 나옵니다. 주인공이 잡히기 전에 모든 문제를 맞히세요.",
    "MATH": "Каждый ответ приближает угрозу. Ошибки и истечение времени приближают её сильнее, а вопрос возвращается. Ответьте на все вопросы, пока угроза не догнала героя."
};
    const oldRules = ["You have 3 lives. Each wrong answer brings the wall closer to the hero. When your lives run out, the wall will crush the hero. Complete all the tasks to save the hero.", "У тебя 3 жизни. За каждый неправильный ответ стена опускается ближе к герою. Когда жизни закончатся, стена накроет героя. Выполни все задания, чтобы спасти героя.", "ライフは3つあります。間違えるたびに壁が主人公に近づきます。ライフがなくなると壁が主人公を押しつぶします。すべての問題をクリアして主人公を助けよう！", "생명은 3개입니다. 오답을 낼 때마다 벽이 주인공에게 가까워집니다. 생명이 다하면 벽이 주인공을 덮칩니다. 모든 문제를 풀어 주인공을 구하세요!", "Du hast 3 Leben. Jede falsche Antwort bringt die Wand näher zum Helden. Wenn deine Leben aufgebraucht sind, zerdrückt die Wand den Helden. Löse alle Aufgaben, um den Helden zu retten.", "你有3条命。每答错一次，墙就会离主角更近。生命耗尽时，墙将压向主角。完成所有任务，拯救主角吧！", "Tu as 3 vies. Chaque mauvaise réponse rapproche le mur du héros. Quand tes vies seront épuisées, le mur écrasera le héros. Termine toutes les tâches pour sauver le héros.", "Tienes 3 vidas. Cada respuesta incorrecta acerca el muro al héroe. Cuando se acaben tus vidas, el muro aplastará al héroe. Completa todas las tareas para salvar al héroe."];
    const types = ['choice', 'multichoice', 'truefalse', 'input', 'order', 'free'];
    const string = value => typeof value === 'string' ? value : '';
    const scriptValue = value => JSON.stringify(value).replace(/</g, '\\u003c');
    const htmlText = value => value.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
    const cssURL = url => JSON.stringify(url).replace(/</g, '%3C');
    function image(value) {
        if (/^data:image\/(?:webp|png|jpeg|gif);base64,[A-Za-z0-9+/]+={0,2}$/i.test(value)) return value;
        try {
            const url = new URL(value);
            if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) return url.href;
        } catch {}
        return '';
    }
    function read(state) {
        if (!state || !Array.isArray(state.tasks) || !state.settings || typeof state.settings !== 'object' || Array.isArray(state.settings)) {
            throw new Error('Invalid Escape the Wall project.');
        }
        const presets = globalThis.escapeWallThemes;
        const theme = state.theme === 'custom' || Object.hasOwn(presets, state.theme) ? state.theme : 'mountains';
        const settings = {};
        for (const [id, field] of Object.entries(fields)) {
            const value = state.settings[id];
            const text = string(value ?? field.value);
            let clean = text;
            if (field.type === 'checkbox') clean = typeof value === 'boolean' ? value : field.value;
            else if (field.type === 'select') clean = field.options.includes(text) ? text : field.value;
            else if (field.type === 'color') clean = /^#[a-f0-9]{6}$/i.test(text) ? text : field.value;
            else if (field.type === 'image') clean = image(text);
            else if (field.type === 'range' || field.type === 'number') {
                const number = Number(value ?? field.value);
                clean = String(Math.min(field.max, Math.max(field.min, Number.isFinite(number) ? (field.type === 'number' ? Math.trunc(number) : number) : Number(field.value))));
            }
            settings[id] = clean;
        }
        // Old exports saved the former 50% default even when it had never been set.
        if (!(state.version >= 2) && settings['s-char-pos-x'] === '50') settings['s-char-pos-x'] = fields['s-char-pos-x'].value;
        settings['s-incorrect-steps'] = String(Math.max(Number(settings['s-incorrect-steps']), Number(settings['s-correct-steps']) + 1));
        const lang = settings['s-lang'];
        if (!Object.hasOwn(state.settings, 's-rules-text') || oldRules.includes(settings['s-rules-text'])) {
            settings['s-rules-text'] = rules[lang];
        }
        const art = presets[theme];
        if (art && !Object.hasOwn(state.settings, 's-color-theme')) settings['s-color-theme'] = art.color;
        Object.assign(settings, {
            's-bg-internal': art?.bg || '', 's-wall-internal': art?.wall || '', 's-hero-happy-internal': art?.heroHappy || '',
            's-hero-scared-internal': art?.heroScared || '', 's-hero-aspect-internal': art?.heroAspect || 0.82
        });
        const tasks = state.tasks.map((task, index) => ({
            id: index + 1, type: types.includes(task?.type) ? task.type : 'choice', typeRaw: string(task?.typeRaw),
            q: string(task?.q), correct: string(task?.correct), wrongs: string(task?.wrongs), words: string(task?.words)
        }));
        return { version:2, theme, tasks, settings };
    }
    function roundSetup({ tasks, settings }) {
        const split = value => value.split('|').map(part => part.trim()).filter(Boolean);
        const playable = [];
        for (const task of tasks) {
            const { type, q, correct, wrongs, words } = task;
            if (!q.trim()) continue;
            const answers = split(correct);
            const wrongOptions = split(wrongs);
            const order = split(words || correct);
            const question = { type, q };
            if (type === 'free') playable.push(question);
            else if (type === 'truefalse' && ['true', 'false'].includes(correct)) playable.push({ ...question, correct: correct === 'true' });
            else if (type === 'order' && order.length) playable.push({ ...question, words: order, correct: order.join(' ') });
            else if (type === 'choice' && correct.trim()) playable.push({ ...question, correct: correct.trim(), wrongs: wrongOptions });
            else if (type === 'multichoice' && answers.length) playable.push({ ...question, corrects: answers, wrongs: wrongOptions });
            else if (type === 'input' && answers.length) playable.push({ ...question, correct });
        }
        const correctSteps = Number(settings['s-correct-steps']);
        const incorrectSteps = Number(settings['s-incorrect-steps']);
        return {
            playable, correctSteps, incorrectSteps, retry: settings['s-retry'],
            distance: playable.length * correctSteps + Number(settings['s-mistakes']) * incorrectSteps + 1
        };
    }

    // Embedded unchanged in the playable HTML.
    function createRound(setup, randomOrder = false) {
        const queue = [...setup.playable];
        if (randomOrder) {
            for (let index = queue.length - 1; index > 0; index--) {
                const other = Math.floor(Math.random() * (index + 1));
                [queue[index], queue[other]] = [queue[other], queue[index]];
            }
        }
        const total = queue.length;
        let used = 0;
        let completed = 0;
        let outcome = total ? '' : 'win';
        return {
            get current() { return queue[0]; },
            get remaining() { return Math.max(0, setup.distance - used); },
            get progress() { return total ? completed / total : 0; },
            get outcome() { return outcome; },
            answer(correct) {
                if (outcome) return outcome;
                const question = queue.shift();
                if (correct) {
                    used += setup.correctSteps;
                    completed++;
                } else {
                    used += setup.incorrectSteps;
                    if (setup.retry === 'immediate') queue.unshift(question);
                    else queue.push(question);
                }
                outcome = used >= setup.distance ? 'loss' : queue.length ? '' : 'win';
                return outcome;
            }
        };
    }

    function shade(hex, percent) {
        hex = (hex || '#00e5ff').replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
        let num = parseInt(hex, 16);
        let target = percent < 0 ? 0 : 255;
        let p = Math.abs(percent);
        let R = num >> 16, G = (num >> 8) & 0x00FF, B = num & 0x0000FF;
        let nr = Math.round((target - R) * p) + R;
        let ng = Math.round((target - G) * p) + G;
        let nb = Math.round((target - B) * p) + B;
        return '#' + (0x1000000 + nr * 0x10000 + ng * 0x100 + nb).toString(16).slice(1);
    }

    function hexToRgba(hex, alpha) {
        hex = (hex || '#0a0a0f').replace('#', '');
        if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
        let r = parseInt(hex.slice(0, 2), 16),
            g = parseInt(hex.slice(2, 4), 16),
            b = parseInt(hex.slice(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function render(state, isPreview = false, previewTab = "start", previewEndState = "win") {
        const project = read(state);
        const { theme: currentTheme, settings } = project;
        const setup = roundSetup(project);
        const THEME_PRESETS = globalThis.escapeWallThemes;
        const font = settings['s-font'];
        const fontUrl = font.replace(/ /g, '+');
        const accent = settings['s-color-theme'];
        const txtColor = settings['s-color-text'];
        const isNeonBorder = settings['s-neon-border'];
        const showParticles = settings['s-particles'];
        const showWallGlow = settings['s-wall-glow'];
        const heartColor = settings['s-color-hearts'];
        const heartNeonOn = settings['s-neon-hearts'];
        const heartNeonColor = settings['s-color-hearts-neon'];
        const showRemainingSteps = settings['s-show-remaining-steps'];
        const showDangerHearts = settings['s-show-danger-hearts'];
        const livesSize = settings['s-lives-size'];
        const livesPerRow = Math.max(0, parseInt(settings['s-lives-per-row'], 10) || 0);
        const livesPosX = settings['s-lives-pos-x'];
        const livesPosY = settings['s-lives-pos-y'];

        let bgStyle = '';
        if (currentTheme === 'custom') {
            let customBgUrl = settings['s-bg-url'];
            bgStyle = customBgUrl ? `url(${cssURL(customBgUrl)}) center/cover no-repeat` : '#111';
        } else {
            bgStyle = settings['s-bg-internal'];
        }

        const wallImage = settings[currentTheme === 'custom' ? 's-wall-url' : 's-wall-internal'];

        const charSize = settings['s-char-size'];
        const charPos = settings['s-char-pos'];
        const charPosX = settings['s-char-pos-x'];

        const animIdleType = settings['s-anim-idle'];
        const animCorrectType = settings['s-anim-correct'];
        const animWrongType = settings['s-anim-wrong'];
        const ANIM_IDLE = {
            none:  { kf: 'ha-none-idle',  dur: '2s',   ease: 'ease-in-out' },
            float: { kf: 'ha-float-idle', dur: '2.6s', ease: 'ease-in-out' },
            jump:  { kf: 'ha-jump-idle',  dur: '1s',   ease: 'ease-in-out' },
            shake: { kf: 'ha-shake-idle', dur: '2s',   ease: 'ease-in-out' },
            pulse: { kf: 'ha-pulse-idle', dur: '1.4s', ease: 'ease-in-out' },
            spin:  { kf: 'ha-spin-idle',  dur: '1.8s', ease: 'ease-in-out' }
        };
        const ANIM_LOOP = {
            none:  { kf: 'ha-none-loop',  dur: '1s',    ease: 'linear' },
            float: { kf: 'ha-float-loop', dur: 'calc(2.6s - var(--danger, 0) * 2s)',     ease: 'ease-in-out' },
            jump:  { kf: 'ha-jump-loop',  dur: 'calc(1s - var(--danger, 0) * 0.6s)',      ease: 'ease-in-out' },
            shake: { kf: 'ha-shake-loop', dur: 'calc(0.55s - var(--danger, 0) * 0.4s)',   ease: 'linear' },
            pulse: { kf: 'ha-pulse-loop', dur: 'calc(1.4s - var(--danger, 0) * 0.9s)',    ease: 'ease-in-out' },
            spin:  { kf: 'ha-spin-loop',  dur: 'calc(1.8s - var(--danger, 0) * 1.2s)',    ease: 'ease-in-out' }
        };
        const ANIM_ONCE = {
            none:  { kf: 'ha-none-once',  dur: '0.3s', ease: 'ease' },
            float: { kf: 'ha-float-once', dur: '0.6s', ease: 'ease-in-out' },
            jump:  { kf: 'ha-jump-once',  dur: '0.5s', ease: 'cubic-bezier(0.34, 1.56, 0.64, 1)' },
            shake: { kf: 'ha-shake-once', dur: '0.4s', ease: 'ease-in-out' },
            pulse: { kf: 'ha-pulse-once', dur: '0.4s', ease: 'ease-in-out' },
            spin:  { kf: 'ha-spin-once',  dur: '0.5s', ease: 'ease-in-out' }
        };
        const heroIdleAnim = ANIM_IDLE[animIdleType] || ANIM_IDLE.float;
        const heroLoopAnim = ANIM_LOOP[animWrongType] || ANIM_LOOP.shake;
        const heroCorrectOnce = ANIM_ONCE[animCorrectType] || ANIM_ONCE.jump;
        const heroWrongOnce = ANIM_ONCE[animWrongType] || ANIM_ONCE.shake;

        const taskBgColor = settings['s-task-bg-color'];
        const taskBgAlpha = 1 - parseFloat(settings['s-task-bg-alpha']);
        const taskY = settings['s-task-y'];
        const taskH = settings['s-task-h'];
        const taskFontSize = settings['s-task-font-size'];
        const ansFontSize = (parseFloat(taskFontSize) * 0.7).toFixed(2);
        const neonText = settings['s-neon-text'];
        const taskBg = hexToRgba(taskBgColor, taskBgAlpha);
        const taskDecorationEnabled = settings['s-task-decoration'];
        const taskGlow = `0 0 15px ${accent}, inset 0 0 10px ${accent}`;
        const ansControlBg = hexToRgba(shade(accent, -0.72), 0.85);

        const heroLight = shade(accent, 0.35);
        const heroDark = shade(accent, -0.45);

        const charHappyUrl = settings['s-char-happy-url'].trim();
        const charScaredUrl = settings['s-char-scared-url'].trim();
        const themeHeroHappy = settings['s-hero-happy-internal'].trim();
        const themeHeroScared = settings['s-hero-scared-internal'].trim();
        const finalHappyUrl = charHappyUrl || themeHeroHappy;
        const finalScaredUrl = charScaredUrl || themeHeroScared;
        const hasCustomHeroImg = !!(finalHappyUrl || finalScaredUrl);

        const hasCustomUpload = !!(charHappyUrl || charScaredUrl);
        const baseAspect = 0.82;
        const heroAspect = (!hasCustomUpload && THEME_PRESETS[currentTheme]) ? parseFloat(settings['s-hero-aspect-internal']) || baseAspect : baseAspect;
        const heroHeightVh = (parseFloat(charSize) * 2.168).toFixed(2);
        const heroWidthVh = (parseFloat(heroHeightVh) * heroAspect).toFixed(2);

        let heroInnerHTML, heroCustomImgCSS;
        if (hasCustomHeroImg) {
            const hUrl = finalHappyUrl || finalScaredUrl;
            const sUrl = finalScaredUrl || finalHappyUrl;
            heroInnerHTML = `<div class="h-custom-img"></div>`;
            heroCustomImgCSS = `
    .h-custom-img { position: absolute; inset: 0; background: url(${cssURL(hUrl)}) center bottom / contain no-repeat; transition: 0.15s; }
    #hero.hero-scared .h-custom-img { background-image: url(${cssURL(sUrl)}); }`;
        } else {
            heroInnerHTML = `
        <div class="h-body">
            <div class="h-face">
                <div class="h-eye left"></div>
                <div class="h-eye right"></div>
                <div class="h-nose"></div>
                <div class="h-smile"></div>
            </div>
            <div class="h-accessory"></div>
        </div>`;
            heroCustomImgCSS = '';
        }
        const heroThemeClass = 'hero-theme-' + currentTheme;

        const showStartScreen = settings['s-show-start-screen'];
        const rulesEnabled = settings['s-rules-enabled'];
        const rulesTextRaw = settings['s-rules-text'];
        const rulesScale = settings['s-rules-scale'];

        const randomOrder = settings['s-random-order'];
        const timer = settings['s-timer'];
        const txtWin = settings['s-txt-win'];
        const txtLose = settings['s-txt-lose'];
const winColor = settings['s-color-win'];
const loseColor = settings['s-color-lose'];
        const txtBtn = settings['s-txt-btn'];
        const lang = settings['s-lang'];

        let txtPlay = 'ИГРАТЬ';
        if (lang === 'EN') { txtPlay = 'PLAY'; }
        else if (lang === 'ES') { txtPlay = 'JUGAR'; }
        else if (lang === 'FR') { txtPlay = 'JOUER'; }
        else if (lang === 'DE') { txtPlay = 'SPIELEN'; }
        else if (lang === 'ZH') { txtPlay = '开始'; }
        else if (lang === 'JA') { txtPlay = 'プレイ'; }
        else if (lang === 'KO') { txtPlay = '플레이'; }

        const TF_LABELS = {
            RU: ['Верно', 'Неверно'], EN: ['True', 'False'], FR: ['Vrai', 'Faux'], ES: ['Verdadero', 'Falso'],
            DE: ['Wahr', 'Falsch'], ZH: ['正确', '错误'], JA: ['正しい', '間違い'], KO: ['맞음', '틀림'], MATH: ['Верно', 'Неверно']
        };
        const tfLabels = TF_LABELS[lang] || TF_LABELS.RU;
        const txtAnswer = lang === 'EN' ? 'ANSWER' : lang === 'ES' ? 'RESPONDER' : lang === 'FR' ? 'RÉPONDRE' : lang === 'DE' ? 'ANTWORTEN' : lang === 'ZH' ? '回答' : lang === 'JA' ? '回答する' : lang === 'KO' ? '답하기' : 'ОТВЕТИТЬ';

        const RULES_TITLES = { RU: 'Правила', EN: 'Rules', FR: 'Règles', ES: 'Reglas', DE: 'Regeln', ZH: '规则', JA: 'ルール', KO: '규칙', MATH: 'Правила' };
        const RULES_START_BTN = { RU: 'Начать', EN: 'Start', FR: 'Commencer', ES: 'Empezar', DE: 'Starten', ZH: '开始', JA: 'はじめる', KO: '시작하기', MATH: 'Начать' };
        const rulesTitle = RULES_TITLES[lang] || RULES_TITLES.RU;
        const rulesStartBtn = RULES_START_BTN[lang] || RULES_START_BTN.RU;

        const txtShadow = neonText ? `0 0 10px ${accent}, 0 0 20px ${accent}` : '2px 2px 4px rgba(0,0,0,0.8)';
        const boxShadow = isNeonBorder ? `0 0 15px ${accent}, inset 0 0 10px ${accent}` : 'none';

        return `<!DOCTYPE html>
<html lang="${lang === 'MATH' ? 'ru' : lang.toLowerCase()}">
<head>
<meta charset="UTF-8">
<meta name="author" content="@kylenglish">
<title>Escape the Wall</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
<link href="https://fonts.googleapis.com/css2?family=${fontUrl}:wght@400;700;900&display=swap" rel="stylesheet">
${lang === 'MATH' ? `
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"><\/script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"><\/script>
` : ''}
<style>
    :root {
        --accent: ${accent};
        --hero: ${accent};
        --hero-l: ${heroLight};
        --hero-d: ${heroDark};
    }
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: ${bgStyle}; font-family: '${font}', sans-serif; color: ${txtColor}; overflow: hidden; user-select: none; }
    * { box-sizing: border-box; }

    @keyframes shake {
        0% { transform: translate(1px, 1px) rotate(0deg); }
        20% { transform: translate(-3px, 0px) rotate(-1deg); }
        40% { transform: translate(1px, -1px) rotate(1deg); }
        60% { transform: translate(-3px, 1px) rotate(0deg); }
        80% { transform: translate(1px, -1px) rotate(-1deg); }
        100% { transform: translate(1px, 2px) rotate(0deg); }
    }
    @keyframes hitFlash { 0% { filter: brightness(1.5) contrast(1.2); transform: translateY(-2.5%); } 60% { transform: translateY(-2.5%); } 100% { filter: brightness(1) contrast(1); transform: translateY(0); } }

    /* Character reactions deform around the feet. Only the wrapper changes position. */
    @keyframes ha-none-idle { from, to { transform: none; } }
    @keyframes ha-none-loop { from, to { transform: none; } }
    @keyframes ha-none-once { from, to { transform: none; } }

    @keyframes ha-float-idle { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.04); } }
    @keyframes ha-float-loop { 0%, 100% { transform: skewX(0); } 50% { transform: skewX(calc(var(--danger, 0) * 4deg)); } }
    @keyframes ha-float-once { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.08); } }

    @keyframes ha-jump-idle { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.08); } }
    @keyframes ha-jump-loop { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(calc(1 - var(--danger, 0) * .14)); } }
    @keyframes ha-jump-once {
        0%, 100% { transform: scaleY(1); }
        15% { transform: scaleY(.88); }
        55% { transform: scaleY(1.13); }
        80% { transform: scaleY(.93); }
    }

    @keyframes ha-shake-idle {
        0%, 100% { transform: skewX(0); }
        25% { transform: skewX(-1.5deg); }
        75% { transform: skewX(1.5deg); }
    }
    @keyframes ha-shake-loop {
        0%, 50%, 100% { transform: skewX(0); }
        25% { transform: skewX(calc(var(--danger, 0) * -6deg)); }
        75% { transform: skewX(calc(var(--danger, 0) * 6deg)); }
    }
    @keyframes ha-shake-once {
        0%, 100% { transform: skewX(0); }
        15% { transform: skewX(-8deg); }
        45% { transform: skewX(8deg); }
        70% { transform: skewX(-3deg); }
    }

    @keyframes ha-pulse-idle { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.05); } }
    @keyframes ha-pulse-loop { 0%, 100% { transform: scale(1); } 50% { transform: scale(calc(1 + var(--danger, 0) * .18)); } }
    @keyframes ha-pulse-once { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.22); } }

    @keyframes ha-spin-idle { 0%, 100% { transform: skewX(0); } 50% { transform: skewX(8deg); } }
    @keyframes ha-spin-loop { 0%, 100% { transform: skewX(0); } 50% { transform: skewX(calc(var(--danger, 0) * 20deg)); } }
    @keyframes ha-spin-once { 0%, 100% { transform: skewX(0); } 50% { transform: skewX(16deg); } }

    @keyframes floatUp { 0% { transform: translateY(0) scale(1); opacity: .9; } 100% { transform: translateY(-160px) scale(.3); opacity: 0; } }
    @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 96% { transform: scaleY(0.1); } }

    .screen-shake { animation: shake 0.4s ease-in-out; }
    .wall-hit { animation: hitFlash 0.5s ease; }

    #ui-bar { position: absolute; top: 15px; left: 15px; right: 15px; display: flex; justify-content: flex-end; z-index: 50; pointer-events: none; }
    #ui-bar-right { display: flex; align-items: center; gap: 12px; pointer-events: auto; }
    #sound-toggle-btn { width: 34px; height: 34px; border-radius: 50%; border: none; background: rgba(0,0,0,0.4); color: #fff; font-size: 17px; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; transition: 0.2s; }
    #sound-toggle-btn:hover { background: rgba(0,0,0,0.65); transform: scale(1.08); }
    #lives-box { --lives-size: ${livesSize}vh; position: absolute; left: ${livesPosX}%; top: ${livesPosY}%; z-index: 50; }
    #lives-icons { display: flex; flex-direction: column; gap: calc(var(--lives-size) * 0.22); }
    .lives-row { display: flex; gap: calc(var(--lives-size) * 0.22); }
    .life-icon { width: var(--lives-size); height: var(--lives-size); flex: none; background: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${heartColor.replace('#', '%23')}'><path d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'/></svg>"); background-size: contain; background-repeat: no-repeat; background-position: center; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.8))${heartNeonOn ? ` drop-shadow(0 0 6px ${heartNeonColor}) drop-shadow(0 0 10px ${heartNeonColor})` : ''}; transition: 0.3s; }
    .life-icon.lost { opacity: 0.3; filter: grayscale(1); transform: scale(0.8); }
    .timer { font-size: 24px; font-weight: bold; text-shadow: ${txtShadow}; display: ${timer > 0 ? 'block' : 'none'}; }

    #wall { position: absolute; left: 0; top: var(--wall-y, -100vh); width: 100%; z-index: 22; pointer-events: none; }
    #wall-image { display: block; width: 100%; height: auto; }
    .wall-fallback { height: 54vh; background:
        repeating-linear-gradient(90deg, transparent 0 46px, rgba(0,0,0,0.35) 46px 48px),
        repeating-linear-gradient(0deg, transparent 0 30px, rgba(0,0,0,0.35) 30px 32px),
        linear-gradient(160deg, #303038, #1c1c22); }
    .wall-fallback::after { content: ''; position: absolute; inset: auto 0 0; height: 4px; background: var(--accent);
        box-shadow: 0 0 12px var(--accent); display: ${showWallGlow ? 'block' : 'none'}; }
    #distance-left { display: block; font-weight: 700; text-shadow: ${txtShadow}; }
    #lives-icons + #distance-left { margin-top: .2rem; }
    body { position: relative; overflow: clip; }
    #hero-wrap.caught { opacity: .25; }
    #hero-wrap.settling #hero, #hero-wrap.settling #hero-tremble { animation: none !important; transform: none; }
    #hero-wrap.settling .h-custom-img { transition: none; }
    @media (prefers-reduced-motion: reduce) { #wall, #hero-wrap { transition-duration: 0ms !important; } }
    .wall-particles { position: absolute; left: 0; right: 0; bottom: -10px; height: 1px; display: ${showParticles ? 'block' : 'none'}; }
    .particle { position: absolute; bottom: 0; width: 6px; height: 6px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 8px 2px var(--accent); opacity: .85; animation: floatUp 4.2s linear infinite; }
    .particle:nth-child(1) { left: 12%; animation-delay: 0s; }
    .particle:nth-child(2) { left: 30%; animation-delay: 1s; }
    .particle:nth-child(3) { left: 52%; animation-delay: 2.1s; }
    .particle:nth-child(4) { left: 71%; animation-delay: 0.6s; }
    .particle:nth-child(5) { left: 88%; animation-delay: 2.8s; }

    #hero-wrap { position: absolute; bottom: ${charPos}%; left: var(--hero-x, 0px); height: min(${heroHeightVh}vh, calc(28vw / ${heroAspect})); width: min(${heroWidthVh}vh, 28vw); z-index: 5; transition: opacity 260ms ease; }
    #hero-tremble { position: relative; width: 100%; height: 100%; transform-origin: bottom center; animation: ${heroLoopAnim.kf} ${heroLoopAnim.dur} ${heroLoopAnim.ease} infinite; }
    #hero-tremble.tremble-stop { animation: none !important; transform: none !important; }
    #hero { position: relative; width: 100%; height: 100%; transform-origin: bottom center; animation: ${heroIdleAnim.kf} ${heroIdleAnim.dur} ${heroIdleAnim.ease} infinite; }

    .h-body { position: absolute; inset: 10% 0 18% 0; border-radius: 46% 46% 40% 40% / 56% 56% 34% 34%; background: linear-gradient(150deg, var(--hero-l), var(--hero)); box-shadow: inset -12% -12% 22% rgba(0,0,0,.3), inset 8% 8% 12% rgba(255,255,255,.25); }
    .h-face { position: absolute; top: 25%; left: 50%; transform: translateX(-50%); width: 60%; height: 50%; }
    .h-eye { position: absolute; top: 10%; width: 28%; aspect-ratio: 1; background: #fff; border-radius: 50%; animation: blink 4.5s infinite; }
    .h-eye.left { left: 8%; }
    .h-eye.right { right: 8%; }
    .h-eye::after { content: ''; position: absolute; width: 55%; height: 55%; background: #141414; border-radius: 50%; top: 22%; left: 22%; }
    .h-nose { position: absolute; top: 45%; left: 50%; transform: translateX(-50%); width: 14%; height: 12%; background: rgba(0,0,0,0.15); border-radius: 50%; }
    .h-smile { position: absolute; top: 60%; left: 50%; transform: translateX(-50%); width: 35%; height: 20%; border-bottom: 4px solid #141414; border-radius: 0 0 50% 50%; }

${heroCustomImgCSS}

    .hero-flinch { animation: ${heroWrongOnce.kf} ${heroWrongOnce.dur} ${heroWrongOnce.ease} !important; animation-fill-mode: forwards !important; }
    .hero-happy { animation: ${heroCorrectOnce.kf} ${heroCorrectOnce.dur} ${heroCorrectOnce.ease} !important; animation-fill-mode: forwards !important; }

    #task-panel { position: absolute; top: ${taskY}%; left: 0; width: 100%; height: ${taskH}%; background: ${taskDecorationEnabled ? taskBg : 'transparent'}; border-top: ${taskDecorationEnabled ? '2px solid var(--accent)' : 'none'}; padding: 1.5vw; display: flex; flex-direction: column; align-items: center; justify-content: center; z-index: 20; box-shadow: ${taskDecorationEnabled ? taskGlow + ', 0 10px 30px rgba(0,0,0,0.8)' : 'none'}; }
    #q-text { font-size: calc(${taskFontSize}vw * var(--fit-scale, 1)); font-weight: bold; text-align: center; margin: 0 0 15px 0; text-shadow: ${txtShadow}; }

    #ans-area { display: flex; flex-wrap: wrap; justify-content: center; gap: 1vw; width: 100%; max-width: 800px; }
    .btn { background: ${ansControlBg}; border: 2px solid var(--accent); color: ${txtColor}; font-family: inherit; font-size: calc(${ansFontSize}vw * var(--fit-scale, 1)); font-weight: bold; padding: 1vw 2vw; border-radius: 0.8vw; cursor: pointer; transition: 0.2s; box-shadow: ${boxShadow}; text-shadow: ${txtShadow}; }
    .btn-screen { background: rgba(0,0,0,0.6) !important; }
    .btn:hover { background: var(--accent); color: #fff; transform: translateY(-2px); }
    .btn.selected { background: var(--accent); color: #000; }

    .inp-box { display: flex; gap: 10px; width: 100%; justify-content: center; }
    .inp-box input { padding: 1vw 1.5vw; border-radius: 0.8vw; border: 2px solid var(--accent); background: ${ansControlBg}; color: ${txtColor}; font-size: calc(${ansFontSize}vw * var(--fit-scale, 1)); outline: none; font-family: inherit; text-align: center; box-shadow: ${boxShadow}; width: 60%; text-shadow: ${txtShadow}; }

    .order-drop { display: flex; flex-wrap: wrap; gap: 0.8vw; min-height: 4.5vw; border: 2px dashed var(--accent); padding: 1vw; border-radius: 0.8vw; width: 100%; justify-content: center; }
    .order-word { padding: 0.8vw 1.2vw; background: var(--accent); border-radius: 0.6vw; cursor: pointer; font-weight: bold; color: #fff; font-size: calc(${ansFontSize}vw * var(--fit-scale, 1)); text-shadow: ${txtShadow}; }

    .screen { position: absolute; inset: 0; background: rgba(0,0,0,0.9); z-index: 100; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; text-align: center; }
    .hidden { display: none !important; }
    .screen h1 { font-size: 40px; margin: 0; text-shadow: ${txtShadow}; }
</style>
</head>
<body>

${showDangerHearts || showRemainingSteps ? `<div id="lives-box">${showDangerHearts ? '<div id="lives-icons" aria-hidden="true"></div>' : ''}${showRemainingSteps ? '<output id="distance-left" aria-label="Remaining steps"></output>' : ''}</div>` : ''}

<div id="ui-bar">
    <div id="ui-bar-right">
        <div class="timer" id="timer-box">00:00</div>
        <button id="sound-toggle-btn" onclick="toggleSound()" title="Звук">🔊</button>
    </div>
</div>

<div id="wall"${wallImage ? '' : ' class="wall-fallback"'} aria-hidden="true">
    ${wallImage ? `<img id="wall-image" src="${htmlText(wallImage)}" alt="" draggable="false">` : `
    <div class="wall-particles">
        <div class="particle"></div><div class="particle"></div><div class="particle"></div><div class="particle"></div><div class="particle"></div>
    </div>`}
</div>

<div id="hero-wrap">
    <div id="hero-tremble">
        <div id="hero" class="${heroThemeClass}">${heroInnerHTML}
        </div>
    </div>
</div>

<div id="task-panel">
    <div id="q-text"></div>
    <div id="ans-area"></div>
</div>

<div id="screen-start" class="screen">
    <button class="btn btn-screen" onclick="${rulesEnabled ? 'showRules()' : 'startGame()'}" style="font-size: 24px; padding: 15px 40px;">${txtPlay}</button>
</div>
${rulesEnabled ? `
<div id="screen-rules" class="screen hidden">
    <div id="rules-box" style="position: relative; width: 45vw; max-width: 94vw; display: flex; flex-direction: column; align-items: center; gap: 1.6vw; transform: scale(${rulesScale / 100}); transform-origin: center;">
        <h1 style="font-size: 3vw; margin: 0; text-shadow: ${txtShadow};">${rulesTitle}</h1>
        <p id="rules-text" style="width: 100%; font-size: 1.7vw; line-height: 1.6; white-space: pre-line; margin: 0;"></p>
        <button class="btn btn-screen" onclick="startGame()" style="font-size: 1.9vw; padding: 1.1vw 2.8vw;">${rulesStartBtn}</button>
    </div>
</div>` : ''}
<div id="screen-end" class="screen hidden">
    <h1 id="end-title" style="white-space:pre-wrap"></h1>
    <button class="btn btn-screen" onclick="startGame()" style="font-size: 24px; padding: 15px 40px;">${htmlText(txtBtn)}</button>
</div>

<script>
    ${createRound.toString()}
    const SETUP = ${scriptValue(setup)};
    const RANDOM_ORDER = ${randomOrder};
    const LIVES_PER_ROW = ${livesPerRow};
    const TIME_LIMIT = ${timer};
    const TXT_WIN = ${scriptValue(txtWin)};
    const TXT_LOSE = ${scriptValue(txtLose)};
const WIN_COLOR = "${winColor}";
const LOSE_COLOR = "${loseColor}";
    const SHOW_START_SCREEN = ${showStartScreen};
${rulesEnabled ? `const TXT_RULES = ${scriptValue(rulesTextRaw)};
    document.getElementById('rules-text').innerText = TXT_RULES;
    function showRules() {
        document.getElementById('screen-start').classList.add('hidden');
        document.getElementById('screen-rules').classList.remove('hidden');
    }` : ''}
    const TF_LABELS = ${JSON.stringify(tfLabels)};
    const TXT_ANSWER = "${txtAnswer}";
    const SOUND_VOL = 0.6;

    let audioCtx = null;
    let soundEnabled = true;
    let gameRunning = false;

    function ensureAudio() {
        if (!audioCtx) {
            try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); }
            catch (e) { audioCtx = null; }
        }
        if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    }

    function toggleSound() {
        soundEnabled = !soundEnabled;
        const btn = document.getElementById('sound-toggle-btn');
        if (btn) btn.innerText = soundEnabled ? '🔊' : '🔇';
        if (soundEnabled) { ensureAudio(); if (gameRunning) startHeartbeat(); }
        else { stopHeartbeat(); }
    }

    function tone(freq, dur, type, vol, delay) {
        if (!soundEnabled) return;
        ensureAudio();
        if (!audioCtx) return;
        type = type || 'sine'; vol = (vol == null) ? 0.2 : vol; delay = delay || 0;
        const t0 = audioCtx.currentTime + delay;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.linearRampToValueAtTime(vol * SOUND_VOL, t0 + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(t0); osc.stop(t0 + dur + 0.03);
    }

    function playClick() { tone(880, 0.045, 'square', 0.10); }

    function playCorrect() {
        tone(523.25, 0.11, 'triangle', 0.28);
        tone(783.99, 0.16, 'triangle', 0.28, 0.09);
    }

    function playWrong() {
        tone(220, 0.22, 'sawtooth', 0.22);
        tone(164.81, 0.28, 'sawtooth', 0.20, 0.05);
    }

    function playStart() {
        tone(392.00, 0.09, 'triangle', 0.20);
        tone(523.25, 0.09, 'triangle', 0.20, 0.09);
        tone(659.25, 0.15, 'triangle', 0.24, 0.18);
    }

    function playWin() {
        [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => tone(f, 0.20, 'triangle', 0.26, i * 0.12));
    }

    function playCrash() {
        if (!soundEnabled) return;
        ensureAudio();
        if (!audioCtx) return;
        const t0 = audioCtx.currentTime;
        const bufSize = Math.floor(audioCtx.sampleRate * 0.6);
        const buffer = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;
        const ng = audioCtx.createGain();
        ng.gain.setValueAtTime(0.35 * SOUND_VOL, t0);
        ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.6);
        noise.connect(ng); ng.connect(audioCtx.destination);
        noise.start(t0);
        tone(80, 0.55, 'sawtooth', 0.30);
        tone(55, 0.65, 'sine', 0.25, 0.05);
    }

    function playTick(urgent) {
        tone(urgent ? 1250 : 900, urgent ? 0.09 : 0.06, 'square', urgent ? 0.20 : 0.11);
    }

    function startHeartbeat() {}
    function stopHeartbeat() {}

    let round = createRound(SETUP);
    let timeLeft = TIME_LIMIT, timerInt, answerTimer, isBusy = false, dashing = false;
    const heroWrap = document.getElementById('hero-wrap');
    const wall = document.getElementById('wall');
    const wallImage = document.getElementById('wall-image');
    let heroStart = Number(${charPosX});
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const movementPause = reducedMotion ? 40 : 440;
    const sprites = new Map();
    const happySprite = ${scriptValue(finalHappyUrl || finalScaredUrl)};
    const scaredSprite = ${scriptValue(finalScaredUrl || finalHappyUrl)};
    let wallProfile, sceneFrame, shownLeft = 0, shownGap = 0;

    function measureSilhouette(img) {
        const profile = { width:img.naturalWidth, height:img.naturalHeight, left:0, right:1 };
        const canvas = document.createElement('canvas');
        const scale = Math.min(1, 1024 / Math.max(profile.width, profile.height));
        const width = canvas.width = Math.max(1, Math.round(profile.width * scale));
        const height = canvas.height = Math.max(1, Math.round(profile.height * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently:true });
        try {
            ctx.drawImage(img, 0, 0, width, height);
            const pixels = ctx.getImageData(0, 0, width, height).data;
            const top = new Float32Array(width).fill(Infinity);
            const bottom = new Float32Array(width).fill(-Infinity);
            let first = width, last = -1;
            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    if (pixels[(y * width + x) * 4 + 3] <= 8) continue;
                    if (top[x] === Infinity) top[x] = y / height;
                    bottom[x] = (y + 1) / height;
                    first = Math.min(first, x);
                    last = Math.max(last, x);
                }
            }
            if (last >= first) {
                Object.assign(profile, { left:first / width, right:(last + 1) / width, top, bottom });
            }
        } catch {
            // Images without readable pixels can still use their rectangular bounds.
        }
        return profile;
    }

    function heroSilhouette(sprite, { width, height, top }) {
        if (!sprite) return {
            left:0, right:width, top:top + (happySprite ? 0 : height * .1),
            imageLeft:0, imageWidth:width, imageHeight:height
        };
        // The sprite uses background-size: contain and is centered on the bottom.
        const scale = Math.min(width / sprite.width, height / sprite.height);
        const imageWidth = sprite.width * scale, imageHeight = sprite.height * scale;
        const imageLeft = (width - imageWidth) / 2;
        return {
            left:imageLeft + imageWidth * sprite.left,
            right:imageLeft + imageWidth * sprite.right,
            top:top + height - imageHeight,
            imageLeft, imageWidth, imageHeight, profile:sprite.top
        };
    }

    function heroCourse() {
        const box = heroWrap.getBoundingClientRect();
        const happy = heroSilhouette(sprites.get(happySprite), box);
        const scared = heroSilhouette(sprites.get(scaredSprite), box);
        const hero = document.getElementById('hero').classList.contains('hero-scared') ? scared : happy;
        const travel = Math.max(0, innerWidth - Math.max(happy.right - happy.left, scared.right - scared.left));
        return { hero, travel };
    }

    function ceilingContact(hero, x) {
        const { width, height } = wall.getBoundingClientRect();
        if (!width || !height) return hero.top;
        const wallEdge = wallProfile?.bottom;
        const heroEdge = hero.profile;
        const wallStep = width / (wallEdge?.length || 1);
        const heroStep = hero.imageWidth / (heroEdge?.length || 1);
        const heroLeft = x + hero.imageLeft;
        if (!heroStep) return hero.top - height;
        let wallColumn = Math.max(0, Math.floor((x + hero.left) / wallStep));
        let heroColumn = Math.max(0, Math.floor(-heroLeft / heroStep));
        if (heroEdge) heroColumn = Math.max(heroColumn, Math.round((hero.left - hero.imageLeft) / heroStep));
        let contact = Infinity;
        while (wallColumn < (wallEdge?.length || 1) && heroColumn < (heroEdge?.length || 1)) {
            const wallEnd = (wallColumn + 1) * wallStep;
            const heroEnd = heroLeft + (heroColumn + 1) * heroStep;
            const start = Math.max(wallColumn * wallStep, heroEnd - heroStep);
            if (start < Math.min(wallEnd, heroEnd)) {
                const head = hero.top + (heroEdge ? heroEdge[heroColumn] : 0) * hero.imageHeight;
                const rock = (wallEdge ? wallEdge[wallColumn] : 1) * height;
                contact = Math.min(contact, head - rock);
            }
            if (wallEnd <= heroEnd) wallColumn++;
            if (heroEnd <= wallEnd) heroColumn++;
        }
        return Number.isFinite(contact) ? contact : hero.top - height;
    }

    function positionScene(animate = false) {
        cancelAnimationFrame(sceneFrame);
        sceneFrame = null;
        const fromLeft = shownLeft, fromGap = shownGap;
        const started = performance.now();
        function draw(now) {
            const { hero, travel } = heroCourse();
            const finish = Math.max(0, innerWidth - (hero.right - hero.left));
            const initial = travel * heroStart / 100;
            const targetLeft = dashing ? innerWidth + 2 : round.progress === 1 ? finish
                : initial + (travel - initial) * round.progress;
            const maxGap = Math.max(2, hero.top * .8);
            const targetGap = round.remaining === 0
                ? -Math.max(6, Math.min(18, hero.imageHeight * .12))
                : 2 + (maxGap - 2) * (round.remaining - 1) / Math.max(1, SETUP.distance - 1);
            const fraction = animate && !reducedMotion ? Math.min(1, (now - started) / 420) : 1;
            const ease = 1 - (1 - fraction) ** 3;
            shownLeft = fromLeft + (targetLeft - fromLeft) * ease;
            shownGap = fromGap + (targetGap - fromGap) * ease;
            // Track the ceiling at the runner's current column, including while it moves.
            const rockX = Math.min(finish, shownLeft) - hero.left;
            const wallY = ceilingContact(hero, rockX) - shownGap;
            heroWrap.style.setProperty('--hero-x', (shownLeft - hero.left) + 'px');
            wall.style.setProperty('--wall-y', wallY + 'px');
            sceneFrame = fraction < 1 ? requestAnimationFrame(draw) : null;
        }
        draw(started);
    }

    function loadSilhouette(src, onReady) {
        const img = new Image();
        // CORS is needed only for measurement. A second load without it
        // retains the image dimensions when the host disallows pixel access.
        const load = () => {
            onReady(measureSilhouette(img));
            if (!sceneFrame) positionScene();
        };
        img.onload = load;
        if (/^https?:/i.test(src)) {
            img.crossOrigin = 'anonymous';
            img.onerror = () => {
                img.onerror = null;
                img.removeAttribute('crossorigin');
                img.src = src;
            };
        }
        img.src = src;
    }
    new Set([happySprite, scaredSprite].filter(Boolean)).forEach(src => {
        loadSilhouette(src, profile => sprites.set(src, profile));
    });
    if (wallImage) {
        loadSilhouette(wallImage.getAttribute('src'), profile => { wallProfile = profile; });
        wallImage.addEventListener('load', () => { if (!sceneFrame) positionScene(); });
    }
    window.addEventListener('resize', () => positionScene());
    positionScene();

    function renderMath() {
        if (window.renderMathInElement) { renderMathInElement(document.body, { delimiters: [{ left: "$", right: "$", display: false }] }); fitTaskContent(); }
    }

    function renderMathWhenReady(retries = 40) {
        if (window.renderMathInElement) { renderMath(); }
        else if (retries > 0) { setTimeout(() => renderMathWhenReady(retries - 1), 50); }
    }

    const heartCount = Math.min(5, SETUP.distance);
    const dangerHearts = document.getElementById('lives-icons');
    const distance = document.getElementById('distance-left');
    function buildLives() {
        if (!dangerHearts) return;
        const perRow = LIVES_PER_ROW || heartCount;
        let rowsHtml = '';
        for (let i = 0; i < heartCount; i += perRow) {
            const rowCount = Math.min(perRow, heartCount - i);
            rowsHtml += '<div class="lives-row">' + Array.from({ length: rowCount }, () => '<div class="life-icon"></div>').join('') + '</div>';
        }
        dangerHearts.innerHTML = rowsHtml;
    }

    function updateState(animate = false) {
        const remainingFraction = round.remaining / SETUP.distance;
        dangerHearts?.querySelectorAll('.life-icon').forEach((el, i) => el.classList.toggle('lost', i >= Math.ceil(heartCount * remainingFraction)));
        if (distance) distance.value = round.remaining + ' / ' + SETUP.distance;
        document.body.style.setProperty('--danger', 1 - remainingFraction);
        positionScene(animate);
    }

    function updateTimer() {
        const timer = document.getElementById('timer-box');
        timer.innerText = timeLeft;
        timer.style.color = timeLeft <= 5 ? '#e74c3c' : '';
    }

    function startGame(silent) {
        clearInterval(timerInt);
        clearTimeout(answerTimer);
        ensureAudio();
        if (!silent) playStart();
        gameRunning = true;
        round = createRound(SETUP, RANDOM_ORDER);
        dashing = false;
        document.body.classList.remove('screen-shake');
        document.querySelectorAll('.screen').forEach(screen => screen.classList.add('hidden'));
        document.getElementById('hero').classList.remove('hero-scared', 'hero-happy', 'hero-flinch');
        document.getElementById('hero-tremble').classList.remove('tremble-stop');
        heroWrap.classList.remove('caught', 'settling');
        buildLives();
        updateState();
        window.scrollTo(0, 0);
        loadTask();
    }

    function loadTask() {
        const t = round.current;
        if (!t) { endGame(true); return; }
        isBusy = false;
        timeLeft = TIME_LIMIT;
        updateTimer();
        clearInterval(timerInt);
        if (TIME_LIMIT > 0) timerInt = setInterval(() => {
            if (isBusy) return;
            timeLeft--;
            updateTimer();
            playTick(timeLeft <= 5);
            if (timeLeft <= 0) checkAns(false);
        }, 1000);

        document.getElementById('q-text').innerText = t.q;
        let area = document.getElementById('ans-area'); area.innerHTML = '';

        if (t.type === 'choice') {
            let opts = [{ t: t.correct, c: true }, ...t.wrongs.map(w => ({ t: w, c: false }))].sort(() => Math.random() - 0.5);
            opts.forEach(o => {
                let b = document.createElement('button'); b.className = 'btn'; b.innerText = o.t;
                b.onclick = () => checkAns(o.c, b);
                area.appendChild(b);
            });

        } else if (t.type === 'multichoice') {
            let opts = [...t.corrects.map(o => ({ t: o, c: true })), ...t.wrongs.map(w => ({ t: w, c: false }))].sort(() => Math.random() - 0.5);
            let selected = new Set();
            let okBtn = document.createElement('button'); okBtn.className = 'btn'; okBtn.innerText = TXT_ANSWER;
            okBtn.style.marginTop = '10px';
            opts.forEach(o => {
                let b = document.createElement('button'); b.className = 'btn'; b.innerText = o.t;
                b.dataset.val = o.t; // <--- НОВАЯ СТРОКА: скрыто сохраняем оригинальный текст (включая $)
                b.onclick = () => {
                    if (isBusy) return;
                    playClick();
                    if (selected.has(b)) { selected.delete(b); b.classList.remove('selected'); }
                    else { selected.add(b); b.classList.add('selected'); }
                };
                area.appendChild(b);
            });
            okBtn.onclick = () => {
                if (isBusy) return;
                // ВНИМАНИЕ: берем оригинальный текст из dataset.val, а не из innerText
                let chosen = Array.from(selected).map(b => b.dataset.val);
                let isCor = chosen.length === t.corrects.length && chosen.every(c => t.corrects.includes(c));
                checkAns(isCor, okBtn);
            };
            area.appendChild(okBtn);

        } else if (t.type === 'truefalse') {
            [{ t: TF_LABELS[0], c: t.correct === true }, { t: TF_LABELS[1], c: t.correct === false }].forEach(o => {
                let b = document.createElement('button'); b.className = 'btn'; b.innerText = o.t;
                b.onclick = () => checkAns(o.c, b);
                area.appendChild(b);
            });
        } else if (t.type === 'free') {
            let b = document.createElement('button'); b.className = 'btn'; b.innerText = 'OK';
            b.onclick = () => checkAns(true, b);
            area.appendChild(b);
        } else if (t.type === 'input') {
            area.innerHTML = \`<div class="inp-box"><input type="text" id="t-inp" placeholder="..."><button class="btn" id="t-btn">OK</button></div>\`;
            let check = () => {
                let userVal = document.getElementById('t-inp').value.trim().toLowerCase();
                let variants = t.correct.split('|').map(s => s.trim().toLowerCase()).filter(Boolean);
                checkAns(variants.includes(userVal), document.getElementById('t-btn'));
            };
            document.getElementById('t-btn').onclick = check;
            document.getElementById('t-inp').onkeypress = (e) => { if (e.key === 'Enter') check(); };
            setTimeout(() => document.getElementById('t-inp')?.focus(), 100);

        } else if (t.type === 'order') {
            area.innerHTML = \`<div class="order-drop" id="o-drop"></div><div style="display:flex; gap:0.8vw; flex-wrap:wrap; justify-content:center; width:100%;" id="o-pool"></div>\`;
            let drop = document.getElementById('o-drop'), pool = document.getElementById('o-pool');
            [...t.words].sort(() => Math.random() - 0.5).forEach(w => {
                let b = document.createElement('div'); b.className = 'order-word'; b.innerText = w;
                b.dataset.val = w; // <--- НОВАЯ СТРОКА
                b.onclick = () => {
                    if (isBusy) return;
                    playClick();
                    (b.parentElement === pool ? drop : pool).appendChild(b);
                    if (drop.children.length === t.words.length) {
                        // ИЗМЕНЕННАЯ СТРОКА: берем dataset.val вместо innerText
                        let userStr = Array.from(drop.children).map(c => c.dataset.val).join(' ').trim().toLowerCase();
                        let correctStr = t.correct.trim().toLowerCase();
                        checkAns(userStr === correctStr);
                    }
                };
                pool.appendChild(b);
            });
        }

        renderMathWhenReady();
        fitTaskContent();
    }

    function fitTaskContent() {
        const panel = document.getElementById('task-panel');
        const qText = document.getElementById('q-text');
        const ansArea = document.getElementById('ans-area');
        if (!panel || !qText || !ansArea) return;
        const style = getComputedStyle(panel);
        const availableH = panel.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
        if (!(availableH > 0)) return;
        let scale = 1;
        panel.style.setProperty('--fit-scale', scale);
        for (let i = 0; i < 6; i++) {
            const top = qText.getBoundingClientRect().top;
            const bottom = ansArea.getBoundingClientRect().bottom;
            const contentH = bottom - top;
            if (!(contentH > 0)) break;
            let newScale = Math.max(0.8, Math.min(1.15, scale * (availableH / contentH) * 0.96));
            if (Math.abs(newScale - scale) < 0.01) { scale = newScale; break; }
            scale = newScale;
            panel.style.setProperty('--fit-scale', scale);
        }
    }

    function checkAns(correct, el = null) {
        if (isBusy || !gameRunning) return;
        isBusy = true;
        clearInterval(timerInt);
        const hero = document.getElementById('hero');
        if (el) el.style.background = correct ? '#2ecc71' : '#e74c3c';
        hero.classList.toggle('hero-happy', correct);
        hero.classList.toggle('hero-scared', !correct);
        hero.classList.toggle('hero-flinch', !correct);
        if (correct) playCorrect();
        else playWrong();
        const outcome = round.answer(correct);
        if (outcome === 'loss' || outcome === 'win') heroWrap.classList.add('settling');
        if (outcome === 'loss') hero.classList.add('hero-scared');
        updateState(true);
        answerTimer = setTimeout(() => {
            hero.classList.remove('hero-happy', 'hero-flinch');
            if (outcome === 'loss') {
                hero.classList.add('hero-scared');
                heroWrap.classList.add('caught');
                document.getElementById('hero-tremble').classList.add('tremble-stop');
                playCrash();
                answerTimer = setTimeout(() => { positionScene(); endGame(false); }, movementPause);
            } else if (outcome === 'win') {
                positionScene();
                dashing = true;
                positionScene(true);
                answerTimer = setTimeout(() => { positionScene(); endGame(true); }, movementPause);
            } else {
                loadTask();
            }
        }, movementPause);
    }

    function endGame(win) {
        clearInterval(timerInt);
        stopHeartbeat();
        gameRunning = false;
        if (win) playWin();
        document.getElementById('screen-end').classList.remove('hidden');
        document.getElementById('end-title').innerText = win ? TXT_WIN : TXT_LOSE;
        document.getElementById('end-title').style.color = win ? WIN_COLOR : LOSE_COLOR;
    }
    ${!isPreview ? `if (!SHOW_START_SCREEN) {
        if (typeof showRules === 'function') { showRules(); } else { startGame(); }
    }` : ''}
<\/script>
${isPreview ? `
<style>
    .preview-handle { position: absolute; bottom: -12px; right: -12px; width: 28px; height: 28px; cursor: se-resize; z-index: 100; }
    .preview-handle::after { content: ''; position: absolute; right: 0; bottom: 0; width: 16px; height: 16px; background: var(--accent); clip-path: polygon(100% 0, 100% 100%, 0 100%); pointer-events: none; }
    #hero-wrap.draggable:hover, #task-panel.draggable:hover, #lives-box.draggable:hover { outline: 2px dashed rgba(255, 255, 255, 0.5); cursor: move; }
    #hero-wrap.draggable { outline-offset: 5px; }
    #lives-box.draggable { outline-offset: 4px; }
</style>
<script>
    function setupDraggable(elId, type) {
        const el = document.getElementById(elId);
        if (!el) return;
        el.classList.add('draggable');

        const handle = document.createElement('div');
        handle.className = 'preview-handle';
        if (type !== 'lives' || dangerHearts) el.appendChild(handle);

        let isDragging = false, isResizing = false;
        let sx, sy, sLeft, sTop, sW, sH, sScale;

        handle.addEventListener('mousedown', e => {
            e.stopPropagation(); e.preventDefault();
            isResizing = true;
            sx = e.clientX; sy = e.clientY;
            if (type === 'rules') {
                const rect = el.getBoundingClientRect();
                sW = rect.width; sH = rect.height;
                sScale = parseFloat(window.parent.settings['s-rules-scale']) || 100;
            } else if (type === 'lives') {
                const icon = el.querySelector('.life-icon');
                const rect = (icon || el).getBoundingClientRect();
                sW = rect.width; sH = rect.height;
            } else {
                sW = el.offsetWidth; sH = el.offsetHeight;
            }
        });

        el.addEventListener('mousedown', e => {
            if(e.target.closest('button, input, select, .order-word')) return;
            e.preventDefault();
            isDragging = true;
            sx = e.clientX; sy = e.clientY;
            sLeft = el.offsetLeft; sTop = el.offsetTop;
        });

        window.addEventListener('mousemove', e => {
            if (isResizing) {
                let dx = e.clientX - sx;
                let dy = e.clientY - sy;
                if (type === 'hero') {
                    let newHpx = Math.max(20, sH + dy);
                    let heightVh = (newHpx / window.innerHeight) * 100;
                    let newCharSize = Math.max(6, Math.min(30, heightVh / 2.168));
                    let newHeightVh = newCharSize * 2.168;
                    el.style.height = newHeightVh + 'vh';
                    el.style.width = 'min(' + (newHeightVh * ${heroAspect}) + 'vh, 28vw)';
                    positionScene();
                    let w = window.parent.document.getElementById('s-char-size');
                    if(w) { w.value = newCharSize.toFixed(1); window.parent.document.getElementById('val-char-size').innerText = newCharSize.toFixed(1) + '%'; }
                } else if (type === 'task') {
                    let newH = ((sH + dy) / window.innerHeight) * 100;
                    el.style.height = newH + '%';
                    let h = window.parent.document.getElementById('s-task-h');
                    if(h) h.value = newH.toFixed(1);
                    if (typeof fitTaskContent === 'function') fitTaskContent();
                } else if (type === 'rules') {
                    let scaleX = (sW + dx) / sW;
                    let scaleY = (sH + dy) / sH;
                    let avgScale = (scaleX + scaleY) / 2;
                    let newScalePct = Math.max(50, Math.min(200, sScale * avgScale));
                    el.style.transform = 'scale(' + (newScalePct / 100) + ')';
                    let w = window.parent.document.getElementById('s-rules-scale');
                    if(w) { w.value = newScalePct.toFixed(0); window.parent.document.getElementById('val-rules-scale').innerText = Math.round(newScalePct) + '%'; }
                } else if (type === 'lives') {
                    let newHpx = Math.max(8, sH + dy);
                    let newSizeVh = Math.max(3, Math.min(15, (newHpx / window.innerHeight) * 100));
                    el.style.setProperty('--lives-size', newSizeVh + 'vh');
                    let w = window.parent.document.getElementById('s-lives-size');
                    if(w) { w.value = newSizeVh.toFixed(2); window.parent.document.getElementById('val-lives-size').innerText = newSizeVh.toFixed(1) + '%'; }
                }
            } else if (isDragging) {
                let dx = e.clientX - sx;
                let dy = e.clientY - sy;
                if (type === 'hero') {
                    const { hero, travel } = heroCourse();
                    let pBottom = ((window.innerHeight - (sTop + dy) - el.offsetHeight) / window.innerHeight) * 100;
                    heroStart = Math.max(0, Math.min(100, (sLeft + dx + hero.left) / Math.max(1, travel) * 100));
                    el.style.bottom = pBottom + '%';
                    positionScene();
                    let px = window.parent.document.getElementById('s-char-pos-x');
                    let py = window.parent.document.getElementById('s-char-pos');
                    if(px) { px.value = heroStart.toFixed(1); window.parent.document.getElementById('val-char-pos-x').innerText = heroStart.toFixed(1) + '%'; }
                    if(py) { py.value = pBottom.toFixed(1); window.parent.document.getElementById('val-char-pos').innerText = pBottom.toFixed(1) + '%'; }
                } else if (type === 'task') {
                    let pTop = ((sTop + dy) / window.innerHeight) * 100;
                    el.style.top = pTop + '%';
                    let ty = window.parent.document.getElementById('s-task-y');
                    if(ty) ty.value = pTop.toFixed(1);
                } else if (type === 'lives') {
                    let pLeft = ((sLeft + dx) / window.innerWidth) * 100;
                    let pTop = ((sTop + dy) / window.innerHeight) * 100;
                    el.style.left = pLeft + '%';
                    el.style.top = pTop + '%';
                    let px = window.parent.document.getElementById('s-lives-pos-x');
                    let py = window.parent.document.getElementById('s-lives-pos-y');
                    if(px) { px.value = pLeft.toFixed(1); window.parent.document.getElementById('val-lives-pos-x').innerText = pLeft.toFixed(1) + '%'; }
                    if(py) { py.value = pTop.toFixed(1); window.parent.document.getElementById('val-lives-pos-y').innerText = pTop.toFixed(1) + '%'; }
                }
            }
        });

        window.addEventListener('mouseup', () => { isResizing = false; isDragging = false; });
        window.addEventListener('mouseleave', () => { isResizing = false; isDragging = false; });
    }
    setupDraggable('hero-wrap', 'hero');
    setupDraggable('task-panel', 'task');
    setupDraggable('lives-box', 'lives');
    ${rulesEnabled ? `setupDraggable('rules-box', 'rules');` : ''}
    window.addEventListener('resize', () => { if (typeof fitTaskContent === 'function') fitTaskContent(); });
    try {
        const previewTab = '${previewTab}';
        if (previewTab === 'start' && !SHOW_START_SCREEN) {
            if (typeof showRules === 'function') { showRules(); } else { startGame(true); }
        } else if (previewTab === 'rules' && typeof showRules === 'function') {
            showRules();
        } else if (previewTab === 'game') {
            startGame(true);
        } else if (previewTab === 'end') {
            document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
            document.getElementById('screen-end').classList.remove('hidden');
            const isWin = ${previewEndState === 'win' ? 'true' : 'false'};
            document.getElementById('end-title').innerText = isWin ? TXT_WIN : TXT_LOSE;
            document.getElementById('end-title').style.color = isWin ? WIN_COLOR : LOSE_COLOR;
        }
    } catch (e) {}
<\/script>
` : ''}
</body>
</html>`;
    }

    return { read, render, htmlText, rules, roundSetup, createRound };
})();
