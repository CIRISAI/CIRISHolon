// gates.mjs -- WATER-WALK-1's gates G1 to G7 and their plants (WATER_WALK1_PREREG.md section 6), before any staked read.
// Every record is a TSV under conformance/water_observatory/water_walk1/gates/, every number at 17 significant digits.
// A gate FAILS (reads RED) if its check is not met or its plant is not convicted.
//
// usage (from anywhere; WW_TARGET names the cargo target directory holding ww_ref and ww_g2, WW_KERNEL the kernel):
//   node gates.mjs g1                     exact places of both builders, against section 3a and 3c; plant: a half-cell middle hop
//   node gates.mjs g2                     the independent derivation (ww_g2) against sections 3 and 5; plant: face share 3/16
//   node gates.mjs g3 <L> kernel|referee|gpu [part/parts]   16 beats from each staked start on L^3 (G3; G6 and G4 ride the kernel pass)
//   node gates.mjs g3cmp <L>              the three passes compared byte for byte (by sha256), and G6 from the kernel pass
//   node gates.mjs g3plants               plants (a), (b) on 64^3 and 128^3, (c) on 128^3
//   node gates.mjs g4                     occupations' sign over the staked runs and the column's 2^15 beats; depth; plant 2^0
//   node gates.mjs g5                     the D3Q19 control's shear rate; plant: edge share doubled
//   node gates.mjs g6plant                one site of a 64^3 start moved by one unit in the last place
//   node gates.mjs g7                     the counts of every gate record; plant: a line run for zero beats
//   node gates.mjs summary                every gate's verdict and every plant's conviction, gates.tsv
import { writeFileSync, readFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import * as W from './ww_lib.mjs';
import * as E from './ww_estimator.mjs';

const OUT = join(W.here, 'gates');
mkdirSync(OUT, { recursive: true });
const G2BIN = W.G2BIN;
const [cmd, ...rest] = process.argv.slice(2);
const write = (name, header, rows, meta = {}) => {
  const lines = [`# ${name}`, ...Object.entries(meta).map(([k, v]) => `# ${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`), W.tsvRow(header), ...rows.map(W.tsvRow)];
  writeFileSync(join(OUT, name), lines.join('\n') + '\n');
  console.log(`wrote gates/${name} (${rows.length} rows)`);
};
const meta0 = () => ({ machine: W.machine(), referee: W.binId(W.REF), kernel: W.binId(W.KERNEL) });

// ------------------------------------------------------------------------------------------- G1
// Exact rationals with BigInt: "n/d".
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Qn = (n, d = 1n) => { const g = gcd(n, d) || 1n; const s = d < 0n ? -1n : 1n; return [s * n / g, s * d / g]; };
const Qp = (t) => { const [n, d] = t.split('/'); return Qn(BigInt(n), BigInt(d)); };
const Qadd = (a, b) => Qn(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const Qmul = (a, b) => Qn(a[0] * b[0], a[1] * b[1]);
const Qs = (a) => `${a[0]}/${a[1]}`;
const Qeq = (a, b) => a[0] === b[0] && a[1] === b[1];

function parsePlaces(text) {
  const P = { frame: [[], [], []], ind: [], coh: [], d3q19: [], half: false };
  for (const line of text.trim().split('\n')) {
    const f = line.split('\t');
    if (f[0] === 'frame') P.frame[+f[1]].push({ p: [+f[2], +f[3], +f[4]], w: Qp(f[5]) });
    else if (f[0] === 'note') P.half = true;
    else if (P[f[0]]) P[f[0]].push({ p: [+f[1], +f[2], +f[3]], w: Qp(f[4]) });
  }
  return P;
}
const moment = (list, e) => list.reduce((m, { p, w }) => Qadd(m, Qmul(w, Qn(BigInt(p[0]) ** BigInt(e[0]) * BigInt(p[1]) ** BigInt(e[1]) * BigInt(p[2]) ** BigInt(e[2])))), Qn(0n));
const total = (list) => list.reduce((m, { w }) => Qadd(m, w), Qn(0n));

/** G1's checks on one builder's places (section 3a for the frames, 3c for IND, 4 for COH); rows [check, expected, got, ok]. */
function g1Checks(P) {
  const rows = [];
  const chk = (name, exp, got) => rows.push([name, exp, got, exp === got ? 'MET' : 'NOT MET']);
  for (let r = 0; r < 3; r++) {
    const fr = P.frame[r];
    chk(`frame${r}.places`, '14', String(fr.length));
    const a = r, b = (r + 1) % 3, c = (r + 2) % 3;
    // in half-cells: faces at +-2 on c; edges at +-2 on b and c; corners at +-2 on a, b, c
    let faces = 0, edges = 0, corners = 0, other = 0;
    for (const { p, w } of fr) {
      const nz = (i) => p[i] !== 0;
      const whole = p.every((v) => v % 2 === 0) && p.every((v) => Math.abs(v) <= 2);
      if (whole && !nz(a) && !nz(b) && Math.abs(p[c]) === 2 && Qeq(w, Qn(1n, 4n))) faces++;
      else if (whole && !nz(a) && Math.abs(p[b]) === 2 && Math.abs(p[c]) === 2 && Qeq(w, Qn(1n, 16n))) edges++;
      else if (whole && Math.abs(p[a]) === 2 && Math.abs(p[b]) === 2 && Math.abs(p[c]) === 2 && Qeq(w, Qn(1n, 32n))) corners++;
      else other++;
    }
    chk(`frame${r}.faces_1/4`, '2', String(faces)); chk(`frame${r}.edges_1/16`, '4', String(edges));
    chk(`frame${r}.corners_1/32`, '8', String(corners)); chk(`frame${r}.other`, '0', String(other));
  }
  const I = P.ind;
  chk('ind.places', '343', String(I.length));
  chk('ind.whole_cells', 'yes', P.half ? 'no' : 'yes');
  const home = I.find(({ p }) => p[0] === 0 && p[1] === 0 && p[2] === 0);
  chk('ind.home', '7/512', home ? Qs(home.w) : '0/1');
  chk('ind.sum', '1/1', Qs(total(I)));
  for (const [nm, e, v] of [['xx', [2, 0, 0], '7/4'], ['yy', [0, 2, 0], '7/4'], ['zz', [0, 0, 2], '7/4'], ['xy', [1, 1, 0], '0/1'], ['xz', [1, 0, 1], '0/1'], ['yz', [0, 1, 1], '0/1'],
    ['xxxx', [4, 0, 0], '7/1'], ['yyyy', [0, 4, 0], '7/1'], ['zzzz', [0, 0, 4], '7/1'], ['xxyy', [2, 2, 0], '51/16'], ['xxzz', [2, 0, 2], '51/16'], ['yyzz', [0, 2, 2], '51/16'],
    ['x4y2', [4, 2, 0], '27/2'], ['x4z2', [4, 0, 2], '213/16']]) chk(`ind.moment.${nm}`, v, Qs(moment(I, e)));
  for (const [nm, e] of [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]], ['xyz', [1, 1, 1]], ['xxx', [3, 0, 0]], ['xxy', [2, 1, 0]]]) chk(`ind.odd.${nm}`, '0/1', Qs(moment(I, e)));
  const C = P.coh;
  chk('coh.places', '336', String(C.length));
  const chome = C.find(({ p }) => p[0] === 0 && p[1] === 0 && p[2] === 0);
  chk('coh.home', '0/1', chome ? Qs(chome.w) : '0/1');
  chk('coh.sum', '1/1', Qs(total(C)));
  for (const [nm, e, v] of [['xx', [2, 0, 0], '327/256'], ['yy', [0, 2, 0], '67/32'], ['zz', [0, 0, 2], '5/4'], ['xy', [1, 1, 0], '0/1'], ['xz', [1, 0, 1], '0/1'], ['yz', [0, 1, 1], '0/1']])
    chk(`coh.S.${nm}`, v, Qs(moment(C, e)));
  return rows;
}
function g1() {
  const refPlaces = execFileSync(W.REF, ['places']).toString(), refPlant = execFileSync(W.REF, ['places', '--plant-g1']).toString();
  const g2Places = execFileSync(G2BIN, ['places']).toString(), g2Plant = execFileSync(G2BIN, ['places', '--plant-g1']).toString();
  const rows = [];
  const verdicts = {};
  for (const [who, text, plant] of [['referee', refPlaces, false], ['g2', g2Places, false], ['referee.plant', refPlant, true], ['g2.plant', g2Plant, true]]) {
    const cr = g1Checks(parsePlaces(text));
    const met = cr.every((r) => r[3] === 'MET');
    verdicts[who] = met;
    for (const r of cr) rows.push([who, ...r]);
    rows.push([who, 'ALL', 'MET', met ? 'MET' : 'NOT MET', met ? 'MET' : 'NOT MET']);
  }
  // the two builders, written by two authors, give the same exact rows
  const sorted = (t) => t.trim().split('\n').sort().join('\n');
  const same = sorted(refPlaces) === sorted(g2Places), samePlant = sorted(refPlant) === sorted(g2Plant);
  rows.push(['both', 'builders.identical', 'yes', same ? 'yes' : 'no', same ? 'MET' : 'NOT MET']);
  rows.push(['both.plant', 'builders.identical', 'yes', samePlant ? 'yes' : 'no', samePlant ? 'MET' : 'NOT MET']);
  const gate = verdicts.referee && verdicts.g2 && same ? 'GREEN' : 'RED';
  const convicted = !verdicts['referee.plant'] && !verdicts['g2.plant'];
  rows.push(['G1', 'verdict', 'GREEN', gate, gate === 'GREEN' ? 'MET' : 'NOT MET']);
  rows.push(['G1.plant', 'frame 0 middle hop of one half-cell', 'CONVICTED', convicted ? 'CONVICTED' : 'NOT CONVICTED', convicted ? 'MET' : 'NOT MET']);
  write('g1.tsv', ['builder', 'check', 'expected', 'got', 'verdict'], rows, { ...meta0(), g2_binary: W.binId(G2BIN), referee_places_sha256: W.sha256(refPlaces), g2_places_sha256: W.sha256(g2Places) });
}

