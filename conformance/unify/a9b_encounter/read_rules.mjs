// A9b-1 ENCOUNTER-1: the reads (conformance/unify/A9B_ENCOUNTER1_STAKE.md, frozen at 0b819434, block lines
// `precedence`, `zero`, rule.*.quantity, rule.*.answers; sections 5 and 6). Reads the certificates of run 1 and run 2,
// the exact lone sizes and the exact PAIR-JOINT witnesses; computes nothing new about the walk.
// Usage (from conformance/unify/a9b_encounter/): node read_rules.mjs GATES_GREEN
//   The argument says every gate G1-G8 is green with every plant convicted (GATES.md); without it NOT-READ fires.
import fs from 'node:fs';
import crypto from 'node:crypto';

const U = 2 ** -53;
const EPS_L = 20000 * U, EPS_P = 90000 * U;
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const out = [];
const say = (s) => { out.push(s); };

function loadCert(f) {
  const m = new Map();
  for (const line of fs.readFileSync(f, 'utf8').trim().split('\n').slice(1)) {
    const parts = line.split(',');
    const r2 = parts.pop(), r1 = parts.pop(), d = parts.pop();
    m.set(parts.join(','), { d: Number(d), ds: d, r1: Number(r1), r2: Number(r2) });
  }
  return m;
}
const c1 = loadCert('run1/cert.csv');
const c2 = loadCert('run2/cert.csv');

function cls(q, eps) {
  if (q.r1 !== 0 || q.r2 !== 0) return 'NONZERO';
  if (q.d < eps) return 'Z2';
  return 'UNDECIDED'; // both residues 0, double at or above eps: INSTRUMENT-COULD-NOT-ANSWER for the rule reading it
}
function maxClass(members) { // block line `zero`
  if (members.some((m) => m.c === 'NONZERO')) return 'NONZERO';
  if (members.every((m) => m.c === 'Z2')) return 'Z2';
  return 'UNDECIDED';
}
function get(cert, name) { const q = cert.get(name); if (!q) throw new Error('missing row ' + name); return q; }
function members(cert, names, eps) { return names.map((n) => ({ n, ...get(cert, n), c: cls(get(cert, n), eps) })); }
function argmax(ms) { return ms.reduce((a, b) => (b.d > a.d ? b : a)); }

const gatesGreen = process.argv[2] === 'GATES_GREEN';
say('A9b-1 ENCOUNTER-1 read_rules.mjs sha256 ' + sha('read_rules.mjs'));
say('run1/cert.csv sha256 ' + sha('run1/cert.csv') + '; run2/cert.csv sha256 ' + sha('run2/cert.csv'));
say('run1/exact_lone.csv sha256 ' + sha('run1/exact_lone.csv') + '; exact_witness.csv sha256 ' + sha('exact_witness.csv'));
say('eps_L = ' + EPS_L.toExponential(5) + ', eps_P = ' + EPS_P.toExponential(5) + ' (stake section 6)');
say('gates G1-G8 green with every plant convicted (GATES.md, argument): ' + (gatesGreen ? 'yes' : 'NO'));

// Run 1 and run 2 must give one class to every certificate quantity (residues are exact).
let same = 0, total = 0;
for (const [k, q] of c1) { total++; const q2 = c2.get(k); if (q2 && q2.r1 === q.r1 && q2.r2 === q.r2) same++; }
say(`run 1 vs run 2: residues identical on ${same} of ${total} certificate rows`);
if (same !== total) throw new Error('run 1 and run 2 residues differ');

// ---- the 54 lone starts, the 17 inputs
const ks = [];
for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) ks.push(`${a}${b}${c}`);
const loneNZ = ks.filter((k) => k !== '000').flatMap((k) => [`${k},0`, `${k},1`]);
const lone0 = ['000,0', '000,1'];
const inputs = [...Array(17).keys()];

// exact lone sizes
const exactLone = new Map();
for (const line of fs.readFileSync('run1/exact_lone.csv', 'utf8').trim().split('\n').slice(1)) {
  const p = line.split(',');
  exactLone.set(p.slice(0, 4).join(','), { exact: p[4], field: p.slice(6).join(',') });
}
const csv = ['rule,quantity,class,size,where,count'];

