#!/usr/bin/env node
// A12 (words.so10.forced), step "is what the SO(10) record would stand on sound today?".
// Makes the checks code can make and writes SOUNDNESS.tsv beside itself. The record section is taken from
// study/forward/found.a9a.local_state_2/soundness.mjs; the proof, draft, document and enumeration sections are new.
// Run again:  node study/forward/words.so10.forced/soundness.mjs
//   env TREE (the CIRISHolon worktree), STUDY (CIRISStudy, read only), NO_LEAN=1 to skip Lean, NO_ENUM=1 to skip the
//   C/Python enumerations (about 35 s), SCRATCH (where logs go), ELAN_BIN (default ~/.elan/bin).
// Reads only (writes SOUNDNESS.tsv here and logs in SCRATCH). No lake build (the repository's CLAUDE.md: "Do not run
// lake build"): cited modules must have an .olean newer than their source; an axiom file is elaborated against them with
// lake env lean; the draft SO10ForcedDraft.lean is elaborated whole with lake env lean (about 3 minutes).
// Content of every item is taken as generated, not re-checked, unless a concrete contradiction is found by code.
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
const CITED = '9402562e50e76d23ccfbb6e783a64b135161ad54';   // the commit steps 2 and 3 read (forward/m4-base); HEAD 1084b15e adds only SO10ForcedDraft.lean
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
// ---------- 1. Study records ----------
// [id, numbers to look for in traced.tsv, the limit steps 2-3 read (reading; content not re-checked)]
const RECORDS = [
  ['conformance.omega.sixteen_forced1.s1', ['65536', '65,536'], 'given colour = corner bits and w1 = beat; no stake on record; the blind review (SIXTEEN_FORCED1_REVIEW.md) says FORCED was guaranteed by arithmetic; 1 of 65,536 holds for every one of the 96 identifications (enum K1)'],
  ['conformance.omega.sixteen_forced1.s1_2', ['96'], 'derived only GIVEN the charge formula written on corner bits (evaluation row 381); Ident covers axis orders, complements and a beat flip only'],
  ['conformance.omega.sixteen_forced1.s1_3', [], 'the w2 count alone selects nothing'],
  ['conformance.omega.sixteen_forced1.s2', [], 'the walk content is the identity e = corner parity (review); no stake'],
  ['conformance.omega.sixteen_forced1.s2_2', [], 'no Lean; the chirality form exists only in run.txt'],
  ['conformance.omega.sixteen_forced1.s2_3', [], 'three planted rules, not a counted class; how each fails is not reported'],
  ['conformance.omega.sixteen_forced1.s3', [], 'argued; evaluation row 387 calls "nothing in the sixteen is read off the charges" stronger than the theorems'],
  ['conformance.omega.frame_sixteen1.s1', [], 'the only measurement behind the read-moment charge; one reader on the two-sector tick walk; stake 54 s before the report'],
  ['conformance.omega.frame_sixteen1.s2', [], 'exact arithmetic on the fixed five-bit code'],
  ['conformance.omega.frame_sixteen1.s2_2', [], 'plant on the fixed code'],
  ['conformance.omega.frame_sixteen1.s2_3', [], 'Wilczek-Zee marked "to open": the source was not opened'],
  ['conformance.omega.frame_sixteen1.s5', [], 'a lesson; its correction by sixteen_forced1.s1 is disputed'],
  ['conformance.unify.group1.s1', ['132', '52'], 'hand-made list of 132; regular embeddings only, E8 not searched; the walk enters only through the number 16'],
  ['conformance.unify.group1.s1_3', [], 'the standard chiral-anomaly argument'],
  ['conformance.unify.group1.s2', ['95'], 'SU(5) multisets of total dimension <= 16'],
  ['conformance.unify.group1.s4_2', [], 'P2 and P3 amended after a first test run'],
  ['conformance.unify.group1.s6', [], 'argued: the walk forces only a U(1) connection; the walk\'s group action is not shown'],
  ['conformance.unify.charges1.s3', [], 'exhaustive at |6Y| <= 6 in arm A; rule S1 missed (charges1.s1_2)'],
  ['conformance.unify.charges1.s4', ['20'], 'a multiplet-level count, not a count over walk-label functions'],
  ['conformance.unify.charges1.s4_2', [], 'anomaly freedom alone leaves a one-parameter family Y + t(B-L)'],
  ['conformance.unify.charges1.s9', [], 'the report\'s credits'],
  ['conformance.unify.charges1.s1_2', [], 'a rule sealed before and missed'],
  ['conformance.unify.charges1.s7_5', [], 'a plant sealed before and missed'],
  ['conformance.unify.generations1.s2', [], 'source of the 8 Weyl nodes; chi = sign cos q2 is the bit n2 (review M2)'],
  ['conformance.unify.generations1.s3', ['64'], 'no axis permutation is exact on the split walk: no colour S3'],
  ['conformance.unify.generations1.s4_2', ['384'], 'colour triples are orbits only on the symmetric Cayley step'],
  ['conformance.unify.generations1.s4', [], 'no exact map relates the three colour nodes of a class on the walk of the record'],
  ['conformance.unify.rca_gauge_cone1.s2_3', [], 'argued; on U_RCA, not the walk of the record'],
  ['conformance.unify.end_to_end.s7_10', [], 'a report of a Lean check; the walk enters only through card = 16'],
  ['papers.ii.s2_4', [], 'the report does not say whether the 6 of 96 was computed; Lean colour_bits_six_of_96 computes it'],
  ['papers.ii.s2_5', [], 'scope: "this uniqueness concerns this encoding only"'],
  ['conformance.omega.held_charge1.s2_2', [], 'true on the lattice\'s 108 patterns only (erratum); its comparison EX-4/ORB is on a disputed list'],
  ['conformance.omega.held_charge1.s2', [], 'rule M-line sealed before and missed'],
  ['conformance.omega.held_charge1.s1', ['6.1e-6'], 'plant xix convicted only after a gate fix made after the staked run'],
  ['conformance.omega.held_charge1.s3_2', ['988', '4,251'], 'MS-2 sealed before and missed; bears on drive_follows_share, not on the sixteen\'s count'],
  ['harvest.unify.three_families1.ls2', [], 'forward store; exact in Q(sqrt2)'],
  ['harvest.unify.three_families1.erratum_held_charge', [], 'an erratum row committed after the stake and before the first result'],
  ['conformance.unify.word_cost.s1', ['5.3333', '4.6192'], 'no plan found in bank.tsv; its contradicts-link to word_cost4.s1_2 is disputed'],
  ['steelman.l23.one_generation', [], 'forward steelman claim; tied to A12 and B17a'],
  ['steelman.l375.sixteen_one_generation', [], 'amber; one experiment; tied to B17a'],
  ['steelman.l377.four_of_132', [], 'forward steelman claim'],
  ['steelman.l381.states_nodes_sectors', [], 'theory, no Lean; a premise of the forcing result, not an output; product of two records\' objects'],
  ['steelman.l381.colour_six_of_96', [], 'selector is the charge formula written on corner bits (an identification)'],
  ['steelman.l383.second_weak_bit', [], 'amber; rests on two records with no stake'],
  ['steelman.l385.chirality_symmetric_step', [], 'derived, unchecked; no Lean'],
  ['steelman.l387.nothing_off_charges', [], 'theory, no grounds; stronger than the theorems (EVAL:598)'],
  ['steelman.l387.five_bit_code_credit', [], 'credit line; the sources were not opened (literature check owed)'],
  ['steelman.l390.forced_charge', [], 'an identity between two formulas; that the second is the walk\'s rests on FRAME-SIXTEEN-1 S1 and the corner-bit transfer'],
  ['steelman.l645.gauge_group_4_of_132', [], 'exhaustive filter over a hand-made list; the hypercharge theorem takes the SM table'],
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
    const isLink = /links/.test(r.list);
    if (isLink) lim.push(`the link "${r.tie.slice(0, 110)}" (${(JSON.parse(r.first_made_as || '{}').relation) || 'link'}) is disputed and waits for a person; the record itself is not`);
    else if (!isUse || /^A12/.test(parts[0])) { standing = standing === 'taken as generated' ? 'disputed' : standing; why.push(`disputed: ${r.tie.slice(0, 90)}`); } else lim.push(`its tie to ${parts[0]} is disputed (not a tie this work uses)`);
  }
  // waiting for a person (store/waiting.jsonl)
  { const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id) || (w.cites || []).includes(id));
    add(id, what, 'waits for a person (waiting.jsonl)', 'code', ws.length ? ws.map(w => `${w.record.replace(id, '*')}: ${(w.why || []).join(',')}`).join('; ') : 'no');
    for (const w of ws) lim.push(`${/\.a12\./.test(w.record) ? 'ITS TIE TO A12 WAITS' : 'a tie of it to another task waits'} (${w.record.replace('.' + id, '')}: ${(w.why || []).join(',')})`); }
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


