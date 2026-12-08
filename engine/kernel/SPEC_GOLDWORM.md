# SPEC_GOLDWORM: the kernel's one trace, instantiated on GoldWorm (lane GW)

FROZEN 2026-12-08, after RATCHET's review (no errors) and one blind review (FREEZE AFTER FIXES; 9 must-fix, 16 should-fix,
6 notes, applied in one pass); the research lead's two rules applied (one physics, and one trace); the decisions recorded in
section 18; binding RATCHET `d60123e7`. Committed alone on `main`. Lane GW's branch `kernel/goldworm` starts from a
`kernel/ripples-lanes` commit at or after `9793e173` (amendment 7's join with
`kernel/ts-build`), at a step boundary of lanes C and D. `conformance/omega/RIPPLES_LANES_RULING2.md` (lane D on the shared
SplitMix64 fragment) is on `main` (`61876a47`) and merged into `kernel/ripples-lanes` (`e8765bf6`), as is ruling 3
(`ca0abd68`, merged at `cb08c5a0`). **Nothing in this file has been written, built or run.** It reads no
text of RATCHET's ABG-1 scoring file and takes no read of any RATCHET stake.

**What it is.** The object Holon studies and the object RATCHET studies are one object. A model's forward pass is a trace: an
address, a fixed hash, a stored core, the read, and an ordered sum over tiers. **Tracing it is inference.** This file binds the
kernel's one trace contract (section 1, shared with the ladder's `SPEC_TRACE`) and its instance on RATCHET's traced GoldWorm
(`kindscope.goldworm_traced`): the address is (byte position, layer, unit), the tiers are the layers, the core is what is
stored, and every value is computed through the kernel's primitives (section 3), bit for bit with RATCHET's engine
(`experiments/trace_engine`, written by Holon's method). RATCHET receives the certified kernel, joined and standalone. The
certificate is of **equality, not quality**: whether the traced object stands in for GoldWorm is ABG-1's question, RATCHET's.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY,
M-LOOP-BLIND, M-HOMOG, M-IDLE-CALIBRATED-TIMEOUT.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of section 12 names the pins it is read on and the terms where it is nonzero.
- **M-CONTROL-CANNOT-FAIL.** Each plant is checked on paper (section 19), or its count of changed values on its named pins is
  printed by the referee and committed with step 1, before the gate that reads the plant first runs; on the synthetic cores,
  off every RATCHET staked point. A plant whose count is zero is replaced before that gate runs.
- **M-DEVICE-CLASS.** The device is held to the kernel's bits (GW6), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Every RATCHET file is named by commit, blob and sha256, never by which build ran.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-LOOP-BLIND.** Contacted by "loop" (program loops over indices, bytes and terms); no holonomy is read.
- **M-HOMOG.** Contacted by the scheduler's path (`~/.local/bin`); no claim here is about a spatially homogeneous carrier.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, not a sensor (section 17).

witness: `read` (`lean/CIRISHolon/Read.lean`: `read n e v = e v + (1 - e) (n . v) n`, the class `R_n(e)`; `read_axis`,
`read_across`, `read_read`, `read_order`), at width 3. The same theorems at the model's width are owed by `lean/read-any-dimension`,
which generalises `Read.lean` to any dimension; one lemma is owed beside them, the read about a unit axis written in the
unnormalised-axis form the kernel computes: for `a != 0`, `read (a / |a|) e v = e v + (1 - e) ((a . v) / (a . a)) a`. This
contract's gates compare bits; they state no Lean claim, and the stake that takes section 14's reads carries the witness.
The hypothesis those theorems carry, `hn : dot n n = 1`, is constructed by the unnormalised-axis form: the axis read is
`a / |a|`, a unit axis by construction for every `a != 0`, and `gw_read` refuses `a . a = 0`. GW-RD's width-3 comparison
constructs it in floats as well, drawing only axes whose computed `n . n` is exactly `1.0`.

## 0. What the lane computes

**Lane GW** computes RATCHET's traced GoldWorm forward pass, one byte at a time, with a key/value cache: the 256 next-byte
logits after each byte, which are `trace(0, (p, out, *), 6)` in section 1's terms. It also exposes the object's view
**`unit_codes`** (`trace` at one unit), the **state after each of the thirteen writes** (the trace summed to a partial tier),
and the kernel's **read at width 192** for the instruments of section 14. Its unit of work is one **step** (one byte of one
sequence).

**The object.** Six blocks of width 192, four attention heads of 48, a context of 256 bytes, a vocabulary of 256. Each
block's MLP is RATCHET's object of rank `q`: `u = U^T x`, `s = 1 + S x`, `h = u * s`; for each of the 768 units
`a_n = gelu(z_n . h)`; `c = sum_n a_n y_n`; the block writes `V (c * (1 + S' x))`. The codes are traced:
`z_n = sum_(j = 0..3) sign_j Az[idx_j]` and `y_n` likewise from `Ay`, with `idx_j` and `sign_j` from SplitMix64 of
`(l << 40) | (side << 32) | (n << 8) | j`. Nothing about a unit is stored. Stored (the core): attention (`qkv`, `proj`), the
byte embedding (also the output table), the position table, the layer norms' weights and biases, and per block the four
rank-`q` matrices `U^T`, `S`, `S'`, `V` and the two atom pools of 192 atoms each.

**Host arithmetic.** Writing the core and the probe vectors into memory, choosing sequences, digesting outputs, comparing
files. The host does no arithmetic on a logit or a state.

## 1. The trace contract, shared with `SPEC_TRACE`

**The contract.** `trace(seed, address, tiers) -> value`, made of five parts, each a kernel primitive:

1. **An address:** a tuple of integers naming where the value is read.
2. **A fixed hash:** SplitMix64 (section 8). The mixer `$sm64_mix` and the stream `$sm64_at(seed, n)` are fixed; each instance
   states its key layout (how the address's integers become the hash's input word).
3. **A core:** the stored values the hash indexes and the stored maps the tiers apply. A **term** is
   `$trace_term(h, pool)`: `pool[h rem_u |pool|]`, negated when the top bit of `h` is set. Every instance draws its terms
   through it; the ladder's pool is the one atom `{+1}`, so its push is the sign of `h`'s top bit.
4. **The read:** `R_n(e) f = n (f . n) + e (f - n (f . n))` (`Read.lean`'s `read`; `held_reads.rs`'s `read_vec`), at the
   carrier's width, through `$read_axis` (section 3).
5. **An ordered sum over tiers:** a tier writes one or more times, in order; `value` is the ordered sum of the writes,
   `w_1 + w_2 + ...`, added left to right from the start, or a stated readout of it. A tier's write can read the state below it (the sum so far, through the read); the
   ladder is the instance whose tiers read none. Where the arithmetic is exact (integers) the order carries no bits; where it
   is floating point the order is bound.

**The kernel's numerics bind every instance** (`SPEC.md` section 2): core instructions, no fused multiply-add, sums in the
stated order, transcendentals from the kernel's own add-and-multiply forms and never the platform's.

**The owed extension: a frame per tier.** Attention reads earlier positions with weights taken from the state: a travel,
then a read. The contract designates it the walk's frame (a travel, then a read) at a model's scale (decision 10, section 18).
The contract grows by giving each
tier a frame, a travel step across addresses followed by the read; until it has that step, attention stays stored core.

**The ladder's instance under D1 to D7, written by the ladder builder** (scene 13, the first frame; the code it is written from
is `holon-draw-ladder/src/scenes/frame/first.rs` in the worktree `.claude/wt-ladder-object`, uncommitted at this reading, and
the differences of that code from this table are section 1's last table):

| part | the ladder |
|---|---|
| address | (tier `j`, block `(bx, by)`, layer of blocks) |
| hash | its own key layout: the key folded field by field, `k = $sm64_mix((k + GAMMA) ^ v)` over `(seed, tier, gx, gy, layer)`, then `h = $sm64_at(k, 1)` per block |
| core and term | the one-atom pool `{+1}`: a push is `$trace_term(h, {+1})`, `+1` or `-1` by `h`'s top bit |
| the read | each block is read once when its own cone closes (P-READ, P-SIZE): one outcome, one size |
| tiers | `1 ..= lit`; `value` = the field, the sum over tiers of the pushes (`tier_sum`), in integers, exact; no tier reads the state below it |

**GoldWorm's instance:**

