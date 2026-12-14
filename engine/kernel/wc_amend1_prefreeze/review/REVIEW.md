# Blind review of SPEC_WC_AMEND1_DRAFT.md (the axis, the table carrier, the width scale), 2026-12-07

Read: the draft; `SPEC_WC.md`, `WC_RESULTS.md`, `src/c0_words.wat`, `gatewc.mjs`, `wclib.mjs`, `pinswc.sha256` on
`origin/kernel/wc-build` (`56e91b84`); `SPEC_S1X_AMEND2.md` with `s1x_lane_r_prefreeze/REVIEW.md`, `SPEC_TS.md` with
`ts_prefreeze/review/REVIEW.md` on `origin/kernel/ts-build`; `held_reads.rs`, `held_charge.rs`, `held_charge1.rs`,
`NODES_READ1_RESULTS.md`, `NODES_READ1_RUN.txt`, `held_charge1/gates_32.txt`, `ONE_READ1_STAKE.md` on `origin/main`;
`one_read.rs`, `examples/one_read1.rs` at `8f96b5c4` and at the branch tip `f5b14484`, `one_read1/g9.txt`.

Scratch (Node, nothing on a GPU): `axis_bits.mjs` and `node_kernel.mjs` in this folder.
- **Off the grid.** Axes `7, 22, 37, 52, 67, 83, 89.5` degrees (the draft's script axes), and a sweep every `0.001` degree
  in `(0, 90.5]` with multiples of 15 skipped. Node-law widths `h = 3/512, 5/512`, `delta = 1.5 h`. Width scales `0.7, 1.3`.
- **Two values at a grid axis.** The angle `60 * PI / 180` and its `sin`/`cos`, which the brief asks for and which are the frozen tier's
  own constants (`$WC_N0`, `$WC_N2`). Nothing else was computed at 15, 30, 45, 60, 75 or 90 degrees, or at `h` in
  `{1, 2, 4}/512`.
- **Stand-ins.** `Math.sin`, `cos` and `exp` (V8's fdlibm) stand in for `l1_sincos`, `$a_exp` and glibc. The numbers measure
  rounding sizes, not the binding bits.

## What checks out

1. **The record's axis.** `60.0 * PI / 180.0` has the bits of `PI / 3.0` (`0x3FF0C152382D7365`). Its `sin` and `cos` are
   `0x3FEBB67AE8584CAA` and `0x3FE0000000000001`, `chi_axis()`'s and the frozen tier's. The residual `(n0 n0 + n2 n2) - 1` is `0`.
   Because the angle bits are equal, WA3's first item holds by construction on any one libm.
2. **The unit refusal at `2^-51`.** Over 90,494 off-grid axes the residual is in `{-2, -1, 0, +2} x 2^-53` (worst `2 x 2^-53`).
   None is refused. With correctly rounded `sin` and `cos` the bound is about `4 x 2^-53 = 2^-51`, so the bar sits at the
   bound and twice the observed worst. The draft's "about two ulp" is right (`ulp(1) = 2^-52`). The plant's `(1 + 1e-9)`
   axis has residual `2.0e-9`.
   - `one_read::kraus` refuses non-unit axes only at `GENERATOR_TOL = 1e-12`. The tier is stricter, so every axis the tier
     accepts, the shared path accepts.
3. **`n_1` as the literal `+0.0` keeps every signed zero of the frozen arithmetic.** Traced line by line against
   `Held::beat`, `read_vec`, `pump_amt`, `push` and `p_one_mode`:
   - dot: kernel `f1 * 0.0`, Rust `f[1] * n[1]`;
   - read: `0.0 * d` and `e * (f1 - 0.0 * d)`;
   - pump: `f1 + a (0.0 - f1)`;
   - push: `f1 + eps * 0.0`.

   Every operation is the same with the same operand order, provided the instrument's `n[1]` is `+0.0`. ONE-READ-1's
   `axis(chi, 0.0)` gives `sin chi * 1.0` (exact) and `sin chi * 0.0 = +0.0`, the same bits as `(chi.sin(), 0.0, chi.cos())`.
   A `-0.0` there would flip zeros in `f_1` (S10).
4. **The moving mode against `p_one_mode`.** At an integer place, per beat, both sides run the same operations in the same order:
   - `th_s = delta g_s * 1.0`;
   - `pre_(s+1) = pre_s + th_s`;
   - `before = pre_p + 0.0 th_p` (and `pre_15` at `p >= 15`);
   - `after = pre_15 - before`;
   - `sin_cos` (Rust's is `(sin, cos)`), `rotate_z`, `read_vec`, `rotate_z`;
   - the final dot.

   `wc_rho(i, i + 1)` returns `(0.0 + dot) / 1`, the same bits. HELD108's 16 places `0..15` are HELD-CHARGE-1's
   `places16`, and R2's `D_k(p)` needs places `0`, `1..14` and `15`, all integer. The 108 modes and their order are those of
   `held_charge1/gates_32.txt` G-A.
5. **`s = 1.0` changes no bit.** `1.0 * x` is exact. R2's ladder `T` are 512 to 4,096 and the script's `T` is 256, all
   powers of two, so `2/T` is exact. At such `T`, `s * (2/T * (1.5 - x))`, `(s * 2/T) * (1.5 - x)` and `2/T * (s * (1.5 - x))`
   agree in every bit, at `s = 0.7` and `1.3` too (checked at all `t` for `T = 256` and `4096`). The order the draft binds
   matters only at a `T` that is not a power of two.
6. **Memory.**
   - `@64` to `@103` lie in the free `0x40` to `0xFF`, with every f64 8-aligned.
   - `WCPRE` holds 16 f64 to `0x89380`.
   - GTAB `0x8A000` to `0x8DC00` lies below `0xA0000`.
   - No frozen offset moves, and `(memory 509 509)` is unchanged.
   - `pinswc.json` carries no kernel digest (its `"kernel"` is the trig mode), so it can regenerate byte-identical.
7. **The node routine and the rate routine are stable.** `nodes()` and `slowest_rate` have identical bodies at `8f96b5c4`
   and `f5b14484`. The printed list in `nodes()` is `NODES_READ1_RUN.txt`'s per-node order.
8. **Where WA4's numbers sit off the grid.** Kernel-order columns (mask `{0}`, no pump), `M - I` in f64 (exact by Sterbenz),
   then `slowest_rate`:
   - the origin's rate is at most `8.9e-17` (bar `1e-15`), and its FLAV after 1,000 beats equals `n` exactly;
   - N3's ratio is `2224` to `4424` (bar `700`);
   - N4 is in `[15.898, 16.038]`;
   - N5 is at most `6.95e-4`.

## Must-fix

**M1. The frozen refuse script's first line becomes an accepted call, so WA3 is red by construction.**
- `gatewc.mjs` (refuse): `w.x.wc_init(); got.push(String(w.x.wc_carrier(3)))`, pinned `"0"`, and it counts in `refusals`.
- Draft: "`wc_carrier(3)` ... refused where `gcount != 15 nmodes` or `mcount != nstate`".
- After `wc_init` all four counters are `0`, so `0 == 15 x 0` and `0 == 0`, and `wc_carrier(3)` returns `1`. The pinned
  return and the pinned refusal count then both differ.

Replace the refusal cell with: "no `wc_table` accepted since `wc_init` (`tab_nmodes = 0`); `gcount != 15 tab_nmodes`;
`mcount != tab_nstate`". Add to WA3: "the frozen refuse script's `wc_carrier(3)` right after `wc_init` is refused, as pinned".

**M2. The table's modes live in META, which every `wc_carrier` call rewrites.**
- Draft: "`wc_mode(i, m)` | META `mode` of state `i` `<- m`".
- Draft: "`mode(i)` is META's `mode` field ... as for the other carriers".
- Frozen `wc_carrier` stores `mode = select(i >> 1, i, kind == 1)` into META for every state, for every kind. If it is kept
  for kind 3, `wc_carrier(3)` erases the host's modes.
- A host that runs `wc_table`, `wc_mode`, `wc_carrier(1)`, then `wc_carrier(3)` keeps `mcount = nstate` and runs carrier 3
  on CORNERS' modes, with no refusal.
- "As for the other carriers" is also not true: frozen `$wc_g` never reads META's `mode`. It derives `m_a` from `i` and the
  sub-step's axis.

Replace with:
- "MTAB, `4096 x 4` bytes at `0x8DC00` (to `0x91C00`), i32 per state. `wc_mode` writes MTAB.
  `wc_carrier(3)` copies `MTAB[i]` into META's `mode` for `i < tab_nstate`, then writes the mask and FLAV as for the other
  kinds. `$wc_g` for kind 3 reads META's `mode`. No other kind reads META's `mode` (frozen `$wc_g` derives `m_a` from `i`)."
- Add to the scripts: "`wc_table`, the rows and the modes, `wc_carrier(1)`, `wc_carrier(3)`, ten beats. Pinned."
- Add a plant: "WA-P10 | `wc_mode` writes META, not MTAB | WA1 (that script) | every table state".

**M3. "First write since `wc_table`" needs a written-slot record with no home in memory.**
- Draft: "`gcount += 1` on a slot's first write since `wc_table`" and "`mcount += 1` on a state's first write".
- Detecting a first write needs a 1,920-bit and a 4,096-bit record. Section 3 has neither, and their clearing on
  `wc_table` is a loop the draft does not write.

Replace with the sequential rule, which needs no record: "`wc_gtab(m, s_idx, g)` is refused unless
`m * 15 + s_idx == gcount`; an accepted call writes the slot and sets `gcount += 1`. `wc_mode(i, m)` is refused unless
`i == mcount`; an accepted call sets `mcount += 1`. The host writes in row-major order."
Add to the refuse script: "a `wc_gtab` out of order; a `wc_mode` that skips a state".

**M4. WA4 computes ONE-READ-1's G5 on the kernel at a grid point, with a mis-stated bar, and N1 is red by construction.**
1. **The point.** `chi = 60°`, `h = 2/512`, `delta = 3/512` is on floor 5's grid (`h` in `{1, 2, 4}/512`, `delta = 1.5 h`).
   G5 is "NODES-READ-1's N1 to N5 at their staked bars ... through the shared path" on this tier. WA4 is G5, read before the
   campaign. The TS contract froze the rule this breaks: "No gate here computes a row of ONE-READ-1 at a point of its grid
   ... Kernel numbers at those points are ONE-READ-1's, and are not computed here" (and the TS review's M8). Unlike WCG3,
   which WA3 re-runs, no kernel number at this point is banked.
2. **N1's "others".** The draft reads "the smallest `G = sum g` among the others `3.5` at 6 states". Over NODES45, "the others"
   includes the approach states, whose smallest `G` is `9.995e-3`.
3. **N1's equality.** At the refined nodes, `G - 3.5` is `-8.9e-16` to `+8.9e-16`. An equality test fails at every one.
4. **The print bar.** "Within `5e-4` relative ... half a unit in the record's fifth figure" is wrong. Half a unit in the fifth
   figure of `4.8895e-3` is `5e-8` absolute, `1.0e-5` relative. `5e-4` is fifty times that.
5. **The bar for the tier's columns.** The kernel forms `M` by beating basis vectors, so each entry carries about one `u`
   absolute (`u = 2^-53`), not `u` times the strength. Off the grid the kernel-order rate differs from G9's cancellation-free
   walk by up to `2.26e-16 = 2.04 u` absolute. It lies above ONE-READ-1 amendment 1's floor `max(1e-12 Gamma, 16 u beta)` at 70 of
   616 state-points (`16 u beta` is about `1e-17` at these widths). No derived bar has been set for the tier.

Replace WA4 with:
- "**WA4 the node law, off the grid.** NODES45 at every script axis and node-law `h`, mask `{0}`, no pump. `M` is the kernel's
  three columns and `D = M - I` in f64. The rate is `slowest_rate(D)`, copied as M5 says.
  - (i) N1 on the table bits, which holds by construction from the `k` list. State 0 has every `g = 0.0`. Among states 1
    to 35 the smallest `G` (summed in rising `s` from `0.0`) is within `1e-12` of `3.5`, at exactly 6 states, and every
    other `G` exceeds `3.5 + 1e-9`.
  - (ii) Each of states 1 to 44: the kernel's rate within `8 u = 8.9e-16` absolute of the referee's `walk_delta` rate at the
    same `k`, `n`, `delta`, `h` (measured off the grid: `2.04 u`).
  - (iii) The origin's rate at most `1e-15` in magnitude, and its FLAV after 1,000 beats within `1e-14` of `n` (measured:
    `8.9e-17` and `0`).
  - (iv) N3's ratio above `700`; N4's `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` in each direction; N5's spread
    `(max - min)/mean` over the three directions at `q = 0.05` below `2.1e-3`. These are the record's bars, read off the grid.
  - No rate is computed on the kernel at `chi = 60°` with `h` in `{1, 2, 4}/512`. Those are ONE-READ-1's G5.
  - The record's printed values are reproduced in platform mode only, at the record's point, each within half a unit in its
    last printed digit (`5e-8` absolute for `4.8895e-3`; `5e-12` for `1.31714e-6`)."

Tell ONE-READ-1's lead separately: if G5 or G9 is read on WC's columns, `16 u beta` will fail without a fault. The tier's
columns carry about `2 u`.

**M5. Three named routines are not reachable from the crate that must call them, and one binding names the wrong commit.**
- Draft: "The routine is ONE-READ-1's referee's `nodes()` (`engine/crates/holon-closure/examples/one_read1.rs`, bound by
  digest at the commit that freezes this file)". WA4: "by ONE-READ-1's referee's `slowest_rate`".
