# The blind author's sheet

This sheet is the whole of what you are given. Write three Node scripts from it. Nothing here tells you what result
to expect, and nothing here says what your outputs will be compared with. Do not guess; compute what the sheet defines,
in the order it defines it.

## 0. Before you start

**What you must not open, search or fetch,** for the whole session: any source code repository, research write-up,
issue tracker, model card, weights page or package that is not Node's own; any file you did not write yourself, except
the files the operator hands you at the steps below. The only outside reading allowed is Node's own documentation for
the built-in modules named in this sheet. Use no notes from another session. Nothing outside this sheet is needed.

**What to log.** Start the session outside any repository. Before writing anything, record in `LOG.md`: the working
directory, the date and time (UTC), `node --version`, the sha256 of the `node` binary you run (`sha256sum "$(command -v
node)"`), the list of files your harness loaded into your context at start (instruction files, memory files, project
files; write "none" if none), and the list of every file you open or fetch during the session, appended as you go, with
its path and why. Record every question you ask the operator and every answer.

**What you return.** Three scripts, each one file, run by Node 22 with no packages (only Node's built-in modules such
as `fs`, `path`, `crypto`, `process`, `worker_threads`):

1. `fit.mjs`: reads state files and schedule files and writes the key quantities and statistics of sections 4 to 9.
2. `tab.mjs`: reads table files and window files and writes the quantities of section 10.
3. `haar.mjs`: draws random rotations and writes the quantities of section 11.

and `LOG.md`, and a file `SCRIPTS.sha256` with the sha256 of each of the three scripts as returned, in the format of
the `sha256sum` tool (one line per file: 64 lowercase hexadecimal digits, two spaces, the bare file name, a line feed;
lines sorted by file name in byte order). The command lines are in section 13; the output format in section 12.

Test every reader on files you write yourself in the layouts of section 3 before the operator hands you any file.

## 1. Arithmetic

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

## 2. Generators (64-bit unsigned integers, wrapping)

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

## 3. Inputs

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

## 4. Fits

### 4.1 Pairs and centring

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

### 4.2 Quarter, group and full fits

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

### 4.3 Twins

A twin pairs `x` from window `j` with `y` from window `j'` of the same fit; the means are the fit's own (section 4.1,
unchanged), and `P_t[r][c] = sum over the fit's windows j ascending of (y_(j')[r] - b_t[r]) * (x_j[c] - a_t[c])`. The
maps, with `Nq = N / 4` and `Ng = N / 16`:

- quarter `q`: `j' = q*Nq + ((j - q*Nq + Nq/2) mod Nq)`;
- group `g`: `j' = g*Ng + ((j - g*Ng + Ng/2) mod Ng)`;
- full: `j' = (j + N/2) mod N`, computed directly over all `N` windows `j` ascending with the full fit's means (the
  group decomposition of 4.2 is not used for a full twin).

A twin's `M` sums its `P_t` over `t` ascending; its `Sigma` is the fit's own (the `x` side is unchanged); its `Vb` sums
`(y_(j')[r] - b_t[r])^2` over `j` ascending, then over `t` ascending.

### 4.4 The additive carrier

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

## 5. The polar route

`POLAR(M)` returns the rotation `R` read from a cross-covariance `M`, or a refusal, or throws. Throwing ends the
script with a non-zero exit status and a message naming the key; it is an error, never a result.

### 5.1 Inversion: `INV(X)`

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

### 5.2 Scaled Newton iteration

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

### 5.3 Checks, printed for every key that is not refused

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

### 5.4 The rotation in SO(D)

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

## 6. Quantities of one key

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

### 6.1 Householder reduction to tridiagonal form (values only), `n = D`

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

### 6.2 Implicit QL (values only)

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

## 7. Position keys and their statistics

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

## 8. The composition statistic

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

## 9. Pooled keys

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

## 10. Tables

### 10.1 The power of a table at whole periods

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

### 10.2 Byte agreement at lags

For a window file and `k = 1..33`: `A_j(k) = (the count of t = 0 .. 255 - k with byte(j, t) == byte(j, t + k)) /
(256 - k)`. `Ab(k) = (sum over j ascending of A_j(k)) / N`; per group `g`, `Ab_g(k) = (sum over the group's j ascending
of A_j(k)) / (N / 16)`. For `k = 2..32`: `k' = k - 1` when `Ab(k - 1) >= Ab(k + 1)`, else `k + 1`;
`Lk = Ab(k) - Ab(k')`; `Lk_g = Ab_g(k) - Ab_g(k')` (the same `k'`); `SE = sd / Math.sqrt(16)` with `sd` the sample spread
of the sixteen `Lk_g`; `zt = Lk / SE`.

## 11. Haar draws and moments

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

## 12. Output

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

## 13. Commands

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

## 14. What you send back

`fit.mjs`, `tab.mjs`, `haar.mjs`, `SCRIPTS.sha256`, `LOG.md`. Say in `LOG.md` where the sheet was not enough to decide
something and what you chose. If the operator later tells you that your output differs, you will be told only the
command, the line and the first field that differs, never anyone else's code or values, at most three times; record
each such message, what you changed, and the sha256 of the changed script before and after each change.
