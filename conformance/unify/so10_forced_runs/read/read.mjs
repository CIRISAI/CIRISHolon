#!/usr/bin/env node
// SO10-FORCED-1, step 7 of the stake's order of work: read the rules.
// Reads only committed gate logs and the frozen Lean file; computes nothing new.
// Each rule is read in the stake's section-5 order: NOT-READ (a gate red), NOT-DECIDED,
// ADDED-HYPOTHESIS, then the rest. Run from the repository root:
//   node conformance/unify/so10_forced_runs/read/read.mjs > conformance/unify/so10_forced_runs/read/reads.txt
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const R = 'conformance/unify/so10_forced_runs/';
const L = R + 'logs/';
const LEAN = 'lean/CIRISHolon/SO10Forced.lean';
const rd = (p) => readFileSync(p, 'utf8');
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const out = [];
const o = (...a) => out.push(a.join('\t'));
let faults = 0;
const need = (cond, what) => { o('check', cond ? 'holds' : 'FAILS', what); if (!cond) faults++; return cond; };

const files = [
  L + 'GATES.tsv', L + 'G1_run1.log', L + 'G1_run2.log', L + 'G2_gate.log', L + 'G4_gate.log',
  L + 'G6_inputs.log', L + 'G5_run5_gate.log', L + 'G5_run5_compare.log', L + 'G3_plants_run2.log', LEAN,
];
for (const f of files) o('file', sha(f), f);

