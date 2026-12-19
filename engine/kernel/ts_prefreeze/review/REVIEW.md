# Blind review of SPEC_TS_DRAFT.md (the two-sector tier), 2026-12-07

Reviewed: `.claude/drafts/ts_tier/SPEC_TS_DRAFT.md` (428 lines). Held to SPEC_S1X amendment 2 and its prefreeze review.
Nothing in the repository was changed. Scratch (Node only), in this folder:
- `round_trip.mjs`: the `(A, B, X) <-> u` round trip around `one_read::bloch` (replicated op for op from the pushed file,
  including `CMat::mul`'s zero skip) against `readop`, on the stake's EXACT rows.
- `entry_d.mjs`: entry D against `cos/sin(0.5 acos e)`, and the dilated walk (a replica of `dilated_read.rs`, no zero product
  skipped) against the toy.

**Off-grid, as briefed.** No `source(K)`, no `edges_tau`/`edges_geo`, no `K`: synthetic frame tables (geometric frames on
`z` in `[0.2, 40]`, a washout bump scaled by a drawn `Kw` in `[2, 62]`, a small source, widths jittered), 100 to 3,000
frames. `p` drawn in `[0.07, 0.93]`, `kappa` in `[0.02, 3.52]`, printed to four figures; none equals a value of
ONE-READ-1 section 7 (`p` in `{0.05, 0.15, 0.3, 0.5, 0.7, 0.85}`, `kappa` in `{0.00895, 0.0358, 0.1432, 0.5, 1, 3}`).
The one exception is structural: A4 needs `p = 0.5` (the flat-table row is defined there), run on synthetic tables only.
JS `Math.exp/acos/cos/sin` stand in for the platform libm; IEEE `+ - * / sqrt` are the same as Rust's.

**Facts that moved during the review** (all `git fetch` at the end of the review):
- `origin/omega/one-read1-run` is pushed at `8f96b5c4`. `one_read.rs` there is
  `8e4779e502f855a90faa274451eca0e69ee0fb760f1535e422e37edc80cf1ab9` and now holds `apply_sector`, readop's arithmetic,
  which the referee uses as the shared path for floors 2 and 3. `aa65b095` (one commit earlier) held no map at all.
- `origin/kernel/s1x-build` moved from `b3358aac` (the draft's gap 5; `wt-ts` is at it) to `46be7fdb` (lane R step 3,
  memory already `525`).
- The stake `ONE_READ1_STAKE.md` is unchanged on that branch: no amendment has been committed.

---

## The six rulings

### (1) `one_read.rs` bound by digest at a pushed commit before the freeze: sound, but the commit and the set of files are wrong as stated

It is pushed now (`8f96b5c4`). The draft must bind more than the one file. `one_read.rs` imports `crate::held_reads::M3`
and calls `held_reads::read_vec`; `holon-closure/src/lib.rs` at that commit declares `one_read`, `moving_read` and the
rest. The draft's "`holon-closure` as a path dependency on the live crate, with `frame.rs`'s digest checked at every gate
run" breaks under that: the live crate is exactly the crate another agent is editing now, and a digest on `frame.rs` does
not cover a compile of `one_read.rs`, `held_reads.rs` or `lib.rs`. Lane R's form (and DRIFT-1's) vendors the modules into a
frozen crate whose `[lib] name` is the crate's own name. See must-fix M4.

The binding commit must also be the one holding the function the tier runs. If the shared path is `apply_sector`, `aa65b095`
is not it.

### (2) The map `u = (X, 0, (A - B)/2)`, the count kept, around `bloch`: the referee has already left it

The pushed referee (`8f96b5c4`, `one_read1_baryo.rs`, `REFEREE_GATES.md`) runs floors 2 and 3 through
`one_read::apply_sector(y, s2, c2, e)`:

```rust
let vec3 = [s2, -s2, c2];
let c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2];
let f = (e - 1.0) * c;
for j in 0..3 { y[j] += f * vec3[j]; }
```

That is `readop` with `e` passed in. With `e = exp((-kappa) * w)` it gives readop's state bits, so on TS a "kind 1" that
is `apply_sector` gives kind 0's bits, minus `rdt` and `inj`. The Bloch round trip is kept only as a comparison
(`shared_read_bloch`). The stake section 5 says "floors 2 and 3 map `(A, B, X)` to `u` and back around `bloch`". No amendment
says otherwise. So either:
- **(a) the round trip is the shared path** (the ruling as written). The map's arithmetic must then be written down (it is
  written nowhere; see M2), and three EXACT rows need the amendment of ruling (3). Or
