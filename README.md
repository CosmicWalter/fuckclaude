# 账号已超度 · FuckClaude

> Claude 负责封号。我们负责刻碑。

一个围绕 **Anthropic Claude 账号封号、申诉与客服** 的独立黑色幽默网站。把《2001：太空漫游》的黑碑立进荒原，给停用账号留一朵花，然后听听它们的最后一句话。

[进入哀悼墙](https://cosmicwalter.github.io/fuckclaude/) · [English](https://cosmicwalter.github.io/fuckclaude/en/) · [Claude 封号与申诉记录](https://cosmicwalter.github.io/fuckclaude/zh/claude-account-suspension.html)

[![黑碑首页，真人头像和像素图标交错排列](docs/wall.jpg)](https://cosmicwalter.github.io/fuckclaude/)

## 点一块碑，或被拉去打卡

- **献花。** 你点过的铭牌会收到一朵花，再翻到墓志铭。同一浏览器的首次献花计入共享悼念人数。
- **随便挖一块。** 80 条双语原稿搭配附言，组成 720 种文案。同一块碑的遗言刷新后仍是同一条。
- **达里奥返岗计划。** 随机碰上卡点打卡、报销迷宫、接工牌或强制培训。点「下一批」有 16% 的概率插播，献花时是 9%。玩完或跳过都会继续原操作。

[![达里奥返岗计划里的报销迷宫](docs/arcade.jpg)](https://cosmicwalter.github.io/fuckclaude/#shift-arcade)

> 「已分配工位。下一个会议讨论如何减少会议。」

[公开记录](https://cosmicwalter.github.io/fuckclaude/zh/claude-account-suspension.html)汇总 Claude 用户自述的账号停用、身份核验、申诉和退款问题，并附 Anthropic 官方说明。碑墙文案和持续跳动的超度账号数属于戏仿。

## 本地运行

```sh
npm ci
npm run build
python3 -m http.server 8097 --directory public
```

打开 <http://127.0.0.1:8097/>。推送到 `main` 后，GitHub Actions 会构建并部署到 GitHub Pages。构建同时输出可直接抓取的[中文](https://cosmicwalter.github.io/fuckclaude/zh/)和[英文](https://cosmicwalter.github.io/fuckclaude/en/)页面，以及 [sitemap.xml](https://cosmicwalter.github.io/fuckclaude/sitemap.xml)。

头像来自 [inter-faces](https://github.com/cjdowner/interfaces) 和种子生成图案。返岗计划的肖像与标志署名见[素材页](https://cosmicwalter.github.io/fuckclaude/game-art/credits.html)。共享悼念人数由 [Abacus](https://v2.jasoncameron.dev/abacus/) 存储。
