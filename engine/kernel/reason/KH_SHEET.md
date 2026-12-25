# KH's sum: the sheet

A second author forms the per-window bits of a KH cell from this sheet alone: the byte's map (KG's process) with its
read-out added to the natural logarithm of a fixed counted table's probability, the sum normalised
(`engine/kernel/briefs/REASON.md` part 6.3, row "KH the byte's map on a counted table"). The table is given as a file
of logarithms, so no counting and no Rust is needed. Every number is little-endian. No result is stated here.

## 1. The files

| file | what |
|---|---|
| `kh_<map>_<table>_<range>.s<seed>.<steps>.tables` | the process's tables: a KGT1 file, laid out and read as `engine/kernel/reason/KG_SHEET.md` states (header, numbers, the process, the logits). KH's no-bar cells at `k` = 48 and 64 are KGT1 files of the same layout with `k` in the header over 32: a reader of KH's files takes any `k` from 1 up (KG_SHEET's refusal of `k` over 32 is KG's reader's; KH's reader is `kh::kg_from_bytes`, tests/kh.rs test 11). |
| `off/<table>.f64` | the table's logarithms on the 400 scoring windows: `400 × 128 × 256` f64 (IEEE 754 binary64), natural logarithms, in window, place, byte order: the number for window `i` (0 to 399), place `t` (1 to 128) and byte `x` (0 to 255) is at index `(i · 128 + (t − 1)) · 256 + x`, byte offset 8 times that. `off/<table>.sha256` holds its sha256. |
| `/home/user/runs/kd/score_windows.u8` | the 400 scoring windows, 129 bytes each, window `i` at bytes `129 i .. 129 i + 128`, in the order of ORIGIN-1's draw (`KG_SHEET.md` section 4). |
| `win/<table>.txt`, `win/<cell>.txt` | per-window bits, one number a line, 400 lines in the windows' order, each in decimal with 17 significant digits (`d.dddddddddddddddde±x`). |

The `<map>` names: `k<k>_r<r>`, the factored map at rank `r` (`k32_r32`), and `k<k>_whole`, the whole map
(`k32_whole`, `k48_whole`, `k64_whole`). The `<range>` names, the text the process trained on: `kt`,
TinyStories-valid bytes 3,072,000 to 19,447,281; `train80`, TinyStories-train bytes 0 to 79,999,999; `valid`, the whole
of TinyStories-valid. A cell's per-window file `win/<cell>.txt` is named by its tables file less `kh_` and
`.tables` (`k32_whole_kr_c8_train80.s9.1500`).

The `<table>` names: `kn_c5` and `kn_c3`, KN's tables at 5 and 3 bytes of context counted on the first 3,072,000 bytes
of TinyStories-valid (KN's reading, `src/ntable.rs`); `kr_c8`, KR's cell: the whole of TinyStories-valid counted at 8
bytes of context, cut by cost within 4,400,248 bytes, read by reading K with KQ's place rule (`src/ncost.rs`,
`src/nprune.rs`).

## 2. The offset

