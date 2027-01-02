// 报告生成（输出内联样式 HTML，供 rich-text 渲染）
// ⚠️ 常量与纯逻辑来自共享层 shared/logic.js，由 scripts/build.js 同步，请勿在本文件重复定义
const T = require('./knowledge.js');
const L = require('./logic.js');
const { detectPatterns, STAR_TEXT, SD } = L; // 兼容原有导出

// 内联样式表（与网站默认主题 xuan · 宣纸墨韵保持一致）
const S = {
  sec: 'font-size:17px;letter-spacing:3px;color:#24201c;margin:26px 0 12px;text-align:center;font-weight:600;',
  card: 'border:1px solid #e6ddcd;border-radius:16px;padding:14px 16px;margin-bottom:12px;background:#fffdf9;box-shadow:0 2px 10px rgba(42,38,34,.04);',
  h4: 'font-size:15px;font-weight:600;margin-bottom:6px;color:#2a2622;',
  small: 'font-size:12px;color:#94897b;margin-left:6px;font-weight:400;',
  tag: 'font-size:11px;color:#24201c;border:1px solid #e6ddcd;border-radius:6px;padding:0 6px;margin-left:6px;',
  chips: 'margin:6px 0 10px;',
  chip: 'display:inline-block;background:#f6f0e5;border-radius:8px;padding:2px 8px;margin:2px 3px;font-size:12px;color:#5a5148;',
  mut: 'color:#c08a3e;',
  p: 'font-size:14px;margin:0 0 8px;line-height:1.85;color:#2a2622;',
  frame: 'font-size:13px;color:#94897b;margin:0 0 8px;line-height:1.75;',
  pros: 'font-size:13px;color:#55806a;background:#eef3ea;border-radius:10px;padding:8px 12px;margin:0 0 8px;line-height:1.75;',
  cons: 'font-size:13px;color:#9c5b4a;background:#f8efec;border-radius:10px;padding:8px 12px;margin:0 0 8px;line-height:1.75;',
  note: 'font-size:13px;color:#5a5148;background:#faf7f1;border-left:3px solid #c08a3e;padding:10px 12px;border-radius:0 10px 10px 0;margin:8px 0 0;line-height:1.75;',
  synth: 'border:1px solid #e6ddcd;border-left:3px solid #c08a3e;border-radius:12px;padding:12px 16px;margin-bottom:12px;background:#fffdf9;',
  synthH: 'font-size:14px;color:#24201c;font-weight:600;margin-bottom:6px;',
  patJ: 'border:1px solid #e6ddcd;border-left:3px solid #55806a;border-radius:14px;padding:14px 16px;margin-bottom:12px;background:#fffdf9;',
  patX: 'border:1px solid #e6ddcd;border-left:3px solid #9c5b4a;border-radius:14px;padding:14px 16px;margin-bottom:12px;background:#fffdf9;',
  badgeJ: 'font-size:11px;background:#eef3ea;color:#55806a;border-radius:6px;padding:2px 8px;margin-left:8px;',
  badgeX: 'font-size:11px;background:#f8efec;color:#9c5b4a;border-radius:6px;padding:2px 8px;margin-left:8px;',
  decWrap: 'margin-bottom:12px;',
  dec: 'border:1px solid #e6ddcd;border-radius:14px;padding:12px 14px;background:#fffdf9;margin-bottom:10px;',
  decNow: 'border:2px solid #c08a3e;border-radius:14px;padding:12px 14px;background:#f6f0e5;margin-bottom:10px;',
  decR: 'font-size:14px;font-weight:600;color:#2a2622;',
  decP: 'font-size:12px;color:#94897b;margin-left:6px;font-weight:400;',
  nowTag: 'font-size:11px;background:#c08a3e;color:#fffdf9;border-radius:6px;padding:2px 8px;margin-left:6px;',
  decLine: 'font-size:12px;color:#94897b;margin-top:4px;',
  sumBox: 'border:2px solid #c08a3e;border-radius:16px;padding:20px;background:#f6f0e5;margin-top:18px;',
  sumH: 'font-size:18px;letter-spacing:3px;color:#24201c;text-align:center;margin-bottom:16px;font-weight:600;',
  sumL: 'font-size:13px;color:#24201c;font-weight:600;margin-bottom:6px;',
  sumT: 'font-size:14px;color:#2a2622;line-height:1.95;margin-bottom:16px;',
  piyu: 'font-size:15px;line-height:2;color:#2a2622;border-top:1px dashed #d3c7b2;padding-top:16px;margin-top:8px;'
};


// 文案叙述数据（由 shared/narrative.js 统一生成，与网站端完全一致）
const N = require('./narrative.js');

