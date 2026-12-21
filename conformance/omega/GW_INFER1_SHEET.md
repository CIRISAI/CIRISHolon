# The blind author's sheet

This sheet is the whole of what you are given. Write three Node scripts from it. Nothing here tells you what result
to expect, and nothing here says what your scripts will be compared with. Do not guess; compute what the sheet defines.

## 0. Before you start

**What you must not open, search or fetch,** for the whole session: any repository or website of the CIRIS projects
(CIRISHolon, CIRISStudy, RATCHET, CIRISKernel, CIRISHarness, CIRISOntology, ciris.ai) in any form (a clone, a raw file,
a web page, a search result, a package); any source code, model card or weights page of a byte-level model named
"GoldWorm", "goldworm" or "kindscope"; any ONNX graph, core file, logits file or timing file you did not write yourself,
except the files the operator hands you at the steps below. Use no notes from another session.

**What to log.** Start the session outside any repository. Before writing anything, record in `LOG.md`: the working
directory, the date and time (UTC), `node --version`, the list of files your harness loaded into your context at start
(instruction files, memory files, project files; write "none" if none), and the list of every file you open or fetch
during the session, appended as you go, with its path and why. Record every question you ask the operator and every
answer.

**What you return.** Three scripts, each one file, run by Node 22 with no packages (only Node's built-in modules such
as `fs`, `path`, `crypto`, `process`):

1. `gen.mjs`: writes every core and every sequence of sections 3 to 5, and a file `gen.sha256` with the sha256 of each.
   Command: `node gen.mjs --out <dir> [--skeleton <file>]`. Without `--skeleton` it writes every file of sections 4 and 5
   except the six `K` cores; with it, all of them. File names are exactly those of sections 4 and 5, in `<dir>`.
2. `eval.mjs`: evaluates the function of section 6 on one core and one sequence and writes the outputs of section 7.
3. `cmp.mjs`: compares two logits files (section 8) and computes the timing statistics of section 9 from raw timing
   files.

and `LOG.md`, and a file `SCRIPTS.sha256` with the sha256 of each of the three scripts as returned.

**Digest files** (`gen.sha256`, `SCRIPTS.sha256`) are in the format of the `sha256sum` tool: one line per file, the 64
lowercase hexadecimal digits, two spaces, the bare file name, a line feed; lines sorted by file name in byte order;
`gen.sha256` lists every core, sequence and `.reset` file written.

## 1. Arithmetic

Every real value is an IEEE 754 binary32 number (f32). Every operation is one of: addition, subtraction,
multiplication, division, square root, negation, `floor`, comparison, and the integer and bit operations named below.
**Round to f32 after each single operation** (in JavaScript: `Math.fround` of the result of each `+`, `-`, `*`, `/` and
`Math.sqrt` on f32 inputs). Never fuse a multiply and an add; never reorder or regroup a sum; every sum runs in the
order the sheet writes it, left to right, starting from `+0.0` unless the sheet says otherwise. These definitions hold
throughout:

- **Negation** flips the sign bit, also on `+0.0` and `-0.0`.
- **Signed zeros and subnormals** are kept as IEEE gives them; nothing is flushed to zero.
- **Constants** are given by their f32 bit patterns (hexadecimal) and must be built from those bits (for example with a
  `DataView`), never from a decimal literal.
- **`2^k`** for an integer `k` is built by writing the exponent field: the f32 with bits `(k + 127) << 23` for
  `-126 <= k <= 127`.
- **Integer conversion of an integral f32 `k`** (`i32(k)`) truncates; it is only applied where `k` is already an integer.
- **Arrays** are row-major: a matrix with `R` rows and `C` columns stores row `r` at elements `r*C .. r*C + C - 1`. Each
  row of a weight matrix gives one output (`out[r] = DOT(row r, input)`).
- The sheet assumes `Math.sqrt` on an f32 input, rounded to f32, is the correctly rounded f32 square root. If your
  Node disagrees anywhere, say so in `LOG.md`.

