// E4: E3 over many starts. For each price, the ratio of its reading to read = 1's at the same budget, start by
// start: the median, and in how many starts it is below 1.
// usage: node e4_batch.mjs RULE GUARD BUDGET [EVERY]
import { compare } from './alloc_lib.mjs';

const RULE = Number(process.argv[2] ?? 1), GUARD = Number(process.argv[3] ?? 0), BUDGET = Number(process.argv[4] ?? 216);
const EVERY = Number(process.argv[5] ?? 1);
const READS = [1, 2, 4, 8, 16, 32, 64];
const names = (process.argv[6] ?? 'one,g,relO,relK,absO,dl0.01,dl0.03,dl0.1,sq0.03,sq0.1').split(',');
const arms = names.map((nm) => [1, nm]).concat([[0, 'one']]);
const starts = [];
for (const W of [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]) for (const P of [1, 2]) starts.push({ W, P });

const res = [];
for (const st of starts) res.push(compare({ rule: RULE, guard: GUARD, W: st.W, P: st.P, budget: BUDGET, H: 64, arms, reads: READS, every: EVERY }));
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : 0.5 * (b[b.length / 2 - 1] + b[b.length / 2]); };
console.log(`rule ${RULE} guard ${GUARD} budget ${BUDGET}, allocation renewed every ${EVERY} frame(s); ${starts.length} starts (W 3..30 by 3, positions 1 and 2)`);
console.log(`unframed uu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.uuAll[i])).toFixed(3)}`).join(' ')}`);
const base = 'B:one';
console.log(`read = 1 (Bits): fu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.arms[base].fuAll[i])).toFixed(3)}`).join(' ')}; fine molecules (mean) ${med(res.map((r) => r.arms[base].fineMean)).toFixed(1)}; transitions (median) ${med(res.map((r) => r.arms[base].trans))}`);
console.log(`\nfu(arm)/fu(read = 1) over ALL molecules: median over starts [starts below 1 of ${starts.length}] at frames ${READS.join(', ')}`);
for (const key of Object.keys(res[0].arms)) {
  if (key === base) continue;
  const cols = READS.map((h, i) => { const q = res.map((r) => r.arms[key].fuAll[i] / r.arms[base].fuAll[i]); return `${med(q).toFixed(3)} [${String(q.filter((x) => x < 1).length).padStart(2)}]`; });
  const traps = res.filter((r) => r.arms[key].trap).length;
  console.log(`  ${key.padEnd(9)} ${cols.join('  ')}  fine ${med(res.map((r) => r.arms[key].fineMean)).toFixed(1)} trans ${med(res.map((r) => r.arms[key].trans))}${traps ? ' TRAPS ' + traps : ''}`);
}
console.log(`\nfu(arm)/fu(read = 1) over the BOX's molecules at the start:`);
for (const key of Object.keys(res[0].arms)) {
  if (key === base) continue;
  const cols = READS.map((h, i) => { const q = res.map((r) => r.arms[key].fuBox[i] / r.arms[base].fuBox[i]); return `${med(q).toFixed(3)} [${String(q.filter((x) => x < 1).length).padStart(2)}]`; });
  console.log(`  ${key.padEnd(9)} ${cols.join('  ')}`);
}
process.exit(0);
