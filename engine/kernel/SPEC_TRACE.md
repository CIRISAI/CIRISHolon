# SPEC_TRACE: the kernel's one trace, and its first instance, the ladder of blocks (lane TR)

DRAFT 2026-12-08, for one blind review, then a freeze committed alone on `main`. Written by the ladder builder from section 1
of the frozen `engine/kernel/SPEC_GOLDWORM.md` (`main` at `7e69974d`; its decision D7), so the contract has one wording.
Lane TR's branch `kernel/trace` starts from a `kernel/ripples-lanes` commit at or after `4b32aa85` (amendment 7 step 2's
work in progress: memory 950, `src/01_splitmix.wat` by ruling 2, lane C's `src/d6_corrx.wat` holding `$sx_ln`), at a step
boundary of lanes C and D. **Nothing in this file has been written, built or run.** The ladder scene committed at
`00d39c17` (branch `ladder/object-scene`) computes its field in Rust inside `holon-draw-ladder`; that code is the old path,
and section 6 makes it the referee.

**What it is.** The object Holon studies is one object wherever it is traced: a model's forward pass and the first frame's
ladder of blocks are the same five parts, an address, a fixed hash, a stored core, the read, and an ordered sum over tiers.
**Tracing it is inference.** This file binds the contract (section 1, the same text as `SPEC_GOLDWORM` section 1) and its
first instance, the ladder of blocks drawn by scene 13 of the ladder (the first frame): every value the scene shows is computed
by the hand-written kernel, `kernel.wasm`, from its address, at the frame it is drawn, and nothing is stored between frames.
GoldWorm (`SPEC_GOLDWORM`, lane GW) is the second instance. Rust is the bit-for-bit referee. The certificate is of
**equality**: the kernel's values equal the referee's, bit for bit, on every pin.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY, M-LOOP-BLIND,
M-HOMOG, M-IDLE-CALIBRATED-TIMEOUT, M-DEVICE-CLASS.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of section 10 names the pins it is read on and the values where it is nonzero.
- **M-CONTROL-CANNOT-FAIL.** Each plant's count of changed values on its named pins is printed by the referee and committed
  with step 2 (section 14), before the gate that reads the plant first runs. A plant whose count is zero is replaced before
  that gate runs.
- **M-PROVENANCE-OVERREACH.** Every fragment and referee file is named by commit and sha256, never by which build ran.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every row and every red row.
- **M-LOOP-BLIND.** Contacted by "loop" (program loops over tiers, blocks and squares); no holonomy is read.
- **M-HOMOG.** Contacted by the scheduler's path (`~/.local/bin`); no claim here is about a spatially homogeneous carrier.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, not a sensor.
- **M-DEVICE-CLASS.** No device tier is bound here (section 15, decision T3); when one is added it is held to the kernel's
  bits, never to a tolerance.

witness: `read` (`lean/CIRISHolon/Read.lean`: `read n e v = e v + (1 - e) (n . v) n`, the class `R_n(e)`; `read_axis`,
`read_across`, `read_read`), and `pauli_cap_every_k` (`lean/CIRISHolon/Ripples.lean`: a smooth start's connected power is
at most one bound `W` at every `k`, white noise at most). The contract's read is `Read.lean`'s; the ladder's smooth view
(section 2.3) is the smooth start that `pauli_cap_every_k` caps, drawn at the cap's shape. The hypothesis `read`'s theorems
carry, `hn : dot n n = 1`, is constructed by the unnormalised-axis form the kernel computes: the smooth view reads nine
sibling draws about the uniform axis `a = (1, ..., 1)`, a unit axis `a / |a|` by construction, with `a . a = 9` exact in
f64. `Read.lean` is stated at width 3; the same theorems at width 9 are owed by `lean/read-any-dimension` (as for GoldWorm at
192). The hypotheses of `pauli_cap_every_k` (occupations in `[0, 1]`, weights nonnegative and totalling at most `W`) belong
to the first frame's state, and this lane does not construct them: it draws the white noise the cap allows. This contract's
gates compare bits; they state no Lean claim.

## 0. What the lane computes

**Lane TR** computes the ladder of blocks of the first frame (RIPPLES-1 candidate C6 and line R; RIPPLES-2 line L;
`conformance/omega/`) over a rectangle of squares, at the frame it is drawn:

- **the sharp view:** the field, the ordered sum over tiers of one push per block, in integers;
- **the smooth view:** what a smooth start gives at the same squares, white noise with the same shake per cell;
- **the soft view:** the same pushes through RIPPLES-1's W-ROOT window in space, the one window the sky's log-oscillation
  search allows.

Its unit of work is one **rectangle**: up to 32,768 squares of one level `r` (a square of level `r` is `3^r` cells on a
side), each value written to `OUT`. The scene asks for each rectangle it draws, every frame.

**Host arithmetic.** Choosing rectangles, levels and tier ranges; copying `OUT` into the scene; the display (the newest
tier's fade, the colour map, the cone's lines). The host does no arithmetic on a value the kernel writes, other than the
display's fade weight and colour map, which act on the kernel's values after they are copied and are not pinned.

## 1. The trace contract, shared with `SPEC_GOLDWORM`

**The contract.** `trace(seed, address, tiers) -> value`, made of five parts, each a kernel primitive:

1. **An address:** a tuple of integers naming where the value is read.
2. **A fixed hash:** SplitMix64 (section 3.1). The mixer `$sm64_mix` and the stream `$sm64_at(seed, n)` are fixed; each
   instance states its key layout (how the address's integers become the hash's input word).
