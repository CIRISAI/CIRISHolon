// B16a run 2: tabulate the reads the five rules take, from the run's logs and the two Lean files.
// node conformance/unify/b16a_runs/run2/reads.mjs  (from the repository root). Prints; changes nothing.
import { readFileSync } from 'node:fs';
const R = 'conformance/unify/b16a_runs/run2/';
const lean = readFileSync('lean/CIRISHolon/ConeQuant.lean', 'utf8');
const audit = readFileSync('lean/Audit/AxiomAudit.lean', 'utf8');
const log = n => readFileSync(R + n + '.log', 'utf8');
const exitOf = s => (s.match(/^exit (\d+)$/m) || [])[1];
const has = n => new RegExp('^theorem ' + n + '\\b', 'm').test(lean);
const pin = n => new RegExp('^assert_standard_axioms CIRISHolon\\.ConeQuant\\.' + n + '\\s*$', 'm').test(audit);
const row = (rule, tag, n) => console.log([rule, tag, n, has(n) ? 'in_file' : 'ABSENT', pin(n) ? 'pinned' : 'NO_PIN'].join('\t'));
const fileLog = log('lean_file_conequant'), auditLog = log('lean_audit'), sc = log('statement_check');
console.log('I1\tlake env lean CIRISHolon/ConeQuant.lean exit\t' + exitOf(fileLog));
console.log('I2\tstatement_check class\t' + (sc.match(/^class: (.*)$/m) || [])[1]);
console.log('I3\taudit exit (35 assert_standard_axioms, assert_not_uses)\t' + exitOf(auditLog));
console.log('audit sweep\t' + (auditLog.match(/AUDIT: (\d+) declarations/) || [])[1]);
for (const l of auditLog.split('\n').filter(l => /does (not )?reach/.test(l))) console.log('walk\t' + l.replace(/^AUDIT: /, ''));
console.log('source grep cone_iff_cross|contact_end_to_end\t' + ((lean.match(/cone_iff_cross|contact_end_to_end/g) || []).length));
console.log('I4 theorem cone_within_staked_false in file\t' + (has('cone_within_staked_false') ? 'yes' : 'no'));
let S = 0;
for (const s of [1, 2, 3]) { const t = log('search_seed' + s); const v = +(t.match(/^S=(\d+)$/m) || [])[1]; S += v; console.log('read S seed ' + s + '\t' + v); }
console.log('read S total\t' + S);
row('MAIN', '3.2', 'cone_within');
for (const n of ['within_zero_iff', 'quad_eq_cyclicQuad', 'cross_gives_cone_again']) row('ZERO', '3.3', n);
['lone_cross_free', 'pair_common_iff', 'own_pair_cross_zero', 'fixed_pair_constrains', 'pair_within', 'pair_within_free',
 'pair_least_eps_lower', 'pair_least_eps_attained', 'cross_pair_shift', 'slow_member', 'lone_pass_joint_fail']
  .forEach((n, i) => row('JOINT', 'J' + (i + 1), n));
['need_cross', 'need_axis', 'need_symm', 'need_cyc', 'need_refl'].forEach((n, i) => row('NEED', 'N' + (i + 1), n));
for (const h of ['cross', 'axis', 'symm', 'cyc', 'refl']) console.log('NEED\tproof without ' + h + '\tcone_without_' + h + '\t' + (has('cone_without_' + h) ? 'in_file' : 'absent'));
for (const [term, n] of [['eps', 'tight_eps'], ['da', 'tight_da'], ['dc', 'tight_dc'], ['ds', 'tight_ds'], ['dr', 'tight_dr'], ['mix', 'tight_mix']]) {
  const m = lean.match(new RegExp('^theorem ' + n + '\\b[\\s\\S]*?= ([0-9/]+) \\* coneBound', 'm'));
  console.log(['TIGHT', term, n, has(n) ? 'in_file' : 'ABSENT', pin(n) ? 'pinned' : 'NO_PIN', 'ratio ' + (m ? m[1] : '?')].join('\t'));
}
console.log(['TIGHT', 'dr upper side', 'dr_term_sharp', has('dr_term_sharp') ? 'in_file' : 'ABSENT', pin('dr_term_sharp') ? 'pinned' : 'NO_PIN', '8 b^2 <= dr^2'].join('\t'));
for (const n of ['halved_bound_false', 'doubled_g_false', 'work_all_positive', 'work_two_members']) console.log(['gate', n, has(n) ? 'in_file' : 'ABSENT', pin(n) ? 'pinned' : (n === 'doubled_g_false' ? 'printed (G7, not in the 35)' : 'NO_PIN')].join('\t'));