- **(b) `apply_sector` is the shared path** (what the referee did). The stake then needs an amendment, committed alone before
  the TS freeze, saying floors 2 and 3 apply the read in the carrier's own order, with `bloch` as G0's comparison. On TS, kind
  1 is then kind 0 bit for bit. G0 (ii) and the EXACT rows through "the shared path" hold by construction: the shared path
  *is* the instrument's arithmetic. The amendment should say so in those words.

This is the lead's decision. The draft cannot freeze until it is made, because kind 1's operation order follows from it.

### (3) EXACT rows through a Bloch round trip: the ruling is sound; the sizes and the per-row answer

**One round trip, absolute form** (`A' = 0.5 (A + B) + u_z'`, `B' = 0.5 (A + B) - u_z'`, `X' = u_x'`), on random states
with `|A - B| <= 1e-2`:
- `bloch(n, 1)` is exactly `I` on the pushed code: `c0 = 1 - sqrt(1) = 0`, so `K1` is all zeros, which `mul` skips.
- Even so, the bare map with an exact identity read changes `A` or `B` in 112,652 of 200,000 states, by at most `1 x 2^-53`
  (`1.1e-16`, one ulp of a value just below `0.5`).
- At the `p` edges (`n = (0, 0, ±1)`), `bloch`'s `B_zz` is not exactly 1 at 10,616 of 40,000 widths, worst `2 x 2^-53`.
  So the read rescales `u_z` by `1 ± 2.2e-16` where it should leave it alone.
- `bloch`'s `y`-coupling entries are exactly 0 when `n_y = 0`: 5,000 of 5,000 draws.

**Per stake row**, 60 off-grid points (`round_trip.mjs` section 3). These agree with the referee's own run at the staked
points (`baryo_exact.txt` at `8f96b5c4`):

| stake row | kind 0 (instrument order, = `apply_sector`) | round trip, absolute form | round trip, difference form `A' = A + d`, `B' = B - d`, `d = u_z' - u_z` | referee at the staked points |
|---|---|---|---|---|
| G2 offset 1, `(0,0)` against `(3,1)` | structural: the first read acts on equilibrium (`c = +0`, `f = -0`), the last on width `0` (`e = 1`, `f = ±0`) | 0 of 60 nonzero, **not structural**: the last read's map can move `A`, `B` by one ulp; only the trace is compared and it held | structural: `bloch(n, 1) = I` exactly gives `d = 0` | 0 on all three rungs, both forms |
| G7 `p` edges, net 0 | structural: `s2 = 0` makes the read add `±0` to `A`, `B`; `X` never feeds them | **54 of 60 nonzero**; ER minus RE excess up to `6.2e-15` before dividing by `decays` | 0 of 60, **not structural**: `d = (B_zz - 1) u_z` rounds away against `A` only while `|u_z|` is small (`|u_z| < ~0.25`) | absolute form nonzero in **94 of 108**, largest `8.0e-15` per decay; `apply_sector` 0 of 108 |
| G3 A4, net `0.0` | not structural; see below | 0 of 60 | 0 of 60 | 0 through both |

**A4 is one read's trace change, exactly.** With a flat table every read is the same bit map. The antilepton's first
read acts on equilibrium and does nothing. So the RE walk is the ER walk without its final read, and A4's net per decay is
`(fl(fl(A + f) + fl(B - f)) - fl(A + B)) / decays` at the last frame. That is zero exactly when the last read's `|f|` is
below half an ulp of the sum's terms.
- On random states with a live read (`|A - B| <= 1e-2`) the trace changes in 7,050 of 100,000 (kind 0) and 1,871 of
  100,000 (absolute form).
- At the end of a walk `|A - B|` was `1.2e-9` to `2.4e-5` here, so `f` is negligible and the row held at all 60 points,
  including under an `exp` stand-in moved one ulp on a quarter of arguments.
- The record's `0.0` (`FRAME_DERIVE1_RUN.txt`: `+0.000000e0 (exactly 0: pass)`) is this mechanism, not luck. It is still a
  rounding outcome, and the draft's gap 3 is right about that.

**What the draft must state** (section 11 and a new row block in section 8):
- The tier carries kind 0 (bound, bit for bit `readop`) and the shared path's kind.
- G2 offset 1 and G7's `p` edges are structural on kind 0 and on `apply_sector`. G7 is **not** met by the absolute round
  trip: 94 of 108 at the staked points, per the referee.
