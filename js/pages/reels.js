/* MAIN PAGE 2 — Reels (data: GET /reels) — (measured: rail pitch 61, glyph 21, solid nav, caption 34 above nav) */
CG.pages.reels = function (el) {
  function railItem(act, id, iconName, count, extra) {
    return '<button class="a" data-act="' + act + '" data-id="' + id + '" ' + (extra || '') + '>' +
           CG.icon(iconName, 29, 1.6) + '<p>' + count + '</p></button>';
  }
  function reel(p) {
    var liked = CG.isLiked(p.id);
    /* counts off: the <p> stays (rail pitch) but empty and WITHOUT its
       data-*-count hook, so paintCounts cannot write a number back in */
    var counts = CG.on('reels_show_counts');
    function cnt(kind, n) {
      return counts ? '<p data-' + kind + '-count="' + p.id + '">' + CG.countText(n) + '</p>' : '<p></p>';
    }
    return '<section class="reel" data-reel="' + p.id + '">' +
      CG.media(p, 'reel-bg') + '<div class="shade-t"></div><div class="shade-b"></div>' +
      '<div class="rail">' +
        (CG.on('feature_likes')
          ? '<button class="a r-heart' + (liked ? ' liked' : '') + '" data-act="like" data-id="' + p.id + '" data-size="29" data-stroke="1.6" data-rail="1">' +
              CG.icon(liked ? 'heartF' : 'heart', 29, 1.6) + cnt('like', CG.likeCount(p)) + '</button>' : '') +
        (CG.on('feature_comments')
          ? '<button class="a" data-act="comments" data-id="' + p.id + '">' + CG.icon('comment', 29, 1.6) +
              cnt('comment', p.comments || 0) + '</button>' : '') +
        (CG.on('feature_reposts')
          ? '<button class="a' + (p.reposted ? ' reposted' : '') + '" data-act="repost" data-id="' + p.id + '" data-size="29" data-stroke="1.6">' +
              CG.icon('repost', 29, p.reposted ? 2.2 : 1.6) + cnt('repost', p.reposts || 0) + '</button>' : '') +
        (CG.on('feature_shares')
          ? '<button class="a" data-act="share" data-id="' + p.id + '">' + CG.icon('send', 27.5, 1.65) +
              cnt('share', p.shares || 0) + '</button>' : '') +
        (CG.on('feature_saves')
          ? '<button class="a r-save" data-act="save" data-id="' + p.id + '" data-size="26" data-bm="r" data-rail="1">' +
              CG.icon(CG.isSaved(p.id) ? 'bookmarkRF' : 'bookmarkR', 26, 1.6) +
              '<p>' + (counts ? CG.countText(p.saves || 0) : '') + '</p></button>' : '') +
        '<button class="a" style="height:30px;padding-top:1px" data-act="menu" data-id="' + p.id + '">' + CG.icon('linesH', 27, 1.8) + '</button>' +
      '</div>' +
      '<div class="r-bottom"><div class="r-user"><div class="ring" data-act="user" data-user="' + CG.esc(p.user) + '"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
        '<div class="r-who"><div class="u" data-act="user" data-user="' + CG.esc(p.user) + '"><span class="r-name">' + CG.esc(p.user) + '</span>' + CG.verified(p.user, 'white') + '</div>' +
        (CG.on('reels_show_audio_line')
          ? '<div class="r-music">' + CG.icon('musicF', 11, 1.4) + '<span>' + CG.esc(p.audio || 'Original audio') + '</span></div>' : '') + '</div>' +
        (CG.on('reels_show_follow_button') ? CG.followBtn(p.user) : '') + '</div>' +
        (p.caption && CG.on('reels_show_caption') ? '<div class="r-cap"><span class="r-cap-text">' + CG.esc(p.caption) + '</span>' +
          (p.caption.length > 72 ? '<button class="r-more" data-more>more</button>' : '') + '</div>' : '') + '</div>' +
      (p.mediaType === 'video'
        ? (CG.on('reels_show_progress') ? '<div class="r-progress" role="slider" aria-label="Video progress"><i></i></div>' : '') +
          '<div class="r-loading" hidden></div>' : '') +
      '</section>';
  }

  var body = CG.D.reels.length ? CG.D.reels.map(reel).join('')
    : '<div class="empty" style="padding-top:38vh"><b>No reels yet</b>Share the first reel and it will play here, full screen.' +
      (CG.on('feature_create_posts') ? '<div class="empty-btns"><button class="primary" data-act="create">Share a reel</button></div>' : '') + '</div>';
  el.innerHTML =
    '<div class="reel-scroll" id="reel-scroll">' + body + '</div>' +
    /* plus hidden with visibility, not removed: the title's measured
       margin is measured FROM it, so the header must not shift */
    '<div class="r-head"><button class="icon-btn" data-act="create" aria-label="Create"' +
      (CG.on('feature_create_posts') && CG.on('reels_show_create_button') ? '' : ' style="visibility:hidden"') + '>' + CG.icon('plus', 28, 1.6) + '</button>' +
    '<span class="t">' + CG.esc(CG.txt('reels_title', 'Reels')) + '</span>' +
    (CG.on('reels_show_friends')
      ? '<span class="f">Friends <span class="fdots">' +
        CG.D.reels.slice(0, 3).map(function (r) { return '<i><img src="' + CG.avatarOf(r.user) + '" alt=""></i>'; }).join('') +
        '</span></span>' : '') + '</div>';

  var scroller = el.querySelector('#reel-scroll');
  /* loop off: reel khatam ho kar ruk jayegi, tap par shuru se (neeche) */
  if (!CG.on('reels_loop_videos')) scroller.querySelectorAll('video').forEach(function (v) { v.loop = false; });
  /* autoplay off: no observer at all, so nothing plays and nothing preloads
     on its own - the poster frame shows and a tap plays / pauses that reel
     (a reel opened by tapping its tile still plays: that tap asked for it) */
  if (CG.on('reels_autoplay')) CG.observeVideos(scroller, 0.6);
  else if (window.IntersectionObserver) {
    /* nothing starts on its own, but a reel you tapped must still stop
       when you scroll away from it - no sound playing off screen */
    var pio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) e.target.pause(); });
    }, {root: scroller, threshold: 0.6});
    scroller.querySelectorAll('video').forEach(function (v) { pio.observe(v); });
  }
  /* tap a video reel to mute / unmute; double tap to like */
  scroller.addEventListener('click', function (e) {
    var v = e.target.closest ? e.target : null;
    if (v && v.tagName === 'VIDEO') {
      if (v.ended) {   /* loop off par khatam hui reel: tap = shuru se chalao */
        v.currentTime = 0;
        var rp = v.play(); if (rp) rp.catch(function () {});
        return;
      }
      if (!CG.on('reels_autoplay')) {
        /* the tap asked for this reel, so it plays with sound (the mute
           tap is the pause tap here, so muted-forever would be a dead end) */
        if (v.paused) { v.muted = false; var pr = v.play(); if (pr) pr.catch(function () {}); }
        else v.pause();
        return;
      }
      v.muted = !v.muted;
      CG.toast(v.muted ? 'Muted' : 'Sound on');
    }
  });
  /* progress bars: dynamic, tap/drag to seek; loading spinner while buffering */
  scroller.querySelectorAll('.reel').forEach(function (r) {
    var v = r.querySelector('video'), bar = r.querySelector('.r-progress'), spin = r.querySelector('.r-loading');
    if (!v) return;   /* no bar (reels_show_progress off) still needs views + spinner below */
    var fill = bar && bar.querySelector('i'), raf = 0;
    function paint() { if (fill) fill.style.width = (v.duration ? Math.min(100, v.currentTime / v.duration * 100) : 0) + '%'; }
    function loop() { if (!fill) return; paint(); if (!v.paused) raf = requestAnimationFrame(loop); }
    v.addEventListener('play', function () { cancelAnimationFrame(raf); loop(); if (spin) spin.hidden = true;
      if (CG.current === 'reels') CG.registerView(r.dataset.reel); });
    v.addEventListener('pause', paint); v.addEventListener('timeupdate', paint);
    v.addEventListener('loadedmetadata', paint); v.addEventListener('seeked', paint);
    v.addEventListener('waiting', function () { if (spin) spin.hidden = false; });
    ['playing','canplay','seeked','loadeddata','pause'].forEach(function (ev) { v.addEventListener(ev, function () { if (spin) spin.hidden = true; }); });
    function seek(e) {
      var b = bar.getBoundingClientRect();
      if (v.duration) v.currentTime = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * v.duration;
      paint();
    }
    if (bar) bar.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); bar.setPointerCapture(e.pointerId); seek(e);
      var mv = function (x) { seek(x); };
      bar.addEventListener('pointermove', mv);
      bar.addEventListener('pointerup', function () { bar.removeEventListener('pointermove', mv); }, {once:true});
    });
  });
  scroller.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('[data-more]');
    if (m) { var c = m.closest('.r-cap'); c.classList.toggle('open'); m.textContent = c.classList.contains('open') ? 'less' : 'more'; }
  });
  scroller.querySelectorAll('.reel').forEach(function (r) { r.dataset.dbl = r.dataset.reel; });
  /* a photo reel has no play event: count it when it is the one on screen */
  if (window.IntersectionObserver) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting && CG.current === 'reels' && !e.target.querySelector('video'))
          CG.registerView(e.target.dataset.reel);
      });
    }, {root:scroller, threshold:0.6});
    scroller.querySelectorAll('.reel').forEach(function (r) { vio.observe(r); });
  }
};
