/* 互动组件：章节片段里写 <div data-widget="名字"></div>，book.js 载入后会调用这里对应的函数。
   新组件：在 WIDGETS 里加一个函数 (el, book) => { ... }，返回值可选 { show(on) }，用于切换章节时暂停动画。 */
window.WIDGETS = window.WIDGETS || {};

/* ---------- orbit：托勒密 / 第谷 / 哥白尼 三种视角的行星轨道 ---------- */
WIDGETS.orbit = function (el) {
  el.innerHTML = `<div class="plate">
   <div class="fig"><canvas aria-label="行星轨道动画"></canvas></div>
   <div class="ctrl" role="group" aria-label="切换视角">
    <button data-m="geo" aria-pressed="false">托勒密</button>
    <button data-m="ty" aria-pressed="false">第谷</button>
    <button data-m="helio" aria-pressed="true">哥白尼</button>
    <label><input type="checkbox" checked>火星轨迹</label>
   </div>
   <p class="cap"></p>
  </div>`;
  const cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), cap = el.querySelector('.cap'), trailBox = el.querySelector('input');
  const P = [{ n: '金星', r: .72, T: .615, c: '#e8dcc0', s: 4 }, { n: '地球', r: 1, T: 1, c: '#a9bccc', s: 4.5 }, { n: '火星', r: 1.52, T: 1.881, c: '#c4826e', s: 4 }];
  const caps = { geo: '<b>托勒密：</b>地球居中。要画出火星倒退，得在大圆上套小圆（本轮）。', ty: '<b>第谷：</b>太阳绕地球，行星绕太阳。位置不变，不再需要本轮。', helio: '<b>哥白尼：</b>太阳居中。火星「倒退」只是地球超车时的视觉效果。' };
  let mode = 'helio', t = 0, trail = [], last = 0, W = 0, H = 0, running = false;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pos = (p, tt) => { const a = 2 * Math.PI * tt / p.T; return [p.r * Math.cos(a), p.r * Math.sin(a)] };
  function size() { const d = window.devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw() }
  function circle(x, y, r, col, dash) { ctx.beginPath(); ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = 1; ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]) }
  function draw() {
    if (!W) return;
    ctx.fillStyle = '#343a44'; ctx.fillRect(0, 0, W, H);
    let s = 7; for (let i = 0; i < 60; i++) { s = s * 16807 % 2147483647; const x = s % 1000 / 1000 * W; s = s * 16807 % 2147483647; const y = s % 1000 / 1000 * H; ctx.fillStyle = 'rgba(255,255,255,' + (.15 + (s % 50) / 100) + ')'; ctx.fillRect(x, y, 1.2, 1.2) }
    const cx = W / 2, cy = H / 2, k = Math.min(W, H) / 2 / (mode == 'helio' ? 1.75 : 2.7), E = pos(P[1], t), hel = mode == 'helio';
    const at = v => [cx + (v[0] - (hel ? 0 : E[0])) * k, cy - (v[1] - (hel ? 0 : E[1])) * k], S = at([0, 0]);
    if (hel) P.forEach(p => circle(cx, cy, p.r * k, '#56606e'));
    else if (mode == 'ty') { circle(cx, cy, k, '#56606e', [4, 4]); circle(S[0], S[1], P[0].r * k, '#56606e'); circle(S[0], S[1], P[2].r * k, '#56606e') }
    else { const M = pos(P[2], t); circle(cx, cy, k, '#56606e', [4, 4]); circle(cx, cy, P[2].r * k, '#56606e'); circle(cx + M[0] * k, cy - M[1] * k, k, '#8a7d62'); circle(S[0], S[1], P[0].r * k, '#8a7d62') }
    if (trailBox.checked && trail.length > 1) { ctx.beginPath(); trail.forEach((v, i) => { const q = at(v); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]) }); ctx.strokeStyle = 'rgba(196,130,110,.8)'; ctx.lineWidth = 1.6; ctx.stroke() }
    const g = ctx.createRadialGradient(S[0], S[1], 2, S[0], S[1], 16); g.addColorStop(0, '#f3ead3'); g.addColorStop(.4, '#c4a46a'); g.addColorStop(1, 'rgba(196,164,106,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(S[0], S[1], 16, 0, Math.PI * 2); ctx.fill();
    ctx.font = '13px "Noto Sans SC",sans-serif';
    if (W > 340) { ctx.fillStyle = '#e3cfa3'; ctx.fillText('太阳', S[0] + 12, S[1] + 18) }
    P.forEach(p => { const q = at(pos(p, t)); ctx.beginPath(); ctx.fillStyle = p.c; ctx.arc(q[0], q[1], p.s, 0, Math.PI * 2); ctx.fill(); if (W > 340) { ctx.fillStyle = '#d9dde3'; ctx.fillText(p.n, q[0] + p.s + 4, q[1] - p.s - 2) } });
    ctx.fillStyle = '#c3c6cb'; ctx.fillText('第 ' + t.toFixed(2) + ' 年', 12, H - 12);
  }
  const steps = 220, span = 2.2;
  function frame(ts) { if (!running) { last = 0; return } const dt = last ? Math.min(ts - last, 50) : 16; last = ts; t += dt / 1000 * .22; trail.push(pos(P[2], t)); if (trail.length > steps * 1.5) trail.shift(); draw(); requestAnimationFrame(frame) }
  function setMode(m) { mode = m; el.querySelectorAll('.ctrl button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m == m)); cap.innerHTML = caps[m]; draw() }
  el.querySelectorAll('.ctrl button').forEach(b => b.addEventListener('click', () => setMode(b.dataset.m)));
  trailBox.addEventListener('change', draw);
  const ro = new ResizeObserver(size); ro.observe(cv);
  setMode('helio');
  if (reduce) { t = 1.3; for (let i = 0; i < steps; i++) trail.push(pos(P[2], t - span + i * span / steps)) }
  return { show(on) { if (reduce) { draw(); return } if (on && !running) { running = true; requestAnimationFrame(frame) } else if (!on) running = false } };
};

/* ---------- voyage：大航海航线示意图 ---------- */
WIDGETS.voyage = function (el) {
  const X = l => ((l + 180) / 360 * 1000).toFixed(1), Y = a => ((75 - a) / 135 * 375).toFixed(1);
  const poly = pts => pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ');
  const land = [
    [[-17, 21], [-16, 28], [-10, 30], [-6, 35.8], [10, 37], [11, 33], [20, 31], [32, 31.5], [34, 28], [43, 12], [51, 11.8], [41, -2], [40, -11], [35, -20], [33, -26], [27, -33.5], [18.5, -34.5], [15, -27], [12, -17], [13, -8], [9, -1], [9, 4], [5, 6], [-4, 5], [-8, 4.5], [-13, 8], [-17, 14.7]],
    [[-9, 38.7], [-9, 43], [-2, 43.5], [-4.5, 48], [2, 51], [8, 54], [10, 57.5], [5, 61], [15, 68], [25, 71], [40, 67], [60, 69], [80, 73], [105, 77], [140, 72], [180, 68], [180, 62], [160, 60], [142, 53], [135, 43], [127, 39], [122, 31], [120, 23], [108, 21], [106, 10], [100, 13], [103, 1.5], [98, 8], [94, 17], [88, 22], [80, 15], [77, 8], [72, 21], [66, 25], [57, 25], [56, 26.5], [50, 30], [48, 29], [52, 24], [56, 22.5], [59, 22], [52, 16], [43, 12.5], [39, 21], [34, 28], [32, 31.5], [36, 36], [27, 36.5], [26, 40], [23, 37], [21, 40], [19, 40], [15, 40], [16, 38], [12, 41], [9, 44], [3, 43], [0, 39], [-2, 36.7], [-6, 36]],
    [[-5, 50], [1.5, 51], [0, 54], [-3, 58.5], [-5, 57], [-3, 54], [-5, 52]],
    [[-168, 66], [-162, 70], [-140, 70], [-120, 70], [-95, 72], [-80, 70], [-62, 60], [-56, 52], [-66, 45], [-70, 42], [-76, 35], [-81, 30], [-80, 25.5], [-83, 29], [-90, 30], [-97, 26], [-97, 21], [-91, 19], [-87, 21], [-88, 16], [-83, 15], [-83, 10], [-79, 9], [-80, 7.5], [-85, 10], [-92, 15], [-105, 20], [-110, 24], [-115, 30], [-117, 33], [-124, 40], [-124, 48], [-130, 55], [-140, 60], [-152, 60], [-165, 62]],
    [[-50, 60], [-42, 60], [-20, 70], [-20, 82], [-60, 82], [-70, 77], [-55, 70]],
    [[-85, 22], [-74, 20], [-77, 22.5]], [[-74, 18.5], [-68.5, 18.5], [-72, 20]],
    [[-77, 8], [-72, 12], [-62, 10.5], [-52, 5], [-50, 0], [-44, -2.5], [-35, -5], [-39, -13], [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -41], [-66, -47], [-69, -52], [-68, -55], [-74, -52], [-75, -46], [-73, -37], [-71, -28], [-70, -18], [-76, -14], [-81, -6], [-80, -1], [-78, 2]],
    [[114, -22], [122, -17], [130, -12], [137, -12], [142, -10.5], [146, -19], [153, -28], [150, -37], [144, -38.5], [135, -34.5], [129, -31.5], [115, -34]],
    [[109, 1], [117, 7], [119, 1], [116, -4], [110, -3]], [[95, 5.5], [106, -6], [102, -4]], [[105, -6], [114, -7.5], [106, -7]], [[120, 18], [126, 7], [122, 7]], [[130, 31], [141, 41], [142, 45], [140, 37]], [[44, -25], [50, -15], [49, -12], [43, -17]], [[131, -1], [141, -3], [150, -10], [141, -9]]];
  const routes = [
    { k: '1487—1488', n: '迪亚士', t: '绕过非洲南端好望角', c: '#9c8fa8', p: [[[-9, 38.7], [-15, 28], [-20, 15], [-12, 2], [5, -8], [11, -20], [16, -31], [18.5, -35.5], [22, -34.5]]] },
    { k: '1492', n: '哥伦布', t: '西行抵达加勒比海', c: '#b5807a', p: [[[-6.9, 37], [-15.5, 28], [-45, 27], [-74.5, 24.5], [-77, 21.5], [-72, 19.7]]] },
    { k: '1497—1498', n: '达·伽马', t: '绕好望角抵达印度', c: '#c4826e', p: [[[-9, 38.7], [-23, 15], [-28, -10], [-15, -32], [18.5, -36], [35, -27], [41, -15], [40.5, -3], [60, 5], [75.8, 11.2]]] },
    { k: '1519—1522', n: '麦哲伦船队', t: '第一次环球航行', c: '#8fa38a', p: [[[-6.4, 36.8], [-15, 28], [-30, 0], [-43, -23.5], [-58, -38], [-67, -50], [-71, -53.5], [-80, -45], [-110, -25], [-150, -5], [-180, 8]], [[180, 8], [145, 13.4], [124, 10], [127.5, 0.8], [124, -9], [80, -28], [18.5, -36.5], [-12, -15], [-23, 15], [-15, 28], [-6.4, 36.8]]] }];
  const pts = [[-9.1, 38.7], [18.5, -34.4], [75.8, 11.2], [-74.5, 24.5], [127.5, 0.8]];
  el.innerHTML = `<div class="map"><svg viewBox="0 0 1000 375" role="img" aria-label="大航海主要航线示意图">`
    + `<g fill="var(--land)" stroke="var(--coast)" stroke-width=".8">${land.map(l => `<polygon points="${poly(l)}"/>`).join('')}</g>`
    + `<line x1="${X(-46.6)}" y1="0" x2="${X(-46.6)}" y2="375" stroke="var(--mute)" stroke-dasharray="5 4" stroke-width="1.2"/>`
    + routes.map(r => r.p.map(seg => `<polyline points="${poly(seg)}" fill="none" stroke="${r.c}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>`).join('')).join('')
    + pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3.6" fill="var(--ink)"/>`).join('')
    + `</svg></div><div class="key">` + routes.map(r => `<div><i style="background:${r.c}"></i><span><b>${r.k} ${r.n}</b>　${r.t}</span></div>`).join('')
    + `<div><i class="d"></i><span><b>1494 教皇子午线</b>　西葡瓜分世界的分界线</span></div><div><i style="height:8px;width:8px;border-radius:50%;background:var(--ink);margin-top:7px"></i><span>里斯本、好望角、卡利卡特、巴哈马、香料群岛</span></div></div>`;
};

/* ---------- duo-uk-fr：1640—1730 英国 / 法国 / 科学 三条对照轨道 ---------- */
WIDGETS['duo-uk-fr'] = function (el) {
  const A = 1640, B = 1730, pc = y => ((y - A) / (B - A) * 100).toFixed(2) + '%';
  const lanes = [
    { n: '英国', c: '#b07d6e', spans: [[1642, 1651, '内战'], [1660, 1685, '复辟'], [1688, 1689, '光荣革命']], dots: [[1649, '处死查理一世'], [1666, '伦敦大火'], [1694, '英格兰银行'], [1707, '英苏合并']] },
    { n: '法国', c: '#7f92a3', spans: [[1643, 1715, '路易十四在位']], dots: [[1653, '投石党结束'], [1661, '亲政'], [1682, '迁凡尔赛'], [1685, '废南特敕令']] },
    { n: '科学', c: '#c4a46a', spans: [[1642, 1727, '牛顿']], dots: [[1660, '皇家学会'], [1666, '法国科学院'], [1687, '《原理》'], [1703, '牛顿任会长']] }];
  el.innerHTML = `<div class="duo"><div class="dl">${lanes.map(l => `<div class="ln"><span class="lnm">${l.n}</span><div class="lt">${l.spans.map(s => `<span class="sp" style="left:${pc(s[0])};width:calc(${pc(s[1])} - ${pc(s[0])});background:color-mix(in srgb,${l.c} 22%,transparent);border-left:2px solid ${l.c}" title="${s[0]}—${s[1]} ${s[2]}">${s[1] - s[0] >= 8 ? `<em>${s[2]}</em>` : ''}</span>`).join('')}${l.dots.map(d => `<span class="dt" style="left:${pc(d[0])};background:${l.c}" title="${d[0]} ${d[1]}"></span>`).join('')}</div></div>`).join('')}<div class="dax">${[1640, 1660, 1680, 1700, 1720].map(y => `<span style="left:${pc(y)}">${y}</span>`).join('')}</div></div></div>`;
};

/* ---------- calculus-race：微积分优先权之争，牛顿方 / 莱布尼茨方双轨时间轴 ---------- */
WIDGETS['calculus-race'] = function (el) {
  const A = 1660, B = 1730, pc = y => ((y - A) / (B - A) * 100).toFixed(2) + '%';
  const N = '#b07d6e', L = '#7f92a3', X = '#c4a46a';
  const ev = [
    { y: 1665, s: 'n', t: '奇迹年：发明流数法', d: '为了计算月球轨道发明流数法，但没有发表。', b: 1 },
    { y: 1669, s: 'n', t: '《分析学》手稿', d: '只在少数人之间传阅，没有正式发表。', b: 0 },
    { y: 1672, s: 'l', t: '到巴黎，随惠更斯学数学', d: '以外交官身份到巴黎，四年间数学突飞猛进。', b: 1 },
    { y: 1673, s: 'l', t: '访问伦敦', d: '在皇家学会展示计算器，结识学会秘书奥登堡。', b: 1 },
    { y: 1675, s: 'l', t: '独立发明微积分', d: '从几何学的切线和面积问题出发，设计出 ∫ 和 dx 符号。', b: 1 },
    { y: 1676, s: 'x', t: '两封信：「前函」「后函」', d: '经奥登堡转交，牛顿只留下一串字母密码；莱布尼茨回信给出细节，再没收到回复。作者称之为定时炸弹。', b: 1, key: 1 },
    { y: 1684, s: 'l', t: '率先发表微分论文', d: '莱比锡《学术论文集》，第一篇公开发表的微积分文献，没有提牛顿。', b: 1 },
    { y: 1687, s: 'n', t: '《原理》出版', d: '第二卷提到 10 年前的通信，暗示自己在先。', b: 1 },
    { y: 1693, s: 'n', t: '沃利斯为牛顿助阵', d: '出书公开两封信，暗示莱布尼茨从信中得到启发。', b: 1 },
    { y: 1696, s: 'l', t: '伯努利兄弟、洛必达', d: '用莱布尼茨的方法做出大量成果；洛必达出版第一本微积分教科书。', b: 1 },
    { y: 1697, s: 'x', t: '最速降线挑战', d: '约翰·伯努利向全欧出题，牛顿一夜解出、匿名寄回：「从他的利爪，认出了这头狮子。」', b: 1 },
    { y: 1699, s: 'n', t: '第一次公开指控抄袭', d: '牛顿的追随者法蒂奥发难。', b: 0 },
    { y: 1704, s: 'l', t: '匿名书评反击', d: '牛顿把流数法附在《光学》后发表；莱布尼茨匿名写书评，暗示牛顿借鉴了自己。', b: 0 },
    { y: 1708, s: 'n', t: '凯尔指控', d: '牛顿派的凯尔在学会会刊上指控莱布尼茨抄袭。', b: 0 },
    { y: 1711, s: 'l', t: '向皇家学会申诉', d: '莱布尼茨要求学会主持公道。', b: 0 },
    { y: 1712, s: 'x', t: '皇家学会裁定牛顿在先', d: '报告初稿出自牛顿之手，委员会几乎都是牛顿的门人挚友，哈雷在其中。', b: 1, key: 1 },
    { y: 1713, s: 'l', t: '匿名传单反击', d: '与伯努利一起通报全欧，攻击牛顿追名逐利，也提到他对胡克、弗兰斯蒂德的打压。', b: 1 },
    { y: 1714, s: 'l', t: '被拒于伦敦门外', d: '帮乔治一世继承英国王位，却因这场争论不被允许随行到伦敦。', b: 1 },
    { y: 1716, s: 'l', t: '孤立中去世', d: '与克拉克的论战未完，没有君主吊唁，无人参加葬礼。', b: 1 },
    { y: 1726, s: 'n', t: '《原理》第三版删去其名', d: '莱布尼茨的名字被全面删除。', b: 1 },
    { y: 1727, s: 'n', t: '牛顿去世', d: '临终前还得意地谈起自己的反击。', b: 1 }];
  const col = s => s == 'n' ? N : s == 'l' ? L : X;
  const lane = s => ev.map((e, i) => e.s == s ? `<button class="cr-dot" data-i="${i}" style="left:${pc(e.y)};background:${col(e.s)}" title="${e.y} ${e.t}" aria-label="${e.y} ${e.t}"></button>` : '').join('');
  el.innerHTML = `<div class="cr">
   <div class="cr-lane"><span class="cr-nm" style="color:${N}">牛顿方</span><div class="cr-tr">${lane('n')}</div></div>
   <div class="cr-lane cr-mid"><span class="cr-nm" style="color:#7d6a45">交汇</span><div class="cr-tr">${ev.map((e, i) => e.s == 'x' ? `<button class="cr-dot cr-key" data-i="${i}" style="left:${pc(e.y)}" title="${e.y} ${e.t}" aria-label="${e.y} ${e.t}"></button><span class="cr-kl" style="left:${pc(e.y)}">${e.y}</span>` : '').join('')}</div></div>
   <div class="cr-lane"><span class="cr-nm" style="color:${L}">莱布尼茨方</span><div class="cr-tr">${lane('l')}</div></div>
   <div class="cr-ax">${[1660, 1670, 1680, 1690, 1700, 1710, 1720, 1730].map(y => `<span style="left:${pc(y)}">${y}</span>`).join('')}</div>
   <div class="cr-zones"><span style="left:${pc(1665)};width:calc(${pc(1676)} - ${pc(1665)})">各自发明</span><span style="left:${pc(1684)};width:calc(${pc(1710)} - ${pc(1684)})">发表与暗战</span><span style="left:${pc(1711)};width:calc(${pc(1727)} - ${pc(1711)})">裁决与清算</span></div>
  </div>
  <div class="cr-list">${ev.map((e, i) => `<div class="cr-row" data-i="${i}"><b style="color:${e.s == 'x' ? '#7d6a45' : col(e.s)}">${e.y}</b><span class="cr-side">${e.s == 'n' ? '牛顿方' : e.s == 'l' ? '莱布尼茨方' : '交汇'}</span><p><strong>${e.t}</strong>　${e.d}<span class="tg ${e.b ? 'bk' : 'sp'}">${e.b ? '书中' : '补充'}</span></p></div>`).join('')}</div>`;
  const pick = i => { el.querySelectorAll('.cr-row').forEach(r => r.classList.toggle('on', r.dataset.i == i)); el.querySelectorAll('.cr-dot').forEach(d => d.classList.toggle('on', d.dataset.i == i)); const r = el.querySelector(`.cr-row[data-i="${i}"]`); if (r) r.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) };
  el.addEventListener('click', e => { const d = e.target.closest('[data-i]'); if (d) pick(d.dataset.i) });
};

