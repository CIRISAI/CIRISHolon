// The gate of the molecule's law from the atom's tier (briefs/LAW.md, part 5, L1 to L9).
// usage: node gate5l.mjs [kernel_s5l.wasm] [--no-cost] [--no-older] [--src dir]
//   --no-cost leaves L9 unread; --no-older leaves out L2's run of gate5k.mjs; --src names the folder that holds the
//   module's own fragments when it is not src_s5l/ (the planted faults').
// L0 is the referee's own test (cargo test --release -p holon-kernel-ref --test kernel5l_ref).
// The scripts are scripts5l.mjs's. Every number that a test holds the module to is the referee's pin, an older
// module's pin, the record's print, or this file's and law5l.mjs's own arithmetic. A script that traps is read no
// further.
import { existsSync, readFileSync } from 'node:fs';
import { execFile, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as L from './law5l.mjs';
import * as S from './scripts5l.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const si = args.indexOf('--src'), SRC = si < 0 ? join(here, 'src_s5l') : resolve(args[si + 1]);
const wasmPath = resolve(args.find((a) => a.endsWith('.wasm')) ?? join(here, 'kernel_s5l.wasm'));
const COST = !args.includes('--no-cost'), OLDER = !args.includes('--no-older');
const NAMES = { L1: 'bits', L2: 'nothing moved', L3: 'law 0 comes back', L4: 'the law\'s words', L5: 'the reprint',
                L6: 'the pass again', L7: 'the refusals', L8: 'regime', L9: 'cost' };
const GATES = Object.keys(NAMES).filter((g) => g !== 'L9' || COST), fails = {}, reads = {};
const want = (g, ok, msg) => { if (!ok && !(g in fails)) fails[g] = msg; return ok; };
const read = (g, msg) => { (reads[g] ??= []).push(msg); };
// a trap in the module is the test's red, and the tests after it still run
const test = (g, body) => { try { body(); } catch (e) { want(g, false, `stopped: ${e.message}`); } };
const file = (f) => readFileSync(join(here, f)), sha = (b) => createHash('sha256').update(b).digest('hex');
for (const p of [wasmPath, join(here, 'pins5l.json')]) if (!existsSync(p)) { console.log(`gate5l: ${p} is absent`); process.exit(1); }

const { bits, hex64, I64, u } = L, pins = JSON.parse(file('pins5l.json'));
const mod = new WebAssembly.Module(readFileSync(wasmPath)), h = S.hashes(mod), field = (r, f) => r[S.FIELDS.indexOf(f)];
const BOOT = L.tables(S.fresh(mod).u8), rows = L.served();
let count = null;
test('L4', () => { count = L.counter(mod); });
const older = OLDER ? new Promise((done) => {
  execFile(process.execPath, [join(here, 'gate5k.mjs'), wasmPath, '--no-cost'], { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out) => done(out));
}) : null;

// ---- L4: B4's items as this file forms them, against the bytes and the digest after a taken l_law -----------------
let lawsRead = 0;
function readLaw(m, k, off, where) {
  const r = L.bankRecord(m.d, k), w = L.words(r, off, count), mine = L.laid(BOOT, w), got = L.tables(m.u8);
  const at = mine.findIndex((b, i) => b !== got[i]), block = at < 32 ? `CONST5 @${at}` : at < 64 ? `SPECIES5 @${at - 32}`
    : at < 576 ? `TERM5 row ${(at - 64) >> 6} @${(at - 64) & 63}` : `MOLTYPE5 @${at - 576}`;
  want('L4', at < 0, `${where}: the byte ${block} is ${got[at]}, B4's ${mine[at]}`);
  want('L4', m.X.l_now() === k && m.X.l_off() === off, `${where}: l_now ${m.X.l_now()}, l_off ${m.X.l_off()}`);
  const d = hex64(L.lawDigest(k, off, mine, w));
  want('L4', hex64(m.X.l_digest()) === d, `${where}: l_digest ${hex64(m.X.l_digest())}, from the words and the four constants ${d}`);
  lawsRead++;
  return w;
}

// ---- L6: the pass again on a laid dimer ---------------------------------------------------------------------------
const H = 2 ** -17, probe = S.fresh(mod), EXP = probe.X.l_exp, seen = { n: 0, slope: 0.0, band: 0, zero: 0 };
let probeOff = null;
function energyAt(off, k, z) {   // the kernel's own energy on an instance beside the script's
  if (probeOff !== off) {
    probe.X.m_boot(); probeOff = off;
    L.need(probe.X.l_law(1, off, I64(h.lf1)) === 0, `l_law(1, ${off}) refused beside the script`);
  }
  L.need(probe.X.l_dimer(k, 0.0, 0.0, z, I64(h.lfn)) === 1, `l_dimer(${k}, 0.0, 0.0, ${z}) refused beside the script`);
  return probe.X.m_e_pot();
}
function readPass(m, w, off, k, z, where) {
  const R = Array.from({ length: 18 }, (_, i) => m.d.getFloat64(L.R5 + (8 * i), true)), own = L.sitesOf(rows[k], w.L, [0.0, 0.0, z]);
  want('L6', R.every((x, i) => bits(x) === bits(own[i])), `${where}: a site is not the record's decimals times unit_l`);
  const p = L.pass(w, R, EXP), F = Array.from({ length: 18 }, (_, i) => m.d.getFloat64(L.F5 + (8 * i), true));
  want('L6', bits(m.X.m_e_pot()) === bits(0.0 + p.ep), `${where}: m_e_pot ${m.X.m_e_pot()}, the gate's ${p.ep}`);
  const bad = F.findIndex((x, i) => bits(x) !== bits(0.0 + p.F[i]));
  want('L6', bad < 0, `${where}: force ${bad} is ${F[bad]}, the gate's ${p.F[bad]}`);
  // the acceptor's force along z against the slope of the kernel's own energy: the bar is the third derivative's part
  // of a central difference, no term's over B^3 of its size, and the rounding of two energies over 2 H
  const seam = w.seam.filter(Boolean), rate = Math.max(0.0, ...seam.flatMap((r) => [r[1], r[3]]));
  const B = (rate + (seam.length ? 4.0 / (seam[0][5] - seam[0][4]) : 0.0)) + (2.0 / p.near);
  const bar = ((((H * H) / 6.0) * ((B * B) * B)) * p.split) + (((512.0 * u) * p.split) / H);
  const slope = (energyAt(off, k, z - H) - energyAt(off, k, z + H)) / (2.0 * H), fz = (F[11] + F[14]) + F[17];
  want('L6', Math.abs(fz - slope) <= bar, `${where}: the acceptor's force along z ${fz}, the energy's slope ${slope}, ${Math.abs(fz - slope) / bar} of the bar`);
  seen.n++; if (bar > 0.0) seen.slope = Math.max(seen.slope, Math.abs(fz - slope) / bar);
  if (p.band) seen.band++; if (bits(p.ep) === bits(0.0)) seen.zero++;
}

// ---- L7: B12's list of refuse, call by call ----------------------------------------------------------------------
// a code; S5 for an init of S5's that the side refuses; 0 for a call that is not refused
const TEN = (n) => Array(n).fill(10), REFUSED = [1, 1, 3, 4, 4,  4, 5,  6, 6, 6, 6,  0,  7, 7, 8,  ...TEN(13),  ...TEN(5),
  11, 11, 11, 0,  12, 11, 0, 'S5',  0, 0, 'S5',  'S5', 'S5', 'S5', 0,  2, 1, 0, 0, 2,  0, 0, 8, 9];
const tally = { l_law: 0, l_dimer: 0, S5: 0, calls: 0, laws: 0, inits: 0, why: 0, before: '', dimer5: null, node5: null };
const digests = (m) => [m.X.l_digest(), m.X.m_state_digest(), m.X.k_digest()].join();
function readRefusal(m, i, s, r) {
  const w = REFUSED[i - 3], nm = s.c.split('(')[0], bar = `call ${i - 2}, ${s.c}`;
  if (nm === 'm_boot') tally.inits = 0;
  if (i < 3) return;
  tally.calls++;
  if (w) { if (w !== 'S5') { tally.laws++; tally.why = w; } if (nm !== 'l_law') tally.inits++; tally[w === 'S5' ? 'S5' : nm]++; }
  const ret = w ? (nm === 'l_law' ? '-1' : '0') : (nm === 'l_dimer' || nm.startsWith('m_init') ? '1' : '0');
  const got = [String(field(r, 'return')), field(r, 'l_refusals'), field(r, 'l_why'), field(r, 'm_init_refusals')];
  want('L7', got.join() === [ret, tally.laws, tally.why, tally.inits].join(), `${bar}: return, l_refusals, l_why, m_init_refusals ${got}, B12's ${[ret, tally.laws, tally.why, tally.inits]}`);
  if (w) want('L7', digests(m) === tally.before, `${bar}: refused, and a digest moved`);
  if (!w && nm === 'l_dimer' && s.c.startsWith('l_dimer(5,')) tally.dimer5 = r;
}

// ---- the six scripts, each on a new instance, read once for L1, L3, L4, L5, L6, L7 and L8 -------------------------
let records = 0, marks = 0, moves = 0, bench = 0;
const K = L.MASKS.map(() => []), at = { w: null, off: 0, sweep: 0 }, col2 = JSON.parse(file('pins5k.json')).scripts.find((s) => s.name === 'col2').calls;
want('L1', Object.keys(pins.scripts).join() === S.NAMES.join() && pins.fields.join() === S.FIELDS.join(), 'the pins name other scripts or fields');
for (const [n, v] of Object.entries(h)) want('L1', pins.hashes[n] !== undefined && BigInt(pins.hashes[n]) === v, `the hash ${n} is ${hex64(v)}, the pins' ${pins.hashes[n]}`);
for (const nm of S.NAMES) test('L1', () => {
  let memory = null, half = 0, trans = '0';
  const law = (m, i, s) => {
    const c = /^l_law\((-?\d+), (-?\d+),/.exec(s.c);
    if (!c || m.X.l_now() !== Number(c[1])) return;
    test('L4', () => { at.off = Number(c[2]); at.w = readLaw(m, Number(c[1]), at.off, `${nm} call ${i}, ${s.c}`); });
  };
  const got = S.run(mod, nm, h, {
    before: (m) => { if (nm === 'refuse') tally.before = digests(m); },
    after: (m, i, s, r) => {
      const where = `${nm} call ${i}, ${s.c}`;
      if (s.c.startsWith('l_law(') && String(field(r, 'return')) === '0') law(m, i, s);
      if (nm === 'law0') test('L3', () => {
        if (i === 2) memory = { all: m.u8.slice(), digest: m.X.l_digest() };
        if (i === 4) {
          want('L3', Buffer.compare(memory.all, m.u8) === 0, 'a byte of the memory is not the boot\'s after l_law(1, 1) and l_law(0, 0)');
          want('L3', memory.digest === m.X.l_digest(), 'l_digest is not the boot\'s after l_law(1, 1) and l_law(0, 0)');
        }
        if (i > 4) {   // the bench's record of the same call: ret, why, refusals, init_refusals, state, kdig, epot, ekin
          const mine = ['return', 'k_why', 'k_refusals', 'm_init_refusals', 'm_state_digest', 'k_digest', 'm_e_pot', 'm_e_kin'].map((f) => String(field(r, f)));
          if (want('L3', mine.join() === col2[i - 3]?.slice(0, 8).join(), `${where}: ${mine} against pins5k.json's ${col2[i - 3]}`)) bench++;
        }
      });
      if (nm === 'nodes' && s.c.startsWith('l_dimer')) test('L6', () => {
        const mask = L.MASKS.indexOf(at.off), k = K[mask].length;
        K[mask].push(m.X.m_e_pot());
        if (mask === 0 && k === 5) tally.node5 = r;
        readPass(m, at.w, at.off, k, 0.0, where);
      });
      if (nm === 'sweep' && s.c.startsWith('l_dimer')) test('L6', () => {
        const i6 = at.sweep++, z = i6 < 601 ? 2.0 + (i6 * 0.01) : L.fromBits(i6 === 601 ? '0x400b99dc768006d6' : '0x401208af26f71e54');
        readPass(m, at.w, at.off, 5, z, where);
      });
      if (nm === 'refuse') readRefusal(m, i, s, r);
      if (nm === 'frame1') {
        if (s.c === 'm_boot' && i > 1) half = 1;
        const now = String(field(r, 'm_transitions') ?? trans);
        if (s.c === 'm_frame(1)') {
          if (half && now !== trans) moves++;
          for (let k = 0, n = m.d.getInt32(824, true); k < n; k++, marks++) want('L8', (m.u8[L.MARKS5 + (52 * k) + 50] & 4) !== 0, `${where}: mark ${k} is without its DECLARED bit`);
        }
        trans = now;
      }
    },
  });
  const pin = pins.scripts[nm] ?? [];
  want('L1', got.recs.length === pin.length, `${nm}: ${got.recs.length} records for ${pin.length} pins`);
  got.recs.forEach((r, i) => {
    const j = Array.from({ length: Math.max(r.length, pin[i]?.length ?? 0) }).findIndex((_, q) => String(r[q]) !== String(pin[i]?.[q]));
    want('L1', j < 0, `${nm} call ${i + 1}, ${got.calls[i]}: ${r.length === 1 ? r[0] : `${S.FIELDS[j]} ${r[j]} against ${pin[i]?.[j]}`}`);
    records++;
  });
});
want('L1', moves === Number(pins.N), `m_transitions changes at ${moves} of the framed half's steps, the pins' N is ${pins.N}`);
read('L1', `${records} records`);
want('L3', bench === col2.length - 2, `${bench} of the bench's ${col2.length - 2} records of col2 read`);
read('L3', `the whole memory and l_digest the boot's; ${bench} records of col2 again`);
want('L8', marks > 0, 'no mark read under frame1');

// ---- L4, on: a record of the gate's own, every word of it other than the bank's, and the exact solve's words ------
test('L4', () => {
  const m = S.fresh(mod), a = L.REC(1);
  [[4, 127], [8, 0], [12, 0], [16, 2], [20, 4], [272, 1], [276, 0]].forEach(([o, x]) => m.d.setInt32(a + o, x, true));   // site 0 declared, site 1 (2, 4)
  [[32, 2.5], [40, 0.75], [48, 0.002], [56, 700.0], [64, 9.0], [72, 1.25], [96, 17.5], [144, 4.0], [152, 0.3], [160, 0.02], [168, 0.0004]].forEach(([o, x]) => m.d.setFloat64(a + o, x, true));
  m.X.m_boot();
  L.need(m.X.l_law(1, 0, I64(L.fnv(m.u8, a, L.REC_BYTES))) === 0, `the gate's own record refused, code ${m.X.l_why()}`);
  readLaw(m, 1, 0, 'the gate\'s own record');
});
want('L4', lawsRead === 15, `${lawsRead} laid laws read of 15`);
test('L4', () => {
  const r = L.bankRecord(S.fresh(mod).d, 1), path = join(here, 'kernel_s4e.wasm');
  read('L4', `${lawsRead} laid laws, one a record of the gate's own`);
  if (!existsSync(path)) { read('L4', 'the exact solve not read: no kernel_s4e.wasm'); return; }
  const E = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(path)), {}).exports;
  E.e_init();
  want('L4', E.e_bent(8, 16, 1, 1, 1.5, 1.0) === 1, 'e_bent(8, 16, 1, 1, 1.5, 1.0) finds no water');
  const x = E.e_arm_x(), z = E.e_arm_z(), q = E.e_charge(), oh = Math.sqrt((x * x) + (z * z));
  for (const [n, mine, bank] of [['oh', oh, r.oh], ['sinh', x / oh, r.sinh], ['cosh', z / oh, r.cosh], ['q1', q, r.q[1]], ['q0', -2.0 * q, r.q[0]]])
    want('L4', bits(mine) === bits(bank), `the bank's ${n} is ${bank}, the exact solve's ${mine}`);
  read('L4', 'the bank\'s charge and shape kernel_s4e.wasm\'s bits');
});

