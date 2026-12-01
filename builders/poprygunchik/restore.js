/* Implementations for handlers and state omitted from the supplied editor. */
let ppQuestionPreview = null;
const ppFinalPreview = 'field';
const ppPreviewFxActive = false;
function ppStepVictoryFx() {
    game.particles = game.particles.filter(particle => particle.life > 0.01);
    for (const particle of game.particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.vy += 0.2;
        particle.life -= 0.01;
    }
}

function ppDrawVictoryFx() {
    ctx.save();
    for (const particle of game.particles) {
        ctx.globalAlpha = particle.life;
        ctx.fillStyle = particle.c;
        if (cfg.st.fx === 'hearts' || cfg.st.fx === 'stars') {
            ctx.font = '18px serif';
            ctx.fillText(cfg.st.fx === 'hearts' ? '❤️' : '⭐', particle.x, particle.y + game.camY);
        } else {
            ctx.fillRect(particle.x, particle.y + game.camY, particle.s, particle.s);
        }
    }
    ctx.restore();
}

function ppReturnAfterError(platform) {
    game.currentQ = game.currentPlatform.q;
    ppJumpTo({ ...game.currentPlatform, y: platform.y }, true);
    game.jump.fromX = game.player.x;
    game.jump.fromY = platform.y;
    game.jump.to = game.currentPlatform;
    game.jump.toX = ppHeroPlatformX(game.currentPlatform);
}

const ppField = id => document.getElementById(id);
function ppTasks() {
    return ppField('bulk').value.split(/\r?\n/).filter(line => line.trim()).map(line => {
        const [q, a, w] = line.split('|').map(part => part.trim());
        return { q, a, w };
    }).filter(({ q, a, w }) => q && a && w);
}

function ppSafeMarkup(value) {
    const template = document.createElement('template');
    template.innerHTML = value;
    const tags = new Set(['B', 'BR', 'DIV', 'EM', 'I', 'IMG', 'P', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'U']);
    for (const node of template.content.querySelectorAll('*')) {
        if (!tags.has(node.tagName)) {
            node.replaceWith(document.createTextNode(node.textContent));
            continue;
        }
        const src = node.tagName === 'IMG' && node.getAttribute('src');
        const alt = node.getAttribute('alt');
        for (const { name } of [...node.attributes]) node.removeAttribute(name);
        if (src) {
            const resolved = ppAsset(src);
            if (/^(?:https?:\/\/|data:image\/(?:png|jpeg|gif|webp|avif);base64,)/i.test(resolved)) {
                node.setAttribute('src', resolved);
                node.setAttribute('alt', alt || '');
            }
        }
    }
    return template.innerHTML;
}

updateQ = function (value) {
    qOverlay.innerHTML = ppSafeMarkup(value);
    renderMath(qOverlay);
};
const ppMakePlatform = makePlat;
makePlat = function (...args) {
    const platform = ppMakePlatform(...args);
    platform.txt = ppSafeMarkup(platform.txt);
    return platform;
};

stage.addEventListener('pointerdown', event => {
    // The pointer handler in the attachment targets an older physics loop.
    if (event.target.closest('#vol-ui, #win-ui')) return;
    event.stopImmediatePropagation();
    if (!game.active || game.won || game.jump || game.pendingWinUntil) return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left) * 800 / rect.width;
    const y = (event.clientY - rect.top) * 450 / rect.height - game.camY;
    const next = game.platforms.slice(1 + game.row * 2, 3 + game.row * 2);
    const target = next.find(platform => Math.abs(x - platform.x) <= platform.w / 2 && Math.abs(y - platform.y) <= platform.h / 2);
    if (target) ppJumpTo(target);
}, true);

const ppProjectFields = [...document.querySelectorAll('#editor input[id]:not([type=file]), #editor select[id], #editor textarea[id], #project-volume')];
const ppMediaFields = ['inp-h', 'inp-h-win', 'inp-b', 'inp-p', 's-start', 's-ok', 's-err', 's-win'];
function ppReadProject() {
    return Object.fromEntries(ppProjectFields.map(field => [field.id, field.type === 'checkbox' ? field.checked : field.value]));
}

function ppLoadMedia() {
    updateRabbit(ppField('inp-h').value);
    updateWinRabbit(ppField('inp-h-win').value);
    loadImg('b', ppField('inp-b').value);
    loadImg('p', ppField('inp-p').value);
    for (const key of ['start', 'ok', 'err', 'win']) loadAudio(key, ppField('s-' + key).value);
    setGlobalVolume(ppField('project-volume').value);
}

function ppApplyProject(project) {
    if (!project || typeof project !== 'object' || typeof project.bulk !== 'string') throw new Error('Некорректный файл проекта.');
    for (const field of ppProjectFields) {
        const value = project[field.id];
        if (field.type === 'checkbox' && typeof value === 'boolean') field.checked = value;
        else if (field.type !== 'checkbox' && typeof value === 'string') field.value = value;
    }
    ppLoadMedia();
    initGame();
}

