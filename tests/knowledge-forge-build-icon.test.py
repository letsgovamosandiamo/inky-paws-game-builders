"""Verify the BUILD icon controls, project migration, and all export formats."""
import argparse
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

WEBP = base64.b64decode(
    "UklGRmIAAABXRUJQVlA4WAoAAAAQAAAABwAABQAAQUxQSAwAAAABDzD/ERFieCL6Hx5WUDggMAAAANABAJ0BKggABgABQCYlqAJ0RwB/AASAAP7vZJf+dhMbP/0yxs//EOrwP6HVmwAAAA=="
)
SVG = b'<svg xmlns="http://www.w3.org/2000/svg" width="30" height="12"><rect x="3" y="2" width="22" height="8" fill="#137abe"/></svg>'


def project_file(editor, directory, project):
    filename = directory / "icon-project.json"
    filename.write_text(json.dumps(project))
    editor.locator("#fileInput").set_input_files(filename)


def preview(editor):
    return editor.frame_locator("#previewFrame")


def verify_image(frame, dimensions, transparent, color=None, play=False, vector=False):
    icon = frame.locator("#anvilBtn img")
    expect(icon).to_be_visible()
    data = icon.evaluate("""async image => {
      await image.decode();
      const button = image.parentElement;
      const r = image.getBoundingClientRect(), b = button.getBoundingClientRect();
      const c = document.createElement('canvas');
      c.width = image.naturalWidth; c.height = image.naturalHeight;
      const context = c.getContext('2d');
      context.drawImage(image,0,0);
      return {natural:[c.width,c.height], alpha:context.getImageData(0,0,1,1).data[3],
        center:[...context.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data],
        centered:Math.abs(r.left+r.width/2-b.left-b.width/2)<1 &&
          Math.abs(r.top+r.height/2-b.top-b.height/2)<1,
        padded:r.width<b.width && r.height<b.height,
        fit:getComputedStyle(image).objectFit, btn:[button.offsetWidth,button.offsetHeight],
        inline:image.src.startsWith('data:image/') };
    }""")
    assert data["inline"], data
    if vector:
        width, height = data["natural"]
        assert width > 0 and abs(height - width * dimensions[1] / dimensions[0]) <= 1, data
    else:
        assert data["natural"] == dimensions, data
    assert data["fit"] == "contain" and data["centered"] and data["padded"] and data["btn"] == [92, 92], data
    if transparent:
        assert data["alpha"] == 0, data
    if color is not None:
        assert data["center"] == color, data
    if play:
        frame.locator("#anvilBtn").evaluate("button => button.click()")
        expect(frame.locator("#board .filled")).to_have_count(1)


def apply_theme(editor, theme):
    editor.locator(f'button[onclick="applyTheme(\'{theme}\')"]').click()
    if editor.locator("#edConfirmOverlay").evaluate("el=>el.classList.contains('show')"):
        editor.locator("#edConfirmOkBtn").click()
    editor.wait_for_function("(theme) => config.themeId === theme", arg=theme)


def check_exports(context, editor, directory, dimensions, color):
    with editor.expect_download() as output:
        editor.locator('button[onclick="downloadGame()"]').click()
    path = directory / "icon-game.html"
    output.value.save_as(path)
    output_page = context.new_page()
    output_page.route("http://**/*", lambda route: route.abort())
    output_page.goto(path.as_uri(), wait_until="domcontentloaded")
    verify_image(output_page.main_frame, dimensions, True, color, play=True)
    output_page.close()

    for button, mode in [
        ("#copyGeniallyBtn", "srcdoc"),
        ("#copyGeniallyBtn", "data"),
        ("#copyLightweightGeniallyBtn", "srcdoc"),
    ]:
        editor.evaluate("""mode => {
          window.copied=null; document.getElementById('cfgEmbedMode').value=mode;
        }""", mode)
        editor.locator(button).click()
        editor.wait_for_function("window.copied")
        code = editor.evaluate("window.copied")
        assert code.startswith('<iframe srcdoc="' if mode == "srcdoc" else '<iframe src="data:')
        host = context.new_page()
        host.route("http://**/*", lambda route: route.abort())
        host.set_content(code.replace("<iframe ", '<iframe sandbox="allow-scripts" ', 1),
                         wait_until="domcontentloaded")
        frame = host.locator("iframe").element_handle().content_frame()
        verify_image(frame, dimensions, True, color, play=True)
        host.close()


