# RIPPLES-EPOCH note: the sky keeps the last move's write

Campaign 117. Written 2026-12-14 on `omega/ripples-epoch`, on the research lead's word ("please just get it done, no more
moving goalposts"). The algebra is `lean/CIRISHolon/RipplesEpoch.lean` (11 theorems, zero errors, no `sorry`, no
`axiom`; a copy with `epoch_window`'s lower edge set to `21430` and the namespace renamed fails the checker, exit 1).
No new run: the cycle's numbers are PLACE-MOVE-1's answered tables (`conformance/unify/PLACE_MOVE1_RESULTS.md`,
`place_move1_run/logs/CYCLE_CHECK.txt`).

**The finding.** Every move of the read's place is a change with `c = 0`, and a change with `c = 0` takes every older
record's share to zero at its first read. So the record the sky keeps is the write of the **last** move of the place,
whatever stood before it (`kept_is_last`), and that write is whole only if no move follows it before frame `3 t`
(`whole_before_next`). The measured `2.099e-9` puts that last move at **frame `t = 2.140e4`, `21330 < t < 21480`**
(`epoch_window`): Hubble radius `4.28e4` cells, **`1.118e16` GeV**; its write is whole at frame `6.42e4`, radius `1.284e5`
cells, `6.383e10` nats, `6.45e15` GeV. A steady place keeps no whole record: with moves one gap apart from the start,
every write is overwritten before it is whole (`steady_never_whole`). So the epoch is the frame at which the place stops
moving, and the gap after the last move is at least `2 t = 4.28e4` frames: the hand at that epoch is at most
**`nu / (2 t) = 1.198e-5`**, `X_0 / 1783` (`hand_at_epoch_number`, `eps < 1.21e-5`).

**The statement that fails.** "The place stops moving at frame `2.14e4`" has no theorem or run on the record. The record's
hand is steady: at `X_0` the place moves every `24` frames, and at the hand lane's light share `(3/16) X_0 = 4.0069e-3`
(`wt-normalgap/conformance/omega/HAND_EPOCH_NOTE.md`, `hand_steady`) every `128` frames, from the cell to the meeting
scale and on below it with the running coupling; that hand is `334` times the asked `1.198e-5`. Of the two epochs the
record names beside the size, the meeting scale gives `2.15` times the measured size and RANK-JOIN-1's join `0.145`
times, and neither is on the record a frame at which the place stops (section "The record's epochs"). The write whole at
the heavy state's temperature gives `2.064e-9` (`-1.2` sigma) at the measured width's `T* = 6.43e15` GeV, and `4.034e-8`,
`19.2` times, at the derived cell's `T* = 1.3513e16` GeV, and no theorem puts it there (section "The heavy state's
temperature"). The one object
owed is the frame at which the hand falls below `1.198e-5` (campaigns 44, 133, with 117).

misfits: M-SCREEN-SCOPE-UNSTATED (the prior-art screen is `PRIOR_ART.md` read for the rows named below).

## The frame against the holder: a correction

The first version of this note (`d4501801`, `epoch_window` at `caed89d5`) put the holder's radius at `3 t` cells and the
last move at `4.280e4` frames. That took PLACE-MOVE-1's stake's `n_ask = 1.2840e5 / 3` (stake section 5), which divides the
holder's radius in cells by three as if a frame added one cell of radius. The record's theorems give the Hubble radius
`2 n` cells at frame `n` (H0; `RipplesSize.holder_at_cell` and `RipplesWrite.shift_at_nine`, radius `2 a n` Planck lengths)
and the write whole at three of the tier's frames, frame `3 t` (`RipplesWrite.tier_beat`, `RipplesJoin.holder_three`).
So the holder is radius `2 (3 t) = 6 t` cells and the change is at `1.284e5 / 6 = 2.140e4` frames, as the join note has it
(`RIPPLES_JOIN_NOTE.md`, under its table: whole at `6.45e15` GeV, the change at `1.118e16` GeV); with
`T(n) = 1.6353e18 GeV / sqrt n`, those are frames `6.42e4` and `2.14e4`. `epoch_window` is corrected to radius `6 t`, and
the hand's bound with it: `1.198e-5`, not `5.99e-6`. PLACE-MOVE-1's `4.28e4` is the same count read in cells/3; its
alternative "the radiation era's age, `n_ask = 2.14e4`" is the frame the theorems give.

