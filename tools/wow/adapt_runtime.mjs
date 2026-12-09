/** Reproducible adaptations; never alter the original archived module bytes. */
import fs from 'node:fs/promises';
import path from 'node:path';
import {siteHostname} from './deployment.mjs';
const root=path.resolve(import.meta.dirname,'../..');
const manifest=JSON.parse(await fs.readFile(path.join(root,'reference/asset-manifest.json'),'utf8'));
const mappings=manifest.filter(a=>a.recoveryStatus==='recovered').map(a=>[a.originalUrl,'/'+a.localPath.replace(/^public\//,'')]).sort((a,b)=>b[0].length-a[0].length);
const source=path.join(root,'public/assets/recovered');const dest=path.join(root,'public/assets/wow-runtime');
await fs.cp(source,dest,{recursive:true});
const list=await fs.readdir(path.join(dest,'chunks'));
const patches=[];
for(const relative of ['main.js',...list.filter(x=>x.endsWith('.js')).map(x=>'chunks/'+x)]){
 const original=path.join(root,'reference/original-assets/recovered',relative);
 let text;try{text=await fs.readFile(original,'utf8')}catch{text=await fs.readFile(path.join(source,relative),'utf8')}
 for(const [a,b]of mappings)text=text.replaceAll(a,b);
 if(relative==='main.js'){
  // The original module filenames stay fixed; refresh the changed frame manifest for returning visitors.
  text=text.replaceAll('./chunks/Home-CZ3JhV-m.js','./chunks/Home-CZ3JhV-m.js?rev=freight-handoff-20261209');
  text=text.replace(/var E\s*=\s*\[[\s\S]*?\];/, `var E=${JSON.stringify([...new Set(['localhost','127.0.0.1','[::1]','wowshippings.com','www.wowshippings.com','wow-shipping.onrender.com',siteHostname])])};`);
  text=text.replaceAll('T.init(e)','void 0');
  // The archived first-load reset can run after the visitor has already scrolled.
  // Keep native scroll position while the optional animation runtime starts.
  if(!text.includes('y(void 0),void 0,G.init(e)'))throw new Error('Inspect initial scroll reset before adapting');
  text=text.replace('y(void 0),void 0,G.init(e)','void 0,G.init(e)');
  if(!text.includes('beforeOnce(e){p.init()')||!text.includes('this.restoreBodyScroll(),s.refresh(),this.oncePlay(e)'))throw new Error('Inspect first-load scroll lifecycle before adapting');
  text=text.replace('beforeOnce(e){p.init()','beforeOnce(e){window.__WOW_START_SCROLL__=window.scrollY,p.init()');
  text=text.replace('this.restoreBodyScroll(),s.refresh(),this.oncePlay(e)','this.restoreBodyScroll(),s.refresh(),window.__WOW_START_SCROLL__>0&&p.lenis?.scrollTo(window.__WOW_START_SCROLL__,{immediate:!0,force:!0}),this.oncePlay(e)');
  const min='Object.values(e).map(e=>new e)';
  const formatted='Object.values(e).map((e) => new e())';
  if(text.includes(min))text=text.replace(min,'Object.entries(e).filter(([k])=>!["Partners","Insight","Faq","Cta","Footer","Testi","Intro"].includes(k)).map(([,v])=>new v)');
  else if(text.includes(formatted))text=text.replace(formatted,'Object.entries(e).filter(([k])=>!["Partners","Insight","Faq","Cta","Footer","Testi","Intro"].includes(k)).map(([,v])=>new v())');
  else throw new Error('Inspect Home controller registry before adapting');
  text+='\nwindow.__WOW_RUNTIME__={gsap:t,ScrollTrigger:s,get lenis(){return p.lenis},get home(){return te.home},get ready(){return !!G.tlLoadMaster&&G.tlLoadMaster.progress()>=1},destroy(){try{I.default.destroy()}catch{}try{te.home.destroy({current:{container:document.querySelector(".main-inner")},next:{container:document.querySelector(".main-inner")}})}catch{}P.destroy();s.getAll().forEach(st=>st.kill());p.lenis?.destroy();document.querySelectorAll("webflow-3d").forEach(el=>el.destroy?.())}};window.__UC_RECONSTRUCTION__=window.__WOW_RUNTIME__;\n';
 }
 if(relative.includes('OceanScene-'))text=text.replaceAll('new URL("/",','new URL("/assets/wow-runtime/",');
 if(relative.includes('vendor-three-'))text=text.replace('i.forEach(function(t){St.get(t).currentProgram.isReady()&&i.delete(t)})','i.forEach(function(t){const p=St.get(t).currentProgram;(!p||p.isReady())&&i.delete(t)})');
 if(relative.includes('Home-')){
  text=text.replace('from"../main.js"','from"../main.js?rev=freight-handoff-20261209"');
  const desktopArrival='find(".home-service-first-screen").get(0),start:"top top+=50%",end:`top+=${f(100,"vh")} top`,scrub:!0';
  const craneFrames='start:`top+=${f(100,"vh")+1} top`,end:`top+=${f(450,"vh")} top`';
  const mobileCargoBackground='e.set($(this.el).find(".home-service-mb-sq-stick-bg"),{autoAlpha:';
  const roadSlide='.from($(this.el).find(".home-service-road-wrap"),{x:f(100,"vw"),duration:1,ease:"none"},"<=0")';
  if(![desktopArrival,craneFrames,mobileCargoBackground,roadSlide].every(anchor=>text.includes(anchor)))throw new Error('Inspect the cargo and road triggers before adapting');
  text=text.replace(desktopArrival,'find(".home-service-first-screen").get(0),start:"top top+=60%",end:"top top-=18%",scrub:!0');
  // Start the crane frames as the static crane hands off, including after resize.
  text=text.replaceAll(craneFrames,'start:"top top-=18%",end:`top+=${f(450,"vh")} top`');
  text=text.replace(mobileCargoBackground+'0})','$(this.el).find(".home-service-mb-sq-stick-inner").addClass("is-truck-handoff"),'+mobileCargoBackground+'0})');
  text=text.replace(mobileCargoBackground+'1})','$(this.el).find(".home-service-mb-sq-stick-inner").removeClass("is-truck-handoff"),'+mobileCargoBackground+'1})');
  // On reinitialization, a from-tween can inherit the previous offscreen position as its destination.
  text=text.replace(roadSlide,'.fromTo($(this.el).find(".home-service-road-wrap"),{x:f(100,"vw")},{x:0,duration:1,ease:"none"},"<=0")');
  const roadTrigger='end:"bottom bottom",scrub:!0,fastScrollEnd:!0';
  const truckTurn='.to($(this.el).find(".home-service-new-truck-rot"),{rotation:90,duration:1,ease:"power1.inOut"})';
  const cabBend='.to($(this.el).find(".home-service-new-truck-inner.only-car"),{rotation:12,duration:.4,ease:"power1.inOut",yoyo:!0,repeat:1},"<=0")';
  const trailerBend='.to($(this.el).find(".home-service-new-truck-inner.container-truck"),{rotation:-12,duration:.4,ease:"power1.inOut",yoyo:!0,repeat:1},"<0.1")';
  if(![roadTrigger,truckTurn,cabBend,trailerBend].every(anchor=>text.includes(anchor)))throw new Error('Inspect the road transition and truck parts before adapting');
  text=text.replace(roadTrigger,roadTrigger+',onUpdate:st=>this.syncRoadCopy(st),onRefresh:st=>this.syncRoadCopy(st)');
  text=text.replace(truckTurn,'.fromTo($(this.el).find(".home-service-new-truck-rot"),{rotation:0},{rotation:90,duration:1,ease:"power1.inOut",immediateRender:!1})');
  text=text.replace(cabBend,'.fromTo($(this.el).find(".home-service-new-truck-inner.only-car"),{rotation:0},{rotation:5,duration:.4,ease:"power1.inOut",yoyo:!0,repeat:1,immediateRender:!1},"<=0")');
  text=text.replace(trailerBend,'.fromTo($(this.el).find(".home-service-new-truck-inner.container-truck"),{rotation:0},{rotation:-4,duration:.4,ease:"power1.inOut",yoyo:!0,repeat:1,immediateRender:!1},"<0.1")');
  for(const [from,to] of [[250,185],[440,320],[450,330]])text=text.replaceAll(`f(${from},"vh")`,`f(${to},"vh")`);
  // Visibility belongs to the current scroll position, including when a refresh skips a callback boundary.
  const desktopHandoff=/onEnter:\(\)=>\{e\.set\(\$\(this\.el\)\.find\("\.home-service-main, \.home-service-truck-cont[^"]+"\)[^]*?removeClass\("active"\)\}\}\}\)/;
  if(!desktopHandoff.test(text))throw new Error('Inspect desktop crane handoff before adapting');
  text=text.replace(desktopHandoff,'onUpdate:st=>this.syncDesktopFreight(st),onRefresh:st=>this.syncDesktopFreight(st)}})');
  // The side-view artwork is replaced by the overhead canvas at one timeline position.
  const turnSwap='.to($(this.el).find(".home-service-truck-cont, .home-service-truck-car, .home-service-truck-wheel"),{autoAlpha:0,duration:0,ease:"none"},"<=.05")';
  if(!text.includes(turnSwap))throw new Error('Inspect the truck rotation swap before adapting');
  text=text.replace(turnSwap,'.fromTo($(this.el).find(".home-service-truck-cont, .home-service-truck-car, .home-service-truck-wheel"),{autoAlpha:1},{autoAlpha:0,duration:0,ease:"none",immediateRender:!1},"<=.05")');
  const desktopScrub='animationScrubDesktop(){';
  text=text.replace(desktopScrub,`syncRoadCopy(st){
    this.el.querySelector(".home-service-third-screen").classList.toggle("is-road-live",st.progress>=.85)
  }
  syncDesktopFreight(st){
    const loaded=st.scroll()>=st.start;
    this.el.querySelector(".home-service-first-screen").classList.toggle("is-truck-handoff",loaded);
    this.el.querySelector(".home-service-second-screen").classList.toggle("is-truck-handoff",loaded);
    $(this.el).find(".home-service-speed-inner").toggleClass("active",loaded&&(!this.tlSpeedometerRemove?.scrollTrigger||st.scroll()<this.tlSpeedometerRemove.scrollTrigger.start))
  }${desktopScrub}`);
  text=text.replace('e.set($(this.el).find(" .home-service-main"),{autoAlpha:0});const a=', 'void 0;const a=');
  // The service copy can stay readable without creating nested ScrollTriggers during a refresh.
  const serviceStart=text.indexOf('Service:class');
  const revealStart=text.indexOf('animationReveal(a){',serviceStart);
  const scrubStart=text.indexOf('animationScrub(){',revealStart);
  if(serviceStart<0||revealStart<0||scrubStart<0)throw new Error('Inspect the service reveal before adapting');
  text=text.slice(0,revealStart)+'animationReveal(){}'+text.slice(scrubStart);
  // The mobile loading and rotating frames use separate canvases so a late frame cannot overwrite the other phase.
  text=text.replace('e&&!this._craneRotateSequence&&(this._craneRotateSequence=new p({canvas:a,',
    'e&&!this._craneRotateSequence&&(this._craneRotateSequence=new p({canvas:this.el.querySelector(".wow-mobile-crane-rotate"),');
  const mobileArrival='end:"bottom bottom",scrub:!0}}),this.tlMoveTruckIn.to($(this.el).find(".home-service-mb-crane-sq")';
  if(!text.includes(mobileArrival))throw new Error('Inspect mobile truck handoff before adapting');
  text=text.replace(mobileArrival,'end:"bottom bottom",scrub:!0,onUpdate:st=>this.syncMobileFreight(st),onRefresh:st=>this.syncMobileFreight(st)}}),this.tlMoveTruckIn.to($(this.el).find(".home-service-mb-crane-sq")');
  text=text.replace('animationScrubMobile(){',`syncMobileFreight(st){
    const scroll=st.scroll(),mobile=this.el.querySelector(".home-service-mb");
    mobile.classList.toggle("is-mobile-truck-loaded",scroll>=(this.tlMoveTruckIn?.scrollTrigger?.end??Infinity));
    mobile.classList.toggle("is-mobile-crane-rotating",scroll>=(this._craneRotateSequence?._st?.start??Infinity))
  }animationScrubMobile(){`);
  const mobileCrane='end:"top top",scrub:!0,onEnter:()=>{e.set($(this.el).find(".home-service-mb-cont-wrap.placeholder")';
  if(!text.includes(mobileCrane))throw new Error('Inspect mobile crane rotation before adapting');
  text=text.replace(mobileCrane,mobileCrane.replace('onEnter:', 'onUpdate:st=>this.syncMobileFreight(st),onRefresh:st=>this.syncMobileFreight(st),onEnter:'));
  // Let the browser wrap the hero words in every viewport.
  for(const selector of ['.home-hero-label .txt','.home-hero-title .heading','.home-hero-desc .txt']){
   const tween=`new m({el:$(this.el).find("${selector}").get(0),isDisableRevert:!0})`;
   if(!text.includes(tween+','))throw new Error(`Inspect the hero text reveal before adapting ${selector}`);
   text=text.replace(tween+',',selector.includes('desc')?`...(t.w>767?[${tween}]:[]),`:'');
  }
  // Keep the India–Africa routes facing the visitor while the globe gently turns.
  const originalTick='this._globePhi+=.0015*e';
  if(!text.includes(originalTick))throw new Error('Inspect globe ticker before adapting');
  text=text.replace(originalTick,`this._wowRouteElapsed=(this._wowRouteElapsed||0)+Math.min(a,50);const wowCycle=this._wowRouteElapsed%60000,wowProgress=Math.min(1,wowCycle/42000),wowIndiaLat=30.7046*Math.PI/180,wowIndiaLng=76.7179*Math.PI/180,wowUsaLat=40.7*Math.PI/180,wowUsaLng=-74*Math.PI/180,wowX=(1-wowProgress)*Math.cos(wowIndiaLat)*Math.cos(wowIndiaLng)+wowProgress*Math.cos(wowUsaLat)*Math.cos(wowUsaLng),wowZ=-(1-wowProgress)*Math.cos(wowIndiaLat)*Math.sin(wowIndiaLng)-wowProgress*Math.cos(wowUsaLat)*Math.sin(wowUsaLng),wowRoutePhi=1.5*Math.PI-Math.atan2(-wowZ,wowX),wowReset=Math.max(0,Math.min(1,(wowCycle-46000)/10000)),wowResetEase=wowReset*wowReset*(3-2*wowReset);this._globePhi=wowCycle>=46000?1.5*Math.PI-wowUsaLng+(1.5*Math.PI-wowIndiaLng-(1.5*Math.PI-wowUsaLng))*wowResetEase:wowRoutePhi;window.__WOW_ROUTE_PROGRESS__=wowCycle>=56000?0:wowProgress;window.__WOW_ROUTE_ACTIVE__=wowCycle<42000`);
  const truckManifest=text.match(/S=JSON\.parse\('(\[[^']+\])'\)/);
  if(!truckManifest)throw new Error('Inspect truck sequence manifest before adapting');
  const truckFrames=JSON.parse(truckManifest[1]);
  truckFrames.forEach((frame,index)=>{frame.hostedUrl=`/assets/wow/brand/truck-sequence/frame_${String(index-index%2).padStart(2,'0')}.webp?brand=navy-orange`});
  text=text.replace(truckManifest[0],`S=JSON.parse('${JSON.stringify(truckFrames)}')`);
 }
 if(relative.includes('my-flights-')){
  const planeAnchor='const lt=new r,ct=new r,dt=new r,gt=new r,ut=';
  if(!text.includes(planeAnchor)||!text.includes('J.update(),k.render(I,K),j.render(I,K)'))throw new Error('Inspect globe projection before adapting aircraft');
  const arcMask='if (vProgress < st || vProgress > en) discard;\\n\\t\\t\\t\\tdiffuseColor.a *= smoothstep(st, en + 0.001, vProgress);';
  if(!text.includes(arcMask))throw new Error('Inspect route shader before keeping the route visible');
  text=text.replace(arcMask,'float pulse = smoothstep(st, st + 0.04, vProgress) * (1.0 - smoothstep(en - 0.04, en, vProgress));\\n\\t\\t\\t\\tdiffuseColor.a *= 0.62 + 0.38 * pulse;');
  const planeMotion=`const wowPlane=n.parentNode?.querySelector('.wow-globe-air-plane'),wowRoute=M.flightsData?.flights?.find(f=>f.status&&f.to==='JFK'),wowFrom=wowRoute&&D(wowRoute.startLat,wowRoute.startLng,1.002),wowTo=wowRoute&&D(wowRoute.endLat,wowRoute.endLng,1.002),wowLift=wowRoute?M.arcAltBase+Math.min(.5,wowFrom.distanceTo(wowTo)*M.arcAltMultiplier):0,wowPosition=new r,wowAhead=new r;function wowArcPoint(progress,target){return target.copy(wowFrom).lerp(wowTo,progress).normalize().multiplyScalar(1.002+4*wowLift*progress*(1-progress))}function wowUpdatePlane(){if(!wowPlane||!wowRoute)return;const progress=window.__WOW_ROUTE_PROGRESS__??0;wowArcPoint(progress,wowPosition);wowArcPoint(Math.min(.999,progress+.008),wowAhead);q.rotation.x=.35+.75*Math.sin(Math.PI*progress);q.updateMatrixWorld(!0);K.updateMatrixWorld();q.localToWorld(wowPosition);q.localToWorld(wowAhead);const inFront=wowPosition.z>.12;wowPosition.project(K);wowAhead.project(K);const width=n.clientWidth,height=n.clientHeight,x=(wowPosition.x+1)*width/2,y=(1-wowPosition.y)*height/2,ax=(wowAhead.x+1)*width/2,ay=(1-wowAhead.y)*height/2;wowPlane.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+Math.atan2(ay-y,ax-x)+'rad)';wowPlane.style.opacity=window.__WOW_ROUTE_ACTIVE__&&inFront&&progress>.015&&progress<.985&&x>0&&x<width&&y>0&&y<height?'1':'0';wowPlane.dataset.route='MOH-JFK'};`;
  text=text.replace(planeAnchor,planeMotion+planeAnchor);
  text=text.replace('J.update(),k.render(I,K),j.render(I,K)','J.update(),wowUpdatePlane(),k.render(I,K),j.render(I,K)');
  const pointsStart=text.indexOf('const[o,i]=await Promise.all([');
  const pointsEnd=text.indexOf(']);if(S)return',pointsStart);
  if(pointsStart<0||pointsEnd<0)throw new Error('Inspect globe sampling before adapting');
  text=text.slice(0,pointsStart)+'const[o,i]=await fetch("/assets/wow/brand/globe-points.json",{cache:"force-cache"}).then(r=>r.json()).then(d=>[{edge:new Float32Array(d.edge)},{fill:new Float32Array(d.fill)}])'+text.slice(pointsEnd+2);
  text=text.replace('q.add(p)}catch(t){}','q.add(p);k.domElement.dataset.landReady="true"}catch(t){console.error("Globe land geometry failed",t)}');
  text=text.replace('M.globeRotationX:.15','M.globeRotationX:.65');
  text=text.replace('pointSize:.005','pointSize:.008');
  text=text.replace('u.textContent=t.country||"N/A",d.appendChild(u)','u.textContent=t.country||"N/A",u.dataset.country=t.country||"",d.appendChild(u)');
  text=text.replace('edgeColor:"#ffffff",fillColor:"#e2e8f0",fillOpacity:.1','edgeColor:"#09254b",fillColor:"#243b56",fillOpacity:.8');
  const atlas=mappings.find(([a])=>a.includes('land-110m.json'))?.[1];if(atlas)text=text.replace(/https:\/\/unpkg\.com\/world-atlas@[^/]+\/land-110m\.json/g,atlas);
  const cities=[
   ['MOH',30.7046,76.7179,'INDIA'],['DXB',25.2048,55.2708,'UAE'],['SIN',1.3521,103.8198,'SINGAPORE'],['LHR',51.5074,-.1278,'UNITED KINGDOM'],['MAD',40.4,-3.7,'SPAIN'],['FCO',41.9,12.5,'ITALY'],['CAI',30.04,31.24,'EGYPT'],['CPT',-33.9,18.42,'SOUTH AFRICA'],['SYD',-33.87,151.2,'AUSTRALIA'],['YYZ',43.65,-79.38,'CANADA'],['JFK',40.7,-74,'USA'],['KHI',24.86,67.01,'PAKISTAN'],['RUH',24.71,46.68,'SAUDI ARABIA'],['BKK',13.76,100.5,'THAILAND'],['CGK',-6.2,106.8,'INDONESIA'],['MNL',14.6,120.98,'PHILIPPINES'],['PEK',39.9,116.4,'CHINA'],['NRT',35.7,139.7,'JAPAN'],['NBO',-1.29,36.82,'KENYA'],
   ['KTM',27.72,85.32,'NEPAL'],['DAC',23.81,90.41,'BANGLADESH'],['CMB',6.93,79.86,'SRI LANKA'],['KUL',3.14,101.69,'MALAYSIA'],['HAN',21.03,105.85,'VIETNAM'],['ICN',37.46,126.44,'SOUTH KOREA'],['TPE',25.03,121.57,'TAIWAN'],['RGN',16.87,96.2,'MYANMAR'],['IST',41.01,28.98,'TURKEY'],['DOH',25.29,51.53,'QATAR'],['MCT',23.59,58.28,'OMAN'],['KWI',29.38,47.98,'KUWAIT'],['THR',35.69,51.39,'IRAN'],['AMM',31.95,35.93,'JORDAN'],['FRA',50.11,8.68,'GERMANY'],['CDG',49.01,2.55,'FRANCE'],['AMS',52.31,4.77,'NETHERLANDS'],['ZRH',47.46,8.55,'SWITZERLAND'],['ATH',37.98,23.73,'GREECE'],['ARN',59.65,17.92,'SWEDEN'],['OSL',59.91,10.75,'NORWAY'],['ADD',8.98,38.8,'ETHIOPIA'],['LOS',6.52,3.38,'NIGERIA'],['CMN',33.37,-7.59,'MOROCCO'],['GRU',-23.55,-46.63,'BRAZIL'],['MEX',19.43,-99.13,'MEXICO'],['EZE',-34.6,-58.38,'ARGENTINA'],['AKL',-36.85,174.76,'NEW ZEALAND']
  ];
  const airports=cities.map(([code,lat,lng,city])=>({text:code,size:1,country:city,city,lat:String(lat),lng:String(lng)}));
  const routeCodes=new Set(['DXB','SIN','LHR','MAD','FCO','CAI','CPT','SYD','YYZ','JFK']);
  const routes=cities.filter(([code])=>routeCodes.has(code)).map(([code,lat,lng],i)=>({type:'flight',order:i+1,from:'MOH',to:code,flightCode:`ILLUSTRATIVE-MOH-${code}`,status:true,startLat:30.7046,startLng:76.7179,endLat:lat,endLng:lng,arcAlt:.15+i*.015}));
  text=text.replace('export{R as i,I as n,k as r,B as t}',`I.airports=${JSON.stringify(airports)};B.flights=${JSON.stringify(routes)};export{R as i,I as n,k as r,B as t}`);
 }
 await fs.writeFile(path.join(dest,relative),text);patches.push(relative);
}
await fs.mkdir(path.join(root,'docs/wow'),{recursive:true});
await fs.writeFile(path.join(root,'docs/wow/runtime-adaptations.json'),JSON.stringify({source:'Original archived production modules; original files preserved',patches,changes:['WOW domain allowlist','Shared React header owns navigation','Only transport controllers are initialized','Local textures and globe data','Shader disposal guard preserved','India-facing globe entry','Runtime lifecycle bridge']},null,2));
console.log('WOW: adapted',patches.length,'runtime modules.');
