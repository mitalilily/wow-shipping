import {useEffect, useRef, useState} from 'react';
import {site} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';

const reviewInterval = 7000;

export function Reviews() {
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReduced(media.matches);
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .30), {threshold: .30});
    observer.observe(element);
    media.addEventListener('change', updateMotion);
    return () => {
      observer.disconnect();
      media.removeEventListener('change', updateMotion);
    };
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element || !inView || hovered || browsing || reduced) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const edge = element.scrollLeft;
      const next = Array.from(element.querySelectorAll('figure')).find(card => card.offsetLeft > edge + 2);
      const end = element.scrollWidth - element.clientWidth;
      if (next && edge < end - 2) {
        element.scrollTo({left: next.offsetLeft, behavior: 'smooth'});
      } else {
        element.scrollLeft = 0;
      }
    }, reviewInterval);
    return () => window.clearInterval(timer);
  }, [inView, hovered, browsing, reduced]);

  return <section className="wow-reviews wow-section wow-customer-stories" id="customer-stories" aria-labelledby="reviews-title">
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
    <div className="wow-review-track" role="region" aria-label="Google review excerpts" tabIndex={0} ref={track} data-lenis-prevent-horizontal
      onPointerEnter={event => {if (event.pointerType === 'mouse') setHovered(true);}}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={() => setBrowsing(true)}
      onFocusCapture={() => setBrowsing(true)}
      onScroll={event => {
        const element = event.currentTarget;
        const index = Array.from(element.querySelectorAll('figure')).findIndex(card =>
          card.offsetLeft + card.offsetWidth > element.scrollLeft + 12);
        if (index >= 0) setSelected(index);
      }}>
      {site.reviews.map((review, index) => <figure key={review.name} className={`wow-review-card${index === selected ? ' is-featured' : ''}`}>
        <p className="wow-eyebrow">GOOGLE REVIEW EXCERPT</p>
        <span className="wow-review-stars" role="img" aria-label={`${review.rating} out of 5 stars`}>
          <span aria-hidden="true">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
        </span>
        <blockquote>“{review.quote}”</blockquote>
        <figcaption>
          <strong>{review.name}</strong>
          <a href={review.url} target="_blank" rel="noopener noreferrer">Read this review on Google <span aria-hidden="true">↗</span></a>
        </figcaption>
      </figure>)}
    </div>
  </section>;
}
