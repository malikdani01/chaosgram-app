/* Chaosgram — router, bottom nav, global actions.
   Adding a new main page later: create js/pages/<name>.js setting CG.pages.<name>,
   add a <section id="page-<name>"> in index.html, a script tag, and (if it needs
   a tab) an entry in NAV below. Supporting screens go in js/views.js. */
CG.NAV = [
  {name:'home',    on:function () { return CG.icon('homeF', 27); },        off:function () { return CG.icon('home', 27, 1.7); }},
  {name:'reels',   on:function () { return CG.icon('reelsF', 26); },       off:function () { return CG.icon('reels', 26, 1.7); }},
  {name:'inbox',   on:function () { return CG.icon('sendF', 27, 1.7); },   off:function () { return CG.icon('send', 27, 1.7); }},
  {name:'search',  on:function () { return CG.icon('search', 26, 2.4); },  off:function () { return CG.icon('search', 26, 1.7); }},
  {name:'profile', on:function () { return '<img class="ava act" src="' + CG.avatarURL + '" alt="">'; },
                   off:function () { return '<img class="ava" src="' + CG.avatarURL + '" alt=""><span class="dot"></span>'; }}
];

CG.renderNav = function () {
  var unread = (CG.D.conversations || []).reduce(function (a, c) { return a + (c.unread_count || 0); }, 0);
  var nav = document.getElementById('nav');
  nav.classList.toggle('dark', CG.current === 'reels');   /* Reels dark, rest light */
  nav.innerHTML = CG.NAV.filter(function (n) {
    return (n.name !== 'reels' || CG.feat('reels')) && (n.name !== 'inbox' || CG.feat('messages')) &&
           (n.name !== 'search' || CG.on('feature_search'));
  }).map(function (n) {
    return '<button class="n" data-nav="' + n.name + '" aria-label="' + n.name + '">' +
           (CG.current === n.name ? n.on() : n.off()) +
           (n.name === 'inbox' && unread && CG.on('nav_show_inbox_badge') ? '<span class="nav-badge">' + (unread > 9 ? '9+' : unread) + '</span>' : '') +
           '</button>';
  }).join('');
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', CG.current === 'reels' ? '#000000' : '#ffffff');
};

CG.renderAll = function (keepScroll) {
  var pos = {};
  CG.NAV.forEach(function (n) {
    var el = document.getElementById('page-' + n.name);
    if (keepScroll) {
      var inner = el.querySelector('.reel-scroll');
      pos[n.name] = inner ? inner.scrollTop : el.scrollTop;
    }
    CG.pages[n.name](el);
    if (keepScroll) {
      var inner2 = el.querySelector('.reel-scroll');
      if (inner2) inner2.scrollTop = pos[n.name] || 0; else el.scrollTop = pos[n.name] || 0;
    }
  });
  CG.renderNav();
};

CG.route = function () {
  var name = (location.hash.replace('#/', '') || 'home').split('?')[0];
  if (name === 'admin' || name === 'admin-setup') { CG.openAdminRoute(name); return; }
  if (CG.hideAdmin) CG.hideAdmin();
  if ((name === 'reels' && !CG.feat('reels')) || (name === 'inbox' && !CG.feat('messages')) ||
      (name === 'search' && !CG.on('feature_search'))) name = 'home';
  if (!CG.pages[name]) name = 'home';
  CG.current = name;
  CG.NAV.forEach(function (n) {
    document.getElementById('page-' + n.name).classList.toggle('on', n.name === name);
  });
  /* pause videos on hidden pages */
  document.querySelectorAll('.page:not(.on) video').forEach(function (v) { v.pause(); });
  CG.renderNav();
};

