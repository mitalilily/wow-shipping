# Render-only shipment journey revision — 6 December 2026

Reference: the supplied 23.47-second video was sampled at 0, 4, 8, 12, 16 and 20 seconds. It establishes van collection, sorting-hub handling and onward freight. The original homepage content and transport controllers are retained.

Added pickup / hub / dispatch chapters, with a final doorstep handover after air freight. Chapter links and normal scrolling select scenes; reverse scrolling restores earlier scenes. Original SVG geometry provides separate branded van, parcel, scan point, documents, warehouse, forklift and doorway compositions. Supporting pages and benefit panels use context-specific scenes rather than one repeating container. Scene animation pauses off-screen where observed by the component and respects reduced-motion preferences.

The missing desktop road was outside the earlier phone-only patch. A road now shares the tractor transform so it follows the original overhead turn. Phone road treatment remains.

Validation: TypeScript/Vite build; isolated Chrome desktop 1440 and phone 390; chapter controls; forward/reverse movement; road phases; benefit selection; About, Tracking and Contact routes; overflow, console and asset checks. Capture evidence is under ignored reference/wow/dec6. Illustration motion is not a claim of physical device frame rate or owned fleet/facilities.

Publish target: https://wow-shipping.onrender.com/ only. No VPS commands, uploads or service changes are part of this revision. The commit uses Netlify's skip marker so its separate connected deployment is not triggered.
