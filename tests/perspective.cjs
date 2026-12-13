/* Camera switching, physical cover, touch controls and PWA regression checks. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='/revier-spiel/';
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(base)){res.statusCode=404;res.end();return;}
 let file=path.resolve(root,pathname.slice(base.length)||'index.html');if(!file.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}
});
function animalFixture(kind){
 const api=window.RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);s.cabin=null;s.month=8;s.skyHours=12;s.walkers=[];
 for(let z=86;z<126;z++)for(let x=86;x<126;x++)if(x<105||x>108||z<100||z>110){const i=z*212+x;s.tiles[i]='deciduous';s.trees[i]='eiche';}
 for(const key of Object.keys(s.populations))s.populations[key]=key===kind?1:0;
 window.RevierEcology.invalidate(s);api.focus(106.3,106.3);api.tick=()=>{};
 api.basePrepare||=api.prepare;api.prepare=()=>{api.basePrepare();const a=s.animals.find(a=>a.kind===kind);a.x=106.3;a.y=102.3;a.sex='m';a.bornMonth=s.month-36;};
}
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.RevierExpedition);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(()=>{window.RevierGame.tick=()=>{};window.RevierGame.focus(106.3,106.3);});await page.locator('#expedition-open').tap();
 const view=()=>page.evaluate(()=>window.RevierExpedition.view),first=await view();assert.equal(first.perspective,'first');assert.equal(first.avatarVisible,false);assert.equal(first.x,first.hunter.x);assert.equal(first.y,.75);
 await page.locator('#expedition-zoom').tap();const zoomed=await view();await page.locator('#expedition-perspective').tap();const third=await view();
 assert.equal(third.perspective,'third');assert.equal(third.avatarVisible,true);assert.deepEqual(third.hunter,first.hunter);assert.equal(third.zoom,2);assert.equal(third.fov,zoomed.fov);assert(Math.hypot(third.x-third.hunter.x,third.z-third.hunter.z)>2);
 await page.locator('#expedition-zoom').tap();assert.equal((await view()).zoom,4);await page.locator('#expedition-zoom').tap();assert.equal((await view()).zoom,1);
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-third-person.png')});
 for(let n=0;n<6;n++){await page.locator('#expedition-perspective').tap();const v=await view();assert.equal(v.perspective,n%2?'third':'first');assert.equal(v.avatarVisible,n%2===1);assert.deepEqual(v.hunter,first.hunter);}
 console.log('PASS repeated first/third switching keeps position, aim and zoom; visible hunter in third person');
 const cdp=await context.newCDPSession(page),stick=await page.locator('#expedition-stick').boundingBox(),center={x:stick.x+stick.width/2,y:stick.y+stick.height/2,id:1},right={...center,x:center.x+stick.width*.34};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});await page.waitForFunction(()=>window.RevierExpedition.view.hunter.yaw>.2);
 const button=await page.locator('#expedition-perspective').boundingBox(),other={x:button.x+button.width/2,y:button.y+button.height/2,id:2};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right,other]});assert.equal((await view()).perspective,'first');await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[other]});
 await page.waitForFunction(()=>window.RevierExpedition.view.hunter.yaw>.4);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.locator('#expedition-perspective').tap();assert.equal((await view()).perspective,'third');
 await page.locator('#expedition-steering').selectOption('strafe');const beforeSide=(await view()).hunter;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});await page.waitForFunction(p=>{const h=window.RevierExpedition.view.hunter;return Math.hypot(h.x-p.x,h.z-p.z)>.1;},beforeSide);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});assert.equal((await view()).hunter.yaw,beforeSide.yaw);
 console.log('PASS third person supports one-finger turning and sidestepping; second finger switches view while moving');
 const zoomButton=await page.locator('#expedition-zoom').boundingBox(),zoomFinger={x:zoomButton.x+zoomButton.width/2,y:zoomButton.y+zoomButton.height/2,id:2};
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right]});
 for(const expected of [2,4,1]){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[right,zoomFinger]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[zoomFinger]});await page.waitForFunction(expected=>RevierExpedition.view.zoom===expected,expected);}
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 console.log('PASS nearby zoom cycles 1/2/4/1 with a second finger while holding the joystick');
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});
  const layout=await page.evaluate(()=>{
   const mini=document.querySelector('#expedition-mini').getBoundingClientRect();return ['expedition-perspective','expedition-exit','expedition-steering','expedition-zoom','expedition-shoot'].map(id=>{const el=document.getElementById(id),r=el.getBoundingClientRect();return {id,inside:r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,separate:r.right<=mini.x||r.x>=mini.right||r.bottom<=mini.y||r.y>=mini.bottom,reachable:el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};});
  });for(const item of layout)assert(item.inside&&item.separate&&item.reachable,JSON.stringify({width,height,...item}));
  for(const visible of [[],['boat'],['quad'],['boat','quad']]){
   const placement=await page.evaluate(visible=>{for(const vehicle of ['boat','quad'])document.getElementById('expedition-'+vehicle).hidden=!visible.includes(vehicle);const zoom=document.getElementById('expedition-zoom').getBoundingClientRect(),shoot=document.getElementById('expedition-shoot').getBoundingClientRect();return {gap:shoot.top-zoom.bottom,aligned:Math.abs(zoom.x-shoot.x)<1,reachable:[zoom,shoot].every(r=>document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')?.id=== (r===zoom?'expedition-zoom':'expedition-shoot'))};},visible);
   assert(placement.aligned&&placement.gap>=0&&placement.gap<=8&&placement.reachable,JSON.stringify({width,height,visible,...placement}));
  }
  await page.evaluate(()=>{for(const vehicle of ['boat','quad'])document.getElementById('expedition-'+vehicle).hidden=true;});
 }
 await page.locator('#expedition-exit').tap();await page.reload();await page.waitForFunction(()=>window.RevierExpedition);await page.evaluate(()=>{window.RevierGame.tick=()=>{};window.RevierGame.focus(106.3,106.3);});await page.locator('#expedition-open').tap();assert.equal((await view()).perspective,'third');assert.equal(await page.locator('#expedition-steering').inputValue(),'strafe');
 console.log('PASS both preferences survive reload; perspective, steering, return and shot controls fit six layouts');
 const openDistance=Math.hypot((await view()).x-106.3,(await view()).z-106.3);await page.locator('#expedition-exit').tap();
 await page.evaluate(()=>{const api=window.RevierGame,s=api.getState();for(let x=104;x<110;x++)s.tiles[107*212+x]='mountain';window.RevierEcology.invalidate(s);api.focus(106.3,106.3);});await page.locator('#expedition-open').tap();
 const clipped=await view();assert(Math.hypot(clipped.x-clipped.hunter.x,clipped.z-clipped.hunter.z)<openDistance-.2);assert(clipped.z<107);assert.equal(clipped.hunter.z,106.3);await page.locator('#expedition-exit').tap();
 console.log('PASS rock behind the figure pulls the camera forward without moving the figure');
 await page.evaluate(animalFixture,'deer');await page.locator('#expedition-open').tap();await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Reh'));
 const harvest=await page.evaluate(()=>window.RevierGame.getState().harvest.deer);await page.locator('#expedition-shoot').tap();await page.waitForFunction(()=>document.querySelector('#hunt-result').open);assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.deer),harvest+1);await page.locator('#hunt-result-close').tap();await page.locator('#expedition-exit').tap();
 console.log('PASS third-person reticle and real shot update the same harvest and results');
 await page.evaluate(animalFixture,'boar');await page.evaluate(()=>{const s=window.RevierGame.getState();s.tiles[104*212+106]='hedge';window.RevierEcology.invalidate(s);window.RevierGame.shoot=()=>window.coverShots=(window.coverShots||0)+1;});await page.locator('#expedition-open').tap();
 // Aim into the torso: the new taller boar can otherwise be hit legitimately above the hedge.
 const look={x:600,y:450,id:9};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[look]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...look,y:look.y+4}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Wildschwein'));
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-third-person-cover.png')});
 await page.locator('#expedition-shoot').tap();assert.equal(await page.evaluate(()=>window.coverShots||0),0);assert.match(await page.locator('#expedition-toast').textContent(),/Hindernis vor deiner Figur/);await page.locator('#expedition-exit').tap();
 await page.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.tiles[104*212+106]='meadow';window.RevierEcology.invalidate(s);api.focus(106.3,106.3);});await page.locator('#expedition-open').tap();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[look]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...look,y:look.y+4}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Wildschwein'));await page.locator('#expedition-shoot').tap();assert.equal(await page.evaluate(()=>window.coverShots),1);await page.locator('#expedition-exit').tap();
 console.log('PASS a camera-visible animal behind physical cover cannot be shot; clearing the hedge permits the shot');
 await page.locator('#expedition-open').tap();
 await page.evaluate(()=>{window.originalVisitorPositions=RevierVisitors.positions;window.safetyCalls=0;RevierGame.shoot=()=>window.safetyCalls++;});
 for(const [distance,allowed] of [[4.99,false],[5,false],[5.01,true],[8,true]]){
  await page.evaluate(d=>{const h=RevierExpedition.view.hunter;RevierVisitors.positions=()=>[{id:1,x:h.x+d,y:h.z,phase:0}];},distance);
  const before=await page.evaluate(()=>safetyCalls);await page.locator('#expedition-shoot').tap();assert.equal(await page.evaluate(()=>safetyCalls),before+Number(allowed),'3D safety at '+distance+' tiles');
  if(!allowed)assert.match(await page.locator('#expedition-toast').textContent(),/Schuss gesperrt/);
 }
 await page.evaluate(()=>{RevierVisitors.positions=window.originalVisitorPositions;});await page.locator('#expedition-exit').tap();
 console.log('PASS real 3D shot adapter is blocked at 49.9/50m and reached at 50.1/80m');
 await page.reload();await page.waitForFunction(()=>window.RevierExpedition);
 await page.evaluate(()=>{const api=window.RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);for(const key of Object.keys(s.populations))s.populations[key]=0;s.cabin=null;window.RevierCabin.build(s,106,104);window.RevierEcology.invalidate(s);api.persist();api.tick=()=>{};api.focus(106.5,105.3);});
 await page.locator('#fullscreen-toggle').tap();await page.locator('#expedition-open').tap();await page.keyboard.down('w');await page.waitForFunction(()=>document.querySelector('#cabin-dialog').open,null,{timeout:45000});await page.keyboard.up('w');
 await page.locator('#cabin-learn').tap();await page.frameLocator('#cabin-learning-frame').locator('.brand-title').first().waitFor();await page.locator('#cabin-learning-close').tap();await page.locator('#cabin-close').tap();assert.equal((await view()).perspective,'third');await page.locator('#expedition-perspective').tap();assert.equal((await view()).perspective,'first');await page.locator('#expedition-exit').tap();await page.locator('#fullscreen-toggle').tap();
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);await page.locator('#expedition-open').tap();assert.equal((await view()).perspective,'first');await page.locator('#expedition-perspective').tap();assert.equal((await view()).perspective,'third');await page.locator('#expedition-exit').tap();assert.deepEqual(errors,[]);
 console.log('PASS hut learning and perspective switch in native fullscreen, saved first person and offline switching');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
