# 幸运A App（iOS + Android）

这是 Aluck 的跨平台移动端原型，使用 Expo / React Native。第一版以本地计算为原则，复用仓库中现有的小程序排盘引擎、知识库和白话文案，不重写算法。

## 当前包含
- 首页和底部主导航
- 紫微斗数排盘：阳历 / 农历、闰月、男女命、出生时辰
- 命盘报告：十二宫、格局、四化、大限、详解章节、流年和术语速查
- 报告章节按 Aluck 原产品逻辑区分免费章与详解章；preview 内测包通过环境开关开放详解，production 包默认锁定待接支付服务
- 小六壬：当前时间起课、六宫高亮、三传过程、分类参考
- 设置、本机历史记录（最多 30 条，可恢复、可清空）和传统文化免责声明
- 使用系统分享菜单分享命盘摘要（不附带出生日期）
- 幸运A 品牌图标（1024×1024），原生启动画面
- 宣纸墨韵配色，适配 iOS 与 Android

## 本地运行
需要 Node.js 22.13 或更新版本。工程使用 Expo SDK 58.1.5、React Native 0.88.2。

```bash
cd mobile-app
npm install
npx expo start
```

### iPhone 内测（无 Apple 开发者账号：Expo Go）
1. 在 iPhone 上安装 Expo Go。
2. 电脑与手机连同一 Wi-Fi 时运行 `npx expo start`，用 iPhone 相机扫终端二维码即可在 Expo Go 中打开；不在同一网络时运行 `npm run start:tunnel`。
3. 开发模式（Expo Go）默认开放详解章，与 preview 内测包一致；production 包仍默认锁定。
4. Expo Go 是预览容器，不是独立安装包：关闭开发服务后无法离线独立运行。将来注册 Apple Developer Program（年费）后，可切换到 EAS/TestFlight 内测与 App Store 上架，bundleId 已预置为 `cn.aluck.app`。

## 构建安装包

首次使用 EAS 需要登录 Expo 并将项目关联到自己的 Expo 账号，然后执行：

```bash
npm run build:android:preview
npm run build:ios:preview
npm run build:ios:simulator
```

Android preview profile 输出可侧载安装的 APK；iOS preview 使用内部测试分发（需要 Apple Developer 签名配置）。`build:ios:simulator` 输出用于 iOS 模拟器的包，不需要真机分发证书。正式商店构建使用 `build:*:production` 脚本。所有 preview profile 会设置 `EXPO_PUBLIC_PREVIEW_MODE=true`，production profile 设为 `false`。


## 工程说明
- App.tsx：移动端界面和交互，使用 Safe Area 处理 iPhone 刘海屏与系统手势区域。
- metro.config.js：允许 Metro 访问仓库根目录中的既有模块。
- ../aluck-miniprogram/lib/iztro.min.js：紫微斗数排盘引擎。
- ../aluck-miniprogram/lib/knowledge.js、logic.js、narrative.js：共享断语、逻辑和叙述层。

## 当前版本边界
- 暂无账号体系、后端、云同步、远程分析或支付；生产包详解章保持锁定，不会伪造支付成功。
- 排盘和起课在本地完成；出生资料及历史记录不会上传。
- 历史记录保存在设备应用存储空间；卸载或清除应用数据可能删除记录。
- 术数内容仅作传统民俗文化娱乐参考，不用于医疗、法律、财务或其他重大决策。

## 下一阶段
1. Android 用 preview APK 侧载内测；iPhone 先用 Expo Go 预览，注册 Apple 开发者账号后再生成 TestFlight 内测包，并在真实设备验证日期与界面。
2. 根据真实设备测试结果完善命盘分享卡片、主题切换和无障碍体验。
3. 单独接入合规的支付/广告服务后，再打开 production 详解章。