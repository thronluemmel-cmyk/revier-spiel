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
(async()=>{let browser;const errors=[];try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const URL=`http://127.0.0.1:${server.address().port}/revier-spiel/`;browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const pwa=await browser.newContext({viewport:{width:800,height:600}}),app=await pwa.newPage();app.on('pageerror',e=>errors.push(e.message));
  await app.goto(URL);await app.waitForFunction(()=>window.RevierExpedition);
  assert.equal(await app.locator('#android-download, a[href$=".apk"]').count(),0);
  assert.equal((await pwa.request.get(URL+'downloads/REVIER-1.0.0.apk')).status(),404);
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
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
