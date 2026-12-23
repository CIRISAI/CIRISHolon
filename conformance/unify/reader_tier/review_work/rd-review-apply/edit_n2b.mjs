import fs from 'node:fs';
const W = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake';
const a = ';; Codes: 1 no such tier, 2 the axis or the angle out of range; an\n;; axis shorter than 1e-150 is out of range, since below it the squares\n;; of its components fall among the subnormals and the axis is not unit.';
const b = ';; Codes: 1 no such tier, 2 the axis or the angle out of range. An\n;; axis shorter than 1e-150 is out of range: a shorter axis can square\n;; into the subnormals, and the axis it gives is not unit.';
for (const f of [`${W}/60_reader_simd.wat`, `${W}/src_reader_simd/60_reader_simd.wat`]) {
  let s = fs.readFileSync(f, 'utf8'); const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${f}: ${k}`); fs.writeFileSync(f, s.replace(a, b));
}
console.log('ok');
