/* Chaosgram — shared components used by the 5 main pages and supporting views.
   New pages Ammar sends later should reuse these (post card, tile, follow, media). */
/* Admin app-control config, read defensively: CG.brand (js/admin.js) may not
   carry a key yet (old cached config, older server), so a bool is ON unless
   it is exactly false, a text falls back when empty, a number when not > 0.
   With every key at its default the measured look is byte-for-byte the same. */
CG.on = function (k) { return !CG.brand || CG.brand[k] !== false; };
/* Ulta switch (v53): default OFF wala control (comments_newest_first).
   CG.on yahan ghalat hoga - key na ho to wo ON samajhta hai - is liye
   ye sirf tab true hai jab admin ne asal mein on kiya ho. */
CG.opt = function (k) { return !!(CG.brand && CG.brand[k] === true); };
CG.txt = function (k, fb) {
  var v = CG.brand && CG.brand[k];
  return typeof v === 'string' && v.trim() ? v : fb;
};
CG.num = function (k, fb) {
  var n = Number(CG.brand && CG.brand[k]);
  return n > 0 ? Math.floor(n) : fb;
};
CG.media = function (item, cls, attrs) {
  cls = cls || ''; attrs = attrs || '';
  if (item.mediaType === 'video') {
    /* preload=none + poster: chhupi hui / neeche wali videos kuch download
       nahi kartin, frame foran dikhta hai, aur jab IntersectionObserver
       ya tap play karta hai tab hi video load hoti hai. Pehle har video
       metadata ke liye network + decoder pakarti thi. */
    var poster = CG.posterURL(item.src, 'w_720,c_limit,f_auto,q_auto');
    return '<video class="' + cls + '" src="' + item.src + '" loop muted playsinline preload="none"' +
      (poster ? ' poster="' + poster + '"' : '') + ' ' + attrs + '></video>';
  }
  /* feed/detail photo: screen se bari kabhi nahi (1080 = 390 CSS x ~2.8),
     ratio wahi rehta hai, f_auto/q_auto se bytes bohot kam */
  return '<img class="' + cls + '" src="' + CG.cld(item.src, 'w_1080,c_limit,f_auto,q_auto') +
    '" alt="" loading="lazy" decoding="async" ' + attrs + '>';
};
/* Grid tile hamesha ek halki photo hai, kabhi <video> nahi: video ka poster
   frame aata hai. Yehi Search/Profile lag ka sab se bara fix hai. Sirf
   dev (ghair-Cloudinary) video par poster nahi ban sakta, wahan preload=none. */
CG.thumb = function (item, t) {
  var u = CG.thumbURL(item.src, item.mediaType === 'video', t);
  if (!u) return '<video src="' + item.src + '" muted playsinline preload="none"></video>';
  return '<img src="' + u + '" alt="" loading="lazy" decoding="async">';
};

/* ---- Natural media ratio (Ammar, 2026-12-20) -----------------------------
   Every feed/detail photo and video shows in its OWN ratio, full width,
   never stretched and never forced square/long. Only extremes are clamped
   (centre crop via object-fit:cover, exactly like a camera roll would):
     photos      w/h in [0.8 (4:5)   .. 1.91]
     feed videos w/h in [0.5625 (9:16) .. 1.91]
   Inside the clamp the box ratio == the media ratio, so nothing is cropped.
   Dimensions, in priority order: API media_width/media_height -> a
   localStorage cache learned by media URL -> detected from the media itself
   when it loads (then cached, so the next open renders it right first time).
   Until known the box is 4:5 (CSS) — the most common feed shape, so the
   one-time adjustment for old posts is as small as possible.
   NOT applied to: Reels (full-screen cover), Search/Profile grids (uniform
   tiles), stories (full-screen). */
