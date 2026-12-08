import logos from '../../content/courier-logos.json';
import {site} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';
import {ShippingGlyph} from './ShippingGlyph';

const directoryOmissions = new Set(['trackon', 'tci-express', 'professional', 'shree-maruti']);

export function CourierDirectory() {
  return <section className="wow-directory wow-section" id="courier-directory" aria-labelledby="directory-title">
    <SurfaceArt kind="dots"/>
    <div className="wow-directory-heading">
      <div><p className="wow-eyebrow">COURIER DIRECTORY</p><h2 id="directory-title">Find your courier.</h2></div>
      <p>Open your courier’s official website to look up an update. <span>This independent directory lists couriers for reference.</span></p>
    </div>
    <div className="wow-courier-grid">
      {site.couriers.filter(courier => !directoryOmissions.has(courier.id)).map(courier => (
        <a className={`wow-courier wow-courier-${courier.id}`} href={courier.url} key={courier.id} target="_blank" rel="noreferrer"
          aria-label={`${courier.name} official website, opens in a new tab`}>
          <img src={(logos as Record<string, string>)[courier.id]} alt="" width="220" height="80" loading="lazy"/>
          <span className="wow-courier-caption">{courier.name}<span aria-hidden="true">↗</span></span>
        </a>
      ))}
    </div>
    <a className="wow-directory-help" href="/tracking/" data-barba-prevent="all">
      <ShippingGlyph kind="tracking"/>
      <span><strong>Have an AWB or consignment number?</strong><span>Start on the WOW tracking page.</span></span>
      <span aria-hidden="true">↗</span>
    </a>
  </section>;
}
