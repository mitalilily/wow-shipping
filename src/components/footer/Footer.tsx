import {useEffect,useState} from 'react';
import {site} from '../../content/site';
import {BrandMark} from '../shared/BrandMark';
import {ParticleSignature} from './ParticleSignature';
import {WhyWorkWithUs} from './WhyWorkWithUs';
import {SurfaceArt} from '../shared/SurfaceArt';
import {refreshSupportLayout} from '../shared/supportLayout';
export function Footer(){
 const [copyMessage,setCopyMessage]=useState('');
 useEffect(refreshSupportLayout,[copyMessage]);
 const copyAddress=async()=>{try{await navigator.clipboard.writeText(site.location);setCopyMessage('Address copied.')}catch{setCopyMessage('Select the address above to copy it.')}};
 return <footer className="wow-footer wow-resource-footer" data-wow-chapter="arrival">
 <SurfaceArt/>
 <WhyWorkWithUs/>
 <div className="wow-footer-top"><p className="wow-eyebrow">SHIPPING. MADE SIMPLE.</p><span className="wow-footer-arrival"><span/> Here to help.</span></div>
 <div className="wow-footer-shortcuts" aria-label="Shipping shortcuts"><a href="/contact/" data-barba-prevent="all"><strong>Plan your shipment</strong><span>Get a quote and talk through the details.</span><b aria-hidden="true">↗</b></a><a href="/tracking/" data-barba-prevent="all"><strong>Find your next update</strong><span>Start with your AWB or consignment number.</span><b aria-hidden="true">↗</b></a><a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer"><strong>Talk to a person</strong><span>Bring your questions. We’ll help with the next step.</span><b aria-hidden="true">↗</b></a></div>
 <div className="wow-footer-grid">
  <img className="wow-footer-map" src="/assets/images/6a44eec1ed1af2c4c403dfc5_map.png" alt="" aria-hidden="true" loading="lazy"/>
  <div className="wow-footer-company"><a href="/" aria-label="WOW Shippings home" data-barba-prevent="all"><BrandMark/></a><p>{site.companyDescription}</p></div>
  <details className="wow-footer-group" open onToggle={refreshSupportLayout}><summary>Explore <span aria-hidden="true">+</span></summary><nav className="wow-footer-group-content" aria-label="Footer navigation">{site.nav.map(n=><a key={n.href} href={n.href} data-barba-prevent="all">{n.label}</a>)}<a href="/#services" data-barba-prevent="all">Services</a><a href="/#why-wow" data-barba-prevent="all">Why choose WOW</a><a href="/#before-you-send" data-barba-prevent="all">Before you send</a><a href="/#shipping-faq" data-barba-prevent="all">Shipping questions</a></nav></details>
  <details className="wow-footer-group wow-footer-contact" open onToggle={refreshSupportLayout}><summary>Let’s talk shipping <span aria-hidden="true">+</span></summary><div className="wow-footer-group-content"><a href={`mailto:${site.email}`}>{site.email.split('@')[0]}@<wbr/>{site.email.split('@')[1]}</a><a className="wow-footer-external" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={`Contact WOW Shippings at ${site.phone} (opens in a new tab)`}><span>{site.phone}</span><span aria-hidden="true">↗</span></a><a className="wow-footer-external" href={site.businessContact.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={`Contact WOW Shippings at ${site.businessContact.phone} (opens in a new tab)`}><span>{site.businessContact.phone}</span><span aria-hidden="true">↗</span></a><p className="wow-footer-contact-note">New shipment or an existing booking?<br/>Tell us what you need help with.</p></div></details>
  <details className="wow-footer-group wow-footer-location" open onToggle={refreshSupportLayout}><summary>Headquarters <span aria-hidden="true">+</span></summary><div className="wow-footer-group-content"><address>{site.location}</address><div className="wow-footer-address-actions"><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.location)}`} target="_blank" rel="noopener noreferrer">Open directions <span aria-hidden="true">↗</span></a><button type="button" onClick={copyAddress}>Copy address</button></div><span className="wow-footer-copy-status" role="status" aria-live="polite">{copyMessage}</span><p className="wow-footer-note">{site.coverage}</p><span className="wow-eyebrow wow-footer-follow-label">Instagram</span><a className="wow-footer-external" href={site.instagram.href} target="_blank" rel="noopener noreferrer" aria-label="WOW Shippings on Instagram (opens in a new tab)"><span>{site.instagram.handle}</span><span aria-hidden="true">↗</span></a></div></details>
 </div>
 <ParticleSignature/>
 <div className="wow-footer-bottom"><span>© {new Date().getFullYear()} WOW Shippings</span><a href={site.privacy} target="_blank" rel="noopener noreferrer">Privacy policy ↗</a><span>Shipping, with WOW.</span></div>
 </footer>}
