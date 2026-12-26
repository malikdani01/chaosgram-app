/* Chaosgram — its OWN login screens (key for users, password for the admin),
   plus the logo-only splash.
   Clean and simple on purpose: Ammar sends screenshots page by page later,
   and these can be redesigned then. Light theme matches the measured app. */
(function () {
  function box() { return document.getElementById('auth'); }
  CG.hideAuth = function () { box().hidden = true; box().innerHTML = ''; CG.onSlowRequest = null; };

  /* Splash (Ammar, 2026-12-21): sirf Chaosgram logo, centre, safed bg —
     koi spinner nahi, koi "waking up / loading" text nahi. Us ka asal
     splash screenshot aane par yehi screen us se measure ho kar badle gi.
     Saved data ho to yeh screen aati hi nahi (CG.enterApp cache se foran
     home paint karta hai); pehli dafa / cache na ho to bhi sirf logo. */
  CG.showLoading = function () {
    var b = box(); b.hidden = false;
    CG.onSlowRequest = null;
    b.innerHTML = CG.splashHTML();   /* admin splash image, warna logo/naam */
  };

  CG.showLoadError = function (e, retry) {
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap auth-center">' +
      CG.authLogoHTML() +
      '<p class="auth-note">' + CG.esc((e && e.message) || 'Something went wrong.') + '</p>' +
      '<button class="primary auth-btn" id="retry-btn">Try again</button>' +
      '<button class="auth-link" id="retry-logout">Log in with another key</button></div>';
    document.getElementById('retry-btn').onclick = retry;
    document.getElementById('retry-logout').onclick = function () { CG.setTokens(null); CG.showAuth('login'); };
  };

  function field(id, label, type, attrs) {
    return '<div class="field"><label for="' + id + '">' + label + '</label>' +
      '<div class="auth-field"><input id="' + id + '" type="' + type + '" ' + (attrs || '') + '>' +
      (type === 'password' ? '<button type="button" class="auth-eye" data-eye="' + id + '">Show</button>' : '') +
      '</div></div>';
  }
  function wireEyes(root) {
    root.querySelectorAll('[data-eye]').forEach(function (b) {
      b.onclick = function () {
        var i = document.getElementById(b.dataset.eye);
        i.type = i.type === 'password' ? 'text' : 'password';
        b.textContent = i.type === 'password' ? 'Show' : 'Hide';
      };
    });
  }
  function fail(msg) {
    var e = document.getElementById('auth-error');
    e.textContent = msg; e.hidden = false;
  }
  function busy(btn, on, label) {
    btn.disabled = on;
    btn.textContent = on ? 'Please wait…' : label;
    CG.onSlowRequest = null;   /* no waking text anywhere (Ammar) */
  }

  /* Two doors, no signup:
       'login' = one box for the key the admin gave;
       'admin' = the admin's own username/email + password.
     A key session is never an admin session (the server enforces it). */
  CG.showAuth = function (mode, notice) {
    var admin = mode === 'admin' || !!CG._maintLogin;
    var label = admin ? 'Admin log in' : 'Log in';
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap">' +
      (admin ? '<h1 class="auth-admin-h">Admin login</h1>'
        : CG.authLogoHTML() + '<p class="auth-tag">' +
          CG.esc(CG.txt('login_subtitle', 'Enter your key to open the app.')) + '</p>') +
      (notice ? '<p class="auth-note">' + CG.esc(notice) + '</p>' : '') +
      '<form id="auth-form" novalidate>' +
      (admin
        ? field('f-login', 'USERNAME OR EMAIL', 'text', 'autocomplete="username" autocapitalize="none" placeholder="Admin username"') +
          field('f-password', 'PASSWORD', 'password', 'autocomplete="current-password" placeholder="Your password"')
        : field('f-key', 'KEY', 'password', 'autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="100" placeholder="Your key"')) +
      '<p class="auth-error" id="auth-error" role="alert" hidden></p>' +
      '<button class="primary auth-btn" id="auth-go" type="submit">' + label + '</button>' +
      '</form>' +
      (admin ? '' : '<p class="auth-foot">Don’t have a key? Ask the admin for one.</p>') +
      '<div class="auth-switch"><button type="button" class="auth-link" id="auth-switch">' +
      (admin ? 'Log in with a key' : 'Admin') + '</button></div></div>';

    wireEyes(b);
    document.getElementById('auth-switch').onclick = function () {
      CG._maintLogin = false; CG._pendingAdmin = false;
      if (admin && CG.checkMaintenance()) return;
      CG.showAuth(admin ? 'login' : 'admin');
    };
    document.getElementById('auth-form').onsubmit = function (ev) {
      ev.preventDefault();
      var val = function (id) { return document.getElementById(id).value; };
      var body, path;
      if (admin) {
        if (!val('f-login').trim()) return fail('Write your username or email.');
        if (!val('f-password')) return fail('Write your password.');
        body = {username:val('f-login').trim(), password:val('f-password')};
        path = '/auth/login';
      } else {
        if (!val('f-key').trim()) return fail('Enter your key.');
        body = {key:val('f-key').trim()};
        path = '/auth/key';
      }
      var btn = document.getElementById('auth-go');
      busy(btn, true, label);
      CG.api(path, {method:'POST', body:body, auth:false}).then(function (j) {
        CG.setTokens(j); CG.setMe(j.user);
        CG._maintChecked = true;             /* fresh user: is_admin asal hai */
        CG._pendingAdmin = false; CG._maintLogin = false;
        if (admin) {
          /* admin login = seedha panel (Open app wahan hai) */
          CG.hideAuth();
          try { history.replaceState(null, '', j.user.is_admin ? '#/admin' : '#/admin-setup'); } catch (e) {}
          CG.route();
        } else {
          try { history.replaceState(null, '', '#/home'); } catch (e) {}
          CG.enterApp();
        }
      }).catch(function (e) {
        busy(btn, false, label);
        fail(e.message || 'Something went wrong. Try again.');
      });
    };
  };

  /* Logged in. Saved data on this phone? Paint it NOW and refresh behind
     it — no splash, no waiting for Render's free API to wake (up to a
     minute). No saved data (first open, just logged in, cache cleared)?
     Clean logo splash while the one real load runs. */
  CG.enterApp = function () {
    if (CG.checkMaintenance()) return;      /* non-admin: maintenance screen */
    var known = CG.user && CG.user.id;      /* set when we just logged in */
    var cached = CG.readCache ? CG.readCache(known) : null;

    function show() { CG._appLoaded = true; CG.hideAuth(); CG.renderAll(); CG.route(); }
    function loadFresh() {
      return CG.api('/auth/me').then(function (j) {
        CG.setMe(j.user);
        return CG.loadAll().then(function () { return j.user; });
      });
    }

    if (!cached || !CG.restoreCache(cached)) {
      CG.showLoading();
      return loadFresh().then(show).catch(function (e) {
        if (e.status === 401) { CG.setTokens(null); CG.clearCache(); CG.showAuth('login'); return; }
        CG.showLoadError(e, CG.enterApp);
      });
    }

    show();                                 /* home, instantly, from the phone */
    return CG.api('/auth/me').then(function (j) {
      if (String(j.user.id) !== String(cached.user.id)) {
        /* token now belongs to someone else: the saved paint must not stay */
        CG.clearCache(cached.user.id);
        CG.D = {feed:[], feedFallback:false, stories:[], reels:[], explore:[],
                conversations:[], profileItems:[], notifications:[], unread:0};
        CG.items = {}; CG.showLoading();
        CG.setMe(j.user);
        return CG.loadAll().then(show);
      }
      CG.setMe(j.user);
      return CG.loadAll().then(function () {
        /* fresh data replaces the saved paint in place: same scroll on every
           page, and a half-typed search is not thrown away */
        var typed = {}, focused = document.activeElement && document.activeElement.id;
        ['search-q', 'inbox-q'].forEach(function (id) {
          var el = document.getElementById(id);
          if (el && el.value) typed[id] = el.value;
        });
        CG.renderAll(true);
        CG.route();
        Object.keys(typed).forEach(function (id) {
          var el = document.getElementById(id);
          if (!el) return;
          el.value = typed[id];
          el.dispatchEvent(new Event('input', {bubbles:true}));
          if (focused === id && document.getElementById('overlay').hidden) el.focus();
        });
      });
    }).catch(function (e) {
      if (e.status === 401) {
        CG.clearCache();
        if (box().hidden) { CG.setTokens(null); CG.showAuth('login'); }
        return;
      }
      /* offline / server unreachable: the saved app stays usable, honestly */
      CG.toast('Saved data — could not reach the server yet');
    });
  };

  CG.start = function () {
    if (CG.hasSession()) CG.enterApp();
    else CG.showAuth('login');
  };
})();
