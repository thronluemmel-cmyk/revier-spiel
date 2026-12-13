import {test} from 'node:test';
import assert from 'node:assert/strict';
import '../assets/adventure-data.js';
import '../assets/adventure-model.js';
const M=globalThis.RevierAdventure,D=globalThis.RevierAdventureData;
const world=()=>({month:9,tiles:Array(212*212).fill('meadow')});
const card=(requestId='question_0001',id='reh')=>({requestId,id,kind:'animals',options:[id,...D.trainerAnimals.filter(x=>x!==id).slice(0,3)]});
test('legacy wallets migrate without changing earned coins, boat spending or existing statistics',()=>{
 const s=world(),a=M.ensure(s);for(let i=0;i<53;i++){const q=M.question(s,'tracks');M.answer(s,q.token,q.id);}M.buyBoat(s);delete a.trainer;delete a.stats.trainer;const old=JSON.stringify(s);assert(M.valid(s));assert.equal(JSON.stringify(s),old);M.ensure(s);assert.equal(a.wallet.balance,3);assert.equal(a.wallet.spent,50);assert.equal(a.stats.tracks.correct,53);assert.deepEqual(a.stats.trainer,{answered:0,correct:0});assert(M.valid(s));
});
test('each of the 176 trainer animals accepts a four-choice image question and pays exactly once',()=>{
 assert.equal(D.trainerAnimals.length,176);assert.equal(new Set(D.trainerAnimals).size,176);
 for(const id of D.trainerAnimals){const s=world(),c=card('animal_question',id),q=M.trainerQuestion(s,c);assert(q.ok,id);assert.deepEqual(M.trainerQuestion(s,c),q);assert.equal(s.adventure.trainer.nextQuestion,2);assert.equal(M.trainerAnswer(s,q.token,c.requestId,id).reward,1);const again=M.trainerAnswer(s,q.token,c.requestId,id);assert.equal(again.reward,0);assert(again.duplicate);assert.equal(s.adventure.wallet.balance,1);assert.equal(s.adventure.stats.trainer.answered,1);assert(M.valid(JSON.parse(JSON.stringify(s))));}
});
test('wrong, unknown, stale and altered answers never pay; old picture cards cannot be replayed',()=>{
 const s=world(),c=card(),q=M.trainerQuestion(s,c);assert.equal(M.trainerAnswer(s,q.token,c.requestId,c.options[1]).reward,0);assert.equal(M.trainerAnswer(s,q.token,c.requestId,c.id).ok,false);const next=card('question_0002'),n=M.trainerQuestion(s,next);assert.equal(M.trainerAnswer(s,q.token,c.requestId,c.id).ok,false);assert.equal(M.trainerAnswer(s,n.token,next.requestId,'unknown').reward,0);assert.equal(s.adventure.wallet.balance,0);assert.equal(s.adventure.stats.trainer.answered,2);assert(M.valid(s));
 const c3=card('question_0003'),q3=M.trainerQuestion(s,c3);assert.equal(M.trainerQuestion(s,{...c3,id:c3.options[1]}).ok,false);assert.equal(M.trainerAnswer(s,q3.token,'wrong_request',c3.id).ok,false);assert.equal(M.trainerAnswer(s,q3.token,c3.requestId,'stieleiche').ok,false);
});
test('plants and invalid question metadata cannot create rewards or invalid imported ledgers',()=>{
 const s=world();for(const c of [{...card(),kind:'plants'},{...card(),id:'stieleiche'},{...card(),options:['reh','reh','dachs','rotfuchs']},{...card(),requestId:'bad'},{...card(),options:['reh','dachs','rotfuchs','stieleiche']}])assert.equal(M.trainerQuestion(s,c).ok,false);
 const c=card(),q=M.trainerQuestion(s,c);M.trainerAnswer(s,q.token,c.requestId,c.id);for(const mutate of [a=>a.stats.trainer.correct++,a=>a.trainer.nextQuestion=0,a=>a.trainer.question.id='stieleiche',a=>a.trainer.question.choice='invalid',a=>delete a.trainer]){const next=structuredClone(s);mutate(next.adventure);assert.equal(M.valid(next),false);}
});
test('trainer earnings combine with existing games and buy the same 50-coin boat',()=>{
 const s=world();for(let i=0;i<49;i++){const c=card('question_'+String(i).padStart(4,'0')),q=M.trainerQuestion(s,c);M.trainerAnswer(s,q.token,c.requestId,c.id);}const q=M.question(s,'eggs');M.answer(s,q.token,q.id);assert.equal(s.adventure.wallet.balance,50);assert(M.buyBoat(s).ok);assert.equal(s.adventure.wallet.balance,0);assert.equal(s.adventure.stats.trainer.correct,49);assert.equal(s.adventure.wallet.spent,50);assert(M.valid(JSON.parse(JSON.stringify(s))));
});

test('ten correct daily trainer answers award ten extra coins once per calendar day with preserved and validated ledgers',()=>{
 const s=world();for(let i=0;i<10;i++){const c=card('daily_question_'+i),q=M.trainerQuestion(s,c);M.trainerAnswer(s,q.token,c.requestId,c.id);}
 assert.equal(M.claimTrainerDaily(s,'2026-12-13',9).reward,0);assert.equal(M.claimTrainerDaily(s,'2026-12-13',10).reward,10);assert.equal(s.adventure.wallet.balance,20);assert(M.valid(s));
 const copy=JSON.parse(JSON.stringify(s));assert.equal(M.claimTrainerDaily(copy,'2026-12-13',20).reward,0);assert.equal(M.claimTrainerDaily(copy,'2026-12-12',10).reward,0);assert.equal(copy.adventure.wallet.balance,20);assert.equal(M.claimTrainerDaily(copy,'2026-12-14',10).reward,10);assert.equal(copy.adventure.wallet.balance,30);assert(M.valid(copy));
 for(const [day,count]of[['2026-02-30',10],['invalid',10],['2026-12-15',10.5],['2026-12-15',-1]])assert.equal(M.claimTrainerDaily(copy,day,count).ok,false);
 for(const edit of [n=>n.adventure.trainer.dailyBonus.awards++,n=>n.adventure.trainer.dailyBonus.lastDay=null,n=>n.adventure.trainer.dailyBonus.lastDay='2026-02-30']){const n=structuredClone(copy);edit(n);assert.equal(M.valid(n),false);}
});
