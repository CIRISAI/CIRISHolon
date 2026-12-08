// Campaign 131, BREAK-RANK-ONE-1 amendment 3: G-ORDER on the states. Its schedules (O pairs for br1ref emito), its comparison and its
// bit check. gorder.mjs (amendment 2, the fidelity comparison) is kept unchanged beside it.
//
// usage:
//   node gorder_state.mjs pairs <L> <beats> <out> [<br1_host sched.txt>]
//       D8   X 'a,b', Y 'b,a' every beat, a = AS1's plane (V-C front 27 cells a period, d = +3), b = a + 4: G-ORDER's read at L = 12
//       D8P  X 'a,ax', Y 'ax,a': the plant (plane B given spin axis e_1 on plane A's own plane), on AS1's plane
//       SC   X '0,4', Y '4,0': a static control, two orthogonal planes (off D8)
//       SP   X '0,0x', Y '0x,0': a static plant (off D8)
//       with the host's sched.txt, D8's X equals the host's D8 line token for token
//   node gorder_state.mjs cmp <table> <name> <L> [--plant]
//       per request the largest ||RHO_X - RHO_Y||_F over the beats against z_G = 2 n z_W, z_W = n eps T, n = 4L, T the beats;
//       green: no beat over z_G; with --plant the comparison must be red, by at least 10 z_G (exit 0 when convicted). Printed beside:
//       the order term's bound a beat, 4 |x.n| |x x n| tp^2 w, w = 3/(2L) the class's weight on its plane at the start
//   node gorder_state.mjs bits <lane table> <referee table>   every referee row equal to the lane's, word for word
import { readFileSync, writeFileSync } from 'node:fs';

const eps = 2 ** -52;
const remE = (x, m) => ((x % m) + m) % m;
const fx = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
const table = (p) => new Map(readFileSync(p, 'utf8').split('\n').filter(Boolean).map((l) => { const i = l.indexOf(' '); return [l.slice(0, i), l.slice(i + 1)]; }));
const [mode, ...a] = process.argv.slice(2);
if (mode === 'pairs') {
  const L = +a[0], T = +a[1];
  const s2a = (b) => remE(2 * remE(27 * b, L), 2 * L);
  const row = (nm, fx_, fy) => `${nm} ${Array.from({ length: T }, (_, b) => fx_(s2a(b), remE(s2a(b) + 4, 2 * L))).join(' ')} | ${Array.from({ length: T }, (_, b) => fy(s2a(b), remE(s2a(b) + 4, 2 * L))).join(' ')}`;
  const rows = [
    row('D8', (x, y) => `${x},${y}`, (x, y) => `${y},${x}`),
    row('D8P', (x) => `${x},${x}x`, (x) => `${x}x,${x}`),
    row('SC', () => '0,4', () => '4,0'),
    row('SP', () => '0,0x', () => '0x,0'),
  ];
  if (a[3]) {
    const d8 = readFileSync(a[3], 'utf8').split('\n').find((l) => l.startsWith('D8 '));
    if (!d8 || d8.slice(3) !== rows[0].slice(3).split(' | ')[0]) { console.log("gorder_state pairs: D8's X is NOT the host's D8 line"); process.exit(1); }
    console.log("gorder_state pairs: D8's X equals the host's D8 line, token for token");
  }
  writeFileSync(a[2], rows.join('\n') + '\n');
  console.log(`gorder_state pairs: L ${L}, ${T} beats, D8 D8P SC SP`);
} else if (mode === 'cmp') {
  const [tab, nm, Ls] = a; const L = +Ls; const plant = a.includes('--plant');
  const t = table(tab);
  let reqs = 0, beats = 0, over = 0, max = 0, at = '', T = 0, first = [Infinity, 0];
  const overModes = new Set();
  for (const [k, v] of t) {
    if (!k.startsWith(nm + '|')) continue;
    const s = v.split(' ').map(fx); T = s.length; reqs++;
    first = [Math.min(first[0], s[0]), Math.max(first[1], s[0])];
    for (let b = 0; b < s.length; b++) { beats++; const d = s[b]; if (d > max || Number.isNaN(d)) { max = d; at = `${k.slice(nm.length + 1)} beat ${b}`; } }
    const n4 = 4 * L, zG0 = 2 * n4 * (n4 * eps * s.length);
    if (s.some((d) => !(d <= zG0))) { overModes.add(k.split('|')[2]); over += s.filter((d) => !(d <= zG0)).length; }
  }
  if (!reqs) { console.log(`G-ORDER (states): no requests keyed ${nm}`); process.exit(2); }
  const n = 4 * L, zW = n * eps * T, zG = 2 * n * zW;
  const h = 2 / 512, tp = 1 - Math.exp(-h), xn = 1 / Math.sqrt(3), xxn = Math.sqrt(2 / 3), w = 3 / (2 * L);
  const bound = 4 * xn * xxn * tp * tp * w;
  console.log(`G-ORDER (states) ${nm}, L ${L}: ${reqs} requests, ${beats} beats; largest ||RHO_X - RHO_Y||_F ${max.toExponential(4)} at ${at} (${(max / zG).toExponential(4)} z_G, z_G = 2 n z_W = ${zG.toExponential(4)}); over z_G at ${over} beats in ${overModes.size} modes; the first beat's in [${first[0].toExponential(4)}, ${first[1].toExponential(4)}], against the order term's bound a beat 4 |x.n| |x x n| tp^2 w = ${bound.toExponential(4)}`);
  if (plant) { const ok = max > 10 * zG; console.log(`G-ORDER (states) plant ${nm}: ${ok ? 'CONVICTED' : 'NOT CONVICTED'} (${(max / zG).toExponential(3)} z_G, the floor 10 z_G)`); process.exit(ok ? 0 : 1); }
  console.log(`G-ORDER (states) ${nm}: ${over ? 'RED' : 'GREEN'}`); process.exit(over ? 1 : 0);
} else if (mode === 'bits') {
  const lane = table(a[0]), ref = table(a[1]);
  let eq = 0, n = 0; for (const [k, v] of ref) { n++; if (lane.get(k) === v) eq++; }
  console.log(`G-ORDER (states) bits: ${eq} of ${n} referee rows (kernel mode) equal to the lane's, word for word`);
  process.exit(eq === n && n > 0 ? 0 : 1);
} else { console.log('mode?'); process.exit(2); }
