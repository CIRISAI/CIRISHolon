import fs from 'node:fs';
const F = '/tmp/claude-0/s/139123152730/scratchpad/digests/paper-define-derive.md';
let t = fs.readFileSync(F, 'utf8');
const reps = [
// S4 constants compaction
["- cell = 2 half-cells; frame = 5 steps = one cell per direction; beat = 15 steps = 3 cells per direction; top speed 1 cell per frame (2.1).\n- mode grid k_a=2pi t_a/32, turn_a(32)=-1; return periods 1,2,3,4,6,8,16,32 frames (1.6).\n- one bit: theta=pi/4; the read is pi/12 a frame or pi/60 a step (2.6, 1.11).\n- thirds 0, 1/3, 2/3, 1 (2.7); wells: 8 a frame, 36 a beat (2.10, 2.13); 16 words, sum Q^2=16/3 (2.12).\n- price 0.0205139 per unit of coupling (C.3); conjectured 0.0205144 (2.33); coefficient 32/9 (2.15).\n- neutrino rule 1, 4, 12+6sqrt3, gap ratio 33.3610 (2.16, L49).\n- under the principle: g^2=1/2, 4pi/g^2=8pi, e^2=3/16, fill 1, 2/3, 1/3 (2.35-2.37).\n",
 "- cell = 2 half-cells; frame = 5 steps = one cell per direction; beat = 15 steps = 3 frames; top speed 1 cell a frame (2.1).\n- mode grid k_a=2pi t_a/32, turn_a(32)=-1; return periods 1,2,3,4,6,8,16,32 frames (1.6).\n- one bit: theta=pi/4; the read is pi/12 a frame or pi/60 a step (2.6, 1.11); thirds 0, 1/3, 2/3, 1 (2.7).\n- wells: 8 a frame, 36 a beat (2.10, 2.13); 16 words, sum Q^2=16/3 (2.12).\n- price 0.0205139 per unit of coupling (C.3), conjectured 0.0205144 (2.33), coefficient 32/9 (2.15); neutrino rule 1, 4, 12+6sqrt3, gap ratio 33.3610 (2.16, L49).\n- under the principle: g^2=1/2, 4pi/g^2=8pi, e^2=3/16, fill 1, 2/3, 1/3 (2.35-2.37).\n"],
// S7 merges
["- L489: \"Light's speed runs with scale through the massless cones of a carrier\".\n- L349 (2.4) and L609 (2.21): quoted in Section 3.\n",
 "- L489: \"Light's speed runs with scale through the massless cones of a carrier\". L349 (2.4), L609 (2.21): quoted in Section 3.\n"],
["is the closed group's share at the read is m(w).\"\n- L388 (2.7) and L414 (2.9): quoted in Section 3.\n",
 "is the closed group's share at the read is m(w).\" L388 (2.7), L414 (2.9): quoted in Section 3.\n"],
];
let miss = 0;
for (const [a, b] of reps) {
  const n = t.split(a).length - 1;
  if (n !== 1) { console.log('MISS', n, a.slice(0, 60)); miss++; continue; }
  t = t.replace(a, b);
}
if (!miss) fs.writeFileSync(F, t);
console.log('applied', reps.length - miss, 'of', reps.length);
