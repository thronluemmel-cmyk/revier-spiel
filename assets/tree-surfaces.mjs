import * as THREE from './vendor/three.module.min.js';
const textures=new Map(),materials=new Map();
function outline(points){const s=new THREE.Shape();points.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return s;}
function rounded(points){const s=new THREE.Shape();const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];s.moveTo(...mid(points.at(-1),points[0]));for(let n=0;n<points.length;n++)s.quadraticCurveTo(...points[n],...mid(points[n],points[(n+1)%points.length]));s.closePath();return s;}
function oval(){const s=new THREE.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.62,-.13,-.57,.28,0,.5);s.bezierCurveTo(.57,.28,.62,-.13,0,-.5);return s;}
function serrated(){const points=[[0,-.5]];for(let i=1;i<12;i++){const y=-.5+i/12,w=Math.sin(i/12*Math.PI)*(.43+(i%2)*.07);points.push([-w,y]);}points.push([0,.5]);for(let i=11;i>0;i--){const y=-.5+i/12,w=Math.sin(i/12*Math.PI)*(.43+(i%2)*.07);points.push([w,y]);}return outline(points);}
export function treeShapes(){
 const oak=[[0,-.5]];for(let i=1;i<=16;i++){const y=-.5+i/17,w=Math.sin(i/17*Math.PI)*(.30+.18*(.5+.5*Math.sin(i*Math.PI/2)));oak.push([-w,y]);}oak.push([0,.5]);for(let i=16;i>0;i--)oak.push([-oak[i][0],oak[i][1]]);
 const heart=new THREE.Shape();heart.moveTo(0,-.5);heart.bezierCurveTo(-.2,-.25,-.68,.15,-.38,.40);heart.bezierCurveTo(-.15,.57,-.03,.30,0,.28);heart.bezierCurveTo(.03,.30,.15,.57,.38,.40);heart.bezierCurveTo(.68,.15,.2,-.25,0,-.5);
 const maplePoints=[[0,-.5],[-.12,-.16],[-.48,-.17],[-.32,.02],[-.5,.20],[-.25,.18],[-.25,.46],[-.08,.29],[0,.5],[.08,.29],[.25,.46],[.25,.18],[.5,.20],[.32,.02],[.48,-.17],[.12,-.16]];const maple=rounded(maplePoints);
 const round=new THREE.Shape();round.absellipse(0,0,.49,.48,0,Math.PI*2);
 const compound=[outline([[-.016,-.5],[.016,-.5],[.016,.45],[-.016,.45]])];
 for(let n=0;n<3;n++)for(const side of [-1,1])compound.push(outline([[0,-.35+n*.23],[side*.48,-.20+n*.23],[side*.33,.01+n*.23],[0,-.22+n*.23]]));compound.push(outline([[0,.16],[-.13,.37],[0,.5],[.13,.37]]));
 const needles={};for(const kind of ['Pine','Spruce','Fir','Larch']){
  const shapes=[outline([[-.015,-.5],[.015,-.5],[.015,.48],[-.015,.48]])];
  const count=kind==='Larch'?12:kind==='Pine'?6:14;
  for(let n=0;n<count;n++){
   const a=kind==='Larch'?n*Math.PI*2/count:kind==='Pine'?-.5+Math.floor(n/2)*.5+(n%2?.08:-.08):kind==='Spruce'?n*2.399:(n%2?1:-1)*1.12;
   const y=kind==='Larch'?-.05:kind==='Pine'?-.4:-.38+Math.floor(n/2)*.12,len=kind==='Pine'?.88:kind==='Larch'?.47:.43;
   const tip={x:Math.sin(a)*len,y:y+Math.cos(a)*len};shapes.push(outline([[-.015,y],[tip.x,tip.y],[.015,y+.035]]));
  }needles['needles'+kind]=new THREE.ShapeGeometry(shapes);
 }
 const crown=new THREE.IcosahedronGeometry(.5,1),pos=crown.getAttribute('position'),colors=[];
 for(let n=0;n<pos.count;n++){const x=pos.getX(n),y=pos.getY(n),z=pos.getZ(n),v=1+Math.sin(x*17+y*23+z*13)*.075;pos.setXYZ(n,x*v,y*v,z*v);const light=.82+Math.sin(x*21+y*9+z*31)*.08;colors.push(light,light,light);}
 crown.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));crown.computeVertexNormals();
 const shapes={crown,leafOak:new THREE.ShapeGeometry(outline(oak)),leafOval:new THREE.ShapeGeometry(oval()),leafSerrated:new THREE.ShapeGeometry(serrated()),leafMaple:new THREE.ShapeGeometry(maple),leafMapleSharp:new THREE.ShapeGeometry(outline(maplePoints)),leafMapleRound:new THREE.ShapeGeometry(rounded(maplePoints.map(([x,y])=>[x,y*.84]))),leafBirch:new THREE.ShapeGeometry(outline([[0,-.5],[-.48,-.2],[-.44,.05],[0,.5],[.44,.05],[.48,-.2]])),leafHeart:new THREE.ShapeGeometry(heart),leafWillow:new THREE.ShapeGeometry(oval()),leafRound:new THREE.ShapeGeometry(round),leafAlder:new THREE.ShapeGeometry(outline([[0,-.5],[-.38,-.3],[-.5,.12],[-.3,.46],[0,.39],[.3,.46],[.5,.12],[.38,-.3]])),leafCompound:new THREE.ShapeGeometry(compound),...needles};
 for(const [name,g] of Object.entries(shapes))if(name!=='crown'){const pos=g.getAttribute('position'),uv=g.getAttribute('uv');for(let n=0;n<pos.count;n++)uv.setXY(n,pos.getX(n)+.5,pos.getY(n)+.5);uv.needsUpdate=true;}
 return shapes;
}
function texture(surface){
 if(textures.has(surface))return textures.get(surface);
 const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');
 const rand=n=>{const x=Math.sin(n*127.1+surface.length*311.7)*43758.5;return x-Math.floor(x);};
 g.fillStyle='#eee9d9';g.fillRect(0,0,256,512);
 if(surface.startsWith('bark-')){
  const kind=surface.slice(5);g.fillStyle=kind==='birch'?'#fffcf0':kind==='beech'?'#e4e6df':'#d7c8b3';g.fillRect(0,0,256,512);
  for(let n=0;n<110;n++){
   const x=rand(n*3)*256,y=rand(n*3+1)*512,w=3+rand(n*3+2)*32;
   if(kind==='birch'||kind==='cherry'){g.fillStyle=kind==='birch'?'#3c403b':'#766451';g.globalAlpha=kind==='birch'?.85:.55;g.fillRect(x,y,w,1+rand(n+40)*5);}
   else if(kind==='beech'){g.fillStyle='#8c938b';g.globalAlpha=.12;g.beginPath();g.ellipse(x,y,w*.5,4+rand(n+60)*28,0,0,Math.PI*2);g.fill();}
   else{g.strokeStyle=kind==='pine'?'#6a4934':'#635243';g.globalAlpha=.65;g.lineWidth=1+rand(n+50)*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+(rand(n+70)-.5)*12,y+22+rand(n+80)*74);g.stroke();g.strokeStyle='#fff4db';g.globalAlpha=.35;g.lineWidth=1;g.stroke();}
  }
 }else if(surface.startsWith('crown-')){
  g.fillStyle='#b8c793';g.fillRect(0,0,256,512);
  for(let n=0;n<440;n++){const x=rand(n*4)*256,y=rand(n*4+1)*512;g.fillStyle=n%3===0?'#dce4b5':n%3===1?'#8f9e75':'#a2b385';g.beginPath();g.ellipse(x,y,3+rand(n*4+2)*6,2+rand(n*4+3)*5,rand(n+9)*Math.PI,0,Math.PI*2);g.fill();}
 }else{
  g.fillStyle='#e3ecc9';g.fillRect(0,0,256,512);g.strokeStyle='#9cae7c';g.lineWidth=4;g.beginPath();g.moveTo(128,512);g.lineTo(128,0);g.stroke();g.lineWidth=2;
  for(let y=70;y<500;y+=65){g.beginPath();g.moveTo(128,y);g.lineTo(28,y-65);g.moveTo(128,y);g.lineTo(228,y-65);g.stroke();}
 }
 g.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;textures.set(surface,t);return t;
}
export function treeMaterial(color,surface,shape){
 const key=color+':'+surface+':'+shape;if(materials.has(key))return materials.get(key);
 const m=new THREE.MeshLambertMaterial({color,map:texture(surface),side:THREE.DoubleSide,vertexColors:shape==='crown'});materials.set(key,m);return m;
}
