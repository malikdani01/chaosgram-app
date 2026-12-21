# Chaosgram — measured UI (v2)

Source: Ammar's 5 reference screenshots, all 716×1600 px (WhatsApp-compressed).
Scale to canvas: 390/716 = **0.5447**. Phone status bar (ref y 0–80) excluded;
app Y = (refY − 80) × 0.5447. Canvas 390×844, nav bottom-anchored (ref app
height ≈828, so ~16px extra goes to media/grid/empty space). Values below are
CSS px at 390 width, measured with PIL (colour/bbox/row-edge detection) +
visual check. JPEG compression ⇒ ±1–2px tolerance. Font sizes inferred from
glyph (cap/digit) heights and text widths.

## Colours (sampled, not guessed)
- Background `#0c0f14` (12,15,20) — NOT pure black
- Search pill / inbox tabs `#25282d` (37,40,45)
- Profile buttons / note bubbles `#2b3036`–`#2c3038` (43,48,54)
- Text `#f5f7fa`, secondary `#c3c9d2`, hairline `#22262e`, red dot `#ff2e3f`
- Story ring gradient conic: #feda75 #fa7e1e #e1306c #c13584 #833ab4 #405de6

## Shared
- Bottom nav: h 59, solid #0c0f14 on ALL pages incl. Reels (not transparent),
  hairline top; 5 columns ×78, centres 39/117/195/273/351; icon glyph ≈21
  (SVG box 27–28), glyph top ≈10 from nav top; avatar 25, active 28 + 1.4px
  white ring; red dot 8 at avatar bottom-right. Active = filled glyph
  (home/reels/send), search = heavier stroke.
- Header: h ≈52, glyphs y 16–35, centre ≈25; plus glyph 18 at x13;
  username 19px/700, letter-spacing −.5, chevron 14, red dot 7.
- Follow pill: 69×29 (Reels 63×29), radius 8, 1px rgba(255,255,255,.55), 14px/600.
- Search pill: h 40, radius 20 (capsule), #25282d, 15.5px text, icon 19, pad 14.
- Grid (Search & Profile): 3 cols ×128.5, gap 2.2, tile h 172 (≈3:4, uniform —
  no tall-tile pattern in these references), views 12px/600 at left 7/bottom 7,
  eye 16.

## Home
- Wordmark (own name "Chaosgram", script): 29px, glyph h ≈23, centred + chevron;
  heart glyph 21 at right (x357).
- Stories: ring outer Ø93, ring 3 + 3 bg gap, photo Ø81; tops y67; x 108/211/314
  (gap ≈10, 4th clipped at edge). Own story: Ø78 plain at x13/y74, plus badge
  21 white; labels 13px, glyph top y164.5.
- Post media: starts y183, full-bleed to nav; post header OVERLAYS media
  (gradient shade), avatar ring Ø37 at x10, username 15/700 x53, sub-line 13,
  Follow 69×29 x279, 2-line menu icon 18 at x361 (not dots). No action bar
  visible in reference (tall media) — actions/likes not measurable from it.

## Reels
- Header overlay: plus x13; "Reels" 19.5/700 x110, "Friends" 19/600 x187,
  overlapping avatar dots Ø18 from x256.
- Right rail: glyph ≈21, x-centre ≈363, pitch ≈61 (heart/comment/repost/send/
  save), counts 12/600 under icons, 2-line menu last; bottom-anchored.
- Bottom: avatar ring Ø41 x15, username 15/700 x63, audio 13.5 directly under
  username, Follow 63×29, caption 14px ≈34 above nav. Nav solid.

## Inbox
- Header icons: briefcase x17, trend x58, dots x316, compose x353 (glyphs ≈20).
- Search pill x15 y65 w312 h40; "Filter" 14px x345.
- Notes: avatars Ø67 y154 (x18 / x113), bubble w76 #2c3038 12px above own,
  labels 13.5 y229, "Location off" 11.
- Tabs y263 h29 radius 9 gap 7: All 59 (white), Primary 85, General 85,
  Requests 108; 14/600.
- Chat rows: pitch 69, avatar Ø50 x17 (first y311), text x84, name 15/500,
  message 14 #c3c9d2. Only 2 chats, rest empty (as reference).

