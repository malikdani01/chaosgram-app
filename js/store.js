/* Chaosgram — state, persistence (localStorage + IndexedDB), helpers.
   Uploaded media blobs live in IndexedDB (videos are too big for localStorage).
   Likes / saves / follows / comments / messages / profile text live in localStorage. */
CG.DEFAULTS = {
  likes:{}, saves:{}, follows:{}, comments:{}, messages:{},
  profile:{name:'BroWasSerious',
           bio:'Just here to waste your time 😂\nDaily dose of unexpected chaos 💀\nFollow before you forget 👇'}
};
try { CG.S = Object.assign({}, CG.DEFAULTS, JSON.parse(localStorage.getItem('chaosgram') || '{}')); }
catch (e) { CG.S = JSON.parse(JSON.stringify(CG.DEFAULTS)); }
CG.S.profile = Object.assign({}, CG.DEFAULTS.profile, CG.S.profile);
CG.save = function () { try { localStorage.setItem('chaosgram', JSON.stringify(CG.S)); } catch (e) {} };

CG.uploads = [];                 // Ammar's own posts/reels, newest first
CG.avatarURL = 'assets/me.jpg';  // replaced if he sets his own avatar
CG.inboxTab = 'All';
CG.profileTab = 'posts';
CG.current = 'home';

CG.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
  return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
CG.fmt = function (n) { return Number(n || 0).toLocaleString('en-US'); };
CG.avatarOf = function (user) { return user === CG.ME ? CG.avatarURL : (CG.AVATARS[user] || 'assets/a8.jpg'); };

CG.toast = function (msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(CG._tt); CG._tt = setTimeout(function () { t.hidden = true; }, 2200);
};

CG.allItems = function () {
  return CG.uploads.concat(CG.SEED_POSTS, CG.SEED_REELS, CG.SEARCH_ITEMS, CG.PROFILE_SEED);
};
CG.findItem = function (id) { return CG.allItems().filter(function (i) { return i.id === id; })[0]; };
CG.isLiked = function (id) { return !!CG.S.likes[id]; };
CG.isSaved = function (id) { return !!CG.S.saves[id]; };
CG.likeCount = function (item) { return (item.likes || 0) + (CG.isLiked(item.id) ? 1 : 0); };
CG.commentCount = function (item) { return (item.comments || 0) + (CG.S.comments[item.id] || []).length; };

/* ---- IndexedDB ---- */
CG.db = function () {
  if (CG._db) return CG._db;
  CG._db = new Promise(function (res, rej) {
    var r = indexedDB.open('chaosgram', 1);
    r.onupgradeneeded = function () {
      r.result.createObjectStore('media', {keyPath:'id'});
      r.result.createObjectStore('kv');
    };
    r.onsuccess = function () { res(r.result); };
    r.onerror = function () { rej(r.error); };
  });
  return CG._db;
};
CG.idb = function (store, mode, fn) {
  return CG.db().then(function (db) { return new Promise(function (res, rej) {
    var req = fn(db.transaction(store, mode).objectStore(store));
    req.onsuccess = function () { res(req.result); };
    req.onerror = function () { rej(req.error); };
  }); });
};
CG.loadUploads = function () {
  return Promise.all([
    CG.idb('media', 'readonly', function (s) { return s.getAll(); }),
    CG.idb('kv', 'readonly', function (s) { return s.get('avatar'); })
  ]).then(function (r) {
    CG.uploads = (r[0] || []).sort(function (a, b) { return b.created - a.created; }).map(function (u) {
      u.src = URL.createObjectURL(u.blob); return u;
    });
    if (r[1]) CG.avatarURL = URL.createObjectURL(r[1]);
  }).catch(function () { /* IndexedDB unavailable (e.g. private mode) — app still works */ });
};
CG.addUpload = function (file, kind, caption) {
  var item = {
    id:'u-' + Date.now(), kind:kind, user:CG.ME, own:true,
    mediaType: file.type.indexOf('video') === 0 ? 'video' : 'image',
    caption:caption || '', audio:'Original audio', sub:'Original audio',
    likes:0, comments:0, reposts:0, shares:0, saves:0, views:'0', time:'now',
    created:Date.now(), blob:file
  };
  return CG.idb('media', 'readwrite', function (s) { return s.put(item); }).then(function () {
    item.src = URL.createObjectURL(file);
    CG.uploads.unshift(item);
    return item;
  });
};
CG.deleteUpload = function (id) {
  CG.uploads = CG.uploads.filter(function (u) { return u.id !== id; });
  return CG.idb('media', 'readwrite', function (s) { return s.delete(id); }).catch(function () {});
};
CG.setAvatar = function (file) {
  CG.avatarURL = URL.createObjectURL(file);
  return CG.idb('kv', 'readwrite', function (s) { return s.put(file, 'avatar'); }).catch(function () {});
};