- `one_read1.rs` is an example binary on `origin/omega/one-read1-run`. `pinwc.rs` and `gatewca_ref.rs` are in
  `holon-kernel-ref` on `kernel/wc-build`. An example's functions cannot be imported. The commit that freezes this file is on
  `kernel/wc-build` and does not contain `one_read1.rs`.
- Newton's output also depends on the platform's `sin` and `cos`. Node's refinement ends at largest `|v|` `1.28e-15`,
  Rust's at `1.33e-15`, so the 36 `k` differ in their last bits between libms.

Replace with:
- "`nodes()`, `slowest_rate` and its double-double helpers, and `walk_delta` are copied into
  `holon-kernel-ref/examples/words_nodes.rs`. Each is pinned by text identity against
  `git show f5b14484:engine/crates/holon-closure/examples/one_read1.rs` (blob `<sha>`), as G9 pins `gamma()` with
  `include_str!`. The bodies are identical at `8f96b5c4` and `f5b14484`.
- `walk_delta` calls `one_read::bloch_minus_identity`, which `kernel/wc-build` lacks. Bring `one_read.rs` from `8f96b5c4`
  unchanged (blob `<sha>`), or copy `bloch_minus_identity` with the same pin.
- NODES45's 45 `k` triples and HELD108's 108 are bound by output: FNV-1a 64 over their f64 bits in state order, printed at
  freeze by the referee on this machine (glibc version recorded): NODES45 `<digest>`, HELD108 `<digest>`.
