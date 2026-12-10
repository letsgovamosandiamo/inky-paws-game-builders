"""Run with Playwright and an installed Chromium or WebKit engine."""
import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

BUILDER = Path(__file__).resolve().parents[1] / "builders/escape-the-wall/index.html"
# Different aspect ratios and asymmetric padding expose wrapper-based positioning.
HAPPY = [160, 100, [[46, 20, 31, 42], [48, 48, 77, 37]]]
SCARED = [90, 130, [[21, 33, 15, 23], [23, 56, 45, 60]]]
ROCK = [200, 120, [[0, 8, 54, 34], [54, 8, 88, 97], [142, 8, 58, 60]]]

OBSERVE = """parts => {
    window.samples = [];
    window.sampleScene = () => {
        const wrap = document.getElementById('hero-wrap');
        const rock = document.getElementById('wall-image').getBoundingClientRect();
        const box = wrap.getBoundingClientRect();
        const afraid = document.getElementById('hero').classList.contains('hero-scared');
        const [width, height, rects] = afraid ? parts[1] : parts[0];
        const scale = Math.min(box.width / width, box.height / height);
        const origin = box.left + (box.width - scale * width) / 2;
        const top = box.bottom - scale * height;
        const pieces = rects.map(([x,y,w,h]) => [origin+x*scale, origin+(x+w)*scale, top+y*scale]);
        const [rw,rh,rockRects] = parts[2];
        const gaps = [];
        for (const [left,right,head] of pieces) {
            for (const [x,y,w,h] of rockRects) {
                if (Math.min(right, (x+w)/rw*rock.width) - Math.max(left, x/rw*rock.width) > .01) {
                    gaps.push(head - (rock.top + (y+h)/rh*rock.height));
                }
            }
        }
        return {
            left:Math.min(...pieces.map(rect => rect[0])),
            right:Math.max(...pieces.map(rect => rect[1])),
            gap:gaps.length ? Math.min(...gaps) : null,
            width:innerWidth,
            dash:dashing,
            moving:!!sceneFrame,
            remaining:round.remaining,
            end:!document.getElementById('screen-end').classList.contains('hidden')
        };
    };
    function record(){
        const sample = sampleScene();
        if (samples.length < 600) samples.push(sample);
        if (!sample.end) requestAnimationFrame(record);
    }
    requestAnimationFrame(record);
}"""


def run_rounds(game):
    game.locator("#screen-start button").click()
    game.wait_for_function("wallProfile?.bottom && sprites.size === 2")
    game.evaluate(OBSERVE, [HAPPY, SCARED, ROCK])
    sample = lambda: game.evaluate("sampleScene()")
    assert abs(sample()["left"]) < 1, sample()
    assert sample()["gap"] > 30, sample()

    def answer(text, terminal=False):
        game.get_by_role("button", name=text, exact=True).click()
        if not terminal:
            game.wait_for_function("!isBusy && !sceneFrame")

    answer("Correct")
    first = sample()
    assert first["left"] > 5 and first["remaining"] == 5, first
    answer("Wrong")
    current = sample()
    assert abs(current["left"] - first["left"]) < 1 and current["remaining"] == 3, current
    answer("Correct")
    current = sample()
    assert current["left"] > first["left"] + 5 and current["remaining"] == 2, current
    answer("Correct", terminal=True)
    expect(game.locator("#end-title")).to_have_text("Fixture win")
    samples = game.evaluate("samples")
    at_edge = [s for s in samples if s["remaining"] == 1 and not s["dash"] and not s["end"]
               and abs(s["right"] - s["width"]) < 1]
    assert at_edge and any(1 <= s["gap"] <= 3 for s in at_edge), at_edge
    assert any(s["left"] >= s["width"] and not s["end"] for s in samples), samples[-5:]
    assert sample()["left"] >= sample()["width"], sample()

    game.locator("#screen-end button").click()
    game.evaluate(OBSERVE, [HAPPY, SCARED, ROCK])
    assert abs(sample()["left"]) < 1, sample()
    for _ in range(2):
        answer("Wrong")
    answer("Wrong", terminal=True)
    expect(game.locator("#end-title")).to_have_text("Fixture loss")
    samples = game.evaluate("samples")
    assert any(s["remaining"] == 0 and not s["end"] and s["gap"] is not None
               and s["gap"] <= -5 for s in samples), samples[-5:]


def run(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 950})
    context.route("http*://**/*", lambda route: route.abort())
    editor = context.new_page()
    editor.goto(BUILDER.as_uri())
    art = editor.evaluate("""parts => parts.map(([w, h, rects], index) => {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = index === 2 ? '#777122' : '#a62f36';
        rects.forEach(rect => ctx.fillRect(...rect));
        return canvas.toDataURL('image/png');
    })""", [HAPPY, SCARED, ROCK])
    state = {"theme": "custom", "settings": {
        "s-char-pos-x": "50", "s-rules-enabled": False, "s-lang": "EN",
        "s-mistakes": "1", "s-random-order": False,
        "s-anim-idle": "none", "s-anim-correct": "none", "s-anim-wrong": "none",
        "s-char-happy-url": art[0], "s-char-scared-url": art[1], "s-wall-url": art[2],
        "s-txt-win": "Fixture win", "s-txt-lose": "Fixture loss",
    }, "tasks": [{"type": "choice", "q": f"Question {i}", "correct": "Correct", "wrongs": "Wrong"}
                 for i in range(1, 4)]}
    editor.locator("#json-upload-input").set_input_files({
        "name": "legacy.json", "mimeType": "application/json", "buffer": json.dumps(state).encode()
    })
    expect(editor.locator("#s-char-pos-x")).to_have_value("0")
    publisher = editor.locator('[data-inky-publish="escape-the-wall"]')
    publisher.get_by_role("button", name="Get iframe").click()
    field = publisher.locator("textarea")
    expect(field).to_be_visible()
    iframe = field.input_value()
    host = context.new_page()
    for width, height in ((1000, 560), (360, 420)):
        for exported in (False, True):
            if exported:
                host.set_viewport_size({"width": width, "height": height})
                host.set_content("<style>html,body{margin:0;height:100%}</style>" + iframe)
                game = host.frames[-1]
            else:
                editor.evaluate("""([w,h]) => {
                    setPreviewTab('start');
                    const frame = document.getElementById('preview-frame');
                    frame.style.cssText = 'width:'+w+'px;height:'+h+'px;max-width:none;flex:none';
                }""", [width, height])
                game = editor.locator("#preview-frame").content_frame
            print(f"{'iframe' if exported else 'preview'} {width}×{height}", flush=True)
            # Use the play document once the sandboxed export's loader has run.
            if not exported:
                expect(game.locator("#screen-start button")).to_be_visible()
                game = editor.frames[-1]
            run_rounds(game)
    context.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", default="chromium", choices=("chromium", "webkit"))
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = getattr(playwright, args.engine).launch()
        run(browser)
        browser.close()
    print(f"{args.engine}: runner and ceiling checks passed")
