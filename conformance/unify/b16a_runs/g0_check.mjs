#!/usr/bin/env node
// B16a CONE-WITHIN, gate G0: the exact spine untouched.
// (1) ContactEndToEnd.lean, FinalThree.lean, RelationalEndToEnd.lean are the same blobs as origin/main fd430a56.
// (2) lean/Audit/AxiomAudit.lean (or the file given by --audit) differs from fd430a56's by added lines only:
//     the diff has 0 removed lines, and the lines naming planted_gap and assert_namespace_clean CIRISHolon are there.
// Usage (from the repository root): node conformance/unify/b16a_runs/g0_check.mjs [--audit <file>]
// Exit 0 when G0 holds, 1 when it fails. The plant: --audit plants/G0_AxiomAudit_no_planted_gap.lean.txt must exit 1.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const BASE = 'fd430a5648037040700b8c19ed79640cc2976e0a';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const auditPath = arg('--audit', join(root, 'lean/Audit/AxiomAudit.lean'));
const git = (...a) => execFileSync('git', ['-C', root, ...a], { encoding: 'utf8', maxBuffer: 1 << 26 });
let fail = 0;

for (const f of ['ContactEndToEnd', 'FinalThree', 'RelationalEndToEnd']) {
  const p = `lean/CIRISHolon/${f}.lean`;
  const want = git('rev-parse', `${BASE}:${p}`).trim();
  const got = git('hash-object', join(root, p)).trim();
  const same = want === got;
  if (!same) fail++;
  console.log(`${p}: base ${want} tree ${got} ${same ? 'same' : 'DIFFERS'}`);
}

// the audit file against the base, by git diff --no-index on two plain files
const dir = mkdtempSync(join(tmpdir(), 'g0-'));
const basePath = join(dir, 'base.lean');
writeFileSync(basePath, git('show', `${BASE}:lean/Audit/AxiomAudit.lean`));
let numstat = '';
try { numstat = execFileSync('git', ['diff', '--no-index', '--numstat', basePath, auditPath], { encoding: 'utf8' }); }
catch (e) { numstat = e.stdout; } // exit 1 means "differs"
const [added, removed] = numstat.trim() ? numstat.trim().split(/\s+/).map(Number) : [0, 0];
console.log(`${auditPath.replace(root + '/', '')}: ${added} added, ${removed} removed against ${BASE.slice(0, 8)}`);
if (removed !== 0) fail++;
const audit = readFileSync(auditPath, 'utf8');
const base = readFileSync(basePath, 'utf8');
for (const key of ['planted_gap', 'assert_namespace_clean CIRISHolon']) {
  const bl = base.split('\n').filter((l) => l.includes(key));
  const al = new Set(audit.split('\n').filter((l) => l.includes(key)));
  const kept = bl.filter((l) => al.has(l)).length;
  console.log(`lines naming "${key}": ${bl.length} in base, ${kept} of them kept unchanged`);
  if (kept !== bl.length || bl.length === 0) fail++;
}
console.log(`G0: ${fail === 0 ? 'holds' : `FAILS (${fail} fault(s))`}`);
process.exit(fail === 0 ? 0 : 1);