## Search
- Pill x11 y4 w334 h40 capsule; bookmark glyph 18 x360.
- Grid top y59; tiles/gaps/views as Shared. 4 full rows + clipped 5th.

## Profile
- Header: plus x13, username centred 19/700, @ icon x314, menu x359.
- Avatar Ø68 x18 y82, note bubble w68 above (covers avatar top), plus badge 21.
- Display name 15.5/700 x112 y76 + dashed circle 14.
- Stats y101: numbers 14.5/700, labels 14; columns x111 / 189 / 288.
- Bio x16 y158, 14.5px, line-height 18 (3 lines; referral line omitted, so
  gap before banner is larger than a 4-line bio would leave).
- Add banners: pill h24 y234 x15, 12.5/600, border #343a44.
- Buttons y268: 180×30 ×2, gap 7, radius 9, #2b3036, 14/600.
- Tabs: icons glyph ≈19 y309, active underline 2px y340 (short, inset 14).
- Grid top y343, 2 rows of 172 + gap, then empty background; play icon 18
  top-right, captions 11.5/700, views 12.

## Known remaining differences
- Own app name/wordmark, placeholder photos/usernames, no status bar/login/
  referral content (agreed). Icons are clean custom SVGs, not copied assets,
  so glyph shapes differ slightly. Inter vs phone font ⇒ text widths ±3%.
  Home action bar/likes absent because not visible in reference. Search pill
  sits 4px from top because status bar is excluded — add safe-area inset in
  real development.

## Light Home (2026-12-20 comparison)

Source: `IMG-20261220-WA0002.jpg` (1484x1535 sheet). Right reference cropped/
measured with PIL (annotation-line rows + colour bboxes): screenshot
**x 928-1448 (520 wide), y 146-1330** in the sheet; original phone screenshot
675x1536. Status bar y146-189 excluded. Scale to 390 CSS: **390/520 = 0.75**.
Annotation badges obscure a few left-edge glyphs (+, action heart, own story);
those are ±2px. JPEG => ±1-2px.

| Section | Sheet px | 390 CSS | Rendered (DOM probe) |
|---|---|---|---|
| 02 App header | y191-267 = 76 | **57** | 57 |
| + glyph / heart glyph / wordmark | 24 / 32x27 / 163x36 | 18 / 24x20 / 122x27 | icon boxes 28/27, script 32px |
| 03 Stories | y269-414 = 145 | **109** | 109 |
| Story ring outer | 91x91 (x1061-1151, y274-364) | **O68** | 68x68, y61 |
| Ring / white gap | ~4 / ~2 | 2.5-3 / 2 | 2.5 ring + 2 gap |
| Ring pitch / gap | 114 / 23 | **85.5 / 17** | pitch 85 |
| Own story / blue plus | ~86 / 21 | O64 / 16-19 | O64, plus 19 blue |
| Labels | glyph 13, top y375 (8 below ring) | 12px, +6 | 12/15, margin 6 |
| 04 Post header (white row) | y416-476 = 60 | **45** | 46 |
| Post avatar ring | 47x48 at x945 | **O36, left 13** | O36, left 12 |
| Username / menu | glyph 16 at x1006 / 21 wide | 14/600, x59 / box 24 | 14/600, x58, box 24 |
| Verified tick (post header only) | blue bbox x1064-1079, y434-450 = 16x17; text ends x1056, text y435-450 | **O12.8 glyph, 5px gap, centred on name** | 14 box, gap 5.0, centre dy +1, #0095f6 |
| 05 Media | y478-997 = 519 x 520 wide | **389 (that post is 1:1)** | 390x487.5 = 4:5 per brief* |
| 06 Action row | y999-1047 = 48 | **36** | 37 |
| Icons (glyph) | comment/repost h30, send 25, bookmark 26 | ~20-23 glyph | boxes 27/26/26/25/25, stroke 1.7 |
| Icon x | comment 1044, repost 1127, send 1205, bookmark 1402 | 87 / 149 / 208 / 356 | 93 / 160 / 226 / 353 (counts beside; Inter wider) |
| Counts | digit h13: 4.4K 52 88 221 | 14/600 beside icons | 14/600, gap 5, groups 18 |
| 07 Caption | left x945, line pitch ~25, 3 lines | left 13, 14/19 | left 12, 14/19 |
| View all comments / time | y1143 glyph 15 / y1178 glyph 10 | 14 grey / 10.5 uppercase grey | same |
| Gap to next post | time bottom to next header ~34 | ~22-25 | 18 margin + header pad |
| 08 Bottom nav | y1269-1330 = 61 | **46** | 47 + safe area |
| Nav icons | glyphs 28-31, centres 5 equal cols | ~22 glyph | boxes 26-27, avatar 25/28 ring, red badge |

