# Construction / Builder

Open `index.html` directly or through the gallery. Based on «Строитель» by Ольга Куцепалова; original attribution remains visible and `source-original.txt` archives the supplied source.

## Questions

Paste one question per line into either or both bulk input areas, then use **Add / Update Questions**. Preview also updates automatically.

- **Multiple Choice:** `Question | Correct Answer | Wrong Answer 1 | Wrong Answer 2 | Wrong Answer 3`. Use 2–4 answer options; the correct answer is entered first and shuffled during gameplay.
- **Type the Answer:** `Question | Correct Answer`. Enter or the Submit/Check button submits; comparison ignores capitalization and surrounding spaces.

Empty lines and spaces around separators are ignored. Errors identify the input area and physical line number. Empty fields, duplicate answer options, incorrect field counts, and board overflow block export. The valid question count remains visible. There are no dictionary, definition, accepted-form, or hint controls.

Each session shuffles the combined question pool. Discovering a task draws the next unseen question. Skipped questions become available for repeat attempts once all questions have been presented. Correct answers collect finds and advance the original progress and victory conditions. Wrong submissions deduct exactly one life; no letters or clues are revealed.

## Preserved controls and gameplay

Title, subtitle, instruction text, find/progress/victory labels, seven interface languages, board sizes 6/8/10/12, progress segments, and the original 16 remaining artwork slots remain configurable. Uploaded PNG/JPEG/WebP/GIF images are embedded without conversion (4 MB limit).

Movement, task placement excluding the bottom-left start, timer, sounds, animations, scoring, artwork and victory/replay retain their original behavior. Lives Count is a positive whole number (default 3). Zero lives displays the existing Game Over screen; Try Again resets lives, board, timer, progress and question order. Restart cancels pending feedback callbacks.

Save/load JSON projects, reset, preview restart/fullscreen/pop-out, standalone HTML download and self-contained `iframe srcdoc` export remain available. Both original scrolling and fitted 16:9 layouts use the same game document. No external question database or runtime dependency is required.

Older projects migrate definition/context questions to Multiple Choice and typed questions to Type the Answer using their first accepted answer. Dictionary data, definition/hint annotations and dictionary artwork are discarded. Migrated content must satisfy the new field/option limits; errors identify rows requiring correction. Missing legacy Lives Count defaults to 3.

## Verification

Run `questions.test.py` with Python, Playwright and Chromium. `lives.test.py` runs the same suite. Coverage includes bulk parsing, physical line errors, mixed types, answer shuffling and correctness, keyboard submission, duplicate submission guards, five consecutive mistakes without hints, configured lives, Game Over/restart, skipped-question scheduling, victory, saved/legacy projects and offline independent iframe exports in both layouts. The repository's earlier construction fidelity suite targets the retired vocabulary interface.
