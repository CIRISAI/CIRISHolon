#!/usr/bin/env node
// M1: the table of REPLAY_RESULTS.md from replay.sh's results (two passes) and the manifest.
// Usage: node conformance/m1/results.mjs conformance/m1/replay_results.tsv > table.md
import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';

const here = path.dirname(url.fileURLToPath(import.meta.url));
const resPath = process.argv[2] || path.join(here, 'replay_results.tsv');
// optional: the log directory (M1_OUT) to compare the two passes once elapsed-time fields are removed (replay.sh's notime)
const logs = process.argv[3] || null;
const notime = (t) => t.replace(/ *\([0-9]+(\.[0-9]+)? ?s\)/g, '').replace(/ *\[[0-9]+(\.[0-9]+)?s\]/g, '').replace(/time [0-9]+(\.[0-9]+)?s/g, '')
  .replace(/[0-9]+(\.[0-9]+)? s(,|\)| elapsed)/g, '<t>$2').replace(/^seconds:? [0-9]+(\.[0-9]+)?$/gm, 'seconds <t>');
const passesEqualNoTime = (id) => {
  if (!logs) return null;
  const r = (p) => { try { return fs.readFileSync(path.join(logs, `pass${p}`, `${id}.log`), 'utf8'); } catch { return null; } };
  const a = r(1), b = r(2);
  return a !== null && b !== null && notime(a) === notime(b);
};
const tsv = (p) => fs.readFileSync(p, 'utf8').split('\n').filter((l) => l && !l.startsWith('#'));
const man = tsv(path.join(here, 'MANIFEST.tsv'));
const mh = man[0].split('\t');
const lines = man.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [mh[i], v])));
const rs = tsv(resPath);
const rh = rs[0].split('\t');
const res = rs.slice(1).map((l) => Object.fromEntries(l.split('\t').map((v, i) => [rh[i], v])));
const get = (id, pass) => res.filter((r) => r.id === id && r.pass === String(pass)).pop();

const out = [];
const peq = ['id\tpasses'];
out.push('| id | tier | ran (pass 1, 2) | exit | seconds | log sha256, pass 1 | pass 2 equal to pass 1 | record | quoted digits |');
out.push('|---|---|---|---|---|---|---|---|---|');
const tally = { eq12t: 0, lines: 0, ran2: 0, notrun: 0, modules: 0, eq12: 0, recEq: 0, recTime: 0, recDiff: 0, noRec: 0, qAll: 0, qMiss: 0 };
for (const m of lines) {
  tally.lines++;
  const a = get(m.id, 1), b = get(m.id, 2);
  if (!a || !b) { out.push(`| \`${m.id}\` | ${m.tier} | missing from the results | | | | | | |`); tally.notrun++; continue; }
  if (a.ran === 'n/a') { tally.modules++; out.push(`| \`${m.id}\` | ${m.tier} | n/a (module) | | | | | | |`); continue; }
  if (a.ran !== 'yes' || b.ran !== 'yes') { tally.notrun++; out.push(`| \`${m.id}\` | ${m.tier} | ${a.ran}; ${b.ran} | | | | | | |`); continue; }
  tally.ran2++;
  const eqB = a.log_sha256 === b.log_sha256;
  const eqT = !eqB && passesEqualNoTime(m.id);
  const eq = eqB || eqT;
  if (eqB) tally.eq12++; else if (eqT) tally.eq12t++;
  peq.push(`${m.id}\t${eqB ? 'byte-equal' : eqT ? 'equal apart from elapsed times' : 'different'}`);
  const rec0 = a.record_cmp === b.record_cmp ? a.record_cmp : `${a.record_cmp} / ${b.record_cmp}`;
  const rec = rec0 === 'no record' ? 'no record: a first run' : rec0;
  if (/^equal( to the record's body.*)?$/.test(a.record_cmp) && a.record_cmp === b.record_cmp) tally.recEq++;
  else if (/apart from elapsed/.test(a.record_cmp) && /equal/.test(b.record_cmp)) tally.recTime++;
  else if (a.record_cmp === 'no record') tally.noRec++;
  else tally.recDiff++;
  const q = `${a.quoted_found}/${a.quoted_total}${a.missing !== '-' ? ' (missing: ' + a.missing.replace(/\|/g, '\\|') + ')' : ''}`;
  if (a.quoted_found === a.quoted_total && b.quoted_found === b.quoted_total) tally.qAll++; else tally.qMiss++;
  out.push(`| \`${m.id}\` | ${m.tier} | yes, yes | ${a.exit}, ${b.exit} | ${a.seconds}, ${b.seconds} | \`${a.log_sha256.slice(0, 16)}\` | ${eqB ? 'yes' : eqT ? 'apart from elapsed times' : '**no** (`' + b.log_sha256.slice(0, 16) + '`)'} | ${rec} | ${q} |`);
}
out.push('');
out.push(`Lines ${tally.lines}: ${tally.ran2} ran twice, ${tally.modules} modules with no output, ${tally.notrun} not run. Of the ${tally.ran2} run: two passes byte-equal ${tally.eq12}, equal apart from elapsed times ${tally.eq12t}, different ${tally.ran2 - tally.eq12 - tally.eq12t}; equal to the record byte for byte ${tally.recEq}, equal apart from elapsed times ${tally.recTime}, different from the record ${tally.recDiff}, no record, so a first run (the quoted digits decide) ${tally.noRec}; every quoted string found ${tally.qAll}, a quoted string missing ${tally.qMiss}.`);
process.stdout.write(out.join('\n') + '\n');
if (process.env.M1_PASSEQ) fs.writeFileSync(process.env.M1_PASSEQ, peq.join('\n') + '\n');
