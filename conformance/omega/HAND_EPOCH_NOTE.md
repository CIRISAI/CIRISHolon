# HAND-EPOCH note: the hand's size against the frame

Campaigns 44 and 117. Written 2026-12-14 on `omega/hand-epoch`, on the research lead's word ("please just get it done, no
more moving goalposts"). The algebra is `lean/CIRISHolon/HandEpoch.lean` (10 theorems, zero errors, no `sorry`, no
`axiom`; a copy with `fails_at_join_epoch` raised to `680` and the namespace renamed is refused, `unsolved goals`). The
arithmetic is `conformance/omega/hand_epoch/hand_epoch.mjs` (committed at f8f2aa44 before it was run), its output
`hand_epoch/hand_epoch.out`. No kernel run.

**The finding.** The record's hand is light's share of the price, `eps = e^2 X = (3/16) X_0 = 4.0069e-3`, and it is the
same at every frame from the cell to the meeting scale (frame `1.46e4`): nothing it is built from depends on the frame.
At that size the place moves every `128.0` frames (`126` at the beat), and the hand meets the bound `nu / (2 t)` at frame
**`64.00`** and never after (`meets_frame`). The measured size asks the last move at frame `4.280e4` (the join's law),
where the record's hand is **`669` times** the asked `5.99e-6` (`fails_at_join_epoch`; `345` times at the floor of the
coupling's running, `fails_below_meeting`), or at frame `116.55 +- 0.41` (the first-frame law), where it is **`1.82`
times** the asked `2.200e-3` (`fails_at_first_law`), frame `64.00` lying `128` errors below `116.55`.

**The statement that fails.** "The walk's own hand falls with the frame and puts the last move where the measured size
asks." On the record the hand is steady (`hand_steady`), so the place moves every `128` frames for as long as the whole
on the sixteen holds, and a steady place keeps no whole write (`steady_never_whole`). The one object owed is **a hand
that ends: the contact's rate as a function of the frame** (campaigns 44, 133, with 117). A hand that equals the record's
`4.0069e-3` and falls below `nu / (2 t)` must fall by `669` by frame `4.280e4`, or by `1.82` by frame `116.55`.

## 1. The hand as PLACE-MOVE-1 uses it, and what it is built from

PLACE-MOVE-1's hand is the off-three turn: every sub-step along direction 1 at its size times `1 + eps`, on the walk at
setting three (`PLACE_MOVE1_STAKE.md`, section 2; BREAK-RANK-ONE-3's `T(eps)`). It splits the six copies by
`|D| = 2 pi eps` a beat on 378 of the 432 split modes, and the place moves one class at `n eps = 0.5129` (run). The stake
sets `eps = X_0 = 0.0213699295`, HAND-5's electron deficit at the walk's strength, "stated as the regime of this read".

`X_0` is a deficit **per unit of `e^2`**: `c_e - c_gamma = kappa alpha / pi` with `kappa = -4 pi^2 X`, so
`c_e - c_gamma = -X e^2` (`LORENTZ3C_ROUTE_R.md`; `SURVEY_LAST_COUPLING.md`: "a slowing per unit of `e^2`"). A turn
`eps` raises the top speed along its direction to `1 + eps` (step 10), so the hand that gives the electron and light one
speed is `eps = e^2 X`. Every quantity it depends on, with what fixes it:

| quantity | what the record makes it | theorem or read | depends on the frame? |
|---|---|---|---|
| the read's strength `lambda` | the walk's own `1` (HAND-5's `m = lambda G / 3` at `lambda = 1`; one speed at `lambda* = 0.9457`) | `ReadLeak.beat_leak`, `ReadWidth.one_bit_iff`; HAND-6 (run) | no: a strength of the walk |
| the price `X(lambda)` | `0.0205139` at `0`, `0.022292` to `0.021370` over `0.82` to `1` | HAND-5, HAND-6 (run) | no: a zone integral at one strength |
| the coupling `e^2` | light's share of the whole on the sixteen, `3/16`; a force's `1/2` | `Whole.whole_of_sixteen` | no, from the cell to `M*` (`ForceWholeCarry.no_run_on`, `b_zero`); below `M*` it runs down to `4 pi / 127.95` (measured, `M_Z`) |
| the mode | `|D| = 2 pi eps` on every split mode, from the copies' offset `2 pi / 3`, not from `k` | BREAK-RANK-ONE-3 amendment 2 (run); PLACE-MOVE-1's G-LINE | no |
| the carrier's mass | `K_b = 1 - prod (1 - lambda p_s)` | `CompoundKeep.Kb_zero_iff`, `no_closing` | no: set by `lambda` and `k` |
| the act's angle | `theta^2 = 3` at first order, set by the whole | `ForceWholeAct.first_order_angle`; `ForceWholeHand.independent` | no |
| the bath | `T(n) = M_Pl / sqrt(2 h a n)` (H0) | FIRST-HEAT-3 stake, H0 | enters none of the five rows above: the read is the walk's own, one a hop at width zero |

## 2. Each against the frame, over the first hundred thousand frames

Under H0 (`T(n) = M_Pl / sqrt(2 h a n)`, `h = 25.1067`, `a = 1.1101`): `T(116.55) = 1.515e17` GeV, the meeting scale
`M* = 1.3529e16` GeV at frame `14610`, `T(4.280e4) = 7.904e15` GeV, `T(1e5) = 5.171e15` GeV.

- `lambda`, `X`, the mode, the mass, the angle: one value at every frame.
- `e^2`: exactly `3/16` from frame 1 to frame `14610`; from there to `1e5` it runs down by at most a factor `1.91`
  (the whole way to `M_Z`, `0.09821`).

## 3. The hand against the frame, and where it meets the bound

The hand is `eps(t) = (3/16) X_0 = 4.0069e-3` at every frame to `14610` (`hand_is_light_share`, `hand_steady`,
`hand_number`), and between `2.099e-3` and `4.007e-3` from there to `1e5`. The bound falls as `nu / (2 t)`; the two meet
at `t = nu / (2 eps)` (`meets_iff`):

| `X` | hand `eps` | gap `nu / eps` (frames) | meets `nu / (2 t)` at frame | over the bound at `4.280e4` | at `116.55` |
|---|---|---|---|---|---|
| `X_0`, `lambda = 1` | `4.0069e-3` | `128.0` (beat: `126`, `c = 1.4e-4`) | **`64.00`** | **`669`** | **`1.82`** |
| `lambda* = 0.9457` | `4.0656e-3` | `126.2` | `63.08` | `679` | `1.85` |
| `X_F`, `lambda = 0` | `3.8464e-3` | `133.3` | `66.67` | `642` | `1.75` |
| `X_0`, floor of the running | `2.099e-3` | `244` | `122` | `350` | below `M*` only |

Beside, the force's coupling `1/2` gives `X_0 / 2`, the strength PLACE-MOVE-1 read on the kernel: `48` frames, as the
Fejér form gives (`48`, `24` at `X_0`, reproduced by the host).

The asked frames: `4.280e4` (`42660` to `42960`) under the join's law; `116.55 +- 0.41` under the first-frame law. The
record's hand meets the bound at `64.00`; a hand that stays at `4.0069e-3` keeps moving the place every `128` frames,
so it never stops, and no write it leaves is whole (`steady_never_whole`).

## Premises ledger

| premise | kind | where |
|---|---|---|
| light's coupling squared `3/16`, a force's `1/2` | theorem | `Whole.whole_of_sixteen` |
| the coupling unchanged from the cell to `M*` | theorem, under holonomics at every scale (ruled 2026-12-13) | `ForceWholeCarry.no_run_on`, `b_zero` |
| the price is a slowing per unit of `e^2` | definition of the record's units | `LORENTZ3C_ROUTE_R.md`, `LORENTZ3_STAKE.md` (`kappa`) |
| a turn `eps` makes the top speed `1 + eps` | read (step 10, 300 cases) | `STEELMAN.md` step 10 |
| `X_0 = 0.0213699295377`, `X_F = 0.0205139`, the ladder | run | HAND-5, HAND-6, step 2 |
| `n eps = 0.5129`; `|D| = 2 pi eps` on the split modes | run | PLACE-MOVE-1; BREAK-RANK-ONE-3 amendment 2 |
| whole only with no move for `2 t`; the epoch `42660 < t < 42960`; `116.55 +- 0.41` | theorem; theorem; derived | `RipplesEpoch.whole_before_next`, `epoch_window` (branch `omega/ripples-epoch`); `RIPPLES_SIZE` notes |
| `T(n)` and `M*` | the record's H0; derived | `FIRST_HEAT3_STAKE.md`; `FORCE_WHOLE_CARRY.md` |
| `alpha_em(M_Z) = 1/127.95` | measured | PDG |
| the hand as a function of the frame | **owed** | campaigns 44, 133, with 117 |

The last row is the one the record does not give: every definition of the hand on the record (HAND-5's mass, the
compounded keep, the act's angle, the drive's setting) is a function of the strength, the mode and the coupling, and
none of the frame.

## The one object owed

The contact's rate against the frame: what in the walk turns it (the owed edge "the hand", 44 and 133), stated so that
its size at frame `t` is a function of `t`. The record fixes its value where the whole holds, `(3/16) X_0`; the ripples
ask it below `nu / (2 t)` from the last move on, a fall of `669` by `4.280e4` or of `1.82` by `116.55`. No kernel read
is owed for this note: the gap at `(3/16) X_0` follows from PLACE-MOVE-1's law, exact at the beat at `X_0 / 2` and `X_0`.

## Proposed row text (fair table, "the early universe and its ripples")

> partly: the first frame leaves no primordial B-modes, `r = 4.8e-73`, with thermal gravitons at `0.70` K and
> `Delta N_eff = 0.0194` (FIRST-HEAT-3, read on the kernel); the tilt derived (`RipplesTilt.lean`): `n_s = 1 - 2 / N`,
> `N = 62.41`, `0.9688` against the measured `0.9649 +- 0.0042`, running `-4.9e-4`, no skewness; the write in thirds
> derived (`RipplesWrite.lean`); the size's law at a change of the read's axis derived (`WriteWhere.lean`,
> `RipplesJoin.lean`), `(1 - c) 133.975 / S`; the angle derived, every move of the read's place has `c = 0`
> (`OwedPay.lean`, `PlaceMove.lean`); which write the sky keeps derived: the last move's, whole only with no move for
> `2 t` after it (`RipplesEpoch.lean`), so the measured size puts the last move at frame `4.280e4` and asks the hand
> there at most `5.99e-6`; the hand's size derived where the whole holds, light's share of the price,
> `(3/16) X_0 = 4.007e-3` at every frame from the cell to the meeting scale, a move every `128` frames
> (`HandEpoch.lean`); owed: the hand as a function of the frame, the contact's rate that ends the moves (campaigns 117,
> 44, 133)

## Proposed CAMPAIGNS.md lines

> **44** — the hand's size against the frame derived (2026-12-14; `lean/CIRISHolon/HandEpoch.lean`, 10 theorems;
> `conformance/omega/HAND_EPOCH_NOTE.md`; branch `omega/hand-epoch`): the hand that gives the electron and light one
> speed is light's share of the price, `e^2 X = (3/16) X_0 = 4.0069e-3` (`hand_is_light_share`), the same at every frame
> from the cell to `M*` (`hand_steady`); owed: the contact's rate as a function of the frame (with 133, 117).

> **117** — the hand at the epoch (2026-12-14; `HandEpoch.lean`; `HAND_EPOCH_NOTE.md`; branch `omega/hand-epoch`): the
> record's hand moves the place every `128.0` frames and meets `nu / (2 t)` at frame `64.00` (`meets_frame`); at the
> join's epoch `4.280e4` it is `669` times the asked `5.99e-6` (`fails_at_join_epoch`), at the first-frame law's
> `116.55` it is `1.82` times the asked `2.200e-3` (`fails_at_first_law`); owed: the hand as a function of the frame (44,
> 133).

## Prior art, read

Nothing here is claimed new: the hand as a coupling times a one-loop price is the form of a speed-of-light counterterm in
lattice gauge theory (the record's `kappa` follows LORENTZ-3), and `e^2 = (3/8) g^2` at unification is the SU(5)
relation of Georgi and Glashow (1974), already credited on the record for `sin^2 theta_W = 3/8`.

misfits: M-REGIME (every number's regime stated: `X` at its strength, `e^2` at its scale, H0's frames),
M-SPINE-UNREAD (`Whole.whole_of_sixteen`, `ForceWholeCarry.no_run_on` read and used)

witness: `CIRISHolon.Whole.whole_of_sixteen`, `CIRISHolon.ForceWholeCarry.no_run_on`, `CIRISHolon.HandEpoch.meets_frame`
