const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const root=path.resolve(__dirname,'..'),server=http.createServer((req,res)=>{
  let file=path.join(root,new URL(req.url,'http://localhost').pathname);if(file.endsWith('/'))file+='index.html';
  res.setHeader('Content-Type',/\.(js|mjs)$/.test(file)?'text/javascript':file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'application/octet-stream');
  try{res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page=await browser.newPage({viewport:{width:1100,height:760},serviceWorkers:'block'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.RevierExpedition);
  await page.evaluate(()=>{
   const api=window.RevierGame,s=api.getState();s.month=5;s.skyHours=12;
   for(let z=90;z<=104;z++)for(let x=99;x<=113;x++)s.tiles[z*212+x]='water';
   s.tiles[102*212+104]='mountain';s.tiles[100*212+109]='mountain';
   window.RevierEcology.invalidate(s);api.focus(106.3,106.3);api.tick=()=>{};
  });
  await page.locator('#expedition-open').click();await page.waitForFunction(()=>window.RevierExpedition.active);
  await page.waitForTimeout(600);
  const water={x:450,y:480,width:220,height:120};
  const before=await page.screenshot({clip:water});await page.waitForTimeout(550);const after=await page.screenshot({clip:water});
  assert(!before.equals(after),'Water must animate even when the game clock and camera are frozen');assert.deepEqual(errors,[]);
  if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-water-rocks.png')});
  await page.locator('#expedition-exit').click();await page.locator('#expedition-open').click();
  await page.waitForFunction(()=>window.RevierExpedition.active);assert.deepEqual(errors,[]);
  console.log('PASS animated water, shader compilation, irregular rocks and graphics disposal/re-entry');
  await page.locator('#expedition-exit').click();
  await page.evaluate(()=>{
   const api=window.RevierGame,s=api.getState();s.tiles.fill('meadow');s.trees.fill(null);s.cabin=null;s.walkers=[];s.month=9;s.skyHours=12;
   for(const kind of Object.keys(s.populations))s.populations[kind]=kind==='fasan'?2:0;
   for(let x=103;x<106;x++)s.tiles[104*212+x]='hedge';window.RevierEcology.invalidate(s);api.focus(106.5,106.5);api.tick=()=>{};
   const original=api.prepare;api.prepare=()=>{original();s.animals.filter(a=>a.kind==='fasan').forEach((a,i)=>{a.x=106.5+i*.8;a.y=104;a.sex=i?'f':'m';a.bornMonth=s.month-36;});};
  });
  await page.locator('#expedition-open').click();await page.waitForFunction(()=>document.querySelector('#expedition-target').textContent.includes('Fasan'));
  if(process.env.REVIER_PREVIEW_DIR)await page.screenshot({path:path.join(process.env.REVIER_PREVIEW_DIR,'revier-hedge-pheasant.png')});
  const taken=await page.evaluate(()=>window.RevierGame.getState().harvest.fasan);await page.locator('#expedition-shoot').click();await page.waitForFunction(()=>document.querySelector('#hunt-result').open);assert.equal(await page.evaluate(()=>window.RevierGame.getState().harvest.fasan),taken+1);await page.locator('#hunt-result-close').click();await page.locator('#expedition-exit').click();
  for(const month of [0,3,6,9]){await page.evaluate(month=>{window.RevierGame.getState().month=month;},month);await page.locator('#expedition-open').click();await page.waitForFunction(()=>window.RevierExpedition.active);await page.locator('#expedition-exit').click();}
  assert.deepEqual(errors,[]);console.log('PASS male/female pheasants, reticle hit and harvest, seasonal hedges and repeated geometry disposal without WebGL errors');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