CG.RATIO = {photoMin:0.8, videoMin:9/16, max:1.91};
CG.clampRatio = function (w, h, mediaType, min) {
  w = Number(w); h = Number(h);
  if (!(w > 0) || !(h > 0)) return null;
  if (min == null) min = mediaType === 'video' ? CG.RATIO.videoMin : CG.RATIO.photoMin;
  return Math.min(CG.RATIO.max, Math.max(min, w / h));
};
/* learned dimensions by media URL; small, capped, and never fatal */
CG._dimsKey = 'cg-media-dims-v1';
CG._dims = null;
CG._loadDims = function () {
  if (!CG._dims) {
    CG._dims = {};
    try { CG._dims = JSON.parse(localStorage.getItem(CG._dimsKey) || '{}') || {}; } catch (e) {}
  }
  return CG._dims;
};
CG.cacheDims = function (src, w, h) {
  if (!src || !(w > 0) || !(h > 0)) return;
  var d = CG._loadDims();
  if (d[src] && d[src][0] === w && d[src][1] === h) return;
  delete d[src]; d[src] = [Math.round(w), Math.round(h)];   /* re-insert = newest */
  var keys = Object.keys(d);
  while (keys.length > 400) delete d[keys.shift()];        /* ~60KB worst case */
  try { localStorage.setItem(CG._dimsKey, JSON.stringify(d)); } catch (e) {}
};
CG.dimsFor = function (item) {
  if (!item) return null;
  if (item.mediaWidth > 0 && item.mediaHeight > 0) return [item.mediaWidth, item.mediaHeight];
  var c = item.src && CG._loadDims()[item.src];
  return c && c[0] > 0 && c[1] > 0 ? c : null;
};
CG.ratioFor = function (item) {
  var d = CG.dimsFor(item);
  return d ? CG.clampRatio(d[0], d[1], item.mediaType) : null;
};
/* A feed/detail media box. Known ratio is inlined at render (no jump at all);
   unknown boxes carry data-cg-ratio and are fixed the moment media loads. */
CG.mediaBox = function (item, cls, boxAttrs, mediaAttrs) {
  var r = CG.ratioFor(item);
  return '<div class="' + cls + '" data-cg-ratio="' + (item.mediaType === 'video' ? 'video' : 'image') +
    '" data-cg-src="' + CG.esc(item.src || '') + '"' +
    (r ? ' style="aspect-ratio:' + r.toFixed(6) + '"' : '') +
    (boxAttrs ? ' ' + boxAttrs : '') + '>' + CG.media(item, '', mediaAttrs) + '</div>';
};
/* One global binder for EVERY render path (feed, detail overlay, future
   pages): load/loadedmetadata do not bubble, but they do capture, so two
   capture listeners catch all present and future media. A MutationObserver
   covers the other case — media inserted already complete from cache, whose
   load event may never be seen. */
CG._applyDims = function (src, w, h) {
  if (!(w > 0) || !(h > 0)) return;
  CG.cacheDims(src, w, h);
  Object.keys(CG.items || {}).forEach(function (id) {       /* detail opens right too */
    var it = CG.items[id];
    if (it.src === src && !(it.mediaWidth > 0)) { it.mediaWidth = w; it.mediaHeight = h; }
  });
  document.querySelectorAll('[data-cg-ratio]').forEach(function (box) {
    if (box.dataset.cgSrc !== src) return;
    var r = CG.clampRatio(w, h, box.dataset.cgRatio);
    if (r) box.style.aspectRatio = r.toFixed(6);
  });
};
CG._mediaLoaded = function (el) {
  if (!el || (el.tagName !== 'IMG' && el.tagName !== 'VIDEO')) return;
  var box = el.parentNode;
  if (!box || !box.dataset || !box.dataset.cgRatio) return;  /* only ratio boxes */
  var w = el.tagName === 'IMG' ? el.naturalWidth : el.videoWidth;
  var h = el.tagName === 'IMG' ? el.naturalHeight : el.videoHeight;
  if (w > 0 && h > 0) CG._applyDims(box.dataset.cgSrc, w, h);
};
CG.bindMediaRatios = function (root) {
  (root || document).querySelectorAll('[data-cg-ratio] > img, [data-cg-ratio] > video')
    .forEach(function (el) {
      if (el.tagName === 'IMG' ? el.complete : el.readyState >= 1) CG._mediaLoaded(el);
    });
};
document.addEventListener('load', function (e) { CG._mediaLoaded(e.target); }, true);
document.addEventListener('loadedmetadata', function (e) { CG._mediaLoaded(e.target); }, true);
if (window.MutationObserver) {
  new MutationObserver(function (muts) {
    muts.forEach(function (m) {
      m.addedNodes.forEach(function (n) { if (n.nodeType === 1 && n.querySelectorAll) CG.bindMediaRatios(n); });
    });
  }).observe(document.documentElement, {childList:true, subtree:true});
}
/* Dimensions of a picked file, before upload (EXIF-rotated photos report
   their display size in Chrome; video rotation likewise). Resolves null
   rather than ever blocking an upload. */
