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
   section is empty until viewers share them. Empty lists show their fixed
   labels with a blank "--" value (PRESET), never an invented number. */
(function () {
var PINK = '#ef009c', PURPLE = '#8c34ea';
function info(t) {
  return '<button class="ins-info" data-ins-info="' + CG.esc(t) + '" aria-label="About this">' +
    '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#555" stroke-width="1.7"><circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.4" stroke-linecap="round"/><circle cx="12" cy="7.8" r="1.15" fill="#555" stroke="none"/></svg></button>';
}
function h2(t) { return '<div class="ins-h"><h2>' + t + '</h2>' + info(t) + '</div>'; }
function pct(n) { return (Math.round((Number(n) || 0) * 10) / 10).toFixed(1) + '%'; }
function rate(n, d) { return d > 0 ? n / d * 100 : 0; }
function clock(s) {
  s = Math.max(0, Math.round(Number(s) || 0));
  return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
}
/* average watch time, as in the real app: 12s, 1m:12s, 1m */
function watchTime(s) {
  s = Math.max(0, Math.round(Number(s) || 0));
  var m = Math.floor(s / 60), x = s % 60;
  return m ? m + 'm' + (x ? ':' + x + 's' : '') : x + 's';
}
function dayLabel(t) {
  return new Date(t).toLocaleDateString('en-US', {month:'short', day:'numeric'});
}
/* nice chart ceiling: 10, 30K ... like the reference axes */
function ceiling(n) {
  if (!(n > 0)) return 10;
  var p = Math.pow(10, Math.floor(Math.log10(n)));
  var m = n / p;
  return (m <= 1 ? 1 : m <= 1.5 ? 1.5 : m <= 2 ? 2 : m <= 3 ? 3 : m <= 4 ? 4 : m <= 5 ? 5 : 10) * p;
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
  var handles = opts.handles ? points.map(function (p, i) {
    return '<circle class="ins-pt" data-i="' + i + '" cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="7"/>';
  }).join('') : '';
  var hAttr = opts.handles ? ' data-handles="' + opts.handles + '" data-l="' + L + '" data-r="' + R + '" data-t="' + T + '" data-b="' + B + '" data-h="' + H + '" data-w="' + W + '" data-max="' + max + '"' : '';
  return '<svg class="ins-chart' + (opts.handles ? ' ins-chart-edit' : '') + '" viewBox="0 0 ' + W + ' ' + H + '"' + hAttr + '>' + grid +
    '<path class="ins-line" d="' + d + '" fill="none" stroke="' + PINK + '" stroke-width="' + (opts.stroke || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
    texts + handles + '</svg>';
}
function bar(label, value, color, stacked) {
  var blank = value === '', w = Math.max(0, Math.min(100, Number(value) || 0)), shown = blank ? '--' : pct(value);
  if (stacked) return '<div class="ins-bar-st"><div class="ins-bar-lab">' + CG.esc(label) + '</div>' +
    '<div class="ins-bar-line"><span class="ins-track"><i style="width:' + w + '%;background:' + (color || PINK) + '"></i></span>' +
    '<b>' + shown + '</b></div></div>';
  return '<div class="ins-bar"><span class="ins-bar-name">' + CG.esc(label) + '</span>' +
    '<span class="ins-track"><i style="width:' + w + '%;background:' + (color || PINK) + '"></i></span>' +
    '<b>' + shown + '</b></div>';
}
function kv(label, n) {
  return '<div class="ins-kv"><span>' + label + '</span><b>' + CG.fmt(n || 0) + '</b></div>';
}

/* v56 Insights editor (2026-12-22, Ammar): ⋮ -> Edit post puts the WHOLE
   insights page in editor mode (Overview, Engagement, Audience): every
   number, %, date label, list row and graph point is editable in place.
   Graph: drag a point up/down, tap empty graph space to add a point there,
   or type values in the Point boxes. Thumbnail: tap it to pick a new one.
   In editor mode ⋮ becomes Save. Save writes everything to the database
   (PUT /posts/:id/insights/custom, migration 012), apart from the tracked
   real data, so "Reset to real data" always works. localStorage is never
   used for this. */
var NUM_KEYS = ['views','viewers','avg_watch_seconds','follows','profile_visits','likes','comments',
  'reposts','shares','saves','skip_rate','share_rate','like_rate','save_rate','repost_rate',
  'comment_rate','follower_pct','non_follower_pct'];
var SERIES_KEYS = ['views_all','views_followers','views_non','retention','like_curve'];
var LIST_KEYS = ['sources','age','country','gender'];
/* Fixed labels for every reel/post (Ammar, 2026-12-25). A list with no real
   and no saved rows starts with these and blank values, in view and editor. */
var PRESET = {
  sources:['Reels tab','Explore','Feed','Profile'],
  age:['13-17','18-24','25-34','35-44','45-54','55-64','65+'],
  country:['Pakistan','India','United Arab Emirates','Saudi Arabia','Other'],
  gender:['Men','Women']
};
var PCT_SERIES = {retention:1, like_curve:1};
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function parseClock(v) {
  v = String(v == null ? '' : v).trim();
  if (!v) return 0;
  var m = v.match(/^(\d+):(\d{1,2})$/); if (m) return +m[1] * 60 + +m[2];
  var h = v.match(/^(\d+)\s*h\s*(?:(\d+)\s*m)?$/i); if (h) return +h[1] * 3600 + (+h[2] || 0) * 60;
  var ms = v.match(/^(\d+)\s*m\s*:?\s*(\d{1,2})\s*s?$/i); if (ms) return +ms[1] * 60 + +ms[2];
  var mm = v.match(/^(\d+)\s*m$/i); if (mm) return +mm[1] * 60;
  return Number(v.replace(/s$/i, ''));
}
function toNum(v) { return Number(String(v == null ? '' : v).replace(/,/g, '').trim()); }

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
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5.8" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="18.2" r="1.9"/></svg></button>' +
    '<button class="ins-save" data-ins-save hidden>Save</button></div>' +
    '<input type="file" accept="image/*" class="ins-thumb-file" hidden>' +
    '<div class="ins-body">' +
    '<div class="empty" style="padding:70px"><div class="spinner small"></div></div></div></div></div>';
  if (!o.hidden) { root = document.createElement('div'); root.className = 'posts-layer ins-layer'; root.innerHTML = shell; o.appendChild(root); }
  /* listen on this page's own element, not the permanent #overlay: otherwise
     every reopen kept the old page's handlers and the editor broke */
  else root = CG.openOverlay(shell).querySelector('.ins-full');
  var body = root.querySelector('.ins-body'), sc = root.querySelector('.ins-scroll');
  var dots = root.querySelector('[data-ins-menu]'), saveBtn = root.querySelector('[data-ins-save]');
  var fileIn = root.querySelector('.ins-thumb-file');
  var D = null, M = null, E = null, custom = null, edit = false, thumbFile = null, thumbPreview = null;
  var tab = 'overview', vFilter = 'all', aud = 'Age', dragged = false;

  function close() { if (root.classList.contains('ins-layer')) root.remove(); else CG.closeOverlay(); }
  function V() { return edit ? E : M; }
  function sheet(html) {
    var layer = CG.sheet(html);
    return layer || document.querySelector('#overlay .sheet-layer:last-child') || document.getElementById('overlay');
  }

  /* ---- real data -> one editable model ---- */
  function derive(D) {
    var start = new Date(D.created_at || p.created_at || Date.now()).getTime();
    var end = Math.max(Date.now(), start + 3600000);
    function series(filter) {
      var ev = (D.view_events || []).filter(function (e) {
        return filter === 'all' || (filter === 'followers') === !!e.is_follower;
      }).map(function (e) { return new Date(e.at).getTime(); });
      var base = filter === 'all' ? (D.legacy_views || 0) : 0, out = [];
      for (var i = 0; i < 12; i++) {
        var t = start + i / 11 * (end - start);
        out.push(base + ev.filter(function (x) { return x <= t; }).length);
      }
      return out;
    }
    var srcNames = {reels:'Reels tab', explore:'Explore', profile:'Profile', home:'Feed', posts:'Profile', detail:'Other', unknown:'Other'};
    var src = {};
    (D.sources || []).forEach(function (s) { var k = srcNames[s.source] || 'Other'; src[k] = (src[k] || 0) + Number(s.count || 0); });
    var srcTotal = Object.keys(src).reduce(function (a, k) { return a + src[k]; }, 0);
    var order = ['Reels tab', 'Explore', 'Feed', 'Profile', 'Other'].filter(function (k) { return src[k]; });
    var ev = (D.like_events || []).filter(function (e) { return e.progress !== null && e.progress !== undefined; });
    var bins = new Array(11).fill(0);
    ev.forEach(function (e) { bins[Math.max(0, Math.min(10, Math.round(Number(e.progress) * 10)))]++; });
    var A = D.audience || {};
    function aud(key) {
      var rows = A[key] || [], total = A[key + '_sample'] || 0;
      if (!rows.length || total < 3) return [];
      return rows.filter(function (r) { return !(key === 'gender' && r.label === 'Other' && !r.count); })
        .map(function (r) { return {label:r.label, value:Math.round(rate(r.count, total) * 10) / 10}; });
    }
    var f = D.follower_views || 0, n = D.non_follower_views || 0, t = f + n, r1 = function (x) { return Math.round(x * 10) / 10; };
    return {
      views:D.views || 0, viewers:D.viewers || 0, avg_watch_seconds:D.avg_watch_seconds || 0,
      follows:D.follows || 0, profile_visits:D.profile_visits || 0,
      likes:D.likes || 0, comments:D.comments || 0, reposts:D.reposts || 0, shares:D.shares || 0, saves:D.saves || 0,
      skip_rate:r1(D.skip_rate || 0), share_rate:r1(rate(D.shares, D.views)), like_rate:r1(rate(D.likes, D.views)),
      save_rate:r1(rate(D.saves, D.views)), repost_rate:r1(rate(D.reposts, D.views)), comment_rate:r1(rate(D.comments, D.views)),
      follower_pct:r1(rate(f, t)), non_follower_pct:r1(rate(n, t)),
      views_all:series('all'), views_followers:series('followers'), views_non:series('non'),
      retention:(D.retention || []).slice(), like_curve:bins.map(function (b) { return r1(ev.length ? b / ev.length * 100 : 0); }),
      sources:order.map(function (k) { return {label:k, value:r1(rate(src[k] || 0, srcTotal))}; }),
      age:aud('age'), country:aud('country'), gender:aud('gender'),
      labels:{views_x0:dayLabel(start), views_x1:dayLabel((start + end) / 2), views_x2:dayLabel(end),
              like_x0:'0:00', like_x2:D.duration_seconds ? clock(D.duration_seconds) : ''}
    };
  }
  function merged() {
    var m = derive(D), c = custom && custom.data || {};
    Object.keys(c).forEach(function (k) {
      if (k === 'labels') Object.keys(c.labels || {}).forEach(function (l) { m.labels[l] = c.labels[l]; });
      else if (LIST_KEYS.indexOf(k) < 0 || (c[k] && c[k].length)) m[k] = clone(c[k]);   /* blank saved list never hides real rows */
    });
    LIST_KEYS.forEach(function (k) {
      if (!m[k] || !m[k].length) m[k] = PRESET[k].map(function (l) { return {label:l, value:''}; });
    });
    return m;
  }

  /* ---- field helpers: text in normal mode, inputs in editor mode ---- */
  function fNum(k, shown) {
    return edit ? '<input class="ins-in" data-k="' + k + '" inputmode="decimal" value="' + CG.esc(String(E[k] == null ? '' : E[k])) + '">' : shown;
  }
  function fClock(k) {
    var v = V()[k];
    return edit ? '<input class="ins-in" data-k="' + k + '" data-clock value="' + CG.esc(typeof v === 'string' ? v : watchTime(v)) + '" placeholder="12s">' : watchTime(v);
  }
  function fPct(k) {
    return edit ? '<span class="ins-in-pct"><input class="ins-in" data-k="' + k + '" inputmode="decimal" placeholder="0" value="' + CG.esc(String(E[k] || '')) + '">%</span>' : pct(V()[k]);
  }
  function fLabel(name) {
    var v = (V().labels || {})[name] || '';
    return '<input class="ins-in ins-lab-in" data-l="' + name + '" value="' + CG.esc(v) + '" placeholder="label">';
  }
  function n0(v) { var x = toNum(v); return isFinite(x) ? x : 0; }

  /* ---- charts (same look; editor adds draggable points) ---- */
  function lineChart(key, opts) {
    var vals = (V()[key] || []).map(n0);
    if (vals.length < 2) vals = vals.length ? [vals[0], vals[0]] : [0, 0];
    var pts = vals.map(function (v, i) { return [i / (vals.length - 1), v]; });
    var o2 = {}; for (var k in opts) o2[k] = opts[k];
    if (edit) o2.handles = key;
    var svg = chart(pts, o2);
    if (!edit) return svg;
    var raw = E[key] || [];
    return '<div class="ins-chart-ed" data-chart="' + key + '">' + svg + '</div>' +
      '<p class="ins-ed-hint">Dot ko ungli se upar/neeche aur left/right khaincho, ya graph par khaali jagah tap karke naya point lagao.</p>' +
      '<div class="ins-pts">' + raw.map(function (v, i) {
        return '<label><span>Point ' + (i + 1) + '</span><input class="ins-in" data-s="' + key + '" data-i="' + i + '" inputmode="decimal" value="' + CG.esc(String(v)) + '"></label>';
      }).join('') + '</div>' +
      '<div class="ins-pt-btns"><button data-ins-addpt="' + key + '">+ Add point</button>' +
      '<button data-ins-delpt="' + key + '"' + (raw.length > 2 ? '' : ' disabled') + '>Remove last point</button></div>';
  }
  function viewsOpts() {
    var L = V().labels || {};
    var vals = (V()['views_' + vFilter] || []).map(n0);
    return {max:ceiling(Math.max.apply(null, vals.concat([n0(V().views), 1]))),
      t:67.5, plot:110, l:24, r:1, b:20, grid:'#e8e8e8', gridW:.8, xDy:17.5, stroke:3, yLabelAlign:'start',
      xLabels:[L.views_x0 || '', L.views_x1 || '', L.views_x2 || '']};
  }
  function retOpts() { return {max:100, fmt:function (n) { return Math.round(n) + '%'; }, t:66.5, plot:69, l:40, r:1, b:20, xDy:18, grid:'#e8e8e8', gridW:.8, stroke:3, yLabelAlign:'start',
    xLabels:D.duration_seconds ? ['0:00', '', clock(D.duration_seconds)] : []}; }
  function likeOpts() {
    var vals = (V().like_curve || []).map(n0), L = V().labels || {};
    return {max:Math.max(20, ceiling(Math.max.apply(null, vals.concat([0])))), fmt:function (n) { return Math.round(n) + '%'; },
      xLabels:[L.like_x0 || '0:00', '', L.like_x2 || ''], t:34.5, plot:137, l:40, r:1, b:24, xDy:17.5,
      grid:'#dedede', stroke:2.9, yLabelAlign:'start', ax:'eng'};
  }
  function optsFor(key) {
    if (key === 'retention') return retOpts();
    if (key === 'like_curve') return likeOpts();
    return viewsOpts();
  }
  function repaintChart(key) {
    var w = root.querySelector('[data-chart="' + key + '"]');
    if (!w) return;
    var holder = document.createElement('div');
    holder.innerHTML = lineChart(key, optsFor(key));
    w.innerHTML = holder.querySelector('[data-chart]').innerHTML;
  }

  /* ---- list rows (sources, age, country, gender) ---- */
  function listBlock(key, color, stacked) {
    var rows = V()[key] || [];
    if (!edit) return rows.map(function (r) {
      return bar(r.label, r.value === '' ? '' : n0(r.value), typeof color === 'function' ? color(r) : color, stacked);
    }).join('');
    return '<div class="ins-list-ed">' + rows.map(function (r, i) {
      return '<div class="ins-lrow"><input class="ins-in" data-list="' + key + '" data-i="' + i + '" data-f="label" value="' + CG.esc(r.label) + '" placeholder="Name">' +
        '<span class="ins-in-pct"><input class="ins-in" data-list="' + key + '" data-i="' + i + '" data-f="value" inputmode="decimal" placeholder="0" value="' + CG.esc(String(r.value)) + '">%</span>' +
        '<button class="ins-del" data-ins-delrow="' + key + '" data-i="' + i + '" aria-label="Delete">' + CG.icon('trash', 19, 1.7) + '</button></div>';
    }).join('') + '<button class="ins-add" data-ins-addrow="' + key + '">+ Add</button></div>';
  }

  function thumbSrc() {
    if (thumbPreview) return thumbPreview;
    if (custom && custom.thumb_url) return CG.mediaURL(custom.thumb_url);
    return CG.thumbURL(p.src, video);
  }
  function thumb(cls, play) {
    var u = thumbSrc();
    return '<div class="' + cls + (edit && !play ? ' ins-thumb-edit" data-ins-thumb' : '"') + '>' + (u ? '<img src="' + CG.esc(u) + '" alt="">' : '') +
      (edit && !play ? '<span class="ins-thumb-chg">Change</span>' : '') +
      (play ? '<button class="ins-play" data-ins-play aria-label="Play">' + '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"><path d="M5.5 4.6v14.8c0 1 1 1.500 1.900 1l12-7.400c.8-.5.8-1.500 0-2l-12-7.400c-.9-.5-1.900 0-1.900 1Z"/></svg>' + '</button>' : '') + '</div>';
  }
  function top() {
    var rows = [['heart', 'likes', 22], ['commentP', 'comments', 24], ['repost', 'reposts', 22.5], ['send', 'shares', 23], ['bookmarkP', 'saves', 21]];
    return (edit ? '<div class="ins-ed-banner">Editor mode: sab kuch badal sakte ho. Kaam khatam ho to upar <b>Save</b> dabao.</div>' : '') +
      thumb('ins-thumb') +
      '<div class="ins-counts">' + rows.map(function (r) {
        return '<div class="ins-count"><span class="ins-count-ic">' + CG.icon(r[0], r[2], 1.7) + '</span>' +
          (edit ? fNum(r[1]) : '<span>' + CG.fmt(M[r[1]] || 0) + '</span>') + '</div>';
      }).join('') + '</div>' +
      '<div class="ins-tabs">' + [['overview','Overview'],['engagement','Engagement'],['audience','Audience']]
        .filter(function (t) {
          return t[0] === 'overview' ||
            (t[0] === 'engagement' ? CG.on('insights_show_engagement') : CG.on('insights_show_audience'));
        }).map(function (t) {
        return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-ins-tab="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div>';
  }
  function overview() {
    var X = V();
    var cards = [['Views', 'views'], ['Viewers', 'viewers']];
    if (video) cards.push(['Average watch time', 'avg_watch_seconds']);
    cards.push(['Follows', 'follows']);
    var rates = [];
    if (video) rates.push(['clock', 'Skip rate', 'skip_rate']);
    rates = rates.concat([['send', 'Share rate', 'share_rate'], ['heart', 'Like rate', 'like_rate'],
      ['bookmarkP', 'Save rate', 'save_rate'], ['repost', 'Repost rate', 'repost_rate'], ['commentP', 'Comment rate', 'comment_rate']]);
    var vKey = 'views_' + vFilter;
    return '<div class="ins-sec ins-sec-summary">' + h2('Summary') +
      '<div class="ins-cards">' + cards.map(function (c) {
        var shown = c[1] === 'avg_watch_seconds' ? fClock(c[1]) : fNum(c[1], CG.fmt(n0(X[c[1]])));
        return '<div class="ins-card"><span>' + c[0] + '</span><b>' + shown + '</b></div>';
      }).join('') + '</div></div>' +
      '<div class="ins-sec ins-sec-views">' + h2('Views over time') +
      '<div class="ins-pills">' + [['all','All'],['followers','Followers'],['non','Non-followers']].map(function (f) {
        return '<button class="' + (vFilter === f[0] ? 'on' : '') + '" data-ins-filter="' + f[0] + '">' + f[1] + '</button>';
      }).join('') + '</div>' + lineChart(vKey, viewsOpts()) +
      (edit ? '<div class="ins-labs"><label><span>Start date</span>' + fLabel('views_x0') + '</label><label><span>Middle date</span>' +
        fLabel('views_x1') + '</label><label><span>End date</span>' + fLabel('views_x2') + '</label></div>' : '') + '</div>' +
      '<div class="ins-sec ins-sec-late">' + h2('What impacts your views') +
      '<p class="ins-sub">Rates are listed in order of importance to reach.</p>' +
      rates.map(function (r) {
        var ic = r[0] === 'clock'
          ? '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="8.6" stroke-dasharray="2.2 2.6"/><path d="M12 7.5V12l3.2 2"/></svg>'
          : CG.icon(r[0], r[0] === 'bookmarkP' ? 21 : r[0] === 'commentP' ? 25 : r[0] === 'send' ? 24.5 : 23.5, 1.8);
        return '<div class="ins-rate"><span class="ins-rate-ic">' + ic + '</span><span class="ins-rate-name">' + r[1] + '</span><b>' + fPct(r[2]) + '</b></div>';
      }).join('') + '</div>' +
      (video ? '<div class="ins-sec ins-sec-ret">' + h2('How long people watched your ' + noun.toLowerCase()) +
        thumb('ins-thumb small', true) + lineChart('retention', retOpts()) + '</div>' : '') +
      '<div class="ins-sec ins-sec-src">' + h2('Top sources of views') + listBlock('sources', PINK, true) + '</div>' +
      (CG.feat('boost') && CG.on('insights_show_boost_row') && !edit ? '<div class="ins-sec ins-ad"><div class="ins-h"><h2>Ad</h2></div>' +
      '<button class="ins-boost" data-ins-boost>' + CG.icon('trend', 22, 1.8) +
      '<span>Boost this ' + noun.toLowerCase() + '</span><span class="ins-chev"><svg width="7" height="13" viewBox="0 0 7 14" fill="none" stroke="#737373" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1.5 5.5 7 1 12.5"/></svg></span></button></div>' : '');
  }
  function kvRow(label, k) {
    return '<div class="ins-kv"><span>' + label + '</span><b>' + fNum(k, CG.fmt(n0(V()[k]))) + '</b></div>';
  }
  /* Likes graph on/off (Ammar, 2026-12-24): tick in the editor. Saved as
     labels.like_show ('1'/'0'); never ticked = shown only when there is data.
     Off -> the section moves to the bottom and says data is unavailable. The
     graph values stay saved, so ticking again brings the same graph back. */
  function likeShown() {
    var s = (V().labels || {}).like_show;
    return s ? s === '1' : (V().like_curve || []).some(function (v) { return n0(v) > 0; });
  }
  function noDataChart() {
    var o = likeOpts(), W = 358, y0 = o.t, y1 = o.t + o.plot / 2, y2 = o.t + o.plot, x0 = 20, x1 = W, H = o.t + o.plot + o.b;
    function ln(a, b, y) { return '<line x1="' + a + '" x2="' + b + '" y1="' + y + '" y2="' + y + '" stroke="' + o.grid + '"/>'; }
    function tx(x, y, t, an) { return '<text x="' + x + '" y="' + y + '" text-anchor="' + an + '" class="ins-ax eng">' + t + '</text>'; }
    return '<svg class="ins-chart" viewBox="0 0 ' + W + ' ' + H + '">' + ln(x0, x1, y0) + ln(x0, 95, y1) + ln(263, x1, y1) + ln(x0, x1, y2) +
      [y0, y1, y2].map(function (y) { return tx(0, y + 3, '--', 'start'); }).join('') +
      tx(x0, y2 + 17, '--', 'start') + tx((x0 + x1) / 2, y2 + 17, '--', 'middle') + tx(x1, y2 + 17, '--', 'end') +
      '<text x="179" y="' + (y1 + 4) + '" text-anchor="middle" class="ins-unav">Data is currently unavailable.</text></svg>';
  }
  function likeSection() {
    var on = likeShown();
    return '<div class="ins-sec' + (on || edit ? '' : ' ins-sec-late') + ' ins-sec-like">' + h2('When people liked your ' + noun.toLowerCase()) +
      (edit ? '<label class="ins-tick"><input type="checkbox" data-ins-likeshow' + (on ? ' checked' : '') + '><span>Graph dikhao' +
        '<small>Tick hatane par Save ke baad ye section sabse neeche "Data is currently unavailable." ke saath dikhega.</small></span></label>' : '') +
      (!on ? noDataChart() : lineChart('like_curve', likeOpts()) +
        (edit ? '<div class="ins-labs"><label><span>Start label</span>' + fLabel('like_x0') + '</label><label><span>End label (duration)</span>' + fLabel('like_x2') + '</label></div>' : '')) + '</div>';
  }
  function engagement() {
    var up = edit || likeShown();
    return (video && up ? likeSection() : '') +
      '<div class="ins-sec' + (video && up ? ' ins-sec-late' : '') + ' ins-sec-kv">' + h2('Actions after viewing') +
      kvRow('Follows', 'follows') + kvRow('Profile visits', 'profile_visits') + '</div>' +
      '<div class="ins-sec ins-sec-late ins-sec-kv">' + h2('Interactions') +
      kvRow('Likes', 'likes') + kvRow('Comments', 'comments') + kvRow('Reposts', 'reposts') +
      kvRow('Shares', 'shares') + kvRow('Saves', 'saves') + '</div>' + (video && !up ? likeSection() : '');
  }
  function audience() {
    var X = V();
    var who = edit
      ? '<div class="ins-kv"><span>Followers</span><b>' + fPct('follower_pct') + '</b></div>' +
        '<div class="ins-kv"><span>Non-followers</span><b>' + fPct('non_follower_pct') + '</b></div>'
      : bar('Followers', n0(X.follower_pct), PINK, true) + bar('Non-followers', n0(X.non_follower_pct), PURPLE, true);
    var key = aud === 'Age' ? 'age' : aud === 'Country' ? 'country' : 'gender';
    var details = listBlock(key, function (r) { return key === 'gender' && r.label === 'Men' ? PURPLE : PINK; }, true);
    return '<div class="ins-sec ins-sec-aud ins-who">' + h2('Who viewed your ' + noun.toLowerCase()) + who + '</div>' +
      '<div class="ins-sec ins-sec-late ins-sec-aud ins-details">' + h2('Audience details') +
      '<div class="ins-pills outline">' + ['Age','Country','Gender'].map(function (a) {
        return '<button class="' + (aud === a ? 'on' : '') + '" data-ins-aud="' + a + '">' + a + '</button>';
      }).join('') + '</div>' + details + '</div>';
  }
  function paint(resetScroll) {
    if (!D) return;
    var y = sc.scrollTop;
    root.classList.toggle('ins-editing', edit);
    dots.style.display = edit ? 'none' : ''; saveBtn.hidden = !edit;
    body.innerHTML = top() + (tab === 'overview' ? overview() : tab === 'engagement' ? engagement() : audience()) +
      (edit ? '<div class="ins-sec"><button class="ghost ins-cancel" data-ins-cancel>Cancel editing</button></div>' : '') +
      '<div class="ins-end"></div>';
    if (resetScroll === false) sc.scrollTop = y;
  }

  function startEdit() {
    E = clone(M);
    SERIES_KEYS.forEach(function (k) { if (!E[k] || E[k].length < 2) E[k] = (E[k] && E[k].length) ? [E[k][0], E[k][0]] : [0, 0]; });
    edit = true; thumbFile = null; thumbPreview = null; paint(false);
  }
  function stopEdit() {
    edit = false; E = null; thumbFile = null;
    if (thumbPreview) { try { URL.revokeObjectURL(thumbPreview); } catch (e) {} }
    thumbPreview = null; paint(false);
  }
  function collect() {
    var data = {labels:{}}, bad = null;
    NUM_KEYS.forEach(function (k) {
      if (E[k] === undefined || bad) return;
      var v = k === 'avg_watch_seconds' && typeof E[k] === 'string' ? parseClock(E[k]) : toNum(E[k]);
      if (String(E[k]).trim() === '') v = 0;
      if (!isFinite(v) || v < 0) bad = k; else data[k] = v;
    });
    SERIES_KEYS.forEach(function (k) {
      if (bad || !E[k]) return;
      data[k] = E[k].map(function (v) { var x = String(v).trim() === '' ? 0 : toNum(v); if (!isFinite(x) || x < 0) bad = k; return x; });
    });
    LIST_KEYS.forEach(function (k) {
      if (bad || !E[k]) return;
      /* untouched fixed labels, no value typed: nothing to save, stays blank */
      if (E[k].every(function (r) { return String(r.value).trim() === '' && (!String(r.label || '').trim() || PRESET[k].indexOf(r.label) >= 0); })) { data[k] = []; return; }
      data[k] = E[k].filter(function (r) { return String(r.label || '').trim() || String(r.value).trim(); }).map(function (r) {
        var x = toNum(r.value); if (!String(r.label || '').trim() || !isFinite(x) || x < 0) bad = k;
        return {label:String(r.label || '').trim(), value:x};
      });
    });
    Object.keys(E.labels || {}).forEach(function (l) { data.labels[l] = String(E.labels[l] || ''); });
    return bad ? {bad:bad} : {data:data};
  }
  var NAMES = {views:'Views', viewers:'Viewers', avg_watch_seconds:'Average watch time', follows:'Follows', profile_visits:'Profile visits',
    likes:'Likes', comments:'Comments', reposts:'Reposts', shares:'Shares', saves:'Saves', skip_rate:'Skip rate', share_rate:'Share rate',
    like_rate:'Like rate', save_rate:'Save rate', repost_rate:'Repost rate', comment_rate:'Comment rate', follower_pct:'Followers %',
    non_follower_pct:'Non-followers %', views_all:'Views graph (All)', views_followers:'Views graph (Followers)', views_non:'Views graph (Non-followers)',
    retention:'Watch graph', like_curve:'Likes graph', sources:'Top sources', age:'Age', country:'Country', gender:'Gender'};
  function save() {
    var c = collect();
    if (c.bad) { CG.toast((NAMES[c.bad] || c.bad) + ': sirf 0 ya us se bara number likho (aur har row ka naam)'); return; }
    saveBtn.disabled = true; saveBtn.textContent = 'Saving…';
    var base = '/posts/' + encodeURIComponent(id) + '/insights';
    var first = Promise.resolve();
    if (thumbFile) {
      var form = new FormData(); form.append('media', thumbFile);
      first = CG.api(base + '/thumbnail', {method:'POST', form:form});
    }
    first.then(function () {
      return CG.api(base + '/custom', {method:'PUT', body:{data:c.data}});
    }).then(function (j) {
      custom = j.custom; M = merged();
      saveBtn.disabled = false; saveBtn.textContent = 'Save';
      stopEdit(); CG.toast('Insights saved permanently');
    }).catch(function (e) {
      saveBtn.disabled = false; saveBtn.textContent = 'Save'; CG.apiError(e);
    });
  }
  function openMenu() {
    var layer = sheet('<button class="menu-row" data-ins-m="edit">' + CG.icon('compose', 23, 1.7) + ' Edit post</button>' +
      (custom ? '<button class="menu-row" data-ins-m="reset">' + CG.icon('repost', 23, 1.7) + ' Reset to real data</button>' : '') +
      '<button class="menu-row" data-ins-m="more">' + CG.icon('dots', 23, 1.7) + ' More options</button>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
    layer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ins-m]'); if (!b) return;
      e.stopPropagation();
      var m = b.dataset.insM;
      if (layer.classList && layer.classList.contains('sheet-layer')) layer.remove();
      if (m === 'edit') startEdit();
      else if (m === 'more') CG.openMenu(id);
      else if (m === 'reset') {
        CG.api('/posts/' + encodeURIComponent(id) + '/insights/custom', {method:'DELETE'}).then(function () {
          custom = null; M = merged(); paint(false); CG.toast('Real data wapas aa gaya');
        }).catch(CG.apiError);
      }
    });
  }
  function askDiscard(then) {
    var layer = sheet('<h2>Changes save nahi hue</h2><p class="sheet-note" style="margin-top:0">Editor band karne se ye changes chale jayenge.</p>' +
      '<button class="menu-row danger" data-ins-d="yes">Discard changes</button>' +
      '<button class="menu-row" data-act="close">Keep editing</button>');
    layer.addEventListener('click', function (e) {
      if (!e.target.closest('[data-ins-d]')) return;
      if (layer.classList && layer.classList.contains('sheet-layer')) layer.remove();
      stopEdit(); if (then) then();
    });
  }

  root.addEventListener('click', function (e) {
    if (e.target.closest('[data-ins-back]')) { if (edit) askDiscard(close); else close(); return; }
    if (e.target.closest('[data-ins-save]')) { save(); return; }
    if (e.target.closest('[data-ins-cancel]')) { askDiscard(); return; }
    if (e.target.closest('[data-ins-boost]')) { CG.openBoost(id); return; }
    if (e.target.closest('[data-ins-menu]')) { openMenu(); return; }
    if (e.target.closest('[data-ins-thumb]')) { fileIn.value = ''; fileIn.click(); return; }
    var inf = e.target.closest('[data-ins-info]');
    if (inf) {
      CG.sheet('<h2>' + CG.esc(inf.dataset.insInfo) + '</h2><p class="sheet-note" style="margin-top:0">' +
        (custom ? 'Ye numbers tumne Edit post se khud save kiye hain. ⋮ → Reset to real data se asal Chaosgram numbers wapas aa jate hain.'
                : 'Ye numbers tumhari ' + noun.toLowerCase() + ' ke asal Chaosgram numbers hain. ⋮ → Edit post se tum inhein badal sakte ho.') + '</p>' +
        '<button class="ghost" data-act="close">Theek hai</button>');
      return;
    }
    var t = e.target.closest('[data-ins-tab]');
    if (t) { tab = t.dataset.insTab; paint(); sc.scrollTop = 0; return; }
    var f = e.target.closest('[data-ins-filter]');
    if (f) { vFilter = f.dataset.insFilter; paint(false); return; }
    var a = e.target.closest('[data-ins-aud]');
    if (a) { aud = a.dataset.insAud; paint(false); return; }
    var ap = e.target.closest('[data-ins-addpt]');
    if (ap) { var s1 = E[ap.dataset.insAddpt]; s1.push(s1.length ? s1[s1.length - 1] : 0); paint(false); return; }
    var dp = e.target.closest('[data-ins-delpt]');
    if (dp) { var s2 = E[dp.dataset.insDelpt]; if (s2.length > 2) s2.pop(); paint(false); return; }
    var ar = e.target.closest('[data-ins-addrow]');
    if (ar) { (E[ar.dataset.insAddrow] = E[ar.dataset.insAddrow] || []).push({label:'', value:''}); paint(false); return; }
    var dr = e.target.closest('[data-ins-delrow]');
    if (dr) { E[dr.dataset.insDelrow].splice(+dr.dataset.i, 1); paint(false); return; }
    if (edit) {
      var svg = e.target.closest('svg[data-handles]');
      if (svg && !e.target.closest('.ins-pt')) { if (dragged) { dragged = false; return; } var hp = nearest(svg, svgPoint(svg, e)); if (hp && hp.d < 34) return; addPointAt(svg, e); return; }
    }
    if (e.target.closest('[data-ins-play]')) {
      if (edit) return;
      if (p.kind === 'reel') { if (root.classList.contains('ins-layer')) root.remove(); CG.openReel(id); }
      else CG.toast('Video Posts page par chal rahi hai');
    }
  });
  fileIn.addEventListener('change', function () {
    var f = fileIn.files && fileIn.files[0]; if (!f) return;
    if (!/^image\//.test(f.type)) { CG.toast('Thumbnail ke liye photo chuno'); return; }
    thumbFile = f; if (thumbPreview) { try { URL.revokeObjectURL(thumbPreview); } catch (e) {} }
    thumbPreview = URL.createObjectURL(f); paint(false);
  });
  root.addEventListener('input', function (e) {
    var el = e.target; if (!edit || !el.classList || !el.classList.contains('ins-in')) return;
    if (el.dataset.k) E[el.dataset.k] = el.value;
    else if (el.dataset.l) { E.labels = E.labels || {}; E.labels[el.dataset.l] = el.value; }
    else if (el.dataset.s) E[el.dataset.s][+el.dataset.i] = el.value;
    else if (el.dataset.list) E[el.dataset.list][+el.dataset.i][el.dataset.f] = el.value;
  });
  root.addEventListener('change', function (e) {
    var el = e.target; if (!edit || !el.dataset) return;
    if (el.hasAttribute('data-ins-likeshow')) { E.labels = E.labels || {}; E.labels.like_show = el.checked ? '1' : '0'; paint(false); return; }
    if (el.dataset.s) repaintChart(el.dataset.s);
    if (el.dataset.l && /^views_/.test(el.dataset.l)) repaintChart('views_' + vFilter);
    if (el.dataset.l && /^like_/.test(el.dataset.l)) repaintChart('like_curve');
  });

  /* ---- graph editing: drag points, tap to add ---- */
  function geo(svg) {
    var g = svg.dataset;
    return {L:+g.l, R:+g.r, T:+g.t, B:+g.b, H:+g.h, W:+g.w, max:+g.max, key:g.handles};
  }
  function svgPoint(svg, e) {
    var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = svg.getScreenCTM(); return m ? pt.matrixTransform(m.inverse()) : {x:0, y:0};
  }
  function valueAt(G, y) {
    var v = (1 - (y - G.T) / (G.H - G.T - G.B)) * G.max;
    v = Math.max(0, Math.min(G.max, v));
    return PCT_SERIES[G.key] ? Math.round(v * 10) / 10 : Math.round(v);
  }
  function addPointAt(svg, e) {
    var G = geo(svg), P = svgPoint(svg, e), s = E[G.key];
    var x01 = Math.max(0, Math.min(1, (P.x - G.L) / (G.W - G.L - G.R)));
    var idx = Math.max(1, Math.min(s.length, Math.ceil(x01 * (s.length - 1))));
    s.splice(idx, 0, valueAt(G, P.y));
    paint(false);
  }
  /* Drag (editor mode only). Finger down on/near a point grabs it; moving
     up/down sets its value, moving left/right slides to the neighbouring
     points and sets them too (draw the curve with one finger). While a drag
     runs the page does not scroll (chart has touch-action:none in editor
     mode + touchmove preventDefault); outside the chart, and always after
     Save, the page scrolls normally. */
  var drag = null;
  function nearest(svg, P) {
    var best = null;
    svg.querySelectorAll('.ins-pt').forEach(function (pt) {
      var dx = +pt.getAttribute('cx') - P.x, dy = +pt.getAttribute('cy') - P.y, d = Math.sqrt(dx * dx + dy * dy);
      if (!best || d < best.d) best = {c:pt, d:d, dx:Math.abs(dx)};
    });
    return best;
  }
  function setAt(P) {
    var G = drag.G, pts = drag.svg.querySelectorAll('.ins-pt');
    var y = Math.max(G.T, Math.min(G.H - G.B, P.y));
    var i = drag.i, bx = Infinity;                   /* the point whose column the finger is over */
    Array.prototype.forEach.call(pts, function (pt, k) { var dx = Math.abs(+pt.getAttribute('cx') - P.x); if (dx < bx) { bx = dx; i = k; } });
    drag.i = i; drag.moved = true;
    pts[i].setAttribute('cy', y.toFixed(1));
    var v = valueAt(G, y);
    /* finger above the chart top = bigger than the current scale: keeps growing
       (the chart rescales when the finger lifts), so a flat 0 graph can be drawn up */
    if (P.y < G.T && !PCT_SERIES[G.key]) v = Math.round(Math.max(G.max, 1) * (1 + (G.T - P.y) / Math.max(20, G.H - G.T - G.B) * 3));
    E[G.key][i] = v;
    var d = Array.prototype.map.call(pts, function (pt, k) { return (k ? 'L' : 'M') + pt.getAttribute('cx') + ' ' + pt.getAttribute('cy'); }).join(' ');
    var line = drag.svg.querySelector('.ins-line'); if (line) line.setAttribute('d', d);
    var inp = root.querySelector('input[data-s="' + G.key + '"][data-i="' + i + '"]');
    if (inp) inp.value = E[G.key][i];
  }
  root.addEventListener('pointerdown', function (e) {
    if (!edit || !e.target.closest) return;
    var svg = e.target.closest('svg[data-handles]'); if (!svg) return;
    var P = svgPoint(svg, e), hit = nearest(svg, P);
    var grab = e.target.closest('.ins-pt') ? e.target.closest('.ins-pt') : (hit && hit.d < 34 ? hit.c : null);
    if (!grab) return;                                   /* empty space: a tap there adds a point (click handler) */
    e.preventDefault();
    drag = {c:grab, svg:svg, G:geo(svg), i:+grab.dataset.i, moved:false};
    try { svg.setPointerCapture(e.pointerId); } catch (x) {}
  });
  root.addEventListener('pointermove', function (e) {
    if (!drag) return; e.preventDefault(); setAt(svgPoint(drag.svg, e));
  });
  root.addEventListener('touchmove', function (e) { if (drag) e.preventDefault(); }, {passive:false});
  function endDrag() {
    if (!drag) return;
    var key = drag.G.key; dragged = drag.moved; drag = null;
    repaintChart(key);
    setTimeout(function () { dragged = false; }, 350);
  }
  root.addEventListener('pointerup', endDrag);
  root.addEventListener('pointercancel', endDrag);

  CG.api('/posts/' + encodeURIComponent(id) + '/insights').then(function (j) {
    D = j.insights || j;
    if (D.post) CG.mapItem(D.post);
    custom = D.custom || null;
    M = merged();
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