// ------------------------------------------------------------------------------------------- G2
// The stake's derived values, as printed (sections 3e, 5, 6 and the prereview block), against the independent
// derivation's names. G2's rule: within 1e-9 absolute. Each row also says whether the value agrees to its printed digits
// (within half a unit of the last printed decimal, or 1e-9 where that is wider), for the values printed too short for 1e-9.
const G2_VALUES = [
  ['ind.V', '0.9116369346', 'line V cell'],
  ['ind.R', '0.5973025195', 'line C cell (ANISO)'],
  ['coh.R', '0.4591208467', 'line CH cell (ANISO)'],
  ['d3q19.R', '0.9991953023', 'lines C and CH ISO; P-C, P-CH'],
  ['carry.x.n1.mean', '4.6623200740', 'P-V; line V rival CARRY'],
  ['carry.C2', '5.1142290282', 'line C2 cell (MATTERS)'],
  ['ind.D', '1.3241152366', 'line D cell'],
  ['coh.D', '1.1307080444', 'line D rival COHERENT; P-D'],
  ['d3q19.D', '0.5774276588', 'line D rival STANDARD'],
  ['d3q19.x.n1.shear_lo', '0.1666666380', 'G5; line V rival STANDARD'],
  ['d3q19.x.n1.shear_hi', '0.1666666380', 'G5'],
  ['ind.k64.ratio', '1.0000507801424139', 'P-D2C1'],
  ['ind.k128.ratio', '1.0000030789040995', 'P-D2C2'],
  ['coh.k64.ratio', '1.2942251545437335', 'P-D2I1'],
  ['coh.k128.ratio', '1.2942183591245042', 'P-D2I2'],
  ['ind.law.k64', '1.0000507085', 'line D2 cell, IND at 2 pi/64'],
  ['ind.law.k128', '1.0000030787', 'line D2 cell, IND at 2 pi/128'],
  ['coh.law.k64', '1.2942251588', 'line D2 cell, COH at 2 pi/64'],
  ['coh.law.k128', '1.2942183591', 'line D2 cell, COH at 2 pi/128'],
  ['ind.law.A', '0.525062878', 'line D2 law, IND k^4'],
  ['ind.law.B', '2.15772569', 'line D2 law, IND k^6'],
  ['coh.law.A', '0.0770070225', 'line D2 law, COH k^4'],
  ['coh.law.B', '0.105616585', 'line D2 law, COH k^6'],
  ['coh.law.limit', '1.2942179106', 'line D2 law, COH limit sqrt(67/40)'],
  ['ind.law.miss96', '2.37e-9', '3e: the law\'s miss at box size 96, IND (the truncation bound\'s base)'],
  ['coh.law.miss96', '1.51e-10', '3e: the same, COH (magnitude)'],
  ['column.ind.slope', '0.5714286349', 'line E cell'],
  ['column.coh.slope', '0.8000002165', 'P-E2; line E rival COHERENT'],
  ['column.ind2g.slope', '1.1428572753', 'P-E1'],
  ['column.ind.decay', '0.998645563', 'line E: the column\'s slowest mode a beat'],
  ['framestep.growth', '1.026634', 'G2: the frame-step growth at k = (2 pi 13/64, 0, 0)'],
];
const G2_BOUNDS = [['ind.cond_max', '1.17'], ['coh.cond_max', '1.17'], ['d3q19.cond_max', '1.17'], ['carry.cond_max', '1.31']];
const halfUnit = (t) => { const m = t.match(/^-?\d*\.?(\d*)(?:e(-?\d+))?$/); const dec = m[1].length; const ex = m[2] ? +m[2] : 0; return 0.5 * 10 ** (ex - dec); };
function g2Compare(text) {
  const v = Object.fromEntries(text.trim().split('\n').map((l) => l.split('\t')).map(([k, x]) => [k, Number(x)]));
  const rows = [];
  let letter = true, printed = true;
  for (const [name, t, where] of G2_VALUES) {
    let got = v[name];
    if (name.endsWith('miss96')) got = Math.abs(got);
    const d = Math.abs(got - Number(t));
    const ok9 = d <= 1e-9, okP = d <= Math.max(1e-9, halfUnit(t));
    letter &&= ok9; printed &&= okP;
    rows.push([name, t, got, d, ok9 ? 'MET' : 'NOT MET', okP ? 'MET' : 'NOT MET', where]);
  }
  for (const [name, t] of G2_BOUNDS) {
    const got = v[name];
    const okB = got <= Number(t), okP = Math.abs(got - Number(t)) <= halfUnit(t) || okB;
    letter &&= okB; printed &&= okP;
    rows.push([name, `at most ${t}`, got, got - Number(t), okB ? 'MET' : 'NOT MET', okP ? 'MET' : 'NOT MET', 'section 3, "How the numbers were derived": the condition numbers']);
  }
  return { rows, letter, printed, v };
}
function g2() {
  const t0 = performance.now();
  const text = execFileSync('nice', ['-n', '19', G2BIN, 'values'], { maxBuffer: 1 << 24 }).toString();
  const plantText = execFileSync('nice', ['-n', '19', G2BIN, 'values', '--plant-g2'], { maxBuffer: 1 << 24 }).toString();
  const ms = performance.now() - t0;
  writeFileSync(join(OUT, 'g2_values.tsv'), text);
  writeFileSync(join(OUT, 'g2_values_plant.tsv'), plantText);
  const a = g2Compare(text), p = g2Compare(plantText);
  const gate = a.letter ? 'GREEN' : 'RED';
  const convicted = !p.letter;
  const rows = a.rows.map((r) => ['record', ...r]);
  for (const r of p.rows) if (r[4] !== 'MET') rows.push(['plant', ...r]);
  rows.push(['G2', 'verdict (within 1e-9 absolute, bounds as bounds)', gate, '', gate === 'GREEN' ? 'MET' : 'NOT MET', a.printed ? 'MET' : 'NOT MET', 'the second verdict: every value to its printed digits']);
  rows.push(['G2.plant', 'face share 3/16, corner raised', convicted ? 'CONVICTED' : 'NOT CONVICTED', '', convicted ? 'MET' : 'NOT MET', '', `${p.rows.filter((r) => r[4] !== 'MET').length} values moved off the stake`]);
  write('g2.tsv', ['kind', 'name', 'stake', 'independent', 'abs_diff', 'within_1e-9', 'to_printed_digits', 'where'], rows,
    { ...meta0(), g2_binary: W.binId(G2BIN), g2_values_sha256: W.sha256(text), g2_plant_sha256: W.sha256(plantText), seconds: (ms / 1000).toFixed(1) });
}

