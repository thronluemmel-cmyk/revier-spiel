/* 0.19: animate the original complete animal, retaining its textured legs.
 * Smooth image deformation below the natural leg roots; no added stick limbs. */
(()=>{'use strict';
const configs={
 deer:{hip:.64,left:.12,right:.86},hare:{hip:.73,left:.20,right:.88,hop:true},fox:{hip:.75,left:.33,right:.87},boar:{hip:.79,left:.15,right:.94},
 rotwild:{hip:.75,left:.08,right:.83},damwild:{hip:.76,left:.12,right:.84},dachs:{hip:.88,left:.20,right:.95},waschbaer:{hip:.88,left:.29,right:.96},
 eichhornchen:{hip:.88,left:.45,right:.98,hop:true},biber:{hip:.90,left:.45,right:.94},fischotter:{hip:.88,left:.38,right:.98},
 stockente:{hip:.89,left:.4,right:.80},fasan:{hip:.89,left:.57,right:.88},graureiher:{hip:.81,left:.35,right:.79}
};
const cache=new Map(),masks=new WeakMap(),SIZE=160,FRAMES=16;
const smooth=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
function speciesTile(kind){const key='species-v56:'+kind;if(cache.has(key))return cache.get(key);const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const c=canvas.getContext('2d',{willReadFrequently:true}),fox=kind==='fox',fur=c.createLinearGradient(0,55,0,145);fur.addColorStop(0,fox?'#df9b4e':'#8c7961');fur.addColorStop(.45,fox?'#ba602d':'#5d5547');fur.addColorStop(1,fox?'#783d25':'#333b32');const path=(d,fill,stroke=null,width=1)=>{const p=new Path2D(d);c.fillStyle=fill;c.fill(p);if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}};
 if(fox){
  path('M60 102Q30 84 1 124Q24 133 65 119Z',fur);path('M1 124Q9 109 22 107L20 130Z','#eee5cc');
  for(const [x,shade]of [[64,'#47382b'],[111,'#47382b'],[74,'#b36331'],[123,'#b36331']]){path(`M${x} 111L${x+4} 141L${x+11} 148L${x-1} 148L${x-6} 112Z`,shade);path(`M${x} 131L${x+4} 141L${x+11} 148L${x-1} 148L${x-3} 131Z`,'#322e24');}
  path('M51 111Q44 82 66 77L108 76Q119 67 127 79L128 108L111 121L64 122Z',fur,'#6f472d',1.2);path('M103 89L124 87L126 109L114 118L106 114Z','#eee2bf');
  path('M110 82L106 54L121 69L129 55L134 79L155 93L145 104L125 98Z',fur,'#6f472d',1);path('M109 60L113 77L120 72M129 62L127 76L132 75','#46372a');path('M123 88L143 97L154 93L145 105L126 100Z','#f0dfbd');path('M150 91L158 93L155 98L149 98Z','#242c24');
  path('M125 83Q132 80 134 85L127 87Z','#252b20');c.fillStyle='#edcf8a';c.fillRect(129,83,2,2);
 }else{
  path('M36 112Q19 103 20 89Q7 89 14 101', 'transparent','#45483c',3);
  for(const [x,color]of [[49,'#3d4135'],[105,'#3d4135'],[60,'#6b6050'],[119,'#6b6050']]){path(`M${x-6} 109H${x+6}L${x+1} 143L${x+8} 150H${x-8}Z`,color);path(`M${x-8} 144H${x+4}L${x+8} 151H${x-9}Z`,'#222d25');c.strokeStyle='#a3967b';c.beginPath();c.moveTo(x,146);c.lineTo(x,151);c.stroke();}
  path('M28 115Q21 79 46 69Q68 57 94 67Q115 65 126 86L142 102L156 104L158 117L146 124L117 117Q76 131 41 123Z',fur,'#3b4033',1.5);
  path('M95 77L95 55L109 64L117 60L117 82Z','#514c3c');path('M99 62L101 75L107 69Z','#aa8d6a');
  path('M143 103Q160 99 159 116Q154 126 144 121Z','#ac977a');path('M155 108L158 110L157 115L154 115Z','#333a2e');
  c.strokeStyle='#333f32';c.lineWidth=2;for(let n=0;n<12;n++){const x=37+n*6,y=67-Math.sin(n/12*Math.PI)*4;c.beginPath();c.moveTo(x,y+3);c.lineTo(x-3,y-6);c.stroke();}
  path('M125 118Q132 120 131 107L138 117Q136 128 127 126Z','#eadfc0');path('M122 95Q127 92 130 96L126 99Z','#1b251e');c.fillStyle='#dbc287';c.fillRect(126,95,1.5,1.5);
  c.strokeStyle='#a79370';c.lineWidth=.8;for(let n=0;n<15;n++){const x=40+(n*19%70),y=81+(n*7%30);c.beginPath();c.moveTo(x,y);c.lineTo(x+7,y-4);c.stroke();}
 }
 const item={image:null,canvas,pixels:c.getImageData(0,0,SIZE,SIZE),poses:new Map()};cache.set(key,item);return item;
}
function tile(image,kind,col,row,more,grid=null,roe=null){if(kind==='deer')return window.RevierRoe.canvasTile(roe||{});if(kind==='fox'||kind==='boar')return speciesTile(kind);const key=kind+(grid?':'+grid.tag:'');let item=cache.get(key);if(item&&item.image===image)return item;
 if(!image?.complete||!image.naturalWidth)return null;
 const xs=grid?Array.from({length:grid.cols+1},(_,i)=>i*image.naturalWidth/grid.cols):more?[0,430,835,1175,1655,1984].map(x=>x*image.naturalWidth/1984):[0,768,1536],ys=grid?Array.from({length:grid.rows+1},(_,i)=>i*image.naturalHeight/grid.rows):more?[0,445*image.naturalHeight/784,image.naturalHeight]:[0,512,1024];
 if(grid?.bounds){const b=grid.bounds.map(v=>v*image.naturalWidth/1254);xs[col]=b[0];xs[col+1]=b[2];ys[row]=b[1];ys[row+1]=b[3];}
 const sw=xs[col+1]-xs[col],sh=ys[row+1]-ys[row],scale=Math.min(SIZE/sw,SIZE/sh),w=sw*scale,h=sh*scale;
 const canvas=document.createElement('canvas');canvas.width=SIZE;canvas.height=SIZE;const c=canvas.getContext('2d',{willReadFrequently:true});c.drawImage(image,xs[col],ys[row],sw,sh,(SIZE-w)/2,SIZE-h,w,h);
 item={image,canvas,pixels:c.getImageData(0,0,SIZE,SIZE),poses:new Map()};cache.set(key,item);return item;
}
function pose(item,kind,frame,running){
 const key=frame+(running?FRAMES:0);if(item.poses.has(key))return item.poses.get(key);
 const cfg=configs[kind],phase=frame/FRAMES*Math.PI*2,canvas=document.createElement('canvas');canvas.width=SIZE;canvas.height=SIZE;const c=canvas.getContext('2d'),out=c.createImageData(SIZE,SIZE),src=item.pixels.data,dst=out.data;
 const hip=cfg.hip*SIZE,left=cfg.left*SIZE,right=cfg.right*SIZE,amplitude=(running?.042:.025)*SIZE;
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){
  const weight=smooth((y-hip)/(SIZE-1-hip)),edge=smooth((x-left)/6)*smooth((right-x)/6),local=phase+(cfg.hop?(x<(left+right)*.5?0:Math.PI):(x-left)/(right-left)*Math.PI*3);
  const dx=Math.sin(local)*amplitude*weight*edge,dy=Math.max(0,Math.cos(local))*amplitude*.42*weight*edge;
  const sx=x-dx,sy=y+dy,ix=Math.floor(sx),iy=Math.floor(sy),tx=sx-ix,ty=sy-iy,j=(y*SIZE+x)*4;
  // Interpolate premultiplied alpha to retain clean fur and hoof outlines.
  let a=0,r=0,g=0,b=0;for(let q=0;q<4;q++){const xx=ix+(q%2),yy=iy+(q>>1);if(xx<0||xx>=SIZE||yy<0||yy>=SIZE)continue;const w=(q%2?tx:1-tx)*(q>>1?ty:1-ty),i=(yy*SIZE+xx)*4,aw=src[i+3]*w;a+=aw;r+=src[i]*aw;g+=src[i+1]*aw;b+=src[i+2]*aw;}
  if(a>0){dst[j]=r/a;dst[j+1]=g/a;dst[j+2]=b/a;dst[j+3]=a;}
 }
 c.putImageData(out,0,0);item.poses.set(key,canvas);return canvas;
}
function draw(c,image,kind,col,row,more,x,y,w,h,flip,phase,moving,running,behavior='roam',water=false,appearance=null){
 const variant=appearance?.graphic;if(variant&&appearance.art[variant.atlas]?.naturalWidth){image=appearance.art[variant.atlas];col=variant.col;row=variant.row;more=false;}
 const item=tile(image,kind,col,row,more,variant&&image===appearance.art[variant.atlas]?variant:null,appearance?.roe);if(!item)return false;
 const cfg=configs[kind],frame=((Math.floor(phase/(Math.PI*2)*FRAMES)%FRAMES)+FRAMES)%FRAMES;
 const picture=moving?pose(item,kind,frame,running):item.canvas;
 const bounce=moving?(cfg.hop?-Math.max(0,Math.sin(phase))*h*(running?.045:.022):Math.sin(phase*2)*h*.005):0;
 const swimming=water&&['stockente','biber','fischotter'].includes(kind);
 if(swimming){c.save();c.strokeStyle='#c5e2ddaa';c.lineWidth=1.2;c.beginPath();c.ellipse(x,y-h*.12,w*.38,h*.09,0,0,Math.PI*2);c.stroke();c.restore();}
 c.save();if(kind!=='deer'&&appearance?.coat&&appearance.coat!=='none')c.filter=appearance.coat;c.translate(x,y+bounce);if(flip)c.scale(-1,1);if(swimming){c.beginPath();c.rect(-w,-h,w*2,h);c.clip();capture(appearance,picture,c,-w/2,-h*.82,w,h,0);c.drawImage(picture,-w/2,-h*.82,w,h);}else{if(behavior==='feed'&&!moving){c.translate(0,-h*.5);c.rotate(.055+Math.sin(phase)*.018);c.translate(0,h*.5);}capture(appearance,picture,c,-w/2,-h,w,h);c.drawImage(picture,-w/2,-h,w,h);}c.restore();return true;
}
function capture(appearance,picture,c,left,top,width,height,clipBottom=Infinity){if(!appearance?.onHitRegion)return;let mask=masks.get(picture);if(!mask){const pixels=picture.getContext('2d').getImageData(0,0,SIZE,SIZE).data;mask=new Uint8Array(SIZE*SIZE);for(let i=0;i<mask.length;i++)mask[i]=pixels[i*4+3];masks.set(picture,mask);}const t=c.getTransform();appearance.onHitRegion({mask,left,top,width,height,clipBottom,a:t.a,b:t.b,c:t.c,d:t.d,e:t.e,f:t.f});}
function hit(region,x,y){const r=region,det=r.a*r.d-r.b*r.c;if(!det||!Number.isFinite(x)||!Number.isFinite(y))return false;const dx=x-r.e,dy=y-r.f,lx=(r.d*dx-r.c*dy)/det,ly=(-r.b*dx+r.a*dy)/det;if(ly>r.clipBottom)return false;const sx=(lx-r.left)/r.width*SIZE,sy=(ly-r.top)/r.height*SIZE;if(sx<0||sy<0||sx>=SIZE||sy>=SIZE)return false;const xx=Math.floor(sx),yy=Math.floor(sy);for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){const px=xx+ox,py=yy+oy;if(px>=0&&px<SIZE&&py>=0&&py<SIZE&&r.mask[py*SIZE+px]>=40)return true;}return false;}
window.RevierAnimalMotion={draw,configs,hit};
})();
