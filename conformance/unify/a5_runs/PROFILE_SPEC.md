# PROFILE_SPEC: the definitions for a second, independent computation of one table

This sheet is complete. Write one Node program from it and from nothing else. Read no other file, except to import
the one kernel function named in section 2. Do not search for, open or ask for any earlier output, log or result:
the point of the work is that it is computed from these definitions alone.

## 1. Fixed numbers (all double precision, JavaScript `Number`)

- `theta = Math.PI / 24`, `T = 6 * Math.abs(theta)` (one beat).
- `Q = -1/3`, `absQ = 1/3`.
- `S = 6`, `V = S ** 3` (= 216), `side = 12`.
- `limit = 20` (at most 20 labels in a sample: n = 0, 1, ..., 19 spectators).
- `trunc_max = Math.expm1(12 * 1e-18)`.
- `m = 12` (the multiplier of one derivative order); `r2` below is `c * m * m`.
- `bar = 1e-6`.
- Three targets: `L` in `[12, 18, 24]`, each with `N = L ** 3 / 72` walkers.
- Depths `d = 1, 2, ..., 19`, every one of them for every target (do not stop early).

## 2. The enumerated step norms `h_j` (the one import)

Import exactly one function, by absolute path, and use nothing else from that tree:

    import {pairBasis} from '/Users/macmini/CIRISHolon-wt/fwd-b/engine/kernel/pair_depth.mjs';

`pairBasis(n, S, j, q)` returns an object with an array `norms`, or throws a `RangeError` when its construction
budget is exceeded. For a sample of `n` spectators and a step `j` with `j < n`:

- call `pairBasis(n, 6, j, -1/3)`. If it returns, and `j < norms.length`, then `h_j = norms[j]`, source `"enum"`.
- If it throws a `RangeError`, `h_j` is the count bound `hhat_j` of section 3, source `"K2"`. Any other error is a
  fault of your program: stop.

## 3. The count bound `hhat_j` (closed form)

For `n` spectators, `V = 216`, `absQ = 1/3`, define for an integer `u >= 1`:

    g(u) = (1 + absQ) * sqrt(u * n * V * (n + V))  +  2 * absQ * (n + V) * (n * (u - 1) / 2 + n / sqrt(2))

    U_j = min(n, 2*j + 1, V)
    C_j = g(U_j) / V
    R_j = g(U_{j+1}) / V
    hhat_j = sqrt(R_j * C_j)

## 4. The weight of each sample, per target

For a target `(L, N)`: `p = (side / L) ** 3 / 8`. The weight of a sample of `n` spectators is the binomial
probability

    prob_n = C(N - 1, n) * p^n * (1 - p)^(N - 1 - n),   n = 0, 1, ..., 19,

and the tail is the sum of the same terms for `n = 20, 21, ..., N - 1`, summed term by term (never as
`1 - sum of prob_n`: the tail is far below the rounding of 1). Compute each term to double precision by any
method that keeps it accurate to about 1e-15 relative.

## 5. The base of one sample at one depth

For a sample of `n` spectators at depth `d`:

- **Complete:** if `d >= n`, the sample omits nothing at that depth: `base = 0` exactly (a sample of `n` spectators
  has at most `n` transfer steps, `h_0 ... h_{n-1}`; at depth `d >= n` none is omitted). No `h_j` is needed.
- **Otherwise** (`d < n`): take `h_0, h_1, ..., h_d` (section 2, falling back to section 3 per step) and form, in the
  log domain,

      lg = (2d + 2) * ln(2T) + 2 * sum_{j=0..d} ln(h_j) - sum_{k=2..2d+2} ln(k)
      base = min(2, exp(lg)).

## 6. One row per target and depth

    omitted(L, d) = sum_{n=0..19} prob_n * base_n(d)
    c(L, d)       = sum_{n=0..19} prob_n * (base_n(d) + trunc_max) + tail
    r2(L, d)      = c(L, d) * m * m
    meets(L, d)   = (r2(L, d) <= bar)

Sum over `n` in increasing order.

## 7. Output: names and format (fixed)

Write the program as `profile_second.mjs` and its output as `profile_second.jsonl` in your own working directory.
The output is JSON Lines: one object per line, numbers written by `JSON.stringify` (full double precision), no other
text in the file. Exactly these kinds and fields:

1. One line first:
   `{"kind":"meta","instrument":"profile_second.mjs","node":<process.version>,"started":<ISO time>}`
2. For every `n = 1..19` and every `j = 0..n-1` with `j <= 18` (190 lines):
   `{"kind":"h","n":<n>,"j":<j>,"h":<h_j>,"source":"enum"|"K2"}`
3. For every target `L`, every `d = 1..19`, every `n = 0..19` (1140 lines):
   `{"kind":"sample","L":<L>,"d":<d>,"n":<n>,"base":<base>}`
4. For every target `L` and every `d = 1..19` (57 lines):
   `{"kind":"row","L":<L>,"N":<N>,"d":<d>,"omitted":<omitted>,"c":<c>,"r2":<r2>,"meets":<true|false>,"tail":<tail>}`
5. One line last: `{"kind":"end","finished":<ISO time>}`

Run it with `nice -n 19 node profile_second.mjs > profile_second.jsonl`. Report the line counts of each kind and
nothing about the values.
