#!/usr/bin/env node
// Step 3 for A9a (found.a9a.local_state): is what the work would stand on sound today?
// Makes the checks code can make and writes SOUNDNESS.tsv beside itself.
// Run again:  node study/forward/found.a9a.local_state/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_GH=1 to skip the CI look.
// Reads only; writes only SOUNDNESS.tsv. Content of every item is taken as generated, not re-checked.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TREE = process.env.TREE || path.resolve(HERE, '../../..');
const STUDY = process.env.STUDY || '/Users/macmini/CIRISStudy';
const MAIN = 'fd430a5648037040700b8c19ed79640cc2976e0a';   // origin/main when the harvest was read
const STORES = [
  { name: 'holon', dir: `${STUDY}/fields/nature/holon` },
  { name: 'holon-documents', dir: `${STUDY}/fields/nature/holon-documents` },
];
const sh = (cmd, args, opt = {}) => { try { return execFileSync(cmd, args, { cwd: TREE, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...opt }); } catch (e) { return null; } };
const git = (...a) => sh('git', a);
const gitBuf = (...a) => { try { return execFileSync('git', a, { cwd: TREE, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return null; } };
const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const HEAD = (git('rev-parse', 'HEAD') || '').trim();
const ORIGIN = (git('rev-parse', 'origin/main') || '').trim();
const CITED = '4f08990aca462485506c3e68cf65df383f55367b';   // the branch commit step 2 read (forward/m4-base)
const tsv = (f) => { if (!fs.existsSync(f)) return []; const L = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); const h = L[0].split('\t'); return L.slice(1).map(l => Object.fromEntries(l.split('\t').map((v, i) => [h[i], v]))); };
const jsonl = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const show = (commit, p) => gitBuf('show', `${commit}:${p}`);
const linesAt = (commit, p) => { const b = commit === 'WORK' ? (fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null) : show(commit, p); return b ? b.toString('utf8').split('\n') : null; };

const rows = [];   // ref, what, check, by, result
const stand = [];  // ref, what, standing, why, limit
const add = (ref, what, check, by, result) => rows.push({ ref, what, check, by, result: String(result).replace(/\s+/g, ' ') });

// ---------- the stores ----------
const rec = new Map(); const where = new Map();
const comparisons = new Map(), links = [], uses = new Map();
const folders = [];
for (const s of STORES) folders.push({ store: s.name, dir: `${s.dir}/store/records` });
for (const d of fs.readdirSync(`${TREE}/study/forward`)) { const r = `${TREE}/study/forward/${d}/records`; if (fs.existsSync(r)) folders.push({ store: `forward/${d}`, dir: r }); }
for (const f of folders) for (const n of fs.readdirSync(f.dir)) {
  if (!n.endsWith('.json')) continue; let d; try { d = JSON.parse(fs.readFileSync(`${f.dir}/${n}`, 'utf8')); } catch { continue; }
  rec.set(d.id, d); where.set(d.id, f);
  if (d.type === 'comparison') { const k = d.statement?.record; (comparisons.get(k) || comparisons.set(k, []).get(k)).push(d); }
  if (d.type === 'link') links.push(d);
  if (d.type === 'use') { const k = d.statement?.record; (uses.get(k) || uses.set(k, []).get(k)).push(d); }
}
const filesIdx = new Map();
for (const s of STORES) for (const r of jsonl(`${s.dir}/store/files.jsonl`)) filesIdx.set(r.digest.replace('sha-256:', ''), { ...r, store: s });
const bank = new Map(), sealed = new Map(), traced = new Map();
for (const s of STORES) {
  for (const r of tsv(`${s.dir}/bank.tsv`)) bank.set(r.experiment, r);
  for (const r of tsv(`${s.dir}/sealed.tsv`)) (sealed.get(r.experiment) || sealed.set(r.experiment, []).get(r.experiment)).push(r);
  for (const r of tsv(`${s.dir}/traced.tsv`)) (traced.get(r.experiment) || traced.set(r.experiment, []).get(r.experiment)).push(r);
}
const disputed = [];
const walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${n.name}`; if (n.isDirectory()) walk(p); else if (n.name === 'disputed.tsv') for (const r of tsv(p)) disputed.push({ ...r, list: p.split('/runs/')[1] }); } };
for (const d of fs.readdirSync(`${STUDY}/harness/runs`)) if (d.startsWith('holon')) walk(`${STUDY}/harness/runs/${d}`);
const checker = new Map();
for (const f of folders) { const out = sh('python3', ['-B', `${STUDY}/format/study.py`, 'check', f.dir], { cwd: '/' }) || ''; for (const l of out.split('\n')) { const m = l.match(/^(holds|pending|fails)\s+(\S+?)(?::\s*(.*))?$/); if (m) checker.set(m[2], m[1] + (m[3] ? ` (${m[3]})` : '')); } }

function digestCheck(value) {
  const e = filesIdx.get(value);
  if (!e) return { ok: null, text: `${value.slice(0, 12)}: not in files.jsonl` };
  if (e.kind === 'experiment') { const p = `${e.store.dir}/store/${e.path}`; const ok = fs.existsSync(p) && sha(fs.readFileSync(p)) === value; return { ok, text: `${e.path}: ${ok ? 'matches the store file' : 'DIFFERS from the store file'}` }; }
  const p = e.at || e.path; const at = [];
  const w = path.join(TREE, p); if (fs.existsSync(w) && sha(fs.readFileSync(w)) === value) at.push('worktree');
  const m = show('origin/main', p); if (m && sha(m) === value) at.push('origin/main');
  if (at.length) return { ok: true, text: `${p}: matches at ${at.join(' and ')}` };
  const c = e.commit && show(e.commit, p);
  if (c && sha(c) === value) return { ok: false, changed: true, text: `${p}: CHANGED since ${e.commit.slice(0, 8)} (matches there, not in the worktree or on origin/main)` };
  return { ok: false, missing: !fs.existsSync(w) && !m, text: `${p}: no file with this digest found (worktree, origin/main, ${String(e.commit).slice(0, 8)})` };
}
function placeCheck(pl) {
  const b = show(pl.commit, pl.path); if (!b) return { ok: false, text: `${pl.path} MISSING at ${String(pl.commit).slice(0, 8)}` };
  const n = b.toString('utf8').split('\n').length; const m = String(pl.at || '').match(/^lines? (\d+)/);
  const now = fs.existsSync(path.join(TREE, pl.path));
  if (m && +m[1] > n) return { ok: false, text: `${pl.path}: line ${m[1]} beyond ${n} lines at ${pl.commit.slice(0, 8)}` };
  return { ok: true, text: `${pl.path}${m ? ':' + m[1] : ''} exists at ${pl.commit.slice(0, 8)}${now ? ' and in the worktree' : ', NOT in the worktree'}` };
}

// ---------- 1. Study records ----------
// nums: figures of the statement to look for in traced.tsv. limit: what step 2's readers said bounds it (reading).
const RECORDS = [
  ['conformance.unify.rca_n_walker.s4_2', [], 'triple_invisible is arithmetic on n(n-1)(n-2)/6; it shows a term pair tests cannot see, not that the term is there or not'],
  ['conformance.unify.rca_n_walker.s4', ['4.52e-16', '0.09419'], 'tests the computation of the pair-additive extension against a Taylor exponential of the same generator; cannot see a three-body term'],
  ['conformance.unify.rca_n_walker.s1_3', ['2.20e-17', '3.35e-16'], 'consistency of the assumed pair-sum with itself at occupancy three'],
  ['conformance.unify.rca_collective1.s1_2', [], 'the occupation fold is a quotient on a symmetric product state, not a choice of statistics'],
  ['conformance.unify.rca_collective1.s0', ['3.41e-13'], 'report gives no L or beats; said again in papers.iv.s2_3 without a repeats link'],
  ['conformance.unify.rca_collective1.s3_2', ['31,008', '2,097,152', '187,056'], 'a count of state sizes only'],
  ['conformance.unify.rca_collective1.s1', ['8.338'], 'two beats, three walkers'],
  ['conformance.unify.rca_contact_tier.s0', ['0.0218073'], 'two distinguishable walkers only, L=4; said again in papers.iv.s4_3'],
  ['conformance.unify.rca_contact_tier.s4_3', [], 'a scope conclusion'],
  ['conformance.unify.rca_contact_tier.s0_2', ['1.44e-17', '9.77e-15'], 'floating-point comparison against a JS referee, not bitwise'],
  ['conformance.unify.rca_cluster.s3_5', [], 'a scope conclusion'],
  ['conformance.unify.rca_cluster.s2_4', ['0.002592', '0.05108'], 'N=3, L=4, under the assumed pair-sum'],
  ['conformance.unify.rca_kernel_bridges.s1', [], 'a reading of 20_encounter_simd.wat; document store'],
  ['conformance.unify.rca_causal_check.s0', [], 'gives no run results; document store'],
  ['conformance.unify.rca_gauge_cone1_obstruction.s3', [], 'document store, no bank row'],
  ['conformance.unify.rca_gauge_cone1.s0_2', [], 'equal-copy sector; G-GC2 missed'],
  ['conformance.unify.word_cost.s7', [], 'argued from the record on the one-body walk'],
  ['conformance.unify.relational_return_algebra1.s2_2', ['5.751e-11', '1.752e-11'], 'two walkers, charges set by hand, L=6; Amendment 1 changed a gate norm'],
  ['conformance.unify.relational_return_algebra1.s2', [], 'two walkers, PAIR_A'],
  ['conformance.unify.relational_return_algebra1.s3_3', [], 'argued, no scaling fit'],
  ['conformance.unify.effective_cone1.s6_2', ['0.7545', '0.7605', '0.79'], 'read under Amendment 2, made after the unamended run was NOT-READ; coupling chosen by hand'],
  ['conformance.crystal.fermion0.s5', [], 'another substrate (toric code, L=12); not evidence about the walk'],
  ['conformance.atomworld.carrier_v2.s12', [], 'another field (a file format); not a premise for the walk\'s cell'],
  ['conformance.water_observatory.rung1.s14', [], 'another field; step 2 says its stake file differs today'],
  ['conformance.water_observatory.rung2_a2.s3_2', [], 'another field; its tie to A9 as limit is disputed'],
  ['conformance.gravity.closure4.s0', [], 'plant (i) came void; a lesson in kind only'],
  ['steelman.l55.contacts_24_amplitudes', [], 'the contact generator is a chosen encounter model; U = F + J B checked only numerically at L=6'],
  ['steelman.l83.finite_density_owed', [], 'an open question: nothing reads it'],
  ['steelman.l45.copies_mod_three', [], 'reading the three classes as families is an identification'],
  ['steelman.l50.closure_iff', [], 'linear state descriptions only; nothing shows the walk meets the hypotheses'],
  ['steelman.l75.thirds_whole_kept_reader', [], 'compares kept and fresh only; pi/12 per frame is assigned'],
  ['credits.2026_12.none_integrable_occ3', [], 'a narrow search; who searched and how is not on record'],
];
const expOf = (id) => id.replace(/\.s\d+(_\d+)?$/, '');
for (const [id, nums, limit] of RECORDS) {
  const what = 'study record'; const d = rec.get(id); const lim = [limit]; let standing = 'taken as generated'; const why = [];
  if (!d) { add(id, what, 'record is in a store', 'code', 'NOT FOUND in holon, holon-documents or forward stores'); stand.push({ ref: id, what, standing: 'missing', why: 'no record with this id in any store searched', limit: '' }); continue; }
  const f = where.get(id);
  add(id, what, 'record is in a store', 'code', `${f.store}; kind ${d.kind}, strength ${d.strength}, held ${d.held}`);
  const ck = checker.get(id) || 'not listed by the checker';
  add(id, what, 'holds under study.py check', 'code', ck);
  if (ck.startsWith('fails')) { standing = 'unsound'; why.push('the checker fails it'); } else if (ck.startsWith('pending')) lim.push(`checker: ${ck}`);
  // grounds
  let nd = 0, bad = 0;
  for (const g of d.grounds || []) {
    if (g.ref?.file) { nd++; const r = digestCheck(g.ref.file.value); add(id, what, `ground digest (${g.role})`, 'code', r.text); if (r.ok === false) { bad++; standing = r.changed ? 'changed' : (r.missing ? 'missing' : 'changed'); why.push(r.text); } }
    if (g.ref?.place) { const r = placeCheck(g.ref.place); add(id, what, `ground place (${g.role})`, 'code', r.text); if (!r.ok) { standing = 'missing'; why.push(r.text); } }
  }
  // comparisons
  const cs = comparisons.get(id) || [];
  if (!cs.length) add(id, what, 'comparison (sealed, match)', 'code', 'none on record');
  for (const c of cs) {
    add(id, what, 'comparison (sealed, match)', 'code', `${c.clause}: sealed ${typeof c.sealed === 'string' ? c.sealed : JSON.stringify(c.sealed)}, state ${c.state}, match ${c.match ?? '-'} (at most), effect ${c.effect ?? '-'}`);
    if (c.stake?.file) { const r = digestCheck(c.stake.file.value); add(id, what, 'comparison stake digest', 'code', r.text); if (r.ok === false) { lim.push(`stake file of "${c.clause}": ${r.text}`); } }
    const sb = (c.sealed_by || []).map(x => x.place).filter(Boolean);
    if (sb.length === 2) { const anc = sh('git', ['merge-base', '--is-ancestor', sb[0].commit, sb[1].commit]) !== null; add(id, what, 'freeze commit is an ancestor of the result commit', 'code', `${sb[0].commit.slice(0, 8)} (${sb[0].path}) -> ${sb[1].commit.slice(0, 8)}: ${anc ? 'yes' : 'NO'}`); if (!anc) lim.push('rule not an ancestor of the result'); }
    if (c.match && c.match !== 'met') lim.push(`rule "${c.clause}" ${c.match}`);
  }
  // disputes
  const ds = disputed.filter(r => (r.tie || '').split(' | ').map(s => s.trim()).includes(id));
  if (!ds.length) add(id, what, 'on a disputed list', 'code', 'no');
  const seen = new Set();
  for (const r of ds) {
    const parts = r.tie.split(' | '); const isUse = /^[A-Z]\d+[a-z]?$/.test(parts[0]); const key = r.list + r.tie; if (seen.has(key)) continue; seen.add(key);
    add(id, what, 'on a disputed list', 'code', `${r.list}: ${isUse ? 'tie to task ' + parts[0] : 'comparison ' + (parts[2] || '').slice(0, 60)}; second look ${r.second_look || r.which || '-'}; refused again by ${r.refused_again_by || r.readings_refused || '-'}; waits for a person`);
    if (!isUse || /^A9/.test(parts[0])) { standing = standing === 'taken as generated' ? 'disputed' : standing; why.push(`disputed: ${r.tie.slice(0, 90)}`); } else lim.push(`its tie to ${parts[0]} is disputed (not a tie this work uses)`);
  }
  // links
  const ls = links.filter(l => l.from?.record === id || l.to?.record === id);
  const against = ls.filter(l => ['qualifies', 'corrects', 'contradicts'].includes(l.relation));
  add(id, what, 'links (qualifies, corrects, contradicts)', 'code', against.length ? against.map(l => `${l.from.record} ${l.relation} ${l.to.record}`).join('; ') : `none against (${ls.length} links: ${[...new Set(ls.map(l => l.relation))].join(', ') || 'none'})`);
  for (const l of against) if (l.to?.record === id) lim.push(`${l.relation} by ${l.from.record}`);
  // uses
  const us = uses.get(id) || [];
  add(id, what, 'tied to tasks', 'code', us.length ? us.map(u => `${(u.task.match(/GANTT\.md (\S+?):/) || [, u.task.slice(0, 20)])[1]} as ${u.role}`).join(', ') : 'none');
  // experiment
  if (f.store.startsWith('holon')) {
    const ex = expOf(id); const sdir = STORES.find(s => s.name === f.store).dir; const ep = `${sdir}/store/experiments/${ex}.json`;
    if (fs.existsSync(ep)) {
      const e = JSON.parse(fs.readFileSync(ep, 'utf8'));
      add(id, what, 'experiment run again', 'code', e.rerun?.missing ? `no: ${e.rerun.missing}` : JSON.stringify(e.rerun).slice(0, 160));
      const rp = e.report && show('origin/main', e.report); const w = e.report && fs.existsSync(path.join(TREE, e.report)) ? sha(fs.readFileSync(path.join(TREE, e.report))) : null;
      const ok = e.report_sha256 && (w === e.report_sha256 || (rp && sha(rp) === e.report_sha256));
      add(id, what, 'report digest', 'code', `${e.report}: ${ok ? 'matches' : 'DIFFERS from the store\'s digest'}${w === e.report_sha256 ? ' (worktree)' : ''}`);
      if (!ok) { standing = 'changed'; why.push(`report ${e.report} differs from the digest the store holds`); }
    } else add(id, what, 'experiment run again', 'code', `no experiment file ${ex}.json`);
    const b = bank.get(ex); add(id, what, 'bank row', 'code', b ? `${b.has} of 7; sealed ${b.sealed}; numbers ${b.numbers}; rerun ${b.rerun}` : 'no bank row');
    if (b && b.sealed !== 'yes' && d.strength === 'measured') lim.push('no plan sealed before the read (unsealed number)');
    const se = sealed.get(ex) || [];
    for (const s of se) { const anc = sh('git', ['merge-base', '--is-ancestor', s.plan_commit, s.report_commit]) !== null && s.plan_commit !== s.report_commit; add(id, what, 'plan frozen before the report (git ancestry)', 'code', `${s.plan} ${s.plan_commit.slice(0, 8)} -> report ${s.report_commit.slice(0, 8)}: ${anc ? 'yes' : 'NO'}`); if (!anc) lim.push(`${s.plan} was not frozen before the report`); }
    for (const n of nums) {
      const t = (traced.get(ex) || []).filter(r => r.number === n || r.number === n.replace(/,/g, ''));
      const res = !t.length ? 'not looked for by the tracer' : t.map(r => r.how === 'not found' ? 'NOT FOUND in a kept file' : `${r.reach === 'named' ? 'found' : 'found only ' + r.reach} in ${r.file} ${r.at}`).join('; ');
      add(id, what, `number ${n} in a kept file (traced.tsv)`, 'code', res);
      if (/NOT FOUND|only beside|not looked/.test(res) && !/found in /.test(res)) lim.push(`${n}: ${res.replace(/ in conformance\S+ line \d+/, '')}`);
      for (const r of t.filter(r => r.reach === 'named' && r.file)) { const p = path.join(TREE, r.file); const ln = fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n')[+r.at.replace('line ', '') - 1] || '' : null; add(id, what, `kept file still holds ${n}`, 'code', ln === null ? `${r.file} MISSING` : (ln.includes(r.as) ? `${r.file} ${r.at} holds ${r.as}` : `${r.file} ${r.at} does NOT hold ${r.as}`)); }
    }
  }
  if (standing === 'taken as generated') why.push('exists where named; code checks found nothing against it; content not re-checked');
  stand.push({ ref: id, what, standing, why: [...new Set(why)].join('; '), limit: lim.filter(Boolean).join('; ') });
}

// ---------- 2. proofs ----------
const rootImports = (commit) => {
  const seenM = new Set(); const q = ['CIRISHolon'];
  while (q.length) { const m = q.pop(); if (seenM.has(m)) continue; seenM.add(m); const L = linesAt(commit, `lean/${m.replace(/\./g, '/')}.lean`); if (!L) continue; for (const l of L) { const x = l.match(/^import\s+(CIRISHolon\S*)/); if (x) q.push(x[1]); } }
  return seenM;
};
const reachMain = rootImports('origin/main'), reachHead = rootImports('WORK');
const audit = (linesAt('origin/main', 'lean/Audit/AxiomAudit.lean') || []).join('\n');
// the last Lean build CI ran on main
let ci = 'not asked (NO_GH)';
const lastLean = (git('log', '-1', '--format=%H', 'origin/main', '--', 'lean/') || '').trim();
let ciOK = null;
if (!process.env.NO_GH) {
  const out = sh('gh', ['run', 'list', '--workflow', 'verify.yml', '--branch', 'main', '--limit', '60', '--json', 'headSha,databaseId,createdAt']);
  ci = 'gh gave no answer'; ciOK = false;
  if (out) for (const r of JSON.parse(out).reverse()) {
    if (sh('git', ['merge-base', '--is-ancestor', lastLean, r.headSha]) === null) continue;
    const jobs = sh('gh', ['run', 'view', String(r.databaseId), '--json', 'jobs', '-q', '.jobs[] | "\\(.name)=\\(.conclusion)"']) || '';
    const lean = (jobs.split('\n').find(l => /Lean/.test(l)) || '').split('=')[1];
    if (lean === 'success') { ci = `verify run ${r.databaseId} at ${r.headSha.slice(0, 8)} (${r.createdAt}): job "Object contract (Lean)" success; last change to lean/ on main is ${lastLean.slice(0, 8)}, an ancestor of it`; ciOK = true; break; }
    ci = `first run at or after ${lastLean.slice(0, 8)}: ${r.headSha.slice(0, 8)} Lean job ${lean || 'absent'}`;
  }
}
// [file, [[line, name], ...], commit cited, what step 2 said is carried as hypothesis (reading)]
const PROOFS = [
  ['ContactDensity', [[15, 'gather_offsets'], [24, 'even_box_wrap'], [33, 'collective_square'], [55, 'collective_contact'], [71, 'contact_phase'], [87, 'conserved_iff'], [103, 'triple'], [105, 'triple_invisible']], MAIN, 'pair-additive sum of generators (not the ordered pulse product), labelled family Fin n, one word charge, J and M supplied as hypotheses; triple_invisible is arithmetic only'],
  ['ContactEndToEnd', [[12, 'SpinPair'], [13, 'Ports'], [15, 'port_count'], [43, 'replay'], [64, 'pole_iff_ports'], [89, 'forced_solve']], MAIN, 'two walkers at fixed total momentum, away from free poles; U = F + J B and the resolvent laws are hypotheses'],
  ['CollectiveResponse', [[12, 'orbit_norm'], [30, 'reverse_weight'], [35, 'lifted_power'], [42, 'lifted_pulse'], [49, 'incidence'], [54, 'contact_hermitian'], [60, 'single_crossing'], [68, 'orbit_step']], MAIN, 'the intertwining L U = V L and label-symmetric rows are hypotheses; not shown for the walk\'s contact'],
  ['ClusterResponse', [[26, 'thinning'], [45, 'linked'], [69, 'tail_bound'], [82, 'first_pulse']], MAIN, 'independent labelled spectators assumed'],
  ['PairReturn', [[9, 'return_length'], [27, 'weighted_rows']], MAIN, 'combinatorics; nothing about the state space'],
  ['FinalThree', [[43, 'finite_density_scale']], MAIN, 'assumes encounters add; defines no state'],
  ['RelationalEndToEnd', [[32, 'six_pulse_geometry'], [45, 'interior_strata'], [56, 'interior_exhaustive'], [125, 'frame_boundary_schedule_one_class'], [144, 'stationary_mixing_requires_distinct_reductions'], [222, 'relational_closure_witness'], [241, 'relational_not_closed'], [251, 'closure_iff'], [519, 'RELATIONAL_RETURN_ALGEBRA_01'], [538, 'EffectiveCone'], [551, 'MicroscopicFoundation'], [566, 'microscopic_foundation'], [588, 'rca_end_to_end']], MAIN, 'P, Q, T, the return algebra and the cone are hypotheses; the joint walk is a free variable'],
  ['StraightLine', [[184, 'Site'], [207, 'Spin'], [410, 'Step1'], [1100, 'Word'], [1106, 'Allowed'], [1133, 'sixteen_words']], MAIN, 'one-walker amplitude; the word is a label with charges, not a tensor factor of a cell'],
  ['Tower', [[263, 'sixteen']], MAIN, 'restates sixteen_words'],
  ['ForcedThree', [[67, 'three_copies'], [78, 'classPlace'], [81, 'step_three_keeps_class'], [88, 'step_three_is_the_walk_on_a_class'], [95, 'classPlace_injective'], [106, 'every_site_in_a_class'], [118, 'kick_proportional_is_turn']], MAIN, 'turns add and have period 32; the copy is a class of sites, a place label'],
  ['SixCopies', [[65, 'six_is_three_and_two'], [139, 'class_has_two']], MAIN, ''],
  ['Drive', [[153, 'Site']], MAIN, ''],
  ['Ripples', [[117, 'pauli_cap'], [135, 'pauli_cap_every_k']], MAIN, 'occupation in [0,1] is a HYPOTHESIS; the fermionic bound is not derived'],
  ['Meeting', [[40, 'Pair'], [58, 'product'], [66, 'meet'], [90, 'meet_whole'], [98, 'meet_across_thing'], [106, 'meet_across_partner'], [124, 'meet_back'], [138, 'letGo'], [142, 'let_go_loses']], MAIN, 'two two-level things only; no n-thing whole'],
  ['Antiparticle', [[49, 'SB'], [333, 'dilatedRead'], [338, 'dilatedRead_eq_kraus']], MAIN, 'the reader is a fresh bath traced out each read'],
  ['ReaderWalks', [[30, 'S'], [33, 'span_mul'], [41, 'span_comm'], [48, 'span_commutes_turn'], [54, 'difference_commutes_turn']], MAIN, 'four algebraic hypotheses on P, A; the reader\'s state is three numbers, not in the type; one walker, one reader bit'],
  ['ForceWholeAct', [[88, 'pair_weights_whole'], [94, 'product_pair_weights'], [106, 'outcomeWeight'], [115, 'act_whole'], [140, 'miss_pos'], [191, 'never_exactly_one']], MAIN, 'the product rule is taken from the record\'s reads, not derived'],
  ['Contact', [[88, 'beat_contracts'], [139, 'kept_iff'], [151, 'pair_kept_iff']], MAIN, 'two independent one-thing statements; no joint state'],
  ['ReadStack', [[37, 'turn_step'], [50, 'kept_stack'], [55, 'kept_three_thirds'], [66, 'fresh_two'], [71, 'fresh_three_thirds']], CITED, 'reader bit starts in |0>, coupling a turn about A x sigma_x with A^2 = 1; one reader bit outside any occupancy count'],
  ['KeptLeak', [[52, 'leak_drops_P'], [135, 'kept_fixed'], [150, 'forced_charges'], [163, 'kept_WQ_neg']], CITED, 'the kept carrier of HAND1_AMEND1; one walker\'s beat'],
  ['KeptMixing', [[null, 'kept_no_difference']], CITED, 'one walker; read at its header only by step 2'],
  ['ReadEntropy', [[null, 'pairHeld_eq'], [null, 'shared_eq']], CITED, 'read for its header only'],
  ['SixSpin', [[null, 'kept_factor'], [null, 'secular_det'], [null, 'cluster_form'], [null, 'read_keeps_trace'], [null, 'kept_le_fidelity']], MAIN, 'not relied on'],
];
// statements read in this pass on 2026-12-18 (reading, not code): the declaration's text at the cited line agrees with step 2's summary
const SPOT = { ContactDensity: 'triple, triple_invisible and the file header (lines 1-5, 100-108)', Ripples: 'pauli_cap (112-121): 0 <= d <= 1 are hypotheses hd0, hd1', ForcedThree: 'three_copies (64-71): AddsAngles and Period32 are hypotheses', RelationalEndToEnd: 'closure_iff (251-256): P + Q = id and P Q = 0 are hypotheses', ContactEndToEnd: 'SpinPair, Ports, port_count (12-16)', ReaderWalks: 'S and span_mul (29-33): four hypotheses on P, A', ReadStack: 'kept_three_thirds (54-57), fresh_three_thirds (70-73)', StraightLine: 'Allowed (1106), sixteen_words (1133, by decide)' };
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
for (const [file, decls, commit, carried] of PROOFS) {
  const p = `lean/CIRISHolon/${file}.lean`; const what = 'proof'; const ref = `${p} at ${commit.slice(0, 8)}`; let standing = 'sound with a limit'; const why = [], lim = [];
  const L = linesAt(commit, p);
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${p} is not in ${commit.slice(0, 8)}`, limit: '' }); continue; }
  let off = 0, miss = 0; const found = [];
  for (const [line, name] of decls) {
    const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean);
    if (!hits.length) { miss++; found.push(`${name}: NOT FOUND`); continue; }
    if (line === null) { found.push(`${name}@${hits[0]}`); continue; }
    const best = hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a);
    if (best === line) found.push(`${name}@${line}`); else { off++; found.push(`${name} cited ${line}, is at ${best}`); }
  }
  add(ref, what, 'each declaration exists at the cited line', 'code', `${decls.length - miss - off} of ${decls.length} exact${off ? `, ${off} at another line` : ''}${miss ? `, ${miss} NOT FOUND` : ''}: ${found.join(', ')}`);
  if (miss) { standing = 'missing'; why.push(`${miss} declaration(s) not found`); }
  if (off) lim.push('some line numbers differ from those cited (declaration found in the file)');
  const m = show('origin/main', p), w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null;
  const onMain = !!m, same = m && w && sha(m) === sha(w);
  add(ref, what, 'file is on origin/main, same bytes as the worktree', 'code', onMain ? (same ? `yes, identical (sha256 ${sha(m).slice(0, 12)})` : 'on origin/main but DIFFERS from the worktree') : 'NOT on origin/main (branch only)');
  const mod = `CIRISHolon.${file}`; const rm = reachMain.has(mod), rh = reachHead.has(mod);
  add(ref, what, 'reachable from the root import list (the default lake target)', 'code', `origin/main: ${rm ? 'yes' : 'NO'}; worktree: ${rh ? 'yes' : 'NO'}`);
  const txt = L.join('\n'); const code = txt.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
  const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
  add(ref, what, 'no sorry, admit, native_decide or axiom declaration (grep, comments stripped)', 'code', `sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}; #print axioms lines ${(txt.match(/#print axioms/g) || []).length}; named in Audit/AxiomAudit.lean: ${audit.includes(mod) ? 'yes' : 'no'}`);
  if (sorry || ax || adm) { standing = 'unsound'; why.push(`sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}`); }
  add(ref, what, 'CI built it (lake build of the default target)', 'code', onMain && rm ? ci : 'no: outside the build CI ran on main');
  add(ref, what, 'hypotheses and conclusion as step 2 read them', 'reading', `${SPOT[file] ? 'read here: ' + SPOT[file] + ', agrees with step 2; the rest' : 'the file'} not re-read, taken from step 2; carried as hypotheses per step 2: ${carried || 'none noted'}`);
  if (standing === 'sound with a limit') {
    if (!onMain || !rm) { standing = 'unchecked'; why.push(`a draft no checker has run: ${!onMain ? 'not on origin/main' : 'on origin/main but imported by nothing the root imports'}; Lean is not installed here`); }
    else if (ciOK === false || ciOK === null) { standing = 'taken as generated'; why.push('on origin/main inside the default target; the CI build result was not confirmed in this run'); }
    else why.push('declarations exist where cited; on origin/main inside the default target; CI\'s Lean job passed on a commit holding the last change to lean/; no sorry or axiom by grep');
    lim.push('not elaborated here (Lean is not installed); content taken as generated, not re-checked');
    if (!audit.includes(mod)) lim.push('not named in AxiomAudit: its #print axioms output is not compared to an expected text');
    if (carried) lim.push(`carried, not discharged: ${carried}`);
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 3. documents and registry rows at file:line (evidence files) ----------
// [path, commit ('WORK' = worktree file, 'ABS' = absolute path outside the repo), [[line, regex, tolerance]], limit (reading)]
const DOCS = [
  ['conformance/unify/RCA_N_WALKER_RESULTS.md', MAIN, [[4, /labelled spin-half walkers of the same word charge/, 0], [6, /does not select a statistics sector/, 2], [90, /Pair tests alone cannot establish uniqueness/, 4]], 'the scope sentence (lines 3-7) is not harvested as a statement; figures are for the c54f3b28 replay'],
  ['conformance/unify/RCA_N_WALKER_CHECK.md', MAIN, [[3, /same-charge|labell?ed walkers|pair generators/i, 12]], 'an engineering acceptance list, no chance per outcome'],
  ['conformance/unify/RCA_CONTACT_TIER.md', MAIN, [[3, /distinguishable two-spin/i, 16]], 'engineering acceptance tests'],
  ['conformance/unify/RCA_CONTACT_TIER_RESULTS.md', MAIN, [[96, /many-body state/i, 10]], 'against a JS referee, not bitwise'],
  ['conformance/unify/RCA_KERNEL_BRIDGES.md', MAIN, [[6, /labelled same-charge walkers/i, 2], [50, /Recover the contact/, 0], [56, /single-particle amplitudes does not define it/i, 0]], 'a plan document'],
  ['conformance/unify/RCA_COLLECTIVE1_RESULTS.md', MAIN, [[35, /does not impose new particle statistics/i, 3], [127, /31,008/, 3]], 'read by step 2 at grep lines only'],
  ['conformance/unify/RCA_CLUSTER_RESULTS.md', MAIN, [[50, /labelled and have the same contact charge/i, 4]], ''],
  ['conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md', MAIN, [[15, /rigid common translation/, 1], [17, /does not mix its three copy channels/, 1], [166, /Theorem 2/, 1], [1097, /many-body representation must be specified/i, 6], [1799, /density .*1\/8.* experimental choice/, 1], [4624, /Spin.*statistics/, 1]], 'an outside audit as supplied, in neither harvested store; its blueprints are proposals, not run; read at the cited lines only (5,474 lines)'],
  ['conformance/gravity/MISFITS.md', 'WORK', [[15, /M-PLANT-SECTOR/, 0], [30, /M-NONBIJECTIVE-STEP/, 0], [41, /M-FOREIGN-DOMAIN-CORROBORATION/, 0], [61, /M-VALIDATED-NOT-WIRED/, 0], [69, /M-SCREEN-SCOPE-UNSTATED/, 0], [70, /M-STALE-STANDING-VIEW/, 0], [73, /M-CONTROL-CANNOT-FAIL/, 0], [88, /M-INSTRUMENT-NOT-THE-STATEMENT/, 0], [91, /M-ABSENCE-CLAIMED-OF-A-STRUCTURE/, 0], [94, /M-SPINE-UNREAD/, 0], [95, /M-REGIME/, 0], [96, /M-LONE-READ-FOR-A-JOINT/, 0], [97, /M-READER-LEFT-OUT/, 0], [98, /M-JOINT-NOT-MEASURED/, 0]], 'registry rows; every application of a row to A9a is step 2\'s reader\'s own, unreviewed'],
  ['conformance/unify/END_TO_END_AUDIT_M4.md', 'WORK', [[10, /owed|hypothes/i, 20], [286, /statistics/i, 40]], 'a page awaiting the research lead\'s ruling; not on origin/main'],
  ['study/forward/GANTT_REEVALUATION.md', 'WORK', [[10, /\*\*A9\*\*.*not started/, 0]], 'forward draft of 2026-12-18, unreviewed'],
  ['study/forward/WEAK_LINKS.md', 'WORK', [[50, /A9a/, 3], [60, /finite_density_owed|finite-density/i, 20]], 'readers\' proposals; not records and not rulings'],
  ['study/forward/weak_links.json', 'WORK', [[null, /steelman\.l83\.finite_density_owed/, 0]], ''],
  ['GANTT.md', 'WORK', [[126, /A9a.*Fix the local state space/, 0], [127, /A9b.*A9a.*Derive the encounter/, 0]], 'the task rows; not on origin/main in this form'],
  ['STEELMAN.md', MAIN, [[89, /The reader is another part of the joint walk/, 0]], 'no claim record for line 89'],
  ['study/forward/unify.hand_carrier1.line_c2/NEEDS_ANOTHER_LOOK.tsv', 'WORK', [[null, /f0_holds_lambda3/, 0]], 'names no record this question rests on'],
  ['conformance/unify/rca_gauge_cone1/contact.out', MAIN, [[49, /4\.518280359883027e-16/, 0], [50, /0\.09419454358300793/, 0]], 'the kept file behind rca_n_walker.s4'],
  [`${STUDY}/harness/lessons.json`, 'ABS', [[null, /condition-dropped/, 0], [null, /silence-told-as-absence/, 0]], 'harness lessons, read whole by step 2'],
  [`${STUDY}/fields/nature/holon/brief/README.md`, 'ABS', [[50, /lesson|bank/i, 34]], 'written from the harvest at fd430a56'],
  [`${STUDY}/fields/nature/holon/brief/M4/A9.md`, 'ABS', [[null, /rca_n_walker\.s4/, 0], [null, /closure4/, 0]], 'the brief is for the undivided A9; no brief for A9a or A9b'],
  ['/Users/macmini/CIRISHolon-wt/GANTT_PATH_AUDIT.md', 'ABS', [[15, /A9a/, 5]], 'outside the repo tree; unreviewed; rules nothing'],
];
for (const [p, commit, checks, limit] of DOCS) {
  const what = 'evidence file'; const tag = commit === 'ABS' ? p : `${p} at ${commit === 'WORK' ? 'the worktree (HEAD ' + HEAD.slice(0, 8) + ')' : commit.slice(0, 8)}`;
  const L = commit === 'ABS' ? (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n') : null) : linesAt(commit, p);
  if (!L) { add(tag, what, 'file exists where named', 'code', 'MISSING'); stand.push({ ref: tag, what, standing: 'missing', why: 'not found where named', limit }); continue; }
  let bad = 0; const res = [];
  for (const [line, re, tol] of checks) {
    let at = 0;
    if (line === null) at = L.findIndex(l => re.test(l)) + 1; else for (let k = 0; k <= tol && !at; k++) for (const i of [line + k, line - k]) if (i >= 1 && i <= L.length && re.test(L[i - 1])) { at = i; break; }
    if (!at) { bad++; res.push(`${re.source.slice(0, 40)}: NOT at ${line ?? 'any line'}`); } else res.push(`${re.source.slice(0, 40)} @${at}${line && at !== line ? ` (cited ${line})` : ''}`);
  }
  add(tag, what, 'the cited words are at the cited lines', 'code', `${L.length} lines; ${checks.length - bad} of ${checks.length} found: ${res.join('; ')}`);
  let st = 'taken as generated', why = 'exists where named with the cited words; content not re-checked';
  if (commit !== 'ABS') {
    const m = show('origin/main', p), w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null;
    add(tag, what, 'on origin/main and in the worktree', 'code', `origin/main: ${m ? 'yes' : 'no'}; worktree: ${w ? 'yes' : 'no'}; ${m && w ? (sha(m) === sha(w) ? 'identical' : 'DIFFER (changed on the branch)') : ''}`);
    const fj = [...filesIdx.values()].filter(e => (e.at || e.path) === p);
    if (fj.length) { const ds = fj.map(e => e.digest.replace('sha-256:', '')); const ok = ds.includes(w && sha(w)) || ds.includes(m && sha(m)); add(tag, what, 'digest in the store\'s files.jsonl', 'code', ok ? `matches (the store holds ${fj.length} version${fj.length > 1 ? 's' : ''} of it)` : 'DIFFERS from every version the store holds'); if (!ok) { st = 'changed'; why = 'the file differs from the digest the store holds'; } }
    else add(tag, what, 'digest in the store\'s files.jsonl', 'code', 'not in either store (not harvested)');
  }
  if (bad) { st = 'changed'; why = `${bad} cited passage(s) not at the cited line`; }
  stand.push({ ref: tag, what, standing: st, why, limit });
}
// the commit that makes the relational misfits required rows
{
  const ref = 'commit 42f53a55 (the three relational misfits as required rows of every stake)'; const what = 'evidence file';
  const full = (git('rev-parse', '42f53a55') || '').trim(); const inHead = full && sh('git', ['merge-base', '--is-ancestor', full, 'HEAD']) !== null;
  const br = (git('branch', '-a', '--contains', full || 'x') || '').split('\n').map(s => s.replace(/^[*+ ]+/, '').trim()).filter(Boolean);
  add(ref, what, 'commit exists; in this worktree\'s HEAD', 'code', full ? `${full}; ancestor of HEAD: ${inHead ? 'yes' : 'NO'}; on: ${br.join(', ')}; ${(git('log', '-1', '--format=%cI %s', full) || '').trim()}` : 'NOT FOUND');
  const was = (show(MAIN, 'conformance/gravity/MISFITS.md') || '').toString().match(/M-LONE-READ-FOR-A-JOINT|M-READER-LEFT-OUT|M-JOINT-NOT-MEASURED/g);
  add(ref, what, 'the three rows at fd430a56 (the harvest\'s commit)', 'code', `${was ? was.length : 0} of 3 present there: added after the harvest`);
  stand.push({ ref, what, standing: full ? 'taken as generated' : 'missing', why: full ? 'the commit exists where step 2 said' : 'no such commit', limit: inHead ? '' : 'not in this worktree\'s HEAD: the rule that every stake carries the three rows is not in the tree this work commits to; the rows themselves are (MISFITS.md:96-98)' });
}
{
  const ref = 'CIRISOntology Core/Third.lean (pairwise_blind_to_parity, third_sees_parity)'; const what = 'proof';
  const c = ['/Users/macmini/CIRISOntology', '/Users/macmini/CIRISHolon-wt/../CIRISOntology'].find(p => fs.existsSync(p));
  add(ref, what, 'file exists', 'code', c ? `repository at ${c}` : 'no CIRISOntology checkout found on this machine');
  stand.push({ ref, what, standing: 'unchecked', why: 'cited by MISFITS.md:98 from another repository that is not on this machine', limit: 'the parallel to triple_invisible rests on the registry row\'s wording only' });
}

// ---------- 4. results already read: freeze before run, the repository's own audit, instruments ----------
const RESULTS = [
  ['RELATIONAL-RETURN-ALGEBRA-1', 'conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md', 'conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md', 'two walkers, charges set by hand; G-RRA2 and G-RRA3 comparisons are on the disputed list'],
  ['EFFECTIVE-CONE-1', 'conformance/unify/EFFECTIVE_CONE1_STAKE.md', 'conformance/unify/EFFECTIVE_CONE1_RESULTS.md', 'the 0.79% read is under Amendment 2, made after a look'],
  ['FERMION-0', 'conformance/crystal/FERMION0_PREREG.md', 'conformance/crystal/FERMION0_RESULTS.md', 'another substrate'],
  ['RCA-N-WALKER', 'conformance/unify/RCA_N_WALKER_CHECK.md', 'conformance/unify/RCA_N_WALKER_RESULTS.md', 'an engineering check list, not a stake with chances'],
  ['RCA-CONTACT-TIER', 'conformance/unify/RCA_CONTACT_TIER.md', 'conformance/unify/RCA_CONTACT_TIER_RESULTS.md', 'an engineering check list, not a stake with chances'],
];
for (const [name, stake, report, limit] of RESULTS) {
  const what = 'result'; const ref = `${name} (${report})`; const lim = [limit]; let standing = 'taken as generated'; const why = [];
  const first = (p) => (git('log', '--diff-filter=A', '--format=%H %cI', 'origin/main', '--', p) || '').trim().split('\n').pop();
  const fs1 = first(stake), fr = first(report);
  if (!fs1 || !fr) { add(ref, what, 'stake and report are on origin/main', 'code', `stake: ${fs1 || 'MISSING'}; report: ${fr || 'MISSING'}`); stand.push({ ref, what, standing: 'missing', why: 'stake or report not found in origin/main history', limit }); continue; }
  const [sc, sd] = fs1.split(' '), [rc, rd] = fr.split(' ');
  const anc = sc !== rc && sh('git', ['merge-base', '--is-ancestor', sc, rc]) !== null;
  add(ref, what, 'stake first committed in an ancestor of the report\'s first commit', 'code', `${stake} ${sc.slice(0, 8)} (${sd}) -> ${report} ${rc.slice(0, 8)} (${rd}): ${sc === rc ? 'NO, same commit' : anc ? 'yes' : 'NO'}`);
  if (!anc) lim.push('the plan was not committed before the report: unsealed');
  const later = (git('log', '--format=%h %cI', `${rc}..origin/main`, '--', stake) || '').trim().split('\n').filter(Boolean);
  add(ref, what, 'stake changed after the report was first committed', 'code', later.length ? `yes, ${later.length} commit(s): ${later.join(', ')}` : 'no');
  if (later.length) lim.push('the stake file was edited after the report');
  const amend = (git('ls-tree', '--name-only', 'origin/main', path.dirname(stake) + '/') || '').split('\n').filter(f => f.includes(path.basename(stake).replace(/_(STAKE|PREREG|CHECK)?\.md$|\.md$/, '')) && /AMEND/i.test(f));
  add(ref, what, 'amendments on record', 'code', amend.length ? amend.map(a => `${path.basename(a)} first ${first(a).slice(0, 8)}; ${sh('git', ['merge-base', '--is-ancestor', first(a).split(' ')[0], rc]) !== null && first(a).split(' ')[0] !== rc ? 'before the report' : 'WITH OR AFTER the report'}`).join('; ') : 'none found by name');
  const pa = sh('python3', ['-B', 'Audit/prereg_audit.py', stake]);
  const pe = pa === null ? (() => { try { execFileSync('python3', ['-B', 'Audit/prereg_audit.py', stake], { cwd: TREE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { return ((e.stdout || '') + (e.stderr || '')).split('\n').filter(l => l && !/^note:|^\s+M-/.test(l)).slice(0, 4).join(' / ').slice(0, 300); } })() : null;
  add(ref, what, 'python3 -B Audit/prereg_audit.py on the stake', 'code', pa !== null ? `exit 0: ${pa.split('\n').filter(l => l && !/^note:|^\s+M-/.test(l)).slice(-1)[0] || 'no output'}`.slice(0, 300) : `exit nonzero: ${pe}`);
  if (pa === null) lim.push('today\'s prereg audit refuses this file (no witness or misfits lines); whether it predates those rules was not checked');
  const rtxt = (show('origin/main', report) || '').toString();
  const gates = (rtxt.match(/\*\*[GP]-[A-Z0-9]+[^*]*\*\*/g) || []).length;
  add(ref, what, 'gates and planted faults named in the committed report', 'code', `${gates} gate or plant labels in the report text`);
  if (standing === 'taken as generated') why.push('report and stake exist on origin/main; content not re-checked');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.filter(Boolean).join('; ') });
}
// instruments: the kernel a report names by digest
const INSTR = [
  ['engine/kernel/kernel_walkers_simd.wasm', 'conformance/unify/RCA_N_WALKER_RESULTS.md'],
  ['engine/kernel/kernel_walkers_simd.wasm', 'conformance/unify/RCA_CLUSTER_RESULTS.md'],
  ['engine/kernel/kernel_contact_simd.wasm', 'conformance/unify/RCA_CONTACT_TIER_RESULTS.md'],
  ['engine/kernel/kernel_collective_simd.wasm', 'conformance/unify/RCA_COLLECTIVE1_RESULTS.md', 'the report gives the digest as what src_collective_simd/collective.wat builds to, without the file name'],
  ['engine/kernel/kernel_relational_simd.wasm', 'conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md'],
  ['engine/kernel/kernel_relational_simd.wasm', 'conformance/unify/EFFECTIVE_CONE1_RESULTS.md'],
];
const histCache = new Map();
const history = (k) => { if (!histCache.has(k)) histCache.set(k, (git('log', '--format=%H %cI', 'origin/main', '--', k) || '').trim().split('\n').filter(Boolean).map(l => { const [c, d] = l.split(' '); const b = show(c, k); return { c, d, sha: b ? sha(b) : null, n: b ? b.length : 0 }; })); return histCache.get(k); };
for (const [k, report, viaWat] of INSTR) {
  const what = 'instrument'; const ref = `${k} as named by ${path.basename(report)}`;
  const txt = (show('origin/main', report) || '').toString(); const base = path.basename(k);
  const named = [...txt.matchAll(/`?([0-9a-f]{64})`?/g)].map(m => m[1]);
  const now = fs.existsSync(path.join(TREE, k)) ? sha(fs.readFileSync(path.join(TREE, k))) : null; const mainB = show('origin/main', k); const onMain = mainB ? sha(mainB) : null;
  add(ref, what, 'kernel file today', 'code', now ? `sha256 ${now} (${fs.statSync(path.join(TREE, k)).size} bytes); origin/main ${onMain === now ? 'identical' : onMain || 'absent'}` : 'MISSING');
  if (viaWat) add(ref, what, 'the report names this kernel', 'reading', viaWat);
  if (!txt.includes(base) && !viaWat) { add(ref, what, 'the report names this kernel', 'code', 'NO'); stand.push({ ref, what, standing: 'unchecked', why: 'the report does not name the kernel', limit: '' }); continue; }
  if (!named.length) { add(ref, what, 'the report names a digest', 'code', `names ${base}, gives NO digest`); stand.push({ ref, what, standing: 'unchecked', why: 'the report names the kernel but no digest, so which build it ran cannot be checked by code', limit: `the kernel today is ${now ? now.slice(0, 12) : 'missing'}` }); continue; }
  const h = history(k); const res = named.map(d => { if (d === now) return `${d.slice(0, 12)}: IS today's kernel`; const at = h.filter(x => x.sha === d); return at.length ? `${d.slice(0, 12)}: not today's kernel; was the kernel at ${at.map(x => x.c.slice(0, 8)).join(', ')}` : `${d.slice(0, 12)}: matches no committed version of ${base} on origin/main (${h.length} versions)`; });
  add(ref, what, 'the digest the report names against the kernel', 'code', res.join('; '));
  const isNow = named.includes(now), was = named.some(d => h.some(x => x.sha === d));
  stand.push({ ref, what, standing: isNow ? 'sound' : (was ? 'changed' : 'changed'), why: isNow ? 'the kernel in the tree is the one the report names' : (was ? 'the kernel was rebuilt since: the digest the report names is an earlier committed version' : 'the digest the report names matches neither today\'s kernel nor any committed version of it'), limit: isNow ? '' : 'the report\'s numbers are from a kernel that is not the one in the tree today; a replay today runs a different binary' });
}

// ---------- 5. arithmetic quoted by step 2 (derivation steps) ----------
{
  const ref = 'arithmetic quoted in step 2\'s returns'; const what = 'derivation'; const C = (n, k) => { let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; };
  const tri = (n) => n * (n - 1) * (n - 2) / 6; const t = [];
  const eq = (name, a, b, kind) => { const ok = typeof a === 'number' && !Number.isInteger(a) ? Math.abs(a - b) < 1e-12 : String(a) === String(b); t.push(ok); add(ref, what, name, 'code', `${ok ? 'agrees' : 'DISAGREES'}: ${a} against ${b} [inputs: ${kind}]`); };
  eq('triple n = n(n-1)(n-2)/6 at n = 0,1,2,3', [0, 1, 2, 3].map(tri).join(','), '0,0,0,1', 'proved (ContactDensity.triple_invisible)');
  eq('modes per cell if spin, copy and word are all modes: 2 x 3 x 16', 2 * 3 * 16, 96, '2 chosen reading of spin, 3 proved (three_copies), 16 proved (sixteen_words); the product is step 2\'s reader\'s own and assumes three independent factors, which no theorem states');
  eq('ports: 6 pulses x 4 spin-pair amplitudes', 6 * 4, 24, 'proved (ContactEndToEnd.port_count)');
  eq('six labelled walkers, even sector L=4: (2 x 8)^6 amplitudes', (2 * 8) ** 6, 16777216, 'measured figure of RCA_N_WALKER_RESULTS; 8 = L^3/8 is this script\'s reading of the even sector');
  eq('labelled count quoted beside 31,008: 2^21', 2 ** 21, 2097152, 'measured figure of RCA_COLLECTIVE1_RESULTS');
  eq('fresh readers, three frames at a third: (cos pi/6)^3', Math.cos(Math.PI / 6) ** 3, 3 * Math.sqrt(3) / 8, 'proved (ReadStack.fresh_three_thirds)');
  eq('fresh readers, weight unwritten (2/3)^3 and written 1 - (2/3)^3', [(2 / 3) ** 3, 1 - (2 / 3) ** 3].map(x => x.toFixed(12)).join(','), [8 / 27, 19 / 27].map(x => x.toFixed(12)).join(','), 'proved (ReadStack.fresh_three_thirds, as the theorem states it)');
  eq('kept reader: cos(2 x 3 x pi/12)', Math.abs(Math.cos(2 * 3 * Math.PI / 12)) < 1e-15 ? 0 : 1, 0, 'proved (ReadStack.kept_three_thirds); pi/12 per frame is assigned');
  eq('state counts at V=2, N=2, d=1 (audit section 1.8): labelled (2V)^N, fermions C(dV,N), bosons C(dV+N-1,N)', [(2 * 2) ** 2, C(2, 2), C(3, 2)].join(','), '16,1,3', 'formulas as the audit states them; chosen example');
  eq('largest occupancy of one cell: fermions d = 96 modes -> at most 96; labelled and bosonic: no cap', C(96, 96), 1, 'follows from the formulas; d = 96 is the reader\'s product above');
  eq('KeptLeak fixed point W(c) = -4c + 4/(9c) at c = 1/3', -4 / 3 + 4 / (9 / 3), 0, 'proved (KeptLeak.kept_fixed)');
  stand.push({ ref, what, standing: t.every(Boolean) ? 'sound with a limit' : 'unsound', why: t.every(Boolean) ? `${t.length} of ${t.length} quoted figures recompute` : `${t.filter(x => !x).length} figure(s) do not recompute`, limit: 'this is arithmetic only; no derivation of the local state is on record to check (nothing is tied to A9a); 96 modes per cell is a reader\'s product, not a theorem; made with the record in view; no review on record' });
}

// ---------- write ----------
const esc = (s) => String(s ?? '').replace(/[\t\n]+/g, ' ');
const out = ['ref\twhat\tcheck\tby\tresult\tstanding\twhy\tlimit'];
for (const s of stand) {
  for (const r of rows.filter(r => r.ref === s.ref)) out.push([r.ref, r.what, r.check, r.by, r.result, '', '', ''].map(esc).join('\t'));
  out.push([s.ref, s.what, '= standing', 'code rule over the rows above; the limit is reading', '', s.standing, s.why, s.limit].map(esc).join('\t'));
}
fs.writeFileSync(path.join(HERE, 'SOUNDNESS.tsv'), out.join('\n') + '\n');
const count = {}; for (const s of stand) count[s.standing] = (count[s.standing] || 0) + 1;
console.log(`HEAD ${HEAD} origin/main ${ORIGIN}${ORIGIN !== MAIN ? ' (NOT the harvest commit ' + MAIN.slice(0, 8) + ')' : ''}`);
console.log(`${stand.length} items, ${rows.length} checks -> ${path.join(HERE, 'SOUNDNESS.tsv')}`);
console.log(JSON.stringify(count));
for (const s of stand) if (!['taken as generated', 'sound with a limit', 'sound'].includes(s.standing)) console.log(`${s.standing.toUpperCase()}\t${s.ref}\t${s.why}`);
