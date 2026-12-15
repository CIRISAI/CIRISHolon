# RIPPLES-EPOCH note: the sky keeps the last move's write

Campaign 117. Written 2026-12-14 on `omega/ripples-epoch`, on the research lead's word ("please just get it done, no more
moving goalposts"). The algebra is `lean/CIRISHolon/RipplesEpoch.lean` (11 theorems, zero errors, no `sorry`, no `axiom`; a copy
with `epoch_window`'s lower edge set to `42860` and the namespace renamed fails the checker, exit 1).
No new run: the cycle's numbers are PLACE-MOVE-1's answered tables (`conformance/unify/PLACE_MOVE1_RESULTS.md`,
`place_move1_run/logs/CYCLE_CHECK.txt`).

**The finding.** Every move of the read's place is a change with `c = 0`, and a change with `c = 0` takes every older
record's share to zero at its first read. So the record the sky keeps is the write of the **last** move of the place,
whatever stood before it (`kept_is_last`), and that write is whole only if no move follows it before frame `3 t`
(`whole_before_next`). The measured `2.099e-9` puts that last move at **`t = 4.280e4` frames, `42660 < t < 42960`**
(`epoch_window`), a horizon of `6.383e10` nats where the write is whole. A steady place keeps no whole record: with moves
one gap apart from the start, every write is overwritten before it is whole (`steady_never_whole`). So the epoch is the
frame at which the place stops moving, and the gap after the last move is at least `2 t = 8.56e4` frames: the hand at
that epoch is at most **`nu / (2 t) = 5.99e-6`**, `X_0 / 3572` (`hand_at_epoch_number`, `eps < 6.02e-6`).

