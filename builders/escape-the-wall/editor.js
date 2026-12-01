let tasks = [];
    let currentTheme = 'mountains';
    const STORAGE_KEY = 'inkyPawsEscapeWallEditorState_v1';
    let saveTimer = null;

    const FORMULA_SETS = {
        math: {
            groups: [
                { name: 'Символы и шаблоны', items: [
                    { label: 'Дробь', latex: '\\frac{}{}', preview: '\\frac{a}{b}' },
                    { label: 'Корень', latex: '\\sqrt{}' },
                    { label: 'Корень n-ой степени', latex: '\\sqrt[]{}' },
                    { label: 'Квадрат', latex: '^{2}', preview: 'x^{2}' },
                    { label: 'Степень', latex: '^{}', preview: 'x^{n}' },
                    { label: 'Индекс', latex: '_{}', preview: 'x_{i}' },
                    { label: 'Логарифм', latex: '\\log_{}{}' },
                    { label: 'Сумма', latex: '\\sum_{}^{}' },
                    { label: 'Интеграл', latex: '\\int_{}^{}' },
                    { label: 'Синус', latex: '\\sin{x}' },
                    { label: 'Косинус', latex: '\\cos{x}' },
                    { label: 'Умножение (точка)', latex: '\\cdot' },
                    { label: 'Умножение (крестик)', latex: '\\times' },
                    { label: 'Деление', latex: '\\div' },
                    { label: 'Плюс-минус', latex: '\\pm' },
                    { label: 'Не равно', latex: '\\neq' },
                    { label: 'Меньше/больше или равно', latex: '\\leq' },
                    { label: 'Больше или равно', latex: '\\geq' },
                    { label: 'Бесконечность', latex: '\\infty' },
                    { label: 'Примерно равно', latex: '\\approx' },
                    { label: 'Число Пи', latex: '\\pi' },
                    { label: 'Процент', latex: '25\\%' },
                    { label: 'Стремится к', latex: 'x \\to 5' },
                    { label: 'Круглые скобки (авто-размер)', latex: '\\left( ... \\right)' },
                    { label: 'Квадратные скобки (авто-размер)', latex: '\\left[ ... \\right]' },
                    { label: 'Модуль', latex: '\\left| x \\right|' },
                    { label: 'Угол', latex: '\\angle ABC' },
                    { label: 'Градус (угол)', latex: '90^\\circ' },
                    { label: 'Треугольник', latex: '\\triangle ABC' },
                    { label: 'Параллельность', latex: 'a \\parallel b' },
                    { label: 'Перпендикулярность', latex: 'a \\perp b' },
                    { label: 'Черта сверху (отрезок)', latex: '\\overline{AB}' }
                ]},
                { name: 'Уравнения и системы', items: [
                    { label: 'Система из двух уравнений', latex: '\\begin{cases} x + y = 5 \\\\ x - y = 1 \\end{cases}' },
                    { label: 'Система из трёх уравнений', latex: '\\begin{cases} x + y + z = 6 \\\\ 2x - y = 1 \\\\ y + z = 4 \\end{cases}' }
                ]},
                { name: 'Алгебра', items: [
                    { label: 'Квадратное уравнение', latex: 'x = \\dfrac{-b \\pm \\sqrt{b^2-4ac}}{2a}' },
                    { label: 'Дискриминант', latex: 'D = b^2 - 4ac' },
                    { label: 'Квадрат суммы', latex: '(a+b)^2 = a^2 + 2ab + b^2' },
                    { label: 'Квадрат разности', latex: '(a-b)^2 = a^2 - 2ab + b^2' },
                    { label: 'Разность квадратов', latex: 'a^2 - b^2 = (a-b)(a+b)' },
                    { label: 'Куб суммы', latex: '(a+b)^3 = a^3 + 3a^2b + 3ab^2 + b^3' },
                    { label: 'Логарифм (определение)', latex: '\\log_a b = c \\iff a^c = b' },
                    { label: 'Свойство логарифма', latex: '\\log_a(xy) = \\log_a x + \\log_a y' },
                    { label: 'Процент от числа', latex: 'x = \\dfrac{a \\cdot p}{100}' }
                ]},
                { name: 'Геометрия', items: [
                    { label: 'Теорема Пифагора', latex: 'a^2 + b^2 = c^2' },
                    { label: 'Теорема косинусов', latex: 'c^2 = a^2 + b^2 - 2ab\\cos C' },
                    { label: 'Площадь треугольника (осн./выс.)', latex: 'S = \\dfrac{1}{2} a h_a' },
                    { label: 'Площадь треугольника (по двум сторонам)', latex: 'S = \\dfrac{1}{2} ab\\sin C' },
                    { label: 'Формула Герона', latex: 'S = \\sqrt{p(p-a)(p-b)(p-c)}' },
                    { label: 'Площадь круга', latex: 'S = \\pi r^2' },
                    { label: 'Длина окружности', latex: 'C = 2\\pi r' },
                    { label: 'Объём шара', latex: 'V = \\dfrac{4}{3}\\pi r^3' },
                    { label: 'Площадь сферы', latex: 'S = 4\\pi r^2' },
                    { label: 'Объём цилиндра', latex: 'V = \\pi r^2 h' }
                ]},
                { name: 'Тригонометрия', items: [
                    { label: 'Основное тригонометрическое тождество', latex: '\\sin^2\\alpha + \\cos^2\\alpha = 1' },
                    { label: 'Тангенс', latex: '\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha}' },
                    { label: 'Синус двойного угла', latex: '\\sin 2\\alpha = 2\\sin\\alpha\\cos\\alpha' },
                    { label: 'Косинус двойного угла', latex: '\\cos 2\\alpha = \\cos^2\\alpha - \\sin^2\\alpha' }
                ]},
                { name: 'Прогрессии и производные', items: [
                    { label: 'Арифметическая прогрессия (n-й член)', latex: 'a_n = a_1 + (n-1)d' },
                    { label: 'Сумма арифм. прогрессии', latex: 'S_n = \\dfrac{(a_1+a_n)n}{2}' },
                    { label: 'Геометрическая прогрессия (n-й член)', latex: 'a_n = a_1 q^{n-1}' },
                    { label: 'Сумма геом. прогрессии', latex: 'S_n = \\dfrac{a_1(q^n-1)}{q-1}' },
                    { label: 'Производная степенной функции', latex: '(x^n)\' = nx^{n-1}' }
                ]}
            ]
        },
        physics: {
            groups: [
                { name: 'Символы и шаблоны', items: [
                    { label: 'Вектор', latex: '\\vec{v}' },
                    { label: 'Дельта (заглавная)', latex: '\\Delta' },
                    { label: 'дельта (строчная)', latex: '\\delta' },
                    { label: 'Омега (заглавная)', latex: '\\Omega' },
                    { label: 'омега (строчная)', latex: '\\omega' },
                    { label: 'Мю', latex: '\\mu' },
                    { label: 'Ро (плотность)', latex: '\\rho' },
                    { label: 'Лямбда', latex: '\\lambda' },
                    { label: 'Альфа', latex: '\\alpha' },
                    { label: 'Бета', latex: '\\beta' },
                    { label: 'Гамма', latex: '\\gamma' },
                    { label: 'Индекс', latex: '_{}', preview: 'x_{i}' },
                    { label: 'Степень', latex: '^{}', preview: 'x^{n}' },
                    { label: 'Дробь', latex: '\\dfrac{}{}', preview: '\\dfrac{a}{b}' }
                ]},
                { name: 'Кинематика', items: [
                    { label: 'Скорость', latex: 'v = \\dfrac{s}{t}' },
                    { label: 'Путь', latex: 's = v t' },
                    { label: 'Ускорение', latex: 'a = \\dfrac{v - v_0}{t}' },
                    { label: 'Путь при равноускоренном движении', latex: 's = v_0 t + \\dfrac{a t^2}{2}' }
                ]},
                { name: 'Динамика', items: [
                    { label: 'Второй закон Ньютона', latex: 'F = ma' },
                    { label: 'Сила тяжести', latex: 'F = mg' },
                    { label: 'Закон всемирного тяготения', latex: 'F = G\\dfrac{m_1 m_2}{r^2}' },
                    { label: 'Закон Гука', latex: 'F = kx' },
                    { label: 'Импульс тела', latex: 'p = mv' },
                    { label: 'Давление', latex: 'p = \\dfrac{F}{S}' }
                ]},
                { name: 'Энергия и работа', items: [
                    { label: 'Кинетическая энергия', latex: 'E_k = \\dfrac{mv^2}{2}' },
                    { label: 'Потенциальная энергия', latex: 'E_p = mgh' },
                    { label: 'Работа', latex: 'A = Fs\\cos\\alpha' },
                    { label: 'Мощность', latex: 'N = \\dfrac{A}{t}' }
                ]},
                { name: 'Электричество', items: [
                    { label: 'Закон Ома для участка цепи', latex: 'I = \\dfrac{U}{R}' },
                    { label: 'Электрическая мощность', latex: 'P = UI' },
                    { label: 'Электрическая работа (тепло)', latex: 'Q = I^2 R t' }
                ]},
                { name: 'Прочее', items: [
                    { label: 'Плотность вещества', latex: '\\rho = \\dfrac{m}{V}' },
                    { label: 'Период колебаний маятника', latex: 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}' },
                    { label: 'Уравнение состояния идеального газа', latex: 'pV = \\nu R T' }
                ]}
            ]
        },
        chemistry: {
            groups: [
                { name: 'Символы и шаблоны', items: [
                    { label: 'Стрелка реакции', latex: '\\rightarrow' },
                    { label: 'Обратимая реакция', latex: '\\rightleftharpoons' },
                    { label: 'Градус Цельсия', latex: '^\\circ\\text{C}', preview: '20^\\circ\\text{C}' },
                    { label: 'Нагрев (дельта над стрелкой)', latex: '\\xrightarrow{\\Delta}' },
                    { label: 'Выделение газа', latex: '\\uparrow' },
                    { label: 'Выпадение осадка', latex: '\\downarrow' },
                    { label: 'Индекс (число атомов)', latex: '_{}', preview: 'H_{2}O' },
                    { label: 'Степень (заряд иона)', latex: '^{}', preview: 'Na^{+}' }
                ]},
                { name: 'Количество вещества', items: [
                    { label: 'Количество вещества', latex: 'n = \\dfrac{m}{M}' },
                    { label: 'Число частиц', latex: 'N = n \\cdot N_A' },
                    { label: 'Постоянная Авогадро', latex: 'N_A = 6{,}02 \\times 10^{23}\\ моль^{-1}' },
                    { label: 'Молярный объём газа (н.у.)', latex: 'V_m = 22{,}4\\ л/моль' }
                ]},
                { name: 'Растворы', items: [
                    { label: 'Молярная концентрация', latex: 'C = \\dfrac{n}{V}' },
                    { label: 'Массовая доля вещества', latex: '\\omega = \\dfrac{m_{в-ва}}{m_{р-ра}} \\cdot 100\\%' },
                    { label: 'Водородный показатель', latex: '\\text{pH} = -\\lg[H^+]' }
                ]},
                { name: 'Газовые законы', items: [
                    { label: 'Уравнение Менделеева–Клапейрона', latex: 'pV = \\dfrac{m}{M}RT' }
                ]}
            ]
        }
    };

    let formulaCurrentSubject = 'math';
    let formulaLastActiveInput = null;
    let formulaLastCursorPos = 0;

    function isTrackableField(el) {
        if (!el || !el.tagName) return false;
        if (el.readOnly || el.disabled) return false;
        if (el.id === 'formula-search') return false;
        if (el.tagName === 'TEXTAREA') return true;
        if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search')) return true;
        return false;
    }

    function trackFormulaCursor(e) {
        const el = e.target;
        if (!isTrackableField(el)) return;
        formulaLastActiveInput = el;
        formulaLastCursorPos = (typeof el.selectionStart === 'number') ? el.selectionStart : el.value.length;
    }
    document.addEventListener('focusin', trackFormulaCursor);
    document.addEventListener('keyup', trackFormulaCursor);
    document.addEventListener('click', trackFormulaCursor);
    document.addEventListener('select', trackFormulaCursor);

    function toggleFormulaPanel(force) {
        const panel = document.getElementById('formula-panel');
        const show = force !== undefined ? force : (panel.style.display !== 'flex');
        panel.style.display = show ? 'flex' : 'none';
        if (show) renderFormulaList();
    }

    function switchFormulaTab(subject) {
        formulaCurrentSubject = subject;
        document.querySelectorAll('.fp-tab').forEach(t => t.classList.toggle('active', t.dataset.subject === subject));
        document.getElementById('formula-search').value = '';
        renderFormulaList();
    }

    function renderFormulaList() {
        const list = document.getElementById('formula-list');
        const query = document.getElementById('formula-search').value.trim().toLowerCase();
        const data = FORMULA_SETS[formulaCurrentSubject];
        list.innerHTML = '';
        let anyRendered = false;

        data.groups.forEach(group => {
            const items = group.items.filter(it =>
                !query || it.label.toLowerCase().includes(query) || it.latex.toLowerCase().includes(query)
            );
            if (items.length === 0) return;
            anyRendered = true;

            const groupTitle = document.createElement('div');
            groupTitle.className = 'fp-group-title';
            groupTitle.textContent = group.name;
            list.appendChild(groupTitle);

            items.forEach(it => {
                const card = document.createElement('div');
                card.className = 'fp-item';
                card.title = 'Нажми, чтобы вставить в поле';
                card.onmousedown = (e) => e.preventDefault(); // не забираем фокус у активного поля раньше времени
                card.onclick = () => insertFormula(it.latex);

                const katexSpan = document.createElement('div');
                katexSpan.className = 'fp-katex';
                const labelDiv = document.createElement('div');
                labelDiv.className = 'fp-label';
                labelDiv.textContent = it.label;

                card.appendChild(katexSpan);
                card.appendChild(labelDiv);
                list.appendChild(card);

                const previewLatex = it.preview || it.latex;
                try {
                    if (window.katex) {
                        katex.render(previewLatex, katexSpan, { throwOnError: false, displayMode: false });
                    } else {
                        katexSpan.textContent = '$' + previewLatex + '$';
                    }
                } catch (err) {
                    katexSpan.textContent = '$' + previewLatex + '$';
                }
            });
        });

        if (!anyRendered) {
            list.innerHTML = '<div class="fp-empty">Ничего не найдено</div>';
        }
    }

    function insertFormula(latex) {
        const text = '$' + latex + '$';
        const el = formulaLastActiveInput;

        if (el && document.body.contains(el)) {
            const start = (typeof el.selectionStart === 'number') ? el.selectionStart : formulaLastCursorPos;
            const end = (typeof el.selectionEnd === 'number') ? el.selectionEnd : start;
            const val = el.value || '';
            el.value = val.slice(0, start) + text + val.slice(end);
            const newPos = start + text.length;
            el.focus();
            try { el.setSelectionRange(newPos, newPos); } catch (err) {}
            formulaLastCursorPos = newPos;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            showFormulaToast('Формула вставлена');
        } else {
            showFormulaToast('Скопировано — вставь в нужное поле (Ctrl+V)');
        }
        copyTextSilently(text);
    }

    function copyTextSilently(text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
    }

    let formulaToastTimer = null;
    function showFormulaToast(msg) {
        let toast = document.getElementById('formula-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'formula-toast';
            toast.className = 'fp-toast';
            document.body.appendChild(toast);
        }
        const panel = document.getElementById('formula-panel');
        const rect = panel.getBoundingClientRect();
        toast.style.left = (rect.left + rect.width / 2 - 60) + 'px';
        toast.style.top = (rect.top - 34) + 'px';
        toast.textContent = msg;
        toast.classList.add('show');
        clearTimeout(formulaToastTimer);
        formulaToastTimer = setTimeout(() => toast.classList.remove('show'), 1400);
    }

    let fpDragging = false, fpDx = 0, fpDy = 0;
    function startFormulaDrag(e) {
        const panel = document.getElementById('formula-panel');
        fpDragging = true;
        const rect = panel.getBoundingClientRect();
        fpDx = e.clientX - rect.left;
        fpDy = e.clientY - rect.top;
        panel.style.right = 'auto';
        panel.style.left = rect.left + 'px';
        panel.style.top = rect.top + 'px';
        e.preventDefault();
    }
    document.addEventListener('mousemove', (e) => {
        if (!fpDragging) return;
        const panel = document.getElementById('formula-panel');
        let x = e.clientX - fpDx;
        let y = e.clientY - fpDy;
        x = Math.max(0, Math.min(window.innerWidth - panel.offsetWidth, x));
        y = Math.max(0, Math.min(window.innerHeight - panel.offsetHeight, y));
        panel.style.left = x + 'px';
        panel.style.top = y + 'px';
    });
    document.addEventListener('mouseup', () => { fpDragging = false; });

    function collectState() {
        const settings = {};
        document.querySelectorAll('#settings-panel [id^="s-"]').forEach(el => {
            settings[el.id] = el.type === 'checkbox' ? el.checked : el.value;
        });
        return { theme: currentTheme, tasks, settings };
    }

    function scheduleSave() {
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            try { localStorage.setItem(STORAGE_KEY, JSON.stringify(collectState())); }
            catch (e) { console.warn('Автосохранение не удалось', e); }
        }, 400);
    }

    function applyState(state) {
        state = globalThis.EscapeWallProject.read(state);
        Object.keys(state.settings || {}).forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el.type === 'checkbox') el.checked = state.settings[id];
            else el.value = state.settings[id];
        });
        currentTheme = state.theme || 'mountains';
        if (currentTheme !== 'custom' && !THEME_PRESETS[currentTheme]) {
            currentTheme = 'mountains';
        }
        document.querySelectorAll('.theme-card').forEach(c => {
            const onclickAttr = c.getAttribute('onclick') || '';
            c.classList.toggle('active', onclickAttr.includes(`'${currentTheme}'`));
        });
        document.getElementById('custom-wall-group').style.display = currentTheme === 'custom' ? 'flex' : 'none';
        document.getElementById('custom-bg-group').style.display = currentTheme === 'custom' ? 'flex' : 'none';
        if (THEME_PRESETS[currentTheme]) {
            document.getElementById('s-bg-internal').value = THEME_PRESETS[currentTheme].bg;
            document.getElementById('s-wall-internal').value = THEME_PRESETS[currentTheme].wall || '';
            document.getElementById('s-hero-happy-internal').value = THEME_PRESETS[currentTheme].heroHappy || '';
            document.getElementById('s-hero-scared-internal').value = THEME_PRESETS[currentTheme].heroScared || '';
            document.getElementById('s-hero-aspect-internal').value = THEME_PRESETS[currentTheme].heroAspect || 0.82;
            if (!state.settings || state.settings['s-color-theme'] === undefined) {
                document.getElementById('s-color-theme').value = THEME_PRESETS[currentTheme].color;
            }
        }
        tasks = state.tasks || [];
        renderTasks();
        updatePreview();
    }

    function restoreState() {
        let raw;
        try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) { return false; }
        if (!raw) return false;
        try {
            const state = JSON.parse(raw);
            applyState(state);
            return true;
        } catch (e) { console.warn('Восстановление не удалось', e); return false; }
    }

    const wallFiles = window.InkyBuilderFiles({});
    function downloadGameHTML() {
        wallFiles.download(buildGameHTML(false), 'text/html;charset=utf-8', 'escape-the-wall.html');
    }

    function downloadSettingsJSON(suffix = '') {
        wallFiles.download(JSON.stringify(collectState(), null, 2), 'application/json', 'escape-the-wall' + suffix + '.json');
    }

    function triggerJsonUpload() {
        document.getElementById('json-upload-input').click();
    }

    function handleJsonUpload(event) {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = function(e) {
            try {
                const state = JSON.parse(e.target.result);
                if (!state || typeof state !== 'object' || !('settings' in state) || !('tasks' in state)) {
                    throw new Error('Неверная структура файла');
                }
                applyState(state);
                scheduleSave();
            } catch (err) {
                console.warn('Не удалось загрузить JSON', err);
                openJsonErrorModal();
            }
        };
        reader.onerror = function() { openJsonErrorModal(); };
        reader.readAsText(file);
    }

    function openJsonErrorModal() { document.getElementById('json-error-modal').style.display = 'flex'; }
    function closeJsonErrorModal() { document.getElementById('json-error-modal').style.display = 'none'; }

    function openResetModal() { document.getElementById('reset-modal').style.display = 'flex'; }
    function closeResetModal() { document.getElementById('reset-modal').style.display = 'none'; }
    function confirmReset() {
        try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
        location.reload();
    }

    const THEME_PRESETS = globalThis.escapeWallThemes;

    function setTheme(theme, element) {
        if (element) {
            document.querySelectorAll('.theme-card').forEach(c => c.classList.remove('active'));
            element.classList.add('active');
        }
        currentTheme = theme;

        let customWallGroup = document.getElementById('custom-wall-group');
        let customBgGroup = document.getElementById('custom-bg-group');
        customWallGroup.style.display = theme === 'custom' ? 'flex' : 'none';
        customBgGroup.style.display = theme === 'custom' ? 'flex' : 'none';

        if (THEME_PRESETS[theme]) {
            document.getElementById('s-bg-internal').value = THEME_PRESETS[theme].bg;
            document.getElementById('s-color-theme').value = THEME_PRESETS[theme].color;
            document.getElementById('s-wall-internal').value = THEME_PRESETS[theme].wall || '';
            document.getElementById('s-hero-happy-internal').value = THEME_PRESETS[theme].heroHappy || '';
            document.getElementById('s-hero-scared-internal').value = THEME_PRESETS[theme].heroScared || '';
            document.getElementById('s-hero-aspect-internal').value = THEME_PRESETS[theme].heroAspect || 0.82;
        } else {
            document.getElementById('s-wall-internal').value = '';
            document.getElementById('s-hero-happy-internal').value = '';
            document.getElementById('s-hero-scared-internal').value = '';
            document.getElementById('s-hero-aspect-internal').value = 0.82;
        }
        updatePreview();
    }

    const IMG_PROFILES = {
        hero: { maxDim: 600, mimeType: 'image/webp', targetKB: 200 },
        scene: { maxDim: 1000, mimeType: 'image/jpeg', targetKB: 250 }
    };

    function compressImage(file, profile) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('read-failed'));
            reader.onload = (e) => {
                const img = new Image();
                img.onerror = () => reject(new Error('decode-failed'));
                img.onload = () => {
                    let w = img.naturalWidth, h = img.naturalHeight;
                    const scale = Math.min(1, profile.maxDim / Math.max(w, h));
                    w = Math.max(1, Math.round(w * scale));
                    h = Math.max(1, Math.round(h * scale));

                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    if (profile.mimeType === 'image/jpeg') {
                        ctx.fillStyle = '#000';
                        ctx.fillRect(0, 0, w, h);
                    }
                    ctx.drawImage(img, 0, 0, w, h);

                    let quality = 0.85;
                    let dataUrl = canvas.toDataURL(profile.mimeType, quality);
                    let sizeKB = Math.round(dataUrl.length * 0.75 / 1024);

                    while (sizeKB > profile.targetKB && quality > 0.35) {
                        quality -= 0.1;
                        dataUrl = canvas.toDataURL(profile.mimeType, quality);
                        sizeKB = Math.round(dataUrl.length * 0.75 / 1024);
                    }
                    resolve({ dataUrl, sizeKB });
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    async function handleFile(input, targetId, profileKey) {
        if (!(input.files && input.files[0])) return;
        const profile = IMG_PROFILES[profileKey] || IMG_PROFILES.scene;
        const infoEl = document.getElementById(targetId + '-info');
        if (infoEl) { infoEl.textContent = 'Обработка изображения...'; infoEl.style.color = '#888'; }
        try {
            const { dataUrl, sizeKB } = await compressImage(input.files[0], profile);
            document.getElementById(targetId).value = dataUrl;
            if (infoEl) {
                if (sizeKB > profile.targetKB) {
                    infoEl.textContent = `⚠️ Картинка весит ~${sizeKB} КБ. Для надёжной вставки старайтесь загружать фото весом примерно до ${profile.targetKB} КБ`;
                    infoEl.style.color = '#f0a020';
                } else {
                    infoEl.textContent = `✅ ${sizeKB} КБ`;
                    infoEl.style.color = '#2ecc71';
                }
            }
            updatePreview();
        } catch (err) {
            if (infoEl) { infoEl.textContent = 'Не удалось обработать изображение'; infoEl.style.color = '#e74c3c'; }
            console.error(err);
        }
    }

    let activeDropdownInput = null;
    let activeDropdownTaskId = null;

    function positionDropdown(dd, inputEl) {
        dd.style.display = 'block';
        dd.style.visibility = 'hidden';
        const rect = inputEl.getBoundingClientRect();
        const ddHeight = dd.offsetHeight;
        const spaceBelow = window.innerHeight - rect.bottom;
        const spaceAbove = rect.top;
        let top;
        if (spaceBelow >= ddHeight + 8 || spaceBelow >= spaceAbove) {
            top = rect.bottom + 2;
        } else {
            top = rect.top - ddHeight - 2;
        }
        top = Math.max(4, Math.min(top, window.innerHeight - ddHeight - 4));
        dd.style.left = rect.left + 'px';
        dd.style.top = top + 'px';
        dd.style.width = rect.width + 'px';
        dd.style.visibility = 'visible';
    }

    function showTypeDropdown(inputEl, taskId) {
        activeDropdownInput = inputEl;
        activeDropdownTaskId = taskId;
        positionDropdown(document.getElementById('type-dropdown'), inputEl);
    }

    function showBoolDropdown(inputEl, taskId) {
        activeDropdownInput = inputEl;
        activeDropdownTaskId = taskId;
        positionDropdown(document.getElementById('bool-dropdown'), inputEl);
    }

    function selectTypeOption(text) {
        if (activeDropdownTaskId != null) updateTaskType(activeDropdownTaskId, text);
        hideDropdowns();
    }

    function selectBoolOption(text) {
        if (activeDropdownInput) activeDropdownInput.value = text;
        if (activeDropdownTaskId != null) updateTaskCol(activeDropdownTaskId, 'correct', text);
        hideDropdowns();
    }

    function hideDropdowns() {
        document.getElementById('type-dropdown').style.display = 'none';
        document.getElementById('bool-dropdown').style.display = 'none';
    }

    function normalizeType(raw) {
        const s = (raw || '').trim().toLowerCase();
        if (!s) return null;
        const canon = ['choice', 'multichoice', 'truefalse', 'input', 'order', 'free'];
        if (canon.includes(s)) return s;
        if (s.includes('множествен')) return 'multichoice';
        if (s.includes('неверно') || s.includes('верно')) return 'truefalse';
        if (s.includes('выбор')) return 'choice';
        if (s.includes('ввод')) return 'input';
        if (s.includes('порядок')) return 'order';
        if (s.includes('свободн')) return 'free';
        return null;
    }

    function normalizeBool(raw) {
        const s = (raw || '').trim().toLowerCase();
        return s.includes('неверно') || s === 'нет' || s === 'false' || s === '0' ? 'false' : 'true';
    }

    function labelForType(type) {
        return { choice: 'Выбор ответа', multichoice: 'Множественный выбор', truefalse: 'Верно / Неверно', input: 'Ввод ответа', order: 'Порядок слов', free: 'Свободный ответ' }[type] || 'Выбор ответа';
    }

    function addTask(typeRaw = '', q = '', correct = '', wrongs = '', words = '') {
        const id = Date.now() + Math.random();
        const type = normalizeType(typeRaw) || 'choice';
        tasks.push({ id, typeRaw, type, q, correct, wrongs, words });
        renderTasks();
        updatePreview();
    }

    function removeTask(id) {
        tasks = tasks.filter(t => t.id !== id);
        renderTasks();
        updatePreview();
    }

    function clearAllTasks() {
        if (tasks.length === 0) return;
        document.getElementById('clear-tasks-modal').style.display = 'flex';
    }

    function confirmClearAllTasks() {
        tasks = [];
        renderTasks();
        updatePreview();
        document.getElementById('clear-tasks-modal').style.display = 'none';
    }

    function updateTask(id, field, value) {
        let t = tasks.find(t => t.id === id);
        if (t) { t[field] = value; updatePreview(); }
    }

    function updateTaskType(id, rawValue) {
        let t = tasks.find(t => t.id === id);
        if (!t) return;
        t.typeRaw = rawValue;
        const newType = normalizeType(rawValue) || 'input';
        if (newType !== t.type) {
            t.correct = ''; t.wrongs = ''; t.words = '';
            if (newType === 'truefalse') t.correct = 'true';
        }
        t.type = newType;
        renderTasks();
        updatePreview();
    }

    function updateTaskCol(id, col, value) {
        let t = tasks.find(t => t.id === id);
        if (!t) return;
        if (col === 'correct') {
            if (t.type === 'order') t.words = value;
            else if (t.type === 'truefalse') t.correct = normalizeBool(value);
            else t.correct = value;
        } else if (col === 'wrongs') {
            t.wrongs = value;
        }
        updatePreview();
    }

    function parsePastedGrid(text) {
        const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
        if (lines.length === 0) return [];
        const looksMarkdown = !text.includes('\t') && lines.some(l => l.includes('|'));
        const COLS_COUNT = 4;

        let rows;
        if (!looksMarkdown) {
            rows = lines.map(l => l.split('\t'));
        } else {
            rows = lines.map(l => {
                let s = l.trim();
                if (s.startsWith('|')) s = s.slice(1);
                if (s.endsWith('|')) s = s.slice(0, -1);
                return s.split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());
            });
            rows = rows.filter(r => !r.every(c => /^:?-{2,}:?$/.test(c)));
            rows = rows.map(r => {
                if (r.length <= COLS_COUNT) return r;
                const type = r[0];
                const q = r[1];
                const rest = r.slice(2);
                while (rest.length > 1 && rest[rest.length - 1] === '') rest.pop();
                const normType = normalizeType(type);
                let result;
                if (normType === 'choice') {
                    result = [type, q, rest[0], rest.slice(1).join(' | ')];
                } else if (['order', 'truefalse', 'input', 'free'].includes(normType)) {
                    result = [type, q, rest.join(' | '), ''];
                } else {
                    result = [type, q, rest.join(' | '), ''];
                }
                return result;
            });
        }

        if (rows.length && rows[0][0] && rows[0][0].toLowerCase().includes('тип')) rows = rows.slice(1);
        return rows;
    }

    function handleTablePaste(e) {
        const target = e.target;
        if (!(target && target.tagName === 'INPUT' && target.dataset && target.dataset.field)) return;
        const text = (e.clipboardData || window.clipboardData).getData('text');
        if (!text) return;
        if (!text.includes('\t') && !text.includes('\n')) return;
        e.preventDefault();

        const cols = ['type', 'q', 'correct', 'wrongs'];
        const startCol = cols.indexOf(target.dataset.field);
        const startRow = parseInt(target.dataset.rowIndex, 10);

        const rows = parsePastedGrid(text);
        rows.forEach((rowVals, i) => {
            const rowIdx = startRow + i;
            while (rowIdx >= tasks.length) {
                tasks.push({ id: Date.now() + Math.random(), typeRaw: 'Выбор ответа', type: 'choice', q: '', correct: '', wrongs: '', words: '' });
            }
            const t = tasks[rowIdx];
            const effectiveStartCol = rowVals.length >= cols.length ? 0 : startCol;
            rowVals.forEach((val, j) => {
                const field = cols[effectiveStartCol + j];
                if (!field) return;
                val = val.trim();
                if (field === 'type') { t.typeRaw = val; t.type = normalizeType(val) || 'input'; }
                else if (field === 'q') { t.q = val; }
                else if (field === 'correct') { if (t.type === 'order') t.words = val; else t.correct = val; }
                else if (field === 'wrongs') { t.wrongs = val; }
            });
        });
        tasks.forEach(t => { if (t.type === 'truefalse') t.correct = normalizeBool(t.correct); });
        renderTasks();
        updatePreview();
    }

    function updateLangDefaults() {
        const lang = document.getElementById('s-lang').value;
        const winInput = document.getElementById('s-txt-win');
        const loseInput = document.getElementById('s-txt-lose');
        const btnInput = document.getElementById('s-txt-btn');
        const rulesInput = document.getElementById('s-rules-text');

        const defaults = {
            'RU': { win: 'ВЫ ВЫЖИЛИ!', lose: 'ВЫ ПРОИГРАЛИ!', btn: 'ИГРАТЬ СНОВА', rules: 'У тебя 3 жизни. За каждый неправильный ответ стена опускается ближе к герою. Когда жизни закончатся, стена накроет героя. Выполни все задания, чтобы спасти героя.' },
            'EN': { win: 'YOU SURVIVED!', lose: 'GAME OVER', btn: 'PLAY AGAIN', rules: 'You have 3 lives. Each wrong answer brings the wall closer to the hero. When your lives run out, the wall will crush the hero. Complete all the tasks to save the hero.' },
            'FR': { win: 'VOUS AVEZ SURVÉCU !', lose: 'PERDU !', btn: 'REJOUER', rules: 'Tu as 3 vies. Chaque mauvaise réponse rapproche le mur du héros. Quand tes vies seront épuisées, le mur écrasera le héros. Termine toutes les tâches pour sauver le héros.' },
            'ES': { win: '¡HAS SOBREVIVIDO!', lose: '¡HAS PERDIDO!', btn: 'JUGAR DE NUEVO', rules: 'Tienes 3 vidas. Cada respuesta incorrecta acerca el muro al héroe. Cuando se acaben tus vidas, el muro aplastará al héroe. Completa todas las tareas para salvar al héroe.' },
            'DE': { win: 'DU HAST ÜBERLEBT!', lose: 'VERLOREN!', btn: 'NOCHMAL SPIELEN', rules: 'Du hast 3 Leben. Jede falsche Antwort bringt die Wand näher zum Helden. Wenn deine Leben aufgebraucht sind, zerdrückt die Wand den Helden. Löse alle Aufgaben, um den Helden zu retten.' },
            'ZH': { win: '你活下来了！', lose: '游戏结束!', btn: '再玩一次', rules: '你有3条命。每答错一次，墙就会离主角更近。生命耗尽时，墙将压向主角。完成所有任务，拯救主角吧！' },
            'JA': { win: '生き残った！', lose: 'ゲームオーバー', btn: 'もう一度プレイ', rules: 'ライフは3つあります。間違えるたびに壁が主人公に近づきます。ライフがなくなると壁が主人公を押しつぶします。すべての問題をクリアして主人公を助けよう！' },
            'KO': { win: '살아남았습니다!', lose: '게임 오버', btn: '다시 플레이', rules: '생명은 3개입니다. 오답을 낼 때마다 벽이 주인공에게 가까워집니다. 생명이 다하면 벽이 주인공을 덮칩니다. 모든 문제를 풀어 주인공을 구하세요!' },
            'MATH': { win: 'ВЫ ВЫЖИЛИ!', lose: 'ВЫ ПРОИГРАЛИ!', btn: 'ИГРАТЬ СНОВА', rules: 'У тебя 3 жизни. За каждый неправильный ответ стена опускается ближе к герою. Когда жизни закончатся, стена накроет героя. Выполни все задания, чтобы спасти героя.' }
        };

        if (defaults[lang]) {
            winInput.value = defaults[lang].win;
            if (loseInput) loseInput.value = defaults[lang].lose;
            btnInput.value = defaults[lang].btn;
            if (rulesInput) rulesInput.value = defaults[lang].rules;
        }
    }

    function renderTasks() {
        const escape = globalThis.EscapeWallProject.htmlText;
        const container = document.getElementById('tasks-list');
        container.innerHTML = '';
        tasks.forEach((t, index) => {
            const typeRaw = t.typeRaw !== undefined ? t.typeRaw : labelForType(t.type);
            const recognized = typeRaw.trim() === '' || normalizeType(typeRaw) !== null;

            let col3Value, col3Placeholder, col3Disabled = false;
            let col4Value = t.wrongs || '', col4Placeholder = 'через |', col4Disabled = false;

            if (t.type === 'order') { col3Value = t.words || t.correct || ''; col3Placeholder = 'слово1|слово2|слово3'; }
            else if (t.type === 'truefalse') { col3Value = t.correct === 'false' ? 'неверно' : 'верно'; col3Placeholder = 'верно / неверно'; }
            else if (t.type === 'free') { col3Value = ''; col3Placeholder = '— не нужно —'; col3Disabled = true; }
            else if (t.type === 'input') { col3Value = t.correct || ''; col3Placeholder = 'ответ|ответ2'; }
            else { col3Value = t.correct || ''; col3Placeholder = t.type === 'multichoice' ? 'через |' : 'ответ'; }

            if (t.type !== 'choice' && t.type !== 'multichoice') { col4Disabled = true; col4Placeholder = '— не нужно —'; col4Value = ''; }
            if (t.type === 'free') { col4Disabled = true; col4Placeholder = '— не нужно —'; col4Value = ''; }

            let html = `
                <div class="task-row">
                    <div class="row-num">${index + 1}</div>
                    <input type="text" data-row-index="${index}" data-field="type" class="${recognized ? '' : 'type-unrecognized'}" value="${escape(typeRaw)}" placeholder="Выбор ответа" onfocus="showTypeDropdown(this, ${t.id})" onblur="hideDropdowns()" onchange="updateTaskType(${t.id}, this.value)">
                    <input type="text" data-row-index="${index}" data-field="q" value="${escape(t.q || '')}" placeholder="Текст вопроса" oninput="updateTask(${t.id}, 'q', this.value)">
                    <input type="text" ${t.type === 'truefalse' ? `onfocus="showBoolDropdown(this, ${t.id})" onblur="hideDropdowns()"` : ''} data-row-index="${index}" data-field="correct" value="${escape(col3Value)}" placeholder="${col3Placeholder}" ${col3Disabled ? 'disabled' : ''} oninput="updateTaskCol(${t.id}, 'correct', this.value)">
                    <input type="text" data-row-index="${index}" data-field="wrongs" value="${escape(col4Value)}" placeholder="${col4Placeholder}" ${col4Disabled ? 'disabled' : ''} oninput="updateTaskCol(${t.id}, 'wrongs', this.value)">
                    <div class="row-del" onclick="removeTask(${t.id})">✕</div>
                </div>
            `;
            if (!recognized) {
                html += `<div class="task-warning">⚠ Строка ${index + 1}: тип «${escape(typeRaw)}» не распознан — используется «Ввод»</div>`;
            }
            container.insertAdjacentHTML('beforeend', html);
        });
    }

    function buildGameHTML(isPreview) {
        return globalThis.EscapeWallProject.render(collectState(), isPreview, previewTab, previewEndState);
    }

    function updatePreview() {
        const frame = document.getElementById('preview-frame');
        frame.srcdoc = buildGameHTML(true);
        scheduleSave();
    }

    let previewTab = 'start';
    let previewEndState = 'win';

    function refreshPreviewTabsUI() {
        document.querySelectorAll('.preview-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === previewTab));
        document.getElementById('preview-end-subtabs').style.display = previewTab === 'end' ? 'flex' : 'none';
        document.querySelectorAll('.preview-subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.end === previewEndState));
    }

    function setPreviewTab(tab) {
        previewTab = tab;
        refreshPreviewTabsUI();
        updatePreview();
    }

    function setPreviewEndState(state) {
        previewEndState = state;
        refreshPreviewTabsUI();
        updatePreview();
    }

    function updatePreviewRulesTabVisibility() {
        const rulesEnabled = document.getElementById('s-rules-enabled').checked;
        document.getElementById('preview-tab-rules').style.display = rulesEnabled ? '' : 'none';
        if (!rulesEnabled && previewTab === 'rules') {
            previewTab = 'game';
            refreshPreviewTabsUI();
        }
    }

    function updatePreviewStartTabVisibility() {
        const showStartScreen = document.getElementById('s-show-start-screen').checked;
        document.getElementById('preview-tab-start').style.display = showStartScreen ? '' : 'none';
        if (!showStartScreen && previewTab === 'start') {
            previewTab = document.getElementById('s-rules-enabled').checked ? 'rules' : 'game';
            refreshPreviewTabsUI();
        }
    }

    function pickPreviewTabForField(id) {
        if (!id) return null;
        if (id.startsWith('s-rules')) return 'rules';
        if (id === 's-txt-win' || id === 's-txt-lose' || id === 's-txt-btn') return 'end';
        return 'game';
    }
    document.addEventListener('DOMContentLoaded', () => {
        const panel = document.getElementById('settings-panel');
        if (!panel) return;
        const handler = e => {
            const tab = pickPreviewTabForField(e.target && e.target.id);
            if (tab && tab !== previewTab) {
                previewTab = tab;
                refreshPreviewTabsUI();
            }
        };
        panel.addEventListener('input', handler, true);
        panel.addEventListener('change', handler, true);
    });

    const PROMPT_BASE = `Сделай список вопросов для образовательной игры в виде markdown-таблицы со столбцами: Тип | Вопрос | Правильные | Неправильные.
Тип — один из: Выбор ответа / Множественный выбор / Верно / Неверно / Ввод ответа / Порядок слов / Свободный ответ.
Если правильных или неправильных ответов несколько — раздели их через |.
Для «Верно/Неверно» в «Правильные» пиши просто верно или неверно, столбец «Неправильные» оставь пустым — он не используется.
Для «Ввод ответа» столбец «Неправильные» тоже оставь пустым — он не используется.
Для «Порядок слов» в «Правильные» перечисли слова/числа в верном порядке через |, а в «Вопрос» напиши обычную короткую инструкцию (например «Расставь слова по порядку:»), не перемешанные слова. Столбец «Неправильные» для «Порядок слов» оставь пустым — он не используется.
Для «Свободный ответ» столбцы «Правильные» и «Неправильные» оставь пустыми.
Важно: пиши только то, что явно указано в этих правилах, и ничего от себя не добавляй — не оборачивай слова в кавычки, апострофы или обратные кавычки (код), не добавляй пояснений, скобок или любого другого форматирования сверх того, что описано.
Важно: это markdown-таблица, поэтому если внутри ячейки уже есть | как разделитель нескольких ответов — экранируй его как \|, чтобы не сломать столбцы таблицы.`;

    const PROMPT_LANG_NAMES = { RU: 'русском', EN: 'английском', FR: 'французском', ES: 'испанском', DE: 'немецком', ZH: 'китайском', JA: 'японском', KO: 'корейском' };

    function buildPromptText() {
        const lang = document.getElementById('s-lang').value;
        let extra = '';
        if (lang === 'MATH') {
            extra = '\nЭто вопросы по математике/физике/химии: все числа, формулы и выражения оборачивай в $...$ (LaTeX), например $x + 7 = 10$.';
        } else if (PROMPT_LANG_NAMES[lang]) {
            extra = `\nСформулируй вопросы на ${PROMPT_LANG_NAMES[lang]} языке.`;
        }
        return `${PROMPT_BASE}${extra}\nТема: [впиши тему]. Нужно [количество] вопросов: [вперемешку всех типов / только таких-то типов].`;
    }

    function copyPromptText() {
        const ta = document.getElementById('prompt-text');
        ta.select();
        try { document.execCommand('copy'); } catch (err) { console.error('Не удалось скопировать промпт', err); }
    }

    async function publishGame() {
        const trigger = document.getElementById('escape-publish');
        const status = document.getElementById('escape-status');
        const result = document.getElementById('escape-embed-result');
        const field = document.getElementById('escape-embed');
        const say = message => { status.textContent = message; };
        trigger.disabled = true;
        result.hidden = true;
        field.value = '';
        say('Preparing game…');
        try {
            const state = collectState();
            if (!state.tasks.length) throw new Error('Add a question before publishing.');
            const url = await window.publishTicTacToe(state, say, 'escape-the-wall');
            field.value = wallFiles.iframeCode(url, 'Escape the Wall').replace('height:800px', 'height:650px');
            result.hidden = false;
            try {
                await wallFiles.copy(field.value);
                say('Game published and iframe copied.');
            } catch {
                field.focus();
                field.select();
                say('Game published. Copy the selected iframe code.');
            }
        } catch (error) {
            say(error.message);
        } finally {
            trigger.disabled = false;
        }
    }

    window.onload = () => {
        document.getElementById('prompt-text').value = buildPromptText();
        document.getElementById('tasks-list').addEventListener('paste', handleTablePaste);
        if (!restoreState()) {
            updateLangDefaults();
            addTask('Выбор ответа', '2 + 2 = ?', '4', '3 | 5 | 22');
            addTask('Множественный выбор', 'Какие из чисел чётные?', '2 | 4 | 6', '3 | 5');
            addTask('Верно / Неверно', '$5 \\times 3 = 15$', 'true');
            addTask('Ввод ответа', '$x + 7 = 10$, чему равен x?', '3');
            addTask('Порядок слов', 'Расставь числа по возрастанию:', '', '', '1 | 2 | 3 | 4');
            addTask('Свободный ответ', 'Объясни своими словами, что такое чётное число');
            setTheme('mountains', document.querySelector('.theme-card.active'));
        }
        updatePreviewRulesTabVisibility();
        updatePreviewStartTabVisibility();
        refreshPreviewTabsUI();
    };


    let hintToastTimer = null;
    function showCopyPasteToast() {
        let toast = document.getElementById('copy-paste-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'copy-paste-toast';
            toast.style.cssText = 'position:fixed; left:50%; bottom:24px; transform:translateX(-50%) translateY(20px); z-index:9999; background:#1c1436; border:1px solid var(--accent, #e0b055); color:#f3eefb; padding:12px 18px; border-radius:10px; font-size:13px; box-shadow:0 8px 24px rgba(0,0,0,0.5), 0 0 12px rgba(224,176,85,0.25); opacity:0; transition:opacity 0.25s ease, transform 0.25s ease; pointer-events:none; max-width:90vw; text-align:center;';
            toast.innerHTML = '💡 Копировать — <b>Ctrl+C</b> / <b>⌘+C</b>, вставлять — <b>Ctrl+V</b> / <b>⌘+V</b>';
            document.body.appendChild(toast);
        }
        clearTimeout(hintToastTimer);
        requestAnimationFrame(function() {
            toast.style.opacity = '1';
            toast.style.transform = 'translateX(-50%) translateY(0)';
        });
        hintToastTimer = setTimeout(function() {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-50%) translateY(20px)';
        }, 3200);
    }

    document.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        showCopyPasteToast();
    });

    document.addEventListener('keydown', function(e) {
        const key = e.key;
        const blocked =
            key === 'F12' ||
            (e.ctrlKey && e.shiftKey && (key === 'I' || key === 'i')) || // DevTools
            (e.ctrlKey && e.shiftKey && (key === 'J' || key === 'j')) || // Console
            (e.ctrlKey && e.shiftKey && (key === 'C' || key === 'c')) || // Inspect element
            (e.ctrlKey && (key === 'U' || key === 'u')) ||               // View source
            (e.metaKey && e.altKey && (key === 'I' || key === 'i'));     // DevTools (Mac Cmd+Alt+I)

        if (blocked) {
            e.preventDefault();
            return false;
        }
    });

    document.addEventListener('paste', function(e) {
        const target = e.target;
        const isEditable =
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            target.isContentEditable;

        if (!isEditable) {
            e.preventDefault();
        }
    });
