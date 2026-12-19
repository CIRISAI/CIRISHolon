#!/usr/bin/env node
// Step 3 for A9b (found.a9b.encounter): is what the first stake would stand on sound today?
// Makes the checks code can make over the items steps 1 to 3 named, and writes SOUNDNESS.tsv beside itself.
// Adapted from study/forward/found.a9a.local_state_2/soundness.mjs (its store loading, digest and record checks, verbatim
// but for a digest fallback to the place a forward record names). New here: the Lean items are cited at 9ed2ee1b and checked
// for the declaration within 4 lines, at HEAD too; the cited modules are built (lake build, a no-op when current) and
// #print axioms run on the main theorems; documents and the 26 misfit rows at file:line; A9a and HAND-9 freeze-before-run.
// Run again:  node study/forward/found.a9b.encounter/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_LEAN=1 to skip the build, ELAN_BIN, SCRATCH.
// Reads only; writes SOUNDNESS.tsv and, in SCRATCH, the build and axiom logs. Never runs lake update or lake exe cache.
// Content of every item is taken as generated, not re-checked (the research lead's rule).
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
const CITED = '9ed2ee1b4097be20a66a67d1855c876c957968fb';   // the commit steps 1 to 3 cited (9ed2ee1b); HEAD may be later: another session commits in this worktree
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

function digestCheck0(value) {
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
  if (pl.repo && !/CIRISHolon$/.test(pl.repo)) {   // another repository on this Mac
    const dir = `/Users/macmini/${pl.repo.split('/').pop()}`; let ob = null; try { ob = execFileSync('git', ['show', `${pl.commit}:${pl.path}`], { cwd: dir, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }); } catch {}
    const now = fs.existsSync(`${dir}/${pl.path}`);
    return ob ? { ok: true, text: `${pl.repo} ${pl.path} exists at ${pl.commit.slice(0, 8)}${now ? ' and in its working tree' : ''} (${pl.at || ''})` } : { ok: false, text: `${pl.repo} ${pl.path} MISSING at ${String(pl.commit).slice(0, 8)} in ${dir}` };
  }
  const b = show(pl.commit, pl.path); if (!b) return { ok: false, text: `${pl.path} MISSING at ${String(pl.commit).slice(0, 8)}` };
  const n = b.toString('utf8').split('\n').length; const m = String(pl.at || '').match(/^lines? (\d+)/);
  const now = fs.existsSync(path.join(TREE, pl.path));
  if (m && +m[1] > n) return { ok: false, text: `${pl.path}: line ${m[1]} beyond ${n} lines at ${pl.commit.slice(0, 8)}` };
  return { ok: true, text: `${pl.path}${m ? ':' + m[1] : ''} exists at ${pl.commit.slice(0, 8)}${now ? ' and in the worktree' : ', NOT in the worktree'}` };
}

// nums: figures of the statement to look for in traced.tsv. limit: what step 2's readers said bounds it (reading).
const waiting = STORES.flatMap(s => jsonl(`${s.dir}/store/waiting.jsonl`));
// A digest a forward record names may not be in the harvest's files.jsonl: then look for it at the place its "at" names
// ("CIRISAI/CIRISHolon <commit> <path>"), in the worktree, at HEAD and on origin/main.
function digestCheck(value, at) {
  const r0 = digestCheck0(value); if (r0.ok !== null) return r0;
  const m = String(at || '').match(/^(\S+)\s+([0-9a-f]{7,40})\s+(\S.*)$/);
  if (!m) return { ok: null, text: `${value.slice(0, 12)}: not in files.jsonl and no place named` };
  const [, repo, c] = m; const p = m[3].split(/[ ,]/)[0]; const rest = m[3].slice(p.length);
  const extract = rest && !/whole file/.test(rest);
  if (!/CIRISHolon$/.test(repo)) {   // another repository on this Mac
    const dir = `/Users/macmini/${repo.split('/').pop()}`; const b = (() => { try { return execFileSync('git', ['show', `${c}:${p}`], { cwd: dir, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }); } catch { return null; } })();
    if (!b) return { ok: null, text: `${repo} ${p} at ${c.slice(0, 8)}: not found in ${dir} (another repository; not checked)` };
    const w = fs.existsSync(`${dir}/${p}`) ? fs.readFileSync(`${dir}/${p}`) : null;
    return sha(b) === value ? { ok: true, text: `${repo} ${p}: matches at ${c.slice(0, 8)}${w && sha(w) === value ? ' and in its working tree' : (w ? '; its working tree differs' : '')}` } : { ok: null, text: `${repo} ${p} exists at ${c.slice(0, 8)}; digest ${extract ? 'is of an extract' : 'does not match the whole file'}` };
  }
  const found = [];
  const w = path.join(TREE, p); if (fs.existsSync(w) && sha(fs.readFileSync(w)) === value) found.push('worktree');
  for (const [nm, cm] of [['HEAD', 'HEAD'], ['origin/main', 'origin/main'], [c.slice(0, 8), c]]) { const b = show(cm, p); if (b && sha(b) === value) found.push(nm); }
  if (found.includes('worktree') || found.includes('HEAD')) return { ok: true, text: `${p}: matches at ${found.join(', ')}` };
  if (found.length) return { ok: false, changed: true, text: `${p}: matches at ${found.join(', ')} only; CHANGED at HEAD since` };
  const atC = show(c, p);
  if (extract && atC) return { ok: null, text: `${p}${rest}: digest of an extract; the file exists at ${c.slice(0, 8)}${show('HEAD', p) ? (sha(show('HEAD', p)) === sha(atC) ? ' and is byte-equal at HEAD' : ', DIFFERS at HEAD') : ', NOT at HEAD'}; extract not recomputed` };
  if (atC) { const same = show('HEAD', p) && sha(show('HEAD', p)) === sha(atC); return { ok: same ? null : false, changed: !same, text: `${p}${rest}: digest does not match the whole file at ${c.slice(0, 8)}${same ? ' (file byte-equal at HEAD; digest of some other form, not recomputed)' : '; file CHANGED at HEAD'}` }; }
  return { ok: false, missing: true, text: `${p}: not found at ${c.slice(0, 8)}, HEAD, origin/main or the worktree` };
}

