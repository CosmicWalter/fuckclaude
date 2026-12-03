# FuckClaude

一座借用《2001：太空漫游》黑碑意象的戏仿网站。碑面使用 [inter-faces](https://github.com/cjdowner/interfaces) 的真人头像素材，墓志铭以虚构账号的口吻调侃封号、扣款和客服循环。

## 本地预览

运行 `python3 -m http.server 8097`，打开 <http://127.0.0.1:8097/>。

要预览发布产物，先运行 `npm ci` 和 `npm run build`，再运行 `python3 -m http.server 8097 --directory public`。

## 更新与部署

超度账号数是戏仿计数，用固定种子按不等间隔和幅度跳涨。首页可持续加载碑墙，墓志铭索引保留最近 168 条，碑墙直达链接持续可用。每块碑的献花凭据只记录在当前浏览器。真实悼念人数从 12,006 起算，首次献花经 [Abacus](https://v2.jasoncameron.dev/abacus/) 计入共享总数，同一浏览器不重复计数。打开、刷新和查看当前计数只读取，不会增计。系统开启「减少动态效果」时跳过动画。

中文与英文共用页面，根据浏览器首选语言自动选择。导航可手动切换，直达链接也接受 `?lang=zh` 或 `?lang=en`。英文展示字体为 Instrument Serif，界面等宽字体为 IBM Plex Mono，中文标题使用系统宋体。仓库附有两份字体授权文件。

推送至 `main` 后，由 GitHub Actions 压缩打包并更新 GitHub Pages。前 250 块碑穿插 150 枚开发者风格头像和 100 张肖像素材，后半张肖像图集只在继续翻阅时加载，接下来的头像按种子生成。仅绘制可视区域附近的程序头像。文案存于 `memorial.js`，早期公开记录及旧访客链接由 `cases.js` 保留。
