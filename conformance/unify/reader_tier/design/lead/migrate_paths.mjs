// Rewrites absolute session paths in the banked explorer files to repository-relative ones.
import { readdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2];                       // conformance/unify/reader_explore
const WT = '/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/';
const SC = '/tmp/claude-0/s/139123152730/scratchpad/explore/';
let changed = 0, left = [];
function walk(d, depth) {
  for (const f of readdirSync(d)) {
    const p = join(d, f); const st = statSync(p);
    if (st.isDirectory()) { walk(p, depth + 1); continue; }
    if (!/\.(mjs|md|sh|txt|json|log|out|progress)$/.test(f)) continue;
    let s = readFileSync(p, 'utf8'); const before = s;
    const up = '../'.repeat(depth + 3);             // from the file's directory to the repository root
    if (f.endsWith('.mjs')) {
      // static imports: a relative specifier
      s = s.replace(new RegExp("from '" + WT.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + "([^']*)'", 'g'), (_, x) => `from '${up}${x}'`);
      // every other quoted absolute path: resolved against this file at run time
      s = s.replace(new RegExp("'" + WT.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + "([^']*)'", 'g'), (_, x) => `new URL('${up}${x}', import.meta.url).pathname`);
    }
    if (f.endsWith('.sh')) s = s.replace(new RegExp('cd ' + SC.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&') + '[a-z-]+'), 'cd "$(dirname "$0")"');
    s = s.split(SC).join('conformance/unify/reader_explore/');
    s = s.split(WT).join('');
    if (s !== before) { writeFileSync(p, s); changed++; }
    if (/claude-0|\/home\/user|scratchpad/.test(s)) left.push(p);
  }
}
walk(root, 0);
console.log('files changed', changed, 'files still holding a session path', left.length, left.join(' '));
