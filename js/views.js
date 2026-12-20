/* Chaosgram — supporting views (upload, chat thread, post detail, comments, other profiles,
   edit profile, story viewer, menus). Kept clean and simple on purpose:
   Ammar will send screenshots for these sections later and they will be
   redesigned to match, one by one. The 5 main pages live in js/pages/. */
/* ---- Android back button -------------------------------------------------
   Tabs are hash entries, so Back already walks back through tabs. Overlays
   (chat, post detail, comments, create, edit, story, menus) get ONE extra
   history entry, so Back closes the open screen first instead of leaving
   the app. Replacing one overlay with another (detail -> comments) reuses
   that entry. If he closes with the X instead, the entry goes "stale" and
   the next Back skips straight past it — Back never feels dead. */
CG._ov = {pushed:false, stale:false};
CG._hideOverlay = function () {
  var o = document.getElementById('overlay');
  o.hidden = true; o.innerHTML = '';
  clearTimeout(CG._st);
  if (CG._ovCleanup) { var f = CG._ovCleanup; CG._ovCleanup = null; f(); }  // e.g. stop chat polling
};
CG.openOverlay = function (html) {
  var o = document.getElementById('overlay');
  o.innerHTML = html; o.hidden = false;
  if (!CG._ov.pushed) {
    if (CG._ov.stale) { CG._ov.stale = false; }        // reuse the entry we are still on
    else { try { history.pushState({cgOverlay:1}, ''); } catch (e) {} }
    CG._ov.pushed = true;
  }
  return o;
};
CG.closeOverlay = function () {
  CG._hideOverlay();
  if (CG._ov.pushed) { CG._ov.pushed = false; CG._ov.stale = true; }
};
window.addEventListener('popstate', function (e) {
  var o = document.getElementById('overlay');
  if (!o.hidden) {                       // Back with a screen open: close it, stay in the app
    CG._hideOverlay(); CG._ov.pushed = false; CG._ov.stale = false;
    if (CG.route) CG.route();
    return;
  }
  if (CG._ov.stale || (e.state && e.state.cgOverlay)) {
    CG._ov.stale = false; CG._ov.pushed = false;
    history.back();                      // skip the already-closed overlay entry
  }
});
/* Programmatic navigation after closing an overlay (upload -> profile):
   clear the stale flag first, or the popstate handler would bounce us back. */
CG.go = function (hash) { CG._ov.stale = false; CG._ov.pushed = false; location.hash = hash; CG.route(); };
/* moving to another tab means the stale entry is behind us, not current */
window.addEventListener('hashchange', function () { CG._ov.stale = false; });
CG.sheet = function (inner) {
  return CG.openOverlay('<div class="scrim" data-act="close"></div><div class="sheet"><div class="grab"></div>' + inner + '</div>');
};
CG.fullView = function (title, body, extra) {
  return CG.openOverlay('<div class="full"><div class="bar">' +
    '<button class="icon-btn" data-act="close" aria-label="Back">' + CG.icon('back', 26, 1.8) + '</button>' +
    '<div class="title">' + title + '</div>' + (extra || '') + '</div>' + body + '</div>');
};

/* ---------- create: own photo / video -> real upload ---------- */
CG._createKind = null;
CG.openCreate = function (kind) {
  CG._createKind = kind || null;
  CG.sheet('<h2>' + (kind === 'story' ? 'Your story' : 'Create') + '</h2>' +
    '<button class="drop" id="pick-media">' + CG.icon('image', 40, 1.4) +
    '<b>Add your photo or video</b>Choose from your device, then share it as a post, a reel or a story.</button>');
  document.getElementById('pick-media').onclick = function () { document.getElementById('media-input').click(); };
};