- A4 is the last read's trace change on any kind.

**Whether the frozen stake needs an amendment:**
- Under (2a), yes, committed alone before its tier read. G7's `p` edges are read on kind 0, or their bar becomes
  `|net| <= 2^-50 m / decays` through the shared path.
- Under (2b), the amendment of (2b) covers it, because the rows are then kind 0's.

Either way the amendment also names A4's mechanism, so its `0.0` is not mistaken for structure.

### (4) Entry D, `cs = sqrt(0.5 (1 + e))`, `sn = sqrt(0.5 (1 - e))`: sound; the draft's claim about its size is not

- **Exact.** For `e` in `[0, 1]`, `theta = acos(e)/2` lies in `[0, pi/4]`, and the half-angle identities give `cos theta`
  and `sin theta` exactly, both non-negative. The edges match the instrument: `e = 1` gives `(1, +0)`, `e = 0` gives
  `(sqrt 0.5, sqrt 0.5)`, bit for bit.
- **In f64.** `0.5 x` is exact here, `1 - e` is exact for `e >= 0.5` (Sterbenz), and `sqrt` is correctly rounded. Against
  `cos/sin(0.5 acos e)` over 10^6 widths, `cs` differs in 189,254 and `sn` in 241,641, never by more than one ulp.
- **Same bits as the Kraus weights.** `one_read::kraus` writes `((1.0 + e) / 2.0).sqrt()`, which has the same bits
  (`/2` and `x0.5` are both exact, and `1 - e` is never subnormal). So entry D makes the kernel's dilated step use the
  shared path's Kraus weights bit for bit. Say so; it is the strongest reason to keep D.
- **What the dilated column agrees with.** Not the record bit for bit (platform mode does that, TSG2 (a)). The kernel's
  toy column within TSG3's bar, which must be absolute (M7). In exact arithmetic, the toy.
  - Off-grid, D against the toy is no worse than the instrument's trig against the toy: the worst relative net difference
    is `1.87e-6` in both cases, where the net cancels up to `8.7e2`-fold. D against platform trig: `2.7e-6`.
  - The draft's "entry D moves it by up to the record's `1.6e-9`" has no support. The `1.6e-9` is the record's
    dilated-against-toy rounding at its own points. D's movement at those points is unmeasured, and must stay unmeasured
    until G3 runs (M8).
- **On the new base, D is a choice, not a necessity.** `origin/kernel/s1x-build` has `$sx_acos` (`d0_modex.wat`), and L1
  has `l1_sin`/`l1_cos`. Keep D for the reasons above: fewer leaves, correctly rounded, the Kraus weights. Change the reason
  given (gap 4 says "no acos").

### (5) Base `kernel/ts-build` on `origin/kernel/s1x-build`'s tip: what breaks

1. **The tip moves.** It moved during this review, from `b3358aac` to `46be7fdb`. Lane R is mid-build (steps 1 to 3 of
   8); XR0 and XR0e have not run. Every s1x commit merged into ts-build changes the `kernel.wasm` lines of every
   `pins*.sha256`. TSG6's "every earlier tier's gate script in its recorded state" then names a state that is not fixed.
2. **The memory line conflicts.** s1x-build is at `(memory 525 525)`, asserted in `gatex.mjs`, `gater.mjs`, `gatel1.mjs`,
   `gate_s1x/xr4.sh` and the ten main-era scripts S1X already moved from 497 to 525. That is 15 files naming `525`: `gate`,
   `gate1r`, `gate2`, `gate3`, `gate3n`, `gate3p`, `gate4`, `gatel1`, `gatex`, `gater`, `xr4.sh`, `plants1r`, `plants4`,
   `plantsr`, `plantsx`. TS's `910` turns S1X's XR4 and XG4 red on ts-build unless those scripts change. Every later s1x
   commit then conflicts. The draft's "the ten scripts that name page 497 move to 910" is main's count, not the base's.
3. **The draft's text contradicts the ruling.** "TS is built on `origin/main`'s kernel (memory line 497 pages, WC not
   merged)". On s1x-build, pages 497 and 498 are unused, 499 to 524 are S1X's, and L2 and WC are absent.
4. **The translator cannot translate TS today** (M6). On s1x-build, `translate.mjs` refuses every load and store. Neither
   lane R's slot row nor the read-only table row is implemented yet (they are lane R's step 4). TS's step 7 waits on that
   commit, and TS's own table row is a third row.