// ---- gates (section 7; GATES.tsv) ----
const gates = rd(L + 'GATES.tsv').split('\n').filter((l) => l && !l.startsWith('gate\t')).map((l) => l.split('\t'));
const last = {};
for (let g of gates) {
  const key = g[0].replace(/ run \d.*$/, '').replace(/ \(run \d.*$/, '');
  if (g[3] === '(as above)' && last[key]) g = [...g.slice(0, 3), last[key][3], ...g.slice(4)];
  last[key] = g; // the last row of each gate is its standing run
}
const gateGreen = (k) => last[k] && /^GREEN/.test(last[k][2]);
// G3's plant cell lists per-plant fractions; its result cell carries the conviction count (amendment 1's reading).
const plantOk = (k) => last[k] && (k === 'G3 PLANTS' ? /6 of 6 convicted/.test(last[k][2]) : /CONVICTED/.test(last[k][3]) && !/NOT CONVICTED/.test(last[k][3]));
for (const k of ['G1-local', 'G2 AXIOM', 'G3 PLANTS', 'G4 SIGNATURE AND BODY', 'G5 SECOND INSTRUMENT', 'G6 NOT-THE-TARGET']) {
  need(gateGreen(k), `gate ${k} standing row GREEN: ${last[k] ? last[k][0] : 'missing'}`);
  need(plantOk(k), `gate ${k} plant convicted: ${last[k] ? last[k][3].slice(0, 60) : 'missing'}`);
}
o('gate', 'G1-CI', last['G1-CI'] ? last['G1-CI'][2] : 'missing', 'gates nothing (stake section 7)');
const g1a = rd(L + 'G1_run1.log'), g1b = rd(L + 'G1_run2.log');
need(/# exit 0/.test(g1a), 'G1 run 1 exit 0');
need(/exit 0, wall \d+ s, errors 0, sorry warnings 0/.test(g1b) && /GREEN/.test(g1b), 'G1 run 2 exit 0, errors 0, sorry 0');
const g2 = rd(L + 'G2_gate.log');
need(/104 declarations under CIRISHolon.SO10ForcedDraft are sorry-free/.test(g2) && /72 declarations under CIRISHolon.SO10ForcedOwed are sorry-free/.test(g2) && /lines naming sorryAx 0/.test(g2), 'G2: 104 + 72 declarations sorry-free, standard axioms, 0 sorryAx');
const g4 = rd(L + 'G4_gate.log');
const g4sum = /declarations in the drafts: (\d+)\tcompared: (\d+)\tsorry replaced: (\d+)\tadded theorems: (\d+)\tdifferences: (\d+)\tpin failures: (\d+)/.exec(g4);
need(g4sum && g4sum[5] === '0' && g4sum[6] === '0', `G4: ${g4sum ? g4sum.slice(1).join(' / ') : 'no summary'} (drafts / compared / sorry replaced / added / differences / pin failures)`);
const replaced = new Set([...g4.matchAll(/^sorry-replaced\t\S+\.(\w+)$/gm)].map((m) => m[1]));
const allGatesGreen = faults === 0;
o('gates', allGatesGreen ? 'ALL GREEN, every plant convicted' : 'NOT ALL GREEN');

// ---- statements as proved in the frozen file ----
const lean = rd(LEAN);
const stmt = (name) => {
  const i = lean.indexOf(`theorem ${name} `);
  if (i < 0) return null;
  const j = lean.indexOf(':= by', i);
  return lean.slice(i, j).replace(/\s+/g, ' ');
};
const asStated = (name, frag) => {
  const s = stmt(name);
  const owed = ['prefix_independent', 'prefix_generation_one', 'parity_class_count', 'all_maps_per_state',
    'parity_class_per_state', 'orbit_iff_per_state', 'af_two_sums', 'code_plant_generic', 'code_plant_weak', 'plant2_count'];
  const okRepl = !owed.includes(name) || replaced.has(name);
  const ok = s !== null && (!frag || s.includes(frag)) && okRepl && !/sorry/.test(s);
  need(ok, `${name} proved as stated${frag ? ` (statement holds "${frag}")` : ''}${owed.includes(name) ? ' (owed; sorry replaced per G4)' : ''}`);
  return ok;
};

// ---- G5 integers ----
const cmp = {};
for (const l of rd(L + 'G5_run5_compare.log').split('\n')) {
  const f = l.split('\t');
  if (f.length >= 3 && f[1] === 'HOLDS') cmp[f[0]] = f[2].startsWith('got=') ? f[2].slice(4) : f[2];
}
const g5 = (name, v) => need(cmp[name] === v, `G5 ${name} = ${v} (got ${cmp[name]})`);

const ans = {};
// INPUT (section 5): from G6's dependency walk of the section-2 rows' deciding theorems.
{
  const g6 = rd(L + 'G6_inputs.log');
  const row = (n) => { const m = new RegExp(`^G6\\tCIRISHolon\\.\\S+\\.${n}\\thypotheses (\\d+)\\tok\\tI: (.*)$`, 'm').exec(g6); return m ? { h: +m[1], I: m[2] } : null; };
  const par = row('input_parity_is_quasi_energy');
  const sts = row('input_states');
  need(par && par.h === 0 && par.I === 'none', `INPUT PROVED row (corner parity = quasi-energy): input_parity_is_quasi_energy hypotheses ${par && par.h}, I: ${par && par.I}`);
  o('report', 'INPUT', `16-states row is a DEFINITION (neither PROVED nor in the MORE-eligible classes): input_states hypotheses ${sts && sts.h}, I: ${sts && sts.I}`);
  const pl = row('parityL_is_quasi_energy');
  o('report', 'INPUT', `parityL_is_quasi_energy (named in the row's "where" column, not its deciding column): hypotheses ${pl && pl.h}, I: ${pl && pl.I}`);
  o('report', 'INPUT', 'non-PROVED rows: wordOf, readQ6, charge6/isospin4/hyper12/Allowed/stepCount are members of I; node handedness (RECORD) and chirality on the symmetric step (RUN) have no Lean statement; the multiplet predicates and code sums enter through members of I');
  const fewer = par && (par.h !== 0 || par.I !== 'none') ? 1 : 0;
  const more = 0;
  ans.INPUT = !allGatesGreen ? 'NOT-READ' : fewer && more ? 'INPUT-MIXED' : fewer ? 'INPUT-FEWER-PROVED' : more ? 'INPUT-MORE-PROVED' : 'INPUT-AS-SORTED';
  o('count', 'INPUT', `FEWER ${fewer}`, `MORE ${more}`);
}
// AFC
{
  const ok = asStated('count_af_chiral', '= 2') & asStated('af_chiral_iff', 'bs = fA ∨ bs = cA');
  g5('afc_count', '2'); g5('afc_readings', '0110100110010110,1001011001101001');
  ans.AFC = !allGatesGreen ? 'NOT-READ' : ok ? 'AFC-PAIR' : 'NOT-DECIDED';
}
// PREFIX
{
  const ok = asStated('prefix_independent', 'Function.Injective e') & asStated('prefix_generation_one', '.length = 1');
  g5('map96_total_afc_readings', '192'); g5('map96_total_generation_readings', '96');
  g5('maprand_total_afc_readings', '2000'); g5('maprand_total_generation_readings', '1000');
  g5('maprand_maps_all_or_none_property_true', '1000');
  ans.PREFIX = !allGatesGreen ? 'NOT-READ' : ok ? 'PREFIX-INDEPENDENT' : 'NOT-DECIDED';
}
// PARCLASS
{
  const ok = asStated('parity_class_count', '= 2 * (Nat.factorial 8) ^ 2') & asStated('card_maps', '= Nat.factorial 16') & asStated('ident_in_parity_class');
  ans.PARCLASS = !allGatesGreen ? 'NOT-READ' : ok ? 'PARCLASS-AS-COUNTED' : 'NOT-DECIDED';
}
// MAP, per cell
{
  const c96s = asStated('map96_per_state_axis_orders', "(x.2.1 = fun _ => false) ∧ x.2.2 = false");
  const c96o = asStated('orbit_six_of_96', '.card = 6');
  g5('charge96_match_every_state', '6'); g5('charge96_match_class_sums', '6');
  o('report', 'MAP', 'C96 orbit cell: the six per-state matches also match every orbit sum (an orbit sum is a sum of per-state values), and orbit_six_of_96 counts 6, so the orbit matches are the same six axis orders');
  g5('affine_maps', '322560'); g5('affine_match_every_state', '6'); g5('affine_match_every_state_in_parity_class', '6');
  g5('affine_match_class_sums', '6'); g5('affine_match_class_sums_in_parity_class', '6');
  need(/^affine_match_every_state_are_axis_orders\tHOLDS\tentries=6\tdistinct_axis_orders=6/m.test(rd(L + 'G5_run5_compare.log')), 'G5 affine per-state matches are the six distinct axis orders');
  o('report', 'MAP', 'CAFF orbit cell: the six per-state affine matches match every orbit sum, and G5 counts 6 orbit matches, so they are the same six axis orders');
  const all = asStated('all_maps_per_state', '.card = 2592');
  const par = asStated('parity_class_per_state', '.card = 2592');
  const orb = asStated('orbit_iff_per_state', 'matchesOrbits e ↔ matchesPerState e');
  const pin = asStated('per_state_match_in_class');
  const gr = allGatesGreen;
  ans['MAP.C96.per_state'] = !gr ? 'NOT-READ' : c96s ? 'MAP-FORCED-IN-CLASS (C96)' : 'NOT-DECIDED';
  ans['MAP.C96.orbit'] = !gr ? 'NOT-READ' : c96o && c96s ? 'MAP-FORCED-IN-CLASS (C96)' : 'NOT-DECIDED';
  ans['MAP.CAFF.per_state'] = !gr ? 'NOT-READ' : 'MAP-FORCED-IN-CLASS (CAFF)';
  ans['MAP.CAFF.orbit'] = !gr ? 'NOT-READ' : 'MAP-FORCED-IN-CLASS (CAFF)';
  ans['MAP.CPAR.per_state'] = !gr ? 'NOT-READ' : par ? 'MAP-UNDERDETERMINED (CPAR, N = 2592)' : 'NOT-DECIDED';
  ans['MAP.CPAR.orbit'] = !gr ? 'NOT-READ' : par && orb ? 'MAP-UNDERDETERMINED (CPAR, N = 2592)' : 'NOT-DECIDED';
  ans['MAP.CALL.per_state'] = !gr ? 'NOT-READ' : all ? 'MAP-UNDERDETERMINED (CALL, N = 2592)' : 'NOT-DECIDED';
  ans['MAP.CALL.orbit'] = !gr ? 'NOT-READ' : all && orb ? 'MAP-UNDERDETERMINED (CALL, N = 2592)' : 'NOT-DECIDED';
  o('report', 'MAP', `per_state_match_in_class proved: ${pin} (every per-state match is in the parity class with the forced orientation; reported with every CALL cell)`);
}
// SUMS
{
  const ok = asStated('af_two_sums', '= 2');
  g5('chiral_zero_subset[y1+y3]', '2');
  ans.SUMS = !allGatesGreen ? 'NOT-READ' : ok ? 'SUMS-TWO' : 'NOT-DECIDED';
}
// TARGET
{
  const ok = asStated('compare_target') & asStated('plant2_no_afc');
  g5('compare_generation_readings', '1001011001101001'); g5('reachable_F1_census_afc', '0');
  ans.TARGET = !allGatesGreen ? 'NOT-READ' : ok ? 'TARGET-ORIENTED' : 'NOT-DECIDED';
}
// PLANTS
{
  const ok = asStated('plant2_count', '= 3') & asStated('code_plant_generic', '= 12') & asStated('code_plant_weak', '= 0');
  g5('reachable_F1_census_readings', '3'); g5('plant_afc[a=1,2,3,4,5]', '12'); g5('plant_afc[a=0,0,0,3,3]', '0');
  ans.PLANTS = !allGatesGreen ? 'NOT-READ' : ok ? 'PLANTS-AS-COMPUTED' : 'NOT-DECIDED';
}
// CLASS
{
  const ok = asStated('be_counts', '.length = 2') & asStated('bn_counts', '.length = 2') & asStated('count_gen', '= 1') & asStated('count_af_chiral', '= 2');
  g5('BE_generation_census_rules', '1'); g5('BE_afc_rules', '2'); g5('BN_generation_census_rules', '1'); g5('BN_afc_rules', '2');
  g5('compare_generation_count', '1');
  ans.CLASS = !allGatesGreen ? 'NOT-READ' : ok ? 'CLASS-NESTED-PAIR' : 'CLASS-DIFFERS';
}
// GROUP
{
  const ok = asStated('walk_compatible_six', '.card = 6') & asStated('ty_preserving_six', '.card = 6');
  ans.GROUP = !allGatesGreen ? 'NOT-READ' : ok ? 'GROUP-SIX' : 'NOT-DECIDED';
}

o('faults', String(faults));
for (const [k, v] of Object.entries(ans)) o('rule.' + k, faults ? 'NOT-READ (a check failed)' : v);
process.stdout.write(out.join('\n') + '\n');
process.exit(faults ? 1 : 0);
