(function(){
'use strict';const S=window.InkyClimb;
const json=value=>JSON.stringify(value).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const html=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function gameHTML(project){const p=S.Project.read(project),errors=S.Project.validate(p);if(errors.length)throw Error(errors.join('\n'));return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+html(p.settings.title)+'</title><style>'+S.gameStyles+'</style></head><body><main id="climb-root"></main><script type="application/json" id="game-data">'+json(p)+'</script><script>('+S.runGame.toString()+')(JSON.parse(document.querySelector("#game-data").textContent),'+json(S.Project.fonts[p.settings.font])+',('+S.makeGeometry.toString()+')(),'+json(S.sampleWorld)+');<\/script></body></html>';}
S.Export={...window.InkyBuilderFiles(S),gameHTML};
})();
