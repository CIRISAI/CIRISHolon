#!/usr/bin/env node
// Soundness checks for the forward study cone.b16a.quantitative (task B16a), step 3.
// Reads only. Writes SOUNDNESS.tsv beside itself (and soundness.json to $OUT if set).
// Run:  node study/forward/cone.b16a.quantitative/soundness_checks.mjs
// Env:  TREE (the worktree), STUDY (CIRISStudy), OUT (folder for soundness.json, optional).
// What it does by code: the format checker; sha256 of every file a record names by digest against the
// worktree and origin/main; comparisons (sealed, match, stake digest, rule commit an ancestor of the
// result commit); disputed lists and waiting list; links that qualify, correct or contradict; the
// experiment's rerun field and traced numbers; Lean theorems at file:line, same blob as origin/main,
// no sorry, no axiom; cited document lines; freeze-before-read by git ancestry; prereg_audit; short
// arithmetic. It does NOT build Lean (not installed here) and does not judge content.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TREE = process.env.TREE || path.resolve(HERE, '../../..');
const STUDY = process.env.STUDY || '/Users/macmini/CIRISStudy';
const STORE = `${STUDY}/fields/nature/holon`;
const DOCS = `${STUDY}/fields/nature/holon-documents`;
const FWD = `${TREE}/study/forward`;
const RUNS = `${STUDY}/harness/runs`;
const sh = (cmd, args, o = {}) => { try { return { ok: true, out: execFileSync(cmd, args, { cwd: TREE, encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'], ...o }) }; } catch (e) { return { ok: false, out: (e.stdout || '') + (e.stderr || ''), code: e.status }; } };
const git = (...a) => sh('git', a);
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const HEAD = git('rev-parse', 'HEAD').out.trim();
const MAIN = git('rev-parse', 'origin/main').out.trim();
const rows = []; const items = [];
function item(ref, what) { const it = { ref, what, checks: [], flags: new Set() }; items.push(it); return it; }
function chk(it, check, by, result, flag) { it.checks.push({ check, by, result: String(result) }); if (flag) it.flags.add(flag); }

// ---------- stores ----------
const homes = [['store', `${STORE}/store/records`], ['documents', `${DOCS}/store/records`]];
for (const d of fs.readdirSync(FWD)) if (fs.existsSync(`${FWD}/${d}/records`)) homes.push([`forward/${d}`, `${FWD}/${d}/records`]);
const recs = new Map(); const byStmt = new Map(); const links = [];
for (const [home, dir] of homes) for (const f of fs.readdirSync(dir)) {
  if (!f.endsWith('.json')) continue; let r; try { r = JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8')); } catch { continue; }
  r._home = home; r._dir = dir; if (!recs.has(r.id)) recs.set(r.id, r);
  if (r.type === 'comparison' || r.type === 'use') { const s = r.statement?.record; if (s) { if (!byStmt.has(s)) byStmt.set(s, []); byStmt.get(s).push(r); } }
  if (r.type === 'link') links.push(r);
}
const files = new Map();
for (const base of [STORE, DOCS]) for (const l of fs.readFileSync(`${base}/store/files.jsonl`, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); j._base = base; files.set(j.digest.replace('sha-256:', ''), j); }
const waiting = new Map();
for (const base of [STORE, DOCS]) for (const l of fs.readFileSync(`${base}/store/waiting.jsonl`, 'utf8').split('\n')) { if (!l) continue; const j = JSON.parse(l); waiting.set(j.record, j.why); }
const checker = new Map(); const checkerTotals = [];
for (const dir of new Set(homes.map(h => h[1]))) { const r = sh('python3', ['-B', `${STUDY}/format/study.py`, 'check', dir], { cwd: '/tmp' }); for (const l of r.out.split('\n')) { const m = l.match(/^(holds|pending|fails?)\s+(\S+?)(?::\s*(.*))?$/); if (m) { if (!checker.has(m[2])) checker.set(m[2], m[1] + (m[3] ? ` (${m[3]})` : '')); } else if (/records:/.test(l)) checkerTotals.push(`${path.relative(STUDY, dir).startsWith('..') ? path.relative(TREE, dir) : path.relative(STUDY, dir)}: ${l.trim()}`); } }
const disputedFiles = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) { if (d !== RUNS || e.name.startsWith('holon_')) walk(p); } else if (/^(disputed|owed|replaced|doubt)\.tsv$/.test(e.name)) disputedFiles.push(p); } })(RUNS);
const dispText = disputedFiles.map(p => [path.relative(RUNS, p), fs.readFileSync(p, 'utf8').split('\n')]);
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const blobSha = (rev, p) => { try { return sha(execFileSync('git', ['cat-file', 'blob', `${rev}:${p}`], { cwd: TREE, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] })); } catch { return null; } };
const treeSha = p => { try { return sha(fs.readFileSync(`${TREE}/${p}`)); } catch { return null; } };
function digestState(hex) {
  const f = files.get(hex); if (!f) return { s: 'not in files.jsonl', flag: 'unindexed' };
  if (f.kind === 'experiment' || f.path) { let got = null; try { got = sha(fs.readFileSync(`${f._base}/store/${f.path}`)); } catch { } return got === hex ? { s: `store ${f.path}: matches` } : { s: `store ${f.path}: ${got ? 'CHANGED' : 'MISSING'}`, flag: got ? 'changed' : 'missing' }; }
  const t = treeSha(f.at), m = blobSha('origin/main', f.at);
  if (t === hex && m === hex) return { s: `${f.at}: matches worktree and origin/main` };
  if (t === hex) return { s: `${f.at}: matches worktree; origin/main ${m ? 'differs' : 'lacks it'}` };
  if (m === hex) return { s: `${f.at}: matches origin/main; worktree ${t ? 'DIFFERS' : 'lacks it'}`, flag: 'changed-in-tree' };
  const at = blobSha(f.commit, f.at);
  return { s: `${f.at}: ${t || m ? 'CHANGED' : 'MISSING'} in worktree and origin/main (digest ${hex.slice(0, 10)}; at its commit ${f.commit?.slice(0, 8)} ${at === hex ? 'it matches' : 'not matched either'})`, flag: t || m ? 'changed' : 'missing' };
}
const anc = (a, b) => git('merge-base', '--is-ancestor', a, b).ok;
const expCache = new Map();
function experimentOf(id) { const parts = id.split('.'); for (let n = parts.length - 1; n > 0; n--) { const e = parts.slice(0, n).join('.'); for (const base of [STORE, DOCS]) { const p = `${base}/store/experiments/${e}.json`; if (fs.existsSync(p)) { if (!expCache.has(p)) expCache.set(p, JSON.parse(fs.readFileSync(p, 'utf8'))); return expCache.get(p); } } } return null; }
const traced = new Map();
for (const base of [STORE, DOCS]) { const ls = fs.readFileSync(`${base}/traced.tsv`, 'utf8').split('\n'); const h = ls[0].split('\t'); for (const l of ls.slice(1)) { if (!l) continue; const c = l.split('\t'); const o = Object.fromEntries(h.map((k, i) => [k, c[i]])); if (!traced.has(o.experiment)) traced.set(o.experiment, []); traced.get(o.experiment).push(o); } }

function studyRecord(id, limit) {
  const it = item(id, 'study record'); it.limit = limit;
  const r = recs.get(id);
  if (!r) { chk(it, 'record exists in a store', 'code', 'NOT FOUND in the store, the documents store or study/forward', 'missing'); return it; }
  chk(it, 'record exists', 'code', `${r._home}; type ${r.type}; kind ${r.kind}; strength ${r.strength}; held ${r.held}`);
  chk(it, 'format checker (study.py check)', 'code', checker.get(id) || 'no line for it', /^fail/.test(checker.get(id) || '') ? 'fails' : null);
  // digests and places
  for (const g of r.grounds || []) {
    const ref = g.ref || {};
    if (ref.file) { const d = digestState(ref.file.value); chk(it, `evidence digest (${g.role})`, 'code', d.s, d.flag); }
    if (ref.place) { const p = ref.place; const inTree = fs.existsSync(`${TREE}/${p.path}`); const atCommit = git('cat-file', '-e', `${p.commit}:${p.path}`).ok; const same = inTree && blobSha(p.commit, p.path) === treeSha(p.path); const onMain = blobSha('origin/main', p.path); chk(it, `place (${g.role}) ${p.path} ${p.at || ''}`, 'code', `at commit ${p.commit.slice(0, 8)}: ${atCommit ? 'exists' : 'MISSING'}; worktree: ${inTree ? (same ? 'same bytes' : 'differs from that commit') : 'MISSING'}; origin/main: ${onMain ? (onMain === blobSha(p.commit, p.path) ? 'same bytes' : 'differs') : 'absent'}`, !atCommit ? 'missing' : (!same ? 'place-changed' : null)); }
  }
  // experiment
  const e = experimentOf(id);
  if (e) {
    const rs = treeSha(e.report); chk(it, `experiment ${e.id}: report digest`, 'code', `${e.report}: ${rs === e.report_sha256 ? 'matches worktree' : (rs ? 'CHANGED in worktree' : 'MISSING in worktree')}${blobSha('origin/main', e.report) === e.report_sha256 ? ', matches origin/main' : ', origin/main differs or lacks it'}`, rs === e.report_sha256 ? null : (blobSha('origin/main', e.report) === e.report_sha256 ? 'changed-in-tree' : 'report-changed'));
    for (const x of Array.isArray(e.expected) ? e.expected : []) { const ts = treeSha(x.plan); chk(it, `experiment ${e.id}: plan digest`, 'code', `${x.plan}: ${ts === x.sha256 ? 'matches worktree' : (ts ? 'CHANGED in worktree' : 'MISSING')}; store says before_the_report=${x.before_the_report}`, ts === x.sha256 ? null : 'plan-changed'); }
    if (!Array.isArray(e.expected)) chk(it, `experiment ${e.id}: plan`, 'code', `none listed: ${JSON.stringify(e.expected).slice(0, 120)}`); chk(it, `experiment ${e.id}: run again?`, 'code', e.rerun?.missing ? `no (${e.rerun.missing})` : JSON.stringify(e.rerun).slice(0, 200));
    const t = traced.get(e.id) || []; const by = {}; for (const o of t) by[o.how] = (by[o.how] || 0) + 1;
    const nums = (r.says.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi) || []).filter(n => /[.e]/i.test(n) || n.length > 3);
    const norm = s => { const v = Number(s); return Number.isFinite(v) ? v : NaN; };
    const hit = nums.filter(n => t.some(o => o.how !== 'not found' && norm(o.number) === norm(n) || norm(o.as) === norm(n) || (o.as || '').includes(n)));
    chk(it, 'numbers traced to a kept file (traced.tsv)', 'code', `experiment rows: ${t.length} (${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ') || 'none'}); of ${nums.length} numbers in this statement's words, ${hit.length} are in traced.tsv${hit.length ? ': ' + hit.join(', ') : ''}`, nums.length && !hit.length ? 'untraced' : null);
  } else if (r._home === 'store' || r._home === 'documents') chk(it, 'experiment file', 'code', 'none found for this id');
  // comparisons
  const cs = (byStmt.get(id) || []).filter(x => x.type === 'comparison');
  if (!cs.length) { const pre = e ? e.id + '.' : null; const sib = pre ? [...recs.values()].filter(x => x.type === 'comparison' && (x.statement?.record || '').startsWith(pre)) : []; chk(it, 'comparison', 'code', `none on this statement${sib.length ? `; the experiment has ${sib.length} on other statements: ${sib.slice(0, 8).map(x => `${x.statement.record.slice(pre.length)} "${x.clause.slice(0, 50)}" sealed ${x.sealed}, ${x.match ?? x.state}`).join(' | ')}${sib.length > 8 ? ' | ...' : ''}` : (e ? '; none on any statement of its experiment' : '')}`); }
  for (const c of cs) {
    const d = c.stake?.file ? digestState(c.stake.file.value) : { s: 'no stake digest' };
    const sb = (c.sealed_by || []).map(x => x.place?.commit).filter(Boolean); let a = '';
    if (sb.length >= 2) a = `; rule commit ${sb[0].slice(0, 8)} ${anc(sb[0], sb[1]) ? 'IS' : 'is NOT'} an ancestor of result commit ${sb[1].slice(0, 8)}`;
    chk(it, `comparison: ${c.clause}`, 'code', `sealed ${c.sealed}; state ${c.state}; match ${c.match ?? '-'}; runs ${c.runs ? `${c.runs.finished}/${c.runs.planned}` : '-'}; stake ${d.s}${a}; checker: ${checker.get(c.id) || '-'}`, d.flag ? 'stake-' + d.flag : (c.match === 'missed' ? 'missed' : null));
  }
  // uses and waiting
  const us = (byStmt.get(id) || []).filter(x => x.type === 'use');
  const w = [id, ...us.map(u => u.id), ...cs.map(c => c.id)].filter(x => waiting.has(x));
  chk(it, 'uses (task ties) and waiting list', 'code', `${us.length} uses: ${us.map(u => `${(u.task.match(/GANTT\.md (\S+?):/) || [, u.task.slice(0, 24)])[1]} as ${u.role}`).join(', ') || 'none'}; waiting.jsonl: ${w.length ? w.map(x => `${x} [${waiting.get(x)}]`).join('; ') : 'none'}`);
  // disputed
  const re = new RegExp(`(^|[^\\w.])${esc(id)}($|[^\\w.])`); const hits = [];
  for (const [f, ls] of dispText) { const m = ls.filter(l => re.test(l)); if (m.length) hits.push(`${f} (${m.length}${/disputed/.test(f) ? ': ' + m.map(l => l.split('\t')[1]).join(' ; ') : ''})`); }
  chk(it, 'disputed / doubt / owed / replaced lists of the holon_* runs', 'code', hits.length ? hits.join('; ') : `not on any of ${dispText.length} lists`, hits.some(h => /disputed/.test(h)) ? 'disputed' : null);
  // links
  const ls = links.filter(l => l.from?.record === id || l.to?.record === id); const bad = ls.filter(l => /qualif|correct|contradict/.test(l.relation));
  chk(it, 'links', 'code', `${ls.length} links; qualifies/corrects/contradicts: ${bad.length ? bad.map(l => `${l.from.record} ${l.relation} ${l.to.record}`).join('; ') : 'none'}`, bad.some(l => l.to?.record === id) ? 'qualified' : null);
  return it;
}

