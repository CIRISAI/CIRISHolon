// The two waters the live cube runs on, read from their sheets and their pages, so that no number is typed twice.
//   node waters.mjs --own DIR --to DIR
// --own is a folder of the kernel's own water. Where it holds sheet5v.json it is the builder's own folder (examples/
// sheet5v.rs): sheet5v.bin, and in sheet5v.json the six numbers in f_law's order (flow), the critical point and where
// ice melts at one atmosphere. Else it is a folder of the page on that water: its sheet5.bin and its walk-engine.js,
// which holds the six numbers in f_law, the guards, the critical point and the heats. Real water's are the site's
// page, docs/water-cube, and the six numbers the kernel's gate hands it (scripts5h.mjs, TYPED).
// It writes waters.json beside this file, and the two sheets into --to: sheet_real.bin and sheet_own.bin.
// A water is { name, six, guards [hot, cold], tlo, thi, ptop, faceRate, crit [K, Pa], heats, sheet { bytes, sha256,
// span } }:
//   six      ice's, the liquid's and steam's conductivities, W/m/K, and their heats, J/kg/K, as f_law takes them;
//   guards   20 K under the sheet's hot end and 8 K over its cold end;
//   tlo, thi the temperature slider's ends: 5 K over the cold end and 110 K under the hot one. Where a water's ice
//            melts less than 20 K over its sheet's cold end (law 5's ice is tied at 197 K on a sheet that ends at
//            196 K), the cold guard stands 1 K over the cold end and the slider goes down to the end itself: a skin
//            of ice forms at the top, and no read leaves the sheet;
//   melt, boil, triple  a builder's folder: where ice melts and the liquid boils at one atmosphere, K, and the
//            triple point [K, Pa]; the scenes' steps and words are made from them (live-scenes.js);
//   rho300   a builder's folder: the liquid's density at 300 K and one atmosphere and its error, kg/m³;
//   law, errors  a builder's folder: the law's name, and the errors of crit [K, Pa] and of melt and boil, K;
//   ptop     the pressure slider's top, Pa: the page's own, or the sheet's top less 30 MPa, whichever is less. The
//            water's own weight at three gravities is under that 30 MPa;
//   faceRate how fast a held face moves to the slider, kelvins a second of the cube's time; null is at once. The
//            kernel's own takes 10. With a step from 300 to 440 K on all six faces under 500 atm, 86,964 reads leave
//            its sheet in 30 s, and cells pass the faces by 299 K. At 10 and at 20 K a second none do, up to 640 K
//            and 690 atm;
//   heats    ice's and the liquid's conductivity and heat, for the zoom's row.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TYPED } from '../scripts5h.mjs';

const here = dirname(fileURLToPath(import.meta.url)), opt = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const own = opt('--own'), to = opt('--to');
if (!own || !to) { console.log('usage: node waters.mjs --own DIR --to DIR'); process.exit(2); }

// the sheet's span: the least and the most temperature of its nodes, K, and their greatest pressure, Pa
function spanOf(b) {
  const n = b.readUInt32LE(8); let lo = Infinity, hi = -Infinity, p = -Infinity;
  for (let i = 0; i < n; i++) { const T = b.readDoubleLE(32 + (32 * i)); lo = Math.min(lo, T); hi = Math.max(hi, T); p = Math.max(p, b.readDoubleLE(40 + (32 * i))); }
  return [lo, hi, p];
}
function one(name, dir, six, { over = 8, end = 5, faceRate = null } = {}) {
  const text = readFileSync(join(dir, 'walk-engine.js'), 'utf8'), b = readFileSync(join(dir, 'sheet5.bin')), [lo, hi, top] = spanOf(b);
  const read = (re) => { const m = text.match(re); if (!m) throw new Error(`${dir}: ${re} is not found`); return m.slice(1).map(Number); };
  const [hot, cold] = read(/GUARD_HOT = ([\d.e]+), GUARD_COLD = ([\d.e]+);/), [atms] = read(/PTOP = ([\d.e]+) \* ATM/), [atm] = read(/ATM = (\d+)/);
  if (hot !== hi - 20 || cold !== lo + 8) throw new Error(`${name}: the page's guards ${hot}, ${cold} K are not the span's`);
  return { name, six: six ?? read(/f_law', ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+), ([\d.]+)\)/), guards: [hot, lo + over], tlo: lo + end, thi: hi - 110, ptop: Math.min(atms * atm, top - 3e7), faceRate,
    crit: read(/T_CRIT = ([\d.]+), P_CRIT = ([\d.e]+);/), heats: read(/K_ICE = ([\d.]+), K_LIQ = ([\d.]+), C_ICE = ([\d.]+), C_LIQ = ([\d.]+);/),
    sheet: { bytes: b.length, sha256: createHash('sha256').update(b).digest('hex'), span: [lo, hi, top] } };
}
// the builder's folder: every number from sheet5v.json and from the sheet's own nodes
function built(name, dir, ptopPage, faceRate) {
  const j = JSON.parse(readFileSync(join(dir, 'sheet5v.json'), 'utf8')), b = readFileSync(join(dir, 'sheet5v.bin')), [lo, hi, top] = spanOf(b);
  const num = (k) => { const x = j.numbers[k]; if (!x || x.value === null) throw new Error(`${dir}: sheet5v.json has no ${k}`); return x; };
  if (b.length !== j.sheet.bytes) throw new Error(`${dir}: sheet5v.bin has ${b.length} bytes, and sheet5v.json says ${j.sheet.bytes}`);
  const tc = num('critical temperature'), pc = num('critical pressure'), tm = num('ice melts at 1 atm'), tb = num('the liquid boils at 1 atm'), tt = num('triple temperature'), pt = num('triple pressure'), r3 = num('liquid at 300 K and 1 atm: density'), near = tm.value < lo + 20, six = j.flow;
  if (pc.unit !== 'MPa' || six.length !== 6) throw new Error(`${dir}: sheet5v.json is of another shape`);
  return { name, law: j.law, six, guards: [hi - 20, lo + (near ? 1 : 8)], tlo: lo + (near ? 0 : 5), thi: hi - 110, ptop: Math.min(ptopPage, top - 3e7), faceRate,
    crit: [tc.value, 1e6 * pc.value], melt: tm.value, boil: tb.value, triple: [tt.value, 1e6 * pt.value], rho300: [1000 * r3.value, 1000 * r3.error], errors: { crit: [tc.error, 1e6 * pc.error], melt: tm.error, boil: tb.error }, heats: [six[0], six[1], six[3], six[4]],
    sheet: { bytes: b.length, sha256: createHash('sha256').update(b).digest('hex'), span: [lo, hi, top] } };
}
const site = join(here, '../../../docs/water-cube'), isBuilt = existsSync(join(own, 'sheet5v.json'));
const files = { real: join(site, 'sheet5.bin'), own: join(own, isBuilt ? 'sheet5v.bin' : 'sheet5.bin') };
const real = one('real water', site, TYPED);
const waters = { real, own: isBuilt ? built("the kernel's own water", own, real.ptop, 10) : one("the kernel's own water", own, null, { over: 1, end: 0, faceRate: 10 }) };
writeFileSync(join(here, 'waters.json'), `${JSON.stringify(waters, null, 1)}\n`);
mkdirSync(to, { recursive: true });
for (const k of Object.keys(files)) { copyFileSync(files[k], join(to, `sheet_${k}.bin`)); console.log(`${k}: ${JSON.stringify(waters[k])}`); }
