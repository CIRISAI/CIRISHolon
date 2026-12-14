# Blind review: SPEC_WC amendment 2 (draft of 2026-12-07), a read kind and kind 1's host-written matrix

Reviewed: `.claude/drafts/wc_amend2/SPEC_WC_AMEND2_DRAFT.md`, against `SPEC_WC.md`, `SPEC_WC_AMEND1.md`, `SPEC_WC_AMEND1_BIND.md`,
`src/c0_words.wat`, `wc.cu` and `wcgpu.rs` on `origin/kernel/wc-build` (`4acaf9c7`); amendment 1's review; `SPEC_TS.md` and its
review on `origin/kernel/ts-build`; `one_read.rs` (blob `b2884909…`, the same at `8f96b5c4` and at the head of
`origin/omega/one-read1-run`), `held_reads.rs` (`read_vec`, `read_matrix`), `one_read1.rs` (`Form`, `origin_map`),
`REFEREE_G1_G5.md`, `amend2_origin.txt`; ONE-READ-1 amendment 1 on `origin/main` and the draft of its amendment 2
(`.claude/drafts/one_read/ONE_READ1_AMEND2.md`).

**Scratch** (Node, this directory; nothing in the repository touched, nothing on a GPU):
`bloch_port.mjs` (a line-for-line port of `bloch`, `kraus`, `read_bloch`, `read_vec`; JavaScript has no fused multiply-add, and
`+ - * / sqrt` are correctly rounded, so the port's bits from given `(n, e)` bits are `bloch`'s), `exact.mjs` (exact rationals from
f64 bits), `zeros.mjs`, `scan.mjs`, `kcheck.mjs`, `kscan.mjs`, `wb3.mjs`, `wb3_cols.mjs`, `moving.mjs`, `origin1000.mjs`,
`origin1000_script.mjs`, `corner0.mjs`, `p4p9.mjs`.
**Stand-ins:** V8's `Math.sin`, `cos`, `exp` for glibc, `l1_sincos` and `$a_exp`. The port reproduces `amend2_origin.txt`'s kind 1
`K` to every printed figure at the four points checked (60° is the record's own banked line, read from the file, not computed here;
computed: 7°/3, 22°/5, 89.5°/5: `3.0951e-16`, `2.1050e-16`, `2.5821e-16`).
**Off the grid, every point:** axes `7, 22, 37, 52, 67, 83, 89.5` and sweeps (`0.2237 k`, `0.5 + 0.2963 k`, `0.37 + 0.4471 k`,
`0.61 + 0.8911 k`, `1.3 + 2.211 i`, and 400 uniform draws in `(0.5°, 89.5°)`), each filtered against `{15, 30, 45, 60, 75, 90}`;
widths `h` in `{1.5, 3, 3.3, 3.7, 5, 5.9, 6}/512`, uniform draws in `(1, 6)/512` filtered against `{1, 2, 4}/512`, and `h = 0.02` (the
held script's) at off-grid axes only; `T = 256`. No number was computed at a ONE-READ-1 staked point.

## What checks out

1. **Kind 0 is byte-identical as written (item 1).** `@104` and `@108` are `0x68 .. 0x6F`, inside the free `0x40 .. 0xFF`, after
   amendment 1's last field (`@100 + 4 = 0x68`), 4-aligned. `BM0` at `0x91C00` starts where MTAB ends (`0x8DC00 + 0x4000`), `BM1`
   ends at `0x91C90`, 8-aligned, below `0xA0000`; no page is added. Nothing in the frozen fragment or amendment 1 writes or reads
   `0x68 .. 0x6F`, so widening `wc_init`'s zero range from `0x67` to `0x6F` changes no byte any earlier pin sees, and amendment 1's
   state digest (header `0 .. 0x67`) is unchanged. In kind 0 `bcount` is always `0` (every `wc_bmat` is refused there), so any later
   store of `0` to it (M1 below) is byte-neutral too. `wc_kind(0)` inserted after `wc_init` is an accepted call: no refusal count
   moves. No frozen refusal changes; kind 0's `wc_beat` gains none.
2. **`B`'s bits and shape (item 2).** Over 104,400 matrices (400 off-grid axes times every width of the `T = 256` schedule, `e = 1`,
   and six fixed widths): no entry above `1.0` in magnitude (the largest is `1.0` exactly, only at `e = 1.0`, where `bloch` returns
   `I` in every bit), no `-0.0` anywhere, and `B[i][j]` equals `B[j][i]` in bits. So `wc_bmat`'s `abs(x) > 1.0` refusal never refuses a
   matrix the referee writes at these points, and the middle row and column are `+0.0`.
