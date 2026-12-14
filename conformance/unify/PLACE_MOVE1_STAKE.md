# PLACE-MOVE-1: the frame at which a hop off three moves the read's place one class

DRAFT 2026-12-14, committed alone before its one adversarial review. No code for this stake exists. Campaigns 117 (the
ripples' size: `c = 0` and the epoch) and 131 (the light families). Records will be `conformance/unify/place_move1_run/`.
`BREAK_RANK_ONE3_STAKE.md` (frozen `d90bde34`) with amendments 1 and 2, its results, and `ONE_READ1_STAKE.md` section 8
with lane R's results are used by reference where named.

## 0. The spine and the record, read first

- `CIRISHolon.Locks.rate_rank_one`, `Locks.rate_class_vector`: on the three copies one read's rates are rank one, the
  whole rate on the class vector of the class the read sits on.
- `CIRISHolon.ThirdShare.class_weight_third`, `copy_holds_third`: the class vector of length one has weight `1/3` on each
  copy; each copy holds `Γ / 3`.
- `CIRISHolon.ForcedThree.step_three_keeps_class`, `tripled_is_driven`, `front_plane_one_class`: a hop of three cells
  keeps a site's class; the keystone's walk `U(3k)` is the walk driven at three; the front's plane stays in one class.
- `CIRISHolon.OneClass.one_class_read`: a read on one class of sites leaves the other classes alone.
- `CIRISHolon.SixCopies.class_is_two_sectors`, `two_sectors_opposite_parity`, `whole_step_keeps_sector`: the six sectors
  are three classes by two parities; a class is the two sectors `s` and `s + 3`.
- `CIRISHolon.RipplesJoin.join_size`, `old_share_variance`: a change of the read with `c = (n . n')^2` writes a record of
  size `(1 - c) ...`, and an older record keeps the share `c`; `c = 0` is the change the measured ripples' size picks out
  (`RIPPLES_JOIN_NOTE.md`).
- The theorems above carry whole hops. The run constructs the case off them: one direction of the walk at the setting
  `3 (1 + eps)` (BREAK-RANK-ONE-3's T(eps)). What no theorem fixes and this stake reads: the frame at which the weight of
  the read's class passes to another class, and the old class's share there.

**What has been seen:** section 7.

## 1. The question

On the walk at the setting three with one direction turned the fraction `eps` further, a thing that starts on the class
the read sits on: at which frame does its weight pass to another class, and what share of the old class does it keep at
that frame? At the hand's size and at half and twice it.

## 2. Definitions

- **The carrier.** BREAK-RANK-ONE-3's T(eps) on lane R's floor-4 path: V-C (`U(3k)`), `L = 12`, every sub-step along
  direction 1 at its size times `1 + eps`; the read as ONE-READ-1 section 8 row (iii) takes it: channel (a), spin axis
  `(1, 1, 1) / sqrt 3`, the plane `x1 + x2 + x3 = c + (d/3) S(n) mod L` at place `0`, `c = 0`, `d = 0`, width
  `h = 2/512`, one read a beat, read first and then the walk. The plane is V-C's at every `eps` (BREAK-RANK-ONE-3
  section 2).
- **The hand's size.** `X_0 = 0.0213699295`, HAND-5's electron axis mean at `λ = 1` (`HAND5_AMEND3.md`), stated as the
  regime of this read. The record does not derive the turn's size as `X_0`; that is campaigns 44 and 133.
- **The strengths of the turn.** `eps ∈ {X_0 / 2, X_0, 2 X_0}`.
- **Modes.** The 1,296 modes of the `L = 12` grid off V-C's cone (AS1's). On this box the turn along direction 1 leaves
  the 864 modes with `n_2 + n_3` odd unsplit and splits the other 432 by `|D| = 2 π eps` (378) or `6 π eps` (54) a beat
  (BREAK-RANK-ONE-3 amendment 2). The view is read on the 432 split modes; the 864 are the still control.
- **Sectors and classes.** BREAK-RANK-ONE-3's `B_s`, `s = 0 .. 5`, at each mode from T(eps)'s own copies; the read touches
  `B_0`. The class `l ∈ {0, 1, 2}` is the pair `{B_l, B_{l+3}}` (`class_is_two_sectors`); its weight
  `w_l (t) = |<B_l | ψ (t)>|^2 + |<B_{l+3} | ψ (t)>|^2` after `t` beats.
