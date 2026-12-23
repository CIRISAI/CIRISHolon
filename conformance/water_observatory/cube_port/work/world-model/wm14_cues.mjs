// wm14_cues.mjs: the telling's cues of the design against its story sentences and its own vocabulary.
// Reads the design document only. Writes nothing.
import { readFileSync } from 'node:fs';
const doc = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md', 'utf8');
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

// story sentences per station, from B.3
const story = {}, paper = {}; let panels = 0;
for (let i = 0; i < 10; i++) {
  const head = new RegExp(`\\n#### ${ROMAN[i]}\\. [^\\n]*\\n`);
  const m = head.exec(doc); if (!m) throw new Error('no station ' + ROMAN[i]);
  const from = m.index + m[0].length;
  const nextHead = i < 9 ? new RegExp(`\\n#### ${ROMAN[i + 1]}\\. `) : /\n## C\. Architecture/;
  const to = from + nextHead.exec(doc.slice(from)).index;
  const body = doc.slice(from, to);
  const st = body.indexOf('**Story.**'); if (st < 0) throw new Error('no story ' + ROMAN[i]);
  paper[ROMAN[i]] = body.slice(0, body.indexOf('**Kernel scene'));
  const lines = body.slice(st).split('\n').filter((l) => /^\d+\. /.test(l));
  story[ROMAN[i]] = lines.length;
}

// vocabulary: the first table after "**The telling's cues.**"
const at = doc.indexOf("**The telling's cues.**"); if (at < 0) throw new Error('no cues');
const tail = doc.slice(at);
const tables = tail.split('\n\n').filter((b) => b.startsWith('| '));
const vocabRows = tables[0].split('\n').slice(2);
const verbs = new Set();
for (const row of vocabRows) {
  const cell = row.split('|')[1];
  for (const m of cell.matchAll(/`([^`]+)`/g)) verbs.add(m[1].split(' ')[0]);
}
// cue rows: the second table
const cueRows = tables[1].split('\n').slice(2);
let total = 0, faults = 0;
const landmarks = new Set();
{ // landmark names from B.1's table
  const a = doc.indexOf('| landmark | where the paper states it |');
  for (const row of doc.slice(a).split('\n\n')[0].split('\n').slice(2)) landmarks.add(row.split('|')[1].trim());
}
for (const row of cueRows) {
  const cells = row.split('|');
  const st = cells[1].trim();
  const items = cells[2].split(' · ').map((x) => x.trim());
  let n = 0;
  for (const it of items) {
    const m = /^(\d+) `([^`]+)`/.exec(it);
    if (!m) { console.log('  FAULT unparsed', st, it); faults++; continue; }
    n++;
    if (Number(m[1]) !== n) { console.log('  FAULT numbering', st, it); faults++; }
    for (const cue of m[2].split(', ')) {
      const verb = cue.split(' ')[0];
      if (!verbs.has(verb)) { console.log('  FAULT verb', st, cue); faults++; }
      if (verb === 'landmark' && !landmarks.has(cue.slice(9))) { console.log('  FAULT landmark', st, cue); faults++; }
      if (verb === 'panel') { panels++; const x = cue.slice(6); if (x !== 'X' && !paper[st].includes(x)) { console.log('  FAULT panel', st, cue); faults++; } }
    }
  }
  const ok = n === story[st];
  if (!ok) faults++;
  console.log(st.padEnd(5), 'cues', String(n).padStart(2), 'sentences', String(story[st]).padStart(2), ok ? 'ok' : 'FAULT');
  total += n;
}
console.log('verbs:', [...verbs].join(' '));
console.log('landmarks:', [...landmarks].join(' | '));
console.log(`cues ${total}, panel cues ${panels} (each names a statement of its station's Paper paragraph), faults ${faults}`);
process.exit(faults ? 1 : 0);
