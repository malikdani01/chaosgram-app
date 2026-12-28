/* Search (Ammar 2026-12-28 screenshot): uniform 3-column tall tiles
   (128.5x172), mosaic/ratio auto system KHATAM. Add interests bar dark,
   eye+views har tile par, 0 bhi. */
CG.pages.search = function (el) {
  el.innerHTML =
    '<div class="s-head"><div class="pill">' + CG.icon('sparkSearch', 18.5, 2.1) +
      '<input id="search-q" placeholder="' + CG.esc(CG.brand.search_placeholder) + '" autocomplete="off" autocapitalize="none"></div>' +
      (CG.on('feature_saves') && CG.on('search_show_saved_button')
        ? '<button class="icon-btn" data-act="saved" aria-label="Saved">' + CG.icon('bookmarkS', 24, 1.8) + '</button>' : '') + '</div>' +
    '<div id="search-body"></div>';

  var body = el.querySelector('#search-body'), input = el.querySelector('#search-q');
  /* Explore order: the same photo uploaded twice (or returned twice) shows
     ONCE - Ammar's shot had the dog and the strawberries repeated in the
     first screen - and one person's posts are not left sitting next to
     each other when something else is close by in the list. Ranking is
     otherwise the server's. */
  function tidy(items) {
    var seen = {}, out = [];
    items.forEach(function (i) {
      var k = i.src || i.id;
      if (seen[k] || seen['#' + i.id]) return;
      seen[k] = seen['#' + i.id] = true; out.push(i);
    });
    for (var n = 1; n < out.length; n++) {
      if (out[n].user !== out[n - 1].user) continue;
      for (var m = n + 1; m < Math.min(out.length, n + 7); m++) {
        if (out[m].user !== out[n - 1].user) { out.splice(n, 0, out.splice(m, 1)[0]); break; }
      }
    }
    return out;
  }
  /* admin: which kinds this page may show, and whether tiles carry the
     eye + quantity (defaults: both kinds, views on every tile) */
  function kinds(items) {
    return items.filter(function (i) {
      return i.kind === 'reel' ? CG.on('search_include_reels') : CG.on('search_include_posts');
    });
  }
  function tileOpts() {
    return CG.on('search_show_views') ? {reelNav:true, viewsAlways:true}
                                      : {reelNav:true, hideViews:true};
  }
  function gridHTML(items) {
    var o = tileOpts(); o.thumb = 'w_360,h_482,c_fill,f_auto,q_auto';
    return '<div class="grid">' + items.map(function (i) { return CG.tile(i, o); }).join('') + '</div>';
  }
  var interestsBar = '<button class="add-interests" id="add-interests">' +
    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><path d="M15.2 4.6c.5-.7 1.7-.7 2.1.1.4.7-.1 1.5-2.1 2.8-2-1.3-2.5-2.1-2.1-2.8.4-.8 1.6-.8 2.1-.1Z"/><path d="M9.2 14.6c.5-.7 1.7-.7 2.1.1.4.7-.1 1.5-2.1 2.8-2-1.3-2.5-2.1-2.1-2.8.4-.8 1.6-.8 2.1-.1Z"/></svg>' +
    '<span>Add interests</span></button>';
  function explore() {
    var items = tidy(kinds(CG.D.explore)).slice(0, CG.num('explore_limit', 200));
    body.innerHTML = items.length
      ? interestsBar + gridHTML(items)
      : '<div class="empty"><b>Nothing here yet</b>When people share photos and reels, they will show up here.' +
        (CG.on('feature_create_posts') ? '<div class="empty-btns"><button class="primary" data-act="create">Share the first one</button></div>' : '') + '</div>';
  }
  var seq = 0, timer = null;
  input.addEventListener('input', function () {
    clearTimeout(timer);
    var q = input.value.trim();
    if (!q) { seq++; explore(); return; }
    timer = setTimeout(function () {
      var mine = ++seq;
      body.innerHTML = '<div class="empty" style="padding:34px"><div class="spinner small"></div></div>';
      CG.api('/search?q=' + encodeURIComponent(q)).then(function (j) {
        if (mine !== seq) return;               // a newer keystroke already won
        /* search_show_users off: sirf posts / reels, logon ki list nahi */
        var users = CG.on('search_show_users')
          ? (j.users || []).filter(function (u) { return u.username !== CG.ME; }) : [];
        var posts = kinds(CG.mapItems(j.posts));
        if (!users.length && !posts.length) {
          body.innerHTML = CG.empty('No results', 'Nothing matches “' + q + '” yet. ' +
            (CG.on('search_show_users') ? 'Try a username or a word from a caption.' : 'Try a word from a caption.'));
          return;
        }
        body.innerHTML =
          (users.length ? '<div class="user-list">' + users.map(function (u) { return CG.userRow(u); }).join('') + '</div>' : '') +
          (posts.length ? gridHTML(posts) : '');
      }).catch(function (e) {
        if (mine !== seq) return;
        body.innerHTML = CG.empty('Search failed', e.message || 'Try again in a moment.');
      });
    }, 280);
  });
  explore();
};