- `pinwc.rs` refuses to write rows whose `k` digest differs."

**M6. Behaviours the draft states that no script reaches.** A builder can omit each and certify (a).
1. **`ht1 <- s * ht1`.** Only CORNERS' `b = 1` states in the moving mode read `ht1`. The held script runs HELD108 (`b = 0`)
   only.
2. **`wc_axis` clearing BANK, RENT and `t`.** WA-P2 reaches FLAV only, and no script beats in the moving mode after a
   `wc_axis`.

Add to section 6:
- "**moving, scaled:** CORNERS, masks `{0}` and `{0, 5, 10}`, `T = 256`, `s = 0.7` and `1.3`, at one script axis. FLAV and the
  returns after beats 1, 2, 10, 100 and 256. Pinned in full."
- "**axis clears:** a held run at axis A, `wc_save`, then `wc_axis(B)`. Pin RENT, then `wc_load`, then FLAV. Then, in the
  moving mode, HELD108 for 100 beats at A, `wc_axis(B)`, and 256 beats. Pinned."

Add plants:
- "WA-P11 | `ht1` not scaled | WA1 (moving, scaled) | CORNERS' 7 paid `b = 1` states";
- "WA-P12 | `wc_axis` leaves BANK | WA1 (axis clears) | every state";
- "WA-P13 | `wc_axis` leaves `t` | WA1 (axis clears, moving) | every HELD108 state".

