#!/usr/bin/env node
// READ-1 G-INV: the inventory grep gate (stake `conformance/omega/READ1_STAKE.md`, section 3 and gate G-INV; plants 01 and 02).
// No dependencies. Runs `grep -rn -E` over engine/ for the read-site signatures of the stake, drops the allowlist, reads the file column of section 3's table
// from the stake document itself (so the table and the tool cannot drift) and asserts that the two sets are equal. Exit 0 only on equality.
//
// Usage: node tools/read1_inventory.mjs [--root DIR] [--stake FILE] [--plant 01|02] [--ruling1] [--quiet]
//   --root     the repository root (default: the parent of this script's directory); the grep runs over <root>/engine
//   --plant 01 a stub file containing `(-h).exp()` placed under engine/ outside the table (virtual: never written to disk)
//   --plant 02 the dial3.rs row removed from the table
//   --ruling1  the signatures and table rows of RULING1 (see conformance/omega/READ1_CODE_NOTES.md), off by default: the stake's own signatures and table
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, dflt) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : dflt;
};
const root = resolve(opt('--root', join(here, '..')));
const stakePath = resolve(opt('--stake', join(root, 'conformance/omega/READ1_STAKE.md')));
const plant = opt('--plant', '');
const ruling1 = args.includes('--ruling1');
const quiet = args.includes('--quiet');

// the signatures of stake section 3 (G-INV), as ERE
const SIGNATURES = [
  '\\(-h\\)\\.exp\\(\\)',
  '\\(-h \\* ',
  '\\(1\\.0 - 0\\.5 \\* h\\)',
  'fn read_matrix',
  'fn read_vec',
  'fn beat_matrix',
  'fn persists',
  'fn rop',
  '-kap',
  'exp\\(-kappa',
  'kappa \\* h',
  'COIN_A',
  'read1r',
];
// RULING1 (off by default): signatures that reach the three table files the stake's signatures do not
const RULING1_SIGNATURES = ['\\(-lam \\* h\\)\\.exp_m1\\(\\)', 'read then travel', '\\$exact_step'];
// RULING1 table rows: the four files the stake's signatures reach that the table does not list
const RULING1_TABLE = ['holon-closure/tests/walk.rs', 'holon-baryo/tests/repro.rs', 'holon-kernel-ref/examples/pin1r.rs', 'holon-kernel-ref/src/lib.rs'];

// the allowlist: the non-reads of section 3, by file, and the instrument's own files (which name read-site signatures in their own code)
const ALLOW = [
  /(^|\/)ciris-sim-core\/src\/quantum_link\.rs$/,
  /(^|\/)holon-unify\/tests\/lorentz[^/]*\.rs$/,
  /(^|\/)holon\/src\/lib\.rs$/,
  /(^|\/)holon-lens\/.*traj2[^/]*\.rs$/,
  /(^|\/)closure\.rs$/,
  /(^|\/)holon-closure\/src\/read\.rs$/,
  /(^|\/)holon-closure\/examples\/read1\.rs$/,
  /(^|\/)holon-closure\/examples\/read1\/[^/]*\.rs$/,
];

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    if (name === 'target' || name === 'node_modules' || name === '.git') continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith('.rs') || name.endsWith('.wat')) out.push(p);
  }
  return out;
}

const engine = join(root, 'engine');
const allFiles = walk(engine, []).map((p) => relative(root, p));

