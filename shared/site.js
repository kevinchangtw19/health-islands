/* =====================================================================
   健康群島：首頁（群島地圖）、島頁、健康護照
   內容全部來自 data/islands.js；這個檔是畫面程式，老師不需要改。
   用一般 <script>（不是 ES module），直接開檔（file://）也能跑。
   ===================================================================== */
(function () {
  var A = window.HealthArt;
  var esc = A.esc, icon = A.icon;
  var DATA = window.HEALTH_ISLANDS;

  /* ───────────── 健康護照（localStorage，讀不到也能用） ───────────── */
  var KEY = 'chs_passport_v1';
  var memory = { stamps: {} };
  var storageOK = true;
  function readPassport() {
    try {
      var raw = window.localStorage.getItem(KEY);
      var v = raw ? JSON.parse(raw) : null;
      if (v && typeof v === 'object' && v.stamps && typeof v.stamps === 'object') { memory = v; return v; }
      return memory;
    } catch (e) { storageOK = false; return memory; }
  }
  function writePassport(p) {
    memory = p;
    try { window.localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { storageOK = false; }
  }
  function clearPassport() {
    memory = { stamps: {} };
    try { window.localStorage.removeItem(KEY); } catch (e) { storageOK = false; }
  }
  function isStamped(id) { return !!readPassport().stamps[id]; }
  function stampCount() {
    var s = readPassport().stamps;
    return islands().filter(function (i) { return s[i.id]; }).length;
  }

  /* ───────────── 資料小工具 ───────────── */
  function islands() { return (DATA && DATA.islands) || []; }
  function findIsland(id) { return islands().filter(function (i) { return i.id === id; })[0] || null; }
  function acts(island) { return (island && island.activities) || []; }
  function isPlayable(a) { return a.status === 'ready' || a.status === 'prototype'; }
  function playable(island) { return acts(island).filter(isPlayable); }
  function canStamp(island) { return playable(island).length > 0; }
  function nm(i) { return (i && i.name) || { zh: i ? i.id : '', en: '' }; }

  var ISLAND_STATUS = {
    open: { zh: '開放中', en: 'Open', cls: 'open' },
    building: { zh: '建設中', en: 'Coming soon', cls: 'building' }
  };
  var ACT_STATUS = {
    ready: { zh: '可以玩', en: 'Ready', cls: 'ready' },
    prototype: { zh: '原型', en: 'Prototype', cls: 'proto' },
    planned: { zh: '規劃中', en: 'Planned', cls: 'planned' },
    'course-only': { zh: '課程已上線、遊戲規劃中', en: 'Lesson ready · game coming', cls: 'course' }
  };
  var TYPE = { game: { zh: '遊戲', en: 'Game' }, course: { zh: '課程', en: 'Lesson' } };
  function islandStatus(i) { return ISLAND_STATUS[i.status] || ISLAND_STATUS.building; }
  function actStatus(a) { return ACT_STATUS[a.status] || ACT_STATUS.planned; }

  function withQuery(link, parts) {
    var q = parts.filter(Boolean).join('&');
    if (!q) return link;
    return link + (link.indexOf('?') >= 0 ? '&' : '?') + q;
  }
  function gameHref(a, island, extra) {
    return withQuery(a.link, [extra, 'from=hub', 'island=' + encodeURIComponent(island.id)]);
  }
  function themeText(i) {
    var t = i.theme || {};
    var codes = (t.codes || []).join('、');
    return (t.no ? t.no + '. ' : '') + (t.zh || '') + (codes ? '（' + codes + '）' : '');
  }
  function countText(i) {
    var p = playable(i).length, rest = acts(i).length - p;
    var out = [];
    if (p) out.push(p + ' 個可以玩');
    if (rest) out.push(rest + ' 個規劃中');
    return out.length ? out.join('・') : '還沒有活動';
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }

  /* ───────────── 共用區塊 ───────────── */
  function passportChip() {
    var n = stampCount(), total = islands().length;
    return '<a class="chip-passport" href="index.html#passport" aria-label="我的健康護照：已蓋 ' + n + ' 個章，共 ' + total + ' 座島">' +
      icon('passport') + '<span class="chip-label">健康護照 <span class="en">Passport</span></span>' +
      '<b class="chip-count">' + n + ' / ' + total + '</b></a>';
  }
  function pill(st, extra) {
    return '<span class="pill pill-' + st.cls + (extra ? ' ' + extra : '') + '">' + esc(st.zh) + ' <span class="en">' + esc(st.en) + '</span></span>';
  }
  function footer() {
    return '<footer class="foot"><p>校園健康小隊 · 健康群島 v1｜對應十二年國教健康與體育領域課程綱要（健康教育）</p>' +
      '<p>插圖全部自繪。網站不收集真實姓名，沒有追蹤、廣告或 AI 聊天。</p></footer>';
  }
  function dataError() {
    return '<main class="page"><div class="notice notice-error"><h1>讀不到島嶼清單</h1>' +
      '<p>請檢查 <code>data/islands.js</code> 最近的修改（常見原因：少了逗號或引號）。把最後一次的修改復原，再重新整理網頁。</p>' +
      '<p class="en">The island list could not be loaded.</p></div></main>';
  }

  /* ───────────── 群島地圖 ───────────── */
  var mapMQ = window.matchMedia ? window.matchMedia('(max-width: 599px)') : null;
  function layoutName() { return mapMQ && mapMQ.matches ? 'portrait' : 'landscape'; }

  function isleTag(i) {
    var st = islandStatus(i);
    var label = st;
    if (i.status !== 'open' && canStamp(i)) label = { zh: '建設中・可試玩', en: 'Try it', cls: 'building' };
    var stamped = isStamped(i.id);
    return '<span class="isle-tag">' +
      '<span class="pill pill-' + label.cls + '">' + esc(label.zh) + ' <span class="en">' + esc(label.en) + '</span></span>' +
      '<b class="isle-zh">' + esc(nm(i).zh) + '</b><span class="isle-en">' + esc(nm(i).en) + '</span>' +
      (stamped ? '<span class="isle-stamped" title="已蓋章">' + icon('stamp') + '</span>' : '') +
      '</span>';
  }
  function isleAria(i) {
    var st = islandStatus(i);
    return nm(i).zh + ' ' + nm(i).en + '，' + st.zh + '，' + countText(i) + (isStamped(i.id) ? '，已蓋章' : '');
  }
  function renderMap(el) {
    var name = layoutName(), L = A.LAYOUTS[name];
    var list = islands();
    var html = '<svg class="sea" viewBox="0 0 ' + L.w + ' ' + L.h + '" aria-hidden="true" focusable="false">' + A.sea(name) + '</svg>';
    list.forEach(function (i, k) {
      var s = L.slots[k];
      if (!s) return; // 地圖只有 7 個位置（shared/art.js 的 LAYOUTS）；第 8 座以後只出現在下面的清單
      var left = (s.x - s.w / 2) / L.w * 100;
      var top = (s.y - s.w * 0.64) / L.h * 100;
      var width = s.w / L.w * 100;
      html += '<a class="isle' + (i.status === 'open' ? ' is-open' : '') + '" href="island.html?id=' + encodeURIComponent(i.id) + '"' +
        ' style="left:' + left.toFixed(2) + '%;top:' + top.toFixed(2) + '%;width:' + width.toFixed(2) + '%;--d:' + (k * -0.9).toFixed(1) + 's;--z:' + (4 + 8 * s.y / L.h).toFixed(1) + '"' +
        ' aria-label="' + esc(isleAria(i)) + '">' +
        '<span class="isle-box">' +
        '<svg class="isle-water" viewBox="' + A.VIEW + '" aria-hidden="true" focusable="false">' + A.water(i.id) + '</svg>' +
        '<span class="isle-lift"><span class="isle-float"><svg class="isle-art" viewBox="' + A.VIEW + '" aria-hidden="true" focusable="false">' + A.islandArt(i) + '</svg></span></span>' +
        '</span>' + isleTag(i) + '</a>';
    });
    el.className = 'map map-' + name;
    el.innerHTML = html;
    sizeMap(el);
  }
  function sizeMap(el) { el.style.setProperty('--u', (el.clientWidth / 100).toFixed(2) + 'px'); }

  function islandThumb(i) {
    return '<span class="thumb"><svg class="thumb-water" viewBox="' + A.VIEW + '" aria-hidden="true" focusable="false">' + A.water(i.id) + '</svg>' +
      '<svg class="thumb-art" viewBox="' + A.VIEW + '" aria-hidden="true" focusable="false">' + A.islandArt(i) + '</svg></span>';
  }

  function guide() {
    return '<section class="guide" aria-labelledby="guide-h"><h2 id="guide-h">島嶼導覽 <span class="en">All islands</span></h2><ul class="guide-list">' +
      islands().map(function (i) {
        return '<li><a class="guide-row" href="island.html?id=' + encodeURIComponent(i.id) + '" style="--c:' + esc(i.color || '#e8870b') + '">' +
          islandThumb(i) +
          '<span class="guide-text"><span class="guide-name"><b>' + esc(nm(i).zh) + '</b> <span class="en">' + esc(nm(i).en) + '</span>' +
          (isStamped(i.id) ? '<span class="guide-stamped">' + icon('stamp') + '已蓋章</span>' : '') + '</span>' +
          '<span class="guide-intro">' + esc(i.intro || '') + '</span>' +
          '<span class="guide-meta">' + pill(islandStatus(i)) + '<span>' + esc(countText(i)) + '</span></span></span>' +
          '<span class="guide-go">' + icon('go') + '</span></a></li>';
      }).join('') + '</ul></section>';
  }

  /* ───────────── 健康護照（首頁） ───────────── */
  function passportSection() {
    var p = readPassport(), n = stampCount(), total = islands().length;
    var slots = islands().map(function (i) {
      var at = p.stamps[i.id];
      if (at) {
        return '<li class="slot is-stamped"><a href="island.html?id=' + encodeURIComponent(i.id) + '">' + A.stamp(i, fmtDate(at)) +
          '<span class="slot-name">' + esc(nm(i).zh) + '</span></a></li>';
      }
      return '<li class="slot"><a href="island.html?id=' + encodeURIComponent(i.id) + '"><span class="slot-empty">' + esc(nm(i).zh) + '</span>' +
        '<span class="slot-name">' + (canStamp(i) ? '還沒蓋章' : '建設中') + '</span></a></li>';
    }).join('');
    return '<section id="passport" class="passport" aria-labelledby="passport-h">' +
      '<div class="passport-cover">' +
      '<h2 id="passport-h">我的健康護照 <span class="en">My Health Passport</span></h2>' +
      '<p class="passport-count" aria-live="polite"><b>' + n + '</b> / ' + total + ' <span>個章 stamps</span></p>' +
      '<p>在島上完成任務後，按「我完成了 I finished it!」就能蓋章。</p>' +
      '<p class="passport-note">' + icon('lock') + '護照只記在這台裝置上，不會上傳。' + (storageOK ? '' : '這台裝置不能儲存紀錄，重新整理後章會消失。') + '</p>' +
      '<div class="reset" id="reset">' + resetIdle() + '</div>' +
      '</div>' +
      '<ul class="slots">' + slots + '</ul></section>';
  }
  function resetIdle() {
    return '<button type="button" class="btn btn-quiet" data-reset="ask">' + icon('reset') + '清除這台平板的紀錄 <span class="en">Reset</span></button>';
  }
  function bindReset(root, after) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-reset]') : null;
      if (!b) return;
      var box = document.getElementById('reset');
      var step = b.getAttribute('data-reset');
      if (step === 'ask') {
        box.innerHTML = '<p class="reset-q">要清除這台裝置上所有的章嗎？ <span class="en">Clear all stamps?</span></p>' +
          '<button type="button" class="btn btn-danger" data-reset="yes">確定清除 <span class="en">Yes, reset</span></button>' +
          '<button type="button" class="btn btn-quiet" data-reset="no">取消 <span class="en">Cancel</span></button>';
        box.querySelector('[data-reset="no"]').focus();
      } else if (step === 'yes') {
        clearPassport();
        after();
      } else {
        box.innerHTML = resetIdle();
        box.querySelector('button').focus();
      }
    });
  }

  /* ───────────── 老師專區 ───────────── */
  function codesHTML(list) {
    return list && list.length ? list.map(function (c) { return '<span class="nw">' + esc(c) + '</span>'; }).join('、') : '待補';
  }
  function teacherZone() {
    var rows = islands().map(function (i) {
      var head = '<tr class="t-island"><th colspan="6" scope="rowgroup"><span class="dot" style="background:' + esc(i.color || '#ccc') + '"></span>' +
        esc(nm(i).zh) + ' ' + esc(nm(i).en) + '<span class="t-theme">' + esc(themeText(i)) + '</span></th></tr>';
      var body = acts(i).length ? acts(i).map(function (a) {
        return '<tr><th scope="row">' + esc(a.title.zh) + '</th><td>' + esc(actStatus(a).zh) + '</td>' +
          '<td>' + esc([a.grade, a.unit].filter(Boolean).join(' ') || '待補') + '</td>' +
          '<td class="codes">' + codesHTML(a.performance) + '</td><td class="codes">' + codesHTML(a.content) + '</td>' +
          '<td>' + esc(a.time || '待補') + '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">還沒有活動</td></tr>';
      return '<tbody>' + head + body + '</tbody>';
    }).join('');

    var paper = islands().map(function (i) {
      return acts(i).filter(function (a) { return isPlayable(a) || a.paper; }).map(function (a) {
        var links = (a.paperLinks || []).map(function (l) {
          return '<a href="' + esc(withQuery(a.link, [l.query])) + '" target="_blank" rel="noopener">' + icon('paper') + esc(l.label) + '</a>';
        }).join('');
        return '<li><b>' + esc(nm(i).zh) + '｜' + esc(a.title.zh) + '</b><span>' + esc(a.paper || '待補') + '</span>' +
          (links ? '<span class="paper-links">' + links + '</span>' : '') + '</li>';
      }).join('');
    }).join('');

    var dl = islands().map(function (i) {
      return acts(i).filter(function (a) { return a.link && a.download; }).map(function (a) {
        return '<li><a href="' + esc(a.link) + '" download="' + esc(a.download) + '">' + icon('download') + esc(a.title.zh) + '</a>' +
          '<span class="muted">' + esc(a.download) + '</span></li>';
      }).join('');
    }).join('');

    return '<details id="teachers" class="teachers"><summary>' + icon('teacher') + '老師專區 <span class="en">For teachers</span></summary>' +
      '<div class="teachers-body">' +
      '<section><h3>健康護照與成績</h3><ul class="plain">' +
      '<li>健康護照只記在<b>這台裝置的瀏覽器</b>裡，不會上傳。全班輪流用平板時，換下一位同學前按「清除這台平板的紀錄 Reset」。</li>' +
      '<li><b>正式成績以各遊戲的 Google 表單為準</b>；護照只是給學生的完成紀錄。</li>' +
      '<li>網站上的六大類遊戲<b>沒有連到表單</b>：學生玩完會看到「成績代碼」，請他們抄在學習單上。</li>' +
      '<li>可以直接連到某一回合：例如 <code>games/food-groups/index.html?round=1</code>（只開第一回合）。</li>' +
      '<li>要新增島或活動，只要改 <code>data/islands.js</code>，說明在 <code>docs/islands-schema.md</code>。</li>' +
      '</ul></section>' +
      '<section><h3>各島對應的領綱代碼</h3><div class="table-wrap" tabindex="0" role="region" aria-label="各島領綱代碼總表">' +
      '<table class="codes-table"><thead><tr><th scope="col">活動</th><th scope="col">狀態</th><th scope="col">年級・單元</th><th scope="col">學習表現</th><th scope="col">學習內容</th><th scope="col">建議時間</th></tr></thead>' +
      rows + '</table></div></section>' +
      '<section><h3>網路不穩時的紙本備案</h3><ul class="paper-list">' + paper + '</ul></section>' +
      '<section><h3>下載單一遊戲檔</h3><p class="muted">每個遊戲都是一個 HTML 檔，下載後傳到平板，用瀏覽器打開就能玩（不需要網路；要送出成績才需要網路）。</p>' +
      '<ul class="dl-list">' + dl + '</ul></section>' +
      '</div></details>';
  }

  /* ───────────── 首頁 ───────────── */
  var homeBound = false, mapRO = null;
  function renderHome(app) {
    if (!islands().length) { app.innerHTML = dataError(); return; }
    app.innerHTML =
      '<header class="top"><a class="brand" href="index.html" aria-label="校園健康小隊 · 健康群島 首頁"><span class="brand-mark">' + A.mark() + '</span>' +
      '<span class="brand-text"><span class="brand-zh">校園健康小隊 · 健康群島</span><span class="brand-en">Campus Health Squad · Health Archipelago</span></span></a>' +
      '<nav class="top-nav" aria-label="捷徑">' + passportChip() +
      '<a class="top-link" href="#teachers" data-open-teachers>' + icon('teacher') + '<span>老師專區 <span class="en">For teachers</span></span></a></nav></header>' +
      '<main class="page">' +
      '<h1 class="lead">每座島都有一個健康任務，選一座島出發吧！ <span class="en">Choose an island!</span></h1>' +
      '<div class="map-wrap"><div class="map" id="map"></div></div>' +
      guide() + passportSection() + teacherZone() +
      '</main>' + footer();

    var map = document.getElementById('map');
    renderMap(map);
    if (mapRO) mapRO.disconnect();
    if (window.ResizeObserver) { mapRO = new ResizeObserver(function () { sizeMap(map); }); mapRO.observe(map); }
    if (homeBound) return;
    homeBound = true;
    // 滑鼠在地圖上移動時，島和海微微錯開，看起來更立體（觸控裝置、減少動態效果時不啟用）
    var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (fine && !calm) {
      var pend = null;
      app.addEventListener('pointermove', function (e) {
        pend = e;
        if (pend.queued) return;
        pend.queued = true;
        requestAnimationFrame(function () {
          var m = document.getElementById('map'), ev = pend; if (!m || !ev) return;
          var b = m.getBoundingClientRect(), inside = ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom;
          m.style.setProperty('--px', inside ? ((ev.clientX - b.left) / b.width * 2 - 1).toFixed(3) : 0);
          m.style.setProperty('--py', inside ? ((ev.clientY - b.top) / b.height * 2 - 1).toFixed(3) : 0);
        });
      });
    }
    if (mapMQ) {
      var onChange = function () { var m = document.getElementById('map'); if (m) renderMap(m); };
      if (mapMQ.addEventListener) mapMQ.addEventListener('change', onChange); else if (mapMQ.addListener) mapMQ.addListener(onChange);
    }
    if (!window.ResizeObserver) window.addEventListener('resize', function () { var m = document.getElementById('map'); if (m) sizeMap(m); });
    bindReset(app, function () {
      renderHome(app);
      var p = document.getElementById('passport');
      if (p) { p.scrollIntoView(); var b = p.querySelector('[data-reset]'); if (b) b.focus({ preventScroll: true }); }
    });
    app.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-open-teachers]') : null;
      if (t) { var d = document.getElementById('teachers'); if (d) d.open = true; }
    });
    window.addEventListener('hashchange', openFromHash);
    openFromHash();
  }
  function openFromHash() {
    var h = (location.hash || '').slice(1);
    if (!h) return;
    var el = document.getElementById(h);
    if (!el) return;
    if (el.tagName === 'DETAILS') el.open = true;
    el.scrollIntoView();
  }

  /* ───────────── 島頁 ───────────── */
  function metaRow(ic, label, value) {
    return '<div class="meta-row"><dt>' + icon(ic) + label + '</dt><dd>' + value + '</dd></div>';
  }
  function chips(list) {
    return list.map(function (c) { return '<span class="code">' + esc(c) + '</span>'; }).join('');
  }
  function activityCard(a, island) {
    var st = actStatus(a), ty = TYPE[a.type] || TYPE.game;
    var play = isPlayable(a) && a.link;
    var meta = '';
    var unit = [a.grade, a.unit].filter(Boolean).join('｜');
    var hasCodes = (a.performance && a.performance.length) || (a.content && a.content.length);
    // 可玩、原型、課程已上線：每一欄都列出來，沒填的寫「待補」；規劃中：只列有填的欄位
    var full = play || a.status === 'course-only';
    var tbd = '<span class="muted">待補</span>';
    var links = (a.paperLinks || []).map(function (l) {
      return '<a href="' + esc(withQuery(a.link, [l.query])) + '" target="_blank" rel="noopener">' + esc(l.label) + '</a>';
    }).join('');
    if (full || unit) meta += metaRow('book', '年級與單元', unit ? esc(unit) : tbd);
    if (full || a.time) meta += metaRow('clock', '建議時間', a.time ? esc(a.time) : tbd);
    if (full || hasCodes) meta += metaRow('code', '領綱代碼', hasCodes ?
      '<span class="code-group"><span class="code-k">學習表現</span>' + (a.performance && a.performance.length ? chips(a.performance) : tbd) + '</span>' +
      '<span class="code-group"><span class="code-k">學習內容</span>' + (a.content && a.content.length ? chips(a.content) : tbd) + '</span>' : tbd);
    if (full || a.paper) meta += metaRow('paper', '紙本備案', (a.paper ? esc(a.paper) : tbd) + (links ? '<span class="paper-links">' + links + '</span>' : ''));
    var go = '';
    if (play) {
      go += '<div class="act-go"><a class="btn btn-go" href="' + esc(gameHref(a, island)) + '">' + icon('play') + '出發 <span class="en">Let\'s go!</span></a>';
      if (a.rounds && a.rounds.length) {
        go += '<div class="rounds" role="group" aria-label="直接進入某一回合">' + a.rounds.map(function (r) {
          return '<a class="btn btn-round" href="' + esc(gameHref(a, island, r.query)) + '"><b>' + esc(r.zh) + '</b><span>' + esc(r.en) + (r.note ? '・' + esc(r.note) : '') + '</span></a>';
        }).join('') + '</div>';
      }
      go += '</div>';
    }
    var art = a.art ? A.activityArt(a.art, island.color) : A.activityArt('planned');
    return '<article class="act act-' + st.cls + '">' +
      '<div class="act-art">' + art + '</div>' +
      '<div class="act-body">' +
      '<div class="act-head"><h3>' + esc(a.title.zh) + ' <span class="en">' + esc(a.title.en || '') + '</span></h3>' +
      '<span class="act-tags"><span class="type">' + esc(ty.zh) + ' ' + esc(ty.en) + '</span>' + pill(st) + '</span></div>' +
      (a.summary ? '<p class="act-sum">' + esc(a.summary) + '</p>' : '') +
      (meta ? '<dl class="act-meta">' + meta + '</dl>' : '') +
      (!full ? '<p class="muted act-tbd">' + (meta ? '其他細節' : '年級、代碼與時間') + '：規劃時再確認。</p>' : '') +
      go + '</div></article>';
  }
  function stampBox(island) {
    var at = readPassport().stamps[island.id];
    if (!canStamp(island)) {
      return '<div class="stamp-box is-locked">' + icon('lock', 'stamp-lock') +
        '<div><h2>還不能蓋章 <span class="en">Stamps coming soon</span></h2><p>這座島還沒有可以玩的活動，開放後就能蓋章。</p></div></div>';
    }
    if (at) {
      return '<div class="stamp-box is-done"><div class="stamp-mark">' + A.stamp(island, fmtDate(at)) + '</div>' +
        '<div><h2>已經蓋章了！ <span class="en">Stamped!</span></h2><p>你在 ' + esc(fmtDate(at)) + ' 完成了' + esc(nm(island).zh) + '的任務。</p>' +
        '<p class="stamp-actions"><a class="btn btn-quiet" href="index.html#passport">' + icon('passport') + '看我的護照 <span class="en">My passport</span></a>' +
        '<button type="button" class="btn btn-text" data-stamp="undo">蓋錯了？取消 <span class="en">Undo</span></button></p></div></div>';
    }
    return '<div class="stamp-box"><div class="stamp-mark stamp-ghost" aria-hidden="true">' + A.stamp(island, '') + '</div>' +
      '<div><h2>完成任務了嗎？ <span class="en">Did you finish a mission?</span></h2>' +
      '<p>玩完這座島上的遊戲，就在健康護照蓋一個「' + esc(nm(island).zh) + '」章。</p>' +
      '<button type="button" class="btn btn-stamp" data-stamp="do">' + icon('stamp') + '我完成了 <span class="en">I finished it!</span></button></div></div>';
  }
  function renderIsland(app) {
    if (!islands().length) { app.innerHTML = dataError(); return; }
    var id = new URLSearchParams(location.search).get('id');
    var island = findIsland(id);
    var top = '<header class="top top-island"><a class="back" href="index.html">' + icon('back') + '回到群島 <span class="en">Back to the islands</span></a>' +
      '<nav class="top-nav" aria-label="捷徑">' + passportChip() + '</nav></header>';
    if (!island) {
      document.title = '找不到這座島｜健康群島';
      app.innerHTML = top + '<main class="page"><div class="notice"><h1>找不到這座島</h1><p>網址裡的島名可能打錯了。回到群島，重新選一座島吧！</p>' +
        '<p class="en">We could not find this island.</p><a class="btn btn-go" href="index.html">' + icon('back') + '回到群島</a></div></main>' + footer();
      return;
    }
    document.title = nm(island).zh + ' ' + nm(island).en + '｜健康群島';
    var ready = acts(island).filter(isPlayable), later = acts(island).filter(function (a) { return !isPlayable(a); });
    var st = islandStatus(island);
    var html = top + '<main class="page page-island" style="--c:' + esc(island.color || '#e8870b') + '">' +
      '<section class="isle-hero">' +
      '<div class="hero-art">' + islandThumb(island) + '</div>' +
      '<div class="hero-text"><h1>' + esc(nm(island).zh) + ' <span class="en">' + esc(nm(island).en) + '</span></h1>' +
      '<p class="hero-theme">領綱主題 ' + esc(themeText(island)) + '</p>' +
      '<p class="hero-intro">' + esc(island.intro || '') + '</p>' +
      '<p class="hero-meta">' + pill(st) + '<span>' + esc(countText(island)) + '</span>' +
      (isStamped(island.id) ? '<span class="hero-stamped">' + icon('stamp') + '已蓋章</span>' : '') + '</p></div></section>';

    if (ready.length) {
      html += '<section class="acts" aria-labelledby="ready-h"><h2 id="ready-h">可以玩的活動 <span class="en">Ready to play</span></h2>' +
        ready.map(function (a) { return activityCard(a, island); }).join('') + '</section>';
    }
    if (!acts(island).length) {
      html += '<section class="acts"><div class="notice notice-empty">' + A.activityArt('planned') +
        '<div><h2>這座島正在等待第一個任務</h2><p class="en">This island is waiting for its first mission.</p></div></div></section>';
    }
    html += '<section id="stamp" class="stamp-wrap" aria-live="polite">' + stampBox(island) + '</section>';
    if (later.length) {
      html += '<section class="acts acts-later" aria-labelledby="later-h"><h2 id="later-h">規劃中的任務 <span class="en">Coming soon</span></h2>' +
        later.map(function (a) { return activityCard(a, island); }).join('') + '</section>';
    }
    html += '<p class="back-bottom"><a class="back" href="index.html">' + icon('back') + '回到群島 <span class="en">Back to the islands</span></a></p></main>' + footer();
    app.innerHTML = html;

    app.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-stamp]') : null;
      if (!b) return;
      var p = readPassport();
      var stamps = {};
      for (var k in p.stamps) if (Object.prototype.hasOwnProperty.call(p.stamps, k)) stamps[k] = p.stamps[k];
      if (b.getAttribute('data-stamp') === 'do') stamps[island.id] = new Date().toISOString();
      else delete stamps[island.id];
      writePassport({ stamps: stamps });
      var wrap = document.getElementById('stamp');
      wrap.innerHTML = stampBox(island);
      if (b.getAttribute('data-stamp') === 'do') wrap.querySelector('.stamp-box').classList.add('just-stamped');
      var chip = app.querySelector('.chip-passport');
      if (chip) chip.outerHTML = passportChip();
      var focusTo = wrap.querySelector('a, button');
      if (focusTo) focusTo.focus({ preventScroll: true });
    });
    if (location.hash === '#stamp') {
      var box = document.getElementById('stamp');
      box.scrollIntoView({ block: 'center' });
      if (canStamp(island) && !isStamped(island.id)) box.classList.add('is-welcome');
    }
  }

  /* ───────────── 啟動 ───────────── */
  function boot() {
    var app = document.getElementById('app');
    if (!app) return;
    if (A && A.DEFS) document.body.insertAdjacentHTML('afterbegin', A.DEFS);
    var page = document.body.getAttribute('data-page');
    if (!DATA || !DATA.islands) { app.innerHTML = dataError(); return; }
    if (page === 'island') renderIsland(app); else renderHome(app);
    // 離線瀏覽：只在 https:// 或 localhost 啟用（見 sw.js）
    try {
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(function () {});
    } catch (e) { /* 不支援就略過 */ }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