**DOT(a, b, n)**: `s = +0.0`; for `i = 0 .. n-1`: `s = fround(s + fround(a[i] * b[i]))`. Return `s`.

## 2. The hash (64-bit unsigned integers, wrapping)

`GAMMA = 0x9E3779B97F4A7C15`.

- `mix(z)`: `z = (z XOR (z >> 30)) * 0xBF58476D1CE4E5B9`; `z = (z XOR (z >> 27)) * 0x94D049BB133111EB`; return
  `z XOR (z >> 31)`. Every `>>` is a logical (unsigned) shift; every product and sum wraps modulo `2^64` (in JavaScript:
  `BigInt` with `BigInt.asUintN(64, ...)` after each operation).
- `at(seed, n) = mix(seed + n * GAMMA)` (wrapping).

## 3. The core: its layout and its file

A core has two parameters: `q` (an integer in `[1, 64]`) and `atoms` (an integer in `[1, 192]`). It is 76 tensors of
f32, in this order, indexed `k = 0 .. 75`; the file is every tensor's entries, raveled row-major, f32 little-endian, in
tensor order, with no header.

| k | name | shape |
|---|---|---|
| 0 | `wte` | 256 x 192 |
| 1 | `wpe` | 256 x 192 |
| 2 | `lnf_w` | 192 |
| 3 | `lnf_b` | 192 |
| 4 + 12 l + 0 | `ln1_w` of block `l` | 192 |
| 4 + 12 l + 1 | `ln1_b` | 192 |
| 4 + 12 l + 2 | `qkv` | 576 x 192 |
| 4 + 12 l + 3 | `proj` | 192 x 192 |
| 4 + 12 l + 4 | `ln2_w` | 192 |
| 4 + 12 l + 5 | `ln2_b` | 192 |
| 4 + 12 l + 6 | `ut` | q x 192 |
| 4 + 12 l + 7 | `s` | q x 192 |
| 4 + 12 l + 8 | `s2` | q x 192 |
| 4 + 12 l + 9 | `v` | 192 x q |
| 4 + 12 l + 10 | `az` | atoms x q |
| 4 + 12 l + 11 | `ay` | atoms x q |

for blocks `l = 0 .. 5`.

## 4. The cores to write

**The draw rule `DRAW(SEED, q, atoms)`.** For tensor `k` and element index `i` within the tensor (counting from 0 in
raveled order): `m = at(SEED, (k << 32) | i) >> 40` (an integer below `2^24`); `u = fround(m * 2^-23) - 1.0` (both exact);
the entry is:

- `u * 2^-2` for `wte`, `wpe`, `az`, `ay`;
- `u * 2^-3` for `qkv`, `proj`, `ut`, `v`;
- `u * 2^-5` for `s`, `s2`, `lnf_b`, `ln1_b`, `ln2_b`;
- `fround(1.0 + u * 2^-3)` for `lnf_w`, `ln1_w`, `ln2_w` (the product is exact; one rounding at the add).

Two seeds: `SA = 0x474F4C44574F524D` and `SB = 0x4757494E46455231`.

| core file | rule |
|---|---|
| `A16.core` | `DRAW(SA, 16, 192)` |
| `A32.core` | `DRAW(SA, 32, 192)` |
| `A64.core` | `DRAW(SA, 64, 192)` |
| `A32P.core` | `DRAW(SA, 32, 61)` |
| `B_<q>_<atoms>.core` for `(q, atoms)` in (1,1), (1,192), (64,1), (2,3), (7,61), (31,127), (33,129), (48,100), (63,191), (64,192) | `DRAW(SB, q, atoms)` |
| `H.core` | `DRAW(SB, 32, 192)`, then every entry of `wpe` row 131 (elements `131*192 .. 131*192 + 191`) set to the f32 bits `0x7F61B1E6` |
| `C.core` | `DRAW(SB, 32, 192)`, then in every block every entry of `ut` and of `az` multiplied by `2^-64` and every entry of `v` multiplied by `2^120`; `ay`, `s`, `s2` unchanged |
| `Z.core` | `DRAW(SB, 32, 192)`, then for every tensor `k` and element `i`: `z = at(0x47575A45524F5331, (k << 32) | i)`; where `z >> 60 = 0` the entry is set to `+0.0`; where `z >> 60 = 1` it is set to `-0.0`; otherwise unchanged |
| `A16U.core`, `A32U.core`, `A64U.core`, `A32PU.core` | the four `A` cores with every entry of `s` and `s2` in every block set to `+0.0` |
| `K16.core`, `K32.core`, `K64.core` | built from the skeleton file (below) at `q = 16, 32, 64`, `atoms = 192` |
| `K16U.core`, `K32U.core`, `K64U.core` | the three `K` cores with every entry of `s` and `s2` set to `+0.0` |

