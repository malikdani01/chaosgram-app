/* Chaosgram service worker — Android PWA.
 *
 * Update strategy (important: Ammar does many bug-fix rounds, he must NEVER
 * get trapped on an old version):
 *   - App code (navigations, HTML, CSS, JS, manifest) is NETWORK-FIRST
 *     with a short deadline (2026-12-21 speed fix): every open asks the
 *     network first, so a fix pushed to Render shows up on the next open —
 *     but if the network has not answered in 1.5s and the shell is already
 *     cached, the cached shell opens the app instead of a blank wait, and
 *     the network answer still lands in the cache behind it, so the update
 *     is there on the following open. Never trapped on an old version,
 *     never staring at nothing on a slow connection.
 *   - Images/fonts/icons are cache-first (they rarely change, and it makes
 *     the app open instantly and work offline), refreshed in the background.
 *   - A new service worker activates immediately (skipWaiting + claim) and
 *     deletes old caches. Bump VERSION when cached assets change shape.
 *   - Render already serves everything with Cache-Control: max-age=0,
 *     must-revalidate (render.yaml), so sw.js itself is never stale either.
 * His account, uploads, likes and messages live in the backend database,
 * and his login tokens in localStorage — the service worker touches
 * neither, so updates cannot wipe his data or log him out. */
'use strict';
var VERSION = 'chaosgram-v59-sample-analytics';
var CODE_DEADLINE_MS = 1500;
var SHELL = [
  './', 'index.html', 'styles.css', 'manifest.webmanifest',
  'js/icons.js', 'js/sample.js', 'js/config.js', 'js/api.js', 'js/store.js', 'js/components.js',
  'js/admin.js', 'js/views.js', 'js/insights.js', 'js/clone.js', 'js/auth.js',
  'js/pages/home.js', 'js/pages/reels.js', 'js/pages/inbox.js',
  'js/pages/search.js', 'js/pages/profile.js', 'js/app.js', 'js/pwa.js',
  'icons/icon-144.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/icon-maskable-512.png', 'icons/favicon-64.png',
  'assets/font0.ttf', 'assets/font1.ttf', 'assets/font2.ttf',
  'assets/font3.ttf', 'assets/font4.ttf'
];
var PHOTOS = ['a1','a2','a3','a4','a5','a6','a7','a8','home','home2','me','reel',
  'p1','p2','p3','p4','p5','p6','s1','s2','s3','s4','s5','s6','s7','s8','s9',
  's10','s11','s12'].map(function (n) { return 'assets/' + n + '.jpg'; });

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      /* shell must land; photos are best-effort so one miss can't block install */
      return c.addAll(SHELL).then(function () {
        return Promise.all(PHOTOS.map(function (p) { return c.add(p).catch(function () {}); }));
      });
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== VERSION; })
                             .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isCode(url, req) {
  return req.mode === 'navigate' ||
         /\.(html|css|js|webmanifest)$/.test(url.pathname) ||
         url.pathname.endsWith('/');
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  /* API = NETWORK ONLY in the worker, always. (The instant-open paint is
     the app's own localStorage snapshot, js/store.js, and every API call
     behind it is a real network call — the worker never replays one.) The API is cross-origin in production (Render), and this also
     covers a same-origin /api if the hosting ever changes. Uploaded media
     (Cloudinary) is cross-origin too and left to the browser's own cache. */
  if (url.pathname.indexOf('/api/') === 0 || url.pathname === '/api') return;
  if (url.origin !== self.location.origin) return;

  if (isCode(url, req)) {
    /* NETWORK-FIRST, 1.5s deadline when a cached shell exists (see header).
       waitUntil keeps the worker alive until the network answer is cached,
       even when the cached copy won the race. */
    var net = fetch(req).then(function (res) {
      if (res.ok) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); });
      }
      return res;
    });
    e.waitUntil(net.catch(function () {}));
    e.respondWith(
      caches.match(req, {ignoreSearch: true}).then(function (hit) {
        if (!hit && req.mode === 'navigate') return caches.match('index.html');
        return hit;
      }).then(function (hit) {
        if (!hit) return net;               /* first open: network or nothing */
        return Promise.race([
          net.catch(function () { return hit; }),
          new Promise(function (resolve) {
            setTimeout(function () { resolve(hit); }, CODE_DEADLINE_MS);
          })
        ]);
      })
    );
    return;
  }

  /* images / fonts / icons: cache-first, refresh quietly in the background */
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.ok) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
