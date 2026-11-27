"""Bulk questions, gameplay, lives and standalone srcdoc regression checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, args=['--allow-file-access-from-files'])
    page = browser.new_page(viewport={'width':1440,'height':1100})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto((ROOT/'index.html').as_uri())
    page.wait_for_timeout(500)
    assert page.evaluate('config().questions.length') == 5
    assert page.locator('#dictionaryList, #dictBtn, #definitionList').count() == 0
    # Physical line numbers include blank lines. Invalid rows do not count as valid.
    page.locator('#multipleChoiceList').fill('\nGood? | Yes | No\n\nBad | Only\nDuplicate? | Yes | yes\nToo many? | A | B | C | D | E\nEmpty? | A | ')
    page.locator('#typedAnswerList').fill('Broken | Answer | Extra')
    page.locator('#refresh').click()
    status = page.locator('#status').inner_text()
    for line in ['line 4', 'line 5', 'line 6', 'line 7']:
        assert line in status
    assert 'Type the Answer, line 1' in status
    assert page.locator('#copyGenially').is_disabled()
    assert page.evaluate('parseQuestions().out.length') == 1
    mc = '  Capital? | Paris | London  \n\nSum? | 8 | 6 | 7\nPlanet? | Mars | Venus | Jupiter | Saturn'
    typed = 'Capital typed? | Paris\nComplete: She ___ playing. | is'
    page.locator('#multipleChoiceList').fill(mc)
    page.locator('#typedAnswerList').fill(typed)
    page.locator('#livesCount').fill('5')
    page.locator('#refresh').click()
    assert page.evaluate('config().questions.map(q=>q.type)') == ['choice']*3+['typed']*2
    assert page.evaluate('config().questions[0].answer') == 'Paris'
    saved = page.evaluate('project()')
    page.evaluate('(saved)=>applyProject(saved)', saved)
    assert page.locator('#multipleChoiceList').input_value() == mc
    page.screenshot(path='/tmp/builder-simplified.png')

    def verify(frame):
        frame.wait_for_selector('#lives')
        assert frame.evaluate('lives') == 5
        assert frame.locator('#dictBtn').count() == 0
        assert frame.evaluate('new Set(questionOrder).size===q.length')
        orders = set()
        answer_positions = set()
        for _ in range(15):
            frame.evaluate('setup()')
            orders.add(tuple(frame.evaluate('questionOrder')))
            frame.evaluate('quiz(q[0])')
            options = frame.locator('.choice').all_text_contents()
            answer_positions.add(options.index('Paris'))
        assert len(orders)>1 and answer_positions=={0,1}
        frame.get_by_role('button',name='Paris',exact=True).click()
        page.wait_for_timeout(550)
        assert frame.evaluate('found===1&&lives===5')
        # Case and surrounding whitespace; Enter uses the same correct-answer path.
        for answer in ['Paris','paris','PARIS',' Paris ']:
            frame.evaluate('setup();quiz(q[3])')
            frame.locator('#answer').fill(answer)
            frame.locator('#answer').press('Enter')
            page.wait_for_timeout(550)
            assert frame.evaluate('found===1&&lives===5')
        frame.evaluate('setup();quiz(q[3])')
        for life in range(4,-1,-1):
            frame.locator('#answer').fill('wrong')
            frame.locator('#answer').evaluate('(e)=>{e.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter"}));e.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",repeat:true}))}')
            assert frame.evaluate('lives')==life
            page.wait_for_timeout(550)
        assert frame.locator('#tryAgain').is_visible()
        frame.locator('#tryAgain').click()
        assert frame.evaluate('lives===5&&found===0&&!finished&&presented.size===0&&tiles.filter(t=>t.open).length===1')
        # A skipped question is not repeated before all questions have been presented.
        seen=[]
        for _ in range(frame.evaluate('q.length')):
            frame.evaluate('''()=>{const t=tiles.findIndex(x=>x.id!==null&&!q[x.id].done);const r=Math.floor(t/C.gridSize),c=t%C.gridSize;player={r:r===0?1:r-1,c};go(r,c)}''')
            seen.append(frame.locator('.question').inner_text())
            frame.locator('#skip').click()
        assert len(set(seen))==len(seen)
        # Full victory and restart; pending success callbacks cannot survive restart.
        frame.evaluate('setup();quiz(q[0])')
        frame.get_by_role('button',name='Paris',exact=True).click()
        frame.evaluate('setup()')
        page.wait_for_timeout(550)
        assert frame.evaluate('found')==0
        for i in range(5):
            frame.evaluate('(i)=>quiz(q[i])',i)
            answer=frame.evaluate('(i)=>q[i].answer',i)
            if frame.locator('#answer').count():
                frame.locator('#answer').fill(answer)
                frame.locator('#check').click()
            else:
                frame.get_by_role('button',name=answer,exact=True).click()
            page.wait_for_timeout(550)
        page.wait_for_timeout(350)
        assert frame.locator('#again').is_visible()
        frame.locator('#again').click()
        assert frame.evaluate('found===0&&lives===5')

    for mode in ['web','genially']:
        page.locator('#exportMode').select_option(mode)
        page.locator('#refresh').click()
        frame=page.locator('#previewFrame').element_handle().content_frame()
        verify(frame)
        host=browser.new_page()
        host.route('**/*', lambda route: route.abort())
        host.set_content(page.locator('#geniallyCode').input_value())
        iframe=host.locator('iframe')
        assert iframe.get_attribute('src') is None
        assert iframe.get_attribute('srcdoc')==page.locator('#previewFrame').get_attribute('srcdoc')
        verify(iframe.element_handle().content_frame())
        host.close()
        print('PASS preview and offline iframe:', mode, flush=True)
    # Configured lives, including single-mistake games, persist across restarts.
    for count in [1,3]:
        page.locator('#livesCount').fill(str(count))
        page.locator('#refresh').click()
        frame=page.locator('#previewFrame').element_handle().content_frame()
        frame.wait_for_selector('#lives')
        frame.evaluate('quiz(q[0])')
        for remaining in range(count-1,-1,-1):
            frame.get_by_role('button',name='London',exact=True).click()
            assert frame.evaluate('lives')==remaining
            page.wait_for_timeout(550)
        frame.locator('#tryAgain').click()
        assert frame.evaluate('lives')==count
    # Load older project content without restoring dictionary or hint features.
    page.evaluate('''()=>{const old=project();delete old.fields.multipleChoiceList;delete old.fields.typedAnswerList;delete old.fields.livesCount;old.fields.definitionList='Paris | Capital? | London ; Rome';old.fields.fillList='go | went ; gone | Past tense of go? | Old meaning | Old hint';old.assets.dictionaryCard='discard';applyProject(old)}''')
    assert page.evaluate('config().questions.map(q=>q.answer)')==['Paris','went']
    assert page.locator('#livesCount').input_value()=='3'
    assert not page.evaluate('"dictionaryCard" in project().assets')
    page.evaluate('const saved=project();document.querySelector("#livesCount").value="9";applyProject(saved)')
    assert page.locator('#livesCount').input_value()=='3'
    for invalid in ['0','-1','1.5','']:
        page.locator('#livesCount').fill(invalid)
        page.locator('#refresh').click()
        assert page.locator('#copyGenially').is_disabled()
    assert not errors, errors
    browser.close()
    print('PASS parsing, validation, shuffle, typed answers, lives, restart, mixed pool and victory')
