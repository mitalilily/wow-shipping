import {useEffect, useRef, type MouseEvent, type ReactNode} from 'react';
import {shipmentArtwork} from '../content/site';

const vehicleMark = '/assets/wow/brand/vehicle-wordmark.svg';
const scenes = [
  {id: 'doorstep', label: 'Doorstep pickup', title: ['Your parcel starts', 'right here.'],
    copy: 'Tell us what you’re sending, where it’s going and when it’ll be ready. We’ll help arrange pickup from your home or business.'},
  {id: 'pickup', label: 'Picked up for dispatch', title: ['Collected at', 'your door.'],
    copy: 'Personal parcels and business shipments.'},
  {id: 'sorting', label: 'Inside the sorting hub', title: ['Sorted for', 'the next leg.'],
    copy: 'Parcels are scanned and grouped by destination before onward dispatch.'},
] as const;

type Scene = typeof scenes[number]['id'];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => {
  const bounded = clamp(value);
  return bounded * bounded * (3 - 2 * bounded);
};

export function ShipmentJumpLink({target, children, className = ''}: {
  target: 'shipment-journey' | 'services';
  children: ReactNode;
  className?: string;
}) {
  const jump = (event: MouseEvent<HTMLAnchorElement>) => {
    const destination = document.getElementById(target);
    const lenis = window.__WOW_RUNTIME__?.lenis;
    if (!destination || !lenis || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const scroller = innerWidth < 768 ? destination.closest('.body-inner') : null;
    const header = innerWidth < 768 ? 72 : 88;
    const position = (scroller?.scrollTop ?? scrollY) + destination.getBoundingClientRect().top - header;
    lenis.scrollTo(position, {duration: 1, onComplete: () => {
      destination.tabIndex = -1;
      destination.focus({preventScroll: true});
    }});
  };
  return <a className={`wow-text-link ${className}`} href={`#${target}`} data-barba-prevent="all" onClick={jump}>{children}</a>;
}

function Art({name, className}: {name: string; className: string}) {
  return <img className={className} src={shipmentArtwork + name + '.webp'} alt="" loading="lazy" decoding="async" draggable={false}/>;
}

function Van({sliding = false}: {sliding?: boolean}) {
  return <div className="shipment-van">
    <Art name="van" className="shipment-van-body"/>
    <img className="shipment-van-mark" src={vehicleMark} alt="" loading="lazy"/>
    {sliding && <>
      <div className="shipment-van-cargo"><Art name="parcel" className="shipment-van-parcel"/></div>
      <div className="shipment-van-rail"><img src={shipmentArtwork + 'van.webp'} alt="" loading="lazy"/></div>
    </>}
  </div>;
}

function Scenery({scene}: {scene: Scene}) {
  return <div className="shipment-scenery" aria-hidden="true">
    <span className="shipment-ground"/>
    {scene === 'doorstep' && <Art name="doorstep" className="shipment-door-image"/>}
    {scene === 'pickup' && <Van sliding/>}
    {scene === 'sorting' && <>
      <svg className="shipment-hub-image" viewBox="0 0 600 400">
        <image href={shipmentArtwork + 'hub.webp'} width="600" height="400"/>
        <image href={vehicleMark} x="226" y="89" width="150" height="28"/>
        <path className="shipment-hub-scan" d="M219 226h138"/>
      </svg>
      <Van/>
    </>}
  </div>;
}

export function ShipmentJourney({reduced = false}: {reduced?: boolean}) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const journey = root.current;
    if (reduced || !journey) return;

    const inRange = new Set<HTMLElement>();
    let frame = 0;
    const update = () => {
      frame = 0;
      // Read every visible chapter before writing to any of them.
      const progress = [...inRange].map(panel => {
        const {top, height} = panel.getBoundingClientRect();
        return [panel, clamp((innerHeight * .86 - top) / (height * .95))] as const;
      });
      for (const [panel, time] of progress) {
        switch (panel.dataset.shipmentScene) {
          case 'doorstep':
            panel.style.setProperty('--scene-time', String(ease(time)));
            break;
          case 'pickup':
            panel.style.setProperty('--van-door', `${(ease((time - .12) / .35) - 1) * 100}%`);
            panel.style.setProperty('--van-travel', `${ease((time - .44) / .56) * 23}%`);
            break;
          case 'sorting':
            panel.style.setProperty('--hub-approach', String(ease((time - .11) / .47)));
            panel.style.setProperty('--scan-progress', String(ease((time - .54) / .40)));
            break;
        }
      }
    };
    const queue = () => {
      if (!frame && inRange.size) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!(entry.target instanceof HTMLElement)) continue;
        if (entry.isIntersecting) inRange.add(entry.target);
        else inRange.delete(entry.target);
      }
      queue();
    }, {rootMargin: '25% 0px'});
    const scroller = journey.closest('.body-inner');
    journey.querySelectorAll('[data-shipment-scene]').forEach(panel => observer.observe(panel));
    scroller?.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue, {passive: true});
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scroller?.removeEventListener('scroll', queue);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [reduced]);

  return <section id="shipment-journey" className="shipment-journey" ref={root} aria-label="Illustrative shipment journey">
    {scenes.map(scene => (
      <article key={scene.id} className={`shipment-frame shipment-frame-${scene.id}`}
        data-shipment-scene={scene.id} aria-labelledby={`shipment-title-${scene.id}`}>
        <div className="shipment-copy">
          <p className="wow-eyebrow">{scene.label}</p>
          <h2 id={`shipment-title-${scene.id}`}><span>{scene.title[0]}</span>{' '}<span>{scene.title[1]}</span></h2>
          <p>{scene.copy}</p>
          {scene.id === 'sorting' && <>
            <ol className="shipment-scan" aria-label="Sorting stages"><li>Scan</li><li>Sort</li><li>Dispatch</li></ol>
            <ShipmentJumpLink className="shipment-continue" target="services">Continue to road, sea and air <span aria-hidden="true">↓</span></ShipmentJumpLink>
          </>}
        </div>
        <Scenery scene={scene.id}/>
        {scene.id === 'pickup' && <div className="shipment-copy shipment-tracking">
          <p className="wow-eyebrow">Live tracking</p>
          <h3><a href="/tracking/" data-barba-prevent="all">Follow your shipment <span aria-hidden="true">↗</span></a></h3>
          <p>Use your tracking number to check its latest status.</p>
        </div>}
      </article>
    ))}
  </section>;
}

