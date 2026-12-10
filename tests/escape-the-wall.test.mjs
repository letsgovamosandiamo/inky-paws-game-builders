import assert from 'node:assert/strict';
import test from 'node:test';
import '../builders/escape-the-wall/themes.js';
import '../builders/escape-the-wall/project.js';

const { read, roundSetup, createRound } = globalThis.EscapeWallProject;
const setup = (count, settings = {}) => roundSetup(read({
    theme: 'mountains', settings,
    tasks: [...Array.from({ length: count }, (_, index) => ({
        type: 'choice', q: 'Question ' + (index + 1), correct: 'Yes', wrongs: 'No'
    })), { type: 'choice', q: '   ', correct: 'Yes' }, { type: 'input', q: 'Missing answer' }]
}));

test('default distance and collision priority', () => {
    const ten = setup(10, { 's-lives': '7' });
    assert.equal(ten.distance, 15);
    for (const [mistakes, correct, remaining, outcome] of [
        [0, 10, 5, 'win'], [2, 10, 1, 'win'], [3, 9, 0, 'loss']
    ]) {
        const round = createRound(ten);
        for (let i = 0; i < mistakes; i++) assert.equal(round.answer(false), '');
        assert.equal(round.remaining, 15 - mistakes * 2);
        assert.equal(round.progress, 0);
        for (let i = 0; i < correct; i++) round.answer(true);
        assert.equal(round.remaining, remaining);
        assert.equal(round.outcome, outcome);
    }
    const final = createRound(setup(1, { 's-mistakes': '0', 's-correct-steps': '2' }));
    assert.equal(final.answer(false), 'loss');
});

test('retry order, repeated mistakes, one question and restart', () => {
    const end = createRound(setup(3));
    end.answer(false);
    assert.equal(end.current.q, 'Question 2');
    end.answer(true);
    end.answer(true);
    assert.equal(end.current.q, 'Question 1');
    assert.equal(end.answer(true), 'win');
    const immediate = createRound(setup(3, { 's-retry': 'immediate' }));
    for (let i = 0; i < 2; i++) {
        immediate.answer(false);
        assert.equal(immediate.current.q, 'Question 1');
    }
    assert.equal(immediate.remaining, 4);

    const options = setup(1);
    const one = createRound(options);
    one.answer(false);
    one.answer(false);
    assert.equal(one.current.q, 'Question 1');
    assert.equal(one.remaining, 2);
    assert.equal(one.answer(true), 'win');
    const restarted = createRound(options);
    assert.equal(restarted.remaining, 6);
    assert.equal(restarted.progress, 0);
    assert.equal(restarted.current.q, 'Question 1');
});

test('distance recalculates with whole-number settings and excludes unplayable rows', () => {
    const custom = { 's-mistakes': '4', 's-correct-steps': '3.8', 's-incorrect-steps': '3' };
    assert.equal(setup(10, custom).distance, 47);
    assert.equal(setup(11, custom).distance, 50);
    assert.equal(setup(11, { ...custom, 's-mistakes': '0', 's-incorrect-steps': '10' }).distance, 34);
    assert.equal(setup(2, { 's-mistakes': '1', 's-correct-steps': '1', 's-incorrect-steps': '6' }).distance, 9);
});

test('legacy centered default migrates while explicit runner starts remain editable', () => {
    const project = { theme: 'custom', tasks: [] };
    const start = state => read(state).settings['s-char-pos-x'];
    assert.equal(start({ ...project, settings: {} }), '0');
    assert.equal(start({ ...project, settings: { 's-char-pos-x': '50' } }), '0');
    assert.equal(start({ ...project, version: 1, settings: { 's-char-pos-x': '50' } }), '0');
    assert.equal(start({ ...project, settings: { 's-char-pos-x': '20' } }), '20');
    assert.equal(start({ ...project, version: 2, settings: { 's-char-pos-x': '50' } }), '50');
});
