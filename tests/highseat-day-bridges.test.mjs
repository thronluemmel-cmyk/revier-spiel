import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {move,cameraRig,EYE_HEIGHT} from '../assets/expedition-model.mjs';
globalThis.window=globalThis;
for(const f of ['bridges','adventure-data','wardrobe','adventure-model','cabin-puzzles-data','cabin-puzzles-model','highseat','cabin'])await import('../assets/'+f+'.js');
globalThis.RevierHuntingClock={solar:()=>({rise:6,set:18})};await import('../assets/world.js');
const B=RevierBridges,H=RevierHighseat,M=RevierAdventure,W=RevierWardrobe,N=212,world=()=>({month:8,skyHours:12,tiles:Array(N*N).fill('meadow'),trees:Array(N*N).fill(null),cabin:null});
function earn(s,n){for(let i=0;i<n;i++){const q=M.question(s,'tracks');M.answer(s,q.token,q.id);}}
test('all four bridge turns have one flat platform and rails only on the outside of the bend',()=>{
 for(const dx of [-1,1])for(const dz of [-1,1]){
  const s=world();for(let z=20;z<33;z++)for(let x=20;x<33;x++)s.tiles[z*N+x]='water';
  for(let n=0;n<6;n++){s.tiles[(26+n*dz)*N+26]='path';s.tiles[26*N+26+n*dx]='path';}
  assert.equal(B.axis(s,26,26),'corner');for(const x of [.01,.5,.99])for(const z of [.01,.5,.99])assert.equal(B.height(s,26+x,26+z),B.HEIGHT);
  assert.deepEqual(new Set(B.railSides(s,26,26).map(a=>a.join(','))),new Set([[-dx,0],[0,-dz]].map(a=>a.join(','))));
  const deck=B.parts(s,26,26).filter(p=>p.h===.09);assert.equal(deck.length,10);assert(deck.every(p=>Math.abs(p.y+p.h/2-B.HEIGHT)<1e-9));
  let p=move(s,{x:26.5,z:26.5+dz},0,-dz);assert(Math.abs(p.z-26.5)<1e-6);p=move(s,p,dx*2,0);assert(Math.abs(p.x-(26.5+dx*2))<1e-6);assert(M.boatWater(s,26.5,26.5));
 }
});
test('daylight takes twice as long, night keeps its speed, and steps split exactly at sunrise and sunset',()=>{
 const clock=RevierWorld.advanceHours;assert.equal(clock(12,10,6,18),12.5);assert.equal(clock(22,10,6,18),23);assert.equal(clock(5.5,10,6,18),6.25);assert.equal(clock(17.75,10,6,18),18.5);
 assert.equal(clock(6,240,6,18),18);assert.equal(clock(18,120,6,18),30);assert.equal(clock(6,360*100+10,6,18),2406.5);assert.equal(clock(7,180,7,16),16);
 const s=world();RevierWorld.step(s,10);assert.equal(s.skyHours,12.5);assert.equal(clock(12,NaN,6,18),12);assert.equal(clock(12,-1,6,18),12);
});
test('one 100-coin highseat shares the wallet with clothing, boat and quad and imports old saves',()=>{
 const s=world();earn(s,750);const old=structuredClone(s.adventure.wallet);delete s.adventure.highseat;M.ensure(s);assert.deepEqual(s.adventure.wallet,old);assert.equal(s.adventure.highseat.owned,false);
 assert(H.buy(s).ok);assert.equal(s.adventure.wallet.balance,650);assert(H.buy(s).duplicate);assert.equal(s.adventure.wallet.spent,100);for(const p of W.catalog)W.buy(s,p.id);M.buyBoat(s);M.buyQuad(s);assert.equal(s.adventure.wallet.spent,675);assert.equal(s.adventure.wallet.balance,75);assert(M.valid(s));assert(M.valid(JSON.parse(JSON.stringify(s))));
 const bad=structuredClone(s);bad.adventure.highseat.owned=false;assert.equal(M.valid(bad),false);const poor=world();earn(poor,99);assert.equal(H.buy(poor).ok,false);assert.equal(poor.adventure.wallet.balance,99);
});
test('placement needs free stable land and a clear ladder, while occupied ground stays protected',()=>{
 const s=world();earn(s,100);H.buy(s);for(const type of ['water','mountain','deciduous','hedge','deadwood']){s.tiles[20*N+20]=type;assert.equal(H.place(s,20,20).ok,false);}s.tiles[20*N+20]='meadow';s.tiles[21*N+20]='water';assert.equal(H.place(s,20,20).ok,false);s.tiles[21*N+20]='meadow';assert(H.place(s,20,20).ok);
 assert(M.protectsTile(s,20*N+20,'water'));assert(M.protectsTile(s,21*N+20,'deciduous'));assert(M.protectsTile(s,20*N+20,'cabin'));assert.equal(M.protectsTile(s,20*N+20,'flowers'),false);assert.equal(RevierCabin.canBuild(s,20,20),false);assert.equal(M.quadLand(s,20.5,21.5),false);assert.equal(M.land(s,20.5,20.5),false);assert.equal(M.land(s,20.5,21.3),true);
 assert.equal(M.protectsTile(s,-1,'water'),false);assert.equal(s.tiles.length,N*N);assert(M.valid(s));
});
test('climbing is by the ladder on foot, fixes the view above crowns, and descent restores a safe ground position',()=>{
 const s=world();earn(s,300);H.buy(s);M.buyBoat(s);M.buyQuad(s);H.place(s,20,20);assert.equal(H.climb(s,{x:20.5,z:18.5}).ok,false);assert.equal(H.canClimb(s,{x:NaN,z:21.3}),false);s.adventure.quad.aboard=true;assert.equal(H.climb(s,{x:20.5,z:21.3}).ok,false);s.adventure.quad.aboard=false;
 const r=H.climb(s,{x:20.5,z:21.3});assert(r.ok);assert(s.adventure.highseat.occupied);assert(H.HEIGHT>3.5);assert.equal(cameraRig(r.position,0,-.35,'first',H.HEIGHT).eye.y,H.HEIGHT+EYE_HEIGHT);assert.equal(M.mountQuad(s,{x:20.5,z:21.3}).ok,false);assert(M.valid(s));const saved=JSON.parse(JSON.stringify(s));assert(M.valid(saved));assert(saved.adventure.highseat.occupied);
 const down=H.descend(s);assert(down.ok);assert.equal(s.adventure.highseat.occupied,false);assert(M.land(s,down.position.x,down.position.z));assert(H.parts().some(p=>p.y>H.HEIGHT));const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');assert(sw.includes('assets/highseat.js'));
});

test('fractional solar boundaries keep progressing in long-running saves without a sunset or dawn stall',()=>{
 const clock=RevierWorld.advanceHours,rise=6+17/60,set=19+43/60;
 for(const boundary of [rise,set]){const start=24*100000+boundary-.01,whole=clock(start,10,rise,set);let stepped=start;for(let n=0;n<100;n++)stepped=clock(stepped,.1,rise,set);assert(Math.abs(whole-stepped)<1e-6);assert(stepped>start+.49);}
});
