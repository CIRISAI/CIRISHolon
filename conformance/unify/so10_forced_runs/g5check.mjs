// G5 comparator for SO10-FORCED-1 (conformance/unify/SO10_FORCED_STAKE.md, section 7, G5).
// Written by the forward study (the gate runner), not by the second instrument's author.
// usage (from this folder): node g5check.mjs <forward.tsv> <reversed.tsv> [opened.log]
//        P-G5 (amendment 2): node g5check.mjs --plant drop-chirality <plant.tsv>  (convicted when at least 1 gating
//        comparison DIFFERS on the plant output; the plant fails, convicts nothing, when every gating comparison HOLDS)
// Prints one line per check: HOLDS | DIFFERS | NOT-STAKED (reported, gates nothing), then the verdict.
// Every expected value below is copied from the frozen Lean file or the stake, with its place; none is re-derived,
// except fA and cA as bit strings, written from Forced.forcedBit and Forced.stateAt (definitions, not counts).
import fs from 'node:fs';

let argv = process.argv.slice(2);
let plant = null;
if (argv[0] === '--plant') {
  if (argv[1] !== 'drop-chirality' || argv.length !== 3) throw new Error('P-G5 is --plant drop-chirality <plant.tsv> (amendment 2)');
  plant = argv[1];
  argv = [argv[2], argv[2]];
}
const [fwdPath, revPath, openedPath] = argv;
const read = (p) => {
  const m = new Map();
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    if (!line) continue;
    const i = line.indexOf('\t');
    m.set(line.slice(0, i), line.slice(i + 1));
  }
  return m;
};
const F = read(fwdPath), R = read(revPath);
const out = [];
let red = 0;
const say = (s) => out.push(s);

// forward against reversed, every line except the order echo (if any)
{
  const a = fs.readFileSync(fwdPath), b = fs.readFileSync(revPath);
  const same = Buffer.compare(a, b) === 0;
  say(`forward_equals_reversed\t${same ? 'HOLDS' : 'DIFFERS'}\tbyte compare of ${fwdPath} and ${revPath}`);
  if (!same) red++;
}

// fA, cA in Forced.stateAt order (bits 0,1,2 = corner bits, bit 3 = beat): forcedBit s = !(beat xor odd s)
const bit = (i, k) => (i >> k) & 1;
let fA = '', cA = '';
for (let i = 0; i < 16; i++) {
  const odd = bit(i, 0) ^ bit(i, 1) ^ bit(i, 2);
  const f = 1 - (bit(i, 3) ^ odd);
  fA += f; cA += 1 - f;
}

