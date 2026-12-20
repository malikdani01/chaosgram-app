/* MAIN PAGE 2 — Reels (data: GET /reels) — (measured: rail pitch 61, glyph 21, solid nav, caption 34 above nav) */
CG.pages.reels = function (el) {
  function railItem(act, id, iconName, count, extra) {
    return '<button class="a" data-act="' + act + '" data-id="' + id + '" ' + (extra || '') + '>' +
           CG.icon(iconName, 29, 1.6) + '<p>' + count + '</p></button>';
  }
  function reel(p) {
    var liked = CG.isLiked(p.id);
    return '<section class="reel" data-reel="' + p.id + '">' +
      CG.media(p, 'reel-bg') + '<div class="shade-t"></div><div class="shade-b"></div>' +
      '<div class="rail">' +
        '<button class="a' + (liked ? ' liked' : '') + '" data-act="like" data-id="' + p.id + '" data-size="29" data-rail="1">' +
          CG.icon(liked ? 'heartF' : 'heart', 29, 1.6) +
          '<p data-like-count="' + p.id + '">' + CG.compact(CG.likeCount(p)) + '</p></button>' +
        '<button class="a" data-act="comments" data-id="' + p.id + '">' + CG.icon('comment', 29, 1.6) +
          '<p data-comment-count="' + p.id + '">' + CG.compact(p.comments || 0) + '</p></button>' +
        '<button class="a' + (p.reposted ? ' reposted' : '') + '" data-act="repost" data-id="' + p.id + '" data-size="29">' +
          CG.icon('repost', 29, p.reposted ? 2.2 : 1.6) +
          '<p data-repost-count="' + p.id + '">' + CG.compact(p.reposts || 0) + '</p></button>' +
        '<button class="a" data-act="share" data-id="' + p.id + '">' + CG.icon('send', 29, 1.6) +
          '<p data-share-count="' + p.id + '">' + CG.compact(p.shares || 0) + '</p></button>' +
        '<button class="a" data-act="save" data-id="' + p.id + '" data-size="29" data-rail="1">' +
          CG.icon(CG.isSaved(p.id) ? 'bookmarkF' : 'bookmark', 29, 1.6) + '<p>' + CG.compact(p.saves || 0) + '</p></button>' +
        '<button class="a" style="height:30px;padding-top:8px" data-act="menu" data-id="' + p.id + '">' + CG.icon('lines', 23, 1.8) + '</button>' +
      '</div>' +
      '<div class="r-bottom"><div class="r-user"><div class="ring"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
        '<div style="min-width:0"><div class="u" data-act="user" data-user="' + CG.esc(p.user) + '">' + CG.esc(p.user) + CG.verified(p.user) + '</div>' +
        '<div class="r-music">' + CG.icon('music', 13, 1.7) + ' ' + CG.esc(p.audio || 'Original audio') + '</div></div>' +
        CG.followBtn(p.user) + '</div>' +
        (p.caption ? '<div class="r-cap">' + CG.esc(p.caption) + '</div>' : '') + '</div></section>';
  }

  var body = CG.D.reels.length ? CG.D.reels.map(reel).join('')
    : '<div class="empty" style="padding-top:38vh"><b>No reels yet</b>Share the first reel and it will play here, full screen.' +
      '<div class="empty-btns"><button class="primary" data-act="create">Share a reel</button></div></div>';
  el.innerHTML =
    '<div class="reel-scroll" id="reel-scroll">' + body + '</div>' +
    '<div class="r-head"><button class="icon-btn" data-act="create" aria-label="Create">' + CG.icon('plus', 29, 1.55) + '</button>' +
    '<span class="t">Reels</span><span class="f">Friends <span class="fdots">' +
    CG.D.reels.slice(0, 3).map(function (r) { return '<i><img src="' + CG.avatarOf(r.user) + '" alt=""></i>'; }).join('') +
    '</span></span></div>';

  var scroller = el.querySelector('#reel-scroll');
  CG.observeVideos(scroller, 0.6);
  /* tap a video reel to mute / unmute; double tap to like */
  scroller.addEventListener('click', function (e) {
    var v = e.target.closest ? e.target : null;
    if (v && v.tagName === 'VIDEO') {
      v.muted = !v.muted;
      CG.toast(v.muted ? 'Muted' : 'Sound on');
    }
  });
  scroller.querySelectorAll('.reel').forEach(function (r) { r.dataset.dbl = r.dataset.reel; });
};
