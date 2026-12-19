# SPEC_WC amendment 1: the read's axis, a table carrier (beat P's nodes, the held modes) and the moving mode's width scale

DRAFT of 2026-12-07, for one blind review, then to be frozen and committed alone on `kernel/wc-build` before any build step.
Nothing here has been written, built or run. `SPEC_WC.md` (frozen at `80c36f10`, outcome (a) with the lane, `WC_RESULTS.md`)
stays in force. This file adds to it and changes only what it names. Where it restates the frozen text, the frozen text binds
unless this file says it changes it.

**Who uses it.** ONE-READ-1 (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07; amendment 1 drafted). Its section 5 names
WC with an axis setter for G1, G7, R2, section 8's upkeep and campaign 139, and a carrier of beat P's 36 nodes for G5.

**What this amendment adds beyond the two items named for it.** R2, shareability across `(chi, s)`, reads the 108 held modes of
the 32 lattice. They are not on WC's carriers (HALF16, CORNERS, AXIS32). R2 also reads three width scales `s`, and WC's moving
mode has none. So:
- the node carrier is written as a general **table carrier** (carrier 3), which holds both the node list and the held list;
- the moving mode gains a width scale.

Without both, R2 has no tier, and ONE-READ-1 reads NOT-READ on R2.

## 0. The changes in one list

1. **The axis is state.** The kernel reads `n = (n0, 0.0, n2)` from the header, not from the table globals `$WC_N0`, `$WC_N2`.
   `wc_init` writes the record's axis (the bits of `$WC_N0`, `$WC_N2`) there, so every frozen script runs as before.
   `wc_axis(n0, n2)` replaces it.
2. **No trigonometry for the axis on the kernel.** The axis's two components are bits computed by the referee in platform mode
   (Rust's `sin`, `cos`, as `held_reads::chi_axis` forms them) and written by the host to the referee and to the kernel alike.
   - This choice, rather than a kernel `sin`/`cos` with a certified counterpart, is forced by WCG2. `Held`'s axis comes from
     Rust's `sin` and `cos`, and L1's `l1_sincos` is not bit-equal to them. A kernel axis would make the kernel and the
     instrument read different reads.
   - The kernel computes nothing from the angle.
3. **Carrier 3, TABLE.** The host declares `nmodes <= 128` modes and `nstate <= 4096` states. It writes each mode's fifteen `g_s`
   as bits from the referee and each state's mode index. Every other rule of a carrier is WC's.
4. **The moving mode's width scale** `s` (header). It multiplies the moving mode's width. `s = 1.0` (the default) changes no bit.
5. **Two read-and-write exports** for single states: `wc_fset` (write a state's flavour vector) and `wc_flav` (read one
   component). The node law needs the beat map's columns, which are three beats from the basis vectors.

## 1. Numbers and the binding order

As frozen (section 1): f64, no fused multiply-add, `held_reads.rs` `Held::beat`'s order in the stationary mode, `p_places_n`'s in
the moving mode (equal, in platform mode, to `held_charge::p_one_mode`'s per-mode order with `NO_DRIVE`: `th_s = delta g_s`
times `1.0`, `before = pre_p + 0.0 th_p`, `after = pre_15 - before`, `rotate_z`, `read_vec`, `rotate_z`). What changes:

- **The axis.** Every use of `$WC_N0` and `$WC_N2` in `$wc_dot`, `wc_beat` (the read, the pump), `wc_carrier` (`f = n`) and
  `wc_push` reads the header's `n0` (f64 at `@64`) and `n2` (f64 at `@72`) instead. Each function loads them once, into locals,
  at its start. The `n_1` slot stays the literal `f64.const 0.0`, in the same positions as now (`f1 * 0.0` in the dot, `0.0 * d`
  in the read, `0.0 - f1` in the pump), so the order and the signed zeros are unchanged.
  - **Why polar only:** on these carriers every turn is about `z`, so the azimuth is a relabelling (ONE-READ-1, A2; G8 reads it
    on the referee). A tier with `n_1 != 0` would change the arithmetic of every line above, and is not asked for.
- **How the host forms the axis bits** (the referee, platform mode, binding):
  `let chi = d * PI / 180.0; let (n0, n2) = (chi.sin(), chi.cos());`
  - `d` is the angle in degrees as an `f64`; `PI` is `std::f64::consts::PI`.
  - At `d = 60.0`, `chi` has the bits of `PI / 3.0` (`0x3FF0C152382D7365`), and `(n0, n2)` equal `chi_axis()`'s bits
    (`0x3FEBB67AE8584CAA`, `0x3FE0000000000001`). Gate WA3 checks this before anything else reads the axis.
- **The width scale.** In the moving mode, after `ht` and `ht1` are formed as now, `ht <- s * ht` and `ht1 <- s * ht1`, with
  `s` the header's f64 at `@88`, left operand `s`. With `s = 1.0` this is exact. The referee forms the same product in the same
  order: `s * (2.0 / tf * (1.5 - x))`, `dial_sched`'s width times `s`. ONE-READ-1's referee owes the scaled `p_modes`, bound by
  digest in the frozen text before WA2 (iii) runs.
- **The table carrier's `g`.** `$wc_g(i, s)` for carrier 3 returns `GTAB[mode(i) * 15 + s]`, a load of the bits the host wrote.
  It does no arithmetic. `mode(i)` is META's `mode` field (`@0` of state `i`'s 8 bytes), as for the other carriers.

