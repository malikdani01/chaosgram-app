/* MAIN PAGE 3 — Inbox (measured: capsule pill 40, notes Ø67, tabs h29, chat pitch 69) */
CG.pages.inbox = function (el) {
  var widths = {All:59, Primary:85, General:85, Requests:108};
  el.innerHTML =
    '<div class="i-head">' + CG.icon('brief', 26, 1.55) +
      '<span style="margin-left:16px">' + CG.icon('trend', 26, 1.55) + '</span>' +
      '<div class="hname">' + CG.ME + ' ' + CG.icon('chev', 14, 2.6) + '<span class="reddot"></span></div>' +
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
  function preview(c) {
    var msgs = CG.S.messages[c.id];
    if (msgs && msgs.length > c.seed.length) return msgs[msgs.length - 1].t + ' · now';
    return CG.CHAT_PREVIEW[c.id] || '';
  }
  function paint() {
    var q = el.querySelector('#inbox-q').value.trim().toLowerCase();
    var chats = CG.CHATS.filter(function (c) {
      var tabOk = CG.inboxTab === 'All' || (CG.inboxTab === 'Primary' && c.tab === 'primary');
      var qOk = !q || (c.name + ' ' + c.user).toLowerCase().indexOf(q) > -1;
      return tabOk && qOk;
    });
    list.innerHTML = chats.length ? chats.map(function (c) {
      return '<button class="chat" data-act="chat" data-id="' + c.id + '"><img src="' + CG.avatarOf(c.user) + '" alt="">' +
             '<div style="min-width:0"><div class="n">' + CG.esc(c.name) + '</div><div class="m">' + CG.esc(preview(c)) + '</div></div></button>';
    }).join('') : CG.empty(q ? 'No results' : 'Nothing here yet',
                          q ? 'No chats match “' + q + '”.' : CG.inboxTab + ' is empty right now.');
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
