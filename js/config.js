/* Chaosgram — the ONE place the API address lives.
   DEPLOY: if Render gives the API a different URL than the one below,
   change this single line and push. Nothing else in the app knows the URL.
   Local development is detected automatically (API on port 4000). */
CG.API_BASE_PRODUCTION = 'https://chaosgram-api.onrender.com/api';

(function () {
  var h = location.hostname;
  var local = h === 'localhost' || h === '127.0.0.1' || h === '';
  CG.API_BASE = local ? 'http://' + (h || 'localhost') + ':4000/api'
                      : CG.API_BASE_PRODUCTION;
  /* origin only (no /api) — used to prefix dev /uploads/... media URLs */
  CG.API_ORIGIN = CG.API_BASE.replace(/\/api\/?$/, '');
})();
