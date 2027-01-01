// A9b-2 ENCOUNTER-2: the classes, the controls and the six rules (conformance/unify/A9B_ENCOUNTER2_STAKE.md, frozen at
// 5d22fcac: the block's `precedence`, `zero`, `impossible` and rule.* lines; sections 5 and 6). One code, called in two
// places: read_rules.mjs on the certificate, and encounter2.mjs's gate G9 on synthetic states and certificates.
//
// A certificate is read through get(name) -> { d, r1, r2 }: the double and the residues at the two primes. Names are the
// sheet's: D,<n>,<X>,<Y>  S,<n>,<X>,<Y>,<i>  P,<n>,<X>,<Y>,<ij>  R1,<n>,<i>  R2,<n>,<ij>  R3,<n>  K,<n>,<X>  B,<n>,<X>,<k>
// W,<n>,<X>,<i>  J2,<n>,TWO12  T,<n>,<X>,<tau>.

export const U = 2 ** -53;
export const EPS3 = 240000 * U; // every three-walker quantity (section 6)
export const EPSP = 90000 * U; // A9b-1's bar for its pair rows
export const EPSTIE = EPS3 + EPSP; // C-TWO's 17 ties
export const WALKERS = [1, 2, 3];
export const PAIRS = ['12', '13', '23'];
export const INPUTS = [...Array(20).keys()];
export const RULES = ['TRIPLE-DIFF', 'TRIPLE-SEEN', 'READERS-THREE-PAIR', 'READERS-THREE-SET', 'RECORD-SEEN', 'SET-SIGN'];

// ---------------------------------------------------------------- classes (the block's `zero` line) ----------------
export function cls(q, eps = EPS3) {
  if (q.r1 !== 0 || q.r2 !== 0) return 'NONZERO';
  return Math.abs(q.d) < eps ? 'Z2' : 'UNDECIDED';
}
export function members(get, names) { return names.map((n) => { const q = get(n); if (!q) throw new Error('missing row ' + n); return { n, ...q, c: cls(q) }; }); }
export function maxClass(ms) {
  if (ms.length === 0) throw new Error('a max over no member');
  if (ms.some((m) => m.c === 'UNDECIDED')) return 'UNDECIDED';
  return ms.some((m) => m.c === 'NONZERO') ? 'NONZERO' : 'Z2';
}
// A NONZERO member whose double is below 3 eps_3 in absolute value rests on its residues alone.
export const residueOnly = (m) => m.c === 'NONZERO' && Math.abs(m.d) < 3 * EPS3;

// ---------------------------------------------------------------- lines that cannot happen (section 6) --------------
// Each line: the left side NONZERO with the right side Z2. `checked` is the number of lines looked at.
export function marginalLines(get, n, X, Y, record) {
  const lines = []; let checked = 0;
  const look = (l, r) => { checked++; if (cls(get(l)) === 'NONZERO' && cls(get(r)) === 'Z2') lines.push(`${l} NONZERO with ${r} Z2`); };
  const D = `D,${n},${X},${Y}`, S = (i) => `S,${n},${X},${Y},${i}`, P = (ij) => `P,${n},${X},${Y},${ij}`;
  const R1 = (i) => `R1,${n},${i}`, R2 = (ij) => `R2,${n},${ij}`, R3 = `R3,${n}`;
  for (const ij of PAIRS) {
    for (const i of [ij[0], ij[1]]) { if (record) look(R1(i), R2(ij)); look(S(i), P(ij)); }
    if (record) { look(R2(ij), R3); look(R2(ij), P(ij)); }
    look(P(ij), D);
  }
  if (record) { look(R3, D); for (const i of WALKERS) look(R1(i), S(i)); }
  return { lines, checked }; // 25 lines with the record, 9 without
}
export function recordLines(get, n, X) {
  const K = cls(get(`K,${n},${X}`)), B = WALKERS.map((k) => cls(get(`B,${n},${X},${k}`)));
  const lines = [];
  if (K === 'Z2' && B.includes('NONZERO')) lines.push(`K,${n},${X} Z2 with a B_k NONZERO (${B.join(' ')})`);
  if (K === 'NONZERO' && B.filter((b) => b === 'Z2').length >= 2) lines.push(`K,${n},${X} NONZERO with two or more B_k Z2 (${B.join(' ')})`);
  return { lines, checked: 2 };
}

