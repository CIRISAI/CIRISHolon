// how the formed pull stands beside the kernel's own solved pulls where all three parts are solved: node parts4r.mjs
import { readFileSync } from 'node:fs'; import { join } from 'node:path';
const KR = process.env.KR, R = await import(join(KR, 'scripts4r.mjs')), KJ = R.KJ;
const rows = R.readRows(), m = R.FRESH(new WebAssembly.Module(readFileSync(join(KR, 'kernel_s4r.wasm')))); m.X.m_boot(); m.X.k_reset();
const key = (x) => x.map((v) => v.toFixed(3)).join(), by = new Map(); rows.pulls.forEach((r) => { const k = key(r.x); if (!by.has(k)) by.set(k, { x: r.x, fresh: r.fresh, set: r.set }); by.get(k)[r.part] = r.e; });
const all = [...by.values()], full = all.filter((r) => r[0] && r[1] && r[2]), two = all.filter((r) => r[0] && r[1]); console.log(all.length, 'places,', two.length, 'with the step,', full.length, 'with the limit');
const step = rows.json.water.step, len = (x, i, j) => Math.hypot(x[3 * i] - x[3 * j], x[3 * i + 1] - x[3 * j + 1], x[3 * i + 2] - x[3 * j + 2]) * 0.529177210903;
const T = ['arm bonded', 'other arm', 'angle', 'curve bonded', 'curve other', 'curve angle'], out = [];
for (const r of full) for (const w of [0, 1]) { const solved = [0, 1, 2].map((p) => R.pullOf(step, r[p][w]).map((v) => v)); R.layRows(m, [{ x: r.x }]); m.X.r_pull(0, w, 0); const f = [0, 1, 2, 3, 4, 5].map((k) => KJ * m.X.r_said(k)), RR = len(r.x, 0, 3), o = 3 * (1 - w), h = [len(r.x, 3 * w + 1, o), len(r.x, 3 * w + 2, o)], q = h[0] < h[1] ? 0 : 1, bond = h[q] < 2.45 && RR < 3.5;
  const tot = [0, 1, 2, 3, 4, 5].map((k) => solved[0][k] + solved[1][k] + solved[2][k]); const pick = (v) => [v[q], v[1 - q], v[2], v[3 + q], v[4 - q], v[5]];
  out.push({ R: RR, w, bond, fresh: r.fresh, set: r.set, P: solved.map(pick), tot: pick(tot), f: pick(f) }); }
const show = (name, l) => { console.log(name, l.length); T.forEach((t, k) => { const s = (g) => l.reduce((a, r) => a + g(r), 0), xx = s((r) => r.f[k] ** 2); console.log('  ' + t.padEnd(13), 'rms solved', Math.sqrt(s((r) => r.tot[k] ** 2) / l.length).toFixed(3), 'solved over formed', (s((r) => r.f[k] * r.tot[k]) / xx).toFixed(4), 'left', Math.sqrt(s((r) => (r.tot[k] - r.f[k]) ** 2) / l.length).toFixed(3), '| parts over second order: step', (s((r) => r.P[0][k] * r.P[1][k]) / s((r) => r.P[0][k] ** 2)).toFixed(4), 'limit', (s((r) => r.P[0][k] * r.P[2][k]) / s((r) => r.P[0][k] ** 2)).toFixed(4)); }); };
show('bonded giver', out.filter((r) => r.bond)); show('the other water of a bonded pair', out.filter((r, i) => !r.bond && out[i ^ 1].bond)); show('all others', out.filter((r, i) => !r.bond && !out[i ^ 1].bond));
