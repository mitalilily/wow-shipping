# Vehicle branding and sea-to-air transition

The vehicle decal follows the aircraft reference: the supplied four-colour emblem, lowercase Arial lettering, navy `wow`, and orange `shippings`. `tools/wow/brand_vehicle_assets.mjs` generates the shared SVG wordmark and applies it to the side-view truck and container. It is idempotent.

`tools/wow/render_truck_sequence.mjs` composites that same SVG decal over the original truck frames and overhead container without altering their camera sequence. The 45 even-numbered WebP frames continue to serve the original 89-frame timeline by sharing adjacent frames. The existing blue cab treatment is retained. Updated vehicle, frame and animation entry URLs carry a brand query parameter so cached older decals do not remain visible after deployment.

To regenerate the decals and animation assets before a build:

```sh
node tools/wow/brand_vehicle_assets.mjs
node tools/wow/render_truck_sequence.mjs
npm run build
```

The sea-to-air bridge now has left, centre and right cloud layers with a stronger peak opacity and a masked upper/lower edge. Its scroll timeline clears the cloud bank before the flight chapter reaches the reading position. The airplane path, copy stacking and reduced-motion alternative remain in place. Phone layouts use the same bridge with separately sized clouds.

The phone flight and cloud timelines follow the current section geometry from the actual scroll wrapper, using two reusable GSAP progress tweens. This avoids the recovered runtime's stale phone scroll-proxy instance without changing that global animation owner. Native scroll and resize listeners, progress tweens and scoped timelines are removed when the breakpoint changes or the component unmounts. Desktop retains its existing ScrollTrigger scrub.

Customer-review provenance and the snapshot's limits are recorded in `google-reviews.md`.
