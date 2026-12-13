/* Color the existing season/time result, preserving safety and ammunition checks. */
(root=>{'use strict';
function status(rule,{person=false,covered=false,ammunition='ok'}={}){
 if(person)return {state:'blocked',text:'Schuss gesperrt · Menschen im Bereich'};
 if(!rule.open)return rule.nightForbidden?{state:'night',text:'Nachtjagdverbot'}:{state:'closed',text:rule.dates?.length===0?'Ganzjährig geschont':'Schonzeit'};
 if(covered)return {state:'blocked',text:'Deckung vor deiner Figur'};
 if(['invalid','law','protected'].includes(ammunition))return {state:'blocked',text:'Munition prüfen'};
 return {state:'open',text:'Zeit passend'};
}
root.RevierAimStatus={status};
})(typeof window==='undefined'?globalThis:window);
