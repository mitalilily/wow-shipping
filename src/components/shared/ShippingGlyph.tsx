type Kind='door'|'quote'|'people'|'tracking'|'world';
export function ShippingGlyph({kind}:{kind:Kind}) {
  return <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind==='door'&&<><path d="M6 28V5h20v23M12 28V14h9v14M3 28h26M17 21h.1"/><path d="M10 9h2M20 9h2"/></>}
    {kind==='quote'&&<><path d="M8 3h16v26l-4-2-4 2-4-2-4 2V3ZM12 9h8M12 14h8M12 19h4"/></>}
    {kind==='people'&&<><circle cx="12" cy="10" r="5"/><path d="M3 28v-4a9 9 0 0 1 18 0v4M22 6a5 5 0 0 1 0 10M25 20a8 8 0 0 1 4 7"/></>}
    {kind==='tracking'&&<><path d="m4 9 12-6 12 6v14l-12 6-12-6V9Zm0 0 12 6 12-6M16 15v14M10 6l12 6"/><path d="m8 19 3 2"/></>}
    {kind==='world'&&<><circle cx="16" cy="16" r="13"/><ellipse cx="16" cy="16" rx="6" ry="13"/><path d="M3 16h26M6 8.5h20M6 23.5h20"/></>}
  </svg>;
}
