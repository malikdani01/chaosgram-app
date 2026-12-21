/* MAIN PAGE 1 — Home (light; WA0022 layout re-measured 2026-12-20 at 390 CSS:
   header glyphs cy27, logo centred + small chevron, story rings O93 pitch 103,
   own O78.5, post header 50 with O35 ring / Follow pill 70x29 / 2-line
   menu. Dark reference translated to Ammar's confirmed light theme.
   v54 (Ammar): post header har post par - photo aur video dono - media ke
   upar clean overlay hai; Home par alag white row khatam.)
   Data: GET /feed + GET /stories. The backend feed is followed + own posts
   (all-posts fallback only when that is empty), so the Follow pill appears
   exactly when an author is not followed — nothing is inserted into the feed. */
CG.homeFilter = CG.homeFilter || 'all';   /* all | photos | videos (logo chevron) */
CG.pages.home = function (el) {
  var seen = {}, storyUsers = [];
  CG.D.stories.forEach(function (s) {          // one ring per person, newest story
    if (s.user === CG.ME || seen[s.user]) return;
    seen[s.user] = 1; storyUsers.push(s);
  });
  var stories = (CG.on('stories_show_your_story')
      ? '<button class="story me" data-act="create-story"><div class="plain"><img src="' + CG.avatarURL + '" alt="">' +
          '<span class="plusbadge">+</span></div><p>Your story</p></button>' : '') +
    storyUsers.map(function (s) {
      return '<button class="story" data-act="story" data-user="' + CG.esc(s.user) + '" data-id="' + CG.esc(s.id || '') + '" data-img="' + CG.esc(s.img) + '">' +
        /* stories_show_ring off = saadi photo, rang wala ring nahi (size wahi) */
        '<div class="ring' + (CG.on('stories_show_ring') ? '' : ' ring-off') + '"><img src="' + CG.avatarOf(s.user) + '" alt=""></div><p>' + CG.esc(s.user) + '</p></button>';
    }).join('');

  /* chevron filter works over the real feed only (what is actually there).
     Filter band ho to purana chuna hua filter bhi saaf - warna feed adhoori
     reh jayegi aur wapis lane ka koi button bhi nahi hoga. */
  if (!CG.on('home_show_filter')) CG.homeFilter = 'all';
  /* admin: Home mein videos / photos ayein ya nahi (default dono) */
  var allowed = CG.D.feed.filter(function (p) {
    return p.mediaType === 'video' ? CG.on('home_include_videos') : CG.on('home_include_photos');
  });
  var posts = allowed.filter(function (p) {
    return CG.homeFilter === 'all' ||
      (CG.homeFilter === 'videos') === (p.mediaType === 'video');
  });
  var feed = posts.length
    ? posts.map(CG.postCard).join('') +
      '<div class="empty" style="padding:26px 32px 44px"><b>You are all caught up</b>' +
      (CG.on('feature_create_posts') ? 'Tap + to add your own photo or reel.' : 'New posts will show up here.') + '</div>'
    : allowed.length
      ? '<div class="empty"><b>No ' + CG.homeFilter + ' in your feed yet</b>Tap the Chaosgram logo and choose All posts to see everything.</div>'
      : CG.D.feed.length
        /* feed mein posts hain, lekin admin ne wo kisam Home se band ki hai */
        ? '<div class="empty"><b>Nothing to show right now</b>New posts will show up here.</div>'
      : '<div class="empty"><b>Your feed is empty</b>' +
        CG.esc(CG.txt('home_empty_text',
          'Follow someone, or share your first photo — posts from people you follow will show up here.')) +
        '<div class="empty-btns">' +
        (CG.on('feature_search') ? '<button class="primary" data-nav="search">Find people</button>' : '') +
        (CG.on('feature_create_posts') ? '<button class="ghost" data-act="create">Share a photo</button>' : '') +
        '</div></div>';

  el.innerHTML =
    '<div class="h-head">' +
      '<button class="l icon-btn" data-act="create" aria-label="Create"' +
        (CG.on('feature_create_posts') && CG.on('home_show_create_button') ? '' : ' style="visibility:hidden"') + '>' + CG.icon('plus', 28, 1.6) + '</button>' +
      /* filter off: na chevron, na logo tap par chhupi hui sheet */
      (CG.on('home_show_filter')
        ? '<button class="logo" data-act="home-menu" aria-label="Feed options">' + CG.homeLogoHTML() + '' +
            '<span class="logo-chev">' + CG.icon('chevP', 16, 2.2) + '</span></button>'
        : '<span class="logo">' + CG.homeLogoHTML() + '</span>') +
      (CG.on('feature_notifications') && CG.on('home_show_notifications_heart')
        ? '<button class="r icon-btn" data-act="notifications" aria-label="Notifications">' + CG.icon('heart', 27, 1.6) +
            (CG.on('notifications_show_badge') && CG.D.unread
              ? '<span class="nav-badge">' + (CG.D.unread > 9 ? '9+' : CG.D.unread) + '</span>' : '') + '</button>' : '') + '</div>' +
    CG.bannerHTML() +
    (CG.feat('stories') && CG.on('home_show_stories') && stories ? '<div class="stories">' + stories + '</div>' : '') +
    '<div id="feed">' + feed + '</div>';
  /* Videos (v53): default bilkul pehle jaisa - muted autoplay. Muted off =
     awaaz ke sath (browser pehli awaaz roke to observeVideos mute chala
     deta hai, tap se awaaz). Autoplay off = kuch khud nahi chalta, poster
     frame dikhta hai, tap par wahi video chalti / rukti hai aur scroll
     karne par band ho jati hai - awaaz screen se bahar nahi bajti. */
  var vids = el.querySelectorAll('#feed video');
  if (!CG.on('home_videos_muted')) vids.forEach(function (v) { v.muted = false; });
  if (CG.on('home_autoplay_videos')) CG.observeVideos(el, 0.5);
  else if (window.IntersectionObserver) {
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) e.target.pause(); });
    }, {threshold: 0.5});
    vids.forEach(function (v) { pio.observe(v); });
  }
  if (!CG.on('home_autoplay_videos') || !CG.on('home_videos_muted')) {
    el.querySelector('#feed').addEventListener('click', function (e) {
      var v = e.target;
      if (!v || v.tagName !== 'VIDEO') return;
      if (!CG.on('home_autoplay_videos')) {
        if (v.paused) { var pr = v.play(); if (pr) pr.catch(function () {}); }
        else v.pause();
      } else { v.muted = !v.muted; CG.toast(v.muted ? 'Muted' : 'Sound on'); }
    });
  }
};