export function ShipmentArrival({reduced = false}: {reduced?: boolean}) {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = root.current;
    if (!section || reduced) return;
    let frame = 0;
    let nearby = false;
    const update = () => {
      frame = 0;
      if (!nearby) return;
      const rect = section.getBoundingClientRect();
      const progress = ease((innerHeight * .92 - rect.top) / Math.max(rect.height * .74, 1));
      section.style.setProperty('--arrival', String(progress));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(entries => {
      nearby = entries[0].isIntersecting;
      queue();
    });
    const scroller = section.closest('.body-inner');
    observer.observe(section);
    scroller?.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue, {passive: true});
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scroller?.removeEventListener('scroll', queue);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [reduced]);
  return <section ref={root} className="shipment-arrival" aria-labelledby="shipment-arrived">
    <div className="shipment-copy">
      <p className="wow-eyebrow">The final mile</p>
      <h2 id="shipment-arrived">Their door.<br/> Your promise, delivered.</h2>
      <p>From a business dispatch to a parcel for someone you love, every handover has somewhere important to be.</p>
      <a href="/contact/" className="wow-text-link" data-barba-prevent="all">Plan your next shipment ↗</a>
    </div>
    <div className="shipment-scenery" aria-hidden="true">
      <span className="shipment-ground"/>
      <Art name="delivery" className="shipment-arrival-image"/>
    </div>
  </section>;
}
