// This renderer is also serialized into the independent HTML export.
globalThis.mountTicTacToe = function mountTicTacToe(host, project, options = {}) {
  const { theme, teams, rules, questions } = project;
  const keepTurn = rules.gameplay === 'keep';
  const lifeLimit = keepTurn ? 0 : rules.lives;
  const attempted = new Set();
  const grid = theme.grid;
  const make = (tag, name, label) => {
    const node = document.createElement(tag);
    node.className = name;
    if (label) node.textContent = label;
    return node;
  };
  const button = (label, action, name = '') => {
    const node = make('button', name, label);
    node.type = 'button';
    node.onclick = action;
    return node;
  };
  const image = (src, name) => {
    const node = make('img', name);
    node.alt = '';
    node.draggable = false;
    node.src = src;
    return node;
  };
  const place = (node, region) => {
    Object.assign(node.style, {
      left: region.x + '%', top: region.y + '%', width: region.w + '%', height: region.h + '%'
    });
  };
  const canvas = make('section', 'ttt-canvas');
  canvas.setAttribute('aria-label', 'Tic-tac-toe game');
  host.replaceChildren(canvas);
  for (const [key, value] of Object.entries(theme.ui)) canvas.style.setProperty('--' + key, value);
  if (theme.background) {
    const background = image(theme.background, 'ttt-background');
    background.style.objectFit = theme.fit;
    canvas.append(background);
  }
  theme.characters.forEach((character, index) => {
    if (!character.src) return;
    const layer = image(character.src, 'ttt-character');
    place(layer, character);
    layer.style.zIndex = character.layer;
    layer.style.transform = character.flip ? 'scaleX(-1)' : '';
    canvas.append(layer);
    options.handles?.(canvas, layer, character, 'Character ' + ['A', 'B'][index]);
  });

  const board = make('div', 'ttt-board ttt-' + grid.style);
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Tic-tac-toe board');
  place(board, grid);
  board.style.setProperty('--line', grid.color);
  board.style.setProperty('--line-size', grid.thickness / 10 + 'cqw');
  board.style.setProperty('--lines', grid.opacity / 100);
  canvas.append(board);
  options.handles?.(canvas, board, grid, 'Grid');

  const status = make('div', 'ttt-status');
  status.setAttribute('aria-live', 'polite');
  const turnLabel = make('strong', 'ttt-turn');
  const teamLabel = make('span', 'ttt-teams');
  status.append(turnLabel, teamLabel);
  const restart = button('Restart', reset, 'ttt-restart');
  canvas.append(status, restart);
  const popup = make('dialog', 'ttt-popup');
  popup.addEventListener('cancel', event => event.preventDefault());
  canvas.append(popup);
  const cells = Array.from({ length: 9 }, (_, index) => {
    const cell = button('', () => ask(index), 'ttt-cell');
    board.append(cell);
    return cell;
  });
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];
  let boardState, turn, lives, deck, lastQuestion, winning, ended, message, selected;

  function shuffle(values) {
    const result = [...values];
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function reset() {
    if (popup.open) popup.close();
    status.classList.remove('ttt-celebrate');
    boardState = Array(9).fill(null);
    turn = 0;
    lives = [lifeLimit, lifeLimit];
    attempted.clear();
    deck = [];
    lastQuestion = null;
    winning = [];
    ended = false;
    message = '';
    selected = null;
    if (options.layout) {
      boardState[0] = 0;
      boardState[8] = 1;
    }
    render();
  }

  function render(placed = -1) {
    turnLabel.textContent = message || (!questions.length && !options.layout
      ? 'Add a question to start' : teams[turn] + '’s turn');
    teamLabel.textContent = teams.map((name, team) => name + (lifeLimit ? ' · ' + lives[team] + (lives[team] === 1 ? ' life' : ' lives') : '')).join(' / ');
    restart.textContent = ended ? 'Play Again' : 'Restart';
    restart.hidden = Boolean(options.layout);
    cells.forEach((cell, index) => {
      const owner = boardState[index];
      const blocked = attempted.has(index);
      cell.disabled = Boolean(options.layout || ended || owner !== null || blocked || !questions.length);
      cell.classList.toggle('ttt-attempted', blocked);
      cell.setAttribute('aria-label', 'Row ' + (Math.floor(index / 3) + 1) +
        ', column ' + (index % 3 + 1) + (owner === null ? ', empty' : ', ' + teams[owner]) +
        (blocked ? ', unavailable this turn' : ''));
      cell.classList.toggle('ttt-winner', winning.includes(index));
      if (owner === null) cell.replaceChildren();
      else if (!cell.firstChild) {
        const source = theme.tokens[owner];
        const token = source ? image(source, 'ttt-token') : make('span', 'ttt-token', theme.marks[owner]);
        token.style.setProperty('--token-size', theme.tokenSizes[owner] + '%');
        if (index === placed && theme.animate) token.classList.add('ttt-placed');
        cell.append(token);
      }
    });
  }

  function ask(index) {
    if (ended || selected !== null || boardState[index] !== null || attempted.has(index) || !questions.length) return;
    if (!deck.length) {
      deck = shuffle(questions);
      if (deck.length > 1 && deck.at(-1) === lastQuestion) deck.unshift(deck.pop());
    }
    const question = deck.pop();
    lastQuestion = question;
    selected = index;
    const prompt = make('h2', '', question.prompt);
    prompt.id = 'ttt-question';
    popup.setAttribute('aria-labelledby', prompt.id);
    popup.replaceChildren(prompt);
    const controls = make('div', 'ttt-answers');
    popup.append(controls);
    if (rules.mode === 'teacher') {
      controls.append(make('p', '', 'Expected answer · ' + question.answers[0]),
        button('Correct', () => answer(true)), button('Incorrect', () => answer(false)));
    } else if (question.answers.length > 1) {
      const choices = shuffle(question.answers.map((label, index) => ({ label, index })));
      choices.forEach((choice, position) => {
        const label = choices.length === 3 ? 'ABC'[position] + '. ' + choice.label : choice.label;
        controls.append(button(label, () => answer(choice.index === 0)));
      });
    } else {
      const form = make('form', 'ttt-short');
      const input = make('input', '');
      input.setAttribute('aria-label', 'Your answer');
      input.autocomplete = 'off';
      input.required = true;
      const submit = make('button', '', 'Check answer');
      form.append(input, submit);
      form.onsubmit = event => {
        event.preventDefault();
        const value = input.value.trim();
        if (value) answer(value.toLowerCase() === question.answers[0].toLowerCase());
      };
      controls.append(form);
    }
    popup.showModal();
  }

  function answer(correct) {
    if (selected === null) return;
    const index = selected;
    selected = null;
    popup.close();
    const next = 1 - turn;
    message = '';
    if (correct) {
      attempted.clear();
      boardState[index] = turn;
      winning = lines.find(line => line.every(cell => boardState[cell] === turn)) || [];
      if (winning.length) finish(teams[turn] + ' wins!');
      else if (boardState.every(owner => owner !== null)) finish('It’s a draw!');
      else {
        turn = next;
        if (rules.mode === 'student') message = 'Correct · ' + teams[turn] + '’s turn';
      }
    } else if (keepTurn) {
      attempted.add(index);
      if (boardState.every((owner, cell) => owner !== null || attempted.has(cell))) {
        finish(teams[next] + ' wins!');
      } else {
        message = 'Incorrect · ' + teams[turn] + ' tries another square';
      }
    } else {
      if (rules.lives && --lives[turn] === 0) {
        const team = teams[turn];
        if (rules.penalty === 'clear') {
          boardState = boardState.map(owner => owner === turn ? null : owner);
          lives[turn] = rules.lives;
          turn = next;
          message = team + ' lost its squares · ' + teams[turn] + '’s turn';
        } else finish(teams[next] + ' wins! ' + team + ' ran out of lives.');
      } else if (rules.miss === 'retry') message = 'Incorrect · ' + teams[turn] + ' tries again';
      else {
        turn = next;
        message = 'Incorrect · ' + teams[turn] + '’s turn';
      }
    }
    render(correct ? index : -1);
    if (ended) restart.focus();
    else (cells[index].disabled ? cells.find(cell => !cell.disabled) : cells[index])?.focus();
  }

  function finish(result) {
    ended = true;
    message = result;
    if (winning.length || !boardState.every(owner => owner !== null)) {
      status.classList.remove('ttt-celebrate');
      void status.offsetWidth;
      status.classList.add('ttt-celebrate');
    }
  }

  reset();
};
