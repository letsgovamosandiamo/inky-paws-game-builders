globalThis.ticTacToeGameHTML = function gameHTML(state) {
  const data = JSON.stringify(state).replace(/</g, '\\u003c');
  return '<!doctype html><html lang="en"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Tic-Tac-Toe</title>' +
    '<style>html,body{margin:0;width:100%;height:100%}body{overflow:hidden}' + globalThis.ticTacToeStyles +
    '</style><main id="game" class="ttt-host"></main><script>const project=' + data +
    ';document.title=project.title;(' + globalThis.mountTicTacToe.toString() + ')(document.getElementById("game"),project);<\/script>';
};
