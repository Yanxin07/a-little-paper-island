import {chromium} from 'playwright';
import fs from 'node:fs/promises';
await fs.mkdir('frames',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-webgl','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
await page.goto('http://127.0.0.1:4173',{waitUntil:'networkidle'});
await page.waitForFunction(()=>window.island?.ready,{timeout:60000});
await page.evaluate(()=>{__papercraft.restart();__papercraft.step(3.6);});
const checks=[];
for(const s of ['spring','summer','autumn','winter']){
  await page.evaluate(k=>island.setSeason(k),s);
  await page.evaluate(()=>__papercraft.step(1.4));
  await page.screenshot({path:`frames/final-${s}.png`});
  const st=await page.evaluate(()=>island.state);
  checks.push(`${s}: pieces=${st.pieces}, groundMap=${st.groundMap.slice(0,8)}, seasonPaint=${st.seasonPaintCount}`);
}
const seq=['summer','autumn','winter','spring','summer','autumn','winter','spring','summer','autumn','winter','spring'];
for(const s of seq){await page.evaluate(k=>island.setSeason(k),s);await page.evaluate(()=>__papercraft.step(.4));}
await page.evaluate(()=>__papercraft.step(1.4));
const st12=await page.evaluate(()=>island.state);
checks.push(`12 switches: pieces=${st12.pieces}, season=${st12.season}, ripples=${st12.ripples}`);
const mem0=await page.evaluate(()=>performance.memory?performance.memory.usedJSHeapSize:0);
await page.evaluate(()=>__papercraft.step(60));
const mem1=await page.evaluate(()=>performance.memory?performance.memory.usedJSHeapSize:0);
checks.push(`1min memory delta: ${((mem1-mem0)/1048576).toFixed(2)} MB`);
checks.push(`errors: ${errors.length}`);
await fs.writeFile('frames/seasons-verification.json',JSON.stringify({passed:errors.length===0,checks,errors},null,2));
console.log(JSON.stringify({passed:errors.length===0,checks},null,2));
}finally{await browser.close();}
