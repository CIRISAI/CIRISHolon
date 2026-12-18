// The G-W6 part (a) points (the sequence of engine/kernel/gw6_identity.mjs) as item pairs for gpu/h5count: the reversed
// carrier (plants 0x10) at (q, k), then the forward at (-q, -k). usage: node gw6_items.mjs <out.bin> [n] [seed] [plants of the reversed side]
import { writeItems } from './h5items.mjs';
const [out, nArg, seedArg, plantsArg] = process.argv.slice(2);
const revPlants = Number(plantsArg ?? 0x10);
const n = Number(nArg ?? 100000);
let s = BigInt(seedArg ?? 0x47573621);
const u = () => { s = (s * 6364136223846793005n + 1442695040888963407n) & ((1n << 64n) - 1n); return Number(s >> 11n) / 2 ** 53; };
const rows = [];
for (let i = 0; i < n; i++) {
  const field = Math.floor(4 * u());
  const ax = Math.floor(3 * u());
  const qm = 0.00625 + (0.035 - 0.00625) * u();
  const q = [0, 0, 0]; q[ax] = qm;
  const k = [(2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI, (2 * u() - 1) * Math.PI];
  rows.push({ mode: 0, field, plants: revPlants, lam: 1.0, q, x: k });
  rows.push({ mode: 0, field, plants: 0, lam: 1.0, q: q.map((x) => -x), x: k.map((x) => -x) });
}
writeItems(out, rows);
