import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
const lines = readFileSync(path, 'utf8').split('\n');
let code = false;
const out = lines.map(line => {
  if (line.startsWith('```')) { code = !code; return line; }
  if (code || !line.startsWith('|')) return line;
  let s = line;
  const protect = /Q_u|k_y = pi\/288/.test(s);
  if (!protect) {
    s = s.replace(/ = /g, '=').replace(/ × /g, '×').replace(/ ≥ /g, '≥').replace(/ ≤ /g, '≤');
    s = s.replace(/(\w|\)|`) > (\d)/g, '$1>$2');
  }
  // compact pipes
  s = s.replace(/ \| /g, '|').replace(/^\| /, '|').replace(/ \|$/, '|').replace(/\| \|/g, '||').replace(/\| \|/g, '||');
  return s;
});
writeFileSync(path, out.join('\n'));