| part | GoldWorm |
|---|---|
| address | (byte position `p`, layer `l`, unit `n`), with the code's side and term `j` as sub-fields; the bytes read so far fix the state |
| hash | the key packed in one word, `(l << 40) \| (side << 32) \| (n << 8) \| j`, hashed as `$sm64_at(key, 1)` (seed `0`: RATCHET's key carries none) |
| core | the atom pools (the terms' pools, 192 atoms of `q` floats each) and the stored maps: attention, embedding and position tables, norm weights and biases, `U^T`, `S`, `S'`, `V`, the output table |
| term | `$trace_term(h, Az_l)` with `|pool| = 192`: one of 192 atoms, signed by the top bit; a unit's code is the ordered sum of four terms |
| the read | `R_u(0)`, the read about the unit axis `u = (1, ..., 1) / sqrt(192)`, before every attention, every MLP and the output: the layer norm's mean is that read, exactly, and its centring is what the read takes off, the across part (section 3, item 3) |
| tiers | the six layers, each writing twice (attention, then the MLP); the residual stream is the ordered sum over tiers, `x = (((x_0 + w_1) + w_2) + ...) + w_12`, in f32, order bound |
| value | at `tiers = 6`: the 256 logits (the stream read against the output table); at a partial tier: the state after that write (`gw_state`); at one unit: its code (`gw_code`) |

**Where GoldWorm's forward pass does not fit the contract, and what absorbs it:**

- **Attention.** A tier's write at `(p, l)` reads the states at `(t, l)` for every `t <= p`, with mixing weights taken from
  the state (the softmax): a travel across positions, then a read. The contract designates it the walk's frame at a model's
  scale (decision 10) and absorbs it by the owed extension above, **a frame per tier**, whose travel mixes earlier addresses
  through the stored maps (`qkv`, `proj`) and the state. Until then attention stays stored core, computed by the kernel's ordered sums,
  `$exp_f32` and IEEE division. RATCHET's engine stores it too ("tracing it is a later stake"). RATCHET's PATH-1, measured on
  GoldWorm v6, names attention, read in full, among the three reasons a narrow MLP path does not pay (section 14). So the
  frame per tier is the object to trace for attention.
- **The norms.** The mean is the read `R_u(0)`, exactly; the centring is what that read takes off, its across part (section 3).
  The centring `I - u u^T` is not itself a member of `R_n(e)`. Two further parts are not reads: the rescale by
  `1 / sqrt(var + EPS)`, which is not linear in the state and so not a member of `R_n(e)`; and the per-channel weight and bias,
  a stored diagonal affine. Both stay core arithmetic and stored core.
- **The output table.** The value at the last tier is read against 256 stored rows (the embedding, tied): a stored readout,
  ordered dot products over stored core. It stays stored core.
- **The embedding.** Tier 0's start at the address, `wte[b] + wpe[p]`: stored core.
- **The object's matrices and its two nonlinear maps.** `U^T`, `S`, `S'`, `V` are stored core; GELU and the modulation
  `1 + S x` are per-coordinate maps built from add, multiply and `$exp_f32`.

**A Qwen-sized instance** is the same contract at width 1024 (24 layers, a vocabulary of 248,320; RATCHET's
`phone_engine/src/lib.rs` shapes and `OBJECT_DESIGN.md` section 2's count of 752.3 M parameters read per token). Its memory,
printed, not designed:

`Qwen3.5-0.8B, f32: stored core 752.3e6 x 4 = 3,009.2 MB = 45,917 pages; DeltaNet state 4.72e6 x 4 = 18.9 MB = 289 pages;
DeltaNet convolution window 18 x 3 x 6,144 x 4 = 1.3 MB = 21 pages; full-attention cache at 4,096 positions
6,144 x 4,096 x 4 = 100.7 MB = 1,536 pages; total 47,763 pages, beside the joined kernel's 1,206: 48,969 of wasm32's 65,536.
With its 264.2 M MLP weights replaced by GoldWorm's object form at q = 32 and 192 atoms per pool
(24 x (4 x 32 x 1024 + 2 x 192 x 32) = 3,440,640 floats): stored core 1,966.2 MB = 30,002 pages; total 31,848; beside the
kernel 33,054.`

**Where the ladder's code differed from this contract, and how each is settled** (the research lead, 2026-12-08):

| # | the difference | settled |
|---|---|---|
| D1 | key layout: the ladder folds each field through the mixer; GoldWorm packs the fields into one word | the contract fixes the mixer, the stream and the term; each instance chooses its key layout |
| D2 | what is read from the hash: the ladder read one bit of an 81-bit word from two stream steps; GoldWorm reads the top bit and `h rem 192` | the ladder uses the contract's term, `$trace_term(h, {+1})`, its sign `h`'s top bit; no bespoke 81-bit sign |
| D3 | terms per address: one push per block; four terms per unit | each instance's count; every term is `$trace_term` |
| D4 | whether a tier reads the state | the contract allows it; the ladder is the case that reads none |
| D5 | arithmetic: the ladder's integers, exact; GoldWorm's f32, order bound | the kernel's numerics bind every instance; integers stay exact on the ladder |
| D6 | the ladder's smooth control used the platform's f64 `ln` and `cos` | it uses the kernel's: `$sx_ln` (amendment 7, section 1; `$sc_ln` in lane C's uncommitted `d6_corrx.wat`) and the kernel's add-and-multiply sine and cosine `$sx_sc` (`d0_modex.wat`, on `$l1_sincos`) |
| D7 | no `SPEC_TRACE` text | the ladder builder writes `SPEC_TRACE` from this section's five parts, so the contract has one wording |

## 2. The bound source

RATCHET master at commit `d60123e7a470be807dff9fabbf7c593a759352a3` (`d60123e7`), read from git objects only (`git fetch`,
`git show`, `sha256sum`; RATCHET's working tree untouched):

| file | blob | sha256 |
|---|---|---|
| `experiments/trace_engine/src/lib.rs` | `f7f2b24fc0d302af6181519e73f6d46a4d98261b` | `ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0` |
| `experiments/trace_engine/Cargo.toml` | `a8718bd585f283d4be8a3d0da680f1d764f31405` | `1bc5d4ae86000ac3d003382c7028ecec62901942cb4e43bcb78ed56f95be71dc` |
| `experiments/trace_engine/src/bin/trace.rs` | `d5781f80fcafceab52b903f60c82e62293f8f4a0` | `5f8c86ac2990840a643962ae04e7e4bf416b2c93d644709abc9832d516ade9a4` |
| `experiments/trace_engine/tests/wasm_vs_native.mjs` | `8844393e0d496f7a325317f5cb3cfa69fe789f14` | `7f3ee5632004bf6817ec497c60efcacfeb30293e2c72942630e4d4fe836b99e7` |
| `experiments/kindscope/ABG1_AMENDMENT_1.md` | `20809051c484e3f87ef405a6f244750206b9e083` | `2efd492cc0c158ca9c997901488b313c799027f871e92092bd185212c634caf7` |
| `experiments/kindscope/PATH1_RESULTS.md` | `b619ab2f01013bdf12d3b4b855eeda25dd1d78cd` | `77a9300b5cf35ab5813d26cc679958e90463e00776520f995c2cc8e67bfc1b38` |
| `experiments/kindscope/OBJECT_DESIGN.md` | `256792240bf08f165ab715a324e84a1c554cce24` | `893edc986203a3d85e1cff33eeda1e4e9403395213b39bed6fe2de843a42457a` |
| `experiments/phone_engine/src/lib.rs` | `69acbff11305e1db76303ff427cf157f48671e21` | `6511b0a6b921d973af068ab0453a18d4b633c3c5c96eaa4ae37c0ed5a3c41959` |

`d60123e7` makes six functions of `lib.rs` public (`sum_dot`, `splitmix`, `ln`, `tanh_`, `gelu`, `Engine::trace`) and changes
no other character: `git diff ab9fe183 d60123e7 -- experiments/trace_engine/` is those six `fn` to `pub fn` lines, checked for
this spec and by GW0. RATCHET's ABG-1 amendment 1 (the last row) records the new digest: the frozen `fb03659e...` (blob
`9d59eed0` at `ab9fe183`, ABG-1 frozen at `5a69097e`) is now `ce888a5e...`, and ABG-1 runs it. RATCHET checked the native
logits on its smoke core over 256 bytes byte-identical before and after (`cmp`), and the WebAssembly build against native on
65,536 logits, 0 differing bits. `trace.rs`, `wasm_vs_native.mjs` and `phone_engine/src/lib.rs`
equal their digests in `PREREG_ABG1.sha256` (frozen at `5a69097e`); `Cargo.toml` is not in that file and is pinned here by its
own sha256. Line numbers of `lib.rs` are the same at both commits. Every row was read with `git -C /home/emoore/RATCHET show
d60123e7:<path>` and `sha256sum`, from RATCHET's git directory, for this spec.

**RATCHET's declaration of the object** (`kindscope.goldworm_traced`, as RATCHET's session states it; pending: RATCHET commits
it to its register after ABG-1 is scored, digest to come, and the HSL entry of section 15 names it as pending until then): the
view `unit_codes` is "unit n's input and output codes in block l: for j = 0..3, sign_j times atom[idx_j], where idx_j and
sign_j come from splitmix64 of (l, side, n, j); computed each byte, never stored".

## 3. Numbers, and each operation's kernel primitive

**The regime is `SPEC.md` section 2, in f32.** `f32`, `i32`, `i64` core instructions only; no `v128`; a multiply then an add
are two instructions and stay two; every sum runs in the order stated. **No export returns a NaN, and no NaN survives an
export:** the step refuses a non-finite logit (below), and every f32 export tests its own result (section 6). Within a step that
ends refused (`why` 5), non-finite values can sit in `SCRATCH`, `KC`, `VC` and `STATES`; they are zeroed before the export
returns. IEEE `add` and `mul` are commutative in bits, so the order of the two operands of one
operation is free; the association of three or more is bound. Every form below is lib.rs's (line numbers at `d60123e7`).

**Each operation and the primitive it calls.** A primitive is new only where the kernel has none; each new one says why.

| # | operation (where in the pass) | kernel primitive | existing or new, and why |
|---|---|---|---|
| 1 | the hash of `(l, side, n, j)` (each code term) | `$sm64_mix`, `$sm64_at` in `src/01_splitmix.wat` (section 8) | **shared.** Bound in lane D's text (amendment 7, section 3.4) and run in the ladder's Rust (`first.rs`, `mix`); the WAT fragment is written once, by whichever of lane D, `SPEC_TRACE` and GW reaches its WAT step first. Ruling 2 binds lane D to it |
| 2 | the ordered sum: every dot product (attention, `qkv`, `proj`, `U^T`, `S`, `S'`, `V`, the output table), the norm's two sums, the softmax's `z`, attention's weighted sum, the units' sum `c`, the residual stream | the kernel's left-to-right sum from `+0.0` (`SPEC.md` section 4's fine totals; `$k_mul`'s sums, amendment 5); its f32 instance `$osum_dot_f32(a, sa, b, sb, n)`, strides in elements | **the rule exists; the f32 function is new.** Every existing instance is f64 and inlined in its lane, and RATCHET's bits are f32. The pairwise tree of amendment 7 is lanes C and D's rule and is not used here |
| 3 | the layer norm's mean and centring (before each attention, each MLP and the output) | **the read,** `$read_axis_f32(f, a, e, n, out, across)` at `n = 192`, `a = ONES` (192 entries of `1.0`, the uniform axis unnormalised), `e = 0`, `out = ROUT`, `across = ACR` | **new: the read at the model's width.** The kernel reads at width 3 (TS's `$ts_read`, the Bloch form, f64) and on density matrices (lane R's Kraus form `$sxr_kread_s`, `n <= 64`, f64); nothing reads a vector at width 192. Same formula as `read_vec` and `Read.lean`'s `read`. Bits: below |
| 4 | `exp` (the softmax, and `tanh`) | `$exp_f32`, lib.rs's `exp_` bit for bit | **new, carried beside the kernel's `$a_exp` (settled, section 18).** `$a_exp` (S4) is the same construction (reduction by multiples of `ln 2`, a polynomial in Horner order, an exponent-field write) in f64, with a 128-row table and a degree-5 polynomial; its bits are not lib.rs's. RATCHET's bits at `d60123e7` are fixed and its fitted core is trained against its own `exp_`. One exp is owed: RATCHET's call, after ABG-1 is scored (section 18) |
| 5 | `tanh` (GELU) | `$tanh_f32`, `1 - 2 / (exp(2y) + 1)` on `$exp_f32` | **new:** the kernel has no `tanh` |
| 6 | GELU (each unit's activation) | `$gelu_f32` on `$tanh_f32`, add and multiply | **new:** the kernel has no GELU |
| 7 | `sqrt`, division (the norm's rescale, the softmax, `tanh`) | core instructions `f32.sqrt`, `f32.div` (IEEE, as the kernel's `f64.sqrt`, `f64.div`) | **no primitive needed** |
| 8 | a unit's code term | `$trace_term_f32(h, pool, q, atoms, out, first)`: the contract's term (section 1, part 3) | **new, owned by the trace contract;** the ladder's push is the same term over a pool of one unit atom |
| 9 | a tier's write added to the stream | the contract's ordered sum over tiers (item 2, one add per write) | the contract's |
| 10 | the embedding, the norms' weights and biases, the stored maps, the output table, the key/value cache | stored core and stored state, loads only | **stored core** (section 1, where it does not fit) |

**The read, item 3, and its bits.** `$read_axis_f32(f, a, e, n, out, across)` (`f`, `a`, `out`, `across` each the address of `n`
f32) computes, for an axis `a` given unnormalised: `s = $osum_dot_f32(a, 1, f, 1, n)`; `aa = $osum_dot_f32(a, 1, a, 1, n)`; `d = s / aa`; for each `i`: `along_i = a_i * d`;
`across_i = f_i - along_i`; `out_i = along_i + e * across_i`. It writes `out` (the read, `R_(a/|a|)(e) f`) and `across` (what
the read takes off at `e = 0`). With `a = ONES` at `n = 192`: `f_i * 1 = f_i` exactly, so `s` is lib.rs's `sum x_i` from `+0.0`;
`aa = 192.0` exactly; `d = s / 192.0` is lib.rs's `m`; `along_i = 1 * m = m`; `across_i = x_i - m`, lib.rs's own value. **The
layer norm called through the read gives lib.rs's bits**: its mean is the read `R_u(0)` about the unit axis
`u = ONES / sqrt(192)`, exactly, and its centring is that read's across part. The norm then
takes `var = (sum across_i * across_i) / 192.0` (lib.rs's `(a - m) * (a - m)`, the same bits), `r = 1.0 / sqrt(var + EPS)`,
`out_i = ((across_i * r) * w_i) + b_i`.

**The bound forms.**
- **DOT(a, sa, b, sb, n)** = `$osum_dot_f32` (`sum_dot`, lines 39 to 45): `s = +0.0`; `s = s + (a[i sa] * b[i sb])` for
  `i = 0 .. n-1`. Written `DOT(a, b, n)` where both strides are `1`; only attention's weighted sum (section 4) has another.
- **LN(x, w, b)** (`ln`, lines 55 to 64): `$read_axis_f32(x, ONES, 0, 192, ROUT, ACR)`, then the rescale and the affine above.
- **EXP(x)** = `$exp_f32` (`exp_`, lines 69 to 78): (1) if `x < XLO` return `+0.0`; if `x > XHI` return `+inf`; (2)
  `k = floor((x * LOG2E) + 0.5)`; (3) `r = (x - (k * LN2HI)) - (k * LN2LO)`; (4)
  `p = 1 + r * (1 + r * (C2 + r * (C3 + r * (C4 + r * (C5 + r * (C6 + r * C7))))))`, innermost first; (5) `ki = i32(k)`; if
  `ki < -126`: `(p * f32_from_bits((ki + 253) << 23)) * f32_from_bits(1 << 23)`; else `p * f32_from_bits((ki + 127) << 23)`.
  The kernel tests `x != x` first and returns `x`, before `i32.trunc_f32_s` (which traps on NaN; Rust's `as i32` saturates to
  `0`, and lib.rs's result is NaN through `p`). A NaN inside a step propagates as it does in lib.rs, and the step's refusal
  catches it at the logits. Only the exports `gw_exp`, `gw_tanh` and `gw_gelu` refuse a NaN argument (section 6).
- **TANH(y)** = `$tanh_f32` (`tanh_`, lines 82 to 84): `1.0 - (2.0 / (EXP(2.0 * y) + 1.0))`.
- **GELU(a)** = `$gelu_f32` (`gelu`, lines 87 to 89): `(0.5 * a) * (1.0 + TANH(GELU_K * (a + (((GELU_A * a) * a) * a))))`.
- **CODE(pool, l, side, n)** (`Engine::trace`, lines 109 to 120): for `j = 0 .. 3`: `h = $sm64_at(key(l, side, n, j), 1)`;
  `$trace_term_f32(h, pool, q, atoms, out, j == 0)`, which reads row `idx = h rem_u atoms`, negates it where `h >> 63 = 1`, and
  writes `out[i] = r` when `first`, else `out[i] = out[i] + r`. The first term is taken as it stands (a `-0.0` survives).

**The constants** (each an `f32.const` of these bits):

| name | lib.rs literal | f32 bits | value |
|---|---|---|---|
| `LOG2E` | `1.442_695_04_f32` | `0x3FB8AA3B` | 1.44269502163 |
| `LN2HI` | `0.693_145_75_f32` | `0x3F317200` | 0.693145751953 |
| `LN2LO` | `1.428_606_8e-6_f32` | `0x35BFBE8E` | 1.42860676533e-6 |
| `C2` | `0.5` | `0x3F000000` | 0.5 |
| `C3` | `0.166_666_67` | `0x3E2AAAAB` | 0.166666671634 |
| `C4` | `0.041_666_668` | `0x3D2AAAAB` | 0.0416666679084 |
| `C5` | `0.008_333_334` | `0x3C088889` | 0.00833333376795 |
| `C6` | `0.001_388_888_9` | `0x3AB60B61` | 0.00138888892252 |
| `C7` | `0.000_198_412_7` | `0x39500D01` | 0.000198412701138 |
| `XLO` | `-87.3` | `0xC2AE999A` | -87.3000030518 |
| `XHI` | `88.7` | `0x42B16666` | 88.6999969482 |
| `EPS` | `1e-5` | `0x3727C5AC` | 9.99999974738e-6 |
| `GELU_K` | `0.797_884_6_f32` | `0x3F4C422A` | 0.797884583473 |
| `GELU_A` | `0.044715` | `0x3D372713` | 0.0447149984539 |
| `SC` | `1.0 / (48 as f32).sqrt()` | `0x3E13CD3A` | 0.144337565 (`sqrt(48.0)` is `0x40DDB3D7`) |

`SC` is formed at run time as `1.0 / sqrt(48.0)`, as lib.rs forms it; its bits are pinned.

**Two properties of EXP, mirrored and not changed.** (i) For every `x >= XLO`, `k >= -126` (`floor(-125.447) = -126`), so
the `ki < -126` branch is unreachable; the kernel keeps it, operation for operation. (ii) From `x = 0x42B0C0A6`
(`88.3762665`, the smallest f32 with `k = 128`) to `XHI`, `ki = 128` and `f32_from_bits(255 << 23) = +inf`. Neither touches a
finite run's logits: attention's arguments are `<= 0`, and TANH of a large argument takes `2.0 / (inf + 1.0) = 0`. The referee
prints, for every pin, the least and greatest argument of EXP in attention and in TANH (prints only; they decide
nothing).

**The step's refusal** (the kernel's rule, mirrored by the referee's wrapper). lib.rs computes with IEEE infinities and NaNs
as they arise; a non-finite core or an overflowing run gives NaN logits, whose payload bits differ between x86 and
WebAssembly. The lane refuses instead: after a step, if any of the 256 logits is not finite (exponent field `0xFF`, an integer
test), the step is refused, the sequence's state (position, both caches, scratch, `STATES`, logits) is zeroed,
`poisoned = 1`, and the export returns `0`. A poisoned sequence refuses every step until `gw_reset`. Every bit-equality claim
is on runs with finite logits at every step; on a refused run the claim is that every producer refuses at the same step.

## 4. The forward pass per byte, as bound (`Engine::step`, lines 122 to 172)

With `p` the position (`0 <= p <= 255`) and `b` the byte; the primitive of section 3 named in brackets:
1. `x[i] = wte[b * 192 + i] + wpe[p * 192 + i]` [stored core]. `STATES[0] = x`.
2. For each block `l = 0 .. 5` (tensors at layout index `bi = 4 + 12 l`):
   1. `h = LN(x, ln1_w, ln1_b)` [the read].
   2. `qkv[o] = DOT(qkv_w[o * 192 ..], h, 192)`, `o = 0 .. 575` [ordered sum over stored rows].
   3. `KC[l][p][i] = qkv[192 + i]`, `VC[l][p][i] = qkv[384 + i]` [stored state].
   4. For each head `hh = 0 .. 3`: `s_t = DOT(qkv[48 hh ..], KC[l][t][48 hh ..], 48) * SC`, `t = 0 .. p`; `mx = -inf`, then for
      `t` in order `mx = s_t` where `s_t > mx`; `S_t = EXP(s_t - mx)`; `z = +0.0`, then `z = z + S_t` in `t` order (an
      inline loop); `S_t = S_t / z`; `o[48 hh + i] = DOT(S, 1, VC[l][0] + 48 hh + i, 192, p + 1)`, the weighted sum from
      `+0.0` in `t` order at stride 192 [ordered sums, `$exp_f32`]. lib.rs's `acc += s[t] / z * v` forms `s[t] / z` first, so
      the stored quotient gives the same bits.
   5. `x[i] = x[i] + DOT(proj[i * 192 ..], o, 192)` [the tier sum]. `STATES[2 l + 1] = x`.
   6. `xh = LN(x, ln2_w, ln2_b)` [the read].
   7. `hq[j] = DOT(ut[j * 192 ..], xh, 192) * (1.0 + DOT(s[j * 192 ..], xh, 192))`, `j = 0 .. q-1`.
   8. `c[j] = +0.0`. For `n = 0 .. 767` in order: `zc = CODE(Az_l, l, 0, n)`; `a = GELU(DOT(zc, hq, q))`;
      `yc = CODE(Ay_l, l, 1, n)`; `c[j] = c[j] + (a * yc[j])`, `j = 0 .. q-1` [the trace term, `$gelu_f32`, ordered sums].
   9. `e[j] = c[j] * (1.0 + DOT(s2[j * 192 ..], xh, 192))`.
   10. `x[i] = x[i] + DOT(v[i * q ..], e, q)` [the tier sum]. `STATES[2 l + 2] = x`.
3. `p = p + 1`.
4. `hn = LN(x, lnf_w, lnf_b)` [the read]; `logit[c] = DOT(wte[c * 192 ..], hn, 192)`, `c = 0 .. 255` [stored readout].

The core's layout is lib.rs's `layout(q, atoms)` (lines 22 to 34): `wte` (256 x 192), `wpe` (256 x 192), `lnf_w`, `lnf_b`,
then per block `ln1_w`, `ln1_b`, `qkv` (576 x 192), `proj` (192 x 192), `ln2_w`, `ln2_b`, `ut` (q x 192), `s` (q x 192),
`s2` (q x 192), `v` (192 x q), `az` (atoms x q), `ay` (atoms x q): 76 tensors, f32 little-endian, in that order. The copies
into `STATES` are stores of values already computed; no logit's bits depend on them.

## 5. Memory (offsets in bytes)

**The plan (decided, section 18, item 1).** Pages 0 to 949 are taken (lanes M and R, TS 525 to 909, C 910 to 941, D 942 to
949; amendment 7's `(memory 950 950)`). `SPEC_TRACE` is reserved 128 pages, 950 to 1077. **Lane GW takes pages 1078 to 1205.**
The new memory declaration is **`(memory 1206 1206)`**, with `(global $HEADGW i32 (i32.const 0x4360000))` (page 1078). Every
GW address is `$HEADGW` plus a constant, so `SPEC_TRACE`'s real size moves one global and no bit of any result.

| offset from `$HEADGW` | size | name | holds |
|---|---|---|---|
| `0x0` | `0x100` | header | i32: `core_ok` @0, `q` @4, `atoms` @8, `pos` @12, `poisoned` @16, `refusals` @20, `nfloats` @24, `why` @28 |
| `0x100` | `0x300` | `OFFS` | 76 i32: each tensor's byte address in `CORE` |
| `0x400` | `0x400` | `LOGITS` | 256 f32 |
| `0x800` | `0x100` | `OUTC` | 64 f32: `gw_code`'s output |
| `0x1000` | `0x3000` | `SCRATCH` | `X` @0x0 (192), `H` @0x300, `QKV` @0x600 (576), `O` @0xF00, `S` @0x1200 (256), `XH` @0x1600, `HQ` @0x1900 (64), `C` @0x1A00, `ZC` @0x1B00, `YC` @0x1C00, `E` @0x1D00, `HN` @0x1E00 (192), `ACR` @0x2100 (192, the read's `across`), `ROUT` @0x2400 (192, the read's `out`); f32 |
| `0x4000` | `0x2000` | `PROBE` | `PA` @0x0, `PB` @0xC00: 768 f32 each (operands of `gw_dot` and `gw_read`) |
| `0x6000` | `0x2800` | `STATES` | 13 x 192 f32: the state after each write of the last step |
| `0x9000` | `0x1800` | `RD` | `gw_read`'s output: `out` @0x0, `across` @0xC00, 768 f32 each |
| `0xA800` | `0x300` | `ONES` | 192 f32, each `1.0`: the read's uniform axis, written by `gw_core` (and by the device's launch) |
| `0xAB00` | `0x5500` | spare | |
| `0x10000` | `0x120000` | `KC` | `[l][t][i]`, f32, `l < 6`, `t < 256`, `i < 192` |
| `0x130000` | `0x120000` | `VC` | the same |
| `0x250000` | `0x580000` | `CORE` | `nfloats` f32 in layout order |
| `0x7D0000` | `0x30000` | spare | |

**The size of the real object.** The largest admitted core is `q = 64`, `atoms = 192`: 1,430,400 floats, 5,721,600 bytes,
87.3 pages (`CORE` holds 88). At `q = 32`, `atoms = 192` (traced_32, the declared shape) the core is 1,209,216 floats:
attention 884,736; embedding and position tables 98,304; norms 4,992; the rank-32 matrices 147,456; the two atom pools 73,728.
The stored parts are 1,135,488 floats. The per-sequence state is the cache, 2,359,296 bytes (36 pages) at 256 bytes of
context, plus scratch, probes and `STATES` (one page). 125 of the 128 pages are used.

**The fit.** WebAssembly memory in wasm32 is capped at 65,536 pages (4 GiB). The joined module declares 1,206 pages, 75.4 MiB.
Lane GW fits beside every existing lane with 64,330 pages to spare, in the one module, with no second instance and no memory64.
Section 1's Qwen line fits too (48,969 pages dense, beside the kernel). For a model whose stored core does not fit, the options
are a separate module instance from the same fragments with its lane base relocated, or memory64; **the recommendation is the
separate instance**, which keeps every load an `i32` address, the form the translator's rows and the device's guards admit.

**The standalone build `gw.wasm` (decided, section 18, item 4).** The same fragments (`01_splitmix.wat`, `g0_goldworm.wat`)
with the memory fragment `src/00_memory_gw.wat` in place of `00_memory.wat`: `(memory (export "memory") 126 126)` and
`(global $HEADGW i32 (i32.const 0x10000))`, 8.26 MB. In the joined build `00_memory.wat` carries `(memory (export "memory")
1206 1206)` and `$HEADGW = 0x4360000`. `gw.wasm` is shipped to RATCHET; it is the sixth producer of section 9 and must
match the joined kernel byte for byte on every pin.

**The join.** `kernel/goldworm` merges a `kernel/ripples-lanes` commit at or after `9793e173` (amendment 7's join with
`kernel/ts-build`; memory 950), at one of its step boundaries, before GW's WAT step. On the join
the memory line becomes `(memory 1206 1206)`; every script that asserts the page count (`950` after amendment 7) moves to
`1206`; every certified lane's pins are re-taken on the joined kernel and must be byte-identical to their certified files
(GW4). A change of the memory declaration moves `kernel.wasm`'s sha256 and no lane's bits.

## 6. Exports

Argument types: `q`, `atoms`, `byte`, `l`, `side`, `n`, `j`, `w` are i32; `x`, `y`, `a`, `e` are f32. A refused call adds 1
to `refusals`, sets `why`, and changes nothing else except as stated. An i32 export refuses by returning `0`; an f32 export by
returning `+0.0` with `why` set (the host reads `why` after every probe call); an i64 export by returning `0`. **Every f32 export tests its result for NaN** (`r != r`) and refuses with `why` 9 where it is
NaN: `gw_gelu(-inf)` is `-inf * 0`, and `gw_dot` and `gw_read` overflow to `inf - inf` on finite operands. `gw_read` tests
every entry of `RD`'s `out` and `across` and zeroes `RD` on a refusal. An infinite result is returned (EXP's `+inf` from
`0x42B0C0A6`, a pinned value). The referee's wrapper mirrors each test.

| export | mirrors | what |
|---|---|---|
| `gw_core_base() -> i32` | `core_buf` | `CORE`'s address; the host writes the core there |
| `gw_core(q, atoms) -> i32` | `Engine::new` | declares the core. Refused (`why` 6) where `q` is not in `[1, 64]` or `atoms` not in `[1, 192]`; refused (`why` 7) where any of the `nfloats` entries is not finite. On success writes `q`, `atoms`, `nfloats`, `OFFS`, sets `core_ok = 1`, then `gw_reset`. A refused call sets `core_ok = 0` |
| `gw_reset()` | `Engine::reset` | `pos = 0`, `poisoned = 0`; zeroes `KC`, `VC`, `SCRATCH`, `STATES`, `LOGITS` |
| `gw_step(byte) -> i32` | `Engine::step` | section 4; returns `LOGITS`'s address. Refused with no state change: `core_ok = 0` (`why` 1), `byte > 255` (2), `pos = 256` (3; lib.rs panics there), `poisoned = 1` (4). Refused after the computation: a non-finite logit (5), with section 3's zeroing |
| `gw_state(w) -> i32` | | `STATES[w]`'s address, `w = 0 .. 12`: the stream after write `w` of the last step (0 the embedding; `2l + 1` after block `l`'s attention; `2l + 2` after its MLP). Refused where `w > 12` or no step has run since `gw_reset` (`why` 8) |
| `gw_code(l, side, n) -> i32` | `Engine::trace` | the view `unit_codes`: CODE into `OUTC`. Refused where `core_ok = 0`, `l > 5`, `side > 1` or `n > 767` (`why` 8) |
| `gw_hash(l, side, n, j) -> i64` | `splitmix` | `$sm64_at(key, 1)`. Refused as `gw_code`, and `j > 3` |
| `gw_read(n, e) -> i32` | `read_vec` | `$read_axis_f32(PA, PB, e, n, RD, RD + 0xC00)`; returns `RD`'s address. Refused where `n` is not in `[1, 768]`, `e` is not in `[0, 1]`, an operand is not finite, `PB . PB = 0`, or an entry of `out` or `across` is NaN (`why` 9) |
| `gw_exp(x)`, `gw_tanh(y)`, `gw_gelu(a) -> f32` | `exp_`, `tanh_`, `gelu` | the leaves. Refused on a NaN argument or a NaN result (`why` 9) |
| `gw_dot(n) -> f32` | `sum_dot` | DOT(`PA`, `PB`, `n`). Refused where `n` is not in `[1, 768]`, an operand is not finite, or the result is NaN (`why` 9) |
| `gw_pos()`, `gw_refusals()`, `gw_why() -> i32` | | |

The lane posts nothing to the ledger and writes no marks: an instrument tier, as L1, L2, WC and TS are.

**Fragments.** `src/g0_goldworm.wat` holds the primitives `$osum_dot_f32`, `$read_axis_f32`, `$exp_f32`, `$tanh_f32`,
`$gelu_f32`, `$trace_term_f32` and GW's own functions (`$gw_ln`, `$gw_code`, `$gw_attn`, `$gw_mlp`, `$gw_block`, `$gw_step`,
the exports). The primitives carry no `gw_` prefix: the ladder's kernel instance and any later f32 lane call them. GW calls
`$sm64_mix` and `$sm64_at` in `src/01_splitmix.wat`. Admitted instructions: `f32.add`, `sub`, `mul`, `div`, `sqrt`, `neg`,
`floor`, `const`, `load`, `store`, `eq`, `ne`, `lt`, `gt`, `le`, `ge`, `reinterpret_i32`; `i32.reinterpret_f32`,
`i32.trunc_f32_s`; `i32.load`, `i32.store`; `i32` and `i64` integer arithmetic and comparisons including `i64.rem_u` (the byte
test `byte > 255` is `i32.gt_u`); `i64.extend_i32_u`, `i32.wrap_i64`; `local.get`, `local.set`, `local.tee`, `global.get`;
`select`, `block`, `loop`, `if`, `br`, `br_if`, `return`, `call`. No `f32.min`, `max`, `copysign`, `nearest`, `abs`, no `i32.popcnt`, no
`memory.*`. GW4 checks the list on the printed module.

## 7. The referee

**lib.rs's numerics are inside `SPEC.md` section 2, and the referee imports lib.rs unchanged.** Every value is f32; every sum
is a scalar loop in index order from `+0.0` (in `trace`, from the first term); Rust never contracts a multiply and an add into a
fused multiply-add (it sets no contraction flag at any `target-cpu`), and LLVM does not reassociate an f32 reduction without
fast-math, so a vectorised elementwise loop leaves every bit as the scalar loop gives it. The operations are add, subtract,
multiply, IEEE division, IEEE `sqrt`, `floor`, a saturating f32 to i32 conversion, an exponent-field write, comparisons and
integer arithmetic, each correctly rounded or exact on every conforming build. RATCHET found the same: its two builds agree on
65,536 logits.

**RATCHET's claim about exp and tanh, checked.** `exp_` is add and multiply plus `floor`, one conversion and an exponent-field
write, as its doc comment says. `tanh_` adds one IEEE division (`2.0 / (exp_(2y) + 1.0)`). ABG-1's wording ("from add, multiply,
floor and an exponent write") left the division out; RATCHET's amendment 1 corrects it to "from add, multiply, division,
floor and an exponent write", credited to this lane's review. The division is a correctly rounded core instruction, so the
numerics stand inside section 2.

**Where.**
- `engine/vendor/trace_engine/`: RATCHET's `Cargo.toml` and `src/lib.rs`, byte-identical (GW0), from `git archive` of the bound
  commit, a member of the engine workspace (its `[profile.release]` is ignored; the workspace builds at `opt-level = 3`, as
  RATCHET's does). `holon-kernel-ref` depends on it by path. Its four `#[no_mangle]` symbols (`core_buf`, `init`, `reset`,
  `step`) enter every binary that links the referee; GW0 checks each is present once in each referee example (`nm`).
- `holon-kernel-ref/src/goldworm.rs`, std only:
  - `pub struct Gw`, the wrapper around `trace_engine::Engine`: every export of section 6 with the kernel's refusals. `gw_step`
    calls `Engine::step` unchanged and applies section 3's refusal to `Engine::logits`; it counts steps (lib.rs's `pos` is
    private) and refuses at 256 before the call.
  - **The leaves, imported (section 18, item 2):** `sum_dot`, `splitmix`, `ln`, `exp_`, `tanh_`, `gelu` and `Engine::trace`
    are public at `d60123e7`, and the referee calls them from the vendored crate. No leaf is transcribed. The one part the
    referee writes is the composition that exposes the thirteen states: `Gw::step_states` calls the imported leaves in
    `Engine::step`'s order (lines 122 to 172), over the core laid out by the public `layout`, with its own key and value
    cache (lib.rs's `k`, `v`, `pos` are private). **GW2 holds `Gw::step_states`'s logits to `Engine::step`'s in bits on
    every pin.**
  - The wrapper mirrors the kernel's result tests: every f32 export's NaN test (section 6).
  - `read_axis(f, a, e) -> (out, across)`: the referee of `$read_axis_f32`, in section 3's form, f32. GW-RD holds it to
    lib.rs's `ln` (imported) through the norm built on it, and to `held_reads.rs`'s `read_vec` at width 3 in f64
    (the same text in f64, on axes whose computed `n . n` is exactly `1.0`, where `read_vec`'s first-product start and the
    `+0.0` start agree; they differ only on a sum of `-0.0` products, which the drawn axes exclude).
**What is independent of what.** The certificate compares two texts of the forward pass: RATCHET's `lib.rs` (run as R-N and
R-W, and imported by the referee H-R) and the kernel's WAT (run as H-W and H-S, and translated into the device H-G). A third
text, `Gw::step_states`, serves the thirteen states only; GW2 holds it to `lib.rs`'s logits. RATCHET's posted digest
(section 9) comes from RATCHET's own session and its own build tree on the same host and the same rustc `1.95.0` as R-N: it is
independent in who runs it and from what checkout, not in machine or toolchain.

