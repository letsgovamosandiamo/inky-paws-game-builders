"""Exercise the shared finite banks through the real browser game and exports."""
import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

PLAY = """({chains, count, mode}) => {
  Math.random = () => 0;
  gameVolume = 0;
  spawnSpark = () => {};
  const click = cell => boardEl.children[cell].click();
  const seen = new Set();
  const progress = () => questionProgress.textContent;
  const prompt = () => modalEl.querySelector('h2').textContent;
  const answer = correct => {
    [...modalEl.querySelectorAll('.option-btn')].find(button => button.textContent === (correct ? 'Yes' : 'No')).click();
    modalEl.querySelector('.continue-btn.show').click();
  };
  const open = () => overlay.classList.contains('show');
  let retried = false;
  while(seen.size < count){
    let first, second;
    if(cellQuestions){
      first = board.findIndex((_, index) => cellQuestions.questionAt(index) !== null);
      second = (first + 1) % board.length;
      board[first] = board[second] = chainStarts[0];
      renderBoard();
    } else {
      first = 0; second = 1;
      anvilBtn.click(); anvilBtn.click();
    }
    click(first); click(second);
    if(!open()) throw Error('Expected a question');
    if(!retried){
      const pending = prompt(), before = progress();
      answer(false);
      if(progress() !== before || board[first] === null || board[second] === null) throw Error('Wrong answer advanced play');
      click(second); click(first);
      if(prompt() !== pending) throw Error('Wrong answer lost its pending question');
      retried = true;
    }
    while(open()){
      const text = prompt();
      if(seen.has(text)) throw Error('Repeated completed question ' + text);
      seen.add(text);
      answer(true);
      if(progress() !== 'Questions: ' + seen.size + ' / ' + count + ' completed') throw Error('Wrong progress');
    }
    board[first] = board[second] = null;
    renderBoard();
  }
  if(boardEl.querySelector('.marked') || victoryTimer) throw Error('Stale highlight or early victory');
  const bank = cellQuestions ? cellQuestions.counts() : {unused:classicQuestionBag.length, pending:classicPending.size};
  if(bank.unused || bank.pending) throw Error('Bank did not exhaust');
  let freeMerges = 0;
  for(let chain = 0; chain < chains; chain++){
    for(let spawn = 0; spawn < 32; spawn++){
      const cell = board.indexOf(null);
      let call = 0;
      Math.random = () => ++call === 4 ? (chain + 0.1) / chains : 0;
      anvilBtn.click();
      if(board[cell] !== chainStarts[chain]) throw Error('Wrong chain forged');
      if(boardEl.querySelector('.marked')) throw Error('New highlight after exhaustion');
      let other;
      while(!TIERS[board[cell]].final &&
          (other = board.findIndex((tier, i) => i !== cell && tier === board[cell])) !== -1){
        click(other); click(cell);
        if(open()) throw Error('Question appeared after exhaustion');
        if(board[other] !== null) throw Error('Free merge did not finish');
        freeMerges++;
      }
    }
    if(completedChains.size !== chain+1) throw Error('Wrong final item count');
    if(chain + 1 < chains && victoryTimer) throw Error('Victory before last chain');
  }
  if(!victoryTimer || board.filter(id => id !== null && TIERS[id].final).length !== chains) throw Error('Victory or final items missing');
  return {completed:seen.size, freeMerges, mode:questionMode};
}"""


def verify(frame, chains, count, label):
    frame.wait_for_function(f"CHAINS.length === {chains} && QUESTIONS.length === {count}")
    expect(frame.locator("#questionMode")).to_have_text("Mode: " + label)
    expect(frame.locator("#questionProgress")).to_have_text(f"Questions: 0 / {count} completed")
    assert frame.evaluate("document.getElementById('introQuestionMode').textContent") == "Mode: " + label
    expected = {"completed": count, "freeMerges": 31 * chains, "mode": label}
    assert frame.evaluate(PLAY, {"chains": chains, "count": count, "mode": label}) == expected
    expect(frame.locator("#overlay.show .victory")).to_be_visible()
    expect(frame.locator("#questionProgress")).to_have_text(f"Questions: {count} / {count} completed")


