// A9a stake 2, mend 2: the pilot that times G5's largest box with the method the stake now names (section 8).
// It is NOT the second instrument (G5's author has not seen the Lean file; this file's author has). It times the
// method and prints what it computes, so the box is set by a measured cost and not an extrapolation.
//
// Method, per sector projector on the labelled index Fin N -> C (C carried modes):
//   Q = sum over permutations pi of sign(pi)^s * (relabelling matrix of pi), an integer matrix, Q = N! * P, at most
//   N! nonzeros a row (sparse, kept as rows of {col: value});
//   (i) exact: Q*Q = N! * Q, checked entry by entry in integers (so P is a projector), then rank P = trace(Q) / N!;
//   (ii) independent: rank of Q by sparse Gaussian elimination over GF(p) for two primes p > N!, which must agree
//        with each other and with (i). rank over GF(p) <= rank over Q for an integer matrix; with (i) exact the two
//        primes are a check of the elimination code, not the source of the integer.
// Usage: node pilot_rank.mjs [N] [C]   (default N = 3, C = 12: the walk's cell, one word, per walker, side 1,728)
const N = Number(process.argv[2] ?? 3);
const C = Number(process.argv[3] ?? 12);

function perms(n) {
  if (n === 0) return [[]];
  const out = [];
  for (const p of perms(n - 1)) for (let i = 0; i <= p.length; i++) out.push([...p.slice(0, i), n - 1, ...p.slice(i)]);
  return out;
}
function sign(p) {
  let s = 1;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s;
  return s;
}
const side = C ** N;
const dec = (x) => { const f = []; for (let i = 0; i < N; i++) { f.push(x % C); x = Math.floor(x / C); } return f; };
const enc = (f) => f.reduceRight((acc, v) => acc * C + v, 0);
const P = perms(N);
const fact = P.length;

function buildQ(s) {
  const rows = new Array(side);
  for (let y = 0; y < side; y++) {
    const f = dec(y);
    const row = new Map();
    for (const p of P) {
      // relabel pi f = f o pi^{-1}: (relabel f)(p[i]) = f(i)
      const g = new Array(N);
      for (let i = 0; i < N; i++) g[p[i]] = f[i];
      const x = enc(g);
      const v = s === 'minus' ? sign(p) : 1;
      row.set(x, (row.get(x) ?? 0) + v);
    }
    for (const [k, v] of row) if (v === 0) row.delete(k);
    rows[y] = row; // rows[y] holds column y's entries by row index x; Q is symmetric, so this is also row y
  }
  return rows;
}
function checkIdem(Q) {
  for (let i = 0; i < side; i++) {
    const acc = new Map();
    for (const [k, v] of Q[i]) for (const [j, w] of Q[k]) acc.set(j, (acc.get(j) ?? 0) + v * w);
    for (const [j, v] of acc) if (v !== fact * (Q[i].get(j) ?? 0)) return false;
    for (const [j, v] of Q[i]) if ((acc.get(j) ?? 0) !== fact * v) return false;
  }
  return true;
}
function trace(Q) { let t = 0; for (let i = 0; i < side; i++) t += Q[i].get(i) ?? 0; return t; }
function rankModP(Q, p) {
  const pb = BigInt(p);
  const mod = (a) => ((a % p) + p) % p;
  const inv = (a) => { let r = 1n, b = BigInt(a), e = pb - 2n; while (e > 0n) { if (e & 1n) r = (r * b) % pb; b = (b * b) % pb; e >>= 1n; } return Number(r); };
  const mulmod = (a, b) => Number((BigInt(a) * BigInt(b)) % pb);
  const pivots = new Map(); // pivot column -> row (Map col -> val), normalised to 1 at pivot
  let rank = 0;
  for (let i = 0; i < side; i++) {
    let row = new Map();
    for (const [k, v] of Q[i]) { const m = mod(v); if (m) row.set(k, m); }
    for (;;) {
      if (row.size === 0) break;
      let c = Infinity; for (const k of row.keys()) if (k < c) c = k;
      const pr = pivots.get(c);
      if (!pr) { const iv = inv(row.get(c)); const nr = new Map(); for (const [k, v] of row) nr.set(k, mulmod(v, iv)); pivots.set(c, nr); rank++; break; }
      const f = row.get(c);
      for (const [k, v] of pr) { const nv = mod((row.get(k) ?? 0) - mulmod(f, v)); if (nv) row.set(k, nv); else row.delete(k); }
    }
  }
  return rank;
}
const t0 = Date.now();
for (const s of ['plus', 'minus']) {
  const ts = Date.now();
  const Q = buildQ(s);
  const idem = checkIdem(Q);
  const tr = trace(Q);
  const r1 = rankModP(Q, 2147483647), r2 = rankModP(Q, 1000000007);
  console.log(`N=${N} C=${C} side=${side} sector=${s} idempotent=${idem} trace/N!=${tr / fact} rank_p1=${r1} rank_p2=${r2} ms=${Date.now() - ts}`);
}
console.log(`total ms=${Date.now() - t0}`);
