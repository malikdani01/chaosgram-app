/* MAIN PAGE 4 — Search (measured: capsule pill, 3 cols, gap 2.2, tiles 128.5x172) */
CG.pages.search = function (el) {
  el.innerHTML =
    '<div class="s-head"><div class="pill">' + CG.icon('search', 19, 1.8) +
      '<input id="search-q" placeholder="Search with AI" autocomplete="off"></div>' +
      '<button class="icon-btn" data-act="saved" aria-label="Saved">' + CG.icon('bookmark', 26, 1.55) + '</button></div>' +
    '<div id="search-body"></div>';

  var body = el.querySelector('#search-body');
  function paint() {
    var q = el.querySelector('#search-q').value.trim().toLowerCase();
    var items = CG.uploads.concat(CG.SEARCH_ITEMS).filter(function (i) {
      return !q || (i.user + ' ' + (i.caption || '')).toLowerCase().indexOf(q) > -1;
    });
    body.innerHTML = items.length
      ? '<div class="grid">' + items.map(function (i) { return CG.tile(i); }).join('') + '</div>'
      : CG.empty('No results', 'Nothing matches “' + q + '” yet. Try a username or a word from a caption.');
  }
  el.querySelector('#search-q').addEventListener('input', paint);
  paint();
};
