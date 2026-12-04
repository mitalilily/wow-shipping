import {useEffect,useRef} from 'react';
import {media} from '../content/site';

export function FlightChapter(){
 const root=useRef<HTMLElement>(null);
 useEffect(()=>{
  let disposed=false,release=()=>{};
  const timer=setInterval(()=>{
   if(!window.__WOW_RUNTIME__?.ready)return;
   clearInterval(timer);
   const url='/assets/wow-runtime/chunks/vendor-gsap-GRoENYFU.js';
   void import(/* @vite-ignore */url).then(module=>{
    if(disposed)return;
    const gsap=module.i,mm=gsap.matchMedia();
    const create=(phone:boolean)=>{
     let removeListeners=()=>{};
     const ctx=gsap.context(()=>{
      const scroller=phone?(document.querySelector('.body-inner')||window):window;
      // A fuller cloud bank bridges the ocean seam and clears before the flight copy is read.
      const bridge=gsap.timeline(phone?{paused:true}:{scrollTrigger:{id:'wow-sea-air-atmosphere',trigger:root.current,start:'top bottom+=20%',end:'top 30%',scrub:.6,scroller}});
      bridge.fromTo('.wow-sea-air-bridge',{autoAlpha:0},{autoAlpha:.85,duration:.3,ease:'sine.inOut'},0)
       .to('.wow-sea-air-bridge',{autoAlpha:0,duration:.7,ease:'sine.inOut'},.3)
       .fromTo('.wow-bridge-cloud-left',{xPercent:-8,rotation:-8},{xPercent:-30,rotation:-8,duration:1,ease:'none'},0)
       .fromTo('.wow-bridge-cloud-right',{xPercent:8,rotation:10},{xPercent:30,rotation:10,duration:1,ease:'none'},0)
       .fromTo('.wow-bridge-cloud-centre',{xPercent:-3,yPercent:6,scale:1.04},{xPercent:4,yPercent:-10,scale:1.1,duration:1,ease:'sine.inOut'},0);
      // One timeline owns position, bank, scale and entry opacity: no competing tweens.
      const flight=gsap.timeline(phone?{paused:true}:{scrollTrigger:{id:'wow-aircraft-flight',trigger:root.current,start:'top bottom',end:'bottom bottom',scrub:.9,scroller,invalidateOnRefresh:true}});
      flight.fromTo('.wow-flight-aircraft',{xPercent:phone?-8:-13,yPercent:8,rotation:-7,scale:.94,autoAlpha:0,force3D:true},{xPercent:-2,yPercent:0,rotation:-2,scale:1,autoAlpha:1,duration:.48,ease:'power1.out'},0)
       .to('.wow-flight-aircraft',{xPercent:phone?5:6,yPercent:-2,rotation:1,scale:1.015,duration:.52,ease:'sine.inOut'},.48)
       .fromTo('.wow-flight-cloud-back',{xPercent:6,yPercent:0},{xPercent:-8,yPercent:-9,duration:1,ease:'none'},0)
       .fromTo('.wow-flight-cloud-front',{xPercent:-5,yPercent:5},{xPercent:8,yPercent:-8,duration:1,ease:'none'},0);
      if(phone){
       // The recovered runtime's phone scroller proxy can retain an old Lenis instance.
       // Read the current section geometry without changing that global animation owner.
       const bridgeTo=gsap.quickTo(bridge,'progress',{duration:.45,ease:'power2.out'});
       const flightTo=gsap.quickTo(flight,'progress',{duration:.65,ease:'power2.out'});
       const clamp=(value:number)=>Math.max(0,Math.min(1,value));
       const sync=()=>{
        if(!root.current)return;
        const rect=root.current.getBoundingClientRect(),height=window.innerHeight;
        bridgeTo(clamp((height*1.2-rect.top)/(height*1.4)));
        flightTo(clamp((height-rect.top)/Math.max(1,rect.height)));
       };
       scroller.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync,{passive:true});sync();
       removeListeners=()=>{scroller.removeEventListener('scroll',sync);window.removeEventListener('resize',sync);bridgeTo.tween.kill();flightTo.tween.kill()};
      }
     },root);
     return()=>{removeListeners();ctx.revert()};
    };
    mm.add('(min-width:768px)',()=>create(false));
    mm.add('(max-width:767px)',()=>create(true));
    release=()=>mm.revert();
   });
  },100);
  return()=>{disposed=true;clearInterval(timer);release()};
 },[]);
 return <section ref={root} className="wow-flight-section home-testi-wrap" data-wow-chapter="air" aria-labelledby="flight-title">
  <div className="wow-sea-air-bridge" aria-hidden="true"><div className="wow-bridge-fog"/><img className="wow-bridge-cloud-left" src={media.cloud} alt="" loading="lazy"/><img className="wow-bridge-cloud-centre" src={media.cloud} alt="" loading="lazy"/><img className="wow-bridge-cloud-right" src={media.cloud} alt="" loading="lazy"/></div>
  <div className="wow-flight-stage home-testi">
   <img className="wow-flight-cloud wow-flight-cloud-back" src={media.cloud} alt="" loading="lazy"/>
   <div className="wow-flight-copy"><p className="wow-eyebrow">INTERNATIONAL SHIPPING</p><h2 id="flight-title">GOING<br/><span>FURTHER.</span></h2><p>Explore the options for your<br/>next international shipment.</p><a className="wow-text-link" href="/contact/" data-barba-prevent="all">Discuss your shipment ↗</a></div>
   <img className="wow-flight-aircraft" src={media.plane} alt="WOW Shippings cargo aircraft illustrating international shipping" loading="eager" fetchPriority="low" decoding="async"/>
   <img className="wow-flight-cloud wow-flight-cloud-front" src={media.cloud} alt="" loading="lazy"/>
   <span className="wow-flight-caption">THE SHIPPING STORY / AIR</span>
  </div>
 </section>;
}
