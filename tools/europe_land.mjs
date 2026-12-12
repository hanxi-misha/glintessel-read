// 生成欧洲陆地轮廓（Natural Earth 50m，经 world-atlas 包）→ assets/europe-land.json
// 用 d3-geo 投影并裁剪（能正确处理跨越边界的大陆轮廓）。用法：node tools/europe_land.mjs <node_modules 目录>
import { createRequire } from 'module';
import fs from 'fs';
const nm = process.argv[2] || '/tmp/dm/node_modules';
const require = createRequire(nm + '/');
const d3 = require('d3-geo'), topo = require('topojson-client');
const t = JSON.parse(fs.readFileSync(nm + '/world-atlas/land-50m.json'));
const L0 = -11, L1 = 42, B0 = 35.5, B1 = 67.5, k = Math.cos(52 * Math.PI / 180), W = 680, s = W / ((L1 - L0) * k), H = Math.round((B1 - B0) * s);
const R = 180 / Math.PI;
const proj = d3.geoProjection((l, p) => [l * k, p]).scale(s * R).translate([0, 0]).clipAngle(null);
proj.translate([-L0 * k * s, B1 * s]).clipExtent([[-2, -2], [W + 2, H + 2]]);
const path = d3.geoPath(proj).digits(0);
let d = path(topo.feature(t, t.objects.land));
// 去掉距离太近的点，压缩体积
d = d.replace(/M[^MZ]*Z?/g, seg => { const pts = seg.replace(/[MZ]/g, '').split('L').map(p => p.split(',').map(Number)); const q = []; let last = null;
  for (const p of pts) if (!last || Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) > 2) { q.push(p); last = p }
  return q.length > 3 ? 'M' + q.map(p => p.join(',')).join('L') + 'Z' : '' });
fs.writeFileSync('assets/europe-land.json', JSON.stringify({ w: W, h: H, lon0: L0, lat1: B1, k, s, d }));
console.log(W, H, d.length);
