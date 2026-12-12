// Species silhouettes and close-up foliage; proportions remain stylised for the game.
export const TREE_PROFILES={
 eiche:{leaf:'oak',bark:'oak',width:1.22,crown:'wide',hint:'gelappte Blätter · tiefe Borkenfurchen'},
 traubeneiche:{leaf:'oak',bark:'oak',width:1.08,crown:'upright',hint:'gelappte, länger gestielte Blätter'},
 buche:{leaf:'oval',bark:'beech',width:1.04,crown:'dome',hint:'ovale Blätter · glatte graue Rinde'},
 hainbuche:{leaf:'serrated',bark:'beech',width:.88,crown:'upright',hint:'gesägte Blätter · gefurchter Stamm'},
 birke:{leaf:'birch',bark:'birch',width:.85,crown:'airy',hint:'helle Rinde · dreieckige Blätter'},
 erle:{leaf:'alder',bark:'alder',width:.93,crown:'upright',hint:'rundliche Blätter · kleine dunkle Zapfen'},
 esche:{leaf:'compound',bark:'oak',width:1.06,crown:'airy',hint:'gefiederte Blätter · lichte Krone'},
 ahorn:{leaf:'maple',bark:'maple',width:1.12,crown:'dome',hint:'handförmig gelappte Blätter'},
 spitzahorn:{leaf:'mapleSharp',bark:'maple',width:1.13,crown:'wide',hint:'spitz gelappte Blätter'},
 feldahorn:{leaf:'mapleRound',bark:'oak',width:.95,crown:'wide',hint:'kleine, stumpf gelappte Blätter'},
 weide:{leaf:'willow',bark:'oak',width:1.25,crown:'drooping',hint:'schmale Blätter · silbrige Unterseiten'},
 salweide:{leaf:'oval',bark:'oak',width:1.04,crown:'wide',hint:'breitere ovale Blätter'},
 espe:{leaf:'aspen',bark:'poplar',width:.75,crown:'upright',hint:'rundliche Blätter · lange Blattstiele'},
 winterlinde:{leaf:'heart',bark:'oak',width:.98,crown:'heart',hint:'herzförmige Blätter'},
 sommerlinde:{leaf:'heart',bark:'oak',width:1.16,crown:'heart',hint:'große herzförmige Blätter'},
 eberesche:{leaf:'compound',bark:'beech',width:.89,crown:'airy',hint:'gefiederte Blätter · rote Früchte'},
 vogelkirsche:{leaf:'serrated',bark:'cherry',width:.99,crown:'upright',hint:'gesägte Blätter · waagerechte Rindenlinien'},
 fichte:{leaf:'spruce',bark:'spruce',width:.86,crown:'spire',hint:'hängende Zapfen · spitze Nadeln'},
 tanne:{leaf:'fir',bark:'beech',width:1.04,crown:'tiers',hint:'aufrechte Zapfen · flache Nadeln'},
 kiefer:{leaf:'pine',bark:'pine',width:1.22,crown:'umbrella',hint:'hohe Schirmkrone · rötliche obere Rinde'},
 'lärche':{leaf:'larch',bark:'oak',width:.90,crown:'airy-conifer',hint:'Nadelbüschel · im Winter kahl'},
 douglasie:{leaf:'fir',bark:'oak',width:.92,crown:'spire',hint:'Zapfen mit dreizipfligen Deckschuppen'},
 eibe:{leaf:'fir',bark:'cherry',width:1.22,crown:'low-conifer',hint:'flache dunkle Nadeln · rote Samenmäntel'},
};
export function treeForm(id,type,height,season,seed=.5,detailed=false){
 const p=TREE_PROFILES[id]||TREE_PROFILES[type==='conifer'?'fichte':'eiche'],parts=[],scale=height/2.3;
 const pine=id==='kiefer',birch=id==='birke',larch=id==='lärche',conifer=type==='conifer',bare=(type==='deciduous'||larch)&&season===3;
 const bark=birch?0xdad7c4:pine?0xae7950:p.bark==='beech'?0x999b90:0x79614b;
 const green=conifer&&!larch?(id==='tanne'?0x49745b:pine?0x667c4d:0x365f46):season===2?(larch?0xd9ac3f:id.includes('ahorn')?0xc99338:0xb99148):season===0?0x8cad61:0x5d8747;
 const random=n=>{const v=Math.sin(seed*7919+n*127.1)*43758.5453;return v-Math.floor(v);};
 function part(shape,color,x,y,z,w,h,d,rz=0,ry=0,rx=0,surface=''){
  if(shape==='round'&&surface.startsWith('crown-'))shape='crown';
  parts.push({shape,color,x:x*scale,y:y*scale*(id==='eibe'?.84:1),z:z*scale,w:w*scale,h:h*scale,d:d*scale,rz,ry,rx,surface});
 }
 function branch(a,b,width){const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz);part('branch',bark,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,width,len,width,-Math.atan2(Math.hypot(dx,dz),dy),-Math.atan2(dz,dx),0,'bark-'+p.bark);}
 part('trunk',pine?0x75624e:bark,0,pine?.58:.91,0,pine?.14:birch?.10:.16,pine?1.16:1.82,pine?.14:birch?.10:.16,0,0,0,'bark-'+(pine?'oak':p.bark));
 if(pine)part('trunk',0xb9855d,0,1.51,0,.11,.96,.11,0,0,0,'bark-pine');
 if(detailed)for(let n=0;n<4;n++){const a=n*Math.PI/2+.4;branch({x:0,y:.23,z:0},{x:Math.cos(a)*.22,y:.025,z:Math.sin(a)*.22},.05);}
 const tips=[];
 if(pine){
  for(let n=0;n<5;n++){const a=n*2.4,r=.34+(n%2)*.12,y=1.91+n*.055;const tip={x:Math.cos(a)*r,y,z:Math.sin(a)*r};branch({x:0,y:1.35+n*.06,z:0},tip,.06);tips.push(tip);part('round',green,tip.x,y+.12,tip.z,.85,.39,.69,0,a,0,'crown-pine');}
 }else if(conifer){
  const tiers=id==='eibe'?4:larch?6:id==='tanne'?5:7;
  for(let n=0;n<tiers;n++){
   const t=n/(tiers-1),y=.48+t*1.65,w=p.width*(1-t*.83),arms=detailed?5:2;
   for(let j=0;j<arms;j++){
    const a=j*Math.PI*2/arms+n*.73,r=w*.47,tip={x:Math.cos(a)*r,y:y+(id==='tanne'?.01:-.13),z:Math.sin(a)*r};branch({x:0,y,z:0},tip,.022+(1-t)*.013);
    if(detailed&&!bare)tips.push(tip);
    if(detailed&&!bare)part('round',green,tip.x*.8,y+.04,tip.z*.8,w*.34,id==='tanne'?.12:larch?.14:.16,w*.24,0,a,0,'crown-'+p.leaf);
   }
   if(!bare)part('cone',green,0,y+.12,0,w*1.25,id==='tanne'?.60:.68,w*1.25,0,0,0,'crown-'+p.leaf);
  }
  if(!bare)part('cone',green,0,2.25,0,.19,.38,.19,0,0,0,'crown-'+p.leaf);
  if(id==='tanne')for(const s of [-1,1])part('cone',0x90705a,s*.23,1.5,.20,.07,.19,.07);
  if(id==='fichte'||id==='douglasie')for(const s of [-1,1]){part('cone',0x967447,s*.25,.85,.23,.075,.22,.075,Math.PI);if(id==='douglasie'&&detailed)for(let n=0;n<3;n++)part('leafWillow',0xbd965b,s*.25,.80+n*.055,.275,.055,.10,.01);}
 }else{
  const airy=p.crown==='airy',droop=p.crown==='drooping',upright=p.crown==='upright',heart=p.crown==='heart';
  const count=detailed?(airy?7:9):(airy?4:5);
  for(let n=0;n<count;n++){
   const a=n*2.399+seed,r=(.24+random(n)*.21)*p.width,y=1.34+random(n+20)*.69;
   const tip={x:Math.cos(a)*r,y,z:Math.sin(a)*r};branch({x:0,y:.75+n*.055,z:0},tip,n<3?.065:.035);
   if(bare){if(detailed){branch(tip,{x:tip.x*1.4,y:y+.23,z:tip.z*1.3},.018);branch(tip,{x:tip.x*1.25-.09,y:y+.20,z:tip.z*1.3+.10},.012);}continue;}
   tips.push(tip);const width=(airy?.50:heart?.70:.64)*p.width;
   part('round',green,tip.x,y+.13,tip.z,width,upright?.81:droop?.45:.60,width*(.77+random(n+40)*.22),0,a,0,'crown-'+p.leaf);
   if(droop){part('round',0x829c69,tip.x*1.16,y-.25,tip.z*1.16,.22,.78,.26,0,a,0,'crown-willow');tips.push({x:tip.x*1.16,y:y-.58,z:tip.z*1.16});}
  }
  if(!bare)part('round',green,0,heart?2.18:2.08,0,p.width*(heart?.46:.64),heart?.72:.69,p.width*.61,0,0,0,'crown-'+p.leaf);
 }
 if(detailed&&!bare){
  const shape=conifer?(pine?'needlesPine':larch?'needlesLarch':id==='fichte'?'needlesSpruce':'needlesFir'):({oak:'leafOak',maple:'leafMaple',mapleSharp:'leafMapleSharp',mapleRound:'leafMapleRound',birch:'leafBirch',heart:'leafHeart',willow:'leafWillow',aspen:'leafRound',alder:'leafAlder',compound:'leafCompound',serrated:'leafSerrated'})[p.leaf]||'leafOval';
  for(let n=0;n<Math.min(tips.length,12);n++){
   const t=tips[n];for(let j=0;j<3;j++){
    const a=n*2.4+j*2.1,x=t.x+Math.cos(a)*.17,z=t.z+Math.sin(a)*.17,y=t.y-.13+j*.08;
    const w=conifer?(pine?.24:.18):p.leaf==='willow'?.085:p.leaf==='compound'?.26:.20;
    part(shape,j===1?0x97ad73:green,x,y,z,w,conifer?.26:p.leaf==='compound'?.37:.27,.018,(random(n+j+80)-.5)*.8,a,(random(n+j+100)-.5)*.6,'leaf-'+p.leaf);
   }
  }
  if((id==='eberesche'||id==='eibe'||id==='erle')&&(season===1||season===2))for(let n=0;n<5;n++){const t=tips[n%tips.length];part('round',id==='erle'?0x4c3a28:id==='eibe'?0xd05d3e:0xc74432,t.x,t.y-.22,t.z+.06,id==='erle'?.065:.085,.09,.07);}
 }
 return parts;
}