// ------------------------------------------------------------------------------------------- G3 passes (G6, G4, G7 ride the kernel pass)
async function g3Pass(L, impl, partSpec = '1/1') {
  const [part, parts] = partSpec.split('/').map(Number);
  const T = W.loadTables();
  const starts = W.stakedStarts(L).filter((_, i) => i % parts === part - 1);
  const rows = [];
  const K = impl === 'kernel' ? new W.Kernel() : null;
  const G = impl === 'gpu' ? await import('../../../engine/kernel/wgsl/ww_gpu.mjs') : null;
  for (const s of starts) {
    const arm = T[s.arm];
    const start = W.startOf(T, s, s.fbox);
    const startSha = W.sha256(W.bytesOf(start));
    const N = s.fbox[0] * s.fbox[1] * s.fbox[2];
    const t0 = performance.now();
    if (impl === 'kernel') {
      const pagesBefore = K.pages();
      const code = K.setup(arm, s.fbox, { walls: s.walls, force: s.force });
      if (code) throw new Error(`${s.id}: refused ${code}`);
      K.load(start); K.run(W.BEATS_GATE);
      const fin = K.stateBytes(); const st = K.stats();
      const ms = performance.now() - t0;
      // G6: the reduced box's 16 beats, tiled onto the full box
      let g6 = 'same box', g6sha = '';
      if (s.rbox.join() !== s.fbox.join()) {
        K.setup(arm, s.rbox, { walls: s.walls, force: s.force });
        K.load(W.startOf(T, s, s.rbox)); K.run(W.BEATS_GATE);
        const rst = K.stats();
        const tiled = W.bytesOf(W.tile(K.state(), arm.nv, s.rbox, s.fbox));
        g6sha = W.sha256(tiled);
        g6 = W.equalBytes(tiled, fin) ? 'EQUAL' : 'DIFFERENT';
        rows.push([s.id + '.reduced', s.rbox.join('x'), '', g6sha, rst.sitebeats, rst.gmin, '', '', '', '', '']);
      }
      rows.push([s.id, s.fbox.join('x'), startSha, W.sha256(fin), st.sitebeats, st.gmin, g6, g6sha, ms, pagesBefore, K.pages()]);
    } else if (impl === 'referee') {
      const r = await W.refRun(arm, s.fbox, start, W.BEATS_GATE, { walls: s.walls, force: s.force, threads: 2 });
      rows.push([s.id, s.fbox.join('x'), startSha, W.sha256(r.bytes), N * W.BEATS_GATE, r.gmin, '', '', performance.now() - t0, '', '']);
    } else {
      const flags = (s.walls ? 1 : 0) | (s.force ? 2 : 0) | (arm.carry ? 8 : 0);
      const g = await G.run({ table: W.gpuTable(arm, s.force), box: s.fbox, nv: arm.nv, np: arm.places.length, flags, start, beats: W.BEATS_GATE });
      rows.push([s.id, s.fbox.join('x'), startSha, W.sha256(g.bytes), N * W.BEATS_GATE, '', '', '', g.ms, '', '']);
    }
    console.log(impl, L, s.id, (performance.now() - t0).toFixed(0), 'ms');
  }
  const extra = impl === 'gpu' ? { shader_sha256: G.shader().sha256, source_gate: G.sourceGate(G.shader()), device: (await (await import('../../../engine/kernel/wgsl/host.mjs')).device()).info } : {};
  write(`g3_L${L}_${impl}${parts > 1 ? `_${part}of${parts}` : ''}.tsv`, ['start', 'box', 'start_sha256', 'state16_sha256', 'sitebeats', 'gmin', 'g6_reduced_vs_full', 'g6_tiled_sha256', 'ms', 'pages_before', 'pages_after'], rows,
    { ...meta0(), tables_sha256: T.sha256, beats: W.BEATS_GATE, ...extra });
}
const readRecord = (name) => {
  const lines = readFileSync(join(OUT, name), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const head = lines[0].split('\t');
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [head[i], v])));
};
const passRows = (L, impl) => readdirSync(OUT).filter((f) => f.startsWith(`g3_L${L}_${impl}`) && f.endsWith('.tsv')).flatMap(readRecord);
function g3cmp(L) {
  const k = Object.fromEntries(passRows(L, 'kernel').map((r) => [r.start, r]));
  const r = Object.fromEntries(passRows(L, 'referee').map((x) => [x.start, x]));
  const g = Object.fromEntries(passRows(L, 'gpu').map((x) => [x.start, x]));
  const rows = [], g6rows = [];
  let all = true, g6all = true, n = 0;
  for (const s of W.stakedStarts(L)) {
    const a = k[s.id], b = r[s.id], c = g[s.id];
    const ok = !!(a && b && c) && a.start_sha256 === b.start_sha256 && b.start_sha256 === c.start_sha256 && a.state16_sha256 === b.state16_sha256 && b.state16_sha256 === c.state16_sha256;
    all &&= ok; n++;
    rows.push([s.id, a?.state16_sha256 ?? 'missing', b?.state16_sha256 ?? 'missing', c?.state16_sha256 ?? 'missing', a?.sitebeats ?? 0, ok ? 'EQUAL' : 'DIFFERENT']);
    const g6ok = a && (a.g6_reduced_vs_full === 'EQUAL' || a.g6_reduced_vs_full === 'same box');
    g6all &&= !!g6ok;
    g6rows.push([s.id, s.rbox.join('x'), s.fbox.join('x'), a?.g6_tiled_sha256 ?? '', a?.state16_sha256 ?? '', a?.g6_reduced_vs_full ?? 'missing']);
  }
  rows.push(['G3', `${n} starts on ${L}^3`, '', '', '', all ? 'GREEN' : 'RED']);
  g6rows.push(['G6', `${n} starts on ${L}^3`, '', '', '', g6all ? 'GREEN' : 'RED']);
  write(`g3_L${L}.tsv`, ['start', 'kernel_sha256', 'referee_sha256', 'gpu_sha256', 'sitebeats', 'verdict'], rows, meta0());
  write(`g6_L${L}.tsv`, ['start', 'reduced_box', 'full_box', 'reduced_tiled_sha256', 'full_sha256', 'verdict'], g6rows, meta0());
}

