/* MAIN PAGE 3 — Inbox (measured: capsule pill 40, notes Ø67, tabs h29, chat pitch 69)
   Data: GET /conversations. General/Requests have no backend folders yet,
   so they are honest empty states. */
CG.pages.inbox = function (el) {
  var widths = {All:59, Primary:85, General:85, Requests:108};
  el.innerHTML =
    '<div class="i-head">' + CG.icon('brief', 26, 1.55) +
      '<span style="margin-left:16px">' + CG.icon('trend', 26, 1.55) + '</span>' +
      '<div class="hname">' + CG.esc(CG.ME) + ' ' + CG.icon('chev', 14, 2.6) + '<span class="reddot"></span></div>' +
      '<span style="position:absolute;right:62px">' + CG.icon('dots', 22, 1.55) + '</span>' +
      '<button class="icon-btn" style="position:absolute;right:11px" data-act="compose" aria-label="New message">' + CG.icon('compose', 27, 1.55) + '</button></div>' +
    '<div class="i-search"><div class="pill">' + CG.icon('search', 19, 1.8) +
      '<input id="inbox-q" placeholder="Search or ask AI" autocomplete="off"></div>' +
      '<button class="filter" data-act="filter">Filter</button></div>' +
    '<div class="notes">' +
      '<div class="note"><div class="bubble">Unpopular opinion…</div><img class="ava" src="' + CG.avatarURL + '" alt="">' +
        '<p>Your note</p><div class="loc"><b>✕</b> Location off</div></div>' +
      '<div class="note"><div class="globe">🌍</div><p>Map</p></div></div>' +
    '<div class="tabs" id="inbox-tabs">' + Object.keys(widths).map(function (t) {
        return '<button class="tab' + (CG.inboxTab === t ? ' on' : '') + '" style="width:' + widths[t] + 'px" data-tab="' + t + '">' +
               t + (t === 'Requests' ? ' <span>›</span>' : '') + '</button>';
      }).join('') + '</div>' +
    '<div id="chat-list"></div>';

  var list = el.querySelector('#chat-list');
  function paint() {
    var q = el.querySelector('#inbox-q').value.trim().toLowerCase();
    var chats = (CG.inboxTab === 'All' || CG.inboxTab === 'Primary') ? CG.D.conversations : [];
    chats = chats.filter(function (c) {
      return !q || ((c.display_name || '') + ' ' + c.username).toLowerCase().indexOf(q) > -1;
    });
    if (!chats.length) {
      list.innerHTML = q ? CG.empty('No results', 'No chats match “' + q + '”.')
        : (CG.inboxTab === 'General' || CG.inboxTab === 'Requests')
          ? CG.empty('Nothing here yet', CG.inboxTab + ' is empty right now.')
          : '<div class="empty"><b>No messages yet</b>Start a chat with someone you follow.' +
            '<div class="empty-btns"><button class="primary" data-act="compose">New message</button></div></div>';
      return;
    }
    list.innerHTML = chats.map(function (c) {
      var preview = c.last_message
        ? c.last_message + (c.last_message_at ? ' · ' + CG.shortTime(c.last_message_at) : '')
        : '@' + c.username;
      return '<button class="chat' + (c.unread_count ? ' unread' : '') + '" data-act="chat" data-id="' + c.id + '">' +
             '<img src="' + CG.avatarOf(c.username) + '" alt="">' +
             '<div style="min-width:0"><div class="n">' + CG.esc(c.display_name || c.username) + '</div>' +
             '<div class="m">' + CG.esc(preview) + '</div></div>' +
             (c.unread_count ? '<span class="reddot" style="width:9px;height:9px"></span>' : '') + '</button>';
    }).join('');
  }
  el.querySelector('#inbox-q').addEventListener('input', paint);
  el.querySelector('#inbox-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]'); if (!b) return;
    CG.inboxTab = b.dataset.tab;
    el.querySelectorAll('#inbox-tabs .tab').forEach(function (t) { t.classList.toggle('on', t.dataset.tab === CG.inboxTab); });
    paint();
  });
  paint();
};
