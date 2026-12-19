/* MAIN PAGE 4 — Search (measured: capsule pill, 3 cols, gap 2.2, tiles 128.5x172)
   Data: GET /explore, and GET /search?q= while typing (users + posts). */
CG.pages.search = function (el) {
  el.innerHTML =
    '<div class="s-head"><div class="pill">' + CG.icon('search', 19, 1.8) +
      '<input id="search-q" placeholder="Search with AI" autocomplete="off" autocapitalize="none"></div>' +
      '<button class="icon-btn" data-act="saved" aria-label="Saved">' + CG.icon('bookmark', 26, 1.55) + '</button></div>' +
    '<div id="search-body"></div>';

  var body = el.querySelector('#search-body'), input = el.querySelector('#search-q');
  function explore() {
    body.innerHTML = CG.D.explore.length
      ? '<div class="grid">' + CG.D.explore.map(function (i) { return CG.tile(i); }).join('') + '</div>'
      : '<div class="empty"><b>Nothing here yet</b>When people share photos and reels, they will show up here.' +
        '<div class="empty-btns"><button class="primary" data-act="create">Share the first one</button></div></div>';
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
        var posts = CG.mapItems(j.posts);
        if (!users.length && !posts.length) {
          body.innerHTML = CG.empty('No results', 'Nothing matches “' + q + '” yet. Try a username or a word from a caption.');
          return;
        }
        body.innerHTML =
          (users.length ? '<div class="user-list">' + users.map(function (u) { return CG.userRow(u); }).join('') + '</div>' : '') +
          (posts.length ? '<div class="grid">' + posts.map(function (i) { return CG.tile(i); }).join('') + '</div>' : '');
      }).catch(function (e) {
        if (mine !== seq) return;
        body.innerHTML = CG.empty('Search failed', e.message || 'Try again in a moment.');
      });
    }, 280);
  });
  explore();
};
