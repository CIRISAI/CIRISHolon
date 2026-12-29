// The two waters the page runs on, read from their sheets, so that no number is typed twice.
//   node waters.mjs --own DIR
// DIR is the folder the referee's builder wrote for the kernel's own water (examples/sheet6b.rs): sheet6b.bin, and in
// sheet6b.json the six numbers in f_law's order (flow), the critical and the triple point, where ice melts and the
// liquid boils at one atmosphere, and the liquid's density at 300 K, each with its error. Beside them stand the
// readings of the walks that it was built from: readings.json, the first walks', and pressed.json, those of the walks
// under more pressure. Real water's are the site's page, docs/water-cube (its sheet5.bin, and the guards, the most air
// and the critical point in walk-engine.js), and the six numbers the kernel's gate hands it (scripts5h.mjs, TYPED).
// It writes waters.js and the own water's sheet, sheet6b.bin, into docs/water-cube, and keeps sheet6b.json,
// readings.json and pressed.json in own/ beside this file. docs/water-cube/smoke-waters.mjs forms waters.js again from
// those files and compares. The sheet before this one stands in own/ too, as sheet5v.bin and sheet5v.json: the gate of
// the new one reads the two side by side (../sheetgate6b.mjs).
// A water is { name, six, guards [hot, cold], tlo, thi, ptop, end, faceRate, crit [K, Pa], heats, side, ice6, ice7,
// sheet { file, bytes, sha256, span } }:
//   six      ice's, the liquid's and steam's conductivities, W/m/K, and their heats, J/kg/K, as f_law takes them;
//   guards   20 K under the sheet's hot end and 3 K over the slider's cold end;
//   tlo, thi the temperature slider's ends. The cold one is 205 K, or 9 K over the sheet's cold end where that is
//            warmer. With 5 K real water's spray falls under its sheet in the hardest falls, and its cube stops. The
//            own water's sheet begins colder, and neither the slider nor the guard follows it down. Its cold rows are
//            for spray. Where the most air is let go over cold ice, ice VII turns to ice VI and swells by a tenth
//            within a fraction of a second, and thin spray cools by some 7 K in one tick. The room under the guard is
//            what counts: on a sheet that ends at 200 K, and on this one with the guard 8 K over its end, that read
//            finds no state, the kernel refuses the amounts, and the cube stops. The hot end is 110 K under real
//            water's hot end. The own water's is 680 K, or 70 K under its sheet's where that is colder: past its
//            critical point, so that the scene of the one fluid is played;
//   ptop     the pressure slider's top, Pa, by one rule for both waters: the greatest whole ten thousand atm, 60,000
//            at most, that lies 1 GPa under the sheet's end and, for the kernel's own water, 2% under the greatest
//            pressure that its walks read. The 1 GPa is room for motion, for water that closes on a wall is pressed far
//            harder than the air presses it (falls.mjs reads how hard). A cell pressed past the sheet's end stops
//            pushing back and piles up. Real water with 0.4 GPa of room, under 60,000 atm, stops in a hard slosh;
//   end      the sheet's end, Pa: the least end of its rows over the slider's heats. Real water's rows end at 6.5 GPa
//            up to 600 K, and higher over that;
//   faceRate how fast a held face moves to the slider, kelvins a second of the cube's time; null is at once. The
//            kernel's own takes 10. On law 5's sheet, with a step from 300 to 440 K on all six faces under 500 atm,
//            86,964 reads left the sheet in 30 s. At 10 and at 20 K a second none did, up to 640 K and 690 atm,
//            nor at 10 up to 680 K;
//   heats    ice's and the liquid's conductivity and heat, for the zoom's row;
//   side     the page's side by side, at one atmosphere, read from the water's sheet by the kernel's own reader (the
//            module's p_ calls), both waters by the same calls: ice where it melts and the liquid at 300 K, kg/m³; where
//            ice melts and the liquid boils, K; the heat that boils it away, J/kg; and the liquid's heat at 300 K,
//            J/kg/K, over 10 K. Under more air: ice6 and ice7, the weights of ice VI and of ice VII, each at its own
//            place at6 and at7, [K, Pa], and melt7, where ice VII melts under the air of at7. What a sheet does not
//            hold is left out;
//   ice6, ice7   where the two pressed ices stand, for the scenes of those names: { there, stands }. there is the
//            phase that the sheet holds at real water's step, the scene's first (cube-scenes.js). stands lists [K, Pa,
//            Pa], the pressures from which and to which the ice stands at a heat, up to the slider's top. Ice VII's is
//            read at the heat of its step. Ice VI's is read there and at every ten kelvins from 300 K down to 240. A
//            heat without the ice is left out;
// and the kernel's own water has besides:
//   law      the law's name, as the builder wrote it;
//   walks    what the walks behind its sheet read, [K, K, Pa] each: from which heat to which, and up to which
//            pressure. The first walks' stands first, and after it that of the walks under more pressure. Past them
//            the sheet holds the functions that were fitted to them, carried on;
//   walked   the greatest pressure that any of them read, Pa;
//   melt, boil, triple  where ice melts and the liquid boils at one atmosphere, K, and the triple point [K, Pa]; the
//            scenes' steps and words are made from them (docs/water-cube/own-scenes.js);
//   rho300   the liquid's density at 300 K and one atmosphere and its error, kg/m³;
//   errors   of crit [K, Pa] and of melt and boil, K. Where widen.json stands beside the sheet, { widen, of, why }, the
//            errors of the numbers it names are the sheet's times its factor.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TYPED } from '../scripts5h.mjs';
import { SCENES } from '../../../docs/water-cube/cube-scenes.js';