function controlLine(name, ms, eps) {
  const bad = ms.filter((m) => !(m.c === 'Z2'));
  const mx = argmax(ms);
  say(`  ${name}: ${ms.length} values; Z2 ${ms.length - bad.length}; failing ${bad.length}${bad.length ? ' (' + bad.slice(0, 5).map((m) => m.n + ' ' + m.c).join('; ') + ')' : ''}; largest double ${mx.d.toExponential(3)} at ${mx.n} (eps ${eps.toExponential(3)})`);
  csv.push(`control,${name},${bad.length ? 'BROKEN' : 'HOLDS'},${mx.ds},${mx.n},${ms.length}`);
  return bad.length === 0;
}

// ---- controls (section 5)
say('CONTROLS (stake section 5), from run 1 (run 2 residues identical)');
const cInert = controlLine('C-INERT (IKF, IKM on 54 starts)', members(c1, [...lone0, ...loneNZ].flatMap((s) => [`lone,${s},IKF`, `lone,${s},IKM`]), EPS_L), EPS_L);
const cFree = controlLine('C-FREE (FREE J1, J2 on 17)', members(c1, inputs.flatMap((i) => [`pair,${i},FREE,J1`, `pair,${i},FREE,J2`]), EPS_P), EPS_P);
const cPE = controlLine('C-PRODUCT-ENCOUNTER (PE J1 on 17)', members(c1, inputs.map((i) => `pair,${i},PE,J1`), EPS_P), EPS_P);
const cCommute = controlLine('C-COMMUTE (BLIND J2 on 17)', members(c1, inputs.map((i) => `pair,${i},BLIND,J2`), EPS_P), EPS_P);
const cWhen = controlLine('C-WHEN (CROSS, FRAME, END, SEQ, PE at kappa = 0 on 17)', members(c1, inputs.flatMap((i) => ['CROSS', 'FRAME', 'END', 'SEQ', 'PE'].map((x) => `cwhen,${i},${x}`)), EPS_P), EPS_P);
{ // printed beside, read by no answer
  const bj1 = members(c1, inputs.map((i) => `pair,${i},BLIND,J1`), EPS_P);
  say(`  printed beside (no answer reads it): C-COMMUTE's J1 NONZERO at ${bj1.filter((m) => m.c === 'NONZERO').length} of 17 inputs (largest ${argmax(bj1).ds} at ${argmax(bj1).n})`);
  const dpe = members(c1, inputs.map((i) => `when,${i},PE`), EPS_P);
  say(`  printed beside (no answer reads it): D_PE NONZERO at ${dpe.filter((m) => m.c === 'NONZERO').length} of 17 inputs, range ${Math.min(...dpe.map((m) => m.d)).toExponential(6)} to ${Math.max(...dpe.map((m) => m.d)).toExponential(6)}`);
}

function precedence(rule, broken, undecided, substantive) {
  if (!gatesGreen) return 'NOT-READ';
  if (broken) return 'CONTROL-BROKEN';
  if (undecided) return 'INSTRUMENT-COULD-NOT-ANSWER';
  return substantive;
}
const answers = {};