// ------------------------------------------------------------------------------------------- G3's plants
async function g3plants() {
  const T = W.loadTables();
  const G = await import('../../../engine/kernel/wgsl/ww_gpu.mjs');
  const K = new W.Kernel();
  const rows = [];
  const pick = (L, id) => W.stakedStarts(L).find((s) => s.id === id);
  for (const L of [64, 128]) {
    const s = pick(L, `IND.xyz.n1.rho.L${L}`);
    const arm = T[s.arm];
    const start = W.startOf(T, s, s.fbox);
    K.setup(arm, s.fbox, {}); K.load(start); K.run(W.BEATS_GATE);
    const kern = W.sha256(K.stateBytes());
    const N = L ** 3;
    const site = Math.floor(N / 2) + 17;
    const pa = await W.refRun(arm, s.fbox, start, W.BEATS_GATE, { threads: 4, plantFma: true });
    const pb = await W.refRun(arm, s.fbox, start, W.BEATS_GATE, { threads: 4, plantRev: site });
    rows.push([`(a) fused multiply-add in the momentum's sum over places, referee`, s.id, kern, W.sha256(pa.bytes), kern !== W.sha256(pa.bytes) ? 'CONVICTED' : 'NOT CONVICTED']);
    rows.push([`(b) site ${site}'s places summed in reverse order, referee`, s.id, kern, W.sha256(pb.bytes), kern !== W.sha256(pb.bytes) ? 'CONVICTED' : 'NOT CONVICTED']);
    if (L === 128) {
      const sx = pick(128, 'IND.x.n1.rho.L128');
      const st2 = W.startOf(T, sx, sx.fbox);
      K.setup(arm, sx.fbox, {}); K.load(st2); K.run(W.BEATS_GATE);
      const k2 = W.sha256(K.stateBytes());
      const gc = await G.run({ table: W.gpuTable(arm, 0), box: sx.fbox, nv: arm.nv, np: arm.places.length, flags: 0, start: st2, beats: W.BEATS_GATE, plant: 'c' });
      rows.push(['(c) the WGSL layout\'s x index taken modulo 64', sx.id, k2, W.sha256(gc.bytes), k2 !== W.sha256(gc.bytes) ? 'CONVICTED' : 'NOT CONVICTED']);
    }
    console.log('g3 plants done on', L);
  }
  const all = rows.every((r) => r[4] === 'CONVICTED');
  rows.push(['G3 plants', '', '', '', all ? 'ALL CONVICTED' : 'NOT ALL CONVICTED']);
  write('g3_plants.tsv', ['plant', 'start', 'kernel_sha256', 'planted_sha256', 'verdict'], rows, { ...meta0(), shader_plant_c: G.PLANT_C });
}

