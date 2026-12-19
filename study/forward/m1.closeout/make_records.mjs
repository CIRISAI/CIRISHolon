#!/usr/bin/env node
// M1 close-out: write the ciris/study/0 records of the replay (F9), the proof audit (M1) and the chain ledger (F10a)
// from the committed results: conformance/m1/MANIFEST.tsv, conformance/m1/replay_results.tsv,
// conformance/m1/LEAN_NAMES.tsv, conformance/m1/CHAIN_LEDGER.md, and the notes in NOTES below.
// Usage: node study/forward/m1.closeout/make_records.mjs   (writes records/ and evidence/ beside this file)
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import crypto from 'node:crypto';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..', '..');
const AUTHOR = 'CIRISHolon M1 close-out, Claude Opus 5.5';
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, p))).digest('hex');
const usedFiles = new Set();
const fileRef = (p, how, role = 'run') => { usedFiles.add(p); return { role, ref: { file: { alg: 'sha-256', value: sha(p) }, at: p }, how }; };
const tsv = (p) => {
  const ls = fs.readFileSync(path.join(root, p), 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
  const h = ls[0].split('\t');
  return ls.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [h[i], v])));
};
const recId = (s) => s.toLowerCase().replace(/[^a-z0-9.]+/g, '_').replace(/_+/g, '_').replace(/\._|_\./g, '.');
const meta = JSON.parse(fs.readFileSync(path.join(here, 'run_meta.json.txt'), 'utf8'));
// Per line: what a difference from the record consists of, read by hand from the diffs (REPLAY_RESULTS.md).
const NOTES = JSON.parse(fs.readFileSync(path.join(here, 'notes.json.txt'), 'utf8'));

const recDir = path.join(here, 'records');
fs.rmSync(recDir, { recursive: true, force: true });
fs.mkdirSync(recDir, { recursive: true });
const write = (r) => fs.writeFileSync(path.join(recDir, `${r.id}.json`), JSON.stringify(r, null, 2) + '\n');
const base = (type, id) => ({ spec: 'ciris/study/0', type, id, author: AUTHOR });

