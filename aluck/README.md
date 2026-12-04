# 幸运A · aluck.cn

传统命理娱乐站点（纯静态，无后端）：紫微斗数命盘详解 + 小六壬速断。

## 页面
- `index.html` —— 首页（双入口）
- `ziwei.html` —— 紫微斗数排盘解盘（一~四章免费；五~八章 ¥1.99 解锁）
- `xiaoliuren.html` —— 小六壬速断（¥1.99 / 次）
- `knowledge.js` —— 断语库（通俗白话版）
- `iztro.min.js` —— 排盘引擎（SylarLong/iztro v2.6.5，MIT）

## GitHub + Vercel 部署
1. 新建 GitHub 仓库（如 `aluck`），把本目录全部文件推送上去：
   ```bash
   git init && git add -A && git commit -m "aluck site"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/aluck.git
   git push -u origin main
   ```
2. 打开 [vercel.com](https://vercel.com) → Add New → Project → 导入该仓库。
3. Framework Preset 选 **Other**（纯静态，无需构建命令），Output Directory 留空（根目录即站点）。
4. Deploy 后在 Project Settings → Domains 绑定 `aluck.cn`（按提示在域名商处加 CNAME/A 记录）。

> 已附 `vercel.json`（cleanUrls）。全站约 0.6 MB，远低于 Vercel 静态资源限制。

## 支付接入（待办）
当前「立即解锁 / 支付解锁」为演示按钮（测试版可免付费查看）。
正式上线需接入微信支付 / 支付宝：
- 方案A（推荐，免后端）：使用微信支付「 Native 码 / JSAPI 」或支付宝「当面付」静态二维码 + 轮询核销，需商户号；
- 方案B：接 Stripe / Lemon Squeezy 等海外通道（支持支付宝），需一个 serverless function 做 webhook 核销。
解锁状态目前仅存于页面会话，接入支付后建议改为 localStorage 记录订单号。

## 广告变现（免费模式）
广告位系统见 `ads.js`，三个位置：首页横幅位、紫微报告尾部位、小六壬结果尾部位。
- **自招商（现在就能用）**：默认渲染"广告位招商"占位卡；接单后把 `ads.js` 里对应 slot 改为
  `{ type:'custom', title:'...', desc:'...', url:'...', image:'...' }` 即可，无需改页面。
- **Google AdSense**：过审后填 `adsenseClient`（ca-pub-…），slot 改 `{ type:'adsense', adsenseSlot:'...' }`。注意大陆网络加载不出谷歌广告，仅海外流量有效。
- **百度联盟**：需网站 ICP 备案；备案后按联盟文档把渲染片段接入（slot 改 `{ type:'baidu' }` 自行扩展）。
- **微信小程序流量主**（推荐主线）：小程序累计独立访客 ≥1000 可开通微信原生广告，国内个人开发者最稳的广告收入；本站逻辑可平移到小程序。
- **CPS 分销**：淘宝客/京东联盟挂开运书籍、摆件等契合商品，用 custom 槽位即可。

## 数据与署名
- 排盘引擎：[iztro](https://github.com/SylarLong/iztro) v2.6.5（MIT）
- 部分星曜断语挖自「紫微斗数开源解读数据集 v4.0」（67.5 万命盘 × 13 维，[Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu)），依 **CC BY 4.0** 使用并在此注明出处；数据集下载见其 Release `v4.0-13d`。
- 倪海厦《天纪》原话引用不在该数据集授权范围内，本站不直接转载原话，仅使用改写后的白话断语。

## 免责声明
本站内容属传统民俗文化，仅供娱乐参考，不作人生决策依据。
