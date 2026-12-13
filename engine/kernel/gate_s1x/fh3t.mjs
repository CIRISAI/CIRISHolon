// FIRST-HEAT-3 amendment 2 (SPEC_S1X amendment 10): the lane's host for arm B3.
//   node fh3t.mjs xt [kernel.wasm] [pinst.json]        XT1 bits, XT2 refusals, XT3 regime (exit 0 green, 1 red)
//   node fh3t.mjs xt0c <old.wasm> <new.wasm>            XT0 (c): every old export, function, global and type keeps its index and body
//   node fh3t.mjs gates [kernel.wasm] [--plant P]       G-H1, G-H2, G-T1 (on the kernel), G-T2, G-T3, as fh3t_ref prints them
//   node fh3t.mjs read [kernel.wasm]                    the gates again, then Q over the band and the B branch per width
// Host plants (--plant): TP-H1 (t = 1/H), TP-H2 (R = a), TP-T2 (M_Pl for M_red), TP-T3 (Fermi-Dirac). The kernel plants are
// fragment copies built into their own modules and passed as kernel.wasm.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const stage = args[0];
const pi = args.indexOf('--plant');
const PLANT = pi >= 0 ? args[pi + 1] : '';
const ci = args.indexOf('--cell');
const CELL = ci >= 0 ? args[ci + 1].split(',').map(Number) : null; // FIRST-HEAT-3 amendment 5: [a, n']
const pos = args.filter((a, i) => i > 0 && !['--plant', '--cell'].includes(a) && !['--plant', '--cell'].includes(args[i - 1]));
const wasmPath = pos[0] || join(here, '..', 'kernel.wasm');

const e = (x, sig) => x.toExponential(sig - 1).replace('e+', 'e');
const hx = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true).toString(16).padStart(16, '0'); };
const f64of = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + s), true); return d.getFloat64(0, true); };

const M_PL = 1.220890e19, G_STAR = 228.75, H_COEF = 1.66, LN_1E10_AS = 3.044, T0_K = 2.7255, GS0 = 3.909, G_RHO = 3.3826;
const K_PIVOT_MPC = 0.05, HBARC_GEV_M = 1.973269804e-16, MPC_M = 3.085677581491367e22, KB_GEV_K = 8.617333262e-14;
const ZETA_HALF = -1.4603545088095868, NPRIME = [[1.0, 1.68561e4], [3.53, 1.43741e5]], OM_RATIO = 0.8 / 5.4;
if (CELL) NPRIME.push([CELL[0], CELL[1]]);
const PI = Math.PI, FRAC_PI_2 = Math.PI / 2;
const h = () => H_COEF * Math.sqrt(G_STAR);
const m_red = () => (PLANT === 'TP-T2' ? M_PL : M_PL / Math.sqrt(8 * PI));
const a_s = () => Math.exp(LN_1E10_AS) * 1e-10;

function kernel(path) {
  const mod = new WebAssembly.Module(readFileSync(path));
  const inst = new WebAssembly.Instance(mod, {});
  return { mod, K: inst.exports };
}
const HEADX = 0x1F30000, MIO = HEADX + 0x10000;
function runBatch(K, recs) {
  const d = new DataView(K.memory.buffer);
  recs.forEach((r, i) => r.forEach((x, j) => d.setFloat64(MIO + 512 * i + 8 * j, x, true)));
  const ret = K.sxm_tensor(recs.length);
  const d2 = new DataView(K.memory.buffer);
  const outs = recs.map((_, i) => Array.from({ length: 48 }, (_, j) => d2.getFloat64(MIO + 512 * i + 128 + 8 * j, true)));
  return { ret, outs };
}
const rec = (p1, ns, ne) => { const r = new Array(16).fill(0); r[5] = p1; r[6] = ns; r[7] = ne; return r; };