/* ---------- jianmap：简牍出土地图，点地图编号或表格行，两边对应高亮 ---------- */
WIDGETS.jianmap = function (el) {
  const sec = el.closest('section') || document, cap = el.querySelector('.jcap');
  const rows = [...sec.querySelectorAll('.jt tbody tr')], dots = [...el.querySelectorAll('.s')];
  const yr = (d, v) => d.includes('年') ? d + v : d + ' 年' + v;
  function pick(i, scroll) {
    dots.forEach(d => d.classList.toggle('on', d.dataset.i == i));
    rows.forEach(r => r.classList.toggle('on', r.dataset.i == i));
    const r = rows.find(r => r.dataset.i == i); if (!r) return;
    const c = r.children;
    cap.innerHTML = `<b>${i}. ${c[1].querySelector('b').textContent}</b>　${c[1].querySelector('span').textContent} · ${yr(c[2].textContent, '发掘')} · 内容 ${c[3].textContent}<br>${c[4].textContent}`;
    dots.filter(d => d.dataset.i == i).forEach(g => g.parentNode.appendChild(g));
    el.querySelectorAll('.jtip').forEach(t => t.remove());
    dots.filter(d => d.dataset.i == i && !d.classList.contains('mini')).forEach(g => {
      const fig = g.closest('.jfig'), c0 = g.querySelectorAll('circle'), m = c0[c0.length - 1].getBoundingClientRect(), f = fig.getBoundingClientRect();
      const t = document.createElement('div'); t.className = 'jtip';
      t.innerHTML = `<b>${c[1].querySelector('b').textContent}</b><span>${c[1].querySelector('span').textContent} · ${yr(c[2].textContent, '出土')}</span>`;
      fig.appendChild(t);
      const x = m.left + m.width / 2 - f.left, y = m.top - f.top, w = t.offsetWidth;
      t.style.left = Math.max(4, Math.min(f.width - w - 4, x - w / 2)) + 'px';
      const below = y - t.offsetHeight - 6 < 0;
      t.style.top = (below ? y + m.height + 6 : y - t.offsetHeight - 6) + 'px';
    });
    if (scroll == 'map') el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  dots.forEach(d => { d.addEventListener('click', () => pick(d.dataset.i)); d.addEventListener('keydown', e => { if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); pick(d.dataset.i) } }) });
  rows.forEach(r => r.addEventListener('click', e => { if (!e.target.closest('a')) pick(r.dataset.i, 'map') }));
  el.addEventListener('click', e => { if (!e.target.closest('.s')) el.querySelectorAll('.jtip').forEach(t => t.remove()) });
};

