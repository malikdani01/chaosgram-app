/* Chaosgram — custom SVG icons (drawn for this app, no third-party assets) */
window.CG = window.CG || {};
CG.pages = CG.pages || {};

CG.PATHS = {
plus:'<path d="M12 5v14M5 12h14"/>',
chev:'<path d="m5 9 7 7 7-7"/>',
heart:'<path d="M12 20.6C6.9 16.6 3 13.4 3 9.4 3 6.5 5.2 4.2 8 4.2c1.6 0 3.1.8 4 2.1.9-1.3 2.4-2.1 4-2.1 2.8 0 5 2.3 5 5.2 0 4-3.9 7.2-9 11.2Z"/>',
heartF:'<path fill="currentColor" stroke="none" d="M12 20.6C6.9 16.6 3 13.4 3 9.4 3 6.5 5.2 4.2 8 4.2c1.6 0 3.1.8 4 2.1.9-1.3 2.4-2.1 4-2.1 2.8 0 5 2.3 5 5.2 0 4-3.9 7.2-9 11.2Z"/>',
home:'<path d="M3.5 10.2 12 3l8.5 7.2V20a1.5 1.5 0 0 1-1.5 1.5h-4.2v-6.3H9.2v6.3H5A1.5 1.5 0 0 1 3.5 20Z"/>',
homeF:'<path fill="currentColor" stroke="none" d="M12 2.6 21.5 10v9.6c0 1-.8 1.8-1.8 1.8h-4.4v-6.6h-6.6v6.6H4.3c-1 0-1.8-.8-1.8-1.8V10Z"/>',
send:'<path d="M21.5 2.5 11 13"/><path d="M21.5 2.5 15 21.5l-4-8.5-8.5-4Z"/>',
sendF:'<path fill="currentColor" d="M21.5 2.5 15 21.5l-4-8.5-8.5-4Z"/><path d="M21.5 2.5 11 13" style="stroke:var(--cutout,#fff)"/>',
search:'<circle cx="11" cy="11" r="7.2"/><path d="m20.5 20.5-4.6-4.6"/>',
bookmark:'<path d="M6.5 3.5h11V21L12 16.8 6.5 21Z"/>',
bookmarkF:'<path fill="currentColor" stroke="none" d="M6.5 3.5h11V21L12 16.8 6.5 21Z"/>',
comment:'<path d="M12 3.2a8.8 8.8 0 1 0 4.5 16.4L21 21l-1.3-4.3A8.8 8.8 0 0 0 12 3.2Z"/>',
repost:'<path d="m16.5 3.8 3.7 3.7-3.7 3.7"/><path d="M20.2 7.5H8a4.5 4.5 0 0 0-4.5 4.5v1"/><path d="m7.5 20.2-3.7-3.7 3.7-3.7"/><path d="M3.8 16.5H16a4.5 4.5 0 0 0 4.5-4.5v-1"/>',
eye:'<path d="M2.2 12S5.8 5.8 12 5.8 21.8 12 21.8 12 18.2 18.2 12 18.2 2.2 12 2.2 12Z"/><circle cx="12" cy="12" r="3.1"/>',
dots:'<circle cx="4.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19.5" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
lines:'<path d="M4 8.5h16M8 15.5h12"/>',
reels:'<rect x="3" y="3" width="18" height="18" rx="5.5"/><path d="M3.4 8.2h17.2M7.2 3.4 10 8.2M13.4 3.4l2.8 4.8"/><path fill="currentColor" stroke="none" d="m10.2 11.2 5 3-5 3Z"/>',
reelsF:'<rect x="3" y="3" width="18" height="18" rx="5.5" fill="currentColor" stroke="none"/><path style="fill:var(--cutout,#fff)" stroke="none" d="m10.2 8.8 5.6 3.2-5.6 3.2Z"/>',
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
verified:'<path fill="currentColor" stroke="none" d="M12 1.8l2.4 2 3.1-.3 1 3 2.8 1.4-1.2 2.9 1.2 2.9-2.8 1.4-1 3-3.1-.3-2.4 2-2.4-2-3.1.3-1-3L3.7 13.7l1.2-2.9L3.7 7.9 6.5 6.5l1-3 3.1.3Z"/><path d="m8.6 12.3 2.3 2.3 4.5-4.7" stroke="#fff" stroke-width="2.2"/>',
muted:'<path d="M4 9.5v5h3.5L12.5 19V5L7.5 9.5Z"/><path d="m15.5 9.5 5 5M20.5 9.5l-5 5"/>'
};

CG.icon = function (name, size, width) {
  size = size || 24; width = width || 1.8;
  return '<span class="ic"><svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round">' + (CG.PATHS[name] || '') + '</svg></span>';
};
