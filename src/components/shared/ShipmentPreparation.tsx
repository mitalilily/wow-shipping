import {useState,useEffect} from 'react';
import {preparationGuides} from '../../content/shipping-support';
import {refreshSupportLayout} from './supportLayout';

export function ShipmentPreparation() {
  const [selected,setSelected]=useState(0);
  const [checked,setChecked]=useState<Record<string,boolean>>({});
  const guide=preparationGuides[selected];
  const completed=guide.items.filter((_,index)=>checked[`${guide.id}-${index}`]).length;
  useEffect(refreshSupportLayout,[selected]);
  return <section className="wow-preparation wow-section" id="before-you-send" aria-labelledby="preparation-title">
    <div className="wow-preparation-intro"><p className="wow-eyebrow">BEFORE YOU SEND</p><h2 id="preparation-title">A few details.<br/><span>A better start.</span></h2><p>Take a moment to get your shipment details together. It makes the first conversation a lot more useful.</p><p className="wow-preparation-note">Choose what you’re sending and use this checklist to prepare.</p><a className="wow-text-link" href="/contact/" data-barba-prevent="all">Get a shipping quote <span aria-hidden="true">↗</span></a></div>
    <div className="wow-preparation-sheet"><div className="wow-preparation-tabs" role="group" aria-label="Choose your shipment type">{preparationGuides.map((item,index)=><button key={item.id} type="button" aria-pressed={selected===index} onClick={()=>setSelected(index)}>{item.label}</button>)}</div>
      <div className="wow-preparation-content"><div className="wow-preparation-heading"><span className="wow-eyebrow">YOUR DISPATCH NOTES</span><span className="wow-preparation-count" role="status" aria-live="polite">{completed} / {guide.items.length} checked</span></div><h3>{guide.title}</h3><p>{guide.description}</p>
        <div className="wow-preparation-checks">{guide.items.map((item,index)=>{const key=`${guide.id}-${index}`;return <label key={key}><input type="checkbox" checked={!!checked[key]} onChange={event=>setChecked(previous=>({...previous,[key]:event.target.checked}))}/><span>{item}</span></label>})}</div>
        <p className="wow-preparation-tip">{completed===guide.items.length?'Details gathered? Let’s start the conversation.':guide.note}</p>
      </div>
    </div>
  </section>;
}
