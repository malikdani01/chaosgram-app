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

/* Action row (light reference 2026-12-20): like, comment, repost, share with
   counts BESIDE the icons (4.4K / 52 / 88 / 221), bookmark far right.
   0 = no number. No separate "X likes" line anywhere. */
CG.postActions = function (p) {
  function cnt(kind, n) { return '<span class="cnt" data-' + kind + '-count="' + p.id + '">' + CG.countText(n) + '</span>'; }
  var liked = CG.isLiked(p.id);
  return '<div class="actions">' +
    '<button class="' + (liked ? 'liked' : '') + '" data-act="like" data-id="' + p.id + '" data-size="27" aria-label="Like">' +
      CG.icon(liked ? 'heartF' : 'heart', 27, 1.7) + cnt('like', p.likes) + '</button>' +
    '<button data-act="comments" data-id="' + p.id + '" aria-label="Comments">' + CG.icon('comment', 26, 1.7) + cnt('comment', p.comments) + '</button>' +
    '<button class="' + (p.reposted ? 'reposted' : '') + '" data-act="repost" data-id="' + p.id + '" data-size="26" aria-label="Repost">' +
      CG.icon('repost', 26, p.reposted ? 2.2 : 1.7) + cnt('repost', p.reposts) + '</button>' +
    '<button data-act="share" data-id="' + p.id + '" aria-label="Share">' + CG.icon('send', 25, 1.7) + cnt('share', p.shares) + '</button>' +
    '<span class="sp"></span>' + CG.saveBtn(p, 25) + '</div>';
};
CG.postMeta = function (p) {
  return '<div class="post-meta">' +
    (p.caption ? '<div class="cap"><b>' + CG.esc(p.user) + '</b> ' + CG.esc(p.caption) + '</div>' : '') +
    '<button class="dim" data-act="comments" data-id="' + p.id + '">' +
      (p.comments ? 'View all ' + CG.fmt(p.comments) + ' comments' : 'Add a comment…') + '</button>' +
    '<div class="time">' + CG.esc(CG.longTime(p.created_at)) + '</div></div>';
};

/* Home feed post: SEPARATE white header row above full-width 4:5 media
   (no overlay, no gradient, no Following pill, no audio line — photos and
   videos alike; audio labels belong on Reels). */
CG.postCard = function (p) {
  return '<article class="post" data-post="' + p.id + '">' +
    '<div class="post-head"><div class="ring" data-act="user" data-user="' + CG.esc(p.user) + '"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
      '<div class="u" data-act="user" data-user="' + CG.esc(p.user) + '">' + CG.esc(p.user) + CG.verified(p.user) + '</div>' +
      '<button class="icon-btn" data-act="menu" data-id="' + p.id + '" aria-label="More options">' + CG.icon('lines', 24, 1.8) + '</button></div>' +
    '<div class="post-media" data-dbl="' + p.id + '">' + CG.media(p) + '</div>' +
    CG.postActions(p) + CG.postMeta(p) + '</article>';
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
CG.VERIFIED = CG.VERIFIED || {};  /* filled ONLY from an API verified flag — never faked */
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