// ---- L5: 390 numbers of the record --------------------------------------------------------------------------------
test('L5', () => {
  want('L5', rows.length === 65 && rows.every((r, k) => pins.prints[k].join() === [r.node, ...r.prints].join()), 'the pins\' prints are not the record\'s');
  const d = S.fresh(mod).d, w = L.words(L.bankRecord(d, 1), 0, count), C = L.reach(rows, w.L), worst = [0.0, 0.0, 0.0];
  let n = 0;
  rows.forEach((row, k) => {
    want('L5', K.every((e) => e.length === 65), `the energies read: ${K.map((e) => e.length)}`);
    L.reprint(w, row, K.slice(1).map((e) => e[k]), C).forEach((x, c) => {
      const part = x.off / x.bar;
      want('L5', part <= 1.0, `${row.node}, ${L.COLUMNS[c]}: ${x.got} against ${x.text}, ${part} of the bar`);
      worst[row.held ? 1 : 0] = Math.max(worst[row.held ? 1 : 0], part);
      n++;
    });
    const six = K.slice(1).reduce((s, e) => s + e[k], 0.0), A = L.pass(w, L.sitesOf(row, w.L), EXP).sum, off = Math.abs(K[0][k] - six) / ((64.0 * u) * A);
    want('L5', off <= 1.0, `${row.node}: the six together ${K[0][k]}, the six added ${six}, ${off} of the bar`);
    worst[2] = Math.max(worst[2], off);
  });
  want('L5', n === 390, `${n} numbers read`);
  read('L5', `${n} numbers; the map's 64 rows at most ${worst[0].toFixed(3)} of the bar, the held-out row ${worst[1].toFixed(3)}, the six added ${worst[2].toFixed(3)}`);
});

