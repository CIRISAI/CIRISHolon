// trial.mjs, scratch for briefs/LAW.md: three trial copies of the module that Part 4 specifies, each made by a checker
// of the brief from that part alone, without another's text: a and b from earlier texts of it, c from the text as it
// stood after a and b were read. They are built here and held to each other, to the mirror of the pass (lib.mjs) and to
// B12's list of refusals. They are not the build.
// a/, b/ and c/ each hold 00_memory.wat, 9k_law5.wat and the fork of src_s5/99_water5.wat as a difference without context
// lines (99_water5.diff). The forks hold B5's edits 1 to 4, and c's the comments of its edit 5 too. The table fragment
// 9l_table5l.wat is written here, from lib.mjs's two records and compare0/served.json's decimals (B3, B8); c's author
// wrote one from the brief's words, and its three hashes are the ones printed here.
// (1) the build, by build.sh's lines, in a folder of the system's temporary space, removed at the end
// (2) B12's ten scripts on the copies: every record, and the whole memory at each script's end
// (3) nodes' 455 dimers and sweep's 603 placements against the mirror: the energy and the eighteen forces
// (4) refuse against B12's list: the returns, the three counters and the digests round each refused call
// (5) the readings of FM4 and of FM5 by their own calls, and B13 (b)'s column over its 48 steps under each law
// (6) with --gates: gate5k.mjs on each copy, and gate5r.mjs on src_s5/ with each copy's fork for its 99_water5.wat
// usage: node trial.mjs [--gates]   (wasm-tools on PATH; writes trial.txt beside itself)
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from '../lib.mjs';
import * as S from './scripts.mjs';

export const COPIES = ['a', 'b', 'c'];
const here = dirname(fileURLToPath(import.meta.url)), K = L.KERNEL, out = [];
const say = (s) => { out.push(s); console.log(s); };
const served = JSON.parse(readFileSync(join(L.WO, 'compare0', 'served.json'), 'utf8')).rows;

// ---- the build ---------------------------------------------------------------------------------------------------------
const FLAGS = '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types';
function patched(text, diff) {
  const src = text.split('\n'), D = diff.split('\n'), o = []; let at = 0;
  for (let i = 0; i < D.length;) {
    const h = /^@@ -(\d+)(?:,(\d+))? \+/.exec(D[i++]); if (!h) continue;
    const from = h[2] === '0' ? Number(h[1]) : Number(h[1]) - 1;
    while (at < from) o.push(src[at++]);
    for (; i < D.length && /^[-+]/.test(D[i]); i++) {
      if (D[i][0] === '+') o.push(D[i].slice(1)); else if (src[at] === D[i].slice(1)) at++; else throw new Error(`the difference does not fit line ${at + 1} of the text`);
    }
  }
  return o.concat(src.slice(at)).join('\n');
}
function recordBytes(r) {
  const b = Buffer.alloc(320), f = (at, x) => b.writeDoubleLE(x, at);
  b.writeInt32LE(r.id, 0); b.writeInt32LE(r.cols, 4); r.za.forEach(([z, a], s) => { b.writeInt32LE(z, 8 + 8 * s); b.writeInt32LE(a, 12 + 8 * s); });
  [r.unit_e, r.unit_l, r.dt, r.coul, r.rc, r.band, r.q[0], r.q[1], ...r.mass, r.oh, r.sinh, r.cosh, r.sigma, r.eps, r.x6, r.x12].forEach((x, i) => f(32 + 8 * i, x));
  [0, 1, 2].forEach((s) => [...r.wall[s], ...r.contact[s]].forEach((x, i) => f(176 + 32 * s + 8 * i, x)));
  b.writeInt32LE(r.id === 0 ? 1 : 0, 272); b.writeInt32LE(r.id, 276);   // fq, fseam
  return b;
}
function tableText() {
  const head = Buffer.alloc(32); head.writeInt32LE(2, 0); head.writeInt32LE(320, 4);
  const node = Buffer.alloc(64 + (144 * served.length)); node.writeInt32LE(served.length, 0); node.writeInt32LE(1, 4); node.writeDoubleLE(L.UNIT_L, 8);
  served.forEach((r, k) => [...r.donor_centers, ...r.acceptor_centers].flat().forEach((x, i) => node.writeDoubleLE(x, 64 + (144 * k) + (8 * i))));
  const esc = (b) => [...b].map((x) => '\\' + x.toString(16).padStart(2, '0')).join('');
  return `(data (i32.const 0x53F0100) "${esc(Buffer.concat([head, ...L.records().map(recordBytes)]))}")\n(data (i32.const 0x53F1000) "${esc(node)}")\n`;
}
const text = (p) => readFileSync(join(K, p), 'utf8');
export const fork = (c) => patched(text('src_s5/99_water5.wat'), readFileSync(join(here, c, '99_water5.diff'), 'utf8'));
export const fragments = (c) => ({
  '00_memory.wat': readFileSync(join(here, c, '00_memory.wat'), 'utf8'), '96_table3n.wat': text('src_s5/96_table3n.wat'), '98_table4.wat': text('src_s5/98_table4.wat'), '99_water5.wat': fork(c),
  '9a_table5.wat': text('src_s5/9a_table5.wat'), '9b_table5b.wat': text('src_s5/9b_table5b.wat'), '9c_walk5.wat': text('src_s5w/9c_walk5.wat'), '9d_clock5.wat': text('src_s5t/9d_clock5.wat'),
  '9e_phase5.wat': text('src_s5p/9e_phase5.wat'), '9f_flow5.wat': text('src_s5f/9f_flow5.wat'), '9i_bench5.wat': text('src_s5k/9i_bench5.wat'), '9j_table5k.wat': text('src_s5k/9j_table5k.wat'),
  '9k_law5.wat': readFileSync(join(here, c, '9k_law5.wat'), 'utf8'), '9l_table5l.wat': tableText(),
});
const stagedS5 = (c) => Object.fromEntries(readdirSync(join(K, 'src_s5')).filter((f) => f.endsWith('.wat')).map((f) => [f, f === '99_water5.wat' ? fork(c) : text(`src_s5/${f}`)]));
export function build(frags, wasm) {
  const wat = wasm.replace(/\.wasm$/, '.wat');
  writeFileSync(wat, `(module\n${Object.keys(frags).sort().map((f) => frags[f] + '\n').join('')})\n`);
  execFileSync('wasm-tools', ['parse', wat, '-o', wasm]); execFileSync('wasm-tools', ['validate', FLAGS, wasm]);
  return readFileSync(wasm);
}

