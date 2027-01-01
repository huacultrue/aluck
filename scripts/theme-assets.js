#!/usr/bin/env node
/**
 * 幸运A · 主题插图生成
 * 读取 aluck/theme.json（配色单一真源），生成 aluck/assets/<theme>-{luck,palm,astrolabe}.svg
 * 并把默认主题同步到 aluck/assets/{luck,palm,astrolabe}.svg（供 favicon 与 og:image 使用）。
 * 用法：node scripts/theme-assets.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'aluck/assets');
const THEME_CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'aluck/theme.json'), 'utf8'));
const THEMES = THEME_CONFIG.themes;
const DEFAULT_THEME = THEME_CONFIG.defaultTheme || 'xuan';

function luck(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="幸运A">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.bg1}"/>
      <stop offset="1" stop-color="${c.bg2}"/>
    </linearGradient>
    <linearGradient id="txt" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${c.ink1}"/>
      <stop offset="1" stop-color="${c.ink2}"/>
    </linearGradient>
  </defs>
  <rect width="96" height="96" rx="24" fill="url(#bg)"/>
  <circle cx="48" cy="48" r="33" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.2"/>
  <text x="19" y="61" fill="url(#txt)" font-family="Georgia, 'Times New Roman', serif" font-size="33" font-style="italic" font-weight="500" letter-spacing="-1">a</text>
  <path d="M66 29l2 6.2 6.2 2-6.2 2-2 6.2-2-6.2-6.2-2 6.2-2z" fill="${c.gold}"/>
  <circle cx="76" cy="68" r="2.6" fill="${c.gold}" opacity=".75"/>
</svg>
`;
}

function astrolabe(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520" role="img" aria-label="紫微命盘图">
  <rect width="520" height="520" fill="${c.panel}"/>
  <g stroke="${c.lineSoft}" stroke-width="1">
    <rect x="35" y="35" width="450" height="450"/>
    <rect x="95" y="35" width="330" height="450"/>
    <rect x="95" y="95" width="330" height="330"/>
    <line x1="35" y1="185" x2="95" y2="185"/><line x1="425" y1="185" x2="485" y2="185"/>
    <line x1="35" y1="335" x2="95" y2="335"/><line x1="425" y1="335" x2="485" y2="335"/>
    <line x1="185" y1="35" x2="185" y2="95"/><line x1="185" y1="425" x2="185" y2="485"/>
    <line x1="335" y1="35" x2="335" y2="95"/><line x1="335" y1="425" x2="335" y2="485"/>
  </g>
  <g fill="${c.text}" font-family="Songti SC, STSong, serif" font-size="18">
    <text x="57" y="70">巳</text><text x="255" y="70">午</text><text x="450" y="70">未</text>
    <text x="450" y="120">申</text><text x="450" y="270">酉</text><text x="450" y="420">戌</text>
    <text x="355" y="470">亥</text><text x="255" y="470">子</text><text x="57" y="470">丑</text>
    <text x="57" y="420">寅</text><text x="57" y="270">卯</text><text x="57" y="120">辰</text>
  </g>
  <g fill="none" stroke="${c.ink1}" stroke-width="1.6">
    <circle cx="260" cy="260" r="118"/><circle cx="260" cy="260" r="82"/>
  </g>
  <g stroke="${c.ink2}" stroke-width="1" stroke-dasharray="5 7" opacity=".8">
    <path d="M260 142v236M142 260h236M176 176l168 168M344 176L176 344"/>
  </g>
  <g fill="${c.ink1}">
    <circle cx="260" cy="260" r="7"/><circle cx="342" cy="260" r="5"/><circle cx="260" cy="342" r="4"/><circle cx="178" cy="260" r="4"/><circle cx="260" cy="178" r="5"/>
  </g>
  <g fill="${c.gold}">
    <circle cx="342" cy="260" r="3"/><circle cx="260" cy="178" r="3"/>
  </g>
</svg>
`;
}

function palm(c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 420" role="img" aria-label="小六壬掌诀">
  <defs>
    <radialGradient id="halo" cx="50%" cy="45%" r="60%">
      <stop offset="0" stop-color="${c.bg1}"/>
      <stop offset="1" stop-color="${c.panel}"/>
    </radialGradient>
  </defs>
  <rect width="420" height="420" fill="url(#halo)"/>
  <circle cx="210" cy="210" r="128" fill="none" stroke="${c.line}" stroke-width="1.2" stroke-dasharray="4 5"/>
  <circle cx="210" cy="210" r="112" fill="none" stroke="${c.lineSoft}" stroke-width="1"/>
  <path d="M210 82a128 128 0 0 1 110.85 192" fill="none" stroke="${c.ink2}" stroke-width="2" stroke-linecap="round"/>
  <path d="M320.85 274l-4 18M320.85 274l18-4" stroke="${c.ink2}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <g font-family="Songti SC, STSong, serif" font-size="19" fill="${c.ink1}" text-anchor="middle">
    <circle cx="210" cy="82" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="210" y="89">大安</text>
    <circle cx="321" cy="166" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="321" y="173">留连</text>
    <circle cx="321" cy="254" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="321" y="261">速喜</text>
    <circle cx="210" cy="338" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="210" y="345">赤口</text>
    <circle cx="99" cy="254" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="99" y="261">小安</text>
    <circle cx="99" cy="166" r="36" fill="${c.panel}" stroke="${c.line}"/><text x="99" y="173">空亡</text>
  </g>
  <g font-family="PingFang SC, sans-serif" font-size="12" fill="${c.muted}" text-anchor="middle">
    <text x="210" y="144">顺时针起数</text>
    <text x="210" y="286">月 · 日 · 时三传</text>
  </g>
</svg>
`;
}

fs.mkdirSync(OUT, { recursive: true });
const GEN = { luck, palm, astrolabe };
let n = 0;
for (const [id, c] of Object.entries(THEMES)) {
  for (const [name, fn] of Object.entries(GEN)) {
    const svg = fn(c);
    fs.writeFileSync(path.join(OUT, `${id}-${name}.svg`), svg, 'utf8');
    if (id === DEFAULT_THEME) {
      fs.writeFileSync(path.join(OUT, `${name}.svg`), svg, 'utf8');
    }
    n++;
  }
}
console.log(`已生成 ${n} 个主题插图（并同步默认主题 ${DEFAULT_THEME} → {luck,palm,astrolabe}.svg）→ aluck/assets/`);
