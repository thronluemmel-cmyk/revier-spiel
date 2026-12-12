import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';
import {groundDetails} from '../assets/ground-details.mjs';
const c=vm.createContext({window:{},Intl,Date});for(const file of ['vendor/suncalc','hunting','hunting-clock'])vm.runInContext(fs.readFileSync(new URL('../assets/'+file+'.js',import.meta.url),'utf8'),c);
const C=c.window.RevierHuntingClock;const animal=kind=>({id:1,kind,sex:'m',bornMonth:-36});
test('night uses sunset +90 and sunrise -90, independently of visual darkness',()=>{
 for(const month of [0,5,8,11]){const solar=C.solar(month);assert(Math.abs(solar.nightStart-solar.set-1.5)<1e-10);assert(Math.abs(solar.rise-solar.nightEnd-1.5)<1e-10);
 assert.equal(C.current({month,skyHours:solar.nightStart-.001}).night,false);assert.equal(C.current({month,skyHours:solar.nightStart}).night,true);
 assert.equal(C.current({month,skyHours:solar.nightEnd-.001}).night,true);assert.equal(C.current({month,skyHours:solar.nightEnd}).night,false);}
});
test('September night forbids deer, red/fallow deer and game birds; not boar or fox',()=>{
 const s={month:8,skyHours:0};for(const kind of ['deer','rotwild','damwild','stockente'])assert.equal(C.check(animal(kind),s).open,false);
 for(const kind of ['boar','fox','dachs','waschbaer'])assert.equal(C.check(animal(kind),s).open,true);
 assert.equal(C.check(animal('deer'),{...s,skyHours:12}).open,true);
 assert.equal(C.check(animal('biber'),s).open,false);
});
test('night exemptions do not override closed hunting seasons or protection',()=>{
 assert.equal(C.check(animal('fox'),{month:4,skyHours:0}).open,false);
 assert.equal(C.check(animal('hare'),{month:10,skyHours:0}).open,true);
 assert.equal(C.check(animal('fasan'),{month:10,skyHours:0}).nightForbidden,true);
 assert.equal(C.current({month:8,skyHours:10.5}).text,'01.09.2026 · 10:30');
 assert(C.solar(5).set>C.solar(11).set);assert.equal(C.solar(12).date,'01.01.2027');
});
test('flowers have petals, wetland reeds, and deadwood has rounded cut ends and moss',()=>{
 const flowers=groundDetails('flowers',1,.5),wood=groundDetails('deadwood',1,.5);
 assert(flowers.length>20);assert(!groundDetails('flowers',3).some(p=>[0xe9d883,0xe6d9cd].includes(p.color)));
 assert(wood.some(p=>p.solid&&p.shape==='branch'));assert(wood.some(p=>p.color===0xb69b69));assert(wood.some(p=>p.color===0x6d8545));
 for(const type of ['flowers','deadwood','meadow','field','wetland'])for(const p of groundDetails(type,1))assert([p.x,p.y,p.z,p.w,p.h,p.d,p.rz].every(Number.isFinite)&&p.w>0&&p.h>0&&p.d>0);
});