function t1Line(K, ne, p1, o) {
  const phi = FRAC_PI_2 - K.sx_atan2(o[1], o[0]);
  const phim = K.sx_atan2(o[3], o[2]) + FRAC_PI_2;
  const exact = 1.0 - Math.sqrt(1.0 / ne);
  const off = phi - exact;
  const target = (2.0 + ZETA_HALF) * p1 - p1 * p1;
  const dev = Math.abs(off - target);
  const bar = (p1 * p1) / 10.0;
  const norm = Math.abs(Math.sqrt(o[4] / 0.5) - 1.0);
  const ok = o[47] === 0 && dev <= bar && norm <= 1e-12;
  return [`G-T1 n_e=${e(ne, 1)} p1 ${e(p1, 6)} steps ${e(o[5], 7)} phase ${e(phi, 12)} (c_- ${e(phim, 12)}) offset ${e(off, 8)} offset/p1 ${e(off / p1, 5)} target ${e(target, 8)} |offset - target| ${e(dev, 3)} bar ${e(bar, 3)} |v| off ${e(norm, 3)} (bar 1e-12): ${ok ? 'ok' : 'RED'}\n`, ok];
}

function tmax(r, aa, ms) {
  const hub = PI * ms * Math.sqrt((r * aa) / 2.0);
  const rho = 3.0 * ms * ms * hub * hub;
  return Math.pow((30.0 * rho) / (PI * PI * G_STAR), 0.25);
}
function thermalRatio(fermi) {
  const n = 65536, hs = 64.0 / n;
  const f = (x) => (x === 0 ? 0 : fermi ? (x * x * x) / (Math.exp(x) + 1.0) : (x * x * x) / Math.expm1(x));
  let s = f(0.0) + f(64.0);
  for (let i = 1; i < n; i++) { const x = hs * i; s += i % 2 === 1 ? 4.0 * f(x) : 2.0 * f(x); }
  const integral = (s * hs) / 3.0;
  return integral / (PI * PI) / ((PI * PI) / 15.0);
}
const dneff = () => (8.0 / 7.0) * Math.pow(11.0 / 4.0, 4.0 / 3.0) * Math.pow(GS0 / G_STAR, 4.0 / 3.0);
const ratios = (hh, a) => {
  const r = PLANT === 'TP-H2' ? a : 2.0 * a;
  const t3 = Math.pow(2.0 * hh * a, -1.5);
  const s = ((4.0 * PI) / 3.0) * r * r * r * ((hh * hh) / (2.0 * PI)) * t3;
  const area = 4.0 * PI * r * r;
  return [s / (area / (4.0 * a * a)), s / (area / 4.0)];
};

function gates(K) {
  let out = '', green = true;
  const hh = h();
  const want = [['1.723e18', '1.09e-2'], ['9.17e17', '7.0e-3'], ['1.6353e18', '']], wsig = [[4, 3], [3, 2], [5, 0]];
  NPRIME.forEach(([a, np], j) => {
    const t1 = PLANT === 'TP-H1' ? M_PL / Math.sqrt(hh * a) : M_PL / Math.sqrt(2.0 * hh * a);
    const z = PLANT === 'TP-H1' ? Math.sqrt(a / np) : Math.sqrt((2.0 * a) / np);
    const ok = e(t1, wsig[j][0]) === want[j][0] && (want[j][1] === '' || e(z, wsig[j][1]) === want[j][1]);
    green &&= ok;
    out += `G-H1 a=${a} T_1 ${e(t1, 5)} GeV z_first ${e(z, 5)} (printed ${want[j][0]} / ${want[j][1]}): ${ok ? 'ok' : 'RED'}\n`;
  });
  const widths = [1.0, 2.0, 3.53, 3.71];
  const wc = ['7.519e-1', '2.127e0', '4.987e0', '5.373e0'], wp = ['7.519e-1', '5.316e-1', '4.002e-1', '3.903e-1'];
  if (CELL) { widths.push(CELL[0]); wc.push('8.794e-1'); wp.push('7.136e-1'); }
  widths.forEach((a, j) => {
    const [cell, planck] = ratios(hh, a);
    const ok = e(cell, 4) === wc[j] && e(planck, 4) === wp[j];
    green &&= ok;
    out += `G-H2 a=${a} per cell area ${e(cell, 5)} per Planck area ${e(planck, 5)} (printed ${wc[j]} / ${wp[j]}): ${ok ? 'ok' : 'RED'}\n`;
  });
  const nes = [1e4, 1e5, 1e6];
  const recs = nes.map((ne) => rec(1.0 / (2.0 * Math.sqrt(ne)), 1.0, ne));
  const { outs } = runBatch(K, recs);
  nes.forEach((ne, i) => { const [line, ok] = t1Line(K, ne, recs[i][5], outs[i]); green &&= ok; out += line; });
  const ms = m_red(), aa = a_s();
  for (const [r, w] of [[0.036, '4.7818e15'], [0.032, '4.6431e15']]) {
    const t = tmax(r, aa, ms);
    const ok = e(t, 5) === w;
    green &&= ok;
    out += `G-T2 r=${r} T_max ${e(t, 5)} GeV (printed ${w}): ${ok ? 'ok' : 'RED'}\n`;
  }
  const ratio = thermalRatio(PLANT === 'TP-T3');
  const ok3 = Math.abs(ratio - 1.0) <= 1e-6;
  const dn = dneff();
  const okn = e(dn, 4) === '1.938e-2';
  green &&= ok3 && okn;
  out += `G-T3 rho_g / ((pi^2/15) T^4) ${e(ratio, 10)} (bar 1e-6): ${ok3 ? 'ok' : 'RED'}; Delta N_eff ${e(dn, 5)} (printed 1.938e-2): ${okn ? 'ok' : 'RED'}\n`;
  out += `GATES ${green ? 'GREEN' : 'RED'}\n`;
  return [out, green];
}

