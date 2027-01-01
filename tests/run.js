#!/usr/bin/env node
/**
 * 幸运A · 回归测试
 * 用 Node 内置 assert，零依赖。运行：node tests/run.js
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..');
let passed = 0, failed = 0;
function test(name, fn) {
  try { fn(); console.log('  ✓ ' + name); passed++; }
  catch (e) { console.error('  ✗ ' + name + '\n    ' + e.message); failed++; }
}

// 让 iztro 在 Node 里可用（UMD 依赖 self）
global.self = global;
const iztro = require(path.join(ROOT, 'aluck-miniprogram/lib/iztro.min.js'));
const logic = require(path.join(ROOT, 'aluck-miniprogram/lib/logic.js'));
const knowledge = require(path.join(ROOT, 'aluck-miniprogram/lib/knowledge.js'));
const report = require(path.join(ROOT, 'aluck-miniprogram/lib/report.js'));

console.log('\n[1] 天干地支换算（修 bug 的核心）');
test('2026 = 丙午年', () => assert.deepStrictEqual(logic.ganzhiOfYear(2026), {gan:'丙', zhi:'午', label:'丙午'}));
test('1984 = 甲子年（基准）', () => assert.strictEqual(logic.ganzhiOfYear(1984).label, '甲子'));
test('2024 = 甲辰年', () => assert.strictEqual(logic.ganzhiOfYear(2024).label, '甲辰'));
test('1900 = 庚子年', () => assert.strictEqual(logic.ganzhiOfYear(1900).label, '庚子'));
test('负数年份取模正确', () => assert.strictEqual(logic.ganzhiOfYear(0).label, '庚申'));
test('报告中流年干支与共享逻辑一致（当年）', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const built = report.buildReport(chart, 1990);
  const nowY = new Date().getFullYear();
  const gz = logic.ganzhiOfYear(nowY).label;
  assert.ok(built.paidHtml.includes(nowY + ' ' + gz + '年'), 'paidHtml 应含 ' + nowY + ' ' + gz + '年');
});

console.log('\n[2] 晚子时农历换日');
function lunarForHour(h) {
  const ds = '2026-12-09';
  const idx = h === 23 ? 12 : Math.floor((h + 1) / 2);
  return iztro.astro.bySolar(ds, idx, '男').lunarDate;
}
test('早子时(0点) = 冬月初一', () => assert.strictEqual(lunarForHour(0), '二〇二六年冬月初一'));
test('晚子时(23点) 换日到冬月初二', () => assert.strictEqual(lunarForHour(23), '二〇二六年冬月初二'));
test('小六壬时辰序号：23点归子(1)', () => {
  const hourNumOf = h => Math.floor(((h + 1) % 24) / 2) + 1;
  assert.strictEqual(hourNumOf(23), 1);
  assert.strictEqual(hourNumOf(0), 1);
  assert.strictEqual(hourNumOf(1), 2);
});

console.log('\n[3] 知识库完整性');
test('14 颗主星都有白话解释与领域短语', () => {
  const stars = ['紫微','天机','太阳','武曲','天同','廉贞','天府','太阴','贪狼','巨门','天相','天梁','七杀','破军'];
  stars.forEach(s => {
    assert.ok(knowledge.starNature[s], s + ' 缺 starNature');
    assert.ok(knowledge.starCore[s], s + ' 缺 starCore');
    assert.ok(logic.SD[s], s + ' 缺 SD');
    assert.ok(logic.STAR_TEXT[s], s + ' 缺 STAR_TEXT');
  });
});
test('12 宫都有管辖说明', () => {
  ['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','仆役','官禄','田宅','福德','父母']
    .forEach(p => assert.ok(knowledge.palaceGovern[p], p + ' 缺 palaceGovern'));
});
test('15 个格局定义齐全', () => assert.strictEqual(Object.keys(knowledge.patterns).length, 15));
test('格局吉凶类型合法', () => Object.values(knowledge.patterns).forEach(p => assert.ok(['吉','凶'].includes(p.type))));

console.log('\n[4] 单一数据源构建一致性');
test('knowledge 两端与 shared 源一致（--check）', () => {
  const out = require('child_process').execFileSync('node', [path.join(ROOT,'scripts/build.js'),'--check'], {encoding:'utf8'});
  assert.ok(out.includes('校验通过'));
});
test('浏览器版 logic.js 可挂载 window.ALuckLogic', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'aluck/logic.js'), 'utf8'), sandbox);
  assert.strictEqual(typeof sandbox.window.ALuckLogic.ganzhiOfYear, 'function');
});
test('浏览器版 knowledge.js 可挂载 window.TIANJI', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'aluck/knowledge.js'), 'utf8'), sandbox);
  assert.strictEqual(Object.keys(sandbox.window.TIANJI.patterns).length, 15);
});

console.log('\n[5] 排盘与报告生成');
test('排盘返回 12 宫', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  assert.strictEqual(chart.palaces.length, 12);
});
test('报告三段均非空且含免责声明要素', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const b = report.buildReport(chart, 1990);
  assert.ok(b.freeHtml1.length > 1000);
  assert.ok(b.freeHtml2.length > 1000);
  assert.ok(b.paidHtml.length > 1000);
  assert.ok(b.paidHtml.includes('方向盘一直在你自己手里'), '批语应含新的口语化免责表述');
});
test('农历生日排盘可用', () => {
  const chart = iztro.astro.byLunar('1990-6-26', 6, '女', false);
  assert.strictEqual(chart.palaces.length, 12);
});
test('格局检测返回合法 key', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const keys = report.detectPatterns(chart);
  keys.forEach(k => assert.ok(knowledge.patterns[k], '未知格局 key: ' + k));
});

console.log('\n[6] 流月功能（新增）');
test('monthlyOutline 返回 12 个月', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const m = logic.monthlyOutline(chart, 2026);
  assert.strictEqual(m.length, 12);
  m.forEach((x, i) => assert.strictEqual(x.month, i + 1));
});
test('流月 tone 值合法', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  logic.monthlyOutline(chart, 2026).forEach(x => assert.ok(['顺','忌','波','平'].includes(x.tone)));
});
test('报告含流月内容', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const b = report.buildReport(chart, 1990);
  assert.ok(b.paidHtml.includes('流月'), 'paidHtml 应含流月');
});

console.log('\n[7] 浏览器端脚本无全局命名冲突（农历按钮回归）');
test('logic.js 用 IIFE 包裹，不泄漏 BRANCHES 等全局 const', () => {
  const src = fs.readFileSync(path.join(ROOT, 'aluck/logic.js'), 'utf8');
  // 顶层不得出现裸 const BRANCHES（必须在 IIFE 内）
  assert.ok(/^\(function\(root, factory\)/.test(src.split('\n').find(l => l.trim().startsWith('(function')) || ''),
    'logic.js 应由 IIFE 包裹');
  // vm 沙箱里模拟浏览器：logic.js 执行后不应把 BRANCHES 挂到全局
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'aluck/logic.js'), 'utf8'), sandbox);
  assert.strictEqual(typeof sandbox.BRANCHES, 'undefined', 'BRANCHES 不应泄漏到全局');
  assert.strictEqual(typeof sandbox.window.ALuckLogic, 'object');
});

console.log('\n[8] 分享文案与历史记录脚本');
test('history.js 语法可解析', () => {
  const src = fs.readFileSync(path.join(ROOT, 'aluck/history.js'), 'utf8');
  new vm.Script(src);
  assert.ok(src.includes('aluck.ziwei.history.v1'));
});
test('ziwei.html 引入 history.js 与 logic.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'aluck/ziwei.html'), 'utf8');
  assert.ok(html.includes('src="./history.js"'));
  assert.ok(html.includes('src="./logic.js"'));
  assert.ok(html.includes('id="saveBtn"'));
  assert.ok(html.includes('id="shareBtn"'));
});

console.log('\n[9] 口语化文案层（narrative）');
const narrative = require(path.join(ROOT, 'aluck-miniprogram/lib/narrative.js'));
test('narrative.tell 返回完整八段结构', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  ['palaces','patterns','sihua','decadal','advice','love','yearly','summary'].forEach(k =>
    assert.ok(d[k], '缺段落: ' + k));
  assert.strictEqual(d.palaces.length, 12);
  assert.strictEqual(d.yearly.length, 3);
});
test('14 颗主星都有三档口语文案', () => {
  ['紫微','天机','太阳','武曲','天同','廉贞','天府','太阴','贪狼','巨门','天相','天梁','七杀','破军']
    .forEach(s => {
      const v = narrative.STAR_VOICE[s];
      assert.ok(v && v.soft && v.mid && v.warn, s + ' 缺口语文案');
      assert.ok(narrative.STAR_KEYWORD[s], s + ' 缺关键词');
    });
});
test('15 个格局都有大白话解读', () => {
  Object.keys(knowledge.patterns).forEach(k =>
    assert.ok(narrative.PATTERN_PLAIN[k], '格局 ' + k + ' 缺白话解读'));
});
test('流年关键词无「主执行」类怪词', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const all = d.yearly.map(y => y.keywords.join('、')).join('、');
  assert.ok(!/主(执行|稳重|热情|务实)/.test(all), '关键词不应出现「主X」怪词: ' + all);
});
test('报告不再出现机械字样「数据集断」', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const b = report.buildReport(chart, 1990);
  assert.ok(!(b.freeHtml1 + b.freeHtml2).includes('数据集断'));
});
test('报告含口语化措辞「好的一面」「方向盘」', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const b = report.buildReport(chart, 1990);
  assert.ok(b.freeHtml1.includes('好的一面'));
  assert.ok(b.paidHtml.includes('方向盘'));
});
test('浏览器版 narrative.js 可挂载 window.ALuckNarrative', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'aluck/narrative.js'), 'utf8'), sandbox);
  assert.strictEqual(typeof sandbox.window.ALuckNarrative.tell, 'function');
  assert.strictEqual(typeof sandbox.BRANCHES, 'undefined', '不应泄漏全局 const');
});
test('ziwei.html 引入 narrative.js', () => {
  const html = fs.readFileSync(path.join(ROOT, 'aluck/ziwei.html'), 'utf8');
  assert.ok(html.includes('src="./narrative.js"'));
  assert.ok(html.includes('window.ALuckNarrative.tell'));
});

console.log('\n[10] 宫位差异化话术与术语解释');
test('12 宫收尾句各不相同（同状态不同宫不同话术）', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const closings = d.palaces.map(p => p.closing);
  assert.strictEqual(new Set(closings).size, closings.length, '各宫 closing 不应重复');
  Object.keys(narrative.PALACE_CLOSING).forEach(pal => {
    const c = narrative.PALACE_CLOSING[pal];
    ['empty','ji','dim','bright','brightSha','mid'].forEach(k =>
      assert.ok(c[k], pal + ' 缺 ' + k + ' 话术'));
  });
});
test('每宫 12 宫都有专属的落宫兜底话术', () => {
  ['命宫','兄弟','夫妻','子女','财帛','疾厄','迁移','仆役','官禄','田宅','福德','父母'].forEach(p =>
    assert.ok(narrative.PALACE_FALLBACK[p] && narrative.PALACE_FALLBACK[p].length > 8, p + ' 缺专属落宫话术'));
  assert.strictEqual(new Set(Object.values(narrative.PALACE_FALLBACK)).size, 12);
});
test('各宫 pros/cons 用领域词而非「这块能发挥出来」', () => {
  const asp = narrative.PALACE_ASPECT;
  assert.strictEqual(Object.keys(asp).length, 12);
  const goods = Object.values(asp).map(a => a.good);
  assert.strictEqual(new Set(goods).size, 12, '各宫 good 话术不应重复');
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const all = d.palaces.flatMap(p => p.pros.concat(p.cons)).join('|');
  assert.ok(!all.includes('这块能发挥出来'), '不应再出现通用模板');
  assert.ok(!all.includes('贵人缘不错，这块'));
});
test('同宫多颗辅星用不同话术', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const g = d.palaces.find(p => p.name === '官禄');
  const cons = g.cons.filter(c => c.includes('地空') || c.includes('地劫'));
  if (cons.length > 1){
    const patterns = cons.map(c => c.replace(/地空|地劫/, 'X'));
    assert.strictEqual(new Set(patterns).size, patterns.length, '同宫辅星话术不应完全相同');
  }
});
test('古籍术语带白话解释（遇火铃反凶）', () => {
  assert.ok(narrative.glossTerms('遇火铃反凶').includes('火星、铃星'));
  assert.ok(narrative.glossTerms('陷地遇火羊破局').includes('火星、擎羊'));
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const tianTong = d.palaces.flatMap(p => p.starTexts).find(t => t.includes('火铃'));
  if (tianTong) assert.ok(tianTong.includes('火星、铃星'), '术语后应带解释');
});
test('星曜开场句式按星+宫变化，不再千篇一律', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const openers = d.palaces.flatMap(p => p.starTexts.map(t => t.split('，')[0].slice(0, 8)));
  assert.ok(new Set(openers).size > 1, '开场句式应有变化');
});

console.log('\n[11] 数据准确性、辅星四化与安全修复');
test('starCore 紫微与武曲为单星准确描述', () => {
  assert.ok(!knowledge.starCore['紫微'].includes('破军同坐'), '紫微单星不应混入破军同坐');
  assert.ok(!knowledge.starCore['武曲'].includes('一颗管钱、一颗管审批'), '武曲单星不应混入双星描述');
});
test('starBright 14 颗主星均具备不同的庙旺/落陷断语', () => {
  ['紫微','天机','太阳','武曲','天同','廉贞','天府','太阴','贪狼','巨门','天相','天梁','七杀','破军'].forEach(s => {
    const b = knowledge.starBright[s];
    assert.ok(b && b['庙旺'] && b['落陷'], s + ' 缺庙旺或落陷断语');
    assert.notStrictEqual(b['庙旺'], b['落陷'], s + ' 庙旺与落陷断语不应完全相同');
  });
});
test('starsWithMutagen 可捕获辅星四化（如文昌/文曲化忌）', () => {
  const chart = iztro.astro.bySolar('1981-05-10', 6, '男'); // 辛年：文昌化忌
  const foundMinorMut = chart.palaces.some(p => p.minorStars.some(s => s.mutagen));
  if (foundMinorMut) {
    const viaHelper = chart.palaces.flatMap(p => logic.starsWithMutagen(p));
    assert.ok(viaHelper.length >= 4, '应包含辅星在内的全部四化');
    const d = narrative.tell(chart, 1981, knowledge, logic);
    const sihuaAll = d.sihua.lines.map(l => l.text).join('|');
    assert.ok(!sihuaAll.includes('这一条在你盘上不突出'), '四化主线不应漏掉辅星四化');
  }
});
test('dailyLuck 按完整年月日变化（跨月不锁死）', () => {
  const a = logic.dailyLuck('小A1990-08-16', new Date(2026, 0, 15));
  const b = logic.dailyLuck('小A1990-08-16', new Date(2026, 1, 15));
  const c = logic.dailyLuck('小A1990-08-16', new Date(2026, 2, 15));
  assert.ok(new Set([a, b, c]).size >= 2, '不同月份同一天不应完全固定重复');
});
test('晚子时农历存在性校验用早子时(0)回算不误判', () => {
  const chart = iztro.astro.byLunar('1990-6-26', 12, '男', false);
  const rt = iztro.astro.bySolar(chart.solarDate, 0, '男');
  assert.strictEqual(rt.lunarDate.split('年')[1], '六月廿六');
});
test('空宫借星措辞明确说明借对宫', () => {
  const chart = iztro.astro.bySolar('1990-08-16', 6, '男');
  const d = narrative.tell(chart, 1990, knowledge, logic);
  const empty = d.palaces.find(p => !p.hasMajor && p.starTexts.length);
  if (empty) assert.ok(empty.starTexts[0].includes('借对宫'), '空宫解读应明确标注借对宫');
});
test('history.js 包含 HTML 转义与农历回填逻辑', () => {
  const src = fs.readFileSync(path.join(ROOT, 'aluck/history.js'), 'utf8');
  assert.ok(src.includes('function escapeHtml'), '应含 escapeHtml');
  assert.ok(src.includes('parseLunarLabel'), '应含农历标签解析回填');
  const sandbox = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.strictEqual(sandbox.window.ALuckHistory.escapeHtml('<img src=x onerror=1>'), '&lt;img src=x onerror=1&gt;');
  assert.deepStrictEqual(Object.assign({}, sandbox.window.ALuckHistory.parseLunarLabel('1990年闰五月廿六')), { year: 1990, month: 5, day: 26, leap: true });
});
test('scripts/theme-assets.js 输出路径指向 aluck/assets', () => {
  const src = fs.readFileSync(path.join(ROOT, 'scripts/theme-assets.js'), 'utf8');
  assert.ok(src.includes("'aluck/assets'"));
  assert.ok(!src.includes("'website/assets'"));
});
test('ziwei.html 不再重复定义 logic.js 常量且不以晚子时回算', () => {
  const html = fs.readFileSync(path.join(ROOT, 'aluck/ziwei.html'), 'utf8');
  assert.ok(!html.includes('const BRANCHES ='), '不应重复定义 BRANCHES');
  assert.ok(!html.includes('const STAR_TEXT = {'), '不应重复定义 STAR_TEXT');
  assert.ok(html.includes('bySolar(chart.solarDate, 0, gender)'), '农历校验应传早子时 0');
});

console.log('\n[12] 小六壬单一数据源与去重');
const xl = require(path.join(ROOT, 'aluck-miniprogram/lib/xiaoliuren.js'));
test('shared/xiaoliuren.js 可在浏览器挂载 window.ALuckXiaoliuren', () => {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'aluck/xiaoliuren.js'), 'utf8'), sandbox);
  assert.strictEqual(typeof sandbox.window.ALuckXiaoliuren.cast, 'function');
  assert.strictEqual(sandbox.window.ALuckXiaoliuren.SIX.length, 6);
});
test('小六壬起课与农历解析正确', () => {
  assert.deepStrictEqual(xl.parseLunarMD('二〇二六年冬月初一'), { month: 11, day: 1, isLeap: false });
  assert.strictEqual(xl.hourNumOf(23), 1);
  assert.strictEqual(xl.iztroIndex(23), 12);
  const r = xl.cast(1, 1, 1);
  assert.strictEqual(r.god.name, '大安');
});
test('xiaoliuren.html 移除首屏 iztro.min.js 引用', () => {
  const html = fs.readFileSync(path.join(ROOT, 'aluck/xiaoliuren.html'), 'utf8');
  assert.ok(!html.includes('<script src="./iztro.min.js"></script>'), '不应首屏加载 iztro.min.js');
  assert.ok(html.includes('<script src="./xiaoliuren.js"></script>'));
});

console.log('\n' + '='.repeat(46));
console.log(`通过 ${passed} 项，失败 ${failed} 项`);
console.log('='.repeat(46) + '\n');
process.exit(failed ? 1 : 0);
