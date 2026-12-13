// static check: every plant's OLD string hits the same code text before and after documentation
import fs from 'node:fs';
import path from 'node:path';
const [kdir, origSrc] = process.argv.slice(2);
const src = path.join(kdir, 'src');
const strip = (s) => s.split('\n').map((l) => { const i = l.indexOf(';;'); return i < 0 ? l : l.slice(0, i); }).join('\n');
let bad = 0, n = 0;
const check = (script, file, old) => {
  const fa = path.join(origSrc, file), fb = path.join(src, file);
  if (!fs.existsSync(fa) || !fs.existsSync(fb)) return;
  const a = fs.readFileSync(fa, 'utf8'), b = fs.readFileSync(fb, 'utf8');
  const cnt = (s) => s.split(old).length - 1;
  n++;
  const ia = a.indexOf(old), ib = b.indexOf(old);
  // the first hit must be code: the same hit must exist with comments stripped at the same ordinal
  const firstInComment = (s, i) => { if (i < 0) return false; const ls = s.lastIndexOf('\n', i) + 1; const c = s.indexOf(';;', ls); return c >= 0 && c < i; };
  const ok = cnt(a) === cnt(b) && !firstInComment(b, ib) && (ia >= 0) === (ib >= 0);
  if (!ok) { bad++; console.log(`BROKEN ${script} ${file}: count ${cnt(a)} -> ${cnt(b)}; first hit in comment: ${firstInComment(b, ib)}; old = ${JSON.stringify(old.slice(0, 80))}`); }
};
for (const script of fs.readdirSync(kdir).filter((f) => /^plants.*\.(sh|mjs)$/.test(f))) {
  const t = fs.readFileSync(path.join(kdir, script), 'utf8');
  if (script.endsWith('.sh')) {
    for (const m of t.matchAll(/rep\s+"\$1"\s+(\S+)\s+'([^']*)'\s+'([^']*)'/g)) check(script, m[1], m[2]);
  } else {
    // [FILE-or-const, 'old', 'new'] triples; resolve simple consts
    const consts = Object.fromEntries([...t.matchAll(/const\s+([A-Z]\w*)\s*=\s*'([^']+\.wat)'/g)].map((m) => [m[1], m[2]]));
    for (const m of t.matchAll(/const\s+((?:[A-Z]\w*\s*=\s*'[^']+'\s*,?\s*)+);/g)) for (const k of m[1].matchAll(/([A-Z]\w*)\s*=\s*'([^']+\.wat)'/g)) consts[k[1]] = k[2];
    for (const m of t.matchAll(/\[\s*([A-Z]\w*|'[^']+\.wat')\s*,\s*(?:\n\s*)?'((?:[^'\\]|\\.)*)'\s*,\s*(?:\n\s*)?'((?:[^'\\]|\\.)*)'\s*\]/g)) {
      const file = m[1].startsWith("'") ? m[1].slice(1, -1) : consts[m[1]];
      if (file) check(script, file, m[2].replace(/\\n/g, '\n').replace(/\\'/g, "'"));
    }
  }
}
console.log(`plantcheck: ${n} plant edits checked, ${bad} broken`);
process.exit(bad ? 1 : 0);
