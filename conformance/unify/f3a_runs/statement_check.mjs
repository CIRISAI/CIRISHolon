#!/usr/bin/env node
// F3a (G6) gate G4 (the statement is the staked one) and G5's presence check
// (conformance/unify/F3A_G6_STAKE.md, sections 3.0, 3.6, 5, 8).
//
// A comparator, not a verdict. It compares, after whitespace is normalised, each staked theorem signature (the text
// from `theorem` to the `:=` that opens the proof) and each staked definition (its whole text) in a candidate file with
// the signatures file conformance/unify/f3a_runs/F3aSignatures.lean, and reports per declaration
//   SAME | ONE-K (kind) | OTHER | ABSENT
// classing a difference by section 3.6's closed table (K-PERIOD, K-NONDEG, K-CARD, K-INNER, K-PAIRING, K-MEMBER;
// a difference matching no row, or more than one row, is OTHER). It greps section 5's items 1 to 4 on the binders and
// item 8 on the candidate's code (comments stripped). G5: each of the 11 named instances must be present.
//
// Usage (from the repository root):
//   node conformance/unify/f3a_runs/statement_check.mjs [candidate]       report on a candidate (default: ContactTurn.lean)
//   node conformance/unify/f3a_runs/statement_check.mjs --gate            G4's five plants and G5's plant, each must be
//                                                                         convicted as named; exit 0 only if all are
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..', '..');
const SIG = join(here, 'F3aSignatures.lean');
const CAND = join(root, 'lean', 'CIRISHolon', 'ContactTurn.lean');

const STAKED = ['frame_walk_closed', 'kick_c1', 'kick_c2', 'kick_c3', 'frame_eq_one_iff', 'constant_kick_iff',
  'affine_kick_iff', 'local_contact_frame_turn_iff', 'local_contact_frame_turn_spread_iff', 'pairing_zmod',
  'pairing_exists', 'meetGen_kernel_eq', 'meetGen_one_to_one_iff', 'meet_kernel_eq', 'meet_one_to_one_iff',
  'meet_transfer_only_identity', 'meet_frame_turn_iff', 'lone_kernel_eq', 'lone_frame_turn_iff', 'frameZ_axis1_re',
  'frameZ_three_distinct', 'frame_undriven_iff', 'delocal_frame_turn_iff', 'lone_reach_dichotomy',
  'meet_reach_dichotomy'];
const HELPERS = ['pointKick_hone', 'pointKick_iff', 'signKicks_kick_unique'];
const INSTANCES = ['g5_const', 'g5_member_hone', 'g5_member_turn', 'g5_meet_undriven', 'g5_meet_spreads',
  'g5_meet_swap_two', 'g5_frame_undriven', 'g5_member_spread_supp', 'g5_lone_undriven', 'g5_deloc_both',
  'g5_pairing_grid'];
const DEFS = ['phi', 'idFibre', 'signKicks', 'Z3', 'frameZ', 'drivenZ', 'pointKick', 'meetKernel', 'meetGenPos',
  'meetGenKernel', 'meetReach', 'lonePos', 'loneKernel', 'stag', 'Pairing'];
// section 5, item 1 applies to these (meet_transfer_only_identity is exempt, with the stake's reason)
const ITEM1 = ['constant_kick_iff', 'affine_kick_iff', 'local_contact_frame_turn_iff',
  'local_contact_frame_turn_spread_iff', 'delocal_frame_turn_iff', 'meet_frame_turn_iff', 'lone_frame_turn_iff',
  'lone_reach_dichotomy', 'meet_reach_dichotomy', 'meetGen_kernel_eq', 'meetGen_one_to_one_iff'];
const ITEM3 = ['meetGen_kernel_eq', 'meetGen_one_to_one_iff', 'meet_kernel_eq', 'meet_one_to_one_iff',
  'meet_frame_turn_iff', 'meet_reach_dichotomy', 'lone_kernel_eq', 'lone_reach_dichotomy', 'lone_frame_turn_iff'];
