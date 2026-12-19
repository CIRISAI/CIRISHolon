#!/usr/bin/env node
// B16a CONE-WITHIN, gate G4: a comparator, not a verdict.
// Compares, after whitespace is normalised, (i) the signature of cone_within in a Lean file with the stake's
// section 3.2 and (ii) the four definitions crossResidual, quad, coneBound, EffectiveConeWithin with section 3.1,
// and greps section 5's items 1 to 4 and 7 on the binders. It REPORTS a class: SAME, ONE-K (the kind), OTHER, ABSENT.
// Usage: node conformance/unify/b16a_runs/statement_check.mjs [--lean <file>] [--stake <file>]
// Exit 0 whenever it could read both files; the class is on the line "class: ...".
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const leanPath = arg('--lean', join(root, 'lean/CIRISHolon/ConeQuant.lean'));
const stakePath = arg('--stake', join(root, 'conformance/unify/B16A_CONE_THEOREM_STAKE.md'));
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// ---- the stake's two code blocks
const stake = readFileSync(stakePath, 'utf8');
function blockAfter(heading) {
  const h = stake.indexOf(heading);
  if (h < 0) throw new Error(`stake: heading not found: ${heading}`);
  const a = stake.indexOf('```lean\n', h);
  const b = stake.indexOf('\n```', a);
  return stake.slice(a + 8, b);
}
const stripComments = (s) => s.replace(/\/-[\s\S]*?-\//g, '').replace(/--.*$/gm, '');
const block31 = stripComments(blockAfter('### 3.1 Definitions'));
const block32 = stripComments(blockAfter('### 3.2 The theorem'));

const DEFS = [['def', 'crossResidual'], ['def', 'quad'], ['def', 'coneBound'], ['structure', 'EffectiveConeWithin']];
const TOP = /^(theorem|def|structure|lemma|abbrev|instance|end|namespace|section|open|noncomputable|private|protected|@\[|set_option|variable|#)/;
function declOf(text, kw, name) {
  const lines = text.split('\n');
  const i = lines.findIndex((l) => new RegExp(`^${kw} ${name}\\b`).test(l));
  if (i < 0) return null;
  let j = i + 1;
  while (j < lines.length && !TOP.test(lines[j])) j++;
  return norm(lines.slice(i, j).join('\n'));
}

// ---- the Lean file
const leanRaw = readFileSync(leanPath, 'utf8');
const lean = stripComments(leanRaw);

const report = [];
const defDiff = [];
for (const [kw, name] of DEFS) {
  const want = declOf(block31, kw, name);
  const got = declOf(lean, kw, name);
  if (want === null) throw new Error(`stake: definition ${name} not found in section 3.1`);
  const same = got === want;
  report.push(`definition ${name}: ${got === null ? 'ABSENT' : same ? 'same' : 'DIFFERS'}`);
  if (!same) { defDiff.push(name); if (got !== null) report.push(`  staked: ${want}\n  file:   ${got}`); }
}

// signature: from "theorem cone_within" to the ":=" that ends it
const wantSig = norm(block32);
let gotSig = null;
{
  const m = /^theorem cone_within\b/m.exec(lean);
  if (m) {
    const rest = lean.slice(m.index);
    const e = rest.indexOf(':=');
    gotSig = norm(rest.slice(0, e));
  }
}
report.push(`signature cone_within: ${gotSig === null ? 'ABSENT' : gotSig === wantSig ? 'same' : 'DIFFERS'}`);

// binders and conclusion: split at the colon at bracket depth 0
function split(sig) {
  const binders = []; let depth = 0, start = -1, i = 0;
  const open = '({[', close = ')}]';
  for (; i < sig.length; i++) {
    const ch = sig[i];
    if (open.includes(ch)) { if (depth === 0) start = i; depth++; }
    else if (close.includes(ch)) { depth--; if (depth === 0) binders.push(sig.slice(start, i + 1)); }
    else if (ch === ':' && depth === 0) break;
  }
  return { binders, conclusion: norm(sig.slice(i + 1)) };
}
const want = split(wantSig);
const got = gotSig === null ? null : split(gotSig);

// section 5's greps, on the binders of the file's cone_within (items 1 to 4) and on the file (item 7)
let forbidden = 0;
const greps = [];
if (got) {
  const b = got.binders.join(' ');
  const count = (re) => (b.match(re) || []).length;
  const items = [
    ['item 1: EffectiveCone in a binder', /EffectiveCone(?!Within)/g],
    ['item 1: EffectiveConeWithin in a binder', /EffectiveConeWithin/g],
    ['item 1: Real.sqrt in a binder', /Real\.sqrt|√/g],
    ['item 1: a binder (c : ...)', /[({]\s*c\s*:/g],
    ['item 3: structure on S (Nonempty, Fintype, Finite, DecidableEq, Inhabited)', /\b(Nonempty|Fintype|Finite|DecidableEq|Inhabited)\b/g],
    ['item 4: a second species variable in a binder (s\', s₁, s₂)', /\bs'|s₁|s₂/g],
  ];
  for (const [what, re] of items) { const n = count(re); forbidden += n; greps.push(`${what}: ${n}`); }
  // item 2: a binder that mentions an entry of D and is not one of the four residual binders
  const residual = new Set(['axis', 'symm', 'cyc', 'refl']);
  let n2 = 0;
  for (const bd of got.binders) {
    const name = bd.slice(1).split(':')[0].trim();
    if (/\bD s\b/.test(bd) && !residual.has(name)) n2++;
  }
  forbidden += n2; greps.push(`item 2: a binder on an entry of D outside axis, symm, cyc, refl: ${n2}`);
}
const n7 = (lean.match(/\bsorry\b|\baxiom\b|\bnative_decide\b/g) || []).length;
greps.push(`item 7: sorry, axiom or native_decide in the file (comments removed): ${n7}`);
forbidden += n7;
const exact = (leanRaw.match(/cone_iff_cross|contact_end_to_end/g) || []).length;
greps.push(`G4b's grep: cone_iff_cross or contact_end_to_end named in the source (comments included): ${exact}`);

// ---- the class
function coneBoundK3() {
  // the same six arguments, the same two branches, a constant made larger
  const w = declOf(block31, 'def', 'coneBound'), g = declOf(lean, 'def', 'coneBound');
  const head = 'def coneBound (c2 eps da ds dc dr : ℝ) : ℝ :=';
  if (!g || !g.startsWith(head)) return false;
  const strip = (s) => s.replace(/\b\d+(\.\d+)?\s*\*\s*/g, '').replace(/\s*[*/]\s*\d+(\.\d+)?\b/g, '');
  const body = (s) => s.slice(head.length).trim();
  if (strip(body(g)) !== strip(body(w))) return false;
  if (!/^max \(.*\) \(.*\)$/.test(body(g))) return false;
  const js = (s) => s.replace(/^max \((.*)\) \((.*)\)$/, 'Math.max(($1), ($2))');
  if (!/^[\sc2epsdar0-9.+*/()Mathmx,]*$/.test(js(body(g)))) return false;
  const f = (s) => new Function('c2', 'eps', 'da', 'ds', 'dc', 'dr', `return ${js(body(s))};`);
  const fw = f(w), fg = f(g);
  let larger = false;
  for (let i = 0; i < 2000; i++) {
    const a = [0, 1, 2, 3, 4, 5].map((k) => ((i * 7919 + k * 104729) % 1000) / 250 + 0.01);
    const x = fw(...a), y = fg(...a);
    if (y < x - 1e-12) return false;
    if (y > x + 1e-12) larger = true;
  }
  return larger;
}
let cls, why = '';
if (got === null) { cls = 'ABSENT'; why = 'no theorem cone_within in the file'; }
else if (forbidden > 0) { cls = 'OTHER'; why = `${forbidden} forbidden occurrence(s)`; }
else if (gotSig === wantSig && defDiff.length === 0) { cls = 'SAME'; }
else if (gotSig === wantSig && defDiff.length === 1 && defDiff[0] === 'coneBound' && coneBoundK3()) {
  cls = 'ONE-K (K3)'; why = 'a constant in coneBound made larger; the same six arguments, the same two branches';
} else if (defDiff.length === 0 && got.conclusion === want.conclusion) {
  const extra = got.binders.filter((b) => !want.binders.includes(b));
  const missing = want.binders.filter((b) => !got.binders.includes(b));
  const nameOf = (b) => b.slice(1).split(':')[0].trim();
  const isK2 = (b) => /^\[(Nonempty|Fintype|Finite|DecidableEq|Inhabited) S\]$/.test(b) || /^\(\w+ : (Nonempty|Finite) S\)$/.test(b);
  if (missing.length === 0 && extra.length > 0 && extra.every(isK2)) { cls = 'ONE-K (K2)'; why = `S given structure: ${extra.join(' ')}`; }
  else if (extra.length > 0 && missing.every((b) => ['symm', 'cyc'].includes(nameOf(b))) &&
    extra.every((b) => ['symm', 'cyc'].includes(nameOf(b)) ? /=/.test(b) && !/≤|</.test(b) : /quad \(D s\)/.test(b))) {
    cls = 'ONE-K (K4)'; why = `a further symmetry hypothesis: ${extra.join(' ')}`;
  } else if (extra.length > 0 && missing.length > 0 && missing.every((b) => ['he', 'hb', 'ht'].includes(nameOf(b))) &&
    extra.every((b) => ['he', 'hb', 'ht'].includes(nameOf(b)) || /^\([\w\s']+ : (ℝ|S → ℝ)\)$/.test(b) || /^\(\w+ : 0 < \w+\)$/.test(b))) {
    cls = 'ONE-K (K5)'; why = `positivity given as margins: ${extra.join(' ')}`;
  } else { cls = 'OTHER'; why = 'the signature differs outside kinds K2 to K5'; }
} else { cls = 'OTHER'; why = defDiff.length ? `definition(s) differ outside K3: ${defDiff.join(', ')}` : 'the signature differs'; }

console.log(`statement_check: ${leanPath.replace(root + '/', '')} against ${stakePath.replace(root + '/', '')}`);
for (const r of report) console.log(r);
for (const g of greps) console.log(g);
console.log(`forbidden occurrences: ${forbidden}`);
console.log(`definitions that differ: ${defDiff.length}${defDiff.length ? ' (' + defDiff.join(', ') + ')' : ''}`);
console.log(`class: ${cls}${why ? ' -- ' + why : ''}`);