## Should-fix

- **S1. WA-P1's 45° remark.** "at every script axis but `45°`, where the exchange is invisible": in f64, `sin(PI/4)` and
  `cos(PI/4)` are `0.7071067811865475` and `...476`, one ulp apart. The exchange is visible there too. (These are known
  values, not recomputed here, 45° being a grid axis.) Replace with "at every script axis".
- **S2. The scaled `p_modes`.** "ONE-READ-1's referee owes the scaled `p_modes`, bound by digest in the frozen text before WA2 (iii)
  runs" does not say which text, function or crate.
  - Replace with: "`held_charge::p_modes_scaled(ks, places, t_n, d, n, s, threads)`: `p_modes` with `dial_sched`'s width
    `s * (2.0 / tf * (1.5 - x))`. It is a library function in `holon-closure`, merged to `kernel/wc-build`, and bound by a
    further amendment to this file committed alone, which names its blob."
  - In WA-P6's row write "WA1; WA2 (iii) once bound". Until then only WA1 can catch it.
- **S3. Rows that hold by construction, labelled.**
  - WA2 (ii)'s "every `g` row ... equals `gvec(k)`": the referee writes `gvec(k)`.
  - WA3's first item: the angle bits are equal.
  - N1: the table bits.

  Say "kept as checks; they cannot fail without a changed `k` list or angle", and put the weight on M5's `k` digests.
