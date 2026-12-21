import fs from 'node:fs';
const F = '/tmp/claude-0/s/139123152730/scratchpad/digests/paper-define-derive.md';
let t = fs.readFileSync(F, 'utf8');
const reps = [
["- L829: \"The principle at every scale gives (d) at every scale of [M_*, cell]\".\n", ""],
["- L489: \"Light's speed runs with scale through the massless cones of a carrier\". L349 (2.4), L609 (2.21): quoted in Section 3.\n",
 "- Also on scale: L349 (2.4) and L609 (2.21), quoted in Section 3; L489 (light's speed \"runs with scale\" through a carrier's cones); L829 (the principle \"at every scale of [M_*, cell]\").\n"],
];
let miss = 0;
for (const [a, b] of reps) {
  const n = t.split(a).length - 1;
  if (n !== 1) { console.log('MISS', n, a.slice(0, 60)); miss++; continue; }
  t = t.replace(a, b);
}
if (!miss) fs.writeFileSync(F, t);
console.log('applied', reps.length - miss, 'of', reps.length);