3. **The application order** is `read_bloch`'s: Rust's `a + b + c` is `(a + b) + c`, and the kernel's text is the same.
4. **WB2's column identity holds, by construction, as labelled.** At NODES45 state 0 with mask `{0}`, the segment turns are by
   `(1.0, +0.0)` and exact, the product on `e_j` sums one entry with `+0.0`s, and the pump at `a = 0` returns each entry unchanged
   (all entries are `>= +0.0` at these axes; with `n2 < 0` the `-0.0` products add to `+0.0` and the entry is again unchanged).
5. **The slot rule** matches the frozen `select`: `ht1` is read only where `carrier = 1` and `i` is odd; carrier 3 has `b = 0`.
6. **WB3's bar is far from failing without a fault, on the scripts it covers.** Held script (HALF16 every 8th state, CORNERS-like
   masks `{0}` and `{0, 5, 10}`, 4,100 beats, seven script axes; then 47 off-grid axes on every 64th state): the largest kind 1
   against kind 0 entry is at most `3.6 %` of the bar at its beat (worst `870 u` at beat 4,100 against a bar of `11,085 u r`).
   Columns (24,000 one-beat columns, 400 off-grid `(axis, h)` points, random momenta): worst `3 u` against `55.4 u`. One
   application on random unit vectors: worst `3 u` between the two kinds, so `E = 32 u` covers the read with room.
7. **The `K` bars against the derivation (item 4).** Kind 0 over 1,035 off-grid `(axis, h)` points at the origin: `K` at most
   `0.387` of `6 u`; kind 1 at most `2.97 u` (`0.023` of `129 u`). The kept eigenvalue is positive at 514 of the 1,035 in kind 0 and
   313 in kind 1: there `slowest_rate` returns its bracket's end (`1.556e-60`), and only `K` reads the row. A2-P1 (shrink by
   `2^-48`) lands at least `10.15` times `6 u`. `6 u` and `129 u` agree with the stake's draft amendment 2.
8. **No script sits on a ONE-READ-1 point.** Every new script is at the seven off-grid axes; widths `3/512`, `5/512` (`delta = 1.5 h`)
   and `h = 0.02` are off floor 5's grid; the moving script is at `22°`, `67°`. WB0 reruns WA3's `60°` reproduction in kind 0 only, which
   amendment 1 allows. No kind 1 number is formed at `60°`.
9. **The lane** already launches one beat per launch (`wcgpu.rs`), so "a beat is one launch" needs no change of structure.

## Must-fix

**M1. Stale slots are read, not refused.** Section 3 resets `bcount` only at `wc_kind` and after a moving beat. After a kind 1
stationary run, `wc_axis` (new `n`), `wc_params` (new `h`, new mode, `t <- 0`), `wc_wscale` (new moving width) or `wc_carrier`
(`t <- 0`) leaves `bcount >= 9`, so the next beat reads a `B` formed for another axis, width or beat, with no refusal. The worst
case: 18 entries written for a stationary run, then `wc_params(…, 1, T)`; the first moving beat passes `bcount = 18` with two
stationary matrices.
Replace "`wc_kind(k i32) -> i32` | `rkind <- k`; `bcount <- 0`" by the same row, and add under the table:
"**Every accepted `wc_axis`, `wc_params`, `wc_wscale`, `wc_carrier` and `wc_init` also sets `bcount <- 0`**, so `B` must be
rewritten after any change of `n`, `h`, `s`, the mode or `t`. In kind 0 `bcount` is already `0`, so this store changes no byte any
earlier pin reads (WB0)."
Add to the refuse script: "kind 1 stationary, 9 entries written, `wc_axis` to another script axis, `wc_beat(1)`: refused; the same
after `wc_params`, `wc_wscale(1.3)` (moving) and `wc_carrier(1)`." Add plant **WB-P10** "`wc_params` not resetting `bcount`" →
WB1 (refuse).