- **S4. Carrier 3 does have an instrument.** "carrier 3, stationary: there is no lattice instrument for an arbitrary list" is not
  right: `held_reads::beat_matrix(g, &[0.0], delta, h, None, n)` takes the `g` row directly.
  - Add WA2 (iv): "NODES45's three columns, in platform mode, at every script axis and node-law `h`, within `1e-14` absolute of
    `beat_matrix` per entry."
  - Measured off the grid: `1.11e-15` (`10 u`). `beat_matrix` turns sub-step by sub-step, not in one rotation.
- **S5. WA3, stated fully.**
  - Add: "WCG3 at `60°` on the kernel recomputes a number WC_RESULTS banked. It is not a read of ONE-READ-1's G1."
  - Add: "`src/c1_table_wc.wat` regenerates byte-identical (`65fc32f2…`). In every `pins*.sha256` only the `kernel.wasm` line
    changes."
  - Add: "the frozen `gatewc.mjs`, unedited, passes on the amended `kernel.wasm`, and `gatewc_ref` passes on the amended
    referee."
- **S6. WA6 has no plant.** Add: "WP6's two variants, rerun on the amended kernel, turn WA6 red."
- **S7. The platform libm.** As TS's S6: record `ldd --version` beside the toolchain wherever platform bits are pinned (the axes,
  `gvec`, `nodes()`).
- **S8. The seed.** "L1's generator, seed `0x5741_2026`": no script in section 6 draws anything. Name what is drawn, or drop the
  seed.
- **S9. Table imitation.** "only the `b = 0` states are compared" is needed only in the moving mode. In the stationary mode
  compare all 16 states, which WCG4 makes equal in pairs.
- **S10. The instrument's axis.** In section 5 write `w.n = [n0, 0.0, n2]` with `0.0` the positive zero. The same applies to the `n`
  passed to `p_modes`.
- **S11. The plants' "nonzero in" column.** WA-P5 claims "every table state with `nmodes > 1`". For CORNERS' rows (all `0.0` or
  `2.0`) a transposed read can land on an equal value. Name the states the pins show changing, or write "most".

## Gaps a builder would face

