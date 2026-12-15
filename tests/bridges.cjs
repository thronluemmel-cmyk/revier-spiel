/* Automatic bridges: real painting, walking, driving, boating, save and offline update. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),base='/revier-spiel/';const version=require('../package.json').version.replace(/\.0$/,'');let release=version;
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(!pathname.startsWith(base)){res.statusCode=404;res.end();return;}
 let file=path.resolve(root,pathname.slice(base.length)||'index.html');if(!file.startsWith(root+path.sep)){res.statusCode=403;res.end();return;}
 try{if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');let bytes=fs.readFileSync(file);if(['sw.js','index.html','assets/app-update.js'].includes(path.relative(root,file)))bytes=Buffer.from(bytes.toString().replaceAll(version,release));const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};res.setHeader('Content-Type',types[path.extname(file)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');res.end(bytes);}catch{res.statusCode=404;res.end();}
});
async function showActivities(page){if(await page.locator('#expedition-activities').isHidden())await page.locator('#expedition-activities-toggle').tap();}
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const context=await browser.newContext({hasTouch:true,viewport:{width:1024,height:768}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(60000);
 await page.goto(url);await page.waitForFunction(()=>window.RevierExpedition);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(()=>{
  const api=RevierGame,s=api.getState();api.tick=()=>{};s.tiles.fill('meadow');s.trees.fill(null);s.cabin=null;s.walkers=[];s.month=8;s.skyHours=12;
  for(const k of Object.keys(s.populations))s.populations[k]=0;
  for(let z=103;z<=107;z++)for(let x=100;x<=112;x++)s.tiles[z*212+x]='water';
  for(let z=100;z<=110;z++)if(z!==105)s.tiles[z*212+106]='path';
  RevierEcology.invalidate(s);RevierVisitors.invalidate(s);api.focus(106.5,105.5);
 });
 await page.locator('[data-tool="path"]').click();await page.locator('#map').scrollIntoViewIfNeeded();const map=await page.locator('#map').boundingBox();await page.mouse.click(map.x+map.width/2,map.y+map.height/2);
 assert.equal(await page.evaluate(()=>RevierBridges.axis(RevierGame.getState(),106,105)),'z');
 await page.evaluate(()=>{const api=RevierGame,s=api.getState();while(RevierAdventure.ensure(s).wallet.balance<200){const q=RevierAdventure.question(s,'tracks');RevierAdventure.answer(s,q.token,q.id);}RevierAdventure.buyBoat(s);RevierAdventure.buyQuad(s);window.boatPlacement=RevierAdventure.placeBoat(s,100,105).ok;RevierAdventure.board(s,{x:99.5,z:105.5});RevierAdventure.moveBoat(s,{x:100.5,z:105.5},5,0,Math.PI/2);api.persist();api.focus(105.5,105.5);});
 assert(await page.evaluate(()=>boatPlacement));
 console.log('PASS painting the ordinary forest path through water automatically creates a bridge, without a new building tool');
 await page.locator('#expedition-open').tap();await page.keyboard.down('w');await page.waitForFunction(()=>RevierExpedition.view.hunter.x>106.35,null,{timeout:60000});await page.keyboard.up('w');
 assert.equal(await page.evaluate(()=>RevierExpedition.view.hunter.y),.75);assert(await page.locator('#expedition-boat').isDisabled());
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'bridge-underpass.png')});
 await page.locator('#expedition-perspective').tap();assert.equal(await page.evaluate(()=>RevierExpedition.view.perspective),'third');assert.equal(await page.evaluate(()=>RevierExpedition.view.hunter.y),.75);
 await page.keyboard.down('w');await page.waitForFunction(()=>RevierExpedition.view.hunter.x>107.35,null,{timeout:60000});await page.keyboard.up('w');await page.locator('#expedition-exit').tap();
 assert(await page.evaluate(()=>RevierAdventure.valid(RevierGame.getState())));
 console.log('PASS real first- and third-person boat controls pass underneath; disembarking onto the deck is blocked');
 await page.evaluate(()=>{const api=RevierGame,s=api.getState();s.adventure.boat.aboard=false;api.focus(106.5,109.5);api.persist();});
 await page.locator('#expedition-open').tap();await page.keyboard.down('w');await page.waitForFunction(()=>RevierExpedition.view.hunter.z<106.8,null,{timeout:60000});await page.keyboard.up('w');assert.equal(await page.evaluate(()=>RevierExpedition.view.hunter.y),1.95);
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'bridge-on-foot.png')});
 await page.locator('#expedition-exit').tap();
 await page.evaluate(()=>{const api=RevierGame,s=api.getState();if(!RevierAdventure.placeQuad(s,106,108).ok)throw Error('Quad placement failed');api.focus(106.5,109.5);api.persist();});
 await page.locator('#expedition-open').tap();await showActivities(page);await page.locator('#expedition-quad').tap();assert(await page.evaluate(()=>RevierGame.getState().adventure.quad.aboard));await page.keyboard.down('w');await page.waitForFunction(()=>RevierExpedition.view.hunter.z<106.8,null,{timeout:60000});await page.keyboard.up('w');assert.equal(await page.evaluate(()=>RevierExpedition.view.hunter.y),1.95);await page.locator('#expedition-exit').tap();
 console.log('PASS walking and the quad cross above the water with the camera lifted along the approach ramps');
 await page.locator('#save').tap();await page.reload();await page.waitForFunction(()=>window.RevierExpedition);assert.equal(await page.evaluate(()=>RevierBridges.axis(RevierGame.getState(),106,105)),'z');assert(await page.evaluate(()=>RevierAdventure.valid(RevierGame.getState())));
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').tap();const download=await downloadPromise,exported=JSON.parse(fs.readFileSync(await download.path(),'utf8'));await page.locator('#import').setInputFiles({name:'bridges.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(exported))});await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Spielstand importiert'));
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);assert.equal(await page.evaluate(()=>RevierBridges.axis(RevierGame.getState(),106,105)),'z');await page.locator('#expedition-open').tap();assert.equal(await page.evaluate(()=>RevierExpedition.view.hunter.y),1.95);await page.locator('#expedition-exit').tap();
 await context.setOffline(false);release=version+'.1';await page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});await page.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);await page.locator('#update-banner').waitFor({state:'visible'});await Promise.all([page.waitForEvent('load'),page.locator('#update-install').tap()]);await page.waitForFunction(()=>window.RevierExpedition);assert.equal(await page.evaluate(()=>RevierBridges.axis(RevierGame.getState(),106,105)),'z');assert(await page.evaluate(()=>RevierAdventure.valid(RevierGame.getState())));assert.deepEqual(errors,[]);
 console.log('PASS derived bridges and vehicle positions survive reload, JSON export/import, offline play and explicit PWA updates');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