27 cores. A value is **subnormal** when it is not zero and its magnitude is below `2^-126` (its exponent field is 0 and
its fraction is not). Two counts are reported:

- for `Z.core`, by `gen.mjs`, in a file `gen.counts.json`: `{"Z_set_pos_zero": <count of (k, i) where z >> 60 = 0>,
  "Z_set_neg_zero": <count of (k, i) where z >> 60 = 1>}`, counted over every tensor and element whatever the entry was
  before;
- for `C.core`, by `eval.mjs --count-subnormal <step>` (section 7), in block 0 at that step: the subnormal values among
  the rounded products `fround(zc[i] * hq[i])` (every `n` and `i`), among the values `a`, among the rounded products
  `fround(a * yc[j])` (every `n` and `j`), and among the entries of `e`. Report the four counts for `S1`'s step 0 in
  `LOG.md`.

**The skeleton file** is handed to you by the operator at gate time, with its sha256. It is in the safetensors format: an
unsigned 64-bit little-endian integer `N`, then `N` bytes of JSON mapping each tensor name to
`{"dtype": "F32", "shape": [...], "data_offsets": [begin, end]}` (offsets from the end of the JSON), then the data,
f32 little-endian, row-major. A `K` core takes, unchanged and in the core's layout, these tensors from it:
`wte.weight` (256 x 192) as `wte`; `wpe.weight` (256 x 192) as `wpe`; `ln_f.weight`, `ln_f.bias` as `lnf_w`, `lnf_b`;
for each block `l`: `blocks.<l>.ln1.weight`, `blocks.<l>.ln1.bias` as `ln1_w`, `ln1_b`; `blocks.<l>.attn.qkv.weight`
(576 x 192) as `qkv`; `blocks.<l>.attn.proj.weight` (192 x 192) as `proj`; `blocks.<l>.ln2.weight`,
`blocks.<l>.ln2.bias` as `ln2_w`, `ln2_b`. Its `ut`, `s`, `s2`, `v`, `az`, `ay` are `DRAW(SB, q, 192)`'s entries at their own
tensor index `k`. No other tensor of the file is used. Test your reader on a file of this layout that you write yourself
from `DRAW`.

## 5. The sequences to write

Each is a file of bytes; a reset is marked separately.

| file | steps | bytes |
|---|---|---|
| `S1.seq` | 256 | the bytes `0, 1, ..., 255` |
| `S2.seq` | 256 | the ASCII text `A small worm dug a long tunnel under the garden. Each day it found a new stone, and each stone had a story. ` (with its final space) repeated and cut at 256 bytes |
| `S3.seq` | 256 | byte `t` is `at(0x47575F5445585433, t) >> 56` |
| `S4.seq` | 200 | `S2`'s first 100 bytes, a reset, then `S1`'s first 100 bytes |
| `S5.seq` | 256 | byte `t` is `at(0x4757494E46534535, t) >> 56` |
| `S6.seq` | 256 | 256 bytes of `0xFF` |
| `S7.seq` | 256 | `S5`'s first 173 bytes, a reset, then `S2`'s first 83 bytes |

For `S4` and `S7` write the bytes as one file and the reset step in a side file `S4.reset` and `S7.reset` holding the
decimal step index (100 and 173) at which the reset happens before that step's byte.

