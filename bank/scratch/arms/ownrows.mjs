// the solved lines of run4r.mjs triples -> the third's gain at every water's six moves, kJ/mol, and the module's columns of the own pull, for the forming on trial
// usage: node ownrows.mjs PLACES.json OUT RUNS.jsonl...   writes OUT.json [{ i, x, third [3][6], third0 }] and OUT.f64 (rows of 2969 + 1195 columns and 6 targets, three a triple) of the whole triples; with PLACES "old": the 482 triples of s4r_runs
import { readFileSync, writeFileSync } from 'node:fs';
const KR = '/tmp/claude-0/s/584917408965/scratchpad/tmp/gap/iceread/engine/kernel/', R = await import(KR + 'scripts4r.mjs'), W = await import(KR + 'scripts4m.mjs'), B4 = await import(KR + 'run4b.mjs'), KJ = R.KJ;
const [places, out, ...files] = process.argv.slice(2), m = W.opened(), step = R.readRows().json.water.step; let T = [];
if (places === 'old') T = R.readRows().own.map((r, i) => ({ i, group: r.group, x: Array.from(r.x), third: r.third.map((v) => Array.from(v)) }));
else { const P = JSON.parse(readFileSync(places)).thirds, by = new Map(); let bad = 0;
  for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) { if (!l.trim().endsWith('}')) continue; const d = JSON.parse(l); if (d.why) { bad++; continue; } if (!by.has(d.i)) by.set(d.i, {}); const s = d.said.map(B4.f64), e = s.slice(3); by.get(d.i)[d.move] = (e[6] - e[3] - e[4] - e[5]) + (e[0] + e[1] + e[2]); if (d.move === 0) by.get(d.i).x = d.x; }
  for (const [i, v] of [...by].sort((a, b) => a[0] - b[0])) { if (Array.from({ length: 19 }, (_, k) => v[k]).some((e) => e === undefined)) continue; T.push({ i, x: v.x, third0: v[0] * KJ, third: [0, 1, 2].map((w) => [0, 1, 2, 3, 4, 5].map((q) => (v[1 + (6 * w) + q] - v[0]) * KJ)) }); }
  console.log(by.size, 'triples begun of', P.length, ';', T.length, 'whole;', bad, 'refused lines'); }
const N = W.EVEN + W.ODD + 6, F = new Float64Array(3 * T.length * N); let at = 0;
for (const t of T) { R.layRows(m, [0, 1, 2].map((w) => ({ x: W.first(t.x, w) }))); for (let w = 0; w < 3; w++) { const { even, odd } = W.columnsOf(m, w); F.set(even, at); F.set(odd, at + W.EVEN); F.set(R.targetsOf(R.pullOf(step, t.third[w].map((e) => e / KJ))), at + W.EVEN + W.ODD); at += N; } }
writeFileSync(`${out}.f64`, new Uint8Array(F.buffer)); writeFileSync(`${out}.json`, JSON.stringify(T)); console.log(T.length, 'triples,', 3 * T.length, 'rows of', N);
