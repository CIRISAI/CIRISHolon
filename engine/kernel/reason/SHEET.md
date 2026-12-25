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
sheet makes where the brief is silent or wrong. Section 14 lists, section by section, what changed from the first
sheet (the one both authors wrote their first readers from), so that an author who holds a reader of the first sheet
changes exactly that. Section 15 does the same from the second sheet to this one: a set's shape, the count of its
stage files and of its positions, is told to the reader. Appendix A derives the bounds of T6 and T8; appendix B shows
why the two authors agree by bits.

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
file. Up to four `worker_threads` are allowed, one stage, one chart or one fit to a thread, their count set by the
environment variable `READER_THREADS` (1 to 4; 1 when it is not set), never by the command line; the order of every sum
stays the sheet's whatever the threads. Say in `LOG.md` where the sheet was not enough to decide something and what you chose.
If the operator later tells you that your output differs, you are told only the command, the line and the first field
that differs, at most three times; record each such message, what you changed, and the sha256 of the script before
and after each change.

## 1. Arithmetic and routines

### 1.1 The rules of E.1 and E.2 hold throughout

Every real is an f64; every operation is one of those E.1 lists, with `Math.exp` added (used in sections 3.7, 7.8, 8 and
appendix A). Sums run in the order written, one accumulator from `+0.0`, never regrouped. Constants are built from their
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

### 1.8 The polar factor of a small matrix

**POLARK(X)** of a `k x k` matrix `X`: `Hm = MULTN(X, X)` (`X^T X`); `JACOBI(Hm)` (section 1.5; its refusal refuses
POLARK, cause `jacobi`); `l_i` its eigenvalues and `v_i` its vectors in JACOBI's own index order `i = 0 .. k-1` (not
sorted, not signed); `lmax` the largest `l_i`, `lmin` the least. If not `lmin > C_JOFF * lmax`, POLARK refuses, cause
`turn-rank`. Otherwise `Wq[a][c] = sum over i ascending of (v_i[a] * v_i[c]) / Math.sqrt(l_i)` (the product, then the
root, then the quotient) and `POLARK(X) = MUL(X, Wq)`: the orthogonal factor of `X = R (X^T X)^(1/2)`. Printed beside
it: the singular values `Math.sqrt(l_i)`, sorted descending.

### 1.9 Turning by an orthogonal matrix

For an orthogonal `k x k` matrix `M` (the turn of section 5.4 or a power of it): a vector `v` turned is
`(M v)[p] = sum over a ascending of M[p][a] * v[a]`; a moment `G` turned is `G'[p][q] = sum over b ascending of
U[p][b] * M[q][b]` with `U[p][b] = sum over a ascending of M[p][a] * G[a][b]` (that is `M G M^T`); a cross moment
`Hm[i][m]` (`z` by `y`, both turned) is turned the same way; counts and traces are unchanged. `R^0` is `I` and turning
by it is a copy; `R^1 = R`; `R^2 = MUL(R, R)`; `R^-e` is the transpose of `R^e`, and every exponent is taken mod 3.
When `R` is the copy `T^-1` of section 1.7, turning by `R^-e = T^e` is section 1.7's copy, with no arithmetic.

## 2. Inputs (part A)

**The shape.** A set's shape is two numbers the reader is told: `nS`, the count of its stages, and `nT`, the count of
positions of a window. They are written `nS` and `nT` everywhere in this sheet, because `T` is the turn (section 1.7)
and `S` names charts and sums. The flag `--stages <nS>` tells the first and `--positions <nT>` the second, each a
decimal integer; section 10 says which command takes which. A flag that is absent leaves its number at the **earlier
shape**, `nS = 13` and `nT = 256`: V6D's, DS's and that of the synthetic sets of T6 and T8. `nS` lies in `5 .. 99` and
`nT` in `34 .. 256`; a number outside is out of range, an error. (Part L holds all fifteen residues from `nT = 30` on,
and the largest lag or period part E reads is 33, so 34 positions are the fewest that leave every read its first pair;
five stages are the fewest that leave section 7.7 a stage between the embedding and the last three.)

- With both flags absent, every output byte of every command is what the second sheet's reader writes, but for the
  `summary` line of `t6` (section 9) and the places where the second sheet's text left two readings. Section 15 names
  those places, and the one reading given here holds at every shape, the earlier one included.
