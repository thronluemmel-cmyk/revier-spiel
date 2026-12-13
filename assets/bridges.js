/* Bridges are derived from the terrain, so old saves need no extra tile type. */
(root=>{'use strict';
const N=212,HEIGHT=1.2;
function tile(s,x,z){return x>=0&&z>=0&&x<N&&z<N?s.tiles[z*N+x]:null;}
function straight(s,x,z){
 if(tile(s,x,z)!=='path')return null;
 if(tile(s,x-1,z)==='water'&&tile(s,x+1,z)==='water')return 'z';
 if(tile(s,x,z-1)==='water'&&tile(s,x,z+1)==='water')return 'x';
 return null;
}
function axis(s,x,z){
 const direct=straight(s,x,z);if(direct||tile(s,x,z)!=='path')return direct;
 const west=tile(s,x-1,z),east=tile(s,x+1,z),north=tile(s,x,z-1),south=tile(s,x,z+1);
 const turning=(west==='path'||east==='path')&&(north==='path'||south==='path');
 const waterSides=[west,east,north,south].filter(t=>t==='water').length;
 const bridgesAcross=straight(s,x-1,z)==='x'||straight(s,x+1,z)==='x',bridgesAlong=straight(s,x,z-1)==='z'||straight(s,x,z+1)==='z';
 return turning&&(waterSides>=2||bridgesAcross&&bridgesAlong)?'corner':null;
}
function railSides(s,x,z){const direction=axis(s,x,z);if(!direction)return [];return [[-1,0],[1,0],[0,-1],[0,1]].filter(([dx,dz])=>{const t=tile(s,x+dx,z+dz);return t!=='path'&&!((direction==='x'&&dx||direction==='z'&&dz)&&t!=='water');});}
function water(s,x,z){return tile(s,x,z)==='water'||!!axis(s,x,z);}
function height(s,x,z){
 const tx=Math.floor(x),tz=Math.floor(z);if(axis(s,tx,tz))return HEIGHT;
 if(tile(s,tx,tz)!=='path')return 0;
 const west=!!axis(s,tx-1,tz),east=!!axis(s,tx+1,tz),north=!!axis(s,tx,tz-1),south=!!axis(s,tx,tz+1);
 if(west&&east||north&&south)return HEIGHT;
 return HEIGHT*Math.max(west?1-(x-tx):0,east?x-tx:0,north?1-(z-tz):0,south?z-tz:0);
}
function parts(s,x,z){
 const direction=axis(s,x,z),ramp=!direction&&tile(s,x,z)==='path'&&height(s,x+.5,z+.5)>0;
 if(!direction&&!ramp)return [];
 const along=direction||(axis(s,x-1,z)||axis(s,x+1,z)?'x':'z'),out=[];
 function part(cross,distance,y,w,h,d,color){out.push({x:along==='z'?cross:distance,z:along==='z'?distance:cross,y,w:along==='z'?w:d,d:along==='z'?d:w,h,color});}
 for(let n=0;n<10;n++){const a=-.45+n*.1,xx=x+.5+(along==='x'?a:0),zz=z+.5+(along==='z'?a:0);part(0,a,height(s,xx,zz)-.045,1,.09,.098,n%2?0xa57a4c:0xb98d5b);}
 if(direction){
  const posts=new Set();
  for(const [dx,dz] of railSides(s,x,z)){
   const xx=dx*.46,zz=dz*.46;
   out.push({x:xx,z:zz,y:HEIGHT-.1,w:dx?.075:1,h:.12,d:dz?.075:1,color:0x684a30});
   out.push({x:xx,z:zz,y:HEIGHT+.34,w:dx?.055:1,h:.065,d:dz?.055:1,color:0x957047});
   for(const side of [-.44,.44]){const px=dx?xx:side,pz=dz?zz:side,key=px+':'+pz;if(posts.has(key))continue;posts.add(key);out.push({x:px,z:pz,y:HEIGHT+.18,w:.065,h:.36,d:.065,color:0x795636});}
  }
 }

 return out;
}
function draw(c,s,x,z,px,py,size){
 const a=axis(s,x,z);if(!a)return;
 c.save();c.translate(px+size/2,py+size/2);if(a==='x')c.rotate(Math.PI/2);
 c.fillStyle='#438db5';c.fillRect(-size/2,-size/2,size,size);
 c.fillStyle='#ad8252';c.fillRect(-size*.43,-size/2,size*.86,size);
 c.strokeStyle='#765237';c.lineWidth=Math.max(.6,size*.025);c.beginPath();for(let i=1;i<8;i++){const y=-size/2+size*i/8;c.moveTo(-size*.43,y);c.lineTo(size*.43,y);}c.stroke();
 c.restore();c.save();c.translate(px,py);c.fillStyle='#e1bb7d';for(const [dx,dz]of railSides(s,x,z))c.fillRect(dx<0?size*.02:dx>0?size*.94:0,dz<0?size*.02:dz>0?size*.94:0,dx?size*.04:size,dz?size*.04:size);c.restore();
}
root.RevierBridges={axis,water,height,parts,draw,railSides,HEIGHT};
})(typeof window==='undefined'?globalThis:window);
