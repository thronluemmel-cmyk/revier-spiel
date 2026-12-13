/* One bought observation stand per reserve; the raised floor stays above tree crowns. */
(root=>{'use strict';
const N=212,PRICE=100,HEIGHT=4.2,BARE=['meadow','flowers','field','path'];
function defaults(a){if(a.highseat===undefined)a.highseat={owned:false,x:null,z:null,occupied:false};return a;}
function seat(s){return defaults(root.RevierAdventure.ensure(s)).highseat;}
function validSite(s,x,z){
 if(!Number.isInteger(x)||!Number.isInteger(z)||x<0||x>=N||z<0||z>=N-1)return false;
 if(root.RevierWorkshop?.conflicts(s,x,z)||root.RevierWorkshop?.conflicts(s,x,z+1))return false;
 if(![z,z+1].every(row=>BARE.includes(s.tiles[row*N+x])&&!(root.RevierBridges?.height(s,x+.5,row+.5)>0)))return false;
 const c=s.cabin;return !c||x!==c.x||![c.z,c.z+1].some(row=>row===z||row===z+1);
}
function valid(s){const h=s.adventure?.highseat;if(h===undefined)return true;if(!h||Array.isArray(h)||typeof h.owned!=='boolean'||typeof h.occupied!=='boolean'||h.occupied&&(s.adventure.boat?.aboard||s.adventure.quad?.aboard))return false;if(h.x===null||h.z===null)return h.x===null&&h.z===null&&!h.occupied;return h.owned&&validSite(s,h.x,h.z);}
function entry(s){const h=seat(s);return h.x===null?null:{x:h.x+.5,z:h.z+1.3};}
function blocks(s,x,z){const h=s.adventure?.highseat;return !!h&&h.x!==null&&Math.abs(x-h.x-.5)<.46&&Math.abs(z-h.z-.5)<.46;}
function blocksVehicle(s,x,z){const h=s.adventure?.highseat;return !!h&&h.x!==null&&Math.floor(x)===h.x&&(Math.floor(z)===h.z||Math.floor(z)===h.z+1);}
function conflictsCabin(s,x,z){const h=s.adventure?.highseat;return !!h&&h.x!==null&&x===h.x&&[z,z+1].some(row=>row===h.z||row===h.z+1);}
function canPlace(s,x,z){const q=s.adventure?.quad;return validSite(s,x,z)&&(!q||q.x===null||Math.hypot(q.x-x-.5,q.z-z-1)>=1.4);}
function buy(s){const a=root.RevierAdventure.ensure(s),h=seat(s);if(h.owned)return {ok:true,duplicate:true};if(a.wallet.balance<PRICE)return {ok:false,reason:'Für den Hochsitz brauchst du 100 Reviertaler.'};a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;h.owned=true;return {ok:true};}
function place(s,x,z){const h=seat(s);if(!h.owned||h.x!==null)return {ok:false,reason:h.owned?'Dein Hochsitz steht bereits im Revier.':'Kaufe zuerst einen Hochsitz.'};if(!canPlace(s,x,z))return {ok:false,reason:'Wähle freies Land mit einem freien Landfeld direkt unterhalb für die Leiter. Keine Brücke, Bäume oder Fahrzeuge am Einstieg.'};h.x=x;h.z=z;return {ok:true};}
function canClimb(s,p){if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z))return false;const a=root.RevierAdventure.ensure(s),h=seat(s),e=entry(s);if(!e||h.occupied||a.boat.aboard||a.quad.aboard||Math.hypot(p.x-e.x,p.z-e.z)>1.3)return false;const steps=Math.max(1,Math.ceil(Math.hypot(p.x-e.x,p.z-e.z)/.08));for(let n=0;n<=steps;n++)if(!root.RevierAdventure.land(s,p.x+(e.x-p.x)*n/steps,p.z+(e.z-p.z)*n/steps))return false;return true;}
function climb(s,p){if(!canClimb(s,p))return {ok:false,reason:'Gehe zu Fuß direkt vor die Leiter des Hochsitzes.'};const h=seat(s);h.occupied=true;const position={x:h.x+.5,z:h.z+.5};s.expeditionPosition={...position,yaw:0};return {ok:true,position,yaw:0};}
function descend(s){const h=seat(s),e=entry(s);if(!h.occupied||!e||!root.RevierAdventure.land(s,e.x,e.z))return {ok:false,reason:'Der Einstieg an der Leiter muss frei sein.'};h.occupied=false;s.expeditionPosition={...e,yaw:0};return {ok:true,position:e,yaw:0};}
function protectsTile(s,index,type){const h=s.adventure?.highseat;if(!h||h.x===null)return false;const before=s.tiles[index];s.tiles[index]=type;try{return !validSite(s,h.x,h.z);}finally{s.tiles[index]=before;}}
function parts(){
 const out=[],add=(color,x,y,z,w,h,d,rz=0,solid=true)=>out.push({color,x,y,z,w,h,d,rz,solid,shape:'box'});
 for(const x of [-.40,.40])for(const z of [-.40,.40])add(0x765034,x,HEIGHT/2,z,.085,HEIGHT,.085);
 for(const z of [-.40,.40])for(const sign of [-1,1])add(0x85603d,0,HEIGHT*.46,z,.055,HEIGHT*.82,.055,sign*.23);
 add(0xa67a49,0,HEIGHT-.06,0,1.10,.12,1.10);
 for(let n=0;n<9;n++)add(n%2?0xb68b53:0xa27846,0,HEIGHT+.008,-.48+n*.12,1.08,.025,.115);
 for(const x of [-.48,.48]){add(0x795335,x,HEIGHT+.64,-.43,.07,1.28,.07);add(0x795335,x,HEIGHT+.64,.43,.07,1.28,.07);add(0x987044,x,HEIGHT+.38,0,.065,.12,1.05);}
 add(0x987044,0,HEIGHT+.38,-.48,1.05,.12,.065);add(0x987044,-.34,HEIGHT+.38,.48,.30,.12,.065);add(0x987044,.34,HEIGHT+.38,.48,.30,.12,.065);
 add(0x3e5942,0,HEIGHT+1.30,0,1.30,.10,1.30);add(0x68805a,0,HEIGHT+1.36,0,1.12,.025,1.14);out[out.length-1].roof=true;out[out.length-2].roof=true;
 add(0x8a633e,0,HEIGHT+.24,-.30,.70,.07,.27);for(const x of [-.28,.28])add(0x795335,x,HEIGHT+.10,-.30,.06,.20,.18);
 // The ladder reaches from the reserved front tile to the platform entrance.
 for(const x of [-.20,.20]){const p={color:0x9a7046,x,y:HEIGHT/2,z:.77,w:.06,h:Math.hypot(HEIGHT,.66),d:.06,rz:0,rx:-Math.atan2(.66,HEIGHT),solid:true,shape:'box'};out.push(p);}
 for(let n=0;n<16;n++){const t=(n+.5)/16;add(0xb28b58,0,t*HEIGHT,1.10-t*.66,.45,.045,.065);}
 return out;
}
function drawMap(c,s,x,y,size){const h=seat(s);if(h.x===null)return;c.save();c.translate(x,y);const r=size*.42;c.fillStyle='#755335';for(const side of [-1,1])c.fillRect(side*r-r*.08,-r*.6,r*.16,r*1.5);c.fillStyle='#b69259';c.fillRect(-r,-r*.7,r*2,r*.20);c.strokeStyle='#c5a46e';c.lineWidth=Math.max(1,size*.04);c.beginPath();c.moveTo(-r*.34,r*.6);c.lineTo(-r*.34,r*1.35);c.moveTo(r*.34,r*.6);c.lineTo(r*.34,r*1.35);for(let n=0;n<4;n++){const yy=r*.65+n*r*.18;c.moveTo(-r*.34,yy);c.lineTo(r*.34,yy);}c.stroke();c.fillStyle='#405c42';c.fillRect(-r*1.13,-r*.94,r*2.26,r*.23);c.restore();}
root.RevierHighseat={PRICE,HEIGHT,defaults,valid,validSite,canPlace,buy,place,entry,canClimb,climb,descend,blocks,blocksVehicle,conflictsCabin,protectsTile,parts,drawMap};
Object.assign(root.RevierAdventure,{buyHighseat:buy,placeHighseat:place});
})(typeof window==='undefined'?globalThis:window);
