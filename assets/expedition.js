import {createFrameLoop} from './frame-loop.mjs';
import * as THREE from './vendor/three.module.min.js';
import {SIZE, move, spawn, personInLine, ZOOMS, EYE_HEIGHT, changeLook, cameraRig, zoomFov, joystickDrive} from './expedition-model.mjs';

import {rockFormation,bankDetails} from './water-rocks.mjs';
import {groundDetails} from './ground-details.mjs';
import {treeForm,TREE_PROFILES} from './tree-forms.mjs';
import {treeShapes,treeMaterial} from './tree-surfaces.mjs';
import {humanForm,visitorAppearance} from './human-forms.mjs';
import {foxBoarForm} from './fox-boar.mjs';
import {hedgeForm,pheasantForm} from './shrub-pheasant.mjs';
import {startleWildlife,movementSpeed,detectionRadius} from './wildlife-awareness.mjs';

const api = window.RevierGame, fishing=window.RevierFishing;
const adventure=window.RevierAdventure,adventureUI=window.RevierAdventureUI,H=window.RevierHomestead;
const $ = id => document.getElementById(id);
const dialog = document.createElement('dialog');
dialog.id = 'expedition';
dialog.setAttribute('aria-label', 'Jagen gehen – dein Revier in 3D');
dialog.innerHTML = `
 <canvas class="expedition-scene" tabindex="0" aria-label="First-Person-Revieransicht. WASD oder Pfeiltasten zum Laufen, Ziehen zum Umsehen."></canvas>
 <div class="expedition-top">
 <button id="expedition-map-open" type="button" title="Revierkarte vergrößern" aria-label="Revierkarte vergrößern" aria-haspopup="dialog" aria-controls="expedition-map-dialog"><canvas id="expedition-mini" width="212" height="212" aria-hidden="true"></canvas><span class="expedition-map-expand" aria-hidden="true">⛶</span></button>
 <div class="expedition-status">
 <div class="expedition-top-actions"><button id="expedition-perspective" type="button">Zu Third Person</button><button id="expedition-sneak" type="button" aria-pressed="false" title="Langsamer und leiser gehen, um näher an Wild heranzukommen">Schleichen</button><button id="expedition-armory" type="button">Ausrüstung</button><button id="expedition-exit" class="expedition-back" type="button">Zurück zum Revier</button></div>
 <label class="expedition-steering" for="expedition-steering">Steuerknüppel<select id="expedition-steering"><option value="turn">Einhändig · drehen</option><option value="strafe">Klassisch · seitwärts</option></select></label>
 <div class="expedition-title"><small>REVIER / DEINE WILDNIS</small><strong id="expedition-view-title">Auf der Pirsch · First Person</strong><div id="expedition-date" aria-live="off"></div><div id="expedition-position"></div><div id="expedition-dog-status" hidden></div><div id="expedition-night-info"></div><div class="expedition-resources"><span id="expedition-wallet" data-wallet>🪙 0 Taler</span><span id="expedition-wood" data-wood>🪵 0 Holz</span><span id="expedition-fish" data-fish>🐟 0 Fische</span></div></div>
 </div>
 <div id="expedition-toast" role="status" aria-live="polite"></div>
 </div>
 <section id="fishing-panel" hidden aria-label="Angeln"><strong id="fishing-status" role="status" aria-live="polite"></strong><button id="fishing-reel" type="button" hidden>Fisch einholen · Angler antippen</button><button id="fishing-cancel" type="button">Angeln beenden</button></section><button id="fishing-angler" type="button" hidden aria-label="Angler anklicken – Fisch einholen"></button><div id="expedition-crosshair" aria-hidden="true"></div><div id="expedition-target"></div>
 <p class="expedition-help"><span id="expedition-stick-help"></span> · rechts ziehen zum Zielen · Zoom: 1× / 2× / 4×<br>WASD / Pfeile · Ziehen: Kamera · Leertaste: Spielschuss · Esc: zurück</p>
 <div class="expedition-bottom"><div id="expedition-stick" role="group" aria-label="Steuerknüppel: oben und unten laufen, links und rechts drehen"><span></span></div>
 <div class="expedition-action-area"><div class="expedition-activities" id="expedition-activities" hidden aria-label="Aktionen im Revier"><p>Aktionen · Spiel pausiert</p><button id="expedition-mount" type="button" hidden>Aufsteigen</button><button id="expedition-stable-return" type="button" hidden>Im Stall unterbringen</button><button id="expedition-tripod" type="button" hidden>Dreibein aufbauen</button><button id="expedition-grill" type="button" hidden>Fisch braten</button><p id="expedition-cook-status" hidden></p><button id="expedition-fishing" type="button" hidden>Angel auswerfen</button><button id="expedition-dogs" type="button" hidden>Hunde auswählen</button><button id="expedition-boat" type="button" hidden>Boot einsetzen</button><button id="expedition-quad" type="button" hidden>Quad abstellen</button><button id="expedition-highseat" type="button" hidden>Hochsitz besteigen</button><button id="expedition-saw" type="button" hidden>🪚 Baum sägen · +5 Holz</button><p id="expedition-saw-status" hidden></p><button id="expedition-fire" type="button" hidden>🔥 Feuer entzünden · 1 Holz</button><button id="expedition-seasons" type="button">📅 Jagdzeiten ansehen</button></div><div class="expedition-actions"><button id="expedition-observe" type="button">Ansprechen</button><button id="expedition-zoom" type="button" aria-pressed="false" title="Anvisieren: 1×, 2×, 4×"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10"/><path d="M16 1V11M16 21V31M1 16H11M21 16H31"/><circle cx="16" cy="16" r="1"/></svg><span>Zielen 1×</span></button><button id="expedition-collect" type="button" disabled>Sammeln</button><button id="expedition-shoot" type="button" aria-label="Spielschuss abgeben"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 19L10 12H25L28 15L22 18H15L11 26H5L9 18H3Z"/><path d="M26 9L29 6M28 12H32M24 7V3"/></svg><span>Schießen</span></button><button id="expedition-activities-toggle" type="button" aria-expanded="false" aria-controls="expedition-activities">⚙ Aktionen</button></div></div></div>
 <dialog id="expedition-map-dialog" aria-labelledby="expedition-map-title">
  <div class="expedition-map-head"><h2 id="expedition-map-title">Deine Revierkarte</h2><span class="expedition-map-north" aria-label="Norden ist oben">N ↑</span><button id="expedition-map-close" type="button">Schließen ×</button></div>
  <div id="expedition-map-area"><canvas id="expedition-map" role="img" aria-label="Gesamtes Revier mit deinem Standort, Blickrichtung und Jagdhütte"></canvas></div>
  <div class="expedition-map-footer"><p id="expedition-map-location"></p><div class="expedition-map-legend" aria-label="Kartenlegende"><span><i class="map-key-player"></i>Du bist hier</span><span><i class="map-key-cabin"></i>Jagdhütte</span><span><i style="background:#b88a51"></i>Boot</span><span><i style="background:#a5bd62"></i>Quad</span><span><i style="background:#617445"></i>Laubwald</span><span><i style="background:#50684a"></i>Nadelwald</span><span><i style="background:#4a98b0"></i>Wasser</span><span><i style="background:#bfa77d"></i>Wege</span><span><i style="background:#c2aa63"></i>Felder</span><span><i style="background:#8c9289"></i>Felsen</span><span><i style="background:#ddba75"></i>Hochsitz</span><span><i style="background:#e8a65a"></i>Feuerstelle</span><span>Raster: 100 m</span></div></div>
 </dialog>`;
document.body.append(dialog);
const recovery=document.createElement('section');recovery.id='expedition-recovery';recovery.hidden=true;recovery.setAttribute('role','status');recovery.innerHTML='<p id="expedition-recovery-text"></p><button id="expedition-retry" type="button">Jagd fortsetzen</button><button id="expedition-recovery-exit" type="button">Zurück zum Revier</button>';dialog.append(recovery);

const canvas = dialog.querySelector('.expedition-scene');
const mapDialog=$('expedition-map-dialog'),largeMap=$('expedition-map'),mapArea=$('expedition-map-area');
const navigationBase=document.createElement('canvas');navigationBase.width=navigationBase.height=SIZE;
const navigationContext=navigationBase.getContext('2d');
const palette = {meadow:0x8eaa64,clearing:0x869764,deciduous:0x617445,conifer:0x50684a,water:0x4a98b0,field:0xc2aa63,mountain:0x8c9289,hedge:0x6d8b50,wetland:0x7d8960,path:0xbfa77d,deadwood:0x7c825b,flowers:0x9caf69};
const boxGeometry = new THREE.BoxGeometry(1,1,1);
const shapes={...treeShapes(),box:boxGeometry,cover:boxGeometry,trunk:new THREE.CylinderGeometry(.5,.6,1,7),branch:new THREE.CylinderGeometry(.4,.5,1,6),cone:new THREE.ConeGeometry(.5,1,9),round:new THREE.SphereGeometry(.5,9,7),rock:new THREE.IcosahedronGeometry(.5,1),water:new THREE.PlaneGeometry(1,1,6,6).rotateX(-Math.PI/2)};
const rockVertices=shapes.rock.getAttribute('position'),rockColors=[];
for(let i=0;i<rockVertices.count;i++){const x=rockVertices.getX(i),y=rockVertices.getY(i),z=rockVertices.getZ(i),n=Math.sin(x*47+y*73+z*31)*.07;rockVertices.setXYZ(i,x*(1+n),y*(1+n),z*(1+n));const shade=.84+Math.sin(x*29+y*17+z*43)*.09;rockColors.push(shade,shade,shade*.97);}
shapes.rock.setAttribute('color',new THREE.Float32BufferAttribute(rockColors,3));shapes.rock.computeVertexNormals();
for(const geometry of Object.values(shapes))geometry.computeBoundingBox();
const waterTime={value:0},waterMaterials=new Map(),stoneMaterials=new Map();
function waterMaterial(color){
 if(waterMaterials.has(color))return waterMaterials.get(color);
 const m=new THREE.MeshPhongMaterial({color,specular:0x9cc9d0,shininess:85});
 m.onBeforeCompile=shader=>{
  shader.uniforms.uWaterTime=waterTime;
  shader.vertexShader='uniform float uWaterTime; varying vec2 vWaterCoord;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 waterPosition=vec4(position,1.0);
   #ifdef USE_INSTANCING
   waterPosition=instanceMatrix*waterPosition;
   #endif
   vWaterCoord=waterPosition.xz;
   transformed.y+=sin(vWaterCoord.x*4.0+vWaterCoord.y*3.0+uWaterTime*.9)*.006+cos(vWaterCoord.y*7.0-uWaterTime*.7)*.003;`);
  shader.fragmentShader='uniform float uWaterTime; varying vec2 vWaterCoord;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float ripple=pow(.5+.5*sin(vWaterCoord.x*11.0+vWaterCoord.y*8.0+sin(vWaterCoord.y*4.0+uWaterTime*.5)+uWaterTime*1.1),16.0);
   ripple*=.55+.45*sin(vWaterCoord.y*2.3+vWaterCoord.x*.7+uWaterTime*.4);
   diffuseColor.rgb*=.97+.03*sin(vWaterCoord.x*.6+vWaterCoord.y*.4);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.68,.85,.87),ripple*.18);`);
 };
 m.customProgramCacheKey=()=> 'revier-water-v1';waterMaterials.set(color,m);return m;
}
function stoneMaterial(color){if(!stoneMaterials.has(color))stoneMaterials.set(color,new THREE.MeshLambertMaterial({color,vertexColors:true,flatShading:true}));return stoneMaterials.get(color);}
const material = new THREE.MeshLambertMaterial({vertexColors:true});
const plainMaterials = new Map();
const mat = color => {if(!plainMaterials.has(color)) plainMaterials.set(color,new THREE.MeshLambertMaterial({color}));return plainMaterials.get(color);};
let renderer, scene, camera, terrain, player, sun, hemi, ray, miniature,boatModel,quadModel,findsScene,findsKey='';
let fishingVisual=null,fishingCamera=null,fishingRetryAt=0;
let cabinInside=false,companion=null,dogAgent=null,dogTime=0;const residentDogs=new Map();
let active = false, position, yaw = 0, pitch = -.08, zoomLevel = 0, aiming = false, sneaking = false;
let perspective='first',walkPhase=0;
try {if(localStorage.getItem('revier-perspective')==='third')perspective='third';}catch{}
let lastTime = 0, tick = 0, chunkOrigin = null, target = null, miniTime = 0;
let collisionCells=new Map();const collisionProbe=new THREE.Mesh(boxGeometry);
let staticHits = [], animalGroups = new Map(), personGroups = new Map();
let toastUntil = 0, sessionState, oldFocus;
let contextLost=false,watchdog=null,lastFrameAt=0,lastRenderSize='',pausedRenderAt=0;
const loop=createFrameLoop({step:animate,onError:(error,{stopped})=>{console.error('Jagdansicht:',error);clearInput();lastTime=0;chunkOrigin=null;target=null;if(stopped)showRecovery('Die Jagdansicht wurde unterbrochen. Du kannst hier fortsetzen.',true);}});
function showRecovery(text='',retry=false){recovery.hidden=!text;$('expedition-recovery-text').textContent=text;$('expedition-retry').hidden=!retry;}
function resumeView(){if(!active)return;clearInput();lastTime=0;lastFrameAt=performance.now();resize();if(!document.hidden){loop.resume('hidden');loop.kick();}}
function retryView(){if(!active||contextLost)return;clearInput();chunkOrigin=null;target=null;lastTime=0;showRecovery();loop.resume('error');resumeView();}
$('expedition-retry').onclick=retryView;$('expedition-recovery-exit').onclick=()=>close();
function startFrames(){loop.start();if(document.hidden)loop.pause('hidden');if(contextLost){loop.pause('context');showRecovery('Die Grafik wird wiederhergestellt. Dein Revier bleibt erhalten.');}lastFrameAt=performance.now();clearInterval(watchdog);watchdog=setInterval(()=>{if(active&&!document.hidden&&!contextLost&&!loop.status.pauses.length&&performance.now()-lastFrameAt>3000)resumeView();},1500);}