// ---- the readings ------------------------------------------------------------------------------------------------------
const same = (a, b) => Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.length), Buffer.from(b.buffer, b.byteOffset, b.length)) === 0;
function compare(M, E, p, q) {
  let recs = 0, fields = 0, unlike = 0;
  for (const nm of S.NAMES) {
    const [a, b] = [p, q].map((c) => S.run(M[c], nm, E[c])), traps = [a, b].filter((r) => r.recs.at(-1).length === 1).length;
    let first = null;
    for (let i = 0; i < Math.max(a.recs.length, b.recs.length); i++) {
      const x = a.recs[i] ?? [], y = b.recs[i] ?? [], n = Math.max(x.length, y.length); let bad = 0;
      for (let j = 0; j < n; j++) if (x[j] !== y[j]) { bad++; first ??= `call ${i + 1}, ${a.calls[i] ?? b.calls[i]}: ${S.FIELDS[j]} ${x[j]} and ${y[j]}`; }
      if (bad) unlike++; recs++; fields += n;
    }
    say(`    ${nm}: ${a.recs.length} records, ${first ? 'UNLIKE at ' + first : 'equal by bits'}; the memory at the end ${same(a.m.u8, b.m.u8) ? 'the same bytes' : 'NOT the same bytes'}${traps ? '; A TRAP' : ''}`);
  }
  say(`    in all ${recs} records of ${fields} words, ${unlike} of the records unlike`);
}
function mirror(mod, e) {
  const [, law1] = L.records(), EXP = L.aExp(), o = {};
  for (const nm of ['nodes', 'sweep']) {
    let n = 0, ep = 0, f = 0;
    S.run(mod, nm, e, { after: (m, i, s) => {
      if (!s.c.startsWith('l_dimer')) return;
      const j = nm === 'nodes' ? (i - 3) % 67 - 2 : 5, off = nm === 'nodes' ? S.MASKS[Math.floor((i - 3) / 67)] : 1, z = nm === 'nodes' ? 0.0 : S.SHIFTS[n];
      const p = L.passN(L.lay(law1, off), L.dimerSites(served[j], L.UNIT_L, [0.0, 0.0, z]), 2, L.DIMER_SIDE, EXP, true); n++;
      if (L.bits(m.X.m_e_pot()) === L.bits(0.0 + p.ep)) ep++;
      p.F.flat().forEach((x, q) => { if (L.bits(m.d.getFloat64(S.F5 + (8 * q), true)) === L.bits(0.0 + x)) f++; });
    } });
    o[nm] = `${ep} of ${n} energies and ${f} of ${18 * n} force components`;
  }
  return o;
}
function refusals(mod, e) {
  const want = S.REFUSE.filter(([s]) => s.c).map(([, w]) => w), bad = [], count = { l_law: 0, l_dimer: 0, S5: 0 };
  const dig = (m) => [m.X.l_digest(), m.X.m_state_digest(), m.X.k_digest()].join(); let pre, lr = 0, ir = 0, why = 0, taken5 = null;
  S.run(mod, 'refuse', e, { before: (m) => { pre = dig(m); }, after: (m, i, s, r) => {
    const w = want[i - 3], nm = s.c.split('(')[0]; if (s.c === 'm_boot') ir = 0; if (i < 3) return;
    if (w) { if (w !== 'S5') { lr++; why = w; } if (nm !== 'l_law') ir++; count[w === 'S5' ? 'S5' : nm]++; }
    const ret = w ? (nm === 'l_law' ? '-1' : '0') : nm === 'l_dimer' || nm.startsWith('m_init') ? '1' : '0';
    if (r[0] !== ret || r[8] !== lr || r[9] !== why || r[10] !== ir || (w && dig(m) !== pre)) bad.push(`call ${i - 2} ${s.c}: ${r[0]}, ${r[8]}, ${r[9]}, ${r[10]}`);
    if (s.c.startsWith('l_dimer(5')) taken5 = r;
  } });
  let node5; S.run(mod, 'nodes', e, { after: (m, i, s, r) => { if (i === 4 + 6) node5 = r; } });
  return `${want.length} calls, ${count.l_law} refused of l_law, ${count.l_dimer} of l_dimer, ${count.S5} of S5's inits, ${bad.length} unlike the list${bad.length ? ': ' + bad[0] : ''}; the taken l_dimer of item 12: m_e_kin ${L.fromBits(taken5[5])}, its m_state_digest ${taken5[2] === node5[2] ? 'nodes\'' : 'NOT nodes\''}`;
}
function held(mod, e) {   // FM4
  const o = {};
  for (const nm of ['col1', 'film1', 'frame1']) {
    let worst = 0.0, at = '', n = 0;
    S.run(mod, nm, e, { after: (m, i, s) => {
      const mol = m.X.m_n(), d = m.d; let w = 0.0;
      for (let q = 0; q < mol; q++) for (const [a, b, c] of [[0, 1, 80], [0, 2, 96], [1, 2, 112]]) {
        const dd = d.getFloat64(S.MOLTYPE5 + c, true), v = [0, 8, 16].map((k) => d.getFloat64(S.R5 + (72 * q) + (24 * a) + k, true) - d.getFloat64(S.R5 + (72 * q) + (24 * b) + k, true));
        w = Math.max(w, Math.abs((dd * dd) - (((v[0] * v[0]) + (v[1] * v[1])) + (v[2] * v[2]))) / (dd * dd)); n++;
      }
      if (w > worst) { worst = w; at = `after call ${i}, ${s.c}`; }
    } });
    o[nm] = `${nm} ${worst.toExponential(3)} (${at}; ${n} constraints read)`;
  }
  return Object.values(o).join('; ');
}
function balance(mod, e) {   // FM5
  const half = [[], []]; let D0 = 0.0, h = 0;
  S.run(mod, 'frame1', e, { after: (m, i, s) => {
    const D = m.X.m_energy() - m.X.m_work(); if (s.c !== 'm_frame(1)') { D0 = D; if (s.c === 'm_boot' && i > 1) h = 1; return; }
    const rows = m.d.getInt32(60, true); let sum = 0.0, q = 0.0; for (let k = 0; k < rows; k++) { const x = m.d.getFloat64(S.LEDGER + (32 * k) + 16, true); sum += Math.abs(x); q += x; }
    half[h].push({ off: Math.abs(D - D0), sum, ke: m.X.m_e_kin(), trans: Number(m.X.m_transitions()), rows, work: L.bits(q) === L.bits(m.X.m_work()) });
  } });
  const W = Math.max(...half[0].map((x) => x.off)), ke = half[0][15].ke, of = half[1].map((x) => x.off / (W + ((W / ke) * x.sum))), f = (x) => x.toFixed(4), last = half[1][15];
  let moved = 0; half[1].forEach((x, i) => { if (x.trans !== (i ? half[1][i - 1].trans : 0)) moved++; });
  return [`W ${W.toFixed(4)} kJ/mol, ke ${ke.toFixed(2)}; the second half's sixteen frames, each abs(D - D0) as a part of its bound: ${of.map(f).join(' ')}`,
    `m_transitions ${last.trans} and ledger_count ${last.rows} at the last frame, the counter changed at ${moved} of 16 frames; the sizes of q summed ${last.sum.toFixed(1)} kJ/mol; m_work is the ledger's sum by bits at ${half.flat().filter((x) => x.work).length} of 32 frames`];
}