// ---- L6, on: the way of a NaN, which no script takes, and the exponential against S4's pins -----------------------
test('L6', () => {
  // B6 item 1's third way: with the field left out a NaN distance is the energy's NaN, and no exponential traps on it
  const m = L.start(mod, 1, 1);
  L.need(m.X.l_dimer(5, 0.0, 0.0, 0.0, I64(h.lfn)) === 1, 'l_dimer(5) refused');
  m.d.setFloat64(L.R5 + 72, NaN, true);   // the acceptor's O, x
  m.X.m_advance(1);
  want('L6', Number.isNaN(m.X.m_e_pot()), `with a NaN for a site the energy is ${m.X.m_e_pot()}`);
});
test('L6', () => {
  const p = JSON.parse(file('pins4.json')).sweep4, bad = p.args.findIndex((a, i) => bits(EXP(L.fromBits(a))) !== p.y[i]);
  want('L6', bad < 0, `l_exp at ${bad < 0 ? 0 : L.fromBits(p.args[bad])} is not S4's`);
  for (const x of [L.fromBits(p.trap_arg), NaN]) {
    let trapped = false;
    try { EXP(x); } catch { trapped = true; }
    want('L6', trapped, `l_exp(${x}) does not trap`);
  }
  want('L6', seen.n === 455 + 603, `${seen.n} dimers read of 1,058`);
  read('L6', `${seen.n} dimers by bits, ${seen.band} with a pair in the switch's band and ${seen.zero} at +0.0; the slope at most ${seen.slope.toFixed(3)} of the bar; l_exp S4's at ${p.args.length} arguments`);
});

