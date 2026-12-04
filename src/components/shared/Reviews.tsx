import {useState} from 'react';
import {site} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';

export function Reviews() {
  const [selected,setSelected]=useState(0);
  const review=site.reviews[selected];
  return <section className="wow-reviews wow-section wow-customer-stories" id="customer-stories" aria-labelledby="reviews-title">
    <SurfaceArt kind="orbit"/>
    <div className="wow-stories-intro"><p className="wow-eyebrow">CUSTOMER STORIES · GOOGLE REVIEWS</p><h2 id="reviews-title">It’s the people<br/><span>at either end.</span></h2><p>Real words from customers who reviewed WOW Shippings on Google.</p>
      <a className="wow-google-rating" href={site.googleReviews.url} target="_blank" rel="noopener noreferrer" aria-label={`${site.googleReviews.rating} out of 5 from ${site.googleReviews.count} Google reviews. Open Google Maps.`}><strong>{site.googleReviews.rating}<small>/ 5</small></strong><span><span className="wow-review-stars" aria-hidden="true">★★★★★</span><span>{site.googleReviews.count} Google reviews</span></span></a><p className="wow-reviews-date">Rating checked {site.googleReviews.checked}</p>
      <div className="wow-review-selectors" role="group" aria-label="Choose a customer story">{site.reviews.map((item,index)=><button type="button" key={item.name} aria-pressed={selected===index} aria-controls="wow-selected-story" onClick={()=>setSelected(index)}><span className="wow-review-initials" aria-hidden="true">{item.name.split(' ').map(part=>part[0]).join('')}</span><span><strong>{item.name}</strong><small>{item.role}</small></span><span className="wow-review-selector-mark" aria-hidden="true">↗</span></button>)}</div>
    </div>
    <div className="wow-review-stage" id="wow-selected-story" aria-live="polite" aria-atomic="true"><figure key={review.name} className="wow-featured-story"><span className="wow-story-quote" aria-hidden="true">“</span><p className="wow-eyebrow">GOOGLE REVIEW EXCERPT</p><span className="wow-review-stars" aria-label={`${review.rating} out of 5 stars`}>{'★'.repeat(review.rating)}<span aria-hidden="true">{'☆'.repeat(5-review.rating)}</span></span><blockquote>“{review.quote}”</blockquote><figcaption><strong>{review.name}</strong><span>{review.role}</span></figcaption><div className="wow-story-bottom"><span>Customer feedback, in their own words.</span><a href={review.url} target="_blank" rel="noopener noreferrer">Read this review on Google <span aria-hidden="true">↗</span></a></div></figure></div>
  </section>;
}