// ------------------------------------------------------------------------------------------- G4
function g4() {
  const T = W.loadTables();
  const K = new W.Kernel();
  const rows = [];
  let ok = true;
  // (i) every staked run: the kernel passes' least f_c / W_c over the 16 beats of every staked start (each read run is
  // a start's first beat on its reduced box, which the full box holds site for site)
  const a = 2 ** W.AMP_EXP;
  for (const L of [64, 128]) {
    const byArm = {};
    for (const r of passRows(L, 'kernel')) {
      if (!r.gmin) continue;
      const arm = r.start.split('.')[0];
      byArm[arm] = Math.min(byArm[arm] ?? Infinity, Number(r.gmin));
    }
    for (const [arm, m] of Object.entries(byArm)) {
      const met = m >= 0;
      ok &&= met;
      rows.push([`staked runs L=${L}`, arm, m, '>= 0', met ? 'MET' : 'NOT MET']);
    }
    if (byArm.IND !== undefined) rows.push([`staked runs L=${L}`, 'IND', byArm.IND, `>= 1 - 12a/7 = ${W.f17(1 - 12 * a / 7)}`, byArm.IND >= 1 - 12 * a / 7 ? 'MET' : 'NOT MET']);
  }
  // (ii) line E's column, its staked run of 2^15 beats (IND), at rest with the walls and the force
  for (const name of ['IND']) {
    K.setup(T[name], [1, 1, 64], { walls: true, force: W.G_FORCE });
    K.load(W.makeStart({ nv: 4, box: [1, 1, 64], L: 64, wave: false }));
    K.run(2 ** 15);
    const st = K.stats();
    const met = st.gmin >= 0; ok &&= met;
    rows.push(['column 2^15 beats', name, st.gmin, '>= 0', met ? 'MET' : 'NOT MET']);
  }
  // (iii) the longest rounding chain of a site's beat, from the referee's operation list
  for (const [name, extra] of [['IND', []], ['COH', []], ['CARRY', []], ['D3Q19', []], ['IND', ['--walls', '--force-exp', '-13']]]) {
    const out = execFileSync(W.REF, ['depth', '--arm', name, '--box', extra.length ? '1,1,64' : '64,64,64', ...extra]).toString().trim().split('\t');
    const d = Number(out[2]);
    const met = d <= 512; ok &&= met;
    rows.push(['rounding chain depth', name + (extra.length ? ' column' : ''), d, '<= 512', met ? 'MET' : 'NOT MET']);
  }
  // the plant: a start of amplitude 2^0 in j_x on IND (x, n = 1, 64 x 1 x 1)
  K.setup(T.IND, [64, 1, 1], {});
  K.load(W.makeStart({ nv: 4, box: [64, 1, 1], L: 64, dir: 'x', n: 1, comp: 'jx', ampExp: 0 }));
  K.run(1);
  const pm = K.stats().gmin;
  const convicted = pm < 0;
  rows.push(['plant: amplitude 2^0 in j_x on IND', 'IND', pm, '< 0 (1 - 12/7 = -5/7)', convicted ? 'CONVICTED' : 'NOT CONVICTED']);
  rows.push(['G4', '', '', '', ok ? 'GREEN' : 'RED']);
  write('g4.tsv', ['check', 'arm', 'value', 'bar', 'verdict'], rows, meta0());
}

