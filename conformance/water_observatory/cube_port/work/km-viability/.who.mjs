import { readFileSync } from 'node:fs';
const t = readFileSync(process.argv[2], 'utf8');
const enc = new TextEncoder();
// reader starts as byte offsets (grep -b), converted to char offsets by scanning
const bytesStarts = [2306, 36825, 67610, 94563];
const charStarts = []; let b = 0, i = 0, k = 0;
for (const ch of t) { while (k < bytesStarts.length && b >= bytesStarts[k]) { charStarts.push(i); k++; } b += enc.encode(ch).length; i += ch.length; }
const who = (pos) => { let r = 0; for (let j = 0; j < charStarts.length; j++) if (pos >= charStarts[j]) r = j + 1; return r ? `R${r}` : 'pre'; };
for (const pat of process.argv.slice(3)) {
  console.log(`=== ${pat}`);
  let from = 0, n = 0;
  while (n < (+process.env.LIM || 8)) { const p = t.indexOf(pat, from); if (p < 0) break; console.log(`  ${who(p)}: ...${t.slice(Math.max(0, p - 180), p + 200).replace(/\s+/g, ' ')}...`); from = p + 1; n++; }
}
