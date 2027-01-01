const { astro } = require('../../lib/iztro.min.js');
const XL = require('../../lib/xiaoliuren.js');

Page({
  data: { solarText: '——', lunarText: '——', result: null, hitIdx: -1 },
  timer: null,
  onShow() { this.refresh(); this.timer = setInterval(() => this.refresh(), 30000); },
  onHide() { clearInterval(this.timer); },
  onUnload() { clearInterval(this.timer); },
  refresh() {
    try {
      const now = new Date();
      const h = now.getHours();
      const hourNum = XL.hourNumOf(h);
      const ds = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
      const chart = astro.bySolar(ds, XL.iztroIndex(h), '男');
      const md = XL.parseLunarMD(chart.lunarDate);
      if (!md) throw new Error('invalid lunar date');
      this._info = { month: md.month, day: md.day, hourNum, lunarDate: chart.lunarDate };
      this.setData({
        solarText: XL.formatSolar(now),
        lunarText: '农历' + chart.lunarDate + ' · ' + XL.HOUR_NAMES[hourNum] + '时 · 属' + chart.zodiac
      });
    } catch (e) {
      this.setData({ solarText: '时间换算失败，请重试' });
    }
  },
  onCast() {
    const info = this._info;
    if (!info) { wx.showToast({ title: '时间换算失败', icon: 'none' }); return; }
    const res = XL.cast(info.month, info.day, info.hourNum, '农历' + info.lunarDate);
    const g = res.god;
    this.setData({
      hitIdx: res.i3,
      result: {
        name: g.name, tag: g.tag, cls: g.cls,
        process: res.process,
        general: g.general,
        items: g.items.map(it => it[0] + '：' + it[1]),
        advice: g.advice
      }
    });
    wx.pageScrollTo({ scrollTop: 600, duration: 200 });
  }
});