- **The start.** `ψ (0) = B_0`, the class vector of the read's class.
- **The view, mode by mode.** `t_m`: the first beat `t >= 1` at which `w_0` is lower than at the beat before and not higher than at
  the beat after (`w_0 (t) < w_0 (t - 1)`, `w_0 (t) <= w_0 (t + 1)`), with `w_0 (t) < 1/2`; the frame `n_m = 3 t_m`; the old class's share `c_m = w_0 (t_m)`; the
  class `l'_m` of largest weight at `t_m`. A split mode with no such beat to `T = 64` beats has not moved.
- **On paper, before any run.** Unread, with the six levels in a straight line `E_j = E_0 + j D`, the start `B_0` puts
  `F (D t - 2 π s / 6)` on sector `s`, `F (x) = sin^2 (3 x) / (36 sin^2 (x / 2))` (the Fejér kernel of order 6), so
  `w_0 = F (D t) + F (D t - π)`, zero exactly at `|D| t = π / 3`, where sector `1` (or `5`) holds the whole weight: one
  class move with `c = 0` exactly. At `|D| = 2 π eps` that is `t* = 1 / (6 eps)` beats, `n* = 1 / (2 eps)` frames: at
  `X_0`, `t* = 7.799` beats, `n* = 23.40` frames; at `X_0 / 2`, `46.80`; at `2 X_0`, `11.70`. On the 54 modes at
  `6 π eps`, a third of each. A whole beat does not land on `t*`; the share at the nearest beat is the Fejér form's value
  there: `w_0 = 9.39e-4` at the nearest beat at each of the three strengths (`t = 16, 8, 4`), since `|D| t` lands on the
  same `1.0742` there. The read at `h = 2/512` takes `1.19e-1 h = 4.7e-4` of sector `0` a beat and
  shifts these by that order.
- **The law.** `ν`: the least-squares slope of `ln n` against `ln eps` over the three strengths, from the medians of
  `n_m` over the 378 modes at `2 π eps`. On paper `ν = -1`.
- **The bar.** Rounding on a weight, `z_W = n u T = 48 x 2^-52 x 64 = 6.8e-13`.

## 3. Instrument, gates and checks

**Kernel tier.** Lane R's BREAK-RANK-ONE-3 kernel (`kernel.wasm` `6e83934a`, `kernel/s1x-br3`), bit for bit with its
referee stage `br3ref.rs`, with the class weights `w_l` read at each beat; its device layout as lane R certifies it. Rust
is the referee. The class weights are added to the referee and to the kernel by a contract committed alone before code.

- **G-ROW3, row (iii) reproduced.** At `eps = 0`, `d ∈ {0, 2}`, the instrument's class-0 rate on the 1,296 modes lies in
  `[0.1143248876, 0.1162401405]` and equals `tier_R.json`'s values bit for bit; classes 1 and 2 at most `4.588362e-13`.
- **G-STILL, a still place keeps its share.** At `eps = 0`, `d = 0`, start `B_0`: `w_0 (t) >= 1 - z_W - R (t)` at every beat
  to `T` on every mode, `R (t)` the read's own loss from sector `0`, computed by the referee from the read alone; and at
  `eps ∈ {X_0 / 2, X_0, 2 X_0}` the same on the 864 unsplit modes (`c = 1`).