**M2. WA4 (iii) "read in both kinds" fails in kind 1 with no fault.** Amendment 1's origin row has two clauses: the rate at most
`1e-15` in magnitude, and FLAV after 1,000 beats within `1e-14` of `n`.
- *The FLAV clause.* Kind 0 holds `n` in every bit at these axes (`read_vec` at `f = n` is exact when the f64 dot is `1`). Kind 1
  does not: `B n` differs from `n` by a few `u`, the same way every beat, so the error grows linearly. After 1,000 kind 1 beats
  (state 0, `a = 0`) the largest `|f - n|` is above `1e-14` at **10 of the 14 script points** (`2.22e-13` at `7°` and `83°`,
  `h = 3/512`; `1.27e-13` at `67°`; `1.11e-13` at `89.5°`), and at 698 of 1,535 off-grid points.
- *The rate clause.* The derived bound for kind 1 is `128.1 u = 1.42e-14` (the stake's draft, section 1). `1e-15 = 9 u` sits below
  it. Measured off the grid: at most `2.97 u`, so it does not fail in practice, but it is a bar below the arithmetic, the fault of the
  sibling gate.
Replace "**WA4 (iii), amendment 1's origin row, read in both kinds:** beside `slowest_rate`, `K = …` at most `6 u` in kind 0 and
`129 u` in kind 1" by:
"**WA4 (iii), the origin.** Kind 0: amendment 1's row as frozen (`|Gamma| <= 1e-15`, FLAV after 1,000 beats within `1e-14` of `n`),
and beside it `K <= 6 u`. Kind 1: `K <= 129 u` and `|Gamma| <= 129 u` (the same derivation; `Gamma` is reported where `mu > 0`).
The FLAV clause is not read in kind 1: `B n` is not `n` in bits, so kind 1 drifts linearly from `n`, up to `2.2e-13` after 1,000
beats off the grid (review M2); a derived bar for it would be `1000 sqrt 3 E = 6.2e-12`, which tests nothing the columns do not."
Add "WA4 (iii) red in either kind" to section 8's (d).

**M3. WB-P9 does not show what `K` adds.** The shrink lowers the kept eigenvalue by `2^-48`; `mu` is then `-3.50e-15` to
`-3.65e-15` at every script point, and `slowest_rate` alone reads `7.00e-15` to `7.30e-15`, 7 times `1e-15`. The gate goes red
with `K` dropped. The blind side `K` is added for is `mu > 0`. Growing the kept term by `2^-48` gives `mu = +3.45e-15` to `+3.62e-15`:
`slowest_rate` returns `1.556e-60` (green), and `K` reads `10.36` to `10.87` times `6 u` (red).
Replace the WB-P9 row by two:
"| WB-P9a | the kept term of kind 0's read shrunk by `2^-48` (ONE-READ-1's A2-P1): `n_q (d (1.0 - 2^-48))` | WA4 (iii), through `K`
and through `Gamma` | NODES45 state 0 at every script axis and width |
| WB-P9b | the same term grown by `2^-48`: `n_q (d (1.0 + 2^-48))` | WA4 (iii) through `K` (`10.36` to `10.87` times `6 u`); the `Gamma`
row stays green (`slowest_rate` returns `1.556e-60`), and the run records that it did | the same |"
"WB-P9" in section 8 becomes "WB-P9a, WB-P9b".

**M4. Kind 1's `K` row has no plant, and its bar cannot see a `2^-48` shift.** A kept-eigenvalue shift of `2^-48` in kind 1 gives
`K = 7.1e-15`, `0.496` of `129 u`. The stake's draft names A1-P3 (the width off by `1e-9`) as kind 1's plant, but at the origin a
width change leaves the kept eigenvalue at `1` (`n` is the eigenvector of `B` for every `e`), so A1-P3 does not reach the row.
Add: "| WB-P11 | the host's `B` for the columns script multiplied by `(1.0 + 2^-45)` entry by entry (every entry stays below `1.0`
at these widths; the largest is `0.99999956` at `89.5°`, `h = 3/512`) | WA4 (iii) kind 1 through `K` (`mu = +2.8e-14`,
`K = 5.7e-14`, `3.97` times `129 u`; `slowest_rate` reads its bracket end) | NODES45 state 0 at every script axis and width |".
Separately for the stake's lead (no change asked here): `129 u` comes from `E = 32 u` per entry. From `bloch`'s own `5.1 u` per entry
the same derivation gives `K <= 2 (2 x 5.1 u + 6 beta u) ~ 20.5 u`; a `21 u` bar would convict A2-P1's `2^-48` in kind 1 at `3.0`
times.

