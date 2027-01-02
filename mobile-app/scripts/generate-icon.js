#!/usr/bin/env node
// Generate the Aluck app icon (1024x1024 opaque PNG).
//
// Pure Node.js standard library only (zlib/fs/path), so CI can regenerate
// the icon before smoke tests and native prebuild without any installed
// imaging dependency. The output is deterministic: running this script
// repeatedly produces byte-identical files.
//
// Design: rice-paper background (#FAF7F1), ink astrolabe rings with twelve
// tick marks, and a cinnabar-red letter "A" in the centre.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");

const SIZE = 1024;
const CENTER = SIZE / 2;

const PAPER = [250, 247, 241]; // #FAF7F1
const INK = [43, 38, 32]; // #2B2620
const CINNABAR = [176, 58, 46]; // #B03A2E
const GOLD = [176, 141, 87]; // #B08D57

function blend(base, color, coverage) {
  if (coverage <= 0) return base;
  if (coverage >= 1) return color;
  return base.map((b, i) => Math.round(b + (color[i] - b) * coverage));
}

// Anti-aliased coverage for a stroke centred at the given distance.
function strokeCoverage(distance, halfWidth) {
  return Math.max(0, Math.min(1, halfWidth + 0.5 - distance));
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq === 0
    ? 0
    : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSq));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

// Letter "A" geometry (apex, feet, crossbar).
const APEX = [512, 296];
const LEFT_FOOT = [360, 728];
const RIGHT_FOOT = [664, 728];
const CROSS_Y = 604;
// X positions of the two legs at the crossbar height.
const crossT = (CROSS_Y - APEX[1]) / (LEFT_FOOT[1] - APEX[1]);
const CROSS_LEFT = [APEX[0] + crossT * (LEFT_FOOT[0] - APEX[0]), CROSS_Y];
const CROSS_RIGHT = [APEX[0] + crossT * (RIGHT_FOOT[0] - APEX[0]), CROSS_Y];
const A_SEGMENTS = [
  [APEX, LEFT_FOOT],
  [APEX, RIGHT_FOOT],
  [CROSS_LEFT, CROSS_RIGHT],
];
const A_HALF_WIDTH = 30;

// Astrolabe rings: [radius, half width, colour].
const RINGS = [
  [404, 9, INK],
  [344, 4, GOLD],
];

// Twelve tick marks between the rings.
const TICKS = [];
for (let i = 0; i < 12; i += 1) {
  const angle = (i * 30 * Math.PI) / 180;
  TICKS.push([
    [CENTER + 358 * Math.cos(angle), CENTER + 358 * Math.sin(angle)],
    [CENTER + 390 * Math.cos(angle), CENTER + 390 * Math.sin(angle)],
  ]);
}
const TICK_HALF_WIDTH = 5;

function pixel(x, y) {
  const px = x + 0.5;
  const py = y + 0.5;
  let color = PAPER;

  const radius = Math.hypot(px - CENTER, py - CENTER);
  for (const [ringRadius, halfWidth, ringColor] of RINGS) {
    const coverage = strokeCoverage(Math.abs(radius - ringRadius), halfWidth);
    color = blend(color, ringColor, coverage);
  }

  if (radius > 340 && radius < 410) {
    for (const [start, end] of TICKS) {
      const distance = segmentDistance(px, py, start[0], start[1], end[0], end[1]);
      color = blend(color, INK, strokeCoverage(distance, TICK_HALF_WIDTH));
    }
  }

  if (px > 320 && px < 704 && py > 250 && py < 770) {
    let distance = Infinity;
    for (const [a, b] of A_SEGMENTS) {
      distance = Math.min(distance, segmentDistance(px, py, a[0], a[1], b[0], b[1]));
    }
    color = blend(color, CINNABAR, strokeCoverage(distance, A_HALF_WIDTH));
  }

  return color;
}

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const header = Buffer.alloc(8);
  header.writeUInt32BE(data.length, 0);
  header.write(type, 4, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([header.subarray(4), data])), 0);
  return Buffer.concat([header, data, crc]);
}

function generateIcon(outputPath) {
  const target = outputPath
    ? path.resolve(outputPath)
    : path.join(__dirname, "..", "assets", "icon.png");

  const raw = Buffer.alloc(SIZE * (1 + SIZE * 3));
  let offset = 0;
  for (let y = 0; y < SIZE; y += 1) {
    raw[offset] = 0; // filter type: none
    offset += 1;
    for (let x = 0; x < SIZE; x += 1) {
      const [r, g, b] = pixel(x, y);
      raw[offset] = r;
      raw[offset + 1] = g;
      raw[offset + 2] = b;
      offset += 3;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(SIZE, 0);
  ihdr.writeUInt32BE(SIZE, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, png);
  return target;
}

if (require.main === module) {
  const output = generateIcon(process.argv[2]);
  const size = fs.statSync(output).size;
  console.log(`Wrote ${output} (${SIZE}x${SIZE}, ${size} bytes)`);
}

module.exports = { generateIcon };