const keys = new Set(), joystick = {x:0,z:0,pointer:null}, look = {pointer:null,x:0,y:0};
let joystickMode='turn';
try {if(localStorage.getItem('revier-joystick-mode')==='strafe')joystickMode='strafe';}catch{}
function syncSteering() {
 const a=adventure.ensure(api.getState()),riding=a.quad.aboard,perched=a.highseat.occupied,mode=riding||perched?'turn':joystickMode,control=$('expedition-steering');control.value=mode;control.disabled=riding||perched;control.title=perched?'Auf dem Hochsitz drehst du dich auf der Stelle.':riding?'Das Quad lenkt immer nach links und rechts. Deine Laufsteuerung bleibt gespeichert.':'Steuerung zu Fuß auswählen';
 $('expedition-stick').setAttribute('aria-label',perched?'Hochsitz: links und rechts drehen, rechts ziehen zum Umsehen':riding?'Quad: oben und unten fahren, links und rechts lenken':mode==='turn'?'Steuerknüppel: oben und unten laufen, links und rechts drehen':'Steuerknüppel: oben und unten laufen, links und rechts seitwärts laufen');
 $('expedition-stick-help').textContent=perched?'Hochsitz: 360° umsehen · Absteigen über die Leiter':riding?'Quad: vor/zurück fahren · links/rechts lenken':mode==='turn'?'Steuerknüppel: laufen & 360° drehen':'Steuerknüppel: vor, zurück & seitwärts laufen';
}
syncSteering();
$('expedition-steering').addEventListener('change',()=>{
 clearInput();joystickMode=$('expedition-steering').value==='strafe'?'strafe':'turn';
 syncSteering();
 try {localStorage.setItem('revier-joystick-mode',joystickMode);}catch{}
});
const matrix = new THREE.Matrix4(), dummy = new THREE.Object3D();
const center = new THREE.Vector2();
const rigEye=new THREE.Vector3(),boom=new THREE.Vector3(),boomRight=new THREE.Vector3(),boomUp=new THREE.Vector3(),probeOrigin=new THREE.Vector3();
const cameraProbes=[[0,0],[.12,0],[-.12,0],[0,.12],[0,-.12]];
const rand = n => {const a=Math.sin(n*94.12+5.1)*47453.5;return a-Math.floor(a);};

