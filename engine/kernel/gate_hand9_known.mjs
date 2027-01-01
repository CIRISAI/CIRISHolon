// HAND-9 amendment 3, G-KA (conformance/unify/HAND9_AMEND3.md section 4 item 5): a driver's line on a layout against the record's
// answer on HAND-6's and HAND-8's carriers. Light: (3/2) max |Delta D0| <= b/3 over the six pairs, |Z_long| <= b/10,
// |m0| <= b/30, the scalar <= 1e-12, and the ball's part equal in every bit where --ball is given. The electron: each axis within b/3.
// usage: node gate_hand9_known.mjs light <record's line> <driver's line> [--ball]
//        node gate_hand9_known.mjs electron <driver's line>
//        node gate_hand9_known.mjs zero <driver's line>             G-W1's electron clause at f = 0, |delta_f(0) - 0.0205139| <= b/3
//        node gate_hand9_known.mjs pair <E's line> <E1's line>      G-W5's electron clause, e_f = (3/2) max_j |X_j - X_j'| <= b/3;
//                                                                  it prints e_f alone   (exit 0 when green)
//        node gate_hand9_known.mjs args <E's line> <E1's line>     the reader's two words, --delta-f and --e-f
import { readFileSync } from 'node:fs';
const B = 2e-5, CL = 1 / (30 * Math.PI ** 2);
const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer), num = (h) => { bb[0] = BigInt(h); return ff[0]; };
const line = (path) => { const l = readFileSync(path, 'utf8').split('\n').find((x) => x.startsWith('OK ')); if (!l) throw new Error(`no line in ${path}`); return Object.fromEntries(l.split(/\s+/).filter((w) => w.includes('=')).map((w) => [w.slice(0, w.indexOf('=')), w.slice(w.indexOf('=') + 1)])); };
const vec = (l, k, n) => [...Array(n)].map((_, i) => num(l[`${k}${i}_bits`]));
const [cmd, ...a] = process.argv.slice(2), e2 = (x) => x.toExponential(2);
let ok;
if (cmd === 'light') {
  const r = line(a[0]), l = line(a[1]), R = vec(r, 'E', 16), E = vec(l, 'E', 16), d = E.map((x, i) => x - R[i]);
  if ((r.form ?? '0') !== (l.form ?? '0') || r.lam !== l.lam || r.plants !== l.plants) throw new Error('not the same carrier');
  const D = [0, 1, 2].flatMap((j) => [0, 1, 2].filter((x) => x !== j).map((x) => 1.5 * Math.abs(d[x] + d[3 * (x + 1) + j]) / 6));
  const n = Math.max(...D), zl = Math.max(...[0, 1, 2].map((x) => Math.abs(E[3 * (x + 1) + x] / 6 + CL))), m0 = Math.max(...[13, 14, 15].map((i) => Math.abs(E[i] / 6))), s = Math.abs(E[12] / 6);
  const ball = !a.includes('--ball') || [...Array(16)].every((_, i) => r[`BALL${i}_bits`] === l[`BALL${i}_bits`]);
  ok = n <= B / 3 && zl <= B / 10 && m0 <= B / 30 && s <= 1e-12 && ball;
  console.log(`G-KA light F${l.form ?? 0} lam ${l.lam}, ${l.N} boxes at order ${l.order}, against the record at N = ${r.N}: (3/2) max |Delta D0| ${e2(n)} (b/3 ${e2(B / 3)}); |Z_long| ${e2(zl)} (b/10 ${e2(B / 10)}); |m0| ${e2(m0)} (b/30 ${e2(B / 30)}); scalar ${e2(s)} (1e-12)${a.includes('--ball') ? `; the ball's sixteen parts ${ball ? 'equal in every bit' : 'DIFFER'}` : ''}: ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'electron') {
  const REC = { 0: [0.0214118824, 0.0209930265, 0.0217048797], 3: [0.018784212539133687, 0.018414100353108934, 0.0189662236171917], 5: [0.021990563966024, 0.021546908204481362, 0.022308750347256354] };
  const l = line(a[0]), X = vec(l, 'X', 3), R = REC[l.form], d = X.map((x, j) => x - R[j]);
  if (Number(l.lam) !== 1 || !R) throw new Error('not one of the record\'s carriers');
  ok = d.every((x) => Math.abs(x) <= B / 3);
  console.log(`G-KA electron F${l.form} lam ${l.lam}, ${l.cells} cells at order ${l.order}, ${l.points} points: the axes less the record's ${d.map(e2).join(', ')} (b/3 ${e2(B / 3)}): ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'zero') {
  const l = line(a[0]), d = num(l.D_bits) - 0.0205139;
  if (Number(l.lam) !== 0 || l.form !== '0') throw new Error('not the clause\'s carrier');
  ok = Math.abs(d) <= B / 3;
  console.log(`G-W1 electron, f = 0 at lam 0, plant bits ${l.plants}, ${l.cells} cells at order ${l.order}, ${l.points} points: delta_f(0) less 0.0205139 ${d.toExponential(3)} (b/3 ${e2(B / 3)}): ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'pair') {
  const [x, y] = a.slice(0, 2).map(line);
  if (x.form !== y.form || x.lam !== y.lam || x.plants !== y.plants) throw new Error('not the same carrier');
  const X = vec(x, 'X', 3), Y = vec(y, 'X', 3), e = 1.5 * Math.max(...X.map((v, j) => Math.abs(v - Y[j])));
  ok = e <= B / 3;
  console.log(`G-W5 electron F${x.form} lam ${x.lam}: e_f = ${e.toExponential(3)} (b/3 ${e2(B / 3)}): ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'args') {
  const X = a.slice(0, 2).map(line), [x, y] = X.map((l) => vec(l, 'X', 3)), e = 1.5 * Math.max(...x.map((v, j) => Math.abs(v - y[j])));
  ok = X[0].form === X[1].form && X[0].lam === X[1].lam && X[0].plants === X[1].plants;
  console.log(`--delta-f ${num(X[0].D_bits)} --e-f ${e}`);
} else throw new Error('usage: light | electron | zero | pair | args');
process.exit(ok ? 0 : 1);
