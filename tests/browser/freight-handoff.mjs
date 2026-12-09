import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.TEST_ORIGIN||'http://127.0.0.1:4174';
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
for(const [width,height] of [[1440,900],[870,668],[390,844],[320,645]]){
 const mobile=width<768;
 const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile});
 const errors=[]; page.on('pageerror',e=>errors.push(e.stack));
 const jump=async y=>{await page.evaluate(y=>window.__WOW_RUNTIME__.lenis.scrollTo(Math.max(0,y),{immediate:true,force:true}),y);await page.waitForTimeout(65)};
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.__WOW_RUNTIME__?.ready,null,{timeout:60000});
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 await page.waitForTimeout(650);
 assert.equal(await page.locator('.home-hero-label').count(),0);
 assert.ok(await page.locator('h1').evaluate(e=>e.textContent.includes('Anywhere In The World.')));
 const section=await page.locator('#services').evaluate(e=>Math.round(e.getBoundingClientRect().top));
 // Jump over the initialization threshold to exercise the first fast scroll.
 await jump(section+Math.round(height*2.7));
 await page.waitForTimeout(200);
 const positions=await page.evaluate(()=>window.__WOW_RUNTIME__.ScrollTrigger.getAll()
   .filter(trigger=>trigger.trigger?.closest('#services')&&trigger.end>trigger.start)
   .map(trigger=>({
     start:trigger.start,
     end:trigger.end,
     targets:trigger.animation?.getChildren?.().slice(0,2).flatMap(tween=>tween.targets?.()??[]),
   })).map(({start,end,targets})=>({start,end,targets:targets?.map(element=>element?.className)})));
 const handoff=positions.find(t=>t.targets?.some(s=>typeof s==='string' && s.split(' ').includes(mobile?'home-service-mb-truck-stick':'home-service-stick')));
 assert.ok(handoff,JSON.stringify(positions));
 const at=mobile?handoff.end:handoff.start;
 const roadTarget=mobile ? await page.locator('.home-service-mb-truck-wrap').evaluate(el=>{const top=el.getBoundingClientRect().top+document.querySelector('.body-inner').scrollTop;return [top+el.offsetHeight*.36,top+el.offsetHeight*.81]}) : [];

 const stage=()=>page.evaluate(mobile=>{
   const main=document.querySelector(mobile?'.home-service-mb':'.home-service-first-screen');
   const canvas=[...main.querySelectorAll(mobile?'.home-service-mb-crane-sq':'.home-service-crane-sq')];
   const shown=e=>{const s=getComputedStyle(e); return s.visibility==='visible'&&parseFloat(s.opacity)>.05&&s.display!=='none'};
   const container=document.querySelector(mobile?'.home-service-mb-truck.truck-body':'.home-service-truck-cont');
   return {state:main.className,canvas:canvas.map(shown),container:shown(container),road:mobile?shown(main.querySelector('.wow-mobile-truck-lane')):null};
 },mobile);
 for(let i=0;i<3;i++){
   await jump(at-height*.40);
   const before=await stage();
   assert.ok(!before.state.includes(mobile?'is-mobile-truck-loaded':'is-truck-handoff'),JSON.stringify(before));
   assert.ok(before.canvas.filter(Boolean).length<=1,JSON.stringify(before));
   await jump(at+height*.42);
   const after=await stage();
   assert.ok(after.state.includes(mobile?'is-mobile-truck-loaded':'is-truck-handoff'),JSON.stringify(after));
   assert.ok(!after.canvas.some(Boolean),JSON.stringify(after));
   assert.ok(after.container,'The loaded container stays visible after the crane exits');
   if(mobile)assert.ok(after.road,JSON.stringify(after));
 }
 for(const point of roadTarget){
   if(point<=at)continue;
   await jump(point);
   const geometry=await page.evaluate(()=>{
      const truck=document.querySelector('.home-service-mb-truck.truck-body').getBoundingClientRect();
      const lane=document.querySelector('.wow-mobile-truck-lane');const road=lane.getBoundingClientRect();
      return {truck:[truck.left,truck.right,truck.top,truck.bottom],road:[road.left,road.right,road.top,road.bottom],color:getComputedStyle(lane).backgroundColor};
   });
   assert.ok(geometry.road[0]<geometry.truck[0]&&geometry.road[1]>geometry.truck[1],JSON.stringify(geometry));
   assert.match(geometry.color,/37, 44, 49/);
 }
 if(!mobile){
   const roadEnd=await page.evaluate(()=>Math.max(...window.__WOW_RUNTIME__.ScrollTrigger.getAll()
     .filter(trigger=>trigger.trigger?.classList.contains('home-service-second-screen'))
     .map(trigger=>trigger.end)));
   assert.ok(Number.isFinite(roadEnd));
   await jump(roadEnd+height*.06);
   await page.locator('.home-service-third-screen.is-road-live .wow-road-brief').waitFor({state:'visible'});
   assert.equal(await page.locator('.home-service-main .home-service-text-wrap').evaluate(e=>getComputedStyle(e).visibility),'hidden');
 }
 await page.setViewportSize({width:width+8,height:height-55});await page.waitForTimeout(800);
 // Re-enter after changing the viewport height, as with a phone browser toolbar.
 await jump(section-height*.35);await jump(at+height*.55);
 assert.deepEqual(errors,[]);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 console.log(`${width}px freight handoff and fast scroll passed`);
 await page.close();
}
}finally{await browser.close()}