// A model's stationary blocks are combined into one geometry to limit draw calls.
function merged(parts) {
 const positions=[], normals=[], colors=[];
 for(const [x,y,z,w,h,d,color,angle=0] of parts) {
  const g=boxGeometry.clone().toNonIndexed();
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,angle);dummy.updateMatrix();g.applyMatrix4(dummy.matrix);
  positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);
  const c=new THREE.Color(color);for(let i=0;i<g.attributes.position.count;i++)colors.push(c.r,c.g,c.b);g.dispose();
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
 return new THREE.Mesh(g,material);
}
function block(parent,x,y,z,w,h,d,color) {
 const mesh=new THREE.Mesh(boxGeometry,mat(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
}
function formMesh(parts){
 const positions=[],normals=[],colors=[];
 for(const p of parts){const g=shapes[p.shape].clone().toNonIndexed();dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.rotation.set(p.rx||0,p.ry||0,p.rz||0);dummy.updateMatrix();g.applyMatrix4(dummy.matrix);positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);const c=new THREE.Color(p.color);for(let n=0;n<g.attributes.position.count;n++)colors.push(c.r,c.g,c.b);g.dispose();}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.computeBoundingSphere();return new THREE.Mesh(g,material);
}
function human(hunter=false,id=1) {
 const outfit=hunter?window.RevierWardrobe.appearance(api.getState()):visitorAppearance(id),form=humanForm(outfit,{hunter,id}),g=new THREE.Group();
 g.add(formMesh(form.body));
 for(const name of ['legs','arms'])g.userData[name]=form[name].map(p=>{const limb=new THREE.Group();limb.position.set(p.x,p.y,p.z);limb.add(formMesh(p.parts));g.add(limb);return limb;});
 g.userData.appearanceKey=form.key;return g;
}
function syncHunterAppearance(){const key=window.RevierWardrobe.key(api.getState());if(player.userData.appearanceKey===key)return;disposeModel(player);player=human(true);scene.add(player);}
const animalColors={deer:0xab8256,hare:0xa28b68,fox:0xc07b3e,boar:0x584e42,rotwild:0x92704b,damwild:0xb4976b,dachs:0x77786e,waschbaer:0x858375,eichhornchen:0xa86433,biber:0x73543b,fischotter:0x6e5c43,stockente:0x987651,fasan:0xac6d3e,graureiher:0x9aaca9};
function animal(kind, source) {
 const g=new THREE.Group(),c=animalColors[kind]||0x948266;
 if(['biber','fischotter'].includes(kind)){const model=window.RevierHomesteadArt.form(kind);g.add(formMesh(model.parts));g.userData.legs=model.legs.map(p=>{const leg=new THREE.Group();leg.position.set(p.x,p.y,p.z);leg.add(formMesh(p.parts));g.add(leg);return leg;});g.userData.id=source.id;g.userData.kind=kind;return g;}
 if(['fasan','fox','boar'].includes(kind)){
  const model=kind==='fasan'?pheasantForm(source.sex):foxBoarForm(kind,source);g.add(formMesh(model.parts));g.userData.legs=model.legs.map(p=>{const leg=new THREE.Group();leg.position.set(p.x,p.y,p.z);leg.add(formMesh(p.parts));g.add(leg);return leg;});g.userData.id=source.id;g.userData.kind=kind;return g;
 }
 if(kind==='deer'){
  const model=window.RevierRoe.form(window.RevierRoe.look(source,api.getState()));g.add(formMesh(model.parts));g.userData.legs=model.legs.map(p=>{const leg=new THREE.Group();leg.position.set(p.x,p.y,p.z);leg.userData.strideSign=Math.sign(p.x*p.z);leg.add(formMesh(p.parts));g.add(leg);return leg;});g.scale.setScalar(model.scale);g.userData.roeKey=model.key;g.userData.id=source.id;g.userData.kind=kind;return g;
 }
 const big=['deer','damwild','rotwild'].includes(kind),bird=['stockente','graureiher'].includes(kind);
 const scale=kind==='rotwild'?1.35:kind==='damwild'?1.15:kind==='eichhornchen'?.43:kind==='hare'?.58:1;
 const parts=[],add=(...p)=>parts.push(p);let foot=.12;
 if(big) {
  foot=.22;add(0,.39,0,.21,.27,.52,c);add(0,.56,-.24,.14,.29,.15,c);add(0,.68,-.31,.15,.15,.24,c);
  add(-.085,.8,-.25,.04,.14,.08,c);add(.085,.8,-.25,.04,.14,.08,c);add(0,.38,.3,.1,.1,.1,0xe3d3b4);
  if(source.sex==='m')for(const s of [-1,1]){add(s*.075,.92,-.27,.025,.32,.025,0xd1c4a0,s*.2);add(s*.14,.96,-.27,.14,.023,.027,0xd1c4a0);if(kind!=='deer')add(s*.2,1.04,-.27,.025,.18,.025,0xd1c4a0);}
  if(kind==='damwild')for(const s of [-1,1])for(let n=0;n<3;n++)add(s*.109,.44,-.15+n*.15,.012,.035,.035,0xede0c1);
 } else if(bird) {
  foot=kind==='graureiher'?.28:.06;add(0,foot+.18,0,.22,.21,.35,c);
  add(0,foot+.35,-.18,.1,kind==='graureiher'?.34:.17,.1,kind==='stockente'&&source.sex==='m'?0x3e735b:c);
  add(0,foot+.44,-.23,.14,.12,.16,kind==='stockente'&&source.sex==='m'?0x3e735b:c);add(0,foot+.43,-.36,.06,.04,.16,0xd5b264);
  add(0,foot+.17,.22,.15,.06,.15,c);
 } else {
  add(0,.22,0,.24,.24,.43,c);add(0,.3,-.24,.18,.18,.22,c);
  if(kind==='hare'){add(-.06,.53,-.24,.055,.33,.06,c,-.15);add(.06,.53,-.24,.055,.33,.06,c,.15);add(0,.2,.25,.12,.13,.1,0xe8deca);}
  else {add(-.07,.42,-.23,.06,.12,.07,c);add(.07,.42,-.23,.06,.12,.07,c);}
  if(kind==='fox'){add(0,.22,.37,.11,.1,.4,c);add(0,.22,.59,.11,.1,.09,0xeee0bf);add(0,.27,-.38,.1,.07,.14,0xe7d9ba);}
  if(kind==='waschbaer'||kind==='dachs')add(0,.32,-.35,.2,.045,.02,0x302f2c);
  if(kind==='waschbaer'){add(0,.18,.36,.1,.1,.33,c);for(let n=0;n<3;n++)add(0,.18,.26+n*.1,.11,.11,.04,0x3d3e37);}
  if(kind==='biber')add(0,.08,.42,.18,.045,.35,0x493d30);
  if(kind==='fischotter')add(0,.15,.36,.1,.1,.36,c);
  if(kind==='eichhornchen')add(0,.4,.25,.18,.4,.15,c);
  if(kind==='boar')add(0,.27,-.37,.17,.1,.1,0x756855);
 }
 // Contrasting eyes and noses keep the tiny block figures readable.
 const eyeY=big?.71:bird?foot+.46:.33,eyeZ=big?-.41:bird?-.29:-.34;
 add(-.07,eyeY,eyeZ,.025,.025,.025,0x171f19);add(.07,eyeY,eyeZ,.025,.025,.025,0x171f19);
 const mesh=merged(parts);g.add(mesh);g.userData.legs=[];
 for(const x of [-.075,.075])for(const z of (bird?[0]:[-.15,.15]))g.userData.legs.push(block(g,x,foot/2,z,.05,foot+.05,.06,bird?0x9f8653:0x493e31));
 g.scale.setScalar(scale);g.userData.id=source.id;g.userData.kind=kind;return g;
}
function makeDog(id){
 const form=window.RevierDogArt.form(id),g=new THREE.Group();g.name='Begleithund';g.userData.pet=id;g.add(formMesh(form.parts));
 g.userData.legs=form.legs.map(p=>{const leg=new THREE.Group();leg.position.set(p.x,p.y,p.z);leg.userData.strideSign=p.sign;leg.add(formMesh(p.parts));g.add(leg);return leg;});
 for(const name of ['head','tail']){const p=form[name],joint=new THREE.Group();joint.position.set(p.x,p.y,p.z);joint.add(formMesh(p.parts));g.add(joint);g.userData[name]=joint;}
 g.userData.baseScale=form.scale;g.scale.setScalar(form.scale);return g;
}
const kennelSigns=new Map();let kidsVisual=null,kidsSeconds=0,kidsClock=0;
function textSign(text){const art=window.RevierDogArt,p=art.signLayout,g=new THREE.Group();g.name='Holzschild vor Hundehütte';g.userData.engravedName=text;const c=document.createElement('canvas');c.width=1024;c.height=320;art.paintNameBoard(c.getContext('2d'),text,c.width,c.height);const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 for(const part of art.nameSignParts()){const geometry=new THREE.BoxGeometry(part.w,part.h,part.d),wood=new THREE.MeshLambertMaterial({color:part.color});let material=wood;if(part.role==='board'){const face=new THREE.MeshLambertMaterial({map:texture});material=[wood,wood,wood,wood,face,wood];}const mesh=new THREE.Mesh(geometry,material);mesh.name=part.role==='post'?'Holzpfosten im Boden':'Geschnitztes Namensbrett';mesh.userData.role=part.role;mesh.position.set(part.x,part.y,part.z);g.add(mesh);}g.userData.nameTexture=texture;return g;}
function disposeKennelSign(sign){const materials=new Set();sign.traverse(o=>{if(o.isMesh){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});sign.userData.nameTexture.dispose();for(const m of materials)m.dispose();sign.removeFromParent();}
function syncKennelNames(){const s=api.getState(),D=window.RevierDogs,list=D.kennels(s),wanted=new Set(),p=window.RevierDogArt.signLayout;for(const [i,k]of list.entries()){const id=s.adventure.dogs.owned[i];if(k.x===null||!id)continue;const key=i+':'+k.x+','+k.z+':'+D.name(s,id);wanted.add(key);if(!kennelSigns.has(key)){const sign=textSign(D.name(s,id));sign.userData.dogName=id;sign.position.set(k.x+p.x,0,k.z+p.z);scene.add(sign);kennelSigns.set(key,sign);}}for(const [key,sign]of kennelSigns)if(!wanted.has(key)){disposeKennelSign(sign);kennelSigns.delete(key);}}
function makeGoblin(){const g=new THREE.Group();g.name='Münzkobold';g.userData.kobold=true;block(g,0,.32,0,.23,.30,.15,0x33704c);block(g,0,.56,0,.22,.21,.19,0xd4b295);block(g,-.14,.58,0,.10,.08,.08,0xd4b295);block(g,.14,.58,0,.10,.08,.08,0xd4b295);block(g,0,.54,-.14,.06,.06,.13,0xe0b291);block(g,0,.46,-.08,.18,.12,.08,0xb97838);for(const x of [-.055,.055])block(g,x,.59,-.103,.035,.035,.018,0x252b30);const hat=new THREE.Mesh(shapes.cone.clone(),mat(0x653f85));hat.position.y=.79;hat.scale.set(.32,.33,.32);g.add(hat);g.userData.legs=[-.07,.07].map(x=>block(g,x,.11,0,.075,.22,.09,0x574332));for(const x of [-.16,.16])block(g,x,.31,0,.08,.28,.08,0x33704c);block(g,.03,.35,.13,.22,.26,.12,0x8c6338);return g;}
function clearKids(){if(!kidsVisual)return;disposeModel(kidsVisual.goblin);for(const c of kidsVisual.coins)disposeModel(c);kidsVisual=null;}
function syncKids(seconds=0){const s=api.getState(),K=window.RevierKids;let k=K.state(s);if(!k.enabled){clearKids();kidsSeconds=0;return;}kidsClock+=seconds;
 if(seconds>0){kidsSeconds+=seconds;if(kidsSeconds>=1){const r=adventureUI.transaction(state=>K.advance(state,1000,position));kidsSeconds=r.ok?kidsSeconds-1:0;if(r.spawned)toast('Ein Münzkobold kommt vorbei! Laufe über seine goldenen Taler.');}}
 k=K.state(s);let v=k.visit;if(!v){clearKids();return;}if(kidsVisual?.id!==v.id){clearKids();const goblin=makeGoblin();scene.add(goblin);const coins=v.coins.map(c=>{const mesh=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.035,20),mat(0xf4c548));mesh.userData.kidsCoin=c.id;mesh.rotation.z=Math.PI/2;scene.add(mesh);return mesh;});kidsVisual={id:v.id,goblin,coins};}
 const g=kidsVisual.goblin,t=Math.min(1,v.ageMs/18000);g.visible=v.ageMs<18000;g.position.set(v.start.x+(v.end.x-v.start.x)*t,.02,v.start.z+(v.end.z-v.start.z)*t);g.rotation.y=Math.atan2(-(v.end.x-v.start.x),-(v.end.z-v.start.z));g.userData.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(kidsClock*30)*(i?-.4:.4));
 for(const c of v.coins){const mesh=kidsVisual.coins[c.id];mesh.visible=K.available(v,c);mesh.position.set(c.x,.2+Math.sin(kidsClock*3+c.id)*.025,c.z);mesh.rotation.y=kidsClock*2;if(seconds>0&&mesh.visible&&K.onFoot(s,position)&&Math.hypot(position.x-c.x,position.z-c.z)<=.4){const r=adventureUI.transaction(state=>K.claim(state,v.id,c.id,position));if(r.ok)toast('+1 Reviertaler eingesammelt!');mesh.visible=!r.ok;}}
}
function makeFishingVisual(){
 const g=new THREE.Group();g.name='Angel und Pose';
 const bob=new THREE.Group();bob.name='Angelpose';
 const body=new THREE.Mesh(shapes.round,mat(0xc4573f));body.scale.set(.09,.12,.09);bob.add(body);
 const stem=new THREE.Mesh(shapes.branch,mat(0xf1dfb5));stem.scale.set(.013,.26,.013);stem.position.y=.045;bob.add(stem);
 const tip=new THREE.Mesh(shapes.branch,mat(0xd36140));tip.scale.set(.016,.07,.016);tip.position.y=.16;bob.add(tip);g.add(bob);
 const rod=new THREE.Mesh(shapes.branch,mat(0x3c563c));rod.name='Angelrute';g.add(rod);
 const lineGeometry=new THREE.BufferGeometry();lineGeometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const line=new THREE.Line(lineGeometry,new THREE.LineBasicMaterial({color:0xe9e5c9,transparent:true,opacity:.85}));line.frustumCulled=false;g.add(line);
 const ripple=new THREE.Mesh(new THREE.TorusGeometry(.14,.004,4,24),new THREE.MeshBasicMaterial({color:0xe4edd1,transparent:true,opacity:.6}));ripple.rotation.x=-Math.PI/2;g.add(ripple);scene.add(g);return {group:g,bob,rod,line,ripple};
}
function enterFishingView(){if(fishingCamera)return;fishingCamera={perspective,pitch};perspective='third';pitch=-.40;setZoom(0);clearInput();syncPerspective();dialog.classList.add('fishing-active');}
function endFishingView(){
 if(fishingVisual)fishingVisual.group.visible=false;$('fishing-panel').hidden=true;$('fishing-angler').hidden=true;dialog.classList.remove('fishing-active');$('expedition-perspective').disabled=false;
 if(player)player.userData.arms.forEach(arm=>arm.rotation.z=0);if(fishingCamera){perspective=fishingCamera.perspective;pitch=fishingCamera.pitch;fishingCamera=null;syncPerspective();if(active)updateCamera();}
}
function beginFishing(){
 if(!active||paused())return;const r=adventureUI.transaction(s=>fishing.cast(s,position,yaw));if(!r?.ok){toast(r?.reason||'Angeln gerade nicht möglich.');return;}enterFishingView();syncFishing();toast('Hab Geduld. Wenn die Pose untergeht, tippe auf den Angler.',7000);
}
function stopFishing(){const r=adventureUI.transaction(fishing.cancel);if(!r?.ok){toast(r?.reason);return;}endFishingView();syncActions();toast('Angel eingeholt. Du kannst wieder losgehen.');}
function reelFishing(){
 if(!active||paused())return;const r=adventureUI.transaction(s=>fishing.reel(s));if(!r?.ok){toast(r?.reason||'Noch kein Biss.');return;}endFishingView();syncActions();window.RevierFishingUI.showCatch(r.id);
}
function syncFishing(){
 if(!active||!player)return;const s=api.getState(),q=fishing.state(s).session,now=Date.now();if(!q){endFishingView();return;}
 if(!fishing.onFoot(s,position)||Math.hypot(q.shore.x-position.x,q.shore.z-position.z)>.3){if(now>=fishingRetryAt){const r=adventureUI.transaction(fishing.cancel);fishingRetryAt=now+1000;if(r?.ok){endFishingView();toast('Angeln beendet: Du bist nicht mehr an deinem Uferplatz.');}}return;}
 const phase=fishing.phase(s,now);
 if(['empty','escaped'].includes(phase)){
  if(now>=fishingRetryAt){const r=adventureUI.transaction(state=>fishing.finish(state,now));fishingRetryAt=now+1000;if(r?.ok){endFishingView();syncActions();toast(phase==='empty'?'Diesmal hat kein Fisch gebissen. Du kannst erneut auswerfen.':'Der Fisch hat sich befreit. Die 20 Sekunden zum Einholen sind vorbei.',8000);}else toast(r?.reason);}
  return;
 }
 enterFishingView();if(!fishingVisual)fishingVisual=makeFishingVisual();fishingVisual.group.visible=true;
 yaw=Math.atan2(q.float.x-position.x,-(q.float.z-position.z));$('expedition-perspective').disabled=true;
 player.userData.arms.forEach((arm,i)=>{arm.rotation.x=-.85;arm.rotation.z=i?.08:-.15;});player.updateMatrixWorld(true);
 const v=fishingVisual,bite=phase==='bite',sink=bite?Math.min(1,(now-q.biteAt)/450)*.30:0;v.bob.position.set(q.float.x,.07+Math.sin(now*.003)*.008-sink,q.float.z);
 v.ripple.position.set(q.float.x,.025,q.float.z);v.ripple.scale.setScalar(1+Math.sin(now*.004)*.20);v.ripple.material.opacity=bite?.75:.4;
 const start=new THREE.Vector3(.13,.53,-.06).applyMatrix4(player.matrixWorld),tip=new THREE.Vector3(.13,1.12,-1.05).applyMatrix4(player.matrixWorld),direction=tip.clone().sub(start);v.rod.position.copy(start).add(tip).multiplyScalar(.5);v.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction.clone().normalize());v.rod.scale.set(.018,direction.length(),.018);
 const a=v.line.geometry.attributes.position;a.setXYZ(0,tip.x,tip.y,tip.z);a.setXYZ(1,q.float.x,v.bob.position.y,q.float.z);a.needsUpdate=true;
 const panel=$('fishing-panel');panel.hidden=false;panel.dataset.phase=phase;const status=bite?'Biss! Die Pose ist abgetaucht. Noch '+Math.ceil((q.biteAt+fishing.BITE_WINDOW-now)/1000)+' Sekunden: Angler antippen!':'Hab Geduld. Wenn die Pose untergeht, tippe auf den Angler.';if($('fishing-status').textContent!==status)$('fishing-status').textContent=status;$('fishing-reel').hidden=!bite;
 camera.updateMatrixWorld();const head=new THREE.Vector3(position.x,.96+groundHeight(),position.z).project(camera),feet=new THREE.Vector3(position.x,.01+groundHeight(),position.z).project(camera),width=dialog.clientWidth,height=dialog.clientHeight,h=Math.max(44,Math.abs(head.y-feet.y)*height/2),w=Math.max(44,h*.48),hit=$('fishing-angler');
 hit.hidden=!player.visible;hit.dataset.bite=String(bite);hit.style.left=((feet.x+1)*width/2-w/2)+'px';hit.style.top=((1-head.y)*height/2)+'px';hit.style.width=w+'px';hit.style.height=h+'px';
}
function syncResidents(seconds=0){
 const s=api.getState(),D=window.RevierDogs,list=D.residents(s),ids=new Set(list.map(d=>d.id));
 for(const [id,p] of residentDogs)if(!ids.has(id)){disposeModel(p.model);residentDogs.delete(id);}
 for(const {id,home} of list){let p=residentDogs.get(id);const key=home.x+','+home.z;
  if(!p||p.agent?.homeKey!==key){if(p)disposeModel(p.model);const model=makeDog(id);model.userData.role='resident';scene.add(model);p={model,agent:D.createResident(s,id)};residentDogs.set(id,p);}
  if(p.agent&&seconds>0)D.stepResident(s,p.agent,id,seconds);const f=p.agent;p.model.visible=!!f;if(!f)continue;p.model.position.set(f.x,window.RevierBridges.height(s,f.x,f.z),f.z);p.model.rotation.y=f.yaw;
  for(const leg of p.model.userData.legs)leg.rotation.x=f.moving?Math.sin(f.phase)*.48*leg.userData.strideSign:0;p.model.userData.tail.rotation.z=Math.sin(dogTime*4+id.length)*.2;
 }
}
function syncDog(seconds=0){
 dogTime+=seconds;syncResidents(seconds);syncKennelNames();
 const s=api.getState(),dog=window.RevierDogs.active(s),status=$('expedition-dog-status');
 if(!dog){if(companion)disposeModel(companion);companion=null;dogAgent=null;status.hidden=true;return;}
 if(companion?.userData.pet!==dog.id){if(companion)disposeModel(companion);companion=makeDog(dog.id);companion.userData.role="companion";scene.add(companion);dogAgent=null;}
 if(!dogAgent)dogAgent=window.RevierDogs.createFollower(s,position,yaw)|| (s.adventure.boat.aboard?{...position,yaw,phase:0,moving:false,lastPlayer:{...position},elapsed:0,cooldown:0,route:[]}:null);
 const a=adventure.ensure(s);if(dogAgent&&seconds>0)window.RevierDogs.stepFollower(s,dogAgent,position,yaw,seconds,{boat:a.boat.aboard,perched:a.highseat.occupied});
 companion.visible=!!dogAgent;status.hidden=false;status.textContent='🐕 '+window.RevierDogs.name(s,dog.id)+(a.boat.aboard?' · fährt im Boot mit':a.highseat.occupied?' · wartet am Hochsitz':' · begleitet dich');
 if(!dogAgent)return;if(a.boat.aboard){dogAgent.x=position.x-Math.sin(yaw)*.34;dogAgent.z=position.z+Math.cos(yaw)*.34;dogAgent.yaw=-yaw;dogAgent.moving=false;dogAgent.aboard=true;}else if(dogAgent.aboard){dogAgent=window.RevierDogs.createFollower(s,position,yaw)||dogAgent;dogAgent.aboard=false;}companion.position.set(dogAgent.x,a.boat.aboard?.19:window.RevierBridges.height(s,dogAgent.x,dogAgent.z),dogAgent.z);companion.rotation.y=dogAgent.yaw;companion.scale.setScalar(companion.userData.baseScale*(a.boat.aboard?.8:1));
 for(const leg of companion.userData.legs)leg.rotation.x=a.boat.aboard?(leg.position.z>0?1.2:.12):dogAgent.moving?Math.sin(dogAgent.phase)*.48*leg.userData.strideSign:0;
 companion.userData.tail.rotation.z=Math.sin(dogTime*7)*.25;companion.userData.head.rotation.y=dogAgent.moving?0:Math.sin(dogTime*.8)*.10;
}
function disposeModel(g) {g.traverse(o=>{if(o.isMesh&&!Object.values(shapes).includes(o.geometry))o.geometry.dispose();});g.removeFromParent();}
function init() {
 if(renderer)return;
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.RevierGraphics?.profile().ratio||1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;
 scene=new THREE.Scene();scene.background=new THREE.Color(0xb6c9bf);scene.fog=new THREE.Fog(0xb6c9bf,15,32);
 camera=new THREE.PerspectiveCamera(zoomFov(1),1,.025,45);ray=new THREE.Raycaster();ray.far=30;
 hemi=new THREE.HemisphereLight(0xe4efda,0x4c5a36,2.1);scene.add(hemi);sun=new THREE.DirectionalLight(0xffedc9,2.4);sun.position.set(-7,16,-9);scene.add(sun);
 terrain=new THREE.Group();scene.add(terrain);player=human(true);scene.add(player);
 findsScene=new THREE.Group();scene.add(findsScene);boatModel=makeBoat();scene.add(boatModel);boatModel.visible=false;quadModel=makeQuad();scene.add(quadModel);quadModel.visible=false;
 miniature=$('expedition-mini').getContext('2d');
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();contextLost=true;loop.pause('context');clearInput();lastTime=0;if(active){save();try{api.persist();}catch{}showRecovery('Die Grafik wird wiederhergestellt. Dein Revier bleibt erhalten.');}});
 canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;chunkOrigin=null;findsKey='';lastRenderSize='';lastTime=0;showRecovery(loop.status.pauses.includes('error')?'Die Jagdansicht wurde unterbrochen. Du kannst hier fortsetzen.':'',true);loop.resume('context');resumeView();});
 new ResizeObserver(resize).observe(dialog);
}
function resize() {
 if(!renderer||!dialog.open)return;
 const w=dialog.clientWidth,h=dialog.clientHeight;if(!w||!h)return;
 const key=w+':'+h+':'+renderer.getPixelRatio();if(key===lastRenderSize)return;lastRenderSize=key;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
}
window.addEventListener('reviergraphicschange',()=>{if(renderer){renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,window.RevierGraphics?.profile().ratio||1.5));resize();}});
function makeBoat(){
 const group=new THREE.Group(),outline=new THREE.Shape();outline.moveTo(0,.62);outline.lineTo(.25,.3);outline.lineTo(.25,-.35);outline.lineTo(.15,-.5);outline.lineTo(-.15,-.5);outline.lineTo(-.25,-.35);outline.lineTo(-.25,.3);outline.closePath();
 const hull=new THREE.Mesh(new THREE.ExtrudeGeometry(outline,{depth:.1,bevelEnabled:false}).rotateX(-Math.PI/2),mat(0x92663d));hull.position.y=.03;group.add(hull);
 block(group,-.23,.17,0,.045,.12,.8,0xc3a470);block(group,.23,.17,0,.045,.12,.8,0xc3a470);block(group,0,.17,.46,.34,.12,.04,0xc3a470);block(group,0,.18,.13,.43,.045,.12,0xd1ae73);
 for(const side of [-1,1]){const edge=block(group,side*.12,.17,-.43,.04,.12,.38,0xc3a470);edge.rotation.y=side*.58;}
 return group;
}
function makeQuad(){
 const group=new THREE.Group();group.userData.wheels=[];
 block(group,0,.20,0,.34,.12,.58,0x354637);block(group,0,.29,-.23,.43,.09,.22,0x819d4a);block(group,0,.29,.23,.43,.09,.19,0x819d4a);
 block(group,0,.33,.06,.24,.08,.29,0x28362e);block(group,0,.29,-.06,.22,.13,.14,0x9ab157);
 for(const x of [-.205,.205])for(const z of [-.23,.23]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.10,12).rotateZ(Math.PI/2),mat(0x252b28));wheel.position.set(x,.13,z);group.add(wheel);group.userData.wheels.push(wheel);const hub=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.105,8).rotateZ(Math.PI/2),mat(0x7d8981));hub.position.copy(wheel.position);group.add(hub);}
 block(group,0,.44,-.13,.30,.027,.035,0x303b33);const stem=block(group,0,.38,-.13,.025,.13,.025,0x778477);stem.rotation.x=-.25;
 for(const x of [-.15,.15])block(group,x,.30,-.345,.08,.05,.025,0xf7e5a2);
 for(const z of [-.28,.27]){block(group,0,.37,z,.36,.025,.15,0x344735);for(const x of [-.16,.16])block(group,x,.40,z,.022,.035,.15,0x344735);}
 return group;
}
function syncQuad(){const q=adventure.ensure(api.getState()).quad;quadModel.visible=q.x!==null&&Math.hypot(q.x-position.x,q.z-position.z)<35;if(quadModel.visible){quadModel.position.set(q.x,window.RevierBridges.height(api.getState(),q.x,q.z),q.z);quadModel.rotation.y=-q.yaw;for(const wheel of quadModel.userData.wheels)wheel.rotation.x=walkPhase*.3;}}
function quadAction(){if(!active||paused())return;const s=api.getState(),q=adventure.ensure(s).quad;
 const r=adventureUI.transaction(state=>q.aboard?adventure.dismountQuad(state):q.x===null?(()=>{const p=adventure.nearbyQuadParking(state,position);return p?adventure.placeQuad(state,p.x,p.z):{ok:false,reason:'Gehe auf freies Land mit Platz zum Absteigen.'};})():adventure.mountQuad(state,position));
 if(!r?.ok){toast(r?.reason||'Quadaktion nicht möglich.');return;}if(r.position&&r.yaw!==undefined){position=r.position;yaw=r.yaw;}clearInput();chunkOrigin=null;syncQuad();syncActions();updateCamera();if(adventure.ensure(s).quad.aboard)toast('Quad: Knüppel links/rechts lenkt, vor/zurück fährt. Mit „Absteigen“ hältst du an.',6000);
}
function syncFinds(){
 const list=adventure.mushrooms(api.getState()).filter(f=>Math.hypot(f.x-position.x,f.z-position.z)<24),key=list.map(f=>f.key+':'+f.id).join('|');
 if(key===findsKey)return;findsKey=key;for(const child of [...findsScene.children]){child.dispose();findsScene.remove(child);}
 const groups=new Map(),add=(shape,color,x,y,z,w,h,d)=>{const k=shape+':'+color;if(!groups.has(k))groups.set(k,{shape,color,items:[]});groups.get(k).items.push([x,y,z,w,h,d]);};
 for(const f of list){const p=adventure.fungi[f.id];
  if(p.shape==='cauliflower'){for(let n=0;n<9;n++)add('round',p.cap,f.x+Math.sin(n*2.4)*.085,.09+n%3*.022,f.z+Math.cos(n*2.4)*.085,.12,.1,.09);continue;}
  if(p.shape==='cluster'){for(let n=0;n<3;n++){const x=f.x+Math.sin(n*2.1)*.07,z=f.z+Math.cos(n*2.1)*.07;add('trunk',p.stem,x,.065,z,.025,.13,.025);add('round',p.cap,x,.15+n*.02,z,.14,.08,.14);}continue;}
  if(p.shape==='bracket'){add('trunk',0x7f6243,f.x-.08,.12,f.z,.08,.24,.08);add('round',p.cap,f.x+.02,.13,f.z,.27,.12,.22);add('round',p.stem,f.x+.02,.085,f.z,.25,.035,.2);continue;}
  add('trunk',p.stem,f.x,.065,f.z,.045,.13,.045);add('round',p.cap,f.x,p.shape==='ink'?.2:.145,f.z,p.shape==='ink'?.12:p.shape==='parasol'?.34:p.shape==='shelf'?.29:.25,p.shape==='ink'?.23:p.shape==='parasol'?.04:p.shape==='funnel'?.075:.11,.24);
  if(p.shape==='spots')for(let n=0;n<5;n++)add('round',0xf3eddf,f.x+Math.sin(n*2)*.07,.19,f.z+Math.cos(n*2)*.06,.025,.014,.025);
  if(p.ring||['spots','amanita','small'].includes(p.shape))add('trunk',p.stem,f.x,.095,f.z,.085,.014,.085);
  if(p.shape==='tooth')for(let n=0;n<7;n++)add('trunk',p.stem,f.x-.09+n*.03,.10,f.z,.008,.045,.008);
 }
 for(const {shape,color,items}of groups.values()){
  const mesh=new THREE.InstancedMesh(shapes[shape],mat(color),items.length);
  items.forEach(([x,y,z,w,h,d],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.computeBoundingSphere();findsScene.add(mesh);
 }
}
const fires=new Map(),flameMaterials=[new THREE.MeshBasicMaterial({color:0xf59a36,transparent:true,opacity:.85,depthWrite:false}),new THREE.MeshBasicMaterial({color:0xffe5a1,transparent:true,opacity:.92,depthWrite:false})],smokeMaterial=new THREE.MeshBasicMaterial({color:0x9faaa3,transparent:true,opacity:.11,depthWrite:false});
function syncFires(time=0){
 const s=api.getState(),W=window.RevierWorkshop,near=s.adventure.workshop.campfires.filter(c=>c.x!==null&&W.burning(s,c)&&Math.hypot(c.x+.5-position.x,c.z+.5-position.z)<30).sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z)).slice(0,12),ids=new Set(near.map(c=>c.id));
 for(const [id,g]of fires)if(!ids.has(id)){scene.remove(g);fires.delete(id);}
 near.forEach((c,n)=>{let g=fires.get(c.id);if(!g){g=new THREE.Group();for(let i=0;i<5;i++){const f=new THREE.Mesh(shapes.cone,flameMaterials[i%2]);f.position.set(Math.sin(i*2.7)*.09,.22,Math.cos(i*2.7)*.09);g.add(f);}for(let i=0;i<3;i++){const smoke=new THREE.Mesh(shapes.round,smokeMaterial);smoke.userData.smoke=i;g.add(smoke);}const light=new THREE.PointLight(0xffb05f,0,4,2);light.position.y=.4;g.add(light);scene.add(g);fires.set(c.id,g);}g.position.set(c.x+.5,0,c.z+.5);g.children.forEach((m,i)=>{if(i<5){const height=.28+Math.sin(time*.009+i*2+c.id)*.055;m.scale.set(i%2?.13:.22,height,.17);m.position.y=.1+height/2;m.rotation.y=time*.001+i;}else if(m.isPointLight){m.intensity=n<2?1.1+Math.sin(time*.013)*.12:0;}else{const phase=(time*.00024+i*.32+c.id*.1)%1;m.position.set(Math.sin(time*.0008+i)*phase*.14,.4+phase*.8,Math.cos(i)*phase*.1);m.scale.setScalar(.12+phase*.22);}});});
}
const mountModels=new Map();let stableModel=null,stableKey='',tripodModel=null,tripodKey='';
function syncHomestead(time=0){const s=api.getState(),h=H.state(s),b=H.footprint(s),key=h.stable.x===null?'':JSON.stringify(b);if(key!==stableKey){if(stableModel)disposeModel(stableModel);stableModel=null;stableKey=key;if(key){const parts=window.RevierHomesteadArt.stableParts(b);stableModel=new THREE.Group();stableModel.name='Reitstall und Reitplatz';stableModel.add(formMesh(parts));stableModel.position.set(b.x,0,b.z);scene.add(stableModel);}}
 for(const [id,g]of mountModels)if(!h.mounts.some(m=>m.id===id)){disposeModel(g);mountModels.delete(id);}for(const m of h.mounts){let g=mountModels.get(m.id);if(!g){const f=window.RevierHomesteadArt.form(m.type);g=new THREE.Group();g.name=H.names[m.type]+' mit Sattel';g.userData.mountId=m.id;g.add(formMesh(f.parts));g.userData.legs=f.legs.map(p=>{const leg=new THREE.Group();leg.position.set(p.x,p.y,p.z);leg.add(formMesh(p.parts));g.add(leg);return leg;});scene.add(g);mountModels.set(m.id,g);}g.visible=Math.hypot(m.x-position.x,m.z-position.z)<40;g.position.set(m.x,window.RevierBridges.height(s,m.x,m.z),m.z);g.rotation.y=-m.yaw;g.userData.legs.forEach((l,i)=>l.rotation.x=m.mode==='parked'?0:Math.sin(time*.006+i%2*Math.PI)*.3);}
 const fire=s.adventure.workshop.campfires.find(c=>c.id===h.tripod.fireId),tk=fire?fire.id+':'+!!h.cook:'';if(tk!==tripodKey){if(tripodModel)disposeModel(tripodModel);tripodModel=null;tripodKey=tk;if(fire){tripodModel=new THREE.Group();tripodModel.name='Dreibein mit Fisch';tripodModel.add(formMesh(window.RevierHomesteadArt.tripod(!!h.cook).parts));tripodModel.position.set(fire.x+.5,0,fire.z+.5);scene.add(tripodModel);}}
}
function mountAction(){const s=api.getState(),m=H.active(s),near=H.nearest(s,position);const r=adventureUI.transaction(s=>m?H.dismount(s,position,yaw):H.mount(s,near?.id,position));if(r.position)position=r.position;clearInput();syncActions();syncHomestead();updateCamera();toast(r.ok?(m?'Abgestiegen. Dein Reittier wartet hier.':'Du reitest auf deinem '+H.names[near.type]+'.'):r.reason);}
$('expedition-mount').onclick=mountAction;
$('expedition-stable-return').onclick=()=>{const r=adventureUI.transaction(s=>H.returnMount(s,position));if(r.position)position=r.position;syncActions();syncHomestead();updateCamera();toast(r.ok?'Dein Tier läuft wieder auf dem Reitplatz.':r.reason);};
$('expedition-tripod').onclick=()=>{const c=window.RevierWorkshop.nearby(api.getState(),position),r=adventureUI.transaction(s=>H.setup(s,c?.id));syncActions();syncHomestead();toast(r.ok?'Dreibein über der Feuerstelle aufgebaut.':r.reason);};
$('expedition-grill').onclick=()=>{const r=adventureUI.transaction(H.grill);syncActions();syncHomestead();toast(r.ok?'Fisch hängt über dem Feuer. Eine Spielstunde bis +50 Taler.':r.reason);};
function syncBoat(time=0){const b=adventure.ensure(api.getState()).boat;boatModel.visible=b.x!==null&&Math.hypot(b.x-position.x,b.z-position.z)<35;if(boatModel.visible){boatModel.position.set(b.x,Math.sin(time*.001)*.005,b.z);boatModel.rotation.y=-b.yaw;}}
function syncActions(){
 const s=api.getState(),a=adventure.ensure(s),fund=!a.highseat.occupied&&!a.boat.aboard&&!a.quad.aboard&&adventure.nearestMushroom(s,position),collect=$('expedition-collect'),button=$('expedition-boat');
 $('expedition-dogs').hidden=a.boat.aboard||a.highseat.occupied||!window.RevierDogs.kennels(s).some(k=>k.x!==null&&Math.hypot(k.x+.5-position.x,k.z+1-position.z)<=1.9);
 const f=fishing.state(s),fb=$('expedition-fishing');fb.hidden=!f.rod||!f.session&&!fishing.spot(s,position,yaw);fb.disabled=!!f.session;fb.textContent=f.session?'Angel ist ausgeworfen':'Angel auswerfen';
 collect.disabled=!fund;collect.title=fund?'Pilz ansehen, bestimmen und sammeln':'Gehe näher an einen Pilz. Die Arten wachsen je nach Jahreszeit und Lebensraum.';
 $('expedition-wallet').textContent='🪙 '+a.wallet.balance+' Taler';$('expedition-wood').textContent='🪵 '+a.workshop.wood.balance+' Holz';
 button.hidden=a.highseat.occupied||a.quad.aboard||!a.boat.owned||(a.boat.x!==null&&!a.boat.aboard&&(Math.hypot(a.boat.x-position.x,a.boat.z-position.z)>1.65||Math.abs(Math.floor(position.x)-Math.floor(a.boat.x))+Math.abs(Math.floor(position.z)-Math.floor(a.boat.z))!==1));
 button.textContent=a.boat.aboard?'Aussteigen':a.boat.x===null?'Boot einsetzen':'Einsteigen';
 button.disabled=a.boat.aboard?!adventure.landing(s,a.boat):a.boat.x===null?!adventure.nearbyDock(s,position):false;
 button.title=a.boat.aboard?'Aussteigen nur direkt an begehbarem Land':a.boat.x===null?'Boot auf ein Wasserfeld direkt am Ufer setzen':'Vom Ufer in dein Boot steigen';
 const q=a.quad,qb=$('expedition-quad');qb.hidden=a.highseat.occupied||a.boat.aboard||!q.owned||(q.x!==null&&!q.aboard&&Math.hypot(q.x-position.x,q.z-position.z)>1.65);qb.textContent=q.aboard?'Vom Quad absteigen':q.x===null?'Quad abstellen':'Auf Quad steigen';qb.disabled=q.aboard?!adventure.quadExit(s,q):q.x===null?!adventure.nearbyQuadParking(s,position):false;qb.title=q.aboard?'Auf freies Land neben dem Quad absteigen':'Quad für Fahrten auf begehbarem Land';
 const h=a.highseat,hb=$('expedition-highseat'),entry=window.RevierHighseat.entry(s);hb.hidden=!h.owned||h.x===null||a.boat.aboard||a.quad.aboard||(!h.occupied&&Math.hypot(position.x-entry.x,position.z-entry.z)>1.65);hb.textContent=h.occupied?'Vom Hochsitz absteigen':'Hochsitz besteigen';hb.disabled=!h.occupied&&!window.RevierHighseat.canClimb(s,position);
 const saw=$('expedition-saw'),fire=$('expedition-fire'),W=window.RevierWorkshop,c=W.nearby(s,position);saw.hidden=!a.workshop.chainsaw;saw.disabled=!target||target.treeIndex===null||Math.hypot((target.treeIndex%SIZE)+.5-position.x,Math.floor(target.treeIndex/SIZE)+.5-position.z)>2.35||!W.canCut(s,target.treeIndex).ok;saw.title=W.canCut(s,target?.treeIndex).reason||'Nahen Baum fällen · 5 Holz erhalten';const sawStatus=$('expedition-saw-status');sawStatus.hidden=!a.workshop.chainsaw;sawStatus.textContent=!W.workTime(s).ok?W.workTime(s).reason:saw.disabled?saw.title:'Sägezeit offen · 1 Baum gibt 5 Holz';
 fire.hidden=!c||a.highseat.occupied||a.boat.aboard||a.quad.aboard;fire.disabled=!c||W.burning(s,c)||a.workshop.wood.balance<1;fire.textContent=c&&W.burning(s,c)?'🔥 Feuerstelle '+c.id+' · noch '+Math.ceil(c.until-s.skyHours)+' Spielstunden':'🔥 Feuerstelle '+(c?.id||'')+' entzünden · 1 Holz';fire.title=a.workshop.wood.balance<1?'Zuerst mit der Kettensäge Holz sammeln.':'1 Holz brennt 24 Spielstunden. Kein automatischer Verbrauch.';
 const home=H.state(s),mount=H.active(s),nearMount=H.nearest(s,position),onFoot=!a.boat.aboard&&!a.quad.aboard&&!a.highseat.occupied;
 const mb=$('expedition-mount');mb.hidden=!mount&&(!nearMount||!onFoot);mb.textContent=mount?'Absteigen · Tier hier abstellen':'Aufsteigen · '+H.names[nearMount?.type];
 const rb=$('expedition-stable-return'),b=H.footprint(s);rb.hidden=!mount||!H.canReturn(s,position);
 const tb=$('expedition-tripod');tb.hidden=!home.tripod.owned||!c||!onFoot||!!mount;tb.disabled=!!home.cook;tb.textContent=home.tripod.fireId===c?.id?'Dreibein ist hier aufgebaut':'Dreibein über Feuerstelle aufbauen';
 const gb=$('expedition-grill');gb.hidden=!c||home.tripod.fireId!==c?.id||!onFoot||!!mount;gb.disabled=!c||!!home.cook||H.fish(s)<1||!W.burning(s,c);gb.textContent='Fisch braten · 1 Spielstunde · +50 Taler';
 const cs=$('expedition-cook-status');cs.hidden=!home.cook;cs.textContent=home.cook?'Fisch brät · noch '+Math.max(0,Math.ceil((home.cook.end-s.skyHours)*60))+' Spielminuten · Menü schließen, damit die Zeit weiterläuft.':'';
 $('expedition-fish').textContent='🐟 '+H.fish(s)+' Fische';
 if(mount)for(const id of ['expedition-fishing','expedition-boat','expedition-quad','expedition-highseat','expedition-saw','expedition-fire'])$(id).hidden=true;
 syncSteering();

}
function boatAction(){
 if(!active||paused())return;const s=api.getState(),b=adventure.ensure(s).boat;
 const r=adventureUI.transaction(state=>b.aboard?adventure.disembark(state):b.x===null?(()=>{const dock=adventure.nearbyDock(state,position);return dock?adventure.placeBoat(state,dock.x,dock.z):{ok:false,reason:'Gehe direkt ans Ufer.'};})():adventure.board(state,position));
 if(!r?.ok){toast(r?.reason||'Bootaktion nicht möglich.');return;}
 if(r.position&&r.yaw!==undefined){position=r.position;yaw=r.yaw;}
 clearInput();chunkOrigin=null;syncBoat();syncActions();updateCamera();
}
function rebuild() {
 const s=api.getState();chunkOrigin={x:position.x,z:position.z,month:s.month};
 for(const child of [...terrain.children]){child.dispose();terrain.remove(child);}
 staticHits=[];collisionCells=new Map();
 const groups=new Map();
 const add=(color,x,y,z,w,h,d,solid=true,shape='box',rz=0,treeIndex=null,ry=0,label='',rx=0,surface='')=>{const key=[color,solid,shape,label,surface].join(':');if(!groups.has(key))groups.set(key,{color,solid,shape,label,surface,items:[]});groups.get(key).items.push([x,y,z,w,h,d,rz,treeIndex,ry,rx]);};
 const season=[3,3,0,0,0,1,1,1,2,2,2,3][s.month%12];
 for(let z=Math.max(0,Math.floor(position.z)-23);z<Math.min(SIZE,Math.floor(position.z)+24);z++)for(let x=Math.max(0,Math.floor(position.x)-23);x<Math.min(SIZE,Math.floor(position.x)+24);x++) {
  const i=z*SIZE+x,type=s.tiles[i],r=rand(i),px=x+.5,pz=z+.5;
  let color=palette[type]||palette.meadow;
  // Keep the compacted earth visible where snow covers the surrounding ground.
  if(season===3&&type!=='water'&&type!=='conifer')color=type==='path'?0x927c62:0xc4c7af;
  add(color,px,-.12,pz,1,.22,1);
  if(s.cabin&&s.cabin.x===x&&s.cabin.z===z)continue;
  const bridge=window.RevierBridges.axis(s,x,z),bridgeParts=window.RevierBridges.parts(s,x,z);
  for(const p of bridgeParts)add(p.color,px+p.x,p.y,pz+p.z,p.w,p.h,p.d,true,'box',0,null,0,bridge?'Brücke':'Brückenrampe');
  if(type==='water'||bridge){
   const edges=[];for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]]){const nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=SIZE||nz>=SIZE||!window.RevierBridges.water(s,nx,nz))edges.push([dx,dz]);}
   add(0x397f95,px,.012,pz,1,1,1,true,'water');
   for(const [dx,dz] of edges)for(const p of bankDetails(dx,dz))add(p.color,px+p.x,p.y,pz+p.z,p.w,p.h,p.d,false,p.shape);
   continue;
  }
  if(type==='deciduous'||type==='conifer') {
   const h=(type==='conifer'?2.4:2.1)*(.9+r*.3)*window.RevierWorld.scale(s,i);
   if(window.RevierWorkshop.habitat(s,i)){add(0xeee0a1,px-.08,.95,pz-.12,.15,.13,.025,false,'box',0,i,0,'Geschützter Habitatbaum');add(0x40372c,px,.99,pz-.135,.06,.065,.028,false,'round',0,i);}
   for(const part of treeForm(s.trees[i],type,h,season,r,Math.hypot(px-position.x,pz-position.z)<10))add(part.color,px+part.x,part.y,pz+part.z,part.w,part.h,part.d,true,part.shape,part.rz,i,part.ry,'',part.rx,part.surface);
  } else if(type==='mountain') {for(const p of rockFormation(r))add(p.color,px+p.x,p.y,pz+p.z,p.w,p.h,p.d,true,'rock',0,null,p.ry);add(0x6c8051,px-.2,.69,pz+.31,.28,.045,.18,false,'round');}
  else if(type==='hedge'){
   for(const p of hedgeForm(season,r,Math.hypot(px-position.x,pz-position.z)<11,{left:x>0&&s.tiles[i-1]==='hedge',right:x<SIZE-1&&s.tiles[i+1]==='hedge',front:z>0&&s.tiles[i-SIZE]==='hedge',back:z<SIZE-1&&s.tiles[i+SIZE]==='hedge'}))add(p.color,px+p.x,p.y,pz+p.z,p.w,p.h,p.d,false,p.shape,p.rz);
   // Keep the established cover volume while foliage has a natural silhouette.
   add(0x5d7e41,px,.3,pz,.84,.6,.7,true,'cover',0,null,0,'Hecke');
  }

  if(!H.contains(s,x,z)&&(['deadwood','flowers','wetland','field'].includes(type)||(['meadow','deciduous','conifer'].includes(type)&&r>.7)))for(const p of groundDetails(type,season,r))add(p.color,px+p.x,p.y,pz+p.z,p.w,p.h,p.d,p.solid,p.shape,p.rz);
 }
 for(const kennel of window.RevierDogs.kennels(s))if(kennel.x!==null)for(const p of window.RevierDogArt.kennelParts())add(p.color,kennel.x+.5+p.x,p.y,kennel.z+.5+p.z,p.w,p.h,p.d,true,p.shape,p.rz,null,0,'Hundehütte');
 if(s.cabin)for(const p of window.RevierCabin.parts())add(p.color,s.cabin.x+.5+p.x,p.y,s.cabin.z+.5+p.z,p.w,p.h,p.d,p.solid,p.shape,p.rz,null,0,'Jagdhütte');
 if(s.adventure.highseat.x!==null)for(const p of window.RevierHighseat.parts())add(p.color,s.adventure.highseat.x+.5+p.x,p.y,s.adventure.highseat.z+.5+p.z,p.w,p.h,p.d,p.solid,p.shape,p.rz,null,0,p.roof?'Hochsitzdach':'Hochsitz',p.rx||0);
 for(const c of s.adventure.workshop.campfires)if(c.x!==null&&Math.hypot(c.x-position.x,c.z-position.z)<32)for(const p of window.RevierWorkshop.pitParts())add(p.color,c.x+.5+p.x,p.y,c.z+.5+p.z,p.w,p.h,p.d,true,p.shape,p.rz||0,null,p.ry||0,'Feuerstelle',p.rx||0);
 for(const {color,solid,shape,label,surface,items} of groups.values()) {
  const mesh=new THREE.InstancedMesh(shapes[shape],surface?treeMaterial(color,surface,shape):shape==='water'?waterMaterial(color):shape==='rock'?stoneMaterial(color):mat(color),items.length);
  if(shape==='cover')mesh.visible=false;
  mesh.userData.treeIndices=items.map(item=>item[7]);mesh.userData.surfaceLabel=label|| (shape==='water'?'Gewässer':shape==='rock'&&solid?'Felsen':'');
  items.forEach(([x,y,z,w,h,d,rz,treeIndex,ry,rx],i)=>{dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.computeBoundingSphere();terrain.add(mesh);if(solid){
   staticHits.push(mesh);
   items.forEach(([x,y,z,w,h,d,rz],index)=>{
    const transform=new THREE.Matrix4();mesh.getMatrixAt(index,transform);
    const collider={mesh,index,transform};
    const bounds=shapes[shape].boundingBox.clone().applyMatrix4(transform);
    for(let cz=Math.floor(bounds.min.z);cz<=Math.floor(bounds.max.z);cz++)for(let cx=Math.floor(bounds.min.x);cx<=Math.floor(bounds.max.x);cx++){
     const key=cx+','+cz;if(!collisionCells.has(key))collisionCells.set(key,[]);collisionCells.get(key).push(collider);
    }
   });
  }
 }
}
function syncActors() {
 const s=api.getState();
 const nearest=s.animals.filter(a=>Math.hypot((a.flee?.x??a.x)-position.x,(a.flee?.y??a.y)-position.z)<25).sort((a,b)=>Math.hypot(a.x-position.x,a.y-position.z)-Math.hypot(b.x-position.x,b.y-position.z)).slice(0,80);
 const ids=new Set(nearest.map(a=>a.id));for(const [id,g] of animalGroups)if(!ids.has(id)){disposeModel(g);animalGroups.delete(id);}
 for(const a of nearest) {
  let g=animalGroups.get(a.id);const roe=a.kind==='deer'?window.RevierRoe.look(a,s):null;
  if(g&&roe&&g.userData.roeKey!==window.RevierRoe.key(roe)){const angle=g.rotation.y;disposeModel(g);g=animal(a.kind,a);g.rotation.y=angle;animalGroups.set(a.id,g);scene.add(g);}
  if(!g){g=animal(a.kind,a);animalGroups.set(a.id,g);scene.add(g);}if(roe)g.scale.setScalar(roe.scale);
  const x=a.flee?.x??a.x,z=a.flee?.y??a.y,dx=x-g.position.x,dz=z-g.position.z;
  if(g.userData.placed&&Math.hypot(dx,dz)>.0001)g.rotation.y=Math.atan2(-dx,-dz);
  g.position.set(x,window.RevierBridges.height(s,x,z),z);g.userData.placed=true;
  const stride=Math.hypot(dx,dz)>.0001?Math.sin(performance.now()*.008+a.phase)*.24:0;
  g.userData.legs.forEach((leg,i)=>leg.rotation.x=stride*(leg.userData.strideSign??(i%2?1:-1)));
 }
 const people=window.RevierVisitors.positions(s),peopleIds=new Set(people.map(p=>p.id));
 for(const [id,g] of personGroups)if(!peopleIds.has(id)){disposeModel(g);personGroups.delete(id);}
 for(const p of people){let g=personGroups.get(p.id);if(!g){g=human(false,p.id);personGroups.set(p.id,g);scene.add(g);g.userData.person=true;}const dx=p.x-g.position.x,dz=p.y-g.position.z;if(Math.hypot(dx,dz)>.0001)g.rotation.y=Math.atan2(-dx,-dz);g.position.set(p.x,window.RevierBridges.height(s,p.x,p.y),p.y);g.userData.legs.forEach((leg,i)=>leg.rotation.x=Math.sin(p.phase*8)*(i?-.3:.3));g.userData.arms.forEach((arm,i)=>arm.rotation.x=Math.sin(p.phase*8)*(i?.22:-.22));}
}
// Traverse only the terrain cells touched by a sight ray. Detailed trees stay
// in shared instanced render meshes, without ray-testing every tree in the forest.
function terrainHit(ignoreHighseat=false,ignoreHighseatRoof=false) {
 const o=ray.ray.origin,d=ray.ray.direction,seen=new Set();let hit=null;
 let x=Math.floor(o.x),z=Math.floor(o.z),t=0;
 const sx=Math.sign(d.x),sz=Math.sign(d.z),tx=sx?Math.abs(1/d.x):Infinity,tz=sz?Math.abs(1/d.z):Infinity;
 let nextX=sx?((sx>0?x+1:x)-o.x)/d.x:Infinity,nextZ=sz?((sz>0?z+1:z)-o.z)/d.z:Infinity;
 function inspect(cx,cz){
  for(const collider of collisionCells.get(cx+','+cz)||[]){
   if(seen.has(collider)||ignoreHighseat&&collider.mesh.userData.surfaceLabel.startsWith('Hochsitz')||ignoreHighseatRoof&&collider.mesh.userData.surfaceLabel==='Hochsitzdach')continue;seen.add(collider);
   collisionProbe.geometry=collider.mesh.geometry;collisionProbe.material=collider.mesh.material;collisionProbe.matrixWorld.copy(collider.transform);
   const hits=[];collisionProbe.raycast(ray,hits);
   for(const candidate of hits)if(!hit||candidate.distance<hit.distance)hit={...candidate,object:collider.mesh,instanceId:collider.index};
  }
 }
 for(let n=0;n<128&&t<=ray.far;n++){
  inspect(x,z);if(hit&&Math.min(nextX,nextZ)>hit.distance)break;
  if(!sx&&!sz)break;
  if(Math.abs(nextX-nextZ)<1e-10){inspect(x+sx,z);inspect(x,z+sz);x+=sx;z+=sz;t=nextX;nextX+=tx;nextZ+=tz;}
  else if(nextX<nextZ){x+=sx;t=nextX;nextX+=tx;}else{z+=sz;t=nextZ;nextZ+=tz;}
 }
 return hit;
}
function pick() {
 scene.updateMatrixWorld(true);
 const objects=[...animalGroups.values(),...personGroups.values()];
 function visibleHit(x,y) {
  ray.setFromCamera(new THREE.Vector2(x,y),camera);
  const actorHit=ray.intersectObjects(objects,true)[0],coverHit=terrainHit(false,adventure.ensure(api.getState()).highseat.occupied&&perspective==='third');
  const hit=actorHit&&(!coverHit||actorHit.distance<coverHit.distance)?actorHit:coverHit;
  let g=hit?.object;while(g&&!g.userData.id&&!g.userData.person&&g.parent!==scene)g=g.parent;
  const treeIndex=hit?.object.userData.treeIndices?.[hit.instanceId];
  const tree=treeIndex!=null?window.RevierTrees.byId[api.getState().trees[treeIndex]]:null;
  return {treeIndex:treeIndex??null,treeName:tree?(tree.type==='conifer'?'Nadelbaum · ':'Laubbaum · ')+tree.name+(camera.position.distanceTo(hit.point)<8?' · '+TREE_PROFILES[tree.id].hint:''):hit?.object.userData.surfaceLabel||'',id:g?.userData.id??null,person:!!g?.userData.person,blocked:!!hit&&staticHits.includes(hit.object),point:hit?.point||ray.ray.at(24,new THREE.Vector3())};
 }
 const direct=visibleHit(center.x,center.y);
 if(direct.id||direct.person)return direct;
 // Check the visible fragments inside the small reticle, rather than a 2D
 // obstacle radius or a ray towards the animal's feet/center behind a bush.
 // Each candidate ray still stops at the first rendered obstacle or person.
 const width=canvas.clientWidth,height=canvas.clientHeight;
 // Empty scenery needs just the center ray. Only sample a reticle that could
 // overlap a nearby animal, so touch rendering stays responsive.
 const nearReticle=[...animalGroups.values()].some(g=>{
  const p=new THREE.Vector3(g.position.x,.45*g.scale.x,g.position.z).project(camera);
  if(p.z < -1 || p.z > 1)return false;
  const screenRadius=1.1*g.scale.x*height/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(.1,camera.position.distanceTo(g.position)));
  return Math.hypot(p.x*width/2,p.y*height/2)<=screenRadius+6;
 });
 if(!nearReticle)return direct;
 if(width&&height)for(const radius of [3,6])for(let n=0;n<8;n++) {
  const angle=n*Math.PI/4;
  const candidate=visibleHit(Math.cos(angle)*radius*2/width,Math.sin(angle)*radius*2/height);
  if(candidate.id)return candidate;
 }
 return direct;
}
function groundHeight(s=api.getState()){const a=adventure.ensure(s);if(H.active(s))return window.RevierBridges.height(s,position.x,position.z)+(H.active(s).type==='horse'?.88:H.active(s).type==='bear'?.68:.38);return a.highseat.occupied?window.RevierHighseat.HEIGHT:a.boat.aboard?0:window.RevierBridges.height(s,position.x,position.z);}
function highseatAction(){const h=adventure.ensure(api.getState()).highseat,r=adventureUI.transaction(s=>h.occupied?window.RevierHighseat.descend(s):window.RevierHighseat.climb(s,position));if(!r?.ok){toast(r?.reason||'Hochsitz nicht erreichbar.');return;}position=r.position;yaw=r.yaw;pitch=adventure.ensure(api.getState()).highseat.occupied?-.35:-.08;clearInput();chunkOrigin=null;syncActions();updateCamera();toast(adventure.ensure(api.getState()).highseat.occupied?'Auf dem Hochsitz. Ziehe rechts zum Umsehen und Zielen.':'Wieder sicher am Fuß der Leiter.');}
function updateCamera() {
 syncHunterAppearance();
 const vehicles=adventure.ensure(api.getState()),ground=groundHeight();
 for(const mesh of terrain.children)if(mesh.userData.surfaceLabel==='Hochsitzdach')mesh.visible=!(vehicles.highseat.occupied&&perspective==='third');
 const rig=cameraRig(position,yaw,pitch,perspective,ground),cast=fishing.state(api.getState()).session;
 if(cast&&fishingCamera){const fx=Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=Math.sin(yaw);rig.position={x:position.x-fx*2.4+rx*1.6,y:ground+2.0,z:position.z-fz*2.4+rz*1.6};rig.target={x:(position.x+cast.float.x)/2,y:ground+.25,z:(position.z+cast.float.z)/2};}
 rigEye.set(rig.eye.x,rig.eye.y,rig.eye.z);
 camera.position.set(rig.position.x,rig.position.y,rig.position.z);
 if(perspective==='third'){
  boom.subVectors(camera.position,rigEye);const length=boom.length();boom.normalize();
  boomRight.set(boom.z,0,-boom.x).normalize();boomUp.crossVectors(boomRight,boom).normalize();
  let distance=length;
  // Probe the camera's width as well as its center, keeping the near plane
  // in front of trees, rocks, the ground and cabin walls.
  ray.far=length;
  for(const [x,y] of cameraProbes){
   probeOrigin.copy(rigEye).addScaledVector(boomRight,x).addScaledVector(boomUp,y);ray.set(probeOrigin,boom);
   const hit=terrainHit(vehicles.highseat.occupied);if(hit)distance=Math.min(distance,Math.max(0,hit.distance-.16));
  }
  camera.position.copy(rigEye).addScaledVector(boom,distance);
 }
 const aboard=vehicles.boat.aboard,riding=vehicles.quad.aboard;player.position.set(position.x,ground+(riding?.28:aboard?.12:0),position.z);player.scale.y=aboard||riding?.8:1;player.rotation.y=-yaw;
 player.visible=perspective==='third'&&camera.position.distanceTo(rigEye)>.6;
 camera.lookAt(rig.target.x,rig.target.y,rig.target.z);
 const fov=zoomFov(ZOOMS[zoomLevel]);
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
 camera.updateMatrixWorld();ray.far=30;
}
function syncPerspective(){
 const current=perspective==='third'?'Third Person':'First Person',next=perspective==='third'?'First Person':'Third Person';
 $('expedition-perspective').textContent='Zu '+next;
 $('expedition-perspective').title=current+' aktiv. Zu '+next+' wechseln';
 $('expedition-perspective').setAttribute('aria-label',current+' aktiv. Zu '+next+' wechseln');
 $('expedition-view-title').textContent='Auf der Pirsch · '+current;
 canvas.setAttribute('aria-label',current+'-Revieransicht. WASD oder Pfeiltasten zum Laufen, Ziehen zum Umsehen.');
}
function switchPerspective(){
 perspective=perspective==='first'?'third':'first';syncPerspective();
 try{localStorage.setItem('revier-perspective',perspective);}catch{}
 if(camera&&position){updateCamera();target=pick();}
}
function setZoom(level) {
 zoomLevel=(level+ZOOMS.length)%ZOOMS.length;aiming=zoomLevel>0;
 const zoom=ZOOMS[zoomLevel];
 document.querySelector('#expedition-zoom span').textContent='Zielen '+zoom+'×';
 $('expedition-zoom').setAttribute('aria-pressed',String(aiming));
 $('expedition-zoom').setAttribute('aria-label','Zoom '+zoom+'-fach. Vergrößerung wechseln');
 if(camera&&position)updateCamera();
}
function closeActivities(){$('expedition-activities').hidden=true;$('expedition-activities-toggle').setAttribute('aria-expanded','false');}
function toast(text,ms=5500) {$('expedition-toast').textContent=text;toastUntil=performance.now()+ms;}
function clearInput() {for(const [el,id]of [[$('expedition-stick'),joystick.pointer],[canvas,look.pointer]])if(id!==null&&el.hasPointerCapture?.(id))try{el.releasePointerCapture(id);}catch{}keys.clear();joystick.x=joystick.z=0;joystick.pointer=null;look.pointer=null;document.querySelector('#expedition-stick span').style.transform='';}
function paused() {return contextLost||loop.status.pauses.includes('error')||!$('expedition-activities').hidden||document.hidden||document.querySelector('dialog[open]:not(#expedition)')!==null;}
function drawNavigationMap(ctx,size,large=false){
 const s=api.getState(),image=navigationContext.createImageData(SIZE,SIZE);
 for(let i=0;i<s.tiles.length;i++){const c=window.RevierBridges.axis(s,i%SIZE,Math.floor(i/SIZE))?0xbe955f:palette[s.tiles[i]]||palette.meadow;image.data.set([(c>>16)&255,(c>>8)&255,c&255,255],i*4);}
 navigationContext.putImageData(image,0,0);
 const padding=large?18:0,inner=size-padding*2,scale=inner/SIZE;
 ctx.fillStyle='#14271f';ctx.fillRect(0,0,size,size);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(navigationBase,padding,padding,inner,inner);
 if(large){
  ctx.strokeStyle='#ffffff24';ctx.lineWidth=.5;ctx.beginPath();
  for(let n=10;n<SIZE;n+=10){const point=padding+n*scale;ctx.moveTo(point,padding);ctx.lineTo(point,size-padding);ctx.moveTo(padding,point);ctx.lineTo(size-padding,point);}ctx.stroke();
 }
 if(s.cabin){
  const x=padding+(s.cabin.x+.5)*scale,z=padding+(s.cabin.z+.5)*scale;
  if(large){ctx.fillStyle='#f0ce7d';ctx.beginPath();ctx.arc(x,z,11,0,Math.PI*2);ctx.fill();window.RevierCabin.drawMap(ctx,s,x,z+5,16);}
  else{ctx.fillStyle='#e7c370';ctx.fillRect(s.cabin.x-2,s.cabin.z-2,5,5);}
 }
 for(const kennel of window.RevierDogs.kennels(s))if(kennel.x!==null){const x=padding+(kennel.x+.5)*scale,z=padding+(kennel.z+.5)*scale;if(large)window.RevierDogArt.drawKennel(ctx,x,z,18);else{ctx.fillStyle='#b78454';ctx.fillRect(x-1,z-1,3,3);}}
 const hs=adventure.ensure(s).highseat;if(hs.x!==null){const x=padding+(hs.x+.5)*scale,z=padding+(hs.z+.5)*scale;if(large)window.RevierHighseat.drawMap(ctx,s,x,z,20);else{ctx.fillStyle='#ddba75';ctx.fillRect(x-2,z-2,4,4);}}
 for(const c of adventure.ensure(s).workshop.campfires)if(c.x!==null){const x=padding+(c.x+.5)*scale,z=padding+(c.z+.5)*scale;if(large)window.RevierWorkshop.draw(ctx,s,c,x,z,19,performance.now());else{ctx.fillStyle=window.RevierWorkshop.burning(s,c)?'#f2a854':'#a9a08c';ctx.beginPath();ctx.arc(x,z,2.5,0,Math.PI*2);ctx.fill();}}
 const boat=adventure.ensure(s).boat;if(boat.x!==null){const x=padding+boat.x*scale,z=padding+boat.z*scale;if(large)window.RevierAdventureArt.boat(ctx,x,z,19,boat.yaw);else{ctx.fillStyle='#b88a51';ctx.fillRect(x-2,z-2,4,4);}}
 const quad=adventure.ensure(s).quad;if(quad.x!==null){const x=padding+quad.x*scale,z=padding+quad.z*scale;window.RevierCabinPuzzlesArt.quad(ctx,x,z,large?19:8,quad.yaw);}
 ctx.save();ctx.translate(padding+position.x*scale,padding+position.z*scale);
 if(large){ctx.fillStyle='#14271fe6';ctx.strokeStyle='#fff9';ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,14,0,Math.PI*2);ctx.fill();ctx.stroke();}
 ctx.rotate(yaw);ctx.fillStyle=large?'#7fd4ff':'#fff4c4';ctx.strokeStyle='#213e2b';ctx.lineWidth=large?2:1.5;
 const radius=large?10:6;ctx.beginPath();ctx.moveTo(0,-radius);ctx.lineTo(-radius*.67,radius*.83);ctx.lineTo(radius*.67,radius*.83);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function drawLargeMap(){
 if(!mapDialog.open||!position)return;
 const size=Math.floor(Math.min(mapArea.clientWidth,mapArea.clientHeight));if(size<80)return;
 const ratio=Math.min(window.devicePixelRatio||1,2);
 largeMap.style.width=largeMap.style.height=size+'px';largeMap.width=largeMap.height=Math.round(size*ratio);
 const ctx=largeMap.getContext('2d');ctx.setTransform(ratio,0,0,ratio,0,0);drawNavigationMap(ctx,size,true);
 const directions=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'];
 const direction=directions[(Math.round(yaw/(Math.PI/4))%8+8)%8];
 $('expedition-map-location').textContent=`Du bist hier: Feld ${Math.floor(position.x)+1} / ${Math.floor(position.z)+1} · Blick nach ${direction}`;
}
function openMap(){
 if(!active||paused())return;clearInput();mapDialog.showModal();drawLargeMap();
}
function closeMap(){if(mapDialog.open)mapDialog.close();}
mapDialog.addEventListener('cancel',event=>{event.preventDefault();closeMap();});
mapDialog.addEventListener('close',()=>{clearInput();if(active)$('expedition-map-open').focus({preventScroll:true});});
new ResizeObserver(drawLargeMap).observe(mapArea);
function mini() {
 const s=api.getState();drawNavigationMap(miniature,SIZE);
 const clock=window.RevierHuntingClock.current(s);$('expedition-date').textContent=clock.text;
 $('expedition-night-info').textContent=(clock.night?'Gesetzliche Nachtzeit':'Außerhalb der Nachtzeit')+' · '+clock.nightText;
 $('expedition-position').textContent=`Feld ${Math.floor(position.x)+1} / ${Math.floor(position.z)+1} · ${s.animals.length} Tiere im Revier`;
}
function animate(time) {
 if(!active)return;lastFrameAt=performance.now();
 const elapsed=Math.max(0,(time-(lastTime||time))/1000),dt=Math.min(.05,elapsed);lastTime=time;
 syncFishing();if(paused()){clearInput();if(time-pausedRenderAt>250){renderer.render(scene,camera);pausedRenderAt=time;}return;}
 const s=api.getState();if(s!==sessionState){close();return;}
 const riding=adventure.ensure(s).quad.aboard,mounted=H.active(s),perched=adventure.ensure(s).highseat.occupied;const drive=joystickDrive(yaw,joystick.x,joystick.z,dt,riding||perched?1:ZOOMS[zoomLevel],riding||perched?'turn':joystickMode);yaw=drive.yaw;
 const steering=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);if(riding||perched)yaw+=steering*dt*1.65;let x=riding||perched?0:drive.strafe+steering;
 let z=drive.forward+(keys.has('KeyW')||keys.has('ArrowUp')?1:0)-(keys.has('KeyS')||keys.has('ArrowDown')?1:0);
 if(fishing.state(s).session){x=0;z=0;}
 const norm=Math.max(1,Math.hypot(x,z));x/=norm;z/=norm;
 const hunter={...position,sneaking,running:!sneaking&&keys.has('ShiftLeft'),zoomed:aiming};
 const aboard=adventure.ensure(s).boat.aboard,speed=mounted?(mounted.type==='horse'?2.8:2.1):aboard?.9:movementSpeed({...hunter,vehicle:riding?'quad':null});
 const previous=position;
 const dx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*dt*speed,dz=(Math.sin(yaw)*x-Math.cos(yaw)*z)*dt*speed;
 position=perched?position:riding?adventure.moveQuad(s,position,dx,dz,yaw):aboard?adventure.moveBoat(s,position,dx,dz,yaw):move(s,position,dx,dz);if(riding)yaw=adventure.ensure(s).quad.yaw;
 H.stepMounts(s,dt,position,yaw);const travelled=Math.hypot(position.x-previous.x,position.z-previous.z);walkPhase+=travelled*12;
 player.userData.legs.forEach((leg,i)=>leg.rotation.x=mounted||aboard||riding?1.05:travelled>.00001?Math.sin(walkPhase)*(i?-.35:.35):0);
 player.userData.arms.forEach((arm,i)=>arm.rotation.x=mounted||aboard||riding?-.3:travelled>.00001?Math.sin(walkPhase)*(i?.22:-.22):0);
 const inCabin=!mounted&&window.RevierCabin.inside(s,position);if(inCabin&&!cabinInside){cabinInside=true;updateCamera();clearInput();window.RevierCabin.open();return;}cabinInside=inCabin;
 if(!chunkOrigin||chunkOrigin.month!==s.month||Math.hypot(position.x-chunkOrigin.x,position.z-chunkOrigin.z)>6)rebuild();
 tick+=dt;if(tick>=.06){const startled=api.tick(tick,{...position,sneaking,running:!sneaking&&keys.has('ShiftLeft'),vehicle:riding?'quad':null});if(startled>0)toast(riding?'Das Quad ist laut: Wild in größerem Umkreis flüchtet. Steige ab, um leise weiterzugehen.':'Wild hat dich bemerkt und flüchtet. Mit Schleichen kommst du vorsichtiger näher.');syncActors();tick=0;}
 updateCamera();syncDog(dt);syncKids(Math.min(1,elapsed));syncFishing();target=pick();
 showTarget(target,s);
 if(time>toastUntil)$('expedition-toast').textContent='';
 const light=window.RevierWorld.time(s).light;hemi.intensity=.7+light*1.4;sun.intensity=.25+light*2.15;
 const sky=new THREE.Color(0xb6c9bf).multiplyScalar(.3+.7*light);scene.background.copy(sky);scene.fog.color.copy(sky);
 waterTime.value=time*.001;syncHomestead(time);syncFires(time);syncBoat(time);syncQuad();if(time-miniTime>500){syncFinds();syncActions();mini();miniTime=time;}renderer.render(scene,camera);
}
function save() {
 if(!position||!sessionState)return;
 sessionState.expeditionPosition={x:position.x,z:position.z,yaw};
}
function close({discard=false}={}) {
 if(!active)return;if(fishing.state(api.getState()).session)adventureUI.transaction(fishing.cancel);endFishingView();active=false;closeMap();loop.stop();clearInterval(watchdog);watchdog=null;showRecovery();clearInput();if(!discard)save();
 const saved=discard||api.persist();if(dialog.open)dialog.close();document.body.style.overflow=dialog.dataset.previousOverflow||'';
 api.focus(position.x,position.z);oldFocus?.focus({preventScroll:true});
 api.notify(saved?'Zurück im Revier. Position und Spielstand gespeichert.':'Zurück im Revier. Speichern nicht möglich; bitte Spielstand exportieren.');
}
function open() {
 if(active)return;closeActivities();
 const entry=api.getState().expeditionPosition||api.origin();api.prepare();const s=api.getState(),vehicles=adventure.ensure(s),boat=vehicles.boat,quad=vehicles.quad,highseat=vehicles.highseat;position=highseat.occupied?{x:highseat.x+.5,z:highseat.z+.5}:quad.aboard?{x:quad.x,z:quad.z}:boat.aboard?{x:boat.x,z:boat.z}:H.active(s)?{x:H.active(s).x,z:H.active(s).z}:spawn(s,entry);
 if(!position){api.notify('Dein Revier besteht hier vollständig aus Wasser und Bergen. Lege zuerst eine begehbare Fläche an.');return;}
 try {init();}catch(error){api.notify('Die 3D-Ansicht benötigt WebGL 2. Die Revierkarte bleibt nutzbar.');console.error(error);return;}
 for(const g of animalGroups.values())disposeModel(g);animalGroups.clear();
 for(const g of personGroups.values())disposeModel(g);personGroups.clear();
 yaw=quad.aboard?quad.yaw:boat.aboard?boat.yaw:H.active(s)?.yaw??s.expeditionPosition?.yaw??0;pitch=highseat.occupied?-.35:-.08;walkPhase=0;player.userData.legs.forEach(leg=>leg.rotation.x=0);setZoom(0);setSneaking(false);cabinInside=window.RevierCabin.inside(s,position);
 for(const p of residentDogs.values())disposeModel(p.model);residentDogs.clear();clearKids();kidsSeconds=0;oldFocus=document.activeElement;sessionState=s;chunkOrigin=null;dogAgent=null;target=null;showTarget(null,s);lastTime=0;tick=0;clearInput();
 // Keep this modal in the native fullscreen subtree when the map is expanded.
 (document.fullscreenElement||document.webkitFullscreenElement||document.body).append(dialog);
 dialog.dataset.previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';dialog.showModal();active=true;
 try{resize();if(!contextLost){rebuild();syncActors();syncFinds();syncBoat();syncQuad();syncHomestead();syncActions();updateCamera();syncDog();syncKids();syncFishing();mini();}canvas.focus();}catch(error){console.error('Jagdstart:',error);chunkOrigin=null;}
 toast(s.animals.length?'Einstieg im aktuellen Kartenausschnitt. Erkunde dein Revier. Richte das Fadenkreuz auf ein Tier und wähle „Ansprechen“.':'Dein Revier hat noch keine Tiere. Gestalte auf der Karte Lebensräume und lasse Spielmonate vergehen.',7000);
 startFrames();
}
// The shoulder camera may see an animal that the hunter's physical sight line cannot reach.
function physicalCover(hit){
 if(perspective!=='third')return null;const origin=new THREE.Vector3(position.x,EYE_HEIGHT+groundHeight(),position.z),direction=hit.point.clone().sub(origin),distance=direction.length();if(distance<=.025)return null;
 const far=ray.far;ray.set(origin,direction.normalize());ray.far=distance-.025;const cover=terrainHit();ray.far=far;return cover;
}
function showTarget(hit,s){
 const a=hit?.id&&s.animals.find(a=>a.id===hit.id),label=$('expedition-target'),crosshair=$('expedition-crosshair');let state='scene';
 crosshair.classList.toggle('target',!!a);
 if(a){
  const rule=window.RevierHuntingClock.check(a,s),point={x:hit.point.x,z:hit.point.z},person=personInLine(window.RevierVisitors.positions(s),position,point,window.RevierVisitors.safetyRadius)||window.RevierVisitors.near(s,a.x,a.y),status=window.RevierAimStatus.status(rule,{person,covered:rule.open&&!person&&!!physicalCover(hit),ammunition:window.RevierArmory.check(s,a.kind).level});state=status.state;
  label.textContent=window.RevierEcology.byKind[a.kind].name+(a.kind==='deer'?' · '+rule.label:'')+' · '+Math.round(Math.hypot(a.x-position.x,a.y-position.z)*10)+' m · '+status.text;
 }else{label.textContent=hit?.person?'Spaziergänger · Schuss gesperrt':hit?.treeName||'';if(hit?.person)state='blocked';}
 label.dataset.huntStatus=state;crosshair.dataset.huntStatus=state;
}
function shoot() {
 if(!active||paused())return;if(fishing.state(api.getState()).session){toast('Beende zuerst das Angeln.');return;}
 updateCamera();const hit=pick(),s=api.getState(),a=s.animals.find(a=>a.id===hit.id);
 const point={x:hit.point.x,z:hit.point.z};
 if(hit.person||personInLine(window.RevierVisitors.positions(s),position,point,window.RevierVisitors.safetyRadius)){toast('Schuss gesperrt: Spaziergänger im Bereich der Schusslinie.');return;}
 if(physicalCover(hit)){toast('Hindernis vor deiner Figur. Suche eine freie Schusslinie.');return;}
 let fled=0;
 const flee=()=>{for(const animal of s.animals){if(animal.flee||Math.hypot(animal.x-point.x,animal.y-point.z)>8)continue;let dx=animal.x-position.x,dy=animal.y-position.z;const len=Math.hypot(dx,dy)||1;animal.flee={x:animal.x,y:animal.y,dx:dx/len,dy:dy/len,left:Math.max(0,position.x-18),top:Math.max(0,position.z-18),right:Math.min(SIZE,position.x+18),bottom:Math.min(SIZE,position.z+18)};fled++;}api.persist();return fled;};
 api.shoot(a?.id??null,point.x,point.z,flee);if(paused())clearInput();
 toast(a?'Spielschuss ausgewertet.':hit.blocked?'Hindernis in der Schusslinie. Ziele auf einen sichtbaren Teil des Tieres.':fled?'Fehlschuss. Tiere in der Nähe flüchten.':'Kein Tier getroffen.');syncActors();
}
function setSneaking(on) {
 sneaking=on;$('expedition-sneak').setAttribute('aria-pressed',String(on));
 $('expedition-sneak').classList.toggle('active',on);
 $('expedition-sneak').textContent=on?'Schleichen: an':'Schleichen';
}
// Secondary touch points do not reliably synthesize click on iOS. Handle each
// touch press directly, suppress its later click, and keep the look finger captured.
function bindPress(button,action,onRelease=false) {
 let suppressPointerClick=false,pointer=null;
 button.addEventListener('pointerdown',event=>{
  if(!['touch','pen'].includes(event.pointerType)){suppressPointerClick=false;return;}
  // Finish the primary finger's click before dismissing an overlay, so the
  // browser cannot send that click to a hunting button underneath it.
  if(onRelease&&event.isPrimary){suppressPointerClick=false;return;}
  event.preventDefault();event.stopPropagation();suppressPointerClick=true;
  if(onRelease){pointer=event.pointerId;button.setPointerCapture(pointer);}else action();
 });
 // Secondary fingers need an explicit release action on iOS.
 if(onRelease){
  button.addEventListener('pointerup',event=>{
   if(event.pointerId!==pointer)return;pointer=null;suppressPointerClick=true;event.preventDefault();event.stopPropagation();
   const r=button.getBoundingClientRect();if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)action();
  });
  for(const name of ['pointercancel','lostpointercapture'])button.addEventListener(name,event=>{if(event.pointerId===pointer)pointer=null;});
 }
 button.addEventListener('click',event=>{if(suppressPointerClick&&(event.detail!==0||['touch','pen'].includes(event.pointerType)||event.sourceCapabilities?.firesTouchEvents)){suppressPointerClick=false;event.preventDefault();return;}suppressPointerClick=false;action();});
}
bindPress($('expedition-open'),open);
bindPress($('expedition-exit'),close);
bindPress($('expedition-map-open'),openMap);
bindPress($('expedition-map-close'),closeMap,true);
bindPress($('expedition-perspective'),switchPerspective);
syncPerspective();
bindPress($('expedition-zoom'),()=>setZoom(zoomLevel+1));
bindPress($('expedition-sneak'),()=>setSneaking(!sneaking));
bindPress($('expedition-armory'),()=>{clearInput();$('armory-open').click();});
bindPress($('expedition-collect'),()=>{if(!active||paused()||adventure.ensure(api.getState()).boat.aboard||adventure.ensure(api.getState()).quad.aboard||adventure.ensure(api.getState()).highseat.occupied)return;const fund=adventure.nearestMushroom(api.getState(),position);if(fund){clearInput();adventureUI.start('mushroom',fund);}});
bindPress($('expedition-activities-toggle'),()=>{const show=$('expedition-activities').hidden;clearInput();syncActions();$('expedition-activities').hidden=!show;$('expedition-activities-toggle').setAttribute('aria-expanded',String(show));});
for(const [id,fn]of [['expedition-highseat',highseatAction],['expedition-boat',boatAction],['expedition-quad',quadAction]])bindPress($(id),()=>{closeActivities();if(fishing.state(api.getState()).session){toast('Beende zuerst das Angeln.');return;}fn();},true);
bindPress($('expedition-fishing'),()=>{closeActivities();beginFishing();},true);
bindPress($('fishing-cancel'),stopFishing,true);bindPress($('fishing-reel'),reelFishing,true);bindPress($('fishing-angler'),reelFishing,true);
bindPress($('expedition-dogs'),()=>{closeActivities();clearInput();window.RevierDogsUI.openShop();},true);
bindPress($('expedition-seasons'),()=>{closeActivities();clearInput();window.RevierFieldGuide.open();},true);
bindPress($('expedition-saw'),()=>{closeActivities();const r=window.RevierWorkshopUI.cut(target?.treeIndex,position);clearInput();if(r?.ok){chunkOrigin=null;target=null;toast('Baum gefällt · 🪵 +5 Holz. Dein Vorrat ist gespeichert.');}else toast(r?.reason||'Visiere einen nahen Baum an.');syncActions();},true);
bindPress($('expedition-fire'),()=>{closeActivities();const r=window.RevierWorkshopUI.light(position);clearInput();toast(r?.ok?'Lagerfeuer entzündet · 🪵 −1 Holz · brennt 24 Spielstunden.':r?.reason||'Gehe an eine Feuerstelle.');syncActions();},true);
bindPress($('expedition-observe'),()=>toast(target?.id?api.observe(target.id):target?.treeName||'Richte das Fadenkreuz auf ein Tier oder einen Baum.',8500));
bindPress($('expedition-shoot'),shoot);
dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
dialog.addEventListener('close',()=>{if(active)close();});
canvas.addEventListener('pointerdown',e=>{if(!active||look.pointer!==null||paused()||fishing.state(api.getState()).session)return;look.pointer=e.pointerId;look.x=e.clientX;look.y=e.clientY;canvas.setPointerCapture(e.pointerId);e.preventDefault();});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==look.pointer)return;({yaw,pitch}=changeLook(yaw,pitch,e.clientX-look.x,e.clientY-look.y,ZOOMS[zoomLevel]));look.x=e.clientX;look.y=e.clientY;});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(e.pointerId===look.pointer)look.pointer=null;});
canvas.addEventListener('wheel',e=>{e.preventDefault();setZoom(Math.max(0,Math.min(ZOOMS.length-1,zoomLevel-Math.sign(e.deltaY))));},{passive:false});
const stick=$('expedition-stick');
function stickMove(e) {if(e.pointerId!==joystick.pointer)return;const r=stick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.34),dz=-(e.clientY-r.top-r.height/2)/(r.height*.34),n=Math.max(1,Math.hypot(dx,dz));joystick.x=dx/n;joystick.z=dz/n;stick.firstElementChild.style.transform=`translate(${joystick.x*32}px,${-joystick.z*32}px)`;e.preventDefault();}
stick.addEventListener('pointerdown',e=>{if(paused()||joystick.pointer!==null)return;joystick.pointer=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e);});stick.addEventListener('pointermove',stickMove);
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===joystick.pointer){joystick.pointer=null;joystick.x=joystick.z=0;stick.firstElementChild.style.transform='';}});
document.addEventListener('keydown',e=>{if(!active||paused()||e.target.matches('input,select,textarea'))return;const movement=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'];if(movement.includes(e.code)){keys.add(e.code);e.preventDefault();}if(e.code==='KeyC'&&!e.repeat){e.preventDefault();setSneaking(!sneaking);}if(e.code==='Space'){e.preventDefault();if(!e.repeat&&!e.target.closest('button')){if(fishing.state(api.getState()).session)reelFishing();else shoot();}}});
document.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clearInput);
function suspendView(){if(!active)return;loop.pause('hidden');clearInput();lastTime=0;save();try{api.persist();}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendView();else resumeView();});window.addEventListener('pagehide',suspendView);window.addEventListener('pageshow',resumeView);window.addEventListener('focus',resumeView);

window.RevierExpedition={open,close,save,get active(){return active;},get health(){return {...loop.status,contextLost,paused:active&&paused(),geometries:renderer?.info.memory.geometries};},get view(){return camera&&{x:camera.position.x,y:camera.position.y,z:camera.position.z,fov:camera.fov,zoom:ZOOMS[zoomLevel],sneaking,perspective,avatarVisible:player.visible,appearance:player.userData.appearanceKey,dog:companion?.visible?{x:companion.position.x,y:companion.position.y,z:companion.position.z,yaw:companion.rotation.y,scale:companion.scale.x}:null,mount:H.active(api.getState())?.id??null,perched:adventure.ensure(api.getState()).highseat.occupied,hunter:{x:position.x,y:EYE_HEIGHT+groundHeight(),z:position.z,yaw,pitch},speed:adventure.ensure(api.getState()).highseat.occupied?0:adventure.ensure(api.getState()).boat.aboard?.9:movementSpeed({sneaking,zoomed:aiming,running:keys.has('ShiftLeft'),vehicle:adventure.ensure(api.getState()).quad.aboard?'quad':null})};}};

window.RevierWildlifeAwareness={startleWildlife,detectionRadius};
