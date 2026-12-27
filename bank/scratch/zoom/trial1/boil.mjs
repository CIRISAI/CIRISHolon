// trial: the Boil scene's hot floor at a temperature over the critical one: which states the parts reach. node boil.mjs [n] [tempK] [atm] [seconds]
import fs from 'node:fs';
const D = process.env.PAGE || '/tmp/claude-0/s/584917408965/scratchpad/wt/page/docs/water-cube/';
const read = (f) => fs.readFileSync(D + f), ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const n = +(process.argv[2] || 9), TK = +(process.argv[3] || 665), PA = +(process.argv[4] || 260), END = +(process.argv[5] || 300);
globalThis.performance ??= { now: () => Date.now() };
(0, eval)(read('walk-engine.js').toString('utf8'));
const nap = (ms = 2) => new Promise((r) => setTimeout(r, ms));
const scope = {}, e = { s: null, asked: 0, states: new Map(), ids: 0 };
const post = (m) => { if (m.t === 'frame') { e.s = m.s; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') { console.log('ERROR', m.msg); process.exit(1); } else if (m.t === 'cells') e.cells = m.c; else if (m.t === 'state') e.states.set(m.id, m); };
globalThis.walkEngine(post, scope); e.send = (m) => scope.onmessage({ data: m });
e.state = async () => { const id = ++e.ids; e.send({ t: 'state', id }); while (!e.states.has(id)) await nap(1); const s = e.states.get(id); e.states.delete(id); return s; };
e.runTo = async (t) => { e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: t - e.asked }); e.asked = t; for (;;) { const st = await e.state(); if (st.s) e.s = st.s; if (st.time >= t) break; await nap(1); } };
e.send({ t: 'init', n, T: 300, sheet: ab(read('sheet5.bin')), kernel: ab(read('kernel_s5f.wasm')) });
e.send({ t: 'set', pressAtm: PA, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, tempK: 300, faces: 'all' });
for (;;) { await e.runTo(e.asked + 1); if (e.s.p === e.s.pSet) break; }
e.send({ t: 'set', pressAtm: PA, tempK: TK, faces: 'floor' }); const t0 = e.asked;
console.log('pressed at', t0, 's');
for (let t = 10; t <= END; t += t < 60 ? 10 : 30) {
  await e.runTo(t0 + t); e.cells = null; e.send({ t: 'cells', id: 1 }); const c = e.cells;
  let liq = [1e9, 0, 1e9, 0, 0], vap = [1e9, 0, 1e9, 0, 0], pm = [1e99, 0];
  for (let q = 0; q < c.ST.length; q++) { if (c.ST[q] === 0) continue; pm = [Math.min(pm[0], c.PT[q]), Math.max(pm[1], c.PT[q])];
    if (c.RL[q] > 0) liq = [Math.min(liq[0], c.RL[q]), Math.max(liq[1], c.RL[q]), Math.min(liq[2], c.T[q]), Math.max(liq[3], c.T[q]), liq[4] + 1];
    if (c.RV[q] > 0) vap = [Math.min(vap[0], c.RV[q]), Math.max(vap[1], c.RV[q]), Math.min(vap[2], c.T[q]), Math.max(vap[3], c.T[q]), vap[4] + 1]; }
  const f = (v) => v ? `${v.T.toFixed(1)} K ${v.rho.toFixed(1)} kg/m3 ${(v.p / 101325).toFixed(0)} atm cell ${v.cell}` : 'none', g = (l) => l[4] ? `${l[4]} cells ${l[0].toFixed(0)}..${l[1].toFixed(0)} kg/m3, ${l[2].toFixed(1)}..${l[3].toFixed(1)} K` : 'none', p = e.s.parts;
  console.log(`+${t} s | mean ${e.s.tMean.toFixed(1)} K, super ${e.s.supercrit} | water ${f(p.water)} | steam ${f(p.steam)} | liquid ${g(liq)} | vapour ${g(vap)} | ${(pm[0] / 101325).toFixed(0)}..${(pm[1] / 101325).toFixed(0)} atm | ice rows ${[...new Set(c.iceZ)]}`);
}
process.exit(0);
