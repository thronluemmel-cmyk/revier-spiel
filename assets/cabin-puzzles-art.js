/* Photo study cards, exact dental formulas and the vehicle map symbol. */
(root=>{'use strict';const E=root.RevierAdventureArt.esc;
function teeth(p){return `<div class="memory-teeth"><span>Dauergebiss · je Kieferhälfte</span><table aria-label="Zahnformel"><thead><tr><th></th><th>I</th><th>C</th><th>P</th><th>M</th></tr></thead><tbody>${['upper','lower'].map((k,i)=>`<tr><th>${i?'UK':'OK'}</th>${p[k].map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table><strong>${p.total} Zähne insgesamt</strong></div>`;}
function clue(theme,p){return p.cluePhoto?root.RevierPhotoUI.image(p.cluePhoto):teeth(p);}
function quad(ctx,x,y,size,yaw=0){ctx.save();ctx.translate(x,y);ctx.rotate(-yaw);const w=Math.max(9,size*.65),h=Math.max(13,size*.9);ctx.fillStyle='#242d2a';for(const side of [-1,1])for(const end of [-1,1])ctx.fillRect(side*w*.45-w*.16,end*h*.32-h*.16,w*.32,h*.32);ctx.fillStyle='#a5bd62';ctx.strokeStyle='#273b28';ctx.lineWidth=1.5;ctx.fillRect(-w*.35,-h*.5,w*.7,h);ctx.strokeRect(-w*.35,-h*.5,w*.7,h);ctx.fillStyle='#30413a';ctx.fillRect(-w*.18,-h*.12,w*.36,h*.45);ctx.fillStyle='#f6e5a5';ctx.fillRect(-w*.3,-h*.5,w*.6,h*.1);ctx.restore();}
root.RevierCabinPuzzlesArt={clue,quad};
})(typeof window==='undefined'?globalThis:window);
