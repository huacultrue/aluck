// Mobile smoke tests: validates current Aluck chart engine, narrative and local history serialization.
const assert = require("node:assert/strict");
global.self = global;

const { astro } = require("../aluck-miniprogram/lib/iztro.min.js");
const T = require("../aluck-miniprogram/lib/knowledge.js");
const L = require("../aluck-miniprogram/lib/logic.js");
const N = require("../aluck-miniprogram/lib/narrative.js");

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
