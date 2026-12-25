// E5: the measured one-frame defect as the price, beside the banked-velocity form, over many starts.
// usage: node e5_batch.mjs RULE GUARD BUDGET [SET]
import { compare } from './alloc2_lib.mjs';

const RULE = Number(process.argv[2] ?? 1), GUARD = Number(process.argv[3] ?? 0), BUDGET = Number(process.argv[4] ?? 216);
const SET = process.argv[5] ?? 'a';
const READS = [1, 2, 4, 8, 16, 32, 64];
const car = RULE === 3 ? 'rest' : 'object';
const ARMS = {
  a: [
    ['one', 1, { kind: 'one' }],
    ['vel', 1, { kind: 'vel', carriage: car }],
    ['disp1', 1, { kind: 'disp', carriage: car, win: 1 }],
    ['disp2', 1, { kind: 'disp', carriage: car, win: 2 }],
    ['disp4', 1, { kind: 'disp', carriage: car, win: 4 }],
    ['disp8', 1, { kind: 'disp', carriage: car, win: 8 }],
    ['disp1a.5', 1, { kind: 'disp', carriage: car, win: 1, age: 0.5 }],
    ['disp1a.8', 1, { kind: 'disp', carriage: car, win: 1, age: 0.8 }],
    ['vela.5', 1, { kind: 'vel', carriage: car, age: 0.5 }],
    ['vela.8', 1, { kind: 'vel', carriage: car, age: 0.8 }],
  ],
  k: [
    ['one', 1, { kind: 'one' }],
    ['vel', 1, { kind: 'vel', carriage: car }],
    ['ke', 1, { kind: 'ke', carriage: car, quantum: 1 / 1024 }],
    ['keObj', 1, { kind: 'ke', carriage: 'object', quantum: 1 / 1024 }],
    ['keRest', 1, { kind: 'ke', carriage: 'rest', quantum: 1 / 1024 }],
    ['disp1', 1, { kind: 'disp', carriage: car, win: 1 }],
    ['ring', 0, { kind: 'one' }],
  ],
  q: [
    ['one', 1, { kind: 'one' }],
    ['disp1', 1, { kind: 'disp', carriage: car, win: 1 }],
    ['disp1q-3', 1, { kind: 'disp', carriage: car, win: 1, quantum: 1e-3 }],
    ['disp1q-2', 1, { kind: 'disp', carriage: car, win: 1, quantum: 1e-2 }],
    ['disp1q3-2', 1, { kind: 'disp', carriage: car, win: 1, quantum: 3e-2 }],
    ['disp1q-1', 1, { kind: 'disp', carriage: car, win: 1, quantum: 1e-1 }],
  ],
}[SET];
const starts = [];
for (const W of [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]) for (const P of [1, 2]) starts.push({ W, P });
const res = [];
for (const st of starts) res.push(compare({ rule: RULE, guard: GUARD, W: st.W, P: st.P, budget: BUDGET, H: 64, arms: ARMS, reads: READS }));
const med = (a) => { const b = a.slice().sort((x, y) => x - y); return b.length % 2 ? b[(b.length - 1) / 2] : 0.5 * (b[b.length / 2 - 1] + b[b.length / 2]); };
console.log(`rule ${RULE} guard ${GUARD} budget ${BUDGET} carriage ${car}; ${starts.length} starts (W 3..30 by 3, positions 1 and 2); allocation renewed after every close`);
console.log(`unframed uu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.uuAll[i])).toFixed(3)}`).join(' ')}`);
const baseK = 'one';
console.log(`read = 1: fu over all, median: ${READS.map((h, i) => `${h}:${med(res.map((r) => r.arms[baseK].fuAll[i])).toFixed(3)}`).join(' ')}; fine ${med(res.map((r) => r.arms[baseK].fineMean)).toFixed(1)}; transitions ${med(res.map((r) => r.arms[baseK].trans))}`);
for (const [tag, key] of [['ALL molecules', 'fuAll'], ["the BOX's molecules", 'fuBox']]) {
  console.log(`\nfu(arm)/fu(read = 1) over ${tag}: median [starts below 1 of ${starts.length}] at frames ${READS.join(', ')}`);
  for (const [label] of ARMS) {
    if (label === baseK) continue;
    const cols = READS.map((h, i) => { const q = res.map((r) => r.arms[label][key][i] / r.arms[baseK][key][i]); return `${med(q).toFixed(3)} [${String(q.filter((x) => x < 1).length).padStart(2)}]`; });
    const traps = res.filter((r) => r.arms[label].trap).length;
    console.log(`  ${label.padEnd(10)} ${cols.join('  ')}  fine ${med(res.map((r) => r.arms[label].fineMean)).toFixed(1)} trans ${med(res.map((r) => r.arms[label].trans))} refus ${med(res.map((r) => r.arms[label].refusals))}${traps ? ' TRAPS ' + traps : ''}`);
  }
}
process.exit(0);
