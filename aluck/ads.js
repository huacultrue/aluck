// 幸运A · 广告位配置与渲染
// 接入方式：
//   1) 自招商：把对应 slot 的 type 改为 'custom'，填 image/url/title/desc
//   2) Google AdSense：审核通过后填 adsenseClient（ca-pub-xxxx），slot 的 type 改为 'adsense' 并填 adsenseSlot
//   3) 百度联盟（需ICP备案）：type 改为 'baidu'，填 baiduSlotId（届时按百度联盟文档替换渲染片段）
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
  const style = document.createElement('style');
  style.textContent = `
  .ad-slot{margin:22px 0;border:1px dashed var(--line,#e6dcc8);border-radius:10px;background:#fffdf8;padding:14px 16px;position:relative}
  .ad-slot .ad-tag{position:absolute;top:8px;right:10px;font-size:10px;color:#b0a58f;border:1px solid var(--line,#e6dcc8);border-radius:3px;padding:0 4px;line-height:1.6}
  .ad-slot .ad-body{display:flex;align-items:center;gap:14px;text-decoration:none;color:inherit}
  .ad-slot .ad-glyph{width:44px;height:44px;flex:none;border-radius:8px;background:var(--lock-bg,#efe7d6);color:var(--gold-deep,#8a6508);display:flex;align-items:center;justify-content:center;font-family:"Songti SC","STSong",serif;font-size:22px}
  .ad-slot .ad-title{font-size:14px;font-weight:600}
  .ad-slot .ad-desc{font-size:12px;color:var(--ink-soft,#6b6255)}
  .ad-slot img.ad-img{width:100%;border-radius:8px;display:block}
  `;
  document.head.appendChild(style);

  function render(){
    document.querySelectorAll('.ad-slot[data-slot]').forEach(el => {
      const key = el.dataset.slot;
      const cfg = (window.ADS && window.ADS.slots[key]) || { type: 'placeholder' };
      const tag = '<span class="ad-tag">广告</span>';
      if (cfg.type === 'custom' && cfg.image){
        el.innerHTML = tag + '<a class="ad-body" href="' + (cfg.url || '#') + '" target="_blank" rel="noopener sponsored"><img class="ad-img" src="' + cfg.image + '" alt="' + (cfg.title || '广告') + '"></a>';
      } else if (cfg.type === 'custom'){
        el.innerHTML = tag + '<a class="ad-body" href="' + (cfg.url || '#') + '" target="_blank" rel="noopener sponsored">'
          + '<div class="ad-glyph">' + (cfg.glyph || '荐') + '</div>'
          + '<div><div class="ad-title">' + (cfg.title || '') + '</div><div class="ad-desc">' + (cfg.desc || '') + '</div></div></a>';
      } else if (cfg.type === 'adsense' && window.ADS.adsenseClient){
        el.innerHTML = tag + '<ins class="adsbygoogle" style="display:block" data-ad-client="' + window.ADS.adsenseClient + '" data-ad-slot="' + (cfg.adsenseSlot || '') + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } else {
        el.innerHTML = tag + '<div class="ad-body"><div class="ad-glyph">广告位</div>'
          + '<div><div class="ad-title">广告位招商</div><div class="ad-desc">命理用品 / 课程 / 书籍合作：' + (window.ADS ? window.ADS.contact : '') + '</div></div></div>';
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
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + window.ADS.adsenseClient;
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { loadAdsense(); render(); });
  else { loadAdsense(); render(); }
})();
