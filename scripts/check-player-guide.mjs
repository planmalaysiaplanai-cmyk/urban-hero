import { fileURLToPath } from 'node:url';
const { chromium } = await import(process.env.PLAYER_GUIDE_BROWSER_MODULE || 'playwright');
const chrome = process.env.PLAYER_GUIDE_CHROMIUM_MODULE ? (await import(process.env.PLAYER_GUIDE_CHROMIUM_MODULE)).default : null;
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
const dist=fileURLToPath(new URL('../dist/', import.meta.url));
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;const f=path.join(dist,p==='/'?'index.html':p);const b=await readFile(f);res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.wav':'audio/wav'})[path.extname(f)]||'application/octet-stream');res.end(b);}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(4174,'127.0.0.1',r));
let browser;
try {
 browser=await chromium.launch(chrome ? {executablePath:await chrome.executablePath(),args:chrome.args,headless:true} : {headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:4174/');
 await page.waitForFunction(()=>window.app || document.body.textContent.includes('Failed to start'),null,{timeout:90000});
 assert.equal(await page.evaluate(()=>!!window.app),true,'strategy app starts with WebGL');
 console.log('boot',await page.evaluate(()=>({app:!!window.app,error:document.body.textContent.includes('Failed to start')})));
 const main=page.getByRole('button',{name:'Cara Main',exact:true});
 await main.focus(); await page.keyboard.press('Enter');
 assert.equal(await page.locator('dialog.player-guide').getAttribute('open'),'');
 assert.equal(await page.getByLabel('Panduan mod').inputValue(),'strategy');
 await page.getByLabel('Panduan mod').selectOption('quest');
 assert.ok((await page.locator('[data-player-guide-content]').innerText()).includes('grip'));
 await page.keyboard.press('Escape');await page.waitForFunction(()=>document.querySelector('.player-guide-launch').getAttribute('aria-expanded')==='false');assert.equal(await main.getAttribute('aria-expanded'),'false');assert.equal(await main.evaluate(e=>e===document.activeElement),true);
 await main.click();await page.getByRole('button',{name:'Tutup panduan Cara Main'}).click();
 console.log('strategy help keyboard/reopen PASS');
 if(await page.evaluate(()=>!!window.app)) {
 await page.getByRole('link',{name:'Mod Junior',exact:true}).click();
 const junior=page.locator('.junior-dialog');await junior.waitFor({state:'visible'});
 await junior.getByRole('button',{name:'Cara Main',exact:true}).click();
 assert.equal(await junior.getByLabel('Panduan mod').inputValue(),'junior');
 await page.keyboard.press('Escape');assert.equal(await junior.isVisible(),true);
 await junior.getByRole('button',{name:/Misi Banjir/}).click();await junior.getByRole('button',{name:'Mula misi',exact:true}).click();
 assert.ok((await junior.locator('#junior-play-hint').innerText()).includes('Pilih satu jawapan'));
 await junior.getByRole('button',{name:'Ke pusat pemindahan di tempat tinggi',exact:true}).click();
 assert.ok((await junior.locator('#junior-play-hint').innerText()).includes('Bagus'));
 await junior.getByRole('link',{name:/Kembali ke Urban Hero/}).click();await junior.waitFor({state:'hidden'});assert.equal(await junior.isVisible(),false);
 console.log('integrated Junior nested help, correct-answer hint and return PASS');
 }
 await page.goto('http://127.0.0.1:4174/?lab');await page.waitForFunction(()=>window.app || document.body.textContent.includes('Failed to start'),null,{timeout:90000});
 assert.equal(await page.evaluate(()=>!!window.app),true,'lab app starts with WebGL');
 await page.getByRole('button',{name:'Cara Main',exact:true}).click();assert.equal(await page.getByLabel('Panduan mod').inputValue(),'lab');
 const paused=await page.evaluate(()=>window.app?.paused);await page.keyboard.press('p');assert.equal(await page.evaluate(()=>window.app?.paused),paused);
 await page.keyboard.press('Escape');console.log('lab help and shortcut isolation PASS');
 for(const width of [360,390]) {
 await page.setViewportSize({width,height:780});
 for(const route of ['/','/?lab','/junior.html']) {
 await page.goto('http://127.0.0.1:4174'+route);await page.getByRole('button',{name:'Cara Main',exact:true}).waitFor({state:'visible',timeout:90000});
 const launch=page.getByRole('button',{name:'Cara Main',exact:true});const lb=await launch.boundingBox();console.log('mobile launcher',width,route,lb);assert.ok(lb.x>=0&&lb.x+lb.width<=width+1,'launcher in viewport');if(route==='/'){const header=await page.locator('.command-bar').boundingBox();const brief=await page.locator('.mission-panel--brief').boundingBox();assert.ok(lb.y+lb.height<=header.y+header.height,'button inside header');assert.ok(header.y+header.height<=brief.y,'header does not overlap brief');}await launch.click();
 const bounds=await page.locator('dialog.player-guide').boundingBox();assert.ok(bounds.x>=0 && bounds.x+bounds.width<=width+1);
 await page.getByLabel('Panduan mod').selectOption('lab');
 assert.equal(await page.locator('dialog.player-guide').evaluate(e=>e.scrollWidth<=e.clientWidth),true);
 await page.getByRole('button',{name:'Tutup panduan Cara Main'}).click();
 }
 }
 console.log('360/390 mobile dialog layouts PASS');
 const touch=await browser.newContext({viewport:{width:390,height:780},hasTouch:true,isMobile:true});
 const touchPage=await touch.newPage();touchPage.on('pageerror',e=>errors.push(e.message));
 await touchPage.goto('http://127.0.0.1:4174/junior.html');
 await touchPage.getByRole('button',{name:'Cara Main',exact:true}).tap();
 assert.equal(await touchPage.getByLabel('Panduan mod').inputValue(),'junior');
 await touchPage.getByRole('button',{name:'Tutup panduan Cara Main'}).tap();
 await touchPage.getByRole('button',{name:/Misi Banjir/}).tap();
 await touchPage.getByRole('button',{name:'Mula misi',exact:true}).tap();
 await touchPage.getByRole('button',{name:'Ke pusat pemindahan di tempat tinggi',exact:true}).tap();
 assert.ok((await touchPage.locator('#junior-play-hint').innerText()).includes('Bagus'));
 await touch.close();console.log('Junior touch emulation PASS');
 assert.deepEqual(errors,[]); console.log('No page errors');
} finally {await browser?.close();server.close();}
