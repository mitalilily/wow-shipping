import {shippingBenefits} from '../../content/shipping-support';
import {ShippingGlyph} from './ShippingGlyph';
import {refreshSupportLayout} from './supportLayout';

export function WhyChooseWOW() {
  return <section className="wow-choice wow-section" id="why-wow" aria-labelledby="choice-title">
    <div className="wow-choice-intro">
      <p className="wow-eyebrow">WHY CHOOSE WOW</p>
      <h2 id="choice-title">Good shipping.<br/><span>Personal attention.</span></h2>
      <p>A parcel carries more than its contents. It can carry a deadline, a customer promise or a little piece of home. We help you work through the details that matter.</p>
      <div className="wow-choice-reach"><img src="/assets/wow/brand/emblem-small.webp" alt="" width="44" height="44" loading="lazy"/><div><strong>From your doorstep to your destination.</strong><span>PAN India · 150+ countries worldwide</span></div></div>
      <a className="wow-text-link" href="/contact/" data-barba-prevent="all">Talk through your shipment <span aria-hidden="true">↗</span></a>
    </div>
    <div className="wow-choice-list">{shippingBenefits.map((benefit,index)=><details key={benefit.icon} open={index===0?true:undefined} onToggle={refreshSupportLayout}>
      <summary><span className="wow-choice-icon"><ShippingGlyph kind={benefit.icon}/></span><span><small>{benefit.label}</small><strong>{benefit.title}</strong></span><span className="wow-disclosure-mark" aria-hidden="true">+</span></summary>
      <div className="wow-choice-answer"><p>{benefit.description}</p><p className="wow-choice-prompt">{benefit.prompt}</p></div>
    </details>)}</div>
  </section>;
}
