# 怪兽修心所 Monstery 官网

零依赖的静态网站：不用装任何 npm 包，只需要 Node.js 18 以上。

## 本地运行

```bash
npm run dev        # 构建并启动预览：http://localhost:4321 ，改文件会自动重新构建
npm run build      # 只构建，产物在 dist/
```

## 目录结构

```
site.config.json        网站设置：名字、简介、社交账号、订阅、统计
content/monsters/       怪兽图鉴，一只怪兽一个 .md 文件
content/quiz.json       测试题库
public/                 原样复制到网站根目录的文件（样式、脚本、图片、favicon）
lib/                    页面模板、怪兽形象生成器、Markdown 解析
build.mjs / serve.mjs   构建脚本和本地预览服务器
```

## 日常更新

**新增一只怪兽**：复制 `content/monsters/_template.md`，改名为 `006-xxx.md`，填好字段和正文。`eyes`、`mouth`、`color` 决定它的长相（可选值写在模板里）。文件名的数字决定排列顺序；写 `draft: true` 可以先不发布。

**让新怪兽进入测试**：在 `content/quiz.json` 里，把某些选项的 `monster` 改成新怪兽的 slug，或者新增题目。尽量让每只怪兽被选项指向的次数差不多，结果才均衡。构建时会检查题库有没有写错 slug。

**填社交账号**：在 `site.config.json` 的 `social` 里填上链接，没填的会显示"即将开通"。

**所长照片**：把照片放到 `public/images/`，在 `author.avatar` 里写 `/images/文件名.jpg`。

## 邮件订阅与公众号

- 去 [Buttondown](https://buttondown.com) 注册，把用户名填到 `newsletter.username`，订阅表单会自动出现。
- 国内用户更习惯微信：把公众号二维码放到 `public/images/`，在 `wechat.qr` 里填路径，`wechat.name` 填公众号名称。

## 访问统计（可选）

- Umami：填 `analytics.umamiSrc` 和 `analytics.umamiWebsiteId`
- 百度统计：填 `analytics.baiduId`（统计代码里 `hm.js?` 后面那一串）

## 部署

当前使用 Cloudflare Workers 托管静态资源，并已连接 GitHub 仓库：

- 构建命令：`npm run build`
- 部署命令：`npx wrangler deploy`
- 发布目录：`dist/`（由 `wrangler.jsonc` 配置）
- 正式地址：https://monsteryme.com

每次推送到 `main` 分支都会自动构建并部署。

也可以部署到其他平台：

| 平台 | 构建命令 | 输出目录 |
|---|---|---|
| Vercel | `npm run build` | `dist` |
| Netlify | `npm run build` | `dist` |

部署好以后在平台里绑定你的域名，并把 `site.config.json` 里的 `url` 改成正式域名（会用于 sitemap 和分享链接）。
如果网站放在子路径下（比如 `example.com/monstery/`），把 `basePath` 设为 `/monstery`。

> 服务器放在中国大陆需要 ICP 备案；上面这些海外平台不需要，但国内访问速度会慢一些。

## 测试的隐私

测试的答题和计分全部在访客的浏览器里完成，不会上传任何答案。分享链接只带结果（`/quiz/#result=怪兽名`）。