\* The reference post itself is square (1:1 content); feed media is 4:5 as
briefed, so that one section is taller than this screenshot and everything
below it shifts down. All other sections rendered within 1px (icon x positions
within ~11px because Inter counts are wider than the phone font). No hairline
under stories in the reference (the orange line is the sheet annotation).

Light theme: white bg, #000 text, #737373 secondary, #dbdbdb hairlines,
#efefef pills/buttons, #0095f6 primary, red #ff3040 badges, gradient rings.
**Reels stays dark** (Ammar): black page + black bottom nav only on Reels,
white nav elsewhere. Repost active = deep green #0a7d42 + 2.2 stroke
(bright #35d07f on Reels). Zero counts show no number on Home; Reels rail
keeps its number. 0 comments = "Add a comment...".

## Natural media ratio (Ammar's correction, 2026-12-20)

Supersedes the 4:5 feed note above: feed media is **not** fixed square or
long. Each photo/video displays in its **own ratio automatically**, full
width, never stretched. Applies to Home feed + post detail + upload preview.

- **Clamps** (only extremes, centre crop via `object-fit:cover`):
  photos w/h **0.8 (4:5) .. 1.91**; feed videos **0.5625 (9:16) .. 1.91**.
  Inside the clamp box ratio == media ratio, so nothing is cropped at all.
  At 390: 1:1 = 390, 4:5 = 487.5, 16:9 = 219.4, 2.5:1 -> 204.2 (1.91),
  9:16 photo -> 487.5, 9:16 video = 693.3 tall.
- **Dimensions priority:** API `media_width`/`media_height` -> localStorage
  cache by media URL (`cg-media-dims-v1`, learned, capped 400) -> detected
  on load (`naturalWidth/Height`, `videoWidth/Height`), then cached.
  Known ratio is inlined at render, so no jump. Unknown (old posts, first
  sight): **4:5 placeholder** (most common feed shape), that one box
  adjusts when its media loads. Global capture-phase `load`/
  `loadedmetadata` listeners + a MutationObserver (already-cached media)
  cover every render path: feed, detail overlay, future pages.
- **Upload:** file size is read before upload and sent as
  `media_width`/`media_height` form fields (all kinds). Preview shows the
  natural ratio fitted in full-width x 340 and centred; Post uses the feed
  clamps, Reel/Story may go full 9:16.
- **Unchanged:** Reels full-screen cover, Search/Profile uniform 128.5x172
  tiles, stories full-screen, skeleton 4:5.
- Verified with generated media + mock API (screenshots `ratio-*.png`):
  all 8 feed heights exact at 390 and 360, detail, preview, upload fields.

## Icons (Ammar's two images, 2026-12-20)

Clean custom SVGs redrawn in `js/icons.js` (no rasters, no third-party
assets), 24 box, ~1.7 stroke, round caps/joins, `currentColor` (black on
white, white on Reels black), `--cutout` for filled cutouts. Our measured
fixed bottom bar stays (white, black on Reels) — only glyphs matched.

- **Home:** soft rounded house, filled when active, arched doorway cutout.
- **Reels:** rounded square + play triangle (was a clapper board); filled
  square + cutout triangle when active. Also used on the Profile reels tab.
- **Plane (inbox + share):** wide flat top, softly rounded corners, inner
  vertex left of centre, point down, inner fold line to upper right.
  Box +1 vs before (nav 27, action row 26) because the glyph is wide/short.
- **Search:** thin circle + short diagonal handle; active = 2.4 stroke
  (a magnifier has no sensible filled form).
- **Person:** circle + head + shoulders (`person`/`personF`, fallback use).
  Bottom-nav profile keeps the **real avatar** (initial-letter if none),
  per the measured reference — not regressed to a glyph.
- **Actions:** wide rounded heart (red filled when liked), near-circle
  comment bubble with a small bottom-right tail, two rounded-corner repost
  arrows (heads top-right / bottom-left), same flat-top plane, bookmark in
  the same stroke (filled when saved), counts beside at 600.
- Plus/heart in headers use the same glyphs/stroke. Icon box sizes otherwise
  as measured. Screenshots: `icons-sheet/nav/action-row/light-closeup/
  reels-dark/liked-saved.png`.

## Blue tick + ring gradient (Ammar close-ups WA0006/0007, 2026-12-20)

- **Ring is LINEAR, not conic rainbow** (old code had purple/blue/yellow — wrong).
  Sampled on a 187px story ring: bottom-left orange `#ee7236`, left `#d76435`,
  bottom `#e15f3d`, sides red `#db2a4b`, top `#cc1d60`, top-right magenta
  `#d11d74`, right `#c91a5d`. CSS: `linear-gradient(45deg,#f07d2e,#ee7236 14%,
  #e64a3d 32%,#db2a4b 54%,#d11d74 84%,#c2186e)`. Ring ~6.5px + white gap ~5px
  on 187 => stories 2.4 + 1.8 at O68; post header 1.8 + 1.8 at O36.
  No seen/grey ring in app yet; notes/profile have no rings. Your story: no
  ring, blue plus O18 `#0099ff`, 2px white border, bottom-right.
- **Verified tick:** 12-lobe scalloped/wavy seal, valley at top centre, sampled
  blue `#0099ff`, thick white check; bbox 33x34 next to a 99px avatar ring
  (glyph ~13 CSS at 14 box, gap 5). ONLY Home feed post header (Ammar's rule).

## 2-line menu icon (WA0006 close-up, 2026-12-20)

1080x160 crop; avatar ring 99px (x33-131, y37-135) = app O36, scale **.364**
(image width => 393 CSS, matches 390 canvas). Menu, PIL dark-pixel bboxes:

|  | Reference px | CSS | Old ours | New ours |
|---|---|---|---|---|
| Top line | x992-1035 = 44, y73-78 | **16.0** | 17.8 | 16.0 |
| Bottom line | x992-1021 = 30.5, y90-94 | **11.1** | 13.3 | 11.1 |
| Alignment | both start x992 | left-aligned | left | left |
| Stroke (boldness) | ~5.8 (6 top, 5+AA bottom) | **2.1** | 1.8 | 2.1, round caps |
| Centre distance | y75.5 -> 92 = 16.5 | **6.0** (edge gap 3.9) | 7.0 | 6.0 |
| Glyph total | 44 x ~22.5 | **16 x 8.1** | 17.8 x 8.8 | 16 x 8.1 |
| Right margin | 1080-1036 = 44 | **16** | 13.1 | 16 (head pad-right 10) |
| Vertical | cy 83.8 vs avatar 86 | ~centred | centred | centred |

SVG (24 box): `M5.05 9h13.9M5.05 15h9`, stroke-width 2.1 in the path
(round caps included in widths). Same glyph proportionally in post detail
(22 box) and Reels rail (23 box, white on black).

## Reels correction (WA0018 reference vs WA0008 ours, 2026-12-20)

PIL bright-pixel clusters. Ref 716x1600 scale .5447, nav top y1490; ours
702x1600 scale .5556, nav y1520. Icon centres above nav (CSS): ref heart 352,
comment 292, repost 230, share 167, save 106, menu 44 (pitch ~61-62, glyph
~22, count digits 14px ref = 12px font, centre x363); ours were ~339/278/211/
156/97/37 — same pitch, whole rail ~10px too low. Fixed: rail bottom 24->36,
pitch 62, counts fixed 15px line, 0 = no number. Header titles already at
x110 (ref 109); top 14->18, Friends dots O20 overlap 7. Creator avatar O41,
Follow 63x29 outlined r8 (other users only), blue seal tick when verified,
audio truncates before button. Caption 14/1.35, 2 lines + more/less.
Progress: ref bright row y1487-1490 just above nav => 2px white track/fill at
reel bottom, 14px touch area, rAF/timeupdate, tap/drag seek, buffering spinner.
Short screens (<=620h): pitch 54, bottom 26.

## Inbox correction (WA0016 reference vs WA0011 ours, 2026-12-20)

Ammar confirmed LIGHT theme (dark screenshot = layout only), "Search or ask
AI" (no third-party AI name). PIL, 716px, scale .5447, status bar out:
briefcase+clasp 20.7x18.5 x17, trend x57, dots 13.6x2.7 x316, compose
pencil-in-rounded-square 20.2x20.7 x353 (was bare pencil), username 19/700
centred + chevron + O7 red; pill x15 y64 314x41, sparkle-magnifier glyph 14,
Filter 14.5/600; note avatar O69, map O66 pitch 91, bubble 75 at y126,
labels 13.5, Location off 11/600; tabs y262 h30 r9 gap7 61/86/85/108
13.5/600 selected black; chats pitch 69, avatar O49 x17 y311, text x83.
Biggest fix: read name 14.5/400 + preview 14/400 grey, unread 600 black +
O8 red dot (was 500/700, everything looked bold). Time "· 1h/1w" no space,
always visible (message truncates). All controls real: search, Filter
all/unread, editable note (localStorage), archive/insights/more/account/map
sheets, compose, tabs, unread clears on open. No presence in backend, so
no fake online dot. DOM probe @390: pill 64/41, bubble 126, avatar 155 O69,
tabs 262 h30, chat 301 avatar 311 O49 text 83 — exact.

## Inbox tabs + chat text re-measured (WA0016 PIL, 2026-12-20)
Pills x27/148/319/489 img, w109/158/156/199 = 59.5/86/85/108.5 CSS,
margins 15/15, gaps ~7, h30, corner r8 (was r9). Tab text cap 8.7 CSS,
Primary 39.2 wide in 86 pill: 12.5/600 ls-.4 (was 13.5, cramped).
Requests chevron 6x10.5 SVG, 1.8 stroke, 7px gap. Chat name+preview
same size: cap 9.3 both, baselines 15.8 apart, regular stems, preview
primary colour sampled: 13/400 both lh16 ls-.35; unread 600 both.

## Search correction (WA0020 reference vs WA0012 ours, 2026-12-20)

Light theme ("Search with AI", only Reels dark). PIL pixel maps, 716px,
scale .5447, status bar (y80) out: pill x20-635 y88-161 = x11 335x40.3
capsule r21, grid top y188 = 58.8 (14.2 under pill); sparkle-search
glyph 25x25 ref = 13.6 (circle O22 ref, gap+4-point star top-right,
handle), 12 inside pill, text 9.3 after it; text cap 19 ref / width
137.8 = 14.5/400 PRIMARY colour (white on dark shot -> #262626 light,
not grey); bookmark x660-689 y108-141 = 16.3x18.5, near-square corners,
stroke 2.2, deep V, 14.2 from right, 13.6 after pill (new `bookmarkS`).
Grid exact already: tiles 236x316 ref = 128.5x172.1 (0.747, ~3:4),
gutters 4 ref = 2.2, edge to edge, centre crop.
Reel tiles: NO play badge anywhere in the reference (ours had one -
removed from Search; Profile keeps its own). Eye is not an outline:
thick upper-lid arc + filled pupil with highlight notch, 10.3x7.1,
7.6 in / glyph bottom 10.9 above tile bottom; count x42 ref,
digits 14 ref = 10.5/600 ls-.2 (2M/783K/37.4M widths within 1px),
shade only under an overlay. Views: `views_count` (or old
`view_count`), compact 783K/2M/6.3M, 0/missing = no overlay at all;
POST /posts/:id/view once per reel per session when it actually plays
in the Reels player (photo reels: on screen), silent on failure.
Explore dedupes repeated media and separates same-user neighbours;
reel tile -> Reels player on that reel, post -> detail, bookmark ->
saved. DOM probe @390: pill 11/4.5 335x40.3, grid 59, tile 128.5x172,
gutter 2.2, 0 play badges.

### Search header line-by-line audit (v21, 2026-12-20)
Previous side-by-side scaled both to same HEIGHT + status crop offset, so
rows drifted (~4px/row) — unfair. Apples-to-apples at 390 CSS width:
pill/grid/tiles exact (guide lines align); real fixes: text 14.5->14
(cap 10.3), sparkle glyph 12.5->14, bookmark stroke 2.1->1.7 (ref 1.6),
text x45.8. Ref nav 59 CSS incl. Android gesture area; ours 47 per light
Home reference. Ammar phone CSS ~393 (WA0012 nav/pill/tile ratios).

## Responsive auto-fit system (v22, 2026-12-20, Ammar's instruction)
Jis mobile mein khule, screen ke hisab se har page/section khud fit ho.
System = the block at the end of styles.css + how pages are built. RULES
FOR EVERY FUTURE PAGE:
1. Measured canvas 390-393 CSS (Ammar's phone ~393). Responsive rules must
   NOT change measured sizes at 390-399 / normal heights — use no-ops
   there (safe-area 0, truncation) or media queries outside the band,
   and prove it with a DOM probe at 390+393 before/after.
2. Fluid by construction: media full width (natural ratio), grids
   `repeat(3,1fr)` + aspect-ratio tiles, pills/rows/buttons flex with
   `min-width:0`, nav equal columns. Icons/text keep measured px on bigger
   phones (real apps show more, they do not zoom); no clamp() on measured
   fonts. Fixed-width rows only if they shrink below / grow above the band
   (Inbox tabs pattern).
3. #phone: 100% to 430 max, then centred 430 column (landscape/fold/tablet
   = phone app, never stretched). Height 100dvh + interactive-widget=
   resizes-content: URL bar/keyboard shrink the app; flex scroll areas need
   min-height:0; sheet composer sticky; sheets 88dvh.
4. Safe areas: --sat/--sab/--sal/--sar everywhere a bar touches an edge.
5. Long text never breaks layout: names ellipsis (min-width:0), captions
   clamp (tile 2 lines, reel 2 + more, note 3), comments/bio wrap anywhere.
6. Short heights: <=620 Reels rail pitch 54; <=500 (landscape/keyboard)
   rail 42, caption 1 line. Test matrix every page: 320/360/390/393/412/
   430/480/600 wide, 600/700/900+ tall, one landscape. 0 horizontal
   overflow, 0 overlaps allowed.
Audit findings v22: base was already fluid (0 overflow at every size);
fixed Inbox tabs dead space/clipping outside 390-399 (430 had 55px dead,
385 scrolled 5px, 360 stopped 45px short), header username could run
under icons if long, landscape Reels rail top -13px overlapping header,
long caption swallowing grid tiles, keyboard flex shrink, notch insets,
toast clipping, upload preview on short screens. 390/393 probes identical
before/after (tabs 267..375, hname 184, tile 130x173, rail 340).

## Profile correction (WA0017 vs WA0014, 2026-12-20, v23)
Light theme, generic @ (not Threads logo). Pixel map 716px scale .5447:
plus x13.1 18.5, username 19/700, chevron 14.2x5.4 stroke 2.2 (was half),
red O7.1, @ x314.3, hamburger x358.4 18.5 pitch 7.35 stroke 1.9. Avatar
x21 O69 y82, bubble 68.6 y55 10.5/12.3 3 lines, WHITE plus badge O17 black
plus (was blue). Name 13.5/700 ls-.6 (was 15.5), dotted O14.7 circle WITH
check. Stats x111.1/188.5/287.6, 14.5/700 + 13 labels, followers/following
tap = real backend lists. Bio 13.5/17, banner 100x22 r11 11.5/600, buttons
181x30 gap 6 r8 13.5/600 y267. Tabs y308.3: grid 3x3 rounded SQUARES (was
circles), tall reels rect 17.4x21.2, repost, tagged with top bump; underline
x19.1 w58.8 h2.2; grid y341 tiles 128.5x172 gap 2.2. Reel badge white
VERTICAL 13.1x15.3 (was horizontal), eye+views on profile reels, caption
overlay REMOVED (reference text is inside the video). His 3-line bio vs
reference 4th referral line: air under bio, sections stay on reference Ys.
Probe @390: bubble 21/55, avatar 21/82 O69, stats 111/188.3/287.5, banner
234, buttons 267, grid 341, 0 overflow 320/390/430.

## Profile icons round 2 + Home logo (2026-12-20, v24)
WA0017 pixel map: tab repost 16.3x20.7 (narrow U arrows, tips short of
opposite vertical, separate repostP; feed glyph untouched), tagged
20.2x20.2 (pointed centre bump, head O7.6, shoulders meeting bottom),
@ 18.0x20.7 stroke 2.2 generic tall @ (was thin 25px). Rest of profile
re-audited, v23 measured Ys/fonts/numbers unchanged (already 0-1px).
Home logo 32->36px + .55px text-stroke (Ammar), header 57/stories same.

## Posts scroll page (Phase 2, recording + WA0018-21, 2026-12-20, v28)
Profile grid tap -> continuous list in grid order, landed on tapped post.
1080px shots, scale .3611: header h52 scrolls away (not sticky), no bottom
nav, arrow x20, Posts 18px x67. Video overlay: avatar O34 x11 +9, user
14/600 x55, audio 12.5, menu right, mute bottom-right; autoplay muted in
view, tap pause, mute toggle. Photos: white feed header above. Own only:
eye+views+View insights, Boost 104x32 #4e61ec (sheet: coming soon, no
payment), hairline, measured actions, caption 14/19 "... more", date
recent relative / old "3 Nov", ~19 air. Sheets stack over Posts (scroll
kept); other-profile Posts is a layer (Back = same profile/scroll).
Reels tab keeps Reels player; Search unchanged.

## Home WA0022 (2026-12-20, v45)

Source `IMG-20261219-WA0022-8468c950.jpg` 716x1522, scale .5447 to 390 CSS,
PIL bboxes. Dark reference, Ammar's light theme kept (colours translated,
layout measured). This reference has the BIG stories, superseding the O68
light-sheet sizes for Home: rings O93.1 top68.1 x107.8/210.8/313.7 (pitch
103, centres 51.5/154/257/360, 4th clipped), ring 3.3 + gap 2.7, own O78.4
x12 top75.2, plus badge O22.3 (blue kept), labels glyph top165.6, post zone
top183. Header: plus glyph 18 x13.1 y18, heart 20.7x18.5 x357.3, wordmark
centred + chevron glyph 9.3x4.9 (Chaosgram 36px kept, chevron hangs off the
right so the word stays centred; tap = All posts / Photos only / Videos only
over the real feed). Post header: ring O34.9 x9.8 y190.1, username x52.8
(13.5/600 Inter), Follow pill 70x29.4 r8 x279, 2-line menu glyph 18
x360.6-378.6, stroke 1.6. Kept as a separate white row (h50, so the avatar
lands at the reference y190.5) rather than the dark-video overlay; media
therefore starts 50 lower than the reference's overlay. Follow pill shows
only for non-followed authors — the backend feed is followed+own with an
all-posts fallback when empty, so that is where it appears; real
POST /users/:u/follow, flips to Following, gone on next load. Actions/
caption/date are not visible in WA0022 (tall media) and keep their measured
light values; natural ratio, like/comment glyphs, blue tick, orange-magenta
rings, v44 nav Reels icon untouched. Nav in WA0022 is 58.8 incl. gesture
area, glyphs ~20 — our 47+safe-area nav stays (all pages). Rendered probe
390: rings x108/211/314 y68 O93, own 12.3/75.2, post ring 10/190.5 O35,
username x53, pill 276/193.3 70x29.5, menu glyph ~360. 393 same, right
anchored. Screenshots `home-wa0022-compare.png`, `home-v45-final.png`.

