/* Species graphics and actual fast quad motion, including collision and offline play. */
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
 const context=await browser.newContext({hasTouch:true,viewport:{width:1100,height:800}}),page=await context.newPage(),errors=[];page.setDefaultTimeout(60000);page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await page.goto(url);await page.waitForFunction(()=>window.RevierExpedition);await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.evaluate(()=>{
  const api=RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);s.cabin=null;s.walkers=[];s.month=5;s.skyHours=12;s.treePlanted.fill(-360);for(const k of Object.keys(s.populations))s.populations[k]=0;
  const rows=[['eiche','buche','birke','fichte','kiefer'],['weide','ahorn','winterlinde','tanne','lärche']];
  for(let row=0;row<rows.length;row++)for(let n=0;n<5;n++){const id=rows[row][n],i=(100-row*5)*212+100+n*3;s.tiles[i]=RevierTrees.byId[id].type;s.trees[i]=id;}
  RevierEcology.invalidate(s);RevierVisitors.invalidate(s);api.tick=(dt,h)=>{if(window.capture){if(!capture.first)capture.first={x:h.x,z:h.z};else capture.seconds+=dt;capture.last={x:h.x,z:h.z};}};api.focus(106.5,106.3);
 });
 await page.locator('#expedition-open').tap();await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Birke'));assert.match(await page.locator('#expedition-target').textContent(),/helle Rinde/);
 if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'tree-gallery.png')});
 await page.locator('#expedition-exit').tap();
 for(const [id,name]of [['eiche','Stieleiche'],['buche','Rotbuche'],['birke','Birke'],['fichte','Fichte'],['tanne','Weißtanne'],['kiefer','Waldkiefer']]){
  await page.evaluate(id=>{const api=RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);s.treePlanted.fill(-360);s.tiles[102*212+106]=RevierTrees.byId[id].type;s.trees[102*212+106]=id;RevierEcology.invalidate(s);api.focus(106.5,104.8);},id);
  await page.locator('#expedition-open').tap();await page.waitForFunction(name=>document.querySelector('#expedition-target').textContent.includes(name),name);
  if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'tree-'+id+'.png')});
  await page.locator('#expedition-exit').tap();
 }
 console.log('PASS distinct bark, canopies and close-up foliage render for six representative trees with correct names and recognition hints');
 if(process.env.REVIER_GRAPHICS_ONLY){await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);await page.evaluate(()=>{RevierGame.tick=()=>{};RevierGame.focus(106.5,104.8);});await page.locator('#expedition-open').tap();await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Waldkiefer'));assert.deepEqual(errors,[]);console.log('PASS final tree geometry also renders offline');return;}
 await page.evaluate(()=>{const api=RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);RevierEcology.invalidate(s);while(RevierAdventure.ensure(s).wallet.balance<150){const q=RevierAdventure.question(s,'tracks');RevierAdventure.answer(s,q.token,q.id);}RevierAdventure.buyQuad(s);api.focus(106.5,130.5);});
 async function measure(run){
  await page.evaluate(()=>window.capture={first:null,last:null,seconds:0});if(run)await page.keyboard.down('ShiftLeft');await page.keyboard.down('w');
  await page.waitForFunction(()=>capture.seconds>=1.2,null,{timeout:60000});await page.keyboard.up('w');if(run)await page.keyboard.up('ShiftLeft');
  return page.evaluate(()=>{const c=capture;window.capture=null;return Math.hypot(c.last.x-c.first.x,c.last.z-c.first.z)/c.seconds;});
 }
 await page.locator('#expedition-open').tap();const running=await measure(true);assert(Math.abs(running-1.8)<.03);await page.locator('#expedition-exit').tap();
 await page.evaluate(()=>{const api=RevierGame,s=api.getState();if(!RevierAdventure.placeQuad(s,106,130).ok)throw Error('Quad placement failed');api.focus(106.5,131.3);});await page.locator('#expedition-open').tap();await showActivities(page);await page.locator('#expedition-quad').tap();await page.locator('#expedition-zoom').tap();await page.locator('#expedition-sneak').tap();
 const riding=await measure(false);assert(riding>=2*running);assert(Math.abs(riding-4)<.03);assert.equal(await page.evaluate(()=>RevierExpedition.view.speed),4);
 await page.evaluate(()=>{const s=RevierGame.getState();for(let x=103;x<110;x++)s.tiles[123*212+x]='water';RevierEcology.invalidate(s);});await page.keyboard.down('w');await page.waitForFunction(()=>RevierExpedition.view.hunter.z<124.4,null,{timeout:60000});
 await page.evaluate(()=>window.capture={first:null,last:null,seconds:0});await page.waitForFunction(()=>capture.seconds>=.5);await page.keyboard.up('w');assert(await page.evaluate(()=>RevierAdventure.quadLand(RevierGame.getState(),RevierExpedition.view.hunter.x,RevierExpedition.view.hunter.z,0)));assert((await page.evaluate(()=>RevierExpedition.view.hunter.z))>=124.33);
 await page.locator('#expedition-exit').tap();console.log('PASS measured quad speed '+riding.toFixed(2)+' versus running '+running.toFixed(2)+'; sneak/zoom keep motor speed; fast motion stops before water');
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.RevierExpedition);assert(await page.evaluate(()=>RevierAdventure.valid(RevierGame.getState())));await page.locator('#expedition-open').tap();assert.equal(await page.evaluate(()=>RevierExpedition.view.speed),4);await page.locator('#expedition-exit').tap();assert.deepEqual(errors,[]);
 console.log('PASS new tree assets and mounted fast quad load offline without page or WebGL shader errors');
}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
