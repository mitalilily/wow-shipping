import {shipmentArtwork} from '../../content/site';

export type LogisticsKind = 'parcel' | 'documents' | 'scan' | 'van' | 'hub' | 'door' | 'support';
const vehicleMark = '/assets/wow/brand/vehicle-wordmark.svg';

export function LogisticsScene({kind = 'parcel', moving = true}: {kind?: LogisticsKind; moving?: boolean}) {
  const ground = kind === 'van' || kind === 'hub' || kind === 'door';
  const packageScene = kind === 'parcel' || kind === 'scan' || kind === 'support';
  return <svg className={`lg-scene lg-${kind}${moving ? ' lg-moving' : ''}`} viewBox="0 0 720 440" aria-hidden="true">
    <path d="M65 390h590" stroke="currentColor" opacity=".16"/>
    {ground && <ellipse cx="360" cy="372" rx="264" ry="13" fill="#264050" opacity=".10"/>}
    {kind === 'hub' && <>
      <image href={shipmentArtwork + 'hub.webp'} x="85" y="42" width="550" height="344"/>
      <image href={vehicleMark} x="303" y="106" width="120" height="21"/>
    </>}
    {(kind === 'van' || kind === 'hub') && <g transform={kind === 'hub' ? 'translate(284 189) scale(.51)' : undefined}>
      <g className="lg-van">
        <image href={shipmentArtwork + 'van.webp'} x="84" y="100" width="550" height="275"/>
        <image href={vehicleMark} x="145" y="193" width="145" height="27"/>
      </g>
    </g>}
    {kind === 'door' && <image className="lg-handover" href={shipmentArtwork + 'delivery.webp'} x="150" y="30" width="420" height="358"/>}
    {packageScene && <>
      <ellipse cx="360" cy="362" rx="157" ry="14" fill="#163c50" opacity=".10"/>
      <image className="lg-parcel" href={shipmentArtwork + 'parcel.webp'} x="177" y="74" width="366" height="287"/>
      {kind === 'scan' && <>
        <path d="M167 340V113h386v227" fill="none" stroke="#7997a4" strokeWidth="9"/>
        <path className="lg-scan-beam" d="M174 190h372" stroke="#168aab" strokeWidth="3"/>
        <circle cx="544" cy="122" r="5" fill="#39aa97"/>
      </>}
      {kind === 'support' && <g className="lg-support">
        <circle cx="533" cy="153" r="68" fill="#e5f1f0" stroke="#a4bec4"/>
        <path d="M500 174v-21a33 33 0 0 1 66 0v21m-1 9v8h-24" fill="none" stroke="#226b8e" strokeWidth="7"/>
        <rect x="492" y="159" width="17" height="26" rx="6" fill="#2c4e65"/>
        <rect x="558" y="159" width="17" height="26" rx="6" fill="#2c4e65"/>
      </g>}
    </>}
    {kind === 'documents' && <g className="lg-documents">
      <path d="m245 114 208 22-22 230-208-22Z" fill="#b3c6cc"/>
      <path d="m261 91 208 22-22 230-208-22Z" fill="#fffdf6" stroke="#c4d0cf"/>
      <image href={vehicleMark} x="277" y="128" width="150" height="28" transform="rotate(6 277 128)"/>
      <path d="m277 193 150 15m-154 19 127 13m-130 20 82 8" stroke="#9fb2b8" strokeWidth="5"/>
      <g className="lg-document-check">
        <circle cx="467" cy="312" r="37" fill="#147e85"/>
        <path d="m449 312 12 12 24-28" fill="none" stroke="#fffdf2" strokeWidth="6"/>
      </g>
    </g>}
  </svg>;
}
