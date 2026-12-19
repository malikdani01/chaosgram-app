/* Chaosgram — supporting views (upload, chat thread, post detail, comments,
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

/* ---------- create: Ammar's own photo / video ---------- */
CG.openCreate = function () {
  CG.sheet('<h2>Create</h2>' +
    '<button class="drop" id="pick-media">' + CG.icon('image', 40, 1.4) +
    '<b>Add your photo or video</b>Choose from your device, then post it as a post or a reel.</button>');
  document.getElementById('pick-media').onclick = function () { document.getElementById('media-input').click(); };
};

CG.createForm = function (file) {
  var isVideo = file.type.indexOf('video') === 0;
  var kind = isVideo ? 'reel' : 'post';
  var url = URL.createObjectURL(file);
  CG.sheet('<h2>New ' + (isVideo ? 'video' : 'photo') + '</h2>' +
    '<div class="preview">' + (isVideo
      ? '<video src="' + url + '" controls playsinline muted></video>'
      : '<img src="' + url + '" alt="">') + '</div>' +
    '<div class="seg" id="kind-seg"><button data-kind="post">Post</button><button data-kind="reel">Reel</button></div>' +
    '<div class="field"><label>CAPTION</label><textarea id="cap" rows="2" placeholder="Write a caption…"></textarea></div>' +
    '<button class="primary" id="publish" style="width:100%;height:44px">Share</button>');
  var seg = document.getElementById('kind-seg');
  function paint() { seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.kind === kind); }); }
  seg.onclick = function (e) { if (e.target.dataset.kind) { kind = e.target.dataset.kind; paint(); } };
  paint();
  document.getElementById('publish').onclick = function () {
    var btn = this; btn.disabled = true; btn.textContent = 'Sharing…';
    CG.addUpload(file, kind, document.getElementById('cap').value.trim()).then(function () {
      CG.closeOverlay(); CG.renderAll();
      location.hash = kind === 'reel' ? '#/reels' : '#/profile';
      CG.toast(kind === 'reel' ? 'Reel shared' : 'Post shared');
    }).catch(function () { btn.disabled = false; btn.textContent = 'Share'; CG.toast('Could not save this file on this device'); });
  };
};

/* ---------- post detail ---------- */
CG.openDetail = function (id) {
  var p = CG.findItem(id); if (!p) return;
  CG.fullView(CG.esc(p.user),
    '<div class="scroll"><div class="detail-media" data-dbl="' + p.id + '" style="position:relative">' +
      CG.media(p, '', p.mediaType === 'video' ? 'controls' : '') + '</div>' +
    '<div class="actions">' + CG.likeBtn(p, 28) +
      '<button data-act="comments" data-id="' + p.id + '">' + CG.icon('comment', 27, 1.6) + '</button>' +
      '<button data-act="share" data-id="' + p.id + '">' + CG.icon('send', 26, 1.6) + '</button>' +
      '<span class="sp"></span>' + CG.saveBtn(p, 26) + '</div>' +
    '<div class="post-meta"><div class="likes" data-like-count="' + p.id + '" data-format="likes">' + CG.fmt(CG.likeCount(p)) + ' likes</div>' +
      (p.caption ? '<div class="cap"><b>' + CG.esc(p.user) + '</b> ' + CG.esc(p.caption) + '</div>' : '') +
      '<div class="time">' + CG.esc(p.time || '') + ' ago</div></div></div>',
    '<button class="icon-btn" data-act="menu" data-id="' + p.id + '">' + CG.icon('lines', 22, 1.8) + '</button>');
  var v = document.querySelector('#overlay video');
  if (v) { var pr = v.play(); if (pr) pr.catch(function () {}); }
};

/* ---------- comments ---------- */
CG.openComments = function (id) {
  var p = CG.findItem(id); if (!p) return;
  function rows() {
    var mine = (CG.S.comments[id] || []).map(function (t) { return {user:CG.ME, t:t, when:'now'}; });
    return CG.SEED_COMMENTS.concat(mine).map(function (c) {
      return '<div class="comment"><img src="' + CG.avatarOf(c.user) + '" alt=""><div><b>' + CG.esc(c.user) + '</b> ' +
             CG.esc(c.t) + '<div class="when">' + CG.esc(c.when) + '</div></div></div>';
    }).join('');
  }
  CG.sheet('<h2>Comments</h2><div id="comment-list">' + rows() + '</div>' +
    '<div class="composer" style="border:0;padding:14px 0 0"><img src="' + CG.avatarURL + '" style="width:34px;height:34px;border-radius:50%" alt="">' +
    '<input id="comment-input" placeholder="Add a comment…"><button class="primary" id="comment-send">Post</button></div>');
  function send() {
    var i = document.getElementById('comment-input'), t = i.value.trim();
    if (!t) return;
    (CG.S.comments[id] = CG.S.comments[id] || []).push(t); CG.save();
    document.getElementById('comment-list').innerHTML = rows(); i.value = '';
  }
  document.getElementById('comment-send').onclick = send;
  document.getElementById('comment-input').onkeydown = function (e) { if (e.key === 'Enter') send(); };
};

