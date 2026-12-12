import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../assets/bridges.js';
import '../assets/adventure-data.js';
import '../assets/adventure-model.js';
globalThis.window=globalThis;
await import('../assets/cabin-puzzles-data.js');
await import('../assets/cabin-puzzles-model.js');
import {move,cameraRig,EYE_HEIGHT} from '../assets/expedition-model.mjs';
const B=RevierBridges,M=RevierAdventure,N=212;
function world(axis='z'){
 const s={month:8,tiles:Array(N*N).fill('meadow'),trees:Array(N*N).fill(null),cabin:null};
 for(let z=102;z<=108;z++)for(let x=101;x<=111;x++)s.tiles[(axis==='z'?z:x)*N+(axis==='z'?x:z)]='water';
 for(let z=100;z<=110;z++)s.tiles[(axis==='z'?z:106)*N+(axis==='z'?106:z)]='path';
 return s;
}
function earn(s,n){for(let i=0;i<n;i++){const q=M.question(s,'tracks');M.answer(s,q.token,q.id);}}
test('opposite water banks automatically create bridges in both orientations, including old JSON saves',()=>{
 for(const a of ['x','z']){const s=world(a),copy=JSON.parse(JSON.stringify(s));assert.equal(B.axis(copy,106,106),a);assert(B.water(copy,106,106));assert.equal(B.axis(copy,100,100),null);assert.equal(copy.tiles[106*N+106],'path');}
 const s=world();s.tiles[105*N+100]='path';assert.equal(B.axis(s,100,105),null,'a path beside water on one side stays an ordinary path');
 const edge=world();edge.tiles[0]='path';edge.tiles[1]='water';edge.tiles[211]='water';assert.equal(B.axis(edge,0,0),null,'row boundaries cannot wrap');
 s.tiles[105*N+105]='water';assert.equal(B.axis(s,106,105),'z');s.tiles[105*N+107]='meadow';assert.equal(B.axis(s,106,105),null);s.tiles[105*N+107]='water';assert.equal(B.axis(s,106,105),'z');
});
test('boats cross beneath both bridge directions without tunnelling into ordinary paths or land',()=>{
 for(const a of ['x','z']){
  const s=world(a);earn(s,50);assert(M.buyBoat(s).ok);
  const start=a==='z'?{x:103.5,z:105.5}:{x:105.5,z:103.5};Object.assign(s.adventure.boat,{...start,yaw:0,aboard:true});
  const p=M.moveBoat(s,start,a==='z'?6:0,a==='x'?6:0,0);assert(Math.hypot(p.x-start.x,p.z-start.z)>5.99);assert(M.valid(s));
  const wall=a==='z'?world():world('x');wall.tiles[106*N+106]='mountain';const stopped=M.moveBoat(wall,a==='z'?{x:105.5,z:106.5}:{x:106.5,z:105.5},a==='z'?4:0,a==='x'?4:0,0);assert(a==='z'?stopped.x<105.83:stopped.z<105.83);
 }
});
test('foot and quad travel above the water, smooth ramps lift the camera, and the water-level camera fits below the deck',()=>{
 const s=world();assert.equal(B.height(s,106.5,105.5),B.HEIGHT);assert.equal(B.height(s,105.5,105.5),0);
 assert(B.height(s,106.5,101.01)<.02);assert(B.height(s,106.5,101.99)>B.HEIGHT-.02);
 assert(B.height(s,106.5,109.01)>B.HEIGHT-.02);assert(B.height(s,106.5,109.99)<.02);
 const p=move(s,{x:106.5,z:101.5},0,8);assert(p.z>109.49);
 earn(s,150);M.buyQuad(s);assert(M.placeQuad(s,106,101).ok);const q=M.moveQuad(s,{x:106.5,z:101.5},0,8,0);assert(q.z>109.49);
 const rig=cameraRig({x:106.5,z:105.5},0,0,'first',B.height(s,106.5,105.5));assert.equal(rig.eye.y,B.HEIGHT+EYE_HEIGHT);
 assert(B.parts(s,106,105).every(p=>p.y-p.h/2>EYE_HEIGHT+.1),'no supports block the space beneath the deck');
});
test('boat exits and boarding stay on the shore, and edits cannot strand a boat under a disappearing bridge',()=>{
 const s=world();earn(s,50);M.buyBoat(s);const b=s.adventure.boat;Object.assign(b,{x:106.5,z:105.5,yaw:0,aboard:true});assert.equal(M.disembark(s).ok,false);b.aboard=false;assert.equal(M.board(s,{x:106.5,z:106.5}).ok,false);
 assert(M.protectsTile(s,105*N+105,'meadow'));assert.equal(s.tiles[105*N+105],'water','checking an edit leaves the terrain unchanged');
 assert(M.protectsTile(s,105*N+106,'meadow'));assert.equal(M.protectsTile(s,105*N+106,'water'),false);
 const save=JSON.parse(JSON.stringify(s));assert(M.valid(save));assert(M.boatWater(save,b.x,b.z));
 const fresh=world();earn(fresh,50);M.buyBoat(fresh);Object.assign(fresh.adventure.boat,{x:104.5,z:105.5,yaw:0,aboard:true});assert.equal(M.disembark(fresh).ok,false);
 const shore=M.moveBoat(fresh,{x:104.5,z:105.5},-3,0,0);assert(M.landing(fresh,shore));assert(M.disembark(fresh).ok);
});
