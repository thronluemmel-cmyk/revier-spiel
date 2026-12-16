import {test} from 'node:test';
import assert from 'node:assert/strict';
import {move} from '../assets/expedition-model.mjs';
globalThis.window=globalThis;
for(const name of ['bridges','adventure-data','adventure-model','wardrobe','cabin-puzzles-data','cabin-puzzles-model','highseat','cabin','workshop','dogs','dog-art'])await import('../assets/'+name+'.js');
const N=212,M=RevierAdventure,D=RevierDogs;
const world=()=>({month:9,skyHours:12,tiles:Array(N*N).fill('meadow'),trees:Array(N*N).fill(null),treePlanted:Array(N*N).fill(null),cabin:{x:50,z:50}});
function earn(s,coins){for(let i=0;i<coins;i++){const q=M.question(s,'tracks');assert(M.answer(s,q.token,q.id).ok);}}
function home(){const s=world();earn(s,1000);assert(D.buyKennel(s).ok);assert(D.place(s,52,50).ok);return s;}
test('each of five unique dogs requires a separate purchased and placed kennel',()=>{
 const s=world();assert(M.valid(s));M.ensure(s);assert.deepEqual(D.state(s).owned,[]);assert(M.valid(s));assert.equal(D.buyKennel(s).ok,false);earn(s,1000);
 const sites=[[52,50],[48,50],[50,52],[50,48],[52,52]];
 for(const [i,dog] of D.catalog.entries()){
  assert.equal(D.buyDog(s,dog.id).ok,false);assert(D.buyKennel(s).ok);assert.equal(D.buyDog(s,dog.id).ok,false);assert(D.place(s,...sites[i],i).ok);
  const balance=s.adventure.wallet.balance;assert(D.buyDog(s,dog.id).ok);assert.equal(s.adventure.wallet.balance,balance-100);assert(D.buyDog(s,dog.id).duplicate);assert.equal(s.adventure.wallet.balance,balance-100);assert(M.valid(s));
 }
 assert.equal(D.kennels(s).length,5);assert.equal(D.buyKennel(s).ok,false);assert.equal(s.adventure.wallet.spent,1000);assert.equal(s.adventure.wallet.balance,0);assert.equal(D.active(s).id,'dalmatian');assert.equal(D.residents(s).length,4);
 assert(D.select(s,'golden').ok);assert.equal(D.active(s).id,'golden');assert.equal(D.residents(s).length,4);assert(D.residents(s).some(d=>d.id==='dalmatian'));assert.equal(D.select(s,'__proto__').ok,false);assert(D.select(s,null).ok);assert.equal(D.active(s),null);assert.equal(D.residents(s).length,5);assert(M.valid(s));
});
test('kennel positions enforce distance, terrain, both entrances, existing structures and parked quads in either purchase order',()=>{
 const s=home();for(const [x,z]of [[50,50],[50,51],[50,49],[54,50],[52.1,50],[-1,50],[212,50]])assert.equal(D.place(s,x,z).ok,false,`${x},${z}`);
 for(const terrain of ['water','mountain','deciduous','hedge','deadwood']){s.tiles[53*N+50]=terrain;assert.equal(D.place(s,50,52).ok,false,terrain);s.tiles[53*N+50]='meadow';}
 assert.equal(RevierHighseat.place(s,52,50).ok,false);assert(RevierHighseat.buy(s).ok);assert.equal(RevierHighseat.place(s,52,50).ok,false);assert(M.buyQuad(s).ok);assert.equal(M.placeQuad(s,52,51).ok,false);assert(RevierWorkshop.buyFire(s).ok);assert.equal(RevierWorkshop.place(s,52,51).ok,false);
 assert(D.place(s,48,50).ok);assert(M.placeQuad(s,52,50).ok);assert.equal(D.place(s,52,50).ok,false);assert(RevierHighseat.place(s,50,52).ok);assert.equal(D.place(s,50,52).ok,false);assert(RevierWorkshop.place(s,50,48).ok);assert.equal(D.place(s,50,48).ok,false);assert(M.valid(s));
});
test('painting and foot or quad movement cannot overwrite the kennel or its entrance; demolition packs it without losing purchases',()=>{
 const s=home();D.buyDog(s,'labrador');assert(M.protectsTile(s,50*N+52,'water'));assert(M.protectsTile(s,51*N+52,'deciduous'));assert.equal(M.protectsTile(s,51*N+52,'flowers'),false);
 assert.equal(M.land(s,52.5,50.5),false);assert(move(s,{x:52.5,z:51.5},0,-2).z>50.8);assert.equal(M.quadLand(s,52.5,51.5),false);
 const wallet=structuredClone(s.adventure.wallet);assert(RevierCabin.demolish(s));assert.equal(s.adventure.dogs.kennel.x,null);assert.deepEqual(s.adventure.dogs.owned,['labrador']);assert.equal(D.active(s),null);assert(M.valid(s));
 assert(RevierCabin.build(s,90,90));assert.equal(D.place(s,52,50).ok,false);assert(D.place(s,92,90).ok);assert.equal(D.active(s).id,'labrador');assert.deepEqual(s.adventure.wallet,wallet);assert(M.valid(s));
});
test('save validation rejects forged spending, dogs without a kennel, duplicate pets, unknown breeds, multiple companions and distant sites',()=>{
 const s=home();D.buyDog(s,'shepherd');assert(M.valid(JSON.parse(JSON.stringify(s))));
 for(const edit of [n=>n.adventure.wallet.spent--,n=>n.adventure.dogs.kennel.owned=false,n=>n.adventure.dogs.owned.push('shepherd'),n=>n.adventure.dogs.owned[0]='__proto__',n=>n.adventure.dogs.active='golden',n=>n.adventure.dogs.active=['shepherd'],n=>n.adventure.dogs.kennel.x=200,n=>n.adventure.dogs.kennel.z=null,n=>n.adventure.dogs=null]){const n=structuredClone(s);edit(n);assert.equal(M.valid(n),false);}
});
test('one companion follows a moving figure, changes sides smoothly and leaves gameplay and purchases untouched',()=>{
 const s=home();D.buyDog(s,'golden');const before=JSON.stringify(s),p={x:70.5,z:70.5},f=D.createFollower(s,p,0);let sawLeft=false,sawRight=false;
 for(let i=0;i<600;i++){p.z-=.055;const old={x:f.x,z:f.z};D.stepFollower(s,f,p,0,.05);assert(D.walkable(s,f.x,f.z));assert(Math.hypot(f.x-old.x,f.z-old.z)<=.251);assert(Math.hypot(f.x-p.x,f.z-p.z)<1.5);sawLeft||=f.x<p.x-.4;sawRight||=f.x>p.x+.4;}
 assert(sawLeft&&sawRight);assert.equal(JSON.stringify(s),before);const stopped={x:f.x,z:f.z};D.stepFollower(s,f,{x:p.x,z:p.z-2},0,.05,{boat:true});assert.equal(f.x,stopped.x);assert.equal(f.z,stopped.z);
});
test('bounded dog routes go around water and tree trunks and never move through blocked ground',()=>{
 const s=world();s.cabin=null;for(let z=47;z<=53;z++)s.tiles[z*N+52]='water';const a={x:50.5,z:50.5},b={x:54.5,z:50.5},path=D.route(s,a,b);assert(path.length>0);let prior=a;for(const p of path){assert(D.segment(s,prior,p));prior=p;}
 const f=D.createFollower(s,a,0);for(let i=0;i<1000&&Math.hypot(f.x-b.x,f.z-b.z)>1.2;i++){const old={x:f.x,z:f.z};D.stepFollower(s,f,b,0,.05);assert(D.walkable(s,f.x,f.z));assert(D.segment(s,old,f));}assert(Math.hypot(f.x-b.x,f.z-b.z)<1.2);
 s.tiles[50*N+56]='deciduous';s.trees[50*N+56]='eiche';const trees=D.route(s,{x:55,z:50.5},{x:58,z:50.5});assert(trees.length>0);assert(trees.every(p=>D.walkable(s,p.x,p.z)));
});
test('all five breeds have distinct rounded models, four articulated legs, a tail and locally available shop art',()=>{
 const variants=new Set();for(const dog of D.catalog){const form=RevierDogArt.form(dog.id);assert.equal(form.legs.length,4);assert(RevierDogArt.svg(dog.id).includes('data-dog-breed="'+dog.id+'"'));variants.add(JSON.stringify(form));for(const p of [...form.parts,...form.head.parts,...form.tail.parts,...form.legs.flatMap(l=>l.parts)]){assert(['box','round','branch','cone'].includes(p.shape));assert([p.x,p.y,p.z,p.w,p.h,p.d,p.rx,p.ry,p.rz].every(Number.isFinite));assert(p.w>0&&p.h>0&&p.d>0);}}assert.equal(variants.size,5);
});

