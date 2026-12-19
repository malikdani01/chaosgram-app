/* MAIN PAGE 5 — Profile (measured: avatar Ø68, stats, buttons 30 h, tabs, grid 172) */
CG.pages.profile = function (el) {
  var postsCount = CG.PROFILE_SEED.length + CG.uploads.length;
  var tabs = [['posts','grid'], ['reels','reels'], ['reposts','repost'], ['tagged','tagged']];

  el.innerHTML =
    '<div class="p-head"><button class="icon-btn" data-act="create" aria-label="Create" style="margin-left:-4px">' + CG.icon('plus', 29, 1.55) + '</button>' +
      '<div class="hname">' + CG.ME + ' ' + CG.icon('chev', 14, 2.6) + '<span class="reddot"></span></div>' +
      '<span style="position:absolute;right:58px">' + CG.icon('at', 27, 1.55) + '</span>' +
      '<button class="icon-btn" style="position:absolute;right:11px" data-act="profile-menu" aria-label="Menu">' + CG.icon('menu', 27, 1.55) + '</button></div>' +
    '<div class="p-top"><div class="p-ava"><div class="bubble">Ask friends anything…</div>' +
      '<img src="' + CG.avatarURL + '" alt=""><span class="plusbadge">+</span></div>' +
      '<div class="p-info"><div class="p-name">' + CG.esc(CG.S.profile.name) + ' <span class="dash"></span></div>' +
      '<div class="stats">' +
        '<div class="stat"><b>' + postsCount + '</b><span>posts</span></div>' +
        '<div class="stat"><b>194</b><span>followers</span></div>' +
        '<div class="stat"><b>46</b><span>following</span></div></div></div></div>' +
    '<div class="bio">' + CG.esc(CG.S.profile.bio) + '</div>' +
    '<button class="banner" data-act="banner">+ Add banners</button>' +
    '<div class="p-btns"><button data-act="edit">Edit profile</button><button data-act="share-profile">Share profile</button></div>' +
    '<div class="p-tabs" id="profile-tabs">' + tabs.map(function (t) {
        return '<button class="t' + (CG.profileTab === t[0] ? ' on' : '') + '" data-ptab="' + t[0] + '" aria-label="' + t[0] + '">' +
               CG.icon(t[1], 25, 1.6) + '</button>';
      }).join('') + '</div>' +
    '<div id="profile-body"></div>';

  var body = el.querySelector('#profile-body');
  function paint() {
    var items, opts = {play:true, caption:true};
    if (CG.profileTab === 'posts')      items = CG.uploads.concat(CG.PROFILE_SEED);
    else if (CG.profileTab === 'reels') items = CG.uploads.filter(function (u) { return u.kind === 'reel'; }).concat(CG.PROFILE_SEED);
    else items = [];
    if (items.length) body.innerHTML = '<div class="grid">' + items.map(function (i) { return CG.tile(i, opts); }).join('') + '</div>';
    else if (CG.profileTab === 'tagged')  body.innerHTML = CG.empty('No tagged posts', 'Photos and reels you are tagged in will show up here.');
    else if (CG.profileTab === 'reposts') body.innerHTML = CG.empty('No reposts yet', 'Reels you repost will show up here.');
    else body.innerHTML = CG.empty('Nothing here yet', 'Tap + to add your first photo or reel.');
  }
  el.querySelector('#profile-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ptab]'); if (!b) return;
    CG.profileTab = b.dataset.ptab;
    el.querySelectorAll('#profile-tabs .t').forEach(function (t) { t.classList.toggle('on', t.dataset.ptab === CG.profileTab); });
    paint();
  });
  paint();
};