function palaceName(n){ return n === '命宫' ? '命宫' : n + '宫'; }
function brightLabel(b){ return ({'庙':'庙','旺':'旺','得':'利','利':'利','平':'平','不':'陷','陷':'陷'})[b] || '平'; }
function chip(s){
  let t = s.name + (s.brightness ? '·' + s.brightness : '');
  if (s.mutagen) t += '<span style="' + S.mut + '">(' + s.mutagen + ')</span>';
  return '<span style="' + S.chip + '">' + t + '</span>';
}
function chipsRow(p){
  let c = p.majorStars.map(chip).join('') + p.minorStars.map(chip).join('');
  if (!p.majorStars.length) c += '<span style="' + S.chip + '">空宫</span>';
  return '<div style="' + S.chips + '">' + c + '</div>';
}

function palaceDetailCard(p, chart, d){
  const tags = (p.isBodyPalace ? '<span style="' + S.tag + '">身宫</span>' : '') + (p.isOriginalPalace ? '<span style="' + S.tag + '">来因</span>' : '');
  let body = '<p style="' + S.frame + '">这宫管的是：' + T.palaceGovern[p.name] + '。</p>';
  if (d){
    body += d.starTexts.map(t => '<p style="' + S.p + '">' + t + '</p>').join('');
    if (d.pros.length) body += '<p style="' + S.pros + '">✅ 好的一面：' + d.pros.join('；') + '。</p>';
    if (d.cons.length) body += '<p style="' + S.cons + '">⚠️ 要多留意：' + d.cons.join('；') + '。</p>';
    if (d.auxText) body += '<p style="' + S.frame + '">' + d.auxText + '</p>';
    if (d.organText) body += '<p style="' + S.frame + '">' + d.organText + '</p>';
    body += '<p style="' + S.note + '">' + d.closing + '</p>';
  } else {
    body += '<p style="' + S.p + '">这一宫说的是你「' + p.name + '」方面的事，具体组合会在整体里体现。</p>';
  }
  return '<div style="' + S.card + '"><div style="' + S.h4 + '">' + palaceName(p.name) + '<span style="' + S.small + '">' + p.heavenlyStem + p.earthlyBranch + '</span>' + tags + '</div>' + chipsRow(p) + body + '</div>';
}
function patternsBlock(d){
  if (!d || !d.patterns) return '';
  if (!d.patterns.items.length) return '<div style="' + S.card + '"><p style="' + S.p + '">' + d.patterns.intro + '</p></div>';
  let html = '<div style="' + S.frame + ';text-align:center;margin-bottom:12px">' + d.patterns.intro + '</div>';
  html += d.patterns.items.map(p =>
    '<div style="' + (p.type === '吉' ? S.patJ : S.patX) + '"><div style="' + S.h4 + '">' + p.name
    + '<span style="' + (p.type === '吉' ? S.badgeJ : S.badgeX) + '">' + p.type + '格</span></div>'
    + '<p style="' + S.p + '">' + p.text + '</p></div>').join('');
  return html;
}
function sihuaBlock(d){
  if (!d || !d.sihua) return '';
  let html = '<p style="' + S.frame + ';text-align:center;margin-bottom:12px">' + d.sihua.intro + '</p>';
  d.sihua.lines.forEach(line => {
    html += '<div style="' + S.synth + '"><div style="' + S.synthH + '">' + line.title + '</div><p style="' + S.p + '">' + line.text + '</p></div>';
  });
  return html;
}
function decadalBlock(d){
  if (!d || !d.decadal) return '';
  let html = '<p style="' + S.frame + ';text-align:center">' + d.decadal.intro + '</p><div style="' + S.decWrap + '">';
  html += d.decadal.items.map(p =>
    '<div style="' + (p.isNow ? S.decNow : S.dec) + '">'
    + '<div style="' + S.decR + '">' + p.range[0] + '–' + p.range[1] + '岁'
    + '<span style="' + S.decP + '">' + p.palace + '大限</span>'
    + (p.isNow ? '<span style="' + S.nowTag + '">现行</span>' : '') + '</div>'
    + '<div style="' + S.chips + '">' + (p.stars.map(s => chip({name:s})).join('') || '<span style="' + S.chip + '">空宫</span>') + '</div>'
    + '<div style="' + S.decLine + '">主题：' + p.theme + '</div></div>').join('');
  html += '</div>';
  const c = d.decadal.currentDetail;
  if (c){
    html += '<div style="' + S.synth + '"><div style="' + S.synthH + '">' + c.title + '</div><p style="' + S.p + '">' + c.text + '</p>'
      + (c.pros.length ? '<p style="' + S.pros + '">✅ 这十年的助力：' + c.pros.join('；') + '。</p>' : '')
      + (c.cons.length ? '<p style="' + S.cons + '">⚠️ 这十年要留意：' + c.cons.join('；') + '。</p>' : '')
      + '</div>';
  }
  return html;
}
function adviceBlock(d){
  if (!d || !d.advice) return '';
  return '<div style="' + S.synth + '"><div style="' + S.synthH + '">✅ 适合你的方向</div>'
    + d.advice.suit.map(s => '<p style="' + S.p + '">· ' + s + '</p>').join('') + '</div>'
    + '<div style="' + S.synth + '"><div style="' + S.synthH + '">❌ 尽量避开</div>'
    + d.advice.avoid.map(s => '<p style="' + S.p + '">· ' + s + '</p>').join('') + '</div>';
}
function loveBlock(d){
  if (!d) return '';
  return '<div style="' + S.synth + '"><div style="' + S.synthH + '">感情小结</div><p style="' + S.p + '">' + d.love + '</p></div>';
}
function monthlyBlock(yObj){
  const list = yObj.monthly || [];
  if (!list.length) return '';
  const TONE = { '顺':'顺','忌':'慎','波':'波','平':'平' };
  const cells = list.map(m => m.month + '月[' + (TONE[m.tone]||'平') + ']' + (m.stars.length ? m.stars.join('、') : '空宫')).join('　');
  return '<div style="' + S.frame + ';margin-top:10px">' + parseInt(yObj.title, 10) + ' 流月：' + cells + '</div>'
    + '<div style="' + S.frame + ';font-size:11px">顺=顺势，慎=化忌月留心，波=有煞星干扰，平=平稳；流月仅作节奏参考。</div>';
}
function yearlyBlock(d){
  if (!d || !d.yearly) return '';
  return d.yearly.map(y =>
    '<div style="' + S.synth + '"><div style="' + S.synthH + '">' + y.title + '</div>'
    + '<p style="' + S.p + '">' + y.open + '</p>'
    + '<p style="' + S.p + '">' + y.money + '</p>'
    + '<p style="' + S.p + '">' + y.caution + '</p>'
    + '<p style="' + S.p + '">关键词：' + (y.keywords.join(' · ') || '稳') + '</p>'
    + monthlyBlock(y) + '</div>').join('');
}
function summaryBlock(d){
  if (!d || !d.summary) return '';
  const s = d.summary;
  return '<div style="' + S.sumBox + '"><div style="' + S.sumH + '">总 结 与 批 语</div>'
    + '<div style="' + S.sumL + '">命格总论</div><div style="' + S.sumT + '">' + s.zonglun + '</div>'
    + '<div style="' + S.sumL + '">性格特质</div><div style="' + S.sumT + '">' + s.xingge + '</div>'
    + '<div style="' + S.sumL + '">一生大势</div><div style="' + S.sumT + '">' + s.dashi + '</div>'
    + '<div style="' + S.sumL + ';text-align:center">批 语</div><div style="' + S.piyu + '">' + s.piyu + '</div></div>';
}