CG.fileDims = function (file, url) {
  return new Promise(function (resolve) {
    var done = false;
    function finish(d) { if (!done) { done = true; resolve(d); } }
    setTimeout(function () { finish(null); }, 4000);
    if (file.type.indexOf('video') === 0) {
      var v = document.createElement('video');
      v.muted = true; v.preload = 'metadata';
      v.onloadedmetadata = function () { finish(v.videoWidth ? [v.videoWidth, v.videoHeight] : null); };
      v.onerror = function () { finish(null); };
      v.src = url;
    } else {
      var i = new Image();
      i.onload = function () { finish(i.naturalWidth ? [i.naturalWidth, i.naturalHeight] : null); };
      i.onerror = function () { finish(null); };
      i.src = url;
    }
  });
};

CG.followBtn = function (user) {
  if (user === CG.ME) return '';
  var on = !!CG.follows[user];
  /* feature_follows off: naya Follow nahi dikhega, lekin jis ko pehle se
     follow kiya hai us ka Following rehta hai - unfollow hamesha allowed */
  if (!on && !CG.on('feature_follows')) return '';
  return '<button class="follow' + (on ? ' following' : '') + '" data-act="follow" data-user="' + CG.esc(user) + '">' +
         (on ? 'Following' : 'Follow') + '</button>';
};

CG.likeBtn = function (item, size) {
  if (!CG.on('feature_likes')) return '';
  var on = CG.isLiked(item.id);
  return '<button class="' + (on ? 'liked' : '') + '" data-act="like" data-id="' + item.id + '" data-size="' + (size || 28) +
         '" aria-label="Like">' + CG.icon(on ? 'heartF' : 'heart', size || 28, 1.6) + '</button>';
};
CG.saveBtn = function (item, size, kind) {
  if (!CG.on('feature_saves')) return '';
  var on = CG.isSaved(item.id);
  return '<button data-act="save" data-id="' + item.id + '" data-size="' + (size || 27) + '"' + (kind ? ' data-bm="' + kind + '"' : '') + ' aria-label="Save">' +
         CG.icon(kind === 'p' ? (on ? 'bookmarkPF' : 'bookmarkP') : (on ? 'bookmarkF' : 'bookmark'), size || 27, 1.6) + '</button>';
};

/* Action row (light reference 2026-12-20): like, comment, repost, share with
   counts BESIDE the icons (4.4K / 52 / 88 / 221), bookmark far right.
   0 = no number. No separate "X likes" line anywhere. */
