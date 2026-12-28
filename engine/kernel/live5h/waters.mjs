// The two waters the page runs on, read from their sheets, so that no number is typed twice.
//   node waters.mjs --own DIR
// DIR is the folder the referee's builder wrote for the kernel's own water (examples/sheet5v.rs): sheet5v.bin, and in
// sheet5v.json the six numbers in f_law's order (flow), the critical and the triple point, where ice melts and the
// liquid boils at one atmosphere, and the liquid's density at 300 K, each with its error. Real water's are the site's
// page, docs/water-cube (its sheet5.bin, and the guards and the critical point in walk-engine.js), and the six numbers
// the kernel's gate hands it (scripts5h.mjs, TYPED).
// It writes waters.js and the own water's sheet, sheet5v.bin, into docs/water-cube, and keeps sheet5v.json in own/
// beside this file. docs/water-cube/smoke-waters.mjs forms waters.js again from those files and compares.
// A water is { name, six, guards [hot, cold], tlo, thi, ptop, faceRate, crit [K, Pa], heats, sheet { file, bytes,
// sha256, span } }:
//   six      ice's, the liquid's and steam's conductivities, W/m/K, and their heats, J/kg/K, as f_law takes them;
//   guards   20 K under the sheet's hot end and 8 K over its cold end;
//   tlo, thi the temperature slider's ends: 5 K over the cold end and 110 K under the hot one. Where a water's ice
//            melts less than 20 K over its sheet's cold end, the cold guard stands 1 K over the cold end and the
//            slider goes down to the end itself: a skin of ice forms at the top, and no read leaves the sheet;
//   ptop     the pressure slider's top, Pa: the page's own, or the sheet's top less 30 MPa, whichever is less. The
//            water's own weight at three gravities is under that 30 MPa;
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
//   melt, boil, triple  where ice melts and the liquid boils at one atmosphere, K, and the triple point [K, Pa]; the
//            scenes' steps and words are made from them (docs/water-cube/own-scenes.js);
//   rho300   the liquid's density at 300 K and one atmosphere and its error, kg/m³;
//   errors   of crit [K, Pa] and of melt and boil, K.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TYPED } from '../scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url));
export const SITE = join(here, '../../../docs/water-cube'), KEPT = join(here, 'own/sheet5v.json'), FACE_RATE = 10;
const sha = (b) => createHash('sha256').update(b).digest('hex');

// the sheet's span: the least and the most temperature of its nodes, K, and their greatest pressure, Pa
function spanOf(b) {
  const n = b.readUInt32LE(8); let lo = Infinity, hi = -Infinity, p = -Infinity;
  for (let i = 0; i < n; i++) { const T = b.readDoubleLE(32 + (32 * i)); lo = Math.min(lo, T); hi = Math.max(hi, T); p = Math.max(p, b.readDoubleLE(40 + (32 * i))); }
  return [lo, hi, p];
}
// the page's side by side, read from a sheet's bytes by the kernel
const reader = new WebAssembly.Module(readFileSync(join(SITE, 'kernel_s5h.wasm')));
function sideOf(b) {
  const X = new WebAssembly.Instance(reader, {}).exports, p = 101325, out = {}; new Uint8Array(X.memory.buffer).set(b, X.p_base()); if (X.p_boot(b.length) <= 0) throw new Error('the kernel refuses the sheet');
  const h = (k) => X.p_out(11 + k) + p * X.p_out(8 + k);
  if (X.p_lens(p, 1) >= 0) { const k = X.p_phase(0) === 1 ? 1 : 0; out.melt = X.p_out(0); out.ice = 1 / X.p_out(8 + k); }
  if (X.p_lens(p, 0) >= 0) { out.boil = X.p_out(0); out.away = Math.abs(h(0) - h(1)); }
  if (X.p_tp(300, p) >= 0 && X.p_phase(0) === 1) { out.liquid = 1 / X.p_out(2); const a = X.p_tp(305, p) >= 0 ? X.p_tph() : NaN, c = X.p_tp(295, p) >= 0 ? X.p_tph() : NaN; if (a > c) out.warm = (a - c) / 10; }
  return out;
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
// the kernel's own water: every number from the builder's sheet5v.json (its text) and from the sheet's own nodes
function ownOf(text, b, ptopPage) {
  const j = JSON.parse(text), [lo, hi, top] = spanOf(b);
  const num = (k) => { const x = j.numbers[k]; if (!x || x.value === null) throw new Error(`sheet5v.json has no ${k}`); return x; };
  if (b.length !== j.sheet.bytes) throw new Error(`sheet5v.bin has ${b.length} bytes, and sheet5v.json says ${j.sheet.bytes}`);
  const tc = num('critical temperature'), pc = num('critical pressure'), tm = num('ice melts at 1 atm'), tb = num('the liquid boils at 1 atm'), tt = num('triple temperature'), pt = num('triple pressure');
  const r3 = num('liquid at 300 K and 1 atm: density'), near = tm.value < lo + 20, six = j.flow;
  if (pc.unit !== 'MPa' || pt.unit !== 'MPa' || r3.unit !== 'g/cm3' || six.length !== 6) throw new Error('sheet5v.json is of another shape');
  return { name: "the kernel's own water", law: j.law, six, guards: [hi - 20, lo + (near ? 1 : 8)], tlo: lo + (near ? 0 : 5), thi: hi - 110, ptop: Math.min(ptopPage, top - 3e7), faceRate: FACE_RATE,
    crit: [tc.value, 1e6 * pc.value], melt: tm.value, boil: tb.value, triple: [tt.value, 1e6 * pt.value], rho300: [1000 * r3.value, 1000 * r3.error],
    errors: { crit: [tc.error, 1e6 * pc.error], melt: tm.error, boil: tb.error }, heats: [six[0], six[1], six[3], six[4]], side: sideOf(b),
    sheet: { file: 'sheet5v.bin', bytes: b.length, sha256: sha(b), span: [lo, hi, top] } };
}
// both waters, and the text of waters.js. site: the page's folder; json: the text of the own water's sheet5v.json;
// bin: the bytes of its sheet
export function watersOf(site, json, bin) { const real = realOf(site); return { real, own: ownOf(json, bin, real.ptop) }; }
export const textOf = (waters) => '// docs/water-cube/waters.js: the two waters of the page. engine/kernel/live5h/waters.mjs writes this file from the\n'
  + `// sheets, and it is not edited by hand.\nexport default ${JSON.stringify(waters, null, 1)};\n`;

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  const at = process.argv.indexOf('--own'), own = at > 0 ? process.argv[at + 1] : null;
  if (!own) { console.log('usage: node waters.mjs --own DIR'); process.exit(2); }
  const json = readFileSync(join(own, 'sheet5v.json'), 'utf8'), bin = readFileSync(join(own, 'sheet5v.bin')), waters = watersOf(SITE, json, bin);
  writeFileSync(join(SITE, 'waters.js'), textOf(waters)); writeFileSync(join(SITE, 'sheet5v.bin'), bin);
  mkdirSync(dirname(KEPT), { recursive: true }); if (resolve(own, 'sheet5v.json') !== KEPT) copyFileSync(join(own, 'sheet5v.json'), KEPT);
  for (const k of Object.keys(waters)) console.log(`${k}: ${JSON.stringify(waters[k])}`);
}