// [output name, expected, source, gating rule or '' for reported-only]
const staked = [
  ['afc_count', '2', 'SO10Forced.lean:220 count_af_chiral', 'AFC'],
  ['afc_readings', [cA, fA].sort().join(','), 'SO10Forced.lean:276 af_chiral_iff ({fA, cA}; fA = sts.map forcedBit)', 'AFC'],
  ['compare_generation_count', '1', 'SO10Forced.lean:212 count_gen (the generation census is carried by 1 reading)', 'CLASS'],
  ['compare_generation_readings', fA, 'SO10Forced.lean:310 compare_target (qnList fA = smGen)', 'TARGET (read of proved theorems; G5 integer under AFC)'],
  ['compare_negation_readings', cA, 'SO10Forced.lean:310 compare_target (qnList cA = negM smGen)', ''],
  ['af_count', '1602', 'SO10Forced.lean:216 count_af; stake section 7 PD4 (1,602)', ''],
  ['chiral_zero_subset[y1+y3]', '2', 'SO10Forced.lean:981 af_two_sums', 'SUMS'],
  ['chiral_zero_subset[y1+y3+yd+yc]', '2', 'SO10Forced.lean:220 count_af_chiral (all four sums)', 'AFC'],
  ['plant_afc[a=1,2,3,4,5]', '12', 'SO10Forced.lean:1006 code_plant_generic', 'PLANTS'],
  ['plant_afc[a=0,0,0,3,3]', '0', 'SO10Forced.lean:1011 code_plant_weak', 'PLANTS'],
  ['plant_a22233_equals_hyper12_on_all_32', 'true', 'hyper12_is_weight (stake PD6 must-break theorem)', ''],
  ['reachable_F1_census_readings', '3', 'SO10Forced.lean:1021 plant2_count', 'PLANTS'],
  ['reachable_F1_census_afc', '0', 'SO10Forced.lean:1031 plant2_no_afc', 'TARGET'],
  ['BE_generation_census_rules', '1', 'SO10Forced.lean:366 be_counts', 'CLASS'],
  ['BE_anomaly_free_rules', '6', 'SO10Forced.lean:366 be_counts', 'CLASS'],
  ['BE_afc_rules', '2', 'SO10Forced.lean:366 be_counts', 'CLASS'],
  ['BN_generation_census_rules', '1', 'SO10Forced.lean:379 bn_counts', 'CLASS'],
  ['BN_anomaly_free_rules', '18', 'SO10Forced.lean:379 bn_counts', 'CLASS'],
  ['BN_afc_rules', '2', 'SO10Forced.lean:379 bn_counts', 'CLASS'],
  ['map96_count', '96', 'stake rule.MAP.quantity (C96 the 96 identifications)', 'PREFIX'],
  ['map96_maps_with_generation', '96', 'SO10Forced.lean:684 prefix_generation_one (1 per map)', 'PREFIX'],
  ['map96_total_generation_readings', '96', 'SO10Forced.lean:684 prefix_generation_one (1 per map)', 'PREFIX'],
  ['map96_total_afc_readings', '192', 'SO10Forced.lean:649 prefix_independent (2 per map)', 'PREFIX'],
  ['map96_maps_all_or_none_property_true', '96', 'SO10Forced.lean:649 prefix_independent (the two parity completions)', 'PREFIX'],
  ['maprand_maps_with_generation', '1000', 'SO10Forced.lean:684 prefix_generation_one', 'PREFIX'],
  ['maprand_total_generation_readings', '1000', 'SO10Forced.lean:684 prefix_generation_one', 'PREFIX'],
  ['maprand_total_afc_readings', '2000', 'SO10Forced.lean:649 prefix_independent', 'PREFIX'],
  ['maprand_maps_all_or_none_property_true', '1000', 'SO10Forced.lean:649 prefix_independent', 'PREFIX'],
  ['charge96_match_every_state', '6', 'SO10Forced.lean:877 map96_per_state_axis_orders (c = 0, f = false: the 6 axis orders)', 'MAP C96 per state'],
  ['charge96_match_class_sums', '6', 'SO10Forced.lean:886 orbit_six_of_96', 'MAP C96 orbit'],
  ['charge96_match_total_sum', '96', 'SO10Forced.lean:894 whole_sum_96', ''],
  ['affine_maps', '322560', 'stake rule.MAP.quantity (CAFF the 322,560 affine one-to-one maps)', 'MAP CAFF'],
  ['affine_match_every_state', '6', 'stake rule.MAP.expected (CAFF: 6, the axis orders)', 'MAP CAFF per state'],
  ['affine_match_every_state_in_parity_class', '6', 'stake rule.MAP.expected (all in the parity class)', 'MAP CAFF per state'],
  ['affine_match_class_sums', '6', 'stake rule.MAP.expected (CAFF orbit: 6)', 'MAP CAFF orbit'],
  ['affine_match_class_sums_in_parity_class', '6', 'stake rule.MAP.expected (all in the parity class)', 'MAP CAFF orbit'],
  ['affine_parity_class', '21504', 'stake section 10 (seen at draft 3, scratch aff.py)', ''],
];
for (const [name, exp, src, rule] of staked) {
  const got = F.get(name);
  const ok = got === exp;
  const tag = ok ? 'HOLDS' : 'DIFFERS';
  say(`${name}\t${tag}\tgot=${got}\texpected=${exp}\t${src}\t${rule ? 'gates ' + rule : 'reported, gates nothing'}`);
  if (!ok && rule) red++;
}

// per-map lines: every one of the 96 and the 1,000 has generation=1, afc=2, all-or-none true
for (const pre of ['map96[', 'maprand[']) {
  let n = 0, bad = 0;
  for (const [k, v] of F) {
    if (!k.startsWith(pre)) continue;
    n++;
    if (!/generation=1,afc=2,afc_all_or_none_allowed=true$/.test(v)) bad++;
  }
  say(`${pre}*]_each\t${bad === 0 && n > 0 ? 'HOLDS' : 'DIFFERS'}\tmaps=${n}\tnot(generation=1,afc=2,all_or_none)=${bad}\tSO10Forced.lean:649,684\tgates PREFIX`);
  if (bad !== 0 || n === 0) red++;
}

