# The kernel, WC: the sixteen words held on the walk, with the pump, the rent and the shared read

Frozen 2026-12-07 after two blind reviews, committed alone before any code. Nothing in this file has been written, built or run. Earlier SPECs stay in force: S0
to S4, S1R, L1 and its amendment 1, and L2 with its amendments. Names, offsets and operation order here are binding,
because the gates compare bits.

The campaign that uses this tier is WORD-COST-1 (`WORD_COST1_STAKE.md`, campaign 136 (a)).

Read on `origin/main`:
- `engine/kernel/SPEC_S1R.md`, `S1R_RESULTS.md`, `SPEC_L2.md`, and L2 amendment 2 (commit `969b1885`);
- `engine/crates/holon-closure/src/held_reads.rs`: `Held::with_groups`, `Held::beat`, `read_vec`, `rotate_z`,
  `rent_run_groups`, `gvec`, `cum`, `SUBS`, `chi_axis`;
- `conformance/omega/RENT_CUT1_STAKE.md` and `RENT_CUT1_RESULTS.md`, `HELD_READS1_STAKE.md`,
  `HELD_READS1_RESULTS.md`, `HELD_READS1_RUN.txt`, `FRAME_SIXTEEN1_STAKE.md`, `SIXTEEN_FORCED1_RESULTS.md`;
- `MOVING_READ1_STAKE.md`, `conformance/unify/KEYSTONE1_STAKE.md`, `KEYSTONE1_READ.md`, `PRICE_FORM1_RESULTS.md`;
- `CLAUDE.md` line 17.

## 0. Why, and what the record supplies

WORD-COST-1 asks whether a closed set of words costs the same per word to hold. RENT-CUT-1's carrier (`held_reads.rs`)
cannot ask it, for three reasons:
- it holds no corner mode on its kernel tier (S1R has 4,096 half-offset modes);
- it does not hold the beat sector `b`;
- it has nothing that depends on the set a word belongs to.

WC holds the 16 words as 16 distinct states (8 corners times 2 beat sectors), with the pump and a rent field. The
set a word belongs to enters through the one set-dependent object the record supplies.

**Which coupling the record supports.** No constant is added here. Each candidate was checked against the record.

1. **No record object couples two words.** `MOVING_READ1_STAKE.md`, Part 1 (from `nu_derive1/ATTEMPT_2.md`, E1):
   "Every read, drive and dynamics in the record acts on each momentum mode separately ... So no combination of
   record objects is a read that moves." The words are momentum corners (`SIXTEEN_FORCED1_RESULTS.md`, the pieces
   table: the 16 states are the 8 Weyl nodes times the 2 beat sectors). So no record object puts a term in one
   word's state that depends on another word's state.