const man = tsv('conformance/m1/MANIFEST.tsv');
const res = tsv('conformance/m1/replay_results.tsv');
const RES = 'conformance/m1/replay_results.tsv';
const PEQ = Object.fromEntries(tsv('conformance/m1/PASS_EQUALITY.tsv').map((r) => [r.id, r.passes]));
const RR = 'conformance/m1/REPLAY_RESULTS.md';
let n = 0;
for (const m of man) {
  const a = res.find((r) => r.id === m.id && r.pass === '1');
  const b = res.find((r) => r.id === m.id && r.pass === '2');
  if (!a || a.ran === 'n/a') continue;
  const id = `m1.closeout.replay.${recId(m.id)}`;
  const st = base('statement', id);
  const ran = a.ran === 'yes' && b && b.ran === 'yes';
  const eqB = ran && a.log_sha256 === b.log_sha256;
  const eq = eqB || (ran && PEQ[m.id] === 'equal apart from elapsed times');
  const recTxt = m.record === '-' ? 'no record exists, so the digits the paper or its source quotes decide'
    : a.record_cmp === 'equal' ? `the log equals the committed record ${m.record} byte for byte`
    : /elapsed/.test(a.record_cmp) ? `the log equals the committed record ${m.record} once the elapsed-time fields are removed`
    : `the log differs from the committed record ${m.record}`;
  const qTxt = a.quoted_total === '0' ? '' : a.quoted_found === a.quoted_total ? `; all ${a.quoted_total} quoted strings are in the output`
    : `; ${a.quoted_found} of ${a.quoted_total} quoted strings are in the output, missing: ${a.missing}`;
  st.held = 'asserted'; st.kind = 'fact'; st.field = 'nature';
  st.found = meta.found;
  if (ran) {
    st.says = `${m.id} (${m.computes}) ran twice on this Mac; the two logs are ${eqB ? 'byte-equal, sha256 ' + a.log_sha256.slice(0, 16) : eq ? 'equal once their elapsed-time fields are removed' : 'NOT equal'}; ${recTxt}${qTxt}.` + (NOTES[m.id] ? ` ${NOTES[m.id]}` : '');
  } else {
    st.says = `${m.id} (${m.computes}) was not run here: ${a.ran.replace(/^no: /, '')}.`;
  }
  st.about = { what: 'instrument', name: `${m.source_files} (manifest line ${m.id}, tier ${m.tier})` };
  st.when = `${meta.machine}; ${/\$PY/.test(m.command) ? meta.python : meta.rust}; command \`${m.command}\` in a fresh work folder, nice -n 19, passes 1 and 2 one after the other; ${meta.dates}. Written by one agent from the files named in its grounds, with no second reader.`;
  st.strength = 'measured';
  st.grounds = [fileRef(RES, 'replay.sh results: one row per line and pass (exit, seconds, log sha256, comparison with the record, quoted strings found)'),
    fileRef(RR, 'the results table and the plain list of what did not reproduce', 'source'), fileRef('conformance/m1/PASS_EQUALITY.tsv', 'pass 1 against pass 2, byte for byte or apart from elapsed times')];
  if (m.record !== '-') st.grounds.push(fileRef(m.record, 'the committed record the log is compared with', 'source'));
  st.grounds.push(fileRef('conformance/m1/MANIFEST.tsv', `manifest line ${m.id}: what it computes, where the paper cites it (${m.cites}), the command and the quoted strings`, 'source'));
  st.wrong_if = ran ? `a third pass on this Mac gives a log ${eqB ? 'whose sha256 is not ' + a.log_sha256.slice(0, 16) + '...' : 'that differs from pass 1 beyond its elapsed-time fields'}, or the comparison with ${m.record === '-' ? 'the quoted strings' : m.record} comes out otherwise.` : 'a run of the line on this Mac, as listed, finishes within the hour.';
  if (ran) {
    st.numbers = [{ name: eqB ? 'passes with a log byte-equal to pass 1' : 'passes with a log equal to pass 1 apart from elapsed times', value: eq ? '2' : '1', unit: 'passes', out_of: '2' }];
    if (a.quoted_total !== '0' && a.quoted_total !== '-') st.numbers.push({ name: 'quoted strings found', value: a.quoted_found, unit: 'strings', out_of: a.quoted_total });
    if (a.seconds !== '-') st.numbers.push({ name: 'seconds, pass 1', value: a.seconds, unit: 's' });
  }
  write(st);
  const recordSame = a.record_cmp === 'equal' || /elapsed/.test(a.record_cmp);
  const reproduced = ran && eq && a.quoted_found === a.quoted_total;
  write({ ...base('use', `${id}.use.f9`), statement: { record: id }, task: 'CIRISHolon GANTT F9',
    method: { missing: 'no signed method yet' }, role: reproduced ? 'test' : 'limit',
    why: `F9's first run in M1's scope (REPLAY-M4-0 read for papers I to III): a computation paper ${m.paper} cites, rerun twice with the logs compared byte for byte and with its record. ${!ran ? 'It was not run; REPLAY_RESULTS.md says why.' : reproduced ? (recordSame ? 'It reproduces, its record included.' : m.record === '-' ? 'It reproduces the digits quoted (no record to compare bytes with).' : 'It reproduces the digits quoted and every verdict; its log differs from the record in floating-point digits, as REPLAY_RESULTS.md lists.') : 'A quoted number does not reproduce here; REPLAY_RESULTS.md says which.'}` });
  n++;
}