test('legacy multi-dog saves retain every purchase and get the missing kennel slots without spending twice',()=>{
 const s=home(),a=M.ensure(s);a.dogs={version:1,kennel:{owned:true,x:52,z:50},owned:D.catalog.map(d=>d.id),active:'golden'};a.wallet.spent=600;a.wallet.balance=a.wallet.earned-600;
 assert(M.valid(s));const wallet=structuredClone(a.wallet);M.ensure(s);assert.equal(a.dogs.version,2);assert.equal(a.dogs.legacyExtra,4);assert.equal(D.kennels(s).length,5);assert.deepEqual(a.wallet,wallet);assert(M.valid(s));assert.equal(D.active(s),null);
 const sites=[[48,50],[50,52],[50,48],[52,52]];for(let i=1;i<5;i++)assert(D.place(s,...sites[i-1],i).ok);assert.equal(D.active(s).id,'golden');assert.equal(D.residents(s).length,4);assert(M.valid(JSON.parse(JSON.stringify(s))));
 assert.equal(D.place(s,52,51,1).ok,false);assert(M.protectsTile(s,52*N+50,'water'));assert(RevierCabin.demolish(s));assert(D.kennels(s).every(k=>k.x===null));assert.equal(D.residents(s).length,0);assert.equal(a.dogs.owned.length,5);assert.deepEqual(a.wallet,wallet);assert(M.valid(s));
});
test('resident dogs walk outdoors in their own small yard, never follow the player, and stay on valid land',()=>{
 const s=home();D.buyDog(s,'labrador');D.select(s,null);const k=D.home(s,'labrador'),f=D.createResident(s,'labrador'),start={x:f.x,z:f.z},snapshot=JSON.stringify(s);let moved=false;
 for(let i=0;i<3000;i++){const previous={x:f.x,z:f.z};D.stepResident(s,f,'labrador',.1);assert(D.walkable(s,f.x,f.z));assert(D.segment(s,previous,f));assert(Math.hypot(f.x-k.x-.5,f.z-k.z-.5)<=1.8);moved||=Math.hypot(f.x-start.x,f.z-start.z)>.1;}assert(moved);assert.equal(JSON.stringify(s),snapshot);
});
test('wooden name signs stand beside and in front of the kennel with a grounded post and solid board',()=>{const A=RevierDogArt,p=A.signLayout,parts=A.nameSignParts(),post=parts.find(p=>p.role==='post'),board=parts.find(p=>p.role==='board');assert.equal(parts.length,2);assert.equal(post.y-post.h/2,0);assert(p.x>.85&&p.z>1);assert.equal(board.y,p.boardY);assert(board.w>.5&&board.d>0&&board.y-board.h/2<post.h);assert.equal(post.shape,'box');assert.equal(board.shape,'box');});
