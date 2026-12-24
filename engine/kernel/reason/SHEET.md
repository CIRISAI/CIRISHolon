# The reasoning tier's reader: the sheet

This sheet is the contract of the reader of the reasoning tier (`engine/kernel/briefs/REASON.md`, parts 3, 4.2, 4.3,
5 and 6). Two authors who do not speak each write the reader from it, in Node, in f64, with no packages, and their
outputs are equal by bits on every input. A second author sees this sheet and nothing else, so everything the reader
needs is here: every input file's layout, every formula, every sum's order, every tie rule, every refusal, every
output line. Nothing here says what any output will read on the model's states.

The sheet has five parts of its own and one part taken whole from another sheet. Sections 1 and 2 are the arithmetic
and the inputs (part A). Section 3 is the charts (part B). Sections 4 to 6 are the moments, the fit and the defect
(part C). Section 7 is the reads M1, M1a, M2, M3, M4a, M5 and M6 (part D). Section 8 is the synthetic sets and the
tests T6 to T8 (part F). Sections 9 and 10 are the output and the commands. Section 11 is the cost (part G). Section 12
is part E: the key's reads (M4), whose text is the sheet `KEY_BEAT1_SHEET.md` of the branch `forward/key-beat1`,
restated whole; inside section 12 a reference to "section n" means section E.n. Section 13 lists every decision this
sheet makes where the brief is silent or wrong. Appendix A derives the bound of T6; appendix B shows why the two
authors agree by bits.

## 0. Before you start

**What you must not open, search or fetch,** for the whole session: any source code repository, research write-up,
issue tracker, model card, weights page or package that is not Node's own; any file you did not write yourself, except
the files the operator hands you. The only outside reading allowed is Node's own documentation for the built-in modules
named here. Use no notes from another session.

**What to log.** Start the session outside any repository. Before writing anything, record in `LOG.md`: the working
directory, the date and time (UTC), `node --version`, the sha256 of the `node` binary you run, the list of files your
harness loaded into your context at start ("none" if none), and every file you open or fetch during the session, with
its path and why, appended as you go. Record every question you ask the operator and every answer.

**What you return.** Three scripts, each one file, run by Node 22 with only Node's built-in modules (`fs`, `path`,
`crypto`, `process`, `worker_threads`): `fit.mjs` (the commands of sections 10 and E.13 named `fit.mjs`), `tab.mjs` and
`haar.mjs` (section E.13); `LOG.md`; and `SCRIPTS.sha256`, the sha256 of each script in the format of the `sha256sum`
tool (64 lowercase hexadecimal digits, two spaces, the bare file name, a line feed; lines sorted by file name in byte
order). Test every reader on files you write yourself in the layouts of section 2 before the operator hands you any
file. Up to four `worker_threads` are allowed, one stage, one chart or one fit to a thread; the order of every sum stays
the sheet's whatever the threads. Say in `LOG.md` where the sheet was not enough to decide something and what you chose.
If the operator later tells you that your output differs, you are told only the command, the line and the first field
that differs, at most three times; record each such message, what you changed, and the sha256 of the script before
and after each change.

## 1. Arithmetic and routines

### 1.1 The rules of E.1 and E.2 hold throughout

Every real is an f64; every operation is one of those E.1 lists, with `Math.exp` added (used in sections 3.7, 7.8 and
8). Sums run in the order written, one accumulator from `+0.0`, never regrouped. Constants are built from their
bits. An f32 read from a file becomes the f64 of the same value. SplitMix64, the uniform `U()`, the Gaussian stream and
the permutation of a list are E.2's, unchanged. HYP, SIGNED, the median and the sample spread are E.1's.

Constants added to E.1's table:

| name | bits | value |
|---|---|---|
| `C_JOFF` | `3d70000000000000` | `2^-40` |
| `C_BIG` | `5f30000000000000` | `2^500` |
| `C_RIDGE` | `3f50000000000000` | `2^-10` |
| `C_F32` | `3e70000000000000` | `2^-24` |
| `C_DELTA` | `3eb0000000000000` | `2^-20` |
| `C_M64` | `c050000000000000` | `-64` |

### 1.2 Two-level and three-level sums

Every sum over the positions of a set of windows is **two-level**: for each window `w` of the set, ascending, a window
sum over its positions ascending, from `+0.0`; then the total, from `+0.0`, adds the window sums in window order.
Every sum over pairs is **three-level** where this sheet names residues (section 4.3): within a window, over the pairs
of one residue `j` (`j = t mod 15`), `t` ascending; then the residue sums of a window over `j` ascending; then over
windows ascending. Where this sheet does not name residues, a sum over pairs is two-level. A count is an integer and is
exact.

### 1.3 Matrices and products

A matrix of `r` rows and `c` columns is a row-major `Float64Array`. `D = 192`. The products `MUL`, `MULTN`, `MULNT` of
E.1 are used at any shape: each entry is its own sum over the inner index ascending. **PROJ(Q, C)** for a chart `Q`
(`k x D`) and a `D x D` matrix `C`: `U[i][b] = sum over a ascending of Q[i][a] * C[a][b]`; then
`PROJ(Q, C)[i][l] = sum over b ascending of U[i][b] * Q[l][b]`. **TPROJ(Q, C)** is its trace: with the same `U`,
`sum over i ascending, then b ascending (one accumulator) of U[i][b] * Q[i][b]`. **PV(Q, v)** for a vector of `D`:
`PV[i] = sum over a ascending of Q[i][a] * v[a]`. A symmetric matrix this sheet forms by its upper half is stored whole,
the entry `(b, a)`, `b > a`, a copy of `(a, b)`; a matrix this sheet forms by a formula on every entry is not
symmetrised.

### 1.4 Cholesky and its solve

**CHOL(H)**, of an `m x m` matrix, reads only the entries `(i, j)` with `i >= j`, into a lower triangle `L`: for
`j = 0 .. m-1`: `s = H[j][j]`; for `l = 0 .. j-1`: `s = s - L[j][l] * L[j][l]`; if not `s > 0`, CHOL **refuses** with
the cause `cholesky` and the row `j`; `s = Math.sqrt(s)`; `L[j][j] = s`; for `i = j+1 .. m-1`: `u = H[i][j]`; for
`l = 0 .. j-1`: `u = u - L[i][l] * L[j][l]`; `L[i][j] = u / s`. (This is E.5.3's Cholesky. The rows of `L` up to row `r`
depend only on the entries of `H` up to row `r`, so a factor of a leading block computed once is the factor of every
matrix with that leading block, bit for bit.)

**SOLVE(L, B)** for a right-hand side `B` of `m` rows and `c` columns, each column on its own: forward,
`y[i] = B[i]`, then for `l = 0 .. i-1`: `y[i] = y[i] - L[i][l] * y[l]`, then `y[i] = y[i] / L[i][i]`, for
`i = 0 .. m-1` ascending; backward, `x[i] = y[i]`, then for `l = i+1 .. m-1`: `x[i] = x[i] - L[l][i] * x[l]`, then
`x[i] = x[i] / L[i][i]`, for `i = m-1` down to `0`.

### 1.5 The cyclic Jacobi eigen-solver

**JACOBI(A)** of a symmetric `n x n` matrix (stored whole): `a` a copy of `A`; `V = I` (`n x n`); `F0 = ||A||_F`
(E.1). Twenty sweeps, every sweep whole, no early stop. A sweep: for `p = 0 .. n-2` ascending and, inside it,
`q = p+1 .. n-1` ascending:

1. `apq = a[p][q]`. If `apq == 0`, go to the next pair.
2. `th = (a[q][q] - a[p][p]) / (2 * apq)`. If `Math.abs(th) > C_BIG`: `t = 1 / (2 * th)`. Otherwise
   `t = SIGNED(1, th) / (Math.abs(th) + Math.sqrt(1 + th * th))`, where `SIGNED(1, th)` is `1` when `th >= 0`, else
   `-1`, and `th * th` is formed first.
3. `c = 1 / Math.sqrt(1 + t * t)`; `s = t * c`.
4. For `r = 0 .. n-1` ascending, `r != p` and `r != q`: `x = a[r][p]`, `y = a[r][q]`; `a[r][p] = c * x - s * y`;
   `a[r][q] = s * x + c * y`; `a[p][r] = a[r][p]`; `a[q][r] = a[r][q]`. (Each of `c * x - s * y` and `s * x + c * y`
   forms its two products, then the one sum.)
5. `app = a[p][p]`, `aqq = a[q][q]`; `a[p][p] = app - t * apq`; `a[q][q] = aqq + t * apq`; `a[p][q] = +0.0`;
   `a[q][p] = +0.0`.
6. For `r = 0 .. n-1` ascending: `x = V[r][p]`, `y = V[r][q]`; `V[r][p] = c * x - s * y`; `V[r][q] = s * x + c * y`.

After the twentieth sweep: `off = Math.sqrt(sum over p ascending, q ascending, q != p (one accumulator) of a[p][q] *
a[p][q])`. If `off > C_JOFF * F0`, JACOBI **refuses** with the cause `jacobi` and prints `off` and `F0`. Otherwise the
eigenvalue `i` is `a[i][i]` and its vector is column `i` of `V`.

**Order.** "Descending" lists the indices `i` sorted by eigenvalue from largest to smallest, the lower index first on
equal values; "ascending" sorts from smallest to largest, the lower index first on equal values. **Sign.** Each vector
taken is first given its sign: `a*` the least index with the largest `Math.abs(V[a][i])` (strictly greater replaces);
when `V[a*][i] < 0` every entry of the vector is negated.

### 1.6 Gram-Schmidt

**MGS(G)** of `k` rows of `D` (or of any length), row by row, `i = 0 .. k-1`: `v` a copy of row `i`; two passes, in
each for `l = 0 .. i-1` ascending: `d = sum over a ascending of Q[l][a] * v[a]`, then for every `a`:
`v[a] = v[a] - d * Q[l][a]`; then `nr = Math.sqrt(sum over a ascending of v[a] * v[a])`; if `nr == 0` MGS refuses with
the cause `gs`; `Q[i][a] = v[a] / nr`.

### 1.7 The turn

For a chart of `k = 3 g` numbers, in three groups of `g`: the turn `T` is the kernel's copy (REASON.md part 4.2, R4):
`(T y)[g + i] = y[i]`, `(T y)[2 g + i] = y[g + i]`, `(T y)[i] = y[2 g + i]`, `i = 0 .. g-1`. Written as an index map,
`(T y)[p] = y[tau(p)]` with `tau(g + i) = i`, `tau(2 g + i) = g + i`, `tau(i) = 2 g + i`. `T^0` is the identity,
`T^2 = T^-1`, `T^3 = I`; `tau^e` is `tau` applied `e` times. Turning a vector is a copy of bits. Turning a moment by
`T^e` (section 4.3) is a copy: a matrix `G` becomes `G'[p][q] = G[tau^e(p)][tau^e(q)]`, a vector `v` becomes
`v'[p] = v[tau^e(p)]`; counts and traces are unchanged.

## 2. Inputs (part A)

**A set** is one model's states: V6D (the model) or DS (its control, every weight drawn), or a synthetic set of
section 8. A set is a directory holding `stage_00.f32` to `stage_12.f32` (a synthetic set holds `stage_00.f32` only)
and `logp.f32`.

**A stage file** is E.3's state file: `N` windows of `256` positions of `D = 192` f32, little-endian, no header; value
`a` of position `t` of window `w` at byte `((w * 256 + t) * 192 + a) * 4`. `N` is the file size over 196,608; it is a
multiple of 32. Stage `s` is the model's stream after `s` writes: stage 0 is the embedding, stage 12 the last write,
before the final norm. (The stages 1 to 13 of `conformance/reasoning/FOLD_THEORY.md` are stage files 0 to 12.)

**The halves.** Windows `0 .. N/2 - 1` are **the fit's**; windows `N/2 .. N - 1` are **the read's**. `Nh = N / 2`. On
the model's states `N = 4,096` and window `w` is the 256 bytes of the text starting at `s_w = 17,764,697 + 410 w`, so
the fit's windows are the first 2,048 and the read's the next 2,048.

**The log-probability file** `logp.f32`: `N` windows of `256` positions of `256` f32, little-endian, no header; value
`v` of position `t` of window `w` at byte `((w * 256 + t) * 256 + v) * 4` is the natural log of the reference's
probability that the byte after position `t` is `v`. `N` is the file size over 262,144 and equals the stage files'.

