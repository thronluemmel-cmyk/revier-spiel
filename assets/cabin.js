/* One optional building per saved reserve; the tile itself is not replaced. */
(root=>{'use strict';
const N=212,land=['meadow','flowers','field','path'];
function valid(s){const c=s.cabin;if(c===undefined||c===null)return true;return !Array.isArray(c)&&typeof c==='object'&&Number.isInteger(c.x)&&Number.isInteger(c.z)&&c.x>=0&&c.x<N&&c.z>=0&&c.z<N-1&&Array.isArray(s.tiles)&&land.includes(s.tiles[c.z*N+c.x])&&land.includes(s.tiles[(c.z+1)*N+c.x]);}
function canBuild(s,x,z){return !s.cabin&&!root.RevierHighseat?.conflictsCabin(s,x,z)&&!root.RevierWorkshop?.conflicts(s,x,z)&&!root.RevierWorkshop?.conflicts(s,x,z+1)&&valid({...s,cabin:{x,z}});}
function build(s,x,z){if(!canBuild(s,x,z))return false;s.cabin={x,z};return true;}
function demolish(s){if(!s.cabin)return false;s.cabin=null;return true;}
function inside(s,p){const c=s.cabin;return !!c&&p.x>c.x+.18&&p.x<c.x+.82&&p.z>c.z+.18&&p.z<c.z+.82;}
function blocks(s,x,z){const c=s.cabin;if(!c)return false;const dx=x-c.x,dz=z-c.z;
 if(dx<.02||dx>.98||dz<.02||dz>.98)return false;
 return dx<.14||dx>.86||dz<.14||(dz>.86&&(dx<.27||dx>.73));
}
function hitMap(s,x,z){const c=s.cabin;return !!c&&x>=c.x+.02&&x<=c.x+.98&&z>=c.z-.25&&z<=c.z+1;}
function parts(){
 const result=[],add=(color,x,y,z,w,h,d,rz=0,solid=true)=>result.push({color,x,y,z,w,h,d,rz,solid,shape:'box'});
 add(0x756047,0,.025,0,.94,.05,.94);
 for(const x of [-.43,.43])add(0x886141,x,.43,0,.1,.84,.94);
 add(0x785639,0,.43,-.43,.94,.84,.1);
 for(const x of [-.34,.34])add(0x906a46,x,.43,.43,.24,.84,.1);
 add(0x795b3e,0,.8,.43,.94,.1,.1);
 for(let k=0;k<6;k++)for(const x of [-.34,.34])add(0x614831,x,.13+k*.11,.487,.24,.02,.018,0,false);
 for(const x of [-.26,.26])add(0x394b3a,x,1.015,0,.72,.07,1.1,x<0?.58:-.58);
 for(let k=-5;k<=5;k++){const x=k*.08,h=.28*(1-Math.abs(x)/.48);for(const z of [-.43,.43])add(0x805e3b,x,.85+h/2,z,.085,h,.09);}
 for(const x of [-.49,.49]){add(0xc8b276,x,.53,-.05,.012,.24,.28,0,false);add(0x493e2b,x,.53,-.05,.018,.02,.3,0,false);add(0x493e2b,x,.53,-.05,.018,.26,.02,0,false);}
 add(0x9b8058,0,.035,.61,.7,.07,.29);add(0x6a6b60,.28,1.16,-.25,.15,.36,.15);
 add(0xc2a66b,0,.79,.493,.26,.055,.012,0,false);
 return result;
}
function drawMap(ctx,s,x,y,size){
 if(!s.cabin)return;ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 ctx.fillStyle='#132a2350';ctx.beginPath();ctx.ellipse(.03,.02,.53,.18,0,0,7);ctx.fill();
 ctx.fillStyle='#86603f';ctx.fillRect(-.44,-.69,.88,.67);
 for(let k=0;k<6;k++){ctx.strokeStyle=k%2?'#9c7951':'#5f4933';ctx.lineWidth=.016;ctx.beginPath();ctx.moveTo(-.44,-.64+k*.1);ctx.lineTo(.44,-.64+k*.1);ctx.stroke();}
 ctx.fillStyle='#233528';ctx.fillRect(-.18,-.43,.36,.41);ctx.fillStyle='#b9a375';ctx.fillRect(-.23,-.025,.46,.05);
 ctx.fillStyle='#e2cc88';ctx.fillRect(-.36,-.48,.14,.18);ctx.fillRect(.23,-.48,.14,.18);
 ctx.fillStyle='#354735';ctx.beginPath();ctx.moveTo(-.52,-.65);ctx.lineTo(0,-1.02);ctx.lineTo(.52,-.65);ctx.closePath();ctx.fill();
 ctx.strokeStyle='#c2ad73';ctx.lineWidth=.025;ctx.beginPath();ctx.moveTo(-.52,-.65);ctx.lineTo(0,-1.02);ctx.lineTo(.52,-.65);ctx.stroke();
 ctx.fillStyle='#686b5c';ctx.fillRect(.25,-1.02,.12,.25);ctx.fillStyle='#d2bc7e';ctx.fillRect(-.22,-.58,.44,.07);
 if(size>45){ctx.font='bold .09px system-ui';ctx.textAlign='center';ctx.fillStyle='#243628';ctx.fillText('JAGDHÜTTE',0,-.52);}
 ctx.restore();
}
function open(){const dialog=document.getElementById('cabin-dialog');if(!dialog||dialog.open)return;const host=document.fullscreenElement||document.webkitFullscreenElement||document.querySelector('#expedition[open]')||document.body;if(dialog.parentElement!==host)host.append(dialog);dialog.showModal();}
function learn(){const cabin=document.getElementById('cabin-dialog'),dialog=document.getElementById('cabin-learning'),frame=document.getElementById('cabin-learning-frame');if(!cabin?.open||!dialog||dialog.open)return;const host=document.fullscreenElement||document.webkitFullscreenElement||document.body;if(dialog.parentElement!==host)host.append(dialog);if(!frame.hasAttribute('src'))frame.src='jagdschein/index.html';dialog.showModal();}
root.RevierCabin={learn,valid,canBuild,build,demolish,inside,blocks,hitMap,parts,drawMap,open};
})(typeof window==='undefined'?globalThis:window);