5. **Name a fixed commit.** The freeze must name the s1x commit TS is based on, with the translator's digest at it. TS's
   lane steps then wait until S1X's XR0 and XR0e are green at a named commit.

### (6) Memory from page 525, 385 pages, `(memory 910 910)`: no overlap; the size is justified; the script count is wrong

**Every contracted region:**

| branch | tier | pages |
|---|---|---|
| main | L1 | up to 496 (`HEADL1 0x1F00000`, memory 497) |
| l2-build | L2 | 497 to 498 (`HEADL2 0x1F10000`, `0x20000`) |
| wc-build | WC | 499 to 508 (`HEADWC 0x1F30000`, memory 509) |
| s1x-build | lane M | 499 to 507 (`HEADX 0x1F30000`, memory 508) |
| s1x-build | lane R | 508 to 524 (`HEADR 0x1FC0000`, `0x110000`, memory 525) |

- `HEADTS = 0x20D0000` is page 525. The region `0x1810000` is 385 pages, ending at page 909. No overlap with any of
  them.
- (Not TS's problem, but the draft's "joining any of them needs no rebase" sits beside it: WC's page 508 is lane R's first
  page.)
- The layout adds up: `0x10000` of header and OUT plus three tables of `2^20 x 8` bytes.
- **The size.** FRAME-SIXTEEN-1's top rung `edges_tau(384)` has `384 (60^2 - 0.01^2)/2 = 691,199.98`, so 691,200
  frames. Three tables at exactly that size are 16,588,800 bytes: 254 pages plus one for the header. `MAXF = 2^20` is
  1.52 times the need, 385 pages. That is justified (a round cap, and the stake's largest table), but the draft should
  print this arithmetic and not leave it implicit.
- No reader of ONE-READ-1 needs more: floor 3's `edges_geo(512)` is about 4,450 frames.
- Pages 497 and 498 are unused on the s1x base, not 497 to 524.

---

## Must-fix (the freeze waits on each)

**M1. The shared path is undecided, and the referee has already chosen one without an amendment.**
Draft (section 0): "Kind 1 is the shared Bloch path (`one_read::bloch` around the `(A, B, X) <-> u` map, ONE-READ-1 section 5).
Kind 2 is the shared Kraus path (`one_read::kraus` on `N`)."
Replace, under (2b): "Kind 1 is the shared path of ONE-READ-1 amendment N (`one_read::apply_sector`, `8f96b5c4`,
`8e4779e5...`), which applies the read in `readop`'s operation order with `e = exp((-kappa) * w)` formed by the tier. Its state
bits equal kind 0's in every call (TSG1 pins both; a gate `kind1 == kind0` on every script point, EXACT, is by construction
and is labelled so). Kind 2 is `kraus(pauli_dot(n), e)` applied by `one_read::apply` on `N` as a `2 x 2` complex `CMat`."
Under (2a), replace with the round trip's text in M2, and add the per-row table of ruling (3) to section 11.

**M2. The round trip's arithmetic is unwritten** (needed under (2a); under (2b) kept for the comparison gate).
Draft (2.7): "The stake's section 5 maps `(A, B, X)` to `u = (X, 0, (A - B)/2)` and back around `one_read::bloch(n, e)` ... Their
operation order is `one_read.rs`'s, which is not written."
Replace: "`u = (X, +0.0, 0.5 * (A - B))`; `b = one_read::bloch(n, e)` with `n = (s2, +0.0, -c2)`; `u' = read_bloch(b, u)` (row
`i`: `((b[i][0] * u0) + (b[i][1] * u1)) + (b[i][2] * u2)`); `half = 0.5 * (A + B)` formed before the read;
`A' = half + u'_z`, `B' = half - u'_z`, `X' = u'_x`; `u'_y` is discarded (it is `+0` or `-0` when `n_y = 0`: `bloch`'s
`y`-coupling entries are exactly zero there). `bloch` builds `K0`, `K1` with `CMat::mul`, which **skips** a left factor equal to
`(±0, ±0)`; the kernel does the same skip, on the same test (`-0 == 0`). `kraus`'s generator checks use `max_diff`
(`powi(2)` as `x * x`, then `sqrt`, folded with `f64::max` from `+0`) at `1e-12`; where they would refuse, `bloch` panics, and the
kernel refuses the call. Kind 1 is refused at `t_odd != 0` (`u` has no `y` part to carry `Im X`)."
(`shared_read_bloch` in `one_read1_baryo.rs` at `8f96b5c4` is this arithmetic. Bind it by digest if it is the reference.)

