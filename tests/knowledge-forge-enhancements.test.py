"""Browser regression for Balanced mode and lightweight Knowledge Forge exports."""
import argparse
import base64
import json
import re
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright


def click(locator):
    locator.evaluate("element => element.click()")


def answer(frame, correct=True):
    click(frame.get_by_text("Yes" if correct else "No", exact=True))
    click(frame.locator("#modal .continue-btn.show"))


def seed_pair(frame, chain):
    frame.evaluate("""chain => {
        const level = chainStarts[chain] + CHAINS[chain].tiers.length - 2;
        board[0] = board[1] = level;
        renderBoard();
    }""", chain)


def play(frame):
    frame.wait_for_function("typeof cellQuestions !== 'undefined' && cellQuestions")
    frame.evaluate("Math.random = () => 0; gameVolume = 0; resetGame()")
    cells = frame.locator("#board .cell")
    expect(frame.locator(".cell.marked:not(.filled)")).to_have_count(10)
    expect(frame.locator("#questionProgress")).to_have_text("Questions: 0 / 10 completed")
    for _ in range(2):
        click(frame.locator("#anvilBtn"))
    assert frame.evaluate("board.slice(0,2).join()") == "1,1"
    assert frame.evaluate("cellQuestions.counts().pending") == 10
    click(frame.locator("#anvilBtn"))  # Automatic merge involving highlighted cell 1.
    first = frame.locator("#overlay.show h2").text_content()
    answer(frame, correct=False)
    assert frame.evaluate("board.slice(0,2).join()") == "1,1"
    assert frame.evaluate("cellQuestions.counts().completed") == 0
    expect(frame.locator("#questionProgress")).to_have_text("Questions: 0 / 10 completed")

    click(cells.nth(1))
    click(cells.nth(15))
    expect(cells.nth(1)).to_have_class(re.compile(r"\bmarked\b"))
    expect(cells.nth(1)).not_to_have_class(re.compile(r"\bfilled\b"))
    expect(cells.nth(15)).not_to_have_class(re.compile(r"\bmarked\b"))
    click(cells.nth(15))
    click(cells.nth(2))
    click(cells.nth(0))
    click(cells.nth(1))
    click(cells.nth(2))
    click(cells.nth(1))
    # Cells 1 and 2 each have an assigned question. The failed one is first.
    assert frame.locator("#overlay.show h2").text_content() == first
    answer(frame)
    expect(cells.nth(1)).not_to_have_class(re.compile(r"\bmarked\b"))
    second = frame.locator("#overlay.show h2").text_content()
    assert second != first
    answer(frame, correct=False)
    assert frame.evaluate("board[1] === 1 && board[2] === 1")
    click(cells.nth(2))
    click(cells.nth(1))
    assert frame.locator("#overlay.show h2").text_content() == second
    answer(frame)
    assert frame.evaluate("completedChains.size") == 1
    assert frame.evaluate("cellQuestions.counts().completed") == 2

    frame.evaluate("board[20] = board[1]; board[1] = null")
    seed_pair(frame, 1)
    click(cells.nth(0))
    click(cells.nth(1))
    assert frame.evaluate("completedChains.size") == 2
    expect(frame.locator("#overlay.show")).to_have_count(0)

    frame.evaluate("board[21] = board[1]; board[1] = null")
    seed_pair(frame, 2)
    click(cells.nth(0))
    click(cells.nth(1))
    remaining = frame.evaluate("cellQuestions.remaining()")
    assert remaining == 8
    retry = frame.locator("#modal h2").text_content()
    answer(frame, correct=False)
    assert frame.evaluate("completedChains.size") == 2
    expect(frame.locator("#overlay.show .victory")).to_have_count(0)
    click(cells.nth(1))
    click(cells.nth(0))
    assert frame.locator("#modal h2").text_content() == retry
    seen = {first, second}
    for _ in range(remaining):
        question = frame.locator("#modal h2").text_content()
        assert question not in seen
        seen.add(question)
        assert frame.evaluate("completedChains.size") == 2
        answer(frame)
    expect(frame.locator("#overlay.show .victory")).to_be_visible()
    assert frame.evaluate("cellQuestions.counts().completed") == 10
    expect(frame.locator("#questionProgress")).to_have_text("Questions: 10 / 10 completed")
    expect(frame.locator(".cell.marked")).to_have_count(0)
    click(frame.locator(".victory .continue-btn"))
    assert frame.evaluate("cellQuestions.counts().pending") == 10
    assert frame.evaluate("completedChains.size") == 0


