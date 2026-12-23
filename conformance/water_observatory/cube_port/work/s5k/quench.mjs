// quench5 (SPEC_S5 section 9, Amendment 2 item 6) on the kernel, and the record's reprint (gate M3's reading):
// lines 2 to 146 of data/water_slab.txt against the kernel's rows printed as Rust's {:.6}. No referee value.
import { readFileSync } from 'node:fs';
const [wasm, slab] = process.argv.slice(2);
const lines = readFileSync(slab, 'utf8').split('\n');
// the record's own momentum, from its rows: sum of mt cv
const MO = 15.9994, MH = 1.008, mt = (MO + MH) + MH;
const P = [0, 0, 0];
for (let m = 0; m < 144; m++) { const x = lines[2 + m].trim().split(/\s+/).map(Number); for (let c = 0; c < 3; c++) P[c] += mt * x[9 + c]; }
console.log(`record rows: total momentum ${P.map((p) => p.toFixed(3)).join(' ')} amu A/ps; centre-of-mass z velocity ${(P[2] / (144 * mt)).toFixed(4)} A/ps`);
const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
const k = instance.exports;
const dv = () => new DataView(k.memory.buffer);
const hex = (b) => '0x' + BigInt.asUintN(64, b).toString(16).padStart(16, '0');
k.m_boot();
const ok = k.m_init(0, dv().getBigUint64(0x1E60000 + 32, true));
console.log(`m_init(0, fnv0) = ${ok}: n ${k.m_n()} side ${k.m_side()} floor ${dv().getFloat64(656, true)} ceil ${dv().getFloat64(664, true)} epot ${k.m_e_pot()} ekin ${k.m_e_kin()} T ${k.m_temp()}`);
const t0 = performance.now();
let calls = 0;
for (const [dt, tau, times] of [[0.0005, 0.01, 6], [0.001, 0.1, 5], [0.0025, 0.5, 8]]) {
  for (let c = 0; c < times; c++) {
    k.m_run(dt, tau, 1000); calls++;
    console.log(`quench5 call ${String(calls).padStart(2)} (dt ${dt}): steps ${k.m_steps()} digest ${hex(k.m_state_digest())} ekin ${k.m_e_kin().toFixed(6)} epot ${k.m_e_pot().toFixed(6)} T ${k.m_temp().toFixed(4)}`);
  }
}
console.log(`quench5: ${calls} calls, ${k.m_steps()} steps in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
k.m_swap_top();
const f6 = (x) => (Object.is(x, -0) ? '-0.000000' : x.toFixed(6));
const out = [];
out.push(`${f6(k.m_side())} ${f6(dv().getFloat64(656, true))} ${f6(dv().getFloat64(664, true))} ${k.m_n()}`);
for (let m = 0; m < 144; m++) {
  const a = k.m_rigid(m), row = [];
  for (let c = 0; c < 15; c++) row.push(f6(dv().getFloat64(a + 8 * c, true)));
  out.push(row.join(' '));
}
let same = 0; const diff = [];
for (let i = 0; i < 145; i++) { if (out[i] === lines[1 + i]) same++; else diff.push(i + 2); }
console.log(`reprint: lines 2 to 146 equal ${same} of 145${diff.length ? '; differing lines ' + diff.slice(0, 12).join(',') + (diff.length > 12 ? ' ...' : '') : ''}`);
const T = k.m_temp();
const header = `# TIP3P slab, ${k.m_n()} molecules, box ${k.m_side().toFixed(4)} A across, rigid (SHAKE), 2.5 fs, shifted force at 6 A, 300 K bath tau 0.5 ps; 6 ps of quench and 25 ps of equilibration from a seeded lattice (examples/export_water.rs); T ${T.toFixed(1)} K`;
console.log(`line 1 ${header === lines[0] ? 'equal' : 'DIFFERS'}: T ${T} side ${k.m_side()}`);
if (header !== lines[0]) { console.log(header); console.log(lines[0]); }
if (diff.length) { const i = diff[0]; console.log(`first differing line ${i}:\n kernel ${out[i - 2]}\n record ${lines[i - 1]}`); }
