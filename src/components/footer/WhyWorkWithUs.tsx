import {useEffect,useRef,useState} from 'react';
import {media} from '../../content/site';
import {AnimatedFreight} from '../shared/AnimatedFreight';
import {refreshSupportLayout} from '../shared/supportLayout';

const panels=[
  {label:'Doorstep pickup',title:'The first mile. Made personal.',copy:'Tell us what you’re sending. We’ll help confirm pickup options, parcel details and the right next step.',tag:'YOUR DOOR → THE JOURNEY',image:media.truck,kind:'road'},
  {label:'Connected journeys',title:'Road. Sea. Air. A way forward.',copy:'Domestic dispatches and international connections, planned around your contents and destination.',tag:'PAN INDIA · 150+ COUNTRIES',image:media.ship,kind:'sea'},
  {label:'People who help',title:'A conversation, at every step.',copy:'From documentation questions to a shipment update, reach our team directly when you need a clearer answer.',tag:'PERSONAL PARCELS + BUSINESS SHIPMENTS',image:media.container,kind:'cargo'},
  {label:'Beyond borders',title:'From your doorstep to theirs.',copy:'Bring the destination. We’ll help you explore the practical details of getting your shipment there.',tag:'DOOR TO DOOR · DOMESTIC + INTERNATIONAL',image:media.plane,kind:'air'},
] as const;

export function WhyWorkWithUs(){
  const root=useRef<HTMLElement>(null);
  const [selected,setSelected]=useState(0),[visible,setVisible]=useState(false),[paused,setPaused]=useState(false),[engaged,setEngaged]=useState(false);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{const query=matchMedia('(prefers-reduced-motion: reduce)');const change=()=>setReduced(query.matches);query.addEventListener('change',change);return()=>query.removeEventListener('change',change)},[]);
  useEffect(()=>{const observer=new IntersectionObserver(entries=>setVisible(entries.some(entry=>entry.isIntersecting)),{threshold:.2});if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{if(!visible||paused||engaged||reduced)return;const timer=setTimeout(()=>setSelected(previous=>(previous+1)%panels.length),6000);return()=>clearTimeout(timer)},[selected,visible,paused,engaged,reduced]);
  useEffect(refreshSupportLayout,[selected]);
  return <section ref={root} className="wow-work-with-us" aria-labelledby="work-title" onMouseEnter={()=>setEngaged(true)} onMouseLeave={()=>{if(!root.current?.contains(document.activeElement))setEngaged(false)}} onFocusCapture={()=>setEngaged(true)} onBlurCapture={event=>{if(!event.currentTarget.contains(event.relatedTarget))setEngaged(false)}}>
    <div className="wow-work-heading"><div><p className="wow-eyebrow">WHY WORK WITH US</p><h2 id="work-title">A little more care.<br/><span>At every connection.</span></h2></div><div className="wow-work-heading-end"><p>Your shipment has a destination.<br/>Our job is to help you get there.</p>{!reduced&&<button type="button" className="wow-work-play" aria-pressed={paused} onClick={()=>setPaused(previous=>!previous)}>{paused?'Play motion':'Pause motion'} <span aria-hidden="true">{paused?'▷':'Ⅱ'}</span></button>}</div></div>
    <div className="wow-work-panels">{panels.map((panel,index)=><article key={panel.label} className={`wow-work-panel${selected===index?' is-open':''}`}>
      <button type="button" className="wow-work-trigger" aria-expanded={selected===index} aria-controls={`wow-work-content-${index}`} onClick={()=>setSelected(index)}><span>{panel.label}</span><b aria-hidden="true">{selected===index?'−':'+'}</b></button>
      <div id={`wow-work-content-${index}`} className="wow-work-content" aria-hidden={selected!==index}><div className="wow-work-panel-copy"><p className="wow-eyebrow">{panel.tag}</p><h3>{panel.title}</h3><p>{panel.copy}</p></div><AnimatedFreight src={panel.image} kind={panel.kind} active={selected===index&&!paused&&!reduced} scene={index===0?'van':index===2?'support':undefined}/><span className="wow-work-panel-note">WOW SHIPPINGS · FROM PICKUP TO DELIVERY</span></div>
    </article>)}</div>
  </section>;
}
