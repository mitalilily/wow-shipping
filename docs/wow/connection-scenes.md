# Animated connections and compact support panels

The update follows the client’s December 4 feedback while retaining WOW’s existing homepage hero, cargo/road/sea/air animation owners, Manrope typography and cream/navy/blue theme. The Truxcargo homepage was inspected in isolated Chrome at several time points. Its expanding hero-panel flow informed the new footer interaction; none of its images, portraits, purple/green theme, dashboard claims or platform features were reused.

## Changes

- The blank About/Contact scene was caused by `.wow-story-stage` being shared between the customer-review presentation and the sticky shipment story. The review class is now isolated as `.wow-review-stage`. The shipment stage stays compact and sticky rather than stretching to the full story height.
- Existing branded container, truck and aircraft artwork now has separate, gentle motion inside each scroll-controlled chapter. The About hero also animates its existing branded truck. Intersection observers pause asset motion when scenes leave the viewport; reduced-motion visits keep the artwork static.
- The shipping-reach line reads “From your doorstep to your destination.” About and shared company copy now mention Mohali and Delhi, with the supplied Delhi connection information. The Mohali headquarters address remains unchanged.
- The sea chapter highlights Mundra Port and Nhava Sheva (JNPA) with links to the respective official port websites. The labels sit on a readable navy surface beside the moving ship on desktop. Reduced-motion visitors receive the same port information. Connections and sailing options are described as shipment-dependent, without suggesting port ownership or guaranteed departures.
- Preparation and FAQ panels have shorter desktop spacing and distinct layouts. The preparation sheet has a clipped corner, progress line and category-dependent branded artwork; the FAQ includes a moving truck and direct contact links. Phone content stacks in a single readable column.
- “Why work with us” appears inside the footer, above contact details. Four compact expanding panels use existing freight assets. Panels advance while visible, pause during pointer/keyboard engagement, offer an explicit motion toggle, and remain manually selectable. Reduced-motion visits disable automatic cycling and continuous movement.

No new dependencies or image assets were added. Existing WhatsApp destinations, Instagram, courier logos, headquarters and enquiry behaviour are retained.

## Verification

The production build and all nine unit tests passed. Public Render checks used the existing authorized isolated Chrome runner:

- About and Contact passed at 1440×900 and 390×844. All three chapters were checked for a compact sticky stage, loaded visible artwork, movement between sampled frames and no browser errors or horizontal overflow.
- Footer panels passed at 1440×900 and 390×844, including automatic progression, pause state, manual selection, upright labels and loaded artwork. The static reduced-motion presentation passed at 320×740.
- The sea chapter passed its desktop checks, including the two port links, visible placement and solid navy surface. Its screenshot was reviewed against the moving ship.
- Existing support interactions were checked at desktop/tablet sizes. After the narrower phone check exposed inherited desktop columns, the phone grid was explicitly corrected and rechecked at 390×844 and 320×740. Checklists, story selection, FAQ filters, footer contacts and address copying remain functional.

Screenshots and JSON results are stored under the ignored `reference/wow/connection-scenes/` and `reference/wow/support-expansion/` folders. Desktop and phone captures of the inner-page chapters, work panels, preparation and FAQs were visually inspected. Browser edge caching briefly served the preceding build; verification used the published updated bundles. These checks do not establish frame-rate guarantees.
