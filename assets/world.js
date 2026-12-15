/* Running game calendar, landscape minimap, day cycle and tree development. */
(()=>{'use strict';
const N=212,ready=new WeakSet();let miniTiles=null,miniImage=null,revision=0,miniRev=-1;
const colors={meadow:'#a7b779',clearing:'#869764',flowers:'#c0b866',deciduous:'#497746',conifer:'#285443',hedge:'#718a46',water:'#5095b8',wetland:'#858252',field:'#cab16b',mountain:'#a2a39b',path:'#d6bb91',deadwood:'#826749'};
function ensure(s){if(s.day===undefined)s.day=1;if(ready.has(s))return;if(!Array.isArray(s.treePlanted)||s.treePlanted.length!==s.tiles.length||!s.treePlanted.every(x=>x===null||(Number.isInteger(x)&&x>=-1000&&x<=s.month))){s.treePlanted=s.trees.map(id=>id?s.month-360:null);}if(!Number.isFinite(s.skyHours)||s.skyHours<0||s.skyHours>1e9)s.skyHours=8;ready.add(s);}
function maturity(s,i){ensure(s);const id=s.trees[i];if(!id)return 0;const age=Math.max(0,s.month-(s.treePlanted[i]??s.month-360)),years=['birke','weide','salweide','espe','erle'].includes(id)?10:['eiche','traubeneiche','buche'].includes(id)?30:20;return Math.min(1,age/(years*12));}
function scale(s,i){return .3+.7*maturity(s,i);}
function plant(s,i,id){ensure(s);s.treePlanted[i]=id?s.month:null;revision++;}
function invalidate(){revision++;}
function time(s){ensure(s);const hour=s.skyHours%24,sun=window.RevierHuntingClock.solar(s.month,s.day),rise=sun.rise,set=sun.set;
 const light=Math.max(.12,Math.min(1,(hour-rise+1)/2,(set+1-hour)/2)),dawn=Math.abs(hour-rise)<1.4,dusk=Math.abs(hour-set)<1.4;
 return{hour,light,dawn,dusk,night:light<.25,label:dawn?'Morgendämmerung':dusk?'Abenddämmerung':light<.25?'Nacht':'Tag'};}
function activity(s,kind){const t=time(s);if(['fox','dachs','boar','waschbaer','fischotter','biber'].includes(kind))return t.night||t.dusk||t.dawn?1:.45;if(['eichhornchen','fasan','graureiher'].includes(kind))return t.night?.22:1;if(['deer','hare','rotwild','damwild'].includes(kind))return t.dawn||t.dusk?1:t.night?.55:.7;return t.night?.5:.85;}
function advanceHours(start,seconds,rise,set){
 if(!Number.isFinite(seconds)||seconds<=0)return start;
 const day=Math.floor(start/24),hour=start-day*24,dawn=rise*10,dusk=dawn+(set-rise)*20,period=dusk+(24-set)*10;
 const elapsed=hour<rise?hour*10:hour<set?dawn+(hour-rise)*20:dusk+(hour-set)*10;
 const total=elapsed+seconds,cycles=Math.floor(total/period),phase=total-cycles*period;
 const next=phase<dawn?phase/10:phase<dusk?rise+(phase-dawn)/20:set+(phase-dusk)/10;
 return (day+cycles)*24+next;
}
// skyHours remains a monotonically increasing clock for fires and wet ground.
// The separate calendar day starts at 1 for legacy saves; old hours are not replayed.
// nextMonth advances the month and can run the shared population/forest simulation.
function incrementMonth(s){s.month++;}
function step(s,seconds,nextMonth=incrementMonth){
 ensure(s);const report={days:0,months:0},C=window.RevierHuntingClock;
 if(!Number.isFinite(seconds)||seconds<=0)return report;
 let remaining=seconds;
 while(remaining>0){
  const sun=C.solar(s.month,s.day),hour=s.skyHours%24,midnight=(Math.floor(s.skyHours/24)+1)*24;
  const untilMidnight=(24-hour)*10+Math.max(0,sun.set-Math.max(sun.rise,hour))*10;
  if(remaining<untilMidnight){const next=advanceHours(s.skyHours,remaining,sun.rise,sun.set);if(next<midnight){s.skyHours=Math.min(1e9,next);break;}}
  const last=C.daysInMonth(s.month);
  if((s.month>=100000&&s.day===last)||midnight>1e9){s.skyHours=Math.min(midnight,1e9)-.000001;break;}
  s.skyHours=midnight;remaining=Math.max(0,remaining-untilMidnight);s.day++;report.days++;
  if(s.day>last){s.day=1;nextMonth(s);report.months++;}
 }
 return report;
}
function skipMonth(s,nextMonth=incrementMonth,preferredDay=s.day??1){
 ensure(s);if(s.month>=100000)return false;const C=window.RevierHuntingClock,before=C.date(s),day=Math.min(preferredDay,C.daysInMonth(s.month+1)),after=C.date({month:s.month+1,day});
 const hours=(after-before)/86400000*24;if(s.skyHours+hours>1e9)return false;s.skyHours+=hours;s.day=day;nextMonth(s);return true;
}
function light(c,s,V){const t=time(s);c.save();if(t.light<1){c.fillStyle='rgba(13,25,49,'+((1-t.light)*.47)+')';c.fillRect(0,0,V,V);}if(t.dawn||t.dusk){const g=c.createLinearGradient(0,0,V,V);g.addColorStop(0,t.dawn?'#f3d1a233':'#dd96592b');g.addColorStop(1,'#1829460c');c.fillStyle=g;c.fillRect(0,0,V,V);}if(t.dawn){for(let j=0;j<3;j++){const y=V*(.25+j*.27),g=c.createLinearGradient(0,y-70,0,y+70);g.addColorStop(0,'#e2e8df00');g.addColorStop(.5,'#e2e8df24');g.addColorStop(1,'#e2e8df00');c.fillStyle=g;c.fillRect(0,y-70,V,140);}}c.restore();}
function rootBridge(s,i){return window.RevierBridges?.axis(s,i%N,Math.floor(i/N));}
function minimap(s,x,y,visible){ensure(s);const canvas=document.getElementById('minimap');if(!canvas)return;const c=canvas.getContext('2d');if(miniTiles!==s.tiles||miniRev!==revision){miniImage=c.createImageData(N,N);for(let i=0;i<s.tiles.length;i++){const color=rootBridge(s,i)?'#be955f':colors[s.tiles[i]]||colors.meadow;miniImage.data[i*4]=parseInt(color.slice(1,3),16);miniImage.data[i*4+1]=parseInt(color.slice(3,5),16);miniImage.data[i*4+2]=parseInt(color.slice(5,7),16);miniImage.data[i*4+3]=255;}miniTiles=s.tiles;miniRev=revision;}c.putImageData(miniImage,0,0);if(s.cabin){c.fillStyle='#e7c370';c.fillRect(s.cabin.x-2,s.cabin.z-2,5,5);}if(s.adventure?.highseat?.x!==null&&s.adventure?.highseat){const h=s.adventure.highseat;c.fillStyle='#ddba75';c.fillRect(h.x-1,h.z-1,3,3);}const kennel=s.adventure?.dogs?.kennel;if(kennel?.x!==null&&kennel){c.fillStyle='#b78454';c.fillRect(kennel.x-1,kennel.z-1,3,3);}c.strokeStyle='#172b23';c.lineWidth=3;c.strokeRect(x,y,visible,visible);c.strokeStyle='#fff4bc';c.lineWidth=1;c.strokeRect(x,y,visible,visible);const t=time(s),h=Math.floor(t.hour),m=Math.floor((t.hour-h)*60);document.getElementById('day-phase').textContent=t.label+' · '+String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');}
function bareTree(c,id){let seed=Array.from(id).reduce((n,x)=>n+x.charCodeAt(0),0);c.clearRect(0,0,192,192);const rnd=i=>{const n=Math.sin(seed+i*72.4)*10000;return n-Math.floor(n);};const bark=id==='birke'?'#d7d4be':id==='lärche'?'#73563f':'#7b705b';c.lineCap='round';function branch(x,y,len,angle,width,depth,tag){const xx=x+Math.cos(angle)*len,yy=y+Math.sin(angle)*len;c.strokeStyle=width>3?bark:'#75694f';c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+xx)/2+3,(y+yy)/2,xx,yy);c.stroke();if(depth<=0)return;branch(xx,yy,len*.68,angle-.4-rnd(tag)*.3,width*.61,depth-1,tag+3);branch(xx,yy,len*.64,angle+.4+rnd(tag+1)*.3,width*.58,depth-1,tag+11);if(depth>1)branch(xx,yy,len*.72,angle+(rnd(tag+2)-.5)*.25,width*.58,depth-1,tag+19);}
 branch(96,190,58,-Math.PI/2,10,4,1);}
window.RevierWorld={ensure,maturity,scale,plant,invalidate,time,activity,step,skipMonth,advanceHours,light,minimap,bareTree};
})();
