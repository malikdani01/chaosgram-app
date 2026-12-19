/* Chaosgram — shared components used by the 5 main pages and supporting views.
   New pages Ammar sends later should reuse these (post card, tile, follow, media). */
CG.media = function (item, cls, attrs) {
  cls = cls || ''; attrs = attrs || '';
  if (item.mediaType === 'video')
    return '<video class="' + cls + '" src="' + item.src + '" loop muted playsinline preload="metadata" ' + attrs + '></video>';
  return '<img class="' + cls + '" src="' + item.src + '" alt="" loading="lazy" ' + attrs + '>';
};

CG.followBtn = function (user) {
  if (user === CG.ME) return '';
  var on = !!CG.follows[user];
  return '<button class="follow' + (on ? ' following' : '') + '" data-act="follow" data-user="' + CG.esc(user) + '">' +
         (on ? 'Following' : 'Follow') + '</button>';
};

CG.likeBtn = function (item, size) {
  var on = CG.isLiked(item.id);
  return '<button class="' + (on ? 'liked' : '') + '" data-act="like" data-id="' + item.id + '" data-size="' + (size || 28) +
         '" aria-label="Like">' + CG.icon(on ? 'heartF' : 'heart', size || 28, 1.6) + '</button>';
};
CG.saveBtn = function (item, size) {
  var on = CG.isSaved(item.id);
  return '<button data-act="save" data-id="' + item.id + '" data-size="' + (size || 27) + '" aria-label="Save">' +
         CG.icon(on ? 'bookmarkF' : 'bookmark', size || 27, 1.6) + '</button>';
};

/* Home feed post: header overlays the media (measured), action bar below it */
CG.postCard = function (p) {
  return '<article class="post" data-post="' + p.id + '">' +
    '<div class="post-media" data-dbl="' + p.id + '">' + CG.media(p) + '<div class="shade"></div>' +
      '<div class="post-head"><div class="ring" data-act="user" data-user="' + CG.esc(p.user) + '"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
      '<div style="flex:1;min-width:0"><div class="u" data-act="user" data-user="' + CG.esc(p.user) + '">' + CG.esc(p.user) + CG.verified(p.user) + '</div>' +
      '<div class="s">' + CG.icon('edits', 13, 1.6) + ' ' + CG.esc(p.sub || 'Original audio') + '</div></div>' +
      CG.followBtn(p.user) +
      '<button class="icon-btn" data-act="menu" data-id="' + p.id + '" aria-label="More options">' + CG.icon('lines', 22, 1.8) + '</button>' +
      '</div></div>' +
    '<div class="actions">' + CG.likeBtn(p, 28) +
      '<button data-act="comments" data-id="' + p.id + '" aria-label="Comments">' + CG.icon('comment', 27, 1.6) + '</button>' +
      '<button data-act="share" data-id="' + p.id + '" aria-label="Share">' + CG.icon('send', 26, 1.6) + '</button>' +
      '<span class="sp"></span>' + CG.saveBtn(p, 26) + '</div>' +
    '<div class="post-meta"><div class="likes" data-like-count="' + p.id + '" data-format="likes">' + CG.fmt(CG.likeCount(p)) + ' likes</div>' +
      (p.caption ? '<div class="cap"><b>' + CG.esc(p.user) + '</b> ' + CG.esc(p.caption) + '</div>' : '') +
      '<button class="dim" data-act="comments" data-id="' + p.id + '">View all ' + CG.commentCount(p) + ' comments</button>' +
      '<div class="time">' + CG.esc(p.time || '') + '</div></div></article>';
};

/* 3-column grid tile (Search + Profile): 128.5 x 172, gap 2.2 */
CG.tile = function (item, opts) {
  opts = opts || {};
  return '<button class="tile" data-act="detail" data-id="' + item.id + '">' + CG.media(item) +
    '<div class="shade"></div>' +
    (opts.play || item.mediaType === 'video' ? '<span class="playic">' + CG.icon('playBadge', 20, 1.8) + '</span>' : '') +
    (opts.caption && item.caption ? '<div class="cap">' + CG.esc(item.caption) + '</div>' : '') +
    (item.views != null ? '<div class="views">' + CG.icon('eye', 16, 1.8) + ' ' + CG.esc(item.views) + '</div>' : '') +
    '</button>';
};

CG.empty = function (title, text) {
  return '<div class="empty"><b>' + CG.esc(title) + '</b>' + CG.esc(text) + '</div>';
};

/* Autoplay videos that are in view, pause the rest (feed + reels) */
CG.observeVideos = function (root, threshold) {
  var vids = root.querySelectorAll('video');
  if (!vids.length || !window.IntersectionObserver) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { var p = e.target.play(); if (p) p.catch(function () {}); }
      else e.target.pause();
    });
  }, {root: root.classList.contains('reel-scroll') ? root : null, threshold: threshold || 0.55});
  vids.forEach(function (v) { io.observe(v); });
};

/* verified seal next to a username (reference: reels header) */
CG.VERIFIED = {};  /* no verified accounts in the backend yet — never fake a badge */
CG.verified = function (user) {
  return CG.VERIFIED[user] ? ' <span class="vbadge">' + CG.icon('verified', 14, 1.8) + '</span>' : '';
};

/* One user in search / compose / followers lists */
CG.userRow = function (u, action) {
  CG.rememberUser(u);
  return '<div class="user-row"><button class="user-main" data-act="' + (action || 'user') + '" data-user="' + CG.esc(u.username) + '">' +
    '<img src="' + CG.avatarOf(u.username) + '" alt=""><span style="min-width:0">' +
    '<b>' + CG.esc(u.username) + '</b><small>' + CG.esc(u.display_name || '') + '</small></span></button>' +
    (action ? '' : CG.followBtn(u.username)) + '</div>';
};
CG.skeleton = function (n) {
  var out = '';
  for (var i = 0; i < (n || 3); i++)
    out += '<div class="skel"><div class="skel-head"><i class="skel-ava"></i><i class="skel-line" style="width:38%"></i></div><i class="skel-media"></i></div>';
  return out;
};
