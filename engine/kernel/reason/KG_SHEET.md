# KG's tables file: the sheet

A second author reads a KG tables file and computes its bits from this sheet alone. The file holds the tables of
the kernel's process with its map chosen by the byte (`engine/kernel/briefs/REASON.md` part 6.3, row KG). Every
number is little-endian. No result is stated here.

## 1. The header (20 bytes)

| bytes | type | what |
|---|---|---|
| 0 to 3 | four ASCII bytes | the magic `KGT1` |
| 4 to 7 | i32 | the form: 0 factored, 1 whole map |
| 8 to 11 | i32 | `k`, the chart's numbers, 1 to 32 |
| 12 to 15 | i32 | `r`, the rank: 1 to 32 in the factored form, 0 in the whole-map form |
| 16 to 19 | i32 | `N`, the count of numbers that follow |

A reader refuses the file when the magic differs, any i32 is negative, the form is 0 with `r` = 0 or 1 with
`r` ≠ 0, `k` or `r` is out of range, `N` differs from the count below, or the file is not `20 + 8 N` bytes.

## 2. The numbers (`N` f64, IEEE 754 binary64, from byte 20)

Each table is stored row by row, the last index fastest. Factored form, in this order:

| table | numbers | index |
|---|---:|---|
| `c0` | `k` | `c0[i]` |
| `b` | `k` | `b[i]` |
| `E` | `256 k` | `E[v][i]` at `v k + i` |
| `A` | `k²` | `A[i][m]` at `i k + m` |
| `W` | `256 k` | `W[v][m]` at `v k + m` |
| `w0` | `256` | `w0[v]` |
| `U` | `k r` | `U[i][j]` at `i r + j` |
| `V` | `r k` | `V[j][m]` at `j k + m` |
| `g` | `256 r` | `g[v][j]` at `v r + j` |

`N = 2k + 512k + k² + 2kr + 256r + 256`.

Whole-map form, in this order: `c0` (`k`), `b` (`k`), `E` (`256 k`), the maps `A_v` (`256 k²`, `A_v[i][m]` at
`(v k + i) k + m`), `W` (`256 k`), `w0` (`256`). `N = 2k + 512k + 256k² + 256`.

## 3. The process

All arithmetic is binary64 with round to nearest, one operation at a time (no fused multiply-add), every sum in the
order written.

A byte `v` (0 to 255) moves the chart `c` (`k` numbers):

- Factored. For `j = 0 .. r − 1`: `s = 0`; for `m = 0 .. k − 1`: `s = s + V[j][m] · c[m]`; then `h[j] = g[v][j] · s`.
  Then for `i = 0 .. k − 1`: `acc = b[i]`; `acc = acc + E[v][i]`; for `m = 0 .. k − 1`: `acc = acc + A[i][m] · c[m]`;
  for `j = 0 .. r − 1`: `acc = acc + U[i][j] · h[j]`; `x[i] = acc`. Then `c = x`. This is
  `c ← b + E[v] + (A + U diag(g[v]) V) c`.
- Whole map. For `i = 0 .. k − 1`: `acc = b[i]`; `acc = acc + E[v][i]`; for `m = 0 .. k − 1`:
  `acc = acc + A_v[i][m] · c[m]`; `x[i] = acc`. Then `c = x`.

The logits from the chart: for `v = 0 .. 255`: `acc = w0[v]`; for `m = 0 .. k − 1`: `acc = acc + W[v][m] · c[m]`;
`lg[v] = acc`.

The cross-entropy of byte `y`: `mx` the largest of `lg[0 .. 255]`; `se = 0`, then for `v = 0 .. 255`:
`se = se + exp(lg[v] − mx)`; the value is `ln(se) − (lg[y] − mx)`, in nats. The twin's `exp` and `ln` are Rust's
`f64::exp` and `f64::ln` (the platform's libm, which is not correctly rounded), so this sheet does not fix the last
bit across languages: a reader in another language agrees with the twin within 1e-9 bits at each window and in the
mean, and the twin's own reader on the file gives the twin's per-window file byte for byte.

## 4. The window protocol and the bits

A window is 129 consecutive bytes `w[0 .. 128]`. Set `c = c0`. Step byte `w[0]`. Then for `t = 1 .. 128`: form the
logits from `c`, take the cross-entropy of `w[t]`, and, when `t < 128`, step byte `w[t]`. The window's nats are the
sum of its 128 cross-entropies, added in `t` ascending, divided by 128; its bits are its nats divided by `ln 2`.

The scoring windows are ORIGIN-1's 400: the starts `origin_measure.py` draws with
`np.random.default_rng(20261208).choice(len(text) − 130, 400, replace=False)` on the scoring text
(`TinyStories-train.txt` bytes 80,000,000 to 81,999,999, sha256
`325732e6a1c58f4ddb8df8ce5e7243a6b49adb2cef6c8b35aa3caee1d10d7144`), each window the 129 bytes from its start, taken
in the order drawn. The 400 windows are also on disk as one file, `/home/user/runs/kd/score_windows.u8` (400 x 129
bytes in that order, written by `kd score --windows`, sha256 `de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29`), and a reader may take them from it
after checking its digest. A table's score is the mean of the 400 windows' bits: the 400 values added in window order,
divided by 400.

The per-window file (`kg score --bits OUT`) holds 400 lines in window order, each one window's bits as Rust prints
an f64 with `{:?}` (the shortest decimal that reads back to the same binary64), then a newline.

## 5. What it costs

A byte costs `k² + 2kr + r + 256k` multiply-adds in the factored form and `k² + 256k` in the whole-map form, the
read-out's `256 k` included, and the tables hold `N` numbers, `8 N` bytes held: binary64, the width the twin and the
kernel hold and the file stores.