const MEMBER = ['local_contact_frame_turn_iff', 'local_contact_frame_turn_spread_iff'];

function stripComments(src) {
  // block comments (nested) and line comments; string literals do not occur in the staked text
  let out = '', depth = 0;
  for (let i = 0; i < src.length; i++) {
    if (src.startsWith('/-', i)) { depth++; i++; continue; }
    if (depth > 0 && src.startsWith('-/', i)) { depth--; i++; continue; }
    if (depth > 0) { if (src[i] === '\n') out += '\n'; continue; }
    if (src.startsWith('--', i)) { while (i < src.length && src[i] !== '\n') i++; out += '\n'; continue; }
    out += src[i];
  }
  return out;
}
const norm = (s) => s.replace(/\s+/g, ' ').trim();

// top-level declarations: a line at column 0 starting a command
const CMD = /^(theorem|lemma|def|noncomputable def|abbrev|structure|instance|example|end|namespace|section|variable|open|#|@\[|private|protected)/;
function declarations(src) {
  const code = stripComments(src);
  const lines = code.split('\n');
  const decls = new Map();
  let cur = null;
  const flush = () => { if (cur) { decls.set(cur.name, { kind: cur.kind, text: cur.lines.join('\n') }); cur = null; } };
  for (const line of lines) {
    if (CMD.test(line)) {
      flush();
      const m = line.match(/^(?:noncomputable )?(theorem|lemma|def|abbrev|structure)\s+([^\s:({\[]+)/);
      if (m) cur = { kind: m[1], name: m[2].replace(/^.*\./, ''), lines: [line] };
    } else if (cur) cur.lines.push(line);
  }
  flush();
  return decls;
}

// the signature of a theorem: up to the `:=` that opens its proof (the first top-level `:=`)
function signature(text) {
  let depth = 0;
  for (let i = 0; i < text.length - 1; i++) {
    const c = text[i];
    if ('([{⟨'.includes(c)) depth++;
    else if (')]}⟩'.includes(c)) depth--;
    else if (depth === 0 && c === ':' && text[i + 1] === '=') return norm(text.slice(0, i));
  }
  return norm(text);
}

// split `theorem name binders : type` into its binder groups and its conclusion
function binders(sig) {
  const m = sig.match(/^(?:theorem|lemma)\s+\S+\s*/);
  let s = m ? sig.slice(m[0].length) : sig;
  const groups = [];
  for (;;) {
    s = s.trimStart();
    if (!'([{'.includes(s[0] || '')) break;
    const open = s[0], close = { '(': ')', '[': ']', '{': '}' }[open];
    let depth = 0, j = 0;
    for (; j < s.length; j++) {
      if (s[j] === open) depth++;
      else if (s[j] === close) { depth--; if (depth === 0) break; }
    }
    groups.push(norm(s.slice(0, j + 1)));
    s = s.slice(j + 1);
  }
  s = s.trimStart();
  return { groups, concl: norm(s.startsWith(':') ? s.slice(1) : s) };
}

function classifyAddedBinder(name, g) {
  const kinds = [];
  const inner = g.slice(1, -1);
  if (/< 32|\.val <|\[ZMOD 32\]|: ZMod 32\) =/.test(inner)) kinds.push('K-PERIOD');
  if (/^\w+ : \(?(t₂|t₃|k₂|k₃)( : ZMod 32\))? (≠ (8|24)|∉ \(\{8, 24\}.*)\)?$/.test(inner)) kinds.push('K-NONDEG');
  if (/^(\w+ : )?(IsUnit (W|A)|(W|A) ∈ Matrix\.unitaryGroup ι ℂ|∃ c, (W|A) = c • 1|Unique ι|Fintype\.card ι ≤ 1|Fintype\.card ι = 1)$/.test(inner)) kinds.push('K-INNER');
  if (MEMBER.includes(name) && /\bα\b|\bg\b/.test(inner) && !/^\w+ : ∀ k : Z3, ∃! k' : Z3, g \(k' - k\) ≠ 0$/.test(inner)) kinds.push('K-MEMBER');
  return kinds;
}

function compareTheorem(name, staked, cand) {
  if (staked === cand) return { verdict: 'SAME' };
  const a = binders(staked), b = binders(cand);
  if (a.concl === b.concl) {
    // one added binder
    if (b.groups.length === a.groups.length + 1) {
      for (let i = 0; i < b.groups.length; i++) {
        const without = b.groups.slice(0, i).concat(b.groups.slice(i + 1));
        if (JSON.stringify(without) === JSON.stringify(a.groups)) {
          const k = classifyAddedBinder(name, b.groups[i]);
          if (k.length === 1) return { verdict: 'ONE-K', kind: k[0], added: b.groups[i] };
          return { verdict: 'OTHER', why: `added binder ${b.groups[i]} matches ${k.length} rows of the table` };
        }
      }
    }
    // the numeral of `n ≤ Fintype.card X` raised above 3, nothing else changed
    if (b.groups.length === a.groups.length) {
      const diff = [];
      for (let i = 0; i < a.groups.length; i++) if (a.groups[i] !== b.groups[i]) diff.push(i);
      if (diff.length === 1) {
        const ga = a.groups[diff[0]], gb = b.groups[diff[0]];
        const ma = ga.match(/^\((\w+) : 3 ≤ Fintype\.card X\)$/), mb = gb.match(/^\((\w+) : (\d+) ≤ Fintype\.card X\)$/);
        if (ma && mb && ma[1] === mb[1] && Number(mb[2]) > 3) return { verdict: 'ONE-K', kind: 'K-CARD', changed: gb };
      }
    }
  }
  return { verdict: 'OTHER', why: 'difference outside the table' };
}

function fields(text) {
  const t = norm(text);
  const i = t.indexOf(' where ');
  return i < 0 ? null : { head: t.slice(0, i), body: t.slice(i + 7) };
}
function compareDef(name, staked, cand) {
  const a = norm(staked), b = norm(cand);
  if (a === b) return { verdict: 'SAME' };
  if (name === 'Pairing') {
    // K-PAIRING: one added field, nothing else changed (fields are `name : type`, separated by field names)
    const fa = fields(staked), fb = fields(cand);
    if (fa && fb && fa.head === fb.head) {
      const split = (s) => s.split(/ (?=\w+ : )/);
      const xa = split(fa.body), xb = split(fb.body);
      if (xb.length === xa.length + 1) {
        for (let i = 0; i < xb.length; i++) {
          if (JSON.stringify(xb.slice(0, i).concat(xb.slice(i + 1))) === JSON.stringify(xa)) {
            return { verdict: 'ONE-K', kind: 'K-PAIRING', added: xb[i] };
          }
        }
      }
    }
  }
  return { verdict: 'OTHER', why: 'definition text differs' };
}

function forbidden(name, sig) {
  const hits = [];
  const { groups } = binders(sig);
  for (const g of groups) {
    if (ITEM1.includes(name) && /FrameInjMod32|kick_turn_iff_of_inj|\(m\S* - 1\) \*/.test(g)) hits.push(`item 1: ${g}`);
    if (/λ\*|lambdaStar|\bKb\b|contactStep|HAND|ROne|R_ONE|strength|\bread\b/.test(g)) hits.push(`item 2: ${g}`);
    if (ITEM3.includes(name) && /(meetGenKernel|meetKernel|loneKernel)[^≠↔]*\s=\s/.test(g)) hits.push(`item 3: ${g}`);
    if (/product|potential|triple/i.test(g)) hits.push(`item 4: ${g}`);
  }
  return hits;
}

export function report(candSrc) {
  const sig = declarations(readFileSync(SIG, 'utf8'));
  const cand = declarations(candSrc);
  const rows = [];
  for (const n of [...STAKED, ...HELPERS, ...INSTANCES]) {
    const s = sig.get(n);
    if (!s) { rows.push({ n, group: 'theorem', verdict: 'STAKE-MISSING' }); continue; }
    const c = cand.get(n);
    if (!c) { rows.push({ n, group: 'theorem', verdict: 'ABSENT', forb: [] }); continue; }
    const ss = signature(s.text), cs = signature(c.text);
    rows.push({ n, group: 'theorem', ...compareTheorem(n, ss, cs), forb: forbidden(n, cs) });
  }
  for (const n of DEFS) {
    const s = sig.get(n);
    if (!s) { rows.push({ n, group: 'def', verdict: 'STAKE-MISSING' }); continue; }
    const c = cand.get(n);
    if (!c) { rows.push({ n, group: 'def', verdict: 'ABSENT', forb: [] }); continue; }
    rows.push({ n, group: 'def', ...compareDef(n, s.text, c.text), forb: [] });
  }
  const code = stripComments(candSrc);
  const item8 = [];
  for (const w of ['axiom', 'sorry', 'native_decide']) {
    const re = new RegExp(`(^|[^\\w.])${w}([^\\w]|$)`, 'm');
    if (re.test(code)) item8.push(w);
  }
  const g5missing = INSTANCES.filter((n) => !cand.has(n));
  return { rows, item8, g5missing };
}

export function reportText(r) {
  const out = [];
  for (const x of r.rows) {
    let line = `${x.group === 'def' ? 'def    ' : 'theorem'} ${x.n}: ${x.verdict}`;
    if (x.kind) line += ` (${x.kind})`;
    if (x.why) line += ` [${x.why}]`;
    if (x.forb && x.forb.length) line += ` FORBIDDEN BINDER x${x.forb.length}: ${x.forb.join(' ; ')}`;
    out.push(line);
  }
  const count = (v) => r.rows.filter((x) => x.verdict === v).length;
  const nforb = r.rows.reduce((a, x) => a + (x.forb ? x.forb.length : 0), 0);
  out.push(`summary: ${r.rows.length} compared (39 theorem signatures, 15 definitions); SAME ${count('SAME')}, ONE-K ${count('ONE-K')}, OTHER ${count('OTHER')}, ABSENT ${count('ABSENT')}; forbidden binders ${nforb}; section 5 item 8 words in code: ${r.item8.length ? r.item8.join(', ') : 'none'}`);
  out.push(`G5 presence: ${r.g5missing.length === 0 ? 'all 11 instances present' : 'MISSING ' + r.g5missing.join(', ')}`);
  return out.join('\n');
}

function plantCopies(src) {
  const rep = (s, a, b) => { if (!s.includes(a)) throw new Error('plant anchor not found: ' + a); return s.replace(a, b); };
  return [
    { id: 'G4-P1 forbidden binder', want: (r) => r.rows.find((x) => x.n === 'constant_kick_iff').forb.length === 1,
      wantText: 'constant_kick_iff reports 1 forbidden binder',
      src: rep(src, 'theorem constant_kick_iff (s₁ s₂ s₃ m₁ m₂ m₃ : ℤ) :',
        'theorem constant_kick_iff (s₁ s₂ s₃ m₁ m₂ m₃ : ℤ) (hinj : FrameInjMod32 walkTurn) :') },
    { id: 'G4-P2 K-CARD', want: (r) => { const x = r.rows.find((y) => y.n === 'meetGen_one_to_one_iff'); return x.verdict === 'ONE-K' && x.kind === 'K-CARD'; },
      wantText: 'meetGen_one_to_one_iff reports ONE-K (K-CARD)',
      src: rep(src, 'theorem meetGen_one_to_one_iff [Nonempty ι] (h3 : 3 ≤ Fintype.card X)',
        'theorem meetGen_one_to_one_iff [Nonempty ι] (h3 : 4 ≤ Fintype.card X)') },
    { id: 'G4-P3 K-NONDEG', want: (r) => { const x = r.rows.find((y) => y.n === 'frame_walk_closed'); return x.verdict === 'ONE-K' && x.kind === 'K-NONDEG'; },
      wantText: 'frame_walk_closed reports ONE-K (K-NONDEG)',
      src: rep(src, 'theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) :', 'theorem frame_walk_closed (t₁ t₂ t₃ : ℤ) (h8 : t₂ ≠ 8) :') },
    { id: 'G4-P4 K-INNER', want: (r) => { const x = r.rows.find((y) => y.n === 'meet_one_to_one_iff'); return x.verdict === 'ONE-K' && x.kind === 'K-INNER'; },
      wantText: 'meet_one_to_one_iff reports ONE-K (K-INNER)',
      src: rep(src, '(W : Matrix ι ι ℂ) :\n    (∀ p : X × X, ∃! p\' : X × X, meetKernel P W p\' p ≠ 0) ↔ W = 1',
        '(W : Matrix ι ι ℂ) (hW : IsUnit W) :\n    (∀ p : X × X, ∃! p\' : X × X, meetKernel P W p\' p ≠ 0) ↔ W = 1') },
    { id: 'G4-P5 OTHER', want: (r) => r.rows.find((x) => x.n === 'meetKernel').verdict === 'OTHER',
      wantText: 'meetKernel reports OTHER',
      src: rep(src, '• (if x₁ = x₂ then W else 1)', '• (if x₁ = -x₂ then W else 1)') },
    { id: 'G5-P deleted instance', want: (r) => r.g5missing.length === 1 && r.g5missing[0] === 'g5_member_turn',
      wantText: 'g5_member_turn reported missing',
      src: (() => {
        const a = src.indexOf('/-- G5(b\'): the staggered contact meets MEMBER');
        const b = src.indexOf('/-- G5(c1)');
        if (a < 0 || b < 0) throw new Error('G5 plant anchors not found');
        return src.slice(0, a) + src.slice(b);
      })() },
  ];
}

const args = process.argv.slice(2);
if (args.includes('--gate')) {
  const src = readFileSync(CAND, 'utf8');
  const out = [];
  let ok = true;
  const base = report(src);
  out.push('unplanted candidate lean/CIRISHolon/ContactTurn.lean:');
  out.push(reportText(base));
  const pdir = join(here, 'plants', 'g4g5');
  mkdirSync(pdir, { recursive: true });
  for (const p of plantCopies(src)) {
    const file = join(pdir, p.id.replace(/[^\w]+/g, '_') + '.lean');
    writeFileSync(file, p.src);
    const r = report(p.src);
    const conv = p.want(r);
    if (!conv) ok = false;
    const row = r.rows.find((x) => p.wantText.startsWith(x.n + ' ')) || null;
    const seen = p.id.startsWith('G5') ? `G5 presence: ${r.g5missing.length ? 'missing ' + r.g5missing.join(', ') : 'none missing'}` :
      `${row.n}: ${row.verdict}${row.kind ? ' (' + row.kind + ')' : ''}${row.forb && row.forb.length ? ', forbidden binders ' + row.forb.length : ''}`;
    out.push(`plant ${p.id} (${file.slice(root.length + 1)}): want "${p.wantText}"; reported "${seen}": ${conv ? 'CONVICTED' : 'NOT CONVICTED'}`);
  }
  out.push(`G4 and G5 plants: ${ok ? 'all convicted as named' : 'A PLANT WAS NOT CONVICTED'}`);
  console.log(out.join('\n'));
  process.exit(ok ? 0 : 1);
} else {
  const file = args[0] || CAND;
  console.log(reportText(report(readFileSync(file, 'utf8'))));
}
