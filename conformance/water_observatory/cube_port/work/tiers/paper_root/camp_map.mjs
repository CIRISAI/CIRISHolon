import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8').split('\n');
const re = /water|viscos|fluid|molecul|\bmesh\b|acuity|\btiers?\b|hydrodyn|observatory|\bH2O\b/i;
let sec = '', hdr = null, hdrLine = 0, closed = false;
const out = new Map();
lines.forEach((l, i) => {
  const n = i + 1;
  if (/^### /.test(l)) { sec = l.replace(/^### /, ''); hdr = null; }
  if (/^## Closed/.test(l)) { closed = true; sec = 'Closed'; }
  if (/^- \*\*/.test(l)) { hdr = l; hdrLine = n; }
  if (/^\| *[0-9A-Za-z]/.test(l) && closed) { hdr = l; hdrLine = n; }
  if (re.test(l)) {
    const key = hdrLine + '';
    if (!out.has(key)) out.set(key, { sec, closed, hdr: (hdr || '(no header)').slice(0, 150), lines: [] });
    const m = l.match(re);
    out.get(key).lines.push(n + ':' + m[0]);
  }
});
for (const [k, v] of out) console.log(`[${v.sec}] @${k} ${v.hdr}\n    -> ${v.lines.join(' ')}`);
