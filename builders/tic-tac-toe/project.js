globalThis.TicTacToeProject = (() => {
  const art = globalThis.ticTacToeArt;
  const woodland = {
    background: art.woodland, fit: 'contain',
    grid: { x: 30, y: 21, w: 40, h: 71, color: '#865035', thickness: 5, opacity: 94, style: 'wood' },
    characters: [
      { src: art.fox, x: 5, y: 37, w: 23, h: 55, flip: false, layer: 2 },
      { src: art.raccoon, x: 73, y: 37, w: 22, h: 55, flip: true, layer: 2 }
    ],
    tokens: [art.fox, art.raccoon], marks: ['×', '○'], tokenSizes: [78, 78], animate: true,
    ui: { text: '#412616', button: '#f6ce8a', popup: '#fff5e2', font: 'Georgia', scale: 1 }
  };
  const classic = structuredClone(woodland);
  classic.background = '';
  classic.characters.forEach(character => character.src = '');
  classic.tokens = ['', ''];
  Object.assign(classic.grid, { color: '#46675c', style: 'rounded' });
  classic.ui = { text: '#263b36', button: '#cce4d5', popup: '#f5faf6', font: 'system-ui', scale: 1 };
  const winterArt = globalThis.ticTacToeChristmasArt;
  const christmas = structuredClone(woodland);
  christmas.background = winterArt.background;
  Object.assign(christmas.grid, { color: '#397eb0', style: 'ice' });
  christmas.tokens = [winterArt.fox, winterArt.raccoon];
  christmas.characters.forEach((character, index) => character.src = christmas.tokens[index]);
  christmas.ui = { text: '#173956', button: '#b8e6fb', popup: '#eefaff', font: 'Georgia', scale: 1 };
  const presets = { 'Thanksgiving Woodland': woodland, 'Woodland Christmas': christmas, 'Classic Classroom': classic };
  const maxImage = 5 * 1024 * 1024;
  const fonts = ['Georgia', 'system-ui', 'Arial', 'Verdana', 'monospace'];
  const number = (value, min, max, fallback) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  const choice = (value, values, fallback) => values.includes(value) ? value : fallback;
  const color = (value, fallback) => typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : fallback;
  const label = (value, fallback, limit = 60) =>
    typeof value === 'string' ? value.trim().slice(0, limit) || fallback : fallback;

  function region(value, fallback) {
    const w = number(value?.w, 6, 100, fallback.w);
    const h = number(value?.h, 6, 100, fallback.h);
    return { w, h, x: number(value?.x ?? fallback.x, 0, 100 - w, 0), y: number(value?.y ?? fallback.y, 0, 100 - h, 0) };
  }

  function media(value, allowJpeg = false) {
    if (value === '' || value == null) return '';
    if (typeof value !== 'string' || value.length > Math.ceil(maxImage / 3) * 4 + 32) {
      throw new Error('Each image must be 5 MB or smaller.');
    }
    const header = /^data:image\/(png|webp|jpeg);base64,/.exec(value);
    if (!header || (header[1] === 'jpeg' && !allowJpeg)) {
      throw new Error(allowJpeg ? 'Use a PNG, JPG or WebP image.' : 'Use a PNG or WebP image.');
    }
    const data = value.slice(header[0].length);
    const payload = data.replace(/={1,2}$/, '');
    if (data.length % 4 || /[^A-Za-z0-9+/]/.test(payload)) {
      throw new Error('The image data is invalid.');
    }
    const bytes = atob(data.slice(0, 16));
    const valid = {
      png: bytes.startsWith('\x89PNG\r\n\x1a\n'),
      jpeg: bytes.startsWith('\xff\xd8\xff'),
      webp: bytes.startsWith('RIFF') && bytes.slice(8, 12) === 'WEBP'
    };
    if (!valid[header[1]]) throw new Error('The file contents do not match the image format.');
    return value;
  }

  function readTheme(value) {
    if (!value || typeof value !== 'object') throw new Error('Choose a valid Tic-Tac-Toe theme.');
    const { grid, ui } = value;
    return {
      background: media(value.background, true),
      fit: choice(value.fit, ['contain', 'cover'], 'contain'),
      grid: {
        ...region(grid, classic.grid),
        color: color(grid?.color, classic.grid.color),
        thickness: number(grid?.thickness, 1, 16, classic.grid.thickness),
        opacity: number(grid?.opacity, 0, 100, 100),
        style: choice(grid?.style, ['classic', 'wood', 'rounded', 'minimal', 'ice'], 'classic')
      },
      characters: classic.characters.map((fallback, index) => {
        const character = value.characters?.[index];
        return { ...region(character, fallback), src: media(character?.src),
          flip: character?.flip === true, layer: choice(character?.layer, [1, 2, 4, 5], 2) };
      }),
      tokens: classic.tokens.map((_, index) => media(value.tokens?.[index])),
      marks: classic.marks.map((fallback, index) => label(value.marks?.[index], fallback, 4)),
      tokenSizes: classic.tokenSizes.map((fallback, index) => number(value.tokenSizes?.[index], 25, 98, fallback)),
      animate: value.animate !== false,
      ui: {
        text: color(ui?.text, classic.ui.text), button: color(ui?.button, classic.ui.button),
        popup: color(ui?.popup, classic.ui.popup), font: choice(ui?.font, fonts, 'system-ui'),
        scale: number(ui?.scale, .75, 1.5, 1)
      }
    };
  }

  function validateQuestions(items) {
    if (!Array.isArray(items) || items.length > 500) throw new Error('Use up to 500 questions per game.');
    return items.map((item, index) => {
      const { prompt, answers } = item || {};
      const validText = value => typeof value === 'string' && value.trim() && !/[|\r\n]/.test(value);
      if (!validText(prompt) || prompt.length > 1000 || !Array.isArray(answers) || !answers.length ||
        answers.length > 12 || answers.some(answer => !validText(answer) || answer.length > 300)) {
        throw new Error('Question ' + (index + 1) + ' needs a prompt and 1–12 answers. Use up to 1,000 characters for a prompt and 300 per answer.');
      }
      const cleaned = answers.map(answer => answer.trim());
      if (new Set(cleaned.map(answer => answer.toLowerCase())).size !== cleaned.length) {
        throw new Error('Question ' + (index + 1) + ' has duplicate answers.');
      }
      return { prompt: prompt.trim(), answers: cleaned };
    });
  }

  function parse(text) {
    if (text.length > 3 * 1024 * 1024) throw new Error('The question list is too large.');
    return validateQuestions(text.split(/\r?\n/).filter(line => line.trim()).map(line => {
      const [prompt, ...answers] = line.split('|');
      return { prompt, answers };
    }));
  }

  const format = questions => questions.map(({ prompt, answers }) => [prompt, ...answers].join('|')).join('\n');
  const presetQuestions = {
    'Thanksgiving Woodland': parse(`
In which month is Thanksgiving in the USA?|November|October|December
What bird do people often eat at Thanksgiving?|Turkey|Chicken|Duck
What colour is a pumpkin?|Orange|Blue|Purple
What season is Thanksgiving in?|Autumn|Spring|Summer
What do we say when someone helps us?|Thank you|Goodbye|Good night
What do people often eat with turkey?|Potatoes|Ice cream|Chocolate
What animal has a bushy tail and likes nuts?|Squirrel|Rabbit|Frog
What colour are many autumn leaves?|Yellow|Blue|Pink
What fruit can be red, green or yellow?|Apple|Banana|Orange
What do we call a baby turkey?|Poult|Kitten|Puppy
What do people make with pumpkins?|Pie|Sushi|Pizza
What animal has long ears and likes carrots?|Rabbit|Bear|Fox
What do trees lose in autumn?|Leaves|Flowers|Roots
What do squirrels collect for winter?|Nuts|Fish|Stones
What colour is a fox usually?|Orange|Green|Blue
What do people often say at Thanksgiving?|Thank you!|Happy Easter!|Happy Halloween!
What is the opposite of cold?|Hot|Small|Slow
What fruit grows on an apple tree?|Apples|Grapes|Bananas
What animal has a striped tail and a black mask around its eyes?|Raccoon|Deer|Rabbit
What do families often do at Thanksgiving?|Eat together|Go swimming|Decorate Easter eggs
    `),
    'Woodland Christmas': parse(`
What date is Christmas Day?|December 25|December 1|January 1
What season is Christmas in the USA?|Winter|Summer|Autumn
What colour is snow?|White|Green|Yellow
What can we put on top of a Christmas tree?|A star|A shoe|A spoon
What animal pulls Santa's sleigh?|Reindeer|Elephant|Lion
What colour is Santa's coat?|Red|Blue|Yellow
What do we wear on our hands when it's cold?|Gloves|Socks|Scarves
What can we make with snow?|A snowman|A sandcastle|A bicycle
What animal has a bushy tail and orange fur?|Fox|Penguin|Polar bear
What do we put under a Christmas tree?|Presents|Shoes|Plates
What do we wear around our neck when it's cold?|A scarf|Gloves|Boots
What month comes after November?|December|October|January
What colour are most Christmas trees?|Green|Pink|Orange
What do we hang on a Christmas tree?|Decorations|Sandwiches|Shoes
What animal has antlers and lives in cold forests?|Deer|Rabbit|Fox
What do we call frozen water?|Ice|Rain|Steam
What do children hang up for Santa to fill with presents?|Stockings|Umbrellas|Backpacks
What do we use to make a snowman's nose?|A carrot|A potato|A banana
What animal sleeps through much of the winter?|Bear|Chicken|Butterfly
What do we say to wish someone a happy Christmas?|Merry Christmas!|Happy Birthday!|Happy Easter!
    `)
  };

  function matchPreset(theme) {
    return Object.keys(presets).find(name =>
      presets[name].background === theme.background && presets[name].grid.style === theme.grid.style) || '';
  }

  function read(value) {
    if (value?.format !== 'inky-tic-tac-toe' || value.version !== 1) {
      throw new Error('Choose a version 1 Tic-Tac-Toe project JSON file.');
    }
    const theme = readTheme(value.theme);
    return { format: value.format, version: 1, title: label(value.title, 'Tic-Tac-Toe'),
      teams: ['Team A', 'Team B'].map((fallback, index) => label(value.teams?.[index], fallback, 32)),
      theme,
      themePreset: choice(value.themePreset, Object.keys(presets), matchPreset(theme)),
      questions: validateQuestions(value.questions),
      rules: {
        gameplay: choice(value.rules?.gameplay, ['switch', 'keep'], 'switch'),
        mode: choice(value.rules?.mode, ['teacher', 'student'], 'teacher'),
        miss: choice(value.rules?.miss, ['pass', 'retry'], 'pass'),
        penalty: choice(value.rules?.penalty, ['forfeit', 'clear'], 'forfeit'),
        lives: Math.round(number(value.rules?.lives, 0, 10, 0))
      }
    };
  }

  function create() {
    return {
      format: 'inky-tic-tac-toe', version: 1, title: 'Tic-Tac-Toe',
      teams: ['Team Fox', 'Team Raccoon'], theme: structuredClone(woodland), themePreset: 'Thanksgiving Woodland',
      rules: { gameplay: 'switch', mode: 'student', miss: 'pass', penalty: 'forfeit', lives: 0 },
      questions: structuredClone(presetQuestions['Thanksgiving Woodland'])
    };
  }

  return { create, read, readTheme, parse, format, fonts, presets, presetQuestions, matchPreset, media, maxImage };
})();
