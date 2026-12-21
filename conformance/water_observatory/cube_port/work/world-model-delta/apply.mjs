// Applies world-model-delta.md to a copy of world-model.md and checks every anchor.
// node apply.mjs <world-model.md> <world-model-delta.md> <out.md>
// Forms, by the fenced blocks under one "#### <ID>." heading:
//   old + new          replace: old occurs exactly once in the base file
//   after + new        insert: the anchor occurs exactly once; new goes on the lines after the anchor's last line
//   from + to + new    replace a range: from (a whole first line) and to (a whole last line) each occur once,
//                      to after from; the range is from the start of from's line to the end of to's line
// Every span is taken in the BASE file; spans must not overlap. Prints each change, the range digests,
// the result's sha256 and words a writing rule names, found in the new texts.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const [basePath, deltaPath, outPath] = process.argv.slice(2);
const base = readFileSync(basePath, 'utf8');
const delta = readFileSync(deltaPath, 'utf8').split('\n');
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

// parse
const changes = [];
let cur = null, block = null, buf = [];
for (const line of delta) {
  if (block) {
    if (line === '~~~~') { cur.blocks.push({ kind: block, text: buf.join('\n') }); block = null; buf = []; }
    else buf.push(line);
    continue;
  }
  const h = line.match(/^#### ([A-Z]+[0-9]+[a-z]?)\. /);
  if (h) { cur = { id: h[1], title: line, blocks: [], digest: null }; changes.push(cur); continue; }
  const f = line.match(/^~~~~(old|new|after|from|to)$/);
  if (f) { if (!cur) throw new Error('block before any change: ' + line); block = f[1]; continue; }
  const d = line.match(/^Range digest: `([0-9a-f]{64})`/);
  if (d && cur) cur.digest = d[1];
}
if (block) throw new Error('unclosed block in ' + cur.id);

const count = (hay, needle) => { let n = 0, i = -1; while ((i = hay.indexOf(needle, i + 1)) !== -1) n++; return n; };
const spans = [];
let faults = 0;
const fault = (id, msg) => { faults++; console.log('FAULT', id, msg); };
for (const c of changes) {
  const get = (k) => c.blocks.filter((b) => b.kind === k).map((b) => b.text);
  const [olds, news, afters, froms, tos] = ['old', 'new', 'after', 'from', 'to'].map(get);
  if (news.length !== 1) { fault(c.id, 'needs exactly one new block, has ' + news.length); continue; }
  const neu = news[0];
  if (olds.length === 1 && !afters.length && !froms.length) {
    const n = count(base, olds[0]);
    if (n !== 1) { fault(c.id, 'old occurs ' + n + ' times'); continue; }
    const at = base.indexOf(olds[0]);
    spans.push({ id: c.id, start: at, end: at + olds[0].length, text: neu, kind: 'replace' });
  } else if (afters.length === 1 && !olds.length && !froms.length) {
    const n = count(base, afters[0]);
    if (n !== 1) { fault(c.id, 'anchor occurs ' + n + ' times'); continue; }
    let at = base.indexOf(afters[0]) + afters[0].length;
    const nl = base.indexOf('\n', at);
    if (nl === -1) { fault(c.id, 'anchor on the last line'); continue; }
    if (base.slice(at, nl).length) { fault(c.id, 'anchor does not end a line'); continue; }
    spans.push({ id: c.id, start: nl + 1, end: nl + 1, text: neu + '\n', kind: 'insert' });
  } else if (froms.length === 1 && tos.length === 1 && !olds.length && !afters.length) {
    const nf = count(base, froms[0] + '\n'), nt = count(base, '\n' + tos[0] + '\n');
    if (nf !== 1) { fault(c.id, 'from line occurs ' + nf + ' times'); continue; }
    if (nt !== 1) { fault(c.id, 'to line occurs ' + nt + ' times'); continue; }
    const s = base.indexOf(froms[0] + '\n');
    if (s !== 0 && base[s - 1] !== '\n') { fault(c.id, 'from is not a whole line'); continue; }
    const e = base.indexOf('\n' + tos[0] + '\n') + 1 + tos[0].length;
    if (e <= s) { fault(c.id, 'to before from'); continue; }
    const range = base.slice(s, e), dg = sha(range);
    const lines = range.split('\n').length, first = base.slice(0, s).split('\n').length;
    if (c.digest && c.digest !== dg) fault(c.id, 'range digest ' + dg + ' differs from the stated ' + c.digest);
    if (!c.digest) fault(c.id, 'range digest not stated; it is ' + dg);
    console.log('range', c.id, 'lines', first, 'to', first + lines - 1, 'sha256', dg);
    spans.push({ id: c.id, start: s, end: e, text: neu, kind: 'range' });
  } else fault(c.id, 'blocks do not make a form: ' + c.blocks.map((b) => b.kind).join(','));
}
spans.sort((a, b) => a.start - b.start || a.end - b.end);
for (let i = 1; i < spans.length; i++) {
  const p = spans[i - 1], q = spans[i];
  if (q.start < p.end) fault(q.id, 'overlaps ' + p.id);
}
let out = base;
for (const s of [...spans].sort((a, b) => b.start - a.start || b.end - a.end)) out = out.slice(0, s.start) + s.text + out.slice(s.end);
writeFileSync(outPath, out);
const lineOf = (pos) => base.slice(0, pos).split('\n').length;
for (const s of spans) console.log('ok', s.id.padEnd(5), s.kind.padEnd(7), 'base line', lineOf(s.start));
console.log('changes', changes.length, 'applied', spans.length, 'faults', faults);
console.log('base sha256', sha(base), 'lines', base.split('\n').length - (base.endsWith('\n') ? 1 : 0));
console.log('out  sha256', sha(out), 'lines', out.split('\n').length - (out.endsWith('\n') ? 1 : 0));

// words a writing rule names, in the new texts only
const rules = [/\bmay\b/i, /\bmight\b/i, /\bcould\b/i, /\bperhaps\b/i, /\bpossibly\b/i, /\bsuggests?\b/i, /\bappears?\b/i,
  /\bnot yet\b/i, /\bstill to be\b/i, /\btoy\b/i, /\bindicative\b/i, /\bif correct\b/i, /\bconditional\b/i,
  /\binput\b/i, /\bsetting\b/i, /\bput in\b/i, /\bfitted\b/i, /\byet\b/i, /\bnearly\b/i, /\bapproximately\b/i];
for (const s of spans) {
  s.text.split('\n').forEach((l, k) => {
    for (const r of rules) if (r.test(l)) console.log('word', s.id, r.source, '|', l.slice(Math.max(0, l.search(r) - 60), l.search(r) + 60));
  });
}
process.exitCode = faults ? 1 : 0;