CG.createForm = function (file) {
  var isVideo = file.type.indexOf('video') === 0;
  var kind = CG._createKind || (isVideo ? 'reel' : 'post');
  CG._createKind = null;
  var url = URL.createObjectURL(file);
  CG.sheet('<h2>New ' + (isVideo ? 'video' : 'photo') + '</h2>' +
    '<div class="preview" id="up-preview">' + (isVideo
      ? '<video src="' + url + '" controls playsinline muted></video>'
      : '<img src="' + url + '" alt="">') + '</div>' +
    '<div class="seg" id="kind-seg"><button data-kind="post">Post</button>' +
    '<button data-kind="reel">Reel</button><button data-kind="story">Story</button></div>' +
    '<div class="field" id="cap-field"><label>CAPTION</label><textarea id="cap" rows="2" placeholder="Write a caption…"></textarea></div>' +
    '<p class="auth-note" id="up-note" hidden></p>' +
    '<button class="primary" id="publish" style="width:100%;height:44px">Share</button>');
  var seg = document.getElementById('kind-seg');
  /* Natural ratio: read the file's own size once — the preview shows the
     shape it will really have, and the size rides along on the upload so
     every phone renders it right first time (backend fallback fields). */
  var dims = null;
  var dimsPromise = CG.fileDims(file, url).then(function (d) { dims = d; paintPreview(); return d; });
  function paintPreview() {
    var box = document.getElementById('up-preview');
    if (!box || !dims) return;
    /* post = feed clamps; reel/story may go full 9:16 tall */
    var r = CG.clampRatio(dims[0], dims[1], isVideo ? 'video' : 'image',
                          kind === 'post' ? null : CG.RATIO.videoMin);
    if (r) box.style.setProperty('--r', r.toFixed(6));
  }
  function paint() {
    seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.kind === kind); });
    document.getElementById('cap-field').style.display = kind === 'story' ? 'none' : '';
    paintPreview();
  }
  seg.onclick = function (e) { if (e.target.dataset.kind) { kind = e.target.dataset.kind; paint(); } };
  paint();
  document.getElementById('publish').onclick = function () {
    var btn = this; btn.disabled = true; btn.textContent = 'Uploading…';
    CG.onSlowRequest = function () {
      var n = document.getElementById('up-note');
      if (n) { n.hidden = false; n.textContent = 'Still uploading — big videos and a sleeping free server take a little while. Keep the app open.'; }
    };
    var caption = document.getElementById('cap').value.trim();
    /* wait for the size read (it times out to null, never blocks for long) */
    dimsPromise.then(function () {
    var form = new FormData();
    form.append('media', file);
    if (dims) { form.append('media_width', dims[0]); form.append('media_height', dims[1]); }
    if (kind !== 'story') form.append('caption', caption);
    var path = kind === 'story' ? '/stories' : kind === 'reel' ? '/reels' : '/posts';
    return CG.api(path, {method:'POST', form:form});
    }).then(function () {
      CG.onSlowRequest = null;
      return CG.reload();
    }).then(function () {
      CG.closeOverlay();
      CG.go(kind === 'reel' ? '#/reels' : kind === 'story' ? '#/home' : '#/profile');
      CG.toast(kind === 'reel' ? 'Reel shared' : kind === 'story' ? 'Story shared' : 'Post shared');
    }).catch(function (e) {
      CG.onSlowRequest = null;
      btn.disabled = false; btn.textContent = 'Share';
      CG.toast(e.message || 'Upload failed. Try again.');
    });
  };
};

/* ---------- post detail ---------- */
CG.openDetail = function (id) {
  var p = CG.findItem(id); if (!p) return;
  function render() {
    CG.fullView(CG.esc(p.user),
      '<div class="scroll">' +
        CG.mediaBox(p, 'detail-media', 'data-dbl="' + p.id + '"', p.mediaType === 'video' ? 'controls' : '') +
      CG.postActions(p) + CG.postMeta(p) + '</div>',
      '<button class="icon-btn" data-act="menu" data-id="' + p.id + '">' + CG.icon('lines', 22, 1.8) + '</button>');
    var v = document.querySelector('#overlay video');
    if (v) { var pr = v.play(); if (pr) pr.catch(function () {}); }
  }
  render();
  CG.registerView(id);   /* opening a post counts its view (photo or video) */
  CG.api('/posts/' + encodeURIComponent(id)).then(function (j) {  // fresh counts
    CG.mapItem(j.post);
    if (document.querySelector('#overlay .detail-media')) render();
  }).catch(function () {});
};

