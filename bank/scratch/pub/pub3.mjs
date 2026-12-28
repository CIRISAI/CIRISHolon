// published triples beside law 7: as pub2.mjs, for what three waters hold past their pairs. usage: node pub3.mjs IN.json OUT.json a/b
import { readFileSync, writeFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K7 = `${S0}walks/k/engine/kernel/`, KR = `${S0}gap/iceread/engine/kernel/`;
const G = await import(K7 + 'grow5s.mjs'), S = await import(K7 + 'scripts5s.mjs'), S5 = await import(K7 + 'scripts5k.mjs'), R = await import(KR + 'scripts4r.mjs'), D4 = await import(KR + 'scripts4d.mjs');
const O = await import(KR + 'water_runs/arms/own6.mjs');
const [IN, OUT, share = '1/1', MOD = K7 + 'kernel_s5g.wasm'] = process.argv.slice(2), [a, b] = share.split('/').map(Number), BOHR = 0.529177210903;
const m = G.start(new WebAssembly.Module(readFileSync(MOD)), 7), SIDE = 60, UP = G.rise(SIDE); G.column(m, 1, SIDE, UP);
const { head } = S.lawOf(m), P = new Float64Array(m.u8.buffer, S5.R5, 9 * 120), MID = [SIDE / 2, SIDE / 2, UP / 2], set = (k) => m.d.setInt32(S5.H.n5, k, true);
const mr = R.FRESH(new WebAssembly.Module(readFileSync(KR + 'kernel_s4r.wasm'))); mr.X.m_boot(); mr.X.k_reset();
const KJ = R.KJ, form = O.readForm(`${KR}water_runs/arms/own6.json`), law = R.lawOf(R.readRows().json), said = O.reader(form);
const A = [head.arm * head.sin, head.arm * head.cos], ARM = head.arm, ANG = 2 * Math.atan2(head.sin, head.cos);
const one = (ws) => { set(ws.length); ws.forEach((w, i) => w.forEach((r, k) => { for (let c = 0; c < 3; c++) P[(9 * i) + (3 * k) + c] = MID[c] + (r[c] * BOHR); })); G.passAt(m); return m.X.m_e_pot(); };
const zero = one([D4.moved([[0, 0, 0], [1.4, 1.1, 0], [-1.4, 1.1, 0]], A)]);
const L = JSON.parse(readFileSync(IN)), out = [], len = (u, v) => Math.hypot(...[0, 1, 2].map((c) => u[c] - v[c]));
L.forEach((row, q) => { if (q % b !== a - 1) return;
  const B = row.x.map((v) => v / BOHR), w0 = [0, 1, 2].map((i) => [0, 1, 2].map((k) => B.slice((9 * i) + (3 * k), (9 * i) + (3 * k) + 3)));
  const cm = [0, 1, 2].map((c) => w0.reduce((s, w) => s + w[0][c], 0) / 3), w1 = w0.map((w) => w.map((r) => r.map((v, c) => v - cm[c]))), ws = w1.map((w) => D4.moved(w, A));
  const xs = w1.map((w) => { const u = [1, 2].map((k) => [0, 1, 2].map((c) => (w[k][c] - w[0][c]) / len(w[k], w[0]))); return [len(w[1], w[0]) - ARM, len(w[2], w[0]) - ARM, Math.acos(u[0][0] * u[1][0] + u[0][1] * u[1][1] + u[0][2] * u[1][2]) - ANG]; });
  let e; try { e = one(ws) - one([ws[0], ws[1]]) - one([ws[0], ws[2]]) - one([ws[1], ws[2]]) + (3 * zero); } catch { e = null; }
  R.layRows(mr, [{ x: ws.flat(2) }]);
  const words = KJ * mr.X.r_third(0), { of } = O.gathers(law, ws.flat(2)), pr = [[0, 1, 2], [1, 0, 2], [2, 0, 1]].map(([w, j, k]) => Array.from(said(of, w, j, k), (y) => KJ * y));
  out.push({ i: row.i, e7: e, words, p: pr, x: xs }); });
writeFileSync(OUT, JSON.stringify(out)); console.error(out.length, 'triples');
