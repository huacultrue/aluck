// 幸运A · 广告位配置与渲染
// 接入方式：
//   1) 自招商：把对应 slot 的 type 改为 'custom'，填 image/url/title/desc（可选 glyph）
//   2) Google AdSense：审核通过后填 adsenseClient（ca-pub-xxxx），slot 的 type 改为 'adsense' 并填 adsenseSlot
window.ADS = {
  contact: 'hello@aluck.cn',           // 招商联系邮箱（改成您的）
  adsenseClient: '',                   // 例：'ca-pub-1234567890123456'
  slots: {
    home:       { type: 'placeholder' },
    ziwei:      { type: 'placeholder' },
    xiaoliuren: { type: 'placeholder' }
  }
};

(function(){
  function esc(s){
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  const style = document.createElement('style');
  style.textContent = `
  .ad-slot{margin:22px 0;border:1px dashed var(--line);border-radius:var(--radius-s,10px);background:var(--panel);padding:14px 16px;position:relative}
  .ad-slot .ad-tag{position:absolute;top:8px;right:10px;font-size:10px;color:var(--muted);border:1px solid var(--line);border-radius:3px;padding:0 4px;line-height:1.6}
  .ad-slot .ad-body{display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit}
  .ad-slot .ad-glyph{width:44px;height:44px;flex:none;border-radius:8px;background:var(--panel-soft);color:var(--gold);display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong",serif;font-size:20px;white-space:nowrap}
  .ad-slot .ad-title{font-size:14px;font-weight:600}
  .ad-slot .ad-desc{font-size:12px;color:var(--muted)}
  .ad-slot img.ad-img{width:100%;border-radius:var(--radius-s,8px);display:block}
  `;
  document.head.appendChild(style);

  function render(){
    document.querySelectorAll('.ad-slot[data-slot]').forEach(el => {
      const key = el.dataset.slot;
      const cfg = (window.ADS && window.ADS.slots[key]) || { type: 'placeholder' };
      const tag = '<span class="ad-tag">广告</span>';
      if (cfg.type === 'custom' && cfg.image){
        el.innerHTML = tag + '<a class="ad-body" href="' + esc(cfg.url || '#') + '" target="_blank" rel="noopener sponsored"><img class="ad-img" src="' + esc(cfg.image) + '" alt="' + esc(cfg.title || '广告') + '"></a>';
      } else if (cfg.type === 'custom'){
        el.innerHTML = tag + '<a class="ad-body" href="' + esc(cfg.url || '#') + '" target="_blank" rel="noopener sponsored">'
          + '<div class="ad-glyph">' + esc((cfg.glyph || '荐').slice(0, 2)) + '</div>'
          + '<div><div class="ad-title">' + esc(cfg.title || '') + '</div><div class="ad-desc">' + esc(cfg.desc || '') + '</div></div></a>';
      } else if (cfg.type === 'adsense' && window.ADS.adsenseClient){
        el.innerHTML = tag + '<ins class="adsbygoogle" style="display:block" data-ad-client="' + esc(window.ADS.adsenseClient) + '" data-ad-slot="' + esc(cfg.adsenseSlot || '') + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } else {
        el.innerHTML = tag + '<div class="ad-body"><div class="ad-glyph">广</div>'
          + '<div><div class="ad-title">广告位招商</div><div class="ad-desc">命理用品 / 课程 / 书籍合作：' + esc(window.ADS ? window.ADS.contact : '') + '</div></div></div>';
      }
    });
  }

  // AdSense 脚本按需注入
  function loadAdsense(){
    const need = Object.values(window.ADS.slots).some(s => s.type === 'adsense');
    if (need && window.ADS.adsenseClient && !document.getElementById('adsense-js')){
      const s = document.createElement('script');
      s.id = 'adsense-js';
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(window.ADS.adsenseClient);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { loadAdsense(); render(); });
  else { loadAdsense(); render(); }
})();