function read(K) {
  let [out, green] = gates(K);
  const ms = m_red(), aa = a_s();
  const s1 = Math.sin(1.0) * Math.sin(1.0);
  const qbar = s1 * 0.036 * aa;
  const t0 = T0_K * KB_GEV_K;
  const tg0 = T0_K * Math.pow(GS0 / G_STAR, 1.0 / 3.0) * KB_GEV_K;
  const geff = Math.sqrt((PI * PI * G_RHO) / 90.0);
  const mpc = HBARC_GEV_M / MPC_M;
  const qOf = (k, nmode) => {
    const tre = (k * ms) / (t0 * geff);
    const hre = (geff * tre * tre) / ms;
    const q0 = (2.0 / (PI * PI)) * (hre / ms) * (hre / ms);
    const nk = nmode === undefined ? 1.0 / Math.expm1(k / tg0) : nmode;
    return [q0 * (1.0 + 2.0 * nk), q0, tre, hre];
  };
  const ks = K_PIVOT_MPC * mpc;
  const [qs, q0, tre, hre] = qOf(ks);
  const nks = 1.0 / Math.expm1(ks / tg0);
  const lo = Math.log(0.001), hi = Math.log(0.1);
  let qmax = 0, kmax = 0;
  for (let j = 0; j <= 200; j++) {
    const kmp = Math.exp(lo + ((hi - lo) * j) / 200.0);
    const [q] = qOf(kmp * mpc);
    if (q > qmax) { qmax = q; kmax = kmp; }
  }
  out += `READ Q_bar = sin^2(1) 0.036 A_s ${e(qbar, 5)} (A_s ${e(aa, 5)})\n`;
  out += `READ T_g,0 ${e(tg0 / KB_GEV_K, 5)} K; k* ${e(ks, 5)} GeV; T_re ${e(tre * 1e9, 4)} eV; H_re ${e(hre, 5)} GeV; Q_0 ${e(q0, 5)}; n_k* ${e(nks, 5)}\n`;
  out += `READ Q(k*) ${e(qs, 5)}; Q(k*)/Q_bar ${e(qs / qbar, 4)}; largest Q in the band ${e(qmax, 4)} at k = ${e(kmax, 4)} Mpc^-1, ${e(qmax / qbar, 3)} of Q_bar; r_equiv ${e(qs / (s1 * aa), 3)}; n_crit ${e((qbar / q0 - 1.0) / 2.0, 5)}\n`;
  const [qS0] = qOf(ks, 0.0), [qEq] = qOf(ks, 1.0);
  out += `READ beside: Q(k*) under S-0 ${e(qS0, 5)}, under S-EQ (n_bar = 1) ${e(qEq, 5)}; Delta N_eff ${e(dneff(), 4)}\n`;
  const hh = h();
  const qdec = (2.0 + OM_RATIO) / (2.0 * (1.0 + OM_RATIO));
  for (const [a] of NPRIME) {
    const t1 = M_PL / Math.sqrt(2.0 * hh * a);
    const nre = M_PL / (2.0 * a * hre);
    const jmax = Math.floor(Math.log10(nre));
    let acc = 0, sampled = 0;
    for (let j = 0; j <= jmax; j++) { const t = Math.pow(10, j) * a; const add = -1.0 / (4.0 * t * t); sampled++; if (add > 0) acc++; }
    const p1s = ((ks / tg0) * t1 * a) / M_PL;
    const [cell] = ratios(hh, a);
    const branch = !green ? 'B-NOT-READ' : cell > 1.0 ? 'B-OVERFULL' : acc > 0 ? 'B-ACCEL' : !(p1s < PI) ? 'B-NO-ROW' : qmax > qbar ? 'B-HOT-LOUD' : 'B-HOT-QUIET';
    out += `READ a=${a} re-entry frame ${e(nre, 4)}; frames sampled ${sampled} with a''/a > 0: ${acc}; q at re-entry ${e(qdec, 5)}; p_1* ${e(p1s, 4)} rad per frame (zone < pi: ${p1s < PI}); per cell area ${e(cell, 4)}; BRANCH ${branch}\n`;
  }
  return out;
}