**The text and the window records.** The text is a file of bytes; its sha256 is given on the command line and checked
first. `fit.mjs windows` (section 10) writes from it two files: `<out>.win`, `N` windows of 256 bytes, window `w` the
bytes `[s_w, s_w + 256)` (E.3's window file); and `<out>.ctx`, `N` records of 258 bytes, record `w` the bytes
`[s_w - 1, s_w + 257)`. In a record, `r[0]` is the byte before the window, `r[1 + t]` is the byte at position `t`
(`t = 0 .. 255`) and `r[257]` the byte after. `byte(w, t)` below is `r[1 + t]` of record `w`, for `t = -1 .. 256`.

**The pairs.** A pair is `(w, t)`, `t = 0 .. 254`: its `x` is the state at position `t`, its `y` the state at `t + 1`,
and its next byte `v = byte(w, t + 1)`. Its **place-`a` byte**, `a = 1 .. 16`, is `byte(w, t + 2 - a)`: place 1 is the
next byte, place 2 the byte at `t`, place `a` the byte `a - 2` before `t`. The pairs with `t <= 13` are **part E**; the
pairs with `t >= 14` are **part L**, and every place byte of a part-L pair lies in its window.

**A chart file**: `k + 1` rows of `D` f64, little-endian, row-major, no header. Rows `0 .. k-1` are the chart `Q`,
orthonormal; row `k` is the chart's mean `mu`. `k` is the file size over 1,536, less 1. The chart of a state `x` is
`c[i] = sum over a ascending of Q[i][a] * (x[a] - mu[a])`, each difference formed first.

**A position-mean file**: `256` rows of `D` f64, row `t` the mean over the fit's windows of the states at position `t`
(section 3.1).

**A spread file**: `D + 1` rows of `D` f64: rows `0 .. D-1` the spread `Sigma`, row `D` the mean `mu` (section 3.1).

**A tables file**: eight i32 little-endian, `mode`, `k`, `P`, `n`, `g`, `nV`, `0`, `0`, then f64 little-endian: `c0`
(`k`), `b` (`P x k`), `E` (`256 x k`), `A` (`P x k x k`, `A[j][i][m]`), `W` (`256 x k`), `w0` (`256`); then `nV` i32,
the bytes of `V` (section 5.1) ascending. It is REASON.md part 4.2's R1 layout of the tables the host writes, in that
order, at the sizes used.

**Parameters** are given on the command line (section 10): a real as 16 hexadecimal digits of its f64 bits, a seed as
16 hexadecimal digits, an integer in decimal, a list comma-separated.

Every command exits with an error (non-zero status, message on standard error) when a file's size does not fit its
layout, when two files of one set disagree on `N`, when the text's sha256 differs from the one given, or when a
parameter is missing or out of range.

## 3. The charts named before the run (part B)

Every chart of this section is computed on the fit's windows of one set at one stage. DS's charts are computed from
DS's own states by the same rules, and carry the same names: "the same chart on DS" in section 7 is the chart of the
same name computed on DS.

### 3.1 The stage's statistics

With `nx = Nh * 256`:

- **The mean.** `mu[a] = (two-level sum over the fit's windows and positions 0 .. 255 of x[a]) / nx`.
- **The position means.** `mt[t][a] = (sum over the fit's windows w ascending of x_(w,t)[a]) / Nh`, for
  `t = 0 .. 255`, written as the position-mean file.
- **The spread.** For `a <= b`: `Ss[a][b] = ` the two-level sum over the fit's windows and positions of
  `e[a] * e[b]`, `e[a] = x[a] - mu[a]` formed first; `Sigma[a][b] = Ss[a][b] / nx`; the lower half copied. Written
  with `mu` as the spread file. `trS = sum over a ascending of Sigma[a][a]`.
- **The spread's axes.** `JACOBI(Sigma)`, descending, each vector signed (section 1.5): `u_r` the vector of rank `r`,
  `lam_r` its eigenvalue.

### 3.2 The spread's charts and the two widest planes

- `S2`, `S4`, `S8`, `S16`, `S32`: row `i` is `u_i`, `i = 0 .. k-1`.
- `W2`, the second widest plane: rows `u_2`, `u_3`.
- `W1`, the widest plane, is `S2`. Its lines carry `"alias": "W1"` and it is read once.

### 3.3 The key's turn

On the fit's windows as one fit, the lag-1 pairs at the positions `t = 0 .. 254`, by E.4.1's direct sums: for each `t`,
`a_t[c] = (sum over the fit's windows ascending of x_(w,t)[c]) / Nh`, `b_t[c]` the same of `x_(w,t+1)`;
`P_t[r][c] = sum over the fit's windows ascending of (x_(w,t+1)[r] - b_t[r]) * (x_(w,t)[c] - a_t[c])`, each difference
formed first; `M = sum over t ascending of P_t`, entry by entry. The key `K = POLAR(M)` by E.5.1 to E.5.4, with every
quantity of E.5.3 and E.5.4 printed. A refused key (E.5's causes) gives no turn charts at that stage, and its cause is
printed. Otherwise `Ssym[i][j] = 0.5 * (K[i][j] + K[j][i])`; `JACOBI(Ssym)`, **ascending** (the most turned planes
first), each vector signed; `K2`, `K4`, `K8`, `K16`, `K32`: row `i` the vector of rank `i`. The 32 angles
`acos(d_i)` of the first 32 eigenvalues `d_i`, each clipped to `[-1, 1]` first, are printed.

### 3.4 The place-in-word directions (stages 10, 11 and 12 only)

`letter(b)` is true when `65 <= b <= 90` or `97 <= b <= 122`. The class of position `t` of window `w`:
`0` when `byte(w, t)` is not a letter; else `1` when `byte(w, t - 1)` is not a letter (a first letter); else `3` when
`byte(w, t + 1)` is not a letter (a last letter); else `2` (an inside letter). Over the fit's windows, two-level:
`sc[c][a]` the sum of `x[a]` over positions of class `c`, `nc[c]` their count; for `nc[c] > 0`,
`m_c[a] = sc[c][a] / nc[c]`. For `a <= b`: `B[a][b] = sum over c = 0 .. 3 ascending, nc[c] > 0, of term`, with
`d_a = m_c[a] - mu[a]`, `d_b = m_c[b] - mu[b]`, `p = d_a * d_b`, `term = nc[c] * p`; the lower half copied.
`JACOBI(B)`, descending, signed; `P3`: rows the vectors of ranks 0, 1, 2.

### 3.5 The named charts, the list

At stage 0: `S2` (`W1`), `S4`, `S8`, `S16`, `S32`, `W2`, and the turn charts when the key is not refused. At stages 1
to 9: those and `K2` to `K32`. At stages 10 to 12: those and `P3`. Every named chart's file holds its rows and the
stage's `mu`. On a synthetic set, the spread charts are `S<k>` for each `k` of `--ks`, with `W2` and the turn charts at
`K<k>` for the same `k`.

### 3.6 The random charts of M1

`K_list = (2, 3, 4, 8, 16, 32)`; on a synthetic set the list `--ks`. For stage `s` and the entry `k` at index `kap` of
`K_list`: a SplitMix64 started at `--seed` gives its outputs in order; output number `s * |K_list| + kap + 1` (the
first output is number 1) is the seed of a Gaussian stream (E.2). From that stream, for `r = 0 .. 199` in turn: `G`,
`k` rows of `D`, row `i` ascending, entry `a` ascending; the chart `R_r = MGS(G)`, its mean the set's `mu`. The rows
are the same bits for V6D and DS; each set's `mu` is its own.

### 3.7 The random charts of M2, matched in `k` and in share of variance

For a named chart `Q` of `k` rows at stage `s` of a set: `share(Q) = TPROJ(Q, Sigma) / trS`; the target
`st = share(Q)`. With the spread's axes of section 3.1: if `lam_0 <= 0`, the match refuses (cause `spread`). For
`a = 0 .. D-1`: `lf_a = Math.max(lam_a, lam_0 * (C_U * C_U))`, `l_a = 0.5 * Math.log(lf_a / lam_0)`.
`Lsum = sum over a ascending of lam_a`. One Gaussian stream from `--seed` of the command; for `r = 0 .. 199` in turn,
`G`, `k` rows of `D` from the stream, row-major; then, in the axes' coordinates:

- For a number `al`: `Ge[i][a] = G[i][a] * Math.exp(al * l_a)` (the product `al * l_a` first); `Qe = MGS(Ge)`;
  `she(al) = (sum over i ascending, then a ascending (one accumulator) of lam_a * (Qe[i][a] * Qe[i][a])) / Lsum`.
- `lo = 0`, `hi = 64`. If `she(lo) >= st`: `al = lo`. Else if `she(hi) <= st`: `al = hi`. Else forty times:
  `mid = 0.5 * (lo + hi)`; if `she(mid) < st` then `lo = mid`, else `hi = mid`; and `al = hi`.
- The chart: `Qe` at `al`; `R_r[i][b] = sum over a ascending of Qe[i][a] * u_a[b]`; its mean `mu`. Printed: `al`,
  `she(al)`, `share(R_r)` by `TPROJ`.

The 200 matched charts and the stage's position-mean file are the reference's inputs for M2 (section 7.4).

## 4. Moments (part C)

### 4.1 The state's pair moments, for M1 and M1a

For a set, a stage, a half `H` (fit or read) and a part (E or L), with `e = x - mu` and `f = y - mu` of each pair, each
difference formed first, `mu` the stage's mean of section 3.1 (the same `mu` for both halves), every sum two-level over
the half's windows and the part's pairs:

- `Cxx[a][b] = sum of e[a] * e[b]` and `Cyy[a][b] = sum of f[a] * f[b]`, for `a <= b`, the lower halves copied;
  `Cyx[a][b] = sum of f[a] * e[b]` for every `a, b`; `sx[a] = sum of e[a]`; `sy[a] = sum of f[a]`; `n` the count.
- **Place sums.** On part L, for each place `a = 1 .. 16` and byte `u`: `Bx[a][u][q] = sum of e[q]` over the pairs whose
  place-`a` byte is `u`, `By[a][u][q]` the same of `f[q]`, `cnt[a][u]` their count. For `1 <= a < a2 <= 16`:
  `n2[a][a2][u][u2]`, the count of pairs whose place-`a` byte is `u` and place-`a2` byte is `u2`. On part E, place 1
  only: `Bx[1][u]`, `By[1][u]`, `cnt[1][u]`.
- **The whole.** Every moment of part "full" is part E's plus part L's, entry by entry, one addition, part E's first;
  the counts likewise.

The counts depend on the bytes alone; they are the same at every stage and for both sets.

### 4.2 The chart's coordinates

For a chart `Q` with mean `mu` and a state `x`: `c[i] = sum over a ascending of Q[i][a] * (x[a] - mu[a])`, each
difference formed first.

### 4.3 Window-residue moments, for the fit of the process (M4a, M6, `fit`, T6)

For a chart `Q` of `k` rows and each window `w` of a half, each residue `j = 0 .. 14`, over the pairs `t` with
`t mod 15 = j`, `t` ascending, with `y = c_t` and `z = c_(t+1)`:

- `G[m][m2] = sum of y[m] * y[m2]` (`m <= m2`, the lower half copied), `gv[m] = sum of y[m]`,
  `Hm[i][m] = sum of z[i] * y[m]`, `hv[i] = sum of z[i]`, `tz = sum of q` with
  `q = sum over i ascending of z[i] * z[i]` formed per pair, and `n` the count;
- for each byte `v`, over the pairs whose next byte is `v`: `Bx[v][m] = sum of y[m]`, `Bz[v][i] = sum of z[i]`,
  `cnt[v]`.

This is the window's moment `M(w, j)`. **A law's class moment** for class `r` and a rule `e(w, j)` giving each
window's residue a turn exponent: for each window `w` ascending, the window's class sum is the sum over the residues
`j` of the class, ascending, of `M(w, j)` turned by `T^e(w, j)` (section 1.7); the class moment is the sum of the
window's class sums over windows ascending. (Section 1.2's three levels.) The classes and exponents of each law:

| law | classes `r` | `j` in class `r` | `e(w, j)` |
|---|---|---|---|
| free maps at period `P` (`P` = 1, 5 or 15), `n = 1` | `0 .. P-1` | `j mod P = r` | 0 |
| the beat at `n = 1` | `0 .. 4` (the sub-step) | `j mod 5 = r` | `sig_w[floor(j / 5)]` |
| the beat at `n = 5` | one | every `j` | `sig_w[j mod 3]` |
| the beat at `n = 15`; one group at `n = 5` or `15` | one | every `j` | 0 |

`sig_w` is the list `[0, 1, 2]`, except under a shuffle of section 7.6, where it is window `w`'s permuted list. A pair's
turned `y` and `z` stand in the frame's own order of the kernel: at `n = 1` the pair at `t` is sub-step `t mod 15` of
the beat, in frame `floor((t mod 15) / 5)`; at `n = 5` the byte at `t` is frame `t mod 3`.

### 4.4 Position moments, for the read-out and `c0`

For a law of mode `mode` and `n` sub-steps a byte: the frame of position `t` is `ft = floor(((n * t) mod 15) / 5)` in
mode 0 and `0` in mode 1. Over the fit's windows and positions `0 .. 255`, two-level, with `cc = T^ft c_t` (a copy) and
`ch = [cc[0], .., cc[k-1], 1]` (`k + 1` numbers):

- `GL[p][p2] = sum of ch[p] * ch[p2]` (`p <= p2`, lower half copied);
- `RL[p][v] = sum of lq * ch[p]` with `lq = logp_t[v]` (the f32 widened), for every `v = 0 .. 255`.

`c0[i] = (sum over the fit's windows w ascending of c_(w,0)[i]) / Nh`, the mean chart at position 0 (frame 0, unturned).

## 5. The fit (part C)

### 5.1 The byte table and its constraint

`V` is the list of bytes `v` whose count of fit pairs with next byte `v`, summed over the classes, is above 0,
ascending; `nV` its length; `last = V[nV - 1]`. The table `E` has a row for each of the 256 bytes; its rows sum to zero
over the 256 bytes: the rows of bytes outside `V` are `+0.0`, the row of `last` is minus the sum of the others. The
fit's unknowns for `E` are the rows `E[u]`, `u` in `V` without `last`, and the design carries for a pair with next byte
`v` the contrast `d_u = [v = u] - [v = last]`. This fixes `b`: the intercepts are the fitted maps' offsets at the
byte table's zero sum. When `nV < 2` the fit refuses (cause `bytes`).

### 5.2 LSB: one linear least-squares fit with a shared byte table

For a law of classes `r = 0 .. P-1` with class moments (section 4.3) on the fit's half, the unknowns, in order: the
contrast rows `u` of `V` without `last`, ascending (`nV - 1` of them); then for each class `r` ascending, the
coefficients `m = 0 .. k-1` of `y`, then the intercept. `mt = nV - 1 + P (k + 1)`. With `cnt[u]` and `Bz[u]` summed
over the classes (in class order), the normal matrix `NN` and the right-hand side `RR` (`mt` rows, `k` columns):

- contrast `u`, contrast `u2`: `(u == u2 ? cnt[u] : 0) + cnt[last]`;
- contrast `u`, class `r` coefficient `m`: `Bx_r[u][m] - Bx_r[last][m]`; contrast `u`, class `r` intercept:
  `cnt_r[u] - cnt_r[last]`;
- class `r` coefficient `m`, class `r` coefficient `m2`: `G_r[m][m2]`; coefficient `m`, intercept: `gv_r[m]`;
  intercept, intercept: `n_r`; entries of two different classes: `+0.0`;
- `RR`: contrast `u`: `Bz[u][i] - Bz[last][i]`; class `r` coefficient `m`: `Hm_r[i][m]`; class `r` intercept:
  `hv_r[i]`.

Each entry is formed by the formula as written, both halves of `NN` alike. `L = CHOL(NN)`: a refusal refuses the fit,
cause `cholesky` and the row. `Th = SOLVE(L, RR)`. The tables: `E[u][i] = Th[u][i]` for `u` in `V` without `last`;
`E[last][i] = -(sum over u ascending of Th[u][i])`; `E[v][i] = +0.0` for `v` outside `V`;
`A_r[i][m] = Th[(r, m)][i]`; `b_r[i] = Th[(r, intercept)][i]`.

### 5.3 The laws fitted in closed form (`n = 1`)

- **Free maps at period `P`** (mode 1, `P` = 1, 5 or 15): LSB on the classes `j mod P`, no turn. Map `r` is the
  kernel's residue `r`.
- **The beat at `n = 1`** (mode 0): LSB on the five classes of section 4.3, each window's pairs turned by their frame's
  exponent; map `r` is the kernel's `S_r`, `E` the kernel's, in the frame's order.

### 5.4 The alternating fit (`n = 5` and `n = 15`)

Here the maps between two bytes are a product, and the fit is alternating least squares. The class moment is one
class (section 4.3); `NN` and `RR` are LSB's at `P = 1`, of `mt = nV + k` rows, columns in the order: contrast rows
(`nV - 1`), the `k` coordinates of `y`, the intercept (index `mt - 1`). `tz` is the class's `tz`.

**The byte's pipeline**, a list of operations. `map(j)` applies `S_j`; `map(0, E)` applies `S_0` and adds the byte's
row; `turn(e)` applies `T^e`.

| law | its operations, in order |
|---|---|
| the beat at `n = 5` | `map(0, E)`, `map(1)`, `map(2)`, `map(3)`, `map(4)` |
| the beat at `n = 15`, frame exponents `ep = (ep0, ep1, ep2)` | `turn(ep0)`; then for `f = 0, 1, 2`: `map(0, E)` if `f = 0` else `map(0)`, `map(1)`, `map(2)`, `map(3)`, `map(4)`, `turn(((ep_(f+1) - ep_f) + 3) mod 3)` with `ep3 = 0` |
| one group at `n = 5` | `map(0, E)`, `map(1)` .. `map(4)` |
| one group at `n = 15` | `map(0, E)`, `map(1)` .. `map(4)`, then `map(0)` .. `map(4)` twice |

The beat's own frame exponents are `(0, 1, 2)`: no first turn and a turn of one place at each frame's close, the
kernel's beat. At `n = 5` the frame's turn is in the data (section 4.3), and the pipeline ends at `map(4)`.

**The state** of the fit: `S_j = (A_j, b_j)`, `j = 0 .. 4`, and the contrast rows `Ec[l]`, `l = 0 .. nV-2` (the rows
`E[V[l]]`).

**The start.** LSB at `P = 1` on the same class moment gives `A`, `b` and its contrast rows: `S_0 = (A, b)`, `Ec` its
rows, and `S_1 .. S_4 = (I, 0)`. A refusal of that LSB refuses the alternating fit.

**Composing a prefix.** `Om` (`k x mt`) starts with `Om[i][nV - 1 + i] = 1` and every other entry `+0.0`. Each
operation in turn: `map(j)`: `Om = MUL(A_j, Om)`, then `Om[i][mt - 1] = Om[i][mt - 1] + b_j[i]` for every `i`;
`map(0, E)`: the same with `j = 0`, then `Om[i][l] = Om[i][l] + Ec[l][i]` for `l = 0 .. nV-2`; `turn(e)`: row `p` of
the new `Om` is row `tau^e(p)` of the old.

**The suffix of an operation.** `Lam = I` (`k x k`), `lv = 0` (`k`); for the operations after it, from the pipeline's
last back to the one right after it: `turn(e)`: the new `Lam[i][tau^e(p)] = Lam[i][p]` for every `i`, `p` (that is
`Lam T^e`); `map(j)`: first `lv[i] = (sum over m ascending of Lam[i][m] * b_j[m]) + lv[i]`, then `Lam = MUL(Lam, A_j)`.

**One update**, at the map operation of index `s` in the list of map operations (`s = 0 .. n-1`), map `j = s mod 5`:

1. `U` = the prefix composed of every operation before it; `Lam`, `lv` its suffix.
2. `Gm`, the design of the update: its rows are the `k` rows of `U`; then, for `map(0, E)`, the `nV - 1` unit rows
   `e_l` (`1` at column `l`); then the unit row `e_(mt - 1)`. `dm` its row count.
3. `X = MUL(Gm, NN)`; `Gw[p][p2] = sum over q ascending of X[p][q] * Gm[p2][q]`;
   `Rw[p][i] = sum over l ascending of Gm[p][l] * RR[l][i]`; `sw[p] = sum over l ascending of Gm[p][l] * NN[l][mt - 1]`;
   `Rt[p][i] = Rw[p][i] - sw[p] * lv[i]`.
4. `Lg = CHOL(Gw)`; on a refusal the update is **skipped** (the state unchanged, one skip counted). `Y = SOLVE(Lg, Rt)`.
5. `F[m][m2] = sum over i ascending of Lam[i][m] * Lam[i][m2]`; `Vv[m][p] = sum over i ascending of Lam[i][m] * Y[p][i]`;
   `Lf = CHOL(F)`; on a refusal the update is skipped. `Th = SOLVE(Lf, Vv)` (`k x dm`).
6. The new map: `A_j[m][q] = Th[m][q]` for `q < k`; for `map(0, E)` also `Ec[l][m] = Th[m][k + l]`; and
   `b_j[m] = Th[m][dm - 1]`.

This is the exact least-squares solution for `S_j` at that place with everything else held, `Th = (Lam^T Lam)^-1
Lam^T R~ Gw^-1`, `R~` the sum of `(z - lv) w^T` (appendix B).

**A sweep** makes the updates at `s = 0, 1, .., n-1` in order, each on the state the earlier ones left. **The in-sample
residual** of a state: `Oa` the composition of the whole pipeline; `Tc[l][i] = Oa[i][l]` (`mt x k`);
`rs = NUM(Tc; NN, RR, tz)` (section 6.1). Twenty sweeps. Sweep 0 is the start. **The fit returned** is the state after
the sweep with the least `rs` among sweeps 0 to 20, the earliest on equal values (a later sweep replaces only when its
`rs` is strictly less). Printed: the 21 values of `rs`, the sweep returned, the count of skips.

### 5.5 The read-out and `c0`

`L = CHOL(GL)`; a refusal refuses the read-out. `Bt = SOLVE(L, RL)` (`k + 1` rows, 256 columns): `W[v][m] = Bt[m][v]`,
`w0[v] = Bt[k][v]`. `c0` is section 4.4's. The read-out is fitted for the law's mode and `n`, so it reads the chart in
the frame's order the kernel holds at each position.

### 5.6 The tables for the kernel

| law | `mode` | `P` | `n` | `b`, `A` | `g` |
|---|---|---|---|---|---|
| free maps at period `P` | 1 | `P` | 1 | `b_r`, `A_r`, `r = 0 .. P-1` | 0 |
| the beat at `n` | 0 | 5 | `n` | `S_0 .. S_4` | `k / 3` |
| one group at `n` = 5 or 15 | 1 | 5 | `n` | `S_0 .. S_4` | 0 |

with `E`, `W`, `w0`, `c0`. Mode 0 needs `k = 3 g` and `k <= 30`; a chart of another `k` is refused for mode 0 (cause
`shape`). The `fit` command writes the tables file of section 2.

## 6. The defect (part C)

### 6.1 The residual of a fitted law on a set of moments

`NUM(Th; NN, RR, tz)` for `Th` of `mt` rows and `k` columns and moments of the same layout: `Y = MUL(NN, Th)`;
`tc = sum over i ascending, then p ascending (one accumulator) of Th[p][i] * RR[p][i]`; `tq` the same of
`Th[p][i] * Y[p][i]`; `NUM = (tz - 2 * tc) + tq`. It is the sum over the pairs of `|z - prediction|^2`.

**On the read's half**, the moments are formed by section 4.3 on the read's windows with the fit's `V` and `last` (a
pair whose next byte is outside `V` carries no contrast), and with the law's classes; `tz` is the sum of the classes'
`tz`, in class order. **The defect** `D = NUM / tz`, both on the read's half: the share of the next chart's size the
law does not predict, `sum |c_(t+1) - rate(c_t, v_(t+1))|^2 / sum |c_(t+1) - mean|^2`, the chart being centred by the
fit's mean.

For an LSB law, `Th` is LSB's solution. For an alternating law, `Th` is `Tc` of its returned state.

## 7. The reads (part D)

Every read fits on the fit's windows and scores on the read's. "On V6D" and "on DS" mean the same computation on each
set's own files, with each set's own charts of the same name (section 3).

### 7.1 The least-squares route of M1 and M1a

M1 and M1a fit the next chart from bytes and the chart by one route, done for every chart at the cost of a few
projections: the bytes are taken out first at the state's full width, then the chart is fitted on what is left. It is
the least-squares solution of the design `[bytes at places 1 .. h, intercept, chart]`, solved by block elimination
with the byte block first.

**The byte block**, for a part (full or L) and a count of places `h`: for each place `a = 1 .. h`, `V_a` the bytes `u`
with `cnt[a][u] > 0` on the fit's half of the part, ascending, `last_a` its last; when a `V_a` has fewer than 2 bytes
the route refuses (cause `bytes`). Unknowns: for `a` ascending, the contrasts `u` of `V_a` without `last_a`, ascending;
then the intercept. `mb` their count. The fit's matrix `Nb`:

- same place `a`: `(u == u2 ? cnt[a][u] : 0) + cnt[a][last_a]`;
- places `a < a2`: `((n2[a][a2][u][u2] - n2[a][a2][u][l2]) - n2[a][a2][l1][u2]) + n2[a][a2][l1][l2]` with
  `l1 = last_a`, `l2 = last_a2`; the entry of places `a2 > a` read from the same counts with the roles exchanged;
- contrast and intercept: `cnt[a][u] - cnt[a][last_a]`; intercept and intercept: `n`;
- then every contrast diagonal entry: `Nb[l][l] = Nb[l][l] + C_RIDGE`.

`Bx` (`mb x D`): contrast row `(a, u)`: `Bx[a][u][q] - Bx[a][last_a][q]`; intercept row: `sx[q]`. `By` the same from
`By` and `sy`. On the read's half, `Nbr`, `Bxr`, `Byr` are formed by the same formulas from the read's counts and sums,
with the fit's `V_a` and `last_a`, and with no ridge.

**Once per set, stage, part and `h`:** `Lb = CHOL(Nb)` (a refusal makes every value of this part and `h` null, cause
`cholesky`); `Px = SOLVE(Lb, Bx)`, `Py = SOLVE(Lb, By)` (`mb x D` each). The fit's residual moments:
`XX[p][q] = Cxx[p][q] - (sum over l ascending of Px[l][p] * Bx[l][q])`;
`YX[p][q] = Cyx[p][q] - (sum over l ascending of By[l][p] * Px[l][q])`. The read's, with `Wx = MUL(Nbr, Px)` and
`Wy = MUL(Nbr, Py)`, each inner sum over `l` ascending:

- `U1[p][q] = sum of Px[l][p] * Bxr[l][q]`, `U2[p][q] = sum of Px[l][p] * Wx[l][q]`;
  `XXr[p][q] = ((Cxx_r[p][q] - U1[p][q]) - U1[q][p]) + U2[p][q]`;
- `V1[p][q] = sum of Py[l][p] * Bxr[l][q]`, `V2[p][q] = sum of Byr[l][p] * Px[l][q]`,
  `V3[p][q] = sum of Py[l][p] * Wx[l][q]`; `YXr[p][q] = ((Cyx_r[p][q] - V1[p][q]) - V2[p][q]) + V3[p][q]`;
- `Y1[p][q] = sum of Py[l][p] * Byr[l][q]`, `Y2[p][q] = sum of Py[l][p] * Wy[l][q]`;
  `YYr[p][q] = ((Cyy_r[p][q] - Y1[p][q]) - Y1[q][p]) + Y2[p][q]`.

**Per chart `Q`** (`k` rows): `Gf = PROJ(Q, XX)`, `Hf = PROJ(Q, YX)`; `Lq = CHOL(Gf)` (a refusal makes the chart's
values at this part and `h` null, cause `cholesky`); `Ta = SOLVE(Lq, Hf^T)` and `A[i][m] = Ta[m][i]`.
`Gr = PROJ(Q, XXr)`, `Hr = PROJ(Q, YXr)`, `yy = TPROJ(Q, YYr)`, `Zt = TPROJ(Q, Cyy_r)`.
`s1 = sum over i ascending, then m ascending (one accumulator) of A[i][m] * Hr[i][m]`; for each `i`,
`tv[m] = sum over m2 ascending of Gr[m][m2] * A[i][m2]`, and
`s2 = sum over i ascending, then m ascending (one accumulator) of A[i][m] * tv_i[m]`; `num = (yy - 2 * s1) + s2`.

- `Dboth(h) = num / Zt`: the defect from the chart and the bytes at places `1 .. h`;
- `Dbytes(h) = yy / Zt`: the defect from the bytes at places `1 .. h` alone.

### 7.2 M1: closed

For each set, each stage `s`, each named chart and each of the 200 random charts of each `k` of `K_list`:
`D = Dboth(1)` on part full, the chart's own rate (the chart and the next byte: REASON.md part 4.3's rate at period 1).
`minR(k, s)` is the least `D` of the 200 random charts of `k` at `s` (nulls left out and counted). A named chart is
**closed** when its `D` on V6D is under `minR` on V6D, and its namesake's `D` on DS is not under `minR` on DS. A null
`D` of the chart on either set makes its word `UNRESOLVED`, cause named.

### 7.3 M1a: the text

On part L, for each named chart, on V6D and on DS: `Drate = Dboth(1)`; for `h` in 1, 2, 4, 8, 16: `Dbytes(h)` and
`Dboth(h)`. For each `k` of `K_list` at each stage, over the 200 random charts of M1: `dif_r = Dbytes(16) - Dboth(16)`
of chart `r`; `sdif`, the sample spread (E.1) of the non-null `dif_r`, and their mean. A named chart **carries what the
text does not** when its `Dbytes(16) - Dboth(16)` on V6D is above `sdif` of its `k` and stage on V6D: its word is
`CHART`; otherwise `READ` (the carrier at that chart is the byte).

### 7.4 M2: carried, by removal

**Its inputs, written by `match`** for each named chart that M1 reads closed: the chart file; the stage's position-mean
file; and the 200 matched charts of section 3.7, each a chart file. **The removal the reference makes** with a chart
file `Q` at stage `s` (its contract, for the record): for every window and position `t`, the state of stage `s` is
replaced by `x' = x - sum over i of Q[i] c_i` with `c_i = sum over a of Q[i][a] (x[a] - mt[t][a])`: the chart's
coordinates are set to the position mean's, and the other `D - k` directions are left as they are; the forward then
runs on from stage `s`, and the reference writes a log-probability file. A chart of 0 rows changes no bit (T2).

**The read.** `bits(F)` of a log-probability file `F` is
`((two-level sum over the read's windows and t = 0 .. 254 of term) / (Nh * 255)) / C_LN2` with
`term = -F[w][t][byte(w, t + 1)]`, the f32 widened then negated. `rise = bits(removed) - bits(base)`, `base` the
reference's file with nothing removed. `rmax` is the largest rise of the 200 matched charts; the chart is **carried**
when `rise > rmax`. Printed: the chart's share, the 200 shares and rises, `rmax`.

### 7.5 M3: the window

The number varied is the budget `beta`, in bits a character: at budget `beta` the carried set is
`C(beta) = { charts closed at M1 whose rise exceeds beta }`, over every stage of V6D. `C*` is the set M2 names (closed
and carried). As in `TIERS.md` section 0, the window is the range of `beta` over which `C(beta)` is `C*`; its upper edge
is the cheapest carried chart, its lower edge the dearest dropped one:

- `bhi = min over c in C* of rise_c`;
- `blo = max` of: the rises of the closed charts not in `C*`, and `rmax_c` for every `c` in `C*` (a random chart of the
  same `k` and share is a dropped sector at that price, and below it no budget separates a chart from chance).

With `C*` empty the read prints `"window": null`. Otherwise `ratio = bhi / blo` when `blo > 0`, and `Infinity` when
`blo <= 0`; the window is empty when `bhi <= blo`. Water's fluid element is the model: its window `(0.0033, 0.039)` is
the dearest dropped sector's price and the cheapest carried one's, a decade. The word: `TIER` when `ratio >= 3`, else
`LEVEL-RELATIVE`.

### 7.6 M4a: the turned law

**Inputs:** for each set, the chart named on the command line (the carried chart of M1 to M3) and the stage's spread
file.

**The chart cut in three groups.**

1. If `k = 2`, one row is added: for `a = 0, 1, ..` in the spread's descending order, `v = u_a` and the two passes of
   MGS against the chart's rows; the first `v` with `nr > 0.5` is the third row (`v / nr`). Then `k = 3`.
2. `Sc = PROJ(Q, Sigma)`; `JACOBI(Sc)`, descending, signed: `er_r`, `r = 0 .. k-1`. The chart's own axes:
   `d_r[a] = sum over i ascending of er_r[i] * Q[i][a]`.
3. `kp = 3 * floor(k / 3)`, `g = kp / 3`; the axes `d_0 .. d_(kp-1)` are kept, the widest first.
4. Three cuts, each placing axis `d_r` at group `q`, slot `i`, as row `q g + i` of the cut chart (its mean `mu`):

| cut | group `q` of rank `r` | slot `i` | what it does |
|---|---|---|---|
| `block` | `floor(r / g)` | `r - q g` | the widest third in group 0, the narrowest in group 2 |
| `deal` | `r mod 3` | `floor(r / 3)` | ranks dealt round the groups: the groups' sizes close |
| `snake` | `r mod 3` when `floor(r / 3)` is even, else `2 - (r mod 3)` | `floor(r / 3)` | dealt there and back: the groups' sizes closest |

The turn carries slot `i` of group `q` to slot `i` of group `q + 1`: in every cut, axes of like rank meet. These three
are named here, before any run, and computed from the fit's spread alone.

**The laws, for each set and cut,** fitted on the fit's half and scored on the read's (section 6): free maps at periods
1, 5 and 15 (`n = 1`); the beat at `n` = 1, 5 and 15; one group at `n` = 5 and 15, and at `n = 1` one group is free
maps at period 5 (printed as such). `D_law` each.

