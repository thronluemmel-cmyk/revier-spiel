/* Photo study cards, exact dental formulas and the vehicle map symbol. */
(root=>{'use strict';const E=root.RevierAdventureArt.esc;
function teeth(p){return `<div class="memory-teeth"><span>Dauergebiss · je Kieferhälfte</span><table aria-label="Zahnformel"><thead><tr><th></th><th>I</th><th>C</th><th>P</th><th>M</th></tr></thead><tbody>${['upper','lower'].map((k,i)=>`<tr><th>${i?'UK':'OK'}</th>${p[k].map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table><strong>${p.total} Zähne insgesamt</strong></div>`;}
function clue(theme,p){return p.cluePhoto?root.RevierPhotoUI.image(p.cluePhoto):teeth(p);}
function quad(ctx,x,y,size,yaw=0){root.RevierMapSymbols.draw(ctx,'quad',x,y,Math.max(14,size),yaw);}
root.RevierCabinPuzzlesArt={clue,quad};
})(typeof window==='undefined'?globalThis:window);