// III-rate: what kind of difference it is (REPLAY_RESULTS.md; the diagnostic was handed to the iii-rate agent).
write({ ...base('statement', 'm1.closeout.iii_rate.sine'), held: 'asserted', kind: 'fact', field: 'nature', found: '2026-12-19T01:10:00-06:00',
  says: 'III-rate\'s read at L = 12 depends on the platform\'s sine at the level of one ulp: macOS libm gives 1184 of 1296 modes (largest zero class 6.863e-13), the libm crate 0.2.16, wasm32-wasip1 under node and a correctly rounded sine each give 1289 of 1296 (4.580e-13), the record 1296 of 1296 (3.248e-13); switching only sin changes the count, and the platform and the libm crate differ at three arguments by one ulp each, two of which (sin(2.75 pi), sin(6.25 pi)) move 105 modes across the zero bar 3.543e-13.',
  about: { what: 'instrument', name: 'MOVING-READ-1 read-a at L = 12 (moving_read1.rs, moving_read.rs, held_reads.rs) under four arithmetics' },
  when: `${meta.machine}; a diagnostic outside the repository (arith.sh, handed to the iii-rate agent): the repository's three instrument files copied to a work folder, every sin, cos, exp, ln, atan2 and powf routed through a switch between the platform libm and the libm crate, MR1_PHI = 3.543173e-15; rustc 1.95.0, node v26 WASI for the wasm32-wasip1 build; 2026-12-19. The record names no machine; glibc was not available here. Written by one agent, no second reader.`,
  strength: 'measured',
  grounds: [fileRef('conformance/m1/REPLAY_RESULTS.md', 'section III-rate does not reproduce on arm64 macOS: the per-function switch, the three arguments and the four counts'), fileRef('conformance/omega/moving_read1_runs/read-a_L12.txt', 'the record', 'source')],
  wrong_if: 'the diagnostic rerun here gives other counts, or the macOS build with only sin from the libm crate gives other than 1289.',
  numbers: [{ name: 'modes (Gamma, 0, 0), macOS libm', value: '1184', unit: 'modes', out_of: '1296' }, { name: 'modes (Gamma, 0, 0), libm crate, wasm32-wasip1, correctly rounded sine', value: '1289', unit: 'modes', out_of: '1296' }, { name: 'modes (Gamma, 0, 0), the record', value: '1296', unit: 'modes', out_of: '1296' }, { name: 'largest zero class over the four arithmetics, in units of 1e-13', value: '6.863', unit: '1e-13' }] });
write({ ...base('use', 'm1.closeout.iii_rate.sine.use.f9'), statement: { record: 'm1.closeout.iii_rate.sine' }, task: 'CIRISHolon GANTT F9', method: { missing: 'no signed method yet' }, role: 'limit',
  why: 'F9 asks byte-equal logs from a digest-pinned instrument; III-rate\'s count rests on a bar that one ulp of the platform\'s sine crosses, so its replay is pinned to an arithmetic, and a Linux replay is owed.' });
write({ ...base('statement', 'm1.closeout.iii_rate.bar'), held: 'asserted', kind: 'conclusion', field: 'method', found: '2026-12-19T01:10:00-06:00',
  says: 'AS1 (iii)\'s zero bar, 100 phi with phi the largest residual of G0\'s two- and three-component checks at L = 16 and 32 (MOVING_READ1_STAKE.md:318-319, ruling 2), does not bound the read\'s own rounding across platforms: the zero-class residues reach 6.9e-13 over four arithmetics and one ulp in one sine moves them by up to 4.8e-13, both above 3.543e-13; the main rate 0.1195 stands eleven orders above every residue.',
  about: { what: 'method', name: 'the zero bar of MOVING-READ-1 AS1 (iii), taken over by KEYSTONE-1' },
  when: 'Read from the stake, its rulings and KEYSTONE-1\'s stake and amendment 1, against the per-mode residues of arith.sh, 2026-12-19. Nothing amended. Written by one agent, no second reader.',
  strength: 'measured',
  grounds: [{ role: 'rests_on', ref: { record: 'm1.closeout.iii_rate.sine' }, how: 'the residues on four arithmetics' }, fileRef('conformance/omega/MOVING_READ1_STAKE.md', 'lines 318-319: the floor and the bars', 'source'), fileRef('conformance/omega/MOVING_READ1_RULINGS.md', 'ruling 2: the floor as implemented', 'source'), fileRef('conformance/m1/REPLAY_RESULTS.md', 'section III-rate does not reproduce on arm64 macOS', 'source')],
  wrong_if: 'an IEEE-conforming arithmetic in which the read\'s zero classes stay under 100 phi on every mode is shown to be the only one the stake admits, or an error theorem for the read bounds them under 3.543e-13.' });
write({ ...base('use', 'm1.closeout.iii_rate.bar.use.f9'), statement: { record: 'm1.closeout.iii_rate.bar' }, task: 'CIRISHolon GANTT F9', method: { missing: 'no signed method yet' }, role: 'limit',
  why: 'F9 asks every M-number as an enclosure with every error term named; this bar names none for the read\'s arithmetic.' });

