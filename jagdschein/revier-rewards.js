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

export function dailyReward(card){
 const host=bridge();if(!host?.daily)return null;const r=card.revierDaily||={result:null,pending:false};if(r.result?.reward===10)return r;
 try{r.result=host.daily(window);r.pending=!r.result.ok;r.error=r.result.reason||'';}catch{r.pending=true;r.error='Der Tagesbonus konnte noch nicht gespeichert werden.';}return r;
}
export function dailyRule(){return bridge()?.daily?'<p class="revier-reward-rule">10 beantwortete Fragen am Tag: einmalig +10 Taler Tagesbonus. Bilder, Pflanzen und Wissenskarten zählen gemeinsam.</p>':'';}
