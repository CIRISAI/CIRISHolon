import fs from 'node:fs';
const tex = fs.readFileSync('/home/user/cirisai/cirisholon/papers/one_walk/one_walk.tex','utf8').split('\n').slice(2117, 2154); // lines 2118..2154
const dig = fs.readFileSync('/tmp/claude-0/s/139123152730/scratchpad/digests/paper-identify-predict-words.md','utf8').split('\n');
const start = dig.findIndex(l => l.startsWith('| word | what it meant before | what it names here |'));
const drows = dig.slice(start + 2, start + 2 + 37);
function conv(s){
  s = s.replace(/\s*\\\\\s*$/, '');
  s = s.replace(/r\\=\{\\ae\}/g, 'rǣ').replace(/l\\=\{e\}/g, 'lē');
  s = s.replace(/\\emph\{([^{}]*)\}/g, '*$1*');
  s = s.replace(/\$\(RT\)\^\\dagger = T\^\\dagger R\$/, '(RT)† = T†R');
  s = s.replace(/\$0\.0205\$/, '0.0205');
  const cells = s.split(' & ');
  return '| ' + cells.join(' | ') + ' |';
}
let bad = 0;
tex.forEach((t, i) => {
  const c = conv(t);
  if (c !== drows[i]) { bad++; console.log('DIFF row', i + 1, '\n  tex:', c, '\n  dig:', drows[i]); }
});
console.log('rows', tex.length, 'strict mismatches', bad);
