# FuckClaude

Claude 账号限制的独立公开档案。首批数据来自 V2EX、Reddit、GitHub 和 X 的第一手公开自述。

## 本地预览

运行 `python3 -m http.server 8097`，打开 <http://127.0.0.1:8097/>。

## 部署

初版使用 GitHub Pages。发布仓库后，在 Settings → Pages 的 Build and deployment 中选择 GitHub Actions。推送到 `main` 或手动运行 Deploy archive to GitHub Pages 工作流即可更新。产物只有 HTML、CSS 和 JavaScript，使用相对路径，支持 GitHub Pages 项目子路径与自定义域名。

如果之后需要带审核队列的在线投稿、数据库或逐次 PR 的预览环境，可以将同一套静态文件部署到 Vercel，再按需要添加服务端功能。

## 维护案例

在 `cases.js` 增补记录时，使用首次发帖日期，保留第一手原帖链接。对照来源上的后续，将事件类型和结果分别记录。转载关联回同一案例。地区只填写发帖人公开自述的事发所在地。暂停与恢复发生在同一账号时，更新同一记录。人工复核公开条目，避免收录账号邮箱、订单号、证件、截图和未经同意的头像。页面的投稿工具只生成可复制文本。
