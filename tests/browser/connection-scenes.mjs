import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const origin=process.env.TEST_ORIGIN||'https://wow-shipping.onrender.com';
const output='reference/wow/connection-scenes';await fs.mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const results=[];
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function cleanScreenshot(page,locator,path){
 await page.evaluate(()=>document.activeElement?.blur());
 const style=await page.addStyleTag({content:'.wow-header,.wow-skip-link,.cursor{visibility:hidden!important}'});
 await locator.screenshot({path});await style.evaluate(e=>e.remove());
}
try {
 for(const [route,width,height]of [['about',1440,900],['contact',1440,900],['about',390,844],['contact',390,844]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(`${origin}/${route}/`,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   if(route==='about'){assert.match(await page.locator('.wow-about-based').innerText(),/Mohali and Delhi/);const hero=page.locator('.wow-about-vehicle .wow-freight-asset');await hero.scrollIntoViewIfNeeded();await hero.locator('img').evaluate(e=>e.decode());assert.equal(await hero.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0),true)}
   const root=page.locator('.wow-shipment-story'),stage=root.locator('.wow-story-stage');
   assert.equal(await stage.evaluate(e=>getComputedStyle(e).position),'sticky');
   assert.ok(await stage.evaluate(e=>e.getBoundingClientRect().height<innerHeight*.8),'Media stage remains compact');
   for(let chapter=0;chapter<3;chapter++){
    const step=root.locator('.wow-story-step').nth(chapter);
    const top=await step.evaluate(e=>e.getBoundingClientRect().top+scrollY);
    await page.evaluate(({top,width})=>scrollTo(0,top-(width<768?340:180)),{top,width});
    await page.waitForTimeout(1100);
    await page.waitForFunction(({selector,chapter})=>Number(document.querySelector(selector)?.dataset.activeChapter)===chapter,{selector:`#${route}-journey .wow-story-stage`,chapter},{timeout:7000});
    const visible=root.locator('.wow-story-scene.is-active .wow-freight-float');
    assert.ok(await visible.locator('img').evaluate(e=>e.complete&&e.naturalWidth>0));
    const box=await visible.boundingBox();assert.ok(box&&box.y<height&&box.y+box.height>72,'Current asset is on screen at each chapter');
    const before=await visible.evaluate(e=>getComputedStyle(e).transform);await page.waitForTimeout(500);const after=await visible.evaluate(e=>getComputedStyle(e).transform);assert.notEqual(before,after,'The asset has active motion');
    await page.screenshot({path:`${output}/${route}-${width}-${chapter}.png`});
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
   results.push({route,width,passed:true,errors});
  }catch(error){results.push({route,width,passed:false,error:String(error),errors});process.exitCode=1;await page.screenshot({path:`${output}/${route}-${width}-failure.png`})}
  console.log(JSON.stringify(results.at(-1)));await page.close();
 }
 for(const [width,height,reduced]of [[1440,900,false],[390,844,false],[320,740,true]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto(`${origin}/about/`,{waitUntil:'networkidle'});const work=page.locator('.wow-work-with-us');await work.scrollIntoViewIfNeeded();await page.mouse.move(2,2);await page.evaluate(()=>document.activeElement?.blur());
   if(!reduced){const before=await work.locator('.wow-work-trigger[aria-expanded=true]').innerText();await page.waitForTimeout(6800);const after=await work.locator('.wow-work-trigger[aria-expanded=true]').innerText();assert.notEqual(before,after,'Visible panels advance automatically');await work.getByRole('button',{name:'Pause motion'}).click();}
   else assert.equal(await work.locator('.wow-work-play').count(),0);
   for(let panel=0;panel<4;panel++){
    const button=work.locator('.wow-work-trigger').nth(panel);await button.click();await page.waitForTimeout(reduced?100:850);
    assert.equal(await button.getAttribute('aria-expanded'),'true');assert.equal(await work.locator('.wow-work-trigger[aria-expanded=true]').count(),1);
    assert.equal(await button.locator('span').evaluate(e=>getComputedStyle(e).rotate),'0deg','Open panel label stays upright');
    const content=work.locator('.wow-work-content').nth(panel);assert.equal(await content.getAttribute('aria-hidden'),'false');
    await content.locator('img').evaluate(e=>e.decode());assert.ok(await content.locator('img').evaluate(e=>e.naturalWidth>0));
    if(!reduced)assert.equal(await content.locator('.wow-freight-float').evaluate(e=>getComputedStyle(e).animationPlayState),'paused');
    await cleanScreenshot(page,work,`${output}/work-${width}-${panel}.png`);
   }
   const overflow=await work.evaluate(e=>[...e.querySelectorAll('h2,h3,p,button')].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>innerWidth+.5)}).map(n=>n.textContent));assert.deepEqual(overflow,[]);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
   if(reduced){const motion=await work.locator('.wow-freight-float').first().evaluate(e=>getComputedStyle(e).animationName);assert.equal(motion,'none')}
   results.push({route:'work-panels',width,reduced,passed:true,errors});
  }catch(error){results.push({route:'work-panels',width,reduced,passed:false,error:String(error),errors});process.exitCode=1;await page.screenshot({path:`${output}/work-${width}-failure.png`})}
  console.log(JSON.stringify(results.at(-1)));await page.close();
 }
 const page=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(origin,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__WOW_RUNTIME__?.ready,null,{timeout:60000});
  const top=await page.locator('#by-sea .wow-sea-gateways').evaluate(e=>e.getBoundingClientRect().top+scrollY);
  for(let y=0;y<top;y+=650){await page.evaluate(y=>window.__WOW_RUNTIME__.lenis.scrollTo(y,{immediate:true,force:true}),y);await wait(60)}
  const currentTop=await page.locator('#by-sea .wow-sea-gateways').evaluate(e=>e.getBoundingClientRect().top+scrollY);
  await page.evaluate(y=>window.__WOW_RUNTIME__.lenis.scrollTo(y,{immediate:true,force:true}),currentTop-200);await page.waitForTimeout(1300);
  const gateways=page.locator('#by-sea .wow-sea-gateways');assert.equal(await gateways.locator('a').count(),2);assert.match(await gateways.innerText(),/Mundra Port/);assert.match(await gateways.innerText(),/Nhava Sheva/);
  assert.equal(await gateways.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(10, 32, 67)','Port labels have a readable surface over the ocean');
  const rect=await gateways.boundingBox();assert.ok(rect&&rect.y+rect.height>88&&rect.y<900,'Ports are visible in the sea chapter');
  await page.screenshot({path:`${output}/sea-1440.png`});
  assert.match(await page.locator('.wow-choice-reach strong').innerText(),/From your doorstep to your destination/);assert.deepEqual(errors,[]);results.push({route:'sea',width:1440,passed:true,errors});
 }catch(error){results.push({route:'sea',width:1440,passed:false,error:String(error),errors});process.exitCode=1}
 console.log(JSON.stringify(results.at(-1)));await page.close();
}finally{await browser.close();await fs.writeFile(`${output}/results.json`,JSON.stringify(results,null,2))}
