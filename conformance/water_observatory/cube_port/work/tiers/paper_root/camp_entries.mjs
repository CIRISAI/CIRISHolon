import { readFileSync } from 'node:fs';
const lines = readFileSync(process.argv[2], 'utf8').split('\n');
const starts = process.argv.slice(3).map(Number);
for (const s of starts) {
  let i = s - 1, buf = [lines[i]];
  for (let j = i + 1; j < lines.length; j++) {
    if (/^- \*\*|^### |^## /.test(lines[j])) break;
    buf.push(lines[j].trim());
  }
  const text = buf.join(' ').replace(/\s+/g, ' ');
  const max = Number(process.env.MAX || 900);
  console.log(`=== @${s} (${text.length} chars)\n${text.slice(0, max)}${text.length > max ? ' [...]' : ''}\n`);
}