/* ---------- zoomimg：点图片在页面内打开看图器，滚轮/双指缩放，拖动平移 ----------
   用法：<figure class="mapimg" data-widget="zoomimg"><a href="大图.jpg"><img src="小图.jpg"></a>…</figure> */
WIDGETS.zoomimg = function (el) {
  const a = el.querySelector('a'); if (!a) return;
  a.addEventListener('click', e => { e.preventDefault(); open(a.getAttribute('href'), el.querySelector('img').alt, a.dataset.full) });
  function open(src, alt, full) {
    const box = document.createElement('div'); box.className = 'zv'; box.tabIndex = -1;
    box.innerHTML = `<div class="zvbar"><button data-z="in" aria-label="放大">＋</button><button data-z="out" aria-label="缩小">－</button><button data-z="fit" aria-label="适应窗口">适应</button><button data-z="x" aria-label="关闭">关闭</button></div><p class="zvtip">滚轮或双指缩放 · 拖动查看 · 双击放大</p><img alt="">`;
    const img = box.querySelector('img'); img.alt = alt || ''; document.body.appendChild(box); document.body.style.overflow = 'hidden'; box.focus();
    let s = 1, x = 0, y = 0, fit = 1; const pts = new Map(); let last = null, pinch = null;
    const apply = () => { img.style.transform = `translate(${x}px,${y}px) scale(${s})` };
    function doFit() { const W = box.clientWidth, H = box.clientHeight; fit = Math.min(W / img.naturalWidth, H / img.naturalHeight); s = fit; x = (W - img.naturalWidth * s) / 2; y = (H - img.naturalHeight * s) / 2; apply() }
    function zoom(f, cx, cy) { const ns = Math.min(Math.max(s * f, fit * .8), 3); x = cx - (cx - x) * ns / s; y = cy - (cy - y) * ns / s; s = ns; apply() }
    const tip = box.querySelector('.zvtip');
    img.onload = () => {
      img.onload = null; doFit();
      if (!full) return;
      tip.textContent = '正在加载高清图……';
      const hi = new Image(); hi.onload = () => {
        if (!box.isConnected) return; const k = img.naturalWidth / hi.naturalWidth;
        img.src = full; s *= k; fit *= k; apply(); tip.textContent = '高清图已加载 · 滚轮或双指缩放 · 拖动查看';
      }; hi.src = full;
    };
    img.src = src;
    box.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX, e.clientY) }, { passive: false });
    box.addEventListener('dblclick', e => { if (!e.target.closest('.zvbar')) zoom(2, e.clientX, e.clientY) });
    box.addEventListener('pointerdown', e => { if (e.target.closest('.zvbar')) return; box.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); last = [e.clientX, e.clientY]; if (pts.size == 2) { const [p, q] = [...pts.values()]; pinch = Math.hypot(p[0] - q[0], p[1] - q[1]) } });
    box.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size == 2 && pinch) { const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); zoom(d / pinch, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); pinch = d }
      else if (pts.size == 1 && last) { x += e.clientX - last[0]; y += e.clientY - last[1]; last = [e.clientX, e.clientY]; apply() }
    });
    const up = e => { pts.delete(e.pointerId); pinch = null; const r = [...pts.values()][0]; last = r || null };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    function close() { box.remove(); document.body.style.overflow = ''; window.removeEventListener('resize', doFit); document.removeEventListener('keydown', key) }
    function key(e) { if (e.key == 'Escape') close(); if (e.key == '+' || e.key == '=') zoom(1.3, box.clientWidth / 2, box.clientHeight / 2); if (e.key == '-') zoom(1 / 1.3, box.clientWidth / 2, box.clientHeight / 2) }
    document.addEventListener('keydown', key); window.addEventListener('resize', doFit);
    box.querySelector('.zvbar').addEventListener('click', e => { const z = e.target.dataset.z, W = box.clientWidth / 2, H = box.clientHeight / 2; if (z == 'in') zoom(1.4, W, H); if (z == 'out') zoom(1 / 1.4, W, H); if (z == 'fit') doFit(); if (z == 'x') close() });
  }
};