// The proof audit: one statement per paper.
const names = tsv('conformance/m1/LEAN_NAMES.tsv');
const claims = fs.readFileSync(path.join(root, 'papers/CLAIMS.tsv'), 'utf8').split('\n').filter((l) => /^[^#]/.test(l)).map((l) => l.split('\t'));
for (const p of ['I', 'II', 'III']) {
  const rows = claims.filter((c) => (c[1] || '').startsWith(`papers/${p}.md`));
  const cited = new Set(rows.flatMap((c) => (c[5] || '').split(',').map((s) => s.trim()).filter((s) => /\./.test(s) && !/\.md$/.test(s))));
  const ns = names.filter((x) => cited.has(x.name));
  const ok = ns.filter((x) => x.declared_at && x.in_root_closure === 'yes' && x.built === 'yes' && ['propext, Classical.choice, Quot.sound', 'propext, Quot.sound', 'propext', 'none'].includes(x.axioms));
  const none = rows.filter((c) => c[5] === '-' ).map((c) => c[0]);
  const id = `m1.closeout.proofs.paper_${p.toLowerCase()}`;
  write({ ...base('statement', id), held: 'asserted', kind: 'fact', field: 'nature', found: meta.leanFound,
    says: `Every Lean name the ledger cites for paper ${p} (${ns.length} names) is declared in lean/CIRISHolon, sits in the root's import closure, builds here, and depends on no axiom beyond propext, Classical.choice and Quot.sound (no sorryAx): ${ok.length} of ${ns.length}.${none.length ? ` Rows of paper ${p} with no Lean statement: ${none.join(', ')}.` : ''}`,
    about: { what: 'record', name: `papers/CLAIMS.tsv rows of paper ${p} and their Lean names` },
    when: `${meta.machine}; Lean 4.14.0, the pinned Mathlib prebuilt; \`conformance/m1/lean_check.sh\`: one \`lake build\` of the cited modules (Periods compiled here, the other seven replayed from their builds) and one \`lake env lean\` of #check and #print axioms; ${meta.leanFound}. The whole library also built on this Mac on 2026-12-19 and in CI's Lean job at b8779ad7, as stated on record.`,
    strength: 'measured',
    grounds: [fileRef('conformance/m1/LEAN_NAMES.tsv', 'name, module, file:line, in the root closure, axioms printed'), fileRef('conformance/m1/LEAN_CHECK.log', 'the build and the axioms log', 'run')],
    wrong_if: 'a cited name fails to resolve, leaves the root closure, fails to build or prints sorryAx or another axiom.',
    numbers: [{ name: 'cited names that resolve, build and use only the standard axioms', value: String(ok.length), unit: 'names', out_of: String(ns.length) }] });
  write({ ...base('use', `${id}.use.m1`), statement: { record: id }, task: 'CIRISHolon GANTT M1 (evidence required: audit the proofs; no task ID carries it)',
    method: { missing: 'no signed method yet' }, role: 'test', why: `M1 asks that the proofs paper ${p} cites be audited; this is the mechanical part of the audit (resolve, import, build, axioms), not a reading of whether each theorem says what its row claims.` });
}

// F10a
const cl = fs.readFileSync(path.join(root, 'conformance/m1/CHAIN_LEDGER.md'), 'utf8');
const diffs = (cl.match(/## Differences from the page \((\d+)\)/) || [])[1];
const F = [
  ['m1.closeout.f10a.counts', 'The ledger generated by code from the Lean sources (tools/ledger/ledger.mjs) gives the seven chain entry points 77 binder hypotheses (58 distinct): contact_end_to_end 16, end_to_end_forced 0, end_to_end_ruled 7, end_to_end 33, link_gauge_group 0, short_chain 11, rca_end_to_end 10, equal to the hand audit END_TO_END_AUDIT_M4.md at every entry point.', [{ name: 'entry points whose count equals the hand audit', value: '7', unit: 'entry points', out_of: '7' }, { name: 'binder hypotheses', value: '77', unit: 'hypotheses' }]],
  ['m1.closeout.f10a.owed_fields', "The structure Owed has 4 Prop fields in the code (weak_light, m1_link, share_range, last_write_whole); END_TO_END.md counts 3 carried by Owed m e, and share_range (EndToEnd.lean:478) is on no row of the page. The audit's 7 owed is a verdict on rows, not a count of binders.", [{ name: 'Prop fields of Owed', value: '4', unit: 'fields' }, { name: 'the page\'s count carried by Owed', value: '3', unit: 'rows' }]],
  ['m1.closeout.f10a.differences', `Against END_TO_END.md the generated ledger finds ${diffs} differences: 32 hypotheses in the code on no row of the page (Measured.rhoQ_pos, Owed.share_range, short_chain's four Rows values, and the 26 of rca_end_to_end and contact_end_to_end), three field names on the page absent from the code (Owed.electron_kept, Owed.nu_rule, Measured.m1, each in a history paragraph), and three entry points that are no witness line of the page.`, [{ name: 'differences from the page', value: diffs, unit: 'differences' }]],
];
for (const [id, says, numbers] of F) {
  write({ ...base('statement', id), held: 'asserted', kind: 'fact', field: 'nature', found: meta.ledgerFound, says,
    about: { what: 'record', name: 'conformance/unify/END_TO_END.md against lean/CIRISHolon/*.lean' },
    when: `tools/ledger/ledger.mjs at the commit that adds it, reading the sources as text (no Lean run); ${meta.ledgerFound}. Written by one agent, no second reader.`,
    strength: 'measured',
    grounds: [fileRef('conformance/m1/CHAIN_LEDGER.tsv', 'the generated ledger'), fileRef('conformance/m1/CHAIN_LEDGER.md', 'counts and every difference', 'source'), fileRef('tools/ledger/ledger.mjs', 'the generator', 'source'), fileRef('conformance/unify/END_TO_END_AUDIT_M4.md', 'the hand audit compared', 'source')],
    wrong_if: 'the generator, rerun on the same tree, gives other counts, or Lean itself (a binder listing by metaprogram) shows a binder or field the text parse missed.',
    numbers });
  write({ ...base('use', `${id}.use.f10a`), statement: { record: id }, task: 'CIRISHolon GANTT F10a', method: { missing: 'no signed method yet' }, role: 'test',
    why: 'F10a asks the ledger of every binder of every chain entry point generated by code and diffed against END_TO_END.md.' });
}
write({ ...base('statement', 'm1.closeout.f10a.plant'), held: 'asserted', kind: 'fact', field: 'method', found: meta.ledgerFound,
  says: 'The ledger generator convicts its plants: with a binder (hplant : (7 : ℕ) = 7) added to end_to_end and a field planted_field added to Owed, in memory, both show as differences and end_to_end\'s count goes from 33 to 35.',
  about: { what: 'instrument', name: 'tools/ledger/ledger.mjs --self-test' }, when: `${meta.ledgerFound}; node, the tree at the commit that adds the generator.`, strength: 'measured',
  grounds: [fileRef('conformance/m1/CHAIN_LEDGER.md', 'section Self-test: the output of node tools/ledger/ledger.mjs --self-test and its exit 0', 'run'), fileRef('tools/ledger/ledger.mjs', 'selfTest()', 'source')],
  wrong_if: 'node tools/ledger/ledger.mjs --self-test exits other than 0.', numbers: [{ name: 'plants convicted', value: '2', unit: 'plants', out_of: '2' }] });
write({ ...base('use', 'm1.closeout.f10a.plant.use.f10a'), statement: { record: 'm1.closeout.f10a.plant' }, task: 'CIRISHolon GANTT F10a', method: { missing: 'no signed method yet' }, role: 'test',
  why: 'A planted extra binder must show up as a difference (the lead\'s brief for F10a).' });
// every file a record names, copied beside the records so the checker holds it (same bytes, same digest)
const evDir = path.join(here, 'evidence');
fs.rmSync(evDir, { recursive: true, force: true });
fs.mkdirSync(evDir, { recursive: true });
for (const p of [...usedFiles].sort()) fs.copyFileSync(path.join(root, p), path.join(evDir, p.replace(/\//g, '__')));
console.log(`evidence files: ${usedFiles.size}`);
console.log(`records written: ${fs.readdirSync(recDir).length} (${n} replay statements)`);
