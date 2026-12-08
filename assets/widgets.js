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
