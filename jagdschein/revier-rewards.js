/* Optional connection to the same-origin game that embeds this trainer. */
function bridge(){try{return window.parent!==window&&window.parent.location.origin===location.origin?window.parent.RevierTrainerRewards:null;}catch{return null;}}
export function prepareReward(card,species){
 const host=bridge();if(!host||species.kind!=='animals')return null;
 const reward=card.revierReward||={id:crypto.randomUUID(),token:null,result:null};if(reward.token!==null)return reward;
 try{const r=host.prepare(window,{requestId:reward.id,id:species.id,kind:species.kind,options:card.options});if(r.ok){reward.token=r.token;reward.error='';}else reward.error=r.reason;}
 catch{reward.error='Die Talerverbindung ist gerade nicht verfügbar.';}return reward;
}
export function answerReward(card,species,choice){
 const reward=prepareReward(card,species);if(!reward||reward.result?.ok)return reward;
 if(reward.token===null){reward.pending=true;return reward;}
 try{const result=bridge().answer(window,reward.token,reward.id,choice);reward.result=result;reward.pending=!result.ok;reward.error=result.ok?'':result.reason;}
 catch{reward.pending=true;reward.error='Die Talerverbindung ist gerade nicht verfügbar.';}return reward;
}