**The shuffles of the frames' order.** A SplitMix64 state seeded `--shuffle-seed`, seeded anew for each set and cut.
For shuffle `r = 1 .. nshuf` in turn: for each window `w = 0 .. N-1` ascending, the list `[0, 1, 2]` is permuted by
E.2 (from the identity list each time) into `sig_w`. Shuffle `r` fits and scores: the beat at `n = 1` and at `n = 5`
with every window's `sig_w` (section 4.3), on both halves; the beat at `n = 15` with the frame exponents
`ep = sig_0` (window 0's list) for every pair. At `n = 15` the frames lie inside one byte, so a shuffle is one order of
the three frames, and the 200 shuffles take at most six laws; a law met again is the same bits and is fitted once.
`spread(n)` is the sample spread (E.1) of `D` over the non-refused shuffles at `n`, `mean(n)` their mean.

**The read, per set, cut and `n`:** `under = (D_free1 - D_beat(n)) > spread(n)`;
`level = (D_beat(n) - D_free15) <= spread(n)`; `law = under and level`. The beat **is the law** at a cut when, at one
`n`, `law` holds on V6D and does not on DS. Printed beside it: `D_onegroup(n)`, the skips and the returned sweep of each
alternating fit, and the three cut charts as chart files (the process of M6 runs on one of them).

### 7.7 M5: the ring

For the chart C* names at its stage `s`, with `W1 = S2` of that stage: `ov = (sum over i ascending, r = 0, 1 of
pr * pr) / 2` with `pr = sum over a ascending of Q[i][a] * W1[r][a]`, the share of the widest plane inside the chart.
The word: `RING` when the chart is `S2` at a stage from 1 to 9 (the stages 2 to 10 of `FOLD_THEORY.md`), else `OTHER`
with the chart's name, `ov` printed in both.

### 7.8 M6: the delta

**The process.** The tables of section 5.6 for the chart and law named (the law M4a reads, the period-1 law when the
beat is not the law), read from a tables file. The reader runs the kernel's own process, REASON.md part 4.2, in f64,
one operation at a time, in the kernel's order:

- `reset`: `c = c0`, `s = 0`, `t = 0`.
- **step `v`**: `n` sub-steps; one sub-step, with `j = s mod 5` in mode 0 and `j = s mod P` in mode 1: for
  `i = 0 .. k-1`: `acc = b[j][i]`; in the step's first sub-step `acc = acc + E[v][i]`; for `m = 0 .. k-1`:
  `acc = acc + A[j][i][m] * c[m]`; `x[i] = acc`. If any `x[i]` is not finite, the step is refused: `c`, `s`, `t`
  stand as before the step, and one refusal is counted. Otherwise in mode 0 at `j = 4`: `c[g + i] = x[i]`,
  `c[2 g + i] = x[g + i]`, `c[i] = x[2 g + i]` for `i = 0 .. g-1`; else `c = x`; then `s = (s + 1) mod 15` in mode 0,
  `mod P` in mode 1. After the `n` sub-steps, `t = t + 1`.
- **logits**: for `v = 0 .. 255`: `acc = w0[v]`, then for `m = 0 .. k-1`: `acc = acc + W[v][m] * c[m]`; `lg[v] = acc`.
- **hand-over** at position `t`: the model's chart `ct = c_(w,t)` (section 4.2), turned to the kernel's frame:
  `c[i] = (T^f ct)[i]`, `f = floor(s / 5)` in mode 0, `0` in mode 1.

**Bits of a byte** `b` from `lg`: `mx = lg[0]`, then for `v = 1 .. 255` `mx = lg[v]` when `lg[v] > mx`;
`se = sum over v ascending of Math.exp(lg[v] - mx)`; `bits = (Math.log(se) - (lg[b] - mx)) / C_LN2`.

**A read** with a hand-over period `Hp` (absent for the process alone; 255, 15, 5, 1 framed): for each read window,
`reset`; for `t = 0 .. 254`: if `Hp` is given and `t mod Hp = 0`, hand over at `t`; logits; `bits` of
`byte(w, t + 1)`; step `byte(w, t + 1)`. `bp` is the two-level sum of the bits over the read's windows and positions
divided by `Nh * 255`. Alone, the process runs from `c0` and is never handed the model's chart; framed at 255, it is
handed the chart at position 0 only.

**Beside it.** The model's bits `bm = bits(logp)` of section 7.4. The byte-pair table: on the fit's windows,
`np[u][v]`, the count of positions `t = 0 .. 254` with `byte(w, t) = u` and `byte(w, t + 1) = v`, and `nu[u]` the
count with `byte(w, t) = u`; on the read's, the table's bits of a pair
`(Math.log(nu[u] + 128) - Math.log(np[u][v] + 0.5)) / C_LN2` (each sum formed first: `p1 = nu[u] + 128`,
`p2 = np[u][v] + 0.5`), and `bt` their two-level mean over the read's windows and `t = 0 .. 254`. This is the
Krichevsky-Trofimov estimate, a half count on every pair of 256 bytes.

**The read:** for each of alone, 255, 15, 5 and 1: `bp`, `bm`, `bp - bm` with its sign, and the refusals counted; and
`bt`. The process alone **meets the bar** when its `bp` is under `bt`. No bar is set on `bp - bm`.

## 8. The synthetic sets and the tests T6 to T8 (part F)

### 8.1 Seeds named here

| name | seed | use |
|---|---|---|
| `RSNCHRT1` | `52534E4348525431` | M1's random charts on the model's states |
| `RSNMTCH1` | `52534E4D54434831` | M2's matched charts |
| `RSNSHUF1` | `52534E5348554631` | M4a's shuffles |
| `RSNPLNT1` | `52534E504C4E5431` | the planted set's Gaussian stream |
| `RSNBYTP1` | `52534E4259545031` | the planted set's byte draws |
| `RSNNULL1` | `52534E4E554C4C31` | the first null set's Gaussian stream |
| `RSNBYTN1` | `52534E4259544E31` | the first null set's byte draws |
| `RSNNULL2` | `52534E4E554C4C32` | the second null set's Gaussian stream |
| `RSNBYTN2` | `52534E4259544E32` | the second null set's byte draws |

The alphabet `alpha` of the synthetic sets: the byte 32 and the bytes 97 to 127, 32 bytes, ascending. Constants:
`C_09` = `3feccccccccccccd` (0.9), `C_01` = `3fb999999999999a` (0.1), `C_H` = `3fe0000000000000` (0.5), `C_Q` =
`3fd0000000000000` (0.25). The sizes of T6 to T8: `N = 256` windows, `k = 12` (`g = 4`), `sigma = 2^-5`
(`3fa0000000000000`), `sigmaL = 2^-5`, `sigmap = 2^-4` (`3fb0000000000000`).

**DRAW(lg)** of a byte from logits over `alpha`, with a SplitMix64 byte stream: `mx` the largest `lg[v]` over `v` in
`alpha` ascending (a strictly larger value replaces); `ev = Math.exp(lg[v] - mx)` for `v` in `alpha` ascending;
`S = sum over alpha ascending of ev`; `u = U()` of the byte stream; `tg = u * S`; `acc = 0`; for `v` in `alpha`
ascending: `acc = acc + ev`; the first `v` with `tg < acc` is drawn; if none, the last byte of `alpha`.

### 8.2 The planted set

`synth --kind planted`: a Gaussian stream `gs` from `--seed` (`RSNPLNT1`) and a byte stream from `--useed`
(`RSNBYTP1`). In this order, every value the next of `gs`:

1. `Q0`, `k` rows of `D`, row-major; `Q = MGS(Q0)`.
2. `mu[a] = C_Q * gs`, `a = 0 .. 191`.
3. For `j = 0 .. 4`: `O`, `k x k` row-major, `O = MGS(O)`, `A_j[i][m] = C_09 * O[i][m]`; then `b_j[i] = C_01 * gs`.
4. For `v` in `alpha` ascending, `i` ascending: `E[v][i] = C_H * gs`. Then for each `i`:
   `me = (sum over v in alpha ascending of E[v][i]) / 32`, and `E[v][i] = E[v][i] - me` for `v` in `alpha`. Every other
   row `+0.0`.
5. For `v` in `alpha` ascending: `W[v][i] = C_H * gs` for `i` ascending, then `w0[v] = C_H * gs`. For `v` outside
   `alpha`: `W[v] = +0.0`, `w0[v] = C_M64`.
6. `c0[i] = C_H * gs`.

Then for each window `w = 0 .. N-1`: `q[i] = c0[i] + sigma * gs`; `byte(w, -1) = 32`; `byte(w, 0) = DRAW(w0)`. For
`t = 0 .. 255`:

- `f = floor((t mod 15) / 5)`; the chart `c = T^((3 - f) mod 3) q` (the fixed order).
- The state: `eta[a] = sigmap * gs` for `a` ascending; `pe = PV(Q, eta)`;
  `ep[a] = eta[a] - (sum over i ascending of Q[i][a] * pe[i])`;
  `x[a] = (mu[a] + (sum over i ascending of Q[i][a] * c[i])) + ep[a]`; written as `Math.fround(x[a])`.
- The logits, in the kernel's order: `lg[v] = w0[v]`, then for `m` ascending `lg[v] = lg[v] + W[v][m] * q[m]`. The
  log-probability file: `Math.fround(lg[v] + sigmaL * gs)` for `v = 0 .. 255`.
- If `t <= 254`: `byte(w, t + 1) = DRAW(lg)`; then the step, in the kernel's order with `j = t mod 5` and
  `v = byte(w, t + 1)`: `x2[i] = b_j[i]`, `x2[i] = x2[i] + E[v][i]`, then for `m` ascending
  `x2[i] = x2[i] + A_j[i][m] * q[m]`; then `x2[i] = x2[i] + sigma * gs` for `i` ascending; `q = T x2` when `j = 4`,
  else `q = x2`.
- If `t = 255`: `byte(w, 256) = DRAW(lg)`.

It writes `stage_00.f32`, `logp.f32`, `windows.win`, `windows.ctx` (`r[0] = 32`), `planted.chart` (`Q` and `mu`) and
`planted.tables` (mode 0, `k`, `P = 5`, `n = 1`, `g`, `nV = 32`, its `c0`, `b`, `E`, `A`, `W`, `w0` and `alpha`). This
is the beat's process run in the kernel's frame order at a byte a sub-step, with noise of size `sigma` on every step,
`sigmaL` on the log-probabilities, and states that hold the chart's numbers on `k` directions and noise of size
`sigmap` on the others.

### 8.3 The null sets

`synth --kind null`: Gaussian stream from `--seed`, byte stream from `--useed`. For each window: the 258 bytes of its
record, `r[0] = 32` and `r[1] .. r[257]` each `alpha[(u * 32) >> 64]` with `u` the byte stream's next output (exact,
`BigInt`); then for `t = 0 .. 255`: `x[a] = Math.fround(sd_a * gs)` with `sd_a = 1 / (1 + a / 16)`; then for
`v = 0 .. 255` one value `gl` of `gs` and the log-probability `Math.fround(sigmaL * gl)` for `v` in `alpha`, else
`C_M64`. No state depends on another, and no byte on any state: the stream has no closed chart. Null 1 is seeded
`RSNNULL1`, `RSNBYTN1`; null 2 `RSNNULL2`, `RSNBYTN2`.

### 8.4 The tests

**T6, the fit recovers a planted process.** On the planted set, with `planted.chart`:

1. `fit` at mode 0, `n = 1`. Every fitted entry, `E[v][i]` for `v` in `alpha`, `b_j[i]`, `A_j[i][m]`, `W[v][m]` and
   `w0[v]` for all 256 `v`, and `c0[i]`, is within its bound of appendix A of the planted entry.
2. M1 with null 1 in DS's place, `--ks 12`: `S12` is closed (the planted carrier found).
3. M6 framed at 1 on the read's half, run once on the fitted tables and once on `planted.tables`: the two `bp` differ by
   at most the bound of appendix A.4.

T6 is green when all three hold. The bounds are derived in appendix A from `sigma`, `sigmaL`, the count of pairs and
the run's own sums; none is tuned.

**T7, the two authors.** Each author runs every command of section 10 on the planted set and the two null sets (M4a
with `--nshuf 20`), and the key's commands of section E.13 on the synthetic state files the operator hands over (draft
5's G12 and G13 sets). Every output line but the summary's wall time is equal by bits. T7 is green when every line is.

**T8, the reader refuses.** M1 on null 1 with null 2 in DS's place, `--ks 12`: no chart is closed. The key's nulls
(draft 5's G13 null tables through `tab.mjs power`) read by the stake's own counts (section E.0).

## 9. Output

Every command writes `<out>.jsonl`, one JSON object a line, as E.12: a real is `{"d": <decimal>, "x": "<hex>"}`, a
list of reals `{"d": [...], "x": [...]}`, an integer a JSON integer, a word a JSON string, a null `null`. Every line
carries `cmd`, `label` (from `--label`) and `kind`, then the fields below in the order written. The last line of every
file is the `summary`: the command line as given, the sha256 of every input file read, the count of refusals by cause,
`madds` (section 11's formula for the part, evaluated at the command's own sizes, an integer), and the wall seconds
(informational, left out of T7).

| command | `kind` | fields, in order |
|---|---|---|
| `windows` | `windows` | `N`, `text_sha256`, `win_sha256`, `ctx_sha256` |
| `charts` | `stage` | `stage`, `set`, `trS`, `lam` (192, descending), `off`, `F0` |
| | `key` | `stage`, `set`, E.12's key-line fields, `angles` (32) |
| | `place` | `stage`, `set`, `nc` (4), `eig` (the first 8 of `B`, descending) |
| | `chart` | `stage`, `set`, `name`, `alias`, `k`, `share`, `sha256` of the chart file |
| `m1` | `route` | `stage`, `set`, `part`, `h`, `mb`, `refused` |
| | `random` | `stage`, `set`, `k`, `D` (200), `minR`, `nulls`, `dif` (200), `sdif`, `mdif` |
| | `m1` | `stage`, `name`, `k`, `D_V6D`, `D_DS`, `minR_V6D`, `minR_DS`, `word` (`CLOSED`, `OPEN`, `UNRESOLVED`) |
| | `m1a` | `stage`, `name`, `k`, `set`, `Drate`, `Dbytes` (5), `Dboth` (5), `dif16`, `sdif`, `word` (`CHART`, `READ`) |
| `match` | `match` | `stage`, `name`, `k`, `st`, then per chart `r`: `al`, `she`, `share` (lists of 200) |
| `m2` | `m2` | `stage`, `name`, `k`, `share`, `bits_base`, `bits_removed`, `rise`, `rises` (200), `shares` (200), `rmax`, `word` (`CARRIED`, `NOT-CARRIED`) |
| `m3` | `m3` | `Cstar` (names), `blo`, `bhi`, `ratio`, `empty`, `word` (`TIER`, `LEVEL-RELATIVE`, `NONE`) |
| `m4a` | `cut` | `set`, `cut`, `k`, `kp`, `axes` (the eigenvalues of `Sc`), `sha256` |
| | `law` | `set`, `cut`, `law`, `n`, `shuffle` (0 for the real order), `D`, `rs` (21 or absent), `sweep`, `skips`, `refused` |
| | `m4a` | `set`, `cut`, `n`, `D_beat`, `D_free1`, `D_free5`, `D_free15`, `D_onegroup`, `spread`, `mean`, `nok`, `under`, `level`, `law` |
| | `m4a-word` | `cut`, `word` (`BEAT-LAW`, `NOT-THE-LAW`), the `n` at which it holds |
| `fit` | `fit` | `law`, `mode`, `P`, `n`, `k`, `nV`, `refused`, `rs`, `sweep`, `skips`, `D`, `tables_sha256` |
| `m5` | `m5` | `stage`, `name`, `ov`, `word` (`RING`, `OTHER`) |
| `m6` | `m6` | `framing` (`alone`, 255, 15, 5, 1), `bp`, `bm`, `diff`, `refusals`; then one line `kind: "pair"` with `bt` and `word` (`UNDER-PAIR`, `OVER-PAIR`) |
| `synth` | `synth` | `kind`, `N`, `k`, the sha256 of every file written |
| `t6` | `t6` | per table (`E`, `b`, `A`, `W`, `w0`, `c0`): `maxratio` (largest error over bound), `over` (count above bound); then `S12`, `bits_diff`, `bits_bound`, `word` (`GREEN`, `RED`) |

## 10. Commands

Every real is 16 hexadecimal digits; every seed 16 hexadecimal digits; lists comma-separated. A set is a directory
(section 2).

```
node fit.mjs windows --text <file> --sha256 <hex> --start <int> --stride <int> --count <N> --label <s> --out <prefix>
node fit.mjs charts --set <dir> --setname <V6D|DS|name> --ctx <file> --stage <s> [--ks <k,k,..>] --label <s> --out <prefix>
node fit.mjs m1 --v6d <dir> --ds <dir> --ctx <file> --stage <s> --charts-v6d <prefix> --charts-ds <prefix>
    --seed <seed> [--ks <k,k,..>] --label <s> --out <prefix>
node fit.mjs match --set <dir> --stage <s> --chart <file> --seed <seed> --label <s> --out <prefix>
node fit.mjs m2 --ctx <file> --base <logp> --removed <logp> --randoms <logp,logp,..> --chart <file> --spread <file>
    --matched <prefix> --label <s> --out <prefix>
node fit.mjs m3 --m1 <jsonl,..> --m2 <jsonl,..> --label <s> --out <prefix>
node fit.mjs m4a --v6d <dir> --ds <dir> --ctx <file> --stage <s> --chart-v6d <file> --chart-ds <file>
    --spread-v6d <file> --spread-ds <file> --shuffle-seed <seed> [--nshuf <n>] --label <s> --out <prefix>
node fit.mjs fit --set <dir> --ctx <file> --stage <s> --chart <file> --law <free|beat|onegroup> --P <P> --n <n>
    --label <s> --out <prefix>
node fit.mjs m5 --chart <file> --name <s> --stage <s> --w1 <file> --label <s> --out <prefix>
node fit.mjs m6 --set <dir> --ctx <file> --stage <s> --chart <file> --tables <file> --label <s> --out <prefix>
node fit.mjs synth --kind <planted|null> --seed <seed> --useed <seed> --N <n> [--k <k> --sigma <real> --sigmaL <real>
    --sigmap <real>] --out <dir>
node fit.mjs t6 --planted <dir> --null <dir> --label <s> --out <prefix>
```

`charts` writes `<prefix>_<name>.chart` for each named chart, `<prefix>_posmean.f64` and `<prefix>_spread.f64`.
`m1` reads the chart files `<prefix>_<name>.chart` of each set and makes its random charts itself. `match` writes
`<prefix>_<r>.chart`, `r = 0 .. 199`. `m4a` writes `<prefix>_<set>_<cut>.chart`. `fit` writes `<prefix>.tables`. `t6`
runs `fit`, `m1` (`--ks 12`, `--seed RSNCHRT1`) and `m6` itself on the sets given. `--nshuf` defaults to 200. On the
model's states: `charts` at every stage of both sets; `m1` at every stage with `--seed RSNCHRT1`; `match` with
`--seed RSNMTCH1` on each chart `m1` reads closed; `m4a` with `--shuffle-seed RSNSHUF1`. `fit --law free` takes `--P`
1, 5 or 15 and `--n 1`; `--law beat` takes `--P 5` and `--n` 1, 5 or 15; `--law onegroup` takes `--P 5` and `--n` 5
or 15. Each command exits with an error on a file or parameter that does not fit (section 2).

## 11. The cost (part G)

**Counted** as draft 5 counts (section E.0): a multiply, a divide, a square root, an exponential or a logarithm, and an
addition that is not part of a multiply-add each count one; forward passes of the reference apart. `N = 4,096`,
`Nh = 2,048`, `D = 192`, `Ph = Nh * 255 = 522,240` pairs and `Xh = Nh * 256 = 524,288` positions a half, 13 stages,
two sets. `K_list` sums `sum k = 65`, `sum k^2 = 1,373`, `sum k^3 = 37,475`. A text of at most 128 byte values gives at
most 127 contrasts a place, so `mb(h) <= 127 h + 1`. One JACOBI of `D` is at most
`J = 20 (D (D - 1) / 2)(8 D + 16) + D^2 = 569,186,304`. One POLAR is at most `97,738,294` (draft 5's limit of ten
inversions).

| part | formula | multiply-adds |
|---|---|---|
| R1 the stage's mean, position means, spread | `2 x 13 x Xh (3 D + D (D + 1) / 2)` | 2.6042e11 |
| R2 the eigen-solves (13 spreads, 12 key turns, 3 place matrices a set) | `2 x 28 J` | 3.1874e10 |
| R3 the keys of the turn charts, stages 1 to 12 | `2 x 12 (Ph (4 D + D^2) + 255 D^2 + 97,738,294 + D^2)` | 4.7424e11 |
| R4 the place classes, stages 10 to 12 | `2 x 3 (Xh D + 4 D (D + 1))` | 6.0487e8 |
| R5 the state's pair moments, both halves, both parts | `2 x 13 x 2 (Xh D + Ph (73,920 + 2 D) + 2 Nh 241 x 32 D + 28 Nh D + 2 Nh (73,920 + 2 D))` | 2.3548e12 |
| R6 the byte block and the residual moments | `2 x 13 x sum over mb in (128, 128, 255, 509, 1017, 2033) of (mb^3 / 6 + 4 D mb^2 + 9 D^2 mb + 4 mb D)` | 1.8713e11 |
| R7 the projections of every chart (200 random of each `k`, named) | `2 (13 x 200 x sum over k of (12 (D^2 k + D k^2) + 5 (D^2 k + D k) + 6.5 k^3) + named)`, named `24 (D^2 k + D k^2) + 8 (D^2 k + D k) + 13 k^3` a chart | 2.3395e11 |
| R8 drawing the random charts | `13 x 200 x sum over k of (2 k^2 D + 4 k D)` | 1.5006e9 |
| R9 the matched charts, every named chart of V6D at most | `sum over charts of 200 (42 (2 k^2 D + 3 k D) + 2 k D^2 + k D)` | 1.4135e11 |
| R10 M4a, two sets, three cuts, `kp <= 30`, 200 shuffles | per set and cut: projections `N 256 D (1 + kp)`, window moments `N 255 (kp (kp + 1) / 2 + kp^2 + 4 kp + 2)`, class moments `201 x 2 (N 15 (kp (kp + 1) / 2 + kp^2 + 2 kp + 2) + 4 N 255 kp)`, 205 closed-form fits at `mt^3 / 6 + 5 mt^2 kp`, 202 alternating fits at `n = 5` and 8 at `n = 15`, each `20 (n / 5 x U(kp + 128) + 4 n / 5 x U(kp + 1) + 2 mt^2 kp + n kp^2 mt)`, `U(dm) = dm mt^2 + dm^2 mt + dm^3 / 6 + 3 kp^3`, `mt = kp + 128` | 9.7955e11 |
| R11 M6, two sets, `k <= 30`, `n <= 15`, five framings | `N 256 D (1 + k) + Xh (k + 1)(256 + (k + 2) / 2) + Ph 5 (15 k^2 + 256 k + 512 + k D)` and one fit, a set | 1.6638e11 |
| R12 T6 to T8 and T7's second runs on the three synthetic sets (`N = 256`, `k = 12`, 32 bytes, 20 shuffles) | the same formulas at those sizes, six runs | 9.2855e10 |
| **this sheet's parts** | | **4.9247e12** |
| the key's reads (M4), draft 5's program on V6D and DS | draft 5's cells: V6D 2.8817e13, DS 2.8817e13 | 5.7634e13 |
| the key's gates kept (T7 and T8's halves): G12, G13, G15, G17, run 0 with G8 to G10 | 1.0530e13 + 1.3150e13 + 5.1522e12 + 2.0498e12 + 1.0226e12 | 3.1905e13 |
| **the whole program** | | **9.4463e13** |

**The whole program's count is 9.4463e13, under the cap of 1.0e14 by 5.54 %.** Draft 5's lane-GW sets S32 and V6Q32Z
(4.0082e12) are not read here. The largest of this sheet's parts is R5, the state's pair moments, which every chart's
reads share. Forward passes, apart: the states of V6D and DS, `2 x 4,096 x 256 x 2,999,424 = 6.29e12`; each removal of M2 on the read's windows from stage `s`, at most
`Nh x 256 x 2,999,424 = 1.57e12`, 201 a closed chart.

Each command prints its own `madds` (section 9) from these formulas at its sizes, so the parts are counted by
themselves, and a count that differs from this table's at the model's sizes stops the run before its read.

