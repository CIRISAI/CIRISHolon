// The host of tier PL (SPEC_PARTNER_LOOP.md; PARTNER-READ-1, stake c1b25b6a, amendments 1 and 2): the gates G-BIT,
// G-NODE, G-CARRIER, G-CONV with their plants, then line D.
// usage:
//   node partner_loop.mjs gates <referee dump> [--plant P-CONTACT|P-READ|P-CONV] [--plant-dump <P-BIT referee dump>]
//   node partner_loop.mjs read  <referee dump>
// The referee dump is the output of `cargo run --release -p holon-kernel-ref --example partner_loop_ref`.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const mode = argv[0];
const dumpPath = argv[1];
const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
const plant = opt('--plant');
const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(join(here, 'kernel_partner_loop.wasm'))), {}).exports;

const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
const F = (s) => { bb[0] = BigInt('0x' + s); return ff[0]; };
const H = (x) => { ff[0] = x; return bb[0].toString(16).padStart(16, '0'); };
const NORM = 1 / (8 * Math.PI * Math.PI * Math.PI);
const TOLS = [1e-4, 2e-5, 5e-6, 1e-6];
const setOpts = (contact = 1.0, kbfo = 0, kbulp = 0, maxdepth = 12) => X.pl_set_opts(contact, kbfo, kbulp, maxdepth);
const quad = (lam, tol) => { X.pl_quad(lam, tol); return { v: [0, 1, 2, 3].map((t) => X.pl_v(t)), boxes: Number(X.pl_boxes()), capped: Number(X.pl_capped()) }; };
let allGreen = true;
const say = (id, ok, s) => { allGreen &&= ok; console.log(`${id}: ${ok ? 'GREEN' : 'RED'}  ${s}`); };

function readDump(path) {
  const P = [], Q = [];
  for (const l of readFileSync(path, 'utf8').split('\n')) {
    if (l.startsWith('P ')) { const [a, b] = l.slice(2).split(' | '); P.push({ in: a.split(' '), out: b.split(' ') }); }
    if (l.startsWith('Q ')) { const [a, b, c] = l.slice(2).split(' | '); Q.push({ in: a.split(' '), v: b.split(' '), bc: c.split(' ').map(Number) }); }
  }
  return { P, Q };
}

function gBit(dump) {
  let diff = 0, n = 0, first = '';
  setOpts();
  for (const p of dump.P) {
    const [lam, x, y, z] = p.in.map(F);
    const r = X.pl_integrand(x, y, z, lam).map(H);
    for (let t = 0; t < 5; t++) { n++; if (r[t] !== p.out[t]) { diff++; if (!first) first = `${p.in.join(',')} part ${t}: kernel ${r[t]} referee ${p.out[t]}`; } }
  }
  for (const q of dump.Q) {
    const [lam, tol] = q.in.map(F);
    const k = quad(lam, tol);
    const kv = k.v.map(H);
    for (let t = 0; t < 4; t++) { n++; if (kv[t] !== q.v[t]) { diff++; if (!first) first = `quad ${q.in.join(',')} part ${t}: kernel ${kv[t]} referee ${q.v[t]}`; } }
    n += 2; if (k.boxes !== q.bc[0]) diff++; if (k.capped !== q.bc[1]) diff++;
  }
  return { diff, n, first };
}