def run(engine, url, directory):
    with sync_playwright() as playwright:
        browser = getattr(playwright, engine).launch()
        context = browser.new_context(viewport={"width": 1500, "height": 960})
        context.route("https://**/*", lambda route: route.abort())
        errors = []
        context.on("weberror", lambda error: errors.append(error.error.message))
        editor = context.new_page()
        editor.goto(url.rstrip("/") + "/builders/knowledge-forge/index.html", wait_until="domcontentloaded")
        selector = editor.locator("#cfgAnvilIconSource")
        expect(selector).to_have_value("theme")
        expect(preview(editor).locator("#anvilBtn")).to_have_text("🔨")

        legacy = editor.evaluate("""() => {
          const p=sampleConfig();
          Object.assign(p,{title:'Legacy Winter',themeId:'winter', showIntro:false, useLatex:false, questions:[],
            bonusChance:0, neighborBoostChance:0, scoreBoostChance:0});
          delete p.anvilIconSource;
          delete p.anvilIcon;
          return p;
        }""")
        project_file(editor, directory, legacy)
        editor.wait_for_function("config.title === 'Legacy Winter'")
        expect(selector).to_have_value("theme")
        expect(preview(editor).locator("#anvilBtn")).to_have_text("⛄")
        project_file(editor, directory, {**legacy, "title": "Legacy override", "anvilIcon": "⭐"})
        editor.wait_for_function("config.title === 'Legacy override'")
        expect(selector).to_have_value("custom")
        expect(preview(editor).locator("#anvilBtn")).to_have_text("⭐")
        editor.get_by_role("button", name="Reset to Theme Default").click()
        expect(preview(editor).locator("#anvilBtn")).to_have_text("⛄")

        colors = [[24, 110, 172, 255], [202, 45, 123, 255], [18, 143, 75, 255]]
        images = editor.evaluate("""colors=>colors.map(color=>{
          const canvas=document.createElement('canvas');canvas.width=32;canvas.height=16;
          const c=canvas.getContext('2d');
          c.fillStyle='rgb('+color.slice(0,3).join(',')+')';c.fillRect(4,2,24,12);
          return canvas.toDataURL('image/png');
        })""", colors)
        jpeg = editor.evaluate("""() => {
          const canvas=document.createElement('canvas');canvas.width=24;canvas.height=14;
          return canvas.toDataURL('image/jpeg');
        }""")
        png = base64.b64decode(images[0].split(",")[1])
        jpg = base64.b64decode(jpeg.split(",")[1])
        editor.evaluate("""Object.defineProperty(navigator.clipboard,'writeText',{
          configurable:true, value:async text=>{window.copied=text}
        })""")
        editor.evaluate("""() => { document.getElementById('cfgAnvilLabel').value='Build it'; syncSettings(); }""")
        for name, content_type, data, dimensions, alpha in [
            ("icon.jpg", "image/jpeg", jpg, [24, 14], False),
            ("icon.svg", "image/svg+xml", SVG, [30, 12], True),
            ("icon.webp", "image/webp", WEBP, [8, 6], True),
            ("icon.png", "image/png", png, [32, 16], True),
        ]:
            selector.select_option("custom")
            editor.locator("#anvilIconFile").set_input_files({"name": name, "mimeType": content_type, "buffer": data})
            editor.wait_for_function("(type)=>config.anvilIcon.startsWith('data:'+type+';') && !imageJobs", arg=content_type)
            verify_image(preview(editor), dimensions, alpha, vector=name.endswith(".svg"))
            expect(preview(editor).locator(".anvil-label")).to_have_text("Build it")
            if name == "icon.webp":
                check_exports(context, editor, directory, dimensions, None)
        apply_theme(editor, "autumn")
        expect(selector).to_have_value("custom")
        verify_image(preview(editor), [32, 16], True, colors[0])

        def reload_json(source):
            with editor.expect_download() as saved:
                editor.locator('button[onclick="exportJSON()"]').click()
            data = json.loads(saved.value.path().read_text())
            assert data["anvilIconSource"] == source and data["anvilIcon"].startswith("data:image/")
            editor.get_by_role("button", name="Reset to Theme Default").click()
            expect(selector).to_have_value("theme")
            editor.locator("#fileInput").set_input_files(saved.value.path())
            expect(selector).to_have_value(source)
            assert editor.evaluate("config.anvilIcon") == data["anvilIcon"]

        reload_json("custom")
        verify_image(preview(editor), [32, 16], True, colors[0])
        check_exports(context, editor, directory, [32, 16], colors[0])

        editor.evaluate("""images => {
          const p=portableProject();
          p.chains=images.map((emoji,i)=>({name:'Chain '+(i+1),tiers:[{emoji,name:'Image'},{emoji:'🎁',name:'Final'}]}));
          loadForgeProject(p); render();
        }""", images)
        selector.select_option("library")
        picker = editor.locator("#anvilIconLibrary")
        expect(picker.locator("button")).to_have_count(3)
        picker.get_by_role("button", name="Chain 3 · Image").click()
        expect(selector).to_have_value("library")
        assert editor.evaluate("config.anvilIcon") == images[2]
        assert editor.evaluate("config.chains.map(chain=>chain.tiers[0].emoji)") == images
        editor.evaluate("config.chains[2].tiers[0].emoji='❄️'; render()")
        apply_theme(editor, "winter")
        expect(selector).to_have_value("library")
        verify_image(preview(editor), [32, 16], True, colors[2])
        reload_json("library")
        check_exports(context, editor, directory, [32, 16], colors[2])
        editor.get_by_role("button", name="Reset to Theme Default").click()
        expect(preview(editor).locator("#anvilBtn")).to_have_text("⛄")
        apply_theme(editor, "autumn")
        expect(preview(editor).locator("#anvilBtn")).to_have_text("🍂")
        assert not errors, errors
        print(engine, "PNG/JPG/WebP/SVG uploads, transparent pixels, library snapshots, theme reset, JSON, preview, HTML and 3 iframe formats passed", flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("chromium", "webkit"))
    parser.add_argument("--base-url", default="http://127.0.0.1:5502")
    args = parser.parse_args()
    with TemporaryDirectory() as temporary:
        run(args.engine, args.base_url, Path(temporary))