**M3. G3 "through the shared path" and kind 3 are different dilations.**
Draft (section 11): "G3, G6 (c), section 8's excess | `ts_net(ER, RE)` at kinds 0, 1 and 3".
- Kind 3 is `dilated_read.rs`'s `read_unitary` (`cs I - i sn G`, every product formed).
- The shared path's dilation is `one_read::dilation`, which differs on three counts. Its form is
  `I - (1 - c)(A^2 (x) I) - i s (A (x) sigma_x)`, with `A^2 = A * A` from `CMat::mul` (zero skip). `c, s` come from
  `theta.cos()`, `theta.sin()`. The bath is traced by `one_read::reduce` (zero skip again).
- The referee's P1 already runs through `dilation`.

Replace with: "G3's dilated column runs on kind 4, `one_read::dilation` and `reduce` at `8f96b5c4`, with `(c, s)` by entry D in
kernel mode (`c = sqrt(0.5 * (1.0 + e))`, `s = sqrt(0.5 * (1.0 - e))`; `-(1.0 - c)` as written); kind 3, the record's own
dilation, is kept for TSG2 and TSG4 (iii)". Otherwise the lead rules that G3's dilation is the record's, and the stake
amendment says so.

**M4. The frozen crate does not compile as described, and it rests on a live crate being edited.**
Draft (section 1): "`holon-closure` as a path dependency on the live crate, with `frame.rs`'s digest checked at every gate run;
... The examples' private functions are reached through `src/x_sixteen.rs`, `src/x_words.rs` and `src/x_dilated.rs`: each holds
the bound line span of its example verbatim".
- The spans begin `use holon_baryo::two_sector::*;`. Inside the crate whose lib is `holon_baryo`, that path does not
  resolve in edition 2021 without `extern crate self as holon_baryo;`, which edits `lib.rs`.
- `use holon_closure::frame::washout_k;` in the span needs `holon_closure` as a normal dependency of the lib.
  `holon-baryo` has it as a dev-dependency only.

Replace: "Three frozen crates, lane R's form, each with its own `[workspace]` and listed in `exclude`:
(i) `frozen/two_sector1/baryo`, `[lib] name = "holon_baryo"`, `lib.rs`, `json.rs`, `walk.rs`, `two_sector.rs` verbatim, the five
examples verbatim, `holon_closure` as a dev-dependency on (ii);
(ii) `frozen/two_sector1/closure`, `[lib] name = "holon_closure"`, a `lib.rs` declaring only `frame` (and, once bound,
`held_reads`, `one_read`) with those module files verbatim at their commits;
(iii) `frozen/two_sector1/spans`, depending on (i) and (ii) under their lib names, whose `src/x_sixteen.rs`, `x_words.rs`,
`x_dilated.rs` hold the bound spans verbatim followed by `pub fn` wrappers. TSG2 (0) checks every module, example and span
against `git show <commit>:<path>`."

**M5. Section 3's base and memory text contradicts ruling (5).**
Draft: "**TS is built on `origin/main`'s kernel** (memory line 497 pages, WC not merged), as WC was; pages 497 to 524 are
unused in TS's build."
Replace: "TS is built on `origin/kernel/s1x-build` at `<commit named at freeze>` (memory `525` there). Pages 497 and 498 are
unused in TS's build; 499 to 524 are S1X's. The memory line becomes `(memory 910 910)`, and the scripts that assert `525` at
the base change to `910`: `gate.mjs`, `gate1r.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate3p.mjs`, `gate4.mjs`,
`gatel1.mjs`, `gatex.mjs`, `gater.mjs`, `gate_s1x/xr4.sh`, `plants1r.mjs`, `plants4.mjs`, `plantsr.mjs`, `plantsx.mjs` (the
list re-read at the named commit). S1X commits after the named one are merged into ts-build only at a TS step boundary, each
followed by TSG6." In TSG6, replace "the ten scripts that name page 497 move to 910" with "the scripts listed in section 3
move to 910".

**M6. The device lane cannot translate TS's leaves as specified.**
Draft (section 7): "with lane R's slot row ... for the kind 3 scratch and **one row added here**" (the table row).
- TS's leaves read the header (`p`, `kappa`, `s2`, `c2`, `kind`, flags) and write `OUT` at absolute offsets from
  `$HEADTS`.