/* ---------- item menu (delete own uploads, save, share) ---------- */
CG.openMenu = function (id) {
  var p = CG.findItem(id); if (!p) return;
  CG.sheet(
    (p.own ? '<button class="menu-row danger" id="del">' + CG.icon('trash', 23, 1.7) + ' Delete</button>' : '') +
    '<button class="menu-row" data-act="save-close" data-id="' + id + '">' + CG.icon('bookmark', 23, 1.7) + ' ' + (CG.isSaved(id) ? 'Remove from saved' : 'Save') + '</button>' +
    '<button class="menu-row" data-act="share" data-id="' + id + '">' + CG.icon('share', 23, 1.7) + ' Share</button>' +
    '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  var d = document.getElementById('del');
  if (d) d.onclick = function () {
    CG.deleteUpload(id).then(function () { CG.closeOverlay(); CG.renderAll(); CG.toast('Deleted'); });
  };
};

/* ---------- chat thread ---------- */
CG.openChat = function (id) {
  var c = CG.CHATS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
  if (!CG.S.messages[id]) { CG.S.messages[id] = c.seed.slice(); CG.save(); }
  CG.openOverlay('<div class="full"><div class="bar">' +
    '<button class="icon-btn" data-act="close" aria-label="Back">' + CG.icon('back', 26, 1.8) + '</button>' +
    '<img src="' + CG.avatarOf(c.user) + '" alt=""><div class="title">' + CG.esc(c.name) +
    '<div style="font-size:12px;color:var(--muted);font-weight:400">@' + CG.esc(c.user) + '</div></div></div>' +
    '<div class="msgs" id="msgs"></div>' +
    '<div class="composer"><input id="msg-input" placeholder="Message…"><button class="primary" id="msg-send">Send</button></div></div>');
  var box = document.getElementById('msgs');
  function paint() {
    box.innerHTML = '<div class="msg-day">Today</div>' + CG.S.messages[id].map(function (m) {
      return '<div class="msg' + (m.me ? ' me' : '') + '">' + CG.esc(m.t) + '</div>';
    }).join('');
    box.scrollTop = box.scrollHeight;
  }
  function send() {
    var i = document.getElementById('msg-input'), t = i.value.trim();
    if (!t) return;
    CG.S.messages[id].push({me:1, t:t}); CG.save(); i.value = ''; paint();
  }
  document.getElementById('msg-send').onclick = send;
  document.getElementById('msg-input').onkeydown = function (e) { if (e.key === 'Enter') send(); };
  paint();
};

/* ---------- story viewer / notifications ---------- */
CG.openStory = function (user, img) {
  CG.openOverlay('<div class="story-view"><div class="progress"><i></i></div><img src="' + img + '" alt="">' +
    '<div class="top"><img src="' + CG.avatarOf(user) + '" alt=""><b style="flex:1;font-size:14.5px">' + CG.esc(user) + '</b>' +
    '<button class="icon-btn" data-act="close">' + CG.icon('x', 26, 1.8) + '</button></div></div>');
  clearTimeout(CG._st); CG._st = setTimeout(function () {
    if (document.querySelector('.story-view')) CG.closeOverlay();
  }, 5000);
};
CG.openNotifications = function () {
  var rows = [
    ['zain.vlogs','liked your reel.','2 h'], ['sara.shoots','commented: “The timing on this 💀”','5 h'],
    ['north.light','started following you.','1 d'], ['ali.frames','liked your reel.','2 d']
  ].map(function (r) {
    return '<div class="comment"><img src="' + CG.avatarOf(r[0]) + '" alt=""><div><b>' + r[0] + '</b> ' + CG.esc(r[1]) +
           '<div class="when">' + r[2] + ' ago</div></div></div>';
  }).join('');
  CG.fullView('Notifications', '<div class="scroll" style="padding:10px 16px">' + rows + '</div>');
};

/* ---------- edit profile ---------- */
CG.openEdit = function () {
  CG.fullView('Edit profile',
    '<div class="scroll" style="padding:22px 18px">' +
    '<div style="text-align:center;margin-bottom:22px"><img id="edit-ava" src="' + CG.avatarURL + '" style="width:86px;height:86px;border-radius:50%;margin:0 auto" alt="">' +
    '<button id="change-ava" style="color:var(--blue);font-weight:600;font-size:14.5px;margin-top:12px">Change profile photo</button></div>' +
    '<div class="field"><label>NAME</label><input id="edit-name" value="' + CG.esc(CG.S.profile.name) + '"></div>' +
    '<div class="field"><label>USERNAME</label><input value="' + CG.ME + '" disabled style="opacity:.55"></div>' +
    '<div class="field"><label>BIO</label><textarea id="edit-bio" rows="4">' + CG.esc(CG.S.profile.bio) + '</textarea></div>' +
    '<button class="primary" id="edit-save" style="width:100%;height:44px">Save</button></div>');
  document.getElementById('change-ava').onclick = function () { document.getElementById('avatar-input').click(); };
  document.getElementById('edit-save').onclick = function () {
    CG.S.profile.name = document.getElementById('edit-name').value.trim() || CG.S.profile.name;
    CG.S.profile.bio  = document.getElementById('edit-bio').value;
    CG.save(); CG.closeOverlay(); CG.renderAll(); CG.toast('Profile updated');
  };
};

/* file inputs */
document.getElementById('media-input').addEventListener('change', function () {
  if (this.files[0]) CG.createForm(this.files[0]);
  this.value = '';
});
document.getElementById('avatar-input').addEventListener('change', function () {
  var f = this.files[0]; this.value = '';
  if (!f) return;
  CG.setAvatar(f).then(function () {
    var img = document.getElementById('edit-ava'); if (img) img.src = CG.avatarURL;
    CG.renderAll(true); CG.toast('Profile photo updated');
  });
});
