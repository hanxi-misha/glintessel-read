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

## 人物索引
`book.json` 的 `people` 数组：`{n 名字, y 生卒, ch 章节 id, t 一句定位, d [贡献…], r 关系}`。每读完一章，把新出场的人物补进去；`chapters` 里 `type: "people"` 的标签会自动生成可搜索的人物页。
