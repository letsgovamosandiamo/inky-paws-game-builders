"""Browser regression for Knowledge Forge. Serve the repo locally and install Playwright."""
import argparse
import base64
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('engine', choices=('chromium', 'webkit'))
parser.add_argument('--base-url', default='http://127.0.0.1:5502')
args = parser.parse_args()
ROOT = args.base_url.rstrip('/') + '/builders/knowledge-forge/'
ASSETS = Path(__file__).resolve().parents[1] / 'builders/knowledge-forge/assets/item-sets'
PNG = base64.b64decode(
    'iVBORw0KGgoAAAANSUhEUgAAABQAAAAKCAYAAAC0VX7mAAAAGUlEQVR4nGP4z8DwnxjMQCwYNXDUwOFoIADSeMc5D5IKoAAAAABJRU5ErkJggg=='
)
PROJECT = '#fileInput'
MANIFEST = json.loads((ASSETS/'manifest.json').read_text())

def frame(page):
    return page.locator('#previewFrame').element_handle().content_frame()

def play(game, randomized=False):
    def click(locator):
        locator.evaluate('el => el.click()')
    expect(game.locator('.chain-path')).to_have_count(3)
    assert game.evaluate('TIERS.length') == 18
    assert game.evaluate("""() => {
      const rows = [...document.querySelectorAll('.chain-path')];
      return new Set(rows.map(row => row.getBoundingClientRect().top)).size === rows.length;
    }""")
    assert game.evaluate("""async () => {
      const images = [...document.querySelectorAll('.chain-item img')];
      await Promise.all(images.map(image => image.decode()));
      return images.length === 18 && images.every(image =>
        image.src.startsWith('data:image/') && image.naturalWidth > 0 &&
        getComputedStyle(image).imageRendering === 'pixelated');
    }""")
    if randomized:
        counts = game.evaluate("""() => {
          const counts = [0, 0, 0];
          const draw = renderBoard, spark = spawnSpark;
          gameVolume = 0;
          renderBoard = spawnSpark = () => {};
          for (let i = 0; i < 900; i++) {
            anvilBtn.click();
            const index = board.findIndex(t => t !== null);
            counts[TIERS[board[index]].chain]++;
            board[index] = null;
          }
          renderBoard = draw; spawnSpark = spark;
          resetGame();
          return counts;
        }""")
        assert all(240 <= n <= 360 for n in counts), counts
        print('900 forge rolls across three chains:', counts, flush=True)
    if randomized: click(game.locator('#anvilBtn'))
    else: game.locator('#anvilBtn').click()
    game.evaluate("""() => {
      if(!board.some(tier => tier !== null)) throw new Error('No item forged');
      resetGame();
      board[0]=chainStarts[0]; board[1]=chainStarts[1]; board[2]=chainStarts[0]+1;
      renderBoard();
    }""")
    for index in [1, 2]:
        click(game.locator('#board .cell').nth(0))
        click(game.locator('#board .cell').nth(index))
        assert game.evaluate('board.slice(0,3)') == [0,6,1]
        game.evaluate('selected = null; renderBoard()')
    for chain in (1, 0, 2):
        # Supply two base items in each round and exercise the normal merge UI at every tier.
        for level in range(5):
            game.evaluate("""([chain, level]) => {
              const tier = chainStarts[chain] + level;
              board[0] = tier; board[1] = tier;
              renderBoard();
            }""", [chain, level])
            click(game.locator('#board .cell').nth(0))
            click(game.locator('#board .cell').nth(1))
            assert game.evaluate('board[1]') == 6*chain+level+1
        assert game.evaluate('completedChains.has('+str(chain)+')')
        if chain != 2:
            game.wait_for_timeout(450)
            expect(game.locator('#overlay.show')).to_have_count(0)
            game.evaluate('board[1]=null; renderBoard(); renderHUD()')
    expect(game.locator('#objCount')).to_have_text('3/3')
    expect(game.locator('.chain-path.complete')).to_have_count(3)
    expect(game.locator('#overlay .victory')).to_be_visible()
    expect(game.locator('.victory-chain-icons img')).to_have_count(3)
    click(game.locator('.victory .continue-btn'))
    expect(game.locator('#objCount')).to_have_text('0/3')
    # A full board containing a compatible nonadjacent pair must not offer a discard.
    game.evaluate("""() => {
      board = Array.from({length: board.length}, (_,i) => i);
      board[8] = 0; renderBoard();
    }""")
    expect(game.locator('#discardItem')).to_be_hidden()
    game.evaluate('board[8] = 8; renderBoard()')
    expect(game.locator('#discardItem')).to_be_visible()
    expect(game.locator('#discardItem')).to_be_disabled()
    expect(game.locator('.cell.filled')).to_have_count(9)
    click(game.locator('.cell').nth(4))
    click(game.locator('#discardItem'))
    expect(game.locator('.cell.filled')).to_have_count(8)
    assert game.evaluate('board[4] === null && board[3] === 3 && board[5] === 5 && score === 0')
    click(game.locator('#anvilBtn'))
    expect(game.locator('.cell.filled')).to_have_count(9)