## The record's epochs beside the size

At `c = 0` the size is `133.975 / S` (W-SHARP). The join note's two epochs, and the record's statements at each:

| epoch | read as the place's last move (whole at `3 t`, radius `6 t`) | read as the holder itself | the asked epoch against it in temperature |
|---|---|---|---|
| the meeting scale, `M* = 1.3529e16` GeV, frame `14610` | `S = 2.975e10` nats, `A = 4.503e-9`, **`2.15`** times the measured | `S(M*) = 3.305e9`, `4.054e-8`, `19.3` times | the change asked, `1.118e16` GeV, is `17.4 %` under `M*` |
| RANK-JOIN-1's closing bound, `T* <= 6.903e15` GeV, frame `>= 56120` | `S >= 4.389e11`, `A <= 3.052e-10`, **`0.145`** times | `S = 4.876e10`, `2.748e-9`, `1.309` times | the whole frame asked, `6.45e15` GeV, is `6.5 %` under `T*` |

The lead's two figures check: `1.118e16 / 1.3529e16 = 0.826` and `6.454e15 / 6.903e15 = 0.935`. Under this note's theorems
the place's last move is the change, so the first column is the reading: the asked change, frame `2.140e4`, lies between
the meeting scale (frame `14610`) and the join (frame `56120`), `1.465` times the first in frames and `0.381` times the
second.

**What the record says happens there.**

- **The meeting scale.** The unified group breaks at `M*` (`wt-compoundkeep/conformance/unify/GAUGE_CARRY_PAID.md`,
  `carry_paid`: from the cell to `M*` the sixteen are one multiplet of the act and `1 / alpha_U = 8 pi`; below `M*` the whole
  fixes one combination of the couplings). The hand lane builds the hand as `eps = e^2 X` and finds it steady from the cell
  to `M*` (`HAND_EPOCH_NOTE.md`, `hand_steady`, frame `14610`); below `M*` its coupling `e^2` runs down to `4 pi / 127.95`
  at `M_Z` and the hand stays of order `1e-3` (its table, "below `M*` only"). The breaking changes the hand's size; no
  theorem or run sets it to zero there. The statement that would make `M*` the stop: **"the off-three turn is zero below
  the unified group's breaking"**. With it the last move is within one gap (`128` frames) of frame `14610`, the write is
  whole (no move after it), and the size is `4.503e-9`, `2.15` times the measured: the stop at `M*` does not meet the
  size.
- **The join.** RANK-JOIN-1 reads where the heavy states' rate closes the join, the matter record's freeze (`T* <=
  6.903e15` GeV to close it, branch RJ-MISS-HIGH at rank one's coupling; the factor `1.731` since paid as `sqrt 3`).
  RIPPLES-SIZE-1's draft stakes the tiers' records written at the matter record's freeze and was not frozen after its
  review (`ripples_size1_prefreeze/REVIEW.md`). `ONE_TAN_BETA_NOTE.md` (`wt-tj4`) closes the join at tan beta `53.04` and
  says nothing of the place or the hand. No theorem or run ties the place's moves to the join. The statement that would
  make it the stop: **"the off-three turn ends when the matter record freezes"**. With it the size is at most
  `3.05e-10`, `0.145` times the measured: the stop at the join does not meet the size either.

The size asks a stop between the two, at `1.118e16` GeV. Neither epoch the record names is that frame.

## The heavy state's temperature `T*`, read

**What `T*` is in each record.** In every record that states it, `T*` is one number with three names: the heavy state's
mass `M = T*`, the temperature of the origin of matter, and the join's epoch, `T* = M_Pl / sqrt(1.66 sqrt(g*) n')` with
`n'` the Planck times per Hubble time where the heavy state's rate meets the expansion.

