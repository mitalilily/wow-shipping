import {ReferenceJourney} from '../motion/ReferenceJourney';
import {DoorstepJourney} from '../motion/DoorstepJourney';
﻿import {PageShell} from '../pages/PageShell';
import {site,media} from '../content/site';
import {CompanyIntro} from '../sections/CompanyIntro/CompanyIntro';
import {Reviews} from '../components/shared/Reviews';
import {CourierDirectory} from '../components/shared/CourierDirectory';
import {ShippingFAQ} from '../components/shared/ShippingFAQ';
import {CallToAction} from '../components/shared/CallToAction';
import {WhyChooseWOW} from '../components/shared/WhyChooseWOW';
import {ShipmentPreparation} from '../components/shared/ShipmentPreparation';
import {SeaGateways} from '../components/shared/SeaGateways';
export default function ReducedMotionHome(){return <PageShell className="wow-static-home"><section className="wow-static-hero"><img src="/assets/images/6a45d26642ae122cd6bead49_Hero-MB.png" alt=""/><div><p className="wow-eyebrow">{site.hero.kicker}</p><h1>{site.hero.lines.map((line,i)=><span key={i}>{line}</span>)}</h1><p className="wow-hero-subheading">{site.hero.subheading}</p><p>{site.hero.description}</p><div className="wow-hero-actions"><a className="wow-button wow-button-light" href="/contact/">GET A QUOTE</a><a className="wow-button wow-button-outline" href="/tracking/">TRACK A SHIPMENT</a></div></div></section><ReferenceJourney/><CompanyIntro/><section className="wow-section wow-static-services" id="services"><p className="wow-eyebrow">OUR SERVICES</p><h2>Every shipment.<br/>A way forward.</h2><div>{site.services.map((s,i)=><article key={s.title}><h3>{s.title}</h3><p>{s.description}</p></article>)}</div></section><section className="wow-static-transport wow-section" aria-label="The shipping journey"><p className="wow-eyebrow">CARGO · ROAD · SEA · AIR</p><div>{[{src:media.truck,name:'On the move'},{src:media.ship,name:'Across connections'},{src:media.plane,name:'New horizons'}].map(x=><figure key={x.name}><img src={x.src} alt={x.name} loading="lazy"/><figcaption>{x.name}</figcaption></figure>)}</div><SeaGateways/></section><DoorstepJourney finale/><Reviews/><CourierDirectory/><WhyChooseWOW/><ShipmentPreparation/><ShippingFAQ/><CallToAction/></PageShell>}
