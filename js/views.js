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
  if (!o.hidden && o.querySelector('.sheet-layer, .posts-layer')) {
    var layers = o.querySelectorAll('.sheet-layer, .posts-layer');
    layers[layers.length - 1].remove();  // Back closes only the top layer
    try { history.pushState({cgOverlay:1}, ''); } catch (err) {}
    return;
  }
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
  var o = document.getElementById('overlay');
  if (!o.hidden && o.querySelector('.full, .posts-layer')) {
    /* a sheet over a full screen (comments/menu/insights over Posts or a
       profile) must not destroy the screen under it or its scroll */
    var layer = document.createElement('div');
    layer.className = 'sheet-layer';
    layer.innerHTML = '<div class="scrim" data-act="close"></div><div class="sheet"><div class="grab"></div>' + inner + '</div>';
    o.appendChild(layer);
    return layer;
  }
  return CG.openOverlay('<div class="scrim" data-act="close"></div><div class="sheet"><div class="grab"></div>' + inner + '</div>');
};
CG.fullView = function (title, body, extra) {
  return CG.openOverlay('<div class="full"><div class="bar">' +
    '<button class="icon-btn" data-act="close" aria-label="Back">' + CG.icon('back', 26, 1.8) + '</button>' +
    '<div class="title">' + title + '</div>' + (extra || '') + '</div>' + body + '</div>');
};

/* ---------- create: own photo / video -> real upload ---------- */
CG._createKind = null;
/* v53: file kis kis cheez mein badal sakti hai - ek hi jagah, taake sheet,
   Post/Reel/Story switch aur asal upload kabhi alag alag baat na karein.
   Default teeno (jo feature on ho), bilkul pehle jaisa. */
CG._createKinds = function () {
  var k = [];
  if (CG.on('feature_create_posts') && CG.on('create_show_post_option')) k.push('post');
  if (CG.on('feature_create_posts') && CG.feat('reels') && CG.on('create_show_reel_option')) k.push('reel');
  if (CG.feat('stories') && CG.on('create_show_story_option')) k.push('story');
  return k;
};
CG.openCreate = function (kind) {
  if (kind !== 'story' && !CG.on('feature_create_posts')) {
    CG.toast('Posting is off right now'); return;
  }
  /* Your story se aya aur story banana band hai, ya teeno options band hain:
     saaf batao, khali sheet ya chup chaap post kabhi nahi */
  if ((kind && CG._createKinds().indexOf(kind) < 0) || !CG._createKinds().length) {
    CG.toast(kind === 'story' ? 'Stories are off right now' : 'Posting is off right now'); return;
  }
  CG._createKind = kind || null;
  CG.sheet('<h2>' + (kind === 'story' ? 'Your story' : 'Create') + '</h2>' +
    '<button class="drop" id="pick-media">' + CG.icon('image', 40, 1.4) +
    '<b>Add your photo or video</b>Choose from your device, then share it as a post, a reel or a story.</button>' +
    (kind || !CG.feat('highlights') ? '' : '<button class="menu-row" data-act="highlight-new">' + CG.icon('plus', 23, 1.7) + ' New highlight</button>'));
  document.getElementById('pick-media').onclick = function () { document.getElementById('media-input').click(); };
};

