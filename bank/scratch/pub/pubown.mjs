// the own pull of the published triples' waters by S4m's record (module's own columns), kJ/mol a bohr, a radian and squares. usage: node pubown.mjs IN.json OUT.json a/b [RECORD.bin]
import { readFileSync, writeFileSync } from 'node:fs';
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/tmp/', K7 = `${S0}walks/k/engine/kernel/`, KR = `${S0}gap/iceread/engine/kernel/`;
const S = await import(K7 + 'scripts5s.mjs'), G = await import(K7 + 'grow5s.mjs'), R = await import(KR + 'scripts4r.mjs'), D4 = await import(KR + 'scripts4d.mjs'), W = await import(KR + 'scripts4m.mjs');
const [IN, OUT, share = '1/1', REC] = process.argv.slice(2), [a, b] = share.split('/').map(Number), BOHR = 0.529177210903, KJ = R.KJ;
const m0 = G.start(new WebAssembly.Module(readFileSync(K7 + 'kernel_s5g.wasm')), 7), { head } = S.lawOf(m0), A = [head.arm * head.sin, head.arm * head.cos];
const m = W.opened(), rec = REC ? readFileSync(REC) : W.recordOf(m), N = [0, 1, 2, 3, 4, 5].map((t) => Float64Array.from({ length: t < 4 ? W.EVEN : W.ODD }, (_, j) => W.wordOf(rec, W.fromOf(t) + j)));
const dot = (u, v) => { let s = 0; for (let i = 0; i < u.length; i++) s += u[i] * v[i]; return s; };
const L = JSON.parse(readFileSync(IN)), out = [];
L.forEach((row, q) => { if (q % b !== a - 1) return;
  const B = row.x.map((v) => v / BOHR), w0 = [0, 1, 2].map((i) => [0, 1, 2].map((k) => B.slice((9 * i) + (3 * k), (9 * i) + (3 * k) + 3)));
  const cm = [0, 1, 2].map((c) => w0.reduce((s, w) => s + w[0][c], 0) / 3), x = w0.map((w) => D4.moved(w.map((r) => r.map((v, c) => v - cm[c])), A)).flat(2);
  R.layRows(m, [0, 1, 2].map((w) => ({ x: W.first(x, w) })));
  const p = [0, 1, 2].map((w) => { const { even, odd } = W.columnsOf(m, w); return R.pullBy(N.map((n, t) => dot(n, t < 4 ? even : odd))).map((y) => +(KJ * y).toFixed(5)); });
  out.push({ i: row.i, p }); });
writeFileSync(OUT, JSON.stringify(out)); console.error(out.length, 'triples');
