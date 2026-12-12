export const TOPICS={
 food:'Nahrung',habitat:'Lebensraum',reproduction:'Fortpflanzung',behavior:'Lebensweise',
 dental:'Zahnformeln',milkTeeth:'Milchgebiss',toothChange:'Zahnwechsel',mating:'Brunft, Ranz & Balz',
 gestation:'Tragzeit',implantation:'Keimruhe',birth:'Setz-, Wurf- & Schlupfzeit',nesting:'Brutzeit',incubation:'Brutdauer',
 lactation:'Säugezeit',fledging:'Nestlingszeit & Flugfähigkeit',antlers:'Geweihzyklus',winter:'Überwinterung',maturity:'Geschlechtsreife',migration:'Vogelzug',broods:'Bruten im Jahr',flight:'Flugzeit',activity:'Aktivitätszeit',development:'Entwicklungsdauer',egg:'Eientwicklung',plantTraits:'Pflanzenmerkmale',plantHabitat:'Pflanzenstandort',plantValue:'Bedeutung fürs Revier'
};
export const TOPIC_GROUPS={Grundwissen:['food','habitat','reproduction','behavior'],Gebiss:['dental','milkTeeth','toothChange'],Fortpflanzung:['mating','gestation','implantation','birth','nesting','incubation'],Entwicklung:['lactation','fledging','antlers','winter','maturity','migration','broods','flight','activity','development','egg'],Pflanzenkunde:['plantTraits','plantHabitat','plantValue']};
export const SEASON_TOPICS=[...TOPIC_GROUPS.Fortpflanzung,...TOPIC_GROUPS.Entwicklung];
export const MONTHS=['Jan','Feb','Mär','Apr','Mai','Jun','Jul','Aug','Sep','Okt','Nov','Dez'];
export const TOOTH_TYPES=[['I','Schneidezähne'],['C','Eckzähne'],['P','Vordere Backenzähne'],['M','Hintere Backenzähne']];
export function topicIds(topic='mixed'){return topic==='mixed'?Object.keys(TOPICS):topic==='teeth'?TOPIC_GROUPS.Gebiss:topic==='seasonal'?SEASON_TOPICS:topic==='plants'?TOPIC_GROUPS.Pflanzenkunde:Object.hasOwn(TOPICS,topic)?[topic]:[];}
export function toothTotal(d){return 2*[...(d?.upper||[]),...(d?.lower||[])].reduce((a,b)=>a+b,0);}
export function formulaText(d){return TOOTH_TYPES.map(([key],i)=>`${key} ${d.upper[i]}/${d.lower[i]}`).join(' · ')+`; insgesamt ${toothTotal(d)} Zähne`;}
export function checkFormula(d,upper,lower){return !!d&&[upper,lower].every(a=>Array.isArray(a)&&a.length===4&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=6))&&d.upper.every((n,i)=>n===upper[i])&&d.lower.every((n,i)=>n===lower[i]);}
function valueText(value){if(value==null)return '';if(typeof value==='string')return value;if(typeof value==='number')return `${value} Zähne`;if(value.upper&&value.lower)return formulaText(value)+(value.note?`. ${value.note}`:'');return value.text||value.note||'';}
const events=(s,keys)=>(s.calendar?.events||[]).filter(e=>keys.includes(e.key)).map(e=>`${e.label}: ${e.text}`).join(' ');
const durations=(s,keys)=>(s.calendar?.durations||[]).filter(e=>keys.includes(e.key)).map(e=>`${e.label}: ${e.text}`).join(' ');
export function factFor(s,t){if(s.kind==='plants')return ({plantTraits:(s.marks||[]).join('; '),plantHabitat:s.habitat,plantValue:s.food})[t]||'';switch(t){
 case'food':return s.food||'';case'habitat':return s.habitat||'';case'reproduction':case'behavior':return s.biology?.[t]||'';
 case'dental':return s.dentition?`${formulaText(s.dentition)}. Jeweils eine Kieferhälfte, oben/unten in der Reihenfolge I, C, P, M.${s.dentition.note?' '+s.dentition.note:''}`:'';
 case'milkTeeth':return valueText(s.dentition?.milk);case'toothChange':return valueText(s.dentition?.change);
 case'mating':return events(s,['mating','display']);case'flight':return events(s,['flight']);case'activity':return events(s,['activity']);case'birth':return events(s,['birth']);case'nesting':return events(s,['nesting']);
 case'migration':return events(s,['migration']);case'antlers':return events(s,['antlerDrop','antlerClean']);case'winter':return events(s,['winterRest']);case'maturity':return durations(s,['sexualMaturity']);case'fledging':return durations(s,['fledging','nestling']);
 default:return durations(s,[t]);
}}
export function promptFor(s,t){const p={food:'Wovon ernähren sich die Tiere?',habitat:'Welche Lebensräume sind typisch?',reproduction:'Was ist bei der Fortpflanzung wichtig?',behavior:'Wie leben die Tiere?',dental:'Wie lautet die Zahnformel des Dauergebisses?',milkTeeth:'Was gehört zum Milchgebiss?',toothChange:'Wann ist die Entwicklung zum Dauergebiss abgeschlossen?',mating:'Wann liegt die Paarungs-, Balz- oder Laichzeit?',gestation:'Wie lange dauert die Tragzeit?',implantation:'Welche Rolle spielt die Keimruhe?',birth:'Wann kommen die Jungen zur Welt?',nesting:'Wann liegt die Brutzeit?',incubation:'Wie lange dauert das Brüten?',lactation:'Wie lange werden die Jungen gesäugt?',fledging:'Wann werden die Jungen flügge?',antlers:'Wann wird das Geweih abgeworfen und verfegt?',winter:'Wie und wann überwintern die Tiere?',maturity:'Wann werden die Tiere geschlechtsreif?',migration:'Wann ziehen die Vögel?',broods:'Wie viele Bruten sind im Jahr typisch?',flight:'Wann fliegen die erwachsenen Tiere?',activity:'Wann sind die Tiere aktiv?',development:'Wie lange dauert die Entwicklung?',egg:'Wie lange dauert die Entwicklung im Ei?',plantTraits:'An welchen Merkmalen erkennst du die Pflanze oder Pflanzengruppe?',plantHabitat:'Welche Standorte sind typisch?',plantValue:'Welche Bedeutung hat die Pflanze oder Pflanzengruppe im Revier?'};return `${s.name}: ${p[t]||TOPICS[t]}`;}