CG.createForm = function (file) {
  if (file.size > CG.num('upload_max_mb', 100) * 1024 * 1024) {
    CG.toast('File bohot bari hai — max ' + CG.num('upload_max_mb', 100) + ' MB');
    return;
  }
  var isVideo = file.type.indexOf('video') === 0;
  var kinds = CG._createKinds();
  if (!kinds.length) { CG.toast('Posting is off right now'); return; }
  /* jo manga tha wahi, agar wo option on hai; warna video ko reel, photo ko
     post, aur wo bhi band ho to jo pehla option bacha hai. Posting off par
     kinds mein sirf story hoti hai, to Your story se ayi file story hi
     rahegi - switch use post nahi bana sakta. */
  var kind = CG._createKind;
  if (kinds.indexOf(kind) < 0) kind = isVideo && kinds.indexOf('reel') >= 0 ? 'reel'
    : kinds.indexOf('post') >= 0 ? 'post' : kinds[0];
  CG._createKind = null;
  var url = URL.createObjectURL(file);
  CG.sheet('<h2>New ' + (isVideo ? 'video' : 'photo') + '</h2>' +
    '<div class="preview" id="up-preview">' + (isVideo
      ? '<video src="' + url + '" controls playsinline muted></video>'
      : '<img src="' + url + '" alt="">') + '</div>' +
    '<div class="seg" id="kind-seg">' +
    (kinds.indexOf('post') >= 0 ? '<button data-kind="post">Post</button>' : '') +
    (kinds.indexOf('reel') >= 0 ? '<button data-kind="reel">Reel</button>' : '') +
    (kinds.indexOf('story') >= 0 ? '<button data-kind="story">Story</button>' : '') + '</div>' +
    '<div class="field" id="cap-field"><label>CAPTION</label><textarea id="cap" rows="2" maxlength="' + CG.num('caption_limit', 10000) + '" placeholder="Write a caption…"></textarea></div>' +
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
    if (caption.length > CG.num('caption_limit', 10000)) {
      btn.disabled = false; btn.textContent = 'Share';
      CG.toast('Caption max ' + CG.num('caption_limit', 10000) + ' characters');
      return;
    }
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

/* ---------- Posts scroll page (Phase 2, Ammar's recording 2026-12-20) ----
   Profile grid thumbnail -> that post opens, and scrolling continues
   through every post in grid order, one after another. Measured from his
   1080px screenshots (scale 390/1080 = .3611): white header h~52 (arrow
   glyph 15 at x20, "Posts" cap 13 = 18px, x67), header SCROLLS AWAY with
   the content (frames 70s vs 73s+ of the recording) and there is NO
   bottom nav. Video: overlay on the media (avatar O34 x11 +9 from media
   top, username x55, audio line under it, 2-line menu right, mute glyph
   14x11 bottom-right). Own post: eye + views + "View insights" and a
   blue Boost post button (103.6x31.8, #4e61ec sampled, 16 from right),
   hairline, then the measured action row, caption 14/19 with "... more",
   grey date, ~19px air to the next post. Photos keep the feed's white
   header row above the media (no audio line to overlay). */
/* Sound ON by default (Ammar, WA0021): plain filled white speaker + two
   sound arcs, bottom-right, on the reference's very light translucent
   grey circle (Ammar 2026-12-20; see .posts-mute) - no shadow.
   Muted keeps the plain speaker-x glyph that was already set up. */
CG._postsMuted = false;
/* Shapes redrawn 2026-12-20 from the reference pixels (Ammar: the inside
   icons did not match). The old glyph had a small body (36-38% of the
   height) and a long cone. Reference: UNMUTE (WA0021) is a compact SOLID
   speaker - tall body about half the height, short steep cone, straight
   right edge - with two thick arcs sitting close to it. MUTE (WA0018,
   glyph 14.4x11.9 CSS) is the same speaker as a HOLLOW outline (stroke
   ~1.45, body 6.1 of 11.9 tall, straight right edge) plus a thick small x
   to its right. Coordinates below are CSS px inside the 25px circle. */
CG._postsSoundIcon = function () {
  if (CG._postsMuted) return '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path stroke-width="1.45" d="M2.7 6.5v5h2.7l3.1 2.7V3.8L5.4 6.5Z"/>' +
    '<path stroke-width="1.5" d="m12.1 7.4 3.2 3.2M15.3 7.4l-3.2 3.2"/></svg>';
  return '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">' +
    '<path fill="#fff" d="M3.2 6.7v4.6c0 .4.3.7.7.7h1.4l2.7 2.2c.4.3 1 .1 1-.5V4.3c0-.6-.6-.8-1-.5L5.3 6H3.9c-.4 0-.7.3-.7.7Z"/>' +
    '<path fill="none" stroke="#fff" stroke-width="1.35" stroke-linecap="round" d="M10.6 7a3 3 0 0 1 0 4M12.6 5.9a5 5 0 0 1 0 6.2"/></svg>';
};
CG.postsDate = function (iso) {
  if (!iso) return '';
  var d = new Date(iso), s = (Date.now() - d.getTime()) / 1000;
  if (s < 604800) return CG.timeAgo(iso);           /* recent: 2 h ago */
  var out = d.toLocaleDateString('en-GB', {day:'numeric', month:'short'});
  return d.getFullYear() === new Date().getFullYear() ? out : out + ' ' + d.getFullYear();
};
CG._postsCaption = function (p) {
  if (!p.caption) return '';
  var long = p.caption.length > 165;
  var shown = long ? p.caption.slice(0, 142).replace(/\s+\S*$/, '') : p.caption;
  return '<div class="cap"><b>' + CG.esc(p.user) + '</b> <span class="cap-t">' + CG.esc(shown) + '</span>' +
    (long ? '<button class="cap-more" data-more="' + p.id + '">... more</button>' : '') + '</div>';
};
CG._postsItem = function (p) {
  var video = p.mediaType === 'video';
  var head = video ? '' :
    '<div class="post-head"><div class="ring" data-act="user" data-user="' + CG.esc(p.user) + '"><img src="' + CG.avatarOf(p.user) + '" alt=""></div>' +
      '<div class="u" data-act="user" data-user="' + CG.esc(p.user) + '">' + CG.esc(p.user) + '</div>' +
      '<button class="icon-btn" data-act="menu" data-id="' + p.id + '" aria-label="More options">' + CG.icon('lines', 24, 1.8) + '</button></div>';
  var overlay = video ?
    '<div class="posts-ov"><img class="posts-ava" src="' + CG.avatarOf(p.user) + '" alt="" data-act="user" data-user="' + CG.esc(p.user) + '">' +
      '<div class="posts-who"><div class="posts-user" data-act="user" data-user="' + CG.esc(p.user) + '">' + CG.esc(p.user) + '</div>' +
      '<div class="posts-audio">' + CG.icon('music', 11, 2.2) + '<span>' + CG.esc(p.user) + ' · ' + CG.esc(p.audio || 'Original audio') + '</span></div></div>' +
      '<button class="icon-btn posts-menu" data-act="menu" data-id="' + p.id + '" aria-label="More options">' + CG.icon('lines', 24, 1.8) + '</button></div>' +
    '<button class="posts-mute" data-mute="' + p.id + '" aria-label="Sound">' + CG._postsSoundIcon() + '</button>' : '';
  var insights = p.own && CG.on('posts_show_views_row') && (CG.feat('insights') || CG.feat('boost')) ?
    '<div class="posts-insights">' +
      (CG.feat('insights') ? '<button class="posts-views" data-act="insights" data-id="' + p.id + '">' +
        CG.icon('eye', 16.5, 2) + '<span><span data-views-count="' + p.id + '">' + CG.compact(p.viewCount || 0) + '</span> · View insights</span></button>' : '<span></span>') +
      (CG.feat('boost') ? '<button class="posts-boost" data-act="boost" data-id="' + p.id + '">' +
        CG.esc(CG.txt('boost_button_text', 'Boost post')) + '</button>' : '') + '</div>' : '';
  return '<article class="post posts-item" data-post="' + p.id + '">' + head +
    '<div class="posts-media-wrap">' + CG.mediaBox(p, 'post-media', 'data-dbl="' + p.id + '"') + overlay + '</div>' +
    insights + CG.postActions(p, true) +
    '<div class="post-meta posts-meta">' + (CG.on('posts_show_caption') ? CG._postsCaption(p) : '') +
      (CG.on('posts_show_timestamp')
        ? '<div class="posts-date">' + CG.esc(CG.postsDate(p.created_at)) + '</div>' : '') + '</div></article>';
};
CG.openPosts = function (items, id) {
  items = (items || []).filter(Boolean);
  if (!items.length) return;
  /* every Posts open starts the way the admin set it: sound ON by default */
  CG._postsMuted = !CG.on('posts_default_sound');
  var html = '<div class="full posts-full"><div class="scroll posts-scroll">' +
    '<div class="posts-head"><button class="icon-btn" data-act="posts-back" aria-label="Back">' + CG.icon('back', 23.5, 1.8) + '</button>' +
    '<div class="posts-title">Posts</div></div>' +
    items.map(CG._postsItem).join('') + '<div class="posts-end"></div></div></div>';
  var o = document.getElementById('overlay'), root;
  if (!o.hidden && o.querySelector('.full')) {
    /* over another person's profile: Back must land back on that profile,
       same scroll, so the profile stays alive underneath */
    root = document.createElement('div');
    root.className = 'posts-layer'; root.innerHTML = html;
    o.appendChild(root);
  } else root = CG.openOverlay(html);
  var sc = root.querySelector('.posts-scroll');
  var target = sc.querySelector('[data-post="' + id + '"]');
  if (target && items[0] && String(items[0].id) !== String(id)) sc.scrollTop = target.offsetTop;
  function paintSound() {
    sc.querySelectorAll('[data-mute]').forEach(function (b) {
      b.innerHTML = CG._postsSoundIcon();
      b.setAttribute('aria-label', CG._postsMuted ? 'Unmute' : 'Mute');
    });
  }
  function playPostsVideo(v) {
    if (!v) return;
    v.muted = CG._postsMuted;
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function (err) {
      /* Browsers may refuse sound before enough interaction. Never leave a
         frozen video or a lying icon: fall back to muted playback, show the
         muted glyph, and one tap on it (a real gesture) turns sound on. */
      if (err && err.name === 'NotAllowedError' && !CG._postsMuted) {
        CG._postsMuted = true;
        sc.querySelectorAll('video').forEach(function (x) { x.muted = true; });
        paintSound();
        var again = v.play(); if (again && again.catch) again.catch(function () {});
      }
    });
  }
  /* Start the tapped post right here, still inside the thumbnail tap, so
     Chrome's user-activation can allow sound instead of waiting for the
     IntersectionObserver. */
  if (target && CG.on('posts_autoplay_videos')) playPostsVideo(target.querySelector('video'));
  /* caption "... more" expands in place */
  sc.addEventListener('click', function (e) {
    var m = e.target.closest('[data-more]');
    if (m) {
      var p = CG.findItem(m.dataset.more);
      if (p) { m.parentNode.querySelector('.cap-t').textContent = p.caption; m.remove(); }
      return;
    }
    var mu = e.target.closest('[data-mute]');
    if (mu) {
      CG._postsMuted = !CG._postsMuted;
      sc.querySelectorAll('video').forEach(function (v) { v.muted = CG._postsMuted; });
      paintSound();
      if (!CG._postsMuted) {          /* this tap is a real gesture: sound may start */
        var art = mu.closest('.posts-item'), cur = art && art.querySelector('video');
        playPostsVideo(cur);
      }
      return;
    }
    if (e.target.tagName === 'VIDEO') {
      var v = e.target;
      if (v.paused) playPostsVideo(v); else v.pause();
    }
  });
  /* autoplay the video in view (sound on by default), pause the rest, count
     real views. Autoplay off (v53): view phir bhi asal ginti hai - post
     samne ayi hai - lekin video sirf tap par chalti hai (upar wala click),
     aur scroll karne par ruk jati hai. */
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var art = en.target, v = art.querySelector('video');
        if (en.isIntersecting) {
          CG.registerView(art.dataset.post, 'profile');
          if (CG.on('posts_autoplay_videos')) playPostsVideo(v);
        } else if (v) v.pause();
      });
    }, {root: sc, threshold: 0.35});
    sc.querySelectorAll('.posts-item').forEach(function (a) { io.observe(a); });
  } else CG.registerView(id, 'profile');
};
CG.openBoost = function () {
  CG.sheet('<h2>' + CG.esc(CG.txt('boost_button_text', 'Boost post')) + '</h2>' +
    '<p class="sheet-note" style="margin-top:0">Boost jald aa raha hai. Abhi Chaosgram mein paid ads system nahi hai, is liye koi payment nahi li jayegi. Jab ye feature ready hoga, yahin se post zyada logon tak pohncha sako ge.</p>' +
    '<button class="ghost" data-act="close">Theek hai</button>');
};

