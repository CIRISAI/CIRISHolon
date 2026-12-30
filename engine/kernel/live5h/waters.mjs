// The two waters the page runs on, read from their sheets, so that no number is typed twice.
//   node waters.mjs --own DIR
// DIR is the folder the referee's builder wrote for the kernel's own water (examples/sheet5v.rs): sheet5v.bin, and in
// sheet5v.json the six numbers in f_law's order (flow), the critical and the triple point, where ice melts and the
// liquid boils at one atmosphere, and the liquid's density at 300 K, each with its error; and beside them the
// readings of the walks that it was built from, readings.json. Real water's are the site's
// page, docs/water-cube (its sheet5.bin, and the guards and the critical point in walk-engine.js), and the six numbers
// the kernel's gate hands it (scripts5h.mjs, TYPED).
// It writes waters.js and the own water's sheet, sheet5v.bin, into docs/water-cube, and keeps sheet5v.json and
// readings.json in own/ beside this file. docs/water-cube/smoke-waters.mjs forms waters.js again from those files and compares.
// A water is { name, six, guards [hot, cold], tlo, thi, ptop, faceRate, crit [K, Pa], heats, sheet { file, bytes,
// sha256, span } }:
//   six      ice's, the liquid's and steam's conductivities, W/m/K, and their heats, J/kg/K, as f_law takes them;
//   guards   20 K under the sheet's hot end and 8 K over its cold end;
//   tlo, thi the temperature slider's ends: 5 K over the cold end and 110 K under the hot one. Where a water's ice
//            melts less than 20 K over its sheet's cold end, the cold guard stands 1 K over the cold end and the
//            slider goes down to the end itself: a skin of ice forms at the top, and no read leaves the sheet;
//   ptop     the pressure slider's top, Pa. Real water's is the page's own, or its sheet's top less 30 MPa, whichever
//            is less: the water's own weight at three gravities is under that 30 MPa. The kernel's own water's is a
//            third of the greatest pressure that its walks read, in whole tens of MPa, so that the water under the
//            slider's air and its weight stands on walks. A fall presses it much harder. Its ice under 70 MPa of air
//            and three gravities, thrown from wall to wall, met 396 MPa, and a cell pressed past the sheet's end
//            stops pushing back and piles up. So a sheet that ends under ten times the slider's top is refused;
//   faceRate how fast a held face moves to the slider, kelvins a second of the cube's time; null is at once. The
//            kernel's own takes 10. On law 5's sheet, with a step from 300 to 440 K on all six faces under 500 atm,
//            86,964 reads left the sheet in 30 s. At 10 and at 20 K a second none did, up to 640 K and 690 atm;
//   heats    ice's and the liquid's conductivity and heat, for the zoom's row;
//   side     the page's side by side, at one atmosphere, read from the water's sheet by the kernel's own reader (the
//            module's p_ calls), both waters by the same calls: ice where it melts and the liquid at 300 K, kg/m³; where
//            ice melts and the liquid boils, K; the heat that boils it away, J/kg; and the liquid's heat at 300 K,
//            J/kg/K, over 10 K. What a sheet does not hold is left out;
// and the kernel's own water has besides:
//   law      the law's name, as the builder wrote it;
//   walked   the greatest pressure that its walks read, Pa. From there to the sheet's end stands the function that was
//            fitted to them, carried on;
//   melt, boil, triple  where ice melts and the liquid boils at one atmosphere, K, and the triple point [K, Pa]; the
//            scenes' steps and words are made from them (docs/water-cube/own-scenes.js);
//   rho300   the liquid's density at 300 K and one atmosphere and its error, kg/m³;
//   errors   of crit [K, Pa] and of melt and boil, K. Where widen.json stands beside the sheet, { widen, of, why }, the
//            errors of the numbers it names are the sheet's times its factor.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TYPED } from '../scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SITE = join(here, '../../../docs/water-cube'), KEPT = join(here, 'own/sheet5v.json'), READ = join(here, 'own/readings.json'), FACE_RATE = 10;
const sha = (b) => createHash('sha256').update(b).digest('hex');

