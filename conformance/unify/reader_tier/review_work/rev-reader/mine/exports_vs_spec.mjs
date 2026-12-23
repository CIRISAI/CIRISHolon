// Compares the export names and order of section 7 of the contract with a module, and the
// family's 42 with the committed family binary.
import { readFileSync } from 'node:fs';
const spec = readFileSync(process.argv[2], 'utf8');
const mod = new WebAssembly.Module(readFileSync(process.argv[3]));
const fam = new WebAssembly.Module(readFileSync(process.argv[4]));
const line = spec.split('\n').find((l) => l.startsWith("The family's 42, as in"));
const famNames = line.slice(line.indexOf('in this order: `') + 16, line.lastIndexOf('`')).split(' ');
const rows = spec.split('\n').filter((l) => /^\| `rd_[a-z_]+` \| `\(/.test(l));
const rdNames = rows.map((r) => r.match(/^\| `(rd_[a-z_]+)`/)[1]);
const sigs = rows.map((r) => r.split('|')[2].trim());
const want = famNames.concat(rdNames);
const got = WebAssembly.Module.exports(mod).map((e) => e.name);
const gotFam = WebAssembly.Module.exports(fam).map((e) => e.name);
console.log('spec family names', famNames.length, 'spec rd names', rdNames.length, 'module', got.length, 'family module', gotFam.length);
let bad = 0;
for (let i = 0; i < Math.max(want.length, got.length); i++) if (want[i] !== got[i]) { bad++; console.log('DIFF at', i, want[i], got[i]); }
let badFam = 0;
for (let i = 0; i < Math.max(famNames.length, gotFam.length); i++) if (famNames[i] !== gotFam[i]) { badFam++; console.log('FAMILY DIFF at', i, famNames[i], gotFam[i]); }
console.log('order differences tier:', bad, ' family list vs family binary:', badFam);
for (let i = 0; i < rdNames.length; i++) console.log(rdNames[i].padEnd(16), sigs[i]);
