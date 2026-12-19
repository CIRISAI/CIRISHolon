# A5 count functions (COUNTS.md), written before gate G-ENUM is run

Stake: `conformance/unify/A5_OMITTED_BOUND_STAKE.md`, frozen at d8136186 (section 3.2: the formula of each
candidate is written here and committed BEFORE G-ENUM is run; a formula changed after a gate has been seen is an
amendment, committed alone). Written 2026-12-19 by the forward study (CIRISHolon forward study, Claude Fable 5.2)
from the code of `engine/kernel/pair_depth.mjs` and the stake's own section 3.2. Unreviewed: no person and no second
agent has read this derivation. No count function below had been evaluated on any box when this file was committed.
Seen at writing: what section 11 of the stake lists, and nothing more.

Candidates derived here: **K1** and **K2**. **K3 is not derived** (its crossing norm at the depth cut needs its own
count, stake 3.2; none is written here), so K3 is reported as not derived and passes no gate.

## 1. The entry, from the code

`nextLayer` (pair_depth.mjs:22-70) adds, for a source orbit `p` of layer `j` and each move, a factor to
`edges[y]`, and stores the link `F(p→y) sqrt(m(p)/m(y)) / V` (:54), with `m = orbit(n, ·)`.

Write an orbit `q` by its counts `c_v(q)`, `v ∈ {0, ..., V−1}`, the number of the `n` spectators at momentum `v`
(`c_0 = n − ℓ`, `ℓ` the number of nonzero momenta). Then `orbit(n, q) = n! / Π_v c_v(q)!` (the loop of :13-19 is
`n!/(n−ℓ)!` over the factorials of the nonzero runs, and `c_0! = (n−ℓ)!`).

**Tag move** (:42): one spectator at `a` (count `c_a`) goes to `k ≠ a`; factor `c_a (1+|Q|)`. The destination
determines `(a, k)`. With `m(y)/m(p) = c_a / (c_k + 1)`:

    M[y,p] = (1+|Q|) sqrt(c_a(p) · c_k(y)) / V,    c_k(y) = c_k(p) + 1.

**Pair move** (:43-52): an unordered pair of spectators at values `{a, b}` goes to `{a+k, b−k}`, `k = 1..V−1`;
factor `P_p(a,b) |Q|` per `k`, `P_p(a,b) = c_a c_b` (a ≠ b) or `c_a(c_a−1)/2` (a = b). A destination differs from
`p` in two entries (a swap `a+k = b` returns `p`, which is seen and dropped), so tag and pair destinations never
coincide, and `{a, b}`, `{a', b'}` are fixed by `y`. The number of `k` giving `y` is `κ(a',b') = 2` if `a' ≠ b'`,
else 1. With `m(p)/m(y) = P_y(a',b') κ(a,b) / (P_p(a,b) κ(a',b'))` (the labelled reverse count, the same loops):

    M[y,p] = |Q| sqrt(P_p(a,b) κ(a',b') · P_y(a',b') κ(a,b)) / V.

Checked by pencil against the stake's section 11 numbers at `n = 2`, `V = 216`, `j = 0`: tag column
`Σ M² = 215 (4/3)² 2 / 216² = 0.016385`, pair `(104·2 + 7·1)(1/3)² / 216² = 5.12e-4`, sum `0.12998²`.

## 2. One bound for every orbit, both directions

Both a row sum (into destination `y`, over sources in layer `j`) and a column sum (out of source `p`, over
destinations in layer `j+1`) are sums of the entries above over SOME one-step moves out of one orbit `q` (`q = y` for
a row, by the symmetric form of the entries; `q = p` for a column). Dropping the layer restriction gives an upper
bound on each (an entrywise larger, zero-padded majorant: `dominate`). Define

    G(q) = Σ_{all one-step destinations y ≠ q of q} V · M[y,q].

Tag part: `Σ_{a: c_a>0} Σ_{k≠a} sqrt(c_a (c_k+1)) ≤ (Σ_a sqrt c_a)(Σ_k sqrt(c_k+1)) ≤ sqrt(u n) · sqrt(V (n+V))`
(Cauchy-Schwarz twice; `u` the number of occupied values including zero, `Σ c = n`, `Σ_k (c_k+1) = n+V`).

Pair part: per destination, `sqrt(κ κ') ≤ 2`; `P_y(a',b') ≤ (c_{a'}+1)(c_{b'}+1)` (a' ≠ b': both counts rise by
one, neither is `a` or `b`; a' = b': `C(c+2,2) ≤ (c+1)²`); distinct destinations are at most the `k` that reach them,
so per `{a, b}` the sum is at most `2 sqrt(P_p(a,b)) Σ_k sqrt((c_{a+k}+1)(c_{b−k}+1)) ≤ 2 sqrt(P_p(a,b)) (n+V)`
(Cauchy-Schwarz over `k`). And `Σ_{a<b} sqrt(c_a c_b) ≤ ((Σ sqrt c)² − n)/2 ≤ n(u−1)/2`,
`Σ_a sqrt(C(c_a,2)) ≤ n/sqrt 2`. So

    G(q) ≤ g(u) = (1+|Q|) sqrt(u n V (n+V)) + 2|Q| (n+V) (n(u−1)/2 + n/sqrt 2).

`g` is nondecreasing in `u`. An orbit of layer `j` has `ℓ ≤ min(2j, n)` (a move makes at most two momenta nonzero),
so `u ≤ U_j = min(n, 2j+1, V)` (if `ℓ < n`, `u ≤ ℓ+1`; if `ℓ = n`, `u ≤ n`).

## 3. The candidates

**K2 (all closed form, in n, j, V, |Q|).**

    Ĉ_j = g(U_j) / V,   R̂_j = g(U_{j+1}) / V,   hhat_j = sqrt(R̂_j Ĉ_j).

Both nonnegative; `R̂_j` bounds every row sum (destinations are in layer `j+1`), `Ĉ_j` every column sum. Work: a fixed
number of term evaluations at every `j` (counted as 2 evaluations of `g`). It is loose by construction (every
one-step move of the orbit is counted, not only those between layers `j` and `j+1`).

**K1 (streamed columns, closed-form rows).**

    Ĉ_j = max_{p ∈ layer j} Σ_{every move of p} factor · sqrt(m(p)/m(y)) / V   (streamed, nothing about y stored),
    R̂_j = g(U_{j+1}) / V   (K2's row),   hhat_j = sqrt(R̂_j Ĉ_j).

The streamed column runs the same two loops as `nextLayer` (tag `c_p (V−1)` emits, pair at most
`c_p(c_p+1)/2 (V−1)`), computes `m(y)` from the counts on the fly, and keeps no `dest` map and no `next` list. It
includes moves into already-seen orbits, so it is at least the enumerated column sum. It needs layer `j` listed: it is
evaluable only where the guard of pair_depth.mjs:113 admits layer `j` (layer 1 at n = 19, S = 6).

**K3:** not derived.

## 4. The candidate-formula plants (reported beside G-ENUM, not gated; stake section 8)

For each of K1 and K2: (i) `n` set to 1 in `g`; (ii) the pair term of `g` removed; (iii) `hhat_j / 2` (P3).
