/**
 * 幸运A · 主题切换
 * - 默认主题：xuan（宣纸墨韵）
 * - 优先级：URL ?theme=xxx > localStorage > 默认
 * - 同步替换插图资源（assets/<theme>-*.svg），保证插图与配色一致
 */
(function () {
  var THEMES = [
    { id: 'xuan', name: '宣纸墨韵', desc: '暖白宣纸 · 墨色按钮 · 赭金点缀', sw: ['#faf7f1', '#3b352f', '#c08a3e'] },
    { id: 'dai', name: '远山黛蓝', desc: '冷灰白底 · 黛蓝主色 · 沉稳耐看', sw: ['#f5f7f9', '#466f8e', '#b39a68'] },
    { id: 'songyan', name: '松烟暖灰', desc: '中性暖灰 · 松烟褐主色 · 最不挑人', sw: ['#f8f7f5', '#7d6f5f', '#b9955a'] },
    { id: 'mo', name: '墨玉极简', desc: '近白底 · 墨黑主色 · 干净利落', sw: ['#fafafa', '#1f1f22', '#a88a52'] },
    { id: 'celadon', name: '晨雾青瓷', desc: '上一版配色 · 保留作对照', sw: ['#f7f9f8', '#4f8275', '#c4a574'] }
  ];
  var IDS = THEMES.map(function (t) { return t.id; });
  var KEY = 'aluck-theme';
  var DEFAULT = 'xuan';

  function fromUrl() {
    try {
      var m = /[?&]theme=([a-z]+)/.exec(location.search);
      return m && IDS.indexOf(m[1]) >= 0 ? m[1] : '';
    } catch (e) { return ''; }
  }
  function stored() {
    try { var v = localStorage.getItem(KEY); return IDS.indexOf(v) >= 0 ? v : ''; } catch (e) { return ''; }
  }
  function current() {
    return document.documentElement.getAttribute('data-theme') || DEFAULT;
  }

  function applyArt(theme) {
    var imgs = document.querySelectorAll('img[data-art]');
    for (var i = 0; i < imgs.length; i++) {
      var art = imgs[i].getAttribute('data-art');
      imgs[i].setAttribute('src', './assets/' + theme + '-' + art + '.svg');
    }
  }

  function apply(theme, persist) {
    if (IDS.indexOf(theme) < 0) theme = DEFAULT;
    document.documentElement.setAttribute('data-theme', theme);
    applyArt(theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      var paper = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
      if (paper) meta.setAttribute('content', paper);
    }
    if (persist) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
    var opts = document.querySelectorAll('.tk-opt');
    for (var i = 0; i < opts.length; i++) {
      var on = opts[i].getAttribute('data-theme') === theme;
      opts[i].classList.toggle('on', on);
      opts[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
    var label = document.querySelector('.tk-btn span');
    if (label) {
      for (var j = 0; j < THEMES.length; j++) {
        if (THEMES[j].id === theme) label.textContent = THEMES[j].name;
      }
    }
  }

  // 尽早应用，避免首屏闪烁
  apply(fromUrl() || stored() || DEFAULT, false);

  function mount() {
    if (document.querySelector('.tk-switch')) return;
    var box = document.createElement('div');
    box.className = 'tk-switch';
    var html = '<button type="button" class="tk-btn" aria-label="切换配色" aria-expanded="false" aria-controls="tkPanel"><i></i><span>配色</span></button>' +
      '<div class="tk-panel" id="tkPanel" role="dialog" aria-label="配色选择"><h5>切换配色（即时预览）</h5>';
    THEMES.forEach(function (t) {
      html += '<button type="button" class="tk-opt" data-theme="' + t.id + '" aria-pressed="false">' +
        '<span class="tk-sw">' + t.sw.map(function (c) { return '<span style="background:' + c + '"></span>'; }).join('') + '</span>' +
        '<span><b>' + t.name + '</b><small>' + t.desc + '</small></span></button>';
    });
    html += '<a class="tk-link" href="./theme.html">并排对比全部配色 →</a></div>';
    box.innerHTML = html;
    document.body.appendChild(box);

    var btn = box.querySelector('.tk-btn');
    var panel = box.querySelector('.tk-panel');
    function setOpen(open) {
      panel.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      setOpen(!panel.classList.contains('open'));
    });
    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        setOpen(false);
        btn.focus();
      }
    });
    box.querySelectorAll('.tk-opt').forEach(function (o) {
      o.addEventListener('click', function () { apply(o.getAttribute('data-theme'), true); });
    });
    apply(current(), false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }

  window.ALuckTheme = { list: THEMES, apply: apply, current: current };
})();
