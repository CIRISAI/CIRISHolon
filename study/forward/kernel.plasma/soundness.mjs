#!/usr/bin/env node
// Step 3 for kernel.plasma (B7a with B17a, B11, B20): is what a plasma tier's stake would stand on sound today?
// Makes the checks code can make over the items step 2 named and writes SOUNDNESS.tsv beside itself.
// Store loading and the record checks are adapted from study/forward/found.a9b.encounter/soundness.mjs.
//   node study/forward/kernel.plasma/soundness.mjs
//   env TREE, STUDY (CIRISStudy, read only), SCRATCH (holds hist.git, a blobless mirror, made if absent; the clone in
//   TREE is shallow), NO_RUN=1 to skip the kernel gates and the stake audit, NO_NET=1 to skip the CI query (gh, read only).
// Never starts lake or lean. Reads only, but for SOUNDNESS.tsv and SCRATCH.
// The CONTENT of every item is taken as generated, not re-checked (the research lead's rule). "limit" is by reading.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TREE = process.env.TREE || path.resolve(HERE, '../../..');
const STUDY = process.env.STUDY || '/home/user/cirisai/cirisstudy';
const SCR = process.env.SCRATCH || path.join(os.tmpdir(), 'kernel.plasma-soundness');
const HIST = `${SCR}/hist.git`;
const MAIN = 'cba3dae1e814b544b603e37aa73eef0a4d5e6e9f', BRANCH = '13728f8b70a22677fc99846c9aed30271dc335a3', LEANJOB = '162211130060';
fs.mkdirSync(SCR, { recursive: true });
if (!fs.existsSync(HIST)) execFileSync('git', ['clone', '-q', '--filter=blob:none', '--mirror', 'https://github.com/CIRISAI/cirisholon', HIST]);
const run = (cmd, args, cwd = TREE) => { try { return execFileSync(cmd, args, { cwd, maxBuffer: 1 << 29, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const cache = new Map();
const show = (c, p) => { const k = c + ':' + p; if (!cache.has(k)) cache.set(k, run('git', ['show', k]) || run('git', ['-C', HIST, 'show', c === 'origin/main' ? MAIN + ':' + p : k])); return cache.get(k); };
const work = (p) => { const f = path.join(TREE, p); return fs.existsSync(f) && fs.statSync(f).isFile() ? fs.readFileSync(f) : null; };
const anc = (a, b) => spawnSync('git', ['-C', HIST, 'merge-base', '--is-ancestor', a, b]).status;   // 0 yes, 1 no, other: unknown commit
const ancText = (a, b) => ({ 0: 'yes', 1: 'NO' }[anc(a, b)] || 'commit not found');
// superscript powers ("2.74×10⁻¹³") read as "2.74e-13"
const plain = (x) => String(x).replaceAll('−', '-').replace(/\s*[×x]\s*10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, e) => 'e' + [...e].map(c => c === '⁻' ? '-' : '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join(''));
// what changed between a commit and main: "" when nothing, else added and removed lines
const delta = (c, p) => { const o = (run('git', ['-C', HIST, 'diff', '--numstat', c, MAIN, '--', p]) || '').toString().trim().split('\t'); return o.length < 3 ? null : { add: +o[0], del: +o[1], text: `+${o[0]} -${o[1]} lines since ${s8(c)}` }; };
const s8 = (c) => String(c).slice(0, 8);
const tsv = (f) => { if (!fs.existsSync(f)) return []; const L = fs.readFileSync(f, 'utf8').split('\n').filter(Boolean); const h = L[0].split('\t'); return L.slice(1).map(l => Object.fromEntries(l.split('\t').map((v, i) => [h[i], v]))); };
const jsonl = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const rows = [], stand = [];
const add = (ref, what, check, result, by = 'code') => rows.push({ ref, what, check, by, result: String(result).replace(/\s+/g, ' ') });
const put = (ref, what, standing, why, limit = '') => stand.push({ ref, what, standing, why, limit });
const TAKEN = 'exists where named; code checks found nothing against it; content not re-checked';

// ---------- the stores, with the corner-read branch's records beside main's ----------
const STORES = ['holon', 'holon-documents'].map(n => ({ name: n, dir: `${STUDY}/fields/nature/${n}` }));
const BR = `${SCR}/branch`; fs.mkdirSync(BR, { recursive: true });
fs.writeFileSync(`${SCR}/branch.tar`, run('git', ['archive', BRANCH, 'study/forward/words.read']));
execFileSync('tar', ['-xf', `${SCR}/branch.tar`, '-C', BR]);
const folders = STORES.map(s => ({ store: s.name, dir: `${s.dir}/store/records` }));
for (const d of fs.readdirSync(`${TREE}/study/forward`)) { const r = `${TREE}/study/forward/${d}/records`; if (d !== 'kernel.plasma' && fs.existsSync(r)) folders.push({ store: `forward/${d}`, dir: r }); }
folders.push({ store: 'branch corner-read/words.read', dir: `${BR}/study/forward/words.read/records` });
const rec = new Map(), where = new Map(), comps = new Map(), links = [], uses = new Map();
const push = (m, k, v) => (m.get(k) || m.set(k, []).get(k)).push(v);
for (const f of folders) for (const n of fs.readdirSync(f.dir)) {
  if (!n.endsWith('.json')) continue; const d = JSON.parse(fs.readFileSync(`${f.dir}/${n}`, 'utf8')); if (rec.has(d.id)) continue;
  rec.set(d.id, d); where.set(d.id, f);
  if (d.type === 'comparison') push(comps, d.statement?.record, d);
  if (d.type === 'link') links.push(d);
  if (d.type === 'use') push(uses, d.statement?.record, d);
}
const files = new Map(); for (const s of STORES) for (const r of jsonl(`${s.dir}/store/files.jsonl`)) files.set(r.digest.replace('sha-256:', ''), { ...r, s });
const traced = new Map(), sealed = new Map();
for (const s of STORES) { for (const r of tsv(`${s.dir}/traced.tsv`)) push(traced, r.experiment, r); for (const r of tsv(`${s.dir}/sealed.tsv`)) push(sealed, r.experiment, r); }
const waiting = STORES.flatMap(s => jsonl(`${s.dir}/store/waiting.jsonl`));
const disputed = []; const walk = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${n.name}`; if (n.isDirectory()) walk(p); else if (n.name === 'disputed.tsv') for (const r of tsv(p)) disputed.push({ ...r, list: p.split('/runs/')[1] }); } };
for (const d of fs.readdirSync(`${STUDY}/harness/runs`)) if (d.startsWith('holon')) walk(`${STUDY}/harness/runs/${d}`);
const checker = new Map();
for (const f of folders) { const r = spawnSync('python3', ['-B', `${STUDY}/format/study.py`, 'check', f.dir], { cwd: '/', encoding: 'utf8', maxBuffer: 1 << 28 }); for (const l of (r.stdout || '').split('\n')) { const m = l.match(/^(holds|pending|fails)\s+(\S+?)(?::\s*(.*))?$/); if (m) checker.set(m[2], m[1] + (m[3] ? ` (${m[3]})` : '')); } }

// digest -> {ok, text}. ok null: could not be decided here
function digest(value, at) {
  const e = files.get(value);
  if (e?.kind === 'experiment') { const p = `${e.s.dir}/store/${e.path}`; const ok = fs.existsSync(p) && sha(fs.readFileSync(p)) === value; return { ok, text: `${e.path}: ${ok ? 'matches the store file' : 'DIFFERS from the store file'}` }; }
  let p, c; if (e) { p = e.at || e.path; c = e.commit; } else { const m = String(at || '').match(/^(\S+)\s+([0-9a-f]{7,40})\s+(\S+)/); if (!m) return { ok: null, text: `${s8(value)}: not in files.jsonl, no place named` }; if (!/cirisholon$/i.test(m[1])) return { ok: null, text: `${m[1]} ${m[3]}: another repository, not here` }; c = m[2]; p = m[3].replace(/,$/, ''); }
  const hits = []; const w = work(p); if (w && sha(w) === value) hits.push('worktree'); const m = show(MAIN, p); if (m && sha(m) === value) hits.push('origin/main'); const b = show(BRANCH, p); if (!hits.length && b && sha(b) === value) return { ok: true, text: `${p}: matches on the corner-read branch only` };
  if (hits.length) return { ok: true, text: `${p}: matches at ${hits.join(' and ')}` };
  const o = c && show(c, p); if (o && sha(o) === value) { const x = delta(c, p); return { ok: x?.del === 0 ? true : false, changed: true, text: `${p}: CHANGED, matches at ${s8(c)}, not on main (${x?.text}${x?.del === 0 ? '; only appended to' : ''})` }; }
  if (o || w || m) return { ok: null, text: `${p}: exists, digest is not of the whole file (an extract or another form), not recomputed` };
  return { ok: false, text: `${p}: MISSING` };
}
function place(pl) {
  if (pl.repo && !/cirisholon$/i.test(pl.repo)) return { ok: null, text: `${pl.repo} ${pl.path}: another repository, not here` };
  const b = show(pl.commit, pl.path); if (!b) return { ok: false, text: `${pl.path} MISSING at ${s8(pl.commit)}` };
  const m = String(pl.at || '').match(/^lines? (\d+)/), n = b.toString().split('\n').length; const now = show(MAIN, pl.path);
  if (m && +m[1] > n) return { ok: false, text: `${pl.path}: line ${m[1]} beyond ${n} lines` };
  return { ok: true, text: `${pl.path}${m ? ':' + m[1] : ''} exists at ${s8(pl.commit)}${now ? (sha(now) === sha(b) ? ', same bytes on main' : ', other bytes on main') : ', not on main'}` };
}

// ---------- 1. Study records: [id, limit read from step 2's readers] ----------
const R = `paper.clean.thm.4_5|free walk and on-site reads only; no link phase, contact or dilated read
paper.clean.test.id_3_2|an owed test, not registered, not run
paper.clean.id.3_2|an identification, open
paper.clean.test.id_3_1|an owed test
paper.clean.test.id_3_12|an owed test; a plasma gap is not its kill
paper.clean.lemma.2_25|links made from a site phase only
paper.clean.thm.4_1|nothing in it is filled from a walk's pole
paper.clean.prop.4_2|neither pole identified on the walk
paper.clean.prop.4_3|with a link action of its own the field's speed is free
paper.clean.thm.4_10|qualified by the corners' hands
paper.clean.id.3_4|an identification, open
paid.theorems.thm.paid0.unit_gauge|one walker, a fixed site-phase link; no contact, no Gauss constraint
paid.theorems.thm.paid1.quadratic_kills_gauge|assumes the invariance hinv; the step from the walk to it is owed
paid.theorems.thm.paid1.link_action_fork|which branch the walk is in is open (B7b)
paid.theorems.thm.paid6.charge_map_expectation|conditional on A14FrameThirds; a read's expectation, not a current
weak.reties.thm.linkread.spectrum_kept|longitudinal link only; no field dynamics
steelman.l81.covariant_links|admissible, no coefficient derived
steelman.l59.independent_stiffness|a freedom, not a value
steelman.l69.thirds_are_charge|its sentence that no Lean file states a current is out of date for the free walk
steelman.l390.walk_enters_by_count|the plan's tie to B7a is marked mislocated
steelman.l390.forced_charge|awaits another look
steelman.l644.three_alike|the joint run reads the axes unlike
steelman.l108.remainder_c1_c12|a list of what is owed
steelman.l645.gauge_group_4_of_132|says nothing of links or a current
words.so10.forced.proof.link_gauge_group|a link record
words.so10.forced.choice.selection_sums|code sums, no SU(3)^3 or Witten condition
words.hands.derived|eight corners, first order; says nothing of the other 28 nodes
words.hands.one_setting|sums over a placement of words on corners, not a response
words.hands.which_allow|40 of 256 lists pass: a weak test by itself
words.hands.read_owed|an open question
words.read.kept|first order in the read's angle; not on main
words.read.sixteen|family below, mirror above, neither at the corner; not on main
words.read.balance|not on main
words.read.once_a_frame|not on main
words.read.one_read|not on main
words.read.checked|not on main
words.read.recount|one program by the statements' author, no second instrument; not on main
words.read.side_owed|an open question; not on main
words.read.turn_owed|an open question; not on main
found.a9b.encounter.read.pair_joint|box Z_3^3, one word, labelled walkers; its meeting rule is not the kernel's contact
found.a9a.local_state_2.read.reader_w|ring Z_3, pi/12 once a frame; statistics not selected
found.a9a.local_state_2.read.reader_s|a per-site reader, which the engine has not
harvest.unify.lorentz3.a1_g2_frame_resolved|one-loop vertex, not the interacting current; sealed after under the amended gate
harvest.unify.lorentz3.a1_p5_cannot|a lesson about a plant
harvest.unify.lorentz3c.route_r.cg7|one-loop vertex
harvest.unify.partner_speed1.line_l.gward_amended|partner carrier, q = 0 only
conformance.omega.beat_cycle1.s2|measured list of nodes
conformance.unify.generations1.s2|one frame's list, not the beat's
conformance.unify.rca_contact_tier.s0_2|the old schedule's kernel; external probe links; a JS referee
conformance.unify.rca_contact_tier.s0_3|the old schedule's kernel
conformance.unify.rca_contact_tier.s4_3|a scope conclusion
conformance.unify.rca_gauge_cone1.s1_2|gates red, no staked read; the old schedule's kernel
conformance.unify.rca_gauge_cone1.s1_3|gate red, no speed read; the old schedule's kernel
conformance.unify.rca_causal.s2_6|a scope conclusion
conformance.unify.lorentz1.s2_4|split walk
conformance.unify.lorentz1.s2_5|argued; split walk
conformance.unify.lorentz1.s2_6|split walk, one body
conformance.unify.lorentz1.s2_7|plants of the split-walk vertex
conformance.unify.lorentz1.s3|split walk
conformance.unify.beat_survey2_part1.s2|one-loop vertex, one walker
conformance.unify.matching_carrier.s3|an absence reported
conformance.unify.links1.s1|1+1D open chain
conformance.unify.links1.s2|1+1D open chain
conformance.unify.links1.s3|1+1D open chain
conformance.unify.links1.s5|1+1D open chain
conformance.crystal.schwinger3.s1|1+1D staggered chain; fit form later corrected
conformance.crystal.schwinger3.s4|a scope sentence
conformance.crystal.schwinger4.s1|1+1D vacuum, not a thermal plasma
conformance.crystal.schwinger4.s6|a plant
conformance.crystal.schwinger4.s10_2|cross-check of the solver
conformance.gravity.wilson1.s1|finite groups; the failure itself
conformance.gravity.wilson1.s1_2|mechanism argued
conformance.gravity.bridge1.s1_2|finite groups on small graphs
conformance.gravity.bridge3.s1_2|finite groups on small graphs
conformance.gravity.bridge5.s1|finite groups on small graphs
conformance.gravity.bridge6.s1|that campaign's own verdict is VOID
conformance.gravity.bridge7.s4_5|an interpretation
conformance.gravity.closure2.s1_3|argued, no Lean
conformance.gravity.punctured_torus.s3|finite group; a voided claim, used as a lesson
conformance.water_observatory.ewald.s1|molecular engine, instantaneous Coulomb; some legs failed as written`.split('\n').map(l => l.split('|'));
const NOTE = {   // read in the files the checks flagged
  'conformance.gravity.punctured_torus.s3': 'the report now holds PT-1B, a later run on a one-to-one step with B3 and D3 green',
  'conformance.unify.rca_gauge_cone1.s1_2': 'the dispute is over the comparison\'s blank effect field; both readers have the rule missed',
};
const TASKS = /^(B7a|B7|B17a|B17|B11|B20)$/;
for (const [id, limit0] of R) {
  const what = 'study record', d = rec.get(id), lim = [limit0], why = []; let st = 'taken as generated';
  if (!d) { add(id, what, 'record is in a store', 'NOT FOUND'); put(id, what, 'missing', 'no record with this id'); continue; }
  const f = where.get(id); add(id, what, 'record is in a store', `${f.store}; type ${d.type}, kind ${d.kind}, strength ${d.strength}, held ${d.held}`);
  const ck = checker.get(id) || 'not listed'; add(id, what, 'holds under study.py check', ck);
  if (ck.startsWith('fails')) { st = 'unsound'; why.push('the checker fails it'); } else if (!ck.startsWith('holds')) lim.push(`checker: ${ck}`);
  for (const g of [...(d.grounds || []), ...(d.ground ? [].concat(d.ground) : [])]) {
    const rs = []; if (g.ref?.file) rs.push(digest(g.ref.file.value, g.ref.at)); if (g.ref?.place) rs.push(place(g.ref.place));
    if (g.ref?.record) rs.push({ ok: rec.has(g.ref.record) ? true : null, text: `record ${g.ref.record}: ${rec.has(g.ref.record) ? 'in a store' : 'not in the stores loaded'}` });
    for (const r of rs) { add(id, what, `ground (${g.role})`, r.text); if (r.ok === false) { st = r.changed ? 'changed' : 'missing'; why.push(r.text); } }
  }
  const cs = comps.get(id) || []; if (!cs.length) add(id, what, 'comparison', 'none on record');
  for (const c of cs) {
    const se = typeof c.sealed === 'string' ? c.sealed : JSON.stringify(c.sealed);
    add(id, what, 'comparison', `${c.clause}: sealed ${se}, state ${c.state}, match ${c.match ?? '-'}, effect ${c.effect ?? '-'}`);
    if (c.stake?.file) { const r = digest(c.stake.file.value, c.stake.at); add(id, what, 'comparison stake digest', r.text); if (r.ok === false) lim.push(`stake of "${c.clause}": ${r.text}`); }
    if (c.match && c.match !== 'met') lim.push(`rule "${c.clause}" ${c.match}`); if (/after/.test(se)) lim.push(`rule "${c.clause}" sealed after`);
  }
  const ex = id.replace(/\.s\d+(_\d+)?$/, '');
  const ds = disputed.filter(r => (r.tie || '').split(' | ').includes(id)); const de = f.store.startsWith('holon') ? disputed.filter(r => r.tie?.startsWith(ex + ' | ') && !ds.includes(r)) : [];
  add(id, what, 'on a disputed list', ds.length ? [...new Set(ds.map(r => `${r.list}: ${r.tie}`))].join('; ') : 'no');
  if (de.length) add(id, what, 'other ties of the same experiment on a disputed list', [...new Set(de.map(r => r.tie.slice(0, 150)))].join('; '));
  for (const t of new Set(ds.map(r => r.tie))) { const p = t.split(' | '); if (TASKS.test(p[0]) || p[0] === ex) { st = st === 'taken as generated' ? 'disputed' : st; why.push(`disputed, waits for a person: ${t.slice(0, 140)}`); } else lim.push(`its tie ${t.slice(0, 90)} is disputed`); }
  const ws = waiting.filter(w => w.record === id || w.record.endsWith('.' + id)); add(id, what, 'in waiting.jsonl', ws.length ? ws.map(w => `${w.record.replace(id, '*')}: ${w.why.join(',')}`).join('; ') : 'no');
  const ag = links.filter(l => (l.from?.record === id || l.to?.record === id) && ['qualifies', 'corrects', 'contradicts'].includes(l.relation));
  add(id, what, 'links that qualify, correct or contradict', ag.length ? ag.map(l => `${l.from.record} ${l.relation} ${l.to.record}`).join('; ') : 'none');
  for (const l of ag) if (l.to?.record === id) lim.push(`${l.relation} by ${l.from.record}`);
  const ep = STORES.map(s => `${s.dir}/store/experiments/${ex}.json`).find(p => f.store.startsWith('holon') && fs.existsSync(p));
  if (ep) {
    const e = JSON.parse(fs.readFileSync(ep, 'utf8')); add(id, what, 'experiment run again', e.rerun?.missing ? `no: ${e.rerun.missing}` : JSON.stringify(e.rerun).slice(0, 200));
    const now = show(MAIN, e.report); const ok = now && sha(now) === e.report_sha256; add(id, what, 'report digest', `${e.report}: ${ok ? 'matches on main' : 'DIFFERS on main'}`); if (!ok) { const x = delta(e.read_at, e.report); add(id, what, 'what changed in the report', x?.text || 'not decided'); if (x?.del === 0) lim.push(`report only appended to since the harvest (${x.text})`); else { st = 'changed'; why.push(`report ${e.report} altered since the harvest (${x?.text})`); } }
    for (const s of sealed.get(ex) || []) { const a = s.plan_commit === s.report_commit ? 'NO (same commit)' : ancText(s.plan_commit, s.report_commit); add(id, what, 'plan committed before the report', `${s.plan} ${s8(s.plan_commit)} -> ${s8(s.report_commit)}: ${a}`); if (a !== 'yes') lim.push(`${path.basename(s.plan)} not committed before the report`); }
    const nums = [...new Set((plain(d.says).match(/-?\d+\.\d+(?:e-?\d+)?/g) || []))]; const T = traced.get(ex) || []; const res = nums.map(n => { const t = T.filter(r => r.number === n || r.number === n.replace('-', '')); return `${n}: ${!t.length ? 'not looked for' : t.some(r => r.how !== 'not found' && r.reach === 'named') ? 'found in ' + t.find(r => r.reach === 'named').file : t.every(r => r.how === 'not found') ? 'NOT FOUND' : 'found only ' + t.find(r => r.reach).reach}`; });
    if (nums.length) { add(id, what, 'numbers of the statement in a kept file (traced.tsv)', res.join('; ')); const nf = res.filter(r => !/found in /.test(r)); if (nf.length) lim.push(`numbers not traced to a kept file: ${nf.map(r => r.split(':')[0]).join(', ')}`); }
  }
  if (id === 'words.read.checked' && st === 'changed') { const a = ancText('f03f907b2e810f7f1700c3684c56dc9038f7fecd', '2bb86310a7a08ca86f091c8e1dd6448344a7d44f'); add(id, what, 'statements committed before their proofs', `f03f907b -> 2bb86310: ${a}`); if (a === 'yes') { st = 'taken as generated'; why.length = 0; lim.push('one ground is the file as registered at f03f907b, before the proofs, on purpose'); } }
  if (NOTE[id]) lim.push(NOTE[id]);
  if (d.held === 'asserted') lim.push('unreviewed');
  put(id, what, st, [...new Set(why)].join('; ') || TAKEN, [...new Set(lim)].filter(Boolean).join('; '));
}

// ---------- 2. proofs ----------
const reach = (c) => { const s = new Set(), q = ['CIRISHolon']; while (q.length) { const m = q.pop(); if (s.has(m)) continue; const b = show(c, `lean/${m.replace(/\./g, '/')}.lean`); if (!b) continue; s.add(m); for (const x of b.toString().matchAll(/^import\s+(CIRISHolon\S*)/gm)) q.push(x[1]); } return s; };
const rM = reach(MAIN), rB = reach(BRANCH);
const leanLog = `${SCR}/ci-lean-13728f8b.log`; if (!fs.existsSync(leanLog) && !process.env.NO_NET) { const b = run('gh', ['api', `repos/CIRISAI/cirisholon/actions/jobs/${LEANJOB}/logs`]); if (b) fs.writeFileSync(leanLog, b); }
const ll = fs.existsSync(leanLog) ? fs.readFileSync(leanLog, 'utf8') : ''; const ciOK = /Build completed successfully/.test(ll) && /AUDIT: (\d+) declarations under CIRISHolon are sorry-free/.test(ll);
const ciHead = ll.includes(BRANCH);
if (!process.env.NO_NET) for (const c of [MAIN, BRANCH]) add('CI', 'evidence file', `check runs at ${s8(c)}`, (run('gh', ['api', `repos/CIRISAI/cirisholon/commits/${c}/check-runs?per_page=100`, '--jq', '[.check_runs[]|"\\(.name)=\\(.conclusion)"]|join("; ")']) || 'not reached').toString());
add('CI', 'evidence file', 'Lean job log at 13728f8b', ll ? `build ${/Build completed successfully/.test(ll) ? 'completed' : 'NOT completed'}; ${(ll.match(/AUDIT: \d+ declarations under CIRISHolon[^\n]*/) || ['no audit line'])[0]}; log names that commit: ${ciHead}` : 'log not held');
put('CI Lean job 162211130060 at 13728f8b', 'evidence file', ciOK ? 'sound with a limit' : 'unchecked', 'log read: build completed, every declaration under CIRISHolon sorry-free on the three standard axioms', "the job was SKIPPED on main's own commit cba3dae1; main's modules are covered because their bytes equal the branch's; the Rust gates job failed on both commits (one smoke-waters line of the water cube page)");
const P = {
  WalkCurrent: ['76 Splits|133 local_law|144 run_local_law|155 frame_local_law|160 beat_local_law|265 matterRun_local_law|375 charge_local_law|382 charge_beat_local_law|389 charge_total_beat|395 keeps_charge|415 charge_matterRun_local_law|441 orth_twoComp|452 commutes_upCount', 'free step on infinite Z^3 with on-site reads; no link phase, contact, dilated read or word-charge instance; hypotheses Orth, Commutes, hU, hRQ carried'],
  Paid0: ['788 unit_gauge', 'one walker, finite matrices, fixed site phases; Gauss not stated'],
  LinkRead: ['62 dress|186 beat_dress|201 spectrum_kept|224 read_off_the_link_shows|237 turn_vertex|247 turn_contact|259 turn_vertex_origin', 'pure-gauge links only; no curl'],
  Paid1: ['807 induced_blind_to_longitudinal|831 quadratic_kills_gauge|896 link_action_fork|0 read_contact_induced', 'quadratic_kills_gauge carries the invariance hinv as a hypothesis'],
  Paid6: ['128 charge_map_expectation', 'A14FrameThirds carried as a hypothesis'],
  ForceWholeJoin: ['144 link_is_pure_gauge', 'pure gauge'],
  ConeQuant: ['179 cone_within', 'residual bounds carried; no walk quantity fills them'],
  ContactEndToEnd: ['15 port_count|64 pole_iff_ports|101 cone_iff_cross|128 independent_stiffness', 'no link in the contact reduction'],
  Species: ['0 species_card|112 charged_alone_not_cone|146 cone_sum_iff', 'species declared, no pole identified'],
  CornerHands: ['137 frame_leaves|195 beat_leaves|216 velocity_det|248 hand_is_the_beats|378 hand_reading|433 hands_allow_iff|487 beat_passes|540 paper_rule_sums|548 hand_rule_sums|609 read_today|0 charge_free|0 hands_40|0 frame_no_family|0 parity_no_family', 'free beat, eight corners, first order; the placement of words on corners is a definition; unreviewed'],
  CornerRead: ['257 kept_leaves|294 rate_is_the_hand|432 sixteen_below|441 sixteen_above|476 no_one_sign', "on pull request 563, not on main; first order in the read's angle; unreviewed"],
  StraightLine: ['1122 charge6|1150 charge_sums_vanish|1165 anomalies_A5_A6|1637 charge_is_read_place', 'charge6 is a function on labels, not an operator; charge_is_read_place needs Phi k nonzero'],
  Forced: ['533 anomalies_affine|0 origin_no_turn', 'finite sums'],
  Locks: ['156 sixteen_charge_sq', 'its use as a screening weight is a reading, not a theorem'],
  KeptLeak: ['150 forced_charges', 'finite sums'],
  BareCharge: ['177 gauss1_bare|209 gaussBoth_dressed', "D4 on two sites, not the walk"],
  Vacuum: ['96 vacuum_gauss_zero', 'one four-link plaquette, not the walk'],
  FinalThree: ['162 plaquette_covariant|178 wilson_trace_invariant', 'algebra only; no action or field update'],
  RelationalEndToEnd: ['382 link_transform|396 polar_link_covariant', 'algebra only'],
  FieldCloud: ['84 cloud_sum', 'classical charges, instantaneous'],
  CollectiveResponse: ['12 orbit_norm|49 incidence|54 contact_hermitian|60 single_crossing', 'no response function in it, despite the name'],
  CarrierResponse: ['0 no_polarisation', "not a medium's polarisation"],
  CompoundKeep: ['184 Kb_zero_iff', 'one walker, compounded carrier'],
  ContactTurn: ['651 constant_kick_iff', 'no field in it'],
  ForcedThree: ['118 *|0 kick_proportional_is_turn', 'no field in it'],
  OffsetWalk: ['139 *', 'the free band, single frame'],
  SceneCharge: ['96 *', 'integer bookkeeping, no field'],
  SceneRhythm: ['76 *', 'integer bookkeeping, no field'],
  NuLoop: ['0 node_sum|0 node_sum_by_sector', 'over a typed list of nodes'],
  LocalState: ['0 walker_walk_is_lone', "ring Z_3 but for this theorem"],
  Encounter: ['219 product_keeps_product|246 meet_offsite|373 box_noread|432 pair_free_is_lone', 'no charge, word or link in it'],
  EncounterDraft: ['0 box_kept_ne_fresh|0 pair_meet_not_product', 'a draft'],
};
const strip = (t) => { let o = '', d = 0; for (let i = 0; i < t.length; i++) { if (t.startsWith('/-', i)) { d++; i++; continue; } if (d && t.startsWith('-/', i)) { d--; i++; continue; } if (!d) { if (t.startsWith('--', i)) { while (i < t.length && t[i] !== '\n') i++; o += '\n'; continue; } o += t[i]; } else if (t[i] === '\n') o += '\n'; } return o; };
for (const [m, [list, limit]] of Object.entries(P)) {
  const br = m === 'CornerRead', c = br ? BRANCH : MAIN, p = `lean/CIRISHolon/${m}.lean`, ref = `${p} @ ${s8(c)}`, what = 'proof'; const b = show(c, p);
  if (!b) { add(ref, what, 'file exists', 'MISSING'); put(ref, what, 'missing', 'no such file'); continue; }
  const L = b.toString().split('\n'); let bad = [], off = []; const names = [];
  for (const it of list.split('|')) {
    const [ln, nm] = it.split(' '); const re = (n) => new RegExp(`^\\s*(?:@\\[[^\\]]*\\]\\s*)?(?:(?:private|protected|noncomputable)\\s+)*(?:theorem|lemma|def|abbrev|structure|instance)\\s+(${n})(?![\\w'.])`);
    if (nm === '*') { let i = +ln - 1; while (i >= 0 && !L[i].match(re("[\\w'.]+"))) i--; const x = L[i]?.match(re("[\\w'.]+")); add(ref, what, `declaration at line ${ln}`, x ? `${x[1]} begins at line ${i + 1}` : 'NONE'); names.push(x?.[1]); continue; }
    const at = L.findIndex(l => re(nm.replace('.', '\\.')).test(l)) + 1; names.push(nm);
    add(ref, what, `declaration ${nm}`, at ? `line ${at}${+ln ? (at === +ln ? ' as cited' : `, cited ${ln}`) : ''}` : 'NOT FOUND'); if (!at) bad.push(nm); else if (+ln && Math.abs(at - ln) > 3) off.push(`${nm} is at ${at}, not ${ln}`);
  }
  const code = strip(b.toString()); const sorry = (code.match(/\bsorry\b/g) || []).length, ax = (code.match(/^\s*axiom\s/gm) || []).length, nd = (code.match(/\bnative_decide\b/g) || []).length;
  add(ref, what, 'sorry, axiom, native_decide outside comments', `${sorry}, ${ax}, ${nd}`);
  const imp = (br ? rB : rM).has(`CIRISHolon.${m}`), same = show(BRANCH, p) && sha(show(BRANCH, p)) === sha(b), w = work(p);
  add(ref, what, 'reached by the root import list', imp ? 'yes' : 'NO'); add(ref, what, "bytes equal the ones CI's Lean job built (13728f8b)", same ? 'yes' : 'NO'); if (!br) add(ref, what, 'worktree equals main', w && sha(w) === sha(b) ? 'yes' : 'NO');
  const ci = imp && same && ciOK; const lims = [limit, ...off];
  if (bad.length) put(ref, what, 'missing', `not found: ${bad.join(', ')}`, lims.join('; '));
  else if (ci && !sorry && !ax) put(ref, what, 'sound with a limit', `${names.length} cited declarations exist; built and axiom-audited by CI's Lean job on the same bytes; hypotheses not re-derived`, lims.join('; '));
  else put(ref, what, 'unchecked', `an unchecked draft here: ${[!imp && 'outside the root import list, so CI has not built it', sorry && `${sorry} sorry`, ax && `${ax} axiom`].filter(Boolean).join('; ')}`, lims.join('; '));
}
{ const imps = [...rM].filter(m => { const p = `lean/${m.replace(/\./g, '/')}.lean`; return !show(BRANCH, p) || sha(show(BRANCH, p)) !== sha(show(MAIN, p)); }); add('CI', 'evidence file', "main modules in the root import closure whose bytes differ from CI's commit", `${imps.length} of ${rM.size}: ${imps.join(', ') || 'none'}`); }

// ---------- 3. documents: path | cited lines | strings that must stand there | limit ----------
const D = `conformance/unify/RCA_GAUGE_CONE1_RESULTS.md|7-29|-136.23;0.561;14567|red gates, old schedule, no staked read
conformance/unify/RCA_GAUGE_CONE1_AMENDMENT1.md|45-51|A4;twist|its ruling is disputed and waits for a person (GANTT)
conformance/unify/RCA_GAUGE_CONE1_RESULTS_places_amend.md|5-56|1.407e-14;8.085e-3;2.182e-2;1.092e-2|decides no verdict: amendment 3 is not committed
conformance/unify/rca_gauge_cone1/run_2026-12-15.out|38-43|-136.2316;-5.2563|old schedule
conformance/unify/rca_gauge_cone1/REPORT_AMEND1.md|0-0|4.86e-17;0.00377;0.03968|no verdict
conformance/unify/RCA_GAUGE_CONE1_OBSTRUCTION.md|1-50|9.512e-15|argued in prose, no Lean
conformance/unify/RCA_KERNEL_BRIDGES.md|20-75|fd_charge_current;fd_set_twist|a plan
conformance/unify/RCA_CONTACT_TIER_RESULTS.md|18-106|4.74e-17;0.03932;4.14e-17;external probes|old binary; float against a JS referee
conformance/unify/RCA_CAUSAL_RESULTS.md|9-68|1.04e-12;7.76e-18;0.00244|before the pulse-places amendment
conformance/unify/RCA_N_WALKER_RESULTS.md|3-66|6.67e-16;4.23e-17|equal charge, labelled; no links
conformance/unify/RCA_COLLECTIVE1_RESULTS.md|0-0|transverse|engineering profile
conformance/unify/reader_explore/collective-kubo/REPORT.md|5-16|not readable|explorer's report, no stake, old binaries
conformance/unify/reader_explore/collective-kubo/REPORT_AMEND1.md|0-0|0.1336|explorer's report
conformance/unify/reader_explore/kinetic/REPORT.md|3-12|0.01846;0.2569;Umklapp|explorer's report, old binary
conformance/unify/ASTRA_ITEM3_GAUGE_BARYO_2026-12-15.md|1-28|underdetermined|written by another model, unreviewed
conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md|1765-1800|plasma frequenc|written by another model, unreviewed, no run
conformance/unify/ASTRA_SCREEN1_RESULTS_2026-12-15.md|6-24|141|"screening" there is a check of read schedules, not of charge
conformance/unify/LORENTZ1_RESULTS.md|49-63|1e-14|split walk
conformance/unify/LORENTZ3_AMEND1.md|32-33|P5|a plant's lesson
conformance/unify/BEAT_SURVEY2_PART1_RESULTS.md|29-29|1.80e-15|one-loop, one walker
conformance/unify/LINKS1_RESULTS.md|1-60|0.749997;1.333328;2.74e-13|1+1D
conformance/unify/JOIN_RATE1_RESULTS.md|9-24|7.4115e-3;1.7469|gamma/T, no map to a beat
conformance/unify/JOIN_PRODUCT1_RESULTS.md|10-18|2.247;7.823|expansion uncontrolled there
conformance/unify/JOIN_RATE2_CALCULATION.md|6-29|4.5 g^2 T^2;0.477;11/6|a published count, no read of the walk
conformance/unify/JOIN_RATE2_GATES_NOTE.md|10-10|5.252469e-4;RED|gate red
conformance/kernel_spike/SURVEY_CONTACT_RATE.md|85-99|plasma rate per temperature|read-only survey
conformance/crystal/SCHWINGER3_RESULTS.md|15-35|0.553116|1+1D
conformance/crystal/SCHWINGER4_RESULTS.md|1-92|0.9945;1.0062;0.135|1+1D
conformance/crystal/KINK0_ANOMALY0_REVIEW.md|1-80|PLASMA-0|PLASMA-0 named, never drafted
conformance/crystal/KINK0_RESULTS.md|86-88|PLASMA-0|named, not run
conformance/crystal/ANOMALY1_REVIEW.md|1-40|1/(8√x)|review of an unfrozen draft; step 2's sentence on a plasma reading is not in this file, it is KINK0_ANOMALY0_REVIEW.md:69-74
conformance/gravity/MISFITS.md|9-98|M-ELECTRIC-BASIS;M-BARE-CHARGE;M-GAUGE-UNIFORM-MOMENTUM;M-READER-LEFT-OUT;M-JOINT-NOT-MEASURED|lessons
conformance/omega/array_drive1/discover/DIAL_FIRST.md|18-69|8.9e-15;378|undriven, on the card's medium; a discovery, counts as zero
conformance/omega/DRIVE_PROGRAM1_RESULTS.md|12-24|524,288|no charge or link in it
conformance/omega/first_fill1_prefreeze/REVIEW.md|67-73|fully equilibrated|a draft's review
engine/kernel/SPEC_S1.md|9-77|64|contract
engine/kernel/S1_RESULTS.md|7-40|0.157947420952808|field-free, one frame repeated
engine/kernel/S1P_RESULTS.md|9-57|1.102;1.156|gate Q5 red
engine/kernel/SPEC_READER.md|88-88|96|contract
engine/kernel/SPEC_S2.md|9-58|Casimir|one space direction
engine/kernel/S2_RESULTS.md|13-23|-4.411638213375|one space direction
engine/kernel/S1R_RESULTS.md|8-21|0.333120;0.666510|not coupled to a moving walker
engine/kernel/S5F_RESULTS.md|7-51|12,352,826|F14, the cost, red
engine/kernel/PINS3C_SHAPE.md|7-18|c_charge6|shape file
engine/kernel/briefs/FLOW.md|1-150|i64|a brief
engine/kernel/src_relational_simd/20_encounter_simd.wat|1254-1296|fd_charge_current|an on-site Pauli sum, not the current
engine/kernel/src_contact_simd/contact.wat|13-23|pair_link|external links only
engine/SCAFFOLD.md|39-349|relaxed;referee|rule
engine/crates/holon-kernel-ref/src/kernel3.rs|1-60|Kernel3|no link or charge
engine/crates/holon-closure/src/walk3.rs|29-160|Walk3|no link or charge
engine/crates/holon-unify/src/links.rs|1-20|eliminated|1+1D
engine/crates/holon-gauge4/src/lattice.rs|102-102|gauge_transform|Euclidean, quenched
engine/crates/holon-lattice/src/lib.rs|1-36|FHP|no charge
engine/crates/ciris-sim-core/src/quantum_link.rs|1-60|Gauss|one plaquette
BUILD_MODE.md|14-110|brief|rule
FENCES.md|95-149|P17;M10|standing fences
GANTT.md|160-177|B17a;B7a;B11;B20|its B17a and B7a sentences are behind the record
CAMPAIGNS.md|1554-1554|plasma|open
STEELMAN.md|669-676|0.0205139;in thirds|no row moves from this step
PRIOR_ART.md|58-58|Cedzich|no row for gauge fields on walks or any plasma work
papers/one_walk/one_walk.tex|923-1017|conserved current;gapless transverse pole|identifications open
papers/CLAIMS.tsv|477-486|WalkCurrent|ledger`.split('\n').map(l => l.split('|'));
for (const [p, rg, need, limit] of D) {
  const what = 'evidence file', b = show(MAIN, p); if (!b) { add(p, what, 'file is on main', 'MISSING'); put(p, what, 'missing', 'no such file on main'); continue; }
  const w = work(p); add(p, what, 'file is on main', `yes, ${b.length} bytes, sha256 ${s8(sha(b))}; worktree ${w && sha(w) === sha(b) ? 'same bytes' : 'DIFFERS'}`);
  const L = b.toString().split('\n').map(l => l.replaceAll('−', '-')).map(plain); const [a, z] = rg.split('-').map(Number); const miss = [], out = [];
  for (const n of need.split(';')) { const at = L.flatMap((l, i) => l.toLowerCase().includes(n.toLowerCase()) ? [i + 1] : []); const inr = !a || at.some(x => x >= a && x <= z); add(p, what, `"${n}" stands there${a ? ` (cited ${rg})` : ''}`, at.length ? `lines ${at.slice(0, 6).join(', ')}${inr ? '' : ' (outside the cited lines)'}` : 'NOT FOUND'); if (!at.length) miss.push(n); else if (!inr) out.push(`"${n}" is at line ${at[0]}, not in ${rg}`); }
  if (miss.length) put(p, what, 'unsound', `a string the citation rests on is not in the file: ${miss.join(', ')}`, limit); else put(p, what, 'taken as generated', TAKEN, [limit, ...out].join('; '));
}

// ---------- 4. results: the stake frozen before the read ----------
const U = 'conformance/unify/', C = 'conformance/crystal/', G = 'conformance/gravity/', O = 'conformance/omega/';
const S = [
  [U + 'RCA_GAUGE_CONE1_STAKE.md', U + 'RCA_GAUGE_CONE1_RESULTS.md', U + 'rca_gauge_cone1/run_2026-12-15.out'], [U + 'LINKS1_STAKE.md', U + 'LINKS1_RESULTS.md', U + 'links1_runs'], [U + 'LORENTZ1_STAKE.md', U + 'LORENTZ1_RESULTS.md', U + 'lorentz1_runs'],
  [U + 'BEAT_SURVEY2_STAKE.md', U + 'BEAT_SURVEY2_PART1_RESULTS.md', U + 'beat_survey2/part1'], [U + 'A9A_LOCAL_STATE_STAKE_2.md', U + 'A9A_LOCAL_STATE_RESULTS.md', U + 'a9a_local_state'], [U + 'A9B_ENCOUNTER1_STAKE.md', U + 'A9B_ENCOUNTER1_RESULTS.md', U + 'a9b_encounter'],
  [C + 'SCHWINGER3_PREREG.md', C + 'SCHWINGER3_RESULTS.md', C + 'instrument/schwinger3_run.log'], [C + 'SCHWINGER4_PREREG.md', C + 'SCHWINGER4_RESULTS.md', C + 'schwinger4_rs_plant.log'],
  [G + 'WILSON1_PREREG.md', G + 'WILSON1_RESULTS.md', G + 'wilson1_run.log'], [G + 'GRAVITY_BRIDGE5_PREREG.md', G + 'BRIDGE5_RESULTS.md', G + 'bridge5_run.log'], [G + 'GRAVITY_BRIDGE6_PREREG.md', G + 'BRIDGE6_RESULTS.md', G + 'bridge6_run.log'], [G + 'CLOSURE2_PREREG.md', G + 'CLOSURE2_RESULTS.md', G + 'closure2_run.log'], [G + 'PUNCTURED_TORUS_PREREG.md', G + 'PUNCTURED_TORUS_RESULTS.md', G + 'punctured_torus_run.log'],
  [O + 'BEAT_CYCLE1_STAKE.md', O + 'BEAT_CYCLE1_RESULTS.md', O + 'BEAT_CYCLE1_RUN.txt'], [O + 'DRIVE_PROGRAM1_STAKE.md', O + 'DRIVE_PROGRAM1_RESULTS.md', O + 'drive_program1'],
];
const FREEZE = { [U + 'A9B_ENCOUNTER1_STAKE.md']: ['0b819434', '3f34b6cb'], [U + 'A9A_LOCAL_STATE_STAKE_2.md']: ['2082dcf2', '7ae40dc3'], [U + 'RCA_GAUGE_CONE1_STAKE.md']: ['f349de5c', 'cfee0519'], [C + 'SCHWINGER4_PREREG.md']: ['a0de3699', 'a56c4613'] };
const hist = (p) => (run('git', ['-C', HIST, 'log', '--format=%H', MAIN, '--', p]) || '').toString().trim().split('\n').filter(Boolean);
for (const [st, rs, log] of S) {
  const what = 'result', a = hist(st), r = hist(rs), lim = []; if (!a.length || !r.length) { add(rs, what, 'stake and results in history', `stake ${a.length}, results ${r.length} commits`); put(rs, what, 'unchecked', 'history not found'); continue; }
  const s0 = a.at(-1), r0 = r.at(-1), v = s0 === r0 ? 'NO (same commit)' : ancText(s0, r0); add(rs, what, 'stake committed before the results', `${path.basename(st)} first ${s8(s0)} -> results first ${s8(r0)}: ${v}`);
  const l0 = log && hist(log).at(-1); if (log) { add(rs, what, 'run log is kept', l0 ? `${log} first at ${s8(l0)}; stake before it: ${s0 === l0 ? 'NO (same commit)' : ancText(s0, l0)}` : `${log} NOT in history`); if (!l0) lim.push('no kept log'); } else { add(rs, what, 'run log is kept', 'none named'); lim.push('no run log found beside it'); }
  const late = a.filter(c => c !== s0 && anc(r0, c) === 0); add(rs, what, 'stake touched after the results', late.length ? late.map(s8).join(', ') : 'no'); if (late.length) lim.push(`stake file edited after the results (${late.map(s8).join(', ')}; ${delta(r0, st)?.text})`); const fz = FREEZE[st]; if (fz) add(rs, what, 'named freeze before the read', `${fz[0]} -> ${fz[1]}: ${ancText(fz[0], fz[1])}`);
  if (!process.env.NO_RUN) { const x = spawnSync('python3', ['-B', 'Audit/prereg_audit.py', st], { cwd: TREE, encoding: 'utf8' }); const o = (x.stdout + x.stderr).split('\n').filter(l => /FAIL|REFUS|error|clean|PASS|ok/i.test(l) && !/registered misfits|^\s+M-/.test(l)); add(rs, what, 'Audit/prereg_audit.py on the stake today', `exit ${x.status}: ${o.slice(0, 3).join(' / ').slice(0, 300)}`); if (x.status) lim.push("today's stake audit refuses it (no witness lines, or misfits uncited)"); }
  put(rs, what, v === 'yes' ? 'taken as generated' : 'sound with a limit', v === 'yes' ? 'stake committed before the results; numbers not re-derived' : 'the public history does not show the stake before the results', lim.join('; '));
}

// ---------- 5. instruments ----------
const K = [['kernel_contact_simd', 'a426bb25', U + 'RCA_CONTACT_TIER_RESULTS.md'], ['kernel_relational_simd', '9bbe340a', U + 'RCA_GAUGE_CONE1_RESULTS.md'], ['kernel_relational_simd', 'c6195249', U + 'RCA_GAUGE_CONE1_RESULTS_places_amend.md'], ['kernel_walkers_simd', null, U + 'RCA_N_WALKER_RESULTS.md'], ['kernel_walkers_simd', null, U + 'RCA_CAUSAL_RESULTS.md'], ['kernel_collective_simd', null, U + 'RCA_PAIR_RETURN1_RESULTS.md'], ['kernel', 'ce5ead1d', null]];
for (const [k, want, doc] of K) {
  const p = `engine/kernel/${k}.wasm`, b = show(MAIN, p), h = sha(b), ref = `${p}${doc ? ' for ' + path.basename(doc) : ''}`; const inDoc = doc ? [...new Set(show(MAIN, doc).toString().match(/\b[0-9a-f]{64}\b/g) || [])] : [];
  add(ref, 'instrument', 'digest on main', `${h} (${b.length} bytes)`); if (doc) add(ref, 'instrument', 'digests the record names', inDoc.map(s8).join(', ') || 'none in full'); const ok = want ? h.startsWith(want) : inDoc.includes(h);
  add(ref, 'instrument', 'the committed binary is the one the record used', ok ? 'yes' : `NO${want ? `: record ${want}` : ''}`);
  put(ref, 'instrument', ok ? 'sound with a limit' : 'changed', ok ? 'digest matches' : `the record used ${want || inDoc.map(s8).join(', ') || 'a binary it does not name'}; main holds ${s8(h)}`, ok ? (k === 'kernel' ? 'S1 and S2 tiers; no field that is state' : 'no Rust referee pins; float against JS') : "numbers are for the earlier pulse places; cite the amended digest and rerun");
}
if (!process.env.NO_RUN) for (const [cmd, ref, exp] of [['engine/kernel/gate2.mjs', 'gate2 (S2)', 0], ['engine/kernel/gate3.mjs', 'gate3 (S1)', 0], [U + 'rca_gauge_cone1/contact_places_amend.mjs', 'contact_places_amend', 0], [U + 'rca_gauge_cone1/run.mjs', 'rca_gauge_cone1/run.mjs', 1]]) {
  const x = spawnSync('nice', ['-n', '19', 'node', cmd], { cwd: TREE, encoding: 'utf8', timeout: 240000 }); const o = (x.stdout + '\n' + x.stderr).split('\n').filter(Boolean);
  add(cmd, 'instrument', 'run here', `exit ${x.status}; ${(o.filter(l => /green|passed|RED|FAIL|assert|expected|actual/i.test(l)).slice(-3).join(' / ') || o.at(-1) || '').slice(0, 300)}`);
  put(cmd, 'instrument', x.status === 0 ? 'sound' : 'changed', x.status === 0 ? 'ran green here on the committed binary' : 'stops at its digest pin: it names the old binary, the tree holds the amended one', x.status === 0 ? '' : 'use contact_places_amend.mjs');
}

// ---------- 6. derivations: arithmetic done again in exact fractions or closed form ----------
const near = (a, b, t) => Math.abs(a - b) <= t; const der = (ref, check, val, ok, limit, inputs) => { add(ref, 'derivation', check, `${val}: ${ok ? 'agrees' : 'DISAGREES'}`); add(ref, 'derivation', 'inputs', inputs, 'reading'); put(ref, 'derivation', ok ? 'sound with a limit' : 'unsound', ok ? 'arithmetic done again here agrees' : 'arithmetic disagrees', limit); };
{ let t = [0, 0, 0, 0], q2 = 0; for (let n = 0; n < 8; n++) for (const b of [0, 1]) { const pi = (n & 1) + (n >> 1 & 1) + (n >> 2), h = pi % 3 ? -1 : 1, Q = 3 * b + pi - 3; for (let j = 0; j < 4; j++) t[j] += h * Q ** j; q2 += Q * Q; }
  der('corner sums of h Q^p over the 16 states', 'sum h, hQ, hQ^2, hQ^3', [t[0], t[1] / 3, t[2] / 9, t[3] / 27].join(', '), t[0] === -8 && t[1] === 0 && t[2] === -12 && t[3] === 0, 'step 2\'s scratch sum, no Lean; the 28 other nodes are not in it; made after the hands were known', 'hands and charges proved (CornerHands, StraightLine.charge6); the sum itself is arithmetic');
  der('sum of Q^2 over the sixteen', 'Q^2', q2 / 9, q2 === 48, 'proved as Locks.sixteen_charge_sq', 'proved'); }
{ const z = 1 - 3 + 6 - 4, p = -3 + 1 + 6 + 4 - 8; der('handedness of the 36 nodes and of the corners alone', 'gap 0, gap pi, corners', `${z}, ${p}, ${1 - 3 - 3 + 1}`, z === 0 && p === 0, 'the node list is measured (beat_cycle1), not proved', 'measured list; corners proved'); }
{ const su2 = 2 / 3 + 2 / 6 + 14 / 12 + 14 / 6, su3 = 1 + 1 / 2 + 1 + 2, m = Math.sqrt(4.5 * 4 * Math.PI / 25.179); der('Debye count of JOIN_RATE2_CALCULATION.md', 'SU(2), SU(3), m_D/T, m_D/(pi T)', [su2, su3, m.toFixed(4), (m / Math.PI).toFixed(4)].join(', '), near(su2, 4.5, 1e-12) && near(su3, 4.5, 1e-12) && near(m, 1.499, 1e-3) && near(m / Math.PI, 0.477, 1e-3), 'leading order at a coupling where the expansion is uncontrolled', 'published count; coupling chosen by the record'); }
{ const a = 0.214360 / 0.215548, b = 0.342937 / 0.340834, j = (show(MAIN, C + 'schwinger4_rs_analysis.json') || '').toString(); const held = ['0.214359', '0.342936'].map(x => j.includes(x)); der('SCHWINGER-4 ratios from its printed rates', 'rate over banked mass, two columns', `${a.toFixed(4)}, ${b.toFixed(4)}; the two fitted rates in schwinger4_rs_analysis.json: ${held.join(', ')}`, near(a, 0.9945, 6e-5) && near(b, 1.0062, 6e-5), '1+1D vacuum', 'measured (run files)'); }
{ // plasma known answers: Z(z) = i sqrt(pi) w(z), w by its power series
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; const ga = [1, 0]; const gam = [NaN]; { gam[1] = Math.sqrt(Math.PI); gam[2] = 1; for (let n = 3; n < 260; n++) gam[n] = (n / 2 - 1) * gam[n - 2]; } // gam[n] = Gamma(n/2)
  const Z = (z) => { let t = [1, 0], s = [0, 0]; for (let n = 0; n < 200; n++) { s = [s[0] + t[0] / gam[n + 2], s[1] + t[1] / gam[n + 2]]; t = mul(t, [-z[1], z[0]]); } return mul([0, Math.sqrt(Math.PI)], s); };
  const res = (k, w) => { const z = [w[0] / (Math.SQRT2 * k), w[1] / (Math.SQRT2 * k)], x = mul(z, Z(z)); return Math.hypot(1 + (1 + x[0]) / k ** 2, x[1] / k ** 2); };
  const r = [[0.5, [1.4156619, -0.1533595]], [0.4, [1.2850570, -0.0661280]], [0.3, [1.1598465, -0.0126204]]].map(([k, w]) => res(k, w)); der('Landau roots at k lambda_D = 0.5, 0.4, 0.3', 'dispersion function at the quoted roots', r.map(x => x.toExponential(1)).join(', '), r.every(x => x < 5e-5), 'linear, collisionless, Maxwellian', 'textbook relation, from memory');
  const k = 1.25, s1 = 0.02 / Math.SQRT2, A = 12, g = 0.0278371, z = [0, g / (Math.SQRT2 * k * s1)], x = mul(z, Z(z))[0], v = k * k + g * g + 1 - A * (1 + x); der('Weibel growth 0.0278371 at the GEMPIC parameters', 'dispersion function at the quoted root', v.toExponential(1), Math.abs(v) < 1e-3, 'bi-Maxwellian, linear; 0.02784 is a search summary, the paper not opened', 'textbook relation, from memory');
  const f = (a) => -(a * a + .5) + Math.sqrt((a * a + .5) ** 2 - (a ** 4 - a * a)); const m = Math.sqrt(3 / 8); der('two-stream fastest growth', 'growth at sqrt(3/8), and beside it', `${Math.sqrt(f(m)).toFixed(6)}`, near(Math.sqrt(f(m)), 1 / (2 * Math.SQRT2), 1e-12) && f(m) > f(m + 1e-3) && f(m) > f(m - 1e-3), 'cold beams, each at half omega_p^2', 'textbook relation, from memory'); }

// ---------- 7. named from outside ----------
for (const r of ['published plasma, quantum-walk gauge and chiral-plasma papers of step 2 (about 35 works)', 'N. Craig, arXiv:2612.33953']) { add(r, 'evidence file', 'source opened', 'no: arxiv.org and crossref are refused by this session\'s network', 'reading'); put(r, 'evidence file', 'unchecked', 'taken from search summaries; no source opened here', 'open the paper before a number of it becomes a gate or a credit'); }

const H = 'ref\twhat\tcheck\tby\tresult\tstanding\twhy\tlimit'; const cl = (s) => String(s ?? '').replace(/[\t\n]+/g, ' ');
const out = [H, ...rows.map(r => [r.ref, r.what, r.check, r.by, r.result, '', '', ''].map(cl).join('\t')), ...stand.map(s => [s.ref, s.what, 'STANDING', 'code and reading', '', s.standing, s.why, s.limit].map(cl).join('\t'))];
fs.writeFileSync(`${HERE}/SOUNDNESS.tsv`, out.join('\n') + '\n');
const n = {}; for (const s of stand) n[s.standing] = (n[s.standing] || 0) + 1; console.log(rows.length, 'checks,', stand.length, 'items', JSON.stringify(n));
