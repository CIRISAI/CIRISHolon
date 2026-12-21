import fs from 'node:fs';
const R = '/home/user/cirisai/cirisholon/';
const tex = fs.readFileSync(R + 'papers/one_walk/one_walk.tex', 'utf8');
const repoFiles = ['conformance/unify/A9B_ENCOUNTER1_STAKE.md','conformance/m1/REPLAY_RESULTS.md','conformance/unify/END_TO_END_SHORT_2.md','PHILOLOGY_BACKPASS.md','conformance/unify/WORD_COST_RESULTS.md'];
const repo = repoFiles.map(f => fs.readFileSync(R + f, 'utf8')).join('\n');
const sup = {'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ℤ':'z','ℚ':'q','ǣ':'ae','æ':'ae','ē':'e','þ':'th'};
function normDigest(s){
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉ℤℚǣæēþ]/g, c => sup[c]);
  return s.toLowerCase().replace(/[^a-z0-9]/g,'');
}
function normTex(s){
  s = s.replace(/\\=\{\\ae\}/g,'ae').replace(/\\=\{e\}/g,'e').replace(/\\ae/g,'ae').replace(/\\th\b/g,'th');
  s = s.replace(/\\allowbreak\{\}/g,'');
  s = s.replace(/\\(mbox|emph|texttt|path|textbf|text|textsuperscript|operatorname|mathbb)\b/g,'');
  s = s.replace(/\\[a-zA-Z]+/g,'');   // drop remaining commands
  s = s.replace(/[ǣæ]/g,'ae').replace(/ē/g,'e').replace(/þ/g,'th');
  return s.toLowerCase().replace(/[^a-z0-9]/g,'');
}
const nt = normTex(tex), nr = normDigest(repo);
const dig = fs.readFileSync('/tmp/claude-0/s/139123152730/scratchpad/digests/paper-identify-predict-words.md','utf8');
const quotes = [...dig.matchAll(/"([^"\n]{18,})"/g)].map(m => m[1]);
let bad = 0, ok = 0;
for (const q of quotes) {
  const n = normDigest(q.replace(/\*/g,''));
  if (n.length < 12) continue;
  if (nt.includes(n) || nr.includes(n)) { ok++; continue; }
  bad++; console.log('NOT FOUND:', q.slice(0, 160));
}
console.log('quotes checked', ok + bad, 'ok', ok, 'bad', bad);
// glossary rows: check each table row's 2nd and 3rd cells
const rows = dig.split('\n').filter(l => /^\| (walk|frame|beat|hop|step|turn|mirror|speed|bound|read|keep|reader|axis|travel|third|charge|colour|phase|sequence|antimatter|parity|generation|copy|family|gauge|well|word|bit|cell|node|price|return|light, matter|record|adjoint|class|holon) \|/.test(l));
let gbad = 0;
for (const r of rows) {
  const cells = r.split('|').map(s => s.trim()).filter(Boolean);
  for (const c of cells.slice(1)) {
    const n = normDigest(c.replace(/\*/g,''));
    if (!nt.includes(n)) { gbad++; console.log('GLOSS MISMATCH:', cells[0], '::', c); }
  }
}
console.log('glossary rows', rows.length, 'mismatches', gbad);