- `holon-unify/src/splitmix.rs`: `mix(z: u64) -> u64` and `at(seed: u64, n: u64) -> u64` (section 8), zero dependencies,
  shared with lane D and `SPEC_TRACE`.
- `holon-kernel-ref/examples/gwcore.rs` (the synthetic cores), `pingw.rs` (`engine/kernel/pinsgw.json`, `pinsgw.sha256`, the
  logit files), `gategw_ref.rs` (GW2, GW-RD, GW-SM's referee half).

## 8. The shared SplitMix64 routine, defined once

SplitMix64 (Steele, Lea and Flood, 2014). Two functions, one fragment, one referee:

- `$sm64_mix(z: i64) -> i64`: `z = (z ^ (z >>u 30)) * 0xBF58476D1CE4E5B9`; `z = (z ^ (z >>u 27)) * 0x94D049BB133111EB`;
  `z ^ (z >>u 31)`, wrapping.
- `$sm64_at(seed: i64, n: i64) -> i64`: `$sm64_mix(seed + n * 0x9E3779B97F4A7C15)`, wrapping: the `n`-th output of the stream
  seeded at `seed`.

The callers: **GW** (lib.rs's `splitmix(x)` adds `GAMMA` once and mixes: `$sm64_at(x, 1)`); **lane D** (amendment 7, section
3.4: `$sm64_at(SEED, key)`, bound by ruling 2); **the ladder** (`first.rs`: `mix` is `$sm64_mix`; its fold step `mix((k + GAMMA) ^ v)` is `$sm64_mix` of a word its key
layout forms, and its push is `$trace_term($sm64_at(k, 1), {+1})`, section 1, D1 and D2). Ruling 2 records lane D's
uncommitted referee and fragment: both compute the formula inline, and the fragment's `SEED` global is not amendment 7's. The fragment is `src/01_splitmix.wat`, written by whichever of lane D, `SPEC_TRACE` and GW reaches its WAT step
first. The referee is `holon_unify::splitmix`. The published vector: the stream seeded at `0` gives `0xE220A8397B1DCDAF`, then
`0x6E789E6AA1B965F4` (GW-SM).

## 9. Cores, sequences and pins

**No RATCHET staked point.** The pins use no byte of ABG-1's scoring text (bytes 88,000,000 to 89,999,999 of
`TinyStories-train.txt`) or of GEN-1's (86 to 88 M). The synthetic cores are fitted to nothing.

