/* Chaosgram — Android PWA: service worker + "Install app" prompt.
   Install also always works from Chrome's three-dots menu; this banner is
   just the easy way. It only appears when Chrome says the app is installable
   and it is not already installed, and a dismissal is remembered. */
(function () {
  'use strict';
  var standalone = window.matchMedia('(display-mode: standalone)').matches ||
                   window.navigator.standalone === true;
  CG.isStandalone = standalone;

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function (reg) {
        reg.update().catch(function () {});      // check for a newer deploy on every open
      }).catch(function () {});
    });
  }

  var deferred = null;
  var KEY = 'chaosgram-install-dismissed-at';
  var QUIET_DAYS = 14;

  function dismissedRecently() {
    try {
      var t = +localStorage.getItem(KEY) || 0;
      return t && (Date.now() - t) < QUIET_DAYS * 864e5;
    } catch (e) { return false; }
  }
  function hideBanner() {
    var b = document.getElementById('install-banner');
    if (b) b.remove();
  }

  /* also offered from the profile menu while Chrome allows it */
  CG.canInstall = function () { return !!deferred && !standalone; };
  CG.installApp = function () {
    if (!deferred) { CG.toast('Chrome menu ⋮ → Install app'); return; }
    var p = deferred; deferred = null; hideBanner();
    p.prompt();
    if (p.userChoice) p.userChoice.then(function (c) {
      if (c && c.outcome !== 'accepted') {
        try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      }
    }).catch(function () {});
  };

  function showBanner() {
    if (standalone || !deferred || dismissedRecently() ||
        document.getElementById('install-banner')) return;
    var b = document.createElement('div');
    b.id = 'install-banner';
    b.innerHTML =
      '<img src="icons/icon-192.png" alt="">' +
      '<div class="ib-text"><b>Install Chaosgram</b>' +
      '<span>On your home screen, full screen — no browser bar</span></div>' +
      '<button class="ib-go" id="ib-go">Install</button>' +
      '<button class="ib-x" id="ib-x" aria-label="Dismiss">' + CG.icon('x', 18, 2) + '</button>';
    document.getElementById('phone').appendChild(b);
    document.getElementById('ib-go').onclick = CG.installApp;
    document.getElementById('ib-x').onclick = function () {
      try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
      hideBanner();
    };
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    setTimeout(showBanner, 1600);   // let the feed paint first
  });
  window.addEventListener('appinstalled', function () {
    deferred = null; hideBanner(); CG.toast('Chaosgram installed');
  });
})();
