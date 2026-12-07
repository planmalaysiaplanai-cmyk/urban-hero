import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const { chromium } = await import(process.env.PLAYER_GUIDE_BROWSER_MODULE || 'playwright');
const chrome = process.env.PLAYER_GUIDE_CHROMIUM_MODULE ? (await import(process.env.PLAYER_GUIDE_CHROMIUM_MODULE)).default : null;
const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const file = path.join(dist, pathname === '/' ? 'index.html' : pathname);
    const data = await readFile(file);
    res.setHeader('Content-Type', ({ '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.jpg':'image/jpeg' })[path.extname(file)] || 'application/octet-stream');
    res.end(data);
  } catch { res.statusCode = 404; res.end(); }
});
await new Promise(resolve => server.listen(4175, '127.0.0.1', resolve));
let browser;
const errors = [];
async function ready(page) {
  await page.waitForFunction(() => window.app?.vr, null, { timeout:90000 });
}
try {
  browser = await chromium.launch(chrome ? { executablePath:await chrome.executablePath(), args:chrome.args, headless:true } : { headless:true });
  for (const width of [360, 390, 1440]) {
    const context = await browser.newContext({ viewport:{width,height:width < 600 ? 780 : 900}, hasTouch:width < 600, isMobile:width < 600 });
    // Explicitly emulate unsupported XR so desktop hardware cannot affect this case.
    await context.addInitScript(() => Object.defineProperty(navigator, 'xr', { configurable:true, value:undefined }));
    const page = await context.newPage(); page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:4175/' + (width === 390 ? '' : '?lab'));
    if (width === 390) {
      await page.waitForFunction(() => window.app, null, {timeout:90000});
      await page.locator('.scenario-switch a[href="?lab=1"]').click();
    }
    await ready(page);
    const launch = page.getByRole('button', {name:'VR',exact:true});
    const dialog = page.locator('.vr-lab-options');
    assert.equal(await dialog.isVisible(), false);
    assert.equal(await page.locator('.vr-lab-entry').count(), 0);
    assert.equal(await page.getByText('VR tidak tersedia pada peranti ini.', {exact:false}).isVisible(), false);
    assert.equal(await launch.isEnabled(), true);
    const nav = await page.locator('.hud__scenario-nav').boundingBox();
    const vr = await launch.boundingBox();
    const help = await page.getByRole('button', {name:'Cara Main',exact:true}).boundingBox();
    assert.ok(nav.x >= 0 && nav.x + nav.width <= width + 1, 'navigation fits viewport');
    assert.ok(vr.x >= help.x + help.width, 'VR sits beside Cara Main');
    assert.ok(vr.y >= nav.y && vr.y + vr.height <= nav.y + nav.height, 'VR stays within navigation');
    for (const selector of ['.hud__title', '.hud__playground']) {
      const other = await page.locator(selector).boundingBox();
      assert.ok(nav.x + nav.width <= other.x || other.x + other.width <= nav.x || nav.y + nav.height <= other.y || other.y + other.height <= nav.y, `navigation does not overlap ${selector}`);
    }
    if (width === 360 && process.env.VR_ENTRY_SCREENSHOT) await page.screenshot({path:process.env.VR_ENTRY_SCREENSHOT});
    const before = await page.evaluate(() => ({paused:app.paused,audio:app.audio.enabled,casts:app.playground.stats.casts}));
    if (width < 600) await launch.tap(); else { await launch.focus(); await page.keyboard.press('Enter'); }
    assert.equal(await dialog.isVisible(), true);
    assert.equal(await page.getByRole('button',{name:'Masuk VR',exact:true}).isVisible(),false);
    await page.keyboard.press('p');
    assert.deepEqual(await page.evaluate(() => ({paused:app.paused,audio:app.audio.enabled,casts:app.playground.stats.casts})),before);
    if (width < 600) await dialog.getByRole('button',{name:'Tutup',exact:true}).tap(); else await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelector('.vr-lab-launch').getAttribute('aria-expanded') === 'false');
    assert.equal(await dialog.isVisible(),false);
    assert.equal(await launch.evaluate(el => el === document.activeElement),true);
    // Actual ordinary-mode keyboard controls and HUD remain usable after dismissal.
    await page.keyboard.press('e'); assert.equal(await page.evaluate(() => app.element),'thunder');
    await page.getByRole('button',{name:'Reset targets',exact:true}).click();
    await page.getByRole('button',{name:'Cara Main',exact:true}).click();
    assert.equal(await page.getByLabel('Panduan mod').inputValue(),'lab');
    await page.getByRole('button',{name:'Tutup panduan Cara Main'}).click();
    console.log(`${width}px unsupported default, intentional open/dismiss, help and normal play PASS`);
    await context.close();
  }
  const context = await browser.newContext({viewport:{width:1440,height:1000}});
  await context.addInitScript(() => {
    const xr = new EventTarget();
    xr.isSessionSupported = () => new Promise(resolve => {window.resolveVRSupport = resolve;});
    xr.requestSession = () => {
      window.vrRequests = (window.vrRequests || 0) + 1;
      window.vrUserGesture = navigator.userActivation.isActive;
      const session = {end:async () => {window.app.renderer.gl.xr.dispatchEvent({type:'sessionend'});}};
      return Promise.resolve(session);
    };
    Object.defineProperty(navigator, 'xr', {configurable:true,value:xr});
  });
  const page = await context.newPage(); page.on('pageerror',e => errors.push(e.message));
  await page.goto('http://127.0.0.1:4175/?lab'); await ready(page);
  const launch = page.getByRole('button',{name:'VR',exact:true});
  const dialog = page.locator('.vr-lab-options');
  assert.equal(await dialog.isVisible(),false);
  assert.equal(await launch.innerText(),'VR');
  await launch.click(); assert.ok((await dialog.innerText()).includes('Sedang menyemak'));
  await dialog.getByRole('button',{name:'Tutup',exact:true}).click();
  await page.evaluate(() => window.resolveVRSupport(true));
  assert.equal(await dialog.isVisible(),false);
  assert.equal(await page.evaluate(() => window.vrRequests || 0),0);
  // Keep the real adapter lifecycle, but replace the hardware-only renderer session binding.
  await page.evaluate(() => {
    app.renderer.gl.xr.setSession = async () => app.renderer.gl.xr.dispatchEvent({type:'sessionstart'});
    navigator.xr.isSessionSupported = async () => true;
  });
  for (let i=1;i<=3;i++) {
    await launch.click(); await page.getByRole('button',{name:'Masuk VR',exact:true}).click();
    await page.waitForFunction(() => app.vr.active);
    assert.equal(await page.evaluate(() => window.vrRequests),i);
    assert.equal(await page.evaluate(() => window.vrUserGesture),true,'session requested from active user gesture');
    assert.equal(await dialog.isVisible(),false);
    await page.evaluate(() => app.renderer.gl.xr.dispatchEvent({type:'sessionend'}));
    await page.waitForFunction(() => !app.vr.active && !app.vr.pending);
    assert.equal(await dialog.isVisible(),false);
    assert.equal(await launch.innerText(),'VR');
    assert.equal(await page.evaluate(() => app.rig.controls.enabled),true);
  }
  console.log('Pending detection stays quiet; simulated supported XR gesture entry/exit/re-entry PASS');
  await context.close();
  assert.deepEqual(errors,[]); console.log('No browser page errors');
} finally { await browser?.close(); server.close(); }
