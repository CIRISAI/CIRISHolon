// HAND-9 amendment 3, G-KA (conformance/unify/HAND9_AMEND3.md section 4 item 5): a driver's line on a layout against the record's
// answer on HAND-6's and HAND-8's carriers. Light: (3/2) max |Delta D0| <= b/3 over the six pairs, |Z_long| <= b/10,
// |m0| <= b/30, the scalar <= 1e-12, and the ball's part equal in every bit where --ball is given. The electron: each axis within b/3.
// usage: node gate_hand9_known.mjs light <record's line> <driver's line> [--ball]
//        node gate_hand9_known.mjs side <driver's line>             the same without the first clause, on F0 where no line is on record
//        node gate_hand9_known.mjs electron <driver's line>
//        node gate_hand9_known.mjs zero <driver's line>             G-W1's electron clause at f = 0, |delta_f(0) - 0.0205139| <= b/3
//        node gate_hand9_known.mjs pair <E's line> <E1's line> [E1's line with halved steps]
//                                                                  G-W5's electron clause, e_f = 3/2 of the largest difference of an
//                                                                  axis between E and E1 and between E1 and its halved line, <= b/3;
//                                                                  it prints e_f and its two parts alone   (exit 0 when green)
//        node gate_hand9_known.mjs args <E> <E1> <E1 halved>       the reader's two words, --delta-f and --e-f
//        node gate_hand9_known.mjs lines <layout dir> <form> <main> <np> <npp> <b34> <half> <E> <E1> <E1 halved>
//                                                                  section 4 items 2 and 4: each line's form, strength, plant bits, layout,
//                                                                  orders and step scale against the list; green when all eight are its
//        node gate_hand9_known.mjs z6 <read> <planted read>        P-Z6: delta_plus,0 above by 1e-4 and the other five values equal
//        node gate_hand9_known.mjs z7 <forward line> <reversed line>
//                                                                  HAND9_AMEND4 section 3: the two lines' delta_gamma within 1e-10 at
//                                                                  the stake's step cap 2^-10 (--hscale 2), within 4e-10 at this read's
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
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
} else if (cmd === 'side') {
  const l = line(a[0]), E = vec(l, 'E', 16);
  if ((l.form ?? '0') !== '0' || l.plants !== '0') throw new Error('F0 alone, unplanted');
  const zl = Math.max(...[0, 1, 2].map((x) => Math.abs(E[3 * (x + 1) + x] / 6 + CL))), m0 = Math.max(...[13, 14, 15].map((i) => Math.abs(E[i] / 6))), s = Math.abs(E[12] / 6);
  ok = zl <= B / 10 && m0 <= B / 30 && s <= 1e-12;
  console.log(`G-KA light F0 lam ${l.lam}, ${l.N} boxes at order ${l.order}, no line on record: |Z_long| ${e2(zl)} (b/10 ${e2(B / 10)}); |m0| ${e2(m0)} (b/30 ${e2(B / 30)}); scalar ${e2(s)} (1e-12): ${ok ? 'green' : 'RED'}`);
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
} else if (cmd === 'pair' || cmd === 'args') {
  const L = a.slice(0, 3).map(line), X = L.map((l) => vec(l, 'X', 3)), part = (x, y) => 1.5 * Math.max(...x.map((v, j) => Math.abs(v - y[j])));
  if (L.length < 2 || (cmd === 'args' && L.length !== 3) || L.some((l) => l.form !== L[0].form || l.lam !== L[0].lam || l.plants !== L[0].plants)) throw new Error('not the same carrier');
  const p = X.slice(1).map((y, i) => part(X[i], y)), e = Math.max(...p);
  ok = cmd === 'args' || e <= B / 3;
  if (cmd === 'args') console.log(`--delta-f ${num(L[0].D_bits)} --e-f ${e}`);
  else console.log(`G-W5 electron F${L[0].form} lam ${L[0].lam}: e_f = ${e.toExponential(3)}${p.length > 1 ? ` (E against E1 ${p[0].toExponential(3)}, E1's steps halved ${p[1].toExponential(3)})` : ''} (b/3 ${e2(B / 3)}): ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'lines') {
  const [dir, form, ...f] = a, names = ['main', 'np', 'npp', 'b34', 'half', 'e', 'e1', 'e1h'];
  if (f.length !== 8) throw new Error('eight lines');
  // a layout's digest and count, from its text without comments and empty lines
  const lay = (n) => { const t = readFileSync(join(dir, `${n}.txt`), 'utf8').split('\n').filter((l) => l !== '' && !l.startsWith('#')).map((l) => l + '\n').join(''); return [createHash('sha256').update(t).digest('hex').slice(0, 16), String([...t].filter((c) => c === '.').length), String([...t.replace(/^rays/, '')].filter((c) => c >= 'a' && c <= 'x').length)]; };
  const [A, BB, E, E1] = ['A', 'B', 'E', 'E1'].map(lay), base = { form, lam: '1', plants: '0', mirror: undefined, plant: undefined, massrev: undefined };
  // the driver prints no form on F0
  const light = (L, order, o = {}) => ({ ...base, form: form === '0' ? undefined : form, layout: L[0], N: L[1], order, nr: '48', nc: '48', np: '96', hscale: '1', no_ext: undefined, no_ball: undefined, ...o });
  const rays = (L, order, inner, polar, panels, o = {}) => ({ ...base, layout: L[0], cells: L[2], order, inner, polar, panels, hscale: undefined, ...o });
  const want = [light(A, '6'), light(A, '5', { no_ball: '1' }), light(BB, '5', { no_ball: '1' }), light(A, '6', { no_ext: '1', nr: '36', nc: '36', np: '72' }), light(A, '5', { hscale: '0.5' }),
    rays(E, '8', '8', '16', '12'), rays(E1, '6', '6', '12', '10'), rays(E1, '6', '6', '12', '10', { layout: undefined, hscale: '0.5' })];
  // the amendment's own digests, section 2 and 3, for its carrier
  const text = ['5ad641447ccf540e', '455238c029608de2', '5c18634193695c62', '52ec01d9ec041dfd'];
  ok = form !== '9' || [A, BB, E, E1].every((x, i) => x[0] === text[i]);
  if (!ok) console.log('a layout here is not the amendment\'s: RED');
  const L = f.map(line);
  // the halved line is the referee's and names no layout: its points, its weights' sum and the inner ball's must be E1's in every bit
  for (const k of ['points', 'S3_bits', 'I3_bits']) want[7][k] = L[6][k];
  want.forEach((w, i) => { const bad = Object.keys(w).filter((k) => L[i][k] !== w[k]); if (bad.length) ok = false;
    console.log(`  ${names[i]}: ${['form', 'lam', 'plants', 'layout', 'N', 'cells', 'order', 'nr', 'nc', 'np', 'inner', 'polar', 'panels', 'hscale', 'no_ext', 'no_ball', 'points', 'points_ext', 'points_ball'].filter((k) => L[i][k] !== undefined).map((k) => `${k}=${L[i][k]}`).join(' ')}${bad.length ? `   NOT THE LIST'S: ${bad.map((k) => `${k} asked ${w[k]}`).join(', ')}` : ''}`); });
  console.log(`the read's lines against HAND9_AMEND3 section 4 items 2 and 4, form ${form}: ${ok ? 'green' : 'RED'}`);
} else if (cmd === 'z6') {
  const six = (path) => { const l = readFileSync(path, 'utf8').split('\n').find((x) => x.includes('G-Z6')); return [...l.matchAll(/delta_(?:plus|minus),j = ([^,;]*)/g)].flatMap((m) => m[1].trim().split(/\s+/)); };
  const [x, y] = a.slice(0, 2).map(six);
  if (x.length !== 6 || y.length !== 6) throw new Error('not six values');
  const d = Number(y[0]) - Number(x[0]);
  ok = Math.abs(d - 1e-4) <= 1e-10 && x.slice(1).every((v, i) => v === y[i + 1]);
  console.log(`P-Z6: the planted delta_plus,0 reads ${d.toExponential(3)} above the unplanted one, ${x.slice(1).filter((v, i) => v === y[i + 1]).length} of the other five values equal: ${ok ? 'caught' : 'NOT CAUGHT'}`);
} else if (cmd === 'z7') {
  const [f, r] = a.slice(0, 2).map(line), same = ['form', 'lam', 'N', 'order', 'nr', 'nc', 'np', 'hscale', 'points_ext', 'points_ball'], s = Number(f.hscale);
  // the referee's line names no layout: its boxes, orders and points are the driver's
  if (f.plants !== '0' || f.mirror !== undefined || same.some((k) => f[k] !== r[k]) || (r.layout ?? f.layout) !== f.layout) throw new Error('not one layout\'s two lines');
  if (r.massrev !== undefined && (r.plants !== '16' || r.mirror === undefined)) throw new Error('not the reversed carrier');
  // the lines are the test layout's, and the second is the reversed carrier or one of its two plants
  if (f.form !== '9' || f.lam !== '1' || f.layout !== '9b365b3e2743c985' || f.order !== '2' || f.nr !== '24' || f.nc !== '24' || f.np !== '48') throw new Error('not the test layout\'s forward line');
  if (r.mirror !== '1' || (r.plants !== '16' && r.plants !== '32')) throw new Error('not the reversed carrier or a plant of it');
  // the stake's 1e-10 at its own steps, whose cap 2^-10 is this read's doubled; a point's rounding enters a line as 1/h^2
  if (s !== 1 && s !== 2) throw new Error('a step the clause does not name');
  const gamma = (l) => { const E = vec(l, 'E', 16); let t = 0; for (let j = 0; j < 3; j++) for (let x = 0; x < 3; x++) if (x !== j) t += (E[x] + E[3 * (x + 1) + j]) / 6; return -t / 12; };
  const d = Math.abs(gamma(f) - gamma(r)), bar = 1e-10 * (2 / s) ** 2, weak = r.massrev === undefined && d > bar && d <= 1e-3;
  ok = d <= bar;
  console.log(`G-Z7 on the test layout, steps x ${s}, the cap 2^${s === 2 ? '-10' : '-11'}, ${r.massrev !== undefined ? 'the reversed carrier whole' : `plant bits ${r.plants}`} against the forward line: |delta_gamma difference| ${d.toExponential(3)} against ${bar.toExponential(0)}: ${ok ? 'green' : weak ? 'above it, under the plants\' own 1e-3' : 'RED'}`);
} else throw new Error('usage: light | side | electron | zero | pair | args | lines | z6 | z7');
process.exit(ok ? 0 : 1);
