/* MAIN PAGE 3 — Inbox, re-measured 2026-12-20 from Ammar's WA0016
   reference (716x1600, scale .5447, status bar excluded; LIGHT theme per
   Ammar, so the dark screenshot gave layout only). Header glyphs ~21,
   search pill y64 h41, notes avatar Ø69 / map Ø66 pitch 91, tabs y262 h30
   (61/86/85/108, gap 7), chat avatar Ø49 x17, text x83, pitch 69.
   Read chats are REGULAR weight with a grey preview; only UNREAD chats go
   semibold black with the red dot (before, everything looked bold).
   Data: GET /conversations. General/Requests have no backend folders yet,
   so they are honest empty states. Every control does something real:
   search filters, Filter = all/unread, note is editable, archive/insights/
   more/account open sheets, compose starts a chat. */
CG.pages.inbox = function (el) {
  var widths = {All:59.5, Primary:86, General:85, Requests:108.5};
  var tchev = '<span class="tchev"><svg width="6.3" height="10" viewBox="0 0 6.3 10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M1 1 5 5 1 9"/></svg></span>';
  var note = 'Unpopular opinion…';
  try { note = localStorage.getItem('cg-note') || note; } catch (e) {}
  var globe = '🌍';
  /* v53: jo hissa band hai, us ki purani halat bhi saaf - tabs na hon to
     General/Requests par atki hui list khali reh jayegi, filter na ho to
     unread-only se nikalne ka button nahi hoga */
  if (!CG.on('inbox_show_tabs')) CG.inboxTab = 'All';
  if (!CG.on('inbox_show_filter')) CG.inboxUnreadOnly = false;
  el.innerHTML =
    '<div class="i-head">' +
      '<button class="icon-btn i-ic" id="i-archive" aria-label="Archive">' + CG.icon('brief', 24, 1.9) + '</button>' +
      '<button class="icon-btn i-ic" id="i-insights" style="margin-left:16px' + (CG.feat('insights') ? '' : ';visibility:hidden') + '" aria-label="Insights">' + CG.icon('trend', 26, 1.7) + '</button>' +
      '<button class="hname" id="i-account"><span class="hname-t">' + CG.esc(CG.ME) + '</span>' + CG.icon('chev', 16, 2.3) + '<span class="reddot"></span></button>' +
      '<button class="icon-btn i-ic" id="i-more" style="position:absolute;right:58px" aria-label="More options">' + CG.icon('dots', 19, 1.6) + '</button>' +
      (CG.on('inbox_show_compose')
        ? '<button class="icon-btn i-ic" style="position:absolute;right:13px" data-act="compose" aria-label="New message">' + CG.icon('composeSq', 24, 1.9) + '</button>' : '') + '</div>' +
    (CG.on('inbox_show_search') || CG.on('inbox_show_filter')
      ? '<div class="i-search">' +
        (CG.on('inbox_show_search')
          ? '<div class="pill">' + CG.icon('sparkSearch', 18, 1.8) +
            '<input id="inbox-q" placeholder="' + CG.esc(CG.brand.inbox_search_placeholder) + '" autocomplete="off"></div>' : '') +
        (CG.on('inbox_show_filter')
          ? '<button class="filter" id="i-filter"' + (CG.on('inbox_show_search') ? '' : ' style="margin-left:auto"') + '>Filter</button>' : '') +
        '</div>' : '') +
    /* inbox_show_notes off = no row at all (Map included); feature_notes
       off = just the note goes, the Map circle stays where it was */
    (CG.on('inbox_show_notes') ? '<div class="notes">' +
      (CG.on('feature_notes')
        ? '<button class="note" id="i-note"><div class="bubble">' + CG.esc(note) + '</div><img class="ava" src="' + CG.avatarURL + '" alt="">' +
        '<p>Your note</p><div class="loc"><svg class="locoff" width="8" height="8" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.6 2.4 2.2 10.6l7 3.3 1.9 7.9z" fill="#ff3040" stroke="#ff3040" stroke-width="1.6" stroke-linejoin="round"/><path d="M4.2 3.4 20.6 17.6" stroke="var(--bg)" stroke-width="4" stroke-linecap="round"/><path d="M4.2 3.4 20.6 17.6" stroke="#ff3040" stroke-width="2.2" stroke-linecap="round"/></svg><span>Location off</span></div></button>' : '') +
      '<button class="note" id="i-map"><div class="globe">' + globe + '</div><p>Map</p></button></div>' : '') +
    (CG.on('inbox_show_tabs')
      ? '<div class="tabs" id="inbox-tabs">' + Object.keys(widths).map(function (t) {
          return '<button class="tab' + (CG.inboxTab === t ? ' on' : '') + '" style="width:' + widths[t] + 'px" data-tab="' + t + '">' +
                 t + (t === 'Requests' ? tchev : '') + '</button>';
        }).join('') + '</div>' : '') +
    '<div id="chat-list"></div>';

  var list = el.querySelector('#chat-list');
  function paint() {
    var qi = el.querySelector('#inbox-q');
    var q = qi ? qi.value.trim().toLowerCase() : '';
    var chats = (CG.inboxTab === 'All' || CG.inboxTab === 'Primary') ? CG.D.conversations : [];
    if (CG.inboxUnreadOnly) chats = chats.filter(function (c) { return c.unread_count; });
    chats = chats.filter(function (c) {
      return !q || ((c.display_name || '') + ' ' + c.username + ' ' + (c.last_message || '')).toLowerCase().indexOf(q) > -1;
    });
    if (!chats.length) {
      list.innerHTML = q ? CG.empty('No results', 'No chats match “' + CG.esc(q) + '”.')
        : CG.inboxUnreadOnly ? CG.empty('All caught up', 'No unread chats right now.')
        : (CG.inboxTab === 'General' || CG.inboxTab === 'Requests')
          ? CG.empty('Nothing here yet', CG.inboxTab + ' is empty right now.')
          : '<div class="empty"><b>No messages yet</b>Start a chat with someone you follow.' +
            (CG.on('inbox_show_compose')
              ? '<div class="empty-btns"><button class="primary" data-act="compose">New message</button></div>' : '') + '</div>';
      return;
    }
    list.innerHTML = chats.map(function (c) {
      /* message truncates, the "· 1h" time always stays visible */
      var msg = c.last_message || ('@' + c.username);
      var when = c.last_message_at && CG.on('inbox_show_timestamps') ? '<span class="w"> · ' + CG.shortTime(c.last_message_at) + '</span>' : '';
      return '<button class="chat' + (c.unread_count ? ' unread' : '') + '" data-act="chat" data-id="' + c.id + '">' +
             '<img src="' + CG.avatarOf(c.username) + '" alt="">' +
             '<div style="min-width:0"><div class="n">' + CG.esc(c.display_name || c.username) + '</div>' +
             '<div class="m"><span class="t">' + CG.esc(msg) + '</span>' + when + '</div></div>' +
             (CG.on('inbox_show_unread_dot') && c.unread_count ? '<span class="reddot"></span>' : '') + '</button>';
    }).join('');
  }
  var qEl = el.querySelector('#inbox-q'); if (qEl) qEl.addEventListener('input', paint);
  var tabsEl = el.querySelector('#inbox-tabs');
  if (tabsEl) tabsEl.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    CG.inboxTab = b.dataset.tab;
    el.querySelectorAll('#inbox-tabs .tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === CG.inboxTab); });
    paint();
  });

  /* ---- every header/notes control is real, no dead buttons ---- */
  function on(id, fn) { var b = el.querySelector(id); if (b) b.addEventListener('click', fn); }
  function sheetBtn(id, fn) { var b = document.getElementById(id); if (b) b.addEventListener('click', fn); }
  on('#i-filter', function () {
    if (!CG.sheet) return;
    CG.sheet('<h2>Filter</h2>' +
      '<button class="menu-row" id="f-all">' + CG.icon('check', 22, 1.8) + ' All chats' + (CG.inboxUnreadOnly ? '' : ' ✓') + '</button>' +
      '<button class="menu-row" id="f-unread">' + CG.icon('send', 22, 1.7) + ' Unread only' + (CG.inboxUnreadOnly ? ' ✓' : '') + '</button>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Cancel</button>');
    sheetBtn('f-all', function () { CG.inboxUnreadOnly = false; CG.closeOverlay(); paint(); });
    sheetBtn('f-unread', function () { CG.inboxUnreadOnly = true; CG.closeOverlay(); paint(); });
  });
  on('#i-archive', function () {
    if (CG.sheet) CG.sheet('<h2>Archive</h2>' + CG.empty('No archived chats', 'Chats you archive will live here.') +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Close</button>');
  });
  on('#i-insights', function () {
    var unread = (CG.D.conversations || []).reduce(function (a, c) { return a + (c.unread_count || 0); }, 0);
    if (CG.sheet) CG.sheet('<h2>Insights</h2>' +
      '<div class="i-stats"><div><b>' + (CG.D.conversations || []).length + '</b><span>Chats</span></div>' +
      '<div><b>' + unread + '</b><span>Unread</span></div>' +
      '<div><b>' + Object.keys(CG.follows || {}).filter(function (k) { return CG.follows[k]; }).length + '</b><span>Following</span></div></div>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Close</button>');
  });
  on('#i-more', function () {
    if (!CG.sheet) return;
    CG.sheet((CG.on('inbox_show_compose') ? '<button class="menu-row" data-act="compose">' + CG.icon('composeSq', 23, 1.7) + ' New message</button>' : '') +
      (CG.on('inbox_show_filter') ? '<button class="menu-row" id="m-unread">' + CG.icon('send', 23, 1.7) + ' ' + (CG.inboxUnreadOnly ? 'Show all chats' : 'Unread only') + '</button>' : '') +
      '<button class="menu-row" data-act="refresh">' + CG.icon('repost', 23, 1.7) + ' Refresh</button>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
    sheetBtn('m-unread', function () { CG.inboxUnreadOnly = !CG.inboxUnreadOnly; CG.closeOverlay(); paint(); });
  });
  on('#i-account', function () {
    if (CG.sheet) CG.sheet('<h2>@' + CG.esc(CG.ME) + '</h2>' +
      '<button class="menu-row" data-act="edit">' + CG.icon('compose', 23, 1.7) + ' Edit profile</button>' +
      (CG.on('feature_saves') ? '<button class="menu-row" data-act="saved">' + CG.icon('bookmark', 23, 1.7) + ' Saved</button>' : '') +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 23, 1.7) + ' Cancel</button>');
  });
  on('#i-note', function () {
    if (!CG.sheet) return;
    CG.sheet('<h2>Your note</h2><div class="field"><label>Note</label>' +
      '<input id="note-input" maxlength="60" value="' + CG.esc(note) + '"></div>' +
      '<button class="primary" id="note-save" style="width:100%">Share note</button>' +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Cancel</button>');
    sheetBtn('note-save', function () {
      var v = document.getElementById('note-input').value.trim() || 'Unpopular opinion…';
      try { localStorage.setItem('cg-note', v); } catch (e) {}
      CG.closeOverlay(); CG.pages.inbox(el); CG.toast('Note shared');
    });
  });
  on('#i-map', function () {
    if (CG.sheet) CG.sheet('<h2>Map</h2>' + CG.empty('Location is off', 'Your location is not shared with anyone. The map will appear here if you turn it on later.') +
      '<button class="menu-row" data-act="close">' + CG.icon('x', 22, 1.7) + ' Close</button>');
  });
  paint();
};
