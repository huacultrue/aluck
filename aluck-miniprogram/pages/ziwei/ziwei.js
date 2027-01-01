const { astro } = require('../../lib/iztro.min.js');
const report = require('../../lib/report.js');
const ad = require('../../lib/ad.js');
const config = require('../../lib/config.js');
const logic = require('../../lib/logic.js');

const MONTH_NAMES = ['正月','二月','三月','四月','五月','六月','七月','八月','九月','十月','冬月','腊月'];
const HOURS = ['早子时 00:00-00:59','丑时 01:00-02:59','寅时 03:00-04:59','卯时 05:00-06:59','辰时 07:00-08:59','巳时 09:00-10:59','午时 11:00-12:59','未时 13:00-14:59','申时 15:00-16:59','酉时 17:00-18:59','戌时 19:00-20:59','亥时 21:00-22:59','晚子时 23:00-23:59'];
function dayName(n){
  const u = ['一','二','三','四','五','六','七','八','九','十'];
  if (n <= 10) return '初' + u[n-1];
  if (n < 20) return '十' + (n === 10 ? '' : u[n-11]);
  if (n === 20) return '二十';
  if (n < 30) return '廿' + u[n-21];
  return '三十';
}
const MAX_YEAR = Math.max(2035, new Date().getFullYear() + 5);
const YEARS = []; for (let y = 1900; y <= MAX_YEAR; y++) YEARS.push(y + '年');
const DAYS = []; for (let d = 1; d <= 30; d++) DAYS.push(dayName(d));

function formatMingLabel(mingStars){
  return Array.isArray(mingStars) && mingStars.length
    ? mingStars.map(s => s.name).join('、')
    : '空宫借星';
}

