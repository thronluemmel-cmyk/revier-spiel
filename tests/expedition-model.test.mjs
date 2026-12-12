import {test} from 'node:test';
import assert from 'node:assert/strict';
import {walkable,move,spawn,personInLine,SIZE,EYE_HEIGHT,changeLook,lookDirection,cameraRig,zoomFov,ZOOMS,joystickDrive} from '../assets/expedition-model.mjs';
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
test('the 50-metre safety corridor blocks its boundary at shooter, target and intervening line',()=>{
 const a={x:0,z:0},b={x:30,z:0};
 for(const x of [0,15,30]){
  for(const y of [4.99,5])assert(personInLine([{x,y}],a,b,5));
  for(const y of [5.01,8,10])assert.equal(personInLine([{x,y}],a,b,5),false);
 }
 assert(personInLine([{x:2,y:2}],a,a,5));
 assert(personInLine([{x:-5,y:0}],a,b,5));
 assert.equal(personInLine([{x:35.01,y:0}],a,b,5),false);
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
test('switching camera rigs keeps the figure and aim direction while moving behind the shoulder',()=>{
 const position={x:106.3,z:106.3};
 for(const yaw of [0,Math.PI/2,Math.PI,2*Math.PI])for(const pitch of [-1.25,-.08,1.25]){
  const first=cameraRig(position,yaw,pitch),third=cameraRig(position,yaw,pitch,'third'),d=lookDirection(yaw,pitch);
  assert.deepEqual(first.eye,third.eye);assert.deepEqual(first.position,{x:position.x,y:EYE_HEIGHT,z:position.z});
  const offset={x:third.position.x-third.eye.x,y:third.position.y-third.eye.y-.32,z:third.position.z-third.eye.z};
  assert(Math.abs(offset.x*d.x+offset.y*d.y+offset.z*d.z+2.2)<1e-10);
  for(const key of ['x','y','z'])assert(Math.abs(third.target[key]-third.eye[key]-6*d[key])<1e-10);
  assert.deepEqual(cameraRig(position,yaw,pitch),first);
 }
 assert.deepEqual(position,{x:106.3,z:106.3});
});

test('one-finger stick steering turns in place through a full circle without sidestepping',()=>{
 let yaw=0;for(let i=0;i<80;i++){const d=joystickDrive(yaw,1,0,.05);assert.equal(d.forward,0);yaw=d.yaw;}
 assert(yaw>2*Math.PI);assert(joystickDrive(0,-1,0,.05).yaw<0);
 assert.deepEqual(joystickDrive(.7,.1,-.1,.05),{yaw:.7,forward:0,strafe:0});
});
test('diagonal stick drive walks an arc; reverse and zoom steering remain controlled',()=>{
 let yaw=0,p={x:106,z:106};const s=world();
 for(let i=0;i<30;i++){const d=joystickDrive(yaw,.6,.8,.05);yaw=d.yaw;p=move(s,p,Math.sin(yaw)*d.forward*.05,-Math.cos(yaw)*d.forward*.05);}
 assert(p.x>106.1&&p.z<105.7&&yaw>1);assert(joystickDrive(0,0,-1,.05).forward<0);
 assert.equal(joystickDrive(0,1,1,.05,4).yaw,joystickDrive(0,1,1,.05,1).yaw/4);
});
test('classic stick mode sidesteps without rotating, with forward/reverse at every zoom',()=>{
 for(const zoom of ZOOMS)for(const x of [-1,1]){
  const d=joystickDrive(.7,x,.8,.05,zoom,'strafe');
  assert.equal(d.yaw,.7);assert.equal(d.strafe,x);assert(d.forward>0);
  assert(joystickDrive(.7,x,-.8,.05,zoom,'strafe').forward<0);
 }
 assert.deepEqual(joystickDrive(.7,.1,-.1,.05,1,'strafe'),{yaw:.7,forward:0,strafe:0});
 assert.equal(joystickDrive(0,1,0,.05).strafe,0);
});
