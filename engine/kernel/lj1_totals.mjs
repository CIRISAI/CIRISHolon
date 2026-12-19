// LJ1's totals check (SPEC_L2_AMEND3 section 5): on P at a rule, the lane's 24 totals (as the lane reports them) and its
// 8 calibration totals equal, bit for bit, SPEC_L2 section 3's host rule (rising d, Neumaier) applied to the referee's
// per-direction values (gatel2j_ref parts: 33 f64 a direction, 24 PART, count, 8 CAL); and the lane's per-direction
// values equal the referee's. usage: node lj1_totals.mjs <ref_parts.bin> <lane_run.json> <lane_parts.bin> <lane_cal.json> <lane_cal_parts.bin>
import { readFileSync } from 'node:fs';
const [refF, runF, lpF, calF, lcF] = process.argv.slice(2);
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
const ref = readFileSync(refF), lp = readFileSync(lpF), lc = readFileSync(lcF);
const run = JSON.parse(readFileSync(runF, 'utf8')), cal = JSON.parse(readFileSync(calF, 'utf8'));
const nd = ref.length / 264;
function neu(get, k) {
  const s = new Float64Array(k), c = new Float64Array(k);
  for (let d = 0; d < nd; d++) for (let i = 0; i < k; i++) {
    const p = get(d, i), t = s[i] + p;
    if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
    s[i] = t;
  }
  return Array.from(s, (x, i) => hex(x + c[i]));
}
let dirBad = 0, calBad = 0;
for (let d = 0; d < nd; d++) {
  for (let i = 0; i < 24; i++) if (ref.readBigUInt64LE(d * 264 + 8 * i) !== lp.readBigUInt64LE(d * 200 + 8 * i)) { dirBad++; break; }
  if (ref.readDoubleLE(d * 264 + 192) !== Number(lp.readBigInt64LE(d * 200 + 192))) dirBad++;
  for (let i = 0; i < 8; i++) if (ref.readBigUInt64LE(d * 264 + 200 + 8 * i) !== lc.readBigUInt64LE(d * 72 + 8 * i)) { calBad++; break; }
}
const t24 = neu((d, i) => ref.readDoubleLE(d * 264 + 8 * i), 24);
const t8 = neu((d, i) => ref.readDoubleLE(d * 264 + 200 + 8 * i), 8);
const dev = run.device_tot ?? run.tot;
const ok24 = JSON.stringify(dev) === JSON.stringify(t24), ok8 = JSON.stringify(cal.cal_hex) === JSON.stringify(t8);
console.log(`${runF.split('/').pop()}: ${nd} directions; per-direction PART+count differing from the referee: ${dirBad}; CAL differing: ${calBad}`);
console.log(`  the lane's 24 totals (as reported) ${ok24 ? '==' : '!='} host rule on the referee's values${ok24 ? '' : `: first at ${dev.findIndex((x, i) => x !== t24[i])} (${dev.find((x, i) => x !== t24[i])} vs ${t24[dev.findIndex((x, i) => x !== t24[i])]})`}`);
console.log(`  the lane's 8 calibration totals ${ok8 ? '==' : '!='} host rule on the referee's values`);
const ok = ok24 && ok8 && dirBad === 0 && calBad === 0;
console.log(`LJ1 totals ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