CG.postActions = function (p, posts, home) {  /* posts = Posts-page measured glyphs only; home = the Home feed card */
  /* home_show_counts off drops the count spans themselves (Home only - the
     Posts page and post detail keep theirs), so a later paintCounts has
     nothing to write a number back into */
  var counts = !home || CG.on('home_show_counts');
  function cnt(kind, n) { return counts ? '<span class="cnt" data-' + kind + '-count="' + p.id + '">' + CG.countText(n) + '</span>' : ''; }
  var liked = CG.isLiked(p.id);
  return '<div class="actions">' +
    (CG.on('feature_likes')
      ? '<button class="' + (liked ? 'liked' : '') + '" data-act="like" data-id="' + p.id + '" data-size="27" aria-label="Like">' +
          CG.icon(liked ? 'heartF' : 'heart', 27, 1.7) + cnt('like', p.likes) + '</button>' : '') +
    (CG.on('feature_comments')
      ? '<button data-act="comments" data-id="' + p.id + '" aria-label="Comments">' + CG.icon(posts ? 'commentP' : 'comment', 26, 1.7) + cnt('comment', p.comments) + '</button>' : '') +
    (CG.on('feature_reposts')
      ? '<button class="' + (p.reposted ? 'reposted' : '') + '" data-act="repost" data-id="' + p.id + '" data-size="26" aria-label="Repost">' +
          CG.icon('repost', 26, p.reposted ? 2.2 : 1.7) + cnt('repost', p.reposts) + '</button>' : '') +
    (CG.on('feature_shares')
      ? '<button data-act="share" data-id="' + p.id + '" aria-label="Share">' + CG.icon('send', 26, 1.7) + cnt('share', p.shares) + '</button>' : '') +
    '<span class="sp"></span>' + CG.saveBtn(p, 25, posts ? 'p' : null) + '</div>';
};
CG.commentsLabel = function (n) {
  return n ? 'View all ' + CG.fmt(n) + (n === 1 ? ' comment' : ' comments') : 'Add a comment…';
};
/* the dim line under the caption; on Home with counts off it carries no
   number either, just the way into the comments */
CG.commentsDim = function (n, home) {
  return home && !CG.on('home_show_counts')
    ? (n ? 'View comments' : 'Add a comment…') : CG.commentsLabel(n);
};
CG.postMeta = function (p, home) {
  /* home_show_* (v53) sirf Home feed par lagte hain; post detail (home
     nahi) par caption / comments line / time hamesha waisi hi rehti hai */
  return '<div class="post-meta">' +
    (p.caption && (!home || CG.on('home_show_caption'))
      ? '<div class="cap"><b>' + CG.esc(p.user) + '</b> ' + CG.esc(p.caption) + '</div>' : '') +
    (CG.on('feature_comments') && (!home || CG.on('home_show_comments_line'))
      ? '<button class="dim" data-act="comments" data-id="' + p.id + '">' +
          CG.commentsDim(p.comments, home) + '</button>' : '') +
    (!home || CG.on('home_show_timestamp')
      ? '<div class="time">' + CG.esc(CG.longTime(p.created_at)) + '</div>' : '') + '</div>';
};

/* Home feed post (Ammar, 2026-12-21, v54): SAARI posts - photo aur video
   dono - par wahi clean header media ke upar OVERLAY hai, jo pehle sirf
   video par tha. Home par alag white header row ab bilkul nahi hai.
   Wajah jo live par white row dikh raha tha: yahan shart thi
   mediaType === 'video' ? overlay : white row, aur /feed sirf kind='post'
   deta hai jab ke video upload default reel banta hai - yani Home ki
   posts aam taur par photos thin, is liye har post par white row aata tha.
   Video wala rasta khud theek tha (API media_type bhejta hai, cache
   mediaType sambhalta hai); ab wo shart hi khatam hai, to cached aur API
   dono data par har Home post par overlay aayega. Media ki kisam sirf
   media element / ratio / autoplay ke liye rehti hai (store.js usay
   normalize bhi karta hai agar field ghayab ho).
   CLEAN overlay, jaisa manzoor hua tha: no white row, no white circle/halo
   behind the avatar, name or blue tick (see the .post-head.ov rules in
   styles.css), masked gradient ring with a truly transparent gap, white
   name, transparent Follow pill, white 2-line menu (left-aligned, top
   line lambi), aur sirf ek subtle top shade taake halki photo par bhi
   white name parha jaye. Same measured geometry (O35 ring x10, name x53,
   Follow pill 70x29.5), same working taps: profile, follow, menu,
   double-tap like on the media, natural ratio, v53 autoplay/muted
   toggles. No audio/sub line. WA0022: a Follow pill sits before the menu
   ONLY when the author is not followed. It is the real backend follow
   (CG.toggleFollow): the pill flips to Following on tap, and on the next
   load it is gone.
   SIRF Home: CG.postCard sirf js/pages/home.js bulata hai. Posts scroll
   page (CG._postsItem), profile aur detail apna purana header rakhte hain. */
