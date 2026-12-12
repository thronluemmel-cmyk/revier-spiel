/* Bridges are derived from the terrain, so old saves need no extra tile type. */
(root=>{'use strict';
const N=212,HEIGHT=1.2;
function tile(s,x,z){return x>=0&&z>=0&&x<N&&z<N?s.tiles[z*N+x]:null;}
function axis(s,x,z){
 if(tile(s,x,z)!=='path')return null;
 if(tile(s,x-1,z)==='water'&&tile(s,x+1,z)==='water')return 'z';
 if(tile(s,x,z-1)==='water'&&tile(s,x,z+1)==='water')return 'x';
 return null;
}
function water(s,x,z){return tile(s,x,z)==='water'||!!axis(s,x,z);}
function height(s,x,z){
 const tx=Math.floor(x),tz=Math.floor(z);if(axis(s,tx,tz))return HEIGHT;
 if(tile(s,tx,tz)!=='path')return 0;
 const west=axis(s,tx-1,tz)==='x',east=axis(s,tx+1,tz)==='x',north=axis(s,tx,tz-1)==='z',south=axis(s,tx,tz+1)==='z';
 if(west&&east||north&&south)return HEIGHT;
 return HEIGHT*Math.max(west?1-(x-tx):0,east?x-tx:0,north?1-(z-tz):0,south?z-tz:0);
}
function parts(s,x,z){
 const direction=axis(s,x,z),ramp=!direction&&tile(s,x,z)==='path'&&height(s,x+.5,z+.5)>0;
 if(!direction&&!ramp)return [];
 const along=direction||(axis(s,x-1,z)==='x'||axis(s,x+1,z)==='x'?'x':'z'),out=[];
 function part(cross,distance,y,w,h,d,color){out.push({x:along==='z'?cross:distance,z:along==='z'?distance:cross,y,w:along==='z'?w:d,d:along==='z'?d:w,h,color});}
 for(let n=0;n<10;n++){const a=-.45+n*.1,xx=x+.5+(along==='x'?a:0),zz=z+.5+(along==='z'?a:0);part(0,a,height(s,xx,zz)-.045,1,.09,.098,n%2?0xa57a4c:0xb98d5b);}
 if(direction){
  for(const cross of [-.46,.46]){
   part(cross,0,HEIGHT-.1,.075,.12,1,0x684a30);
   part(cross,0,HEIGHT+.34,.055,.065,1,0x957047);
   for(const a of [-.44,.44])part(cross,a,HEIGHT+.18,.065,.36,.065,0x795636);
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
 c.fillStyle='#e1bb7d';for(const side of [-.46,.42])c.fillRect(side*size,-size/2,size*.04,size);c.restore();
}
root.RevierBridges={axis,water,height,parts,draw,HEIGHT};
})(typeof window==='undefined'?globalThis:window);