| record | `T*` | regime |
|---|---|---|
| `CELL_WIDTH1_RESULTS.md` lines 10, 45 (table) | `6.4268e15` GeV | measured width `a = 3.53`, tan beta 50, the loop open (lane W's fixed point) |
| same table | `1.8767e16` at `a = 1`, `1.0210e16` at `a = 2` | the same, other widths |
| `FIRST_HEAT1_STAKE.md` 13, 254; `ERRATA_2026-12-07.md` row 5 | `M = 6.43e15` to `1.88e16` GeV | the two rows above |
| `FIRST_HEAT3_CELL_RESULTS.md` (as `ripples_size1_prefreeze/REVIEW.md` B1 quotes it) | `M = 1.7078e16` GeV | lane W at the cell, `n' = 20356.383`, the loop open |
| `THIRD_JOIN1_RESULTS.md` (wt-tj4) | `1.60671e16` at `a = 1.08333`, `1.38755e16` at `1.23667`; `1.564e16` at `1.110` by the line in `ln a` | the loop closed on `K`, the horizon free (`1.41` and `1.05` of the measured) |
| `TABLE_ROWS2_RESULTS.md` line 22; `join_rate1_runs/READ_C.txt` line 11; `JOIN_PRODUCT1_STAKE.md` R-T | **`1.3513e16` GeV**, the same at every cell from `0.9559` to `1.26919` (`1.35135e16` to `1.35149e16`) | the loop closed on the measured horizon: the join's closing point |

At the derived cell the join's closing point is **`T* = 1.3513e16` GeV** (R-T: `n' = 3.251362e4`). It is fixed by the
measured horizon, so it does not move with tan beta: the join lane's `53.04` and the top's `48.93` both sit on the closed
loop, and `ONE_TAN_BETA` (`one_tan_beta/RUN.txt`) prints `M_U`, not `T*`. The engine command that prints `T*` at each tan
beta is the THIRD-JOIN-1 loop host (`third_join1.mjs`, its R-T line) at `y_H = 1 / sqrt 3`, `m_c = 1.17630`; with the
horizon closed it returns the R-T value, so no run is owed for this note. `6.43e15` is the open loop at the measured width,
a regime the derived cell replaces.

**The size with the write whole at `T = T*`.** Whole frame `n = (1.6353e18 GeV / T)^2`, radius `2 n` cells, `A = 133.975 / S`;
the measured `2.099e-9`, error `0.014` in `ln` (`2.9e-11`).

| `T*` | `S` (nats) | `A` | ratio | sigma |
|---|---|---|---|---|
| `6.4268e15` (measured width, open loop) | `6.491e10` | `2.064e-9` | `0.983` | `-1.2` |
| **`1.3513e16` (the derived cell, the join's closing point)** | `3.321e9` | **`4.034e-8`** | **`19.2`** | `+211` |
| `1.564e16` (THIRD-JOIN-1 at `1.110`, horizon free) | `1.851e9` | `7.24e-8` | `34.5` | `+253` |
| `1.7078e16` (lane W at the cell) | `1.302e9` | `1.029e-7` | `49.0` | `+278` |
| `5.3e15` (window low) | `1.404e11` | `9.55e-10` | `0.455` | `-56` |
| `1.0e16` (window high) | `1.107e10` | `1.210e-8` | `5.76` | `+125` |
| `6.903e15` (RANK-JOIN-1's bound, read as the whole frame) | `4.877e10` | `2.747e-9` | `1.309` | `+19` |

The lead's arithmetic checks: `6.49e10` nats and `2.064e-9`, `1.2` sigma under. That `T*` is the measured width's. At the
derived cell the join's `T*` gives `19.2` times the measured size. The size asks the write whole at `6.454e15` GeV, that
is `T* / 2.094` at the closing point, the change at `T* / 1.209`.

**What ties the three events.** Step 5 in Lean (`StraightLine.step5_no_change_no_matter`) states the constant read: a read
the same at every frame leaves the two sectors with the same count at every frame, and reads one frame apart give the same
walk. The rate form, "the excess is proportional to how fast the read changes", is the straight line's sentence with the
fixed-duration law's record (`CONST_TAU_WALK.md`), not a Lean statement. `WriteWhere.record_at_the_change` and this file
give: the ripples' record is the write at the last change of the read's axis. Together they give one consequence: **if the
place's moves are the read's only change, the excess stops being made at the place's last move, and the matter record and
the ripples' record close at the same frame.** The record's excess is made by a different change of the read: the heavy
states' reads, whose widths change with the bath through `z = M / T` (FRAME-DERIVE-1, the two-sector walk on lane W). No
theorem or run identifies that change with the place's moves, and none puts the place's last move, or its whole frame, at
`T = T*`. "The write is whole where the bath is at the heavy state's mass" is not a theorem of the record and not a
consequence of its theorems; at the derived cell it gives `4.034e-8`, `19.2` times the measured.

**RIPPLES-SIZE-1's review, against the three derivations since.**

| review item | met now? |
|---|---|
| B5: one write frame for every tier (P-WRITE), without re-opening CLOCK-KILLED | **met**: the write in thirds, one write frame for every tier (`RipplesWrite.write_frame_flat`), and one holder for every tier (`RipplesJoin.join_flat`); the size's law `1 / S` replaces P-CLOCK's `u = 1 / n_H` |
| B5: P-SURVIVE, the write survives | **met as a theorem with its condition**: an older record keeps `c^2`, `c = 0` for a move (the angle), and the last move's write is whole with no move for `2 t` after it (`kept_is_last`, `whole_before_next`) |
| B5: the pivot's cone closed by the write frame | **met**: the change acts at every site of the holder (`WriteWhere.every_site_changes`) |
| B1, S4: one regime for `n*`, `M`, `K`, `g*`, the width | **met in part**: the cell is derived (`1.110`) and the closed loop fixes `T* = 1.3513e16` GeV at every cell; the open-loop `1.7078e16` stays beside it |
| B2, B3, B4, S5: `z_99`'s gate, definition and order against DL2-WASH-1 | not met: they are line B's instrument, and the size's law no longer reads `z_99` |
| the write frame at the matter record's freeze (the hypothesis) | not a theorem: the statement this section names |

**The one sentence, as the ruling it would ask.** "The ripples' last write is whole where the bath's temperature is the
heavy state's mass, `T = T*`." At the derived cell (`T* = 1.3513e16` GeV) it gives `A_s = 4.034e-8`, `19.2` times the
measured `2.099e-9`. The numbers do not meet: the size asks the whole frame at `T* / 2.094`. This note does not ask for the
ruling.

## RIPPLES-2's turned history, read

RIPPLES-2's turned history (`RIPPLES2_STAKE.md`, "The reach of a turned history", item 4) ends at `M = ceil(log2 K1)`:
at the derived cell `a = 1.110`, **frame `90`** (`log2 K1 = 89.96`), **`100`** for the whole sky (`99.40`), and `99` and
`109` with step 10's nine-frame switch. Its turn is a whole-hop drive of the walk along an axis (top speed `1 + lambda(n)`,
doubling each frame under P-SPREAD, `lambda(90) ~ 6e27` cells a frame), its local process step 10's campaign; the hand
that moves the place is the off-three hop. No theorem or run carries the place's moves under the whole-hop turn or stops
them with it. Read as if it did:

| law | the measured size asks | in cells | at frame `90` / `99` / `100` / `109` | sigma there |
|---|---|---|---|---|
| the join's (`RipplesJoin`, every site a read, radius `6 t`) | last move at frame `2.140e4`, `1.118e16` GeV | `4.28e4` (whole: `1.284e5`, `6.383e10` nats) | `1.19e-4` / `9.81e-5` / `9.61e-5` / `8.09e-5` | far |
| the first-frame law (`RipplesSize`, DILUTE's last holder, `A_1 / n^4`, radius `2 n`) | last holder at frame `116.55 +- 0.41`, `1.515e17` GeV | `233.1`, `2.10e5` nats | `5.90e-9` / `4.03e-9` / `3.87e-9` / `2.74e-9` | `74` / `47` / `44` / `19` |

Under H0 the turn does not change the expansion in frames (the stake's regime), so the holder stays the Hubble radius;
a holder the size of the turned cone, `~K1 = 1.2e27` cells at frame `90`, gives `~1e-53`. Frame `117` (`3^2 + 3^3 + 3^4`,
`RIPPLES_SIZE3_NOTE.md`) gives `2.067e-9` at `1.1` sigma under the first-frame law; the turned history ends at `90` to
`109`, not `117`.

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
  witness: shift_at_nine

## The derivation, in plain steps

1. **A move kills what came before.** One zero-width read on `n'` takes any state's share along `n` to
   `(n' . v)(n . n')`; at `n . n' = 0` that is zero, at the first read and every read after (`move_kills`; the record's
   `WriteWhere.record_share_zero_width` at `c = 0`).
2. **The kept write is the last move's.** After each move the standing size is `A(t_k) + c^2 x` (what stood). At `c = 0`
   it is `A(t_k)` alone (`kept_is_last`, `kept_is_last_c`). The first frame's record, `5.903e-5`, is gone after the first
   move.
3. **When it is whole.** A write at frame `t` is whole one beat of the tier whose frame is `t`: at frame `3 t`. It
   survives whole only if the next move comes at `t' >= 3 t`, a gap of `2 t` (`whole_before_next`).
4. **A steady place keeps nothing whole.** Moves at `t0 + k g` keep move `k`'s write whole exactly when
   `2 (t0 + k g) <= g` (`steady_whole_iff`); with `t0 = g`, never (`steady_never_whole`). At `X_0`, `g = 24`; at the light
   share, `g = 128`.
5. **The epoch.** The kept size is `C / (pi a^2 (6 t)^2)`: the Hubble radius at the whole frame `3 t` is `6 t` cells,
   `a^2 = 16 ln 2 / 9`, `133.5 < C < 134.5`. Set equal to the measured `2.099e-9`: `21330 < t < 21480` (`epoch_window`);
   `t = 21401` at `C = 133.975` (W-SHARP), `1.118e16` GeV.
6. **The hand there.** The gap is `nu / eps` with `nu = 0.5129` (PLACE-MOVE-1). A whole last write asks
   `nu / eps >= 2 t`, so `eps <= nu / (2 t)` (`hand_at_epoch`): `eps < 1.21e-5` (`hand_at_epoch_number`), `1.198e-5` at
   `t = 2.140e4`.

## The numbers

| quantity | value |
|---|---|
| the last move's frame, from the measured size (W-SHARP) | `2.140e4` (`2.136e4` to `2.144e4` across the coefficient's window); Hubble radius `4.28e4` cells; `1.118e16` GeV (`1.117e16` to `1.119e16`) |
| where its write is whole | frame `6.42e4`, radius `1.284e5` cells, `6.383e10` nats, `6.45e15` GeV |
| the gap the write needs after the move | `>= 4.28e4` frames |
| the hand at the epoch | `<= 1.198e-5`, `X_0 / 1783`; the record's light-share hand `4.0069e-3` is `334` times it |
| one gap at the light share against that frame | `128 / 2.14e4 = 6.0e-3`; in the size, `1.2e-2` |
| the last whole write at a steady hand | none after frame `12` at `X_0`, none after frame `64` at the light share |