CG.postCard = function (p) {
  var follow = CG.on('home_show_follow_pill') && CG.on('feature_follows') && p.user !== CG.ME && !CG.follows[p.user]
    ? '<button class="follow post-follow" data-act="follow" data-user="' + CG.esc(p.user) + '">Follow</button>' : '';
  /* 2026-12-28 Ammar screenshot: name/Follow ke peeche solid dark header
     strip hai (media ke upar transparent overlay nahi), audio line ke sath.
     Strip media se pehle apni jagah par hai, rang #0c0f14 sampled. */
  var audio = p.mediaType === 'video'
    ? '<div class="sub">' + CG.icon('note1', 13, 1.4) + '<span>' + CG.esc(p.user) + ' \u00b7 Original audio</span></div>' : '';
  var head = '<div class="post-head ov"><div class="ring" data-act="user" data-user="' + CG.esc(p.user) + '"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
      '<div class="uwrap" data-act="user" data-user="' + CG.esc(p.user) + '"><div class="u">' + CG.esc(p.user) + CG.verified(p.user) + '</div>' + audio + '</div>' +
      follow +
      '<button class="icon-btn" data-act="menu" data-id="' + p.id + '" aria-label="More options">' + CG.icon('linesHome', 24, 1.5) + '</button></div>';
  var media = CG.mediaBox(p, 'post-media', 'data-dbl="' + p.id + '"');
  return '<article class="post" data-post="' + p.id + '">' + head +
    '<div class="post-media-wrap">' + media + '</div>' +
    CG.postActions(p, false, true) + CG.postMeta(p, true) + '</article>';
};

/* 3-column grid tile (Search + Profile): 128.5 x 172, gap 2.2.
   WA0020 re-measured 2026-12-20: Search reel tiles have NO play badge
   top-right (all 12 visible tiles checked) - only eye + count bottom
   left. Ammar 2026-12-20: Search shows eye + quantity on EVERY tile,
   post or reel, 0 included (opts.viewsAlways); other grids keep the
   reel-only, >0 overlay. The play badge stays
   opt-in for Profile, whose own reference does show it. The bottom
   shade likewise only exists under a views overlay / caption, so
   plain photos are not darkened. Centre crop = object-fit:cover. */
/* Posts scroll page lists: a grid registers its items in grid order and
   each tile carries the list key, so tapping one opens the continuous
   Posts list landed on that post (Ammar's recording, 2026-12-20). */
