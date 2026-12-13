/* Species silhouettes: long white-tipped fox brush; heavy boar shoulders and snout. */
export function foxBoarForm(kind,source={}){
 const parts=[],legs=[],add=(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>parts.push({shape,color,x,y,z,w,h,d,rx,ry,rz});
 const fox=kind==='fox',fur=fox?0xbd612e:0x51483c,dark=fox?0x382c23:0x302f2a,cream=fox?0xf0dfbb:0x9a8b70;
 if(fox){
  add('round',fur,0,.33,.02,.25,.30,.62);add('round',0xd17d3c,0,.35,-.18,.25,.30,.24);
  add('round',cream,0,.255,-.205,.18,.22,.20);add('round',fur,0,.48,-.27,.23,.23,.25);
  add('round',cream,0,.43,-.365,.17,.10,.20);add('cone',fur,0,.465,-.40,.17,.22,.15,-Math.PI/2);
  add('round',dark,0,.46,-.51,.062,.047,.05);
  for(const s of [-1,1]){
   add('cone',dark,s*.081,.65,-.247,.097,.215,.08,0,0,-s*.13);add('cone',fur,s*.081,.625,-.267,.073,.16,.055,0,0,-s*.13);add('cone',0xd6ac91,s*.081,.64,-.295,.041,.093,.017,0,0,-s*.13);
   add('round',cream,s*.097,.445,-.315,.06,.045,.095);add('round',0x201c15,s*.094,.51,-.355,.024,.027,.02);add('round',0xe8c468,s*.095,.513,-.364,.012,.014,.006);
  }
  add('round',0xc87839,.06,.25,.48,.23,.22,.60,-.18);add('round',0xd28742,.15,.23,.66,.20,.21,.31,-.23);add('round',0xf3e7c9,.23,.26,.81,.16,.17,.25,-.28);
 }else{
  add('round',fur,0,.36,.04,.45,.48,.75);add('round',0x605447,0,.44,-.20,.43,.53,.42);add('round',0x474238,0,.40,-.41,.33,.34,.40,.22);
  add('round',0x73614e,0,.31,-.62,.26,.20,.27,.15);add('round',0x97816c,0,.285,-.742,.23,.16,.055,.12);
  for(const s of [-1,1]){
   add('round',0x292c27,s*.056,.302,-.771,.04,.034,.014);add('cone',dark,s*.136,.65,-.365,.14,.20,.12,-.2,0,-s*.4);add('cone',0x9b8064,s*.135,.65,-.398,.077,.11,.022,-.2,0,-s*.4);
   add('round',0x231e19,s*.145,.44,-.54,.033,.03,.021);add('cone',0xe3d6af,s*.132,.292,-.652,.041,.13,.04,-.35,0,-s*.32);
   for(let n=0;n<3;n++)add('branch',0x75634d,s*.198,.39+n*.03,-.20+n*.1,.012,.16,.012,.8);
  }
  for(let n=0;n<8;n++)add('cone',0x34362f,0,.63-n*.012,-.24+n*.075,.06,.09,.07,0,0,n%2?.1:-.1);
  add('branch',dark,0,.38,.48,.027,.20,.027,-.75);add('round',dark,0,.445,.545,.075,.075,.045);add('round',0x746750,0,.445,.53,.045,.043,.015);
  if(source.bornMonth!=null&&source.young)for(const s of [-1,1])for(let n=0;n<3;n++)add('round',0xb89962,s*.215,.35+n*.06,.07,.02,.025,.46);
 }
 for(const x of (fox?[-.078,.078]:[-.14,.14]))for(const z of [-.20,.22]){
  const leg={x,y:fox?.30:.29,z,parts:[]},put=(shape,color,px,py,pz,w,h,d)=>leg.parts.push({shape,color,x:px,y:py,z:pz,w,h,d});
  put('round',fur,0,-.055,0,fox?.08:.12,.18,fox?.09:.14);put('branch',dark,0,-.185,.014,fox?.047:.065,.19,fox?.05:.07);put('round',dark,0,-.275,-.016,fox?.07:.105,.055,.12);
  if(!fox)for(const toe of [-1,1])put('box',0x252a25,toe*.027,-.287,-.045,.04,.038,.07);
  legs.push(leg);
 }
 return {parts,legs};
}
