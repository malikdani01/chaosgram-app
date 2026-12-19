/* MAIN PAGE 1 — Home (measured: header 52, story rings Ø93, post header overlays media)
   Data: GET /feed + GET /stories. UI values are exactly as measured. */
CG.pages.home = function (el) {
  var seen = {}, storyUsers = [];
  CG.D.stories.forEach(function (s) {          // one ring per person, newest story
    if (s.user === CG.ME || seen[s.user]) return;
    seen[s.user] = 1; storyUsers.push(s);
  });
  var stories = '<button class="story me" data-act="create-story"><div class="plain"><img src="' + CG.avatarURL + '" alt="">' +
      '<span class="plusbadge">+</span></div><p>Your story</p></button>' +
    storyUsers.map(function (s) {
      return '<button class="story" data-act="story" data-user="' + CG.esc(s.user) + '" data-img="' + CG.esc(s.img) + '">' +
        '<div class="ring"><img src="' + CG.avatarOf(s.user) + '" alt=""></div><p>' + CG.esc(s.user) + '</p></button>';
    }).join('');

  var feed = CG.D.feed.length
    ? CG.D.feed.map(CG.postCard).join('') +
      '<div class="empty" style="padding:26px 32px 44px"><b>You are all caught up</b>Tap + to add your own photo or reel.</div>'
    : '<div class="empty"><b>Your feed is empty</b>Follow someone, or share your first photo — ' +
      'posts from people you follow will show up here.' +
      '<div class="empty-btns"><button class="primary" data-nav="search">Find people</button>' +
      '<button class="ghost" data-act="create">Share a photo</button></div></div>';

  el.innerHTML =
    '<div class="h-head">' +
      '<button class="l icon-btn" data-act="create" aria-label="Create">' + CG.icon('plus', 29, 1.55) + '</button>' +
      '<div class="logo"><span class="word">Chaosgram</span>' + CG.icon('chev', 14, 2.6) + '</div>' +
      '<button class="r icon-btn" data-act="notifications" aria-label="Notifications">' + CG.icon('heart', 28, 1.55) +
      (CG.D.unread ? '<span class="nav-badge">' + (CG.D.unread > 9 ? '9+' : CG.D.unread) + '</span>' : '') + '</button></div>' +
    '<div class="stories">' + stories + '</div>' +
    '<div id="feed">' + feed + '</div>';
  CG.observeVideos(el, 0.5);
};
