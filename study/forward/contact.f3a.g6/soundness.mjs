#!/usr/bin/env node
// Step 3 for F3a (G6) (contact.f3a.g6): is what the F3a stake would stand on sound today?
// Makes the checks code can make and writes SOUNDNESS.tsv beside itself. Adapted from
// study/forward/kernel.a5.omitted_bound/soundness.mjs (same record, document and result loops);
// the item lists, the Lean check (lake env lean per file, as CLAUDE.md asks, not lake build), the
// instrument re-runs and the arithmetic are new for F3a.
// Run again:  node study/forward/contact.f3a.g6/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_GH=1 to skip the CI look,
//   NO_LEAN=1 to skip Lean, ELAN_BIN (default ~/.elan/bin), SCRATCH (logs and *_Ax.lean copies),
//   SCRATCHWORK (step 2's scratch: ConstKick.lean, fibres.py, fibres.out).
// Reads only; writes SOUNDNESS.tsv and, in SCRATCH, one log and one axiom copy per Lean file.
// Never runs lake build, lake update or lake exe cache. Content of every item is taken as generated, not re-checked.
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
const CITED = '9402562e50e76d23ccfbb6e783a64b135161ad54';   // the worktree HEAD step 2's first reader read (fwd-b); the other two read at 6e0310b5 (DR)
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

