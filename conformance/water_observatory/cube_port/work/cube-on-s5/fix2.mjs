// Three rewordings found by the word scan. Each old string must occur exactly once.
import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
let s = readFileSync(path, 'utf8');
const edits = [
  ["3. If any molecules moved, the refresh posts one ledger row:", "3. When molecules move, the refresh posts one ledger row:"],
  ["No S5a export name or address appears in `index.html`.", "No S5a export name or address is written in `index.html`."],
  ["2. **`m_close()`:** may S5a's builder add it (section 5.2), as one amendment with its gate and plant?",
   "2. **`m_close()`:** S5a's builder adds it (section 5.2) as one amendment with its gate and plant, on the lead's word."],
];
let bad = 0;
for (const [a, b] of edits) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error('FOUND ' + n + ' TIMES: ' + JSON.stringify(a.slice(0, 90))); bad++; continue; }
  s = s.replace(a, () => b);
}
if (bad) { console.error(bad + ' edit(s) not applied; file left unchanged'); process.exit(1); }
writeFileSync(path, s);
console.log('applied ' + edits.length + ' edits');