2. **The keystone's read** (`KEYSTONE1_STAKE.md`, "The claim, exactly", points 1 to 3; `KEYSTONE1_READ.md`,
   K-RANK-ONE) is the record's one operator with a place. It couples the three copies of each word on `U(3k)`, not
   two different words: point 3 says every word of the heavy family sits on one class.
   - It rests on A1 ("a read has a place in space", listed as "assumed" in the stake's table "What K rests on").
   - It rests on choices C1 to C4, the read width `h = 2/512`, and the box: `Gamma` is proportional to `1/(2L)`
     (T5).
   - On the 8 corners (lattice 2) it has no tripled lattice to act on.
   - Its point 3 is the record's nearest statement to the premise: the words of one family share one rate up to a
     relative `3f cos^2 theta`, set by the box.
   - It is reported in WORD-COST-1's disclosure, not built here.
3. **The price `0.0205`** (`PRICE_FORM1_RESULTS.md`; `CLAUDE.md` line 14: "slows by 0.0205 per unit of coupling")
   is the self-energy of one interacting line on the beat. It is a slowing per unit of coupling, not an upkeep, and
   not an exchange between two words. Used as one, it would need the coupling's size, which the price does not give.
   It would also act through charge, leaving every neutral word untouched. Not built here.
4. **The shared read of a closed set** is in the record with no new constant:
   - `CLAUDE.md` line 17: "A set with one of each colour is a balanced load and keeps a whole charge";
   - `HELD_READS1_STAKE.md` line 46: "`m = 3, s = 0` is the three words in one beat";
   - measured as Result H on the flavour carrier (`HELD_READS1_RUN.txt` line 188: comb `m = 3`, `rho_ss 0.070255828`,
     rent `13.3674 %`, against `7.873 %` for one read).

   In the record it is several reads on one state. Here every member of a set is read at every place of the set.
   That makes a word's cost depend on its set, with the same `h`, `a` and `n` as RENT-CUT-1. **It is still
   mode by mode: it adds no term coupling two states.** WC builds it.

**The beat sector, as the record defines it.** `FRAME_SIXTEEN1_STAKE.md` S1: a sector is read after `j` of a frame's
three steps, "with the read width of the frame `b` ahead". The two sectors at offset 1 "are the same moment of the
walk".
- In a held state, `delta` and `h` do not change from beat to beat (RENT-CUT-1: "nothing changes through the
  history"). So the width `b` beats ahead equals the width now, and the `b = 0` and `b = 1` states run the same
  operations on the same bits.
- WC holds `b` as a distinct state: a state with its own flavour vector, rent and read schedule. In the stationary
  mode the two `b` states are equal in every bit (gate WCG4).
- `b` changes arithmetic only under a history that moves (S1R's `delta(t)`, `h(t)`). There a held state has no
  steady state; RENT-CUT-1's plant (iii) shows a moving history breaks the held protocol.
- WC carries that mode as a flag, for reports only.

## 1. Numbers and the binding order

All arithmetic is `f64`, with no fused multiply-add. **The binding order is the instrument's:** every carried
operation is `held_reads.rs` `Held::beat` (pump `Pump::Linear`, no tilt, `pump_early` false, `drift` 0), with the
operations, operands and order it uses. Where this file restates a formula and the two differ, the source binds.

- `n = (N0, 0.0, 0.5)`, where `N0` is the double with bits `0x3FEBB67AE8584CAA` (S1R's, equal to `chi_axis()[0]`).
- **Transcendentals.** In kernel mode, `cos` and `sin` of a segment's angle are L1's `l1_sincos`, and
  `e = exp(-h)` is S4's `$a_exp`. In platform mode they are Rust's. These are computed once per state, when its read
  schedule is set, and never in the beat. Arguments satisfy `|x| < 64`.
- **Segments.** For a state whose mode has momentum `k` and whose read places are `p_1 < ... < p_r` in `0..15`:
  - `g_s = 1.0 - cos(c_s k_(a_s))` over `SUBS`, in that order;
  - `cum(x) = sum_(s < x) g_s` in index order (integer places only);
  - `seg_i = cum(p_i) - cum(p_(i-1))`, with `p_0 = 0`, and `seg_r = cum(15) - cum(p_r)`;
  - `theta_i = delta * seg_i`, `(c_i, s_i) = (cos theta_i, sin theta_i)`.

  At a corner every `g_s` is exactly `0.0` or `2.0`: `cos(pi)` is `-1.0` and `cos(2 pi)` is `1.0` in `f64`.
- **One beat, one state**, in `held_reads.rs`'s order. For `i = 0 .. r`: `rotate_z(f, c_i, s_i)`; if `i < r`,
  `read_vec(f, n, e_state)`. Then `bef = (f_0 n_0 + f_1 n_1) + f_2 n_2`; with the pump on,
  `f_q = f_q + a (n_q - f_q)`; `aft` the same dot. The state's rent is `aft - bef`.
  - `rotate_z`: `x' = c x - s y`, `y' = s x + c y`, both from the old `x`, `y`.
  - `read_vec`: `d = (f_0 n_0 + f_1 n_1) + f_2 n_2`; `f_q = n_q d + e (f_q - n_q d)`.
- **The width per state.** In the stationary mode `e_state = exp(-h)` for every state. In the moving mode (flag bit
  0), beat `t` uses S1R's `delta(t)`, `h(t)` with `T`. A state with `b = 1` reads with `h(t + 1)`, the width one
  beat ahead, and `h(T) = 0` past the end (FRAME-SIXTEEN-1's `width(k + 3 b)`, 0 past the end). In the moving mode the angles
  bind to `held_reads.rs` `p_places_n`, not to `Held::beat`. Per beat:
  - `th_s = delta(t) * g_s` and `pre_(s+1) = pre_s + th_s` from `pre_0 = 0`;
  - for a state with one read at place `p`: `before = pre_p`, `after = pre_15 - before`;
  - `rotate_z` by `(cos before, sin before)`, `read_vec` with `e = exp(-h_b(t))`, then `rotate_z` by
    `(cos after, sin after)`;
  - no pump.

  In the moving mode, `l1_sincos` (kernel) or Rust's `sin_cos` (platform) and `$a_exp` or `exp` run in the beat,
  per state.

  The moving mode takes one read per state. It is the share instrument of DIAL-1 and HELD-CHARGE-1, and
  WORD-COST-2 uses it.
- **Sums.** Every sum over states runs in rising state index, from `0.0`.

## 2. What is carried

**Carrier 0, HALF16**, the uncoupled limit: 4,096 states, mode `m_a = 0..15`, `k_a = 2 pi (m_a + 1/2)/16`, index
`i = m_1 + 16 (m_2 + 16 m_3)` (S1R's), `b = 0`. This is RENT-CUT-1's carrier.

**Carrier 1, CORNERS**, the words: 16 states with index `i = 2 c + b`.
- `c = 0..7` is `corner_index` of `holon-unify/src/generations.rs`. Bit `j` of `c` set means `k_j = pi`, with
  `k_j = (2.0 * PI * m) / 2.0`, `m = 0, 1`.
- `b = 0, 1` is the beat sector.
- The word's charge is `Q = b + |n|/3 - 1`, where `|n|` is the number of bits set in `c` (`SIXTEEN_FORCED1_RESULTS.md`).

**Carrier 2, AXIS32**, the approach to the origin: 12 states, `i = 4 a + (m - 1)`, with `k = (2 pi m / 32) e_a` for
axis `a = 0, 1, 2` and `m = 1 .. 4`, and `b = 0`. The `g` values are `1.0 - cos(c k_a)`, formed as the referee forms
them, and written into the table by `pinwc.rs`.

**The read schedule of a state** is a 16-bit mask, where bit `p` set means a read before sub-step `p` (`p = 15`
means after sub-step 14). The host writes it; WC adds no rule of its own. The campaign's rule is in
`WORD_COST1_STAKE.md` section 3.

## 3. The protocol (host side, RENT-CUT-1's)

The host scripts (`wcrun.mjs` for the kernel, the lane's driver for the lane) run RENT-CUT-1's protocol:
- 4,000 held beats;
- the push response over 6,000 beats, made by a second instance from the bank;
- the prediction `(a/eps)(1 - a)^(-t) sum_(j <= 5500) chi(j + t)` for `t = 1..500`;
- 5,000 cut beats;
- 4,000 restore beats.

The order of every host sum is as `rent_run_groups`.

## 4. Memory added (offsets in bytes)

`(global $HEADWC i32 (i32.const 0x1F30000))`. The region is pages 499 to 508, `0xA0000` bytes. The memory line
becomes `(memory 509 509)`. This is above L2's pages 497 and 498; whichever tier is joined second rebases above the
first.

| offset | size | name |
|---|---|---|
| `0x0` | 64 | header: `carrier` i32 @0, `nstate` i32 @4, `flags` i32 @8, `T` i32 @12, `t` i64 @16, `delta` f64 @24, `h` f64 @32, `a` f64 @40, `refusals` i32 @48 |
| `0x100` | `4096 x 8` | META: `mode` i32, `rmask` i32 per state |
| `0x8100` | `4096 x 24` | FLAV, structure of arrays: `f_0[4096]`, `f_1[4096]`, `f_2[4096]` |
| `0x20100` | `4096 x 24` | BANK, the same layout |
| `0x38100` | `4096 x 8` | RENT: the last beat's rent per state |
| `0x40100` | `4096 x 4 x 16` | TRIG: `(c_i, s_i)` for up to 4 segments per state, then `e` (`4096 x 8`) |

The structure-of-arrays layout is the lane's. The kernel and the lane share it, so the bank is copied byte for byte.

## 5. Fragments and exports

`src/c0_words.wat` is hand-written. `src/c1_table_wc.wat` is generated by `pinwc.rs`: the `g` values of HALF16 and
CORNERS, and `N0`, as L1's `(global ... (f64.const 0x1.<hex>p<exp>))` form.

- `wc_init()` zeroes the header.
- `wc_carrier(kind i32) -> i32`: 0 gives HALF16, 1 gives CORNERS and 2 gives AXIS32. It sets `f = n` in every state and every read
  mask to bit 0. Any other kind refuses.
- `wc_params(delta f64, h f64, a f64, flags i32, T i32) -> i32`: refuses unless `delta` and `h` are in `(0, 1)`,
  `a` is in `[0, 1)`, `flags` is in `0..1`, and `T >= 1` in the moving mode.
- `wc_reads(lo i32, hi i32, mask i32) -> i32`: sets the read mask of states `lo .. hi - 1`, at most 3 places, then
  recomputes TRIG for them. A mask with no bit set, or with more than 3, refuses.
- `wc_beat(pump i32) -> f64`: one beat over every state, pump on when `pump = 1`. Writes RENT and returns the sum of
  RENT.
- `wc_rho(lo i32, hi i32) -> f64`: the sum of `f . n` over the states divided by their count.
- `wc_rent(lo i32, hi i32) -> f64`: the sum of RENT over the states.
- `wc_rho_set(bits i32) -> f64`: CORNERS only; the sum of `f . n` over the states whose bit is set, in rising
  index (a sum, not divided by the count). It is the group read of WORD-COST-3: one number for the set, with no answer per
  member.
- `wc_rent_set(bits i32) -> f64`: CORNERS only; the sum of RENT over the states whose bit is set, in rising index.
- `wc_push(eps f64)`, `wc_save()` (FLAV to BANK), `wc_load()` (BANK to FLAV), `wc_refusals() -> i32`.

The tier posts nothing to the ledger and writes no marks. It is an instrument tier, as L1 and L2 are.

## 6. The referee

`engine/crates/holon-kernel-ref/src/words.rs` (`pub mod words;`):
- `pub enum Trig { Platform, Kernel }`;
- `pub struct Words`, with the header's fields, every export of section 5, sections 1 to 3 in `held_reads.rs`'s
  order, and no `mul_add`.

`Trig::Platform` calls Rust's `sin`, `cos`, `exp`, so the referee is `Held::beat` written a second time.
`Trig::Kernel` calls L1's `sincos` and S4's `exp` (`atom4`), so it is the kernel's referee.
- `examples/pinwc.rs` writes `src/c1_table_wc.wat` and `pinswc.json` in kernel mode.
- `examples/gatewc_ref.rs` calls `holon_closure::held_reads` directly for WCG2 and WCG3.

## 7. The lane `wcgpu`

Device code in `engine/crates/holon-gpu`, in the native layout of L2 amendment 2: one thread per state over the SoA
arrays, compiled with L2's flags (`-fmad=false -prec-div=true -prec-sqrt=true`, `-ffp-contract=off`), double
precision throughout. It ports sections 1 and 2 line for line, including L1's `sincos` and S4's `exp`. The host sums
RENT and `f . n` in rising index, as section 1 says.

For 16 states the lane does no useful work. It exists so that the carrier has the GPU-native layout, which is the
production lane once a campaign holds more than the corners (the HALF16 limit, or a larger set of copies). Its
records carry the kernel's digest and its own.

## 8. Scripts (`gatewc.mjs` and `pinwc.rs` run the same)

The generator is L1's, from the seed `0x5743_2026`.
- **trig:** TRIG and `e` of every state of both carriers, under the masks `{0}`, `{5}`, `{10}`, `{15}`,
  `{0,5,10}`, and 32 drawn masks of 1 to 3 places. Pinned in full for CORNERS; for HALF16, an FNV-1a 64 digest
  plus the first 8 states.
- **beat:** each carrier (AXIS32 included), from `f = n`, with masks `{0}` and `{0,5,10}`:
  - FLAV after beats 1, 2, 10, 100, 4,000 with the pump on;
  - then 100 beats with the pump off;
  - RENT and the return values at the same beats.

  Pinned in full for CORNERS, digested for HALF16. The moving mode at `T = 512`: CORNERS, 512 beats, the same pins.
- **push:** `wc_push(1.0)` on the held state of each carrier; FLAV pinned.
- **refuse:** `wc_carrier(3)`, `wc_params(0.0, 0.02, 0.01, 0, 1)`, `wc_params(0.02, 0.02, 1.0, 0, 1)`,
  `wc_params(0.02, 0.02, 0.01, 2, 1)`, `wc_reads(0, 16, 0)`, `wc_reads(0, 16, 0x0F)`, `wc_rent_set` and `wc_rho_set` on HALF16, `wc_rho_set(0)`.
  Returns and `refusals` pinned.

## 9. Gates

- **WCG1 bits.** Every pin of section 8 from the kernel equals the referee's in kernel mode. EXACT.
- **WCG2 the referee against the instrument.** In platform mode, at every mask and carrier of the beat script, the
  referee's FLAV after 4,000 held beats equals `held_reads.rs` `Held`'s `f`, built with the same reads (CORNERS against `Lattice::Small { l: 2, half: false }` and against `Lattice::Full32` at the modes `m_a in {0, 16}`; HALF16 against `Lattice::HalfOffset16`), bit for bit. The index maps are stated: `Held` on `Small { l: 2 }` has `mode_m(idx) =
  [idx / 4, (idx / 2) % 2, idx % 2]`, so axis 0 is bit 2 of its index, while `corner_index` puts axis 0 in bit 0, and
  WC's corner `c` is `Held`'s index with bits 0 and 2 exchanged; `Held` on HALF16 indexes `m_3 + 16 (m_2 + 16 m_1)`,
  WC (S1R's) `m_1 + 16 (m_2 + 16 m_3)`, and states are compared through that map
  (EXACT). Its `rho` per group equals `Held::rho_g` within `1e-12` relative, because `Held` sums `aft` and `bef`
  apart. In kernel mode against platform mode: every FLAV entry within `1e-13` absolute after 4,000 beats.
- **WCG2m the share instrument.** In the moving mode, in platform mode, HALF16 with `b = 0` and one read at place
  `p` in `{0, 5, 10, 15}`, for `T = 256`: the mean over states of `f . n` equals `held_reads.rs` `p_places` (with
  `NO_DRIVE`) at the same `p` and `T`, within `1e-12` relative (`p_places` sums over thread chunks). Every state's
  `f` equals the per-mode pass of `p_places_n`, bit for bit. EXACT.
- **WCG3 RENT-CUT-1, the uncoupled limit.** HALF16, mask `{0}`, `delta = h = 0.02`, `a = 0.01`, stationary, on
  the kernel through `wcrun.mjs`:
  - `rho_ss = 0.113704892949` within `1e-12`;
  - `|rent / rho_ss - 0.07873| < 5e-6`;
  - H1 `< 1e-12`, H2 `< 1e-12`, H3 `< 1e-10` over `t = 1..500`, H4 `< 1e-12`;
  - half at beat `41`, tenth at `153`, hundredth at `340`.
- **WCG4 the beat sector at rest.** CORNERS, stationary, any mask: states `2c` and `2c + 1` are equal in every FLAV
  and RENT bit at every beat of the beat script. EXACT.
- **WCG5 the free corner.** CORNERS, any mask: states 0 and 1 (`c = 0`) have `|rho - 1| < 1e-14` and RENT below
  `1e-15` at every held beat.
- **WCG6 regime.** No import; no `memory.grow`; `(memory 509 509)` before and after; every earlier tier's gate
  script in its recorded state; every earlier pin byte-identical when regenerated.
- **WCG7 the lane.** Every pin of section 8 from `wcgpu` equals the kernel's, bit for bit (EXACT). M-DEVICE-CLASS:
  bit equality is the gate, not a tolerance.
- **WCG8 speed, reported.** Kernel and instrument per beat on HALF16, mask `{0}`, single thread, in one scheduler
  job. By the research lead's ruling of 2026-12-07 ("Forget performance targets"), this is reported and decides
  nothing.

## 10. Plants (`plantswc.mjs`, `plantswc_ref.rs`, `plantswc_gpu.sh`; each a one-line change to a copy)

A plant fails if its named gate stays green. Each plant is nonzero in the states named in its row.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| WP1 | the read placed before sub-step `p + 1` | WCG1, WCG2 | the states where `g` at sub-step `p` is nonzero |
| WP2 | the pump applied right after the first read (RENT-CUT-1's plant (iii)) | WCG1, WCG3 (H3) | every paid state |
| WP3 | `e = 1 - h` in place of `exp(-h)` | WCG1, WCG3 | every state with a read off `n` |
| WP4 | a `b = 1` state read with width `2 h` in the stationary mode | WCG4 | the 7 paid `b = 1` states (the origin's is blind to `h`) |
| WP5 | the corner table built at `k = pi (m + 1/2)` (half-offset) | WCG1, WCG5 | every corner, the origin included |
| WP6 | `(import "env" "sin" ...)` added; and apart, a `memory.grow` in a dead function | WCG6 | the module |
| WP7 | the lane built with `-fmad=true` | WCG7 | every paid state |
| WP8 | RENT written as `a (1 - aft)`, after the pump | WCG1, WCG2 (rent) | every paid state |
| WP10 | the moving mode's `after` taken as `pre_15 - pre_(p+1)` | WCG1, WCG2m | every state with a turn after its read |
| WP9 | `wc_rent_set` summing in falling index | WCG1 (on a set of 3 or more paid states) | sets with 3 or more paid states |

## 11. Outcomes: exactly one, read in this order

- **(d) not certified.** Any of WCG1 to WCG6 or WCG2m red, or a plant of WP1 to WP6, WP8, WP9 or WP10 missed. WORD-COST-1 does not run.
- **(b) certified, the lane not.** Not (d), and WCG7 red or WP7 missed. WORD-COST-1 runs on the kernel.
- **(a) certified with the lane.** Every gate green and every plant caught. WORD-COST-1 may run on either, with the
  kernel's numbers as the reference.

WCG8 is reported in every outcome.

## 12. Running it on the shared box

Every build, gate and run goes through the scheduler, one at a time, never detached:

`~/.local/bin/grace-sched run --owner holon --kind "WC <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`

Exit 75 means resubmit. GPU jobs follow SPEC_L2 section 12 and L2 amendment 2: the drive has the card first, and no
two lane jobs run at once. M-IDLE-CALIBRATED-TIMEOUT: the scheduler's timeout is a job limit set per job, never a
test of whether a job is alive.

misfits: M-HOMOG (contacted only through the scheduler's path `~/.local/bin`; nothing in the tier is placed in space), M-VOLUME-SCALE (contacted: the carriers are lattices of 2 and 16 per axis; the modes do not couple, so no per-mode value depends on the lattice's size, and WCG2 holds the corners to the instrument's Full32 corners), M-DEVICE-CLASS (contacted: the lane is held to bit equality with the kernel, WCG7, and built without
fused multiply-add), M-IDLE-CALIBRATED-TIMEOUT (contacted: the scheduler's timeout is a per-job limit, not a sensor;
section 12), M-PLANT-OBS (each plant derived on this carrier's states, section 10), M-PLANT-SECTOR (each plant's
nonzero states named in its row).

witness: none (a kernel contract for an instrument tier; its gates are bit comparisons with the referee and the
record, and it states no Lean claim)
