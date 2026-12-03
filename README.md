# FuckClaude

一座借用《2001：太空漫游》黑碑意象的戏仿网站。碑面使用 [inter-faces](https://github.com/cjdowner/interfaces) 的真人头像素材，墓志铭以虚构账号的口吻调侃封号、扣款和客服循环。

## 本地预览

运行 `python3 -m http.server 8097`，打开 <http://127.0.0.1:8097/>。

## 更新与部署

怨念指数由当前时间推算，每分钟增加。每六小时生成一块碑，墙面与墓志铭页面保留最近 168 条。旧链接仍可访问，供奉 Token 只记录在当前浏览器。

推送至 `main` 后，由 GitHub Actions 更新 GitHub Pages。头像素材汇集在 `wall-portraits.webp`，只用作碑墙的版面配图。文案存于 `memorial.js`，早期公开记录及旧访客链接由 `cases.js` 保留。