Against PLACE-MOVE-1's comparison: it set the **first** move at `n_ask` and asked `eps = 1 / (2 n_ask)`. The sky keeps the
**last** move, and a whole last write at frame `t` asks `eps <= nu / (2 t)` with any number of moves before it; at the
theorems' `t = 2.14e4` that is `1.198e-5`, the number PLACE-MOVE-1 printed beside its `4.28e4`.

## Premises ledger

| premise | kind | where |
|---|---|---|
| the read `read n e v = e v + (1 - e)(n . v) n` | definition | `Read.lean` |
| every move of the place has `c = 0` | theorem | `OwedPay.ripples_angle`, `PlaceMove.place_move_is_c_zero`, `place_move_share` |
| an older record keeps `c` from the first zero-width read | theorem (re-proved at `c = 0` as `move_kills`) | `WriteWhere.record_share_zero_width`, `record_at_the_change` |
| the size after a change, `A_new + c^2 A_old` | theorem | `RipplesJoin.join_size`, `old_share_variance` |
| the coefficient `133.5 < C < 134.5` | theorem, on `y` from the tilt's window | `RipplesJoin.join_coeff_window`; `y` from `ln K1 = 62.411`, measured, and W-SHARP's centroid |
| whole at three of the tier's frames, frame `3 t` | ruled (write in thirds, 2026-12-14) | `RipplesWrite.tier_beat`, `RipplesJoin.holder_three`, `RIPPLES_JOIN_NOTE.md` step 3 |
| the Hubble radius `2 n` cells at frame `n`; `T(n) = 1.6353e18 GeV / sqrt n` | regime H0, on the record | `RipplesSize.holder_at_cell`, `RipplesWrite.shift_at_nine`; `FIRST_HEAT3_STAKE.md` |
| a quarter nat per Planck area; the cell `a^2 = 16 ln 2 / 9` | ruled (holonomics, 2026-12-13); theorem | `ClosedGroup.cell_sixteen_third` |
| the place moves every `nu / eps` frames, `nu = 0.5129`; `24` frames at `X_0` | run (PLACE-MOVE-1, kernel) | `PLACE_MOVE1_RESULTS.md` |
| `A_s = 2.099e-9` | measured | Planck 2018 |
| the frame at which the place stops (the hand below `1.198e-5`) | **owed** | campaigns 44, 133, with 117 |

