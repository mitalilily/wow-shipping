# Homepage backgrounds and two section redesigns

The supplied screenshots informed the use of restrained curves, dotted fields and broad gradients. The update uses WOW’s existing blue, navy, warm ivory and soft teal rather than copying Truxcargo’s purple/green palette or imagery.

## Design changes

- The hero receives a quiet warm/cool gradient wash. Its existing globe, typography, branded aircraft and scroll-animation owners remain unchanged.
- The company introduction has fine route curves and an ivory-to-teal wash; customer stories have a different orbital treatment and a subtle navy gradient behind the quote.
- The courier directory has a small dotted corner field and a soft edge gradient. Existing courier artwork and links are retained.
- “Why choose WOW” is redesigned from a second accordion into a manual benefit explorer: five keyboard-accessible selections, a focused explanation, a practical note and the existing animated freight artwork. A curved edge and faint orbital field frame the scene.
- “Before you send” becomes a navy dispatch workspace with the branded artwork alongside a light folded checklist. Category selection, per-category checked items and progress feedback remain functional.
- FAQs and the footer use separate light gradient treatments. The existing expanding footer panels gain restrained tonal gradients, while their controls and motion are retained.

`SurfaceArt` supplies lightweight static SVG geometry. Every instance is marked `aria-hidden`, excluded from pointer interactions, positioned behind content and clipped within its section. No images, font packages, animation libraries or dependencies were added. The transport motion implementation and existing brand assets were not changed.

## Verification

The production build and all nine unit tests passed. Public Render verification used the authorized isolated Chrome runner.

The support interaction suite passed at 1440×900, 768×1024, 390×844 and 320×740 in reduced-motion mode, and at desktop/phone sizes with the normal shipment journey. Checks cover benefit selection, customer stories, per-category preparation checklists, FAQ filtering, native disclosure controls, both contact links, directions and address-copy feedback. No horizontal overflow or uncaught browser errors occurred.

Additional surface checks confirmed gradient backgrounds, hidden decorative semantics and non-interactive art layers across the introduction, reviews, courier directory and footer at desktop and phone sizes. The normal-motion hero was captured and visually reviewed. Courier logos were decoded before the final directory screenshot.

Desktop and phone screenshots of both redesigned sections were reviewed. The freight artwork was adjusted to remain fully in frame on desktop; the unchanged-input desktop interaction and scroll checks passed again after that CSS adjustment. Screenshot capture now waits for all images within each reviewed section to decode.

Evidence is saved in the ignored `.codex-tools/surface-review/` and `reference/wow/support-expansion/` directories. These checks do not measure sustained rendering performance.
