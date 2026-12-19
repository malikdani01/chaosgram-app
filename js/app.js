/* Chaosgram — router, bottom nav, global actions.
   Adding a new main page later: create js/pages/<name>.js setting CG.pages.<name>,
   add a <section id="page-<name>"> in index.html, a script tag, and (if it needs
   a tab) an entry in NAV below. Supporting screens go in js/views.js. */
CG.NAV = [
  {name:'home',    on:function () { return CG.icon('homeF', 28); },        off:function () { return CG.icon('home', 28, 1.6); }},
  {name:'reels',   on:function () { return CG.icon('reelsF', 27); },       off:function () { return CG.icon('reels', 27, 1.6); }},
  {name:'inbox',   on:function () { return CG.icon('sendF', 27, 1.6); },   off:function () { return CG.icon('send', 27, 1.6); }},
  {name:'search',  on:function () { return CG.icon('search', 27, 2.4); },  off:function () { return CG.icon('search', 27, 1.7); }},
  {name:'profile', on:function () { return '<img class="ava act" src="' + CG.avatarURL + '" alt="">'; },
                   off:function () { return '<img class="ava" src="' + CG.avatarURL + '" alt=""><span class="dot"></span>'; }}
];

CG.renderNav = function () {
  document.getElementById('nav').innerHTML = CG.NAV.map(function (n) {
    return '<button class="n" data-nav="' + n.name + '" aria-label="' + n.name + '">' +
           (CG.current === n.name ? n.on() : n.off()) + '</button>';
  }).join('');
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
  var name = (location.hash.replace('#/', '') || 'home');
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
CG.paintLike = function (id) {
  var item = CG.findItem(id), on = CG.isLiked(id);
  document.querySelectorAll('[data-act="like"][data-id="' + id + '"]').forEach(function (b) {
    b.classList.toggle('liked', on);
    var size = +b.dataset.size || 28;
    var count = b.querySelector('[data-like-count]');
    b.innerHTML = CG.icon(on ? 'heartF' : 'heart', size, 1.6) + (count ? '<p data-like-count="' + id + '"></p>' : '');
  });
  document.querySelectorAll('[data-like-count="' + id + '"]').forEach(function (c) {
    c.textContent = CG.fmt(CG.likeCount(item)) + (c.dataset.format === 'likes' ? ' likes' : '');
  });
};
/* Optimistic, then the server has the last word; a failure puts it back. */
CG.setLike = function (id, on) {
  var it = CG.findItem(id); if (!it || it.liked === on) { if (it) CG.paintLike(id); return; }
  it.liked = on; it.likes = Math.max(0, it.likes + (on ? 1 : -1)); CG.paintLike(id);
  CG.api('/posts/' + encodeURIComponent(id) + '/like', {method:on ? 'POST' : 'DELETE'})
    .then(function (j) { it.liked = j.liked_by_me; it.likes = j.likes_count; CG.paintLike(id); })
    .catch(function (e) {
      it.liked = !on; it.likes = Math.max(0, it.likes + (on ? -1 : 1)); CG.paintLike(id); CG.apiError(e);
    });
};
CG.toggleSave = function (id) {
  var it = CG.findItem(id); if (!it) return;
  var on = !it.saved;
  it.saved = on; it.saves = Math.max(0, (it.saves || 0) + (on ? 1 : -1)); CG.paintSave(id);
  CG.toast(on ? 'Saved' : 'Removed from saved');
  CG.api('/posts/' + encodeURIComponent(id) + '/save', {method:on ? 'POST' : 'DELETE'})
    .catch(function (e) { it.saved = !on; CG.paintSave(id); CG.apiError(e); });
};
CG.toggleFollow = function (user) {
  var on = !CG.follows[user];
  CG.follows[user] = on;
  function paint() {
    document.querySelectorAll('[data-act="follow"][data-user="' + user + '"]').forEach(function (x) {
      x.classList.toggle('following', !!CG.follows[user]);
      x.textContent = CG.follows[user] ? 'Following' : 'Follow';
    });
  }
  paint();
  return CG.api('/users/' + encodeURIComponent(user) + '/follow', {method:on ? 'POST' : 'DELETE'})
    .catch(function (e) { CG.follows[user] = !on; paint(); CG.apiError(e); });
};
CG.paintSave = function (id) {
  var on = CG.isSaved(id), item = CG.findItem(id);
  document.querySelectorAll('[data-act="save"][data-id="' + id + '"]').forEach(function (b) {
    var size = +b.dataset.size || 27;
    b.innerHTML = CG.icon(on ? 'bookmarkF' : 'bookmark', size, 1.6) +
                  (b.dataset.rail ? '<p>' + CG.fmt(item ? (item.saves || 0) : 0) + '</p>' : '');
  });
};

CG.share = function (title) {
  var data = {title:'Chaosgram', text:title || 'Chaosgram', url:location.href};
  if (navigator.share) { navigator.share(data).catch(function () {}); return; }
  if (navigator.clipboard) navigator.clipboard.writeText(location.href).then(function () { CG.toast('Link copied'); });
  else CG.toast('Link ready to copy: ' + location.href);
};

document.addEventListener('click', function (e) {
  var nav = e.target.closest('[data-nav]');
  if (nav) {
    if (CG.current === nav.dataset.nav) {           // tap active tab = back to top
      var el = document.getElementById('page-' + nav.dataset.nav);
      (el.querySelector('.reel-scroll') || el).scrollTo({top:0, behavior:'smooth'});
    } else location.hash = '#/' + nav.dataset.nav;
    return;
  }
  var b = e.target.closest('[data-act]');
  if (!b) return;
  var act = b.dataset.act, id = b.dataset.id;

  if (act === 'like') CG.setLike(id, !CG.isLiked(id));
  else if (act === 'save' || act === 'save-close') {
    CG.toggleSave(id);
    if (act === 'save-close') CG.closeOverlay();
  }
  else if (act === 'follow') CG.toggleFollow(b.dataset.user);
  else if (act === 'user') CG.openUser(b.dataset.user);
  else if (act === 'message-user') CG.startChat(b.dataset.user);
  else if (act === 'create-story') CG.openCreate('story');
  else if (act === 'logout') CG.logout();
  else if (act === 'refresh') { CG.closeOverlay(); CG.reload().then(function () { CG.toast('Up to date'); }).catch(CG.apiError); }
  else if (act === 'create') CG.openCreate();
  else if (act === 'close') CG.closeOverlay();
  else if (act === 'comments') CG.openComments(id);
  else if (act === 'menu') CG.openMenu(id);
  else if (act === 'detail') CG.openDetail(id);
  else if (act === 'chat') CG.openChat(id);
  else if (act === 'story') CG.openStory(b.dataset.user, b.dataset.img);
  else if (act === 'notifications') CG.openNotifications();
  else if (act === 'edit') CG.openEdit();
  else if (act === 'share') { var p = CG.findItem(id); CG.share(p ? '@' + p.user + ' on Chaosgram' : 'Chaosgram'); }
  else if (act === 'share-profile') CG.share('@' + CG.ME + ' on Chaosgram');
  else if (act === 'repost') CG.toast('Reposts are coming in a later update');
  else if (act === 'filter') CG.toast('Showing ' + CG.inboxTab.toLowerCase() + ' chats');
  else if (act === 'compose') CG.openCompose();
  else if (act === 'install') { CG.closeOverlay(); if (CG.installApp) CG.installApp(); }
  else if (act === 'banner') CG.toast('Banners are coming in a later update');
  else if (act === 'saved') CG.openSaved();
  else if (act === 'profile-menu') {
    CG.sheet((CG.canInstall && CG.canInstall()
               ? '<button class="menu-row" data-act="install">' + CG.icon('plus', 23, 1.7) + ' Install app</button>' : '') +
             '<button class="menu-row" data-act="edit">' + CG.icon('compose', 23, 1.7) + ' Edit profile</button>' +
             '<button class="menu-row" data-act="saved">' + CG.icon('bookmark', 23, 1.7) + ' Saved</button>' +
             '<button class="menu-row" data-act="create">' + CG.icon('plus', 23, 1.7) + ' Create</button>' +
             '<button class="menu-row" data-act="refresh">' + CG.icon('repost', 23, 1.7) + ' Refresh</button>' +
             '<button class="menu-row danger" data-act="logout">' + CG.icon('back', 23, 1.7) + ' Log out</button>' +
             '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  }
});

/* double tap / double click to like, with heart pop */
document.addEventListener('dblclick', function (e) {
  var m = e.target.closest('[data-dbl]');
  if (!m || e.target.closest('button')) return;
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
