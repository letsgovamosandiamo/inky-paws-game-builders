(async function () {
  'use strict';
  const frame = document.getElementById('site');
  const list = document.getElementById('results');
  const galleryURL = new URL('../index.html', location.href).href;
  const builderURL = new URL('../builders/flying-quiz/index.html', location.href).href;
  let passed = 0, failed = 0;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  function assert(condition, message) {
    if (!condition) throw new Error(message || 'Assertion failed');
  }
  async function test(name, fn) {
    const item = document.createElement('li');
    try {
      await fn();
      item.className = 'pass'; item.textContent = 'PASS · ' + name; passed++;
    } catch (error) {
      item.className = 'fail'; item.textContent = 'FAIL · ' + name + ': ' + error.message; failed++;
    }
    list.append(item);
  }
  function navigate(action) {
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('Navigation timed out')), 8000);
      frame.addEventListener('load', () => { clearTimeout(timeout); resolve(); }, { once: true });
      action();
    });
  }

  await test('Gallery loads relative CSS and its thumbnail', async () => {
    await navigate(() => { frame.src = galleryURL; });
    const doc = frame.contentDocument;
    assert(doc.title === 'Inky Paws Game Builders');
    assert(doc.querySelector('link[rel="stylesheet"]').sheet.cssRules.length > 0, 'Gallery stylesheet missing');
    const thumbnail = doc.querySelector('.available img');
    assert(thumbnail.complete && thumbnail.naturalWidth > 0, 'Thumbnail missing');
  });
  await test('Every active gallery card has a builder link', () => {
    const doc = frame.contentDocument;
    const links = [...doc.querySelectorAll('.open-builder')];
    assert(links.length === doc.querySelectorAll('.builder-card.available').length);
    assert(new Set(links.map(link => link.getAttribute('href'))).size === links.length);
    assert(doc.querySelector('[aria-labelledby="rather-title"] .open-builder').getAttribute('href') === 'builders/would-you-rather/index.html');
    assert(doc.querySelector('#picture-title').textContent === "You're in the Picture!");
    assert(doc.querySelector('[aria-labelledby="picture-title"] .open-builder').getAttribute('href') === 'builders/youre-in-the-picture/index.html');
    const poprygunchik = doc.querySelector('[aria-labelledby="poprygunchik-title"] .open-builder');
    assert(poprygunchik.getAttribute('href') === 'builders/poprygunchik/index.html');
    assert(poprygunchik.target === '_blank' && poprygunchik.relList.contains('noopener'));
    const machine = doc.querySelector('[aria-labelledby="machine-game-title"] .open-builder');
    assert(machine.getAttribute('href') === 'builders/machine-game/index.html');
    assert(machine.target === '_blank' && machine.relList.contains('noopener'));
    const december = doc.querySelector('[aria-labelledby="cozy-december-title"] .open-builder');
    assert(december.getAttribute('href') === 'builders/cozy-december/index.html');
    assert(december.target === '_blank' && december.relList.contains('noopener'));
    const placeholders = [...doc.querySelectorAll('.coming-soon')];
    assert(placeholders.length === 0);
    assert(placeholders.every(card => !card.querySelector('a') && card.querySelector('button').disabled), 'Placeholder has an active destination');
  });
  await test('Open Builder reaches the nested builder and its resources load', async () => {
    await navigate(() => frame.contentDocument.querySelector('.open-builder').click());
    assert(frame.contentWindow.location.href === builderURL, 'Incorrect builder URL');
    const doc = frame.contentDocument;
    assert(doc.querySelector('link[rel="stylesheet"]').sheet.cssRules.length > 0, 'Builder stylesheet missing');
    assert(frame.contentWindow.InkyPaws.Project && frame.contentWindow.InkyPaws.Export, 'Builder scripts missing');
    assert(doc.querySelectorAll('.question-card').length === 3);
    await wait(650);
    assert(doc.getElementById('preview-frame').srcdoc.includes('A sky full of questions'), 'Live preview missing');
  });
  await test('All Game Builders returns to the gallery and allows reopening', async () => {
    const back = frame.contentDocument.querySelector('.gallery-link');
    assert(back.textContent.includes('All Game Builders'), 'Back link is not clearly labeled');
    await navigate(() => back.click());
    assert(frame.contentWindow.location.href === galleryURL, 'Incorrect gallery URL');
    await navigate(() => frame.contentDocument.querySelector('.open-builder').click());
    assert(frame.contentWindow.location.href === builderURL);
    assert(frame.contentDocument.querySelectorAll('.question-card').length === 3);
  });
  await test('Brand also returns to the gallery', async () => {
    await navigate(() => frame.contentDocument.querySelector('.brand').click());
    assert(frame.contentWindow.location.href === galleryURL);
  });
  await test('Slot Machine opens independently and returns to the gallery', async () => {
    await navigate(() => frame.contentDocument.querySelector('[href="builders/slot-machine/index.html"]').click());
    const doc=frame.contentDocument;
    assert(frame.contentWindow.InkySlot.Export, 'Slot scripts missing');
    assert(doc.querySelector('link[rel="stylesheet"]').sheet.cssRules.length > 0);
    assert(doc.querySelectorAll('.question-card').length === 9);
    assert(doc.getElementById('preview-frame').srcdoc.includes('slot-game'));
    await navigate(() => doc.querySelector('.gallery-link').click());
    assert(frame.contentWindow.location.href === galleryURL);
  });
  await test('Board Game Fight card keeps its directory link', () => {
    const doc=frame.contentDocument, card=doc.querySelector('[aria-labelledby="board-title"]');
    assert(card.querySelector('.card-number').textContent === 'BUILDER 03');
    assert(card.querySelector('h3').textContent === 'Board Game Fight');
    assert(card.querySelector('.open-builder').getAttribute('href') === 'builders/board-game-fight/');
  });
  await test('Platform Jumper opens with relative resources and returns to the gallery', async () => {
    await navigate(() => frame.contentDocument.querySelector('[href="builders/platform-jumper/index.html"]').click());
    const doc=frame.contentDocument;
    assert(frame.contentWindow.InkyJumper.Export && frame.contentWindow.InkyJumper.fontData);
    assert(doc.querySelectorAll('.question-card').length === 3);
    assert(doc.querySelector('link[rel="stylesheet"]').sheet.cssRules.length > 0);
    assert(doc.querySelector('#preview-frame').srcdoc.includes('jumper-game'));
    await navigate(() => doc.querySelector('.gallery-link').click());
    assert(frame.contentWindow.location.href === galleryURL);
  });
  await test('Climbing Quiz opens with shared utilities and returns to the gallery', async () => {
    await navigate(() => frame.contentDocument.querySelector('[href="builders/climbing-quiz/index.html"]').click());
    const doc=frame.contentDocument;
    assert(frame.contentWindow.InkyClimb.Export && frame.contentWindow.InkyClimb.Media);
    assert(doc.querySelectorAll('#map-editor [data-node]').length === 8);
    assert(doc.querySelector('#preview-frame').srcdoc.includes('climb-root'));
    await navigate(() => doc.querySelector('.gallery-link').click());
    assert(frame.contentWindow.location.href === galleryURL);
  });
  await test('Tic-Tac-Toe opens from the gallery with its woodland preview', async () => {
    await navigate(() => frame.contentDocument.querySelector('[href="builders/tic-tac-toe/index.html"]').click());
    const doc = frame.contentDocument;
    assert(doc.querySelectorAll('.ttt-cell').length === 9);
    assert(doc.querySelectorAll('.ttt-token').length === 2);
    assert(doc.querySelector('.ttt-background').naturalWidth > 0, 'Woodland artwork is missing');
    await navigate(() => doc.querySelector('.gallery-link').click());
    assert(frame.contentWindow.location.href === galleryURL);
  });
  await test('Gallery fits a phone viewport', async () => {
    frame.style.width = '390px';
    await wait(150);
    assert(frame.contentDocument.documentElement.scrollWidth <= frame.clientWidth + 1, 'Gallery overflows horizontally');
  });
  document.getElementById('summary').textContent = passed + ' passed, ' + failed + ' failed';
  document.body.dataset.result = failed ? 'fail' : 'pass';
})();