// --- the grep ---
const sigs = SIGNATURES.concat(ruling1 ? RULING1_SIGNATURES : []);
const hits = new Map(); // file -> [signature:line ...]
for (const sig of sigs) {
  const r = spawnSync('grep', ['-rn', '-E', '-e', sig, engine, '--include=*.rs', '--include=*.wat', '--exclude-dir=target'], { encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status === 2 || r.error) {
    console.log(`GATE G-INV FAIL grep could not run for ${sig}: ${r.error ? r.error.message : r.stderr} (bar exact set equality)`);
    process.exit(1);
  }
  for (const line of (r.stdout || '').split('\n')) {
    if (!line) continue;
    const m = line.match(/^(.*?):(\d+):/);
    if (!m) continue;
    const f = relative(root, m[1]);
    if (!hits.has(f)) hits.set(f, []);
    hits.get(f).push(`${m[2]}`);
  }
}
if (plant === '01') {
  // plant 01: a stub file with the signature `(-h).exp()` outside the table
  hits.set('engine/crates/read1_stub/src/stub.rs', ['1']);
  allFiles.push('engine/crates/read1_stub/src/stub.rs');
}
const found = [...hits.keys()].filter((f) => !ALLOW.some((re) => re.test(f))).sort();

// --- the table ---
const stake = readFileSync(stakePath, 'utf8').split('\n');
const rows = [];
let inTable = false;
for (const line of stake) {
  if (/^\|\s*id\s*\|\s*file and line\s*\|/.test(line)) {
    inTable = true;
    continue;
  }
  if (inTable) {
    if (!line.startsWith('|')) break;
    const cells = line.split('|').map((c) => c.trim());
    // cells[0] is '' before the first pipe
    if (/^R\d+[a-z]?$/.test(cells[1] || '')) rows.push({ id: cells[1], files: cells[2] || '' });
  }
}
if (rows.length === 0) {
  console.log('GATE G-INV FAIL the table of stake section 3 was not found in ' + stakePath + ' (bar exact set equality)');
  process.exit(1);
}
const tokens = [];
for (const r of rows) {
  let prev = ''; // the last path-qualified token of the row: a bare file name in the same cell means the file next to it
  for (const m of r.files.matchAll(/`([^`]+?\.(?:rs|wat))(?::[0-9,\-]+)?`/g)) {
    if (plant === '02' && /(^|\/)dial3\.rs$/.test(m[1])) continue; // plant 02: the dial3.rs row removed from the table
    tokens.push({ id: r.id, tok: m[1], prev });
    if (m[1].includes('/')) prev = m[1];
  }
}
if (ruling1) for (const t of RULING1_TABLE) tokens.push({ id: 'RULING1', tok: t });

// resolve each table token to the file(s) it names under engine/
const foundSet = new Set(found);
const tableFiles = new Set();
const unresolved = [];
const ambiguous = [];
for (const { id, tok, prev } of tokens) {
  let cands = allFiles.filter((f) => f === tok || f.endsWith('/' + tok));
  if (cands.length > 1 && prev) {
    const pd = allFiles.filter((f) => f === prev || f.endsWith('/' + prev))[0];
    if (pd) {
      const dir = pd.slice(0, pd.lastIndexOf('/') + 1);
      const same = cands.filter((c) => c.startsWith(dir));
      if (same.length === 1) cands = same;
    }
  }
  if (cands.length === 0) {
    unresolved.push(`${id}: ${tok}`);
    continue;
  }
  let pick = cands;
  if (cands.length > 1) {
    const inFound = cands.filter((c) => foundSet.has(c));
    pick = inFound.length === 1 ? inFound : cands;
  }
  if (pick.length > 1) {
    ambiguous.push(`${id}: ${tok} -> ${pick.join(' | ')}`);
    for (const p of pick) tableFiles.add(p);
  } else tableFiles.add(pick[0]);
}
const table = [...tableFiles].sort();

const onlyGrep = found.filter((f) => !tableFiles.has(f));
const onlyTable = table.filter((f) => !foundSet.has(f));
const ok = onlyGrep.length === 0 && onlyTable.length === 0 && unresolved.length === 0 && ambiguous.length === 0;

if (!quiet) {
  console.log(`G-INV signatures: ${sigs.length}; allowlist entries: ${ALLOW.length}${plant ? '; plant ' + plant : ''}${ruling1 ? '; RULING1 signatures and rows' : ''}`);
  console.log(`G-INV set from grep (${found.length}):`);
  for (const f of found) console.log(`  ${f}  [lines ${[...new Set(hits.get(f))].join(',')}]`);
  console.log(`G-INV set from the table (${table.length}) (rows ${rows.map((r) => r.id).join(' ')}):`);
  for (const f of table) console.log(`  ${f}`);
  for (const f of onlyGrep) console.log(`G-INV in the grep, not in the table: ${f}`);
  for (const f of onlyTable) console.log(`G-INV in the table, no grep hit: ${f}`);
  for (const u of unresolved) console.log(`G-INV table token with no file under engine/: ${u}`);
  for (const a of ambiguous) console.log(`G-INV ambiguous table token: ${a}`);
}
console.log(
  `GATE G-INV ${ok ? 'PASS' : 'FAIL'} grep ${found.length} files, table ${table.length} files, only-grep ${onlyGrep.length}, only-table ${onlyTable.length}, unresolved ${unresolved.length}, ambiguous ${ambiguous.length} (bar exact set equality)`,
);
process.exit(ok ? 0 : 1);
