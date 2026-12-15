/* Run with npm install, npx playwright install chromium, npm run test:browser. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');const version=require('../package.json').version.replace(/\.0$/,'');let release=version,broken=false;
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(!pathname.startsWith('/revier-spiel/')){res.statusCode=404;res.end();return;}
 const relative=pathname.slice('/revier-spiel/'.length)||'index.html';
 const file=path.resolve(ROOT,relative);
 if(!file.startsWith(ROOT+path.sep)){res.statusCode=403;res.end();return;}
 if(broken&&relative==='assets/expedition-model.mjs'){res.statusCode=503;res.end();return;}
 try {
  let content=fs.readFileSync(file);const ext=path.extname(file);
  if(['sw.js','index.html','assets/app-update.js'].includes(relative))content=Buffer.from(content.toString().replaceAll(version,release));
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
  res.setHeader('Content-Type',types[ext]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(content);
 } catch {res.statusCode=404;res.end();}
});
function fixture(){
 const api=window.RevierGame,s=api.getState();s.month=5;s.skyHours=12;
 for(let z=86;z<126;z++)for(let x=86;x<126;x++){
  const i=z*212+x,r=(x*17+z*13)%11;
  s.tiles[i]=r<6?'deciduous':r===6?'conifer':r===7?'flowers':'meadow';
  s.trees[i]=s.tiles[i]==='deciduous'?'eiche':s.tiles[i]==='conifer'?'fichte':null;
 }
 for(let z=96;z<116;z++)for(let x=105;x<=107;x++){const i=z*212+x;s.tiles[i]='meadow';s.trees[i]=null;}
 for(let z=110;z<119;z++)for(let x=110;x<121;x++){const i=z*212+x;s.tiles[i]='water';s.trees[i]=null;}
 window.RevierEcology.invalidate(s);window.RevierWorld.invalidate();window.RevierVisitors.invalidate(s);
 s.populations.deer=4;s.populations.boar=2;s.populations.fox=2;s.populations.hare=4;s.populations.stockente=3;
 s.tiles[105*212+106]='hedge';s.trees[105*212+106]=null;
 s.expeditionPosition={x:40.3,z:40.3,yaw:1};api.focus(106.3,106.3);
 const prepare=api.prepare;api.prepare=()=>{prepare();const deer=s.animals.find(a=>a.kind==='deer');deer.x=106.3;deer.y=102.3;};
 // Freeze ecology so raycast checks have a repeatable, stationary target.
 api.originalTick=api.tick;api.tick=()=>{};
}
(async()=>{
 let browser;
 try {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const URL=`http://127.0.0.1:${server.address().port}/revier-spiel/`;
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const errors=[];
  const newPlayer=await browser.newContext({viewport:{width:1100,height:800},serviceWorkers:'block'});
  const start=await newPlayer.newPage();start.on('pageerror',e=>errors.push(e.message));
  await start.goto(URL);await start.waitForFunction(()=>window.RevierExpedition);
  assert(await start.locator('#starter-intro').isVisible());
  await start.locator('#starter-intro-open').click();
  if(process.env.REVIER_PREVIEW_DIR)await start.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-example-selection.png')});
  await start.locator('#starter-close').click();
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().tiles.every(t=>t==='meadow')),true);
  await start.locator('#starter-empty').click();await start.reload();await start.waitForFunction(()=>window.RevierExpedition);
  assert.equal(await start.locator('#starter-intro').isVisible(),false);
  await start.locator('#starter-open').click();await start.locator('#starter-apply').click();
  await start.waitForFunction(()=>!document.querySelector('#starter-dialog').open);
  const example=await start.evaluate(()=>{const s=window.RevierGame.getState();return {developed:s.tiles.filter(t=>t!=='meadow').length,animals:s.animals.length,month:s.month,points:window.RevierRewards.totals(s).points,harvest:Object.values(s.harvest).reduce((a,b)=>a+b,0)};});
  assert.equal(example.developed,6742);assert(example.animals>5);assert.equal(example.month,8);assert.equal(example.points,0);assert.equal(example.harvest,0);
  await start.locator('#expedition-open').click();await start.waitForFunction(()=>window.RevierExpedition.active);
  assert.equal(await start.evaluate(()=>window.RevierExpedition.view.x),106.3);
  await start.locator('#expedition-exit').click();
  console.log('PASS empty start choice, safe preview, exact 15% example, real wildlife and 3D entry');
  const hutContext=await browser.newContext({viewport:{width:1100,height:800},serviceWorkers:'block'}),hut=await hutContext.newPage();hut.on('pageerror',e=>errors.push(e.message));
  await hut.goto(URL);await hut.waitForFunction(()=>window.RevierExpedition);
  await hut.evaluate(()=>{window.RevierGame.focus(106.5,104.5);});
  const mapTap=async(dx=0,dz=0)=>{await hut.locator('#map').scrollIntoViewIfNeeded();const r=await hut.locator('#map').boundingBox();await hut.mouse.click(r.x+r.width*(.5+dx/7.5),r.y+r.height*(.5+dz/7.5));};
  await hut.locator('[data-tool="cabin"]').click();await mapTap();
  assert.deepEqual(await hut.evaluate(()=>window.RevierGame.getState().cabin),{x:106,z:104});
  assert.equal(await hut.locator('[data-tool="cabin"]').isVisible(),false);assert(await hut.locator('#cabin-demolish').isVisible());
  await hut.locator('#pan').click();await mapTap();assert(await hut.locator('#cabin-dialog').evaluate(d=>d.open));assert(await hut.locator('#cabin-learn').isVisible());await hut.locator('#cabin-close').click();
  await hut.locator('[data-tool="water"]').click();await mapTap(0,1);assert.equal(await hut.evaluate(()=>window.RevierGame.getState().tiles[105*212+106]),'meadow');
  await hut.reload();await hut.waitForFunction(()=>window.RevierExpedition);assert.deepEqual(await hut.evaluate(()=>window.RevierGame.getState().cabin),{x:106,z:104});
  const hutDownload=hut.waitForEvent('download');await hut.locator('#export').click();const hutSave=JSON.parse(fs.readFileSync(await (await hutDownload).path(),'utf8'));assert.deepEqual(hutSave.cabin,{x:106,z:104});
  hut.once('dialog',d=>d.accept());await hut.locator('#cabin-demolish').click();assert(await hut.locator('[data-tool="cabin"]').isVisible());
  await hut.locator('[data-tool="cabin"]').click();await hut.evaluate(()=>window.RevierGame.focus(110.5,110.5));await mapTap();assert.deepEqual(await hut.evaluate(()=>window.RevierGame.getState().cabin),{x:110,z:110});
  await hut.locator('#import').setInputFiles({name:'hut.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(hutSave))});await hut.waitForFunction(()=>document.querySelector('#notice').textContent.includes('importiert'));
  const badHut={...hutSave,cabin:[hutSave.cabin,hutSave.cabin]};await hut.locator('#import').setInputFiles({name:'two-huts.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(badHut))});await hut.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Ungültiger'));assert.deepEqual(await hut.evaluate(()=>window.RevierGame.getState().cabin),{x:106,z:104});
  assert(await hut.locator('.brand-logo').evaluate(i=>i.complete&&i.naturalWidth>0));
  const iconSizes=await hut.evaluate(async()=>{const m=await (await fetch('manifest.webmanifest')).json();return Promise.all(m.icons.map(icon=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve([i.naturalWidth,i.naturalHeight,icon.sizes]);i.onerror=reject;i.src=icon.src;})));});assert.deepEqual(iconSizes,[[192,192,'192x192'],[512,512,'512x512'],[512,512,'512x512']]);
  await hut.evaluate(()=>{const api=window.RevierGame;api.focus(106.5,106);api.tick=()=>{};api.getState().skyHours=12;});await hut.locator('#expedition-open').click();
  if(process.env.REVIER_PREVIEW_DIR)await hut.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-cabin-3d.png')});
  await hut.keyboard.down('w');await hut.waitForFunction(()=>document.querySelector('#cabin-dialog').open,{},{timeout:45000});await hut.keyboard.up('w');
  assert(await hut.evaluate(()=>window.RevierCabin.inside(window.RevierGame.getState(),window.RevierExpedition.view)));
  await hut.locator('#cabin-close').click();await hut.waitForTimeout(500);assert.equal(await hut.locator('#cabin-dialog').evaluate(d=>d.open),false);
  await hut.keyboard.down('s');await hut.waitForFunction(()=>window.RevierExpedition.view.z>105.2,{},{timeout:30000});await hut.keyboard.up('s');
  await hut.keyboard.down('w');await hut.waitForFunction(()=>document.querySelector('#cabin-dialog').open,{},{timeout:30000});await hut.keyboard.up('w');await hut.locator('#cabin-close').click();await hut.locator('#expedition-exit').click();
  await hutContext.close();assert.deepEqual(errors,[]);console.log('PASS cabin singleton, map click, protected entrance, save/export/import, demolition/relocation, 3D automatic entry/reentry and logo icons');
  const seasonShot=async closed=>{
   await start.evaluate(closed=>{const api=window.RevierGame,s=api.getState();s.month=closed?14:8;s.skyHours=12;s.populations.deer=Math.max(1,s.populations.deer);api.render();const a=s.animals.find(a=>a.kind==='deer');a.sex='m';a.bornMonth=s.month-36;s.walkers=[];api.tick=()=>{};RevierExpedition.open();api.shoot(a.id,a.x,a.y,()=>0);},closed);
   await start.waitForFunction(()=>document.querySelector('#hunt-result').open);
   const text=await start.locator('#reward-shot').textContent();assert.match(text,closed?/−1 Wertungspunkt/:/\+1 Wertungspunkt/);
   await start.locator('#hunt-result-close').click();await start.evaluate(()=>RevierExpedition.close());
  };
  for(let n=0;n<5;n++)await seasonShot(false);
  assert.equal(await start.locator('[data-reward-kind="deer"] .reward-level').textContent(),'Bronze');
  if(process.env.REVIER_PREVIEW_DIR){await start.locator('#reward-title').scrollIntoViewIfNeeded();await start.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-medals.png')});}
  await seasonShot(true);
  assert.equal(await start.locator('[data-reward-kind="deer"] .reward-level').textContent(),'Noch keine Medaille');
  assert.equal(await start.evaluate(()=>window.RevierRewards.score(window.RevierGame.getState(),'deer')),4);
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().harvest.deer),6);
  await start.reload();await start.waitForFunction(()=>window.RevierExpedition);
  assert.match(await start.locator('[data-reward-kind="deer"] .reward-points').textContent(),/4 Punkte/);
  const exported=start.waitForEvent('download');await start.locator('#export').click();const download=await exported;
  const saved=JSON.parse(fs.readFileSync(await download.path(),'utf8'));assert.equal(saved.rewards.byKind.deer.inSeason,5);assert.equal(saved.rewards.byKind.deer.outOfSeason,1);
  const corrupt=JSON.parse(JSON.stringify(saved));corrupt.rewards.byKind.deer.inSeason=-1;
  await start.locator('#import').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(corrupt))});
  await start.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Ungültiger'));
  assert.equal(await start.evaluate(()=>window.RevierRewards.score(window.RevierGame.getState(),'deer')),4);
  await start.evaluate(()=>{const s=window.RevierGame.getState();window.RevierRewards.record(s,'deer',true);window.RevierGame.persist();window.RevierGame.render();});
  await start.locator('#import').setInputFiles({name:'valid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});
  await start.waitForFunction(()=>document.querySelector('#notice').textContent.includes('importiert'));
  assert.equal(await start.evaluate(()=>window.RevierRewards.score(window.RevierGame.getState(),'deer')),4);
  console.log('PASS shared seasonal scoring, bronze, penalty/downgrade, reload, export/import and invalid data rejection');
  await start.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.tiles[0]='flowers';window.RevierEcology.invalidate(s);api.persist();api.render();});
  await start.locator('#starter-open').click();start.once('dialog',d=>d.dismiss());await start.locator('#starter-apply').click();
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().tiles[0]),'flowers');
  await start.evaluate(()=>{window.originalStorageSet=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Full','QuotaExceededError');};});
  start.once('dialog',d=>d.accept());await start.locator('#starter-apply').click();
  assert.match(await start.locator('#starter-status').textContent(),/nicht gesichert/);
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().tiles[0]),'flowers');
  await start.evaluate(()=>{Storage.prototype.setItem=window.originalStorageSet;});
  start.once('dialog',d=>d.accept());await start.locator('#starter-apply').click();await start.waitForFunction(()=>!document.querySelector('#starter-dialog').open);
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().tiles[0]),'meadow');
  assert.equal(await start.evaluate(()=>window.RevierRewards.totals(window.RevierGame.getState()).points),0);
  start.once('dialog',d=>d.accept());await start.locator('#starter-restore').click();
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().tiles[0]),'flowers');
  assert.equal(await start.evaluate(()=>window.RevierRewards.score(window.RevierGame.getState(),'deer')),4);
  assert.equal(await start.evaluate(()=>window.RevierGame.getState().harvest.deer),6);
  await newPlayer.close();assert.deepEqual(errors,[]);
  console.log('PASS example overwrite cancellation, storage failure protection and full restore including medals');
  const nightContext=await browser.newContext({viewport:{width:1000,height:740},serviceWorkers:'block'}),nightPage=await nightContext.newPage();nightPage.on('pageerror',e=>errors.push(e.message));
  await nightPage.goto(URL);await nightPage.waitForFunction(()=>window.RevierExpedition);await nightPage.evaluate(fixture);
  await nightPage.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.month=8;s.skyHours=0;api.render();const a=s.animals.find(a=>a.kind==='deer');a.sex='m';a.bornMonth=-36;s.walkers=[];api.tick=()=>{};RevierExpedition.open();api.shoot(a.id,a.x,a.y,()=>0);});
  assert.match(await nightPage.locator('#hunt-result-title').textContent(),/Nachtjagdverbot/);assert.match(await nightPage.locator('#reward-shot').textContent(),/−1/);
  await nightPage.locator('#hunt-result-close').click();await nightPage.evaluate(()=>RevierExpedition.close());
  await nightPage.evaluate(()=>{window.RevierGame.getState().skyHours=23;});
  await nightPage.locator('#expedition-open').click();assert.match(await nightPage.locator('#expedition-date').textContent(),/01.09.2026 · 23:[0-5][0-9]/);assert.match(await nightPage.locator('#expedition-night-info').textContent(),/Gesetzliche Nachtzeit/);
  await nightPage.locator('#expedition-exit').click();await nightContext.close();assert.deepEqual(errors,[]);
  console.log('PASS actual night shot loses a point and displays night warning; hunting HUD shows date, time and night window');

  const context=await browser.newContext({viewport:{width:960,height:640},serviceWorkers:'block'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(URL);await page.waitForFunction(()=>window.RevierExpedition);await page.evaluate(fixture);
  await page.locator('#expedition-open').click();await page.waitForFunction(()=>window.RevierExpedition.active);
  await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Reh'));
  assert.equal(await page.locator('#expedition-aim').count(),0,'The redundant aim button must be absent');
  const initialView=await page.evaluate(()=>window.RevierExpedition.view);
  assert.equal(initialView.x,106.3);assert.equal(initialView.z,106.3);assert.equal(initialView.y,.75);
  // Zoom changes only the lens: the same animal remains centered at the same eye position.
  for(const zoom of [2,4,1]){
   await page.locator('#expedition-zoom').click();
   const view=await page.evaluate(()=>window.RevierExpedition.view);
   assert.equal(view.zoom,zoom);assert.equal(view.x,initialView.x);assert.equal(view.z,initialView.z);
   assert(Math.abs(Math.tan(initialView.fov*Math.PI/360)/Math.tan(view.fov*Math.PI/360)-zoom)<1e-10);
   await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Reh'));
  }
  await page.locator('#expedition-zoom').click(); // Verify the actual hit while magnified.
  console.log('PASS first-person eye position and centered 1x / 2x / 4x zoom');
  await page.locator('#expedition-observe').click();assert.match(await page.locator('#expedition-toast').textContent(),/Reh/);
  const count=await page.evaluate(()=>window.RevierGame.getState().harvest.deer);
  await page.locator('#expedition-shoot').click();await page.waitForFunction(()=>document.querySelector('#hunt-result').open);
  assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.deer),count+1);
  await page.locator('#hunt-result-close').click();await page.locator('#expedition-exit').click();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('revier-wildnis-v02')).harvest.deer),count+1);
  assert.match(await page.locator('#reward-summary').textContent(),/Gültig: [01] · Abzüge: [01]/);
  const awarded=await page.evaluate(()=>{const t=window.RevierRewards.totals(window.RevierGame.getState());return t.inSeason+t.outOfSeason;});assert.equal(awarded,1);
  console.log('PASS 3D shot above a bush updates the same seasonal score and harvest');
  await page.evaluate(()=>{
   const api=window.RevierGame,s=api.getState();s.tiles[105*212+106]='meadow';
   s.tiles[103*212+106]='hedge';s.trees[103*212+106]=null;
   window.RevierEcology.invalidate(s);api.focus(106.3,106.3);
  });
  await page.locator('#expedition-open').click();
  const bodyCount=await page.evaluate(()=>window.RevierGame.getState().harvest.deer);
  await page.locator('#expedition-shoot').click();
  assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.deer),bodyCount,'A bush covering the reticle must still block');
  assert.match(await page.locator('#expedition-toast').textContent(),/Hindernis/);
  const scene=await page.locator('.expedition-scene').boundingBox();
  await page.mouse.move(scene.width/2,scene.height/2);await page.mouse.down();
  await page.mouse.move(scene.width/2,scene.height/2-16,{steps:4});await page.mouse.up();
  await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Reh'));
  await page.locator('#expedition-shoot').click();await page.waitForFunction(()=>document.querySelector('#hunt-result').open);
  assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.deer),bodyCount+1,'The visible neck above cover must be hittable');
  await page.locator('#hunt-result-close').click();await page.locator('#expedition-exit').click();
  // Fully opaque rock hides the same target, including the edges of the reticle.
  await page.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.tiles[103*212+106]='mountain';window.RevierEcology.invalidate(s);api.focus(106.3,106.3);});
  await page.locator('#expedition-open').click();
  const rockCount=await page.evaluate(()=>window.RevierGame.getState().harvest.deer);
  await page.locator('#expedition-shoot').click();
  assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.deer),rockCount);
  assert.match(await page.locator('#expedition-toast').textContent(),/Hindernis/);
  await page.locator('#expedition-exit').click();
  await page.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.tiles[103*212+106]='meadow';window.RevierEcology.invalidate(s);api.render();});
  console.log('PASS visible neck above cover can be hit, bushes and rocks in the sight line still block');
  // Move the real 2D map, then ignore a stale saved expedition position on entry.
  await page.locator('#pan').click();
  await page.locator('#map').scrollIntoViewIfNeeded();
  const map=await page.locator('#map').boundingBox();
  await page.mouse.move(map.x+map.width*.5,map.y+map.height*.5);await page.mouse.down();
  await page.mouse.move(map.x+map.width*.7,map.y+map.height*.65,{steps:5});await page.mouse.up();
  const entry=await page.evaluate(()=>{const api=window.RevierGame;api.getState().expeditionPosition={x:12,z:12,yaw:2};return api.origin();});
  assert(Math.hypot(entry.x-106.3,entry.z-106.3)>.1);
  const landscape=await page.evaluate(()=>JSON.stringify([window.RevierGame.getState().tiles,window.RevierGame.getState().trees]));
  await page.locator('#expedition-open').click();
  const actual=await page.evaluate(()=>window.RevierExpedition.view);
  assert(Math.hypot(actual.x-entry.x,actual.z-entry.z)<1,'Entry must be in the current map area or its nearest walkable tile');
  assert.equal(await page.evaluate(()=>JSON.stringify([window.RevierGame.getState().tiles,window.RevierGame.getState().trees])),landscape);
  console.log('PASS real map pan controls entry, stale saved position ignored, same landscape preserved');
  await page.evaluate(()=>{window.RevierGame.shoot=()=>{throw Error('Blocked shot reached hunting adapter');};window.RevierVisitors.positions=()=>[{id:1,x:106.3,y:105,phase:0}];});
  await page.locator('#expedition-shoot').click();await page.waitForFunction(()=>document.querySelector('#expedition-toast').textContent.includes('Schuss gesperrt'));
  await page.locator('#expedition-exit').click();console.log('PASS pedestrian blocks the 3D shot');
  assert.deepEqual(errors,[]);await context.close();
  const touch=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,isMobile:true,deviceScaleFactor:1,serviceWorkers:'block'});
  const tablet=await touch.newPage();tablet.on('pageerror',e=>errors.push(e.message));
  await tablet.goto(URL);await tablet.waitForFunction(()=>window.RevierExpedition);await tablet.evaluate(fixture);
  await tablet.locator('#expedition-open').tap();await tablet.waitForFunction(()=>window.RevierExpedition.active);
  const walkSpeed=await tablet.evaluate(()=>window.RevierExpedition.view.speed);
  await tablet.locator('#expedition-sneak').tap();
  assert.equal(await tablet.locator('#expedition-sneak').getAttribute('aria-pressed'),'true');
  assert((await tablet.evaluate(()=>window.RevierExpedition.view.speed))<walkSpeed);
  await tablet.locator('#expedition-sneak').tap();
  const stick=await tablet.locator('#expedition-stick').boundingBox();const cdp=await touch.newCDPSession(tablet);
  const a={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1},b={x:760,y:350,id:2};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a,b]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...a,y:a.y-30},{...b,x:b.x+35}]});
  await tablet.waitForTimeout(1400);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tablet.evaluate(()=>window.RevierExpedition.save());
  const p=await tablet.evaluate(()=>window.RevierGame.getState().expeditionPosition);
  assert(Math.hypot(p.x-106.3,p.z-106.3)>.02,'Touch joystick must move the figure');assert(p.yaw>.05,'A right swipe must turn right while walking');
  // A separate left swipe must turn left, including when zoom makes movement finer.
  await tablet.locator('#expedition-zoom').tap();
  const lookStart={x:760,y:350,id:3};
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[lookStart]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...lookStart,x:lookStart.x-80}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await tablet.evaluate(()=>window.RevierExpedition.save());
  const afterLeft=await tablet.evaluate(()=>window.RevierGame.getState().expeditionPosition);
  assert(afterLeft.yaw<p.yaw,'A left swipe must turn left');
  assert(Math.abs((afterLeft.yaw-p.yaw)-(-80*.0045/2))<.001);
  p.yaw=afterLeft.yaw;
  assert.equal(await tablet.evaluate(()=>document.querySelector('#expedition').open&&document.body.style.overflow==='hidden'),true);
  await tablet.locator('#expedition-exit').tap();await tablet.reload();await tablet.waitForFunction(()=>window.RevierExpedition);
  assert.deepEqual(await tablet.evaluate(()=>JSON.parse(localStorage.getItem('revier-wildnis-v02')).expeditionPosition),p);
  const reopenedEntry=await tablet.evaluate(()=>window.RevierGame.origin());
  await tablet.locator('#expedition-open').tap();await tablet.evaluate(()=>window.RevierExpedition.save());
  assert.equal(await tablet.evaluate(()=>window.RevierGame.getState().expeditionPosition.z),reopenedEntry.z);
  await tablet.locator('#expedition-exit').tap();assert.deepEqual(errors,[]);await touch.close();
  console.log('PASS tablet right/left swipes, zoom sensitivity, stable fullscreen and map-based re-entry');
  const concurrent=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,deviceScaleFactor:1,serviceWorkers:'block'});
  const fingers=await concurrent.newPage();fingers.on('pageerror',e=>errors.push(e.message));
  await fingers.goto(URL);await fingers.waitForFunction(()=>window.RevierExpedition);await fingers.evaluate(fixture);
  await fingers.locator('#expedition-open').tap();
  await fingers.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Reh'));
  const input=await concurrent.newCDPSession(fingers),lookFinger={x:780,y:380,id:21};
  const fire=await fingers.locator('#expedition-shoot').boundingBox(),fireFinger={x:fire.x+fire.width/2,y:fire.y+fire.height/2,id:22};
  const harvested=await fingers.evaluate(()=>window.RevierGame.getState().harvest.deer);
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[lookFinger]});
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[lookFinger,fireFinger]});
  // The target must be hit before either touch is released.
  await fingers.waitForFunction(()=>document.querySelector('#hunt-result').open);
  assert.equal(await fingers.evaluate(()=>window.RevierGame.getState().harvest.deer),harvested+1);
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await fingers.locator('#hunt-result-close').tap();await fingers.waitForFunction(()=>!document.querySelector('#hunt-result').open);
  // A non-modal shot must keep the original look gesture alive and fire once.
  await fingers.evaluate(()=>{window.RevierGame.shoot=()=>window.touchShots=(window.touchShots||0)+1;});
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[lookFinger]});
  await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[lookFinger,fireFinger]});
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[fireFinger]});
  await input.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...lookFinger,x:lookFinger.x+40}]});
  await fingers.waitForFunction(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition.yaw>.1;});
  assert.equal(await fingers.evaluate(()=>window.touchShots),1);
  assert((await fingers.evaluate(()=>window.RevierGame.getState().expeditionPosition.yaw))>.1);
  await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await fingers.locator('#expedition-exit').tap();
  console.log('PASS secondary finger fires before releasing aim; non-modal shot preserves the look gesture');
  await fingers.reload();await fingers.waitForFunction(()=>window.RevierExpedition);await fingers.evaluate(fixture);
  const aware=await fingers.evaluate(()=>{
   const api=window.RevierGame,s=api.getState();const a=s.animals.find(a=>a.kind==='deer');a.x=106.3;a.y=102.3;
   const before=s.populations.deer,harvest=s.harvest.deer;
   api.originalTick(.01,{x:106.3,z:106.3,sneaking:true});const quiet=!a.flee;
   api.originalTick(.1,{x:106.3,z:106.3,sneaking:false});const fled=!!a.flee,moved=a.flee?.y<102.3;
   a.flee.x=214;api.originalTick(.01);return {quiet,fled,moved,settled:!a.flee,before,after:s.populations.deer,harvest,harvestAfter:s.harvest.deer};
  });
  assert(aware.quiet&&aware.fled&&aware.moved&&aware.settled);assert.equal(aware.before,aware.after);assert.equal(aware.harvest,aware.harvestAfter);
  await concurrent.close();assert.deepEqual(errors,[]);
  console.log('PASS real simulation: sneaking allows closer approach, walking startles, escape preserves population and harvest');
  const pwa=await browser.newContext({viewport:{width:800,height:600}}),app=await pwa.newPage();app.on('pageerror',e=>errors.push(e.message));
  await app.goto(URL);await app.waitForFunction(()=>window.RevierExpedition);
  await app.evaluate(()=>{window.RevierGame.getState().expeditionPosition={x:106.3,z:106.3,yaw:.4};window.RevierCabin.build(window.RevierGame.getState(),50,60);window.RevierGame.persist();});
  await app.evaluate(()=>navigator.serviceWorker.ready);await app.waitForFunction(()=>!!navigator.serviceWorker.controller);
  assert.equal(await app.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return new URL(r.scope).pathname;}),'/revier-spiel/');
  release='0.68.1';await app.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
  await app.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);
  await app.locator('#update-banner').waitFor({state:'visible'});assert.match(await app.locator('header .edition').textContent(),/0\.68(?!\.)/);
  await app.evaluate(()=>{window.savedUpdate=window.RevierBeforeUpdate;window.RevierBeforeUpdate=()=>false;});
  await app.locator('#update-install').click();assert.match(await app.locator('#update-message').textContent(),/konnte nicht gespeichert/);
  assert.match(await app.locator('header .edition').textContent(),/0\.68(?!\.)/);
  await app.evaluate(()=>{window.RevierBeforeUpdate=window.savedUpdate;});
  await Promise.all([app.waitForEvent('load'),app.locator('#update-install').click()]);
  await app.waitForFunction(()=>document.querySelector('header .edition').textContent.includes('0.68.1'));
  assert.equal(await app.evaluate(()=>JSON.parse(localStorage.getItem('revier-wildnis-v02')).expeditionPosition.yaw),.4);assert.deepEqual(await app.evaluate(()=>window.RevierGame.getState().cabin),{x:50,z:60});
  console.log('PASS GitHub subpath, waiting update, blocked save, explicit activation and preserved save');
  release='0.68.2';broken=true;
  await app.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
  await app.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();return !r.installing&&!r.waiting;});
  await app.reload();assert.match(await app.locator('header .edition').textContent(),/0\.68\.1/);broken=false;
  console.log('PASS incomplete release keeps the previous offline shell');
  await pwa.setOffline(true);await app.reload();await app.waitForFunction(()=>window.RevierExpedition);assert(await app.locator('.brand-logo').evaluate(i=>i.complete&&i.naturalWidth>0));assert(await app.evaluate(async()=>!!await caches.match(new URL('assets/icons/revier-icon-512.png',location.href))));await app.evaluate(()=>window.RevierCabin.open());assert(await app.locator('#cabin-dialog').evaluate(d=>d.open));await app.locator('#cabin-close').click();
  await app.locator('#expedition-open').click();await app.waitForFunction(()=>window.RevierExpedition.active);
  await app.locator('#expedition-exit').click();assert.deepEqual(errors,[]);await pwa.close();
  console.log('PASS offline load and 3D launch with no uncaught browser errors');
 } finally {await browser?.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
