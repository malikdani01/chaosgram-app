/* Chaosgram — app state, filled from the real backend (see js/api.js).
   Nothing here is seed/placeholder data any more: the feed, reels, profile,
   chats and notifications all come from the API, so the same account looks
   the same on every phone. UI/measurements are untouched — API objects are
   mapped once, here, into the shape the 5 measured pages already render. */
CG.user = null;                  // logged-in user from /auth/me
CG.ME = '';                      // CG.user.username
CG.avatarURL = '';
CG.inboxTab = 'All';
CG.profileTab = 'posts';
CG.current = 'home';
CG.D = {feed:[], feedFallback:false, stories:[], reels:[], explore:[],
        conversations:[], profileItems:[], notifications:[], unread:0};
CG.items = {};                   // id -> item, ONE object per post everywhere
CG.avatars = {};                 // username -> avatar_url (may be null)
CG.follows = {};
CG.VERIFIED = CG.VERIFIED || {};                 // username -> bool, from the API verified flag

CG.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
CG.fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };
/* views on grid thumbnails: 3,261 in full, 10K from ten thousand up */
CG.tileViews = function (n) { n = Number(n || 0); return n < 10000 ? CG.fmt(n) : CG.compact(n); };
/* dashboard card on the profile: thousands as T (5.9T), as the user asked */
CG.compactT = function (n) { return CG.compact(n).replace(/K$/, 'T'); };
/* Action-row counts, reference style: 52, 221, 1234 -> 1.2K, 4400 -> 4.4K,
   128000 -> 128K, 1200000 -> 1.2M (truncated, never rounded up) */
CG.compact = function (n) {
  n = Number(n || 0);
  function trim(v) { return (Math.floor(v * 10) / 10).toFixed(1).replace(/\.0$/, ''); }
  if (n >= 1e6) return trim(n / 1e6) + 'M';
  if (n >= 1e5) return Math.floor(n / 1e3) + 'K';
  if (n >= 1e3) return trim(n / 1e3) + 'K';
  return String(n);
};
/* count beside an icon; 0 shows no number (cleaner than a row of zeros) */
CG.countText = function (n) { return n ? CG.compact(n) : ''; };
/* Feed timestamp, reference style: 23 MINUTES AGO / 6 HOURS AGO / 2 DAYS AGO */
CG.longTime = function (iso) {
  if (!iso) return '';
  var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  function ago(n, u) { return n + ' ' + u + (n === 1 ? '' : 'S') + ' AGO'; }
  if (s < 60) return 'JUST NOW';
  if (s < 3600) return ago(Math.floor(s / 60), 'MINUTE');
  if (s < 86400) return ago(Math.floor(s / 3600), 'HOUR');
  if (s < 604800) return ago(Math.floor(s / 86400), 'DAY');
  if (s < 2629746) return ago(Math.floor(s / 604800), 'WEEK');
  return new Date(iso).toLocaleDateString('en-GB', {day:'numeric', month:'long', year:'numeric'}).toUpperCase();
};
CG.timeAgo = function (iso) {
  var s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return 'just now';
  if (s < 3600) return Math.floor(s / 60) + ' min ago';
  if (s < 86400) return Math.floor(s / 3600) + ' h ago';
  if (s < 604800) return Math.floor(s / 86400) + ' d ago';
  return Math.floor(s / 604800) + ' w ago';
};
/* Inbox style, no spaces: now / 5m / 1h / 2d / 1w (reference shows \u00b7 1w) */
CG.shortTime = function (iso) { return iso ? CG.timeAgo(iso).replace(' ago', '').replace('just now', 'now').replace(' min', 'm').replace(/ ([hdw])$/, '$1') : ''; };

/* Dev uploads come back as /uploads/x.jpg (relative to the API);
   Cloudinary URLs are absolute. Front-end assets stay relative. */
CG.mediaURL = function (u) {
  if (!u) return '';
  return u.charAt(0) === '/' ? CG.API_ORIGIN + u : u;
};

