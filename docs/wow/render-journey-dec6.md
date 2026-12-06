# Render-only shipment journey revision — 6 December 2026

The supplied 23.47-second video guided the framing and timing of the added doorstep, van, hub and freight scenes. The original homepage opens with the globe and Shipping Support. The added chapters then lead into the existing road, sea and air sequence, with a final doorstep handover after the flight.

The seven WebP assets in `public/assets/wow/shipment-story/` were generated for this project. The video guided the composition of the doorstep, van, warehouse, reach stacker, container and delivery assets. The parcel was generated from a description. The existing WOW wordmark is composited separately on the van and warehouse. The illustrations do not represent company-owned facilities or vehicles.

Normal and reverse scrolling drive the van door, hub arrival, scan stage and crane lift. The crane chassis, boom, spreader and carried container are independently animated. Supporting panels reuse relevant assets, including the parcel and scan stage. The reduced-motion page presents each chapter in normal reading order.

The missing desktop road was outside the earlier phone-only patch. A road now shares the tractor transform so it follows the original overhead turn. Phone road treatment remains.

Validation: TypeScript/Vite build; isolated Chrome desktop 1440 and phone 390; chapter controls; forward/reverse movement; road phases; benefit selection; About, Tracking and Contact routes; overflow, console and asset checks. Capture evidence is under ignored reference/wow/dec6. Illustration motion is not a claim of physical device frame rate or owned fleet/facilities.

Publish target: https://wow-shipping.onrender.com/ only. No VPS commands, uploads or service changes are part of this revision. The commit uses Netlify's skip marker so its separate connected deployment is not triggered.
