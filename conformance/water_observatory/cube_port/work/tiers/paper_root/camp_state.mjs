import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8').split('\n');
for (const s of process.argv.slice(3).map(Number)) {
  const buf = [lines[s - 1]];
  for (let j = s; j < lines.length; j++) { if (/^- \*\*|^### |^## /.test(lines[j])) break; buf.push(lines[j].trim()); }
  const text = buf.join(' ').replace(/\s+/g, ' ');
  const head = text.slice(0, 260);
  const sents = text.split(/(?<=[.;])\s+/).filter(x => /\b(Owed|Next|State|Blocked|Records so far|Deliverable|Ends it)\b/.test(x)).map(x => x.slice(0, 300));
  console.log(`=== @${s} (${text.length} chars)\n${head}\n  ${sents.slice(0, 4).join('\n  ')}\n`);
}