/* ---- Performance (2026-12-20, Ammar: Search/Profile scroll lag) ---------
   Asal wajah: har grid tile ORIGINAL upload load/decode kar rahi thi, aur har
   video tile ek asal <video preload=metadata> thi - Search par darjanon
   video decoders + bari photos ek sath, is liye scroll atak raha tha.
   Cloudinary har size URL se hi bana deta hai: grid ko chhoti thumbnail,
   avatar ko chhota crop, feed ko screen-size photo, video ko poster frame.
   Look/measurements bilkul wahi - sizes phone ki DPR se oopar rakhe hain.
   Ghair-Cloudinary URL (dev uploads, data:) waisay ke waisay guzar jate hain. */
CG.cld = function (u, t) {
  if (!u || u.indexOf('res.cloudinary.com/') < 0) return u || '';
  var i = u.indexOf('/upload/');
  if (i < 0) return u;
  var rest = u.slice(i + 8);
  if (/^(w_|h_|c_|f_|q_|so_)/.test(rest)) return u;   /* pehle se transformed */
  return u.slice(0, i + 8) + t + '/' + rest;
};
CG.isVideoURL = function (u) { return /\/video\/upload\//.test(u || '') || /\.(mp4|mov|webm|m4v)(\?|$)/i.test(u || ''); };
/* Media kisam ek hi jagah tay hoti hai (v54): API media_type / cache ka
   mediaType agar sahi 'video' ya 'image' hai to wahi, warna (field ghayab,
   purana cache, ajeeb value) URL se pehchano - Cloudinary /video/upload/
   ya .mp4/.mov/.webm/.m4v. Is se koi video ghalti se photo nahi banti. */
CG.normMediaType = function (t, src) {
  t = String(t || '').toLowerCase();
  if (t === 'video' || t === 'image') return t;
  return CG.isVideoURL(src) ? 'video' : 'image';
};
/* Video ka pehla frame, photo ki tarah. Cloudinary par hi mumkin hai. */
CG.posterURL = function (u, t) {
  if (!u || u.indexOf('res.cloudinary.com/') < 0) return '';
  return CG.cld(u, 'so_0,' + t).replace(/\.(mp4|mov|webm|m4v|avi|mkv)(\?.*)?$/i, '.jpg');
};
/* Grid thumbnail: tile ~128x172 CSS, 360px wide = DPR ~2.8 tak saaf. */
CG.thumbURL = function (u, isVideo, t) {
  t = t || 'w_360,h_482,c_fill,f_auto,q_auto';
  return isVideo ? (CG.posterURL(u, t) || '') : CG.cld(u, t);
};
CG.avaURL = function (u) { return CG.cld(u, 'w_256,h_256,c_fill,f_auto,q_auto'); };

/* No profile photo yet? A clean initial-letter avatar, never a broken image. */
CG.initialAvatar = function (name) {
  var s = String(name || '?').trim();
  var ch = (s.charAt(0) || '?').toUpperCase();
  var hues = [265, 205, 160, 25, 330, 190, 95, 285], h = 0;
  for (var i = 0; i < s.length; i++) h += s.charCodeAt(i);
  var hue = hues[h % hues.length];
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="hsl(' + hue + ',42%,38%)"/>' +
    '<stop offset="1" stop-color="hsl(' + ((hue + 45) % 360) + ',46%,24%)"/></linearGradient></defs>' +
    '<rect width="160" height="160" fill="url(#g)"/>' +
    '<text x="80" y="104" font-family="Inter,Roboto,sans-serif" font-size="72" font-weight="600" ' +
    'fill="#f5f7fa" text-anchor="middle">' + CG.esc(ch) + '</text></svg>';
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};
CG.rememberUser = function (u) {
  if (!u || !u.username) return;
  if (u.avatar_url !== undefined) CG.avatars[u.username] = u.avatar_url ? CG.mediaURL(u.avatar_url) : null;
  if (u.is_following !== undefined) CG.follows[u.username] = !!u.is_following;
  if (u.is_verified !== undefined) CG.VERIFIED[u.username] = !!u.is_verified;
  else if (u.verified) CG.VERIFIED[u.username] = true;  /* only if the API says so */
};
CG.avatarOf = function (user, url) {
  if (url) return CG.avaURL(CG.mediaURL(url));
  if (user === CG.ME && CG.avatarURL) return CG.avatarURL;
  if (CG.avatars[user]) return CG.avaURL(CG.avatars[user]);
  var def = CG.defaultAvatarURL && CG.defaultAvatarURL();
  return def ? CG.avaURL(def) : CG.initialAvatar(user);
};

CG.toast = function (msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(CG._tt); CG._tt = setTimeout(function () { t.hidden = true; }, 2400);
};
CG.apiError = function (e) { if (!e || e.status !== 401) CG.toast((e && e.message) || 'Something went wrong'); };

/* API post -> the item shape the measured pages render. Same post seen in
   feed + search + profile is the SAME object, so a like updates everywhere. */
CG.mapItem = function (p) {
  if (!p || !p.id) return null;
  CG.avatars[p.username] = p.avatar_url ? CG.mediaURL(p.avatar_url) : (CG.avatars[p.username] || null);
  /* a follow tapped WHILE a background refresh was in flight wins over the
     refresh's older snapshot (same for like/save/repost below) */
  if (p.is_following !== undefined &&
      !(CG._loadingSince && (CG._followLocalAt || {})[p.username] >= CG._loadingSince))
    CG.follows[p.username] = !!p.is_following;
  var it = CG.items[p.id] || (CG.items[p.id] = {});
  var keepLocal = (CG._loadingSince && it._localAt >= CG._loadingSince)
    ? {liked:it.liked, likes:it.likes, saved:it.saved, saves:it.saves,
       reposted:it.reposted, reposts:it.reposts} : null;
  if (p.source !== undefined) it.daily = p.source === 'daily_feed';
  it.id = p.id; it.kind = p.kind; it.user = p.username; it.own = p.username === CG.ME;
  var src = CG.mediaURL(p.media_url);
  if (it.src && it.src !== src) { it.mediaWidth = 0; it.mediaHeight = 0; }  /* media replaced */
  it.src = src; it.mediaType = CG.normMediaType(p.media_type || p.mediaType, src);
  /* natural ratio: API dimensions win; absent fields keep anything already
     learned on this phone (components.js CG.ratioFor) */
  if (p.media_width > 0 && p.media_height > 0) {
    it.mediaWidth = Number(p.media_width); it.mediaHeight = Number(p.media_height);
  }
  it.caption = p.caption || '';
  it.audio = p.audio_label || 'Original audio';
  it.audioLabel = p.audio_label || '';
  it.sub = p.audio_label || '';
  it.likes = p.likes_count || 0; it.comments = p.comments_count || 0;
  it.saves = p.saves_count || 0;
  it.reposts = p.reposts_count || 0; it.reposted = !!p.reposted_by_me;
  it.shares = p.shares_count || 0;
  /* backend: author_verified on posts (the tick is the author's, not the
     post's); authoritative both ways, so un-verifying also takes effect */
  if (p.author_verified !== undefined) CG.VERIFIED[p.username] = !!p.author_verified;
  else if (p.is_verified !== undefined) CG.VERIFIED[p.username] = !!p.is_verified;
  it.liked = !!p.liked_by_me; it.saved = !!p.saved_by_me;
  /* views_count (current API) or view_count (older); an endpoint that
     omits both keeps the count already known; counts only ever grow.
     Search tiles always show eye + quantity (0 included, Ammar's call). */
  var vc = p.views_count !== undefined ? p.views_count : p.view_count;
  if (vc !== undefined && vc !== null) it.viewCount = Math.max(it.viewCount || 0, Number(vc) || 0);
  it.views = p.kind === 'reel' && it.viewCount > 0 ? CG.compact(it.viewCount) : null;
  it.time = CG.timeAgo(p.created_at); it.created_at = p.created_at;
  if (keepLocal) for (var k in keepLocal) it[k] = keepLocal[k];
  return it;
};
CG.mapItems = function (arr) { return (arr || []).map(CG.mapItem).filter(Boolean); };
CG.findItem = function (id) { return CG.items[id]; };
CG.isLiked = function (id) { var i = CG.items[id]; return !!(i && i.liked); };
CG.isSaved = function (id) { var i = CG.items[id]; return !!(i && i.saved); };
CG.likeCount = function (item) { return item ? (item.likes || 0) : 0; };
CG.commentCount = function (item) { return item ? (item.comments || 0) : 0; };

CG.setMe = function (u) {
  var oldUsername=CG.ME; if(u && oldUsername && oldUsername!==u.username) CG.profileEditorMode=false;
  CG.user = u; CG.ME = u ? u.username : '';
  if (u) {
    CG.rememberUser(u);
    CG.avatarURL = u.avatar_url ? CG.avaURL(CG.mediaURL(u.avatar_url))
      : (CG.defaultAvatarURL && CG.defaultAvatarURL()) ? CG.avaURL(CG.defaultAvatarURL())
      : CG.initialAvatar(u.display_name || u.username);
    try { /* phone language, for Audience aggregates only (3+ people) */
      if (navigator.language && u.language !== navigator.language && CG.api) {
        u.language = navigator.language;
        var f = new FormData(); f.append('language', navigator.language);
        CG.api('/users/me/profile', {method:'PATCH', form:f}).catch(function () {});
      }
    } catch (e) {}
  }
};

/* ---- Saved data: instant open (2026-12-21) -------------------------------
   Render's free API sleeps after ~15 min and waking takes up to a minute.
   Instead of staring at "Waking up the server…" on every open, the last
   data this phone loaded is kept in localStorage and painted immediately;
   the fresh load runs behind it and replaces it when it lands (js/auth.js
   CG.enterApp). The waking screen is only for the very first open / no
   saved data. This is plain on-phone caching of the user's OWN data — the
   server still sleeps whenever nobody is using the app, nothing keeps it
   awake.
   - One entry per user id, plus a "last user" pointer (the id is not known
     until /auth/me answers, which is the slow call we are hiding). Saving
     deletes every OTHER user's entry, logout/session-end deletes it all,
     and a fresh /auth/me that names a different user discards the saved
     paint and loads properly — so one account's feed can never stick
     around under another.
   - What is saved: the mapped feed / stories / reels / explore / own
     profile items (one copy per post, lists are id arrays), the inbox
     LIST (previews only, never chat threads), notifications, avatars /
     follows / verified for the people in those lists, and the user's own
     profile fields the app renders (no email, no tokens — tokens have
     their own key in js/api.js). Capped well under the localStorage quota,
     shrinking the lists rather than failing if a big account overflows.
   - Stories older than 24h are dropped on restore, relative times are
     recomputed, and anything saved over 30 days ago is ignored. */
(function () {
  var PREFIX = 'chaosgram-cache-v1:';
  var LAST = PREFIX + 'last-user';
  var MAX_CHARS = 1200000;                 /* ~2.4MB as UTF-16, quota is ~5MB */
  var LEVELS = [
    {feed:40, reels:40, explore:200, profileItems:100, stories:60, conversations:100, notifications:50},
    {feed:25, reels:20, explore:30, profileItems:60,  stories:40, conversations:50,  notifications:30},
    {feed:15, reels:10, explore:0,  profileItems:30,  stories:30, conversations:30,  notifications:0}
  ];
  var USER_FIELDS = ['id','username','display_name','avatar_url','bio','posts_count',
    'followers_count','following_count','is_verified','verified','is_admin','language',
    /* own optional audience fields: Edit profile must not open blank and
       wipe them on a save made while the server is still waking */
    'birth_year','gender','country','city'];

  function keyFor(id) { return PREFIX + String(id); }
  function keys() {
    var out = [];
    try { for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf(PREFIX) === 0) out.push(k);
    } } catch (e) {}
    return out;
  }

  /* no id = everything (logout); an id = just that user (+ pointer if his) */
  CG.clearCache = function (id) {
    try {
      if (id == null) { keys().forEach(function (k) { localStorage.removeItem(k); }); return; }
      localStorage.removeItem(keyFor(id));
      if (localStorage.getItem(LAST) === String(id)) localStorage.removeItem(LAST);
    } catch (e) {}
  };

  function snapshot(lim) {
    var items = {}, people = {};
    function ids(list, n) {
      return (list || []).slice(0, n).map(function (it) {
        if (!items[it.id]) {
          var copy = {};
          for (var k in it) if (k !== '_localAt') copy[k] = it[k];
          items[it.id] = copy;
        }
        people[it.user] = true;
        return it.id;
      });
    }
    var stories = (CG.D.stories || []).slice(0, lim.stories);
    var conversations = (CG.D.conversations || []).slice(0, lim.conversations);
    var notifications = (CG.D.notifications || []).slice(0, lim.notifications);
    stories.forEach(function (s) { people[s.user] = true; });
    conversations.forEach(function (c) { people[c.username] = true; });
    notifications.forEach(function (n) { if (n.actor_username) people[n.actor_username] = true; });
    people[CG.ME] = true;
    var user = {};
    USER_FIELDS.forEach(function (f) { if (CG.user[f] !== undefined) user[f] = CG.user[f]; });
    var data = {
      v:1, savedAt:Date.now(), user:user, items:items,
      feed:ids(CG.D.feed, lim.feed), daily:ids(CG.D.daily, 30), feedFallback:!!CG.D.feedFallback,
      reels:ids(CG.D.reels, lim.reels), explore:ids(CG.D.explore, lim.explore),
      profileItems:ids(CG.D.profileItems, lim.profileItems),
      stories:stories, conversations:conversations,
      notifications:notifications, unread:CG.D.unread || 0,
      avatars:{}, follows:{}, verified:{}
    };
    /* people() ran during ids() too, so prune the lookup maps last */
    Object.keys(people).forEach(function (u) {
      if (u in CG.avatars) data.avatars[u] = CG.avatars[u];
      if (u in CG.follows) data.follows[u] = CG.follows[u];
      if (u in CG.VERIFIED) data.verified[u] = CG.VERIFIED[u];
    });
    return data;
  }

  CG.saveCache = function () {
    if (!CG.user || CG.user.id == null) return;
    var mine = keyFor(CG.user.id);
    keys().forEach(function (k) {          /* only this account lives on the phone */
      if (k !== mine && k !== LAST) try { localStorage.removeItem(k); } catch (e) {}
    });
    for (var i = 0; i < LEVELS.length; i++) {
      var text;
      try { text = JSON.stringify(snapshot(LEVELS[i])); } catch (e) { return; }
      if (text.length > MAX_CHARS && i < LEVELS.length - 1) continue;
      try {
        localStorage.setItem(mine, text);
        localStorage.setItem(LAST, String(CG.user.id));
        return;
      } catch (e) { /* quota: fall through to the smaller snapshot */ }
    }
    CG.clearCache(CG.user.id);             /* could not save: no half-stale entry */
  };

  /* id given (just logged in) = only that user's; none = the last user */
  CG.readCache = function (id) {
    try {
      if (id == null) id = localStorage.getItem(LAST);
      if (id == null || id === '') return null;
      var data = JSON.parse(localStorage.getItem(keyFor(id)) || 'null');
      if (!data || data.v !== 1 || !data.user || String(data.user.id) !== String(id) ||
          !data.user.username || Date.now() - (data.savedAt || 0) > 30 * 864e5) {
        CG.clearCache(id);
        return null;
      }
      return data;
    } catch (e) { return null; }
  };

  CG.restoreCache = function (data) {
    if (!data) return false;
    try {
      CG.avatars = data.avatars || {}; CG.follows = data.follows || {};
      CG.VERIFIED = data.verified || {};
      CG.setMe(data.user);
      CG.items = {};
      Object.keys(data.items || {}).forEach(function (id) {
        var it = data.items[id];
        if (!it || it.id == null) return;
        it.own = it.user === CG.ME;
        it.mediaType = CG.normMediaType(it.mediaType || it.media_type, it.src); /* purana cache bhi sahi */
        it.time = CG.timeAgo(it.created_at);   /* "5 min ago" must age honestly */
        CG.items[id] = it;
      });
      function list(ids) {
        return (ids || []).map(function (id) { return CG.items[id]; }).filter(Boolean);
      }
      var dayAgo = Date.now() - ((CG.brand && CG.brand.story_hours) || 24) * 36e5;
      CG.D = {
        feed:list(data.feed), daily:list(data.daily), feedFallback:!!data.feedFallback,
        stories:(data.stories || []).filter(function (s) {
          var t = s.created_at ? new Date(s.created_at).getTime() : 0;
          return !t || t > dayAgo;             /* expired stories stay expired */
        }),
        reels:list(data.reels), explore:list(data.explore),
        conversations:data.conversations || [], profileItems:list(data.profileItems),
        notifications:data.notifications || [], unread:data.unread || 0
      };
      CG.orderDaily();
      return true;
    } catch (e) { return false; }
  };

  /* likes/messages seen since the last load are in the snapshot too, if he
     just closes the app (Android kills PWAs without much warning) */
  try {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && CG.user) CG.saveCache();
    });
    window.addEventListener('pagehide', function () { if (CG.user) CG.saveCache(); });
  } catch (e) {}
})();