- Lane R's slot row covers only `$SLOT + e` with `$SLOT` a parameter the leaf receives. Every other load and store is
  refused.
- `translate.mjs` at s1x-build's tip refuses every load and store today.
- The words schedule needs a popcount: `i32.popcnt` is not in the translator's table.

Replace: "Every TS leaf that touches the header, `OUT` or the kind 3 scratch takes `$SLOT` as an i32 parameter (on the
kernel, `$HEADTS`; on the device, `slot_base + walk_index x 0x800`), and addresses them as `$SLOT + e`. `SLOT_BYTES = 0x800`.
The table row takes the table's base as a second leaf parameter, `$TAB` (on the kernel `$HEADTS + 0x10000`, `+ 0x810000`,
`+ 0x1010000`; on the device the base of the walk's table set, `table_index` chosen by the hand-written launch). Its guard
compares `e` with `m` read from the launch's per-table length array, never from the slot. The popcount of `mask` is a loop of
`i32.and`, `i32.shr_u` and `i32.add` over 16 bits, no `i32.popcnt`. The lane's steps (13.7) start only after
`translate.mjs` carries the slot and table rows at a named s1x commit with XR0 green."

**M7. TSG3's relative bar on the dilated net will fail without a fault.**
Draft (TSG3): "Kind 3: within `1e-12 m` absolute, and the net per decay within `1.6e-8` relative where its platform value
exceeds `1e-12` in magnitude."
- Off-grid, entry D against platform trig exceeds `1.6e-8` relative at **23 of 40** points (worst `2.7e-6`).
- The cause is cancellation: `(|l| + |a|) / |l - a|` reaches `8.7e2`.
- The excess differs by at most `8.3e-18` per frame, so the absolute bar has room of 10^5.
- A red TSG3 is outcome (d).

Replace: "Kind 3: each sector's `excess` within `1e-12 m` absolute, and so the net per decay within `2e-12 m / decays`
absolute. The relative difference is printed and decides nothing."

**M8. TSG4 computes G3's own rows at staked points.**
Draft (TSG4 (iii)): "the kernel's dilated net against the kernel's toy net within `1.6e-8` relative"; (v): "A4
`|net| <= 2^-52 / decays`, and whether it is exactly `0.0` is printed".
- The 18 cases are `(K, p, kappa)` in `{(10, 0.5, 1), (30, 0.3, 3), (100, 0.15, 0.5)}` on the ladder 16 to 512. That is
  floor 3's grid.
- `1.6e-8` is G3's bar, and "exactly `0.0`" is G3's EXACT A4 row at `K = 2.8642`, floor 2's `K`.
- Under (2b) kind 0 *is* the shared path, so (v) is G3's A4 read, made before the campaign.

Replace (iii): "the toy column's 18 values on kind 0 to 11 figures (a reproduction of the record). The dilated column on the
kernel is not compared with the toy here. G3 does that. TSG3 compares kind 3 kernel against platform at the script's
off-grid points only." Replace (v): "A5's two values within `1e-6` relative (a reproduction). A4 is not computed on the kernel
here. The flat and reversed `edges_tau(8)` tables of section 6 carry the row off the grid, and their nets are pinned."
If the lead rules that reproducing a banked record at its own point is not a read, say that in one sentence in section 6. The
draft's "TSG2 and TSG4 read the banked records, which are not reads" is true of TSG2 (platform), not of kernel numbers no
record holds.

**M9. TP2's named gate stays green.**
Draft: "TP2 | kernel: `X` decayed by `E1` in place of `E2` | TSG1, TSG4 (i) | every walk with `washout = 1` once `X != 0`".
At `p = 0.5`, `c2 = 0`, so the read adds `f x 0 = ±0` to `X`, and `X` starts at `+0`. `X` is `±0` throughout TSG4 (i), (ii) and
(v), and `E1` against `E2` changes no bit there.
Replace: "TP2 | ... | TSG1, TSG4 (iv) | every walk with `washout = 1`, `read = 1` and `p != 0.5` (at `p = 0.5` `X` stays `±0`)".

**M10. A refused `ts_frames` leaves a stale `frames_ok`.**
Draft: "**A refused call** changes nothing but `refusals` (`+1`)".
A host that rewrites the tables, then calls `ts_frames` and is refused (an `H` entry NaN, say), still has `frames_ok = 1` from
the earlier success. The next walk runs on the refused tables and can return NaN, against "It never returns a NaN".
Replace: "A refused call changes nothing but `refusals` (`+1`), except that a refused `ts_frames` also sets `frames_ok = 0` and
clears both `OUT` records (the host may have changed the tables it declared), and a refused `ts_params` sets `params_ok = 0`."
Add to the refuse script: "a valid `ts_frames`, an `H` entry set NaN, a refused `ts_frames`, then `ts_sector(2)`: refused."

