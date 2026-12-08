# Glintessel 阅读

read.glintessel.com：书架 + 每本书的读书笔记与共读计划。纯静态网站，没有构建步骤，由 Cloudflare Pages 直接发布本仓库。

## 目录

```
index.html                 书架首页，读取 books/index.json
assets/book.css            全站样式（莫兰迪配色）
assets/book.js             读书笔记模板：读 book.json，生成计划、时间线和章节标签
assets/widgets.js          互动组件（轨道动画、航线图、英法对照轴……）
books/index.json           书架上的书
books/<slug>/index.html    每本书的页面壳（复制即可）
books/<slug>/book.json     这本书的数据：信息、章节、阅读计划、人物时间线
books/<slug>/chN.html      每一章的笔记内容片段
docs/                      写作和组件说明
```

## 本地预览

```
python3 -m http.server 8000
```
打开 http://localhost:8000 。页面用 fetch 读数据，直接双击 html 文件打不开。

## 部署

Cloudflare Pages 连接本仓库，构建命令留空，输出目录 `/`。推送到 main 后自动上线。