**The synthetic cores** (`gwcore.rs`; every engine reads the written file, pinned by sha256). `SEED_GW =
0x474F_4C44_574F_524D` ("GOLDWORM"). For tensor `k` (`0 .. 75`) and element `i`: `m = $sm64_at(SEED_GW, (k << 32) | i) >>u
40` (24 bits); `v = f32(m) * 2^-23 - 1.0` (exact, in `[-1, 1)`); the entry is `v * 2^-2` for `wte`, `wpe`, `az`, `ay`;
`v * 2^-3` for `qkv`, `proj`, `ut`, `v`; `v * 2^-5` for `s`, `s2` and every norm bias; `1.0 + v * 2^-3` (one f32 add) for every
norm weight. The scales keep each block's state near unit size, so GELU runs through both tails and the softmax spreads.

| core | `q` | `atoms` | floats | why |
|---|---|---|---|---|
| `S32` | 32 | 192 | 1,209,216 | the declared shape (traced_32) |
| `S16` | 16 | 192 | 1,098,624 | ABG-1's traced_16 shape |
| `S64` | 64 | 192 | 1,430,400 | ABG-1's traced_64 shape; the region's largest |
| `S32P` | 32 | 61 | 1,158,912 | a prime pool: `h rem 61` off every power of two |
| `FIT32` | 32 | 192 | 1,209,216 | pending, digest to come: GEN-1's staked fit writes it (`abg_export.py --core`), and RATCHET names the file and its sha256 then. Holon records the digest only (decided, section 18, item 5) |