// ---- L7's counts --------------------------------------------------------------------------------------------------
want('L7', [tally.calls, tally.l_law, tally.l_dimer, tally.S5].join() === '57,14,28,5', `calls and refusals read ${[tally.calls, tally.l_law, tally.l_dimer, tally.S5]}`);
want('L7', tally.dimer5 !== null && field(tally.dimer5, 'm_e_kin') === bits(0.0), `a dimer laid on a moving scene has m_e_kin ${tally.dimer5 && field(tally.dimer5, 'm_e_kin')}`);
want('L7', tally.dimer5 !== null && tally.node5 !== null && field(tally.dimer5, 'm_state_digest') === field(tally.node5, 'm_state_digest'), 'a dimer laid on a moving scene is not the dimer laid from the boot');
read('L7', `${tally.l_law + tally.l_dimer + tally.S5} refused of ${tally.calls}`);

// ---- L2: the older bytes, and the fork ----------------------------------------------------------------------------
test('L2', () => {
  const list = (f) => Object.fromEntries(file(f).toString().trim().split('\n').map((l) => l.trim().split(/\s+/).reverse()));
  const listed = list('pins5l.sha256'), prior = list('pins5k.sha256');
  const olderFiles = [...['', 'm', 'w', 't', 'p', 'f', 'q', 'k'].map((x) => `kernel_s5${x}.wasm`), ...['96_table3n', '98_table4', '99_water5', '9a_table5', '9b_table5b'].map((f) => `src_s5/${f}.wat`),
    'src_s5w/9c_walk5.wat', 'src_s5t/9d_clock5.wat', 'src_s5p/9e_phase5.wat', 'src_s5f/9f_flow5.wat', 'src_s5k/9i_bench5.wat', 'src_s5k/9j_table5k.wat', 'src_s3c/95c_closed3.wat'];
  const own = ['pins5l.json', 'kernel_s5l.wasm', ...['00_memory', '99_water5', '9k_law5', '9l_table5l'].map((f) => `src_s5l/${f}.wat`)];
  for (const f of [...olderFiles, ...own]) {
    want('L2', f in listed, `pins5l.sha256 does not list ${f}`);
    if (si < 0 || !own.includes(f)) want('L2', sha(file(f)) === listed[f] && (!(f in prior) || prior[f] === listed[f]), `${f} is not the committed bytes`);
  }
  // the two water texts, form by form. A form is a func or a global with the comment lines over it
  const forms = (text) => {
    const o = new Map([['the header', []]]), lines = text.split('\n');
    let note = [], cur = o.get('the header'), first = true;
    for (const l of lines) {
      const f = /^\((func|global) (\$\w+)/.exec(l);
      if (f) { if (first) { cur.push(...note); first = false; o.set(f[2], cur = [l]); } else o.set(f[2], cur = [...note, l]); note = []; } else if (/^(;;|$)/.test(l)) note.push(l); else cur.push(l);
    }
    o.set('the end', note);
    return o;
  };
  const code = (ls) => ls.map((l) => l.replace(/;;.*$/, '').trim().replace(/\s+/g, ' ')).filter(Boolean);
  const S5 = forms(file('src_s5/99_water5.wat').toString()), F = forms(readFileSync(join(SRC, '99_water5.wat'), 'utf8'));
  const added = [...F.keys()].filter((n) => !S5.has(n)), kept = [...F.keys()].filter((n) => S5.has(n));
  want('L2', kept.join() === [...S5.keys()].join(), 'the fork does not hold S5\'s functions and globals in S5\'s order');
  want('L2', added.includes('$m_side_bad'), `the fork adds ${added}`);
  // B5's item 5: of these forms, and of the first of the six globals, the fork changes comments alone
  const NOTES = ['the header', '$m_mass', '$m_mtot', '$m_shake', '$m_water0'], MUT = ['$m_MO', '$m_MH', '$m_OH', '$m_DT'];
  // the lines of S5's code that the edits take out, a function: vecok's two and inv's; the rules' locals
  const OUT = {
    $m_forces: ['(i32.and (i32.eq (local.get $nsj) (i32.const 3))', '(i32.eqz (i32.and (i32.shr_u (local.get $lapm) (i32.or (i32.shl (i32.ne (local.get $a) (i32.const 0)) (i32.const 1)) (i32.const 1))) (i32.const 1)))))',
      '(local.set $inv (f64.div (f64.const 1.0) (f64.sqrt (local.get $r2))))'],
    $m_tables_bad: ['(local $bad i32) (local $kind i32)'], $m_init: [], $m_init_b: [], $m_init_m: [],
  };
  let same = 0;
  for (const [n, a] of S5) {
    const b = F.get(n) ?? [], ca = code(a), cb = code(b);
    if (a.join('\n') === b.join('\n')) { same++; continue; }
    if (n in OUT) {   // every other line of S5's code stands, in S5's order
      const gone = lost(ca, cb).filter((l) => !OUT[n].includes(l));
      want('L2', gone.length === 0, `${n}: S5's line is not in the fork: ${gone[0]}`);
    } else if (MUT.includes(n)) want('L2', cb.join() === ca.join().replace(' f64 ', ' (mut f64) '), `${n}: ${cb}`);
    else want('L2', NOTES.includes(n) && ca.join('\n') === cb.join('\n'), `${n} is outside B5's five edits, and the fork changes it`);
  }
  read('L2', `the fork leaves ${same} of S5's ${S5.size} forms as they are and adds ${added.join(', ')}`);
});
// the lines of a that a longest common run of lines with b leaves out
function lost(a, b) {
  const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)), o = [];
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  for (let i = 0, j = 0; i < n;) { if (j < m && a[i] === b[j]) { i++; j++; } else if (j < m && T[i][j + 1] >= T[i + 1][j]) j++; else o.push(a[i++]); }
  return o;
}

