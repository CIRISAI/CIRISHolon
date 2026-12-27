// W15's pairs by a rule of two numbers on the sums that hear_w15.mjs heard: node say_w15.mjs [RULES.json]   -> heard/w15_rule.jsonl
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
const NAMES = ['c2', 'c3', 'c4', 'R2', 'R3', 'R4', 'r6', 'n33'], rules = JSON.parse(readFileSync(process.argv[2] ?? `${L.HERE}../../electrons/rules.json`, 'utf8'));
L.begin('w15_rule');
for (const l of L.heardOf('w15')) {
  const u = {}, s = {};
  for (const [x, [nm, c]] of Object.entries(rules)) { u[`W15 pairs, ${x}`] = nm.reduce((t, n, k) => t + (c[k] * l.F[NAMES.indexOf(n)]), 0); s[`W15 pairs, ${x}`] = nm.reduce((t, n, k) => t + (c[k] * l.D[NAMES.indexOf(n)]), 0); }
  u['pairs under 3.3 A'] = l.F[7]; L.hear('w15_rule', { box: l.box, q: l.q, u, s });
}
