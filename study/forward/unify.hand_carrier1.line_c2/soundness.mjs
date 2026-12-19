#!/usr/bin/env node
// Soundness of what the forward study of HAND-CARRIER-1's line C (GANTT B4a) would stand on.
// Run again:  node study/forward/unify.hand_carrier1.line_c2/soundness.mjs
// It reads only. It writes SOUNDNESS.tsv beside itself. Every row says whether code or reading made the check.
// Rows marked "reading" hold what a reader found; the script only carries their words.
// It needs: node, git, python3, and read access to CIRISStudy and to the derive worktree.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WT = join(HERE, '..', '..', '..');                     // the study-fwd worktree
const STUDY = process.env.CIRISSTUDY || '/Users/macmini/CIRISStudy';
const DERIVE = process.env.DERIVE_WT || '/Users/macmini/CIRISHolon-wt/derive';
const KR1REF = process.env.KR1REF || '/Users/macmini/CIRISHolon-wt/carrier1-run-target/release/examples/kr1ref';
const STORES = [join(STUDY, 'fields/nature/holon'), join(STUDY, 'fields/nature/holon-documents')];
const MAIN = 'origin/main';

const sh = (cmd, args, opt = {}) => {
  try { return execFileSync(cmd, args, { cwd: opt.cwd || WT, encoding: opt.buf ? null : 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'pipe'] }); }
  catch (e) { return opt.buf ? null : (opt.err ? String(e.stdout || '') + String(e.stderr || '') : null); }
};
const git = (args, cwd) => { const o = sh('git', args, { cwd }); return o === null ? null : o.trim(); };
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const shaFile = (p) => existsSync(p) ? sha(readFileSync(p)) : null;
const shaAt = (rev, path, cwd) => { const b = sh('git', ['show', `${rev}:${path}`], { buf: true, cwd }); return b ? sha(b) : null; };
const blob = (rev, path, cwd) => git(['rev-parse', '--verify', '-q', `${rev}:${path}`], cwd);
const textAt = (rev, path, cwd) => sh('git', ['show', `${rev}:${path}`], { cwd });
const short = (s, n = 12) => (s || '').slice(0, n);
const HEAD = git(['rev-parse', 'HEAD']);
const MAINSHA = git(['rev-parse', MAIN]);
const esc = (s) => String(s).replace(/[\t\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- the table
const items = [];
function item(ref, what) {
  const it = { ref, what, checks: [], standing: null, why: '', limit: '' };
  it.code = (check, result) => { it.checks.push({ check, by: 'code', result: esc(result) }); return it; };
  it.read = (check, result) => { it.checks.push({ check, by: 'reading', result: esc(result) }); return it; };
  it.stand = (standing, why, limit = '') => { it.standing = standing; it.why = esc(why); it.limit = esc(limit); return it; };
  items.push(it); return it;
}

// ---------------------------------------------------------------- the Study store, loaded once
const recs = new Map();           // id -> {rec, store}
const links = [];
const fileIndex = new Map();      // digest -> [{at, commit, kind}]
const waiting = new Map();        // record -> why
const checker = new Map();        // id -> 'holds' | 'pending: why' | 'fails: why'
for (const st of STORES) {
  const dir = join(st, 'store/records');
  for (const f of readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    const r = JSON.parse(readFileSync(join(dir, f), 'utf8'));
    recs.set(r.id, { rec: r, store: st });
    if (r.type === 'link') links.push(r);
  }
  for (const l of readFileSync(join(st, 'store/files.jsonl'), 'utf8').split('\n')) {
    if (!l.trim()) continue; const j = JSON.parse(l); const d = j.digest.replace(/^sha-256:/, '');
    if (!fileIndex.has(d)) fileIndex.set(d, []); fileIndex.get(d).push(j);
  }
  for (const l of readFileSync(join(st, 'store/waiting.jsonl'), 'utf8').split('\n')) {
    if (!l.trim()) continue; const j = JSON.parse(l); waiting.set(j.record, (j.why || []).join(','));
  }
  const out = sh('python3', [join(STUDY, 'format/study.py'), 'check', dir], { err: true }) || '';
  for (const l of out.split('\n')) {
    const m = l.match(/^(holds|pending|fails)\s+(\S+?)(?::\s*(.*))?$/);
    if (m) checker.set(m[2], m[3] ? `${m[1]}: ${m[3]}` : m[1]);
  }
}
// the disputed lists
const disputed = [];
const walk = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === 'disputed.tsv') disputed.push(p); } };
for (const d of readdirSync(join(STUDY, 'harness/runs'))) if (d.startsWith('holon_')) walk(join(STUDY, 'harness/runs', d));
const disputedRows = [];
for (const p of disputed) {
  const lines = readFileSync(p, 'utf8').split('\n').filter(Boolean); const head = lines[0].split('\t');
  lines.slice(1).forEach((l, i) => { const c = l.split('\t'); const o = {}; head.forEach((h, k) => o[h] = c[k] || ''); o._file = p.replace(STUDY + '/harness/runs/', ''); o._line = i + 2; disputedRows.push(o); });
}
const inTie = (row, id) => row.tie.split('|').map(s => s.trim()).includes(id);
const bank = new Map();
{ const lines = readFileSync(join(STORES[0], 'bank.tsv'), 'utf8').split('\n').filter(Boolean); const head = lines[0].split('\t');
  for (const l of lines.slice(1)) { const c = l.split('\t'); const o = {}; head.forEach((h, k) => o[h] = c[k] || ''); bank.set(o.experiment, o); } }

function digestNow(d) {
  // a digest the store names: where is the file, and does it still match?
  const hits = fileIndex.get(d);
  if (!hits) return { known: false };
  const res = [];
  for (const h of hits) {
    const here = shaFile(join(WT, h.at)); const main = shaAt(MAIN, h.at);
    res.push({ at: h.at, kind: h.kind, here: here === d ? 'matches' : here ? 'changed' : 'missing', main: main === d ? 'matches' : main ? 'changed' : 'missing' });
  }
  return { known: true, res };
}

