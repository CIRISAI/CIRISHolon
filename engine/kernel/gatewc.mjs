// The WC kernel gates (SPEC_WC.md section 9) that read the kernel: WCG1 bits, WCG3 RENT-CUT-1 (through wclib's
// protocol, the host of wcrun.mjs), WCG4 the beat sector at rest, WCG5 the free corner, WCG6 regime, WCG8 speed
// (reported). WCG2 and WCG2m are gatewc_ref.rs's; WCG7 is the lane's.
// usage: node gatewc.mjs [kernel_wc.wasm] [pinswc.json] [--json] [--skip G,..]
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { performance } from 'node:perf_hooks';
import { instantiate, WC, hex, hex64, fnv, rentRun, fallTo, PAGES } from './wclib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const JSON_OUT = argv.includes('--json');
const skipArg = argv.find((a) => a.startsWith('--skip='));
const SKIP = new Set(skipArg ? skipArg.slice(7).split(',') : []);
const pos = argv.filter((a) => !a.startsWith('--'));
const wasmPath = pos[0] ?? join(here, 'kernel_wc.wasm');
const pins = JSON.parse(readFileSync(pos[1] ?? join(here, 'pinswc.json'), 'utf8'));

const GATES = ['WCG1', 'WCG3', 'WCG4', 'WCG5', 'WCG6'];
const fails = {};
const info = {};
let calls = 0;
const fail = (g, m) => { if (!(g in fails)) fails[g] = m; };
const eq = (g, where, got, want) => { calls++; if (got !== want) fail(g, `${where}: got ${got} want ${want}`); };

let k;
try { k = instantiate(wasmPath); } catch (e) { console.log(`instantiate failed: ${e.message}`); process.exit(1); }
const w = new WC(k);
const pagesBefore = w.mem.buffer.byteLength / 65536;
const N_MASK = (1 << 0) | (1 << 5) | (1 << 10);

// ---- WCG1: trig
for (const row of pins.trig) {
  w.setup(row.carrier, row.mask);
  const n = w.ns();
  let all = [];
  for (let i = 0; i < n; i++) all.push(w.trigBytes(i));
  eq('WCG1', `trig carrier=${row.carrier} mask=${row.mask} digest`, hex64(fnv(Buffer.concat(all))), row.digest);
  row.rows.forEach((r, i) => {
    const d = w.dv();
    const got = [];
    for (let q = 0; q < 8; q++) got.push(hex(d.getFloat64(0x1F70100 + 64 * i + 8 * q, true)));
    got.push(hex(d.getFloat64(0x1FB0100 + 8 * i, true)));
    for (let q = 0; q < 9; q++) eq('WCG1', `trig carrier=${row.carrier} mask=${row.mask} state=${i} field=${q}`, got[q], r[q]);
  });
}

