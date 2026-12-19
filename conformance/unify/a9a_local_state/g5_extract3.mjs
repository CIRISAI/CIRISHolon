// compact extract of an enumerate3 output for G5 run 3: drops what g5_compare3.mjs does not read (extras.TX,
// extras.entriesTX, C11's per-read maps) and replaces each printed difference block of C10 and C13 by its
// representation, entry count and the sha256 of its entries' JSON (the full blocks are in the full output, whose
// sha256 is logged; the comparator's printed-entries check runs on the full output).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const j = JSON.parse(readFileSync(process.argv[2], 'utf8'));
delete j.extras.TX; delete j.extras.entriesTX;
for (const s of ['plus', 'minus']) for (const T of ['T1', 'T2']) delete j.box.C11[s][T];
const walk = (o) => { if (!o || typeof o !== 'object') return; if (o.differenceAtFirstFailingInput && (o.differenceAtFirstFailingInput.entries)) { const d = o.differenceAtFirstFailingInput; const t = JSON.stringify(d.entries); o.differenceAtFirstFailingInput = { representation: d.representation, entryCount: d.entries.length, entriesSha256: createHash('sha256').update(t).digest('hex'), omittedFromExtract: true }; return; } for (const v of Object.values(o)) walk(v); };
walk(j.box.C10); walk(j.box.C13);
writeFileSync(process.argv[3], JSON.stringify(j));