// ---------------------------------------------------------------- the controls (section 5) --------------------------
// alike: list of [input, tau]; ties: Map input -> A9b-1's committed { d, r1, r2 } for J2 under RULE.
export function controls(get, inputs, ties, alike, only = null) {
  const vals = [];
  const add = (control, name, q, bar) => { if (only && !only.includes(control)) return; const fail = q.r1 !== 0 || q.r2 !== 0 || !(Math.abs(q.d) < bar); vals.push({ control, name, ...q, bar, fail }); };
  const need = (n) => { const q = get(n); if (!q) throw new Error('missing row ' + n); return q; };
  for (const n of inputs) { for (const i of WALKERS) add('C-FREE', `W,${n},FREE,${i}`, need(`W,${n},FREE,${i}`), EPS3); add('C-FREE', `K,${n},FREE`, need(`K,${n},FREE`), EPS3); }
  for (const n of inputs) for (const [X, i] of [['TWO12', 3], ['TWO13', 2], ['TWO23', 1]]) add('C-TWO', `W,${n},${X},${i}`, need(`W,${n},${X},${i}`), EPS3);
  for (const n of inputs) if (ties.has(n)) { const q = need(`J2,${n},TWO12`), t = ties.get(n); add('C-TWO', `J2,${n},TWO12 - pair,${n},RULE,J2`, { d: q.d - t.d, r1: q.r1 - t.r1, r2: q.r2 - t.r2 }, EPSTIE); }
  for (const n of inputs) for (const Y of ['ORDB', 'ORDC']) add('C-ORDER', `D,${n},PAIR,${Y}`, need(`D,${n},PAIR,${Y}`), EPS3);
  for (const n of inputs) { add('C-REVERSE', `D,${n},PAIR,REVP`, need(`D,${n},PAIR,REVP`), EPS3); add('C-REVERSE', `D,${n},SETM,REVS`, need(`D,${n},SETM,REVS`), EPS3); }
  for (const [n, tau] of alike) for (const X of ['PAIR', 'SET']) add('C-ALIKE', `T,${n},${X},${tau}`, need(`T,${n},${X},${tau}`), EPS3);
  const failing = vals.filter((v) => v.fail);
  return { vals, failing, holds: vals.length > 0 && failing.length === 0 };
}
export const CONTROL_NAMES = ['C-FREE', 'C-TWO', 'C-ORDER', 'C-REVERSE', 'C-ALIKE'];

// ---------------------------------------------------------------- the six rules --------------------------------------
// env: { gates, controls } (both true for a substantive answer). Exactly one answer, in the block's order.
function decide(env, undecided, impossible, substantive) {
  if (!env.gates) return 'NOT-READ';
  if (!env.controls) return 'CONTROL-BROKEN';
  if (undecided.length || impossible.length) return 'INSTRUMENT-COULD-NOT-ANSWER';
  return substantive();
}
const und = (...lists) => lists.flat().filter((m) => m.c === 'UNDECIDED').map((m) => m.n);

// The pair views are equal when every member is zero at both primes and below its bar (the closure4.s0 lesson): this is
// asked before the three-walker quantity is read.
export function pairEqual(ms) { return ms.length > 0 && ms.every((m) => m.r1 === 0 && m.r2 === 0 && m.c === 'Z2'); }
function ladder(one, pair, all, words) {
  if (maxClass(one) === 'NONZERO') return words[0];
  if (!pairEqual(pair)) return words[1];
  return maxClass(all) === 'NONZERO' ? words[2] : words[3];
}