// ------------------------------------------------------------------------------------------- G5
/** The control's transfer at x, n = 1 on 64 x 1 x 1 (four starts, one beat each, the kernel), its shear rates. */
function controlShear(K, arm) {
  const box = [64, 1, 1], comps = ['rho', 'jx', 'jy', 'jz'];
  const cols = comps.map((comp) => {
    K.setup(arm, box, {}); K.load(W.makeStart({ nv: 4, box, L: 64, dir: 'x', n: 1, comp })); K.run(1);
    return K.state();
  });
  const k = E.kmag(64, 'x', 1);
  const H = E.transfer(cols, [0, 1, 2, 3], [0, 1, 2, 3], 4, box, 64, 'x', 1, 2 ** W.AMP_EXP);
  return E.flowModes(H, k);
}
function g5() {
  const T = W.loadTables();
  const K = new W.Kernel();
  const k = 2 * Math.PI / 64;
  const closed = -Math.log((2 + Math.cos(k)) / 3) / (k * k);
  const tol = 2 ** -22;
  const m = controlShear(K, T.D3Q19);
  const p = controlShear(K, T.D3Q19_P5);
  const rows = [];
  const met = m.shear.every((r) => Math.abs(r - closed) <= tol);
  m.shear.forEach((r, i) => rows.push(['D3Q19', `shear ${i}`, r, closed, Math.abs(r - closed), Math.abs(r - closed) <= tol ? 'MET' : 'NOT MET']));
  const conv = !p.shear.every((r) => Math.abs(r - closed) <= tol);
  p.shear.forEach((r, i) => rows.push(['plant: edge share doubled, home lowered', `shear ${i}`, r, closed, Math.abs(r - closed), conv ? 'CONVICTED' : 'NOT CONVICTED']));
  rows.push(['G5', 'sitebeats', 4 * 64, '', '', met ? 'GREEN' : 'RED']);
  write('g5.tsv', ['arm', 'quantity', 'value', 'closed_form', 'abs_diff', 'verdict'], rows, { ...meta0(), tolerance: '2^-22', closed_form: '-ln((2 + cos k)/3)/k^2, k = 2 pi/64' });
}