// ---------- 1. Study records (the items steps 1 to 3 named) ----------
// [id, numbers to look for in traced.tsv, the limit the steps' own readers stated (reading, carried as written)]
const RECORDS = [
  ['found.a9a.local_state_2.run2.proof.walker_walk_is_lone', [], 'per walker only; every travel; Lean file not on origin/main (CI has not built it)'],
  ['found.a9a.local_state_2.read.reader_w', [], 'ring Z_3, pi/12 once a frame, not the engine\'s pi/60 a hop; walkOn and walkAll sealed after (amend 1)'],
  ['found.a9a.local_state_2.read.reader_s', [], 'per-site reader: an object of the analysis, the engine has none (read-class REPORT, taken as generated)'],
  ['found.a9a.local_state_2.read.joint', [], 'existence only, no size of the difference; a read exposing a correlation already in the input state (per-walker map is a product), not an encounter'],
  ['found.a9a.local_state_2.read.occ3', [], 'Q1 reading (a) or (b) not ruled; a count already seen (repeats mend1 joint_table_b)'],
  ['found.a9a.local_state_2.read.content', [], 'ring, pi/12 once a frame'],
  ['found.a9a.local_state_2.proof.walker_records', [], 'once-a-frame cadence only'],
  ['found.a9a.local_state_2.mend1.proof.readstack_turn_fresh', [], 'scalar record identities, no modes'],
  ['found.a9a.local_state_2.mend1.proof.site_pairs_blind', [], 'per-site reader, not an engine object'],
  ['found.a9a.local_state_2.mend1.proof.third_parity', [], 'restated from CIRISOntology Core/Third.lean; taken as generated'],
  ['found.a9a.local_state_2.run5.owed_left', [], 'A9a\'s standing (31 of 31 proved); unreviewed'],
  ['found.a9a.local_state_2.conclusion.u2_reader_free', [], 'qualifies steelman.l55'],
  ['found.a9a.local_state.proof.triple_invisible', [], 'arithmetic only; defines no operator'],
  ['found.a9a.local_state.proof.collective_contact', [], 'pair-additive sum assumed, labelled, one word charge'],
  ['conformance.unify.rca_n_walker.s4_2', [], 'triple_invisible shows a term pair tests cannot see, not that it is there'],
  ['conformance.unify.rca_n_walker.s4', ['4.52e-16', '0.09419'], 'labelled, one word charge, pair-sum assumed, tested against an exponential of that same pair-sum'],
  ['conformance.unify.rca_n_walker.s1_3', ['2.20e-17', '3.35e-16'], 'labelled, one word charge, pair-sum assumed'],
  ['conformance.unify.rca_cluster.s2_4', ['0.002592', '0.05108'], 'labelled, one word charge, pair-sum assumed; N=3, L=4'],
  ['conformance.unify.rca_contact_tier.s0', ['0.0218073'], 'two distinguishable walkers, L=4; plan missing'],
  ['conformance.unify.rca_contact_tier.s4_3', [], 'a scope conclusion'],
  ['conformance.unify.relational_return_algebra1.s3_3', [], 'argued from L=3 to L=6, no scaling fit'],
  ['conformance.unify.rca_kernel_bridges.s1', [], 'a code reading; document store'],
  ['conformance.unify.rca_collective1.s1', ['8.338'], 'two beats, three walkers; no rule'],
  ['conformance.gravity.closure4.s0', [], 'another field; plant (i) void; a lesson in kind only'],
  ['unify.hand9.gates.pk4', [], 'HAND-9 single-walker tier; unreviewed'],
  ['unify.hand9.gates.gk4', [], 'HAND-9 single-walker tier; unreviewed'],
  ['unify.hand9.gates.no_read', [], 'HAND-9 has no read taken'],
  ['steelman.l75.thirds_whole_kept_reader', [], 'leg amber, 4 against: "only" compares kept and fresh alone; qualified by A9a READER-S and site records (NEEDS_ANOTHER_LOOK)'],
  ['steelman.l55.contacts_24_amplitudes', [], 'leg amber: two occupants with no reader in the state; qualified by u2_reader_free'],
  ['steelman.l83.finite_density_owed', [], 'leg red, class owed: nothing carries it'],
  ['conformance.unify.kept_read1.s3', [], 'proposed, not run'],
  ['conformance.unify.kept_read1.s2_2', [], 'a lesson about gates'],
  ['conformance.unify.kept_read1.s1', ['1.594597e-4'], 'a missed forecast (fired MINUS)'],
  ['credits.2026_12.none_integrable_occ3', [], 'a narrow search to 2026-12-18; who searched and how not on record'],
  ['conformance.water_observatory.rung2.s2_5', [], 'missed rule on A9\'s path; another field'],
  ['conformance.water_observatory.view_search.s1_3', [], 'missed rule on A9\'s path; another field'],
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

// ---------- 2. proofs at file:line (cited at CITED = 9ed2ee1b) ----------
const NO_LEAN = !!process.env.NO_LEAN;
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const SCR = process.env.SCRATCH || '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/found.a9b.encounter';
const rootImports = (commit) => {
  const seenM = new Set(); const q = ['CIRISHolon'];
  while (q.length) { const m = q.pop(); if (seenM.has(m)) continue; seenM.add(m); const L = linesAt(commit, `lean/${m.replace(/\./g, '/')}.lean`); if (!L) continue; for (const l of L) { const x = l.match(/^import\s+(CIRISHolon\S*)/); if (x) q.push(x[1]); } }
  return seenM;
};
const reachMain = rootImports('origin/main'), reachCited = rootImports(CITED);
// [module, [[line, name, namespace-qualified name for #print axioms or null]], limit (reading, from steps 2 and 3)]
const NS = 'CIRISHolon.LocalStateDraft';
const PROOFS = [
  ['LocalState', [[2843, 'walker_walk_is_lone', `${NS}.walker_walk_is_lone`], [8221, 'walker_kept_not_divisible_walk', `${NS}.walker_kept_not_divisible_walk`], [8262, 'walker_joint_triple_sees', `${NS}.walker_joint_triple_sees`], [8237, 'site_kept_not_divisible_walk', `${NS}.site_kept_not_divisible_walk`], [8252, 'site_walk_not_lone', `${NS}.site_walk_not_lone`], [8270, 'site_joint_triple_sees', `${NS}.site_joint_triple_sees`], [2673, 'walk_meets_and_separates', null], [2682, 'walk_orbit_covers', null], [3324, 'joint_noread_blind', `${NS}.joint_noread_blind`], [3357, 'joint_siteOnly_blind', `${NS}.joint_siteOnly_blind`], [3385, 'walker_joint_siteOnly_false', null], [3390, 'site_joint_siteOnly_false', null], [545, 'site_pairs_blind_triple_sees', null], [558, 'walker_pairs_see', null], [2690, 'walkBeatW', null], [3299, 'JointSeesW', null], [2728, 'classA', null], [2712, 'nAxis', null], [3767, 'walker_spin_record_patterns', null], [2926, 'walker_kept_not_divisible_walk_spin', null], [4214, 'walker_kept_not_divisible_walk_walkOn', null], [6265, 'walker_kept_not_divisible_walk_walkAll', null], [8190, 'walker_joint_triple_sees_walkAll', null], [2696, 'walkBeatS', null], [2755, 'loneCarriedS', null]],
    'ring Z_3 with a permutation travel, pi/12 once a frame, N fixed in a cell; the engine\'s 15-hop pi/60 beat with spin-turning travel is not reached (only walker_walk_is_lone holds for every travel); keeps namespace CIRISHolon.LocalStateDraft; not on origin/main (CI has not built it); unreviewed'],
  ['ContactDensity', [[55, 'collective_contact', 'CIRISHolon.ContactDensity.collective_contact'], [52, 'eightContact', null], [71, 'contact_phase', null], [87, 'conserved_iff', null], [103, 'triple', null], [105, 'triple_invisible', 'CIRISHolon.ContactDensity.triple_invisible']],
    'pair-additive generator assumed, labelled, one word charge q; triple_invisible is arithmetic and defines no operator'],
  ['Paid0', [[275, 'reader_elimination', null], [260, 'kept_hop_whole', null], [255, 'kept_frame_whole', null], [247, 'fresh_not_whole', null], [220, 'fresh_N', null]],
    'scalar record overlaps only (no modes, no travel); reader_elimination carries hFrame and hHop as caller-supplied hypotheses (P05/P06 not in Lean)'],
  ['ReadStack', [[37, 'turn_step', null], [50, 'kept_stack', null], [55, 'kept_three_thirds', null], [66, 'fresh_two', null], [71, 'fresh_three_thirds', null]], 'scalar record identities; one eigenvalue a with a^2 = 1'],
  ['RelationalEndToEnd', [[66, 'kept_six_twelfths', null]], 'scalar record identity'],
  ['Antiparticle', [[338, 'dilatedRead_eq_kraus', null]], 'one qubit'],
  ['OrderBlind', [[75, 'subs', null], [110, 'beat_unit', null]], 'spin turns in momentum space, not a position shift; hop weights 1,1,2,1,1 per frame (sum 18) against HAND-9\'s equal pi/60 shares'],
  ['Meeting', [[40, 'Pair', null], [86, 'meet_along', null], [90, 'meet_whole', null], [98, 'meet_across_thing', null], [106, 'meet_across_partner', null], [124, 'meet_back', null], [142, 'let_go_loses', null]], 'Bloch vectors with an abstract partner, not two walkers on a box'],
  ['ClosedGroupTurned', [[220, 'meeting_on_line_is_hop', null], [228, 'meet_on_line_stays_product', null]], 'Bloch vectors'],
  ['ClosedGroupBeat', [[225, 'kept_axis', null]], 'its header says the branch form being a reduced state of four things is NOT proved'],
];
// build the cited modules (one lake process; a no-op when the .olean files are current) and print the axioms of the named theorems
let buildOK = null, buildText = 'not run (NO_LEAN)', axioms = new Map();
if (!NO_LEAN) {
  fs.mkdirSync(SCR, { recursive: true });
  const env = { ...process.env, PATH: `${ELAN}:${process.env.PATH}` };
  const mods = PROOFS.map(p => `CIRISHolon.${p[0]}`);
  const b = spawnSync('nice', ['-n', '19', 'lake', 'build', ...mods], { cwd: path.join(TREE, 'lean'), env, encoding: 'utf8', maxBuffer: 1 << 28 });
  const log = (b.stdout || '') + (b.stderr || ''); fs.writeFileSync(`${SCR}/soundness-build.log`, log);
  buildOK = b.status === 0 && !/declaration uses 'sorry'/.test(log);
  buildText = `lake build ${mods.length} modules: exit ${b.status}; ${(log.match(/declaration uses 'sorry'/g) || []).length} sorry warnings; ${/Build completed successfully/.test(log) ? 'Build completed successfully' : 'NO success line'} (log ${SCR}/soundness-build.log)`;
  const names = PROOFS.flatMap(p => p[1].filter(x => x[2]).map(x => x[2]));
  const ax = `import CIRISHolon.LocalState\nimport CIRISHolon.ContactDensity\n` + names.map(n => `#print axioms ${n}`).join('\n') + '\n';
  fs.writeFileSync(`${SCR}/SoundnessAxioms.lean`, ax);
  const a = spawnSync('nice', ['-n', '19', 'lake', 'env', 'lean', `${SCR}/SoundnessAxioms.lean`], { cwd: path.join(TREE, 'lean'), env, encoding: 'utf8', maxBuffer: 1 << 28 });
  const out = (a.stdout || '') + (a.stderr || ''); fs.writeFileSync(`${SCR}/soundness-axioms.log`, out);
  for (const m of out.matchAll(/'([^']+)' depends on axioms: \[([^\]]*)\]/g)) axioms.set(m[1], m[2].split(',').map(s => s.trim()));
  for (const m of out.matchAll(/'([^']+)' does not depend on any axioms/g)) axioms.set(m[1], []);
}
const SPINE_AX = new Set(['propext', 'Classical.choice', 'Quot.sound']);
for (const [mod, items, limit] of PROOFS) {
  const p = `lean/CIRISHolon/${mod}.lean`; const L = linesAt(CITED, p); const what = 'proof';
  const onMain = !!show('origin/main', p); const same = onMain && sha(show('origin/main', p)) === sha(show(CITED, p));
  const inRootMain = reachMain.has(`CIRISHolon.${mod}`), inRootCited = reachCited.has(`CIRISHolon.${mod}`);
  const src = L ? L.join('\n') : '';
  // sorry outside comments: strip block and line comments first
  const stripped = src.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
  const nSorry = (stripped.match(/\bsorry\b/g) || []).length, nAxiom = (stripped.match(/^\s*axiom\s/gm) || []).length;
  for (const [line, name, fq] of items) {
    const ref = `lean/CIRISHolon/${mod}.lean:${line} ${name}`; let standing = 'taken as generated'; const why = []; const lim = [limit];
    if (!L) { add(ref, what, 'file at the cited commit', 'code', `MISSING at ${CITED.slice(0, 8)}`); stand.push({ ref, what, standing: 'missing', why: 'file missing', limit: '' }); continue; }
    const re = new RegExp(`^\\s*(?:@\\[[^\\]]*\\]\\s*)?(?:private\\s+|protected\\s+)?(?:noncomputable\\s+)?(theorem|lemma|def|structure|abbrev|inductive)\\s+${name}\\b`);
    const hits = L.map((l, i) => re.test(l) ? i + 1 : 0).filter(Boolean);
    const near = hits.find(h => Math.abs(h - line) <= 4);
    add(ref, what, 'declaration at file:line (cited commit 9ed2ee1b)', 'code', near ? `${L[near - 1].trim().slice(0, 110)} (line ${near})` : `NOT within 4 lines of ${line}; declared at ${hits.join(',') || 'nowhere'}`);
    if (!near) { standing = hits.length ? 'changed' : 'missing'; why.push(hits.length ? `declared at ${hits.join(',')}, not at ${line}` : 'no such declaration'); }
    const headL = linesAt('HEAD', p); const hh = headL ? headL.map((l, i) => re.test(l) ? i + 1 : 0).filter(Boolean) : [];
    add(ref, what, 'declaration at HEAD', 'code', hh.length ? `line ${hh.join(',')}` : 'NOT at HEAD');
    add(ref, what, 'file on origin/main (CI builds it) / imported by the root', 'code', `${onMain ? (same ? 'on origin/main, byte-equal to the cited commit' : 'on origin/main but DIFFERS from the cited commit') : 'NOT on origin/main: CI has not built it'}; root import ${inRootCited ? 'yes' : 'NO'} at 9ed2ee1b, ${inRootMain ? 'yes' : 'no'} on origin/main`);
    if (!onMain) lim.push('not on origin/main: checked only by the build on this Mac');
    add(ref, what, 'sorry / axiom declarations in the file (outside comments)', 'code', `${nSorry} sorry, ${nAxiom} axiom declarations`);
    if (nSorry || nAxiom) { standing = 'unsound'; why.push(`${nSorry} sorry, ${nAxiom} axiom in the file`); }
    add(ref, what, 'built on this Mac', 'code', buildText);
    if (buildOK === false) { standing = 'unsound'; why.push('the build failed or reported sorry'); }
    if (fq) {
      const a = axioms.get(fq); const r = a === undefined ? (NO_LEAN ? 'not run (NO_LEAN)' : 'NOT printed (name not found)') : (a.length ? a.join(', ') : 'none');
      add(ref, what, '#print axioms', 'code', r);
      if (a && a.some(x => !SPINE_AX.has(x))) { standing = 'unsound'; why.push(`axiom beyond the spine: ${a.filter(x => !SPINE_AX.has(x)).join(', ')}`); }
      if (a === undefined && !NO_LEAN) lim.push('axioms not printed');
    }
    if (mod === 'Paid0' && name === 'reader_elimination') add(ref, what, 'hypotheses carried', 'code', /hFrame\s*:[^)]*\)\s*\(hHop\s*:/.test(L.slice(274, 278).join(' ')) ? 'hFrame and hHop are explicit hypotheses of the statement (carried, not discharged)' : 'hFrame/hHop NOT found in the signature');
    if (standing === 'taken as generated' && buildOK && (!fq || axioms.get(fq))) { standing = 'sound with a limit'; why.push(`exists at the line named, its module builds here with no sorry${fq ? ' and only the spine\'s axioms' : ''}; statement content taken as generated, not re-checked`); }
    else if (standing === 'taken as generated') why.push('exists where named; content not re-checked');
    stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
  }
}
// the draft and the outside theorem
{
  const ref = 'lean/CIRISHolon/LocalStateDraft.lean:1 (A9a pre-freeze draft)'; const what = 'proof'; const p = 'lean/CIRISHolon/LocalStateDraft.lean';
  const c = show(CITED, p), m = show('origin/main', p); const L = c ? c.toString().replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '') : '';
  add(ref, what, 'file at the cited commit / on origin/main', 'code', `${c ? 'present' : 'MISSING'} at 9ed2ee1b; ${m ? (sha(m) === sha(c) ? 'on origin/main, byte-equal' : 'on origin/main, DIFFERS from 9ed2ee1b') : 'not on origin/main'}; root import ${reachCited.has('CIRISHolon.LocalStateDraft') ? 'yes' : 'no (outside CI)'}`);
  add(ref, what, 'sorry outside comments', 'code', `${(L.match(/\bsorry\b/g) || []).length}`);
  add(ref, what, 'namespace clash with LocalState.lean', 'code', /namespace CIRISHolon\.LocalStateDraft/.test(c?.toString() || '') && /namespace CIRISHolon\.LocalStateDraft/.test(show(CITED, 'lean/CIRISHolon/LocalState.lean')?.toString() || '') ? 'both files open namespace CIRISHolon.LocalStateDraft' : 'no clash found');
  const bl = `${SCR}/build-draft.log`; add(ref, what, 'step 2 elaboration log', 'code', fs.existsSync(bl) ? `${bl}: ${(fs.readFileSync(bl, 'utf8').match(/declaration uses 'sorry'/g) || []).length} sorry warnings, ${(fs.readFileSync(bl, 'utf8').match(/error:/g) || []).length} errors` : 'log not found');
  stand.push({ ref, what, standing: 'sound with a limit', why: 'a draft with its owed statements as sorry, outside the root; superseded by LocalState.lean', limit: 'never imported beside LocalState.lean (one namespace); differs from origin/main\'s copy' });
}
{
  const ref = 'CIRISOntology CIRISOntology/Core/Third.lean (pairwise_blind_to_parity, third_sees_parity)'; const what = 'proof'; const p = '/Users/macmini/CIRISOntology/CIRISOntology/Core/Third.lean';
  const s = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null; const strip = s ? s.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '') : '';
  add(ref, what, 'file exists; theorems declared', 'code', s ? ['pairwise_blind_to_parity', 'third_sees_parity'].map(n => `${n}: ${new RegExp(`(theorem|lemma)\\s+${n}\\b`).test(s) ? 'line ' + (s.split('\n').findIndex(l => new RegExp(`(theorem|lemma)\\s+${n}\\b`).test(l)) + 1) : 'NOT FOUND'}`).join('; ') + `; ${(strip.match(/\bsorry\b/g) || []).length} sorry outside comments` : 'MISSING');
  stand.push({ ref, what, standing: s ? 'taken as generated' : 'missing', why: s ? 'exists in another repository; not built here' : 'file missing', limit: 'another repository; restated by A9a mend 1' });
}

