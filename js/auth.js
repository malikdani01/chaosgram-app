/* Chaosgram — its OWN account screens (login / register / profile setup),
   plus the loading and "server waking up" states.
   Clean and simple on purpose: Ammar sends screenshots page by page later,
   and these can be redesigned then. Light theme matches the measured app. */
(function () {
  function box() { return document.getElementById('auth'); }
  CG.hideAuth = function () { box().hidden = true; box().innerHTML = ''; CG.onSlowRequest = null; };

  CG.showLoading = function (text) {
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap auth-center">' +
      '<div class="auth-logo">Chaosgram</div>' +
      '<div class="spinner" role="status" aria-label="Loading"></div>' +
      '<p class="auth-note" id="load-note">' + CG.esc(text || 'Loading your Chaosgram…') + '</p></div>';
    /* Render's free API sleeps after ~15 min; first call can take ~1 minute.
       Say so honestly instead of spinning in silence. */
    CG.onSlowRequest = function () {
      var n = document.getElementById('load-note');
      if (n) n.textContent = 'Waking up the server… the free server sleeps when nobody is using it, ' +
        'so the first open can take up to a minute. After that it is fast.';
    };
  };

  CG.showLoadError = function (e, retry) {
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap auth-center">' +
      '<div class="auth-logo">Chaosgram</div>' +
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
    CG.onSlowRequest = on ? function () {
      var n = document.getElementById('auth-slow');
      if (n) { n.hidden = false; n.textContent = 'Waking up the server… this can take up to a minute the first time.'; }
    } : null;
  }

  CG.showAuth = function (mode, notice) {
    mode = mode === 'register' ? 'register' : 'login';
    var reg = mode === 'register';
    var b = box(); b.hidden = false;
    b.innerHTML = '<div class="auth-wrap">' +
      '<div class="auth-logo">Chaosgram</div>' +
      '<p class="auth-tag">' + (reg ? 'Make your account. Your photos, your reels, your chaos.'
                                    : 'Welcome back to your daily chaos.') + '</p>' +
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
      '<div class="auth-switch">' + (reg ? 'Already have an account? ' : 'New to Chaosgram? ') +
      '<button class="auth-link" id="auth-switch">' + (reg ? 'Log in' : 'Create an account') + '</button></div>' +
      '<p class="auth-foot">Chaosgram is Ammar’s own app. Your password is stored securely ' +
      '(hashed) and is never visible to anyone.</p></div>';

    wireEyes(b);
    document.getElementById('auth-switch').onclick = function () { CG.showAuth(reg ? 'login' : 'register'); };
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
        if (reg) CG.showProfileSetup(); else CG.enterApp();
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
      '<div class="auth-logo">Chaosgram</div>' +
      '<p class="auth-tag">Almost done, @' + CG.esc(CG.ME) + '. Add a photo and a bio — or skip and do it later.</p>' +
      '<div style="text-align:center;margin:6px 0 20px">' +
      '<img id="setup-ava" src="' + CG.avatarURL + '" style="width:92px;height:92px;border-radius:50%;margin:0 auto" alt="">' +
      '<button id="setup-pick" style="color:var(--blue);font-weight:600;font-size:14.5px;margin-top:12px">Add profile photo</button></div>' +
      '<div class="field"><label for="setup-bio">BIO</label>' +
      '<textarea id="setup-bio" rows="4" placeholder="A few lines about you…"></textarea></div>' +
      CG.audienceFields('setup', {}) +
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
      var btn = this, bio = document.getElementById('setup-bio').value;
      /* optional fields may be the only thing filled */
      var form = new FormData();
      form.append('bio', bio);
      if (file) form.append('avatar', file);
      CG.appendAudience(form, 'setup');
      busy(btn, true, 'Save and open Chaosgram');
      CG.api('/users/me/profile', {method:'PATCH', form:form})
        .then(function (j) { CG.setMe(j.user); CG.enterApp(); })
        .catch(function (e) { busy(btn, false, 'Save and open Chaosgram'); fail(e.message); });
    };
  };

  /* Logged in: load everything, then show the measured 5 pages. */
  CG.enterApp = function () {
    CG.showLoading();
    return CG.api('/auth/me').then(function (j) {
      CG.setMe(j.user);
      return CG.loadAll();
    }).then(function () {
      CG.hideAuth();
      CG.renderAll();
      CG.route();
    }).catch(function (e) {
      if (e.status === 401) { CG.setTokens(null); CG.showAuth('login'); return; }
      CG.showLoadError(e, CG.enterApp);
    });
  };

  CG.start = function () {
    if (CG.hasSession()) CG.enterApp();
    else CG.showAuth('login');
  };
})();