// ------------------------------------------------------------------------------------------- G6's plant
function g6plant() {
  const T = W.loadTables();
  const K = new W.Kernel();
  const s = W.stakedStarts(64).find((x) => x.id === 'IND.x.n1.rho.L64');
  const site = 64 * 64 * 32 + 64 * 17 + 5;
  K.setup(T.IND, s.fbox, {}); K.load(W.startOf(T, s, s.fbox, { ulpSite: site })); K.run(W.BEATS_GATE);
  const planted = W.sha256(K.stateBytes());
  K.setup(T.IND, s.rbox, {}); K.load(W.startOf(T, s, s.rbox)); K.run(W.BEATS_GATE);
  const tiled = W.sha256(W.bytesOf(W.tile(K.state(), 4, s.rbox, s.fbox)));
  const conv = planted !== tiled;
  write('g6_plant.tsv', ['plant', 'start', 'site', 'full_sha256', 'reduced_tiled_sha256', 'verdict'],
    [['one site of the 64^3 start one unit in the last place up', s.id, site, planted, tiled, conv ? 'CONVICTED' : 'NOT CONVICTED']], meta0());
}

// ------------------------------------------------------------------------------------------- G7
function g7() {
  const rows = [];
  let ok = true;
  for (const f of readdirSync(OUT).filter((x) => /^g3_L\d+_(kernel|referee|gpu)/.test(x))) {
    const rs = readRecord(f);
    const zero = rs.filter((r) => r.sitebeats !== '' && Number(r.sitebeats) === 0).length;
    const total = rs.reduce((t, r) => t + (Number(r.sitebeats) || 0), 0);
    ok &&= zero === 0 && rs.length > 0;
    rows.push([f, rs.length, total, zero, zero === 0 && rs.length ? 'MET' : 'NOT MET']);
  }
  // the plant: a line run for zero beats is counted and refused
  const T = W.loadTables();
  const K = new W.Kernel();
  K.setup(T.IND, [64, 1, 1], {}); K.load(W.makeStart({ nv: 4, box: [64, 1, 1], L: 64, dir: 'x', n: 1, comp: 'rho' })); K.run(0);
  const c = K.stats().sitebeats;
  rows.push(['plant: a line run for zero beats', 1, c, c === 0 ? 1 : 0, c === 0 ? 'CONVICTED' : 'NOT CONVICTED']);
  rows.push(['G7', '', '', '', ok ? 'GREEN' : 'RED']);
  write('g7.tsv', ['record', 'runs', 'sitebeats', 'runs_with_zero', 'verdict'], rows, meta0());
}