- **G-BITS.** At each `eps`, 96 series `w_l (t)` (32 modes drawn by BREAK-RANK-ONE-3's LCG, three classes) equal the
  referee's bit for bit.
- **G-LINE** (departure under `1e-12`). At each `eps`, on every split mode, the referee's six eigenphases lie on one line, largest departure under
  `1e-12`, and `|D| / (2 π eps)` is `1` (378 modes) or `3` (54 modes) within `1e-9`.

**Plants.** A plant fails when its gate stays green with the plant in; each is nonzero in the sector the plant acts on.

- **P-THREE** (carrier: T at `eps = 1`, a direction-1 sub-step of six half-cells; nonzero in the class weights): a hop at
  a multiple of three moves nothing. G-STILL run on every mode at `eps = 1` must stay green (`w_0 >= 1 - z_W - R`); and
  G-STILL with the plant `eps = 1 + 1e-3` on the split modes must fail (the weight leaves class 0 by `t = 64` beats, Fejér
  at `|D| t = 2 π 64 1e-3 = 0.40`, `w_0 = 0.63`).
- **P-HAND** (carrier: the class projector; nonzero in `w_0` at `t = 0`): the read's place moved by hand one class, the
  weights read against `{B_1, B_4}` as class 0. The view must read `c = 0` at `t = 0` within `z_W` on every mode, and
  G-STILL must fail at `t = 0` by `1 - z_W`.
- **P-BITS** (carrier: the kernel's turn; nonzero in every series): `eps` moved by `1e-9` in the kernel alone. G-BITS must
  fail on 96 of 96 series.
- **P-LINE** (carrier: the referee's eigenphases; nonzero in the split): one copy's eigenphase moved by `1e-6`. G-LINE must
  fail on every split mode.

## 4. Outcomes: exactly one per strength `eps`, taken in this order

1. **NOT-READ.** A gate is red or a plant is not caught.
2. **NO-MOVE.** On at most half of the 432 split modes `t_m` exists to `T = 64` beats.
3. **MOVE-AT-n.** On more than half of the split modes `t_m` exists. Reported: the median `n` of `n_m` over the 378 modes at
   `2 π eps` and over the 54 at `6 π eps`, the range of each, the median and largest `c_m`, the class `l'_m` (counts of
   `1` and `2`), and the count of split modes that did not move. `n` is resolved to the beat: three frames.

**The law, its own line, deciding nothing above.** At the three strengths, `ν` with its fit's spread; beside it the
on-paper `-1`. A strength that is not MOVE-AT-n leaves the law unread.

## 5. Printed beside, deciding nothing: what the measured ripples ask of `n`

Under `RipplesJoin`'s law, the measured size with `c = 0` picks the holder `S = 6.383e10` nats (W-SHARP), a horizon of
`1.2840e5` cells, and the change three of the tier's frames before the record is whole (`RIPPLES_JOIN_NOTE.md`). With `n`
frames reaching `n` cells (`FIRST_RIPPLES_NOTE.md`), the change sits at `1.2840e5 / 3 = 4.280e4` frames. The walk would
need the place to move one class at `n_ask = 4.280e4` frames, `eps_ask = 1 / (2 n_ask) = 1.168e-5` at `|D| = 2 π eps`.
Printed beside the read `n` at `X_0` (on paper `23.40`) as a comparison; it is no bar.

## 6. What each outcome states, and what is owed beside it

- **MOVE-AT-n:** the hop off three moves the read's place one class at frame `n`, with the old class's share `c` there;
  the law in the hop's size. It is the change the ripples' size asks for (`c = 0`), made by the walk; its epoch is the
  frame `n` against `n_ask`.
- **NO-MOVE:** the hop off three at that size does not move the place within `T`.
- **NOT-READ:** the gate and its number; the read is made again after an amendment committed alone.
- **Owed, as runs of their own:** the hop's size from the walk (44, 133); the light families' masses from the same move
  (131).
- No outcome moves a row of the fair table.

## 7. Seen when this was written

- BREAK-RANK-ONE-3's results and amendment 2 (the split counts and `|D| = 2 π eps`, `6 π eps`; the sector weights after
  512 beats at rung 0); ONE-READ-1 lane R's row (iii), `[0.1143248876, 0.1162401405]`; RipplesJoin's note and table;
  HAND-5's `X_0`.
- The Fejér form and its numbers above, by hand. No class weight of any run at any `eps` here.

The regime of every number read here: V-C at `L = 12`, the turn along direction 1 at `eps ∈ {X_0/2, X_0, 2 X_0}`,
`X_0 = 0.0213699295`; the read channel (a) on the plane at place 0, `c = 0`, `d = 0`, `h = 2/512`, once a beat; the 1,296
modes, 432 split; `T = 64` beats.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BAR-FROM-THE-READ, M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET,
M-PARITY-PROTECT

- M-PLANT-OBS, M-PLANT-SECTOR: each gate carries a plant with its failing number, nonzero in the sector it acts on
  (section 3).
- M-CONTROL-CANNOT-FAIL: G-STILL is a control and P-THREE's off-three line makes it fail; P-HAND makes it fail at `t = 0`.
- M-BAR-FROM-THE-READ: `z_W` is rounding; the halves are cell edges; no value of the read exists.
- M-PARITY-PROTECT: the 864 modes with `n_2 + n_3` odd are left unsplit by the turn on this box and read constants; they
  are the still control (G-STILL) and enter no view; the view is read on the 432 split modes only.
- M-SPINE-UNREAD: section 0; the stake reads the frame and the share, which no theorem fixes.
- M-BOUND-HYPOTHESIS-UNMET: the cited theorems need whole hops, which the run leaves on purpose; G-STILL holds the
  instrument to them at `eps = 0` and `eps = 1`.

witness: `CIRISHolon.Locks.rate_rank_one`, `CIRISHolon.Locks.rate_class_vector`, `CIRISHolon.ThirdShare.class_weight_third`,
`CIRISHolon.ForcedThree.step_three_keeps_class`, `CIRISHolon.ForcedThree.tripled_is_driven`,
`CIRISHolon.OneClass.one_class_read`, `CIRISHolon.SixCopies.class_is_two_sectors`, `CIRISHolon.RipplesJoin.join_size`
