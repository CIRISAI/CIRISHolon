// Campaign 131, BREAK-RANK-ONE-1 amendment 2: G-ORDER's host comparison and its schedules. br1_host.mjs keeps its digest; this
// file is the host change amendment 2 names and binds.
//
// usage:
//   node gorder.mjs sched <L> <beats> <out> [<br1_host sched.txt>]
//       four schedules from AS1's plane (V-C front 27 cells a period, c = 0, d = +3, 2 sigma rem_euclid 2L):
//       D8_AB  'a,b' every beat (read A, read B, walk), b = a + 4 (plane B = plane A moved by 2 cells): the stake's D8
//       D8_BA  'b,a'
//       D8P_AB 'a,ax' (the plant: plane B given spin axis e_1 on plane A's own plane; 'x' is br1ref answer kernel's axis-e_1 read)
//       D8P_BA 'ax,a'
//       with the host's sched.txt, D8_AB is checked equal to its D8 line, token for token
//   node gorder.mjs cmp <table> <X> <Y> [--plant]
//       G-ORDER: every request keyed '<X>|h|mode|l' against '<Y>|h|mode|l'; the per-beat fidelity series (the first 'beats' numbers
//       of each answer) compared at every beat, |x - y| <= z_W = n eps T (L = 12, n = 48, T = 512: 5.457e-12, the stake's bar)
//       green: no beat over z_W. With --plant the comparison must be red (exit 0 when convicted).
//       prints: pairs, beats compared, the largest difference and its ratio to z_W, the beats and the modes with any nonzero
//       difference, the beats and modes over z_W
import { readFileSync, writeFileSync } from 'node:fs';

const zW = 48 * 2 ** -52 * 512;
const remE = (x, m) => ((x % m) + m) % m;
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const [mode, ...a] = process.argv.slice(2);
if (mode === 'sched') {
  const L = Number(a[0]), T = Number(a[1]);
  const s2a = (b) => remE(2 * remE(27 * b, L), 2 * L);
  const row = (name, fn) => `${name} ${Array.from({ length: T }, (_, b) => fn(s2a(b), remE(s2a(b) + 4, 2 * L))).join(' ')}`;
  const rows = [row('D8_AB', (x, y) => `${x},${y}`), row('D8_BA', (x, y) => `${y},${x}`), row('D8P_AB', (x) => `${x},${x}x`), row('D8P_BA', (x) => `${x}x,${x}`)];
  if (a[3]) {
    const d8 = readFileSync(a[3], 'utf8').split('\n').find((l) => l.startsWith('D8 '));
    if (!d8 || d8.slice(3) !== rows[0].slice(6)) { console.log('gorder sched: D8_AB is NOT the host\'s D8 line'); process.exit(1); }
    console.log('gorder sched: D8_AB equals the host\'s D8 line, token for token');
  }
  writeFileSync(a[2], rows.join('\n') + '\n');
  console.log(`gorder sched: L ${L}, ${T} beats, 4 schedules`);
} else if (mode === 'cmp') {
  const [tab, X, Y] = a;
  const plant = a.includes('--plant');
  const rows = new Map(readFileSync(tab, 'utf8').split('\n').filter(Boolean).map((l) => { const [k, ...v] = l.split(' '); return [k, v.map(fx)]; }));
  let pairs = 0, beats = 0, nz = 0, over = 0, max = 0, at = '';
  const nzModes = new Set(), overModes = new Set();
  for (const [k, u] of rows) {
    if (!k.startsWith(X + '|')) continue;
    const v = rows.get(Y + k.slice(X.length));
    if (!v || v.length !== u.length) { console.log(`G-ORDER: no partner for ${k}`); process.exit(2); }
    pairs++;
    const mk = k.split('|').slice(1, 3).join('|');
    for (let b = 0; b < u.length - 3; b++) {
      beats++;
      const d = Math.abs(u[b] - v[b]);
      if (d !== 0) { nz++; nzModes.add(mk); }
      if (!(d <= zW)) { over++; overModes.add(mk); }
      if (d > max || Number.isNaN(d)) { max = d; at = `${k.slice(X.length + 1)} beat ${b}`; }
    }
  }
  if (!pairs) { console.log(`G-ORDER: no requests keyed ${X}`); process.exit(2); }
  console.log(`G-ORDER ${X} against ${Y}: ${pairs} pairs, ${beats} beats; largest |difference| ${max.toExponential(4)} (${(max / zW).toExponential(4)} z_W, at ${at}); nonzero at ${nz} beats in ${nzModes.size} modes; over z_W = ${zW.toExponential(4)} at ${over} beats in ${overModes.size} modes`);
  const red = over > 0;
  if (plant) { console.log(`G-ORDER plant: ${red ? 'CONVICTED' : 'NOT CONVICTED'}`); process.exit(red ? 0 : 1); }
  console.log(`G-ORDER: ${red ? 'RED' : 'GREEN'}`); process.exit(red ? 1 : 0);
} else { console.log('mode?'); process.exit(2); }
