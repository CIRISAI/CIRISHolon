// Lean duplicate finder: node dups.mjs <lean/CIRISHolon dir> <out.json>
// Extracts every theorem and lemma, normalises its statement, and groups equal statements and restatements.
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2];
const out = process.argv[3];
const files = fs.readdirSync(dir).filter(f => f.endsWith('.lean')).sort();

const ID = /[\p{L}_][\p{L}\p{N}_'!?₀-₉ᵢ-ᵪ]*(?:\.[\p{L}_][\p{L}\p{N}_'!?₀-₉ᵢ-ᵪ]*)*/gu;
const OPEN = '([{⟨⦃', CLOSE = ')]}⟩⦄';

function stripComments(s) {
  let r = '', i = 0, depth = 0;
  while (i < s.length) {
    if (s.startsWith('/-', i)) { depth++; i += 2; continue; }
    if (depth && s.startsWith('-/', i)) { depth--; i += 2; continue; }
    if (depth) { if (s[i] === '\n') r += '\n'; i++; continue; }
    if (s.startsWith('--', i)) { while (i < s.length && s[i] !== '\n') i++; continue; }
    r += s[i++];
  }
  return r;
}

// index of the first ':=' at bracket depth 0
function topAssign(s) {
  let d = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (OPEN.includes(c)) d++;
    else if (CLOSE.includes(c)) d--;
    else if (d === 0 && c === ':' && s[i + 1] === '=') return i;
    else if (d === 0 && c === '\n' && /^\n\s*\|\s[^\n]*=>/.test(s.slice(i, i + 200))) return i; // pattern-matching definition
  }
  return -1;
}

function readGroup(s, i) { // s[i] is an opener; return end index (exclusive)
  let d = 0;
  for (let j = i; j < s.length; j++) {
    if (OPEN.includes(s[j])) d++;
    else if (CLOSE.includes(s[j])) { d--; if (d === 0) return j + 1; }
  }
  return s.length;
}

// namespaces declared anywhere in the tree: their components are stripped from qualified names
const nsComponents = new Set(['CIRISHolon']);
for (const f of files) {
  for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/^namespace\s+(\S+)/gm))
    for (const c of m[1].split('.')) nsComponents.add(c);
}

function shortName(id) {
  const parts = id.split('.');
  let k = 0;
  while (k < parts.length - 1 && (nsComponents.has(parts[k]) || parts[k] === 'Real')) k++;
  return parts.slice(k).join('.');
}

function normalise(binders, type) {
  const names = [];
  for (const b of binders) {
    if (b.kind === '[') continue;
    for (const n of b.names) names.push(n);
  }
  // bound variables inside the statement
  const boundRe = /(∀|∃!?|fun|λ|∑|∏)\s+([^,:=]+?)(?=\s*(?:[,:]|=>|∈))/gu;
  for (const m of type.matchAll(boundRe)) {
    for (const n of m[2].replace(/[()⦃⦄{}\[\]]/g, ' ').split(/\s+/)) if (n && /^[\p{L}_]/u.test(n)) names.push(n);
  }
  const map = new Map();
  for (const n of names) if (!map.has(n) && n !== '_') map.set(n, `v${map.size}`);
  const ren = s => s.replace(/π/g, 'Real.pi').replace(ID, id => {
    const h = id.split('.')[0];
    return map.has(h) ? map.get(h) + id.slice(h.length) : shortName(id);
  });
  const bs = binders.map(b => b.kind === '['
    ? '[' + ren(b.text) + ']'
    : b.kind + b.names.map(n => map.get(n) ?? n).join(' ') + ' : ' + ren(b.type) + b.close);
  const ty = ren(type);
  const sq = s => s.replace(/\s+/g, ' ').replace(/\s*([(),:\[\]{}⟨⟩])\s*/g, '$1').trim();
  return { key: sq(bs.join(' ') + ' ⊢ ' + ty), concl: sq(ty), hyps: bs.map(sq) };
}