/* ---------- scholar-map：欧洲学术版图。拖年份看各学术中心有谁，点中心看详情 ----------
   数据：book.academies（中心）、book.routes（远征）、book.persons（camp / mv 决定某年在哪里）、/assets/europe-land.json（底图） */
WIDGETS['scholar-map'] = function (el, book) {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const A = book.academies || [], R = book.routes || [], P = book.persons || [];
  let year = 1735, sel = 'paris', M = null, timer = null;
  el.innerHTML = `<div class="sm-top"><button class="sm-play" aria-label="播放">▶</button><b class="sm-year"></b><input type="range" min="1600" max="1800" step="1" aria-label="年份"></div>
    <div class="sm-map"></div><div class="sm-lg"><span><i class="on"></i>已成立，圆越大人越多</span><span><i class="off"></i>尚未成立</span><span><i class="rt"></i>远征路线</span></div><div class="sm-det"></div>`;
  const slider = el.querySelector('input'), yb = el.querySelector('.sm-year'), mapEl = el.querySelector('.sm-map'), det = el.querySelector('.sm-det');
  slider.value = year;
  const where = (p, y) => { if (y < p.a || y > p.b) return null; if (p.mv) { let k = null; p.mv.forEach(m => { if (m[0] <= y) k = m[1] }); return k } return (p.camp || [])[0] };
  const here = (k, y) => P.filter(p => where(p, y) == k);
  const xy = (lon, lat) => [(lon - M.lon0) * M.k * M.s, (M.lat1 - lat) * M.s];
  function draw() {
    yb.textContent = year + ' 年';
    if (!M) return;
    const f = Math.min(2.4, Math.max(1, M.w / (mapEl.clientWidth || M.w) * .85)), fs = v => (v * f).toFixed(1);
    const nodes = A.map(a => { const [x, y] = xy(a.lon, a.lat), open = !a.y || a.y <= year, n = open ? here(a.k, year).length : 0, r = (open ? 7 + Math.sqrt(n) * 6 : 6) * f, left = x > M.w * .8 || a.k == 'paris' || a.k == 'london';
      return `<g class="sm-n ${open ? 'on' : 'off'} ${a.k == sel ? 'sel' : ''}" data-k="${a.k}" tabindex="0" role="button" aria-label="${esc(a.n)}"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}"/>${n ? `<text class="cnt" style="font-size:${fs(12)}px" x="${x.toFixed(0)}" y="${(y + 4 * f).toFixed(0)}">${n}</text>` : ''}<text class="lb" style="font-size:${fs(13)}px;stroke-width:${fs(3)}px" text-anchor="${left ? 'end' : 'start'}" x="${(left ? x - r - 5 * f : x + r + 5 * f).toFixed(0)}" y="${(y + 4 * f).toFixed(0)}">${esc(a.city)}</text></g>` }).join('');
    const routes = R.filter(r => year >= r.a).map(r => { const fr = A.find(a => a.k == r.from), [x1, y1] = xy(fr.lon, fr.lat), [x2, y2] = xy(r.lon, r.lat);
      const on = here(r.k, year).map(p => p.n).join('、');
      return `<g class="sm-r ${year <= r.b ? 'live' : ''} ${r.k == sel ? 'sel' : ''}" data-k="${r.k}" tabindex="0" role="button" aria-label="${esc(r.n)}"><path class="hit" d="M${x1.toFixed(0)},${y1.toFixed(0)} Q${((x1 + x2) / 2 + (y2 - y1) * .15).toFixed(0)},${((y1 + y2) / 2 - (x2 - x1) * .15).toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}"/><path d="M${x1.toFixed(0)},${y1.toFixed(0)} Q${((x1 + x2) / 2 + (y2 - y1) * .15).toFixed(0)},${((y1 + y2) / 2 - (x2 - x1) * .15).toFixed(0)} ${x2.toFixed(0)},${y2.toFixed(0)}"/><circle cx="${x2.toFixed(0)}" cy="${y2.toFixed(0)}" r="${fs(4)}"/><text style="font-size:${fs(12)}px;stroke-width:${fs(3)}px" x="${(x2 + (x2 < 40 ? 6 : -6)).toFixed(0)}" y="${(y2 < 40 * f ? y2 + 18 * f : y2 - 9 * f).toFixed(0)}" text-anchor="${x2 < 40 ? 'start' : 'end'}">${esc(r.n)} ${r.a}${on ? ' · ' + esc(on) : ''}</text></g>` }).join('');
    mapEl.innerHTML = `<svg viewBox="0 0 ${M.w} ${M.h}" role="img" aria-label="欧洲学术版图，${year} 年"><path class="land" d="${M.d}"/>${routes}${nodes}</svg>`;
    const rt = R.find(x => x.k == sel);
    if (rt) { const ppl = P.filter(p => (p.mv || []).some(m => m[1] == rt.k));
      det.innerHTML = `<h4>${esc(rt.n)}<small>${rt.a}—${rt.b}</small></h4><p>${esc(rt.note)}</p><h5>队里的书中人物</h5><div class="sm-ps">${ppl.map(p => `<button class="sm-p" data-n="${esc(p.n)}">${esc(p.n)}<small>${p.a}—${p.b}</small></button>`).join('') || '<span class="none">暂无</span>'}</div><div class="sm-card"></div>`; return }
    const a = A.find(x => x.k == sel), now = here(sel, year), ever = P.filter(p => (p.camp || []).includes(sel) || (p.mv || []).some(m => m[1] == sel)).filter(p => !now.includes(p)).sort((x, y) => x.a - y.a);
    const chip = p => `<button class="sm-p" data-n="${esc(p.n)}">${esc(p.n)}<small>${p.a}—${p.b}</small></button>`;
    det.innerHTML = `<h4>${esc(a.n)}<small>${esc(a.city)}${a.y ? ' · ' + a.y + ' 年成立' : ''}</small></h4><p>${esc(a.note)}</p>
      <h5>${year} 年在这里的人</h5><div class="sm-ps">${now.length ? now.map(chip).join('') : '<span class="none">这一年没有书中人物在这里</span>'}</div>
      ${ever.length ? `<h5>其他时候在这里</h5><div class="sm-ps">${ever.map(chip).join('')}</div>` : ''}<div class="sm-card"></div>`;
  }
  function showCard(n) {
    const p = P.find(x => x.n == n), c = det.querySelector('.sm-card'); if (!p) return;
    c.innerHTML = `<b>${esc(p.n)}</b> <span class="tag">${esc(p.t)}</span><ul>${p.d.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${p.e && p.e.length ? `<p class="sm-ev">${p.e.map(e => `${e[0]} ${esc(e[1])}`).join(' · ')}</p>` : ''}`;
  }
  mapEl.addEventListener('click', e => { const g = e.target.closest('.sm-n,.sm-r'); if (g) { sel = g.dataset.k; draw() } });
  mapEl.addEventListener('keydown', e => { const g = e.target.closest('.sm-n,.sm-r'); if (g && (e.key == 'Enter' || e.key == ' ')) { e.preventDefault(); sel = g.dataset.k; draw() } });
  det.addEventListener('click', e => { const b = e.target.closest('.sm-p'); if (b) showCard(b.dataset.n) });
  slider.addEventListener('input', () => { year = +slider.value; draw() });
  const play = el.querySelector('.sm-play');
  play.addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; play.textContent = '▶'; return }
    if (year >= 1800) year = 1600;
    play.textContent = '❚❚';
    timer = setInterval(() => { year += 2; if (year >= 1800) { year = 1800; clearInterval(timer); timer = null; play.textContent = '▶' } slider.value = year; draw() }, 120);
  });
  draw();
  fetch('/assets/europe-land.json').then(r => r.json()).then(m => { M = m; draw() }).catch(() => { mapEl.textContent = '地图没有载入，请刷新重试。' });
};

