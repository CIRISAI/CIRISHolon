#!/usr/bin/env node
// READ-WHOLE: exact checks, in rationals of BigInt throughout. No float decides anything.
// Run: node check.mjs > RUN.txt   (or ./run.sh)
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
const add = (a, b) => Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]);
const sub = (a, b) => Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const mul = (a, b) => Q(a[0] * b[0], a[1] * b[1]);
const div = (a, b) => Q(a[0] * b[1], a[1] * b[0]);
const eq = (a, b) => a[0] === b[0] && a[1] === b[1];
const isZ = (a) => a[0] === 0n;
const ZERO = Q(0), ONE = Q(1);
const sum = (xs) => xs.reduce(add, ZERO);
const str = (a) => (a[1] === 1n ? `${a[0]}` : `${a[0]}/${a[1]}`);

// the vectors x with M x = 0, a basis, by elimination
function nullspace(M, n) {
  const A = M.map((r) => r.slice());
  const piv = [];
  let row = 0;
  for (let col = 0; col < n && row < A.length; col++) {
    let p = -1;
    for (let i = row; i < A.length; i++) if (!isZ(A[i][col])) { p = i; break; }
    if (p < 0) continue;
    [A[row], A[p]] = [A[p], A[row]];
    const inv = A[row][col];
    A[row] = A[row].map((x) => div(x, inv));
    for (let i = 0; i < A.length; i++) if (i !== row && !isZ(A[i][col])) {
      const f = A[i][col];
      A[i] = A[i].map((x, j) => sub(x, mul(f, A[row][j])));
    }
    piv.push(col); row++;
  }
  const free = [...Array(n).keys()].filter((c) => !piv.includes(c));
  return free.map((fc) => {
    const v = Array(n).fill(ZERO); v[fc] = ONE;
    piv.forEach((pc, r) => { v[pc] = sub(ZERO, A[r][fc]); });
    return v;
  });
}

let ok = true;
const line = (tag, cond, text) => { ok &&= !!cond; console.log(`${cond ? 'PASS' : 'FAIL'}  ${tag}: ${text}`); };
const plant = (tag, caught, text) => { ok &&= !!caught; console.log(`${caught ? 'SEEN' : 'MISSED'}  plant ${tag}: ${text}`); };

// the sixteen: five signs of one parity; the charge as Locks.sixteen has it
const words = [];
for (let b = 0; b < 32; b++) {
  const e = [0, 1, 2, 3, 4].map((k) => ((b >> k) & 1 ? -1 : 1));
  if (e.filter((x) => x < 0).length % 2 === 0) words.push(e);
}
const N = words.length;
const charge = (e) => add(mul(Q(-1, 6), Q(e[0] + e[1] + e[2])), mul(Q(1, 2), Q(e[3])));
const q = words.map(charge);
const key = (a) => Number(a[0]) / Number(a[1]);   // for sorting only
const locks = [...Array(3).fill(Q(2, 3)), ...Array(3).fill(Q(-1, 3)), ...Array(3).fill(Q(-2, 3)), ...Array(3).fill(Q(1, 3)),
  Q(0), Q(-1), Q(1), Q(0)].sort((a, b) => key(a) - key(b));
const qs = q.slice().sort((a, b) => key(a) - key(b));
line('S0', N === 16 && qs.every((x, i) => eq(x, locks[i])), "the sixteen's charges are those of Locks.sixteen");
line('S1', isZ(sum(q)) && [0, 1, 2, 3, 4].every((a) => words.reduce((s, e) => s + e[a], 0) === 0),
  'the sixteen are balanced in the charge and in each of the five signs');
const charged = [...Array(N).keys()].filter((i) => !isZ(q[i]));

const K1 = nullspace([q], N);
const K5 = nullspace([0, 1, 2, 3, 4].map((a) => words.map((e) => Q(e[a]))), N);
line('S2', K1.length === 15 && K5.length === 11, 'balanced sets: 15 free counts for one charge, 11 for five signs');