## 12. Part E: the key's reads (M4)

**This part is the text of `conformance/omega/KEY_BEAT1_SHEET.md` (branch `forward/key-beat1`, draft 5's blind
author's sheet), sections 1 to 14, restated whole as sections E.1 to E.14, and the rules of the stake
`conformance/omega/KEY_BEAT1_STAKE.md`, section 6, with the paragraph of its gate G12 on the schedule carriers of
record, restated whole as sections E.15 and E.16.** Nothing in them is changed but the headings' numbers: the bars, the nulls and the
floors are the stake's, unchanged. Inside E.1 to E.14 "section n" means section E.n. Inside E.15 and E.16, which are
the stake's own words, "section n" means the stake's section n: its section 7 is the program of E.1 to E.13, "the
sheet, section n" is E.n, and its sections 10, 12 and 16 are the stake's run plan, its measured record and its limits,
which the reader does not need to compute anything. E.0 says how this sheet runs that program.

### E.0 How M4 runs here

**What it reads.** M4 is draft 5's program, whole, on V6D and on DS: the windows of section 2 (all 4,096, the
16 groups `floor(j / 256)` and the 4 quarters `floor(j / 1024)` of E.15's section 5), the writes 1 to 12 (stage files
`stage_01.f32` to `stage_12.f32`; write 0, stage file `stage_00.f32`, enters no key, E.15), and the window file
`<prefix>.win` of section 2. Its fits are E.4's: centred per position over the fit's windows, quarter, group and full
fits. M4 uses all 4,096 windows and its own quarters, not section 2's halves: its bars (E.15) are stated for 1,024
windows a quarter, and they stay. The lane-GW sets S32 and V6Q32Z are not read (section 11).

**Its lines.** The words read for M4 are SCHEDULE's, CHAIN's and JOINT's lines with POSITION and TEXT (run 0), each
exactly as E.15 states it, first match in the order written. RETURN, ORDER and DEPTH are computed and printed by the
same program and enter no line of this sheet. REASON.md's "the carried chart's rate along position" is M4a's
(section 7.6); M4's keys are read at the full width `D = 192`.

**The operator's numbers,** fixed by the stake and passed on the command lines of E.13:

| quantity | value |
|---|---|
| `tlo` | `t_0`, the least `t >= 1` with at least 193 distinct prefixes `b_0 .. b_t` among each quarter's 1,024 windows (E.15, "Positions"), counted by `tab.mjs` on the window file before any state is read |
| `Zu` (SCHEDULE's bar) | `z_S` of E.15 at that `t_0`; `5.3096` at `t_0 = 1` |
| `Zd` (the dip bar) | `2 z_S` |
| `vshifts` | 5, 10; comparator shift 15; `F = 2` |
| `gshift` | 5, 10; `Kg = 14` |
| `dwin` | 15 |
| carriers | BEAT, SYN-MOVED, SYN-13, SYN-TWIST, shaped (E.4.4), at `a` = 16, 1, 1/4, `v_0` seed `0x4B45594341525231`, schedule seed `0x4B45594245415431` |
| PERM | seed `0x4B45595045524D31` |
| twins | at `t = 1 + 8 i` with `t >= t_0` |
| compose | length 15, `t = t_0 .. 240`; on BEAT's carrier at a MIRROR-15 write, in order and reversed |
| lags | `tstep 8`, `tlo 1`, `tend 249`, `kmax 33` |
| POSITION | 3,100 surrogates, running median over 11 frequencies, `--taper`, `--scores`, seed `0x4B42504F53495431` |
| TEXT | `tab.mjs agree` on the window file, lags 1 to 33 |

**Its bars, unchanged:** SCHEDULE's `z_S` over 182,016 tests (12 writes, `U + Dp` tests a write at `t_0 = 1`), the
share 0.8, `V_w(5) = 0`, `V^g_w(5) = 0`, the level `L_w <= z_L Lse_w` with `z_L = 3.1440`; CHAIN's `z_C = 4.4954`,
`e_min = sin^2(0.1) = 0.009967`, `beta_t >= 10 f_w`, `tau_E <= e_min / 2`; TEXT's `t_T = 4.2896`; DEPTH's
`t_D = 6.1313`; the floors at `a` = 16, 1 and 1/4 (E.16); PERM and DS, each able to fail, as E.15 states them.

**The gates it stands on.** E.15 names the gates G0, G1, G2 and G13 in its first branches, and E.16 the floor of G12.
The synthetic state files of G12 and G13 are made by the operator's harness and handed to the authors; the authors run
E.13's commands on them as on V6D's states (T7). A red gate turns every line of M4 to GATE-RED.

**What M4 decides here.** The words of SCHEDULE, CHAIN and JOINT on V6D, with DS beside them through
ARCHITECTURE-15. M5 (section 7.7) reads the ring from the charts; M4 reads whether the keys of the whole state hold the
beat's schedule and composition.

### E.1 Arithmetic

Every real value is an IEEE 754 binary64 number (f64), JavaScript's `Number`. Every operation is one of: `+`, `-`, `*`,
`/`, `Math.sqrt`, `Math.abs`, negation, comparison, `Math.log`, `Math.cos`, `Math.sin`, `Math.acos`, and the integer and
bit operations named below. JavaScript rounds each `+ - * /` and `Math.sqrt` to f64 and never fuses a multiply and an
add; write each expression so that it is evaluated exactly as the sheet writes it, with the parentheses the sheet
writes. `Math.log`, `Math.cos`, `Math.sin` and `Math.acos` are taken as the `node` binary you run gives them; use no
other source of these functions. These rules hold throughout:

- **Sums.** Every sum runs in the order the sheet writes, one accumulator, starting from `+0.0`, left to right:
  `s = +0.0; s = s + term_0; s = s + term_1; ...`. Never reorder, regroup, split into partial sums, or use a compensated
  or pairwise sum, unless the sheet says so.
- **Constants** are given by their f64 bit patterns (16 hexadecimal digits, most significant first) and are built from
  those bits (for example with a `DataView`), never from a decimal literal. Small integers (such as `2`, `192`, `384`)
  and their exact f64 values are written as numbers. `2^k` for an integer `k` is the exact power of two.
- **Reading f32.** An f32 value read from a file becomes the f64 with the same value (exact).
- **Matrices** are `D x D` with `D = 192`, row-major `Float64Array`: entry `(i, j)` at `i*D + j`.
- **Products.** `MUL(A, B)[i][j] = sum over k = 0..D-1 of A[i][k] * B[k][j]`; `MULTN(A, B)[i][j] = sum over k of
  A[k][i] * B[k][j]` (that is `A^T B`); `MULNT(A, B)[i][j] = sum over k of A[i][k] * B[j][k]` (that is `A B^T`). Each
  entry is its own sum over `k` ascending. Every product of matrices in this sheet is one of these three, dense. A term
  of a product's sum whose factor is exactly zero is skipped or added, at the instrument's choice: the accumulator starts at `+0.0`, adding a zero
  product to it changes no bit, and it never holds `-0.0`, so the result is the same in every bit. Likewise an entry
  `(j, i)` of `MULTN(A, A)` is computed or copied from entry `(i, j)`: its terms are the same products in the same order.
- **Flat sums.** `<A, B> = sum over the flat index i = 0 .. D*D-1 of A[i] * B[i]`. `||A||_F = Math.sqrt(sum over the flat
  index of A[i] * A[i])`. `tr A = sum over i ascending of A[i][i]`.
- **Median** of `n` values: sort them ascending into `x[0 .. n-1]`; for odd `n` the median is `x[(n-1)/2]`; for even
  `n` it is `(x[n/2 - 1] + x[n/2]) / 2`.
- **Sample spread** of `n` values `x_i`: `m = (sum over i ascending of x_i) / n`; `sd = Math.sqrt((sum over i ascending
  of (x_i - m) * (x_i - m)) / (n - 1))`.
- **Correlation** of two series `x_t`, `y_t` over the same `t` ascending: `mx`, `my` their means as above;
  `sxy = sum of (x_t - mx) * (y_t - my)`, `sxx = sum of (x_t - mx) * (x_t - mx)`, `syy` likewise;
  `corr = sxy / Math.sqrt(sxx * syy)`.
- **HYP(a, b)**: `x = Math.abs(a)`, `y = Math.abs(b)`; if `x < y` swap them; if `x == 0` return `+0.0`; `r = y / x`;
  return `x * Math.sqrt(1 + r * r)`.
- **SIGNED(r, g)**: `Math.abs(r)` when `g >= 0`, else `-Math.abs(r)`.

Constants used below:

| name | bits | value |
|---|---|---|
| `C_UNSCALE` | `3f847ae147ae147b` | 0.01 |
| `C_EXIT` | `3eb0000000000000` | `2^-20` |
| `C_KAPPA` | `42b0000000000000` | `2^44` |
| `C_EPS` | `3cb0000000000000` | `2^-52` |
| `C_U` | `3ca0000000000000` | `2^-53` |
| `C_MAD` | `3ff7b8bac710cb29` | 1.4826 |
| `C_TWOPI` | `401921fb54442d18` | `2 pi` |
| `C_PI` | `400921fb54442d18` | `pi` |
| `C_LN2` | `3fe62e42fefa39ef` | `ln 2` |

### E.2 Generators (64-bit unsigned integers, wrapping)

Every `>>` below is a logical shift; every sum and product wraps modulo `2^64` (in JavaScript: `BigInt` with
`BigInt.asUintN(64, ...)` after each operation). A seed is given on the command line as 16 hexadecimal digits.

- **SplitMix64.** State `s`, set to the seed. `next()`: `s = s + 0x9E3779B97F4A7C15`; `z = s`;
  `z = (z XOR (z >> 30)) * 0xBF58476D1CE4E5B9`; `z = (z XOR (z >> 27)) * 0x94D049BB133111EB`; return `z XOR (z >> 31)`.
- **Uniform.** `U() = (Number(next() >> 12) + 0.5) * 2^-52`, a value in `(0, 1)` (every step exact).
- **Gaussian stream.** Values are produced in pairs: `u1 = U()`, then `u2 = U()`; `r = Math.sqrt(-2 * Math.log(u1))`
  (`Math.log(u1)`, then `-2 *` it, then the root); `a = C_TWOPI * u2`; the pair is `r * Math.cos(a)`, then
  `r * Math.sin(a)`. The stream is the values in that order, pair after pair. Every stream in this sheet is read for
  an even count of values.
- **Permutation** of a list `a[0 .. n-1]`: for `i = n-1` down to `1`: `u = next()`; `j = (u * (i + 1)) >> 64` computed
  exactly (128-bit product, `BigInt`); swap `a[i]` and `a[j]`.

### E.3 Inputs

**State file.** `N` windows of `256` positions of `D = 192` f32 values, little-endian, no header: value `i` of position
`t` of window `j` is at byte `((j * 256 + t) * 192 + i) * 4`. `N` is the file size over `196,608`; it is a multiple of 16.
One state file holds one layer of one set of states. Windows are numbered `j = 0 .. N-1`.

- **Quarters**: `q = floor(j / (N/4))`, `q = 0..3`; quarter `q` holds windows `q*N/4 .. (q+1)*N/4 - 1`. Quarter indices
  are read modulo 4: `q + 1` and `q + 2` mean `(q + 1) mod 4` and `(q + 2) mod 4`.
- **Groups**: `g = floor(j / (N/16))`, `g = 0..15`.
- A **fit** is a set of windows: one quarter, one group, or all `N` (the full fit).

**Schedule file** (named `A.sched` to `H.sched` by the operator). A sequence of steps `s = 0, 1, ...` to the end of the
file. Each step is 8 bytes: a u32 little-endian `kind` and a u32 that is 0; then, for `kind = 0`, 64 blocks of 9 f64
little-endian values, block `b`'s `3 x 3` matrix row-major; for `kind = 1`, `192 x 192` f64 little-endian, row-major.
The step's matrix `G_s` is, for `kind = 0`: `G_s[3b + r][3b + c] = block b's entry (r, c)` for `b = 0..63`,
`r, c = 0..2`, every other entry `+0.0`; for `kind = 1`: the matrix as stored. Any other `kind` is an error.

**Table file.** `R` rows of `C` f32 values, little-endian, row-major, no header; `R` and `C` given on the command line.

**Window file.** `N` windows of `256` bytes, window `j` at bytes `256 j .. 256 j + 255`; `N` is the file size over 256,
a multiple of 16.

**Parameters** are given by the operator on the command line (section 13): seeds, position ranges, lags, counts, and the
real numbers named `Zu`, `Zd`, `F`, `a` (amplitudes). A real parameter is given as 16 hexadecimal digits (its f64 bits).

### E.4 Fits

#### E.4.1 Pairs and centring

A **pair kind** names, for each position `t` of a set `T` of positions, an `x` state and a `y` state of the same window:

- **lag `k`** on one state file: `x = state(j, t)`, `y = state(j, t + k)`, for `t` with `t + k <= 255`;
- **between files** `F1 -> F2`: `x = F1's state(j, t)`, `y = F2's state(j, t)`.

**Means.** For a fit, a position `t` and the `x` side: `sx_t[c] = sum over the fit's windows j ascending of x_j[c]`, and
the mean `a_t[c] = sx_t[c] / n`, `n` the fit's window count. Likewise `sy_t`, `b_t` for `y`. For the full fit the sum is
`sx_t[c] = sum over g = 0..15 ascending of group g's sum`, then divided by `N`.

**Centred sums of one position over a fit** (direct): `xc_j = x_j - a_t` and `yc_j = y_j - b_t` entry by entry; then

- `P_t[r][c] = sum over the fit's windows j ascending of yc_j[r] * xc_j[c]` (the cross sum);
- `Q_t[r][c] = sum over j ascending of xc_j[r] * xc_j[c]` (the `x` sum);
- `V_t[r] = sum over j ascending of yc_j[r] * yc_j[r]` (the `y` diagonal).

#### E.4.2 Quarter, group and full fits

- **A quarter fit or a group fit** at a set of positions `T`: `P_t`, `Q_t`, `V_t` direct over its windows, for each
  `t` in `T`; then `M = sum over t in T ascending of P_t` (entry by entry), `Sigma = sum over t ascending of Q_t`,
  `Vb = sum over t ascending of V_t`.
- **The full fit** is made from the 16 group fits, never from a second pass over the windows: per position `t`,
  `F_t[r][c] = sum over g = 0..15 ascending of ( P_(g,t)[r][c] + n_g * ((b_(g,t)[r] - b_t[r]) * (a_(g,t)[c] - a_t[c])) )`,
  each term evaluated as: `d = b_(g,t)[r] - b_t[r]`; `e = a_(g,t)[c] - a_t[c]`; `p = d * e`; `p2 = n_g * p`;
  `term = P_(g,t)[r][c] + p2`. `n_g = N / 16`; `a_t`, `b_t` the full fit's means. The `x` sum and the `y` diagonal are
  made the same way (with `(a_g - a)(a_g - a)` and `(b_g - b)(b_g - b)`). Then `M`, `Sigma`, `Vb` are the sums over
  `t in T` ascending as above.

The **cross-covariance** of the fit is `M`; `Sigma` is its `x` scatter; `Vb` its `y` diagonal.

#### E.4.3 Twins

A twin pairs `x` from window `j` with `y` from window `j'` of the same fit; the means are the fit's own (section 4.1,
unchanged), and `P_t[r][c] = sum over the fit's windows j ascending of (y_(j')[r] - b_t[r]) * (x_j[c] - a_t[c])`. The
maps, with `Nq = N / 4` and `Ng = N / 16`:

- quarter `q`: `j' = q*Nq + ((j - q*Nq + Nq/2) mod Nq)`;
- group `g`: `j' = g*Ng + ((j - g*Ng + Ng/2) mod Ng)`;
- full: `j' = (j + N/2) mod N`, computed directly over all `N` windows `j` ascending with the full fit's means (the
  group decomposition of 4.2 is not used for a full twin).

A twin's `M` sums its `P_t` over `t` ascending; its `Sigma` is the fit's own (the `x` side is unchanged); its `Vb` sums
`(y_(j')[r] - b_t[r])^2` over `j` ascending, then over `t` ascending.

#### E.4.4 The additive carrier

A carrier adds to every state `x_(j,t)` of one state file the vector `a r v_(j,t)`:

- `r` is the file's **rms**: per position `t = 1..255`, `mu_t[c] = (sum over j = 0..N-1 ascending of x_(j,t)[c]) / N`;
  `SS = sum over t = 1..255 ascending, j ascending, c ascending (one accumulator) of (x_(j,t)[c] - mu_t[c])^2`, each
  square as `e * e`; `r = Math.sqrt(SS / (255 * N * 192))`, the denominator the exact product.
- `v_(j,0)`: the Gaussian stream of the carrier seed, window `j = 0..N-1` ascending, entry `c = 0..191` ascending.
- `B_0 = I` (ones on the diagonal, `+0.0` elsewhere); `B_(s+1) = MUL(G_s, B_s)` with `G_s` from the schedule file; so
  `v_(j,t) = B_t v_(j,0)`.
- `a` is the amplitude, a parameter.

**The shaped carrier** (when `--shape` is given) adds `a E v_(j,t)` in place of `a r v_(j,t)`. Per coordinate
`c = 0..191`: `SSc[c] = sum over t = 1..255 ascending, j ascending of (x_(j,t)[c] - mu_t[c])^2`, each square as
`e * e`; `sg[c] = Math.sqrt(SSc[c] / (255 * N))`. `ord` is the list `0..191` sorted by `sg` descending, the lower
index first on equal values. For `b = 0..63`, with `g_i = sg[ord[3b + i]]`: `sb = Math.sqrt(((g_0 * g_0 + g_1 * g_1) +
g_2 * g_2) / 3)`, each product formed first; `E[ord[3b + i]][3b + i] = sb` for `i = 0..2`, every other entry `+0.0`.
The shaped carrier reads `Bs_t = MUL(E, B_t)` wherever `B_t` is written below and `c1 = a` in place of `a * r`.

