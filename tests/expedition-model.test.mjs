import {test} from 'node:test';
import assert from 'node:assert/strict';
import {walkable,move,spawn,personInLine,SIZE,changeLook,lookDirection,zoomFov,ZOOMS} from '../assets/expedition-model.mjs';
const world=()=>({tiles:Array(SIZE*SIZE).fill('meadow')});
test('world edges, non-finite coordinates, water and rocks cannot be walked through',()=>{
 const s=world();s.tiles[10*SIZE+10]='water';s.tiles[10*SIZE+11]='mountain';
 for(const [x,z] of [[-1,4],[SIZE,4],[NaN,4],[10.5,10.5],[11.5,10.5]])assert.equal(walkable(s,x,z),false);
 assert.equal(walkable(s,10.5,11.5),true);
});
test('substeps stop a long movement at a one-tile water barrier',()=>{
 const s=world();for(let z=0;z<SIZE;z++)s.tiles[z*SIZE+12]='water';
 const p=move(s,{x:10,z:10},5,0);assert(p.x<12);assert(p.x>11.8);
});
test('diagonal movement slides along the obstacle and keeps its remaining axis',()=>{
 const s=world();for(let z=0;z<SIZE;z++)s.tiles[z*SIZE+12]='water';
 const p=move(s,{x:11.5,z:10.5},2,2);assert(p.x<12);assert(Math.abs(p.z-12.5)<.001);
});
test('spawn repairs invalid or flooded saved positions without changing the map',()=>{
 const s=world();s.tiles[10*SIZE+10]='water';const original=s.tiles.slice();
 assert(walkable(s,...Object.values(spawn(s,{x:10.5,z:10.5}))));
 assert(walkable(s,...Object.values(spawn(s,{x:NaN,z:Infinity}))));assert.deepEqual(s.tiles,original);
 s.tiles.fill('water');assert.equal(spawn(s),null);
});
test('a trunk blocks its center but permits walking between trees',()=>{
 const s=world();s.tiles[10*SIZE+10]='deciduous';assert.equal(walkable(s,10.5,10.5),false);assert.equal(walkable(s,10.2,10.2),true);
});
test('people near the shooter, target or intervening line block the shot',()=>{
 const a={x:0,z:0},b={x:30,z:0};
 for(const p of [{x:0,y:8},{x:30,y:8},{x:15,y:9.99}])assert(personInLine([p],a,b));
 assert.equal(personInLine([{x:15,y:10.1}],a,b),false);
 assert(personInLine([{x:2,y:2}],a,a));
});

test('left and right swipes turn the eye in the same direction, at every zoom',()=>{
 for(const zoom of ZOOMS){
  const left=changeLook(0,0,-40,0,zoom),right=changeLook(0,0,40,0,zoom);
  assert(lookDirection(left.yaw,left.pitch).x<0);
  assert(lookDirection(right.yaw,right.pitch).x>0);
  assert(lookDirection(...Object.values(changeLook(0,0,0,-40,zoom))).y>0);
 }
 assert.equal(changeLook(0,0,40,0,4).yaw,changeLook(0,0,40,0,1).yaw/4);
});
test('zoom magnifies around the same sight line by exactly two and four',()=>{
 const base=Math.tan(zoomFov(1)*Math.PI/360);
 for(const zoom of ZOOMS)assert(Math.abs(base/Math.tan(zoomFov(zoom)*Math.PI/360)-zoom)<1e-10);
 const d=lookDirection(.9,-.3);assert(Math.abs(Math.hypot(d.x,d.y,d.z)-1)<1e-10);
 assert(changeLook(0,0,0,-100000).pitch<Math.PI/2);
});
