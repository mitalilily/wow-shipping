/** Decorative route geometry. Static, lightweight, and outside the reading order. */
export function SurfaceArt({kind='routes'}:{kind?:'routes'|'orbit'|'dots'}) {
  return <div className={`wow-surface-art wow-surface-art-${kind}`} aria-hidden="true"><svg viewBox="0 0 1200 800" fill="none" preserveAspectRatio="xMidYMid slice">
    {kind==='routes'&&<g stroke="currentColor" strokeWidth="1">{Array.from({length:9},(_,index)=><path key={index} d={`M ${-160+index*19} -40 C ${700+index*13} ${-90+index*20}, ${40+index*14} ${450+index*14}, ${580+index*32} ${360+index*15} S ${1220+index*8} ${480+index*20}, 1340 ${900+index*12}`}/>)}</g>}
    {kind==='orbit'&&<g stroke="currentColor" strokeWidth="1">{[180,225,270,315,360,405].map(radius=><circle key={radius} cx="1050" cy="600" r={radius}/>)}<path d="M80 700C400 620 630 780 850 520S1120 110 1260 30" strokeDasharray="3 9"/><circle cx="850" cy="520" r="6" fill="currentColor" stroke="none"/></g>}
    {kind==='dots'&&<g fill="currentColor">{Array.from({length:14},(_,row)=>Array.from({length:24},(_,column)=><circle key={`${row}-${column}`} cx={column*24+600} cy={row*24+80} r="1.4"/>))}</g>}
  </svg></div>;
}
