/* Integration checks for one-finger driving and the recovered V4 trainer. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='/revier-spiel/';
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(base)){res.statusCode=404;res.end();return;}
 let file=path.resolve(root,pathname.slice(base.length)||'index.html');if(!file.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}
});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.RevierExpedition);console.log('PASS game loaded');
 await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.active,null,{timeout:30000});await page.waitForFunction(()=>!!navigator.serviceWorker.controller);console.log('PASS offline shell active');
 await page.evaluate(()=>{const api=window.RevierGame;window.RevierCabin.build(api.getState(),106,104);api.focus(106.5,107);api.persist();api.tick=()=>{};});
 await page.locator('#expedition-open').tap();const cdp=await context.newCDPSession(page),stick=await page.locator('#expedition-stick').boundingBox();
 const center={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1},radius=stick.width*.34,right={...center,x:center.x+radius};
 const position=await page.evaluate(()=>window.RevierExpedition.view);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});
 await page.waitForFunction(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition.yaw>2*Math.PI;},null,{timeout:60000});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const turned=await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;});assert(Math.hypot(turned.x-position.x,turned.z-position.z)<.001,'Turning on the spot must not strafe');
 const diagonal={...center,x:center.x+radius*.6,y:center.y-radius*.8};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[diagonal]});await page.waitForFunction(before=>{window.RevierExpedition.save();const p=window.RevierGame.getState().expeditionPosition;return p.yaw>before.yaw+.3&&Math.hypot(p.x-before.x,p.z-before.z)>.1;},turned,{timeout:30000});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const stopped=await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;});await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;}),stopped);
 await page.locator('#expedition-exit').tap();console.log('PASS one finger completes 360 degrees in place, drives a turning arc and stops on release');
 await page.locator('#expedition-open').tap();await page.locator('#expedition-steering').selectOption('strafe');
 const sideBefore=await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});
 await page.waitForFunction(before=>window.RevierExpedition.view.x>before.x+.25,sideBefore);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 const sideAfter=await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;});
 assert.equal(sideAfter.yaw,sideBefore.yaw);assert.equal(sideAfter.z,sideBefore.z);
 await page.locator('#expedition-exit').tap();await page.reload();await page.waitForFunction(()=>window.RevierExpedition);
 await page.evaluate(()=>{window.RevierGame.tick=()=>{};});await page.locator('#expedition-open').tap();assert.equal(await page.locator('#expedition-steering').inputValue(),'strafe');
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});
 await page.locator('#expedition-steering').selectOption('turn');
 const switched=await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;});
 await page.waitForTimeout(300);assert.deepEqual(await page.evaluate(()=>{window.RevierExpedition.save();return window.RevierGame.getState().expeditionPosition;}),switched);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  const layout=await page.evaluate(()=>{
   const mini=document.querySelector('#expedition-mini').getBoundingClientRect();
   return ['expedition-exit','expedition-steering','expedition-perspective'].map(id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();return {id,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,separate:r.right<=mini.x||r.x>=mini.right||r.bottom<=mini.y||r.y>=mini.bottom,reachable:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};});
  });
  for(const item of layout)assert(item.inside&&item.separate&&item.reachable,JSON.stringify({width,height,...item}));
 }
 await page.locator('#expedition-exit').tap();
 console.log('PASS steering and back button stay reachable in six portrait/tablet/landscape layouts');
 console.log('PASS classic sidestepping without rotation, saved selection after reload and safe switching while held');
 const openHut=async()=>{await page.evaluate(()=>window.RevierGame.focus(106.5,104.5));await page.locator('#map').scrollIntoViewIfNeeded();const r=await page.locator('#map').boundingBox();await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await page.waitForFunction(()=>document.querySelector('#cabin-dialog').open);};
 await openHut();const gameBefore=await page.evaluate(()=>JSON.stringify(window.RevierGame.getState()));await page.locator('#cabin-learn').tap();let frame=page.frameLocator('#cabin-learning-frame');await frame.locator('.brand-title').first().waitFor();
 const inventory=await frame.locator('body').evaluate(async()=>{const {SPECIES,MEDIA}=await import('./data.js');return [SPECIES.filter(s=>s.kind==='animals'&&s.taxonType!=='group').length,SPECIES.filter(s=>s.kind==='plants'&&s.taxonType!=='group').length,SPECIES.filter(s=>s.dentition).length,SPECIES.filter(s=>s.calendar).length,MEDIA.length];});assert.deepEqual(inventory,[176,98,43,176,404]);
 await frame.locator('[data-action="biology-open"][data-tab="dental"]').click();await frame.locator('#bio-species').selectOption('reh');assert.equal(await frame.locator('#bio-species option').count(),43);
 await frame.locator('[data-action="biology-practice"][data-topic="dental"][data-id="reh"]').click();await frame.locator('.tooth-input').first().waitFor();
 const dental=await frame.locator('body').evaluate(async()=>{const {SPECIES}=await import('./data.js');return SPECIES.find(s=>s.id==='reh').dentition;});
 for(const side of ['upper','lower'])for(let i=0;i<4;i++)await frame.locator('.tooth-input[data-jaw="'+side+'"][data-tooth="'+i+'"]').selectOption(String(dental[side][i]));
 await frame.locator('[data-action="dental-check"]').click();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('reviertrainer-v1')).knowledgeReviews['reh:dental'].correct),1);
 await frame.locator('a[href="#biology"]').first().click();await frame.locator('[data-action="biology-tab"][data-tab="calendar"]').click();await frame.locator('#bio-species').selectOption('reh');assert.equal(await frame.locator('#bio-species option').count(),176);assert(await frame.locator('.year-table').isVisible());
 assert.equal(await page.evaluate(()=>JSON.stringify(window.RevierGame.getState())),gameBefore,'Learning must leave the paused reserve unchanged');
 await frame.locator('a[href="#offline"]').first().click();await frame.locator('#offline-button').click();await frame.locator('#offline-state').getByText(/Lernpaket vollständig/).waitFor({timeout:60000});
 const cached=await frame.locator('body').evaluate(async()=>{const {MEDIA}=await import('./data.js'),cache=await caches.open('revier-pictures-v1');let count=0;for(const p of MEDIA)if(await cache.match(new URL(p,location.href)))count++;return count;});assert.equal(cached,404);console.log('PASS all trainer data, dental input, wild calendar and 404 offline photos');
 const download=page.waitForEvent('download');await frame.locator('[data-action="export"]').click();const saved=JSON.parse(fs.readFileSync(await (await download).path(),'utf8'));assert.equal(saved.knowledgeReviews['reh:dental'].correct,1);
 await frame.locator('#backup-file').setInputFiles({name:'old-trainer-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...saved,goal:15}))});await frame.locator('#daily-goal').selectOption('15');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('reviertrainer-v1')).goal),15);
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-learning-integrated.png')});
 await page.setViewportSize({width:390,height:844});assert(await page.locator('#cabin-learning-close').isVisible());assert(await page.locator('#cabin-learning').evaluate(d=>d.scrollWidth<=d.clientWidth));await page.locator('#cabin-learning-close').tap();assert(await page.locator('#cabin-dialog').evaluate(d=>d.open));await page.locator('#cabin-close').tap();
 await page.setViewportSize({width:1024,height:768});await page.locator('#fullscreen-toggle').tap();await page.evaluate(()=>{window.RevierGame.focus(106.5,106);window.RevierGame.tick=()=>{};});await page.locator('#expedition-open').tap();
 await page.keyboard.down('w');await page.waitForFunction(()=>document.querySelector('#cabin-dialog').open,null,{timeout:45000});await page.keyboard.up('w');await page.locator('#cabin-learn').tap();frame=page.frameLocator('#cabin-learning-frame');await frame.locator('.brand-title').first().waitFor();
 const surface=await page.locator('#cabin-learning-frame').boundingBox(),swipe=await context.newCDPSession(page),finger={x:surface.x+surface.width*.5,y:surface.y+surface.height*.5,id:77};
 await swipe.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});for(let i=1;i<=5;i++){await swipe.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...finger,y:finger.y-i*35}]});await page.waitForTimeout(30);}await swipe.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.frame({url:/jagdschein\/index/}).waitForFunction(()=>scrollY>50);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('reviertrainer-v1')).knowledgeReviews['reh:dental'].correct),1);
 await page.locator('#cabin-learning-close').tap();await page.locator('#cabin-close').tap();await page.locator('#expedition-exit').tap();await page.locator('#fullscreen-toggle').tap();
 console.log('PASS original V4 inventory, correct dental input, wild calendar, progress/export/import, 404 offline photos and map/3D/fullscreen return');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);await openHut();await page.locator('#cabin-learn').tap();frame=page.frameLocator('#cabin-learning-frame');await frame.locator('.brand-title').first().waitFor();
 await frame.locator('[data-action="biology-open"][data-tab="dental"]').click();await frame.locator('#bio-species').selectOption('reh');await frame.locator('.bio-study-heading img').evaluate(i=>i.decode());assert(await frame.locator('.bio-study-heading img').evaluate(i=>i.complete&&i.naturalWidth>0));assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('reviertrainer-v1')).knowledgeReviews['reh:dental'].correct),1);
 const regs=await page.evaluate(async()=>Promise.all((await navigator.serviceWorker.getRegistrations()).map(r=>new URL(r.scope).pathname)));assert.deepEqual(regs,[base]);assert.deepEqual(errors,[]);console.log('PASS offline reopening in the right app, original learning progress and a single shared worker');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
