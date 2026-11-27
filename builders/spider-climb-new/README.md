# Spider Climb Builder New

Independent copy of `../spider-climb/`. All game code, assets, fonts and licenses are local copies. Only builder identity and gallery numbering differ. The stable site shell stylesheet `../flying-quiz/css/builder.css` remains shared. Edit this folder for experiments; do not modify the original.

---

# Spider Climb Builder (06)

Open `index.html` directly, or use its card in the main gallery. No server or build step is required. The game is adapted from the supplied Spiderman Editor by Alina Pogudina / @ELT_workshop; the original attribution remains visible. `source-original.txt` retains the exact supplied, HTML-entity-encoded source. Decode entities once to run that reference.

## Customization

- Title, start/check labels, six game interface languages, 1–10 lives.
- 1–15 tasks: multiple choice (first answer correct), typed answer, discussion, or sentence ordering. A quiz row with a single answer retains the original typed-answer behavior.
- Task cards with add/delete/edit, plus the original bulk text lists. Questions and answers must have matching nonempty rows. Prompts provide editable task instructions; the original has no separate instructions screen.
- All six supplied backgrounds; character image/size; life emoji/image; victory and defeat images/text.
- Original font choices, title/button colors, task-board colors, opacity, neon border and text size.
- Reset content, live preview, restart/fullscreen, editable JSON save/load, standalone HTML download and iframe copy.

## Preserved game

Original HTML/CSS/runtime are reused in `js/game-template.js`: fixed 15-point grid, randomized task placement and answers, empty points, arrow-key and touch movement, character flip, proximity SPACE prompt, task opening, retry on incorrect answers, lives, shatter particles, loss screen, victory sparks and replay. Typed answers trim outer whitespace and ignore case; word order matches exactly. There is no separate numeric score: completed tasks determine victory. Original viewport-relative layout and control sizes are retained, including their cramped appearance at narrow widths.

Small correctness fixes prevent repeated success clicks from counting twice, prevent lives going negative during ending transitions, and clear movement/proximity on restart. Zero board opacity now works. Preview styling is no longer modified separately from the export. Editable text is safely serialized and HTML-escaped. These changes do not replace the original rules or visual design.

## Independent export

Preview and export use the same complete document. The iframe has `srcdoc`, `sandbox="allow-scripts"`, and a useful default height of 700px; adjust embed height to your lesson. No external iframe `src` or builder runtime is used. Built-in images and selected fonts are embedded as data URLs. Uploaded images retain original bytes, including animated GIFs, rather than being flattened through canvas as in the supplied editor.

Custom HTTP(S) image links may be previewed, but export is blocked until they are embedded using **Embed image URL** or replaced with an upload. If the image server blocks cross-origin downloads, upload the file instead. Supported images: PNG, JPEG, GIF, WebP, AVIF, BMP, up to 10 MB per upload. Large images produce large iframe code, and destination platforms may impose size limits. Genially support depends on whether its editor permits srcdoc and script execution; no authenticated Genially test was performed.

## Files and verification

`js/original-editor.js` retains the supplied settings/bulk-editor/project functions. `js/app.js` supplies task cards, validation, asset handling and site integration. The editor adopts Inky Paws colors; game styling remains isolated in its iframe. `assets/bundle.js` embeds the nine original Postimg images and the Google Fonts CSS/binaries referenced by the source. Only selected font families and their license notices are included in each game. The font license files are also preserved in `assets/font-licenses/`. Artwork origin and ownership are unchanged; no new artwork was substituted.

Run `python tests/spider-climb.test.py` from the repository with Playwright and Chromium installed. The test covers all task modes, movement, empty points, retries/loss/win/restart, editing/reset/validation, hostile text escaping, an independent sandboxed iframe with network blocked, original/generated computed-style comparison and mobile editor layout. Existing browser test pages remain available under `tests/`.
