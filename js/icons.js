/* Chaosgram — custom SVG icons (drawn for this app, no third-party assets).
   2026-12-20 glyphs redrawn to Ammar's two reference images: soft filled
   home with arched doorway, rounded square + play triangle, flat-top paper
   plane (wide top, point down, inner fold), thin magnifier, circle-person,
   wide rounded heart, near-circle comment bubble with a small bottom-right
   tail, two rounded-corner repost arrows. 24 box, ~1.7 stroke, round caps
   and joins, currentColor so the same glyph works black-on-white and
   white-on-black (Reels); --cutout is the surface colour for filled cutouts. */
window.CG = window.CG || {};
CG.pages = CG.pages || {};

CG.PATHS = {
key:'<circle cx="8" cy="15" r="4.2"/><path d="m11 12 8.5-8.5M16.5 6.5l2.5 2.5M14 9l2 2"/>',
link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L11.6 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6"/>',
refresh:'<path d="M20 11a8 8 0 0 0-14.3-4.6L4 8.3M4 4v4.3h4.3M4 13a8 8 0 0 0 14.3 4.6l1.7-1.9M20 20v-4.3h-4.3"/>',
logout:'<path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M15 8l4 4-4 4M19 12H9"/>',
/* Threads logo (official glyph, filled, currentColor) — profile header, left of the three lines (Ammar, 2026-12-22: real Instagram shows this, not an @ circle) */
threads:'<path fill="currentColor" stroke="none" d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221z"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
chev:'<path d="m5 9 7 7 7-7"/>',
heart:'<path d="M12 20.4C5.9 16 2.7 12.9 2.7 9.4c0-2.9 2.2-5.2 5-5.2 1.7 0 3.3.9 4.3 2.3 1-1.4 2.6-2.3 4.3-2.3 2.8 0 5 2.3 5 5.2 0 3.5-3.2 6.6-9.3 11Z"/>',
heartF:'<path fill="currentColor" stroke="none" d="M12 20.4C5.9 16 2.7 12.9 2.7 9.4c0-2.9 2.2-5.2 5-5.2 1.7 0 3.3.9 4.3 2.3 1-1.4 2.6-2.3 4.3-2.3 2.8 0 5 2.3 5 5.2 0 3.5-3.2 6.6-9.3 11Z"/>',
/* Home (WA0017/WA0016 pixel map, 716px): glyph 37x37 img = SQUARE 20.2x20.2 CSS
   (ours was narrow/tall .91, steep rounded roof, small low door, bottom line
   across the doorway). Peak pointed, roof dx18/dy14 to eaves at 39%, straight
   walls, stroke 3 img, small bottom corners, tall arched door (outer 38% wide,
   arch top 47%) OPEN at the bottom - one path, no line across the door.
   Filled (WA0002/WA0005): same square silhouette, door cutout 32% wide, top 56%. */
home:'<path stroke-width="1.6" d="M12 3.7 20.2 10.2v8.6q0 1.4-1.4 1.4h-4.1v-5.4a2.7 2.7 0 0 0-5.4 0v5.4H5.2q-1.4 0-1.4-1.4v-8.6Z"/>',
homeF:'<path fill="currentColor" stroke="none" d="M12 2.8c.6 0 1.2.2 1.7.7l5.8 5c1 .9 1.5 1.9 1.5 3.2v6.5c0 1.9-1 2.8-2.8 2.8h-3.3v-5.3a2.9 2.9 0 0 0-5.8 0V21H5.8C4 21 3 20.1 3 18.2v-6.5c0-1.3.5-2.3 1.5-3.2l5.8-5c.5-.5 1.1-.7 1.7-.7Z"/>',
/* Share/DM plane redrawn 2026-12-23 to real Instagram (Post insights ref): rounded tilted triangle, left edge kinks at the fold, short inner fold line */
send:'<path d="M5.2 4.1H19.2C21.2 4.1 22 5.9 21 7.5L14.3 19.2C13.3 21 10.4 20.7 9.9 18.7L8.4 12.4C8.3 11.8 7.9 11.3 7.5 10.9L3.7 7.3C2.2 5.9 3.2 4.1 5.2 4.1Z"/><path d="M8.3 11.7 15.4 8"/>',
sendF:'<path fill="currentColor" d="M5.2 4.1H19.2C21.2 4.1 22 5.9 21 7.5L14.3 19.2C13.3 21 10.4 20.7 9.9 18.7L8.4 12.4C8.3 11.8 7.9 11.3 7.5 10.9L3.7 7.3C2.2 5.9 3.2 4.1 5.2 4.1Z"/><path d="M8.3 11.7 15.4 8" style="stroke:var(--cutout,#fff)"/>',
search:'<circle cx="10.6" cy="10.6" r="7.1"/><path d="m15.7 15.7 4.5 4.5"/>',
/* bookmark: reference measured 24x26px (w/h .92) — wide/short, deep notch, thicker stroke */
bookmark:'<path stroke-width="1.9" d="M4.2 20.4V5.6A1.8 1.8 0 0 1 6 3.8h12a1.8 1.8 0 0 1 1.8 1.8v14.8L12 14.6Z"/>',
bookmarkF:'<path fill="currentColor" stroke="none" d="M4.2 20.4V5.6A1.8 1.8 0 0 1 6 3.8h12a1.8 1.8 0 0 1 1.8 1.8v14.8L12 14.6Z"/>',
/* Reels bookmark, separate glyph (WA0018 pixel map 2026-12-20): 33x38px
   = 18.0x20.7 CSS (ratio .87, NARROWER than Home's wide .92), near-square
   top corners (tiny radius only), straight sides, deep V notch (apex ~41%
   up from the bottom), pointed bottom tips, 3px stroke. Home bookmark
   above stays as previously measured. */
bookmarkR:'<path stroke-width="1.75" d="M4.5 20.2V3.6q0-.8.8-.8h13.4q.8 0 .8.8v16.6L12 13.6Z"/>',
bookmarkRF:'<path fill="currentColor" stroke="none" d="M4.5 20.2V3.6q0-.8.8-.8h13.4q.8 0 .8.8v16.6L12 13.6Z"/>',
comment:'<path d="M19 15.1 19.9 19.6l-4.7-.9A8.1 8.1 0 1 1 19 15.1Z"/>',
/* Posts-page-only action glyphs (WA0019 pixel map, 1080px, scale .3611;
   Home like/comment/bookmark stay untouched, Ammar said they are correct).
   COMMENT: same bubble, ONLY the tail a little shorter - reference tail tip
   (x279,y2163) barely passes the circle (bbox 60x60), ours poked well below.
   Tip 20.2,20.8 -> 19.7,20.1, bubble/arc identical.
   BOOKMARK: 50x54 img = 18.1x19.5 CSS, stroke 6 img = 2.2 (ours 2.0),
   near-square top corners (r~1.2, ours 1.9), DEEPER V (apex centreline
   y2142 = 59% down, ours 65%), straight sides, pointed tips.
   Repost untouched - Ammar said it is correct. */
/* v33 (Ammar): tail a little smaller again (tip 19.5,19.8, bubble same);
   bookmark top corners FULLY straight/square - radius 0 + miter join, the
   round global join was still curving them. Stroke/notch/size unchanged. */
commentP:'<path d="M19 15.1 19.9 19.6l-4.7-.9A8.1 8.1 0 1 1 19 15.1Z"/>',
bookmarkP:'<path stroke-width="2.08" stroke-linejoin="miter" d="M4.34 20.31V3.69h15.32v16.62L12 13.5Z"/>',
bookmarkPF:'<path fill="currentColor" stroke="none" d="M4.34 20.31V3.69h15.32v16.62L12 13.5Z"/>',
repost:'<path d="M4.9 13.4v-3a4.5 4.5 0 0 1 4.5-4.5h6.4"/><path d="m12.3 2.7 3.7 3.2-3.7 3.3"/><path d="M19.1 10.6v3a4.5 4.5 0 0 1-4.5 4.5H8.2"/><path d="M11.7 21.3 8 18.1l3.7-3.3"/>',
person:'<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="9.7" r="3"/><path d="M6.7 19.4c1-2.8 2.9-4.1 5.3-4.1s4.3 1.3 5.3 4.1"/>',
personF:'<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><circle cx="12" cy="9.7" r="3" style="stroke:var(--cutout,#fff)"/><path d="M6.7 19.4c1-2.8 2.9-4.1 5.3-4.1s4.3 1.3 5.3 4.1" style="stroke:var(--cutout,#fff)"/>',
eye:'<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
/* Search (WA0020 pixel map, 716px, scale .5447). Views eye is NOT an
   outline eye: only a thick upper-lid arc (x14-32, top 33 above tile
   bottom, ends 26 above, stroke ~2.5 ref) + a FILLED pupil (x19-27,
   O9 ref) with a small highlight notch at its top right. Glyph
   19x13 ref = 10.3x7.1 CSS, drawn large in the 24 box and shown at
   11.5. Header bookmark x660-689 y108-141 = 16.3x18.5 CSS, near-square
   top corners, stroke 4 ref = 2.2, deep V (apex centre y129 ref);
   drawn true-size in the 24 box, so the header shows it at 24. */
eyeV:'<path stroke-width="2.7" d="M2.4 13.2C4.8 7.6 8.2 5 12 5s7.2 2.6 9.6 8.2"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M12 10a5 5 0 1 0 0 10 5 5 0 1 0 0-10Zm3.1.2a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 1 0 0-3.8Z"/>',
bookmarkS:'<path stroke-width="1.7" d="M4.7 20.3V4.3q0-.6.6-.6h13.4q.6 0 .6.6v16L12 14.2Z"/>', /* v21: ref stroke 3 img = 1.6 CSS, not 2.1 */
dots:'<circle cx="4.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19.5" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
/* 2-line menu, re-measured 2026-12-20 from Ammar's WA0006 close-up
     (1080px wide, avatar ring 99px = app O36, scale .364): top line 44px
     = 16.0 CSS, bottom 30.5 = 11.1, both starting at x992 (LEFT-aligned,
     bottom ends early), stroke ~5.8px = 2.1 (bold, round caps), centres
     y75.5/92 = 6.0 apart (edge gap 3.9), total glyph 16 x 8.1, right
     margin 44px = 16. Old glyph was too wide (17.8), bottom too long
     (13.3), too thin (1.8) and too spaced (7). Path ends inset by half
     the stroke so the round caps land exactly on those widths. */
lines:'<path stroke-width="2.1" d="M5.05 9h13.9M5.05 15h9"/>',
/* Home 2-line menu, WA0022 pixels 2026-12-21 (716px, scale .5447): BOTH
     lines start at x662 img = 360.6 CSS (LEFT-aligned, never right), top
     x662-694 = 18.0 long, bottom x662-684 = 12.5, centres y374.5/387.5 img
     = 7.1 apart, right edge 378.6 (11.4 from the 390 edge). The v46 preview
     mockup had flipped it to right-aligned; the code glyph never was, but it
     rendered 19.0/12.9. This one is drawn exact for Home's 30px box
     (button x354 at 390): 18.0/12.5, stroke 1.75, pitch 7.1, left 360.6.
     Other pages keep 'lines' above, untouched. */
linesH:'<path stroke-width="1.4" d="M5.98 9.16h13M5.98 14.84h8.6"/>',
/* Home header strip menu, ref 2026-12-28 1080w scale2.748: top 18.6, bottom 12.7, stroke1.5, pitch7.6, left-aligned, right margin12. Drawn true-size in 24 box. */
linesHome:'<path stroke-width="1.5" d="M3.6 8.2h17.1M3.6 15.8h11.2"/>',
/* single music note ref: glyph ~9x10.2 */
note1:'<ellipse cx="10.3" cy="17.6" rx="4.1" ry="3" transform="rotate(-18 10.3 17.6)" fill="currentColor" stroke="none"/><rect x="13.7" y="3.4" width="2.1" height="14.2" fill="currentColor" stroke="none"/><path d="M15.8 3.4c2.6.4 4.2 2 4.4 4.7-1.5-1.9-2.9-2.6-4.4-2.8Z" fill="currentColor" stroke="none"/>',
/* Bottom-nav Reels, re-measured 2026-12-20 from WA0053 pixel map (716px,
   scale .5447) after Ammar flagged a big difference: it is NOT a square.
   Outer 33x40 img = 18.0x21.8 CSS (ours was a 20.9 square), stroke ~4 img,
   big corners (outer r ~11 img = 6.0 CSS), top 0.5 above the home glyph.
   Play triangle is an OUTLINE 16x18 img = 8.7x9.8 CSS, vertical x206-209,
   rounded tip x221, centred in the frame. Drawn for the nav's 26px box
   (units = CSS/1.083). Filled = same outer frame, cutout triangle, so it
   works black-on-white and white-on-black (dark Reels nav, --cutout). */
reels:'<rect stroke-width="1.8" x="4.6" y="3.5" width="14.8" height="18.3" rx="4.6"/><path stroke-width="1.8" d="M9.1 10.2Q9.1 8.9 10.2 9.6l3.9 2.3q1.2.75 0 1.5l-3.9 2.3Q9.1 16.4 9.1 15.1Z"/>',
reelsF:'<rect x="3.7" y="2.6" width="16.6" height="20.1" rx="5.5" fill="currentColor" stroke="none"/><path style="fill:var(--cutout,#fff)" stroke="none" d="M9.3 10Q9.3 8.7 10.4 9.4l4 2.5q1.2.75 0 1.5l-4 2.5Q9.3 16.6 9.3 15.3Z"/>',
dashUp:'<path stroke-width="3.2" d="M5 19 19 5M10 5h9v9"/>', /* WA0053 dashboard green arrow: 7.6x7.6 CSS glyph, shown at 11 */
grid:'<rect x="3.5" y="1.75" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="9.7" y="1.75" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="15.9" y="1.75" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="3.5" y="9.15" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="9.7" y="9.15" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="15.9" y="9.15" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="3.5" y="16.55" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="9.7" y="16.55" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/><rect x="15.9" y="16.55" width="4.6" height="5.2" rx="1.3" fill="currentColor" stroke="none"/>',
menu:'<path stroke-width="1.7" d="M3.7 4.8h16.6M3.7 12h16.6M3.7 19.2h16.6"/>', /* WA0017: lines 18.5 wide, pitch 7.35, stroke 1.9 (was short/thin) */
compose:'<path d="M12 20.5h8.5"/><path d="M16.7 3.8a2.3 2.3 0 0 1 3.3 3.3L8 19l-4.4 1.2L4.8 15.8Z"/>',
/* Inbox header, re-measured 2026-12-20 by pixel map of WA0016 (716px,
   scale .5447) after Ammar flagged the two outer icons. Trend + dots were
   right and stay untouched.
   BRIEFCASE (ref x31-69, y109-143 = 20.7x18.5 CSS): NO centre clasp at all
   (that was our mistake). Wide rectangular handle (x42-59, legs x43.5/57),
   a lid WIDER than the body (x31-69, y116-128, near-square corners), the
   lower body inset 2 ref px a side (x33-67, to y143), and TWO short
   vertical straps at x43.5/56.5 — in line with the handle legs — crossing
   the lid line, ~2.4 CSS above it and ~2.4 below. Stroke ~3.5 ref = 1.9.
   COMPOSE (ref x648-685, y107-145 = 20.2x20.7 CSS): the square is OPEN at
   the top right, not closed — top edge stops at x668, right edge only
   starts at y124.5, both with round caps; square 19.1, corners ~2.8.
   The pencil pokes out through that opening, 3 ref px above the square:
   45 degrees, edges 10.5 ref px apart horizontally, rounded top cap, a
   cross band 3.1 CSS below the cap, and an L-shaped nib (diagonal turns
   vertical, then horizontal) at the bottom left. Stroke 1.9.
   Both glyphs are drawn true-size in the 24 box, so the header shows them
   at 24 (they were 26/27, i.e. too big as well as the wrong shape). */
brief:'<path d="M8.45 7.65V4.8a1.1 1.1 0 0 1 1.1-1.1h4.9a1.1 1.1 0 0 1 1.1 1.1v2.85"/><rect x="2.6" y="7.65" width="18.8" height="4.63" rx=".4"/><path d="M3.83 12.28v7.55a.5.5 0 0 0 .5.5h15.34a.5.5 0 0 0 .5-.5v-7.55"/><path stroke-width="2" d="M8.45 10.8v2.95M15.55 10.8v2.95"/>',
trend:'<path d="m2.8 17.8 5.8-6.2 3.8 3.8 7.4-7.8"/><path d="M14.8 7.2h5.4v5.4"/>',
composeSq:'<path d="M11.9 4.2H5.6a2.8 2.8 0 0 0-2.8 2.8v11.5a2.8 2.8 0 0 0 2.8 2.8h11.3a2.8 2.8 0 0 0 2.8-2.8v-6.4"/><!-- pencil: flat straight-cut top end, sharp corners (Ammar 2026-12-20), not round joins --><path stroke-linejoin="miter" stroke-linecap="square" d="M6.6 13.9 17.8 2.7l3 3L9.5 17H6.6Z"/><path stroke-linecap="butt" d="m15.35 5.05 3 3"/>',
sparkSearch:'<path d="M15.9 8.2a6.7 6.7 0 1 0 .7 4.1"/><path d="m15.4 15.6 4.3 4.3"/><path fill="currentColor" stroke="none" d="M17.6 2.4c.5 2.2 1 2.7 3.2 3.2-2.2.5-2.7 1-3.2 3.2-.5-2.2-1-2.7-3.2-3.2 2.2-.5 2.7-1 3.2-3.2Z"/>',
/* Profile tab icons round 2 (WA0017 pixel map, 716px scale .5447):
   REPOST TAB is NOT the feed glyph — 16.3x20.7 CSS, two narrow U arrows,
   verticals x433/461, horizontals y653/677, tips x456/439 (tips stop
   SHORT of the opposite vertical), small sharp wings, stroke 3 img=1.9.
   TAGGED 20.2x20.2: near-square frame x608-644, top y653 with a small
   POINTED centre bump (peak y647, base x621-632), head circle O7.6
   centre y662, shoulders arc from y673 MEETING the bottom edge.
   @ 18.0x20.7, stroke 4 img=2.2: tall generic @. Ammar round 3: the outer
   line now STARTS at the top-right, sweeps over the top, down the left,
   along the bottom and up the right, then curls INWARD toward a clear
   lowercase a (oval bowl + straight vertical stem). Own generic drawing,
   not a third-party logo. Own drawings. */
repostP:'<path d="M4.6 13.4V8.7A3.5 3.5 0 0 1 8.1 5.2h8.6"/><path d="m13.2 2 3.8 3.2-3.8 3.2"/><path d="M19.4 10.6v4.7a3.5 3.5 0 0 1-3.5 3.5H7.3"/><path d="m10.8 22-3.8-3.2 3.8-3.2"/>',
tagged:'<path d="M9.2 5.4c.8-1.9 1.7-3 2.8-3s2 1.1 2.8 3H18a3.2 3.2 0 0 1 3.2 3.2V18a3.2 3.2 0 0 1-3.2 3.2H6A3.2 3.2 0 0 1 2.8 18V8.6A3.2 3.2 0 0 1 6 5.4Z"/><circle cx="12" cy="10.6" r="3.1"/><path d="M5.7 21.2c1.2-3.4 3.5-5 6.3-5s5.1 1.6 6.3 5"/>',
at:'<ellipse stroke-width="2.2" cx="10.9" cy="14.1" rx="3" ry="3.3"/><path stroke-width="2.2" d="M13.9 10.8v6.6"/><path stroke-width="2.2" d="M19 5.3C17.2 3.4 14.8 2.75 12 2.75 7.3 2.75 4.1 6.8 4.1 12s3.2 9.25 7.9 9.25c4.4 0 7.9-3.2 7.9-7.75 0-3-1.9-4.9-4.5-5.1"/>',
/* v67: solid note beside the audio name (Reels, Posts) */
musicF:'<path stroke-width="2.6" d="M9 18V5.4l11-2.2V16"/><path stroke-width="4" stroke-linecap="butt" d="M8 6.6 21 4"/><circle cx="6.4" cy="18.2" r="3" fill="currentColor"/><circle cx="17.4" cy="16" r="3" fill="currentColor"/>',
music:'<path d="M9 18.5V6l11-2.2v12.4"/><circle cx="6.2" cy="18.5" r="2.9"/><circle cx="17.2" cy="16.2" r="2.9"/>',
edits:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8.5 6 3.5-6 3.5Z"/>',
play:'<path fill="currentColor" stroke="none" d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2c.6-.4.6-1.3 0-1.7l-11-7.2c-.7-.5-1.6 0-1.6.8Z"/>',
back:'<path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5"/>',
/* Dashboard back only (v49 ref): flatter than generic back - ink x15.3,
   20.2x15.3 CSS at 390 (head pl9 + button pad2 + 29px box), title x66. */
backD:'<path stroke-width="1.45" d="M19.6 12H4.3M10.8 6.3 4.3 12l6.5 5.7"/>',
x:'<path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/>',
check:'<path d="m4.5 12.5 5 5 10-11"/>',
camera:'<rect x="3" y="7" width="18" height="13.5" rx="3.5"/><circle cx="12" cy="13.8" r="3.6"/><path d="M8.5 7 10 4.2h4L15.5 7"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.6" cy="9.4" r="1.8"/><path d="m4 18 5.5-5.5 3.5 3.5 3-3L20.5 18"/>',
trash:'<path d="M4.5 6.5h15M9.5 6.5v-2h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>',
share:'<path d="M12 15.5v-12M7.5 8 12 3.5 16.5 8"/><path d="M5 13.5V20a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20v-6.5"/>',
volume:'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.8a7.5 7.5 0 0 1 0 10.4"/>',
playBadge:'<rect x="5.4" y="4.3" width="13.2" height="15.4" rx="4.4" fill="currentColor" stroke="none"/><path d="m10.3 9 4.6 3-4.6 3Z" fill="#000" stroke="none"/>', /* WA0017: white VERTICAL rounded badge 13.1x15.3, was horizontal */
/* verified tick, redrawn 2026-12-20 from Ammar's close-up (WA0006): NOT a
   plain circle — a 12-lobe wavy/scalloped seal (valley at top centre, radius
   9.83-11.27 of the 24 box, so the waves stay visible at ~13px), sampled blue
   #0099ff (see .vbadge), thick white check. Own drawing, no third-party asset. */
verified:'<path fill="currentColor" stroke="none" d="M11.67 2.08Q12.00 2.17 12.33 2.08Q12.66 1.98 13.02 1.76Q13.38 1.54 13.77 1.35Q14.16 1.15 14.54 1.13Q14.92 1.11 15.24 1.32Q15.55 1.53 15.80 1.89Q16.04 2.25 16.24 2.62Q16.44 2.99 16.68 3.24Q16.91 3.49 17.25 3.57Q17.58 3.65 18.00 3.64Q18.42 3.63 18.86 3.66Q19.29 3.69 19.63 3.86Q19.97 4.03 20.14 4.37Q20.31 4.71 20.34 5.14Q20.37 5.58 20.36 6.00Q20.35 6.42 20.43 6.75Q20.51 7.08 20.76 7.32Q21.01 7.56 21.38 7.76Q21.75 7.96 22.11 8.20Q22.47 8.45 22.68 8.76Q22.89 9.08 22.87 9.46Q22.85 9.84 22.65 10.23Q22.46 10.62 22.24 10.98Q22.02 11.34 21.92 11.67Q21.83 12.00 21.92 12.33Q22.02 12.66 22.24 13.02Q22.46 13.38 22.65 13.77Q22.85 14.16 22.87 14.54Q22.89 14.92 22.68 15.24Q22.47 15.55 22.11 15.80Q21.75 16.04 21.38 16.24Q21.01 16.44 20.76 16.68Q20.51 16.91 20.43 17.25Q20.35 17.58 20.36 18.00Q20.37 18.42 20.34 18.86Q20.31 19.29 20.14 19.63Q19.97 19.97 19.63 20.14Q19.29 20.31 18.86 20.34Q18.42 20.37 18.00 20.36Q17.58 20.35 17.25 20.43Q16.91 20.51 16.68 20.76Q16.44 21.01 16.24 21.38Q16.04 21.75 15.80 22.11Q15.55 22.47 15.24 22.68Q14.92 22.89 14.54 22.87Q14.16 22.85 13.77 22.65Q13.38 22.46 13.02 22.24Q12.66 22.02 12.33 21.92Q12.00 21.83 11.67 21.92Q11.34 22.02 10.98 22.24Q10.62 22.46 10.23 22.65Q9.84 22.85 9.46 22.87Q9.08 22.89 8.76 22.68Q8.45 22.47 8.20 22.11Q7.96 21.75 7.76 21.38Q7.56 21.01 7.32 20.76Q7.09 20.51 6.75 20.43Q6.42 20.35 6.00 20.36Q5.58 20.37 5.14 20.34Q4.71 20.31 4.37 20.14Q4.03 19.97 3.86 19.63Q3.69 19.29 3.66 18.86Q3.63 18.42 3.64 18.00Q3.65 17.58 3.57 17.25Q3.49 16.92 3.24 16.68Q2.99 16.44 2.62 16.24Q2.25 16.04 1.89 15.80Q1.53 15.55 1.32 15.24Q1.11 14.92 1.13 14.54Q1.15 14.16 1.35 13.77Q1.54 13.38 1.76 13.02Q1.98 12.66 2.08 12.33Q2.17 12.00 2.08 11.67Q1.98 11.34 1.76 10.98Q1.54 10.62 1.35 10.23Q1.15 9.84 1.13 9.46Q1.11 9.08 1.32 8.76Q1.53 8.45 1.89 8.20Q2.25 7.96 2.62 7.76Q2.99 7.56 3.24 7.32Q3.49 7.08 3.57 6.75Q3.65 6.42 3.64 6.00Q3.63 5.58 3.66 5.14Q3.69 4.71 3.86 4.37Q4.03 4.03 4.37 3.86Q4.71 3.69 5.14 3.66Q5.58 3.63 6.00 3.64Q6.42 3.65 6.75 3.57Q7.08 3.49 7.32 3.24Q7.56 2.99 7.76 2.62Q7.96 2.25 8.20 1.89Q8.45 1.53 8.76 1.32Q9.08 1.11 9.46 1.13Q9.84 1.15 10.23 1.35Q10.62 1.54 10.98 1.76Q11.34 1.98 11.67 2.08Z"/><path d="m7.2 12.4 3.2 3.2 6.4-6.9" style="stroke:var(--vtick,#fff)" stroke-width="3.1" fill="none"/>',
reelsP:'<rect stroke-width="1.8" x="4.2" y="1.5" width="15.6" height="19.4" rx="4.5"/><path stroke-width="1.8" d="M8.8 8.8Q8.8 7.5 9.9 8.2l4.2 2.3q1.2.7 0 1.4l-4.2 2.3Q8.8 14.9 8.8 13.6Z"/>', /* WA0053 tab: outer 17.4x21.2 (rect was centreline-sized, so ~2px too big), outline play 8.7 wide */
dashCheck:'<circle cx="12" cy="12" r="9.6" stroke-width="2.4" stroke-dasharray="0.1 4.4"/><path stroke-width="2.2" d="m8 12.4 2.7 2.7 5.3-5.8"/>', /* dotted circle WITH a check inside (WA0017), was empty dashed ring */
chevP:'<path stroke-width="2.2" d="m4.8 8.5 7.2 6.2 7.2-6.2"/>',
muted:'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>',
/* Your dashboard (WA0050, 2026-12-21), own drawings: info O21, green status
   check O13.6, money 13.7x10.3, recap circular arrow, calendar, chevron. */
info:'<circle cx="12" cy="12" r="9.3" stroke-width="1.7"/><path stroke-width="1.9" d="M12 11v5.4"/><circle cx="12" cy="7.8" r="1.15" fill="currentColor" stroke="none"/>',
checkF:'<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="m7.6 12.6 3 3 5.8-6.4" stroke="#fff" stroke-width="2.4"/>',
money:'<rect x="2.6" y="6.2" width="18.8" height="11.6" rx="1.8" stroke-width="1.7"/><circle cx="12" cy="12" r="3" stroke-width="1.7"/><circle cx="5.8" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="18.2" cy="12" r="1" fill="currentColor" stroke="none"/>',
recap:'<path stroke-width="1.8" d="M4.6 12a7.4 7.4 0 1 1 2.2 5.2"/><path stroke-width="1.8" d="M4.2 17.8v-5h5"/><path stroke-width="1.8" d="M12 8.2V12l2.8 1.8"/>',
calendar:'<rect x="3.4" y="5" width="17.2" height="16" rx="2.4" stroke-width="1.7"/><path stroke-width="1.7" d="M3.4 10h17.2M8 2.8V6.6M16 2.8v3.8"/><circle cx="8" cy="14" r="1.05" fill="currentColor" stroke="none"/><circle cx="12" cy="14" r="1.05" fill="currentColor" stroke="none"/><circle cx="16" cy="14" r="1.05" fill="currentColor" stroke="none"/><circle cx="8" cy="17.6" r="1.05" fill="currentColor" stroke="none"/><circle cx="12" cy="17.6" r="1.05" fill="currentColor" stroke="none"/>',
chevR:'<path stroke-width="2.1" d="m9 4.8 7.2 7.2-7.2 7.2"/>',
extLink:'<path stroke-width="1.8" d="M10 5H5.6A1.6 1.6 0 0 0 4 6.6v12.8A1.6 1.6 0 0 0 5.6 21h12.8A1.6 1.6 0 0 0 20 19.4V14"/><path stroke-width="1.8" d="M14 4h6v6M20 4 11.5 12.5"/>',
shop:'<path stroke-width="1.7" d="M4 10.2V20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9.8"/><path stroke-width="1.7" d="M3 6.4 4.6 3.4h14.8L21 6.4a3.2 3.2 0 0 1-6 1.6 3.4 3.4 0 0 1-6 0A3.2 3.2 0 0 1 3 6.4Z"/><path stroke-width="1.7" d="M9.5 21v-6h5v6"/>'
};

CG.icon = function (name, size, width) {
  size = size || 24; width = width || 1.8;
  return '<span class="ic"><svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round">' + (CG.PATHS[name] || '') + '</svg></span>';
};