// ---- LONE-BEAT
say('LONE-BEAT (block rule.LONE-BEAT): F over KF, K over KM, the 52 starts with k != 0');
{
  const F = members(c1, loneNZ.map((s) => `lone,${s},KF`), EPS_L);
  const K = members(c1, loneNZ.map((s) => `lone,${s},KM`), EPS_L);
  const cF = maxClass(F), cK = maxClass(K);
  const fm = argmax(F), km = argmax(K);
  const fmin = F.reduce((a, b) => (b.d < a.d ? b : a)), kmin = K.reduce((a, b) => (b.d < a.d ? b : a));
  say(`  F: class ${cF}; members NONZERO ${F.filter((m) => m.c === 'NONZERO').length}, Z2 ${F.filter((m) => m.c === 'Z2').length}, undecided ${F.filter((m) => m.c === 'UNDECIDED').length} of 52`);
  say(`     F = max at ${fm.n}: exact ${exactLone.get(fm.n).exact} (double ${fm.ds}); smallest member ${fmin.n} exact ${exactLone.get(fmin.n).exact}`);
  say(`     witness exact in Q(zeta_120) (32 coefficients / denominator): ${exactLone.get(fm.n).field}`);
  say(`  K: class ${cK}; members NONZERO ${K.filter((m) => m.c === 'NONZERO').length}, Z2 ${K.filter((m) => m.c === 'Z2').length}, undecided ${K.filter((m) => m.c === 'UNDECIDED').length} of 52`);
  say(`     K = max at ${km.n}: exact ${exactLone.get(km.n).exact} (double ${km.ds}); smallest member ${kmin.n} exact ${exactLone.get(kmin.n).exact}`);
  say(`     witness exact in Q(zeta_120) (32 coefficients / denominator): ${exactLone.get(km.n).field}`);
  for (const s of lone0) for (const q of ['KF', 'KM']) {
    const n = `lone,${s},${q}`; const m = get(c1, n);
    say(`  printed apart (k = 0, read by no answer): ${n} exact ${exactLone.get(n).exact} (double ${m.ds}), class ${cls(m, EPS_L)}`);
  }
  let sub;
  if (cF === 'NONZERO' && cK === 'NONZERO') sub = 'KEPT-NEEDED-BOTH';
  else if (cF === 'NONZERO' && cK === 'Z2') sub = 'KEPT-NEEDED-FRESH-ONLY';
  else if (cF === 'Z2' && cK === 'NONZERO') sub = 'KEPT-NEEDED-FRAME-ONLY';
  else if (cF === 'Z2' && cK === 'Z2') sub = 'KEPT-NOT-NEEDED';
  // Lean: box_kept_ne_fresh, box_kept_ne_frame not decided (DECIDED.md): the certificate's answer stands.
  answers['LONE-BEAT'] = precedence('LONE-BEAT', !cInert, cF === 'UNDECIDED' || cK === 'UNDECIDED', sub);
  say(`  Lean: box_kept_ne_fresh, box_kept_ne_frame not decided (DECIDED.md); the certificate's answer stands`);
  say(`  ANSWER LONE-BEAT: ${answers['LONE-BEAT']}`);
  csv.push(`LONE-BEAT,F,${cF},${exactLone.get(fm.n).exact},${fm.n},52`);
  csv.push(`LONE-BEAT,K,${cK},${exactLone.get(km.n).exact},${km.n},52`);
}

