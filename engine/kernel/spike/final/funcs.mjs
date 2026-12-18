// split each fragment into top-level (func ...) forms, normalise prefixes, hash; report bodies shared across fragments
import fs from 'fs'; import crypto from 'crypto';
const files = process.argv.slice(2); const by = new Map();
for (const f of files) {
  const s = fs.readFileSync(f, 'utf8').replace(/;;[^\n]*/g, '');
  let i = 0;
  while ((i = s.indexOf('(func ', i)) >= 0) {
    let d = 0, j = i;
    for (; j < s.length; j++) { if (s[j] === '(') d++; else if (s[j] === ')') { d--; if (d === 0) break; } }
    const body = s.slice(i, j + 1); i = j + 1;
    const name = (body.match(/^\(func \$([A-Za-z0-9_.]+)/) || [, '(anon)'])[1];
    const norm = body.replace(/\(export "[^"]*"\)/g, '').replace(/\$[a-z0-9]+_/g, '$P_').replace(/\s+/g, ' ');
    if (norm.length < 120) continue;
    const h = crypto.createHash('sha256').update(norm).digest('hex').slice(0, 10);
    if (!by.has(h)) by.set(h, []); by.get(h).push(f.split('/').slice(-1)[0] + ':' + name + '(' + norm.length + ')');
  }
}
let n = 0, bytes = 0;
for (const [h, v] of by) { const fr = new Set(v.map(x => x.split(':')[0])); if (fr.size > 1) { n++; console.log(h, v.join(' ')); } }
console.log('shared bodies across fragments:', n);
