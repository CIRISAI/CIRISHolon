// SPEC_S1X XG3(1): the banked VALUES and BRANCH lines against the same lines printed by the moved host with the kernel answering every
// bound call. Equal lines are counted. For a line that differs, every number is paired with the banked one and its difference is
// printed against half a unit of the banked number's last printed digit (u/2); a word that differs (a branch name, a count, a pair) is
// printed as class E. The bar of each row (section 8's table) is applied by the reader of this list; this script prints, it does not
// rule. usage: node xg3_1_compare.mjs <banked.vb> <kernel.vb>
import { readFileSync } from 'node:fs';
const [a, b] = process.argv.slice(2).map((p) => readFileSync(p, 'utf8').split('\n').filter(Boolean));
if (a.length !== b.length) { console.log(`XG3(1) line count differs: banked ${a.length}, kernel ${b.length}`); process.exit(1); }
const num = /[-+]?\d+\.?\d*(?:e[-+]?\d+)?/gi;
const unit = (s) => {
  const m = s.match(/^[-+]?(\d+)(?:\.(\d*))?(?:e([-+]?\d+))?$/i);
  const dec = m[2] ? m[2].length : 0;
  const ex = m[3] ? Number(m[3]) : 0;
  return Math.pow(10, ex - dec);
};
let eq = 0; const diff = [];
for (let i = 0; i < a.length; i++) {
  if (a[i] === b[i]) { eq++; continue; }
  const na = a[i].match(num) || [], nb = b[i].match(num) || [];
  const wa = a[i].replace(num, '#'), wb = b[i].replace(num, '#');
  const items = [];
  if (wa !== wb || na.length !== nb.length) items.push('WORDS DIFFER (class E)');
  for (let j = 0; j < Math.min(na.length, nb.length); j++) {
    if (na[j] === nb[j]) continue;
    const d = Math.abs(Number(na[j]) - Number(nb[j]));
    const u = unit(na[j]);
    items.push(`${na[j]} -> ${nb[j]} (|d| ${d.toExponential(3)}, u/2 ${(u / 2).toExponential(1)}, |d| - u/2 = ${(d - u / 2).toExponential(2)})`);
  }
  diff.push(`line ${i + 1}: ${a[i].slice(0, 90)} ...\n    ${items.join('\n    ')}`);
}
console.log(`XG3(1) ${eq} of ${a.length} lines byte-equal; ${diff.length} differ`);
for (const d of diff) console.log(d);
