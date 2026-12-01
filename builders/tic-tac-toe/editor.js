(() => {
  const Project = window.TicTacToeProject;
  const Files = window.InkyBuilderFiles({ Project });
  const find = id => document.getElementById(id);
  const make = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const style = make('style', window.ticTacToeStyles);
  document.head.append(style);
  let project = Project.create();
  let layout = true;
  let questionError = '';
  let projectGeneration = 0;
  const positionInputs = new Map();
  const bank = find('question-bank');
  const preview = find('preview');

  function notice(message, error = false) {
    find('notice').textContent = message;
    find('notice').dataset.error = error;
  }

  function render() {
    window.mountTicTacToe(preview, project, { layout, handles: layout ? addHandles : undefined });
    find('layout-preview').setAttribute('aria-pressed', layout);
    find('play-preview').setAttribute('aria-pressed', !layout);
    find('preview-tip').textContent = layout
      ? 'Drag a move handle to position a layer. Drag its corner handle to resize it.'
      : 'Select an empty cell to play the current game.';
  }

  function addHandles(canvas, layer, region, name) {
    const box = make('div');
    box.className = 'ttt-editor-box';
    canvas.append(box);

    function position() {
      for (const node of [box, layer]) {
        Object.assign(node.style, {
          left: region.x + '%', top: region.y + '%', width: region.w + '%', height: region.h + '%'
        });
      }
      syncPosition(region);
    }
    position();

    function update(resize, start, dx, dy) {
      const clamp = (value, min, max) => Math.round(Math.max(min, Math.min(max, value)) * 10) / 10;
      if (resize) {
        region.w = clamp(start.w + dx, 6, 100 - region.x);
        region.h = clamp(start.h + dy, 6, 100 - region.y);
      } else {
        region.x = clamp(start.x + dx, 0, 100 - region.w);
        region.y = clamp(start.y + dy, 0, 100 - region.h);
      }
      position();
    }

    for (const resize of [false, true]) {
      const handle = make('button', resize ? '⤡' : '✥');
      handle.type = 'button';
      handle.className = 'ttt-handle ' + (resize ? 'ttt-resize' : 'ttt-move');
      const description = (resize ? 'Resize ' : 'Move ') + name + ' (drag or use arrow keys)';
      handle.title = description;
      handle.setAttribute('aria-label', description);
      box.append(handle);
      let gesture;
      handle.onpointerdown = event => {
        if (gesture || event.button !== 0) return;
        const { width, height } = canvas.getBoundingClientRect();
        gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, width, height, start: { ...region } };
        handle.setPointerCapture(event.pointerId);
      };
      handle.onpointermove = event => {
        if (gesture?.id !== event.pointerId) return;
        update(resize, gesture.start, 100 * (event.clientX - gesture.x) / gesture.width,
          100 * (event.clientY - gesture.y) / gesture.height);
      };
      handle.onlostpointercapture = () => { gesture = null; };
      handle.onkeydown = event => {
        const direction = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[event.key];
        if (!direction) return;
        event.preventDefault();
        update(resize, { ...region }, ...direction.map(value => value * (event.shiftKey ? 5 : 1)));
      };
    }
  }

  function field(container, label, value, settings, change) {
    const wrap = make('label', label);
    wrap.className = 'field' + (settings.type === 'checkbox' ? ' check' : '');
    const input = make(settings.options ? 'select' : 'input');
    if (settings.options) {
      for (const option of settings.options) {
        const [key, title] = Array.isArray(option) ? option : [option, option];
        const entry = make('option', title);
        entry.value = key;
        input.append(entry);
      }
    } else Object.assign(input, settings);
    if (input.type === 'checkbox') input.checked = value;
    else input.value = value;
    if (change) {
      const isNumber = typeof value === 'number';
      const eventName = ['number', 'select-one', 'checkbox'].includes(input.type) ? 'change' : 'input';
      input.addEventListener(eventName, () => {
        const next = input.type === 'checkbox' ? input.checked : isNumber ? Number(input.value) : input.value;
        change(next);
        render();
      });
    }
    wrap.append(input);
    container.append(wrap);
    return input;
  }

  function select(container, label, value, options, change) {
    return field(container, label, value, { options }, change);
  }

  function number(container, label, value, min, max, step, change) {
    const control = field(container, label, value, { type: 'number', min, max, step }, input => {
      const bounded = Math.min(max, Math.max(min, input));
      control.value = bounded;
      change(bounded);
    });
    return control;
  }

  function syncPosition(region) {
    const inputs = positionInputs.get(region);
    if (inputs) for (const key of ['x', 'y', 'w', 'h']) inputs[key].value = region[key];
  }

  function positions(container, region) {
    const group = make('div');
    group.className = 'field-grid';
    container.append(group);
    const inputs = {};
    for (const [key, label] of [['x', 'X'], ['y', 'Y'], ['w', 'Width'], ['h', 'Height']]) {
      inputs[key] = number(group, label + ' (%)', region[key], key === 'w' || key === 'h' ? 6 : 0, 100, .1, value => {
        region[key] = value;
        region.x = Math.min(region.x, 100 - region.w);
        region.y = Math.min(region.y, 100 - region.h);
        syncPosition(region);
      });
    }
    positionInputs.set(region, inputs);
  }

  function upload(container, label, value, change, background = false) {
    const row = make('div');
    row.className = 'upload';
    const accept = background ? 'image/png,image/webp,image/jpeg' : 'image/png,image/webp';
    const input = field(row, label, '', { type: 'file', accept }, null);
    const clear = make('button', 'Remove');
    clear.type = 'button';
    clear.disabled = !value;
    clear.setAttribute('aria-label', 'Remove ' + label.toLowerCase());
    clear.onclick = () => {
      change('');
      clear.disabled = true;
      render();
    };
    input.onchange = async () => {
      const file = input.files[0];
      if (!file) return;
      input.disabled = clear.disabled = true;
      const generation = projectGeneration;
      try {
        if (file.size > Project.maxImage) throw new Error('Each image must be 5 MB or smaller.');
        const reader = new FileReader();
        const data = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Could not read this image.'));
          reader.readAsDataURL(file);
        });
        const source = Project.media(data, background);
        const image = new Image();
        image.src = source;
        try { await image.decode(); } catch (_) { throw new Error('This image could not be decoded.'); }
        if (projectGeneration !== generation) return;
        value = source;
        change(source);
        render();
        notice(label + ' updated.');
      } catch (error) { notice(error.message, true); }
      finally {
        input.disabled = false;
        input.value = '';
        clear.disabled = !value;
      }
    };
    row.append(clear);
    container.append(row);
  }

  let preset;
  function controls() {
    projectGeneration++;
    positionInputs.clear();
    const { theme, rules, teams } = project;
    const panel = name => {
      const element = find(name + '-controls');
      element.replaceChildren();
      return element;
    };
    const background = panel('background');
    preset = select(background, 'Theme preset', project.themePreset || Object.keys(Project.presets)[0], Object.keys(Project.presets));
    preset.onchange = () => applyPreset(preset.value);
    find('restore-preset-questions').disabled = !Object.hasOwn(Project.presetQuestions, project.themePreset);
    upload(background, 'Background image', theme.background, value => theme.background = value, true);
    select(background, 'Background fit', theme.fit, [['contain', 'Contain'], ['cover', 'Cover']], value => theme.fit = value);
    const board = panel('board');
    positions(board, theme.grid);
    select(board, 'Frame style', theme.grid.style, [
      ['classic', 'Classic straight lines'], ['wood', 'Wooden frame'],
      ['rounded', 'Rounded frame'], ['minimal', 'Minimal transparent grid'], ['ice', 'Frosted ice frame']
    ], value => theme.grid.style = value);
    field(board, 'Border color', theme.grid.color, { type: 'color' }, value => theme.grid.color = value);
    number(board, 'Border thickness', theme.grid.thickness, 1, 16, 1, value => theme.grid.thickness = value);
    number(board, 'Grid opacity (%)', theme.grid.opacity, 0, 100, 1, value => theme.grid.opacity = value);

    const characters = panel('character');
    const tokens = panel('token');
    for (const [index, letter] of ['A', 'B'].entries()) {
      const group = make('fieldset');
      group.append(make('legend', 'Character ' + letter));
      characters.append(group);
      const character = theme.characters[index];
      upload(group, 'Character ' + letter + ' image', character.src, value => character.src = value);
      positions(group, character);
      field(group, 'Flip horizontally', character.flip, { type: 'checkbox' }, value => character.flip = value);
      select(group, 'Layer order', character.layer, [[1, 'Behind board · back'], [2, 'Behind board · front'],
        [4, 'In front of board · back'], [5, 'In front of board · front']], value => character.layer = Number(value));

      const token = make('fieldset');
      token.append(make('legend', 'Token ' + letter));
      tokens.append(token);
      upload(token, 'Token ' + letter + ' image', theme.tokens[index], value => theme.tokens[index] = value);
      number(token, 'Token size (%)', theme.tokenSizes[index], 25, 98, 1, value => theme.tokenSizes[index] = value);
    }
    field(tokens, 'Animate token placement', theme.animate, { type: 'checkbox' }, value => theme.animate = value);

    const ui = panel('interface');
    field(ui, 'Game title', project.title, { maxLength: 60 }, value => project.title = value);
    teams.forEach((team, index) => field(ui, 'Team ' + ['A', 'B'][index] + ' name', team, { maxLength: 32 },
      value => teams[index] = value.trim() || ['Team A', 'Team B'][index]));
    for (const [key, label] of [['text', 'Text color'], ['button', 'Button color'], ['popup', 'Popup background']]) {
      field(ui, label, theme.ui[key], { type: 'color' }, value => theme.ui[key] = value);
    }
    select(ui, 'Font', theme.ui.font, Project.fonts, value => theme.ui.font = value);
    number(ui, 'Interface scale', theme.ui.scale, .75, 1.5, .05, value => theme.ui.scale = value);

    const gameplay = panel('gameplay');
    const gameMode = select(gameplay, 'Game Mode', rules.gameplay, [
      ['switch', 'Switch Turns on Wrong Answer'], ['keep', 'Keep Turn Until Correct']
    ], value => {
      rules.gameplay = value;
      syncLegacyRules();
    });
    select(gameplay, 'Answer checking', rules.mode, [['teacher', 'Teacher mode · oral answers'], ['student', 'Student mode · automatic checking']], value => rules.mode = value);
    const miss = select(gameplay, 'After an incorrect answer', rules.miss, [
      ['pass', 'Pass the turn'], ['retry', 'Keep the turn']
    ], value => rules.miss = value);
    const lives = number(gameplay, 'Lives per team (0 turns lives off)', rules.lives, 0, 10, 1, value => rules.lives = Math.round(value));
    const penalty = select(gameplay, 'When a team runs out of lives', rules.penalty, [
      ['forfeit', 'Other team wins'], ['clear', 'Clear that team’s squares, refill lives, and pass']
    ], value => rules.penalty = value);
    function syncLegacyRules() {
      for (const control of [miss, lives, penalty]) control.disabled = gameMode.value === 'keep';
    }
    syncLegacyRules();
    render();
  }

  function updateQuestions() {
    const status = find('question-status');
    try {
      project.questions = Project.parse(bank.value);
      questionError = '';
      status.textContent = project.questions.length + (project.questions.length === 1 ? ' question' : ' questions');
      render();
    } catch (error) {
      questionError = error.message;
      status.textContent = questionError;
    }
    status.dataset.error = Boolean(questionError);
  }

  function loadQuestions(questions) {
    bank.value = Project.format(questions);
    updateQuestions();
  }

  function snapshot() {
    if (questionError) throw new Error(questionError);
    return Project.read(project);
  }

  function choose(accept, limit, handler) {
    const picker = make('input');
    picker.type = 'file';
    picker.accept = accept;
    picker.onchange = async () => {
      if (!picker.files[0]) return;
      try {
        const file = picker.files[0];
        if (file.size > limit) throw new Error('That file is too large.');
        await handler(await file.text());
      } catch (error) { notice(error.message, true); }
    };
    picker.click();
  }

  function action(id, handler) {
    find(id).onclick = async () => {
      try { await handler(); }
      catch (error) { notice(error.message, true); }
    };
  }
  function downloadProject(state, suffix = '') {
    Files.download(JSON.stringify(state, null, 2), 'application/json',
      Files.filename(state.title) + suffix + '.json');
  }

  find('layout-preview').onclick = () => { layout = true; render(); };
  action('play-preview', () => { snapshot(); layout = false; render(); });
  bank.oninput = updateQuestions;
  function usePresetQuestions(name) {
    const questions = Project.presetQuestions[name];
    if (!questions) return false;
    const current = questionError ? null : Project.format(project.questions);
    const isPreset = Object.values(Project.presetQuestions).some(items => Project.format(items) === current);
    if (!isPreset && !window.confirm('Replace your current questions with the 20 ' + name + ' preset questions?')) return false;
    project.rules.mode = 'student';
    loadQuestions(questions);
    return true;
  }

  function applyPreset(name) {
    project.theme = structuredClone(Project.presets[name]);
    project.themePreset = name;
    usePresetQuestions(name);
    controls();
    notice(name + ' applied.');
  }
  action('apply-theme', () => applyPreset(preset.value));
  action('restore-preset-questions', () => {
    if (!usePresetQuestions(project.themePreset)) return;
    controls();
    notice('Preset questions restored.');
  });
  action('save-theme', () => {
    Files.download(JSON.stringify({ format: 'inky-tic-tac-toe-theme', version: 1, theme: project.theme }),
      'application/json', Files.filename(project.title) + '-theme.json');
  });
  action('load-theme', () => choose('.json', 38 * 1024 * 1024, text => {
    const file = JSON.parse(text);
    if (file.format !== 'inky-tic-tac-toe-theme' || file.version !== 1) throw new Error('Choose a version 1 Tic-Tac-Toe theme file.');
    project.theme = Project.readTheme(file.theme);
    project.themePreset = Project.matchPreset(project.theme);
    controls();
    notice('Theme imported.');
  }));
  action('save-bank', () => Files.download(Project.format(snapshot().questions), 'text/plain;charset=utf-8',
    Files.filename(project.title) + '-questions.txt'));
  action('load-bank', () => choose('.txt,text/plain', 3 * 1024 * 1024, text => {
    loadQuestions(Project.parse(text.replace(/^\uFEFF/, '')));
    notice('Question set imported.');
  }));

  const questionEditor = find('question-editor');
  const form = find('question-form');
  action('add-question', () => {
    snapshot();
    form.reset();
    find('question-error').textContent = '';
    questionEditor.showModal();
  });
  find('cancel-question').onclick = () => questionEditor.close();
  form.onsubmit = event => {
    event.preventDefault();
    try {
      const data = new FormData(form);
      const row = [data.get('prompt'), data.get('correct'),
        ...data.get('wrong').split(/\r?\n/).filter(value => value.trim())];
      if (row.some(value => value.includes('|'))) throw new Error('Use the pipe only as a separator in the question bank.');
      const text = [bank.value.trim(), row.join('|')].filter(Boolean).join('\n');
      loadQuestions(Project.parse(text));
      questionEditor.close();
    } catch (error) { find('question-error').textContent = error.message; }
  };

  action('save-project', () => downloadProject(snapshot()));
  action('export-project', () => downloadProject(snapshot(), '-portable'));
  action('load-project', () => choose('.json', 40 * 1024 * 1024, text => {
    project = Project.read(JSON.parse(text));
    controls();
    loadQuestions(project.questions);
    notice('Project loaded.');
  }));
  action('duplicate-project', () => {
    const next = snapshot();
    next.title = next.title.slice(0, 53) + ' (copy)';
    downloadProject(next);
    project = next;
    controls();
    notice('Project copy downloaded and opened for editing.');
  });
  action('publish', () => {
    const state = snapshot();
    if (!state.questions.length) throw new Error('Add a question before publishing.');
    const version = Date.now().toString(36) + '-' + crypto.getRandomValues(new Uint32Array(1))[0].toString(36);
    Files.download(window.ticTacToeGameHTML(state), 'text/html;charset=utf-8', Files.filename(state.title) + '-' + version + '.html');
    notice('Playable HTML downloaded.');
  });
  const iframe = find('iframe-code');
  const publishStatus = message => { find('publish-status').textContent = message; };
  action('publish-online', async () => {
    const trigger = find('publish-online');
    trigger.disabled = true;
    find('published-game').hidden = true;
    iframe.value = '';
    publishStatus('Preparing game…');
    try {
      const state = snapshot();
      if (!state.questions.length) throw new Error('Add a question before publishing.');
      const url = await window.publishTicTacToe(state, publishStatus);
      const embed = make('iframe');
      embed.title = state.title;
      embed.src = url;
      embed.width = '100%';
      embed.height = '650';
      embed.style.border = '0';
      embed.allowFullscreen = true;
      iframe.value = embed.outerHTML;
      find('published-game-url').value = url;
      find('published-game-link').href = url;
      find('published-game').hidden = false;
      publishStatus('Game published successfully.');
    } catch (error) {
      publishStatus(error.message);
    } finally {
      trigger.disabled = false;
    }
  });
  action('copy-iframe', async () => {
    try {
      await Files.copy(iframe.value);
      publishStatus('Iframe code copied.');
    } catch (error) {
      publishStatus(error.message);
    }
  });

  controls();
  loadQuestions(project.questions);
})();
