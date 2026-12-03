# Homepage support expansion

The homepage retains the established Manrope typography, cream/navy/blue palette, branded imagery and shipment animation. The globe, cargo/road/sea scenes, flight component and brand assets are unchanged from `b1e330a`. No Truxcargo imagery, colours, customer claims or platform features were copied.

Truxcargo was reviewed in isolated Chrome as a reference for information depth and useful lower-page navigation. The implementation stays in WOW’s existing React architecture without new dependencies or image assets.

The lower-page order is now customer stories, courier directory, Why choose WOW, shipment preparation, shipping questions, the existing animated quote invitation and the resource footer. Both the normal and reduced-motion homepages use the shared components.

- Customer stories use a manual selector and two existing customer excerpts from https://www.wowshippings.com/. The two quoted excerpts total 23 words. No ratings, extra customers or invented results were added.
- Why choose WOW sits directly after the courier directory. Five native disclosures cover doorstep support, quotation details, human support, shipment follow-up and domestic/international enquiries.
- Shipment preparation offers three useful checklists. Checked items remain associated with their shipment category during the visit.
- The familiar split FAQ structure now includes eight questions, topic filtering and direct contact links. Native disclosures retain keyboard operation.
- The footer adds shipping shortcuts, expandable information groups, address-copy feedback and a directions link using the supplied headquarters address. Both numbers still open their respective WhatsApp chats; the supplied Instagram and coverage statement remain available.

Native disclosure and filter changes notify the existing scroll runtime to recalculate layout. There are no added scroll pins or automatic carousels. New visual transitions respect reduced-motion preferences.

## Verification

The production build and all nine unit tests passed. The published Render build was checked with `tests/browser/support-sections.mjs`:

- Reduced-motion layout and interactions passed at 1440×900, 768×1024, 390×844 and 320×740, with no horizontal overflow or uncaught browser errors.
- Story selection, per-category checklists, FAQ topics, keyboard disclosure controls, footer links and address-copy feedback passed. The clipboard write is stubbed in the test to avoid modifying the desktop clipboard.
- Normal-motion desktop and phone journeys passed at 1440×900 and 390×844. Checks traverse the original journey, change lower-page content, use the footer FAQ shortcut, return to the aircraft section and then return towards the hero.
- Desktop and phone screenshots of all five enhanced sections were reviewed. Review attribution and FAQ spacing were refined after visual inspection.

Browser results and screenshots are stored under the ignored `reference/wow/support-expansion/` directory. These checks do not establish frame-rate guarantees.
