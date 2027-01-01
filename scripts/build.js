#!/usr/bin/env node
/**
 * 幸运A · 构建脚本
 *
 * 职责：把 shared/ 下的单一数据源分发成网站与小程序各自需要的格式。
 *  - shared/knowledge.js (module.exports) -> aluck/knowledge.js (window.TIANJI)
 *                                        -> aluck-miniprogram/lib/knowledge.js (module.exports)
 *  - shared/logic.js (IIFE)              -> aluck/logic.js / aluck-miniprogram/lib/logic.js
 *  - shared/narrative.js (IIFE)          -> aluck/narrative.js / aluck-miniprogram/lib/narrative.js
 *  - shared/xiaoliuren.js (IIFE)         -> aluck/xiaoliuren.js / aluck-miniprogram/lib/xiaoliuren.js
 *
 * 用法：node scripts/build.js [--check]
 *  --check 只校验生成结果是否与现有文件一致，不写入（用于 CI / 测试）。
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const CHECK_ONLY = process.argv.includes('--check');

const AUTO_GEN = '// ⚠️ 本文件由 scripts/build.js 从 shared/ 自动生成，请勿直接编辑\n';

function readShared(name) {
  return fs.readFileSync(path.join(ROOT, 'shared', name), 'utf8');
}

function knowledgeToBrowser(src) {
  const marker = 'module.exports = {';
  if (!src.includes(marker)) {
    throw new Error('shared/knowledge.js 缺少预期的 "' + marker + '" 导出语句');
  }
  return AUTO_GEN + src.replace(marker, 'window.TIANJI = {');
}

function knowledgeToMiniprogram(src) {
  return AUTO_GEN + src;
}

function iifeToTarget(src) {
  return AUTO_GEN + src;
}

const KNOWLEDGE_SRC = readShared('knowledge.js');
const LOGIC_SRC = readShared('logic.js');
const NARRATIVE_SRC = readShared('narrative.js');
const XIAOLIUREN_SRC = readShared('xiaoliuren.js');

const targets = [
  { path: 'aluck/knowledge.js', content: knowledgeToBrowser(KNOWLEDGE_SRC) },
  { path: 'aluck-miniprogram/lib/knowledge.js', content: knowledgeToMiniprogram(KNOWLEDGE_SRC) },
  { path: 'aluck/logic.js', content: iifeToTarget(LOGIC_SRC) },
  { path: 'aluck-miniprogram/lib/logic.js', content: iifeToTarget(LOGIC_SRC) },
  { path: 'aluck/narrative.js', content: iifeToTarget(NARRATIVE_SRC) },
  { path: 'aluck-miniprogram/lib/narrative.js', content: iifeToTarget(NARRATIVE_SRC) },
  { path: 'aluck/xiaoliuren.js', content: iifeToTarget(XIAOLIUREN_SRC) },
  { path: 'aluck-miniprogram/lib/xiaoliuren.js', content: iifeToTarget(XIAOLIUREN_SRC) },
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
    fs.mkdirSync(path.dirname(abs), { recursive: true });
    fs.writeFileSync(abs, t.content, 'utf8');
    console.log(`  ↓ ${t.path} 已更新`);
  }
}

if (dirty) process.exit(1);
console.log(CHECK_ONLY ? '校验通过：所有生成文件均为最新。' : '构建完成。');
