/* One vector source for map objects, building tools and placement buttons. */
(root=>{'use strict';
const p=(d,fill,stroke='#263e33',width=2)=>({d,fill,stroke,width});
const art={
 meadow:[
  p('M10 100Q38 81 64 92Q93 77 118 96L111 114H17Z','#8eaf5c','#d0dca1',2),
  p('M25 100Q23 70 14 62M25 100Q31 75 40 71M49 103Q44 68 33 51M49 103Q54 70 65 61M80 99Q74 66 64 48M80 99Q84 71 96 58M103 101Q101 81 113 73','none','#355f3e',4),
  p('M46 92Q49 59 45 25M83 90Q87 59 83 21','none','#ebce76',3),
  p('M45 31Q30 24 33 37L46 46Q61 35 56 26ZM46 51Q31 43 34 55L47 63Q60 54 57 43ZM83 27Q68 20 71 33L84 42Q99 31 94 22ZM84 47Q69 39 72 51L85 59Q98 50 95 39Z','#dec278','#705f34',1.5)
 ],
 water:[
  p('M64 9Q52 32 33 53Q20 68 25 86Q30 112 64 119Q98 112 103 86Q108 68 95 53Q76 32 64 9Z','#59a7c7','#c7e9ed',3),
  p('M64 24Q52 45 41 57Q31 70 34 83Q37 101 58 107Q43 89 47 71Q51 53 64 24Z','#9cd8e4','none'),
  p('M38 85Q51 79 64 85T91 85M44 97Q57 91 70 97T88 97','none','#e1f3eb',3)
 ],
 path:[
  p('M10 99L46 16L82 16L118 99L110 113H18Z','#769453','#c8d59c',2),
  p('M34 113Q44 84 54 70Q67 54 58 16H76Q96 51 79 74Q64 94 67 113Z','#c6a575','#f1dab0',2.5),
  p('M44 108Q50 84 63 68Q78 50 66 22M57 108Q55 87 70 72Q88 52 72 22','none','#8d704f',3),
  p('M19 97L24 81L29 98M91 96L96 78L103 96M34 62L37 50L41 63','none','#345c3c',3),
  p('M49 100L51 98M63 81L66 79M72 58L75 56M66 38L69 36','none','#ecd2a2',2)
 ],
 boat:[
  p('M20 101Q64 119 108 101L100 109Q64 126 28 109Z','#163e4f55','none'),
  p('M64 8Q99 32 97 91Q94 116 64 122Q34 116 31 91Q29 32 64 8Z','#614531','#ead7a0',2.5),
  p('M64 14Q93 37 91 89Q88 110 64 115Q40 110 37 89Q35 37 64 14Z','#b1874b','#342f24',1.5),
  p('M64 24Q83 42 84 89Q80 102 64 107Q48 102 44 89Q45 42 64 24Z','#534b32','#e2c58a',2),
  p('M51 40L49 99M60 29V106M69 29V106M77 40L79 99','none','#947746',1.3),
  p('M42 54H86V64H42ZM43 87H85V97H43Z','#d4ad6b','#443d2b',1.7),
  p('M42 54H86M43 87H85','none','#f8df9c',2),
  p('M22 30L42 105M106 30L86 105','none','#e3c28a',4),
  p('M15 16Q17 12 22 17L28 34L22 38L13 22Z','#a67b43','#f0d699',1.5),
  p('M113 16Q111 12 106 17L100 34L106 38L115 22Z','#a67b43','#f0d699',1.5),
  p('M36 69L42 68M86 68L92 69','none','#d8d8ae',4),
  p('M61 17L64 13L67 17M47 109L50 111M78 109L81 107','none','#f5e1a3',2)
 ],
 quad:[
  p('M17 107Q64 123 111 107Q105 126 64 127Q23 126 17 107Z','#132b2350','none'),
  ...[-1,1].flatMap(side=>[24,90].flatMap(y=>{const x=side<0?14:94;return [p(`M${x} ${y}Q${x-4} ${y} ${x-4} ${y+7}V${y+20}Q${x-4} ${y+25} ${x+2} ${y+25}H${x+12}Q${x+18} ${y+25} ${x+18} ${y+19}V${y+6}Q${x+18} ${y} ${x+12} ${y}Z`,'#26322e','#a5ab91',1.4),p(`M${x+1} ${y+4}V${y+20}M${x+7} ${y+3}V${y+21}M${x+13} ${y+4}V${y+20}`,'none','#596054',1.5)];})),
  p('M27 27L39 13H89L101 27V111L91 118H37L27 111Z','#465b3f','#202f27',2.5),
  p('M29 36L40 21H88L99 36V53H29Z','#b1bf72','#e3deb0',1.8),
  p('M31 40H97L93 59H35Z','#748c4d','#27392a',1.8),
  p('M37 24H91M37 31H91M42 19V37M53 19V37M75 19V37M86 19V37','none','#32483a',2.2),
  p('M34 46H46V52H34ZM82 46H94V52H82Z','#ffe7a3','#5b6040',1.5),
  p('M48 51Q64 45 80 51L77 92Q64 101 51 92Z','#26372f','#a4af84',2),
  p('M54 57Q64 53 74 57L71 88Q64 92 57 88Z','#54614d','none'),
  p('M39 98H89L96 109H32Z','#a5b66b','#d9dba3',1.5),
  p('M35 104H93M43 97V113M56 97V113M72 97V113M85 97V113','none','#32483a',2.4),
  p('M43 64L39 59H31M85 64L89 59H97','none','#d0d1ae',3),
  p('M36 113H45M83 113H92','none','#d4804b',3)
 ],
 cabin:[
  p('M12 109L78 123L122 103L57 91Z','#132a2350','none'),
  p('M19 54L81 66V111L19 99Z','#a97948','#3c3528',2),
  p('M81 66L113 48V94L81 111Z','#74573b','#332f26',2),
  p('M22 65L78 76M22 77L78 88M22 89L78 100M86 74L110 61M86 86L110 73M86 99L110 86','none','#513d2a',1.7),
  p('M22 61L78 72M22 73L78 84M22 85L78 96','none','#d0a46b',1.3),
  p('M41 76L61 80V107L41 103Z','#3c4d38','#e1bf7f',2),
  p('M45 80L57 83V103L45 101Z','#65704c','#293c2f',1),
  p('M55 92L55 94','none','#edce82',2.5),
  p('M26 69L36 71V85L26 83ZM65 77L75 79V93L65 91Z','#f3d48b','#3e4531',2),
  p('M31 70V84M70 78V92M26 77L36 79M65 85L75 87','none','#8f7449',1),
  p('M90 69L103 62V79L90 86Z','#b8c5a5','#c6ab70',2),
  p('M97 66V82M90 78L103 71','none','#555b3c',1),
  p('M12 58L43 17L86 28L117 52L81 72L43 39Z','#294c3c','#e5cd94',2.5),
  p('M43 17L86 28L117 52L81 72Z','#3e6350','#173a2d',1.5),
  p('M51 21L88 60M65 24L101 53M79 28L110 48','none','#779079',1.2),
  p('M14 58L43 22L82 69','none','#b8bca0',2),
  p('M89 14L99 18V40L89 36ZM99 18L106 14V35L99 40Z','#827d67','#303e32',1.8),
  p('M88 13L96 9L108 13L100 18Z','#b4af98','#3c4736',1.5),
  p('M37 107L63 112L63 117L37 112Z','#c3a277','#4f4b36',1.5),
  p('M35 64L63 69V77L35 72Z','#d8bc78','#465033',1),
  p('M46 69L50 66L54 70L50 72Z','#3f5940','none')
 ],
 highseat:[
  p('M16 116L71 126L117 105L62 96Z','#132a2350','none'),
  p('M30 50L37 52L28 115L21 113ZM80 59L87 58L99 111L91 115ZM97 46L103 44L114 99L107 103Z','#927047','#e0c591',1.3),
  p('M31 63L91 109M84 67L27 111M88 64L109 98M101 59L93 105','none','#4f4730',4),
  p('M31 63L91 109M84 67L27 111','none','#c09a64',2),
  p('M23 51L81 65L113 47L57 34Z','#af8854','#d8bd82',2),
  p('M28 52L28 24L81 36V63ZM81 36L107 22V48L81 63Z','#86643e','#d1ad71',2),
  p('M36 33L73 41V53L36 45ZM87 39L100 32V43L87 50Z','#243b30','#d4b77a',1.8),
  p('M29 53L79 64M85 58L106 47','none','#4f5136',2),
  p('M18 25L54 7L114 22L81 41Z','#335643','#e8d39e',2.5),
  p('M54 7L114 22L81 41Z','#4a7056','#213c2f',1.5),
  p('M63 11L93 34M78 15L103 28M23 24L81 38','none','#92a080',1.3),
  p('M51 64L42 119M69 68L60 123','none','#e2bd7b',4),
  p('M49 73L67 77M47 84L65 88M45 95L63 99M43 107L61 111M42 118L60 122','none','#9b7145',4),
  p('M49 72L67 76M47 83L65 87M45 94L63 98M43 106L61 110M42 117L60 121','none','#f1d29a',1.5)
 ]};
const paths=new Map();
function svg(kind){return `<svg viewBox="0 0 128 128" class="revier-object-symbol" data-map-symbol="${kind}" aria-hidden="true">${art[kind].map(a=>`<path d="${a.d}" fill="${a.fill}" stroke="${a.stroke}" stroke-width="${a.width}" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}</svg>`;}
function draw(c,kind,x,y,size,yaw=0){const building=kind==='cabin'||kind==='highseat';c.save();c.translate(x,y);if(!building)c.rotate(kind==='quad'?-yaw:yaw);const scale=size/(building?100:116);c.scale(scale,scale);c.translate(-64,building?-110:-64);if(!paths.has(kind))paths.set(kind,art[kind].map(a=>new Path2D(a.d)));c.lineJoin='round';c.lineCap='round';art[kind].forEach((a,i)=>{const path=paths.get(kind)[i];if(a.fill!=='none'){c.fillStyle=a.fill;c.fill(path);}if(a.stroke!=='none'){c.strokeStyle=a.stroke;c.lineWidth=a.width;c.stroke(path);}});c.restore();}
function button(button,kind,label){button.innerHTML=svg(kind)+'<span>'+label+'</span>';button.classList.add('map-object-button');}
root.RevierMapSymbols={svg,draw,button};
})(typeof window==='undefined'?globalThis:window);
