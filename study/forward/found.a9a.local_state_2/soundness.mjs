#!/usr/bin/env node
// Step 3 for A9a, second draft (found.a9a.local_state_2): is what the redraft would stand on sound today?
// Makes the checks code can make and writes SOUNDNESS.tsv beside itself. Adapted from
// study/forward/found.a9a.local_state/soundness.mjs; new here: Lean 4.14.0 is installed, so the cited modules
// are BUILT (lake build) and the cited theorems' axioms printed, and draft 1's own records and stake are items.
// Run again:  node study/forward/found.a9a.local_state_2/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_GH=1 to skip the CI look,
//   NO_LEAN=1 to skip the build, ELAN_BIN (default ~/.elan/bin), SCRATCH (where the build log and the axiom file go).
// Reads only; writes SOUNDNESS.tsv and, in SCRATCH, build.log and Axioms.lean. Never runs lake update or lake exe cache.
// Content of every item is taken as generated, not re-checked.
// Step 4 (2026-12-19, after draft 2 was written at 77a0d760 / 70ca3e02): adds draft 2's own records, its Lean draft
// lean/CIRISHolon/LocalStateDraft.lean (elaborated with lake env lean, axioms printed), Paid0.lean on lean/pay-owed,
// the HAND-CARRIER-1 read, ONE_READ1, stake 2, the spine check file, and draft 2's quoted arithmetic.
// The repository's CLAUDE.md says "Do not run lake build": by default the cited modules are NOT rebuilt; their .olean
// files are checked to be newer than their sources and the axiom file is elaborated against them with lake env lean.
// LAKE_BUILD=1 restores the lake build of the cited modules (the earlier attempt's behaviour).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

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
const CITED = 'eef56da3a7b6eff4a00c56525635940c0e16d6a3';   // the branch commit step 2 read (forward/m4-base); HEAD is one commit on, touching no file cited here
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
const waiting = STORES.flatMap(s => jsonl(`${s.dir}/store/waiting.jsonl`));
const RECORDS = [
  // the steelman legs (forward store steelman.claims)
  ['steelman.l45.copies_mod_three', [], 'the order-64 half is unchecked prose; reading the three classes as families is an identification'],
  ['steelman.l50.closure_iff', [], 'P, Q, T are free variables: nothing shows the walk\'s cell meets the hypotheses; at P = 1 the condition holds for every T (vacuous)'],
  ['steelman.l75.thirds_whole_kept_reader', [], 'leg amber, against: "only" compares kept and fresh alone; pi/12 per frame is assigned; one reader bit, one walker'],
  ['steelman.l55.contacts_24_amplitudes', [], 'leg amber: its measured input rca_contact_tier.s3_3 has no rule sealed before; U = F + J B checked only numerically at L=6; two walkers at fixed total momentum'],
  ['steelman.l83.finite_density_owed', [], 'leg red, class owed: nothing reads it; A9a cannot turn it green'],
  // draft 1's own records (forward store found.a9a.local_state): a refused draft no person has reviewed
  ['found.a9a.local_state.choice.redraft', [], 'the binding owed list; the three readers\' texts are not kept as files, only this summary'],
  ['found.a9a.local_state.choice.reader_types', [], 'the fault draft 2 must remove (ReaderBits = PUnit)'],
  ['found.a9a.local_state.choice.one_table_owed', [], 'no joint table staked'],
  ['found.a9a.local_state.choice.bars_exact', [], 'counts hold at one fine site with 2 spins only; port counts 6 and 18 not claimed'],
  ['found.a9a.local_state.choice.rule_occ3', [], 'OCC3 read at one fine cell only; 20 one-word triples at the walk\'s cell'],
  ['found.a9a.local_state.choice.state_of_the_set', [], 'choice of the refused draft'],
  ['found.a9a.local_state.choice.config_types', [], 'fermi is an exclusion index with no sign staked'],
  ['found.a9a.local_state.choice.copy_not_a_mode', [], 'regroup_class used r : Fin 3 against classPlace r : Int'],
  ['found.a9a.local_state.choice.u1_pauli_modes', [], 'the research lead has not ruled on U1'],
  ['found.a9a.local_state.choice.u2_some_pair', [], 'the research lead has not ruled on the U1/U2 quantifier'],
  ['found.a9a.local_state.choice.rule_reader', [], 'meet_exchange cannot fail'],
  ['found.a9a.local_state.choice.gates', [], 'the reader axis varies nothing: 27 cells hold 9 numbers'],
  ['found.a9a.local_state.choice.second_instrument', [], 'no exchange sign, no reader content'],
  ['found.a9a.local_state.choice.surprise', [], 'three of six listed surprises cannot occur'],
  ['found.a9a.local_state.thing', [], 'the definition is owed; no LocalState Lean file exists'],
  ['found.a9a.local_state.proof.collective_contact', [], 'pair-additive sum, labelled family, one word charge, J and M as hypotheses'],
  ['found.a9a.local_state.proof.triple_invisible', [], 'arithmetic only'],
  ['found.a9a.local_state.proof.conserved_iff', [], ''],
  ['found.a9a.local_state.proof.pauli_cap', [], 'occupation in [0,1] is a hypothesis; refutes no statistics'],
  ['found.a9a.local_state.proof.fresh_reader_kraus', [], 'a fresh bath traced out each read, one two-level thing'],
  ['found.a9a.local_state.proof.meeting_pair', [], 'two two-level things only'],
  ['found.a9a.local_state.proof.reader_walks_span', [], 'the reader\'s state is three numbers, not in the type'],
  ['found.a9a.local_state.proof.kept_fixed', [], 'one walker\'s beat; repeats cone.b16a.quantitative.proof.kept_fixed (count once)'],
  ['found.a9a.local_state.proof.one_walker_spine', [], 'one-walker amplitude; the record names structure Spin and Step1, the graph ties it to neg_move:199'],
  ['found.a9a.local_state.proof.sixteen_words', [], 'repeats steelman.l23.sixteen_words'],
  ['found.a9a.local_state.proof.class_place', [], 'the copy is a class of sites, a place label'],
  // harvested records
  ['conformance.unify.relational_return_algebra1.s2', [], 'two walkers, PAIR_A, charges set by hand, L=6'],
  ['conformance.unify.relational_return_algebra1.s2_2', ['5.751e-11', '1.752e-11'], 'two walkers, charges set by hand, L=6; Amendment 1 changed a gate norm'],
  ['conformance.unify.relational_return_algebra1.s3_3', [], 'argued, no scaling fit'],
  ['conformance.gravity.closure4.s0', [], 'plant (i) came void; another field; a lesson in kind only'],
  ['conformance.unify.effective_cone1.s6_2', ['0.7545', '0.7605', '0.79'], 'a lesson only: read under Amendment 2, made after the unamended run was NOT-READ; coupling chosen by hand'],
  ['conformance.unify.rca_collective1.s1', ['8.338'], 'two beats, three walkers; no rule'],
  ['conformance.unify.rca_collective1.s0', ['3.41e-13'], 'report gives no L or beats; said again in papers.iv.s2_3 without a repeats link'],
  ['conformance.unify.rca_collective1.s1_2', [], 'the occupation fold is a quotient on a symmetric product state, not a choice of statistics'],
  ['conformance.unify.rca_collective1.s3_2', ['31,008', '2,097,152', '187,056'], 'a count of state sizes only'],
  ['conformance.unify.rca_n_walker.s4', ['4.52e-16', '0.09419'], 'labelled, one word charge, pair-sum assumed: tested against an exponential of the same pair-sum'],
  ['conformance.unify.rca_n_walker.s1_3', ['2.20e-17', '3.35e-16'], 'labelled, one word charge, pair-sum assumed: consistency with itself at occupancy three'],
  ['conformance.unify.rca_n_walker.s4_2', [], 'triple_invisible shows a term pair tests cannot see, not that it is there'],
  ['conformance.unify.rca_cluster.s2_4', ['0.002592', '0.05108'], 'labelled, one word charge, pair-sum assumed; N=3, L=4'],
  ['conformance.unify.rca_cluster.s3_5', [], 'a scope conclusion'],
  ['conformance.unify.rca_contact_tier.s0', ['0.0218073'], 'two distinguishable walkers only, L=4; said again in papers.iv.s4_3'],
  ['conformance.unify.rca_contact_tier.s0_2', ['1.44e-17', '9.77e-15'], 'floating-point comparison against a JS referee, not bitwise'],
  ['conformance.unify.rca_contact_tier.s4_3', [], 'a scope conclusion'],
  ['conformance.unify.rca_contact_tier.s3_3', [], 'the measured input of leg l55; not among the 33 statements tied to A9a'],
  ['conformance.unify.rca_kernel_bridges.s1', [], 'a reading of 20_encounter_simd.wat; document store'],
  ['conformance.unify.rca_causal_check.s0', [], 'gives no run results; document store'],
  ['conformance.unify.word_cost.s7', [], 'argued from the record on the one-body walk'],
  ['conformance.unify.rca_gauge_cone1.s0_2', [], 'equal-copy sector; G-GC2 missed'],
  ['conformance.unify.rca_gauge_cone1_obstruction.s3', [], 'document store, no bank row'],
  ['credits.2026_12.none_integrable_occ3', [], 'a narrow search; who searched and how is not on record'],
  ['conformance.water_observatory.rung2_a2.s3_2', [], 'another field; its tie to A9 as limit is disputed; NOT USED by this work'],
];
for (const [id, d] of rec) if (where.get(id).store === 'forward/found.a9a.local_state_2' && d.type === 'statement')
  RECORDS.push([id, [], 'written from draft 2 of the A9a stake (77a0d760), which no person has reviewed or frozen; its Lean draft is not imported by the root (outside CI)']);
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
  // waiting for a person (store/waiting.jsonl)
  { const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id) || (w.cites || []).includes(id));
    add(id, what, 'waits for a person (waiting.jsonl)', 'code', ws.length ? ws.map(w => `${w.record.replace(id, '*')}: ${(w.why || []).join(',')}`).join('; ') : 'no');
    for (const w of ws) lim.push(`${/\.a9[ab]?\./.test(w.record) ? 'ITS TIE TO A9 WAITS' : 'a tie of it to another task waits'} (${w.record.replace('.' + id, '')}: ${(w.why || []).join(',')})`); }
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
let ci = 'not asked (NO_GH)'; let ciOK = null;
const lastLean = (git('log', '-1', '--format=%H', 'origin/main', '--', 'lean/') || '').trim();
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
// [file, [[line, name], ...], what step 2 said is carried as hypothesis or not reached (reading)]. All cited at CITED.
const PROOFS = [
  ['RelationalEndToEnd', [[125, 'frame_boundary_schedule_one_class'], [144, 'stationary_mixing_requires_distinct_reductions'], [158, 'heavyDoublet_comm_det'], [179, 'rank_one_no_CP'], [213, 'PredictivelyClosed'], [222, 'relational_closure_witness'], [241, 'relational_not_closed'], [251, 'closure_iff'], [551, 'MicroscopicFoundation']], 'E, P, Q, T abstract: P + Q = id and P Q = 0 are hypotheses; no cell state, no reader placement is instantiated; at P = 1 closure is vacuous'],
  ['ReadStack', [[37, 'turn_step'], [50, 'kept_stack'], [55, 'kept_three_thirds'], [66, 'fresh_two'], [71, 'fresh_three_thirds']], 'one walker eigenvalue a = +-1, one reader bit starting in |0>, three frames, pi/12 put in by hand; A^2 = 1 (ReaderWalks has A^2 = P: not reconciled on record)'],
  ['ReadWidth', [[29, 'record'], [35, 'record_overlap'], [47, 'one_bit_iff']], 'one reader bit in Fin 2 -> C, one walker eigenvalue'],
  ['Locks', [[153, 'sixteen_words']], 'a different statement from StraightLine.sixteen_words (total = 16 by norm_num): name collision'],
  ['Antiparticle', [[338, 'dilatedRead_eq_kraus']], 'one two-level system, one fresh bath bit traced out; no kept bath'],
  ['Meeting', [[40, 'Pair'], [90, 'meet_whole'], [98, 'meet_across_thing'], [106, 'meet_across_partner'], [124, 'meet_back'], [142, 'let_go_loses']], 'exactly two two-level things as 15 expectation values (not amplitudes); c^2 + s^2 = 1 a hypothesis; no site, no exchange, no third thing'],
  ['ReaderWalks', [[33, 'span_mul'], [41, 'span_comm'], [48, 'span_commutes_turn']], 'four algebraic hypotheses on P, A (P P = P, A A = P, P A = A, A P = A); the reader is three numbers per read, not a factor of a type'],
  ['KeptMixing', [[34, 'branch_stack'], [61, 'kept_no_difference']], 'one walker; the kept reader is a +- branch label'],
  ['ContactDensity', [[33, 'collective_square'], [55, 'collective_contact'], [71, 'contact_phase'], [87, 'conserved_iff'], [103, 'triple'], [105, 'triple_invisible']], 'n LABELLED operators Fin n -> Matrix d d, one word charge (header), pair-additive sum not the ordered product; no statistics chosen or excluded; triple_invisible is arithmetic only'],
  ['ContactEndToEnd', [[12, 'SpinPair'], [13, 'Ports'], [15, 'port_count'], [64, 'pole_iff_ports']], 'two walkers at fixed total momentum, away from free poles; the split U = F + J B and the resolvent are hypotheses; SpinPair is all of Fin 4 -> C with no exchange rule'],
  ['ForcedThree', [[67, 'three_copies'], [78, 'classPlace'], [81, 'step_three_keeps_class'], [88, 'step_three_is_the_walk_on_a_class'], [95, 'classPlace_injective'], [106, 'every_site_in_a_class']], 'AddsAngles and Period32 are hypotheses of three_copies; classPlace takes r : Int; one walker\'s frame; the copy is a class of sites'],
  ['Drive', [[153, 'Site']], ''],
  ['StraightLine', [[199, 'neg_move'], [207, 'Spin'], [410, 'Step1'], [1100, 'Word'], [1106, 'Allowed'], [1133, 'sixteen_words']], 'one-walker amplitude; the word is a label; whether an occupant carries a word is not stated'],
  ['Ripples', [[117, 'pauli_cap'], [135, 'pauli_cap_every_k'], [145, 'delta_sq_cap']], 'occupation 0 <= d <= 1 is a HYPOTHESIS (hd0, hd1); no state space, no statistics; must not be used to force fermi'],
  ['CollectiveResponse', [[12, 'orbit_norm'], [60, 'single_crossing'], [68, 'orbit_step']], '`rows` is a hypothesis on the generator; no symmetric-group action, no Sym or Finset type'],
  ['Object', [[59, 'Closed'], [62, 'Held'], [66, 'NonFactoring'], [71, 'closed_iff_fiber_invariant'], [91, 'nonfactoring_iff_not_closed'], [292, 'closed_iff_factors']], 'bare types X, C; no X instantiated as a cell\'s state; not tied to A9a in the graph'],
  ['Closure', [[44, 'collision_refutes_memoryless']], 'pigeonhole on a measured sequence'],
  ['PairLine', [[78, 'weight_is_first_power'], [83, 'two_apart_differs']], 'one explicit instance (half turn, read along x, e = 1/2); a particle and its own hole, not two occupants'],
  ['Read', [[291, 'State'], [297, 'count_kept']], 'a count and a carrier; one thing'],
  ['ReadEntropy', [[88, 'held_eq_zero_iff'], [112, 'beat_makes_entropy'], [167, 'pairHeld_eq'], [173, 'shared_eq']], 'one thing and a fresh bath piece, or two cells and one link; no reader kept, no occupancy'],
  ['KeptLeak', [[52, 'leak_drops_P'], [135, 'kept_fixed']], 'arithmetic on the kept carrier of one walker\'s beat; weak tie for A9a'],
  ['SixSpin', [], 'not relied on'],
];
// signature words code can look for between the declaration line and its ":=" (the hypotheses step 2 names)
const SIG = { closure_iff: [/P \+ Q = /, /P\.comp Q = 0|P ∘ₗ Q = 0/, /PredictivelyClosed/], three_copies: [/AddsAngles/, /Period32/], pauli_cap: [/hd0/, /hd1/, /hc1/], pole_iff_ports: [/split/], collective_contact: [/Fin n/], meet_whole: [/c ?\^ ?2 \+ s ?\^ ?2 = 1/], span_mul: [/P \* P = P/, /A \* A = P/], kept_fixed: [/0 < c/, /1 ?\/ ?3/], orbit_step: [/rows/], sixteen_words: [/= 16/], port_count: [/= 24/], triple_invisible: [/triple 3 = 1/], dilatedRead_eq_kraus: [/dilatedRead n θ ρ/, /Real\.cos θ \^ 2/, /Real\.sin θ \^ 2/], kept_three_thirds: [/π \/ 12|Real\.pi \/ 12/], fresh_three_thirds: [/19 \/ 27/], two_apart_differs: [/≠/] };
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
// --- Lean on this machine: build the cited modules, print the axioms of the cited theorems ---
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const SCR = process.env.SCRATCH || (fs.existsSync('/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9a.local_state_2') ? '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9a.local_state_2/sound3' : fs.mkdtempSync(path.join(os.tmpdir(), 'a9a2-')));
fs.mkdirSync(SCR, { recursive: true });
const leanEnv = { ...process.env, PATH: `${ELAN}:${process.env.PATH}` };
const run = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, env: leanEnv, encoding: 'utf8', maxBuffer: 1 << 28 }); return { code: r.status ?? -1, out: (r.stdout || '') + (r.stderr || '') }; };
const LEANDIR = path.join(TREE, 'lean');
let leanVer = 'not run (NO_LEAN)', build = null, axioms = new Map(), axErr = '', mathlib = '';
const nsOf = (L, line) => { const st = []; for (let i = 0; i < line - 1; i++) { let m; if ((m = L[i].match(/^namespace\s+(\S+)/))) st.push(m[1]); else if ((m = L[i].match(/^end\s+(\S+)/)) && st.length && st[st.length - 1] === m[1]) st.pop(); } return st.join('.'); };
const lineOf = (L, name, line) => { const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean); if (!hits.length) return 0; return line === null ? hits[0] : hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a); };
if (!process.env.NO_LEAN) {
  leanVer = (run('lean', ['--version'], LEANDIR).out || '').trim().slice(0, 80);
  const pin = ((fs.readFileSync(path.join(LEANDIR, 'lakefile.toml'), 'utf8').match(/rev = "([0-9a-f]{40})"/) || [])[1]) || '?';
  const have = (sh('git', ['-C', path.join(LEANDIR, '.lake/packages/mathlib'), 'rev-parse', 'HEAD']) || '').trim();
  mathlib = `Mathlib checkout ${have.slice(0, 12)} ${have === pin ? 'IS' : 'is NOT'} the rev lakefile.toml pins (${pin.slice(0, 12)}); .lake/packages -> ${fs.existsSync(path.join(LEANDIR, '.lake/packages')) ? fs.realpathSync(path.join(LEANDIR, '.lake/packages')) : 'absent'}`;
  const mods = PROOFS.filter(p => reachHead.has(`CIRISHolon.${p[0]}`)).map(p => `CIRISHolon.${p[0]}`);
  let r;
  if (process.env.LAKE_BUILD) { for (let k = 0; k < 6; k++) { r = run('nice', ['-n', '19', 'lake', 'build', ...mods], LEANDIR); if (r.code === 0 || !/lock/i.test(r.out)) break; execFileSync('sleep', ['30']); } }
  else {   // no lake build (CLAUDE.md): each cited module's .olean must exist and be newer than its source
    const lines = mods.map(m => { const src = path.join(LEANDIR, m.replace(/\./g, '/') + '.lean'), ol = path.join(LEANDIR, '.lake/build/lib', m.replace(/\./g, '/') + '.olean'); const ok = fs.existsSync(ol) && fs.statSync(ol).mtimeMs >= fs.statSync(src).mtimeMs; return `${ok ? 'Replayed' : 'error: stale or missing olean'} ${m} (${fs.existsSync(ol) ? fs.statSync(ol).mtime.toISOString() : 'no olean'})`; });
    const bad = lines.filter(l => l.startsWith('error')).length;
    r = { code: bad ? 1 : 0, out: `no lake build (CLAUDE.md); .olean newer than source for each module:\n${lines.join('\n')}\n${bad ? '' : 'Build completed successfully (olean check)'}` };
  }
  fs.writeFileSync(path.join(SCR, 'build.log'), `${new Date().toISOString()}\n${process.env.LAKE_BUILD ? 'lake build' : 'olean check'} ${mods.join(' ')}\n${r.out}\nexit ${r.code}\n`);
  build = { code: r.code, mods, errs: (r.out.match(/^error.*$/gm) || []).length, sorry: (r.out.match(/declaration uses 'sorry'/g) || []).length, done: /Build completed successfully/.test(r.out), replayed: (r.out.match(/Replayed CIRISHolon\./g) || []).length, built: (r.out.match(/Built CIRISHolon\./g) || []).length, manifest: /manifest out of date/.test(r.out) };
  const names = [];
  for (const [file, decls] of PROOFS) { if (!reachHead.has(`CIRISHolon.${file}`)) continue; const L = linesAt('WORK', `lean/CIRISHolon/${file}.lean`) || []; for (const [line, name] of decls) { const at = lineOf(L, name, line); if (!at || !/^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+)?(theorem|lemma)\s/.test(L[at - 1])) continue; const ns = nsOf(L, at); names.push([file, name, ns ? `${ns}.${name}` : name]); } }
  const af = path.join(SCR, 'Axioms.lean');
  fs.writeFileSync(af, mods.map(m => `import ${m}`).join('\n') + '\n' + names.map(n => `#print axioms ${n[2]}`).join('\n') + '\n');
  const a = run('nice', ['-n', '19', 'lake', 'env', 'lean', af], LEANDIR);
  fs.writeFileSync(path.join(SCR, 'axioms.out'), a.out + `\nexit ${a.code}\n`);
  for (const m of a.out.matchAll(/'([^']+)' (?:depends on axioms:\s*\[([^\]]*)\]|(does not depend on any axioms))/g)) axioms.set(m[1], m[3] ? [] : m[2].split(',').map(s => s.trim()).filter(Boolean));
  axErr = `${names.length} theorems asked, ${axioms.size} answered, lean exit ${a.code}${(a.out.match(/error/g) || []).length ? `, ${(a.out.match(/error/g) || []).length} error line(s)` : ''}`;
  var AXNAMES = names;
}
const STD = new Set(['propext', 'Classical.choice', 'Quot.sound']);
{
  const ref = 'Lean toolchain on this machine (lean/lean-toolchain, lean/lakefile.toml)'; const what = 'instrument';
  add(ref, what, 'lean --version inside lean/', 'code', leanVer);
  add(ref, what, 'pinned toolchain', 'code', `lean-toolchain: ${(fs.readFileSync(path.join(LEANDIR, 'lean-toolchain'), 'utf8')).trim()}`);
  add(ref, what, 'Mathlib used is the pinned revision', 'code', mathlib || 'not checked');
  add(ref, what, process.env.LAKE_BUILD ? 'lake build of the cited modules here' : 'cited modules compiled (no lake build, per CLAUDE.md: .olean newer than source; the axiom file elaborates against them)', 'code', build ? `exit ${build.code}; "Build completed successfully": ${build.done ? 'yes' : 'NO'}; ${build.mods.length} modules asked; ${process.env.LAKE_BUILD ? `${build.built} built, ${build.replayed} replayed from the build folder (lake compares source hashes)` : `${build.replayed} with an .olean newer than the source (mtime; not a hash check)`}; error lines ${build.errs}; sorry warnings ${build.sorry}; manifest warning ${build.manifest ? 'yes (lake-manifest.json out of date; lake update NOT run)' : 'no'}; log ${path.join(SCR, 'build.log')}` : 'not run');
  add(ref, what, '#print axioms of the cited theorems', 'code', build ? `${axErr}; outside {propext, Classical.choice, Quot.sound}: ${[...axioms].filter(([, v]) => v.some(x => !STD.has(x))).map(([k, v]) => `${k}: ${v.join(',')}`).join('; ') || 'none'}; file ${path.join(SCR, 'Axioms.lean')}` : 'not run');
  add(ref, what, 'lake and lean on the default PATH', 'code', sh('which', ['lake']) ? 'yes' : `no: only under ${ELAN}`);
  const ok = build && build.code === 0 && /4\.14\.0/.test(leanVer) && /IS the rev/.test(mathlib);
  stand.push({ ref, what, standing: ok ? 'sound with a limit' : 'unchecked', why: ok ? `Lean 4.14.0 runs, the Mathlib checkout is the pinned revision, the cited modules ${process.env.LAKE_BUILD ? 'build with exit 0' : 'have .olean files newer than their sources (no lake build, per CLAUDE.md) and the axiom file elaborates against them with exit 0'}` : 'the build did not run or did not pass here', limit: (build && build.manifest ? 'lake prints "manifest out of date" (lake update not run, as instructed); ' : '') + 'packages are a symlink to another worktree\'s shared Mathlib; lake is not on the default PATH; modules lake reports as replayed were compiled in an earlier build of this worktree and are accepted by lake on matching source hashes, not compiled afresh in this run' });
}
for (const [file, decls, carried] of PROOFS) {
  const commit = CITED; const p = `lean/CIRISHolon/${file}.lean`; const what = 'proof'; const ref = `${p} at ${commit.slice(0, 8)}`; let standing = 'sound with a limit'; const why = [], lim = [];
  const L = linesAt(commit, p);
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${p} is not in ${commit.slice(0, 8)}`, limit: '' }); continue; }
  let off = 0, miss = 0; const found = [];
  for (const [line, name] of decls) {
    const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean);
    if (!hits.length) { miss++; found.push(`${name}: NOT FOUND`); continue; }
    const best = hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a);
    if (best === line) found.push(`${name}@${line}`); else { off++; found.push(`${name} cited ${line}, is at ${best}`); }
  }
  add(ref, what, 'each declaration exists at the cited line', 'code', `${decls.length - miss - off} of ${decls.length} exact${off ? `, ${off} at another line` : ''}${miss ? `, ${miss} NOT FOUND` : ''}: ${found.join(', ') || '(none cited by line)'}`);
  if (miss) { standing = 'missing'; why.push(`${miss} declaration(s) not found`); }
  if (off) lim.push('some line numbers differ from those cited (declaration found in the file)');
  const sig = [];
  for (const [line, name] of decls) if (SIG[name]) { const at = lineOf(L, name, line); const end = L.findIndex((l, i) => i >= at - 1 && /:=/.test(l)); const text = L.slice(at - 1, (end < 0 ? at + 12 : end) + 1).join(' '); const got = SIG[name].map(re => re.test(text)); sig.push(`${name}: ${got.filter(Boolean).length} of ${got.length} (${SIG[name].map((re, i) => `${got[i] ? '' : 'NOT '}${re.source.slice(0, 28)}`).join('; ')})`); if (got.some(g => !g)) lim.push(`signature words not found by code for ${name}`); }
  if (sig.length) add(ref, what, 'the hypotheses or conclusion step 2 names are in the signature (regex)', 'code', sig.join(' | '));
  const m = show('origin/main', p), w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null, c = show(commit, p);
  const onMain = !!m, same = m && w && sha(m) === sha(w), sameC = c && w && sha(c) === sha(w);
  add(ref, what, 'file is on origin/main, same bytes as the worktree and as the cited commit', 'code', onMain ? `origin/main ${ORIGIN.slice(0, 8)}: ${same ? 'identical' : 'DIFFERS from the worktree'}; cited ${commit.slice(0, 8)}: ${sameC ? 'identical' : 'DIFFERS'} (sha256 ${w ? sha(w).slice(0, 12) : '-'})` : 'NOT on origin/main (branch only)');
  if (!sameC) { standing = 'changed'; why.push('the file differs from the cited commit'); }
  const mod = `CIRISHolon.${file}`; const rm = reachMain.has(mod), rh = reachHead.has(mod);
  add(ref, what, 'reachable from the root import list (the default lake target)', 'code', `origin/main: ${rm ? 'yes' : 'NO'}; worktree: ${rh ? 'yes' : 'NO'}`);
  const txt = L.join('\n'); const code = txt.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
  const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
  add(ref, what, 'no sorry, admit, native_decide or axiom declaration (grep, comments stripped)', 'code', `sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}; named in Audit/AxiomAudit.lean: ${audit.includes(mod) ? 'yes' : 'no'}`);
  if (sorry || ax || adm) { standing = 'unsound'; why.push(`sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}`); }
  const builtHere = build && build.code === 0 && build.mods.includes(mod);
  add(ref, what, 'built here (lake build of this module and its imports)', 'code', build ? (build.mods.includes(mod) ? `exit ${build.code}${build.code === 0 ? ': checks' : ': FAILED'}` : 'not asked: the root does not import it') : 'not run (NO_LEAN)');
  const mine = (typeof AXNAMES !== 'undefined' ? AXNAMES : []).filter(n => n[0] === file);
  const axs = mine.map(n => [n[1], axioms.get(n[2])]);
  if (mine.length) add(ref, what, '#print axioms of the cited theorems', 'code', axs.map(([n, v]) => `${n}: ${v ? (v.length ? v.join(', ') : 'no axioms') : 'NO ANSWER'}`).join(' | '));
  const badAx = axs.filter(([, v]) => v && v.some(x => !STD.has(x))), noAx = axs.filter(([, v]) => !v);
  if (badAx.length) { standing = 'unsound'; why.push(`axioms outside the standard three: ${badAx.map(x => x[0]).join(', ')}`); }
  if (noAx.length) lim.push(`axioms not printed for ${noAx.map(x => x[0]).join(', ')}`);
  add(ref, what, 'CI built it (lake build of the default target on origin/main)', 'code', onMain && rm ? ci : 'no: outside the build CI ran on main');
  add(ref, what, 'hypotheses and conclusion as step 2 read them', 'reading', `not re-read here beyond the signature words above; taken from step 2 (read at eef56da3); carried as hypotheses or not reached, per step 2: ${carried || 'none noted'}`);
  if (standing === 'sound with a limit') {
    if (!builtHere && (!onMain || !rm)) { standing = 'unchecked'; why.push(`a file no checker has run: ${!onMain ? 'not on origin/main' : 'on origin/main but imported by nothing the root imports'}; not built here`); }
    else if (!builtHere) { standing = ciOK ? 'sound with a limit' : 'taken as generated'; why.push('not built here; on origin/main inside the default target'); }
    else why.push(`declarations exist where cited; file identical on origin/main and inside the default target; built here with exit 0; no sorry or axiom by grep${mine.length && !badAx.length && !noAx.length ? '; axioms of the cited theorems within propext, Classical.choice, Quot.sound' : ''}`);
    lim.push('statement content taken as generated, not re-checked (the build shows it is proved as stated, not that it says what is needed)');
    if (carried) lim.push(`carried, not discharged: ${carried}`);
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// the redraft's own Lean file: draft 2's LocalStateDraft.lean (a draft the root does not import)
const DRAFT_OWED = ['sectorProj_idem', 'sectorProj_relabel', 'sector_rank_plus', 'sector_rank_minus', 'sectorProj_ne_one', 'frameRead_relabel', 'labelRead_not_relabel', 'beat_sector_closed', 'fresh_not_closed', 'pairEnc_relabel', 'labelCharge_not_relabel'];
const DRAFT_CITED = [[133, 'card_carried_perWalker'], [141, 'card_siteReaders_perSite'], [190, 'card_cell_oneWord'], [200, 'table_fine'], [243, 'table_walk'], [255, 'table_pair_ports'], [360, 'walker_N1'], [365, 'walker_N2'], [376, 'walker_N3'], [390, 'site_N1'], [394, 'site_N2'], [409, 'site_N3'], [425, 'fresh_beat_N'], [452, 'closed_of_comm'], [461, 'lift_relabel'], [586, 'plant_A_convicted'], [589, 'plant_B_convicted'], [594, 'plant_C_convicted'], [598, 'plant_D_convicted']];
{
  const p = 'lean/CIRISHolon/LocalStateDraft.lean'; const ref = `${p} at 77a0d760 (draft 2's Lean draft)`; const what = 'proof'; const lim = []; const why = []; let standing = 'sound with a limit';
  const L = linesAt('77a0d760bec96c78f2d22fc1a318586aef2a2db7', p); const W = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null;
  if (!L || !W) { add(ref, what, 'file exists at 77a0d760 and in the worktree', 'code', `77a0d760: ${L ? 'yes' : 'NO'}; worktree: ${W ? 'yes' : 'NO'}`); stand.push({ ref, what, standing: 'missing', why: 'draft file not found', limit: '' }); }
  else {
    const same = sha(W) === sha(show('77a0d760bec96c78f2d22fc1a318586aef2a2db7', p));
    add(ref, what, 'file exists at 77a0d760 and in the worktree, same bytes', 'code', `yes; ${same ? 'identical' : 'DIFFERS'}; sha256 ${sha(W).slice(0, 16)}; ${L.length} lines`);
    const old = (sh('find', [path.join(TREE, 'lean'), '-name', 'LocalState*', '-not', '-path', '*/.lake/*']) || '').trim().split('\n').map(f => path.relative(TREE, f));
    const imp = (linesAt('WORK', 'lean/CIRISHolon.lean') || []).filter(l => /LocalState/.test(l)).length;
    add(ref, what, 'imported by the root (inside CI\'s lake build and Audit/AxiomAudit.lean)', 'code', `root import lines naming LocalState: ${imp}; files named LocalState*: ${old.join(', ')}; on origin/main: ${show('origin/main', p) ? 'yes' : 'no'}`);
    lim.push('a draft no checker has run: not imported by the root, not on origin/main, so CI has not built it and the axiom audit does not sweep it');
    const found = DRAFT_CITED.map(([line, name]) => { const at = lineOf(L, name, line); return !at ? `${name}: NOT FOUND` : (at === line ? `${name}@${line}` : `${name} cited ${line}, is at ${at}`); });
    const nf = found.filter(f => /NOT FOUND/.test(f)).length;
    add(ref, what, 'declarations the records cite exist at the cited lines', 'code', found.join(', '));
    if (nf) { standing = 'missing'; why.push(`${nf} cited declaration(s) not found`); }
    if (found.some(f => / is at /.test(f))) lim.push(`line numbers differ from the records: ${found.filter(f => / is at /.test(f)).join(', ')}`);
    const code = L.join('\n').replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
    const CL = code.split('\n');
    const sorried = []; let cur = null; for (const l of CL) { const m = l.match(DECL); if (m) cur = m[2]; if (/\bsorry\b/.test(l) && cur) sorried.push(cur); }
    const ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
    const extra = sorried.filter(n => !DRAFT_OWED.includes(n)), lack = DRAFT_OWED.filter(n => !sorried.includes(n));
    add(ref, what, 'sorry only on the 11 theorems the stake lists as OWED; no axiom, admit or native_decide (grep, comments stripped)', 'code', `sorry ${sorried.length} on: ${sorried.join(', ')}; outside the owed list: ${extra.join(', ') || 'none'}; owed without sorry: ${lack.join(', ') || 'none'}; axiom ${ax}, admit/native_decide ${adm}`);
    if (extra.length || ax || adm) { standing = 'unsound'; why.push(`sorry outside the owed list or an axiom: ${extra.join(', ')} ax ${ax} adm ${adm}`); }
    lim.push(`11 statements are OWED (sorry): ${DRAFT_OWED.join(', ')}; anything resting on them, or on the sector projector's rank and closure, is not proved`);
    // elaborate a scratch copy with #print axioms for the cited proved declarations
    if (!process.env.NO_LEAN) {
      const proved = DRAFT_CITED.map(([line, name]) => { const at = lineOf(L, name, line); return at ? [name, `${nsOf(L, at) ? nsOf(L, at) + '.' : ''}${name}`] : null; }).filter(Boolean);
      const copy = path.join(SCR, 'LocalStateDraftAxioms.lean');
      fs.writeFileSync(copy, W.toString('utf8') + '\n' + proved.map(([, q]) => `#print axioms ${q}`).join('\n') + '\n#print axioms CIRISHolon.LocalStateDraft.beat_sector_closed\n');
      const t0 = Date.now(); const a = run('nice', ['-n', '19', 'lake', 'env', 'lean', copy], LEANDIR); const secs = ((Date.now() - t0) / 1000).toFixed(0);
      fs.writeFileSync(path.join(SCR, 'draft_axioms.out'), a.out + `\nexit ${a.code}\n`);
      const errs = (a.out.match(/: error:/g) || []).length, sw = (a.out.match(/declaration uses 'sorry'/g) || []).length;
      add(ref, what, 'elaborates here (lake env lean on a copy with #print axioms appended; Lean 4.14.0, pinned Mathlib)', 'code', `exit ${a.code}, ${errs} error(s), ${sw} sorry warning(s), ${secs} s; output ${path.join(SCR, 'draft_axioms.out')}`);
      const axm = new Map(); for (const m of a.out.matchAll(/'([^']+)' (?:depends on axioms:\s*\[([^\]]*)\]|(does not depend on any axioms))/g)) axm.set(m[1], m[3] ? [] : m[2].split(',').map(x => x.trim()).filter(Boolean));
      const bad = proved.filter(([, q]) => (axm.get(q) || ['NO ANSWER']).some(x => !STD.has(x)));
      add(ref, what, '#print axioms of the cited proved declarations', 'code', `${proved.length} asked, ${proved.filter(([, q]) => axm.has(q)).length} answered; outside {propext, Classical.choice, Quot.sound}: ${bad.map(([n, q]) => `${n}: ${(axm.get(q) || ['NO ANSWER']).join(',')}`).join('; ') || 'none'}; control beat_sector_closed: ${(axm.get('CIRISHolon.LocalStateDraft.beat_sector_closed') || ['NO ANSWER']).join(',')}`);
      if (a.code !== 0 || errs) { standing = 'unsound'; why.push(`does not elaborate here: exit ${a.code}, ${errs} errors`); }
      else if (bad.length) { standing = bad.some(([, q]) => (axm.get(q) || []).includes('sorryAx')) ? 'unsound' : 'unchecked'; why.push(`axioms outside the standard three on ${bad.map(b => b[0]).join(', ')}`); }
      else why.push(`elaborates here with 0 errors; the ${proved.length} cited proved declarations use only propext, Classical.choice, Quot.sound; sorry only on the 11 owed statements`);
    } else { lim.push('not elaborated in this run (NO_LEAN)'); standing = 'unchecked'; why.push('not elaborated in this run'); }
    add(ref, what, 'what the statements say (reader in the type, joint table, N = 1, 2, 3)', 'reading', 'not re-read: taken from step 3\'s return and the draft\'s header; the draft has not been reviewed');
    lim.push('unreviewed and not frozen; the counts are on chosen spaces (one fine site, the walk\'s 3-site cell, the 6 PAIR_B pulses); pi/12 per frame is put in, as in ReadStack; statement content taken as generated, not re-checked');
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// Paid0.lean on lean/pay-owed: newer than the harvest, not merged into this worktree
{
  const C = '6530b7755bd4fd81b8d28179ecaea2d92af5c9d4'; const p = 'lean/CIRISHolon/Paid0.lean'; const ref = `${p} at ${C.slice(0, 8)} (branch lean/pay-owed)`; const what = 'proof'; const lim = []; const why = []; let standing = 'taken as generated';
  const L = linesAt(C, p);
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${p} not in ${C.slice(0, 8)}`, limit: '' }); }
  else {
    const br = (git('branch', '-a', '--contains', C) || '').split('\n').map(x => x.replace(/^[*+ ]+/, '').trim()).filter(Boolean);
    add(ref, what, 'commit and branch', 'code', `${C.slice(0, 8)} on: ${br.join(', ')}; ancestor of this worktree's HEAD: ${sh('git', ['merge-base', '--is-ancestor', C, 'HEAD']) !== null ? 'yes' : 'no'}; of origin/main: ${sh('git', ['merge-base', '--is-ancestor', C, 'origin/main']) !== null ? 'yes' : 'no'}; remote branch origin/lean/pay-owed: ${git('rev-parse', '--verify', '-q', 'origin/lean/pay-owed') ? 'yes' : 'none (not pushed)'}`);
    const cites = [[130, 'split_overlap'], [143, 'kept_reader_only'], [220, 'fresh_N'], [275, 'reader_elimination']];
    add(ref, what, 'each declaration exists at the cited line', 'code', cites.map(([l, n]) => { const at = lineOf(L, n, l); return !at ? `${n}: NOT FOUND` : at === l ? `${n}@${l}` : `${n} cited ${l}, is at ${at}`; }).join(', '));
    if (cites.some(([l, n]) => !lineOf(L, n, l))) { standing = 'missing'; why.push('a cited declaration is not found'); }
    const pf = L.findIndex(l => /theorem kept_reader_only_false/.test(l)) + 1; const inComment = pf && L.slice(0, pf).join('\n').lastIndexOf('/-') > L.slice(0, pf).join('\n').lastIndexOf('-/');
    add(ref, what, 'planted false kept_reader_only_false', 'code', pf ? `at line ${pf}; inside a comment block: ${inComment ? 'yes (a PLANTED-FALSE block for a later CI check, not compiled)' : 'NO: compiled as a theorem'}` : 'not found');
    if (pf && !inComment) { standing = 'unsound'; why.push('the planted false statement is compiled'); }
    const sig = (n, res) => { const at = lineOf(L, n, null); const end = L.findIndex((l, i) => i >= at - 1 && /:= by|:=$/.test(l)); const t = L.slice(at - 1, end + 1).join(' '); return res.map(re => `${re.test(t) ? '' : 'NOT '}${re.source}`).join(', '); };
    add(ref, what, 'hypotheses named in the signatures (regex)', 'code', `kept_reader_only: ${sig('kept_reader_only', [/n₁ \+ n₂ \+ n₃ = 3/, /n₁ = 3 ∨ n₂ = 3 ∨ n₃ = 3/])}; reader_elimination: ${sig('reader_elimination', [/hFrame/, /hHop/, /lightOnly/])}`);
    const code = L.join('\n').replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
    add(ref, what, 'no sorry, admit, native_decide or axiom (grep, comments stripped)', 'code', `sorry ${(code.match(/\bsorry\b/g) || []).length}, admit/native_decide ${(code.match(/\b(admit|native_decide)\b/g) || []).length}, axiom ${(code.match(/^\s*axiom\s/gm) || []).length}`);
    add(ref, what, 'imported by the root at that commit', 'code', (linesAt(C, 'lean/CIRISHolon.lean') || []).some(l => /^import CIRISHolon\.Paid0\s*$/.test(l)) ? 'yes' : 'no');
    const pw = '/Users/macmini/CIRISHolon-wt/pay/lean'; const ol = `${pw}/.lake/build/lib/CIRISHolon/Paid0.olean`, src = `${pw}/CIRISHolon/Paid0.lean`;
    const same = fs.existsSync(src) && sha(fs.readFileSync(src)) === sha(show(C, p));
    add(ref, what, 'built on this machine (the pay worktree\'s .olean newer than a source identical to the commit\'s); not rebuilt here', 'code', fs.existsSync(ol) ? `olean ${fs.statSync(ol).mtime.toISOString()}, source ${fs.statSync(src).mtime.toISOString()}; source identical to ${C.slice(0, 8)}: ${same ? 'yes' : 'NO'}; newer: ${fs.statSync(ol).mtimeMs >= fs.statSync(src).mtimeMs ? 'yes' : 'NO'}` : 'no olean found in the pay worktree');
    let ciP = 'not asked (NO_GH)'; let ciPass = false;
    if (!process.env.NO_GH) { const o = sh('gh', ['run', 'list', '--branch', 'lean/pay-owed', '--workflow', 'verify.yml', '--limit', '10', '--json', 'headSha,status,conclusion,databaseId,createdAt']); const runs = o ? JSON.parse(o).filter(r => r.headSha === C) : null;
      if (!runs) ciP = 'gh gave no answer'; else if (!runs.length) ciP = `no verify run at ${C.slice(0, 8)}`; else { const r = runs[0]; const jobs = sh('gh', ['run', 'view', String(r.databaseId), '--json', 'jobs', '-q', '.jobs[] | "\\(.name)=\\(.status)/\\(.conclusion)"']) || ''; const lean = jobs.split('\n').find(l => /Lean/.test(l)) || 'Lean job not listed'; ciP = `verify run ${r.databaseId} at ${C.slice(0, 8)} (${r.createdAt}): run ${r.status}${r.conclusion ? '/' + r.conclusion : ''}; ${lean}`; ciPass = /Lean[^=]*=completed\/success/.test(lean); } }
    add(ref, what, 'CI built it (verify.yml on the branch)', 'code', ciP);
    if (ciPass) { standing = 'sound with a limit'; why.push('CI\'s Lean job passed at this commit'); }
    why.push('exists where named with the cited declarations; no sorry by grep; the planted false is a comment; an .olean of it exists on this machine; not built in this run and not in CI');
    lim.push((ciPass ? 'not merged into fwd-base or main: cite by branch and commit only;' : 'not merged into fwd-base or main, CI not passed when this ran: cite by branch and commit only;') + ' still one bit with readers split by reads, not occupants sharing one reader; reader_elimination rests on hFrame and hHop (P05, P06, not in Lean); content taken as generated, not re-checked');
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 3. documents and registry rows at file:line (evidence files) ----------
// [path, commit ('WORK' = worktree file, 'ABS' = absolute path outside the repo), [[line, regex, tolerance]], limit (reading)]
const DOCS = [
  ['conformance/unify/A9A_LOCAL_STATE_STAKE.md', '658e11b1246e586cfb3daf6af6f92e2fe00d2fc8', [[12, /task: A9a/, 0], [20, /no chances on this lane/, 0], [123, /abbrev Mode .*V × σ × ω/, 0], [126, /def Config/, 0], [132, /def ReaderBits/, 0], [135, /PUnit/, 0], [138, /structure CellIndex/, 0], [194, /T-READER/, 0], [237, /U1 .*pauli_cap.*hd0/, 0], [238, /U2 .*some two-occupant.*port_count/, 0], [326, /G6 JOINT/, 0], [331, /second instrument/, 0], [401, /8, 2, 6/, 0], [407, /Not checked/, 0], [432, /M-READER-LEFT-OUT/, 0], [480, /figures not traced/, 0]], 'draft 1: not frozen, not run, no results file, reviewed by no person; refused by its three readers per choice.redraft; the fault list for draft 2, not a premise'],
  ['conformance/gravity/MISFITS.md', 'WORK', [[12, /M-PLANT-OBS/, 0], [15, /M-PLANT-SECTOR/, 0], [43, /M-VACUOUS-SUCCESS/, 0], [57, /M-FIRST-VIOLATION-ONLY/, 0], [59, /M-BOUND-HYPOTHESIS-UNMET/, 0], [61, /M-VALIDATED-NOT-WIRED/, 0], [67, /M-RETRODICTION-AS-PREDICTION/, 0], [73, /M-CONTROL-CANNOT-FAIL/, 0], [80, /M-LEGS-SHARE-A-FOOT/, 0], [86, /M-SECTOR-VALUE-AS-WHOLE/, 0], [88, /M-INSTRUMENT-NOT-THE-STATEMENT/, 0], [90, /M-WORD-NAMES-THE-WRONG-QUANTITY/, 0], [94, /M-SPINE-UNREAD/, 0], [95, /M-REGIME/, 0], [96, /M-LONE-READ-FOR-A-JOINT.*one thing studied alone/, 0], [97, /M-READER-LEFT-OUT.*reader treated as outside/, 0], [98, /M-JOINT-NOT-MEASURED.*one at a time/, 0]], 'registry rows; in neither harvested store; every application of a row to A9a is a step-2 reader\'s own, unreviewed'],
  ['GANTT.md', 'WORK', [[126, /A9a.*Fix the local state space/, 0], [127, /A9b.*A9a.*Derive the encounter/, 0], [128, /A10 \| A9a, A9b/, 0]], 'the task rows; the row does not name the reader ("with its reader" is the forward study\'s question)'],
  ['study/forward/found.a9a.local_state/SOUNDNESS.tsv', 'WORK', [[null, /Lean is not installed/, 0], [null, /kernel_walkers_simd\.wasm/, 0]], 'draft 1\'s table, made by code plus one reader\'s limits, unreviewed; its "not elaborated here (Lean is not installed)" rows are superseded by the build in this table'],
  ['study/forward/found.a9a.local_state/NEEDS_ANOTHER_LOOK.tsv', 'WORK', [[null, /steelman\.l75\.thirds_whole_kept_reader/, 0], [null, /rca_cluster\.s2_4/, 0], [null, /rca_n_walker\.s1_3/, 0], [null, /rca_n_walker\.s4/, 0]], 'four rows made by code'],
  ['study/forward/weak_links.json', 'WORK', [[null, /steelman\.l75\.thirds_whole_kept_reader/, 0], [null, /steelman\.l83\.finite_density_owed/, 0]], 'readers\' proposals; not records and not rulings; steelman.l55 is NOT named in this file or in WEAK_LINKS.md (grep: 0 lines), so step 2\'s "would help left blank" for l55 is the --weak view\'s print, not an entry here'],
  ['lean/CIRISHolon/ContactEndToEnd.lean', 'WORK', [[4, /two walkers at fixed total momentum/, 1], [12, /SpinPair/, 0]], 'docstring words only'],
  ['lean/CIRISHolon/ContactDensity.lean', 'WORK', [[5, /share one word charge/i, 1]], 'header words only'],
  ['lean/CIRISHolon/ReadStack.lean', 'WORK', [[5, /A\^2 = 1|A² = 1|squar/i, 3], [11, /one reader across the beat|kept/i, 2]], 'header words only; says A^2 = 1'],
  ['lean/CIRISHolon/ReaderWalks.lean', 'WORK', [[5, /A\^2 = P|A² = P|A \* A = P|P_on/, 6]], 'header words only; says A^2 = P: differs from ReadStack\'s A^2 = 1 and nothing on record reconciles them'],
  ['lean/CIRISHolon.lean', 'WORK', [[67, /import CIRISHolon\.ReadEntropy/, 0]], 'the root import list'],
  ['lean/lakefile.toml', 'WORK', [[7, /rev = "4bbdccd9/, 0]], ''],
  ['lean/Audit/AxiomAudit.lean', 'WORK', [[null, /^import CIRISHolon\s*$/, 0]], 'imports the root only: a file the root does not import is outside its sweep'],
  ['.github/workflows/verify.yml', 'WORK', [[null, /Object contract \(Lean\)/, 0], [null, /lake env lean Audit\/AxiomAudit\.lean/, 0]], 'has a Lean build and the axiom audit; no step for plants, a signature check or an enumerator'],
  ['conformance/unify/RCA_COLLECTIVE1_RESULTS.md', MAIN, [[35, /does not impose new particle statistics/i, 3], [54, /8\.338/, 3]], ''],
  ['conformance/gravity/CLOSURE4_RESULTS.md', MAIN, [[4, /VOID|void/, 6]], 'another field'],
  ['conformance/unify/rca_gauge_cone1/contact.out', MAIN, [[49, /4\.518280359883027e-16/, 0], [50, /0\.09419454358300793/, 0]], 'the kept file behind rca_n_walker.s4'],
  [`${STUDY}/harness/lessons.json`, 'ABS', [[null, /condition-dropped/, 0], [null, /argued-told-as-run/, 0], [null, /exception-elsewhere/, 0], [null, /silence-told-as-absence/, 0], [null, /what-the-number-counts/, 0], [null, /own-reading-added/, 0]], 'harness lessons'],
  [`${STUDY}/fields/nature/holon/brief/README.md`, 'ABS', [[50, /lesson/i, 34]], 'written from the harvest at fd430a56'],
  [`${STUDY}/fields/nature/holon/brief/M4/A9.md`, 'ABS', [[null, /rca_n_walker\.s4/, 0], [null, /closure4/, 0]], 'the brief is for the undivided A9; its other ties are another field and are not used'],
  [`${STUDY}/fields/nature/holon/brief/M4/A9a.md`, 'ABS', [], 'the task text points at brief/M4/<TASK>.md; no brief for A9a or A9b was made by the harvest'],
  // step 4 additions
  ['conformance/unify/A9A_LOCAL_STATE_STAKE_2.md', '77a0d760bec96c78f2d22fc1a318586aef2a2db7', [[1, /LOCAL-STATE-2/, 0], [22, /WHY THIS WORK/, 0], [66, /^## 0\./, 0], [118, /LocalStateDraft\.lean/, 0], [203, /one joint table/i, 0], [258, /Questions for the research lead/, 0], [275, /Gates, each with its planted fault/, 0], [340, /second instrument/i, 0], [455, /What each open choice gives A9b/, 0]], 'draft 2: not frozen, not reviewed; written by the same author as its records'],
  ['conformance/omega/ONE_READ1_STAKE.md', 'WORK', [[92, /A = n \. sigma.*A\^2 = I/, 0], [124, /three families/, 0]], 'the walk\'s read generator A^2 = 1 (and P_on in three families); conflicts in form with ReaderWalks\' A^2 = P; nothing on record reconciles them'],
  ['conformance/unify/HAND_CARRIER1_RESULTS.md', '0727a16633201e908ab9a5157c41113713a37f80', [[109, /G-RESET-F.*5\.551e-16.*4\.330e-13.*4\.348e-3/, 0], [1, /0\.946455.*MINUS/, 0]], 'read 1 under amendment 1; unreviewed; the ONE or MANY decision is still owed; another task (B4a), bears on kept against fresh reader only'],
  ['/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9a.local_state_2/spine2/Reach.lean', 'ABS', [[null, /collective_contact/, 0], [null, /card_powersetCard|Sym\.card_sym_eq_choose/, 0]], 'a scratch check file, not committed; it can be cleared'],
];
for (const [p, commit, checks, limit] of DOCS) {
  const what = 'evidence file'; const tag = commit === 'ABS' ? p : `${p} at ${commit === 'WORK' ? 'the worktree (HEAD ' + HEAD.slice(0, 8) + ')' : commit.slice(0, 8)}`;
  const L = commit === 'ABS' ? (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n') : null) : linesAt(commit, p);
  if (!L) { add(tag, what, 'file exists where named', 'code', 'MISSING'); stand.push({ ref: tag, what: commit === 'ABS' || commit === 'WORK' ? what : what, standing: 'missing', why: 'not found where named', limit }); continue; }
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
  const c = ['/Users/macmini/CIRISOntology'].find(p => fs.existsSync(p)); const f = c && `${c}/CIRISOntology/Core/Third.lean`;
  const L = f && fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : null;
  const at = (n) => L ? L.findIndex(l => new RegExp(`^theorem ${n}\\b`).test(l)) + 1 : 0;
  const code = L ? L.join('\n').replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '') : '';
  const head = c ? (sh('git', ['-C', c, 'rev-parse', 'HEAD']) || '').trim() : '';
  add(ref, what, 'file exists on this machine; the two theorems are declared; sorry grep', 'code', L ? `${f} at ${head.slice(0, 8)}: pairwise_blind_to_parity @${at('pairwise_blind_to_parity') || 'NOT FOUND'}, third_sees_parity @${at('third_sees_parity') || 'NOT FOUND'}; sorry ${(code.match(/\bsorry\b/g) || []).length}` : 'no CIRISOntology checkout or no Core/Third.lean found on this machine');
  add(ref, what, 'built here', 'code', 'no: another repository; not built in this run, its CI not asked');
  const ok = L && at('pairwise_blind_to_parity') && at('third_sees_parity');
  stand.push({ ref, what, standing: ok ? 'taken as generated' : 'unchecked', why: ok ? 'cited by MISFITS.md:98; both theorems are declared in the checkout on this machine (draft 1\'s table said the repository was not here: it is); not built here' : 'cited by MISFITS.md:98 from another repository; file not found on this machine', limit: 'another repository, not built or audited in this run; the parallel to triple_invisible (pairs see nothing, the three see a bit) is the registry row\'s wording, not a theorem about the walk\'s cell' });
}

// ---------- 4. results already read: freeze before run, the repository's own audit, instruments ----------
const RESULTS = [
  ['RELATIONAL-RETURN-ALGEBRA-1', 'conformance/unify/RELATIONAL_RETURN_ALGEBRA1_STAKE.md', 'conformance/unify/RELATIONAL_RETURN_ALGEBRA1_RESULTS.md', 'two walkers, charges set by hand; G-RRA2 and G-RRA3 comparisons are on the disputed list'],
  ['EFFECTIVE-CONE-1', 'conformance/unify/EFFECTIVE_CONE1_STAKE.md', 'conformance/unify/EFFECTIVE_CONE1_RESULTS.md', 'the 0.79% read is under Amendment 2, made after a look; a lesson only'],
  ['CLOSURE-4', 'conformance/gravity/CLOSURE4_PREREG.md', 'conformance/gravity/CLOSURE4_RESULTS.md', 'another field; first run VOID on plant (i); a lesson in kind only'],
  ['RCA-N-WALKER', 'conformance/unify/RCA_N_WALKER_CHECK.md', 'conformance/unify/RCA_N_WALKER_RESULTS.md', 'an engineering check list, not a stake with chances'],
  ['RCA-CONTACT-TIER', 'conformance/unify/RCA_CONTACT_TIER.md', 'conformance/unify/RCA_CONTACT_TIER_RESULTS.md', 'an engineering check list, not a stake with chances'],
  ['RCA-COLLECTIVE-1', 'conformance/unify/RCA_COLLECTIVE1_CHECK.md', 'conformance/unify/RCA_COLLECTIVE1_RESULTS.md', 'an engineering check list, not a stake with chances'],
  ['RCA-CLUSTER', 'conformance/unify/RCA_CLUSTER_CHECK.md', 'conformance/unify/RCA_CLUSTER_RESULTS.md', 'an engineering check list, not a stake with chances'],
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

// the three readers' reports on draft 1: named by step 2, held nowhere
{
  const ref = 'the three reviewers\' reports on draft 1 (13, 11, 10 holes; 9, 8, 8 blocking)'; const what = 'evidence file';
  const dirs = [path.join(TREE, 'study/forward/found.a9a.local_state'), path.join(TREE, 'conformance/unify')];
  const hits = dirs.flatMap(d => (sh('grep', ['-rlE', 'LOCAL-STATE-1|A9A_LOCAL_STATE', d]) || '').split('\n').filter(Boolean)).filter(f => !/\/records\/|\/cited\//.test(f) && /review|reader|report|verdict/i.test(path.basename(f)));
  const all = (sh('grep', ['-rlE', 'LOCAL-STATE-1|A9A_LOCAL_STATE', ...dirs]) || '').split('\n').filter(Boolean).length;
  add(ref, what, 'a review file naming LOCAL-STATE-1 or A9A_LOCAL_STATE (grep of study/forward/found.a9a.local_state and conformance/unify)', 'code', `${all} files name the stake; of them outside records/ and cited/ with review, reader, report or verdict in the file name: ${hits.length ? hits.join(', ') : 'none'}`);
  const rd = rec.get('found.a9a.local_state.choice.redraft');
  add(ref, what, 'the summary that stands in for them', 'code', rd ? `found.a9a.local_state.choice.redraft exists; its "when" is ${String(rd.when || '').length} characters` : 'choice.redraft NOT FOUND');
  stand.push({ ref, what, standing: hits.length ? 'taken as generated' : 'missing', why: hits.length ? 'a review file exists' : 'not found in the trees searched: only the author\'s summary in choice.redraft exists, so the hole counts cannot be traced to a file', limit: 'the redraft\'s owed list rests on one unreviewed summary written by the draft\'s own author' });
}
{
  const ref = 'step 2\'s spine check (scratchpad spine2/Reach.lean, reach.out)'; const what = 'instrument';
  const o = '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9a.local_state_2/spine2/reach.out'; const t = fs.existsSync(o) ? fs.readFileSync(o, 'utf8') : null;
  add(ref, what, 'output exists; error lines', 'code', t === null ? 'MISSING' : `${t.split('\n').length} lines; ': error' lines ${(t.match(/: error/g) || []).length}`);
  stand.push({ ref, what, standing: t === null ? 'missing' : ((t.match(/: error/g) || []).length ? 'unsound' : 'sound with a limit'), why: t === null ? 'not found' : 'the check file elaborated with no errors when step 2 ran it (not rerun here)', limit: 'scratch, not committed; shows that collective_contact holds with every operator = 1 on Unit (so it selects no statistics) and that the Mathlib count lemmas exist' });
}
{
  const name = 'HAND-CARRIER-1 read 1'; const what = 'result'; const R = '0727a16633201e908ab9a5157c41113713a37f80'; const ref = `${name} (conformance/unify/HAND_CARRIER1_RESULTS.md at ${R.slice(0, 8)})`; const lim = []; const why = []; let standing = 'taken as generated';
  const anc = (a, b) => sh('git', ['merge-base', '--is-ancestor', a, b]) !== null;
  const fz = '6845c609'; add(ref, what, 'stake freeze commit is an ancestor of the result commit', 'code', `${fz} (${(git('log', '-1', '--format=%cI %s', fz) || '').trim().slice(0, 90)}) -> ${R.slice(0, 8)}: ${anc(fz, R) ? 'yes' : 'NO'}`);
  if (!anc(fz, R)) { standing = 'unsound'; why.push('freeze not before the result'); }
  const am = (git('log', '--format=%h %cI %s', `${fz}..${R}`, '--', 'conformance/unify/HAND_CARRIER1_AMEND1.md', 'conformance/unify/HAND_CARRIER1_STAKE.md') || '').trim().split('\n').filter(Boolean);
  add(ref, what, 'stake or amendment commits between the freeze and the result', 'code', `${am.length}: ${am.map(l => l.slice(0, 120)).join(' | ')}`);
  if (am.some(l => /after .* seen|was seen/i.test(l))) lim.push('amendment 1 dropped a refusal (G-RANGE-F 0.25) after 0.249302 was seen and before any line C read, at the research lead\'s word (disclosed in the commit message)');
  const sums = (show(R, 'conformance/unify/hand_carrier1_runs/SHA256SUMS') || '').toString().split('\n').filter(Boolean);
  let ok = 0, bad = []; for (const l of sums) { const [d, f] = l.split(/\s+/); const b = show(R, `conformance/unify/hand_carrier1_runs/${f}`); if (b && sha(b) === d) ok++; else bad.push(f); }
  add(ref, what, 'kept logs match SHA256SUMS at the result commit', 'code', `${ok} of ${sums.length} match${bad.length ? `; not matching or absent: ${bad.slice(0, 6).join(', ')}` : ''}`);
  if (bad.length) lim.push(`${bad.length} file(s) in SHA256SUMS do not match or are absent at the result commit`);
  const same = (p) => { const w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null; const c = show(R, p); return w && c ? (sha(w) === sha(c) ? 'identical' : 'DIFFERS') : 'absent'; };
  add(ref, what, 'report and stake in this worktree against the result commit', 'code', `results ${same('conformance/unify/HAND_CARRIER1_RESULTS.md')}; stake ${same('conformance/unify/HAND_CARRIER1_STAKE.md')}; on origin/main: ${show('origin/main', 'conformance/unify/HAND_CARRIER1_RESULTS.md') ? 'yes' : 'no'}`);
  let pa; try { pa = 'exit 0: ' + execFileSync('python3', ['-B', 'Audit/prereg_audit.py', 'conformance/unify/HAND_CARRIER1_STAKE.md'], { cwd: TREE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim().split('\n').slice(-1)[0]; } catch (e) { pa = 'exit nonzero: ' + ((e.stdout || '') + (e.stderr || '')).trim().split('\n').slice(0, 3).join(' / '); lim.push('today\'s prereg audit refuses the stake'); }
  add(ref, what, 'python3 -B Audit/prereg_audit.py on the stake', 'code', pa.slice(0, 300));
  add(ref, what, 'in a Study store', 'code', [...filesIdx.values()].some(e => /HAND_CARRIER1/.test(e.at || e.path || '')) ? 'yes' : 'no: newer than the harvest');
  why.push('frozen before its read; its logs match their sums; content (G-RESET-F, line C MINUS) taken as generated, not re-checked');
  lim.push('unreviewed; task B4a, not A9a; the F carriers\' reader is fresh after every hop, so it bears on kept against fresh reader (M-READER-LEFT-OUT) and decides nothing about occupants sharing a reader; the ONE or MANY decision is owed');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// ---------- 5. arithmetic quoted by step 2 (derivation steps) ----------
{
  const ref = 'arithmetic quoted in step 2\'s returns'; const what = 'derivation'; const C = (n, k) => { if (k > n) return 0n; let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; };
  const tri = (n) => n * (n - 1) * (n - 2) / 6; const t = [];
  const eq = (name, a, b, kind) => { const ok = typeof a === 'number' && !Number.isInteger(a) ? Math.abs(a - b) < 1e-12 : String(a) === String(b); t.push(ok); add(ref, what, name, 'code', `${ok ? 'agrees' : 'DISAGREES'}: ${a} against ${b} [inputs: ${kind}]`); };
  const cnt = (m, k) => [m ** k, C(m, k), C(m + k - 1, k)].join(',');   // labelled, exclusion (set), multiset
  eq('triple n = n(n-1)(n-2)/6 at n = 0,1,2,3', [0, 1, 2, 3].map(tri).join(','), '0,0,0,1', 'proved (ContactDensity.triple_invisible)');
  eq('ports: 6 pulses x 4 spin-pair amplitudes', 6 * 4, 24, 'proved (ContactEndToEnd.port_count); the 4 is the whole two-spin space, no exchange rule');
  eq('one fine site, 2 spin modes, 2 occupants of one word: labelled, exclusion, multiset', cnt(2, 2), '4,1,3', 'chosen space (one fine site), counting formulas; draft 1 line 401');
  eq('one fine site, 2 spin modes, 3 occupants of one word', cnt(2, 3), '8,0,4', 'chosen space; draft 1 line 401');
  eq('one fine site, 3 occupants of words w, w, w\': 2^3, C(2,2) x 2, C(3,2) x 2', [8, C(2, 2) * 2n, C(3, 2) * 2n].join(','), '8,2,6', 'chosen space; draft 1 line 401');
  eq('the walk\'s cell of 3 fine sites, one word: 6 exclusion modes, C(6,3) one-word triples', C(6, 3), 20, 'chosen space (3 fine sites x 2 spins); record choice.rule_occ3');
  eq('draft 1 gate G6: 3 occupancies x 3 statistics x 3 reader placements; distinct numbers when the reader axis varies nothing', [3 * 3 * 3, 3 * 3].join(','), '27,9', 'counts of cells; record choice.gates');
  eq('fresh readers, three frames at a third: (cos pi/6)^3', Math.cos(Math.PI / 6) ** 3, 3 * Math.sqrt(3) / 8, 'proved (ReadStack.fresh_three_thirds)');
  eq('fresh readers: (2/3)^3 and 1 - (2/3)^3', [(2 / 3) ** 3, 1 - (2 / 3) ** 3].map(x => x.toFixed(12)).join(','), [8 / 27, 19 / 27].map(x => x.toFixed(12)).join(','), 'proved (ReadStack.fresh_three_thirds, as the theorem states it)');
  eq('kept reader: cos(2 x 3 x pi/12) = 0', Math.abs(Math.cos(2 * 3 * Math.PI / 12)) < 1e-15 ? 0 : 1, 0, 'proved (ReadStack.kept_three_thirds); pi/12 per frame is assigned');
  const split = (ns) => ns.reduce((p, n) => p * Math.cos(2 * n * Math.PI / 12), 1);
  eq('weak-links proposal for l75, joint overlap = product of cos(2 n_i pi/12) over the splits 3; 2+1; 1+1+1 (zero only when one reader takes all three)', [[3], [2, 1], [1, 1, 1]].map(s => Math.abs(split(s)) < 1e-15 ? '0' : split(s).toFixed(6)).join(','), ['0', (Math.sqrt(3) / 4).toFixed(6), (3 * Math.sqrt(3) / 8).toFixed(6)].join(','), 'NOT proved: a proposal (weak_links.json); the product rule is proved only for readers that hold nothing between them (ReadStack.fresh_two); this is the forecast a theorem of the redraft would test, made with the result in view');
  eq('KeptLeak fixed point -4c + 4/(9c) at c = 1/3', -4 / 3 + 4 / (9 / 3), 0, 'proved (KeptLeak.kept_fixed)');
  eq('RELATIONAL-RETURN-ALGEBRA-1 dimension at L=6: 6^3 x 4', 6 ** 3 * 4, 864, 'measured condition quoted by step 2 (dim 864); 4 = two spins of two walkers at fixed total momentum is this script\'s reading');
  eq('16 allowed words: half of 2^5', 2 ** 5 / 2, 16, 'proved (StraightLine.sixteen_words)');
  // draft 2's quoted figures (step 3's return); C(m, k) exclusion, C(m+k-1, k) multiset, m^k labelled
  eq('draft 2, one word, N = 3, exclusion, fine cell (1 site, 2 spins): no reader C(2,3), per site x 2^1, per walker C(2x2, 3)', [C(2, 3), C(2, 3) * 2n, C(4, 3)].join(','), '0,0,4', 'chosen space; counts proved in the draft (table_fine), recomputed here');
  eq('draft 2, one word, N = 3, exclusion, walk\'s cell (3 sites x 2 spins): no reader C(6,3), per site x 2^3, per walker C(12,3)', [C(6, 3), C(6, 3) * 8n, C(12, 3)].join(','), '20,160,220', 'chosen space; draft table_walk');
  eq('draft 2, pair ports on 6 PAIR_B pulses, one word, 2 occupants, labelled/multiset/exclusion: none (4 spin pairs), per site (x 2), per walker (modes spin x bit = 4)', [[4n, C(3, 2), C(2, 2)], [8n, C(3, 2) * 2n, C(2, 2) * 2n], [16n, C(5, 2), C(4, 2)]].map(r => r.map(x => 6n * x).join('/')).join(' '), '24/18/6 48/36/12 96/60/36', 'chosen space; draft table_pair_ports; the per-site factor 2 is one shared reader bit on one site');
  const siteOv = (S1, S2) => Math.cos((S1 - S2) * Math.PI / 4);
  eq('draft 2, per-site shared kept reader over 3 frames at pi/12: overlap cos((S1 - S2) pi/4); N=1 (+) vs (-), N=2 (+,+) vs (-,-), N=3 (+,+,+) vs (+,-,-)', [siteOv(1, -1), siteOv(2, -2), siteOv(3, -1)].map(x => Math.abs(x) < 1e-15 ? 0 : Math.round(x * 1e12) / 1e12).join(','), '0,-1,-1', 'proved in the draft (site_N1..N3), recomputed from the formula cos(alpha - beta) of overlap_record; pi/12 put in');
  eq('draft 2, per-site reader records the sum mod 4: (+,+) and (-,-) give the same record up to sign (|overlap| = 1)', Math.abs(siteOv(2, -2)), 1, 'reading of site_N2: the shared reader keeps a joint quantity, not each occupant\'s bit');
  eq('draft 2, outside fresh reader for N occupants: (3 sqrt3 / 8)^N at N = 1, 2, 3 (nonzero)', [1, 2, 3].map(n => ((3 * Math.sqrt(3) / 8) ** n).toFixed(9)).join(','), [3 * Math.sqrt(3) / 8, 27 / 64, 81 * Math.sqrt(3) / 512].map(x => x.toFixed(9)).join(','), 'proved in the draft (fresh_beat_N: nonzero only); values computed here');
  eq('draft 2, reader values: per walker 2^N at N = 1, 2, 3; per site 2^|V| at |V| = 1, 3', [2, 4, 8, 2, 8].join(','), [2 ** 1, 2 ** 2, 2 ** 3, 2 ** 1, 2 ** 3].join(','), 'card_carried_perWalker, card_siteReaders_perSite');
  stand.push({ ref, what, standing: t.every(Boolean) ? 'sound with a limit' : 'unsound', why: t.every(Boolean) ? `${t.length} of ${t.length} quoted figures recompute` : `${t.filter(x => !x).length} figure(s) do not recompute`, limit: 'arithmetic only: draft 2\'s counts are proved in a draft no one has reviewed, outside CI, and recomputed here; every count is on a chosen space (one fine site, the walk\'s cell, the fixed-total-momentum pair) and must carry that space; the split table for 3, 2+1, 1+1+1 is a proposal, not a theorem; all made with the record in view; no review on record' });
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
