import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../builders/knowledge-forge/balanced-questions.js', import.meta.url), 'utf8');
const createPool = runInNewContext(source + '\ncreateCellQuestionPool');

function fixture(count, numberOfChains = 1){
  const chains = Array.from({ length:numberOfChains }, () => ({ tiers:[{}, {}, {}] }));
  const tiers = chains.flatMap((chain, index) => chain.tiers.map((_, level) => ({
    chain:index, final:level === 2
  })));
  return {
    pool:createPool(30, chains, tiers, count, cells => cells.reverse()),
    board:Array(30).fill(null), finished:new Set()
  };
}

for(const count of [10, 20, 40]){
  test(`${count} questions on 30 cells, unique assignments, refill, and exhaustion`, () => {
    const { pool, board, finished } = fixture(count);
    const initial = board.map((_, i) => pool.questionAt(i)).filter(id => id !== null);
    assert.equal(initial.length, Math.min(count, 30));
    assert.equal(new Set(initial).size, initial.length);
    assert.equal(pool.counts().unused, Math.max(0, count - 30));
    const answered = new Set();
    while(pool.remaining()){
      const cell = board.findIndex((_, i) => pool.questionAt(i) !== null);
      const id = pool.questionAt(cell);
      assert.ok(!answered.has(id));
      answered.add(id);
      pool.settle(id, true);
      if(count > 30 && answered.size <= 10) assert.ok(pool.questionAt(cell) >= 30);
    }
    assert.equal(answered.size, count);
    assert.equal(pool.counts().completed, count);
    assert.ok(board.every((_, i) => pool.questionAt(i) === null));
    board[0] = board[1] = 0;
    assert.equal(pool.plan(0, 1, board, finished).length, 0);
    pool.reset();
    assert.equal(pool.counts().pending, Math.min(count, 30));
  });
}

test('cell ownership, two questions, incorrect answer and retry after the item moves', () => {
  const { pool, board, finished } = fixture(40);
  board[0] = board[1] = 0;
  const [first, second] = pool.plan(0, 1, board, finished);
  assert.notEqual(first, second);
  pool.settle(first, true);
  const waiting = pool.counts().unused;
  pool.settle(second, false);
  assert.equal(pool.counts().unused, waiting);
  assert.equal(pool.questionAt(1), second);
  board[2] = board[1];
  board[1] = null;
  assert.equal(pool.questionAt(1), second);
  const replacement = pool.questionAt(2);
  assert.notEqual(replacement, second);
  board[1] = 0;
  assert.deepEqual(Array.from(pool.plan(0, 1, board, finished)), [second, pool.questionAt(0)]);
});

test('the last required merge includes overflow in answer order, and remembers the failed question', () => {
  const { pool, board, finished } = fixture(40, 3);
  board[0] = board[1] = 7;
  assert.equal(pool.plan(0, 1, board, finished).length, 2);
  finished.add(0).add(1);
  const challenge = pool.plan(0, 1, board, finished);
  assert.equal(new Set(challenge).size, 40);
  pool.settle(challenge[0], true);
  pool.settle(challenge[1], false);
  const retry = pool.plan(1, 0, board, finished);
  assert.equal(retry[0], challenge[1]);
  assert.equal(retry.length, 39);
  assert.ok(!retry.includes(challenge[0]));
  for(const id of retry) pool.settle(id, true);
  assert.equal(pool.remaining(), 0);
});