/* ---- Daily feed order (2026-12-29) --------------------------------------
   The server brings one batch of real posts and reels a day (src/feed.js).
   Every open of the app shuffles it: another post, another reel and another
   first reel on the Reels page each time, until all have had their turn.
   Inside one open the order never moves, so the fresh load that follows the
   saved paint does not swap what is being watched. */
(function () {
  var KEY = 'cg-daily-tops', seed = Math.random(), tops = {};
  CG.newOpen = function () { seed = Math.random(); tops = {}; };
  function rank(id) {
    var h = Math.floor(seed * 4294967296) | 0, s = String(id);
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13;
    return h >>> 0;
  }
  function shuffled(list) { return list.slice().sort(function (a, b) { return rank(a.id) - rank(b.id); }); }
  /* the first item: the one that has waited longest to be first */
  function lead(slot, list, not) {
    list = shuffled(list);
    if (list.length < 2) return list;
    var top = list.filter(function (x) { return x.id === tops[slot]; })[0];
    if (!top) {
      var past = {};
      try { past = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
      var used = past[slot] || [];
      top = list.filter(function (x) { return x.id !== not; }).sort(function (a, b) {
        return used.lastIndexOf(a.id) - used.lastIndexOf(b.id);
      })[0];
      tops[slot] = top.id;
      past[slot] = used.filter(function (id) { return id !== top.id; }).concat(top.id).slice(-40);
      try { localStorage.setItem(KEY, JSON.stringify(past)); } catch (e) {}
    }
    return [top].concat(list.filter(function (x) { return x !== top; }));
  }
  CG.orderDaily = function () {
    var feed = CG.D.feed || [], daily = CG.D.daily || [];   /* the whole batch; Home shows 10 + 10 of it */
    if (daily.length) {
      var of = function (k) { return daily.filter(function (x) { return x.kind === k; }); };
      var posts = lead('post', of('post')).slice(0, 10), reels = lead('reel', of('reel')).slice(0, 10);
      var pair = seed < 0.5 ? [posts, reels] : [reels, posts], mix = [];
      for (var i = 0; i < 10; i++) pair.forEach(function (l) { if (l[i]) mix.push(l[i]); });
      var rest = feed.filter(function (x) { return !x.daily; });
      var isNew = function (x) { return x.own && Date.now() - new Date(x.created_at).getTime() < 6e5; };
      /* something you shared just now stays on top */
      CG.D.feed = rest.filter(isNew).concat(mix, rest.filter(function (x) { return !isNew(x); }));
    }
    var r = CG.D.reels || [];
    if (r.some(function (x) { return x.daily; }))
      CG.D.reels = lead('reels', r.filter(function (x) { return x.daily; }), tops.reel);
    var ex = CG.D.explore || [];
    CG.D.explore = shuffled(ex.filter(function (x) { return x.daily; })).concat(ex.filter(function (x) { return !x.daily; }));
  };
  /* Android keeps an installed app alive in the background: coming back after
     ten minutes counts as opening it again (never while something is open or
     being edited). */
  var away = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { away = Date.now(); return; }
    var ov = document.getElementById('overlay'), adm = document.getElementById('admin');
    if (!away || Date.now() - away < 6e5 || !CG.user || !CG._appLoaded || CG.profileEditorMode ||
        !ov.hidden || !adm.hidden || (CG.current !== 'home' && CG.current !== 'reels')) return;
    CG.newOpen(); CG.orderDaily(); CG.renderAll(); CG.route();
    ['page-home', 'reel-scroll'].forEach(function (id) { var el = document.getElementById(id); if (el) el.scrollTop = 0; });
    CG.loadAll().then(function () { if (ov.hidden && adm.hidden) { CG.renderAll(true); CG.route(); } }).catch(function () {});
  });
})();

