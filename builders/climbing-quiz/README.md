# Climbing Quiz Builder

Open `index.html` locally or choose Builder 05 from the gallery. Everything is static and works below the `/inky-paws-game-builders/` repository path. The four existing builders are untouched.

## Climbing and camera

The game maintains a 600 × 900 portrait canvas, scaled uniformly to fit the browser or iframe. Its route viewport is 600 × 455. Questions and answers stay readable outside the moving route. Start position, character size and horizontal placement are configurable.

One persistent world contains all destination points and the connecting path. Each question defines the next destination's horizontal position and optional spacing override; otherwise it uses the global movement distance. Alternate left/right and Center all buttons arrange destinations. There is no fixed question-count or answer-count cap (at least two choices per question).

A correct answer interpolates the character upward while animating the camera offset. Movement and scroll durations are separate. The camera begins with the chosen scroll amount, then clamps to keep the destination in a safe visible area; even a zero scroll amount eventually follows the character as it approaches the viewport edge. The same background image is moved with the route, never replaced between questions. Tall images start aligned to the bottom, with configurable fit, scale and vertical offset.

Continue mode animates a slip and recovery on the same question with unlimited attempts. Lives mode deducts one life, retries the same question, and on the final mistake animates a larger fall outside the route before Game Over. Correct answers never deduct lives. The final correct answer completes its climb before the victory screen and effect. Restart cancels pending animation and audio, resets camera and lives, and returns to the start screen. Reduced-motion preferences shorten movement.

## Media and sharing

Upload a character PNG/GIF/WebP or another supported raster image. Animation/transparency are preserved because original uploaded bytes are stored as Data URLs, not converted through canvas. The default character is a neutral arrow marker, not a specific animal or person.

Optional uploads include the tall route background, each question's image, start image/background, victory image/GIF, Game Over image/GIF, and five sound events. Images up to 5 MB and common audio formats up to 12 MB per upload are supported. URLs are also available but remain external dependencies. System font choices use the device's installed fonts and fallbacks.

Save project downloads editable JSON. Load restores the questions, settings and embedded media. Save regularly: there is no autosave. JSON and HTML downloads have a 256 MB practical file-size limit; question count itself is not capped.

Download Game HTML creates a single document containing the configuration, uploaded media, styles and runtime. It requires no editor, server, utility file or stylesheet. For Genially, upload the HTML to GitHub Pages, enter its public HTTPS `.html` URL, then Copy iframe. The iframe opens only the finished game. Copying does not publish or upload files; re-upload HTML after edits.

Transparent mode removes the route background and outer frame fill so the host page can show through. Question panels, points, overlays and uploaded start backgrounds remain visible.

## Limitations

The uploaded route image is finite. Use a sufficiently tall image or increase its scale for long journeys; beyond its top, the base scene shows. No automatic tiling/replacement distorts the scene. Large media/question collections consume more memory and make larger exports. Very small iframes uniformly shrink the game; use a tall iframe for classroom readability. Linked media requires its host to remain available. The builder does not upload to GitHub automatically.

## Files

- `js/project.js`: versioned data model, defaults and validation.
- `js/editor.js`: question cards, route points and settings.
- `js/game-runtime.js`, `js/game-styles.js`: independent game.
- `js/export.js`: standalone document assembly.
- `js/app.js`: initializes reusable media/editor utilities.
- `css/builder.css`: imports the established editor stylesheet and adds route controls.
- `../../js/shared/`: reusable media controls, project-file helpers and editor shell. Existing builders keep their original code.

Checks: `../../tests/climbing-quiz.test.html` and `../../tests/climb-interface.test.html`.

## Local verification

The 95 browser checks across the new builder, gallery, Flying Quiz, Slot Machine and Platform Jumper passed both under `file://` and a repository-prefixed HTTP path. Separate offline-export checks verified the five-question journey, actual animated GIF playback, tall-background scrolling, question images, uploaded audio, victory media, fullscreen and pop-out.

A read-only smoke check found two pre-existing inline JavaScript parse errors (`Unexpected token '&'`) in Board Game Fight. Its page and gallery link are present; all its files were left unchanged. This addition does not claim to repair that builder's existing gameplay.
