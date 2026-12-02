# Tic-Tac-Toe Builder

Open [the builder](index.html) from the gallery or serve this repository as a static website. The editor, preview and exported game also work locally without an internet connection.

- **Layout.** Choose Contain to show the whole image or Cover to fill the canvas. Drag the top-left handle to move a layer and the bottom-right handle to resize it. Focus a handle and use the arrow keys for 1% adjustments, or press Shift with an arrow key for 5% adjustments. Layout uses percentages of a fixed 16:9 canvas.
- **Artwork.** Upload PNG, JPG or WebP backgrounds. Use PNG or WebP for characters and markers. Each upload can be up to 5 MB. The two character slots sit independently in front of or behind the board. The two token slots scale uploaded images to fit their cells.
- **Questions.** Add a question with the form or paste pipe-separated lines. Use `Prompt|Correct answer|Incorrect answer` for multiple choice and `Prompt|Correct answer` for short answer. Edit or delete lines directly. Use the question set import and export buttons to reuse a bank without changing any artwork. Theme files work the same way for visuals.
- **Gameplay.** Teacher Mode shows the prompt and expected answer for oral play. Student Mode shuffles multiple-choice options and checks short answers after trimming spaces and ignoring case. Incorrect answers normally pass the turn. Set **Keep the turn** for another attempt. Optional lives are counted per team. At zero, choose to award the win to the other team or clear the team’s squares, refill its lives and pass the turn.
- **Projects.** Save or export a JSON file with the settings, question bank and embedded artwork. Load the file to continue editing. Duplicate Project downloads and opens a separate copy.
- **Download HTML.** Downloads the standalone playable game for use offline.
- **Get iframe.** Generate self-contained iframe code from the same game as the HTML download. Use **Preview iframe** to check it and **Copy iframe** to paste it into a platform that supports scripted `srcdoc` embeds. Uploaded assets in the HTML stay embedded. Third-party media URLs remain linked.

The Thanksgiving Woodland preset uses original generated autumn artwork. Upload your own illustration in **Background & theme** to use it with the preset’s existing board and character settings.

Open [the browser checks](../../tests/tic-tac-toe.test.html) through a local static server to verify gameplay, project files, and iframe resizing.
