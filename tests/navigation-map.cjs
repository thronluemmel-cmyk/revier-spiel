/* Real touch/mouse navigation-map checks, including pause, fullscreen and updates. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='/revier-spiel/';const version=require('../package.json').version.replace(/\.0$/,'');let release=version;
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(base)){res.statusCode=404;res.end();return;}
 let file=path.resolve(root,pathname.slice(base.length)||'index.html');if(!file.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
 try{
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');let bytes=fs.readFileSync(file);
  if(['sw.js','index.html','assets/app-update.js'].includes(path.relative(root,file)))bytes=Buffer.from(bytes.toString().replaceAll(version,release));
  const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(bytes);
 }catch{res.statusCode=404;res.end();}
});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
 browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);await page.waitForFunction(()=>window.RevierExpedition);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(()=>{
  const api=window.RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);s.cabin=null;s.walkers=[];for(const kind of Object.keys(s.populations))s.populations[kind]=0;
  for(let z=0;z<8;z++)for(let x=0;x<8;x++){s.tiles[z*212+x]='water';s.tiles[(211-z)*212+211-x]='mountain';}
  window.RevierCabin.build(s,140,80);window.RevierEcology.invalidate(s);api.focus(106.3,106.3);api.persist();const tick=api.tick;api.tick=(...args)=>{window.mapTicks=(window.mapTicks||0)+1;return tick(...args);};
 });
 await page.locator('#expedition-open').tap();await page.locator('#expedition-zoom').tap();
 const view=()=>page.evaluate(()=>window.RevierExpedition.view),before=(await view()).hunter;
 await page.keyboard.down('w');await page.waitForFunction(p=>window.RevierExpedition.view.hunter.z<p.z-.06,before);
 await page.locator('#expedition-map-open').tap();await page.keyboard.up('w');assert(await page.locator('#expedition-map-dialog').evaluate(d=>d.open));
 const frozen=await view(),state=await page.evaluate(()=>JSON.stringify(window.RevierGame.getState())),ticks=await page.evaluate(()=>window.mapTicks);
 await page.locator('#expedition-map').tap();await page.keyboard.down('d');await page.waitForTimeout(300);await page.keyboard.up('d');
 assert.deepEqual(await view(),frozen);assert.equal(await page.evaluate(()=>window.mapTicks),ticks);assert.equal(await page.evaluate(()=>JSON.stringify(window.RevierGame.getState())),state);
 const checkMap=async()=>{
  await page.waitForFunction(()=>{const a=document.querySelector('#expedition-map-area'),m=document.querySelector('#expedition-map');return parseInt(m.style.width)===Math.floor(Math.min(a.clientWidth,a.clientHeight));});
  const evidence=await page.locator('#expedition-map').evaluate(c=>{
   const ctx=c.getContext('2d'),size=parseFloat(c.style.width),ratio=c.width/size,k=(size-36)/212,pixel=(x,z)=>[...ctx.getImageData(Math.floor((18+x*k)*ratio),Math.floor((18+z*k)*ratio),1,1).data].slice(0,3);
   const h=window.RevierExpedition.view.hunter;return {water:pixel(4.5,4.5),rock:pixel(207.5,207.5),hunter:pixel(h.x,h.z),location:document.querySelector('#expedition-map-location').textContent,field:[Math.floor(h.x)+1,Math.floor(h.z)+1]};
  });
  assert.deepEqual(evidence.water,[74,152,176]);assert.deepEqual(evidence.rock,[140,146,137]);assert.deepEqual(evidence.hunter,[127,212,255]);assert(evidence.location.includes('Feld '+evidence.field.join(' / ')));assert(evidence.location.includes('Blick nach'));
 };
 await checkMap();assert(await page.locator('.expedition-map-legend').getByText('Jagdhütte',{exact:true}).isVisible());
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-navigation-map.png')});
 await page.keyboard.press('Escape');assert.equal(await page.locator('#expedition-map-dialog').evaluate(d=>d.open),false);assert(await page.evaluate(()=>window.RevierExpedition.active));assert.deepEqual((await view()).hunter,frozen.hunter);assert.equal((await view()).zoom,2);
 await page.locator('#expedition-map-open').click();await page.locator('#expedition-map-close').click();assert(await page.locator('#expedition-mini').isVisible());
 console.log('PASS touch and mouse open/close; whole-map corner landmarks, physical location, pause, Escape and unchanged view/zoom');
 await page.locator('#expedition-perspective').tap();await page.locator('#expedition-steering').selectOption('strafe');
 const cdp=await context.newCDPSession(page),stick=await page.locator('#expedition-stick').boundingBox(),finger={x:stick.x+stick.width/2,y:stick.y+stick.height*.2,id:1},mini=await page.locator('#expedition-map-open').boundingBox(),mapFinger={x:mini.x+mini.width/2,y:mini.y+mini.height/2,id:2},moving=(await view()).hunter;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]});await page.waitForFunction(p=>window.RevierExpedition.view.hunter.z<p.z-.04,moving);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,mapFinger]});assert(await page.locator('#expedition-map-dialog').evaluate(d=>d.open));const stopped=await view();await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(250);assert.deepEqual(await view(),stopped);await checkMap();
 for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[768,1024],[1024,768]]){
  await page.setViewportSize({width,height});await checkMap();
  const layout=await page.evaluate(()=>{
   const large=document.querySelector('#expedition-map').getBoundingClientRect(),mini=document.querySelector('#expedition-mini').getBoundingClientRect(),button=document.querySelector('#expedition-map-close'),close=button.getBoundingClientRect(),footer=document.querySelector('.expedition-map-footer').getBoundingClientRect();
   return {inside:large.left>=0&&large.top>=0&&large.right<=innerWidth&&large.bottom<=footer.top,large:large.width>mini.width*1.5,square:Math.abs(large.width-large.height)<1,close:close.left>=0&&close.right<=innerWidth&&close.bottom<=innerHeight&&button.contains(document.elementFromPoint(close.x+close.width/2,close.y+close.height/2))};
  });assert(Object.values(layout).every(Boolean),JSON.stringify({width,height,...layout}));
  if(process.env.REVIER_PREVIEW_DIR&&width===390)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-navigation-map-phone.png')});
 }
 await page.locator('#expedition-map-close').tap();assert(await page.evaluate(()=>window.RevierExpedition.active));assert.deepEqual((await view()).hunter,stopped.hunter);assert.equal((await view()).perspective,'third');assert.equal(await page.locator('#expedition-steering').inputValue(),'strafe');await page.waitForTimeout(200);assert.deepEqual((await view()).hunter,stopped.hunter);
 console.log('PASS second finger opens map while walking; no drift on close; both perspectives, steering modes and six responsive layouts');
 await page.locator('#expedition-exit').tap();await page.locator('#fullscreen-toggle').tap();await page.locator('#expedition-open').tap();await page.locator('#expedition-map-open').tap();
 assert(await page.evaluate(()=>{const full=document.fullscreenElement||document.webkitFullscreenElement;return !!full&&full.contains(document.querySelector('#expedition-map-dialog'));}));await checkMap();await page.locator('#expedition-map-close').tap();assert(await page.evaluate(()=>window.RevierExpedition.active));await page.locator('#expedition-exit').tap();await page.locator('#fullscreen-toggle').tap();
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);await page.locator('#expedition-open').tap();await page.locator('#expedition-map-open').tap();await checkMap();await page.locator('#expedition-map-close').tap();
 console.log('PASS map and return in native fullscreen and after cold offline reload');
 await context.setOffline(false);await page.setViewportSize({width:390,height:844});await page.locator('#expedition-map-open').tap();const updatePosition=(await view()).hunter;
 release=version+'.1';await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);await page.locator('#update-banner').waitFor({state:'visible'});
 assert.equal(await page.locator('#update-banner').evaluate(b=>b.parentElement.id),'expedition-map-dialog');
 assert(await page.locator('#expedition-map-close').evaluate(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}));
 await Promise.all([page.waitForEvent('load'),page.locator('#update-install').tap()]);await page.waitForFunction(()=>document.querySelector('header .edition').textContent.includes('0.68'));
 assert.deepEqual(await page.evaluate(()=>window.RevierGame.getState().expeditionPosition),{x:updatePosition.x,z:updatePosition.z,yaw:updatePosition.yaw});assert.equal(await page.evaluate(()=>localStorage.getItem('revier-perspective')),'third');assert.deepEqual(errors,[]);
 console.log('PASS update stays usable above map on phone; installation preserves the hunter position and perspective');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
