# SPEC_WC amendment 1: the read's axis, a table carrier (beat P's nodes, the held modes) and the moving mode's width scale

Frozen 2026-12-07, after one blind review (`engine/kernel/wc_amend1_prefreeze/review/REVIEW.md`: six must-fix, eleven should-fix, fourteen builder's gaps), every
item applied in one pass; the reviewed text is kept as `engine/kernel/wc_amend1_prefreeze/DRAFT_as_reviewed.md`. Committed alone on
`kernel/wc-build` before any build step. Nothing here has been written, built or run. `SPEC_WC.md` (frozen at `80c36f10`, outcome
(a) with the lane, `WC_RESULTS.md`) stays in force; this file adds to it and changes only what it names. Where it restates the
frozen text, the frozen text binds unless this file says it changes it.

**Who uses it.** ONE-READ-1 (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07; amendment 1 at `46ed5a3c`). Its section 5
names WC with an axis setter for G1, G7, R2, section 8's upkeep and campaign 139, and a carrier of beat P's 36 nodes for G5.

**What this amendment adds beyond the two items named for it.** R2 (shareability across `(chi, s)`) reads the 108 held modes of the
32 lattice, which are not on WC's carriers, and three width scales `s`, which WC's moving mode has not. So the node carrier is
written as a general **table carrier** (carrier 3) that holds both the node list and the held list, and the moving mode gains a
width scale. Without both, R2 has no tier.

**The rule this tier keeps** (the TS contract's, frozen): no gate here computes a row of ONE-READ-1 at a point of its grid. Kernel
numbers at those points are ONE-READ-1's, and are not computed here. Every script and gate below is off that grid (section 6),
except WA3, which recomputes numbers `WC_RESULTS.md` already banked at the record's axis (`60°`): WCG3 at `60°` on the kernel is a
reproduction of a banked number, not a read of ONE-READ-1's G1.

## 0. The changes in one list

1. **The axis is state.** The kernel reads `n = (n0, +0.0, n2)` from the header, not from the table globals `$WC_N0`, `$WC_N2`.
   `wc_init` writes the record's axis (the bits of `$WC_N0`, `$WC_N2`) there, so every frozen script runs as before; `wc_axis(n0, n2)`
   replaces it.
2. **No trigonometry for the axis on the kernel.** The axis's two components are bits formed by the referee in platform mode (Rust's
   `sin`, `cos`, as `held_reads::chi_axis` forms them) and written by the host to the referee and to the kernel alike. A kernel `sin`
   and `cos` with a certified counterpart is not used: `Held`'s axis comes from Rust's `sin` and `cos`, and L1's `l1_sincos` is not
   bit-equal to them, so a kernel axis would make WA2 (the referee against `Held`) unpassable.
3. **Carrier 3, TABLE.** The host declares `nmodes <= 128` modes and `nstate <= 4096` states, writes each mode's fifteen `g_s` (GTAB)
   and each state's mode (MTAB) as bits from the referee, in order. Every other rule of a carrier is WC's.
4. **The moving mode's width scale** `s` (header). It multiplies the moving mode's width; `s = 1.0` (the default) changes no bit.
5. **Two single-state exports**, `wc_fset` and `wc_flav`, for the beat map's columns (three beats from the basis vectors).

## 1. Numbers and the binding order

As frozen (section 1): f64, no fused multiply-add, `held_reads.rs` `Held::beat`'s order in the stationary mode, `p_places_n`'s in the
moving mode. The moving mode equals, in platform mode, `held_charge::p_one_mode`'s per-mode order with `NO_DRIVE`, operation for
operation: `th_s = delta g_s * 1.0`, `pre_(s+1) = pre_s + th_s`, `before = pre_p + 0.0 th_p` (and `pre_15` at `p >= 15`),
`after = pre_15 - before`, `sin_cos`, `rotate_z`, `read_vec`, `rotate_z`, the final dot; `wc_rho(i, i + 1)` returns
`(0.0 + dot) / 1`, the same bits. What changes:

- **The axis.** Every use of `$WC_N0` and `$WC_N2` in `$wc_dot`, `wc_beat` (the read, the pump), `wc_carrier` (`f = n`) and
  `wc_push` reads the header's `n0` (f64 at `@64`) and `n2` (f64 at `@72`) instead, each function loading them once into locals at
  its start. The `n_1` slot stays the literal `f64.const 0.0` in the same positions as now (`f1 * 0.0` in the dot, `0.0 * d` and
  `e * (f1 - 0.0 * d)` in the read, `f1 + a (0.0 - f1)` in the pump, `f1 + eps * 0.0` in the push), so the order and every signed
  zero are unchanged, provided the instrument's `n[1]` is `+0.0` (section 5). Polar only: on these carriers every turn is about
  `z`, so the azimuth is a relabelling (ONE-READ-1, A2; G8 reads it on the referee). A tier with `n_1 != 0` would change the
  arithmetic of every line above and is not asked for.
- **How the host forms the axis bits** (the referee, platform mode, binding): `let chi = d * PI / 180.0; let (n0, n2) = (chi.sin(),
  chi.cos());` with `d` the angle in degrees as an `f64` and `PI` `std::f64::consts::PI`. At `d = 60.0`, `chi` has the bits of
  `PI / 3.0` (`0x3FF0C152382D7365`) and `(n0, n2)` equal `chi_axis()`'s (`0x3FEBB67AE8584CAA`, `0x3FE0000000000001`), on any one
  libm, because the angle bits are equal.
- **The width scale.** In the moving mode, after `ht` and `ht1` are formed as now, `ht <- s * ht` and `ht1 <- s * ht1`, left operand
  `s` (the header's f64 at `@88`). With `s = 1.0` this is exact. The referee forms `s * (2.0 / tf * (1.5 - x))`. At every `T` this
  tier is scripted or read at (powers of two, 256 to 4,096) `2/T` is exact and the three groupings of the product agree in every
  bit (the review checked `T = 256` and `4096` at `s = 0.7, 1.3`); the bound order matters only at a `T` that is not a power of two.
- **The table carrier's `g`.** `$wc_g(i, s)` for kind 3 returns `f64.load(GTAB + ((META.mode(i) * 15 + s) << 3))`, a load of the
  bits the host wrote; the frozen `else` branch (kind 2) becomes `if kind == 2`, else kind 3. No other kind reads META's `mode`
  (frozen `$wc_g` derives `m_a` from `i`).

## 2. The carriers

Carriers 0 to 2 are unchanged.

**Carrier 3, TABLE.** `nmodes` modes, `nstate` states, `b = 0` for every state. Two uses are scripted and named; both are written by
the referee as bits, in this order.

- **NODES45**: 45 modes, 45 states, state `i` is mode `i`.
  - States 0 to 35: beat P's 36 nodes in `conformance/omega/NODES_READ1_RUN.txt`'s printed per-node order (grouped by `G`, the origin
    first), each `k` refined by Newton from the printed `k/pi` on `held_reads::beat(true, k)`'s vector part (60 steps at most,
    central differences `1e-7`, stop at `|v| < 1e-15`).
  - States 36 to 44: the approach, `k = q e`, `e` in `(1,0,0)`, `(1,1,0)/sqrt 2`, `(1,1,1)/sqrt 3` (formed as `1.0 / 2f64.sqrt()`,
    `1.0 / 3f64.sqrt()`), `q` in `(0.05, 0.1, 0.2)`; state `36 + 3 dir + qi`.
  - `g_s = held_reads::gvec(k)[s]`.
- **HELD108**: the 108 modes of `held_charge::held_list(32, Plant::None, _)` in its order (ascending lattice index; the modes and
  order of `held_charge1/gates_32.txt` G-A), `g_s = gvec(k)[s]`. States `16 m + p`, `p = 0 .. 15`: 1,728 states; state `16 m + p` is
  mode `m` read at place `p` (mask bit `p`), in the moving mode. Places `0`, `1 .. 14` and `15` are HELD-CHARGE-1's `places16`, all
  integer.

**Where the rows come from, and how they are bound** (review M5):
- `nodes()`, `slowest_rate` with its double-double helpers, and `walk_delta` are copied into
  `holon-kernel-ref/examples/words_nodes.rs`, each pinned by text identity (as G9 pins `gamma()` with `include_str!`) against
  `engine/crates/holon-closure/examples/one_read1.rs` at `f5b14484` (blob `f4c686fcafed1fe13ac4c71fc6e00ed2a9083bf5`, a copy of
  which is committed beside the referee as `words_nodes.src.rs`). The bodies are identical at `8f96b5c4` and `f5b14484`.
- `walk_delta` calls `one_read::bloch_minus_identity`: `one_read.rs` is brought to `kernel/wc-build` unchanged from `8f96b5c4` (blob
  `b2884909be82ac7cfadf12a0284e9520de879146`), with the module line in `holon-closure`'s `lib.rs`.
- **The `k` lists, bound by output.** Newton's last bits and `gvec`'s depend on the platform's `sin` and `cos` (Node's refinement ends at
  `1.28e-15`, Rust's at `1.33e-15`). The `k` lists are bound by FNV-1a 64 over their f64 bits (little-endian bytes) in state order,
  printed on this machine (glibc `2.39-0ubuntu8.12`, `rustc 1.95.0`): **NODES45 `6d54cf5fa07b8840`**, **HELD108
  `ea8a5f9d85abe8a1`**. `pinwc.rs` refuses to write rows whose `k` digest differs, and records `ldd --version` and `rustc --version`
  beside every pin it writes from platform bits (the axes, `gvec`, `nodes()`).

## 3. Memory (offsets from `HEADWC`; no new page, `(memory 509 509)` unchanged)

| offset | size | name |
|---|---|---|
| `@64` | 8 | `n0` f64 (default: the bits of `$WC_N0`) |
| `@72` | 8 | `n2` f64 (default: the bits of `$WC_N2`) |
| `@80` | 4 | `gcount` i32: GTAB slots written since the last accepted `wc_table` |
| `@84` | 4 | `mcount` i32: MTAB entries written since the last accepted `wc_table` |
| `@88` | 8 | `s` f64, the moving mode's width scale (default `1.0`) |
| `@96` | 4 | `tab_nmodes` i32 (`0`: no table) |
| `@100` | 4 | `tab_nstate` i32 |
| `0x8A000` | `128 x 15 x 8 = 0x3C00` | GTAB, row-major by mode |
| `0x8DC00` | `4096 x 4 = 0x4000` | MTAB, i32 per state, to `0x91C00` |

`@64 .. @103` lie in the free `0x40 .. 0xFF` between the frozen header and META, every f64 8-aligned. `WCPRE` ends at `0x89380`;
GTAB and MTAB lie below the region's end `0xA0000`. No frozen offset moves.

## 4. Exports (added; every frozen export keeps its signature)

Argument types: `i`, `m`, `q`, `nmodes`, `nstate`, `s_idx` i32; `n0`, `n2`, `g`, `f0`, `f1`, `f2`, `s` f64. **An accepted i32 export
returns `1`;** `wc_flav` returns the f64. A refused call changes nothing, adds 1 to `refusals` (`@48`), and returns `0` (i32
exports) or `0.0` (`wc_flav`). "Finite" is `abs(x) < inf` (`f64.lt`), so a NaN is not finite.

| export | what it does | refused where (checked in this order) |
|---|---|---|
| `wc_axis(n0 f64, n2 f64) -> i32` (function id `$wc_set_axis`; the fragment's internal `$wc_axis`, the sub-step's axis, keeps its name) | stores `n0`, `n2`; then for `i < nstate` (the header's): FLAV and BANK `<- (n0, +0.0, n2)`, RENT `<- 0.0`; `t <- 0` (i64). TRIG, `e`, META, the masks, `delta`, `h`, `a`, `s`, GTAB and MTAB are untouched (none depends on the axis) | `n0` not finite; `n2` not finite; `n0 < 0.0`; `n0 > 1.0`; `abs(n2) > 1.0`; `r = ((n0 * n0) + (n2 * n2)) - 1.0` with `abs(r) > 0x1p-51` |
| `wc_table(nmodes i32, nstate i32) -> i32` | `tab_nmodes`, `tab_nstate` `<-` the arguments; `gcount`, `mcount` `<- 0`; if the current carrier is 3, the header's `nstate` `<- 0` (no beat runs on a table being rewritten) | `nmodes` not in `[1, 128]`; `nstate` not in `[1, 4096]` |
| `wc_gtab(m i32, s_idx i32, g f64) -> i32` | `GTAB[m * 15 + s_idx] <- g`; `gcount += 1`. Slots are written in row-major order (review M3: no written-slot record) | `tab_nmodes = 0`; `m` not in `[0, tab_nmodes)`; `s_idx` not in `[0, 15)`; `m * 15 + s_idx != gcount`; `g` not finite, below `0.0` or above `2.0` |
| `wc_mode(i i32, m i32) -> i32` | `MTAB[i] <- m`; `mcount += 1`. States in rising order | `tab_nmodes = 0`; `i != mcount`; `i` not in `[0, tab_nstate)`; `m` not in `[0, tab_nmodes)` |
| `wc_carrier(3) -> i32` | header `kind <- 3`, `nstate <- tab_nstate`, `t <- 0`; per state `i < tab_nstate`: META `mode <- MTAB[i]`, mask `<- 1`, FLAV `<- (n0, +0.0, n2)` from the header, RENT `<- 0.0`, then `$wc_settrig(i)`. BANK untouched, as frozen | `tab_nmodes = 0` (no `wc_table` accepted since `wc_init`: the frozen refuse script's `wc_carrier(3)` right after `wc_init` stays refused, as pinned); `gcount != 15 tab_nmodes`; `mcount != tab_nstate` |
| `wc_wscale(s f64) -> i32` | the header's `s`. Clears nothing; takes effect at the next beat; no effect in the stationary mode | not finite; `s <= 0.0`; `s > 4.0` |
| `wc_fset(i i32, f0 f64, f1 f64, f2 f64) -> i32` | FLAV of state `i` `<- (f0, f1, f2)` | `i` not in `[0, nstate)` (the header's); any argument not finite |
| `wc_flav(i i32, q i32) -> f64` | component `q` of state `i`'s FLAV | `i` not in `[0, nstate)` (the header's); `q` not in `0 .. 2` |

`wc_carrier`'s range check becomes `kind` in `0 .. 3`. **`wc_init`** zeroes the header's bytes `0x0 .. 0x67` (the frozen 64 bytes and
the new fields), then stores the bits of `$WC_N0` at `@64`, `$WC_N2` at `@72` and `1.0` at `@88`. GTAB and MTAB are not touched.
Nothing else in the frozen fragment changes.

## 5. The referee and the instrument it answers to

`holon-kernel-ref/src/words.rs`: `Words` gains the header fields, GTAB, MTAB and the exports of section 4, in the kernel's order, in
both modes; platform mode reads the axis, the table and the scale from the same bits the host wrote.

**The instrument, per carrier**, for WA2:
- stationary, carriers 0 and 1, at any axis: `Held::with_groups` as now, then `w.n = [n0, 0.0, n2]` (`0.0` the positive zero),
  `w.f = vec![w.n; n_modes]`, `w.recompute()` before the first beat. `Held`'s statics do not depend on `n`, and its beat reads
  `self.n` (ONE-READ-1's referee does this: `one_read1.rs`, `held_at`);
- moving, `b = 0` states: `held_charge::p_modes(ks, places, T, NO_DRIVE, [n0, 0.0, n2], threads)`, per mode and place; at `s != 1`,
  `held_charge::p_modes_scaled(ks, places, t_n, d, n, s, threads)`: `p_modes` with `dial_sched`'s width `s * (2.0 / tf * (1.5 - x))`.
  It is a library function in `holon-closure`, merged to `kernel/wc-build` and bound by a further amendment to this file, committed
  alone, which names its blob. Until then WA2 (iii) at `s != 1` reads "not yet bound";
- carrier 3, stationary: `held_reads::beat_matrix(g, &[0.0], delta, h, None, n)` takes a `g` row directly. It turns sub-step by
  sub-step (Rodrigues), so it is not bit-equal to `Held::beat`'s order; WA2 (iv) holds the columns to it within a bar.

## 6. Scripts (`gatewca.mjs`, which imports `wclib.mjs`, and `pinwc.rs`'s new stage `"a1"` run the same; pins `pinswca.json`,
`pinswca.sha256`)

**Off every ONE-READ-1 staked point**: axes at `d` in `{7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5}` (and the record's `60.0` only in
WA3); node-law widths `h` in `{3/512, 5/512}` with `delta = 1.5 h`; width scales `s` in `{0.7, 1.3}`; `T = 256` in the moving mode.
Nothing is drawn, so no generator seed is used.

- **axes:** at each script axis, HALF16 and CORNERS under masks `{0}` and `{0, 5, 10}`, `wc_params(0.02, 0.02, 0.01, 0, 1)`, from
  `wc_axis`: FLAV after beats 1, 2, 10, 100, 4,000 with the pump on, then 100 with it off; RENT and the returns at the same beats;
  `wc_push(1.0)` on the held state. Pinned in full for CORNERS, digested (FNV-1a 64, plus the first 8 states) for HALF16. One
  stationary run at `s = 1.3` is pinned equal to `s = 1.0` (B8).
- **nodes:** NODES45 at each script axis and node-law `h`, `wc_params(delta, h, 0.0, 0, 1)`, mask `{0}`. For `j = 1, 2, 3`:
  `wc_fset` every state to `e_j`, one `wc_beat(0)`, read every state's three `wc_flav`. Then `wc_carrier(3)` (FLAV back to `n`) and
  1,000 beats, FLAV pinned. Pinned in full.
- **held:** HELD108 at axes `22.0` and `67.0`, `wc_params(0.02, 0.02, 0.0, 1, 256)` (the header's `delta`, `h` are unused in the
  moving mode and pass the refusal), one `wc_reads(i, i + 1, 1 << p)` per state, then `wc_wscale(s)`, `s` in `{1.0, 0.7, 1.3}`;
  `wc_rho(i, i + 1)` per state after 256 beats. Digested, plus the first 32 states.
- **moving, scaled** (review M6): CORNERS at axis `37.0`, masks `{0}` and `{0, 5, 10}`, `T = 256`, `s` in `{0.7, 1.3}`: FLAV and the
  returns after beats 1, 2, 10, 100 and 256. Pinned in full (it reaches `ht1 <- s * ht1` through CORNERS' `b = 1` states).
- **axis clears** (review M6): a held run at axis `22.0`, `wc_save`, `wc_axis` to `67.0`; pin RENT; `wc_load`; pin FLAV. Then in the
  moving mode HELD108 for 100 beats at `22.0`, `wc_axis` to `67.0`, 256 beats; pinned.
- **table imitation:** carrier 3 loaded with CORNERS' rows (8 modes, 16 states, `mode = i >> 1`), AXIS32's 12 rows, and the first 128
  of HALF16's rows. Each runs the beat script and the moving script. In the stationary mode all 16 CORNERS states are compared
  (WCG4 makes them equal in pairs); in the moving mode only the `b = 0` states (carrier 3 has no `b = 1` width).
- **table over a carrier** (review M2): `wc_table`, the rows and the modes, `wc_carrier(1)`, `wc_carrier(3)`, ten beats. Pinned.
- **refuse:** `wc_axis` with NaN, `+inf`, `n0 = -0.1`, `n0 = 1.1`, and `(1 + 1e-9)(sin chi, cos chi)` (residual `2.0e-9`);
  `wc_table(0, 1)`, `wc_table(129, 1)`, `wc_table(1, 4097)`; `wc_gtab` before `wc_table`, out of order, at `m = tab_nmodes`, at
  `s_idx = 15`, with `g = -1e-300`, `g = 2.0000000000000004`, NaN; `wc_mode` that skips a state, out of range;
  `wc_carrier(3)` with one `g` missing, with one state unmapped, and right after `wc_init`; `wc_carrier(4)`; `wc_wscale(0.0)`,
  `wc_wscale(4.000000000000001)`; `wc_fset` with NaN; `wc_flav(i, 3)`. Returns, `refusals`, and the state's digest pinned; the
  state's digest is FNV-1a 64 over FLAV (`f_0`, `f_1`, `f_2` for `i < nstate`), RENT and the header's bytes `0 .. 0x67`.
- **record:** every frozen script of SPEC_WC section 8 as it stands; again with `wc_axis(N0, N2)` and `wc_wscale(1.0)` inserted
  immediately after every `wc_init` of `wclib.mjs`'s `setup` and of the refuse block, and nowhere else.

## 7. Gates

- **WA1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode. EXACT.
- **WA2 the referee against the instrument** (platform mode):
  - (i) at every script axis, the axes script's FLAV after 4,000 held beats equals `Held`'s, built at that axis as section 5 says,
    bit for bit through WCG2's index maps (EXACT); `rho` per group within `1e-12` relative;
  - (ii) carrier 3 imitating CORNERS, AXIS32 and HALF16's first 128 modes equals those carriers state for state, as section 6
    says, in every FLAV and RENT bit, stationary and moving (EXACT); and every `g` row the referee writes for NODES45 and HELD108
    equals `gvec(k)` bit for bit, and the `k` lists match section 2's digests (EXACT);
  - (iii) HELD108 in the moving mode, `s = 1.0`, equals `held_charge::p_modes` per mode and place, bit for bit (EXACT); at
    `s = 0.7, 1.3`, `p_modes_scaled`, bit for bit, once bound;
  - (iv) NODES45's three columns at every script axis and node-law `h` within `1e-14` absolute of `beat_matrix` per entry
    (measured off the grid: `1.11e-15`, `10 u`; `beat_matrix` rotates sub-step by sub-step);
  - in kernel mode against platform mode, as WCG2: every FLAV entry within `1e-13` absolute after 4,000 beats.
- **WA3 the record, byte for byte.** Before any other gate:
  - the referee's `d = 60.0` axis equals `chi_axis()` in both bits;
  - with no `wc_axis` call, after `wc_axis` with the record's bits, and with `wc_wscale(1.0)`, every pin of `pinswc.json` regenerates
    byte-identical (its digest recorded in `pinswc.sha256` at `56e91b84`); the frozen refuse script's `wc_carrier(3)` right after
    `wc_init` is refused, as pinned;
  - `src/c1_table_wc.wat` regenerates byte-identical (`65fc32f2…`); in every `pins*.sha256` only the `kernel.wasm` line changes;
  - the frozen `gatewc.mjs`, unedited, passes on the amended `kernel.wasm`, and `gatewc_ref` passes on the amended referee;
  - WCG3 (RENT-CUT-1: `rho_ss = 0.113704892949` within `1e-12`, `|rent/rho_ss - 0.07873| < 5e-6`, H1 to H4, half `41`, tenth
    `153`, hundredth `340`) on the kernel through `wcrun.mjs`.
- **WA4 the node law, off the grid** (review M4). NODES45 at every script axis and node-law `h`, mask `{0}`, no pump. `M` is the
  kernel's three columns and `D = M - I` in f64 (exact by Sterbenz near the identity); the rate is `slowest_rate(D)` (section 2's copy).
  - (i) N1 on the table bits: state 0 has every `g = 0.0`; among states 1 to 35 the smallest `G` (summed in rising `s` from `0.0`)
    is within `1e-12` of `3.5` at exactly 6 states, and every other `G` of states 1 to 35 exceeds `3.5 + 1e-9`;
  - (ii) each of states 1 to 44: the kernel's rate within `8 u = 8.9e-16` absolute of the referee's `walk_delta` rate at the same `k`,
    `n`, `delta`, `h`. **Derivation:** WC builds `M` by beating the basis vectors, so each entry of `M` carries the rounding of one
    beat of the instrument's arithmetic on a vector of norm one: fifteen turns and one read, each contributing at most about
    `u` absolute per component in the rotation-dominated order, of which the read's `e (f - n d)` and the turn's `c x - s y` are
    the largest. `D = M - I` adds nothing (Sterbenz). The slowest rate is `-2 ln(1 + mu)` with `mu` a simple eigenvalue of `D`,
    moved by at most the norm of the entries' change, about `sqrt 3` times their size, and `-2 ln(1 + mu)` doubles it: about
    `2 sqrt 3 u ~ 3.5 u`. `8 u` allows that with room (measured off the grid: `2.04 u`). The `walk_delta` side is
    cancellation-free (ONE-READ-1, amendment 1) and its error is below `1e-18`;
  - (iii) the origin's rate at most `1e-15` in magnitude, and its FLAV after 1,000 beats within `1e-14` of `n` (measured off the grid:
    `8.9e-17` and `0`);
  - (iv) N3's ratio above `700`; N4's `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` in each direction; N5's spread `(max - min)/mean` over
    the three directions at `q = 0.05` below `2.1e-3`: the record's bars, read off the grid;
  - **no rate is computed on the kernel at `chi = 60°` with `h` in `{1, 2, 4}/512`**: those are ONE-READ-1's G5. The record's
    printed values are reproduced in platform mode only, at the record's point, each within half a unit in its last printed digit
    (`5e-8` absolute for `4.8895e-3`; `1e-5` relative in the fifth figure).
- **WA5 the lane.** `wc.cu` and `wcgpu` gain every change of sections 1 to 4. `n0`, `n2` and `s` are kernel arguments. GTAB (`15 KB`)
  is in constant memory, read by every thread (a broadcast read outside the state's slot); MTAB is copied to META on the host at
  `wc_carrier(3)`; `wc_fset` and `wc_flav` are single-element copies; `wc_axis`' clears are per-thread stores to the thread's own
  slot; refusals and counters are host logic mirrored from the kernel, which WA5's refuse pins hold. `f1 * 0.0` stays unfolded (no
  `--use_fast_math`; WCG7's flags). Every pin of section 6 from the lane equals the kernel's, bit for bit (EXACT). GPU runs: inside
  `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, refused to start if `nvidia-smi` lists another compute process or the
  card is above 75 C, stopped at 83 C.
- **WA6 regime.** No import, no `memory.grow`, `(memory 509 509)` before and after; every earlier tier's gate script in its recorded
  state on the joined kernel; every earlier pin byte-identical when regenerated.
- **WA7 speed, reported.** Kernel per beat on HALF16 at a script axis, mask `{0}`, single thread, beside WCG8's frozen figure. Decides
  nothing.

**Rows that hold by construction, labelled** (review S3; kept as checks, they cannot fail without a changed `k` list or angle; the
weight is on section 2's `k` digests): WA3's first item (the angle bits are equal); WA2 (ii)'s `g` rows (the referee writes
`gvec(k)`); WA4 (i) (the table bits).

## 8. Plants (each a one-line change to a copy; `plantswca.mjs`, `plantswca_ref.rs`, `plantswca_gpu.sh`)

A plant fails if its named gate stays green. Each plant's carrier is nonzero in the states named.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WA-P1 | `n0` and `n2` exchanged in `wc_axis`'s stores | WA1, WA2 (i) | every state with a read off `n`, at every script axis |
| WA-P2 | `wc_axis` not clearing FLAV | WA1 (axes, axis clears) | every state |
| WA-P3 | the unit check dropped | WA1 (refuse: the `1e-9` axis accepted) | the refuse script |
| WA-P4 | the dot keeping `$WC_N2` (the record's) after the axis changes | WA1, WA2 (i) | every state at every script axis |
| WA-P5 | carrier 3's `g` read as `GTAB[s * tab_nmodes + mode]` (transposed) | WA1, WA2 (ii) | most table states (CORNERS' rows are all `0.0` or `2.0`, so some transposed reads land on equal values; the pins name the states that change) |
| WA-P6 | the width scale applied to `delta(t)` instead of `h(t)` | WA1; WA2 (iii) once bound | every HELD108 state at `s != 1` |
| WA-P7 | `wc_init` leaving the axis zero | WA3 | every frozen script |
| WA-P8 | the lane reading the axis from its compiled constant | WA5 | every state at every script axis |
| WA-P9 | NODES45's approach states built with the `q = 0.1` slot at `0.12` | WA4 (iv), N4 (the ratio becomes about `(0.12/0.05)^4 = 33`) | the three directions' `q = 0.1` states |
| WA-P10 | `wc_mode` writes META, not MTAB | WA1 (table over a carrier) | every table state |
| WA-P11 | `ht1` not scaled | WA1 (moving, scaled) | CORNERS' 7 paid `b = 1` states |
| WA-P12 | `wc_axis` leaves BANK | WA1 (axis clears) | every state |
| WA-P13 | `wc_axis` leaves `t` | WA1 (axis clears, moving) | every HELD108 state |
| WA-P14 | WP6's two variants (an import; a `memory.grow` in a dead function), rerun on the amended kernel | WA6 | the module |

## 9. Outcomes (exactly one, read in this order, after the last build step)

- **(d) not certified.** Any of WA1 to WA4 or WA6 red, or a plant of WA-P1 to WA-P7 or WA-P9 to WA-P14 missed. ONE-READ-1's runs
  named in its section 5 for WC do not run on the kernel.
- **(b) certified, the lane not.** Not (d), and WA5 red or WA-P8 missed. ONE-READ-1 reads on the kernel.
- **(a) certified with the lane.** Every gate green and every plant caught.

WA7 is reported in every outcome. Until `p_modes_scaled` is bound, the outcome reads "(a) or (b), without the width scale", and R2
reads only `s = 1` on the tier.

## 10. The build, in certified steps (each committed and pushed on `kernel/wc-build`, every job through the scheduler)

1. The referee: `words.rs` gains the header fields, carrier 3 and the exports of section 4, both modes; `one_read.rs` brought from
   `8f96b5c4`; `examples/words_nodes.rs` with its text pins and `words_nodes.src.rs`; `pinwc.rs`'s stage `"a1"` writes the axis bits,
   NODES45's and HELD108's rows (refusing a `k` digest that differs) and `pinswca.json`. `gatewca_ref.rs` runs WA2 and WA3's first
   item.
2. The fragment: the axis from the header (section 1), `wc_init`'s defaults, `wc_axis`. WA3, WA1 (axes, refuse, record), WA6.
3. Carrier 3, `wc_table`, `wc_gtab`, `wc_mode`, `wc_fset`, `wc_flav`. WA1 (nodes, table imitation, table over a carrier), WA2 (ii),
   (iv), WA4.
4. The width scale. WA1 (held, moving scaled, axis clears), WA2 (iii) at `s = 1.0`, and at `s != 1` once bound.
5. The lane. WA5 with WA-P8.
6. WA7, reported. The plants' run.

Then the letter.

`~/.local/bin/grace-sched run --owner holon --kind "WC-A1 <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; `CARGO_TARGET_DIR` under `/home/emoore/CIRISHolon/.claude/`. M-IDLE-CALIBRATED-TIMEOUT: the
scheduler's timeout is a per-job limit, not a sensor.

## 11. For ONE-READ-1, found while writing this

ONE-READ-1's G9 (the nodes and N4, its amendment 1's floor `max(1e-12 Gamma, 16 u beta)`) is read on the referee's cancellation-free
walk, where it holds at `0.23` of the floor. On WC's beat-map columns the rate carries about `2 u` absolute, above `16 u beta`
(about `1e-17` at these widths) at 70 of 616 off-grid state-points (the review's scratch). So G9 is not to be read on WC's columns.
The stake rows that ARE read on this tier, and what their bars need, are listed for ONE-READ-1's lead in that campaign's record, not
decided here.

## 12. Disclosure

Read while drafting and while applying the review: `SPEC_WC.md`, `WC_RESULTS.md`, `src/c0_words.wat`, `src/c1_table_wc.wat` at
`56e91b84`; `SPEC_S1X_AMEND2.md` at `origin/kernel/s1x-build` (for the form); `held_reads.rs` (`Held`, `dial_sched`, `p_places_n`,
`read_vec`, `chi_axis`, `beat_matrix`), `held_charge.rs` (`p_one_mode`, `held_list`); `nodes_read1.rs` and `NODES_READ1_RUN.txt`;
ONE-READ-1's stake and amendment 1; the review and its two scratch scripts. Computed on the referee for ONE-READ-1, not for this tier:
`one_read1/g9.txt` (the 36 refined nodes, largest `|v|` `1.33e-15`), `one_read1/g8.txt` (`Held` with its axis set, at the six grid
angles, only relative differences printed), `records_flavour.txt` (G5's node rates at the record's point, platform mode). Computed for
this file: the two `k` digests (section 2) and the blob ids of `one_read1.rs` at `f5b14484` and `one_read.rs` at `8f96b5c4`, and
`c1_table_wc.wat`'s digest. Checked by hand while drafting (JavaScript, for the statement only): `60 * PI / 180` equals `PI / 3` in
bits. Nothing was built.

misfits: M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space),
M-VOLUME-SCALE (contacted: the carriers are lattices of 2, 16 and 32 per axis and a list of 45 momenta; the modes do not couple),
M-DEVICE-CLASS (contacted: the lane is held to bit equality with the kernel, WA5, built without fused multiply-add),
M-IDLE-CALIBRATED-TIMEOUT (contacted: section 10), M-PLANT-OBS (each plant read on this carrier's scripts, section 8),
M-PLANT-SECTOR (each plant's nonzero states named in its row), M-PROVENANCE-OVERREACH (contacted: WA3 compares the bytes of
`pinswc.json` with the digest recorded in `pinswc.sha256` at `56e91b84`, and section 2 binds the `k` lists by an output digest; a
digest names bytes, not which build ran).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record, and it
states no Lean claim)
