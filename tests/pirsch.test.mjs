import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectionRadius,movementSpeed,startleWildlife} from '../assets/wildlife-awareness.mjs';
import {treeForm,TREE_PROFILES} from '../assets/tree-forms.mjs';
test('sneaking reduces speed and detection distance; running increases detection',()=>{
 assert(movementSpeed({sneaking:true})<movementSpeed({}));assert(movementSpeed({sneaking:true,running:true})<movementSpeed({zoomed:true}));
 assert(detectionRadius({sneaking:true})<detectionRadius({}));assert(detectionRadius({running:true})>detectionRadius({}));
});
test('wildlife notices walking nearby but allows closer sneaking, then flees away',()=>{
 const s={animals:[{id:1,x:10,y:14,kind:'deer'}],populations:{deer:1},harvest:{deer:0}};
 assert.deepEqual(startleWildlife(s,{x:10,z:10,sneaking:true}),[]);
 assert.deepEqual(startleWildlife(s,{x:10,z:10}),[1]);
 assert(s.animals[0].flee.dy>0);assert.equal(s.animals[0].flee.reason,'proximity');
 assert.deepEqual(startleWildlife(s,{x:10,z:10}),[]);assert.equal(s.populations.deer,1);assert.equal(s.harvest.deer,0);
 const t={animals:[{id:7,x:10,y:11,kind:'deer'}]};assert.deepEqual(startleWildlife(t,{x:10,z:10,sneaking:true}),[7]);
});
test('overlapping player and animal still produce a finite normalized flight direction',()=>{
 const s={animals:[{id:1,x:1,y:1}]};startleWildlife(s,{x:1,z:1});const f=s.animals[0].flee;
 assert(Math.abs(Math.hypot(f.dx,f.dy)-1)<1e-10);assert.equal(f.left,0);assert.equal(f.right,212);
});
test('oak, pine, fir and spruce have distinct, non-cubic crown silhouettes',()=>{
 const oak=treeForm('eiche','deciduous',2.3,1),pine=treeForm('kiefer','conifer',2.3,1),fir=treeForm('tanne','conifer',2.3,1),spruce=treeForm('fichte','conifer',2.3,1);
 assert(oak.some(p=>p.shape==='crown'));assert(pine.filter(p=>p.shape==='crown').every(p=>p.y>1.8));
 assert(fir.filter(p=>p.shape==='cone').length>=5);assert(spruce.some(p=>p.rz===Math.PI));
 assert.notDeepEqual(fir,spruce);assert(oak.some(p=>p.shape==='branch'));
 for(const parts of [oak,pine,fir,spruce])for(const p of parts)assert([p.x,p.y,p.z,p.w,p.h,p.d,p.rz].every(Number.isFinite)&&p.w>0&&p.h>0&&p.d>0);
});
test('bare deciduous trees and larches differ from evergreen winter firs',()=>{
 assert(!treeForm('eiche','deciduous',2,3).some(p=>p.shape==='crown'||p.shape.startsWith('leaf')));
 assert(!treeForm('lärche','conifer',2,3).some(p=>p.shape==='cone'));
 assert(treeForm('tanne','conifer',2,3).some(p=>p.shape==='cone'));
 assert(treeForm('birke','deciduous',2,1).some(p=>p.shape==='trunk'&&p.color===0xdad7c4));
});

test('quad is at least twice as fast as the fastest foot mode, even while zooming or sneaking',()=>{
 const fastest=Math.max(...[{}, {running:true},{sneaking:true},{zoomed:true}].map(movementSpeed));
 for(const flags of [{},{running:true},{sneaking:true},{zoomed:true},{sneaking:true,zoomed:true}])assert(movementSpeed({...flags,vehicle:'quad'})>=2*fastest);
 assert.equal(movementSpeed({vehicle:'quad'}),4);
});
test('all 23 saved tree species have textured bark, their own profile and bounded close-up leaves',()=>{
 assert.equal(Object.keys(TREE_PROFILES).length,23);
 for(const [id,p] of Object.entries(TREE_PROFILES))for(const season of [0,1,2,3]){
  const type=['fichte','tanne','kiefer','lärche','douglasie','eibe'].includes(id)?'conifer':'deciduous';
  const coarse=treeForm(id,type,2.3,season,.35),fine=treeForm(id,type,2.3,season,.35,true);
  assert(fine.length>coarse.length,id);assert(fine.length<135,id+' detail budget');assert(fine.some(part=>part.surface==='bark-'+p.bark),id);
  for(const part of fine)assert([part.x,part.y,part.z,part.w,part.h,part.d,part.rx,part.ry,part.rz].every(Number.isFinite)&&part.w>0&&part.h>0&&part.d>0,id);
  if(season!==3||type==='conifer'&&id!=='lärche')assert(fine.some(part=>part.surface==='leaf-'+p.leaf),id);
  else assert(!fine.some(part=>part.surface.startsWith('crown-')||part.surface.startsWith('leaf-')),id+' winter');
 }
 assert(treeForm('eiche','deciduous',2.3,1,.3,true).some(p=>p.shape==='leafOak'));
 assert(treeForm('ahorn','deciduous',2.3,1,.3,true).some(p=>p.shape==='leafMaple'));
 assert(treeForm('winterlinde','deciduous',2.3,1,.3,true).some(p=>p.shape==='leafHeart'));
 assert(treeForm('fichte','conifer',2.3,1,.3,true).some(p=>p.shape==='needlesSpruce'));
 assert(treeForm('tanne','conifer',2.3,1,.3,true).some(p=>p.shape==='needlesFir'));
});

test('leaf silhouettes have finite geometry, aligned veins and distinct maple forms',async()=>{
 const {treeShapes}=await import('../assets/tree-surfaces.mjs'),shapes=treeShapes();
 for(const [name,g] of Object.entries(shapes)){
  const pos=g.getAttribute('position'),uv=g.getAttribute('uv');assert(pos.count>0,name);assert([...pos.array].every(Number.isFinite),name);
  if(name!=='crown')for(let n=0;n<pos.count;n++){assert(Math.abs(uv.getX(n)-pos.getX(n)-.5)<1e-6,name);assert(Math.abs(uv.getY(n)-pos.getY(n)-.5)<1e-6,name);}
  g.dispose();
 }
 assert.notDeepEqual([...shapes.leafMaple.attributes.position.array],[...shapes.leafMapleSharp.attributes.position.array]);
 assert.notDeepEqual([...shapes.needlesFir.attributes.position.array],[...shapes.needlesSpruce.attributes.position.array]);
});