## 2. The carriers

Carriers 0 to 2 are unchanged.

**Carrier 3, TABLE.** It has `nmodes` modes and `nstate` states, `b = 0` for every state. Two uses are scripted and named here.
Each is written by the referee's `pinwc.rs` (extended) as bits, in this order.

- **NODES45**: 45 modes, 45 states, state `i` is mode `i`.
  - **States 0 to 35** are beat P's 36 nodes, in `conformance/omega/NODES_READ1_RUN.txt`'s printed order (grouped by `G`, the
    origin first).
    - Each `k` is refined by Newton from the printed `k/pi` on `held_reads::beat(true, k)`'s vector part. The routine is
      ONE-READ-1's referee's `nodes()` (`engine/crates/holon-closure/examples/one_read1.rs`, bound by digest at the commit
      that freezes this file): 60 steps at most, central differences `1e-7`, stop at `|v| < 1e-15`.
    - The refined set has largest `|v|` `1.33e-15` (`one_read1/g9.txt`).
  - **States 36 to 44** are the approach: `k = q e`, for `e` in `(1,0,0)`, `(1,1,0)/sqrt 2`, `(1,1,1)/sqrt 3` (formed as
    `1.0 / 2f64.sqrt()` and `1.0 / 3f64.sqrt()`) and `q` in `(0.05, 0.1, 0.2)`. State `36 + 3 dir + qi`.
  - `g_s = held_reads::gvec(k)[s]`, written as bits.
- **HELD108**: the 108 modes of `held_charge::held_list(32, Plant::None, _)`, in its order (ascending lattice index), each
  `g_s = gvec(k)[s]` with `k = 2 pi m32 / 32` as `held_list` forms it. States `16 m + p`, `p = 0 .. 15`: 1,728 states. State
  `16 m + p` reads mode `m` at place `p` (mask bit `p`), in the moving mode. This is HELD-CHARGE-1's `D_k(p)` table, one state
  per (mode, place).

## 3. Memory (offsets from `HEADWC`; no new page, `(memory 509 509)` unchanged)

| offset | size | name |
|---|---|---|
| `@64` | 8 | `n0` f64 (default: the bits of `$WC_N0`) |
| `@72` | 8 | `n2` f64 (default: the bits of `$WC_N2`) |
| `@80` | 4 | `gcount` i32: GTAB entries written since the last `wc_table` |
| `@84` | 4 | `mcount` i32: states given a mode since the last `wc_table` |
| `@88` | 8 | `s` f64, the moving mode's width scale (default `1.0`) |
| `@96` | 4 | `tab_nmodes` i32 |
| `@100` | 4 | `tab_nstate` i32 |
| `0x8A000` | `128 x 15 x 8 = 0x3C00` | GTAB, row-major by mode |