---

## Should-fix

**S1. Entry D's reason and size** (gap 4 and TSG4 (iii)).
"The kernel's dilated column then differs from the record's by up to its `1.6e-9`" becomes: "Entry D's `cs`, `sn` are within
one ulp of the instrument's at every width (10^6 off-grid widths: 19 % and 24 % differ, never by two). They are the shared
path's Kraus weights bit for bit. Their effect on the net at the record's points is not measured before G3."

**S2. The memory arithmetic, printed** (section 3).
Add: "`edges_tau(384)` has 691,200 frames; three tables at that size need 254 pages, and `MAXF = 2^20` (1.52 times) needs
384, plus one for header, `OUT` and scratch."

**S3. Plants for the gates that have none.**
TSG3, TSG2 (b), TSG6's "every earlier gate script in its recorded state" and TSG5's antisymmetry row have no plant.
- Add "TP20 | referee kernel mode: entry D's `sn` from `sqrt(0.5 * (1.0 + e))` | TSG3 | kind 3 at every frame with `e < 1`".
  It moves the dilated excess far beyond `1e-12 m`.
- Add "TP21 | the referee's TSG2 (b) printer: one format width changed | TSG2 (b) | the changed line".

**S4. Rows that hold by construction, labelled.**
TSG5's "same order in both sectors gives `net` exactly `+0` or `-0`" and "`net(lo, ao) + net(ao, lo) == 0`" hold whenever
the function is deterministic: `x/d + (-x)/d = 0` in IEEE. Say: "these two rows cannot fail without nondeterminism; they are
kept as the identity rows ONE-READ-1 names, not as tests".

