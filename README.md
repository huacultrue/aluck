# 幸运A · aluck.cn

传统命理娱乐项目：网站 + 微信小程序，纯前端/纯本地计算，无后端。

## 目录
- `aluck/` —— 网站（静态三页：首页 / 紫微斗数 / 小六壬 + 配色对比页）。Vercel 部署时 **Root Directory 设为 `aluck`**，Framework 选 Other。
- `aluck-miniprogram/` —— 微信小程序（纯本地包，零网络请求，无需备案域名）。用微信开发者工具导入该目录。
- `shared/` —— 断语库 / 逻辑 / 文案的单一真源，由 `scripts/build.js` 同步到网站与小程序两端。
- `scripts/` —— `build.js`（生成同步）、`theme-assets.js`（按配色生成插图）。
- `tests/run.js` —— 40 项零依赖回归测试。

## 配色系统
`aluck/theme.css` 是配色单一真源，共 5 套：宣纸墨韵（默认）、远山黛蓝、松烟暖灰、墨玉极简、晨雾青瓷（旧版对照）。
- 访客可用页面右下角浮层即时切换，选择记在 localStorage。
- 访问 `aluck/theme.html` 可并排对比全部配色。
- 改动配色后运行 `node scripts/theme-assets.js` 重新生成插图。

## 开发
```bash
npm run build:check   # 校验两端生成文件与单一真源一致
npm test              # 40 项回归测试
npm run dev           # 本地预览 http://127.0.0.1:8788
```

## 部署
### 网站（Vercel）
1. 本仓库导入 Vercel → Add New Project
2. Root Directory: `aluck`；Framework Preset: Other；构建命令留空
3. Settings → Domains 绑定 aluck.cn（按提示加 DNS 记录）
4. 每次 push 到 `main` 自动重新部署

### 小程序
见 `aluck-miniprogram/README.md`（导入、提审类目建议、流量主广告接入）。

## 广告变现
- 网站：`aluck/ads.js`（自招商 / AdSense 预留 / 百度联盟预留）
- 小程序：`aluck-miniprogram/lib/config.js`（激励视频解锁详解章，流量主）

## 署名与许可
- 排盘引擎 iztro v2.6.5（MIT）
- 部分断语引自「紫微斗数开源解读数据集 v4.0」（Renhuai123/ziwei-doushu，CC BY 4.0）
- 倪海厦《天纪》体系口径，仅使用改写后的白话断语，不转载原话
- 全部内容仅供娱乐参考，不作人生决策依据


## App（iOS + Android）

跨平台移动端工程位于 `mobile-app/`，使用 Expo / React Native，复用 `aluck-miniprogram/lib/` 中的排盘引擎和共享解读逻辑。开发说明见 [mobile-app/README.md](./mobile-app/README.md)。
