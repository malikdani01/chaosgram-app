/* MAIN PAGE 5 — Profile (measured: avatar Ø68, stats, buttons 30 h, tabs, grid 172)
   Data: /auth/me counts + GET /users/:me/posts. */
CG.pages.profile = function (el) {
  var u = CG.user || {}; var postsCount = u.posts_count != null ? u.posts_count : CG.D.profileItems.length; var editor = !!CG.profileEditorMode;
  /* Posts tab hamesha rehta hai; baqi teen admin se alag alag band ho sakte
     hain (reposts feature_reposts ke peeche bhi hai). Chuna hua tab band
     ho jaye to neeche wali line khud Posts par le aati hai. */
  var tabs = [['posts','grid'], ['reels','reelsP'], ['reposts','repostP'], ['tagged','tagged']]
    .filter(function (t) {
      return t[0] === 'posts' ||
        (t[0] === 'reels' ? CG.on('profile_tab_reels')
         : t[0] === 'tagged' ? CG.on('profile_tab_tagged')
         : CG.on('profile_tab_reposts') && CG.on('feature_reposts'));
    });
  if (!tabs.some(function (t) { return t[0] === CG.profileTab; })) CG.profileTab = 'posts';
  var note = ''; try { note = localStorage.getItem('cg-note') || ''; } catch (e) {}

  /* Profile editor (Plus, top-left): the page itself turns editable in place —
     header username, photo, name, the three counts, bio, dashboard views.
     Plus becomes Save; Save writes everything to the database (PATCH
     /users/me/profile) and Plus comes back. A count left empty = real count. */
  var shownName = u.profile_display_username || CG.ME;
  /* dashboard count: shown exactly as typed (5.5K, 500.5T, 5,000); nothing saved = live count */
  var dashOwn = u.profile_display_dashboard_text || (u.profile_display_dashboard_views != null ? CG.compactT(u.profile_display_dashboard_views) : '');
  var dashShown = dashOwn || CG.compactT((CG._dashboard && CG._dashboard.views_30d) || 0);
  function numIn(id, val, label) { return '<input id="' + id + '" class="pe-inl pe-num" type="number" inputmode="numeric" min="0" step="1" value="' + (val == null ? '' : val) + '" aria-label="' + label + '" placeholder="real">'; }
  el.innerHTML =
    '<div class="p-head"><button class="icon-btn' + (editor ? ' pe-savebtn' : '') + '" data-act="' + (editor ? 'profile-editor-save' : 'profile-editor-toggle') + '" aria-label="' + (editor ? 'Save profile changes' : 'Edit profile') + '" style="margin-left:-7px">' + (editor ? 'Save' : CG.icon('plus', 29, 1.7)) + '</button>' +
      (editor
        ? '<div class="hname pe-hname"><input id="pe-username" class="pe-inl" value="' + CG.esc(shownName) + '" maxlength="30" autocapitalize="none" spellcheck="false" aria-label="Username"></div>'
        : '<button class="hname" data-act="profile-account"><span class="hname-t">' + CG.esc(shownName) + '</span>' + CG.icon('chevP', 13, 3.0) + '<span class="reddot"></span></button>') +
      (CG.on('profile_show_symbol')
        ? '<button class="icon-btn p-threads" style="position:absolute;right:53px" data-act="profile-at" aria-label="Threads">' + CG.icon('threads', 21) + '</button>' : '') +
      '<button class="icon-btn" style="position:absolute;right:8px" data-act="profile-menu" aria-label="Menu">' + CG.icon('menu', 24, 1.9) + '</button></div>' +
    (editor ? '<div class="pe-banner"><span>Editor mode: koi bhi cheez tap karke badlo, phir upar <b>Save</b>. Khaali count = asli count.</span><button id="pe-cancel" type="button">Cancel</button></div>' : '') +
    '<div class="p-top"><div class="p-ava">' +
      (CG.on('feature_notes') && CG.on('profile_show_note_bubble') && !editor
        ? '<button class="bubble" data-act="profile-note">' + CG.esc(note || 'Start your first note...') + '</button>' : '') +
       (editor
        ? '<label class="pe-ava"><img id="pe-avatar-preview" src="' + CG.avatarURL + '" alt=""><span class="pe-ava-cam">' + CG.icon('camera', 18, 1.8) + '</span><input id="pe-avatar" type="file" accept="image/*" hidden></label>'
        : '<img src="' + CG.avatarURL + '" alt="">' + (CG.feat('stories') ? '<span class="plusbadge" data-act="create-story">' + CG.icon('plus', 14.5, 1.7) + '</span>' : '')) + '</div>' +
      '<div class="p-info"><div class="p-name">' + (editor ? '<input id="pe-name" class="pe-inl" value="' + CG.esc(u.display_name || '') + '" maxlength="60" placeholder="Name" aria-label="Name">' : CG.esc(u.display_name || CG.ME)) + '<span class="dash">' + CG.icon('dashCheck', 16, 1.8) + '</span></div>' +
      (CG.on('profile_show_stats') || editor
        ? '<div class="stats">' +
            '<div class="stat"><b>' + (editor ? numIn('pe-posts', u.profile_display_posts != null ? u.profile_display_posts : postsCount, 'Posts') : postsCount) + '</b><span>posts</span></div>' +
            (editor ? '<div class="stat"><b>' + numIn('pe-followers', u.followers_count || 0, 'Followers') + '</b><span>followers</span></div>'
                    : '<button class="stat" data-act="followers" data-user="' + CG.esc(CG.ME) + '"><b>' + CG.compact(u.followers_count || 0) + '</b><span>followers</span></button>') +
            (editor ? '<div class="stat"><b>' + numIn('pe-following', u.following_count || 0, 'Following') + '</b><span>following</span></div>'
                    : '<button class="stat" data-act="following" data-user="' + CG.esc(CG.ME) + '"><b>' + CG.compact(u.following_count || 0) + '</b><span>following</span></button>') + '</div>' : '') +
      '</div></div>' +
    (editor ? '<div class="bio"><textarea id="pe-bio" class="pe-inl pe-bio" maxlength="' + CG.num('bio_limit',1000) + '" rows="4" placeholder="Bio">' + CG.esc(u.bio || '') + '</textarea></div>'
            : (u.bio && CG.on('profile_show_bio') ? '<div class="bio">' + CG.esc(u.bio) + '</div>' : '')) +
    (CG.on('profile_show_add_banners')
      ? '<button class="banner" data-act="banner">' + CG.icon('plus', 13, 2) + 'Add banners</button>' : '') +
    (CG.feat('dashboard') && CG.on('profile_show_dashboard_card') ? (editor ? '<div class="p-dash"><b>' : '<button class="p-dash" data-act="dashboard"><b>') +
      CG.esc(CG.txt('profile_dashboard_text', 'Your dashboard')) + '</b>' +
      '<span class="p-dash-sub"><span class="p-dash-up">' + CG.icon('dashUp', 11, 3.2) + '</span>' +
      (editor ? '<span>' + '<input id="pe-dashboard" class="pe-inl pe-num" type="text" inputmode="text" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + CG.esc(dashOwn) + '" aria-label="Dashboard views" placeholder="5.5K">' + ' views in the last 30 days.</span></span></div>'
              : '<span id="dash-views">' + CG.esc(dashShown) + ' views in the last 30 days.</span></span></button>') : '') +
    /* Edit profile hamesha rehta hai - use band karne ka control jaan boojh
       kar nahi hai, warna user apni hi profile se lock ho jayega */
    '<div class="p-btns"><button data-act="edit">Edit profile</button>' +
      (CG.on('profile_show_share_button') ? '<button data-act="share-profile">Share profile</button>' : '') + '</div>' +
    '<div class="p-highlights" id="p-highlights"></div>' +
    '<div class="p-tabs" id="profile-tabs">' + tabs.map(function (t) {
        return '<button class="t' + (CG.profileTab === t[0] ? ' on' : '') + '" data-ptab="' + t[0] + '" aria-label="' + t[0] + '">' +
               CG.icon(t[1], 24, 1.9) + '</button>';
      }).join('') + '</div>' +
    '<div id="profile-body"></div>';

  CG.paintHighlights(el.querySelector('#p-highlights'), CG.ME, true);
  if (CG.feat('dashboard')) CG.loadDashboard().then(function (d) {
    var v = el.querySelector('#dash-views');
    if (v && d && !dashOwn) v.textContent = CG.compactT(d.views_30d || 0) + ' views in the last 30 days.';
  });
  var body = el.querySelector('#profile-body');
  function paint() {
    var items;
    if (CG.profileTab === 'posts')      items = CG.D.profileItems;
    else if (CG.profileTab === 'reels') items = CG.D.profileItems.filter(function (i) { return i.kind === 'reel'; });
    else items = [];
    if (items.length) {
      /* Posts tab -> continuous Posts scroll list (recording); Reels tab
         keeps the full-screen Reels player */
      var lk = CG.profileTab === 'posts' ? CG.registerPostList(items) : null;
      body.innerHTML = '<div class="grid">' + items.map(function (i) { return CG.tile(i, {play:i.kind === 'reel', reelViews:CG.on('profile_show_reel_views'), hideViews:!CG.on('profile_show_reel_views'), reelNav:true, postsList:lk}); }).join('') + '</div>';
    }
    else if (CG.profileTab === 'tagged')  body.innerHTML = CG.empty('No tagged posts', 'Photos and reels you are tagged in will show up here.');
    else if (CG.profileTab === 'reposts') {
      if (CG._reposts) {
        body.innerHTML = CG._reposts.length
          ? '<div class="grid">' + CG._reposts.map(function (i) { return CG.tile(i, {play:i.kind === 'reel', reelViews:CG.on('profile_show_reel_views'), hideViews:!CG.on('profile_show_reel_views'), postsList:CG._repostList || (CG._repostList = CG.registerPostList(CG._reposts))}); }).join('') + '</div>'
          : CG.empty('No reposts yet', 'Posts and reels you repost will show up here.');
      } else {
        body.innerHTML = '<div class="empty" style="padding:34px"><div class="spinner small"></div></div>';
        CG.api('/users/' + encodeURIComponent(CG.ME) + '/reposts').then(function (j) {
          CG._repostList = null; CG._reposts = CG.mapItems(j.posts || j.reposts || j.items || []);
          if (CG.profileTab === 'reposts') paint();
        }).catch(function () {
          CG._reposts = [];
          if (CG.profileTab === 'reposts') paint();
        });
      }
    }
    else body.innerHTML = CG.empty('Nothing here yet',
      CG.on('feature_create_posts') ? 'Tap + to add your first photo or reel.' : 'Photos and reels will show up here.');
  }
  el.querySelector('#profile-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ptab]'); if (!b) return;
    CG.profileTab = b.dataset.ptab;
    el.querySelectorAll('#profile-tabs .t').forEach(function (t) { t.classList.toggle('on', t.dataset.ptab === CG.profileTab); });
    paint();
  });
  if (editor) {
    var avatarInput=el.querySelector('#pe-avatar');
    avatarInput.addEventListener('change',function(){var f=this.files&&this.files[0];if(!f)return;if(!/^image\//.test(f.type)){CG.toast('Choose an image file');this.value='';return;}var preview=el.querySelector('#pe-avatar-preview');if(preview)preview.src=URL.createObjectURL(f);});
    el.querySelector('#pe-cancel').addEventListener('click',function(){CG.profileEditorMode=false;CG.pages.profile(el);});
    CG.saveProfileEditor=function(){
      var form=new FormData(),bio=el.querySelector('#pe-bio').value,un=el.querySelector('#pe-username').value.trim().replace(/^@/,'').toLowerCase();
      if(bio.length>CG.num('bio_limit',1000)){CG.toast('Biography is too long');return;}
      if(un&&!/^[a-z0-9._]{1,30}$/.test(un)){CG.toast('Username: sirf a-z, 0-9, . aur _');return;}
      form.append('display_name',el.querySelector('#pe-name').value.trim());form.append('bio',bio);form.append('profile_display_username',un===CG.ME?'':un);
      var bad=false;
      [['profile_display_posts','#pe-posts'],['profile_display_followers','#pe-followers'],['profile_display_following','#pe-following']].forEach(function(x){var i=el.querySelector(x[1]);if(!i)return;var v=i.value.trim();if(v&&!/^\d+$/.test(v))bad=true;form.append(x[0],v);});
      if(bad){CG.toast('Counts sirf poore number hon');return;}
      var dash=el.querySelector('#pe-dashboard');
      if(dash){var dv=dash.value.trim();if(dv&&!/^\d[\d.,]*\s?[A-Za-z]{0,3}$/.test(dv)){CG.toast('Dashboard: number likho, jaise 5.5K, 5.8T ya 5,000');return;}
        if(dv!==dashOwn)form.append('profile_display_dashboard_text',dv);}
      var file=avatarInput.files&&avatarInput.files[0];if(file)form.append('avatar',file);
      var top=el.querySelector('[data-act="profile-editor-save"]');if(top){top.disabled=true;top.textContent='Saving…';}
      CG.api('/users/me/profile',{method:'PATCH',form:form}).then(function(j){CG.setMe(j.user);CG.profileEditorMode=false;return CG.reload(true);}).then(function(){CG.pages.profile(el);CG.toast('Profile saved permanently');}).catch(function(err){if(top){top.disabled=false;top.textContent='Save';}CG.apiError(err);});
    };
  }
  paint();
};