function buildReport(chart, birthYear){
  const d = N.tell(chart, birthYear, T, L); // 生成一次口语化文案，与网站端同源
  const palaceCards = chart.palaces.map((p, i) => palaceDetailCard(p, chart, d.palaces[i]));
  const half = Math.ceil(palaceCards.length / 2);
  const freeHtml1 = '<div style="' + S.sec + '">一 · 十二宫详批（上）</div>' + palaceCards.slice(0, half).join('');
  let free = '<div style="' + S.sec + '">一 · 十二宫详批（下）</div>' + palaceCards.slice(half).join('');
  free += '<div style="' + S.sec + '">二 · 格局鉴定</div>' + patternsBlock(d);
  free += '<div style="' + S.sec + '">三 · 四化主线</div>' + sihuaBlock(d);
  free += '<div style="' + S.sec + '">四 · 十年大限</div>' + decadalBlock(d);
  let paid = '<div style="' + S.sec + '">五 · 适合方向与避坑</div>' + adviceBlock(d);
  paid += '<div style="' + S.sec + '">六 · 感情小结</div>' + loveBlock(d);
  paid += '<div style="' + S.sec + '">七 · 流年简批</div>' + yearlyBlock(d);
  paid += '<div style="' + S.sec + '">八 · 总结与批语</div>' + summaryBlock(d);
  paid += glossaryBlock();
  return { freeHtml1: freeHtml1, freeHtml2: free, paidHtml: paid };
}


function glossaryBlock(){
  const items = Array.isArray(T.glossary) ? T.glossary : [];
  let html = '<div style="' + S.sec + '">九 · 术语速查</div>';
  html += '<div style="' + S.frame + ';text-align:center;margin-bottom:14px">报告里的名词都可在此查到释义。</div>';
  html += items.map(it => '<div style="' + S.card + '"><div style="' + S.h4 + '">' + it[0] + '</div><p style="' + S.frame + '">' + it[1] + '</p></div>').join('');
  return html;
}

module.exports = { buildReport, detectPatterns, glossaryBlock, STAR_TEXT, SD, palaceName, brightLabel };
