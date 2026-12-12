// Procedural silhouettes use the actual species saved in each map tile.
export function treeForm(id,type,height,season,seed=.5) {
 const parts=[],scale=height/2.3;
 const part=(shape,color,x,y,z,w,h,d,rz=0)=>parts.push({shape,color,x:x*scale,y:y*scale,z:z*scale,w:w*scale,h:h*scale,d:d*scale,rz});
 const pine=id==='kiefer',birch=id==='birke',willow=['weide','salweide'].includes(id),fir=id==='tanne',larch=id==='lärche';
 const bark=birch?0xdad7c4:pine?0xa5744c:['buche','hainbuche','esche'].includes(id)?0x8c9185:0x71583c;
 const bare=(type==='deciduous'||larch)&&season===3;
 const leaf=season===2?(larch?0xd2ab4c:0xb38a43):season===0?0x83a45b:0x58864a;
 part('trunk',bark,0,.92,0,.12,1.84,.12);
 for(let k=0;k<4;k++)part('box',birch?0x50564d:pine?0xc19462:0x554b35,.055,.25+k*.3,0,.018,.035+(k%2)*.025,.07);
 if(pine) {
  // Bare reddish lower trunk, high spreading umbrella crown.
  for(const s of [-1,1])part('branch',bark,s*.2,1.6,0,.065,.65,.065,-s*.85);
  for(const [x,y,z,w,h,d] of [[-.27,2,0,.9,.45,.65],[.28,2.1,.12,.8,.42,.7],[0,2.25,-.13,.72,.45,.65]])part('round',0x526e42,x,y,z,w,h,d);
 }else if(type==='conifer'){
  const tiers=id==='eibe'?3:larch?5:fir?5:6;
  const green=id==='eibe'?0x365d3c:fir?0x3e7054:larch?leaf:0x345f43;
  for(let n=0;n<tiers;n++){
   const t=n/(tiers-1),y=.65+t*1.35,width=(id==='eibe'?1.1:fir?1:.85)*(1-t*.78);
   for(const s of [-1,1])part('branch',bark,s*width*.2,y-.06,0,.035,width*.5,.035,s*1.35);
   if(!bare)part('cone',green,0,y+.18,0,width,larch?.34:fir?.43:.55,width);
  }
  if(!bare)part('cone',green,0,2.18,0,.2,.4,.2);
  if(fir&&!bare)for(const s of [-1,1])part('cone',0x887258,s*.24,1.14,.12,.07,.17,.07);
  if(id==='fichte'&&!bare)for(const s of [-1,1])part('cone',0x8d7046,s*.26,.65,.12,.07,.17,.07,Math.PI);
 }else{
  for(const [x,y,z,rz] of [[-.25,1.25,0,.7],[.24,1.42,.08,-.7],[0,1.4,-.23,.35]])part('branch',bark,x,y,z,.06,.75,.06,rz);
  if(!bare){
   const narrow=['buche','hainbuche','birke','espe'].includes(id),spread=willow?1.1:narrow?.8:1.12;
   for(const [x,y,z,w,h,d] of [[0,1.95,0,.85,1,.8],[-.3,1.6,.1,.76,.72,.7],[.3,1.7,.1,.75,.8,.7],[0,1.7,-.3,.8,.7,.7]])part('round',leaf,x*spread,y,z,w*spread,h,d);
   if(willow)for(const s of [-1,1])part('round',leaf,s*.45,1.24,.15,.25,.95,.45);
   // Small highlights break up the crown without enclosing it in a solid cube.
   part('round',season===2?0xc29d53:0x719650,-.12,2.22,.13,.55,.5,.5);
  }
 }
 return parts;
}
