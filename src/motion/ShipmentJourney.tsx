import {useEffect, useRef, useState, type MouseEvent, type ReactNode} from 'react';
import {shipmentArtwork} from '../content/site';

const vehicleMark = '/assets/wow/brand/vehicle-wordmark.svg';
const scenes = [
  {id: 'doorstep', label: 'Doorstep pickup', title: ['Your parcel starts', 'right here.'],
    copy: 'Tell us what you’re sending, where it’s going and when it’ll be ready. We’ll help arrange pickup from your home or business.'},
  {id: 'pickup', label: 'Picked up for dispatch', title: ['Collected at', 'your door.'],
    copy: 'Prepare a personal parcel or a business dispatch. Once it’s collected, keep the shipment number handy for the next update.'},
  {id: 'sorting', label: 'Inside the sorting hub', title: ['Sorted for', 'the next leg.'],
    copy: 'The van reaches the hub. The label helps the team identify where your parcel goes and which dispatch it belongs to.'},
] as const;

type Scene = typeof scenes[number]['id'];
const milestones = {
  pickup: [
    {title: 'Prepare', text: 'Have the packed weight, dimensions and pickup address ready when you ask for a quote.'},
    {title: 'Collect', text: 'Hand the parcel over at the agreed pickup point. Keep the receipt and AWB or consignment number.'},
    {title: 'Depart', text: 'The van leaves for the sorting hub. Use the tracking link to check the latest available courier update.'},
  ],
  sorting: [
    {title: 'Scan', text: 'The parcel label connects this shipment to its tracking reference and destination.'},
    {title: 'Sort', text: 'Parcels for the same destination or onward route are grouped for dispatch.'},
    {title: 'Dispatch', text: 'The parcel moves to its next carrier or transport leg based on the route booked.'},
  ],
} as const;
type ChapterWithSteps = keyof typeof milestones;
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
    lenis.scrollTo(position, {duration: target === 'services' ? .55 : 1, onComplete: () => {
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

function JourneySteps({scene, selected, onSelect}: {
  scene: ChapterWithSteps;
  selected: number;
  onSelect: (step: number) => void;
}) {
  const steps = milestones[scene];
  return <div className="shipment-steps">
    <div className="shipment-step-controls" role="group" aria-label={scene === 'pickup' ? 'Pickup steps' : 'Sorting steps'}>
      {steps.map((step, index) => <button key={step.title} type="button" aria-pressed={selected === index}
        aria-controls={`shipment-detail-${scene}`} onClick={() => onSelect(index)}>{step.title}</button>)}
    </div>
    <p className="shipment-step-detail" id={`shipment-detail-${scene}`}>{steps[selected].text}</p>
  </div>;
}

export function ShipmentJourney({reduced = false}: {reduced?: boolean}) {
  const root = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState({pickup: 0, sorting: 0});
  useEffect(() => {
    const journey = root.current;
    if (reduced || !journey) return;

    const inRange = new Set<HTMLElement>();
    const scrollPhase = {pickup: 0, sorting: 0};
    const setPhase = (scene: ChapterWithSteps, step: number) => {
      if (scrollPhase[scene] === step) return;
      scrollPhase[scene] = step;
      setSelected(previous => ({...previous, [scene]: step}));
    };
    let frame = 0;
    const update = () => {
      frame = 0;
      // Read every visible chapter before writing to any of them.
      const mobile = innerWidth < 768;
      const progress = [...inRange].map(panel => {
        const {top, height} = panel.getBoundingClientRect();
        const scenery = mobile ? panel.querySelector<HTMLElement>('.shipment-scenery') : null;
        const subjectTop = scenery?.getBoundingClientRect().top ?? top;
        const time = mobile ? (innerHeight * .87 - subjectTop) / (innerHeight * .65)
          : (innerHeight * .74 - top) / (innerHeight * 1.05);
        return [panel, clamp(time), clamp((innerHeight * .86 - top) / (height * .95))] as const;
      });
      for (const [panel, time, entry] of progress) {
        switch (panel.dataset.shipmentScene) {
          case 'doorstep':
            panel.style.setProperty('--scene-time', String(ease(entry)));
            break;
          case 'pickup': {
            const departure = clamp((time - .47) / .53);
            panel.style.setProperty('--van-door', `${(ease((time - .05) / .42) - 1) * 100}%`);
            panel.style.setProperty('--van-departure', String(departure * departure));
            setPhase('pickup', time < .17 ? 0 : time < .49 ? 1 : 2);
            break;
          }
          case 'sorting':
            panel.style.setProperty('--hub-approach', String(ease((time - .06) / .46)));
            panel.style.setProperty('--scan-progress', String(ease((time - .49) / .39)));
            setPhase('sorting', time < .58 ? 0 : time < .74 ? 1 : 2);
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
          {scene.id !== 'doorstep' && <JourneySteps scene={scene.id} selected={selected[scene.id]}
            onSelect={step => setSelected(previous => ({...previous, [scene.id]: step}))}/>}
          {scene.id === 'sorting' &&
            <ShipmentJumpLink className="shipment-continue" target="services">Continue to road, sea and air <span aria-hidden="true">↓</span></ShipmentJumpLink>
          }
          {scene.id === 'pickup' &&
            <a className="wow-text-link shipment-continue" href="/tracking/" data-barba-prevent="all">Track a shipment <span aria-hidden="true">↗</span></a>
          }
        </div>
        <Scenery scene={scene.id}/>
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
