import {site} from '../../content/site';
import {BrandMark} from '../shared/BrandMark';
import {ParticleSignature} from './ParticleSignature';
export function Footer(){return <footer className="wow-footer" data-wow-chapter="arrival">
 <div className="wow-footer-top"><p className="wow-eyebrow">SHIPPING. MADE SIMPLE.</p><span className="wow-footer-arrival"><span/> Here to help.</span></div>
 <div className="wow-footer-grid">
  <img className="wow-footer-map" src="/assets/images/6a44eec1ed1af2c4c403dfc5_map.png" alt="" aria-hidden="true" loading="lazy"/>
  <div className="wow-footer-company"><a href="/" aria-label="WOW Shippings home" data-barba-prevent="all"><BrandMark/></a><p>{site.companyDescription}</p></div>
  <nav aria-label="Footer navigation"><span className="wow-eyebrow">Explore</span>{site.nav.map(n=><a key={n.href} href={n.href} data-barba-prevent="all">{n.label}</a>)}<a href="/#services" data-barba-prevent="all">Services</a></nav>
  <div className="wow-footer-contact"><span className="wow-eyebrow">Let’s talk shipping</span><a href={`mailto:${site.email}`}>{site.email.split('@')[0]}@<wbr/>{site.email.split('@')[1]}</a><a className="wow-footer-external" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label={`Contact WOW Shippings at ${site.phone} (opens in a new tab)`}><span>{site.phone}</span><span aria-hidden="true">↗</span></a><a className="wow-footer-external" href={site.businessContact.whatsappHref} target="_blank" rel="noopener noreferrer" aria-label={`Contact WOW Shippings at ${site.businessContact.phone} (opens in a new tab)`}><span>{site.businessContact.phone}</span><span aria-hidden="true">↗</span></a></div>
  <div className="wow-footer-location"><span className="wow-eyebrow">Find us</span><address>{site.location}<br/>India</address><p className="wow-footer-note">Domestic · International<br/>Door-to-door pickup &amp; delivery</p><span className="wow-eyebrow wow-footer-follow-label">Instagram</span><a className="wow-footer-external" href={site.instagram.href} target="_blank" rel="noopener noreferrer" aria-label="WOW Shippings on Instagram (opens in a new tab)"><span>{site.instagram.handle}</span><span aria-hidden="true">↗</span></a></div>
 </div>
 <ParticleSignature/>
 <div className="wow-footer-bottom"><span>© {new Date().getFullYear()} WOW Shippings</span><a href={site.privacy} target="_blank" rel="noopener noreferrer">Privacy policy ↗</a><span>Shipping, with WOW.</span></div>
 </footer>}