/* ---------- another person's profile ---------- */
CG.openUser = function (username) {
  if (!username) return;
  if (username === CG.ME) { CG.closeOverlay(); CG.go('#/profile'); return; }
  CG.fullView(CG.esc(username), '<div class="scroll">' + CG.skeleton(2) + '</div>');
  Promise.all([
    CG.api('/users/' + encodeURIComponent(username)),
    CG.api('/users/' + encodeURIComponent(username) + '/posts?limit=100')
  ]).then(function (r) {
    var u = r[0].user, items = CG.mapItems(r[1].posts);
    CG.rememberUser(u);
    CG.fullView(CG.esc(u.username),
      '<div class="scroll">' +
      '<div class="p-top" style="padding-top:18px"><div class="p-ava">' +
        '<img src="' + CG.avatarOf(u.username) + '" alt=""></div>' +
        '<div class="p-info"><div class="p-name">' + CG.esc(u.display_name || u.username) + '</div>' +
        '<div class="stats">' +
          '<div class="stat"><b>' + (u.posts_count || 0) + '</b><span>posts</span></div>' +
          '<button class="stat" data-act="followers" data-user="' + CG.esc(u.username) + '"><b>' + CG.compact(u.followers_count || 0) + '</b><span>followers</span></button>' +
          '<button class="stat" data-act="following" data-user="' + CG.esc(u.username) + '"><b>' + CG.compact(u.following_count || 0) + '</b><span>following</span></button></div></div></div>' +
      (u.bio ? '<div class="bio">' + CG.esc(u.bio) + '</div>' : '') +
      '<div class="p-btns" style="margin:14px 0 12px">' +
        '<button id="u-follow" class="' + (CG.follows[u.username] ? '' : 'follow-cta') + '">' +
          (CG.follows[u.username] ? 'Following' : 'Follow') + '</button>' +
        '<button data-act="message-user" data-user="' + CG.esc(u.username) + '">Message</button></div>' +
      (items.length
        ? '<div class="grid">' + items.map(function (i) { return CG.tile(i, {play:i.kind === 'reel', reelViews:true, reelNav:true}); }).join('') + '</div>'
        : CG.empty('No posts yet', '@' + u.username + ' has not shared anything yet.')) +
      '</div>');
    var fb = document.getElementById('u-follow');
    fb.onclick = function () {
      CG.toggleFollow(u.username).then(function () {
        fb.textContent = CG.follows[u.username] ? 'Following' : 'Follow';
        fb.className = CG.follows[u.username] ? '' : 'follow-cta';
      });
    };
  }).catch(function (e) {
    CG.fullView(CG.esc(username), '<div class="scroll">' +
      CG.empty('Could not open this profile', e.message || 'Try again in a moment.') + '</div>');
  });
};

/* ---------- followers / following (real lists, backend has both) ---------- */
CG.openFollowList = function (username, kind) {
  CG.sheet('<h2>' + (kind === 'followers' ? 'Followers' : 'Following') + '</h2><div id="follow-list">' +
           '<div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>');
  CG.api('/users/' + encodeURIComponent(username) + '/' + kind).then(function (j) {
    var el = document.getElementById('follow-list'); if (!el) return;
    var users = j.users || [];
    el.innerHTML = users.length ? users.map(function (u) { return CG.userRow(u); }).join('')
      : CG.empty(kind === 'followers' ? 'No followers yet' : 'Not following anyone yet',
                 kind === 'followers' ? 'People who follow this account will show up here.'
                                      : 'Accounts this profile follows will show up here.');
  }).catch(function (e) {
    var el = document.getElementById('follow-list');
    if (el) el.innerHTML = CG.empty('Could not load', e.message || 'Try again in a moment.');
  });
};

