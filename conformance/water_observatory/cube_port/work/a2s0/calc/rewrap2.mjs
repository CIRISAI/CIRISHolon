// Rewrap the amendment to at most W code points a line, keeping code spans whole, as Amendment 1 wraps.
import fs from 'node:fs';
const [src, dst] = process.argv.slice(2); const W = 97;
const lines = fs.readFileSync(src, 'utf8').split('\n');
const units = []; let cur = null;
const flush = () => { if (cur) units.push(cur); cur = null; };
for (const l of lines) {
  let m;
  if (l.trim() === '') { flush(); units.push({ blank: true }); continue; }
  if (l.startsWith('## ')) { flush(); units.push({ raw: l }); continue; }
  if ((m = l.match(/^(\d+\. )(.*)$/))) { flush(); cur = { first: m[1], cont: ' '.repeat(m[1].length), text: [m[2]] }; continue; }
  if ((m = l.match(/^(   - )(.*)$/))) { flush(); cur = { first: m[1], cont: '     ', text: [m[2]] }; continue; }
  if (cur) { cur.text.push(l.trim()); continue; }
  const ind = l.match(/^ */)[0]; cur = { first: ind, cont: ind, text: [l.trim()] };
}
flush();
const len = s => [...s].length;
function tokens(t) { const raw = t.split(/ +/).filter(Boolean); const out = []; let acc = null;
  for (const w of raw) { const ticks = (w.match(/`/g) || []).length;
    if (acc !== null) { acc += ' ' + w; if (ticks % 2 === 1) { out.push(acc); acc = null; } continue; }
    if (ticks % 2 === 1) acc = w; else out.push(w); }
  if (acc !== null) throw new Error('unclosed code span: ' + acc); return out; }
const B = '\u0001';
function bind(t) { return t
  .replace(/(\d[\d,.]*) (Å\/ps|Å|kJ\/mol\/Å|kJ\/mol|K|ps)(?=[\s,.;:)]|$)/g, `$1${B}$2`)
  .replace(/\b(item|line|lines|page|pages) (\d+)/g, `$1${B}$2`)
  .replace(/(\d+) and (\d+)\)/g, `$1${B}and${B}$2)`)
  .replace(/ = (\d)/g, `${B}=${B}$1`); }
const out = [];
for (const u of units) {
  if (u.blank) { out.push(''); continue; } if (u.raw) { out.push(u.raw); continue; }
  const toks = tokens(bind(u.text.join(' '))); let line = u.first;
  let empty = true;
  for (const tk of toks) {
    if (empty) { line += tk; empty = false; continue; }
    if (len(line) + 1 + len(tk) <= W) line += ' ' + tk; else { out.push(line); line = u.cont + tk; }
  }
  out.push(line);
}
for (let i = 0; i < out.length; i++) out[i] = out[i].split(B).join(' ');
fs.writeFileSync(dst, out.join('\n'));
const norm = s => s.replace(/\s+/g, ' ').trim();
console.log('same words:', norm(fs.readFileSync(src, 'utf8')) === norm(out.join('\n')), 'longest line:', Math.max(...out.map(len)), 'lines:', out.length);
