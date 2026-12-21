/* MAIN PAGE 4 — Search (WA0020: pill 335x40.3 capsule, sparkle-search, 3 cols, gap 2.2, no play badge, eye+views on every tile, post or reel, 0 included)
   Data: GET /explore, and GET /search?q= while typing (users + posts).
   MOSAIC (Ammar 2026-12-21, his two Explore screenshots): ek size grid
   nahi — kuch tiles bare 2x2, lambi reels 1x2 tall, baqi chhote square,
   ratio ke hisab se. Blocks hamesha poore pack hote hain, koi khali jagah
   nahi: big-right, ek saadi row, tall-left, saadi row, big-left, saadi
   row, tall-right, saadi row, phir wahi cycle. Featured jagah ke liye
   agle 12 items mein se woh media chuna jata hai jis ka asal ratio us
   jagah ke sab se qareeb ho (tall = 9:16 reel/video pehle, big = square/
   wide pehle, video ko halki tarjeeh) — baqi sab server ki tartib mein,
   koi item ghayab ya dobara nahi. Admin search_mosaic off = purani
   uniform 128.5x172 grid. */
CG.mosaicPlan = function (items) {
  var rest = (items || []).slice(), plan = [];
  function ratio(i) {
    if (i.mediaWidth > 0 && i.mediaHeight > 0) return i.mediaWidth / i.mediaHeight;
    return i.kind === 'reel' || i.mediaType === 'video' ? 9 / 16 : 0.8;
  }
  /* featured slot: best ratio fit in the next 12, videos slightly favoured
     (a reel in a tall slot is the whole point of the screenshots) */
  function pick(slotRatio) {
    var best = 0, bestScore = 1e9;
    rest.slice(0, 12).forEach(function (i, n) {
      var s = Math.abs(Math.log(ratio(i) / slotRatio)) + n * 0.012
            - (i.mediaType === 'video' || i.kind === 'reel' ? 0.14 : 0);
      if (s < bestScore) { bestScore = s; best = n; }
    });
    return rest.splice(best, 1)[0];
  }
  function small() { plan.push({item:rest.shift(), cls:'', thumb:'w_360,h_360,c_fill,f_auto,q_auto'}); }
  function row() { for (var n = 0; n < 3 && rest.length; n++) small(); }
  function big() { plan.push({item:pick(1), cls:'t-big', thumb:'w_720,h_720,c_fill,f_auto,q_auto'}); }
  function tall() { plan.push({item:pick(0.5), cls:'t-tall', thumb:'w_360,h_720,c_fill,f_auto,q_auto'}); }
  /* each block lists tiles in DOM order; grid-auto-flow:dense packs them
     into full 3-column rows (checked: no holes, no overlap) */
  var blocks = [
    function () { small(); big(); small(); },                    /* big right */
    function () { tall(); small(); small(); small(); small(); }, /* tall left */
    function () { big(); small(); small(); },                    /* big left */
    function () { small(); small(); tall(); small(); small(); }  /* tall right */
  ], need = [3, 5, 3, 5], b = 0;
  while (rest.length) {
    if (rest.length < need[b % 4]) { while (rest.length) small(); break; }
    blocks[b % 4](); b++;
    if (rest.length >= 3) row();       /* saadi row do featured blocks ke beech */
    else while (rest.length) small();
  }
  return plan;
};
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
    if (!CG.on('search_mosaic'))
      return '<div class="grid">' + items.map(function (i) { return CG.tile(i, tileOpts()); }).join('') + '</div>';
    return '<div class="grid mosaic">' + CG.mosaicPlan(items).map(function (t) {
      var o = tileOpts(); o.cls = t.cls; o.thumb = t.thumb; return CG.tile(t.item, o);
    }).join('') + '</div>';
  }
  function explore() {
    var items = tidy(kinds(CG.D.explore)).slice(0, CG.num('explore_limit', 200));
    body.innerHTML = items.length
      ? gridHTML(items)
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