- A flag given with the earlier shape's number changes no byte but the `command` field of the `summary` line, which
  carries the flag and its number as given (section 9's rule for every argument).
- The shape enters a line's fields through the formulas of this sheet alone; no line gains a field for it.
- **A 256 that is a count of bytes stays 256 at every shape**: the byte values `v = 0 .. 255`, the 256 columns of
  `logp`, the 256 rows of `E`, `W`, `w0` and of a frame's byte table, the 256 outputs of the read-out, and the `128`
  and `1/2` of the byte-pair table. So do section E.0's synthetic tables (256 rows cut from 2,048). Every number that
  counts positions is written in `nT`, every number that counts stages in `nS`.
- A size does not tell a shape: a stage file of 128 positions has the size of one of 256 positions with half the
  windows. The reader takes the shape it is told, and section 2's checks on sizes and on `N` stand as they are.
- **What `N` is asked for.** The commands of part E that read windows (`position`, `compose`, `lags`, `between`, `rms`)
  and `tab.mjs agree` ask for a multiple of 16 (E.3) and take `N = 48`. The commands that read a set by its halves
  (`charts`, `m1`, `match`, `m4a`, `fit`, `m6`, `t6`) ask for a multiple of 32. An `N` that fails its command's rule
  is an error. The files of one `between` hold the same `N`, else an error.

**A set** is one model's states: V6D (the model) or DS (its control, every weight drawn), or a synthetic set of
section 8, or a trained arm's (below). A set is a directory holding `stage_00.f32` to `stage_<nS - 1>.f32`, the number
in two digits (to `stage_12.f32` at the earlier shape; a synthetic set holds `stage_00.f32` only), and `logp.f32`. A
command opens only the files it reads: a set made with some of its stages is read at those stages, and a stage file
that is asked for and missing is an error.

**A stage file** is E.3's state file: `N` windows of `nT` positions of `D = 192` f32, little-endian, no header; value
`a` of position `t` of window `w` at byte `((w * nT + t) * 192 + a) * 4`. `N` is the file size over `768 nT` (196,608 at
`nT = 256`, 98,304 at 128); in a set it is a multiple of 32. Stage `s` is the model's stream after `s` writes: stage 0
is the embedding, stage `nS - 1` the last write, before the final norm. (At the earlier shape the stages 1 to 13 of
`conformance/reasoning/FOLD_THEORY.md` are stage files 0 to 12.)

**The halves.** Windows `0 .. N/2 - 1` are **the fit's**; windows `N/2 .. N - 1` are **the read's**. `Nh = N / 2`. On
V6D's and DS's states `N = 4,096` and window `w` is the 256 bytes of the text starting at `s_w = 17,764,697 + 410 w`, so
the fit's windows are the first 2,048 and the read's the next 2,048.

**The log-probability file** `logp.f32` (natural logarithms): `N` windows of `nT` positions of `256` f32 (one a byte
value), little-endian, no header; value
`v` of position `t` of window `w` at byte `((w * nT + t) * 256 + v) * 4` is the natural log of the reference's
probability that the byte after position `t` is `v`. `N` is the file size over `1,024 nT` (262,144 at `nT = 256`) and
equals the stage files'.

**The text and the window records.** The text is a file of bytes; its sha256 is given on the command line and checked
first. `fit.mjs windows` (section 10) writes from it two files: `<out>.win`, `N` windows of `nT` bytes, window `w` the
bytes `[s_w, s_w + nT)` (E.3's window file); and `<out>.ctx`, `N` records of `nT + 2` bytes, record `w` the bytes
`[s_w - 1, s_w + nT + 1)`. In a record, `r[0]` is the byte before the window, `r[1 + t]` is the byte at position `t`
(`t = 0 .. nT - 1`) and `r[nT + 1]` the byte after. `byte(w, t)` below is `r[1 + t]` of record `w`, for
`t = -1 .. nT`. (Records of 258 bytes at `nT = 256`, of 130 at 128.)

**The pairs.** A pair is `(w, t)`, `t = 0 .. nT - 2`: its `x` is the state at position `t`, its `y` the state at `t + 1`,
and its next byte `v = byte(w, t + 1)`. Its **place-`a` byte**, `a = 1 .. 16`, is `byte(w, t + 2 - a)`: place 1 is the
next byte, place 2 the byte at `t`, place `a` the byte `a - 2` before `t`. The pairs with `t <= 13` are **part E**; the
pairs with `t >= 14` are **part L**, and every place byte of a part-L pair lies in its window.
A window holds `nT - 1` pairs, 14 of part E and `nT - 15` of part L, whatever the shape; the sixteen places are the same
places at every shape. Of a window's pairs `c_j = floor((nT - 2 - j) / 15) + 1` have the residue `j = t mod 15`: 17 for
every `j` at `nT = 256`; 9 for `j <= 6` and 8 for `j >= 7` at `nT = 128`. No formula of this sheet asks that the
residues be alike in count.

**A chart file**: `k + 1` rows of `D` f64, little-endian, row-major, no header. Rows `0 .. k-1` are the chart `Q`,
orthonormal; row `k` is the chart's mean `mu`. `k` is the file size over 1,536, less 1. The chart of a state `x` is
`c[i] = sum over a ascending of Q[i][a] * (x[a] - mu[a])`, each difference formed first.

**A position-mean file**: `nT` rows of `D` f64, row `t` the mean over the fit's windows of the states at position `t`
(section 3.1).

**A spread file**: `D + 1` rows of `D` f64: rows `0 .. D-1` the spread `Sigma`, row `D` the mean `mu` (section 3.1).

**A tables file**: eight i32 little-endian, `mode`, `k`, `P`, `n`, `g`, `nV`, `0`, `0`, then f64 little-endian: `c0`
(`k`), `b` (`P x k`), `E` (`256 x k`), `A` (`P x k x k`, `A[j][i][m]`), `W` (`256 x k`), `w0` (`256`); then `nV` i32,
the bytes of `V_0` (section 5.1) ascending. It is REASON.md part 4.2's R1 layout of the tables the host writes, in that
order, at the sizes used.

**A trained arm's set.** The reference's exporter (`f2r set` of `holon-reason-train`) writes a trained arm's set at
`nS = 16`, `nT = 128`: `stage_00.f32` to `stage_15.f32`, or only the stages it was asked for, `stage_<s>.f32` the
stream before write `s` for `s <= 14` and `stage_15.f32` the stream the read-out sees; `logp.f32`; `windows.win`, `N`
windows of 128 bytes, and `windows.ctx`, `N` records of 130 bytes, the two files `fit.mjs windows` would write at those
windows. `N` is a multiple of 32. The reader takes `--stages 16 --positions 128` and `--ctx <set>/windows.ctx`; any
other file of the directory is not the reader's. The names `V6D` and `DS` in the flags and the lines are then the names
of two roles: `V6D` the arm read, `DS` its control, the two made on the same windows, so that one record file serves
both. The arm's frames close after writes 4, 9 and 14, so stage files 5, 10 and 15 are the streams just after a close.
In an arm whose groups turn at a close (REASON.md part 6.2's (a), (d) and (f)) the three groups of 64 numbers stand
turned one place at stages 5 to 9 and two places at stages 10 to 14, and in their first order at stages 0 to 4 and 15;
in an arm whose groups never turn ((b), (c) and (e)) they stand in their first order at every stage. Section 7.9 says
what that changes.

**The control model DS.** The reference writes DS's weights (`gwd_states ds <out>`) by the draw of KEY-BEAT-1's stake,
section 4, at the dense layout: for tensor index `k` and value index `i` within the tensor,
`u = f32(at(SEED_GW, (k << 32) | i) >> 40) * 2^-23 - 1`, `at` the lane's SplitMix64 at a counter, `SEED_GW =
474F4C44574F524D`; `wte` and `wpe` take `u * 2^-2`; the four maps of a block (`attn.qkv`, `attn.proj`, `mlp.fc`,
`mlp.proj`) take `u * 2^-3`; the norm biases `u * 2^-5`; the norm weights `1 + u * 2^-3`. The tensor order `k`:
`wte` 0, `wpe` 1, `ln_f` weight 2 and bias 3, then block `l = 0 .. 5` from `4 + 8 l`: `ln1` weight, `ln1` bias,
`attn.qkv`, `attn.proj`, `ln2` weight, `ln2` bias, `mlp.fc`, `mlp.proj`; `head.weight` is a copy of `wte`. The reader
does not draw DS: it reads DS's states and log-probabilities as a set.

**The position tables.** The reference's subcommand `wpe <weights> <out>` writes a model's position table, `wpe`, as
a table file of 256 rows of 192 f32 (section E.3), for `tab.mjs power` (POSITION, E.15). V6D's and DS's are written
from their own weights.

**The reference's removal lines.** The reference's subcommand `remove` (`gwd_states remove <weights> <text> <set dir>
<stage> <posmean> <chart>...`) is the one tool that writes them. It runs the read's windows only (windows `N/2 .. N-1`;
the stage file it is given holds, from the stage on, the states after the removal). It prints one JSON object a
line: first `{"cmd": "remove", "kind": "base", "stage": s, "bits": r}`, then for each chart file given, in the order
given, `{"cmd": "remove", "kind": "chart", "stage": s, "name": n, "k": k, "bits": r, "rise": r, "sha256": h}`, then
`{"cmd": "remove", "kind": "summary", ...}`. `name` is the chart file's name without its directory and without its
last `.chart`; `k` is the chart's row count; `bits` is section 7.4's `bits` of the run's log-probabilities, `rise`
the chart's `bits` less the base's, both reals in the encoding of section 9 (an object with `d` and `x`); `sha256`
is the chart file's. The reader reads every real by its `x` field and ignores white space and the summary line.

**Parameters** are given on the command line (section 10): a real as 16 hexadecimal digits of its f64 bits, a seed as
16 hexadecimal digits in either letter case, an integer in decimal, a list comma-separated.

Every command exits with an error (exit status 2, a message on standard error, no output file written) when a file's
size does not fit its layout, when two files of one set disagree on `N`, when the text's sha256 differs from the one
given, when a parameter is missing, out of range, given twice or not one the command takes. A command that ends without
an error exits with status 0, a refusal inside it included; it makes the directory of `<out>` when that is missing.

## 3. The charts named before the run (part B)

Every chart of this section is computed on the fit's windows of one set at one stage. DS's charts are computed from
DS's own states by the same rules, and carry the same names: "the same chart on DS" in section 7 is the chart of the
same name computed on DS.

### 3.1 The stage's statistics

With `nx = Nh * nT`:

- **The mean.** `mu[a] = (two-level sum over the fit's windows and positions 0 .. nT - 1 of x[a]) / nx`.
- **The position means.** `mt[t][a] = (sum over the fit's windows w ascending of x_(w,t)[a]) / Nh`, for
  `t = 0 .. nT - 1`, written as the position-mean file.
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

On the fit's windows as one fit, the lag-1 pairs at the positions `t = 0 .. nT - 2`, by E.4.1's direct sums: for each `t`,
`a_t[c] = (sum over the fit's windows ascending of x_(w,t)[c]) / Nh`, `b_t[c]` the same of `x_(w,t+1)`;
`P_t[r][c] = sum over the fit's windows ascending of (x_(w,t+1)[r] - b_t[r]) * (x_(w,t)[c] - a_t[c])`, each difference
formed first; `M = sum over t ascending of P_t`, entry by entry. The key `K = POLAR(M)` by E.5.1 to E.5.4, with every
quantity of E.5.3 and E.5.4 printed. The key is computed at every stage, stage 0 included, and counted (section 11);
it is refused only by E.5's own refusals. A refused key gives no turn charts at that stage, and its cause is
printed. Otherwise `Ssym[i][j] = 0.5 * (K[i][j] + K[j][i])`; `JACOBI(Ssym)`, **ascending** (the most turned planes
first), each vector signed; `K2`, `K4`, `K8`, `K16`, `K32`: row `i` the vector of rank `i`. The 32 angles
`acos(d_i)` of the first 32 eigenvalues `d_i`, each clipped to `[-1, 1]` first, are printed.

### 3.4 The place-in-word directions (the last three stages only)

They are made at the stages `nS - 3`, `nS - 2` and `nS - 1`, **the place stages**: 10, 11 and 12 at the earlier shape,
13, 14 and 15 at `nS = 16`.

`letter(b)` is true when `65 <= b <= 90` or `97 <= b <= 122`. The class of position `t` of window `w`:
`0` when `byte(w, t)` is not a letter; else `1` when `byte(w, t - 1)` is not a letter (a first letter); else `3` when
`byte(w, t + 1)` is not a letter (a last letter); else `2` (an inside letter). Over the fit's windows, two-level:
`sc[c][a]` the sum of `x[a]` over positions of class `c`, `nc[c]` their count; for `nc[c] > 0`,
`m_c[a] = sc[c][a] / nc[c]`. For `a <= b`: `B[a][b] = sum over c = 0 .. 3 ascending, nc[c] > 0, of term`, with
`d_a = m_c[a] - mu[a]`, `d_b = m_c[b] - mu[b]`, `p = d_a * d_b`, `term = nc[c] * p`; the lower half copied.
`JACOBI(B)`, descending, signed; `P3`: rows the vectors of ranks 0, 1, 2.

### 3.5 The named charts, the list

At every stage: `S2` (`W1`), `S4`, `S8`, `S16`, `S32`, `W2`, and `K2` to `K32` when the stage's key is not refused. At
the place stages (section 3.4) also `P3`. Every named chart's file holds its rows and the
stage's `mu`. With `--ks` (on any set) the spread charts are `S<k>` and the turn charts `K<k>` for each `k` of the list,
in its order, with `W2`, and no `P3`. `--ks` changes the list of charts and nothing else: at a place stage the
place matrix `B` of section 3.4 is formed and solved with `--ks` as without it, the `place` line is written, and
`madds` counts the place term and `B`'s eigen-solve; `P3` is not named, has no `chart` line and no file.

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

For a set, a stage and a half `H` (fit or read), with `e = x - mu` and `f = y - mu` of each pair, each difference
formed first, `mu` the stage's mean of section 3.1 (the same `mu` for both halves). The pairs fall in 29 **pair
classes**: class `(E, t)`, `t = 0 .. 13`, holds the pairs at position `t`; class `(L, j)`, `j = 0 .. 14`, the pairs
`14 <= t <= nT - 2` with `t mod 15 = j`. There are 29 classes at every shape. A window has one pair in
each class `(E, t)`, and in class `(L, j)` it has `c_j - 1` pairs for `j <= 13` and `c_14` for `j = 14` (`c_j` of
section 2): 16 and 17 at `nT = 256`; 8 for `j <= 6`, 7 for `7 <= j <= 13` and 8 for `j = 14` at `nT = 128`. Over a
class, every sum two-level (per window over the class's pairs, `t` ascending,
then the window sums over the half's windows ascending):

- `Cxx[a][b] = sum of e[a] * e[b]` and `Cyy[a][b] = sum of f[a] * f[b]`, for `a <= b`, the lower halves copied;
  `Cyx[a][b] = sum of f[a] * e[b]` for every `a, b`; `sx[a] = sum of e[a]`; `sy[a] = sum of f[a]`; `n` the count;
- **place 1**: for each byte `u`, over the class's pairs whose next byte is `u`: `Bx1[u][q] = sum of e[q]`,
  `By1[u][q] = sum of f[q]`, `cnt1[u]` their count.

**Parts.** Part E's moment is the sum of classes `(E, 0)` to `(E, 13)`, in that order, entry by entry; part L's the sum
of classes `(L, 0)` to `(L, 14)`; part "full" is part E's plus part L's, one addition, part E's first. Place 1 of a
part is formed the same way from the classes' place-1 sums. **Places 2 to 16 on part L**, two-level directly over the
part's pairs: for each place `a = 2 .. 16` and byte `u`, `Bx[a][u][q] = sum of e[q]` over the pairs whose place-`a`
byte is `u`, `By[a][u][q]` the same of `f[q]`, `cnt[a][u]` their count; `Bx[1]`, `By[1]`, `cnt[1]` are part L's place
1. For `1 <= a < a2 <= 16`: `n2[a][a2][u][u2]`, the count of part-L pairs whose place-`a` byte is `u` and place-`a2`
byte is `u2`. On part E, place 1 only.

**Residues.** The residue moment `Mr_j`, `j = 0 .. 14`, is class `(E, j)` plus class `(L, j)`, one addition, `(E, j)`
first, for `j <= 13`; `Mr_14` is class `(L, 14)`. Each holds every moment above with place 1. Section 4.5 projects them.

The counts depend on the bytes alone; they are the same at every stage and for both sets.

### 4.2 The chart's coordinates

For a chart `Q` with mean `mu` and a state `x`: `c[i] = sum over a ascending of Q[i][a] * (x[a] - mu[a])`, each
difference formed first.

### 4.3 Window-residue moments, for the process's fit (M4a, `fit`, M6, T6)

For a chart `Q` of `k` rows and each window `w` of a half, each residue `j = 0 .. 14`, over the pairs `t` with
`t mod 15 = j`, `t` ascending, with `y = c_t` and `z = c_(t+1)`:

- `G[m][m2] = sum of y[m] * y[m2]` (`m <= m2`, the lower half copied), `gv[m] = sum of y[m]`,
  `Hm[i][m] = sum of z[i] * y[m]`, `hv[i] = sum of z[i]`, `Z2[i][i2] = sum of z[i] * z[i2]` (`i <= i2`, the
  lower half copied), `tz = sum of q` with `q = sum over i ascending of z[i] * z[i]` formed per pair, and `n` the
  count;
- for each byte `v`, over the pairs whose next byte is `v`: `Bx[v][m] = sum of y[m]`, `Bz[v][i] = sum of z[i]`,
  `cnt[v]`.

This is the window's moment `M(w, j)`. **Orders.** `ORD` is the list of the six orders of `[0, 1, 2]` in this order:
`[0,1,2]`, `[0,2,1]`, `[1,0,2]`, `[1,2,0]`, `[2,0,1]`, `[2,1,0]`. Each window `w` has an order `sig_w`: `[0, 1, 2]`,
except under a shuffle of section 7.6, where it is the window's permuted list. **The group sums**
`Mg(o, j) = sum over the windows w ascending with sig_w = ORD[o] of M(w, j)`, entry by entry, for `o = 0 .. 5` and
`j = 0 .. 14`; a group with no window is not formed.

**A law** gives each `(o, j)` a class `r`, a frame `ph` (which byte table the pair reads, section 5.1) and a turn
exponent `e`; every class lies in one frame. Its **class moment** of class `r` is the sum over `j` ascending, then `o`
ascending (one accumulator per entry), over the formed groups with class `r`, of `Mg(o, j)` turned by `R^-e` (section
1.9: `y` and `z` turned, so `G`, `Hm`, `Z2` by `M G M^T` with `M = R^-e`, `gv`, `hv`, `Bx[v]`, `Bz[v]` by `M v`; `tz`
and the counts unchanged). With `fr = ORD[o][f]` the shuffled frame, the laws:

| law | `f`, the frame of residue `j` | class `r` | frame `ph` | exponent `e` |
|---|---|---|---|---|
| free period 1 | | 0 | 0 | 0 |
| free period 5 | | `j mod 5` | 0 | 0 |
| free period 15 | `floor(j / 5)` | `5 fr + (j mod 5)` | `fr` | 0 |
| free period 3 | `j mod 3` | `fr` | `fr` | 0 |
| the turned law at `n = 1` | `floor(j / 5)` | `j mod 5` | 0 | `fr` |
| the turned law at `n = 5` | `j mod 3` | 0 | 0 | `fr` |

The free laws are read in the real order only, except free period 15 and free period 3, which section 7.6 also fits
under each shuffle to find that shuffle's turn. In the real order `fr = f`, so free period 15's class is `j` and free
period 3's is `j mod 3`. `R` is the turn of section 5.4, or the copy `T^-1` for `fit --turn copy`, for M4a's control and on the
kernel-form chart of section 5.5. The turned law
un-turns each pair into the frame the kernel holds: at `n = 1` the pair at `t` is sub-step `t mod 15` of the beat, in
frame `floor((t mod 15) / 5)`; at `n = 5` the byte at `t` is frame `t mod 3`.

### 4.4 Position moments, for the read-out and `c0`

For a law of mode `mode` and `n` sub-steps a byte: the frame of position `t` is `ft = floor(((n * t) mod 15) / 5)` in
mode 0 and `0` in mode 1. Over the fit's windows and positions `0 .. nT - 1`, two-level, with `cc = T^ft c_t` (a copy;
the chart is the kernel-form chart of section 5.5 when the law's turn is fitted) and
`ch = [cc[0], .., cc[k-1], 1]` (`k + 1` numbers):

- `GL[p][p2] = sum of ch[p] * ch[p2]` (`p <= p2`, lower half copied);
- `RL[p][v] = sum of lq * ch[p]` with `lq = logp_t[v]` (the f32 widened), for every `v = 0 .. 255`.

`c0[i] = (sum over the fit's windows w ascending of c_(w,0)[i]) / Nh`, the mean chart at position 0 (frame 0, unturned).

### 4.5 Residue moments of a chart, for M1

For a chart `Q` of `k` rows, from 4.1's residue moments `Mr_j` of a half: `G_j = PROJ(Q, Cxx)`, `Hm_j = PROJ(Q, Cyx)`
(entry `[i][m]` is the sum of `z[i] * y[m]`), `Z2_j = PROJ(Q, Cyy)`, `tz_j = TPROJ(Q, Cyy)`, `gv_j = PV(Q, sx)`, `hv_j = PV(Q, sy)`, `n_j`;
for each byte `v`: `Bx_j[v] = PV(Q, Bx1[v])`, `Bz_j[v] = PV(Q, By1[v])`, `cnt_j[v]`. These take the place of 4.3's
group sums with the one order `[0, 1, 2]`: a law's class moment is the sum over `j` ascending, over the residues of the
class, of the residue moment turned by `R^-e`. (They hold the same pairs as 4.3's moments, summed in another order, so
a defect M1 reads and one `fit` reads on the same chart and law agree to rounding, not by bits.)

## 5. The fit (part C)

### 5.1 The byte tables and their constraint

A law has `F` frames (`F = 3` for `free3` and `free15`, `F = 1` for every other law) and one byte table `E_ph` a frame,
`ph = 0 .. F-1`. `V_ph` is the list of bytes `v` whose count of fit pairs with next byte `v`, over the classes of frame
`ph`, is above 0, ascending; `nV_ph` its length; `last_ph = V_ph[nV_ph - 1]`. Each table has a row for each of the 256
bytes and its rows sum to zero: the rows of bytes outside `V_ph` are `+0.0`, the row of `last_ph` is minus the sum of
the others. The fit's unknowns for `E_ph` are the rows `E_ph[u]`, `u` in `V_ph` without `last_ph`, and the design
carries for a pair of frame `ph` with next byte `v` the contrast `d_u = [v = u] - [v = last_ph]`. This fixes `b`: the
intercepts are the fitted maps' offsets at the tables' zero sums. When an `nV_ph < 2` the fit refuses (cause `bytes`).
On the read's half a pair of frame `ph` whose next byte is outside `V_ph` carries no contrast.

### 5.2 LSB: one linear least-squares fit with frame byte tables

For a law of classes `r = 0 .. P-1`, class `r` in frame `ph(r)`, with class moments (section 4.3 or 4.5) on the fit's
half, the unknowns, in order: for `ph` ascending, the contrast rows `u` of `V_ph` without `last_ph`, ascending; then for
each class `r` ascending, the coefficients `m = 0 .. k-1` of `y`, then the intercept.
`mt = (sum over ph of (nV_ph - 1)) + P (k + 1)`. With `cnt_ph[u]` and `Bz_ph[u]` the sums over the classes of frame `ph`
(in class order) of the class moments' `cnt[u]` and `Bz[u]`, the normal matrix `NN` and the right-hand side `RR` (`mt`
rows, `k` columns):

- contrast `(ph, u)`, contrast `(ph, u2)`: `(u == u2 ? cnt_ph[u] : 0) + cnt_ph[last_ph]`; contrasts of two frames:
  `+0.0`;
- contrast `(ph, u)`, class `r` of frame `ph`, coefficient `m`: `Bx_r[u][m] - Bx_r[last_ph][m]`; intercept:
  `cnt_r[u] - cnt_r[last_ph]`; a class of another frame: `+0.0`;
- class `r` coefficient `m`, class `r` coefficient `m2`: `G_r[m][m2]`; coefficient `m`, intercept: `gv_r[m]`;
  intercept, intercept: `n_r`; entries of two different classes: `+0.0`;
- `RR`: contrast `(ph, u)`: `Bz_ph[u][i] - Bz_ph[last_ph][i]`; class `r` coefficient `m`: `Hm_r[i][m]`; class `r`
  intercept: `hv_r[i]`.

Each entry is formed by the formula as written, both halves of `NN` alike. `L = CHOL(NN)`: a refusal refuses the fit,
cause `cholesky` and the row. `Th = SOLVE(L, RR)`. The tables: `E_ph[u][i] = Th[(ph, u)][i]` for `u` in `V_ph` without
`last_ph`; `E_ph[last_ph][i] = -(sum over u ascending of Th[(ph, u)][i])`; `E_ph[v][i] = +0.0` for `v` outside `V_ph`;
`A_r[i][m] = Th[(r, m)][i]`; `b_r[i] = Th[(r, intercept)][i]`.

### 5.3 The laws, every one in closed form

| law | classes | frames | what it is |
|---|---|---|---|
| `free1` | one | one | one map, period 1 |
| `free5` | `j mod 5` | one | five maps, period 5 (kernel tables only, `fit --P 5`) |
| `free3` | `j mod 3` | three, frame `j mod 3` | three maps, period 3, a table a class |
| `free15` | `j` | three, frame `floor(j / 5)` | fifteen maps, period 15, a table a frame |
| `beat1`, the turned law at `n = 1` | `j mod 5` | one | five maps turned by `R` at each frame's close |
| `beat5`, the turned law at `n = 5` | one | one | one map turned by `R` at each byte |

Each is one LSB (section 5.2) on its class moments (section 4.3's table; section 4.5's residues at `M1`). The turned
laws read the pairs turned by `R^-f` into the frame the kernel holds, so their maps and table are the kernel's in its
own order. `free15` holds every `beat1` (map `(f, j)` of `free15` is `R^f A_j R^-f`, its frame table `R^f E`), and
`free3` holds every `beat5`, whatever `R`: a turned law is a free law with its maps and tables tied by one turn.

**Why there is no alternating fit.** The first sheet fitted the beat at `n = 5` and `n = 15` by alternating least
squares over the five maps of a frame. At `n = 5` a byte sees only the frame's product `M = S_4 .. S_0` (section 7.6),
so the five maps are not each fixed by the data and the product is one map: the law is `beat5` above, one LSB. At
`n = 15` the alternating update holds a map's other two occurrences at their old values, its residual is not
monotone, and on the planted chart it rose from `5.9e5` to `3.9e154` in one sweep with 295 of 300 updates skipped;
and a byte that is a beat sees one map at period 1, which is `free1`. Both are gone.

### 5.4 The turn, found from a free fit

**The equations.** In the chart's fixed order a turned law's free maps satisfy `A_(r+) R = R A_r` and its frame tables
`E_(ph+1) = R E_ph`, `r+` the class one frame on (`(r + 5) mod 15` in `free15`, `(r + 1) mod 3` in `free3`). The maps'
equations alone do not fix `R`: every `R Z` with `Z` commuting with every map solves them, so the least eigenvector of
their normal matrix is not unique when the maps commute with a turn, and costs a JACOBI of `k^2 + 1` unknowns a chart.
The offsets do not turn either: the chart is centred by the stage's mean, and `b_(r+) - R b_r = (A_(r+) - I)(R - I) m`
for the process's mean `m` in the chart. The byte tables do turn exactly, since each sums to zero over its bytes and
the centring moves only the offsets. So `R` is found from the tables alone, as the orthogonal matrix that best carries
each frame's table to the next's (orthogonal Procrustes):

`Xr[a][c] = sum over ph = 0 .. F-1 ascending, then v = 0 .. 255 ascending (one accumulator) of E_(ph+1)[v][a] *
E_ph[v][c]`, with `ph + 1` taken mod `F = 3`; **`R0 = POLARK(Xr)`** (section 1.8), the `R` of least
`sum over ph, v of |E_(ph+1)[v] - R E_ph[v]|^2` among orthogonal matrices. A refusal of POLARK refuses the turn, its
cause counted, and every law that needs it is null. When the tables are exactly `R* E_ph`, `Xr = R* S` with
`S = sum E_ph E_ph^T` positive definite, and `R0 = R*` exactly; appendix A.8 bounds `|R0 - R*|_F` when they are not.

**Printed with `R0`:** `cube = |R0^3 - I|_F` (`R0^3 = MUL(MUL(R0, R0), R0)`, the Frobenius norm a sum over rows, then
columns, ascending, then `Math.sqrt`); the symmetric part `Rs = 0.5 * (R0 + R0^T)` entry by entry, `JACOBI(Rs)`
descending, its eigenvalues `rv` and the counts `n_one` of `rv > 1/4`, `n_third` of `-3/4 <= rv <= 1/4` and `n_half` of
`rv < -3/4` (a turn of order three on `k = 3 g` has `g` eigenvalues 1 and `2 g` of real part `-1/2`, the two cube roots
of one); the maps' residual `rA = (sum over r of |A_(r+) R0 - R0 A_r|_F^2) / (sum over r of |A_r|_F^2)`, sums over `r`
ascending, each norm's square a sum over rows then columns ascending; and POLARK's singular values.

### 5.5 The kernel-form chart of a found turn

The kernel turns by the copy `T` (section 1.7). For `fit --turn fitted` on a chart `Q` of `k = 3 g` rows with turn
`R0`, the chart is rotated so that its turn is the copy. `JACOBI(Rs)` descending, signed: `e_r`. If `n_one != g`, the
fit refuses, cause `turn-form`. The fixed rows: `F_i = e_i`, `i = 0 .. g-1`. The planes, from `r = g, g + 1, ..` in
turn, until `g` planes are held: `v = e_r`; two passes, each over the planes held in order, of `v = v - (p . v) p`, then
`v = v - (q . v) q` (each dot product a sum over the index ascending); `nr = Math.sqrt(v . v)`; when `nr <= 1/2` the
next `r`; else `p = v / nr`; `w = R0 p` (`w[a] = sum over c ascending of R0[a][c] * p[c]`); `w' = sum over r2 = g ..
k-1 ascending of (e_r2 . w) e_r2`; `w' = w' - (p . w') p`; the same two passes against the planes held; `nq =
Math.sqrt(w' . w')`; when `nq <= 1/2` the fit refuses, cause `turn-form`; `q = w' / nq`; the plane `(p, q)` is held.
Fewer than `g` planes: refused, cause `turn-form`. With `C3 = Math.sqrt(3)`, `C2 = Math.sqrt(2)`:

`u_(0,i) = (F_i + C2 p_i) / C3`; `u_(1,i) = (F_i + C2 (-0.5 p_i - (C3 / 2) q_i)) / C3`;
`u_(2,i) = (F_i + C2 (-0.5 p_i + (C3 / 2) q_i)) / C3`, each entry formed in the order written. Then `u_(f+1,i) =
R0^T u_(f,i)` when `R0` turns each plane by a third, and the **kernel-form chart** has row `f g + i` equal to
`sum over c ascending of u_(f,i)[c] * Q[c]` and the chart's mean. In it the turn is `T^-1`: row block `f + 1` is
carried to block `f`. The laws `beat1` and `beat5` are then fitted on the kernel-form chart with `R = T^-1` (its powers
are copies, section 1.9).

### 5.6 The read-out and `c0`

`L = CHOL(GL)`; a refusal refuses the read-out. `Bt = SOLVE(L, RL)` (`k + 1` rows, 256 columns): `W[v][m] = Bt[m][v]`,
`w0[v] = Bt[k][v]`. `c0` is section 4.4's. The read-out is fitted for the law's mode and `n`, so it reads the chart in
the frame's order the kernel holds at each position.

### 5.7 The tables for the kernel

| law | `mode` | `P` | `n` | `b`, `A` | `g` |
|---|---|---|---|---|---|
| `free1`, `free5` | 1 | 1 or 5 | 1 | `b_r`, `A_r`, `r = 0 .. P-1` | 0 |
| `beat1` | 0 | 5 | 1 | `S_r = (A_r, b_r)`, `r = 0 .. 4` | `k / 3` |
| `beat5` | 0 | 5 | 5 | `S_0 = (A, b)`, `S_1 .. S_4 = (I, 0)` | `k / 3` |

with `E` (the law's one table), `W`, `w0`, `c0`. At `n = 5` the frame's product `M` is written as `S_0` with the byte's
row, and the four sub-steps after it are the identity, so the kernel's frame of five sub-steps and its turn at
sub-step 4 run `M` and then the turn: the law `beat5`. Mode 0 needs `k = 3 g` and `k <= 30`; a chart of another `k` is
refused for mode 0 (cause `shape`). `free3` and `free15` have three tables and are not kernel tables. The `fit` command
writes the tables file of section 2.

## 6. The defect (part C)

### 6.1 The residual of a fitted law on a set of moments

`NUM(Th; NN, RR, tz)` for `Th` of `mt` rows and `k` columns and moments of the same layout: `Y = MUL(NN, Th)`;
`tc = sum over i ascending, then p ascending (one accumulator) of Th[p][i] * RR[p][i]`; `tq` the same of
`Th[p][i] * Y[p][i]`; `NUM = (tz - 2 * tc) + tq`. It is the sum over the pairs of `|z - prediction|^2`.

**On the read's half**, the moments are formed by section 4.3 or 4.5 on the read's windows with the fit's `V_ph` and
`last_ph`, the law's classes and the same turn; `tz` is the sum of the classes' `tz`, in class order. **The defect**
`D = NUM / tz`, both on the read's half: the share of the next chart's size the law does not predict,
`sum |c_(t+1) - rate(c_t, v_(t+1))|^2 / sum |c_(t+1)|^2`, the chart being centred by the fit's mean. A turn does not
change `|z|`, so every law of one chart has the same `tz`, and the prediction `0` has `D = 1`.

### 6.2 The noise bar

For a chart's read under a law, with `np` read pairs, its `NUM` and `tz` (section 6.1), and the read's unturned moments
`hv`, `Z2` summed over every class (section 4.3 or 4.5), with `nx = Nh * nT` and `k` the chart's rows
(`np = Nh * (nT - 1)`, every
pair of the read's half):

1. `Cz[i][i2] = (Z2[i][i2] - (hv[i] * hv[i2]) / np) / np`; `JACOBI(Cz)`; a refusal makes the bar null, cause `jacobi`;
   `lmax` its largest eigenvalue; `sh = C_98 * lmax`, `C_98 = 1.125` (`3ff2000000000000`).
2. When `np < 5000` the bar is null, cause `pairs`. (The bar stands from `Nh (nT - 1) >= 5000` on: `N >= 64` at
   `nT = 256`, `N >= 96` at `nT = 128`, `N` a multiple of 32.)
3. `xL = 20 * C_LN2` (`ln 2^20`); `a = Math.sqrt(NUM) + Math.sqrt(tz)`; `Qd = a * a`; `rho = 2^-40`;
   `Lq = (0.5 * Math.log((Qd + rho) / rho)) + xL`; `Mb = Math.sqrt(((2 * sh) * (Qd + rho)) * Lq)`;
   `E0 = ((np * sh) * ((k + (2 * Math.sqrt(k * xL))) + (2 * xL))) / nx`;
   `xi = (((2 * Mb) + E0) + (2^-20 * Qd)) / tz`.

`xi` is the most that `1 - D` reaches on a set whose states hold no process, with chance at least `1 - 3 x 2^-20`
(appendix A.6): `sh` bounds the largest variance of the next chart, `Mb` the noise's share of the fitted prediction,
`E0` the stage mean's error, `2^-20 Qd` the f32 rounding. A null `xi` makes every clause that reads it false.

## 7. The reads (part D)

Every read fits on the fit's windows and scores on the read's. "On V6D" and "on DS" mean the same computation on each
set's own files, with each set's own charts of the same name (section 3).

### 7.1 The least-squares route of M1a

M1a fits the next chart from bytes and the chart by one route, done for every chart at the cost of a few
projections: the bytes are taken out first at the state's full width, then the chart is fitted on what is left. It is
the least-squares solution of the design `[bytes at places 1 .. h, intercept, chart]`, solved by block elimination
with the byte block first.

**The byte block**, for part L and a count of places `h`: for each place `a = 1 .. h`, `V_a` the bytes `u`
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

**Once per set, stage and `h`:** `Lb = CHOL(Nb)` (a refusal makes every value of this `h` null, cause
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
values at this `h` null, cause `cholesky`); `Ta = SOLVE(Lq, Hf^T)` and `A[i][m] = Ta[m][i]`.
`Gr = PROJ(Q, XXr)`, `Hr = PROJ(Q, YXr)`, `yy = TPROJ(Q, YYr)`, `Zt = TPROJ(Q, Cyy_r)`.
`s1 = sum over i ascending, then m ascending (one accumulator) of A[i][m] * Hr[i][m]`; for each `i`,
`tv[m] = sum over m2 ascending of Gr[m][m2] * A[i][m2]`, and
`s2 = sum over i ascending, then m ascending (one accumulator) of A[i][m] * tv_i[m]`; `num = (yy - 2 * s1) + s2`.

- `Dboth(h) = num / Zt`: the defect from the chart and the bytes at places `1 .. h`;
- `Dbytes(h) = yy / Zt`: the defect from the bytes at places `1 .. h` alone.

### 7.2 M1: closed

**The laws.** For each set, each stage `s`, each named chart and each of the 200 random charts of each `k` of
`K_list`, five laws are fitted on the fit's half and read on the read's, from the chart's residue moments (section 4.5):
`free1`, `free3`, `free15` (section 5.3), `beat5` and `beat1` (the turned laws at `n = 5` and `n = 1`, each with its own
turn found by section 5.4 from `free3` and `free15` of the same chart). `D_L` is the defect of law `L` (section 6.1).
A refused law (its cause counted) has `D_L` null. Every `D` printed names its law.

**The best law** of a named chart is the law of least `D` on V6D among the five, the first in the order written on
equal values; `D_best` its `D`. `minR(L, k, s)` is the least `D_L` of the 200 random charts of `k` at `s` (nulls left
out and counted); it is formed on each set. `xi` is the noise bar of section 6.2 for the chart's read under its best law
on that set.

**The rule.** A named chart is **closed** when, on V6D, `D_best < minR(best, k, s)` (it is under every random chart of
its `k` under the same law) and `D_best < 1 - xi` (it predicts the next chart beyond what noise reaches, section 6.2);
and when, on DS, its namesake under the same law does not meet both. A null `D` of the chart under its best law on
either set makes its word `UNRESOLVED`, cause named; a chart with no random charts of its `k` (W2 under `--ks 12`) is
`UNRESOLVED`, cause `no-random`; a chart present on one set only, cause `absent`. The second clause is what makes a null
name nothing (appendix A.6); the first is the stake's rank against random charts, now read under the law the chart
itself is best at, so a chart that holds a beat is compared under the beat.

### 7.3 M1a: the text

On part L, for each named chart, on V6D and on DS: `Drate = Dboth(1)` (the free map at period 1 through the byte block, section 7.1); for `h` in 1, 2, 4, 8, 16: `Dbytes(h)` and
`Dboth(h)`. For each `k` of `K_list` at each stage, over the 200 random charts of M1: `dif_r = Dbytes(16) - Dboth(16)`
of chart `r`; `sdif`, the sample spread (E.1) of the non-null `dif_r`, and their mean. A named chart **carries what the
text does not** when its `Dbytes(16) - Dboth(16)` on V6D is above `sdif` of its `k` and stage on V6D: its word is
`CHART`; otherwise `READ` (the carrier at that chart is the byte).

### 7.4 M2: carried, by removal

**The removal the reference makes** with a chart file `Q` at stage `s` (its contract, for the record): for every
read window (windows `N/2 .. N-1`) and position `t`, the state of stage `s` is replaced by
`x' = x - sum over i of Q[i] c_i` with `c_i = sum over a of Q[i][a] (x[a] - mt[t][a])`: the chart's coordinates are set
to the position mean's, and the other `D - k` directions are left as they are; the forward then runs on from stage
`s`, the stage itself holding the state after the removal. A chart of 0 rows changes no bit (T2). For each named chart
that M1 reads closed, the operator runs the reference's `remove` with that chart, its 200 matched charts (section 3.7,
written by `match`) and the stage's position-mean file, and saves its output lines (section 2).

**The read.** From the `remove` lines: `bits_base` is the `base` line's `bits`; for the chart and for each matched chart
`r`, its `chart` line (found by `name`; the line's `sha256` must equal the file's, else the command exits with an
error) gives `bits` and `rise`, read by their `x` fields. The reference computes `bits(F)` as
`((two-level sum over the read's windows and t = 0 .. nT - 2 of term) / (Nh * (nT - 1))) / C_LN2` with
`term = -F[w][t][byte(w, t + 1)]`, the f32 log-probability widened then negated, and `rise = bits(removed) -
bits(base)`. `rmax` is the largest `rise` of the 200 matched charts; the chart is **carried** when `rise > rmax`.
Printed: the chart's share, the 200 shares (by `TPROJ` with the spread file) and rises, `rmax`.

### 7.5 M3: the window

The number varied is the budget `beta`, in bits a character: at budget `beta` the carried set is
`C(beta) = { charts closed at M1 whose rise exceeds beta }`, over every stage of V6D. `C*` is the set M2 names (closed
and carried). As in `TIERS.md` section 0, the window is the range of `beta` over which `C(beta)` is `C*`; its upper edge
is the cheapest carried chart, its lower edge the dearest dropped one:

- `bhi = min over c in C* of rise_c`;
- `blo = max` of: the rises of the closed charts not in `C*`, and `rmax_c` for every `c` in `C*` (a random chart of the
  same `k` and share is a dropped sector at that price, and below it no budget separates a chart from chance).

A chart is named `"<stage>/<name>"`; a closed chart with no `m2` line makes the word `UNRESOLVED`. With `C*` empty:
`blo`, `bhi`, `ratio` and `empty` are null and the word is `NONE`. Otherwise `empty = (bhi <= blo)`; when the window is
empty, `ratio` is null and the word is `LEVEL-RELATIVE`; else `ratio = bhi / blo` when `blo > 0` and `Infinity` (written
as the real `7ff0000000000000`) when `blo <= 0`. Water's fluid element is the model: its window `(0.0033, 0.039)` is
the dearest dropped sector's price and the cheapest carried one's, a decade. The word, for a window not empty: `TIER`
when `ratio >= 3`, else `LEVEL-RELATIVE`.

### 7.6 M4a: the turned law

**Inputs:** for each set, the chart named on the command line (the carried chart of M1 to M3) and the stage's spread
file.

**The chart's axes.**

1. If `k = 2`, one row is added: for `a = 0, 1, ..` in the spread's descending order, `v = u_a` and the two passes of
   MGS against the chart's rows; the first `v` with `nr > 0.5` is the third row (`v / nr`). Then `k = 3`.
2. `Sc = PROJ(Q, Sigma)`; `JACOBI(Sc)`, descending, signed: `er_r`, `r = 0 .. k-1`. The chart's own axes:
   `d_r[a] = sum over i ascending of er_r[i] * Q[i][a]`.
3. `kp = 3 * floor(k / 3)`, `g = kp / 3`; the **axes chart** has rows `d_0 .. d_(kp-1)`, the widest first, and the
   chart's mean. It is written as a chart file.

The axes chart is also the **control**: the old `block` cut, the widest third in group 0 and the narrowest in group 2,
whose turn is the kernel's copy `T` on rows `q g + i`. It knows nothing of the data's turn.

**The turn is found.** For `n = 1` and `n = 5`, on the axes chart's window moments (section 4.3) in the real order:
`free1`, `free3` and `free15` (section 5.3); the turn `R0(n)` by section 5.4 from `free15` at `n = 1` and from `free3`
at `n = 5`; then the turned law at `n` with `R0(n)` (section 5.3), its `D_beat(n)`; and the control, the turned law at
`n` with the copy turn (`R = T^-1`), its `D_block(n)`. Printed with `R0(n)`: section 5.4's numbers.

**The shuffles of the frames' order.** A SplitMix64 state seeded `--shuffle-seed`, seeded anew for each set. For shuffle
`r = 1 .. nshuf` in turn: for each window `w = 0 .. N-1` ascending, the list `[0, 1, 2]` is permuted by E.2 (from the
identity list each time) into `sig_w`; the same `sig_w` serve both `n`. Shuffle `r` fits, on its group sums (section
4.3): `free15` shuffled, its turn `R_r(1)`, the turned law at `n = 1` with `R_r(1)` and the shuffled exponents; and
`free3` shuffled, `R_r(5)`, the turned law at `n = 5`. `D_r(n)` its defect. A shuffle's turn is found from its own
shuffled fit, so the real order and a shuffle are read by the same steps.

**The read, per set and `n`,** with `xi(n)` the noise bar (section 6.2) of the turned law's read, and `D_ref` the free
law the turned law lies inside (`free15` at `n = 1`, `free3` at `n = 5`):

- `signal`: `D_beat(n) < 1 - xi(n)`;
- `under`: `D_free1 - D_beat(n) > xi(n)`;
- `level`: `D_beat(n) - D_ref <= xi(n)`;
- `order`: `D_beat(n) < D_r(n)` for every shuffle `r` (a refused shuffle makes `order` false).

`law(n)` holds when all four hold. The beat **is the law** when, at one `n`, `law(n)` holds on V6D and does not on DS
(a null counts as not holding). The word: `BEAT-LAW` with the list of every such `n`, ascending, else `NOT-THE-LAW`.
`signal` is what keeps a null from naming a law: on a set whose states hold no process, it fails with chance at most
`3 x 2^-20` a read (appendix A.6). `under` and `level` place the turned law against the free laws: better than one map
by more than noise reaches, and no worse than the free maps that hold every turned law at that `n`, by more than noise
reaches. `order` sets it against the same law fitted with the frames in shuffled order.

**Why there are two `n` and no `n = 15`.** At `n = 1` a byte is one sub-step: the pair from `t` to `t + 1` is one map
`S_j`, `j = t mod 5`, in frame `floor((t mod 15) / 5)`, and the frame's turn is between pairs: five maps turned, period
15. At `n = 5` a byte is one frame: the pair sees only the frame's product `M = S_4 .. S_0` and the turn at the frame's
close, so in the chart's fixed order the law is `R^f M R^-f`, one map turned, period 3; the five maps inside a byte are
not seen apart by any byte-level data. At `n = 15` a byte is a beat: the pair sees the beat's product, three frames and
three turns, one map at period 1 with nothing to set it apart from `free1`. So M4a reads `n = 1` and `n = 5`; the
kernel's process at `n = 15` stays in the kernel's own tests.

### 7.7 M5: the ring

For the chart C* names at its stage `s`, with `W1 = S2` of that stage: `ov = (sum over i ascending, r = 0, 1 of
pr * pr) / 2` with `pr = sum over a ascending of Q[i][a] * W1[r][a]`, the share of the widest plane inside the chart.
The word: `RING` when the chart is `S2` at a stage from 1 to `nS - 4`, every stage between the embedding and the place
stages (1 to 9 at the earlier shape, the stages 2 to 10 of `FOLD_THEORY.md`; 1 to 12 at `nS = 16`), else `OTHER`
with the chart's name, `ov` printed in both.

### 7.8 M6: the delta

**The process.** The tables of section 5.7 for the chart and law named, read from a tables file, with the chart they
were fitted on (for a turned law with a fitted turn, the kernel-form chart `fit` writes, section 5.5): the turned law at
the least `n` M4a names, `fit --law beat --turn fitted` on M4a's axes chart; `free1` when M4a names none. The reader runs the kernel's own process, REASON.md part 4.2, in f64,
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

**A read** with a hand-over period `Hp` (absent for the process alone; `nT - 1`, 15, 5, 1 framed): for each read window,
`reset`; for `t = 0 .. nT - 2`: if `Hp` is given and `t mod Hp = 0`, hand over at `t`; logits; `bits` of
`byte(w, t + 1)`; step `byte(w, t + 1)`. `bp` is the two-level sum of the bits over the read's windows and positions
divided by `Nh * (nT - 1)`. Alone, the process runs from `c0` and is never handed the model's chart; framed at
`nT - 1` (255 at the earlier shape, 127 at `nT = 128`), it is handed the chart at position 0 only.

**Beside it.** The model's bits `bm = bits(logp)`, by section 7.4's `bits` from the set's own `logp.f32` (natural
logarithms). The byte-pair table: on the fit's windows,
`np[u][v]`, the count of positions `t = 0 .. nT - 2` with `byte(w, t) = u` and `byte(w, t + 1) = v`, and `nu[u]` the
count with `byte(w, t) = u`; on the read's, the table's bits of a pair
`(Math.log(nu[u] + 128) - Math.log(np[u][v] + 0.5)) / C_LN2` (each sum formed first: `p1 = nu[u] + 128`,
`p2 = np[u][v] + 0.5`), and `bt` their two-level mean over the read's windows and `t = 0 .. nT - 2`. This is the
Krichevsky-Trofimov estimate, a half count on every pair of 256 bytes.

**The read:** for each of alone, `nT - 1`, 15, 5 and 1: `bp`, `bm`, `bp - bm` with its sign, and the refusals counted; and
`bt`. The process alone **meets the bar** when its `bp` is under `bt`. No bar is set on `bp - bm`.

### 7.9 The stages and the turn of the groups

In a model whose groups of 64 turn at a frame's close, a stage file holds the stream as it stands. Say the stage's
**standing** is `e`, 0, 1 or 2 places: the number that stands at `64 q + i` (`q` = 0, 1, 2; `i = 0 .. 63`) in the first
order stands at `64 ((q + e) mod 3) + i` in the file. `e` is the count of turning closes before the stage, mod 3. In
arms (a), (d) and (f), whose groups turn at each close, `e = 0` at stages 0 to 4, 1 at 5 to 9, 2 at 10 to 14 and 0 at 15;
in arms (b), (c) and (e), in V6D, DS and the synthetic sets `e = 0` at every stage. The scale a close puts on each group
(arms (a), (d), (e), (f)), a rotation learned inside the groups or stripes (arms (c), (d)) and a symbol added at a close
(arm (f)) are parts of the stream and are left in it.

**A read at one stage is unaffected**, because the standing is one fixed permutation of the 192 columns, the same at
every window and position of the file: a chart, a mean, a spread or a key made at the stage carries that permutation in
its own columns, and every coordinate, defect, share, rise, phase and bar formed from them is that of the first order
up to rounding. The random rows of section 3.6 have the same law under any permutation of their columns.

What the reader has that names more than one stage:

| read | what crosses the stages | the standing |
|---|---|---|
| the charts, `P3` included (3.2 to 3.5) | nothing: each is made at its stage and used at that stage | does not enter |
| M1, M1a, `match`, M2, M4a, `fit`, M6 | nothing: one stage a command, its charts and spread from that stage. The model run `remove` starts at stage `s` from the stream as it stands there | does not enter |
| M3 (7.5) | the rises of charts at several stages, numbers in bits a character | does not enter |
| M5 (7.7) | nothing: `ov` sets the chart against `W1` of the same stage. `--w1` is the `S2` file of the stage `--stage` names | does not enter |
| `position`, `compose`, `lags`, `rms` (E.7 to E.9) | nothing: one state file a command (a carrier without `--shape` lies on the file's columns as they stand, one with it on the columns ranked by their spread) | does not enter |
| `between` (E.9) | the `x` side is one stage and the `y` side the next, and keys of different stages are set against each other | **enters** |

**The flag.** `between` takes `--turns <e_1,...,e_W>`, one standing for each file of `--files`, in the same order. As
file `i` is read, every state is put back in the first order before anything is formed from it:
`x'[64 q + a] = x[64 ((q + e_i) mod 3) + a]`, a copy of bits; every sum, every key and every `key_sha256` is then formed
from `x'`. The summary's `inputs` carries the sha256 of the file as it stands on disk, never of `x'`. Without
the flag every standing is 0 and nothing is moved. A list of another length than `--files`, or an entry other than 0, 1
or 2, is an error. For stage files 0 to 15 of arms (a), (d) and (f) the list is `0,0,0,0,0,1,1,1,1,1,2,2,2,2,2,0`. No
other command takes the flag. This sheet reads no turn over the stages.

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
| `RSNTABL1` | `52534E5441424C31` | part E's synthetic tables (section E.0) |
| `KHAAR001` | `4B48414152303031` | `haar.mjs`'s run (section E.0) |

The alphabet `alpha` of the synthetic sets: the byte 32 and the bytes 97 to 127, 32 bytes, ascending. Constants:
`C_09` = `3feccccccccccccd` (0.9), `C_01` = `3fb999999999999a` (0.1), `C_H` = `3fe0000000000000` (0.5), `C_Q` =
`3fd0000000000000` (0.25). The sizes of T6 to T8: `N = 256` windows (`N = 1,024` in the tests at `nT = 128`, section
8.4), `k = 12` (`g = 4`), `nh = 24` hidden directions, `sigma = 2^-5`
(`3fa0000000000000`), `sigmaL = 2^-5`, `sigmap = 2^-4` (`3fb0000000000000`).

**DRAW(lg)** of a byte from logits over `alpha`, with a SplitMix64 byte stream: `mx` the largest `lg[v]` over `v` in
`alpha` ascending (a strictly larger value replaces); `ev = Math.exp(lg[v] - mx)` for `v` in `alpha` ascending;
`S = sum over alpha ascending of ev`; `u = U()` of the byte stream; `tg = u * S`; `acc = 0`; for `v` in `alpha`
ascending: `acc = acc + ev`; the first `v` with `tg < acc` is drawn; if none, the last byte of `alpha`.

### 8.2 The planted set

`synth --kind planted`: a Gaussian stream `gs` from `--seed` (`RSNPLNT1`) and a byte stream from `--useed`
(`RSNBYTP1`). In this order, every value the next of `gs`:

1. `G0`, `k + nh` rows of `D`, row-major; `QH = MGS(G0)`; `Q` its rows `0 .. k-1` (the chart), `H` its rows
   `k .. k+nh-1` (the hidden directions).
2. `mu[a] = C_Q * gs`, `a = 0 .. 191`.
3. For `j = 0 .. 4`: `O`, `k x k` row-major, `O = MGS(O)`, `A_j[i][m] = C_09 * O[i][m]`; then `b_j[i] = C_01 * gs`.
4. For `v` in `alpha` ascending, `i` ascending: `E[v][i] = C_H * gs`. Then for each `i`:
   `me = (sum over v in alpha ascending of E[v][i]) / 32`, and `E[v][i] = E[v][i] - me` for `v` in `alpha`. Every other
   row `+0.0`.
5. For `v` in `alpha` ascending: `W[v][i] = C_H * gs` for `i` ascending, then `w0[v] = C_H * gs`. For `v` outside
   `alpha`: `W[v] = +0.0`, `w0[v] = C_M64`.
6. `c0[i] = C_H * gs`.

**Pass 1, the process.** For each window `w = 0 .. N-1`: `q[i] = c0[i] + sigma * gs`; `byte(w, -1) = 32`;
`byte(w, 0) = DRAW(w0)`. For `t = 0 .. nT - 1`: `q_(w,t) = q` is kept; the logits, in the kernel's order:
`lg[v] = w0[v]`, then for `m` ascending `lg[v] = lg[v] + W[v][m] * q[m]`. If `t <= nT - 2`: `byte(w, t + 1) = DRAW(lg)`;
then the step, in the kernel's order with `j = t mod 5` and `v = byte(w, t + 1)`: `x2[i] = b_j[i]`,
`x2[i] = x2[i] + E[v][i]`, then for `m` ascending `x2[i] = x2[i] + A_j[i][m] * q[m]`, for every `i`; then
`x2[i] = x2[i] + sigma * gs` for `i` ascending; `q = T x2` when `j = 4`, else `q = x2`. If `t = nT - 1`:
`byte(w, nT) = DRAW(lg)`.

**Between the passes, the hidden scale.** The chart in the fixed order: `c_(w,t) = T^((3 - f) mod 3) q_(w,t)`,
`f = floor((t mod 15) / 5)`. Over the fit's windows and positions `0 .. nT - 1`, two-level, `nc = Nh * nT`:
`mc[i] = (sum of c[i]) / nc`; `Cc[i][i2] = (sum of (c[i] - mc[i]) * (c[i2] - mc[i2])) / nc` (`i <= i2`, each
difference first, the lower half copied); `JACOBI(Cc)` ascending; `lmin` the first eigenvalue (a refusal refuses the
set, cause `jacobi`). `sh = Math.sqrt(0.5 * lmin)`: each hidden direction holds half the chart's least variance, so the
spread's twelve widest axes are the chart's, and the 24 hidden directions together hold `12 lmin`, the variance of
twelve directions at the chart's least.

**Pass 2, the states and log-probabilities.** For each window `w = 0 .. N-1` and `t = 0 .. nT - 1`, with `c = c_(w,t)`:

- The hidden part, drawn afresh at every position: `h[l] = sh * gs`, `l = 0 .. nh-1`. The state at `t` holds `h_t`,
  and nothing at `t` or before holds `h_(t+1)`: the hidden part is never predictable.
- `eta[a] = sigmap * gs` for `a` ascending; `pe = PV(QH, eta)` (`k + nh` numbers);
  `ep[a] = eta[a] - (sum over i ascending of QH[i][a] * pe[i])`;
  `x[a] = ((mu[a] + (sum over i ascending of Q[i][a] * c[i])) + (sum over l ascending of H[l][a] * h[l])) + ep[a]`;
  written as `Math.fround(x[a])`.
- The logits `lg` of `q_(w,t)` as in pass 1; `mx` the largest `lg[v]` over `v = 0 .. 255` ascending (a strictly larger
  value replaces); `se = sum over v ascending of Math.exp(lg[v] - mx)`; `lse = mx + Math.log(se)`; the
  log-probability file: `Math.fround((lg[v] - lse) + sigmaL * gs)` for `v = 0 .. 255`. Natural logarithms of the
  planted distribution over all 256 bytes, with noise of size `sigmaL`.

`--positions` is the one flag of the shape `synth` takes; a synthetic set has one stage file at every shape. The tables
of steps 1 to 6 are drawn before any window, so two planted sets of the same seeds and `k` hold the same tables at
every `nT` and `N`, and their windows differ.

It writes `stage_00.f32`, `logp.f32`, `windows.win`, `windows.ctx` (`r[0] = 32`), `planted.chart` (`Q` and `mu`),
`planted.hidden` (`H` and `mu`, a chart file of `nh` rows), `planted.scale` (`sh`, one f64, little-endian) and `planted.tables` (`beat1` with the copy turn: mode 0,
`k`, `P = 5`, `n = 1`, `g`, `nV = 32`, its `c0`, `b`, `E`, `A`, `W`, `w0` and `alpha`). This is the beat's process run
in the kernel's frame order at a byte a sub-step, with noise of size `sigma` on every step and `sigmaL` on the
log-probabilities; states that hold the chart's numbers on `k` directions, a part of comparable size on `nh` more that
no state predicts, and noise of size `sigmap` on the rest.

**What a chart reads on it** (appendix A.7). The planted chart under `beat1` or `free15` reads the step noise alone,
`D` about `k sigma^2 / tr Cc`, `7e-4` at these sizes. A chart `Rr` of 12 rows drawn at random holds, of the hidden part
and the noise off the chart, `trCu = sh^2 |Rr H^T|_F^2 + sigmap^2 (12 - |Rr Q^T|_F^2 - |Rr H^T|_F^2)`, a fresh part
of every next state that no law predicts; its `D` under every law is at least `Lr`, about `trCu / tr(Rr Sigma Rr^T)`.
For rows drawn uniformly the expected `|Rr H^T|_F^2` is `12 x 24 / 192 = 1.5` and `|Rr Q^T|_F^2` is `0.75`, so
a random chart reads `D` near `0.46`. On a planted set of these sizes drawn with other seeds, the least `Lr` over 200
random charts was `0.339` and their least `D` under `free1` and `free15` `0.588`, against `0.0015` for `S12` and
`7.5e-4` for the planted chart.

### 8.3 The null sets

`synth --kind null`: Gaussian stream from `--seed`, byte stream from `--useed`. For each window: the `nT + 2` bytes of its
record, `r[0] = 32` and `r[1] .. r[nT + 1]` each `alpha[(u * 32) >> 64]` with `u` the byte stream's next output (exact,
`BigInt`); then for `t = 0 .. nT - 1`: `x[a] = Math.fround(sd_a * gs)` with `sd_a = 1 / (1 + a / 16)`; then for
`v = 0 .. 255` one value `gl` of `gs` and the log-probability `Math.fround(sigmaL * gl)` for `v` in `alpha`, else
`C_M64`. No state depends on another, and no byte on any state: the stream has no closed chart. The
log-probabilities of a null set are noise and not a distribution; no test reads `bm` on a null. Null 1 is seeded
`RSNNULL1`, `RSNBYTN1`; null 2 `RSNNULL2`, `RSNBYTN2`.

### 8.4 The tests

**T6, the reads find the planted process.** On the planted set, with null 1 in DS's place:

1. **The tables.** `fit --law beat --turn copy --n 1` on `planted.chart`. Every fitted entry is within its bound of
   appendix A of the planted entry: `E[v][i]` for `v` in `alpha`, `b_j[i]`, `A_j[i][m]`, the centred read-out
   `W[v][m] - Wbar[m]` and `w0[v] - w0bar` for all 256 `v` (`Wbar`, `w0bar` the means over the 256 bytes, sums
   ascending), and `c0[i]`.
2. **Closed.** M1 with `--ks 12`: `S12` reads `CLOSED`, and `D_best(S12) < Lmin`, the least over M1's 200 random
   12-row charts of the floor `Lr` of appendix A.7. Each random chart's `D` under every law is at least its `Lr` with
   chance at least `1 - 3 x 2^-20`, so `S12` is under every random chart by a derived bound, not by the draw.
3. **The bits.** M6 framed at 1 on the read's half, once on the fitted tables and once on `planted.tables`: the two
   `bp` differ by at most the bound of appendix A.4.
4. **The turn.** `free15` on `planted.chart` and its turn `R0` (section 5.4): `eps = |R0 - T^-1|_F <= Beps` of appendix
   A.8, and `Beps < 3/4`. Then `n_one = g` (Weyl: the symmetric part's eigenvalues move by at most `eps`), and `R0` is
   nearer `T^-1` than any other permutation matrix (two permutation matrices differ by at least `2` in this norm): the
   turn found is the planted turn.
5. **The beat named.** M4a on `planted.chart` (null 1's `S12` in DS's place): the word is `BEAT-LAW` and its list holds
   `n = 1`.

T6 is green when all five hold. The bounds are derived in appendix A from `sigma`, `sigmaL`, `sigmap`, `sh`, the count
of pairs and the run's own sums; none is tuned.

**T7, the two authors.** Each author runs every command of section 10 on the planted set and the two null sets (M4a
with `--nshuf 20`), `tab.mjs make` and `power` on the tables of section E.0, `haar.mjs`, and the key's commands of
section E.13 on the synthetic state files the operator hands over (draft 5's G12 and G13 sets). Every line but the
`time` line is equal by bits, compared as bytes. T7 is green when every line is.

**T8, the reader names nothing on a null.**

1. M1 on null 1 with null 2 in DS's place, `--ks 12`: no chart is closed. Each chart's `signal` clause fails on a null
   with chance at least `1 - 3 x 2^-20` (appendix A.6).
2. M4a on null 1's `S12` with null 2's `S12` in DS's place: `NOT-THE-LAW`, with `signal` false at `n = 1` and `n = 5`
   on both sets (appendix A.6).
3. Part E's nulls (section E.0): `tab.mjs power` on the twelve null tables lists a period on at most one (at the
   exchangeable rate `0.0097` a table, two or more of twelve have chance at most `66 x 0.0097^2 = 0.0063`); on each of
   the three cosine tables it lists `(15)` alone; `haar.mjs` at `KHAAR001`, 1,000 draws, `--pmax 8`: every `|zm|` and
   `|zv|` under `3.4205`.

T8 is green when all three hold.

**The tests at 128 positions.** T6, T7 and T8 stand as they are, at `nT = 256`. Beside them, at `nT = 128`:

**T6-128, the reads find the planted process at 128 positions.** `synth --kind planted` and `synth --kind null` with
the seeds of T6's sets (`RSNPLNT1`, `RSNBYTP1`; `RSNNULL1`, `RSNBYTN1`), `--N 1024 --positions 128`, then
`t6 --positions 128 --label T6-128` on them. Its five parts and their bars are T6's, each bound formed by appendix A at
this run's own counts; it is green when all five hold. The planted tables are T6's own, bit for bit (section 8.2), so
the two tests set one process against two shapes. `N = 1,024` is derived in appendix A.10: with 256 windows of 128
positions `Beps` stands above `3/4` on these tables, and part 4 has no bound to hold.

**T8-128, the reader names nothing on a null of 128 positions.** Null 1 and null 2 by T8's seeds with
`--N 1024 --positions 128`. (1) T8.1's commands with `--positions 128`: no chart is closed. (2) T8.2's:
`NOT-THE-LAW`, with `signal` false at `n = 1` and `n = 5` on both sets. Each clause fails on a null with chance at least
`1 - 3 x 2^-20` (appendix A.6, which holds at every `nT` with `Nh (nT - 1) >= 5000`; here it is 65,024). T8.3 has no
like at 128 positions: it reads the rule POSITION, which section E.0 keeps at the earlier shape. T8-128 is green when
both hold.

**T7-128, the two authors at the second shape.** Every line but the `time` line is equal by bits, compared as bytes, and
every file written is equal, for each of these. The sets are the planted set and the two null sets of T6-128 and T8-128.

1. The three `synth` runs, `t6`, and T8-128's commands.
2. On the planted set, with `--positions 128`: `charts --ks 12`, `m1` against null 1, `match`, `m4a --nshuf 20`, `fit` at
   each law `fit` takes, `m6` on the tables of each fit and on `planted.tables`; `windows` on a file of bytes each author
   is handed.
3. The stages. The operator lays in a directory `stage_01.f32`, `stage_12.f32`, `stage_13.f32` and `stage_15.f32`, each
   a copy of the planted `stage_00.f32`, with its `logp.f32`: `charts --stages 16 --positions 128` without `--ks` at
   stages 12, 13 and 15 (stage 12 names no `P3`; 13 and 15 do), and with `--ks 12` at stage 13 (a `place` line, no `P3`,
   and `madds` with the place term); `m5 --stages 16 --name S2` at stages 1, 12 and 13
   (`RING`, `RING`, `OTHER`), stage 12's `S2` file given for both `--chart` and `--w1`.
4. Part E on the null sets, whose quarters of 256 windows are above the 193 a key of full rank asks:
   `position --positions 128 --tlo 80 --vshifts 5 --cmp 15 --F 4000000000000000 --gshift 5 --Kg 4 --dwin 15`;
   `compose --positions 128 --tlo 104 --len 15`; `lags --positions 128 --tlo 1 --tstep 8 --tend 121 --kmax 3`;
   `between --positions 128 --files <null 1>,<null 2>,<null 1> --tlo 1 --tstep 8 --tend 121 --pmax 1`;
   `rms --positions 128`; `tab.mjs agree --positions 128` on the planted `windows.win`. The keys of `between` join
   independent states here, so its products `aAA_g * aBB_g` take either sign and section 9's rule for a NaN is read; its
   `inputs` hold two entries, null 1 first. `position`'s stats line reads the empty lags of E.7 (`b` holds 17 terms) and
   the null groups of `--Zu` and `--twins` (section E.0).
5. The standings. The operator makes `B1`, a copy of null 2's stage file with every state moved one place on
   (`x'[64 ((q + 1) mod 3) + a] = x[64 q + a]`), and `A2`, a copy of null 1's moved two places. `between` on
   `<null 1>,B1,A2` with `--turns 0,1,2` and item 4's other arguments, `--label` included, writes the lines of item 4's
   `between`, equal by bytes, but for the `summary` and `time` lines; with `--turns 0,2,1` it does not (the planted
   fault).
6. The refusals. Each ends with exit status 2 and leaves no output file: `position --positions 128 --Zu <real>
   --Zd <real>` (`no-bar`, section E.0); T8-128's `m1` and `m4a`, and `t6`, without `--positions` (the records' size
   does not fit); `charts` with `--positions 33`, with `--positions 257`, with `--stages 4`;
   `charts --stages 16 --stage 16`; `charts --stage 13` without `--stages`; a
   `--turns` list of two entries for three files; and the ranges of E.13, each on null 1 with `--positions 128`:
   `position --tlo 127`; `position --tlo 80 --twins 81,129`; `compose --tlo 113 --len 15`;
   `lags --tlo 125 --tstep 8 --tend 127 --kmax 3`; `between` of null 1 and null 2 with
   `--tlo 128 --tstep 8 --tend 135 --pmax 1`, and with `--tlo 9 --tstep 8 --tend 8 --pmax 1`.

T7-128 is green when every item is. **The earlier shape given by its flags:** T6's and T8.1's commands run once more with
`--positions 256` (and `--stages 13` where the command takes it) write the bytes of the runs without the flags, but for
the summary's `command` and the `time` line.

## 9. Output

**The encoding.** Every command writes `<out>.jsonl` (`synth` writes `<dir>.jsonl` beside its directory), one JSON
object a line, compact (no white space outside strings), UTF-8, a line feed after each line, written only when the
command ends without an error. A real is `{"d":<decimal>,"x":"<hex>"}` as E.12 defines `d` and `x`; a list of reals
`{"d":[...],"x":[...]}`, a null element `null` in both lists; a quantity this sheet defines as real is written as a real
even when its value is whole; an integer a JSON integer; a word a JSON string; a boolean `true` or `false`; an absent
value `null`. **A NaN** is written `{"d":"NaN","x":"7ff8000000000000"}`, whatever operation made it and whatever bits the
machine holds for it (in a list, `"NaN"` and `"7ff8000000000000"` as the elements). **A seed** printed as a
field of a line (`seed` on the `table` line, and a `seed` field of any other line) is a JSON string of its 16 hexadecimal
digits in lower case, E.12's form for hexadecimal digits, whatever letter case the command line gave. Every field listed
is always present, `null` where it does not apply. Every line starts `cmd`, `label`,
`kind`: `cmd` the command's name, `label` the `--label` given (`null` for a command that takes none), `kind` the line's
kind; then the fields below in the order written.

**The last two lines.** The `summary`: `command` (the script's base name, then each argument as given with every file
or directory argument replaced by its base name, joined by single spaces; an argument that is a comma list of files,
as `between`'s `--files` and `m3`'s `--m1` and `--m2`, is split at its commas, each element replaced by its base name,
and joined by commas again: `--files stage_00.f32,stage_00.f32`; a seed stands here in the letter case the command line
gave), `inputs` (a list of
`{"file":<base name>,"sha256":<hex>}`, `sha256` that of the file's bytes on disk, each input file once, in the order
first read; a file is known by its path as given, so one path named twice is one entry, at its first place, and two paths are
two entries though their base names or bytes be equal; the files of a comma list stand in the list's order, whatever
order the program opens them in; `t6`'s list is given below), `refusals` (an object, cause to
count, keys in byte order, `{}` when none), `madds` (`Math.round` of section 11's formula for the command at its own
sizes, evaluated as written, left to right; 0 where section 11 gives 0); for the commands of E.13 also `keys`
(an integer), `keys_refused` (an object, cause to count, keys in byte order, `{}` when none), `det_neg` (an integer),
`inversions` (an object `inv<n>` to count, keys in byte order, `{}` when none), counted as the next
paragraph says. The flags of section 2's shape are arguments like the others: `command` carries `--stages 16` and
`--positions 128` where they stood on the command line and nothing where they were absent. Then the `time` line:
`seconds`, the wall time, a real. The `time` line is the one line left out of every comparison (T7).

**The counts of keys.** What is refused carries no value and is counted only as refused. `keys` counts every key the
command forms, refused or not, each once. `keys_refused` counts the refused ones by cause. `det_neg` counts the keys that
are not refused and have `det = -1`, and `inversions` counts the keys that are not refused at each value of
`inversions`: a refused key has no `det` and no `inversions` (section E.0, item 1), whatever its cause and however far
its route ran. So in every summary `keys` equals the sum of the counts of `keys_refused` plus the sum of the counts of
`inversions`. The keys `compose` forms are listed in E.8. A command of E.13 that forms no key (`rms`, `tab.mjs power`,
`tab.mjs agree`, `haar.mjs`) writes `0`, `{}`, `0`, `{}`.

**The summary of `t6`.** `t6` runs M1 and M4a, and each of these takes one record file for its two sets (`--ctx`, section
10): in `t6` it is the planted set's, the set in V6D's place, and the null is read as a control on the same windows'
bytes. The null's states are drawn apart from every byte, its own and the planted set's alike, so it is as much a null
beside these bytes. Nothing `t6` computes reads the null's `windows.ctx`, its `logp.f32` or its `windows.win`. So its
`inputs` are eight files, in this order, whatever order the program opens them in: the planted set's `stage_00.f32`,
`logp.f32`, `windows.ctx`, `planted.chart`, `planted.hidden`, `planted.scale`, `planted.tables`; then the null's
`stage_00.f32`. Its `madds` is section 11's formula for `t6`.

| command | `kind` | fields, in order |
|---|---|---|
| `windows` | `windows` | `N`, `text_sha256`, `win_sha256`, `ctx_sha256` |
| `charts` | `stage` | `stage`, `set`, `trS`, `lam` (192, descending), `off`, `F0`, `refused` |
| | `key` | `stage`, `set`, E.12's key-line fields, `angles` (32) |
| | `place` | `stage`, `set`, `nc` (4), `eig` (the first 8 of `B`, descending), `refused` |
| | `chart` | `stage`, `set`, `name`, `alias` (`"W1"` on `S2`), `k`, `share`, `sha256` of the chart file |
| `m1` | `route` | `stage`, `set`, `h`, `mb`, `refused` |
| | `random` | `stage`, `set`, `k`, `law`, `D` (200), `minR`, `nulls` |
| | `difs` | `stage`, `set`, `k`, `dif` (200), `sdif`, `mdif` |
| | `turn` | `stage`, `set`, `name`, `n`, `cube`, `n_one`, `n_third`, `n_half`, `rA`, `sv` (`k`), `refused` |
| | `m1` | `stage`, `name`, `k`, `law` (the best), `D_V6D` (5, in law order), `D_DS` (5), `minR_V6D`, `minR_DS`, `xi_V6D`, `xi_DS`, `word` (`CLOSED`, `OPEN`, `UNRESOLVED`), `cause` |
| | `m1a` | `stage`, `name`, `k`, `set`, `Drate`, `Dbytes` (5), `Dboth` (5), `dif16`, `sdif`, `word` (`CHART`, `READ`) |
| `match` | `match` | `stage`, `name`, `k`, `st`, `al` (200), `she` (200), `share` (200) |
| `m2` | `m2` | `stage`, `name`, `k`, `share`, `bits_base`, `bits`, `rise`, `rises` (200), `shares` (200), `rmax`, `word` (`CARRIED`, `NOT-CARRIED`) |
| `m3` | `m3` | `Cstar` (names `"<stage>/<name>"`, byte order), `blo`, `bhi`, `ratio`, `empty`, `word` (`TIER`, `LEVEL-RELATIVE`, `NONE`, `UNRESOLVED`), `cause` |
| `m4a` | `axes` | `set`, `k`, `kp`, `axes` (the eigenvalues of `Sc`), `sha256` |
| | `turn` | `set`, `n`, `shuffle` (0 for the real order), `cube`, `n_one`, `n_third`, `n_half`, `rA`, `sv` (`kp`), `refused` |
| | `law` | `set`, `law` (`free1`, `free3`, `free15`, `beat`, `block`), `n` (`null` for a free law), `shuffle`, `D`, `refused` |
| | `m4a` | `set`, `n`, `D_beat`, `D_block`, `D_free1`, `D_ref`, `xi`, `D_shufmin`, `nok`, `signal`, `under`, `level`, `order`, `law` |
| | `word` | `word` (`BEAT-LAW`, `NOT-THE-LAW`), `n` (the list) |
| `fit` | `fit` | `law`, `turn` (`copy`, `fitted` or `null`), `mode`, `P`, `n`, `k`, `nV`, `refused`, `D`, `tables_sha256`, `chart_sha256` |
| `m5` | `m5` | `stage`, `name`, `ov`, `word` (`RING`, `OTHER`) |
| `m6` | `m6` | `framing` (`"alone"`, then the integers `nT - 1`, `15`, `5`, `1`), `bp`, `bm`, `diff`, `refusals` |
| | `pair` | `bt`, `word` (`UNDER-PAIR`, `OVER-PAIR`: the process alone against `bt`) |
| `synth` | `synth` | `set_kind`, `N`, `k`, `sh`, `sha256` (an object, file name to sha256, in the order written) |
| `t6` | `t6` | `E`, `b`, `A`, `W`, `w0`, `c0` (each `{"maxratio":<real>,"over":<int>}`), `S12` (M1's word), `D_best`, `Lmin`, `bits_diff`, `bits_bound`, `eps`, `Beps`, `n_one`, `m4a` (M4a's word), `m4a_n`, `word` (`GREEN`, `RED`), `cause` |
| `tab.mjs make` | `table` | `table_kind`, `cos`, `seed` (lower case), `rms`, `sha256` |

**The orders of lines.** `charts`: `stage`, `key`, `place` (the place stages, section 3.4), then a `chart` line for each
chart:
`S<k>` in the list's order, `W2`, `K<k>`, `P3` (the `place` line stands with `--ks` too, `P3` does not; section 3.5).
`m1`: the `route` lines (V6D, then DS; `h` = 1, 2, 4, 8, 16); the
`random` lines (set, then `k` in the list's order, then law in the order `free1`, `free3`, `free15`, `beat5`,
`beat1`); the `difs` lines (set, then `k`); for each named chart in the charts' order, its `turn` lines (V6D then DS,
`n` = 5 then 1), its `m1` line; then the `m1a` lines (chart, then set). `m4a`: for each set (V6D, DS): `axes`; the real
order's `turn` lines (`n` = 1, 5) and `law` lines (`free1`, `free3`, `free15`, `beat` 1, `beat` 5, `block` 1, `block`
5); for each shuffle in turn its `turn` and `law` lines (`n` = 1, then 5); the `m4a` lines (`n` = 1, 5); then the
`word` line. `m6`: alone, `nT - 1`, 15, 5, 1, then `pair`. A refused value is `null` and its cause is counted; a word that
reads a null value is `UNRESOLVED` (M1, M3) or `null` (M1a); M4a's clauses read a null as false. Part E's lines are
E.12's, with the fields E.0 lists.

## 10. Commands

Every real is 16 hexadecimal digits; every seed 16 hexadecimal digits, accepted in either letter case; lists
comma-separated. A set is a directory
(section 2). A flag not listed for the command, or given twice, is an error.

```
node fit.mjs windows --text <file> --sha256 <hex> --start <int> --stride <int> --count <N> --label <s> --out <prefix>
node fit.mjs charts --set <dir> --setname <V6D|DS|name> --ctx <file> --stage <s> [--ks <k,k,..>] --label <s> --out <prefix>
node fit.mjs m1 --v6d <dir> --ds <dir> --ctx <file> --stage <s> --charts-v6d <prefix> --charts-ds <prefix>
    --seed <seed> [--ks <k,k,..>] --label <s> --out <prefix>
node fit.mjs match --set <dir> --stage <s> --chart <file> [--name <s>] --seed <seed> --label <s> --out <prefix>
node fit.mjs m2 --remove <file> --chart <file> --matched <prefix> --spread <file> [--stage <s>] [--name <s>]
    --label <s> --out <prefix>
node fit.mjs m3 --m1 <jsonl,..> --m2 <jsonl,..> --label <s> --out <prefix>
node fit.mjs m4a --v6d <dir> --ds <dir> --ctx <file> --stage <s> --chart-v6d <file> --chart-ds <file>
    --spread-v6d <file> --spread-ds <file> --shuffle-seed <seed> [--nshuf <n>] --label <s> --out <prefix>
node fit.mjs fit --set <dir> --ctx <file> --stage <s> --chart <file> --law <free|beat> --P <P> --n <n>
    [--turn <copy|fitted>] --label <s> --out <prefix>
node fit.mjs m5 --chart <file> --name <s> --stage <s> --w1 <file> --label <s> --out <prefix>
node fit.mjs m6 --set <dir> --ctx <file> --stage <s> --chart <file> --tables <file> --label <s> --out <prefix>
node fit.mjs synth --kind <planted|null> --seed <seed> --useed <seed> --N <n> [--k <k>] --out <dir>
node fit.mjs t6 --planted <dir> --null <dir> --label <s> --out <prefix>
node tab.mjs make --kind <indep|shared3|shared8> [--cos] --seed <seed> --out <file>
```

**The flags of the shape** (section 2) and of the standings (section 7.9) are beside these, each optional, given at most
once:

| flag | the commands that take it |
|---|---|
| `--stages <nS>` and `--positions <nT>` | `charts`, `m1`, `match`, `m4a`, `fit`, `m6`, `position` |
| `--stages <nS>` alone | `m2`, `m5` |
| `--positions <nT>` alone | `windows`, `synth`, `t6`, `compose`, `lags`, `between`, `rms`, `tab.mjs agree` |
| `--turns <e_1,...,e_W>` | `between` |
| none | `m3`, `tab.mjs make`, `tab.mjs power` (its table's rows are `--rows`), `haar.mjs` |

A command that does not take one of them refuses it as any flag not listed. `--stage` is out of range outside
`0 .. nS - 1`, in every command that takes it. `m2` and `m5` read no file laid out by position; they take `--stages` for
that range, and `m5` for its ring. `position` takes `--stages` for one use, the refusal of section E.0.

`charts` writes `<prefix>_<name>.chart` for each named chart, `<prefix>_posmean.f64` and `<prefix>_spread.f64`.
`m1` reads the chart files `<prefix>_<name>.chart` of each set (V6D's list names the charts; a chart missing on DS
reads `UNRESOLVED`, cause `absent`), takes each set's `mu` from its spread file, and makes its random charts itself.
`match` writes `<prefix>_<r>.chart`, `r = 0 .. 199`; its `name` is the chart file's base name after its last `_`,
without `.chart`, unless `--name` is given; `m2` names alike, and its `stage` is `null` without `--stage`. `m2`'s
`--remove` is the saved output of the reference's `remove` (section 2) for the chart and the 200 files
`<prefix>_<r>.chart`. `m4a` writes `<prefix>_<set>_axes.chart`. `fit` writes `<prefix>.tables`, and with
`--turn fitted` also `<prefix>.chart`, the kernel-form chart. `t6` works in memory: it makes the charts of both sets at
stage 0 with `--ks 12` (setnames V6D and DS), runs M1 (`--seed RSNCHRT1`), `fit`, the turn of T6.4, M6 and M4a
(`--shuffle-seed RSNSHUF1`, 200 shuffles) itself, M1 and M4a with the planted set's `windows.ctx` as their one record
file, with `sigma`, `sigmaL` and `sigmap` of section 8.1 and `sh` from `planted.scale`, and writes only its `.jsonl`.
`--nshuf` defaults to 200.
`READER_THREADS` (1 to 4) sets the threads. On the model's states: `charts` at every stage `0 .. nS - 1` of both sets;
`m1` at every
stage with `--seed RSNCHRT1`; `match` with `--seed RSNMTCH1` on each chart `m1` reads closed; `m4a` with
`--shuffle-seed RSNSHUF1`. `fit --law free` takes `--P` 1 or 5 and `--n 1`, no `--turn`; `--law beat` takes `--P 5`,
`--n` 1 or 5, and `--turn` (`copy` for a chart whose grouping is the kernel's, as `planted.chart`; `fitted` to find the
turn by section 5.4 and fit on the kernel-form chart of section 5.5). `synth --kind null` writes `k` as `null`. Each
command exits with status 2 on a file or parameter that does not fit (section 2).

## 11. The cost (part G)

**Counted** as draft 5 counts (section E.0): a multiply, a divide, a square root, an exponential or a logarithm, and an
addition that is not part of a multiply-add each count one; forward passes of the reference apart. `N = 4,096`,
`Nh = 2,048`, `D = 192`, `Ph = Nh (nT - 1)` pairs and `Xh = Nh nT` positions a half (522,240 and 524,288 at the earlier
shape), `nS` stages, two sets, `nV <= 128` bytes a table (a text of at most 128 byte values).
`K_list = (2, 3, 4, 8, 16, 32)`. The named
charts of a stage on a set: `k` = 2, 4, 8, 16, 32 (the spread's), 2 (`W2`), 2, 4, 8, 16, 32 (the key's), and 3 (`P3`) at
the three place stages. Shorthands: `J(n) = 20 (n (n - 1) / 2)(8 n + 16) + n^2`, one JACOBI of `n`
(`J(192) = 569,186,304`);
`F(k) = D^2 k + D k^2`, `T(k) = D^2 k + D k`, a projection and a trace; `L(m) = m^3 / 6 + 2 m^2 k`, one LSB of `m`
unknowns and `k` outputs with its read; one POLAR of E.5 at most `97,738,294` (draft 5's limit of ten inversions).
For M1 a chart's laws: `MA(k) = 5 (4 F(k) + 2 T(k) + 4.5 k^3)` (M1a's five routes) and
`LAW(k) = 30 (3 F(k) + 2 D k + 2 nV D k) + L(nV + k) + L(3 (nV - 1) + 3 (k + 1)) + L(3 (nV - 1) + 15 (k + 1)) +
L(nV - 1 + 5 (k + 1)) + L(nV + k) + 2 (30 (4 k^3 + 2 nV k^2) + 3 nV k^2 + J(k) + 2 k^3)` (the residue moments of both
halves, the five LSBs, the two turned laws' turning and the two turns). For M4a and `fit`, with `kp` the chart's rows:
`MS = kp (kp + 1) + kp^2 + 2 kp + 2 + 2 nV kp` (one moment); `TU = 90 (MS + 4 kp^3 + 2 nV kp^2)` (a turned law's class
sums over the 90 groups); `FR = 3 nV kp^2 + J(kp) + 2 kp^3` (a turn); `L` at `k = kp`.

The numbers of this table are at the earlier shape, `nS = 13`, `nT = 256`:

| part | formula | multiply-adds |
|---|---|---|
| R1 the stage's mean, position means, spread | `2 nS Xh (3 D + D (D + 1) / 2)` | 2.6042e11 |
| R2 the eigen-solves (`nS` spreads, `nS` key turns, 3 place matrices a set) | `2 (2 nS + 3) J(D)` | 3.3013e10 |
| R3 the keys of the turn charts, every stage | `2 nS (Ph (4 D + D^2) + (nT - 1) D^2 + 97,738,294 + D^2)` | 5.1376e11 |
| R4 the place classes, the three place stages | `2 x 3 (Xh D + 4 D (D + 1))` | 6.0487e8 |
| R5 the state's pair moments, both halves, in classes | `2 nS x 2 (Xh D + Ph (73,920 + 2 D) + 2 Nh (nT - 15) 32 D + 28 Nh D + 2 Nh (73,920 + 2 D) + 44 (73,920 + 2 D + 2 nV D))` | 2.3551e12 |
| R6 M1a's byte block and residual moments | `2 nS x sum over h in (1, 2, 4, 8, 16) of (mb^3 / 6 + 4 D mb^2 + 9 D^2 mb + 4 mb D)`, `mb = (nV - 1) h + 1` | 1.8569e11 |
| R7 every chart's laws (M1) and routes (M1a) | `2 (200 nS x sum over k of K_list of (MA(k) + LAW(k)) + sum over named charts of (MA(k) + LAW(k) + J(k)))` | 4.5639e12 |
| R8 drawing the random charts | `200 nS x sum over k of K_list of (2 k^2 D + 4 k D)` | 1.5006e9 |
| R9 the matched charts, every named chart of V6D at most | `sum over named charts of 200 (42 (2 k^2 D + 3 k D) + 2 k D^2 + k D)` | 1.4697e11 |
| R10 M4a, two sets, `kp = 30`, 200 shuffles | `2 (REAL + 201 SHUF)`, `REAL = N nT D kp + N (nT - 1) MS + T(kp) + J(kp) + 90 MS + L(nV + kp) + 2 TU + L(nV - 1 + 5 (kp + 1)) + L(nV + kp) + 2 J(kp)`, `SHUF = 90 MS + L(3 (nV - 1) + 15 (kp + 1)) + FR + TU + L(nV - 1 + 5 (kp + 1)) + 90 MS + L(3 (nV - 1) + 3 (kp + 1)) + FR + TU + L(nV + kp)` | 1.3490e11 |
| R11 `fit` and M6, two sets, `k = 30`, `n <= 5`, five framings | `2 (FIT + M6(5))`, `FIT = N nT D k + N (nT - 1) MS + L(3 (nV - 1) + 15 (k + 1)) + L(nV - 1 + 5 (k + 1)) + TU + J(k) + Xh (k + 1)(256 + (k + 2) / 2) + (k + 1)^3 / 6 + 2 (k + 1)^2 256`, `M6(q) = Nh nT D k + Ph q (5 k^2 + 256 k + 512 + k D)` for `q` framings (`MS`, `TU` at `kp = k`) | 1.4369e11 |
| R12 T6, T8 and T7's runs on the synthetic sets | `2 S200 + 6 S20 + J(288) + 288^3 + 288^3 / 3 + J(96) + J(13)`: `S200`, `S20` the sum of R1 to R11 at `N = 256`, `nV = 32`, one stage, no place stage, `K_list = (12)`, named `k` = 12, 2, 12, `kp = k = 12`, with 200 and 20 shuffles; the last five terms appendix A's solves | 4.2679e11 |
| R13 part E's synthetic tables | `15 x 192 (10 x 2,048 x 3 + 256)` | 1.7768e8 |
| **this sheet's parts** | | **8.7665e12** |
| the key's reads (M4), draft 5's program on V6D and DS | draft 5's cells: V6D 2.8817e13, DS 2.8817e13 | 5.7634e13 |
| the key's gates kept (T7 and T8's halves): G12, G13, G15, G17, run 0 with G8 to G10 | 1.0530e13 + 1.3150e13 + 5.1522e12 + 2.0498e12 + 1.0226e12 | 3.1905e13 |
| **the whole program** | | **9.8305e13** |

In R11 the `256` of `(k + 1)(256 + (k + 2) / 2)`, of `2 (k + 1)^2 256` and of `256 k`, and `512`, count bytes and stay at
every shape; the `5` of `5 k^2` is the bound `n <= 5` and stands whatever the law's `n`.

**An arm's count,** the same formulas at `nS = 16`, `nT = 128`, two sets, `nV = 128`:

| part | `N = 4,096` | `N = 1,024` |
|---|---|---|
| R1 | 1.6026e11 | 4.0064e10 |
| R2 | 3.9843e10 | 3.9843e10 |
| R3 | 3.1649e11 | 8.1582e10 |
| R4 | 3.0288e8 | 7.6387e7 |
| R5 | 1.4426e12 | 3.6092e11 |
| R6 | 2.2854e11 | 2.2854e11 |
| R7 | 5.6170e12 | 5.6170e12 |
| R8 | 1.8469e9 | 1.8469e9 |
| R9 | 1.8082e11 | 1.8082e11 |
| R10 | 1.1882e11 | 1.0683e11 |
| R11 | 7.1805e10 | 1.8231e10 |
| **R1 to R11** | **8.1784e12** | **6.6758e12** |

T6-128, T8-128 and T7-128's runs of section 10's commands are R12's formula with `N = 1,024`, `nT = 128` in `S200` and
`S20`: 5.7317e11. The key's reads M4 have no count at this shape, because they are not read there (section E.0). These
counts are a second pair of sets', and are no part of the whole program of the table above.

**The whole program's count is 9.8305e13, under the cap of 1.0e14 by 1.69 %.** Draft 5's lane-GW sets S32 and V6Q32Z
(4.0082e12) are not read here. The largest of this sheet's parts is R7, the five laws of 1,200 random charts a stage
and set. Forward passes of V6D and DS, apart: their states, `2 x 4,096 x 256 x 2,999,424 = 6.29e12`; each removal of M2
on the read's windows from stage `s`, at most `Nh x 256 x 2,999,424 = 1.57e12`, 201 a closed chart.

**Each command's `madds`** (section 9) is its part's formula at its own sizes (its `N`, `nV` the largest `nV_ph` of
its fits, its `k`, `kp`, `nshuf`, its stage's named charts and `K_list`): `charts`, one set and stage, the share of R1
to R4 (`Xh (3 D + D (D + 1) / 2)`, `J(D)` for each eigen-solve made, the key's term, the place term at the place
stages, with `--ks` and without it); `m1`, one stage, both sets, R5, R6, R7 and R8 without the factor `nS`; `match`
one chart's term of R9; `m4a` R10 with
`nshuf + 1` for 201; `fit` `FIT`; `m6` `M6(5)` (one set); `t6` the formula below; `tab.mjs make`
`192 (10 x 2,048 x 3 + 256)`; `windows`, `m2`, `m3`, `m5`, `synth`, `tab.mjs
power`, `tab.mjs agree`, `haar.mjs` and the commands of E.13, 0 (the key's reads are counted by draft 5's cells above).
A count that differs from this table's at the model's sizes stops the run before its read.

**The count of `t6`.** It is the sum of the parts `t6` runs, each at its own sizes (`N` and `nT` of its sets, `nV = 32`,
`k = kp = 12`, `K_list = (12)`, the named charts `S12`, `W2`, `K12`):

`t6 = Math.round(2 CH + M1 + FIT + 2 M6(1) + M4A + AP)`, the terms added left to right, none rounded before the sum:

- `CH`, `charts` on one set at stage 0 with `--ks 12` (two eigen-solves, no place term), once for each set;
- `M1`, `m1` of the two sets;
- `FIT`, once. T6.1's `fit` and T6.4's `free15` with its turn are both on `planted.chart`, and `FIT` counts both already:
  the chart's coordinates and moments once, `free15`'s least squares, the turned law's, the turn and the read-out;
- `M6(1)` twice. T6.3 runs the process framed at 1, one framing of `m6`'s five, once on the fitted tables and once on
  `planted.tables`;
- `M4A`, `m4a` with 200 shuffles;
- `AP`, appendix A's five solves, `J(288) + 288^3 + 288^3 / 3 + J(96) + J(13) = 2,021,250,025`.

| part | T6 (`N = 256`, `nT = 256`) | T6-128 (`N = 1,024`, `nT = 128`) |
|---|---|---|
| `CH` | 3,099,856,438 | 4,939,812,406 |
| `M1` | 40,568,312,023.33 | 51,782,537,431.33 |
| `FIT` | 342,570,522.17 | 676,455,450.17 |
| `M6(1)` | 291,182,592 | 580,673,536 |
| `M4A` | 4,807,709,437.33 | 5,251,411,709.33 |
| **`t6`** | **54,521,920,068** | **70,772,626,500** |

## 12. Part E: the key's reads (M4)

**This part is the text of `conformance/omega/KEY_BEAT1_SHEET.md` (branch `forward/key-beat1`, draft 5's blind
author's sheet), sections 1 to 14, restated whole as sections E.1 to E.14, and the rules of the stake
`conformance/omega/KEY_BEAT1_STAKE.md`, section 6, with the paragraph of its gate G12 on the schedule carriers of
record, restated whole as sections E.15 and E.16.** In E.1 to E.14 nothing is changed but the headings' numbers and, in
E.3, E.4, E.7 to E.10 and E.13, the counts of positions, which are written in `nT` (section 2) and are the first text's
numbers at `nT = 256`, and, in E.2, E.3, E.5, E.7, E.8, E.9, E.12 and E.13, the one reading of each place
section 15 names as left with two. E.15 and E.16 are unchanged: the bars, the nulls and the
floors are the stake's, and their numbers of positions, writes and windows are the earlier shape's. Inside E.1 to E.14
"section n" means section E.n. Inside E.15 and E.16, which are
the stake's own words, "section n" means the stake's section n: its section 7 is the program of E.1 to E.13, "the
sheet, section n" is E.n, and its sections 10, 12 and 16 are the stake's run plan, its measured record and its limits,
which the reader does not need to compute anything. E.0 says how this sheet runs that program.

### E.0 How M4 runs here

**M4 is read at the earlier shape only.** At another shape part E's commands run and print their numbers, and no word of
E.15 is read from them. What each needs:

| at a shape other than `nS = 13`, `nT = 256` | |
|---|---|
| **carried**: they need `nT` and nothing else | `position` without `--Zu` and `--Zd`: its keys, `delta`, `eps`, `s_m`, `s_d`, and with their flags the spectral counts (`E`, `V`, `vmax`, `Er`, `L`, `Lse`, `kurt`), the shape distances (`H`, `Vg`, `gmax`), the twins, the carriers, the permuted read, each formed from the run's own series; `compose` (E.8), with `e_t`, its unit and its tolerance `tauE_t`; `lags`; `between`; `rms`; `tab.mjs agree`; `tab.mjs power` at any even `--rows`; `haar.mjs`, which reads no set |
| **not available** | the words of SCHEDULE, CHAIN, JOINT, ORDER, RETURN, DEPTH, POSITION and TEXT, ARCHITECTURE-15 and the floors `a'_w` |

The cause, rule by rule. SCHEDULE: `z_S` is a quantile over the unequal and dip tests of 12 writes at 256 positions,
`z_L` over 12 writes; the share 0.8 and the factor `F = 2` rest on beats and stand-ins read at 256 positions. CHAIN:
`z_C` is a quantile over 12 writes and the positions `t_0 .. 240`; its carrier is G12's. ORDER, RETURN and DEPTH: their
families count 12 writes, 11 depth keys and 32 stride positions. POSITION: its null was measured on tables of 256 rows.
JOINT reads SCHEDULE's and CHAIN's words. TEXT, as every rule of E.15, stands behind the stake's gates, and the
synthetic sets of G12 and G13 are at the earlier shape. A bar for 15 writes and 128 positions is a derivation of
its own, and this sheet makes none.

**The refusal.** `--Zu` and `--Zd` are SCHEDULE's bars, the one place where a bar of E.15 enters a command. `position`
given either of them, with `--positions` other than 256 or `--stages` other than 13, is an error: exit status 2, no
output file, and a message on standard error that holds the word `no-bar`. A refused parameter leaves no file, so it is in
no summary's `refusals`; no line of any command prints a word of E.15, at any shape. The operator of a set of another
shape gives `position` both flags of the shape. `V`, `Vg` and `F` are then numbers of the run and not clauses of
MIRROR-15.

The rest of this section, to "Part E's output", is the run at the earlier shape.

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

**Part E's output, decided here** (E.12 leaves these open; section 9's encoding and its `summary` and `time` lines hold
for part E's commands too, `madds` 0, at every shape):

1. A key line puts its identifying fields (`t`, `q`, `fit`, `k`, `w`, `carrier`, `amp`) right after `kind`, then E.12's
   key-line fields. A refused key's line carries `refused` and every other key field `null`.
2. `position` with `--carrier` makes the carrier keys only (one set of keys and one stats line an amplitude); the plain
   keys come from a run without `--carrier`. `--twins` with `--carrier` is an error.
3. A statistic that reads a refused key is `null`; `s_m`, `s_d` are `null` when any `nu_t` is; `S(p)` is `null` when
   `n_p <= 0`; a statistic whose series is shorter than `--dwin` or holds no term, or that needs `eps` or `Gd` beyond
   position `nT - 2`, is `null`. An empty lag of `rb` is no such statistic: it is `+0.0` (E.7), and `cb` and `Lse` are
   numbers. The rule is read statistic by statistic: with `b`'s series too short and `a`'s not, `E`, `V`, `Er`,
   `med_removed_b`, `sb`, `cb`, `Lse` and `kurt` are `null` (a list in each of its elements, item 4), and `L`, `vmax`
   and `med_removed_a` are numbers. When the
   series of any `k <= Kg` is too short, `H`, `pairs` and each element of `Vg` and `gmax` are `null`.
4. The `position` stats line: `t` (the list `tlo .. nT - 2`), `delta` and `eps` (a real list for each `t`, over `p = 0 ..`
   while `t + p <= nT - 2` and `p <= 33`), `s_m`, `s_d`; with `--Zu`: `n_p`, `n_unequal`, `n_dip`, `n_repeat` (integer
   lists over `p = 1 .. 32`), `S`; with `--vshifts`: `E`, `V`, `vmax`, `Er`, `L`, `med_removed_a`, `med_removed_b`,
   `sb`, `cb`, `Lse`, `kurt`; with `--gshift`: `H`, `Vg`, `gmax`, `pairs`; with `--twins`: `twin_mt`, `twin_mr`,
   `twin_ratio`. Every field of this list stands on every stats line, in this order. The fields of a group whose flag is
   not given are each `null`, one `null` a field and not a list of nulls, `n_p` included; so at a shape other than the
   earlier one the five fields of `--Zu` are always `null`. In a group whose flag is given, a list keeps its length
   and an element with no value is `null` in it; a list all of whose elements have no value is that list of nulls.
   A permutation's stats line adds `perm` last (`true`, or its number with `--nperm`), and its twin fields are
   `null`; a line that is no permutation's has no `perm` field.
5. `compose`: every line but the last two has kind `stats`, one a position `t` and then the units line. With
   `--carrier` each of them, the units line and a refused position's line included, carries `carrier` and `amp`: right
   after `t` on a position's line, right after `kind` on the units line. A position is **refused** when its composition
   reads a refused key, that is, when `K_(t+s)^q` is refused for some `s = 0 .. L-1` and some `q = 0..3`. A refused
   position gets the line `{t, refused: "key"}`: after `cmd`, `label` and `kind` it holds `t`, with `--carrier` also
   `carrier` and `amp`, then `refused`, and no other field. The command forms nothing more for that position: no
   `POLAR(M_t^q)` is formed for that `t` at any `q`, and nothing of the position is printed beside it (E.8). When any
   position is refused, `dE`, `rho`, `uE`, `dB`, `rhoB` and `uB` of the units line are each `null`. The word `key` is no
   cause of refusal and is counted in no field of the summary. A position that is not refused, per `t`: `e_m`, `beta_m`,
   `e_t`, `beta_t`, `epsC_t`, `nM2_t`, `dl_t`, `bmin_t`, `tauE_t`, `one_minus_tr`, `m_polar`; the units line:
   `units: true`, then `dE`, `rho`, `uE`, `dB`, `rhoB`, `uB`.
6. `lags`: one stats line a fit (`fit` the identifying field), fields `r`, `def`, `defw`, `h`, each a list over `k`.
   `between`: one line a key, `aAA`, `aAA_mean`, `aAA_sd`; one line a pair, `l`, `Tst`, `Tdip_lo`, `Tdip_hi`. Twin keys
   of `lags` and `between` have kind `pooled-twin`.
7. `tab.mjs power` writes one `table` line: `rows`, `cols`, `En`, `taper`, `scores`, `sweeps`, `frob_diff`, `colnorms`
   (the last three `null` without `--scores`), `refused`, `nsurr`, `swin`, `nperm` (`null` where not given), `p`
   (2 .. 33), `Tp`, `maxs`, `nge`. `tab.mjs agree` writes one `agree` line: `N`, `Ab` (`k = 1 .. 33`), `Ab_g` (16
   lists, `g = 0 .. 15`, each over `k = 1 .. 33`), `k` (2 .. 32), `kprime`, `L`, `SE`, `zt`. `haar.mjs` writes one
   `haar` line a `p` (`p`, `mean`, `var`, `zm`, `zv`) and one line `ndraw`, `pmax`, `negdiag`.
   `rms` writes one line of kind `stats`: `r`, `sg`.
8. A QL failure (sixty passes) exits with status 2 and a message naming the key.

**Part E's synthetic tables.** `tab.mjs make --kind <indep|shared3|shared8> [--cos] --seed <seed> --out <file>` writes
a table file of 256 rows of 192 f32, from one Gaussian stream `gs` (E.2) seeded `--seed`. A **1/f series** of 2,048:
for `o = 1 .. 10` in turn, `ro = 1 - 2^-o`, `co = Math.sqrt(1 - ro * ro)`; `s = gs`, `y_o[0] = s`, and for
`t = 1 .. 2047`: `s = ro * s + co * gs`, `y_o[t] = s`; the series is `x[t] = sum over o ascending of y_o[t]`, and the
table's rows are its positions `1792 .. 2047` (256 rows cut from a process of 2,048; a sum of ten processes whose times
double, a spectrum near `1/f`). `indep`: column `c = 0 .. 191` in turn is its own 1/f series. `shared3` and `shared8`:
`S` = 3 or 8 curves, each a 1/f series, `s = 0 .. S-1` in turn; then the loadings `Lo[c][s] = gs`, `c` ascending, `s`
ascending; then `tab[t][c] = (sum over s ascending of Lo[c][s] * curve_s[t]) + 0.125 * gs`, `t` ascending, then `c`
ascending. With `--cos`: `rms = Math.sqrt((sum over t, then c, ascending of tab[t][c] * tab[t][c]) / (256 * 192))`;
`uc = gs` for `c` ascending; `un = Math.sqrt((sum over c ascending of uc * uc) / 192)`; `tab[t][c] = tab[t][c] +
(rms * Math.cos((2 * PI * t) / 15)) * (uc / un)`. `PI` is `400921fb54442d18`. Each value written as `Math.fround`. **The tables of T8:**
table `i = 0 .. 14` takes as its seed the SplitMix64 output number `i + 1` of a state seeded `RSNTABL1`; tables 0 to 11
are the nulls, kind `indep`, `shared3`, `shared8` for `i mod 3` = 0, 1, 2, without `--cos`; tables 12, 13, 14 are kinds
`indep`, `shared3`, `shared8` with `--cos`. Each is read by `tab.mjs power --rows 256 --cols 192 --nsurr 3100 --swin 11
--taper --scores --seed 4B42504F53495431`. **The Haar run:** `haar.mjs --seed 4B48414152303031 --ndraw 1000 --pmax 8`
(`KHAAR001`; 16 two-sided tests, the count E.15 states for the Haar sampler).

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
`BigInt.asUintN(64, ...)` after each operation). A seed is given on the command line as 16 hexadecimal
digits, in either letter case.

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

**State file.** `N` windows of `nT` positions of `D = 192` f32 values, little-endian, no header: value `i` of position
`t` of window `j` is at byte `((j * nT + t) * 192 + i) * 4`. `N` is the file size over `768 nT` (`196,608` at
`nT = 256`); it is a multiple of 16, the rule for part E's commands (section 2 of this sheet, "What `N` is asked for").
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

**Window file.** `N` windows of `nT` bytes, window `j` at bytes `nT j .. nT j + nT - 1`; `N` is the file size over `nT`,
a multiple of 16.

**Parameters** are given by the operator on the command line (section 13): seeds, position ranges, lags, counts, and the
real numbers named `Zu`, `Zd`, `F`, `a` (amplitudes). A real parameter is given as 16 hexadecimal digits (its f64 bits).

### E.4 Fits

#### E.4.1 Pairs and centring

A **pair kind** names, for each position `t` of a set `T` of positions, an `x` state and a `y` state of the same window:

- **lag `k`** on one state file: `x = state(j, t)`, `y = state(j, t + k)`, for `t` with `t + k <= nT - 1`;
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

- `r` is the file's **rms**: per position `t = 1 .. nT - 1`,
  `mu_t[c] = (sum over j = 0..N-1 ascending of x_(j,t)[c]) / N`;
  `SS = sum over t = 1 .. nT - 1 ascending, j ascending, c ascending (one accumulator) of (x_(j,t)[c] - mu_t[c])^2`, each
  square as `e * e`; `r = Math.sqrt(SS / ((nT - 1) * N * 192))`, the denominator the exact product.
- `v_(j,0)`: the Gaussian stream of the carrier seed, window `j = 0..N-1` ascending, entry `c = 0..191` ascending.
- `B_0 = I` (ones on the diagonal, `+0.0` elsewhere); `B_(s+1) = MUL(G_s, B_s)` with `G_s` from the schedule file; so
  `v_(j,t) = B_t v_(j,0)`.
- `a` is the amplitude, a parameter.

**The shaped carrier** (when `--shape` is given) adds `a E v_(j,t)` in place of `a r v_(j,t)`. Per coordinate
`c = 0..191`: `SSc[c] = sum over t = 1 .. nT - 1 ascending, j ascending of (x_(j,t)[c] - mu_t[c])^2`, each square as
`e * e`; `sg[c] = Math.sqrt(SSc[c] / ((nT - 1) * N))`. `ord` is the list `0..191` sorted by `sg` descending, the lower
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
every key that is not refused; each command prints the count of those with `det = -1`.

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

**Position keys.** On one state file, for each quarter `q = 0..3` and each position `t` in `tlo .. nT - 2`: the quarter
fit of the lag-1 pairs at the single position `t` (`T = {t}`), and its key `K_t^q = POLAR(M)` through 5.4. When a
carrier is given, `M` is replaced by `M'` of 4.4 at lag `l = 1`, one key per amplitude.

**Cross-quarter differences.** Every key is read at positions `t = tlo .. nT - 2`. For `p = 0..33` and `t` with
`t + p <= nT - 2`: for each `q = 0..3` ascending,
`term_q = m(K_t^q, K_(t+p)^(q+2)) - (m(K_t^q, K_t^(q+1)) + m(K_(t+p)^q, K_(t+p)^(q+1))) / 2`;
`delta_t(p) = (((term_0 + term_1) + term_2) + term_3) / 4`. `eps_t(p)` is the same with `d` in place of `m`.
`nu_t = delta_t(0)`, `nue_t = eps_t(0)`.

**Units.** `s_m = (C_MAD * median over t of Math.abs(nu_t)) / Math.sqrt(2)`; `s_d` the same from `nue_t`.

**Shares**, with the parameters `Zu` and `Zd`. For `p = 1..32` and `t` in `tlo .. nT - 2 - p`:
`unequal(t, p)` is `delta_t(p) > Zu * s_m`; for `t <= nT - 3 - p`, `dip(t, p)` is
`(delta_t(p - 1) - delta_t(p)) > Zd * s_m` and `(delta_t(p + 1) - delta_t(p)) > Zd * s_m`; for `t = nT - 2 - p`,
`dip(t, p)` is false. `repeat(t, p)` is `not unequal(t, p)` or `dip(t, p)`. Per `p`: `n_p = nT - 1 - p - tlo` positions,
the counts `n_unequal(p)`, `n_dip(p)`, `n_repeat(p)` and the share `S(p) = n_repeat(p) / n_p`.

**Running median.** With an odd window `Wd` (the parameter `--dwin`), a series `y_0 .. y_(n-1)` with `n >= Wd` gives
`DT(y)`: for each `i`, `s0 = Math.min(Math.max(i - (Wd - 1) / 2, 0), n - Wd)`, `mi` the median (section 1) of
`y_(s0) .. y_(s0 + Wd - 1)`, and `DT(y)_i = y_i - mi`. Without `--dwin`, `DT(y) = y`.

**Spectral counts**, with a list of shifts `s`, one comparator shift `c` with `2c <= 33`, and the parameter `F`:
`b_t = eps_t(2c) - eps_t(c)` for `t` in `tlo .. nT - 2 - 2c` ascending, `bb = DT(b)`, `E = max of Math.abs(bb)`; for each
`s` in the list, `a_t = eps_t(s) - eps_t(c)` for `t` in `tlo .. nT - 2 - c` ascending, `aa = DT(a)`,
`V(s) = the count of entries of aa above F * E`, and `vmax(s) = max of aa`. Printed with them, from the **undetrended**
series: `Er = max of Math.abs(b)`, `L(s) = the median of a` (the median of an even-length list is the mean of its two
middle entries, the list sorted ascending), the median of the per-position medians `DT` subtracted from `a`, and the
same from `b`. **The median's spread**, from the undetrended `b`: `mb` the median of `b`; `sb = C_MAD * (the median of
Math.abs(b_t - mb))`; `bm = (sum over t ascending of b_t) / nb` with `nb` the length of `b`; `vb = sum over t ascending
of (b_t - bm) * (b_t - bm)`; for `l = 1..30`: `rb(l) = (sum over t = tlo .. nT - 2 - 2c - l ascending of (b_t - bm) *
(b_(t+l) - bm)) / vb`, and for `l >= nb`, where the sum has no term, `rb(l) = +0.0`; `cb = 1 + 2 * (sum over l
ascending of Math.max(rb(l), 0))`; for each `s`, with `na` the length
of `a`: `Lse(s) = (Math.sqrt(C_PI / 2) * sb) * Math.sqrt(cb / na)`. **The comparator's tails**, from `bb`: `m1` its
mean, `m2 = (sum of (bb_t - m1)^2) / nb` and `m4 = (sum of (bb_t - m1)^4) / nb` (each power as repeated products from
the left), `kurt = m4 / (m2 * m2) - 3`.

**Shape distances**, with a list of shifts `s`, the comparator `c` and `Kg`, for each `s` in the list: for `k = 1..Kg`
and `t` with `t + k <= nT - 2`,
`Gd_t(k) = (sum over q = 0..3 ascending, q' = 0..3 ascending, q' != q of m(K_t^q, K_(t+k)^(q'))) / 12`. For `k = 1..Kg`
and `t` in `tlo .. nT - 2 - c - k` ascending: `om_t(k) = Gd_(t+s)(k) - Gd_t(k)`, `omc_t(k) = Gd_(t+c)(k) - Gd_t(k)`;
per `k`, the series `om(k)` and `omc(k)` over `t` are replaced by `DT(om(k))` and `DT(omc(k))`.
`H = max over all those (t, k) of Math.abs(omc_t(k))`; `Vg(s) = the count of (t, k) with Math.abs(om_t(k)) > F * H`;
`gmax(s) = max of Math.abs(om_t(k))`; the count of pairs `(t, k)`.

**Twin print**, at a list of positions `t`: the quarter twins of 4.3 at those positions, keys by section 5;
`mt` = the median, over the listed positions and the six quarter pairs `q < q'`, of `m(twin K_t^q, twin K_t^(q'))`;
`mr` the same on the real keys; `ratio = mt / mr`.

**Permuted read.** With a permutation seed: `a` = the list of positions `tlo .. nT - 2` ascending, permuted by section 2.
The key read at position `tlo + i` in every quarter is the key of position `a[i]` (the same permutation in every
quarter; phases go with their keys). Every statistic of this section above the twin print is computed again on the
permuted keys and written beside the first, marked `"perm": true`.

A statistic that reads a refused key is written `null`, and the count of refused keys is printed.

### E.8 The composition statistic

On one state file, with a length `L` and positions `t = tlo .. nT - 1 - L`, per quarter `q`:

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
- **Printed beside it**, per `t` that is not refused and per `q`: `1 - tr(C_t^q) / 192` and `m(C_t^q, POLAR(M_t^q))`
  (the second through 5.4).
- **The keys the command forms**, all of them, each formed once and counted once. First the position keys `K_t'^q` at
  every `t' = tlo .. nT - 2` and `q = 0..3`, `4 (nT - 1 - tlo)` keys, whichever positions `t` are refused and however many
  compositions read a key. Then, at each position `t` that is not refused, the four keys `POLAR(M_t^q)`, `q = 0..3`. A
  position `t` is refused when one of the `4 L` position keys `K_(t+s)^q`, `s = 0 .. L-1`, `q = 0..3`, is refused, in
  order and reversed alike: that key was formed, so it is in the count of keys once and in the refused keys once, however
  many positions it refuses. At a refused position no `POLAR(M_t^q)` is formed at any `q`, so none is counted, as a key or
  as refused, and nothing of the position is printed beside it. A refused `POLAR(M_t^q)` at a position that is not refused
  is counted once, as refused; its `m(C_t^q, POLAR(M_t^q))` is `null`; it refuses no position and changes no other
  number. So with `P` positions not refused the count of keys is `4 (nT - 1 - tlo) + 4 P`.

The unit reads `3 x (nT - L - tlo)` differences.

### E.9 Pooled keys

**Position sets.** `tlo`, `tstep`, `tend`: `T = {tlo + i * tstep : i = 0, 1, ...}` with every member at most `tend` and,
for lag pairs, at most `nT - 1 - k`; for keys between files at most `nT - 1`. (With `--turns`, section 7.9, `between`
puts each file's states in the first order as it reads them.)

**Lag keys.** On one state file, for each lag `k = 1 .. kmax`: the 16 group fits and the full fit (4.2) of the lag-`k`
pairs at `T`; seventeen keys by section 5 with every quantity of section 6. Per fit `f` (the full fit and each group):
`r_f(k) = tr_1 / 192` of its lag-`k` key, with `def_1` and `defw_1` of that key (its own `Sigma`), and for `k = 2 .. kmax - 1`:
`h_f(k) = r_f(k) - Math.max(r_f(k - 1), r_f(k + 1))`.

**Keys between files.** Files `F_1 .. F_W`, in the operator's order; key `w = 1 .. W-1` is `F_w -> F_(w+1)` at `T`,
with the 16 group fits and the full fit, keys by section 5 and every quantity of section 6. For two such keys `A`,
`B` and the eight group pairs `(g, g + 8)`, `g = 0..7`, with `A^g` the key of group `g`:

- `aAB_g = (<A^g, B^(g+8)> + <A^(g+8), B^g>) / 384`; `aAA_g = <A^g, A^(g+8)> / 192`; `aBB_g` likewise;
- `l_g(A, B) = 1 - aAB_g / Math.sqrt(aAA_g * aBB_g)` (`aAA_g * aBB_g`, then the root, then the division, then
  `1 -`); a negative product gives `NaN`, written as section 9 of this sheet writes a NaN;
- `Tst(A, B) = mean / (sd / Math.sqrt(8))` over the eight `l_g` (mean and sample spread of section 1). When one of the
  eight is NaN, `Tst` is NaN, and so is a `Tdip` that reads it; none is left out of a mean or a spread. When one of the
  eight reads a refused key it is `null` and `Tst` is `null`, whatever the others are, and a `Tdip` likewise. No median,
  maximum or comparison of this sheet reads an `l_g`.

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

For a window file and `k = 1..33`: `A_j(k) = (the count of t = 0 .. nT - 1 - k with byte(j, t) == byte(j, t + k)) /
(nT - k)`. `Ab(k) = (sum over j ascending of A_j(k)) / N`; per group `g`, `Ab_g(k) = (sum over the group's j ascending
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
`label` given on the command line, `kind` (`position`, `twin`, `lag`, `between`, `pooled-twin`, `stats`,
`table`, `agree`, `haar`, `summary`), and as they apply `t`, `q`, `fit` (`"full"` or the group number), `k`, `w`, `p`,
`carrier` (the schedule file's name), `amp`, `perm`.

- **A real number** `v` is written as an object `{"d": <decimal>, "x": "<hex>"}`: `<decimal>` is JavaScript's
  `String(v)` as a JSON number, or the strings `"NaN"`, `"Infinity"`, `"-Infinity"`; `<hex>` is the 16 lowercase
  hexadecimal digits of `v`'s f64 bits, most significant first (so `1.0` is `3ff0000000000000` and `-0.0` is
  `8000000000000000`). Every NaN has the hex `7ff8000000000000`, whatever bits the machine holds for it.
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
  of keys (every key the command forms, refused or not), of refused keys by cause, of keys with `det = -1` among the keys
  that are not refused, the count of the keys that are not refused at each value of `inversions`, and the seconds from
  start to end (wall time, a JSON number; informational). A refused key has no `det` and no `inversions`: the count of
  keys is the refused keys plus the sum over the values of `inversions` (section 9 of this sheet, "The counts of keys").

With `--keys <dir>`, every key `K` is also written to `<dir>/<label>_<kind>_<t or k or w>_<q or fit>[_<carrier>_<amp
hex>].f64`, `D*D` f64 little-endian row-major.

### E.13 Commands

Every real parameter is 16 hexadecimal digits (f64 bits); every seed 16 hexadecimal digits, accepted in either letter
case; lists are comma-separated. A seed printed as a field of a line is in lower case, and the summary's `command`
holds it as given (section 9 of this sheet).

```
node fit.mjs position --x <state> --label <s> --tlo <t> --out <prefix>
    [--carrier <X.sched> --vseed <seed> --amps <a,a,...> [--shape]]
    [--Zu <real> --Zd <real>] [--vshifts <s,s,...> --cmp <c> --F <real>] [--gshift <s,s,...> --Kg <n>] [--dwin <n>]
    [--twins <t,t,...>] [--perm-seed <seed> [--nperm <n>]] [--keys <dir>] [--stages <nS>] [--positions <nT>]
node fit.mjs compose --x <state> --label <s> --tlo <t> --len <L> [--reverse]
    [--carrier <X.sched> --vseed <seed> --amps <a> [--shape]] [--positions <nT>] --out <prefix>
node fit.mjs lags --x <state> --label <s> --tlo <t> --tstep <n> --tend <t> --kmax <k> [--twins] [--keys <dir>]
    [--positions <nT>] --out <prefix>
node fit.mjs between --files <f1,f2,...,fW> --label <s> --tlo <t> --tstep <n> --tend <t> --pmax <n> [--twins]
    [--keys <dir>] [--positions <nT>] [--turns <e_1,...,e_W>] --out <prefix>
node fit.mjs rms --x <state> [--positions <nT>] --out <prefix>
node tab.mjs power --table <file> --rows <R> --cols <C> (--nsurr <n> --swin <n> | --nperm <n>) --seed <seed>
    [--taper] [--scores] --out <prefix>
node tab.mjs agree --windows <file> [--positions <nT>] --out <prefix>
node haar.mjs --seed <seed> --ndraw <n> --pmax <p> --out <prefix>
```

`position` writes a key line for every position key (every carrier amplitude, every twin) and one stats line per
amplitude (and one more per amplitude with `"perm": true` when a permutation seed is given; with `--nperm n`, `n`
permutations drawn in turn from one SplitMix64 state seeded once, each starting from the identity list, and one stats
line for each, with `"perm"` its number `1 .. n`); without `--Zu`, `--vshifts`
or `--gshift` it writes the statistics those parameters feed as absent, which is `null` in each field (section E.0,
item 4). `compose` writes one stats line per `t` and one
for the units. `rms` writes `r` and the 192 values `sg[c]` of 4.4. `power` with `--scores` writes, on its `table` line, the sweep count
of the reduction, the printed Frobenius difference, and the squared column norms of `A` in descending order. Each command exits with an error (non-zero status, message on standard error)
when an input file's size does not fit its layout, when a schedule file has fewer steps than the read needs, or when a
parameter is missing or out of its range. The status is 2 and no output file is written (section 2 of this sheet).

**The ranges of the positions,** at every shape:

| command | asked |
|---|---|
| `position` | `0 <= tlo <= nT - 2`; every `t` of `--twins` in `tlo .. nT - 2` |
| `compose` | `tlo >= 0`, `L >= 1`, `tlo + L <= nT - 1` |
| `lags` | `0 <= tlo <= nT - 1 - kmax`, `kmax >= 1`, `tstep >= 1`, `tend >= tlo` |
| `between` | `0 <= tlo <= nT - 1`, `tstep >= 1`, `tend >= tlo`, `pmax >= 1`, two files or more |

Outside them is an error; no position is dropped and no line with an empty list of positions is written. A `tend` past
the last position is no error: E.9 caps the set. A shift, a `Kg` or a `--dwin` longer than the positions hold is no error
either: its statistics are `null` by item 3 of section E.0.

Use up to four `worker_threads` if you wish, one fit or one quarter to a thread; the order of every sum stays the
sheet's whatever the threads.

### E.14 What you send back

`fit.mjs`, `tab.mjs`, `haar.mjs`, `SCRIPTS.sha256`, `LOG.md`. Say in `LOG.md` where the sheet was not enough to decide
something and what you chose. If the operator later tells you that your output differs, you will be told only the
command, the line and the first field that differs, never anyone else's code or values, at most three times; record
each such message, what you changed, and the sha256 of the changed script before and after each change.

### E.15 The rules (the stake's section 6, whole)

(This sheet's note: every rule below is read at `nS = 13`, `nT = 256` with 1,024 windows a quarter, and at no other
shape; section E.0.)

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
2. **A pair** (section 2) is `(t, t + 1)`, `t = 0 .. nT - 2`, inside one window, with the byte at `t + 1`: the byte the
   kernel's step reads to go from position `t` to `t + 1`. Position 0 has no pair into it.
3. **One mean** (section 3.1). Charts are centred by one mean over the fit's windows and all `nT` positions, not per
   position. Per-position centring removes the mean ring of positions, which is what M5 reads; M4's keys keep their own
   per-position centring (E.4).
4. **The stage numbering** (section 2). Stage file `s` is `FOLD_THEORY.md`'s stage `s + 1`: the place-in-word charts
   at its stages 11 to 13 are stage files 10 to 12, and its ring at stages 2 to 10 is stage files 1 to 9. At
   another `nS` they are the last three stage files and the files 1 to `nS - 4` (decision 38).
5. **The two widest planes** (section 3.2) are the spread's eigenvectors 0, 1 (`W1`, the same chart as `S2`, read
   once) and 2, 3 (`W2`).
6. **The key's turn charts** (section 3.3) take the planes of the symmetric part of the polar key with the least
   eigenvalues: `cos` of the angle is least there, so they are the most turned planes. The key is E.5's POLAR on the
   lag-1 cross-covariance summed over positions 0 to `nT - 2` of the fit's windows, centred per position. The key is
   computed and counted at every stage, stage 0 included, and refused only by E.5's own refusals.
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
11. **M1's laws** (section 7.2) are five: free maps at periods 1, 3 and 15 and the turned laws at `n = 5` and `n = 1`,
    each turn found from the chart's own free fit; a chart is closed under its best law against the random charts under
    the same law, with the noise bar's `signal` clause beside the rank. M1a keeps the free map at period 1 through the
    byte block at the full width (section 7.1), with a ridge `2^-10` on the byte rows of the fit's half only.
12. **M1a's split** (section 7.3) reads the pairs `t >= 14` only, where all sixteen place bytes lie in the window, for
    all three predictors at once; random charts at `h = 16` give its spread; its word is `CHART` or `READ`.
13. **M2's removal** (section 7.4): the chart's coordinates set to the position mean's at the stage, on the read's
    windows only, the rest kept, the forward run on by the reference, which writes one `remove` line a chart with its
    `bits` and `rise`; the reader reads those lines. The rise of a chart is set against the largest of 200 matched
    charts.
14. **M3's number** (section 7.5) is the budget `beta` in bits a character; the window's edges are the cheapest
    carried chart and the dearest dropped one, the dropped side including each carried chart's largest random rise.
15. **The process's tables** (section 5): each frame's `E` constrained to sum to zero by contrast coding against the
    last byte seen in that frame; unseen bytes' rows zero; `b` the intercepts at that constraint.
16. **Every law is closed form** (section 5.3): a turned law turns each pair by its frame and fits one least squares; the
    free laws at periods 3 and 15 carry a byte table a frame, so they hold every turned law.
17. **No alternating fit.** At `n = 5` a byte sees one product, so the law is one map turned (`beat5`); at `n = 15` the
    alternating update diverged on the planted chart and a byte sees one map at period 1. M4a reads `n = 1` and `5`.
18. **The turn is found from the byte tables** (section 5.4), the orthogonal matrix that best carries each frame's
    table to the next's: closed form, unique when the tables span the chart, cheap enough for every random chart. The
    maps' equations alone leave `R` free up to anything commuting with the maps, and the offsets do not turn under a
    centred chart.
19. **The read-out** (section 5.6) is fitted by least squares of the log-probabilities on the chart in the kernel's
    frame order and a constant, at all `nT` positions of the fit's windows; `c0` is the mean chart at position 0.
20. **M4a's chart** (section 7.6) is the chart's own principal axes from the fit's spread, cut to a multiple of three; a
    chart of `k = 2` gains the first spread axis it does not hold. Its rank order, the old `block` cut with the copy
    turn, is the control.
21. **The shuffles** (section 7.6): a permutation of the three frames per window from one stated stream, the same in
    the fit and the read and at both `n`; each shuffle finds its own turn from its own shuffled free fit.
22. **M4a's bar** is four clauses per `n` with the noise bar `xi` (section 6.2): `signal`, `under`, `level`,
    `order`; the beat is the law when one `n` meets them on V6D and not on DS.
23. **M5** (section 7.7) reads the overlap of the carried chart with the widest plane and whether it is `S2` at stage
    files 1 to `nS - 4`.
24. **M6** (section 7.8): the process from `c0` with the hand-over at `t mod H = 0`, turned to the kernel's frame;
    bits by the maximum-shifted log-sum-exp in index order; the byte-pair table with half counts on all 256 x 256 pairs.
25. **M4** (section 12, E.0) is draft 5's program whole on all 4,096 windows and its own quarters, with its operator
    numbers fixed; S32 and V6Q32Z are dropped to keep the cap.
26. **The synthetic sets** (section 8): a planted beat in the kernel's own order over 32 bytes, `k = 12`, noise `2^-5`
    on the process and the log-probabilities, normalised log-probabilities, 24 hidden directions at half the chart's
    least variance drawn afresh at every position, and `2^-4` on the rest; null sets of independent states and bytes.
27. **T8** (section 8.4): on a null, M1 and M4a name nothing, each read failing its `signal` clause with chance at
    least `1 - 3 x 2^-20` (appendix A.6); part E's nulls read by the binomial tail of the stake's rate.
28. **T6's bounds** (appendix A) are the self-normalised martingale bound at `delta = 2^-20` a table, with the f32 and
    f64 rounding added by count, Li's bound on the polar factor for the turn, and a fresh-part floor for random
    charts; every operation's order is stated; nothing is tuned.
29. **Output** (section 9) is E.12's encoding, compact; every real carries its bits; base names in the summary; the
    wall time on a last `time` line that no comparison reads.
30. **Cost** (section 11): this sheet's parts and M4's at the model's sizes, 9.8305e13 against the cap 1.0e14;
    forward passes apart, as draft 5 counts.
31. **Arithmetic** (section 1): `Math.exp` added to E.1's operations; Cholesky reads the lower half only; every solve's
    order stated; no FMA; the polar factor of a small matrix by JACOBI (POLARK).
32. **Seeds** (section 8.1): eleven seeds, each the ASCII of its name.
33. **The noise bar** (section 6.2): the zero prediction as the reference, the largest variance of the next chart
    estimated with the margin `9/8`, `delta = 2^-20`, `rho = 2^-40`, and a floor of 5,000 read pairs under which the
    variance's margin is not derived.
34. **The kernel-form chart** (section 5.5): a found turn is brought to the kernel's copy by its symmetric part's
    fixed space and planes, so the kernel's tables and M6 run unchanged; a turn without `g` eigenvalues near one is
    refused for the kernel.
35. **The planted turn in T6** is shown found by a bound on the turn itself, `|R0 - T^-1|_F <= Beps < 3/4` (appendix
    A.8), and the beat is shown named by M4a's own read. The decision asked for a derived bound of the found turn's `D`
    against the planted grouping's: that needs a perturbation bound of the least squares in the turn, and the turn
    bound with Weyl's inequality is the derived statement nearest it: the found turn is the planted turn.
36. **Part E's synthetic tables and Haar run** (section E.0): a generator and seeds named here; T8 reads twelve null and
    three cosine tables.
37. **The shape is told** (section 2), `--stages` and `--positions`, `13` and `256` when absent, on the commands of
    section 10's table and no others. It is not guessed from file sizes: 128 positions of `N` windows and 256 of `N / 2`
    make one size. The names are `nS` and `nT` because `T` and `S` are taken.
38. **The stages that are named by place** (sections 3.4, 7.7): the place-in-word charts are at the last three stages,
    and the ring's stages are every stage after the embedding and before those three. At `nS = 13` these are 10 to 12
    and 1 to 9, the brief's; the rule by count from the ends is the one reading of the brief that holds at every `nS`.
39. **The 256s that are bytes stay** (section 2), and the sixteen places, the fourteen classes of part E and the fifteen
    residues keep their numbers; the counts of pairs in them are formulas in `nT`.
40. **The bars that carry** (sections 6.2, 8.4, A.10): the noise bar, the null bound, T6's bounds on the tables, the
    bits and the turn, and the random charts' floor were derived in `np`, `nx`, `Nh` and `m`; they hold at every `nT`
    with those counts put in. M1's rank, M1a's spread, M3's ratio and M4a's clauses hold no count of positions but
    through `xi`.
41. **The bars that do not** (section E.0): E.15's. Part E's commands run at another shape and its words are not read
    there; `position` refuses `--Zu` and `--Zd` there, exit status 2, `no-bar`. A bar passed on the command line is
    refused at the command line, because a run that ended with nulls would leave a file that looks read.
42. **The tests at 128 positions** (section 8.4) keep T6's and T8's seeds, so the planted tables are the same and the
    shape is the one thing changed, and take `N = 1,024`: the count A.10 derives, and four quarters of 256 windows,
    enough for part E's keys.
43. **The turn of the groups** (section 7.9) enters one command, `between`, which alone sets one stage's columns against
    another's; it is told by `--turns` and undone by a copy of bits before any sum. M5 compares two charts of one stage
    and takes no flag.
44. **The summary of `t6`** (section 9). M1 and M4a take one record file for two sets, so the null's `windows.ctx` is
    read by nothing `t6` runs and is not an input; the eight files and their order are given. The second sheet said "each
    input file once" and did not say whose records serve the null.
45. **The count of `t6`** (section 11). The second sheet said "the sum of the terms of the commands it runs at its
    sizes", and `t6` runs `m6`'s process twice, at one framing each, where `m6`'s term counts five. The count of
    framings is a size of the run, so M6 is written `M6(q)`: `t6` adds `M6(1)` twice, `m6` is `M6(5)` as before.
46. **An arm's roles** (section 2): the flags and lines keep the names `V6D` and `DS` for the arm read and its control,
    so that no field changes.
47. **A NaN has one form** (sections 9, E.9, E.12). The language does not fix a NaN's bits: on x64, `Math.sqrt` of a
    negative number gives `fff8000000000000` and the literal `NaN` gives `7ff8000000000000`. So the bits written are
    fixed here and the value alone is read.
48. **`--ks` and the place stages** (section 3.5): the flag names charts and does not take away a stage's own lines. The
    second sheet withheld `P3` alone and gave the `place` line and its count to the stages, and that is kept.
49. **The summary's names and digests** (section 9): a comma list keeps its commas, a path named twice is one entry, and
    a digest is that of the bytes on disk, so an input can be checked against a set's manifest whatever `--turns` says.
50. **`position`'s stats line has one list of fields** (section E.0), `null` where a flag is not given, as section 9
    asks of every line; **an empty lag is zero** (E.7), as E.1's sum over no term is.
51. **The ranges of the positions** (section E.13) are the least that leave every read of the command one position. Past
    them the command refuses, so that a list written for 256 positions and given at 128 leaves no file.
52. **Two rules for `N`** (section 2): 16 where part E cuts sixteen groups, 32 where this sheet cuts a set in halves.
53. **A refused key in the summary's counts** (sections 9, E.5.4, E.12): what is refused carries no value and is counted
    only as refused. `det_neg` and `inversions` count the keys that are not refused; `keys` counts every key formed;
    `keys` is the refused keys plus the sum over the values of `inversions`.
54. **A refused position of `compose`** (section E.0, item 5, and E.8): refused by a position key its composition reads
    and by nothing else. The command forms nothing more there, no `POLAR(M_t^q)` at any `q`, and the summary counts the
    keys the command forms: every position key once, and four `POLAR(M_t^q)` at each position that is not refused.
55. **A printed seed** (sections 2, 9, 10, E.2, E.13) is 16 hexadecimal digits in lower case, as E.12 writes the bits of
    a real; the command line takes either letter case, and the summary's `command` keeps the one it was given.

## 14. What changed from the first sheet

An author who holds a reader of the first sheet changes exactly these, by section. Everything not listed stands.

- **Intro and 0.** Section 14 added. Threads are set by `READER_THREADS` (1 to 4, 1 when unset), never by a flag.
- **1.1.** `Math.exp` is also used in appendix A.
- **1.8 (new).** POLARK, the polar factor of a `k x k` matrix by JACOBI of `X^T X`; refusal cause `turn-rank`.
- **1.9 (new).** Turning vectors and moments by an orthogonal matrix and its powers, exponents mod 3; turning by `T^e`
  stays section 1.7's copy.
- **2.** DS's draw stated (the reference writes DS; the reader reads its states). The reference's `wpe` subcommand writes
  each model's position table for `tab.mjs power`. The reference's `remove` lines: the one tool that writes them, the
  read's windows only, their fields. `logp.f32` holds natural logarithms. Every error exits with status 2 and writes no
  file; a flag unknown or given twice is an error; missing output directories are made.
- **3.3, 3.5.** The key is computed and counted at every stage, stage 0 included, refused only by E.5. The turn charts
  are named at every stage whose key stands. `--ks` sets the spread and turn charts on any set, with no `P3`.
- **4.1.** The pair moments are kept in 29 pair classes (14 of part E by position, 15 of part L by residue); the parts
  and the 15 residue moments `Mr_j` are sums of classes. Part E's place sums are place 1 only, as before.
- **4.3.** The window moment gains `Z2`. Windows are grouped by their order `sig_w` into six groups; a law's class
  moment sums the turned group sums. The law table is new: `free1`, `free5`, `free15`, `free3`, `beat1`, `beat5`; the
  turn is `R` (found) in place of the copy; one group and the beat at `n = 15` are gone.
- **4.4.** For a law fitted with a found turn, the chart is the kernel-form chart.
- **4.5 (new).** A chart's residue moments for M1, projected from 4.1's residues.
- **5.1, 5.2.** A byte table a frame for `free3` and `free15` (`V_ph`, `last_ph` a frame); LSB carries the frames'
  contrasts, each class in one frame.
- **5.3.** Every law is closed form; the alternating fit (old 5.4) is removed, with its reason.
- **5.4 (new).** The turn `R0` by POLARK of the tables' cross matrix `Xr`; its printed numbers.
- **5.5 (new).** The kernel-form chart of a found turn; refusal cause `turn-form`.
- **5.6, 5.7** (old 5.5, 5.6). `beat5`'s kernel tables: `S_0 = (A, b)` with `E`, `S_1 .. S_4 = (I, 0)`; no tables at
  `n = 15` or for one group.
- **6.1.** The read's moments with the fit's `V_ph`; the alternating case removed; `D = 1` for the zero prediction.
- **6.2 (new).** The noise bar `xi`.
- **7.1.** The byte block serves M1a only, on part L; the part-full route is gone.
- **7.2.** M1 reads five laws a chart, its random charts too; closed under the chart's best law against the random
  charts under that law, and `D_best < 1 - xi`. Causes `no-random`, `absent`.
- **7.4.** M2 reads the reference's `remove` lines in place of log-probability files; the removal covers the read's
  windows.
- **7.5.** M3: an empty window is never `TIER`; names are `"<stage>/<name>"`; no `window` field; a closed chart
  without an `m2` line reads `UNRESOLVED`.
- **7.6.** M4a: the three cuts are replaced by the axes chart and a found turn at `n = 1` and `5`; the axes chart with
  the copy turn is the control; shuffles find their own turns; the clauses `signal`, `under`, `level`, `order` with
  `xi` replace `spread`-based `under` and `level`; no `n = 15`.
- **7.8.** M6's law and chart: the least `n` M4a names, through `fit --turn fitted`, else `free1`; `bm` from the set's
  own `logp`.
- **8.1.** Seeds `RSNTABL1`, `KHAAR001`; `nh = 24`.
- **8.2.** The planted set in two passes: 24 hidden directions at `sh = sqrt(lmin / 2)`, drawn afresh at every
  position; `eta` projected off `Q` and `H`; log-probabilities normalised over the 256 bytes before noise; the
  files `planted.hidden` and `planted.scale`.
- **8.4.** T6 has five parts (tables with the read-out centred, closed with `Lmin`, bits, the turn, the beat named);
  T8 has three (M1, M4a, part E's nulls); T7 compares every line but `time`.
- **9.** Compact JSON, every field always present, field orders and line orders for every line kind, the summary's
  base names, `inputs` a list, `refusals` an object, the `time` line last; new and changed line kinds (`difs`, `turn`,
  `axes`, `m4a`, `word`, `fit`, `synth`, `t6`, `table`).
- **10.** `m2`, `fit`, `synth`, `match`, `t6` and `tab.mjs make` have new flags; `t6` works in memory.
- **11.** Every row recomputed; the key at every stage; M1's laws; M4a with the found turn; `madds` for every command.
- **12, E.0.** Part E's open output fields decided; the generator of the synthetic tables; the Haar run's seed and
  count.
- **13.** Decisions 6, 11, 13, 15 to 18, 20 to 22, 26 to 32 changed; 33 to 36 added.
- **Appendix A.** The planted model under `free15`; the read-out centred over the bytes; the order of every operation
  (A.5); the null bound (A.6); the random chart's floor (A.7); the turn's bound (A.8).
- **Appendix B.** B.2's branches; B.3 now says every fit is one solve.

## 15. What changed from the second sheet

An author who holds a reader of the second sheet changes exactly these, by section. Everything not listed stands. With
the new flags absent, the output lines of a defined run that change are the `summary` line of `t6` (its `inputs` and its
`madds`, sections 9 and 11), in every reader, and the lines the list below names, in a reader that took the other
reading there. The result line of `t6` does not change, and no formula of a measured number changes. A line of the list
changes in its form, its field names or its counts. The items that reach a measured field are the bits of a NaN, the
`null`s of `position`'s stats line, the empty lag of `rb` and the series with no term: each says what stands in the
field. A field that holds a number under both readings holds the same number, but for `cb` and `Lse` at an empty lag.

**Where the second sheet left two readings,** this sheet gives one, at every shape. An author whose reader does otherwise
changes it, flags or none:

- the bits of a NaN are `7ff8000000000000` (sections 9, E.9, E.12);
- the summary: a comma list of files in `command`; in `inputs`, a path named twice, two paths of one base name, the order
  of a comma list, the digest of the bytes on disk (section 9);
- `charts --ks` at a place stage writes the `place` line and counts the place term (sections 3.5, 9, 11);
- `position`'s stats line: every field on every line, `null` for a group without its flag, a list with null elements for
  a group with it, `perm` last and on a permutation's line alone (section E.0, items 3 and 4);
- an empty lag of `rb` is `+0.0` (E.7); a series with no term gives `null` (section E.0, item 3);
- the `agree` line of `tab.mjs agree`: `Ab_g` is 16 lists, one a group, each over `k = 1 .. 33`, and not 33 lists of 16
  (section E.0, item 7);
- the lines of `compose`: each line a position has kind `stats`, as the units line has, and not `compose` (section E.0,
  item 5; E.12; E.13);
- the lines of `compose` under `--carrier`: each carries `carrier` and `amp`, right after `t` on a position's line and
  right after `kind` on the units line (section E.0, item 5; E.12);
- the one line of `rms` before its summary has kind `stats`, and not `rms` (section E.0, item 7; E.12);
- `keys_refused` in the `summary` line of every command of E.13, `tab.mjs power`, `tab.mjs agree` and `haar.mjs` included,
  is an object, cause to count, `{}` when none, and not an integer (sections 9, E.12);
- `det_neg` and `inversions` in the `summary` line of `position`, `compose`, `lags` and `between` count the keys that are
  not refused (sections 9, E.5.4, E.12);
- `keys`, `keys_refused`, `refusals`, `det_neg` and `inversions` in the `summary` line of `compose`: no `POLAR(M_t^q)` is
  formed or counted at a refused position (section E.0, item 5; E.8);
- `seed` on the `table` line of `tab.mjs make` is in lower case; a seed is accepted in either letter case (sections 2, 9,
  10, E.2, E.13);
- the ranges of `tlo`, `len`, `kmax`, `tstep`, `tend`, `pmax` and `--twins`, and `tend`'s cap (E.13);
- `N` a multiple of 16 for part E and `tab.mjs agree`, of 32 for the rest; one `N` for the files of `between` (section
  2).

The rest, by section:

- **Intro.** Section 15 named.
- **2.** The shape: `nS`, `nT`, the flags `--stages` and `--positions`, their ranges, the earlier shape when absent; the
  256s that count bytes and stay. In `nS` and `nT`: a set's stage files, the stage file's and `logp.f32`'s layouts and
  sizes, the window and context files' (`nT` and `nT + 2` bytes, `r[nT + 1]` the byte after), the pairs
  (`t = 0 .. nT - 2`), the position-mean file's rows. New paragraphs: the count of a window's pairs by residue; a
  trained arm's set, with the arms whose groups stand turned; what `N` is asked for.
- **3.1, 3.3.** `nx = Nh * nT`; positions `0 .. nT - 1`; the key's pairs at `t = 0 .. nT - 2`.
- **3.4, 3.5.** The place stages are `nS - 3`, `nS - 2`, `nS - 1`; `--ks` there.
- **3.6.** Unchanged: the output number `s * |K_list| + kap + 1` serves any `s`.
- **4.1.** Part L is `14 <= t <= nT - 2`; the 29 classes stand; their counts of pairs.
- **4.2, 4.3, 4.5, 5.** Unchanged in text; section 4.3's pairs are section 2's.
- **4.4.** Positions `0 .. nT - 1`.
- **6.2.** `nx = Nh * nT`, `np = Nh * (nT - 1)`; the floor of 5,000 pairs stands.
- **7.1 to 7.3, 7.5, 7.6.** Unchanged in text.
- **7.4.** The contract of `bits`: `t = 0 .. nT - 2`, over `Nh * (nT - 1)`.
- **7.7.** `RING` at stages 1 to `nS - 4`.
- **7.8.** The framing `255` is `nT - 1`; `t = 0 .. nT - 2`; divisors `Nh * (nT - 1)`; the byte-pair table's positions.
  Its
  `128` stays.
- **7.9 (new).** The standing of the groups at a stage; the reads that name more than one stage; `between`'s `--turns`.
- **8.1 to 8.3.** `synth` takes `--positions`; `t = 0 .. nT - 1`, the last step at `nT - 2`, the last byte
  `byte(w, nT)`, `nc = Nh * nT`; the null's records of `nT + 2` bytes.
- **8.4.** T6, T7 and T8 stand. New: T6-128, T8-128, T7-128, and the earlier shape given by its flags.
- **9.** The form of a NaN; comma lists, repeated files and digests; the `command` field and the shape's flags; **the
  `inputs` of `t6`: eight files, the null's `windows.ctx` not
  among them, their order given**; `m6`'s framing `nT - 1`; the `place` line at the place stages; the counts of keys;
  the letter case of a printed seed.
- **10.** The table of the shape's flags; `--stage` in `0 .. nS - 1`; `t6`'s one record file.
- **11.** `nS` and `nT` in R1 to R5, R6, R7, R8, R10 and R11, and so in every command's `madds`; `M6(q)`; an arm's
  count; **the `madds` of `t6`, `2 CH + M1 + FIT + 2 M6(1) + M4A + AP`: 54,521,920,068 on T6's sets**, for both authors.
- **12, E.0.** What of part E is carried to another shape and what is not; `position`'s refusal `no-bar`. In "Part E's
  output", items 3 and 4, position 254 is `nT - 2`: the null rule, the stats line's `t` list `tlo .. nT - 2`, and the
  lengths of its `delta` and `eps` lists; with the rules on nulls and fields named above. Items 5 and 7: the kinds and
  fields of the lines of `compose` and `rms`, a refused position, the lists of `Ab_g`.
- **E.3, E.4.1, E.4.4, E.7, E.8, E.9, E.10.2.** 255 is `nT - 1`, 254 is `nT - 2`, 253 is `nT - 3`, 256 is `nT`. E.10.1's
  `R` was a parameter and stands. E.15 and E.16 stand at the earlier shape.
- **E.2, E.5.4, E.8, E.12.** The letter case of a seed; `det` and its count for the keys that are not refused; the keys
  `compose` forms; the counts of the summary, and no line of kind `compose`.
- **E.13.** The new flags on the command lines; the table of ranges; the letter case of a seed.
- **13.** Decisions 2, 3, 4, 6, 19 and 23 written in `nS` and `nT`; 37 to 55 added.
- **Appendix A.** `nT` in A.4 and A.5; A.10 (new).
- **Appendix B.** B.1 names the NaN.

**What the fourth round changed.** An author who already changed its reader to this sheet as it stood before the fourth
round changes these three things and no other. They change `summary` lines and the `table` line of `tab.mjs make` alone:
no measured number changes, and no file but the `.jsonl` that holds such a line. The other sentences this round wrote (the
kinds and fields of the lines of `compose` and `rms`, the lists of `Ab_g`, the object `keys_refused`) name forms the sheet
already had, and ask nothing new.

1. **The counts of keys** (section 9, "The counts of keys"; E.5.4; E.12; decision 53). In every summary `det_neg` and
   `inversions` count the keys that are not refused; `keys` counts every key formed, and equals the refused keys plus
   the sum over the values of `inversions`.
2. **A refused position of `compose`** (section E.0, item 5; E.8, "The keys the command forms"; decision 54). No
   `POLAR(M_t^q)` is formed or counted at a position whose line is `{t, refused: "key"}`.
3. **A printed seed** (section 9, "A seed"; sections 2, 10, E.2 and E.13; decision 55). It is in lower case, whatever
   letter case the command line gave; the summary's `command` keeps the argument as given.

## Appendix A. The bounds of T6 and T8

**A.1 The model the planted set obeys.** On the planted set (section 8.2) with the planted chart, the reader's turned
pair at `t` under `beat1` with the copy turn (section 4.3, `f = floor((t mod 15) / 5)`) is `y = T^f c_t = q_t` and
`z = T^f c_(t+1) = x2_t`, the kernel's state before the turn: at `j = t mod 5 < 4`, `c_(t+1) = T^-f q_(t+1)` and
`q_(t+1) = x2_t`; at `j = 4`, `q_(t+1) = T x2_t` and `c_(t+1) = T^-(f+1) T x2_t = T^-f x2_t`. So, exactly,
`z = b_j + E[v] + A_j y + sigma e_t`, `v` the pair's next byte, with the reader's `y`, `z` off from these by the
rounding `dy`, `dz` of A.3. The hidden part and the noise off the chart lie in directions orthogonal to `Q` (`eta` is
projected off `Q` and `H`, and `H` is orthogonal to `Q` by MGS), so the chart reads none of them. In LSB's unknowns
(section 5.2) with design row `phi` of the pair, `z_i = phi^T Th*_i + sigma e_(t,i) + rho_i`,
`rho_i = dz_i - sum_m A_j[i][m] dy_m`, and `Th*` the planted tables in LSB's coordinates (the planted `E` sums to zero
over `alpha`, `V_0 = alpha` when all 32 bytes are seen, and then the contrast coding is exact). Under `free15` the same
holds with map `(f, j)` equal to `T^-f A_j T^f`, offset `T^-f b_j`, frame table `T^-f E`, and noise `T^-f sigma e_t`,
of the same law.

**A.2 The noise.** Order the pairs by window, then `t`. The pair's `phi` is fixed before its `e_t` is drawn: `y` is
`q_t`, and the byte `v` is drawn from the logits on `q_t` before the step's noise. So `e_t` is independent of
`phi_t` and of every earlier pair given the past, Gaussian of unit variance (the stream's Box-Muller values carry
rounding of relative size under `2^-50`, taken into `sigma' = sigma (1 + 2^-20)`). By the self-normalised bound for
vector martingales (Abbasi-Yadkori, Pal and Szepesvari, 2011, Theorem 1), for `lambda > 0` and `delta > 0`, with
probability at least `1 - delta`, for output `i`:
`||sum phi e_i||^2 over (NN + lambda I)^-1 <= 2 sigma'^2 log(det(NN + lambda I)^(1/2) det(lambda I)^(-1/2) / delta)`.
With `lambda = mu_min(NN)`, the least eigenvalue, `||NN^-1 a||^2 over (NN + lambda I) <= 2 a^T NN^-1 a`; by
Cauchy-Schwarz in that norm and a union over the `nout` outputs, for every direction `a` and output `i`, with
probability at least `1 - delta` for the table,

`|a^T (Th_i - Th*_i)| <= sqrt(a^T NN^-1 a) (rad + sqrt(np) r_i) + s_i`,
`rad = sqrt(4 sigma'^2 (ld/2 - (m/2) log lambda + log(nout / delta)))`,

with `ld = log det(NN + lambda I)`, `m` the unknowns, `np` the pairs, `r_i` A.3's bound on `|rho_i|`
(Cauchy-Schwarz: `|sum (a^T NN^-1 phi) rho_i| <= sqrt(a^T NN^-1 a) sqrt(np) r_i`), and `s_i` A.3's solve term. `a` is
a unit vector `e_p` for an entry of `b`, `A` or a contrast row of `E`; for `E[last]` it is `-sum over u of e_u`.
`delta = 2^-20`. Equivalently, `||Th_i - Th*_i||` measured by `NN` is at most `rad + sqrt(np) r_i` plus the solve term:
A.8 uses this form.

**A.3 The rounding.** `Xmax` is the largest Euclidean norm of a planted state as written to the f32 file, over all
`N` windows; `Mn = ||mu||` of `planted.chart`. A state written as f32 is off by at most `2^-24 Xmax` in norm, and the
chart's f64 arithmetic adds at most `2^-40 (Xmax + Mn)` (192 terms of size at most that, `gamma_193 < 2^-45`, and the
planted chart's departure from orthonormal, MGS's, under `2^-45`), and the noise `eta` projected off `Q` and `H`
leaves under `2^-45 Xmax` on the chart. So `|dy_m|, |dz_i| <= Dl` with
`Dl = 2^-24 Xmax (1 + 2^-20) + 2^-40 (Xmax + Mn)`, and `r_i = Dl (1 + max_j sum_m |A_j[i][m]|)` with the planted `A`.
The solve term: `NN` and `RR` are sums of at most `np` terms formed in f64 and turned exactly, and CHOL and SOLVE are
backward stable (Higham, *Accuracy and Stability of Numerical Algorithms*, 2002, Theorem 10.4); with
`ep = gamma_(np + 400 + 3 m) sqrt(m)`, `gamma_j = j u / (1 - j u)`, `u = 2^-53`, and
`ka = ||NN||_F ||NN^-1||_F (1 + 2^-20)` (`NN^-1 = SOLVE(CHOL(NN), I)`), when `lambda > 0` and `ep ka < 1`:
`s_i = (2 ep ka / (1 - ep ka)) ||Th_i||_2`, else T6 reads red, cause `conditioning`.

**A.4 The read-out, `c0` and the bits.** The log-probabilities are `lg_v - lse(lg) + sigmaL g_v`; `lse` is common to the
256 bytes, so the centred responses `lp_v - (sum over u of lp_u) / 256` are exactly linear in `[q_t; 1]` with the
centred planted read-out (`W[v] - Wbar`, `w0[v] - w0bar`) and Gaussian noise `sigmaL (g_v - gbar)` of variance under
`sigmaL^2`. The fitted read-out centred over the bytes is the least-squares fit of the centred responses (least squares
is linear in its outputs), so the bound of A.2 holds for it with `phi = [q_t; 1]`, `m = k + 1`, `nout = 256`,
`sigmaL' = sigmaL (1 + 2^-20)` in place of `sigma'`, the positions `0 .. nT - 1` of the fit's windows as the pairs
(`np = Nh x nT`; the noise is drawn after `q_t` is fixed), `a^T NN^-1 a` for the entry's row, and
`r_v = 2^-23 Lm + Dl sum_m |W[v][m] - Wbar[m]|` with the planted `W`, `Lm` the largest `|logp|` over the fit's windows.
`c0`: the mean of `Nh` values `c0 + sigma g` plus rounding: `|c0_fit[i] - c0[i]| <= sigma' sqrt(2 log(2 k / delta) /
Nh) + Dl`. The bits: framed at 1 the two runs hand over the same chart at every byte, so they differ only in the
read-out, and a common shift of the logits moves no bit: for every byte,
`|lse(lg) - lg_b - (lse(lg') - lg'_b)| <= 2 max_v |lgc_v - lgc'_v|`, `lgc` the logits centred over the bytes, so
`|bp - bp'| <= (2 / C_LN2) (two-level sum over the read pairs of max_v (be(w0_v) + sum_m be(W[v][m]) |c_m|)) / (Nh x
(nT - 1)) + 2^-40 (1 +
Lg)`, `be` the centred entries' bounds, `c` the chart handed over, `Lg` the largest `|lg_v|` over both
runs and all read pairs (the arithmetic of 256 exponentials, a sum of 256 terms and one logarithm). Three events carry
T6.1 and T6.3: the process's tables, the read-out (and with it the bits clause), and `c0`, each at chance at least
`1 - 2^-20`.

**A.5 The order of the operations.** Every bound is formed in this order, each sum over its index ascending:
`lambda` the least eigenvalue of `JACOBI(NN)`; `L2 = CHOL(NN + lambda I)` (`lambda` added to each diagonal entry);
`ld = 2 * (sum over j of Math.log(L2[j][j]))`; `inner = ((ld / 2) - ((m / 2) * Math.log(lambda))) +
Math.log(nout / 2^-20)`; `rad = Math.sqrt((4 * (sigma' * sigma')) * inner)`; `NNi = SOLVE(CHOL(NN), I)`;
`q = sum over the pairs (p, p2) of a's nonzero entries, p then p2 ascending, of (a_p * NNi[p][p2]) * a_p2`;
`bound = (Math.sqrt(q) * (rad + (Math.sqrt(np) * r_i))) + s_i`; `ka = (||NN||_F * ||NNi||_F) * (1 + 2^-20)`;
`ep = gamma((np + 400) + (3 * m)) * Math.sqrt(m)` with `gamma(j) = (j * 2^-53) / (1 - (j * 2^-53))`;
`s_i = (((2 * ep) * ka) / (1 - (ep * ka))) * ||Th_i||_2`. The bits bound:
`((2 / C_LN2) * S) / (Nh * (nT - 1)) + 2^-40 * (1 + Lg)` with `S` the two-level sum of the per-pair maxima, each
`be(w0_v) + (sum over m of be(W[v][m]) * Math.abs(c_m))`. `maxratio` is the largest `error / bound` over a table's
entries (`error = Math.abs(fitted - planted)`), `over` the count of entries with `error > bound`. Every bound and
every ratio is computed by `t6` in this order, so two authors print the same bits.

**A.6 Why a null names nothing.** Take a set whose states are independent Gaussian vectors from position to position
and window to window (any covariance) and whose bytes are independent of the states: the null sets. Fix a chart of
`k` rows, centred by the fit's mean `mu`, and a law fitted on the fit's half. On the read's half let `P_t` be the law's
prediction of `z_t = c_(t+1)` in the chart's own coordinates (for a turned law, turned back), `m = E z` and
`s = ||Cov z||`. `P_t` depends on the fit's half, on `c_t` and on the bytes only, so `z_t` is independent of `P_t` and
of every earlier pair: `Mt = sum (z_t - m) . P_t` is a martingale with increments Gaussian given the past, of variance
at most `s |P_t|^2`.

1. `tz - NUM = sum (2 z . P - |P|^2) = 2 Mt + sum (2 m . P - |P|^2) <= 2 Mt + np |m|^2`.
2. The scalar self-normalised bound (A.2's theorem at one dimension) with `V = sum |P_t|^2` and a fixed
   `rho > 0`: `|Mt| <= sqrt(2 s (V + rho) (0.5 log((V + rho) / rho) + log(1 / delta)))` with chance at least
   `1 - delta`. `|P_t| <= |z_t - P_t| + |z_t|`, so `V <= (sqrt(NUM) + sqrt(tz))^2 = Qd`, and the bound grows with `V`.
3. `m = Q (E x - mu)` is the error of a mean of `nx` independent Gaussian vectors, so `|m|^2 <= s (k + 2 sqrt(k x) +
   2 x) / nx` with chance at least `1 - e^-x` (Laurent and Massart, 2000, Lemma 1, on `Cov` scaled by `s`).
4. `sh = (9/8) lmax`: with `v` the top eigenvector of `Cov z`, `np v^T Cz v / s` is a chi-square of `np - 1` degrees
   of freedom, at least `np - 1 - 2 sqrt((np - 1) x)` with chance at least `1 - e^-x`; at `np >= 5,000` and
   `x = 20 ln 2` that is above `(8/9) np` with room `0.006`, so `sh >= s`.
5. The f32 rounding of the states moves each by at most `2^-24` of itself; its share of `Mt` is under `2^-20 Qd`.

So with chance at least `1 - 3 x 2^-20`, `1 - D = (tz - NUM) / tz <= xi` (section 6.2), and `signal`, `D < 1 - xi`,
fails. This holds for every law and chart, whatever was fitted on the fit's half: M1 names no chart closed and M4a no
law on a null set, each read failing with chance at most `3 x 2^-20`.

**A.7 The floor of a random chart on the planted set.** For a chart `Rr` (orthonormal rows) on the planted set, the
next chart is `z = Rr (x_(t+1) - mu_fit) = w_t + u_t` with `u_t = Rr (H^T h_(t+1) + ep_(t+1))`: the hidden part and the
noise off the chart, drawn afresh at `t + 1`, independent of `w_t`, of `c_t`, of the byte and of the fit's half. Its
covariance `Cu = Rr (sh^2 H^T H + sigmap^2 Pp) Rr^T`, `Pp` the projection off `Q` and `H`, has trace
`trCu = sh^2 hR + sigmap^2 (k - qR - hR)` with `hR = |Rr H^T|_F^2` and `qR = |Rr Q^T|_F^2`, and largest eigenvalue at
most `su = max(sh^2, sigmap^2)`. For any law's prediction `P_t`: `NUM = U + Vw - 2 Mu` with `U = sum |u_t|^2`,
`Vw = sum |w_t - P_t|^2` and `Mu = sum u_t . (P_t - w_t)` a martingale as in A.6. Then, with chance at least
`1 - 3 x 2^-20`: `U >= np trCu - 2 su sqrt(k np xL)` and `U <= np trCu + 2 su sqrt(k np xL) + 2 su xL` (Laurent and
Massart's two tails); `|Mu| <= sqrt(2 su (Vw + rho)
Lv)`, so `Vw - 2 |Mu| >= -2 su Lv - rho`; hence

`D >= Lr = ((np * trCu - 2 * su * Math.sqrt(k * np * xL)) - 2 * su * Lv - rho) / tz - rt`,

with `Lv = 0.5 * Math.log((Vmax + rho) / rho) + xL`, `Vmax = 2 NUMmax + 2 (np trCu + 2 su sqrt(k np xL) + 2 su xL)` (a
bound on `Vw`, `NUMmax` the largest `NUM` of the chart's five laws), `xL = 20 ln 2`, `rho = 2^-40`, `tz` the chart's
read `tz`, and `rt = (2^-23 * Math.sqrt(XS * NUMmax)) / tz` for the f32 rounding, `XS` the sum of `|x|^2` over the read's
states. `t6` forms `Lr` for each of M1's 200 random charts in this order and prints `Lmin`, their least. T6.2 reads
`D_best(S12) < Lmin`: then `S12` is under every random chart, under every law, by a derived bound.

**A.8 The bound on the turn.** On `planted.chart`, `free15` is A.1's law with tables `E*_ph = T^-ph E`, so
`Xr* = sum E*_(ph+1) E*_ph^T = T^-1 S*`, `S* = sum over ph, v of E*_ph[v] E*_ph[v]^T`, and POLARK of `Xr*` is `T^-1`.
The fitted `Xr` differs by `dX = dA^T B + A*^T dB`, `B` the stack of the fitted rows `E_ph[v]` (`3 x 32` rows of `k`),
`A*` the stack of the planted rows `E*_(ph+1)[v]`, and `dA`, `dB` the same stack of errors in two orders. By A.2, for
each output `i`, the errors of the 96 rows are `Ctr dth_i`, `Ctr` the map from the contrast unknowns to the rows (the
row of `last` minus the sum of the others), and `|Ctr dth_i|^2 <= nuE (rad + sqrt(np) r_i)^2` plus the solve term,
with `nuE` the largest eigenvalue of `Ctr NNi Ctr^T` (`JACOBI` of `96 x 96`). So
`|dA|_F = |dB|_F <= dS = Math.sqrt(k * nuE) * (rad + Math.sqrt(np) * rmax) + Math.sqrt(96 * k) * smax` and
`|dX|_F <= dS (|B|_2 + |A*|_2)`, the spectral norms the square roots of the largest eigenvalues of `MULTN(B, B)` and
`S*` (`JACOBI` of `k x k`). Li's bound on the polar factor (R.-C. Li, *New perturbation bounds for the unitary polar
factor*, SIAM J. Matrix Anal. Appl. 16, 1995, Theorem 1), for square nonsingular matrices:
`|R0 - T^-1|_F <= Beps = 2 |dX|_F / (smin(Xr) + smin(Xr*))`, `smin(Xr)` the least singular value POLARK prints,
`smin(Xr*)` the least eigenvalue of `S*`. With chance at least `1 - 2^-20`, `eps <= Beps`. On a planted set of these
sizes drawn with other seeds, `eps = 5.3e-3` and `Beps = 0.584`: the bound holds the found turn within
`3/4` of the planted one, so the found turn's symmetric part has `g` eigenvalues above `1/4` and `R0` is nearer `T^-1`
than any other permutation matrix.

**A.9 Why they are not tuned.** Every number in A.2 to A.8 is a count of the run (`np`, `m`, `k`, `Nh`, `nV`), a size
the synthetic set states (`sigma`, `sigmaL`, `sigmap`, `sh`), a quantity the run computes (`NN`, `ld`, `lambda`, the
tables, `R0`) or a constant of the arithmetic (`u`, `2^-24`) or of the bounds (`delta = 2^-20`, `rho = 2^-40`, the
margin `9/8` and its floor of 5,000 pairs). The bounds fall as `sigma sqrt(log np / np)` over the design's spread, so a
larger set holds the tables and the turn closer by that law and by no chosen factor.

**A.10 The bounds at another shape.** Nothing in A.1 to A.9 asks for 256 positions. The steps, each with the counts it
holds:

1. *The model* (A.1) is an identity of one pair, so it holds at every `t` and `nT`.
2. *The noise* (A.2). The order of the pairs, by window and then `t`, and the martingale do not see `nT`. The process's
   pairs are `np = Nh (nT - 1)`; the unknowns `m` (96 for `beat1`, 288 for `free15`, 13 for the read-out), `nout` and
   `delta` do not hold it. `ld`, `lambda` and `NN^-1` are the run's own.
3. *The rounding* (A.3). `gamma_(np + 400 + 3 m)` takes the `np` of its fit; `Dl` and `r_i` are bounds a pair.
4. *The read-out, `c0` and the bits* (A.4). `np = Nh nT` positions; `c0` is a mean of `Nh` values; the bits are a mean
   over `Nh (nT - 1)` pairs, the divisor of both `bp`.
5. *The null* (A.6). Its three events are the martingale over `np = Nh (nT - 1)` read pairs, the stage mean over
   `nx = Nh nT` states, and the chi-square of `np - 1` degrees of freedom at `np >= 5,000`. So `signal` fails on a null
   with chance at least `1 - 3 x 2^-20` at every `nT` with `Nh (nT - 1) >= 5,000`.
6. *The random chart's floor* (A.7) is the same chi-square and martingale at `np = Nh (nT - 1)`.
7. *The turn* (A.8). `free15` finds each frame's table from the pairs of that frame's five residues. By section 2's
   `c_j` a window of 256 positions gives each frame `5 x 17 = 85` pairs. A window of 128 gives frame 0 `5 x 9 = 45`,
   frame 1 `2 x 9 + 3 x 8 = 42` and frame 2 `5 x 8 = 40`; at `n = 5` the frames `t mod 3` have 43, 42 and 42.
   In `dS = sqrt(k nuE) (rad + ..) + ..` the factor `nuE` is the largest eigenvalue of an inverse moment and falls as one
   over the pairs of the leanest frame, `rad` moves by a logarithm of the counts, and the tables and `S*` are the
   planted set's and do not move. So `Beps` goes as `1 / sqrt(p)`, `p` the fit's pairs in the leanest frame.

**Why the tests at 128 positions take `N = 1,024`.** T6's set has `p = 128 x 85 = 10,880`. T6.4 needs `Beps < 3/4`, and on
T6's seeds `Beps` is `0.6633` at `p = 10,880`. T6-128 has the same tables, so by step 7 its `Beps` is about
`0.6633 sqrt(10,880 / p)`: at `N = 256`, `p = 5,120` and `0.967`, above `3/4`; at `N = 512`, `p = 10,240` and `0.684`, a
room of a tenth, less than the draw of the windows moves it; at `N = 1,024`, `p = 20,480` and `0.483`. The law was
set against planted processes of these sizes drawn with other seeds, the bound without its rounding terms: from 256
windows of 256 positions to the other set, on one seed's tables, `Beps` was multiplied by `1.32` to `1.60` at 256
windows of 128 (law `1.46`; 8 seeds), by `0.98` to `1.15` at 512 (law `1.03`; 8 seeds) and by `0.67` to `0.85` at 1,024
(law `0.73`; 5 seeds). At the largest of the last, T6-128's is `0.563`. `N` is chosen here, before either reader
has run at this shape, and the bound the test holds is the one `t6` forms.

## Appendix B. Why the two authors agree by bits

**B.1 The arithmetic is a fixed program.** Node's numbers are IEEE-754 binary64; `+`, `-`, `*`, `/` and `Math.sqrt`
are correctly rounded to nearest, ties to even, and ECMAScript fixes each operation's result: no fused multiply-add, no
extended precision, no reassociation. An f32 read through a `Float32Array` or `Math.fround` is exact. `Math.exp`,
`Math.log`, `Math.cos`, `Math.sin` and `Math.acos` are not fixed by the language; both authors run the one Node
binary whose sha256 is logged (section 0), so a call with the same argument returns the same bits. Every sum in this
sheet has its order stated (section 1.2 and every formula), every loop its bounds, every tie its rule; threads hold
whole stages or charts and do not split a sum. A NaN's bits are the one thing of a value the language leaves open; no
operation reads them, and section 9 writes them as one pattern. So each command is one sequence of operations on its
input's bits.

**B.2 The branches depend only on bits already equal.** The branches are: a pivot not above 0 in CHOL, a non-finite
value in the process, `apq == 0` and `|th| > 2^500` in JACOBI, the refusal test after the twentieth sweep, the sign
and order of eigenvectors, the bisection's comparisons, POLARK's rank test, the kernel-form chart's plane tests, the axes
chart's extra row's test, the shuffles' draws, and M1 to M6's bars and clauses. Each compares numbers computed earlier in the same fixed order; by induction on
the operations, both authors hold equal bits at each branch and take it alike.

**B.3 Every fit is one solve.** Every law of section 5.3 is one LSB: a fixed set of sums, one CHOL and one SOLVE at a
size fixed by the law and the bytes seen. The turn of section 5.4 is one product of tables, one JACOBI of `k x k` and
one product. None holds a convergence test, so no tolerance decides how many operations run; the first sheet's
alternating fit, whose length was fixed but whose result rose without bound at `n = 15`, is gone. The only branches
are refusals (a pivot, a rank) and comparisons of bits that B.1 and B.2 make equal.

**B.4 Where bits differ.** Two authors who read the same sheet differ only where one of them has not done what it
says. The operator's message of section 0 names the command, the line and the first field, and the sheet's order
fixes which operation produced it.
