import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {humanForm,visitorAppearance} from '../assets/human-forms.mjs';
globalThis.window=globalThis;
for(const f of ['adventure-data','wardrobe','adventure-model','cabin-puzzles-data','cabin-puzzles-model'])await import('../assets/'+f+'.js');
const W=RevierWardrobe,M=RevierAdventure,N=212,world=()=>({month:8,tiles:Array(N*N).fill('meadow'),trees:Array(N*N).fill(null),cabin:null});
function earn(s,n){for(let i=0;i<n;i++){const q=M.question(s,'tracks');assert(M.answer(s,q.token,q.id).correct);}}
test('legacy saves get a free complete outfit and exactly three additional 25-coin items per slot',()=>{
 const s=world();earn(s,7);delete s.adventure.wardrobe;const old=structuredClone(s.adventure.wallet);assert(M.valid(s));M.ensure(s);assert.deepEqual(s.adventure.wallet,old);assert.equal(s.adventure.wardrobe.owned.length,0);assert.equal(W.catalog.length,15);
 for(const [slot]of W.slots){const items=W.catalog.filter(p=>p.slot===slot);assert.equal(items.length,3);assert(items.every(p=>p.price===25));assert.equal(W.appearance(s)[slot].price,0);}
 assert.equal(new Set([...W.defaults,...W.catalog].map(p=>p.id)).size,20);assert(M.valid(s));
});
test('purchases charge exactly 25 once; unaffordable, unknown and default items cannot debit money',()=>{
 const s=world();earn(s,24);const before=structuredClone(s.adventure);assert.equal(W.buy(s,'jacket-orange').ok,false);assert.deepEqual(s.adventure,before);earn(s,1);assert(W.buy(s,'jacket-orange').ok);assert.equal(s.adventure.wallet.balance,0);assert.equal(s.adventure.wallet.spent,25);assert.equal(W.buy(s,'jacket-orange').charged,0);
 for(const id of ['__proto__','invalid',null,{},'starter-jacket'])assert.equal(W.buy(s,id).ok,false);assert.equal(s.adventure.wardrobe.owned.length,1);assert(M.valid(s));
});
test('equipment changes are independent, require ownership and permit a free return to the original clothing',()=>{
 const s=world();earn(s,125);for(const slot of W.slots.map(x=>x[0]))W.buy(s,W.catalog.find(p=>p.slot===slot).id);const wallet=structuredClone(s.adventure.wallet),previous=structuredClone(s.adventure.wardrobe.equipped);
 assert.equal(W.equip(s,'hat','hat-beanie').ok,false);assert.equal(W.equip(s,'hat','jacket-forest').ok,false);assert.equal(W.equip(s,'__proto__','hat-felt').ok,false);
 assert(W.equip(s,'hat','hat-felt').ok);assert.equal(s.adventure.wardrobe.equipped.jacket,previous.jacket);assert.equal(s.adventure.wardrobe.equipped.pack,previous.pack);assert(W.equip(s,'hat','starter-hat').ok);assert.deepEqual(s.adventure.wardrobe.equipped,previous);assert.deepEqual(s.adventure.wallet,wallet);assert(M.valid(s));
});
test('all clothing purchases, boat and quad share one balanced exportable wallet',()=>{
 const s=world();earn(s,600);for(const item of W.catalog){assert(W.buy(s,item.id).ok);assert(W.equip(s,item.slot,item.id).ok);}assert.equal(s.adventure.wallet.spent,375);assert(M.buyBoat(s).ok);assert(M.buyQuad(s).ok);assert.equal(s.adventure.wallet.spent,575);assert.equal(s.adventure.wallet.balance,25);assert(M.valid(s));const copy=JSON.parse(JSON.stringify(s));assert(M.valid(copy));assert.equal(W.key(copy),W.key(s));
 for(const edit of [a=>a.wardrobe.owned.push(a.wardrobe.owned[0]),a=>a.wardrobe.owned[0]='invalid',a=>a.wardrobe.owned[0]='starter-hat',a=>a.wardrobe.equipped.hat='jacket-forest',a=>delete a.wardrobe.equipped.pack,a=>a.wardrobe.equipped.extra='hat-felt',a=>a.wallet.spent++,a=>a.wardrobe.owned.pop()]){const bad=structuredClone(s);edit(bad.adventure);assert.equal(M.valid(bad),false);}
});
test('clothing visibly changes rounded figures, articulated legs and arms, hats, boots and the backpack',()=>{
 const s=world();earn(s,375);const original=humanForm(W.appearance(s));assert.equal(original.arms.length,2);assert.equal(original.legs.length,2);assert(original.body.some(p=>p.shape==='round'&&p.y>.7));
 for(const item of W.catalog){W.buy(s,item.id);W.equip(s,item.slot,item.id);const form=humanForm(W.appearance(s));assert.notDeepEqual(form,original);assert(form.key.includes(item.id));const parts=[...form.body,...form.legs.flatMap(p=>p.parts),...form.arms.flatMap(p=>p.parts)];assert(parts.length<180);for(const p of parts)assert([p.x,p.y,p.z,p.w,p.h,p.d,p.rx,p.ry,p.rz].every(Number.isFinite)&&p.w>0&&p.h>0&&p.d>0);}
 const outfits=Array.from({length:12},(_,i)=>visitorAppearance(i+1));assert(new Set(outfits.map(o=>o.jacket.color)).size>=4);for(let n=0;n<12;n++){const f=humanForm(outfits[n],{hunter:false,id:n+1});assert.equal(f.legs.length,2);assert.equal(f.arms.length,2);}
 const sw=fs.readFileSync(new URL('../sw.js',import.meta.url),'utf8');for(const file of ['wardrobe.js','wardrobe-art.js','wardrobe-ui.js','wardrobe.css','human-forms.mjs']){assert(sw.includes('assets/'+file));assert(fs.existsSync(new URL('../assets/'+file,import.meta.url)));}
});