/* ---------- knowtree：知识树。按领域分列、按时间从上往下，连线表示「建立在谁的基础上」 ----------
   数据：book.tree = {intro, lanes:[{k,n}], nodes:[{id,n,y,yl,lane,who,ch,src,d,from:[id],todo}], note} */
WIDGETS.knowtree = function (el, book) {
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = book.tree, L = T.lanes, N = T.nodes.slice().sort((a, b) => a.y - b.y), byId = {};
  N.forEach(n => byId[n.id] = n);
  const kids = {}; N.forEach(n => n.from.forEach(f => (kids[f] = kids[f] || []).push(n.id)));
  // 排行：同一行的年份相差不超过 5 年、领域不重复；子节点一定在所有父节点下面
  let row = -1, rowY = -1e9, used = new Set();
  N.forEach(n => {
    const minR = Math.max(-1, ...n.from.map(f => byId[f].r)) + 1;
    if (row < minR || n.y - rowY > 5 || used.has(n.lane)) { row = Math.max(row + 1, minR); rowY = n.y; used = new Set() }
    n.r = row; used.add(n.lane);
  });
  const rows = row + 1, chName = id => (book.chapters.find(c => c.id == id) || {}).no || '';
  const DEF = { ast: '#6f8aa3', phy: '#b08d57', math: '#7f9a78', opt: '#b47c70', bio: '#9583ad' }, LC = {};
  L.forEach((l, i) => LC[l.k] = l.c || DEF[l.k] || ['#6f8aa3', '#b08d57', '#7f9a78', '#b47c70'][i % 4]);
  el.innerHTML = `<p class="kt-help">线的颜色＝影响来自哪个领域，箭头指向被影响的理论。点一个理论，它的来龙去脉会亮起来，下方列出完整路径。</p><div class="kt-lanes">${L.map(l => `<b style="color:${LC[l.k]}">${esc(l.n)}</b>`).join('')}</div><div class="kt"><svg class="kt-e" aria-hidden="true"></svg>${N.map(n => `<button class="kt-n ${n.todo ? 'todo' : ''}" data-id="${n.id}"><b>${esc(n.n)}</b><small>${esc(n.yl)}</small></button>`).join('')}${Array.from({ length: rows }, (_, i) => { const y = N.find(n => n.r == i).y; return `<i class="kt-y" style="--r:${i}">${y < 1000 ? '古代' : y >= 1790 ? '' : y}</i>` }).join('')}</div><div class="kt-det"></div><p class="src">${esc(T.note || '')}</p>`;
  const box = el.querySelector('.kt'), svg = el.querySelector('.kt-e'), det = el.querySelector('.kt-det');
  let sel = 'princ', RH = 72, G = 34;
  const lineage = id => { const up = new Set([id]), dn = new Set([id]);
    const u = i => byId[i].from.forEach(f => { if (!up.has(f)) { up.add(f); u(f) } }), d = i => (kids[i] || []).forEach(k => { if (!dn.has(k)) { dn.add(k); d(k) } });
    u(id); d(id); return { up, dn } };
  function layout() {
    const W = box.clientWidth, lw = (W - G) / L.length; RH = W < 520 ? 66 : 72;
    box.style.height = rows * RH + 'px';
    el.querySelector('.kt-lanes').style.paddingLeft = G + 'px';
    const pos = {};
    N.forEach(n => { const li = L.findIndex(l => l.k == n.lane), x = G + li * lw + 3, y = n.r * RH + 6, w = lw - 6, h = RH - 16;
      pos[n.id] = { x, y, w, h }; const b = box.querySelector(`[data-id="${n.id}"]`); Object.assign(b.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' }) });
    box.querySelectorAll('.kt-y').forEach(e => e.style.top = (+e.style.getPropertyValue('--r') * RH + RH / 2 - 14) + 'px');
    svg.setAttribute('viewBox', `0 0 ${W} ${rows * RH}`);
    const { up, dn } = lineage(sel);
    const defs = `<defs>${L.map(l => `<marker id="kta-${l.k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9z" fill="${LC[l.k]}"/></marker>`).join('')}</defs>`;
    const edges = N.flatMap(n => n.from.map(f => { const a = pos[f], b = pos[n.id], x1 = a.x + a.w / 2, y1 = a.y + a.h, x2 = b.x + b.w / 2, y2 = b.y - 2, m = (y1 + y2) / 2;
      const on = (up.has(f) && up.has(n.id)) || (dn.has(f) && dn.has(n.id)), lane = byId[f].lane;
      return { on, h: `<path class="${on ? 'on' : ''} ${n.todo ? 'todo' : ''}" stroke="${LC[lane]}" ${on ? `marker-end="url(#kta-${lane})"` : ''} d="M${x1},${y1} C${x1},${m} ${x2},${m} ${x2},${y2}"/>` } }));
    svg.innerHTML = defs + edges.filter(e => !e.on).map(e => e.h).join('') + edges.filter(e => e.on).map(e => e.h).join('');
    box.querySelectorAll('.kt-n').forEach(b => { const id = b.dataset.id; b.style.borderTopColor = LC[byId[id].lane]; b.classList.toggle('sel', id == sel); b.classList.toggle('dim', !up.has(id) && !dn.has(id)) });
  }
  function detail() {
    const n = byId[sel], chip = id => `<button class="sm-p" data-id="${id}">${esc(byId[id].n)}</button>`, k = kids[sel] || [];
    det.innerHTML = `<h4>${esc(n.n)}<span class="tg ${n.src == 'sp' ? 'sp' : 'bk'}">${n.src == 'sp' ? '补充' : '书中'}</span><small>${esc(n.yl)} · ${esc(n.who)} · ${esc(chName(n.ch))}</small></h4><p>${esc(n.d)}</p>
      ${pathRows()}
      ${n.from.length ? `<h5>直接建立在</h5><div class="sm-ps">${n.from.map(chip).join('')}</div>` : ''}${k.length ? `<h5>直接引出了</h5><div class="sm-ps">${k.map(chip).join('')}</div>` : ''}`;
  }
  function pathRows() {
    const { up, dn } = lineage(sel), sortY = a => [...a].filter(i => i != sel).sort((p, q) => byId[p].y - byId[q].y);
    const step = id => `<button class="kt-step" data-id="${id}" style="--c:${LC[byId[id].lane]}">${esc(byId[id].n)}</button>`;
    const me = `<b class="kt-me" style="--c:${LC[byId[sel].lane]}">${esc(byId[sel].n)}</b>`;
    const ups = sortY(up), dns = sortY(dn);
    if (!ups.length && !dns.length) return '';
    return `<h5>影响路径（按时间）</h5><div class="kt-path">${ups.map(step).join('<i>→</i>')}${ups.length ? '<i>→</i>' : ''}${me}${dns.length ? '<i>→</i>' : ''}${dns.map(step).join('<i>→</i>')}</div>`;
  }
  function pick(id) { sel = id; layout(); detail() }
  el.addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) { pick(b.dataset.id); if (b.closest('.kt-det')) box.querySelector(`[data-id="${sel}"]`).scrollIntoView({ block: 'center', behavior: 'smooth' }) } });
  new ResizeObserver(layout).observe(box);
  pick(sel);
};
