/**
 * 幸运A · 本地历史记录 & 分享卡片（网站端）
 * 纯本地：localStorage，不上传任何生辰数据。
 */
(function () {
  'use strict';
  const KEY = 'aluck.ziwei.history.v1';
  const MAX = 30;

  function readAll() {
    try {
      const raw = localStorage.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function writeAll(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr.slice(0, MAX))); return true; }
    catch (e) { return false; }
  }
  function tip(msg) {
    const el = document.getElementById('actionTip');
    if (!el) return;
    el.textContent = msg;
    clearTimeout(tip._t);
    tip._t = setTimeout(() => { el.textContent = ''; }, 3200);
  }
  function labelOf(r) {
    const d = r.dateDesc || {};
    return d.mode === 'lunar'
      ? '农历 ' + d.label
      : '阳历 ' + d.solar;
  }
  function titleOf(r) {
    return (r.name || '缘主') + ' · ' + (r.mingStars || []).join('、') + '坐命';
  }

  function renderHistory() {
    const list = document.getElementById('historyList');
    const count = document.getElementById('historyCount');
    if (!list) return;
    const arr = readAll();
    if (count) count.textContent = arr.length ? '(' + arr.length + ')' : '';
    if (!arr.length) {
      list.innerHTML = '<p class="history-empty">还没有本地记录。排盘后点「保存到本地」即可留下。</p>';
      return;
    }
    list.innerHTML = '<div class="history-list">' + arr.map((r, i) => {
      const when = new Date(r.ts).toLocaleString('zh-CN', { hour12: false });
      return '<div class="history-item"><div class="hi-main">' + titleOf(r)
        + '<small>' + labelOf(r) + ' · ' + (r.gender || '') + '命 · ' + when + '</small></div>'
        + '<div class="hi-ops">'
        + '<button data-act="load" data-i="' + i + '">查看</button>'
        + '<button data-act="share" data-i="' + i + '">分享</button>'
        + '<button data-act="del" data-i="' + i + '">删除</button>'
        + '</div></div>';
    }).join('') + '</div>';
  }

  function saveCurrent() {
    const r = window.__currentReading;
    if (!r) { tip('请先完成一次排盘'); return; }
    const arr = readAll();
    // 同一生辰 + 时辰 + 性别视为同一条，存在则更新
    const sig = JSON.stringify([r.dateDesc, r.timeIndex, r.gender]);
    const idx = arr.findIndex(x => JSON.stringify([x.dateDesc, x.timeIndex, x.gender]) === sig);
    if (idx >= 0) arr.splice(idx, 1);
    arr.unshift(Object.assign({}, r));
    writeAll(arr);
    renderHistory();
    tip(idx >= 0 ? '已更新本地记录' : '已保存到本地（仅此设备）');
  }

  function shareText(r) {
    const d = r.dateDesc || {};
    const date = d.mode === 'lunar' ? '农历 ' + d.label : '阳历 ' + d.solar;
    const lines = [
      '【幸运A · 我的紫微命盘】',
      date + ' · ' + (r.gender || '') + '命',
      '命宫：' + (r.mingStars || []).join('、') + '坐命',
      '五行局：' + (r.fiveElements || '') + ' ｜ 命主：' + (r.soul || '') + ' ｜ 身主：' + (r.body || ''),
      r.patterns && r.patterns.length ? '格局：' + r.patterns.join('、') : '',
      '—— 紫微斗数属传统民俗文化，仅供娱乐参考，不作人生决策依据。',
      '来测一测：' + location.href.split('#')[0]
    ];
    return lines.filter(Boolean).join('\n');
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => tip('分享文案已复制')).catch(() => fallbackCopy(text));
    } else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); tip('分享文案已复制'); }
    catch (e) { prompt('复制以下文案分享：', text); }
    document.body.removeChild(ta);
  }

  function loadReading(r) {
    // 回填表单并重新排盘（复用页面已有的排盘入口）
    const nameEl = document.getElementById('name');
    const genderEl = document.getElementById('gender');
    if (nameEl) nameEl.value = r.name || '';
    if (genderEl) genderEl.value = r.gender || '男';
    const d = r.dateDesc || {};
    if (d.mode === 'lunar') {
      const seg = document.querySelector('#calSeg button[data-cal="lunar"]');
      if (seg) seg.click();
    } else {
      const seg = document.querySelector('#calSeg button[data-cal="solar"]');
      if (seg) seg.click();
      const bd = document.getElementById('birthDate');
      if (bd) bd.value = d.solar || '';
    }
    const hour = document.getElementById('hour');
    if (hour) hour.value = String(r.timeIndex);
    document.getElementById('reportCard').classList.add('hidden');
    document.getElementById('formCard').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    tip('已回填生辰，点「开始排盘」查看');
  }

  function bind() {
    const save = document.getElementById('saveBtn');
    const share = document.getElementById('shareBtn');
    const clear = document.getElementById('clearHistoryBtn');
    const historyList = document.getElementById('historyList');
    if (save) save.addEventListener('click', saveCurrent);
    if (share) share.addEventListener('click', () => {
      const r = window.__currentReading;
      if (!r) { tip('请先完成一次排盘'); return; }
      copyText(shareText(r));
    });
    if (clear) clear.addEventListener('click', () => {
      if (!confirm('确定清空全部本地测算记录？此操作不可撤销。')) return;
      writeAll([]);
      renderHistory();
      tip('已清空本地记录');
    });
    if (historyList) historyList.addEventListener('click', e => {
      const btn = e.target.closest('button[data-act]');
      if (!btn) return;
      const arr = readAll();
      const r = arr[+btn.dataset.i];
      if (!r) return;
      if (btn.dataset.act === 'load') loadReading(r);
      else if (btn.dataset.act === 'share') copyText(shareText(r));
      else if (btn.dataset.act === 'del') {
        arr.splice(+btn.dataset.i, 1);
        writeAll(arr);
        renderHistory();
        tip('已删除该条记录');
      }
    });
    renderHistory();
  }

  window.ALuckHistory = {
    onNewReading: renderHistory,
    init: bind
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
})();
