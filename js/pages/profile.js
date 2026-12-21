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

  el.innerHTML =
    '<div class="p-head"><button class="icon-btn" data-act="' + (editor ? 'profile-editor-save' : 'profile-editor-toggle') + '" aria-label="' + (editor ? 'Save profile changes' : 'Edit profile') + '" style="margin-left:-7px">' + (editor ? '<span style="font-size:13px;font-weight:700">Save</span>' : CG.icon('plus', 29, 1.7)) + '</button>' +
      '<button class="hname" data-act="profile-account"><span class="hname-t">' + CG.esc(CG.ME) + '</span>' + CG.icon('chevP', 13, 3.0) + '<span class="reddot"></span></button>' +
      (CG.on('profile_show_symbol')
        ? '<button class="icon-btn" style="position:absolute;right:53px" data-act="profile-at" aria-label="Username">' + CG.symbolHTML() + '</button>' : '') +
      '<button class="icon-btn" style="position:absolute;right:8px" data-act="profile-menu" aria-label="Menu">' + CG.icon('menu', 24, 1.9) + '</button></div>' +
    (editor ? '<section id="profile-editor-panel" style="padding:12px 16px;border-bottom:1px solid var(--line);display:grid;gap:10px">' +
      '<b style="font-size:13px">PROFILE EDITOR</b>' +
      '<div style="display:flex;align-items:center;gap:12px"><img id="pe-avatar-preview" src="' + CG.avatarURL + '" style="width:58px;height:58px;border-radius:50%;object-fit:cover" alt=""><div><input id="pe-avatar" type="file" accept="image/*" style="max-width:190px"><small style="display:block;color:var(--muted)">Change profile photo (optional)</small></div></div>' +
      '<label>Username<input id="pe-username" value="' + CG.esc(u.username || '') + '" disabled style="width:100%"></label>' +
      '<label>Display name<input id="pe-name" value="' + CG.esc(u.display_name || '') + '" maxlength="60" style="width:100%"></label>' +
      '<label>Biography<textarea id="pe-bio" maxlength="' + CG.num('bio_limit',1000) + '" rows="3" style="width:100%">' + CG.esc(u.bio || '') + '</textarea></label>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' +
      '<label>Posts<input id="pe-posts" type="number" min="0" step="1" value="' + (u.profile_display_posts==null?'':u.profile_display_posts) + '" placeholder="Actual count" style="width:100%"></label>' +
      '<label>Followers<input id="pe-followers" type="number" min="0" step="1" value="' + (u.profile_display_followers==null?'':u.profile_display_followers) + '" placeholder="Actual count" style="width:100%"></label>' +
      '<label>Following<input id="pe-following" type="number" min="0" step="1" value="' + (u.profile_display_following==null?'':u.profile_display_following) + '" placeholder="Actual count" style="width:100%"></label>' +
      '<label>Dashboard views<input id="pe-dashboard" type="number" min="0" step="1" value="' + (u.profile_display_dashboard_views==null?'':u.profile_display_dashboard_views) + '" placeholder="Actual views" style="width:100%"></label></div>' +
      '<small style="color:var(--muted)">Leave quantity fields empty to show actual database counts.</small>' +
      '<button id="pe-cancel" type="button">Cancel editing</button><button id="pe-save-hidden" type="button" hidden></button></section>' : '') +
    '<div class="p-top"><div class="p-ava">' +
      (CG.on('feature_notes') && CG.on('profile_show_note_bubble')
        ? '<button class="bubble" data-act="profile-note">' + CG.esc(note || 'Start your first note...') + '</button>' : '') +
       '<img src="' + CG.avatarURL + '" alt="">' + (CG.feat('stories') ? '<span class="plusbadge" data-act="create-story">' + CG.icon('plus', 14.5, 1.7) + '</span>' : '') + '</div>' +
      '<div class="p-info"><div class="p-name">' + CG.esc(u.display_name || CG.ME) + '<span class="dash">' + CG.icon('dashCheck', 16, 1.8) + '</span></div>' +
      (CG.on('profile_show_stats')
        ? '<div class="stats">' +
            '<div class="stat"><b>' + postsCount + '</b><span>posts</span></div>' +
            '<button class="stat" data-act="followers" data-user="' + CG.esc(CG.ME) + '"><b>' + CG.compact(u.followers_count || 0) + '</b><span>followers</span></button>' +
            '<button class="stat" data-act="following" data-user="' + CG.esc(CG.ME) + '"><b>' + CG.compact(u.following_count || 0) + '</b><span>following</span></button></div>' : '') +
      '</div></div>' +
    (u.bio && CG.on('profile_show_bio') ? '<div class="bio">' + CG.esc(u.bio) + '</div>' : '') +
    (CG.on('profile_show_add_banners')
      ? '<button class="banner" data-act="banner">' + CG.icon('plus', 13, 2) + 'Add banners</button>' : '') +
    (CG.feat('dashboard') && CG.on('profile_show_dashboard_card') ? '<button class="p-dash" data-act="dashboard"><b>' +
      CG.esc(CG.txt('profile_dashboard_text', 'Your dashboard')) + '</b>' +
      '<span class="p-dash-sub"><span class="p-dash-up">' + CG.icon('dashUp', 11, 3.2) + '</span>' +
      '<span id="dash-views">' + CG.compact(u.profile_display_dashboard_views != null ? u.profile_display_dashboard_views : ((CG._dashboard && CG._dashboard.views_30d) || 0)) + ' views in the last 30 days.</span></span></button>' : '') +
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
    if (v && d && !(CG.user && CG.user.profile_display_dashboard_views != null)) v.textContent = CG.compact(d.views_30d || 0) + ' views in the last 30 days.';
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
    el.querySelector('#pe-save-hidden').addEventListener('click',function(){
      var form=new FormData(),bio=el.querySelector('#pe-bio').value;
      if(bio.length>CG.num('bio_limit',1000)){CG.toast('Biography is too long');return;}
      form.append('display_name',el.querySelector('#pe-name').value.trim());form.append('bio',bio);
      [['profile_display_posts','#pe-posts'],['profile_display_followers','#pe-followers'],['profile_display_following','#pe-following'],['profile_display_dashboard_views','#pe-dashboard']].forEach(function(x){form.append(x[0],el.querySelector(x[1]).value.trim());});
      var file=avatarInput.files&&avatarInput.files[0];if(file)form.append('avatar',file);
      var top=el.querySelector('[data-act="profile-editor-save"]');if(top){top.disabled=true;top.textContent='Saving…';}
      CG.api('/users/me/profile',{method:'PATCH',form:form}).then(function(j){CG.setMe(j.user);CG.profileEditorMode=false;return CG.reload(true);}).then(function(){CG.pages.profile(el);CG.toast('Profile saved permanently');}).catch(function(err){if(top){top.disabled=false;top.textContent='Save';}CG.apiError(err);});
    });
  }
  paint();
};