// ---------- 3. documents at file:line ----------
// [path, commit ('ABS' = absolute path), [[line or null, regex, tolerance]], limit (reading)]
const MIS = [['M-PLANT-OBS', 12], ['M-BAR-FROM-THE-READ', 13], ['M-PLANT-SECTOR', 15], ['M-BARE-CHARGE', 16], ['M-VOLUME-SCALE', 18], ['M-STALE-INSTRUMENT', 27], ['M-NONBIJECTIVE-STEP', 30], ['M-FOREIGN-DOMAIN-CORROBORATION', 41], ['M-VACUOUS-SUCCESS', 43], ['M-IDLE-CALIBRATED-TIMEOUT', 46], ['M-EXTRAPOLATED-HOLE', 56], ['M-BOUND-HYPOTHESIS-UNMET', 59], ['M-VALIDATED-NOT-WIRED', 61], ['M-RETRODICTION-AS-PREDICTION', 67], ['M-SCREEN-SCOPE-UNSTATED', 69], ['M-STALE-STANDING-VIEW', 70], ['M-CONTROL-CANNOT-FAIL', 73], ['M-VERDICT-DROPS-A-STAKE', 75], ['M-LEGS-SHARE-A-FOOT', 80], ['M-INSTRUMENT-NOT-THE-STATEMENT', 88], ['M-ABSENCE-CLAIMED-OF-A-STRUCTURE', 91], ['M-SPINE-UNREAD', 94], ['M-REGIME', 95], ['M-LONE-READ-FOR-A-JOINT', 96], ['M-READER-LEFT-OUT', 97], ['M-JOINT-NOT-MEASURED', 98]];
const DOCS = [
  ['conformance/unify/HAND9_STAKE.md', CITED, [[36, /reader/i, 2], [40, /π\s*\/\s*60|pi\s*\/\s*60|π\/60/, 6], [166, /P-K4/, 3], [170, /P-K5/, 3]], 'a frozen stake text; equal shares per hop are the lead\'s word of 2026-12-15'],
  ['STEELMAN.md', CITED, [[75, /reader is forced/, 0]], 'a leg, amber with 4 against'],
  ['engine/crates/holon-unify/src/kept9.rs', CITED, [[46, /PI \/ 60\.0/, 0], [46, /form == 10 .*tw/, 0]], 'read, not run; form 9 takes lam pi/60 at every hop, form 10 scales by the hop weight (tw = 2 x weight)'],
  ['conformance/unify/A9A_LOCAL_STATE_RESULTS.md', CITED, [[12, /./, 0], [23, /./, 0], [null, /walker_walk_is_lone/, 0], [null, /220/, 0], [null, /Q3/, 0]], 'unreviewed by a person; HEAD has since added 240 lines (71fc7dde, scope and sizes after the independent read): cited line numbers are at 9ed2ee1b'],
  ['conformance/unify/A9A_LOCAL_STATE_STAKE_2.md', CITED, [[146, /simultan/i, 2], [842, /simultan|at once/i, 4], [873, /A9b/, 4], [813, /not claim|does not/i, 6]], 'frozen at 2082dcf2'],
  ['conformance/unify/A9A_LOCAL_STATE_AMEND1.md', CITED, [[23, /4\/5|3\/5/, 10]], 'unreviewed'],
  ['conformance/unify/A9A_LOCAL_STATE_AMEND2.md', CITED, [[15, /G5/, 10]], 'unreviewed'],
  ['conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md', CITED, [[13, /translation/i, 9], [57, /1\/8/, 6]], 'a design audit, not a run'],
  ['conformance/unify/RCA_KERNEL_BRIDGES.md', CITED, [[50, /contact/i, 8]], 'design document; open'],
  ['conformance/unify/RCA_N_WALKER_RESULTS.md', CITED, [[null, /2\.20e-17/, 0], [null, /3\.35e-16/, 0], [86, /pair/i, 6]], 'an engineering check, not a stake'],
  ['conformance/gravity/MISFITS.md', CITED, MIS.map(([id, l]) => [l, new RegExp(`\\*\\*${id}\\*\\*`), 0]), 'registry rows; the brief\'s "no row" is the tool\'s miss'],
  ['GANTT.md', CITED, [[127, /\| A9b \| A9a \| Derive the encounter/, 0], [127, /triple_invisible/, 0]], 'the task row'],
  ['conformance/unify/hand9_runs/gk4_plantpk4.txt', CITED, [[null, /./, 0]], 'plant log; not re-read'],
  ['conformance/unify/hand9_runs/gk5_plantpk5.txt', CITED, [[null, /./, 0]], 'plant log; not re-read'],
  ['study/forward/weak_links.json', CITED, [[null, /steelman\.l83\.finite_density_owed/, 0], [null, /steelman\.l75\.thirds_whole_kept_reader/, 0]], 'readers\' proposals, not rulings'],
  ['study/forward/found.a9a.local_state_2/NEEDS_ANOTHER_LOOK.tsv', CITED, [[null, /steelman\.l75/, 0], [null, /u2_reader_free/, 0]], 'a list waiting for a person'],
  ['/private/tmp/claude-501/s/948155736116/scratchpad/read-class/REPORT.md', 'ABS', [[null, /cadence/i, 0], [null, /per-site reader/i, 0], [null, /kept9\.rs/, 0], [null, /pi\/60|π\/60|PI\/60|PI \/ 60/, 0]], 'an agent\'s identification, not a Study record; three citations verified by the session lead; unreviewed'],
];
for (const [p, commit, checks, limit] of DOCS) {
  const what = 'evidence file'; const ref = p; let standing = 'taken as generated'; const why = []; const lim = [limit];
  const L = commit === 'ABS' ? (fs.existsSync(p) ? fs.readFileSync(p, 'utf8').split('\n') : null) : linesAt(commit, p);
  if (!L) { add(ref, what, 'file exists', 'code', `MISSING${commit === 'ABS' ? '' : ' at ' + commit.slice(0, 8)}`); stand.push({ ref, what, standing: 'missing', why: 'file missing', limit }); continue; }
  if (commit !== 'ABS') {
    const m = show('origin/main', p), h = show('HEAD', p), c = show(commit, p);
    add(ref, what, 'file at 9ed2ee1b / HEAD / origin/main', 'code', `sha256 ${sha(c).slice(0, 12)} at 9ed2ee1b; HEAD ${h ? (sha(h) === sha(c) ? 'same' : 'DIFFERS') : 'missing'}; origin/main ${m ? (sha(m) === sha(c) ? 'same' : 'differs') : 'absent'}; worktree ${fs.existsSync(path.join(TREE, p)) ? (sha(fs.readFileSync(path.join(TREE, p))) === sha(c) ? 'same' : 'differs') : 'absent'}`);
  } else add(ref, what, 'file exists (outside the repository)', 'code', `sha256 ${sha(fs.readFileSync(p)).slice(0, 12)}, ${L.length} lines`);
  for (const [line, re, tol] of checks) {
    let hit;
    if (line == null) { const i = L.findIndex(l => re.test(l)); hit = i >= 0 ? `found at line ${i + 1}` : null; }
    else { for (let d = 0; d <= tol && !hit; d++) for (const s of [line + d, line - d]) if (s >= 1 && s <= L.length && re.test(L[s - 1])) { hit = `line ${s}${s !== line ? ' (cited ' + line + ')' : ''}`; break; } }
    add(ref, what, `${re.source.slice(0, 50)} ${line == null ? 'anywhere' : 'at ' + line + (tol ? ' +-' + tol : '')}`, 'code', hit || 'NOT FOUND');
    if (!hit) { standing = 'changed'; why.push(`${re.source.slice(0, 40)} not found ${line == null ? '' : 'near ' + line}`); }
  }
  if (standing === 'taken as generated') why.push('exists where named; content not re-checked');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 4. results already read: freeze before run, committed logs, the repository's own audit ----------
const RESULTS = [
  ['A9a LOCAL-STATE-2', 'conformance/unify/A9A_LOCAL_STATE_STAKE_2.md', '2082dcf2', ['7ae40dc3', '86c42624', '3c4e4e93'], 'conformance/unify/a9a_local_state', 'unreviewed by a person; run 2 (CI) not made; Q3 and Q1 not ruled; the read\'s own files under a9a_local_state/read/'],
  ['HAND-9', 'conformance/unify/HAND9_STAKE.md', 'a8826ed8', ['705f9852'], 'conformance/unify/hand9_runs', 'gates and plants only; no read taken (no HAND9_RESULTS file); logs brought to this tree by d48ddc24 byte for byte'],
];
for (const [name, stake, freeze, runs, dir, limit] of RESULTS) {
  const what = 'result'; const ref = `${name} (${stake})`; let standing = 'taken as generated'; const why = []; const lim = [limit];
  const fz = (git('rev-parse', '--verify', '-q', `${freeze}^{commit}`) || '').trim();
  add(ref, what, 'freeze commit exists and touches the stake', 'code', fz ? `${fz.slice(0, 8)} ${(git('log', '-1', '--format=%cI %s', fz) || '').trim().slice(0, 90)}; touches stake: ${(git('show', '--name-only', '--format=', fz) || '').includes(stake) ? 'yes' : 'NO'}` : 'NOT FOUND');
  for (const r of runs) {
    const rc = (git('rev-parse', '--verify', '-q', `${r}^{commit}`) || '').trim();
    const anc = rc && fz && sh('git', ['merge-base', '--is-ancestor', fz, rc]) !== null && fz !== rc;
    let alt = '';
    if (rc && !anc) {   // the frozen text may have reached the run's line through a byte-equal copy (another branch's freeze brought over)
      const before = (git('log', '-1', '--format=%H', `${rc}^`, '--', stake) || '').trim(); const fb = show(fz, stake), bb = before && show(before, stake);
      alt = before ? `; the stake as the run's line held it (last set by ${before.slice(0, 8)}, ${(git('log', '-1', '--format=%cI', before) || '').trim()}) is ${fb && bb && sha(fb) === sha(bb) ? 'BYTE-EQUAL to the frozen text' : 'NOT the frozen text'}` : '; no stake on the run\'s line before it';
    }
    const okAlt = /BYTE-EQUAL/.test(alt);
    add(ref, what, `freeze is an ancestor of run commit ${r}`, 'code', rc ? `${anc ? 'yes' : 'no'}${alt} (${(git('log', '-1', '--format=%cI %s', rc) || '').trim().slice(0, 80)})` : 'run commit NOT FOUND');
    if (!anc && !okAlt) { standing = 'changed'; why.push(`freeze not before ${r}`); }
    if (!anc && okAlt) lim.push(`the freeze commit ${freeze} is on another line; the frozen text reached ${r}'s line byte for byte before it`);
  }
  const files = (git('ls-tree', '-r', '--name-only', 'HEAD', '--', dir) || '').split('\n').filter(Boolean);
  add(ref, what, 'committed gate and plant logs', 'code', `${files.length} files under ${dir} at HEAD${files.length ? ': ' + files.filter(f => /plant|gate|g\d|gk|run|read/i.test(f)).slice(0, 12).map(f => path.basename(f)).join(', ') : ''}`);
  if (!files.length) { standing = 'missing'; why.push('no committed logs'); }
  const au = spawnSync('python3', ['-B', 'Audit/prereg_audit.py', stake], { cwd: TREE, encoding: 'utf8' });
  const verdict = ((au.stdout || '') + (au.stderr || '')).split('\n').filter(l => /ADMITTED|REFUSED/.test(l)).join(' ');
  add(ref, what, 'python3 -B Audit/prereg_audit.py on the stake (as it stands at HEAD)', 'code', `exit ${au.status}; ${verdict || 'no verdict line'}`);
  if (au.status !== 0) { lim.push('prereg audit refuses the stake today'); }
  if (name === 'HAND-9') {
    for (const [f, re] of [['gk4_plantpk4.txt', /e-3[0-9]/], ['gk4.txt', /3\.60?36?e-05|3\.6036e-5|8\.489e-0?2/], ['gk5_plantpk5.txt', /0\.758873/]]) {
      const b = show('HEAD', `${dir}/${f}`); add(ref, what, `figure in ${f}`, 'code', b ? (re.test(b.toString()) ? `${re.source} found` : `${re.source} NOT found`) : 'file missing');
    }
  }
  if (standing === 'taken as generated') why.push('freeze before every run commit named, logs committed; content taken as generated');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
// instrument: the engine's kept reader in code (no build, no run)
{
  const ref = 'engine/crates/holon-unify/src/kept9.rs (HAND-9 kept reader, form 9)'; const what = 'instrument'; const p = 'engine/crates/holon-unify/src/kept9.rs';
  const c = show(CITED, p), m = show('origin/main', p);
  add(ref, what, 'file at 9ed2ee1b and on origin/main', 'code', `${c ? 'sha256 ' + sha(c).slice(0, 12) : 'MISSING'} at 9ed2ee1b; origin/main ${m ? (sha(m) === sha(c) ? 'same' : 'differs') : 'absent'}`);
  const recs = [...rec.values()].filter(d => (d.id || '').startsWith('unify.hand9.gates.'));
  const named = recs.flatMap(d => (d.grounds || []).filter(g => /kept9|holon-unify|hand9_gates|\.wasm/.test(g.ref?.at || '')).map(g => ({ id: d.id, at: g.ref.at, v: g.ref.file?.value })));
  add(ref, what, 'HAND-9 gate records that name the instrument by digest', 'code', named.length ? [...new Set(named.map(n => `${n.at.split(' ').pop()} ${n.v ? digestCheck(n.v, n.at).text.replace(/^\S+: /, '') : ''}`))].slice(0, 6).join('; ') : 'none of unify.hand9.gates.* names kept9.rs or a kernel digest');
  stand.push({ ref, what, standing: c ? 'taken as generated' : 'missing', why: c ? 'exists where named; not built, not run' : 'missing', limit: 'read, not run; no record ties a binary digest of it to a run' + (named.length ? '' : '; no gate record names it') });
}

// ---------- 5. arithmetic quoted by steps 2 and 3 ----------
{
  const ref = 'arithmetic quoted in steps 1 to 3'; const what = 'derivation'; const t = [];
  const eq = (name, a, b, kind) => { const ok = typeof a === 'number' ? Math.abs(a - b) < 1e-12 : String(a) === String(b); t.push(ok); add(ref, what, name, 'code', `${ok ? 'agrees' : 'DISAGREES'}: ${a} against ${b} [${kind}]`); };
  eq('fifteen hops at pi/60 add to pi/4', 15 * Math.PI / 60, Math.PI / 4, 'HAND9_STAKE.md:36-44 (stake text)');
  eq('kept reader, 15 x pi/60: cos(2 n theta) = cos(pi/2) = 0', Math.cos(2 * 15 * Math.PI / 60), 0, 'proved (ReadStack.kept_stack, Paid0.kept_hop_whole)');
  eq('kept reader, 3 x pi/12: cos(pi/2) = 0', Math.cos(2 * 3 * Math.PI / 12), 0, 'proved (ReadStack.kept_three_thirds)');
  eq('6 x pi/24 = pi/4', 6 * Math.PI / 24, Math.PI / 4, 'proved (RelationalEndToEnd.kept_six_twelfths)');
  eq('fifteen fresh readers at pi/60: cos(pi/30)^15 > 0', Math.cos(Math.PI / 30) ** 15 > 0 ? 1 : 0, 1, `proved (Paid0.fresh_not_whole); value ${(Math.cos(Math.PI / 30) ** 15).toFixed(9)}`);
  eq('fresh readers, three frames at pi/12, N = 1: (cos pi/6)^3 = 3 sqrt3/8', Math.cos(Math.PI / 6) ** 3, 3 * Math.sqrt(3) / 8, 'proved (ReadStack.fresh_three_thirds, fresh_beat_N)');
  eq('triple n = n(n-1)(n-2)/6 at n = 0..3', [0, 1, 2, 3].map(n => n * (n - 1) * (n - 2) / 6).join(','), '0,0,0,1', 'proved (ContactDensity.triple_invisible)');
  const C = (n, k) => { if (k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  eq('OCC3 walk\'s cell, one word, exclusion: none C(6,3), per site x 2^3, per walker C(12,3)', [C(6, 3), C(6, 3) * 8, C(12, 3)].join(','), '20,160,220', 'proved by decide (table_walk); chosen space');
  eq('OCC3 fine cell, per walker (a): C(4,3)', C(4, 3), 4, 'proved by decide (table_fine); chosen space');
  const w = [1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1];
  eq('OrderBlind.subs: 15 hops with weights summing to 18 (equal pi/60 shares sum to pi/4 only by count, not by weight)', `${w.length},${w.reduce((a, b) => a + b, 0)}`, '15,18', 'proved list (OrderBlind.lean:75); step 2\'s nuance, not reconciled');
  const sub = (show(CITED, 'lean/CIRISHolon/OrderBlind.lean') || '').toString().split('\n').slice(74, 80).join(' ');
  const ws = [...sub.matchAll(/\((\d), (\d)\)/g)].map(m => +m[2]);
  eq('OrderBlind.lean:75 weights as written in the file', ws.join(','), w.join(','), 'read from the file at 9ed2ee1b by code');
  eq('HAND-9 P-K4 masses against the G-K4 bar 1e-6: 7.6e-32 < 1e-6 < 3.6036e-5', (7.6e-32 < 1e-6 && 3.6036e-5 > 1e-6) ? 1 : 0, 1, 'measured (unify.hand9.gates.pk4, gk4)');
  stand.push({ ref, what, standing: t.every(Boolean) ? 'sound with a limit' : 'unsound', why: t.every(Boolean) ? `${t.length} of ${t.length} quoted figures recompute` : `${t.filter(x => !x).length} figure(s) do not recompute`, limit: 'arithmetic only; the inputs are proved, measured or chosen as each row says' });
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
