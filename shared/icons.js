// 六大類食物插圖（自繪 SVG，viewBox 0 0 100 100）
// 遊戲與簡報共用。每個值是 <svg> 內部內容。
const S = 'stroke="#2b2b2b" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const s = 'stroke="#2b2b2b" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';

function dots(points, r, fill) {
  return points.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
}
function pile(cx, cy, n, rx, ry, fill, seed = 1, spread = 22) {
  // 一堆小顆粒（豆子、豌豆）
  let out = '';
  let a = seed;
  const rnd = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
  const rows = [[0, 5], [1, 4], [2, 3], [3, 2]];
  for (const [row, cnt] of rows) {
    for (let i = 0; i < cnt; i++) {
      const x = cx - (cnt - 1) * rx * 1.05 + i * rx * 2.1 + (rnd() - 0.5) * 3;
      const y = cy + spread / 2 - row * ry * 1.7 + (rnd() - 0.5) * 2;
      const rot = Math.round((rnd() - 0.5) * 70);
      out += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${fill}" ${s} transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"/>`;
    }
  }
  return out;
}
function mound(cx, base, rx, ry, fill, hi) {
  // 堆成小山的豆子
  let o = ''; let a = 5;
  const rnd = () => { a = (a * 9301 + 49297) % 233280; return a / 233280; };
  const rows = [[0, 7], [1, 6], [2, 5], [3, 4], [4, 3], [5, 2]];
  for (const [r, c] of rows) {
    for (let i = 0; i < c; i++) {
      const x = cx - (c - 1) * rx * 1.05 + i * rx * 2.1 + (rnd() - 0.5) * 2;
      const y = base - r * ry * 2.1 + (rnd() - 0.5) * 1.5;
      const rot = Math.round((rnd() - 0.5) * 80);
      o += `<g transform="rotate(${rot} ${x.toFixed(1)} ${y.toFixed(1)})"><ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="#2b2b2b" stroke-width="1.5"/><ellipse cx="${(x - rx * 0.3).toFixed(1)}" cy="${y.toFixed(1)}" rx="${(rx * 0.35).toFixed(1)}" ry="0.9" fill="${hi}"/></g>`;
    }
  }
  return o;
}
const plate = (cy = 82, rx = 40) => `<ellipse cx="50" cy="${cy}" rx="${rx}" ry="8" fill="#e8eef5" ${S}/>`;

const ICONS = {
  // ── 第一回合 30 張 ──
  corn: `
    <path d="M50 12 C66 18 70 48 62 80 C58 90 42 90 38 80 C30 48 34 18 50 12Z" fill="#ffd34d" ${S}/>
    ${[22,32,42,52,62,72].map(y=>`<path d="M37 ${y} Q50 ${y+3} 63 ${y}" fill="none" stroke="#d9a400" stroke-width="1.8"/>`).join('')}
    ${[44,50,56].map(x=>`<path d="M${x} 16 L${x} 84" fill="none" stroke="#d9a400" stroke-width="1.6"/>`).join('')}
    <path d="M40 92 C24 76 22 52 30 34 C36 54 42 70 50 92Z" fill="#7cc36b" ${S}/>
    <path d="M60 92 C76 76 78 52 70 34 C64 54 58 70 50 92Z" fill="#5fae55" ${S}/>`,
  babycorn: `
    ${[[30,-8],[50,0],[70,8]].map(([x,r])=>`<g transform="rotate(${r} ${x} 55)">
      <path d="M${x} 18 C${x+8} 24 ${x+9} 60 ${x+6} 86 Q${x} 92 ${x-6} 86 C${x-9} 60 ${x-8} 24 ${x} 18Z" fill="#f6e48b" ${S}/>
      ${[30,40,50,60,70,80].map(y=>`<circle cx="${x-3}" cy="${y}" r="1.7" fill="#c9ad3a"/><circle cx="${x+3}" cy="${y+4}" r="1.7" fill="#c9ad3a"/>`).join('')}
    </g>`).join('')}`,
  taro: `
    <path d="M30 20 C46 10 64 18 70 34 C78 54 70 80 50 86 C32 90 18 74 20 52 C21 38 22 26 30 20Z" fill="#9b7653" ${S}/>
    ${[34,46,58,70].map(y=>`<path d="M${22+(y-34)/6} ${y} Q45 ${y+5} ${70-(y-34)/5} ${y-2}" fill="none" stroke="#6b4f34" stroke-width="2"/>`).join('')}
    <path d="M28 18 Q30 8 38 10" fill="none" ${S}/>
    <ellipse cx="74" cy="72" rx="18" ry="14" fill="#f4eef4" ${S}/>
    ${dots([[68,68],[74,74],[80,69],[72,79],[79,77],[66,75]],1.6,'#9c7bb0')}`,
  rice: `
    <path d="M24 46 Q50 22 76 46Z" fill="#ffffff" ${S}/>
    ${dots([[40,38],[50,33],[60,38],[45,42],[55,42],[35,44],[65,44]],2,'#e4e4e4')}
    <path d="M16 46 L84 46 Q82 76 50 80 Q18 76 16 46Z" fill="#3f6fb5" ${S}/>
    <path d="M24 56 Q50 64 76 56" fill="none" stroke="#a9c5ef" stroke-width="2.4"/>
    <ellipse cx="50" cy="82" rx="16" ry="4" fill="#2f5591" ${S}/>`,
  wheat: `
    <path d="M50 92 L50 24" fill="none" ${S}/>
    ${[30,40,50,60].map(y=>`<ellipse cx="42" cy="${y}" rx="6" ry="9" fill="#e7b75a" ${s} transform="rotate(-30 42 ${y})"/><ellipse cx="58" cy="${y}" rx="6" ry="9" fill="#e7b75a" ${s} transform="rotate(30 58 ${y})"/>`).join('')}
    <ellipse cx="50" cy="20" rx="5" ry="9" fill="#e7b75a" ${s}/>
    <path d="M50 70 Q36 74 30 86" fill="none" stroke="#8aa04a" stroke-width="3"/>
    <path d="M50 76 Q64 78 70 88" fill="none" stroke="#8aa04a" stroke-width="3"/>`,
  potato: `
    <path d="M22 44 C24 26 46 20 62 24 C80 28 86 44 80 60 C74 78 50 82 34 76 C20 70 20 56 22 44Z" fill="#d9b276" ${S}/>
    ${dots([[38,38],[60,34],[70,56],[44,64],[54,50],[32,58]],2.2,'#9a7442')}
    <path d="M26 46 Q30 40 34 44" fill="none" stroke="#f1d9a8" stroke-width="2.4"/>`,
  carrot: `
    <path d="M36 32 C44 28 60 30 64 36 C62 56 52 80 46 92 C40 76 34 52 36 32Z" fill="#f28a2e" ${S}/>
    ${[46,58,70].map(y=>`<path d="M${40+(y-46)/8} ${y} L${48+(y-46)/12} ${y+1}" fill="none" stroke="#b85a12" stroke-width="2"/>`).join('')}
    <path d="M48 32 C40 16 30 14 26 16 C34 20 40 26 46 32" fill="#5fae55" ${S}/>
    <path d="M52 31 C54 14 62 8 68 8 C64 16 58 24 54 32" fill="#7cc36b" ${S}/>
    <path d="M56 33 C66 22 76 22 80 24 C72 28 64 32 58 35" fill="#5fae55" ${S}/>`,
  pumpkin: `
    <ellipse cx="50" cy="58" rx="36" ry="28" fill="#f28a2e" ${S}/>
    <path d="M50 30 C38 34 34 82 50 86 C66 82 62 34 50 30Z" fill="#f59a40" ${S}/>
    <path d="M30 36 C18 46 20 76 34 82" fill="none" stroke="#b85a12" stroke-width="2.2"/>
    <path d="M70 36 C82 46 80 76 66 82" fill="none" stroke="#b85a12" stroke-width="2.2"/>
    <path d="M47 31 C46 22 50 16 56 14 L58 18 C54 20 53 26 54 31Z" fill="#5d7a3a" ${S}/>`,
  bread: `
    <path d="M22 40 C14 20 40 12 50 22 C60 12 86 20 78 40 L76 84 L24 84Z" fill="#c98a43" ${S}/>
    <path d="M30 42 C26 30 42 26 50 33 C58 26 74 30 70 42 L68 78 L32 78Z" fill="#fbe7c3" stroke="none"/>
    ${dots([[42,50],[56,56],[46,66],[60,70],[38,62]],1.4,'#e3c48f')}`,
  noodles: `
    <path d="M64 6 L50 46" fill="none" stroke="#b5835a" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M74 10 L54 47" fill="none" stroke="#b5835a" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M24 46 Q34 36 40 46 Q46 36 52 46 Q58 36 64 46 Q70 36 76 46" fill="#ffe08a" ${S}/>
    <path d="M44 46 C42 30 52 24 50 12" fill="none" stroke="#e8c45a" stroke-width="3"/>
    <path d="M16 46 L84 46 Q82 76 50 80 Q18 76 16 46Z" fill="#d94b3d" ${S}/>
    <path d="M26 56 L74 56" fill="none" stroke="#ffd0c9" stroke-width="2.4" stroke-dasharray="5 4"/>
    <ellipse cx="50" cy="82" rx="16" ry="4" fill="#a8362b" ${S}/>`,
  bun: `
    ${plate(80,38)}
    <path d="M18 76 C16 46 34 32 50 32 C66 32 84 46 82 76Z" fill="#fbfaf5" ${S}/>
    <path d="M40 40 Q50 34 60 40" fill="none" stroke="#d9d6c8" stroke-width="2.2"/>
    <path d="M28 60 Q50 54 72 60" fill="none" stroke="#e7e4d6" stroke-width="2"/>`,
  milk: `
    <path d="M30 18 L70 18 L66 88 L34 88Z" fill="#dfe9f5" ${S}/>
    <path d="M32 34 L68 34 L66 86 L34 86Z" fill="#ffffff" stroke="none"/>
    <path d="M32 34 Q42 30 50 34 Q58 38 68 34" fill="none" ${s}/>
    <path d="M30 18 L70 18 L66 88 L34 88Z" fill="none" ${S}/>
    <path d="M38 44 L37 76" fill="none" stroke="#e9eef5" stroke-width="4"/>`,
  cheese: `
    <path d="M14 66 L58 30 L88 50 L88 76 L14 76Z" fill="#ffc93c" ${S}/>
    <path d="M14 66 L88 50" fill="none" ${S}/>
    <path d="M58 30 L88 50" fill="#ffe08a" ${S}/>
    ${[[34,68,5],[58,64,4],[74,70,3.5],[48,72,2.5]].map(([x,y,r])=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*0.75}" fill="#e3a514" ${s}/>`).join('')}
    <ellipse cx="66" cy="44" rx="3" ry="2" fill="#e3a514"/>`,
  yogurt: `
    <path d="M24 40 L76 40 L68 86 L32 86Z" fill="#ffffff" ${S}/>
    <path d="M26 52 L74 52 L72 62 L28 62Z" fill="#f7a8c4" stroke="none"/>
    <ellipse cx="50" cy="40" rx="27" ry="7" fill="#fbf3f6" ${S}/>
    <path d="M62 38 L82 10" fill="none" stroke="#9aa5b1" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="60" cy="40" rx="7" ry="4" fill="#9aa5b1" ${s}/>`,
  butter: `
    <ellipse cx="50" cy="74" rx="40" ry="12" fill="#e8eef5" ${S}/>
    <path d="M24 70 L24 50 L56 40 L78 48 L78 66 L46 76Z" fill="#ffe27a" ${S}/>
    <path d="M24 50 L46 58 L78 48" fill="none" ${S}/>
    <path d="M46 58 L46 76" fill="none" ${S}/>
    <path d="M30 52 L50 46" fill="none" stroke="#fff3b8" stroke-width="2.6"/>`,
  apple: `
    <path d="M50 32 C38 22 16 26 16 50 C16 72 34 90 50 84 C66 90 84 72 84 50 C84 26 62 22 50 32Z" fill="#e5383b" ${S}/>
    <path d="M50 32 C50 24 52 18 56 12" fill="none" ${S}/>
    <path d="M54 22 C62 12 74 14 78 16 C72 24 62 26 54 22Z" fill="#5fae55" ${S}/>
    <path d="M28 46 Q30 38 36 36" fill="none" stroke="#ff9a9c" stroke-width="3"/>`,
  watermelon: `
    <path d="M10 40 L90 40 A40 40 0 0 1 10 40Z" fill="#3f9b47" ${S}/>
    <path d="M16 40 L84 40 A34 34 0 0 1 16 40Z" fill="#eef7d9" stroke="none"/>
    <path d="M20 40 L80 40 A30 30 0 0 1 20 40Z" fill="#ff5a6e" stroke="none"/>
    <path d="M10 40 L90 40" fill="none" ${S}/>
    ${[[34,50],[50,54],[66,50],[42,60],[58,60],[50,66]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3" fill="#2b2b2b"/>`).join('')}`,
  pineapple: `
    <path d="M50 34 C40 20 34 14 30 10 C40 12 46 18 50 26 C54 18 60 12 70 10 C66 14 60 20 50 34Z" fill="#5fae55" ${S}/>
    <path d="M50 30 C46 18 48 8 50 4 C52 8 54 18 50 30Z" fill="#7cc36b" ${S}/>
    <ellipse cx="50" cy="62" rx="22" ry="28" fill="#f7b733" ${S}/>
    <path d="M32 46 L66 82 M30 60 L56 88 M40 36 L70 70 M68 46 L34 82 M70 60 L44 88 M60 36 L30 70" fill="none" stroke="#c98a12" stroke-width="1.8"/>`,
  tomato: `
    <path d="M50 28 C24 26 14 46 18 62 C22 80 40 88 50 88 C60 88 78 80 82 62 C86 46 76 26 50 28Z" fill="#e5383b" ${S}/>
    <path d="M50 30 L42 20 L48 28 L36 28 L48 33 L42 40 L52 34 L60 40 L56 32 L66 30 L54 28 L58 20Z" fill="#5fae55" ${S}/>
    <path d="M28 50 Q30 42 38 40" fill="none" stroke="#ff9a9c" stroke-width="3"/>`,
  mushroom: `
    <path d="M40 54 L36 86 Q50 90 64 86 L60 54Z" fill="#f3e6cf" ${S}/>
    <path d="M12 54 C12 30 30 16 50 16 C70 16 88 30 88 54 Q50 64 12 54Z" fill="#8a5a36" ${S}/>
    <path d="M24 34 L30 38 M44 24 L46 30 M64 26 L60 32 M74 40 L68 42" fill="none" stroke="#c99a72" stroke-width="2.6"/>`,
  nuts: `
    <path d="M18 70 C14 54 24 44 34 46 C44 48 46 62 40 72 C34 82 22 82 18 70Z" fill="#b5835a" ${S}/>
    <path d="M24 58 Q30 54 36 60" fill="none" stroke="#7c5537" stroke-width="2"/>
    <path d="M44 48 C42 34 56 26 66 32 C76 38 74 54 64 58 C54 62 46 58 44 48Z" fill="#c9965c" ${S}/>
    <path d="M52 36 C58 40 56 50 62 54 M60 34 C66 40 64 46 68 50" fill="none" stroke="#8a5f30" stroke-width="2"/>
    <path d="M56 74 C54 62 66 58 74 64 C84 70 82 84 70 86 C62 88 58 82 56 74Z" fill="#f0d29a" ${S}/>
    <path d="M62 72 Q70 70 76 78" fill="none" stroke="#c9a462" stroke-width="2"/>
    <path d="M40 80 C46 72 58 84 50 90 C44 94 36 88 40 80Z" fill="#e7c48a" ${S}/>`,
  lettuce: `
    <path d="M20 60 C10 40 26 22 40 28 C44 14 62 14 64 28 C80 22 92 42 80 60 C78 78 64 88 50 88 C36 88 22 78 20 60Z" fill="#9ed36a" ${S}/>
    <path d="M30 60 C28 46 38 38 46 44 C50 34 62 38 60 48 C70 46 74 58 68 66" fill="none" stroke="#5f9e35" stroke-width="2.4"/>
    <path d="M50 88 L50 52" fill="none" stroke="#e8f6c8" stroke-width="4"/>
    <path d="M50 66 L40 58 M50 74 L60 64" fill="none" stroke="#e8f6c8" stroke-width="2.4"/>`,
  asparagus: `
    ${[[32,-10],[42,-4],[52,2],[62,8],[72,14]].map(([x,r])=>`<g transform="rotate(${r} ${x} 88)">
      <path d="M${x-4} 88 L${x-4} 28 Q${x} 14 ${x+4} 28 L${x+4} 88Z" fill="#6fae4a" ${s}/>
      <path d="M${x-4} 34 L${x} 30 L${x+4} 34 M${x-4} 50 L${x} 46 M${x+4} 64 L${x} 60" fill="none" stroke="#3f7a2a" stroke-width="1.6"/>
    </g>`).join('')}
    <rect x="22" y="62" width="58" height="8" rx="3" fill="#d94b3d" ${s}/>`,
  pepper: `
    <path d="M30 34 C18 40 18 62 26 76 C32 88 42 90 50 84 C58 90 70 88 76 76 C84 62 82 40 70 34 C62 30 56 36 50 36 C44 36 38 30 30 34Z" fill="#e5383b" ${S}/>
    <path d="M50 38 C48 52 48 70 50 84" fill="none" stroke="#b02327" stroke-width="2"/>
    <path d="M44 34 C44 26 48 20 54 18 C56 22 54 28 56 34Z" fill="#5fae55" ${S}/>
    <path d="M28 48 Q30 40 36 40" fill="none" stroke="#ff9a9c" stroke-width="3"/>`,
  fish: `
    <path d="M14 50 C28 28 58 26 72 50 C58 74 28 72 14 50Z" fill="#7fb3d5" ${S}/>
    <path d="M70 50 L90 32 L86 50 L90 68Z" fill="#5d97bd" ${S}/>
    <circle cx="28" cy="46" r="3.4" fill="#2b2b2b"/>
    <path d="M40 38 Q46 50 40 62" fill="none" stroke="#3f6f94" stroke-width="2"/>
    ${[[52,44],[58,52],[50,56]].map(([x,y])=>`<path d="M${x} ${y} q3 -3 6 0" fill="none" stroke="#3f6f94" stroke-width="1.6"/>`).join('')}`,
  beef: `
    <path d="M20 44 C16 28 40 20 60 24 C80 28 90 44 82 60 C74 78 46 82 30 74 C18 68 22 56 20 44Z" fill="#c8414b" ${S}/>
    <path d="M24 46 C30 36 50 32 66 36" fill="none" stroke="#fbe3e3" stroke-width="3.4"/>
    <path d="M40 56 C50 52 62 56 70 52" fill="none" stroke="#fbe3e3" stroke-width="2.4"/>
    <ellipse cx="54" cy="64" rx="5" ry="3.6" fill="#fbe3e3" ${s}/>`,
  chicken: `
    <path d="M32 70 L20 82" fill="none" stroke="#2b2b2b" stroke-width="9" stroke-linecap="round"/>
    <path d="M32 70 L20 82" fill="none" stroke="#fbf3e6" stroke-width="4.5" stroke-linecap="round"/>
    <circle cx="14" cy="82" r="5.5" fill="#fbf3e6" ${S}/>
    <circle cx="20" cy="89" r="5.5" fill="#fbf3e6" ${S}/>
    <path d="M28 72 C22 50 40 22 64 20 C84 20 90 40 80 56 C70 72 46 80 34 76Z" fill="#d98a3d" ${S}/>
    <path d="M52 30 Q62 28 70 34" fill="none" stroke="#f2b878" stroke-width="3"/>
    <path d="M40 60 Q48 64 58 60" fill="none" stroke="#a8622a" stroke-width="2"/>`,
  tofu: `
    <path d="M20 40 L48 28 L82 38 L82 70 L54 84 L20 72Z" fill="#fbf6e6" ${S}/>
    <path d="M20 40 L54 50 L82 38" fill="none" ${S}/>
    <path d="M54 50 L54 84" fill="none" ${S}/>
    ${dots([[30,58],[40,66],[64,62],[72,56],[46,40],[60,40]],1.4,'#e3dcc2')}`,
  soymilk: `
    <path d="M36 10 L64 10 L64 20 L70 30 L70 88 L30 88 L30 30 L36 20Z" fill="#f1e6c8" ${S}/>
    <path d="M36 10 L64 10" fill="none" ${S}/>
    <rect x="34" y="8" width="32" height="8" rx="2" fill="#5fae55" ${S}/>
    <rect x="30" y="46" width="40" height="26" fill="#ffffff" ${s}/>
    <ellipse cx="44" cy="59" rx="5" ry="6" fill="#e8c766" ${s}/>
    <ellipse cx="56" cy="59" rx="5" ry="6" fill="#e8c766" ${s}/>`,
  edamame: `
    <path d="M14 66 C10 52 22 44 32 46 C36 34 52 32 58 42 C64 30 82 30 86 44 C90 56 78 62 70 60 C64 72 48 74 42 64 C34 74 18 76 14 66Z" fill="#79b84a" ${S}/>
    ${[[26,58],[48,54],[72,48]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="8" ry="7" fill="#a5d66f" ${s}/>`).join('')}
    <path d="M86 44 Q92 40 92 34" fill="none" ${S}/>
    ${dots([[20,52],[38,44],[60,40],[80,40]],0.9,'#4f7f2e')}`,

  // ── 第二回合 12 張 ──
  yam: `
    <path d="M18 64 C14 54 20 48 30 44 L72 26 C82 22 90 30 88 40 C86 46 82 48 78 50 L34 72 C26 76 20 72 18 64Z" fill="#c9a77c" ${S}/>
    ${[[34,56],[46,46],[58,42],[66,36],[42,62],[56,52],[70,44]].map(([x,y])=>`<path d="M${x} ${y} l2 -4" fill="none" stroke="#7c5c38" stroke-width="1.6"/>`).join('')}
    <ellipse cx="82" cy="38" rx="7" ry="11" fill="#fbf7ef" ${S} transform="rotate(-24 82 38)"/>`,
  peas: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${(()=>{let o='';const rows=[[0,6],[1,5],[2,4],[3,3],[4,2]];for(const [r,c] of rows){for(let i=0;i<c;i++){const x=50-(c-1)*6.2+i*12.4;const y=74-r*10;o+=`<circle cx="${x}" cy="${y}" r="6" fill="#7cc36b" ${s}/><circle cx="${x-2}" cy="${y-2}" r="1.6" fill="#c6eaa8"/>`;}}return o;})()}`,
  redbean: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${mound(50, 74, 4.6, 3.4, '#9e2a2b', '#f2d4d4')}`,
  mungbean: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${mound(50, 74, 4.2, 3.1, '#5c9a3a', '#cfe8b8')}`,
  lotus: `
    <path d="M14 58 C14 34 34 22 50 22 C66 22 86 34 86 58 C86 74 70 84 50 84 C30 84 14 74 14 58Z" fill="#f1e2c6" ${S}/>
    <circle cx="50" cy="54" r="7" fill="#c8b08a" ${s}/>
    ${[0,60,120,180,240,300].map(a=>{const x=50+Math.cos(a*Math.PI/180)*20,y=54+Math.sin(a*Math.PI/180)*17;return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="5" fill="#c8b08a" ${s}/>`;}).join('')}
    ${dots([[34,36],[70,40],[28,66],[72,70]],1,'#c8b08a')}`,
  caltrop: `
    <path d="M10 42 C20 46 30 40 38 36 C44 32 56 32 62 36 C70 40 80 46 90 42 C86 50 78 52 70 52 C66 64 58 72 50 72 C42 72 34 64 30 52 C22 52 14 50 10 42Z" fill="#4a2c40" ${S}/>
    <path d="M44 72 L50 84 L56 72" fill="#4a2c40" ${S}/>
    <path d="M36 44 Q50 38 64 44" fill="none" stroke="#8a6680" stroke-width="2.4"/>
    <ellipse cx="74" cy="76" rx="12" ry="8" fill="#fbf7ef" ${S}/>`,
  chestnut: `
    <path d="M50 16 C60 26 80 42 80 62 C80 78 66 86 50 86 C34 86 20 78 20 62 C20 42 40 26 50 16Z" fill="#7a4220" ${S}/>
    <path d="M22 66 C34 72 66 72 78 66 C80 78 66 86 50 86 C34 86 20 78 22 66Z" fill="#d9b88a" ${S}/>
    <path d="M36 36 Q40 30 46 28" fill="none" stroke="#b2774c" stroke-width="3"/>
    <path d="M50 16 L50 10" fill="none" ${S}/>`,
  greenbean: `
    ${[[22,-6],[36,-2],[50,2],[64,6],[78,10]].map(([x,r])=>`<g transform="rotate(${r} ${x} 50)">
      <path d="M${x-4} 14 Q${x+6} 50 ${x-2} 88 Q${x+4} 90 ${x+5} 86 Q${x+12} 50 ${x+2} 14 Q${x-1} 10 ${x-4} 14Z" fill="#5fae55" ${s}/>
      ${[30,46,62,76].map(y=>`<path d="M${x+1} ${y} q2 2 0 5" fill="none" stroke="#3f7a2a" stroke-width="1.3"/>`).join('')}
    </g>`).join('')}`,
  kelp: `
    <path d="M30 14 C50 22 18 40 40 50 C62 60 26 76 46 90 L58 86 C40 72 76 58 52 46 C30 36 62 22 42 12Z" fill="#3f6b3a" ${S}/>
    <path d="M62 20 C78 28 56 44 70 54 C84 64 62 78 72 88 L80 84 C72 76 92 62 78 52 C66 44 88 30 70 18Z" fill="#4f7d45" ${S}/>
    <path d="M38 22 C42 26 32 34 38 40" fill="none" stroke="#7fa874" stroke-width="2"/>`,
  peanut: `
    <path d="M28 24 C40 12 60 18 60 34 C60 42 54 46 56 54 C58 62 68 66 68 78 C68 92 46 96 36 84 C30 76 34 68 32 60 C30 52 20 50 20 38 C20 32 24 28 28 24Z" fill="#d9b276" ${S} transform="rotate(-18 44 56)"/>
    ${[[30,34],[40,30],[48,40],[46,72],[56,80],[40,80],[36,46]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#9a7442"/>`).join('')}
    <ellipse cx="74" cy="34" rx="8" ry="10" fill="#f2c6a0" ${s}/>
    <ellipse cx="80" cy="56" rx="7" ry="9" fill="#f2c6a0" ${s}/>`,
  avocado: `
    <path d="M50 10 C62 10 66 30 74 44 C84 60 80 88 50 90 C20 88 16 60 26 44 C34 30 38 10 50 10Z" fill="#3d6b2c" ${S}/>
    <path d="M50 18 C58 18 62 34 68 46 C76 60 72 82 50 84 C28 82 24 60 32 46 C38 34 42 18 50 18Z" fill="#d8eb8a" stroke="none"/>
    <circle cx="50" cy="62" r="13" fill="#8a5a36" ${S}/>
    <path d="M44 56 Q46 52 50 52" fill="none" stroke="#c99a72" stroke-width="2.4"/>`,
  banana: `
    <path d="M18 30 C20 60 40 84 76 80 C84 79 88 74 86 70 C60 72 40 56 34 28 C32 22 20 22 18 30Z" fill="#ffd94d" ${S}/>
    <path d="M24 34 C30 58 50 72 78 74" fill="none" stroke="#d9a400" stroke-width="2"/>
    <path d="M22 28 L18 18 L24 16 L28 26" fill="#8a6a2a" ${S}/>
    <path d="M86 70 L90 72" fill="none" ${S}/>`,
  // ── 第三回合 12 張（進階） ──
  limabean: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${[[34,66,-20],[60,68,15],[46,52,-5],[70,52,30],[28,50,-40]].map(([x,y,r])=>`<g transform="rotate(${r} ${x} ${y})"><path d="M${x-13} ${y} C${x-13} ${y-10} ${x+13} ${y-12} ${x+13} ${y-1} C${x+13} ${y+9} ${x+3} ${y+5} ${x} ${y+8} C${x-4} ${y+11} ${x-13} ${y+8} ${x-13} ${y}Z" fill="#cfe6a1" ${s}/><path d="M${x-6} ${y-3} Q${x} ${y-6} ${x+6} ${y-4}" fill="none" stroke="#f4fbe4" stroke-width="2"/></g>`).join('')}`,
  burdock: `
    <path d="M14 84 L72 22 Q78 16 82 22 L24 92 Q16 92 14 84Z" fill="#8b6a48" ${S}/>
    ${[[30,70],[40,58],[50,48],[60,36],[36,74],[48,60],[58,50]].map(([x,y])=>`<path d="M${x} ${y} l5 3" fill="none" stroke="#5c4329" stroke-width="1.6"/>`).join('')}
    <path d="M72 22 Q74 10 70 6" fill="none" ${S}/>
    <ellipse cx="78" cy="72" rx="14" ry="14" fill="#f4ecd8" ${S}/>
    <circle cx="78" cy="72" r="7" fill="none" stroke="#c9b48a" stroke-width="2"/>
    <circle cx="78" cy="72" r="2" fill="#c9b48a"/>`,
  sprouts: `
    ${[[26,-14],[36,-6],[46,2],[56,-4],[66,8],[76,14],[42,10],[60,-12]].map(([x,r])=>`<g transform="rotate(${r} ${x} 60)">
      <path d="M${x} 26 C${x+4} 44 ${x-3} 62 ${x+1} 82 Q${x+3} 90 ${x+7} 92" fill="none" stroke="#2b2b2b" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M${x} 26 C${x+4} 44 ${x-3} 62 ${x+1} 82 Q${x+3} 90 ${x+7} 92" fill="none" stroke="#fbf8ec" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="${x}" cy="23" rx="5" ry="6.5" fill="#d7e98a" ${s}/>
    </g>`).join('')}`,
  chickpea: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${[[24,72],[38,74],[52,74],[66,74],[78,72],[31,60],[45,61],[59,61],[72,60],[38,48],[52,48],[65,48],[45,36],[58,36]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#e6c27a" ${s}/><path d="M${x-1} ${y-7} q3 -3 5 0" fill="#e6c27a" stroke="#2b2b2b" stroke-width="1.4"/><path d="M${x-3} ${y-1} q3 3 6 0" fill="none" stroke="#b8924a" stroke-width="1.2"/>`).join('')}`,
  lotusseed: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${[[26,70],[40,72],[54,72],[68,72],[33,58],[47,59],[61,58],[74,62],[40,46],[55,46]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="7.5" ry="7" fill="#f6efdc" ${s}/><path d="M${x-2.5} ${y-5} q2.5 2 5 0" fill="none" stroke="#c9a46a" stroke-width="1.4"/>`).join('')}`,
  sesame: `
    <path d="M68 58 L92 34" fill="none" stroke="#2b2b2b" stroke-width="9" stroke-linecap="round"/>
    <path d="M68 58 L92 34" fill="none" stroke="#cfd5dc" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="40" cy="64" rx="32" ry="20" fill="#cfd5dc" ${S}/>
    <ellipse cx="40" cy="62" rx="26" ry="14" fill="#e6eaee" stroke="none"/>
    ${[[22,60],[30,56],[38,54],[46,55],[54,57],[60,62],[26,66],[34,63],[42,61],[50,63],[57,67],[30,71],[38,69],[46,69],[52,72],[40,75],[34,58],[48,59],[44,66],[24,62]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3.2" fill="#2b2b2b" transform="rotate(${(i*37)%90-45} ${x} ${y})"/>`).join('')}
    ${[[20,36],[34,30],[60,30],[12,46]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="3.2" fill="#2b2b2b" transform="rotate(${i*40} ${x} ${y})"/>`).join('')}`,
  pumpkinseed: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${[[26,70,-30],[40,72,10],[54,70,-15],[68,71,25],[33,57,40],[48,58,-35],[62,57,15],[76,60,-20],[41,45,-10],[56,45,30]].map(([x,y,r])=>`<g transform="rotate(${r} ${x} ${y})"><path d="M${x} ${y-9} C${x+7} ${y-5} ${x+6} ${y+6} ${x} ${y+9} C${x-6} ${y+6} ${x-7} ${y-5} ${x} ${y-9}Z" fill="#8fb04a" ${s}/><path d="M${x} ${y-6} L${x} ${y+6}" fill="none" stroke="#c2d98a" stroke-width="1.4"/></g>`).join('')}`,
  egg: `
    <path d="M36 14 C22 14 14 40 14 54 C14 70 24 80 36 80 C48 80 58 70 58 54 C58 40 50 14 36 14Z" fill="#e8b98a" ${S}/>
    <path d="M24 34 Q28 24 34 22" fill="none" stroke="#f6dcc0" stroke-width="3"/>
    <path d="M60 46 C50 46 44 58 44 68 C44 80 52 88 62 88 C72 88 80 80 80 68 C80 58 72 46 62 46Z" fill="#ffffff" ${S}/>
    <path d="M46 66 Q62 60 78 66" fill="none" ${s}/>
    <circle cx="62" cy="72" r="8" fill="#ffc531" ${s}/>`,
  snowpea: `
    ${[[34,-24],[62,18]].map(([x,r])=>`<g transform="rotate(${r} ${x} 50)">
      <path d="M${x-10} 14 C${x+8} 26 ${x+12} 62 ${x+2} 88 C${x-8} 80 ${x-16} 44 ${x-10} 14Z" fill="#7cc36b" ${S}/>
      ${[34,48,62,74].map(y=>`<ellipse cx="${x-1}" cy="${y}" rx="4" ry="4.6" fill="#9ed36a" stroke="#4f8a3a" stroke-width="1.2"/>`).join('')}
      <path d="M${x-10} 14 Q${x-14} 8 ${x-10} 4" fill="none" ${S}/>
    </g>`).join('')}`,
  blackbean: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${mound(50, 74, 5, 3.8, '#25222b', '#7a7488')}`,
  cherrytomato: `
    <path d="M50 8 C50 18 40 22 30 30 M50 14 C56 24 66 30 72 40 M50 18 C48 30 50 40 52 50" fill="none" stroke="#4f8a3a" stroke-width="3"/>
    ${[[30,46],[72,54],[50,68],[28,78],[70,82]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="13" fill="#e5383b" ${S}/><path d="M${x} ${y-13} l-4 -4 M${x} ${y-13} l4 -4 M${x} ${y-13} l0 -5" fill="none" stroke="#4f8a3a" stroke-width="2.4"/><path d="M${x-7} ${y-3} q1 -5 5 -6" fill="none" stroke="#ff9a9c" stroke-width="2.2"/>`).join('')}`,
  jobstears: `
    <ellipse cx="50" cy="80" rx="38" ry="8" fill="#e8eef5" ${S}/>
    ${[[26,71],[38,73],[50,73],[62,73],[74,71],[32,60],[44,61],[56,61],[68,60],[38,49],[50,49],[62,49],[44,38],[56,38]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="6.2" ry="5.6" fill="#f3ead2" ${s}/><path d="M${x} ${y-5} L${x} ${y+5}" fill="none" stroke="#a5784a" stroke-width="1.8"/>`).join('')}`,
};

if (typeof module !== 'undefined') module.exports = { ICONS };