// ---- WCG1, WCG4, WCG5: beat
const AT = [1, 2, 10, 100, 4000];
function checkState(where, st, full) {
  const n = w.ns();
  eq('WCG1', `${where} flav_digest`, hex64(fnv(w.flavBytes())), st.flav_digest);
  eq('WCG1', `${where} rent_digest`, hex64(fnv(w.rentBytes())), st.rent_digest);
  const upto = full ? n : 8;
  for (let i = 0; i < upto; i++) {
    const f = w.f(i);
    for (let q = 0; q < 3; q++) eq('WCG1', `${where} f[${i}][${q}]`, hex(f[q]), st.f[i][q]);
    eq('WCG1', `${where} rent[${i}]`, hex(w.rent(i)), st.rent[i]);
  }
  eq('WCG1', `${where} rho_all`, hex(w.x.wc_rho(0, n)), st.rho_all);
  eq('WCG1', `${where} rent_all`, hex(w.x.wc_rent(0, n)), st.rent_all);
  if (st.rent_set) {
    const SETS = [0x1880, 0x1480, 0xFFFF, 0x0114, 0x1440, 0x0003, 0xFFFC];
    SETS.forEach((b, j) => {
      eq('WCG1', `${where} rent_set ${b}`, hex(w.x.wc_rent_set(b)), st.rent_set[j]);
      eq('WCG1', `${where} rho_set ${b}`, hex(w.x.wc_rho_set(b)), st.rho_set[j]);
    });
  }
}
let wcg5Worst = { rho: 0, rent: 0 };
for (const row of pins.beat) {
  w.setup(row.carrier, row.mask);
  const full = row.carrier !== 0;
  let ri = 0, ret = 0;
  for (let b = 1; b <= 4000; b++) {
    const r = w.x.wc_beat(1);
    if (row.carrier === 1) {
      // WCG4: states 2c and 2c+1 equal in every FLAV and RENT bit; WCG5: the origin
      for (let c = 0; c < 8; c++) {
        const f0 = w.f(2 * c), f1 = w.f(2 * c + 1);
        for (let q = 0; q < 3; q++) if (hex(f0[q]) !== hex(f1[q])) fail('WCG4', `beat ${b} corner ${c} f[${q}] ${hex(f0[q])} vs ${hex(f1[q])}`);
        if (hex(w.rent(2 * c)) !== hex(w.rent(2 * c + 1))) fail('WCG4', `beat ${b} corner ${c} rent`);
      }
      for (const i of [0, 1]) {
        const dr = Math.abs(w.rho1(i) - 1), rr = Math.abs(w.rent(i));
        wcg5Worst.rho = Math.max(wcg5Worst.rho, dr); wcg5Worst.rent = Math.max(wcg5Worst.rent, rr);
        if (!(dr < 1e-14) || !(rr < 1e-15)) fail('WCG5', `beat ${b} state ${i}: |rho-1| ${dr} rent ${rr}`);
      }
    }
    if (AT.includes(b)) {
      eq('WCG1', `beat c=${row.carrier} m=${row.mask} b=${b} return`, hex(r), row.returns[ret++]);
      checkState(`beat c=${row.carrier} m=${row.mask} b=${b}`, row.rows[ri++].state, full);
    }
  }
  w.x.wc_save();
  for (let b = 1; b <= 100; b++) {
    const r = w.x.wc_beat(0);
    if ([1, 2, 10, 100].includes(b)) {
      eq('WCG1', `beat_off c=${row.carrier} m=${row.mask} b=${b} return`, hex(r), row.returns[ret++]);
      checkState(`beat_off c=${row.carrier} m=${row.mask} b=${b}`, row.rows[ri++].state, full);
    }
  }
  w.x.wc_load();
  w.x.wc_push(1.0);
  checkState(`push c=${row.carrier} m=${row.mask}`, row.push, full);
}
info.WCG5 = `worst |rho-1| ${wcg5Worst.rho.toExponential(3)}, worst |rent| ${wcg5Worst.rent.toExponential(3)}`;

// ---- WCG1: the moving mode
for (const row of pins.moving) {
  w.setup(1, row.mask, { flags: 1, T: 512 });
  let ri = 0;
  for (let b = 1; b <= 512; b++) {
    const r = w.x.wc_beat(0);
    if ([1, 2, 10, 100, 512].includes(b)) {
      const pr = row.rows[ri++];
      eq('WCG1', `moving m=${row.mask} b=${b} return`, hex(r), pr.ret);
      checkState(`moving m=${row.mask} b=${b}`, pr.state, true);
    }
  }
}

// ---- WCG1: refuse
{
  w.x.wc_init();
  const got = [];
  got.push(String(w.x.wc_carrier(3)));
  got.push(String(w.x.wc_params(0.0, 0.02, 0.01, 0, 1)));
  got.push(String(w.x.wc_params(0.02, 0.02, 1.0, 0, 1)));
  got.push(String(w.x.wc_params(0.02, 0.02, 0.01, 2, 1)));
  w.x.wc_params(0.02, 0.02, 0.01, 0, 1);
  w.x.wc_carrier(1);
  got.push(String(w.x.wc_reads(0, 16, 0)));
  got.push(String(w.x.wc_reads(0, 16, 0x0F)));
  w.x.wc_carrier(0);
  got.push(hex(w.x.wc_rent_set(0xFFFF)));
  got.push(hex(w.x.wc_rho_set(0xFFFF)));
  w.x.wc_carrier(1);
  got.push(hex(w.x.wc_rho_set(0)));
  got.forEach((g, j) => eq('WCG1', `refuse ${j}`, g, pins.refuse.returns[j]));
  eq('WCG1', 'refusals', w.x.wc_refusals(), pins.refuse.refusals);
}
info.WCG1 = `${calls} comparisons`;