## Home video overlay + Your dashboard (2026-12-21, v47, with v46)

WA0022 pixels re-checked (716px, .5447, media top y183): 2-line menu BOTH
lines start x662 img = 360.6 CSS (LEFT-aligned), top x662-694 = 18.0,
bottom x662-684 = 12.5, centres 7.1 apart, right edge 378.6. The v46
preview mockup had flipped it right-aligned; code never was, but rendered
19.0/12.9, so Home gets exact `linesH` (other pages keep `lines`). Video
posts now overlay the same h50 header on the media (ring O35 x10 +7.5,
name x52, Follow 70x29.5 transparent/white outline, white menu); photos
keep the white row. CLEAN per Ammar: no white background/circle/halo/text
shadow - the ring is a masked gradient annulus (2.1 ring, ~1.3 truly
transparent gap showing the video, O28.2 photo, border 0), blue tick
filter none, only a .24->0 / 78px top shade for bright videos. No audio
line (he approved the single-row preview). Rendered probe 390: media y183,
ring 10/190.5 O35, pill 279/193.3, menu ink 360.7-378.0 / 360.7-372.7,
gap pixel == video pixel. `screenshots/home-overlay-closeup.png`,
`home-v47-final.png` (real code, demo frame).

Your dashboard WA0050 (716x1600, .5447, status ~44 off, dark -> light):
header h52 title x66.5, share/info right, 4 equal tabs h40 underline
inset 10, Summary + period, cards x14.7-375.3 r12 gap11 (Views
197.2x190.1, magenta daily chart, dates; Followers/Net 152.5x89.3),
10px band, Tools 3x2 114.4x77.4 gap9.3, green check, "Chaosgram" not
another company. White page, #f2f2f2 cards. Real data only:
GET /me/dashboard?days=7|30|90 (backend 45e4951) - view events + previous
period + daily, followers, net = new follows (unfollows untracked, said
in the info sheet); view tracking began 2026-12-20 so earlier days are 0.
Account Status real; other tools and Performance/Content/Audience honest
coming-soon. Probe 390: cards y142 (ref 142.3), band y350.1 (ref 350),
tool cards 114.1x77.4. `screenshots/dashboard-v47-final.png` is the real
page with TEST numbers in the harness; live shows the account's own.

