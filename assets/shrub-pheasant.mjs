/* Shared low-poly primitives, batched by the hunting renderer. */
export function hedgeForm(season,seed=.5,near=true,neighbors={}){
 const parts=[],add=(shape,color,x,y,z,w,h,d,rz=0,solid=false)=>parts.push({shape,color,x,y,z,w,h,d,rz,solid});
 const palettes=[[0x557a3e,0x72974b,0x8aa65a],[0x3e6338,0x557c40,0x6c904c],[0x6d7040,0x8d8047,0xa18b4d],[0x59644d,0x70765a,0x85856b]],colors=palettes[season]||palettes[1];
 const h=.93+seed*.12,wide=neighbors.left||neighbors.right?1.08:1,deep=neighbors.front||neighbors.back?1.08:1;
 for(const [x,z,r]of[[-.22,.04,-.35],[.04,-.12,.2],[.24,.09,.38]]){add('branch',0x6f5739,x,.16,z,.036,.32,.036,r);if(near)add('branch',0x806344,x-.035,.21,z,.018,.27,.018,r-.7);}
 // Overlapping crowns form an irregular silhouette; the renderer preserves cover separately.
 add('round',colors[0],0,.29,0,.82*wide,.53*h,.68*deep,0,true);
 const lobes=[[-.28,.30,.04,.43,.45,.48],[.28,.31,-.02,.43,.47,.45],[-.12,.43,-.16,.47,.34,.43],[.14,.44,.17,.43,.34,.43],[.02,.48,-.01,.44,.28,.40],[-.24,.25,-.22,.38,.34,.34],[.24,.27,.22,.35,.34,.34]];
 for(let n=0;n<lobes.length;n++){const [x,y,z,w,hh,d]=lobes[n],j=Math.sin(seed*31+n*2)*.025;add('round',colors[n%2+1],(x+j)*wide,y*h,z*deep,w,hh*h,d,0,true);}
 if(near)for(let n=0;n<14;n++){const a=n*2.399+seed*3,x=Math.sin(a)*(.27+n%3*.045),z=Math.cos(a)*(.24+n%2*.055);add('round',colors[n%3],x,.34*h+Math.sin(n*3+seed)*.14,z,.11+n%3*.025,.055,.09,(n%3-1)*.4);}
 return parts;
}

export function pheasantForm(sex='m'){
 const male=sex==='m',parts=[],add=(shape,color,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>parts.push({shape,color,x,y,z,w,h,d,rx,ry,rz});
 const copper=male?0xa35b2d:0x9c835d,back=male?0xaa7b45:0xa89268,head=male?0x285e4d:0x9a835d;
 add('round',copper,0,.27,0,.25,.29,.45,-.13);
 add('round',male?0x75462c:0x8b7654,0,.21,-.08,.22,.19,.28);
 add('round',back,0,.34,.055,.23,.17,.36,-.12);
 // Raised neck and a small head, clearly separate from the oval body.
 add('round',male?0x6c6031:0x9f8963,0,.39,-.19,.12,.23,.14,-.28);
 add('round',head,0,.47,-.25,.095,.17,.105,-.18);
 if(male)add('trunk',0xe8e5ce,0,.434,-.245,.108,.028,.112,-.18);
 add('round',head,0,.535,-.302,.122,.115,.143);
 add('cone',0xd1bb7e,0,.516,-.405,.047,.09,.038,-Math.PI/2);
 for(const side of [-1,1]){
  add('round',back,side*.112,.29,.035,.045,.18,.31,.14,0,side*.10);
  if(male)add('round',0xb83124,side*.057,.536,-.331,.018,.077,.081);
  add('round',0xd1ac69,side*.067,.55,-.345,.012,.026,.026);
  add('round',0x151d17,side*.074,.55,-.350,.009,.017,.017);
  add('round',0xe9e5d0,side*.078,.554,-.353,.005,.006,.006);
  if(male)add('cone',0x27483d,side*.039,.596,-.265,.028,.06,.021,0,0,-side*.27);
  // Small layered feather marks are merged with the stationary body.
  for(let n=0;n<10;n++){const z=-.08+n%4*.066,y=.25+Math.floor(n/4)*.04,u=(z-.035)/.155,v=(y-.29)/.09,x=side*(.112+.0225*Math.sqrt(Math.max(.04,1-u*u-v*v)));add('round',n%2?0xba955e:0x655238,x,y,z,.003,.016,.028,.28);}
 }
 // Narrow tapered tail feathers, with dark transverse bars instead of a thick block.
 const length=male?.79:.52;
 for(let n=-1;n<=1;n++){
  const x=n*.027,center=.23+length*.43;
  add('cone',n?0x987547:0xb78a4c,x,.29,center,.068,length,.022,Math.PI/2-.10,0,-n*.055);
  for(let k=0;k<8;k++){const t=k/8,z=.24+t*length*.88,w=.056*(1-t*.88),surface=.29+(z-center)*Math.tan(.10)+.007*(1-t);add('box',0x5d4c32,x+(z-center)*Math.tan(n*.055),surface,z,w,.002,.009,-.10,n*.055);}
 }
 const legs=[-1,1].map(side=>({x:side*.061,y:.175,z:-.015,parts:[
  {shape:'branch',color:0x9f8c5c,x:0,y:-.075,z:0,w:.020,h:.15,d:.021},
  {shape:'branch',color:0x8b774d,x:0,y:-.15,z:-.045,w:.017,h:.10,d:.017,rx:Math.PI/2},
  {shape:'branch',color:0x8b774d,x:side*.025,y:-.15,z:-.035,w:.013,h:.075,d:.013,rx:Math.PI/2,rz:side*.5}
 ]}));
 return {parts,legs};
}
