import {useEffect, useId, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {shipmentArtwork} from '../content/site';

const vehicleMark = '/assets/wow/brand/vehicle-wordmark.svg';
const scenes = [
  {id: 'doorstep', tab: 'Doorstep', label: 'Doorstep pickup', title: ['Your parcel starts', 'right here.'],
    copy: 'Tell us what you’re sending, where it’s going and when it’ll be ready. We’ll help arrange pickup from your home or business.'},
  {id: 'pickup', tab: 'Pickup', label: 'Picked up for dispatch', title: ['Collected at', 'your door.'],
    copy: 'Personal parcels and business shipments.'},
  {id: 'sorting', tab: 'Sorting', label: 'Inside the sorting hub', title: ['Sorted for', 'the next leg.'],
    copy: 'Parcels are scanned and grouped by destination before onward dispatch.'},
  {id: 'freight', tab: 'Onward freight', label: 'Onward connections', title: ['Across India.', 'And beyond.'],
    copy: 'Road, sea and air connections carry your shipment to its next stop.'},
] as const;

type Scene = typeof scenes[number]['id'];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => {
  const bounded = clamp(value);
  return bounded * bounded * (3 - 2 * bounded);
};
const pickupAngle = 13.3;
const boomTip = (angle: number) => {
  const radians = angle * Math.PI / 180;
  return {
    x: 422 * Math.cos(radians) + 120 * Math.sin(radians),
    y: 422 * Math.sin(radians) - 120 * Math.cos(radians),
  };
};
const restingTip = boomTip(pickupAngle);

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

function ContainerLift() {
  const id = useId();
  const vehicle = <image href={shipmentArtwork + 'stacker.webp'} width="700" height="395"/>;
  const container = shipmentArtwork + 'container.webp';
  return <svg className="shipment-lift" viewBox="0 0 750 465" aria-hidden="true">
    <defs>
      <clipPath id={id + '-chassis'}><path d="M0 224h152l16 17 39-17h97l39 70 73-4h284v105H0Z"/></clipPath>
      <clipPath id={id + '-boom'}><path d="M139 202 575 0h103v81H524L208 230l-40 19-28-24Z"/></clipPath>
      <clipPath id={id + '-head'}><path d="M530 79h145v28H530Z"/></clipPath>
    </defs>
    <image className="shipment-container-base" href={container} x="599" y="337" width="78" height="98"/>
    <image className="shipment-container-load" href={container} x="599" y="248" width="78" height="98"/>
    <g transform="translate(24 49)">
      <g className="shipment-stacker">
        <g className="shipment-ram">
          <rect width="1" height="6" y="-3" rx=".01" fill="#a4adb1"/>
          <rect width=".62" height="12" y="-6" rx=".01" fill="#283c48"/>
        </g>
        <g className="shipment-boom">
          <g clipPath={`url(#${id}-boom)`}>{vehicle}</g>
          <g className="shipment-spreader" clipPath={`url(#${id}-head)`}>{vehicle}</g>
        </g>
        <g clipPath={`url(#${id}-chassis)`}>{vehicle}</g>
      </g>
    </g>
  </svg>;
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
    {scene === 'freight' && <ContainerLift/>}
  </div>;
}

export function ShipmentJourney({reduced = false}: {reduced?: boolean}) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLElement | null)[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const section = root.current;
    const viewport = stage.current;
    if (reduced || !section || !viewport) return;

    let frame = 0;
    let nearby = false;
    let current = 0;
    const update = () => {
      frame = 0;
      if (!nearby) return;
      const top = Number.parseFloat(getComputedStyle(viewport).top) || 0;
      const distance = section.offsetHeight - viewport.offsetHeight;
      const progress = clamp((top - section.getBoundingClientRect().top) / Math.max(distance, 1));
      const position = progress * scenes.length;
      const index = Math.min(scenes.length - 1, Math.floor(position));
      const local = position - index;
      const blend = index > 0 ? ease(local / .18) : 1;
      const focus = index > 0 && blend < .5 ? index - 1 : index;
      if (current !== focus) {
        current = focus;
        setActive(focus);
      }
      section.style.setProperty('--shipment-progress', String(progress));
      panels.current.forEach((panel, step) => {
        if (!panel) return;
        const entering = step === index;
        const leaving = step === index - 1 && blend < 1;
        const shown = entering || leaving;
        panel.style.visibility = shown ? 'visible' : 'hidden';
        panel.style.opacity = String(entering ? blend : leaving ? 1 - blend : 0);
        if (!shown) return;
        const time = entering ? local : 1;
        panel.style.setProperty('--scene-rise', `${entering ? (1 - blend) * 16 : -blend * 16}%`);
        panel.style.setProperty('--scene-time', String(time));
        panel.style.setProperty('--van-door', `${(ease((time - .12) / .35) - 1) * 100}%`);
        panel.style.setProperty('--van-travel', `${ease((time - .44) / .56) * 23}%`);
        panel.style.setProperty('--hub-approach', String(ease((time - .11) / .47)));
        panel.style.setProperty('--stacker-drive', String(ease((time - .12) / .48)));
        panel.style.setProperty('--scan-progress', String(ease((time - .54) / .40)));
        if (step === 3) {
          const angle = pickupAngle * (1 - ease((time - .63) / .32));
          const tip = boomTip(angle);
          const radians = angle * Math.PI / 180;
          const ramX = 176 + 98 * Math.cos(radians) + 68 * Math.sin(radians) - 365;
          const ramY = 224 + 98 * Math.sin(radians) - 68 * Math.cos(radians) - 304;
          panel.style.setProperty('--boom-angle', `${angle}deg`);
          panel.style.setProperty('--container-x', `${tip.x - restingTip.x}px`);
          panel.style.setProperty('--container-y', `${tip.y - restingTip.y}px`);
          panel.style.setProperty('--ram-angle', `${Math.atan2(ramY, ramX)}rad`);
          panel.style.setProperty('--ram-length', String(Math.hypot(ramX, ramY)));
        }
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const scroller = section.closest('.body-inner');
    const observer = new IntersectionObserver(entries => {
      nearby = entries[0].isIntersecting;
      queue();
    }, {rootMargin: '20% 0px'});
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

  const goTo = (index: number) => {
    const section = root.current;
    const viewport = stage.current;
    if (!section || !viewport) return;
    const scroller = innerWidth < 768 ? section.closest('.body-inner') : null;
    const scrollTop = scroller?.scrollTop ?? scrollY;
    const stickyTop = Number.parseFloat(getComputedStyle(viewport).top) || 0;
    const stageDistance = section.offsetHeight - viewport.offsetHeight;
    const destination = scrollTop + section.getBoundingClientRect().top - stickyTop
      + stageDistance * (index + .27) / scenes.length;
    const lenis = window.__WOW_RUNTIME__?.lenis;
    if (lenis) lenis.scrollTo(destination, {duration: .85});
    else (scroller ?? window).scrollTo({top: destination, behavior: 'smooth'});
  };

  return <section id="shipment-journey" className={`shipment-journey${reduced ? ' shipment-journey-static' : ''}`} ref={root} aria-label="Illustrative shipment journey">
    <div className="shipment-stage" ref={stage}>
      <div className="shipment-frames">
        {scenes.map((scene, index) => (
          <article className={`shipment-frame shipment-frame-${scene.id}${index === active ? ' is-current' : ''}`}
            key={scene.id} ref={element => {panels.current[index] = element;}} inert={!reduced && index !== active}>
            <div className="shipment-copy">
              <p className="wow-eyebrow">{scene.label}</p>
              <h2>{scene.title.map(line => <span key={line}>{line}</span>)}</h2>
              <p>{scene.copy}</p>
              {scene.id === 'sorting' && <ol className="shipment-scan" aria-label="Sorting stages">
                <li>Scan</li><li>Sort</li><li>Dispatch</li>
              </ol>}
              {scene.id === 'freight' && <ShipmentJumpLink className="shipment-continue" target="services">Continue to road, sea and air <span aria-hidden="true">↓</span></ShipmentJumpLink>}
            </div>
            <Scenery scene={scene.id}/>
            {scene.id === 'pickup' && <div className="shipment-copy shipment-tracking">
              <p className="wow-eyebrow">Live tracking</p>
              <h3><a href="/tracking/" data-barba-prevent="all">Follow your shipment <span aria-hidden="true">↗</span></a></h3>
              <p>Use your tracking number to check its latest status.</p>
            </div>}
          </article>
        ))}
      </div>
      {!reduced && <nav className="shipment-progress" aria-label="Shipment journey chapters">
        {scenes.map((scene, index) => <button key={scene.id} type="button" aria-current={index === active ? 'step' : undefined}
          onClick={() => goTo(index)}>{scene.tab}</button>)}
      </nav>}
    </div>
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
