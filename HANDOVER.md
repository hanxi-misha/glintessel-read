# 移交说明：read.glintessel.com 读书笔记网站

写给接手的 AI 助手（2026-12-15，由 Claude 移交）。请先通读本文件，再读 `CLAUDE.md`（加书步骤）和 `docs/components.md`（可用样式）。三份文件有冲突时，以本文件为准。

## 一、用户和工作方式

- 用户用中文交流，偏好简洁、清晰；页面要莫兰迪配色、留白充足，**手机上好看**。
- 用户参加读书会，每月读几本书。读完一部分后，**口头复述**（语音转文字，错字多，请按上下文理解）。你的工作如下：
  1. 理解复述，指出明显的误识和事实错误（人名、年份、因果关系），用「更正」列出。
  2. 把复述整理成思维导图，写进对应章节的 HTML 文件。
  3. 更新人物、知识树（如该书有）和书架进度。
  4. 提交到 GitHub `main` 分支；Cloudflare 会自动部署，一两分钟后生效。
  5. 告诉用户在哪个页面能看到。
- 用户追问背景知识（人物、地名、同时代历史）时，回答要有依据。新研究和书中说法不同时，要说明不同在哪里。
- **只有用户说「加上」的内容才放进网站**，否则只在对话里回答。
- 用户的感想由用户自己写，**不要预先替用户写**，等写完再给意见。
- 用户喜欢结合同时代的政治和历史背景来读书。读书的目的是弄懂作者的论证、全书结构和写作目的。
- 讨论和读书会时间一律注明**北京时间**。

## 二、内容规则（网站公开访问）

- 原书是用户在「得到」购买的电子书。**不要把原文成段复制进仓库**，只写结构摘要、论证线索，以及少量注明出处的短引文（每句 15 字以内）。
- 出自原书的内容标 `<span class="tg bk">书中</span>`；书外资料标 `<span class="tg sp">补充</span>`，尽量附出处链接，或放进灰绿色折叠背景卡 `details.bg`。
- 书中说法和可靠史料对不上时，写进该章末尾的「和其他史料对不上的几处」卡片，附出处链接。
- 你读不到用户的得到电子书，所以无法替用户核对原文。整理时，拿不准的地方请标出来，请用户对照原书确认，不要编造细节。

## 三、仓库结构

```
index.html            书架首页（读 books/index.json）
books/index.json      书架：每本书的 status、progress（如「读完第三章」）、chaptersDone、chaptersTotal
books/<slug>/
  index.html          壳页面，不用改
  book.json           本书的章节列表、阅读计划、人物、知识树等数据
  chN.html            每章一个 HTML 片段（只写片段，不写 <html><body>）
assets/book.css       全部样式
assets/book.js        载入章节片段
assets/widgets.js     互动组件（data-widget="名字"）
docs/components.md    可用样式清单（写 HTML 前必读）
tools/                生成地图等的脚本，日常不用
```

- 章节要能点开，必须在 `book.json` 的 `chapters` 里给该章加 `"file": "chN.html"`；没有 `file` 的章节显示「未读」。
- **`book.json` 是 JSON，少一个逗号或引号，整本书的页面就打不开。** 改完请验证 JSON 是否合法，提交后打开网页看一眼。

## 四、思维导图的写法

参考现成的 `books/yushi-yipian-guangming/ch3.html`，照着它的结构写：

```html
<div class="head"><h2>第四章 · 激变</h2><span>读书会日期</span></div>
<p class="q">核心问题：……</p>

<h3 class="sub">我的思维导图</h3>
<p style="margin:6px 0 0;font-size:13px;color:var(--mute)">12/xx 口头复述，整理后放在这里。</p>
<div class="mm">
  <p class="root">中心问题或本章主题</p>
  <div class="mmb">
    <div><b>分支名</b><ul>
      <li>要点<ul>
        <li>下一级要点</li>
      </ul></li>
    </ul></div>
    <div><b>另一个分支</b><ul>…</ul></div>
  </div>
</div>

<details class="bg"><summary><div><b>背景知识 · 标题</b><span>一句说明</span></div><i aria-hidden="true">＋</i></summary>
  <div class="bgin"><p>……<span class="tg sp">补充</span> <a href="出处">来源</a></p></div>
</details>
```

- 每次复述后，在对应分支里**追加**，不要推倒重写。
- 页面上方的说明行要更新到「已读到哪里」。
- 用户的复述按「分支 → 要点 → 细节」整理，一句一条，用自己的话写。

## 五、每本书的现状（截至 2026-12-15）

### 《于是一片光明》汪有（`yushi-yipian-guangming`）

- 第一、二、三章已完成。书架为「读完第三章」，`chaptersDone: 3`。
- 下一步是**第四章「激变」**：还没有 `ch4.html`。新建时，在 `book.json` 的 `chapters` 里给 ch4 加 `"file": "ch4.html"`，章节颜色已设为 `#b07d6e`。
- 第四章开头讲拉普拉斯、拉格朗日在大革命后重建法国科学院和高等教育（高师、综合理工，蒙日、傅里叶、安培、卡诺、菲涅耳、泊松、柯西），还有拉普拉斯的《宇宙体系论》、星云假说和「拉普拉斯妖」。
- 本书有两个导读页，复述后也要更新：
  - **人物与时间**：`book.json` 的 `persons`，每人一条 `{n, a 生年, b 卒年, ch:["ch4"], t 一句定位, role, camp:[...], d:[贡献], e:[[年份,事件]], rel}`。`camp` 可选 london、paris、basel、berlin、petersburg、sweden、italy、china、other。
  - **知识树**：`book.json` 的 `tree.nodes`，每条 `{id, n(≤5字), y, yl, lane, who, ch, src:"bk"或"sp", d, from:[上游id], todo:false}`。`lane` 可选 ast 天文、phy 物理、math 数学、opt 光学、chem 化学、bio 生命。
- 第三章的「和其他史料对不上的几处」卡片里已有多条书外核对，可以照这个格式继续。
- 未完成：七桥问题的演示视频，用户打算自己配音后放进第三章「七桥问题」条目旁。视频文件不在仓库里，由用户提供。

### 《什么是最好的教育》肯·罗宾逊（`shenme-shi-zuihao-de-jiaoyu`）

- 有全书地图（`map.html`）和第五章（`ch5.html`）。书架为「读到第五章」。
- 其余章节没有文件，按需新建。

### 《秦谜》李开元（`qin-mi`）

- 有「四大案」导读（`map.html`）、第二案（`c2.html`）、第三案（`c3.html`）、全国简牍出土地图（`jian.html`）。书架为「读完第三案」。
- 下一步是**第四案「秦始皇的后宫谜团」**：还没有 `c4.html`，章节 id 是 `c4`。
- 读书会线上讨论在 12/18、12/25 周五 12:00—13:00（北京时间）。
- 已在对话里讨论过、尚未上网站的内容：作者凭什么推断始皇原倾向胡亥、临终又改回扶苏；沙丘遗诏（「以兵属蒙恬，与丧会咸阳而葬」）的史料来源；北大汉简《赵正书》与《史记》的分歧。用户说「加上」再放。

## 六、提交注意

- 一次只改一处，提交说明用中文写清楚改了什么，例如「第四章：新增拉普拉斯重建科学院分支」。
- 不要把截图、临时文件提交进仓库。
- 不要改 `assets/` 里的 JS 和 CSS，除非用户明确要求新样式或新组件。
- 改完告诉用户页面地址，例如 https://read.glintessel.com/books/yushi-yipian-guangming/#ch4