if (mode === 'gates') {
  const dump = readDump(dumpPath);
  // G-BIT
  const plantDump = opt('--plant-dump');
  const b = gBit(plantDump ? readDump(plantDump) : dump);
  say('G-BIT', b.diff === 0, `${b.n - b.diff} of ${b.n} raw f64 equal${b.first ? '; first difference ' + b.first : ''}${plantDump ? ' (P-BIT referee)' : ''}`);
  // G-NODE at lambda = 0
  setOpts(plant === 'P-CONTACT' ? 0.0 : 1.0);
  let worst = 0, bad = 0, cnt = 0;
  for (const p of dump.P.filter((p) => F(p.in[0]) === 0)) {
    const [, x, y, z] = p.in.map(F);
    if (Math.hypot(x, y, z) <= 0.05) continue;
    const [lr, li, cr, ci, sp] = X.pl_integrand(x, y, z, 0.0);
    const bar = 1e-13 * Math.max(1, 1 / sp);
    const m = Math.max(Math.abs(lr + cr), Math.abs(li + ci));
    worst = Math.max(worst, m / bar); cnt++;
    if (m > bar) bad++;
  }
  const q0 = quad(0.0, 1e-6);
  const d0re = NORM * (q0.v[0] + q0.v[2]), d0im = NORM * (q0.v[1] + q0.v[3]);
  say('G-NODE', bad === 0 && Math.abs(d0re) <= 1e-6 && Math.abs(d0im) <= 1e-6,
    `${cnt} points, ${bad} over the bar (worst ${worst.toExponential(3)} of the bar); integrated at 1e-6: ${d0re.toExponential(3)} ${d0im.toExponential(3)}${plant === 'P-CONTACT' ? ' (P-CONTACT)' : ''}`);
  // G-CARRIER
  setOpts(1.0, plant === 'P-READ' ? 1 : 0);
  const k1 = X.pl_kb(Math.PI / 3, 0, 0, 1.0), k9 = X.pl_kb(Math.PI / 3, 0, 0, 0.9457);
  say('G-CARRIER', Math.abs(k1 - 0.7589) <= 1e-4 && Math.abs(k9 - 0.7346) <= 1e-4, `K_b((pi/3)e_0): ${k1.toFixed(6)} at 1 (0.7589), ${k9.toFixed(6)} at 0.9457 (0.7346)${plant === 'P-READ' ? ' (P-READ)' : ''}`);
  // G-CONV at lambda = 1, on Re of the loop part (amendment 2)
  setOpts(1.0, 0, 0, plant === 'P-CONV' ? 4 : 12);
  const qs = TOLS.map((t) => quad(1.0, t));
  const loopRe = qs.map((q) => NORM * q.v[0]);
  const inc = qs.every((q, i) => i === 0 || q.boxes >= qs[i - 1].boxes) && qs[3].boxes > qs[0].boxes; // amendment 3
  const cap = qs.reduce((a, q) => a + q.capped, 0);
  const last = Math.abs(loopRe[3] - loopRe[2]);
  say('G-CONV', inc && cap === 0 && last < 1e-6, `boxes ${qs.map((q) => q.boxes).join(', ')}; capped ${qs.map((q) => q.capped).join(', ')}; Re loop ${loopRe.map((x) => x.toExponential(9)).join(', ')}; last step ${last.toExponential(3)}${plant === 'P-CONV' ? ' (P-CONV)' : ''}`);
  console.log(`gates: ${allGreen ? 'ALL GREEN' : 'RED'}`);
  process.exit(allGreen ? 0 : 1);
}

if (mode === 'read') {
  setOpts();
  const line = (lam) => {
    const qs = TOLS.map((t) => quad(lam, t));
    const d = qs.map((q) => NORM * (q.v[0] + q.v[2]));
    const di = qs.map((q) => NORM * (q.v[1] + q.v[3]));
    return { qs, d, di };
  };
  const r = line(1.0);
  const b = Math.max(3 * Math.abs(r.d[3] - r.d[2]), 1e-6);
  const d1 = r.d[3];
  const branch = Math.abs(d1) <= b ? 'D-ZERO' : d1 > b ? 'D-UP' : 'D-DOWN';
  console.log('== line D (lambda = 1) ==');
  console.log(`delta(1) = ${d1.toExponential(6)} per e^2 (hex ${H(d1)}); Im ${r.di[3].toExponential(6)}; bar b = ${b.toExponential(3)}; ${branch}`);
  console.log(`  at the four tolerances: ${r.d.map((x) => x.toExponential(6)).join(', ')}; boxes ${r.qs.map((q) => q.boxes).join(', ')}`);
  const q = r.qs[3];
  console.log(`  parts at 1e-6 (NORM applied): loop ${(NORM * q.v[0]).toExponential(9)} + i ${(NORM * q.v[1]).toExponential(3)}; contact ${(NORM * q.v[2]).toExponential(9)}`);
  console.log('== printed beside, deciding nothing ==');
  for (const lam of [0.9457, 0.6, 0.0]) {
    const s = line(lam);
    console.log(`delta(${lam}) = ${s.d[3].toExponential(6)}; Im ${s.di[3].toExponential(6)}; loop part ${(NORM * s.qs[3].v[0]).toExponential(9)}`);
  }
  const e2 = 4 * Math.PI / 127.951, Ecell = 1.0999e19;
  console.log(`UNDER THE RULING NOT GIVEN (partner mass = sqrt(delta e^2) E_cell, e^2 = 4 pi / 127.951, E_cell = 1.0999e19 GeV): ${(Math.sqrt(Math.abs(d1) * e2) * Ecell).toExponential(3)} GeV`);
  console.log('DONE');
}
