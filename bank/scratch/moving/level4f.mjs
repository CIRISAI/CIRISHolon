// on trial: the arms' level and its three words of drawn waters of a published liquid's boxes, by the kernel's own calls (S4f): node level4f.mjs FRAMES.json OUT.jsonl a/b EACH PASS
// a line: { q, V, w, near, triples, level, words: [pairs, both, own], sum }, hartree
import { readFileSync, appendFileSync, existsSync } from 'node:fs';
const A = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/', { levelOf, readBy } = await import(A + 'run4f.mjs'), F = await import(A + 'scripts4f.mjs');
const [file, to, share, each, pass] = process.argv.slice(2), [a, b] = share.split('/').map(Number), E = Number(each), P = Number(pass), m = F.opened(), by = readBy(m), J = JSON.parse(readFileSync(file)), n = J.n, NEAR = 14.0;
const upTo = (k, f) => Array.from({ length: k }, (_, i) => f(i));
function lists3(r, box) { const im = (d, c) => d - (box[c] * Math.round(d / box[c])), from = (i, j) => upTo(3, (c) => im(r[(9 * j) + c] - r[(9 * i) + c], c)), nearOf = (i) => upTo(n, (j) => j).filter((j) => j !== i && Math.hypot(...from(i, j)) < NEAR), L = new Map(), near = (i) => { if (!L.has(i)) L.set(i, nearOf(i)); return L.get(i); };
  const at = (i, t) => upTo(9, (c) => (r[(9 * i) + c] - r[(9 * i) + (c % 3)]) + t[c % 3]), plus = (x, y) => x.map((v, c) => v + y[c]);
  return (w) => { const mine = near(w), here = [r[9 * w], r[(9 * w) + 1], r[(9 * w) + 2]], where = new Map(mine.map((j) => [j, plus(here, from(w, j))])), me = at(w, here), is = new Set(mine), triples = [], three = (j, k, t, far) => triples.push({ x: [...me, ...at(j, where.get(j)), ...at(k, t)], far });
    mine.forEach((j, q) => { for (const k of mine.slice(q + 1)) three(j, k, where.get(k), 0); for (const k of near(j)) if (k !== w && !is.has(k)) three(j, k, plus(where.get(j), from(j, k)), 1); });
    return { pairs: mine.map((j) => [...me, ...at(j, where.get(j))]), triples }; }; }
const done = new Set(existsSync(to) ? readFileSync(to, 'utf8').split('\n').filter((l) => l.endsWith('}')).map((l) => { const d = JSON.parse(l); return `${d.q} ${d.w}`; }) : []);
J.frames.forEach((f, i) => { if (i % b !== a - 1) return; let of = null; for (let k = 0; k < E; k++) { const w = ((i * 37) + ((P + (k * 8)) * 5)) % n; if (done.has(`${f.q} ${w}`)) continue; of ??= lists3(f.r, f.box); const g = levelOf(m, of(w)); appendFileSync(to, `${JSON.stringify({ q: f.q, V: f.V, w, by, ...g })}\n`); } });
