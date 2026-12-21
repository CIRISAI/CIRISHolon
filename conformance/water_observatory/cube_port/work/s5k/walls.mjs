// Count the steps at which some molecule's centre of mass is past the floor or the ceiling (the wall acts at that force pass).
import { readFileSync } from 'node:fs';
const bytes = readFileSync(process.argv[2]);
const MO = 15.9994, MH = 1.008, mt = (MO + MH) + MH;
const run = async (name, setup, step, n) => {
  const k = (await WebAssembly.instantiate(bytes, {})).instance.exports;
  setup(k);
  const d = () => new DataView(k.memory.buffer);
  const fl = d().getFloat64(656, true), ce = d().getFloat64(664, true);
  let count = 0, first = 0, worst = 0;
  const scan = (s) => {
    const v = d(); let hit = false;
    for (let m = 0; m < k.m_n(); m++) {
      const a = 0x1E70000 + 72 * m;
      const z = (((MO * v.getFloat64(a + 16, true)) + (MH * v.getFloat64(a + 40, true))) + (MH * v.getFloat64(a + 64, true))) / mt;
      const over = Math.max(z - ce, fl - z);
      if (over > 0) { hit = true; worst = Math.max(worst, over); }
    }
    if (hit) { count++; if (!first) first = s; }
  };
  scan(0);
  for (let s = 1; s <= n; s++) { step(k, s); scan(s); }
  console.log(`${name}: ${n} steps; force passes with a wall acting ${count} (first at step ${first || 'none'}, init counted as step 0); deepest ${worst.toFixed(4)} A`);
};
const fnv = (k, off) => new DataView(k.memory.buffer).getBigUint64(0x1E60000 + off, true);
await run('quench5', (k) => { k.m_boot(); k.m_init(0, fnv(k, 32)); }, (k, s) => {
  const dt = s <= 6000 ? 0.0005 : s <= 11000 ? 0.001 : 0.0025, tau = s <= 6000 ? 0.01 : s <= 11000 ? 0.1 : 0.5; k.m_run(dt, tau, 1);
}, 19000);
await run('slab5(0)', (k) => { k.m_boot(); k.m_init(1, fnv(k, 40)); k.m_set_bath(0, 300.0, 0.5); }, (k) => k.m_advance(1), 2500);
await run('slab5(1)', (k) => { k.m_init(1, fnv(k, 40)); }, (k) => k.m_advance(1), 2000);