function ppStatus(message) {
    ppField('project-status').textContent = message;
}

function ppValidate() {
    const lines = ppField('bulk').value.split(/\r?\n/).filter(line => line.trim());
    if (!lines.length) throw new Error('Добавьте хотя бы одно задание.');
    if (lines.length !== ppTasks().length || lines.some(line => line.split('|').length !== 3)) {
        throw new Error('У каждого задания должны быть вопрос, правильный и неверный ответы.');
    }
}

function ppSave(name, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const link = document.createElement('a');
    link.download = name;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function ppFetch(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Не удалось загрузить: ' + url);
    return response;
}

async function ppBundleMedia(url) {
    const blob = await (await ppFetch(url)).blob();
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
    });
}

async function ppExport(download = true) {
    ppValidate();
    const project = ppReadProject();
    const embedReferences = [...project.bulk.matchAll(/(?:src=["']|\[img:|\[)(https?:\/\/[^\s"'\]]+)/gi)].map(match => match[1]);
    const answerImages = ppTasks().flatMap(({ a, w }) => [a, w]).flatMap(answer =>
        [...answer.matchAll(/https?:\/\/[^\s"'\]]+\.(?:png|jpg|jpeg|gif|webp)(?:\?[^\s"'\]]*)?/gi)].map(match => match[0])
    );
    const references = new Set([...ppMediaFields.map(id => project[id]), ...embedReferences, ...answerImages].filter(Boolean));
    const assets = {};
    await Promise.all([...references].map(async reference => {
        const source = getRealUrl(reference);
        if (!source.startsWith('data:')) assets[reference] = await ppBundleMedia(source);
        if (source !== reference && assets[reference]) assets[source] = assets[reference];
    }));
    const [html, runtime] = await Promise.all([
        ppFetch(location.pathname).then(response => response.text()),
        ppFetch(new URL('restore.js', location.href)).then(response => response.text())
    ]);
    const payload = JSON.stringify({ project, assets }).replace(/</g, '\\u003c');
    const playerSource = html.replace(/<(?:script|link)\b[^>]*(?:publishing|publisher-adapters|publisher-config|project-files)\.[^>]*>(?:<\/script>)?/g, '');
    const htmlWithState = playerSource.replace('<head>', () => '<head><script>window.PP_STANDALONE=' + payload + ';</script>');
    const output = htmlWithState.replace('<script src="restore.js"></script>', () => '<script>' + runtime.replace(/<\/script/gi, '<\\/script') + '</script>');
    if (download) ppSave('poprygunchik.html', output, 'text/html;charset=utf-8');
    return output;
}

ppField('project-json').onclick = () => ppSave('poprygunchik.json', JSON.stringify(ppReadProject(), null, 2), 'application/json');
ppField('project-open').onclick = () => ppField('project-file').click();
ppField('project-file').onchange = async event => {
    try {
        const [file] = event.target.files;
        if (!file) return;
        ppApplyProject(JSON.parse(await file.text()));
        ppStatus('Проект загружен.');
    } catch (error) {
        ppStatus(error.message);
    } finally {
        event.target.value = '';
    }
};
ppField('project-check').onclick = () => {
    try {
        ppValidate();
        ppStatus('Проект готов. Заданий: ' + ppTasks().length);
    } catch (error) {
        ppStatus(error.message);
    }
};
ppField('project-html').onclick = async event => {
    event.target.disabled = true;
    try {
        await ppExport();
        ppStatus('HTML готов.');
    } catch (error) {
        ppStatus(error.message);
    } finally {
        event.target.disabled = false;
    }
};

ppField('btn-preview').addEventListener('click', () => ppSound('start'));
ppField('bulk').addEventListener('input', reinitDebounced);
ppField('math-enabled').addEventListener('change', () => { if (game.active) initGame(true); });

const ppPlayerOnly = document.documentElement.classList.contains('embed-mode');
const ppGameArea = ppField('game-area');
if (!ppPlayerOnly) {
    const fitPreview = () => {
        const scale = Math.min(1, ppGameArea.clientWidth / 800, ppGameArea.clientHeight / 450);
        stage.style.transform = 'scale(' + scale + ')';
    };
    new ResizeObserver(fitPreview).observe(ppGameArea);
    window.addEventListener('resize', fitPreview);
    fitPreview();
}
const ppInitialProject = window.PP_STANDALONE?.project || window.AUTO_IMPORT_CONFIG?.project;
if (ppInitialProject) {
    ppApplyProject(ppInitialProject);
    resizeStage();
} else if (!window.AUTO_IMPORT_CONFIG) {
    ppLoadMedia();
}