For window `w[0 .. 128]` and place `t` (1 to 128), the history is the window's bytes before place `t`, at most `C` of
them, cut at the window's first byte: `h_t = w[t − min(t, C) .. t − 1]` (`C` = 5, 3 or 8 for the three tables). The
table's 256 probabilities `p_T(x | h_t)` are each positive, and `off[t][x] = ln p_T(x | h_t)`. The offsets file holds
these numbers; the sum reads them and nothing else of the table. Every number in the file is finite and at most 0
(a logarithm of a probability in (0, 1]); a reader refuses a file whose sha256 is not `off/<table>.sha256`'s or that
holds a number that is not finite. The 256 values of a place are the table's probabilities as its reader gives them;
neither the sum nor the table alone normalises them again (the sum's soft-max divides by its own `Z_t`).

## 3. The sum

All arithmetic is binary64 with round to nearest, one operation at a time (no fused multiply-add), every sum in the
order written. With the process of `KG_SHEET.md` section 3:

Set `c = c0`. Step byte `w[0]`. Then for `t = 1 .. 128`:

1. the logits: for `v = 0 .. 255`: `acc = w0[v]`; for `m = 0 .. k − 1`: `acc = acc + W[v][m] · c[m]`; `lg[v] = acc`;
2. the sum: for `v = 0 .. 255`: `z[v] = off[t][v] + lg[v]` (the offset first, then the logit);
3. the cross-entropy of `y = w[t]`: `mx` the largest of `z[0 .. 255]` (the first largest in `v` ascending);
   `se = 0`, then for `v = 0 .. 255`: `se = se + exp(z[v] − mx)`; the value is `ln(se) − (z[y] − mx)`, in nats;
4. when `t < 128`, step byte `w[t]`.

In formulas: `log q_t(x) = ln p_T(x | h_t) + (w0 + W c_t)_x − log Z_t`, `Z_t = Σ_x p_T(x | h_t) exp((w0 + W c_t)_x)`,
and the place's nats are `− log q_t(w[t])`.

The window's nats are the sum of its 128 cross-entropies, added in `t` ascending, divided by 128; its bits are its
nats divided by `ln 2` (`ln 2` the binary64 nearest to it, 0.6931471805599453).

`exp` and `ln` are Rust's `f64::exp` and `f64::ln` on x86_64 Linux, which call glibc's libm. They are within one
unit in the last place of the exact value and are not correctly rounded, so a reader with another library (V8's
`Math.exp` and `Math.log`) can differ by one unit in the last place a call, and agreement is within a bound, not bit
for bit. A place is at most `2 madds + 2k + 1027` rounded operations (a multiply and an add for each multiply-add of
the map and the read-out, `2k` additions of the step, 256 additions of the offset, 256 subtractions, 256 exponentials,
255 additions and one logarithm in the soft-max, two subtractions), and a window 128 of them plus 128 additions and two
divisions: `N = 128 (2 madds + 2k + 1027) + 130`, on values of order one, each off by at most `2^-53` relative. Two
readers of one cell agree within `N · 2^-53` a window to first order: 2,499,074 operations, 2.8e-10, for the whole map
at `k` = 32; 3,031,554, 3.4e-10, for the factored map at `r` = 32.

A cell's mean, and a table's, is the sum of its 400 windows' bits added in window order, divided by 400.

## 4. The table alone

From the same offsets: for `t = 1 .. 128`, `b_t = − off[t][w[t]] / ln 2`; `s = 0`, then `s = s + b_t` in `t`
ascending; the window's bits are `s / 128`.

## 5. The bar

For a cell's per-window bits `S_i` and its table's `T_i` (`i` = 0 to 399), `d_i = T_i − S_i`. The mean
`m = (Σ d_i) / 400`, the sample variance `v = Σ (d_i − m)² / 399`, the standard error `se = sqrt(v) / sqrt(400)`, the
ratio `m / se`. The bar of a line is met when `m > 0` and the ratio is over 3 (a ratio of exactly 3 is not over 3).

- On KT's tables: the four cells `k32_r32_kn_c5_kt`, `k32_whole_kn_c5_kt`, `k32_r32_kn_c3_kt`, `k32_whole_kn_c3_kt`
  at seed 9 and 1,500 steps, each against its own table; the line names the cell with the largest ratio and is met
  when one of the four is.
- On the frontier's table: the cell `k32_whole_kr_c8_train80` at seed 9 and 1,500 steps against `kr_c8`.

## 6. What a cell costs

The process's multiply-adds a byte and numbers are `KG_SHEET.md` section 5's (`k² + 2kr + r + 256k` factored,
`k² + 256k` whole; `N` numbers). The sum adds 256 additions a byte and the table's lookups; the table holds its own
bytes (KN's packed KNT1 file, or KR's two files).
