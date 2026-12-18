const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const base = '/revier-spiel/';
const legacyKey = 'revier-wildnis-v02';
const familyKey = 'revier-family-v1';
const version = require('../package.json').version.replace(/\.0$/, '');
const legacyRoot = process.env.REVIER_LEGACY_ROOT && path.resolve(process.env.REVIER_LEGACY_ROOT);
const types = {
  '.html':'text/html', '.js':'text/javascript', '.mjs':'text/javascript',
  '.css':'text/css', '.json':'application/json', '.webmanifest':'application/manifest+json',
  '.png':'image/png', '.webp':'image/webp'
};
let release = version, servedRoot = legacyRoot || root;
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith(base)) {
    res.writeHead(404).end();
    return;
  }
  const name = url.pathname.slice(base.length) || 'index.html';
  const file = path.resolve(servedRoot, name);
  if (!file.startsWith(servedRoot + path.sep)) {
    res.writeHead(404).end();
    return;
  }
  try {
    let data = await fs.readFile(file);
    if (servedRoot === root && ['sw.js', 'index.html', 'assets/app-update.js'].includes(name)) {
      data = data.toString().replaceAll(version, release);
    }
    res.writeHead(200, {
      'Content-Type': types[path.extname(file)] || 'application/octet-stream',
      'Cache-Control': 'no-store'
    }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});

function player(page, name) {
  return page.getByRole('group', {name:'Spieler wechseln'}).getByRole('button', {name, exact:true});
}

async function addPlayer(page, name) {
  await page.locator('#profile-add').tap();
  await page.getByRole('textbox', {name:'Name', exact:true}).fill(name);
  await page.getByRole('button', {name:'Mit diesem Namen spielen'}).tap();
}

async function world(page) {
  return page.evaluate(() => {
    const state = RevierGame.getState();
    return {
      balance:state.adventure.wallet.balance,
      tile:state.tiles[105 * 212 + 105],
      map:state.starterChoice ?? null,
      kids:RevierKids.state(state).enabled,
      cabin:!!state.cabin
    };
  });
}

async function installUpdate(page) {
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.locator('#update-banner').waitFor({state:'visible'});
  await Promise.all([page.waitForEvent('load'), page.locator('#update-install').tap()]);
  await page.waitForFunction(() => window.RevierExpedition);
}

