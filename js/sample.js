/* Chaosgram — sample analytics (2026-12-24, Ammar: khaali analytics screens
   mein temporary data). DISPLAY ONLY: fills a section that has no data yet,
   always under a visible "Sample data" tag. Never saved, never loaded into
   the editor, never sent to the server, and gone as soon as the section has
   real or saved values. Zeros that were really measured stay zeros. */
window.CG = window.CG || {};
(function () {
function empty(v) {
  if (v == null) return true;
  if (Array.isArray(v)) return !v.length || v.every(function (x) { return typeof x === 'object' ? empty(x && x.value) : !(parseFloat(x) > 0); });
  return !(parseFloat(v) > 0);
}
CG.sampleTag = '<span class="sample-tag">Sample data</span>';
CG.sampleInfo = 'Ye section abhi khaali hai, is liye yahan sirf namoone ke numbers (Sample data) hain, asal nahi. Asal data aate hi ye khud hat jayenge.';
var LISTS = {
  sources:[['Reels tab',58],['Explore',22],['Profile',12],['Home',8]],
  age:[['13-17',6],['18-24',41],['25-34',33],['35-44',13],['45-54',5],['55+',2]],
  country:[['Pakistan',46],['India',21],['United Arab Emirates',14],['Saudi Arabia',11],['Other',8]],
  gender:[['Men',57],['Women',43]]
};
/* returns {m: model with empty sections filled, on: {group:true}} */
CG.fillInsights = function (M, video) {
  var m = {}, on = {}, k; for (k in M) m[k] = M[k];
  var curve = [0,.18,.34,.47,.58,.67,.75,.82,.88,.93,.97,1];
  var total = empty(M.views) ? 1000 : parseFloat(M.views);
  function series(f) { return curve.map(function (c) { return Math.round(c * total * f); }); }
  if (empty(M.views) && empty(M.views_all)) { m.views_all = series(1); on.views_all = true; }
  if (empty(M.views_followers) && empty(M.views_non)) {
    m.views_followers = series(.35); m.views_non = series(.65); on.views_followers = on.views_non = true;
  }
  if (empty(M.views) && ['skip_rate','share_rate','like_rate','save_rate','repost_rate','comment_rate'].every(function (r) { return empty(M[r]); })) {
    m.skip_rate = 38; m.share_rate = 1.2; m.like_rate = 5.4; m.save_rate = 0.9; m.repost_rate = 0.4; m.comment_rate = 0.7; on.rates = true;
  }
  if (video && empty(M.retention)) { m.retention = [100,82,70,62,55,49,44,40,36,33,30]; on.retention = true; }
  if (video && empty(M.like_curve)) { m.like_curve = [4,7,10,14,16,13,11,9,7,5,4]; on.like_curve = true; }
  if (empty(M.follower_pct) && empty(M.non_follower_pct)) { m.follower_pct = 35; m.non_follower_pct = 65; on.who = true; }
  for (k in LISTS) if (empty(M[k])) {
    m[k] = LISTS[k].map(function (r) { return {label:r[0], value:r[1]}; }); on[k] = true;
  }
  return {m:m, on:on};
};
function noItems(o) { return !o || !o.items || !o.items.length; }
function noTypes(o) { return !o || Object.keys(o).every(function (k) { var x = o[k] || {}; return !x.followers && !x.non_followers; }); }
function items(rows) { return {items:rows.map(function (r) { return {name:r[0], percent:r[1]}; })}; }
/* same idea for Your dashboard: period -> {p, on} */
CG.fillDashboard = function (P) {
  var p = {}, a = {}, on = {}, k; for (k in P) p[k] = P[k]; for (k in (P.audience || {})) a[k] = P.audience[k];
  p.audience = a;
  if (noTypes(P.views_by_type)) {
    p.views_by_type = {story:{followers:120,non_followers:30}, post:{followers:210,non_followers:140}, reel:{followers:340,non_followers:620}}; on.types = true;
  }
  if (noTypes((P.interactions || {}).all)) {
    var f = {all:1, likes:.7, comments:.12, reposts:.04, shares:.08, saves:.06}; p.interactions = {}; on.inter = true;
    Object.keys(f).forEach(function (i) { var n = function (x) { return Math.round(x * f[i]); };
      p.interactions[i] = {story:{followers:n(20),non_followers:n(5)}, post:{followers:n(60),non_followers:n(25)}, reel:{followers:n(90),non_followers:n(150)}}; });
  }
  if (!(a.gender && a.gender.sample >= 3)) { a.gender = {sample:3, women:43, men:57}; on.gender = true; }
  if (noItems(a.age)) {
    a.age = {items:[['13-17',2,4],['18-24',18,23],['25-34',15,18],['35-44',6,8],['45+',2,4]].map(function (r) {
      return {label:r[0], women:r[1], men:r[2], percent:r[1] + r[2]}; })}; on.age = true;
  }
  if (noItems(a.countries)) { a.countries = items(LISTS.country); on.countries = true; }
  if (noItems(a.cities)) { a.cities = items([['Karachi',24],['Lahore',18],['Dubai',12],['Islamabad',9],['Mumbai',7]]); on.cities = true; }
  if (noItems(a.languages)) { a.languages = items([['ur',48],['en',34],['hi',12],['ar',6]]); on.languages = true; }
  if (!(a.active || []).some(function (r) { return (r || []).some(function (n) { return n > 0; }); })) {
    a.active = [0,1,2,3,4,5,6].map(function (d) { return [8,3,5,14,22,27,41,33].map(function (n) { return n + (d === 5 ? 6 : d % 3); }); }); on.active = true;
  }
  return {p:p, on:on};
};
})();