3. **A core:** the stored values the hash indexes and the stored maps the tiers apply. A **term** is
   `$trace_term(h, pool)`: `pool[h rem_u |pool|]`, negated when the top bit of `h` is set. Every instance draws its terms
   through it; the ladder's pool is the one atom `{+1}`, so its push is the sign of `h`'s top bit.
4. **The read:** `R_n(e) f = n (f . n) + e (f - n (f . n))` (`Read.lean`'s `read`; `held_reads.rs`'s `read_vec`), at the
   carrier's width.
5. **An ordered sum over tiers:** a tier writes one or more times, in order; `value` is the ordered sum of the writes,
   `w_1 + w_2 + ...`, added left to right from the start, or a stated readout of it. A tier's write can read the state below
   it (the sum so far, through the read); the ladder is the instance whose tiers read none. Where the arithmetic is exact
   (integers) the order carries no bits; where it is floating point the order is bound.

**The kernel's numerics bind every instance** (`SPEC.md` section 2): core instructions, no fused multiply-add, sums in the
stated order, transcendentals from the kernel's own add-and-multiply forms and never the platform's.

**The owed extension: a frame per tier.** Attention reads earlier positions with weights taken from the state: a travel,
then a read. The contract designates it the walk's frame (a travel, then a read) at a model's scale (`SPEC_GOLDWORM`
decision 10). The contract grows by giving each tier a frame, a travel step across addresses followed by the read. The
ladder's tiers need none: each block is read once, when its own cone closes.

**The instances.**

| part | the ladder (this file) | GoldWorm (`SPEC_GOLDWORM`) |
|---|---|---|
| address | a square `(x, y)` of level `r` on layer `0` of the slice; its terms at `(tier j, block (bx, by), layer)` | (byte position `p`, layer `l`, unit `n`), with side and term `j` as sub-fields |
| hash | the key folded field by field from the seed, then one stream step (section 2.1) | one packed word `(l << 40) \| (side << 32) \| (n << 8) \| j`, `$sm64_at(key, 1)`, seed `0` |
| core and term | the sharp and soft views: the pool `{+1}`, a push `$trace_term_i32(h, {+1})`; the soft view's stored map, the W-ROOT kernel table (section 2.4) | atom pools of 192 atoms, `$trace_term_f32`; the stored maps |
| the read | each block read once when its cone closes (P-READ, P-SIZE: one outcome, one size); the smooth view's centring, the read `R_u(0)` at width 9 about the uniform axis (section 2.3) | `R_u(0)` at width 192 before every attention, MLP and the output |
| tiers | `lo ..= hi`, `max(r, 1) <= lo`; no tier reads the state below it | six layers writing twice each |
| arithmetic | sharp: `i32`, exact; smooth and soft: `f64`, order bound | `f32`, order bound |

**The ladder's instance constants** (the scene's, fixed here; none is the frame's):

| name | value | why |
|---|---|---|
| factor | 3 | the beat (RIPPLES-2 amendment 1, P-FACTOR) |
| `SEED` | `0x524950504C455331` ("RIPPLES1") | the pushes |
| `NOISE_SEED` | `0x0053544154494300` ("STATIC") | the smooth view |
| `NOISE_VAR` | `7.0` | the smooth view's shake per cell, the ladder's own at frame 7 (seven tiers, one unit each) |
| `NOISE_TOP` | 12 | the smooth view's top level |
| `ROOT_REACH`, `ROOT_POINTS`, `ROOT_LEVELS` | 2.6 blocks, 400, 10 | the W-ROOT table (section 2.4) |
| `TIER_MAX` | 39 | `3^39 < 2^63`: every block index stays an `i64` |
| `COORD_MAX` | `2^40` | `|x|, |y| <= 2^40`: every index sum stays an `i64`, every coordinate an exact `f64` |

## 2. The ladder's instance

### 2.1 The key, the push, and the nesting

**Nesting.** Squares and blocks nest about the middle cell: square `i` of level `l` covers cells
`3^l i - (3^l - 1) / 2` to `3^l i + (3^l - 1) / 2`. The index `k` levels up of the square holding square `i` is

`up(i, k) = floor((i + (3^k - 1) / 2) / 3^k)`,

with floor division in `i64` (`i64.div_s`, then one less where the remainder is negative). A block of tier `j` is a square
of level `j`; the block of tier `j` holding square `(x, y)` of level `r <= j` is `(up(x, j - r), up(y, j - r))`.

