import {test} from 'node:test';
import assert from 'node:assert/strict';
import {detectionRadius,movementSpeed,startleWildlife} from '../assets/wildlife-awareness.mjs';
import {treeForm} from '../assets/tree-forms.mjs';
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
 assert(oak.some(p=>p.shape==='round'));assert(pine.filter(p=>p.shape==='round').every(p=>p.y>1.8));
 assert(fir.filter(p=>p.shape==='cone').length>=5);assert(spruce.some(p=>p.rz===Math.PI));
 assert.notDeepEqual(fir,spruce);assert(oak.some(p=>p.shape==='branch'));
 for(const parts of [oak,pine,fir,spruce])for(const p of parts)assert([p.x,p.y,p.z,p.w,p.h,p.d,p.rz].every(Number.isFinite)&&p.w>0&&p.h>0&&p.d>0);
});
test('bare deciduous trees and larches differ from evergreen winter firs',()=>{
 assert(!treeForm('eiche','deciduous',2,3).some(p=>p.shape==='round'));
 assert(!treeForm('lärche','conifer',2,3).some(p=>p.shape==='cone'));
 assert(treeForm('tanne','conifer',2,3).some(p=>p.shape==='cone'));
 assert(treeForm('birke','deciduous',2,1).some(p=>p.shape==='trunk'&&p.color===0xdad7c4));
});
