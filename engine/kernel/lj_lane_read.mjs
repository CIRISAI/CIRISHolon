// Reads the lane records of SPEC_L2_AMEND3: LJ2 (c) (levels 2, 3, 4 on P through l2_rule2(.., 6, 0) and through
// l2_level(k) after a fac_k = 2 rule: the 24 totals equal in bits), JP6, LJ4 (PRICE-FORM-1's three arms within 1e-8 on
// each axis of PV; the calibration rows), LJ7 on the lane. usage: node lj_lane_read.mjs
import { readFileSync, existsSync } from 'node:fs';
const R = 'l2j_runs', L = 'l2_runs';
const J = (f) => JSON.parse(readFileSync(f, 'utf8'));
let ok = true;
const audit = (r) => r.audit ? (r.audit.ok && !r.void) : !r.void;
for (const k of [2, 3, 4]) {
  const a = J(`${L}/L2G3_l2jrule2_P_L${k}.json`), b = J(`${L}/L2G3_l2j_P_L${k}.json`);
  const eq = JSON.stringify(a.device_tot) === JSON.stringify(b.device_tot) && JSON.stringify(a.tot) === JSON.stringify(b.tot);
  ok &&= eq && audit(a) && audit(b);
  console.log(`LJ2c level ${k}: l2_rule2(.., 6, 0) and l2_level(${k}) after a fac_k = 2 rule: 24 totals ${eq ? 'equal in bits' : 'DIFFER'}; audits ${audit(a)}, ${audit(b)}; header ${JSON.stringify(b.header_rule)}`);
}
console.log(`GATE LJ2c ${ok ? 'PASS' : 'FAIL'}`);
if (existsSync(`${R}/JP6_lane_P_L2_level_after_fac2.json`)) {
  const a = J(`${L}/L2G3_l2jrule2_P_L2.json`), p = J(`${R}/JP6_lane_P_L2_level_after_fac2.json`);
  const eq = JSON.stringify(a.device_tot) === JSON.stringify(p.device_tot);
  console.log(`PLANT JP6 ${eq ? 'NOT CAUGHT' : 'CAUGHT'} (LJ2c level 2: totals ${eq ? 'equal' : 'differ'}; planted header fac_k ${p.header_rule[8]}, fac ${p.header_rule[9]})`);
}
let ok4 = true;
const arms = [['coarse', [-6.1368170089, -6.1368169530, -6.1368165756]], ['refined', [-6.1369249016, -6.1369240452, -6.1369237415]], ['dir8', [-6.1354771591, -6.1354771637, -6.1354768253]]];
for (const [n, want] of arms) {
  const r = J(`${R}/LJ4_arm_${n}.json`);
  const d = r.pv.map((v, j) => v - want[j]);
  const g = d.every((x) => Math.abs(x) <= 1e-8) && audit(r);
  ok4 &&= g;
  console.log(`LJ4 arm ${n} ${r.rule}: PV ${r.pv.map((v) => v.toFixed(10)).join(', ')}; minus the record ${d.map((x) => x.toExponential(2)).join(', ')} (bar 1e-8); audit ${audit(r)}  ${g ? 'PASS' : 'FAIL'}`);
}
const gc = [6.719864131756, 6.719985124956, 6.720000248328, 6.720002138725];
[9, 12, 15, 18].forEach((m, i) => {
  const r = J(`${R}/LJ4_cal_m${m}.json`);
  const g = Math.abs(r.cal[6] - gc[i]) <= 1e-10 && Math.abs(r.cal[4] - 4.9596831808) <= 1e-9 && !r.void;
  ok4 &&= g;
  console.log(`LJ4 cal m = ${m}: channel 6 ${r.cal[6].toFixed(12)} (record ${gc[i]}, ${(r.cal[6] - gc[i]).toExponential(2)}), channel 4 ${r.cal[4].toFixed(10)} (${(r.cal[4] - 4.9596831808).toExponential(2)})  ${g ? 'PASS' : 'FAIL'}`);
});
console.log(`LJ4 arms and calibration rows (lane) ${ok4 ? 'PASS' : 'FAIL'}`);
const t15 = J(`${R}/LJ7_lane_cal_m15.json`).cal, t18 = J(`${R}/LJ7_lane_cal_m18.json`).cal;
const rich = (k) => t18[k] + (t18[k] - t15[k]) / 7;
const e0 = 48 * Math.log(4 / 3), e2 = 30.69649688977;
const g7 = Math.abs(rich(0) - e0) <= 1e-8 * e0 && Math.abs(rich(1)) <= 1e-8 && Math.abs(rich(2) - e2) <= 1e-8 * e2;
console.log(`LJ7 lane: channel 0 ${rich(0).toFixed(12)} (rel ${(Math.abs(rich(0) - e0) / e0).toExponential(2)}), channel 1 ${rich(1).toExponential(3)}, channel 2 ${rich(2).toFixed(12)} (rel ${(Math.abs(rich(2) - e2) / e2).toExponential(2)})  ${g7 ? 'PASS' : 'FAIL'}`);
