/* Chaosgram — its OWN account screens (login / register / profile setup),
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
      '<button class="auth-link" id="retry-logout">Log in with another account</button></div>';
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

  CG.showAuth = function (mode, notice) {
    if (mode === 'register' && !CG.brand.registration_open) {
      mode = 'login';
      notice = notice || 'Naye accounts abhi band hain. Agar account hai to login karo.';
    }
    mode = mode === 'register' ? 'register' : 'login';
    var reg = mode === 'register';
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap">' +
      CG.authLogoHTML() +
      '<p class="auth-tag">' + CG.esc(reg
        ? CG.txt('signup_subtitle', 'Make your account. Your photos, your reels, your chaos.')
        : CG.txt('login_subtitle', 'Welcome back to your daily chaos.')) + '</p>' +
      (notice ? '<p class="auth-note">' + CG.esc(notice) + '</p>' : '') +
      '<form id="auth-form" novalidate>' +
      (reg
        ? field('f-username', 'USERNAME', 'text', 'autocomplete="username" autocapitalize="none" placeholder="chaoson_replay"') +
          field('f-name', 'NAME', 'text', 'autocomplete="name" placeholder="Your name"') +
          field('f-email', 'EMAIL', 'email', 'autocomplete="email" autocapitalize="none" placeholder="you@example.com"')
        : field('f-login', 'USERNAME OR EMAIL', 'text', 'autocomplete="username" autocapitalize="none" placeholder="chaoson_replay"')) +
      field('f-password', 'PASSWORD', 'password',
            'autocomplete="' + (reg ? 'new-password' : 'current-password') + '" placeholder="' +
            (reg ? 'At least 8 characters' : 'Your password') + '"') +
      '<p class="auth-error" id="auth-error" hidden></p>' +
      '<p class="auth-note" id="auth-slow" hidden></p>' +
      '<button class="primary auth-btn" id="auth-go" type="submit">' + (reg ? 'Create account' : 'Log in') + '</button>' +
      '</form>' +
      (reg || CG.brand.registration_open
        ? '<div class="auth-switch">' + (reg ? 'Already have an account? ' : 'New to ' + CG.esc(CG.appName()) + '? ') +
          '<button class="auth-link" id="auth-switch">' + (reg ? 'Log in' : 'Create an account') + '</button></div>'
        : '<p class="auth-note" style="margin-top:24px">Naye accounts abhi band hain.</p>') +
      '<p class="auth-foot">' + CG.esc(CG.appName()) + ' is Ammar’s own app. Your password is stored securely ' +
      '(hashed) and is never visible to anyone.</p></div>';

    wireEyes(b);
    var swBtn = document.getElementById('auth-switch');
    if (swBtn) swBtn.onclick = function () { CG.showAuth(reg ? 'login' : 'register'); };
    document.getElementById('auth-form').onsubmit = function (ev) {
      ev.preventDefault();
      var val = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; };
      var password = document.getElementById('f-password').value;
      var body, path;
      if (reg) {
        var username = val('f-username').toLowerCase(), email = val('f-email');
        if (!/^[a-z0-9._]{3,30}$/.test(username))
          return fail('Username must be 3–30 characters: small letters, numbers, dot or underscore.');
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('Please write a correct email address.');
        if (password.length < 8) return fail('Password must be at least 8 characters.');
        body = {username:username, email:email, password:password, display_name:val('f-name') || username};
        path = '/auth/register';
      } else {
        if (!val('f-login')) return fail('Write your username or email.');
        if (!password) return fail('Write your password.');
        body = {username:val('f-login'), password:password};
        path = '/auth/login';
      }
      var btn = document.getElementById('auth-go');
      busy(btn, true, reg ? 'Create account' : 'Log in');
      CG.api(path, {method:'POST', body:body, auth:false}).then(function (j) {
        CG.setTokens(j); CG.setMe(j.user);
        CG._maintChecked = true;             /* fresh user: is_admin asal hai */
        if (reg) { CG._maintLogin = false; CG.showProfileSetup(); }
        else if (j.user.is_admin || CG._pendingAdmin) {
          /* admin login = seedha panel (Open app wahan hai); #/admin se
             aya tha to setup/locked jo bhi server kahe */
          CG._pendingAdmin = false; CG._maintLogin = false; CG.hideAuth();
          try { history.replaceState(null, '', j.user.is_admin ? '#/admin' : '#/admin-setup'); } catch (e) {}
          CG.route();
        } else { CG._maintLogin = false; CG.enterApp(); }   /* non-admin: maintenance phir se laagu */
      }).catch(function (e) {
        busy(btn, false, reg ? 'Create account' : 'Log in');
        fail(e.message || 'Something went wrong. Try again.');
      });
    };
  };

  /* Optional, right after registering: photo + bio. Skippable. */
  CG.showProfileSetup = function () {
    var b = box(); b.hidden = false;
    var file = null;
    b.innerHTML = '<div class="auth-wrap">' +
      CG.authLogoHTML() +
      '<p class="auth-tag">Almost done, @' + CG.esc(CG.ME) + '. Add a photo' +
        (CG.on('signup_show_bio') ? ' and a bio' : '') + ' — or skip and do it later.</p>' +
      '<div style="text-align:center;margin:6px 0 20px">' +
      '<img id="setup-ava" src="' + CG.avatarURL + '" style="width:92px;height:92px;border-radius:50%;margin:0 auto" alt="">' +
      '<button id="setup-pick" style="color:var(--blue);font-weight:600;font-size:14.5px;margin-top:12px">Add profile photo</button></div>' +
      (CG.on('signup_show_bio')
        ? '<div class="field"><label for="setup-bio">BIO</label>' +
          '<textarea id="setup-bio" rows="4" maxlength="' + CG.num('bio_limit', 1000) + '" placeholder="A few lines about you…"></textarea></div>' : '') +
      /* optional age / gender / country sirf signup par band ho sakte hain;
         Edit profile mein hamesha rehte hain, warna user baad mein de hi
         nahi sakega */
      (CG.on('signup_show_optional_fields') ? CG.audienceFields('setup', {}) : '') +
      '<p class="auth-error" id="auth-error" hidden></p><p class="auth-note" id="auth-slow" hidden></p>' +
      '<button class="primary auth-btn" id="setup-save">Save and open Chaosgram</button>' +
      '<button class="auth-link" id="setup-skip" style="display:block;margin:16px auto 0">Skip for now</button>' +
      '<input type="file" id="setup-file" accept="image/*" hidden></div>';
    var input = document.getElementById('setup-file');
    document.getElementById('setup-pick').onclick = function () { input.click(); };
    input.onchange = function () {
      file = input.files[0] || null;
      if (file) document.getElementById('setup-ava').src = URL.createObjectURL(file);
    };
    document.getElementById('setup-skip').onclick = function () { CG.enterApp(); };
    document.getElementById('setup-save').onclick = function () {
      var btn = this, bioEl = document.getElementById('setup-bio'), bio = bioEl ? bioEl.value : '';
      if (bio.length > CG.num('bio_limit', 1000))
        return fail('Bio max ' + CG.num('bio_limit', 1000) + ' characters.');
      /* optional fields may be the only thing filled */
      var form = new FormData();
      if (bioEl) form.append('bio', bio);
      if (file) form.append('avatar', file);
      CG.appendAudience(form, 'setup');
      busy(btn, true, 'Save and open Chaosgram');
      CG.api('/users/me/profile', {method:'PATCH', form:form})
        .then(function (j) { CG.setMe(j.user); CG.enterApp(); })
        .catch(function (e) { busy(btn, false, 'Save and open Chaosgram'); fail(e.message); });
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