- **B1. Return values.** Each new i32 export returns `1` on success. `wc_flav` returns the f64. Only refusals are stated.
- **B2. `wc_init`.** Zero bytes `0x40` to `0x67`, then store `n0` (`$WC_N0`) at `@64`, `n2` (`$WC_N2`) at `@72` and `1.0` at
  `@88`. GTAB and MTAB are not touched.
- **B3. `wc_axis`.**
  - The refusal order: `n0` finite, `n2` finite, `n0 < 0.0`, `n0 > 1.0`, `|n2| > 1.0`, then
    `r = ((n0 * n0) + (n2 * n2)) - 1.0` and `|r| > 0x1p-51`. Finite means `abs(x) < inf` (`f64.lt`), so NaN fails.
  - On success: store the axis, then for `i < nstate` set FLAV to `(n0, 0.0, n2)`, BANK to the same and RENT to `0.0`. Set
    `t = 0` (i64). TRIG and META are untouched.
- **B4. `$wc_g`, kind 3.** `f64.load(GTAB + ((META.mode(i) * 15 + s) << 3))`. The frozen `else` branch (kind 2) becomes
  `if kind == 2`, else kind 3.
- **B5. `wc_carrier(3)`.**
  - `nstate = tab_nstate`.
  - Per state: META mode from MTAB, mask `1`, FLAV `(n0, 0.0, n2)` from the header, RENT `0.0`, then `$wc_settrig`.
  - `t = 0`. BANK is untouched, as frozen.
- **B6. `wc_table` while carrier 3 is current.** "Does not change the current carrier" leaves beats running on a table
  being rewritten. State: "an accepted `wc_table` sets the header's `nstate` to `0` if the current carrier is 3".
- **B7. Which `nstate`.** In `wc_mode` it is `tab_nstate`. In `wc_fset` and `wc_flav` it is the header's.
- **B8. `wc_wscale`.** It clears nothing and takes effect at the next beat. It has no effect in the stationary mode. Pin one
  stationary run at `s = 1.3` equal to `s = 1.0`.
- **B9. The node script's procedure.** "For each state, `wc_fset` to `e_1`, `e_2`, `e_3` in turn, one `wc_beat(0)`" beats
  every state. Write: "for `j = 1, 2, 3`: `wc_fset` every state to `e_j`, one `wc_beat(0)`, read every state's three
  `wc_flav`; then `wc_carrier(3)` (FLAV back to `n`) and 1,000 beats". Give `wc_params`' `a` (`0.0`) and `flags` (`0`).
- **B10. The held script.**
  - Name the two script axes.
  - `wc_params(0.02, 0.02, 0.0, 1, 256)`: header `delta` and `h` are unused in the moving mode but must pass the refusal.
  - One `wc_reads(i, i + 1, 1 << p)` per state, then `wc_wscale(s)`.
  - Pin `wc_rho(i, i + 1)` per state.
- **B11. The record script.** `wc_axis(N0, N2)` and `wc_wscale(1.0)` are inserted immediately after every `wc_init` of
  `wclib.mjs`'s `setup` and of the refuse block. Nowhere else.
- **B12. The refuse script's "state's digest".** Define it: FNV-1a 64 over FLAV (`f_0`, `f_1`, `f_2` for `i < nstate`), RENT
  and header bytes `0` to `0x67`.
- **B13. Files.** `pinswca.json` and `pinswca.sha256`. The new script stage's name in `pinwc.rs`. Whether `gatewca.mjs` imports
  `wclib.mjs`.
- **B14. The lane.**
  - `n0`, `n2` and `s` are kernel arguments.
  - GTAB (`15 KB`) is in constant or global memory, read by every thread: a broadcast read outside the state's slot. Name it.
  - MTAB is copied to META on the host at `wc_carrier(3)`.
  - `wc_fset` and `wc_flav` are single-element copies.
  - `wc_axis`' clears are per-thread stores to the thread's own slot.
  - The refusals and counters are host logic mirrored from the kernel. WA5's refuse pins hold the mirror.
  - `f1 * 0.0` must stay unfolded (no `--use_fast_math`). WCG7's flags already keep it.
