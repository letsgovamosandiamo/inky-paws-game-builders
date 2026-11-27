# Dragon Escape Builder New

Independent copy of `../dungeon-escape/`. All game code, assets, fonts and licenses are local copies. Only builder identity and gallery numbering differ. The stable site shell stylesheet `../flying-quiz/css/builder.css` remains shared. Edit this folder for experiments; do not modify the original.

---

# Dungeon Escape Builder (08)

Open `index.html` directly or through the gallery. No server or build step is required. The supplied game is credited to Alina Pogudina / @ELT_workshop; attribution remains visible. `source-original.txt` preserves the exact supplied source (decode HTML entities once to run it).

## Customization

- Title, start label/accent, title and task fonts, five interface languages.
- Five mixed task types, with cards for add/edit/delete and the original bulk lists: quiz (`correct | wrong`), typed answer (one answer), discussion (blank answer), word order (`order:I / am / here`), and multiple selection (`+correct | +correct | wrong`). Questions provide editable task instructions.
- 1–58 authored tasks, within the original board capacity. Exactly seven monsters are generated regardless of task count. With fewer than seven tasks, the original repeats tasks; with more than seven, remaining tasks populate ordinary encounters. Blank discussion-answer rows retain their position.
- Exit position using the original 10×6 mini-map; starting square cannot be the exit.
- Character, mansion background, ghost, life emoji/image, optional victory/defeat images and messages.
- 1–10 lives, 3–60 second monster timer, and custom monster audio.
- Live preview, restart, pop-out/fullscreen, reset, project save/load, HTML download and iframe copy.

## Preserved mechanics

The game HTML, CSS, and runtime in `js/game-template.js` are reused from the source. This retains the 10×6 grid, seven random monster encounters, randomized task placement/options, exploration/revealed tiles, adjacent-cell clicking, arrow keys, touch directional controls, facing direction, keyboard answer navigation, all five task modes and their original retry behavior, ghost scare/shrink/float sequence, timed monster tasks, life feedback, loss/restart, exit glow, board reveal and replay.

**Winning requires reaching the exit, not answering every task.** The start and exit are encounter-free. Ordinary tasks have no timer. Wrong answers lose lives without restarting the monster countdown; when the timer expires it removes one life and stops, leaving the question answerable. These are the supplied rules, retained unchanged. There is no separate numerical score. Original responsive styling, dimensions, transitions and animation timing are retained. The original generated game has no viewport meta tag; that behavior is also retained.

## Source limitations and editor repairs

- The original sound URL, `https://actions.google.com/sounds/v1/horror/monster_zombie_growl.ogg`, returned HTTP 404. No substitute sound is introduced. The default export omits the unavailable audio request, and the editor explicitly reports the missing asset. Upload audio or embed a working URL to enable the original encounter-sound functionality. Original graphics are all available and embedded unchanged.
- Source project downloads contain a UTF-8 BOM, but its loader passed that directly to `JSON.parse`. The loader now strips the BOM so its own saved projects load correctly. Project structure is unchanged.
- Text is serialized/escaped safely, including life text rendered through HTML. The original iframe copy escaped only quotes; the new export correctly escapes the full srcdoc attribute. No game mechanics are replaced.
- More than 58 tasks or malformed content block export instead of being silently discarded. The preview retains its last valid game while content is incomplete.

## Independent export

Preview, downloaded HTML and decoded iframe srcdoc use the same complete document. The exported iframe has no external `src` and needs no builder runtime. Its default height is 600px, as in the supplied iframe; edit that height for the host layout. Built-in images, selected font families and license notices are embedded. Uploaded images and audio retain their bytes, including animated GIFs.

Custom media URLs can be previewed but must be embedded using **Embed image/audio URL** or replaced with uploads before exporting. A host that denies cross-origin downloads requires the upload route. Original size limits remain: 2 MB for character/ghost/life/ending images; 5 MB for backgrounds and audio. Image uploads support PNG, JPEG, GIF, WebP, AVIF and BMP; audio uses browser-supported audio MIME types. Large media creates large embed code that may exceed destination-platform limits.

Genially compatibility depends on its acceptance of srcdoc and scripts. No authenticated Genially session was tested. No hosted-game URL or publishing requirement is added.

## Files and verification

- `index.html`, `css/builder.css`: source editor controls in the Inky Paws shell.
- `js/original-editor.js`: original fonts, exit map, task parser and JSON project format.
- `js/game-template.js`: original game plus safe text serialization and inline assets.
- `js/app.js`: task cards, validation, uploads, reset, preview and export.
- `assets/bundle.js`, `assets/font-licenses/`: three original images, fonts and license notices.

Run `python tests/dungeon-escape.test.py` with Python, Playwright and Chromium installed. Checks exercise movement, all task modes and retry paths, ghost transitions, exact timeout semantics, loss/win/replay, media, project round-trip, escaped independent offline iframe playback, screenshot comparisons against the supplied original with animations equally frozen, and mobile layouts. Existing builder files are also checked against their pre-task hashes when the local snapshot is available.
