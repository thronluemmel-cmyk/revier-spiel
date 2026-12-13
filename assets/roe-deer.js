/* Roe deer in 2D and 3D. Shape references: LWF and DJV species profiles. */
(root=>{'use strict';
const sources=['https://www.lwf.bayern.de/wissenstransfer/forstcastnet/233792/index.php','https://www.jagdverband.de/zahlen-fakten/tiersteckbriefe/reh-capreolus-capreolus'];
function look(a,s){const age=root.RevierSeasons.stage(a,s),winter=[9,10,11,0,1,2].includes(s.month%12);return {sex:a.sex,young:age.young,months:age.months,scale:age.scale,spotted:age.months<3,antlers:root.RevierSeasons.antlers(a,s),winter};}
function normalize(o={}){return {sex:o.sex||'f',young:!!o.young,spotted:!!o.spotted,scale:o.scale??1,antlers:o.antlers||'none',winter:!!o.winter};}
function key(options){const o=normalize(options);return [o.sex,o.young,o.spotted,o.antlers,o.winter].join(':');}
function palette(o){return o.spotted?{fur:0x9b6236,back:0x754b2f,light:0xb8844b}:{fur:o.winter?0x8c8270:0xb57840,back:o.winter?0x6a665b:0x815638,light:o.winter?0xa99d84:0xd19a5a};}
function form(options={}){
 const o=normalize(options),colors=palette(o),parts=[],legs=[],add=(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>parts.push({shape,color,x,y,z,w,h,d,rx,ry,rz});
 const cream=0xe8dec4,dark=0x302c22;
 // A raised rump, a slim chest and an oblique neck keep the silhouette distinct.
 add('round',colors.fur,0,.435,.035,.245,.31,.60);add('round',colors.light,0,.455,.205,.25,.30,.29);
 add('round',colors.back,0,.55,.09,.16,.075,.45);add('round',colors.fur,0,.43,-.18,.215,.30,.26);
 add('round',0xd1bb93,0,.335,-.015,.15,.105,.43);
 add('round',colors.fur,0,.61,-.235,o.sex==='m'&&!o.young?.16:.135,.35,.17,-.28);
 add('round',colors.light,0,.665,-.30,.135,.22,.15,-.2);
 add('round',cream,0,.59,-.315,.105,.115,.045,-.25);
 add('round',colors.fur,0,.745,-.315,o.young?.17:.145,o.young?.19:.17,.235,.12);
 add('round',colors.light,0,.70,-.418,.11,.105,.19,.28);
 add('round',cream,0,.665,-.41,.10,.045,.15,.18);
 add('round',dark,0,.704,-.512,.086,.057,.048,.12);
 for(const sign of [-1,1]){
  // Broad leaf-shaped ears with pale inner fur and dark margins.
  add('round',colors.back,sign*.096,.87,-.285,.10,.205,.043,-.25,sign*.2,-sign*.48);
  add('round',colors.light,sign*.096,.87,-.304,.083,.177,.023,-.25,sign*.2,-sign*.48);
  add('round',cream,sign*.096,.87,-.317,.049,.128,.012,-.25,sign*.2,-sign*.48);
  add('round',0xb7a078,sign*.069,.77,-.386,.044,.048,.046);
  add('round',0x1e241c,sign*.084,.773,-.399,o.young?.031:.024,o.young?.033:.026,.022);
  add('round',0xf3ebd5,sign*.087,.779,-.407,.008,.009,.006);
  add('round',0x58442e,sign*.045,.704,-.456,.01,.025,.077,-.12);
 }
 // The pale rump patch is visible from behind, with almost no external tail.
 add('round',cream,0,.43,.325,.19,.215,.045,-.06);
 add('round',0xd6c9a9,0,.485,.345,.034,.044,.022);
 if(o.sex==='f'&&!o.young)add('cone',cream,0,.31,.335,.072,.10,.026,Math.PI);
 if(o.spotted)for(const sign of [-1,1])for(let row=0;row<2;row++)for(let n=0;n<6;n++){
  const z=-.16+n*.065+(row?.025:0),y=.46+row*.055+Math.cos(n*.8)*.008;
  add('round',0xeee0bc,sign*(row?.094:.119),y,z,.011,.022,.025,0,0,sign*.15);
 }
 const horns=o.sex==='m'&&!o.young&&o.antlers!=='none';
 if(horns){const velvet=o.antlers==='velvet',horn=velvet?0xa18b69:0x9e865c,tip=velvet?0xb7a17b:0xdfd1a7,r=velvet?.027:.019;
  for(const sign of [-1,1]){
   add('round',horn,sign*.06,.819,-.30,.043,.033,.043);
   add('branch',horn,sign*.078,.936,-.306,r,.236,r,-.12,0,-sign*.15);
   add('cone',tip,sign*.096,1.075,-.323,r*.8,.086,r*.8,-.25,0,-sign*.2);
   add('branch',horn,sign*.072,.943,-.357,r*.75,.11,r*.75,-.78,0,-sign*.13);
   add('cone',tip,sign*.077,.987,-.402,r*.58,.07,r*.58,-.85);
   add('branch',horn,sign*.086,1.004,-.276,r*.74,.085,r*.74,.7,0,-sign*.28);
   add('cone',tip,sign*.10,1.043,-.242,r*.55,.065,r*.55,.72,0,-sign*.3);
  }
 }
 for(const x of [-.077,.077])for(const z of [-.165,.225]){
  const leg={x,y:.34,z,parts:[]},put=(shape,color,px,py,pz,w,h,d,rx=0)=>leg.parts.push({shape,color,x:px,y:py,z:pz,w,h,d,rx});
  put('round',colors.fur,0,-.045,0,.078,.16,.088,z>0?-.2:.05);
  put('branch',colors.light,0,-.145,z>0?.02:0,.040,.16,.044,z>0?.16:0);
  put('round',colors.back,0,-.213,z>0?.008:0,.043,.044,.044);
  put('branch',colors.fur,0,-.255,-.004,.027,.12,.028);
  for(const toe of [-1,1])put('round',dark,toe*.011,-.325,-.016,.018,.033,.055);
  legs.push(leg);
 }
 return {parts,legs,scale:o.scale,key:key(o),spotted:o.spotted,horns:!!horns};
}
const cache=new Map(),SIZE=160;
function canvasTile(options={}){
 const o=normalize(options),id=key(o);if(cache.has(id))return cache.get(id);const canvas=document.createElement('canvas');canvas.width=canvas.height=SIZE;const c=canvas.getContext('2d',{willReadFrequently:true}),col=palette(o),hex=n=>'#'+n.toString(16).padStart(6,'0'),fur=c.createLinearGradient(0,55,0,145);fur.addColorStop(0,hex(col.light));fur.addColorStop(.5,hex(col.fur));fur.addColorStop(1,hex(col.back));
 const path=(d,fill,stroke=null,width=1)=>{const p=new Path2D(d);if(fill!=='none'){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.stroke(p);}};
 for(const [x,shade]of [[46,'#67533b'],[91,'#67533b'],[55,hex(col.fur)],[101,hex(col.fur)]]){
  path(`M${x-4} 98L${x+4} 99L${x+1} 123L${x+2} 148L${x+6} 152H${x-4}L${x-3} 124Z`,shade);
  path(`M${x-4} 147H${x+2}L${x+6} 152H${x-4}Z`,'#2d3025');
 }
 path('M30 98Q20 78 39 70Q63 59 99 72L113 89Q105 105 85 106L42 106Z',fur,'#6a5438',1);
 path('M31 77Q22 81 27 96L34 102L39 94L37 78Z','#e7ddc5');
 if(o.sex==='f'&&!o.young)path('M28 94L25 106L35 100Z','#e7ddc5');
 path('M45 101Q74 113 99 100L92 106H49Z','#cdbb92');
 path('M92 88Q103 72 105 52L113 42L127 49L116 67L111 95Z',fur,'#6a5438',1);
 path('M112 67L120 61L116 77L110 78Z','#e4d7b6');
 path('M108 52L100 26Q103 22 107 27L117 45M117 46L125 27Q129 24 129 30L126 52',fur,'#65563b',1);
 path('M104 28L109 45L113 44M125 30L120 45L124 47','#daceb0');
 path('M109 45Q121 37 132 48L140 57L153 61L150 68L136 70L118 61L109 58Z',fur,'#6a5438',1);
 path('M124 59Q135 62 148 66L143 71L131 68Z','#e7dcc1');
 path('M148 60L155 61L155 66L149 67Z','#242b22');path('M122 50Q126 48 129 52L125 55Z','#252b20');c.fillStyle='#eee4c9';c.fillRect(126,50,1.5,1.5);
 if(o.spotted)for(let row=0;row<2;row++)for(let n=0;n<7;n++){c.fillStyle='#eee0b9';c.beginPath();c.ellipse(39+n*8+row*3,78+row*10-Math.sin(n*.6)*4,1.7,1.2,-.25,0,Math.PI*2);c.fill();}
 if(o.sex==='m'&&!o.young&&o.antlers!=='none'){
  const horn=o.antlers==='velvet'?'#a38c65':'#c6af7c';
  path('M114 43L109 23L107 7M111 29L99 19L97 12M109 19L117 12M122 43L126 22L135 5M126 26L137 21L142 14M131 13L126 5','none','#695b40',3.3);
  path('M114 43L109 23L107 7M111 29L99 19L97 12M109 19L117 12M122 43L126 22L135 5M126 26L137 21L142 14M131 13L126 5','none',horn,o.antlers==='velvet'?2.5:1.9);
 }
 const item={image:null,canvas,pixels:c.getImageData(0,0,SIZE,SIZE),poses:new Map()};cache.set(id,item);return item;
}
root.RevierRoe={look,key,form,canvasTile,sources};
})(typeof window==='undefined'?globalThis:window);