function xt(path, pinsPath) {
  const pins = JSON.parse(readFileSync(pinsPath, 'utf8'));
  const imp0 = WebAssembly.Module.imports(new WebAssembly.Module(readFileSync(path))).length;
  if (imp0 > 0) { console.log(`XT3 regime: imports ${imp0}: RED (the module is not instantiated)`); console.log('XT RED XT3'); return false; }
  const { mod, K } = kernel(path);
  const red = [];
  const pagesBefore = K.memory.buffer.byteLength / 65536;
  const [A, B] = pins.batches;
  const recA = A.records.map((r) => r.in.map(f64of));
  const rA = runBatch(K, recA);
  let diff = 0;
  rA.outs.forEach((o, i) => o.forEach((x, j) => { if (hx(x) !== A.records[i].out[j]) diff++; }));
  const xt1 = diff === 0 && rA.ret === A.ret && K.sxm_tensor_refusals() === A.refusals;
  console.log(`XT1 bits: ${A.records.length} records x 48 outputs, ${diff} differ; return ${rA.ret} (pin ${A.ret}); refusals ${K.sxm_tensor_refusals()} (pin ${A.refusals}): ${xt1 ? 'GREEN' : 'RED'}`);
  if (!xt1) red.push('XT1');
  const recB = B.records.map((r) => r.in.map(f64of));
  const rB = runBatch(K, recB);
  let diffB = 0;
  rB.outs.forEach((o, i) => o.forEach((x, j) => { if (hx(x) !== B.records[i].out[j]) diffB++; }));
  let xt2 = diffB === 0 && rB.ret === B.ret && K.sxm_tensor_refusals() === B.refusals;
  const bc = pins.bad_counts.map(([c, ret, ref]) => { const r = K.sxm_tensor(c); const ok = r === ret && K.sxm_tensor_refusals() === ref; return [c, r, K.sxm_tensor_refusals(), ok]; });
  xt2 = xt2 && bc.every((b) => b[3]);
  console.log(`XT2 refusals: ${B.records.length} refused records, ${diffB} output bits differ; return ${rB.ret} (pin ${B.ret}); refusals ${B.refusals} pinned; bad counts ${bc.map((b) => `${b[0]} -> ${b[1]}, refusals ${b[2]}`).join('; ')}: ${xt2 ? 'GREEN' : 'RED'}`);
  if (!xt2) red.push('XT2');
  const imports = WebAssembly.Module.imports(mod).length;
  const pagesAfter = K.memory.buffer.byteLength / 65536;
  const printed = execFileSync('wasm-tools', ['print', path], { maxBuffer: 1 << 28 }).toString();
  const grows = (printed.match(/memory\.grow/g) || []).length;
  const memLine = (printed.match(/\(memory \(;0;\) [^\n]*/) || [''])[0];
  const xt3 = imports === 0 && grows === 0 && pagesBefore === 1784 && pagesAfter === 1784;
  console.log(`XT3 regime: imports ${imports}, memory.grow ${grows}, pages ${pagesBefore} before and ${pagesAfter} after (${memLine.trim()}): ${xt3 ? 'GREEN' : 'RED'}`);
  if (!xt3) red.push('XT3');
  console.log(`XT ${red.length ? 'RED ' + red.join(' ') : 'GREEN'}`);
  return red.length === 0;
}

function blocks(text) {
  // top-level items of the printed module, in order, each with its kind and index comment
  const lines = text.split('\n');
  const items = [];
  let cur = null;
  for (const ln of lines) {
    if (/^  \(/.test(ln)) { if (cur) items.push(cur); cur = { head: ln, body: [ln] }; }
    else if (cur) cur.body.push(ln);
  }
  if (cur) items.push(cur);
  return items.map((it) => {
    const m = it.head.match(/^  \((\w+)(?: \$[^ ]+)? \(;(\d+);\)/);
    return { key: m ? `${m[1]} ${m[2]}` : it.head.trim(), text: it.body.join('\n') };
  });
}
function xt0c(oldPath, newPath) {
  const po = execFileSync('wasm-tools', ['print', oldPath], { maxBuffer: 1 << 28 }).toString();
  const pn = execFileSync('wasm-tools', ['print', newPath], { maxBuffer: 1 << 28 }).toString();
  const bo = blocks(po), bn = blocks(pn);
  const mapN = new Map(bn.map((b) => [b.key, b.text]));
  let missing = 0, changed = 0, checked = 0;
  const bad = [];
  for (const b of bo) {
    if (b.key.startsWith('export') || b.key.startsWith('(export')) continue;
    checked++;
    if (!mapN.has(b.key)) { missing++; bad.push(b.key + ' missing'); }
    else if (mapN.get(b.key) !== b.text) { changed++; bad.push(b.key + ' changed'); }
  }
  const expo = (WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(oldPath))));
  const expn = new Map(WebAssembly.Module.exports(new WebAssembly.Module(readFileSync(newPath))).map((x) => [x.name, x.kind]));
  const exLines = (t) => new Set(t.split('\n').filter((l) => /^  \(export /.test(l)));
  const eo = exLines(po), en = exLines(pn);
  let exBad = 0;
  for (const l of eo) if (!en.has(l)) { exBad++; bad.push('export ' + l.trim() + ' moved'); }
  for (const x of expo) if (expn.get(x.name) !== x.kind) { exBad++; }
  const ok = missing === 0 && changed === 0 && exBad === 0;
  console.log(`XT0 (c): ${checked} indexed items of the old module (types, functions, globals, memory, data) checked: ${missing} missing, ${changed} with a different printed body; ${eo.size} old exports, ${exBad} moved or changed; new module ${bn.length} items against ${bo.length}${bad.length ? '; first: ' + bad.slice(0, 5).join(', ') : ''}: ${ok ? 'GREEN' : 'RED'}`);
  return ok;
}

if (stage === 'xt') process.exit(xt(wasmPath, pos[1] || join(here, '..', 'pinst.json')) ? 0 : 1);
else if (stage === 'xt0c') process.exit(xt0c(pos[0], pos[1]) ? 0 : 1);
else if (stage === 'gates') { const [out, g] = gates(kernel(wasmPath).K); process.stdout.write(out); process.exit(g ? 0 : 1); }
else if (stage === 'read') { process.stdout.write(read(kernel(wasmPath).K)); }
else { console.error('usage: fh3t.mjs xt|xt0c|gates|read ...'); process.exit(2); }