// the CAFF per-state maps are the six axis orders: A a permutation of n0,n1,n2 with beat fixed, c = 0
{
  const lst = (F.get('affine_match_every_state_list') || '').split(';').map((s) => s.trim()).filter(Boolean);
  const perms = new Set(['0010/0100/1000/0001', '0010/1000/0100/0001', '0100/0010/1000/0001', '0100/1000/0010/0001',
    '1000/0010/0100/0001', '1000/0100/0010/0001']);
  const seen = new Set();
  let bad = 0;
  for (const e of lst) {
    const m = /=([01/]+),c=([01]+),parity_class=(\w+)/.exec(e);
    if (!m || !perms.has(m[1]) || m[2] !== '0000' || m[3] !== 'true') bad++;
    else seen.add(m[1]);
  }
  const ok = bad === 0 && seen.size === 6 && lst.length === 6;
  say(`affine_match_every_state_are_axis_orders\t${ok ? 'HOLDS' : 'DIFFERS'}\tentries=${lst.length}\tdistinct_axis_orders=${seen.size}\tstake rule.MAP.expected (the axis orders)\tgates MAP CAFF per state`);
  if (!ok) red++;
}

// opened.log against SECOND_SPEC.md's list "What you may not read", literally
if (openedPath) {
  // amendment 2, fault 2: the author's own files by the brief's names and the addendum are not forbidden reads (seven paths)
  // amendment 3: the addendum SECOND_SPEC_AMEND3.md is allowed like SECOND_SPEC_AMEND2.md (the eighth exempt path)
  const exempt = new Set(['second.mjs', 'opened.log', 'second_forward.tsv', 'second_reversed.tsv', 'second_plant.tsv',
    'second_run.log', 'SECOND_SPEC_AMEND2.md', 'SECOND_SPEC_AMEND3.md'].map((f) => '/conformance/unify/so10_forced_runs/' + f));
  const forbidden = [
    [/\/conformance\/unify\/(?!so10_forced_runs\/SECOND_SPEC\.md$)/, 'every file in conformance/unify/ except SECOND_SPEC.md'],
    [/\/lean\//, 'lean/'],
    [/\/study\/forward\//, 'study/forward/'],
    [/\/(CLAUDE|STEELMAN|CHANCE_LEDGER)\.md$/, 'CLAUDE.md, STEELMAN.md, CHANCE_LEDGER.md'],
    [/\/papers\//, 'papers/'],
    [/\/conformance\/omega\/(SIXTEEN_FORCED1_|FRAME_SIXTEEN1_)/, 'conformance/omega/SIXTEEN_FORCED1_*, FRAME_SIXTEEN1_*'],
    [/sixteen_forced\.rs$/, 'engine/crates/holon-unify/examples/sixteen_forced.rs'],
    [/\/scratchpad\/study-fwd\//, 'any scratch folder of the forward study'],
  ];
  const lines = fs.readFileSync(openedPath, 'utf8').split('\n').filter(Boolean);
  let hits = 0;
  for (const l of lines) {
    const p = l.split('\t')[0].replace(/ +#.*$/, '');
    const isExempt = [...exempt].some((e) => p.endsWith(e));
    const why = isExempt ? [] : forbidden.filter(([re]) => re.test(p)).map(([, w]) => w);
    if (why.length) hits++;
    say(`opened\t${why.length ? 'FORBIDDEN (' + why.join('; ') + ')' : 'allowed'}\t${l}`);
  }
  say(`opened_log_forbidden_lines\t${hits}\tof ${lines.length}\t(the stake: a forbidden path in opened.log is a red G5)`);
  if (hits) red++;
}

for (const s of out) console.log(s);
console.log(`G5_comparator_verdict\t${red === 0 ? 'PASSES' : 'FAILS'}\tfailing_items=${red}`);
if (plant) console.log(`P-G5_${plant}\t${red > 0 ? 'CONVICTED' : 'NOT CONVICTED'}\tgating_items_differing=${red}`);
