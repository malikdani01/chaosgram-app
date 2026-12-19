/* Chaosgram — seed/placeholder content.
   Ammar's own uploaded photos & reels (IndexedDB) are merged in at runtime
   and always shown first. Placeholder usernames are invented. */
CG.ME = 'chaoson_replay';

CG.AVATARS = {
  'ali.frames':'assets/a1.jpg', 'studio.north':'assets/a2.jpg', 'zain.vlogs':'assets/a3.jpg',
  'sara.shoots':'assets/a4.jpg', 'north.light':'assets/a5.jpg', 'frame.by.frame':'assets/a6.jpg',
  'techdaily':'assets/a7.jpg', 'slow.mornings':'assets/a8.jpg'
};

CG.STORIES = [
  {user:'ali.frames', img:'assets/home.jpg'}, {user:'studio.north', img:'assets/home2.jpg'},
  {user:'zain.vlogs', img:'assets/s3.jpg'}, {user:'sara.shoots', img:'assets/s5.jpg'},
  {user:'north.light', img:'assets/s9.jpg'}, {user:'frame.by.frame', img:'assets/s10.jpg'},
  {user:'slow.mornings', img:'assets/s7.jpg'}
];

CG.SEED_POSTS = [
  {id:'p-ali-1', kind:'post', user:'ali.frames', src:'assets/home.jpg', mediaType:'image', sub:'Made with Edits',
   caption:'Golden hour did all the work. I just pressed record.', likes:1284, comments:86, shares:41, time:'2 h'},
  {id:'p-studio-1', kind:'post', user:'studio.north', src:'assets/home2.jpg', mediaType:'image', sub:'Original audio',
   caption:'Studio days, soft light, no retakes.', likes:942, comments:57, shares:28, time:'5 h'},
  {id:'p-zain-1', kind:'post', user:'zain.vlogs', src:'assets/s1.jpg', mediaType:'image', sub:'Original audio',
   caption:'This view was worth every step.', likes:2317, comments:143, shares:96, time:'9 h'},
  {id:'p-sara-1', kind:'post', user:'sara.shoots', src:'assets/s5.jpg', mediaType:'image', sub:'Made with Edits',
   caption:'Details nobody notices are my favourite part.', likes:763, comments:39, shares:17, time:'14 h'},
  {id:'p-north-1', kind:'post', user:'north.light', src:'assets/s9.jpg', mediaType:'image', sub:'Original audio',
   caption:'Quiet places, loud colours.', likes:1508, comments:72, shares:53, time:'1 d'}
];

CG.SEED_REELS = [
  {id:'r-me-1', kind:'reel', user:'chaoson_replay', src:'assets/reel.jpg', mediaType:'image', audio:'Original audio',
   caption:'POV: chaos, but make it cinematic …', likes:364, comments:234, reposts:12, shares:115, saves:257, time:'1 d'},
  {id:'r-ali-1', kind:'reel', user:'ali.frames', src:'assets/s3.jpg', mediaType:'image', audio:'Original audio · ali.frames',
   caption:'Wait for the last frame 👀', likes:1820, comments:96, reposts:31, shares:204, saves:412, time:'2 d'},
  {id:'r-zain-1', kind:'reel', user:'zain.vlogs', src:'assets/s7.jpg', mediaType:'image', audio:'Trending audio',
   caption:'3am editing hits different 💀', likes:964, comments:61, reposts:9, shares:88, saves:190, time:'3 d'},
  {id:'r-studio-1', kind:'reel', user:'studio.north', src:'assets/s10.jpg', mediaType:'image', audio:'Original audio',
   caption:'Behind the scenes, no filter.', likes:2211, comments:118, reposts:44, shares:267, saves:530, time:'4 d'},
  {id:'r-sara-1', kind:'reel', user:'sara.shoots', src:'assets/s12.jpg', mediaType:'image', audio:'Original audio · sara.shoots',
   caption:'One take. That is the whole caption.', likes:733, comments:48, reposts:7, shares:64, saves:141, time:'5 d'}
];

(function () {
  var views = ['6.3M','783K','2M','1.6M','37.4M','1.7M','1.1M','3.4M','2.3M','346K','29.5M','2.1M','984K','4.2M','1.9M','512K','8.7M','1.4M'];
  var users = ['ali.frames','studio.north','zain.vlogs','sara.shoots','north.light','frame.by.frame','slow.mornings','techdaily'];
  var caps  = ['Golden hour','Studio session','Mountain air','City details','No context 😂','Slow morning','Wait for it…','Behind the scenes','Quiet places','One take','Daily chaos','Night frames','Editing at 3am','Soft light','Road trip','Cinematic','Unexpected','Replay'];
  CG.SEARCH_ITEMS = views.map(function (v, i) {
    return {id:'s-' + i, kind:'reel', user:users[i % users.length], src:'assets/s' + (i % 12 + 1) + '.jpg',
      mediaType:'image', caption:caps[i], views:v, likes:400 + i * 137, comments:20 + i * 7, shares:10 + i * 3, time:(i % 6 + 1) + ' d'};
  });
})();

CG.PROFILE_SEED = [
  {id:'me-1', kind:'reel', user:CG.ME, src:'assets/p1.jpg', mediaType:'image', caption:'Wait for it… 💀', views:'10K', likes:364, comments:41, shares:22, time:'2 d'},
  {id:'me-2', kind:'reel', user:CG.ME, src:'assets/p2.jpg', mediaType:'image', caption:'', views:'8,214', likes:298, comments:33, shares:18, time:'4 d'},
  {id:'me-3', kind:'reel', user:CG.ME, src:'assets/p3.jpg', mediaType:'image', caption:'Daily chaos', views:'6,903', likes:251, comments:27, shares:14, time:'6 d'},
  {id:'me-4', kind:'reel', user:CG.ME, src:'assets/p4.jpg', mediaType:'image', caption:'POV: editing at 3am', views:'5,118', likes:219, comments:24, shares:11, time:'1 w'},
  {id:'me-5', kind:'reel', user:CG.ME, src:'assets/p5.jpg', mediaType:'image', caption:'It started here', views:'4,546', likes:187, comments:19, shares:9, time:'1 w'},
  {id:'me-6', kind:'reel', user:CG.ME, src:'assets/p6.jpg', mediaType:'image', caption:'No context 😂', views:'6,776', likes:243, comments:29, shares:16, time:'2 w'}
];

CG.CHATS = [
  {id:'c-sara', name:'Sara Khan', user:'sara.shoots', tab:'primary',
   seed:[{me:0, t:'That last reel was actually perfect 😂'}, {me:1, t:'Haha thank you! Editing took forever'}, {me:0, t:'Worth it. The ending 💀'}]},
  {id:'c-tech', name:'Tech Daily', user:'techdaily', tab:'primary',
   seed:[{me:0, t:'Sent a reel by techdaily'}, {me:0, t:'You will like this editing trick'}]}
];
CG.CHAT_PREVIEW = {'c-sara':'@sara.shoots · 1w', 'c-tech':'Sent a reel by techdaily · 1w'};

CG.SEED_COMMENTS = [
  {user:'zain.vlogs', t:'This is actually so clean 🔥', when:'2 h'},
  {user:'sara.shoots', t:'The timing on this 💀', when:'1 h'},
  {user:'north.light', t:'Replay button is getting tired', when:'38 min'}
];
