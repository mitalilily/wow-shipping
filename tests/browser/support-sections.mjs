import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const origin=process.env.TEST_ORIGIN||'https://wow-shipping.onrender.com';
const directory='reference/wow/support-expansion';
await fs.mkdir(directory,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
const widths=process.argv.slice(2);

async function checkInteractions(page) {
  assert.equal(await page.locator('.wow-directory').evaluate(e=>e.nextElementSibling?.id),'why-wow');
  const benefits=page.getByRole('group',{name:'Explore the WOW difference'});
  assert.equal(await benefits.getByRole('button').count(),5);
  await benefits.getByRole('button',{name:/Quote guidance/}).press('Enter');
  assert.match(await page.locator('.wow-benefit-copy h3').innerText(),/conversation about cost/);
  await benefits.getByRole('button',{name:/Door-to-door support/}).press('Space');
  assert.match(await page.locator('.wow-benefit-copy h3').innerText(),/doorstep/);

  const stories=page.getByRole('group',{name:'Choose a customer story'});
  await stories.getByRole('button',{name:/Neha/}).click();
  assert.match(await page.locator('.wow-featured-story blockquote').innerText(),/guided me/);
  await stories.getByRole('button',{name:/Ravi/}).click();
  assert.match(await page.locator('.wow-featured-story blockquote').innerText(),/customs clearance/);

  const preparation=page.locator('.wow-preparation');
  const checks=preparation.getByRole('checkbox');
  await checks.nth(0).check();await checks.nth(1).check();
  assert.match(await preparation.getByRole('status').innerText(),/2 \/ 4/);
  await preparation.getByRole('button',{name:'Business dispatch',exact:true}).click();
  assert.match(await preparation.locator('h3').innerText(),/customer’s next delivery/);
  assert.match(await preparation.getByRole('status').innerText(),/0 \/ 4/);
  await preparation.getByRole('button',{name:'Personal parcel',exact:true}).click();
  assert.match(await preparation.getByRole('status').innerText(),/2 \/ 4/);
  await checks.nth(2).check();await checks.nth(3).check();
  assert.match(await preparation.locator('.wow-preparation-tip').innerText(),/start the conversation/);
  await preparation.getByRole('button',{name:'International shipment',exact:true}).click();
  assert.match(await preparation.locator('h3').innerText(),/longer journey/);

  const faq=page.locator('.wow-help-centre');
  assert.equal(await faq.locator('details').count(),8);
  await faq.getByRole('button',{name:'Tracking & support',exact:true}).click();
  assert.equal(await faq.locator('details').count(),3);
  assert.match(await faq.locator('summary').first().innerText(),/tracking number/);
  await faq.getByRole('button',{name:'Before sending',exact:true}).click();
  assert.equal(await faq.locator('details').count(),5);
  await faq.getByRole('button',{name:'All questions',exact:true}).click();
  const question=faq.locator('details').nth(1);
  await question.locator('summary').press('Enter');
  assert.equal(await question.evaluate(e=>e.open),true);
  assert.ok(await question.locator('p').isVisible());
  await question.locator('summary').press('Space');
  assert.equal(await question.evaluate(e=>e.open),false);

  const footer=page.locator('.wow-resource-footer');
  const contact=footer.locator('.wow-footer-contact');
  assert.equal(await contact.locator('a[href="https://wa.me/917973546092"]').count(),1);
  assert.equal(await contact.locator('a[href="https://wa.me/918219499211"]').count(),1);
  assert.equal(await footer.locator('a[href="https://www.instagram.com/wowshippings/"]').count(),1);
  assert.match(await footer.locator('address').innerText(),/Sector 105, Emaar Mohali Hills/);
  const directions=new URL(await footer.getByRole('link',{name:/Open directions/}).getAttribute('href'));
  assert.match(directions.searchParams.get('query'),/Mohali, Punjab, India/);
  await footer.getByRole('button',{name:'Copy address',exact:true}).click();
  assert.match(await footer.getByRole('status').innerText(),/Address copied/);
  assert.match(await page.evaluate(()=>window.__copiedAddress),/Sector 105/);
  const explore=footer.locator('details').first();
  await explore.locator('summary').press('Enter');assert.equal(await explore.evaluate(e=>e.open),false);
  await explore.locator('summary').press('Space');assert.equal(await explore.evaluate(e=>e.open),true);
}

async function screenshots(page,width) {
  // Fixed navigation is captured elsewhere; hide it only for element review images.
  await page.addStyleTag({content:'.wow-header,.wow-skip-link,.cursor{visibility:hidden!important}'});
  await page.evaluate(()=>document.activeElement?.blur());
  for(const [selector,name]of [['.wow-customer-stories','stories'],['.wow-choice','why'],['.wow-preparation','preparation'],['.wow-help-centre','questions'],['.wow-resource-footer','footer']]) {
    const element=page.locator(selector);await element.scrollIntoViewIfNeeded();
    await element.locator('img').evaluateAll(async images=>{await Promise.all(images.map(image=>image.decode()))});
    await element.screenshot({path:`${directory}/${width}-${name}.png`});
  }
}

try {
  for(const [width,height]of [[1440,900],[768,1024],[390,844],[320,740]]) {
    if(widths.length&&!widths.includes(String(width)))continue;
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.__copiedAddress=text}}}));
    try {
      await page.goto(origin,{waitUntil:'networkidle',timeout:60000});await page.evaluate(()=>document.fonts.ready);
      await checkInteractions(page);
      for(const selector of ['.wow-choice','.wow-preparation','.wow-help-centre']){
        assert.notEqual(await page.locator(selector).evaluate(e=>getComputedStyle(e).backgroundImage),'none','Enhanced sections retain their gradient surface');
        const art=page.locator(selector).locator(':scope>.wow-surface-art');
        assert.equal(await art.getAttribute('aria-hidden'),'true');assert.equal(await art.evaluate(e=>getComputedStyle(e).pointerEvents),'none');
      }
      if(width<768)for(const selector of ['.wow-preparation','.wow-help-centre'])assert.ok(await page.locator(selector).evaluate(e=>{const children=[...e.children].filter(n=>!n.classList.contains('wow-surface-art')).map(n=>n.getBoundingClientRect());return children[1].top>=children[0].bottom&&Math.abs(children[1].left-children[0].left)<2}),'Phone content stacks in a readable single column');
      const overflow=await page.locator('.wow-customer-stories,.wow-choice,.wow-preparation,.wow-help-centre,.wow-resource-footer').evaluateAll(sections=>sections.flatMap(e=>[...e.querySelectorAll('h2,h3,p,summary,button,label,address,a')].filter(n=>{const r=n.getBoundingClientRect();return r.width>0&&(r.left<-.5||r.right>innerWidth+.5)}).map(n=>n.textContent)));
      assert.deepEqual(overflow,[],'Support content must stay inside the viewport');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      assert.equal(await page.locator('canvas').count(),0,'Reduced motion remains complete without canvases');
      assert.deepEqual(errors,[]);
      if(width===1440||width===390)await screenshots(page,width);
      results.push({width,height,mode:'reduced',passed:true,errors});
    }catch(error){results.push({width,height,mode:'reduced',passed:false,error:String(error),errors});process.exitCode=1;await page.screenshot({path:`${directory}/${width}-failure.png`})}
    console.log(JSON.stringify(results.at(-1)));await page.close();
  }
  // Exercise layout changes after traversing the unchanged normal-motion journey.
  for(const [width,height]of [[1440,900],[390,844]]) {
    if(widths.length&&!widths.includes(String(width)))continue;
    const page=await browser.newPage({viewport:{width,height}});const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    try {
      await page.goto(origin,{waitUntil:'domcontentloaded',timeout:60000});
      await page.waitForFunction(()=>window.__WOW_RUNTIME__?.ready,null,{timeout:60000});
      const top=await page.locator('.wow-customer-stories').evaluate(e=>e.getBoundingClientRect().top+(innerWidth<=767?document.querySelector('.body-inner').scrollTop:scrollY));
      const move=async y=>{await page.evaluate(y=>window.__WOW_RUNTIME__.lenis.scrollTo(y,{immediate:true,force:true}),y);await page.waitForTimeout(120)};
      for(let y=0;y<top;y+=height*.8)await move(y);
      await move(top);assert.ok(await page.locator('.wow-customer-stories h2').isVisible());
      const benefit=page.locator('.wow-choice-options button').nth(2);await benefit.press('Enter');assert.equal(await benefit.getAttribute('aria-pressed'),'true');
      await page.locator('.wow-faq-topics').getByRole('button',{name:'Tracking & support',exact:true}).click();
      await page.locator('.wow-faq-topics').getByRole('button',{name:'All questions',exact:true}).click();
      assert.ok(await page.evaluate(()=>!!window.__WOW_RUNTIME__.ScrollTrigger.getById('wow-aircraft-flight')));
      const footerTop=await page.locator('.wow-resource-footer').evaluate(e=>e.getBoundingClientRect().top+(innerWidth<=767?document.querySelector('.body-inner').scrollTop:scrollY));
      await move(footerTop);
      await page.locator('.wow-resource-footer').getByRole('link',{name:'Shipping questions',exact:true}).click();
      await page.waitForTimeout(600);
      assert.ok(await page.locator('#faq-title').evaluate(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.top<innerHeight*.6}),'Footer shortcut reaches the FAQ heading');
      const flightTop=await page.locator('.wow-flight-section').evaluate(e=>e.getBoundingClientRect().top+(innerWidth<=767?document.querySelector('.body-inner').scrollTop:scrollY));
      await move(flightTop+height*.3);await page.waitForTimeout(1100);
      assert.equal(await page.locator('.wow-flight-copy').evaluate(e=>getComputedStyle(e).opacity),'1');
      assert.ok(await page.locator('.wow-flight-aircraft').evaluate(e=>e.complete&&e.naturalWidth>0));
      await move(0);assert.match(await page.locator('h1').innerText(),/From Your\s+Door/);
      assert.deepEqual(errors,[]);results.push({width,height,mode:'normal',passed:true,errors});
    }catch(error){results.push({width,height,mode:'normal',passed:false,error:String(error),errors});process.exitCode=1;await page.screenshot({path:`${directory}/${width}-normal-failure.png`})}
    console.log(JSON.stringify(results.at(-1)));await page.close();
  }
} finally {await browser.close();await fs.writeFile(`${directory}/results.json`,JSON.stringify(results,null,2))}
