import {useEffect,useRef,useState} from 'react';
import {LogisticsScene,type LogisticsKind} from '../components/shared/LogisticsScene';
const chapters:[string,string,string,LogisticsKind][]=[
 ['DOORSTEP PICKUP','Collected at your door.','Personal parcels and business dispatches start with the same conversation: what are you sending, where is it going, and when is it ready?','van'],
 ['INSIDE THE SORTING HUB','Sorted for the next leg.','Shipment details connect each parcel to its next stop. Scan, sort and dispatch make a long journey a series of clear handovers.','hub'],
 ['ONWARD CONNECTIONS','Across India. And beyond.','From road movements to sea and air connections, the next leg is planned around your parcel and destination.','dispatch'],
];
export function DoorstepJourney({finale=false}:{finale?:boolean}){
 const root=useRef<HTMLElement>(null),[active,setActive]=useState(0),[visible,setVisible]=useState(false);
 const steps=finale?[["THE FINAL MILE","Their door. Your promise, delivered.","The journey comes back to a person. From a business dispatch to a parcel for someone you love, every handover has somewhere important to be.",'door'] as const]:chapters;
 useEffect(()=>{const nodes=root.current?.querySelectorAll('.door-step');if(!nodes)return;const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting)setActive(Number((entry.target as HTMLElement).dataset.index))})},{rootMargin:'-30% 0px -35% 0px'});nodes.forEach(n=>observer.observe(n));return()=>observer.disconnect()},[]);
 useEffect(()=>{const observer=new IntersectionObserver(entries=>setVisible(entries.some(e=>e.isIntersecting)));if(root.current)observer.observe(root.current);return()=>observer.disconnect()},[]);
 const jump=(index:number)=>{const node=root.current?.querySelectorAll('.door-step')[index];if(!node)return;const rect=node.getBoundingClientRect(),runtime=window.__WOW_RUNTIME__;if(runtime?.lenis){const position=innerWidth<768?(document.querySelector('.body-inner')?.scrollTop||0):scrollY;runtime.lenis.scrollTo(position+rect.top-innerHeight*.16,{duration:1.1})}else node.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});setActive(index)};
 return <section ref={root} className={`door-journey${finale?' door-finale':''}`} aria-label={finale?'The final delivery':'From doorstep pickup to onward dispatch'}>
 <div className="door-journey-head"><span className="wow-eyebrow">{finale?'BACK TO WHAT MATTERS':'EVERY HANDOVER HAS A PURPOSE'}</span><span>ILLUSTRATIVE SHIPMENT JOURNEY</span></div>
 <div className="door-journey-layout"><div className="door-stage"><div className="door-scenery"><span className="door-scenery-orbit"/>{steps.map((s,i)=><div key={s[0]} className={`door-scene${i===active?' is-active':''}`}><LogisticsScene kind={s[3]} moving={i===active&&visible}/></div>)}<div className="door-live-label"><span/>{steps[active][0]}</div></div>{!finale&&<nav aria-label="Pickup journey chapters">{steps.map((s,i)=><button key={s[0]} type="button" aria-pressed={i===active} onClick={()=>jump(i)}><span>0{i+1}</span>{['Pickup','Sort','Connect'][i]}</button>)}</nav>}</div>
 <div className="door-steps">{steps.map((s,i)=><article className={`door-step${active===i?' is-active':''}`} data-index={i} key={s[0]}><p className="wow-eyebrow">{s[0]}</p><h2>{s[1]}</h2><p>{s[2]}</p><a href={finale?'/contact/':'/tracking/'} className="wow-text-link" data-barba-prevent="all">{finale?'Plan your next shipment':'Follow your shipment'} ↗</a>{!finale&&<div className="door-step-meta">{i===0?'YOUR DOOR · OUR STARTING POINT':i===1?'SCAN / SORT / DISPATCH':'ROAD / SEA / AIR'}</div>}</article>)}</div></div>
 </section>;
}