// ------------------------------------------------------------------------------------------- summary
function summary() {
  const last = (f) => { const rs = readRecord(f); return rs[rs.length - 1]; };
  const rows = [];
  const add = (gate, file, verdictKey, plantText) => rows.push([gate, file, verdictKey, plantText]);
  if (existsSync(join(OUT, 'g1.tsv'))) { const rs = readRecord('g1.tsv'); add('G1', 'g1.tsv', rs.find((r) => r.builder === 'G1').got, rs.find((r) => r.builder === 'G1.plant').got); }
  if (existsSync(join(OUT, 'g2.tsv'))) { const rs = readRecord('g2.tsv'); add('G2', 'g2.tsv', rs.find((r) => r.kind === 'G2').independent, rs.find((r) => r.kind === 'G2.plant').independent); }
  for (const L of [64, 128]) if (existsSync(join(OUT, `g3_L${L}.tsv`))) add(`G3 L=${L}`, `g3_L${L}.tsv`, last(`g3_L${L}.tsv`).verdict, existsSync(join(OUT, 'g3_plants.tsv')) ? last('g3_plants.tsv').verdict : 'not run');
  if (existsSync(join(OUT, 'g4.tsv'))) { const rs = readRecord('g4.tsv'); add('G4', 'g4.tsv', rs[rs.length - 1].verdict, rs.find((r) => r.check.startsWith('plant')).verdict); }
  if (existsSync(join(OUT, 'g5.tsv'))) { const rs = readRecord('g5.tsv'); add('G5', 'g5.tsv', rs[rs.length - 1].verdict, rs.find((r) => r.arm.startsWith('plant')).verdict); }
  for (const L of [64, 128]) if (existsSync(join(OUT, `g6_L${L}.tsv`))) add(`G6 L=${L}`, `g6_L${L}.tsv`, last(`g6_L${L}.tsv`).verdict, existsSync(join(OUT, 'g6_plant.tsv')) ? last('g6_plant.tsv').verdict : 'not run');
  if (existsSync(join(OUT, 'g7.tsv'))) { const rs = readRecord('g7.tsv'); add('G7', 'g7.tsv', rs[rs.length - 1].verdict, rs.find((r) => r.record.startsWith('plant')).verdict); }
  write('gates.tsv', ['gate', 'record', 'verdict', 'plant'], rows, meta0());
  for (const r of rows) console.log(r.join('\t'));
}

const run = { g1, g2, g3: () => g3Pass(Number(rest[0]), rest[1], rest[2]), g3cmp: () => g3cmp(Number(rest[0])), g3plants, g4, g5, g6plant, g7, summary }[cmd];
if (!run) { console.error('usage: node gates.mjs g1|g2|g3 L impl [part/parts]|g3cmp L|g3plants|g4|g5|g6plant|g7|summary'); process.exit(2); }
await run();
process.exit(0);
