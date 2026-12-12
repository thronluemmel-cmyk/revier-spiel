import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../assets/adventure-data.js';
import '../assets/adventure-model.js';
import '../assets/adventure-art.js';
const M=globalThis.RevierAdventure,D=globalThis.RevierAdventureData,A=globalThis.RevierAdventureArt,N=212;
const world=()=>({month:8,tiles:Array(N*N).fill('meadow')});
function earn(s,n){for(let i=0;i<n;i++){const q=M.question(s,'tracks');assert(M.answer(s,q.token,q.id).correct);}}
function lake(s){for(let z=20;z<30;z++)for(let x=20;x<30;x++)s.tiles[z*N+x]='water';}
test('legacy saves gain a zero wallet; impossible balances, duplicate finds and malformed boats are rejected',()=>{
 const s=world();assert(M.valid(s));M.ensure(s);assert(M.valid(s));
 for(const change of [a=>a.wallet.balance=-1,a=>a.wallet.earned=1,a=>a.stats.tracks.correct=1,a=>a.boat.aboard=true,a=>a.boat.x=3,a=>a.collected=['8:3','8:3']]){const next=structuredClone(s);change(next.adventure);assert.equal(M.valid(next),false);}
});
test('each question rewards once, wrong choices give zero and stale answers cannot pay another question',()=>{
 const s=world(),a=M.ensure(s),q=M.question(s,'tracks');assert.equal(q.options.length,4);
 assert(M.answer(s,q.token,q.id).correct);assert.equal(M.answer(s,q.token,q.id).ok,false);assert.equal(a.wallet.balance,1);
 const next=M.question(s,'eggs');assert.notEqual(next.token,q.token);assert.equal(M.answer(s,q.token,q.id).ok,false);
 assert.equal(M.answer(s,next.token,next.options.find(x=>x!==next.id)).correct,false);assert.equal(a.wallet.balance,1);assert(M.valid(s));
 assert.equal(M.answer(s,next.token,next.id).ok,false);assert(M.valid(JSON.parse(JSON.stringify(s))));
});
test('24 seasonal mushroom species have persistent deterministic finds and can only be collected once',()=>{
 const s=world();s.tiles.fill('deciduous');for(let i=0;i<s.tiles.length;i+=3)s.tiles[i]='deadwood';for(let i=1;i<s.tiles.length;i+=3)s.tiles[i]='conifer';
 const funds=M.mushrooms(s);assert(funds.length>100);assert.deepEqual(M.mushrooms(structuredClone(s)),funds);const eligible=D.mushrooms.filter(f=>f.months.includes(9)&&f.habitats.some(h=>['deciduous','conifer','deadwood'].includes(h)));assert.equal(new Set(funds.map(f=>f.id)).size,eligible.length);
 const fund=funds[0],q=M.question(s,'mushroom',fund);assert(M.answer(s,q.token,M.fungi[q.id].edible).correct);assert(!M.mushrooms(s).some(f=>f.key===fund.key));
 assert(!M.question(s,'mushroom',fund));assert.equal(M.answer(s,q.token,M.fungi[q.id].edible).ok,false);assert(M.valid(s));assert.equal(s.adventure.finds[fund.id],1);
 const restored=JSON.parse(JSON.stringify(s));assert(!M.mushrooms(restored).some(f=>f.key===fund.key));restored.month=9;assert(M.mushrooms(restored).some(f=>f.id==='auster'));
 const poison=M.mushrooms(s).find(f=>!M.fungi[f.id].edible),p=M.question(s,'mushroom',poison);assert.equal(M.answer(s,p.token,true).correct,false);assert(!M.mushrooms(s).some(f=>f.key===poison.key));assert.equal(s.adventure.wallet.balance,1);assert(M.valid(s));
});
test('boat purchase costs exactly 50 earned coins and cannot charge twice or overdraw',()=>{
 const s=world(),a=M.ensure(s);earn(s,49);assert.equal(M.buyBoat(s).ok,false);assert.equal(a.wallet.balance,49);earn(s,1);assert(M.buyBoat(s).ok);assert.equal(a.wallet.balance,0);assert.equal(a.wallet.spent,50);assert.equal(M.buyBoat(s).ok,false);assert.equal(a.wallet.balance,0);assert(M.valid(s));
});
test('boat placement requires water directly touching accessible land, boarding requires nearby land',()=>{
 const s=world();lake(s);earn(s,50);M.buyBoat(s);assert.equal(M.placeBoat(s,25,25).ok,false);assert.equal(M.placeBoat(s,19,25).ok,false);
 for(let z=20;z<30;z++)s.tiles[z*N+19]='mountain';assert.equal(M.placeBoat(s,20,25).ok,false);s.tiles[25*N+19]='meadow';
 assert(M.placeBoat(s,20,25).ok);assert.equal(M.placeBoat(s,29,25).ok,false);assert.equal(M.board(s,{x:10,z:25}).ok,false);assert.equal(M.board(s,{x:21,z:25}).ok,false);
 assert.equal(M.board(s,{x:19.5,z:24.5}).ok,false);assert.equal(M.board(s,{x:18.9,z:25.5}).ok,false);assert(M.board(s,{x:19.5,z:25.5}).ok);assert(M.valid(s));assert.equal(M.protectsTile(s,25*N+20,'meadow'),true);assert.equal(M.protectsTile(s,25*N+20,'water'),false);
});
test('boat moves only across water, cannot tunnel through land and exits only beside a safe shore',()=>{
 const s=world();lake(s);earn(s,50);M.buyBoat(s);M.placeBoat(s,20,25);M.board(s,{x:19.5,z:25.5});
 let p=M.moveBoat(s,s.adventure.boat,4,0,Math.PI/2);assert(p.x>24);assert.equal(M.disembark(s).ok,false);assert(s.adventure.boat.aboard);
 for(let z=20;z<30;z++)s.tiles[z*N+27]='meadow';p=M.moveBoat(s,p,10,0,Math.PI/2);assert(p.x<26.83&&p.x>26.7);assert(M.boatWater(s,p.x,p.z));
 const exit=M.disembark(s);assert(exit.ok);assert(M.land(s,exit.position.x,exit.position.z));assert.equal(s.adventure.boat.aboard,false);assert(M.valid(JSON.parse(JSON.stringify(s))));
});
test('learning materials have source links, licensed available photos, distinct options and the depicted egg count',()=>{
 assert.equal(D.mushrooms.length,24);assert.equal(D.tracks.length,16);assert.equal(D.birds.length,16);
 for(const a of Object.values(D.animals)){assert(fs.existsSync(new URL('../'+a.image,import.meta.url)));assert(a.credit.author&&a.credit.license&&a.credit.licenseUrl&&a.credit.url);}
 for(const item of [...D.mushrooms,...D.tracks,...D.birds])assert(item.sources.some(s=>s.startsWith('https://')));
 for(const b of D.birds){assert.equal(b.options.length,4);assert.equal(new Set(b.options).size,4);assert(b.options.includes(b.id));assert.equal((A.nest(b).match(/<g transform="translate\(/g)||[]).length,b.count);}
 for(const t of D.tracks)assert(A.track(t).includes('Schematische'));
});
test('expanded pool includes 12 edible, 8 poisonous and 4 inedible species, all growing in the game',()=>{
 const s=world();s.month=9;const habitats=['deciduous','conifer','deadwood','meadow','path'];s.tiles=s.tiles.map((_,i)=>habitats[i%habitats.length]);
 const funds=M.mushrooms(s),seen=new Set(funds.map(f=>f.id));assert.equal(seen.size,24);
 assert.deepEqual(['edible','poisonous','inedible'].map(c=>D.mushrooms.filter(f=>f.edibility===c).length),[12,8,4]);
 for(const f of D.mushrooms){assert.equal(f.edible,f.edibility==='edible');const fund=funds.find(x=>x.id===f.id),q=M.question(s,'mushroom',fund);assert.equal(M.answer(s,q.token,!f.edible).correct,false);}
 assert.equal(s.adventure.wallet.balance,0);assert.equal(s.adventure.stats.mushroom.answered,24);assert.equal(Object.keys(s.adventure.finds).length,24);assert(M.valid(s));
});
test('every track and bird is selectable with four pictured choices; legacy question IDs remain valid',()=>{
 for(const [kind,pool]of[['tracks',D.tracks],['eggs',D.birds]])for(const item of pool){const s=world(),idx=pool.indexOf(item);const q=M.question(s,kind,null,()=>(idx+.1)/pool.length);assert.equal(q.id,item.id);assert.equal(q.options.length,4);assert(q.options.every(id=>D.animals[id]));assert.equal(new Set(q.options).size,4);assert(M.answer(s,q.token,q.id).correct);assert(M.valid(s));}
 const s=world();M.ensure(s);s.adventure.nextQuestion=3;s.adventure.question={token:2,kind:'tracks',id:'reh',options:['reh','eichhoernchen','dachs','rotfuchs'],answered:false};assert(M.valid(s));assert(M.answer(s,2,'reh').correct);assert(M.valid(s));
});