**The sequences** (`T1` to `T3` 256 bytes each, one full context; `T4` 200 steps): `T1`, the bytes `0 .. 255`; `T2`, the ASCII text `A small worm dug a
long tunnel under the garden. Each day it found a new stone, and each stone had a story. ` repeated and cut at 256 bytes
(written here, from no dataset); `T3`, byte `t` is `$sm64_at(0x4757_5F54_4558_5433, t) >>u 56` ("GW_TEXT3"); `T4`, `T2`'s
first 100 bytes, `gw_reset`, then `T1`'s first 100 bytes: 200 steps, whose steps 100 to 199 must equal `T1`'s steps 0 to 99,
bit for bit (GW1, GW3).

**The pins** (`pinsgw.json`, written by `pingw.rs`; `gategw.mjs` writes the same file from the kernel). Drawn values come from
`$sm64_at(0x4757_5049_4E53_3031, i)` ("GWPINS01"), restarted per pin. **From a draw `u` to an f32 input,** by host integer
arithmetic, every value exact: `m = u >>u 40` (24 bits); a value in `[-1, 1)` is `(m - 2^23) * 2^-23`, in `[-128, 128)` is
`(m - 2^23) * 2^-16`, a keep `e` in `[0, 1)` is `m * 2^-24` (each an integer below `2^24` times a power of two, written by
converting the integer and setting the exponent field); a subnormal operand has the bits `((u >>u 63) << 31) | (m & 0x7FFFFF)`;
an operand for a product below `2^-126` is a value in `[-1, 1)` times `2^-64`, by the exponent field. The host writes every
drawn input to `gwdraws.bin`, pinned by sha256 in `pinsgw.json`, and every producer reads that file.

| pin | what |
|---|---|
| `gw-logits` | every core in {`S32`, `S16`, `S64`, `S32P`} on every sequence in {`T1` .. `T4`}: the file of every step's 256 logits (65,536 f32 per sequence), its sha256; the logits at steps 0, 127 and 255 in hex |
| `gw-fit` | pending, digest to come: `FIT32` on `T2`, the same record, once GEN-1's fit writes `FIT32` |
| `gw-state` | on `S32` and `S64`, `T2`: the thirteen states at steps 0, 127, 255, in hex; the sha256 of all thirteen at every step |
| `gw-codes` | on `S32`, `S32P`: every `(l, side, n)` (9,216 codes), sha256; `(0, 0, 0)`, `(0, 1, 0)`, `(5, 1, 767)` in hex |
| `gw-hash` | every `(l, side, n, j)` (36,864 values), sha256; the twelve of section 19 in hex |
| `gw-read` | `gw_read` at `n` in {1, 3, 48, 192, 768}, `e` in {0, 0.25, 0.5, 1} and 64 drawn, on drawn `f`; axes: the uniform axis, drawn unnormalised axes, coordinate axes, and an axis whose `a . a` is a power of two |
| `gw-leaf` | `gw_exp`, `gw_tanh`, `gw_gelu` at 4,096 drawn `x` in `[-128, 128)`, at `XLO`, `XHI` and their two f32 neighbours, at `0x42B0C0A6` and its two neighbours, `+0.0`, `-0.0`, `+inf`, `0x0DA24260` and `0x8DA24260` (the f32 nearest `1e-30` and `-1e-30`); `-inf` for `gw_exp` and `gw_tanh` (`gw_gelu(-inf)` is a refusal, in `gw-refuse`) |
| `gw-dot` | `gw_dot` at `n` in {1, 48, 192, 767, 768} on drawn operands, and on operands with f32 subnormals and products below `2^-126` |
| `gw-refuse` | every refusal of section 6 once, with returns, `refusals`, `why`, including `gw_gelu(-inf)` and a `gw_dot` whose products overflow to `inf - inf`; a core with one `NaN`, one `+inf`; **the overflow core:** `S32` with every entry of `wpe` row 65 set to `0x7F61B1E6` (`3e38`), on `T1`: steps 0 to 64 finite, step 65 refused (`why` 5) on every producer, its norm's sum overflowing to `+inf` and the centring giving `-inf * 0 = NaN`; the step at `pos = 256`; a step after a refusal and after `gw_reset` |

**The six producers.** Each writes the `gw-logits` and `gw-fit` files:

| producer | what runs |
|---|---|
| R-N | RATCHET's `trace` binary, built native from `git archive` of the bound commit into a scratch directory outside both working trees |
| R-W | RATCHET's crate built `--target wasm32-unknown-unknown --lib` from the same archive, run by `gw_ratchet_dump.mjs` through RATCHET's exports; and RATCHET's own `wasm_vs_native.mjs`, unchanged, against R-N: `"bit_differences":0` |
| H-R | the referee (`pingw.rs`) |
| H-W | the joined kernel `kernel.wasm` (`gategw.mjs`) |
| H-S | the standalone `gw.wasm` (`gategw.mjs --standalone`) |
| H-G | the device (`gw.cu`, section 10) |

`T4` runs on R-N as two processes (lib.rs's binary has no reset). **RATCHET's independent producer:** once Holon publishes
the `S32` core (the file, or its sha256 with `gwcore.rs`, which writes it), RATCHET's session builds its engine native from
a `git archive` of `d60123e7`, runs `S32` on `T2`, and posts the logits file's sha256, which GW3x holds to the six producers'.

## 10. The device tier

CUDA in `engine/crates/holon-gpu`, unit `gw`, built with `SPEC_S1X.md` section 5's one compiler under amendment 3's rule 1, with
`-fmad=false -ftz=false -prec-div=true -prec-sqrt=true`. The leaves are translated from `01_splitmix.wat` and
`g0_goldworm.wat`'s text by `translate.mjs`; the loop over a sequence's bytes, the copy of `LOGITS` (and `STATES`) to the output
after each step, and the launch are written by hand.

**The translator's `--gw` mode** (a fourth mode beside the default, `--slot` and `--ts`; refused together with `--slot`,
`--slot-base` or `--ts`; the default, `--slot` and `--ts` outputs stay byte for byte as they are, GW0t):

1. **f32 rows,** new to the translator, one C statement on a fresh temporary each:

   | WebAssembly | C |
   |---|---|
   | `f32.add`, `sub`, `mul`, `div` | `__fadd_rn`, `__fsub_rn`, `__fmul_rn`, `__fdiv_rn` (never merged into a fused multiply-add) |
   | `f32.sqrt` | `__fsqrt_rn` |
   | `f32.neg` | unary minus (a sign flip) |
   | `f32.floor` | `floorf` |
   | `f32.const` | `__int_as_float(0x........)` of the same bits |
   | `f32` comparisons | the C comparisons (`ne` true on NaN) |
   | `f32.reinterpret_i32`, `i32.reinterpret_f32` | `__int_as_float`, `__float_as_int` |
   | `i32.trunc_f32_s` | a cast, guarded: NaN or out of `[-2^31, 2^31)` sets the thread's flag and returns |

   `i64.rem_u` and `i64.rem_s` take `--slot`'s guarded rows.