The last row is the one premise the record does not give. The record's hand is steady to `M*` and runs on below it; the
meeting scale and the join, read as the stop, give `2.15` and `0.145` times the measured size; RIPPLES-2's turned
history is a whole-hop drive, not the off-three hop.

## The one run owed

None on the kernel: the cycle's numbers are read, and the epoch follows from them and the size. What is owed is the hand
as a function of the frame: the frame at which it falls below `1.198e-5` (44, 133).

## Proposed row text (fair table, "the early universe and its ripples")

> partly: the first frame leaves no primordial B-modes, `r = 4.8e-73`, with thermal gravitons at `0.70` K and
> `Delta N_eff = 0.0194` (FIRST-HEAT-3, read on the kernel); the tilt derived (`RipplesTilt.lean`): `n_s = 1 - 2 / N`,
> `N = 62.41`, `0.9688` against the measured `0.9649 +- 0.0042`, running `-4.9e-4`, no skewness; the write in thirds
> derived (`RipplesWrite.lean`); the size's law at a change of the read's axis derived (`WriteWhere.lean`,
> `RipplesJoin.lean`), `(1 - c) 133.975 / S`; the angle derived, every move of the read's place has `c = 0`
> (`OwedPay.lean`, `PlaceMove.lean`); which write the sky keeps derived: the last move's, whole only with no move for
> `2 t` after it (`RipplesEpoch.lean`), so the measured size puts the last move at frame `2.140e4`, `1.118e16` GeV,
> between the meeting scale and the join, and asks the hand there at most `1.198e-5`; owed: the frame at which the hand
> falls below it and the place stops (campaigns 117, 44, 133)

## Proposed CAMPAIGNS.md line for 117 (to add to its state)

> which write the sky keeps is derived (2026-12-14; `lean/CIRISHolon/RipplesEpoch.lean`, 11 theorems;
> `conformance/omega/RIPPLES_EPOCH_NOTE.md`; branch `omega/ripples-epoch`): every move of the place is `c = 0`, so the
> standing record is the last move's write (`kept_is_last`), whole only with no move for `2 t` after it
> (`whole_before_next`); a steady place keeps no whole record (`steady_never_whole`); the measured `2.099e-9` puts the
> last move at frame `2.140e4` (`21330 < t < 21480`, `epoch_window`; `1.118e16` GeV, whole at `6.45e15` GeV, as the join
> note) and asks the hand there at most `1.198e-5`, `X_0 / 1783` (`hand_at_epoch_number`); the meeting scale and the join,
> read as the stop, give `2.15` and `0.145` times the size; owed: the frame at which the hand falls below that and the
> place stops (44, 133).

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
   size puts it at frame 2.140e4, 1.118e16 GeV (RipplesEpoch.lean) | arXiv:astro-ph/0507701 (conservation after horizon exit);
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
