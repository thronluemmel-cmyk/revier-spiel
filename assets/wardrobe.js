/* One persistent wardrobe, paid with the same earned Reviertaler as vehicles. */
(root=>{'use strict';
const PRICE=25,slots=[['jacket','Oberteile'],['pants','Hosen'],['boots','Schuhe'],['hat','Mützen'],['pack','Rucksäcke']];
const item=(id,slot,name,color,accent,style,price=PRICE)=>({id,slot,name,color,accent,style,price});
const defaults=[
 item('starter-jacket','jacket','Bewährte Revierjacke',0x54684a,0x344c38,'field',0),
 item('starter-pants','pants','Grüne Revierhose',0x46523d,0x34432e,'plain',0),
 item('starter-boots','boots','Eingelaufene Stiefel',0x594a39,0x302d28,'ankle',0),
 item('starter-hat','hat','Grüne Revierkappe',0x405439,0x8c9360,'cap',0),
 item('starter-pack','pack','Kleiner Revierrucksack',0x687254,0x3e4c36,'daypack',0)
];
const catalog=[
 item('jacket-forest','jacket','Waldjäger · Taschenjacke',0x3d603c,0x9ca66a,'field'),
 item('jacket-orange','jacket','Signalorange · Wetterjacke',0xe88a35,0x3d4b3b,'shell'),
 item('jacket-fleece','jacket','Heidebraun · Fleecejacke',0x86694c,0xc1aa7a,'fleece'),
 item('pants-cargo','pants','Oliv · Cargohose',0x697149,0x434d36,'cargo'),
 item('pants-weather','pants','Waldbraun · Wetterhose',0x66513b,0x2d3f32,'reinforced'),
 item('pants-slate','pants','Schiefer · Trekkinghose',0x53646b,0x283b40,'trekking'),
 item('boots-leather','boots','Braune Lederstiefel',0x875b37,0x372b24,'ankle'),
 item('boots-rubber','boots','Grüne Gummistiefel',0x3e5a40,0x20372c,'rubber'),
 item('boots-hiking','boots','Graue Wanderschuhe',0x758087,0xd3a05d,'hiking'),
 item('hat-felt','hat','Sand · Jagdhut',0xa18b5f,0x4c5936,'felt'),
 item('hat-orange','hat','Signalorange · Schirmkappe',0xef9338,0x47543c,'cap'),
 item('hat-beanie','hat','Anthrazit · Strickmütze',0x4d5659,0x94a29b,'beanie'),
 item('pack-day','pack','Moosgrün · Tagesrucksack',0x658153,0xb6b58c,'daypack'),
 item('pack-expedition','pack','Sand · Tourenrucksack',0xbba375,0x526448,'touring'),
 item('pack-rolltop','pack','Orange · Rollrucksack',0xd7833e,0x434f43,'rolltop')
];
const all=[...defaults,...catalog],byId=Object.assign(Object.create(null),Object.fromEntries(all.map(i=>[i.id,i]))),starter=Object.fromEntries(defaults.map(i=>[i.slot,i.id]));
function empty(){return {owned:[],equipped:{...starter}};}
function ensure(a){if(a.wardrobe===undefined)a.wardrobe=empty();return a.wardrobe;}
function valid(s){const w=s.adventure?.wardrobe;if(w===undefined)return true;if(!w||!Array.isArray(w.owned)||w.owned.length>15||new Set(w.owned).size!==w.owned.length||!w.owned.every(id=>typeof id==='string'&&Object.hasOwn(byId,id)&&byId[id].price===PRICE)||!w.equipped||Array.isArray(w.equipped)||Object.keys(w.equipped).length!==5)return false;return slots.every(([slot])=>{const id=w.equipped[slot];return typeof id==='string'&&Object.hasOwn(byId,id)&&byId[id].slot===slot&&(id===starter[slot]||w.owned.includes(id));});}
function cost(s){return (s.adventure?.wardrobe?.owned?.length||0)*PRICE;}
function appearance(s){const w=ensure(root.RevierAdventure.ensure(s));return Object.fromEntries(slots.map(([slot])=>[slot,byId[w.equipped[slot]]]));}
function key(s){return slots.map(([slot])=>ensure(root.RevierAdventure.ensure(s)).equipped[slot]).join('|');}
function buy(s,id){const a=root.RevierAdventure.ensure(s),w=ensure(a),p=typeof id==='string'&&Object.hasOwn(byId,id)?byId[id]:null;if(!p||p.price!==PRICE)return {ok:false,reason:'Dieses Kleidungsstück ist nicht im Shop.'};if(w.owned.includes(id))return {ok:true,duplicate:true,charged:0};if(a.wallet.balance<PRICE)return {ok:false,reason:'Dafür brauchst du 25 Reviertaler.'};a.wallet.balance-=PRICE;a.wallet.spent+=PRICE;w.owned.push(id);return {ok:true,charged:PRICE};}
function equip(s,slot,id){const w=ensure(root.RevierAdventure.ensure(s)),p=typeof id==='string'&&Object.hasOwn(byId,id)?byId[id]:null;if(!p||p.slot!==slot||p.price!==0&&!w.owned.includes(id))return {ok:false,reason:'Du kannst hier nur gekaufte Kleidung und deine Grundausstattung anziehen.'};w.equipped[slot]=id;return {ok:true};}
root.RevierWardrobe={PRICE,slots,defaults,catalog,byId,starter,empty,ensure,valid,cost,appearance,key,buy,equip};
})(typeof window==='undefined'?globalThis:window);