// every reader's turn is zero on every balanced set
const silent = (classes, theta, K) =>
  classes.every((C) => K.every((n) => isZ(sum(C.map((i) => mul(theta[i], n[i]))))));
const all = [...Array(N).keys()];
const one = [all];
const perWord = all.map((i) => [i]);
const thq = q.slice();

line('R1', silent(one, thq, K1), "one reader for all, each word's angle its charge: no balanced set is read");
plant('P1 one angle for every word', !silent(one, all.map(() => ONE), K1), 'a balanced set is read');
plant('P2 angle as the charge squared', !silent(one, q.map((x) => mul(x, x)), K1), 'a balanced set is read');
plant('P3 a reader for each word', !silent(perWord, thq, K1), 'a balanced set is read');
const quarks = all.filter((i) => Math.abs(words[i][0] + words[i][1] + words[i][2]) === 1);
const leptons = all.filter((i) => !quarks.includes(i));
plant('P4 one reader for quarks, one for leptons', !silent([quarks, leptons], thq, K1), 'a balanced set is read');

// the record's own sentence: the complete sixteen alone
line('R2a', isZ(sum(thq)), 'the complete sixteen turn the one reader by nothing');
const nRead = perWord.filter((C) => !isZ(sum(C.map((i) => thq[i])))).length;
line('R2b', nRead === 14, `with a reader for each word the complete sixteen turn ${nRead} readers, the 14 charged words'`);

// every set a reader could have as its own, one charge: solved from the balanced sets themselves, all 65,536
let good = 0, agree = true;
for (let mask = 0; mask < 1 << N; mask++) {
  const out = all.filter((i) => !((mask >> i) & 1));
  const rows = K1.concat(out.map((i) => all.map((j) => (j === i ? ONE : ZERO))));
  const dim = nullspace(rows, N).length;
  const holds = charged.every((i) => (mask >> i) & 1);
  agree &&= dim === (holds ? 1 : 0);
  if (dim > 0) good++;
}
line('R3', good === 4 && agree, `of 65,536 sets of words, ${good} can be a reader's own and read something: ` +
  'those holding all 14 charged words (the two neutral words in or out); each solved from the balanced sets');

// five signs: which sets can be a reader's own, and how many readers at most
const supports = new Map();
const comb = function* (n, k, start = 0, acc = []) {
  if (acc.length === k) { yield acc; return; }
  for (let i = start; i < n; i++) yield* comb(n, k, i + 1, acc.concat(i));
};
for (let k = 0; k <= 4; k++) for (const Z of comb(N, k)) {
  const ns = nullspace(Z.length ? Z.map((i) => words[i].map((x) => Q(x))) : [Array(5).fill(ZERO)], 5);
  if (ns.length !== 1) continue;
  const a = ns[0];
  const supp = all.filter((i) => !isZ(sum(a.map((x, j) => mul(x, Q(words[i][j]))))));
  supports.set(supp.join(','), supp);
}
supports.set(all.join(','), all);
const S = [...supports.values()];
const sizes = [...new Set(S.map((s) => s.length))].sort((a, b) => a - b);
const disjoint = (a, b) => a.every((i) => !b.includes(i));
let best = 1;
for (const a of S) for (const b of S) if (disjoint(a, b)) {
  best = Math.max(best, 2);
  for (const c of S) if (disjoint(a, c) && disjoint(b, c)) best = 3;
}
line('R4a', sizes.every((n) => n >= 6), `five signs: a reader's own set has one of the sizes ${sizes.join(', ')}; none is one word`);
line('R4b', best === 2, `five signs: at most ${best} readers can each read something and no word twice`);

