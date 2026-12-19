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
