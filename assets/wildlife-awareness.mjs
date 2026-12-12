// Deliberate game distances, in ten-metre map tiles; not field biology.
export function detectionRadius({sneaking=false,running=false,vehicle=null}={}) {return vehicle==='quad'?10:sneaking?2:running?8:5;}
export const QUAD_SPEED=4;
export function movementSpeed({sneaking=false,running=false,zoomed=false,vehicle=null}={}) {return vehicle==='quad'?QUAD_SPEED:sneaking?.32:zoomed?.5:running?1.8:1.05;}
export function startleWildlife(state,hunter) {
 if(!hunter||!Number.isFinite(hunter.x)||!Number.isFinite(hunter.z))return [];
 const radius=detectionRadius(hunter),started=[];
 for(const a of state.animals){
  if(a.flee||Math.hypot(a.x-hunter.x,a.y-hunter.z)>=radius)continue;
  let dx=a.x-hunter.x,dy=a.y-hunter.z,len=Math.hypot(dx,dy);
  if(len<.001){const angle=a.id*2.399963;dx=Math.cos(angle);dy=Math.sin(angle);len=1;}
  a.flee={x:a.x,y:a.y,dx:dx/len,dy:dy/len,left:0,top:0,right:212,bottom:212,reason:'proximity',hunterX:hunter.x,hunterY:hunter.z};
  started.push(a.id);
 }
 return started;
}
