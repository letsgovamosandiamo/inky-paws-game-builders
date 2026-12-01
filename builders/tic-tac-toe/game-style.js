globalThis.ticTacToeStyles = String.raw`
.ttt-host{display:grid;place-items:center;min-width:0;min-height:0;width:100%;height:100%;container-type:size;background:#fff8ed}
.ttt-canvas,.ttt-canvas *{box-sizing:border-box}
.ttt-canvas{position:relative;width:min(100cqw,177.7778cqh);aspect-ratio:16/9;overflow:hidden;isolation:isolate;container-type:inline-size;background:#f6e1bd;color:var(--text);font-family:var(--font)}
.ttt-background{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.ttt-character{position:absolute;object-fit:contain;pointer-events:none}
.ttt-board{position:absolute;z-index:3;display:grid;grid-template:repeat(3,minmax(0,1fr))/repeat(3,minmax(0,1fr))}
.ttt-board::after,.ttt-cell::after{content:"";position:absolute;pointer-events:none;inset:0;opacity:var(--lines)}
.ttt-board::after{border:var(--line-size) solid var(--line);border-radius:inherit}
.ttt-cell:not(:nth-child(3n))::after{border-right:var(--line-size) solid var(--line)}
.ttt-cell:nth-child(-n+6)::after{border-bottom:var(--line-size) solid var(--line)}
.ttt-rounded{border-radius:2cqw}
.ttt-minimal::after{border:0}
.ttt-wood::after{border-style:ridge;border-width:calc(2 * var(--line-size));border-radius:1cqw}
.ttt-wood .ttt-cell::after{border-right-style:ridge;border-bottom-style:ridge}
.ttt-ice{border-radius:1.2cqw;background:#dbf5ff66}
.ttt-ice::after{border-width:calc(1.65 * var(--line-size));box-shadow:inset 0 0 .7cqw .25cqw #f1fdff,0 0 .7cqw #b2eaff}
.ttt-ice::before{content:"❄";position:absolute;z-index:1;top:0;left:0;translate:-45% -45%;pointer-events:none;color:#fff;font-size:3cqw;line-height:1;text-shadow:0 0 .35cqw var(--line)}
.ttt-ice .ttt-cell:last-child::before{content:"❄";position:absolute;z-index:1;right:0;bottom:0;translate:45% 45%;pointer-events:none;color:#fff;font-size:3cqw;line-height:1;text-shadow:0 0 .35cqw var(--line)}
.ttt-canvas button{font:inherit;cursor:pointer}
.ttt-cell{position:relative;display:grid;place-items:center;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:#fffbf022;color:var(--text)}
.ttt-cell:disabled{cursor:default;opacity:1}
.ttt-cell.ttt-attempted{background:repeating-linear-gradient(135deg,#16374b28 0 .35cqw,#16374b42 .35cqw .7cqw)}
.ttt-cell:not(:disabled):hover,.ttt-cell:focus-visible{background:#fff8;border-radius:.4rem}
.ttt-cell.ttt-winner{background:#ffe272e6}
.ttt-token{width:var(--token-size);height:var(--token-size);object-fit:contain;display:grid;place-items:center;line-height:1;font-family:system-ui;container-type:size;font-size:min(8cqw,100cqh)}
span.ttt-token{width:auto;height:auto;container-type:normal}
.ttt-placed{animation:ttt-pop .25s ease-out}
.ttt-celebrate{animation:ttt-pop .45s ease-out 2}
@keyframes ttt-pop{0%{scale:.84}60%{scale:1.08}100%{scale:1}}
@media(prefers-reduced-motion:reduce){.ttt-placed,.ttt-celebrate{animation:none}}
.ttt-status,.ttt-restart{position:absolute;z-index:9;top:3%;font-size:clamp(12px,calc(2.1cqw * var(--scale)),30px)}
.ttt-status{left:3%;display:grid;gap:.15em;max-width:70%;overflow-wrap:anywhere;background:var(--popup);border-radius:.55em;padding:.3em .6em}
.ttt-teams{font-size:.68em}
.ttt-canvas .ttt-restart{right:3%;font-size:clamp(12px,calc(1.8cqw * var(--scale)),26px)}
.ttt-restart,.ttt-popup button{border:1px solid #432b3a55;border-radius:.55em;padding:.5em .8em;color:var(--text);background:var(--button)}
.ttt-popup{width:min(88%,48rem);max-width:88vw;max-height:90dvh;margin:auto;padding:1em;border:0;border-radius:.8em;box-shadow:0 12px 55px #21152050;color:var(--text);background:var(--popup);font:calc(clamp(14px,2.4vw,24px) * var(--scale))/1.4 var(--font);overflow-wrap:anywhere}
.ttt-popup::backdrop{background:#21152088}
.ttt-popup h2{margin:0 0 .65em;font-size:1.3em}
.ttt-answers,.ttt-short{display:flex;flex-wrap:wrap;gap:.45em}
.ttt-answers p{flex:1 0 100%;margin:0}
.ttt-popup input{max-width:100%;min-width:0;padding:.45em;font:inherit}
`;
