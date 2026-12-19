#!/usr/bin/env node
// Step 3 for B14a (cone.b14a.species): is what the B14a work stands on sound today?
// Makes the checks code can make in a few minutes and writes SOUNDNESS.tsv beside itself.
// Patterned on study/forward/kernel.a5.omitted_bound/soundness.mjs (same record, document and proof loops);
// the item lists and the draft/probe/copy checks are new for B14a.
// Run again:  node study/forward/cone.b14a.species/soundness.mjs
//   env TREE (default: this worktree), BASE (fwd-base worktree), STUDY (CIRISStudy, read only),
//   NO_LEAN=1 to skip the Lean build and axiom prints, ELAN_BIN (default ~/.elan/bin), SCRATCH.
// Reads only, except SOUNDNESS.tsv here and build/axiom logs in SCRATCH. Never runs lake update or lake exe cache.
// The CONTENT of every item is taken as generated, not re-checked (the research lead's rule).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TREE = process.env.TREE || path.resolve(HERE, '../../..');
const BASE = process.env.BASE || '/Users/macmini/CIRISHolon-wt/fwd-base';
const STUDY = process.env.STUDY || '/Users/macmini/CIRISStudy';
const SCR = process.env.SCRATCH || '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/cone.b14a.species/sound';
const PROBE = '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/cone.b14a.species/lean/SpeciesProbe.lean';
fs.mkdirSync(SCR, { recursive: true });
const STORES = [
  { name: 'holon', dir: `${STUDY}/fields/nature/holon` },
  { name: 'holon-documents', dir: `${STUDY}/fields/nature/holon-documents` },
];
const sh = (cmd, args, opt = {}) => { try { return execFileSync(cmd, args, { cwd: TREE, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...opt }); } catch { return null; } };
const git = (...a) => sh('git', a);
const gitIn = (dir, ...a) => sh('git', a, { cwd: dir });
const gitBuf = (...a) => { try { return execFileSync('git', a, { cwd: TREE, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return null; } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const show = (c, p) => gitBuf('show', `${c}:${p}`);
const isAnc = (a, b) => sh('git', ['merge-base', '--is-ancestor', a, b]) !== null;
const HEAD = (git('rev-parse', 'HEAD') || '').trim();
const ORIGIN = (git('rev-parse', 'origin/main') || '').trim();
const tsv = (f) => { if (!fs.existsSync(f)) return []; const L = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); const h = L[0].split('\t'); return L.slice(1).map(l => Object.fromEntries(l.split('\t').map((v, i) => [h[i], v]))); };
const jsonl = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];

const rows = [], stand = [];
const add = (ref, what, check, by, result) => rows.push({ ref, what, check, by, result: String(result).replace(/\s+/g, ' ') });

// ---------------- stores ----------------
const rec = new Map(), where = new Map(), comparisons = new Map(), links = [], uses = new Map();
const folders = STORES.map(s => ({ store: s.name, dir: `${s.dir}/store/records` }));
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
// disputed lists, again and settle runs: every file under harness/runs/holon_* named disputed.tsv, again.json, settle.json
const disputeFiles = [];
const walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${n.name}`; if (n.isDirectory()) walk(p); else if (/^(disputed\.tsv|again\.json|settle\.json)$/.test(n.name)) disputeFiles.push({ p, text: fs.readFileSync(p, 'utf8') }); } };
for (const d of fs.readdirSync(`${STUDY}/harness/runs`)) if (d.startsWith('holon')) walk(`${STUDY}/harness/runs/${d}`);
const waiting = STORES.flatMap(s => jsonl(`${s.dir}/store/waiting.jsonl`));
// the checker: each folder alone, and the two forward folders together (B14a's records cite B16a's)
const checker = new Map();
const runCheck = (dir, tag) => { const out = sh('python3', ['-B', `${STUDY}/format/study.py`, 'check', dir], { cwd: '/' }) || ''; for (const l of out.split('\n')) { const m = l.match(/^(holds|pending|fails)\s+(\S+?)(?::\s*(.*))?$/); if (m) checker.set(tag + m[2], m[1] + (m[3] ? ` (${m[3]})` : '')); } return out; };
for (const f of folders) runCheck(f.dir, '');
const JOINT = path.join(SCR, 'joint_records'); fs.rmSync(JOINT, { recursive: true, force: true }); fs.mkdirSync(JOINT, { recursive: true });
for (const d of ['cone.b14a.species', 'cone.b16a.quantitative']) for (const n of fs.readdirSync(`${TREE}/study/forward/${d}/records`)) fs.copyFileSync(`${TREE}/study/forward/${d}/records/${n}`, `${JOINT}/${n}`);
const jointOut = runCheck(JOINT, 'joint:');

function digestCheck(value) {
  const e = filesIdx.get(value);
  if (!e) return { ok: null, text: `${value.slice(0, 12)}: not in files.jsonl` };
  if (e.kind === 'experiment') { const p = `${e.store.dir}/store/${e.path}`; const ok = fs.existsSync(p) && sha(fs.readFileSync(p)) === value; return { ok, text: `${e.path}: ${ok ? 'matches the store file' : 'DIFFERS from the store file'}` }; }
  const p = e.at || e.path; const at = [];
  const w = path.join(TREE, p); if (fs.existsSync(w) && sha(fs.readFileSync(w)) === value) at.push('worktree');
  const m = show('origin/main', p); if (m && sha(m) === value) at.push('origin/main');
  if (at.length) return { ok: true, text: `${p}: matches at ${at.join(' and ')}` };
  const c = e.commit && show(e.commit, p);
  if (c && sha(c) === value) return { ok: false, changed: true, text: `${p}: CHANGED since ${e.commit.slice(0, 8)}` };
  return { ok: false, missing: true, text: `${p}: no file with this digest found` };
}
function placeCheck(pl) {
  const b = show(pl.commit, pl.path); if (!b) return { ok: false, text: `${pl.path} MISSING at ${String(pl.commit).slice(0, 8)}` };
  const n = b.toString('utf8').split('\n').length; const m = String(pl.at || '').match(/(\d+)/);
  if (m && +m[1] > n) return { ok: false, text: `${pl.path}: line ${m[1]} beyond ${n} lines at ${pl.commit.slice(0, 8)}` };
  const same = (() => { const w = path.join(TREE, pl.path); return fs.existsSync(w) ? (sha(fs.readFileSync(w)) === sha(b) ? 'same bytes in the worktree' : 'worktree file differs') : 'NOT in the worktree'; })();
  return { ok: true, text: `${pl.path}${m ? ':' + m[1] : ''} exists at ${pl.commit.slice(0, 8)}; ${same}` };
}

// ---------------- 1. Study records ----------------
// [id, numbers to look for in traced.tsv, what step 2 said limits it (reading)]
const RECORDS = [
  ['cone.b16a.quantitative.set_or_member', [], 'pencil (J1-J11) checked by no machine; from draft 2, text unchanged at the freeze 530c4e2b; every B16a rule NOT-DECIDED'],
  ['cone.b16a.quantitative.thing', [], 'a definition; S carries no structure'],
  ['cone.b16a.quantitative.proof.cone_iff_cross', [], 'equalities only; no bound, no walk, says nothing about who is in S'],
  ['cone.b16a.quantitative.proof.independent_stiffness', [], 'does not say which pair case B14a is in'],
  ['cone.b16a.quantitative.proof.kept_fixed', [], 'algebra only; reading 1/3 as a membership question is the stake\'s reading'],
  ['papers.v.s3', [], 'open conclusion; no comparison'],
  ['conformance.unify.rca_contact_tier.s3_4', [], 'lists obligations, not results'],
  ['conformance.unify.rca_contact_tier.s3_3', [], 'a statement of what Lean proves; checker output not shown in the report'],
  ['conformance.unify.rca_kernel_bridges.s1_5', [], 'argued analytically, no run'],
  ['conformance.unify.effective_cone2.s2_4', ['3.07e-2', '1.73e-1', '2e-2'], 'evidence AGAINST an identified charged pole today'],
  ['conformance.unify.rca_gauge_cone1.s1_3', [], 'rule G-GC2 missed: no positive step-stable pair at L=18'],
  ['conformance.unify.rca_collective1.s4_2', [], 'evidence AGAINST an identified transverse pole today'],
  ['conformance.unify.hand6.s2', ['7.12e-4', '2.19e-2'], 'rule G-Z6 missed; a lesson for per-species residuals'],
  ['cone.b14a.species.plug', [], 'this step\'s own conclusion, from an unreviewed draft; obligations (1) and (3) wait on reads or a ruling'],
];
const expOf = (id) => id.replace(/\.s\d+(_\d+)?$/, '');
for (const [id, nums, limit] of RECORDS) {
  const what = 'study record'; const d = rec.get(id); const lim = [limit]; const why = []; let standing = 'taken as generated';
  if (!d) { add(id, what, 'record is in a store', 'code', 'NOT FOUND'); stand.push({ ref: id, what, standing: 'missing', why: 'no record with this id', limit: '' }); continue; }
  const f = where.get(id);
  add(id, what, 'record is in a store', 'code', `${f.store}; kind ${d.kind}, strength ${d.strength}, held ${d.held}, found ${d.found}`);
  const ck = checker.get(id) || 'not listed'; add(id, what, 'study.py check (its own folder)', 'code', ck);
  if (f.store.startsWith('forward/')) { const j = checker.get('joint:' + id); if (j) add(id, what, 'study.py check (b14a and b16a folders together)', 'code', j); }
  if (ck.startsWith('fails')) { standing = 'unsound'; why.push('the checker fails it'); } else if (ck.startsWith('pending')) lim.push(`checker: ${ck}`);
  if (/not reviewed|no person has reviewed|unreviewed/i.test(d.when || '')) add(id, what, '"when" says the draft is unreviewed', 'code', 'yes');
  else if (f.store.startsWith('forward/')) add(id, what, '"when" says the draft is unreviewed', 'code', 'NOT said in "when"');
  for (const g of d.grounds || []) {
    if (g.ref?.file) { const r = digestCheck(g.ref.file.value); add(id, what, `ground digest (${g.role})`, 'code', r.text); if (r.ok === false) { standing = r.changed ? 'changed' : 'missing'; why.push(r.text); } }
    if (g.ref?.place) { const r = placeCheck(g.ref.place); add(id, what, `ground place (${g.role})`, 'code', r.text); if (!r.ok) { standing = 'missing'; why.push(r.text); } }
    if (g.ref?.record) { const ok = rec.has(g.ref.record); add(id, what, `ground record (${g.role})`, 'code', `${g.ref.record}: ${ok ? 'exists' : 'NOT FOUND'}`); if (!ok) { standing = 'missing'; why.push(`cites missing record ${g.ref.record}`); } }
  }
  const cs = comparisons.get(id) || [];
  add(id, what, 'comparison (sealed, match)', 'code', cs.length ? cs.map(c => `${c.clause}: sealed ${typeof c.sealed === 'string' ? c.sealed : JSON.stringify(c.sealed)}, match ${c.match ?? '-'}`).join('; ') : 'none on record');
  for (const c of cs) if (c.match && c.match !== 'met') lim.push(`rule "${c.clause}" ${c.match}`);
  const ds = disputeFiles.filter(x => x.text.includes(id));
  add(id, what, 'on a disputed list, again or settle run', 'code', ds.length ? ds.map(x => x.p.split('/runs/')[1]).join(', ') : 'no');
  for (const x of ds) { const lines = x.text.split('\n').filter(l => l.includes(id)); const taskTies = lines.map(l => (l.match(/^([A-Z]\d+[a-z]?)\s*\|/) || [])[1]).filter(Boolean); if (taskTies.length && taskTies.every(t => !/^B1[46]a?$/.test(t))) lim.push(`named in ${x.p.split('/runs/')[1]} for task(s) ${[...new Set(taskTies)].join(',')}, not B14/B14a/B16`); else { lim.push(`named in ${x.p.split('/runs/')[1]}`); } }
  const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id));
  add(id, what, 'waits for a person (waiting.jsonl)', 'code', ws.length ? ws.map(w => `${w.record}: ${(w.why || []).join(',')}`).join('; ') : 'no');
  for (const w of ws) if (!/no_method_yet/.test((w.why || []).join())) lim.push(`${w.record} waits (${(w.why || []).join(',')})`);
  const ls = links.filter(l => l.from?.record === id || l.to?.record === id);
  const against = ls.filter(l => ['qualifies', 'corrects', 'contradicts'].includes(l.relation) && l.to?.record === id);
  add(id, what, 'links that qualify, correct or contradict it', 'code', against.length ? against.map(l => `${l.from.record} ${l.relation} it`).join('; ') : `none (${ls.length} links: ${[...new Set(ls.map(l => l.relation))].join(', ') || 'none'})`);
  for (const l of against) { if (l.relation === 'contradicts') { standing = 'disputed'; why.push(`contradicted by ${l.from.record}`); } else lim.push(`${l.relation} by ${l.from.record}`); }
  const us = uses.get(id) || []; add(id, what, 'tied to tasks (use records)', 'code', us.length ? us.map(u => `${(String(u.task).match(/(\b[A-Z]\d+[a-z]?\b)/) || [, '?'])[1]} as ${u.role}`).join(', ') : 'none');
  if (f.store.startsWith('holon')) {
    const ex = expOf(id); const sdir = STORES.find(s => s.name === f.store).dir; const ep = `${sdir}/store/experiments/${ex}.json`;
    if (fs.existsSync(ep)) {
      const e = JSON.parse(fs.readFileSync(ep, 'utf8'));
      add(id, what, 'experiment run again (store/experiments)', 'code', e.rerun?.missing ? `no: ${e.rerun.missing}` : JSON.stringify(e.rerun ?? 'no rerun field').slice(0, 160));
      if (e.report) { const w = fs.existsSync(path.join(TREE, e.report)) ? sha(fs.readFileSync(path.join(TREE, e.report))) : null; const m = show('origin/main', e.report); const ok = e.report_sha256 && (w === e.report_sha256 || (m && sha(m) === e.report_sha256)); add(id, what, 'report digest', 'code', `${e.report}: ${ok ? 'matches' + (w === e.report_sha256 ? ' (worktree)' : ' (origin/main)') : 'DIFFERS'}`); if (!ok) { standing = 'changed'; why.push(`report ${e.report} differs from the store digest`); } }
    } else add(id, what, 'experiment run again (store/experiments)', 'code', `no experiment file ${ex}.json`);
    const b = bank.get(ex); add(id, what, 'bank row', 'code', b ? `sealed ${b.sealed}; numbers ${b.numbers}; rerun ${b.rerun}` : 'no bank row');
    for (const s of sealed.get(ex) || []) { const anc = s.plan_commit !== s.report_commit && isAnc(s.plan_commit, s.report_commit); add(id, what, 'plan frozen before the report (git ancestry)', 'code', `${s.plan} ${String(s.plan_commit).slice(0, 8)} -> ${String(s.report_commit).slice(0, 8)}: ${anc ? 'yes' : 'NO'}`); if (!anc) lim.push(`${s.plan} not frozen before the report`); }
    for (const n of nums) { const t = (traced.get(ex) || []).filter(r => r.number === n); add(id, what, `number ${n} in a kept file (traced.tsv)`, 'code', t.length ? t.map(r => r.how === 'not found' ? 'NOT FOUND' : `${r.reach} in ${r.file} ${r.at}`).join('; ') : 'not looked for by the tracer'); if (!t.some(r => r.reach === 'named')) lim.push(`${n} not traced to a named kept file`); }
  }
  if (standing === 'taken as generated') why.push('exists where named; code checks found nothing against it; content not re-checked');
  stand.push({ ref: id, what, standing, why: [...new Set(why)].join('; '), limit: lim.filter(Boolean).join('; ') });
}

// ---------------- 2. documents (places) ----------------
// [ref, commit, path, [[line or 'a-b', regexp expected there (within +-2 lines)]], limit (reading)]
const STAKE = 'conformance/unify/B16A_CONE_THEOREM_STAKE.md';
const DOCS = [
  ['B16A stake section 6 and section 13 (frozen)', '530c4e2b', STAKE, [['385-436', /whether S enters/i], ['651-683', /JOINT-AS-STATED/], ['651-683', /B14a/], ['651-683', /seven|corner/i]], 'a frozen stake, not a result: no Lean in it, every rule NOT-DECIDED; pencil J1-J11 checked by no machine'],
  ['END_TO_END_AUDIT_M4.md:282-322 (B14a section)', '9402562e', 'conformance/unify/END_TO_END_AUDIT_M4.md', [['282-322', /inductive Species/], ['282-322', /charged/], ['282-322', /transverse/], ['282-322', /new constructor/i]], 'readers\' page, reviewed by no person; its extension rule (a new constructor) edits earlier proofs by cases, against the task\'s ask; qualified by cone.b14a.species.link.extension.qualifies.audit_282'],
  ['GANTT.md:163 (B14a) with :159 (B5), :160 (B8, B10), :166 (B13-B14), :168 (B16)', '782a9714', 'GANTT.md', [[163, /B14a/], [159, /B5/], [160, /B8/], [166, /B13/], [168, /B16/]], 'a draft plan reviewed by no person; "identified" and "never empty" cannot both hold today, since no record identifies either pole'],
  ['GANTT.md:163 at the cited tree HEAD', '9402562e', 'GANTT.md', [[163, /B14a/], [159, /B5/], [160, /B8/]], 'as above'],
  ['MISFITS.md:96-98 (relational misfits)', '9402562e', 'conformance/gravity/MISFITS.md', [[96, /M-LONE-READ-FOR-A-JOINT/], [97, /M-READER-LEFT-OUT/], [98, /M-JOINT-NOT-MEASURED/]], 'registry rows absent from origin/main per the stake\'s section 14'],
  ['MISFITS.md:34, :43, :14 (M-POPULATION-CHOICE, M-VACUOUS-SUCCESS, M-JOINT-PASS-REGION)', '9402562e', 'conformance/gravity/MISFITS.md', [[34, /M-POPULATION-CHOICE/], [43, /M-VACUOUS-SUCCESS/], [14, /M-JOINT-PASS-REGION/]], ''],
  ['CLAUDE.md:63 (seven slow corners)', '9402562e', 'CLAUDE.md', [[63, /seven/i], [63, /third|1\/3/i]], 'a statement in the project notes, not a pole identification'],
  ['study/forward/gantt_reevaluation.json B14a entry (742-758)', 'HEAD', 'study/forward/gantt_reevaluation.json', [['742-758', /B14a/], ['742-758', /not started/]], 'forward reevaluation, unreviewed; not a Study record'],
  ['STEELMAN_GANTT_DELTA.md:175', 'HEAD', 'study/forward/STEELMAN_GANTT_DELTA.md', [[175, /B14a.*each species/]], 'line 175 names the steelman line 59 (step 2 cited line 58); it does not name cone_iff_cross itself'],
];
for (const [ref, commit, p, checks, limit] of DOCS) {
  const what = 'evidence file'; const why = []; let standing = 'taken as generated'; const lim = limit ? [limit] : [];
  const full = (git('rev-parse', commit) || '').trim();
  const b = show(commit, p);
  if (!b) { add(ref, what, 'file exists at the cited commit', 'code', `${p} MISSING at ${commit}`); stand.push({ ref, what, standing: 'missing', why: `${p} not at ${commit}`, limit: '' }); continue; }
  const L = b.toString('utf8').split('\n');
  add(ref, what, 'file exists at the cited commit', 'code', `${p} at ${full.slice(0, 8)}, ${L.length} lines; commit is an ancestor of HEAD: ${isAnc(full, HEAD) ? 'yes' : 'NO'}`);
  for (const [at, re] of checks) {
    const [a, z] = String(at).includes('-') ? at.split('-').map(Number) : [Math.max(1, at - 2), at + 2];
    const hit = L.slice(a - 1, z).findIndex(l => re.test(l));
    add(ref, what, `${re} at line(s) ${at}`, 'code', hit >= 0 ? `found at line ${a + hit}` : `NOT found in lines ${a}-${z}`);
    if (hit < 0) { standing = 'changed'; why.push(`${re} not at ${at}`); }
  }
  const w = path.join(TREE, p); const wsame = fs.existsSync(w) ? sha(fs.readFileSync(w)) === sha(b) : null;
  add(ref, what, 'same bytes in the worktree today', 'code', wsame === null ? 'NOT in the worktree' : wsame ? 'yes' : 'no (the file moved on since the cited commit; cited lines checked at the cited commit)');
  const m = show('origin/main', p); add(ref, what, 'on origin/main', 'code', m ? (sha(m) === sha(b) ? 'yes, same bytes' : 'yes, different bytes') : 'NO');
  if (p === STAKE) {
    const baseHead = (gitIn(BASE, 'rev-parse', 'HEAD') || '').trim();
    const dBase = gitIn(BASE, 'diff', '--stat', '530c4e2b', '--', p); const dWork = gitIn(BASE, 'status', '--short', '--', p);
    add(ref, what, 'fwd-base: no change since the freeze (committed or uncommitted)', 'code', `fwd-base HEAD ${baseHead.slice(0, 8)}; diff vs 530c4e2b: ${dBase && dBase.trim() ? dBase.trim() : 'none'}; working tree: ${dWork && dWork.trim() ? dWork.trim() : 'clean'}`);
    add(ref, what, 'fwd-b: same bytes as the freeze', 'code', wsame ? 'yes' : 'NO');
    if ((dBase && dBase.trim()) || (dWork && dWork.trim()) || !wsame) { standing = 'changed'; why.push('stake changed since freeze'); }
    const s6 = L.slice(384, 436).join('\n');
    add(ref, what, 'section 6 range says S has no Nonempty/Fintype hypothesis', 'code', /Nonempty|Fintype/.test(L.join('\n')) ? `Nonempty or Fintype named in the stake (lines ${L.map((l, i) => /Nonempty|Fintype/.test(l) ? i + 1 : 0).filter(Boolean).slice(0, 8).join(',')})` : 'neither word in the stake');
    add(ref, what, 'K2 routed to B14a', 'code', L.map((l, i) => /K2/.test(l) && /B14a/.test(l) ? i + 1 : 0).filter(Boolean).join(',') || 'no line names both K2 and B14a');
    const aud = sh('python3', ['-B', 'Audit/prereg_audit.py', STAKE]);
    add(ref, what, 'python3 -B Audit/prereg_audit.py on the stake (worktree copy)', 'code', aud === null ? 'exit nonzero or not run (see the stake\'s own audit log in fwd-base)' : aud.trim().split('\n').slice(-2).join(' | ').slice(0, 300));
    void s6;
  }
  if (standing === 'taken as generated') why.push('exists where named; cited lines say what was cited; content not re-checked');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------------- 3. proofs ----------------
// [module, line, name, binder patterns that must appear in the declaration text, limit (reading)]
const PROOFS = [
  ['ContactEndToEnd', 101, 'cone_iff_cross', [/\{S : Type\*\}/, /0 < ZE/, /0 < ZB/, /EffectiveCone D \(Real\.sqrt \(ZB \/ ZE\)\) ↔ ∀ s, x s \* ZE = ZB \* t s|EffectiveCone .*↔ ∀ s, x s \* ZE = ZB \* t s/], 'equalities only; no bound; says nothing about who is in S or whether S is inhabited'],
  ['ContactEndToEnd', 128, 'independent_stiffness', [/0 < v/], 'does not say which pair case applies'],
  ['ContactEndToEnd', 142, 'contact_end_to_end', [/\{S : Type\*\}|S : Type\*/, /cross : ∀ s, x s \* ZE = ZB \* t s/], 'cross is a hypothesis; CC8 (a measured cross) is owed'],
  ['RelationalEndToEnd', 538, 'EffectiveCone', [/\{Species : Type\*\}/, /0 < c/, /if i = j then c\s*\^\s*2 else 0/], 'holds vacuously over an empty Species type (a definition, not a theorem)'],
  ['RelationalEndToEnd', 588, 'rca_end_to_end', [/EffectiveCone/], 'takes the cone as a premise'],
  ['KeptLeak', 135, 'kept_fixed', [/0 < c/, /-4 \* c \+ 4 \/ \(9 \* c\) = 0 ↔ c = 1 \/ 3/], 'algebra only; not a pole read; the slow corners as members of S is the stake\'s reading'],
  ['KeptLeak', 105, 'end_form', [], 'algebra only'],
  ['Forced', 140, 'corner_alone', [], 'orbit shares, not poles; gives no member of S'],
  ['Forced', 130, 'corner_thirds_seven', [/n ≠ fun _ => false/], 'orbit shares, not poles'],
  ['ReadStack', 55, 'kept_three_thirds', [], 'does not say which poles exist under each reader'],
  ['ReadStack', 71, 'fresh_three_thirds', [], 'as above'],
  ['CompoundKeep', 301, 'frame_read_count_log', [], 'a count by decide, not a pole identification'],
];
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
const nsOf = (L, line) => { const st = []; for (let i = 0; i < line - 1; i++) { let m; if ((m = L[i].match(/^namespace\s+(\S+)/))) st.push(m[1]); else if ((m = L[i].match(/^end\s+(\S+)/)) && st.length && st[st.length - 1] === m[1]) st.pop(); } return st.join('.'); };
const declText = (L, at) => { const out = [L[at - 1]]; for (let i = at; i < L.length && i < at + 40; i++) { if (DECL.test(L[i]) || /^\/--|^\/-!/.test(L[i].trim())) break; out.push(L[i]); if (/:=\s*(by)?\s*$|:= by|^\s*where\s*$/.test(L[i]) && !/structure/.test(L[at - 1])) break; } return out.join('\n'); };
const rootImports = (reader) => { const seen = new Set(); const q = ['CIRISHolon']; while (q.length) { const m = q.pop(); if (seen.has(m)) continue; seen.add(m); const t = reader(`lean/${m.replace(/\./g, '/')}.lean`); if (!t) continue; for (const l of t.split('\n')) { const x = l.match(/^import\s+(CIRISHolon\S*)/); if (x) q.push(x[1]); } } return seen; };
const reachMain = rootImports(p => show('origin/main', p)?.toString('utf8'));
const reachHead = rootImports(p => fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p), 'utf8') : null);
const axNames = []; // [ref, fully qualified name]
for (const [mod, line, name, pats, limit] of PROOFS) {
  const ref = `CIRISHolon@9402562e:lean/CIRISHolon/${mod}.lean:${line} ${name}`; const what = 'proof'; const why = []; const lim = [limit]; let standing = 'sound with a limit';
  const p = `lean/CIRISHolon/${mod}.lean`; const t = fs.readFileSync(path.join(TREE, p), 'utf8'); const L = t.split('\n');
  const m = L[line - 1] && L[line - 1].match(DECL);
  const ok = m && m[2].replace(/[:({\[].*$/, '') === name;
  add(ref, what, 'declaration at the cited line (worktree)', 'code', ok ? `line ${line}: ${m[1]} ${name}` : `NOT at line ${line}`);
  if (!ok) { standing = 'changed'; why.push('not at cited line'); }
  const cited = show('9402562e', p), main = show('origin/main', p);
  add(ref, what, 'same bytes at 9402562e, in the worktree and on origin/main', 'code', `9402562e ${cited && sha(cited) === sha(Buffer.from(t)) ? 'same' : 'DIFFERS'}; origin/main ${main ? (sha(main) === sha(Buffer.from(t)) ? 'same' : 'DIFFERS') : 'absent'}`);
  add(ref, what, 'imported by the root on origin/main (so CI\'s lake build checks it)', 'code', reachMain.has(`CIRISHolon.${mod}`) ? 'yes' : 'NO');
  if (ok) { const dt = declText(L, line); for (const re of pats) { const h = re.test(dt); add(ref, what, `stated binder/conclusion ${re}`, 'code', h ? 'present' : 'NOT present in the declaration text'); if (!h) { lim.push(`pattern ${re} not matched by grep (wording may differ)`); } } }
  const sorry = (t.match(/\bsorry\b/g) || []).length, ax = L.filter(l => /^\s*axiom\s/.test(l)).length;
  add(ref, what, 'sorry / axiom declarations in the file (grep)', 'code', `sorry ${sorry}, axiom ${ax}`);
  if (sorry || ax) { standing = 'unsound'; why.push(`file has sorry ${sorry} or axiom ${ax}`); }
  if (ok && /theorem|lemma/.test(m[1])) { const ns = nsOf(L, line); axNames.push([ref, ns ? `${ns}.${name}` : name]); }
  stand.push({ ref, what, standing, why: why.join('; ') || 'exists as cited, same bytes as origin/main, imported by the root; axioms below', limit: lim.join('; ') });
}

// ---------------- 4. Lean on this machine ----------------
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const env = { ...process.env, PATH: `${ELAN}:${process.env.PATH}` };
const LEANDIR = path.join(TREE, 'lean');
const run = (cmd, args, cwd = LEANDIR) => { const r = spawnSync(cmd, args, { cwd, env, encoding: 'utf8', maxBuffer: 1 << 28 }); return { code: r.status ?? -1, out: (r.stdout || '') + (r.stderr || '') }; };
const axioms = new Map(); const STD = new Set(['propext', 'Classical.choice', 'Quot.sound']);
const parseAx = (out) => { for (const m of out.matchAll(/'([^']+)' (?:depends on axioms:\s*\[([^\]]*)\]|(does not depend on any axioms))/g)) axioms.set(m[1], m[3] ? [] : m[2].split(',').map(s => s.trim()).filter(Boolean)); };
const DRAFT = 'lean/CIRISHolon/SpeciesDraft.lean';
const draftText = fs.readFileSync(path.join(TREE, DRAFT), 'utf8'); const DL = draftText.split('\n');
const draftThms = DL.map((l, i) => { const m = l.match(DECL); return m && /theorem|lemma/.test(m[1]) ? `CIRISHolon.SpeciesDraft.${m[2]}` : null; }).filter(Boolean);
const probeText = fs.existsSync(PROBE) ? fs.readFileSync(PROBE, 'utf8') : null;
const probeThms = probeText ? probeText.split('\n').map(l => { const m = l.match(DECL); return m && /theorem|lemma/.test(m[1]) ? `B14aProbe.${m[2]}` : null; }).filter(Boolean) : [];
let build = null, draftRun = null, probeRun = null, citedAx = null;
if (!process.env.NO_LEAN) {
  const mods = [...new Set(PROOFS.map(p => `CIRISHolon.${p[0]}`))];
  // CLAUDE.md: "Do not run lake build". The cited modules' .olean files in lean/.lake/build were built by step 2
  // (lake build, 2026-12-18 23:35-23:52). Here: check each exists and is newer than its source; lake env lean then uses them.
  const ol = mods.map(m => { const src = path.join(LEANDIR, m.replace(/\./g, '/') + '.lean'); const o = path.join(LEANDIR, '.lake/build/lib', m.replace(/\./g, '/') + '.olean'); return { m, ok: fs.existsSync(o) && fs.statSync(o).mtimeMs >= fs.statSync(src).mtimeMs, at: fs.existsSync(o) ? fs.statSync(o).mtime.toISOString() : 'absent' }; });
  fs.writeFileSync(path.join(SCR, 'build.log'), `${new Date().toISOString()}\nno lake build (CLAUDE.md); oleans:\n${ol.map(x => `${x.m} ${x.at} ${x.ok ? 'newer than source' : 'STALE or ABSENT'}`).join('\n')}\n`);
  build = { code: ol.every(x => x.ok) ? 0 : 1, mods, done: ol.every(x => x.ok), errs: 0, sorry: 0, built: 0, replayed: ol.filter(x => x.ok).length, ol };
  const af = path.join(SCR, 'CitedAxioms.lean');
  fs.writeFileSync(af, mods.map(m => `import ${m}`).join('\n') + '\n' + axNames.map(n => `#print axioms ${n[1]}`).join('\n') + '\n');
  const a = run('nice', ['-n', '19', 'lake', 'env', 'lean', af]); fs.writeFileSync(path.join(SCR, 'cited_axioms.out'), a.out + `\nexit ${a.code}\n`); parseAx(a.out); citedAx = a;
  // the draft, built alone from a scratch copy with #print axioms appended (the tree copy is not touched)
  const dc = path.join(SCR, 'SpeciesDraft_axioms.lean'); fs.writeFileSync(dc, draftText + '\n' + draftThms.map(n => `#print axioms ${n}`).join('\n') + '\n');
  draftRun = run('nice', ['-n', '19', 'lake', 'env', 'lean', dc]); fs.writeFileSync(path.join(SCR, 'draft.out'), draftRun.out + `\nexit ${draftRun.code}\n`); parseAx(draftRun.out);
  if (probeText) { const pc = path.join(SCR, 'SpeciesProbe_axioms.lean'); fs.writeFileSync(pc, probeText + '\n' + probeThms.map(n => `#print axioms ${n}`).join('\n') + '\n'); probeRun = run('nice', ['-n', '19', 'lake', 'env', 'lean', pc]); fs.writeFileSync(path.join(SCR, 'probe.out'), probeRun.out + `\nexit ${probeRun.code}\n`); parseAx(probeRun.out); }
}
{
  const ref = 'Lean toolchain and the build of the cited modules here (fwd-b/lean)'; const what = 'instrument';
  const ver = process.env.NO_LEAN ? 'not run' : run('lean', ['--version']).out.trim().slice(0, 80);
  const pin = ((fs.readFileSync(path.join(LEANDIR, 'lakefile.toml'), 'utf8').match(/rev = "([0-9a-f]{40})"/) || [])[1]) || '?';
  const have = (sh('git', ['-C', path.join(LEANDIR, '.lake/packages/mathlib'), 'rev-parse', 'HEAD']) || '').trim();
  add(ref, what, 'lean --version', 'code', ver);
  add(ref, what, 'lean-toolchain pin', 'code', fs.readFileSync(path.join(LEANDIR, 'lean-toolchain'), 'utf8').trim());
  add(ref, what, 'Mathlib checkout is the pinned rev', 'code', `${have.slice(0, 12)} ${have === pin ? 'IS' : 'is NOT'} lakefile.toml's ${pin.slice(0, 12)}`);
  add(ref, what, 'built .olean of each cited module exists and is newer than its source (no lake build, per CLAUDE.md)', 'code', build ? `${build.replayed} of ${build.mods.length} fresh: ${build.ol.map(x => `${x.m.replace('CIRISHolon.', '')} ${x.at.slice(0, 16)}`).join(', ')}; log ${SCR}/build.log` : 'not run');
  add(ref, what, '#print axioms of the cited theorems', 'code', citedAx ? `${axNames.length} asked, ${axNames.filter(n => axioms.has(n[1])).length} answered; outside the standard three: ${axNames.filter(n => (axioms.get(n[1]) || []).some(x => !STD.has(x))).map(n => n[1]).join(', ') || 'none'}` : 'not run');
  const ok = build && build.code === 0 && /4\.14\.0/.test(ver) && have === pin;
  stand.push({ ref, what, standing: process.env.NO_LEAN ? 'unchecked' : ok ? 'sound with a limit' : 'changed', why: ok ? 'pinned Lean and Mathlib; fresh oleans from step 2\'s build; lake env lean answered' : 'see checks', limit: 'lake build not rerun here (CLAUDE.md); oleans from step 2\'s build 2026-12-18 23:35-23:52; lake prints "manifest out of date"; lake update not run' });
}
for (const [ref, name] of axNames) { const v = axioms.get(name); add(ref, 'proof', '#print axioms here', 'code', v ? (v.length ? v.join(', ') : 'none') : 'not answered'); const s = stand.find(x => x.ref === ref); if (v && v.some(x => !STD.has(x))) { s.standing = 'unsound'; s.why += '; nonstandard axiom'; } if (!v && !process.env.NO_LEAN) s.limit += '; axioms not answered'; }
// the draft
{
  const ref = 'CIRISHolon@34d65b46:lean/CIRISHolon/SpeciesDraft.lean'; const what = 'proof'; const why = []; const lim = ['a draft no person has reviewed; not imported by the root so CI does not build it; Reader, PairCase, LeftOut and pairCase are tags the types cannot check; membership in content (an identified pole) is not in the types'];
  let standing = 'sound with a limit';
  const blob = show('34d65b46', DRAFT); add(ref, what, 'worktree file is the committed blob at 34d65b46', 'code', blob && sha(blob) === sha(Buffer.from(draftText)) ? 'yes' : 'NO');
  add(ref, what, '34d65b46 is an ancestor of HEAD', 'code', isAnc('34d65b46', HEAD) ? 'yes' : 'NO');
  add(ref, what, 'on origin/main', 'code', show('origin/main', DRAFT) ? 'yes' : 'no (local draft; no checker but this machine has run it)');
  add(ref, what, 'imported by the root here', 'code', reachHead.has('CIRISHolon.SpeciesDraft') ? 'YES' : 'no');
  add(ref, what, 'sorry / axiom declarations (grep)', 'code', `sorry ${(draftText.match(/\bsorry\b/g) || []).length}, axiom ${DL.filter(l => /^\s*axiom\s/.test(l)).length}`);
  const want = ['species_cone_iff_cross', 'cone_restrict', 'within_restrict', 'cone_sum_iff', 'within_sum_iff', 'cross_sum_iff', 'empty_cone_vacuous', 'species_cone_can_fail', 'finite_uniform', 'slow_member_eps', 'species_card'];
  const missing = want.filter(n => !draftThms.includes(`CIRISHolon.SpeciesDraft.${n}`));
  add(ref, what, 'theorems step 2 named are declared', 'code', missing.length ? `MISSING: ${missing.join(', ')}` : `all ${want.length} declared (${draftThms.length} theorems in the file)`);
  add(ref, what, 'instances Fintype and Nonempty on Species', 'code', `Fintype: ${/deriving[^\n]*Fintype|instance[^\n]*Fintype/.test(draftText) ? 'yes' : 'NO'}; Nonempty: ${/instance : Nonempty Species/.test(draftText) ? 'yes' : 'NO'}`);
  add(ref, what, 'Species has exactly the constructors charged and transverse', 'code', (() => { const i = DL.findIndex(l => /^inductive Species/.test(l)); const cs = []; for (let k = i + 1; k < DL.length && !/^\S/.test(DL[k]); k++) { const m = DL[k].match(/^\s*\|\s*(\w+)/); if (m) cs.push(m[1]); } return cs.join(', '); })());
  add(ref, what, 'lake env lean on a scratch copy with #print axioms (fwd-b/lean library)', 'code', draftRun ? `exit ${draftRun.code}; error lines ${(draftRun.out.match(/error:/g) || []).length}; warning lines ${(draftRun.out.match(/warning:/g) || []).filter(Boolean).length - (draftRun.out.match(/manifest out of date/g) || []).length}; log ${SCR}/draft.out` : 'not run');
  const dax = draftThms.map(n => [n, axioms.get(n)]);
  add(ref, what, '#print axioms of every theorem in the draft', 'code', draftRun ? `${dax.filter(x => x[1]).length} of ${dax.length} answered; outside the standard three: ${dax.filter(x => (x[1] || []).some(a => !STD.has(a))).map(x => x[0]).join(', ') || 'none'}` : 'not run');
  // copies of the stake's section 3.1: compare with ConeQuant.lean in fwd-base (untracked) and with the frozen stake text
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const grab = (txt, re) => { const L = txt.split('\n'); const i = L.findIndex(l => re.test(l)); if (i < 0) return null; const out = [L[i]]; for (let k = i + 1; k < L.length && /^\s+\S/.test(L[k]); k++) out.push(L[k]); return norm(out.join('\n')); };
  const cq = fs.existsSync(`${BASE}/lean/CIRISHolon/ConeQuant.lean`) ? fs.readFileSync(`${BASE}/lean/CIRISHolon/ConeQuant.lean`, 'utf8') : '';
  const stakeTxt = (show('530c4e2b', STAKE) || '').toString('utf8');
  for (const re of [/^def crossResidual/, /^structure EffectiveConeWithin/]) {
    const a = grab(draftText, re), b = grab(cq, re), s = grab(stakeTxt, re);
    add(ref, what, `copy ${re.source.replace(/\^|\\/g, '')} matches ConeQuant.lean (fwd-base, untracked) and the frozen stake text`, 'code', `ConeQuant: ${a && b ? (a === b ? 'same (whitespace normalized)' : 'DIFFERS') : 'not found'}; stake 530c4e2b: ${a && s ? (a === s ? 'same (whitespace normalized)' : 'DIFFERS') : 'not found as a line start'}`);
    if (a && b && a !== b) { lim.push(`copy ${re.source} differs from ConeQuant`); }
  }
  if (draftRun && draftRun.code !== 0) { standing = 'unsound'; why.push('does not build here'); }
  if (dax.some(x => (x[1] || []).some(a => !STD.has(a)))) { standing = 'unsound'; why.push('nonstandard axiom'); }
  stand.push({ ref, what, standing: process.env.NO_LEAN ? 'unchecked' : standing, why: why.join('; ') || 'built here on fwd-b\'s own library, standard axioms only; draft checks only because it was built here', limit: lim.join('; ') });
}
// the scratch probe
{
  const ref = 'scratch:SpeciesProbe.lean (step 2 probe)'; const what = 'proof'; const lim = ['scratch only, not committed, read by no one; superseded by SpeciesDraft.lean (same results: restriction, sum, empty vacuity, cone_iff_cross at a two-constructor type)'];
  if (!probeText) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'scratch file gone', limit: '' }); }
  else {
    add(ref, what, 'file exists', 'code', `${PROBE}, sha256 ${sha(Buffer.from(probeText)).slice(0, 16)}`);
    add(ref, what, 'sorry / axiom (grep)', 'code', `sorry ${(probeText.match(/\bsorry\b/g) || []).length}, axiom ${probeText.split('\n').filter(l => /^\s*axiom\s/.test(l)).length}`);
    add(ref, what, 'lake env lean here with #print axioms', 'code', probeRun ? `exit ${probeRun.code}; error lines ${(probeRun.out.match(/error:/g) || []).length}; ${probeThms.map(n => `${n}: ${(axioms.get(n) || ['not answered']).join(',')}`).join('; ')}` : 'not run');
    const ok = probeRun && probeRun.code === 0 && probeThms.every(n => (axioms.get(n) || ['x']).every(a => STD.has(a)));
    stand.push({ ref, what, standing: process.env.NO_LEAN ? 'unchecked' : ok ? 'sound with a limit' : 'unsound', why: ok ? 'built here, standard axioms' : 'did not build or nonstandard axioms', limit: lim.join('; ') });
  }
}
// ConeQuant.lean in fwd-base (another job's draft, not on this branch)
{
  const ref = '/Users/macmini/CIRISHolon-wt/fwd-base/lean/CIRISHolon/ConeQuant.lean (untracked)'; const what = 'proof';
  const p = `${BASE}/lean/CIRISHolon/ConeQuant.lean`;
  if (!fs.existsSync(p)) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'gone', limit: '' }); }
  else {
    const t = fs.readFileSync(p, 'utf8'); const L = t.split('\n');
    add(ref, what, 'file exists; tracked by git in fwd-base', 'code', `${L.length} lines; git status: ${(gitIn(BASE, 'status', '--short', '--', 'lean/CIRISHolon/ConeQuant.lean') || '').trim() || 'tracked, clean'}; in fwd-b: ${fs.existsSync(path.join(TREE, 'lean/CIRISHolon/ConeQuant.lean')) ? 'yes' : 'no'}`);
    add(ref, what, 'definitions at lines 24-37', 'code', ['crossResidual', 'EffectiveConeWithin'].map(n => `${n}: line ${L.findIndex(l => new RegExp(`(def|structure) ${n}`).test(l)) + 1}`).join(', '));
    add(ref, what, 'sorry (grep, comments included)', 'code', `${(t.match(/\bsorry\b/g) || []).length}`);
    stand.push({ ref, what, standing: 'taken as generated', why: 'exists where named; another job\'s draft being written; not built or used by this work', limit: 'untracked and changing; not on this branch; SpeciesDraft does not import it' });
  }
}
// the folder of B14a records as a whole
{
  const ref = 'study/forward/cone.b14a.species/records (29 records, commit 8cdf4aa4)'; const what = 'study record';
  const own = [...checker].filter(([k]) => !k.startsWith('joint:') && k.startsWith('cone.b14a.species.'));
  const joint = [...checker].filter(([k]) => k.startsWith('joint:cone.b14a.species.'));
  const cnt = (a) => ['holds', 'pending', 'fails'].map(s => `${a.filter(([, v]) => v.startsWith(s)).length} ${s}`).join(', ');
  add(ref, what, 'study.py check, folder alone', 'code', `${own.length} records: ${cnt(own)}`);
  add(ref, what, 'study.py check, with cone.b16a.quantitative alongside (merged copy in scratch)', 'code', `${joint.length} b14a records: ${cnt(joint)}; pending reasons: ${[...new Set(joint.filter(([, v]) => v.startsWith('pending')).map(([, v]) => (v.match(/\((.*)\)/) || [, ''])[1]))].join(', ')}`);
  const files = fs.readdirSync(`${TREE}/study/forward/cone.b14a.species/records`);
  const committed = files.every(n => { const b = show('8cdf4aa4', `study/forward/cone.b14a.species/records/${n}`); return b && sha(b) === sha(fs.readFileSync(`${TREE}/study/forward/cone.b14a.species/records/${n}`)); });
  add(ref, what, 'worktree records are the committed blobs at 8cdf4aa4', 'code', committed ? `yes (${files.length} files)` : 'NO');
  const authors = [...new Set(files.map(n => JSON.parse(fs.readFileSync(`${TREE}/study/forward/cone.b14a.species/records/${n}`, 'utf8')).author))];
  add(ref, what, 'author field', 'code', authors.join(' | '));
  const fails = joint.filter(([, v]) => v.startsWith('fails')).length + own.filter(([, v]) => v.startsWith('fails')).length;
  stand.push({ ref, what, standing: fails ? 'unsound' : 'sound with a limit', why: fails ? 'checker fails some' : 'checker: 0 fail; holds and pending as counted', limit: 'pending = uses with no signed method yet (no_method_yet); records written from an unreviewed draft' });
}

// ---------------- write ----------------
const esc = (s) => String(s ?? '').replace(/[\t\n]/g, ' ');
const out = ['ref\twhat\tcheck\tby\tresult'];
for (const r of rows) out.push([r.ref, r.what, r.check, r.by, r.result].map(esc).join('\t'));
out.push('', 'ref\twhat\tstanding\twhy\tlimit');
for (const s of stand) out.push([s.ref, s.what, s.standing, s.why, s.limit].map(esc).join('\t'));
out.push('', `# made by study/forward/cone.b14a.species/soundness.mjs at ${new Date().toISOString()}; worktree HEAD ${HEAD.slice(0, 8)}; origin/main ${ORIGIN.slice(0, 8)}; content of every item taken as generated, not re-checked`);
fs.writeFileSync(path.join(HERE, 'SOUNDNESS.tsv'), out.join('\n') + '\n');
console.log(`${rows.length} checks, ${stand.length} items`);
for (const s of stand) console.log(`${s.standing.padEnd(20)} ${s.ref}${s.why && s.standing !== 'taken as generated' ? '  -- ' + s.why.slice(0, 120) : ''}`);
