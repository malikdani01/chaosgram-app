# Chaosgram — section-by-section checklist vs Ammar's 5 references

References: WA0022 Home, WA0018 Reels, WA0016 Inbox, WA0020 Search, WA0017
Profile (716×1600, status bar excluded, scaled to 390 — see MEASUREMENTS.md).
DOM-probed at 390 after this pass; numbers below are the rendered values.

Agreed differences on every page: own name **Chaosgram** + own icon (no
Instagram name/logo), no phone status bar/clock/battery/call timer, no login,
placeholder photos + invented usernames, no referral content, custom SVG icons.

## Shared
- [x] Background #0c0f14 (sampled, not pure black), pills #25282d, buttons #2b3036
- [x] Bottom nav h59, solid on all 5 pages incl. Reels, hairline top, 5 equal
      columns (78 each at 390), filled active icon, avatar 25 / active 28 +
      white ring, red dot bottom-right
- [x] Header h52, username 19/700 −.5 spacing, chevron, red dot

## 1. Home
- [x] + left, script wordmark 29px centred + chevron, heart right
- [x] Stories: own Ø78 at x13/y74 + white plus badge 21, "Your story"
- [x] Rings Ø93 (3px ring + 3px gap) at x108, 4th clipped at edge, labels 13
- [x] Post media starts **y183** (was 191), full-bleed
- [x] Header overlays media w/ gradient: ring Ø37 x10, username 15/700 **x53**,
      verified seal, "Made with Edits" sub-line 13, Follow 69×29 **x279**,
      2-line menu (not dots)
- [x] Action bar/likes/caption/comments/time below media (not visible in his
      reference because the media filled the screen — needed in a real feed)

## 2. Reels
- [x] Full-bleed media, + left, "Reels" 19.5/700 **x110**, "Friends" 19/600
      **x187** + overlapping avatar dots Ø18
- [x] Right rail centre **x363**, pitch 61: heart/comment/repost/send/save
      with 12/600 counts under each, 2-line menu last, no audio thumbnail
      (none in reference)
- [x] Avatar ring Ø41 x15, username 15/700 + verified seal, audio 13.5
      directly under username, Follow **63×29** (was 68), caption 14
- [x] Solid nav; snap scrolling; first reel is his own, so correctly no Follow

## 3. Inbox
- [x] Briefcase + trend icons, chaoson_replay centred + chevron + red dot,
      dots, compose
- [x] Capsule pill x15 y65 w313 h40 "Search or ask AI", Filter 14
- [x] Notes Ø67 y154, "Unpopular opinion…" bubble, Your note, ✕ Location off, Map
- [x] Tabs **y263** (was 278) h29 r9: All 59 white / Primary 85 / General 85 /
      Requests 108 ›
- [x] Chat rows pitch 69, avatar Ø50 x17 first at **y311** (was 329), text x84,
      name 15/500, preview 14, 2 chats then empty space
- [ ] Floating mini-player at bottom-right in his screenshot — intentionally
      not built: it is a transient picture-in-picture of a playing reel, not
      part of the Inbox page. Can be added later if he wants it.

## 4. Search
- [x] Capsule pill x11 **w334** (was 324) h40 "Search with AI", bookmark right
- [x] Grid y59, 3 × 128.5, gap 2.2, tiles 172 uniform (no tall tiles in ref)
- [x] Eye 16 + view count 12/600 bottom-left of every tile

## 5. Profile
- [x] + left, chaoson_replay centred + chevron + red dot, @ icon, hamburger
- [x] Avatar Ø68 x18 y82, "Ask friends anything…" bubble, plus badge
- [x] BroWasSerious 15.5/700 x112 + dashed circle
- [x] Stats **y101** (was 108), columns **112 / 189 / 288**: 6 posts,
      194 followers, 46 following
- [x] Bio 14.5/18, 3 lines (referral line omitted), + Add banners pill h24 **y234**
- [x] Edit/Share 180×30 gap 7 r9 **y268** (was 272)
- [x] Tabs: dotted grid / reels / reposts / tagged, short inset underline
- [x] Grid **y343** (was 355), tiles 172, white play badge top-right, caption,
      eye + views, 2 rows then empty background

## Responsive (Android)
Tested 320×640, 360×568/740/800, 375×812, 390×844, 412×640/915, 430×932 —
automated DOM checks (document overflow, element spill, nav pinned to bottom,
header/rail/tab/stat overlaps, overlay + composer on screen, Back closes chat)
plus screenshots. Result: **no horizontal overflow or clipping at any size.**
- Grids fluid: tile 105.2 (320) → 118.5 (360) → 128.5 (390) → 135.9 (412) → 141.9 (430), ratio kept
- Nav always 5 equal columns, bottom-pinned; stories/notes scroll horizontally
- Reels rail stays clear of the header even at 568 tall; caption/audio truncate
- 360: inbox tabs switch from measured fixed widths to fit (they would clip);
  Reels header tightens. 320: smaller username header, tabs, stat labels
- Long usernames, audio lines, sub-lines, chat previews ellipsise
- Note: at 360/412 the *fixed* measured sizes (story rings Ø93, nav h59, fonts)
  stay the same physical size, exactly like a real Android app — only the
  fluid parts (grids, media, nav columns, pills) spread or shrink.

## Known remaining differences
- Inter vs the phone font: text widths ±3%, note bubbles wrap to 2–3 lines
- Icon glyph shapes differ slightly (custom SVGs, not copied assets)
- Search pill uses safe-area inset on a real phone (reference had a status bar)
- Home post media 4:5 so actions are reachable, not screen-filling tall media
- Placeholder photos/usernames, dog placeholder avatar, seed reels are images
  until Ammar uploads videos
- No backend: data lives on the device; messages are local only

## 2026-12-20 light theme
- [x] Whole app light (white/#000/#737373/#efefef/#dbdbdb); Reels + its nav dark
- [x] Home re-measured from comparison sheet (MEASUREMENTS.md): header 57,
      rings O68 pitch 85, white post header 46, counts beside icons incl.
      working repost/share, no "X likes" line, uppercase timestamp, nav 47
- [x] Screenshots screenshots/light-*.png; 320-430 no overflow; no console errors
