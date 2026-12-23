// Stations I to III on the proto kernel: one site lit at a cell corner, free walk (theta 0), hop by hop.
import { load, view, idx } from './wmlib.mjs';
const e = await load();
const L = 24, c0 = 12;
e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset();
e.fd_set_cell(c0, c0, c0, 0, 0, 1, 0);            // spin up along z, copy 0, at a corner (no odd coordinate)
const wrap = (d) => ((d + L / 2) % L + L) % L - L / 2;
const cum = [0, 0, 0];
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]]; // the paper's list after Def 1.7 (direction-1, size)
console.log('hop axis size | front p(n) odd | rho at front | box min..max per axis | occupied sites | norm');
for (let h = 0; h < 15; h++) {
  e.rd_hop(1);
  const f = view(e);
  const lo = [99, 99, 99], hi = [-99, -99, -99]; let occ = 0, n2 = 0;
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    let r = 0; const o = 12 * (x + L * (y + L * z));
    for (let k = 0; k < 12; k++) r += f[o + k] ** 2;
    n2 += r;
    if (r > 1e-24) { occ++; const d = [wrap(x - c0), wrap(y - c0), wrap(z - c0)]; for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], d[a]); hi[a] = Math.max(hi[a], d[a]); } }
  }
  cum[HOPS[h][0]] += HOPS[h][1];
  const fx = (c0 + cum[0]) % L, fy = (c0 + cum[1]) % L, fz = (c0 + cum[2]) % L;
  let rf = 0; { const o = 12 * (fx + L * (fy + L * fz)); for (let k = 0; k < 12; k++) rf += f[o + k] ** 2; }
  const odd = cum.filter((v) => v % 2 !== 0).length;
  // the kernel's own box growth says which axis and size this hop took
  console.log(String(h + 1).padStart(2), 'XYZ'[HOPS[h][0]], HOPS[h][1], '|', cum.join(','), 'odd', odd, '|', rf.toExponential(6), '|', lo.map((v, a) => v + '..' + hi[a]).join(' '), '|', occ, '|', n2.toFixed(15), 'phase', e.rd_phase());
}
// the forward piece of a spin that rides forward on one axis only: spin up is the +z rider. Show the z step exactly.
e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset(); e.fd_set_cell(c0, c0, c0, 0, 0, 1, 0);
e.rd_hop(2); { const f = view(e); let s = 0; for (let i = 0; i < f.length; i++) s += f[i] ** 2; console.log('after X1 Y1 norm', s.toFixed(15)); }