def check_reference_game(frame, chains, questions):
    frame.wait_for_function("typeof cellQuestions !== 'undefined' && cellQuestions")
    expect(frame.locator("#questionMode")).to_have_text("Mode: Cell Questions")
    expect(frame.locator("#questionProgress")).to_have_text(f"Questions: 0 / {questions} completed")
    result = frame.evaluate("""async ({chains, questions}) => {
      let seed = 47;
      const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
      Math.random = random;
      resetGame();
      gameVolume = 0;
      spawnSpark = () => {};
      const seen = new Set();
      let free = 0, exhausted = 0;
      const click = index => boardEl.children[index].click();
      const initialIds = board.map((_, i) => cellQuestions.questionAt(i)).filter(id => id !== null);
      if(board.length !== 30 || initialIds.length !== Math.min(questions, 30) ||
        new Set(initialIds).size !== initialIds.length ||
        boardEl.querySelectorAll('.marked:not(.filled)').length !== initialIds.length ||
        cellQuestions.counts().unused !== Math.max(0, questions - 30)) throw Error('Invalid initial assignment');
      // Exercise every cell before any final items, then play a normal merge after exhaustion.
      let overflowEntered = false;
      while(cellQuestions.remaining()){
        const first = board.findIndex((_, i) => cellQuestions.questionAt(i) !== null);
        const other = (first + 1) % board.length;
        board[first] = board[other] = chainStarts[0];
        renderBoard();
        click(first);
        click(other);
        while(overlay.classList.contains('show')){
          const label = modalEl.querySelector('h2').textContent;
          if(seen.has(label)) throw Error('Repeated question during early exhaustion');
          seen.add(label);
          [...modalEl.querySelectorAll('.option-btn')].find(button => button.textContent === 'Yes').click();
          modalEl.querySelector('.continue-btn.show').click();
          if(questionProgress.textContent !== 'Questions: ' + seen.size + ' / ' + questions + ' completed'){
            throw Error('Question progress does not match correct answers');
          }
        }
        const assigned = cellQuestions.questionAt(first);
        if(assigned !== null && assigned >= 30) overflowEntered = true;
        board[first] = board[other] = null;
      }
      if(seen.size !== questions || (questions > 30 && !overflowEntered)) throw Error('Queue failed to drain');
      board[0] = board[1] = chainStarts[0];
      renderBoard();
      click(0);
      click(1);
      if(board[1] !== chainStarts[0]+1 || overlay.classList.contains('show') ||
        boardEl.querySelector('.marked') || victoryTimer) throw Error('Play did not continue after exhaustion');
      if(chains === 3 && questions === 10){
        // Keep the exhausted pool and finish all three chains in the same session.
        board[1] = null;
        renderBoard();
      } else {
        seen.clear();
        seed = 47;
        resetGame();
      }
      for(let chain = 0; chain < chains; chain++){
        for(let spawn = 0; spawn < 32; spawn++){
          const cell = board.indexOf(null);
          const roll = Math.random;
          let call = 0;
          Math.random = () => chains > 1 && call++ === 3 ? (chain + 0.1) / chains : 0;
          anvilBtn.click();
          Math.random = roll;
          if(board[cell] !== chainStarts[chain]) throw Error('Forge spawned the wrong chain');
          let other;
          while(!TIERS[board[cell]].final &&
            (other = board.findIndex((value, index) => value === board[cell] && index !== cell)) !== -1){
            const finalChallenge = chain === chains - 1 && TIERS[board[cell]+1].final;
            const highlighted = Number(cellQuestions.questionAt(other) !== null) + Number(cellQuestions.questionAt(cell) !== null);
            const wasExhausted = !cellQuestions.remaining();
            click(other);
            click(cell);
            let asked = 0;
            while(overlay.classList.contains('show')){
              const question = modalEl.querySelector('h2').textContent;
              if(seen.has(question)) throw Error('A completed question returned');
              seen.add(question);
              [...modalEl.querySelectorAll('.option-btn')].find(button => button.textContent === 'Yes').click();
              modalEl.querySelector('.continue-btn.show').click();
              asked++;
            }
            if(!finalChallenge && asked !== highlighted) throw Error('Questions did not match the two cell highlights');
            if(wasExhausted){
              if(asked || boardEl.querySelector('.marked')) throw Error('A question or highlight returned after exhaustion');
              exhausted++;
            }
            if(!asked) free++;
          }
        }
        if(completedChains.size !== chain + 1) throw Error('Chain completion did not match the board');
        if(chain < chains - 1 && victoryTimer) throw Error('Victory with a chain still unfinished');
      }
      return {free, exhausted, unique:seen.size, unused:cellQuestions.remaining()};
    }""", {"chains": chains, "questions": questions})
    assert result["unique"] == questions and result["unused"] == 0, result
    if chains == 3 and questions == 10:
        assert result["free"] == result["exhausted"] == 93, result
    expect(frame.locator("#overlay.show .victory")).to_be_visible()
    expect(frame.locator("#questionProgress")).to_have_text(f"Questions: {questions} / {questions} completed")
    return result["free"]