/* ---------- Professional dashboard + highlights (WA0022, 2026-12-20) ----
   Card measured 702px scale .5556: x12, h59, #f0f0f0, r~10, text x25;
   New circle O71 x12 thin outline, plus glyph ~19, label 12 under it.
   Dashboard numbers come from GET /me/dashboard (real DB totals;
   views_30d = distinct viewer/post views touched in 30 days, because
   post_views keeps one row per viewer+post). Highlights are saved on this
   phone per username for now (no backend table yet) -- the circle, name
   and chosen posts persist and open as a Posts list. */
CG.loadDashboard = function () {
  if (CG._dashboard) return Promise.resolve(CG._dashboard);
  return CG.api('/me/dashboard').then(function (j) {
    CG._dashboard = j.dashboard || null; return CG._dashboard;
  }).catch(function () { return null; });
};
/* Your dashboard PAGE (Ammar WA0050, 2026-12-21; 716px scale .5447, status
   bar ~44 taken off, dark reference in his light theme): header h52 (back
   ink x15.3, title x66.5, share x311.6, info O21.2 x354.1), 4 equal tabs
   h40 with the active underline inset 10 (ref 9.8-87.7), Summary + period,
   cards x14.7/375.3 r12 gap11 - Views 197.2x190.1 with the magenta daily
   chart (ref ink x30-196.1, y276.7-339.9), Followers/Net 152.5x89.3 gap
   11.5 - a 10px section band (ref y394-404), Tools + chevron, 3x2 cards
   114.4x77.4 gap9.3 r12, labels +12, glyphs bottom-left, green check O13.6
   sampled #31bf73. Light: white page, #f2f2f2 cards (ref #25282d on
   #0c0f14), black text. "Chaosgram" where his screenshot names another
   company. ALL numbers real (GET /me/dashboard?days=): views + previous
   period + daily chart from view events, followers, net = new follows
   (unfollows are not tracked - the info sheet says so plainly). The period
   selector really reloads 7/30/90. All 4 tabs built 2026-12-21 (see tabs comment below);
   unbuilt tools say coming soon honestly. */
