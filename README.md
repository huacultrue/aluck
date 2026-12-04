# 幸运A · aluck.cn

传统命理娱乐项目：网站 + 微信小程序，纯前端/纯本地计算，无后端。

## 目录
- `aluck/` —— 网站（静态三页：首页 / 紫微斗数 / 小六壬）。Vercel 部署时 **Root Directory 设为 `aluck`**，Framework 选 Other。
- `aluck-miniprogram/` —— 微信小程序（纯本地包，零网络请求，无需备案域名）。用微信开发者工具导入该目录。

## 部署
### 网站（Vercel）
1. 本仓库导入 Vercel → Add New Project
2. Root Directory: `aluck`；Framework Preset: Other；构建命令留空
3. Settings → Domains 绑定 aluck.cn（按提示加 DNS 记录）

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
