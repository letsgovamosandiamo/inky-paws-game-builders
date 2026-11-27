# Evolution Builder New

Independent copy of `../evolution/`. All game code, assets, fonts and licenses are local copies. Only builder identity and gallery numbering differ. The stable site shell stylesheet `../flying-quiz/css/builder.css` remains shared. Edit this folder for experiments; do not modify the original.

---

# Evolution Builder (07)

Open `index.html` directly or through the gallery. No server, package installation or build step is needed. Attribution to Alina Pogudina / @ELT_workshop is retained. `source-original.txt` preserves the exact supplied source; decode HTML entities once to run the reference.

## Customization

- One to seven evolution stages; editable stage names and images. The original stage-count selector adds stages, and delete buttons shift later stages forward.
- Mixed task cards with add/edit/delete, plus the supplied bulk text editor. Single choice: `correct | wrong`; typed answer: one answer; multiple correct answers: `+correct | +correct | -wrong`; matching: `left:right | left:right`.
- At least two questions per stage. Victory still occurs after two correct answers for each configured stage; extra questions do not extend the original progression.
- Start title/button, task prompts/instructions, DNA/progress labels, evolution popup text, win/lose messages and eight interface languages.
- All original fonts, text sizes, neon/panel/image/popup colors, character scale and pulse effect.
- DNA emoji/text/image, background, life icons, stage artwork and optional ending images.
- One to ten lives, optional 3–60 second timer, sound, day/night cycling and question randomization.
- Reset, live preview, restart/fullscreen/pop-out, editable project JSON, independent HTML download and iframe copy.

## Fidelity and necessary source repair

`js/game-template.js` reuses the supplied HTML, CSS and game JavaScript. The DNA gate, synthesized sounds, sparks, answer shuffling, progress steps, two-answer evolution threshold, modal acknowledgement, retry delays and behavior, day/night cadence, heart feedback, endings, fireworks, replay and responsive layout are retained. There is no separate numeric score beyond question and stage progression. Narrow-screen layout retains the original game’s proportions and limitations.

**The supplied source calls `startTimer()` in `loadQuestion()` and after a retry but never defines it.** This throws a ReferenceError even when the timer is disabled. The integration adds that missing function: it does nothing when disabled; when enabled it counts down using the existing seconds setting and timer bar, applies the existing warning style in the last five seconds, and routes expiration through the original wrong-answer handler (one life lost, retry while lives remain). This countdown/expiry behavior is inferred from the supplied settings and existing handlers; it cannot be compared to a working timer implementation in the source. No other game mechanics are replaced.

Other adaptations are builder-only or necessary for safe export: text uses JSON/HTML escaping, assets are embedded, incomplete questions and ambiguous matching labels are validated, and scale edits regenerate the same document used for export. The source’s scale control mutated only the live iframe; both preview and export now reflect the setting. Uploaded animated GIFs retain their bytes. Editor colors follow Inky Paws; game colors remain those of the original.

## Export and assets

The iframe uses `srcdoc` and `sandbox="allow-scripts"`, with no external `src` or dependency on the builder runtime. Its default height is 700px and can be adjusted in the copied code. Preview and HTML download use the exact same game document as the decoded srcdoc attribute. All eight original images and the selected font families are embedded. Font license notices accompany the export and are preserved under `assets/font-licenses/`.

Custom image URLs can be previewed, but must be embedded with **Embed image URL** or replaced by a file upload before exporting. Hosts that block cross-origin downloads require the file upload route. Original upload limits are retained: 5 MB for backgrounds, 2 MB for other images. Supported formats are PNG, JPEG, GIF, WebP, AVIF and BMP. Large embedded assets produce large embed code; destination platforms may impose size limits.

Genially compatibility depends on its acceptance of srcdoc and scripts. No authenticated Genially session was tested. No hosted URL export or publishing step is introduced.

## Implementation and checks

- `index.html`, `css/builder.css`: supplied editing controls in the site shell.
- `js/original-editor.js`: original task parser, stage controls and project format.
- `js/game-template.js`: original game with safe serialization, inline fonts and documented timer repair.
- `js/app.js`: task cards, validation, media, reset, preview and exports.
- `assets/bundle.js`: original images and font binaries as data URLs.

Run `python tests/evolution.test.py` from the repository with Playwright and Chromium installed. It covers all four answer modes and retry paths, the full seven-stage journey, stage transitions, day/night, sound toggle, timer expiry, loss/replay, custom content and hostile text, uploads, project round-trip, HTML download, independent sandboxed offline export, original/generated screenshot comparisons (animations frozen equally), and mobile layout. Existing builder regression pages remain in `tests/`.
