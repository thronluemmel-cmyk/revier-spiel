// Rounded figures with jointed limbs; equipment uses the persisted item palette.
export function visitorAppearance(id=1){
 const palettes=[[0x946849,0x59604b,0x547269],[0x657d8a,0x384d5a,0x5c6551],[0xad734c,0x4c5d42,0x886c50],[0x798455,0x65616c,0x66778b]],p=palettes[(id-1)%4];
 const make=(slot,color,accent,style)=>({id:'visitor-'+id+'-'+slot,slot,color,accent,style});
 return {jacket:make('jacket',p[0],0xc2b68f,id%3===0?'shell':id%3===1?'field':'fleece'),pants:make('pants',p[1],0x38453b,id%2?'cargo':'trekking'),boots:make('boots',0x604e3b,0xb5a179,id%3===0?'hiking':'ankle'),hat:make('hat',p[2],0x3c4b38,id%3===0?'beanie':id%3===1?'cap':'felt'),pack:make('pack',p[2],0xb8ab85,id%4===0?'none':id%2?'daypack':'touring')};
}
export function humanForm(outfit,{hunter=true,id=1}={}){
 const o=outfit||visitorAppearance(id),body=[],legs=[],arms=[];
 const skin=[0xd4a17d,0xc58c67,0x9b694c,0xe2bb96][(id-1)%4],hair=[0x4d3929,0x554b3c,0x292d29,0x88755b][id%4];
 const add=(list,shape,color,x,y,z,w,h,d,rz=0,rx=0,ry=0)=>list.push({shape,color,x,y,z,w,h,d,rz,rx,ry});
 const b=(...args)=>add(body,...args),j=o.jacket,p=o.pants,hat=o.hat,pack=o.pack;
 b('round',j.color,0,.51,0,.32,.32,.21);b('box',j.color,0,.49,0,.275,.25,.16);
 b('trunk',skin,0,.665,0,.085,.075,.08);b('round',skin,0,.79,0,.215,.24,.20);
 for(const side of [-1,1]){
  b('round',skin,side*.107,.79,0,.035,.065,.044);
  b('round',0xf1e8d7,side*.042,.81,-.092,.047,.025,.012);b('round',0x2d352d,side*.041,.81,-.099,.017,.02,.008);
  b('box',hair,side*.042,.834,-.091,.052,.009,.012,side*.07);
  b('round',j.color,side*.135,.605,0,.10,.10,.17);
  b('box',j.accent,side*.035,.642,-.023,.07,.07,.045,side*.43);
 }
 b('round',skin,0,.783,-.105,.035,.055,.038);b('box',0x9b6854,0,.738,-.091,.048,.009,.008);
 b('round',hair,0,.86,.025,.214,.12,.17);
 if(id%3===0)b('round',hair,0,.713,-.035,.13,.048,.12);
 b('box',j.accent,0,.515,-.091,.012,.22,.012);b('box',0xc2b393,0,.578,-.099,.018,.026,.008);
 if(j.style==='field')for(const side of [-1,1]){b('box',j.accent,side*.083,.465,-.093,.085,.084,.025);b('box',j.color,side*.083,.507,-.108,.092,.017,.02);b('round',0xc2b695,side*.083,.495,-.12,.012,.012,.008);}
 if(j.style==='shell'){b('round',j.color,0,.66,.07,.23,.17,.14);for(const side of [-1,1])b('box',0xe8dec0,side*.075,.53,-.093,.104,.018,.016);}
 if(j.style==='fleece')for(const side of [-1,1])b('box',j.accent,side*.11,.48,-.077,.026,.09,.028,side*.3);
 b('box',p.color,0,.365,0,.236,.10,.16);b('box',0x383c30,0,.397,0,.25,.025,.175);b('box',0xb7aa75,0,.398,-.092,.042,.03,.016);
 for(const side of [-1,1]){
  const a=[];add(a,'trunk',j.color,0,-.071,0,.083,.15,.09,side*.07);add(a,'round',j.color,0,-.155,0,.079,.077,.085);add(a,'trunk',j.color,0,-.21,-.012,.07,.13,.078);add(a,'box',j.accent,0,-.273,-.012,.072,.026,.079);add(a,'round',skin,0,-.31,-.015,.065,.075,.07);
  arms.push({x:side*.175,y:.615,z:0,parts:a});
  const l=[],boot=o.boots;
  add(l,'trunk',p.color,0,-.082,0,.105,.17,.12);add(l,'round',p.color,0,-.18,0,.102,.11,.12);add(l,'trunk',p.color,0,-.265,0,.092,.16,.105);
  if(p.style==='cargo')add(l,'box',p.accent,side*.055,-.10,.009,.025,.105,.095);
  if(p.style==='reinforced'||p.style==='trekking')add(l,'box',p.accent,0,-.18,-.055,.084,.08,.019);
  if(boot.style==='rubber')add(l,'trunk',boot.color,0,-.268,0,.115,.20,.125);
  else if(boot.style==='ankle')add(l,'trunk',boot.color,0,-.327,0,.11,.115,.12);
  add(l,'round',boot.color,0,-.358,-.037,.12,boot.style==='hiking'?.082:.105,.19);add(l,'box',0x262d29,0,-.392,-.035,.125,.025,.195);
  for(let n=0;n<3;n++)add(l,'box',boot.accent,0,-.336+n*.012,-.09,.062,.007,.012);
  legs.push({x:side*.073,y:.405,z:0,parts:l});
 }
 if(hat.style==='felt'){b('trunk',hat.color,0,.90,-.005,.34,.025,.29);b('cone',hat.color,0,.948,.005,.235,.12,.22);b('trunk',hat.accent,0,.916,.005,.237,.025,.22);}
 else if(hat.style==='beanie'){b('round',hat.color,0,.898,.01,.231,.14,.212);b('trunk',hat.accent,0,.872,.01,.229,.035,.211);for(const side of [-1,1])b('box',hat.accent,side*.06,.918,-.079,.009,.06,.02);}
 else{b('round',hat.color,0,.89,.006,.235,.10,.21);b('box',hat.color,0,.867,-.113,.22,.017,.15);b('box',hat.accent,0,.896,-.094,.045,.026,.012);}
 if(pack.style!=='none'){
  const touring=pack.style==='touring',w=touring?.285:.235,h=touring?.35:.27;
  b('round',pack.color,0,.51,.133,w,h,.17);b('box',pack.color,0,.50,.131,w*.87,h*.87,.14);
  for(const side of [-1,1]){b('box',pack.accent,side*.105,.565,-.084,.027,.19,.018);b('box',pack.accent,side*.103,.65,.054,.03,.04,.12);b('box',pack.accent,side*.07,.51,.221,.027,.13,.019);}
  if(pack.style==='rolltop'){b('trunk',pack.accent,0,.667,.14,.095,.26,.095,Math.PI/2);b('box',0xd3c596,0,.594,.227,.035,.065,.017);}
  else{b('box',pack.accent,0,.39,.213,w*.72,.10,.055);b('round',pack.color,0,.51+h*.43,.14,w*.99,.065,.19);}
  if(touring)for(const side of [-1,1]){b('box',pack.accent,side*.16,.47,.12,.055,.14,.095);b('box',0xd4c59d,side*.068,.62,.228,.035,.035,.018);}
 }
 if(hunter){b('box',0x2f3431,.20,.47,-.19,.035,.04,.34);b('box',0x72583d,.20,.465,-.065,.047,.07,.14);b('box',0x343d31,.11,.53,-.10,.018,.27,.016,-.38);}
 return {body,legs,arms,key:Object.values(o).map(x=>x.id).join('|')};
}