The carrier is never added to a state. Its quarter-fit cross-covariance at position `t` and lag `l` is defined by the
formula below, from the fit of 4.2 on the unchanged states and these sums over the quarter's windows `j` ascending:
`w_j = v_(j,0) - vbar` with `vbar[c] = (sum over the quarter's j ascending of v_(j,0)[c]) / Nq`;
`Y_s[i][c] = sum over j ascending of xc_(j,s)[i] * w_j[c]` (with `xc` centred by the quarter's mean at position `s`);
`S0[c][d] = sum over j ascending of w_j[c] * w_j[d]`. Then, with `c1 = a * r` and `c2 = c1 * c1`:

- `P1 = MULNT(Y_(t+l), B_t)`; `P2 = MULNT(B_(t+l), Y_t)`; `T3 = MUL(B_(t+l), S0)`; `P3 = MULNT(T3, B_t)`;
- `M'[i][k] = (M[i][k] + c1 * (P1[i][k] + P2[i][k])) + c2 * P3[i][k]`, evaluated as `s = P1 + P2`; `u = c1 * s`;
  `w = c2 * P3`; `M' = (M + u) + w`.

`M'` replaces `M` for that key. A carrier key has no `Sigma` and no scale.

### E.5 The polar route

`POLAR(M)` returns the rotation `R` read from a cross-covariance `M`, or a refusal, or throws. Throwing ends the
script with a non-zero exit status and a message naming the key; it is an error, never a result.

#### E.5.1 Inversion: `INV(X)`

In place, on a copy `A` of `X` (`D x D`), with a list `piv_row[0 .. D-1]`. For `c = 0..D-1`:

1. The pivot row `p`: start with `p = c`; for `r = c+1 .. D-1` ascending, set `p = r` when
   `Math.abs(A[r][c]) > Math.abs(A[p][c])` (strictly greater: the first largest wins). `piv_row[c] = p`.
2. If `p != c`, exchange rows `c` and `p` of `A` (all `D` columns) and count one exchange.
3. `piv = A[c][c]`. If `piv == 0`, the key is **refused**, cause `pivot`. Count `piv < 0`.
4. `pinv = 1 / piv`; `A[c][c] = 1`; for `j = 0 .. D-1` ascending: `A[c][j] = A[c][j] * pinv`.
5. For `r = 0 .. D-1` ascending, `r != c`: `f = A[r][c]`; `A[r][c] = +0.0`; for `j = 0 .. D-1` ascending:
   `A[r][j] = A[r][j] - f * A[c][j]`.

Then for `c = D-1` down to `0`: if `piv_row[c] != c`, exchange columns `c` and `piv_row[c]` of `A` (all `D` rows). The
inverse is `Xi = A`. Each inversion makes `D^3` multiply-adds and `D` divisions. **The sign of `det X`** is `+1` times
`-1` for each exchange and `-1` for each negative pivot.

#### E.5.2 Scaled Newton iteration

`X = M` (a copy). Steps `k = 1, 2, ...`; each step makes one inversion. At step `k`:

1. `Xi = INV(X)`.
2. At `k = 1` only:
   - `normM = ||X||_F`, `normMinv = ||Xi||_F`; `det = ` the sign of `det X` from this inversion (it is the sign of
     `det M`).
   - **Power estimates.** `v[i] = 1 / Math.sqrt(192)` for every `i`. Thirty times: `w[i] = sum over k' ascending of
     X[i][k'] * v[k']`; `z[k'] = sum over i ascending of X[i][k'] * w[i]`; `n = Math.sqrt(sum over k' ascending of
     z[k'] * z[k'])`; `al = Math.sqrt(n)`; `v[k'] = z[k'] / n`. `alpha` is `al` after the thirtieth. The same thirty
     steps on `Xi` from the same start give `be`; `beta = 1 / be`.
   - `kappa_est = alpha / beta`. If `kappa_est > C_KAPPA`, the key is **refused**, cause `kappa`.
3. The scale `mu`: at `k = 1`, `mu = 1 / Math.sqrt(alpha * beta)`; at `k = 2`,
   `mu = Math.sqrt((2 * Math.sqrt(alpha * beta)) / (alpha + beta))`; at `k >= 3`, with `m0` the value this rule gave at
   step `k - 1`: `mu = 1 / Math.sqrt((m0 + 1 / m0) / 2)`. When the flag `unscaled` is set, `mu = 1` instead (the rule's
   own value is kept as `m0` for the next step). The flag starts unset.
4. The update: `Y[i][j] = 0.5 * ((mu * X[i][j]) + (Xi[j][i] / mu))`.
5. `ch = sum over the flat index ascending of (Y[i] - X[i]) * (Y[i] - X[i])`, each difference formed once;
   `nn = sum over the flat index ascending of Y[i] * Y[i]`; then `X = Y`.
6. If `Math.sqrt(ch) <= C_UNSCALE * Math.sqrt(nn)`, set `unscaled`.
7. If `Math.sqrt(ch) <= C_EXIT * Math.sqrt(nn)`: the **final step**: one more inversion `Xi = INV(X)` and
   `R[i][j] = 0.5 * (X[i][j] + Xi[j][i])`. `R` is the polar factor. Stop.

`inversions` counts every inversion, the final one included. If step 9 ends without the exit of item 7, the key is
**refused**, cause `newton` (so a key takes at most 10 inversions). A refusal at any inversion, at item 2 or at step 9
ends the route for that key: it has no `R` and no quantity of section 6.

#### E.5.3 Checks, printed for every key that is not refused

On the polar factor `R` (before 5.4):

- `T1 = MULTN(R, R)` (its entries `(j, i)`, `j > i`, copied from `(i, j)`, section 1); `orth = Math.sqrt(sum over i, j (row-major order) of (T1[i][j] - I[i][j])^2)`, each square as
  `e * e` with `e = T1[i][j] - I[i][j]`.
- `T2 = MULTN(R, M)`; `sk = Math.sqrt(sum over i, j (row-major) of e * e)` with `e = 0.5 * (T2[i][j] - T2[j][i])`;
  `skew_ratio = sk / normM`.
- `H[i][j] = 0.5 * (T2[i][j] + T2[j][i])`. **Cholesky** of `H`, into its lower triangle in place: for `j = 0..D-1`:
  `s = H[j][j]`; for `k = 0 .. j-1`: `s = s - H[j][k] * H[j][k]`; if not `s > 0`, the Cholesky **fails** (stop); `s =
  Math.sqrt(s)`; `H[j][j] = s`; for `i = j+1 .. D-1`: `t = H[i][j]`; for `k = 0 .. j-1`: `t = t - H[i][k] * H[j][k]`;
  `H[i][j] = t / s`. `chol` is `true` when it does not fail. `L` is the lower triangle so made.
- `gD = (192 * C_U) / (1 - 192 * C_U)`; `e_R = orth + normMinv * (sk + (gD * Math.sqrt(192)) * normM)`, evaluated as
  `t1 = gD * Math.sqrt(192)`; `t2 = t1 * normM`; `t3 = sk + t2`; `t4 = normMinv * t3`; `e_R = orth + t4`.

#### E.5.4 The rotation in SO(D)

If `det = +1`, the key is `R`. If `det = -1`: if `chol` is `false`, the key is **refused**, cause `cholesky`. Otherwise
**inverse iteration** on `H = L L^T`: `v[i] = 1 / Math.sqrt(192)`; one hundred times: solve `L y = v` forward
(`y[i] = (v[i] - sum over k = 0..i-1 ascending of L[i][k] * y[k]) / L[i][i]`, `i` ascending), solve `L^T z = y` backward
(`z[i] = (y[i] - sum over k = i+1..D-1 ascending of L[k][i] * z[k]) / L[i][i]`, `i` descending),
`n = Math.sqrt(sum over i ascending of z[i] * z[i])`, `v[i] = z[i] / n`. `kabsch_lambda = 1 / n` after the hundredth.
Then `u[i] = sum over k ascending of R[i][k] * v[k]` and the key is `K[i][j] = R[i][j] - 2 * (u[i] * v[j])`.

**The gap certificate** (only when `det = -1`). `Hs` is the matrix `H` of 5.3 as formed, before its Cholesky (keep a
copy). `nv = sum over i ascending of v[i] * v[i]`; `w[i] = sum over k ascending of Hs[i][k] * v[k]`;
`lam = sum over i ascending of v[i] * w[i]`; `r[i] = w[i] - lam * v[i]`; `nr = Math.sqrt(sum over i ascending of
r[i] * r[i])`; `nw = Math.sqrt(sum over i ascending of w[i] * w[i])`; `nH = ||Hs||_F`. For the factors `cf = 2`,
`cf = 1.25` and `cf = 1 + 2^-5`, in that order: `sig = cf * lam`; `cv[i] = (lam + 2 * sig) * v[i]`;
`B[i][j] = ((Hs[i][j] - v[i] * w[j]) - w[i] * v[j]) + cv[i] * v[j]` for every `i, j`, then `B[i][i] = B[i][i] - sig`
for every `i`; the Cholesky of 5.3 on `B`, into `LB`. The first factor whose Cholesky does not fail is
`kabsch_factor`, and `nLB = sum over i ascending, then k = 0..i ascending (one accumulator) of LB[i][k] * LB[i][k]`.
If the Cholesky fails at all three factors, the key is **refused**, cause `kabsch`. Then, with `gD` of 5.3 and
`gD1 = (193 * C_U) / (1 - 193 * C_U)`, each evaluated in this order:

- `dc = (2 * gD1) * nLB`;
- `dB = ((2 * gD) * (((nH + 2 * nw) + lam) + 3 * sig)) + ((3 * Math.abs(nv - 1)) * ((nw + lam) + 2 * sig))`;
- `slo = (sig - dc) - dB`; `dH = (e_R + gD * (Math.sqrt(192) + e_R)) * normM`; `den = (slo - dH) - lam`;
- if `den > 0` is false, the key is **refused**, cause `kabsch`;
- `s_v = ((nr + (2 * gD) * nH) + dH) / den`;
- `e_K = ((e_R * (1 + 2 * Math.abs(nv - 1))) + (2 * Math.sqrt(2)) * s_v) + (3 * gD) * ((Math.sqrt(192) + e_R) + 2)`.

When `det = +1`, `e_K = e_R` and `kabsch_factor`, `kabsch_res` (`nr`) and `s_v` are `null`.

The **key** `K` is the result in SO(D). Every quantity of sections 6 to 9 reads `K`, never `R`. `det` is printed for
every key; each command prints the count of keys with `det = -1`.

### E.6 Quantities of one key

- **Digest.** `key_sha256`: sha256 of `K`'s `D*D` f64 values, little-endian, row-major.
- **Scale** (a key with `Sigma` and `Vb`): `ta = tr Sigma`; `tb = sum over i ascending of Vb[i]`;
  `scale = Math.sqrt(tb) / Math.sqrt(ta)`.
- **Powers.** `Pw_1 = K`; `Pw_(p+1) = MUL(Pw_p, K)`, for `p` up to 33. A lag key of section 9 with `k >= 2` takes
  `Pw_1` only: its lists below hold the one entry `p = 1`.
- **Traces.** `tr_p = tr Pw_p`, `p = 1..33`. Weighted: `ws_p = sum over i ascending, then k ascending (one
  accumulator) of Pw_p[i][k] * Sigma[k][i]`; `wt_p = ws_p / ta`.
- **Deficits.** `def_p = 192 - tr_p`; `defw_p = 192 * (1 - wt_p)`.
- **Reference.** `eta_p = 1` for even `p`, `0` for odd `p`; `z_p = (tr_p - eta_p) / Math.sqrt(p)`.
- **Eigenphases.** `S[i][j] = 0.5 * (K[i][j] + K[j][i])`; its eigenvalues by 6.1 and 6.2 into `d[0 .. D-1]`; each
  clipped (`d > 1` becomes `1`, `d < -1` becomes `-1`); `theta_i = Math.acos(d_i)`; `theta` sorted ascending.
- **Comb.** `sc_p = sum over i ascending (sorted order) of Math.cos(p * theta_i)`, `p = 1..33`.
- **Two keys `A`, `B`.** `m(A, B) = 1 - <A, B> / 192`. `d(A, B) = (sum over i ascending of e * e) / 192` with
  `e = thetaA_i - thetaB_i` over the sorted phases.

#### E.6.1 Householder reduction to tridiagonal form (values only), `n = D`

Work on a copy `a` of `S`, with arrays `d[0..n-1]`, `e[0..n-1]`. For `i = n-1` down to `1`: `l = i - 1`; `h = 0`;
`scale = 0`.

- If `l > 0`: `scale = sum over k = 0..l ascending of Math.abs(a[i][k])`.
  - If `scale == 0`: `e[i] = a[i][l]`.
  - Else: for `k = 0..l`: `a[i][k] = a[i][k] / scale`; `h = h + a[i][k] * a[i][k]`. Then `f = a[i][l]`;
    `g = -Math.sqrt(h)` when `f >= 0`, else `Math.sqrt(h)`; `e[i] = scale * g`; `h = h - f * g`;
    `a[i][l] = f - g`; `f = 0`. For `j = 0..l`: `g = 0`; for `k = 0..j`: `g = g + a[j][k] * a[i][k]`; for
    `k = j+1..l`: `g = g + a[k][j] * a[i][k]`; `e[j] = g / h`; `f = f + e[j] * a[i][j]`. Then `hh = f / (h + h)`. For
    `j = 0..l`: `f = a[i][j]`; `g = e[j] - hh * f`; `e[j] = g`; for `k = 0..j`:
    `a[j][k] = a[j][k] - ((f * e[k]) + (g * a[i][k]))`.
- Else: `e[i] = a[i][l]`.

Then `e[0] = 0` and `d[i] = a[i][i]` for every `i`.

#### E.6.2 Implicit QL (values only)

For `i = 1..n-1`: `e[i-1] = e[i]`; then `e[n-1] = 0`. For `l = 0..n-1`, with a pass count starting at 0:

1. `m = l`; while `m < n-1`: `dd = Math.abs(d[m]) + Math.abs(d[m+1])`; if `Math.abs(e[m]) <= C_EPS * dd`, stop the
   search; else `m = m + 1`.
2. If `m == l`, go to the next `l`.
3. If the pass count for this `l` is 60, throw. Add one to it.
4. `g = (d[l+1] - d[l]) / (2 * e[l])`; `r = HYP(g, 1)`; `g = (d[m] - d[l]) + (e[l] / (g + SIGNED(r, g)))`; `s = 1`;
   `c = 1`; `p = 0`.
5. For `i = m-1` down to `l`: `f = s * e[i]`; `b = c * e[i]`; `r = HYP(f, g)`; `e[i+1] = r`. If `r == 0`:
   `d[i+1] = d[i+1] - p`; `e[m] = 0`; go to item 1 (same `l`). Else `s = f / r`; `c = g / r`; `g = d[i+1] - p`;
   `r = ((d[i] - g) * s) + ((2 * c) * b)`; `p = s * r`; `d[i+1] = g + p`; `g = (c * r) - b`.
6. `d[l] = d[l] - p`; `e[l] = g`; `e[m] = 0`; go to item 1 (same `l`).

The eigenvalues are `d[0 .. n-1]`.

### E.7 Position keys and their statistics

**Position keys.** On one state file, for each quarter `q = 0..3` and each position `t` in `tlo .. 254`: the quarter
fit of the lag-1 pairs at the single position `t` (`T = {t}`), and its key `K_t^q = POLAR(M)` through 5.4. When a
carrier is given, `M` is replaced by `M'` of 4.4 at lag `l = 1`, one key per amplitude.

**Cross-quarter differences.** Every key is read at positions `t = tlo..254`. For `p = 0..33` and `t` with
`t + p <= 254`: for each `q = 0..3` ascending,
`term_q = m(K_t^q, K_(t+p)^(q+2)) - (m(K_t^q, K_t^(q+1)) + m(K_(t+p)^q, K_(t+p)^(q+1))) / 2`;
`delta_t(p) = (((term_0 + term_1) + term_2) + term_3) / 4`. `eps_t(p)` is the same with `d` in place of `m`.
`nu_t = delta_t(0)`, `nue_t = eps_t(0)`.

**Units.** `s_m = (C_MAD * median over t of Math.abs(nu_t)) / Math.sqrt(2)`; `s_d` the same from `nue_t`.

**Shares**, with the parameters `Zu` and `Zd`. For `p = 1..32` and `t` in `tlo .. 254 - p`:
`unequal(t, p)` is `delta_t(p) > Zu * s_m`; for `t <= 253 - p`, `dip(t, p)` is
`(delta_t(p - 1) - delta_t(p)) > Zd * s_m` and `(delta_t(p + 1) - delta_t(p)) > Zd * s_m`; for `t = 254 - p`,
`dip(t, p)` is false. `repeat(t, p)` is `not unequal(t, p)` or `dip(t, p)`. Per `p`: `n_p = 255 - p - tlo` positions,
the counts `n_unequal(p)`, `n_dip(p)`, `n_repeat(p)` and the share `S(p) = n_repeat(p) / n_p`.

**Running median.** With an odd window `Wd` (the parameter `--dwin`), a series `y_0 .. y_(n-1)` with `n >= Wd` gives
`DT(y)`: for each `i`, `s0 = Math.min(Math.max(i - (Wd - 1) / 2, 0), n - Wd)`, `mi` the median (section 1) of
`y_(s0) .. y_(s0 + Wd - 1)`, and `DT(y)_i = y_i - mi`. Without `--dwin`, `DT(y) = y`.

**Spectral counts**, with a list of shifts `s`, one comparator shift `c` with `2c <= 33`, and the parameter `F`:
`b_t = eps_t(2c) - eps_t(c)` for `t` in `tlo .. 254 - 2c` ascending, `bb = DT(b)`, `E = max of Math.abs(bb)`; for each
`s` in the list, `a_t = eps_t(s) - eps_t(c)` for `t` in `tlo .. 254 - c` ascending, `aa = DT(a)`,
`V(s) = the count of entries of aa above F * E`, and `vmax(s) = max of aa`. Printed with them, from the **undetrended**
series: `Er = max of Math.abs(b)`, `L(s) = the median of a` (the median of an even-length list is the mean of its two
middle entries, the list sorted ascending), the median of the per-position medians `DT` subtracted from `a`, and the
same from `b`. **The median's spread**, from the undetrended `b`: `mb` the median of `b`; `sb = C_MAD * (the median of
Math.abs(b_t - mb))`; `bm = (sum over t ascending of b_t) / nb` with `nb` the length of `b`; `vb = sum over t ascending
of (b_t - bm) * (b_t - bm)`; for `l = 1..30`: `rb(l) = (sum over t = tlo .. 254 - 2c - l ascending of (b_t - bm) *
(b_(t+l) - bm)) / vb`; `cb = 1 + 2 * (sum over l ascending of Math.max(rb(l), 0))`; for each `s`, with `na` the length
of `a`: `Lse(s) = (Math.sqrt(C_PI / 2) * sb) * Math.sqrt(cb / na)`. **The comparator's tails**, from `bb`: `m1` its
mean, `m2 = (sum of (bb_t - m1)^2) / nb` and `m4 = (sum of (bb_t - m1)^4) / nb` (each power as repeated products from
the left), `kurt = m4 / (m2 * m2) - 3`.

**Shape distances**, with a list of shifts `s`, the comparator `c` and `Kg`, for each `s` in the list: for `k = 1..Kg` and `t` with `t + k <= 254`,
`Gd_t(k) = (sum over q = 0..3 ascending, q' = 0..3 ascending, q' != q of m(K_t^q, K_(t+k)^(q'))) / 12`. For `k = 1..Kg`
and `t` in `tlo .. 254 - c - k` ascending: `om_t(k) = Gd_(t+s)(k) - Gd_t(k)`, `omc_t(k) = Gd_(t+c)(k) - Gd_t(k)`;
per `k`, the series `om(k)` and `omc(k)` over `t` are replaced by `DT(om(k))` and `DT(omc(k))`.
`H = max over all those (t, k) of Math.abs(omc_t(k))`; `Vg(s) = the count of (t, k) with Math.abs(om_t(k)) > F * H`;
`gmax(s) = max of Math.abs(om_t(k))`; the count of pairs `(t, k)`.

**Twin print**, at a list of positions `t`: the quarter twins of 4.3 at those positions, keys by section 5;
`mt` = the median, over the listed positions and the six quarter pairs `q < q'`, of `m(twin K_t^q, twin K_t^(q'))`;
`mr` the same on the real keys; `ratio = mt / mr`.

**Permuted read.** With a permutation seed: `a` = the list of positions `tlo .. 254` ascending, permuted by section 2.
The key read at position `tlo + i` in every quarter is the key of position `a[i]` (the same permutation in every
quarter; phases go with their keys). Every statistic of this section above the twin print is computed again on the
permuted keys and written beside the first, marked `"perm": true`.

A statistic that reads a refused key is written `null`, and the count of refused keys is printed.

### E.8 The composition statistic

On one state file, with a length `L` and positions `t = tlo .. 255 - L`, per quarter `q`:

- **Composition.** In order: `C = K_t^q`; for `s = 1 .. L-1` ascending: `C = MUL(K_(t+s)^q, C)`. Reversed (when asked):
  `C = K_(t+L-1)^q`; for `s = L-2` down to `0`: `C = MUL(K_(t+s)^q, C)`.
- **Direct sums.** `M_t^q`: the quarter fit of the lag-`L` pairs at the single position `t` (4.2), or `M'` of 4.4 at
  lag `l = L` when a carrier is given (the position keys then come from the same carrier and amplitude).
- `X(qa, qb) = MULTN(C_t^(qa), M_t^(qb))`. `asym(Z)[i][j] = (Z[i][j] - Z[j][i]) * 0.5`.
- **Matchings**, in this order: `m = 0`: pairs `(0, 1)` and `(2, 3)`; `m = 1`: `(0, 2)` and `(1, 3)`; `m = 2`:
  `(0, 3)` and `(1, 2)`. For a matching with pairs `(a, b)` and `(c, e)`, its four orientations in this order:
  `(X(a, b), X(c, e))`, `(X(a, b), X(e, c))`, `(X(b, a), X(c, e))`, `(X(b, a), X(e, c))`.
  `alpha_m = (((A_0 + A_1) + A_2) + A_3) / 4` with `A_o = <asym(first), asym(second)>` of orientation `o`;
  `beta_m` the same with `<first, second>`. `e_t^m = alpha_m / beta_m`.
- `e_t = ((e_t^0 + e_t^1) + e_t^2) / 3`; `beta_t = ((beta_0 + beta_1) + beta_2) / 3`.
- **Unit.** The values `e_t^m - e_t^(m')` for every `t` and the pairs `(m, m') = (0, 1), (0, 2), (1, 2)`:
  `dE = (C_MAD * median of their absolute values) / Math.sqrt(6)`. `rho = ((corr(e^0, e^1) + corr(e^0, e^2)) +
  corr(e^1, e^2)) / 3` (correlations over `t`); set `rho = 0` when it is below 0 and `rho = 0.5` when it is above 0.5.
  `uE = dE * Math.sqrt((1 + 2 * rho) / (1 - rho))`, evaluated as `n1 = 2 * rho`; `n2 = 1 + n1`; `n3 = 1 - rho`;
  `uE = dE * Math.sqrt(n2 / n3)`. `dB`, `rhoB`, `uB` the same from `beta^m`.
- **The composition's tolerance**, per `t`, with the per-key bounds `e_K` of 5.4 (equal to `e_R` of 5.3 when
  `det = +1`) and `gD` of 5.3. Per quarter, over the keys in the order they are composed (in order: `K_t^q` first,
  then `K_(t+1)^q`, ...; reversed: `K_(t+L-1)^q` first, then `K_(t+L-2)^q`, ...): `ep = e_K` of the first; for each
  next key, with `ek` its `e_K`: `ep = (((1 + ek) * ep) + ek) + ((gD * (Math.sqrt(192) + ek)) * (Math.sqrt(192) +
  ep))`. `epsC_t = max over q of ep`. `nM2_t = max over q of the squared Frobenius norm of M_t^q` (the sum over `i`
  ascending of the sum over `j` ascending of `M[i][j] * M[i][j]`). Then, in this order:
  `eta = epsC_t + gD * (Math.sqrt(192) + epsC_t)`; `gS = (36872 * C_U) / (1 - 36872 * C_U)`;
  `dl_t = ((((1 + eta) * (1 + eta)) * (1 + gS)) - 1) * nM2_t`; `bmin_t = min over m of beta_m`;
  `emax_t = max over m of Math.abs(e_t^m)`; when `bmin_t > dl_t`,
  `tauE_t = ((dl_t * (1 + emax_t)) / (bmin_t - dl_t)) + ((4 * C_U) * emax_t)`, else `tauE_t = Infinity`. All five
  printed per `t`.
- **Printed beside it**, per `t` and `q`: `1 - tr(C_t^q) / 192` and `m(C_t^q, POLAR(M_t^q))` (the second through 5.4).

The unit reads `3 x (256 - L - tlo)` differences.

### E.9 Pooled keys

**Position sets.** `tlo`, `tstep`, `tend`: `T = {tlo + i * tstep : i = 0, 1, ...}` with every member at most `tend` and,
for lag pairs, at most `255 - k`.

**Lag keys.** On one state file, for each lag `k = 1 .. kmax`: the 16 group fits and the full fit (4.2) of the lag-`k`
pairs at `T`; seventeen keys by section 5 with every quantity of section 6. Per fit `f` (the full fit and each group):
`r_f(k) = tr_1 / 192` of its lag-`k` key, with `def_1` and `defw_1` of that key (its own `Sigma`), and for `k = 2 .. kmax - 1`:
`h_f(k) = r_f(k) - Math.max(r_f(k - 1), r_f(k + 1))`.

**Keys between files.** Files `F_1 .. F_W`, in the operator's order; key `w = 1 .. W-1` is `F_w -> F_(w+1)` at `T`,
with the 16 group fits and the full fit, keys by section 5 and every quantity of section 6. For two such keys `A`,
`B` and the eight group pairs `(g, g + 8)`, `g = 0..7`, with `A^g` the key of group `g`:

- `aAB_g = (<A^g, B^(g+8)> + <A^(g+8), B^g>) / 384`; `aAA_g = <A^g, A^(g+8)> / 192`; `aBB_g` likewise;
- `l_g(A, B) = 1 - aAB_g / Math.sqrt(aAA_g * aBB_g)` (`aAA_g * aBB_g`, then the root, then the division, then
  `1 -`); a negative product gives `NaN`, written as such;
- `Tst(A, B) = mean / (sd / Math.sqrt(8))` over the eight `l_g` (mean and sample spread of section 1).

For each `w` and `p = 1 .. pmax + 1` with `w + p <= W - 1`: the eight `l_g(D_w, D_(w+p))` and `Tst`. For each `w` and
`p = 1 .. pmax`, and each `p''` in `{p - 1, p + 1}` with `p'' >= 1` and `w + p'' <= W - 1`: `Tdip(w, p, p'')`, the
`Tst` form of the eight values `l_g(D_w, D_(w+p'')) - l_g(D_w, D_(w+p))`. Per key: the eight `aAA_g`, their mean and
sample spread.

**Twins of pooled keys** (when asked): the group and full twins of 4.3 at the same `T`, keys and every quantity of
section 6, with the fit's own `Sigma`.

### E.10 Tables

#### E.10.1 The power of a table at whole periods

A table of `R` rows `t` and `C` columns `c`. Centring: `mean_c = (sum over t ascending of tab[t][c]) / R`;
`w[t][c] = tab[t][c] - mean_c`. `En = sum over t ascending, then c ascending (one accumulator) of w[t][c] * w[t][c]`.
For `p = 2..33` and each `c`: with `ang_t = (C_TWOPI * t) / p`, `re = sum over t ascending of w[t][c] * Math.cos(ang_t)`,
`im = sum over t ascending of w[t][c] * Math.sin(ang_t)`; `pw_c = re * re + im * im`. `Tp(p) = (sum over c ascending of
pw_c) / (R * En)`, the denominator `R * En` formed first.

**The taper.** `h_t = Math.sin((C_PI * (t + 0.5)) / R)`, squared as `h_t * h_t`. With the flag `--taper`, `Tp` is
formed on `wh[t][c] = w[t][c] * (h_t * h_t)` in place of `w` (`En` stays the untapered sum above).

**Smoothed-spectrum surrogates.** With a seed, a count `nsurr` and an odd window `Ws` (`R` even): per column `c`, for
`k = 1 .. R/2 - 1`: `ak = sum over t ascending of w[t][c] * Math.cos((C_TWOPI * (k * t)) / R)`, `bk` the same with
`Math.sin`, `Pk[k] = ak * ak + bk * bk` (the product `k * t` an exact integer); `aN = sum over t ascending of w[t][c] *
cs_t` with `cs_t = 1` for even `t` and `-1` for odd `t`. `Sm[k]`: the median (section 1) of `Pk[k0 .. k0 + Ws - 1]` with
`k0 = Math.min(Math.max(k - (Ws - 1) / 2, 1), R/2 - Ws)`, divided by `C_LN2`. One Gaussian stream (section 2). For
`r = 1 .. nsurr` in turn: for `k = 1 .. R/2 - 1` ascending, then `c` ascending, two values `g1`, `g2` of the stream;
`sd = Math.sqrt(Sm[k] / 2)` (of column `c`); `A1 = 2 * (sd * g1)`, `A2 = 2 * (sd * g2)`; the surrogate column
`ws[t][c] = ((sum over k ascending of (A1 * Math.cos((C_TWOPI * (k * t)) / R) - A2 * Math.sin((C_TWOPI * (k * t)) / R)))
+ aN * cs_t) / R`. Each surrogate table gives `Tp_r(p)` by the rule above (with the same `--taper`, `En` of the real
table). Per `p`: `Tp(p)`, `maxs(p) = max over r of Tp_r(p)`, and `nge(p) = the count of r with Tp_r(p) >= Tp(p)`.

**Score series** (with `--scores`). The centred table `w` is reduced by one-sided Jacobi, in this order: `A = w`
(a copy); for sweep `r = 1 .. 30`: for `i = 0 .. C-2` ascending and, inside it, `j = i+1 .. C-1` ascending:
`aa = sum over t ascending of A[t][i] * A[t][i]`, `bb` the same on column `j`,
`ab = sum over t ascending of A[t][i] * A[t][j]`; when `aa` and `bb` are above 0 and
`Math.abs(ab) > Math.pow(2, -40) * Math.sqrt(aa * bb)`, with `ze = (bb - aa) / (2 * ab)`,
`tn = (ze >= 0 ? 1 : -1) / (Math.abs(ze) + Math.sqrt(1 + ze * ze))`, `cs = 1 / Math.sqrt(1 + tn * tn)`, `sn = tn * cs`,
every row `t` ascending takes `x = A[t][i]`, `y = A[t][j]`, `A[t][i] = cs * x - sn * y`, `A[t][j] = sn * x + cs * y`;
otherwise the pair is left. A sweep in which no pair is rotated ends the reduction; the printed count of sweeps
includes that last sweep. If sweep 30 rotates a pair, the table is **refused**, cause `jacobi`: its `table` line
carries `"refused": "jacobi"` and the sweep count 30, and no statistic is formed on it.
`A` then holds the table's score series, one a column, each with mean 0 to rounding. With `--scores` every
statistic of this section is formed on `A` in place of `w`: `En` is unchanged (`A` has the same Frobenius norm as `w`
to rounding, and the printed difference `Math.abs(sum of A*A - En)` is written beside it), `Tp(p)` is formed on `A`
(tapered when asked), and each surrogate is drawn with the smoothed spectrum of each **score series** and read the
same way.

**Row permutations** (with `--nperm` in place of `--nsurr`): one SplitMix64 state; for `r = 1 .. nperm` in turn, the
row list `0 .. R-1` is permuted by section 2 (each permutation starts from the identity list, the state carries on),
and the table `w` with its rows in that order (`w_r[t] = w[a[t]]`, not centred again; `En` not formed again) gives
`Tp_r(p)`; per `p` the same three values.

#### E.10.2 Byte agreement at lags

For a window file and `k = 1..33`: `A_j(k) = (the count of t = 0 .. 255 - k with byte(j, t) == byte(j, t + k)) /
(256 - k)`. `Ab(k) = (sum over j ascending of A_j(k)) / N`; per group `g`, `Ab_g(k) = (sum over the group's j ascending
of A_j(k)) / (N / 16)`. For `k = 2..32`: `k' = k - 1` when `Ab(k - 1) >= Ab(k + 1)`, else `k + 1`;
`Lk = Ab(k) - Ab(k')`; `Lk_g = Ab_g(k) - Ab_g(k')` (the same `k'`); `SE = sd / Math.sqrt(16)` with `sd` the sample spread
of the sixteen `Lk_g`; `zt = Lk / SE`.

### E.11 Haar draws and moments

With a seed, a count `ndraw` and `pmax`: one Gaussian stream (section 2). Draw `n = 0 .. ndraw-1`: `G[i][j]` is the next
value of the stream, `i` ascending, then `j` ascending within a row.

**Householder QR.** `A = G`; `Qm = I`. For `k = 0 .. D-2`: `nrm = Math.sqrt(sum over i = k..D-1 ascending of
A[i][k] * A[i][k])`; `al = -nrm` when `A[k][k] >= 0`, else `nrm`; `v[i] = A[i][k]` for `i = k..D-1`, then
`v[k] = A[k][k] - al`; `vn = sum over i = k..D-1 ascending of v[i] * v[i]`. If `vn == 0`, record `Rd[k] = A[k][k]` and
go to the next `k`. Else for each column `c = k..D-1` ascending: `s = sum over i = k..D-1 ascending of v[i] * A[i][c]`;
`f = (2 * s) / vn`; for `i = k..D-1`: `A[i][c] = A[i][c] - f * v[i]`. Record `Rd[k] = A[k][k]` and the reflector
`(v, vn)`. After the loop `Rd[D-1] = A[D-1][D-1]`. Then for `k = D-2` down to `0`, for each reflector recorded with
`vn != 0`, for each column `c = 0..D-1` ascending: `s = sum over i = k..D-1 ascending of v[i] * Qm[i][c]`;
`f = (2 * s) / vn`; for `i = k..D-1`: `Qm[i][c] = Qm[i][c] - f * v[i]`. The draw is `Hm[i][c] = Qm[i][c] * sg_c` with
`sg_c = -1` when `Rd[c] < 0`, else `+1`.

**Moments.** For `p = 1 .. pmax`: `x_n = tr(Hm^p)` by the powers of section 6 (`Pw_1 = Hm`, `Pw_(p+1) = MUL(Pw_p, Hm)`).
`mean = (sum over n ascending of x_n) / ndraw`; `var = (sum over n ascending of (x_n - mean) * (x_n - mean)) /
(ndraw - 1)`; `zm = (mean - eta_p) / Math.sqrt(p / ndraw)`; `zv = (var - p) / (p * Math.sqrt(2 / (ndraw - 1)))`.
Also `negdiag`, the count over all draws of `c` with `Rd[c] < 0`.

### E.12 Output

Every command writes one file `<out>.jsonl`: one JSON object per line, UTF-8, a line feed after each line. The fields of
each line are those the sections name, in the order the section names them, plus the identifying fields: `cmd`, the
`label` given on the command line, `kind` (`position`, `twin`, `lag`, `between`, `pooled-twin`, `compose`, `stats`,
`table`, `agree`, `haar`, `summary`), and as they apply `t`, `q`, `fit` (`"full"` or the group number), `k`, `w`, `p`,
`carrier` (the schedule file's name), `amp`, `perm`.

- **A real number** `v` is written as an object `{"d": <decimal>, "x": "<hex>"}`: `<decimal>` is JavaScript's
  `String(v)` as a JSON number, or the strings `"NaN"`, `"Infinity"`, `"-Infinity"`; `<hex>` is the 16 lowercase
  hexadecimal digits of `v`'s f64 bits, most significant first (so `1.0` is `3ff0000000000000` and `-0.0` is
  `8000000000000000`).
- **A list of reals** (phases, traces over `p`) is `{"d": [...], "x": [...]}`, element by element as above.
- **Integers** (positions, counts, `det`, `inversions`) are plain JSON integers; booleans are `true` or `false`.
- **A key line** carries: `refused` (`null` or the cause `pivot`, `kappa`, `newton`, `cholesky`, `kabsch`), and when not refused `det`,
  `kabsch_lambda`, `kabsch_factor`, `kabsch_res` and `s_v` (each `null` when `det = +1`), `kappa_est`, `normM`, `normMinv`,
  `inversions`, `orth`, `skew_ratio`, `chol`, `e_R`, `e_K`, `key_sha256`, `theta`, and for keys of section 9 also `scale`, `ta`, `tr`, `wt`, `def`, `defw`, `z`,
  `sc` (each a list over `p = 1..33`, or the one entry `p = 1` for a lag key with `k >= 2`).
- **A stats line** carries the statistics of its section: per `t` the lists `delta_t(0..)` and `eps_t(0..)` as far as
  defined; `s_m`, `s_d`; per `p` the counts and `S(p)`; `E`, `V(s)`, `vmax(s)`, `Er`, `L(s)`, the two removed-median medians;
  `sb`, `cb`, `Lse(s)`, `kurt`; `H`, `Vg(s)`, `gmax(s)`, the pair count; the twin print; for
  section 8 per `t` the lists `e_t^m`, `beta_m`, `e_t`, `beta_t`, `epsC_t`, `nM2_t`, `dl_t`, `bmin_t`, `tauE_t` and the printed pair, then `dE`, `rho`, `uE`, `dB`,
  `rhoB`, `uB`; for section 9 the `h_f(k)`, `l_g`, `Tst`, `Tdip`, `aAA_g`.
- **The last line** of every file is the `summary`: the command line as given, the sha256 of every input file, the count
  of keys, of refused keys by cause, of keys with `det = -1`, the count of keys at each value of `inversions`, and the seconds from start to end
  (wall time, a JSON number; informational).

With `--keys <dir>`, every key `K` is also written to `<dir>/<label>_<kind>_<t or k or w>_<q or fit>[_<carrier>_<amp
hex>].f64`, `D*D` f64 little-endian row-major.

### E.13 Commands

Every real parameter is 16 hexadecimal digits (f64 bits); every seed 16 hexadecimal digits; lists are comma-separated.

```
node fit.mjs position --x <state> --label <s> --tlo <t> --out <prefix>
    [--carrier <X.sched> --vseed <seed> --amps <a,a,...> [--shape]]
    [--Zu <real> --Zd <real>] [--vshifts <s,s,...> --cmp <c> --F <real>] [--gshift <s,s,...> --Kg <n>] [--dwin <n>]
    [--twins <t,t,...>] [--perm-seed <seed> [--nperm <n>]] [--keys <dir>]
node fit.mjs compose --x <state> --label <s> --tlo <t> --len <L> [--reverse]
    [--carrier <X.sched> --vseed <seed> --amps <a> [--shape]] --out <prefix>
node fit.mjs lags --x <state> --label <s> --tlo <t> --tstep <n> --tend <t> --kmax <k> [--twins] [--keys <dir>]
    --out <prefix>
node fit.mjs between --files <f1,f2,...,fW> --label <s> --tlo <t> --tstep <n> --tend <t> --pmax <n> [--twins]
    [--keys <dir>] --out <prefix>
node fit.mjs rms --x <state> --out <prefix>
node tab.mjs power --table <file> --rows <R> --cols <C> (--nsurr <n> --swin <n> | --nperm <n>) --seed <seed>
    [--taper] [--scores] --out <prefix>
node tab.mjs agree --windows <file> --out <prefix>
node haar.mjs --seed <seed> --ndraw <n> --pmax <p> --out <prefix>
```

`position` writes a key line for every position key (every carrier amplitude, every twin) and one stats line per
amplitude (and one more per amplitude with `"perm": true` when a permutation seed is given; with `--nperm n`, `n`
permutations drawn in turn from one SplitMix64 state seeded once, each starting from the identity list, and one stats
line for each, with `"perm"` its number `1 .. n`); without `--Zu`, `--vshifts`
or `--gshift` it writes the statistics those parameters feed as absent. `compose` writes one stats line per `t` and one
for the units. `rms` writes `r` and the 192 values `sg[c]` of 4.4. `power` with `--scores` writes, on its `table` line, the sweep count
of the reduction, the printed Frobenius difference, and the squared column norms of `A` in descending order. Each command exits with an error (non-zero status, message on standard error)
when an input file's size does not fit its layout, when a schedule file has fewer steps than the read needs, or when a
parameter is missing or out of its range.

Use up to four `worker_threads` if you wish, one fit or one quarter to a thread; the order of every sum stays the
sheet's whatever the threads.

### E.14 What you send back

`fit.mjs`, `tab.mjs`, `haar.mjs`, `SCRIPTS.sha256`, `LOG.md`. Say in `LOG.md` where the sheet was not enough to decide
something and what you chose. If the operator later tells you that your output differs, you will be told only the
command, the line and the first field that differs, never anyone else's code or values, at most three times; record
each such message, what you changed, and the sha256 of the changed script before and after each change.
### E.15 The rules (the stake's section 6, whole)


**Definitions, all in f64.** A key is fitted on centred pairs as in the reading above and read in SO(D) (section 7);
`D = 192`; `eta_p` is 1 for even `p`, 0 for odd. `def(p) = D - tr R^p`; weighted,
`def_w(p) = D (1 - tr(R^p Sigma_a) / tr(Sigma_a))`. `m(A, B) = 1 - tr(A^T B) / D` reads matrices;
`d(A, B) = mean_j (theta_A,j - theta_B,j)^2` over sorted eigenphases in `[0, pi]` reads spectra and is basis-free.

**Write 0 enters no key.** Write 0 is `wte[b_t] + wpe[t]` (`engine/kernel/SPEC_GOLDWORM.md`, section 4, item 1).
Centred per position over a fit's windows it is `wte[b] - mean wte[b]`: at one position it takes one value per distinct
byte, so it spans at most the number of distinct bytes there less one dimensions. The text holds at most 128 byte
values (pure-ASCII stories, one character a byte), below `D + 1 = 193`, and section 7 refuses such a key. Keys exist at
writes 1 to 12 only. A depth key is `D_w: x_(w,t) -> x_(w+1,t)`, `w = 1..11` (11 keys). Run 0 reads write 0's two
parts directly: `wpe` as POSITION, the bytes as TEXT.

**Positions, fixed by rule before any state is read.** At writes 1 to 12 the state at position `t` is a function of the
window's bytes `0..t`, so a per-quarter key at `t` has rank at most `n_t^q - 1`, `n_t^q` the number of distinct
prefixes `b_0..b_t` among quarter `q`'s 1,024 windows. Run 0 counts `n_t^q` on the text after G2, before any forward
pass, and prints them. `t_0` is the least `t >= 1` with `n_t^q >= 193 = D + 1` in all four quarters; `n_t^q` does not
decrease with `t`, so every `t >= t_0` meets it. Per-quarter keys (SCHEDULE's `R_t^q`, CHAIN's `C_t^q` and `M_t^q`, the
twins, the carriers of record) are read at `t = t_0..254`, CHAIN at `t = t_0..240`. Pooled keys sum over positions at
stride 8, the 32 positions `t = 1, 9, ..., 249` (section 10, choice 2): ORDER's byte keys and RETURN's lag keys at
those `t` with `t <= 255 - k`, the depth keys at those `t`. Position 0 enters no key. Every count and bar that depends on
the number of positions is printed at run 0 beside `t_0`, before any state is computed; the counts and bars below are
written at `t_0 = 1`. The synthetic sets of G12 and G13 read the same positions. A rule left with no position to read
reads UNRESOLVED.

**A refused key.** Section 7 refuses a key only at numerical rank deficiency. A refused key prints its set, write,
kind (position, lag, depth, composed, lag-15 cross-covariance, twin, carrier), position or lag, quarter or fit, and its
cause (`pivot`, `kappa`, `newton`, `cholesky` or `kabsch`, section 7); the refused keys are counted per write and set. At a write of V6D or DS a refused key makes
that write's answer UNRESOLVED on every rule that reads the key (ORDER: the key; RETURN, SCHEDULE, CHAIN: the write;
DEPTH: the line), its cause named. A refused twin key is printed and changes no word. A refused key in a gate's
synthetic set, or in a carrier of record at the gate's rung, turns that gate red. A carrier key refused at a lower rung
means that rung does not read its word (G12's floor). On S32 and V6Q32Z a refused key is printed.

**The half-step rule.** A key returns at `p` when `def(p) <= def(1) / 4` and `def_w(p) <= def_w(1) / 4`. Over the
planes of an orthogonal key, `def(p) / def(1)` is the mean of the planes' ratios `(1 - cos p theta_j) / (1 - cos
theta_j)`, weighted by `1 - cos theta_j`; the rule compares that weighted mean with 1/4. For a key of one angle `phi`,
`1 - cos(phi / 2) >= (1 - cos phi) / 4`, so a return lies within half a step of a whole number of turns and `p` is the
nearest whole period. For several angles a slow plane weighs `theta^2` at `p = 1` and `p^2 theta^2` at `p`, and slow
planes decide it: 89 planes at 24 degrees with 7 at 0.05 rad return at 15 (0.244), 88 with 8 at none (0.282 at 15), and
91 planes at 72 degrees with 5 at 50 degrees return at 5 with those five at 250 degrees (G13).

**The Haar reference** `z(p) = (tr R^p - eta_p) / sqrt(p)` is printed and decides nothing
(M-SPREAD-OF-A-DETERMINISTIC-SERIES): a key's comb is deterministic given its fit. Any return implies
`tr R^p >= D / 2`, so `z >= 95 / sqrt 32 = 16.8`. The Haar reference bounds what a key with no structure would do; the
reads construct its order hypothesis, not its law. Under Haar with `|tr R| <= 12` a return needs
`tr R^p - eta_p >= 140`; the fourth moment `3 p^2` (exact, total order `4 p <= D - 1`) bounds that by
`3 x 32^2 / 140^4 = 8.0e-6` per comparison, and the sixteenth moment of `tr R` (`15!! = 2,027,025`, exact at order
16 <= 191) bounds `P(|tr R| > 12)` by `1.1e-11` a key. On fitted keys a false return is held by the 17 fits.

**Noise and replication.** Noise enters by the fits. ORDER and RETURN fit every key on the full data and on each of the
16 groups; the full fit is the sum of the 16 group fits' sums, centring corrected (section 10). An answer stands only if
all 17 fits give it, else UNRESOLVED. SCHEDULE and CHAIN read differences across quarters; DEPTH reads differences
across disjoint group pairs. The twin and PERM are section 5's: the twin is printed, PERM decides.

**Bars from counts** (M-BAR-FROM-THE-READ), at family level 0.01. Each count is a formula in `t_0`, printed with its
bar at run 0 before any state is computed; the values here are at `t_0 = 1`. SCHEDULE
`z_S = Phi^-1(1 - 0.01 / (12 (U + Dp)))`, `U = sum_(p=1..32) (255 - p - t_0)` unequal tests and
`Dp = sum_(p=1..32) (254 - p - t_0)` dip tests a write: `U = 7,600`, `Dp = 7,568`, `z_S = 5.3096`. The two shape counts
carry no normal quantile; they are barred on their comparators: `V_w(5)` reads the `240 - t_0` positions `t_0..239`
against the comparator's `225 - t_0`, `V^g_w(5)` reads `sum_(k=1..14) (240 - k - t_0)` pairs (3,241). CHAIN
`z_C = Phi^-1(1 - 0.01 / (12 (241 - t_0)))`, 2,880 tests and `z_C = 4.4954` (with `W` smaller the bar stays: the count
is the largest `W`). DEPTH `t_D = 6.1313`, Student t with 7 degrees of freedom at `1 - 0.01 / 42`, 42 = 7 values of `w`
x 3 lags x 2 clauses. TEXT `t_T = 4.2896`, Student t with 15 degrees of freedom at `1 - 0.01 / 31`. The Haar sampler
`3.4205` (16 two-sided tests). ORDER: 23 keys x 31 values of `p` = 713 comparisons; a Haar key's family is at most
`713 x 8.0e-6 + 23 x 1.1e-11 = 0.0057`. RETURN: 12 writes x 31 lags = 372, at most
`372 x 8.0e-6 + 12 x 1.1e-11 = 0.0030`. These are a Haar key's families; on fitted keys a false return is held by the
17 fits. The share bar 0.8 sits above every paper share below a schedule's period (the largest, 0.724, is
SYN-BEAT-DRIFT's below 15; BEAT's is 0.600 to 0.679 at lag 11, section 12 item 7) and below the share 1.0 at the
period. On the carriers of record at every rung where they read their words, the largest share below the carrier's
period is at most 0.658 (five stand-ins at `D` 48 and 192, both families, section 12 item 9), 0.14 under the bar; at a
rung where a carrier misses, its `P_w` is 0 or 1 and its shares below are the floor's business, not the bar's.

**Confounds.** Each set is read against its own lists: POSITION's list on its own `wpe` (V6D and V6Q32Z on v6's table,
DS and S32 on their drawn tables) and TEXT's one list. ORDER's byte keys and RETURN read CONFOUNDED(p) when `p` is in the
set's POSITION list or in TEXT's list. SCHEDULE reads CONFOUNDED(`P_w`) when `P_w` is in the set's POSITION list.
TEXT's list does not enter SCHEDULE: `A(k)` is a lag statistic averaged over positions and reads the same lag at every
`t`, and the window starts are set by rule (`410 j`), not by the text, so a text lag puts no dependence on `t` into the
per-position keys; a position table does. Depth keys and CHAIN read no confound. When a set's table is refused
(cause `jacobi`), its POSITION list is unread, and every key or write of that set whose confound step would consult the
list (ORDER's byte key with `p* >= 2`, RETURN's write with a `k_w`, SCHEDULE's write with `P_w >= 2`) reads
UNRESOLVED there, cause `jacobi`.

**ARCHITECTURE-15.** DS holds V6D's layout and reader with every weight drawn (section 4) and is read through every
rule beside V6D, against its own lists. A fifteen of V6D (a key or write reading PERIOD-15, MIRROR-15 or RETURN-15) is
*shared* when DS states the same period at the same place: for SCHEDULE, DS's same write has `P_w = 15`, whatever its
word; for ORDER, DS's same key has `p* = 15` on all 17 fits; for RETURN, the 17 fits of DS's same write have least
member 15. It is *unshared* when DS states another period or none: for SCHEDULE, DS's `P_w` is not 15 and DS's word
there is PERIOD-OTHER, CONFOUNDED(p) or NO-PERIOD (a floor at or below 1); for ORDER and RETURN, DS's 17 fits agree on
a value other than 15 or on none. It is *unpaired* when DS's same place reads UNRESOLVED without a stated period, or
BLIND. A line reads ARCHITECTURE-15 when V6D reads a fifteen and every V6D fifteen is shared. When one is unshared the
line reads the unshared word, the unshared writes or keys named and the shared ones listed. When none is unshared and
one is unpaired the line reads UNRESOLVED, the unpaired ones named. **Every line that reads a fifteen**
(ARCHITECTURE-15, PERIOD-15, MIRROR-15, RETURN-15 on ORDER, RETURN and SCHEDULE; BEAT-HELD, BEAT-SPLIT and VOID on
JOINT) prints beside its word three lists of V6D's keys or writes, empty or not: "CONFOUNDED(15) at:", "UNRESOLVED
at:" and "BLIND at:", so no word of another key or write is hidden under the first match
(M-FIRST-VIOLATION-ONLY). S32 and V6Q32Z are read on a reduced program (section 10, choice 6: writes 1, 6
and 12) and printed beside V6D's answers, labelled "lane GW's architecture"; they enter no line. No carrier of record
is read on them, so a write of theirs with `P_w` of 0 or 1 reads UNFLOORED (no floor read), never NO-PERIOD or BLIND.

**Rule POSITION (run 0).** On each set's own `wpe` (V6D's and V6Q32Z's are v6's; DS's and S32's are drawn), rows
centred and tapered by `h_t^2`, `h_t = sin(pi (t + 1/2) / 256)`:
`Pw(p) = sum_c |sum_t h_t^2 w_(t,c) exp(-2 pi i t / p)|^2 / (256 sum |w|^2)`, `p = 2..33`.

**The null, drawn on the table's own principal components.** A trained position table has columns that move together,
and a null that draws every column on its own breaks that structure: on tables of a few shared curves draft 3's
per-column null listed a period on 20 of 20 (section 12 item 10), far above the rate it states. The null is 3,100
surrogates of the table's score series (SplitMix64, `0x4B42504F53495431`): the centred table `W` is reduced by
one-sided Jacobi (the sheet, section 10.1; at most 30 sweeps, the count including the last, which rotates no pair;
11 sweeps measured on one synthetic table of each kind, section 12 item 11; a table whose thirtieth sweep still rotates a pair is refused,
cause `jacobi`) to its 192 score series `A`, the columns of `U S` of `W = U S V^T` up to
their order and sign, which `Pw` does not read; per score series the periodogram at the 127 inner Fourier frequencies,
smoothed by a running median over 11 frequencies and divided by `ln 2` (an exponential's median is `ln 2` of its mean),
is that series' spectrum; each surrogate series draws Gaussian Fourier amplitudes of that spectrum and keeps the
series' Nyquist term (the sheet, section 10.1). `Pw` sums squared column magnitudes and `sum |w|^2` is a Frobenius
norm, so both are invariant under the rotation by `V`: the real table's `Pw` is read on `A` and each surrogate's on its
own score matrix, with the same taper, and the columns' shared structure is kept. The number of components holding
90 % of each set's `wpe` variance is printed at run 0. `p` in 3..32 is
listed when `Pw(p)` exceeds `Pw(p - 1)`, `Pw(p + 1)` and `Pw(p)` of all 3,100 surrogates. Measured on this null: 0 of
150 null tables listed a period (50 of 192 independent `1/f` columns, 50 of 3 shared curves, 50 of 8 shared curves) and
the cosine tables listed (15) alone, 3 of 3 in each of three kinds (section 12 item 10), against an exchangeable rate
of `30 x 1/3,101 = 0.0097` a table. Draft 2's row permutations keep no spectrum: on `1/f` tables (256 rows cut from
a process of 2,048) they listed periods on 20 of 20. The taper keeps a line's sidelobes off the other whole periods:
untapered, the cosine table lists 7, 10, 19, 22, 24, 27 and 30 beside 15 (section 12 items 9 and 10; G13).

**The line floor (run 0, printed).** An absence here is read at a line's own amplitude: to a copy of V6D's `wpe` and a
copy of DS's, a line `a cos(2 pi t / 15) u` of the table's own rms is added at `a` = 0.3, 0.1 and 0.03 (`u` the
Gaussian vector of the carrier seed, unit mean square), the rule is run on each copy, and the least `a` at which the
list is (15) alone is printed beside the set's answer. It decides nothing; the absence paragraph of this section names
it. 1. GATE-RED: G0,
G1 or G13 red. 2. UNRESOLVED: the set's table refused, cause `jacobi`. 3. WPE-PERIOD(list). 4. WPE-NO-PERIOD. The rule's answer is V6D's list; DS's, S32's and V6Q32Z's lists
are printed and serve their own sets' confounds.

**Rule TEXT (run 0).** On the 4,096 windows' bytes: `A_j(k)`, window `j`'s share of pairs `(t, t + k)` with equal
bytes, `k = 1..33`, and `A(k)` their mean. For `k` in 2..32, `k'` is the neighbour (`k - 1` or `k + 1`) with the larger
`A` (`k - 1` on a tie), `L(k) = A(k) - A(k')`, and per group `g` (windows `256 g .. 256 g + 255`) `L_g(k)` the same with the same `k'`.
`SE_k = sd_g L_g(k) / 16^(1/2)`. `k` is listed when `L(k) > t_T SE_k`, `t_T = 4.2896`. 1. GATE-RED: G0, G2 or G13 red.
2. TEXT-PERIOD(list). 3. TEXT-NO-PERIOD.

**Rule ORDER (one key's own period).** Keys: the 12 pooled byte keys at lag 1 at writes 1 to 12 (RETURN's `R_1`) and
the 11 depth keys `D_w`, on V6D and DS, both forms; 23 keys. `p*` is the least `p` in 2..32 at which a key returns, 0
for none. Per key: 1. UNRESOLVED when the key is refused on a fit or the 17 fits give different `p*`. 2.
CONFOUNDED(`p*`) for a byte key with `p*` in the set's POSITION list or TEXT's list. 3. PERIOD-15 when `p* = 15`. 4.
PERIOD-OTHER(`p*`). 5. NO-PERIOD when `p* = 0`. `tr R^3`, `tr R^5`, `tr R^15` printed side by side. **The line**, over
V6D's 23 keys: 1. GATE-RED. 2. ARCHITECTURE-15: a key reads PERIOD-15 and every such key is shared with DS
(the three lists printed beside it). 3.
PERIOD-15: a key reading PERIOD-15 is unshared (named; shared ones listed). 4. CONFOUNDED(15): a key reads
CONFOUNDED(15). 5. UNRESOLVED: a key reads UNRESOLVED, or a PERIOD-15 key is unpaired (named). 6. PERIOD-OTHER(p) (the
least; all listed). 7. CONFOUNDED(p). 8. NO-PERIOD: every key reads NO-PERIOD.

**Rule RETURN (the state comes back).** At each write `w = 1..12`, the direct lag keys `R_k`, `k = 1..33`, pooled over
the stride positions `t` with `t <= 255 - k`, on the full fit and on each of the 16 group fits. On each fit `f`:
`r_f(k) = tr R_k / D`, `h_f(k) = r_f(k) - max(r_f(k - 1), r_f(k + 1))`, `def(k) = D - tr R_k` and
`def_w(k) = D (1 - tr(R_k Sigma_k) / tr(Sigma_k))`, each read on fit `f`'s lag-`k` key with that key's own `x`-side
scatter `Sigma_k`; `K_f` holds the `k` in 2..32 with `h_f(k) > 0`, `def(k) <= def(1) / 4` and
`def_w(k) <= def_w(1) / 4`. Per write: 1. UNRESOLVED when a key it
reads is refused, or when the least members of the 17 `K_f` differ (an empty `K_f` gives none, and none differs from
any member). Otherwise `k_w` is their common least member, or none. 2. CONFOUNDED(`k_w`) when `k_w` is in the set's
POSITION list or TEXT's list. 3. RETURN-15 when `k_w = 15`. 4. RETURN-OTHER(`k_w`). 5. NO-RETURN when `k_w` is none.
**The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads RETURN-15 and every such write
is shared with DS (the three lists printed beside it). 3. RETURN-15: a write reading RETURN-15 is unshared (named; shared ones listed). 4. CONFOUNDED(15):
a write reads CONFOUNDED(15). 5. UNRESOLVED: a write reads UNRESOLVED, or a RETURN-15 write is unpaired (named). 6.
RETURN-OTHER(k) (the least; all listed). 7. CONFOUNDED(k). 8. NO-RETURN: every write reads NO-RETURN.

**Rule DEPTH (a prediction on v6: the depth keys alternate).** The 11 depth keys `D_w: x_(w,t) -> x_(w+1,t)`,
`w = 1..11`, pooled over the stride positions, on the 16 group fits ORDER makes. A depth key reads no confound: TEXT's
and POSITION's lists are periods along bytes, a depth key's along writes. For a pair of keys `A`, `B` and the 8
disjoint group pairs `(j, j + 8)`, `j = 0..7`: `l_j(A, B) = 1 - a_AB / (a_AA a_BB)^(1/2)`,
`a_AB = (<A^j, B^(j+8)> + <A^(j+8), B^j>) / (2D)`, `a_AA = <A^j, A^(j+8)> / D`, `a_BB` likewise, `<A, B> = tr(A^T B)`;
`T(A, B)` is the Student t of the 8 values, `mean / (sd / 8^(1/2))`. Each key's own shrinkage cancels in `l_j`; the
unit is per test. `unequal(w, p)`: `T(D_w, D_(w+p)) > t_D`. `repeat(w, p)`: not unequal, or the dip: the t of the 8
values `l_j(D_w, D_(w+p'')) - l_j(D_w, D_(w+p))` exceeds `t_D` for `p'' = p - 1` and `p'' = p + 1` (at `p = 1` only
`p + 1`; `l(D_w, D_w) = 0`). Shares over `w = 1..7`; `P_D` is the least `p` in 1..3 with at least 6 of 7 repeats, 0 for
none. A key with `a_AA` under 10 times its spread over the 8 pairs is refused (named). 1. GATE-RED. 2. UNRESOLVED: a
depth key is refused (named). 3. DEPTH-2 when `P_D = 2`. 4. DEPTH-NOT-2(`P_D`). V6D's answer is the rule's; DS's is
printed beside it.

**Rule SCHEDULE (the mirror of Step 2).** Writes 1 to 12 of V6D and DS. Position keys `R_t^q`, byte `t` to `t + 1`,
`t = t_0..254`, per quarter, quarters mod 4. Per write the count of position keys whose polar factor has `det = -1` is
printed (the key read is the rotation, section 7).

- **Statistics, 1,024 windows a quarter.** `delta_t(p) = avg_q [ m(R_t^q, R_(t+p)^(q+2)) - (m(R_t^q, R_t^(q+1)) +
  m(R_(t+p)^q, R_(t+p)^(q+1))) / 2 ]`, unbiased when the expected fits at `t` and `t + p` are equal. Null
  `nu_t = delta_t(0)`. Unit `s_w = 1.4826 median_t |nu_t| / 2^(1/2)`. Why: write a key as `R + E^q` with `E^q` its
  quarter's noise, independent across quarters. In `m(A, B) = 1 - tr(A^T B) / D` the terms linear in one quarter's
  noise cancel in `delta` when the expected keys are equal and averaged over the four cyclic quarters, and what is left
  is products of two quarters' noise: three distinct pairs in `delta_t(p)` for `p > 0` (one cross term and two self
  terms at half weight), giving variance `3 c / (8 D^2)`, and twice that in `nu_t`, whose two keys are the same `t` and
  share their noise, `3 c / (4 D^2)` (`c` the variance of `tr(E^q^T E^q')` for two quarters). So
  `sd(nu) = 2^(1/2) sd(delta)` and the unit divides by `2^(1/2)`. The difference `delta_t(p - 1) - delta_t(p)` has
  variance `5 c / (8 D^2)`, `(5/3)^(1/2) = 1.29` times delta's spread, so the dip bar `2 z_S s_w` sits at `1.55 z_S` of
  the difference's own spread. `eps_t(p)`, `nu^e_t` and `s^e_w` the same with `d`.
