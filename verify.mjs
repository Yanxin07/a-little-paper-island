import {chromium} from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
await fs.mkdir('frames',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,acceptDownloads:true});
const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
const response=await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});assert.equal(response.status(),200);
await page.waitForFunction(()=>window.island?.ready,null,{timeout:60000});assert.equal(await page.locator('#loading').isVisible(),false);checks.push('HTTP 200; Three.js mounted; loading dismissed');
await page.evaluate(()=>{__papercraft.restart();__papercraft.step(.4);});await page.screenshot({path:'frames/midrise.png'});
await page.evaluate(()=>__papercraft.step(3.6));await page.screenshot({path:'frames/desktop.png'});
await page.getByRole('button',{name:'夕阳',exact:false}).click();await page.evaluate(()=>__papercraft.step(2));assert.ok((await page.evaluate(()=>island.state.sun))>.99);assert.equal(await page.locator('#sunset').getAttribute('aria-pressed'),'true');await page.screenshot({path:'frames/sunset.png'});checks.push('Morning/sunset lighting changes and accessible pressed state');
await page.locator('#morning').click();await page.evaluate(()=>__papercraft.step(2));
await page.mouse.move(1000,500);await page.mouse.down();await page.mouse.move(820,540,{steps:10});await page.mouse.up();await page.evaluate(()=>__papercraft.step(1));assert.ok((await page.evaluate(()=>island.state.angle))>25);await page.screenshot({path:'frames/rotated.png'});checks.push('Pointer drag rotates the real 3D camera');
await page.mouse.wheel(0,-250);await page.evaluate(()=>__papercraft.step(1));assert.ok((await page.evaluate(()=>island.state.zoom))<98);checks.push('Wheel zoom changes camera distance');
await page.locator('#reset').click();await page.evaluate(()=>__papercraft.step(4));assert.equal((await page.evaluate(()=>island.state)).angle,0);checks.push('Reset replays paper unfolding and resets camera');
await page.locator('#wind').click();const w=await page.evaluate(()=>island.state);assert.ok(w.gustAt>=4);checks.push('Wind button starts a gust');
// 四季切换:12 次连点,对象数量稳定
const seq=['summer','autumn','winter','spring','summer','autumn','winter','spring','summer','autumn','winter','spring'];
for(const s of seq){await page.evaluate(k=>island.setSeason(k),s);await page.evaluate(()=>__papercraft.step(.4));}
await page.evaluate(()=>__papercraft.step(1.4));
const st12=await page.evaluate(()=>island.state);assert.equal(st12.pieces,141);assert.equal(st12.season,'spring');assert.equal(st12.ripples,0);checks.push('12 rapid season switches keep piece count stable (141 hinges, no leftovers)');
// 四季同机位截图与色差
const seasonCams={};
for(const s of ['spring','summer','autumn','winter']){
  await page.evaluate(k=>island.setSeason(k),s);
  await page.evaluate(()=>__papercraft.step(1.4));
  await page.screenshot({path:`frames/season-${s}.png`});
  seasonCams[s]=await page.evaluate(()=>island.state.groundMap);
}
assert.equal(new Set(Object.values(seasonCams)).size,4);checks.push('Four seasons produce four distinct ground textures at the same camera');
// 冬季薄冰区不产生水波,未冻结水面仍可
await page.evaluate(()=>island.setSeason('winter'));
await page.evaluate(()=>__papercraft.step(1));
const coord=await page.evaluate(()=>{const p=__papercraft.camera.position.clone().set(1.6,0,0).project(__papercraft.camera);return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2};});await page.mouse.click(coord.x,coord.y);assert.equal(await page.evaluate(()=>island.state.ripples),3);await page.evaluate(()=>__papercraft.step(.6));await page.screenshot({path:'frames/ripple.png'});checks.push('Clicking the projected creek creates three ripple rings');
const downloadPromise=page.waitForEvent('download');await page.locator('#save').click();const download=await downloadPromise;await download.saveAs('frames/saved-island.png');const png=await fs.readFile('frames/saved-island.png');assert.ok(png.byteLength>40000);checks.push('Save downloads a nonempty PNG');
await page.setViewportSize({width:390,height:844});await page.reload({waitUntil:'networkidle'});await page.waitForFunction(()=>window.island?.ready);await page.evaluate(()=>{__papercraft.restart();__papercraft.step(4);});await page.screenshot({path:'frames/mobile.png'});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);for(const id of ['morning','sunset','wind','reset','save']){const b=await page.locator('#'+id).boundingBox();assert.ok(b.x>=0&&b.x+b.width<=390);}checks.push('390px mobile layout has no overflow; all controls fit');
await page.setViewportSize({width:1440,height:900});await page.goto('http://127.0.0.1:4173/?test',{waitUntil:'networkidle'});await page.waitForFunction(()=>window.island?.ready);await page.evaluate(()=>{__papercraft.restart();__papercraft.step(4);});await page.screenshot({path:'frames/material-test.png'});
assert.deepEqual(errors,[]);checks.push('No JavaScript or browser console errors on desktop, mobile or material test');
const result={passed:true,checks,errors};await fs.writeFile('frames/verification.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
}finally{await browser.close();}
