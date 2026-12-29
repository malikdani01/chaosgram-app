/* Chaosgram — dynamic branding + app control config + ADMIN PANEL (v51:
   hamburger sidebar, har app page ka apna alag control page).
   One config drives everything Ammar can change without code:
     GET /api/config  (public) — app name, icon / splash / symbol / logo /
     default avatar, registration, maintenance, feature on/off, texts,
     accent colour, limits, feed mode.
   Cached in localStorage so the splash / logo paint instantly in the right
   branding, then refreshed in the background on every open. If the server
   is old or unreachable the defaults below are exactly the measured app as
   it was — nothing moves.
   The panel itself (#/admin) is only for is_admin accounts; the FIRST admin
   claims the app once at #/admin-setup (server decides, this is just UI).
   Honest limit, also written in the panel: pixel layout (sizes, spacing,
   measured pages) is NOT admin-editable — that lives in code on purpose.
   No animations anywhere in the panel: plain paints, light thumbnails. */
(function () {
  var esc = CG.esc;
  var KEY = 'cg-app-config-v1';
  var FEATURES = ['stories', 'reels', 'messages', 'insights', 'dashboard', 'boost', 'highlights',
    'search', 'comments', 'likes', 'reposts', 'shares', 'saves', 'notifications', 'create_posts', 'notes', 'follows'];
  var URL_KEYS = ['icon_url', 'splash_url', 'symbol_url', 'logo_url', 'default_avatar_url'];
  var TEXT_KEYS = ['announcement_banner', 'maintenance_message', 'support_email', 'terms_text', 'privacy_text',
    'home_empty_text', 'login_subtitle', 'signup_subtitle'];
  /* page-wise show/hide switches: sab default ON (= measured app jaisi thi) */
  var BOOL_KEYS = ['show_verified_ticks', 'home_show_stories', 'home_show_follow_pill', 'home_show_counts',
    'reels_show_counts', 'reels_show_progress', 'reels_autoplay', 'inbox_show_notes', 'inbox_show_unread_dot',
    'search_show_views', 'search_include_reels', 'search_include_posts', 'search_mosaic', 'profile_show_stats',
    'profile_show_reel_views', 'profile_show_symbol', 'profile_show_add_banners', 'posts_default_sound',
    'posts_show_views_row', 'insights_show_engagement', 'insights_show_audience', 'yourdash_show_performance',
    'yourdash_show_content', 'yourdash_show_audience', 'notifications_show_badge', 'stories_show_your_story',
    /* v53: har page ke apne hisse, sab default ON = measured app jaisi thi */
    'double_tap_like', 'nav_show_inbox_badge', 'comments_show_timestamps',
    'home_autoplay_videos', 'home_videos_muted', 'home_show_caption', 'home_show_comments_line',
    'home_show_timestamp', 'home_show_filter', 'home_show_create_button', 'home_show_notifications_heart',
    'home_include_videos', 'home_include_photos',
    'reels_show_caption', 'reels_show_follow_button', 'reels_show_audio_line', 'reels_show_create_button',
    'reels_show_friends', 'reels_loop_videos',
    'inbox_show_tabs', 'inbox_show_search', 'inbox_show_filter', 'inbox_show_compose', 'inbox_show_timestamps',
    'search_show_users', 'search_show_saved_button',
    'profile_tab_reels', 'profile_tab_reposts', 'profile_tab_tagged', 'profile_show_share_button',
    'profile_show_dashboard_card', 'profile_show_note_bubble', 'profile_show_bio', 'profile_show_create_button',
    'posts_show_caption', 'posts_show_timestamp', 'posts_autoplay_videos', 'stories_show_ring',
    'insights_show_boost_row', 'yourdash_show_tools',
    'create_show_post_option', 'create_show_reel_option', 'create_show_story_option',
    'signup_show_optional_fields', 'signup_show_bio'];
  /* default OFF wale switch: key na aye (purana server / cache) to OFF hi
     rahenge, warna app khud hi badal jayegi. CG.opt() inhi ko parhta hai. */
  var OFF_KEYS = ['comments_newest_first'];
  var TITLE_KEYS = ['search_placeholder', 'inbox_search_placeholder', 'reels_title', 'profile_dashboard_text',
    'boost_button_text', 'notifications_title', 'comments_title'];
  /* v53 (Ammar): filhal koi tang limit nahi - defaults bare hain, wo khud
     baad mein set karega. Upload ki chhat 100 MB asal hai (Cloudinary free
     video ~100 MB, photo ~10 MB), is liye us se bara number jhoota hoga.
     Insights min 3: ek bande ki info kabhi nahi. */
  var NUM_RANGES = [['caption_limit', 1, 50000], ['upload_max_mb', 1, 100], ['story_hours', 1, 720],
    ['comment_limit', 1, 20000], ['message_limit', 1, 50000], ['bio_limit', 1, 5000],
    ['insights_min_people', 3, 100], ['explore_limit', 6, 500]];
  var DEF = {
    app_name:'Chaosgram', icon_url:null, splash_url:null, symbol_url:null,
    logo_url:null, default_avatar_url:null,
    registration_open:true, maintenance:false,
    feature_stories:true, feature_reels:true, feature_messages:true,
    feature_insights:true, feature_dashboard:true, feature_boost:true,
    feature_highlights:true, feature_search:true, feature_comments:true, feature_likes:true,
    feature_reposts:true, feature_shares:true, feature_saves:true, feature_notifications:true,
    feature_create_posts:true, feature_notes:true, feature_follows:true, show_verified_ticks:true,
    home_show_stories:true, home_show_follow_pill:true, home_show_counts:true,
    reels_show_counts:true, reels_show_progress:true, reels_autoplay:true,
    inbox_show_notes:true, inbox_show_unread_dot:true, search_show_views:true,
    search_include_reels:true, search_include_posts:true, search_mosaic:true, profile_show_stats:true,
    profile_show_reel_views:true, profile_show_symbol:true, profile_show_add_banners:true,
    posts_default_sound:true, posts_show_views_row:true, insights_show_engagement:true,
    insights_show_audience:true, yourdash_show_performance:true, yourdash_show_content:true,
    yourdash_show_audience:true, notifications_show_badge:true, stories_show_your_story:true,
    double_tap_like:true, nav_show_inbox_badge:true, comments_show_timestamps:true,
    comments_newest_first:false,
    home_autoplay_videos:true, home_videos_muted:true, home_show_caption:true,
    home_show_comments_line:true, home_show_timestamp:true, home_show_filter:true,
    home_show_create_button:true, home_show_notifications_heart:true,
    home_include_videos:true, home_include_photos:true,
    reels_show_caption:true, reels_show_follow_button:true, reels_show_audio_line:true,
    reels_show_create_button:true, reels_show_friends:true, reels_loop_videos:true,
    inbox_show_tabs:true, inbox_show_search:true, inbox_show_filter:true,
    inbox_show_compose:true, inbox_show_timestamps:true,
    search_show_users:true, search_show_saved_button:true,
    profile_tab_reels:true, profile_tab_reposts:true, profile_tab_tagged:true,
    profile_show_share_button:true, profile_show_dashboard_card:true,
    profile_show_note_bubble:true, profile_show_bio:true, profile_show_create_button:true,
    posts_show_caption:true, posts_show_timestamp:true, posts_autoplay_videos:true,
    stories_show_ring:true, insights_show_boost_row:true, yourdash_show_tools:true,
    create_show_post_option:true, create_show_reel_option:true, create_show_story_option:true,
    signup_show_optional_fields:true, signup_show_bio:true,
    search_placeholder:'Search with AI', inbox_search_placeholder:'Search or ask AI',
    reels_title:'Reels', profile_dashboard_text:'Your dashboard', boost_button_text:'Boost post',
    notifications_title:'Notifications', comments_title:'Comments',
    accent_color:'#0095f6', caption_limit:10000, upload_max_mb:100, story_hours:24,
    comment_limit:5000, message_limit:10000, bio_limit:1000, insights_min_people:3, explore_limit:200,
    feed_mode:'followed', announcement_banner:'', maintenance_message:'',
    support_email:'', terms_text:'', privacy_text:'',
    home_empty_text:'', login_subtitle:'', signup_subtitle:''
  };

  function okURL(v) {
    return typeof v === 'string' && v && !/[\s"'<>]/.test(v) &&
      /^(https?:\/\/|\/(?!\/)|assets\/|icons\/)/.test(v) ? v : null;
  }
  function clean(c) {
    var o = {}, k;
    for (k in DEF) o[k] = DEF[k];
    if (!c || typeof c !== 'object') return o;
    if (typeof c.app_name === 'string' && c.app_name.trim()) o.app_name = c.app_name.trim().slice(0, 40);
    URL_KEYS.forEach(function (k) { o[k] = okURL(c[k]); });
    o.registration_open = c.registration_open !== false;
    o.maintenance = c.maintenance === true;
    FEATURES.forEach(function (f) { o['feature_' + f] = c['feature_' + f] !== false; });
    BOOL_KEYS.forEach(function (k) { o[k] = c[k] !== false; });
    OFF_KEYS.forEach(function (k) { o[k] = c[k] === true; });
    TITLE_KEYS.forEach(function (k) {          /* titles khali nahi: khali aya to default */
      if (typeof c[k] === 'string' && c[k].trim()) o[k] = c[k].trim().slice(0, 60);
    });
    TEXT_KEYS.forEach(function (k) { if (typeof c[k] === 'string') o[k] = c[k]; });
    if (/^#[0-9a-fA-F]{6}$/.test(c.accent_color || '')) o.accent_color = c.accent_color.toLowerCase();
    NUM_RANGES.forEach(function (r) {
      var n = Number(c[r[0]]);
      if (n > 0) o[r[0]] = Math.min(r[2], Math.max(r[1], Math.round(n)));
    });
    if (c.feed_mode === 'everyone' || c.feed_mode === 'followed') o.feed_mode = c.feed_mode;
    return o;
  }

  var cached = null;
  try { cached = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
  CG.brand = clean(cached);
  CG.appName = function () { return CG.brand.app_name; };
  CG.feat = function (f) { return CG.brand['feature_' + f] !== false; };
  CG.brandURL = function (k) { return CG.brand[k] ? CG.mediaURL(CG.brand[k]) : ''; };
  CG.defaultAvatarURL = function () { return CG.brandURL('default_avatar_url'); };

  /* ---- branding pieces the pages use (defaults = measured look) ---- */
  CG.homeLogoHTML = function () {
    var u = CG.brandURL('logo_url');
    return u ? '<img class="brand-home-logo" src="' + esc(u) + '" alt="' + esc(CG.appName()) + '">'
             : '<span class="word">' + esc(CG.appName()) + '</span>';
  };
  CG.authLogoHTML = function () {
    var u = CG.brandURL('logo_url');
    return u ? '<img class="auth-logo-img" src="' + esc(u) + '" alt="' + esc(CG.appName()) + '">'
             : '<div class="auth-logo">' + esc(CG.appName()) + '</div>';
  };
  /* splash: the full image set in Branding, else the app mark, centre. The first
     uploaded splash (p2elrx...) is retired; any new upload is used. */
  CG.splashHTML = function () {
    return '<img class="brand-splash" src="assets/Splash.png" alt="">';
    var u = CG.brandURL('splash_url');
    if (u && u.indexOf('p2elrx0cdgeadpdognrp') < 0) return '<img class="brand-splash" src="' + esc(u) + '" alt="' + esc(CG.appName()) + '">';
    return '<div class="cg-splash"><svg class="cg-mark" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="116" fill="#1F3DFF"/><g transform="translate(256 256) scale(1.12) translate(-262 -256)"><path d="M343 176 A118 118 0 1 0 343 336" fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round"/><circle cx="366" cy="256" r="33" fill="#FFD23F"/></g></svg></div>';
  };
  /* profile @ jagah: Ammar ka symbol, bilkul usi 24px box mein, koi bg nahi */
  CG.symbolHTML = function () {
    var u = CG.brandURL('symbol_url');
    return u ? '<img class="brand-symbol" src="' + esc(u) + '" alt="">' : CG.icon('at', 24, 2.2);
  };
  CG.bannerHTML = function () {
    var t = (CG.brand.announcement_banner || '').trim();
    if (!t) return '';
    try { if (localStorage.getItem('cg-banner-seen') === t) return ''; } catch (e) {}
    return '<div class="brand-banner"><span>' + esc(t) + '</span>' +
      '<button data-act="announce-dismiss" aria-label="Close announcement">' + CG.icon('x', 17, 2) + '</button></div>';
  };

  function applyBrand() {
    document.title = CG.appName();
    var m = document.querySelector('meta[name="application-name"]');
    if (m) m.setAttribute('content', CG.appName());
    var icon = CG.brandURL('icon_url');
    document.querySelectorAll('link[rel="icon"]').forEach(function (l) {
      if (!l.dataset.orig) l.dataset.orig = l.getAttribute('href') || '';
      l.setAttribute('href', icon || l.dataset.orig);
    });
    /* accent: primary buttons / links only (--blue). Default is the same
       #0095f6 the app was measured with; verified tick etc stay put. */
    document.documentElement.style.setProperty('--blue', CG.brand.accent_color);
    document.documentElement.style.setProperty('--accent', CG.brand.accent_color);
  }

  CG.setBrand = function (c) {
    var before = JSON.stringify(CG.brand);
    CG.brand = clean(c);
    try { localStorage.setItem(KEY, JSON.stringify(CG.brand)); } catch (e) {}
    applyBrand();
    if (JSON.stringify(CG.brand) === before) return false;
    /* features / placeholders / logo badle hain: khuli hui app wahin ke
       wahin dobara paint ho jati hai, scroll wahi rehta hai */
    if (CG.user && CG._appLoaded && CG.renderAll) { CG.renderAll(true); CG.route(); }
    return true;
  };

  var brandFlight = null;
  CG.loadBrand = function () {
    if (brandFlight) return brandFlight;
    brandFlight = CG.api('/config', {auth:false}).then(function (j) {
      CG.setBrand((j && j.config) || j || {});
      CG.checkMaintenance();
    }).catch(function () { /* purana server / offline: cache ya defaults */ })
      .finally(function () { brandFlight = null; });
    return brandFlight;
  };

  /* ---- maintenance: non-admin ko saaf screen, admin hamesha andar ---- */
  CG.showMaintenance = function () {
    var b = document.getElementById('auth'); b.hidden = false;
    var msg = (CG.brand.maintenance_message || '').trim() ||
      'App abhi maintenance mein hai. Thori der mein wapis aa jayegi — tumhara account aur posts bilkul safe hain.';
    b.innerHTML = '<div class="auth-wrap auth-center">' + CG.authLogoHTML() +
      '<div class="maint-ic">' + CG.icon('admGear', 30, 1.7) + '</div>' +
      '<h1 class="maint-h">Maintenance</h1>' +
      '<p class="auth-note" style="max-width:300px">' + esc(msg) + '</p>' +
      '<button class="primary auth-btn" id="maint-retry" style="max-width:300px">Dobara check karo</button>' +
      '<button class="auth-link" id="maint-admin">Admin login</button></div>';
    document.getElementById('maint-retry').onclick = function () {
      CG.loadBrand().then(function () {
        if (!CG.brand.maintenance) { CG._maintChecked = false; CG.start(); }
        else CG.toast('Abhi maintenance chal rahi hai');
      });
    };
    document.getElementById('maint-admin').onclick = function () {
      CG._maintLogin = true;                 /* login screen tak raasta khula */
      if (CG.hasSession()) CG.logout(); else CG.showAuth('admin');
    };
  };
  /* true = blocked (screen dikha di). Cache mein is_admin purana ho sakta
     hai, is liye session ho to ek dafa server se asal status bhi poochta
     hai — asal admin kabhi bahar lock nahi hota. */
  CG.checkMaintenance = function () {
    if (!CG.brand.maintenance || (CG.user && CG.user.is_admin) || CG._maintLogin) return false;
    CG.showMaintenance();
    if (CG.hasSession() && !CG._maintChecked) {
      CG._maintChecked = true;
      CG.api('/auth/me').then(function (j) {
        CG.setMe(j.user);
        if (j.user.is_admin) { CG._maintLogin = false; CG.enterApp(); }
      }).catch(function () {});
    }
    return true;
  };

  /* panel ke apne icons (own drawings, measured pages ke glyphs untouched) */
  CG.PATHS.admKey = '<circle cx="8" cy="15.5" r="4.3"/><path d="m11.2 12.4 8.3-8.3M16 7.6l2.9 2.9M13.4 10.2l2 2"/>';
  CG.PATHS.admShield = '<path d="M12 3.2 19 5.6v5.6c0 4.7-3 7.9-7 9.6-4-1.7-7-4.9-7-9.6V5.6Z"/><path d="m8.8 11.8 2.2 2.2 4.2-4.4"/>';
  CG.PATHS.admChart = '<path d="M4 20.5h16.5"/><path d="M7 20.5v-6M11.5 20.5V9M16 20.5v-9.5M20.2 20.5V5.5"/>';
  CG.PATHS.admPalette = '<circle cx="12" cy="12" r="8.8"/><circle cx="8.2" cy="10" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="7.6" r="1.25" fill="currentColor" stroke="none"/><circle cx="15.8" cy="10" r="1.25" fill="currentColor" stroke="none"/><path d="M12 20.8c-1.6 0-2.4-1-2.4-2.1 0-1.4 1.2-1.8 2.6-1.8h2.3a3.3 3.3 0 0 0 3.3-3.3"/>';
  CG.PATHS.admUsers = '<circle cx="9" cy="8.6" r="3.6"/><path d="M3 20c.7-3.4 3-5.1 6-5.1s5.3 1.7 6 5.1"/><path d="M15.5 5.4a3.6 3.6 0 0 1 0 6.6M17.8 15.2c1.8.7 3 2.3 3.4 4.8"/>';
  CG.PATHS.admGear = '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>';
  CG.PATHS.admBan = '<circle cx="12" cy="12" r="8.8"/><path d="m5.8 5.8 12.4 12.4"/>';
  CG.PATHS.admEyeOff = '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.6 9.6 0 0 1 12 6c6.2 0 9.8 6 9.8 6a17 17 0 0 1-3 3.4M6 8.2A16.4 16.4 0 0 0 2.2 12S5.8 18 12 18c1.2 0 2.3-.2 3.3-.6"/><path d="M9.5 9.8a3.1 3.1 0 0 0 4.3 4.3"/>';
  CG.PATHS.admLock = '<rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none"/>';
  CG.PATHS.admMsg = '<path d="M20 12a8 8 0 0 1-8 8c-1.2 0-2.4-.3-3.4-.8L4 20.5l1.3-4.2A8 8 0 1 1 20 12Z"/><path d="M8.5 10h7M8.5 13.5h4.5"/>';
  CG.PATHS.admBell = '<path d="M6 16.5v-5.2a6 6 0 0 1 12 0v5.2l1.6 2.7H4.4Z"/><path d="M10 21.5a2.3 2.3 0 0 0 4 0"/>';
  CG.PATHS.admStory = '<circle cx="12" cy="12" r="8.6"/><path d="M12 8.4v7.2M8.4 12h7.2"/>';
  CG.PATHS.admDash = '<rect x="3.6" y="3.6" width="7.4" height="7.4" rx="2.2"/><rect x="13" y="3.6" width="7.4" height="7.4" rx="2.2"/><rect x="3.6" y="13" width="7.4" height="7.4" rx="2.2"/><rect x="13" y="13" width="7.4" height="7.4" rx="2.2"/>';
  CG.PATHS.admSliders = '<path d="M4 7h9M17.5 7H20M4 12h3.5M12 12h8M4 17h11M19.5 17H20"/><circle cx="15.2" cy="7" r="2.3"/><circle cx="9.8" cy="12" r="2.3"/><circle cx="17.2" cy="17" r="2.3"/>';

  applyBrand();
  /* pehli paint ka splash bhi cached branding mein (index.html ka naam
     sirf tab, jab kuch cache na ho) */
  var authBox = document.getElementById('auth');
  if (authBox && authBox.querySelector('.cg-splash')) authBox.innerHTML = CG.splashHTML();
  var launch = document.getElementById('launch');
  if (launch) launch.innerHTML = CG.splashHTML();
  CG.loadBrand();

  /* ================= ADMIN PANEL ================= */
  var A = CG._adminState = {
    tab:'dashboard', open:false, gate:'', dash:null, dashErr:'',
    users:null, usersErr:'', q:'', content:{}, contentErr:{}, ctype:'posts',
    nameDraft:null, announce:'', busy:{}, sideQ:'', drafts:{}
  };
  /* Sidebar ka ek hi naqsha: har app page ka apna control page, groups ke
     sath. Naya page banana ho to yahan ek line + PAGES mein us ke controls. */
  var NAV = [
    ['', [['dashboard', 'Dashboard', 'admDash'], ['branding', 'Branding', 'admPalette']]],
    ['App pages', [
      ['home', 'Home', 'home'], ['reels', 'Reels', 'reels'],
      ['inbox', 'Inbox / Messages', 'send'], ['search', 'Search', 'search'],
      ['profile', 'Profile', 'person'], ['posts', 'Posts', 'image'],
      ['create', 'Create / Upload', 'plus'], ['comments', 'Comments', 'comment'],
      ['insights', 'Insights', 'eye'], ['yourdash', 'Your Dashboard', 'trend'],
      ['stories', 'Stories', 'admStory'], ['notifications', 'Notifications', 'admBell']]],
    ['Manage', [['daily', 'Daily feed', 'refresh'], ['keys', 'Keys (login)', 'admKey'], ['users', 'Users', 'admUsers'], ['content', 'Content', 'grid'],
      ['analytics', 'Analytics', 'admChart']]],
    ['', [['settings', 'Settings (General)', 'admSliders']]]
  ];
  var PAGE_META = {};
  NAV.forEach(function (g) { g[1].forEach(function (i) { PAGE_META[i[0]] = {title:i[1], icon:i[2], group:g[0]}; }); });
  function box() { return document.getElementById('admin'); }
  function body() { return document.getElementById('adm-body'); }
  CG.hideAdmin = function () { var b = box(); if (b) { b.hidden = true; } A.open = false; A.gate = ''; };

  CG.openAppFromAdmin = function () {
    if (CG.closeOverlay) CG.closeOverlay();
    CG.hideAdmin();
    if (CG.checkMaintenance()) return;
    try { history.replaceState(null, '', '#/home'); } catch (e) { location.hash = '#/home'; }
    if (!CG._appLoaded) CG.enterApp(); else CG.route();
  };
  function adminLogout() {
    CG.hideAdmin();
    try { history.replaceState(null, '', '#/home'); } catch (e) {}
    CG._maintLogin = false; CG._maintChecked = false; CG._appLoaded = false;
    CG.logout();
  }

  function gate(html) {
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="adm adm-gate">' + html + '</div>';
  }
  function gateCard(icon, title, text, buttons) {
    return '<div class="adm-gate-card"><div class="adm-gate-ic">' + CG.icon(icon, 30, 1.7) + '</div>' +
      '<h1>' + title + '</h1><p>' + text + '</p>' + buttons + '</div>';
  }

  /* #/admin aur #/admin-setup dono yahin aate hain. Server asal faisla
     karta hai: admin hai to panel, koi admin nahi to claim, warna locked. */
  CG.openAdminRoute = function () {
    if (!CG.user) {
      if (CG.hasSession()) return;           /* app load ho rahi hai, phir route hoga */
      CG._pendingAdmin = true;
      CG.showAuth('admin');
      return;
    }
    if (CG.user.is_admin) { CG.openAdminPanel(); return; }
    if (A.gate === 'claim' || A.gate === 'locked' || A.gate === 'checking') return;
    A.gate = 'checking';
    gate(gateCard('admShield', 'Admin panel', 'Check kar raha hoon…', ''));
    CG.api('/admin/status').then(function (j) {
      if (j.is_admin) { CG.user.is_admin = true; A.gate = ''; CG.openAdminPanel(); return; }
      if (!j.has_admin) showClaim(); else showLocked();
    }).catch(function (e) {
      A.gate = '';
      gate(gateCard('admShield', 'Admin panel', esc(e.message || 'Server se jawab nahi aya.'),
        '<button class="adm-primary" data-adm="recheck">Dobara try karo</button>' +
        '<button class="adm-plain" data-adm="open-app">Open app</button>'));
    });
  };

  function showClaim() {
    A.gate = 'claim';
    gate(gateCard('admShield', 'App ka admin bano',
      'Abhi is app ka <b>koi admin nahi hai</b>. Jo account yahan claim karega, ' +
      'wahi hamesha ke liye pehla admin ban jayega — poori app ka control usi ke paas hoga.',
      '<div class="adm-warn"><b>Dhyan se:</b> tum abhi <b>@' + esc(CG.ME) + '</b> se login ho. ' +
      'Sirf tab claim karo jab ye tumhara apna asal account ho. Claim ke baad koi aur ' +
      'khud admin nahi ban sakega — naya admin sirf tum panel se bana sakoge.</div>' +
      '<label class="adm-check"><input type="checkbox" id="adm-claim-ok"> ' +
      '<span>Main samajh gaya — ye mera apna account hai, @' + esc(CG.ME) + ' ko admin banao.</span></label>' +
      '<button class="adm-primary" id="adm-claim" data-adm="claim" disabled>Admin claim karo</button>' +
      '<button class="adm-plain" data-adm="open-app">Abhi nahi — Open app</button>'));
    var c = document.getElementById('adm-claim-ok');
    c.onchange = function () { document.getElementById('adm-claim').disabled = !c.checked; };
  }
  function showLocked() {
    A.gate = 'locked';
    gate(gateCard('admLock', 'Admin panel locked hai',
      'Is app ka admin pehle se set hai, aur <b>@' + esc(CG.ME) + '</b> admin nahi hai. ' +
      'Panel sirf admin account se khulta hai.',
      '<button class="adm-primary" data-adm="open-app">Open app</button>' +
      '<button class="adm-plain" data-adm="logout">Admin account se login karo</button>'));
  }
  function claim(btn) {
    btn.disabled = true; btn.textContent = 'Claim ho raha hai…';
    CG.api('/admin/claim', {method:'POST', body:{}}).then(function (j) {
      if (j && j.user) CG.setMe(j.user); else CG.user.is_admin = true;
      CG.user.is_admin = true; A.gate = '';
      CG.toast('Mubarak ho — tum admin ho');
      try { history.replaceState(null, '', '#/admin'); } catch (e) {}
      CG.openAdminPanel();
      CG.api('/auth/me').then(function (m) { CG.setMe(m.user); }).catch(function () {});
    }).catch(function (e) {
      A.gate = ''; CG.toast(e.message || 'Claim nahi hua'); CG.openAdminRoute();
    });
  }

  CG.openAdminPanel = function () {
    if (A.open && body()) return;
    A.open = true; A.gate = '';
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="adm">' +
      '<header class="adm-head">' +
      '<button class="adm-burger" data-adm="side-open" aria-label="Menu — saare pages">' + CG.icon('menu', 25, 1.8) + '</button>' +
      '<div class="adm-head-t"><b id="adm-page-title"></b>' +
      '<small id="adm-head-sub">' + esc(CG.appName()) + ' · @' + esc(CG.ME) + '</small></div>' +
      '<button class="adm-open" data-adm="open-app">Open app</button></header>' +
      '<main id="adm-body"></main>' +
      /* sidebar: seedha show/hide, koi animation nahi — lag bilkul nahi */
      '<div id="adm-side" hidden><div class="adm-side-scrim" data-adm="side-close"></div>' +
      '<aside class="adm-side" aria-label="Admin pages">' +
      '<div class="adm-side-head"><div class="adm-head-ic">' + CG.icon('admShield', 22, 1.8) + '</div>' +
      '<div class="adm-head-t"><b>Admin Panel</b><small>@' + esc(CG.ME) + '</small></div>' +
      '<button class="adm-burger" data-adm="side-close" aria-label="Menu band karo">' + CG.icon('x', 22, 1.9) + '</button></div>' +
      '<div class="adm-search adm-side-search">' + CG.icon('search', 18, 1.9) +
      '<input id="adm-side-q" placeholder="Page ya setting dhoondo…" autocomplete="off" value="' + esc(A.sideQ) + '"></div>' +
      '<nav id="adm-side-list"></nav>' +
      '<div class="adm-side-foot"><button class="adm-chip-btn solid" data-adm="open-app">Open app</button>' +
      '<button class="adm-chip-btn danger" data-adm="logout">Log out</button></div>' +
      '</aside></div>' +
      '<input type="file" id="adm-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden></div>';
    document.getElementById('adm-file').onchange = filePicked;
    paintSide();
    paintTab();
  };

  /* setting ke naam se bhi page mil jata hai: "banner" likho to Home,
     "tick" likho to Settings — controls ke labels hi search hote hain */
  var PAGE_WORDS = {
    dashboard:'numbers users aaj summary', branding:'app name naam icon splash logo symbol avatar login subtitle image',
    daily:'daily feed roz subah auto apify scraper accounts reels posts schedule home search',
    keys:'key login create random own ban remove access password',
    users:'verified blue tick disable admin delete account followers',
    content:'hide show delete posts reels stories moderation',
    analytics:'chart views 14 days graph numbers'
  };
  function pageWords(id) {
    var words = [PAGE_META[id].title, PAGE_META[id].group, PAGE_WORDS[id] || ''];
    ((PAGES[id] || {}).sections || []).forEach(function (sec) {
      words.push(sec.h || '');
      (sec.items || []).forEach(function (it) { words.push(it[2], it[1].replace(/_/g, ' ')); });
    });
    return words.join(' ').toLowerCase();
  }
  function paintSide(keepScroll) {
    var el = document.getElementById('adm-side-list'); if (!el) return;
    var y = keepScroll ? el.scrollTop : 0;
    var q = A.sideQ.trim().toLowerCase(), html = '', found = 0;
    NAV.forEach(function (g) {
      var items = g[1].filter(function (i) { return !q || pageWords(i[0]).indexOf(q) >= 0; });
      if (!items.length) return;
      found += items.length;
      html += (g[0] ? '<div class="adm-side-group">' + esc(g[0]) + '</div>' : '<div class="adm-side-gap"></div>') +
        items.map(function (i) {
          return '<button class="adm-side-item' + (A.tab === i[0] ? ' on' : '') + '" data-adm="page" data-k="' + i[0] + '">' +
            '<span class="adm-side-ic">' + CG.icon(i[2], 21, 1.8) + '</span><span>' + esc(i[1]) + '</span></button>';
        }).join('');
    });
    el.innerHTML = found ? html
      : '<div class="adm-side-empty">“' + esc(A.sideQ.trim()) + '” se koi page ya setting nahi mili.</div>';
    el.scrollTop = y;
  }
  function setSide(open) {
    var el = document.getElementById('adm-side');
    if (!el) return;
    el.hidden = !open;
    if (open) paintSide(true);
  }

  function paintTab(keepScroll, noLoad) {
    var el = body(); if (!el) return;
    if (!PAGE_META[A.tab]) A.tab = 'dashboard';
    var y = keepScroll ? el.scrollTop : 0;
    var t = document.getElementById('adm-page-title');
    if (t) t.textContent = PAGE_META[A.tab].title;
    paintSide(true);
    var custom = {dashboard:tabDashboard, branding:tabBranding, users:tabUsers, keys:tabKeys, daily:tabDaily,
                  content:tabContent, analytics:tabAnalytics};
    el.innerHTML = custom[A.tab] ? custom[A.tab]() : configPage(A.tab);
    el.scrollTop = y;
    if (noLoad) return;                      /* load ke baad ki paint: dobara load nahi */
    if (A.tab === 'dashboard' || A.tab === 'analytics') loadDash();
    if (A.tab === 'users') loadUsers();
    if (A.tab === 'keys') loadKeys();
    if (A.tab === 'daily') loadDaily();
    if (A.tab === 'content') loadContent(A.ctype);
  }
  function loading(text) { return '<div class="adm-state">' + esc(text || 'Loading…') + '</div>'; }
  function errState(msg, k) {
    return '<div class="adm-state"><b>Load nahi hua</b><p>' + esc(msg) + '</p>' +
      '<button class="adm-primary adm-small" data-adm="retry" data-k="' + k + '">Dobara try karo</button></div>';
  }
  function emptyState(t, p) { return '<div class="adm-state"><b>' + esc(t) + '</b><p>' + esc(p) + '</p></div>'; }
  function h1(t, s) { return s ? '<p class="adm-sub">' + esc(s) + '</p>' : ''; }
  var HOWTO = '<div class="adm-howto">Switch dabate hi <b>foran save</b> ho jata hai · text ya number badlo to usi card ka <b>Save</b> button dabao.</div>';
  function dateText(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
  }
  function switchBtn(k, on, extra) {
    return '<button class="adm-switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + !!on +
      '" data-adm="toggle" data-k="' + k + '" ' + (extra || '') + '><i></i></button>';
  }
  function toggleRow(k, title, sub, on) {
    return '<div class="adm-row"><div class="adm-row-t"><b>' + esc(title) + '</b>' +
      (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' + switchBtn(k, on) + '</div>';
  }

  /* config save: ek hi raasta, jawab jo bhi shape mein aye sambhal leta hai */
  function saveConfig(patch, btn, doneMsg) {
    var label = btn && btn.textContent;
    if (btn && btn.classList && !btn.classList.contains('adm-switch')) {
      btn.disabled = true; btn.textContent = 'Save ho raha hai…';
    }
    return CG.api('/admin/config', {method:'PUT', body:patch}).then(function (j) {
      var merged = {}, k;
      for (k in CG.brand) merged[k] = CG.brand[k];
      for (k in patch) merged[k] = patch[k];
      var c = (j && j.config) || (j && (j.app_name || j.maintenance !== undefined) ? j : null);
      if (c) for (k in c) if (c[k] !== undefined) merged[k] = c[k];
      CG.setBrand(merged);
      if (doneMsg) CG.toast(doneMsg);
      return j;
    }).catch(function (e) { CG.toast(e.message || 'Save nahi hua'); throw e; })
      .finally(function () { if (btn && label != null && btn.isConnected) { btn.disabled = false; btn.textContent = label; } });
  }

  function sheet(html) {
    return CG.openOverlay('<div class="scrim" data-adm="close-sheet"></div>' +
      '<div class="sheet adm-sheet"><div class="grab"></div>' + html + '</div>');
  }
  function confirmSheet(title, text, btnLabel, danger, fn) {
    A._confirmFn = fn;
    sheet('<h2>' + esc(title) + '</h2><p class="adm-sheet-p">' + text + '</p>' +
      '<button class="' + (danger ? 'adm-danger-btn' : 'adm-primary') + '" data-adm="confirm-yes">' + esc(btnLabel) + '</button>' +
      '<button class="adm-plain" data-adm="close-sheet">Cancel</button>');
  }

  /* ---- Dashboard ---- */
  function loadDash() {
    if (A.busy.dash) return; A.busy.dash = true;
    CG.api('/admin/dashboard').then(function (j) {
      A.dash = j.dashboard || j; A.dashErr = '';
    }).catch(function (e) {
      if (e.status === 403) { CG.user.is_admin = false; A.open = false; showLocked(); return; }
      A.dashErr = e.message || 'Server se jawab nahi aya.';
    }).finally(function () {
      A.busy.dash = false;
      if ((A.tab === 'dashboard' || A.tab === 'analytics') && body() && A.open) paintTab(true, true);
    });
  }
  function chart(days) {
    days = (days || []).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : 1; }).slice(-14);
    if (!days.length) return emptyState('Abhi data nahi', 'Views aur naye users aate hi chart ban jayega.');
    var W = 340, H = 168, top = 14, bot = 26, left = 6, right = 6;
    var plotH = H - top - bot, plotW = W - left - right;
    var maxV = Math.max.apply(null, days.map(function (d) { return Number(d.views) || 0; }).concat([1]));
    var maxU = Math.max.apply(null, days.map(function (d) { return Number(d.users) || 0; }).concat([1]));
    var step = plotW / days.length, bw = Math.min(16, step * 0.58);
    var bars = '', pts = [], labels = '';
    days.forEach(function (d, i) {
      var cx = left + step * i + step / 2;
      var bh = (Number(d.views) || 0) / maxV * plotH;
      bars += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + (top + plotH - Math.max(bh, 2)).toFixed(1) +
        '" width="' + bw.toFixed(1) + '" height="' + Math.max(bh, 2).toFixed(1) + '" rx="4" fill="url(#admGrad)"/>';
      pts.push([cx, top + plotH - (Number(d.users) || 0) / maxU * plotH]);
      if (i === 0 || i === Math.floor((days.length - 1) / 2) || i === days.length - 1) {
        var dt = new Date(String(d.date).slice(0, 10) + 'T00:00:00');
        var s = isNaN(dt) ? String(d.date).slice(5, 10)
          : dt.toLocaleDateString('en-GB', {day:'numeric', month:'short'});
        labels += '<text x="' + cx.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' +
          (i === 0 ? 'start' : i === days.length - 1 ? 'end' : 'middle') + '" class="adm-axis">' + esc(s) + '</text>';
      }
    });
    var line = pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var grid = [0, 0.5, 1].map(function (f) {
      var y = top + plotH * f;
      return '<line x1="' + left + '" x2="' + (W - right) + '" y1="' + y + '" y2="' + y + '" stroke="#ececf0" stroke-width="1"/>';
    }).join('');
    return '<div class="adm-legend"><span><i class="g"></i>Views (bars, max ' + CG.compact(maxV) + ')</span>' +
      '<span><i class="d"></i>Naye users (line, max ' + CG.compact(maxU) + ')</span></div>' +
      '<svg class="adm-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Last 14 days views and new users">' +
      '<defs><linearGradient id="admGrad" x1="0" y1="1" x2="0" y2="0">' +
      '<stop offset="0" stop-color="#f77737"/><stop offset=".55" stop-color="#e1306c"/>' +
      '<stop offset="1" stop-color="#c13584"/></linearGradient></defs>' + grid + bars +
      '<polyline points="' + line + '" fill="none" stroke="#14141a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>' +
      pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3" fill="#fff" stroke="#14141a" stroke-width="2"/>'; }).join('') +
      labels + '</svg>';
  }
  function statCards(d) {
    var cards = [
      ['posts', 'Posts', 'image', '#e1306c'], ['reels', 'Reels', 'reels', '#7b3ff2'],
      ['stories', 'Stories', 'admStory', '#f77737'], ['messages', 'Messages', 'admMsg', '#0095f6'],
      ['views', 'Total views', 'eye', '#0aa06e'], ['comments', 'Comments', 'comment', '#14141a']
    ];
    return '<div class="adm-grid2">' + cards.map(function (c) {
      return '<div class="adm-stat"><span class="adm-stat-ic" style="color:' + c[3] + ';background:' + c[3] + '16">' +
        CG.icon(c[2], 20, 1.8) + '</span><b>' + CG.fmt(d[c[0]]) + '</b><small>' + c[1] + '</small></div>';
    }).join('') + '</div>';
  }
  function tabDashboard() {
    var head = h1('Dashboard', 'Poori app ek nazar mein. Kisi page ka control chahiye to upar left wala teen-lines menu kholo — har page alag hai.');
    if (!A.dash) return head + (A.dashErr ? errState(A.dashErr, 'dashboard') : loading('Numbers load ho rahe hain…'));
    var d = A.dash, c = CG.brand;
    var quick = [['home', 'Home'], ['reels', 'Reels'], ['keys', 'Keys'],
                 ['users', 'Users'], ['analytics', 'Analytics'], ['settings', 'Settings']];
    return head +
      '<div class="adm-hero"><small>Total users</small><b>' + CG.fmt(d.users) + '</b>' +
      '<div class="adm-hero-row"><span><strong>+' + CG.fmt(d.new_today) + '</strong> aaj</span>' +
      '<span><strong>+' + CG.fmt(d.new_7d) + '</strong> pichle 7 din</span></div></div>' +
      statCards(d) +
      '<section class="adm-card"><h2>App ki halat</h2>' +
      '<div class="adm-row"><div class="adm-row-t"><b>Login</b><small>Sirf tumhari banayi hui key se. Signup band hai.</small></div>' +
      '<button class="adm-chip-btn solid" data-adm="page" data-k="keys">Keys</button></div>' +
      '<div class="adm-row"><div class="adm-row-t"><b>Maintenance</b><small>' +
      (c.maintenance ? 'ON hai — sirf admin andar aa sakta hai' : 'Off hai — app sab ke liye khuli hai') +
      '</small></div><span class="adm-pill' + (c.maintenance ? ' warn' : '') + '">' + (c.maintenance ? 'On' : 'Off') + '</span></div>' +
      '<button class="adm-plain" data-adm="page" data-k="settings">Settings mein badlo</button></section>' +
      '<section class="adm-card"><h2>Jaldi kholo</h2><div class="adm-quick">' +
      quick.map(function (q) {
        return '<button data-adm="page" data-k="' + q[0] + '"><span class="adm-side-ic">' +
          CG.icon(PAGE_META[q[0]].icon, 21, 1.8) + '</span>' + esc(q[1]) + '</button>';
      }).join('') + '</div></section>' +
      '<button class="adm-plain" data-adm="retry" data-k="dashboard">Numbers refresh karo</button>';
  }
  function tabAnalytics() {
    var head = h1('Analytics', 'Server ke asal numbers — koi fake number nahi. Views aur naye users, pichle 14 din.');
    if (!A.dash) return head + (A.dashErr ? errState(A.dashErr, 'dashboard') : loading('Numbers load ho rahe hain…'));
    var d = A.dash;
    return head +
      '<section class="adm-card"><h2>Last 14 days</h2>' + chart(d.series && d.series.days) + '</section>' +
      '<div class="adm-grid2">' +
      '<div class="adm-stat"><span class="adm-stat-ic" style="color:#e1306c;background:#e1306c16">' + CG.icon('admUsers', 20, 1.8) +
      '</span><b>' + CG.fmt(d.users) + '</b><small>Total users</small></div>' +
      '<div class="adm-stat"><span class="adm-stat-ic" style="color:#0aa06e;background:#0aa06e16">' + CG.icon('trend', 20, 1.8) +
      '</span><b>+' + CG.fmt(d.new_7d) + '</b><small>Naye users (7 din) · aaj +' + CG.fmt(d.new_today) + '</small></div></div>' +
      statCards(d) +
      '<button class="adm-plain" data-adm="retry" data-k="dashboard">Numbers refresh karo</button>';
  }

  /* ---- Branding ---- */
  var IMAGE_ROWS = [
    ['icon_url', 'App icon', 'Square image, 512×512 best. Browser tab mein foran; phone par installed app ka icon yahan se nahi badalta.', 'sq'],
    ['splash_url', 'Splash screen', 'App khulte waqt poori screen par. Lambi image (9:16) best hai.', 'tall'],
    ['symbol_url', 'Profile logo (@ ki jagah)', 'Profile ke upar @ ki jagah, usi chhote size mein, bina background ke. PNG (transparent) best.', 'sym'],
    ['logo_url', 'Header logo image (optional)', 'Ye lagao to Home aur login par naam ki jagah ye image ayegi. Lambi (wide) transparent PNG best.', 'wide']
  ];
  function imageRow(r) {
    var u = CG.brandURL(r[0]);
    var prev = u ? '<img src="' + esc(u) + '" alt="">'
      : r[0] === 'symbol_url' ? CG.icon('at', 30, 2)
      : r[0] === 'default_avatar_url' ? CG.icon('person', 34, 1.6)
      : r[0] === 'icon_url' ? '<img src="icons/app-192.png" alt="">'
      : '<span class="adm-prev-word">' + esc(CG.appName()) + '</span>';
    return '<div class="adm-img-row"><div class="adm-prev ' + r[3] + (u ? '' : ' is-empty') + '">' + prev + '</div>' +
      '<div class="adm-img-t"><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small>' +
      '<div class="adm-img-btns"><button class="adm-chip-btn" data-adm="upload" data-k="' + r[0] + '">' +
      (u ? 'Change' : 'Upload') + '</button>' +
      (u ? '<button class="adm-chip-btn danger" data-adm="remove-img" data-k="' + r[0] + '">Remove</button>' : '') +
      '</div></div></div>';
  }
  function tabBranding() {
    return h1('Branding', 'Naam aur images — save karte hi poori app mein badal jayega.') +
      '<section class="adm-card"><h2>App name</h2>' +
      '<p class="adm-note">Home ka script logo, splash, login aur browser title — sab jagah yahi naam.</p>' +
      '<div class="adm-name-prev">' + CG.homeLogoHTML() + '</div>' +
      '<input class="adm-input" id="adm-app-name" maxlength="40" value="' +
        esc(A.nameDraft != null ? A.nameDraft : CG.appName()) + '" placeholder="App name">' +
      '<button class="adm-primary" data-adm="save-name">Naam save karo</button></section>' +
      '<section class="adm-card"><h2>Images</h2>' +
      '<p class="adm-note">JPG, PNG, WebP ya GIF — SVG nahi chalega.</p>' +
      IMAGE_ROWS.map(imageRow).join('') +
      imageRow(['default_avatar_url', 'Default avatar', 'Jis user ki profile photo na ho, use ye milegi. Square image best.', 'ava']) +
      '</section>' +
      renderSection({h:'Login page text', save:'Texts save karo', items:[
        ['x', 'login_subtitle', 'Login page ki chhoti line', 'Khali = koi line nahi',
          'Login page par naam ke neeche jo chhoti si line ayegi.']]});
  }
  function filePicked() {
    var input = this, file = input.files && input.files[0], k = A._uploadKey;
    input.value = '';
    if (!file || !k) return;
    if (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].indexOf(file.type) < 0) {
      CG.toast('Sirf JPG, PNG, WebP ya GIF — SVG nahi'); return;
    }
    CG.toast('Upload ho raha hai…');
    var form = new FormData(); form.append('file', file);
    CG.api('/admin/upload', {method:'POST', form:form}).then(function (j) {
      if (!j || !j.url) throw {message:'Upload ka URL nahi aya'};
      var patch = {}; patch[k] = j.url;
      return saveConfig(patch, null, 'Image lag gayi');
    }).then(function () { if (body()) paintTab(true); })
      .catch(function (e) { CG.toast(e.message || 'Upload nahi hua'); });
  }

  /* ---- Daily feed: roz subah nayi posts + reels (server src/feed.js) ---- */
  function loadDaily() {
    clearTimeout(A._dailyT);
    CG.api('/admin/daily-feed').then(function (j) { A.daily = j; A.dailyErr = ''; })
      .catch(function (e) { A.dailyErr = e.message || 'Load nahi hua.'; }).finally(paintDaily);
  }
  function paintDaily() {
    var el = document.getElementById('adm-daily'); if (!el || A.tab !== 'daily') return;
    var box = document.getElementById('daily-accounts');
    if (box && box.value !== box.defaultValue) A.dailyDraft = box.value;
    else A.dailyDraft = null;
    el.innerHTML = dailyBody();
    if (A.dailyDraft != null) document.getElementById('daily-accounts').value = A.dailyDraft;
    if (A.daily && A.daily.status === 'running') A._dailyT = setTimeout(loadDaily, 5000);
  }
  function dailyBody() {
    var d = A.daily;
    if (!d) return A.dailyErr ? errState(A.dailyErr, 'daily') : loading();
    var run = d.status === 'running';
    var note = !d.has_key ? 'Apify API key nahi mili. Profile → teen lines → Connect Instagram mein key save karo.'
      : run ? esc(d.stage || 'Feed aa rahi hai') + '…'
      : d.ready ? 'Aaj ki feed aa gayi: ' + d.posts + ' posts aur ' + d.reels + ' reels.'
      : d.status === 'error' ? 'Aaj nahi aayi: ' + esc(d.error || '') + (d.live_batch ? ' Tab tak purani feed chal rahi hai.' : '')
      : 'Aaj ki feed abhi nahi aayi.';
    return '<div class="adm-card"><h2>Roz subah 6 se 10</h2>' +
        '<div class="adm-row"><div class="adm-row-t"><b>Daily feed</b><small>15 posts aur 15 reels tak, Home, Reels aur Search par</small></div>' +
        '<button class="adm-switch' + (d.enabled ? ' on' : '') + '" role="switch" aria-label="Daily feed" aria-checked="' + !!d.enabled + '" data-adm="daily-toggle"><i></i></button></div>' +
        '<p class="adm-note" role="status">' + note + '</p>' +
        (d.enabled && d.has_key && !d.ready ? '<button class="adm-primary" data-adm="daily-run"' + (run ? ' disabled' : '') + '>' + (run ? 'Aa rahi hai…' : 'Abhi lao') + '</button>' : '') + '</div>' +
      '<div class="adm-card"><h2>Accounts</h2><p class="adm-note">Har line mein ek public Instagram username. Roz in mein se 24 random chune jate hain.</p>' +
        '<div class="adm-field"><label for="daily-accounts">' + d.accounts.length + ' accounts</label>' +
        '<textarea class="adm-input" id="daily-accounts" rows="12" autocapitalize="none" autocomplete="off" spellcheck="false">' + esc(d.accounts.join('\n')) + '</textarea></div>' +
        '<button class="adm-primary" data-adm="daily-save">Save</button></div>';
  }
  function tabDaily() { return '<div id="adm-daily">' + dailyBody() + '</div>'; }
  function dailyAction(act, b) {
    var draft = document.getElementById('daily-accounts').value, save = act === 'daily-save';
    b.disabled = true;
    var p = act === 'daily-run' ? CG.api('/admin/daily-feed/run', {method:'POST', body:{}})
      : CG.api('/admin/daily-feed', {method:'PUT', body:save ? {accounts:draft.split(/[\s,]+/).filter(Boolean)} : {enabled:!A.daily.enabled}});
    p.then(function (j) {
      A.daily = j; clearTimeout(A._dailyT);
      if (save) { var box = document.getElementById('daily-accounts'); if (box) box.value = box.defaultValue; CG.toast('Accounts save ho gaye'); }
      paintDaily();
    }).catch(function (e) { b.disabled = false; CG.toast(e.message || 'Nahi hua'); });
  }

  /* ---- Keys: the only way in for users ---- */
  function loadKeys() {
    Promise.all([CG.api('/admin/keys'), CG.api('/admin/users')]).then(function (j) {
      A.keys = j[0].keys || []; A.keysErr = ''; A.keyUsers = j[1].users || [];
    }).catch(function (e) { A.keysErr = e.message || 'Keys load nahi huin.'; }).finally(paintKeys);
  }
  function paintKeys() {
    var el = document.getElementById('adm-keys-list');
    if (el) el.innerHTML = keysList();
  }
  function keysList() {
    if (!A.keys) return A.keysErr ? errState(A.keysErr, 'keys') : loading('Keys load ho rahi hain…');
    if (!A.keys.length) return emptyState('Abhi koi key nahi', 'Upar “Create a key” dabao.');
    return '<div class="adm-list">' + A.keys.map(function (x) {
      return '<button class="adm-user" data-adm="key" data-id="' + esc(x.id) + '">' +
        '<img src="' + esc(CG.avatarOf(x.username, x.avatar_url)) + '" alt="" loading="lazy">' +
        '<span class="adm-user-t"><b>' + esc(x.name) + (x.is_banned ? '<span class="adm-badge red">Banned</span>' : '') + '</b>' +
        '<small>@' + esc(x.username) + ' · key ' + esc(x.key_hint) + '</small>' +
        '<small>' + (x.last_used_at ? 'Aakhri login ' + dateText(x.last_used_at) : 'Abhi use nahi hui') + '</small></span>' +
        CG.icon('chevR', 18, 2) + '</button>';
    }).join('') + '</div>';
  }
  function tabKeys() {
    return h1('Keys', 'App sirf in keys se khulti hai. Key par tap karo — dekhna, ban ya remove wahan se hoga.') +
      '<button class="adm-primary adm-key-new" data-adm="key-new">Create a key</button>' +
      '<div id="adm-keys-list">' + keysList() + '</div>';
  }
  function findKey(id) { return (A.keys || []).filter(function (x) { return x.id === id; })[0]; }
  function keyForm() {
    A.keyMode = 'random';
    sheet('<h2>Create a key</h2>' +
      '<div class="adm-field"><label for="key-name">Name</label>' +
      '<input class="adm-input" id="key-name" maxlength="60" autocomplete="off" placeholder="Jis ke liye key hai"></div>' +
      '<div class="adm-field"><label for="key-user">Account</label><select class="adm-input" id="key-user">' +
      '<option value="">Naya account banao</option>' + (A.keyUsers || []).map(function (u) {
        return '<option value="' + esc(u.id) + '">@' + esc(u.username) + (u.is_admin ? ' (admin)' : '') + '</option>';
      }).join('') + '</select></div>' +
      '<div class="adm-seg"><button class="on" data-adm="key-mode" data-k="random">Random key</button>' +
      '<button data-adm="key-mode" data-k="own">Your own key</button></div>' +
      '<div class="adm-field" id="key-own-box" hidden><label for="key-own">Your own key</label>' +
      '<input class="adm-input" id="key-own" maxlength="64" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="Kam se kam 5 letters ya numbers"></div>' +
      '<p class="adm-key-err" id="key-err" role="alert" hidden></p>' +
      '<button class="adm-primary" data-adm="key-save">Save</button>' +
      '<button class="adm-plain" data-adm="close-sheet">Cancel</button>');
  }
  function keyError(msg) {
    var el = document.getElementById('key-err');
    if (el) { el.textContent = msg; el.hidden = false; } else CG.toast(msg);
  }
  function saveKey(btn) {
    var name = document.getElementById('key-name').value.trim(), own = document.getElementById('key-own').value.trim();
    if (!name) return keyError('Name likho.');
    if (A.keyMode === 'own' && !own) return keyError('Apni key likho.');
    var body = {name:name}, uid = document.getElementById('key-user').value;
    if (uid) body.user_id = uid;
    if (A.keyMode === 'own') body.key = own;
    btn.disabled = true; btn.textContent = 'Save ho rahi hai…';
    CG.api('/admin/keys', {method:'POST', body:body}).then(function (j) {
      A.keys = [j.item].concat(A.keys || []); paintKeys(); showKey(j.item, j.key, true);
      loadKeys();
    }).catch(function (e) { btn.disabled = false; btn.textContent = 'Save'; keyError(e.message || 'Key save nahi hui'); });
  }
  function showKey(x, key, fresh) {
    A._keyText = key;
    sheet('<h2>' + (fresh ? 'Key ban gayi' : 'Key') + '</h2><p class="adm-sheet-p">' + esc(x.name) + ' · @' + esc(x.username) + '</p>' +
      '<div class="adm-key-text">' + esc(key) + '</div>' +
      '<button class="adm-primary" data-adm="key-copy">Copy key</button>' +
      '<button class="adm-plain" data-adm="close-sheet">Band karo</button>');
  }
  function keySheet(x) {
    A._sheetKey = x.id;
    sheet('<div class="adm-sheet-head"><img src="' + esc(CG.avatarOf(x.username, x.avatar_url)) + '" alt="">' +
      '<div><b>' + esc(x.name) + (x.is_banned ? '<span class="adm-badge red">Banned</span>' : '') + '</b>' +
      '<small>@' + esc(x.username) + ' · key ' + esc(x.key_hint) + '</small>' +
      '<small>Bani ' + dateText(x.created_at) + '</small></div></div>' +
      actionRow('key-reveal', 'admKey', 'Key dekho / copy karo', '') +
      actionRow('key-ban', 'admBan', x.is_banned ? 'Ban hatao' : 'Key ban karo',
        x.is_banned ? 'Ye key phir se chalegi' : 'Is key se khuli app foran band ho jayegi') +
      actionRow('key-remove', 'trash', 'Key remove karo', 'Key hamesha ke liye khatam, account aur posts rehte hain', 'danger') +
      '<button class="adm-plain" data-adm="close-sheet">Band karo</button>');
  }
  function banKey(x, on) {
    CG.api('/admin/keys/' + encodeURIComponent(x.id), {method:'PATCH', body:{is_banned:on}}).then(function (j) {
      A.keys = A.keys.map(function (y) { return y.id === x.id ? j.item : y; });
      paintKeys(); CG.closeOverlay(); CG.toast(on ? 'Key ban ho gayi' : 'Ban hat gaya');
    }).catch(function (e) { CG.closeOverlay(); CG.toast(e.message || 'Nahi hua'); });
  }
  function keyAction(act, b) {
    if (act === 'key-new') { keyForm(); return; }
    if (act === 'key') { var k = findKey(b.dataset.id); if (k) keySheet(k); return; }
    if (act === 'key-save') { saveKey(b); return; }
    if (act === 'key-mode') {
      A.keyMode = b.dataset.k;
      b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      document.getElementById('key-own-box').hidden = A.keyMode !== 'own';
      return;
    }
    if (act === 'key-copy') {
      (navigator.clipboard ? navigator.clipboard.writeText(A._keyText) : Promise.reject())
        .then(function () { CG.toast('Key copy ho gayi'); })
        .catch(function () { CG.toast('Copy nahi hui — key ko daba kar select karo'); });
      return;
    }
    var x = findKey(A._sheetKey); if (!x) return;
    if (act === 'key-reveal')
      CG.api('/admin/keys/' + encodeURIComponent(x.id) + '/reveal').then(function (j) { showKey(x, j.key); })
        .catch(function (e) { CG.toast(e.message || 'Key nahi khuli'); });
    else if (act === 'key-ban' && x.is_banned) banKey(x, false);
    else if (act === 'key-ban')
      confirmSheet('Key ban karo?', '<b>' + esc(x.name) + '</b> foran app se bahar ho jayega. Ban kabhi bhi hata sakte ho.',
        'Ban karo', true, function () { banKey(x, true); });
    else if (act === 'key-remove')
      confirmSheet('Key remove karo?', '<b>' + esc(x.name) + '</b> ki key hamesha ke liye khatam. Account aur posts rehte hain.',
        'Remove karo', true, function (btn) {
          btn.disabled = true;
          CG.api('/admin/keys/' + encodeURIComponent(x.id), {method:'DELETE'}).then(function () {
            A.keys = A.keys.filter(function (y) { return y.id !== x.id; });
            paintKeys(); CG.closeOverlay(); CG.toast('Key remove ho gayi');
          }).catch(function (e) { CG.closeOverlay(); CG.toast(e.message || 'Remove nahi hui'); });
        });
  }

  /* ---- Users ---- */
  function loadUsers() {
    var q = A.q;
    CG.api('/admin/users' + (q ? '?q=' + encodeURIComponent(q) : '')).then(function (j) {
      if (q !== A.q) return;
      A.users = j.users || []; A.usersErr = '';
    }).catch(function (e) { A.usersErr = e.message || 'Users load nahi hue.'; })
      .finally(function () {
        var el = document.getElementById('adm-users-list');
        if (el) el.innerHTML = usersList();
      });
  }
  function badges(u) {
    return (u.is_admin ? '<span class="adm-badge grad">Admin</span>' : '') +
           (u.is_disabled ? '<span class="adm-badge red">Disabled</span>' : '');
  }
  function tick(u) {
    return u.is_verified ? '<span class="vbadge" role="img" aria-label="Verified">' + CG.icon('verified', 15, 1.8) + '</span>' : '';
  }
  function usersList() {
    if (!A.users) return A.usersErr ? errState(A.usersErr, 'users') : loading('Users load ho rahe hain…');
    if (!A.users.length) return emptyState('Koi user nahi mila', A.q ? '“' + A.q + '” se koi account match nahi hua.' : 'Abhi koi account nahi hai.');
    return '<div class="adm-list">' + A.users.map(function (u) {
      return '<button class="adm-user" data-adm="user" data-id="' + esc(u.id) + '">' +
        '<img src="' + esc(CG.avatarOf(u.username, u.avatar_url)) + '" alt="" loading="lazy">' +
        '<span class="adm-user-t"><b>@' + esc(u.username) + tick(u) + badges(u) + '</b>' +
        '<small>' + esc(u.display_name || '') + (u.email ? ' · ' + esc(u.email) : '') + '</small>' +
        '<small>' + CG.fmt(u.posts_count) + ' posts · ' + CG.fmt(u.followers_count) + ' followers' +
        (u.created_at ? ' · ' + dateText(u.created_at) : '') + '</small></span>' +
        CG.icon('chevR', 18, 2) + '</button>';
    }).join('') + '</div>';
  }
  function tabUsers() {
    return h1('Users', 'Kisi user par tap karo — tick, disable, admin ya delete wahan se hoga.') +
      '<div class="adm-search">' + CG.icon('search', 19, 1.9) +
      '<input id="adm-users-q" placeholder="Username, naam ya email…" autocomplete="off" autocapitalize="none" value="' + esc(A.q) + '"></div>' +
      '<div id="adm-users-list">' + usersList() + '</div>';
  }
  function findUser(id) {
    return (A.users || []).filter(function (u) { return String(u.id) === String(id); })[0];
  }
  function actionRow(act, icon, title, sub, cls) {
    return '<button class="adm-act ' + (cls || '') + '" data-adm="' + act + '">' +
      '<span class="adm-act-ic">' + CG.icon(icon, 21, 1.8) + '</span>' +
      '<span class="adm-row-t"><b>' + esc(title) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';
  }
  function userSheet(u) {
    A._sheetUser = u.id;
    var me = CG.user && String(u.id) === String(CG.user.id);
    sheet('<div class="adm-sheet-head"><img src="' + esc(CG.avatarOf(u.username, u.avatar_url)) + '" alt="">' +
      '<div><b>@' + esc(u.username) + tick(u) + badges(u) + '</b>' +
      '<small>' + esc(u.display_name || '') + (u.email ? ' · ' + esc(u.email) : '') + '</small>' +
      '<small>' + CG.fmt(u.posts_count) + ' posts · ' + CG.fmt(u.followers_count) + ' followers' +
      (u.created_at ? ' · joined ' + dateText(u.created_at) : '') + '</small></div></div>' +
      actionRow('user-verify', 'verified', u.is_verified ? 'Blue tick hatao' : 'Blue tick do (verified)',
        u.is_verified ? 'Naam ke sath tick nazar nahi ayega' : 'Naam ke sath blue tick ayega') +
      (me ? '<p class="adm-note adm-self-note">Ye tumhara apna admin account hai — khud ko disable, admin se hatana ya delete yahan se nahi hota, taake app kabhi lock na ho.</p>'
        : actionRow('user-disable', 'admBan', u.is_disabled ? 'Account enable karo' : 'Account disable karo',
            u.is_disabled ? 'Dobara login kar sakega' : 'Login band ho jayega, data rehta hai') +
          actionRow('user-admin', 'admShield', u.is_admin ? 'Admin hatao' : 'Admin banao',
            u.is_admin ? 'Panel ka access khatam' : 'Poori app ka control mil jayega — sirf bharose wale ko') +
          actionRow('user-delete', 'trash', 'User delete karo', 'Account aur us ka sara data hamesha ke liye', 'danger')) +
      '<button class="adm-plain" data-adm="close-sheet">Band karo</button>');
  }
  function patchUser(u, patch, msg) {
    return CG.api('/admin/users/' + encodeURIComponent(u.id), {method:'PATCH', body:patch}).then(function (j) {
      var src = (j && j.user) || patch, k;
      for (k in patch) u[k] = src[k] !== undefined ? src[k] : patch[k];
      if (CG.user && String(u.id) === String(CG.user.id))
        for (k in patch) CG.user[k] = u[k];
      var el = document.getElementById('adm-users-list');
      if (el) el.innerHTML = usersList();
      CG.toast(msg); userSheet(u);
    }).catch(function (e) { CG.toast(e.message || 'Nahi hua'); });
  }

  /* ---- Content ---- */
  function loadContent(type) {
    if (A.busy['c-' + type]) return; A.busy['c-' + type] = true;
    CG.api('/admin/content?type=' + type).then(function (j) {
      A.content[type] = j.items || []; A.contentErr[type] = '';
    }).catch(function (e) { A.contentErr[type] = e.message || 'Content load nahi hua.'; })
      .finally(function () {
        A.busy['c-' + type] = false;
        var el = document.getElementById('adm-content-list');
        if (el && A.ctype === type) el.innerHTML = contentList();
      });
  }
  function contentList() {
    var items = A.content[A.ctype];
    if (!items) return A.contentErr[A.ctype] ? errState(A.contentErr[A.ctype], 'content') : loading('Content load ho raha hai…');
    if (!items.length) return emptyState('Yahan kuch nahi', 'Is type ka koi content abhi app mein nahi hai.');
    return '<div class="adm-content-grid">' + items.map(function (it) {
      var media = CG.mediaURL(it.media_url);
      var video = it.media_type === 'video' || CG.isVideoURL(media);
      var thumb = it.thumbnail_url ? CG.mediaURL(it.thumbnail_url) : CG.thumbURL(media, video);
      return '<div class="adm-content' + (it.is_hidden ? ' hidden-it' : '') + '">' +
        '<div class="adm-content-media">' +
        (thumb ? '<img src="' + esc(thumb) + '" alt="" loading="lazy" decoding="async">'
               : '<span class="adm-content-none">' + CG.icon(video ? 'play' : 'image', 28, 1.6) + '</span>') +
        (video ? '<span class="adm-content-play">' + CG.icon('play', 13, 1.8) + '</span>' : '') +
        (it.is_hidden ? '<span class="adm-badge red adm-content-badge">Hidden</span>' : '') + '</div>' +
        '<div class="adm-content-t"><b>@' + esc(it.username || '') + '</b>' +
        (it.caption ? '<small class="adm-cap">' + esc(it.caption) + '</small>' : '') +
        '<small>' + CG.compact(it.views_count) + ' views · ' + CG.compact(it.likes_count) + ' likes' +
        (it.created_at ? ' · ' + dateText(it.created_at) : '') + '</small>' +
        '<div class="adm-img-btns">' +
        (A.ctype === 'stories' ? '' : '<button class="adm-chip-btn" data-adm="content-hide" data-id="' + esc(it.id) + '">' +
        (it.is_hidden ? 'Show' : 'Hide') + '</button>') +
        '<button class="adm-chip-btn danger" data-adm="content-delete" data-id="' + esc(it.id) + '">Delete</button>' +
        '</div></div></div>';
    }).join('') + '</div>';
  }
  function tabContent() {
    return h1('Content', 'Hide karne se users ko nazar nahi ayega; delete hamesha ke liye hai.') +
      '<div class="adm-seg">' + [['posts', 'Posts'], ['reels', 'Reels'], ['stories', 'Stories']].map(function (t) {
        return '<button class="' + (A.ctype === t[0] ? 'on' : '') + '" data-adm="ctype" data-k="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div><div id="adm-content-list">' + contentList() + '</div>';
  }

  /* ---- har app page ka apna control page (config-driven) ----
     Ek page = sections ki list, ek control = ek line:
       ['t', key, 'Naam', 'Saaf si description']              switch, foran save
       ['x', key, 'Label', 'placeholder', 'hint', {rows,req}] text
       ['n', key, 'Label', 'hint', min, max]                   number / limit
     Jis card mein text ya number ho, us ka Save button khud ban jata hai aur
     sirf usi card ke fields save karta hai. Khaas cheezein (feed mode,
     announcement bhejna, rang, cleanup) CUSTOM mein hain, baqi sab yahin.
     Har control sirf USI page par hai jahan wo app mein dikhta hai. */
  function fieldVal(k) { return A.drafts[k] != null ? A.drafts[k] : (CG.brand[k] == null ? '' : CG.brand[k]); }
  function textField(it) {
    var o = it[5] || {}, v = esc(fieldVal(it[1]));
    var attrs = ' data-ck="' + it[1] + '" data-t="x" data-label="' + esc(it[2]) + '"' + (o.req ? ' data-req="1"' : '');
    return '<div class="adm-field"><label for="adm-t-' + it[1] + '">' + esc(it[2]) + '</label>' +
      (o.rows ? '<textarea class="adm-input" id="adm-t-' + it[1] + '" rows="' + o.rows + '" placeholder="' + esc(it[3]) + '"' + attrs + '>' + v + '</textarea>'
              : '<input class="adm-input" id="adm-t-' + it[1] + '" value="' + v + '" placeholder="' + esc(it[3]) + '"' +
                (it[1] === 'support_email' ? ' type="email" autocapitalize="none" autocomplete="off"' : '') + attrs + '>') +
      (it[4] ? '<small class="adm-hint">' + esc(it[4]) + '</small>' : '') + '</div>';
  }
  function numField(it) {
    return '<div class="adm-field"><label for="adm-n-' + it[1] + '">' + esc(it[2]) + '</label>' +
      '<input class="adm-input" id="adm-n-' + it[1] + '" type="number" inputmode="numeric" min="' + it[4] +
      '" max="' + it[5] + '" value="' + esc(fieldVal(it[1])) + '" data-ck="' + it[1] + '" data-t="n" data-label="' +
      esc(it[2]) + '" data-min="' + it[4] + '" data-max="' + it[5] + '">' +
      (it[3] ? '<small class="adm-hint">' + esc(it[3]) + '</small>' : '') + '</div>';
  }
  function renderItem(it) {
    if (it[0] === 't') return toggleRow(it[1], it[2], it[3], CG.brand[it[1]] !== false);
    return it[0] === 'n' ? numField(it) : textField(it);
  }
  function renderSection(sec) {
    var items = sec.items || [];
    var savable = items.some(function (it) { return it[0] !== 't'; });
    return '<section class="adm-card' + (sec.danger ? ' adm-danger-card' : '') + '">' +
      (sec.h ? '<h2>' + esc(sec.h) + '</h2>' : '') +
      (sec.note ? '<p class="adm-note">' + sec.note + '</p>' : '') +
      (sec.custom ? CUSTOM[sec.custom]() : '') +
      items.map(renderItem).join('') +
      (savable ? '<button class="adm-primary" data-adm="save-section">' + esc(sec.save || 'Save karo') + '</button>' : '') +
      '</section>';
  }
  function configPage(id) {
    var pg = PAGES[id] || {sections:[]};
    return h1(PAGE_META[id].title, pg.sub) + HOWTO + pg.sections.map(renderSection).join('');
  }

  var CUSTOM = {
    feed: function () {
      var c = CG.brand;
      return '<div class="adm-field adm-feed"><label>Feed mein kis ki posts ayein</label><div class="adm-seg">' +
        '<button class="' + (c.feed_mode === 'followed' ? 'on' : '') + '" data-adm="feed" data-k="followed">Followed log</button>' +
        '<button class="' + (c.feed_mode === 'everyone' ? 'on' : '') + '" data-adm="feed" data-k="everyone">Sab ki posts</button></div>' +
        '<small class="adm-hint">Followed = sirf jin ko follow kiya hai. Sab = har user ki posts Home par, naye log bhi.</small></div>';
    },
    announce: function () {
      return '<p class="adm-note">Har user ko notification jayegi. Ye Home wale banner se alag hai — banner Home page par hai.</p>' +
        '<textarea class="adm-input" id="adm-announce" rows="3" maxlength="500" placeholder="Sab ko kya batana hai…">' +
        esc(A.announce) + '</textarea>' +
        '<button class="adm-primary" data-adm="announce">Sab ko bhejo</button>';
    },
    accent: function () {
      var c = CG.brand;
      return '<div class="adm-color-row"><input type="color" id="adm-accent" value="' + esc(c.accent_color) + '" aria-label="Accent colour">' +
        '<div class="adm-row-t"><b>Accent colour</b><small id="adm-accent-hex">' + esc(c.accent_color) +
        ' — primary buttons aur links ka rang</small></div></div>' +
        '<div class="adm-img-btns adm-color-btns"><button class="adm-chip-btn solid" data-adm="save-accent">Rang save karo</button>' +
        '<button class="adm-chip-btn" data-adm="reset-accent">Default blue</button></div>';
    },
    pixel: function () {
      return '<p class="adm-note">Naam, images, rang, features, texts aur limits yahan se badalte hain. ' +
        'Lekin <b>pixel layout</b> — sizes, spacing, measured pages ki exact shakal — admin panel se ' +
        'change nahi hota. Wo jaan boojh kar code mein hai, taake ek tap se poori app ki measurement na bigre. ' +
        'Layout badalna ho to screenshot bhejo, code se measured kar dunga.</p>';
    },
    cleanup: function () {
      return '<p class="adm-note">Demo / test accounts aur un ka data hamesha ke liye delete ho jayega. ' +
        'Asal users ko kuch nahi hoga. Pakka karne ke liye neeche <b>DELETE</b> likho.</p>' +
        '<input class="adm-input" id="adm-cleanup" placeholder="DELETE" autocapitalize="characters" autocomplete="off">' +
        '<button class="adm-danger-btn" id="adm-cleanup-btn" data-adm="cleanup" disabled>Demo data delete karo</button>';
    },
    account: function () {
      return '<div class="adm-row"><img class="adm-me-ava" src="' + esc(CG.avatarURL) + '" alt="">' +
        '<div class="adm-row-t"><b>@' + esc(CG.ME) + '</b><small>Admin account</small></div></div>' +
        '<button class="adm-primary" data-adm="open-app">Open app</button>' +
        '<button class="adm-plain danger" data-adm="logout">Log out</button>';
    }
  };

  var PAGES = {
    home: {sub:'Home feed ke saare controls — kis ki posts ayein, upar ke buttons, videos, post ke neeche kya dikhe, banner aur khali feed ka text.',
      sections:[
      {h:'Feed', custom:'feed', items:[
        ['t', 'home_include_photos', 'Photos dikhao', 'Home feed mein photo posts ayein. Off = Home par photos nahi ayengi (Profile aur Search par rehengi).'],
        ['t', 'home_include_videos', 'Videos dikhao', 'Home feed mein video posts ayein. Off = Home sirf photos wala ho jayega.'],
        ['t', 'home_show_stories', 'Stories row dikhao', 'Off karne par Home ke upar wali stories row chhup jayegi. Stories band karni hon to wo Stories page se hai.'],
        ['t', 'home_show_follow_pill', 'Follow button (pill)', 'Jin ko follow nahi kiya, un ki post par naam ke sath chhota sa Follow button.']]},
      {h:'Upar ke buttons', items:[
        ['t', 'home_show_create_button', 'Plus (+) button', 'Home ke upar bayein wala plus. Off = sirf yahan se chhupega, post banana band nahi hoga.'],
        ['t', 'home_show_filter', 'Logo ke sath filter (chevron)', 'Naam ke sath chhota sa teer — All / Photos / Videos. Off = teer bhi jayega aur feed hamesha All rahegi.'],
        ['t', 'home_show_notifications_heart', 'Notifications wala dil', 'Upar dayein wala dil. Off = sirf button chhupega; notifications poori band karni hon to Notifications page se.']]},
      {h:'Videos', items:[
        ['t', 'home_autoplay_videos', 'Videos khud chalein (autoplay)', 'Scroll karte hue samne wali video khud chale. Off = photo jaisi khari rahegi, tap karne par chalegi.'],
        ['t', 'home_videos_muted', 'Videos mute rahein', 'On = abhi jaisa, bina awaaz. Off = awaaz ke sath; phone browser pehli awaaz kabhi rok deta hai, tab video mute chalegi aur ek tap se awaaz aa jayegi.']]},
      {h:'Post ke neeche', items:[
        ['t', 'home_show_counts', 'Likes / comments ke numbers', 'Post ke neeche counts. Off = sirf icons rahenge, numbers nahi.'],
        ['t', 'home_show_caption', 'Caption', 'Naam ke sath caption wali line. Off = Home par caption nahi dikhega (post kholne par dikhega).'],
        ['t', 'home_show_comments_line', '“View all comments” wali line', 'Caption ke neeche wali halki si line. Comment wala icon phir bhi rahega.'],
        ['t', 'home_show_timestamp', 'Waqt (2 hours ago)', 'Post ke neeche kab post hui thi, wo line.']]},
      {h:'Announcement banner', save:'Banner save karo',
       note:'Home ke upar ek chhota sa banner. Khali chhoro to koi banner nahi. Jo user use band kar de, use wahi banner dobara nahi dikhta.',
       items:[['x', 'announcement_banner', 'Banner text', 'Maslan: Naya update aa gaya hai!', '', {rows:2}]]},
      {h:'Khali feed', save:'Text save karo', items:[
        ['x', 'home_empty_text', 'Khali feed ka text', 'Khali = app ka apna default text',
         'Jab kisi ki feed mein koi post na ho, tab ye likha ayega.', {rows:2}]]}]},

    reels: {sub:'Reels page — neeche wala tab, autoplay, loop, caption, Follow, audio line aur page ka title.',
      sections:[
      {h:'Reels page', items:[
        ['t', 'feature_reels', 'Reels on / off (neeche wala tab bhi)', 'Off karne par neeche wali patti (bottom nav) se Reels ka tab hi chala jayega, aur reel banana bhi band. Home aur Profile ke tab hamesha rehte hain.'],
        ['t', 'reels_show_create_button', 'Plus (+) button', 'Reels ke upar wala plus. Off = sirf yahan se chhupega.'],
        ['t', 'reels_show_friends', 'Friends wala hissa', 'Upar “Reels” ke sath Friends aur chhoti photos.']]},
      {h:'Video kaise chale', items:[
        ['t', 'reels_autoplay', 'Autoplay', 'Reel samne aate hi khud chale. Off = user ko khud play karna hoga.'],
        ['t', 'reels_loop_videos', 'Loop (khatam ho kar dobara)', 'On = abhi jaisa, reel chalti rehti hai. Off = khatam ho kar ruk jayegi, tap par shuru se.'],
        ['t', 'reels_show_progress', 'Progress bar', 'Reel ke neeche wali patli line jo batati hai video kitna chal gaya hai.']]},
      {h:'Reel par kya dikhe', items:[
        ['t', 'reels_show_counts', 'Likes / comments ke numbers', 'Right side wale icons ke neeche numbers.'],
        ['t', 'reels_show_caption', 'Caption', 'Neeche naam ke sath caption wali line.'],
        ['t', 'reels_show_follow_button', 'Follow button', 'Naam ke sath Follow / Following. Off = Reels par ye button nahi ayega.'],
        ['t', 'reels_show_audio_line', 'Audio wali line', 'Naam ke neeche “Original audio” wali chhoti line.']]},
      {h:'Text', save:'Text save karo', items:[
        ['x', 'reels_title', 'Page ka title', 'Reels', 'Reels page ke upar jo naam likha aata hai.', {req:1}]]}]},

    inbox: {sub:'Inbox aur messages — neeche wala tab, search, filter, tabs, notes aur message ki limit.',
      sections:[
      {h:'Messages', items:[
        ['t', 'feature_messages', 'Messages on / off (neeche wala tab bhi)', 'Off karne par neeche wali patti (bottom nav) se Inbox ka tab hi chala jayega, aur Message buttons bhi band. Purani chats delete nahi hotin.'],
        ['t', 'feature_notes', 'Notes system', 'Wo chhoti si note jo profile aur inbox par lagti hai. Off = notes bilkul band.']]},
      {h:'Inbox page par kya dikhe', items:[
        ['t', 'inbox_show_search', 'Search box', 'Upar wala chats dhoondne ka box.'],
        ['t', 'inbox_show_filter', 'Filter button', 'Search ke sath Filter (sab chats / sirf unread). Off = hamesha sab chats dikhengi.'],
        ['t', 'inbox_show_notes', 'Inbox mein notes row', 'Inbox ke upar wali poori row (note aur Map). Off = poori row chhup jayegi.'],
        ['t', 'inbox_show_tabs', 'All / Primary / General / Requests tabs', 'Chats ke upar wale chaar tabs. Off = seedha saari chats.'],
        ['t', 'inbox_show_compose', 'Naya message wala button', 'Upar dayein wala qalam wala button (aur khali inbox ka New message). Profile se Message phir bhi hoga.'],
        ['t', 'inbox_show_timestamps', 'Chat ka waqt (· 1h)', 'Har chat ke message ke sath kab aya tha.'],
        ['t', 'inbox_show_unread_dot', 'Unread dot', 'Jis chat mein naya message ho, us par chhota sa nishan.']]},
      {h:'Text aur limit', save:'Save karo', items:[
        ['x', 'inbox_search_placeholder', 'Search box ka text', 'Search or ask AI',
         'Inbox ke search box mein halka sa jo likha hota hai.', {req:1}],
        ['n', 'message_limit', 'Ek message ki limit (characters)',
         'Default 10000 — filhal koi tang limit nahi, khud jab chaho set kar sakte ho (1 se 50000).', 1, 50000]]}]},

    search: {sub:'Search / Explore — grid mein kya aye, views ke numbers, search text aur kitni cheezein load hon.',
      sections:[
      {h:'Search page', items:[
        ['t', 'feature_search', 'Search on / off (neeche wala tab bhi)', 'Off karne par neeche wali patti (bottom nav) se Search ka tab hi chala jayega.'],
        ['t', 'search_show_users', 'Log (users) results mein', 'Search karne par logon ki list bhi aye. Off = sirf posts aur reels milengi.'],
        ['t', 'search_show_saved_button', 'Saved wala bookmark button', 'Search box ke sath wala bookmark. Off = sirf yahan se chhupega, profile menu mein Saved rahega.'],
        ['t', 'search_include_posts', 'Posts dikhao', 'Explore grid mein photo posts ayein.'],
        ['t', 'search_include_reels', 'Reels dikhao', 'Explore grid mein reels bhi ayein.'],
        ['t', 'search_show_views', 'Views ke numbers', 'Har tile par ankh ke sath views. Off = numbers chhup jayenge, views ginna band nahi hoga.'],
        ['t', 'search_mosaic', 'Mosaic layout (bare + lambe tiles)', 'Kuch tiles bare (2x2), lambi reels lambi (1x2), baqi chhote — media ke ratio ke hisab se. Off = sab tiles ek hi size.']]},
      {h:'Text aur limit', save:'Save karo', items:[
        ['x', 'search_placeholder', 'Search box ka text', 'Search with AI',
         'Search box mein halka sa jo likha hota hai.', {req:1}],
        ['n', 'explore_limit', 'Explore mein kitni cheezein',
         'Default 200 — filhal koi tang limit nahi, khud jab chaho set kar sakte ho (6 se 500). Zyada = lambi grid, lekin page slow khul sakta hai.', 6, 500]]}]},

    profile: {sub:'Profile page — numbers, bio, buttons, tabs, highlights, dashboard card ka text aur bio ki limit. Edit profile ka button hamesha rehta hai, warna user apni profile se lock ho jayega.',
      sections:[
      {h:'Profile page', items:[
        ['t', 'profile_show_create_button', 'Plus (+) button', 'Profile ke upar bayein wala plus. Off = sirf yahan se chhupega.'],
        ['t', 'profile_show_note_bubble', 'Note wala bubble', 'Apni photo ke upar “Start your first note...” wala bubble. Notes poore band karne hon to Inbox page se.'],
        ['t', 'profile_show_stats', 'Posts / followers / following', 'Profile ke upar wale teen numbers.'],
        ['t', 'profile_show_bio', 'Bio', 'Naam ke neeche bio — apni profile par bhi, dusron ki par bhi. Off = bio likha rahega, dikhega nahi.'],
        ['t', 'profile_show_dashboard_card', 'Dashboard card', 'Apni profile par “Your dashboard” wala card. Dashboard poora band karna ho to Your Dashboard page se.'],
        ['t', 'profile_show_share_button', 'Share profile button', 'Edit profile ke sath wala button (aur @ wale menu mein bhi). Edit profile hamesha rahega.'],
        ['t', 'profile_show_reel_views', 'Reels par views', 'Profile grid mein reel tiles par views ke numbers.'],
        ['t', 'profile_show_symbol', 'Logo symbol (@ wali jagah)', 'Profile ke upar wala @ ya tumhara apna logo (Branding se lagta hai). Off = bilkul nahi dikhega.'],
        ['t', 'profile_show_add_banners', 'Add wale banners', 'Profile par “Add banners” wala button.'],
        ['t', 'feature_highlights', 'Highlights', 'Profile highlights banana aur dikhana.']]},
      {h:'Tabs (Posts wala hamesha rahega)', items:[
        ['t', 'profile_tab_reels', 'Reels tab', 'Grid ke upar wala reels wala tab.'],
        ['t', 'profile_tab_reposts', 'Reposts tab', 'Repost ki hui posts wala tab.'],
        ['t', 'profile_tab_tagged', 'Tagged tab', 'Jin posts mein tag ho, wo wala tab.']]},
      {h:'Text aur limit', save:'Save karo', items:[
        ['x', 'profile_dashboard_text', 'Dashboard card ka text', 'Your dashboard',
         'Apni profile par dashboard card par jo likha aata hai.', {req:1}],
        ['n', 'bio_limit', 'Bio ki limit (characters)',
         'Default 1000 — filhal koi tang limit nahi, khud jab chaho set kar sakte ho (1 se 5000).', 1, 5000]]}]},

    posts: {sub:'Posts page — profile se post kholne par jo lambi list khulti hai: videos, caption, tareekh, views row aur Boost. Nayi post banana ab Create / Upload page par hai.',
      sections:[
      {h:'Posts page', items:[
        ['t', 'posts_autoplay_videos', 'Videos khud chalein (autoplay)', 'Scroll karte hue samne wali video khud chale. Off = tap karne par chalegi, views phir bhi gine jayenge.'],
        ['t', 'posts_default_sound', 'Video sound default on',
         'Posts page par video awaaz ke sath chale. Off = pehle mute, tap par awaaz. Phone browser kabhi pehli awaaz rok deta hai, tab ek tap se on ho jati hai.'],
        ['t', 'posts_show_caption', 'Caption', 'Har post ke neeche caption wali line.'],
        ['t', 'posts_show_timestamp', 'Tareekh / waqt', 'Caption ke neeche kab post hui thi.'],
        ['t', 'posts_show_views_row', 'Views wali row', 'Apni post ke neeche views / insights wali row.']]},
      {h:'Boost', save:'Text save karo', items:[
        ['t', 'feature_boost', 'Boost on / off', 'Boost buttons, Posts aur Insights dono jagah. Abhi boost coming soon hai, koi payment nahi.'],
        ['x', 'boost_button_text', 'Boost button ka text', 'Boost post', '', {req:1}]]}]},

    create: {sub:'Create / Upload — post, reel aur story banana, caption aur upload size. Filhal koi tang limit nahi, sab khud set kar sakte ho.',
      sections:[
      {h:'Banana on / off', items:[
        ['t', 'feature_create_posts', 'Post / reel banana on / off', 'Off karne par users nayi post ya reel nahi bana sakenge (story Stories page se alag hai).'],
        ['t', 'create_show_post_option', 'Post ka option', 'Photo ya video chunne ke baad “Post” wala option.'],
        ['t', 'create_show_reel_option', 'Reel ka option', '“Reel” wala option. Reels poori band karni hon to Reels page se.'],
        ['t', 'create_show_story_option', 'Story ka option', '“Story” wala option, aur Your story se story lagana.']]},
      {h:'Limits (default bare, khud set kar sakte ho)', save:'Limits save karo', items:[
        ['n', 'caption_limit', 'Caption limit (characters)',
         'Default 10000 — filhal koi tang limit nahi, khud jab chaho set kar sakte ho (1 se 50000).', 1, 50000],
        ['n', 'upload_max_mb', 'Upload max (MB)',
         'Default 100 MB, khud kam kar sakte ho. 100 se zyada nahi ho sakta — ye asal chhat hai: free storage par video takreeban 100 MB aur photo takreeban 10 MB tak jati hai, is se bari file wahan se hi ruk jayegi.', 1, 100]]}]},

    comments: {sub:'Comments — on/off, tartib, waqt, title aur limit. Ye poori app par lagte hain — Home, Reels, Posts, sab jagah.',
      sections:[
      {h:'Comments', save:'Comments settings save karo', items:[
        ['t', 'feature_comments', 'Comments on / off', 'Off = koi comment nahi kar sakega, comment wale icons bhi chhup jayenge.'],
        ['t', 'comments_newest_first', 'Naya comment sab se upar',
         'Off = abhi jaisa, purana pehle. On = sab se naya comment upar ayega.'],
        ['t', 'comments_show_timestamps', 'Comment ka waqt', 'Har comment ke neeche “2 hours ago” wali line.'],
        ['x', 'comments_title', 'Comments ka title', 'Comments',
         'Comments khulte waqt upar jo naam likha aata hai.', {req:1}],
        ['n', 'comment_limit', 'Ek comment ki limit (characters)',
         'Default 5000 — filhal koi tang limit nahi, khud jab chaho set kar sakte ho (1 se 20000).', 1, 20000]]}]},

    insights: {sub:'Ek post / reel ke Insights — kaun se tabs dikhein, aur audience ki privacy wali limit.',
      sections:[
      {h:'Insights', items:[
        ['t', 'feature_insights', 'Insights on / off', 'Apni post / reel ke View insights. Off = kisi ko insights nahi milenge.'],
        ['t', 'insights_show_engagement', 'Engagement tab', 'Likes, comments, shares aur rates wala tab.'],
        ['t', 'insights_show_audience', 'Audience tab', 'Kaun dekh raha hai — age, country, gender wala tab.'],
        ['t', 'insights_show_boost_row', 'Boost wali row (Ad)', 'Overview ke neeche “Boost this post / reel” wali row. Upar wala chhota boost icon rahega; Boost poora band karna ho to Posts page se.']]},
      {h:'Privacy limit', save:'Limit save karo', items:[
        ['n', 'insights_min_people', 'Kam se kam kitne log',
         'Age / country / gender tabhi dikhega jab kam se kam itne viewers ne ye info di ho, taake kisi ek bande ki info kabhi pata na chale. Isi liye ye 3 se neeche nahi jata.', 3, 100]]}]},

    yourdash: {sub:'Your dashboard — poora dashboard page aur us ke tabs. Home tab hamesha rahega.',
      sections:[
      {h:'Your dashboard', items:[
        ['t', 'feature_dashboard', 'Your dashboard on / off', 'Profile par dashboard card aur poora dashboard page, dono.'],
        ['t', 'yourdash_show_performance', 'Performance tab', 'Views, interactions aur growth wala tab.'],
        ['t', 'yourdash_show_content', 'Content tab', 'Sab se achi posts / reels wala tab.'],
        ['t', 'yourdash_show_audience', 'Audience tab', 'Followers aur audience wala tab.'],
        ['t', 'yourdash_show_tools', 'Tools wala hissa', 'Dashboard ke Home tab ke neeche Tools ke cards (Account Status, Ad tools waghera).']]}]},

    stories: {sub:'Stories — on/off, apna circle, aur story kitni der rahe.',
      sections:[
      {h:'Stories', items:[
        ['t', 'feature_stories', 'Stories on / off', 'Story banana aur dekhna. Off karne par Home ki stories row bhi nahi ayegi.'],
        ['t', 'stories_show_your_story', '“Your story” circle', 'Row ke shuru mein apna circle, jahan se apni story lagti hai.'],
        ['t', 'stories_show_ring', 'Rang wala ring', 'Story wali photos ke gird orange-gulabi ring. Off = saadi photo, size bilkul wahi.']]},
      {h:'Story kitni der rahe', save:'Limit save karo', items:[
        ['n', 'story_hours', 'Kitne ghante', 'Default 24 ghante — ye limit nahi, bas default hai; khud jab chaho set kar sakte ho (1 se 720 ghante, yani 30 din tak). Itni der baad story khud hat jati hai.', 1, 720]]}]},

    notifications: {sub:'Notifications — on/off, unread badge, page ka title, aur sab ko announcement bhejna.',
      sections:[
      {h:'Notifications', save:'Text save karo', items:[
        ['t', 'feature_notifications', 'Notifications on / off', 'Off karne par users ko notifications nahi dikhengi.'],
        ['t', 'notifications_show_badge', 'Unread badge', 'Nayi notifications par chhota sa number / dot.'],
        ['x', 'notifications_title', 'Page ka title', 'Notifications',
         'Notifications page ke upar jo naam likha aata hai.', {req:1}]]},
      {h:'Announcement bhejo', custom:'announce'}]},

    settings: {sub:'Sirf general cheezein yahan hain. Kisi page ka control chahiye to teen-lines menu se wo page kholo.',
      sections:[
      {h:'App', save:'Maintenance message save karo',
       note:'Naye accounts kholna / band karna ab <b>Signup / Naya account</b> page par hai.',
       items:[
        ['t', 'maintenance', 'Maintenance mode',
         'On karne par sab non-admin users ko maintenance screen milegi. Tum admin ho, tumhein panel aur app dono milte rahenge.'],
        ['x', 'maintenance_message', 'Maintenance message', 'Maintenance screen par kya likha aye',
         'Khali chhoro to app ka apna saaf sa message ayega.', {rows:2}]]},
      {h:'Neeche wali patti (bottom nav)',
       note:'Har tab apne page se band hota hai: <b>Reels</b> ka tab Reels page se, <b>Inbox</b> ka Inbox / Messages se, <b>Search</b> ka Search se — wahan page ka on/off switch tab ko bhi le jata hai. <b>Home aur Profile hamesha rehte hain</b>, warna user app mein phans jayega.',
       items:[
        ['t', 'nav_show_inbox_badge', 'Inbox par unread number',
         'Neeche wale Inbox tab par naye messages ka chhota sa laal number. Off = number nahi dikhega, messages phir bhi ayenge.']]},
      {h:'Actions (poori app)',
       note:'Ye poori app par lagte hain — Home, Reels, Posts, sab jagah. Comments ka apna page hai.',
       items:[
        ['t', 'feature_likes', 'Likes', 'Off = like karna band, dil wale icons bhi chhup jayenge.'],
        ['t', 'double_tap_like', 'Double tap se like',
         'Photo ya video par do dafa tap karne se like aur bara dil. Off = sirf dil wale button se like hoga.'],
        ['t', 'feature_follows', 'Naye follows',
         'Off = koi kisi ko naya follow nahi kar sakega (server bhi rokega). Purane followers waisay hi rehenge, aur unfollow hamesha ho sakega.'],
        ['t', 'feature_reposts', 'Reposts', 'Off = repost band.'],
        ['t', 'feature_shares', 'Shares', 'Off = share band.'],
        ['t', 'feature_saves', 'Saves (bookmark)', 'Off = post save karna band.'],
        ['t', 'show_verified_ticks', 'Verified ticks',
         'Naam ke sath blue tick. Off = ticks nazar nahi ayenge, verified status rehta hai. Kisi ko tick dena ho to Users page se.']]},
      {h:'Theme', custom:'accent'},
      {h:'Support aur legal', save:'Save karo',
       note:'Jo khali chhoro ge, wo profile menu mein dikhega hi nahi.',
       items:[
        ['x', 'support_email', 'Support email', 'you@example.com', 'Profile menu ka Support is email par le jayega.'],
        ['x', 'terms_text', 'Terms', 'Terms ka text', '', {rows:4}],
        ['x', 'privacy_text', 'Privacy', 'Privacy ka text', '', {rows:4}]]},
      {h:'Ek sach baat', custom:'pixel'},
      {h:'Demo data cleanup', custom:'cleanup', danger:1},
      {h:'Account', custom:'account'}]}
  };

  /* ---- panel actions (ek hi listener; app ke data-act se alag) ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-adm]');
    if (!b) return;
    var act = b.dataset.adm, k = b.dataset.k;

    if (act === 'page') { A.tab = k; setSide(false); paintTab(); }
    else if (act === 'side-open') setSide(true);
    else if (act === 'side-close') setSide(false);
    else if (act === 'open-app') CG.openAppFromAdmin();
    else if (act === 'logout') adminLogout();
    else if (act === 'recheck') { A.gate = ''; CG.openAdminRoute(); }
    else if (act === 'claim') claim(b);
    else if (act === 'close-sheet') CG.closeOverlay();
    else if (act === 'confirm-yes') { var fn = A._confirmFn; A._confirmFn = null; if (fn) fn(b); }
    else if (act === 'retry') {
      if (k === 'dashboard') { A.dashErr = ''; loadDash(); }
      else if (k === 'users') loadUsers();
      else if (k === 'keys') loadKeys();
      else if (k === 'daily') loadDaily();
      else if (k === 'content') loadContent(A.ctype);
      if (!A.dash && k === 'dashboard' && body()) paintTab(true, true);
    }
    else if (act === 'save-name') {
      var name = document.getElementById('adm-app-name').value.trim();
      if (!name) { CG.toast('Naam khali nahi ho sakta'); return; }
      saveConfig({app_name:name}, b, 'Naam badal gaya: ' + name).then(function () {
        A.nameDraft = null; paintTab(true);
        var h = document.getElementById('adm-head-sub');
        if (h) h.textContent = CG.appName() + ' · @' + CG.ME;
      }).catch(function () {});
    }
    else if (act === 'upload') { A._uploadKey = k; document.getElementById('adm-file').click(); }
    else if (act === 'remove-img') {
      var patch = {}; patch[k] = null;
      saveConfig(patch, b, 'Image hat gayi — default wapis').then(function () { paintTab(true); }).catch(function () {});
    }
    else if (act === 'user') { var u = findUser(b.dataset.id); if (u) userSheet(u); }
    else if (act === 'user-verify' || act === 'user-disable' || act === 'user-admin' || act === 'user-delete') {
      var user = findUser(A._sheetUser); if (!user) return;
      if (act === 'user-verify')
        patchUser(user, {is_verified:!user.is_verified},
          user.is_verified ? 'Blue tick hat gaya' : '@' + user.username + ' verified ho gaya');
      else if (act === 'user-disable' && !user.is_disabled)
        confirmSheet('Account disable karo?',
          '<b>@' + esc(user.username) + '</b> login nahi kar sakega. Data rehta hai, kabhi bhi enable kar sakte ho.',
          'Disable karo', true, function () { patchUser(user, {is_disabled:true}, '@' + user.username + ' disabled'); });
      else if (act === 'user-disable') patchUser(user, {is_disabled:false}, '@' + user.username + ' enable ho gaya');
      else if (act === 'user-admin' && !user.is_admin)
        confirmSheet('Admin banao?',
          '<b>@' + esc(user.username) + '</b> ko poori app ka control mil jayega — users, content, settings, sab. Sirf bharose wale bande ko do.',
          'Admin banao', false, function () { patchUser(user, {is_admin:true}, '@' + user.username + ' admin ban gaya'); });
      else if (act === 'user-admin')
        confirmSheet('Admin hatao?', '<b>@' + esc(user.username) + '</b> ka panel access khatam ho jayega.',
          'Admin hatao', true, function () { patchUser(user, {is_admin:false}, 'Admin hat gaya'); });
      else if (act === 'user-delete')
        confirmSheet('User delete karo?',
          '<b>@' + esc(user.username) + '</b> ka account, posts, reels, messages — sab <b>hamesha ke liye</b> delete. Ye wapis nahi ayega.',
          'Hamesha ke liye delete', true, function (btn) {
            btn.disabled = true; btn.textContent = 'Delete ho raha hai…';
            CG.api('/admin/users/' + encodeURIComponent(user.id), {method:'DELETE'}).then(function () {
              A.users = (A.users || []).filter(function (x) { return String(x.id) !== String(user.id); });
              CG.closeOverlay();
              var el = document.getElementById('adm-users-list');
              if (el) el.innerHTML = usersList();
              CG.toast('@' + user.username + ' delete ho gaya');
            }).catch(function (err) { CG.closeOverlay(); CG.toast(err.message || 'Delete nahi hua'); });
          });
    }
    else if (act === 'key' || act.indexOf('key-') === 0) keyAction(act, b);
    else if (act.indexOf('daily-') === 0) dailyAction(act, b);
    else if (act === 'ctype') { A.ctype = k; paintTab(); }
    else if (act === 'content-hide' || act === 'content-delete') {
      var type = A.ctype, id = b.dataset.id;
      var it = (A.content[type] || []).filter(function (x) { return String(x.id) === String(id); })[0];
      if (!it) return;
      /* posts/reels ek table, stories alag — type sath jata hai taake
         ek jaisi id kabhi ghalat cheez ko na chhede */
      var apiType = type === 'stories' ? 'stories' : 'posts';
      if (act === 'content-hide') {
        b.disabled = true;
        CG.api('/admin/content/' + encodeURIComponent(id) + '?type=' + apiType,
               {method:'PATCH', body:{is_hidden:!it.is_hidden}}).then(function () {
          it.is_hidden = !it.is_hidden;
          var el = document.getElementById('adm-content-list');
          if (el) el.innerHTML = contentList();
          CG.toast(it.is_hidden ? 'Hide ho gaya' : 'Dobara nazar ayega');
        }).catch(function (err) { b.disabled = false; CG.toast(err.message || 'Nahi hua'); });
      } else confirmSheet('Delete karo?',
        '<b>@' + esc(it.username || '') + '</b> ka ye ' + (type === 'stories' ? 'story' : type === 'reels' ? 'reel' : 'post') +
        ' hamesha ke liye delete ho jayega.',
        'Hamesha ke liye delete', true, function (btn) {
          btn.disabled = true; btn.textContent = 'Delete ho raha hai…';
          CG.api('/admin/content/' + encodeURIComponent(id) + '?type=' + apiType, {method:'DELETE'}).then(function () {
            A.content[type] = (A.content[type] || []).filter(function (x) { return String(x.id) !== String(id); });
            CG.closeOverlay();
            var el = document.getElementById('adm-content-list');
            if (el) el.innerHTML = contentList();
            CG.toast('Delete ho gaya');
          }).catch(function (err) { CG.closeOverlay(); CG.toast(err.message || 'Delete nahi hua'); });
        });
    }
    else if (act === 'toggle') {
      var on = !CG.brand[k];
      var apply = function () {
        var p = {}; p[k] = on;
        b.classList.toggle('on', on); b.setAttribute('aria-checked', on);
        saveConfig(p, null, null).then(function () {
          CG.toast(on ? 'On ho gaya — save ho gaya' : 'Off ho gaya — save ho gaya');
        }).catch(function () { b.classList.toggle('on', !on); b.setAttribute('aria-checked', !on); });
      };
      if (k === 'maintenance' && on)
        confirmSheet('Maintenance on karo?',
          'Sab non-admin users ko maintenance screen milegi aur wo app use nahi kar sakenge. ' +
          'Tum admin ho — tumhein panel aur app dono milte rahenge. Kabhi bhi off kar sakte ho.',
          'Maintenance on karo', false, function () { CG.closeOverlay(); apply(); });
      else apply();
    }
    else if (act === 'feed') {
      if (CG.brand.feed_mode === k) return;
      var seg = b.parentNode;
      saveConfig({feed_mode:k}, null, k === 'everyone' ? 'Feed: sab ki posts' : 'Feed: followed log')
        .then(function () {
          seg.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x.dataset.k === CG.brand.feed_mode); });
        }).catch(function () {});
    }
    else if (act === 'save-accent' || act === 'reset-accent') {
      var col = act === 'reset-accent' ? '#0095f6' : document.getElementById('adm-accent').value;
      saveConfig({accent_color:col}, b, 'Accent colour badal gaya').then(function () {
        var inp = document.getElementById('adm-accent'), hex = document.getElementById('adm-accent-hex');
        if (inp) inp.value = CG.brand.accent_color;
        if (hex) hex.textContent = CG.brand.accent_color + ' — primary buttons aur links ka rang';
      }).catch(function () {});
    }
    else if (act === 'save-section') {
      /* sirf isi card ke fields: dusre card ka likha hua kuch nahi chhedega */
      var card = b.closest('.adm-card'), patch2 = {}, bad = '', fields = [];
      card.querySelectorAll('[data-ck]').forEach(function (el) {
        fields.push(el);
        var key = el.dataset.ck, label = el.dataset.label || key;
        if (el.dataset.t === 'n') {
          var n = Math.round(Number(el.value));
          if (el.value.trim() === '' || !(n >= +el.dataset.min && n <= +el.dataset.max))
            bad = label + ': ' + el.dataset.min + ' se ' + el.dataset.max + ' ke beech number rakho';
          patch2[key] = n;
        } else {
          patch2[key] = el.value.trim();
          if (el.dataset.req && !patch2[key]) bad = label + ' khali nahi ho sakta';
        }
      });
      if (!bad && patch2.support_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(patch2.support_email))
        bad = 'Support email sahi likho';
      if (bad) { CG.toast(bad); return; }
      saveConfig(patch2, b, 'Save ho gaya').then(function () {
        fields.forEach(function (el) {       /* server ne jo rakha, wahi dikhao */
          delete A.drafts[el.dataset.ck];
          el.value = CG.brand[el.dataset.ck] == null ? '' : CG.brand[el.dataset.ck];
        });
      }).catch(function () {});
    }
    else if (act === 'announce') {
      var text = document.getElementById('adm-announce').value.trim();
      if (!text) { CG.toast('Pehle announcement likho'); return; }
      confirmSheet('Sab ko bhejo?', 'Har user ko ye notification jayegi:<br><br>“' + esc(text) + '”',
        'Sab ko bhejo', false, function (btn) {
          btn.disabled = true; btn.textContent = 'Bhej raha hai…';
          CG.api('/admin/announce', {method:'POST', body:{text:text}}).then(function (j) {
            A.announce = ''; CG.closeOverlay();
            var ta = document.getElementById('adm-announce'); if (ta) ta.value = '';
            var n = j && (j.sent != null ? j.sent : j.count != null ? j.count : j.users);
            CG.toast(n != null ? 'Announcement ' + CG.fmt(n) + ' users ko chali gayi' : 'Announcement sab ko chali gayi');
          }).catch(function (err) { CG.closeOverlay(); CG.toast(err.message || 'Nahi bheji gayi'); });
        });
    }
    else if (act === 'cleanup') {
      confirmSheet('Pakka? Demo data delete',
        'Demo / test accounts aur un ka sara data <b>hamesha ke liye</b> jayega. Asal users safe rahenge.',
        'Haan, delete karo', true, function (btn) {
          btn.disabled = true; btn.textContent = 'Cleanup ho raha hai…';
          CG.api('/admin/cleanup-demo', {method:'POST', body:{confirm:'DELETE'}}).then(function (j) {
            CG.closeOverlay();
            A.users = null; A.content = {}; A.dash = null;
            paintTab(true);
            var bits = [];
            if (j) Object.keys(j).forEach(function (key) {
              if (typeof j[key] === 'number') bits.push(j[key] + ' ' + key.replace(/_/g, ' '));
            });
            CG.toast(bits.length ? 'Cleanup ho gaya: ' + bits.join(', ') : 'Demo data cleanup ho gaya');
          }).catch(function (err) { CG.closeOverlay(); CG.toast(err.message || 'Cleanup nahi hua'); });
        });
    }
  });

  var searchTimer = null;
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.ck) A.drafts[el.dataset.ck] = el.value;
    if (el.id === 'adm-side-q') { A.sideQ = el.value; paintSide(); }
    else if (el.id === 'adm-users-q') {
      A.q = el.value.trim();
      clearTimeout(searchTimer);
      searchTimer = setTimeout(loadUsers, 300);
    } else if (el.id === 'adm-app-name') A.nameDraft = el.value;
    else if (el.id === 'adm-announce') A.announce = el.value;
    else if (el.id === 'adm-cleanup') {
      var btn = document.getElementById('adm-cleanup-btn');
      if (btn) btn.disabled = el.value.trim() !== 'DELETE';
    } else if (el.id === 'adm-accent') {
      var hex = document.getElementById('adm-accent-hex');
      if (hex) hex.textContent = el.value + ' — primary buttons aur links ka rang';
    }
  });

  /* Terms / Privacy (profile menu se; sirf tab jab admin ne likha ho) */
  CG.openBrandText = function (k) {
    var title = k === 'terms_text' ? 'Terms' : 'Privacy';
    CG.sheet('<h2>' + title + '</h2><p class="adm-legal">' + esc(CG.brand[k] || '') + '</p>' +
      '<button class="ghost" data-act="close">Band karo</button>');
  };
})();