// ---- WCG3: RENT-CUT-1 on the uncoupled limit (HALF16, mask {0})
if (!SKIP.has('WCG3')) {
  const t0 = performance.now();
  w.setup(0, 1);
  const all = Array.from({ length: 4096 }, (_, i) => i);
  const [r] = rentRun(w, [all]);
  const frac = r.rent / r.rho_ss;
  const half = fallTo(r, 0.5), tenth = fallTo(r, 0.1), hund = fallTo(r, 0.01);
  info.WCG3 = `rho_ss ${r.rho_ss.toPrecision(13)} rent/rho_ss ${frac.toPrecision(8)} H1 ${r.h1.toExponential(2)} H2 ${r.h2.toExponential(2)} H3 ${r.h3.toExponential(2)} H4 ${r.h4.toExponential(2)} half ${half} tenth ${tenth} hundredth ${hund} (${((performance.now() - t0) / 1000).toFixed(1)} s)`;
  if (!(Math.abs(r.rho_ss - 0.113704892949) < 1e-12)) fail('WCG3', `rho_ss ${r.rho_ss}`);
  if (!(Math.abs(frac - 0.07873) < 5e-6)) fail('WCG3', `rent/rho_ss ${frac}`);
  if (!(r.h1 < 1e-12 && r.h2 < 1e-12 && r.h3 < 1e-10 && r.h4 < 1e-12)) fail('WCG3', `H1..H4 ${r.h1} ${r.h2} ${r.h3} ${r.h4}`);
  if (half !== 41 || tenth !== 153 || hund !== 340) fail('WCG3', `half ${half} tenth ${tenth} hundredth ${hund}`);
}

// ---- WCG6: regime
{
  const imps = k.imports.length;
  const wat = (await import('node:child_process')).execFileSync('wasm-tools', ['print', wasmPath], { maxBuffer: 1 << 28 }).toString();
  const grows = (wat.match(/memory\.grow/g) || []).length;
  const pagesAfter = w.mem.buffer.byteLength / 65536;
  const decl = /\(memory \(;0;\) (\d+) (\d+)\)/.exec(wat);
  info.WCG6 = `imports ${imps}, memory.grow ${grows}, pages before ${pagesBefore} after ${pagesAfter}, declared ${decl ? decl[1] + ' ' + decl[2] : '?'}`;
  if (imps !== 0) fail('WCG6', `imports ${imps}`);
  if (grows !== 0) fail('WCG6', `memory.grow ${grows}`);
  if (pagesBefore !== PAGES || pagesAfter !== PAGES) fail('WCG6', `pages ${pagesBefore} ${pagesAfter}`);
  if (!decl || decl[1] !== '509' || decl[2] !== '509') fail('WCG6', `declared ${decl}`);
}

// ---- WCG8: speed, reported (kernel per beat, HALF16 mask {0})
if (!SKIP.has('WCG8')) {
  w.setup(0, 1);
  for (let b = 0; b < 50; b++) w.x.wc_beat(1);
  const t0 = performance.now();
  for (let b = 0; b < 500; b++) w.x.wc_beat(1);
  info.WCG8 = `kernel ${((performance.now() - t0) / 500 * 1000).toFixed(1)} us per beat (HALF16, mask {0}, single thread)`;
}

for (const g of GATES) {
  if (SKIP.has(g)) { console.log(`${g}: skipped`); continue; }
  console.log(`${g}: ${g in fails ? 'FAIL ' + fails[g] : 'PASS'}${info[g] ? '  ' + info[g] : ''}`);
}
if (info.WCG8) console.log(`WCG8 (reported): ${info.WCG8}`);
const nfail = GATES.filter((g) => !SKIP.has(g) && g in fails).length;
console.log(`WC kernel: ${GATES.length - SKIP.size - nfail} of ${GATES.length - SKIP.size} gates green`);
if (JSON_OUT) console.log(JSON.stringify(Object.fromEntries(GATES.map((g) => [g, !(g in fails)]))));
process.exit(nfail ? 1 : 0);