def run(engine, url, directory):
    with sync_playwright() as playwright:
        browser = getattr(playwright, engine).launch()
        context = browser.new_context(viewport={"width": 1450, "height": 950})
        context.route("https://**/*", lambda route: route.abort())
        errors = []
        context.on("weberror", lambda error: errors.append(error.error.message))
        editor = context.new_page()
        editor.goto(url.rstrip("/") + "/builders/knowledge-forge/index.html", wait_until="domcontentloaded")
        expect(editor.locator("#cfgQuestionDistribution")).to_have_value("balanced")
        editor.evaluate("""Object.defineProperty(navigator.clipboard,'writeText',{
          configurable:true,value:async text=>{window.copied=text}
        })""")
        for mode, label in [("balanced", "Cell Questions"), ("classic", "Classic Random")]:
            for chains, count in [(2, 3), (3, 10)]:
                project = editor.evaluate("""({mode, chains, count}) => {
                  const project = sampleConfig();
                  project.chains = Array.from({length:chains}, (_,i)=>({name:'Chain '+(i+1),tiers:copyTiers(project.tiers)}));
                  Object.assign(project,{title:mode+' '+chains, showIntro:false, language:'en', useLatex:false, markChance:1,
                    bonusChance:0, neighborBoostChance:0, scoreBoostChance:0,
                    questions:Array.from({length:count}, (_,i)=>({type:'single',q:'Q'+(i+1),options:['Yes','No']}))});
                  if(mode==='classic') project.questionDistribution=mode;
                  else if(chains===2) delete project.questionDistribution; // legacy default
                  return project;
                }""", {"mode": mode, "chains": chains, "count": count})
                path = directory / "mode-project.json"
                path.write_text(json.dumps(project))
                editor.locator("#fileInput").set_input_files(path)
                editor.wait_for_function("(title) => config.title === title", arg=project["title"])
                expect(editor.locator("#cfgQuestionDistribution")).to_have_value(mode)
                expect(editor.locator("#previewQuestionMode")).to_have_text("Mode: " + label)
                with editor.expect_download() as saved:
                    editor.locator('button[onclick="exportJSON()"]').click()
                assert json.loads(saved.value.path().read_text())["questionDistribution"] == mode
                verify(editor.locator("#previewFrame").element_handle().content_frame(), chains, count, label)
                with editor.expect_download() as output:
                    editor.locator('button[onclick="downloadGame()"]').click()
                file = directory / "mode-game.html"
                output.value.save_as(file)
                standalone = context.new_page()
                standalone.goto(file.as_uri(), wait_until="domcontentloaded")
                verify(standalone.main_frame, chains, count, label)
                standalone.close()
                for button in ["#copyGeniallyBtn", "#copyLightweightGeniallyBtn"]:
                    editor.evaluate("window.copied = null")
                    editor.locator(button).click()
                    editor.wait_for_function("window.copied")
                    host = context.new_page()
                    host.set_content(editor.evaluate("window.copied").replace("<iframe ", '<iframe sandbox="allow-scripts" ', 1),
                                     wait_until="domcontentloaded")
                    verify(host.locator("iframe").element_handle().content_frame(), chains, count, label)
                    host.close()
                print(f"{engine}: {label}, {count} questions / {chains} chains, {31 * chains} free merges after exhaustion in all four formats", flush=True)
        editor.evaluate("""() => {
          const project = sampleConfig();
          Object.assign(project,{title:'Classic bonus retry', questionDistribution:'classic', showIntro:false,
            useLatex:false, markChance:1, bonusChance:0, neighborBoostChance:1, scoreBoostChance:0,
            questions:[{type:'single',q:'Pending bonus question',options:['Yes','No']}]});
          loadForgeProject(project);
          render();
        }""")
        preview = editor.locator("#previewFrame").element_handle().content_frame()
        preview.wait_for_function("QUESTIONS[0].q === 'Pending bonus question'")
        assert preview.evaluate("""() => {
          const click = index => boardEl.children[index].click();
          const answer = text => {
            [...modalEl.querySelectorAll('.option-btn')].find(button=>button.textContent===text).click();
            modalEl.querySelector('.continue-btn.show').click();
          };
          Math.random=()=>0;
          gameVolume=0;
          spawnSpark=()=>{};
          anvilBtn.click(); anvilBtn.click();
          click(0); click(1);
          answer('No');
          anvilBtn.click();
          if(!overlay.classList.contains('show') || modalEl.querySelector('h2').textContent!=='Pending bonus question') return false;
          answer('Yes');
          return board[0] === null && board[1] === 1 && !boardEl.querySelector('.marked') &&
            questionProgress.textContent === 'Questions: 1 / 1 completed';
        }""")
        print(f"{engine}: Classic neighbor bonus honored the pending question and cleared highlights", flush=True)
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("engine", choices=("chromium", "webkit"))
    parser.add_argument("--base-url", default="http://127.0.0.1:5502")
    args = parser.parse_args()
    with TemporaryDirectory() as temporary:
        run(args.engine, args.base_url, Path(temporary))
