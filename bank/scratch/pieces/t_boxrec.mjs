// The walker's frame under a record: its kept energy is the record's, and the record less law 7 is the rule's word on it.
import { readFileSync } from 'node:fs';
import * as L from './lib.mjs';
const HR = await import('./hear_record.mjs'), FR = await import('./form_rule.mjs');
const f = L.framesOf(process.argv[2])[0], rec = new Uint8Array(readFileSync(process.argv[3])), rule = JSON.parse(readFileSync(process.argv[4], 'utf8'));
const e = HR.under(rec, [f])[0], e7 = HR.under(HR.law7(), [f])[0], u = FR.wholeBox([rule], f);
console.log(`the walk's kept energy ${f.e.toFixed(5)}; the record laid anew ${e.toFixed(5)}; law 7 ${e7.toFixed(5)}; the record less law 7 ${(e - e7).toFixed(5)}; the rule ${u.toFixed(5)} kJ/mol a molecule`);
