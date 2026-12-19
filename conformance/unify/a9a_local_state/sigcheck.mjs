#!/usr/bin/env node
// Gate G4 of conformance/unify/A9A_LOCAL_STATE_STAKE_2.md (frozen at 2082dcf2): SIGNATURE AND BODY.
//
// Compares the frozen file lean/CIRISHolon/LocalState.lean with the draft lean/CIRISHolon/LocalStateDraft.lean AT
// THE FROZEN COMMIT, token for token (comments and docstrings dropped, whitespace ignored). It covers:
//   * every theorem and lemma of the draft: its statement (name, binders, type, and any `omit ... in` /
//     `open ... in` prefix) must be the same; its proof must be the same unless the draft's proof is `sorry`;
//   * the BODIES of the definitions the stake lists in G4 (and every other def / abbrev / structure / inductive /
//     instance of the draft): the whole declaration must be the same;
//   * the scope of each covered item: the `variable` commands in force where it stands must be the same;
//   * no definition may be added that a covered item uses: a def / abbrev / structure / inductive / instance in the
//     frozen file that the draft lacks is a difference if its name occurs as a token in any covered statement or
//     body (it would change or shadow what the item says). One that no covered item names is proof material, like
//     a theorem or lemma added in the frozen file: both are listed as helpers of the proofs, not counted.
// Gate condition: 0 differences, apart from proofs that replace a `sorry`.
//
// Usage (from the repository root or anywhere inside it):
//   node conformance/unify/a9a_local_state/sigcheck.mjs              the gate on lean/CIRISHolon/LocalState.lean
//   node conformance/unify/a9a_local_state/sigcheck.mjs --frozen F   the gate on file F
//   node conformance/unify/a9a_local_state/sigcheck.mjs --plants     plants P-K, P-L, P-Q (and the self-check)
// Exit 0 when the gate (or every plant) holds, 1 otherwise.

import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FROZEN_COMMIT = '2082dcf2bc2f38e44e1b41c191664f66943bdc08';
const DRAFT_PATH = 'lean/CIRISHolon/LocalStateDraft.lean';
const here = dirname(fileURLToPath(import.meta.url));
const root = execFileSync('git', ['-C', here, 'rev-parse', '--show-toplevel']).toString().trim();

// The bodies G4 names (section 7 of the stake). Every one must be found in the draft.
const LISTED = `Carried SiteReaders SetIdx CellIdx CellIdxNone ExclModeIdx ruleCount localModes siteFactor jointCount
exclModeCount relabel relabelMat signC sectorProj liftIdx liftMat readOne frameRead labelRead frameW beat attach0
traceW keptW freshBeatW siteReadOne siteFrameRead siteLift siteBeatMat relabelS sectorProjS attach0S traceS keptS
freshBeatS onOne pairEnc onTwo pairEncW pairEncLab siteFrame siteBeat WalkMode walkTravel walkBeatW walkBeatS
keptStateW keptStateS pairMargR readersW readersS bit3 ones3 evenRec oddRec pairMarg8 spinSign aDeg nAxis AClass
classA loneKW loneCarriedW loneKS loneCarriedS JointSeesW JointSeesS patW bitSign recIdx`.split(/\s+/).filter(Boolean);

// ---- lexing --------------------------------------------------------------------------------------------------
function stripComments(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    if (src.startsWith('/-', i)) {
      let depth = 1;
      i += 2;
      while (i < n && depth > 0) {
        if (src.startsWith('/-', i)) { depth++; i += 2; }
        else if (src.startsWith('-/', i)) { depth--; i += 2; }
        else { if (src[i] === '\n') out += '\n'; i++; }
      }
      out += ' ';
    } else if (src.startsWith('--', i)) {
      while (i < n && src[i] !== '\n') i++;
    } else if (src[i] === '"') {
      // a string literal, kept whole
      let j = i + 1;
      while (j < n && src[j] !== '"') { if (src[j] === '\\') j++; j++; }
      out += src.slice(i, j + 1);
      i = j + 1;
    } else {
      out += src[i];
      i++;
    }
  }
  return out;
}

const IDENT = /^[\p{L}_][\p{L}\p{N}_'!?.₀-₉]*/u;
function tokenize(text) {
  const toks = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (/\s/.test(c)) { i++; continue; }
    const rest = text.slice(i);
    let m = rest.match(IDENT);
    if (m) { toks.push(m[0]); i += m[0].length; continue; }
    m = rest.match(/^[0-9][0-9.]*/);
    if (m) { toks.push(m[0]); i += m[0].length; continue; }
    m = rest.match(/^(:=|=>|->|<-|<;>|\|\||&&|==|!=|≠|\.\.|::|\^|<\||\|>)/);
    if (m) { toks.push(m[0]); i += m[0].length; continue; }
    if (c === '"') {
      let j = i + 1;
      while (j < text.length && text[j] !== '"') { if (text[j] === '\\') j++; j++; }
      toks.push(text.slice(i, j + 1));
      i = j + 1;
      continue;
    }
    const cp = String.fromCodePoint(text.codePointAt(i));
    toks.push(cp);
    i += cp.length;
  }
  return toks;
}