/* ---------- comments ---------- */
CG.openComments = function (id) {
  var p = CG.findItem(id); if (!p) return;
  CG.sheet('<h2>Comments</h2><div id="comment-list"><div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>' +
    '<div class="composer" style="border:0;padding:14px 0 0"><img src="' + CG.avatarURL + '" style="width:34px;height:34px;border-radius:50%" alt="">' +
    '<input id="comment-input" placeholder="Add a comment…"><button class="primary" id="comment-send">Post</button></div>');
  var list = document.getElementById('comment-list'), comments = [];
  function paint() {
    list.innerHTML = comments.length ? comments.map(function (c) {
      CG.avatars[c.username] = c.avatar_url ? CG.mediaURL(c.avatar_url) : (CG.avatars[c.username] || null);
      return '<div class="comment"><img src="' + CG.avatarOf(c.username) + '" alt=""><div><b>' + CG.esc(c.username) + '</b> ' +
             CG.esc(c.body) + '<div class="when">' + CG.timeAgo(c.created_at) + '</div></div></div>';
    }).join('') : CG.empty('No comments yet', 'Be the first to say something.');
  }
  CG.api('/posts/' + encodeURIComponent(id) + '/comments').then(function (j) {
    comments = j.comments || []; p.comments = comments.length; CG.paintCounts(id); paint();
  }).catch(function (e) { list.innerHTML = CG.empty('Comments did not load', e.message || ''); });
  function send() {
    var i = document.getElementById('comment-input'), t = i.value.trim();
    if (!t) return;
    var btn = document.getElementById('comment-send'); btn.disabled = true;
    CG.api('/posts/' + encodeURIComponent(id) + '/comments', {method:'POST', body:{body:t}})
      .then(function (j) {
        comments.push(j.comment); p.comments = comments.length; CG.paintCounts(id);
        i.value = ''; paint();
      }).catch(CG.apiError)
      .finally(function () { btn.disabled = false; });
  }
  document.getElementById('comment-send').onclick = send;
  document.getElementById('comment-input').onkeydown = function (e) { if (e.key === 'Enter') send(); };
};

