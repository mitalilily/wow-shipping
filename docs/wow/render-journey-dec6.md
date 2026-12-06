# Render-only shipment journey revision — 6 December 2026

The supplied 23.47-second video guided the framing and timing of the added doorstep, van and hub scenes. The original homepage opens with the globe and Shipping Support. The three chapters sit one below another in the page flow and lead into the original crane, road, sea and air sequence. The final doorstep handover follows the flight.

The five WebP assets in `public/assets/wow/shipment-story/` were generated for this project. The video guided the composition of the doorstep, van, warehouse and delivery assets. The parcel was generated from a description. The existing WOW wordmark is composited separately on the van and warehouse. The illustrations do not represent company-owned facilities or vehicles.

Normal and reverse scrolling drive the van door, hub arrival and scan stage. The crane uses the original artwork and transport controller on desktop and mobile. Supporting panels reuse relevant assets, including the parcel and scan stage. The reduced-motion page presents the same chapter order.

The desktop road shares the tractor transform through the original overhead turn. On mobile, the route artwork sits on the truck wrap so the first-screen background cannot cover the original crane.

Validation: TypeScript/Vite build; isolated Chrome desktop 1440 and phone 390; chapter layout; forward and reverse movement; original crane assets; overflow, console and asset checks.

Publish target: https://wow-shipping.onrender.com/ only. No VPS commands, uploads or service changes are part of this revision. The commit uses Netlify's skip marker so its separate connected deployment is not triggered.
