import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const reps = [
  [';; Codes: 1 no such tier, 2 the axis or the angle out of range.',
   ';; Codes: 1 no such tier, 2 the axis or the angle out of range; an\n;; axis shorter than 1e-150 is out of range, since below it the squares\n;; of its components fall among the subnormals and the axis is not unit.'],
  ['(if (i32.eqz (f64.gt (local.get $r) (f64.const 0)))',
   '(if (i32.eqz (f64.ge (local.get $r) (f64.const 1e-150)))'],
];
for (const f of [`${W}/60_reader_simd.wat`, `${W}/src_reader_simd/60_reader_simd.wat`]) {
  let s = fs.readFileSync(f, 'utf8');
  for (const [a, b] of reps) { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${f}: ${k} matches of ${a}`); s = s.replace(a, b); }
  fs.writeFileSync(f, s);
}
console.log('applied');