CG.openDashboard = function () {
  var days = 30, tab = 'home', data = null;
  var o = CG.openOverlay('<div class="full db-full">' +
    '<div class="db-head"><button class="icon-btn" data-act="close" aria-label="Back">' + CG.icon('backD', 29, 1.45) + '</button>' +
      '<div class="db-title">' + CG.esc(CG.txt('profile_dashboard_text', 'Your dashboard')) + '</div><span class="sp"></span>' +
      '<button class="icon-btn" id="db-share" aria-label="Share">' + CG.icon('share', 26, 1.6) + '</button>' +
      '<button class="icon-btn" id="db-info" aria-label="About these numbers">' + CG.icon('info', 24.5, 1.7) + '</button></div>' +
    '<div class="db-tabs" id="db-tabs">' + [['home','Home'],['performance','Performance'],['content','Content'],['audience','Audience']]
      .filter(function (t) {
        return t[0] === 'home' ||
          (t[0] === 'performance' ? CG.on('yourdash_show_performance')
           : t[0] === 'content' ? CG.on('yourdash_show_content')
           : CG.on('yourdash_show_audience'));
      }).map(function (t) {
        return '<button data-dbtab="' + t[0] + '"' + (t[0] === 'home' ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
    '<div class="scroll db-scroll" id="db-body"></div></div>');
  var body = o.querySelector('#db-body');
  function dateText(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00Z');
    return d.getUTCDate() + ' ' + ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()];
  }
  function pct(now, before, vs) {
    if (!before) return now ? 'No earlier data' : '0% vs ' + dateText(vs);
    var v = (now - before) / before * 100;
    return (v > 0 ? '+' : '') + v.toFixed(1).replace(/\.0$/, '') + '% vs ' + dateText(vs);
  }
  function chart(daily) {
    var W = 166, H = 77, max = 0;
    daily.forEach(function (x) { max = Math.max(max, x.views); });
    var pts = daily.map(function (x, i) {
      var px = daily.length > 1 ? i * (W - 2) / (daily.length - 1) + 1 : W / 2;
      var py = max ? H - 3 - x.views / max * (H - 10) : H - 3;
      return px.toFixed(1) + ',' + py.toFixed(1);
    }).join(' ');
    return '<svg class="db-chart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="' + pts + '" fill="none" stroke="#cc39cf" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
  }
  var TOOLS = [
    ['status','Account Status','<span class="db-green">' + CG.icon('checkF', 17.5, 1.8) + '</span>'],
    ['ads','Ad tools', CG.icon('trend', 15, 1.9)],
    ['money','Monetisation', CG.icon('money', 16, 1.7)],
    ['recap','Monthly recap', CG.icon('recap', 19, 1.8)],
    ['competitive','Competitive insights', '<span class="db-tool-sub">Chaosgram</span>'],
    ['scheduled','Scheduled content', CG.icon('calendar', 17, 1.7)]];
  /* Performance / Content / Audience (WA0041/47, WA0051/42, WA0049/44/46/48/43,
     all 716px .5447, dark -> light): metric cards 139.4x89.3 gap11 in a
     horizontal scroll, selected = 2px outline (black on light), magenta
     #cc39cf chart x51-372 with y labels, 10px band, section headings 15/700
     + info, legend dots, stacked bars x15-317 h8.5 pitch ~46.5 (magenta +
     #e688de, track #ededed), outline pills h37, profile-activity circles
     O44. Content thumbs 44x58 r8 pitch 66. Active-times bars 8x 3-hour
     buckets. Every number comes from /me/dashboard; live videos, bio and
     business taps have no system yet and read 0, demographics under 3
     people read "Not enough data yet". */
  var metric = 'views', inter = 'all', sort = 'latest', cFilter = 'all', loc = 'countries', audCard = 'followers', actDay = new Date().getDay();
  function headRow(title, filter) {
    return '<div class="db-sum-head">' + (filter
      ? '<button class="db-hbtn" id="db-filter">' + title + ' ' + CG.icon('chevP', 13, 2.4) + '</button><span class="sp" style="flex:1"></span>'
      : '<h2>' + title + '</h2>') +
      '<button id="db-days">' + days + ' days ' + CG.icon('chevP', 13, 2.4) + '</button></div>';
  }
  function bindDays() {
    var el = body.querySelector('#db-days'); if (!el) return;
    el.onclick = function () {
      var layer = CG.sheet('<h2>Time period</h2>' + [7, 30, 90].map(function (n) {
        return '<button class="menu-row" data-dbdays="' + n + '"><span style="flex:1">Last ' + n + ' days</span>' +
               (n === days ? CG.icon('check', 20, 2) : '') + '</button>'; }).join(''));
      layer.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dbdays]'); if (!b) return;
        days = +b.dataset.dbdays; data = null;
        if (layer.classList.contains('sheet-layer')) layer.remove();
        paint(); load();
      });
    };
  }
  function infoBtn(t) { return '<button class="db-inf" data-dbinfo="' + CG.esc(t) + '" aria-label="Info">' + CG.icon('info', 17, 1.7) + '</button>'; }
  function secH(t, sample) { return '<div class="db-sec-h"><h2>' + t + '</h2>' + infoBtn(t).replace('data-dbinfo', (sample ? 'data-sample ' : '') + 'data-dbinfo') + (sample ? CG.sampleTag : '') + '</div>'; }
  function bindInfo() {
    body.querySelectorAll('[data-dbinfo]').forEach(function (b) {
      b.onclick = function () {
        CG.sheet('<h2>' + CG.esc(b.dataset.dbinfo) + '</h2><p class="sheet-note" style="margin-top:0;line-height:1.65">' +
          (b.hasAttribute('data-sample') ? CG.sampleInfo : 'Ye tumhare asal Chaosgram numbers hain. View tracking 20 Dec 2026 se, story views, shares aur unfollows ki tracking 21 Dec 2026 se shuru hui, is liye us se pehle ka hissa khali hoga. Live videos, bio link aur business address ka system abhi nahi hai, wo 0 rahenge. Gender, age, city aur country sirf tab dikhte hain jab kam az kam 3 followers ne khud bataya ho.') + '</p>' +
          '<button class="ghost" data-act="close">Theek hai</button>');
      };
    });
  }
  function legend(a, b) {
    return '<div class="db-legend"><span><i class="m"></i>' + a + '</span><span><i class="l"></i>' + b + '</span></div>';
  }
  function stacked(rows, fmt, scale) { /* percent bars use scale 100, as in the reference */
    var max = scale || 0; if (!scale) rows.forEach(function (r) { max = Math.max(max, r[1] + r[2]); });
    return rows.map(function (r) {
      var w = function (v) { return max ? (v / max * 100).toFixed(2) : 0; };
      return '<div class="db-bar"><span class="db-bar-lab">' + CG.esc(r[0]) + '</span>' +
        '<div class="db-bar-line"><div class="db-track">' +
          (r[1] ? '<i class="m" style="width:' + w(r[1]) + '%"></i>' : '') +
          (r[2] ? '<i class="l" style="width:' + w(r[2]) + '%"></i>' : '') +
        '</div><b>' + CG.esc(r[3] != null ? r[3] : fmt(r[1] + r[2])) + '</b></div></div>';
    }).join('');
  }
  function bigChart(daily, key, p, narrow) {
    var vals = daily.map(function (x) { return x[key] || 0; });
    var max = Math.max.apply(null, vals.concat([0])), min = Math.min.apply(null, vals.concat([max]));
    var top, bot;
    if (narrow && max > 0) { var pad = Math.max(1, (max - min) * .7, max * .02); top = max + pad; bot = Math.max(0, min - pad); }
    else { top = max || 1; bot = Math.min(0, min); }
    var W = 318, H = 119;
    var pts = vals.map(function (v, i) {
      var x = vals.length > 1 ? i * (W - 2) / (vals.length - 1) + 1 : W / 2;
      var y = H - 2 - (v - bot) / ((top - bot) || 1) * (H - 6);
      return x.toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    var mid = daily[Math.floor(daily.length / 2)];
    return '<div class="db-bigchart"><div class="db-ylabels"><span>' + CG.compact(Math.round(top)) + '</span>' +
      (narrow ? '' : '<span>' + CG.compact(Math.round((top + bot) / 2)) + '</span>') +
      '<span>' + CG.compact(Math.round(bot)) + '</span></div>' +
      '<div class="db-plot"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
      '<line x1="0" y1="2" x2="' + W + '" y2="2" stroke="#e6e6e6"/>' + (narrow ? '' : '<line x1="0" y1="' + (H / 2) + '" x2="' + W + '" y2="' + (H / 2) + '" stroke="#eeeeee"/>') +
      '<line x1="0" y1="' + (H - 2) + '" x2="' + W + '" y2="' + (H - 2) + '" stroke="#e6e6e6"/>' +
      '<polyline points="' + pts + '" fill="none" stroke="#cc39cf" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>' +
      '<div class="db-xlabels"><span>' + dateText(p.start_date) + '</span><span>' + (mid ? dateText(mid.date) : '') + '</span><span>' + dateText(p.end_date) + '</span></div></div></div>';
  }
  function metricCards(cards, selected, attr) {
    return '<div class="db-mcards">' + cards.map(function (c) {
      return '<button class="db-card db-mcard' + (c[0] === selected ? ' on' : '') + '" data-' + attr + '="' + c[0] + '">' +
        '<span class="db-lab">' + c[1] + '</span><b class="db-num">' + c[2] + '</b>' +
        (c[3] ? '<span class="db-pct">' + CG.esc(c[3]) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function paintPerformance(p) {
    var fd = CG.fillDashboard(p), smp = fd.on; p = fd.p; /* empty sections: labelled sample data */
    var m = p.metrics || {};
    var cards = [['views','Views'],['viewers','Viewers'],['follower_views','Follower views'],['non_follower_views','Non-follower views']]
      .map(function (c) { return [c[0], c[1], CG.fmt(m[c[0]] || 0), pct(m[c[0]] || 0, m[c[0] + '_prev'] || 0, p.vs_date)]; });
    var types = [['Stories','story'],['Posts','post'],['Reels','reel'],['Live videos','live']];
    var barRows = function (obj) { return types.map(function (t) { var x = (obj || {})[t[1]] || {};
      return [t[0], x.followers || 0, x.non_followers || 0]; }); };
    var pills = [['all','All',''],['likes','Likes','heart'],['comments','Comments','comment'],['reposts','Reposts','repost'],['shares','Shares','send'],['saves','Saves','bookmark']];
    var act = p.profile_activity || {};
    body.innerHTML = headRow('All content') + metricCards(cards, metric, 'metric') +
      bigChart(p.daily || [], metric, p) + '<div class="db-band"></div>' +
      '<div class="db-sec">' + secH('Views by content type', smp.types) + legend('Followers', 'Non-followers') +
        stacked(barRows(p.views_by_type), CG.compact) + '</div>' +
      '<div class="db-sec">' + secH('Interactions by content type', smp.inter) +
        '<div class="db-pills db-pills-perf">' + pills.map(function (x) {
          return '<button data-inter="' + x[0] + '"' + (x[0] === inter ? ' class="on"' : '') + '>' +
                 (x[2] ? CG.icon(x[2], 16, 1.7) : '') + x[1] + '</button>'; }).join('') + '</div>' +
        legend('Followers', 'Non-followers') + stacked(barRows((p.interactions || {})[inter]), CG.compact) + '</div>' +
      '<div class="db-sec">' + secH('Profile activity') +
        [['person','Profile visits',act.profile_visits],['extLink','Bio link taps',act.bio_link_taps],['shop','Business address taps',act.business_address_taps]]
        .map(function (r) { return '<div class="db-act"><span class="db-act-ic">' + CG.icon(r[0], 26, 1.6) + '</span><span>' + r[1] + '</span><b>' + CG.fmt(r[2] || 0) + '</b></div>'; }).join('') +
      '</div><div class="db-end"></div>';
    bindDays(); bindInfo();
    body.querySelectorAll('[data-metric]').forEach(function (b) { b.onclick = function () { metric = b.dataset.metric; paint(); }; });
    body.querySelectorAll('[data-inter]').forEach(function (b) { b.onclick = function () { inter = b.dataset.inter; paint(); }; });
  }
  function paintContent(p) {
    var sorts = [['latest','Latest'],['views','Views'],['viewers','Viewers'],['follows','Follows'],['likes','Likes'],
                 ['comments','Comments'],['reposts','Reposts'],['shares','Shares'],['saves','Saves']];
    var label = sort === 'latest' ? 'Views' : (sorts.filter(function (x) { return x[0] === sort; })[0] || [])[1];
    var key = sort === 'latest' ? 'views' : sort;
    var items = (data.content || []).filter(function (x) { return cFilter === 'all' || x.kind === cFilter; }).slice();
    if (sort !== 'latest') items.sort(function (a, b) { return (b[key] || 0) - (a[key] || 0); });
    var title = cFilter === 'all' ? 'All content' : cFilter === 'post' ? 'Posts' : 'Reels';
    body.innerHTML = headRow(title, true) +
      '<div class="db-pills db-pills-top">' + sorts.map(function (x) {
        return '<button data-sort="' + x[0] + '"' + (x[0] === sort ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' +
      (items.length ? items.map(function (x) {
          var src = CG.mediaURL(x.media_url);
          if (!CG.items[x.id]) CG.items[x.id] = {id:x.id, kind:x.kind, mediaType:x.media_type, src:src, user:CG.ME,
            caption:x.caption || '', likes:x.likes, comments:x.comments, reposts:x.reposts, shares:x.shares, created_at:x.created_at};
          var thumb = CG.thumbURL(src, x.media_type === 'video');
          return '<button class="db-crow" data-crow="' + x.id + '">' +
            '<span class="db-thumb">' + (thumb ? '<img src="' + CG.esc(thumb) + '" alt="" loading="lazy">' : '') +
              (x.kind === 'reel' ? '<span class="db-thumb-ic" aria-hidden="true"></span>' : '') + '</span>' +
            '<span class="db-cmid"><span class="db-age">' + CG.esc(CG.shortTime(x.created_at)) + '</span>' +
              '<span class="db-cnt">' + CG.icon('heart', 16, 1.6) + CG.compact(x.likes || 0) +
              '<i></i>' + CG.icon('comment', 16, 1.6) + CG.compact(x.comments || 0) +
              '<i></i>' + CG.icon('send', 16, 1.6) + CG.compact(x.shares || 0) + '</span></span>' +
            '<span class="db-cright"><b>' + CG.compact(x[key] || 0) + '</b><span>' + label + '</span></span></button>';
        }).join('')
        : CG.empty('No content in this period', 'Is period mein koi post ya reel share nahi hui.')) +
      '<div class="db-end"></div>';
    bindDays();
    body.querySelector('#db-filter').onclick = function () {
      var layer = CG.sheet('<h2>Content</h2>' + [['all','All content'],['post','Posts'],['reel','Reels']].map(function (x) {
        return '<button class="menu-row" data-cfilter="' + x[0] + '"><span style="flex:1">' + x[1] + '</span>' +
               (x[0] === cFilter ? CG.icon('check', 20, 2) : '') + '</button>'; }).join(''));
      layer.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cfilter]'); if (!b) return;
        cFilter = b.dataset.cfilter;
        if (layer.classList.contains('sheet-layer')) layer.remove();
        paint();
      });
    };
    body.querySelectorAll('[data-sort]').forEach(function (b) { b.onclick = function () { sort = b.dataset.sort; paint(); }; });
    body.querySelectorAll('[data-crow]').forEach(function (b) { b.onclick = function () { CG.openInsights(b.dataset.crow); }; });
  }
  function paintAudience(p) {
    var fd = CG.fillDashboard(p), smp = fd.on; p = fd.p; /* empty sections: labelled sample data */
    var a = p.audience || {};
    var signed = function (n) { return (n > 0 ? '+' : n < 0 ? '-' : '') + CG.fmt(Math.abs(n || 0)); };
    var cards = [
      ['followers','Followers', CG.fmt(p.followers || 0), pct(p.followers || 0, p.followers_at_start || 0, p.vs_date)],
      ['net','Net followers', signed(a.net || 0), ''],
      ['follows','Follows', signed(a.follows || 0), ''],
      ['unfollows','Unfollows', a.unfollows ? '-' + CG.fmt(a.unfollows) : '0', '']];
    var nodata = '<p class="db-nodata">Not enough data yet</p>';
    var pctText = function (v) { return v.toFixed(1) + '%'; };
    var g = a.gender || {}, age = a.age || {};
    var langName = function (t) {
      try { return new Intl.DisplayNames(['en'], {type:'language'}).of(String(t).split('-')[0]) || t; } catch (e) { return t; }
    };
    var topSec = function (obj, nameFn) {
      if (!obj || !obj.items || !obj.items.length) return nodata;
      return stacked(obj.items.map(function (x) { return [nameFn ? nameFn(x.name) : x.name, x.percent, 0, pctText(x.percent)]; }), CG.compact, 100);
    };
    var dayNames = ['Su','M','Tu','W','Th','F','Sa'], full = ['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'];
    var hours = ['12a','3a','6a','9a','12p','3p','6p','9p'];
    var active = a.active || [], today = active[actDay] || [];
    var amax = Math.max.apply(null, today.concat([0]));
    var best = null;
    active.forEach(function (row, d) { (row || []).forEach(function (n, i) { if (n && (!best || n > best.n)) best = {d:d, i:i, n:n}; }); });
    var range = function (i) { var f = function (h) { h = h % 24; return (h % 12 || 12) + ' ' + (h < 12 ? 'am' : 'pm'); };
      return f(i * 3) + ' - ' + f(i * 3 + 3); };
    var tzName = '';
    try { tzName = (new Intl.DateTimeFormat('en', {timeZoneName:'short'}).formatToParts(new Date())
      .filter(function (x) { return x.type === 'timeZoneName'; })[0] || {}).value || ''; } catch (e) {}
    body.innerHTML = headRow('All content') + metricCards(cards, audCard, 'audcard') +
      bigChart(a.daily || [], audCard, p, audCard === 'followers') + '<div class="db-band"></div>' +
      '<div class="db-sec">' + secH('Gender', smp.gender) +
        (g.sample >= 3 ? stacked([['Women', g.women, 0, pctText(g.women)], ['Men', 0, g.men, pctText(g.men)]], CG.compact, 100) : nodata) + '</div>' +
      '<div class="db-sec">' + secH('Age range', smp.age) + (age.items && age.items.length
        ? legend('Women', 'Men') + stacked(age.items.map(function (x) { return [x.label, x.women, x.men, pctText(x.percent)]; }), CG.compact, 100) : nodata) + '</div>' +
      '<div class="db-sec">' + secH('Top locations', smp[loc]) +
        '<div class="db-pills">' + [['countries','Countries'],['cities','Cities']].map(function (x) {
          return '<button data-loc="' + x[0] + '"' + (x[0] === loc ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>' +
        topSec(a[loc]) + '</div>' +
      '<div class="db-sec">' + secH('Top languages', smp.languages) + topSec(a.languages, langName) + '</div>' +
      '<div class="db-sec">' + secH('Follower active times', smp.active) +
        '<p class="db-tz">Based on your current time zone' + (tzName ? ' (' + CG.esc(tzName) + ')' : '') + '</p>' +
        '<div class="db-days">' + dayNames.map(function (n, i) {
          return '<button data-actday="' + i + '"' + (i === actDay ? ' class="on"' : '') + '>' + n + '</button>'; }).join('') + '</div>' +
        '<div class="db-active">' + hours.map(function (h, i) {
          var v = today[i] || 0;
          return '<div class="db-abar"><i style="height:' + (amax ? Math.max(2, v / amax * 100) : 2) + '%"></i><span>' + h + '</span></div>';
        }).join('') + '</div>' +
        '<div class="db-most"><b>When followers are most active</b>' +
          (best ? '<span>' + full[best.d] + '</span><span>' + range(best.i) + '</span>'
                : '<span class="db-nodata" style="padding:4px 0 0">Not enough data yet</span>') + '</div>' +
      '</div><div class="db-end"></div>';
    bindDays(); bindInfo();
    body.querySelectorAll('[data-audcard]').forEach(function (b) { b.onclick = function () { audCard = b.dataset.audcard; paint(); }; });
    body.querySelectorAll('[data-loc]').forEach(function (b) { b.onclick = function () { loc = b.dataset.loc; paint(); }; });
    body.querySelectorAll('[data-actday]').forEach(function (b) { b.onclick = function () { actDay = +b.dataset.actday; paint(); }; });
  }
  function paint() {
    if (tab !== 'home' && data) { var pp = data.period || {};
      if (tab === 'performance') return paintPerformance(pp);
      if (tab === 'content') return paintContent(pp);
      if (tab === 'audience') return paintAudience(pp); }
    if (tab !== 'home' && !data) { body.innerHTML = '<div class="empty" style="padding:44px"><div class="spinner small"></div></div>'; return; }
    if (false) {
      body.innerHTML = '<div class="db-soon"><b>' + tab.charAt(0).toUpperCase() + tab.slice(1) + '</b>' +
        '<p>Ye page jald aa raha hai. Jab is ki screenshot bhejoge, bilkul waisa hi bana dunga.</p></div>';
      return;
    }
    if (!data) { body.innerHTML = '<div class="empty" style="padding:44px"><div class="spinner small"></div></div>'; return; }
    var p = data.period || {};
    body.innerHTML =
      '<div class="db-sum-head db-home-head"><h2>Summary</h2><button id="db-days">' + days + ' days ' + CG.icon('chevP', 13, 2.4) + '</button></div>' +
      '<div class="db-cards">' +
        '<div class="db-card db-views"><span class="db-lab">Views</span>' +
          '<b class="db-num">' + CG.fmt(p.views || 0) + '</b>' +
          '<span class="db-pct">' + CG.esc(pct(p.views || 0, p.views_prev || 0, p.vs_date)) + '</span>' +
          chart(p.daily || []) +
          '<div class="db-dates"><span>' + dateText(p.start_date) + '</span><span>' + dateText(p.end_date) + '</span></div></div>' +
        '<div class="db-right">' +
          '<div class="db-card"><span class="db-lab">Followers</span>' +
            '<b class="db-num">' + CG.fmt(p.followers || 0) + '</b>' +
            '<span class="db-pct">' + CG.esc(pct(p.followers || 0, p.followers_at_start || 0, p.vs_date)) + '</span></div>' +
          '<div class="db-card"><span class="db-lab">Net followers</span>' +
            '<b class="db-num">' + (((p.audience ? p.audience.net : p.new_followers) || 0) > 0 ? '+' : '') + CG.fmt((p.audience ? p.audience.net : p.new_followers) || 0) + '</b></div>' +
        '</div></div>' +
      (CG.on('yourdash_show_tools')
        ? '<div class="db-band"></div>' +
          '<div class="db-tools-head"><h2>Tools</h2><button id="db-tools-all" aria-label="All tools">' + CG.icon('chevR', 18, 2.1) + '</button></div>' +
          '<div class="db-tools">' + TOOLS.map(function (t) {
              return '<button class="db-tool" data-dbtool="' + t[0] + '"><span class="db-tool-name">' + t[1] + '</span>' +
                     '<span class="db-tool-ic">' + t[2] + '</span></button>'; }).join('') + '</div>'
        : '') +
      '<div class="db-end"></div>';
    body.querySelector('#db-days').onclick = function () {
      var layer = CG.sheet('<h2>Time period</h2>' + [7, 30, 90].map(function (n) {
        return '<button class="menu-row" data-dbdays="' + n + '"><span style="flex:1">Last ' + n + ' days</span>' +
               (n === days ? CG.icon('check', 20, 2) : '') + '</button>'; }).join(''));
      layer.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dbdays]'); if (!b) return;
        days = +b.dataset.dbdays; data = null;
        if (layer.classList.contains('sheet-layer')) layer.remove();
        paint(); load();
      });
    };
    var toolsAll = body.querySelector('#db-tools-all');
    if (toolsAll) toolsAll.onclick = function () {
      var layer = CG.sheet('<h2>Tools</h2>' + TOOLS.map(function (t) {
        return '<button class="menu-row" data-dbtool="' + t[0] + '">' + t[1] + '</button>'; }).join(''));
      layer.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dbtool]'); if (!b) return;
        if (layer.classList.contains('sheet-layer')) layer.remove();
        openTool(b.dataset.dbtool);
      });
    };
    body.querySelectorAll('[data-dbtool]').forEach(function (b) {
      b.onclick = function () { openTool(b.dataset.dbtool); };
    });
  }
  function openTool(kind) {
    if (kind === 'status') {
      var u = CG.user || {}, d = data || {};
      CG.sheet('<h2>Account Status</h2>' +
        '<div class="db-status"><span class="db-green">' + CG.icon('checkF', 30, 1.8) + '</span>' +
          '<div><b>Your account is active</b><p>@' + CG.esc(CG.ME) + ' par Chaosgram mein koi restriction nahi hai. Tum post, reel, comment aur message sab kar sakte ho.</p></div></div>' +
        [['Posts', d.posts != null ? d.posts : u.posts_count], ['Followers', d.followers != null ? d.followers : u.followers_count],
         ['Total views', d.views_total]].filter(function (r) { return r[1] != null; }).map(function (r) {
          return '<div class="insight-row"><span>' + r[0] + '</span><b>' + CG.fmt(r[1] || 0) + '</b></div>'; }).join('') +
        '<button class="ghost" data-act="close" style="margin-top:14px">Theek hai</button>');
      return;
    }
    var name = (TOOLS.filter(function (t) { return t[0] === kind; })[0] || [])[1] || 'Tool';
    CG.sheet('<h2>' + CG.esc(name) + '</h2>' +
      '<p class="sheet-note" style="margin-top:0">' + CG.esc(name) + ' jald aa raha hai. Abhi Chaosgram mein ye system nahi hai, is liye koi fake number ya payment nahi dikhayi jayegi. Jab is page ki screenshot bhejoge, bilkul waisa hi bana dunga.</p>' +
      '<button class="ghost" data-act="close">Theek hai</button>');
  }
  function load() {
    CG.api('/me/dashboard?days=' + days + '&tz=' + new Date().getTimezoneOffset()).then(function (j) {
      data = j.dashboard || null;
      if (data) { CG._dashboard = data;
        var v = document.getElementById('dash-views');
        if (v) v.textContent = CG.compactT(data.views_30d || 0) + ' views in the last 30 days.'; }
      paint();
    }).catch(function () {
      body.innerHTML = CG.empty('Dashboard did not load', 'Try again in a moment.');
    });
  }
  o.querySelector('#db-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-dbtab]'); if (!b) return;
    tab = b.dataset.dbtab;
    o.querySelectorAll('#db-tabs button').forEach(function (t) { t.classList.toggle('on', t.dataset.dbtab === tab); });
    paint();
  });
  o.querySelector('#db-share').onclick = function () { CG.share('@' + CG.ME + ' on Chaosgram'); };
  o.querySelector('#db-info').onclick = function () {
    CG.sheet('<h2>About these numbers</h2>' +
      '<p class="sheet-note" style="margin-top:0;line-height:1.65">Sab asal numbers hain, tumhare apne account ke.<br><br>' +
      '<b>Views</b> tumhari posts aur reels par counted views hain (ek banda, ek post, ghante mein ek dafa). Daily chart ki tracking 20 Dec 2026 se shuru hui, us se pehle ke din 0 dikhenge.<br><br>' +
      '<b>Net followers</b> is period ke naye followers hain. Unfollow abhi track nahi hota, is liye ye number negative nahi ho sakta aur purana follower count bhi un logon ko nahi gin sakta jo chhor gaye.</p>' +
      '<button class="ghost" data-act="close">Theek hai</button>');
  };
  paint(); load();
};
CG._hlKey = function (user) { return 'cg-highlights-' + user; };
CG.highlightsOf = function (user) {
  try { return JSON.parse(localStorage.getItem(CG._hlKey(user)) || '[]') || []; } catch (e) { return []; }
};
CG.paintHighlights = function (el, user, own) {
  if (!el) return;
  if (!CG.feat('highlights')) { el.innerHTML = ''; return; }
  var list = CG.highlightsOf(user);
  /* WA0053: no highlights = no row at all (tabs sit right under the
     buttons). Creating one stays in the + sheet and the profile menu. */
  if (!list.length) { el.innerHTML = ''; return; }
  el.innerHTML = (own
      ? '<button class="p-hl" data-act="highlight-new"><span class="p-hl-new">' + CG.icon('plus', 30, 1.5) + '</span><span class="p-hl-name">New</span></button>' : '') +
    list.map(function (h, i) {
      var cover = CG.findItem(h.items && h.items[0]);
      return '<button class="p-hl" data-act="highlight" data-user="' + CG.esc(user) + '" data-idx="' + i + '">' +
        '<span class="p-hl-ring">' + (cover ? CG.thumb(cover) : '') + '</span>' +
        '<span class="p-hl-name">' + CG.esc(h.name || 'Highlight') + '</span></button>';
    }).join('');
};
CG.createHighlight = function () {
  var items = CG.D.profileItems || [];
  if (!items.length) { CG.toast('Pehle ek post ya reel add karo'); return; }
  var picked = {};
  CG.sheet('<h2>New highlight</h2>' +
    '<div class="field"><label>NAME</label><input id="hl-name" maxlength="30" placeholder="Highlight"></div>' +
    '<p class="sheet-note" style="margin:0 0 10px">Apni posts choose karo. Pehli wali cover hogi.</p>' +
    '<div class="hl-grid" id="hl-grid">' + items.map(function (i) {
      return '<button class="hl-pick" data-pick="' + i.id + '">' + CG.thumb(i) + '<span class="hl-check">✓</span></button>';
    }).join('') + '</div>' +
    '<button class="primary" id="hl-save" style="width:100%;height:44px;margin-top:16px">Done</button>');
  document.getElementById('hl-grid').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pick]'); if (!b) return;
    var id = b.dataset.pick;
    if (picked[id]) delete picked[id]; else picked[id] = true;
    b.classList.toggle('on', !!picked[id]);
  });
  document.getElementById('hl-save').onclick = function () {
    var ids = items.filter(function (i) { return picked[i.id]; }).map(function (i) { return i.id; });
    if (!ids.length) { CG.toast('Kam se kam ek post choose karo'); return; }
    var name = document.getElementById('hl-name').value.trim() || 'Highlight';
    var list = CG.highlightsOf(CG.ME);
    list.push({name:name, items:ids});
    try { localStorage.setItem(CG._hlKey(CG.ME), JSON.stringify(list)); } catch (e) {}
    CG.closeOverlay();
    CG.paintHighlights(document.getElementById('p-highlights'), CG.ME, true);
    CG.toast('Highlight added');
  };
};
CG.openHighlight = function (user, idx) {
  var h = CG.highlightsOf(user)[idx]; if (!h) return;
  var items = (h.items || []).map(function (id) { return CG.findItem(id); }).filter(Boolean);
  if (items.length) CG.openPosts(items, items[0].id);
  else CG.toast('Ye posts ab available nahi hain');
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
  CG.registerView(id, CG.current === 'search' ? 'explore' : 'detail');   /* opening a post counts its view */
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
  /* real profile-visit tracking for insights (attributed to the post just viewed) */
  var _lv = CG._lastViewed;
  CG.api('/users/' + encodeURIComponent(username) + '/visit', {method:'POST',
    body:{post_id:(_lv && _lv.user === username && Date.now() - _lv.at < 600000) ? _lv.id : null}}).catch(function () {});
  Promise.all([
    CG.api('/users/' + encodeURIComponent(username)),
    CG.api('/users/' + encodeURIComponent(username) + '/posts?limit=100')
  ]).then(function (r) {
    var u = r[0].user, items = CG.mapItems(r[1].posts); CG._userList = null;
    CG.rememberUser(u);
    CG.fullView(CG.esc(u.username),
      '<div class="scroll">' +
      '<div class="p-top" style="padding-top:18px"><div class="p-ava">' +
        '<img src="' + CG.avatarOf(u.username) + '" alt=""></div>' +
        '<div class="p-info"><div class="p-name">' + CG.esc(u.display_name || u.username) + '</div>' +
        (CG.on('profile_show_stats')
          ? '<div class="stats">' +
              '<div class="stat"><b>' + (u.posts_count || 0) + '</b><span>posts</span></div>' +
              '<button class="stat" data-act="followers" data-user="' + CG.esc(u.username) + '"><b>' + CG.compact(u.followers_count || 0) + '</b><span>followers</span></button>' +
              '<button class="stat" data-act="following" data-user="' + CG.esc(u.username) + '"><b>' + CG.compact(u.following_count || 0) + '</b><span>following</span></button></div>' : '') +
        '</div></div>' +
      (u.bio && CG.on('profile_show_bio') ? '<div class="bio">' + CG.esc(u.bio) + '</div>' : '') +
      '<div class="p-btns" style="margin:14px 0 12px">' +
        /* follows off: naya Follow nahi, purana Following (unfollow) rehta hai */
        (CG.follows[u.username] || CG.on('feature_follows')
          ? '<button id="u-follow" class="' + (CG.follows[u.username] ? '' : 'follow-cta') + '">' +
              (CG.follows[u.username] ? 'Following' : 'Follow') + '</button>' : '') +
        (CG.feat('messages') ? '<button data-act="message-user" data-user="' + CG.esc(u.username) + '">Message</button>' : '') + '</div>' +
      '<div class="p-highlights" id="u-highlights"></div>' +
      (items.length
        ? '<div class="grid">' + items.map(function (i) { return CG.tile(i, {play:i.kind === 'reel', reelViews:CG.on('profile_show_reel_views'), hideViews:!CG.on('profile_show_reel_views'), postsList:CG._userList || (CG._userList = CG.registerPostList(items))}); }).join('') + '</div>'
        : CG.empty('No posts yet', '@' + u.username + ' has not shared anything yet.')) +
      '</div>');
    CG.paintHighlights(document.getElementById('u-highlights'), u.username, false);
    var fb = document.getElementById('u-follow');
    if (fb) fb.onclick = function () {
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
  if (!CG.on('feature_comments')) return;
  var p = CG.findItem(id); if (!p) return;
  CG.sheet('<h2>' + CG.esc(CG.txt('comments_title', 'Comments')) + '</h2><div id="comment-list"><div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>' +
    '<div class="composer" style="border:0;padding:14px 0 0"><img src="' + CG.avatarURL + '" style="width:34px;height:34px;border-radius:50%" alt="">' +
    '<input id="comment-input" maxlength="' + CG.num('comment_limit', 5000) + '" placeholder="Add a comment…">' +
    '<button class="primary" id="comment-send">Post</button></div>');
  var list = document.getElementById('comment-list'), comments = [];
  function paint() {
    /* comments_newest_first default OFF = purani tartib (purana pehle),
       bilkul jaisi server bhejta hai. On ho to waqt ke hisab se ulta sort -
       sirf reverse nahi, taake server kisi bhi tartib mein bheje, naya
       comment (apna abhi likha hua bhi) hamesha upar hi aye. */
    var shown = CG.opt('comments_newest_first')
      ? comments.slice().sort(function (a, b) {
          return (new Date(b.created_at) - new Date(a.created_at)) ||
                 (Number(b.id) || 0) - (Number(a.id) || 0);
        })
      : comments;
    list.innerHTML = shown.length ? shown.map(function (c) {
      CG.avatars[c.username] = c.avatar_url ? CG.mediaURL(c.avatar_url) : (CG.avatars[c.username] || null);
      return '<div class="comment"><img src="' + CG.avatarOf(c.username) + '" alt=""><div><b>' + CG.esc(c.username) + '</b> ' +
             CG.esc(c.body) +
             (CG.on('comments_show_timestamps') ? '<div class="when">' + CG.timeAgo(c.created_at) + '</div>' : '') +
             '</div></div>';
    }).join('') : CG.empty('No comments yet', 'Be the first to say something.');
  }
  CG.api('/posts/' + encodeURIComponent(id) + '/comments').then(function (j) {
    comments = j.comments || []; p.comments = comments.length; CG.paintCounts(id); paint();
  }).catch(function (e) { list.innerHTML = CG.empty('Comments did not load', e.message || ''); });
  function send() {
    var i = document.getElementById('comment-input'), t = i.value.trim();
    if (!t) return;
    if (t.length > CG.num('comment_limit', 5000)) {
      CG.toast('Comment max ' + CG.num('comment_limit', 5000) + ' characters'); return;
    }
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
    (CG.on('feature_saves')
      ? '<button class="menu-row" data-act="save-close" data-id="' + id + '">' + CG.icon('bookmark', 23, 1.7) + ' ' + (CG.isSaved(id) ? 'Remove from saved' : 'Save') + '</button>' : '') +
    (CG.on('feature_shares')
      ? '<button class="menu-row" data-act="share" data-id="' + id + '">' + CG.icon('share', 23, 1.7) + ' Share</button>' : '') +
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
    '<div class="composer"><input id="msg-input" maxlength="' + CG.num('message_limit', 10000) + '" placeholder="Message…">' +
    '<button class="primary" id="msg-send">Send</button></div></div>');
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
    if (t.length > CG.num('message_limit', 10000)) {
      CG.toast('Message max ' + CG.num('message_limit', 10000) + ' characters'); return;
    }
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
CG.openStory = function (user, img, id) {
  if (id) CG.api('/stories/' + encodeURIComponent(id) + '/view', {method:'POST'}).catch(function () {});
  CG.openOverlay('<div class="story-view"><div class="progress"><i></i></div><img src="' + CG.esc(img) + '" alt="">' +
    '<div class="top"><img src="' + CG.avatarOf(user) + '" alt=""><b style="flex:1;font-size:14.5px">' + CG.esc(user) + '</b>' +
    '<button class="icon-btn" data-act="close">' + CG.icon('x', 26, 1.8) + '</button></div></div>');
  clearTimeout(CG._st); CG._st = setTimeout(function () {
    if (document.querySelector('.story-view')) CG.closeOverlay();
  }, 5000);
};
CG.openNotifications = function () {
  if (!CG.on('feature_notifications')) return;
  CG.fullView(CG.esc(CG.txt('notifications_title', 'Notifications')), '<div class="scroll" id="notif-list" style="padding:10px 16px">' +
    '<div class="empty" style="padding:26px"><div class="spinner small"></div></div></div>');
  CG.api('/notifications').then(function (j) {
    CG.D.notifications = j.notifications || []; CG.D.unread = 0;
    var words = {like:'liked your post.', comment:'commented on your post.', follow:'started following you.', repost:'reposted your post.'};
    var el = document.getElementById('notif-list');
    if (!el) return;
    el.innerHTML = CG.D.notifications.length ? CG.D.notifications.map(function (n) {
      if (n.type === 'announcement') {
        /* admin announcement: asal text, koi fake actor action nahi */
        return '<div class="comment"><span class="adm-head-ic" style="width:38px;height:38px;border-radius:12px">' +
          CG.icon('admShield', 20, 1.8) + '</span><div style="flex:1"><b>' + CG.esc(CG.appName()) + '</b>' +
          (n.actor_username ? ' <span style="color:#737373">· @' + CG.esc(n.actor_username) + '</span>' : '') +
          '<div style="margin-top:3px;white-space:pre-wrap">' + CG.esc(n.text || '') + '</div>' +
          '<div class="when">' + CG.timeAgo(n.created_at) + '</div></div></div>';
      }
      CG.avatars[n.actor_username] = n.actor_avatar ? CG.mediaURL(n.actor_avatar) : (CG.avatars[n.actor_username] || null);
      return '<div class="comment" data-act="user" data-user="' + CG.esc(n.actor_username) + '">' +
        '<img src="' + CG.avatarOf(n.actor_username) + '" alt=""><div style="flex:1"><b>' + CG.esc(n.actor_username) + '</b> ' +
        CG.esc(words[n.type] || n.type) + '<div class="when">' + CG.timeAgo(n.created_at) + '</div></div>' +
        (n.post_media_url ? '<img src="' + CG.esc(CG.thumbURL(CG.mediaURL(n.post_media_url), CG.isVideoURL(n.post_media_url)) || CG.mediaURL(n.post_media_url)) + '" style="width:42px;height:42px;border-radius:7px" alt="">' : '') +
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
  if (!CG.on('feature_saves')) return;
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
    '<div class="field"><label>BIO</label><textarea id="edit-bio" rows="4" maxlength="' + CG.num('bio_limit', 1000) + '">' +
      CG.esc(u.bio || '') + '</textarea></div>' +
    CG.audienceFields('edit', u) +
    '<button class="primary" id="edit-save" style="width:100%;height:44px">Save</button></div>');
  document.getElementById('change-ava').onclick = function () { document.getElementById('avatar-input').click(); };
  CG._avatarPicked = function (f) {
    file = f;
    var img = document.getElementById('edit-ava');
    if (img && f) img.src = URL.createObjectURL(f);
  };
  document.getElementById('edit-save').onclick = function () {
    /* maxlength stops typing past the limit, but a bio saved before the
       limit shrank is still sitting in the box - say so, never cut it silently */
    if (document.getElementById('edit-bio').value.length > CG.num('bio_limit', 1000)) {
      CG.toast('Bio max ' + CG.num('bio_limit', 1000) + ' characters'); return;
    }
    var btn = this; btn.disabled = true; btn.textContent = 'Saving…';
    var form = new FormData();
    form.append('display_name', document.getElementById('edit-name').value.trim());
    form.append('bio', document.getElementById('edit-bio').value);
    if (file) form.append('avatar', file);
    CG.appendAudience(form, 'edit');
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
