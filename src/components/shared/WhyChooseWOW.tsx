import {useEffect,useState} from 'react';
import {shippingBenefits} from '../../content/shipping-support';
import {ShippingGlyph} from './ShippingGlyph';
import {refreshSupportLayout} from './supportLayout';
import {AnimatedFreight,type FreightKind} from './AnimatedFreight';
import {media} from '../../content/site';
import type {LogisticsKind} from './LogisticsScene';
import {SurfaceArt} from './SurfaceArt';

const visuals:{image:string;kind:FreightKind;caption:string;scene?:LogisticsKind}[]=[
  {image:media.truck,kind:'road',scene:'van',caption:'PICKUP · THE FIRST MILE'},
  {image:media.container,kind:'cargo',scene:'documents',caption:'DETAILS · BEFORE YOU SEND'},
  {image:media.truck,kind:'road',scene:'support',caption:'PEOPLE · EVERY STEP'},
  {image:media.container,kind:'cargo',scene:'scan',caption:'YOUR AWB · YOUR NEXT UPDATE'},
  {image:media.plane,kind:'air',caption:'CONNECTIONS · BEYOND BORDERS'},
];

export function WhyChooseWOW() {
  const [selected,setSelected]=useState(0);
  const benefit=shippingBenefits[selected],visual=visuals[selected];
  useEffect(refreshSupportLayout,[selected]);
  return <section className="wow-choice wow-section" id="why-wow" aria-labelledby="choice-title">
    <SurfaceArt/>
    <div className="wow-choice-intro">
      <p className="wow-eyebrow">WHY CHOOSE WOW</p>
      <h2 id="choice-title">The details matter.<br/><span>So do the people.</span></h2>
      <div className="wow-choice-heading-end"><p>A deadline. A customer promise. A little piece of home. Whatever you’re sending, we help you work through what matters.</p><a className="wow-text-link" href="/contact/" data-barba-prevent="all">Talk through your shipment <span aria-hidden="true">↗</span></a></div>
    </div>
    <div className="wow-choice-explorer"><div className="wow-choice-options" role="group" aria-label="Explore the WOW difference">{shippingBenefits.map((item,index)=><button key={item.icon} type="button" aria-pressed={selected===index} aria-controls="wow-benefit-panel" onClick={()=>setSelected(index)}><ShippingGlyph kind={item.icon}/><span>{item.label}</span><b aria-hidden="true">↗</b></button>)}</div>
      <div className="wow-benefit-panel" id="wow-benefit-panel"><div className="wow-benefit-copy" aria-live="polite" aria-atomic="true"><p className="wow-eyebrow">THE WOW DIFFERENCE</p><h3>{benefit.title}</h3><p>{benefit.description}</p><div className="wow-benefit-note"><ShippingGlyph kind={benefit.icon}/><p>{benefit.prompt}</p></div></div><div className="wow-benefit-visual" aria-hidden="true"><span className="wow-benefit-orbit"/><AnimatedFreight src={visual.image} kind={visual.kind} scene={visual.scene}/><span className="wow-benefit-caption">{visual.caption}</span></div></div>
    </div>
    <div className="wow-choice-reach"><img src="/assets/wow/brand/emblem-small.webp" alt="" width="36" height="36" loading="lazy"/><strong>From your doorstep to your destination.</strong><span>PAN India · 150+ countries worldwide</span></div>
  </section>;
}