// ---- splitting into top-level commands (a command starts at column 0) -------------------------------------------
const DECL_KW = new Set(['theorem', 'lemma', 'def', 'abbrev', 'structure', 'inductive', 'instance', 'example']);
const SCOPE_KW = new Set(['namespace', 'section', 'end', 'variable', 'open', 'omit', 'noncomputable', 'import',
  'universe', 'set_option', 'attribute', '#guard_msgs', 'private', 'protected', '@[']);

function commands(src) {
  const lines = stripComments(src).split('\n');
  const cmds = [];
  let cur = null;
  for (const line of lines) {
    if (line.length > 0 && !/^\s/.test(line)) {
      if (cur) cmds.push(cur);
      cur = line + '\n';
    } else if (cur !== null) {
      cur += line + '\n';
    } else if (line.trim() !== '') {
      cur = line + '\n';
    }
  }
  if (cur) cmds.push(cur);
  return cmds.map(tokenize).filter((t) => t.length > 0);
}

// Return the covered items of a file: { key, kind, name, scope, stmt, proof, all }.
function items(src) {
  const cmds = commands(src);
  const scopes = [[]]; // a stack of variable lists
  const out = [];
  let pendingPrefix = [];
  for (const t of cmds) {
    let k = 0;
    // `omit ... in` and `open ... in` apply to the next command only
    if ((t[0] === 'omit' || t[0] === 'open') && t[t.length - 1] === 'in' && !t.some((x, j) => j > 0 && DECL_KW.has(x))) {
      pendingPrefix = pendingPrefix.concat(t);
      continue;
    }
    if (t[0] === 'namespace' || t[0] === 'section' || (t[0] === 'noncomputable' && t[1] === 'section')) {
      scopes.push([]);
      pendingPrefix = [];
      continue;
    }
    if (t[0] === 'end') { if (scopes.length > 1) scopes.pop(); pendingPrefix = []; continue; }
    if (t[0] === 'variable') { scopes[scopes.length - 1].push(t.join(' ')); pendingPrefix = []; continue; }
    // a declaration may carry `open ... in` / `omit ... in` on the same command, and modifiers
    let prefix = pendingPrefix;
    pendingPrefix = [];
    while (k < t.length && !DECL_KW.has(t[k])) k++;
    if (k >= t.length) continue; // import, open, set_option ... : not an item
    prefix = prefix.concat(t.slice(0, k));
    const kind = t[k];
    if (kind === 'example') {
      out.push({ key: `example#${out.filter((o) => o.kind === 'example').length}`, kind, name: null,
        scope: scopes.flat().join(' | '), stmt: prefix.concat(t.slice(k)).join(' '), proof: '', all: t.join(' ') });
      continue;
    }
    const name = t[k + 1];
    // the statement ends at the first `:=` at bracket depth 0 (or at `|` / `where` for defs by cases)
    let depth = 0;
    let s = k + 2;
    for (; s < t.length; s++) {
      const x = t[s];
      if ('([{⟨'.includes(x)) depth++;
      else if (')]}⟩'.includes(x)) depth--;
      else if (depth === 0 && (x === ':=' || x === 'where' || (x === '|' && kind !== 'theorem' && kind !== 'lemma'))) break;
    }
    const stmt = prefix.concat(t.slice(k, s)).join(' ');
    const proof = t.slice(s).join(' ');
    out.push({ key: `${kind === 'lemma' ? 'theorem' : kind}:${name}`, kind, name,
      scope: scopes.flat().join(' | '), stmt, proof, all: prefix.concat(t.slice(k)).join(' ') });
  }
  return out;
}

const isThm = (it) => it.kind === 'theorem' || it.kind === 'lemma';
const isSorryProof = (p) => /^:= (by )?sorry$/.test(p.trim());

