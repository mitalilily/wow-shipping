import {useEffect, useRef, useState} from 'react';
import {site} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';

const reviewInterval = 7000;
const reviewCount = site.reviews.length;
const initials = (name: string) => name.split(' ').map(part => part[0]).join('').toUpperCase();
const wrap = (index: number) => (index + reviewCount) % reviewCount;

export function Reviews() {
  const section = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState(0);
  const [play, setPlay] = useState(true);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState({pointer: false, focus: false});
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const review = site.reviews[selected];
  const next = site.reviews[wrap(selected + 1)];
  const rotating = play && inView && !held.pointer && !held.focus && !reduced;

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(media.matches);
    media.addEventListener('change', updateMotion);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .30 && !document.hidden), {threshold: .30});
    const element = section.current;
    if (element) observer.observe(element);
    const updateVisibility = () => {
      setInView(false);
      if (element && !document.hidden) {
        observer.unobserve(element);
        observer.observe(element);
      }
    };
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setSelected(index => wrap(index + 1)), reviewInterval);
    return () => window.clearTimeout(timer);
  }, [rotating, selected]);

  const select = (index: number) => {
    setSelected(wrap(index));
    setPlay(false);
  };

  return <section className="wow-reviews wow-section wow-customer-stories" id="customer-stories" ref={section} aria-labelledby="reviews-title">
    <SurfaceArt kind="orbit"/>
    <div className="wow-stories-intro">
      <p className="wow-eyebrow">CUSTOMER REVIEWS</p>
      <h2 id="reviews-title">Shipping, in<br/><span>their words.</span></h2>
      <a className="wow-google-rating" href={site.googleReviews.url} target="_blank" rel="noopener noreferrer"
        aria-label={`${site.googleReviews.rating} out of 5 from ${site.googleReviews.count} Google reviews. Open Google Maps.`}>
        <strong>{site.googleReviews.rating}<small>/ 5</small></strong>
        <span><span className="wow-review-stars" aria-hidden="true">★★★★★</span><span>{site.googleReviews.count} Google reviews ↗</span></span>
      </a>
      <p className="wow-reviews-date">Rating checked {site.googleReviews.checked}</p>
    </div>
    <div className="wow-review-carousel" role="region" aria-roledescription="carousel" aria-label="Google review excerpts"
      onPointerEnter={event => {if (event.pointerType === 'mouse') setHeld(state => ({...state, pointer: true}));}}
      onPointerLeave={() => setHeld(state => ({...state, pointer: false}))}
      onFocusCapture={() => setHeld(state => ({...state, focus: true}))}
      onBlurCapture={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(state => ({...state, focus: false}));
      }}>
      <div className="wow-review-pair">
        <div className="wow-review-stage" id="wow-selected-story" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true">
          <figure key={review.name} className="wow-featured-story">
            <p className="wow-eyebrow">GOOGLE REVIEW EXCERPT</p>
            <span className="wow-review-stars" aria-label={`${review.rating} out of 5 stars`}>
              {'★'.repeat(review.rating)}<span aria-hidden="true">{'☆'.repeat(5-review.rating)}</span>
            </span>
            <blockquote>“{review.quote}”</blockquote>
            <figcaption>
              <div className="wow-review-author"><span className="wow-review-initials" aria-hidden="true">{initials(review.name)}</span><strong>{review.name}</strong></div>
              <div className="wow-story-bottom">
                <a href={review.url} target="_blank" rel="noopener noreferrer">Read this review on Google <span aria-hidden="true">↗</span></a>
              </div>
            </figcaption>
          </figure>
        </div>
        <button className="wow-review-next-story" type="button" onClick={() => select(selected + 1)}
          aria-label={`Next review by ${next.name}`}>
          <span className="wow-eyebrow">NEXT REVIEW <span aria-hidden="true">↗</span></span>
          <span className="wow-review-stars" aria-hidden="true">{'★'.repeat(next.rating)}{'☆'.repeat(5-next.rating)}</span>
          <span className="wow-next-quote">“{next.quote}”</span>
          <strong>{next.name}</strong>
        </button>
      </div>
      <div className="wow-review-controls">
        <div className="wow-review-selectors" role="group" aria-label="Choose a customer story">
          {site.reviews.map((item, index) => <button type="button" key={item.name} aria-label={item.name}
            aria-pressed={selected === index} aria-controls="wow-selected-story" onClick={() => select(index)}>{initials(item.name)}</button>)}
        </div>
        <div className="wow-review-arrows">
          <button type="button" aria-label="Previous review" onClick={() => select(selected - 1)}>←</button>
          <button type="button" aria-label="Next review" onClick={() => select(selected + 1)}>→</button>
          {!reduced && <button type="button" className="wow-review-play" onClick={() => setPlay(value => !value)}>{play ? 'Pause' : 'Play'}</button>}
        </div>
      </div>
      <div className="wow-review-timer" aria-hidden="true">
        {rotating && <span key={selected} style={{animationDuration: `${reviewInterval}ms`}}/>}
      </div>
    </div>
  </section>;
}