(async () => {
  let browser;
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const url = 'http://127.0.0.1:' + server.address().port + base;
    browser = await chromium.launch({
      executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined,
      args:['--no-sandbox']
    });
    const context = await browser.newContext({hasTouch:true,viewport:{width:768,height:1024}});
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    let downloadCount = 0;
    page.on('download', () => downloadCount++);
    await page.clock.install();
    await page.goto(url);
    await page.waitForFunction(() => window.RevierExpedition && navigator.serviceWorker.controller);

    await page.evaluate(() => {
      const state = RevierGame.getState();
      state.tiles[105 * 212 + 105] = 'path';
      state.expeditionPosition = {x:106.5,z:105.5,yaw:.5};
      RevierAdventure.redeemCode(state, 'Rosebud100');
      RevierCabin.build(state, 110, 108);
      if (!RevierGame.persist()) throw Error('Could not set up legacy save');
    });
    if (legacyRoot) {
      servedRoot = root;
      await installUpdate(page);
    }
    await page.evaluate(() => RevierGame.focus(105.5, 105.5));
    const oldOrigin = await page.evaluate(() => RevierGame.origin());
    await page.locator('#profile-add').tap();
    await page.getByRole('textbox', {name:'Name', exact:true}).fill('   ');
    await page.getByRole('button', {name:'Mit diesem Namen spielen'}).tap();
    assert.match(await page.locator('#profile-dialog-status').textContent(), /Gib einen Namen/);
    await page.locator('#profile-cancel').tap();
    await addPlayer(page, ' Alex ');
    assert.equal(await player(page, 'Alex').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(await world(page), {balance:100,tile:'path',map:null,kids:false,cabin:true});
    assert.deepEqual(await page.evaluate(() => RevierGame.getState().expeditionPosition), {x:106.5,z:105.5,yaw:.5});
    assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).version, legacyKey), 5);

    await addPlayer(page, 'Kind 1');
    assert.deepEqual(await world(page), {balance:0,tile:'meadow',map:'empty',kids:false,cabin:false});
    await page.locator('#kids-mode').check();
    await page.locator('#starter-open').tap();
    await page.locator('#starter-apply').tap();
    assert.equal((await world(page)).map, 'example');
    assert.equal((await world(page)).kids, true);
    await page.evaluate(() => RevierAdventure.redeemCode(RevierGame.getState(), 'Rosebud21'));

    await addPlayer(page, 'Kind 2');
    assert.deepEqual(await world(page), {balance:0,tile:'meadow',map:'empty',kids:false,cabin:false});
    await page.evaluate(() => RevierAdventure.redeemCode(RevierGame.getState(), 'Rosebud42'));
    await player(page, 'Alex').tap();
    assert.deepEqual(await world(page), {balance:100,tile:'path',map:null,kids:false,cabin:true});
    assert.deepEqual(await page.evaluate(() => RevierGame.origin()), oldOrigin);
    await page.locator('#game-settings>summary').tap();
    assert.equal(await page.locator('#starter-restore').isVisible(), false);
    await player(page, 'Kind 1').tap();
    assert.equal((await world(page)).balance, 21);
    assert.equal((await world(page)).map, 'example');
    assert.equal((await world(page)).kids, true);
    assert.equal(await page.locator('#starter-restore').isVisible(), true);
    await addPlayer(page, 'kInD 2');
    assert.equal(await page.locator('#profile-list button').count(), 3);
    assert.equal((await world(page)).balance, 42);
    assert.equal(await page.locator('#starter-restore').isVisible(), false);
    assert.equal(downloadCount, 0);
    console.log('PASS existing world adopts first name; three independent maps, positions and Kids modes switch without downloads');

    for (const [width, height] of [[320,568],[768,1024],[844,390]]) {
      await page.setViewportSize({width,height});
      await page.locator('#profile-list').scrollIntoViewIfNeeded();
      assert(await page.locator('#profile-list button').evaluateAll(buttons => buttons.every(button => {
        const bounds = button.getBoundingClientRect();
        return bounds.height >= 44 && bounds.left >= 0 && bounds.right <= innerWidth;
      })));
    }
    const before = await page.evaluate(key => localStorage.getItem(key), familyKey);
    await page.evaluate(key => {
      window.originalSet = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) throw new DOMException('Full', 'QuotaExceededError');
        return originalSet.call(this, name, value);
      };
      RevierAdventure.redeemCode(RevierGame.getState(), 'Rosebud8');
    }, familyKey);
    await player(page, 'Alex').tap();
    assert.equal(await player(page, 'Kind 2').getAttribute('aria-pressed'), 'true');
    assert.equal((await world(page)).balance, 50);
    assert.match(await page.locator('#profile-status').textContent(), /Browserspeicher/);
    assert.equal(await page.evaluate(key => localStorage.getItem(key), familyKey), before);
    await addPlayer(page, 'Neuer Name');
    assert.match(await page.locator('#profile-dialog-status').textContent(), /Browserspeicher/);
    await page.locator('#profile-cancel').tap();
    assert.equal(await page.locator('#profile-list button').count(), 3);
    await page.evaluate(() => { Storage.prototype.setItem = originalSet; });
    await player(page, 'Alex').tap();
    await player(page, 'Kind 2').tap();
    assert.equal((await world(page)).balance, 50);

    const second = await context.newPage();
    await second.goto(url);
    await second.waitForFunction(() => window.RevierGame);
    assert(await page.evaluate(() => {
      RevierAdventure.redeemCode(RevierGame.getState(), 'Rosebud9');
      return RevierGame.persist();
    }));
    await player(second, 'Alex').tap();
    assert.match(await second.locator('#profile-status').textContent(), /in einem anderen Fenster/);
    await second.locator('#load').tap();
    assert.equal((await world(second)).balance, 59);
    await second.close();
    await page.locator('#load').tap();
    console.log('PASS touch controls, disk-write rollback, retry and protection against stale-tab overwrites');

    await page.evaluate(() => RevierAdventure.redeemCode(RevierGame.getState(), 'Rosebud1'));
    await page.clock.fastForward(125000);
    assert.match(await page.locator('#local-save-status').textContent(), /Automatisch lokal gespeichert/);
    assert.equal(await page.evaluate(key => {
      const family = JSON.parse(localStorage.getItem(key));
      return family.profiles[family.active].state.adventure.wallet.balance;
    }, familyKey), 60);
    await context.setOffline(true);
    await page.reload();
    await page.waitForFunction(() => window.RevierExpedition);
    assert.equal(await player(page, 'Kind 2').getAttribute('aria-pressed'), 'true');
    assert.equal((await world(page)).balance, 60);
    await player(page, 'Kind 1').tap();
    assert.equal((await world(page)).balance, 21);
    await context.setOffline(false);
    release = version + '.1';
    await installUpdate(page);
    assert.equal(await player(page, 'Kind 1').getAttribute('aria-pressed'), 'true');
    await player(page, 'Alex').tap();
    assert.equal((await world(page)).balance, 100);
    assert.equal(downloadCount, 0);
    assert.deepEqual(errors, []);

    await page.locator('#game-settings>summary').tap();
    const pendingDownload = page.waitForEvent('download');
    await page.locator('#export').tap();
    const download = await pendingDownload;
    const exportPath = await download.path();
    const archive = await fs.readFile(exportPath);
    const restored = await browser.newPage({hasTouch:true});
    await restored.goto(url);
    await restored.locator('#import').setInputFiles({
      name:'revier-spielstand.json',mimeType:'application/json',buffer:archive
    });
    await player(restored, 'Alex').waitFor();
    assert.equal((await world(restored)).balance, 100);
    await player(restored, 'Kind 1').tap();
    assert.equal((await world(restored)).map, 'example');
    await player(restored, 'Kind 2').tap();
    assert.equal((await world(restored)).balance, 60);
    console.log('PASS offline restart, installed update and one backup file retain all three profiles');
  } finally {
    await browser?.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
