/* Chaosgram — dynamic branding + app control config + ADMIN PANEL (v50).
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
  var FEATURES = ['stories', 'reels', 'messages', 'insights', 'dashboard', 'boost', 'highlights'];
  var URL_KEYS = ['icon_url', 'splash_url', 'symbol_url', 'logo_url', 'default_avatar_url'];
  var TEXT_KEYS = ['announcement_banner', 'maintenance_message', 'support_email', 'terms_text', 'privacy_text'];
  var DEF = {
    app_name:'Chaosgram', icon_url:null, splash_url:null, symbol_url:null,
    logo_url:null, default_avatar_url:null,
    registration_open:true, maintenance:false,
    feature_stories:true, feature_reels:true, feature_messages:true,
    feature_insights:true, feature_dashboard:true, feature_boost:true,
    feature_highlights:true,
    search_placeholder:'Search with AI', inbox_search_placeholder:'Search or ask AI',
    accent_color:'#0095f6', caption_limit:2200, upload_max_mb:100, story_hours:24,
    feed_mode:'followed', announcement_banner:'', maintenance_message:'',
    support_email:'', terms_text:'', privacy_text:''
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
    ['search_placeholder', 'inbox_search_placeholder'].forEach(function (k) {
      if (typeof c[k] === 'string' && c[k].trim()) o[k] = c[k].slice(0, 60);
    });
    TEXT_KEYS.forEach(function (k) { if (typeof c[k] === 'string') o[k] = c[k]; });
    if (/^#[0-9a-fA-F]{6}$/.test(c.accent_color || '')) o.accent_color = c.accent_color.toLowerCase();
    [['caption_limit', 1, 10000], ['upload_max_mb', 1, 500], ['story_hours', 1, 168]].forEach(function (r) {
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
  /* splash: full image if Ammar set one, else logo / script name, centre */
  CG.splashHTML = function () {
    var u = CG.brandURL('splash_url');
    if (u) return '<img class="brand-splash" src="' + esc(u) + '" alt="' + esc(CG.appName()) + '">';
    return '<div class="auth-wrap auth-center" style="background:#fff">' + CG.authLogoHTML() + '</div>';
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
      if (CG.hasSession()) CG.logout(); else CG.showAuth('login');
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
  CG.PATHS.admShield = '<path d="M12 3.2 19 5.6v5.6c0 4.7-3 7.9-7 9.6-4-1.7-7-4.9-7-9.6V5.6Z"/><path d="m8.8 11.8 2.2 2.2 4.2-4.4"/>';
  CG.PATHS.admChart = '<path d="M4 20.5h16.5"/><path d="M7 20.5v-6M11.5 20.5V9M16 20.5v-9.5M20.2 20.5V5.5"/>';
  CG.PATHS.admPalette = '<circle cx="12" cy="12" r="8.8"/><circle cx="8.2" cy="10" r="1.25" fill="currentColor" stroke="none"/><circle cx="12" cy="7.6" r="1.25" fill="currentColor" stroke="none"/><circle cx="15.8" cy="10" r="1.25" fill="currentColor" stroke="none"/><path d="M12 20.8c-1.6 0-2.4-1-2.4-2.1 0-1.4 1.2-1.8 2.6-1.8h2.3a3.3 3.3 0 0 0 3.3-3.3"/>';
  CG.PATHS.admUsers = '<circle cx="9" cy="8.6" r="3.6"/><path d="M3 20c.7-3.4 3-5.1 6-5.1s5.3 1.7 6 5.1"/><path d="M15.5 5.4a3.6 3.6 0 0 1 0 6.6M17.8 15.2c1.8.7 3 2.3 3.4 4.8"/>';
  CG.PATHS.admGear = '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/>';
  CG.PATHS.admBan = '<circle cx="12" cy="12" r="8.8"/><path d="m5.8 5.8 12.4 12.4"/>';
  CG.PATHS.admEyeOff = '<path d="M4 4l16 16"/><path d="M9.9 6.2A9.6 9.6 0 0 1 12 6c6.2 0 9.8 6 9.8 6a17 17 0 0 1-3 3.4M6 8.2A16.4 16.4 0 0 0 2.2 12S5.8 18 12 18c1.2 0 2.3-.2 3.3-.6"/><path d="M9.5 9.8a3.1 3.1 0 0 0 4.3 4.3"/>';
  CG.PATHS.admLock = '<rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><circle cx="12" cy="15.2" r="1.4" fill="currentColor" stroke="none"/>';
  CG.PATHS.admMsg = '<path d="M20 12a8 8 0 0 1-8 8c-1.2 0-2.4-.3-3.4-.8L4 20.5l1.3-4.2A8 8 0 1 1 20 12Z"/><path d="M8.5 10h7M8.5 13.5h4.5"/>';
  CG.PATHS.admSliders = '<path d="M4 7h9M17.5 7H20M4 12h3.5M12 12h8M4 17h11M19.5 17H20"/><circle cx="15.2" cy="7" r="2.3"/><circle cx="9.8" cy="12" r="2.3"/><circle cx="17.2" cy="17" r="2.3"/>';

  applyBrand();
  /* pehli paint ka splash bhi cached branding mein (index.html ka naam
     sirf tab, jab kuch cache na ho) */
  var authBox = document.getElementById('auth');
  if (authBox && authBox.querySelector('.auth-logo')) authBox.innerHTML = CG.splashHTML();
  CG.loadBrand();

  /* ================= ADMIN PANEL ================= */
  var A = CG._adminState = {
    tab:'dashboard', open:false, gate:'', dash:null, dashErr:'',
    users:null, usersErr:'', q:'', content:{}, contentErr:{}, ctype:'posts',
    nameDraft:null, announce:'', busy:{}
  };
  var TABS = [
    ['dashboard', 'Dashboard', 'admChart'], ['branding', 'Branding', 'image'],
    ['users', 'Users', 'admUsers'], ['content', 'Content', 'grid'],
    ['settings', 'Settings', 'admSliders']
  ];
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
      CG.showAuth('login', 'Admin panel ke liye pehle apne account se login karo.');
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
      '<header class="adm-head"><div class="adm-head-ic">' + CG.icon('admShield', 22, 1.8) + '</div>' +
      '<div class="adm-head-t"><b>Admin Panel</b><small>' + esc(CG.appName()) + ' · @' + esc(CG.ME) + '</small></div>' +
      '<button class="adm-open" data-adm="open-app">Open app</button></header>' +
      '<main id="adm-body"></main>' +
      '<nav class="adm-nav">' + TABS.map(function (t) {
        return '<button data-adm="tab" data-k="' + t[0] + '" class="' + (A.tab === t[0] ? 'on' : '') + '">' +
          CG.icon(t[2], 23, 1.8) + '<span>' + t[1] + '</span></button>';
      }).join('') + '</nav>' +
      '<input type="file" id="adm-file" accept="image/jpeg,image/png,image/webp,image/gif" hidden></div>';
    document.getElementById('adm-file').onchange = filePicked;
    paintTab();
  };

  function paintTab(keepScroll, noLoad) {
    var el = body(); if (!el) return;
    var y = keepScroll ? el.scrollTop : 0;
    document.querySelectorAll('.adm-nav button').forEach(function (b) {
      b.classList.toggle('on', b.dataset.k === A.tab);
    });
    el.innerHTML = {dashboard:tabDashboard, branding:tabBranding, users:tabUsers,
                    content:tabContent, settings:tabSettings}[A.tab]();
    el.scrollTop = y;
    if (noLoad) return;                      /* load ke baad ki paint: dobara load nahi */
    if (A.tab === 'dashboard') loadDash();
    if (A.tab === 'users') loadUsers();
    if (A.tab === 'content') loadContent(A.ctype);
  }
  function loading(text) { return '<div class="adm-state">' + esc(text || 'Loading…') + '</div>'; }
  function errState(msg, k) {
    return '<div class="adm-state"><b>Load nahi hua</b><p>' + esc(msg) + '</p>' +
      '<button class="adm-primary adm-small" data-adm="retry" data-k="' + k + '">Dobara try karo</button></div>';
  }
  function emptyState(t, p) { return '<div class="adm-state"><b>' + esc(t) + '</b><p>' + esc(p) + '</p></div>'; }
  function h1(t, s) { return '<div class="adm-title"><h1>' + esc(t) + '</h1>' + (s ? '<p>' + esc(s) + '</p>' : '') + '</div>'; }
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
      if (A.tab === 'dashboard' && body() && A.open) paintTab(true, true);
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
  function tabDashboard() {
    var head = h1('Dashboard', 'Poori app ke asal numbers — server se, koi fake number nahi.');
    if (!A.dash) return head + (A.dashErr ? errState(A.dashErr, 'dashboard') : loading('Numbers load ho rahe hain…'));
    var d = A.dash;
    var cards = [
      ['posts', 'Posts', 'image', '#e1306c'], ['reels', 'Reels', 'reels', '#7b3ff2'],
      ['stories', 'Stories', 'person', '#f77737'], ['messages', 'Messages', 'admMsg', '#0095f6'],
      ['views', 'Total views', 'eye', '#0aa06e'], ['comments', 'Comments', 'comment', '#14141a']
    ];
    return head +
      '<div class="adm-hero"><small>Total users</small><b>' + CG.fmt(d.users) + '</b>' +
      '<div class="adm-hero-row"><span><strong>+' + CG.fmt(d.new_today) + '</strong> aaj</span>' +
      '<span><strong>+' + CG.fmt(d.new_7d) + '</strong> pichle 7 din</span></div></div>' +
      '<section class="adm-card"><h2>Last 14 days</h2>' +
      chart(d.series && d.series.days) + '</section>' +
      '<div class="adm-grid2">' + cards.map(function (c) {
        return '<div class="adm-stat"><span class="adm-stat-ic" style="color:' + c[3] + ';background:' + c[3] + '16">' +
          CG.icon(c[2], 20, 1.8) + '</span><b>' + CG.fmt(d[c[0]]) + '</b><small>' + c[1] + '</small></div>';
      }).join('') + '</div>' +
      '<button class="adm-plain" data-adm="retry" data-k="dashboard">Numbers refresh karo</button>';
  }

  /* ---- Branding ---- */
  var IMAGE_ROWS = [
    ['icon_url', 'App icon', 'Square image, 512×512 best. Browser tab mein foran; phone par installed app ka icon dobara install karne par update hoga.', 'sq'],
    ['splash_url', 'Splash screen', 'App khulte waqt poori screen par. Lambi image (9:16) best hai.', 'tall'],
    ['symbol_url', 'Profile logo (@ ki jagah)', 'Profile ke upar @ ki jagah, usi chhote size mein, bina background ke. PNG (transparent) best.', 'sym'],
    ['logo_url', 'Header logo image (optional)', 'Ye lagao to Home aur login par naam ki jagah ye image ayegi. Lambi (wide) transparent PNG best.', 'wide']
  ];
  function imageRow(r) {
    var u = CG.brandURL(r[0]);
    var prev = u ? '<img src="' + esc(u) + '" alt="">'
      : r[0] === 'symbol_url' ? CG.icon('at', 30, 2)
      : r[0] === 'default_avatar_url' ? CG.icon('person', 34, 1.6)
      : r[0] === 'icon_url' ? '<img src="icons/icon-192.png" alt="">'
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
      IMAGE_ROWS.map(imageRow).join('') + '</section>';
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

  /* ---- Settings / full control ---- */
  var FEATURE_ROWS = [
    ['stories', 'Stories', 'Home ki stories row aur story banana'],
    ['reels', 'Reels', 'Neeche wala Reels tab aur reel banana'],
    ['messages', 'Messages', 'Inbox tab aur Message buttons'],
    ['insights', 'Insights', 'Post / reel ke View insights'],
    ['dashboard', 'Your dashboard', 'Profile par dashboard card'],
    ['boost', 'Boost', 'Boost post buttons'],
    ['highlights', 'Highlights', 'Profile highlights']
  ];
  function textField(k, label, ph, rows) {
    var v = esc(CG.brand[k] || '');
    return '<div class="adm-field"><label for="adm-t-' + k + '">' + esc(label) + '</label>' +
      (rows ? '<textarea class="adm-input" id="adm-t-' + k + '" rows="' + rows + '" placeholder="' + esc(ph) + '">' + v + '</textarea>'
            : '<input class="adm-input" id="adm-t-' + k + '" value="' + v + '" placeholder="' + esc(ph) + '">') + '</div>';
  }
  function numField(k, label, sub, min, max) {
    return '<div class="adm-field"><label for="adm-n-' + k + '">' + esc(label) + '</label>' +
      '<input class="adm-input" id="adm-n-' + k + '" type="number" inputmode="numeric" min="' + min +
      '" max="' + max + '" value="' + CG.brand[k] + '"><small class="adm-hint">' + esc(sub) + '</small></div>';
  }
  function tabSettings() {
    var c = CG.brand;
    return h1('Settings', 'Poori app ka control — jo yahan badloge, sab users ke liye badal jayega.') +

      '<section class="adm-card"><h2>App</h2>' +
      toggleRow('registration_open', 'Naye accounts (registration)',
        c.registration_open ? 'Koi bhi naya account bana sakta hai' : 'Band hai — sirf purane accounts login karenge', c.registration_open) +
      toggleRow('maintenance', 'Maintenance mode',
        c.maintenance ? 'ON hai — sirf admin andar aa sakta hai' : 'On karne par non-admin ko maintenance screen milegi', c.maintenance) +
      '<div class="adm-field adm-feed"><label>Feed mode</label><div class="adm-seg">' +
      '<button class="' + (c.feed_mode === 'followed' ? 'on' : '') + '" data-adm="feed" data-k="followed">Followed log</button>' +
      '<button class="' + (c.feed_mode === 'everyone' ? 'on' : '') + '" data-adm="feed" data-k="everyone">Sab ki posts</button></div>' +
      '<small class="adm-hint">Followed = sirf jin ko follow kiya; Sab = har user ki posts Home par.</small></div></section>' +

      '<section class="adm-card"><h2>Features on / off</h2>' +
      FEATURE_ROWS.map(function (f) {
        return toggleRow('feature_' + f[0], f[1], f[2], CG.feat(f[0]));
      }).join('') + '</section>' +

      '<section class="adm-card"><h2>Theme</h2>' +
      '<div class="adm-color-row"><input type="color" id="adm-accent" value="' + esc(c.accent_color) + '" aria-label="Accent colour">' +
      '<div class="adm-row-t"><b>Accent colour</b><small id="adm-accent-hex">' + esc(c.accent_color) +
      ' — primary buttons aur links ka rang</small></div></div>' +
      '<div class="adm-img-btns adm-color-btns"><button class="adm-chip-btn solid" data-adm="save-accent">Rang save karo</button>' +
      '<button class="adm-chip-btn" data-adm="reset-accent">Default blue</button></div>' +
      imageRow(['default_avatar_url', 'Default avatar', 'Jis user ki profile photo na ho, use ye milegi. Square image best.', 'ava']) +
      '</section>' +

      '<section class="adm-card"><h2>Texts</h2>' +
      textField('search_placeholder', 'Search placeholder', 'Search with AI') +
      textField('inbox_search_placeholder', 'Inbox search placeholder', 'Search or ask AI') +
      textField('announcement_banner', 'Home announcement banner', 'Khali = koi banner nahi', 2) +
      textField('maintenance_message', 'Maintenance message', 'Maintenance screen par kya likha aye', 2) +
      textField('support_email', 'Support email', 'you@example.com') +
      textField('terms_text', 'Terms', 'Terms ka text — profile menu mein dikhega', 4) +
      textField('privacy_text', 'Privacy', 'Privacy ka text — profile menu mein dikhega', 4) +
      '<button class="adm-primary" data-adm="save-texts">Texts save karo</button></section>' +

      '<section class="adm-card"><h2>Limits</h2>' +
      numField('caption_limit', 'Caption limit (characters)', 'Caption is se lamba nahi likha ja sakega.', 1, 10000) +
      numField('upload_max_mb', 'Upload max (MB)', 'Is se bari photo / video upload nahi hogi.', 1, 500) +
      numField('story_hours', 'Story kitne ghante rahe', 'Default 24 ghante.', 1, 168) +
      '<button class="adm-primary" data-adm="save-limits">Limits save karo</button></section>' +

      '<section class="adm-card"><h2>Announcement bhejo</h2>' +
      '<p class="adm-note">Har user ko notification jayegi. Ye Home wale banner se alag hai.</p>' +
      '<textarea class="adm-input" id="adm-announce" rows="3" maxlength="500" placeholder="Sab ko kya batana hai…">' +
      esc(A.announce) + '</textarea>' +
      '<button class="adm-primary" data-adm="announce">Sab ko bhejo</button></section>' +

      '<section class="adm-card"><h2>Ek sach baat</h2>' +
      '<p class="adm-note">Naam, images, rang, features, texts aur limits yahan se badalte hain. ' +
      'Lekin <b>pixel layout</b> — sizes, spacing, measured pages ki exact shakal — admin panel se ' +
      'change nahi hota. Wo jaan boojh kar code mein hai, taake ek tap se poori app ki measurement na bigre. ' +
      'Layout badalna ho to screenshot bhejo, code se measured kar dunga.</p></section>' +

      '<section class="adm-card adm-danger-card"><h2>Demo data cleanup</h2>' +
      '<p class="adm-note">Demo / test accounts aur un ka data hamesha ke liye delete ho jayega. ' +
      'Asal users ko kuch nahi hoga. Pakka karne ke liye neeche <b>DELETE</b> likho.</p>' +
      '<input class="adm-input" id="adm-cleanup" placeholder="DELETE" autocapitalize="characters" autocomplete="off">' +
      '<button class="adm-danger-btn" id="adm-cleanup-btn" data-adm="cleanup" disabled>Demo data delete karo</button></section>' +

      '<section class="adm-card"><h2>Account</h2>' +
      '<div class="adm-row"><img class="adm-me-ava" src="' + esc(CG.avatarURL) + '" alt="">' +
      '<div class="adm-row-t"><b>@' + esc(CG.ME) + '</b><small>Admin account</small></div></div>' +
      '<button class="adm-primary" data-adm="open-app">Open app</button>' +
      '<button class="adm-plain danger" data-adm="logout">Log out</button></section>';
  }

  /* ---- panel actions (ek hi listener; app ke data-act se alag) ---- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-adm]');
    if (!b) return;
    var act = b.dataset.adm, k = b.dataset.k;

    if (act === 'tab') { A.tab = k; paintTab(); }
    else if (act === 'open-app') CG.openAppFromAdmin();
    else if (act === 'logout') adminLogout();
    else if (act === 'recheck') { A.gate = ''; CG.openAdminRoute(); }
    else if (act === 'claim') claim(b);
    else if (act === 'close-sheet') CG.closeOverlay();
    else if (act === 'confirm-yes') { var fn = A._confirmFn; A._confirmFn = null; if (fn) fn(b); }
    else if (act === 'retry') {
      if (k === 'dashboard') { A.dashErr = ''; loadDash(); }
      else if (k === 'users') loadUsers();
      else if (k === 'content') loadContent(A.ctype);
      if (!A.dash && k === 'dashboard' && body()) paintTab(true);
    }
    else if (act === 'save-name') {
      var name = document.getElementById('adm-app-name').value.trim();
      if (!name) { CG.toast('Naam khali nahi ho sakta'); return; }
      saveConfig({app_name:name}, b, 'Naam badal gaya: ' + name).then(function () {
        A.nameDraft = null; paintTab(true);
        var h = document.querySelector('.adm-head-t small');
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
          CG.toast(on ? 'On ho gaya' : 'Off ho gaya');
          if (k === 'maintenance' || k === 'registration_open') paintTab(true);
        }).catch(function () { b.classList.toggle('on', !on); });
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
      saveConfig({feed_mode:k}, null, k === 'everyone' ? 'Feed: sab ki posts' : 'Feed: followed log')
        .then(function () { paintTab(true); }).catch(function () {});
    }
    else if (act === 'save-accent' || act === 'reset-accent') {
      var col = act === 'reset-accent' ? '#0095f6' : document.getElementById('adm-accent').value;
      saveConfig({accent_color:col}, b, 'Accent colour badal gaya')
        .then(function () { paintTab(true); }).catch(function () {});
    }
    else if (act === 'save-texts') {
      var patch2 = {};
      ['search_placeholder', 'inbox_search_placeholder'].concat(TEXT_KEYS).forEach(function (key) {
        var el = document.getElementById('adm-t-' + key);
        if (el) patch2[key] = el.value.trim();
      });
      if (patch2.support_email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(patch2.support_email)) {
        CG.toast('Support email sahi likho'); return;
      }
      saveConfig(patch2, b, 'Texts save ho gaye').catch(function () {});
    }
    else if (act === 'save-limits') {
      var ranges = {caption_limit:[1, 10000, 'Caption limit'], upload_max_mb:[1, 500, 'Upload max'], story_hours:[1, 168, 'Story hours']};
      var patch3 = {}, bad = '';
      Object.keys(ranges).forEach(function (key) {
        var n = Math.round(Number(document.getElementById('adm-n-' + key).value));
        if (!(n >= ranges[key][0] && n <= ranges[key][1]))
          bad = ranges[key][2] + ' ' + ranges[key][0] + ' se ' + ranges[key][1] + ' ke beech rakho';
        patch3[key] = n;
      });
      if (bad) { CG.toast(bad); return; }
      saveConfig(patch3, b, 'Limits save ho gayi').catch(function () {});
    }
    else if (act === 'announce') {
      var text = document.getElementById('adm-announce').value.trim();
      if (!text) { CG.toast('Pehle announcement likho'); return; }
      confirmSheet('Sab ko bhejo?', 'Har user ko ye notification jayegi:<br><br>“' + esc(text) + '”',
        'Sab ko bhejo', false, function (btn) {
          btn.disabled = true; btn.textContent = 'Bhej raha hai…';
          CG.api('/admin/announce', {method:'POST', body:{text:text}}).then(function (j) {
            A.announce = ''; CG.closeOverlay(); paintTab(true);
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
    if (el.id === 'adm-users-q') {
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
