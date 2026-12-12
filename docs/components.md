# 章节片段可用的样式

全部定义在 `assets/book.css`。章节片段里直接写 HTML。

| 用途 | 写法 |
|---|---|
| 章节标题 | `<div class="head"><h2>第一章 · 标题</h2><span>年代</span></div>` |
| 核心问题 | `<p class="q">核心问题：…</p>` |
| 书中要点框 | `<div class="bq"><b>书中要点</b><span class="tg bk">书中</span><br>…</div>` |
| 小节标题 | `<h3 class="sub">…</h3>` |
| 年份列表 | `<div class="ev2"><div><b>1543</b><p>…</p></div></div>` |
| 人物卡（两列） | `<div class="grid4"><article class="card"><h4>名</h4><span class="yr">年</span><span class="tag">标签</span><p class="one">一句话</p><ul><li>…</li></ul><p class="left"><em>留下的问题：</em>…</p></article></div>` |
| 两栏 | `<div class="two"><div>…</div><div>…</div></div>` |
| 名词—解释行 | `<div class="rows"><div><b>词</b><p>解释</p></div></div>` |
| 折叠背景卡（灰绿） | `<details class="bg"><summary><div><b>标题</b><span>说明</span></div><i aria-hidden="true">＋</i></summary><div class="bgin">…</div></details>` |
| 三格小卡 | `<div class="link3"><div><b>标题</b>正文</div></div>` |
| 阵营卡 | `<div class="camps"><div class="camp uk">…</div><div class="camp fr">…</div></div>` |
| 十字关系图 | `.cross` > `.side` + `.row3`/`.row2` 的 `article.pc` + 中心 `.nc`，每卡用 `dl.gr` 的 `dt.g`「带来」/`dt.r`「结果」 |
| 规律列表 | `<div class="law"><div><span class="n">1</span><div><b>结论</b><p>说明</p></div></div></div>` |
| 延伸阅读卡 | `.xr` > `.stage` + 正文（见第一章） |
| 思维导图（我的梳理） | `<div class="mm"><p class="root">中心问题</p><div class="mmb"><div><b>分支</b><ul><li>…<ul><li>…</li></ul></li></ul></div></div></div>` |
| 导图上方的源头链 | `<div class="mmchain"><div><b>标签</b><span>内容</span></div><i>→</i>…</div>`，手机上自动竖排 |
| 表格（时间线等） | `<table class="tbl"><thead><tr><th>…</th></tr></thead><tbody><tr><td>…</td></tr></tbody></table>` |
| 简牍出土地图 | `<div class="jmap" data-widget="jianmap">` 内含 `.jleg` 图例、`.jfig` 里的 SVG（`g.s[data-i]` 为点）、`.jcap`；配合 `table.tbl.jt` 的 `tr[data-i]`。由 `python3 tools/jianmap.py` 生成 books/qin-mi/jian.html（数据在 tools/jianmap-sites.json） |
| 可放大的图片 | `<figure class="mapimg" data-widget="zoomimg"><a href="大图.jpg"><img src="小图.jpg" alt="…"></a><figcaption>出处</figcaption></figure>`，点开为页面内看图器（滚轮/双指缩放、拖动、Esc 关闭） |
| 我的问题 | `<div class="qs"><div><b>标题</b>问题</div></div>` |

互动组件：`orbit`（行星轨道）、`voyage`（大航海航线图）、`duo-uk-fr`（1640—1730 英法对照轴）。

## 人物与时间（人物数据只有一份）
`book.json` 的 `persons` 数组，每人一条：`{n 名字, a 生年, b 卒年, ch [出现的章节 id…，第一个决定分组], t 一句定位, role 时间线上的短标签, camp [阵营键…], d [贡献…], e [[年份, 事件]…], rel 关系}`。
`camps` 是阵营键到显示名的对照（london、paris、basel、berlin、petersburg、sweden、italy、china、other）。
`chapters` 里 `type: "persons"` 的标签（导读）会生成一页，可切换「按时间」（时间轴，`timeline` 里设 from/to/ticks/selected/intro）和「按人物」（可搜索的卡片）。每次复述后只改 `persons`，两种看法同时更新。旧链接 `#people` 会自动跳到这一页。

### 欧洲学术版图（`scholar-map`）
「人物与时间」页的第三个视图（book.json 有 `academies` 时出现），也可单独用 `<div data-widget="scholar-map"></div>`。
- `academies`：`{k, n, city, lon, lat, y, note}`，`k` 和人物的 `camp` 对应；`y` 是成立年，之前画成虚线空心圆。
- `routes`：`{k, n, from, lon, lat, a, b, note}`，远征路线；人物 `mv` 里写这个 `k` 就算在远征队里。
- 人物某年在哪里：有 `mv`（`[[年份, 地点k], …]`）取不晚于该年的最后一条，否则取 `camp` 第一个；只算在世的人。
- 底图 `assets/europe-land.json` 由 `node tools/europe_land.mjs <node_modules>` 生成（需 world-atlas、d3-geo、topojson-client）。

### 知识树（`knowtree`，章节 `type:"tree"`）
book.json 里的 `tree`：`lanes` 是分列（领域），`nodes` 每条 `{id, n, y, yl, lane, who, ch, src, d, from, todo}`。
- `n` 尽量 ≤5 个字（手机上一格很窄），完整说法写进 `d`；`yl` 是显示的年份文字，`y` 只用来排序。
- `from` 填它建立在哪些理论之上（id），画成连线；`src:"sp"` 标「补充」，否则标「书中」；`todo:true` 画成虚线框，表示书中提到、还没读到。
- 新读到的理论直接往 `nodes` 里加，行会自动重排。