Page({
  data: {
    genders: ['男', '女'], genderIdx: 0,
    calType: 'solar',
    solarDate: '1990-08-16',
    maxSolarDate: MAX_YEAR + '-12-31',
    years: YEARS, yearIdx: 90,
    monthNames: MONTH_NAMES, monthIdx: 5,
    days: DAYS, dayIdx: 25,
    leap: false,
    hours: HOURS, hourIdx: 6,
    err: '',
    report: null,
    unlocked: false,
    adReady: false,
    bannerAdUnitId: config.bannerAdUnitId
  },
  onLoad() { this.setData({ adReady: ad.hasAd() }); },
  onGender(e){ this.setData({ genderIdx: +e.detail.value }); },
  onCal(e){ this.setData({ calType: e.currentTarget.dataset.cal }); },
  onSolar(e){ this.setData({ solarDate: e.detail.value }); },
  onYear(e){ this.setData({ yearIdx: +e.detail.value }); },
  onMonth(e){ this.setData({ monthIdx: +e.detail.value }); },
  onDay(e){ this.setData({ dayIdx: +e.detail.value }); },
  onLeap(e){ this.setData({ leap: e.detail.value }); },
  onHour(e){ this.setData({ hourIdx: +e.detail.value }); },

  onSubmit() {
    const d = this.data;
    this.setData({ err: '' });
    const timeIndex = d.hourIdx;
    let chart, dateDesc;
    try {
      if (d.calType === 'solar') {
        chart = astro.bySolar(d.solarDate, timeIndex, d.genders[d.genderIdx]);
        dateDesc = { mode: 'solar', solar: d.solarDate };
      } else {
        const y = 1900 + d.yearIdx, m = d.monthIdx + 1, day = d.dayIdx + 1;
        chart = astro.byLunar(y + '-' + m + '-' + day, timeIndex, d.genders[d.genderIdx], d.leap);
        // 存在性校验固定用早子时(0)，避免晚子时(12)导致 bySolar 换日误判
        const rt = astro.bySolar(chart.solarDate, 0, d.genders[d.genderIdx]);
        const expect = (d.leap ? '闰' : '') + MONTH_NAMES[m-1] + dayName(day);
        const actual = rt.lunarDate.split('年')[1];
        if (actual !== expect) { this.setData({ err: '该日期不存在（' + y + '年没有' + (d.leap?'闰':'') + MONTH_NAMES[m-1] + '）' }); return; }
        dateDesc = { mode: 'lunar', label: y + '年' + (d.leap?'闰':'') + MONTH_NAMES[m-1] + dayName(day), solar: chart.solarDate };
      }
    } catch (e) {
      this.setData({ err: '排盘失败：' + (e.message || e) });
      return;
    }
    const ming = chart.palaces.find(p => p.name === '命宫');
    const bodyPalace = chart.palaces.find(p => p.isBodyPalace);
    const stars = ming.majorStars;
    const hourName = HOURS[d.hourIdx].split(' ')[0];
    const birthYear = parseInt(dateDesc.solar, 10);
    const built = report.buildReport(chart, birthYear);

    const reviewHtml = stars.length
      ? stars.map(s => { const t = report.STAR_TEXT[s.name]; return t ? '<p style="font-size:14px;margin:0 0 8px;line-height:1.75;color:#5a5148"><b style="color:#c08a3e">「' + t[0] + '」</b>—— ' + t[1] + '。</p>' : ''; }).join('')
        + '<p style="font-size:14px;margin:0 0 8px;line-height:1.75;color:#5a5148"><b style="color:#c08a3e">综合来看</b>—— 你命宫坐 ' + stars.map(s=>s.name).join('、') + '，性格主线清晰，人生课题也围绕这些特质展开。' + (stars.some(s=>s.mutagen==='忌') ? '命宫有化忌，容易在某件事上反复较劲，这正是你成长最快的方向。' : '命宫气机顺畅，顺势而为多得助力。') + '</p>'
      : '<p style="font-size:14px;margin:0 0 8px;line-height:1.75;color:#5a5148"><b style="color:#c08a3e">「空宫借星」</b>—— 命宫无主星，借对宫星曜之力，可塑性强，选对圈子尤其重要。</p>';

    this.setData({
      report: {
        sub: dateDesc.mode === 'solar'
          ? '阳历 ' + dateDesc.solar + ' · ' + hourName + ' · ' + d.genders[d.genderIdx] + '命 · 农历 ' + chart.lunarDate
          : '农历 ' + dateDesc.label + ' · 阳历 ' + dateDesc.solar + ' · ' + hourName + ' · ' + d.genders[d.genderIdx] + '命',
        badges: [chart.fiveElementsClass, '命主 ' + chart.soul, '身主 ' + chart.body, chart.zodiac + '年 · ' + chart.sign, '身宫在 ' + report.palaceName(bodyPalace.name)],
        mingStars: stars.map(s => ({ name: s.name, br: s.brightness || '', mut: s.mutagen || '' })),
        emptyMing: !stars.length,
        reviewHtml,
        luck: '你的今日签：' + logic.dailyLuck((d.genders[d.genderIdx] || '') + dateDesc.solar),
        freeHtml1: built.freeHtml1,
        freeHtml2: built.freeHtml2,
        paidHtml: built.paidHtml
      },
      unlocked: false
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 200 });
  },

  onUnlock() {
    ad.showRewarded((ok, mode) => {
      if (ok) {
        this.setData({ unlocked: true });
        wx.showToast({ title: mode === 'test' ? '测试期直接解锁' : '解锁成功', icon: 'none' });
      } else if (mode === 'fail') {
        wx.showToast({ title: '广告加载失败，请稍后重试', icon: 'none' });
      } else {
        wx.showToast({ title: '需看完视频才能解锁', icon: 'none' });
      }
    });
  },

  onReset() { this.setData({ report: null, unlocked: false, err: '' }); },

  // 分享给好友：带上命盘摘要（不含具体生辰，保护隐私）
  onShareAppMessage() {
    const r = this.data.report;
    const title = r
      ? '我的紫微命盘：' + formatMingLabel(r.mingStars) + '坐命 · 幸运A'
      : '遇事不决，可问A幸 · 紫微斗数与小六壬';
    return { title, path: '/pages/index/index' };
  },
  // 复制到剪贴板（供报告页按钮调用）
  onCopyShare() {
    const r = this.data.report;
    if (!r) { wx.showToast({ title: '请先排盘', icon: 'none' }); return; }
    const text = '【幸运A · 我的紫微命盘】\n' + r.sub + '\n'
      + '命宫：' + formatMingLabel(r.mingStars) + '坐命\n'
      + '—— 紫微斗数属传统民俗文化，仅供娱乐参考，不作人生决策依据。';
    wx.setClipboardData({ data: text, success: () => wx.showToast({ title: '文案已复制', icon: 'none' }) });
  }
});