/* ---------- item menu (delete own, save, share) ---------- */
CG.openMenu = function (id) {
  var p = CG.findItem(id); if (!p) return;
  CG.sheet(
    (p.own ? '<button class="menu-row danger" id="del">' + CG.icon('trash', 23, 1.7) + ' Delete</button>' : '') +
    '<button class="menu-row" data-act="save-close" data-id="' + id + '">' + CG.icon('bookmark', 23, 1.7) + ' ' + (CG.isSaved(id) ? 'Remove from saved' : 'Save') + '</button>' +
    '<button class="menu-row" data-act="share" data-id="' + id + '">' + CG.icon('share', 23, 1.7) + ' Share</button>' +
    '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  var d = document.getElementById('del');
  if (d) d.onclick = function () {
    d.disabled = true;
    CG.api('/posts/' + encodeURIComponent(id), {method:'DELETE'})
      .then(function () { delete CG.items[id]; return CG.reload(true); })
      .then(function () { CG.closeOverlay(); CG.toast('Deleted'); })
      .catch(function (e) { d.disabled = false; CG.apiError(e); });
  };
};

/* ---------- inbox: new chat + thread (REST polling v1) ---------- */
CG.openCompose = function () {
  CG.fullView('New message',
    '<div style="padding:12px 14px"><div class="pill">' + CG.icon('search', 19, 1.8) +
    '<input id="compose-q" placeholder="Search people" autocomplete="off" autocapitalize="none"></div></div>' +
    '<div class="scroll" id="compose-list">' + CG.empty('Find someone', 'Type a username to start a chat.') + '</div>');
  var list = document.getElementById('compose-list'), timer = null, seq = 0;
  document.getElementById('compose-q').addEventListener('input', function () {
    clearTimeout(timer);
    var q = this.value.trim();
    if (!q) return;
    timer = setTimeout(function () {
      var mine = ++seq;
      CG.api('/users/search?q=' + encodeURIComponent(q)).then(function (j) {
        if (mine !== seq) return;
        var users = (j.users || []).filter(function (u) { return u.username !== CG.ME; });
        list.innerHTML = users.length
          ? '<div class="user-list">' + users.map(function (u) { return CG.userRow(u, 'message-user'); }).join('') + '</div>'
          : CG.empty('No people found', 'Nobody matches “' + q + '” yet.');
      }).catch(function (e) { list.innerHTML = CG.empty('Search failed', e.message || ''); });
    }, 280);
  });
};
CG.startChat = function (username) {
  return CG.api('/conversations', {method:'POST', body:{username:username}}).then(function (j) {
    var o = j.conversation.other || {username:username};
    CG.rememberUser(o);
    var c = {id:j.conversation.id, username:o.username, display_name:o.display_name, avatar_url:o.avatar_url};
    if (!CG.D.conversations.some(function (x) { return x.id === c.id; })) CG.D.conversations.unshift(c);
    CG.openChat(c.id);
  }).catch(CG.apiError);
};
CG.openChat = function (id) {
  var c = CG.D.conversations.filter(function (x) { return x.id === id; })[0];
  if (!c) return;
  CG.openOverlay('<div class="full"><div class="bar">' +
    '<button class="icon-btn" data-act="close" aria-label="Back">' + CG.icon('back', 26, 1.8) + '</button>' +
    '<img src="' + CG.avatarOf(c.username) + '" alt=""><div class="title">' + CG.esc(c.display_name || c.username) +
    '<div style="font-size:12px;color:var(--muted);font-weight:400">@' + CG.esc(c.username) + '</div></div></div>' +
    '<div class="msgs" id="msgs"><div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>' +
    '<div class="composer"><input id="msg-input" placeholder="Message…"><button class="primary" id="msg-send">Send</button></div></div>');
  var box = document.getElementById('msgs'), msgs = [], last = null, alive = true;
  function paint() {
    box.innerHTML = msgs.length
      ? '<div class="msg-day">Messages</div>' + msgs.map(function (m) {
          return '<div class="msg' + (m.sender_id === CG.user.id ? ' me' : '') + '">' + CG.esc(m.body) + '</div>';
        }).join('')
      : CG.empty('Say salam 👋', 'This is the start of your chat with @' + c.username + '.');
    box.scrollTop = box.scrollHeight;
  }
  function load(since) {
    return CG.api('/conversations/' + encodeURIComponent(id) + '/messages?limit=100' +
                  (since ? '&since=' + encodeURIComponent(since) : ''))
      .then(function (j) {
        if (!alive) return;
        var fresh = (j.messages || []).filter(function (m) {
          return !msgs.some(function (x) { return x.id === m.id; });
        });
        if (!since) msgs = j.messages || [];
        else if (fresh.length) msgs = msgs.concat(fresh);
        if (msgs.length) last = msgs[msgs.length - 1].created_at;
        c.unread_count = 0;
        if (!since || fresh.length) paint();
      });
  }
  load().catch(function (e) { box.innerHTML = CG.empty('Chat did not load', e.message || ''); });
  var poll = setInterval(function () { if (alive && !document.hidden) load(last).catch(function () {}); }, 4000);
  CG._ovCleanup = function () {
    alive = false; clearInterval(poll);
    CG.api('/conversations').then(function (j) {
      CG.D.conversations = j.conversations || [];
      var el = document.getElementById('page-inbox'); if (el && CG.user) CG.pages.inbox(el);
    }).catch(function () {});
  };
  function send() {
    var i = document.getElementById('msg-input'), t = i.value.trim();
    if (!t) return;
    i.value = '';
    CG.api('/conversations/' + encodeURIComponent(id) + '/messages', {method:'POST', body:{body:t}})
      .then(function (j) {
        if (!msgs.some(function (x) { return x.id === j.message.id; })) msgs.push(j.message);
        last = j.message.created_at; paint();
      }).catch(function (e) { i.value = t; CG.apiError(e); });
  }
  document.getElementById('msg-send').onclick = send;
  document.getElementById('msg-input').onkeydown = function (e) { if (e.key === 'Enter') send(); };
};

/* ---------- story viewer / notifications ---------- */
CG.openStory = function (user, img) {
  CG.openOverlay('<div class="story-view"><div class="progress"><i></i></div><img src="' + CG.esc(img) + '" alt="">' +
    '<div class="top"><img src="' + CG.avatarOf(user) + '" alt=""><b style="flex:1;font-size:14.5px">' + CG.esc(user) + '</b>' +
    '<button class="icon-btn" data-act="close">' + CG.icon('x', 26, 1.8) + '</button></div></div>');
  clearTimeout(CG._st); CG._st = setTimeout(function () {
    if (document.querySelector('.story-view')) CG.closeOverlay();
  }, 5000);
};
CG.openNotifications = function () {
  CG.fullView('Notifications', '<div class="scroll" id="notif-list" style="padding:10px 16px">' +
    '<div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>');
  CG.api('/notifications').then(function (j) {
    CG.D.notifications = j.notifications || []; CG.D.unread = 0;
    var words = {like:'liked your post.', comment:'commented on your post.', follow:'started following you.', repost:'reposted your post.'};
    var el = document.getElementById('notif-list');
    if (!el) return;
    el.innerHTML = CG.D.notifications.length ? CG.D.notifications.map(function (n) {
      CG.avatars[n.actor_username] = n.actor_avatar ? CG.mediaURL(n.actor_avatar) : (CG.avatars[n.actor_username] || null);
      return '<div class="comment" data-act="user" data-user="' + CG.esc(n.actor_username) + '">' +
        '<img src="' + CG.avatarOf(n.actor_username) + '" alt=""><div style="flex:1"><b>' + CG.esc(n.actor_username) + '</b> ' +
        CG.esc(words[n.type] || n.type) + '<div class="when">' + CG.timeAgo(n.created_at) + '</div></div>' +
        (n.post_media_url ? '<img src="' + CG.esc(CG.mediaURL(n.post_media_url)) + '" style="width:42px;height:42px;border-radius:7px" alt="">' : '') +
        '</div>';
    }).join('') : CG.empty('No notifications yet', 'Likes, comments and new followers will show up here.');
    CG.api('/notifications/read', {method:'POST'}).catch(function () {});
    var home = document.getElementById('page-home');
    if (home) { var b = home.querySelector('.nav-badge'); if (b) b.remove(); }
  }).catch(function (e) {
    var el = document.getElementById('notif-list');
    if (el) el.innerHTML = CG.empty('Notifications did not load', e.message || '');
  });
};

/* ---------- saved ---------- */
CG.openSaved = function () {
  CG.fullView('Saved', '<div class="scroll" id="saved-list">' +
    '<div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>');
  CG.api('/me/saved').then(function (j) {
    var items = CG.mapItems(j.posts), el = document.getElementById('saved-list');
    if (!el) return;
    el.innerHTML = items.length
      ? '<div class="grid">' + items.map(function (i) { return CG.tile(i); }).join('') + '</div>'
      : CG.empty('Nothing saved yet', 'Tap the bookmark on a post or reel and it will live here.');
  }).catch(function (e) {
    var el = document.getElementById('saved-list');
    if (el) el.innerHTML = CG.empty('Saved did not load', e.message || '');
  });
};

/* ---------- edit profile ---------- */
CG.openEdit = function () {
  var u = CG.user || {}, file = null;
  CG.fullView('Edit profile',
    '<div class="scroll" style="padding:22px 18px">' +
    '<div style="text-align:center;margin-bottom:22px"><img id="edit-ava" src="' + CG.avatarURL + '" style="width:86px;height:86px;border-radius:50%;margin:0 auto" alt="">' +
    '<button id="change-ava" style="color:var(--blue);font-weight:600;font-size:14.5px;margin-top:12px">Change profile photo</button></div>' +
    '<div class="field"><label>NAME</label><input id="edit-name" value="' + CG.esc(u.display_name || '') + '"></div>' +
    '<div class="field"><label>USERNAME</label><input value="' + CG.esc(CG.ME) + '" disabled style="opacity:.55"></div>' +
    '<div class="field"><label>BIO</label><textarea id="edit-bio" rows="4">' + CG.esc(u.bio || '') + '</textarea></div>' +
    '<button class="primary" id="edit-save" style="width:100%;height:44px">Save</button></div>');
  document.getElementById('change-ava').onclick = function () { document.getElementById('avatar-input').click(); };
  CG._avatarPicked = function (f) {
    file = f;
    var img = document.getElementById('edit-ava');
    if (img && f) img.src = URL.createObjectURL(f);
  };
  document.getElementById('edit-save').onclick = function () {
    var btn = this; btn.disabled = true; btn.textContent = 'Saving…';
    var form = new FormData();
    form.append('display_name', document.getElementById('edit-name').value.trim());
    form.append('bio', document.getElementById('edit-bio').value);
    if (file) form.append('avatar', file);
    CG.api('/users/me/profile', {method:'PATCH', form:form})
      .then(function (j) { CG.setMe(j.user); return CG.reload(true); })
      .then(function () { CG.closeOverlay(); CG.toast('Profile updated'); })
      .catch(function (e) { btn.disabled = false; btn.textContent = 'Save'; CG.apiError(e); });
  };
};

/* file inputs */
document.getElementById('media-input').addEventListener('change', function () {
  if (this.files[0]) CG.createForm(this.files[0]);
  this.value = '';
});
document.getElementById('avatar-input').addEventListener('change', function () {
  var f = this.files[0]; this.value = '';
  if (f && CG._avatarPicked) CG._avatarPicked(f);
});
