import {useState,useEffect} from 'react';
import {preparationGuides} from '../../content/shipping-support';
import {refreshSupportLayout} from './supportLayout';
import {AnimatedFreight} from './AnimatedFreight';
import {media} from '../../content/site';
import {SurfaceArt} from './SurfaceArt';

export function ShipmentPreparation() {
  const [selected,setSelected]=useState(0);
  const [checked,setChecked]=useState<Record<string,boolean>>({});
  const guide=preparationGuides[selected];
  const completed=guide.items.filter((_,index)=>checked[`${guide.id}-${index}`]).length;
  useEffect(refreshSupportLayout,[selected]);
  return <section className="wow-preparation wow-section" id="before-you-send" aria-labelledby="preparation-title">
    <SurfaceArt kind="orbit"/>
    <div className="wow-preparation-intro"><p className="wow-eyebrow">BEFORE YOU SEND</p><h2 id="preparation-title">Ready for<br/><span>the first mile.</span></h2><p>Your shipping brief starts here. Choose a shipment type and tick off the details you have to hand.</p><div className="wow-preparation-visual" aria-hidden="true"><span className="wow-preparation-route">YOUR DOOR <span>→</span> THEIR DOOR</span><AnimatedFreight src={selected===2?media.plane:selected===1?media.truck:media.container} kind={selected===2?'air':selected===1?'road':'cargo'} scene={selected===2?undefined:selected===1?'hub':'parcel'}/><span className="wow-preparation-visual-caption">{completed===guide.items.length?'READY FOR THE CONVERSATION':'SMALL DETAILS. A CLEARER NEXT STEP.'}</span></div><a className="wow-text-link" href="/contact/" data-barba-prevent="all">Get a shipping quote <span aria-hidden="true">↗</span></a></div>
    <div className="wow-preparation-sheet"><div className="wow-preparation-tabs" role="group" aria-label="Choose your shipment type">{preparationGuides.map((item,index)=><button key={item.id} type="button" aria-pressed={selected===index} onClick={()=>setSelected(index)}>{item.label}</button>)}</div>
      <div className="wow-preparation-content"><div className="wow-preparation-heading"><span className="wow-eyebrow">YOUR DISPATCH NOTES</span><span className="wow-preparation-count" role="status" aria-live="polite">{completed} / {guide.items.length} checked</span></div><div className="wow-preparation-progress" aria-hidden="true"><span style={{width:`${completed/guide.items.length*100}%`}}/></div><h3>{guide.title}</h3><p>{guide.description}</p>
        <div className="wow-preparation-checks">{guide.items.map((item,index)=>{const key=`${guide.id}-${index}`;return <label key={key}><input type="checkbox" checked={!!checked[key]} onChange={event=>setChecked(previous=>({...previous,[key]:event.target.checked}))}/><span>{item}</span></label>})}</div>
        <p className="wow-preparation-tip">{completed===guide.items.length?'Details gathered? Let’s start the conversation.':guide.note}</p>
      </div>
    </div>
  </section>;
}