function parseBinders(sig) {
  const binders = [];
  let i = 0;
  for (;;) {
    while (i < sig.length && /\s/.test(sig[i])) i++;
    const c = sig[i];
    if (c === undefined) break;
    if ('({[⦃'.includes(c)) {
      const e = readGroup(sig, i);
      const inner = sig.slice(i + 1, e - 1);
      if (c === '[') binders.push({ kind: '[', text: inner, close: ']' });
      else {
        const k = inner.indexOf(':');
        const names = k < 0 ? inner.trim().split(/\s+/) : inner.slice(0, k).trim().split(/\s+/);
        const type = k < 0 ? '' : inner.slice(k + 1);
        binders.push({ kind: c, names, type, close: sig[e - 1] });
      }
      i = e;
    } else if (c === ':') { return { binders, type: sig.slice(i + 1) }; }
    else { // untyped binder name before ':'
      const m = /^[^\s:({\[⦃]+/u.exec(sig.slice(i));
      if (!m) break;
      binders.push({ kind: '(', names: [m[0]], type: '_', close: ')' });
      i += m[0].length;
    }
  }
  return { binders, type: '' };
}

const decls = [];
const DECL = /^(?:@\[[^\]]*\]\s*)?(?:private\s+|protected\s+|nonrec\s+)*(theorem|lemma)\s+(\S+)/;
const TOP = /^(?:@\[|\/--|\/-|theorem|lemma|def|noncomputable|structure|instance|abbrev|namespace|end\b|section|open|example|variable|private|protected|class|inductive|#|set_option|attribute|local|scoped|macro|syntax|notation|universe|import|omit|include|mutual)/;

for (const f of files) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  const lines = text.split('\n');
  const ns = [];
  for (let li = 0; li < lines.length; li++) {
    const L = lines[li];
    let m;
    if ((m = /^namespace\s+(\S+)/.exec(L))) { ns.push(m[1]); continue; }
    if ((m = /^end\s+(\S+)/.exec(L)) && ns.length && ns[ns.length - 1] === m[1]) { ns.pop(); continue; }
    if (!(m = DECL.exec(L))) continue;
    let j = li + 1;
    while (j < lines.length && !(lines[j].length && TOP.test(lines[j]))) j++;
    const raw = stripComments(lines.slice(li, j).join('\n'));
    const afterName = raw.slice(raw.indexOf(m[2]) + m[2].length);
    const a = topAssign(afterName);
    const sig = a < 0 ? afterName : afterName.slice(0, a);
    const proof = a < 0 ? '' : afterName.slice(a + 2).trim();
    const { binders, type } = parseBinders(sig);
    const nrm = normalise(binders, type);
    const full = (ns.length ? ns[ns.length - 1] + '.' : '') + m[2];
    decls.push({ file: f, line: li + 1, name: m[2], full, ns: ns[ns.length - 1] ?? '', ...nrm, proof, rawType: type, rawBinders: binders });
  }
}

// restatements: the whole proof is one other theorem, applied, projected or simp'd
const byShort = new Map();
for (const d of decls) {
  for (const k of [d.name, shortName(d.full)]) {
    if (!byShort.has(k)) byShort.set(k, []);
    byShort.get(k).push(d);
  }
}
const REST = /^(?:by\s+)?(?:exact\s+|simpa(?:\s+\[[^\]]*\])?\s+using\s+|apply\s+)?\(?@?([\p{L}_][\p{L}\p{N}_'!?₀-₉.]*)([^;\n]*)$/u;
for (const d of decls) {
  const p = d.proof.replace(/\s+/g, ' ').trim();
  if (!p || p.length > 160 || /<;>|;| by /.test(p.replace(/^by /, ''))) continue;
  const m = REST.exec(p);
  if (!m) continue;
  const head = m[1].replace(/\.(1|2|mp|mpr|symm|le|lt|ne|ne')$/,'').replace(/(\.(1|2))+$/,'');
  const cands = byShort.get(head) ?? byShort.get(shortName(head)) ?? byShort.get(head.split('.').pop());
  if (!cands) continue;
  const ok = cands.filter(c => c !== d && (head.includes('.') ? head.endsWith(c.name) : true));
  const tgt = ok.find(c => c.key === d.key) ?? ok.find(c => c.file === d.file) ?? ok[0];
  if (tgt) d.restates = { target: `${tgt.file}:${tgt.line} ${tgt.full}`, via: p.slice(0, 120) };
}

function groups(keyf, filter) {
  const g = new Map();
  for (const d of decls) {
    const k = keyf(d);
    if (!filter(d, k)) continue;
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(d);
  }
  return [...g.entries()].filter(([, v]) => v.length > 1).sort((a, b) => b[1].length - a[1].length);
}
const same = groups(d => d.key, () => true);
const sameKeys = new Set(same.map(([k]) => k));
const concl = groups(d => d.concl, (d, k) => k.length >= 30 && !sameKeys.has(d.key));

const fmt = d => `${d.file}:${d.line} ${d.full}`;
const res = {
  files: files.length,
  theorems: decls.length,
  sameStatement: same.map(([k, v]) => ({ statement: k, members: v.map(fmt) })),
  sameConclusionDifferentHypotheses: concl.map(([k, v]) => ({ conclusion: k, members: v.map(d => ({ at: fmt(d), hyps: d.hyps })) })),
  restatements: decls.filter(d => d.restates).map(d => ({ at: fmt(d), ...d.restates })),
};
fs.writeFileSync(out, JSON.stringify(res, null, 1));

// conjunct index: every top-level conjunct of every conclusion, its free variables named by their binder's type
function splitAnd(s) {
  const parts = []; let d = 0, last = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (OPEN.includes(c)) d++; else if (CLOSE.includes(c)) d--;
    else if (d === 0 && c === '∧') { parts.push(s.slice(last, i)); last = i + 1; }
  }
  parts.push(s.slice(last));
  return parts.map(p => p.trim()).filter(Boolean);
}
function stripParens(p) {
  p = p.trim();
  while (p.startsWith('(') && readGroup(p, 0) === p.length) p = p.slice(1, -1).trim();
  return p;
}
function conjuncts(d, deep = 2) {
  const out = [];
  const typeOf = new Map();
  for (const b of d.rawBinders) if (b.kind !== '[') for (const n of b.names) typeOf.set(n, '#' + shortName((b.type.trim().split(/\s+/)[0] || '_')));
  const walk = (t, lvl) => {
    for (const p of splitAnd(t)) {
      const q = stripParens(p);
      if (lvl < deep && splitAnd(q).length > 1) walk(q, lvl + 1);
      else out.push(q);
    }
  };
  walk(d.rawType, 0);
  return out.map(c => {
    const n = normalise([], c.replace(ID, id => { const h = id.split('.')[0]; return typeOf.has(h) ? typeOf.get(h) + id.slice(h.length) : id; }));
    return n.concl;
  });
}
function closedForm(d) {
  const bs = d.rawBinders.filter(b => b.kind !== '[');
  if (!bs.length) return null;
  let t = '';
  for (const b of bs) {
    const hyp = b.names.every(n => /^(h|_)/.test(n));
    t += hyp ? `${b.type.trim()} → ` : `∀ (${b.names.join(' ')} : ${b.type.trim()}), `;
  }
  return normalise([], t + d.rawType).concl;
}
const conjIndex = new Map();
for (const d of decls) {
  d.conj = conjuncts(d);
  const cf = closedForm(d);
  if (cf) d.conj = [...d.conj, cf];
  for (const c of new Set(d.conj)) {
    if (!conjIndex.has(c)) conjIndex.set(c, []);
    conjIndex.get(c).push(d);
  }
}
const chain = decls.find(d => d.name === 'short_chain');
res.shortChain = chain ? conjuncts(chain).map((c, i) => ({
  i: i + 1, conjunct: c,
  statedBy: (conjIndex.get(c) ?? []).filter(x => x !== chain).map(fmt),
})) : [];
const entry = /^(end_to_end|short_chain|rca_end_to_end|contact_end_to_end|step\d|straight_line|chain)/;
const eps = decls.filter(d => entry.test(d.name) || d.name === 'tower');
res.entryPoints = eps.map(d => ({ at: fmt(d), conjuncts: conjuncts(d).length,
  sharesWith: Object.fromEntries(eps.filter(e => e !== d).map(e => [e.full, conjuncts(d).filter(c => conjuncts(e).includes(c)).length]).filter(([, n]) => n > 0)) }));

// hypotheses proved elsewhere: a hypothesis whose statement, with every variable a wildcard, a theorem's conclusion is
const wild = (binders, type) => {
  const vars = new Set(binders.filter(b => b.kind !== '[').flatMap(b => b.names));
  return normalise([], type.replace(ID, id => vars.has(id.split('.')[0]) ? '_' + id.slice(id.split('.')[0].length) : id)).concl;
};
const conclWild = new Map();
for (const d of decls) {
  for (const p of splitAnd(stripParens(d.rawType))) {
    const k = wild(d.rawBinders, stripParens(p));
    if (k.length < 12) continue;
    if (!conclWild.has(k)) conclWild.set(k, []);
    conclWild.get(k).push(d);
  }
}
res.dischargeable = [];
for (const d of decls) {
  for (const b of d.rawBinders) {
    if (b.kind === '[' || !b.names.every(n => /^h/.test(n))) continue;
    const k = wild(d.rawBinders, b.type);
    const hits = (conclWild.get(k) ?? []).filter(x => x !== d);
    if (hits.length) res.dischargeable.push({ at: fmt(d), hypothesis: `${b.names.join(' ')} : ${b.type.replace(/\s+/g, ' ').trim()}`, provedBy: hits.slice(0, 6).map(fmt), more: Math.max(0, hits.length - 6) });
  }
}
// structure fields that are propositions, and theorems stating the same
res.structures = [];
for (const f of files) {
  const text = stripComments(fs.readFileSync(path.join(dir, f), 'utf8'));
  for (const m of text.matchAll(/^structure\s+(\S+)([^\n]*)\swhere\n((?:[ \t]+[^\n]*\n|\n)*)/gm)) {
    const fields = [];
    for (const fm of m[3].matchAll(/^  (\S+)\s*:\s*((?:[^\n]|\n    )*)/gm)) {
      const type = fm[2].replace(/\s+/g, ' ').trim();
      const prop = /[=<≤↔∧∃∀≠]|^[A-Z][\w.]*\.[A-Z]/.test(type) && !/^(ℝ|ℚ|ℕ|ℤ)\b/.test(type) && !/→\s*(ℝ|ℚ|ℕ|Bool)\s*$/.test(type);
      const n = normalise([], type).concl;
      fields.push({ field: fm[1], type, prop, statedBy: prop ? (conclWild.get(n) ?? []).map(fmt) : [] });
    }
    res.structures.push({ at: `${f}:${text.slice(0, m.index).split('\n').length}`, name: m[1], fields });
  }
}
console.log(`dischargeable hypotheses ${res.dischargeable.length}; structures ${res.structures.length}`);
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(`short_chain conjuncts ${res.shortChain.length}; entry points ${res.entryPoints.length}`);

console.log(`files ${res.files} theorems ${res.theorems} same-statement clusters ${same.length} (decls ${same.reduce((s, [, v]) => s + v.length, 0)}) same-conclusion clusters ${concl.length} restatements ${res.restatements.length}`);
