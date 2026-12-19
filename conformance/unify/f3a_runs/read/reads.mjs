#!/usr/bin/env node
// F3a (G6) CONTACT-TURN: tabulate each rule's read from the run's logs and files (stake section 4).
// Usage (from the repository root): node conformance/unify/f3a_runs/read/reads.mjs > conformance/unify/f3a_runs/read/READS.txt
// Reads only: lean/CIRISHolon/ContactTurn.lean, conformance/unify/f3a_runs/ContactTurnAudit.lean,
// conformance/unify/f3a_runs/logs/{G4_G5.log, READ_lean_run1.log, READ_run1.log, READ_run3.log}. Decides nothing;
// it prints what the stake's answers are read from.
import { readFileSync } from 'node:fs';

const R = 'conformance/unify/f3a_runs/';
const lib = readFileSync('lean/CIRISHolon/ContactTurn.lean', 'utf8');
const audit = readFileSync(R + 'ContactTurnAudit.lean', 'utf8');
const g4 = readFileSync(R + 'logs/G4_G5.log', 'utf8');
const lean1 = readFileSync(R + 'logs/READ_lean_run1.log', 'utf8');
const run1 = readFileSync(R + 'logs/READ_run1.log', 'utf8');
const run3 = readFileSync(R + 'logs/READ_run3.log', 'utf8');

const rules = {
  CLOSED: ['frame_walk_closed'],
  CONST: ['constant_kick_iff', 'frame_eq_one_iff', 'kick_c1', 'kick_c2', 'kick_c3'],
  AFFL: ['affine_kick_iff'],
  MEMBER: ['local_contact_frame_turn_iff', 'local_contact_frame_turn_spread_iff', 'pointKick_hone', 'pointKick_iff', 'signKicks_kick_unique'],
  DELOC: ['delocal_frame_turn_iff', 'frameZ_axis1_re', 'frameZ_three_distinct', 'frame_undriven_iff'],
  LONE: ['lone_kernel_eq', 'lone_reach_dichotomy', 'lone_frame_turn_iff'],
  TAG: ['meet_reach_dichotomy', 'meet_frame_turn_iff'],
  MEET: ['meetGen_kernel_eq', 'meetGen_one_to_one_iff', 'meet_kernel_eq', 'meet_one_to_one_iff', 'meet_transfer_only_identity', 'pairing_zmod', 'pairing_exists'],
};

const out = [];
const m = (re, s) => { const x = s.match(re); return x ? x[1] : 'NOT FOUND'; };
out.push('F3a (G6) reads, tabulated by conformance/unify/f3a_runs/read/reads.mjs');
out.push(`Lean run 1: ContactTurn.lean ${m(/-- ContactTurn\.lean (exit \d+; error lines \d+; sorry warnings \d+)/, lean1)}`);
out.push(`Lean run 1: ContactTurnAudit.lean ${m(/-- ContactTurnAudit\.lean (exit \d+; error lines \d+; AUDIT FAILURE lines \d+)/, lean1)}`);
out.push(`Lean run 1: sorry/native_decide/axiom lines in ContactTurn.lean: ${m(/sorry\/native_decide\/axiom lines in ContactTurn\.lean: (\d+)/, lean1)}`);
const pins = (audit.match(/^assert_standard_axioms CIRISHolon\.ContactTurn\.\S+/gm) || []).length;
out.push(`pins (assert_standard_axioms lines) in the generated audit: ${pins}`);
out.push(`G4 summary: ${m(/summary: ([^\n]+)/, g4)}`);
const dw = (lean1.match(/^DEPWALK: [^\n]+/gm) || []);
out.push(`G3 walk lines in Lean run 1: ${dw.length}; reaching a forbidden name: ${dw.filter((l) => !/reaches neither/.test(l)).length}`);
out.push('');
for (const [rule, decls] of Object.entries(rules)) {
  out.push(`rule ${rule}: ${decls.length} staked declarations`);
  let same = 0, pinned = 0, inLib = 0, refuted = 0;
  for (const d of decls) {
    const g = m(new RegExp(`^theorem ${d}: (\\S+)`, 'm'), g4);
    const p = new RegExp(`^assert_standard_axioms CIRISHolon\\.ContactTurn\\.${d}$`, 'm').test(audit);
    const l = new RegExp(`^(theorem|lemma) ${d}\\b`, 'm').test(lib);
    // a checked counterexample would be a declaration in the library proving the negation of d, by the stake's
    // naming (section 4: "an example or theorem proving its negation"); searched as the name followed by _false or
    // a statement "¬" over d's name
    const r = new RegExp(`${d}_(false|refuted)|¬[^\\n]*\\b${d}\\b`).test(lib);
    if (g === 'SAME') same++; if (p) pinned++; if (l) inLib++; if (r) refuted++;
    out.push(`  ${d}: in library ${l ? 'yes' : 'NO'}; G4 ${g}; pinned ${p ? 'yes' : 'NO'}; counterexample in library ${r ? 'YES' : 'no'}`);
  }
  out.push(`  ${rule} totals: in library ${inLib} of ${decls.length}; SAME ${same} of ${decls.length}; pinned ${pinned} of ${decls.length}; counterexamples ${refuted}`);
}
out.push('');
for (const [name, s] of [['run 1 (natural, packed key)', run1], ['run 3 (reverse, string key)', run3]]) {
  out.push(`enumerator ${name}: ${m(/(FIBRES histogram: [^\n]+)/, s)}`);
  out.push(`enumerator ${name}: ${m(/(AFFINE triples found: [^\n]+)/, s)}`);
  out.push(`enumerator ${name}: ${m(/(AFFINE set sha256: \S+)/, s)}; ${m(/(FIBRES sha256: \S+)/, s)}`);
  out.push(`enumerator ${name}: controls passing ${(s.match(/^control [^\n]*: PASS$/gm) || []).length} of 4; ${m(/(wall [\d.]+ s)/, s)}`);
}
const same13 = ['FIBRES histogram', 'AFFINE triples found', 'AFFINE set sha256', 'FIBRES sha256']
  .every((k) => m(new RegExp(`(${k}[^\\n]+)`), run1) === m(new RegExp(`(${k}[^\\n]+)`), run3));
out.push(`runs 1 and 3 print the same histogram, triple count, set digest and histogram digest: ${same13 ? 'YES' : 'NO'}`);
console.log(out.join('\n'));