2. **The core table row, `f32.load` only, tested at run time:** `d = addr + offset - CORE` (`CORE = $HEADGW + 0x250000 =
   0x45B0000`), uint32; if `d < 4 len` it reads `tb[d >> 2]`, guarded by `d & 3 == 0`. `tb` is `const float *`, uploaded once
   and shared; `len` is from the launch, never from the slot.
3. **The GW slot row:** every other load or store (`f32.load`, `f32.store`, `i32.load`, `i32.store`; any other form refused)
   becomes `sl[e]` with `e = addr + offset - $HEADGW`, uint32, guarded by `e < 0x250000` and alignment 4. A store into `CORE`,
   an `i32.load` at a core address, and a load past `len` each raise the flag through this guard.

Hidden parameters after `fl`: `sl` (`slot_base + seq x 0x250000`), `tb`, `len`; passed down every call.

**The launch.** One thread per sequence. It writes the header fields `gw_core` would write (`core_ok`, `q`, `atoms`, `nfloats`,
`OFFS`) and `ONES` into its slot, then `gw_reset`'s zeroing, then for each byte `gw_step` and the copies. It takes a reset
point: a step index before which it runs `gw_reset`'s zeroing again (`T4`'s 100). Where `gw_step` refuses, the thread writes
the refused step's index beside its flag and stops. It checks `1 <= q <= 64`,
`1 <= atoms <= 192` and `len` equal to the layout's length; a failed check raises the sequence's flag and runs nothing. Every
sum stays in one thread in its bound order. 1,024 sequences take 2.3 GiB of slots. The core is checked finite on the host
before upload, by the referee's check.

**The device roots:** `gw_step`, `gw_code`, `gw_hash`, `gw_read`, `gw_exp`, `gw_tanh`, `gw_gelu`, `gw_dot`, with their leaves.

**The PTX gate for f32** (amendment 3's rule 1, extended to f32 here): every f32 `add`, `sub`, `mul`, `div`, `sqrt` carries
`.rn` and no `.ftz`; banned anywhere: floating-point `fma` or `mad`, any `.approx`, any `.ftz` on a float instruction, any
`rcp` without `.rn`; `rcp.rn.f32` allowed and counted only where the kernel's text divides the constant `1.0` (the norm's
`1.0 / sqrt`, and `SC`). Integer `mad.lo` and `mad.hi` allowed and counted.

**Production runs.** The lane has no Holon stake and no production run. A later stake on the device lane names its own audit,
in `SPEC_S1X.md` section 9's form.

## 11. Gates

Every gate prints every row and every red row.

| gate | what | bar |
|---|---|---|
| GW0 | provenance, from RATCHET's git directory `/home/emoore/RATCHET/.git` (`git -C /home/emoore/RATCHET archive d60123e7 experiments/trace_engine`, never its working tree): the vendored `lib.rs` and `Cargo.toml`, and the scratch archive's `lib.rs` and `Cargo.toml` that R-N and R-W build from, sha256 equal to section 2's (`lib.rs` `ce888a5e...`, `d60123e7`); `git diff ab9fe183 d60123e7` on `lib.rs` is exactly the six `fn` to `pub fn` lines; the archive's `trace.rs` and `wasm_vs_native.mjs` equal theirs; each `#[no_mangle]` symbol present once in each referee binary | EXACT |
| GW2 | the referee's composition against lib.rs: `Gw::step_states` (the imported leaves, composed) against the vendored `d60123e7` `Engine::step` on every `gw-logits` pin | EXACT |
| GW-RD | the read: `read_axis` against lib.rs's `ln` (the norm built on the read) on every input to a norm in `gw-state`'s runs (13 norms x 256 steps x 2 cores, `S32` and `S64` on `T2`: 6,656 inputs); `read_axis` at width 3 in f64 against `read_vec` on 4,096 drawn axes whose computed `n . n` is exactly `1.0` (drawn by rejection, so the division by `n . n` is exact) | EXACT |
| GW-SM | `$sm64_at` on the kernel against `holon_unify::splitmix::at` on 4,096 drawn `(seed, n)`; `at(x, 1)` against lib.rs's `splitmix(x)` on every `gw-hash` key; the published vector | EXACT |
| GW1 | every pin of section 9 from the kernel equals the referee's; on each core, `T4`'s steps 100 to 199 equal `T1`'s steps 0 to 99, bit for bit | EXACT |
| GW3 | the six producers on the four synthetic cores: on every `gw-logits` pin R-N, R-W, H-R, H-W, H-S and H-G write files of equal sha256; on each, `T4`'s steps 100 to 199 equal `T1`'s steps 0 to 99; RATCHET's `wasm_vs_native.mjs` prints `"bit_differences":0`. It bears the letter | EXACT |
| GW3f | `gw-fit`, read at step 5 once GEN-1's fit writes `FIT32`: the six producers on `FIT32`/`T2` write files of equal sha256. Red: the lane makes no claim on `FIT32` | EXACT |
| GW3x | RATCHET's posted sha256 of its own native build's `S32`/`T2` logits, read at step 7, equal to the six producers'. Red: the handoff stays open, with both digests recorded in `GOLDWORM_RESULTS.md` | EXACT |
| GW4 | regime: no import, no `memory.grow`, `(memory 1206 1206)` (the standalone `(memory 126 126)`) before and after; GW's functions use only section 6's list; every earlier lane's pins and tables (M; R with amendments 5 and 6; TSG1; C; D) byte-identical when regenerated on the joined kernel | EXACT |
| GW5 | refusals: `gw-refuse` on every producer that has the export; the overflow core's refusal step (65) equal on all six, read per producer: R-N and R-W (lib.rs does not refuse), the first step whose logits hold a non-finite value, by the exponent-field test on the logits file; H-R, the step at which `Gw` refuses with `why` 5; H-W and H-S, the step whose `gw_step` returns `0` with `why` 5; H-G, the step index the thread writes beside its flag | EXACT |
| GW0t | the translator before and after: the joined branch's translator and the amended one on lane M's (default), lane R's (`--slot`, `--slot-base`) and TS's (`--ts`) certified `kernel.wasm`, over every root list each uses, XC0t's root lists, and each existing `--plant` value: every `.cuh` sha256-equal; `--gw` with `--slot`, `--slot-base` or `--ts` refused | EXACT |
| GW6 | every pin of section 9 from the device equals the kernel's, at blocks of 32, 128, 256 threads, grids of 1, 7 and the largest, sequences split over 1, 2 and 5 launches, twice; the core buffer read back after each launch equal to the upload by sha256; the PTX gate; the guard lines (a store into `CORE`, an `i32.load` at a core address, `d = 4 len`, a misaligned core address, `e = 0x250000`) each set the flag | EXACT |

Speed is reported for every producer (ns per byte, `S32` on `T2`, warm, one thread) and decides nothing (the ruling of
2026-12-07; `SPEC_S1X` amendment 1).

## 12. Plants

