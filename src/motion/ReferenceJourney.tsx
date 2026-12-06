import {useEffect, useRef, useState} from 'react';

const assetRoot = '/assets/wow/journey-reference/';
const chapters = [
  {
    id: 'doorstep', nav: 'Doorstep', label: 'Doorstep pickup',
    title: ['Your parcel starts', 'right here.'],
    copy: 'Tell us what you’re sending and where it’s going. We’ll help arrange pickup from your home or business.',
    end: 1.48,
  },
  {
    id: 'pickup', nav: 'Pickup', label: 'Pickup',
    title: ['Collected at', 'your door.'],
    copy: 'Personal parcels and business shipments.',
    end: 2.56,
  },
  {
    id: 'sorting', nav: 'Sort', label: 'Inside the sorting hub',
    title: ['Sorted for', 'the next leg.'],
    copy: 'Parcels are scanned and grouped by destination before onward dispatch.',
    end: 3.58,
  },
  {
    id: 'freight', nav: 'Freight', label: 'Onward freight',
    title: ['Across India.', 'And beyond.'],
    copy: 'Domestic and international routes connect your parcel to its destination.',
    end: 6.48,
  },
] as const;

const clamp = (value: number, max = 1) => Math.min(max, Math.max(0, value));

export function ReferenceJourney() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scenes = useRef<(HTMLElement | null)[]>([]);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(query.matches);
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const section = root.current;
    const panel = stage.current;
    if (!section || !panel || reduced) return;

    let frame = 0;
    let activeChapter = -1;
    let near = false;
    const desired = chapters.map(() => 0);
    const updateVideo = (index: number) => {
      const video = videos.current[index];
      if (!video || video.readyState < 1 || video.seeking) return;
      const target = Math.min(desired[index], video.duration - .03);
      if (Math.abs(video.currentTime - target) > .035) video.currentTime = target;
    };
    const render = () => {
      frame = 0;
      if (!near) return;
      const travel = Math.max(1, section.offsetHeight - panel.offsetHeight);
      const pinnedTop = parseFloat(getComputedStyle(panel).top) || 0;
      const progress = clamp((pinnedTop - section.getBoundingClientRect().top) / travel);
      const position = progress * chapters.length;
      const chapter = Math.min(chapters.length - 1, Math.floor(position));
      const withinChapter = position - chapter;
      // The source changes scenes by overlapping a rising incoming shot with the preceding one.
      const mix = chapter === 0 ? 1 : clamp(withinChapter / .18);
      const eased = mix * mix * (3 - 2 * mix);
      if (chapter !== activeChapter) {
        activeChapter = chapter;
        setActive(chapter);
      }
      section.style.setProperty('--journey-progress', String(progress));
      scenes.current.forEach((scene, index) => {
        if (!scene) return;
        const current = index === chapter;
        const previous = index === chapter - 1 && mix < 1;
        scene.style.opacity = String(current ? eased : previous ? 1 - eased : 0);
        scene.style.transform = `translateY(${current ? (1 - eased) * 15 : previous ? -eased * 15 : 0}%)`;
        if (current || previous) {
          const video = videos.current[index];
          if (video && !video.hasAttribute('src')) video.src = assetRoot + chapters[index].id + '.mp4';
          desired[index] = chapters[index].end * (previous ? 1 : clamp((withinChapter - .08) / .82));
          updateVideo(index);
        }
      });
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const observer = new IntersectionObserver(entries => {
      near = entries.some(entry => entry.isIntersecting);
      queue();
    }, {rootMargin: '25% 0px'});
    observer.observe(section);
    const scroller = section.closest('.body-inner');
    scroller?.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('scroll', queue, {passive: true});
    window.addEventListener('resize', queue, {passive: true});
    const mediaEvents = videos.current.map((video, index) => {
      const sync = () => updateVideo(index);
      video?.addEventListener('loadedmetadata', sync);
      video?.addEventListener('seeked', sync);
      return () => {
        video?.removeEventListener('loadedmetadata', sync);
        video?.removeEventListener('seeked', sync);
      };
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      scroller?.removeEventListener('scroll', queue);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      mediaEvents.forEach(cleanup => cleanup());
    };
  }, [reduced]);

  const jump = (index: number) => {
    const section = root.current;
    const panel = stage.current;
    if (!section || !panel) return;
    const offset = section.getBoundingClientRect().top;
    const pinnedTop = parseFloat(getComputedStyle(panel).top) || 0;
    const travel = section.offsetHeight - panel.offsetHeight;
    const shift = offset - pinnedTop + (index + .26) * travel / chapters.length;
    const runtime = window.__WOW_RUNTIME__;
    const scroller = innerWidth < 768 ? section.closest('.body-inner') : null;
    if (runtime?.lenis) {
      runtime.lenis.scrollTo((scroller?.scrollTop ?? scrollY) + shift, {duration: 1});
    } else {
      (scroller ?? window).scrollBy({top: shift, behavior: 'smooth'});
    }
  };

  return (
    <section id="shipment-journey" className={`reference-journey${reduced ? ' is-still' : ''}`} ref={root} aria-label="Illustrative door-to-door shipment journey">
      <div className="reference-stage" ref={stage}>
        <div className="reference-composition">
          {chapters.map((chapter, index) => (
            <article
              key={chapter.id}
              className={`reference-shot reference-shot-${chapter.id}${index === active ? ' is-active' : ''}`}
              ref={element => { scenes.current[index] = element; }}
              inert={!reduced && index !== active}
            >
              <div className="reference-media" aria-hidden="true">
                <img src={assetRoot + chapter.id + '.webp'} alt="" loading="lazy" decoding="async" width="848" height="366"/>
                {!reduced && <video ref={element => { videos.current[index] = element; }} muted playsInline preload="auto" poster={assetRoot + chapter.id + '.webp'} tabIndex={-1}/>}
              </div>
              <div className="reference-copy">
                <p>{chapter.label}</p>
                <h2>{chapter.title[0]}<br/> {chapter.title[1]}</h2>
                <div>{chapter.copy}</div>
                {chapter.id === 'sorting' && <ol aria-label="Sorting stages"><li>Scan</li><li>Sort</li><li>Dispatch</li></ol>}
              </div>
              {chapter.id === 'pickup' && (
                <div className="reference-copy reference-tracking">
                  <p>Live tracking</p>
                  <h2><a href="/tracking/" data-barba-prevent="all">Follow your<br/> shipment.</a></h2>
                  <div>Use your tracking number to check its latest status.</div>
                </div>
              )}
            </article>
          ))}
        </div>
        {!reduced && (
          <nav className="reference-progress" aria-label="Shipment journey chapters">
            {chapters.map((chapter, index) => (
              <button key={chapter.id} type="button" aria-current={index === active ? 'step' : undefined} onClick={() => jump(index)}>{chapter.nav}</button>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