## 6. The function

**State.** A position `p` (starting at 0), and for each block `l` two caches `KC[l]` and `VC[l]` of up to 256 rows of 192
f32 each, and a `poisoned` flag. A **reset** sets `p = 0`, clears both caches and clears `poisoned`.

**Constants** (f32 bits):

| name | bits |
|---|---|
| `LOG2E` | `0x3FB8AA3B` |
| `LN2HI` | `0x3F317200` |
| `LN2LO` | `0x35BFBE8E` |
| `C2` | `0x3F000000` |
| `C3` | `0x3E2AAAAB` |
| `C4` | `0x3D2AAAAB` |
| `C5` | `0x3C088889` |
| `C6` | `0x3AB60B61` |
| `C7` | `0x39500D01` |
| `XLO` | `0xC2AE999A` |
| `XHI` | `0x42B16666` |
| `EPS` | `0x3727C5AC` |
| `GK` | `0x3F4C422A` |
| `GA` | `0x3D372713` |

`SC = fround(1.0 / fround(sqrt(48.0)))`, computed at run time.

**EXP(x)**: if `x` is NaN return `x`. If `x < XLO` return `+0.0`. If `x > XHI` return `+inf`. Otherwise:
`k = floor(fround(fround(x * LOG2E) + 0.5))`;
`r = fround(fround(x - fround(k * LN2HI)) - fround(k * LN2LO))`;
`p = 1 + r*(1 + r*(C2 + r*(C3 + r*(C4 + r*(C5 + r*(C6 + r*C7))))))`, evaluated innermost first, each `*` and `+` rounded;
`ki = i32(k)`; if `ki < -126`: return `fround(fround(p * F((ki + 253) << 23)) * F(1 << 23))`; otherwise return
`fround(p * F((ki + 127) << 23))`, where `F(bits)` is the f32 with those bits (for `ki = 128` this is `+inf`).

**TANH(y)** = `fround(1.0 - fround(2.0 / fround(EXP(fround(2.0 * y)) + 1.0)))`.

**GELU(a)** = `fround(fround(0.5 * a) * fround(1.0 + TANH(fround(GK * fround(a + fround(fround(fround(GA * a) * a) * a))))))`.

**LN(x, w, b)** on 192 entries: `S = +0.0; S = fround(S + x_i)` for `i = 0 .. 191`; `m = fround(S / 192.0)`;
`d_i = fround(x_i - m)`; `V = +0.0; V = fround(V + fround(d_i * d_i))` in `i` order; `var = fround(V / 192.0)`;
`r = fround(1.0 / fround(sqrt(fround(var + EPS))))`; `out_i = fround(fround(fround(d_i * r) * w_i) + b_i)`.

**CODE(pool, l, side, n)** returns `q` values (the index `idx` and the sign of each term depend only on `l`, `side`,
`n`, `j` and `atoms`, so computing them once per run and keeping them gives the same values): for `j = 0 .. 3`: `key = (l << 40) | (side << 32) | (n << 8) | j`;
`h = at(key, 1)`; `idx = h mod atoms` (unsigned 64-bit remainder); the term is row `idx` of `pool` (`q` entries), each
negated when `h >> 63 = 1`. The first term (`j = 0`) is taken as it stands (a `-0.0` stays `-0.0`); each later term is
added entry by entry: `out_i = fround(out_i + term_i)`.

**One step** with byte `b` (an integer 0 to 255), at position `p`:

