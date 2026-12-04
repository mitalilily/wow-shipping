import {useEffect,useState} from 'react';
import {site} from '../../content/site';
import {refreshSupportLayout} from './supportLayout';
import {AnimatedFreight} from './AnimatedFreight';
import {media} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';

const topics=['All questions','Before sending','Tracking & support'] as const;
export function ShippingFAQ() {
  const [topic,setTopic]=useState<typeof topics[number]>('All questions');
  const questions=site.faq.filter(item=>topic==='All questions'||item.topic===topic);
  useEffect(refreshSupportLayout,[topic]);
  return <section className="wow-faq wow-section wow-help-centre" id="shipping-faq" aria-labelledby="faq-title">
    <SurfaceArt kind="dots"/>
    <div className="wow-faq-intro"><p className="wow-eyebrow">A FEW THINGS, EXPLAINED.</p><h2 id="faq-title">Good questions.<br/><span>Clearer answers.</span></h2><p>From your first quote to your next tracking update, find a useful starting point here.</p><div className="wow-help-visual" aria-hidden="true"><span>HERE FOR THE NEXT STEP.</span><AnimatedFreight src={media.truck} kind="road"/></div><div className="wow-faq-human"><span className="wow-eyebrow">PREFER TO TALK IT THROUGH?</span><a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer">{site.phone} <span aria-hidden="true">↗</span></a><a href={site.businessContact.whatsappHref} target="_blank" rel="noopener noreferrer">{site.businessContact.phone} <span aria-hidden="true">↗</span></a><a className="wow-text-link" href="/contact/" data-barba-prevent="all">Contact the team <span aria-hidden="true">↗</span></a></div></div>
    <div className="wow-faq-questions"><div className="wow-faq-topics" role="group" aria-label="Filter shipping questions">{topics.map(item=><button type="button" key={item} aria-pressed={topic===item} onClick={()=>setTopic(item)}>{item}</button>)}</div><p className="wow-faq-count" role="status" aria-live="polite">{questions.length} questions to help you get started</p>
      {questions.map((question,index)=><details key={`${topic}-${question.question}`} open={index===0?true:undefined} onToggle={refreshSupportLayout}><summary><span className="wow-faq-question">{question.question}</span><span className="wow-faq-plus" aria-hidden="true">+</span></summary><p>{question.answer}</p></details>)}
      <a className="wow-faq-last-link" href="/contact/" data-barba-prevent="all">Something else on your mind? Ask WOW. <span aria-hidden="true">↗</span></a>
    </div>
  </section>;
}
