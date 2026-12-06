import {useEffect,useRef,useState} from 'react';
import {LogisticsScene,type LogisticsKind} from './LogisticsScene';

export type FreightKind='cargo'|'road'|'air'|'sea';

/** Animate the existing branded artwork only while its scene is on screen. */
export function AnimatedFreight({src,kind,alt='',active=true,scene}:{src:string;kind:FreightKind;alt?:string;active?:boolean;scene?:LogisticsKind}) {
  const root=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{rootMargin:'40px'});
    if(root.current)observer.observe(root.current);
    return()=>observer.disconnect();
  },[]);
  return <div ref={root} className={`wow-freight-asset wow-freight-asset-${kind}${active&&visible?' is-moving':''}`}>
    {(scene||kind==='cargo')?<LogisticsScene kind={scene||'parcel'} moving={active&&visible}/>:<><span className="wow-freight-trail" aria-hidden="true"/>
    <div className="wow-freight-float"><img src={src} alt={alt} loading="lazy" decoding="async"/></div>
    <span className="wow-freight-ground" aria-hidden="true"/></>}
  </div>;
}