**S5. TABLE 0 (b)'s second line.**
TSG2 (b) asks the referee for "TABLE 0's `(b)` lines". The second line (`order {:.5}, |net(16)|/|net(512)|`) needs
`bias_scan`, which no section binds or reimplements. Replace with "TABLE 0's first `(b)` line (`net per decay at n = 16 ...
512`) at the three banked points". Or bind `bias_scan` and add it to the referee.

**S6. The platform libm.**
`f64::exp`, `acos`, `cos`, `sin`, `ln` come from the host's libm, which no digest covers. Add to TSG2 (0): "the record names
the glibc version (`ldd --version`) beside the toolchain".

**S7. P8 needs no plant copy on TS.**
The referee's P8 is `apply_sector(y, 1.0, 0.0, e)`. `ts_params(0.5, ...)` forms `s2 = 2.0 * sqrt(0.25) = 1.0` and
`c2 = 0.0`, the same bits. Replace section 11's P8 line with "the host runs the `p = 1` row with `p = 0.5`'s axis
(`ts_params(0.5, ...)`), whose `s2`, `c2` are P8's bits".

**S8. Cross-references.**
- "witness: no_change_no_matter (... see section 13 gap 3)": the gaps are section 14.
- "The scheduler's timeout ... (section 12)": the scheduler is section 13.
- Section 13 step 6, "once `one_read.rs` is bound": under M1 it is bound at freeze.

**S9. The stale record of gap 5.**
"`origin/kernel/s1x-build` (`b3358aac`)" is now `46be7fdb`. Replace with the commit named at freeze.

---

## Builder gaps (each a decision a builder would otherwise make alone)

1. **Ranges.** "`j` is not in `0..3`, `b` not in `0..1`" reads as exclusive in Rust, but `j = 3` and `b = 1` are valid
   (TSG5 uses `ts_sixteen(3, 1)`). Write "`j` not in `[0, 3]`, `b` not in `[0, 1]`".
2. **`src`, `rdt`, `inj` outside `ts_sector`/`ts_net`.** Are `OUT0`'s `src`, `rdt`, `inj` slots written or left `+0` by
   `ts_sixteen`, `ts_word` and kind 3? They are pinned. Proposed: "written `+0`; only `ts_sector` and `ts_net` at kind 0 form
   them."
3. **`ts_net`'s `OUT1`.** Are its `net` and `total` slots `+0`? Proposed: yes.
4. **The table file.** Is "`m`, `decays`, then `OM`, `SV`, `H`" with `m` an f64 or a u64? Proposed: `m` as little-endian
   u64, then f64s.
5. **The device's table set.** How a walk names its table (a `table_index` in the launch record), and where the guard's `m`
   comes from (M6).
6. **Overflow.** A finite `SV` large enough to overflow gives `±inf` or `inf - inf = NaN`. Proposed: `ts_frames` refuses
   `|SV[k]| > 1e300`, or the "never NaN" sentence is scoped to the scripts' tables.
7. **TSG0's tables are read-only.** "`2^22` loads and stores over the whole scratch slot and the tables" should read
   "loads over the tables, stores refused".
8. **TABLE 0's block in the markdown.** Name its first and last lines, so TSG2 (0)'s byte comparison has edges.
9. **Kind 2's state.** A complex `2 x 2` `N` in the kind 3 layout. `apply` adds `K0 N K0^dag` and `K1 N K1^dag` in that
   order, each `mul` with the zero skip. Is `n10` overwritten by `c(n01)` after the travel, as in kind 3? Proposed: yes.
10. **Kind 4 scratch** (if M3 is taken): `A`, `A^2`, `U`, `U^dag`, the `4 x 4` products, at offsets after `DU`, within
    `SLOT_BYTES`.
11. **P10's order.** The referee forms `((-kap) * (1.0 + ((ramp * j) / 3.0))) * w`. The draft's host value `kappa' =
    kappa * (1.0 + ((0.2 * f64(j)) / 3.0))` then `(-kappa') * w` gives the same bits, since negation commutes exactly
    with multiplication. State it, and that the reference trace `(3, 0)` takes `j = 3`'s multiplier, as the referee's
    `trace16` does.
12. **The `bound/` list** (gap 8). Under M4 it includes `holon-closure/Cargo.toml`, `lib.rs` at the bound commit,
    `engine/Cargo.lock` and both toolchain files. Write it out at freeze.

---

## Verified as written (no change)

- **Digests.** All twenty digests of section 1 (sources, build files, `97_atom4.wat`, `atom4.rs`, the five records) match
  `git show 9d2bfc20:<path> | sha256sum`. Every "last change" commit matches `git log -1 9d2bfc20 -- <path>`, except
  `json.rs` (blank in the draft; it is `985418c6`). Every named commit is an ancestor of `origin/main`.
- **TABLE 0's provenance.** Between `7cd0252c` and `9d2bfc20`, `walk.rs` is unchanged and `two_sector.rs` has no removed
  code line. `two_sector_walk.rs` changed only in its doc header and other tables' bodies. `lib.rs` lost `walk_score`;
  Cargo.toml and Cargo.lock changed: the build differs, the bound functions do not.
- **Operation order, traced line by line.**
  - `evolve`: `(eq + ((A - eq) * E1)) + SV`, `X * E2` with `E2 = exp((-0.5) * om)`, `src`, `inj` from `+0`.
  - `readop`: `c = ((0.5 * s2) * (A - B)) + (c2 * X)`, `f = (e - 1) * c`, `y[j] += f * vec3[j]`,
    `rdt += (A + B) - tr0`, `inj += f * s2`.
  - Both `trace` closures: the same read; sixteen's `width` fold and `at = min(j, q)` logic; words' set-bit mean divided
    by `len as f64`.
  - The dilated step: `read_unitary`'s `(s2 / nrm, (-c2) / nrm, t_odd / nrm)`, the `i, j, k, l` nest, `id.a((0, -sn).m(g))`.
  - `apply`'s `mm(mm(U, rho), dag(U))` and bath trace; the travel's two `E2`s; `conj(dag(U))` and `maxdiff`.
  - All match sections 2.2 to 2.6.
- **Instrument-order identities hold.** `Order` is `Sym, RE, ER` (0, 1, 2). `ts_word(0b1) == ts_sector(ER)` holds bit for
  bit (`-0.0 + H[k] = H[k]`, then `/ 1.0`). `ts_sixteen(0, 0) == ts_sixteen(3, 1)` holds on kind 0 for the reason given.
- **Exp domain.** Every `exp` argument is `<= 0` and finite, and `$a_exp(-0.0) = 1.0`.
- **Plants.** TP1, TP3 to TP8, TP10 to TP19 land on their named gates as stated. TP5 and TP18 depend on three-term sums
  rounding differently somewhere along a walk, which is near certain over the script's frames.
- **Translator.** The device text's `maxdiff` comparison form is required (the translator refuses `f64.max`), and it equals
  `f64::max` on these operands.
