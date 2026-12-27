// one copy of the ring module against the law's own k_steps, by bits (the gate's I0 on trial): node i0mod.mjs 7|q
const S0 = '/tmp/claude-0/s/584917408965/scratchpad/', K = `${S0}wt/b_ring/engine/kernel/`;
const [G, U, RI, S5] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'ring5i.mjs', 'scripts5s.mjs'].map((f) => import(K + f)));
const law = process.argv[2] ?? '7', { make, Q } = RI.lawsOf(law, `${S0}tmp/quantum/tip4pq.json`), ring = RI.ringOf(), I = ring.X;
const a = make(), b = make(), side = 22.0, up = G.rise(side);
Q.column(a, 1, side, up); Q.column(b, 1, side, up);
Q.bathed(a, 240, 0.2, G.HOT); a.X.m_set_bath(0, 240, 0.05); a.X.k_hold(0);
(law === 'q' ? U : G).clocked(a, { tau: 0.005, m: 1, j: 1 });
const n = a.X.m_n(), n9 = 9 * n, of = (m, at) => new Float64Array(m.u8.buffer, at, n9), V5 = 0x1EAA000;
if (I.i_law(...RI.lawOf(a)) !== 0 || I.i_one(n, 0.005) !== 0) throw new Error(`refused ${I.i_why()}`);
const R = ring.f64(I.i_r(0), n9), V = ring.f64(I.i_v(0), n9), F = ring.f64(I.i_f(0), n9);
R.set(of(a, S5.R5)); V.set(of(a, V5)); F.set(of(a, S5.F5));
const same = (x, y) => Buffer.compare(Buffer.from(x.buffer, x.byteOffset, x.byteLength), Buffer.from(y.buffer, y.byteOffset, y.byteLength)) === 0;
let ok = true;
for (let s = 1; s <= 20; s++) { a.X.k_steps(1); I.i_move(); const e = RI.look(Q, b, R, F);
  const row = [same(R, of(a, S5.R5)), same(V, of(a, V5)), same(F, of(a, S5.F5)), e === a.X.m_e_pot()]; ok &&= row.every(Boolean); if (s % 5 === 0 || !row.every(Boolean)) console.log(s, ...row); }
console.log(law, n, 'molecules:', ok ? 'the same bits at 20 steps' : 'DIFFER');
