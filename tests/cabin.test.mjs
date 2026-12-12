import {test} from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import '../assets/cabin.js';
import {walkable,move} from '../assets/expedition-model.mjs';
const cabin=globalThis.RevierCabin;
const world=()=>({tiles:Array(212*212).fill('meadow'),trees:Array(212*212).fill(null),month:24});
test('one cabin per reserve survives JSON; demolition allows relocation',()=>{
 const s=world();assert(cabin.valid(s));assert(cabin.build(s,50,60));assert(!cabin.build(s,80,80));
 assert.deepEqual(s.cabin,{x:50,z:60});assert(cabin.valid(JSON.parse(JSON.stringify(s))));
 assert(cabin.demolish(s));assert(cabin.build(s,80,80));assert.deepEqual(s.cabin,{x:80,z:80});
});
test('invalid buildings, terrain and blocked door approaches are rejected',()=>{
 const s=world();for(const c of [[],[{},{}],{},0,'hut',{x:-1,z:5},{x:212,z:5},{x:4,z:211},{x:4.5,z:5},{x:NaN,z:5}])assert(!cabin.valid({...s,cabin:c}));
 for(const t of ['water','mountain','deciduous','conifer','hedge','deadwood']){s.tiles[60*212+50]=t;assert(!cabin.canBuild(s,50,60));s.tiles[60*212+50]='meadow';s.tiles[61*212+50]=t;assert(!cabin.canBuild(s,50,60));s.tiles[61*212+50]='meadow';}
});
test('door permits entry and exit, substeps cannot cross hut walls',()=>{
 const s=world();cabin.build(s,50,60);
 const entered=move(s,{x:50.5,z:61.5},0,-1);assert(cabin.inside(s,entered));
 assert(!walkable(s,50.05,60.5));assert(!walkable(s,50.5,60.05));assert(!walkable(s,50.1,60.95));
 assert(move(s,{x:49.5,z:60.5},2,0).x<50.14);
 const exited=move(s,entered,0,1);assert(!cabin.inside(s,exited));assert(exited.z>61);
});
test('natural saplings keep the hut and its doorway free',()=>{
 const s=world();cabin.build(s,50,60);for(let z=59;z<=62;z++)for(const x of [49,51]){s.tiles[z*212+x]='deciduous';s.trees[z*212+x]='eiche';}
 const context={window:{RevierWorld:{ensure(){},maturity(){return 1},plant(){}}}};
 vm.runInNewContext(fs.readFileSync(new URL('../assets/trees.js',import.meta.url),'utf8'),context);
 for(let n=0;n<40;n++){context.window.RevierTrees.grow(s,212);s.month+=12;}
 assert.equal(s.tiles[60*212+50],'meadow');assert.equal(s.tiles[61*212+50],'meadow');assert(cabin.valid(s));
});