- **Repeat.** `unequal(t, p)`: `delta_t(p) > z_S s_w`, for `t` in `t_0..254-p`. `dip(t, p)`: `delta_t(p - 1) -
  delta_t(p)` and `delta_t(p + 1) - delta_t(p)` both exceed `2 z_S s_w`, for `t` in `t_0..253-p` (at `t = 254 - p`
  there is no `delta_t(p + 1)` and no dip). `repeat(t, p)`: not `unequal(t, p)`, or `dip(t, p)`. The share `S_w(p)` is
  the share of `t` in `t_0..254-p` with `repeat(t, p)`. `P_w` is the least `p` in 1..32 with `S_w(p) >= 0.8`; none
  gives `P_w = 0`. `U_w(5)`, the count of `unequal(t, 5)`, is printed.
- **Spectra.** The test series `a_t = eps_t(5) - eps_t(15)`, `t` in `t_0..239`, and the comparator series
  `b_t = eps_t(30) - eps_t(15)`, `t` in `t_0..224`, are each detrended by their running median over 15 consecutive
  positions (the window clipped to the series; the sheet's `DT`). `V_w(5)` counts `t` with detrended `a_t > 2 E_w`,
  `E_w = max |b_t|` detrended: the comparator sets two exact repeats of a period-15 schedule against each other, so it
  carries the read's own noise and nothing else, its tails included. The detrend: a slow drift moves the key at
  `t + 15` three times as far as at `t + 5` and lifts the comparator above a frame's own change; detrended, a beat's
  counts stay 0 and SYN-MOVED-DRIFT and SYN-TWIST-DRIFT keep counts above 0 (G12; section 12 item 9).
  **The level the detrend removes.** A running median over 15 consecutive positions of a pattern in `t mod 15` is that
  pattern's own median, so a lag-5 difference that stands at one level on eight or more of the fifteen residues is
  removed with it and `V_w(5)` reads 0: on synthetic series at a level ten times the bar, 4 of 15 residues count 63 and
  7 of 15 count 111 before and after the detrend, while 8 of 15 count 127 before and 0 after, 10 of 15 count 159 before
  and 0 after (section 12 item 10). So the level is read beside the count, against its own sampling error. `L_w` is the median over `t_0..239` of the
  **undetrended** `a_t`. Under one common turn `a_t` has the comparator's law, so the median's spread is read off the
  undetrended comparator `b_t`: `s_b = 1.4826 median_t |b_t - median b|`, `c_b = 1 + 2 sum_(l=1..30) max(0,
  rho_b(l))` with `rho_b(l)` the lag-`l` autocorrelation of `b`, and `Lse_w = (pi / 2)^(1/2) s_b (c_b / n_a)^(1/2)`,
  `n_a = 240 - t_0`: a median's large-sample spread is `(pi / 2)^(1/2)` times the mean's, and `c_b` is the variance
  inflation of correlated terms. MIRROR-15 needs `L_w <= z_L Lse_w`, `z_L = Phi^-1(1 - 0.01 / 12) = 3.1440` (family
  level 0.01 over the 12 writes, one-sided: a level lifts `a_t`), beside the two counts. Draft 4's bar `2 E^r_w`, a
  maximum, sat 84 times above `L_w`'s spread and passed an isometry twist. Measured (section 12 item 11; `D = 48` with
  256 windows a quarter, `D = 192` with 1,024): `L_w / (z_L Lse_w)` reads at most 0.27 on BEAT over 30 seeds, 0.39
  with Student-t 5 noise and 0.48 with Student-t 3 (30 seeds each), at most 0.07 on BEAT at `D = 192`; the twist
  `R_t -> R_t exp(Z)`, `Z` skew with `||Z||_F = 0.005`, reads 2.13 to 5.40 at `D = 48` (10 seeds) and 1.62 and 2.58
  at `D = 192`, and with `||Z||_F = 0.01` 8.0 to 26.6; SYN-OFFSET above `5e6`; the plant P12-level 12.0 to 19.4. A
  drift lowers `a_t` (it lifts `eps(15)` three times as far as `eps(5)`), so a level can sit under a drift at this
  condition, and the counts carry it there: SYN-OFFSET times the drift `exp(0.01 t A)` reads `L_w / (z_L Lse_w)` -0.14
  to 0.61 with `V_w(5)` 16 to 22 at both sizes, PERIOD-15 (G12's SYN-OFFSET-DRIFT). `L_w`, `Lse_w`, `s_b`, `c_b`,
  `E^r_w`, `E_w` and the median of the removed medians are printed per write. `V_w(10)` and
  `V^g_w(10)` are read the same way and printed: a common turn of order 3 carries frame 0 to frame 2 by `Q^2 = Q^-1`,
  so a beat reads 0 on both; they decide nothing. The composed beat key's distance from the identity,
  `1 - tr(C_t) / D`, is printed per write and decides nothing.
- **Shape.** `G_a(k) = (1/12) sum over the 12 ordered pairs of distinct quarters (q, q') of m(R_a^q, R_(a+k)^q')`,
  `k = 1..14` (`Kg = 14`, the lags within one frame and most of the next two). `omega_t(k) = G_(t+5)(k) - G_t(k)` and
  the comparator `omega'_t(k) = G_(t+15)(k) - G_t(k)`, for `t` in `t_0..239-k`, each series in `t` detrended per `k` as
  the spectra's: `sum_(k=1..14) (240 - k - t_0)` pairs `(t, k)`, 3,241 at `t_0 = 1`. `V^g_w(5)` counts pairs with
  `|omega_t(k)| > 2 H_w`, `H_w = max |omega'_t(k)|` over the same pairs. Under one turn `Q` with
  `R_(t+5) = Q R_t Q^T` every pairwise distance repeats under the shift by 5, so `omega` has the comparator's law; SYN-TWIST, whose frames are conjugated by a fresh
  rotation per key, keeps the lag-5 spectra and breaks the distances. The factor 2: over mend 1's 40 BEAT reads
  (`k = 1..4`, no detrend) the largest test value was at most 1.568 (spectra) and 1.423 (distances) times the largest
  comparator value, and over mend 2's 13 BEAT reads (`k = 1..14`, detrended, `D = 48`) at most 0.995 and 1.148;
  SYN-MOVED's spectral ratio was at least 7.775 and SYN-TWIST's distance ratio at least 2.294 at every rung at or above
  the floor (section 12 items 7 and 9).
- **The rate at which a beat loses MIRROR-15 by a count.** Under one common turn each count sets a test series against
  a comparator of the same law, so a beat reads a count above 0 only when the test's largest value passes `F = 2` times
  the comparator's. For `n_a` test values and `n_b` comparator values, independent, whose upper tail falls as
  `x^-nu`, the extreme-value limit gives `P(max_a > F max_b) = n_a F^-nu / (n_a F^-nu + n_b') <= (n_a / n_b') F^-nu`,
  `n_b'` the comparator's values counted on the tails the test reads: for `V_w(5)`, a one-sided test against a
  two-sided comparator, `n_a / (2 n_b) = 239 / 448 = 0.53`; for `V^g_w(5)`, two-sided against two-sided over the same
  pairs, 1. So a beat keeps both counts at 0 with probability at least `1 - 1.53 x 2^-nu`: 0.952 at `nu = 5`, 0.81 at
  `nu = 3`; for Gaussian statistics the two rates are `2.3e-5` and `3.1e-8` (`n_a = 239`, `n_b = 224`, 3,241 pairs).
  A key's statistics are sums over 1,024 windows a quarter, so their tails are the sum's, not the states': on BEAT
  with Student-t 5 and Student-t 3 state noise (`D = 48`, 30 seeds each) both counts read 0 on all 60, the largest
  test-to-comparator ratio 1.38. The comparator's excess kurtosis is printed per write beside the counts; it read
  -0.44 to 0.86 on BEAT and -0.27 to 1.90 with Student-t 5. G12's BEAT-T5 must read MIRROR-15.
- **Per write** (V6D and DS, writes 1 to 12): 1. UNRESOLVED when a key it reads is refused, its cause named. 2.
  CONFOUNDED(`P_w`) when `P_w >= 2` is in the set's POSITION list. 3. UNRESOLVED when `P_w = 15` and PERM reads
  `P_w = 15` at the write (cause PERM). 4. MIRROR-15 when `P_w = 15`, `V_w(5) = 0`, `V^g_w(5) = 0` and
  `L_w <= z_L Lse_w`. 5. PERIOD-15
  when `P_w = 15`. 6. PERIOD-OTHER(`P_w`) when `P_w >= 2`. 7. BLIND when `P_w` is 0 or 1 and the write's shaped floor
  `a'_w` (G12) is above 1: the write's keys show no state-shaped additive beat of rms `a'_w s_b` on each block `b`
  (`s_b` the block's state spread) at `a'_w = 1` or below. 8. NO-PERIOD when `P_w` is 0 or 1, its floor
  `a'_w` named (1/4 or 1).
- **What the floor covers.** The carriers of record add a beat component to the write's own states and are read through
  the write's own fits, so every carrier key holds the model's own dynamics and its own noise, unchanged: a floor is the
  weakest additive beat component, shaped as the state (`a'_w`), that the write's keys show against everything else
  the write carries. BLIND reads the keys, not the residual: it says the keys of that write show no
  additive beat at or below the state's own spread. A floor covers no beat carried in another form (in the model's own
  map, multiplicatively, or on directions the fit does not weigh), and K5 is stated for additive components only. The
  floor is shaped because a carrier of equal power laid isotropically puts its power on the state's quiet
  coordinates: on anisotropic stand-ins an isotropic BEAT read PERIOD-15 at every rung on four of five (`V_w(5)` 2 to
  62 at `a = 16`), while the shaped carrier read its four words at 16 on all five (section 12 item 9). Draft 4 printed
  an isotropic family; draft 5 spends those keys on the shaped rung `a = 1/4` (section 10).
