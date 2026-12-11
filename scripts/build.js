#!/usr/bin/env node
/**
 * 幸运A · 构建脚本
 *
 * 职责：把 shared/ 下的单一数据源分发成网站与小程序各自需要的格式。
 *  - shared/knowledge.js (module.exports) -> aluck/knowledge.js (window.TIANJI)
 *                                        -> aluck-miniprogram/lib/knowledge.js (module.exports)
 *
 * 用法：node scripts/build.js [--check]
 *  --check 只校验生成结果是否与现有文件一致，不写入（用于 CI / 测试）。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

const KNOWLEDGE_SRC = fs.readFileSync(path.join(ROOT, 'shared/knowledge.js'), 'utf8');
const LOGIC_SRC = fs.readFileSync(path.join(ROOT, 'shared/logic.js'), 'utf8');
const NARRATIVE_SRC = fs.readFileSync(path.join(ROOT, 'shared/narrative.js'), 'utf8');

const AUTO_GEN = '// ⚠️ 本文件由 scripts/build.js 从 shared/ 自动生成，请勿直接编辑\n';

// 知识库：浏览器全局 window.TIANJI
function knowledgeToBrowser(src) {
  return src.replace('module.exports = {', 'window.TIANJI = {');
}
// 知识库：小程序 CommonJS
function knowledgeToMiniprogram(src) {
  return src.replace(
    '// 幸运A · 紫微斗数断语库（通俗白话版）—— 单一数据源，由 scripts/build.js 同步到网站与小程序',
    '// 幸运A · 紫微斗数断语库（通俗白话版）\n' + AUTO_GEN.trimEnd()
  );
}
// 共享逻辑 / 文案层：IIFE 已同时兼容浏览器全局与 CommonJS，两端都只需加生成标记
function iifeToBrowser(src) {
  return AUTO_GEN + src;
}
function iifeToMiniprogram(src) {
  return AUTO_GEN + src;
}

const targets = [
  { path: 'aluck/knowledge.js', content: knowledgeToBrowser(KNOWLEDGE_SRC) },
  { path: 'aluck-miniprogram/lib/knowledge.js', content: knowledgeToMiniprogram(KNOWLEDGE_SRC) },
  { path: 'aluck/logic.js', content: iifeToBrowser(LOGIC_SRC) },
  { path: 'aluck-miniprogram/lib/logic.js', content: iifeToMiniprogram(LOGIC_SRC) },
  { path: 'aluck/narrative.js', content: iifeToBrowser(NARRATIVE_SRC) },
  { path: 'aluck-miniprogram/lib/narrative.js', content: iifeToMiniprogram(NARRATIVE_SRC) },
];

let dirty = false;
for (const t of targets) {
  const abs = path.join(ROOT, t.path);
  const current = fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : '';
  if (current === t.content) {
    console.log(`  ✓ ${t.path} 已是最新`);
  } else if (CHECK_ONLY) {
    console.error(`  ✗ ${t.path} 与单一数据源不一致，请运行 node scripts/build.js`);
    dirty = true;
  } else {
    fs.writeFileSync(abs, t.content, 'utf8');
    console.log(`  ↓ ${t.path} 已更新`);
  }
}

if (dirty) process.exit(1);
console.log(CHECK_ONLY ? '校验通过：所有生成文件均为最新。' : '构建完成。');
