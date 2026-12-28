// what stands past second order in a triple, less C9's far third, formed on the near third's own columns by S5a's module as a stream of its own (the wide stream's rule)
// usage: node deepform.mjs OUTNAME [old] [close] [fresh] [fold K/N: leave out the fresh draws with draw % N == K]
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const T = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K = T + 'l8/engine/kernel/', D = T + 'crowd/map/', O = T + 'own/', KJ = 2625.499639479163;
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), K7 = T + 'walks/k/engine/kernel/', S7 = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs');
const [name, ...what] = process.argv.slice(2), foldAt = what.indexOf('fold'), fold = foldAt >= 0 ? what[foldAt + 1].split('/').map(Number) : null;
const base = M.readRows(K + 'map5a.json'), rig = S7.lawOf(G.start(new WebAssembly.Module(readFileSync(D + 'rigid.wasm')), 7)), farOf = (c) => KJ * S7.answerOf(rig, c).far;
const { arm, sin, cos } = base.head, nrm = (v) => { const n = Math.hypot(...v); return v.map((x) => x / n); };
const stiff = (c) => [0, 1, 2].flatMap((w) => { const o = c.slice(9 * w, (9 * w) + 3), a = c.slice((9 * w) + 3, (9 * w) + 6).map((x, k) => x - o[k]), b = c.slice((9 * w) + 6, (9 * w) + 9).map((x, k) => x - o[k]), z = nrm(a.map((x, k) => x + b[k])), t = a.map((x, k) => x - b[k]), h = t.reduce((q, x, k) => q + (x * z[k]), 0), x1 = nrm(t.map((x, k) => x - (h * z[k]))); return [...o, ...o.map((v, k) => v + (arm * ((sin * x1[k]) + (cos * z[k])))), ...o.map((v, k) => v + (arm * ((cos * z[k]) - (sin * x1[k]))))]; });
const F = M.empty(base.head, base.json.source, 'trial'), say = [];
if (what.includes('old')) { const L = []; for (let i = 0; i < base.counts.thirds; i++) { const r = M.rowOf(base, 'thirds', i); if (r.deep === null) continue; const c = Array.from(r.c); { const y = r.deep - farOf(c); L.push([0, 0.0, y, 0.0, y, null, ...c]); } } M.laid(F, 'thirds', { name: 'older' }, L); say.push(`${L.length} older`); }
if (what.includes('close')) {
  const P = new Map(); for (const a of [1, 2, 3, 4]) for (const r of JSON.parse(readFileSync(`${O}pubrows_${a}.json`))) P.set(String(r.i), r.x);
  const L = readFileSync(O + 'close24.jsonl', 'utf8').trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.tier === 'c' && r.why === 0).map((r) => { const c = P.get(r.id.split(':')[0]); const y = r.said[3] - r.said[1] - farOf(c); return [0, 0.0, y, 0.0, y, null, ...stiff(c)]; });
  M.laid(F, 'thirds', { name: 'close' }, L); say.push(`${L.length} close`);
}
if (what.includes('fresh')) {
  const got = new Map(); for (const f of readdirSync(O + 'past/got').filter((q) => q.startsWith('past_'))) for (const l of readFileSync(`${O}past/got/${f}`, 'utf8').split('\n')) { if (!l) continue; let r; try { r = JSON.parse(l); } catch { continue; } if (r.tier === 'c' && r.why === 0) got.set(r.id, r.said[3] - r.said[1]); }
  for (const p of ['ice', 'liq']) {
    const L = []; let n = 0; for (const d of JSON.parse(readFileSync(`${O}past/past_${p}.json`))) { if (d.none || !got.has(`${d.i}:m`) || !got.has(`${d.i}:p`)) continue; if (fold && d.i % fold[1] === fold[0]) continue; n++; ['m', 'p'].forEach((q, k) => { const y = got.get(`${d.i}:${q}`) - farOf(d.x[k]); L.push([k + 1, 1 / d.chance, y, 0.0, y, null, ...stiff(d.x[k])]); }); }
    if (n) M.laid(F, 'thirds', { name: `fresh ${p}`, twins: n, ln: 0.09 }, L); say.push(`${n} draws of ${p}`);
  }
}
const run = (streams) => { const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const cost = M.formed(m, F, { streams }); return { m, cost, rec: Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)) }; };
const one = run(['thirds']), two = run(['thirds', 'wide']); console.log(say.join(', '), JSON.stringify(two.cost));
for (const q of ['thirds', 'wide']) { const r = M.leftOf(two.m, q); console.log(q, 'ridge', r.ridge, 'mu', r.mu.toFixed(2), 'rows', r.count.join(' '), '\n   lines', r.size.map((x) => x.toFixed(4)).join(' '), '\n   left ', r.shells.map((x) => x.toFixed(4)).join(' '), 'ridges', r.ridges.map((x) => x.toFixed(4)).join(' ')); }
writeFileSync(`${D}${name}.thirds.bin`, one.rec); writeFileSync(`${D}${name}.both.bin`, two.rec);