Dashboard tabs v48 (same day): Performance WA0041/47 (metric cards
139.4x89.3, magenta chart, stacked #cc39cf/#e688de bars, interaction pills,
profile activity), Content WA0051/42 (filter + 9 sort pills, 44x58 thumbs,
row -> insights), Audience WA0049/44/46/48/43 (Followers/Net/Follows/
Unfollows, gender/age percent bars on a 100 scale, locations/languages,
active times 3h buckets + most active). Backend 31db72b + 09b1038:
story/share events (007), follow events + city/language (008), all real,
demographics >=3 only, live/bio/business 0. Harness screenshots use TEST
numbers; live shows the account's own.

## FINAL measurement audit (2026-12-21, current code incl. v50 admin)
Current code re-rendered in a sample-data harness at 390x844 (Home video
overlay, Reels, Inbox, Search, Profile, Posts) + DOM geometry probe, and
guide-line compares at the same CSS width vs WA0022/WA0018/WA0016/WA0020/
WA0053/Posts WA0018 in screenshots/final-*.png. Dashboard v49 and Insights
v43/v46 compares reused: v50 admin only added feature guards/branding
defaults (features on, no banner/logo = identical layout), no page CSS
changed. Probe: Home rings O93 x108/211/314 y68, own O78.5, media/overlay
y183, ring O35 x10 y190.5, Follow 279/193.3 70x29.5, logo 36; Reels rail
pitch 62, ring O41, progress above nav; Inbox pill 15/64 314.8x41, avatar
O69 y155, tabs y262 h30 59.5/86/85/108.5, chat O49 y311 pitch 69; Search
pill 11/4.5 335x40.3, grid y59, tiles 128.5x172 gap 2.2; Profile avatar
O69 y82, plus O19, banner y234, dashboard y267.5, tabs y357.5, grid y401.5;
Posts header h52, avatar O34, Boost 104x32, mute O25; nav h47 all pages,
0 horizontal overflow. No >1px difference found beyond Ammar's settled
exceptions (light/Reels dark, Chaosgram, generic @, logo36, plus O19,
nav47, stories O93, clean overlay, real numbers, natural media ratio,
Inter letterforms), so NO code change and no SW bump in this audit.