`0x8A000 + 0x3C00 = 0x8DC00`, below the region's end `0xA0000`. Everything above `WCPRE` (`0x89300 + 0x80`) and below `0x8A000`
stays unused. The header's `@64 .. @103` lie in the 0xC0 bytes between the frozen header and META. **`wc_init` zeroes these too,
then writes the defaults** (`n0`, `n2`, `s = 1.0`).

## 4. Exports (added; every frozen export keeps its signature)

Every argument's type is fixed: `i`, `m`, `q`, `nmodes`, `nstate`, `s_idx` are i32; `n0`, `n2`, `g`, `f0`, `f1`, `f2`, `s` are
f64. A refused call changes nothing, adds 1 to `refusals` (`@48`), and returns `0` (i32 exports) or `0.0` (`wc_flav`).

| export | what | refused where |
|---|---|---|
| `wc_axis(n0 f64, n2 f64) -> i32` (WebAssembly function id `$wc_set_axis`: the fragment already has an internal `$wc_axis`, the sub-step's axis, which keeps its name) | writes `n0`, `n2` to the header. **It clears:** FLAV to `f = n` in every state of the current carrier; BANK to the same; RENT to `0.0`; `t` to `0`. META, TRIG, `e`, the masks, `delta`, `h`, `a`, `s` and the table are unchanged (none of them depends on the axis) | either not finite; `n0 < 0` or `n0 > 1`; `|n2| > 1`; `|(n0 * n0 + n2 * n2) - 1.0| > 2^-51` (the sum in that order; every `(sin chi, cos chi)` the referee forms passes, with `2^-51 = 4.4e-16`, about two ulp) |
| `wc_table(nmodes i32, nstate i32) -> i32` | declares carrier 3's sizes; sets `gcount`, `mcount` to 0. Does not change the current carrier | `nmodes` not in `[1, 128]`; `nstate` not in `[1, 4096]` |
| `wc_gtab(m i32, s_idx i32, g f64) -> i32` | `GTAB[m * 15 + s_idx] <- g`; `gcount += 1` on a slot's first write since `wc_table` | before `wc_table`; `m` not in `[0, nmodes)`; `s_idx` not in `[0, 15)`; `g` not finite, below `0.0` or above `2.0` |
| `wc_mode(i i32, m i32) -> i32` | META `mode` of state `i` `<- m`; `mcount += 1` on a state's first write since `wc_table` | before `wc_table`; `i` not in `[0, nstate)`; `m` not in `[0, nmodes)` |
| `wc_carrier(3) -> i32` | as for 0 to 2: `f = n` (the header's axis), every mask bit 0, TRIG; `nstate = tab_nstate`; the modes are the host's | `gcount != 15 nmodes` or `mcount != nstate` |
| `wc_wscale(s f64) -> i32` | the header's `s` | not finite, `s <= 0` or `s > 4` |
| `wc_fset(i i32, f0 f64, f1 f64, f2 f64) -> i32` | FLAV of state `i` `<- (f0, f1, f2)` | `i` not in `[0, nstate)`; any not finite |
| `wc_flav(i i32, q i32) -> f64` | component `q` of state `i`'s FLAV | `i` not in `[0, nstate)`, `q` not in `0..2` |

`wc_carrier`'s range check becomes `kind` in `0..3`. `$wc_g` gains the branch for kind 3. Nothing else in the frozen
fragment changes.

## 5. The referee and the instrument it answers to

`holon-kernel-ref/src/words.rs`: `Words` gains the header fields, `GTAB`, and the exports of section 4, in the kernel's order, in
both modes. Platform mode reads the axis, the table and the scale from the same bits the host wrote.

**The instrument, per carrier**, for WA2:
- stationary, carriers 0 and 1, at any axis: `Held::with_groups` as now, then `w.n = n; w.f = vec![n; n_modes]; w.recompute()`
  before the first beat. `Held`'s statics do not depend on `n`, and its beat reads `self.n` (ONE-READ-1's referee does exactly
  this: `one_read1.rs`, `held_at`);
- moving, any carrier with `b = 0`: `held_charge::p_modes(ks, places, T, NO_DRIVE, n, threads)`, each mode's per-place values;
  with `s != 1`, ONE-READ-1's scaled `p_modes` (section 1);
- carrier 3, stationary: there is no lattice instrument for an arbitrary list. So WA2 (ii) holds carrier 3 to the carriers it can
  imitate, and holds its `g` rows to `gvec`.

## 6. Scripts (`gatewca.mjs` and `pinwc.rs`'s new stage run the same; L1's generator, seed `0x5741_2026`)

**Off every ONE-READ-1 staked point** (review m8's rule, as lane R's scripts keep off the campaigns' `L`):
- axes at `d` in `{7.0, 22.0, 37.0, 52.0, 67.0, 83.0, 89.5}`, and the record's `60.0` only where a record is reproduced;
- node-law widths `h` in `{3/512, 5/512}` with `delta = 1.5 h`;
- width scales `s` in `{0.7, 1.3}`;
- `T = 256` in the moving mode.

The scripts:
- **axes:** at each script axis, HALF16 and CORNERS under masks `{0}` and `{0, 5, 10}`, from `wc_axis`:
  - FLAV after beats 1, 2, 10, 100, 4,000 with the pump on (`delta = h = 0.02`, `a = 0.01`), then 100 with it off;
  - RENT and the returns at the same beats; `wc_push(1.0)` on the held state.

  Pinned in full for CORNERS, digested (FNV-1a 64, plus the first 8 states) for HALF16.
- **nodes:** NODES45 at each script axis and node-law `h`, no pump, mask `{0}`:
  - the beat map's three columns: for each state, `wc_fset` to `e_1`, `e_2`, `e_3` in turn, one `wc_beat(0)`, the three
    `wc_flav`;
  - then from `f = n`, FLAV after 1,000 beats.

  Pinned in full.
- **held:** HELD108 at two script axes, `s` in `{1.0, 0.7, 1.3}`, the moving mode at `T = 256`: `wc_rho` per state after `T`
  beats. Digested, plus the first 32 states.
- **table imitation:** carrier 3 loaded with CORNERS' rows (8 modes, 16 states, `mode = i >> 1`; the `b = 1` states read with
  `b = 0` here, so only the `b = 0` states are compared), with AXIS32's 12 rows, and with the first 128 of HALF16's rows. Each
  runs the beat script and the moving script.
- **refuse:**
  - `wc_axis` with NaN, `+inf`, `n0 = -0.1`, `n0 = 1.1`, and `n` mis-normalised by `1e-9` (`(1 + 1e-9) (sin chi, cos chi)`);
  - `wc_table(0, 1)`, `wc_table(129, 1)`, `wc_table(1, 4097)`;
  - `wc_gtab` before `wc_table`, at `m = nmodes`, at `s_idx = 15`, with `g = -1e-300`, `g = 2.0000000000000004`, NaN;
  - `wc_mode` out of range; `wc_carrier(3)` with one `g` missing, and with one state unmapped; `wc_carrier(4)`;
  - `wc_wscale(0.0)`, `wc_wscale(4.0000000000000009)`;
  - `wc_fset` with NaN; `wc_flav(i, 3)`.

  Returns, `refusals`, and the state's digest (unchanged) pinned.
- **record:** with no `wc_axis` call, every frozen script of SPEC_WC section 8. Again after `wc_axis` with the record's bits.
  Again with `wc_wscale(1.0)` set explicitly.

## 7. Gates

- **WA1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode. EXACT.
- **WA2 the referee against the instrument** (platform mode):
  - (i) at every script axis, the axes script's FLAV after 4,000 held beats equals `Held`'s, built at that axis as section 5
    says, bit for bit, through WCG2's index maps (EXACT); `rho` per group within `1e-12` relative;
  - (ii) carrier 3 imitating CORNERS, AXIS32 and HALF16's first 128 modes equals those carriers state for state in every FLAV
    and RENT bit, stationary and moving (EXACT); and every `g` row the referee writes for NODES45 and HELD108 equals
    `held_reads::gvec(k)` bit for bit (EXACT);
  - (iii) HELD108 in the moving mode, `s = 1.0`, equals `held_charge::p_modes` per mode and place, bit for bit (EXACT). At
    `s = 0.7, 1.3` it equals ONE-READ-1's scaled `p_modes` bit for bit (EXACT), once that function is bound.
  - In kernel mode against platform mode, as WCG2: every FLAV entry within `1e-13` absolute after 4,000 beats.
- **WA3 the record's axis, byte for byte.** Before any other gate:
  - the referee's `d = 60.0` axis equals `chi_axis()` in both bits;
  - with no `wc_axis` call, after `wc_axis` with the record's bits, and with `wc_wscale(1.0)`, every pin of `pinswc.json`
    regenerates byte-identical (the file's sha256 recorded in `pinswc.sha256` at `56e91b84`);
  - WCG3 (RENT-CUT-1: `rho_ss = 0.113704892949` within `1e-12`, `|rent/rho_ss - 0.07873| < 5e-6`, H1 to H4, half `41`,
    tenth `153`, hundredth `340`) on the kernel through `wcrun.mjs`.
- **WA4 NODES-READ-1's lines on the kernel** at the record's point (`chi = 60°`, `delta = 3/512`, `h = 2/512`), from NODES45's
  beat maps on the kernel. Each rate is the slowest `|f|^2` rate of the map, by ONE-READ-1's referee's `slowest_rate`
  (double-double eigenvalues of `M - I`), called on the kernel's bits.
  - N1: one state with every `g = 0`, the origin; the smallest `G = sum g` among the others `3.5` at 6 states (`G` summed in
    rising `s` from `0.0`).
  - N2: the origin's FLAV after 1,000 beats from `f = n` within `1e-14` of `n`, and its rate below `1e-15`.
  - N3: the smallest rate of the 35 over the mean of the three `q = 0.05` approach rates above `700` (record `3705.7`).
  - N4: `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` in each direction.
  - N5: the spread over the three directions at `q = 0.05` below `2.1e-3`.
  - Each rate within `5e-4` relative of the record's printed value where the record prints one (`4.8895e-3` at `G = 3.5`, ...,
    `4.8830e-3` at `G = 24`): half a unit in the record's fifth figure.
  - N3b (ten times `delta`) is the record's, not re-read here.
- **WA5 the lane.** `wc.cu` and `wcgpu` gain every change of sections 1 to 4: the axis from the header, carrier 3, `wc_fset`,
  `wc_flav`, `s`. Every pin of section 6 from the lane equals the kernel's, bit for bit (EXACT); WCG7's rule and build flags. GPU
  runs: inside `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`; refused to start if `nvidia-smi` lists another compute
  process or the card is above 75 C; stopped at 83 C.
- **WA6 regime.** No import, no `memory.grow`, `(memory 509 509)` before and after; every earlier tier's gate script in its
  recorded state on the joined kernel; every earlier pin byte-identical when regenerated.
- **WA7 speed, reported.** Kernel per beat on HALF16 at a script axis, mask `{0}`, single thread, beside WCG8's frozen figure.
  Decides nothing.

## 8. Plants (each a one-line change to a copy; `plantswca.mjs`, `plantswca_ref.rs`, `plantswca_gpu.sh`)

A plant fails if its named gate stays green. Each plant's carrier is nonzero in the states named.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WA-P1 | `n0` and `n2` exchanged in `wc_axis`'s stores | WA1, WA2 (i) | every state with a read off `n`, at every script axis but `45°`, where the exchange is invisible; the scripts' axes do not include `45°` |
| WA-P2 | `wc_axis` not clearing FLAV | WA1 (axes script, which calls `wc_axis` after a held run) | every state |
| WA-P3 | the unit check dropped | WA1 (refuse lines: the `1e-9` mis-normalised axis is then accepted) | the refuse script |
| WA-P4 | the dot keeping `$WC_N2` (the record's) after the axis changes | WA1, WA2 (i) | every state at every script axis |
| WA-P5 | carrier 3's `g` read as `GTAB[s * nmodes + mode]` (transposed) | WA1, WA2 (ii) | every table state with `nmodes > 1` |
| WA-P6 | the width scale applied to `delta(t)` instead of `h(t)` | WA1, WA2 (iii) | every HELD108 state at `s != 1` |
| WA-P7 | `wc_init` leaving the axis zero | WA3 | every frozen script |
| WA-P8 | the lane reading the axis from its compiled constant | WA5 | every state at every script axis |
| WA-P9 | NODES45's approach states built with the `q = 0.1` slot at `0.12` | WA4 (N4: the ratio becomes about `(0.12/0.05)^4 = 33`, out of `[15, 17]`) | the three directions' `q = 0.1` states |

## 9. Outcomes (exactly one, read in this order, after the last build step)

- **(d) not certified.** Any of WA1 to WA4 or WA6 red, or a plant of WA-P1 to WA-P7 or WA-P9 missed. ONE-READ-1's runs named in
  its section 5 for WC do not run on the kernel.
- **(b) certified, the lane not.** Not (d), and WA5 red or WA-P8 missed. ONE-READ-1 reads on the kernel.
- **(a) certified with the lane.** Every gate green and every plant caught.

WA7 is reported in every outcome. Until ONE-READ-1's scaled `p_modes` is bound, WA2 (iii) at `s != 1` reads "not yet bound". The
outcome is then "(a) or (b), without the width scale", and R2 reads only `s = 1` on the tier.

## 10. The build, in certified steps (each committed and pushed on `kernel/wc-build`, every job through the scheduler)

1. The referee: `words.rs` gains the header fields, carrier 3, the exports of section 4, both modes. `pinwc.rs`'s new stage writes
   the axis bits, NODES45's and HELD108's rows, and `pinswca.json`. `gatewca_ref.rs` runs WA2 and WA3's first item.
2. The fragment: the axis from the header (section 1), `wc_init`'s defaults, `wc_axis`. WA3, WA1 (axes, refuse), WA6.
3. Carrier 3, `wc_table`, `wc_gtab`, `wc_mode`, `wc_fset`, `wc_flav`. WA1 (nodes, table imitation), WA2 (ii), WA4.
4. The width scale. WA1 (held), WA2 (iii) at `s = 1.0`, and at `s != 1` once bound.
5. The lane. WA5 with WA-P8.
6. WA7, reported. The plants' run.

Then the letter.

`~/.local/bin/grace-sched run --owner holon --kind "WC-A1 <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; `CARGO_TARGET_DIR` under `/home/emoore/CIRISHolon/.claude/`. M-IDLE-CALIBRATED-TIMEOUT: the
scheduler's timeout is a per-job limit, not a sensor.

## 11. Disclosure

**Read while drafting:**
- `SPEC_WC.md`, `WC_RESULTS.md`, `src/c0_words.wat` and `src/c1_table_wc.wat` at `56e91b84`;
- `SPEC_S1X_AMEND2.md` at `origin/kernel/s1x-build` (for the form);
- `held_reads.rs` (`Held`, `dial_sched`, `p_places_n`, `read_vec`, `chi_axis`), `held_charge.rs` (`p_one_mode`, `held_list`);
- `nodes_read1.rs` and `NODES_READ1_RUN.txt`;
- ONE-READ-1's stake and amendment 1 (drafted).

**Computed while drafting, on the referee, for ONE-READ-1 (not for this tier):**
- `one_read1/g9.txt`: the 36 refined nodes, largest `|v|` `1.33e-15`, turning `G` `3.5, 4.857979534, 7.5, 8, 16, 18,
  23.725612601, 24`;
- `one_read1/g8.txt`: `Held` with its axis set, at the six grid angles; only relative differences printed.

**Checked by hand while drafting** (JavaScript, for the gate's statement only; the binding bits are Rust's): `60 * PI / 180`
equals `PI / 3` in bits.

**Nothing was built.**

misfits: M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space),
M-VOLUME-SCALE (contacted: the carriers are lattices of 2, 16 and 32 per axis and a list of 45 momenta; the modes do not couple),
M-DEVICE-CLASS (contacted: the lane is held to bit equality with the kernel, WA5, built without fused multiply-add),
M-IDLE-CALIBRATED-TIMEOUT (contacted: section 10), M-PLANT-OBS (each plant read on this carrier's scripts, section 8),
M-PLANT-SECTOR (each plant's nonzero states named in its row), M-PROVENANCE-OVERREACH (contacted: WA3 compares the bytes of `pinswc.json` with the digest recorded in `pinswc.sha256` at `56e91b84`; the digest names a file's bytes, not which build ran).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the record, and it
states no Lean claim)