1. `x_i = fround(wte[b*192 + i] + wpe[p*192 + i])`. This is state 0.
2. For each block `l = 0 .. 5`:
   1. `hh = LN(x, ln1_w, ln1_b)`.
   2. `u[o] = DOT(qkv row o, hh, 192)` for `o = 0 .. 575`.
   3. Append `u[192 .. 383]` as row `p` of `KC[l]` and `u[384 .. 575]` as row `p` of `VC[l]`.
   4. For each head `g = 0 .. 3`: for `t = 0 .. p`: `s_t = fround(DOT(u[48g .. 48g+47], KC[l][t][48g .. 48g+47], 48) * SC)`.
      `mx = -inf`; for `t` in order, `mx = s_t` where `s_t > mx`. `E_t = EXP(fround(s_t - mx))`. `z = +0.0`;
      `z = fround(z + E_t)` in `t` order. `E_t = fround(E_t / z)` for every `t`. For `i = 0 .. 47`:
      `o[48g + i] = +0.0`, then `o[48g + i] = fround(o[48g + i] + fround(E_t * VC[l][t][48g + i]))` in `t` order.
   5. `x_i = fround(x_i + DOT(proj row i, o, 192))`. This is state `2l + 1`.
   6. `xh = LN(x, ln2_w, ln2_b)`.
   7. For `j = 0 .. q-1`: `hq[j] = fround(DOT(ut row j, xh, 192) * fround(1.0 + DOT(s row j, xh, 192)))`.
   8. `c[j] = +0.0` for every `j`. For `n = 0 .. 767` in order: `zc = CODE(az, l, 0, n)`;
      `a = GELU(DOT(zc, hq, q))`; `yc = CODE(ay, l, 1, n)`; `c[j] = fround(c[j] + fround(a * yc[j]))` for `j = 0 .. q-1`.
   9. `e[j] = fround(c[j] * fround(1.0 + DOT(s2 row j, xh, 192)))`.
   10. `x_i = fround(x_i + DOT(v row i, e, q))` (row `i` of `v` has `q` entries). This is state `2l + 2`.
3. `p = p + 1`.
4. `hn = LN(x, lnf_w, lnf_b)`; `logit[c] = DOT(wte row c, hn, 192)` for `c = 0 .. 255`.

**Refusal.** After a step, if any of the 256 logits is not finite (its exponent field is `0xFF`), the step is refused:
its logits are not written, the state is cleared as by a reset, and `poisoned` is set. A poisoned state refuses every
later step (writing nothing) until the next reset. A step at `p = 256` is refused without computing. A core with any
entry not finite is refused before any step.

**A run** is one core and one sequence: reset, then one step per byte, with a reset before the step named in the
sequence's `.reset` file.

## 7. What `eval.mjs` writes

Command: `node eval.mjs --core <file> --q <q> --atoms <atoms> --seq <file> [--reset <file>] --out <prefix>
[--states <step>] [--count-subnormal <step>]`. Every step index is the index of the byte in the sequence file, from 0,
counted straight through a reset.

- `<prefix>.logits`: for every step that was not refused, in step order, its 256 logits, f32 little-endian. Nothing for
  a refused step.
- `<prefix>.json`: `{"core_sha256", "seq_sha256", "steps": <number of steps in the sequence>, "written": <steps whose
  logits were written>, "refused": [<every refused step index>], "first_refused": <index or null>,
  "logits_sha256": <sha256 of the .logits file>, "seconds": <wall time in seconds from the start of the first step to
  the end of the last, as a JSON number; informational>}`. A refused core (section 6) writes an empty `.logits` file and
  `"written": 0`, every step in `"refused"`, `"first_refused": 0`.
- With `--states <step>`: `<prefix>.states`: the 13 states of that step (state 0 to state 12, 192 f32 each,
  little-endian, in that order). When that step is refused or not computed, no `.states` file is written and the `.json`
  carries `"states_written": false`.
- With `--count-subnormal <step>`: `<prefix>.sub.json`: `{"step", "zc_hq", "a", "a_yc", "e"}`, the four counts of
  section 4 (0 for each when the step is refused).

## 8. What `cmp.mjs` writes for two logits files

