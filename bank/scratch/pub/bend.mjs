// the pull on a bend and on a bonded arm by the kernel's own second order, over the wide move and over a quarter of it: node bend.mjs a/b COUNT OUT.jsonl
import { readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
const KR = process.env.KR, D = await import(join(KR, 'scripts4d.mjs')), L = await import(join(KR, 'scripts4l.mjs')), PUB = process.env.PUB;
const [share, COUNT, OUT] = process.argv.slice(2), [a, b] = share.split('/').map(Number), BOHR = 0.529177210903, KJ = 2625.4996394799;
const X = L.load(join(KR, 'kernel_s4b.wasm')); X.b_basis(1); X.b_reach(1);
const arm = 1.826444257670242, sin = 0.78766998466527, cos = 0.6160973910490234, A = [arm * sin, arm * cos], H = [0.2265398977419864, 0.2265398977419864, 0.2664712974193606];
const list = JSON.parse(readFileSync(join(PUB, 'in2.json'))), sub = (u, v) => u.map((q, i) => q - v[i]), dot = (u, v) => u.reduce((s, q, i) => s + q * v[i], 0), len = (u) => Math.hypot(...u), ang = (h, o, p) => { const u = sub(h, o), v = sub(p, o); return Math.acos(dot(u, v) / len(u) / len(v)) * 180 / Math.PI; };
const own = [1, 2, 3, 4].flatMap((k) => JSON.parse(readFileSync(join(PUB, `out2_${k}.json`)))), e7 = new Map(own.map((r) => [r.i, r.e7]));
const good = []; list.forEach((r) => { const w = [0, 1].map((q) => [0, 1, 2].map((k) => r.x.slice((9 * q) + (3 * k), (9 * q) + (3 * k) + 3))), R = len(sub(w[0][0], w[1][0])); if (R < 2.75 || R > 3.1 || !(e7.get(r.i) < -14)) return;
  let who = null; [0, 1].forEach((q) => [1, 2].forEach((h) => { if (ang(w[q][h], w[q][0], w[1 - q][0]) < 20) who = { q, h: h - 1 }; })); if (who) good.push({ i: r.i, w, R, who }); });
const step = Math.floor(good.length / +COUNT), some = good.filter((_, k) => k % step === 0).slice(0, +COUNT);
const e = (body) => { const t = D.solved(X, 'p', body, 1); return (t[2][1] - t[0][1] - t[1][1]) * KJ; };
some.forEach((g, k) => { if (k % b !== a - 1) return; const body = g.w.map((w) => w.map((r) => r.map((v) => v / BOHR))), at = (q, c, s) => body.map((w, n) => D.moved(w, A, n === q ? [0, 1, 2].map((j) => (j === c ? s : 0)) : [0, 0, 0]));
  const rest = e(at(-1, 0, 0)), out = { i: g.i, R: g.R, rest, who: g.who }; for (const [name, q, c] of [['bonded', g.who.q, g.who.h], ['bend giver', g.who.q, 2], ['bend taker', 1 - g.who.q, 2]]) out[name] = [1, 0.25].map((f) => { const h = f * H[c], [m, p] = [e(at(q, c, -h)), e(at(q, c, h))]; return { g: (p - m) / (2 * h), c: (p + m - 2 * rest) / (h * h) }; });
  appendFileSync(OUT, `${JSON.stringify(out)}\n`); });