CG._postLists = {}; CG._postListSeq = 0;
CG.registerPostList = function (items) {
  var k = 'pl' + (++CG._postListSeq);
  CG._postLists[k] = (items || []).slice();
  var keys = Object.keys(CG._postLists);
  while (keys.length > 8) delete CG._postLists[keys.shift()];
  return k;
};
CG.tile = function (item, opts) {
  opts = opts || {};
  /* hideViews must win over the reel-only default below, or a grid with
     views switched off would still number its reels */
  var views = opts.hideViews ? null
            : opts.viewsAlways ? CG.tileViews(item.viewCount || 0)
            : opts.reelViews && item.kind === 'reel' ? CG.tileViews(item.viewCount || 0)
            : item.kind === 'reel' && item.viewCount > 0 ? CG.tileViews(item.viewCount) : null;
  var act = opts.postsList ? 'posts' : opts.reelNav && item.kind === 'reel' ? 'open-reel' : 'detail';
  return '<button class="tile' + (opts.cls ? ' ' + opts.cls : '') + '" data-act="' + act + '" data-id="' + item.id + '"' +
    (opts.postsList ? ' data-list="' + opts.postsList + '"' : '') + '>' + CG.thumb(item, opts.thumb) +
    (views || (opts.caption && item.caption) ? '<div class="shade"></div>' : '') +
    (opts.play ? '<span class="playic">' + CG.icon('playBadge', 24, 1.8) + '</span>' : '') +
    (opts.caption && item.caption ? '<div class="cap">' + CG.esc(item.caption) + '</div>' : '') +
    (views ? '<div class="views">' + CG.icon('eyeV', 12.5, 1.8) + '<span>' + CG.esc(views) + '</span></div>' : '') +
    '</button>';
};

/* Reel tile -> the Reels player, landed on that reel (not a detail page).
   A reel found in Explore/search may not be in the loaded reels list yet,
   so it is put at the front and the page re-rendered first. */
CG.openReel = function (id) {
  var it = CG.findItem(id); if (!it) return;
  if (!CG.D.reels.some(function (r) { return String(r.id) === String(id); })) {
    CG.D.reels.unshift(it);
    CG.pages.reels(document.getElementById('page-reels'));
  }
  if (CG.go) CG.go('#/reels'); else location.hash = '#/reels';
  var sec = document.querySelector('#page-reels .reel[data-reel="' + id + '"]');
  var sc = document.getElementById('reel-scroll');
  if (sec && sc) {
    sc.scrollTop = sec.offsetTop;
    var v = sec.querySelector('video');
    if (v) { var p = v.play(); if (p) p.catch(function () {}); }
  }
};

/* One view per item per app session, registered when a reel is
   actually playing in the Reels player or a post detail is opened. Silent on any failure (older API
   without the endpoint, offline) - a view count must never break playback.
   The local count is updated from the server's answer when it gives one,
   so the Explore eye appears without a reload. */
CG._viewedReels = CG._viewedReels || {};
CG.registerView = function (id, source) {
  var _it = CG.findItem(id);
  if (_it) CG._lastViewed = {id:id, user:_it.user, at:Date.now()};
  if (!id || CG._viewedReels[id]) return;
  source = source || ({reels:'reels', search:'explore', profile:'profile', home:'home'})[CG.current] || 'unknown';
  CG._viewedReels[id] = true;               /* debounce first: play fires often */
  try {
    CG.api('/posts/' + encodeURIComponent(id) + '/view', {method:'POST', body:{source:source}})
      .then(function (j) {
        var it = CG.findItem(id); if (!it || !j) return;
        var n = j.views_count !== undefined ? j.views_count
              : j.view_count !== undefined ? j.view_count
              : j.post && (j.post.views_count !== undefined ? j.post.views_count : j.post.view_count);
        if (n !== undefined && n !== null) {
          it.viewCount = Math.max(it.viewCount || 0, Number(n) || 0); /* views only grow */
          it.views = it.viewCount > 0 ? CG.compact(it.viewCount) : null;
        }
      })
      .catch(function () {});
  } catch (e) {}
};

CG.empty = function (title, text) {
  return '<div class="empty"><b>' + CG.esc(title) + '</b>' + CG.esc(text) + '</div>';
};

/* A screen opened on top (View insights, a profile, chat...) must silence the
   video underneath, and coming back must start it again by itself.
   Covered = not inside the top full screen of #overlay. Bottom sheets
   (comments, menus) do not cover. Only a video that WAS playing resumes, so
   one the user paused stays paused. */
