// Mobile smoke tests: validates current Aluck chart engine, narrative and local history serialization.
const assert = require("node:assert/strict");
global.self = global;

const { astro } = require("../aluck-miniprogram/lib/iztro.min.js");
const T = require("../aluck-miniprogram/lib/knowledge.js");
const L = require("../aluck-miniprogram/lib/logic.js");
const N = require("../aluck-miniprogram/lib/narrative.js");
const { parseLunar, dayCn } = require("./date-utils.js");

const lunarCases = [
  ["2026年正月初一", 1, 1, false],
  ["2026年七月初十", 7, 10, false],
  ["2026年十一月廿九", 11, 29, false],
  ["2026年冬月初十", 11, 10, false],
  ["2026年十二月三十", 12, 30, false],
  ["2026年腊月廿九", 12, 29, false],
  ["2026年闰二月廿九", 2, 29, true],
];
for (const [value, month, day, leap] of lunarCases) {
  assert.deepEqual(parseLunar(value), { month, day, leap }, `Lunar date parse failed: ${value}`);
}
assert.equal(parseLunar("not a lunar date"), null, "Invalid lunar date must be rejected");
for (let day = 1; day <= 30; day += 1) {
  assert.deepEqual(parseLunar(`2026年七月${dayCn(day)}`), { month: 7, day, leap: false },
    `Lunar day ${day} must round-trip`);
}

const chart = astro.bySolar("1990-08-16", 6, "男");
assert.equal(chart.palaces.length, 12, "Zi Wei chart must contain 12 palaces");

const birthYear = Number(String(chart.solarDate).slice(0, 4));
const narrative = N.tell(chart, birthYear, T, L);
assert.ok(narrative.summary && narrative.summary.zonglun, "Narrative summary must be generated");
assert.equal(narrative.palaces.length, 12, "Narrative must cover all 12 palaces");
assert.ok(Array.isArray(narrative.yearly) && narrative.yearly.length === 3, "Narrative must include three years");

// Local history stores a complete result object; ensure the data is serializable for AsyncStorage.
const payload = { chart, narrative, gender: "男" };
const serialized = JSON.stringify(payload);
assert.ok(serialized && serialized.length > 1000, "Chart report must serialize for local history");
const restored = JSON.parse(serialized);
assert.equal(restored.chart.palaces.length, 12, "Restored local chart history must remain readable");

// Validate lunar round-trip for a known input shape used by the app form.
const lunarChart = astro.byLunar("1990-7-7", 6, "男", false);
const roundTrip = astro.bySolar(lunarChart.solarDate, 6, "男");
assert.equal(roundTrip.lunarDate.split("年")[1], "七月初七", "Lunar date must round-trip correctly");

console.log("Mobile smoke tests passed: solar chart, 12 palaces, narrative, serialization, and lunar round-trip.");

// Regenerate the app icon first: the committed icon.png may be truncated,
// and the binary cannot be repaired through text-only pushes. This also
// ensures the later native prebuild step uses a valid icon.
require("./scripts/generate-icon.js").generateIcon();

;(() => {
  const fs = require("node:fs");
  const path = require("node:path");
  const appConfig = JSON.parse(fs.readFileSync(path.join(__dirname, "app.json"), "utf8"));
  const iconPath = path.resolve(__dirname, appConfig.expo.icon);
  if (!fs.existsSync(iconPath)) throw new Error(`Expo icon file is missing: ${iconPath}`);
  const png = fs.readFileSync(iconPath);
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (png.length < 33 || !png.subarray(0, 8).equals(signature)) {
    throw new Error("Expo icon is not a valid PNG file.");
  }
  const crc32 = (bytes) => {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit++) {
        crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
      }
    }
    return (crc ^ 0xffffffff) >>> 0;
  };
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width !== 1024 || height !== 1024) {
    throw new Error(`Expo app icon must be 1024x1024; got ${width}x${height}.`);
  }
  let offset = 8;
  let sawHeader = false;
  let sawData = false;
  let sawEnd = false;
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString("ascii", offset + 4, offset + 8);
    const crcOffset = offset + 8 + length;
    if (crcOffset + 4 > png.length) throw new Error(`Truncated PNG chunk: ${type}`);
    const actual = png.readUInt32BE(crcOffset);
    const expected = crc32(png.subarray(offset + 4, crcOffset));
    if (actual !== expected) throw new Error(`PNG CRC mismatch in ${type} chunk.`);
    if (type === "IHDR") sawHeader = true;
    if (type === "IDAT") sawData = true;
    if (type === "IEND") { sawEnd = true; offset = crcOffset + 4; break; }
    offset = crcOffset + 4;
  }
  if (!sawHeader || !sawData || !sawEnd || offset !== png.length) {
    throw new Error("PNG structure is incomplete or contains trailing bytes.");
  }
  console.log("Expo app icon PNG validation passed (1024x1024, CRC verified).");
})();