function studyRecord(id, { figures = [], bears = '' } = {}) {
  const it = item(id, 'study record');
  const hit = recs.get(id);
  if (!hit) { it.code('the record is in the store', 'no file for this id in holon or holon-documents'); return it.stand('missing', 'no such record in the harvest'); }
  const { rec, store } = hit; const limits = []; let bad = null;
  // 1 the checker
  const ck = checker.get(id) || 'no answer';
  it.code('study.py check on the store folder', ck);
  if (!ck.startsWith('holds')) limits.push(`the checker answers "${ck}", not holds`);
  if (ck.startsWith('fails')) bad = ['unsound', 'the checker says the record fails'];
  // 2 evidence digests and places
  const expId = id.replace(/\.s\d+(_\d+)?$/, '');
  const expPath = join(store, 'store/experiments', expId + '.json');
  const exp = existsSync(expPath) ? JSON.parse(readFileSync(expPath, 'utf8')) : null;
  for (const g of rec.grounds || []) {
    if (g.ref.file) {
      const d = g.ref.file.value;
      if (exp && shaFile(expPath) === d) it.code(`ground ${g.role}: digest ${short(d)}`, `is store/experiments/${expId}.json, recomputed, matches`);
      else { const n = digestNow(d);
        if (!n.known) { it.code(`ground ${g.role}: digest ${short(d)}`, 'not in files.jsonl and not the experiment file'); bad = bad || ['missing', `digest ${short(d)} names no file found`]; }
        else for (const r of n.res) { it.code(`ground ${g.role}: digest ${short(d)} ${r.at}`, `worktree ${r.here}; ${MAIN} ${r.main}`); } }
    } else if (g.ref.place) {
      const p = g.ref.place; const b0 = blob(p.commit, p.path), b1 = blob('HEAD', p.path), b2 = blob(MAIN, p.path);
      const state = !b0 ? 'not at the cited commit' : (!b1 ? 'missing in the worktree' : (b0 === b1 ? 'same blob in the worktree' : 'changed in the worktree')) + '; ' + (b0 === b2 ? `same on ${MAIN}` : `differs on ${MAIN}`);
      let quote = '';
      const m = (g.how || '').match(/says:\s*(.*)$/s); const ln = parseInt((p.at || '').replace(/\D+/g, ''), 10);
      if (m && ln && b1) {
        const txt = (textAt('HEAD', p.path) || '').split('\n'); const win = txt.slice(Math.max(0, ln - 2), ln + 8).join(' ').replace(/[`*]/g, '').replace(/\s+/g, ' ');
        const nb = (x) => x.replace(/[`*]/g, '').replace(/\s+/g, ' '); const q = nb(m[1]).trim(); const key = q.slice(0, 60);
        quote = win.includes(key) ? `; the quoted words are at ${p.at}` : (txt.join(' ').replace(/[`*]/g, '').replace(/\s+/g, ' ').includes(key) ? '; the quoted words are in the file, not at that line' : '; the quoted words were NOT found');
        if (quote.includes('NOT')) limits.push('its quoted source words were not found in the file');
      }
      it.code(`ground ${g.role}: ${p.path} ${p.at} at ${short(p.commit, 8)}`, state + quote);
      if (!b0 || !b1) bad = bad || ['missing', `${p.path} not found`];
      else if (b0 !== b1) bad = bad || ['changed', `${p.path} differs from the harvested commit`];
    } else if (g.ref.record) it.code(`ground ${g.role}: record ${g.ref.record}`, recs.has(g.ref.record) ? 'in the store' : 'NOT in the store');
  }
  if (exp) {
    const rh = shaFile(join(WT, exp.report)), rm = shaAt(MAIN, exp.report);
    it.code(`experiment ${expId}: report ${exp.report} digest ${short(exp.report_sha256)}`, `worktree ${rh === exp.report_sha256 ? 'matches' : rh ? 'changed' : 'missing'}; ${MAIN} ${rm === exp.report_sha256 ? 'matches' : rm ? 'changed' : 'missing'}`);
    if (rh && rh !== exp.report_sha256) bad = bad || ['changed', 'the report differs from the harvested one'];
    const plans = (Array.isArray(exp.expected) ? exp.expected : []).map(e => { const h = shaFile(join(WT, e.plan)); return `${e.plan.split('/').pop()} ${h === e.sha256 ? 'matches' : h ? 'changed' : 'missing'}${e.before_the_report ? '' : ' (not before the report)'}`; });
    if (plans.length) it.code(`experiment ${expId}: plans by digest`, plans.join('; '));
    // 6 run again
    it.code('run again (store/experiments)', exp.rerun && exp.rerun.missing ? exp.rerun.missing : JSON.stringify(exp.rerun).slice(0, 200));
    if (exp.rerun && exp.rerun.missing) limits.push('not run again');
    // 7 numbers traced
    const toks = [...new Set((rec.says.match(/\d+\.\d+(?:e[-+]?\d+)?|\d+e[-+]?\d+/gi) || []))];
    const found = (exp.traced && exp.traced.found) || []; const nf = (exp.traced && exp.traced.not_found) || [];
    const same = (a, b) => { const x = Math.abs(parseFloat(a)), y = Math.abs(parseFloat(b)); if (!isFinite(x) || !isFinite(y)) return false; const p = Math.max(1, a.replace(/e.*$/i, '').replace(/[^0-9]/g, '').replace(/^0+/, '').length); return Number(x.toPrecision(p)) === Number(y.toPrecision(p)); };
    const tr = toks.map(t => { const f = found.find(x => same(t, x.number) || same(t, x.as)); return f ? `${t} in ${f.in.split('/').slice(-2).join('/')} (${f.reach})` : (nf.find(x => same(t, x.number)) ? `${t} NOT FOUND` : `${t} not looked for`); });
    const nfound = tr.filter(s => / in /.test(s)).length;
    it.code('numbers in "says" against the experiment\'s traced list', toks.length ? `${nfound} of ${toks.length} traced to a kept file: ${tr.join('; ')}` : 'no decimal number in "says"');
    if (toks.length && nfound < toks.length) limits.push(`${toks.length - nfound} of ${toks.length} numbers not traced to a kept file`);
    const b = bank.get(expId);
    if (b) { it.code('bank.tsv row of the experiment', `sealed ${b.sealed}; rules ${b.rules}; numbers ${b.numbers}; rerun ${b.rerun}; ${b.sealed_found.slice(0, 140)}`); if (b.sealed === 'no') limits.push('bank.tsv marks the experiment sealed "no"'); }
  } else it.code('experiment file', `none at store/experiments/${expId}.json`);
  // 3 comparisons
  const comps = [...recs.values()].filter(x => x.rec.type === 'comparison' && x.rec.statement && x.rec.statement.record === id);
  if (!comps.length) it.code('comparison in the store', 'none');
  for (const c of comps) {
    const r = c.rec; let sd = '';
    if (r.stake && r.stake.file) { const n = digestNow(r.stake.file.value); sd = n.known ? '; stake file ' + n.res.map(x => `${x.at.split('/').pop()} worktree ${x.here}`).join(', ') : '; stake digest not in files.jsonl'; if (n.known && n.res.every(x => x.here !== 'matches')) bad = bad || ['changed', 'the stake file of its comparison no longer matches']; }
    it.code(`comparison ${r.id.split('.vs.')[1]}`, `sealed ${r.sealed}; state ${r.state}; match ${r.match || '-'}; effect ${r.effect || '-'}; chance ${r.chance && r.chance.missing ? 'none' : JSON.stringify(r.chance)}; checker ${checker.get(r.id) || '?'}${sd}`);
    if (r.match && r.match !== 'met') limits.push(`comparison ${r.id.split('.vs.')[1]}: ${r.match}`);
    if (r.state && r.state !== 'scored') limits.push(`comparison ${r.id.split('.vs.')[1]}: ${r.state}`);
    if (r.sealed !== 'before') limits.push(`comparison sealed ${r.sealed}`);
  }
  // 4 disputed lists and waiting
  const drows = disputedRows.filter(r => inTie(r, id));
  if (!drows.length) it.code('disputed lists (holon_* runs, again and settle)', 'not on any');
  let twice = [];
  for (const r of drows) {
    const again = r.refused_again_by || r.readings_refused || '';
    it.code(`disputed list ${r._file} line ${r._line}`, `tie "${r.tie}"; first ${r.first_made_as}; now ${r.now || r.answer_now || ''}; second look ${r.second_look || r.which || ''}; refused again by: ${again || 'nobody'}`);
    // a link row disputes the tie between two statements (its relation or direction), not this statement
    if (again && r._file.startsWith('holon_links')) limits.push(`a link to ${r.tie.split('|').map(s => s.trim()).find(x => x !== id).replace('conformance.unify.', '')} was refused twice on its relation or direction (mended to ${(r.now.match(/"relation": "(\w+)"/) || [])[1] || '?'}; the mended link is ${links.some(l => [l.from.record, l.to.record].every(x => inTie(r, x))) ? 'in' : 'NOT in'} the store)`);
    else if (again) twice.push(`${r._file.split('/')[0]}: ${r.tie}`);
  }
  const uses = [...recs.values()].filter(x => x.rec.type === 'use' && x.rec.statement && x.rec.statement.record === id);
  const w = [waiting.has(id) ? `statement waits (${waiting.get(id)})` : null, ...uses.map(u => `${u.rec.id.split('.use.')[1].split('.')[0].toUpperCase()} as ${u.rec.role}${waiting.has(u.rec.id) ? ' waits (' + waiting.get(u.rec.id) + ')' : ''}`)].filter(Boolean);
  it.code('uses in the store and store/waiting.jsonl', w.length ? w.join('; ') : 'no use record; not waiting');
  // 5 links
  const ls = links.filter(l => (l.from.record === id || l.to.record === id) && ['qualifies', 'corrects', 'contradicts'].includes(l.relation));
  if (!ls.length) it.code('links that qualify, correct or contradict', 'none');
  const against = [];
  for (const l of ls) { const dir = l.to.record === id ? `${l.from.record} ${l.relation} it` : `it ${l.relation} ${l.to.record}`; it.code('link', dir); if (l.to.record === id) against.push(`${l.relation} by ${l.from.record.replace('conformance.unify.', '')}`); }
  if (against.length) limits.push(against.join(', '));
  // the step-2 summary's figures
  if (figures.length) { const hay = rec.says + ' ' + rec.when; const miss = figures.filter(f => !hay.includes(f)); it.code('the figures step 2 quoted are in the record', miss.length ? `NOT in says/when: ${miss.join(', ')}` : `all ${figures.length} present`); if (miss.length) limits.push(`step 2's figures not in the record: ${miss.join(', ')}`); }
  it.code('kind, strength, held', `${rec.kind}, ${rec.strength || 'none'}, ${rec.held}; harvested ${rec.harvested}`);
  if (rec.strength === 'open') limits.push('an open conclusion, not a finding');
  if (bears) it.read('what it bears on for line C', bears);
  if (bad) return it.stand(bad[0], bad[1], limits.join('; '));
  if (twice.length) return it.stand('disputed', `refused twice and waiting for a person: ${twice.join(' / ')}`, limits.join('; '));
  return it.stand('sound with a limit', 'its files match by digest at the worktree and on origin/main; a harvested record of what the report says, never checked as true', limits.join('; '));
}

// ---------------------------------------------------------------- proofs
const rootImports = (textAt(MAIN, 'lean/CIRISHolon.lean') || '').split('\n');
const leanInstalled = ['lean', 'lake', 'elan'].some(b => sh('/bin/sh', ['-c', `command -v ${b}`]));
let ciMain = 'not looked up';
{ const o = sh('gh', ['run', 'list', '--commit', MAINSHA, '--json', 'conclusion,workflowName']); if (o) { try { ciMain = JSON.parse(o).map(r => `${r.workflowName} ${r.conclusion}`).join(', ') || 'no runs'; } catch { ciMain = 'gh answered, not parsed'; } } else ciMain = 'gh gave no answer'; }
// CI builds Lean only when lean/ or formal/ changed: find the last verify run whose Lean job ran and passed,
// and ask whether lean/ is the same tree there as on origin/main.
let leanCI = { ok: false, txt: 'no verify run with a passed Lean job was found (gh)' };
{ const o = sh('gh', ['run', 'list', '--workflow', 'verify', '--limit', '60', '--json', 'databaseId,headSha,createdAt,headBranch']);
  if (o) { try { for (const r of JSON.parse(o)) {
    const j = sh('gh', ['run', 'view', String(r.databaseId), '--json', 'jobs']); if (!j) continue;
    const lj = JSON.parse(j).jobs.find(x => /Lean/.test(x.name)); if (!lj) continue;
    if (r.headSha === MAINSHA) leanCI.onMain = `${lj.name}: ${lj.conclusion}`;
    if (lj.conclusion === 'success') { const same = git(['rev-parse', `${r.headSha}:lean`]) === git(['rev-parse', `${MAIN}:lean`]); const isAnc = (() => { try { execFileSync('git', ['merge-base', '--is-ancestor', r.headSha, MAIN], { cwd: WT, stdio: 'ignore' }); return true; } catch { return false; } })();
      leanCI.ok = same; leanCI.txt = `the Lean job on ${MAIN} itself: ${leanCI.onMain || 'not seen'}; last verify run with the Lean job passed: ${r.headSha.slice(0, 8)} (${r.headBranch}, ${r.createdAt}, run ${r.databaseId}), an ancestor of ${MAIN}: ${isAnc}; the lean/ tree there is ${same ? 'identical to' : 'DIFFERENT from'} ${MAIN}'s`; break; } } } catch { leanCI.txt = 'gh answered, not parsed'; } } }
const verifyYml = textAt(MAIN, '.github/workflows/verify.yml') || '';
const ciBuildsLean = /lake/.test(verifyYml) && /AxiomAudit/.test(verifyYml);

function proof(file, decls, { rev = MAIN, cwd = WT, via = null, reading = [], limit = '', draft = false } = {}) {
  const path = `lean/CIRISHolon/${file}.lean`;
  const it = item(`${path}:${decls[0][0]} at ${short(git(['rev-parse', rev], cwd), 8)}`, 'proof');
  const txt = textAt(rev, path, cwd);
  if (!txt) { it.code('the file exists at the cited commit', 'no'); return it.stand('missing', 'file not found at that commit'); }
  const L = txt.split('\n'); let allAt = true;
  for (const [ln, name] of decls) {
    const here = (L[ln - 1] || ''); const ok = new RegExp(`\\b${name}\\b`).test(here);
    let where = ok ? `at line ${ln}` : (() => { const k = L.findIndex(x => new RegExp(`^(theorem|lemma|def|noncomputable def|structure|abbrev)\\s+${name}\\b`).test(x)); return k >= 0 ? `NOT at line ${ln}; declared at line ${k + 1}` : 'NOT FOUND in the file'; })();
    if (!ok) allAt = false;
    let stmt = ''; if (ok) { let s = ''; for (let i = ln - 1; i < Math.min(L.length, ln + 7); i++) { s += ' ' + L[i]; if (/:=/.test(L[i])) break; } stmt = s.replace(/:=.*$/, '').replace(/\s+/g, ' ').trim().slice(0, 260); }
    it.code(`${name} exists at the cited line`, `${where}${stmt ? ': ' + stmt : ''}`);
  }
  const onMain = blob(MAIN, path); const hereBlob = blob('HEAD', path);
  it.code(`file on ${MAIN} (${short(MAINSHA, 8)})`, onMain ? `yes${onMain === blob(rev, path, cwd) ? ', the same blob as cited' : ', but a different blob from the cited one'}; worktree ${hereBlob === onMain ? 'identical' : 'differs or absent'}` : 'NO: a file no CI build has seen');
  const imp = rootImports.findIndex(l => l.trim() === `import CIRISHolon.${file}`);
  let impTxt = imp >= 0 ? `root import line ${imp + 1}` : 'not in the root import by name';
  if (imp < 0 && via) { const vt = textAt(MAIN, `lean/CIRISHolon/${via}.lean`) || ''; const vi = rootImports.findIndex(l => l.trim() === `import CIRISHolon.${via}`); impTxt += vt.includes(`import CIRISHolon.${file}`) && vi >= 0 ? `; imported by ${via} (root line ${vi + 1})` : `; NOT reached through ${via}`; }
  it.code('in the build (root import)', onMain ? impTxt : 'not on main, so not in any build');
  const bads = L.map((l, i) => [i + 1, l]).filter(([, l]) => /\bsorry\b|^\s*axiom\b|\badmit\b|native_decide/.test(l) && !/No `sorry`/.test(l));
  it.code('grep sorry / axiom / admit / native_decide', bads.length ? bads.slice(0, 4).map(([i, l]) => `line ${i}: ${l.trim().slice(0, 60)}`).join(' | ') : 'none');
  it.code('checked by a machine', onMain ? `CI on ${short(MAINSHA, 8)}: ${ciMain}; ${leanCI.txt}; verify.yml's Lean job runs lake build and Audit/AxiomAudit.lean: ${ciBuildsLean ? 'yes' : 'not seen'}; Lean installed here: ${leanInstalled ? 'yes' : 'no'}, so not rebuilt here` : `never: not on main; Lean installed here: ${leanInstalled ? 'yes' : 'no'}; the file's own header: ${(L.find(l => /UNCHECKED/.test(l)) || 'no such word').trim().slice(0, 120)}`);
  for (const [c, r] of reading) it.read(c, r);
  if (!onMain || draft) return it.stand('unchecked', 'a draft no checker has run; "lake env lean CIRISHolon/' + file + '.lean" on a machine with Lean would check it', limit);
  if (!allAt) return it.stand('changed', 'a cited declaration is not at the cited line', limit);
  if (bads.length) return it.stand('unsound', 'sorry or axiom in the file', limit);
  const green = leanCI.ok && ciBuildsLean;
  if (!green) return it.stand('unchecked', 'no passed Lean build of this lean/ tree was confirmed; "lake env lean CIRISHolon/' + file + '.lean" or the verify workflow with full=true would check it', limit);
  return it.stand(limit ? 'sound with a limit' : 'sound', 'on origin/main, in the root import, no sorry or axiom; the Lean job was skipped on origin/main\'s own commit and last passed on an ancestor whose lean/ tree is identical; not rebuilt here', limit);
}

// ================================================================ A. the harvested Study records
const U = 'conformance.unify.';
studyRecord(U + 'kept_read1.s1_3', { figures: ['-9.03e-5', '+6.48e-4', 'pi/12', '22 to 171'], bears: 'the only harvested fresh-reader read on the beat: PLUS, a reader each frame, lambda 0.134; other schedule and strength than line C; the stake says it decides nothing' });
studyRecord(U + 'nu_dose1_a4.s1', { figures: ['+1.178176e-5', '9.673e-14', '+1.028e-5'], bears: 'slope G on the frame schedule reads AGAINST at lambda* and 1: opposite side to read 1 at the same strength, other schedule' });
studyRecord(U + 'nu_dose1_a5.s1_3', { figures: ['0.0056998', '0.6242268'], bears: 'the slope-G sign turns over twice with strength on one schedule; edges are linear interpolations' });
studyRecord(U + 'nu_dose1_a5.s3', { figures: ['0.946455', '0.6242268'], bears: 'lambda* lies above the WITH window on the frame schedule' });
studyRecord(U + 'nu_dose1_a5.s2', { figures: ['0.5956230', '0.6398507', '4.63e-6'], bears: 'rung-by-rung signs; its stated maximum is exceeded at 1/3 (a7.s1_2)' });
studyRecord(U + 'nu_dose1.s1', { figures: ['-8.442e-11', '1.094e-13', '1.36e6'], bears: 'WITH at h = 2/512 only; a part in 1.36e6 of the rate; sign other way at h/2, h/4' });
studyRecord(U + 'nu_dose1.s2_2', { figures: ['3.108718227e-2', '3.108718139e-2', '1.000000028'], bears: 'first-order take equal on both members where measured (frame schedule, weak dose)' });
studyRecord(U + 'nu_dose1.s1_2', { figures: ['+1.771e-11', '+8.957e-12'], bears: 'sign changes with h on the block' });
studyRecord(U + 'nu_dose1.s4', { figures: ['64 to 512'], bears: 'the range gate showed the level before the slope was read; underived bars in this family' });
studyRecord(U + 'nu_dose1.s5', { figures: ['1.36e6'], bears: 'open conclusion; what fixes the strength in the take\'s sign is owed' });
studyRecord(U + 'nu_dose1_a7.s2_2', { figures: ['3/16', '1/3', '1/2'], bears: 'an earlier staked read that could not decide what it was asked' });
studyRecord(U + 'nu_dose1_a7.s3', { figures: ['0.0057', '0.6242', '0.946'], bears: 'a proposal to the research lead; its "against at 0.946" is on the frame schedule' });
studyRecord(U + 'hop_read1.s1', { figures: ['+1.124974e-3', '2.8880e-12'], bears: 'the kept reader at lambda = 1, MINUS; the line that line C takes its read from; not the fresh schedule' });
studyRecord(U + 'hop_read1.s1_3', { figures: ['+7.700092e-3', '0.255979', '0.25'], bears: 'the 0.25 floor was within 0.006 of binding already on the kept reader' });
studyRecord(U + 'hop_read1.s2', { figures: ['0.255979', '3f24e6948982e840'], bears: 'gates green; no harvested statement of G-RESET (the fresh-reader-every-hop plant)' });
studyRecord(U + 'hop_read1.s1_2', { figures: ['+4.474747e-5', '+8.311068e-4', '+1.594597e-4'], bears: 'beside lines on the kept reader, deciding nothing' });
studyRecord(U + 'kept_read1.s1', { figures: ['+1.594597e-4', '7.8799e-13'], bears: 'a forecast of this sign from the spine missed once already (forecast PLUS, came MINUS)' });
studyRecord(U + 'kept_read1.s1_4', { bears: 'open conclusion drawn from beside lines that decide nothing; read 1 speaks against it at face' });
studyRecord(U + 'kept_read1.s1_5', { figures: ['1.7e-15'], bears: 'the k1 -> -k1 partner is the CPT image on the kept reader\'s beat; DERIVED_BARS 12.4 at af120c07 builds its TIE forecast on this' });
studyRecord(U + 'nu_pass2.s3', { figures: ['0.258141', '0.215608', '0.219762', '0.662678'], bears: 'at one strength three quantities give two sides: name the quantity before reading a side' });
studyRecord(U + 'nu_pass2.s2_6', { bears: 'open: no line selects the light member' });
studyRecord('conformance.gravity.einstein_adm1.s3_3', { figures: ['M-FIXED-POINT-TRAJECTORY'], bears: 'the harvested case of the lesson that a trajectory gate is vacuous on a fixed point' });
studyRecord(U + 'hand5_note.s4', { figures: ['record_overlap'], bears: 'a note reporting a Lean result; the theorem itself is checked below (ReadWidth.lean:35)' });
studyRecord(U + 'hand5_note.s4_2', { figures: ['G(k)/3'], bears: 'the harvested leak is even in k: no member sign; the theorem is checked below (ReadLeak.lean:38)' });
studyRecord(U + 'hand6.s0_2', { figures: ['0.90', '0.95'], bears: 'one sign change of d between 0.90 and 0.95, one pass a strength' });
studyRecord(U + 'hand6.s0_3', { figures: ['0.946455'], bears: 'the strength at which line C is asked is a linear interpolation; finer location owed' });
studyRecord(U + 'hand5_note.s3', { bears: 'open: the hand\'s size h* is not derived' });
studyRecord('conformance.omega.nu_derive1.s1', { figures: ['3.7e-14', '0.518'], bears: 'background, dated before the moving plane was built' });
studyRecord(U + 'turn_one1.s1_2', { figures: ['0.946455'], bears: 'another staked read at lambda* that returned nothing; not on B4\'s path' });

// ================================================================ B. the proofs on origin/main
proof('ReadWidth', [[35, 'record_overlap'], [47, 'one_bit_iff'], [50, 'weights_half'], [54, 'quarter_turn']], {
  reading: [['hypotheses and conclusion (read at the lines)', 'record_overlap has no hypothesis: the two records of one reader bit overlap by cos 2 theta. It names no walk, no k, no pair member, no fidelity series']],
  limit: 'about one reader bit; silent on line C\'s member sign' });
proof('ReadStack', [[66, 'fresh_two'], [71, 'fresh_three_thirds'], [37, 'turn_step'], [50, 'kept_stack'], [82, 'thirds_in_window'], [89, 'stack_table']], {
  reading: [['hypotheses and conclusion', 'fresh_two has no hypothesis: joint overlap of two readers is the product. stack_table assumes a NuThirdRead.Rows value (measured rows carried as fields): its sign is conditional on them']],
  limit: 'fresh_two gives a per-read factor with no k in it; stack_table is arithmetic on carried measured rows, not a theorem about a walk' });
proof('ReadLeak', [[24, 'hop_keep'], [27, 'half_leak'], [33, 'leak'], [35, 'colour_leak'], [38, 'beat_leak'], [47, 'beat_leak_zero_iff']], { via: 'CompoundKeep',
  reading: [['hypotheses and conclusion', 'no hypotheses; leak = (1 - 1/3) sin^2(w k_a / 2), a spin read along the colour axis at one momentum; even in each k_a by its definition (the Lean statement of evenness is only in the unchecked draft)']],
  limit: 'k-even: the same number on k1 = +pi/4 and -pi/4; and its object (a spin read) is not read 1\'s place read' });
proof('CompoundKeep', [[144, 'Kb'], [123, 'hopFactor'], [141, 'beatKeep'], [147, 'Gamma'], [240, 'Kb_le_first_order'], [273, 'keepOn_perm'], [290, 'Kb_turn']], {
  reading: [['hypotheses and conclusion', 'bounds carry 0 <= lambda <= 1 or 0 < lambda <= 1 as hypotheses; keepOn_perm: the keep is the same for any order of the hops. Nothing here is a slope, a window, a beat count or a member difference']],
  limit: 'order-blind and k-even, so it cannot carry a with/against sign (computed below: one Kb for both members)' });
proof('NuShareStrength', [[37, 'strength_is_twice_marked'], [43, 'whole_bit'], [49, 'share_of_weight'], [53, 'share_of_angle'], [72, 'shares_in_window']], {
  reading: [['hypotheses and conclusion', 'fixes lambda = 1 - cos 2 theta = 2 sin^2 theta; share_of_weight carries its share as a hypothesis; the file itself says no theorem ties the strength on the third pattern to a share']],
  limit: 'relates theta_h and lambda only; nothing about which member is taken' });
proof('NuThirdRead', [[62, 'takes_with'], [51, 'Rows'], [29, 'three_turns'], [37, 'weight_third'], [68, 'sign_with'], [74, 'third_read_table']], {
  reading: [['hypotheses and conclusion', 'Rows carries NU-DOSE-1 amendment 8\'s two measured Delta values and bars as fields; takes_with shows those numbers lie below minus their bars. Arithmetic on measured rows at lambda 0.134 and 1/3, one frame repeated']],
  limit: 'conditional on carried measured rows; not at fifteen hops a beat, not at lambda* (above the window edge 0.6242268); "takes with" is not a theorem about the take' });
proof('NuWeakRead', [[158, 'no_blind_read'], [90, 'half_turn'], [118, 'pair_third'], [140, 'parity_reads_blind'], [343, 'beat_third'], [480, 'weakRead_table']], {
  reading: [['hypotheses and conclusion', 'no_blind_read: no read unchanged by the half-turn gives thirdWith and thirdAgainst different bits; beat_third: the beat\'s turn at (pi/4, sg pi/4, 0) has middle-axis part -sg (2 - sqrt 2)/4. The bare walk at one momentum, no read applied']],
  limit: 'proves a deciding quantity must be odd under the pair map; says nothing of what a fresh reader removes' });
proof('NuOrder', [[79, 'order_blind'], [87, 'with_table'], [99, 'against_table']], {
  reading: [['hypotheses and conclusion', 'the sign s is an input to both tables; neither derives it']], limit: 'the member assignment is an input, owed elsewhere (EndToEnd Owed.weak_light)' });
proof('EndToEnd', [[437, 'diff_hand_numbers'], [412, 'lamStar'], [426, 'diff_hand_window']], {
  reading: [['hypotheses and conclusion', 'lamStar is built from HAND-6\'s two measured values of d at 0.90 and 0.95; diff_hand_numbers places it in (0.94645, 0.94646)']],
  limit: 'arithmetic on carried measured values: lambda* is a linear interpolate, not a derived number' });
proof('NoLogAtOne', [[367, 'closings']], { reading: [['what it gives', 'F0\'s closings in (0, 1]; none at 0.946455 (line A, not line C)']], limit: 'line A only' });

// ================================================================ C. the draft: DerivedBars.lean and DERIVED_BARS.md
const DREV_OLD = 'ac312b7a9c0f61ea4b0e039e4a0043422e747858';
const DHEAD = git(['rev-parse', 'HEAD'], DERIVE);
const dbOld = blob(DREV_OLD, 'lean/CIRISHolon/DerivedBars.lean', DERIVE), dbNew = blob('HEAD', 'lean/CIRISHolon/DerivedBars.lean', DERIVE);
{
  const p = proof('DerivedBars', [[163, 'Kb_sign_free'], [154, 'leak_sign_free'], [135, 'read_factors'], [144, 'crossing_lost']], { rev: DREV_OLD, cwd: DERIVE, draft: true,
    reading: [['hypotheses and conclusion (read, not compiled)', 'scalar lemmas: sign-freeness of leak and Kb under component sign turns; |1 - l| < 1 and 0 < sqrt(1 - l/2) < 1 for 0 < l < 2. None is the channel statement of 12.2; none speaks of Fbar or hop order']],
    limit: 'never compiled; and the branch has moved since the cited commit' });
  p.code('the cited commit against the branch head', `cited ${short(DREV_OLD, 8)}; lean/derived-bars head ${short(DHEAD, 8)}; DerivedBars.lean ${dbOld === dbNew ? 'unchanged' : 'CHANGED since the cited commit'}; ${git(['log', '--format=%h %ad %s', '--date=iso', `${DREV_OLD}..HEAD`, '--', 'lean/CIRISHolon/DerivedBars.lean'], DERIVE)}`);
  const nt = textAt('HEAD', 'lean/CIRISHolon/DerivedBars.lean', DERIVE) || '';
  const decl = nt.split('\n').map((l, i) => [i + 1, l]).filter(([, l]) => /^theorem (Kb_sign_free|leak_sign_free|read_factors|crossing_lost|fix_swap)\b/.test(l)).map(([i, l]) => `${l.split(/\s+/)[1]} line ${i}`);
  p.code('the same declarations at the branch head', decl.join('; '));
  // the evenness itself, by number
  const subs = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1], [2, 1], [0, 1], [1, 2], [0, 1], [2, 1]];
  const lam = 0.946455; const Kb = (k) => 1 - subs.reduce((a, [ax, w]) => a * (1 - lam * (2 / 3) * Math.sin(w * k[ax] / 2) ** 2), 1);
  const kp = [Math.PI / 4, Math.PI / 4, 0], km = [Math.PI / 4, -Math.PI / 4, 0];
  p.code('Kb from CompoundKeep\'s definition at lambda 0.946455 (a check of the definition, not of the Lean proof)', `Kb(pi/4, +pi/4, 0) = ${Kb(kp)}; Kb(pi/4, -pi/4, 0) = ${Kb(km)}; difference ${Kb(kp) - Kb(km)}; Gamma = ${-Math.log(1 - Kb(kp))}`);
}

// read 1's logs, parsed for the arithmetic
const LOGS = join(WT, 'conformance/unify/hand_carrier1_runs/read1/logs_a1');
const STR = ['0.90', '0.9457', '0.946455', '0.95'];
const R = {};
for (const s of STR) {
  const t = readFileSync(join(LOGS, `fread_${s}_1.txt`), 'utf8').split('\n');
  const num = (l, re) => parseFloat(l.match(re)[1]);
  const i3 = t.findIndex(l => /third pair/.test(l)), i1 = t.findIndex(l => /C1H, first pair/.test(l));
  R[s] = { Gp: num(t[i3], /G\(\+\) (\S+)/), Gm: num(t[i3], /G\(-\) (\S+)/), D: num(t[i3], /Delta (\S+)/), bar: num(t[i3], /bar (\S+)/), Fmin: num(t[i3], /F_min (\S+)/), branch: t[i3].trim().split(' ').pop(),
    Lp: num(t[i3 + 1], /L\(T; \+\) (\S+)/), Lm: num(t[i3 + 1], /L\(T; -\) (\S+)/), DL: num(t[i3 + 1], /Delta_L (\S+)/), zL: num(t[i3 + 1], /2 z_L (\S+)/),
    L1p: num(t[i1 + 1], /L\(T; \+\) (\S+)/), L1m: num(t[i1 + 1], /L\(T; -\) (\S+)/) };
}
const r3 = R['0.946455'];
const spread = (f) => { const v = STR.map(s => f(R[s])); return Math.max(...v) - Math.min(...v); };

function derivation(ref, lines, body) {
  const it = item(ref, 'derivation');
  const path = 'conformance/unify/DERIVED_BARS.md';
  const o = blob(DREV_OLD, path, DERIVE), n = blob('HEAD', path, DERIVE);
  it.code('on origin/main', blob(MAIN, path) ? 'yes' : `no: only on branch lean/derived-bars (worktree ${DERIVE})`);
  const [a, b] = lines; const oldT = (textAt(DREV_OLD, path, DERIVE) || '').split('\n').slice(a - 1, b).join('\n'); const newAll = textAt('HEAD', path, DERIVE) || '';
  const d = git(['diff', '--stat', `${DREV_OLD}..HEAD`, '--', path], DERIVE) || '';
  it.code('the cited commit against the branch head', `cited ${short(DREV_OLD, 8)}; head ${short(DHEAD, 8)} (${git(['log', '-1', '--format=%ad', '--date=iso'], DERIVE)}); file ${o === n ? 'unchanged' : 'CHANGED'}: ${d.split('\n').pop().trim()}; the cited lines ${a}-${b} ${newAll.includes(oldT) ? 'stand word for word at the head' : 'do NOT stand word for word at the head'}`);
  body(it, newAll, oldT);
  return it;
}

derivation('conformance/unify/DERIVED_BARS.md:350-412 (section 11, A2 and A4) at ac312b7a', [341, 412], (it, now) => {
  it.code('A4 arithmetic from the committed log: Delta x 149 beats, and its ratio to Delta_L', `${r3.D} x 149 = ${(r3.D * 149).toFixed(6)} (draft: 0.0188); / Delta_L ${r3.DL} = ${(r3.D * 149 / r3.DL).toFixed(1)} (draft: 191)`);
  it.code('A4 figure F(T) against exp(-L(T)) from the log', `exp(-L(T;+)) = ${Math.exp(-r3.Lp).toFixed(6)}, exp(-L(T;-)) = ${Math.exp(-r3.Lm).toFixed(6)}; the draft prints 0.25790 (still at the head: ${/F\(T\) = 0\.25790/.test(now) ? 'yes' : 'no'}): does not match the log to the digits given`);
  it.code('A2 arithmetic: 171 = ceil(512/3), 22 = ceil(171/8)', `ceil(512/3) = ${Math.ceil(512 / 3)}; ceil(171/8) = ${Math.ceil(171 / 8)}`);
  it.code('G(+pi/4) is negative in the log', `G(+) = ${r3.Gp}, G(-) = ${r3.Gm} at 0.946455; G(+) negative at all four strengths: ${STR.every(s => R[s].Gp < 0)}`);
  it.code('inputs: proved, measured, chosen', 'measured: Delta, Delta_L, G, F_min from read 1\'s logs (digests in SHA256SUMS, checked below); chosen: T = 171, window 22..171 (inherited); proved: none ("no Lean statement speaks of a slope")');
  it.code('made with a result in view', /read read 1's committed logs/.test(now) ? 'yes: section 12 says it read read 1\'s committed logs; section 11 argues from the same logs; no run was made' : 'the words were not found');
  it.read('review on record', 'the commit ac312b7a says section 11\'s review fixes were applied; no review text of section 11 is in the tree; the head\'s "Review (of ac312b7a)" part covers section 12 and B7 only');
  it.read('what it says', 'T and the window are unsupported inherited arithmetic; a negative take is not a take; MINUS under either quantity is shown at T = 171 only');
  it.stand('unchecked', 'an argued draft on an unmerged branch, not ruled on by the research lead; its main arithmetic recomputes, one printed figure does not; a review by a second reader on record, or a run that prints F(t), would check it', 'F(T) = 0.25790 does not match the log (0.257841); do not copy its numbers unchecked');
});

derivation('conformance/unify/DERIVED_BARS.md:548-623 (section 12) at ac312b7a', [548, 623], (it, now, old) => {
  it.code('12.3: C1 L(T; +pi/8) spread over the four strengths', `${spread(x => x.L1p).toExponential(2)} (draft: 3e-11); L(T; -pi/8) spread ${spread(x => x.L1m).toExponential(2)}; C1's 2 z_L ${r3.zL}`);
  it.code('12.3: third pair L(T; +pi/4) spread', `${R['0.90'].Lp} to ${R['0.95'].Lp}: ${spread(x => x.Lp).toExponential(3)} (draft: 1.3e-5)`);
  it.code('12.3: L(-) - L(+) at the four strengths', STR.map(s => `${s}: ${R[s].DL.toExponential(3)}`).join('; ') + ' (draft: 9.74e-5 to 1.093e-4)');
  const sw = Math.exp(-r3.Lp) - r3.Fmin, swln = Math.log(Math.exp(-r3.Lp) / r3.Fmin);
  it.code('12.3: "the + member swings by 8.6e-3, 86 times that split"', `F(T) - F_min = ${sw.toExponential(3)}; / Delta_L ${r3.DL.toExponential(3)} = ${(sw / r3.DL).toFixed(1)}; but the swing is in F and the split in ln F: in ln F the swing is ${swln.toExponential(3)}, ${(swln / r3.DL).toFixed(0)} times the split`);
  const lam = 0.946455; const th = 0.5 * Math.acos(1 - lam);
  it.code('12.1: the read\'s factors at lambda*', `(1 - lambda/2)^15 = ${((1 - lam / 2) ** 15).toExponential(6)} (log: 6.673389e-5); (1 - lambda)^30 = ${((1 - lam) ** 30).toExponential(6)} (log: 7.270557e-39); theta_h = ${th.toFixed(6)} (log: 0.758613)`);
  it.code('12.4 item 7 at the head: "1 - lambda = 0.0535, cos theta_h = 0.731"', `1 - lambda = ${(1 - lam).toFixed(4)}; cos theta_h = sqrt(1 - lambda/2) = ${Math.cos(th).toFixed(4)}: the head's 0.731 ${/cos theta_h = 0\.731/.test(now) ? 'is printed and is off in the third figure' : 'is not printed'} (neither is zero, which is all the step uses)`);
  // citations
  const cites = [['conformance/gravity/MISFITS.md', 28, 'M-FIXED-POINT-TRAJECTORY'], ['conformance/unify/KEPT_READ1_STAKE.md', 45, 'k1'], ['conformance/unify/KEPT_READ1_RESULTS.md', 33, 'CPT'], ['conformance/unify/KEPT_READ1_RESULTS.md', 26, '9.03e-5'], ['conformance/unify/HOP_READ1_STAKE.md', 29, '']];
  it.code('its file:line citations exist (worktree at HEAD)', cites.map(([p, l, w]) => { const t = (textAt('HEAD', p) || '').split('\n'); const win = t.slice(l - 1, l + 2).join(' '); return `${p.split('/').pop()}:${l} ${t.length < l ? 'MISSING' : (w && !win.includes(w) ? `there, but "${w}" not at the line` : 'there')}`; }).join('; '));
  it.code('Lean witnesses it names', `on main: ReadWidth.record_overlap, ReadStack.fresh_two, CompoundKeep.Kb, keepOn_perm, NuThirdRead.takes_with (checked above); draft only: DerivedBars.Kb_sign_free, read_factors, crossing_lost${/fix_swap/.test(now) ? ', fix_swap (added at the head)' : ''}; statement 12.2 itself: ${/stated in this markdown only, not in Lean/.test(now) ? 'by its own words "stated in this markdown only, not in Lean"' : 'see text'}`);
  it.code('inputs: proved, measured, chosen', 'proved on main: the per-read overlap factors and Kb\'s definition; draft, uncompiled: the sign-free and single-entry lemmas; prose only: 12.2 (peripheral part lambda-free), the mean-ergodic closed form Fbar = ||E rho_0||^2, the CPT steps of 12.4; measured: read 1\'s logs, KEPT-READ-1\'s CPT distance 1.7e-15 (its comparison is on the disputed list); chosen: none stated');
  it.code('made with a result in view', /I read read 1's committed logs/.test(now) ? 'yes, by its own words: "I read read 1\'s committed logs ... to test the result; no run was made"' : 'words not found');
  const hasRev = /### Review \(of ac312b7a\)/.test(now);
  it.code('review on record', hasRev ? `yes, at the branch head ${short(DHEAD, 8)}: a part "Review (of ac312b7a), its findings recorded" (line ${now.split('\n').findIndex(l => /### Review \(of ac312b7a\)/.test(l)) + 1}); no separate review file in the tree` : 'none found');
  it.read('what the review found (read at af120c07)', 'step 1 held after a fix (the pair map is not k1 -> -k1 alone; it also turns v2). Step 2 held after fixes; its Lean statement was ill-formed and is withdrawn. Step 3\'s "cannot be read" did NOT hold: line C is read, and measures the decaying remainder in a window. Step 4 did NOT hold: Cbar is a new quantity, instrument and bar, so a new stake, forecast TIE under CPT; the weak dose is a seen result');
  it.read('what the head now says that the cited text did not', 'read 1\'s MINUS is "a valid outcome under the frozen rules" and "not a take at lambda*"; under conditions (C1), (C2), (C3) Fbar(-) = Fbar(+) exactly and the members share every decay rate, differing only in amplitudes; (C3), the read places reversed, does not hold on the printed placement (F) in the position basis, so the TIE forecast is owed three checks K1, K2, K3, none computed');
  it.read('who reviewed', 'the review\'s findings are recorded by the draft\'s own author in the same commit; no ruling of the research lead on it is on record; Fbar has been computed by nobody');
  it.stand('changed', 'the text step 2 read (ac312b7a) is superseded on its own branch by af120c07, 2026-12-18 19:26 -0600: two of its four steps did not survive its review (line C "not readable", and Cbar as a route for line C) and its proposed deciding statement now carries a forecast of TIE. Any record must be written from af120c07 and say in "when" that it is an unmerged draft, proved in prose only, with a review recorded by its author and no ruling', 'at the head it is still unchecked: 12.2 and 12.4 are prose, DerivedBars.lean is uncompiled, (C3) is unverified, no run exists; "86 times" mixes F with ln F and cos theta_h = 0.731 is off (0.7258)');
});

// ================================================================ D. the result already read: HAND-CARRIER-1 read 1
const FREEZE = '6845c609', AMEND = '1fff8951', INSTR1 = '262655ca', FIRST = 'e5c77981', INSTR = '36de5adb', RUN = '0727a166';
const anc = (a, b) => execOk('git', ['merge-base', '--is-ancestor', a, b]);
function execOk(c, a) { try { execFileSync(c, a, { cwd: WT, stdio: 'ignore' }); return true; } catch { return false; } }
const when = (c) => git(['log', '-1', '--format=%ad', '--date=iso', c]);
const SUMS = join(WT, 'conformance/unify/hand_carrier1_runs/SHA256SUMS');
const sums = readFileSync(SUMS, 'utf8').split('\n').filter(Boolean).map(l => l.split(/\s+/));
const sumRes = sums.map(([d, f]) => [f, shaFile(join(dirname(SUMS), f)) === d]);
const tracked = new Set((git(['ls-files', 'conformance/unify/hand_carrier1_runs']) || '').split('\n'));
const audit = (f) => { const o = sh('python3', ['-B', 'Audit/prereg_audit.py', f], { err: true }) || ''; return (o.split('\n').filter(l => /ADMITTED|REFUSED|REJECT|error/i.test(l)).join(' | ') || o.split('\n').slice(-3).join(' ')).slice(0, 200); };

{
  const it = item('conformance/unify/HAND_CARRIER1_STAKE.md:92-94,213-241 at 0727a166 (frozen 6845c609)', 'result');
  const p = 'conformance/unify/HAND_CARRIER1_STAKE.md';
  it.code('the freeze commit is an ancestor of the instrument and run commits', `${FREEZE} (${when(FREEZE)}) ancestor of ${INSTR1}: ${anc(FREEZE, INSTR1)}, of ${FIRST}: ${anc(FREEZE, FIRST)}, of ${INSTR}: ${anc(FREEZE, INSTR)}, of ${RUN}: ${anc(FREEZE, RUN)}`);
  it.code('the stake is unchanged since the freeze', blob(FREEZE, p) === blob('HEAD', p) ? `same blob at ${FREEZE} and HEAD; sha256 ${short(shaFile(join(WT, p)), 16)}` : 'CHANGED since the freeze');
  it.code('python3 -B Audit/prereg_audit.py on the stake', audit(p));
  const t = (textAt('HEAD', p) || '').split('\n');
  it.code('line C\'s branches at the cited lines', `lines 213-241 name NOT-READ ${/NOT-READ/.test(t.slice(212, 241).join(' '))}, PLUS ${/PLUS/.test(t.slice(212, 241).join(' '))}, MINUS ${/MINUS/.test(t.slice(212, 241).join(' '))}, TIE ${/TIE/.test(t.slice(212, 241).join(' '))}; the misfits it cites include M-FIXED-POINT-TRAJECTORY: ${/M-FIXED-POINT-TRAJECTORY/.test(t.join(' '))}, M-REGIME: ${/M-REGIME\b/.test(t.join(' '))}, M-SPINE-UNREAD: ${/M-SPINE-UNREAD/.test(t.join(' '))}`);
  it.code('on origin/main / in the harvest', `${blob(MAIN, p) ? 'on main' : 'not on main (branch study/forward-b4a from hand1/carrier1-run)'}; records in the Study store under hand_carrier1: ${[...recs.keys()].filter(k => k.includes('hand_carrier1')).length}`);
  it.read('what the rule expects', 'the stake names four outcomes for line C and favours none on the F carriers\' reader (the freeze commit says "chances removed"); section 0 says the member the walk takes is "what no theorem fixes, and this stake reads". So the comparison is an outcome, not a met or missed forecast');
  it.stand('sound with a limit', 'frozen before every read, unchanged since, admitted by the repository\'s own audit', 'no expected branch and no chance staked; it reads the slope G, which no theorem names on this schedule; not on main, not harvested');
}
{
  const it = item('conformance/unify/HAND_CARRIER1_AMEND1.md:42-43,45-61,114-118,236-249 at 0727a166 (1fff8951)', 'result');
  const p = 'conformance/unify/HAND_CARRIER1_AMEND1.md';
  it.code('amendment 1 against the two runs', `${AMEND} (${when(AMEND)}) ancestor of the first run ${FIRST} (${when(FIRST)}): ${anc(AMEND, FIRST)}; ancestor of the rerun's instrument ${INSTR} (${when(INSTR)}): ${anc(AMEND, INSTR)}; of ${RUN}: ${anc(AMEND, RUN)}`);
  it.code('unchanged since its commit', blob(AMEND, p) === blob('HEAD', p) ? 'same blob at 1fff8951 and HEAD' : 'CHANGED');
  it.code('python3 -B Audit/prereg_audit.py on the amendment', audit(p));
  const t = textAt('HEAD', p) || '';
  it.code('its own words on the fixed point and on what was seen', `names M-FIXED-POINT-TRAJECTORY: ${/M-FIXED-POINT-TRAJECTORY/.test(t)}; names M-RETRODICTION-AS-PREDICTION or SPENT: ${/M-RETRODICTION-AS-PREDICTION|SPENT/.test(t)}; says 0.249302: ${/0\.249302/.test(t)}`);
  it.code('first-run logs: was any line C Delta printed before the amendment', (() => { const d = join(WT, 'conformance/unify/hand_carrier1_runs/read1/logs'); const fs = readdirSync(d); return `files ${fs.length}; an fread log among them: ${fs.some(f => /^fread/.test(f))}; run_gates.out says NOT-READ or RED: ${/RED/.test(readFileSync(join(d, '..', 'run_gates.out'), 'utf8'))}`; })());
  it.read('made with a result in view', 'yes, and it says so: written after the first run\'s G-RANGE-F red at 0.249302 < 0.25; no Delta at a staked strength had been printed (code: no fread log in the first run). It dropped the 0.25 floor at the lead\'s word and kept G though it names the fixed-point fault and both remedies');
  it.stand('sound with a limit', 'committed before the rerun\'s instrument and reads, unchanged since, admitted by the audit', 'sealed after the first run\'s range gate was seen (SPENT by its own words); T = 171 and the window 22..171 are carried, not derived for this schedule');
}
{
  const it = item('conformance/unify/HAND_CARRIER1_RESULTS.md:11-18,38-45,66-91,125-131,173-174 at 0727a166, with hand_carrier1_runs/read1/logs_a1', 'result');
  it.code('stake and amendment frozen before the read', `freeze ${FREEZE} and amendment ${AMEND} are both ancestors of the rerun's instrument ${INSTR} and of the results commit ${RUN}: ${anc(FREEZE, INSTR) && anc(AMEND, INSTR) && anc(FREEZE, RUN) && anc(AMEND, RUN)}; TIMES.txt first start ${readFileSync(join(LOGS, 'TIMES.txt'), 'utf8').match(/start (\S+)/)[1]} against amendment commit ${when(AMEND)}`);
  it.code('SHA256SUMS recomputed', `${sumRes.filter(x => x[1]).length} of ${sumRes.length} files match; not matching: ${sumRes.filter(x => !x[1]).map(x => x[0]).join(', ') || 'none'}; all listed files committed: ${sumRes.every(x => tracked.has('conformance/unify/hand_carrier1_runs/' + x[0]))}; logs_a1 files not in SHA256SUMS: ${readdirSync(LOGS).filter(f => !sums.some(s => s[1] === 'read1/logs_a1/' + f)).join(', ') || 'none'}`);
  const three = [1, 2, 3].map(i => shaFile(join(LOGS, `fread_0.946455_${i}.txt`)));
  it.code('the staked read\'s three logs', `byte-equal: ${three[0] === three[1] && three[1] === three[2]} (${short(three[0], 16)})`);
  it.code('the staked line in the log', `G(+) ${r3.Gp} G(-) ${r3.Gm} Delta ${r3.D} bar ${r3.bar} F_min ${r3.Fmin} ${r3.branch}; G(-) - G(+) recomputed ${(r3.Gm - r3.Gp).toExponential(9)}; Delta > bar: ${r3.D > r3.bar}; Delta_L ${r3.DL} 2 z_L ${r3.zL}; L(-) - L(+) recomputed ${(r3.Lm - r3.Lp).toExponential(6)}`);
  it.code('beside strengths', STR.map(s => `${s}: Delta ${R[s].D.toExponential(4)} ${R[s].branch}, F_min ${R[s].Fmin}`).join('; '));
  const gl = readdirSync(LOGS).filter(f => f !== 'TIMES.txt').map(f => readFileSync(join(LOGS, f), 'utf8')).join('\n');
  it.code('gates and planted faults in the committed logs', `lines with GREEN: ${(gl.match(/GREEN/g) || []).length}; with CONVICTED: ${(gl.match(/CONVICTED/g) || []).length}; with RED: ${(gl.match(/\bRED\b/g) || []).length}; with NOT CONVICTED or ACQUITTED: ${(gl.match(/NOT CONVICTED|ACQUITTED/g) || []).length}; G-RESET-F: ${(gl.match(/G-RESET-F GREEN; plant CONVICTED/) || ['not found'])[0]}; G-RANGE-F at 0.946455: ${(readFileSync(join(LOGS, 'frange_0.946455.txt'), 'utf8').match(/G-RANGE-F GREEN; plant CONVICTED/) || ['not found'])[0]}`);
  const res = textAt('HEAD', 'conformance/unify/HAND_CARRIER1_RESULTS.md') || '';
  const nums = ['1.262097281e-4', '6.6528e-12', '-7.352164758e-5', '5.268808047e-5', '0.249302', '9.824764270e-5', '1.355412769', '1.355511017', '6.673389e-5', '7.270557e-39', '-0.119136'];
  it.code('the report\'s numbers in the kept logs', nums.map(n => `${n}: report ${res.includes(n) || res.includes(n.replace(/^-/, '')) ? 'yes' : 'NO'}, logs ${gl.includes(n.replace('e+0', '')) ? 'yes' : 'NO'}`).join('; '));
  it.code('do the kept logs hold the series F(t)', `fseries.txt holds ${(readFileSync(join(LOGS, 'fseries.txt'), 'utf8').match(/(\d+) beats/) || [])[1] || '?'} beats of F (a gate); no log holds F at beats 1..171: fread logs print only G, Delta, F_min and L(T)`);
  it.code('TIMES.txt', `${readFileSync(join(LOGS, 'TIMES.txt'), 'utf8').split('\n').filter(Boolean).length} jobs, all rc 0: ${readFileSync(join(LOGS, 'TIMES.txt'), 'utf8').split('\n').filter(Boolean).every(l => / rc 0:/.test(l))}`);
  it.code('the report\'s conclusion words', `says "F0 holds": ${/F0 holds|\bholds at\b/.test(res)}; says ONE or MANY: ${/ONE or MANY|ONE and MANY/.test(res)}`);
  it.read('what "MINUS" says', 'Delta > 2 z_G over beats 22 to 171 at T = 171, L = 16, n = 64, placement (F), a fresh reader at every hop. It is an outcome of a rule with no expected branch. G(+pi/4) is negative: that member\'s fidelity rises over the window, so the window is not on a decay rate. The stake\'s section 0 and the draft at af120c07 both say no theorem makes this slope the take');
  it.stand('sound with a limit', 'as a measured outcome: sealed before the rerun, every kept file matches its digest, three runs byte-equal, gates green and plants convicted in committed logs, the report\'s numbers are in the logs', 'sound as "MINUS came under the frozen rule at T = 171, window 22..171", not as "the member with the read is taken more" nor as "F0 holds"; the logs keep no F(t) series, so no mean over beats can be taken from them; not harvested; the referee binary is not in the repository (see the instrument row)');
}
{
  const it = item('conformance/unify/HAND_CARRIER1_AMEND1.md:140-144,204-212 and HAND_CARRIER1_RESULTS.md:128-138 (what was seen before the rerun)', 'evidence file');
  const res = textAt('HEAD', 'conformance/unify/HAND_CARRIER1_RESULTS.md') || ''; const all = [...tracked].join('\n');
  it.code('the development checks\' numbers in the report', ['0.257479', '-1.83e-16', '-2.89e-14'].map(n => `${n}: ${res.includes(n)}`).join('; '));
  it.code('a kept log of the development checks', `a file for lambda 0.5 or 0 under hand_carrier1_runs: ${/frange_0\.5|fread_0_|fread_0\.txt|_0\.5/.test(all)}`);
  const d = join(WT, 'conformance/unify/hand_carrier1_runs/read1/logs'); const fr = readFileSync(join(d, 'frange_0.946455.txt'), 'utf8');
  it.code('the first run\'s range gate log', `logs/frange_0.946455.txt in SHA256SUMS and matching: ${sumRes.some(x => x[0] === 'read1/logs/frange_0.946455.txt' && x[1])}; says 0.249302: ${/0\.249302|2\.493022e-1/.test(fr)}; RED: ${/RED/.test(fr)}`);
  it.stand('sound with a limit', 'the first run\'s red gate is in a committed log that matches its digest', 'the two development checks (lambda 0.5 and 0) are reported in prose only: no kept file holds them, so they are unchecked; all of it is SPENT for a new stake on this schedule');
}

// ================================================================ E. the instrument of read 1
{
  const it = item('HAND-CARRIER-1 read 1 instrument: hc1.mjs at 36de5adb, fork.wasm, kr1ref', 'instrument');
  const res = textAt('HEAD', 'conformance/unify/HAND_CARRIER1_RESULTS.md') || '';
  const hp = 'conformance/unify/hand_carrier1_runs/read1/hc1.mjs'; const h = shaFile(join(WT, hp));
  const named = (res.match(/host `hc1\.mjs`\s+`([0-9a-f]{64})`/g) || []).map(s => s.match(/([0-9a-f]{64})/)[1]);
  it.code('host hc1.mjs', `sha256 ${h}; the report names ${named.map(x => short(x, 12)).join(' and ')}; the rerun's (0a1de8db...) matches: ${h === '0a1de8dbd292d7bfaf8a410e142606512a4fa9b38312e7010e3531ec35a14b3d' && res.includes(h)}; HOST_SHA256 file: ${readFileSync(join(WT, dirname(hp), 'HOST_SHA256'), 'utf8').trim().split(/\s+/)[0] === h}; same blob at ${INSTR} and HEAD: ${blob(INSTR, hp) === blob('HEAD', hp)}; first run's host at ${INSTR1}: ${short(shaAt(INSTR1, hp), 12)} (report: 77130890a2b0)`);
  const fk = shaFile(join(WT, 'conformance/unify/kept_read1/kernel/fork.wasm')), pl = shaFile(join(WT, 'conformance/unify/kept_read1/kernel/plant_read.wasm'));
  const hf = readFileSync(join(LOGS, 'hfork.txt'), 'utf8');
  it.code('kernel fork.wasm and its plant', `kept_read1/kernel/fork.wasm ${short(fk, 16)}: named in the report ${res.includes(fk)}, in hfork.txt ${hf.includes(fk)}, same blob on ${MAIN}: ${blob(MAIN, 'conformance/unify/kept_read1/kernel/fork.wasm') === blob('HEAD', 'conformance/unify/kept_read1/kernel/fork.wasm')}; plant_read.wasm ${short(pl, 16)} in hfork.txt ${hf.includes(pl)}; G-FORK: ${(hf.match(/G-FORK GREEN; plant CONVICTED/) || ['not found'])[0]}`);
  const kr = shaFile(KR1REF); const outs = ['run_gates_a1.out', 'run_reads_a1.out', 'run_third_a1.out'].map(f => `${f}: ${short((readFileSync(join(WT, dirname(hp), f), 'utf8').match(/([0-9a-f]{64})\s+\S*kr1ref/) || [])[1] || 'none', 12)}`);
  it.code('referee binary kr1ref', `the report names 5366db066bb9 (gates, reads) and cda3d293cee8 (third run, fresh build); run outputs: ${outs.join(', ')}; a binary at ${KR1REF}: ${kr ? short(kr, 12) + (res.includes(kr) ? ', the one the report names' : ', NOT the one named') : 'not found'}; in the repository: ${[...tracked].some(f => /kr1ref$/.test(f)) ? 'yes' : 'no (a build product, outside the tree)'}; the third run's binary: ${existsSync(KR1REF.replace('carrier1-run-target', 'carrier1-run-target-third')) ? 'present' : 'gone'}`);
  it.code('referee source', `kr1ref brought at 5cfc2160 is an ancestor of ${INSTR}: ${anc('5cfc2160', INSTR)}; no cargo build was made here`);
  it.read('two digests for one source', 'the two builds of kr1ref differ in bytes (5366db06 and cda3d293) and gave byte-equal logs; the binary is not reproducible bit for bit here and was not rebuilt');
  it.stand('sound with a limit', 'the host and the kernel fork are the ones the record names, by digest, in committed files; the referee binary found beside the worktree has the digest the record names', 'the referee binary is outside the repository and its build was not repeated here (no cargo builds); the third run\'s binary is gone, so its digest rests on the run output alone');
}

// ================================================================ F. evidence files (the record's own documents and lessons)
function evidence(ref, path, checks, { reading = [], standing = 'sound', why = '', limit = '', root = WT } = {}) {
  const it = item(ref, 'evidence file');
  if (root === WT) {
    const h = shaFile(join(WT, path)); const hits = [...fileIndex.entries()].filter(([, v]) => v.some(x => x.at === path));
    const inStore = hits.find(([d]) => d === h);
    it.code('the file, by digest', `${path} sha256 ${short(h, 16)}; same blob on ${MAIN}: ${blob(MAIN, path) ? blob(MAIN, path) === blob('HEAD', path) : 'not on main'}; in the store's files.jsonl: ${hits.length ? (inStore ? `yes, matching (${inStore[1][0].kind})` : `listed under ${hits.length} other digest(s), none matching the worktree`) : 'not listed'}`);
    const t = (textAt('HEAD', path) || '').split('\n');
    for (const [ln, word] of checks) { const win = t.slice(ln - 1, ln + 3).join(' '); it.code(`line ${ln} holds "${word}"`, win.includes(word) ? 'yes' : (t.join(' ').includes(word) ? 'in the file, not at that line' : 'NOT FOUND')); }
  } else {
    const p = join(root, path); const t = existsSync(p) ? readFileSync(p, 'utf8') : '';
    it.code('the file, by digest', `${p} sha256 ${short(shaFile(p), 16)} (CIRISStudy, read only; no digest of it is on record to compare)`);
    for (const [ln, word] of checks) { const win = ln ? t.split('\n').slice(ln - 1, ln + 4).join(' ') : t; it.code(`${ln ? 'line ' + ln + ' holds' : 'holds'} "${word}"`, win.includes(word) ? 'yes' : (t.includes(word) ? 'in the file, not at that line' : 'NOT FOUND')); }
  }
  for (const [c, r] of reading) it.read(c, r);
  const miss = it.checks.some(c => /NOT FOUND|not at that line/.test(c.result));
  return it.stand(miss ? 'changed' : standing, miss ? 'a cited word is not where it was cited' : why, limit);
}
const UN = 'conformance/unify/';
evidence('conformance/unify/NU_DOSE1_STAKE.md:33-36,50-51,55-58,63-74,78-80', UN + 'NU_DOSE1_STAKE.md', [[63, 'slope'], [51, '512']], { standing: 'sound with a limit', why: 'a frozen stake, harvested, matching by digest', limit: 'one frame repeated, weak dose: its definition of G does not carry to the beat or to lambda*; its forecast "counts zero" by its own words' });
evidence('conformance/unify/NU_DOSE1_RESULTS.md:11-22,28-30,56-57', UN + 'NU_DOSE1_RESULTS.md', [[13, '8.442e-11'], [19, '1.771e-11'], [30, '1.000000028'], [56, 'F(512)']], { standing: 'sound with a limit', why: 'the report matches the harvested digest and its figures are at the cited lines', limit: 'M3 was not blind to the end-point fidelities; WITH holds at h = 2/512 only' });
evidence('conformance/unify/NU_DOSE1_AMEND4.md:9-22 and NU_DOSE1_RESULTS_A4.md:15-19,26-42', UN + 'NU_DOSE1_RESULTS_A4.md', [[15, '1.178176e-5'], [15, 'DOSE-AGAINST']], { standing: 'disputed', why: 'the file matches, but its M3-ONE comparison is on the disputed list, refused twice, waiting for a person (see record nu_dose1_a4.s1)', limit: 'frame schedule; amendment 4 was written after results were seen' });
evidence('conformance/unify/NU_DOSE1_AMEND5.md:33-40 and NU_DOSE1_RESULTS_A5.md:15-23,27-47,51-57', UN + 'NU_DOSE1_AMEND5.md', [[33, 'slope'], [34, 'first decay']], { standing: 'sound with a limit', why: 'the amendment matches by digest and says at the cited lines that at strong reads G is the window\'s slope after the first decay', limit: 'a price in its regime: periodic block, 512 frames, fit 64 to 512' });
evidence('conformance/unify/NU_DOSE1_RESULTS_A5.md (the window)', UN + 'NU_DOSE1_RESULTS_A5.md', [[21, '0.6242268'], [52, '0.946455']], { standing: 'sound with a limit', why: 'matches by digest; figures at the cited lines', limit: 'both edges are linear interpolations; frame schedule only' });
evidence('conformance/unify/NU_DOSE1_AMEND7.md:21-24, RESULTS_A7.md:11-15,28-39, AMEND8.md:7-23,54-56, RESULTS_A8.md:6-14, AMEND6.md:37-42', UN + 'NU_DOSE1_RESULTS_A8.md', [[11, '1.553700760e-6']], { standing: 'sound with a limit', why: 'matches by digest; the rows NuThirdRead.Rows carries are in the report', limit: 'lambda 0.134 and 1/3 on one repeated frame; a replay between rungs already read WITH' });
evidence('conformance/unify/NU_DOSE1_RESULTS_A7.md (no theorem ties strength to a share)', UN + 'NU_DOSE1_RESULTS_A7.md', [[31, 'No theorem']], { standing: 'sound with a limit', why: 'matches by digest', limit: 'a reading of the record as of 2026-12-15' });
evidence('conformance/unify/KEPT_READ1_STAKE.md:45-47', UN + 'KEPT_READ1_STAKE.md', [[45, 'k1'], [46, 'CPT']], { standing: 'disputed', why: 'the stake expected the partner not to be the CPT image; KEPT-READ-1 measured that it is, to 1.7e-15, and that comparison is on the disputed list (see record kept_read1.s1_5)', limit: 'the stake\'s sentence is contradicted by its own result' });
evidence('conformance/unify/HAND_CARRIER1_STAKE.md:428-437,456-458 (what the record held before read 1)', UN + 'HAND_CARRIER1_STAKE.md', [[426, 'working assumption']], { standing: 'sound with a limit', why: 'the frozen stake, unchanged', limit: 'reports other experiments\' reads; those were checked here only through their harvested records' });
const MF = 'conformance/gravity/MISFITS.md';
evidence('conformance/gravity/MISFITS.md:28 M-FIXED-POINT-TRAJECTORY', MF, [[28, 'M-FIXED-POINT-TRAJECTORY'], [28, 'UNIVERSALLY']], { why: 'a registry row on origin/main, at the cited line' });
evidence('conformance/gravity/MISFITS.md:94 M-SPINE-UNREAD', MF, [[94, 'M-SPINE-UNREAD']], { why: 'a registry row on origin/main, at the cited line' });
evidence('conformance/gravity/MISFITS.md:95 M-REGIME', MF, [[95, 'M-REGIME'], [95, 'a constant is a price in a regime']], { why: 'a registry row on origin/main, at the cited line' });
evidence('conformance/gravity/MISFITS.md:67,68 M-RETRODICTION-AS-PREDICTION, M-KILL-DISSOLVED', MF, [[67, 'M-RETRODICTION-AS-PREDICTION'], [68, 'M-KILL-DISSOLVED']], { why: 'registry rows on origin/main, at the cited lines' });
evidence('conformance/gravity/MISFITS.md:13,53,73 M-BAR-FROM-THE-READ, M-FLOOR-UNSTAKED, M-CONTROL-CANNOT-FAIL', MF, [[13, 'M-BAR-FROM-THE-READ'], [53, 'M-FLOOR-UNSTAKED'], [73, 'M-CONTROL-CANNOT-FAIL']], { why: 'registry rows on origin/main, at the cited lines' });
evidence('conformance/gravity/MISFITS.md:58,59,88,80 M-INEQUALITY-READ-AS-EQUALITY, M-BOUND-HYPOTHESIS-UNMET, M-INSTRUMENT-NOT-THE-STATEMENT, M-LEGS-SHARE-A-FOOT', MF, [[58, 'M-INEQUALITY-READ-AS-EQUALITY'], [59, 'M-BOUND-HYPOTHESIS-UNMET'], [88, 'M-INSTRUMENT-NOT-THE-STATEMENT'], [80, 'M-LEGS-SHARE-A-FOOT']], { why: 'registry rows on origin/main, at the cited lines' });
evidence('CIRISStudy harness/lessons.json (eight harvest lessons)', 'harness/lessons.json', ['condition-dropped', 'argued-told-as-run', 'own-limit-dropped', 'exception-elsewhere', 'somebody-elses-work', 'silence-told-as-absence', 'what-the-number-counts', 'own-reading-added'].map(w => [0, w]), { root: STUDY, standing: 'sound with a limit', why: 'all eight lessons are in the file by id', limit: 'advice, with cases; nothing measured can rest on a lesson' });
evidence('CIRISStudy fields/nature/holon/brief/README.md:54-83 (lessons for the work ahead)', 'fields/nature/holon/brief/README.md', [[79, 'narrow a rule after its result']], { root: STUDY, standing: 'sound with a limit', why: 'the brief\'s text is at the cited lines', limit: 'advice; and there is no brief/M4/B4a.md: ' + (existsSync(join(STUDY, 'fields/nature/holon/brief/M4/B4a.md')) ? 'present now' : 'still absent') });

// ================================================================ write
const head = ['ref', 'what', 'check', 'by', 'result', 'standing', 'limit', 'why'];
const out = [head.join('\t')];
for (const it of items) { if (!it.standing) it.stand('unchecked', 'no standing was set'); for (const c of it.checks) out.push([it.ref, it.what, c.check, c.by, c.result, it.standing, it.limit, it.why].map(esc).join('\t')); }
writeFileSync(join(HERE, 'SOUNDNESS.tsv'), out.join('\n') + '\n');
writeFileSync(join(HERE, 'SOUNDNESS.json'), JSON.stringify({ made: new Date().toISOString(), worktree_head: HEAD, origin_main: MAINSHA, derive_head: DHEAD, study_checker: 'python3 format/study.py check', items: items.map(({ ref, what, checks, standing, why, limit }) => ({ ref, what, checks, standing, why, limit })) }, null, 1) + '\n');
const tally = {}; for (const it of items) tally[it.standing] = (tally[it.standing] || 0) + 1;
console.log(`${items.length} items, ${out.length - 1} checks (${items.reduce((a, i) => a + i.checks.filter(c => c.by === 'code').length, 0)} by code)`); console.log(tally);
for (const it of items) console.log(`${it.standing.padEnd(20)} ${it.what.padEnd(13)} ${it.ref.slice(0, 110)}`);