CG._coverTop = function () {
  var o = document.getElementById('overlay'), top = null;
  if (!o || o.hidden) return null;
  Array.prototype.forEach.call(o.children, function (c) {
    if (!c.matches('.scrim,.sheet,.sheet-layer')) top = c;
  });
  return top;
};
CG._syncCovered = function () {
  var top = CG._coverTop();
  document.querySelectorAll('.page video, #overlay video').forEach(function (v) {
    if (top && !top.contains(v)) {
      if (!v.paused) { v._cgHeld = true; v.pause(); }
      return;
    }
    if (!v._cgHeld) return;
    v._cgHeld = false;
    var r = v.getBoundingClientRect(), shown = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (!r.height || shown < Math.min(r.height, innerHeight) * 0.3) return;   /* other tab, or scrolled away */
    var p = v.play();
    if (p) p.catch(function (err) {
      if (err && err.name === 'NotAllowedError' && !v.muted) { v.muted = true; var q = v.play(); if (q) q.catch(function () {}); }
    });
  });
};
(function () {
  var o = document.getElementById('overlay');
  if (o && window.MutationObserver) new MutationObserver(CG._syncCovered).observe(o, {childList:true, attributes:true, attributeFilter:['hidden']});
  /* a late start (slow load, notification play button) while covered: hold it too */
  document.addEventListener('play', function (e) {
    var v = e.target, top = CG._coverTop();
    if (top && v.tagName === 'VIDEO' && v.closest('.page, #overlay') && !top.contains(v)) { v._cgHeld = true; v.pause(); }
  }, true);
})();

/* Autoplay videos that are in view, pause the rest (feed + reels) */
CG.observeVideos = function (root, threshold) {
  var vids = root.querySelectorAll('video');
  if (!vids.length || !window.IntersectionObserver) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        var v = e.target, p = v.play();
        if (p) p.catch(function (err) {
          /* awaaz wali autoplay (home_videos_muted off) browser pehli dafa
             rok sakta hai: video khari na rahe, mute chala do - tap se
             awaaz aa jayegi. Muted videos (default) yahan aati hi nahi. */
          if (err && err.name === 'NotAllowedError' && !v.muted) {
            v.muted = true;
            var again = v.play(); if (again) again.catch(function () {});
          }
        });
      }
      else e.target.pause();
    });
  }, {root: root.classList.contains('reel-scroll') ? root : null, threshold: threshold || 0.55});
  vids.forEach(function (v) { io.observe(v); });
  /* qareeb aane wali video pehle se buffer kar lo, taake scroll par foran
     chale - door wali aur chhupi hui videos phir bhi kuch load nahi kartin */
  var near = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.preload = 'auto'; near.unobserve(e.target); } });
  }, {root: root.classList.contains('reel-scroll') ? root : null, rootMargin: '700px 0px'});
  vids.forEach(function (v) { near.observe(v); });
};

/* Blue verified tick. ONLY the Home feed post header for now — Ammar was
   explicit (2026-12-20): "jahan maine kaha hai wahan hi karna hai", so no
   badge on profile / search / comments / inbox / reels / detail until he
   asks for those pages. The backend already returns the flag everywhere.
   Measured: 14px box (glyph O12.8), 5px after the username, centred on the
   name's glyph box. */
CG.VERIFIED = CG.VERIFIED || {};  /* filled ONLY from an API verified flag — never faked */
/* variant 'white' = Reels (Ammar WA0009, 2026-12-20): on video the seal is
   WHITE (sampled ~#f4f4f2) with a dark/black tick inside, never blue;
   measured 21px on the 716px shot = O11.4 CSS, 5.4 after the name.
   Home feed keeps the blue #0099ff seal with white tick. */
CG.verified = function (user, variant) {
  if (!CG.on('show_verified_ticks') || !CG.VERIFIED[user]) return '';
  var white = variant === 'white';
  return '<span class="vbadge' + (white ? ' white' : '') + '" role="img" aria-label="Verified">' +
         CG.icon('verified', white ? 13 : 14, 1.8) + '</span>';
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
