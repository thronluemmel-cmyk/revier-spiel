import {test} from 'node:test';
import assert from 'node:assert/strict';
globalThis.window=globalThis;
for(const name of ['bridges','adventure-data','adventure-model','wardrobe','cabin-puzzles-data','cabin-puzzles-model','highseat','cabin','workshop','dogs','fishing'])await import('../assets/'+name+'.js');
const N=212,M=RevierAdventure,F=RevierFishing,p={x:50.5,z:50.5},NOW=1000000;
function world(){const s={month:9,skyHours:12,tiles:Array(N*N).fill('meadow'),trees:Array(N*N).fill(null),cabin:null};for(let z=45;z<60;z++)for(let x=51;x<60;x++)s.tiles[z*N+x]='water';return s;}
function rod(){const s=world();for(let n=0;n<100;n++){const q=M.question(s,'tracks');M.answer(s,q.token,q.id);}assert(F.buy(s).ok);return s;}
const random=(...values)=>()=>values.shift()??.5;
test('legacy saves migrate with an empty catchbook; one rod costs exactly 100 shared coins and never charges twice',()=>{
 const s=world();assert(M.valid(s));assert.equal(F.buy(s).ok,false);const owned=rod();assert.equal(owned.adventure.wallet.balance,0);assert.equal(owned.adventure.wallet.spent,100);assert(F.buy(owned).duplicate);assert.equal(owned.adventure.wallet.spent,100);assert.equal(F.state(owned).attempts,0);assert(M.valid(owned));assert(M.valid(JSON.parse(JSON.stringify(owned))));
});
test('casting requires the purchased rod, direct shore contact and being on foot rather than on a boat, quad, highseat or bridge',()=>{
 const s=rod();assert.equal(F.cast(world(),p,0,NOW).ok,false);assert.equal(F.cast(s,{x:40,z:40},0,NOW).ok,false);assert.equal(F.cast(s,{x:53.5,z:50.5},0,NOW).ok,false);
 for(const [kind,key]of [['boat','aboard'],['quad','aboard'],['highseat','occupied']]){s.adventure[kind][key]=true;assert.equal(F.cast(s,p,0,NOW).ok,false);s.adventure[kind][key]=false;}
 assert(F.cast(s,p,0,NOW,random(0,.5,0)).ok);assert.equal(F.cast(s,p,0,NOW).ok,false);assert(M.valid(s));assert(F.cancel(s).ok);assert.equal(F.phase(s,NOW),'idle');
});
test('waiting is bounded to 5–120 real seconds and there is no immediate catch even if the game clock advances years',()=>{
 for(const draw of [0,.5,1]){const s=rod();assert(F.cast(s,p,0,NOW,random(draw,.5,0)).ok);const q=F.state(s).session;assert(q.biteAt-NOW>=5000&&q.biteAt-NOW<=120000);assert.equal(F.phase(s,q.biteAt-1),'waiting');assert.equal(F.reel(s,q.biteAt-1).ok,false);s.month+=120;s.skyHours+=86400;assert.equal(F.phase(s,q.biteAt-1),'waiting');assert.equal(F.phase(s,q.biteAt),'bite');assert(M.valid(s));}
});
test('every one of ten species can be caught exactly once during its 20-second bite window',()=>{
 assert.equal(F.species.length,10);for(let n=0;n<10;n++){const s=rod();F.cast(s,p,0,NOW,random(0,.5,(n+.1)/10));const q=structuredClone(F.state(s).session),result=F.reel(s,q.biteAt+19999);assert(result.ok);assert.equal(result.id,F.species[n].id);assert.equal(F.state(s).caught[result.id],1);assert.equal(F.reel(s,q.biteAt+19999).ok,false);assert(M.valid(s));}
});
test('at 20 seconds the fish is lost; background/menu time and stale repeated clicks cannot extend the window or credit a catch',()=>{
 const s=rod();F.cast(s,p,0,NOW,random(0,.5,.5));const q=structuredClone(F.state(s).session);assert.equal(F.phase(s,q.biteAt+20000),'escaped');assert.equal(F.reel(s,q.biteAt+20000).ok,false);assert(F.finish(s,q.biteAt+20000).ok);assert.equal(F.state(s).escaped,1);assert.equal(F.finish(s,q.biteAt+20001).ok,false);assert.equal(Object.values(F.state(s).caught).reduce((a,b)=>a+b,0),0);assert(M.valid(s));
});
test('some attempts end without a bite, cancellation yields nothing and exported sessions preserve the original deadline',()=>{
 const s=rod();F.cast(s,p,0,NOW,random(.5,.01));const q=F.state(s).session;assert.equal(q.fish,null);assert.equal(F.phase(s,q.biteAt),'empty');assert(F.finish(s,q.biteAt).ok);assert.equal(F.state(s).escaped,0);F.cast(s,p,0,NOW,random(.5,.9,.4));const next=JSON.parse(JSON.stringify(s));assert.equal(F.state(next).session.biteAt,F.state(s).session.biteAt);assert(M.valid(next));F.cancel(s);assert.equal(F.state(s).attempts,2);assert.equal(Object.values(F.state(s).caught).reduce((a,b)=>a+b,0),0);assert(M.valid(s));
});
test('malformed saves cannot forge fish, bypass the minimum wait, select unknown species or reuse a completed attempt',()=>{
 const s=rod();F.cast(s,p,0,NOW,random(0,.5,0));for(const edit of [n=>n.adventure.fishing.caught.perch=1,n=>n.adventure.fishing.rod=false,n=>n.adventure.fishing.session.fish='__proto__',n=>n.adventure.fishing.session.biteAt=NOW+4999,n=>n.adventure.fishing.session.biteAt=NOW+120001,n=>n.adventure.fishing.session.float.x=40,n=>n.adventure.fishing.attempts=0,n=>n.adventure.wallet.spent=0,n=>n.adventure.fishing.caught.perch=-1]){const n=structuredClone(s);edit(n);assert.equal(M.valid(n),false);}assert(M.valid(s));
});

test('no-bite probability is exactly one fifteenth across uniformly spaced random draws',()=>{const s=rod();let empty=0;for(let i=0;i<150;i++){assert(F.cast(s,p,0,NOW,random(.5,(i+.5)/150,.5)).ok);if(F.state(s).session.fish===null)empty++;F.cancel(s);}assert.equal(empty,10);assert.equal(F.NO_BITE_CHANCE,1/15);assert(M.valid(s));});
test('legacy 1–10 minute sessions remain importable and migrate to the shorter bounds without losing catches or ownership',()=>{const s=rod();F.cast(s,p,0,NOW,random(.5,.5,.5));const f=s.adventure.fishing;f.version=1;f.session.biteAt=f.session.started+600000;assert(M.valid(s));const before=structuredClone(f);M.ensure(s);assert.equal(f.version,2);assert.equal(f.session.biteAt,NOW+120000);assert.equal(f.attempts,before.attempts);assert.deepEqual(f.caught,before.caught);assert.equal(f.session.fish,before.session.fish);assert(M.valid(s));});
