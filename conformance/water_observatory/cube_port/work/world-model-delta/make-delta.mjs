// Builds world-model-delta.md from a change spec, taking every old text from the base by line number.
// node make-delta.mjs <world-model.md> <out.md> <head.md> <tail.md> <spec files...>
// A spec entry:
//   @@ <key> <letter> | <title>
//   where: ...            (one line)
//   reason: ...           (one line)
//   source: ...           (one line)
//   form: old a[-b] | sub a[-b] | after a[-b] | range a-b
//   (sub only) pairs:  <<< / from lines / === / to lines / >>>
//   (others)  ---new then the new text, up to the line @@end
//   @@end
// IDs are <letter><n>, numbered in base order within each letter; {{key}} in head and tail becomes the ID.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const [basePath, outPath, headPath, tailPath, ...specPaths] = process.argv.slice(2);
const base = readFileSync(basePath, 'utf8');
const L = base.split('\n');                       // L[i-1] is line i
const sha = (s) => createHash('sha256').update(s, 'utf8').digest('hex');
const count = (hay, needle) => { let n = 0, i = -1; while ((i = hay.indexOf(needle, i + 1)) !== -1) n++; return n; };
const lines = (a, b) => L.slice(a - 1, b).join('\n');
let faults = 0;
const fault = (k, m) => { faults++; console.log('FAULT', k, m); };

const entries = [];
for (const p of specPaths) {
  const S = readFileSync(p, 'utf8').split('\n');
  let e = null, mode = null, buf = [], pair = null;
  for (const line of S) {
    if (!e) {
      const h = line.match(/^@@ (\S+) ([A-Z]) \| (.+)$/);
      if (h) { e = { key: h[1], letter: h[2], title: h[3], pairs: [], neu: null, file: p }; mode = 'head'; }
      else if (line.trim() && !line.startsWith('#')) fault(p, 'text outside an entry: ' + line.slice(0, 60));
      continue;
    }
    if (line === '@@end') {
      if (mode === 'new') e.neu = buf.join('\n');
      if (mode === 'pair') fault(e.key, 'unclosed pair');
      entries.push(e); e = null; mode = null; buf = []; continue;
    }
    if (mode === 'head') {
      let m;
      if ((m = line.match(/^(where|reason|source): (.*)$/))) { e[m[1]] = m[2]; continue; }
      if ((m = line.match(/^form: (old|sub|after|range) (\d+)(?:-(\d+))?$/))) { e.form = m[1]; e.a = +m[2]; e.b = m[3] ? +m[3] : +m[2]; continue; }
      if (line === '---new') { mode = 'new'; buf = []; continue; }
      if (line === '<<<') { mode = 'pair'; pair = { from: [], to: [] }; buf = pair.from; continue; }
      if (!line.trim()) continue;
      fault(e.key, 'unknown head line: ' + line.slice(0, 60)); continue;
    }
    if (mode === 'pair') {
      if (line === '===') { buf = pair.to; continue; }
      if (line === '>>>') { e.pairs.push({ from: pair.from.join('\n'), to: pair.to.join('\n') }); mode = 'head'; continue; }
      buf.push(line); continue;
    }
    if (mode === 'new') { buf.push(line); continue; }
  }
  if (e) fault(e.key, 'entry not ended');
}

// order and number
entries.sort((x, y) => x.a - y.a || (x.form === 'after' ? 1 : 0) - (y.form === 'after' ? 1 : 0));
const n = {};
for (const e of entries) { n[e.letter] = (n[e.letter] || 0) + 1; e.id = e.letter + n[e.letter]; }
const keys = new Map(entries.map((e) => [e.key, e.id]));
if (keys.size !== entries.length) fault('keys', 'a key is used twice');

const out = [];
for (const e of entries) {
  for (const f of ['where', 'reason', 'source', 'form']) if (!e[f]) fault(e.key, 'no ' + f);
  if (e.a < 1 || e.b > L.length || e.b < e.a) { fault(e.key, 'lines out of range'); continue; }
  const span = e.a === e.b ? 'base line ' + e.a : 'base lines ' + e.a + ' to ' + e.b;
  const head = ['#### ' + e.id + '. ' + e.title, '', 'Where: ' + e.where + ' (' + span + ').', 'Reason: ' + e.reason, 'Source: ' + e.source, ''];
  const fence = (k, t) => ['~~~~' + k, ...t.split('\n'), '~~~~'];
  const old = lines(e.a, e.b);
  let body = [];
  if (e.form === 'old' || e.form === 'sub') {
    if (count(base, old) !== 1) fault(e.key, 'old occurs ' + count(base, old) + ' times');
    let neu = e.neu;
    if (e.form === 'sub') {
      if (!e.pairs.length) fault(e.key, 'sub with no pair');
      neu = old;
      for (const p of e.pairs) {
        const c = count(neu, p.from);
        if (c !== 1) { fault(e.key, 'from occurs ' + c + ' times: ' + p.from.slice(0, 70)); continue; }
        neu = neu.replace(p.from, () => p.to);
      }
    }
    if (neu == null) { fault(e.key, 'no new text'); continue; }
    if (neu === old) fault(e.key, 'new equals old');
    body = [...fence('old', old), ...fence('new', neu)];
    e.neuText = neu;
  } else if (e.form === 'after') {
    if (count(base, old) !== 1) fault(e.key, 'anchor occurs ' + count(base, old) + ' times');
    if (e.neu == null) { fault(e.key, 'no new text'); continue; }
    body = [...fence('after', old), ...fence('new', e.neu)];
    e.neuText = e.neu;
  } else if (e.form === 'range') {
    const from = L[e.a - 1], to = L[e.b - 1];
    if (count(base, from + '\n') !== 1) fault(e.key, 'from line not unique');
    if (count(base, '\n' + to + '\n') !== 1) fault(e.key, 'to line not unique');
    if (e.neu == null) { fault(e.key, 'no new text'); continue; }
    const dg = sha(old);
    body = ['Range digest: `' + dg + '` (the ' + (e.b - e.a + 1) + ' lines replaced).', '', ...fence('from', from), ...fence('to', to), ...fence('new', e.neu)];
    e.neuText = e.neu;
  }
  out.push(...head, ...body, '');
}
const fill = (t) => t.replace(/\{\{([^}]+)\}\}/g, (m, k) => { if (!keys.has(k)) { fault('fill', 'no key ' + k); return m; } return keys.get(k); });
const head = fill(readFileSync(headPath, 'utf8')), tail = fill(readFileSync(tailPath, 'utf8'));
for (const e of entries) for (const f of ['title', 'where', 'reason', 'source']) if (/\{\{/.test(e[f] || '')) e[f] = fill(e[f]);
// a second pass so that {{key}} inside where/reason/source of entries is filled in the output
const body = fill(out.join('\n'));
writeFileSync(outPath, head.replace(/\n*$/, '\n\n') + body.replace(/\n*$/, '\n\n') + tail.replace(/\n*$/, '\n'));
console.log('entries', entries.length, 'by letter', JSON.stringify(n), 'faults', faults);
for (const e of entries) console.log(e.id.padEnd(4), e.form.padEnd(6), String(e.a).padStart(4) + (e.b !== e.a ? '-' + e.b : ''), e.key);
process.exitCode = faults ? 1 : 0;
