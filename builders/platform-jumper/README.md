# Platform Jumper

Open `index.html` directly or choose Builder 04 from the gallery. No server, build step, account or backend is required. Preview Game restarts the actual game using the current valid settings; valid edits also update automatically. Incomplete questions preserve the previous preview and block HTML export.

Each question occupies a platform. A correct answer jumps to the next platform and scrolls the world. A wrong answer falls then retries the same question. Endless mode permits unlimited mistakes; Lives mode deducts one life and ends at zero. The final correct answer lands on a finish platform before victory. Restart clears transitions/audio and reshuffles if enabled. Reduced-motion preferences shorten movement.

Add, duplicate, delete or move cards, with 2–6 choices and one correct answer each. Questions can have uploaded images. Upload PNG/JPEG/GIF/WebP/AVIF/BMP images (5 MB each) and common audio formats (12 MB each). Character and victory GIFs keep their animation. Optional sound slots cover start, correct, wrong, jump, fall and victory. Uploaded bytes are embedded in JSON and HTML; URLs remain external dependencies. Save JSON to retain editable work; no automatic storage. Imports accept only this builder's versioned format (up to 200 questions, 256 MB project files).

Settings include vertical/horizontal movement, lives, shuffle, platform randomization, platform and character dimensions, start position, jump/fall timing and distance, parallax, question/answer/image positions, colors, five bundled fonts, glow, transparent background, end text and victory effects. Coordinates use a responsive stage (900 × 600 desktop, 480 × 600 phone); question controls use viewport percentages. Resize retains progress. Extreme custom positions can overlap other elements: use the phone preview before sharing.

Download HTML creates a standalone game containing runtime, styles, uploaded media and the selected font. The five fonts are vendored under SIL Open Font Licenses in `assets/fonts/`; exported fonts require no remote requests.

For Genially: download HTML, publish that file on GitHub Pages (for example `games/my-jumper.html`), paste its public HTTPS URL in the builder and copy iframe code. The iframe targets only the finished game. Copying does not publish files. Replace the published HTML after edits. Transparent mode hides the game scenery/background, allowing the embedding page to show through; question panels and overlays stay visible.

## Structure

- `js/project.js`: schema, limits, defaults and validation.
- `js/editor.js`, `js/app.js`: isolated editor and live preview.
- `js/media.js`: uploads and URL controls.
- `js/game-runtime.js`, `js/game-styles.js`: independent gameplay and presentation.
- `js/export.js`: JSON loading, HTML/download and iframe utilities.
- `assets/fonts/`: bundled fonts and licenses.

Browser checks: `../../tests/platform-jumper.test.html` and `../../tests/jumper-interface.test.html`.