def check_reference_exports(context, editor, directory):
    for chains, questions in [(1, 10), (1, 20), (3, 10), (3, 40)]:
        editor.evaluate("""({chains, questions}) => {
          const project = sampleConfig();
          if(chains > 1) project.chains = Array.from({length:chains}, (_, i) =>
            ({ name:'Chain ' + i, tiers:copyTiers(project.tiers) }));
          Object.assign(project, {showIntro:false, language:'en', useLatex:false, target:3,
            bonusChance:0, neighborBoostChance:0, scoreBoostChance:0,
            questions:Array.from({length:questions}, (_, i) =>
              ({type:'single', q:'Q' + String(i + 1).padStart(2, '0'), options:['Yes','No']}))});
          loadForgeProject(project);
          render();
        }""", {"chains": chains, "questions": questions})
        preview = editor.locator("#previewFrame").element_handle().content_frame()
        preview.wait_for_function(f"QUESTIONS.length === {questions} && CHAINS.length === {chains}")
        assert preview.evaluate("QUESTION_DIAGNOSTICS")
        result = check_reference_game(preview, chains, questions)
        with editor.expect_download() as output:
            editor.locator('button[onclick="downloadGame()"]').click()
        path = directory / "reference.html"
        output.value.save_as(path)
        page = context.new_page()
        page.goto(path.as_uri(), wait_until="domcontentloaded")
        assert not page.evaluate("QUESTION_DIAGNOSTICS")
        assert check_reference_game(page.main_frame, chains, questions) == result
        page.close()
        for button in ["#copyGeniallyBtn", "#copyLightweightGeniallyBtn"]:
            editor.evaluate("window.copied = null")
            editor.locator(button).click()
            editor.wait_for_function("window.copied")
            code = editor.evaluate("window.copied")
            host = context.new_page()
            host.set_content(code.replace("<iframe ", '<iframe sandbox="allow-scripts" ', 1),
                             wait_until="domcontentloaded")
            frame = host.locator("iframe").element_handle().content_frame()
            assert not frame.evaluate("QUESTION_DIAGNOSTICS")
            assert check_reference_game(frame, chains, questions) == result
            host.close()
        print(f"{chains} chain(s), {questions} questions, {result} free merges in all four formats", flush=True)


def check_duplicate_import(editor):
    editor.evaluate("""() => {
      const project = sampleConfig();
      project.questions = [{type:'single', q:'Original question', options:['Yes','No']}];
      loadForgeProject(project);
      render();
    }""")
    editor.locator('.tab-nav-btn[data-tab="tasks"]').click()
    editor.locator("#bulkQuestionsCol").fill("  ORIGINAL   question  \nNew question\n new    QUESTION ")
    editor.locator("#bulkCorrectCol").fill("Yes\nYes\nYes")
    editor.locator("#bulkWrongCol").fill("No\nNo\nNo")
    editor.locator('button[onclick="importColumnQuestions(true)"]').click()
    expect(editor.locator("#edConfirmMsg")).to_contain_text("Повторяющихся вопросов: 2")
    assert editor.evaluate("config.questions.length") == 1
    editor.locator("#edConfirmOkBtn").click()
    expect(editor.locator("#questionImportStatus")).to_contain_text("2 всего · 2 уникальных")
    editor.locator('button[onclick="importColumnQuestions(true)"]').click()
    expect(editor.locator("#edConfirmMsg")).to_contain_text("Повторяющихся вопросов: 3")
    editor.locator("#edConfirmCancelBtn").click()
    expect(editor.locator("#questionImportStatus")).to_contain_text("5 всего · 2 уникальных")
    expect(editor.frame_locator("#previewFrame").locator("#questionProgress")).to_have_text("Questions: 0 / 2 completed")
    assert editor.locator("#previewFrame").element_handle().content_frame().evaluate("QUESTIONS.length") == 2
    editor.locator('button[onclick="importColumnQuestions(false)"]').click()
    editor.locator("#edConfirmCancelBtn").click()
    assert editor.evaluate("config.questions.length") == 5
    editor.locator('button[onclick="importColumnQuestions(false)"]').click()
    editor.locator("#edConfirmOkBtn").click()
    expect(editor.locator("#edConfirmMsg")).to_contain_text("Повторяющихся вопросов: 1")
    editor.locator("#edConfirmOkBtn").click()
    expect(editor.locator("#questionImportStatus")).to_contain_text("2 всего · 2 уникальных")
    csv = "Тип,Вопрос,Ответ 1,Ответ 2\nОдин вариант ответа,CSV item,Yes,No\nОдин вариант ответа, csv   ITEM,Yes,No"
    editor.locator("#csvFileInput").set_input_files({"name": "questions.csv", "mimeType": "text/csv", "buffer": csv.encode()})
    editor.locator("#edConfirmOkBtn").click()
    expect(editor.locator("#edConfirmMsg")).to_contain_text("Повторяющихся вопросов: 1")
    editor.locator("#edConfirmOkBtn").click()
    expect(editor.locator("#questionImportStatus")).to_contain_text("1 всего · 1 уникальных")
    print("Bulk append, confirmed replace, keep/skip duplicates, CSV and unique counter passed", flush=True)