// ---- L8: the regime -----------------------------------------------------------------------------------------------
test('L8', () => {
  const names = (m) => WebAssembly.Module.exports(m).map((e) => e.name), got = names(mod);
  // S3c's names with the prefix that build_s5l.sh gives them beside the clock's
  const s3c = [...file('src_s3c/95c_closed3.wat').toString().matchAll(/^\(func .*\(export "c_(\w+)"\)/gm)].map((m) => `c3_${m[1]}`);
  const own = [...names(new WebAssembly.Module(file('kernel_s5k.wasm'))), ...s3c, 'l_law', 'l_dimer', 'l_exp', 'l_now', 'l_off', 'l_refusals', 'l_why', 'l_digest'];
  want('L8', [...got].sort().join() === [...own].sort().join(), `the exports: more ${got.filter((x) => !own.includes(x))}, missing ${own.filter((x) => !got.includes(x))}`);
  want('L8', WebAssembly.Module.imports(mod).length === 0, 'the module imports');
  const X = S.fresh(mod).X, pages = X.memory.buffer.byteLength / 65536;
  let grew = true;
  try { X.memory.grow(1); } catch { grew = false; }
  want('L8', pages === 1344 && !grew, `the memory holds ${pages} pages${grew ? ' and grows' : ''}`);
  const v = spawnSync('wasm-tools', ['validate', '--features=-relaxed-simd,-bulk-memory,-threads,-reference-types', wasmPath], { encoding: 'utf8' });
  want('L8', v.status === 0, `wasm-tools validate: ${String(v.stderr || v.error).trim().slice(0, 200)}`);
  const text = spawnSync('wasm-tools', ['print', wasmPath], { encoding: 'utf8', maxBuffer: 1 << 28 }).stdout;
  const B1 = { NUC3: [L.NUC3, 384], SET3: [L.SET3, 64], CURVE4: [L.CURVE4, 16384], EXP4: [L.EXP4, 2112], LW5: [L.LW5, 256], LBANK5: [L.LBANK5, 672], LNODE5: [L.LNODE5, 9424] };
  const base = Object.fromEntries([...text.matchAll(/\(global \$(\w+) \(;\d+;\) i32 i32\.const (-?\d+)\)/g)].map((m) => [m[1], Number(m[2]) >>> 0]));
  const regions = Object.entries(B1).sort((a, b) => a[1][0] - b[1][0]);
  regions.forEach(([n, [a, size]], i) => {
    want('L8', base[n] === a, `the base ${n} is ${base[n]}, B1's ${a}`);
    want('L8', a + size <= (regions[i + 1]?.[1][0] ?? 1344 * 65536), `${n} runs into ${regions[i + 1]?.[0] ?? 'the end'}`);
    for (const [o, at] of Object.entries(base)) want('L8', o in B1 || !(at >= a && at < a + size), `the base ${o} stands inside ${n}`);
  });
  read('L8', `${got.length} exports; ${marks} marks`);
});

// ---- L2's older gate, and L9 --------------------------------------------------------------------------------------
if (older) {
  const out = await older, red = [...out.matchAll(/^(K\d+) [^:]*: FAIL/gm)].map((m) => m[1]), green = [...out.matchAll(/^(K\d+) [^:]*: PASS/gm)].length;
  want('L2', red.join() === 'K8' && green === 8, `gate5k.mjs on this module: red ${red}, ${green} green`);
  read('L2', `gate5k.mjs green but ${red}`);
} else read('L2', 'gate5k.mjs not run (--no-older)');
let cost = 'not read (--no-cost)';
if (COST) test('L9', () => {
  const lines = Array.from({ length: 5 }, () => spawnSync(process.execPath, [join(here, 'step_time5l.mjs'), wasmPath], { encoding: 'utf8' }).stdout);
  const mid = (k) => lines.map((l) => Number(new RegExp(` ${k}=([0-9.]+)`).exec(l)[1])).sort((a, b) => a - b)[2];
  want('L9', mid('ratio') <= 1.05, `law 0's step is ${mid('ratio')} of the bench module's`);
  want('L9', lines.every((l) => l.includes(' same=1')), 'the two modules part at law 0');
  read('L9', `law 0's step ${mid('ratio')} of the bench module's`);
  cost = `a step of 1,200 molecules at law 0 ${mid('law0_ms')} ms, ${mid('ratio')} of the bench module's; under law 1 ${mid('law1_over_law0')} of law 0's on the held column; the medians of five processes`;
});

for (const g of GATES) console.log(`${g} ${NAMES[g]}: ${g in fails ? `FAIL (${fails[g]})` : `PASS (${(reads[g] ?? []).join('; ')})`}`);
const green = GATES.filter((g) => !(g in fails)).length;
console.log(`S5l kernel gates: ${green}/${GATES.length} (${records} records${COST ? '' : '; L9 not read'}; ${((performance.now() - t0) / 1000).toFixed(0)} s)`);
console.log(`cost: ${cost}`);
process.exit(green === GATES.length ? 0 : 1);
