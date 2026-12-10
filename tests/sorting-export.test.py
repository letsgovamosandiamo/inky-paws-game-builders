"""Sorting export integration test. Run with Playwright and installed Chromium or WebKit."""
import argparse
from base64 import b64decode
from html import escape
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

BUILDER = Path(__file__).resolve().parents[1] / "builders/sorting-game-builder/index.html"
SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="10" height="10" fill="red"/></svg>'
ORIGIN = "https://images.example.test"
GENIALLY_IMAGE = "https://compressed-images.genially.com/img/012345abcdef/01234567-89ab-cdef.png"
RENDITION = GENIALLY_IMAGE + "/format=webp,quality=90"


def browser_context(browser, mobile=False):
    context = browser.new_context(viewport={"width": 390, "height": 844} if mobile else {
        "width": 1280, "height": 800
    }, has_touch=mobile)
    def serve(route):
        if route.request.url == GENIALLY_IMAGE:
            route.fulfill(status=302, headers={"location": ORIGIN + "/denied"})
        elif route.request.url == ORIGIN + "/denied":
            route.fulfill(status=403)
        elif route.request.resource_type == "image" or route.request.url.startswith((ORIGIN, RENDITION)):
            route.fulfill(content_type="image/svg+xml", body=SVG,
                          headers={"access-control-allow-origin": "*"})
        else:
            route.abort()
    context.route("https://**/*", serve)
    return context


def exported_images(game):
    game.wait_for_function("""() => [...document.images].filter(i => i.getAttribute('src'))
        .every(i => i.complete && i.naturalWidth > 0)""")
    expect(game.locator("#imageLoadWarning")).to_be_hidden()
    return game.locator("img[src]").evaluate_all("(images) => images.map(i => i.getAttribute('src'))")


def verify_game(game):
    game.locator("#startBtn").click()
    expect(game.locator("#startScreen")).to_be_hidden()
    game.wait_for_function("document.querySelector('#timeVal').textContent !== '00:45'")
    def drag(category, basket):
        game.evaluate("""([category, basket]) => {
            const item = document.querySelector('.item[data-c="' + category + '"]');
            const start = item.getBoundingClientRect();
            const end = document.querySelector('.bin[data-t="' + basket + '"]').getBoundingClientRect();
            const send = (target, type, x, y) => target.dispatchEvent(new PointerEvent(type, {
                bubbles: true, cancelable: true, pointerType: 'touch',
                pointerId: 1, clientX: x, clientY: y
            }));
            send(item, 'pointerdown', start.x + start.width / 2, start.y + start.height / 2);
            send(window, 'pointermove', end.x + end.width / 2, end.y + end.height / 2);
            send(window, 'pointerup', end.x + end.width / 2, end.y + end.height / 2);
        }""", [category, basket])

    drag(1, 2)
    expect(game.locator("#lives-container .heart:not(.lost)")).to_have_count(2)
    expect(game.locator(".returning")).to_have_count(0)
    drag(1, 1)
    drag(2, 2)
    expect(game.locator("#s")).to_have_text("14")
    expect(game.locator("#end")).to_be_visible()
    game.locator("#end button").click()
    expect(game.locator("#startBtn")).to_be_visible()