def run(engine, base_url, directory):
    with sync_playwright() as playwright:
        browser = getattr(playwright, engine).launch()
        context = browser.new_context(viewport={"width": 1500, "height": 960})
        context.route("https://**/*", lambda route: route.abort())
        errors = []
        context.on("console", lambda message: errors.append(message.text)
                   if message.type == "error" and message.text.startswith("[Knowledge Forge]") else None)
        context.on("weberror", lambda error: errors.append(error.error.message))
        editor = context.new_page()
        editor.goto(base_url.rstrip("/") + "/builders/knowledge-forge/index.html", wait_until="domcontentloaded")
        expect(editor.locator("#cfgQuestionDistribution")).to_have_value("balanced")
        editor.wait_for_function("builtinImageSets.length === 3")
        project = editor.evaluate("""async () => {
          const project = sampleConfig();
          project.chains = await Promise.all(builtinImageSets.map(async set => ({
            name:set.name, tiers:(await builtinImages(set)).slice(0,3).map(emoji => ({emoji}))
          })));
          delete project.questionDistribution; // legacy JSON
          delete project.tiers;
          const shared = project.chains[0].tiers[0].emoji;
          project.chains[0].tiers[1].emoji = shared;
          project.anvilIcon = shared;
          project.anvilIconSource = 'custom';
          project.introBgImage = project.chains[0].tiers[2].emoji;
          project.showIntro = false;
          project.bonusChance = project.neighborBoostChance = 1;
          project.markChance = 1;
          project.scoreBoostChance = 0;
          project.title = 'Forge $x^2$';
          project.language = 'en';
          project.questions = Array.from({length:10}, (_,i) =>
            ({ type:'single',q:'Fixture question ' + i,options:['Yes','No'] }));
          return project;
        }""")
        path = directory / "project.json"
        path.write_text(json.dumps(project))
        editor.locator("#fileInput").set_input_files(path)
        editor.wait_for_function("config.chains?.length === 3")
        expect(editor.locator("#cfgQuestionDistribution")).to_have_value("balanced")
        expect(editor.frame_locator("#previewFrame").locator("#questionMode")).to_have_text("Mode: Cell Questions")
        expect(editor.locator("#cfgChance")).to_be_disabled()
        assert editor.evaluate("portableProject().questionDistribution") == "balanced"
        with editor.expect_download() as saved:
            editor.locator('button[onclick="exportJSON()"]').click()
        content = json.loads(saved.value.path().read_text())
        assert content["questionDistribution"] == "balanced"
        editor.locator("#fileInput").set_input_files(saved.value.path())
        expect(editor.locator("#cfgQuestionDistribution")).to_have_value("balanced")

        preview = editor.frame_locator("#previewFrame")
        preview.locator("#anvilBtn").wait_for()
        play(editor.locator("#previewFrame").element_handle().content_frame())

        with editor.expect_download() as out:
            editor.locator('button[onclick="downloadGame()"]').click()
        standalone_path = directory / "forge.html"
        out.value.save_as(standalone_path)
        standalone = context.new_page()
        standalone.goto(standalone_path.as_uri(), wait_until="domcontentloaded")
        play(standalone.main_frame)
        standalone.close()

        editor.evaluate("""Object.defineProperty(navigator.clipboard, 'writeText', {
          configurable:true, value:async text => { window.copied=text; }
        })""")
        exports = {}
        for button in ["#copyGeniallyBtn", "#copyLightweightGeniallyBtn"]:
            editor.evaluate("window.copied = null")
            editor.locator(button).click()
            editor.wait_for_function("window.copied", timeout=60000)
            exports[button] = editor.evaluate("window.copied")
        standard = exports["#copyGeniallyBtn"]
        compact = exports["#copyLightweightGeniallyBtn"]
        assert len(compact.encode()) < len(standard.encode()) * 0.8, (len(standard), len(compact))
        expect(editor.locator("#lightweightExportStatus")).to_contain_text("Облегчённый iframe")
        assert editor.evaluate("config.chains[0].tiers[0].emoji") == project["chains"][0]["tiers"][0]["emoji"]
        print(f"{engine}: standard {len(standard.encode()):,} bytes, lightweight {len(compact.encode()):,} bytes", flush=True)
        for code in (standard, compact):
            host = context.new_page()
            host.route("http://**/*", lambda route: route.abort())
            host.set_content(code.replace("<iframe ", '<iframe sandbox="allow-scripts" ', 1),
                             wait_until="domcontentloaded")
            frame = host.locator("iframe").element_handle().content_frame()
            if code == compact:
                expect(frame.locator("#gameTitle .katex")).to_have_count(1)
                assert frame.evaluate("document.fonts.load('16px KaTeX_Main').then(faces => faces.length > 0)")
                images = frame.locator("#chainRow .chain-item img")
                expect(images).to_have_count(9)
                decoded = images.evaluate_all("""async images => {
                  await Promise.all(images.map(image => image.decode()));
                  return images.map(image => [
                    Math.max(image.naturalWidth, image.naturalHeight),
                    getComputedStyle(image).imageRendering, image.src
                  ]);
                }""")
                assert all(size <= 192 and mode == "pixelated" for size, mode, _ in decoded)
                shared = decoded[0][2]
                assert compact.count(shared) == 1
                assert "showQuestionPreview" not in compact
                assert "fonts/KaTeX" not in compact
                assert not frame.evaluate("INTRO_OVERRIDES.bgImage")
            assert frame.evaluate("Object.keys(SOUND_DATA).length") == 6
            play(frame)
            host.close()

        full = editor.evaluate("""async () => {
          const project = portableProject();
          project.chains = await Promise.all(builtinImageSets.map(async set => ({
            name:set.name, tiers:(await builtinImages(set)).map(emoji => ({emoji}))
          })));
          const {code, originalBytes} = await buildLightweightGenially(project);
          return { code, originalBytes };
        }""")
        assert len(full["code"].encode()) < full["originalBytes"]
        host = context.new_page()
        host.route("http://**/*", lambda route: route.abort())
        host.set_content(full["code"], wait_until="domcontentloaded")
        icons = host.frame_locator("iframe").locator(".chain-item img")
        expect(icons).to_have_count(18)
        assert icons.evaluate_all("""async icons => {
          await Promise.all(icons.map(icon => icon.decode()));
          return icons.every(icon => Math.max(icon.naturalWidth, icon.naturalHeight) <= 192);
        }""")
        print(f"{engine}: all 18 preset images, {full['originalBytes']:,} to {len(full['code'].encode()):,} bytes",
              flush=True)

        remote = "https://assets.example.test/forge.png"
        png = base64.b64decode(project["chains"][0]["tiers"][0]["emoji"].split(",")[1])
        editor.route(remote, lambda route: route.fulfill(
            body=png, content_type="image/png", headers={"access-control-allow-origin": "*"}
        ))
        assert editor.evaluate("""async url => {
          const project = portableProject();
          project.questions = [{type:'single', q:url, options:['Yes','No']}];
          const {code} = await buildLightweightGenially(project);
          return !code.includes(url);
        }""", remote)
        message = editor.evaluate("""async () => {
          const project = portableProject();
          project.anvilIcon = 'https://assets.example.test/unavailable.png';
          try { await buildLightweightGenially(project); }
          catch (error) { return error.message; }
        }""")
        assert "Картинка наковальни: не удалось встроить изображение." in message

        check_reference_exports(context, editor, directory)
        check_duplicate_import(editor)
        assert not errors, errors
        print(f"{engine}: Classic import, Balanced JSON, retries, moved items, bonuses, victory, reset and offline iframe passed", flush=True)
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("chromium", "webkit"))
    parser.add_argument("--base-url", default="http://127.0.0.1:5502")
    args = parser.parse_args()
    with TemporaryDirectory() as temporary:
        run(args.engine, args.base_url, Path(temporary))