// the sheet's span: the least and the most temperature of its nodes, K, and their greatest pressure, Pa
function spanOf(b) {
  const n = b.readUInt32LE(8); let lo = Infinity, hi = -Infinity, p = -Infinity;
  for (let i = 0; i < n; i++) { const T = b.readDoubleLE(32 + (32 * i)); lo = Math.min(lo, T); hi = Math.max(hi, T); p = Math.max(p, b.readDoubleLE(40 + (32 * i))); }
  return [lo, hi, p];
}
// the page's side by side, read from a sheet's bytes by the kernel
const reader = new WebAssembly.Module(readFileSync(join(SITE, 'kernel_s6a.wasm')));
function sideOf(b) {
  const X = new WebAssembly.Instance(reader, {}).exports, p = 101325, out = {}; new Uint8Array(X.memory.buffer).set(b, X.p_base()); if (X.p_boot(b.length) <= 0) throw new Error('the kernel refuses the sheet');
  const h = (k) => X.p_out(11 + k) + p * X.p_out(8 + k);
  if (X.p_lens(p, 1) >= 0) { const k = X.p_phase(0) === 1 ? 1 : 0; out.melt = X.p_out(0); out.ice = 1 / X.p_out(8 + k); }
  if (X.p_lens(p, 0) >= 0) { out.boil = X.p_out(0); out.away = Math.abs(h(0) - h(1)); }
  if (X.p_tp(300, p) >= 0 && X.p_phase(0) === 1) { out.liquid = 1 / X.p_out(2); const a = X.p_tp(305, p) >= 0 ? X.p_tph() : NaN, c = X.p_tp(295, p) >= 0 ? X.p_tph() : NaN; if (a > c) out.warm = (a - c) / 10; const v = (T) => (X.p_tp(T, p) >= 0 && X.p_phase(0) === 1 ? X.p_out(2) : NaN), s = 1e4 * out.liquid * (v(305) - v(295)) / 10; if (Number.isFinite(s)) out.swell = s; }
  return out;
}
// the own water's weights, kg/m³, that its molecules in the zoom are laid by (docs/water-cube/cube-own.js, SHEET, and
// cube-molecules.js, RANGES.ownSteam, both written by water_runs/page/set_law.mjs):
//   ice      [K, weight] at 1 atm, at 205 and 230 K and where it melts;  heavy: at 205 K under the page's most air
//   water    beside its steam (at 1 atm where it does not boil), and pressed, under the page's most air
//   dense    steam beside its liquid at 640 K, or at 15 K under the critical point where that is colder: the heaviest that the kernel's box is asked for
//   steam    beside its liquid, up to the lightest that the kernel's box holds (13.1), and 5% over it: what the model is run at
function statesOf(b, ptop, tc, pc) {
  const X = new WebAssembly.Instance(reader, {}).exports, atm = 101325; new Uint8Array(X.memory.buffer).set(b, X.p_base()); X.p_boot(b.length);
  const at = (T, p, phase) => { if (X.p_tp(T, p) < 0 || X.p_phase(0) !== phase) throw new Error(`the sheet has no ${phase === 2 ? 'ice' : 'liquid'} at ${T} K and ${p} Pa`); return Number((1 / X.p_out(2)).toFixed(1)); };
  X.p_lens(atm, 1); const melt = X.p_out(0); X.p_lens(atm, 0); const boil = X.p_out(0);
  const beside = (T) => { let a = Math.log(700), c = Math.log(0.999 * pc); for (let i = 0; i < 60; i++) { const m = (a + c) / 2; if (X.p_lens(Math.exp(m), 0) < 0) throw new Error(`no line at ${Math.exp(m)} Pa`); if (X.p_out(0) < T) a = m; else c = m; } X.p_lens(Math.exp(c), 0); if (Math.abs(X.p_out(0) - T) > 0.01) throw new Error(`no steam beside a liquid at ${T} K`); return [Math.exp(c), 1 / Math.max(X.p_out(8), X.p_out(9))]; };
  const cold = Math.round(melt - 2.5), water = [[cold, at(melt + 1, atm, 1)]]; for (const T of [300, 414, 450, 473, 523, 565]) { if (T > tc - 40) throw new Error(`the liquid at ${T} K stands too near the critical point`); water.push([T, at(T, T > boil ? 1.02 * beside(T)[0] : atm, 1)]); }
  const dense = Number(beside(Math.min(640, tc - 15))[1].toFixed(1));
  const steam = [], low = Math.ceil((melt + 25) / 25) * 25; let T = low; for (; ; T += 25) { const r = beside(T)[1]; if (r > 13.1) break; steam.push([T, r]); }
  let lo = T - 25, hi = T; while (hi - lo > 0.5) { const m = (lo + hi) / 2; if (beside(m)[1] > 13.1) hi = m; else lo = m; } steam.push([Math.ceil(hi), 13.1]);
  { const [[Ta, a], [Tb, c]] = steam, q = Math.log(c / a) / (1 / Ta - 1 / Tb); for (let t = low - 25; t >= 250; t -= 25) steam.unshift([t, a * Math.exp(q * (1 / Ta - 1 / t))]); }
  return { ice: [[205, at(205, atm, 2)], [230, at(230, atm, 2)], [Number((melt - 0.2).toFixed(1)), at(melt - 0.2, atm, 2)]], heavy: at(205, ptop, 2), water, pressed: [260, 300, 450].map((t) => Math.max(t, Math.round(melt + 1))).map((t) => [t, at(t, ptop, 1)]), dense, steam: steam.map(([t, r]) => [t, Number((1.05 * r).toPrecision(3))]) };
}
// real water, from the site's page as it stands
function realOf(dir) {
  const text = readFileSync(join(dir, 'walk-engine.js'), 'utf8'), b = readFileSync(join(dir, 'sheet5.bin')), [lo, hi, top] = spanOf(b);
  const read = (re) => { const m = text.match(re); if (!m) throw new Error(`${dir}: ${re} is not found`); return m.slice(1).map(Number); };
  const [hot, cold] = read(/GUARD_HOT = ([\d.e]+), GUARD_COLD = ([\d.e]+);/), [atms] = read(/PTOP = ([\d.e]+) \* ATM/), [atm] = read(/ATM = (\d+)/);
  if (hot !== hi - 20 || cold !== lo + 8) throw new Error(`real water: the page's guards ${hot}, ${cold} K are not the span's`);
  return { name: 'real water', six: TYPED, guards: [hot, cold], tlo: lo + 5, thi: hi - 110, ptop: Math.min(atms * atm, top - 3e7), faceRate: null,
    crit: read(/T_CRIT = ([\d.]+), P_CRIT = ([\d.e]+);/), heats: read(/K_ICE = ([\d.]+), K_LIQ = ([\d.]+), C_ICE = ([\d.]+), C_LIQ = ([\d.]+);/), side: sideOf(b),
    sheet: { file: 'sheet5.bin', bytes: b.length, sha256: sha(b), span: [lo, hi, top] } };
}
// the kernel's own water: every number from the builder's sheet5v.json (its text), from the readings it was built from
// (their text) and from the sheet's own nodes
function ownOf(text, b, ptopPage, wide, readings) {
  const j = JSON.parse(text), [lo, hi, top] = spanOf(b), w = wide ? JSON.parse(wide) : null, r = JSON.parse(readings);
  if (r.law !== j.law || r.region.pmax !== j.region.pmax || !r.W1.length) throw new Error('readings.json is not what sheet5v.json was built from');
  const walked = 1e6 * Math.max(...r.W1.map((x) => x.p[0])), ptop = Math.min(ptopPage, 1e7 * Math.floor(walked / 3e7));
  if (top < 10 * ptop) throw new Error(`the own water's sheet ends at ${(top / 1e6).toFixed(0)} MPa, and its slider goes to ${(ptop / 1e6).toFixed(0)}: a fall under that air leaves it`);
  if (w) {
    if (!(w.widen >= 1) || !Array.isArray(w.of)) throw new Error('widen.json is of another shape');
    for (const k of w.of) { if (!j.numbers[k]) throw new Error(`widen.json names ${k}, which sheet5v.json has not`); j.numbers[k].error *= w.widen; }
  }
  const num = (k) => { const x = j.numbers[k]; if (!x || x.value === null) throw new Error(`sheet5v.json has no ${k}`); return x; };
  if (b.length !== j.sheet.bytes) throw new Error(`sheet5v.bin has ${b.length} bytes, and sheet5v.json says ${j.sheet.bytes}`);
  const tc = num('critical temperature'), pc = num('critical pressure'), tm = num('ice melts at 1 atm'), tb = num('the liquid boils at 1 atm'), tt = num('triple temperature'), pt = num('triple pressure');
  const r3 = num('liquid at 300 K and 1 atm: density'), near = tm.value < lo + 20, six = j.flow;
  if (pc.unit !== 'MPa' || pt.unit !== 'MPa' || r3.unit !== 'g/cm3' || six.length !== 6) throw new Error('sheet5v.json is of another shape');
  return { name: "the kernel's own water", law: j.law, six, guards: [hi - 20, lo + (near ? 1 : 8)], tlo: lo + (near ? 0 : 5), thi: hi - 110, ptop, walked, faceRate: FACE_RATE,
    crit: [tc.value, 1e6 * pc.value], melt: tm.value, boil: tb.value, triple: [tt.value, 1e6 * pt.value], rho300: [1000 * r3.value, 1000 * r3.error],
    errors: { crit: [tc.error, 1e6 * pc.error], melt: tm.error, boil: tb.error }, heats: [six[0], six[1], six[3], six[4]], side: sideOf(b), states: statesOf(b, ptop, tc.value, 1e6 * pc.value),
    sheet: { file: 'sheet5v.bin', bytes: b.length, sha256: sha(b), span: [lo, hi, top] } };
}
// both waters, and the text of waters.js. site: the page's folder; json: the text of the own water's sheet5v.json;
// bin: the bytes of its sheet
// wide: the text of its widen.json, where there is one; readings: the text of its readings.json
export function watersOf(site, json, bin, wide, readings) { const real = realOf(site); return { real, own: ownOf(json, bin, real.ptop, wide, readings) }; }
export const textOf = (waters) => '// docs/water-cube/waters.js: the two waters of the page. engine/kernel/live5h/waters.mjs writes this file from the\n'
  + `// sheets, and it is not edited by hand.\nexport default ${JSON.stringify(waters, null, 1)};\n`;

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--own'), own = at > 0 ? process.argv[at + 1] : null;
  if (!own) { console.log('usage: node waters.mjs --own DIR'); process.exit(2); }
  const json = readFileSync(join(own, 'sheet5v.json'), 'utf8'), bin = readFileSync(join(own, 'sheet5v.bin')), readings = readFileSync(join(own, 'readings.json'), 'utf8'), wide = existsSync(join(own, 'widen.json')) ? readFileSync(join(own, 'widen.json'), 'utf8') : null, waters = watersOf(SITE, json, bin, wide, readings);
  writeFileSync(join(SITE, 'waters.js'), textOf(waters)); writeFileSync(join(SITE, 'sheet5v.bin'), bin);
  mkdirSync(dirname(KEPT), { recursive: true }); if (resolve(own, 'sheet5v.json') !== KEPT) { copyFileSync(join(own, 'sheet5v.json'), KEPT); copyFileSync(join(own, 'readings.json'), READ); }
  for (const k of Object.keys(waters)) console.log(`${k}: ${JSON.stringify(waters[k])}`);
}
