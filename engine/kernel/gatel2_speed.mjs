// L2G5's reading (SPEC_L2 section 9): the median ns a point of each side over its passes, the ratio, the bar (the
// kernel at most one quarter of the instrument's time on P and on d9). usage: node gatel2_speed.mjs [--plant lp13]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const lp13 = process.argv.includes('--plant') && process.argv.includes('lp13');
const med = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const ns = (f) => readFileSync(join(here, 'l2_runs', f), 'utf8').split('\n').filter((l) => / pass: /.test(l)).map((l) => Number(l.match(/: (\d+) ns/)[1]));
let ok = true;
for (const w of ['Cc00o0', 'Cc55o0']) {
  const inst = ns(`L2G5_${w}_instrument.log`);
  const ker = lp13 ? inst : ns(`L2G5_${w}_kernel.log`);
  const mi = med(inst), mk = med(ker), ratio = mi / mk;
  const good = mk <= mi / 4;
  ok &&= good;
  console.log(`  ${w}: instrument ${mi.toFixed(0)} ns, kernel ${mk.toFixed(0)} ns a point (medians of ${inst.length} and ${ker.length} passes); the kernel is ${ratio.toFixed(2)} times faster; bar 4: ${good ? 'met' : 'missed'}`);
}
console.log(`GATE L2G5${lp13 ? ' (plant lp13)' : ''} ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