/* ---- like / save / follow: update the DOM in place so scroll never jumps ---- */
/* swap only the glyph, so the count beside/under it survives */
CG._swapIcon = function (b, name, size, width) {
  var ic = b.querySelector('.ic');
  if (ic) ic.outerHTML = CG.icon(name, size, width); else b.innerHTML = CG.icon(name, size, width);
};
CG.paintCounts = function (id) {
  var it = CG.findItem(id); if (!it) return;
  [['like', it.likes], ['comment', it.comments], ['repost', it.reposts], ['share', it.shares]].forEach(function (k) {
    document.querySelectorAll('[data-' + k[0] + '-count="' + id + '"]').forEach(function (c) {
      c.textContent = CG.countText(k[1]); /* 0 = no number, Home and Reels alike */
    });
  });
  /* "View all X comments" under the caption is a count too — without this
     it kept the old number after posting a comment */
  document.querySelectorAll('.post-meta .dim[data-id="' + id + '"]').forEach(function (c) {
    c.textContent = CG.commentsDim(it.comments, !!(c.closest && c.closest('#page-home')));
  });
};
CG.paintLike = function (id) {
  var on = CG.isLiked(id);
  document.querySelectorAll('[data-act="like"][data-id="' + id + '"]').forEach(function (b) {
    b.classList.toggle('liked', on);
    CG._swapIcon(b, on ? 'heartF' : 'heart', +b.dataset.size || 27, +b.dataset.stroke || 1.7);
  });
  CG.paintCounts(id);
};
CG.paintRepost = function (id) {
  var it = CG.findItem(id), on = !!(it && it.reposted);
  document.querySelectorAll('[data-act="repost"][data-id="' + id + '"]').forEach(function (b) {
    b.classList.toggle('reposted', on);
    CG._swapIcon(b, 'repost', +b.dataset.size || 26, on ? 2.2 : (+b.dataset.stroke || 1.7));
  });
  CG.paintCounts(id);
};
/* Repost: optimistic, server has the last word, failure puts it back.
   Active = deep green + heavier stroke (bright green on the dark Reels rail). */
CG.toggleRepost = function (id) {
  if (!CG.on('feature_reposts')) return;
  var it = CG.findItem(id); if (!it) return;
  var on = !it.reposted;
  it.reposted = on; it.reposts = Math.max(0, (it.reposts || 0) + (on ? 1 : -1)); it._localAt = Date.now(); CG.paintRepost(id);
  CG._reposts = null;                     /* profile reposts tab refetches */
  CG.api('/posts/' + encodeURIComponent(id) + '/repost', {method:on ? 'POST' : 'DELETE'})
    .then(function (j) {
      if (j.reposted_by_me !== undefined) it.reposted = !!j.reposted_by_me;
      if (j.reposts_count !== undefined) it.reposts = j.reposts_count;
      CG.paintRepost(id);
    })
    .catch(function (e) {
      it.reposted = !on; it.reposts = Math.max(0, (it.reposts || 0) + (on ? -1 : 1));
      CG.paintRepost(id); CG.apiError(e);
    });
};
/* Optimistic, then the server has the last word; a failure puts it back. */
CG.setLike = function (id, on) {
  if (!CG.on('feature_likes')) return;
  var it = CG.findItem(id); if (!it || it.liked === on) { if (it) CG.paintLike(id); return; }
  it.liked = on; it.likes = Math.max(0, it.likes + (on ? 1 : -1)); it._localAt = Date.now(); CG.paintLike(id);
  CG.api('/posts/' + encodeURIComponent(id) + '/like', {method:on ? 'POST' : 'DELETE', body:on && CG._videoProgressOf ? {video_progress:CG._videoProgressOf(id)} : undefined})
    .then(function (j) { it.liked = j.liked_by_me; it.likes = j.likes_count; CG.paintLike(id); })
    .catch(function (e) {
      it.liked = !on; it.likes = Math.max(0, it.likes + (on ? -1 : 1)); CG.paintLike(id); CG.apiError(e);
    });
};
CG.toggleSave = function (id) {
  if (!CG.on('feature_saves')) return;
  var it = CG.findItem(id); if (!it) return;
  var on = !it.saved;
  it.saved = on; it.saves = Math.max(0, (it.saves || 0) + (on ? 1 : -1)); it._localAt = Date.now(); CG.paintSave(id);
  CG.toast(on ? 'Saved' : 'Removed from saved');
  CG.api('/posts/' + encodeURIComponent(id) + '/save', {method:on ? 'POST' : 'DELETE'})
    .catch(function (e) { it.saved = !on; CG.paintSave(id); CG.apiError(e); });
};
CG.toggleFollow = function (user) {
  var on = !CG.follows[user];
  /* feature_follows off: naya follow nahi (server bhi rokta hai), lekin
     unfollow hamesha chalta hai. Promise hi wapis - callers .then karte hain */
  if (on && !CG.on('feature_follows')) { CG.toast('Following is off right now'); return Promise.resolve(); }
  CG.follows[user] = on;
  (CG._followLocalAt = CG._followLocalAt || {})[user] = Date.now();
  function paint() {
    document.querySelectorAll('[data-act="follow"][data-user="' + user + '"]').forEach(function (x) {
      x.classList.toggle('following', !!CG.follows[user]);
      x.textContent = CG.follows[user] ? 'Following' : 'Follow';
    });
  }
  paint();
  var _lv = CG._lastViewed;
  return CG.api('/users/' + encodeURIComponent(user) + '/follow', {method:on ? 'POST' : 'DELETE',
    body:on ? {post_id:(_lv && _lv.user === user && Date.now() - _lv.at < 600000) ? _lv.id : null} : undefined})
    .catch(function (e) { CG.follows[user] = !on; paint(); CG.apiError(e); });
};
CG.paintSave = function (id) {
  var on = CG.isSaved(id), item = CG.findItem(id);
  document.querySelectorAll('[data-act="save"][data-id="' + id + '"]').forEach(function (b) {
    var size = +b.dataset.size || 27;
    CG._swapIcon(b, b.dataset.bm === 'r' ? (on ? 'bookmarkRF' : 'bookmarkR') : b.dataset.bm === 'p' ? (on ? 'bookmarkPF' : 'bookmarkP') : (on ? 'bookmarkF' : 'bookmark'), size, 1.7);
    var p = b.querySelector('p');   /* only the Reels rail has one */
    if (p) p.textContent = CG.on('reels_show_counts') ? CG.countText(item ? (item.saves || 0) : 0) : '';
  });
};

