/* A deterministic example reserve. Exactly 15% (rounded) is developed. */
(()=>{'use strict';
const N=212,AREA=N*N,TARGET=Math.round(AREA*.15),NAME='Mischrevier am Waldsee';let cached;
const noise=i=>{const n=Math.sin(i*37.31+8.73)*43758.5453;return n-Math.floor(n);};
function layout(){
 if(!cached){
  const tiles=Array(AREA).fill('meadow'),trees=Array(AREA).fill(null);
  const chosen=Array.from({length:AREA},(_,i)=>({i,rank:((i%N-106)/54)**2+((Math.floor(i/N)-106)/43)**2+noise(i)*.055})).sort((a,b)=>a.rank-b.rank).slice(0,TARGET);
  const broad=['eiche','eiche','eiche','eiche','buche','buche','buche','birke','hainbuche','ahorn','winterlinde','erle'],needle=['fichte','kiefer','tanne','lärche'];
  for(const {i} of chosen){
   const x=i%N,z=Math.floor(i/N),r=noise(i+91),q=noise(i+821),lake=((x-124)/15)**2+((z-115)/10)**2;
   const path=106+Math.sin((z-106)*.06)*3;
   let tile='deciduous',tree=broad[Math.floor(q*broad.length)];
   if(lake<1){tile='water';tree=null;}
   else if(lake<1.38){tile='wetland';tree=null;}
   else if(lake<1.8){tree=r>.5?'weide':'erle';}
   else if(Math.abs(x-path)<.9){tile='path';tree=null;}
   else if(Math.abs(x-path)<2.8){tile='flowers';tree=null;}
   else if(x>128&&z<105){tile=z%12===0?'hedge':'field';tree=null;}
   else if(x<99&&z<107){tile='conifer';tree=needle[Math.floor(q*needle.length)];}
   else if(r<.035){tile='deadwood';tree=null;}
   else if(r<.09){tile='hedge';tree=null;}
   else if(r<.16){tile='flowers';tree=null;}
   tiles[i]=tile;trees[i]=tree;
  }
  const original=trees.flatMap((id,i)=>id?[i]:[]),groups=Array.from({length:4},()=>[]);
  for(const i of original)groups[(i%N%2)+2*(Math.floor(i/N)%2)].push(i);
  const candidates=groups.sort((a,b)=>b.length-a.length)[0].sort((a,b)=>noise(a+937)-noise(b+937)),keep=new Set(candidates.slice(0,Math.round(original.length/4)));
  for(const i of original)if(!keep.has(i)){tiles[i]='clearing';trees[i]=null;}
  cached={tiles,trees,originalTrees:original.length};
 }
 return {name:NAME,tiles:[...cached.tiles],trees:[...cached.trees],originalTrees:cached.originalTrees,treeCount:cached.trees.filter(Boolean).length,developed:TARGET,percent:TARGET/AREA*100,month:8,origin:{x:106.3,z:106.3}};
}
function isEmpty(s){return !s.tiles.some(t=>t!=='meadow')&&!s.trees.some(Boolean);}
function preview(canvas){
 const m=layout(),ctx=canvas.getContext('2d'),image=ctx.createImageData(N,N);
 const colors={meadow:0xa7b779,clearing:0x869764,deciduous:0x497746,conifer:0x285443,water:0x5095b8,wetland:0x858252,flowers:0xc0b866,path:0xd6bb91,hedge:0x718a46,field:0xcab16b,deadwood:0x826749};
 for(let i=0;i<AREA;i++){const c=colors[m.tiles[i]];image.data.set([(c>>16)&255,(c>>8)&255,c&255,255],i*4);}ctx.putImageData(image,0,0);
 ctx.strokeStyle='#fff4c4';ctx.lineWidth=2;ctx.strokeRect(102,102,8,8);
}
window.RevierStarter={layout,isEmpty,preview,name:NAME,target:TARGET};
})();