export function rule(name, get, inputs, env) {
  const out = { rule: name };
  if (name === 'TRIPLE-DIFF') {
    const D = members(get, inputs.map((n) => `D,${n},PAIR,SET`));
    out.parts = { D3: D }; out.undecided = und(D); out.impossible = []; out.checked = 0;
    out.answer = decide(env, out.undecided, out.impossible, () => (maxClass(D) === 'NONZERO' ? 'READINGS-DIFFER' : 'READINGS-AGREE-ON-THIS-BOX'));
    return out;
  }
  if (name === 'TRIPLE-SEEN' || name === 'SET-SIGN') {
    const [X, Y] = name === 'TRIPLE-SEEN' ? ['PAIR', 'SET'] : ['SET', 'SETM'];
    const S = members(get, inputs.flatMap((n) => WALKERS.map((i) => `S,${n},${X},${Y},${i}`)));
    const P = members(get, inputs.flatMap((n) => PAIRS.map((ij) => `P,${n},${X},${Y},${ij}`)));
    const D = members(get, inputs.map((n) => `D,${n},${X},${Y}`));
    const m = inputs.map((n) => marginalLines(get, n, X, Y, name === 'TRIPLE-SEEN'));
    out.parts = name === 'TRIPLE-SEEN' ? { S, P, D3: D } : { Spm: S, Ppm: P, Dpm: D };
    out.undecided = und(S, P, D); out.impossible = m.flatMap((q) => q.lines); out.checked = m.reduce((a, q) => a + q.checked, 0);
    const words = name === 'TRIPLE-SEEN' ? ['SEEN-BY-ONE', 'SEEN-BY-PAIRS', 'SEEN-BY-THE-THREE-ONLY', 'NOT-SEEN'] : ['SIGN-SEEN-BY-ONE', 'SIGN-SEEN-BY-PAIRS', 'SIGN-SEEN-BY-THE-THREE-ONLY', 'SIGN-NOT-SEEN'];
    out.answer = decide(env, out.undecided, out.impossible, () => ladder(S, P, D, words));
    return out;
  }
  if (name === 'RECORD-SEEN') {
    const R1 = members(get, inputs.flatMap((n) => WALKERS.map((i) => `R1,${n},${i}`)));
    const R2 = members(get, inputs.flatMap((n) => PAIRS.map((ij) => `R2,${n},${ij}`)));
    const R3 = members(get, inputs.map((n) => `R3,${n}`));
    const m = inputs.map((n) => marginalLines(get, n, 'PAIR', 'SET', true));
    out.parts = { R1, R2, R3 }; out.undecided = und(R1, R2, R3); out.impossible = m.flatMap((q) => q.lines); out.checked = m.reduce((a, q) => a + q.checked, 0);
    out.answer = decide(env, out.undecided, out.impossible, () => ladder(R1, R2, R3, ['RECORD-DIFFERS-IN-ONE', 'RECORD-DIFFERS-IN-PAIRS', 'RECORD-DIFFERS-IN-THE-THREE-ONLY', 'RECORD-SAME']));
    return out;
  }
  if (name === 'READERS-THREE-PAIR' || name === 'READERS-THREE-SET') {
    const X = name.slice('READERS-THREE-'.length);
    const K = members(get, inputs.map((n) => `K,${n},${X}`));
    const B = members(get, inputs.flatMap((n) => WALKERS.map((k) => `B,${n},${X},${k}`)));
    const m = inputs.map((n) => recordLines(get, n, X));
    out.parts = { K, B }; out.undecided = und(K, B); out.impossible = m.flatMap((q) => q.lines); out.checked = m.reduce((a, q) => a + q.checked, 0);
    out.answer = decide(env, out.undecided, out.impossible, () => {
      const joined = inputs.some((n, t) => B.slice(3 * t, 3 * t + 3).every((b) => b.c === 'NONZERO'));
      if (joined) return 'JOINED-ACROSS-EVERY-CUT';
      if (maxClass(K) === 'NONZERO') return 'A-CUT-IS-A-PRODUCT';
      return 'NOTHING-WRITTEN';
    });
    return out;
  }
  throw new Error('no rule ' + name);
}

// The answers that rest on a zero (section 9): each is run again on the second sector before it is reported.
export const RESTS_ON_ZERO = ['READINGS-AGREE-ON-THIS-BOX', 'SEEN-BY-PAIRS', 'SEEN-BY-THE-THREE-ONLY', 'NOT-SEEN', 'A-CUT-IS-A-PRODUCT', 'NOTHING-WRITTEN',
  'RECORD-DIFFERS-IN-PAIRS', 'RECORD-DIFFERS-IN-THE-THREE-ONLY', 'RECORD-SAME', 'SIGN-SEEN-BY-PAIRS', 'SIGN-SEEN-BY-THE-THREE-ONLY', 'SIGN-NOT-SEEN'];

// ---------------------------------------------------------------- a gate's verdict (section 7) ------------------------
// items: [{ name, ok }]; plants: [{ name, convicted }]. Green when the count is the named one, no item differs and every
// plant is convicted. An empty list is red (plant P-EMPTY calls this with no item).
export function verdict({ items, want, atLeast = false, plants = [] }) {
  const n = items.length, good = items.filter((x) => x.ok).length;
  const count = n > 0 && (atLeast ? n >= want : n === want);
  return { n, good, want, count, plants: plants.filter((p) => p.convicted).length, plantsOf: plants.length, green: count && good === n && plants.every((p) => p.convicted) };
}
export const emptyIsRed = (want, atLeast = false) => verdict({ items: [], want, atLeast }).green === false;

// ---------------------------------------------------------------- the files -------------------------------------------
export function parseCert(text) {
  const m = new Map();
  for (const line of text.trim().split('\n').slice(1)) { const p = line.split(','); const r2 = p.pop(), r1 = p.pop(), d = p.pop(); const name = p.join(','); if (m.has(name)) throw new Error('row twice: ' + name); m.set(name, { d: Number(d), r1: Number(r1), r2: Number(r2) }); }
  return m;
}