const here = dirname(fileURLToPath(import.meta.url)), ATM = 101325;
export const SITE = join(here, '../../../docs/water-cube'), KEPT = join(here, 'own/sheet6b.json'), READ = join(here, 'own/readings.json'), PRESSED = join(here, 'own/pressed.json'), FACE_RATE = 10;
const sha = (b) => createHash('sha256').update(b).digest('hex');

// the sheet's span: the least and the most temperature of its nodes, K, and their greatest pressure, Pa
function spanOf(b) {
  const n = b.readUInt32LE(8); let lo = Infinity, hi = -Infinity, p = -Infinity;
  for (let i = 0; i < n; i++) { const T = b.readDoubleLE(32 + (32 * i)); lo = Math.min(lo, T); hi = Math.max(hi, T); p = Math.max(p, b.readDoubleLE(40 + (32 * i))); }
  return [lo, hi, p];
}
// the least end of a sheet's rows over the heats of a slider, Pa
function endOf(b, tlo, thi) {
  const n = b.readUInt32LE(8), rows = new Map();
  for (let i = 0; i < n; i++) { const T = b.readDoubleLE(32 + (32 * i)); if (T >= tlo && T <= thi) rows.set(T, Math.max(rows.get(T) ?? 0, b.readDoubleLE(40 + (32 * i)))); }
  return Math.min(...rows.values());
}
// the two rules that both waters share: the slider's cold end and the cold guard, K, from the sheet's coldest row, and
// the slider's top, Pa, from the end of its rows and the greatest pressure that its walks read
const coldOf = (lo) => { const tlo = Math.max(205, lo + 9); return [tlo, tlo + 3]; };
const TOP = 6e4 * ATM, STEP = 1e4 * ATM, ROOM = 1e9;
function topOf(name, end, walked = Infinity) {
  const top = Math.min(TOP, STEP * Math.floor(Math.min(end - ROOM, 0.98 * walked) / STEP));
  if (!(top > 0)) throw new Error(`${name}: its sheet ends at ${(end / 1e6).toFixed(0)} MPa and its walks at ${(walked / 1e6).toFixed(0)}, too near for a slider under them`);
  return top;
}
// a sheet in the kernel's reader. phase(T, p) is the number of the phase that stands there alone: 0 steam, 1 the
// liquid, 2 ice Ih, 4 ice VI, 5 ice VII (../briefs/PHASES.md), and -1 on a line and where the sheet holds no state
const reader = new WebAssembly.Module(readFileSync(join(SITE, 'kernel_s6c.wasm')));
function readerOf(b) { const X = new WebAssembly.Instance(reader, {}).exports; new Uint8Array(X.memory.buffer).set(b, X.p_base()); if (X.p_boot(b.length) <= 0) throw new Error('the kernel refuses the sheet'); return X; }
const phaseOf = (X) => (T, p) => (X.p_tp(T, p) >= 0 && X.p_kind() === 0 ? X.p_phase(0) : -1);
// the first and the last pressure, Pa, from one atmosphere to ptop, at which a phase stands at a heat; null where it
// does not, or over less than 20 MPa. A phase stands over one stretch of pressures. near: a pressure that may lie in it
function stretch(X, T, k, ptop, near = 0) {
  const phase = phaseOf(X), is = (p) => phase(T, p) === k, N = Math.ceil(ptop / 2e7); let p = near;
  if (!(p && is(p))) { let i = 0; while (i <= N && !is((p = Math.max(ATM, (ptop * i) / N)))) i++; if (i > N) return null; }
  const edge = (end) => { if (is(end)) return end; let a = p, b = end; while (Math.abs(b - a) > 1e3) { const m = (a + b) / 2; if (is(m)) a = m; else b = m; } return a; }, ends = [edge(ATM), edge(ptop)];
  return ends[1] - ends[0] < 2e7 ? null : ends;
}
// the page's side by side, read from a sheet's bytes by the kernel. The two pressed ices' places are the same for
// both waters: ice VI's is one where both hold it, and ice VII's is the first step of its scene
const STEP6 = SCENES.ice6.steps[0], STEP7 = SCENES.ice7.steps[0], AT6 = [300, 1.5e9], AT7 = [STEP7.T, STEP7.p * ATM];
function sideOf(b) {
  const X = readerOf(b), p = ATM, out = {};
  const h = (k) => X.p_out(11 + k) + p * X.p_out(8 + k);
  if (X.p_lens(p, 1) >= 0) { const k = X.p_phase(0) === 1 ? 1 : 0; out.melt = X.p_out(0); out.ice = 1 / X.p_out(8 + k); }
  if (X.p_lens(p, 0) >= 0) { out.boil = X.p_out(0); out.away = Math.abs(h(0) - h(1)); }
  if (X.p_tp(300, p) >= 0 && X.p_phase(0) === 1) { out.liquid = 1 / X.p_out(2); const a = X.p_tp(305, p) >= 0 ? X.p_tph() : NaN, c = X.p_tp(295, p) >= 0 ? X.p_tph() : NaN; if (a > c) out.warm = (a - c) / 10; const v = (T) => (X.p_tp(T, p) >= 0 && X.p_phase(0) === 1 ? X.p_out(2) : NaN), s = 1e4 * out.liquid * (v(305) - v(295)) / 10; if (Number.isFinite(s)) out.swell = s; }
  const weighs = (at, k) => (phaseOf(X)(...at) === k ? 1 / X.p_out(2) : 0), six = weighs(AT6, 4), seven = weighs(AT7, 5);
  if (six) Object.assign(out, { ice6: six, at6: AT6 }); if (seven) Object.assign(out, { ice7: seven, at7: AT7 });
  if (X.p_lens(AT7[1], 1) >= 0 && [X.p_phase(0), X.p_phase(1)].includes(5)) out.melt7 = X.p_out(0);
  return out;
}
// where an ice stands: k is its number, step the first of its scene, and heats the ones it is asked at
function standsOf(b, ptop, k, step, heats) {
  const X = readerOf(b), stands = []; let near = 0;
  for (const T of heats) { const s = stretch(X, T, k, ptop, near); if (s) { near = (s[0] + s[1]) / 2; stands.push([T, ...s.map(Math.round)]); } }
  return { there: phaseOf(X)(step.T, step.p * ATM), stands };
}
const icesOf = (b, ptop) => ({ ice6: standsOf(b, ptop, 4, STEP6, [...new Set([STEP6.T, 300, 290, 280, 270, 260, 250, 240])]), ice7: standsOf(b, ptop, 5, STEP7, [STEP7.T]) });
// the own water's weights, kg/m³, that its molecules in the zoom are laid by (docs/water-cube/cube-own.js, SHEET, and
// cube-molecules.js, RANGES.ownSteam, both written by water_runs/page/set_law.mjs):
//   ice      ordinary ice, [K, weight], at 1 atm, at 205 and 230 K and where it melts;  heavy: at 205 K under the last
//            pressure at which it stands there
//   water    the liquid beside its steam (at 1 atm where it does not boil), and pressed: under the last pressure at which
//            it stands, or the page's most air where it stays liquid, at 260 K or 1 K over its melting place, 300 and
//            450 K, the hottest heat of ice VII, where it is the heaviest, and 640 K
//   dense    steam beside its liquid at 640 K, or at 15 K under the critical point where that is colder: the heaviest that the kernel's box is asked for
//   steam    beside its liquid, up to the lightest that the kernel's box holds (13.1), and 5% over it: what the model is run at
//   fluid    the one fluid of the scene Supercritical, where the slider reaches 5 K past the critical point: tc, K;
//            from its error over tc to 5 K over the slider's end (a cell swings some kelvins past a face); T, the
//            scene's heat (own-scenes.js); rho, half the liquid's weight at 300 K, for the pool that half fills the
//            cube fills it all
//   ice6, ice7   inside the two sliders' ranges: the least and the greatest heat at which the ice stands, and the least
//            and the greatest weight; and light, its least weight by the heat, as a line that is read straight between
//            its points and lies within half a percent of the sheet's. null where the sheet has none
function statesOf(b, ptop, tc, pc, err, tlo, thi) {
  const X = readerOf(b), atm = ATM, phase = phaseOf(X), NAMES = { 1: 'liquid', 2: 'ice', 4: 'ice VI', 5: 'ice VII' };
  const at = (T, p, k) => { if (phase(T, p) !== k) throw new Error(`the sheet has no ${NAMES[k]} at ${T} K and ${p} Pa`); return Number((1 / X.p_out(2)).toFixed(1)); };
  // the weight of a phase at a heat under the last pressure at which it stands
  const most = (T, k) => { const s = stretch(X, T, k, ptop); if (!s) throw new Error(`the sheet has no ${NAMES[k]} at ${T} K`); return at(T, s[1], k); };
  const iceOf = (k) => {
    // a row of the ice at a heat, from the pressures of the row before it
    const rows = [], row = (T) => { const s = stretch(X, T, k, ptop, near); if (s) { near = (s[0] + s[1]) / 2; rows.push([T, at(T, s[0], k), at(T, s[1], k)]); } return !!s; }; let near = 0;
    for (let T = tlo; T <= thi && (row(T) || !rows.length); T += 5); if (!rows.length) return null;
    for (let T = rows[rows.length - 1][0] + 1, to = Math.min(thi, T + 4); T < to && row(T); T++);
    const light = [rows[0], ...(rows.length > 1 ? [rows[rows.length - 1]] : [])].map(([T, r]) => [T, r]), off = ([T, r]) => { const i = Math.max(1, light.findIndex(([t]) => t >= T)), [a, u] = light[i - 1], [c, v] = light[i]; return Math.abs((u + ((v - u) * (T - a)) / (c - a)) / r - 1); };
    while (light.length > 1) { const far = rows.reduce((x, y) => (off(y) > off(x) ? y : x)); if (off(far) <= 0.005) break; light.push([far[0], far[1]]); light.sort((x, y) => x[0] - y[0]); }
    return { tLo: rows[0][0], tHi: rows[rows.length - 1][0], rhoLo: Math.min(...rows.map((r) => r[1])), rhoHi: Math.max(...rows.map((r) => r[2])), light };
  }, ice6 = iceOf(4), ice7 = iceOf(5);
  X.p_lens(atm, 1); const melt = X.p_out(0); X.p_lens(atm, 0); const boil = X.p_out(0);
  const beside = (T) => { let a = Math.log(700), c = Math.log(0.999 * pc); for (let i = 0; i < 60; i++) { const m = (a + c) / 2; if (X.p_lens(Math.exp(m), 0) < 0) throw new Error(`no line at ${Math.exp(m)} Pa`); if (X.p_out(0) < T) a = m; else c = m; } X.p_lens(Math.exp(c), 0); if (Math.abs(X.p_out(0) - T) > 0.01) throw new Error(`no steam beside a liquid at ${T} K`); return [Math.exp(c), 1 / Math.max(X.p_out(8), X.p_out(9))]; };
  const cold = Math.round(melt - 2.5), water = [[cold, at(melt + 1, atm, 1)]]; for (const T of [300, 414, 450, 473, 523, 565]) { if (T > tc - 40) throw new Error(`the liquid at ${T} K stands too near the critical point`); water.push([T, at(T, T > boil ? 1.02 * beside(T)[0] : atm, 1)]); }
  const dense = Number(beside(Math.min(640, tc - 15))[1].toFixed(1));
  const steam = [], low = Math.ceil((melt + 25) / 25) * 25; let T = low; for (; ; T += 25) { const r = beside(T)[1]; if (r > 13.1) break; steam.push([T, r]); }
  let lo = T - 25, hi = T; while (hi - lo > 0.5) { const m = (lo + hi) / 2; if (beside(m)[1] > 13.1) hi = m; else lo = m; } steam.push([Math.ceil(hi), 13.1]);
  { const [[Ta, a], [Tb, c]] = steam, q = Math.log(c / a) / (1 / Ta - 1 / Tb); for (let t = low - 25; t >= 250; t -= 25) steam.unshift([t, a * Math.exp(q * (1 / Ta - 1 / t))]); }
  const fluid = thi > tc + 5 && ptop > 1.1 * pc ? { tc: Number(tc.toFixed(1)), tLo: Math.ceil(tc + err), T: Math.min(thi, Math.round(tc + 18)), tHi: thi + 5, rho: Math.round(at(300, atm, 1) / 2) } : null;
  return { ...(fluid ? { fluid } : {}), ice: [[205, at(205, atm, 2)], [230, at(230, atm, 2)], [Number((melt - 0.2).toFixed(1)), at(melt - 0.2, atm, 2)]], heavy: most(205, 2), water, pressed: [260, 300, 450, ...(ice7 && ice7.tHi > 450 && ice7.tHi < 640 ? [ice7.tHi] : []), 640].map((t) => Math.max(t, Math.round(melt + 1))).map((t) => [t, most(t, 1)]), ice6, ice7, dense, steam: steam.map(([t, r]) => [t, Number((1.05 * r).toPrecision(3))]) };
}
// real water, from the site's page as it stands: the engine on single ticks (walk-engine.js) plays it alone, and its
// slider is the rule's. Its own cold guard stays at 208 K, for the referee's pins were read with it
function realOf(dir) {
  const text = readFileSync(join(dir, 'walk-engine.js'), 'utf8'), b = readFileSync(join(dir, 'sheet5.bin')), [lo, hi, top] = spanOf(b);
  const read = (re) => { const m = text.match(re); if (!m) throw new Error(`${dir}: ${re} is not found`); return m.slice(1).map(Number); };
  const [hot] = read(/GUARD_HOT = ([\d.e]+), GUARD_COLD = [\d.e]+;/), [atms] = read(/PTOP = ([\d.e]+) \* ATM/), [tlo, guard] = coldOf(lo), thi = hi - 110, end = endOf(b, tlo, thi), ptop = topOf('real water', end);
  if (hot !== hi - 20) throw new Error(`real water: the hot guard ${hot} K is not the span's`);
  if (atms * ATM !== ptop) throw new Error(`real water: the engine on single ticks goes to ${atms} atm, and the slider's rule gives ${ptop / ATM}`);
  return { name: 'real water', six: TYPED, guards: [hot, guard], tlo, thi, ptop, end, faceRate: null,
    crit: read(/T_CRIT = ([\d.]+), P_CRIT = ([\d.e]+);/), heats: read(/K_ICE = ([\d.]+), K_LIQ = ([\d.]+), C_ICE = ([\d.]+), C_LIQ = ([\d.]+);/), side: sideOf(b), ...icesOf(b, ptop),
    sheet: { file: 'sheet5.bin', bytes: b.length, sha256: sha(b), span: [lo, hi, top] } };
}
// the kernel's own water: every number from the builder's sheet6b.json (its text), from the readings it was built from
// (their two texts) and from the sheet's own nodes
function ownOf(text, b, wide, readings, pressed) {
  const j = JSON.parse(text), [lo, hi, top] = spanOf(b), w = wide ? JSON.parse(wide) : null, r = JSON.parse(readings), q = JSON.parse(pressed), rows = ['liquid', 'vi', 'vii'].flatMap((k) => q[k] ?? []);
  if (r.law !== j.law || r.region.pmax !== j.region.pmax || !r.W1.length) throw new Error('readings.json is not what sheet6b.json was built from');
  if (q.join !== j.join || 1e9 * q.top !== j.top || !rows.length || rows.length + rows.filter((x) => x.e).length + q.ties.length !== j.pressed_readings.length) throw new Error('pressed.json is not what sheet6b.json was built from');
  const walks = [[r.region.Tmin, r.region.Tmax, 1e6 * Math.max(...r.W1.map((x) => x.p[0]))], [Math.min(...rows.map((x) => x.T)), Math.max(...rows.map((x) => x.T)), 1e9 * Math.max(...rows.map((x) => x.p))]], walked = Math.max(...walks.map((x) => x[2]));
  if (w) {
    if (!(w.widen >= 1) || !Array.isArray(w.of)) throw new Error('widen.json is of another shape');
    for (const k of w.of) { if (!j.numbers[k]) throw new Error(`widen.json names ${k}, which sheet6b.json has not`); j.numbers[k].error *= w.widen; }
  }
  const num = (k) => { const x = j.numbers[k]; if (!x || x.value === null) throw new Error(`sheet6b.json has no ${k}`); return x; };
  if (b.length !== j.sheet.bytes) throw new Error(`sheet6b.bin has ${b.length} bytes, and sheet6b.json says ${j.sheet.bytes}`);
  const tc = num('critical temperature'), pc = num('critical pressure'), tm = num('ice melts at 1 atm'), tb = num('the liquid boils at 1 atm'), tt = num('triple temperature'), pt = num('triple pressure');
  const r3 = num('liquid at 300 K and 1 atm: density'), six = j.flow, [tlo, guard] = coldOf(lo), thi = Math.min(680, hi - 70), end = endOf(b, tlo, thi), ptop = topOf("the kernel's own water", end, walked);
  if (pc.unit !== 'MPa' || pt.unit !== 'MPa' || r3.unit !== 'g/cm3' || six.length !== 6) throw new Error('sheet6b.json is of another shape');
  return { name: "the kernel's own water", law: j.law, six, guards: [hi - 20, guard], tlo, thi, ptop, end, walks, walked, faceRate: FACE_RATE,
    crit: [tc.value, 1e6 * pc.value], melt: tm.value, boil: tb.value, triple: [tt.value, 1e6 * pt.value], rho300: [1000 * r3.value, 1000 * r3.error],
    errors: { crit: [tc.error, 1e6 * pc.error], melt: tm.error, boil: tb.error }, heats: [six[0], six[1], six[3], six[4]], side: sideOf(b), ...icesOf(b, ptop), states: statesOf(b, ptop, tc.value, 1e6 * pc.value, tc.error, tlo, thi),
    sheet: { file: 'sheet6b.bin', bytes: b.length, sha256: sha(b), span: [lo, hi, top] } };
}
// both waters, and the text of waters.js. site: the page's folder; json: the text of the own water's sheet6b.json;
// bin: the bytes of its sheet; wide: the text of its widen.json, where there is one; readings and pressed: the texts of
// the two files of readings
export function watersOf(site, json, bin, wide, readings, pressed) { return { real: realOf(site), own: ownOf(json, bin, wide, readings, pressed) }; }
export const textOf = (waters) => '// docs/water-cube/waters.js: the two waters of the page. engine/kernel/live5h/waters.mjs writes this file from the\n'
  + `// sheets, and it is not edited by hand.\nexport default ${JSON.stringify(waters, null, 1)};\n`;

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--own'), own = at > 0 ? process.argv[at + 1] : null;
  if (!own) { console.log('usage: node waters.mjs --own DIR'); process.exit(2); }
  const text = (f) => readFileSync(join(own, f), 'utf8'), bin = readFileSync(join(own, 'sheet6b.bin')), waters = watersOf(SITE, text('sheet6b.json'), bin, existsSync(join(own, 'widen.json')) ? text('widen.json') : null, text('readings.json'), text('pressed.json'));
  writeFileSync(join(SITE, 'waters.js'), textOf(waters)); writeFileSync(join(SITE, 'sheet6b.bin'), bin);
  mkdirSync(dirname(KEPT), { recursive: true }); if (resolve(own, 'sheet6b.json') !== KEPT) for (const to of [KEPT, READ, PRESSED]) copyFileSync(join(own, basename(to)), to);
  for (const k of Object.keys(waters)) console.log(`${k}: ${JSON.stringify(waters[k])}`);
}
