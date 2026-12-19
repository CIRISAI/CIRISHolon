// G6 JOINT of conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen at 2082dcf2), section 7:
// "The report carries the whole table of section 5, both Q1 columns. No entry may be blank, and the reader axis must
// change at least one entry. Plant P-N: a report with the walker (a) column copied from the none column. G6 must
// refuse it."
// This check reads the table under the heading "## The joint table" of the results file, and the proved values of
// table_fine, table_walk, table_readingB as text from lean/CIRISHolon/LocalState.lean (no build). It refuses a report
// with a blank entry, a missing row, a reader axis that changes no entry, or an entry that differs from Lean.
// Usage (from the repository root): node conformance/unify/a9a_local_state/read/g6_check.mjs <results.md> [--plant]
// --plant runs the check on P-N: the same report with each walker (a) entry replaced by the none entry of its row.
import { readFileSync } from 'node:fs';

const [, , reportPath, flag] = process.argv;
const lean = readFileSync('lean/CIRISHolon/LocalState.lean', 'utf8').replace(/\s+/g, ' ');
const report = readFileSync(reportPath, 'utf8');

// Lean: every triple (labelled, multiset, exclusion) by reader, cell (sites), words.
const readerOf = { 'none': 'none', '(some .perSite)': 'site', '(some .perWalker)': 'walker (a)' };
const leanVals = new Map();
const re = /\(jointCount \.labelled (none|\(some \.perSite\)|\(some \.perWalker\)) (\d) \[([\d, ]+)\], jointCount \.multiset \S+(?: \S+)? \d \[[\d, ]+\], jointCount \.exclusion \S+(?: \S+)? \d \[[\d, ]+\]\) = \((\d+), (\d+), (\d+)\)/g;
for (const m of lean.matchAll(re)) {
  const key = `${readerOf[m[1]]}|${m[2] === '1' ? 'fine' : "walk's"}|${m[3].replace(/\s/g, '')}`;
  leanVals.set(key, `${m[4]} / ${m[5]} / ${m[6]}`);
}
const rb = lean.match(/\(exclModeCount 1 1, exclModeCount 1 2, exclModeCount 1 3, exclModeCount 3 3\) = \((\d+), (\d+), (\d+), (\d+)\)/);
const leanB = { 'fine|1': rb[1], 'fine|2': rb[2], 'fine|3': rb[3], "walk's|3": rb[4] };

// The report's table.
const sec = report.split('## The joint table')[1];
if (!sec) { console.log('G6: RED (no section "## The joint table")'); process.exit(1); }
const lines = sec.split('\n').filter((l) => /^\|\s*\d/.test(l));
let rows = lines.map((l) => l.split('|').slice(1, -1).map((s) => s.trim()));
if (flag === '--plant') rows = rows.map((r) => { const c = r.slice(); c[5] = c[3]; return c; });
const wordsKey = { 'one': (n) => `${n}`, 'two': () => '1,1', 'three': () => '1,1,1', '2 + 1': () => '2,1' };
const fails = [];
const expectRows = [['1', 'one', 'fine'], ['2', 'one', 'fine'], ['2', 'two', 'fine'], ['3', 'one', 'fine'],
  ['3', '2 + 1', 'fine'], ['3', 'three', 'fine'], ['3', 'one', "walk's"]];
for (const [n, w, c] of expectRows) {
  if (!rows.some((r) => r[0] === n && r[1] === w && r[2] === c)) fails.push(`row missing: N = ${n}, ${w}, ${c}`);
}
let readerChanges = 0, compared = 0;
for (const r of rows) {
  const [n, w, c, none, site, wa, wb] = r;
  if (r.length !== 7 || r.some((x) => x === '')) { fails.push(`blank entry in row ${r.join(' | ')}`); continue; }
  const wk = wordsKey[w] ? wordsKey[w](n) : null;
  for (const [reader, val] of [['none', none], ['site', site], ['walker (a)', wa]]) {
    const lv = leanVals.get(`${reader}|${c}|${wk}`);
    compared++;
    if (lv === undefined) fails.push(`no Lean entry for N = ${n}, ${w}, ${c}, ${reader}`);
    else if (lv !== val) fails.push(`N = ${n}, ${w}, ${c}, ${reader}: report ${val}, Lean ${lv}`);
  }
  if (w === 'one') {
    compared++;
    const lb = leanB[`${c}|${n}`];
    if (lb !== wb) fails.push(`N = ${n}, one, ${c}, walker (b): report ${wb}, Lean ${lb}`);
  }
  if (none !== site || none !== wa || site !== wa) readerChanges++;
}
if (readerChanges === 0) fails.push('the reader axis changes no entry');
console.log(`G6 check of ${reportPath}${flag === '--plant' ? ' (plant P-N: walker (a) copied from none)' : ''}`);
console.log(`Lean entries parsed: ${leanVals.size} triples, reading (b) 4; report rows ${rows.length}; entries compared ${compared}; rows where the reader axis changes an entry ${readerChanges}`);
for (const f of fails) console.log(`  REFUSED: ${f}`);
console.log(fails.length === 0 ? 'G6: GREEN' : `G6: RED (${fails.length} faults)`);
process.exit(fails.length === 0 ? 0 : 1);