**M5. The moving mode in kind 1 has no gate outside the shared text.** WB3 reads the held and columns scripts only. In the moving
mode the slot rule and the per-beat schedule (`BM0 = bloch(n, e(ht(t)))`, `BM1 = bloch(n, e(ht1(t)))`) are checked only by WB1, which
compares a kernel and a referee written from the same sentence: a shared misreading (both slots one beat late, `b = 0` reading
`BM1`) passes WB1, WB2 and WB3. TS's kind 1 has TSG2 against an independent walk; WC's has nothing.
Measured off the grid (HALF16 every 16th state, `p` in `{0, 5, 10, 15}`, `T = 256`, axes `22`, `67`, `11.3`, `41.7`, `79.9`): kind 1
against kind 0 at most `41 u` after 256 beats, `2.9e-3` of `sqrt 3 E T = 14,185 u`. A host one beat late moves FLAV by `1.06e-3`
to `3.51e-3`, `7e8` to `2.2e9` times that bar.
Replace WB3's first sentence by "**WB3 kind 1 against kind 0**, platform mode, the held, moving and columns scripts." and add after
"Columns: every entry within `sqrt 3 E`": "Moving (no pump, one read per state): after `N` beats, every FLAV entry within
`sqrt 3 E' N`." (with `E'` from S1). Add "WB3 (moving)" to WB-P2's "must turn red" and land WB-P2 on the referee and the kernel
together, so that WB1 cannot be the only gate that sees it.

## Should-fix

**S1. WB3's derivation omits the other steps' rounding on two trajectories that differ.** "every other step is the same bits in
both kinds" is true before the first read and false after it: from then on the turns, the pump and the dot act on different inputs,
and each trajectory rounds on its own. The exact maps are non-expansive; the computed ones add their rounding. Per beat, each
`rotate_z` adds at most about `3 u` per component to each trajectory, and the pump about `2 u`, so the difference gains up to
`6 u (r + 1) + 4 u` per component per beat beside the reads' `E r`. Also, "one application of either kind moves … by at most `E`"
reads as each kind against the exact read, which would make the per-read difference `2 E`; amendment 1 means `E` bounds the
difference. Replace the bar sentence by:
"One application of kind 1 and one of kind 0, on the same unit-bounded vector, differ by at most `E = 32 u` per component
(measured off the grid: `3 u`). The exact turns, read and pump are non-expansive in the Euclidean norm; the computed ones add their
own rounding on each trajectory, at most `3 u` per component per turn and `2 u` per pump. So per beat the difference grows by at most
`sqrt 3 E'_r`, `E'_r = E r + (6 r + 10) u`, and after `N_on` beats with the pump on and `N_off` with it off,
`|f_1 - f_0|_2 <= sqrt 3 E'_r (min(N_on, 1/a) + N_off)`." The measured worst (`3.6 %` of the draft's bar) is below either.
The same sentence stands in ONE-READ-1 amendment 1 (`2b`, "Every other step of each walk is the same bits in both forms") and in the
stake's draft amendment 2, section 2; tell the stake's lead.

