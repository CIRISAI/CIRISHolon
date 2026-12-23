// node mwrun.mjs <wasm> <n> <T> <iceFrac> <rho g/cm3> <ps total> [print every ps]
import { readFileSync } from 'node:fs';
const [, , wasm, n, T, ice, rho, ps, every = '2'] = process.argv;
const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
const w = instance.exports, B = 0.529177210903;
const N = w.holon_mw_enable_cell(+n, +T, +ice, +rho);
const L = w.holon_mw_box_bohr() * B;
console.log(`N ${N} box ${L.toFixed(2)} A density ${(N * 18.01528 * 1.6605390666 / L ** 3).toFixed(5)} g/cm3 target ${T} K`);
const stepsPer = Math.round(+every * 1000 / 5), total = Math.round(+ps * 1000 / 5);
const pos = new Float64Array(3 * N);
function clusters() {
  for (let i = 0; i < N; i++) { pos[3 * i] = w.holon_mw_x(i) * B; pos[3 * i + 1] = w.holon_mw_y(i) * B; pos[3 * i + 2] = w.holon_mw_z(i) * B; }
  const nb = new Uint16Array(N); const par = new Int32Array(N).map((_, i) => i); const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
    let dx = Math.abs(pos[3 * i] - pos[3 * j]), dy = Math.abs(pos[3 * i + 1] - pos[3 * j + 1]), dz = Math.abs(pos[3 * i + 2] - pos[3 * j + 2]);
    if (dx > L / 2) dx = L - dx; if (dy > L / 2) dy = L - dy; if (dz > L / 2) dz = L - dz;
    if (dx * dx + dy * dy + dz * dz < 3.5 * 3.5) { nb[i]++; nb[j]++; par[find(i)] = find(j); }
  }
  const size = new Map(); for (let i = 0; i < N; i++) { const r = find(i); size.set(r, (size.get(r) || 0) + 1); }
  let big = 0; for (const v of size.values()) if (v > big) big = v;
  let lone = 0, sum = 0, n4 = 0; for (let i = 0; i < N; i++) { if (nb[i] === 0) lone++; sum += nb[i]; if (nb[i] >= 3) n4++; }
  // how uneven the box is: the count of holons in each of 27 equal parts, largest over mean
  const cnt = new Float64Array(27); for (let i = 0; i < N; i++) cnt[Math.min(2, Math.floor(pos[3 * i] / L * 3)) * 9 + Math.min(2, Math.floor(pos[3 * i + 1] / L * 3)) * 3 + Math.min(2, Math.floor(pos[3 * i + 2] / L * 3))]++;
  let cmax = 0, cmin = 1e9; for (const c of cnt) { if (c > cmax) cmax = c; if (c < cmin) cmin = c; }
  return { lone: lone / N, mean: sum / N, n3: n4 / N, big: big / N, uneven: [cmin, cmax] };
}
let done = 0; const t0 = performance.now();
const line = () => { const c = clusters(); console.log(`t ${(done * 5 / 1000).toFixed(1)} ps  T ${w.holon_mw_temp().toFixed(1)}  f_ice ${w.holon_f_ice().toFixed(3)} q ${w.holon_q_tet().toFixed(3)} hb ${w.holon_hbond_mean().toFixed(2)} call ${w.holon_phase_call()}  alone ${(100 * c.lone).toFixed(1)}%  neighbours ${c.mean.toFixed(2)}  with 3+ ${(100 * c.n3).toFixed(1)}%  largest cluster ${(100 * c.big).toFixed(1)}%  27 parts ${c.uneven[0]}..${c.uneven[1]}`); };
line();
while (done < total) { let k = stepsPer; while (k > 0) { const s = Math.min(200, k); w.holon_mw_step(s); k -= s; done += s; } line(); }
console.log(`${((performance.now() - t0) / done).toFixed(3)} ms a step`);