**The statement that fails.** "The place stops moving at frame `4.28e4`" has no theorem or run on the record. The record
holds the hand steady at `X_0 = 0.0214`, where the place moves every `24` frames and cycles (8 moves in 64 beats,
class 0 back at beats 23 and 47); at that gap every write after frame `12` is overwritten before it is whole
(`x0_gap_short`). Nothing on the record ends a super-horizon scale's rewriting before its re-entry (`cone_frames`;
`RIPPLES_SIZE2_NOTE.md` section 2, frame `4.05e53`); with the place moving to re-entry the last write gives `2.3e-107`.
What sets the frame where the hand falls below `5.99e-6` is campaign 44's and 133's (the hand's size), with 117.

The record's one turn that ends at a stated frame is RIPPLES-2's turned history (`RIPPLES2_STAKE.md`, "The reach of a
turned history", item 4): it ends at `M = ceil(log2 K1)`, which at the derived cell `a = 1.110` is **frame `90`**
(`log2 K1 = 89.96`), **`100`** for the whole sky (`99.40`), and `99` and `109` with step 10's nine-frame switch. Set as the
place's stop, the sizes there are `4.7e-4` to `3.2e-4` under the join's law and `5.90e-9` to `2.74e-9` under the
first-frame law, against the measured `2.099e-9`: `19` to `74` sigma. Section "The turned history" gives the table.

## The turned history, read

RIPPLES-2's turn is a whole-hop drive of the walk along an axis (top speed `1 + lambda(n)`, doubling each frame under
P-SPREAD, `lambda(90) ~ 6e27` cells a frame), and its local process is step 10's campaign. PLACE-MOVE-1's hand is the
off-three hop at `eps <= 2 X_0`, which moves the place one class every `0.5129 / eps` frames. The record does not identify
the end of the first with the stop of the second: no theorem or run carries the place's moves under the whole-hop turn or
stops them with it. Read as if it did, at the derived cell:

| law | the measured size asks | in cells | at the turned history's end, frame `90` / `99` / `100` / `109` | sigma there |
|---|---|---|---|---|
| the join's (`RipplesJoin`, holder radius `3 t`, every site a read) | last move at frame `4.280e4` | `1.284e5` cells, `6.383e10` nats | `4.75e-4` / `3.92e-4` / `3.85e-4` / `3.24e-4` | far |
| the first-frame law (`RipplesSize`, DILUTE's last holder, `A_1 / n^4`, radius `2 n`) | last holder at frame `116.55 +- 0.41` | `233.1` cells, `2.10e5` nats | `5.90e-9` / `4.03e-9` / `3.87e-9` / `2.74e-9` | `74` / `47` / `44` / `19` |

Under H0 the turn does not change the expansion in frames (the stake's regime), so the holder's radius stays `2 n` cells
(the first-frame law) or `3 t` (the join's); a holder the size of the turned cone, `~K1 = 1.2e27` cells at frame `90`,
gives `~1e-53`. The nearest point is the whole sky with the switch, frame `109`, `1.31` times the measured. Frame `117`
(`3^2 + 3^3 + 3^4`, `RIPPLES_SIZE3_NOTE.md`) gives `2.067e-9` at `1.1` sigma under the first-frame law; the turned
history's end is `90` to `109`, not `117`.

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read for the rows named below).

## The spine, read

- **A change overwrites.** A record along `n`, read at width zero on `n'`, keeps share `(n . n')^2` from the first read.
  witness: record_share_zero_width
  witness: record_at_the_change
- **Every move is `c = 0`.** The read on the copies commutes with their turn; its axis is a class vector; a move off a
  class is orthogonal.
  witness: ripples_angle
  witness: place_move_is_c_zero
- **The size at a change.** `A_s = (1 - c) C / S + c^2 A_old`, whole one tier beat after the change.
  witness: join_size
  witness: holder_three

## The derivation, in plain steps

1. **A move kills what came before.** One zero-width read on `n'` takes any state's share along `n` to
   `(n' . v)(n . n')`; at `n . n' = 0` that is zero, at the first read and every read after (`move_kills`; the record's
   `WriteWhere.record_share_zero_width` at `c = 0`).
2. **The kept write is the last move's.** After each move the standing size is `A(t_k) + c^2 x` (what stood). At `c = 0`
   it is `A(t_k)` alone (`kept_is_last`, `kept_is_last_c`). The first frame's record, `5.903e-5`, is gone after the first
   move.
3. **When it is whole.** A write at frame `t` is whole one beat of the tier whose frame is `t`: at `3 t`. It survives
   whole only if the next move comes at `t' >= 3 t`, a gap of `2 t` (`whole_before_next`).
4. **A steady place keeps nothing whole.** Moves at `t0 + k g` keep move `k`'s write whole exactly when
   `2 (t0 + k g) <= g` (`steady_whole_iff`); with `t0 = g`, never (`steady_never_whole`). At `X_0`, `g = 24`.
5. **The epoch.** The kept size is `C / (pi a^2 (3 t)^2)` with `a^2 = 16 ln 2 / 9` and `133.5 < C < 134.5`. Set equal to
   the measured `2.099e-9`: `42660 < t < 42960` (`epoch_window`); `t = 42801` at `C = 133.975` (W-SHARP).
6. **The hand there.** The gap is `nu / eps` with `nu = 0.5129` (PLACE-MOVE-1). A whole last write asks
   `nu / eps >= 2 t`, so `eps <= nu / (2 t)` (`hand_at_epoch`): `eps < 6.02e-6` (`hand_at_epoch_number`), `5.99e-6` at
   `t = 4.28e4`.

## The numbers

| quantity | value |
|---|---|
| the last move's frame, from the measured size (W-SHARP) | `4.280e4` (`4.273e4` to `4.289e4` across the coefficient's window) |
| the horizon where its write is whole | `6.383e10` nats, `1.284e5` cells |
| the gap the write needs after the move | `>= 8.56e4` frames |
| the hand at the epoch | `<= 5.99e-6`, `X_0 / 3572` |
| one move's gap at `X_0` against that frame | `24 / 4.28e4 = 5.6e-4`; in the size, `1.1e-3` (one full cycle, `70` frames: `3.3e-3`) |
| the last write at `X_0` that is whole | none after frame `12` (`2.67e-2` at frame `12`) |
| the last write with the place moving to the pivot's re-entry | `2.3e-107` |

Against PLACE-MOVE-1's comparison: it set the **first** move at `4.28e4` and asked `eps = 1.198e-5` (`X_0 / 1783`). The
sky keeps the **last** move, and a whole last write asks half that, `5.99e-6`, with any number of moves before it.

## Premises ledger

| premise | kind | where |
|---|---|---|
| the read `read n e v = e v + (1 - e)(n . v) n` | definition | `Read.lean` |
| every move of the place has `c = 0` | theorem | `OwedPay.ripples_angle`, `PlaceMove.place_move_is_c_zero`, `place_move_share` |
| an older record keeps `c` from the first zero-width read | theorem (re-proved at `c = 0` as `move_kills`) | `WriteWhere.record_share_zero_width`, `record_at_the_change` |
| the size after a change, `A_new + c^2 A_old` | theorem | `RipplesJoin.join_size`, `old_share_variance` |
| the coefficient `133.5 < C < 134.5` | theorem, on `y` from the tilt's window | `RipplesJoin.join_coeff_window`; `y` from `ln K1 = 62.411`, measured, and W-SHARP's centroid |
| whole one tier beat after the change, at `3 t`, holder radius `3 t` cells | ruled (write in thirds, 2026-12-14) with the join note's step 3 | `RipplesWrite.tier_beat`, `RipplesJoin.holder_three`, `RIPPLES_JOIN_NOTE.md` |
| a quarter nat per Planck area; the cell `a^2 = 16 ln 2 / 9` | ruled (holonomics, 2026-12-13); theorem | `ClosedGroup.cell_sixteen_third` |
| the place moves every `nu / eps` frames, `nu = 0.5129`; `24` frames at `X_0` | run (PLACE-MOVE-1, kernel) | `PLACE_MOVE1_RESULTS.md` |
| `A_s = 2.099e-9` | measured | Planck 2018 |
| the frame at which the place stops (the hand below `5.99e-6`) | **owed** | campaigns 44, 133, with 117 |

The last row is the one premise the record does not give. The record's one turn with a stated end, RIPPLES-2's turned
history (frame `90` at `a = 1.110`, `100` for the whole sky, nine more for the switch), is a whole-hop drive, not the
off-three hop that moves the place, and at its end the size is `2.74e-9` to `4.7e-4` (section "The turned history").

## The one run owed

None on the kernel: the cycle's numbers are read, and the epoch follows from them and the size. What is owed is the hand's
size at the epoch: the frame at which the hand's turn falls below `5.99e-6`, from what in the walk turns it (44, 133).

## Proposed row text (fair table, "the early universe and its ripples")

> partly: the first frame leaves no primordial B-modes, `r = 4.8e-73`, with thermal gravitons at `0.70` K and
> `Delta N_eff = 0.0194` (FIRST-HEAT-3, read on the kernel); the tilt derived (`RipplesTilt.lean`): `n_s = 1 - 2 / N`,
> `N = 62.41`, `0.9688` against the measured `0.9649 +- 0.0042`, running `-4.9e-4`, no skewness; the write in thirds
> derived (`RipplesWrite.lean`); the size's law at a change of the read's axis derived (`WriteWhere.lean`,
> `RipplesJoin.lean`), `(1 - c) 133.975 / S`; the angle derived, every move of the read's place has `c = 0`
> (`OwedPay.lean`, `PlaceMove.lean`); which write the sky keeps derived: the last move's, whole only with no move for
> `2 t` after it (`RipplesEpoch.lean`), so the measured size puts the last move at frame `4.280e4` (`6.383e10` nats) and
> asks the hand there at most `5.99e-6`; owed: the frame at which the hand falls below it and the place stops
> (campaigns 117, 44, 133)

## Proposed CAMPAIGNS.md line for 117 (to add to its state)

> which write the sky keeps is derived (2026-12-14; `lean/CIRISHolon/RipplesEpoch.lean`, 11 theorems;
> `conformance/omega/RIPPLES_EPOCH_NOTE.md`; branch `omega/ripples-epoch`): every move of the place is `c = 0`, so the
> standing record is the last move's write (`kept_is_last`), whole only with no move for `2 t` after it
> (`whole_before_next`); a steady place keeps no whole record (`steady_never_whole`); the measured `2.099e-9` puts the
> last move at `4.280e4` frames (`42660 < t < 42960`, `epoch_window`) and asks the hand there at most `5.99e-6`,
> `X_0 / 3572` (`hand_at_epoch_number`); owed: the frame at which the hand falls below that and the place stops (44, 133).

## Prior art and convergent findings

The pass: `PRIOR_ART.md` (main) read for each result, rows C63, C64, C66 and the horizon-capacity entry; then web
searches in generic terms. Each source below was read in the search result's abstract or excerpt; none is cited from
memory.

1. **A record overwritten by a later orthogonal read** (`move_kills`, `kept_is_last`). Search: "successive projective
   measurement orthogonal basis erases previous outcome record sequential measurements incompatible observables quantum
   memory overwritten" (standard). **Convergent finding, credited:** J. Walls and I. J. Ford, "Memory effects in a
   sequence of measurements of non-commuting observables", Phys. Rev. A 110, 032432 (2024), arXiv:2402.08737:
   sequential projective measurements of non-commuting observables destroy the information of earlier outcomes (a
   `sigma_z` outcome is forgotten after a `sigma_x` measurement), and weak measurements leave part of it. Ours is the same
   on the read: at width zero and `c = 0` the older share is zero from the first read (`WriteWhere.record_share`,
   `c + e^m (1 - c)`); the width `e` is the part they find kept.
   Proposed row: `| C67a | A move of the read's place (c = 0) leaves no share of any older record; the standing record is
   the last move's (RipplesEpoch.move_kills, kept_is_last) | Walls and Ford, Phys. Rev. A 110, 032432 (2024),
   arXiv:2402.08737 | Convergent finding, credited. Erasure of an earlier outcome by a later incompatible projective
   measurement is theirs; ours is it on the read's axis at every site of the horizon. |`
2. **The size set by the last write before a scale stops being rewritten** (`kept_is_last`, `epoch_window`). Search:
   "curvature perturbation frozen at horizon exit amplitude set at last horizon crossing super-horizon conservation"
   (standard). **Close relative, credited:** the super-horizon conservation of the curvature perturbation, its amplitude
   fixed at horizon exit, as reviewed in "The Origin of the Large-Scale Structure in the Universe: Theoretical and
   Statistical Aspects", arXiv:astro-ph/0507701; with the exceptions where an isocurvature mode sources it after exit,
   arXiv:astro-ph/0010082 (the value at horizon crossing differs from the later super-horizon value with entropy
   perturbations) and arXiv:2606.29796 (hybrid inflation: modes exiting near the critical e-fold are enhanced). The form
   "the last change at a scale fixes its amplitude" is theirs; ours has no horizon exit: the last write is the place's
   last move, and it survives whole only with no move for `2 t` after it. No source stating that a steady rewriting keeps
   no whole record (`steady_never_whole`) came back on this search.
   Proposed row: `| C67b | The ripples keep the last move's write, whole only with no move for 2 t after it; the measured
   size puts it at frame 4.280e4 (RipplesEpoch.lean) | arXiv:astro-ph/0507701 (conservation after horizon exit);
   arXiv:astro-ph/0010082, arXiv:2606.29796 (sourcing after exit) | Close relative, credited. The amplitude fixed at a
   scale's last change is the horizon-exit form; the epoch as the last move of the read's place was not found. |`
3. **The `1/S` size** (`epoch_window` on `RipplesJoin.join_size`). Row C66 holds it: Gibbons and Hawking, Phys. Rev. D 15,
   2738 (1977); Arkani-Hamed, Dubovsky, Nicolis, Trincherini and Villadoro, arXiv:0704.1814. Searches: "scalar power
   spectrum inverse de Sitter entropy A_s = 1/(epsilon S) Gibbons Hawking entropy inflation" (standard, thin) and
   "primordial power spectrum amplitude equals inverse horizon entropy holographic bound fluctuations de Sitter entropy
   e-fold" (extended). The extended search returned arXiv:0704.1814 (the e-fold count bounded by the de Sitter entropy,
   saturated when `delta rho / rho` reaches one) and close relatives bounding the e-fold count holographically,
   arXiv:hep-th/0312014 and arXiv:astro-ph/0409590. **Convergent finding in form, credited, as C66;** no new row.
4. **The hand's bound at the epoch** (`hand_at_epoch`) is arithmetic on PLACE-MOVE-1's law `n eps = 0.5129`; no search,
   no claim of novelty.