def run(engine, tmp):
    with sync_playwright() as pw:
        browser = getattr(pw, engine).launch()
        context = browser.new_context(viewport={'width':1440,'height':960})
        context.set_default_timeout(12000)
        context.route('https://**/*', lambda route:route.abort())
        errors = []
        context.on('weberror', lambda event:errors.append(event.error.message))
        editor = context.new_page()
        editor.goto(ROOT+'index.html', wait_until='domcontentloaded')
        expect(editor.locator('#tierSource option[value="builtin:compass"]')).to_have_count(1)
        editor.locator('#chainCount').select_option('3')
        for index, spec in enumerate(MANIFEST):
            editor.locator('#chainEditor').select_option(str(index))
            editor.locator('#chainName').fill(spec['name'])
            editor.locator('#chainName').press('Tab')
            editor.locator('#tierSource').select_option('builtin:'+spec['id'])
            editor.locator('#applyTierSource').click()
            editor.wait_for_function('!imageJobs')
            actual = editor.evaluate('editedTiers().map(t=>t.emoji)')
            for encoded, path in zip(actual, spec['tiers']):
                assert base64.b64decode(encoded.split(',')[1]) == (ASSETS/path).read_bytes()
        expect(editor.locator('#cfgTarget')).to_be_disabled()
        for _ in range(30):
            if editor.evaluate('readChainDraft().then(d => Boolean(d?.config.chains[2].tiers[5].emoji.startsWith("data:image/")))'):
                break
            editor.wait_for_timeout(100)
        else:
            raise AssertionError('The complete project was not autosaved')

        editor.reload()
        expect(editor.locator('#edConfirmOkBtn')).to_have_text('Восстановить')
        editor.locator('#edConfirmOkBtn').click()
        expect(editor.locator('#chainCount')).to_have_value('3')
        original_three = editor.evaluate('portableProject()')
        print(engine, 'three built-in sets match bundled bytes in tier order; IndexedDB draft restored', flush=True)
        editor.locator('#chainEditor').select_option('1')
        png_file = {'name':'replacement.png','mimeType':'image/png','buffer':PNG}
        editor.locator('#tierFile3').set_input_files(png_file)
        editor.wait_for_function("editedTiers()[3].emoji.startsWith('data:image/png') && !imageJobs")
        assert base64.b64decode(editor.evaluate('editedTiers()[3].emoji').split(',')[1]) == PNG
        assert editor.evaluate('config.chains[0]') == original_three['chains'][0]
        editor.locator('#imageLibrary summary').click()
        editor.locator('#setName').fill('Test image set')
        editor.locator('#saveImageSet').click()
        expect(editor.get_by_text('Добавьте изображения для уровней:',exact=False)).to_be_visible()
        editor.locator('#setFiles').set_input_files([{**png_file,'name':f'tier{i}.png'} for i in range(6)])
        expect(editor.locator('#setSlots img')).to_have_count(6)
        editor.locator('#setSlots .set-slot').nth(0).get_by_text('Ниже',exact=True).click()
        editor.locator('#setSlots .set-slot').nth(0).get_by_text('Убрать',exact=True).click()
        expect(editor.locator('#setSlots img')).to_have_count(5)
        editor.locator('#setSlots input').first.set_input_files(png_file)
        expect(editor.locator('#setSlots img')).to_have_count(6)
        sheet = editor.evaluate("""() => {
          const cv = document.createElement('canvas'); cv.width=60;cv.height=40;
          const ctx=cv.getContext('2d');
          for(let i=0;i<6;i++){
            ctx.fillStyle = ['red','blue','green','orange','purple','yellow'][i];
            ctx.fillRect((i%3)*20+1,Math.floor(i/3)*20+1,18,18);
          }
          return cv.toDataURL();
        }""")
        editor.locator('#sheetFile').set_input_files({'name':'sheet.png','mimeType':'image/png','buffer':base64.b64decode(sheet.split(',')[1])})
        expect(editor.locator('#sheetCrops canvas:visible')).to_have_count(6)
        editor.locator('#sheetCrops fieldset').first.locator('input').nth(2).fill('19')
        editor.get_by_text('Принять шесть фрагментов', exact=True).click()
        editor.locator('#saveImageSet').click()
        expect(editor.locator('#libraryStatus')).to_have_text('Набор сохранён в Моей библиотеке.')
        images = editor.evaluate('draftImages')
        assert len(set(images)) == 6
        assert editor.evaluate("""async () => {
          const bytes = await readImageBlob(await (await fetch(draftImages[0])).blob());
          const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
          ctx.drawImage(bytes.image,0,0);
          return bytes.width===19 && bytes.height===20 &&
            ctx.getImageData(0,0,1,1).data[3]===0 &&
            ctx.getImageData(1,1,1,1).data[0]===255;
        }""")
        editor.locator('#setName').fill('Renamed sheet')
        editor.locator('#renameImageSet').click()
        expect(editor.locator('#libraryStatus')).to_have_text('Набор переименован.')
        saved_id = editor.locator('#savedSets').input_value()
        with editor.expect_download() as downloaded:
            editor.locator('button[onclick="exportJSON()"]').click()
        original = tmp/'original.json'
        downloaded.value.save_as(original)
        editor.locator('button[onclick="resetToSample()"]').click()
        editor.locator('#edConfirmOkBtn').click()
        expect(editor.locator('#chainCount')).to_have_value('1')
        editor.locator('#tierSource').select_option('saved:'+saved_id)
        editor.locator('#applyTierSource').click()
        editor.wait_for_function('!imageJobs')
        assert editor.evaluate('config.tiers.map(t=>t.emoji)') == images
        expect(editor.locator('#cfgTarget')).to_be_disabled()
        editor.locator('#cfgQuestionDistribution').select_option('classic')
        expect(editor.locator('#cfgTarget')).to_be_enabled()
        editor.locator(PROJECT).set_input_files(original)
        expect(editor.locator('#chainCount')).to_have_value('3')
        editor.locator('#chainEditor').select_option('2')
        editor.locator('#tierSource').select_option('saved:'+saved_id)
        editor.locator('#applyTierSource').click()
        expect(editor.locator('#edConfirmOkBtn')).to_have_text('Заменить')
        editor.locator('#edConfirmOkBtn').click()
        editor.wait_for_function('!imageJobs')
        assert editor.evaluate('editedTiers().map(t=>t.emoji)') == images
        editor.locator('#savedSets').select_option(saved_id)
        editor.locator('#deleteImageSet').click()
        editor.locator('#edConfirmOkBtn').click()
        expect(editor.locator('#libraryStatus')).to_have_text('Набор удалён.')
        assert editor.evaluate('editedTiers().map(t=>t.emoji)') == images
        with editor.expect_download() as downloaded:
            editor.locator('button[onclick="exportJSON()"]').click()
        project = tmp/'portable.json'
        downloaded.value.save_as(project)
        payload = json.loads(project.read_text())
        assert 'tiers' not in payload and len(payload['chains']) == 3
        payload.update(rows=3, cols=3, questionDistribution="classic", markChance=0, bonusChance=0, neighborBoostChance=0, scoreBoostChance=0, showIntro=False)
        project.write_text(json.dumps(payload))
        print(engine, 'individual replace, six slots, crop previews, transparency, library save/rename/reuse/delete passed', flush=True)

        fresh = browser.new_context(viewport={'width':1400,'height':930})
        fresh.set_default_timeout(12000)
        fresh.route('https://**/*',lambda route:route.abort())
        fresh.on('weberror',lambda event:errors.append(event.error.message))
        restored = fresh.new_page()
        restored.goto(ROOT+'index.html', wait_until='domcontentloaded')
        restored.locator(PROJECT).set_input_files(project)
        expect(restored.locator('#chainCount')).to_have_value('3')
        expect(restored.locator('#savedSets option')).to_have_count(1)
        play(frame(restored), True)
        with restored.expect_download() as downloaded:
            restored.locator('button[onclick="downloadGame()"]').click()
        game_file = tmp/'game.html'
        downloaded.value.save_as(game_file)
        exported = browser.new_context(viewport={'width':920,'height':820})
        exported.route('http://**/*', lambda route:route.abort())
        exported.route('https://**/*', lambda route:route.abort())
        exported.on('weberror',lambda event:errors.append(event.error.message))
        standalone = exported.new_page()
        standalone.goto(game_file.as_uri(), wait_until='domcontentloaded')
        play(standalone.main_frame)
        restored.evaluate("""Object.defineProperty(navigator.clipboard,'writeText',{
            configurable:true,value:async text=>{window.forgeIframe=text}
        })""")
        for mode in ['srcdoc','data']:
            restored.evaluate("(mode) => {document.getElementById('cfgEmbedMode').value=mode;window.forgeIframe=null}",mode)
            restored.locator('#copyGeniallyBtn').click()
            restored.wait_for_function('window.forgeIframe')
            code = restored.evaluate('window.forgeIframe')
            assert code.startswith('<iframe srcdoc="')
            if mode == 'data':
                expect(restored.get_by_text('Игра слишком велика для Data-URI.', exact=False)).to_be_visible()
            host = exported.new_page()
            if mode == 'srcdoc': host.set_viewport_size({'width': 420, 'height': 820})
            host.set_content(code.replace('<iframe ', '<iframe sandbox="allow-scripts" ',1))
            play(host.locator('iframe').element_handle().content_frame())
            host.close()
        assert not errors, errors
        print(engine, 'portable JSON in empty profile; cross-chain and cross-tier rejection, 3-chain victory and safe recovery in preview, offline HTML, and sandboxed srcdoc and oversized data-URI fallback passed', flush=True)
        browser.close()

if __name__ == '__main__':
    with TemporaryDirectory() as tmp:
        run(args.engine, Path(tmp))