Each is a one-line change to a copy, run through the gate named, which must turn red; a plant the gate does not convict FAILS
the step.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| GWP1 | **a one-bit change in a hash constant:** `0xBF58476D1CE4E5B9` written `0xBF58476D1CE4E5B8` in a copy of `01_splitmix.wat` | GW-SM (the published vector), GW1 (`gw-hash`, `gw-codes`, `gw-logits`) | 36,782 of the 36,864 terms change atom or sign (section 19) |
| GWP1r | the same bit in a copy of the vendored `lib.rs` | GW0, GW3 (H-R against R-N) | as GWP1 |
| GWP2 | **one atom index off by one:** `idx = (h rem_u atoms) + 1` in a copy of `$trace_term_f32` | GW1 (`gw-codes`, `gw-logits`) | every term (at `idx = atoms - 1` it reads the next tensor's first row) |
| GWP3 | **a reordered sum:** `$osum_dot_f32` from index `n - 1` down to `0` | GW1 (`gw-dot`, `gw-read`, `gw-logits`) | every sum whose rounding depends on association; the count of `S32`/`T1` step-0 logits the plant changes is printed by the referee and committed with step 1, before the gate that reads the plant first runs, and the plant stands only if it is nonzero |
| GWP3b | CODE's `j` loop run `3, 2, 1, 0` | GW1 (`gw-codes`) | every code whose four terms do not add exactly in both orders |
| GWP4 | **a dropped sign bit:** `$trace_term_f32`'s negation removed | GW1 (`gw-codes`, `gw-logits`) | the 18,374 negative terms of 36,864 (section 19) |
| GWP5 | the device built with `-fmad=true`, the rows emitting `a * b + c` | GW6 (the PTX gate; `gw-dot`, `gw-logits`) | every DOT |
| GWP6 | the device built with `-ftz=true` | GW6 (the PTX gate; `gw-dot`'s subnormal operands) | every value below `2^-126` |
| GWP7 | an import; a `memory.grow` in a dead function | GW4 | the module |
| GWP8 | the `--gw` slot guard at `0x7D0000` (reaching into `CORE`) | GW6 (a store into `CORE`) | the store |
| GWP9 | `gw_step`'s `pos = 256` refusal removed | GW5 (the step reads `wpe` past its end) | the 257th step |
| GWP10 | `sum_dot` reversed in a copy of the vendored `lib.rs` | GW0, GW3 (H-R against R-N, built from the untouched archive) | every logit whose sums depend on association |
| GWP13 | **the composition reordered:** `Gw::step_states` adds block 0's MLP write before its attention write | GW2 (`gw-logits`), GW1 (`gw-state`) | every logit and every state after write 1 |
| GWP11 | the core-table row's test `d < 4 len` dropped | GW6 (the guard line `d = 4 len` no longer sets the flag) | the load at `d = 4 len` |
| GWP12 | **the read normalised:** `$read_axis_f32` forms `a / sqrt(a . a)` and `d = f . (a / |a|)` in place of `(a . f) / (a . a)` | GW1 (`gw-read`, `gw-logits`) | every norm: `1 / sqrt(192)` is not a float of finite binary expansion, so `m` moves in its last bits; the count of changed `S32`/`T1` step-0 means is printed by the referee and committed with step 1, before the gate that reads the plant first runs |
| GWP12r | the same normalisation in a copy of the referee's `read_axis` | GW-RD (against `ln`) | as GWP12, the same printed count |
| GWP14 | a copy of the translator whose default mode emits one changed f64 add row (`__dadd_rn` written `__dadd_rz`) | GW0t (lane M's default-mode `.cuh` changes) | every f64 add of lane M's roots |

## 13. Outcomes (exactly one, in this order; bits and plants only)

- **(d) not certified.** GW0, GW2, GW-RD, GW-SM, GW1, GW3 (on R-N, R-W, H-R, H-W, H-S), GW4 or GW5 red, or a plant of those
  gates missed. Nothing is shipped to RATCHET.
- **(c) the kernel certified, the device not.** Not (d), and GW0t, GW6 or GW3 on H-G red, or GWP5, GWP6, GWP8, GWP11, GWP14 missed.
  `kernel.wasm` and `gw.wasm` are shipped with their letter; the device is not.
- **(a) certified with the device.** Every gate green and every plant caught.

GW3f and GW3x bear no letter: each is read after the letter, at steps 5 and 7, with the one consequence its row states.

## 14. Where the same physics is read

The hosted model runs on the same read formula (Read.lean's read), the same ordered-sum rule and the same numerics regime, at
f32 and width 192; the walk's instances are f64, at width 3 and on density matrices. So the quantities Holon reads on
the walk can be read on the model with the same instruments. Each line below is **a candidate read for a later stake**: it names
the quantity on the walk, the quantity on the model, and the instrument. No value is predicted here, and nothing below is
staked.

| quantity | on the walk | on the model | instrument |
|---|---|---|---|
| **the read's keep `e`** | the share of the across part a read keeps, `R_n(e)` (`Read.lean`; ONE-READ-1) | for tier write `w` and a stated axis `a`: the keep that best carries the state's across part before the write to its across part after, `e_w(a) = (across_after . across_before) / (across_before . across_before)`, with the change of the along part printed beside (a write that moves the along part is not a read about `a`). Axes: the uniform axis (which the norm reads at `e = 0` by construction, a check, not a read), RATCHET's declared reader directions (`kindscope.goldworm`'s views), and the units' code directions | `gw_state` (the states before and after each write), `gw_read` at width 192, the ordered sums |
| **closure under the read** | the commuting square `v o T = h o v` (`Object.lean`, `Tier.lean`), and the read's order with travel (`read_order`) | for tier write `T` and the read `R = R_a(e)` as the view: the residual of `R(T(x))` against `T(R(x))` over a stated set of sequences, at each of the thirteen writes, and the HSL closure of a declared view under the tier step | `gw_state`, `gw_read`, and one export the stake adds by amendment: `gw_step_patch(byte, w)`, the step with the state replaced at write `w` by the host's `PA` (RATCHET's patch intervention, on the kernel) |
| **a share read between reads** | a pattern held between two reads answers with the share of its own turn it has finished; groups read together hold exact thirds (step 9 of the straight line) | between the two reads of block `l` (the norm before attention and the norm before the MLP), the share of the block's write made between them: `s_l = (a_l . (a_l + m_l)) / ((a_l + m_l) . (a_l + m_l))`, `a_l`, `m_l` the attention and MLP writes; and the group form, the four heads read together (their writes summed) against each head alone | the writes from one export the stake adds by amendment, `gw_write(w)`, which stores each write before its add (a difference of consecutive states is the write rounded by the add, not the write); per-head writes from `gw_head(w, hh)`, added the same way; the dot products by `$osum_dot_f32` |

**Where the bytes die, beside the frame per tier.** RATCHET's PATH-1 (stake frozen at RATCHET `ffe486c5`, scored
2026-12-08 on 400 windows of an unread slice; `experiments/kindscope/PATH1_RESULTS.md`, pinned in section 2), measured on
GoldWorm v6, processor only: one token's path through the MLPs is narrow (oracle width median 0.2 of the units, against a bar
of 0.25) and five times narrower than chance (random 1.0); the predicted path reads 0.81 of the full bytes, against a bar of
0.6. In RATCHET's words: "It does not pay on GoldWorm, for a reason the stake named: attention is a third of this model's
weights and was read in full, the predicted path needs its 80th-percentile width (0.6) to hold at 0.01 nats, and heads are not
narrow (13 of 24)." With the contract's designation of attention as a travel then a read (decision 10), the frame per tier is
the object to trace for attention.

## 15. The HSL declaration of the hosted object (to be registered at step 6; `standard/registry/kernel.goldworm_traced.json`)

It extends RATCHET's `kindscope.goldworm_traced` with the kernel as a **certificate of equality**: three `verifier` readers,
each with an exact budget (`agrees_with`, `over`) met by a `bound` of zero, the second party recomputing RATCHET's engine (and,
for the states, the referee's composition of its leaves) from the same inputs. It carries no
certificate of quality and no price.

```json
{
 "spec": "ciris/hsl/0",
 "id": "kernel.goldworm_traced",
 "name": "RATCHET's traced GoldWorm, as the kernel's one trace",
 "plain": "RATCHET's byte-level story model, whose MLP units are generated from their index every byte, computed by Holon's kernel as an instance of its one trace: an address, a fixed hash, a stored core, the read and an ordered sum over the layers. The kernel gives the same 256 logits as RATCHET's engine, bit for bit. It certifies equality with RATCHET's engine, not the model's quality.",
 "status": "case_checked",
 "standing": "function",
 "carrier": {
  "state": "the core (attention, embeddings, norms, the rank-q matrices and two atom pools per block) and the bytes read so far, at most 256"
 },
 "step": {
  "kind": "computed",
  "engine": "engine/kernel/kernel.wasm"
 },
 "below": [],
 "source": [
  {
   "path": "engine/kernel/SPEC_GOLDWORM.md",
   "quote": "The certificate is of **equality, not quality**"
  },
  {
   "path": "engine/vendor/trace_engine/src/lib.rs",
   "quote": "A GoldWorm-shaped engine that TRACES its MLPs: no per-unit weight is stored."
  }
 ],
 "regime": "f32 under the kernel's numerics (SPEC.md section 2): core instructions, no fused multiply-add, every sum in its stated order; on the named builds (rustc 1.95.0 for RATCHET's engine and the referee, the kernel as build.sh builds it, the device under SPEC_S1X amendment 3's compiler with -fmad=false -ftz=false); on runs whose logits are finite at every step, at most 256 bytes, q in 1 to 64, atoms in 1 to 192.",
 "views": [
  {
   "id": "logits",
   "reads": "the 256 next-byte logits after each byte, as f32 bit patterns"
  },
  {
   "id": "states",
   "reads": "the 192-wide state after each of the thirteen writes of a step, as f32 bit patterns"
  },
  {
   "id": "unit_codes",
   "reads": "unit n's input and output codes in block l: for j = 0..3, sign_j times atom[idx_j], where idx_j and sign_j come from splitmix64 of (l, side, n, j); computed each byte, never stored"
  }
 ],
 "reads": [
  {
   "id": "logits against RATCHET's engine",
   "readers": [
    {
     "id": "ratchet_trace_engine",
     "kind": "verifier",
     "budget": {
      "quantity": "the 32-bit pattern of every logit",
      "agrees_with": "RATCHET trace_engine at d60123e7",
      "over": "the cores S32, S16, S64 and S32P on the sequences T1 to T4 of SPEC_GOLDWORM section 9, every step"
     },
     "reads": [
      "logits"
     ],
     "acts": "none"
    }
   ],
   "joint": {
    "is": "single"
   }
  },
  {
   "id": "states against the referee's composition",
   "readers": [
    {
     "id": "gw_step_states",
     "kind": "verifier",
     "budget": {
      "quantity": "the 32-bit pattern of every entry of the thirteen states",
      "agrees_with": "Gw::step_states, RATCHET trace_engine's leaves at d60123e7 composed in Engine::step's order and held to Engine::step's logits by GW2",
      "over": "the cores S32 and S64 on T2, every step"
     },
     "reads": [
      "states"
     ],
     "acts": "none"
    }
   ],
   "joint": {
    "is": "single"
   }
  },
  {
   "id": "unit codes against RATCHET's trace rule",
   "readers": [
    {
     "id": "ratchet_trace_rule",
     "kind": "verifier",
     "budget": {
      "quantity": "the 32-bit pattern of every code entry",
      "agrees_with": "RATCHET Engine::trace at d60123e7",
      "over": "the cores S32 and S32P, all 9,216 codes (l, side, n)"
     },
     "reads": [
      "unit_codes"
     ],
     "acts": "none"
    }
   ],
   "joint": {
    "is": "single"
   }
  },
  {
   "id": "the three verifiers together",
   "readers": [
    {
     "id": "ratchet_trace_engine",
     "kind": "verifier",
     "reads": [
      "logits"
     ],
     "acts": "none"
    },
    {
     "id": "gw_step_states",
     "kind": "verifier",
     "reads": [
      "states"
     ],
     "acts": "none"
    },
    {
     "id": "ratchet_trace_rule",
     "kind": "verifier",
     "reads": [
      "unit_codes"
     ],
     "acts": "none"
    }
   ],
   "order": {
    "among": "not_stated"
   },
   "joint": {
    "is": "not_measured"
   }
  }
 ],
 "certificates": [
  {
   "kind": "bound",
   "for": {
    "read": "logits against RATCHET's engine",
    "of": "reader",
    "reader": "ratchet_trace_engine"
   },
   "bound": {
    "value": 0,
    "unit": "count"
   },
   "basis": "realised",
   "evidence": [
    {
     "path": "engine/kernel/GOLDWORM_RESULTS.md"
    },
    {
     "path": "engine/kernel/pinsgw.sha256"
    }
   ]
  },
  {
   "kind": "bound",
   "for": {
    "read": "states against the referee's composition",
    "of": "reader",
    "reader": "gw_step_states"
   },
   "bound": {
    "value": 0,
    "unit": "count"
   },
   "basis": "realised",
   "evidence": [
    {
     "path": "engine/kernel/GOLDWORM_RESULTS.md"
    }
   ]
  },
  {
   "kind": "bound",
   "for": {
    "read": "unit codes against RATCHET's trace rule",
    "of": "reader",
    "reader": "ratchet_trace_rule"
   },
   "bound": {
    "value": 0,
    "unit": "count"
   },
   "basis": "realised",
   "evidence": [
    {
     "path": "engine/kernel/GOLDWORM_RESULTS.md"
    }
   ]
  }
 ],
 "evidence": [
  {
   "run": "node engine/kernel/gategw.mjs --all",
   "inputs": [
    {
     "digest": {
      "alg": "sha-256",
      "value": "ce888a5e3c1f2939e1a1ed9d43fc83eceb6009ab89d1fe8c77b140f2731c8eb0"
     },
     "name": "engine/vendor/trace_engine/src/lib.rs"
    },
    {
     "tree": "d60123e7a470be807dff9fabbf7c593a759352a3",
     "repository": "CIRISAI/RATCHET"
    }
   ],
   "printed": "GW: 10 gates EXACT; 17 of 17 plants caught; letter (a)"
  }
 ],
 "plants": [
  {
   "what": "SPEC_GOLDWORM section 12: GWP1 to GWP14 with GWP1r, GWP3b and GWP12r, each a one-line change its named gate must turn red",
   "planted": 17,
   "caught": 17,
   "evidence": [
    {
     "path": "engine/kernel/GOLDWORM_RESULTS.md"
    }
   ]
  }
 ],
 "not_claimed": [
  "The model's quality. Whether the traced object stands in for GoldWorm's MLPs (bits per byte, distinct reads, time per byte) is ABG-1's question, RATCHET's.",
  "Equality on refused runs: a non-finite core, a run whose logits leave the finite range, a position past 256, q above 64 or atoms above 192.",
  "Equality on cores or sequences outside the pinned set beyond what the bit rules give; each new core is a new pin.",
  "Any value of the reads of SPEC_GOLDWORM section 14; they are candidates for a later stake.",
  "Any claim about speed."
 ],
 "owed": [
  "The gw-fit pin: pending, digest to come; GEN-1's staked fit writes FIT32, and RATCHET names its file and sha256.",
  "below gains kindscope.goldworm_traced, relation function, when RATCHET registers that declaration after ABG-1 is scored (digest to come); until then below is empty, since holonc refuses a below that no registered declaration carries.",
  "The read at width 192 as a theorem: lean/read-any-dimension, and the unnormalised-axis lemma beside it."
 ]
}
```

**Checked before the freeze:** the entry above, placed in a scratch copy of the register with placeholder files at its evidence
paths, answers **pending** under `holonc` with no failing token: its top-level evidence is a run, which `holonc` does not
repeat. `below` is empty until RATCHET registers `kindscope.goldworm_traced`: on the same check, a `below` naming it fails
(`below_unresolved`, no declaration carries it), so the entry gains it, relation `function`, when RATCHET registers it after
ABG-1 is scored. The fourth read holds the three verifiers together (`readers_not_read_together`), joint `not_measured`. At
step 6 the plants' counts and the printed line are taken from `GOLDWORM_RESULTS.md`, `holonc --write` regenerates the
register's generated files, and `holonc --check --vectors` runs; a word outside `standard/vocabulary.json` is refused there and
fixed in the same batch.

## 16. What it does not claim

- **Quality.** Nothing here says the traced object is as good as GoldWorm, reads fewer weights, or runs faster. ABG-1's lines
  Q1, Q2, S1, S2, L and W, and its gates G1 to G4, are RATCHET's, on RATCHET's text.
- **Accuracy of exp and tanh.** The lane reproduces lib.rs's `exp_` and `tanh_` bit for bit, including `exp_`'s `+inf` from
  `0x42B0C0A6`; their accuracy against NumPy is ABG-1's line W.
- **Equality on refused inputs** (section 3's refusal, section 6's ranges), or past 256 bytes of context.
- **Equality across toolchains not named.** The certificate is on the named builds: rustc `1.95.0` for R-N, R-W and H-R, the
  kernel as `build.sh` builds it, the device by amendment 3's compiler with section 10's flags. A new toolchain reruns GW3.
- **Attention traced.** Attention is stored core (section 1); the contract's travel that would absorb it is owed.
- **Any value of section 14's reads.** They are candidates; a stake takes them.
- **Any read of a RATCHET staked text.**

## 17. The order of work (tasks; every build and run through the scheduler)

```
~/.local/bin/grace-sched run --owner holon --kind "GOLDWORM lane <step>" --peak <GB> --priority low --timeout <s> --wait 86400 -- \
  env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-goldworm CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 \
  nice -n 19 cargo <build|test|run> --release -p <crate> ...
```

(`--peak 4` for builds and pins, `--peak 2` for Node gates; exit `75` means resubmit.) Device jobs through
`engine/kernel/gate_s1x/gpu_run.sh bit "GOLDWORM lane <step>" <timeout> -- <cmd>`. 30 GB of disk kept free. The first resource
breach stops the work.

| step | tasks | certified by (with its plants) | committed at its green boundary |
|---|---|---|---|
| 0 | done: RATCHET's session reviewed revision 2 (no errors) and published the leaves at `d60123e7`; the research lead settled section 1's D1 to D7; ruling 2 is on `main` (`61876a47`); the blind review's fixes applied in revision 3. Owed here: this file committed alone on `kernel/goldworm` | | `SPEC_GOLDWORM.md` alone |
| 1 | `engine/vendor/trace_engine/` from `git archive` of the bound commit; `holon_unify::splitmix` (where lane D and `SPEC_TRACE` have not landed it); `goldworm.rs` (`Gw`, the leaves imported, `Gw::step_states`, `read_axis`); `gwcore.rs`, `pingw.rs`, `gategw_ref.rs`; the synthetic cores written and digested | GW0, GW2, GW-RD, GW-SM (referee half); GWP1r, GWP12r, GWP13; the paper checks of GWP1 and GWP4 (section 19); the counts of GWP3, GWP3b, GWP10, GWP12 and GWP12r, printed by the referee and committed with step 1, before the gate that reads each plant first runs | the vendored crate, the referee, `pinsgw.json`, gate logs |
| 2 | RATCHET's crate built native and wasm32 from the archive in scratch; `gw_ratchet_dump.mjs`; R-N and R-W on every `gw-logits` pin; RATCHET's `wasm_vs_native.mjs` run unchanged | GW3 on R-N, R-W, H-R; GWP10 | the producers' digests and logs; the `S32` core's sha256 and `gwcore.rs` published to RATCHET for its independent producer |
| 3 | merge a `kernel/ripples-lanes` commit at or after `9793e173` at a step boundary (memory 950); `src/01_splitmix.wat` (where absent); `src/g0_goldworm.wat` (the six primitives and GW's functions); `00_memory.wat` to `(memory 1206 1206)` with `$HEADGW`, and `00_memory_gw.wat`; page-count scripts to `1206`; `gategw.mjs`, `plantsgw.mjs`; the standalone `gw.wasm` build target | every certified lane's pins re-taken; GW1, GW3 on H-W and H-S, GW4, GW5, GW-SM; GWP1 to GWP4, GWP3b, GWP7, GWP9, GWP12 | the merge; the fragments, `kernel.wasm` and `gw.wasm` digests |
| 4 | the translator's `--gw` mode; `gw.cu`, the launch; the PTX gate's f32 clause | GW0t, GW6, GW3 on H-G; GWP5, GWP6, GWP8, GWP11, GWP14. Then the letter | the device text, the letter in `GOLDWORM_RESULTS.md` |
| 5 | `gw-fit`, pending GEN-1's staked fit: `FIT32` named by RATCHET (file and sha256); the six producers on `T2` | GW3f | the digests |
| 6 | `standard/registry/kernel.goldworm_traced.json`, its plants' counts and printed line from `GOLDWORM_RESULTS.md`; `holonc --write`, then `holonc --check --vectors`; the `CAMPAIGNS.md` row in the same batch | holonc | the declaration |
| 7 | the handoff: `gw.wasm` and `kernel.wasm` with their sha256, the host calls of section 6, shipped to RATCHET; RATCHET's session runs its own comparison and posts its digest | GW3x | RATCHET's digest in `GOLDWORM_RESULTS.md` |

## 18. Decisions, and what stays open

**Decided by the research lead (2026-12-08):**
1. `SPEC_TRACE` keeps its 128-page reservation (950 to 1077); GW at 1078; the real size moves `$HEADGW` alone.
2. One source, not a transcription: RATCHET published the leaves at `d60123e7` (visibility only), the lane binds
   `d60123e7`, and the referee imports them.
3. A one-line ruling binds lane D to the shared SplitMix64 fragment, committed alone before GW's first build step: committed as
   `conformance/omega/RIPPLES_LANES_RULING2.md` (`61876a47`).
4. `gw.wasm` is the sixth producer and is shipped to RATCHET: RATCHET gets the WebAssembly kernel.
5. `FIT32`: Holon records the digest only. Pending: GEN-1's staked fit writes it; digest to come.

**RATCHET's answers (its review of revision 2, no errors; passed on by the research lead, 2026-12-08):**
6. `kindscope.goldworm_traced` lives in RATCHET's register, committed after ABG-1 is scored; Holon's entry names it as pending,
   digest to come. `gw.wasm` is welcome as the sixth producer, and RATCHET runs its own native build on `S32` and `T2`
   (section 9).
7. ABG-1's wording on `tanh_`'s division: corrected in RATCHET's amendment 1 ("add, multiply, division, floor and an exponent
   write"), credited to this lane's review.

**Settled by the research lead (2026-12-08), on revision 2:**
8. **D1 to D7** (section 1's table): one term for every instance, the ladder's pool `{+1}` signed by the top bit; a tier can
   read the state below it; the kernel's numerics bind every instance; the ladder builder writes `SPEC_TRACE` from section 1.
9. **exp.** The kernel carries `$exp_f32`, equal to lib.rs's `exp_` bit for bit, beside `$a_exp`.
10. **Attention** is designated a travel, then a read: the walk's frame at a model's scale. The contract's owed growth is a frame per tier
    (section 1); attention stays stored core until then.

**Owed:**
- **One exp.** `$exp_f32` stays until ABG-1 is scored. Then RATCHET chooses: its engine moves to S4's f32 form at a new commit
  (GW calls that form and re-pins), or S4 adopts RATCHET's `exp_`. RATCHET's call.
- **A frame per tier** in the trace contract, which absorbs attention.
- **The read at width 192 as a theorem** (`lean/read-any-dimension`, and the unnormalised-axis lemma).

## 19. Arithmetic this spec rests on (the drafter's, in scratch, off every staked point)

- **SplitMix64's published vector:** the stream at seed `0` gives `0xE220A8397B1DCDAF`, then `0x6E789E6AA1B965F4`.
- **The trace rule at three units** (`atoms = 192`):
  - `(0, 0, 0)`: `h` = `e220a8397b1dcdaf`, `910a2dec89025cc1`, `975835de1c9756ce`, `1d0b14e4db018fed`; atoms `175, 65, 142, 45`;
    signs `-, -, -, +`. So `z_0 = -Az[175] - Az[65] - Az[142] + Az[45]`. (Its key is `0`, so `h_0` is the vector's first value.)
  - `(0, 1, 0)`: atoms `184, 175, 162, 27`; signs `-, +, -, -`.
  - `(5, 1, 767)`: atoms `114, 141, 7, 95`; signs `-, +, -, -`.
- **GWP1** (`0x...E5B9` to `0x...E5B8`): at `(0, 0, 0)` the atoms become `120, 143, 23, 87`, signs `-, +, +, +`; over all
  36,864 terms, 36,782 change atom or sign, 82 do not.
- **GWP4:** 18,374 of the 36,864 terms carry a minus sign.
- **The read's bits at the uniform axis:** `f_i * 1.0 = f_i` and `1.0 * m = m` exactly; `sum_(i < 192) 1.0 * 1.0 = 192.0`
  exactly; so `$read_axis_f32(x, ONES, 0, 192, ROUT, ACR)`'s `along` is lib.rs's `m` and its `across` is lib.rs's `x_i - m`, in bits.
- **Sizes:** `layout(q, atoms)` has `98,688 + 6 (148,224 + 4 q 192 + 2 atoms q)` floats: at `(32, 192)` 1,209,216; at
  `(64, 192)` 1,430,400 (`0x574E00` bytes, under `CORE`'s `0x580000`); at `(32, 61)` 1,158,912. `CORE` ends at
  `0x45B0000 + 0x574E00 = 0x4B24E00`, under page 1206's `0x4B60000`. The standalone region ends at `0x10000 + 0x7D0000 =
  0x7E0000`, page 126.
- **The Qwen line** (section 1): `752.3e6 x 4 / 65,536 = 45,917` pages; the traced object at `q = 32`, 192 atoms, width 1024,
  24 layers: `24 (131,072 + 12,288) = 3,440,640` floats; stored core `(752.3e6 - 264.2e6 + 3,440,640) x 4 = 1,966.2` MB,
  30,002 pages. The DeltaNet convolution window: 18 linear layers x (4 - 1) x 6,144 x 4 = 1,327,104 bytes, 21 pages
  (`phone_engine`'s `CONV = 4`, `CONV_DIM = 6,144`).
- **EXP's reach:** `floor(XLO * LOG2E + 0.5) = -126` and `floor(XHI * LOG2E + 0.5) = 128`, in f32; `0x42B0C0A6` is the
  smallest f32 with `k = 128`, and its lower neighbour `0x42B0C0A5` has `k = 127`.
- **The overflow core's row:** `wpe` row 65 is read at position 65 alone, so steps 0 to 64 are the plain `S32` run. A
  `3e38` row in `wte` would refuse at step 0 instead: `wte` is also the output table, and logit 65's products `3e38 * hn_i`
  overflow wherever `|hn_i| > 1.134`, as unit-variance norm outputs do.
- **Constants:** each bit pattern of section 3's table is the f32 nearest the lib.rs literal; `SC` is `1 / sqrt(48)` rounded
  twice in f32.
