(async () => {
  const iframe = document.querySelector('#builder');
  const loaded = new Promise(resolve => iframe.addEventListener('load', resolve, { once: true }));
  iframe.src = '../builders/tic-tac-toe/index.html';
  await loaded;
  const w = iframe.contentWindow;
  const d = w.document;
  const $ = selector => d.querySelector(selector);
  const all = selector => [...d.querySelectorAll(selector)];
  const click = selector => $(selector).click();
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const test = async (label, run) => {
    const item = document.createElement('li');
    try { await run(); item.textContent = 'PASS · ' + label; }
    catch (error) { item.className = 'fail'; item.textContent = 'FAIL · ' + label + ' · ' + error.message; }
    document.querySelector('#results').append(item);
  };
  const event = name => new w.Event(name, { bubbles: true, cancelable: true });
  w.confirm = () => false;
  function set(label, value) {
    const input = all('label').find(node => node.firstChild?.textContent.trim() === label)?.querySelector('input,select');
    assert(input, 'Missing field ' + label);
    input.value = value;
    input.dispatchEvent(event('change'));
  }
  function bank(text) {
    $('#question-bank').value = text;
    $('#question-bank').dispatchEvent(event('input'));
  }
  function move(label, key, dx, dy) {
    const handle = all('.ttt-handle').find(node => node.title.startsWith(label + ' ('));
    const rect = $('.ttt-canvas').getBoundingClientRect();
    handle.setPointerCapture = () => {};
    for (const [name, x, y] of [
      ['pointerdown', 10, 10], ['pointermove', 10 + rect.width * dx, 10 + rect.height * dy],
      ['lostpointercapture', 10, 10]
    ]) handle.dispatchEvent(new w.PointerEvent(name, { pointerId: 17, button: 0, clientX: x, clientY: y }));
    if (key) handle.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true }));
  }
  const Project = w.TicTacToeProject;
  function fileOn(input, file) {
    const transfer = new w.DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(event('change'));
  }
  let download;
  const createURL = w.URL.createObjectURL.bind(w.URL);
  w.URL.createObjectURL = blob => { download = blob; return createURL(blob); };
  w.HTMLAnchorElement.prototype.click = function () {};
  async function save(selector) {
    download = null;
    click(selector);
    assert(download, $('#notice').textContent || 'Missing download');
    return download.text();
  }
  async function upload(label, source) {
    const input = all('input[type=file]').find(node => node.parentElement.firstChild.textContent === label);
    const [, header, data] = /^(.*),(.*)$/.exec(source);
    const mime = header.split(/[:;]/)[1];
    const bytes = Uint8Array.from(w.atob(data), character => character.charCodeAt(0));
    const file = new w.File([bytes], 'art.' + mime.split('/')[1], { type: mime });
    const done = new Promise(resolve => {
      const observer = new w.MutationObserver(() => {
        if (!input.disabled) { observer.disconnect(); resolve(); }
      });
      observer.observe(input, { attributes: true, attributeFilter: ['disabled'] });
    });
    fileOn(input, file);
    await done;
    assert($('#notice').textContent === label + ' updated.', $('#notice').textContent);
  }
  async function load(selector, body, name, type) {
    const original = w.HTMLInputElement.prototype.click;
    let finished;
    w.HTMLInputElement.prototype.click = function () {
      if (this.type !== 'file') return original.call(this);
      finished = new Promise(resolve => {
        const reader = this.onchange;
        this.onchange = async () => { await reader(); resolve(); };
      });
      fileOn(this, new w.File([body], name, { type }));
    };
    try { click(selector); await finished; }
    finally { w.HTMLInputElement.prototype.click = original; }
  }
  function choose(index, answer) {
    all('.ttt-cell')[index].click();
    const button = all('.ttt-answers button').find(node => node.textContent.replace(/^[ABC]\. /, '') === answer);
    assert(button, 'Expected answer control ' + answer);
    button.click();
  }
  let saved;
  await test('Upload background, two characters, and two distinct tokens', async () => {
    const { woodland, fox, raccoon } = w.ticTacToeArt;
    for (const [label, source] of [['Background image', woodland], ['Character A image', raccoon],
      ['Character B image', fox], ['Token A image', raccoon], ['Token B image', fox]]) await upload(label, source);
    assert($('.ttt-background').style.objectFit === 'contain', 'Contain is not the default');
    set('Background fit', 'cover');
    assert($('.ttt-background').style.objectFit === 'cover', 'Cover did not apply');
    const images = all('.ttt-token');
    assert(images[0].src === raccoon && images[1].src === fox, 'Token preview sources differ from uploads');
    assert(all('.ttt-character')[0].src === raccoon && all('.ttt-character')[1].src === fox, 'Incorrect character artwork');
  });
  await test('Drag and resize the board and characters, then save and reopen', async () => {
    move('Move Grid', 'ArrowDown', .08, -.04);
    move('Resize Grid', null, -.03, -.05);
    move('Move Character A', null, .03, -.04);
    move('Resize Character B', null, -.02, -.04);
    saved = JSON.parse(await save('#save-project'));
    const { grid, characters } = saved.theme;
    assert(grid.x === 38 && grid.y === 18 && grid.w === 37 && grid.h === 66, 'Incorrect grid coordinates');
    assert(characters[0].x === 8 && characters[1].w === 20, 'Incorrect character layout');
    const preset = all('select').find(node => node.parentElement.textContent.startsWith('Theme preset'));
    preset.value = 'Classic Classroom';
    click('#apply-theme');
    assert(!$('.ttt-background') && $('#question-bank').value.includes('Thanksgiving in the USA'), 'Theme changes affected questions');
    await load('#load-project', JSON.stringify(saved), 'project.json', 'application/json');
    assert($('.ttt-board').style.left === '38%' && $('.ttt-background'), 'Project did not reopen');
  });
  await test('Question sets round-trip without changing the theme', async () => {
    const original = 'Mixed case?|raccoon\nWhich food?|Nuts|Fish|Cheese';
    bank(original);
    const text = await save('#save-bank');
    bank('');
    await load('#load-bank', text, 'questions.txt', 'text/plain');
    assert($('#question-bank').value === original && $('.ttt-board').style.left === '38%', 'Question import modified the theme or questions');
  });
  await test('Teacher Mode passes on incorrect answers, highlights a win, and restarts', () => {
    set('Answer checking', 'teacher');
    bank('Say the word.|raccoon');
    click('#play-preview');
    choose(7, 'Incorrect');
    assert(!all('.ttt-cell')[7].firstChild && $('.ttt-turn').textContent.includes('Team Raccoon'), 'Incorrect answer did not pass');
    click('.ttt-restart');
    for (const cell of [0, 3, 1, 4, 2]) choose(cell, 'Correct');
    assert(all('.ttt-winner').length === 3 && all('.ttt-cell').every(cell => cell.disabled), 'Win did not lock the board');
    assert($('.ttt-token').tagName === 'IMG', 'A correct answer did not place an image token');
    click('.ttt-restart');
    assert(all('.ttt-token').length === 0, 'Restart did not clear the board');
  });
  await test('Student Mode trims short answers, ignores case and rejects misspellings', () => {
    set('Answer checking', 'student');
    function type(value) {
      all('.ttt-cell')[0].click();
      $('.ttt-short input').value = value;
      $('.ttt-short').requestSubmit();
    }
    type('racon');
    assert(!all('.ttt-cell')[0].firstChild, 'Misspelling was accepted');
    type('  RaCcOoN  ');
    assert(all('.ttt-cell')[0].firstChild, 'Trimmed case-insensitive answer failed');
  });
  await test('Student Mode shuffles choices and detects a full-board draw', () => {
    bank('Pick the answer.|Nuts|Fish|Cheese');
    const observed = new Set();
    const original = w.Math.random;
    try {
      for (const value of [0, .99]) {
        w.Math.random = () => value;
        click('.ttt-restart');
        all('.ttt-cell')[0].click();
        observed.add(all('.ttt-answers button').map(node => node.textContent).join());
        click('.ttt-answers button');
      }
    } finally { w.Math.random = original; }
    assert(observed.size === 2, 'Choices stayed in input order');
    click('.ttt-restart');
    for (const cell of [0, 1, 2, 4, 3, 5, 7, 6, 8]) choose(cell, 'Nuts');
    assert($('.ttt-turn').textContent.includes('draw') && all('.ttt-winner').length === 0, 'Full board not recognized as a draw');
  });
  await test('Keep the turn and apply the lives penalty', () => {
    set('Answer checking', 'teacher');
    set('After an incorrect answer', 'retry');
    set('Lives per team (0 turns lives off)', 2);
    choose(0, 'Incorrect');
    assert($('.ttt-turn').textContent.includes('Team Fox') && $('.ttt-teams').textContent.includes('1 life'), 'Retry or lives counter failed');
    choose(0, 'Incorrect');
    assert($('.ttt-turn').textContent.includes('Team Raccoon wins') && $('.ttt-restart').textContent === 'Play Again', 'Lives penalty did not end the game');
  });
  await test('Standalone snapshot protects text and keeps all nine cells aligned at different iframe sizes', async () => {
    bank('</script><img src=x onerror=alert(1)>|answer');
    const html = await save('#publish');
    const child = document.createElement('iframe');
    const ready = new Promise(resolve => child.addEventListener('load', resolve, { once: true }));
    child.srcdoc = html;
    document.body.append(child);
    await ready;
    const doc = child.contentDocument;
    assert(doc.querySelectorAll('.ttt-cell').length === 9 && !doc.querySelector('#preview, .ttt-handle'), 'Export contains editor controls or failed to start');
    for (const [width, height] of [[1000, 500], [320, 500], [850, 290]]) {
      child.style.width = width + 'px';
      child.style.height = height + 'px';
      await new Promise(resolve => requestAnimationFrame(resolve));
      const canvas = doc.querySelector('.ttt-canvas').getBoundingClientRect();
      const board = doc.querySelector('.ttt-board').getBoundingClientRect();
      const cells = [...doc.querySelectorAll('.ttt-cell')].map(cell => cell.getBoundingClientRect());
      const near = (a, b) => Math.abs(a - b) < 1;
      assert(near(board.left - canvas.left, canvas.width * .38) && near(board.height, canvas.height * .66), 'Grid shifted while resizing');
      assert(near(cells[0].left, board.left) && near(cells[8].right, board.right) &&
        near(cells[8].bottom, board.bottom), 'Hit targets no longer match the grid');
      assert(doc.documentElement.scrollHeight <= height && doc.documentElement.scrollWidth <= width, 'Unexpected iframe scrolling');
    }
    doc.querySelector('.ttt-cell').click();
    assert(doc.querySelector('.ttt-popup h2').textContent.startsWith('</script>'), 'Question text was not escaped');
    child.remove();
  });
  await test('Legacy projects use the original rules', () => {
    const legacy = Project.create();
    delete legacy.rules.gameplay;
    assert(Project.read(legacy).rules.gameplay === 'switch', 'Legacy project did not default to switch mode');
  });
  await test('Changing the preset immediately replaces the rendered artwork in both preview modes', async () => {
    for (const preview of ['#layout-preview', '#play-preview']) {
      click(preview);
      for (const name of ['Woodland Christmas', 'Thanksgiving Woodland']) {
        set('Theme preset', name);
        const theme = Project.presets[name];
        assert($('.ttt-board').classList.contains('ttt-' + theme.grid.style), 'Frame did not switch');
        const images = all('.ttt-background, .ttt-character, .ttt-token');
        await Promise.all(images.map(image => image.decode()));
        const expected = [theme.background, ...theme.characters.map(character => character.src),
          ...(preview === '#layout-preview' ? theme.tokens : [])];
        assert(images.length === expected.length && images.every((image, index) =>
          image.src === expected[index] && image.naturalWidth > 0), 'Rendered artwork did not switch');
      }
    }
  });
  set('After an incorrect answer', 'pass');
  set('Lives per team (0 turns lives off)', 0);
  for (const themeName of ['Thanksgiving Woodland', 'Woodland Christmas']) {
    for (const mode of ['switch', 'keep']) {
      await test(themeName + ' · ' + mode + ' · project, preview and HTML export', async () => {
        const preset = $('#background-controls select');
        preset.value = themeName;
        click('#apply-theme');
        set('Game Mode', mode);
        bank('Pick the answer.|Yes|No');
        const projectJSON = await save('#save-project');
        const state = JSON.parse(projectJSON);
        set('Game Mode', mode === 'switch' ? 'keep' : 'switch');
        await load('#load-project', projectJSON, 'project.json', 'application/json');
        assert(state.rules.gameplay === mode, 'Mode was not written to the project');
        const modeControl = all('label').find(node => node.firstChild.textContent === 'Game Mode').querySelector('select');
        assert(modeControl.value === mode, 'Mode was not restored');
        click('#play-preview');
        const child = document.createElement('iframe');
        const ready = new Promise(resolve => child.addEventListener('load', resolve, { once: true }));
        child.srcdoc = await save('#publish');
        document.body.append(child);
        try {
          await ready;
          for (const doc of [d, child.contentDocument]) {
            const cells = [...doc.querySelectorAll('.ttt-cell')];
            const turn = () => doc.querySelector('.ttt-turn').textContent;
            const restart = doc.querySelector('.ttt-restart');
            const act = (index, correct) => {
              assert(!cells[index].disabled, 'Expected available cell ' + index);
              cells[index].click();
              const answer = [...doc.querySelectorAll('.ttt-answers button')]
                .find(button => button.textContent === (correct ? 'Correct' : 'Incorrect'));
              assert(answer, 'Question did not open');
              answer.click();
            };
            const theme = Project.presets[themeName];
            assert(doc.querySelector('.ttt-background').src === theme.background &&
              doc.querySelector('.ttt-board').classList.contains('ttt-' + theme.grid.style) &&
              [...doc.querySelectorAll('.ttt-character')].every((image, index) => image.src === theme.characters[index].src),
            'Theme assets were not restored');
            act(0, true);
            assert(cells[0].querySelector('img').src === theme.tokens[0] && cells[0].disabled &&
              turn().includes('Team Raccoon'), 'Correct answer did not place the token and pass');
            act(1, false);
            assert(!cells[1].firstChild, 'Incorrect answer placed a token');
            if (mode === 'keep') {
              act(2, false);
              assert(turn().includes('Team Raccoon') &&
                [1, 2].every(index => cells[index].disabled && cells[index].classList.contains('ttt-attempted')),
              'Consecutive misses did not lock cells for the active team');
              cells[1].click();
              assert(!doc.querySelector('.ttt-popup').open, 'A blocked cell could be replayed');
              act(3, true);
              assert(cells[3].querySelector('img').src === theme.tokens[1] &&
                !cells[1].disabled && !cells[2].disabled && turn().includes('Team Fox'),
              'Correct answer did not clear restrictions for the next team');
              act(1, false);
              restart.click();
              assert(cells.every(cell => !cell.disabled && !cell.firstChild), 'Restart did not clear restrictions');
              act(0, true);
              for (let index = 1; index < 9; index++) act(index, false);
              assert(turn() === 'Team Fox wins!' && restart.textContent === 'Play Again' &&
                cells.every(cell => cell.disabled) && cells.filter(cell => cell.firstChild).length === 1,
              'Exhaustion did not award victory to the opposing team');
            } else {
              assert(!cells[1].disabled && turn().includes('Team Fox'), 'Wrong answer did not pass and leave the cell open');
            }
            for (const moves of [[0, 3, 1, 4, 2], [0, 1, 3, 2, 6], [0, 1, 4, 2, 8]]) {
              restart.click();
              for (const index of moves) act(index, true);
              assert(turn() === 'Team Fox wins!' && doc.querySelectorAll('.ttt-winner').length === 3,
                'Three-in-a-row victory failed');
            }
            restart.click();
            for (const index of [0, 1, 2, 4, 3, 5, 7, 6, 8]) act(index, true);
            assert(turn().includes('draw'), 'Draw detection failed');
          }
        } finally { child.remove(); }
      });
    }
  }
  await test('Custom edits survive declined replacement and project reload, then restore on confirmation', async () => {
    let prompts = 0;
    w.confirm = () => { prompts++; return false; };
    try {
      bank('What colour is snow?|Blue|White|Green\nDelete me?|Yes|No');
      bank('What colour is snow?|White|Blue|Green');
      click('#add-question');
      const form = $('#question-editor form');
      form.elements.prompt.value = 'Added by the teacher?';
      form.elements.correct.value = 'Yes';
      form.elements.wrong.value = 'No\nMaybe';
      form.requestSubmit();
      const custom = $('#question-bank').value;
      assert(custom.includes('Added by the teacher?|Yes|No|Maybe'), 'Add-question form did not append the question');
      set('Theme preset', 'Woodland Christmas');
      assert(prompts === 1 && $('#question-bank').value === custom && $('.ttt-ice'), 'Declining replacement lost questions or blocked artwork');
      click('#restore-preset-questions');
      assert(prompts === 2 && $('#question-bank').value === custom, 'Declining restoration lost questions');
      const file = await save('#save-project');
      bank('');
      await load('#load-project', file, 'project.json', 'application/json');
      assert($('#question-bank').value === custom && $('#background-controls select').value === 'Woodland Christmas',
        'Edited questions or preset association did not survive reload');
      bank('');
      set('Theme preset', 'Thanksgiving Woodland');
      assert($('#question-bank').value === '', 'A cleared bank was overwritten without consent');
      w.confirm = () => true;
      click('#restore-preset-questions');
      assert($('#question-bank').value === Project.format(Project.presetQuestions['Thanksgiving Woodland']), 'Restore did not recover the preset');
    } finally { w.confirm = () => false; }
  });
  for (const name of ['Thanksgiving Woodland', 'Woodland Christmas']) {
    for (const mode of ['switch', 'keep']) {
      await test(name + ' · ' + mode + ' · automatic preset answers in preview and embedded export', async () => {
        set('Theme preset', name);
        set('Game Mode', mode);
        click('#play-preview');
        const questions = Project.presetQuestions[name];
        assert(questions.length === 20 && questions.every(question => question.answers.length === 3 &&
          new Set(question.answers).size === 3), 'Expected 20 questions with three distinct options each');
        assert($('#question-bank').value === Project.format(questions), 'Preset bank was not loaded automatically');
        const child = document.createElement('iframe');
        const ready = new Promise(resolve => child.addEventListener('load', resolve, { once: true }));
        child.srcdoc = await save('#publish');
        document.body.append(child);
        try {
          await ready;
          for (const doc of [d, child.contentDocument]) {
            const cells = [...doc.querySelectorAll('.ttt-cell')];
            const turn = () => doc.querySelector('.ttt-turn').textContent;
            const seen = [];
            function answer(index, correct, wrongChoice = 1) {
              cells[index].click();
              const prompt = doc.querySelector('.ttt-popup h2').textContent;
              const question = questions.find(item => item.prompt === prompt);
              const buttons = [...doc.querySelectorAll('.ttt-answers button')];
              assert(question && buttons.length === 3 && buttons.every((button, position) =>
                button.textContent.startsWith('ABC'[position] + '. ')), 'Expected a preset question with A, B and C');
              const options = buttons.map(button => button.textContent.slice(3));
              assert(new Set(options).size === 3 && question.answers.every(option => options.includes(option)),
                'A question showed the wrong choices');
              seen.push(prompt);
              buttons[options.indexOf(question.answers[correct ? 0 : wrongChoice])].click();
            }
            answer(0, true);
            assert(cells[0].firstChild && turn().startsWith('Correct') && turn().includes('Team Raccoon'), 'Correct choice was not scored');
            answer(1, false);
            const keep = mode === 'keep';
            assert(!cells[1].firstChild && cells[1].disabled === keep &&
              turn().startsWith('Incorrect') && turn().includes(keep ? 'Team Raccoon' : 'Team Fox'), 'Wrong choice used the wrong turn rule');
            const restart = doc.querySelector('.ttt-restart');
            restart.click();
            seen.length = 0;
            if (keep) {
              for (let index = 0; index < 9; index++) answer(index, false, 1 + index % 2);
              assert(turn() === 'Team Raccoon wins!' && new Set(seen).size === 9, 'Exhaustion or question progression failed');
            } else {
              for (let index = 0; index < 21; index++) answer(0, false, 1 + index % 2);
              assert(new Set(seen.slice(0, 20)).size === 20 && seen[19] !== seen[20], 'Deck repeated early or failed to reshuffle');
            }
          }
        } finally { child.remove(); }
      });
    }
  }
  await test('Automatic publishing shows iframe only after the matching Pages game is verified', async () => {
    const original = { fetch: w.fetch, open: w.open, setTimeout: w.setTimeout, endpoint: w.ticTacToePublisherURL, now: w.Date.now };
    const status = $('[data-inky-publish] [role=status]');
    const endpoint = 'https://publisher.example';
    const url = new w.URL('../../published-games/tic-tac-toe/test-game/index.html', w.location.href);
    const downloaded = await save('#publish');
    const sha256 = [...new Uint8Array(await w.crypto.subtle.digest('SHA-256', new TextEncoder().encode(downloaded)))]
      .map(byte => byte.toString(16).padStart(2, '0')).join('');
    let signIn, reads = 0, denied = false, hold = false, offset = 0, uploads = 0;
    const complete = () => new Promise(resolve => {
      const button = $('.inky-publish-actions button:last-child');
      const observer = new w.MutationObserver(() => {
        if (!button.disabled) { observer.disconnect(); resolve(); }
      });
      observer.observe(button, { attributes: true, attributeFilter: ['disabled'] });
      button.click();
    });
    try {
      w.ticTacToePublisherURL = '';
      await complete();
      assert(status.textContent.includes('administrator') && $('.inky-publish-result').hidden, 'Unconfigured publisher offered an iframe');
      w.ticTacToePublisherURL = endpoint;
      w.open = () => ({ location: { replace: value => { signIn = new w.URL(value); } }, close() {} });
      w.setTimeout = (handler, delay, ...args) => original.setTimeout.call(w, handler, delay === 4500 ? 0 : delay, ...args);
      w.Date.now = () => original.now() + offset;
      w.fetch = async (input, options) => {
        const request = new w.URL(input);
        if (request.origin === endpoint) {
          assert(options.credentials === 'omit' && /^Bearer [a-f0-9]{64}$/.test(options.headers.Authorization),
            'Publishing request leaked credentials or lacked a sign-in proof');
          assert(signIn.pathname === '/auth' && /^[a-f0-9]{64}$/.test(signIn.searchParams.get('challenge')), 'GitHub sign-in was not started');
          if (request.pathname === '/api/session') {
            return w.Response.json(denied ? { error: 'This account cannot publish.' } : { ready: true }, { status: denied ? 403 : 200 });
          }
          assert(request.pathname === '/api/publish' && w.ticTacToeGameHTML(JSON.parse(options.body)) === downloaded,
            'Published project does not match the standalone export');
          uploads++;
          return w.Response.json({ url: url.href, sha256, commit: 'test-commit' }, { status: 201 });
        }
        assert(request.pathname === url.pathname && $('.inky-publish-result').hidden, 'The iframe was shown before Pages verification');
        if (hold) { offset += 100_000; return new w.Response('', { status: 404 }); }
        return new w.Response(++reads === 1 ? 'Old or incorrect content' : downloaded);
      };
      await complete();
      assert(reads === 2 && /^(Iframe copied|Game published\.)/.test(status.textContent) &&
        $('.inky-publish-result a').href === url.href && $('.inky-publish-result textarea').value.includes('src="' + url.href + '"'),
      'A verified game did not produce the correct iframe (' + reads + ' reads, ' + status.textContent + ')');
      hold = true;
      await complete();
      assert($('.inky-publish-result').hidden && $('.inky-publish-actions button:last-child').textContent === 'Resume checking publication',
        'An accepted upload did not offer to resume its Pages check');
      hold = false;
      await complete();
      assert(uploads === 2 && !$('.inky-publish-result').hidden, 'Resuming triggered another upload');
      denied = true;
      await complete();
      assert(status.textContent === 'This account cannot publish.' && $('.inky-publish-result').hidden,
        'Denied sign-in exposed an iframe');
    } finally {
      w.Date.now = original.now;
      Object.assign(w, { fetch: original.fetch, open: original.open, setTimeout: original.setTimeout, ticTacToePublisherURL: original.endpoint });
    }
  });
  const failures = document.querySelectorAll('.fail').length;
  document.querySelector('#summary').textContent = (document.querySelectorAll('li').length - failures) + ' passed, ' + failures + ' failed';
  document.body.dataset.result = failures ? 'fail' : 'pass';
})();
