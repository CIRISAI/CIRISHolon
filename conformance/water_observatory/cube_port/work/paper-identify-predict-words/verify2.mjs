import fs from 'node:fs';
const R = '/home/user/cirisai/cirisholon/';
const texLines = fs.readFileSync(R + 'papers/one_walk/one_walk.tex', 'utf8').split('\n');
const repoFiles = ['conformance/unify/A9B_ENCOUNTER1_STAKE.md','conformance/m1/REPLAY_RESULTS.md','conformance/unify/END_TO_END_SHORT_2.md','PHILOLOGY_BACKPASS.md','conformance/unify/WORD_COST_RESULTS.md','conformance/unify/A9B_ENCOUNTER1_RESULTS.md','conformance/unify/NU_DOSE1_RESULTS.md','conformance/unify/LORENTZ3C_ROUTE_R.md'];
function strip(s){
  return s.replace(/\\allowbreak\{\}/g,'')
          .replace(/\\(emph|mbox|texttt|path|textbf|textsc)\{/g,'')
          .replace(/\\_/g,'_').replace(/\\%/g,'%').replace(/\\,/g,' ')
          .replace(/[{}$*`]/g,'')
          .replace(/\s+/g,' ');
}
// index: normalised text with a map back to line numbers
let buf = '', map = [];
texLines.forEach((l, i) => { if (/^\s*%/.test(l)) return; const s = strip(l + ' '); for (const ch of s) { buf += ch; map.push(i + 1); } });
// collapse double spaces again (keeping map)
let b2 = '', m2 = [];
for (let i = 0; i < buf.length; i++) { if (buf[i] === ' ' && b2.endsWith(' ')) continue; b2 += buf[i]; m2.push(map[i]); }
const repo = strip(repoFiles.map(f => fs.readFileSync(R + f, 'utf8')).join('\n'));
const dig = fs.readFileSync('/tmp/claude-0/s/139123152730/scratchpad/digests/paper-identify-predict-words.md','utf8').split('\n');
let ok = 0, bad = 0, skipped = 0;
dig.forEach((line, li) => {
  for (const m of line.matchAll(/"([^"]{18,})"/g)) {
    const q = strip(m[1]).trim();
    if (/[^\x00-\x7F]/.test(q)) { skipped++; console.log('SKIP(non-ascii) digest line', li + 1, ':', q.slice(0, 110)); continue; }
    const at = b2.indexOf(q);
    if (at >= 0) { ok++; console.log('OK   d' + (li + 1) + ' tex l.' + m2[at] + '-' + m2[at + q.length - 1] + ' : ' + q.slice(0, 60)); continue; }
    if (repo.includes(q)) { ok++; console.log('OK   d' + (li + 1) + ' [repo] : ' + q.slice(0, 60)); continue; }
    bad++; console.log('BAD  digest line', li + 1, ':', q.slice(0, 200));
  }
});
console.log('strict: ok', ok, 'bad', bad, 'skipped', skipped);
