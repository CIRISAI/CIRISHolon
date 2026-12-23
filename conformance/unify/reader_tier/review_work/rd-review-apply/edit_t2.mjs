import fs from 'node:fs';
const f = '/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/t_reader.mjs';
let s = fs.readFileSync(f, 'utf8');
const rep = (a, b) => { const k = s.split(a).length - 1; if (k !== 1) throw new Error(`${k} matches: ${a.slice(0, 90)}`); s = s.replace(a, () => b); };
rep(`  let tot = 0;
  { const f = randomState(L, 50);`, `  let tot = 0, share = 0;
  { const f = randomState(L, 50);`);
rep(`const r0 = Math.abs(q[0] - e.fd_norm2()) / ((7 * V + 5) * U53), r2 = Math.abs(q[2] - e.fd_charge_current(a)) / ((a === 2 ? 4 * V + 6 : 4 * V + 4) * U53); tot = Math.max(tot, r0, r2); if (!(Object.is(q[1], 0) && Object.is(q[3], 0))) tot = Infinity; } }`,
`const d0 = Math.abs(q[0] - e.fd_norm2()), d2 = Math.abs(q[2] - e.fd_charge_current(a)); tot = Math.max(tot, d0, d2); share = Math.max(share, d0 / ((7 * V + 5) * U53), d2 / ((a === 2 ? 4 * V + 6 : 4 * V + 4) * U53)); if (!(Object.is(q[1], 0) && Object.is(q[3], 0))) share = Infinity; } }`);
rep(`mode zero against the family's totals, the larger of the two as a share of its bar (res0`, `mode zero against the family's totals, the largest difference (res0`);
rep(`worst <= 23 && back <= 17 && tot <= 1 && wave <= barWave`, `worst <= 23 && back <= 17 && share <= 1 && wave <= barWave`);
rep(`\${worst.toFixed(2)} \${back.toFixed(2)} \${tot.toFixed(4)} \${e3(wave)}`, `\${worst.toFixed(2)} \${back.toFixed(2)} \${e3(tot)} \${e3(wave)}`);
fs.writeFileSync(f, s); console.log('ok');
