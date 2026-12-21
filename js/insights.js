/* Chaosgram — Reel / Post insights (Phase 2, Ammar's 11 screenshots
   2026-12-20, WA0029-WA0039). Measured: 702px shots scale .5556 and
   1080px scale .3611, both landing on the same CSS numbers. Thumb
   119x177 r8 centred, icons glyph ~21 with counts under, tabs with 2px
   underline, section titles ~17.5/700 x16, grey cards #f2f2f2 (sampled
   240-245) x16, h66, r10, gap 10, value ~20/700; pills h31 r9 (All black);
   pink sampled #ef009c, purple #8c34ea, bars h6 on #efefef.
   DATA: every number is this account's real Chaosgram data from
   GET /posts/:id/insights. Watch time / retention / skip / sources come
   from tracking that starts with this version, so they honestly begin
   at 0. Age/Country/Gender are NOT collected by Chaosgram, so that
   section says "Not enough data yet" instead of inventing percentages. */
(function () {
var PINK = '#ef009c', PURPLE = '#8c34ea';
function info(t) {
  return '<button class="ins-info" data-ins-info="' + CG.esc(t) + '" aria-label="About this">' +
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1.7"><circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.4" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.15" fill="#555" stroke="none"/></svg></button>';
}
function h2(t, note) { return '<div class="ins-h"><h2>' + t + '</h2>' + info(note || t) + '</div>'; }
function pct(n) { return (Math.round((Number(n) || 0) * 10) / 10).toFixed(1) + '%'; }
function rate(n, d) { return d > 0 ? n / d * 100 : 0; }
function clock(s) {
  s = Math.max(0, Math.round(Number(s) || 0));
  return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
}
function dayLabel(t) {
  return new Date(t).toLocaleDateString('en-US', {month:'short', day:'numeric'});
}
/* nice chart ceiling: 10, 30K ... like the reference axes */
function ceiling(n) {
  if (!(n > 0)) return 10;
  var p = Math.pow(10, Math.floor(Math.log10(n)));
  var m = n / p;
  return (m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 5 ? 5 : 10) * p;
}
function axis(n) { return n >= 1000 ? CG.compact(n) : String(Math.round(n * 10) / 10).replace(/\.0$/, ''); }

/* Pink line chart, reference style: 3 hairlines, left labels, x labels
   under. points = [[x01, value], ...]; opts: max, fmt, xLabels [l,m,r] */
function chart(points, opts) {
  opts = opts || {};
  /* v41 audit geometry per chart: opts t/l/r/b, plot height, grid colour/
     width, pink stroke, yLabelAlign ('end' default | 'start' at x0),
     xDy = x labels below baseline, ax = axis class. */
  var W = 358, L = opts.l != null ? opts.l : 40, R = opts.r != null ? opts.r : 4,
      T = opts.t != null ? opts.t : 10, B = opts.b != null ? opts.b : 26;
  var H = opts.plot ? T + opts.plot + B : (opts.h || 172);
  var ax = 'ins-ax' + (opts.ax ? ' ' + opts.ax : '');
  var max = opts.max || ceiling(Math.max.apply(null, points.map(function (p) { return p[1]; }).concat([0])));
  function X(x) { return L + x * (W - L - R); }
  function Y(v) { return T + (1 - Math.min(1, v / max)) * (H - T - B); }
  var fmt = opts.fmt || axis;
  var grid = [0, .5, 1].map(function (f) {
    var y = Y(max * f);
    /* yInside (views chart, WA0030/33/39): top label sits ~8 BELOW its
       gridline and 0 ~9 ABOVE the baseline; middle stays centred.
       Retention/engagement labels are centred, so this is opt-in. */
    var ly = y + 4 + (opts.yInside ? (f === 1 ? 8 : f === 0 ? -9 : 0) : 0);
    var lab = opts.yLabelAlign === 'start'
      ? '<text x="0" y="' + ly + '" text-anchor="start" class="' + ax + '">' + fmt(max * f) + '</text>'
      : '<text x="' + (L - 8) + '" y="' + ly + '" text-anchor="end" class="' + ax + '">' + fmt(max * f) + '</text>';
    return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="' +
      (opts.grid || '#e3e3e3') + '" stroke-width="' + (opts.gridW || 1) + '"/>' + lab;
  }).join('');
  var d = points.map(function (p, i) { return (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join(' ');
  var xl = opts.xLabels || [];
  var xy = opts.xDy != null ? (H - B + opts.xDy) : H - 4;
  var texts = xl.length ? '<text x="' + L + '" y="' + xy + '" class="' + ax + '">' + CG.esc(xl[0] || '') + '</text>' +
    (xl[1] ? '<text x="' + ((L + W - R) / 2) + '" y="' + xy + '" text-anchor="middle" class="' + ax + '">' + CG.esc(xl[1]) + '</text>' : '') +
    '<text x="' + (W - R) + '" y="' + xy + '" text-anchor="end" class="' + ax + '">' + CG.esc(xl[2] || '') + '</text>' : '';
  return '<svg class="ins-chart" viewBox="0 0 ' + W + ' ' + H + '">' + grid +
    '<path d="' + d + '" fill="none" stroke="' + PINK + '" stroke-width="' + (opts.stroke || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
    texts + '</svg>';
}
function bar(label, value, color, stacked) {
  var w = Math.max(0, Math.min(100, value));
  if (stacked) return '<div class="ins-bar-st"><div class="ins-bar-lab">' + CG.esc(label) + '</div>' +
    '<div class="ins-bar-line"><span class="ins-track"><i style="width:' + w + '%;background:' + (color || PINK) + '"></i></span>' +
    '<b>' + pct(value) + '</b></div></div>';
  return '<div class="ins-bar"><span class="ins-bar-name">' + CG.esc(label) + '</span>' +
    '<span class="ins-track"><i style="width:' + w + '%;background:' + (color || PINK) + '"></i></span>' +
    '<b>' + pct(value) + '</b></div>';
}
function kv(label, n) {
  return '<div class="ins-kv"><span>' + label + '</span><b>' + CG.fmt(n || 0) + '</b></div>';
}

CG.openInsights = function (id) {
  var p = CG.findItem(id); if (!p) return;
  var video = p.mediaType === 'video';
  var noun = p.kind === 'reel' ? 'Reel' : 'Post';
  var o = document.getElementById('overlay'), root;
  var shell = '<div class="full ins-full"><div class="scroll ins-scroll"><div class="ins-head">' +
    '<button class="icon-btn" data-ins-back aria-label="Back">' + CG.icon('back', 25, 1.8) + '</button>' +
    '<div class="ins-title">' + noun + ' insights</div><span class="sp"></span>' +
    (CG.feat('boost') ? '<button class="icon-btn" data-ins-boost aria-label="Boost">' + CG.icon('trend', 22, 1.8) + '</button>' : '') +
    '<button class="icon-btn ins-dots" data-ins-menu aria-label="More">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.8" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.2" r="1.9"/></svg></button></div>' +
    '<div class="ins-body">' +
    '<div class="empty" style="padding:70px"><div class="spinner small"></div></div></div></div></div>';
  if (!o.hidden) { root = document.createElement('div'); root.className = 'posts-layer ins-layer'; root.innerHTML = shell; o.appendChild(root); }
  else root = CG.openOverlay(shell);
  var body = root.querySelector('.ins-body'), sc = root.querySelector('.ins-scroll');
  var D = null, tab = 'overview', vFilter = 'all', aud = 'Age';

  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-ins-back]')) {
      if (root.classList.contains('ins-layer')) root.remove(); else CG.closeOverlay();
      return;
    }
    if (e.target.closest('[data-ins-boost]')) { CG.openBoost(id); return; }
    if (e.target.closest('[data-ins-menu]')) { CG.openMenu(id); return; }
    var inf = e.target.closest('[data-ins-info]');
    if (inf) {
      CG.sheet('<h2>' + CG.esc(inf.dataset.insInfo) + '</h2><p class="sheet-note" style="margin-top:0">' +
        'Ye numbers tumhari ' + noun.toLowerCase() + ' ke asal Chaosgram numbers hain. Watch time, sources aur audience ki tracking is version se shuru hui hai, is liye purani views ka ye hissa khali ho sakta hai.</p>' +
        '<button class="ghost" data-act="close">Theek hai</button>');
      return;
    }
    var t = e.target.closest('[data-ins-tab]');
    if (t) { tab = t.dataset.insTab; paint(); sc.scrollTop = 0; return; }
    var f = e.target.closest('[data-ins-filter]');
    if (f) { vFilter = f.dataset.insFilter; paint(false); return; }
    var a = e.target.closest('[data-ins-aud]');
    if (a) { aud = a.dataset.insAud; paint(false); return; }
    if (e.target.closest('[data-ins-play]')) {
      if (p.kind === 'reel') { if (root.classList.contains('ins-layer')) root.remove(); CG.openReel(id); }
      else CG.toast('Video Posts page par chal rahi hai');
    }
  });

  function thumb(cls, play) {
    var u = CG.thumbURL(p.src, video);
    return '<div class="' + cls + '">' + (u ? '<img src="' + CG.esc(u) + '" alt="">' : '') +
      (play ? '<button class="ins-play" data-ins-play aria-label="Play">' + CG.icon('play', 15) + '</button>' : '') + '</div>';
  }
  function top() {
    var rows = [['heart', D.likes, 25], ['commentP', D.comments, 29], ['repost', D.reposts, 24.5], ['send', D.shares, 27], ['bookmarkP', D.saves, 24]];
    return thumb('ins-thumb') +
      '<div class="ins-counts">' + rows.map(function (r) {
        return '<div class="ins-count"><span class="ins-count-ic">' + CG.icon(r[0], r[2], 1.7) + '</span><span>' + CG.fmt(r[1] || 0) + '</span></div>';
      }).join('') + '</div>' +
      '<div class="ins-tabs">' + [['overview','Overview'],['engagement','Engagement'],['audience','Audience']]
        .filter(function (t) {
          return t[0] === 'overview' ||
            (t[0] === 'engagement' ? CG.on('insights_show_engagement') : CG.on('insights_show_audience'));
        }).map(function (t) {
        return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-ins-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
  }
  function viewsChart() {
    var start = new Date(D.created_at || p.created_at || Date.now()).getTime();
    var end = Math.max(Date.now(), start + 3600000);
    var ev = (D.view_events || []).filter(function (e) {
      return vFilter === 'all' || (vFilter === 'followers') === !!e.is_follower;
    });
    var base = vFilter === 'all' ? (D.legacy_views || 0) : 0;
    var pts = [[0, base]], n = base;
    ev.forEach(function (e) {
      n++;
      pts.push([Math.max(0, Math.min(1, (new Date(e.at).getTime() - start) / (end - start))), n]);
    });
    pts.push([1, n]);
    return chart(pts, {t:37, plot:119, l:40, r:1, b:20, grid:'#e8e8e8', gridW:.8, xDy:16, stroke:2.4, yInside:true,
      xLabels:[dayLabel(start), dayLabel((start + end) / 2), dayLabel(end)]});
  }
  function overview() {
    var cards = [['Views', CG.fmt(D.views)], ['Viewers', CG.fmt(D.viewers)]];
    if (video) cards.push(['Average watch time', clock(D.avg_watch_seconds)]);
    cards.push(['Follows', CG.fmt(D.follows)]);
    var srcNames = {reels:'Reels tab', explore:'Explore', profile:'Profile', home:'Home', posts:'Profile', detail:'Other', unknown:'Other'};
    var src = {};
    (D.sources || []).forEach(function (s) { var k = srcNames[s.source] || 'Other'; src[k] = (src[k] || 0) + Number(s.count || 0); });
    var srcTotal = Object.keys(src).reduce(function (a, k) { return a + src[k]; }, 0);
    var order = ['Reels tab', 'Explore', 'Profile', 'Home', 'Other'].filter(function (k) { return src[k] || !srcTotal && k !== 'Other' && k !== 'Home'; });
    var ret = (D.retention && D.retention.length)
      ? D.retention.map(function (v, i) { return [i / (D.retention.length - 1), v]; })
      : [[0, 0], [1, 0]];
    var rates = [];
    if (video) rates.push(['clock', 'Skip rate', D.skip_rate || 0]);
    rates = rates.concat([
      ['send', 'Share rate', rate(D.shares, D.views)],
      ['heart', 'Like rate', rate(D.likes, D.views)],
      ['bookmarkP', 'Save rate', rate(D.saves, D.views)],
      ['repost', 'Repost rate', rate(D.reposts, D.views)],
      ['commentP', 'Comment rate', rate(D.comments, D.views)]]);
    return '<div class="ins-sec ins-sec-summary">' + h2('Summary') +
      '<div class="ins-cards">' + cards.map(function (c) {
        return '<div class="ins-card"><span>' + c[0] + '</span><b>' + c[1] + '</b></div>';
      }).join('') + '</div></div>' +
      '<div class="ins-sec ins-sec-views">' + h2('Views over time') +
      '<div class="ins-pills">' + [['all','All'],['followers','Followers'],['non','Non-followers']].map(function (f) {
        return '<button class="' + (vFilter === f[0] ? 'on' : '') + '" data-ins-filter="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' + viewsChart() + '</div>' +
      '<div class="ins-sec ins-sec-late">' + h2('What affects your views') +
      '<p class="ins-sub">Rates are listed in order of importance to reach.</p>' +
      rates.map(function (r) {
        var ic = r[0] === 'clock'
          ? '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.6" stroke-dasharray="2.2 2.6"/><path d="M12 7.5V12l3.2 2"/></svg>'
          : CG.icon(r[0], r[0] === 'bookmarkP' ? 16 : r[0] === 'commentP' ? 21 : r[0] === 'send' ? 20.5 : 19, 1.7);
        return '<div class="ins-rate"><span class="ins-rate-ic">' + ic + '</span><span class="ins-rate-name">' + r[1] + '</span><b>' + pct(r[2]) + '</b></div>';
      }).join('') + '</div>' +
      (video ? '<div class="ins-sec ins-sec-ret">' + h2('How long people watched your ' + noun.toLowerCase()) +
        thumb('ins-thumb small', true) +
        chart(ret, {max:100, fmt:function (n) { return Math.round(n) + '%'; }, t:67, plot:120, l:38, r:13, b:14, yLabelAlign:'start'}) /* ref labels LEFT at x16.7, not right-aligned */ + '</div>' : '') +
      '<div class="ins-sec ins-sec-src">' + h2('Top sources of views') +
      order.map(function (k) { return bar(k, rate(src[k] || 0, srcTotal)); }).join('') + '</div>' +
      (CG.feat('boost') && CG.on('insights_show_boost_row') ? '<div class="ins-sec ins-ad"><div class="ins-h"><h2>Ad</h2></div>' +
      '<button class="ins-boost" data-ins-boost>' + CG.icon('trend', 22, 1.8) +
      '<span>Boost this ' + noun + '</span><span class="ins-chev"><svg width="3.5" height="7" viewBox="0 0 7 14" fill="none" stroke="#737373" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1.5 5.5 7 1 12.5"/></svg></span></button></div>' : '');
  }
  function engagement() {
    var ev = (D.like_events || []).filter(function (e) { return e.progress !== null && e.progress !== undefined; });
    var bins = new Array(11).fill(0);
    ev.forEach(function (e) { bins[Math.max(0, Math.min(10, Math.round(Number(e.progress) * 10)))]++; });
    var pts = bins.map(function (n, i) { return [i / 10, ev.length ? n / ev.length * 100 : 0]; });
    var dur = D.duration_seconds || 0;
    return (video ? '<div class="ins-sec">' + h2('When people liked your ' + noun.toLowerCase()) +
        chart(pts, {max:Math.max(20, ceiling(Math.max.apply(null, pts.map(function (x) { return x[1]; })))),
                    fmt:function (n) { return Math.round(n) + '%'; },
                    xLabels:['0:00', '', dur ? clock(dur) : ''], t:58.7, plot:143.4, l:41, r:12, b:26.9,
                    grid:'#dedede', stroke:2.9, yLabelAlign:'start', ax:'eng'}) + '</div>' : '') +
      '<div class="ins-sec ins-sec-late ins-sec-kv">' + h2('Actions after viewing') +
      kv('Follows', D.follows) + kv('Profile visits', D.profile_visits) + '</div>' +
      '<div class="ins-sec ins-sec-late ins-sec-kv">' + h2('Interactions') +
      kv('Likes', D.likes) + kv('Comments', D.comments) + kv('Reposts', D.reposts) +
      kv('Shares', D.shares) + kv('Saves', D.saves) + '</div>';
  }
  function audience() {
    var f = D.follower_views || 0, n = D.non_follower_views || 0, t = f + n;
    return '<div class="ins-sec ins-sec-aud ins-who">' + h2('Who viewed your ' + noun.toLowerCase()) +
      bar('Followers', rate(f, t), PINK, true) +
      bar('Non-followers', rate(n, t), PURPLE, true) + '</div>' +
      '<div class="ins-sec ins-sec-late ins-sec-aud ins-details">' + h2('Audience details') +
      '<div class="ins-pills outline">' + ['Age','Country','Gender'].map(function (a) {
        return '<button class="' + (aud === a ? 'on' : '') + '" data-ins-aud="' + a + '">' + a + '</button>';
      }).join('') + '</div>' +
      audBars() + '</div>';
  }
  function audBars() {
    var A = D.audience || {};
    var key = aud === 'Age' ? 'age' : aud === 'Country' ? 'country' : 'gender';
    var rows = A[key] || [], total = A[key + '_sample'] || 0;
    if (!rows.length || total < 3)
      return '<p class="ins-nodata">Not enough data yet</p>' +
        '<p class="ins-sub" style="margin-top:6px">Jab kam se kam 3 viewers apni profile mein ye maloomat bharenge to yahan asal numbers aayenge. Kisi ek shakhs ki maloomat kabhi nahi dikhai jati.</p>';
    return rows.filter(function (r) { return !(key === 'gender' && r.label === 'Other' && !r.count); }).map(function (r, i) {
      return bar(r.label, rate(r.count, total), key === 'gender' && r.label === 'Men' ? PURPLE : PINK, true);
    }).join('');
  }
  function paint(resetScroll) {
    if (!D) return;
    var y = sc.scrollTop;
    body.innerHTML = top() + (tab === 'overview' ? overview() : tab === 'engagement' ? engagement() : audience()) +
      '<div class="ins-end"></div>';
    if (resetScroll === false) sc.scrollTop = y;
  }
  CG.api('/posts/' + encodeURIComponent(id) + '/insights').then(function (j) {
    D = j.insights || j;
    if (D.post) CG.mapItem(D.post);
    paint();
  }).catch(function (e) {
    body.innerHTML = CG.empty('Insights did not load', (e && e.message) || 'Try again in a moment.');
  });
};

/* ---- real watch tracking (starts with this version) -------------------
   One session per video element: seconds actually played, furthest
   progress reached, duration. Sent on pause / page hide, upserted by
   session id, so pause-resume never double counts. Silent on failure. */
var sessions = new WeakMap();
function postIdOf(v) {
  var a = v.closest('[data-reel],[data-post]');
  if (a) return a.dataset.reel || a.dataset.post;
  var b = v.closest('[data-dbl]');
  return b ? b.dataset.dbl : null;
}
function sourceOf(v) {
  if (v.closest('.reel')) return 'reels';
  if (v.closest('.posts-item')) return 'profile';
  if (v.closest('#page-home')) return 'home';
  return CG.current === 'search' ? 'explore' : 'detail';
}
function sess(v) {
  var s = sessions.get(v);
  if (!s) {
    s = {id:(window.crypto && crypto.randomUUID ? crypto.randomUUID()
             : 'w' + Date.now() + Math.random().toString(36).slice(2)),
         post:postIdOf(v), source:sourceOf(v), seconds:0, max:0, since:0, sent:0};
    sessions.set(v, s);
  }
  return s;
}
function settle(v, s) {
  if (s.since) { s.seconds += (performance.now() - s.since) / 1000; s.since = 0; }
  if (v.duration > 0 && isFinite(v.duration))
    s.max = Math.max(s.max, Math.min(1, v.currentTime / v.duration));
}
function send(v) {
  var s = sessions.get(v); if (!s || !s.post || !CG.user) return;
  settle(v, s);
  if (s.seconds < .5 || Math.abs(s.seconds - s.sent) < .5) return;
  s.sent = s.seconds;
  CG.api('/posts/' + encodeURIComponent(s.post) + '/watch', {method:'POST', body:{
    session_id:s.id, watched_seconds:Math.round(s.seconds * 10) / 10,
    max_progress:s.max, duration_seconds:isFinite(v.duration) ? v.duration || 0 : 0,
    source:s.source}}).catch(function () {});
}
document.addEventListener('play', function (e) {
  if (e.target.tagName !== 'VIDEO' || !postIdOf(e.target)) return;
  var s = sess(e.target); if (!s.since) s.since = performance.now();
  var it = CG.findItem(s.post);
  if (it) CG._lastViewed = {id:s.post, user:it.user, at:Date.now()};
}, true);
document.addEventListener('pause', function (e) { if (e.target.tagName === 'VIDEO') send(e.target); }, true);
document.addEventListener('timeupdate', function (e) {
  var v = e.target; if (v.tagName !== 'VIDEO') return;
  var s = sessions.get(v);
  if (s && v.duration > 0 && isFinite(v.duration))
    s.max = Math.max(s.max, Math.min(1, v.currentTime / v.duration));
}, true);
document.addEventListener('visibilitychange', function () {
  if (document.hidden) document.querySelectorAll('video').forEach(send);
});
CG._videoProgressOf = function (id) {
  var out = null;
  document.querySelectorAll('video').forEach(function (v) {
    if (postIdOf(v) === String(id) && v.duration > 0 && isFinite(v.duration) && (out === null || !v.paused))
      out = Math.min(1, v.currentTime / v.duration);
  });
  return out;
};

/* Optional audience fields (Edit profile + signup setup). Private: only
   aggregate insights ever show them, never a person's own values. */
CG.COUNTRIES = ['Pakistan','India','Bangladesh','United Arab Emirates','Saudi Arabia','Qatar','Kuwait','Oman','United Kingdom','United States','Canada','Australia','Germany','France','Italy','Spain','Netherlands','Turkey','Malaysia','Indonesia','Philippines','Nepal','Sri Lanka','Afghanistan','China','Japan','South Korea','Brazil','Nigeria','Egypt','South Africa','Other'];
CG._tzCountry = function () {
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    var map = {'Asia/Karachi':'Pakistan','Asia/Kolkata':'India','Asia/Dhaka':'Bangladesh','Asia/Dubai':'United Arab Emirates','Asia/Riyadh':'Saudi Arabia','Asia/Qatar':'Qatar','Europe/London':'United Kingdom','Europe/Berlin':'Germany','Asia/Kathmandu':'Nepal','Asia/Colombo':'Sri Lanka','Asia/Kabul':'Afghanistan'};
    return map[tz] || '';
  } catch (e) { return ''; }
};
CG.audienceFields = function (pre, u) {
  u = u || {};
  var country = u.country || CG._tzCountry();
  function opts(list, cur, labels) {
    return list.map(function (v, i) {
      return '<option value="' + CG.esc(v) + '"' + (v === cur ? ' selected' : '') + '>' + CG.esc(labels ? labels[i] : (v || 'Prefer not to say')) + '</option>';
    }).join('');
  }
  return '<p class="sheet-note" style="margin:18px 0 12px">Optional - sirf majmooi insights ke liye. Tumhari age, country ya gender kisi ko nazar nahi aayegi.</p>' +
    '<div class="field"><label>BIRTH YEAR (OPTIONAL)</label><input id="' + pre + '-birth" type="number" min="1900" max="' + new Date().getFullYear() + '" placeholder="e.g. 2004" value="' + (u.birth_year || '') + '"></div>' +
    '<div class="field"><label>GENDER (OPTIONAL)</label><select id="' + pre + '-gender">' +
      opts(['','woman','man','other'], u.gender || '', ['Prefer not to say','Woman','Man','Other']) + '</select></div>' +
    '<div class="field"><label>COUNTRY (OPTIONAL)</label><select id="' + pre + '-country">' +
      opts([''].concat(CG.COUNTRIES), country) + '</select></div>' +
    '<div class="field"><label>CITY (OPTIONAL)</label><input id="' + pre + '-city" maxlength="60" placeholder="e.g. Lahore" value="' + CG.esc(u.city || '') + '"></div>';
};
CG.appendAudience = function (form, pre) {
  ['birth','gender','country','city'].forEach(function (k) {
    var e = document.getElementById(pre + '-' + k);
    if (e) form.append(k === 'birth' ? 'birth_year' : k, e.value);
  });
  try { if (navigator.language) form.append('language', navigator.language); } catch (e) {}
};
})();