- **The line**, over V6D's writes 1 to 12: 1. GATE-RED. 2. ARCHITECTURE-15: a write reads MIRROR-15 or PERIOD-15 and
  every such write is shared with DS (the three lists printed beside it). 3. MIRROR-15: a write reading MIRROR-15 is unshared (the unshared writes named,
  the shared ones listed). 4. PERIOD-15: a write reading PERIOD-15 is unshared (named; shared listed). 5.
  CONFOUNDED(15): a write reads CONFOUNDED(15). 6. UNRESOLVED: a write reads UNRESOLVED, or a fifteen is unpaired
  (named). 7. PERIOD-OTHER(p) (the least; every write's period listed). 8. CONFOUNDED(p). 9. BLIND: a write reads BLIND
  (named; the other writes' floors named). 10. NO-PERIOD: every write reads NO-PERIOD, each floor `a'_w`
  named.

**Rule CHAIN (the joint, measured).** `W` is the set of V6D's writes reading MIRROR-15 or PERIOD-15 on SCHEDULE,
shared or not; when there is none, writes 1 to 12. At each write of `W` (and of DS at the same writes, printed), for
`t = t_0..240`: the chain `C_t^q = R_(t+14)^q ... R_t^q` (a left fold, section 7) and `M_t^q`, quarter `q`'s centred cross-covariance of
`(x_(w,t), x_(w,t+15))` over its 1,024 windows. The chain holds when the lag-15 key equals `C_t` in the population, that
is when `C_t^T M_t` is symmetric and positive: `C^T M = (M^T M)^(1/2)`.

- **Statistic.** `X^(q,q') = C_t^q^T M_t^q'` for `q != q'`; `asym Z = (Z - Z^T) / 2`; `<A, B> = tr(A^T B)`. For each
  matching `m` of the quarters into two pairs (`01|23`, `02|13`, `03|12`) and each of its 4 orientations (each pair in
  either order), `X` from one pair and `Y` from the other (disjoint quarters, so independent):
  `alpha_m = mean <asym X, asym Y>`, `beta_m = mean <X, Y>` over the 4. `e_t^m = alpha_m / beta_m`, `e_t` the mean of
  the three, `beta_t` the mean of the three `beta_m`. `alpha_m` estimates `||asym(E C^T M)||^2` without bias; when the
  chain holds `E C^T M = S_C (M^T M)^(1/2)` with `S_C` the shrinkage of the composed fits, so `E alpha = 0` for any
  shrinkage that is scalar or acts along `M`'s singular directions. The lag-15 key's polar factor does not enter: a
  direction where the lag-15 fit is noise carries `M`'s small weight there, not a full unit.
- **Unit.** Per write, over the positions `t_0..240` and the three pairs of matchings, `nu = e_t^m - e_t^m'`,
  `d_w = 1.4826 median |nu| / 6^(1/2)`; `rho_w` the mean of the three correlations over `t` between the matchings'
  `e^m`, clipped to `[0, 1/2]`; the unit `u_w = d_w ((1 + 2 rho_w) / (1 - rho_w))^(1/2)` (the matchings share quarters;
  without the factor the family level on BEAT is 8 in 42 null replicates, with it 0 in 43). `f_w` the same from `beta^m`.
- **Read and break.** Position `t` is read when `beta_t >= 10 f_w` (M-FLOOR-UNSTAKED's factor of ten) and
  `tau_E <= e_min / 2`, so no read position's word turns on a tolerance above half the size floor. A read `t` breaks
  when `e_t > z_C u_w + tau_E` and `e_t > e_min = sin^2(0.1) = 0.009967`, the antisymmetric share of a chain that
  misses the key by 0.1 rad in every plane. `tau_E` bounds `e_t`'s error from the keys' arithmetic (section 7, "The
  chain's tolerance"): from each key's bound `e_K` it carries a bound `eps_C` on the composed chain's error through the
  14 products, then a bound `delta_t` on every `alpha_m`'s and `beta_m`'s error, and divides by the least `beta_m`;
  it is `+inf`, and the position unread, when the least `beta_m` is at or below `delta_t`. `eps_C`, `delta_t`, the
  least `beta_m` and `tau_E` are printed per position beside `e_t`, and G15 compares them EXACT. `B_w` counts breaks.
  A key with `det U_p = -1` brings its Kabsch term into `eps_C` (section 7): on synthetic chains holding such keys
  `tau_E` read 0.03 to 0.29 or `+inf`, so those positions are unread and count toward VOID (section 16); on chains of
  keys with `det U_p = +1` it read `8.2e-9` to `8.3e-9`.
- **Per write.** 1. GATE-RED. 2. UNRESOLVED when a key it reads is refused (named). 3. BREAKS when `B_w > 0` and at
  least half the positions `t_0..240` are read (the breaks named). 4. HOLDS when every position `t_0..240` is read. 5.
  VOID (the unread positions counted; breaks among fewer than half read printed).
- **Carrier.** At a MIRROR-15 write, CHAIN is also read on G12's BEAT carrier of record at `a = 16`, in order and with
  the composition reversed; the write's own CHAIN word stands only when the carrier reads HOLDS in order and BREAKS
  reversed, else the write reads VOID, named (M-JOINT-PASS-REGION).
- **Blind spot, once.** A chain that differs from the key by a half-turn (angle pi) on 1 plane `M^T M` leaves invariant gives a
  symmetric `C^T M`, and `e_t` does not see it.
- **The line:** 1. GATE-RED. 2. CHAIN-HOLDS: a write of `W` holds (named). 3. UNRESOLVED: a write of `W` reads
  UNRESOLVED (named). 4. VOID: a write of `W` is VOID (named). 5. CHAIN-BREAKS: every write of `W` breaks.
- **Printed, deciding nothing.** Per write `u_w`, `rho_w`, `f_w`, the read count, median and largest `e_t`, and
  `1 - tr(C_t^T K_t) / D` with `K_t` the lag-15 key; DS's CHAIN words beside V6D's.

**Rule JOINT (the beat as a set).** JOINT reads no key: it reads SCHEDULE's and CHAIN's words per write of V6D. A
*mirror write* reads MIRROR-15 on SCHEDULE; it is shared, unshared or unpaired with DS as ARCHITECTURE-15 states. 1.
GATE-RED. 2. ARCHITECTURE-15: a mirror write exists and every mirror write is shared. 3. BEAT-HELD: CHAIN holds at an
unshared mirror write (named). 4. VOID: CHAIN reads VOID or UNRESOLVED at an unshared mirror write (named, with CHAIN's
word there and its cause: the unread positions or the refused key): the beat's schedule is read and its composition is
not. At a write whose chain is VOID the pairing is weak, and MIRROR-15 is not separated there from the covariance
schedule of SYN-SIGMA at `c = 0.3`, which reads MIRROR-15 with no turn at all (section 16); the results print the
write's `beta_t` against `f_w` and its 12 lag-1 keys' `m` across quarters beside the word. 5. BEAT-SPLIT: unshared
mirror writes exist and CHAIN breaks at each: the keys of the whole state at that write
have the beat's schedule and their composition misses the lag-15 key, so the steps are not the keys' rotations, as a
step with a stretch in it or a beat carried beside other dynamics gives (section 16). A break at a weakly paired write
carries the same limit as VOID does, and the results print the same two quantities beside it. 6. CONFOUNDED: a write reads CONFOUNDED(15) on SCHEDULE. 7. UNRESOLVED: a write reads
UNRESOLVED on SCHEDULE, or a mirror write is unpaired (named). 8. BLIND: a write reads BLIND on SCHEDULE. 9. NO-BEAT.

DS is read through every rule and enters the lines as the architecture control. S32's and V6Q32Z's answers, on their
reduced program at writes 1, 6 and 12, are printed beside V6D's, labelled "lane GW's architecture", and enter no line. An answer of
NO-PERIOD, NO-RETURN or NO-BEAT is an absence read on this protocol (M-ABSENCE-CLAIMED-OF-A-STRUCTURE): it lists the
window rule, the centring, the positions (`t_0` and the pooled stride), the lags 1 to 32, the forms, the writes and each
write's floor `a'_w`.


### E.16 The schedule carriers of record and the floor (the stake's gate G12, its carriers paragraph, whole)

*The schedule carriers of record, on every read write of V6D and DS.* One family, shaped. `r_w` is the write's
state rms: the root mean square of the states centred per position over the 4,096 windows, positions 1 to 255. The
**shaped** carrier is `x'_(w,t) = x_(w,t) + a E_w v_t`: per coordinate
`c` the spread `sigma_c` of the centred states over the same positions; the coordinates ranked by `sigma_c`, largest
first (the lower index on a tie); block `b` of the carrier's 64 blocks of three axes laid on the coordinates ranked
`3 b` to `3 b + 2` and scaled by their root mean square spread `s_b`; `E_w` that placement (the sheet, section 4.4).
The shaped carrier's power equals that of `a r_w v_t`, and it follows the state's spread block by block, so on a
state with quiet directions it puts its power where the state has its own. `r_w`, the 192 values `sigma_c` and each
write's largest share of the variance on one coordinate are printed after the states are written and before any
rule is read. `v_0` is Gaussian per window, one draw shared by every carrier (seed `0x4B45594341525231`, "KEYCARR1");
`v_(t+1) = G_t v_t`, `G_t` the carrier schedule's sub-step key (Lean's frames and turn, 64 blocks of three axes,
angles `n phi_b`, `phi_b` in `[pi/8, 3 pi/8)`, seed `0x4B45594245415431`), so `v_t = B_t v_0`,
`B_t = G_(t-1) ... G_0`. With `Bs_t = E_w B_t` the carrier's centred
cross-covariance is, exactly, `M'_t(a) = M_t + a (Y_(t+1) Bs_t^T + Bs_(t+1) Y_t^T) + a^2 Bs_(t+1) S_0 Bs_t^T`, with
`Y_t = sum_j x^c_(t,j) v^c_(0,j)^T` (one accumulation per position and quarter per write, shared by every carrier and
rung) and `S_0` the centred scatter of `v_0` in the quarter (centring commutes with `B_t`). The two `a`-free terms are
formed once per key and carrier; each rung costs one polar factor and its phases. At large `a` the key `polar(E_w B_(t+1) S_0 B_t^T E_w^T)` is `Pi G_t Pi^T` when
`S_0` is a multiple of `I`, `Pi` the placement, since each block's scale commutes with its `3 x 3` turn: the same
schedule on other coordinates, every word in place (`m` and `d` are invariant under `Pi`). The family
holds four carriers: BEAT (its word MIRROR-15), and three that hold the read's other words at the same rung,
SYN-MOVED (PERIOD-15), SYN-13 (PERIOD-OTHER(13)) and SYN-TWIST (PERIOD-15). Ladder `a` in {16, 1, 1/4}, read from
the top: the read stops at the first rung where one carrier misses its word. (Draft 4's ladder was {16, 1} with an
isotropic family of two carriers printed beside it; draft 5 drops that family and reads the rung 1/4 with its keys,
the same count, section 10.) **The gate:** at `a = 16` every read write of V6D and DS reads the four words, else G12
is red. **The floor:** `a'_w` is the least rung at which all four carriers read their words there and at every larger
rung. On a write G12 passes, the rung 16 reads, so `a'_w` is 1/4, 1 or 16; the value 64, no rung, is reached only by
the plant P12-floor, whose carriers are zero.
Carriers are read with PERM
and without the CONFOUNDED and ARCHITECTURE steps. Plant P12-floor: the carrier zeroed, `a = 0` at every rung, so no
carrier reads its word at any rung and the floor is 64 by construction. **One pass condition: the plant's floor
reads 64**, and G12 is red on any other value. (Draft 3's plant, `E_w` replaced by `E_w / 64`, is not taken: it
lands at the read at `1/4`, where the five stand-ins miss at least one of the four words but V6D's states are no
stand-in, so on a correct instrument it could read a floor of 1 and turn G12 red after the states are written.)
Nonzero in: every carrier key of the
copy.


## 13. Decisions made here

Each line is a place where REASON.md is silent or where this sheet chose; the section that carries it is named.

1. **The halves** (section 2). The fit's windows are 0 to 2,047 and the read's 2,048 to 4,095, the first and next
   2,048 of REASON.md's 4,096; every read fits on the first and scores on the second.
2. **A pair** (section 2) is `(t, t + 1)`, `t = 0 .. 254`, inside one window, with the byte at `t + 1`: the byte the
   kernel's step reads to go from position `t` to `t + 1`. Position 0 has no pair into it.
3. **One mean** (section 3.1). Charts are centred by one mean over the fit's windows and all 256 positions, not per
   position. Per-position centring removes the mean ring of positions, which is what M5 reads; M4's keys keep their own
   per-position centring (E.4).
4. **The stage numbering** (section 2). Stage file `s` is `FOLD_THEORY.md`'s stage `s + 1`: the place-in-word charts
   at its stages 11 to 13 are stage files 10 to 12, and its ring at stages 2 to 10 is stage files 1 to 9.
5. **The two widest planes** (section 3.2) are the spread's eigenvectors 0, 1 (`W1`, the same chart as `S2`, read
   once) and 2, 3 (`W2`).
6. **The key's turn charts** (section 3.3) take the planes of the symmetric part of the polar key with the least
   eigenvalues: `cos` of the angle is least there, so they are the most turned planes. The key is E.5's POLAR on the
   lag-1 cross-covariance summed over positions 0 to 254 of the fit's windows, centred per position; stage 0's key,
   of rank below `D`, is refused by E.5 and gives no turn chart.
7. **The place classes** (section 3.4): non-letter, first letter (a one-letter word included), inside letter, last
   letter; ASCII letters only; the neighbours outside a window come from its context record.
8. **The eigen-solver** (section 1.5): cyclic Jacobi, twenty whole sweeps, no convergence test, a refusal above
   `2^-40` relative off-diagonal norm; order descending with the lower index first; each vector's largest entry made
   positive, the first on ties.
9. **The random charts** (section 3.6): one Gaussian stream a stage and `k`, its seed the SplitMix64 output of a stated
   index; the same rows for V6D and DS; `K_list` = 2, 3, 4, 8, 16, 32, the 3 added for `P3`.
10. **Matched in share** (section 3.7): a random chart drawn in the spread's axes with each axis weighted by
    `lam_a^(al / 2)` relative to the widest, `al` set by forty bisections on `[0, 64]`; `al = 0` when the plain draw
    already holds the share; `al = 64` and the shortfall printed when no `al` reaches it.
11. **M1's rate** (section 7.2) is the free map at period 1 on the chart and the next byte, fitted at the full width by
    the bytes taken out first (section 7.1), with a ridge `2^-10` on the byte rows only, so no chart is refused for a
    byte seen once. The ridge enters the fit's half, never the read's.
12. **M1a's split** (section 7.3) reads the pairs `t >= 14` only, where all sixteen place bytes lie in the window, for
    all three predictors at once; random charts at `h = 16` give its spread; its word is `CHART` or `READ`.
13. **M2's removal** (section 7.4): the chart's coordinates set to the position mean's at the stage, the rest kept,
    the forward run on by the reference; the rise is read by this reader from the two log-probability files on the
    read's windows. The rise of a chart is set against the largest of 200 matched charts.
14. **M3's number** (section 7.5) is the budget `beta` in bits a character; the window's edges are the cheapest
    carried chart and the dearest dropped one, the dropped side including each carried chart's largest random rise.
15. **The process's tables** (section 5): `E` constrained to sum to zero by contrast coding against the last byte seen;
    unseen bytes' rows zero; `b` the intercepts at that constraint.
16. **The beat's fit at `n = 1`** (section 5.3) is closed form: the turn is in the data, each pair turned by its frame.
    One group at `n = 1` is free maps at period 5 and is printed once.
17. **The alternating fit** (section 5.4) works on moments, not pairs: each update is the exact least-squares solution
    for one map with the others held, made from `NN` and `RR`; twenty sweeps; start from the period-1 fit as `S_0` and
    the identity elsewhere; a refused update is skipped; the state returned is the sweep of least in-sample residual,
    the earliest on ties.
18. **At `n = 15`** (section 5.4) one byte holds the whole beat: three frames of five maps with the turn after each
    frame; the shuffles reorder the frames' turns inside the byte, one order for all pairs.
19. **The read-out** (section 5.5) is fitted by least squares of the log-probabilities on the chart in the kernel's
    frame order and a constant, at all 256 positions of the fit's windows; `c0` is the mean chart at position 0.
20. **The three cuts** (section 7.6) `block`, `deal` and `snake`, on the chart's own principal axes from the fit's
    spread; a chart of `k = 2` gains the first spread axis it does not hold; `k` is cut to a multiple of three.
21. **The shuffles** (section 7.6): a permutation of the three frames per window from one stated stream, the same in
    the fit and the read; at `n = 15` one permutation, window 0's, for all pairs.
22. **M4a's bar** is read per cut and per `n`, the free periods at `n = 1`; the beat is the law at a cut when one `n`
    meets it on V6D and not on DS.
23. **M5** (section 7.7) reads the overlap of the carried chart with the widest plane and whether it is `S2` at stage
    files 1 to 9.
24. **M6** (section 7.8): the process from `c0` with the hand-over at `t mod H = 0`, turned to the kernel's frame;
    bits by the maximum-shifted log-sum-exp in index order; the byte-pair table with half counts on all 256 x 256 pairs.
25. **M4** (section 12, E.0) is draft 5's program whole on all 4,096 windows and its own quarters, with its operator
    numbers fixed; S32 and V6Q32Z are dropped to keep the cap.
26. **The synthetic sets** (section 8): a planted beat in the kernel's own order over 32 bytes, `k = 12`, noise `2^-5`
    on the process and the log-probabilities and `2^-4` off the chart; null sets of independent states and bytes.
27. **T8's rate** (section 8.4): with one null as V6D and another as DS, the chance a chart is named closed is at most
    `1/201` (the chart is under 200 exchangeable random charts), and the sheet reads the run's own count.
28. **T6's bound** (appendix A) is the self-normalised martingale bound at `delta = 2^-20` a table, with the f32 and
    f64 rounding added by count; nothing is tuned.
29. **Output** (section 9) is E.12's encoding; every real carries its bits.
30. **Cost** (section 11): this sheet's parts and M4's at the model's sizes, 9.4463e13 against the cap 1.0e14;
    forward passes apart, as draft 5 counts.
31. **Arithmetic** (section 1): `Math.exp` added to E.1's operations; Cholesky reads the lower half only; every solve's
    order stated; no FMA.
32. **Seeds** (section 8.1): nine new seeds, each the ASCII of its name.

## Appendix A. The bound of T6

**A.1 The model the planted set obeys.** On the planted set (section 8.2) with the planted chart, the reader's turned
pair at `t` (section 4.3, the beat at `n = 1`, `f = floor((t mod 15) / 5)`) is `y = T^f c_t = q_t` and
`z = T^f c_(t+1) = x2_t`, the kernel's state before the turn: at `j = t mod 5 < 4`, `c_(t+1) = T^-f q_(t+1)` and
`q_(t+1) = x2_t`; at `j = 4`, `q_(t+1) = T x2_t` and `c_(t+1) = T^-(f+1) T x2_t = T^-f x2_t`. So, exactly,
`z = b_j + E[v] + A_j y + sigma e_t`, `v` the pair's next byte, with the reader's `y`, `z` off from these by the
rounding `dy`, `dz` of A.3. In LSB's unknowns (section 5.2) with design row `phi` of the pair, `z_i = phi^T Th*_i +
sigma e_(t,i) + rho_i`, `rho_i = dz_i - sum_m A_j[i][m] dy_m`, and `Th*` the planted tables in LSB's coordinates
(the planted `E` sums to zero over `alpha`, `V = alpha` when all 32 bytes are seen, and then the contrast coding is
exact).

**A.2 The noise.** Order the pairs by window, then `t`. The pair's `phi` is fixed before its `e_t` is drawn: `y` is
`q_t`, and the byte `v` is drawn from the logits on `q_t` before the step's noise. So `e_t` is independent of
`phi_t` and of every earlier pair given the past, Gaussian of unit variance (the stream's Box-Muller values carry
rounding of relative size under `2^-50`, taken into `sigma' = sigma (1 + 2^-20)`). By the self-normalised bound for
vector martingales (Abbasi-Yadkori, Pal and Szepesvari, 2011, Theorem 1), for `lambda > 0` and `delta > 0`, with
probability at least `1 - delta`, for output `i`:
`||sum phi e_i||^2 over (NN + lambda I)^-1 <= 2 sigma'^2 log(det(NN + lambda I)^(1/2) det(lambda I)^(-1/2) / delta)`.
With `lambda = mu_min(NN)`, the least eigenvalue, `||NN^-1 a||^2 over (NN + lambda I) <= 2 a^T NN^-1 a`; by
Cauchy-Schwarz in that norm and a union over the `k` outputs, for every direction `a` and output `i`, with probability
at least `1 - delta` for the table,

`|a^T (Th_i - Th*_i)| <= sqrt(a^T NN^-1 a) (sqrt(4 sigma'^2 (ld/2 - (m/2) log lambda + log(k / delta))) + sqrt(np) r_i) + s_i`

with `ld = log det(NN + lambda I)` (by CHOL, `2 sum log L_jj`), `m` the unknowns, `np` the pairs, `r_i` A.3's bound
on `|rho_i|` (Cauchy-Schwarz: `|sum (a^T NN^-1 phi) rho_i| <= sqrt(a^T NN^-1 a) sqrt(np) r_i`), and `s_i` A.3's
solve term. `a` is a unit vector `e_p` for an entry of `b`, `A` or a contrast row of `E`; for `E[last]` it is
`-sum over u of e_u`. `delta = 2^-20`.

**A.3 The rounding.** `Xmax` is the largest Euclidean norm of a planted state, `Mn = ||mu||`. A state written as f32
is off by at most `2^-24 Xmax` in norm, and the chart's f64 arithmetic adds at most `2^-40 (Xmax + Mn)` (192 terms of
size at most that, `gamma_193 < 2^-45`, and the planted chart's departure from orthonormal, MGS's, under `2^-45`), and
the noise `eta` projected off `Q` leaves under `2^-45 Xmax` on the chart. So `|dy_m|, |dz_i| <= Dl` with
`Dl = 2^-24 Xmax (1 + 2^-20) + 2^-40 (Xmax + Mn)`, and `r_i = Dl (1 + max_j sum_m |A_j[i][m]|)`. The solve term:
`NN` and `RR` are sums of at most `np` terms formed in f64 and turned exactly, and CHOL and SOLVE are backward stable
(Higham, *Accuracy and Stability of Numerical Algorithms*, 2002, Theorem 10.4); with
`ep = gamma_(np + 400 + 3 m) sqrt(m)`, `gamma_j = j u / (1 - j u)`, `u = 2^-53`, and
`ka = ||NN||_F ||NN^-1||_F` (`NN^-1` by `SOLVE(L, I)`, its norm times `1 + 2^-20`), when `ep ka < 1`:
`s_i = (2 ep ka / (1 - ep ka)) ||Th_i||_2`, else T6 reads red, cause `conditioning`.

**A.4 The read-out, `c0` and the bits.** The read-out is the same bound with `phi = [q_t; 1]`, `m = k + 1`, the 256
outputs (`log(256 / delta)`), `sigmaL` in place of `sigma`, the positions `0 .. 255` of the fit's windows as the
pairs (the noise `sigmaL g` is drawn after `q_t` is fixed), and `r_v = 2^-23 Lm + Dl sum_m |W[v][m]|`, `Lm` the largest
`|logp|` (the f32 rounding of a log-probability is at most `2^-24` of it). `c0`: the mean of `Nh` values
`c0 + sigma g` plus rounding: `|c0_fit[i] - c0[i]| <= sigma' sqrt(2 log(2 k / delta) / Nh) + Dl`. The bits: framed at
1 the two runs hand over the same chart at every byte, so they differ only in the read-out: for every byte,
`|lse(lg) - lg_b - (lse(lg') - lg'_b)| <= 2 max_v |lg_v - lg'_v|` (log-sum-exp moves by at most the largest change),
so `|bp - bp'| <= (2 / ln 2) mean over read pairs of max_v (be(w0_v) + sum_m be(W[v][m]) |c_m|)`, `be` the entry
bounds above, plus `2^-40 (1 + Lg)` a byte for the arithmetic of 256 exponentials, a sum of 256 terms and one
logarithm, `Lg` the largest `|lg|`. The bound of A.2 holds for every direction of an output at once, so three events carry T6: the process's tables, the read-out (and with it the bits clause), and `c0`. Each holds with probability at least `1 - 2^-20`, all three together at least `1 - 3 x 2^-20`: a false red has a chance under `2.9e-6`. A missing byte of `alpha` in the fit's
pairs reads red, cause `bytes`.

**A.5 Why it is not tuned.** Every number in A.2 to A.4 is a count of the run (`np`, `m`, `k`, `Nh`), a size the
synthetic set states (`sigma`, `sigmaL`), a quantity the run computes (`NN`, `ld`, `lambda`, the tables) or a
constant of the arithmetic (`u`, `2^-24`). The bound falls as `sigma sqrt(log np / np)` over the design's spread, so a larger set holds the tables closer by that law and by no chosen factor.

## Appendix B. Why the two authors agree by bits

**B.1 The arithmetic is a fixed program.** Node's numbers are IEEE-754 binary64; `+`, `-`, `*`, `/` and `Math.sqrt`
are correctly rounded to nearest, ties to even, and ECMAScript fixes each operation's result: no fused multiply-add, no
extended precision, no reassociation. An f32 read through a `Float32Array` or `Math.fround` is exact. `Math.exp`,
`Math.log`, `Math.cos`, `Math.sin` and `Math.acos` are not fixed by the language; both authors run the one Node
binary whose sha256 is logged (section 0), so a call with the same argument returns the same bits. Every sum in this
sheet has its order stated (section 1.2 and every formula), every loop its bounds, every tie its rule; threads hold
whole stages or charts and do not split a sum. So each command is one sequence of operations on its input's bits.

**B.2 The branches depend only on bits already equal.** The branches are: a pivot not above 0 in CHOL, a non-finite
value in the process, `apq == 0` and `|th| > 2^500` in JACOBI, the refusal test after the twentieth sweep, the sign
and order of eigenvectors, the bisection's comparisons, the best sweep's comparison, the cuts' extra row's test, the
shuffles' draws, and M2 to M6's bars. Each compares numbers computed earlier in the same fixed order; by induction on
the operations, both authors hold equal bits at each branch and take it alike.

**B.3 The alternating fit (study item).** The alternating fit of section 5.4 is such a program. Its length is fixed:
twenty sweeps of `n` updates, each update a fixed composition (`Om`, the suffix `Lam`, `lv`), two products, two CHOLs
and two SOLVEs at fixed sizes. It holds no convergence test, so no tolerance decides how many operations run. Its
branches are a CHOL refusal (the update skipped), and the choice of the returned sweep, `rs` strictly less, the
earliest on ties: both are comparisons of bits that B.1 and B.2 make equal. It calls no `Math.exp` or `Math.log`. So
two authors who follow section 5.4 hold equal bits after every update and return the same sweep and the same tables.
What the sheet does not claim of it: that it reaches the least-squares optimum of the product. At `n = 5` each update
is the exact minimiser for its map with the others held, so in exact arithmetic `rs` does not rise from sweep to
sweep; at `n = 15` a map occurs three times and its update holds its other two occurrences at their old values, so `rs`
can rise. The smaller thing the sheet states, and that is all M4a and M6 need, is: the tables returned are the
least-residual of 21 named states, the same bits for both authors.

**B.4 Where bits differ.** Two authors who read the same sheet differ only where one of them has not done what it
says. The operator's message of section 0 names the command, the line and the first field, and the sheet's order
fixes which operation produced it.