// ---------- 2. proofs in the checked tree ----------
const rootImports = (commit) => {
  const seenM = new Set(); const q = ['CIRISHolon'];
  while (q.length) { const m = q.pop(); if (seenM.has(m)) continue; seenM.add(m); const L = linesAt(commit, `lean/${m.replace(/\./g, '/')}.lean`); if (!L) continue; for (const l of L) { const x = l.match(/^import\s+(CIRISHolon\S*)/); if (x) q.push(x[1]); } }
  return seenM;
};
const reachMain = rootImports('origin/main'), reachHead = rootImports('WORK');
const audit = (linesAt('origin/main', 'lean/Audit/AxiomAudit.lean') || []).join('\n');
const DECL = /^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|noncomputable\s+)*(theorem|lemma|def|abbrev|structure|inductive|instance|class)\s+(\S+)/;
const lineOf = (L, name, line) => { const hits = L.map((l, i) => { const m = l.match(DECL); return m && m[2].replace(/[:({\[].*$/, '') === name ? i + 1 : 0; }).filter(Boolean); if (!hits.length) return 0; return line === null ? hits[0] : hits.reduce((a, b) => Math.abs(b - line) < Math.abs(a - line) ? b : a); };
const nsOf = (L, line) => { const st = []; for (let i = 0; i < line - 1; i++) { let m; if ((m = L[i].match(/^namespace\s+(\S+)/))) st.push(m[1]); else if ((m = L[i].match(/^end\s+(\S+)/)) && st.length && st[st.length - 1] === m[1]) st.pop(); } return st.join('.'); };
// [file, [[line, name], ...], what steps 2-3 read as carried or not reached (reading)]
const PROOFS = [
  ['Forced', [[85, 'corner_phase'], [110, 'corner_thirds'], [140, 'corner_alone'], [153, 'all_pi_lone_third'], [161, 'corner_alone_two_pi'], [174, 'corner_alone_all'], [185, 'State'], [191, 'forcedBit'], [195, 'wordOf'], [199, 'forced_iff'], [207, 'odd_iff_phase'], [217, 'forced_iff_phase'], [235, 'forced_charge'], [277, 'target_eq'], [318, 'search_all'], [324, 'reading_forced'], [343, 'colour_bits_six_of_96'], [426, 'smGen'], [435, 'forced_is_generation'], [455, 'censusL_eq'], [463, 'reading_forced_sm'], [488, 'sixteen_encodings_agree'], [533, 'anomalies_affine'], [583, 'centring']],
    'State := Bool^4 and wordOf (corner bits -> step bits, beat -> w1) are definitions, i.e. identifications; reading_forced quantifies over the fifth bit only; colour_bits_six_of_96 over 96 bit relabellings only with charge6 fixed; smGen is a comparison in forced_is_generation and a hypothesis in reading_forced_sm; anomalies_affine covers affine Y(m,n) on the fixed parity; the 16-vs-16bar choice is the "!" in forcedBit'],
  ['StraightLine', [[1100, 'Word'], [1106, 'Allowed'], [1122, 'charge6'], [1125, 'isospin4'], [1128, 'hyper12'], [1133, 'sixteen_words'], [1139, 'one_three_three_one'], [1150, 'charge_sums_vanish'], [1165, 'anomalies_A5_A6'], [1181, 'other_parity'], [1637, 'charge_is_read_place']],
    'charge6, isospin4, hyper12 and Allowed are the inherited Baez-Huerta / SU(5) definitions, not derived from the walk; every count holds them fixed; charge_is_read_place carries Phi k != 0'],
  ['NuWeakRead', [[263, 'corner_frame'], [267, 'corner_beat'], [277, 'cornerSign_odd']], 'that the 8 Weyl nodes ARE these 8 corners is taken from GENERATIONS1, not proved'],
  ['Tower', [[263, 'sixteen']], 're-export of StraightLine.sixteen_words'],
  ['Whole', [[58, 'sixteenIso'], [63, 'same_words'], [97, 'forces_alike'], [102, 'weak_angle']], 'hand table sixteenIso; the 3/5 normalisation comes with the inherited charge formulas'],
  ['Locks', [[146, 'sixteen'], [242, 'antiparticle_frame']], 'Locks.sixteen is a hand table; antiparticle_frame is for an abstract group'],
  ['GaugeGroup', [[995, 'candidates_complete'], [1158, 'candidates_count'], [1178, 'complex_count'], [1185, 'complex_anomaly_free_count'], [1332, 'Cand.consistent'], [1380, 'gauge_group_four_of_132']], 'imports nothing from the walk; the 132 list is hand-made (rank <= 8, dimension 2-32, regular embeddings, E8 not searched); HoldsGeneration is a target condition'],
  ['EndToEndGroup', [[20, 'link_gauge_group']], 'joins the 132-search to the walk only by a conjunction with card {Allowed} = 16; not imported by EndToEnd.lean (end_to_end.s6_2)'],
];
const SIG = {
  forced_iff: [/Allowed \(wordOf s w2\) ↔ w2 = forcedBit s/],
  reading_forced: [/censusL table bs = target/, /bs = forcedL table/],
  reading_forced_sm: [/smGen/],
  forced_is_generation: [/= smGen/],
  colour_bits_six_of_96: [/96/, /6/],
  forced_charge: [/charge6/],
  gauge_group_four_of_132: [/c\.consistent ↔ c ∈ \[so10_16, so10_16bar, e6_27, e6_27bar\]/],
  link_gauge_group: [/candidates\.length = 132/],
  sixteen_words: [/= 16/],
  candidates_count: [/= 132/], complex_count: [/= 52/],
  anomalies_affine: [/α β γ/],
};
const ELAN = process.env.ELAN_BIN || `${os.homedir()}/.elan/bin`;
const SCR = process.env.SCRATCH || (fs.existsSync('/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/words.so10.forced') ? '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/words.so10.forced/sound4' : fs.mkdtempSync(path.join(os.tmpdir(), 'a12-')));
fs.mkdirSync(SCR, { recursive: true });
const leanEnv = { ...process.env, PATH: `${ELAN}:${process.env.PATH}` };
const run = (cmd, args, cwd, extra = {}) => { const r = spawnSync(cmd, args, { cwd, env: leanEnv, encoding: 'utf8', maxBuffer: 1 << 28, ...extra }); return { code: r.status ?? -1, out: (r.stdout || '') + (r.stderr || '') }; };
const LEANDIR = path.join(TREE, 'lean');
const STD = new Set(['propext', 'Classical.choice', 'Quot.sound']);
const parseAx = (out) => { const m = new Map(); for (const x of out.matchAll(/'([^']+)' (?:depends on axioms:\s*\[([^\]]*)\]|(does not depend on any axioms))/g)) m.set(x[1], x[3] ? [] : x[2].split(',').map(s => s.trim()).filter(Boolean)); return m; };
let leanVer = 'not run (NO_LEAN)', olean = null, axioms = new Map(), axErr = '', mathlib = '', AXNAMES = [];
if (!process.env.NO_LEAN) {
  leanVer = (run('lean', ['--version'], LEANDIR).out || '').trim().slice(0, 80);
  const pin = ((fs.readFileSync(path.join(LEANDIR, 'lakefile.toml'), 'utf8').match(/rev = "([0-9a-f]{40})"/) || [])[1]) || '?';
  const have = (sh('git', ['-C', path.join(LEANDIR, '.lake/packages/mathlib'), 'rev-parse', 'HEAD']) || '').trim();
  mathlib = `Mathlib checkout ${have.slice(0, 12)} ${have === pin ? 'IS' : 'is NOT'} the rev lakefile.toml pins (${pin.slice(0, 12)})`;
  const mods = PROOFS.map(p => `CIRISHolon.${p[0]}`);
  const lines = mods.map(m => { const src = path.join(LEANDIR, m.replace(/\./g, '/') + '.lean'), ol = path.join(LEANDIR, '.lake/build/lib', m.replace(/\./g, '/') + '.olean'); const ok = fs.existsSync(ol) && fs.statSync(ol).mtimeMs >= fs.statSync(src).mtimeMs; return [m, ok, fs.existsSync(ol) ? fs.statSync(ol).mtime.toISOString() : 'no olean']; });
  olean = new Map(lines.map(([m, ok, t]) => [m, { ok, t }]));
  for (const [file, decls] of PROOFS) { const L = linesAt('WORK', `lean/CIRISHolon/${file}.lean`) || []; for (const [line, name] of decls) { const at = lineOf(L, name.replace(/^Cand\./, ''), line) || lineOf(L, name, line); if (!at || !/^\s*(?:@\[[^\]]*\]\s*)?(?:private\s+)?(theorem|lemma)\s/.test(L[at - 1])) continue; const ns = nsOf(L, at); AXNAMES.push([file, name, ns ? `${ns}.${name}` : name]); } }
  const af = path.join(SCR, 'Axioms.lean');
  fs.writeFileSync(af, mods.map(m => `import ${m}`).join('\n') + '\n' + AXNAMES.map(n => `#print axioms ${n[2]}`).join('\n') + '\n');
  const t0 = Date.now(); const a = run('nice', ['-n', '19', 'lake', 'env', 'lean', af], LEANDIR);
  fs.writeFileSync(path.join(SCR, 'axioms.out'), a.out + `\nexit ${a.code}\n`);
  axioms = parseAx(a.out);
  axErr = `${AXNAMES.length} theorems asked, ${axioms.size} answered, lake env lean exit ${a.code}, ${((Date.now() - t0) / 1000).toFixed(0)} s${(a.out.match(/error/g) || []).length ? `, ${(a.out.match(/error/g) || []).length} error line(s)` : ''}`;
}
for (const [file, decls, carried] of PROOFS) {
  const commit = CITED; const p = `lean/CIRISHolon/${file}.lean`; const what = 'proof'; const ref = `${p} at ${commit.slice(0, 8)}`; let standing = 'sound with a limit'; const why = [], lim = [];
  const L = linesAt(commit, p);
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${p} is not in ${commit.slice(0, 8)}`, limit: '' }); continue; }
  let off = 0, miss = 0; const found = [];
  for (const [line, name0] of decls) {
    const name = name0.replace(/^Cand\./, ''); const best = lineOf(L, name0, line) || lineOf(L, name, line);
    if (!best) { miss++; found.push(`${name0}: NOT FOUND`); continue; }
    if (best === line) found.push(`${name0}@${line}`); else { off++; found.push(`${name0} cited ${line}, is at ${best}`); }
  }
  add(ref, what, 'each declaration exists at the cited line', 'code', `${decls.length - miss - off} of ${decls.length} exact${off ? `, ${off} at another line` : ''}${miss ? `, ${miss} NOT FOUND` : ''}: ${found.join(', ')}`);
  if (miss) { standing = 'missing'; why.push(`${miss} declaration(s) not found`); }
  if (off) lim.push('some line numbers differ from those cited (declaration found in the file)');
  const sig = [];
  for (const [line, name] of decls) if (SIG[name]) { const at = lineOf(L, name, line); const end = L.findIndex((l, i) => i >= at - 1 && /:=/.test(l)); const text = L.slice(at - 1, (end < 0 ? at + 12 : end) + 1).join(' '); const got = SIG[name].map(re => re.test(text)); sig.push(`${name}: ${got.filter(Boolean).length} of ${got.length}`); if (got.some(g => !g)) lim.push(`signature words not found by code for ${name}`); }
  if (sig.length) add(ref, what, 'stated hypotheses or conclusion in the signature (regex)', 'code', sig.join(' | '));
  const m = show('origin/main', p), w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null, c = show(commit, p);
  const onMain = !!m, same = m && w && sha(m) === sha(w), sameC = c && w && sha(c) === sha(w);
  add(ref, what, 'file on origin/main, same bytes as the worktree and the cited commit', 'code', onMain ? `origin/main ${ORIGIN.slice(0, 8)}: ${same ? 'identical' : 'DIFFERS from the worktree'}; cited ${commit.slice(0, 8)}: ${sameC ? 'identical' : 'DIFFERS'} (sha256 ${w ? sha(w).slice(0, 12) : '-'})` : 'NOT on origin/main');
  if (!sameC) { standing = 'changed'; why.push('the file differs from the cited commit'); }
  const mod = `CIRISHolon.${file}`; const rm = reachMain.has(mod), rh = reachHead.has(mod);
  add(ref, what, 'reachable from the root import list (the default lake target CI builds)', 'code', `origin/main: ${rm ? 'yes' : 'NO'}; worktree: ${rh ? 'yes' : 'NO'}`);
  const code = L.join('\n').replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
  const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
  add(ref, what, 'no sorry, admit, native_decide or axiom declaration (grep, comments stripped)', 'code', `sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}; named in Audit/AxiomAudit.lean: ${audit.includes(mod) || audit.includes(file + '.') ? 'yes' : 'no'}`);
  if (sorry || ax || adm) { standing = 'unsound'; why.push(`sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}`); }
  const o = olean && olean.get(mod);
  add(ref, what, 'compiled here (.olean newer than source; no lake build per CLAUDE.md)', 'code', o ? `${o.ok ? 'yes' : 'NO (stale or missing)'}, olean ${o.t}` : 'not run (NO_LEAN)');
  const mine = AXNAMES.filter(n => n[0] === file); const axs = mine.map(n => [n[1], axioms.get(n[2])]);
  if (mine.length) add(ref, what, '#print axioms of the cited theorems (lake env lean)', 'code', axs.map(([n, v]) => `${n}: ${v ? (v.length ? v.join(', ') : 'no axioms') : 'NO ANSWER'}`).join(' | '));
  const badAx = axs.filter(([, v]) => v && v.some(x => !STD.has(x))), noAx = axs.filter(([, v]) => !v);
  if (badAx.length) { standing = 'unsound'; why.push(`axioms outside the standard three: ${badAx.map(x => x[0]).join(', ')}`); }
  if (noAx.length) lim.push(`axioms not printed for ${noAx.map(x => x[0]).join(', ')}`);
  add(ref, what, 'hypotheses and conclusion as steps 2-3 read them', 'reading', `not re-read here beyond the signature words; carried or not reached, per steps 2-3: ${carried}`);
  if (standing === 'sound with a limit') {
    if (!(onMain && rm)) { standing = o && o.ok ? 'sound with a limit' : 'unchecked'; why.push(!onMain ? 'not on origin/main' : 'on origin/main but outside the default target'); }
    why.push(`declarations exist where cited; file identical at ${commit.slice(0, 8)}, in the worktree and on origin/main ${ORIGIN.slice(0, 8)}; inside the default target CI builds; no sorry or axiom by grep${o && o.ok ? '; compiled here' : ''}${mine.length && !badAx.length && !noAx.length ? '; axioms of the cited theorems within propext, Classical.choice, Quot.sound' : ''}`);
    lim.push('statement content taken as generated, not re-checked (compiled shows proved as stated, not that it says what A12 needs)');
    lim.push(`carried, not discharged: ${carried}`);
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 3. the draft SO10ForcedDraft.lean (commit 1084b15e, written by step 3, unreviewed) ----------
{
  const C = '1084b15e'; const p = 'lean/CIRISHolon/SO10ForcedDraft.lean'; const ref = `${p} at ${C} (draft, not imported by the root)`; const what = 'proof'; let standing = 'sound with a limit'; const why = [], lim = [];
  const L = linesAt(C, p);
  const CITE = [[96, 'input_parity_is_quasi_energy'], [207, 'assigns_card'], [211, 'count_gen'], [215, 'count_af'], [219, 'count_af_chiral'], [275, 'af_chiral_iff'], [309, 'compare_target'], [332, 'plant_no_reading'], [349, 'plant_fails'], [365, 'be_counts'], [372, 'be_tables_distinct'], [378, 'bn_counts'], [385, 'bn_tables_distinct'], [392, 'tables_not_injective'], [416, 'weyl_count_and_keeps'], [425, 'walk_compatible_six'], [433, 'charge_preserving_six'], [441, 'ty_preserving_six'], [451, 'lone_word_hypercharge']];
  if (!L) { add(ref, what, 'file exists at the cited commit', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'not in 1084b15e', limit: '' }); }
  else {
    const W = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null;
    add(ref, what, 'commit is an ancestor of the worktree HEAD; worktree bytes equal the commit\'s; on origin/main', 'code', `ancestor of HEAD: ${sh('git', ['merge-base', '--is-ancestor', C, 'HEAD']) !== null ? 'yes' : 'NO'}; identical: ${W && sha(W) === sha(show(C, p)) ? 'yes' : 'NO'}; on origin/main: ${show('origin/main', p) ? 'yes' : 'no'}; pushed: ${(git('branch', '-r', '--contains', C) || '').trim() || 'no remote branch contains it'}`);
    if (!(W && sha(W) === sha(show(C, p)))) { standing = 'changed'; why.push('worktree file differs from 1084b15e'); }
    const found = CITE.map(([l, n]) => { const at = lineOf(L, n, l); return !at ? `${n}: NOT FOUND` : at === l ? `${n}@${l}` : `${n} cited ${l}, is at ${at}`; });
    add(ref, what, 'each cited declaration exists at the cited line', 'code', found.join(', '));
    if (found.some(f => /NOT FOUND/.test(f))) { standing = 'missing'; why.push('a cited declaration is not found'); }
    const code = L.join('\n').replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
    const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, adm = (code.match(/\b(admit|native_decide)\b/g) || []).length;
    add(ref, what, 'no sorry, admit, native_decide or axiom declaration (grep, comments stripped)', 'code', `sorry ${sorry}, admit/native_decide ${adm}, axiom ${ax}`);
    if (sorry || ax || adm) { standing = 'unsound'; why.push('sorry/axiom found'); }
    const imp = reachHead.has('CIRISHolon.SO10ForcedDraft'), impM = reachMain.has('CIRISHolon.SO10ForcedDraft');
    add(ref, what, 'imported by the root (inside CI\'s lake build and Audit/AxiomAudit.lean)', 'code', `worktree: ${imp ? 'yes' : 'no'}; origin/main: ${impM ? 'yes' : 'no'}`);
    const sigs = { af_chiral_iff: /isAFC \(accOf sts bs\) = true ↔ bs = fA ∨ bs = cA/, count_af_chiral: /= 2 :=/, count_af: /= 1602/, count_gen: /= 1 :=/, assigns_card: /= 65536/ };
    add(ref, what, 'stated conclusions in the signature (regex)', 'code', Object.entries(sigs).map(([n, re]) => { const at = lineOf(L, n, null); const t = L.slice(at - 1, at + 3).join(' '); return `${n}: ${re.test(t) ? 'yes' : 'NO'}`; }).join(', '));
    if (!process.env.NO_LEAN) {
      const copy = path.join(SCR, 'SO10ForcedDraftAxioms.lean');
      const names = CITE.map(([, n]) => `CIRISHolon.SO10ForcedDraft.${n}`);
      fs.writeFileSync(copy, show(C, p).toString('utf8') + '\n' + names.map(q => `#print axioms ${q}`).join('\n') + '\n');
      const t0 = Date.now(); const a = run('nice', ['-n', '19', 'lake', 'env', 'lean', copy], LEANDIR); const secs = ((Date.now() - t0) / 1000).toFixed(0);
      fs.writeFileSync(path.join(SCR, 'draft_axioms.out'), a.out + `\nexit ${a.code}\n`);
      const errs = (a.out.match(/: error/g) || []).length, sw = (a.out.match(/declaration uses 'sorry'/g) || []).length;
      add(ref, what, 'elaborates here (lake env lean on a copy of the committed file with #print axioms appended)', 'code', `exit ${a.code}, ${errs} error(s), ${sw} sorry warning(s), ${secs} s; output ${path.join(SCR, 'draft_axioms.out')}`);
      const axm = parseAx(a.out); const bad = [...axm].filter(([, v]) => v.some(x => !STD.has(x)));
      add(ref, what, '#print axioms of the cited theorems', 'code', `${axm.size} of ${names.length} answered; outside {propext, Classical.choice, Quot.sound}: ${bad.map(([k, v]) => `${k}: ${v.join(',')}`).join('; ') || 'none'}`);
      if (a.code !== 0 || errs) { standing = 'unsound'; why.push(`does not elaborate here: exit ${a.code}, ${errs} errors`); }
      else if (bad.length) { standing = 'unsound'; why.push('non-standard axioms'); }
      else if (axm.size < names.length) lim.push(`axioms printed for ${axm.size} of ${names.length}`);
      else why.push(`elaborated here with lake env lean, exit 0, no errors, no sorry, standard axioms only (${secs} s)`);
    } else { standing = 'unchecked'; why.push('not elaborated (NO_LEAN)'); }
    add(ref, what, 'review on record', 'code', (() => { const h = (sh('grep', ['-rl', 'SO10ForcedDraft', path.join(TREE, 'conformance/review_ledger'), path.join(TREE, 'study/forward')]) || '').trim().split('\n').filter(f => f && !/words\.so10\.forced\//.test(f)); return h.length ? h.join(', ') : 'none: no review file names SO10ForcedDraft'; })());
    lim.push('a draft no person has reviewed; outside CI (not imported by the root); the anomaly sums are the instrument\'s sums over a code, not traces over a representation; colour = corner bits and w1 = beat stay premises; the continuous part of question (3) is not stated (no step acts on Forced.State); statement content taken as generated');
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 4. documents cited (not Study records): exist where named, the cited words are there ----------
// [ref, file (absolute, or relative to TREE), [[line, regex], ...], standing rule note (reading)]
const LEDGER = process.env.LEDGER || '/Users/macmini/CIRISHolon-wt/CHANCE_LEDGER.md';
const DOCS = [
  ['conformance/review_ledger/sources/SIXTEEN_FORCED1_REVIEW.md:5-31', 'conformance/review_ledger/sources/SIXTEEN_FORCED1_REVIEW.md', [[5, /guaranteed by arithmetic/], [14, /16 distinct words/], [23, /2\^12 = 4,096/]], 'blind review of a draft stake never frozen; no Study record of it'],
  ['study/forward/STEELMAN_EVALUATION.md:594-600 (rows 381-390)', 'study/forward/STEELMAN_EVALUATION.md', [[594, /^\| 381 \| The 16 states/], [595, /^\| 381 \| The three colour bits/], [596, /^\| 383 \|/], [598, /^\| 387 \| Nothing in the sixteen/], [600, /^\| 390 \|/]], 'the evaluation\'s sorting; forward, newer than the harvest'],
  ['STEELMAN.md:374-394 (SO(10) lines and credit)', 'STEELMAN.md', [[387, /Nothing in the sixteen is read off the charges/], [394, /Baez and Huerta/]], 'credit lines; the sources (Baez-Huerta 2009, Wilczek-Zee 1982, Georgi, Fritzsch-Minkowski) were not opened: literature check owed'],
  ['papers/II.md:38-46', 'papers/II.md', [[43, /this encoding/]], 'paper II\'s scope sentence'],
  ['conformance/omega/SIXTEEN_FORCED1_RESULTS.md:3-15', 'conformance/omega/SIXTEEN_FORCED1_RESULTS.md', [[11, /65,?536/]], 'derivation with an exact run and no stake'],
  [`${LEDGER}:40 (row 14, gauge group 4 of 132)`, LEDGER, [[40, /\| 14 \| Gauge group/]], 'a weight on a hand list; outside every repository; not a record'],
];
const findLine = (L, line, re) => { if (L[line - 1] && re.test(L[line - 1])) return line; for (let d = 1; d <= 12; d++) { if (L[line - 1 - d] && re.test(L[line - 1 - d])) return line - d; if (L[line - 1 + d] && re.test(L[line - 1 + d])) return line + d; } const i = L.findIndex(l => re.test(l)); return i < 0 ? 0 : -(i + 1); };
for (const [ref, file, anchors, note] of DOCS) {
  const what = 'evidence file'; let standing = 'taken as generated'; const why = [], lim = [note];
  const abs = path.isAbsolute(file) ? file : path.join(TREE, file); const inTree = !path.isAbsolute(file);
  if (!fs.existsSync(abs)) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: `${file} not found`, limit: '' }); continue; }
  const buf = fs.readFileSync(abs); const L = buf.toString('utf8').split('\n');
  add(ref, what, 'file exists; sha256', 'code', `${abs} (${L.length} lines), sha256 ${sha(buf).slice(0, 16)}`);
  if (inTree) { const m = show('origin/main', file); const lc = (git('log', '-1', '--format=%h %cI', '--', file) || '').trim(); add(ref, what, 'committed; on origin/main with the same bytes', 'code', `last commit ${lc || 'none (untracked)'}; origin/main: ${m ? (sha(m) === sha(buf) ? 'identical' : 'DIFFERS') : 'not on origin/main'}`); if (!m) lim.push('not on origin/main'); }
  else add(ref, what, 'committed', 'code', 'outside every git repository (no history, no digest on record)');
  const r = anchors.map(([l, re]) => { const at = findLine(L, l, re); return at > 0 ? (at === l ? `line ${l}: found` : `cited ${l}: found at ${at}`) : at < 0 ? `cited ${l}: only at ${-at}` : `cited ${l}: NOT FOUND (${re.source.slice(0, 40)})`; });
  add(ref, what, 'the cited words are at the cited lines (regex)', 'code', r.join('; '));
  if (r.some(x => /NOT FOUND/.test(x))) { standing = 'changed'; why.push('cited words not found'); } else why.push('exists where named with the cited words; content not re-checked');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 5. the exact enumerations step 3 reported (computed outside Lean; rerun here) ----------
const ENUM = path.join(HERE, 'enum');
const enumOut = {};
if (!process.env.NO_ENUM) {
  for (const c of ['big', 'subsets']) { const b = path.join(SCR, c); const r = run('cc', ['-O2', '-o', b, path.join(ENUM, `${c}.c`)], SCR); enumOut[c] = r.code === 0 ? run(b, [], SCR).out : `compile failed: ${r.out}`; }
  for (const py of ['tabs', 'count', 'd5']) enumOut[py] = run('python3', ['-I', path.join(ENUM, `${py}.py`)], SCR).out;
  fs.writeFileSync(path.join(SCR, 'enum.out'), Object.entries(enumOut).map(([k, v]) => `== ${k}\n${v}`).join('\n'));
}
const ENUMS = [
  ['enum K1: 96 identifications x 65,536 (big.c)', 'big', [[/K1 96 idents x 2\^16: n=6291456 gen=96 /, '96 generation readings over 6,291,456'], [/per ident gen count min 1 max 1/, 'every identification has exactly one generation reading'], [/K1[^\n]*anomfree&chiral=192 /, 'anomaly-free and chiral 192'], [/K1[^\n]*anomfree&chiral&not\(gen\|conj\)=0 /, 'none neither generation nor conjugate'], [/idents meeting walkQ: 6/, '6 identifications meet the charge']]],
  ['enum K2: affine 2^25 (big.c)', 'big', [[/K2 affine 2\^25: n=33554432 gen=322560 /, 'generation 322,560'], [/gen&walkQ=6 walkQ=192 inj/, 'of those 6 meet the charge'], [/K2[^\n]*\.\.&inj=645120/, 'anomaly-free, chiral and injective 645,120'], [/K2[^\n]*not\(gen\|conj\)=418920 \(&inj=0/, 'injective ones are all generation or conjugate']]],
  ['enum subsets: C(32,16) sixteen-word subsets (subsets.c)', 'subsets', [[/subsets 601080390; generation multiset 2;/, '601,080,390 subsets; 2 carry the generation'], [/anomaly-free and chiral 1592636; of those neither generation nor conjugate 1592632/, '1,592,636 anomaly-free and chiral; 1,592,632 neither']]],
  ['enum tables: 65,536 readings give 4,096 tables (tabs.py)', 'tabs', [[/distinct tables 4096 multiplicity of each: min 1 max 81/, '4,096 distinct tables, multiplicity up to 81'], [/tables with exactly one reading: 256/, '256 tables with exactly one reading'], [/\(b,e\) rules, distinct tables \(16, 16\)/, '16 (b,e) rules give 16 tables'], [/\(b,\|n\|\) rules, distinct tables \(256, 256\)/, '256 (b,|n|) rules give 256 tables']]],
  ['enum classes: K0, (b,e), (b,|n|) (count.py)', 'count', [[/K0 \(sumY=0, sumY3=0\): \{[^}]*\(True, True\): 1602/, '1,602 anomaly-free (matches draft count_af)'], [/distinct \(T3,Y\) multisets over K0: 4096/, '4,096 tables']]],
  ['enum W(D5): 6 of 1,920 keep the walk labels (d5.py)', 'd5', [[/^1920 True/m, '1,920 elements map the sixteen to itself'], [/^Q 6 /m, '6 keep the charge'], [/^TY 6 /m, '6 keep (T3,Y)'], [/^lab 6 /m, '6 keep the walk labels']]],
];
for (const [ref, key, checks] of ENUMS) {
  const what = 'result'; const out = enumOut[key];
  add(ref, what, 'the script is kept beside the table (copied from the earlier attempt\'s scratch r-o55/ and read3/, identical bytes)', 'code', `${path.join('enum', key + (['big', 'subsets'].includes(key) ? '.c' : '.py'))} sha256 ${sha(fs.readFileSync(path.join(ENUM, key + (['big', 'subsets'].includes(key) ? '.c' : '.py')))).slice(0, 16)}`);
  if (!out) { add(ref, what, 'rerun', 'code', 'not run (NO_ENUM)'); stand.push({ ref, what, standing: 'taken as generated', why: 'not rerun', limit: 'computed outside Lean; unreviewed' }); continue; }
  const got = checks.map(([re, label]) => [label, re.test(out)]);
  add(ref, what, 'rerun here: each figure step 3 reported is in the output', 'code', got.map(([l, ok]) => `${l}: ${ok ? 'yes' : 'NO'}`).join('; '));
  const ok = got.every(x => x[1]);
  stand.push({ ref, what, standing: ok ? 'sound with a limit' : 'unsound', why: ok ? `rerun here; all ${got.length} reported figures reproduce` : `${got.filter(x => !x[1]).length} reported figure(s) do not reproduce`, limit: 'computed outside Lean by scripts no person has reviewed; no rule sealed before; a reproduction shows the code gives these numbers, not that it encodes the question correctly (the same code wrote them)' });
}

// ---------- 6. derivations ----------
{
  const ref = `CHANCE_LEDGER.md:79-81 hypercharge row weight (16/65,536) and its premise "each assignment gives a different table"`; const what = 'derivation'; const why = [], lim = []; let standing = 'taken as generated';
  const L = fs.existsSync(LEDGER) ? fs.readFileSync(LEDGER, 'utf8').split('\n') : null;
  if (!L) { add(ref, what, 'file exists', 'code', 'MISSING'); stand.push({ ref, what, standing: 'missing', why: 'ledger not found', limit: '' }); }
  else {
    const at79 = findLine(L, 79, /Each assignment gives a different table/), at81 = findLine(L, 81, /16\/65536 = 2\.4e-4/);
    add(ref, what, 'the premise and the weight are at the cited lines', 'code', `"Each assignment gives a different table": ${at79 > 0 ? 'line ' + at79 : 'NOT FOUND'}; "16/65536 = 2.4e-4": ${at81 > 0 ? 'line ' + at81 : 'NOT FOUND'}`);
    const prod = [1, 3, 3, 1, 1, 3, 3, 1].reduce((a, n) => a * (n + 1), 1);
    add(ref, what, 'arithmetic (node): tables = prod over the 8 (beat,|n|) classes of (size+1); 16/4096; 16/65536', 'code', `prod = ${prod}; 16/${prod} = ${(16 / prod).toExponential(2)} = 1/${prod / 16}; 16/65536 = ${(16 / 65536).toExponential(2)}`);
    const tabsOK = enumOut.tabs && /distinct tables 4096 multiplicity of each: min 1 max 81/.test(enumOut.tabs);
    const draftNI = rows.some(r => /SO10ForcedDraft/.test(r.ref) && /elaborates here/.test(r.check) && /^exit 0, 0 error/.test(r.result)) && rows.some(r => /SO10ForcedDraft/.test(r.ref) && /tables_not_injective@392/.test(r.result));
    add(ref, what, 'the premise against code: tabs.py rerun (multiplicity) and the draft\'s tables_not_injective (elaborated here)', 'code', `tabs.py: ${tabsOK ? '4,096 distinct tables from 65,536 readings, up to 81 readings per table' : 'not rerun or different'}; tables_not_injective elaborated here: ${draftNI ? 'yes' : 'no'}`);
    add(ref, what, 'inputs: proved, measured, chosen', 'reading', 'proved: reading_forced (1 of 65,536, fifth bit only); be_tables_distinct (16 rules give 16 tables, draft); measured: none; chosen: the family of 16 boolean rules of (beat, parity), by the ledger author ("the choice of 16 rules as the comparable family is mine"); computed outside Lean: 4,096 tables, 256 single-reading tables');
    add(ref, what, 'made with the result in view; review on record', 'reading', 'the ledger was written 2026-12-18 with reading_forced in view; no review of the ledger row is on record');
    if (at79 > 0 && tabsOK && draftNI) { standing = 'unsound'; why.push(`line ${at79}'s premise "Each assignment gives a different table" is contradicted by code: 65,536 assignments give ${prod} tables (tabs.py rerun) and Lean proves two assignments with the same table (SO10ForcedDraft.tables_not_injective, elaborated here, a draft); the weight 16/65,536 divides by readings, not tables; re-based on tables the family of 16 reaches 16 of ${prod} = ${(16 / prod).toExponential(2)}`); }
    else why.push('exists; the contradiction was not confirmed by code in this run');
    lim.push('the choice of family stays the ledger author\'s assumption; whether to re-weigh is for the research lead; tables_not_injective is in an unreviewed draft outside CI');
  }
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}
{
  const ref = 'scratchpad read4/Probe.lean and Probe2.lean (step 2\'s probe)'; const what = 'derivation'; const P = '/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/words.so10.forced/read4';
  const ex = ['Probe.lean', 'probe.out', 'Probe2.lean', 'probe2.out'].map(f => `${f}: ${fs.existsSync(path.join(P, f)) ? 'present' : 'MISSING'}`);
  add(ref, what, 'files exist', 'code', ex.join(', '));
  const po = fs.existsSync(path.join(P, 'probe.out')) ? fs.readFileSync(path.join(P, 'probe.out'), 'utf8') : ''; const ax = parseAx(po + (fs.existsSync(path.join(P, 'probe2.out')) ? fs.readFileSync(path.join(P, 'probe2.out'), 'utf8') : ''));
  add(ref, what, 'axioms printed in its outputs', 'code', `${ax.size} answered; outside the standard three: ${[...ax].filter(([, v]) => v.some(x => !STD.has(x))).map(([k]) => k).join(', ') || 'none'}; error lines in probe.out: ${(po.match(/error/g) || []).length}`);
  stand.push({ ref, what, standing: ex.every(x => /present/.test(x)) ? 'taken as generated' : 'missing', why: 'scratch only, not committed; its four decide checks (forcedBit = parity solved for w2; charge6 ignores w2; !forcedBit never Allowed; 2 charge6 = hyper12 + 3 isospin4) were not re-run here', limit: 'scratch can be cleared; not a record' });
}

// ---------- 7. results already read: plan frozen before the read ----------
const RESULTS = [
  ['conformance.omega.frame_sixteen1', 'conformance/omega/FRAME_SIXTEEN1_STAKE.md'],
  ['conformance.unify.group1', 'conformance/unify/GROUP1_STAKE.md'],
  ['conformance.unify.charges1', 'conformance/unify/CHARGES1_STAKE.md'],
  ['conformance.unify.generations1', 'conformance/unify/GENERATIONS1_STAKE.md'],
  ['conformance.omega.held_charge1', 'conformance/omega/HELD_CHARGE1_STAKE.md'],
  ['conformance.omega.sixteen_forced1', null],
];
for (const [ex, stake] of RESULTS) {
  const ref = `${ex} (result already read)`; const what = 'result'; const why = [], lim = []; let standing = 'sound with a limit';
  const se = sealed.get(ex) || []; const b = bank.get(ex);
  add(ref, what, 'bank row (sealed, rerun)', 'code', b ? `sealed ${b.sealed}; numbers ${b.numbers}; rerun ${b.rerun}; has ${b.has} of 7` : 'no bank row');
  if (!se.length) { add(ref, what, 'plan frozen before the report (sealed.tsv, git ancestry)', 'code', 'no plan on record'); standing = 'taken as generated'; why.push('no plan was frozen: a derivation with an exact run, not a sealed comparison'); lim.push('the blind review says its draft stake could not fail'); }
  for (const s of se) {
    const anc = sh('git', ['merge-base', '--is-ancestor', s.plan_commit, s.report_commit]) !== null && s.plan_commit !== s.report_commit;
    const gap = (Date.parse(s.report_first_on_record) - Date.parse(s.plan_first_on_record)) / 1000;
    add(ref, what, 'plan frozen before the report (git ancestry; time between)', 'code', `${s.plan} ${s.plan_commit.slice(0, 8)} -> report ${s.report_commit.slice(0, 8)}: ${anc ? 'ancestor' : 'NOT an ancestor'}; ${gap} s between plan and report first on record`);
    if (!anc) { standing = 'unsound'; why.push('plan not an ancestor of the report'); }
    if (gap < 300) lim.push(`plan first on record only ${gap} s before the report`);
    const am = (git('log', '--format=%h %cI %s', `${s.plan_commit}..${s.report_commit}`, '--', s.plan) || '').trim().split('\n').filter(Boolean);
    add(ref, what, 'plan changed between freeze and report (git log)', 'code', am.length ? am.map(x => x.slice(0, 110)).join(' | ') : 'no');
    if (am.length) lim.push(`the plan was changed after the freeze and before the report (${am.length} commit(s))`);
  }
  if (stake && fs.existsSync(path.join(TREE, stake))) {
    const r = run('python3', ['-B', 'Audit/prereg_audit.py', stake], TREE); const v = (r.out.match(/^(ADMITTED|REFUSED|OK|PASS)\b.*$/m) || ['(no verdict line)'])[0];
    add(ref, what, 'repository check: python3 -B Audit/prereg_audit.py on the stake (today\'s rules)', 'code', `exit ${r.code}; ${v.trim()}; ${(r.out.match(/^    - (?!keyword).*$/gm) || []).slice(0, 3).map(x => x.trim()).join(' / ')}`);
    if (r.code !== 0) lim.push('today\'s prereg_audit refuses the stake (rules added after it was frozen: witness and misfits lines)');
  }
  if (standing === 'sound with a limit') why.push('plan frozen before the report by git ancestry; numbers and content taken as generated');
  stand.push({ ref, what, standing, why: why.join('; '), limit: lim.join('; ') });
}

// ---------- 8. instruments ----------
{
  const ref = 'engine/crates/holon-unify/examples/sixteen_forced.rs (the SIXTEEN-FORCED-1 instrument)'; const what = 'instrument'; const p = 'engine/crates/holon-unify/examples/sixteen_forced.rs';
  const w = fs.existsSync(path.join(TREE, p)) ? fs.readFileSync(path.join(TREE, p)) : null, h = show(MAIN, p), m = show('origin/main', p);
  add(ref, what, 'same bytes in the worktree, at the harvest commit and on origin/main', 'code', `worktree ${w ? sha(w).slice(0, 12) : 'MISSING'}; ${MAIN.slice(0, 8)}: ${h ? (w && sha(h) === sha(w) ? 'identical' : 'DIFFERS') : 'absent'}; origin/main: ${m ? (w && sha(m) === sha(w) ? 'identical' : 'DIFFERS') : 'absent'}`);
  add(ref, what, 'digest named by its record', 'code', 'the experiment file names the test by path only (tests: [sixteen_forced.rs]); no digest of the binary or source is on record; not built here (no cargo builds)');
  stand.push({ ref, what, standing: w && h && sha(h) === sha(w) ? 'sound with a limit' : 'changed', why: 'source exists where named, unchanged since the harvest', limit: 'no digest on record to compare; not rebuilt or rerun (no cargo builds)' });
}
{
  const ref = 'Lean toolchain on this machine (lean/lean-toolchain, lean/lakefile.toml)'; const what = 'instrument';
  add(ref, what, 'lean --version inside lean/', 'code', leanVer);
  add(ref, what, 'pinned toolchain', 'code', `lean-toolchain: ${fs.readFileSync(path.join(LEANDIR, 'lean-toolchain'), 'utf8').trim()}`);
  add(ref, what, 'Mathlib used is the pinned revision', 'code', mathlib || 'not checked');
  add(ref, what, '#print axioms of the cited theorems in the checked tree', 'code', axErr || 'not run');
  const ok = /4\.14\.0/.test(leanVer) && /IS the rev/.test(mathlib) && /exit 0/.test(axErr);
  stand.push({ ref, what, standing: ok ? 'sound with a limit' : 'unchecked', why: ok ? 'Lean 4.14.0 runs, Mathlib is the pinned revision, the axiom file elaborates with exit 0' : 'not run or did not pass', limit: 'no lake build here (CLAUDE.md); .olean freshness is by mtime, not by hash; another agent may build in this worktree at the same time; packages are a symlink to the pay worktree\'s shared Mathlib' });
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
