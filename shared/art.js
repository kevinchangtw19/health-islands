/* =====================================================================
   健康群島：自繪插圖（SVG）
   風格跟 shared/icons.js（六大類食物插圖）一致：
   平塗色塊＋深色圓角描邊（#2b2b2b），不用照片、不用外部圖。
   全部包在 HealthArt 裡，避免和 icons.js 的全域名稱（S、s、ICONS…）衝突。
   ===================================================================== */
(function () {
  var K = '#2b2b2b';
  function st(w) { return 'stroke="' + K + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"'; }
  function f(n) { return Math.round(n * 10) / 10; }

  // 固定亂數：同一個 seed 每次畫出來都一樣
  function rng(seed) {
    var a = (seed * 2654435761) >>> 0 || 1;
    return function () { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296; };
  }
  // 平滑的封閉曲線（Catmull-Rom → 貝茲）
  function curve(p) {
    var n = p.length, d = 'M' + f(p[0][0]) + ' ' + f(p[0][1]);
    for (var i = 0; i < n; i++) {
      var p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
      d += ' C' + f(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + f(p1[1] + (p2[1] - p0[1]) / 6) + ' ' +
        f(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + f(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + f(p2[0]) + ' ' + f(p2[1]);
    }
    return d + 'Z';
  }
  function blob(cx, cy, rx, ry, seed, wobble, n) {
    var r = rng(seed), pts = [];
    n = n || 11; wobble = wobble == null ? 0.07 : wobble;
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2, k = 1 + (r() - 0.5) * 2 * wobble;
      pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]);
    }
    return curve(pts);
  }
  function seedOf(id) { var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 100000; return h; }

  // 六大類的顏色（和遊戲一致）
  var GROUP = [
    { icon: 'rice', c: '#f59e0b' }, { icon: 'fish', c: '#ef4444' }, { icon: 'milk', c: '#0ea5e9' },
    { icon: 'lettuce', c: '#16a34a' }, { icon: 'apple', c: '#ec4899' }, { icon: 'nuts', c: '#8b5cf6' }
  ];
  function food(id, x, y, size) {
    var g = (typeof ICONS !== 'undefined' && ICONS[id]) ? ICONS[id] : '<circle cx="50" cy="55" r="30" fill="#ddd" ' + st(3) + '/>';
    return '<svg x="' + f(x) + '" y="' + f(y) + '" width="' + size + '" height="' + size + '" viewBox="0 0 100 100" overflow="visible">' + g + '</svg>';
  }

  /* ───────────── 島的底座 ───────────── */
  // 島的座標系：沙灘中心在 (0,0)。地標從 y≈-12 往上畫到 y≈-150。
  var VIEW = '-125 -160 250 220';

  // 2.5D：島是一塊有厚度的地。上面是草地台地，四周是土石崖壁，崖腳坐在一圈沙灘平台上。
  // 光從左上來：崖壁左亮右暗，島的影子落在右下方的海面。
  function outline(cx, cy, rx, ry, seed, wob, n) {
    var r = rng(seed), a = r() * 6.28, b = r() * 6.28, c = r() * 6.28, pts = [];
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2;
      var k = 1 + wob * (0.55 * Math.sin(2 * t + a) + 0.3 * Math.sin(3 * t + b) + 0.15 * Math.sin(5 * t + c));
      pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]);
    }
    return pts;
  }
  function line(pts) { return 'M' + pts.map(function (p) { return f(p[0]) + ' ' + f(p[1]); }).join(' L'); }
  // 輪廓靠近觀看者的那半圈：最右點 → 經過下方 → 最左點
  function frontArc(pts) {
    var n = pts.length, iR = 0, iL = 0, arc = [];
    pts.forEach(function (p, i) { if (p[0] > pts[iR][0]) iR = i; if (p[0] < pts[iL][0]) iL = i; });
    for (var i = iR; ; i = (i + 1) % n) { arc.push(pts[i]); if (i === iL) break; }
    return arc;
  }
  // 遠離觀看者的那半圈（最左點 → 經過上方 → 最右點）
  function backArc(pts) {
    var n = pts.length, iR = 0, iL = 0, arc = [];
    pts.forEach(function (p, i) { if (p[0] > pts[iR][0]) iR = i; if (p[0] < pts[iL][0]) iL = i; });
    for (var i = iL; ; i = (i + 1) % n) { arc.push(pts[i]); if (i === iR) break; }
    return arc;
  }
  function shift(arc, dy, wav) { return arc.map(function (p, i) { return [p[0], p[1] + dy + (wav ? wav(i) : 0)]; }); }
  // 沿著 arc 往下的一條牆面帶：上緣下移 d0、下緣下移 d1（可加波浪）
  function band(arc, d0, d1, wav0, wav1) {
    return line(shift(arc, d0, wav0).concat(shift(arc, d1, wav1).reverse())) + 'Z';
  }

  var SAND_D = 10, CLIFF_D = 30, LIFT = -16;   // 沙灘平台厚度、崖壁高度、地標往上移多少（台地比以前高）

  function water(id) {
    var sd = seedOf(id);
    return '<path d="' + blob(0, 16, 138, 60, sd + 3, 0.05, 12) + '" fill="#c4ecf3"/>' +
      '<path d="' + blob(16, 34, 124, 44, sd + 5, 0.06, 12) + '" fill="#2a7d95" opacity=".2"/>' +
      '<path class="ripple r1" d="' + blob(0, 16, 128, 54, sd + 3, 0.05, 12) + '" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9"/>' +
      '<path class="ripple r2" d="' + blob(0, 16, 128, 54, sd + 3, 0.05, 12) + '" fill="none" stroke="#fff" stroke-width="2.5" opacity=".9"/>';
  }

  function base(id) {
    var sd = seedOf(id), r = rng(sd + 11), o = '';
    var sand = outline(0, 8, 118, 43, sd, 0.08, 64);
    var top = outline(0, -24, 98, 33, sd + 7, 0.07, 64);
    var sArc = frontArc(sand), cArc = frontArc(top), cn = cArc.length - 1;

    // 沙灘平台：側面＋頂面＋水邊的浪花
    o += '<path d="' + band(sArc, 0, SAND_D) + '" fill="url(#chs-sandwall)" ' + st(3) + '/>';
    o += '<path d="' + line(sand) + 'Z" fill="#f3dca5" ' + st(3) + '/>';
    o += '<path d="' + line(shift(sArc, SAND_D + 2, function (k) { return Math.abs(Math.sin(k * 0.7)) * 2.2; })) + '" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".95"/>';
    o += '<path d="' + line(shift(sArc, SAND_D + 7, function (k) { return Math.sin(k * 0.5) * 1.5; }).slice(3, -3)) + '" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="12 9" opacity=".7"/>';
    for (var i = 0; i < 6; i++) {
      var a = Math.PI * (0.12 + r() * 0.76);
      o += '<ellipse cx="' + f(Math.cos(a) * 108) + '" cy="' + f(8 + Math.sin(a) * 37) + '" rx="3.4" ry="2.3" fill="#d9b373"/>';
    }
    // 崖腳落在沙灘上的影子
    o += '<path d="' + line(top.map(function (p) { return [p[0] + 8, p[1] + CLIFF_D + 3]; })) + 'Z" fill="#000" opacity=".13"/>';

    // 崖壁：上層泥土、下層岩石
    o += '<path d="' + band(cArc, 0, CLIFF_D) + '" fill="url(#chs-cliff)"/>';
    o += '<path d="' + band(cArc, CLIFF_D * 0.58, CLIFF_D, function (k) { return Math.sin(k * 0.9) * 1.6; }) + '" fill="url(#chs-rock)"/>';
    for (var c = 0; c < 7; c++) {
      var p = cArc[Math.floor((0.08 + r() * 0.84) * cn)], dy = CLIFF_D * (0.66 + r() * 0.2);
      o += '<path d="M' + f(p[0]) + ' ' + f(p[1] + dy - 3) + ' l' + f((r() - 0.5) * 4) + ' 5" fill="none" stroke="#56473a" stroke-width="1.6" stroke-linecap="round"/>';
    }
    for (var m = 0; m < 5; m++) {
      var q = cArc[Math.floor((0.1 + r() * 0.8) * cn)];
      o += '<ellipse cx="' + f(q[0]) + '" cy="' + f(q[1] + CLIFF_D * (0.28 + r() * 0.18)) + '" rx="' + f(3 + r() * 2) + '" ry="2.4" fill="#e6d3b0" stroke="#7a5a3a" stroke-width="1.4"/>';
    }
    // 崖腳比較暗（離光遠）
    o += '<path d="' + band(cArc, CLIFF_D * 0.78, CLIFF_D) + '" fill="#2b2b2b" opacity=".14"/>';
    // 草皮從崖邊垂下來
    o += '<path d="' + band(cArc, 0, 5, null, function (k) { return Math.max(0, Math.sin(k * 0.75)) * 4.5; }) + '" fill="#5d9d47"/>';
    o += '<path d="' + band(cArc, 0, CLIFF_D) + '" fill="none" ' + st(3) + '/>';

    // 台地頂面＋草叢
    o += '<path d="' + line(top) + 'Z" fill="url(#chs-grass)" ' + st(3) + '/>';
    // 台地後緣的亮邊（受光面）
    o += '<path d="' + line(backArc(top).map(function (p) { return [p[0] * 0.95, -24 + (p[1] + 24) * 0.86]; }).slice(2, -8)) + '" fill="none" stroke="#e8f7c4" stroke-width="3" stroke-linecap="round" opacity=".85"/>';
    for (var j = 0; j < 4; j++) {
      var tx = -66 + j * 44 + (r() - 0.5) * 14, ty = 0 + r() * 8;
      o += '<path d="M' + f(tx) + ' ' + f(ty) + ' l-4 -6 M' + f(tx) + ' ' + f(ty) + ' l0 -8 M' + f(tx) + ' ' + f(ty) + ' l4 -6" fill="none" stroke="#3f7f36" stroke-width="1.8" stroke-linecap="round"/>';
    }
    return o;
  }

  /* ───────────── 地標 ───────────── */
  var LANDMARK = {};

  // 食力島：市場攤位＋六個食物籃
  LANDMARK.market = function (color) {
    var o = '';
    // 柱子
    o += '<rect x="-60" y="-118" width="8" height="86" rx="2" fill="#c98a4b" ' + st(2.6) + '/>';
    o += '<rect x="52" y="-118" width="8" height="86" rx="2" fill="#c98a4b" ' + st(2.6) + '/>';
    // 招牌
    o += '<rect x="-40" y="-152" width="80" height="24" rx="6" fill="#fffdf7" ' + st(2.6) + '/>';
    o += '<text x="0" y="-135" text-anchor="middle" font-size="14" font-weight="900" fill="' + K + '">食力市場</text>';
    o += '<path d="M-24 -128 L-24 -124 M24 -128 L24 -124" ' + st(2.6) + '/>';
    // 條紋遮雨棚
    var w = 24, x0 = -72;
    for (var i = 0; i < 6; i++) {
      var x = x0 + i * w, fill = i % 2 ? '#fffdf7' : color;
      o += '<path d="M' + x + ' -124 H' + (x + w) + ' V-104 A12 9 0 0 1 ' + x + ' -104 Z" fill="' + fill + '" ' + st(2.4) + '/>';
    }
    // 櫃台
    o += '<rect x="-66" y="-58" width="132" height="34" rx="5" fill="#fff1d6" ' + st(2.6) + '/>';
    o += '<path d="M-66 -48 H66" stroke="#d9b98a" stroke-width="2"/>';
    // 六個食物籃
    GROUP.forEach(function (g, k) {
      var bx = -75 + k * 30, by = -4;
      o += food(g.icon, bx - 16, by - 50, 32);
      o += '<path d="M' + (bx - 13) + ' ' + (by - 20) + ' L' + (bx + 13) + ' ' + (by - 20) + ' L' + (bx + 10) + ' ' + by + ' L' + (bx - 10) + ' ' + by + ' Z" fill="#d9a066" ' + st(2.2) + '/>';
      o += '<path d="M' + (bx - 5) + ' ' + (by - 18) + ' L' + (bx - 4) + ' ' + (by - 2) + ' M' + (bx + 5) + ' ' + (by - 18) + ' L' + (bx + 4) + ' ' + (by - 2) + '" stroke="#a5713f" stroke-width="1.6" stroke-linecap="round"/>';
      o += '<rect x="' + (bx - 15) + '" y="' + (by - 25) + '" width="30" height="7" rx="3.5" fill="' + g.c + '" ' + st(2.2) + '/>';
    });
    return o;
  };

  // 心晴島：有陽光的小山丘
  LANDMARK.sunhill = function (color) {
    var o = '', rays = '';
    for (var i = 0; i < 10; i++) {
      var a = i / 10 * Math.PI * 2, x1 = 40 + Math.cos(a) * 33, y1 = -112 + Math.sin(a) * 33, x2 = 40 + Math.cos(a) * 43, y2 = -112 + Math.sin(a) * 43;
      rays += '<path d="M' + f(x1) + ' ' + f(y1) + ' L' + f(x2) + ' ' + f(y2) + '" stroke="#f2a900" stroke-width="4.5" stroke-linecap="round"/>';
    }
    o += rays + '<circle cx="40" cy="-112" r="25" fill="#ffd34d" ' + st(2.8) + '/>';
    o += '<path d="M28 -118 q5 -8 13 -9" fill="none" stroke="#fff3b0" stroke-width="3.2" stroke-linecap="round"/>';
    // 雲
    o += '<path d="M-86 -116 a12 12 0 0 1 20 -10 a15 15 0 0 1 27 4 a10 10 0 0 1 4 19 h-45 a10 10 0 0 1 -6 -13 z" fill="#fff" ' + st(2.4) + '/>';
    // 後山
    o += '<path d="M-100 -12 C-84 -60 -52 -94 -18 -94 C14 -94 30 -60 52 -40 C66 -28 82 -22 100 -12 Z" fill="#6fbb5f" ' + st(2.8) + '/>';
    // 前山
    o += '<path d="M-30 -10 C-12 -44 18 -62 46 -58 C70 -54 86 -34 98 -10 Z" fill="#9ed36a" ' + st(2.8) + '/>';
    // 小路
    o += '<path d="M30 -12 C38 -24 26 -32 36 -44 C42 -51 52 -54 58 -57" fill="none" stroke="#f3dca5" stroke-width="6" stroke-linecap="round"/>';
    // 小樹
    o += '<rect x="-36" y="-108" width="6" height="18" rx="2" fill="#a5784a" ' + st(2.2) + '/>';
    o += '<circle cx="-33" cy="-116" r="13" fill="#4f9a43" ' + st(2.4) + '/>';
    // 小花
    [[-70, -30, '#ff8fb1'], [-56, -44, '#fff'], [-8, -28, '#ff8fb1'], [70, -26, '#fff'], [-78, -18, '#ffd34d']].forEach(function (p) {
      o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.6" fill="' + p[2] + '" stroke="' + K + '" stroke-width="1.4"/>';
    });
    // 愛心
    o += '<path d="M-4 -70 c-4 -6 -12 -2 -9 4 l9 9 l9 -9 c3 -6 -5 -10 -9 -4 z" fill="' + color + '" ' + st(2) + '/>';
    return o;
  };

  // 安全島：燈塔＋斑馬線
  LANDMARK.lighthouse = function (color) {
    var o = '';
    // 光束
    o += '<path d="M2 -126 L-104 -150 L-104 -102 Z" fill="#fff6b8" opacity=".85"/>';
    o += '<path d="M2 -126 L104 -150 L104 -102 Z" fill="#fff6b8" opacity=".85"/>';
    // 塔身（白底＋紅色條紋）
    var top = -108, bot = -22;
    function xAt(y, side) { var t = (y - top) / (bot - top); return side * (14 + t * 10); }
    o += '<path d="M' + xAt(top, -1) + ' ' + top + ' L' + xAt(top, 1) + ' ' + top + ' L' + xAt(bot, 1) + ' ' + bot + ' L' + xAt(bot, -1) + ' ' + bot + ' Z" fill="#fffdf7"/>';
    [[-96, -82], [-68, -54], [-40, -26]].forEach(function (b) {
      var y1 = b[0], y2 = Math.min(b[1], bot);
      o += '<path d="M' + f(xAt(y1, -1)) + ' ' + y1 + ' L' + f(xAt(y1, 1)) + ' ' + y1 + ' L' + f(xAt(y2, 1)) + ' ' + y2 + ' L' + f(xAt(y2, -1)) + ' ' + y2 + ' Z" fill="' + color + '"/>';
    });
    o += '<path d="M' + xAt(top, -1) + ' ' + top + ' L' + xAt(top, 1) + ' ' + top + ' L' + xAt(bot, 1) + ' ' + bot + ' L' + xAt(bot, -1) + ' ' + bot + ' Z" fill="none" ' + st(2.8) + '/>';
    o += '<path d="M-6 -22 v-12 a6 6 0 0 1 12 0 v12" fill="#7a5a3a" ' + st(2.2) + '/>';
    // 燈室
    o += '<rect x="-21" y="-114" width="42" height="8" rx="2" fill="' + K + '"/>';
    o += '<rect x="-12" y="-134" width="24" height="20" rx="2" fill="#ffe27a" ' + st(2.6) + '/>';
    o += '<path d="M-4 -134 V-114 M4 -134 V-114" stroke="' + K + '" stroke-width="1.6"/>';
    o += '<path d="M-16 -134 L0 -150 L16 -134 Z" fill="' + color + '" ' + st(2.6) + '/>';
    o += '<circle cx="0" cy="-152" r="3" fill="' + K + '"/>';
    // 馬路＋斑馬線
    o += '<path d="M-98 4 Q0 -10 98 4 L94 24 Q0 10 -94 24 Z" fill="#69727d" ' + st(2.6) + '/>';
    for (var i = 0; i < 6; i++) {
      var x = -6 + i * 11;
      o += '<path d="M' + x + ' -1 l7 0 l-2 20 l-7 0 z" fill="#fff"/>';
    }
    o += '<path d="M-90 14 Q-60 6 -30 9 M74 9 Q82 10 90 14" fill="none" stroke="#ffd34d" stroke-width="2.2" stroke-dasharray="6 6"/>';
    // 行人號誌
    o += '<rect x="-62" y="-60" width="4" height="56" fill="#9aa3ad" ' + st(2) + '/>';
    o += '<rect x="-72" y="-78" width="24" height="24" rx="4" fill="#1683c4" ' + st(2.4) + '/>';
    o += '<circle cx="-60" cy="-72" r="2.6" fill="#fff"/><path d="M-60 -69 l0 7 l-4 6 M-60 -62 l4 6 M-64 -67 l8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>';
    return o;
  };

  // 青春島：一棵正在長高的樹
  LANDMARK.tree = function (color) {
    var o = '';
    // 未來的樹（虛線）
    o += '<path d="' + blob(-6, -112, 50, 40, 21, 0.06, 9) + '" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-dasharray="7 7" opacity=".55"/>';
    // 樹幹
    o += '<path d="M-14 -12 C-10 -30 -10 -48 -12 -62 L0 -62 C-2 -48 -2 -30 4 -12 Z" fill="#a5784a" ' + st(2.6) + '/>';
    o += '<path d="M-8 -50 C-18 -58 -24 -60 -30 -66" fill="none" ' + st(2.6) + '/>';
    // 樹冠
    o += '<path d="M-52 -76 a22 22 0 0 1 16 -30 a26 26 0 0 1 44 -6 a22 22 0 0 1 30 26 a18 18 0 0 1 -12 30 h-64 a17 17 0 0 1 -14 -20 z" fill="#5fae55" ' + st(2.8) + '/>';
    o += '<path d="M-30 -100 a14 14 0 0 1 22 -6" fill="none" stroke="#8fd27a" stroke-width="4" stroke-linecap="round"/>';
    // 花
    [[-36, -84], [-6, -98], [18, -80], [28, -100], [-20, -66]].forEach(function (p) {
      o += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.2" fill="#ffc2dc" stroke="' + K + '" stroke-width="1.4"/>';
    });
    // 小芽（剛開始長）
    o += '<path d="M-62 -10 C-62 -18 -61 -24 -60 -28" fill="none" stroke="#3f7f36" stroke-width="2.6" stroke-linecap="round"/>';
    o += '<path d="M-60 -26 C-70 -32 -74 -24 -72 -20 C-66 -20 -62 -22 -60 -26 Z" fill="#7cc36b" ' + st(2) + '/>';
    o += '<path d="M-60 -28 C-52 -38 -44 -30 -46 -24 C-52 -24 -56 -25 -60 -28 Z" fill="#9ed36a" ' + st(2) + '/>';
    // 身高尺＋向上箭頭
    o += '<rect x="56" y="-120" width="14" height="108" rx="3" fill="#fffdf7" ' + st(2.4) + '/>';
    for (var y = -110; y <= -20; y += 10) o += '<path d="M56 ' + y + ' h' + (y % 30 === -20 ? 8 : 5) + '" stroke="' + K + '" stroke-width="1.6"/>';
    o += '<path d="M86 -30 V-122 M76 -110 L86 -124 L96 -110" fill="none" stroke="' + color + '" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>';
    return o;
  };

  // 成長島：跑道＋身高尺
  LANDMARK.track = function (color) {
    var o = '';
    o += '<ellipse cx="-14" cy="-40" rx="74" ry="30" fill="#e07a5f" ' + st(2.8) + '/>';
    o += '<ellipse cx="-14" cy="-40" rx="62" ry="23" fill="none" stroke="#fff" stroke-width="1.8"/>';
    o += '<ellipse cx="-14" cy="-40" rx="50" ry="16" fill="#7cc36b" ' + st(2.4) + '/>';
    o += '<path d="M-14 -56 V-24" stroke="#fff" stroke-width="1.6" opacity=".8"/><ellipse cx="-14" cy="-40" rx="9" ry="4" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>';
    o += '<path d="M-20 -63 l0 -7 M-12 -63 l0 -7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
    // 終點旗
    o += '<path d="M-84 -42 V-104" ' + st(2.6) + '/>';
    o += '<path d="M-84 -104 h26 v18 h-26 z" fill="#fff" ' + st(2.2) + '/>';
    o += '<path d="M-84 -104 h6.5 v6 h-6.5z M-71 -104 h6.5 v6 h-6.5z M-77.5 -98 h6.5 v6 h-6.5z M-64.5 -98 h6.5 v6 h-6.5z M-84 -92 h6.5 v6 h-6.5z M-71 -92 h6.5 v6 h-6.5z" fill="' + K + '"/>';
    // 身高尺
    o += '<rect x="58" y="-142" width="22" height="134" rx="3" fill="#fffdf7" ' + st(2.6) + '/>';
    for (var y = -134; y <= -16; y += 9) o += '<path d="M58 ' + y + ' h' + ((y + 134) % 27 === 0 ? 11 : 6) + '" stroke="' + K + '" stroke-width="1.8"/>';
    o += '<path d="M84 -96 l12 -7 v14 z" fill="' + color + '" ' + st(2.2) + '/>';
    o += '<path d="M54 -142 h30" ' + st(3) + '/>';
    return o;
  };

  // 環境島：綠色社區
  LANDMARK.village = function (color) {
    var o = '';
    function house(x, y, w, h, roof, wall) {
      var s = '';
      s += '<rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" fill="' + wall + '" ' + st(2.6) + '/>';
      s += '<path d="M' + (x - w / 2 - 7) + ' ' + (y - h) + ' L' + x + ' ' + (y - h - w * 0.55) + ' L' + (x + w / 2 + 7) + ' ' + (y - h) + ' Z" fill="' + roof + '" ' + st(2.6) + '/>';
      s += '<rect x="' + (x - 6) + '" y="' + (y - 18) + '" width="12" height="18" rx="2" fill="#a5784a" ' + st(2.2) + '/>';
      s += '<rect x="' + (x + w / 2 - 15) + '" y="' + (y - h + 8) + '" width="10" height="10" rx="1.5" fill="#bfe6f5" ' + st(2) + '/>';
      return s;
    }
    // 風車
    o += '<path d="M-90 -12 L-87 -104 L-83 -104 L-80 -12 Z" fill="#fffdf7" ' + st(2.4) + '/>';
    [0, 120, 240].forEach(function (a) {
      o += '<path d="M-85 -106 C-80 -114 -79 -134 -85 -142 C-90 -132 -90 -114 -85 -106 Z" fill="#fffdf7" ' + st(2.2) + ' transform="rotate(' + a + ' -85 -106)"/>';
    });
    o += '<circle cx="-85" cy="-106" r="4.5" fill="' + color + '" ' + st(2) + '/>';
    // 房子（後排中間有太陽能板）
    o += house(4, -40, 50, 40, '#5fae55', '#fff1d6');
    o += '<path d="M-14 -96 L10 -106 L30 -92 L6 -82 Z" fill="#2f5f9e" ' + st(2.2) + '/>';
    o += '<path d="M-6 -99 L18 -88 M2 -102 L24 -91 M-2 -88 L18 -98" stroke="#9cc3f0" stroke-width="1.4"/>';
    o += house(-42, -10, 42, 34, '#f59e0b', '#fffdf7');
    o += house(48, -8, 44, 36, '#1683c4', '#fffdf7');
    // 樹
    [[-70, -14, 13], [84, -40, 12], [-16, -64, 11]].forEach(function (t) {
      o += '<rect x="' + (t[0] - 2.5) + '" y="' + (t[1] - 12) + '" width="5" height="12" fill="#a5784a" ' + st(1.8) + '/>';
      o += '<circle cx="' + t[0] + '" cy="' + (t[1] - 12 - t[2] * 0.7) + '" r="' + t[2] + '" fill="#4f9a43" ' + st(2.4) + '/>';
    });
    // 回收桶
    o += '<rect x="76" y="-24" width="20" height="24" rx="3" fill="' + color + '" ' + st(2.4) + '/>';
    o += '<rect x="73" y="-29" width="26" height="6" rx="2" fill="' + color + '" ' + st(2.2) + '/>';
    o += '<path d="M81 -8 l5 -9 l5 9 z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>';
    return o;
  };

  // 成癮物質島：叉路口的路標（菸、酒、檳榔，每一個都是選擇）
  LANDMARK.signpost = function (color) {
    var o = '';
    // 小路
    o += '<path d="M-100 6 Q-40 -8 0 -12 Q46 -8 96 6 L92 20 Q40 6 0 4 Q-44 6 -96 20 Z" fill="#e8d3a8" ' + st(2.4) + '/>';
    // 草叢和石頭
    [[-62, -14, 13], [-40, -8, 9]].forEach(function (b) { o += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="#4f9a43" ' + st(2.4) + '/>'; });
    o += '<path d="M22 -6 q6 -12 18 -8 q8 4 6 10 z" fill="#b9ad9c" ' + st(2.2) + '/>';
    // 柱子
    o += '<rect x="-5" y="-134" width="10" height="126" rx="2" fill="#a5784a" ' + st(2.6) + '/>';
    o += '<circle cx="0" cy="-136" r="5.5" fill="' + color + '" ' + st(2.2) + '/>';
    // 三塊箭頭牌子
    function board(y, dir, w, fill, ink, label) {
      var x0 = dir > 0 ? -8 : 8, x1 = x0 + dir * w, tip = x1 + dir * 12;
      var s = '<path d="M' + x0 + ' ' + y + ' H' + x1 + ' L' + tip + ' ' + (y + 10) + ' L' + x1 + ' ' + (y + 20) + ' H' + x0 + ' Z" fill="' + fill + '" ' + st(2.6) + '/>';
      return s + '<text x="' + (x0 + dir * (w / 2 + 4)) + '" y="' + (y + 15) + '" text-anchor="middle" font-size="14" font-weight="900" fill="' + ink + '">' + label + '</text>';
    }
    o += board(-124, 1, 50, color, '#fff', '菸');
    o += board(-96, -1, 50, '#fffdf7', K, '酒');
    o += board(-68, 1, 54, '#ffd34d', K, '檳榔');
    return o;
  };

  // 預設：椰子樹
  LANDMARK.palm = function () {
    var o = '<path d="M-4 -10 C0 -50 6 -80 14 -104" fill="none" stroke="#a5784a" stroke-width="10" stroke-linecap="round"/>' +
      '<path d="M-4 -10 C0 -50 6 -80 14 -104" fill="none" ' + st(2.4) + ' stroke-dasharray="1 9"/>';
    [-150, -110, -60, -20, 20].forEach(function (a) {
      o += '<path d="M14 -104 q22 -10 44 6 q-24 -2 -44 -6 z" fill="#5fae55" ' + st(2.2) + ' transform="rotate(' + a + ' 14 -104)"/>';
    });
    return o;
  };

  // 建設中：施工牌＋三角錐（畫在淡色層外面，維持鮮豔）
  function construction() {
    var o = '<g transform="translate(70 4)">';
    o += '<path d="M-20 18 L-14 -14 M20 18 L14 -14" ' + st(2.6) + '/>';
    o += '<rect x="-24" y="-24" width="48" height="16" rx="3" fill="url(#chs-stripes)" ' + st(2.4) + '/>';
    o += '<rect x="-22" y="-45" width="44" height="19" rx="3" fill="#fffdf7" ' + st(2.2) + '/>';
    o += '<text x="0" y="-31.5" text-anchor="middle" font-size="11.5" font-weight="900" fill="' + K + '">施工中</text>';
    o += '</g>';
    o += '<g transform="translate(36 20)"><path d="M-9 4 L-3 -18 L3 -18 L9 4 Z" fill="#f97316" ' + st(2.2) + '/>' +
      '<path d="M-6.5 -6 L6.5 -6" stroke="#fff" stroke-width="3.2"/><rect x="-12" y="3" width="24" height="5" rx="2" fill="#f97316" ' + st(2.2) + '/></g>';
    return o;
  }

  function landmarkOf(island) {
    var fn = LANDMARK[island.landmark] || LANDMARK.palm;
    return fn(island.color || '#f59e0b');
  }

  // 共用的 defs：每頁只放一次（site.js 會插入），避免重複的 id
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<pattern id="chs-stripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
    '<rect width="10" height="10" fill="#ffd34d"/><rect width="5" height="10" fill="' + K + '"/></pattern>' +
    '<filter id="chs-fade" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">' +
    '<feColorMatrix type="saturate" values="0.3"/>' +
    '<feComponentTransfer><feFuncR type="linear" slope=".72" intercept=".28"/><feFuncG type="linear" slope=".72" intercept=".28"/><feFuncB type="linear" slope=".72" intercept=".28"/></feComponentTransfer>' +
    '</filter>' +
    '<linearGradient id="chs-cliff" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2ad72"/><stop offset=".5" stop-color="#c78b53"/><stop offset="1" stop-color="#8e5b35"/></linearGradient>' +
    '<linearGradient id="chs-rock" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bba993"/><stop offset=".5" stop-color="#9b8771"/><stop offset="1" stop-color="#6b5a49"/></linearGradient>' +
    '<linearGradient id="chs-sandwall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ecce91"/><stop offset="1" stop-color="#b88b4c"/></linearGradient>' +
    '<radialGradient id="chs-grass" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#c2e88d"/><stop offset=".65" stop-color="#9ed36a"/><stop offset="1" stop-color="#84bf57"/></radialGradient>' +
    '<filter id="chs-ink"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/>' +
    '<feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>' +
    '</defs></svg>';

  // 島的插圖（底座＋地標；建設中的島變淡並加施工牌）
  function islandArt(island) {
    var body = base(island.id) + '<g transform="translate(0 ' + LIFT + ')">' + landmarkOf(island) + '</g>';
    if (island.status !== 'open') return '<g filter="url(#chs-fade)">' + body + '</g>' + '<g transform="translate(0 ' + LIFT + ')">' + construction() + '</g>';
    return body;
  }

  /* ───────────── 海 ───────────── */
  // 地圖版面：landscape（平板、電腦）與 portrait（手機）。依島的順序放進 slots。
  var LAYOUTS = {
    landscape: {
      w: 1200, h: 720,
      // x, y：沙灘中心；w：島的寬度（地圖單位）
      // 2026-11-30：7 座島（上排 4 座、下排 3 座）。上排：食力、心晴、安全、成癮物質
      slots: [
        { x: 160, y: 250, w: 250 },
        { x: 455, y: 214, w: 236 },
        { x: 750, y: 252, w: 236 },
        { x: 1045, y: 216, w: 236 },
        { x: 300, y: 574, w: 246 },
        { x: 650, y: 588, w: 246 },
        { x: 1000, y: 572, w: 246 }
      ],
      boat: { x: 592, y: 398, s: 0.95 },
      compass: { x: 92, y: 646, s: 0.9 },
      gulls: [[600, 52], [626, 72], [880, 96]]
    },
    portrait: {
      w: 600, h: 1480,
      slots: [
        { x: 178, y: 214, w: 300 },
        { x: 428, y: 392, w: 278 },
        { x: 172, y: 570, w: 278 },
        { x: 428, y: 748, w: 278 },
        { x: 172, y: 926, w: 278 },
        { x: 428, y: 1104, w: 278 },
        { x: 172, y: 1282, w: 278 }
      ],
      boat: { x: 470, y: 130, s: 0.9 },
      compass: { x: 530, y: 580, s: 0.75 },
      gulls: [[300, 70], [330, 94]]
    }
  };

  function boat(x, y, s) {
    var stripes = GROUP.map(function (g, i) { return '<rect x="' + (6 + i * 4) + '" y="-66" width="4" height="14" fill="' + g.c + '"/>'; }).join('');
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<path d="M-56 8 q56 14 112 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M2 -6 V-68" ' + st(2.6) + '/>' +
      stripes + '<rect x="6" y="-66" width="24" height="14" fill="none" ' + st(2) + '/>' +
      '<path d="M-2 -60 L-2 -10 L-40 -10 Z" fill="#fffdf7" ' + st(2.6) + '/>' +
      '<path d="M6 -48 L6 -10 L32 -10 Z" fill="#ffe7b0" ' + st(2.6) + '/>' +
      '<path d="M-48 -6 L48 -6 L36 10 L-36 10 Z" fill="#f2683c" ' + st(2.8) + '/>' +
      '<path d="M-42 0 H42" stroke="#fffdf7" stroke-width="2.4"/>' +
      '</g>';
  }
  function compass(x, y, s) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" opacity=".9">' +
      '<circle r="38" fill="#fffdf7" fill-opacity=".55" ' + st(2.4) + '/>' +
      '<path d="M0 -30 L7 -7 L30 0 L7 7 L0 30 L-7 7 L-30 0 L-7 -7 Z" fill="#fffdf7" ' + st(2.2) + '/>' +
      '<path d="M0 -30 L7 -7 L0 0 Z M30 0 L7 7 L0 0 Z M0 30 L-7 7 L0 0 Z M-30 0 L-7 -7 L0 0 Z" fill="' + K + '"/>' +
      '<text x="0" y="-44" text-anchor="middle" font-size="15" font-weight="900" fill="' + K + '">N</text>' +
      '</g>';
  }
  function gull(x, y) {
    return '<path d="M' + (x - 12) + ' ' + y + ' q6 -8 12 0 q6 -8 12 0" fill="none" ' + st(2.4) + '/>';
  }
  function sea(name) {
    var L = LAYOUTS[name], o = '';
    o += '<defs><linearGradient id="chs-sea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#aee4ef"/><stop offset="1" stop-color="#74c8dd"/></linearGradient></defs>';
    o += '<rect width="' + L.w + '" height="' + L.h + '" fill="url(#chs-sea)"/>';
    // 小浪花：避開島的位置
    var r = rng(name === 'landscape' ? 42 : 77), n = 0, tries = 0;
    var avoid = L.slots.map(function (s) { return { x: s.x, y: s.y - s.w * 0.22, rx: s.w * 0.62, ry: s.w * 0.68 }; });
    avoid.push({ x: L.boat.x, y: L.boat.y - 20, rx: 80, ry: 60 });
    avoid.push({ x: L.compass.x, y: L.compass.y, rx: 60, ry: 60 });
    while (n < (name === 'landscape' ? 34 : 26) && tries < 800) {
      tries++;
      var x = 30 + r() * (L.w - 60), y = 30 + r() * (L.h - 60), hit = false;
      for (var i = 0; i < avoid.length; i++) {
        var a = avoid[i], dx = (x - a.x) / a.rx, dy = (y - a.y) / a.ry;
        if (dx * dx + dy * dy < 1) { hit = true; break; }
      }
      if (hit) continue;
      n++;
      // 越上面（越遠）的浪越小、越扁，海面看起來往後延伸
      var k = 0.55 + 0.75 * (y / L.h), q = f(7 * k), h = f(6 * k * k);
      o += '<path d="M' + f(x) + ' ' + f(y) + ' q' + q + ' -' + h + ' ' + f(14 * k) + ' 0 q' + q + ' ' + h + ' ' + f(14 * k) + ' 0" fill="none" stroke="#fff" stroke-width="' + f(1.6 + k) + '" stroke-linecap="round" opacity="' + (0.45 + r() * 0.4).toFixed(2) + '"/>';
    }
    L.gulls.forEach(function (g) { o += gull(g[0], g[1]); });
    o += compass(L.compass.x, L.compass.y, L.compass.s);
    o += boat(L.boat.x, L.boat.y, L.boat.s);
    return o;
  }

  /* ───────────── 活動卡片的小插圖 ───────────── */
  function activityArt(kind, color) {
    var c = color || '#f59e0b', o = '';
    if (kind === 'foodgroups') {
      o += '<ellipse cx="50" cy="84" rx="40" ry="8" fill="#e8eef5" ' + st(2.4) + '/>';
      o += food('apple', 4, 30, 50) + food('fish', 44, 26, 52) + food('rice', 22, 6, 50);
    } else if (kind === 'choices') {
      o += '<rect x="44" y="16" width="8" height="78" rx="3" fill="#a5784a" ' + st(2.4) + '/>';
      o += '<path d="M48 22 H84 L92 31 L84 40 H48 Z" fill="#ef4444" ' + st(2.6) + '/>';
      o += '<path d="M48 46 H14 L6 55 L14 64 H48 Z" fill="#8b5cf6" ' + st(2.6) + '/>';
      o += '<path d="M48 68 H80 L88 77 L80 86 H48 Z" fill="#0ea5e9" ' + st(2.6) + '/>';
    } else if (kind === 'detective') {
      o += '<rect x="10" y="22" width="56" height="68" rx="6" fill="#fff7ed" ' + st(2.6) + '/>';
      o += '<path d="M20 38 H56 M20 50 H50 M20 62 H44" stroke="#fdba74" stroke-width="3" stroke-linecap="round"/>';
      o += '<path d="M70 72 L88 90" stroke="' + K + '" stroke-width="9" stroke-linecap="round"/>';
      o += '<circle cx="60" cy="58" r="20" fill="#d9f2fb" fill-opacity=".85" ' + st(3) + '/>';
      o += '<path d="M50 52 q5 -8 13 -8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>';
    } else if (kind === 'rpg') {
      o += '<rect x="8" y="14" width="84" height="74" rx="8" fill="#bbf7d0" ' + st(2.6) + '/>';
      o += '<path d="M8 50 H92 M50 14 V88" stroke="#fde68a" stroke-width="10"/>';
      o += '<rect x="16" y="22" width="24" height="20" rx="3" fill="#fca5a5" ' + st(2.2) + '/><rect x="60" y="58" width="24" height="22" rx="3" fill="#a5b4fc" ' + st(2.2) + '/>';
      o += '<path d="M50 54 c-10 -14 -10 -26 0 -26 c10 0 10 12 0 26 z" fill="' + c + '" ' + st(2.4) + '/><circle cx="50" cy="38" r="4" fill="#fff"/>';
    } else {
      // 規劃中：虛線框＋小燈泡
      o += '<rect x="10" y="10" width="80" height="80" rx="16" fill="none" stroke="' + K + '" stroke-width="2.4" stroke-dasharray="7 7" opacity=".45"/>';
      o += '<path d="M50 24 a18 18 0 0 1 11 32 v8 h-22 v-8 a18 18 0 0 1 11 -32 z" fill="#fff6c2" ' + st(2.4) + '/>';
      o += '<path d="M41 70 h18 M43 76 h14" ' + st(2.4) + '/>';
    }
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + o + '</svg>';
  }

  /* ───────────── 護照章 ───────────── */
  function stamp(island, label) {
    var c = island.color || '#dc3b3b';
    return '<svg viewBox="0 0 120 120" aria-hidden="true" class="stamp-svg">' +
      '<g filter="url(#chs-ink)" transform="rotate(-10 60 60)">' +
      '<circle cx="60" cy="60" r="52" fill="none" stroke="' + c + '" stroke-width="5"/>' +
      '<circle cx="60" cy="60" r="44" fill="none" stroke="' + c + '" stroke-width="2"/>' +
      '<text x="60" y="58" text-anchor="middle" font-size="25" font-weight="900" fill="' + c + '">' + esc(island.name.zh) + '</text>' +
      '<path d="M40 70 L54 82 L80 64" fill="none" stroke="' + c + '" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<text x="60" y="93" text-anchor="middle" font-size="8.5" font-weight="800" fill="' + c + '">' + esc(label || 'DONE') + '</text>' +
      '</g></svg>';
  }

  /* ───────────── 介面小圖示（24×24，一致的線條） ───────────── */
  var ICON = {
    back: '<path d="M15 5 L8 12 L15 19"/>',
    go: '<path d="M5 12 H19 M13 6 L19 12 L13 18"/>',
    play: '<path d="M8 5 L19 12 L8 19 Z" fill="currentColor"/>',
    passport: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="11" r="3.5"/><path d="M9 17 H15"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5 V12 L15 14"/>',
    book: '<path d="M4 5.5 C7 4 10 4.5 12 6 C14 4.5 17 4 20 5.5 V19 C17 17.5 14 18 12 19.5 C10 18 7 17.5 4 19 Z"/><path d="M12 6 V19.5"/>',
    code: '<path d="M4 7 H20 M4 12 H14 M4 17 H17"/>',
    paper: '<path d="M7 9 V3.5 H17 V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14 H17 V20.5 H7 Z"/>',
    download: '<path d="M12 4 V15 M7 10.5 L12 15.5 L17 10.5 M5 19.5 H19"/>',
    teacher: '<path d="M2.5 9 L12 4.5 L21.5 9 L12 13.5 Z"/><path d="M6.5 11 V16 C9 18.5 15 18.5 17.5 16 V11"/>',
    stamp: '<path d="M9 3.5 H15 V8 C15 10 17 10.5 17 13 H7 C7 10.5 9 10 9 8 Z"/><path d="M4.5 13 H19.5 V17 H4.5 Z M6 20.5 H18"/>',
    reset: '<path d="M4.5 12 A7.5 7.5 0 1 0 7 6.4"/><path d="M4 3.5 V8 H8.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5 V7.5 A4 4 0 0 1 16 7.5 V10.5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5 V5 M12 19 V21.5 M2.5 12 H5 M19 12 H21.5 M5.3 5.3 L7 7 M17 17 L18.7 18.7 M5.3 18.7 L7 17 M17 7 L18.7 5.3"/>',
    island: '<path d="M3 18 C6 15.5 18 15.5 21 18"/><path d="M12 16 C12 12 11 9 9 6.5"/><path d="M9 6.5 C7 5 4.5 5.5 3.5 7.5 M9 6.5 C10 4.5 13 4 15 5.5 M9 6.5 C11.5 6.5 13.5 8 14 10"/>'
  };
  function icon(name, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + (ICON[name] || '') + '</svg>';
  }

  // 網站標誌：小隊的船
  function mark() {
    return '<svg viewBox="-60 -80 120 100" aria-hidden="true">' + boat(0, 0, 1).replace(/<path d="M-56 8[^>]*>/, '') + '</svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  window.HealthArt = {
    VIEW: VIEW, LAYOUTS: LAYOUTS, GROUP: GROUP,
    islandArt: islandArt, water: water, sea: sea,
    activityArt: activityArt, stamp: stamp, DEFS: DEFS,
    icon: icon, mark: mark, esc: esc
  };
})();
