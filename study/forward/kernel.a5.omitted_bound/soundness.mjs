#!/usr/bin/env node
// Step 3 for A5 with A4a (kernel.a5.omitted_bound): is what the stake would stand on sound today?
// Makes the checks code can make and writes SOUNDNESS.tsv beside itself. Adapted from
// study/forward/found.a9a.local_state_2/soundness.mjs (same record, proof, document, result and instrument loops);
// the item lists, the arithmetic and the "what does not exist yet" checks are new for A5.
// Run again:  node study/forward/kernel.a5.omitted_bound/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_GH=1 to skip the CI look,
//   NO_LEAN=1 to skip the build, ELAN_BIN (default ~/.elan/bin), SCRATCH (where the build log and the axiom file go).
// Reads only; writes SOUNDNESS.tsv and, in SCRATCH, build.log, Axioms.lean, axioms.out. Never runs lake update or lake exe cache.
// Content of every item is taken as generated, not re-checked.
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
const CITED = '9402562e50e76d23ccfbb6e783a64b135161ad54';   // the worktree HEAD all three readers of step 2 read (fwd-b)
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
  ['conformance.unify.rca_pair_return1.s2', [], 'the bound is argued in prose; Lean checks only return_length and weighted_rows; h_d is computed by building layer d+1 (pair_depth.mjs nextLayer), the step A5 must remove'],
  ['conformance.unify.rca_pair_return1.s3_3', ['0.11094', '0.12121', '0.12380'], 'upper bounds, not measured errors; depth one only; L=12,18,24 at 1/72, one beat, causal side 12 (S=6), at most 20 sampled labels plus a binomial tail; the nine components are one base number times 1, 12, 144'],
  ['papers.iv.s4_5', ['0.123791'], 'the same number as rca_pair_return1.s3_3 at L=24, retold in Paper IV: count once; budget value not given'],
  ['papers.iv.s4_6', [], 'a derivation from a stated rule (IV.md:39), no comparison'],
  ['conformance.unify.rca_collective1_check.s0_2', [], 'a release rule with no result under it and no sealed comparison; per component, not joint'],
  ['conformance.unify.rca_pair_return1.s3_4', ['2.81e-17'], 'L=6, N=3, depth 2 is complete for three labels (depth N-1), so the omitted part there is zero: a plant on it would be vacuous (M-PLANT-SECTOR)'],
  ['conformance.unify.rca_pair_return1.s3_2', ['3,904', '31,008', '1.64e-5', '9.18e-4'], 'held-out errors at N=6, L=4; the present bound there is vacuous (maxBound 86.9, 139.1, above 2 because of derivative multipliers)'],
  ['conformance.unify.rca_pair_return1.s3', ['1.14e-13', '1.12e-15', '2.27e-14'], 'the L of the six-label aggregate is not given; at complete depth the observed delta is roundoff'],
  ['conformance.unify.rca_pair_return1.s4_2', ['60,971', '14,853,992', '260,045,312'], 'a sizing count, not a run'],
  ['conformance.unify.rca_collective1.s3_4', ['2.619e-6', '3.322e-7'], 'excitation-rank basis, not pair-transfer depth; excludes polynomial and arithmetic errors; no rank-eight response taken'],
  ['conformance.unify.rca_collective1.s2', [], 'derivation; uniform tagged source only'],
  ['conformance.unify.rca_cluster.s0_5', [], 'the bound measures missing probability and extrapolation, not measured error'],
  ['conformance.unify.rca_collective1.s3', ['1.109', '1.236', '1.268'], 'excitation-rank decision at rank one, a different expansion from the pair-transfer 0.1238: do not mix in A4a\'s table'],
  ['conformance.unify.rca_cluster.s3_5', [], 'a scope conclusion'],
  ['steelman.l56.larger_against_smaller', [], 'leg amber; nothing on record carries it; the A5 Lean statement is a weak_links proposal, not a record'],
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
    if (!isUse || /^A(5|4a)$/.test(parts[0])) { standing = standing === 'taken as generated' ? 'disputed' : standing; why.push(`disputed: ${r.tie.slice(0, 90)}`); } else lim.push(`its tie to ${parts[0]} is disputed (not a tie this work uses)`);
  }
  // waiting for a person (store/waiting.jsonl)
  { const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id) || (w.cites || []).includes(id));
    add(id, what, 'waits for a person (waiting.jsonl)', 'code', ws.length ? ws.map(w => `${w.record.replace(id, '*')}: ${(w.why || []).join(',')}`).join('; ') : 'no');
    for (const w of ws) lim.push(`${/\.a(5|4a)\./.test(w.record) ? 'ITS TIE TO A5 OR A4a WAITS' : 'a tie of it to another task waits'} (${w.record.replace('.' + id, '')}: ${(w.why || []).join(',')})`); }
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
// [file, [[line, name], ...], what step 2 said is carried as hypothesis or not reached (reading)]. All cited at CITED (9402562e).
// Lines are those of the files today; step 2's readers cited return_length at :8 or :9 and weighted_rows at :27 or :29.
const PROOFS = [
  ['PairReturn', [[9, 'return_length'], [27, 'weighted_rows']], 'integer depth sequences only: that the executable\'s generator changes depth by at most one is argued in prose (RCA_PAIR_RETURN1_RESULTS.md:81-84); weighted_rows needs C symmetric, nonnegative, w > 0 and the row condition as hypotheses; neither carries the majorant domination, the Duhamel product, the (12 beats)^r multiplier or any streamed h_d'],
  ['CollectiveResponse', [[12, 'orbit_norm'], [49, 'incidence'], [54, 'contact_hermitian'], [60, 'single_crossing'], [68, 'orbit_step']], 'projector and orbit algebra only: P Q = 0, Q P = 0 and the orbit row condition `rows` are hypotheses; no norms, no time integral, no depth; no closed form for the orbit multiplicity m(p)'],
];
const SIG = {
  return_length: [/hk : k ≤ n/, /start : d 0 = 0/, /finish : d n = 0/, /d \(i\+1\) ≤ d i \+ 1/, /2 \* d k ≤ n/],
  weighted_rows: [/symm : ∀ i j, C i j = C j i/, /pos : ∀ i, 0 < w i/, /nonneg : ∀ i j, 0 ≤ C i j/, /rows : ∀ i, ∑ j, C i j \* w j ≤ ρ \* w i/, /≤ ρ \* ∑ i, \(x i\)\^2/],
  single_crossing: [/pq : P \* Q = 0/, /qp : Q \* P = 0/, /P \* \(Q \* F \* P \+ P \* F \* Q\) \* P = 0/],
  orbit_step: [/rows/],
  contact_hermitian: [/h : Dᴴ = D/],
  orbit_norm: [/Surjective orbit/],
};
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
// --- Lean on this machine: build the cited modules, print the axioms of the cited theorems ---
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const SCR = process.env.SCRATCH || (fs.existsSync('/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/kernel.a5.omitted_bound') ? '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/kernel.a5.omitted_bound/sound' : fs.mkdtempSync(path.join(os.tmpdir(), 'a5-')));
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
  let r; for (let k = 0; k < 6; k++) { r = run('nice', ['-n', '19', 'lake', 'build', ...mods], LEANDIR); if (r.code === 0 || !/lock/i.test(r.out)) break; execFileSync('sleep', ['30']); }
  fs.writeFileSync(path.join(SCR, 'build.log'), `${new Date().toISOString()}\nlake build ${mods.join(' ')}\n${r.out}\nexit ${r.code}\n`);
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
  add(ref, what, 'lake build of the cited modules here', 'code', build ? `exit ${build.code}; "Build completed successfully": ${build.done ? 'yes' : 'NO'}; ${build.mods.length} modules asked; ${build.built} built, ${build.replayed} replayed from the build folder (lake compares source hashes); error lines ${build.errs}; sorry warnings ${build.sorry}; manifest warning ${build.manifest ? 'yes (lake-manifest.json out of date; lake update NOT run)' : 'no'}; log ${path.join(SCR, 'build.log')}` : 'not run');
  add(ref, what, '#print axioms of the cited theorems', 'code', build ? `${axErr}; outside {propext, Classical.choice, Quot.sound}: ${[...axioms].filter(([, v]) => v.some(x => !STD.has(x))).map(([k, v]) => `${k}: ${v.join(',')}`).join('; ') || 'none'}; file ${path.join(SCR, 'Axioms.lean')}` : 'not run');
  add(ref, what, 'lake and lean on the default PATH', 'code', sh('which', ['lake']) ? 'yes' : `no: only under ${ELAN}`);
  const ok = build && build.code === 0 && /4\.14\.0/.test(leanVer) && /IS the rev/.test(mathlib);
  stand.push({ ref, what, standing: ok ? 'sound with a limit' : 'unchecked', why: ok ? 'Lean 4.14.0 runs, the Mathlib checkout is the pinned revision, the cited modules build with exit 0' : 'the build did not run or did not pass here', limit: (build && build.manifest ? 'lake prints "manifest out of date" (lake update not run, as instructed); ' : '') + 'packages are a symlink to another worktree\'s shared Mathlib; lake is not on the default PATH; modules lake reports as replayed were compiled in an earlier build of this worktree and are accepted by lake on matching source hashes, not compiled afresh in this run' });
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
  add(ref, what, 'hypotheses and conclusion as step 2 read them', 'reading', `not re-read here beyond the signature words above; taken from step 2 (read at 9402562e); carried as hypotheses or not reached, per step 2: ${carried || 'none noted'}`);
  if (standing === 'sound with a limit') {
    if (!builtHere && (!onMain || !rm)) { standing = 'unchecked'; why.push(`a file no checker has run: ${!onMain ? 'not on origin/main' : 'on origin/main but imported by nothing the root imports'}; not built here`); }
    else if (!builtHere) { standing = ciOK ? 'sound with a limit' : 'taken as generated'; why.push('not built here; on origin/main inside the default target'); }
    else why.push(`declarations exist where cited; file identical on origin/main and inside the default target; built here with exit 0; no sorry or axiom by grep${mine.length && !badAx.length && !noAx.length ? '; axioms of the cited theorems within propext, Classical.choice, Quot.sound' : ''}`);
    lim.push('statement content taken as generated, not re-checked (the build shows it is proved as stated, not that it says what is needed)');
    if (carried) lim.push(`carried, not discharged: ${carried}`);
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// what does not exist yet: A5's own Lean file, records folder, run folders
{
  const ref = 'A5 and A4a own files (lean/CIRISHolon/*Omitted*, *PairBound*, study/forward/kernel.a5.omitted_bound/records, conformance/unify/*a5*_runs, *a4a*_runs)'; const what = 'proof';
  const lean = (sh('find', [path.join(TREE, 'lean'), '-iname', '*omitted*', '-o', '-iname', '*pairbound*', '-not', '-path', '*/.lake/*']) || '').trim().split('\n').filter(l => l && !l.includes('/.lake/'));
  const recs = fs.existsSync(path.join(HERE, 'records')) ? fs.readdirSync(path.join(HERE, 'records')).length : 0;
  const runs = (sh('find', [path.join(TREE, 'conformance/unify'), '-maxdepth', '1', '-type', 'd', '(', '-iname', '*a5*_runs', '-o', '-iname', '*a4a*_runs', '-o', '-iname', '*omitted*', ')']) || '').trim().split('\n').filter(Boolean);
  const imp = (linesAt('WORK', 'lean/CIRISHolon.lean') || []).filter(l => /Omitted|PairBound/.test(l)).length;
  add(ref, what, 'files exist in the worktree; root imports them', 'code', `lean files: ${lean.join(', ') || 'none'}; records in this folder: ${recs}; run folders: ${runs.join(', ') || 'none'}; root import lines: ${imp}`);
  stand.push({ ref, what, standing: 'missing', why: 'no earlier attempt at A5 or A4a is on disk: the stake, the Lean statement and the runs are owed by the next step', limit: 'a draft Lean file the root does not import is outside lake build of the default target and outside Audit/AxiomAudit.lean; "checks" will mean it was built here' });
}

// ---------- 3. documents and code at file:line (evidence files) ----------
// [path, commit ('WORK' = worktree file), [[line, regex, tolerance]], limit (reading)]
const DOCS = [
  ['conformance/unify/RCA_PAIR_RETURN1_RESULTS.md', 'WORK', [[34, /momentum from the tag/, 1], [41, /re-scattering/, 1], [56, /without assuming constructive interference/, 0], [69, /Duhamel's identity at the first excluded edge d to d\+1/, 0], [73, /min\(2, \(2T\)\^\(2d\+2\) \(h_0 \.\.\. h_d\)\^2 \/ \(2d\+2\)!\)/, 0], [76, /\(12 beats\)\^r/, 0], [81, /PairReturn\.lean/, 0], [84, /not a formal verification of the executable/, 0], [22, /5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd/, 0]], 'the bound as argued; the Duhamel step and the mapping to the kernel are prose'],
  ['conformance/unify/RCA_PAIR_RETURN1_CHECK.md', 'WORK', [[null, /CollectiveResponse\.incidence|incidence/, 0], [null, /single_crossing/, 0], [null, /1e-9/, 0], [null, /1e-6/, 0]], 'an engineering check list; no harvested statements in either store (an experiment file conformance.unify.rca_pair_return1_check.json exists in holon-documents with no records)'],
  ['conformance/unify/RCA_COLLECTIVE1_RESULTS.md', 'WORK', [[108, /uniform tagged source only/, 0], [120, /\|12\|24\|1\|1\.05e-15\|1\.109\|NOT-READ\|/, 0], [122, /\|24\|192\|1\|3\.58e-11\|1\.268\|NOT-READ\|/, 0], [132, /2\.619e-6.*3\.322e-7/, 0]], 'the excitation-rank bound, a different expansion'],
  ['conformance/unify/RCA_COLLECTIVE1_CHECK.md', 'WORK', [[17, /discarded evolution in norm, not by the observed mean depletion/, 0], [21, /every component's truncation bound is ≤1e-6; otherwise NOT-READ/, 0]], 'a rule in a controls note, no sealed comparison'],
  ['conformance/unify/rca_gauge_cone1/pair_return.out', 'WORK', [[5, /"N":3,"depth":2,"dim":2970,"delta":1\.1368683772161603e-13,"maxBound":1\.003044422948926e-14/, 0], [14, /"N":6,"depth":2,"dim":3904,"delta":0\.00001637647242769269,"maxBound":86\.94837078558989/, 0], [15, /"missingPair":0\.03184299233578258,"missingSecond":0\.020962319711316013/, 0], [17, /"norms":\[0\.12998738111876146,0\.24104390703632605\]/, 0], [21, /"L":24,"N":192.*"excitation":0\.12379049819284754/, 0], [22, /"workers":4,"totalMs":3444\.01/, 0], [26, /"N":20,"L":12.*"orbits":60971,"dim":14853992/, 0]], 'a kept output file; no rule sealed before'],
  ['engine/kernel/pair_depth.mjs', 'WORK', [[22, /function nextLayer\(front,seen,n,S,q,minus\)/, 0], [36, /next\.push\(y\)/, 0], [70, /return \{next,norm:Math\.sqrt\(upper\)\}/, 0], [75, /export function returnBound\(norms,T\)/, 0], [77, /\(2\*T\*h\)\*\*2\/\(\(2\*j\+1\)\*\(2\*j\+2\)\)/, 0], [113, /front\.length\*V\*\(1\+2\*d\)\*\*2>4000000/, 0], [123, /export function pairSizes\(N,L,depth\)/, 0]], 'code read: h_j is obtained by enumerating layer j+1 (next) before the weighted row bound'],
  ['engine/kernel/collective.mjs', 'WORK', [[181, /export function crossingBound\(n,V,cap,q,T\)/, 0], [322, /returnBound\(pairs\.norms,T\)/, 0]], 'the excitation-rank bound in closed form; line 322 wires returnBound to built-layer norms (M-VALIDATED-NOT-WIRED)'],
  ['papers/IV.md', 'WORK', [[39, /Bound the omitted amplitudes coherently before accepting a truncated answer/, 10], [60, /depth-one bound 0\.123791 exceeds the tagged-response budget/, 0], [41, /folded probability is specific to this source\. Charged insertion and transverse/, 11]], 'step 3 cited IV.md:49 and :51-52 for the rule and the source limit; they are at :39 and :41 (step 1 cited :39)'],
  ['papers/CLAIMS.tsv', 'WORK', [[43, /DISC-13-bounds.*PairReturn\.return_length, PairReturn\.weighted_rows\tPROVED\tbound ingredients only/, 0]], 'the registry marks the Lean as bound ingredients only'],
  ['GANTT.md', 'WORK', [[119, /^\| A4a \| — \| Without a state, compute the pair-transfer bound layer by layer/, 0], [120, /^\| A5 \| — \| Bound the omitted pair-transfer layers' return and both source derivatives/, 0], [124, /^\| A4 \| A1, A2, A3, A4a, A5 \|/, 0], [125, /^\| A6 \| A4, A5, A11 \|/, 0]], 'the task rows; A4a and A5 need nothing first'],
  ['conformance/gravity/MISFITS.md', 'WORK', [[12, /M-PLANT-OBS/, 0], [15, /M-PLANT-SECTOR/, 0], [38, /M-MAX-OVER-SUCCESSES/, 0], [40, /M-UNTESTED-GAP/, 0], [43, /M-VACUOUS-SUCCESS/, 0], [51, /M-CHEAPER-THAN-ITS-PRICE/, 0], [52, /M-TRUNCATION-AS-ERRORBAR/, 0], [53, /M-FLOOR-UNSTAKED/, 0], [58, /M-INEQUALITY-READ-AS-EQUALITY/, 0], [61, /M-VALIDATED-NOT-WIRED/, 0], [69, /M-SCREEN-SCOPE-UNSTATED/, 0], [73, /M-CONTROL-CANNOT-FAIL/, 0], [76, /M-BIN-OVER-TOLERANCE/, 0], [85, /M-HUGE-TIMES-TINY/, 0], [90, /M-WORD-NAMES-THE-WRONG-QUANTITY/, 0], [95, /M-REGIME/, 0], [96, /M-LONE-READ-FOR-A-JOINT/, 0], [97, /M-READER-LEFT-OUT/, 0], [98, /M-JOINT-NOT-MEASURED/, 0]], 'the registry rows step 2 named'],
  ['study/forward/weak_links.json', 'WORK', [[344, /"claim": "steelman\.l56\.larger_against_smaller"/, 0], [null, /closed-form counts/, 0]], 'readers\' proposals; not records and not rulings'],
  ['engine/kernel/WGSL_RESULTS.md', 'WORK', [[4, /Apple M4 \(10-core GPU/, 1]], 'the WebGPU port covers S1X step 1 only, not the collective/pair-return kernel; A5 is host-side count arithmetic'],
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

// ---------- 4. results already read: freeze before run, the repository's own audit, instruments ----------
const RESULTS = [
  ['RCA-PAIR-RETURN-1', 'conformance/unify/RCA_PAIR_RETURN1_CHECK.md', 'conformance/unify/RCA_PAIR_RETURN1_RESULTS.md', 'an engineering check list, not a stake with chances; no rule sealed (bank.tsv)'],
  ['RCA-COLLECTIVE-1', 'conformance/unify/RCA_COLLECTIVE1_CHECK.md', 'conformance/unify/RCA_COLLECTIVE1_RESULTS.md', 'an engineering check list, not a stake with chances'],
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
  ['engine/kernel/kernel_collective_simd.wasm', 'conformance/unify/RCA_PAIR_RETURN1_RESULTS.md', 'the report gives the digest at line 22 as the SIMD collective kernel, without the file name'],
  ['engine/kernel/kernel_collective_simd.wasm', 'conformance/unify/RCA_COLLECTIVE1_RESULTS.md', 'the report gives the digest as what src_collective_simd/collective.wat builds to, without the file name'],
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
// ---------- 5. arithmetic quoted by step 2 (derivation steps), recomputed from the kept output and the code ----------
{
  const ref = 'arithmetic quoted in step 2\'s returns'; const what = 'derivation'; const t = [];
  const out = (fs.readFileSync(path.join(TREE, 'conformance/unify/rca_gauge_cone1/pair_return.out'), 'utf8')).split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } });
  const rel = (a, b) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-300);
  const chk = (name, ok, text, kind) => { t.push(!!ok); add(ref, what, name, 'code', `${ok ? 'agrees' : 'DISAGREES'}: ${text} [inputs: ${kind}]`); };
  const box = (L) => out.find(o => o && o.L === L && Array.isArray(o.bound));
  for (const L of [12, 18, 24]) {
    const b = box(L).bound; const r1 = b[6] / b[3], r2 = b[6] / b[0];
    chk(`L=${L}: components 7-9 / 4-6 = 12 and / 1-3 = 144 (one base number times (12 beats)^r)`, rel(r1, 12) < 1e-9 && rel(r2, 144) < 1e-9 && b[0] === b[1] && b[1] === b[2] && b[3] === b[5] && b[6] === b[8], `ratios ${r1.toFixed(9)}, ${r2.toFixed(9)}; components equal within each triple: ${b[0] === b[2] && b[3] === b[5] && b[6] === b[8]}`, 'measured (pair_return.out lines 19-21)');
  }
  const quoted = { 12: '0.11094', 18: '0.12121', 24: '0.12380' }; const roundNote = [];
  for (const L of [12, 18, 24]) { const v = box(L).bound[6], r = v.toFixed(5); if (r !== quoted[L]) roundNote.push(`L=${L}: kept ${v} rounds to ${r}, the report's table (RCA_PAIR_RETURN1_RESULTS.md:100) and rca_pair_return1.s3_3 say ${quoted[L]}`); add(ref, what, `L=${L}: largest depth-one bound rounds to ${quoted[L]} (rca_pair_return1.s3_3)`, 'code', `${r === quoted[L] ? 'agrees' : 'ROUNDING DIFFERS (difference ' + Math.abs(v - +quoted[L]).toExponential(2) + ', not a different value)'}: ${v} rounds to ${r} [inputs: measured]`); }
  { const v = out.find(o => o && o.norms).error; const r = v.toPrecision(3); if (r !== '2.27e-14') roundNote.push(`three labels on L=12: kept error ${v} rounds to ${r}, rca_pair_return1.s3 says 2.27e-14`); add(ref, what, 'three labels on L=12, two transfers: error 2.27e-14 (rca_pair_return1.s3)', 'code', `${r === '2.27e-14' ? 'agrees' : 'ROUNDING DIFFERS (not a different value)'}: pair_return.out:17 error ${v} rounds to ${r} [inputs: measured]`); }
  { const v = out[1].drift; chk('norm drift below 1.12e-15 (rca_pair_return1.s3)', out.filter(o => o && 'drift' in o).every(o => o.drift < 1.12e-15), `largest drift ${Math.max(...out.filter(o => o && 'drift' in o).map(o => o.drift)).toExponential(3)}`, 'measured (pair_return.out lines 1-12)'); }
  chk('L=24: 0.123791 (papers.iv.s4_5) is the same number to six places', Math.abs(box(24).bound[6] - 0.123791) < 5e-7, `${box(24).bound[6]}`, 'measured');
  chk('the base must reach 1e-6/144 for all nine components to pass', Math.abs(1e-6 / 144 - 6.944e-9) < 1e-12, `1e-6/144 = ${(1e-6 / 144).toExponential(4)} (step 2 said about 6.9e-9)`, 'chosen gate (1e-6) and the measured ratio 144');
  const tails = [[12, 1.05e-15], [18, 9.72e-12], [24, 3.58e-11]];
  chk('population tails at L=12, 18, 24', tails.every(([L, v]) => rel(box(L).tail, v) < 5e-3), tails.map(([L]) => box(L).tail.toExponential(3)).join(', '), 'measured');
  chk('causal side 12 for all three large L, so S = 6 and V = 216', [12, 18, 24].every(L => box(L).side === 12) && 6 ** 3 === 216, `sides ${[12, 18, 24].map(L => box(L).side).join(',')}`, 'measured (side); S = side/2 is the report\'s reading');
  const g = 60971 * 216 * (1 + 2 * 2) ** 2;
  chk('guard at pair_depth.mjs:113 at d = 2 for the 20-label L=12 layer: 60,971 x 216 x 25 > 4e6', g > 4e6, `${g.toExponential(3)} (step 2 said about 3.3e8)`, 'measured count (pair_return.out:26) and the code\'s guard');
  const T = 6 * 1 * Math.PI / 24; const rb = (norms) => Math.min(2, norms.reduce((p, h, j) => p * (2 * T * h) ** 2 / ((2 * j + 1) * (2 * j + 2)), 1));
  const fact = (k) => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
  const n3 = out.find(o => o && o.norms).norms; const closed = (2 * T) ** 4 * (n3[0] * n3[1]) ** 2 / fact(4);
  chk('returnBound (code) equals min(2,(2T)^(2d+2)(h_0 h_1)^2/(2d+2)!) at d=1 with the N=3, L=12 norms, T = 6 beats |theta|, theta = pi/24', rel(rb(n3), closed) < 1e-12, `code ${rb(n3).toExponential(6)}, closed form ${closed.toExponential(6)}`, 'measured norms (pair_return.out:17); theta = pi/24 chosen (regime)');
  const loose = [[14, 86.94837078558989, 0.00001637647242769269], [13, 139.12776239084434, 0.0009178837992225297], [4, 132.80144630135015, 0.002357148121291175]];
  const ratios = loose.map(([ln, b, d]) => b / d);
  chk('held-out looseness bound/observed at N=6 d=2, N=6 d=1, N=3 d=1 (step 2: 10^5 to 10^7)', ratios.every(r => r > 1), ratios.map(r => r.toExponential(2)).join(', ') + (ratios.some(r => r < 1e5) ? ' (N=3, depth 1 is 5.6e4, below the 10^5 step 2 gave)' : ''), 'measured (pair_return.out lines 4, 13, 14)');
  const c = out[4]; chk('N=3, L=6, depth 2: observed delta exceeds maxBound (roundoff above a near-zero bound)', c.delta > c.maxBound, `${c.delta.toExponential(3)} > ${c.maxBound.toExponential(3)}`, 'measured (pair_return.out:5)');
  const p = out.find(o => o && 'missingPair' in o); chk('plants each move a component by more than 1e-9', p.missingPair > 1e-9 && p.missingSecond > 1e-9, `${p.missingPair}, ${p.missingSecond}`, 'measured (pair_return.out:15)');
  const bad = t.filter(x => !x).length;
  stand.push({ ref, what, standing: bad ? 'unsound' : 'sound with a limit', why: bad ? `${t.length - bad} of ${t.length} recompute; ${bad} quoted figure(s) do not` : `${t.length} of ${t.length} quoted figures recompute from the kept output and the code`, limit: (roundNote.length ? `last-digit rounding in the record, not in the kept file: ${roundNote.join('; ')}; the 0.123791 papers.iv.s4_5 gives (not traced by the harvest) is pair_return.out:21 to six places; ` : '') + 'arithmetic only, on step 2\'s figures; the bound\'s derivation itself (majorant domination, Duhamel, the (12 beats)^r multiplier) is prose and is taken as generated; looseness at N=3, depth 1 is 5.6e4, so "10^5 to 10^7" holds for the N=6 boxes only' });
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
