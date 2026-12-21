/* MAIN PAGE 4 — Search (WA0020: pill 335x40.3 capsule, sparkle-search, 3 cols, gap 2.2, tiles 128.5x172, no play badge, eye+views on every tile, post or reel, 0 included)
   Data: GET /explore, and GET /search?q= while typing (users + posts). */
CG.pages.search = function (el) {
  el.innerHTML =
    '<div class="s-head"><div class="pill">' + CG.icon('sparkSearch', 18.5, 2.1) +
      '<input id="search-q" placeholder="' + CG.esc(CG.brand.search_placeholder) + '" autocomplete="off" autocapitalize="none"></div>' +
      (CG.on('feature_saves')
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
  function explore() {
    var items = tidy(kinds(CG.D.explore)).slice(0, CG.num('explore_limit', 60));
    body.innerHTML = items.length
      ? '<div class="grid">' + items.map(function (i) { return CG.tile(i, tileOpts()); }).join('') + '</div>'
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
        var users = (j.users || []).filter(function (u) { return u.username !== CG.ME; });
        var posts = kinds(CG.mapItems(j.posts));
        if (!users.length && !posts.length) {
          body.innerHTML = CG.empty('No results', 'Nothing matches “' + q + '” yet. Try a username or a word from a caption.');
          return;
        }
        body.innerHTML =
          (users.length ? '<div class="user-list">' + users.map(function (u) { return CG.userRow(u); }).join('') + '</div>' : '') +
          (posts.length ? '<div class="grid">' + posts.map(function (i) { return CG.tile(i, tileOpts()); }).join('') + '</div>' : '');
      }).catch(function (e) {
        if (mine !== seq) return;
        body.innerHTML = CG.empty('Search failed', e.message || 'Try again in a moment.');
      });
    }, 280);
  });
  explore();
};
