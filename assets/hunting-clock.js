/* Fictional reserve calendar and daily solar reference: Hannover, Europe/Berlin. */
(()=>{'use strict';
const cache=new Map(),zone=new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
function format(hour){const minutes=Math.floor(((hour%24+24)%24)*60+1e-7);return String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');}
function date(s){return new Date(Date.UTC(2026+Math.floor(s.month/12),s.month%12,s.day??1,12));}
function daysInMonth(month){return new Date(Date.UTC(2026+Math.floor(month/12),month%12+1,0)).getUTCDate();}
function validCalendar(s){return !!s&&(s.day===undefined||Number.isInteger(s.day)&&s.day>=1&&s.day<=daysInMonth(s.month))&&(s.skyHours===undefined||Number.isFinite(s.skyHours)&&s.skyHours>=0&&s.skyHours<=1e9);}
function solar(month,day=1){
 const key=month+':'+day;if(cache.has(key))return cache.get(key);
 const year=2026+Math.floor(month/12),m=month%12,when=date({month,day});
 const times=window.SunCalc.getTimes(when,52.3759,9.732),hour=d=>{const parts=zone.formatToParts(d);return Number(parts.find(p=>p.type==='hour').value)+Number(parts.find(p=>p.type==='minute').value)/60;};
 const rise=hour(times.sunrise),set=hour(times.sunset),result={rise,set,nightStart:set+1.5,nightEnd:rise-1.5,date:String(day).padStart(2,'0')+'.'+String(m+1).padStart(2,'0')+'.'+year};cache.set(key,result);return result;
}
function current(s){const sun=solar(s.month,s.day??1),hour=(s.skyHours??8)%24,night=hour>=sun.nightStart||hour<sun.nightEnd;
 return {...sun,hour,night,clock:format(hour),text:sun.date+' · '+format(hour),nightText:format(sun.nightStart)+'–'+format(sun.nightEnd)};}
function check(a,s){
 const season=window.RevierHunting.check(a,s.month,s.day??1),clock=current(s);
 const forbidden=clock.night&&['deer','rotwild','damwild','stockente','fasan','graureiher'].includes(a.kind);
 return {...season,seasonOpen:season.open,nightForbidden:forbidden,open:season.open&&!forbidden,warning:!season.open||forbidden,clock};
}
function explain(a,s){const r=check(a,s);return {...r,title:!r.seasonOpen?'Achtung: außerhalb der Jagdzeit geschossen!':r.nightForbidden?'Achtung: Nachtjagdverbot!':'Jagdzeit und Tageszeit im Spiel passend',text:r.label+' · '+r.clock.text+' · Jagdzeit: '+r.period+'. '+r.note+(r.nightForbidden?' Nachtjagd auf diese Wildart ist ohne besondere Ausnahme nicht erlaubt.':'')};}
window.RevierHuntingClock={date,daysInMonth,validCalendar,solar,current,format,check,explain};
})();
