# Jurassic RPG Builder New

Independent copy of `../jurassic-rpg/`. All game code, assets, fonts and licenses are local copies. Only builder identity and gallery numbering differ. The stable site shell stylesheet `../flying-quiz/css/builder.css` remains shared. Edit this folder for experiments; do not modify the original.

---

# Jurassic RPG Builder

Open `index.html` from the gallery or directly. No build step is needed.

The supplied source is archived exactly in `source-original.txt`. `js/original-editor.js` retains its input, question parser and project functions; `js/game-template.js` retains the game HTML, CSS and JavaScript. `js/app.js` adds question cards, validation, media embedding, reset, preview tools and iframe export. Editor styling follows the previous Evolution and Dungeon Escape builders.

Teachers can edit the title, subtitle, eight UI languages, multiple-choice and typed questions, hero roster, character size, lives, enemy count, terrain, custom tiled background, obstacle/enemy/artifact/healing/life artwork, music and sound setting. Add/delete cards or use the original bulk lists; first multiple-choice option is correct. Each question creates one artifact. Save/load JSON projects remains available.

The original 2500×2500 world, 60 obstacles, four healing items, random placement, predator movement, camera tracking, collision rules, temporary invulnerability, inventory, question feedback, keyboard/touch controls, pause, sound, completion and replay are retained. The original CSS and animations are unchanged. Emoji appearance follows the host OS, as in the source. Large question counts retain the original inventory's limited horizontal space.

Export uses a complete escaped `<iframe srcdoc="…">` with `sandbox="allow-scripts"`, with identical HTML used for the preview and HTML download. Original music and Press Start 2P font bytes are bundled locally, with the font license included. Uploaded media stays embedded, including GIF animation. Custom remote media must be embedded or uploaded before export; URL embedding depends on the remote host permitting downloads. The builder does not host generated games. Hosts must allow srcdoc, scripts and the resulting embed size; authenticated Genially publishing was not tested.

Minimal corrections to the supplied code:

- Zero enemies now stays zero instead of falling back to 15.
- A wrong quiz answer on the last life retains the defeat state, instead of resuming the loop and disabling Enter-to-restart.
- Text and asset serialization is safely escaped; literal text cannot become executable markup.
- Multiple hero uploads now finish reliably even when a file is rejected; image/audio validation precedes export.

Verification: `tests/jurassic-rpg.test.py` runs with Python and Playwright Chromium. It checks original/generated screenshots at equal random seeds and frozen animation phases, desktop/mobile layouts, gameplay, editing, project round trips, uploads, offline music, independent sandboxed srcdoc, HTML download equality, and unchanged existing builder files. Visual checks preserve the production animation code.