function compare(draftSrc, frozenSrc) {
  const D = items(draftSrc);
  const F = items(frozenSrc);
  const fmap = new Map();
  for (const it of F) fmap.set(it.key, it);
  const dmap = new Map();
  for (const it of D) dmap.set(it.key, it);
  const diffs = [];
  const replaced = [];
  for (const d of D) {
    if (d.kind === 'example') continue; // the #guard_msgs plant blocks are G3's, compared below as a whole
    const f = fmap.get(d.key);
    if (!f) { diffs.push(`${d.key}: missing in the frozen file`); continue; }
    if (f.scope !== d.scope) diffs.push(`${d.key}: the variables in scope differ`);
    if (isThm(d)) {
      if (f.stmt !== d.stmt) diffs.push(`${d.key}: statement differs`);
      if (isSorryProof(d.proof)) {
        if (f.proof !== d.proof) replaced.push(d.name);
      } else if (f.proof !== d.proof) diffs.push(`${d.key}: a proof that was not a sorry changed`);
    } else if (f.all !== d.all) {
      diffs.push(`${d.key}: body differs`);
    }
  }
  const dEx = D.filter((x) => x.kind === 'example').map((x) => x.all);
  const fEx = F.filter((x) => x.kind === 'example').map((x) => x.all);
  for (const e of dEx) if (!fEx.includes(e)) diffs.push(`example (a #guard_msgs plant block) missing or changed: ${e.slice(0, 80)}`);
  const added = [];
  // every token of every covered statement and body of the draft (theorem statements, def bodies)
  const coveredTokens = new Set();
  for (const d of D) {
    if (d.kind === 'example') continue;
    for (const t of (isThm(d) ? d.stmt : d.all).split(' ')) coveredTokens.add(t);
  }
  for (const f of F) {
    if (f.kind === 'example') { if (!dEx.includes(f.all)) added.push(`example: ${f.all.slice(0, 60)}`); continue; }
    if (dmap.has(f.key)) continue;
    if (isThm(f)) { added.push(f.key); continue; }
    const short = f.name.split('.').pop();
    if (coveredTokens.has(f.name) || coveredTokens.has(short)) {
      diffs.push(`${f.key}: a definition added whose name a covered statement or body uses`);
    } else {
      added.push(`${f.key} (definition used by proofs only)`);
    }
  }
  // every listed body must exist in the draft
  const missingListed = LISTED.filter((nm) => !D.some((d) => d.name === nm && !isThm(d)));
  return { diffs, replaced, added, missingListed, nDraft: D.length, nFrozen: F.length,
    nThm: D.filter(isThm).length, nSorry: D.filter((d) => isThm(d) && isSorryProof(d.proof)).length };
}

function draftAtFreeze() {
  return execFileSync('git', ['-C', root, 'show', `${FROZEN_COMMIT}:${DRAFT_PATH}`]).toString();
}

function report(label, r) {
  console.log(`${label}: ${r.diffs.length} difference(s); ${r.replaced.length} sorry proof(s) replaced; ` +
    `${r.added.length} helper(s) added; draft items ${r.nDraft} (theorems ${r.nThm}, of them sorry ${r.nSorry}); ` +
    `listed bodies not found in the draft: ${r.missingListed.length}`);
  for (const d of r.diffs) console.log(`  DIFF ${d}`);
  if (r.missingListed.length) console.log(`  LISTED NOT FOUND ${r.missingListed.join(' ')}`);
}

const args = process.argv.slice(2);
const draft = draftAtFreeze();
const work = readFileSync(join(root, DRAFT_PATH), 'utf8');
if (work !== draft) console.log(`note: ${DRAFT_PATH} in the tree differs from the frozen commit; the frozen commit's text is used`);

if (args.includes('--plants')) {
  let ok = true;
  const self = compare(draft, draft);
  report('self-check (draft against draft)', self);
  if (self.diffs.length !== 0 || self.missingListed.length !== 0) { ok = false; console.log('  self-check FAILED'); }
  const plants = [
    ['P-K', 'SiteReaders .perSite with body Unit', '  | .perSite, V => V → Bool', '  | .perSite, V => Unit'],
    ['P-L', 'Carried .perWalker with body M', '  | .perWalker, M => M × Bool', '  | .perWalker, M => M'],
    ['P-Q', 'frameW with the travel lifted on M × Bool instead of e × id_Bool',
      '  frameRead A θ * liftMat (Equiv.prodCongr e (Equiv.refl Bool))',
      '  frameRead A θ * liftMat (Equiv.refl (M × Bool))'],
  ];
  for (const [id, what, from, to] of plants) {
    const n = draft.split(from).length - 1;
    if (n !== 1) { console.log(`${id}: the plant's anchor occurs ${n} times, expected 1: NOT RUNNABLE`); ok = false; continue; }
    const r = compare(draft, draft.replace(from, to));
    report(`${id} (${what})`, r);
    const conv = r.diffs.length > 0;
    console.log(`  ${id} ${conv ? 'CONVICTED' : 'NOT CONVICTED (plant fails)'}`);
    if (!conv) ok = false;
  }
  console.log(ok ? 'PLANTS: all convicted' : 'PLANTS: FAILED');
  process.exit(ok ? 0 : 1);
}

const fi = args.indexOf('--frozen');
const frozenPath = fi >= 0 ? args[fi + 1] : join(root, 'lean/CIRISHolon/LocalState.lean');
if (!existsSync(frozenPath)) { console.log(`G4: ${frozenPath} does not exist: NOT RUNNABLE`); process.exit(1); }
const r = compare(draft, readFileSync(frozenPath, 'utf8'));
report(`G4 on ${frozenPath}`, r);
if (r.replaced.length) console.log(`  sorry proofs replaced: ${r.replaced.join(' ')}`);
if (r.added.length) console.log(`  helpers added (theorems/lemmas, listed not counted): ${r.added.join(' ')}`);
const green = r.diffs.length === 0 && r.missingListed.length === 0;
console.log(green ? 'G4: GREEN' : 'G4: RED');
process.exit(green ? 0 : 1);
