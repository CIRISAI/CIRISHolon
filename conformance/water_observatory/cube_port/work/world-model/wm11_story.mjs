// Check the design's story sentences against the afterword of the paper: subsequence of the movement's words, at most 15 words, no digit, no hedge word.
import { readFileSync } from 'node:fs';
const tex = readFileSync('/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/papers/one_walk/one_walk.tex', 'utf8');
const doc = readFileSync('/tmp/claude-0/s/139123152730/scratchpad/design/world-model.md', 'utf8');
const words = (s) => (s.toLowerCase().replace(/[’`]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []);
// movements in the tex
const mov = {}; const re = /\\subsection\*\{([IVX]+)\. ([^}]+)\}([\s\S]*?)(?=\\subsection\*\{|\\section|\\appendix|\\end\{document\})/g; let m;
while ((m = re.exec(tex))) mov[m[1]] = { title: m[2], text: m[3] };
console.log('movements found in the tex:', Object.keys(mov).map((k) => `${k} ${mov[k].title}`).join(' | '));
// stations in the design
const st = [...doc.matchAll(/^#### ([IVX]+)\. (.+)$/gm)].map((h) => ({ id: h[1], title: h[2], at: h.index }));
let bad = 0, total = 0;
st.forEach((s, i) => {
  const body = doc.slice(s.at, i + 1 < st.length ? st[i + 1].at : doc.indexOf('\n## C. Architecture'));
  const story = body.slice(body.indexOf('**Story.**'));
  const sents = [...story.matchAll(/^\d+\. (.+)$/gm)].map((x) => x[1]);
  if (!mov[s.id]) { console.log('NO MOVEMENT', s.id); bad++; return; }
  if (mov[s.id].title !== s.title) { console.log(`TITLE differs: design "${s.title}" tex "${mov[s.id].title}"`); bad++; }
  const src = words(mov[s.id].text);
  for (const t of sents) { total++;
    const w = words(t); let j = 0; for (const x of src) if (j < w.length && x === w[j]) j++;
    const probs = [];
    if (j < w.length) probs.push(`not a subsequence at "${w[j]}"`);
    if (t.split(/\s+/).length > 15) probs.push(`${t.split(/\s+/).length} words`);
    if (/\d/.test(t)) probs.push('digit');
    if (/\b(may|might|could|perhaps|possibly)\b/i.test(t)) probs.push('hedge');
    if (probs.length) { bad++; console.log(`  ${s.id}: "${t}" -> ${probs.join('; ')}`); }
  }
  console.log(`${s.id.padEnd(5)} ${s.title.padEnd(32)} ${sents.length} sentences`);
});
console.log(`sentences ${total}, faults ${bad}`);
// the map of movements to statements
const map = tex.match(/I, Definitions 1\.1 to 1\.5[^\n]*/); console.log('map line found:', !!map, map ? map[0].slice(0, 120) : '');
// the beat's list
const beat = tex.match(/the beat's fifteen steps are ([^\n]*)/); console.log('beat list:', beat ? [...beat[1].matchAll(/\((\d),(\d)\)/g)].map((x) => x[1] + x[2]).join(' ') : 'not found');

// the page's own strings in the design (double-quoted text in A.3, B.3 reader lines, C.6, C.7): banned words of the project's writing rules
{
  const banned = /\b(may|might|could|perhaps|possibly|suggests?|appears?|toy|not yet|still to be|indicative|conditional|inputs?|settings?|counterterm|put in|fitted|narrowed|nearly|trails?|favoured)\b/i;
  const upto = doc.indexOf('\n## D. One host module');
  const page = doc.slice(0, upto);
  const quoted = [...page.matchAll(/"([^"\n]{12,})"/g)].map((x) => x[1]).filter((q) => !/\$|\\|`/.test(q));
  let hits = 0, long = 0;
  for (const q of quoted) { const mm = q.match(banned); if (mm) { hits++; console.log('  banned word "' + mm[0] + '" in: ' + q.slice(0, 110)); } }
  const lines = [...page.matchAll(/^Reader line: "(.+)"$/gm)].map((x) => x[1]);
  for (const l of lines) for (const sent of l.split(/(?<=[.])\s+/)) { const n = sent.split(/\s+/).length; if (n > 15) { long++; console.log(`  reader line sentence of ${n} words: ${sent}`); } }
  console.log(`quoted page strings ${quoted.length}, banned-word hits ${hits}; reader lines ${lines.length}, sentences over 15 words ${long}`);
}
// the four quotations of the proposed READER_CUTS.md against the paper
{
  const flat = tex.replace(/\\emph\{([^}]*)\}/g, '$1').replace(/\s+/g, ' ');
  const qs = ["The kept reader starts in one state, is carried through the whole beat, and is traced out only at its end.",
    "The engine's reader is one reader kept across the beat and turned after every one of the beat's fifteen steps",
    "The fresh reader is a new reader each frame, traced out after each frame.",
    "the kept reader's state differs from a fresh reader after every step and from one read a frame"];
  for (const q of qs) console.log((flat.includes(q) ? 'in the paper: ' : 'NOT IN THE PAPER: ') + q.slice(0, 80));
  for (const q of qs) console.log((doc.includes(q) ? 'in the design: ' : 'NOT IN THE DESIGN: ') + q.slice(0, 60));
}