**The key layout (the ladder's choice under D1).** The fields `(tier, bx, by, layer)`, each as its 64-bit two's complement
word, are folded into the seed one at a time through the mixer:

```
k = seed
for v in (tier, bx, by, layer):  k = $sm64_mix((k + GAMMA) ^ v)       (wrapping add)
h = $sm64_at(k, 1)                                                      (= $sm64_mix(k + GAMMA))
```

**The push.** `push(seed, j, bx, by, layer) = $trace_term_i32(h, {+1})`: `+1` where `h`'s top bit is clear, `-1` where it is
set. One push per block, one read (P-READ, P-SIZE; RIPPLES-2 line L). The 81-bit group sign of the old path retires (D2).

### 2.2 The sharp view

`sharp(seed, r, x, y; lo, hi) = sum over j = lo ..= hi of push(seed, j, up(x, j - r), up(y, j - r), 0)`, an `i32`, exact.

**A zoom by 3 is the same function with one tier dropped.** A square of level `r` shows the tiers whose blocks are at least
the square (`lo >= r`); the tiers below it are dropped, not averaged. Pulling the view back by three raises `r` by one and
drops tier `r`; on the rails the story adds tier `n` at frame `n` while it pulls back, so frames 5 to 7 show the same count of
tiers at the same size on the screen. Two identities hold exactly and are gated (TR2):

- **nesting:** `sharp(r, x, y; lo, hi) = sharp(r', up(x, r' - r), up(y, r' - r); lo, hi)` for `r <= r' <= lo`;
- **additivity:** `sharp(lo, hi) = sharp(lo, m) + sharp(m + 1, hi)` for `lo <= m < hi`; and `sharp(j, j)` at `(x, y)` equals
  `push(j, up(x, j - r), up(y, j - r), 0)`.

### 2.3 The smooth view

The smooth start (`Ripples.lean`: white noise at most) at the same squares, with the same shake per cell as the ladder at
frame 7. It is the ordered sum over levels from `NOISE_TOP` down to `r` of a detail per level, each detail the across part of
nine sibling draws read about their uniform axis, so that the value of a square is, in real arithmetic, the exact mean of its
cells: dropping the levels below `r` is the exact mean (the details of the levels below sum to zero within the square).

- The draw: `z(l, x, y)`, a standard normal on two stream steps of the key folded as section 2.1 over
  `(l, x, y, 0)` from `NOISE_SEED`: `a = $sm64_at(k, 1)`, `b = $sm64_at(k, 2)`;
  `u1 = f64((a >>u 11) + 1) / 2^53`, `u2 = f64(b >>u 11) / 2^53` (both exact);
  `z = sqrt(-2.0 * $sx_ln(u1)) * c`, with `c` the cosine of `$sx_sc(TAU * u2)` (`TAU = 0x401921FB54442D18`; `u1` lies in
  `[2^-53, 1]`, normal, and `|TAU * u2| < 6.3`, within `$sx_sc`'s domain).
- The shake per level: `sd(l) = sqrt(NOISE_VAR / 9^l)`, `9^l` by `l` multiplications by `9.0` from `1.0` (exact for `l <= 16`).
- **The top:** for `r >= NOISE_TOP`, `smooth(r, x, y) = sd(r) * z(r, x, y)`.
- **Below the top** (`r < NOISE_TOP`): with `P = smooth(r + 1, up(x, 1), up(y, 1))` and the nine siblings
  `g_m = sd(r) * z(r, 3 px + dx_m, 3 py + dy_m)`, `m = 0 ..= 8`, `dx_m = m rem 3 - 1`, `dy_m = m / 3 - 1` (`(px, py)` the
  parent), `mean = (((g_0 + g_1) + g_2) + ... + g_8) / 9.0` (the sum starts from `g_0`, no zero seed), and the square's own
  sibling index `m*`: `smooth(r, x, y) = (P + g_m*) - mean`.

The centring `g - mean` is `R_u(0)` at width 9: the across part of the siblings' draws about `u = a / |a|`,
`a = (1, ..., 1)`, in the unnormalised-axis form `(a . g) / (a . a)`, `a . a = 9`. The kernel computes each level's rectangle
from the one above, top down; every value is the fixed expression above, so the traversal carries no bits.

### 2.4 The soft view

RIPPLES-1's W-ROOT window, `|W(x)|^2 = exp(-x^(1/2))`, so `W(x) = exp(-x^(1/2) / 2)`: a Laplace mixture of `exp(-u x)` over
the Levy density `g(u) = a / (2 sqrt pi) u^(-3/2) exp(-a^2 / (4 u))`, `a = 1/2`. The 3D transform of `exp(-u k)` is the
Poisson kernel `u / (pi^2 (u^2 + s^2)^2)` (W-POISSON's form in RIPPLES-1's table). Seen through a square of half width
`rho` blocks the kernel is blurred by a Poisson kernel of that width, `u -> u + rho`. Each table is scaled by
`sqrt(2 pi^2 / 240)` (`240 = integral x^2 exp(-x^(1/2)) dx`), so a soft tier adds the same share per factor of three as a
sharp one.

**The core (stored map), written by `tr_core`** into `ROOT` and `LEVY`, from these expressions in this order (`PI` the f64
literal `0x400921FB54442D18`, `PI2 = PI * PI`):

- `dv = 30.0 / 899.0`; for `i = 0 ..= 899`: `v = -16.0 + f64(i) * dv`; `u = $a_exp(v)`;
  `g = ((0.5 / (2.0 * sqrt(PI))) * (1.0 / (u * sqrt(u)))) * $a_exp(-(0.25) / (4.0 * u))`;
  `wt = 0.5` at `i = 0` and `i = 899`, else `1.0`; `LEVY[i] = (u, ((g * u) * dv) * wt)`.
- For `l = 0 ..= 9`, `rho = 0.5 / 3^l` (`3^l` by multiplications), and `p = 0 ..= 399`: `t = f64(p) / 399.0`,
  `s = (2.6 * t) * t`; `w = sum over i = 0 ..= 899 of (gw_i * q) / (PI2 * (e * e))` with `q = u_i + rho`,
  `e = q * q + s * s`, the sum from the first term; `ROOT[l][p] = sqrt((2.0 * PI2) / 240.0) * w`.

**The kernel at `s` blocks, level `k`:** `K(k, s) = 0` for `s >= 2.6`; else `f = sqrt(s / 2.6) * 399.0`,
`i = min(trunc(floor(f)), 398)`, `w = f - f64(i)`, `K = ROOT[min(k, 9)][i] * (1.0 - w) + ROOT[min(k, 9)][i + 1] * w`.

**The view.** `soft(seed, r, x, y; lo, hi)`: one accumulator `acc = +0.0`; for `j = lo ..= hi`, with `k = j - r`,
`b = f64(3^k)`, `ux = f64(x) / b`, `uy = f64(y) / b`, `(bx0, by0) = (up(x, k), up(y, k))`; for `bz = -2 ..= 2`, for
`by = by0 - 2 ..= by0 + 2`, for `bx = bx0 - 2 ..= bx0 + 2`: `d = sqrt(((ux - bx)^2 + (uy - by)^2) + bz^2)` (each square a
product), and where `d < 2.6`, `acc = acc + f64(push(seed, j, bx, by, bz)) * K(k, d)`. The view reads three layers of blocks
either side of the slice (`bz`), so the slice shows a soft cube, not a soft square.

## 3. Numbers, and each operation's kernel primitive

**Integers** (`i32`, `i64`, wrapping where stated) for keys, indices and the sharp view: exact. **f64** for the smooth and
soft views, under `SPEC.md` section 2: core instructions, `f64.mul` then `f64.add` as two instructions, every sum in the order
section 2 states, `f64.sqrt` and `f64.div` IEEE-exact.

### 3.1 The leaves this lane calls, and where each is written

| leaf | fragment, commit | referee | status |
|---|---|---|---|
| `$sm64_mix`, `$sm64_at` | `src/01_splitmix.wat`, `kernel/ripples-lanes` `4b32aa85` (ruling 2) | `holon_unify::splitmix::{mix, at}` | shared, written once (ruling 2; `SPEC_GOLDWORM` section 8) |
| `$sx_ln` | `src/d6_corrx.wat`, `4b32aa85` (amendment 7 section 1, fdlibm's `__ieee754_log`) | `holon_unify::ripples_c::ln_fdlibm` | lane C's leaf, called unchanged |
| `$sx_sc` | `src/d0_modex.wat`, on `$l1_sincos` (lane M, certified) | `holon_kernel_ref::walkx::trig::l1_sincos` | called unchanged |
| `$a_exp` | `src/97_atom4.wat` (S4, certified; reads `EXP4`, a data table at `0x1E34000`) | `holon_kernel_ref::atom4`'s `a_exp` | called unchanged, by `tr_core` only |
| `$trace_term_i32(h, pool, len) -> i32` | **new**, `src/t0_trace.wat` | `trace::term` | `v = i32.load(pool + 4 (h rem_u len))`; `-v` where `h <s 0` |

`$trace_term_f32` (GoldWorm's) and `$trace_term_i32` are one term at two widths: the pool's index, then the top bit's sign.
The referee's `trace::term` and GW's `trace_term_f32` referee read the same two fields of `h`.

### 3.2 Admitted instructions in `t0_trace.wat`

`f64.add`, `sub`, `mul`, `div`, `sqrt`, `neg`, `floor`, `const`, `load`, `store`, `lt`, `ge`, `ne`, `convert_i64_s`,
`convert_i32_s`, `convert_i32_u`; `i32.trunc_f64_s`; `i32` and `i64` integer arithmetic, shifts and comparisons including
`i64.div_s`, `i64.rem_s`, `i64.rem_u`; `i64.extend_i32_s`, `i64.extend_i32_u`, `i32.wrap_i64`; `i32.load`, `i32.store`,
`f64.load`, `f64.store`; `local.*`, `global.get`; `select`, `block`, `loop`, `if`, `br`, `br_if`, `return`, `call`. No
`f64.min`, `max`, `copysign`, `nearest`, `abs`, no `memory.*`, no `call_indirect`. TR0 checks the list on the printed module.

## 4. Memory (offsets in bytes)

**The plan.** Pages 0 to 949 are taken (lanes M and R, TS 525 to 909, C 910 to 941, D 942 to 949; amendment 7's
`(memory 950 950)`). `SPEC_GOLDWORM` sets pages 950 to 1077 aside for this lane and places GW at page 1078
(`$HEADGW = 0x4360000`). **Lane TR's base is `(global $HEADTR i32 (i32.const 0x3B60000))`, page 950.** Every TR address is
`$HEADTR` plus a constant.

| offset from `$HEADTR` | size | name | holds |
|---|---|---|---|
| `0x0` | `0x100` | header | i32: `core_ok` @0, `refusals` @4, `why` @8, `count` @12 (values written by the last call) |
| `0x100` | `0x100` | `POOL` | the ladder's pool: one i32, `1`, written by a data segment |
| `0x200` | `0xE00` | spare | |
| `0x1000` | `0x8000` | `ROOT` | 10 x 400 f64, the W-ROOT table, `[l][p]` (32,000 bytes) |
| `0x9000` | `0x4000` | `LEVY` | 900 x (u, weight) f64 (14,400 bytes) |
| `0xD000` | `0x3000` | spare | |
| `0x10000` | `0x40000` | `OUT` | 32,768 values: i32 (sharp, the first `0x20000` bytes) or f64 (smooth, soft) |
| `0x50000` | `0x40000` | `NA` | 32,768 f64: the smooth view's level above, ping |
| `0x90000` | `0x40000` | `NB` | 32,768 f64: the same, pong |
| `0xD0000` | | end | |

**The true size: 13 pages (0xD0000 bytes), pages 950 to 962.** `NA` and `NB` suffice for every level: a rectangle's parent
rectangle has `pnx = up(x0 + nx - 1, 1) - up(x0, 1) + 1 <= nx` columns (and likewise rows), so every level's rectangle is at
most the request's 32,768 squares.

**The memory declaration.** On the trace's join the memory line becomes **`(memory 963 963)`**; every script that asserts
the page count (`950` after amendment 7) moves to `963`. If GW joins first, its `(memory 1206 1206)` already covers the
trace's pages and the line does not move. Pages 963 to 1077 hold nothing while `$HEADGW` stays at page 1078 (decision T1).
A change of the memory declaration moves `kernel.wasm`'s sha256 and no lane's bits.

**What the page instantiates.** The joined `kernel.wasm` (194,467 bytes at `4b32aa85`'s 910-page build) declares 963 pages,
60.2 MiB of linear memory, zero-filled at instantiation apart from the lanes' data segments.

## 5. Exports

Argument types: `seed` i64; `r`, `lo`, `hi`, `nx`, `ny`, `tier` i32; `x0`, `y0`, `bx`, `by`, `layer` i64. A refused call
adds 1 to `refusals`, sets `why`, writes `count = 0`, and returns `0`; it changes nothing else. Every f64 value written is
tested for NaN (`v != v`) and for infinity; a non-finite value refuses the whole call with `why` 9 and zeroes `OUT`.

| export | mirrors (referee) | what |
|---|---|---|
| `tr_out() -> i32` | | `OUT`'s address |
| `tr_core() -> i32` | `trace::RootCore::new` | writes `LEVY` and `ROOT` (section 2.4), sets `core_ok = 1`, returns 1. Refused (`why` 9) where an entry is not finite, setting `core_ok = 0` |
| `tr_push(seed, tier, bx, by, layer) -> i32` | `trace::push` | `+1` or `-1`. Refused (`why` 3) where `tier` is not in `[1, 39]`; (`why` 4) where `|bx|`, `|by|` exceed `2^40` or `|layer| > 2` |
| `tr_sharp(seed, r, x0, y0, nx, ny, lo, hi) -> i32` | `trace::sharp_rect` | `sharp` at squares `(x0 + i, y0 + jj)`, `i < nx`, `jj < ny`, row-major into `OUT` as i32; returns `nx ny`. Refused (`why` 2) where `nx < 1`, `ny < 1` or `nx ny > 32768`; (`why` 3) where not `0 <= r` and `max(r, 1) <= lo <= hi <= 39`; (`why` 4) where a square's coordinate exceeds `2^40` in size |
| `tr_smooth(seed, r, x0, y0, nx, ny) -> i32` | `trace::smooth_rect` | `smooth` at the same squares, f64 into `OUT`; returns `nx ny`. Refused as `tr_sharp` for `nx`, `ny`, coordinates, and (`why` 3) where `r > 39` |
| `tr_soft(seed, r, x0, y0, nx, ny, lo, hi) -> i32` | `trace::soft_rect` | `soft` at the same squares, f64 into `OUT`. Refused (`why` 1) where `core_ok = 0`, and as `tr_sharp` |
| `tr_term(h, pool_len) -> i32` | `trace::term` | `$trace_term_i32(h, POOL, 1)` for the gate TR-TERM; `pool_len` other than 1 refused (`why` 3) |
| `tr_refusals()`, `tr_why()`, `tr_count() -> i32` | | |

The lane posts nothing to the ledger and writes no marks: an instrument tier, as L1, L2, WC, TS and GW are. The scene makes
the marks from `OUT`.

**Fragments.** `src/t0_trace.wat` holds `$trace_term_i32`, `$tr_up`, `$tr_key`, `$tr_push`, `$tr_normal`, `$tr_k` (the
table read), the views and the exports, and the `POOL` data segment. It calls `$sm64_mix`, `$sm64_at`, `$sx_ln`, `$sx_sc` and
`$a_exp` and defines no other leaf. `src/00_memory.wat` gains `$HEADTR` and the memory line.

## 6. The referee

`holon-kernel-ref/src/trace.rs`, bit for bit with section 2, built only from the referee leaves of section 3.1:
`term`, `up`, `key`, `push`, `sharp_rect`, `normal`, `smooth_rect`, `RootCore` (with `at`) and `soft_rect`, each a pure
function of its arguments and the core. The scene's old path (`first.rs` at `00d39c17`: `mix`, `up`, `group_bits`, `push`,
`tier_sum`, `normal`, `noise_rect_with`, `RootKernel`, `soft_tier`) is rewritten into it with these differences, each
D-settled or set by the research lead's ruling that a zoom by 3 is the same function with one tier dropped:

| # | the old path | the referee |
|---|---|---|
| R1 | one bit of an 81-bit word per nine-by-nine group | `$trace_term_i32(h, {+1})` per block, `h` from the block's own key (D2) |
| R2 | the key folded over the group `(gx, gy)` | folded over the block `(bx, by)` (D1: the instance's choice) |
| R3 | tiers finer than a square entered as their exact mean over it | dropped (`lo >= r`) |
| R4 | `ln`, `cos`, `exp` from Rust's `std` | `ln_fdlibm`, `l1_sincos`, `a_exp` (D6) |
| R5 | `u.powf(-1.5)`, `x.powi(2)`, `9f64.powi(l)` | `1.0 / (u * sqrt(u))`, `x * x`, `9^l` by multiplications |
| R6 | `g.iter().sum()` from a zero seed | from `g_0`, left to right |
| R7 | the field kept in a cache between frames | nothing kept: every value is computed at the frame it is drawn |

The referee's `pintr` example (`holon-kernel-ref/examples/pintr.rs`) writes `engine/kernel/pinstr.json` and prints each
plant's count of changed values (section 10).

## 7. How the page reaches the kernel

1. **The build** copies `engine/kernel/kernel.wasm` to `docs/ladder/kernel.wasm` (sha256-equal, TR-PAGE).
2. **The host module** `docs/ladder/trace-host.js` (one file, used by `holon-ladder.js` and by `smoke.mjs` and
   `end_smoke.mjs`) fetches `kernel.wasm`, instantiates it with no imports, calls `tr_core()` once, and returns three
   forwarders `tr_sharp`, `tr_smooth`, `tr_soft`. Each calls the kernel export of the same name with the same arguments,
   then copies `count` values (4 or 8 bytes each) from the kernel's memory at `tr_out()` into the ladder module's memory at the
   pointer the scene passed, and returns `count`.
3. **The ladder module** imports the three forwarders in its `env` beside `host_text` (`holon-ladder.js` line 98). In
   `holon-draw-ladder`, `abi.rs` declares them as `extern "C"` imports on `wasm32`; `first.rs` calls them through one
   function per view. On native builds (tests, `rungs_dump`) the same functions call the referee (`trace.rs`); the
   `wasm32` build links no referee (TR-PAGE).
4. **The scene** asks, at every frame, for the rectangles it draws (the squares on screen at the level the view resolves,
   with `lo = max(r, 1)` and `hi` the newest lit tier; the newest tier as its own call, for its fade), turns the values into
   coloured squares, and stores nothing between frames. Where `kernel.wasm` does not load, every forwarder returns `0` and
   the scene draws the cells and the cones without a field.

## 8. Pins (`engine/kernel/pinstr.json`, `pinstr.sha256`)

Drawn by the referee from the stream seeded `0x5452414345` ("TRACE"), off every staked point (the trace has no staked read).
Rectangles: `Q1` `r = 1`, `(-90, -50)`, 181 x 101 (the scene's home); `Q2` `r = 4`, the same (the zoom's end); `Q3`
`r = 0`, `(-1, -1)`, 3 x 3; `Q4` `r = 7`, `(2^40 - 5, -2^40)`, 6 x 4; `Q5` `r = 2`, `(-16384, 0)`, 32,768 x 1; `Q6`
`r = 39`, `(0, 0)`, 1 x 1.

| pin | what | count |
|---|---|---|
| `tr-sm` | `$sm64_at` on drawn `(seed, n)`, and the published vector: seeded `0`, `0xE220A8397B1DCDAF`, then `0x6E789E6AA1B965F4` | 4,098 |
| `tr-term` | `$trace_term_i32` on drawn `h` and `0`, `2^63 - 1`, `2^63`, `2^64 - 1` | 4,100 |
| `tr-push` | `tr_push` on drawn `(seed, tier in [1, 39], bx, by in [-2^40, 2^40], layer in [-2, 2])`, and the edges | 4,096 + 64 |
| `tr-sharp` | `tr_sharp` on `Q1` to `Q6` x seeds `{SEED, 0}` x ranges `(max(r, 1), 7)`, `(max(r, 1), max(r, 1))`, `(r + 3, 39)` where admitted | every value |
| `tr-smooth` | `tr_smooth` on `Q1` to `Q5`, and `Q1`'s rectangle at `r = 11, 12, 13`, x seeds `{NOISE_SEED, 0}` | every value |
| `tr-core` | `ROOT` and `LEVY` after `tr_core`, as bytes | 46,400 bytes |
| `tr-soft` | `tr_soft` on `Q1`, `Q2`, and `Q3`'s rectangle at `r = 1`, x `SEED` x ranges `(r, 7)`, `(r, r)` | every value |
| `tr-ln`, `tr-sc` | `$sx_ln(u1)` and `$sx_sc(TAU u2)` on every draw of `tr-smooth` | every draw |
| `tr-refuse` | every refusal of section 5 once per export, with its `why` | 14 |

## 9. Gates

Every gate prints every row and every red row.

| gate | what | bar |
|---|---|---|
| TR0 | regime: no import, no `memory.grow`, `(memory 963 963)` before and after (or GW's 1206 where GW joined first); `t0_trace.wat`'s functions use only section 3.2's list; the sha256 of pages 0 to 949 equal before and after every call of the pins; pages 963 and above all zero after them (while GW has not joined); every earlier lane's pins and tables (M; R with amendments 5 and 6; TSG1; C; D; GW where joined) byte-identical when regenerated on the joined kernel | EXACT |
| TR-SM | `tr-sm` against `holon_unify::splitmix::at`; the published vector | EXACT |
| TR-TERM | `tr-term` against `trace::term` | EXACT |
| TR-LN | `tr-ln` against `ln_fdlibm` | EXACT |
| TR-SC | `tr-sc` against `l1_sincos` | EXACT |
| TR-EXP | `$a_exp` on `tr_core`'s 1,800 arguments against `atom4`'s `a_exp` | EXACT |
| TR1 | every pin of section 8 from the kernel equal to the referee's; `pinstr.json` sha256 equal to `pinstr.sha256` | EXACT |
| TR2 | the sharp view's identities (section 2.2) on the kernel: nesting on `Q1`, `Q2` against levels up to `lo`; additivity at every split `m` of `(max(r, 1), 7)`; `sharp(j, j)` against `tr_push` on every square of `Q1` and `Q3` | EXACT |
| TR3 | `tr-refuse`: every refusal returns `0`, sets its `why`, adds 1 to `refusals`, and leaves pages 0 to 962 byte-identical apart from the header's `refusals`, `why` and `count` | EXACT |
| TR-PAGE | (a) `docs/ladder/kernel.wasm` sha256-equal to `engine/kernel/kernel.wasm`; (b) the `wasm32` build of `holon-draw-ladder` depends on no `holon-kernel-ref` (`cargo tree --target wasm32-unknown-unknown`); (c) in `smoke.mjs`, through `trace-host.js`, `Q1`'s and `Q2`'s three views read back from the ladder module's memory sha256-equal to the referee's pins; (d) at four rail times (frame 4 at home; frame 7 at the zoom's end; the soft control at frame 7; the smooth start's wipe), every forwarder call scene 13 makes in the `wasm32` build is logged with its arguments and the values it received from the kernel, and the referee on the same arguments gives values sha256-equal to them | EXACT |

Speed is reported (ns per square for each view, `Q1`, warm, one thread) and decides nothing (the ruling of 2026-12-07).

## 10. Plants

Each is a one-line change to a copy, run through the gate named, which must turn red; a plant the gate does not convict FAILS
the step. Each count of changed values is printed by `pintr` and committed with step 2, before the gate that reads the plant
first runs.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| TRP1 | **a one-bit change in a hash constant:** `0xBF58476D1CE4E5B9` written `0xBF58476D1CE4E5B8` in a copy of `01_splitmix.wat` | TR-SM (the published vector), TR1 (`tr-push`, `tr-sharp`, `tr-smooth`) | the pushes whose top bit moves, about half of `tr-push` (count printed) |
| TRP2 | **the sign from bit 62:** `$trace_term_i32` tests `h & 2^62` in place of `h <s 0` | TR-TERM, TR1 (`tr-push`, `tr-sharp`) | every `h` whose bits 62 and 63 differ, about half |
| TRP3 | **the fold reordered:** `(layer, tier, bx, by)` in a copy of `$tr_key` | TR1 (`tr-push`, `tr-sharp`, `tr-soft`) | about half of the pushes (count printed) |
| TRP4 | **truncating division in `up`:** `i64.div_s` without the floor's correction | TR1 (`tr-sharp`), TR2 (nesting) | every index `i` with `i + (3^k - 1) / 2` negative and not a multiple of `3^k`: `Q1`'s left and lower parts |
| TRP5 | **a tier dropped:** the sharp loop runs `lo ..< hi` | TR1 (`tr-sharp`), TR2 (additivity) | every square where tier `hi`'s push is not zero: all of them |
| TRP6 | **the siblings' mean summed from `g_8` down to `g_0`** | TR1 (`tr-smooth`) | every mean whose rounding depends on association (count printed; replaced by TRP6b, the mean divided by `9.0` before the sum, `sum of g_m / 9.0`, if zero) |
| TRP7 | **`$sx_ln`'s low part of `ln 2` dropped:** in a copy of `d6_corrx.wat`, every `dk * 0x1.a39ef35793c76p-33` term written `0.0` | TR-LN, TR1 (`tr-smooth`) | every `u1` whose exponent `k` is not zero after fdlibm's reduction, every `u1` below about `sqrt(2)/2` (count printed) |
| TRP8 | **sine for cosine:** the first result of `$sx_sc` in place of the second | TR-SC, TR1 (`tr-smooth`) | every draw |
| TRP9 | **the soft loop's order:** `bx` outermost, `bz` innermost | TR1 (`tr-soft`) | every sum whose rounding depends on association (count printed) |
| TRP10 | **a write below the region:** `tr_core` stores `core_ok` at `$HEADTR - 4` | TR0 (pages 0 to 949) | the four bytes |
| TRP11 | an import; a `memory.grow` in a dead function | TR0 | the module |
| TRP12 | **the host's copy off by one:** `trace-host.js` copies from `tr_out() + 8` | TR-PAGE (c), (d) | every value |
| TRP13 | **the old path in the referee:** `trace::push` reads the 81-bit group sign | TR1 (`tr-push`, `tr-sharp`) | about half of the pushes |
| TRP14 | **the referee linked into the page:** `holon-draw-ladder`'s `wasm32` build depends on `holon-kernel-ref` | TR-PAGE (b) | the dependency |

## 11. Outcomes (exactly one, in this order; bits and plants only)

- **(c) not certified.** TR0, TR-SM, TR-TERM, TR-LN, TR-SC, TR-EXP, TR1, TR2 or TR3 red, or a plant of those gates missed.
  Scene 13 does not draw from the kernel and nothing is shipped.
- **(b) the kernel certified, the page not.** Not (c), and TR-PAGE red or TRP12 or TRP14 missed. `kernel.wasm` carries the
  trace with its letter; scene 13 is not shipped.
- **(a) certified with the page.** Every gate green and every plant caught. Scene 13 draws from `kernel.wasm`. Deploying the
  page is the research lead's word.

## 12. The HSL situation (written at step 6; `engine/kernel/trace_ladder.hsl.json`, beside this file)

One situation of `ciris/hsl/0` (`standard/HSL-DRAFT.md`, `ed5969fb`), in RATCHET's shape (`spec`, `id`, `name`, `plain`,
`status`, `standing`, `carrier`, `step`, `below`, `source`, `views`, `reads`, `certificates`, `not_claimed`, `owed`):

- **thing:** the first frame's ladder of blocks: its tiers as holons, the seed; `step` `generated` (a seed hash, nothing
  fitted), its engine `engine/kernel/kernel.wasm`.
- **cut:** the tier blocks, factor 3, from the beat.
- **read:** the per-block read (one push); joint, the summed field, named by `trace`; every view with a consuming reader,
  the target reader "RIPPLES-1 line R" stated by a verbatim quote from `conformance/omega/RIPPLES1_STAKE.md`.
- **certificate:** the kernel's trace pinned against the referee (TR1, by `pinstr.sha256`), with `pauli_cap_every_k` and
  `mixture_split` named as the Lean statements the views stand under.
- **stake:** RIPPLES-1 and RIPPLES-2 by path and commit.
- **not_claimed:** the ripples' size, the blocks' independence, any staked read.
- **owed:** RIPPLES-1 lines R6 and H; RIPPLES-2.
- `standing` from the closed list, never `input`. Every quote verbatim. Checked with `holonc.py` with `HOLONC_REGISTRY_DIR`
  pointed at a directory holding the file; `standard/` is not edited, and any word the situation needs that the vocabulary
  lacks is listed for the research lead.

## 13. What it does not claim

The trace certifies that the kernel computes the ladder's three views bit for bit with the referee. It reads no ripple, takes
no read of any stake, and states nothing about the sky: the ripples' size is owed to campaign 122, which window the sky allows
is RIPPLES-1 line R's, and the blocks' independence is owed to RIPPLES-1 line H. The strip of strength against size on the
scene is RIPPLES-1's closed form, not the trace (decision T2).

## 14. The order of work (tasks; every build and run through the scheduler)

Every build and run: `~/.local/bin/grace-sched run --owner holon --kind "trace <step>" --peak 6 --priority low --wait 86400
-- env RUSTC_WRAPPER= CARGO_TARGET_DIR=<the lane's target dir> CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 <command>`.
Keep 30 GB of disk free; stop on the first resource breach.

1. Freeze: this file, after one blind review, committed alone on `main`.
2. The referee: `trace.rs` and `pintr.rs` on `kernel/trace`; `pinstr.json`, `pinstr.sha256` and the plant counts committed.
3. The kernel: `src/t0_trace.wat`, `00_memory.wat`'s `$HEADTR` and memory line; `kernel.wasm` rebuilt by `build.sh`.
4. The gates: `gatetr.mjs` (TR0 to TR3) and `plantstr.mjs` (TRP1 to TRP11, TRP13); the outcome's letter for the kernel.
5. The page: `trace-host.js`, `holon-ladder.js`, `smoke.mjs`, `end_smoke.mjs`; `first.rs` and `abi.rs` on the forwarders;
   TR-PAGE, TRP12, TRP14; the letter.
6. The HSL situation (section 12), checked by `holonc`.
7. Screenshots at the four rail times of TR-PAGE (d), desktop and phone, for the research lead. Nothing deploys without the
   research lead's word.

## 15. Decisions for the research lead

- **T1, the region.** The trace needs 13 pages (950 to 962). `SPEC_GOLDWORM` fixes `$HEADGW` at page 1078, so pages 963 to
  1077 hold nothing. Recommendation: leave GW frozen; the trace's join declares `(memory 963 963)` and GW's join `1206`.
  (Moving `$HEADGW` down to page 963 is one global and no bit of any result, by `SPEC_GOLDWORM` section 5, and is an
  amendment of a frozen file.)
- **T2, the strip.** The strip of strength against size draws RIPPLES-1's closed form `sum_j G(3^j k)`,
  `G(x) = x^3 |W(x)|^2`, from the scene's Rust with `std`'s `sin`, `cos`, `ln` and `exp`. It is not the trace and carries no
  number on screen (those come from the record). Recommendation: an amendment after this freeze adds `tr_strip` to the
  kernel on `l1_sincos`, `$sx_ln` and `$a_exp`, so no platform transcendental reaches the page.
- **T3, the device tier.** Lanes C, D and GW carry a device tier through the translator. The page reads the WebAssembly
  kernel, so this lane binds none. Recommendation: a translator mode `--tr` is owed by amendment, held to the kernel's bits.

## 16. Arithmetic this spec rests on (the drafter's, in scratch, off every staked point)

- `$HEADTR = 950 x 65,536 = 0x3B60000`; the end `0x3B60000 + 0xD0000 = 0x3C30000 = 963 x 65,536`; `$HEADGW = 1078 x 65,536
  = 0x4360000`. 963 pages are 60.19 MiB; 1206 pages 75.38 MiB.
- `3^39 = 4,052,555,153,018,976,267 < 2^63`, and `(3^39 - 1) / 2 + 2^40 < 2^63`: `up` never overflows on admitted arguments.
  `9^12 = 282,429,536,481 < 2^53`: `9^l` is exact for every level the smooth view uses.
- The published vector, recomputed: `$sm64_at(0, 1) = 0xE220A8397B1DCDAF`, `$sm64_at(0, 2) = 0x6E789E6AA1B965F4`.
- The soft view at a square on a block's centre reads 81 of the 125 neighbours (`d < 2.6`); `Q1` at seven tiers is about
  10.4 million pushes per call.
- Sizes: `ROOT` 10 x 400 x 8 = 32,000 bytes; `LEVY` 900 x 16 = 14,400 bytes; `OUT`, `NA`, `NB` 32,768 x 8 = 262,144 bytes
  each.
