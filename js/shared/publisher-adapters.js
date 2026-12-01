(() => {
  const node = selector => document.querySelector(selector);
  const hide = (...selectors) => selectors.forEach(selector => document.querySelectorAll(selector)
    .forEach(element => element.style.setProperty('display', 'none', 'important')));
  const generated = (generate, read) => () => {
    if (!generate()) throw new Error('Fix the validation errors before publishing.');
    return read();
  };
  async function boardPlayableHTML() {
    syncState();
    const data = encodeState(state);
    const urls = [new URL('index.html', location.href), new URL('game-editor.js', location.href)];
    const [source, runtime] = await Promise.all(urls.map(async url => {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Could not load the Board Game Fight player.');
      return response.text();
    }));
    const config = JSON.stringify(data).replace(/</g, '\\u003c');
    return source
      .replace(/<(?:script|link)\b[^>]*(?:publishing|publisher-adapters|publisher-config|project-files)\.[^>]*>(?:<\/script>)?/g, '')
      .replace('<script src="game-editor.js"></script>', () =>
        '<script>window.INKY_BOARD_GAME=' + config + ';</script><script>' + runtime.replace(/<\/script/gi, '<\\/script') + '</script>');
  }

  const game = location.pathname.match(/\/builders\/([^/]+)(?:\/|$)/)?.[1];

  function add({ anchor, produce, newDownload = false, height, projectPayload, obsolete = [] }) {
    const target = node(anchor);
    if (!target) return;
    hide(...obsolete);
    window.InkyPublishing.mount({
      game, anchor: target, produce, height, projectPayload,
      download: newDownload ? window.InkyPublishing.downloadHTML(game, produce) : undefined
    });
  }

  const native = () => window.inkyExportCurrent();
  const modern = {
    'flying-quiz': ['#copy-embed', '#embed-details'],
    'slot-machine': ['.hosted-embed'],
    'platform-jumper': ['.hosted-embed'],
    'climbing-quiz': ['.hosted-embed']
  };
  function mount() {
    if (Object.hasOwn(modern, game)) {
      add({ anchor: '#download-game', produce: native, obsolete: modern[game] });
    } else if (['spider-climb', 'spider-climb-new'].includes(game)) {
      add({ anchor: '#downloadHtmlBtn', produce: generated(() => generateCode(), () => node('#previewFrame').srcdoc),
        obsolete: ['#copyIframeBtn', '#generated-code'], height: 700 });
    } else if (['evolution', 'evolution-new', 'dungeon-escape', 'dragon-escape-new', 'jurassic-rpg', 'jurassic-rpg-new'].includes(game)) {
      add({ anchor: '#downloadHtmlBtn', produce: generated(() => generateCode(), () => lastHTML),
        obsolete: ['#copyIframeBtn', '#generated-code'], height: 700 });
    } else if (game === 'construction') {
      add({ anchor: '#downloadGame', produce: generated(() => refresh(), () => lastHTML),
        obsolete: ['#buildGenially', '#copyGenially', '#geniallyCode'], height: 720 });
    } else if (game === 'tic-tac-toe' || game === 'escape-the-wall') {
      add({ anchor: game === 'tic-tac-toe' ? '#publish' : '[onclick="downloadGameHTML()"]',
        produce: native, projectPayload: true, height: 650 });
    } else if (game === 'poprygunchik' && !document.documentElement.classList.contains('embed-mode')) {
      add({ anchor: '#project-html', produce: () => ppExport(false), obsolete: ['#btn-gen', '#copy-btn'], height: 500 });
    } else if (game === 'machine-game') {
      add({ anchor: '#applyBtn', produce: async () => buildGameHtml(await collectState(), false, 'screen'),
        newDownload: true, obsolete: ['#copyBtn', '#iframeOut'], height: 720 });
    } else if (game === 'cozy-december') {
      const source = node('#exportHTML');
      hide('#exportHTML');
      if (source) window.InkyPublishing.mount({
        game, anchor: source, produce: () => exportPlayer(true), download: () => exportPlayer(), height: 800
      });
    } else if (game === 'youre-in-the-picture') {
      add({ anchor: '#savePreview', produce: async () => {
        const student = activeStudent();
        const [scene, revealed] = await Promise.all([
          pictureCanvas(idx, null, group), student ? pictureCanvas(idx, student, group) : null
        ]);
        const picture = scene.toDataURL('image/png');
        const reveal = revealed ? revealed.toDataURL('image/png') : '';
        return '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
          '<title>You’re in the Picture</title><style>html,body{margin:0;height:100%;background:#152537;color:white}' +
          'body{display:grid;place-items:center;grid-template-rows:minmax(0,1fr) auto}img{width:100%;height:100%;object-fit:contain}' +
          'button{margin:.5rem;font:inherit;padding:.4rem .8rem}</style>' +
          '<body><img id="scene" src="' + picture + '" alt="Illustrated scene">' +
          (reveal ? '<button id="reveal">Reveal</button><script>' +
          'const scene=document.getElementById("scene"),original=scene.src,photo=' + JSON.stringify(reveal) +
          ';document.getElementById("reveal").onclick=e=>{const showing=scene.src===photo;scene.src=showing?original:photo;e.target.textContent=showing?"Reveal":"Hide";};</script>' : '') +
          '</body></html>';
      }, newDownload: true, height: 800 });
    } else if (game === 'board-game-fight') {
      add({ anchor: '#header-export', produce: () => boardPlayableHTML(), newDownload: true,
        obsolete: ['[onclick="generateLink()"]', '[onclick="generateIframe()"]'], height: 720 });
    }
  }
  document.addEventListener('DOMContentLoaded', mount, { once: true });
})();
