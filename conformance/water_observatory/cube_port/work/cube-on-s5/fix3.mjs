// Adds item 5 to section 12.2. The old string must occur exactly once.
import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
let s = readFileSync(path, 'utf8');
const a = "   to the tier, and S3 and S4 set it (`DRAW_ABI:189-190`). The page uses its own refusal for S5a (section 3.3).\n\n### 12.3 Open questions for the lead";
const b = "   to the tier, and S3 and S4 set it (`DRAW_ABI:189-190`). The page uses its own refusal for S5a (section 3.3).\n5. **A molecule's centre of mass, for task #7.** `SPEC_S5:262` puts it `0.0654` Å above the oxygen. TIP3P's geometry\n   (`OH = 0.9572`, `HOH_DEG = 104.52`, the masses of `SPEC_S5:81`) gives `0.065563` Å (`units.mjs`). wall5's gate\n   reads the kernel's own centre of mass (`SPEC_S5:264`), so no gate moves; the page draws the kernel's value.\n\n### 12.3 Open questions for the lead";
const n = s.split(a).length - 1;
if (n !== 1) { console.error('FOUND ' + n + ' TIMES'); process.exit(1); }
writeFileSync(path, s.replace(a, () => b));
console.log('applied 1 edit');