CG.share = function (title) {
  var data = {title:CG.appName(), text:title || CG.appName(), url:location.href};
  if (navigator.share) { navigator.share(data).catch(function () {}); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(location.href)
    .then(function () { CG.toast('Link copied'); })
    .catch(function () { CG.toast('Link ready to copy: ' + location.href); });
  else CG.toast('Link ready to copy: ' + location.href);
};

document.addEventListener('click', function (e) {
  var nav = e.target.closest('[data-nav]');
  if (nav) {
    if (CG.current === nav.dataset.nav) {           // tap active tab = back to top
      var el = document.getElementById('page-' + nav.dataset.nav);
      (el.querySelector('.reel-scroll') || el).scrollTo({top:0, behavior:'smooth'});
    } else if (CG.go) CG.go('#/' + nav.dataset.nav);
    /* CG.go, not location.hash: after closing an overlay (comments, menu,
       notifications) a stale history entry is current, and a bare hash
       change fires popstate first — the overlay handler read that as Back
       and bounced straight back, so the first nav tap did nothing. */
    else location.hash = '#/' + nav.dataset.nav;
    return;
  }
  var b = e.target.closest('[data-act]');
  if (!b) return;
  var act = b.dataset.act, id = b.dataset.id;

  if (act === 'like') CG.setLike(id, !CG.isLiked(id));
  else if (act === 'save' || act === 'save-close') {
    CG.toggleSave(id);
    if (act === 'save-close') { var sl = b.closest('.sheet-layer'); if (sl) sl.remove(); else CG.closeOverlay(); }
  }
  else if (act === 'follow') CG.toggleFollow(b.dataset.user);
  else if (act === 'home-menu') {
    /* logo chevron (WA0022): honest options only — they filter the real feed
       that is already loaded, nothing is added or faked */
    var row = function (f, icon, label) {
      return '<button class="menu-row" data-act="home-filter" data-f="' + f + '">' +
        CG.icon(icon, 23, 1.7) + ' <span style="flex:1">' + label + '</span>' +
        (CG.homeFilter === f ? CG.icon('check', 20, 2.2) : '') + '</button>';
    };
    CG.sheet('<h2>Your feed</h2>' +
             row('all', 'home', 'All posts') +
             row('photos', 'image', 'Photos only') +
             row('videos', 'reels', 'Videos only') +
             '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  }
  else if (act === 'home-filter') {
    CG.homeFilter = b.dataset.f || 'all';
    CG.closeOverlay();
    var hp = document.getElementById('page-home');
    if (hp) { CG.pages.home(hp); hp.scrollTop = 0; }
  }
  else if (act === 'user') CG.openUser(b.dataset.user);
  else if (act === 'message-user') CG.startChat(b.dataset.user);
  else if (act === 'create-story') CG.openCreate('story');
  else if (act === 'logout') CG.logout();
  else if (act === 'refresh') { CG.closeOverlay(); CG.reload().then(function () { CG.toast('Up to date'); }).catch(CG.apiError); }
  else if (act === 'create') CG.openCreate();
  else if (act === 'close') {
    var layer = b.closest('.sheet-layer');
    if (layer) layer.remove(); else CG.closeOverlay();
  }
  else if (act === 'posts') CG.openPosts(CG._postLists[b.dataset.list] || [CG.findItem(id)].filter(Boolean), id);
  else if (act === 'posts-back') {
    var pl = b.closest('.posts-layer');
    if (pl) pl.remove(); else CG.closeOverlay();
  }
  else if (act === 'insights') CG.openInsights(id);
  else if (act === 'boost') CG.openBoost(id);
  else if (act === 'dashboard') CG.openDashboard();
  else if (act === 'highlight-new') CG.createHighlight();
  else if (act === 'highlight') CG.openHighlight(b.dataset.user, +b.dataset.idx);
  else if (act === 'comments') CG.openComments(id);
  else if (act === 'menu') CG.openMenu(id);
  else if (act === 'detail') CG.openDetail(id);
  else if (act === 'open-reel') CG.openReel(id);
  else if (act === 'chat') CG.openChat(id);
  else if (act === 'story') CG.openStory(b.dataset.user, b.dataset.img, b.dataset.id);
  else if (act === 'notifications') CG.openNotifications();
  else if (act === 'edit') CG.openEdit();
  else if (act === 'share') {
    if (!CG.on('feature_shares')) return;
    var p = CG.findItem(id);
    CG.share(p ? '@' + p.user + ' on Chaosgram' : 'Chaosgram');
    if (p) CG.api('/posts/' + encodeURIComponent(id) + '/share', {method:'POST'})
      .then(function (j) { if (j.shares_count !== undefined) p.shares = j.shares_count; else p.shares = (p.shares || 0) + 1; CG.paintCounts(id); })
      .catch(function () {});            /* older API without /share: sharing still works */
  }
  else if (act === 'share-profile') CG.share('@' + CG.ME + ' on Chaosgram');
  else if (act === 'repost') CG.toggleRepost(id);
  else if (act === 'filter') CG.toast('Showing ' + CG.inboxTab.toLowerCase() + ' chats');
  else if (act === 'compose') CG.openCompose();
  else if (act === 'install') { CG.closeOverlay(); if (CG.installApp) CG.installApp(); }
  else if (act === 'followers' || act === 'following') CG.openFollowList(b.dataset.user, act);
  else if (act === 'profile-at') {
    CG.sheet('<h2>@' + CG.esc(CG.ME) + '</h2>' +
             '<p style="color:#737373;font-size:13.5px;line-height:1.5;margin:-6px 0 14px">Your Chaosgram username. Anyone can find you by searching it.</p>' +
             (CG.on('profile_show_share_button') ? '<button class="menu-row" data-act="share-profile">' + CG.icon('share', 23, 1.7) + ' Share profile</button>' : '') +
             '<button class="menu-row" data-act="edit">' + CG.icon('compose', 23, 1.7) + ' Edit profile</button>' +
             '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  }
  else if (act === 'profile-account') {
    CG.sheet('<h2>@' + CG.esc(CG.ME) + '</h2>' +
             '<button class="menu-row" data-act="edit">' + CG.icon('compose', 23, 1.7) + ' Edit profile</button>' +
             (CG.on('feature_saves') ? '<button class="menu-row" data-act="saved">' + CG.icon('bookmark', 23, 1.7) + ' Saved</button>' : '') +
             '<button class="menu-row danger" data-act="logout">' + CG.icon('back', 23, 1.7) + ' Log out</button>' +
             '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  }
  else if (act === 'profile-note') {
    if (!CG.on('feature_notes')) return;
    var _n = ''; try { _n = localStorage.getItem('cg-note') || ''; } catch (e) {}
    CG.sheet('<h2>Your note</h2><div class="field"><label>Note</label>' +
      '<input id="note-input" maxlength="60" placeholder="Start your first note..." value="' + CG.esc(_n) + '"></div>' +
      '<button class="primary" id="note-save" style="width:100%">Share note</button>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Cancel</button>');
    document.getElementById('note-save').onclick = function () {
      var v = document.getElementById('note-input').value.trim();
      try { if (v) localStorage.setItem('cg-note', v); else localStorage.removeItem('cg-note'); } catch (e) {}
      CG.closeOverlay();
      var pg = document.getElementById('page-profile'); if (pg) CG.pages.profile(pg);
      CG.toast(v ? 'Note shared' : 'Note cleared');
    };
  }
  else if (act === 'banner') CG.toast('Banners are coming in a later update');
  else if (act === 'announce-dismiss') {
    try { localStorage.setItem('cg-banner-seen', (CG.brand.announcement_banner || '').trim()); } catch (e) {}
    var bn = b.closest('.brand-banner'); if (bn) bn.remove();
  }
  else if (act === 'admin-panel') { CG.closeOverlay(); try { history.replaceState(null, '', '#/admin'); } catch (e) {} CG.route(); }
  else if (act === 'legal') CG.openBrandText(b.dataset.k);
  else if (act === 'support') location.href = 'mailto:' + CG.brand.support_email;
  else if (act === 'saved') CG.openSaved();
  else if (act === 'profile-menu') {
    CG.sheet((CG.canInstall && CG.canInstall()
               ? '<button class="menu-row" data-act="install">' + CG.icon('plus', 23, 1.7) + ' Install app</button>' : '') +
             '<button class="menu-row" data-act="edit">' + CG.icon('compose', 23, 1.7) + ' Edit profile</button>' +
             (CG.on('feature_saves') ? '<button class="menu-row" data-act="saved">' + CG.icon('bookmark', 23, 1.7) + ' Saved</button>' : '') +
             (CG.on('feature_create_posts') ? '<button class="menu-row" data-act="create">' + CG.icon('plus', 23, 1.7) + ' Create</button>' : '') +
             (CG.feat('highlights') ? '<button class="menu-row" data-act="highlight-new">' + CG.icon('person', 23, 1.7) + ' New highlight</button>' : '') +
             (CG.user && CG.user.is_admin ? '<button class="menu-row" data-act="admin-panel">' + CG.icon('admShield', 23, 1.7) + ' Admin panel</button>' : '') +
             (CG.brand.terms_text ? '<button class="menu-row" data-act="legal" data-k="terms_text">' + CG.icon('info', 23, 1.7) + ' Terms</button>' : '') +
             (CG.brand.privacy_text ? '<button class="menu-row" data-act="legal" data-k="privacy_text">' + CG.icon('admLock', 23, 1.7) + ' Privacy</button>' : '') +
             (CG.brand.support_email ? '<button class="menu-row" data-act="support">' + CG.icon('send', 23, 1.7) + ' Support</button>' : '') +
             '<button class="menu-row" data-act="refresh">' + CG.icon('repost', 23, 1.7) + ' Refresh</button>' +
             '<button class="menu-row danger" data-act="logout">' + CG.icon('back', 23, 1.7) + ' Log out</button>' +
             '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  }
});

/* double tap / double click to like, with heart pop */
document.addEventListener('dblclick', function (e) {
  var m = e.target.closest('[data-dbl]');
  if (!m || e.target.closest('button') || !CG.on('feature_likes') || !CG.on('double_tap_like')) return;
  var id = m.dataset.dbl;
  CG.setLike(id, true);
  var h = document.createElement('div');
  h.className = 'big-heart'; h.innerHTML = CG.icon('heartF', 96);
  m.appendChild(h);
  setTimeout(function () { h.remove(); }, 760);
});

window.addEventListener('hashchange', CG.route);

/* boot: session? load the real data. No session? Chaosgram login. */
CG.start();