function leanText(f) { return fs.readFileSync(`${TREE}/${f}`, 'utf8'); }
const stripComments = t => t.replace(/\/-[\s\S]*?-\//g, m => m.replace(/[^\n]/g, ' ')).replace(/--.*$/gm, '');
function proof(file, line, name, opts = {}) {
  const it = item(`${file}:${line} ${name}`, 'proof'); it.limit = opts.limit;
  if (!fs.existsSync(`${TREE}/${file}`)) { chk(it, 'file exists', 'code', 'MISSING', 'missing'); return it; }
  const t = leanText(file).split('\n'); const l = t[line - 1] || '';
  const ok = new RegExp(`\\b(theorem|lemma|def|structure)\\s+${esc(name)}\\b`).test(l);
  let where = ok ? `yes: ${l.trim().slice(0, 90)}` : (() => { const i = t.findIndex(x => new RegExp(`\\b(theorem|lemma|def|structure)\\s+${esc(name)}\\b`).test(x)); return i < 0 ? 'NOT FOUND in the file' : `NOT at that line; found at line ${i + 1}`; })();
  chk(it, 'declared at the cited line', 'code', where, ok ? null : (/NOT FOUND/.test(where) ? 'missing' : 'moved'));
  const hb = git('rev-parse', `HEAD:${file}`).out.trim(), mb = git('rev-parse', `origin/main:${file}`); const wt = git('diff', '--quiet', 'HEAD', '--', file).ok;
  const onMain = mb.ok && mb.out.trim() === hb;
  chk(it, 'file is the one on origin/main (so CI\'s lake build covers it)', 'code', onMain ? `same blob as origin/main ${MAIN.slice(0, 8)}${wt ? '' : '; but the working copy has uncommitted changes'}` : (mb.ok ? 'DIFFERS from origin/main: a draft no checker has run here' : 'NOT on origin/main: a draft no checker has run'), onMain && wt ? null : 'draft');
  const body = stripComments(leanText(file)); const so = (body.match(/\bsorry\b/g) || []).length, ax = (body.match(/^\s*axiom\s/gm) || []).length;
  chk(it, 'no sorry, no axiom declared in the file (comments stripped)', 'code', `sorry: ${so}; axiom declarations: ${ax}`, so || ax ? 'sorry-or-axiom' : null);
  if (opts.printAxioms) chk(it, '#print axioms line present for it', 'code', new RegExp(`#print axioms .*\\.${esc(name)}\\b`).test(leanText(file)) ? 'yes (output not on record here; Lean not installed)' : 'no');
  if (opts.binders) { const i0 = line - 1; let i1 = t.findIndex((x, i) => i > i0 && /:= by|:=\s*$|\bwhere\b/.test(x)); if (i1 < 0) i1 = i0 + 30; const stm = t.slice(i0, i1 + 1).join('\n'); const has = opts.binders.map(b => `${b}:${new RegExp(`\\(${esc(b)}\\s*:|^\\s*${esc(b)}\\s*:`, 'm').test(stm) ? 'yes' : 'NO'}`); const not = (opts.absent || []).map(b => `${b}:${new RegExp(`\\(${esc(b)}\\s*:`).test(stm) ? 'PRESENT' : 'absent'}`); chk(it, `binders in the statement (lines ${line}-${i1 + 1})`, 'code', `${has.join(' ')}${not.length ? '; not binders: ' + not.join(' ') : ''}`, has.some(x => /NO$/.test(x)) || not.some(x => /PRESENT/.test(x)) ? 'binder-mismatch' : null); }
  if (opts.grep) for (const [what, re] of opts.grep) { const i0 = line - 1; const seg = t.slice(i0, i0 + (opts.span || 25)).join('\n'); chk(it, what, 'code', re.test(seg) ? 'found in the statement' : 'NOT found', re.test(seg) ? null : 'text-mismatch'); }
  chk(it, 'content (hypotheses discharge, proof correctness)', 'reading', 'taken as generated, not re-checked; Lean is not installed on this machine');
  return it;
}
function doc(file, cites, what, limit, opts = {}) {
  const abs = file.startsWith('/') ? file : `${TREE}/${file}`; const it = item(`${file}:${cites.map(c => c[0]).join(',')}`, what); it.limit = limit;
  if (!fs.existsSync(abs)) { chk(it, 'file exists', 'code', 'MISSING', 'missing'); return it; }
  const t = fs.readFileSync(abs, 'utf8').split('\n');
  for (const [ln, re, win = 0] of cites) { let found = -1; for (let d = 0; d <= win && found < 0; d++) for (const i of [ln - 1 - d, ln - 1 + d]) if (t[i] !== undefined && re.test(t[i])) { found = i + 1; break; } chk(it, `line ${ln}${win ? ` (within ${win})` : ''} has /${re.source}/`, 'code', found > 0 ? (found === ln ? 'yes' : `yes, at line ${found}`) : 'NOT found', found > 0 ? null : 'text-mismatch'); }
  if (!file.startsWith('/')) { const lc = git('log', '-1', '--format=%h %cI', '--', file).out.trim(); const mb = blobSha('origin/main', file); const same = mb && mb === treeSha(file); chk(it, 'git state', 'code', `last commit ${lc}; origin/main: ${mb ? (same ? 'same bytes' : 'has an older or different version') : 'absent (newer than main)'}; working copy ${git('diff', '--quiet', 'HEAD', '--', file).ok ? 'clean' : 'has uncommitted changes'}`); }
  else chk(it, 'git state', 'code', `outside the worktree; sha256 ${sha(fs.readFileSync(abs)).slice(0, 16)}; not committed there`);
  for (const [w, fn] of opts.extra || []) { const [res, flag] = fn(); chk(it, w, 'code', res, flag); }
  chk(it, 'content', 'reading', opts.reading || 'taken as generated, not re-checked');
  return it;
}
function firstCommit(p) { const o = git('log', '--diff-filter=A', '--format=%H', '--', p).out.trim().split('\n').filter(Boolean); return o[o.length - 1]; }
function result(name, stake, report, freeze, limit, kept = []) {
  const it = item(`${report} (${name})`, 'result'); it.limit = limit;
  const fc = git('rev-parse', freeze).out.trim(), rc = firstCommit(report), sc = firstCommit(stake);
  chk(it, 'stake frozen before the read (git ancestry)', 'code', `stake first committed ${sc?.slice(0, 8)}; named freeze ${fc.slice(0, 8)} ${git('log', '-1', '--format=%cI', fc).out.trim()}; report first committed ${rc?.slice(0, 8)} ${git('log', '-1', '--format=%cI', rc).out.trim()}; freeze ${anc(fc, rc) && fc !== rc ? 'IS' : 'is NOT'} a strict ancestor of the report's first commit; stake changed since freeze: ${git('diff', '--quiet', fc, 'HEAD', '--', stake).ok ? 'no' : 'YES, by ' + git('log', '--format=%h %cI', `${fc}..HEAD`, '--', stake).out.trim().split('\n').map(c => `${c} (${anc(rc, c.split(' ')[0]) ? 'AFTER' : 'not after'} the report\'s first commit)`).join(', ')}`, anc(fc, rc) && fc !== rc ? null : 'not-sealed');
  for (const k of kept) { const ex = fs.existsSync(`${TREE}/${k}`); const tr = ex && git('ls-files', '--error-unmatch', k).ok; chk(it, `kept file ${k}`, 'code', ex ? `${tr ? 'committed' : 'NOT tracked'}; sha256 ${treeSha(k).slice(0, 16)}; origin/main ${blobSha('origin/main', k) === treeSha(k) ? 'same bytes' : 'differs or absent'}` : 'MISSING', ex && tr ? null : 'kept-missing'); }
  const pa = sh('python3', ['-B', 'Audit/prereg_audit.py', stake]); const reasons = pa.out.split('\n').filter(l => /^\s+- /.test(l)).length;
  chk(it, 'python3 -B Audit/prereg_audit.py on the stake', 'code', pa.ok ? 'admissible (exit 0)' : `REFUSED (exit ${pa.code}), ${reasons} reasons`, pa.ok ? null : 'audit-refused');
  chk(it, 'content (gates, numbers)', 'reading', 'taken as generated, not re-checked');
  return it;
}
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// =============== the items ===============
// --- Study records (deduplicated across the three lists of step 2) ---
const R = [
  ['steelman.l58.cone_iff_cross', 'forward record written from the steelman evaluation; the Lean theorem it grounds on is not built here'],
  ['steelman.l59.independent_stiffness', 'forward record; Lean not built here'],
  ['steelman.l105.rca_end_to_end', 'forward record; the evaluation says the cone conjunct is an assumed input restated'],
  ['steelman.l105.final_three', 'its ground names FinalThree by lines, so the evidence tool reports the theorem as lacking; the file and theorems are in the tree'],
  ['steelman.l107.cone1_amend2', 'measured, tentative; amendment written after two looks'],
  ['steelman.l107.cone2_drift', 'measured, tentative'],
  ['steelman.l108.remainder_c1_c12', 'a question, open; red leg; used as background only'],
  ['steelman.l644.three_alike', 'a wager resting on hand6.s2 whose rule G-Z6 was missed'],
  ['steelman.l67.top_speed_is_light', 'background only'],
  ['steelman.l235.top_speed_is_light', 'background only'],
  ['steelman.l83.effective_cone_reads', 'measured, tentative'],
  ['conformance.unify.rca_contact_tier.s3_3', 'the report shows no proof-checker output'],
  ['conformance.unify.rca_contact_tier.s3_4', 'open conclusion; a use of it to A12 waits for a person'],
  ['conformance.unify.rca_causal.s2_6', 'open conclusion, tied to B10 only'],
  ['conformance.unify.rca_causal.s2_5', 'named as supported by rca_contact_tier.s3_4'],
  ['papers.v.s3', 'open conclusion from a paper; no comparison'],
  ['papers.v.s2', 'no comparison; no condition beyond the sentence'],
  ['papers.ii.s2', 'analytic, half-trace only; no comparison'],
  ['conformance.unify.generations1.s4', 'one frame, order (1,2,3)'],
  ['conformance.unify.generations1.s3', 'the stake digest the store holds differs from the tree today (step 2)'],
  ['conformance.omega.beat_cycle1.s1', 'free walk; rule G4 missed for S on its path'],
  ['conformance.omega.beat_cycle1.s1_3', 'missed rule (G4 for S)'],
  ['conformance.unify.hand6.s2', 'rule G-Z6 sealed before and MISSED; a price, not D_s; lambda = 1, N = 288'],
  ['conformance.unify.hand6.s3_2', 'the table gives no pass or fail for G-Z6'],
  ['conformance.unify.hand6.s4_2', 'rule not run'],
  ['conformance.unify.rca_gauge_cone1.s2_3', 'open conclusion; experiment NOT-READ; amendment 2 dated after the report'],
  ['conformance.unify.rca_gauge_cone1.s2_2', 'experiment NOT-READ'],
  ['conformance.unify.rca_gauge_cone1.s2', 'experiment NOT-READ'],
  ['conformance.unify.rca_gauge_cone1.s1_3', 'rule G-GC2 sealed before and MISSED; experiment NOT-READ'],
  ['conformance.unify.rca_gauge_cone1.s0', 'the experiment speed comparison is NOT-READ'],
  ['conformance.unify.rca_kernel_bridges.s0', 'not evidence of equal or unequal speeds'],
  ['conformance.unify.rca_kernel_bridges.s1_5', 'argued analytically, no run'],
  ['conformance.unify.effective_cone1.s5', 'window and coupling changed after the unamended run was NOT-READ; two walkers; L = 6'],
  ['conformance.unify.effective_cone1.s6_2', 'amended run; L = 6 only'],
  ['conformance.unify.effective_cone2.s2', 'instrument differs from the stake\'s; charged pole NOT-READ at L = 9, 12'],
  ['conformance.unify.effective_cone2.s2_3', 'branch FINITE-VOLUME-DRIFT'],
  ['conformance.unify.effective_cone2.s3', 'qualifies effective_cone1.s5'],
  ['conformance.unify.lorentz1p.s4_3', 'a lesson; open conclusion'],
  ['conformance.unify.order_limit1.s4', 'rule unclear (F2, none favoured)'],
  ['harvest.unify.three_families1.as1', 'named as supporting generations1.s4'],
];
for (const [id, lim] of R) studyRecord(id, lim);

// --- Proofs ---
const CE = 'lean/CIRISHolon/ContactEndToEnd.lean', RE = 'lean/CIRISHolon/RelationalEndToEnd.lean', FT = 'lean/CIRISHolon/FinalThree.lean';
proof(CE, 101, 'cone_iff_cross', { printAxioms: true, binders: ['he', 'hb', 'ht', 'axis', 'symm', 'cyc', 'refl'], absent: ['cross'], span: 12, grep: [['conclusion is an iff with EffectiveCone on the left', /EffectiveCone[\s\S]*↔/], ['right side is the cross identity x s * ZE = ZB * t s', /x s \* ZE = ZB \* t s/], ['S is a bare type (no Nonempty, no Fintype)', /\{S : Type\*\}/]], limit: 'exact equalities only; all seven hypotheses carried, none discharged from the walk; cross is the right side of the iff, not a hypothesis' });
proof(CE, 142, 'contact_end_to_end', { printAxioms: true, binders: ['he', 'hb', 'ht', 'axis', 'symm', 'cyc', 'refl', 'cross'], span: 25, limit: 'conditional: every cone hypothesis is supplied' });
proof(CE, 128, 'independent_stiffness', { printAxioms: true, limit: 'says the ratio is not selected; taken as generated' });
proof(CE, 64, 'pole_iff_ports', { limit: 'background; says nothing about D, t, x, ZE, ZB' });
proof(CE, 43, 'replay', { limit: 'background' }); proof(CE, 89, 'forced_solve', { limit: 'background' }); proof(CE, 23, 'shifted_zero', { printAxioms: true, limit: 'background' }); proof(CE, 15, 'port_count', { limit: 'background' });
proof(RE, 538, 'EffectiveCone', { span: 9, grep: [['field positive : 0 < c', /positive\s*:\s*0 < c/], ['field common: entrywise equality with c ^ 2 on the diagonal', /common\s*:[\s\S]*if i = j then c ?\^ ?2 else 0/]], limit: 'a definition; exact entrywise equality with one c; no approximate version exists' });
proof(RE, 588, 'rca_end_to_end', { span: 22, grep: [['takes cone : EffectiveCone D c', /\(cone\s*:\s*EffectiveCone D c\)/]], limit: 'the cone is a premise restated' });
proof(RE, 125, 'frame_boundary_schedule_one_class', { limit: 'ground of the misfit, about mixing, not the cone' }); proof(RE, 144, 'stationary_mixing_requires_distinct_reductions', { limit: 'same' }); proof(RE, 158, 'heavyDoublet_comm_det', { limit: 'same' }); proof(RE, 179, 'rank_one_no_CP', { limit: 'same' });
proof(FT, 88, 'cyclic_symm_entries', { limit: 'exact only' }); proof(FT, 112, 'cyclicQuad', { span: 3, grep: [['a(v0^2+v1^2+v2^2) + 2b(v0v1+v1v2+v2v0)', /a \* \(v 0 ?\^ ?2 \+ v 1 ?\^ ?2 \+ v 2 ?\^ ?2\)[\s\S]*2 \* b \*/]], limit: 'a definition' });
proof(FT, 136, 'isotropic_cone_iff', { limit: 'exact only' }); proof(FT, 144, 'cyclic_reflection_forces_isotropy', { limit: 'exact only: no bound of |b| by a reflection residual' });
proof('lean/CIRISHolon/KeptLeak.lean', 114, 'cone_weight_zero_iff', { limit: 'background; takes the speed as given' });
proof('lean/CIRISHolon/OneSpeed.lean', 299, 'cone_share', { limit: 'background' });
proof('lean/CIRISHolon/ConeCount.lean', 35, 'nodeE_eq', { limit: 'background' }); proof('lean/CIRISHolon/ConeCount.lean', 43, 'origin_cancels', { limit: 'background' });
proof('lean/CIRISHolon/StraightLine.lean', 439, 'beat_turn', { limit: 'free beat only' }); proof('lean/CIRISHolon/StraightLine.lean', 450, 'beat_axes_alike', { limit: 'free beat only' });
for (const [l, n] of [[98, 'one_speed_cell'], [104, 'sign_cell'], [109, 'apart_cell'], [64, 'hand_meets'], [73, 'hand_fails_edge']]) proof('lean/CIRISHolon/DerivedBars.lean', l, n, { limit: 'a DRAFT: the file says UNCHECKED HERE; used only as a pattern (lesson), not stood on' });

// --- Documents newer than the harvest (not Study records) ---
const AUD = 'conformance/unify/END_TO_END_AUDIT_M4.md';
doc(AUD, [[3, /draft GANTT/], [5, /Method: reading/], [239, /B16 instantiates `cone_iff_cross`/], [255, /EC1.*cone\.positive.*owed/], [257, /CC1.*`he\b.*carried/, 1], [258, /CC2.*`hb\b.*carried/, 1], [262, /CC6.*`cyc`.*carried/], [263, /CC7.*`refl`.*carried/], [264, /CC8.*`cross`.*owed/], [282, /B14a: the species list/], [304, /c_eff = 0\.7605/], [290, /inductive Species|charged|transverse/, 12]], 'derivation', 'a page for the lead\'s ruling ("It moves no row"); no review of it on record; the Species type is a proposal in a code block', { extra: [['a Species definition in lean/CIRISHolon', () => { const r = sh('grep', ['-rlE', 'inductive Species', 'lean/CIRISHolon']); return [r.out.trim() ? `found: ${r.out.trim()}` : 'none: the proposal is not in the Lean tree', null]; }], ['commit f64be9d5 is an ancestor of HEAD, not of origin/main', () => [`HEAD: ${anc('f64be9d5', 'HEAD')}; origin/main: ${anc('f64be9d5', 'origin/main')}`, null]]] });
doc('GANTT.md', [[161, /B12a/], [162, /B12b/], [163, /B14a.*never empty/], [164, /B15a/], [165, /B16a \| — \| Prove the quantitative cone theorem/], [166, /R_s\(L\) = \(Z_x\(s\) Z_E − Z_B Z_t\(s\)\) \/ \(Z_B Z_t\(s\)\)/], [168, /B16 \|.*Instantiate `cone_iff_cross`/], [226, /F10c.*`cross` proved/]], 'study record', 'the plan\'s own wording, a draft GANTT, unreviewed as far as the record shows; it lists cross among hypotheses of cone_iff_cross, which the Lean source does not', { extra: [['relational misfit ids cited in GANTT.md', () => { const n = (fs.readFileSync(`${TREE}/GANTT.md`, 'utf8').match(/M-LONE-READ-FOR-A-JOINT|M-READER-LEFT-OUT|M-JOINT-NOT-MEASURED/g) || []).length; return [`${n} mentions`, null]; }]], reading: 'a plan row, not a finding; taken as generated' });
doc('study/forward/GANTT_REEVALUATION.md', [[43, /\*\*B16\*\* Quantitative cone theorem \(B16a\)/]], 'derivation', 'a reader\'s evaluation of 2026-12-18, not a comparison');
doc('study/forward/STEELMAN_GANTT_DELTA.md', [[176, /B16a: the lemma B16 goes through/]], 'derivation', 'a reader\'s evaluation, background');
doc('study/forward/WEAK_LINKS.md', [[3, /readers' proposals, checked by a second model/], [204, /steelman\.l108\.remainder_c1_c12/], [362, /steelman\.l644\.three_alike/], [373, /Relabel/], [386, /steelman\.l107\.cone1_amend2/], [416, /steelman\.l67\.top_speed_is_light/], [1073, /steelman\.l235\.top_speed_is_light/, 20], [1088, /bound-pair|two walkers|not light/i, 20]], 'derivation', 'proposals checked by a second model; "not records and not rulings"; unreviewed by a person');
doc('conformance/gravity/MISFITS.md', [[96, /\*\*M-LONE-READ-FOR-A-JOINT\*\*/], [97, /\*\*M-READER-LEFT-OUT\*\*/], [98, /\*\*M-JOINT-NOT-MEASURED\*\*/], [13, /\*\*M-BAR-FROM-THE-READ\*\*/], [43, /\*\*M-VACUOUS-SUCCESS\*\*/], [53, /\*\*M-FLOOR-UNSTAKED\*\*/], [58, /\*\*M-INEQUALITY-READ-AS-EQUALITY\*\*/], [59, /\*\*M-BOUND-HYPOTHESIS-UNMET\*\*/], [73, /\*\*M-CONTROL-CANNOT-FAIL\*\*/], [90, /\*\*M-WORD-NAMES-THE-WRONG-QUANTITY\*\*/], [94, /\*\*M-SPINE-UNREAD\*\*/], [95, /\*\*M-REGIME\*\*/]], 'study record', 'registry rows, not Study records; the three relational rows are not on origin/main and carry no contact keyword in Audit/prereg_audit.py, so no gate fires for them', { extra: [
  ['registration commit 323e325d', () => [`${git('log', '-1', '--format=%h %cI %s', '323e325d').out.trim()}; ancestor of HEAD: ${anc('323e325d', 'HEAD')}; of origin/main: ${anc('323e325d', 'origin/main')}`, null]],
  ['the three ids on origin/main\'s MISFITS.md', () => { const r = git('show', 'origin/main:conformance/gravity/MISFITS.md').out; const n = ['M-LONE-READ-FOR-A-JOINT', 'M-READER-LEFT-OUT', 'M-JOINT-NOT-MEASURED'].filter(x => r.includes(x)).length; return [`${n} of 3 present on origin/main`, null]; }],
  ['the three ids armed in Audit/prereg_audit.py (grep)', () => { const t = fs.readFileSync(`${TREE}/Audit/prereg_audit.py`, 'utf8'); const n = ['M-LONE-READ-FOR-A-JOINT', 'M-READER-LEFT-OUT', 'M-JOINT-NOT-MEASURED'].filter(x => t.includes(x)).length; const pa = sh('python3', ['-B', 'Audit/prereg_audit.py', 'conformance/unify/RCA_GAUGE_CONE1_STAKE.md']).out; const unarmed = ['M-LONE-READ-FOR-A-JOINT', 'M-READER-LEFT-OUT', 'M-JOINT-NOT-MEASURED'].filter(x => (pa.split('\n').find(l => /^\s+M-/.test(l)) || '').includes(x)).length; return [`${n} of 3 named in the script; the audit's own note lists ${unarmed} of 3 among misfits with NO contact keyword`, null]; }],
  ['study/read/holon_misfits.csv rows for the three', () => { const p = `${TREE}/study/read/holon_misfits.csv`; if (!fs.existsSync(p)) return ['file absent', null]; const ls = fs.readFileSync(p, 'utf8').split('\n').filter(l => /M-LONE-READ-FOR-A-JOINT|M-READER-LEFT-OUT|M-JOINT-NOT-MEASURED/.test(l)); return [`${ls.length} rows: ${ls.map(l => l.slice(0, 80)).join(' || ')}`, null]; }]], reading: 'the wording of each row taken as generated; how each applies to B16a is step 2\'s reading, not re-judged' });
doc('papers/V.md', [[32, /symmetry, cyclicity, reflection, axis normalization/], [36, /Independent positive additions/], [34, /does not select the ratio/, 4]], 'study record', 'the paper text behind papers.v.s3');
doc('/Users/macmini/CIRISHolon-wt/GANTT_PATH_AUDIT.md', [[99, /B16a/, 4], [99, /B14a/, 4]], 'derivation', 'outside the worktree, not committed there; unreviewed; background');
doc(`${STUDY}/harness/lessons.json`, [[1, /condition-dropped/, 400], [1, /argued-told-as-run/, 400], [1, /exception-elsewhere/, 400]], 'study record', 'lessons named by slug; read-only source');
doc(`${STORE}/brief/M4/B16.md`, [[1, /B16/, 5], [1, /cone_iff_cross/, 200]], 'study record', 'the brief for the parent task; there is no B16a.md', { extra: [['brief/M4/B16a.md', () => [fs.existsSync(`${STORE}/brief/M4/B16a.md`) ? 'exists' : 'absent', null]]] });

// --- A derivation on record used as a pattern: DERIVED_BARS ---
doc('conformance/unify/DERIVED_BARS.md', [[37, /`b = 2e-5`, the agreement bar/], [43, /affordability; it is no derivation/], [58, /B = \(16\/3\) nu \/ \(2 \* 21480\) = 6\.36747e-5/], [70, /`nu = 0\.5129` \| measured/], [71, /`21480` \| derived from a measurement/], [530, /## 10\. Lean/]], 'derivation', 'a proposal for the lead; its Lean file is unchecked; speed lane only, says nothing of the cone; used as a pattern, not stood on', { extra: [['recompute B = (16/3) nu / (2 * 21480), nu = 0.5129', () => { const B = (16 / 3) * 0.5129 / (2 * 21480); return [`${B.toExponential(5)} (page: 6.36747e-5; ${near(B, 6.36747e-5, 5e-11) ? 'agrees' : 'DIFFERS'}); B / 2e-5 = ${(B / 2e-5).toFixed(2)} (page: 3.18)`, near(B, 6.36747e-5, 5e-11) ? null : 'arith']; }], ['inputs', () => ['nu = 0.5129 measured (PLACE-MOVE-1, per the page); 21480 derived from a measurement; 16/3 from lightShare = 3/16 (a Lean def); the tolerance itself is the ripples\' ask', null]]], reading: 'whether made with a result in view: the page says b was set from the instrument and B replaces it; a review part is section 12, not opened here' });

// --- Arithmetic step 2 used (its own algebra, and sizes it quoted) ---
{
  const it = item('step 2 arithmetic: sizes and the two algebra steps', 'derivation'); it.limit = 'numeric spot checks, not proofs; the two algebra steps are owed as Lean lemmas in B16a';
  const q = (a, b, v) => a * (v[0] ** 2 + v[1] ** 2 + v[2] ** 2) + 2 * b * (v[0] * v[1] + v[1] * v[2] + v[2] * v[0]);
  let worst = 0, worst2 = 0; let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = 0; i < 1000; i++) { const a = rnd() * 4 - 2, b = rnd() * 4 - 2; worst = Math.max(worst, Math.abs(q(a, b, [1, 1, 0]) - q(a, b, [-1, 1, 0]) - 4 * b)); const x = rnd() + .1, t = rnd() + .1, ZE = rnd() + .1, ZB = rnd() + .1; const Rs = (x * ZE - ZB * t) / (ZB * t); worst2 = Math.max(worst2, Math.abs(x / t - ZB / ZE - (ZB / ZE) * Rs)); }
  chk(it, 'cyclicQuad a b (1,1,0) - cyclicQuad a b (-1,1,0) = 4b (1000 random a, b; inputs: the definition at FinalThree.lean:112, proved file)', 'code', `max deviation ${worst.toExponential(2)}`, worst < 1e-12 ? null : 'arith');
  chk(it, 'x/t - ZB/ZE = (ZB/ZE) R_s with R_s = (x ZE - ZB t)/(ZB t) (1000 random positive inputs; R_s as GANTT.md:166 defines it, chosen)', 'code', `max deviation ${worst2.toExponential(2)}`, worst2 < 1e-12 ? null : 'arith');
  chk(it, 'hand6.s2: 2.19e-2 / 7.12e-4 ("about 30"; both measured)', 'code', (2.19e-2 / 7.12e-4).toFixed(1));
  chk(it, 'effective_cone1.s6_2: 0.7545 against 0.7605 ("0.79% apart"; both measured)', 'code', `${(100 * (0.7605 - 0.7545) / 0.7605).toFixed(2)}% of the larger, ${(100 * (0.7605 - 0.7545) / 0.7545).toFixed(2)}% of the smaller`);
  chk(it, 'effective_cone2.s2: c_eff 0.7546 to 0.8285 ("about 10%"; both measured)', 'code', `${(100 * (0.8285 - 0.7546) / 0.7546).toFixed(1)}%`);
  chk(it, 'hand6.s2: G-Z6 bar b/3 with b = 2e-5 (chosen: DERIVED_BARS says set from the instrument)', 'code', `${(2e-5 / 3).toExponential(2)}; spread 2.19e-2 is ${(2.19e-2 / (2e-5 / 3)).toFixed(0)} times the bar`);
  chk(it, 'made with a result in view? review on record?', 'reading', 'the algebra is step 2\'s own, made on 2026-12-18 with the exact theorem in view; no review of it is on record');
}

// --- Results already read ---
result('RCA-GAUGE-CONE-1', 'conformance/unify/RCA_GAUGE_CONE1_STAKE.md', 'conformance/unify/RCA_GAUGE_CONE1_RESULTS.md', 'f349de5c', 'reads NOT-READ; G-GC1 and G-GC2 red; not the operator of B16; amendment 2 is dated after the report', ['conformance/unify/rca_gauge_cone1/run_2026-12-15.out', 'conformance/unify/rca_gauge_cone1/census_2026-12-15.out']);
doc('conformance/unify/RCA_GAUGE_CONE1_RESULTS.md', [[6, /`NOT-READ` under both the frozen stake and Amendment 1/], [22, /G-GC2.*5234, -6542, 14567.*5281, -5982, 13848/], [40, /`sigma_y` is singled out/], [4, /kernel_relational_simd\.wasm.*9bbe340a/]], 'result', 'the lines step 2 quoted exist as quoted; NOT-READ', { extra: [['-6542 and -5982 in the kept run file', () => { const p = `${TREE}/conformance/unify/rca_gauge_cone1/run_2026-12-15.out`; if (!fs.existsSync(p)) return ['kept file MISSING', 'kept-missing']; const l = fs.readFileSync(p, 'utf8').split('\n').find(x => /^\{"L":18,/.test(x)); if (!l) return ['no L = 18 row in the kept file', 'untraced']; const zb = JSON.parse(l).ZB; const want = [[5234, 5281], [-6542, -5982], [14567, 13848]]; const ok = zb && want.every((w, a) => w.every((v, q) => Math.round(zb[a][q]) === v)); return [`kept file's L = 18 row, ZB on x, y, z at the two q: ${JSON.stringify(zb.map(r => r.map(v => +v.toFixed(2))))}: ${ok ? 'rounds to the report\'s six numbers; y is negative at both q' : 'does NOT round to the report\'s numbers'}`, ok ? null : 'untraced']; }]] });
result('EFFECTIVE-CONE-1', 'conformance/unify/EFFECTIVE_CONE1_STAKE.md', 'conformance/unify/EFFECTIVE_CONE1_RESULTS.md', '73f7d46c', 'as frozen NOT-READ; the quoted numbers come under amendment 2, written after two looks: sealed after for those numbers');
{ const f = firstCommit('conformance/unify/EFFECTIVE_CONE2_STAKE.md'); result('EFFECTIVE-CONE-2', 'conformance/unify/EFFECTIVE_CONE2_STAKE.md', 'conformance/unify/EFFECTIVE_CONE2_RESULTS.md', f, 'freeze taken as the stake\'s first commit (none named by step 2); instrument differs from the stake\'s; G-EC2-0 above the plan\'s bar'); }

// --- Instrument ---
{
  const it = item('engine/kernel/kernel_relational_simd.wasm (RCA-GAUGE-CONE-1\'s kernel)', 'instrument'); it.limit = 'the report prints the digest abbreviated (9bbe340a...d6cdd); the kernel on disk today matches both ends';
  const p = 'engine/kernel/kernel_relational_simd.wasm'; const d = treeSha(p); const m = blobSha('origin/main', p);
  chk(it, 'sha256 of the kernel in the worktree', 'code', d || 'MISSING', d ? null : 'missing');
  chk(it, 'matches the digest the report names (9bbe340a...d6cdd)', 'code', d && d.startsWith('9bbe340a') && d.endsWith('d6cdd') ? 'yes, both ends' : 'NO', d && d.startsWith('9bbe340a') && d.endsWith('d6cdd') ? null : 'changed');
  chk(it, 'same bytes on origin/main', 'code', m === d ? 'yes' : 'no', null);
  chk(it, 'kernel last committed before the stake freeze f349de5c', 'code', (() => { const c = git('log', '-1', '--format=%H', '--', p).out.trim(); return `${c.slice(0, 8)} ${git('log', '-1', '--format=%cI', c).out.trim()}: ${anc(c, 'f349de5c') ? 'an ancestor of the freeze' : 'NOT an ancestor of the freeze'}`; })());
}
{
  const it = item('Lean toolchain on this machine', 'instrument'); it.limit = 'no proof named here was built in this step; origin/main\'s CI is the only checker, taken as generated';
  const w = sh('sh', ['-c', 'command -v lean lake elan; ls ~/.elan 2>/dev/null | head -1']);
  chk(it, 'lean, lake, elan on PATH or ~/.elan', 'code', w.out.trim() ? `found: ${w.out.trim().replace(/\n/g, ' ')}` : 'none found');
  const tc = fs.existsSync(`${TREE}/lean/lean-toolchain`) ? fs.readFileSync(`${TREE}/lean/lean-toolchain`, 'utf8').trim() : 'no lean-toolchain file';
  chk(it, 'toolchain the tree names', 'code', tc);
  const y = fs.existsSync(`${TREE}/.github/workflows/verify.yml`) ? fs.readFileSync(`${TREE}/.github/workflows/verify.yml`, 'utf8').split('\n') : []; const i = y.findIndex(l => /leanprover\/lean-action/.test(l)); const b = y.findIndex((l, k) => k > i && k < i + 8 && /^\s*build:\s*true/.test(l)); const ax = y.findIndex(l => /run: lake env lean Audit\/AxiomAudit\.lean/.test(l));
  chk(it, 'CI runs lake build (.github/workflows/verify.yml)', 'code', i >= 0 && b >= 0 ? `yes: lean-action at line ${i + 1} with build: true at line ${b + 1}${ax >= 0 ? `; the axiom audit runs at line ${ax + 1}` : ''}; the run's result for fd430a56 is not on record here, taken as generated` : 'no lean build step found');
}
{
  const it = item('evidence tool graph.mjs --task B16a', 'instrument'); it.limit = 'returns nothing for a lettered part; step 2 fell back to grep and to the parent task';
  const r = sh('node', ['/Users/macmini/CIRISHolon-wt/evidence/tools/evidence/graph.mjs', '--task', 'B16a', '--tree', TREE, '--store', STORE, '--forward', FWD, '--no-write']);
  const m = r.out.match(/(\d+) ties? from (\d+) statements?/); chk(it, 'ties the tool gives B16a', 'code', m ? m[0] : `no count line (exit ${r.ok ? 0 : r.code}): ${r.out.trim().split('\n')[0]?.slice(0, 120)}`);
  chk(it, 'forward folder for this study before this step', 'code', fs.existsSync(`${HERE}/records`) ? `records/ holds ${fs.readdirSync(`${HERE}/records`).length} files` : 'no records/ yet: no stake or record written');
}

// =============== standing ===============
const HARD = { missing: 'missing', changed: 'changed', 'report-changed': 'changed', 'plan-changed': 'changed', 'stake-changed': 'changed', 'stake-missing': 'changed', disputed: 'disputed', fails: 'unsound' };
for (const it of items) {
  const f = [...it.flags]; let st = 'sound'; let why = [];
  for (const k of f) if (HARD[k]) { st = HARD[k]; why.push(k); }
  if (st === 'sound') { const soft = f.filter(k => !HARD[k]); if (soft.length || it.limit) { st = 'sound with a limit'; why = soft; } }
  it.standing = st; it.flagsList = f; it.why = `${why.length ? 'code flags: ' + why.join(', ') + '. ' : ''}${it.limit || ''}`.trim() || 'every code check passed';
}
// Standings set by READING where the code flag alone would mislead; each says why. The code flags stay in the row.
const READ = {
  'conformance.unify.rca_contact_tier.s3_4': ['sound with a limit', 'by reading: what is disputed (twice, and again at settle) is its USE to task A12 as a limit, not the statement and not its ties to B14, B15, B16, F9; open conclusion; it waits for a person on that use'],
  'conformance.unify.rca_causal.s2_5': ['sound with a limit', 'by reading: what is disputed is its use to task A11 (premise, mended to limit); here it is only named as supported by rca_contact_tier.s3_4'],
  'conformance.unify.rca_gauge_cone1.s0': ['disputed', 'by reading: the scoring of its comparison (UNIVERSAL-CONE-PASS / CONE-SPLIT branches: met, effect none) was refused twice by the check; step 2 uses it only for "the speed comparison is NOT-READ", which the dispute does not deny, but the comparison may not be leaned on as met'],
  'conformance.unify.generations1.s3': ['changed', 'by code and git: the comparison names the stake at commit 8c3c8c03 (digest matches there); the stake in the tree and on origin/main is one line different since commit 0a9a5999 (2026-11-30 19:16:54, 27 seconds after the result commit 45f5e73b and not an ancestor of it: "the pre-run amendment named as one"). The experiment file holds the later digest, which matches the tree. Step 2 stands on generations1.s4, not on s3; s4 has no comparison of its own'],
};
for (const it of items) if (READ[it.ref]) { it.standing = READ[it.ref][0]; it.why = `${READ[it.ref][1]}. ${it.why}`; }
const tsv = ['n\tref\twhat\tcheck\tby\tresult\tstanding\twhy_or_limit'];
const clean = s => String(s).replace(/[\t\n\r]+/g, ' ');
items.forEach((it, n) => it.checks.forEach((c, i) => tsv.push([n + 1, clean(it.ref), it.what, clean(c.check), c.by, clean(c.result), i === 0 ? it.standing : '', i === 0 ? clean(it.why) : ''].join('\t'))));
const head = `# SOUNDNESS for cone.b16a.quantitative (task B16a), step 3. Made by soundness_checks.mjs; run it again to remake this table.\n# worktree HEAD ${HEAD}; origin/main ${MAIN}; checker totals: ${checkerTotals.join(' | ')}\n# Rule applied (the research lead's): code checks existence, digests, ancestry; CONTENT is taken as generated, not re-checked. "sound" here never says a claim is true.\n# Standing is set by code from the flags; 'sound with a limit' carries the limit step 2 recorded or a soft flag (missed rule, draft, place changed since the cited commit, audit refused).\n`;
fs.writeFileSync(`${HERE}/SOUNDNESS.tsv`, head + tsv.join('\n') + '\n');
if (process.env.OUT) fs.writeFileSync(`${process.env.OUT}/soundness.json`, JSON.stringify(items.map(it => ({ ref: it.ref, what: it.what, standing: it.standing, why: it.why, flags: it.flagsList, checks: it.checks })), null, 1));
const tally = {}; for (const it of items) tally[it.standing] = (tally[it.standing] || 0) + 1;
console.log(`${items.length} items, ${tsv.length - 1} checks:`, JSON.stringify(tally));
for (const it of items) if (it.flagsList.length) console.log(`  ${it.standing.padEnd(18)} ${it.ref}  [${it.flagsList.join(', ')}]`);