def run(browser, directory):
    context = browser_context(browser)
    editor = context.new_page()
    editor.set_default_timeout(8000)
    editor_errors = []
    editor.on("pageerror", lambda error: editor_errors.append(str(error)))
    editor.goto(BUILDER.as_uri(), wait_until="domcontentloaded")
    editor.wait_for_function("window.__LAST_IFRAME__")
    urls = {name: f"{ORIGIN}/{name}.svg?first=1&literal=&quot;&cash=$&"
            for name in ("task", "basket", "start", "bg", "score", "lives", "timer", "mask")}
    urls["basket"] = GENIALLY_IMAGE
    editor.evaluate("""urls => {
        const fields = { b1I:'basket', startButtonImage:'start', bg:'bg',
            sIco:'score', lIco:'lives', timerIconUrl:'timer', itemMask:'mask' };
        for (const [id, key] of Object.entries(fields)) document.getElementById(id).value = urls[key];
        const rows = document.querySelectorAll('.task-row');
        rows.forEach((row, index) => {
            row.querySelector('.task-word').value = index === 0 ? 'Test $&' : 'Second';
            row.querySelector('.task-image-url').value = index === 0 ? urls.task : '';
            row.querySelector('.task-category').value = index === 0 ? '1' : '2';
            delete row.dataset.localImage;
            if (index > 1) row.remove();
        });
        for (const id of ['shuffleCardsEnabled','randomScoreEnabled','streakEnabled']) {
            document.getElementById(id).checked = false;
        }
        for (const id of ['startPageEnabled','timerEnabled']) document.getElementById(id).checked = true;
        document.getElementById('transparentBg').checked = false;
        document.getElementById('timeLimit').value = '45';
        document.getElementById('livesCount').value = '3';
        document.getElementById('gameMode').value = 'return';
        document.getElementById('correctScore').value = '7';
        syncTasksToHidden();
        window.copyTextReliably = async () => false;
    }""", urls)
    editor.locator("#insertProjectBtn").click()
    expect(editor.locator("#projectEmbedModal")).to_be_visible()
    iframe = editor.locator("#projectIframeCode").input_value()
    assert all(url not in iframe for url in urls.values())
    editor.locator("#projectEmbedCloseX").click()
    with editor.expect_download() as result:
        editor.locator("#saveProjectBtn").click()
    external_file = directory / "external.html"
    result.value.save_as(external_file)

    fresh = browser.new_context(viewport={"width": 390, "height": 844}, has_touch=True)
    fresh.route("http*://**/*", lambda route: route.abort())
    frame_host = fresh.new_page()
    frame_host.set_content('<iframe sandbox="allow-scripts" srcdoc="'
                           + iframe.split('srcdoc="', 1)[1])
    package = frame_host.frames[1].locator("#sortingImageData").evaluate("node => JSON.parse(node.textContent)")
    sources = exported_images(frame_host.frames[1])
    assert all(src.startswith("data:image/") for src in sources)
    assert len(package) == 9
    nested = fresh.new_page()
    nested.set_content('<iframe sandbox="allow-scripts" srcdoc="' + escape(iframe, quote=True) + '"></iframe>')
    exported_images(nested.frames[-1])
    standalone = fresh.new_page()
    standalone.goto(external_file.as_uri())
    exported_images(standalone)
    state = standalone.locator("#katProjectState").evaluate("node => JSON.parse(node.textContent)")
    assert state["controls"]["items"]["value"].startswith("Test $&")
    assert urls["task"] in state["controls"]["items"]["value"]
    for selector in ("body", ".item"):
        assert "data:image/svg+xml;base64," in standalone.locator(selector).first.evaluate(
            "e => getComputedStyle(e).backgroundImage")
    for version in (1, 2):
        legacy = {"format": "kat-sorting-game-project", "version": version,
                  "controls": {"items": {"value": "Old project | 1 | " + urls["task"]}}}
        if version == 2:
            legacy["assetEncoding"] = "single-copy-v1"
            legacy["assets"] = {"old_asset": "data:image/svg+xml,%3Csvg%20xmlns='http://www.w3.org/2000/svg'/%3E"}
            legacy["controls"]["items"]["value"] = "Old project | 1 | katasset://old_asset"
        fresh_editor = context.new_page()
        fresh_editor.goto(BUILDER.as_uri(), wait_until="domcontentloaded")
        fresh_editor.locator("#projectFileInput").set_input_files({
            "name": "old.json", "mimeType": "application/json", "buffer": json.dumps(legacy).encode()})
        expect(fresh_editor.locator(".task-word").first).to_have_value("Old project")
        if version == 2:
            assert fresh_editor.locator(".task-row").first.get_attribute("data-local-image") == legacy["assets"]["old_asset"]
        fresh_editor.close()
    local_host = fresh.new_page()
    local_host.set_content(iframe)
    verify_game(local_host.frames[1])
    denied = fresh.new_page()
    denied.set_content('<meta http-equiv="Content-Security-Policy" content="img-src \'none\'">' + iframe)
    expect(denied.frame_locator("iframe").locator("#imageLoadWarning")).to_be_visible()
    fresh.close()

    png = "iVBORw0KGgoAAAANSUhEUgAAABQAAAAKCAYAAAC0VX7mAAAAGUlEQVR4nGP4z8DwnxjMQCwYNXDUwOFoIADSeMc5D5IKoAAAAABJRU5ErkJggg=="
    webp = "UklGRl4AAABXRUJQVlA4WAoAAAAQAAAAEwAACQAAQUxQSBQAAAABDzD/ERGCTMBio39mtwYR/Y+VC1ZQOCAkAAAAsAIAnQEqFAAKAD5tLJFFpCKhmAQAQAbEtIAAPZAAAP77nMAA"
    for field, mime, payload in (("startButtonImage", "image/png", png), ("b1I", "image/webp", webp)):
        picker = editor.locator(f"#{field} + .asset-upload-row input[type=file]")
        picker.set_input_files({"name": "asset." + mime.split("/")[1], "mimeType": mime,
                                "buffer": b64decode(payload)})
        editor.wait_for_function("id => document.getElementById(id).value.startsWith('data:image/')", arg=field)
    local_assets = editor.evaluate("""() => [startButtonImage.value, b1I.value]""")
    editor.evaluate("""([png, webp]) => {
        for (const id of ['bg','sIco','timerIconUrl','itemMask']) document.getElementById(id).value = png;
        for (const id of ['lIco','b2I']) document.getElementById(id).value = webp;
        document.querySelectorAll('.task-row').forEach((row, index) => {
            row.dataset.localImage = index === 0 ? png : webp;
            row.querySelector('.task-image-url').value = '';
        });
        syncTasksToHidden();
    }""", local_assets)
    with editor.expect_download() as result:
        editor.locator("#saveProjectBtn").click()
    uploaded_file = directory / "uploaded.html"
    result.value.save_as(uploaded_file)
    editor.locator("#insertProjectBtn").click()
    uploaded_embed = editor.locator("#projectIframeCode").input_value()
    editor.locator("#projectEmbedCloseX").click()
    editor.locator("#projectFileInput").set_input_files(uploaded_file)
    expect(editor.locator("#startButtonImage")).to_have_value(local_assets[0])
    editor.locator("#startButtonImage + .asset-upload-row input[type=file]").set_input_files({
        "name": "broken.png", "mimeType": "image/png", "buffer": b"invalid"
    })
    expect(editor.locator("#startButtonImage + .asset-upload-row .asset-upload-status")).not_to_be_empty()
    editor.wait_for_function("pendingImageUploads === 0")
    assert editor.locator("#startButtonImage").input_value() == local_assets[0]
    # An earlier preview substituted a bundled image for this exact URL.
    old_fallback = "https://cdn-icons-png.flaticon.com/512/11726/11726053.png"
    editor.route(old_fallback, lambda route: route.fulfill(status=403, body="Forbidden"))
    uncors = ORIGIN + "/no-cors.svg"
    editor.route(uncors, lambda route: route.fulfill(content_type="image/svg+xml", body=SVG)
                 if route.request.resource_type == "image" else route.abort("failed"))
    for src in (old_fallback, "blob:https://example.test/gone", "data:image/png;base64,invalid", uncors):
        editor.eval_on_selector("#startButtonImage", "(e, src) => { e.value = src; }", src)
        with editor.expect_event("dialog") as dialog:
            editor.locator("#insertProjectBtn").evaluate("button => setTimeout(() => button.click(), 0)")
        assert "Start button" in dialog.value.message
        dialog.value.accept()
        editor.evaluate("build()")
        preview_image = editor.frame_locator("#game-preview").locator("#startBtn img").last
        expect(preview_image).to_have_attribute("src", src)
    assert not editor_errors, editor_errors
    context.close()

    offline = browser.new_context()
    offline.route("http*://**/*", lambda route: route.abort())
    standalone = offline.new_page()
    standalone.goto(uploaded_file.as_uri())
    assert all(src.startswith("data:image/") for src in exported_images(standalone) if src)
    frame_host = offline.new_page()
    frame_host.set_content(uploaded_embed)
    game = frame_host.frames[1]
    assert all(src.startswith("data:image/") for src in exported_images(game) if src)
    assert game.locator("#startBtn img").last.evaluate("""async img => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        return img.naturalWidth === 2 * img.naturalHeight &&
            ctx.getImageData(img.naturalWidth - 1, 0, 1, 1).data[3] === 0;
    }""")
    offline.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--engine", choices=["chromium", "webkit"], default="chromium")
    args = parser.parse_args()
    with sync_playwright() as playwright, TemporaryDirectory() as directory:
        browser = getattr(playwright, args.engine).launch()
        run(browser, Path(directory))
        browser.close()
    print(f"{args.engine}: Sorting export tests passed")
