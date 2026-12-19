/* MAIN PAGE 1 — Home (measured: header 52, story rings Ø93, post header overlays media) */
CG.pages.home = function (el) {
  var stories = '<button class="story me" data-act="create"><div class="plain"><img src="' + CG.avatarURL + '" alt="">' +
      '<span class="plusbadge">+</span></div><p>Your story</p></button>' +
    CG.STORIES.map(function (s) {
      return '<button class="story" data-act="story" data-user="' + s.user + '" data-img="' + s.img + '">' +
        '<div class="ring"><img src="' + CG.avatarOf(s.user) + '" alt=""></div><p>' + CG.esc(s.user) + '</p></button>';
    }).join('');

  var mine = CG.uploads.filter(function (u) { return u.kind === 'post'; });
  el.innerHTML =
    '<div class="h-head">' +
      '<button class="l icon-btn" data-act="create" aria-label="Create">' + CG.icon('plus', 29, 1.55) + '</button>' +
      '<div class="logo"><span class="word">Chaosgram</span>' + CG.icon('chev', 14, 2.6) + '</div>' +
      '<button class="r icon-btn" data-act="notifications" aria-label="Notifications">' + CG.icon('heart', 28, 1.55) + '</button></div>' +
    '<div class="stories">' + stories + '</div>' +
    '<div id="feed">' + mine.concat(CG.SEED_POSTS).map(CG.postCard).join('') + '</div>' +
    '<div class="empty" style="padding:26px 32px 44px"><b>You are all caught up</b>Tap + to add your own photo or reel.</div>';
  CG.observeVideos(el, 0.5);
};
