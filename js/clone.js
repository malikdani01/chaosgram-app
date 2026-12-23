/* Chaosgram — "Connect Instagram" popup (profile page, top-right three lines).
   Username + profile link -> Clone Account. The server (src/instagram.js)
   runs the user's OWN Apify key in the background; this popup polls the job
   and, when done, reloads the profile: the cloned profile replaces the
   previous one and stays until the next clone. Keys are sent once to the
   server and never come back to the browser (only "Added" + last 4). */
(function () {
  var poll = null;
  function el(id) { return document.getElementById(id); }
  function keyCard(p, label, k) {
    var added = k && k.added;
    return '<div class="igc-key" data-prov="' + p + '"><div class="igc-key-top">' + CG.icon('key', 22, 1.7) +
      '<b>' + label + '</b><span class="igc-added">' + (added ? 'Added ✓' : 'Not added') + '</span></div>' +
      '<div class="igc-key-row"><span>' + (added ? 'Using your own token' + (k.last4 ? ' ••••' + CG.esc(k.last4) : '') : 'Add your own API key') + '</span>' +
      '<button class="igc-btn2" data-igc-key="' + p + '">' + (added ? 'Change key' : 'Add key') + '</button></div>' +
      '<div class="igc-key-form" hidden><input type="password" autocomplete="off" placeholder="Paste ' + label + '">' +
      '<button class="igc-btn2" data-igc-savekey="' + p + '">Save</button></div></div>';
  }
  function statusHTML(c) {
    if (!c) return '';
    if (c.status === 'queued' || c.status === 'running')
      return '<div class="igc-status"><div class="spinner small"></div><span>@' + CG.esc(c.username) + ' — ' + CG.esc(c.stage || 'Clone ho raha hai') + '…</span></div>';
    if (c.status === 'error') return '<div class="igc-status err">' + CG.esc(c.error || 'Clone fail ho gaya') + '</div>';
    return '<div class="igc-status ok">Abhi cloned: <b>@' + CG.esc(c.username) + '</b> · ' + (c.imported_count || 0) + ' posts/reels</div>';
  }
  function paint(state, keys) {
    var c = state && state.clone, busy = c && (c.status === 'queued' || c.status === 'running');
    var box = el('igc-body'); if (!box) return;
    box.innerHTML =
      '<div class="igc-in">' + '<span>@</span><input id="igc-user" placeholder="username" autocapitalize="none" autocomplete="off" spellcheck="false"></div>' +
      '<div class="igc-in">' + CG.icon('link', 20, 1.8) + '<input id="igc-url" type="url" inputmode="url" placeholder="https://www.instagram.com/username/" autocapitalize="none" autocomplete="off"></div>' +
      '<button class="igc-main" id="igc-clone" disabled>' + (busy ? 'Cloning…' : 'Clone Account') + '</button>' +
      '<button class="igc-refresh" id="igc-refresh"' + (c && c.status === 'done' && !busy ? '' : ' disabled') + '>' + CG.icon('refresh', 22, 1.7) + ' Refresh data</button>' +
      statusHTML(c) +
      '<p class="igc-note">Public profiles only. Private accounts cannot be imported.</p>' +
      keyCard('apify', 'Apify API key', keys.apify) + keyCard('gemini', 'Gemini API key', keys.gemini) +
      '<div class="igc-sep"></div><button class="igc-logout" data-act="logout">' + CG.icon('logout', 22, 1.8) + ' Log out</button>';
    var u = el('igc-user'), l = el('igc-url'), b = el('igc-clone');
    function check() { b.disabled = busy || !(u.value.trim() || l.value.trim()); }
    u.oninput = l.oninput = check;
    b.onclick = function () { start({username:u.value.trim(), url:l.value.trim()}, keys); };
    el('igc-refresh').onclick = function () { start({refresh:true}, keys); };
    box.querySelectorAll('[data-igc-key]').forEach(function (k) {
      k.onclick = function () { var f = k.closest('.igc-key').querySelector('.igc-key-form'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); };
    });
    box.querySelectorAll('[data-igc-savekey]').forEach(function (s) {
      s.onclick = function () {
        var p = s.dataset.igcSavekey, inp = s.parentNode.querySelector('input'), v = inp.value.trim();
        if (!v) { CG.toast('Key paste karo'); return; }
        s.disabled = true;
        CG.api('/me/api-keys/' + p, {method:'PUT', body:{key:v}}).then(function (j) {
          inp.value = ''; keys[p] = {added:true, last4:j.last4}; paint(state, keys); CG.toast('Key securely save ho gayi');
        }).catch(function (e) { s.disabled = false; CG.apiError(e); });
      };
    });
    if (busy) watch(keys);
  }
  function start(body, keys) {
    if (!body.refresh && !(keys.apify && keys.apify.added)) { CG.toast('Pehle apni Apify API key add karo'); return; }
    var b = el('igc-clone'); if (b) { b.disabled = true; b.textContent = 'Cloning…'; }
    CG.api('/me/instagram/clone', {method:'POST', body:body}).then(function (s) { paint(s, keys); })
      .catch(function (e) { if (b) { b.disabled = false; b.textContent = 'Clone Account'; } CG.apiError(e); });
  }
  function watch(keys) {
    clearTimeout(poll);
    poll = setTimeout(function () {
      CG.api('/me/instagram/clone').then(function (s) {
        var c = s.clone;
        if (c && c.status === 'done') {
          CG._reposts = null;
          return CG.reload(true).then(function () {
            var pg = document.getElementById('page-profile'); if (pg) CG.pages.profile(pg);
            if (el('igc-body')) paint(s, keys);
            CG.toast('@' + c.username + ' clone ho gaya');
          });
        }
        if (el('igc-body')) paint(s, keys);
      }).catch(function () { if (el('igc-body')) watch(keys); });
    }, 3000);
  }
  CG.openCloneModal = function () {
    CG.openOverlay('<div class="scrim" data-act="close"></div><div class="igc-modal" role="dialog" aria-label="Connect Instagram">' +
      '<button class="igc-x" data-act="close" aria-label="Close">' + CG.icon('x', 24, 1.8) + '</button>' +
      '<h2>Connect Instagram</h2><p class="igc-sub">Enter a public username or profile link to clone its profile</p>' +
      '<div id="igc-body"><div class="empty" style="padding:30px"><div class="spinner small"></div></div></div></div>');
    Promise.all([CG.api('/me/instagram/clone').catch(function () { return {clone:null}; }),
                 CG.api('/me/api-keys').catch(function () { return {keys:{}}; })])
      .then(function (r) { paint(r[0], r[1].keys || {}); });
  };
})();
