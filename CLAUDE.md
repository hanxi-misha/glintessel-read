# 给 Claude 的说明

这是用户的独立阅读产品（read.glintessel.com）。用户用中文交流，偏好简洁、清晰、莫兰迪配色、留白充足的页面。

## 加一本新书
1. 在 `books/` 下新建 `<slug>/`（书名拼音，小写，用连字符）。
2. 复制 `books/yushi-yipian-guangming/index.html` 作为壳，只改 `<title>`。
3. 写 `book.json`：照现有那本的字段；`chapters` 里有 `file` 的章节才可点开，没有的显示「未读」。
4. 每章写一个 `chN.html` 片段，只用 `docs/components.md` 里的样式；互动图用 `<div data-widget="名字"></div>`，组件写在 `assets/widgets.js`。
5. 在 `books/index.json` 里加一条，`status` 用 reading / done / want。
6. 本地用 `python3 -m http.server` 预览，截图检查后再提交。

## 内容规则
- 网站目前**公开访问**（用户经常分享给别人看），没有登录保护；以后做成独立产品时再加。因此内容按公开发布的标准写。
- 原文来自用户在得到购买的电子书。**不要把原文全文复制进仓库**，只写结构摘要、论证线索和少量注明出处的短句（每句 15 字以内）。
- 出自原书的内容标 `<span class="tg bk">书中</span>`，书外资料标 `<span class="tg sp">补充</span>` 或放进灰绿色背景卡片（`details.bg`）。
- 用户的摘录和感想只在讨论时单独添加，不预留空位。
- 讨论时间注明北京时间。
- 每章的知识库文档另存在 claude.ai 项目「个人网页管理平台搭建」的 `读书/<书名>/` 下。
