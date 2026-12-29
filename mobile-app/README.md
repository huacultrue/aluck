# 幸运A App（iOS + Android）

这是 Aluck 的跨平台移动端原型，使用 Expo / React Native。第一版以本地计算为原则，复用仓库中现有的小程序排盘引擎、知识库和白话文案，不重写算法。

## 当前包含
- 首页和底部主导航
- 紫微斗数排盘：阳历 / 农历、闰月、男女命、出生时辰
- 命盘报告：命格总论、性格特质、十二宫详情
- 小六壬：当前时间起课、六宫高亮、三传过程、分类参考
- 设置、本机历史记录（最多 30 条，可恢复、可清空）和传统文化免责声明
- 使用系统分享菜单分享命盘摘要（不附带出生日期）
- 宣纸墨韵配色，适配 iOS 与 Android

## 本地运行
需要 Node.js 22.13 或更新版本。工程使用 Expo SDK 58、React Native 0.88。

```bash
cd mobile-app
npm install
npx expo start
```

## 构建安装包

首次使用 EAS 需要登录 Expo 并将项目关联到自己的 Expo 账号，然后执行：

```bash
npm run build:android:preview
npm run build:ios:preview
```

Android preview profile 输出可侧载安装的 APK；iOS preview 使用内部测试分发。正式商店构建使用 `build:*:production` 脚本。

```
```

## 工程说明
- App.tsx：移动端界面和交互，使用 Safe Area 处理 iPhone 刘海屏与系统手势区域。
- metro.config.js：允许 Metro 访问仓库根目录中的既有模块。
- ../aluck-miniprogram/lib/iztro.min.js：紫微斗数排盘引擎。
- ../aluck-miniprogram/lib/knowledge.js、logic.js、narrative.js：共享断语、逻辑和叙述层。

## 当前版本边界
- 暂无账号体系、后端、云同步、远程分析或支付。
- 排盘和起课在本地完成；当前代码没有上传出生资料的逻辑。
- 广告、支付、历史云端保存需单独评估后再接入。
- 术数内容仅作传统民俗文化娱乐参考，不用于医疗、法律、财务或其他重大决策。

## 后续建议
1. 真机验证阳历、农历、闰月与晚子时。
2. 补齐完整报告章节、流年、大限、四化与术语速查的原生组件展示。
3. 增加本地历史记录、分享命盘卡片、主题切换和无障碍支持。
4. 配置 EAS Build，生成 iOS 与 Android 测试包。
5. 明确账号或跨设备同步需求后，再设计后端和隐私方案。