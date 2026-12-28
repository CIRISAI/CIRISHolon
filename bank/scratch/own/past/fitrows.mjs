// every solve past second order as one list of rows with its line (kJ/mol, less the law's far third), its draw and its chance: node fitrows.mjs -> fit_all.json, fit_all.f32
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', O = T + 'own/', K7 = T + 'walks/k/engine/kernel/', S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), KJ = 2625.499639479163;
const rig = S.lawOf(G.start(new WebAssembly.Module(readFileSync(T + 'crowd/map/rigid.wasm')), 7)), farOf = (c) => KJ * S.answerOf(rig, c).far, L = [];
const near = (c, d) => c.length === 27 && d.length === 27 && c.every((x, k) => Math.abs(x - d[k]) < 0.12);
let q = 0; for (const r of JSON.parse(readFileSync(O + 'deeprows.json')).filter((r) => r.deep !== null)) L.push({ from: 'old', draw: `old${r.draw}`, x: r.c, y: r.deep - farOf(r.c), far: farOf(r.c), n: q++ });
const P = new Map(); for (const a of [1, 2, 3, 4]) for (const r of JSON.parse(readFileSync(`${O}pubrows_${a}.json`))) P.set(String(r.i), r.x);
for (const r of readFileSync(O + 'close24.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.tier === 'c' && r.why === 0)) { const c = P.get(r.id.split(':')[0]), far = farOf(c); L.push({ from: 'close', draw: `close${r.id}`, x: c, y: r.said[3] - r.said[1] - far, far }); }
const got = new Map(); for (const f of readdirSync(O + 'past/got').filter((q) => q.startsWith('past_'))) for (const l of readFileSync(`${O}past/got/${f}`, 'utf8').split('\n')) { if (!l) continue; let r; try { r = JSON.parse(l); } catch { continue; } if (r.tier === 'c' && r.why === 0) got.set(r.id, r.said[3] - r.said[1]); }
for (const p of ['ice', 'liq']) for (const d of JSON.parse(readFileSync(`${O}past/past_${p}.json`))) if (!d.none) ['m', 'p'].forEach((s, k) => { const id = `${d.i}:${s}`; if (got.has(id)) { const far = farOf(d.x[k]); L.push({ from: p, draw: `f${d.i}`, i: d.i, s: k, chance: d.chance, x: d.x[k], y: got.get(id) - far, far }); } });
writeFileSync(O + 'past/fit_all.json', JSON.stringify(L)); console.log(L.length, 'rows', ['old', 'close', 'ice', 'liq'].map((f) => `${f} ${L.filter((r) => r.from === f).length}`).join(', '));
console.log(execFileSync('node', [O + 'past/nearcols.mjs', O + 'past/fit_all.json', O + 'past/fit_all.f32']).toString().trim());
