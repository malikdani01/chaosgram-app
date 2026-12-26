/* Chaosgram — API layer. Every server call in the app goes through CG.api().
   - JWT access token (1h) + rotating refresh token (30 days), kept in
     localStorage so the installed PWA stays logged in.
   - On 401: refresh ONCE (single-flight, so parallel calls share it) and
     retry the original request. If refresh fails, back to the login screen.
   - Slow requests: Render's free API sleeps after ~15 minutes and the first
     call can take about a minute. The app hides that honestly by painting
     the phone's saved data first (js/store.js cache + js/auth.js); there is
     no waking text or spinner any more (Ammar, 2026-12-21).
   - Errors are thrown as {status, message} with the server's own message. */
(function () {
  /* ONE health ping, the moment the app is opened, in parallel with the
     code loading — if Render's free API is asleep it starts waking while
     Ammar is still looking at the saved feed (or typing his login), so the
     real data calls that follow land on a server that is already on its
     way up. Deliberately NOT a timer/interval: nothing pings the server
     while the app is closed or idle, it sleeps exactly as Render intends. */
  try { fetch(CG.API_BASE + '/health').catch(function () {}); } catch (e) {}

  var KEY = 'chaosgram-tokens';
  var tokens = null;
  try { tokens = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}

  CG.hasSession = function () { return !!(tokens && tokens.refresh_token); };
  CG.setTokens = function (t) {
    tokens = t && t.access_token
      ? {access_token:t.access_token, refresh_token:t.refresh_token} : null;
    try {
      if (tokens) localStorage.setItem(KEY, JSON.stringify(tokens));
      else localStorage.removeItem(KEY);
    } catch (e) {}
  };

  var refreshing = null;
  function refresh() {
    if (refreshing) return refreshing;
    if (!tokens || !tokens.refresh_token) return Promise.reject({status:401, message:'Login required'});
    refreshing = fetch(CG.API_BASE + '/auth/refresh', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({refresh_token:tokens.refresh_token})
    }).then(function (r) {
      if (!r.ok) throw {status:401, message:'Session expired'};
      return r.json();
    }).then(function (j) { CG.setTokens(j); return j; })
      .finally(function () { refreshing = null; });
    return refreshing;
  }

  function request(path, opts) {
    opts = opts || {};
    var headers = {};
    if (tokens && tokens.access_token && opts.auth !== false)
      headers.Authorization = 'Bearer ' + tokens.access_token;
    var body;
    if (opts.form) body = opts.form;                       // FormData: browser sets the boundary
    else if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(opts.body);
    }
    var slow = setTimeout(function () { if (CG.onSlowRequest) CG.onSlowRequest(); }, 4000);
    return fetch(CG.API_BASE + path, {method:opts.method || 'GET', headers:headers, body:body})
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.ok) return j;
          throw {status:r.status, message:j.error || ('Server error (' + r.status + ')')};
        });
      })
      .catch(function (e) {
        if (e && e.status) throw e;
        throw {status:0, message:navigator.onLine === false
          ? 'You are offline. Check your internet and try again.'
          : 'Could not reach the Chaosgram server. Try again in a moment.'};
      })
      .finally(function () { clearTimeout(slow); });
  }

  /* CG.api('/feed') · CG.api('/posts', {method:'POST', form}) · {body:{...}} */
  CG.api = function (path, opts) {
    opts = opts || {};
    return request(path, opts).catch(function (e) {
      if (e.status !== 401 || opts.auth === false || opts._retried || !CG.hasSession()) throw e;
      return refresh().then(function () {
        opts._retried = true;
        return request(path, opts);
      }).catch(function () {
        CG.setTokens(null);
        if (CG.clearCache) CG.clearCache();   /* session over = saved data goes too */
        if (CG.showAuth) CG.showAuth('login', 'You were logged out. Enter your key again.');
        throw {status:401, message:'Session expired'};
      });
    });
  };

  CG.logout = function () {
    var rt = tokens && tokens.refresh_token;
    var done = function () {
      if (CG.clearCache) CG.clearCache();     /* before user is dropped: his saved feed/chats leave the phone */
      CG.setTokens(null); CG.user = null; CG.ME = ''; CG.profileEditorMode = false;
      if (CG.closeOverlay) CG.closeOverlay();
      CG.showAuth('login');
    };
    if (!rt) { done(); return; }
    CG.api('/auth/logout', {method:'POST', body:{refresh_token:rt}}).catch(function () {}).then(done);
  };
})();