/* One load for the whole app. Individual failures leave that page empty
   (with its empty state) instead of killing the whole app. */
CG.loadAll = function () {
  CG._loadingSince = Date.now();   /* taps after this beat this snapshot (mapItem) */
  /* a section that fails keeps what is already on screen (the saved paint)
     instead of blanking that page and then saving the blank over the cache */
  var failed = {};
  function soft(name, p, fallback) {
    return p.catch(function (e) { if (e.status === 401) throw e; failed[name] = true; return fallback; });
  }
  return Promise.all([
    CG.api('/feed?limit=40'),
    soft('stories', CG.api('/stories'), {stories:[]}),
    soft('reels', CG.api('/reels?limit=40'), {reels:[]}),
    /* explore_limit (default 200): yahan 60 hardcode tha, to admin ka bara
       number kabhi aa hi nahi sakta tha - ab config se manga jata hai */
    soft('explore', CG.api('/explore?limit=' + CG.num('explore_limit', 200)), {items:[]}),
    soft('conversations', CG.api('/conversations'), {conversations:[]}),
    soft('profileItems', CG.api('/users/' + encodeURIComponent(CG.ME) + '/posts?limit=100'), {posts:[]}),
    soft('notifications', CG.api('/notifications'), {notifications:[], unread_count:0})
  ]).then(function (r) {
    CG.D.feed = CG.mapItems(r[0].posts); CG.D.daily = CG.mapItems(r[0].daily); CG.D.feedFallback = !!r[0].fallback;
    if (!failed.stories) CG.D.stories = (r[1].stories || []).map(function (s) {
      CG.avatars[s.username] = s.avatar_url ? CG.mediaURL(s.avatar_url) : (CG.avatars[s.username] || null);
      return {id:s.id, user:s.username, img:CG.mediaURL(s.media_url), mediaType:s.media_type, created_at:s.created_at};
    });
    if (!failed.reels) CG.D.reels = CG.mapItems(r[2].reels);
    if (!failed.explore) CG.D.explore = CG.mapItems(r[3].items);
    if (!failed.conversations) {
      CG.D.conversations = r[4].conversations || [];
      CG.D.conversations.forEach(function (c) {
        CG.avatars[c.username] = c.avatar_url ? CG.mediaURL(c.avatar_url) : (CG.avatars[c.username] || null);
      });
    }
    if (!failed.profileItems) CG.D.profileItems = CG.mapItems(r[5].posts);
    if (!failed.notifications) { CG.D.notifications = r[6].notifications || []; CG.D.unread = r[6].unread_count || 0; }
    CG.orderDaily();
    CG.saveCache();                /* next open paints this instantly */
  }).finally(function () { CG._loadingSince = 0; });
};
/* After an upload / delete / edit: fresh data, same place on screen. */
CG.reload = function (keepScroll) {
  return CG.api('/auth/me').then(function (j) {
    CG.setMe(j.user);
    return CG.loadAll();
  }).then(function () { CG.renderAll(keepScroll); CG.route(); });
};