// ---- PAIR-JOINT
say('PAIR-JOINT (block rule.PAIR-JOINT): J1, J2 under RULE on the 17 inputs');
{
  const J1 = members(c1, inputs.map((i) => `pair,${i},RULE,J1`), EPS_P);
  const J2 = members(c1, inputs.map((i) => `pair,${i},RULE,J2`), EPS_P);
  let impossible = 0;
  for (const i of inputs) {
    const a = J1[i], b = J2[i];
    if (b.c === 'NONZERO' && a.c === 'Z2') impossible++;
    say(`  input ${i}: J1 ${a.c} [${(a.d - EPS_P).toExponential(14)}, ${(a.d + EPS_P).toExponential(14)}] (double ${a.ds}); J2 ${b.c} [${Math.max(0, b.d - EPS_P).toExponential(14)}, ${(b.d + EPS_P).toExponential(14)}] (double ${b.ds})`);
    csv.push(`PAIR-JOINT,J1@${i},${a.c},${a.ds},pair ${i},1`);
    csv.push(`PAIR-JOINT,J2@${i},${b.c},${b.ds},pair ${i},1`);
  }
  const cJ1 = maxClass(J1), cJ2 = maxClass(J2);
  const j1m = argmax(J1), j2m = argmax(J2);
  say(`  J1: class ${cJ1}; NONZERO at ${J1.filter((m) => m.c === 'NONZERO').length} of 17; max at ${j1m.n}`);
  say(`  J2: class ${cJ2}; NONZERO at ${J2.filter((m) => m.c === 'NONZERO').length} of 17; max at ${j2m.n}`);
  say(`  inputs with J2 NONZERO and J1 Z2 (impossible for a pure state): ${impossible}`);
  const ex = fs.readFileSync('exact_witness.csv', 'utf8').trim().split('\n').slice(1).map((l) => l.split(','));
  for (const r of ex) say(`  exact (exact_witness.csv): ${r.slice(0, 4).join(',')} ${r[4]} = ${r[5]} (double ${r[6]})`);
  const wJ1 = ex.find((r) => r[4] === 'witness' && r[3] === 'J1'), wJ2 = ex.find((r) => r[4] === 'witness' && r[3] === 'J2');
  if (!wJ1 || `pair,${wJ1[1]},RULE,J1` !== j1m.n) throw new Error('J1 witness is not the input of largest double');
  if (!wJ2 || `pair,${wJ2[1]},RULE,J2` !== j2m.n) throw new Error('J2 witness is not the input of largest double');
  say(`  witnesses agree with the inputs of largest double: J1 ${j1m.n}, J2 ${j2m.n}`);
  let sub;
  if (cJ2 === 'NONZERO') sub = 'JOINT-WRITTEN';
  else if (cJ1 === 'NONZERO' && cJ2 === 'Z2') sub = 'JOINT-IN-STATE-ONLY';
  else if (cJ1 === 'Z2') sub = 'JOINT-NONE';
  answers['PAIR-JOINT'] = precedence('PAIR-JOINT', !(cFree && cPE && cCommute), cJ1 === 'UNDECIDED' || cJ2 === 'UNDECIDED' || impossible > 0 || !sub, sub);
  say(`  Lean: pair_meet_not_product, pair_readers_see_meeting, blind_readers_apart not decided; pair_free_is_lone proved (agrees with C-FREE, every residue 0)`);
  say(`  ANSWER PAIR-JOINT: ${answers['PAIR-JOINT']}`);
  csv.push(`PAIR-JOINT,J1,${cJ1},${wJ1[5]},${j1m.n},17`);
  csv.push(`PAIR-JOINT,J2,${cJ2},${wJ2[5]},${j2m.n},17`);
}

// ---- MEET-WHEN
say('MEET-WHEN (block rule.MEET-WHEN): D_X, X in CROSS, FRAME, END, SEQ, on the 17 inputs');
{
  const cl = {}, seen = [];
  for (const X of ['CROSS', 'FRAME', 'END', 'SEQ']) {
    const D = members(c1, inputs.map((i) => `when,${i},${X}`), EPS_P);
    const c = maxClass(D); cl[X] = c;
    const m = argmax(D), mn = D.reduce((a, b) => (b.d < a.d ? b : a));
    say(`  D_${X}: class ${c}; NONZERO at ${D.filter((q) => q.c === 'NONZERO').length} of 17; D_${X} = max at ${m.n}: [${(m.d - EPS_P).toExponential(14)}, ${(m.d + EPS_P).toExponential(14)}] (double ${m.ds}); smallest member ${mn.n} double ${mn.ds}`);
    csv.push(`MEET-WHEN,D_${X},${c},${m.ds},${m.n},17`);
    if (c === 'NONZERO') seen.push(X);
  }
  const undec = Object.values(cl).some((c) => c === 'UNDECIDED');
  let sub;
  if (seen.length === 4) sub = 'WHEN-SEEN-ALL';
  else if (seen.length >= 1) sub = 'WHEN-SEEN-SOME (' + seen.join(', ') + ')';
  else sub = 'WHEN-INVISIBLE';
  answers['MEET-WHEN'] = precedence('MEET-WHEN', !(cFree && cWhen), undec, sub);
  say(`  ANSWER MEET-WHEN: ${answers['MEET-WHEN']}`);
}

say('ANSWERS: ' + Object.entries(answers).map(([k, v]) => `${k} ${v}`).join('; '));
fs.writeFileSync('logs/reads.txt', out.join('\n') + '\n');
fs.writeFileSync('reads.csv', csv.join('\n') + '\n');
console.log(out.join('\n'));
