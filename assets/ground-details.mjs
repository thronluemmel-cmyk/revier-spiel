// Instanced low vegetation and fallen wood, described using shared render primitives.
export function groundDetails(type,season,seed=.5){
 const parts=[],add=(shape,color,x,y,z,w,h,d,rz=0,solid=false)=>parts.push({shape,color,x,y,z,w,h,d,rz,solid});
 const winter=season===3,green=winter?0x99977d:season===2?0x8c9250:0x688d42;
 if(type==='deadwood'){
  add('branch',0x654b32,0,.16,0,.25,.88,.25,Math.PI/2,true);
  for(const x of [-.445,.445]){add('branch',0xb69b69,x,.16,0,.22,.025,.22,Math.PI/2,true);add('branch',0x897146,x*1.01,.16,0,.12,.028,.12,Math.PI/2,true);}
  add('branch',0x705038,.08,.28,.02,.055,.32,.055,-.6,true);
  for(const [x,z] of [[-.25,.02],[.13,.07]])add('round',0x6d8545,x,.27,z,.2,.08,.16);
  add('branch',0xc6b796,-.12,.1,.23,.025,.18,.025);add('round',0xb58a5b,-.12,.19,.23,.12,.05,.12);
 }else if(['meadow','flowers','wetland','field','deciduous','conifer'].includes(type)){
  const count=type==='flowers'?5:type==='wetland'?4:type==='field'?3:2;
  for(let n=0;n<count;n++){
   const x=Math.sin(n*17+seed*31)*.34,z=Math.cos(n*23+seed*41)*.34,h=(type==='wetland'?.4:type==='field'?.32:.12)+((n+seed)%1)*.12;
   add('branch',green,x,h/2,z,.018,h,.018,(n%3-1)*.2);
   add('round',green,x+.04,h*.45,z,.1,.025,.035,-.55);
   if(type==='wetland')add('branch',0x84714a,x,h+.04,z,.045,.12,.045);
   if(type==='field')add('round',winter?0xa9a48a:0xc2ad65,x,h,z,.04,.12,.04);
   if(type==='flowers'&&!winter){
    const color=[0xe9d883,0xe6d9cd,0xb898c5,0xd3a5b3,0xe7be62][n];
    for(let k=0;k<4;k++)add('round',color,x+Math.cos(k*Math.PI/2)*.035,h,z+Math.sin(k*Math.PI/2)*.035,.065,.028,.065);
    add('round',0xc8a347,x,h+.012,z,.035,.025,.035);
   }
  }
 }
 return parts;
}