function cold(mod, e, k) {   // B13 (b)'s column: laid, then the bath at 1 K with tau = DT
  const m = S.fresh(mod), X = m.X, I = (x) => BigInt.asIntN(64, x), side = 22.0, T = L.lay(L.records()[k], 0);
  X.m_boot(); X.k_reset(); if (X.l_law(k, 0, I(k ? e.lf1 : e.lf0)) !== 0 || X.k_column(10, side, 7.62, 30.0, I(e.fnv)) !== 1) throw new Error('refused');
  const n = X.m_n(), sites = () => Array.from({ length: 3 * n }, (_, s) => [0, 8, 16].map((q) => m.d.getFloat64(S.R5 + (24 * s) + q, true)));
  const inside = (R) => L.passN(T, R, n, side, Math.exp, false).inside.reduce((a, b) => a + b, 0), R0 = sites(), p0 = inside(R0); let far = 0.0, most = p0;
  X.m_set_bath(1, 1.0, T.dt);
  for (let t = 0; t < 48; t += 8) { X.m_advance(8); const R = sites(); most = Math.max(most, inside(R)); for (let q = 0; q < n; q++) far = Math.max(far, Math.hypot(...[0, 1, 2].map((x) => R[3 * q][x] - R0[3 * q][x]))); }
  return `law ${k}, the oxygens move ${far.toFixed(4)} angstrom at the most, the site pairs inside the cut ${p0} as laid and ${most} at the most, ${(100 * ((most / p0) - 1)).toFixed(2)} % over`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = mkdtempSync(join(tmpdir(), 's5l_trial_')), M = {}, E = {};
  try {
    say('(1) the build');
    for (const c of COPIES) {
      const w = build(fragments(c), join(dir, `trial_${c}.wasm`)); M[c] = new WebAssembly.Module(w); E[c] = S.hashes(M[c]);
      const d = readFileSync(join(here, c, '99_water5.diff'), 'utf8').split('\n').slice(2);
      say(`    copy ${c}: ${w.length} bytes, the validator's flags pass; its fork takes ${d.filter((l) => l[0] === '-').length} lines out of src_s5/99_water5.wat and writes ${d.filter((l) => l[0] === '+').length}`);
    }
    const H = Object.entries(E.a).map(([k, h]) => `${k} 0x${h.toString(16).padStart(16, '0')}`);
    say(`    the hashes, ${COPIES.every((c) => Object.keys(E.a).every((k) => E.a[k] === E[c][k])) ? 'one set for all' : 'NOT one set'}: ${H.join(', ')}`);
    for (const c of COPIES.slice(1)) { say(`(2) B12's ten scripts, copy a against copy ${c}`); compare(M, E, 'a', c); }
    say('(3) against the mirror of the pass (lib.mjs), equal by bits');
    for (const c of COPIES) { const o = mirror(M[c], E[c]); say(`    copy ${c}: nodes, ${o.nodes}; sweep, ${o.sweep}`); }
    say('(4) refuse against B12\'s list'); for (const c of COPIES) say(`    copy ${c}: ${refusals(M[c], E[c])}`);
    say('(5) on copy a, whose records are the others\''); say(`    FM4's reading, the largest abs(d d - s s)/(d d): ${held(M.a, E.a)}`); for (const l of balance(M.a, E.a)) say(`    FM5's reading: ${l}`);
    for (const c of COPIES) say(`    B13 (b)'s column of 1,200 molecules on copy ${c}, 48 steps at 1 K with tau = DT, read every 8: ${[0, 1].map((k) => cold(M[c], E[c], k)).join('; ')}`);
    if (process.argv.includes('--gates')) {
      say('(6) the older gates at law 0');
      for (const c of COPIES) {
        const staged = join(dir, `s5_${c}.wasm`); build(stagedS5(c), staged);
        for (const [g, wasm] of [['gate5k.mjs', join(dir, `trial_${c}.wasm`)], ['gate5r.mjs', staged]]) {
          const r = spawnSync(process.execPath, [join(K, g), wasm, '--no-cost'], { encoding: 'utf8', maxBuffer: 1 << 28 }), l = r.stdout.trimEnd().split('\n');
          say(`    ${g} --no-cost on ${g === 'gate5k.mjs' ? `copy ${c}` : `src_s5/ with copy ${c}'s fork`}: "${l.at(-1)}", exit ${r.status}; red: ${l.filter((x) => /^[A-Z]\d+ .*FAIL/.test(x)).map((x) => x.split(':')[0]).join(', ') || 'none'}`);
        }
      }
    }
    writeFileSync(join(here, 'trial.txt'), out.join('\n').replaceAll(dir, basename(dir)) + '\n');
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
