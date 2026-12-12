import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({window:{}});
for(const name of ['ecology','world','trees','hunting','rewards','starter-map'])vm.runInContext(fs.readFileSync(new URL('../assets/'+name+'.js',import.meta.url),'utf8'),context);
const {RevierRewards:R,RevierHunting:H,RevierStarter:S,RevierEcology:E,RevierTrees:T}=context.window;
const fresh=()=>({month:8,harvest:{deer:99}});
test('historic harvest is preserved but cannot create undocumented seasonal medals',()=>{
 const s=fresh();assert(R.valid(s));R.ensure(s);assert.equal(R.score(s,'deer'),0);assert.equal(s.harvest.deer,99);assert.equal(R.totals(s).points,0);
});
test('net points unlock bronze, silver and gold; penalties downgrade the current medal',()=>{
 const s=fresh();for(let i=0;i<4;i++)R.record(s,'deer',true);assert.equal(R.medal(R.score(s,'deer')),null);
 const bronze=R.record(s,'deer',true);assert.equal(bronze.medal.id,'bronze');assert(bronze.gained);
 for(let i=0;i<10;i++)R.record(s,'deer',true);assert.equal(R.medal(R.score(s,'deer')).id,'silver');
 for(let i=0;i<15;i++)R.record(s,'deer',true);assert.equal(R.medal(R.score(s,'deer')).id,'gold');
 const loss=R.record(s,'deer',false);assert.equal(loss.points,29);assert.equal(loss.medal.id,'silver');assert(loss.lost);
 assert.equal(R.score(s,'hare'),0);assert.equal(R.totals(s).points,29);
});
test('closed season and protected wildlife are negative even without previous positive points',()=>{
 const s=fresh(),female={kind:'deer',id:1,sex:'f',bornMonth:-36};
 assert.equal(H.check(female,5).open,false);R.record(s,'deer',H.check(female,5).open);assert.equal(R.score(s,'deer'),-1);
 for(let month=0;month<12;month++){const animal={kind:'biber',id:2,sex:'m',bornMonth:-36};assert.equal(H.check(animal,month).open,false);R.record(s,'biber',false);}
 assert.equal(R.score(s,'biber'),-12);assert.equal(R.totals(s).points,-13);assert.equal(R.medal(R.score(s,'biber')),null);
});
test('reward counts survive JSON export/import; malformed imported rewards are rejected',()=>{
 const s=fresh();R.record(s,'deer',true);R.record(s,'hare',false);const copy=JSON.parse(JSON.stringify(s));assert(R.valid(copy));assert.equal(R.score(copy,'hare'),-1);
 copy.rewards.byKind.deer.inSeason=-1;assert.equal(R.valid(copy),false);copy.rewards.byKind.deer.inSeason=1;delete copy.rewards.byKind.boar;assert.equal(R.valid(copy),false);
});
test('the example develops exactly 15 percent, has coherent species and leaves the rest empty',()=>{
 const m=S.layout(),count=m.tiles.filter(t=>t!=='meadow').length;
 assert.equal(count,Math.round(212*212*.15));assert(Math.abs(count/m.tiles.length-.15)<.00002);
 assert.equal(m.tiles.length,212*212);assert.equal(m.trees.length,m.tiles.length);
 for(let i=0;i<m.tiles.length;i++)assert(['deciduous','conifer'].includes(m.tiles[i])?T.byId[m.trees[i]]?.type===m.tiles[i]:m.trees[i]===null);
 for(const tile of ['deciduous','conifer','water','path','hedge','field','flowers','wetland'])assert(m.tiles.includes(tile));
 assert.equal(m.tiles[Math.floor(m.origin.z)*212+Math.floor(m.origin.x)],'path');
 const original=m.tiles[0];m.tiles[0]='water';assert.equal(S.layout().tiles[0],original);
 assert(S.isEmpty({tiles:Array(212*212).fill('meadow'),trees:Array(212*212).fill(null)}));assert(!S.isEmpty(S.layout()));
});
test('example habitat supports immediate real animal populations without fabricated harvest',()=>{
 const m=S.layout();m.treePlanted=m.trees.map(id=>id?m.month-360:null);m.populationPercent=10;const caps=E.capacities(m);
 assert(caps.deer>=2);assert(caps.hare>=2);assert(caps.boar>=2);assert(E.locations(m,'deer').length>0);
});
