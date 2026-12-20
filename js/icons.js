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
plus:'<path d="M12 5v14M5 12h14"/>',
chev:'<path d="m5 9 7 7 7-7"/>',
heart:'<path d="M12 20.4C5.9 16 2.7 12.9 2.7 9.4c0-2.9 2.2-5.2 5-5.2 1.7 0 3.3.9 4.3 2.3 1-1.4 2.6-2.3 4.3-2.3 2.8 0 5 2.3 5 5.2 0 3.5-3.2 6.6-9.3 11Z"/>',
heartF:'<path fill="currentColor" stroke="none" d="M12 20.4C5.9 16 2.7 12.9 2.7 9.4c0-2.9 2.2-5.2 5-5.2 1.7 0 3.3.9 4.3 2.3 1-1.4 2.6-2.3 4.3-2.3 2.8 0 5 2.3 5 5.2 0 3.5-3.2 6.6-9.3 11Z"/>',
home:'<path d="M12 3.1c.5 0 .9.2 1.3.5l6 5.7c.5.4.7 1 .7 1.7v8a1.9 1.9 0 0 1-1.9 1.9H5.9A1.9 1.9 0 0 1 4 19v-8c0-.7.2-1.3.7-1.7l6-5.7c.4-.3.8-.5 1.3-.5Z"/><path d="M9.8 20.9v-4.4a2.2 2.2 0 0 1 4.4 0v4.4"/>',
homeF:'<path fill="currentColor" stroke="none" d="M12 2.8c.6 0 1.1.2 1.5.6l6.2 5.9c.5.5.8 1.1.8 1.8v8a2 2 0 0 1-2 2h-4.1v-4.7a2.4 2.4 0 0 0-4.8 0v4.7H5.5a2 2 0 0 1-2-2v-8c0-.7.3-1.3.8-1.8l6.2-5.9c.4-.4.9-.6 1.5-.6Z"/>',
send:'<path d="M4.4 5h15.2q1.9 0 1.1 1.7L11.6 19.9q-.7 1.4-1.4.1L7.6 12.5 3.3 6.7Q2.4 5 4.4 5Z"/><path d="M7.6 12.5 18 8"/>',
sendF:'<path fill="currentColor" d="M4.4 5h15.2q1.9 0 1.1 1.7L11.6 19.9q-.7 1.4-1.4.1L7.6 12.5 3.3 6.7Q2.4 5 4.4 5Z"/><path d="M7.6 12.5 18 8" style="stroke:var(--cutout,#fff)"/>',
search:'<circle cx="10.6" cy="10.6" r="7.1"/><path d="m15.7 15.7 4.5 4.5"/>',
/* bookmark: reference measured 24x26px (w/h .92) — wide/short, deep notch, thicker stroke */
bookmark:'<path stroke-width="1.9" d="M4.2 20.4V5.6A1.8 1.8 0 0 1 6 3.8h12a1.8 1.8 0 0 1 1.8 1.8v14.8L12 14.6Z"/>',
bookmarkF:'<path fill="currentColor" stroke="none" d="M4.2 20.4V5.6A1.8 1.8 0 0 1 6 3.8h12a1.8 1.8 0 0 1 1.8 1.8v14.8L12 14.6Z"/>',
comment:'<path d="M17.9 16.7 20.2 20.8l-5.3-1.7A8.2 8.2 0 1 1 17.9 16.7Z"/>',
repost:'<path d="M4 14v-4a4.5 4.5 0 0 1 4.5-4.5H19"/><path d="m15.7 2.3 3.3 3.2-3.3 3.2"/><path d="M20 10v4a4.5 4.5 0 0 1-4.5 4.5H5"/><path d="m8.3 21.7-3.3-3.2 3.3-3.2"/>',
person:'<circle cx="12" cy="12" r="8.8"/><circle cx="12" cy="9.7" r="3"/><path d="M6.7 19.4c1-2.8 2.9-4.1 5.3-4.1s4.3 1.3 5.3 4.1"/>',
personF:'<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><circle cx="12" cy="9.7" r="3" style="stroke:var(--cutout,#fff)"/><path d="M6.7 19.4c1-2.8 2.9-4.1 5.3-4.1s4.3 1.3 5.3 4.1" style="stroke:var(--cutout,#fff)"/>',
eye:'<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
dots:'<circle cx="4.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19.5" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
/* 2-line menu, reference 2026-12-20: top line long, bottom shorter and
     LEFT-aligned (both start together, bottom ends early) — not mirrored. */
