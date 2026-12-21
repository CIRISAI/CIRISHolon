import fs from 'node:fs';
const [,, file, a, b, out] = process.argv;
const lines = fs.readFileSync(file, 'utf8').split('\n');
const res = [];
for (let i = Number(a); i <= Number(b); i++) {
  let s = lines[i-1];
  s = s.replace(/\\allowbreak\{\}/g, '')
       .replace(/\\texttt\{([^{}]*)\}/g, '`$1`')
       .replace(/\\path\{([^{}]*)\}/g, '`$1`')
       .replace(/\\_/g, '_')
       .replace(/\\addlinespace\[6pt\]/g, '')
       .replace(/\\\\\s*$/g, '')
       .replace(/\s+&\s+/g, ' | ')
       .replace(/^\s*&\s+/g, '| ');
  res.push(i + '\t' + s);
}
fs.writeFileSync(out, res.join('\n') + '\n');
console.log('wrote', out, res.length, 'lines');