// the meeting is the read with the other's charged sign in the reader's place
const pairs = (c, r) => { let t = ZERO; for (let a = 0; a < c.length; a++) for (let b = a + 1; b < c.length; b++) t = add(t, mul(mul(c[a], c[b]), mul(r[a], r[b]))); return t; };
const cs = [Q(2, 3), Q(-1, 3), Q(-1), Q(1), Q(1, 3)];
let allM = true;
for (let n = 1; n <= 4; n++) for (const idx of comb(cs.length, n)) {
  const c = idx.map((i) => cs[i]);
  for (let sm = 0; sm < 1 << n; sm++) for (const m of [1, -1]) {
    const s = c.map((_, j) => Q((sm >> j) & 1 ? -1 : 1));
    const part = sum(c.map((ci, j) => mul(ci, s[j])));
    const whole = add(part, Q(m));
    const lhs = pairs(c.concat([ONE]), s.concat([Q(m)]));
    const rhs = div(sub(sub(mul(whole, whole), sum(c.map((x) => mul(x, x)))), ONE), Q(2));
    const read = mul(Q(m), part);
    allM &&= eq(lhs, rhs) && eq(lhs, add(read, pairs(c, s)));
  }
}
line('M1', allM, "walkers and the reader on a site: the reads and the pairs' meetings are half the square of the " +
  "site's whole, less each one's own square");
const ones = all.map(() => ONE);
line('M2', [1, -1].every((s) => isZ(sub(pairs([ONE].concat(q), [Q(s)].concat(ones)), pairs(q, ones)))),
  'a walker beside the complete sixteen is turned by nothing');
plant('P5 strength as the sum of the two charges', !isZ(sum(q.map((x) => add(ONE, x)))),
  'the complete sixteen turn a unit walker beside them, by 16');
const t = { 'electron, electron': mul(Q(-1), Q(-1)), 'up, up': mul(Q(2, 3), Q(2, 3)), 'down, down': mul(Q(-1, 3), Q(-1, 3)),
  'up, down': mul(Q(2, 3), Q(-1, 3)), 'electron, up': mul(Q(-1), Q(2, 3)), 'electron, positron': mul(Q(-1), Q(1)) };
line('M3', eq(t['electron, electron'], ONE), "strengths in units of the read's own turn: " +
  Object.entries(t).map(([k, v]) => `${k} ${str(v)}`).join('; '));

line('M4', eq(sum(q.map((x) => mul(x, x))), Q(16, 3)), "the squares of the sixteen's read angles add up to 16/3 of the electron's");

// a balanced part, in a sign string in which it adds up to nothing, beside other walkers and the reader:
// the others' turn is what it is with the part absent; the part keeps one number of its own, minus half its squares
let allG = true, nG = 0, planted = false;
const pool = [Q(2, 3), Q(2, 3), Q(-1, 3), Q(-1), Q(1), Q(1, 3), Q(-2, 3)];
for (let nb = 2; nb <= 4; nb++) for (const bi of comb(pool.length, nb)) {
  const B = bi.map((i) => pool[i]);
  for (let sb = 0; sb < 1 << nb; sb++) {
    const eb = B.map((_, j) => Q((sb >> j) & 1 ? -1 : 1));
    const bal = isZ(sum(B.map((x, j) => mul(x, eb[j]))));
    for (const other of [[Q(1)], [Q(-1, 3)], [Q(2, 3), Q(-1)]]) for (let so = 0; so < 1 << other.length; so++) for (const m of [1, -1]) {
      const eo = other.map((_, j) => Q((so >> j) & 1 ? -1 : 1));
      const withB = add(pairs(B.concat(other), eb.concat(eo)), mul(Q(m), add(sum(B.map((x, j) => mul(x, eb[j]))), sum(other.map((x, j) => mul(x, eo[j]))))));
      const without = add(pairs(other, eo), mul(Q(m), sum(other.map((x, j) => mul(x, eo[j])))));
      const own = div(sub(ZERO, sum(B.map((x) => mul(x, x)))), Q(2));
      const same = eq(sub(withB, without), own);
      if (bal) { allG &&= same; nG++; } else if (!same) planted = true;
    }
  }
}
line('M5', allG && nG > 0, `${nG} cases of a part that adds up to nothing on a site, in its sign string: the other walkers and the ` +
  "reader turn as with the part absent, and the part keeps minus half the sum of its own squares");
plant('P6 a part that does not add up to nothing', planted, 'the others turn by more');

console.log(ok ? 'ALL PASS' : 'NOT ALL PASS');
process.exit(ok ? 0 : 1);
