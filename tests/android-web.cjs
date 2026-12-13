/* Exercise the exact web app and the APK's injected runtime with a tablet UA. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/revier-spiel\//,'')||'index.html';
 if(name.startsWith('_android/')){res.statusCode=204;res.end();return;}
 const file=path.resolve(ROOT,name);if(!file.startsWith(ROOT+path.sep)){res.statusCode=403;res.end();return;}
 try{
  const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'};
  res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));
 }catch{res.statusCode=404;res.end();}
});
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const base=`http://127.0.0.1:${server.address().port}/revier-spiel/`;
  browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const context=await browser.newContext({viewport:{width:800,height:1280},deviceScaleFactor:1.5,hasTouch:true,userAgent:'Mozilla/5.0 (Linux; Android 11; KFTRWI) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36 REVIER-Android/1.0.0'});
  let page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);await page.waitForFunction(()=>window.RevierExpedition&&window.RevierGraphics);
  await page.waitForFunction(()=>navigator.serviceWorker.controller,{},{timeout:120000});
  assert.equal(await page.evaluate(()=>RevierGraphics.profile().level),'low');
  assert.match(await page.locator('#game-version').textContent(),/0\.61/);
  await page.locator('#starter-empty').click();
  await page.evaluate(()=>{const s=RevierGame.getState();s.adventure.wallet.balance=125;s.adventure.wallet.earned=125;s.adventure.stats.trainer={answered:125,correct:125};RevierBeforeUpdate();});
  const before=await page.evaluate(()=>localStorage.getItem('revier-wildnis-v02'));
  await page.locator('#graphics-quality').selectOption('medium');
  await page.locator('#expedition-open').click();await page.waitForFunction(()=>RevierExpedition.active);
  const physical=()=>page.locator('.expedition-scene').evaluate(c=>({pixels:c.width,width:c.clientWidth}));
  let dims=await physical();assert(Math.abs(dims.pixels/dims.width-1)<.01);
  await page.evaluate(()=>{const s=document.querySelector('#graphics-quality');s.value='low';s.dispatchEvent(new Event('change'));});
  dims=await physical();assert(Math.abs(dims.pixels/dims.width-.75)<.01);
  await page.setViewportSize({width:1280,height:800});
  await page.waitForFunction(()=>document.querySelector('.expedition-scene').clientWidth>1000);
  assert.equal(await page.evaluate(()=>RevierExpedition.active),true);
  await page.locator('#expedition-exit').click();
  await page.addScriptTag({path:path.join(ROOT,'android/app/src/main/res/raw/runtime.js')});
  assert.equal(await page.locator('#android-app-version').textContent(),'Android-App 1.0.0');
  // Repeat injection must not patch exports twice or duplicate settings.
  await page.addScriptTag({path:path.join(ROOT,'android/app/src/main/res/raw/runtime.js')});
  assert.equal(await page.locator('#android-app-version').count(),1);
  const exportRequest=page.waitForResponse(r=>r.url().endsWith('/_android/export'));
  await page.locator('#export').click();await exportRequest;
  const exported=await page.evaluate(()=>window.__revierExport);
  const json=JSON.parse(Buffer.from(exported.base64,'base64').toString('utf8'));
  assert.equal(exported.name,'revier-spielstand.json');assert.equal(json.adventure.wallet.balance,125);
  await page.locator('#import').setInputFiles({name:'spielstand.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(json))});
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('importiert'));
  await page.evaluate(()=>RevierCabin.open());await page.locator('#cabin-learn').click();
  const trainer=page.frameLocator('#cabin-learning-frame');
  await trainer.locator('.brand-title').first().waitFor();
  await trainer.locator('a[href="#offline"]').first().click();
  const trainerExport=page.waitForResponse(r=>r.url().endsWith('/_android/export'));
  await trainer.locator('[data-action="export"]').click();await trainerExport;
  const training=await page.evaluate(()=>window.__revierExport);
  assert.match(training.name,/^reviertrainer-fortschritt-/);
  const progress=JSON.parse(Buffer.from(training.base64,'base64').toString('utf8'));
  assert.equal(typeof progress.exportedAt,'string');
  await page.locator('#cabin-learning-close').click();await page.locator('#cabin-close').click();
  console.log('PASS native export of the original trainer inside its same-origin iframe');
  console.log('PASS Android runtime export/import, app/game versions, duplicate injection, live graphics and orientation');
  await context.setOffline(true);await page.close();
  page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base);await page.waitForFunction(()=>window.RevierExpedition&&window.RevierGame);
  assert.equal(await page.evaluate(()=>RevierGame.getState().adventure.wallet.balance),125);
  assert.equal(await page.locator('#graphics-quality').inputValue(),'low');
  assert.equal(JSON.parse(before).starterChoice,'empty');
  await page.locator('#expedition-open').click();await page.waitForFunction(()=>RevierExpedition.active);
  await page.locator('#expedition-exit').click();
  assert.deepEqual(errors,[]);
  console.log('PASS cold offline launch, retained game/settings and offline 3D entry');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;});
