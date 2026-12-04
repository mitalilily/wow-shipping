# Mobile typography and transport clarity

Compared the live `https://unitedcarriers.com/` and WOW homepages in isolated Chrome at 390 × 844 with mobile and touch emulation on 4 December 2026. Captures and measured heading markup are retained under ignored `reference/wow/mobile-comparison/`.

The reference uses nearly the full phone width for its heading and brings an upright aircraft upward over the ocean. WOW had constrained its heading to 69vw, applied tight negative tracking, and retained source text-reveal masks measured for a different typeface. The inspected markup split “Anywhere” into separate fragments and joined adjacent phrases. Its inherited overflow mask could then crop those fragments.

Phone hero text now stays in ordinary HTML instead of entering that split-text animation. The existing Manrope family, prescribed hero wording and desktop reveal remain. Text uses the available width with 5vw gutters, relaxed tracking and adequate line height. Runtime initialization waits for fonts before measuring other animated content. The globe is framed to the phone width, and both hero CTAs have explicit readable text colours.

The aircraft asset, branding, size, placement and motion remain unchanged on desktop and phone, as requested. The mobile cloud layers use the existing reference asset, with fuller coverage at the ocean handoff and a clear final reading position. Flight copy has more comfortable mobile type sizing and spacing. The reduced-motion homepage remains a static, navigable alternative.

Verification covers the intact “Anywhere” word, heading bounds, horizontal overflow, forward/reverse flight phases, cloud clearance before the final reading position, and browser errors. A persistent hero regression check is included in `tests/browser/wow.mjs`. Supporting screenshots and reports are under ignored `reference/wow/mobile-clarity/`.