Command: `node cmp.mjs logits <fileA> <fileB> --out <file.json>`. It reads both whole. It exits with an error (non-zero
status, message on standard error) when either file is empty, when their lengths differ, or when a length is not a
multiple of 1,024 bytes. Otherwise it writes `{"bytes_compared", "logits_compared", "differing_logits",
"differing_bits", "per_step": [{"step", "differing_logits"} for every step with at least one], "cells": [{"step",
"index", "a_hex", "b_hex"} for every differing logit]}`. A logit differs when its 32 bits differ (so `+0.0` and `-0.0`
differ). `differing_bits` counts every differing bit over the whole file. The fields: `bytes_compared` is the length
of each file in bytes; `logits_compared` is that length over 4; for a logit at byte offset `o`, `step` is
`floor(o / 1024)` (the count of 256-logit records before it in the file, from 0; it is a record number, not a sequence
step) and `index` is `(o / 4) mod 256`; `a_hex` and `b_hex` are its 32 bits as 8 lowercase hexadecimal digits, most
significant first (so `1.0` is `3f800000`). Two empty files, or files of unequal lengths, are an error as stated, never a
count.

## 9. What `cmp.mjs` computes from raw timing files

Command: `node cmp.mjs timing <file.jsonl> [<file.jsonl> ...] --out <file.json>`. Each input line is one JSON object:
`{"session": <1|2|3>, "cell": <string>, "pair": <"real"|"nullA"|"nullB"|"plant:<name>">, "arm": <"A"|"B"|"A2"|"B2"|"P">,
"block": <int>, "pass": <int>, "warmup": <bool>, "ms": <number>, "digest_ok": <bool>}`. In a `real` pair the arms are
`A` and `B`; in `nullA` they are `A` and `A2`; in `nullB`, `B` and `B2`; in a `plant:<name>` pair, `P` and `A`.

A **pair** of a cell in a session is **absent** when it has no line (with `warmup` false) for either of its two arms; a
cell can have no `real` pair at all. Over the lines with `warmup` false, for each session, cell and pair that is not
absent: the pair is **void** in that session when any of its lines has `digest_ok` false or when one of its two arms has
lines and the other has none. A **cell** is void in a session when any of its pairs that is not absent is void, or when
the cell has no line in that session; then every pair of that cell is reported void (not absent) in that session. The
pairs of a cell are those that have a line in any session. Report every void pair.

For a pair that is not void and not absent, take the median of `ms` of each of its two arms: sort the values ascending
into `x[0 .. n-1]`; for odd `n` the median is `x[(n-1)/2]`; for even `n` it is `(x[n/2 - 1] + x[n/2]) / 2`, in double
precision. The ratio is `first arm over second arm` (`A/B`, `A/A2`, `B/B2`, `P/A`): `r = med_first / med_second`, and
`ln_r = Math.log(med_first / med_second)` (one division, then one logarithm, in that order).

Over a named group of cells (given on the command line as `--group <name>=<cell>,<cell>,...`; each group is computed
alone):

- `M`: the number of null ratios (`nullA` and `nullB`, every cell of the group, every session) that are not void and not
  absent.
- `L = max |ln_r|` over those null ratios; `null` when `M` is 0.
- For each cell, `own_L`: the largest `|ln_r|` over its own null ratios that are not void and not absent (`null` when it
  has none).
- Each `plant:<name>` pair is reported with its `ln_r` per session; plant pairs do not enter `M` or `L`.

Write `{"groups": [{"name", "M", "L", "cells": [{"cell", "own_L", "pairs": [{"pair", "sessions": [{"session",
"median_first", "median_second", "ln_r", "void", "absent"}]}]}]}]}`, pairs in the order `real`, `nullA`, `nullB`, then
plant pairs by name in byte order, sessions in the order 1, 2, 3; every number as a JSON number in full double precision
(`median_first` and `median_second` are the medians of the pair's first and second arm; for a void or absent pair they
and `ln_r` are `null`).

## 10. What you send back

`gen.mjs`, `eval.mjs`, `cmp.mjs`, `gen.sha256`, `SCRIPTS.sha256`, `LOG.md`. Say in `LOG.md` where the sheet was not
enough to decide something and what you chose. If the operator later tells you that your evaluator differs, you will be
told only the step and the first of the 13 states (section 7) that differs, never anyone else's code or values, at most
three times; record each such message, what you changed, and the sha256 of `eval.mjs` before and after each change.