lines:'<path d="M4 8.5h16M4 15.5h11.5"/>',
reels:'<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2"/><path d="M10.1 8.5l6.1 3.5-6.1 3.5Z"/>',
reelsF:'<rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5.2" fill="currentColor" stroke="none"/><path style="fill:var(--cutout,#fff)" stroke="none" d="M10.1 8.3l6.4 3.7-6.4 3.7Z"/>',
grid:'<circle cx="5" cy="5" r="1.9" fill="currentColor" stroke="none"/><circle cx="12" cy="5" r="1.9" fill="currentColor" stroke="none"/><circle cx="19" cy="5" r="1.9" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.9" fill="currentColor" stroke="none"/><circle cx="5" cy="19" r="1.9" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.9" fill="currentColor" stroke="none"/><circle cx="19" cy="19" r="1.9" fill="currentColor" stroke="none"/>',
menu:'<path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17"/>',
compose:'<path d="M12 20.5h8.5"/><path d="M16.7 3.8a2.3 2.3 0 0 1 3.3 3.3L8 19l-4.4 1.2L4.8 15.8Z"/>',
brief:'<rect x="2.8" y="7.5" width="18.4" height="12.5" rx="2.2"/><path d="M8.5 7.5V6a2.5 2.5 0 0 1 2.5-2.5h2A2.5 2.5 0 0 1 15.5 6v1.5M2.8 13h18.4"/>',
trend:'<path d="m3 17.5 6-6 4 4 8-8.5"/><path d="M14.5 6.8H21v6.5"/>',
tagged:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="12" cy="10.2" r="3.1"/><path d="M6.4 19.2c1.2-2.5 3.2-3.7 5.6-3.7s4.4 1.2 5.6 3.7"/>',
at:'<circle cx="12" cy="12" r="3.6"/><path d="M15.6 9.2v4.3a2.6 2.6 0 0 0 5.2 0V12a8.8 8.8 0 1 0-3.4 6.9"/>',
music:'<path d="M9 18.5V6l11-2.2v12.4"/><circle cx="6.2" cy="18.5" r="2.9"/><circle cx="17.2" cy="16.2" r="2.9"/>',
edits:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m10 8.5 6 3.5-6 3.5Z"/>',
play:'<path fill="currentColor" stroke="none" d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2c.6-.4.6-1.3 0-1.7l-11-7.2c-.7-.5-1.6 0-1.6.8Z"/>',
back:'<path d="M19 12H5.5M11 5.5 4.5 12l6.5 6.5"/>',
x:'<path d="m5.5 5.5 13 13M18.5 5.5l-13 13"/>',
check:'<path d="m4.5 12.5 5 5 10-11"/>',
camera:'<rect x="3" y="7" width="18" height="13.5" rx="3.5"/><circle cx="12" cy="13.8" r="3.6"/><path d="M8.5 7 10 4.2h4L15.5 7"/>',
image:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.6" cy="9.4" r="1.8"/><path d="m4 18 5.5-5.5 3.5 3.5 3-3L20.5 18"/>',
trash:'<path d="M4.5 6.5h15M9.5 6.5v-2h5v2M6.5 6.5l1 13.5h9l1-13.5M10 10.5v6M14 10.5v6"/>',
share:'<path d="M12 15.5v-12M7.5 8 12 3.5 16.5 8"/><path d="M5 13.5V20a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20v-6.5"/>',
volume:'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.8a7.5 7.5 0 0 1 0 10.4"/>',
playBadge:'<rect x="2.5" y="4" width="19" height="16" rx="5" fill="currentColor" stroke="none"/><path d="m10 8.8 5.4 3.2-5.4 3.2Z" fill="#000" stroke="none"/>',
/* verified tick, measured 2026-12-20 from the reference post header: blue
   disc O12.8 CSS next to a 14px username (sheet 16x17px x .75), white tick,
   edges only softly lobed at that size. Drawn here (12 soft lobes, r 10.05-
   10.9 of the 24 box) — no third-party asset. */
verified:'<path fill="currentColor" stroke="none" d="M10.70 1.70Q12.00 1.10 13.30 1.70Q14.60 2.29 16.03 2.43Q17.45 2.56 18.28 3.73Q19.11 4.89 20.27 5.72Q21.44 6.55 21.57 7.97Q21.71 9.40 22.30 10.70Q22.90 12.00 22.30 13.30Q21.71 14.60 21.57 16.03Q21.44 17.45 20.27 18.28Q19.11 19.11 18.28 20.27Q17.45 21.44 16.03 21.57Q14.60 21.71 13.30 22.30Q12.00 22.90 10.70 22.30Q9.40 21.71 7.97 21.57Q6.55 21.44 5.72 20.27Q4.89 19.11 3.73 18.28Q2.56 17.45 2.43 16.03Q2.29 14.60 1.70 13.30Q1.10 12.00 1.70 10.70Q2.29 9.40 2.43 7.97Q2.56 6.55 3.73 5.72Q4.89 4.89 5.72 3.73Q6.55 2.56 7.97 2.43Q9.40 2.29 10.70 1.70Z"/><path d="m7.6 12.5 3 3 5.9-6.4" stroke="#fff" stroke-width="2.6" fill="none"/>',
muted:'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>'
};

CG.icon = function (name, size, width) {
  size = size || 24; width = width || 1.8;
  return '<span class="ic"><svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round">' + (CG.PATHS[name] || '') + '</svg></span>';
};
