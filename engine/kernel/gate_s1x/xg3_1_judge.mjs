// SPEC_S1X XG3(1), judged: each banked VALUES and BRANCH line against the kernel's line, by section 8's classes. A number of the kernel's
// line is within its bar when |kernel_printed - banked| <= e_row (then |kernel - banked| <= u/2 + e_row, the contract's test, since the
// kernel's printed number is within u/2 of the kernel's value). Rows whose bar this script holds: (ii) exact and adiabatic, (iii), (v)
// per axis and profile, the time-boundary R_k rows. Any other line must be byte-equal; a word that differs is class E and red.
// usage: node xg3_1_judge.mjs <banked.vb> <kernel.vb>     prints a verdict, exit 1 on red
import { readFileSync } from 'node:fs';
const [A, B] = process.argv.slice(2).map((p) => readFileSync(p, 'utf8').split('\n').filter(Boolean));
const eD = (n) => 2 * 3.203e-9 * (n / 64) ** 2;
const ev = 1e-12;
const NUM = /[-+]?\d+\.?\d*(?:e[-+]?\d+)?/gi;
// bars for the numbers of a line, in order of appearance (null: must be equal)
function bars(line) {
  const nums = line.match(NUM) || [];
  const b = nums.map(() => 0);
  let m;
  if ((m = line.match(/^VALUES \(ii\) prof (S|R) nc (\d+) eps \S+ (adiabatic|exact) (axis \d|all axes)/))) {
    const N = Number(m[2]); const prof = m[1]; const kind = m[3];
    // numbers: [nc, eps, (axis)?, max, min, median, pf max, pf min, pf median, odd max, odd min, odd median]
    const base = m[4] === 'all axes' ? 2 : 3;
    const e = kind === 'exact' ? eD(N) : 6 * N * ev;
    for (let i = 0; i < 3; i++) b[base + i] = e;
    for (let i = 3; i < 6; i++) b[base + i] = e / (3 * N);
    for (let i = 6; i < 9; i++) b[base + i] = kind === 'adiabatic' && prof === 'S' ? 1e-12 : e;
    return b;
  }
  if ((m = line.match(/^VALUES \(iii\) R nc (\d+) eps \S+ (axis \d|all axes)/))) {
    const base = m[2] === 'all axes' ? 2 : 3;
    b[base] = eD(Number(m[1])); b[base + 1] = eD(Number(m[1]));
    return b;
  }
  if ((m = line.match(/^VALUES \(v\) axis \d prof \S nc (\d+) eps/))) {
    // [axis, nc, eps, D adiabatic, D exact, D_tot x3, the 3 of "3 N_c", 3 N_c, eps-odd, p_minus, W]
    const N = Number(m[1]);
    b[3] = 1e-12; b[4] = eD(N); b[5] = b[6] = b[7] = eD(N); b[10] = eD(N); b[11] = 1e-24; b[12] = 7e-24;
    return b;
  }
  if ((m = line.match(/^VALUES \(amendment\) eps \S+: R_k largest (\S+) median (\S+);/))) {
    b[1] = 2 * Math.sqrt(Number(m[1])) * 1e-13; b[2] = 2 * Math.sqrt(Number(m[2])) * 1e-13;
    return b;
  }
  return b;
}
let eq = 0, within = 0; const red = [];
if (A.length !== B.length) { console.log(`XG3(1) RED: ${A.length} banked lines, ${B.length} kernel lines`); process.exit(1); }
for (let i = 0; i < A.length; i++) {
  if (A[i] === B[i]) { eq++; continue; }
  const na = A[i].match(NUM) || [], nb = B[i].match(NUM) || [];
  if (A[i].replace(NUM, '#') !== B[i].replace(NUM, '#') || na.length !== nb.length) { red.push(`line ${i + 1}: words differ (class E): ${A[i].slice(0, 80)}`); continue; }
  const b = bars(A[i]);
  let ok = true; let worst = 0;
  for (let j = 0; j < na.length; j++) {
    if (na[j] === nb[j]) continue;
    const d = Math.abs(Number(na[j]) - Number(nb[j]));
    if (!(d <= b[j])) { ok = false; red.push(`line ${i + 1} number ${j}: ${na[j]} -> ${nb[j]}, |d| ${d.toExponential(3)} over its bar ${b[j].toExponential(3)}: ${A[i].slice(0, 70)}`); }
    else worst = Math.max(worst, d / b[j]);
  }
  if (ok) within++;
}
console.log(`XG3(1) ${eq} lines byte-equal, ${within} within their bars, ${red.length} red of ${A.length}${red.length ? '\n  ' + red.slice(0, 10).join('\n  ') : ''}`);
console.log(red.length ? 'XG3(1) RED' : 'XG3(1) GREEN');
process.exit(red.length ? 1 : 0);
