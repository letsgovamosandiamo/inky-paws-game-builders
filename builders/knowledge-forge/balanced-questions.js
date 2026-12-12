// Serialized into the preview and all game export formats.
function createCellQuestionPool(cellCount, chains, tiers, questionCount, shuffleCells){
  let cells, nextUnused, completed, failedId;
  function fill(cell){
    cells[cell] = nextUnused < questionCount ? nextUnused++ : null;
  }
  function reset(){
    cells = Array(cellCount).fill(null);
    nextUnused = 0;
    completed = 0;
    failedId = null;
    const locations = shuffleCells(cells.map((_, index) => index));
    locations.slice(0, questionCount).forEach(fill);
  }
  reset();

  function plan(i, j, board, finished){
    const next = tiers[board[i] + 1];
    const final = next.final && chains.every((_, index) => index === next.chain || finished.has(index));
    const questions = new Set([cells[i], cells[j]].filter(id => id !== null));
    if(final){
      for(const id of cells) if(id !== null) questions.add(id);
      for(let id = nextUnused; id < questionCount; id++) questions.add(id);
    }
    // A retry gets the same question first, even if the other cell was refilled.
    if(questions.delete(failedId)) return [failedId, ...questions];
    return [...questions];
  }

  function settle(id, correct){
    const cell = cells.indexOf(id);
    if(cell === -1) return;
    if(!correct){
      failedId = id;
      return;
    }
    completed++;
    if(failedId === id) failedId = null;
    fill(cell);
  }

  return {
    reset, plan, settle,
    questionAt: cell => cells[cell],
    remaining: () => questionCount - completed,
    counts: () => ({ unused:questionCount - nextUnused, pending:nextUnused - completed, completed })
  };
}