**S2. The free corner in kind 1.** CORNERS states 0 and 1 (`c = 0`, every turn exact) read `B n`, which is not `n`: over 107
off-grid axes with the held script, `|rho - 1|` reaches `1.72e-14` and is above WCG5's `1e-14` at 27 of them. Add: "In kind 1 WCG4
holds by construction (both sectors read `BM0` in the stationary mode) and is read; WCG5 is a kind 0 gate and is not read in kind
1." The stake's draft amendment 2, section 3, reads G5's CORNERS rows "from WC's runs"; say there that those runs are kind 0.

**S3. Rows that hold by construction, labelled.** The "matrices" pins from the kernel are the host's own bytes read back: the kernel
never forms `B`. Label WB1's matrices pins and WB2 (both parts) as holding by construction; the weight is on WB1's FLAV pins, WB3
and the `K` rows. Add one cheap EXACT host check that does carry weight: in the moving script, `BM1` written before beat `t` equals
`BM0` written before beat `t + 1` in every bit for `t < T - 1` (CORNERS), and `BM1` before beat `T - 1` is `I`.

**S4. Behaviours stated that no script reaches** (amendment 1's M6 again).
- The width scale in kind 1: section 1 includes `s` in `ht`, but every kind 1 script is at `s = 1.0`. Either add "moving, kind 1:
  CORNERS at `37°`, mask `{0}`, `s = 1.3`, 256 beats, pinned in full" or write "kind 1 is certified at `s = 1` only".
- `wc_init` clearing `rkind`: no script runs a kind 0 beat after a kind 1 run and a `wc_init`. Add "kind 1, 18 entries, `wc_init`,
  the record's axes script for 10 beats: equal to its kind 0 pin" and plant **WB-P12** "`wc_init` zeroing only `0x0 .. 0x67`" → WB1.
- `bcount` after a refused `wc_bmat`: say it is unchanged, and pin it in the refuse script (the extended digest covers it).

**S5. Section 8 names neither WA4 (iii) nor the new plants.** (d) should read: "Any of WB0 to WB3, WB5 or WA4 (iii) in either kind
red, or a plant of WB-P1 to WB-P6, WB-P8 to WB-P12 missed."

**S6. The stake's amendment is cited as committed.** `conformance/omega/ONE_READ1_AMEND2.md` is a draft. Name its commit on main in
the frozen text, and commit it before this amendment. Where the two disagree today:
- `Gamma`'s bar: the stake holds `|Gamma|` to `6 u` (kind 0) and `129 u` (kind 1); this draft keeps amendment 1's `1e-15` for both.
  M2's replacement uses the stake's bar in kind 1 and keeps `1e-15` in kind 0 (the stake's `6 u` is tighter; either is derived; pick
  one and write it in both documents).
- The FLAV-after-1,000-beats clause is WC's only; the stake does not read it. M2 confines it to kind 0.
- The stake's kind 0 derivation is stated "for `h <= 4/512`", but both documents' scripts use `h = 5/512`. There the bound is
  `(5 + beta + 12 beta) u = 5.13 u`, still under `6 u`; write "for `h <= 5/512`".
- The stake's plant list for the kind 1 rows (A1-P3) does not reach the origin row (M4).

**S7. A refused `wc_beat` returns `0.0`, as does an accepted pump-off beat.** With `a = 0`, `f + 0 (n - f)` is `f`, so `aft = bef`
and the return is `+0.0`. Write: "A refused `wc_beat` is told from an accepted one by `refusals` and `t`, never by its return."

## Gaps a builder would face

- **B1. Where `K` is computed, and how.** Name the file (the Rust gate beside `words_nodes.rs`'s `slowest_rate`, or `gatewca.mjs`)
  and the double-double: products by Dekker's split (`0x1p27 + 1`), no fused multiply-add, `n . n` in double-double, the quotient
  rounded once. The value is the same in f64 at these sizes (terms near `1e-3`, result near `1e-16`, error near `1e-19`), so name
  the order rather than the precision.
- **B2. The order inside `wc_kind` and `wc_bmat`.** `wc_kind`: refusal check, then `rkind`, then `bcount <- 0`. `wc_bmat`: the store,
  then `bcount += 1`. A refused call changes neither.
- **B3. The host's call order in kind 1.** `wc_init`, `wc_axis`, `wc_carrier`, `wc_params`, `wc_reads`, `wc_kind(1)`, then the
  entries. With M1 any later `wc_axis`, `wc_params`, `wc_wscale` or `wc_carrier` requires them again.
- **B4. Moving beats at `t >= T`.** Kind 0's `ht` for `b = 0` is `(2/T)(1.5 - t/T)`, not `0`, past the end, and is negative past
  `1.5 T`, where `e > 1`, `bloch` panics and `wc_bmat` refuses. Write "kind 1 moving scripts end at `t = T`; the host writes no matrix
  for `t >= T`," or define the past-the-end rule for `BM0`.
- **B5. The width bits.** Stationary: `e` is the referee's kernel-mode `exp` of `f64.neg(h)` (S4's `atom4`), equal to the WCE entry
  of every state; platform mode, Rust's `(-h).exp()`. Moving: `ht <- s * ht` first, then `exp(-ht)`; past the end `ht1 = 0.0` and
  `exp(-0.0)`, which is `1.0` on both, so `bloch(n, 1.0) = I` in every bit (checked). Say "`$a_exp(-0.0)` is `1.0`" or use the
  computed value, not a literal.
- **B6. The refuse digest.** Extend it to `BM0` and `BM1` (144 bytes) as well as header `0 .. 0x6F`, so a write that should have been
  refused and a stale slot both show.
- **B7. The lane's arguments.** Name the order: `rkind` (int), then `BM0[0..9]`, `BM1[0..9]` (double), after `ht1`; or one device
  buffer of 18 doubles copied before each launch. Say the host passes all 18 in the stationary mode too (slot 1 unread), and that
  the lane's refusals and `bcount` are host logic mirrored from the kernel, pinned by WB4's refuse script. Nothing is untranslatable.
- **B8. Files and stages.** `pinwc.rs` stage `"a2"` writes `bmats_a2.json` with kernel-mode and platform-mode lists keyed by
  `(axis, h)` and, for the moving script, by `(axis, t)`; `gatewcb.mjs` imports `wclib.mjs`; `pinswcb.json`, `pinswcb.sha256`.
  Name whether `gatewca.mjs` is run unedited in WB0 against `pinswca.json` (the draft says so; keep it).
- **B9. Signed zeros on the wire.** `wc_bmat` stores the argument's bits, `-0.0` included; the pins record the sign. None occurs at the
  script points ("What checks out", item 2), so this is a rule, not a case.
- **B10. Which pinned beats WB3 reads in the moving script:** beats 1, 2, 10, 100, 256, with `N` the beat count.

## Summary of numbers (all off the grid, Node, V8 libm as stand-in)

| check | result |
|---|---|
| `B` entries above `1.0` / `-0.0` / asymmetric, 104,400 matrices | 0 / 0 / 0 |
| WB3 held, worst fraction of the draft's bar | `3.6 %` |
| WB3 columns, worst entry | `3 u` against `55.4 u` |
| moving, kind 1 against kind 0 after 256 beats | `<= 41 u` (`2.9e-3` of `sqrt 3 E T`) |
| moving, host one beat late | `1.06e-3` to `3.51e-3` absolute |
| kind 1, FLAV after 1,000 origin beats above `1e-14` | 10 of 14 script points; 698 of 1,535 off-grid |
| kind 1, CORNERS free corner `|rho - 1|` above `1e-14` | 27 of 107 axes (worst `1.72e-14`) |
| `K` kind 0 / kind 1, 1,035 points | `<= 0.387` of `6 u` / `<= 2.97 u` |
| kept eigenvalue positive (Gamma reads `1.556e-60`) | kind 0: 514 of 1,035; kind 1: 313 |
| WB-P9 shrink: `Gamma` alone | `7.00e-15` to `7.30e-15`, red without `K` |
| WB-P9 grow: `K` | `10.36` to `10.87` times `6 u`; `Gamma` green |
| kind 1 shift `2^-48`: `K` | `0.496` of `129 u` (invisible) |