function digestCheck(value, atRef) {
  const e = filesIdx.get(value);
  if (!e && atRef) { // a forward record's own file, not harvested: recompute at the path its "at" names
    const p = String(atRef).split(/[: ]/)[0]; const w = path.join(TREE, p);
    if (fs.existsSync(w)) { const ok = sha(fs.readFileSync(w)) === value; const c = (git('log', '-1', '--format=%h', '--', p) || '').trim();
      return { ok, changed: !ok, text: `${value.slice(0, 12)}: not in files.jsonl (not harvested); ${p} in the worktree ${ok ? 'matches' : 'DIFFERS'} (last commit to it ${c || 'none'}; on origin/main: ${show('origin/main', p) ? 'yes' : 'no'})` }; }
    return { ok: null, text: `${value.slice(0, 12)}: not in files.jsonl; ${p} not in the worktree` };
  }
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


const SCRATCHWORK = process.env.SCRATCHWORK || '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/contact.f3a.g6/work';

// ---------- 1. Study records ----------
// [id, figures to look for in traced.tsv, limit step 2's readers gave (reading)]
const waiting = STORES.flatMap(s => jsonl(`${s.dir}/store/waiting.jsonl`));
const RECORDS = [
  ['conformance.omega.drive_program1.s1', ['524,288', '32,768'], 'the drive at whole settings mod 32, frame level only; no chance in the stake; a sibling confirmation, not a proof of the converse'],
  ['conformance.omega.drive_program1.s1_6', ['172,800', '11,520'], '"by mode from no other start": the record\'s X2 kick is reproduced only on one class of starts; the only measured input under steelman.l805.kick_is_turn'],
  ['conformance.omega.drive_program1.s6', [], 'a scope statement: whether a physical wave follows the turned walk is not read'],
  ['conformance.omega.nu_derive1.s1', ['3.7e-14', '0.518'], 'no plan (bank 0 of 7); every read on record is diagonal in mode and has no place'],
  ['conformance.omega.nu_derive1.s0', [], 'its F3 use is on the disputed list (lesson mended to limit), waits for a person'],
  ['conformance.omega.nu_derive1.s0_3', ['2.0005', '4.74'], 'needs a moving read not in the record; one turning rate for all three patterns assumed'],
  ['conformance.unify.hand5_note.s3_2', [], 'a note; F3\'s premise use'],
  ['conformance.unify.hand5_note.s1', [], 'R-ONE used, not derived; h not fixed by the walk; F3a must not assume it'],
  ['conformance.unify.hand5_note.s3', [], 'open: delta_gamma(h) not computed, h* not derived'],
  ['conformance.unify.hand5_note.s4_3', [], 'open: delta and chi not derived; two runs owed'],
  ['conformance.unify.hand1_stage1.s3', [], 'argued with no run; tested by hand6.s0'],
  ['conformance.unify.hand6.s0', ['0.0127773', '639'], 'on B4\'s path G-Z6 was MISSED and Section 5 not run; amendment 5 after the report (bank)'],
  ['conformance.unify.nu_dose1_a5.s1_3', ['0.0056998', '0.6242268'], 'upper edge interpolated; bounds where F3b and B4 can put lambda*, not an input to F3a; amendments 6-8 after the report (bank)'],
  ['conformance.unify.rca_n_walker.s4_2', [], 'derived in Lean, no run, no plan: pair tests do not fix the set\'s term'],
  ['conformance.unify.rca_n_walker.s1_3', ['2.20e-17', '3.35e-16'], 'no plan, no comparison'],
  ['steelman.l805.kick_is_turn', [], '"exactly when" is stronger than the one-direction theorem; F3aDraft.walk_kick_not_exactly_proportional counts against the wording (forward link)'],
  ['steelman.l516.one_term.one_speed', [], 'red, owed: F3a hands it forward and does not turn it green'],
  ['steelman.l158.holds_strength', [], 'red, owed; hwhole is Owed'],
  ['steelman.l875.cancelling_term_owed', [], 'red, owed; the evaluation did not find 2.5e-3 in the LORENTZ records'],
  ['steelman.l805.compounded_leak', [], 'red on the graph through file-level grounds; CompoundKeep.Kb_zero_iff carries the zero set only; K_b as physical mass is not given by any theorem'],
  ['steelman.l805.link_read', [], 'red on the graph through file-level grounds; not load-bearing for F3a'],
  ['contact.f3a.g6.proof.kick_turn_iff_of_inj', [], 'a draft no one has reviewed; the converse needs FrameInjMod32, which the walk fails'],
  ['contact.f3a.g6.proof.walk_constant_kick_reverses', [], 'a draft no one has reviewed; proves (0,16,16) only'],
  ['contact.f3a.g6.proof.local_contact_turns_only_undriven', [], 'a draft; mode level only, a contact that sends each mode to exactly one mode'],
  ['contact.f3a.g6.proof.meeting_contact_kick_iff', [], 'a draft; the all-equal matrix of the meeting projector in relative modes (a Fourier fact) and the product-partner reduction are assumed, owed'],
  ['contact.f3a.g6.fact.frame_fibres_scan', [], 'floating point, tolerance 1e-9, unreviewed; only one of the three nontrivial constant kicks is proved in the draft (a second in a scratch file)'],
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
    if (g.ref?.file) { nd++; const r = digestCheck(g.ref.file.value, g.ref.at); add(id, what, `ground digest (${g.role})`, 'code', r.text); if (r.ok === false) { bad++; standing = r.changed ? 'changed' : (r.missing ? 'missing' : 'changed'); why.push(r.text); } }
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
    if (!isUse || /^(F3a?|F3b|G6|G7)$/.test(parts[0])) { standing = standing === 'taken as generated' ? 'disputed' : standing; why.push(`disputed: ${r.tie.slice(0, 90)}`); } else lim.push(`its tie to ${parts[0]} is disputed (not a tie this work uses)`);
  }
  // waiting for a person (store/waiting.jsonl)
  { const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id) || (w.cites || []).includes(id));
    add(id, what, 'waits for a person (waiting.jsonl)', 'code', ws.length ? ws.map(w => `${w.record.replace(id, '*')}: ${(w.why || []).join(',')}`).join('; ') : 'no');
    for (const w of ws) lim.push(`${/\.(f3a?|f3b|g6)\./.test(w.record) ? 'ITS TIE TO F3, F3a, F3b OR G6 WAITS' : 'a tie of it to another task waits'} (${w.record.replace('.' + id, '')}: ${(w.why || []).join(',')})`); }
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
    if (lean === 'success') { ci = `verify run ${r.databaseId} at ${r.headSha.slice(0, 8)} (${r.createdAt}): Lean job success; last change to lean/ on main is ${lastLean.slice(0, 8)}, an ancestor of it`; ciOK = true; break; }
    ci = `first run at or after ${lastLean.slice(0, 8)}: ${r.headSha.slice(0, 8)} Lean job ${lean || 'absent'}`;
  }
}
const FD = 'fd430a5648037040700b8c19ed79640cc2976e0a', DR = '6e0310b5fc90181644646f73737844fb6054f887';
// [file, cited commit, [[line, name]], carried or not reached (reading, from step 2)]
const PROOFS = [
  ['ForcedThree', FD, [[118, 'kick_proportional_is_turn']], 'one direction only; AddsAngles is a hypothesis; the docstring\'s "exactly when" (lines 30-34) is not what it proves'],
  ['DriveProgram', FD, [[73, 'AddsAngles'], [82, 'driven'], [110, 'driven_frame_scaled_mode'], [178, 'Period32'], [206, 'frame_period_32_mul'], [221, 'driven_frame_mod_32'], [288, 'walkTurn'], [303, 'walk_period32']], 'frame (group-element) level only; nothing on amplitudes, positions or a multi-walker kernel; whether frame walkTurn is one-to-one mod 32 is not here'],
  ['ClosedGroupHand', DR, [[81, 'branch_kick'], [98, 'kept_is_not_drive']], 'kept partners reach only the sign settings; three kept partners assumed'],
  ['Contact', CITED, [[151, 'pair_kept_iff'], [156, 'beat_beat_contracts']], 'about one walker\'s beat between contacts; the read\'s axis off z is a hypothesis; does not construct a contact'],
  ['ContactDensity', CITED, [[105, 'triple_invisible'], [87, 'conserved_iff'], [55, 'collective_contact'], [71, 'contact_phase']], 'occupancy algebra; pair tests do not fix the extension'],
  ['RelationalEndToEnd', CITED, [[125, 'frame_boundary_schedule_one_class'], [144, 'stationary_mixing_requires_distinct_reductions'], [158, 'heavyDoublet_comm_det'], [179, 'rank_one_no_CP']], 'no-go theorems for one-body or external schedules'],
  ['WordCost', CITED, [[326, 'pump_is_contact']], 'the contact is the pump a, taken uniform in momentum; no theorem identifies it with the momentum-following leak G(k)/3 (SURVEY_CONTACT_RATE)'],
  ['ReadLaw', CITED, [[31, 'law_is_subs'], [42, 'law_zero_iff']], 'a note\'s Lean; taken as generated'],
  ['WilsonRead', CITED, [], 'cited by file only (hand5_note.s1); R-ONE used, not derived'],
  ['Meeting', DR, [[90, 'meet_whole'], [98, 'meet_across_thing']], 'about reads, not kicks between modes'],
  ['CompoundKeep', DR, [[184, 'Kb_zero_iff'], [180, 'Kb_lt_one']], '0 < lambda <= 1 a hypothesis; K_b as physical mass not given'],
  ['LinkRead', DR, [[201, 'spectrum_kept'], [224, 'read_off_the_link_shows']], 'the link on both hops and read'],
  ['PairLine', DR, [[78, 'weight_is_first_power']], ''],
  ['OneSpeed', DR, [[299, 'cone_share'], [231, 'log_not_identity'], [261, 'zero_between']], 'one price only at isolated strengths, never as an identity; the walk does not fix the term\'s size'],
  ['F3aDraft', DR, [[81, 'kick_turn_iff_same_frame'], [88, 'kick_turn_of_congr_32'], [107, 'kick_turn_iff_of_inj'], [171, 'walk_constant_kick_reverses'], [191, 'walk_not_inj'], [203, 'walk_kick_not_exactly_proportional'], [221, 'circulant_kick_constant'], [233, 'constant_kick_proportional_iff'], [246, 'local_contact_turns_only_undriven'], [269, 'meeting_contact_kick_iff'], [292, 'partner_pays_the_kick']], 'FrameInjMod32 is a hypothesis of the converse; Part D assumes the meeting projector\'s matrix is 1 + cJ (Fourier fact owed) and that a contact sends each mode to exactly one mode; a draft no one has reviewed'],
];
const SIG = {
  kick_proportional_is_turn: [/AddsAngles/, /driven/],
  kick_turn_iff_of_inj: [/FrameInjMod32/, /AddsAngles/],
  walk_constant_kick_reverses: [/16/, /walkTurn/],
  local_contact_turns_only_undriven: [/ZMod N/],
  meeting_contact_kick_iff: [/3 ≤ Fintype\.card/],
  kept_is_not_drive: [/m = 1 ∨ m = -1|m = -1 ∨ m = 1/],
  Kb_zero_iff: [/0 < /, /≤ 1/],
  pair_kept_iff: [/hoff/],
};
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const SCR = process.env.SCRATCH || (fs.existsSync('/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/contact.f3a.g6') ? '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/contact.f3a.g6/sound' : fs.mkdtempSync(path.join(os.tmpdir(), 'f3a-')));
fs.mkdirSync(SCR, { recursive: true });
const leanEnv = { ...process.env, PATH: `${ELAN}:${process.env.PATH}` };
const run = (cmd, args, cwd) => { const r = spawnSync(cmd, args, { cwd, env: leanEnv, encoding: 'utf8', maxBuffer: 1 << 28 }); return { code: r.status ?? -1, out: (r.stdout || '') + (r.stderr || '') }; };
const LEANDIR = path.join(TREE, 'lean');
const nsOf = (L, line) => { const st = []; for (let i = 0; i < line - 1; i++) { let m; if ((m = L[i].match(/^namespace\s+(\S+)/))) st.push(m[1]); else if ((m = L[i].match(/^end\s+(\S+)/)) && st.length && st[st.length - 1] === m[1]) st.pop(); } return st.join('.'); };
const lineOf = (L, name, line) => { const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean); if (!hits.length) return 0; return line === null ? hits[0] : hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a); };
// Each file is checked alone with `lake env lean` (CLAUDE.md: check one file at a time; do not run lake build).
// The file's own source is elaborated afresh; its imports come from the .olean files already in lean/.lake/build.
// #print axioms is appended to a scratch copy of the file, so the axioms printed are of the source just elaborated.
let leanVer = 'not run (NO_LEAN)', mathlib = ''; const checked = new Map(), axioms = new Map();
const STD = new Set(['propext', 'Classical.choice', 'Quot.sound']);
const thmNames = (file, L, decls) => decls.map(([line, name]) => { const at = lineOf(L, name, line); if (!at || !/^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+)?(theorem|lemma)\s/.test(L[at - 1])) return null; const ns = nsOf(L, at); return [name, ns ? `${ns}.${name}` : name]; }).filter(Boolean);
function leanCheck(key, srcPath, names) {
  const src = fs.readFileSync(srcPath, 'utf8');
  const copy = path.join(SCR, `${key}_Ax.lean`);
  fs.writeFileSync(copy, src + '\n' + names.map(n => `#print axioms ${n[1]}`).join('\n') + '\n');
  let r; for (let k = 0; k < 6; k++) { r = run('nice', ['-n', '19', 'lake', 'env', 'lean', copy], LEANDIR); if (!/lock/i.test(r.out)) break; execFileSync('sleep', ['30']); }
  fs.writeFileSync(path.join(SCR, `${key}.log`), `${new Date().toISOString()}\nlake env lean ${copy}\n${r.out}\nexit ${r.code}\n`);
  const errs = (r.out.match(/: error:/g) || []).length, sorry = (r.out.match(/declaration uses 'sorry'/g) || []).length;
  const ax = new Map(); for (const m of r.out.matchAll(/'([^']+)' (?:depends on axioms:\s*\[([^\]]*)\]|(does not depend on any axioms))/g)) ax.set(m[1], m[3] ? [] : m[2].split(',').map(s => s.trim()).filter(Boolean));
  checked.set(key, { code: r.code, errs, sorry, log: path.join(SCR, `${key}.log`) }); axioms.set(key, ax);
}
if (!process.env.NO_LEAN) {
  leanVer = (run('lean', ['--version'], LEANDIR).out || '').trim().slice(0, 80);
  const pin = ((fs.readFileSync(path.join(LEANDIR, 'lakefile.toml'), 'utf8').match(/rev = "([0-9a-f]{40})"/) || [])[1]) || '?';
  const have = (sh('git', ['-C', path.join(LEANDIR, '.lake/packages/mathlib'), 'rev-parse', 'HEAD']) || '').trim();
  mathlib = `Mathlib checkout ${have.slice(0, 12)} ${have === pin ? 'IS' : 'is NOT'} the rev lakefile.toml pins (${pin.slice(0, 12)})`;
  for (const [file, , decls] of PROOFS) { const p = path.join(LEANDIR, `CIRISHolon/${file}.lean`); if (!fs.existsSync(p)) continue; const L = fs.readFileSync(p, 'utf8').split('\n'); leanCheck(file, p, thmNames(file, L, decls)); }
}
{
  const ref = 'Lean toolchain on this machine (lean/lean-toolchain, lean/lakefile.toml)'; const what = 'instrument';
  add(ref, what, 'lean --version inside lean/', 'code', leanVer);
  add(ref, what, 'pinned toolchain', 'code', `lean-toolchain: ${(fs.readFileSync(path.join(LEANDIR, 'lean-toolchain'), 'utf8')).trim()}`);
  add(ref, what, 'Mathlib used is the pinned revision', 'code', mathlib || 'not checked');
  const all = [...checked.values()]; const ok = all.length && all.every(c => c.code === 0);
  add(ref, what, 'lake env lean on each cited file, one at a time', 'code', all.length ? `${all.filter(c => c.code === 0).length} of ${all.length} files exit 0; logs in ${SCR}` : 'not run');
  stand.push({ ref, what, standing: ok && /4\.14\.0/.test(leanVer) && /IS the rev/.test(mathlib) ? 'sound with a limit' : 'unchecked', why: ok ? 'Lean 4.14.0 runs, Mathlib is the pinned revision, every cited file elaborates with exit 0' : 'a file did not elaborate, or the check did not run', limit: 'each file is elaborated from source, but its imports are taken from .olean files already built in this worktree (lake env lean does not rebuild them); CLAUDE.md forbids lake build, so the imported oleans were not rebuilt here' });
}
for (const [file, commit, decls, carried] of PROOFS) {
  const p = `lean/CIRISHolon/${file}.lean`; const what = 'proof'; const ref = `${p} at ${commit.slice(0, 8)}`; let standing = 'sound with a limit'; const why = [], lim = [];
  const L = linesAt(commit, p);
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${p} is not in ${commit.slice(0, 8)}`, limit: '' }); continue; }
  let off = 0, miss = 0; const found = [];
  for (const [line, name] of decls) {
    const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean);
    if (!hits.length) { miss++; found.push(`${name}: NOT FOUND`); continue; }
    const best = hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a);
    if (best === line) found.push(`${name}@${line}`); else { off++; found.push(`${name} cited ${line}, is at ${best}`); }
  }
  add(ref, what, 'each declaration exists at the cited line (cited commit)', 'code', decls.length ? `${decls.length - miss - off} of ${decls.length} exact${off ? `, ${off} at another line` : ''}${miss ? `, ${miss} NOT FOUND` : ''}: ${found.join(', ')}` : `file cited without a declaration; ${L.filter(l => /^\s*theorem\s/.test(l)).length} theorems in it`);
  if (miss) { standing = 'missing'; why.push(`${miss} declaration(s) not found`); }
  if (off) lim.push('some line numbers differ from those cited (declaration found in the file)');
  const sig = [];
  for (const [line, name] of decls) if (SIG[name]) { const at = lineOf(L, name, line); const end = L.findIndex((l, i) => i >= at - 1 && /:=/.test(l)); const text = L.slice(at - 1, (end < 0 ? at + 12 : end) + 1).join(' '); const got = SIG[name].map(re => re.test(text)); sig.push(`${name}: ${got.filter(Boolean).length} of ${got.length} (${SIG[name].map((re, i) => `${got[i] ? '' : 'NOT '}${re.source.slice(0, 28)}`).join('; ')})`); if (got.some(g => !g)) lim.push(`signature words not found by code for ${name}`); }
  if (sig.length) add(ref, what, 'hypotheses or conclusion words step 2 names are in the signature (regex)', 'code', sig.join(' | '));
  const m = show('origin/main', p), w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null, c = show(commit, p);
  const onMain = !!m, same = m && w && sha(m) === sha(w), sameC = c && w && sha(c) === sha(w);
  add(ref, what, 'file on origin/main; same bytes as the worktree and the cited commit', 'code', `origin/main ${ORIGIN.slice(0, 8)}: ${onMain ? (same ? 'identical to the worktree' : 'DIFFERS from the worktree') : 'NOT on origin/main'}; cited ${commit.slice(0, 8)}: ${sameC ? 'identical' : 'DIFFERS'} (worktree sha256 ${w ? sha(w).slice(0, 12) : '-'})`);
  if (!sameC) { standing = 'changed'; why.push('the worktree file differs from the cited commit'); }
  const mod = `CIRISHolon.${file}`; const rm = reachMain.has(mod), rh = reachHead.has(mod);
  add(ref, what, 'reachable from the root import list (CI\'s lake build target)', 'code', `origin/main: ${rm ? 'yes' : 'NO'}; worktree: ${rh ? 'yes' : 'NO'}`);
  const txt = (w || c).toString('utf8'); const code = txt.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
  const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
  add(ref, what, 'no sorry, admit, native_decide or axiom declaration (grep, comments stripped)', 'code', `sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}; named in Audit/AxiomAudit.lean: ${audit.includes(mod) ? 'yes' : 'no'}`);
  if (sorry || ax || adm) { standing = 'unsound'; why.push(`sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}`); }
  const ck = checked.get(file);
  add(ref, what, 'elaborated here (lake env lean on the file alone)', 'code', ck ? `exit ${ck.code}; error lines ${ck.errs}; sorry warnings ${ck.sorry}; log ${ck.log}` : 'not run (NO_LEAN)');
  const builtHere = ck && ck.code === 0 && !ck.errs && !ck.sorry;
  if (ck && !builtHere) { standing = 'unsound'; why.push('did not elaborate cleanly here'); }
  const names = thmNames(file, L, decls); const ax2 = axioms.get(file) || new Map();
  const axs = names.map(([n, full]) => [n, ax2.get(full)]);
  if (names.length && ck) add(ref, what, '#print axioms of the cited theorems', 'code', axs.map(([n, v]) => `${n}: ${v ? (v.length ? v.join(', ') : 'no axioms') : 'NO ANSWER'}`).join(' | '));
  const badAx = axs.filter(([, v]) => v && v.some(x => !STD.has(x))), noAx = axs.filter(([, v]) => !v);
  if (badAx.length) { standing = 'unsound'; why.push(`axioms outside the standard three: ${badAx.map(x => x[0]).join(', ')}`); }
  if (ck && noAx.length) lim.push(`axioms not printed for ${noAx.map(x => x[0]).join(', ')}`);
  add(ref, what, 'CI built it (lake build of the default target on origin/main)', 'code', onMain && rm ? ci : 'no: outside the build CI ran on main');
  add(ref, what, 'hypotheses and conclusion as step 2 read them', 'reading', `not re-read beyond the signature words above; taken as generated, not re-checked; carried or not reached, per step 2: ${carried || 'none noted'}`);
  if (standing === 'sound with a limit') {
    if (!builtHere && (!onMain || !rm)) { standing = 'unchecked'; why.push('a file no checker has run and not elaborated here'); }
    else if (!builtHere) { standing = 'taken as generated'; why.push('not elaborated here; on origin/main inside the default target'); }
    else why.push(`declarations exist where cited; elaborated here with exit 0, no error, no sorry; no sorry or axiom by grep${names.length && !badAx.length && !noAx.length ? '; axioms within propext, Classical.choice, Quot.sound' : ''}${onMain && rm ? '; on origin/main inside the default target' : (onMain ? '; on origin/main but not imported by the root' : '; NOT on origin/main: a local draft that only this elaboration has checked')}`);
    if (!onMain || !rm) lim.push('outside CI\'s lake build and outside Audit/AxiomAudit.lean: "checks" means elaborated here only');
    lim.push('statement content taken as generated, not re-checked (elaboration shows it is proved as stated, not that it says what F3a needs)');
    if (carried) lim.push(`carried, not discharged: ${carried}`);
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// scratch Lean (step 2's second reader) and the other worktree's Paid1 (PR 477)
{
  const ref = `${SCRATCHWORK}/ConstKick.lean (scratch)`; const what = 'proof'; const p = `${SCRATCHWORK}/ConstKick.lean`;
  if (!fs.existsSync(p)) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'scratch file gone', limit: '' }); }
  else {
    const t = fs.readFileSync(p, 'utf8'); const code = t.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
    add(ref, what, 'const_kick_is_setting is declared; no sorry or axiom (grep)', 'code', `declared: ${/theorem const_kick_is_setting/.test(t) ? 'yes' : 'NO'}; sorry ${(code.match(/\bsorry\b/g) || []).length}; axiom ${(code.match(/^\s*axiom\s/gm) || []).length}; mentions (k₁ + 16) and (k₂ + 16): ${/k₁ \+ 16/.test(t) && /k₂ \+ 16/.test(t) ? 'yes' : 'no'}`);
    if (!process.env.NO_LEAN) leanCheck('ConstKick', p, [['const_kick_is_setting', 'const_kick_is_setting']]);
    const ck = checked.get('ConstKick'); const ax = axioms.get('ConstKick')?.get('const_kick_is_setting');
    add(ref, what, 'elaborated here with #print axioms', 'code', ck ? `exit ${ck.code}; errors ${ck.errs}; sorry ${ck.sorry}; axioms ${ax ? ax.join(', ') || 'none' : 'NO ANSWER'}` : 'not run');
    const fv = `${SCRATCHWORK}/FalseVariant.lean`; add(ref, what, 'the mutated false variant step 2 named exists', 'code', fs.existsSync(fv) ? 'yes (not run here)' : 'no');
    const ok = ck && ck.code === 0 && !ck.errs && !ck.sorry && ax && ax.every(x => STD.has(x));
    stand.push({ ref, what, standing: ok ? 'sound with a limit' : 'unchecked', why: ok ? 'elaborated here, standard axioms only' : 'not elaborated cleanly here', limit: 'a scratch file, not in the tree and not committed; it proves the (16,16,0) to (1,-1,1) kick (step 2 named it both "(16,16,0)" and, in the theorem, frame at (k1+16, k2+16, k3)): the same kick; (16,0,16) stays a scan; a scratch folder can be cleared' });
  }
}
{
  const PAY = '/Users/macmini/CIRISHolon-wt/pay'; const p = 'lean/CIRISHolon/Paid1.lean'; const ref = `${PAY}/${p}:425 (PR 477, unmerged)`; const what = 'proof';
  const f = path.join(PAY, p);
  if (!fs.existsSync(f)) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: '', limit: '' }); }
  else {
    const L = fs.readFileSync(f, 'utf8').split('\n'); const at = L.findIndex(l => /^def contactStep/.test(l)) + 1; const fx = L.findIndex(l => /theorem contact_fixed_iff/.test(l)) + 1;
    const hyp = L.slice(405, 425).join(' ');
    add(ref, what, 'contactStep and contact_fixed_iff declared; the file says the contact is a named hypothesis', 'code', `def contactStep at ${at || 'NOT FOUND'}; contact_fixed_iff at ${fx || 'NOT FOUND'}; "derivation of the contact from the walk is NOT here" in lines 406-425: ${/NOT here/.test(hyp) ? 'yes' : 'no'}`);
    const onMain = !!show('origin/main', p); const head = (sh('git', ['-C', PAY, 'rev-parse', 'HEAD']) || '').trim();
    add(ref, what, 'on origin/main of CIRISHolon', 'code', `${onMain ? 'yes' : 'NO (branch lean/pay-owed only)'}; pay worktree HEAD ${head.slice(0, 8)}`);
    add(ref, what, 'elaborated here', 'code', 'no: in another worktree; not run (one build at a time per worktree, and F3a must not use it as a derivation)');
    stand.push({ ref, what, standing: 'taken as generated', why: 'exists where named and says the contact is a hypothesis; not elaborated here', limit: 'a limit only: F3a must not cite it as a derivation of the contact; unmerged' });
  }
}

// ---------- 3. documents and code at file:line (evidence files) ----------
// [path, commit ('WORK' = worktree, 'ABS' = absolute path outside the tree), [[line, regex, tolerance]], limit (reading)]
const DOCS = [
  ['GANTT.md', 'WORK', [[150, /^\| F3a, F3b \| —; F3a \| F3a is G6: prove in Lean what a contact must do to be the turn of `kick_proportional_is_turn` at every mode, and whether a contact acting only where two things meet does it/, 0], [152, /^\| B4 \| B4a, F3 \|/, 0], [219, /^\| F3 \| G6 \(as F3a\) \|/, 0], [241, /^\| G6 \| 148, for 44 and 133 \|/, 0], [242, /^\| G7 \| 148, for 44 and 133 \| F3, G6 \|/, 0]], 'the task rows as the worktree holds them; step 2 read them at gantt-m4 782a9714'],
  ['lean/CIRISHolon/ForcedThree.lean', 'WORK', [[31, /exactly when the kick is/, 1], [33, /only as far as, its kick is proportional to the mode/, 1]], 'the docstring overreach: the theorem proves one direction'],
  ['study/forward/weak_links.json', 'WORK', [[1185, /F3a \(G6\): the converse of kick_proportional_is_turn/, 0], [1216, /F3a \(G6\): the converse of kick_proportional_is_turn/, 0], [2426, /The converse, which is F3a's first half/, 0]], 'readers\' proposals, not records: the "iff mod 32" shape is false on walkTurn per F3aDraft (unreviewed)'],
  ['study/forward/WEAK_LINKS.md', 'WORK', [[1241, /The converse, which is F3a's first half/, 0]], 'a reader\'s proposal, checked by a second model, not by a person'],
  ['conformance/kernel_spike/SURVEY_CONTACT_RATE.md', 'WORK', [[9, /No single value serves every place/, 2]], 'a read-only survey, not harvested; step 2 cited line 7 (the heading "## The answer"; the words are at 9)'],
  ['conformance/unify/LORENTZ3C_ROUTE_R.md', 'WORK', [[21, /The setting and the readout point are put in/, 0]], 'where the steelman evaluation says the setting is put in by hand'],
  ['conformance/gravity/MISFITS.md', 'WORK', [[96, /M-LONE-READ-FOR-A-JOINT/, 0], [97, /M-READER-LEFT-OUT/, 0], [98, /M-JOINT-NOT-MEASURED/, 0], [58, /M-INEQUALITY-READ-AS-EQUALITY/, 3]], 'the relational misfits the task names'],
  ['study/forward/contact.f3a.g6/frame_fibres.out', DR, [[1, /modes 32768 distinct frames 7232 fibre sizes \{"4":7200,"64":30,"1024":2\}/, 0], [2, /\(s, m\) pairs tried 131072 solutions \[\[\[0,0,0\],\[1,1,1\]\],\[\[0,16,16\],\[1,1,31\]\],\[\[16,0,16\],\[1,31,31\]\],\[\[16,16,0\],\[1,31,1\]\]\]/, 0]], 'floating point, tolerance 1e-9; settings mod 32 (31 is -1)'],
  [`${SCRATCHWORK}/fibres.out`, 'ABS', [[1, /distinct frames 7232 fibre sizes \[\(4, 7200\), \(64, 30\), \(1024, 2\)\]/, 0], [null, /constant kicks realising a setting at every mode: \[\(\(1, 1, 1\), \(0, 0, 0\)\), \(\(1, 1, 31\), \(0, 16, 16\)\), \(\(1, 31, 1\), \(16, 16, 0\)\), \(\(1, 31, 31\), \(16, 0, 16\)\)\]/, 0]], 'second instrument (Python, Hamilton products), scratch only, not committed'],
  ['/Users/macmini/CIRISStudy/harness/runs/holon_uses/again/disputed.tsv', 'ABS', [[41, /conformance\.omega\.nu_derive1\tF3 \| conformance\.omega\.nu_derive1\.s0\t\{"role": "lesson"\}/, 0]], 'the F3 use of nu_derive1.s0 waits for a person'],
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


// ---------- 4. results already read: freeze before run, the repository's own audit; instruments ----------
const RESULTS = [
  ['DRIVE-PROGRAM-1', 'conformance/omega/DRIVE_PROGRAM1_STAKE.md', 'conformance/omega/DRIVE_PROGRAM1_RESULTS.md', 'no chance in any rule (bank 1 of 7); every met is at most'],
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
// instruments: the fibre scan and its second instrument, run again here (each under a second)
{
  const what = 'instrument';
  const runs = [
    ['study/forward/contact.f3a.g6/frame_fibres.mjs', 'node', path.join(TREE, 'study/forward/contact.f3a.g6/frame_fibres.mjs'), path.join(TREE, 'study/forward/contact.f3a.g6/frame_fibres.out'), 'committed at 6604916a; the record fact.frame_fibres_scan names it'],
    [`${SCRATCHWORK}/fibres.py (second instrument)`, 'python3', `${SCRATCHWORK}/fibres.py`, `${SCRATCHWORK}/fibres.out`, 'scratch only; written before its author saw the mjs (reading, step 2)'],
  ];
  for (const [ref, bin, script, kept, note] of runs) {
    if (!fs.existsSync(script) || !fs.existsSync(kept)) { add(ref, what, 'script and kept output exist', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'script or output not found', limit: '' }); continue; }
    const r = spawnSync(bin, bin === 'python3' ? ['-I', script] : [script], { cwd: path.dirname(script), encoding: 'utf8', maxBuffer: 1 << 26 });
    const same = r.status === 0 && r.stdout === fs.readFileSync(kept, 'utf8');
    add(ref, what, 'script sha256', 'code', sha(fs.readFileSync(script)));
    if (ref.startsWith('study/')) { const rel = path.relative(TREE, script); const c = show(DR, rel); add(ref, what, 'same bytes as at 6e0310b5', 'code', c && sha(c) === sha(fs.readFileSync(script)) ? 'yes' : 'NO'); }
    add(ref, what, 'run again here; output byte-identical to the kept output', 'code', `exit ${r.status}; ${same ? 'identical' : 'DIFFERS'}`);
    stand.push({ ref, what, standing: same ? 'sound with a limit' : 'changed', why: same ? 'reproduces its kept output byte for byte' : 'run again here, its output differs from the kept output', limit: `floating point with a 1e-9 tolerance, not exact arithmetic; ${note}; agreement of two float instruments is not a proof of the counts` });
  }
}
// ---------- 5. arithmetic quoted by step 2, recomputed ----------
{
  const ref = 'arithmetic quoted in step 2\'s returns'; const what = 'derivation'; const t = [];
  const chk = (name, ok, text, kind) => { t.push(!!ok); add(ref, what, name, 'code', `${ok ? 'agrees' : 'DISAGREES'}: ${text} [inputs: ${kind}]`); };
  chk('fibres 7,200 x 4 + 30 x 64 + 2 x 1,024 = 32,768 modes', 7200 * 4 + 30 * 64 + 2 * 1024 === 32768, `${7200 * 4 + 30 * 64 + 2 * 1024}`, 'measured (frame_fibres.out:1)');
  chk('7,200 + 30 + 2 = 7,232 distinct frames', 7200 + 30 + 2 === 7232, '7232', 'measured');
  chk('131,072 (s, m) pairs = 4 identity-fibre kicks x 32,768 settings mod 32 (not 131,072 kicks)', 4 * 32768 === 131072, '4 x 32768 = 131072; the scan searched every whole setting mod 32, so the four solutions are the only ones among those (float)', 'measured');
  chk('drive_program1.s1: 524,288 = 32,768 modes x 16 settings', 32768 * 16 === 524288, '32768 x 16', 'measured');
  chk('drive_program1.s1_6: 172,800 = 11,520 starts x 15 frames', 11520 * 15 === 172800, '11520 x 15', 'measured');
  chk('(3/16) x 0.0127773 = 2.3957e-3 (steelman l875 evaluation)', Math.abs(3 / 16 * 0.0127773 - 2.3957e-3) < 5e-8, `${(3 / 16 * 0.0127773).toExponential(5)}`, 'measured d (hand6.s0)');
  chk('hand6.s0: 0.0127773 is 639 times the bar b = 3 x 6.67e-6 = 2e-5', Math.round(0.0127773 / 2e-5) === 639, `${(0.0127773 / 2e-5).toFixed(2)}`, 'measured d; bar chosen (b/3 = 6.67e-6, G-Z6)');
  chk('a frame period of 32 with z = -1 on walkTurn: turn by pi j/32 at j = 32 is pi, the quaternion -1', Math.abs(Math.cos(Math.PI * 32 / 32) + 1) < 1e-15, 'cos(pi) = -1', 'proved (DriveProgram.walk_period32), checked numerically');
  const bad = t.filter(x => !x).length;
  stand.push({ ref, what, standing: bad ? 'unsound' : 'sound with a limit', why: bad ? `${bad} of ${t.length} quoted figures do not recompute` : `${t.length} of ${t.length} quoted figures recompute`, limit: 'arithmetic on step 2\'s figures only; the figures themselves are taken as generated' });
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
