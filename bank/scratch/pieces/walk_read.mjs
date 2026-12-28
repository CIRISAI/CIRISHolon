// A record's own walk between law 7's walls, read beside law 7's boxes of the same sets: node walk_read.mjs NAME [SLOPE ERR]
// frames_NAME/box_SET_SEED.json are the record's boxes (chainR.sh). At one wall distance the walls' push under the record, less law 7's, is the
// push the record's piece keeps. SLOPE is the reader's forecast of it, the piece's slope in ln rho, kJ/mol (read.mjs), ERR its error.
// The first 10 ps kept of law 7's boxes are taken, as the record's boxes keep 10 ps. Errors are over the boxes of a set.
import { readdirSync, existsSync } from 'node:fs';
import * as L from './lib.mjs';
const name = process.argv[2], slope = Number(process.argv[3] ?? NaN), err = Number(process.argv[4] ?? NaN), dir = `${L.HERE}frames_${name}/`, STIFF = 2330;
const ofBox = (file, upTo) => { const fs = L.framesOf(file).slice(0, upTo); return { push: L.mean(fs.map((f) => 0.5 * (f.push[0] + f.push[1]))), rho: L.mean(fs.map((f) => f.rho10)), e: L.mean(fs.map((f) => f.e10)), n: fs.length }; };
const pm = (v, d = 2) => `${L.mean(v) >= 0 ? '+' : '−'}${Math.abs(L.mean(v)).toFixed(d)} ± ${L.sem(v).toFixed(d)}`, hyp = (a, b) => Math.hypot(L.sem(a), L.sem(b));
export function readWalk(setsOf7, setsOfR) {
  const out = {};
  for (const set of L.SETS) { const a = setsOf7[set] ?? [], b = setsOfR[set] ?? []; if (a.length < 3 || b.length < 3) continue;
    const dp = L.mean(b.map((x) => x.push)) - L.mean(a.map((x) => x.push)), ep = hyp(a.map((x) => x.push), b.map((x) => x.push)), rho = L.mean(a.map((x) => x.rho));
    out[set] = { boxes: [a.length, b.length], rho, push7: a.map((x) => x.push), pushR: b.map((x) => x.push), dp, ep, drho: 100 * (L.mean(b.map((x) => x.rho)) / rho - 1), erho: 100 * hyp(a.map((x) => x.rho), b.map((x) => x.rho)) / rho,
      de: L.mean(b.map((x) => x.e)) - L.mean(a.map((x) => x.e)), ee: hyp(a.map((x) => x.e), b.map((x) => x.e)), n: (1000 * rho) / L.MOLAR }; }
  return out;
}
if (process.argv[1].endsWith('/walk_read.mjs')) {
  if (!existsSync(dir)) throw new Error(`no folder ${dir}: chainR.sh walks the record's boxes`);
  const r = {}, s7 = {};
  for (const f of readdirSync(dir).filter((x) => /^box_(zero|mid|hi)_\d+\.json$/.test(x)).sort()) { const set = /^box_(\w+)_\d+/.exec(f)[1], b = ofBox(`${dir}${f}`, 20); if (b.n === 20) (r[set] ??= []).push(b); }
  for (const b of L.boxes()) (s7[b.set] ??= []).push(ofBox(b.file, 20));
  const out = readWalk(s7, r);
  if (!Object.keys(out).length) console.log('no set has three whole boxes of the record yet');
  for (const [set, o] of Object.entries(out)) {
    const fore = Number.isFinite(slope) ? `; the reader's forecast ${(o.n * slope).toFixed(2)} ± ${(o.n * err).toFixed(2)} MPa: ${(Math.abs(o.dp - (o.n * slope)) / Math.hypot(o.ep, o.n * err)).toFixed(1)} errors apart` : '';
    console.log(`${set} (${o.boxes[1]} boxes of the record, ${o.boxes[0]} of law 7, ${o.rho.toFixed(4)} g/cm3): the walls' push ${pm(o.pushR, 1)} for law 7's ${pm(o.push7, 1)} MPa: the record keeps ${o.dp >= 0 ? '+' : '−'}${Math.abs(o.dp).toFixed(2)} ± ${o.ep.toFixed(2)} MPa${fore}`);
    console.log(`   the density at one pressure moves by ${(-100 * o.dp / STIFF).toFixed(2)} ± ${(100 * o.ep / STIFF).toFixed(2)} % (K = 2,330 MPa); the middle half's density stands ${o.drho.toFixed(2)} ± ${o.erho.toFixed(2)} % apart; the energy ${o.de.toFixed(3)} ± ${o.ee.toFixed(3)} kJ/mol a molecule apart`);
  }
}
