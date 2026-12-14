# RIPPLES-SIZE-1: adversarial review of the draft stake (before freeze)

Reviewed: `conformance/omega/RIPPLES_SIZE1_STAKE.md` at `bcfa5c4b` (branch `omega/first-frame-ripples`). Reading and `node -e`
arithmetic only. Nothing was computed at line B's point (`z_99`) or from any per-`z` excess curve; no such print exists on the
record (`first_heat3_run/a_cell/` holds only the final `A(Z0)` and gate files).

Read: the stake; `CLAUDE.md` ("How a campaign runs", "The maximal"); `FIRST_RIPPLES_NOTE.md`; `RipplesTilt.lean`,
`RipplesGroup.lean`, `StraightLine.lean` (`cone_frames`); `OBJECT.md` lines 70 to 92 and 325 to 340; `TIERS.md` 254 to 262;
`DISCOVERY_FOR_SCIENTISTS.md` 82 to 92; `FIRST_HEAT1_STAKE.md` 160 to 190; `first_heat_prefreeze/z90.log`;
`FIRST_HEAT3_CELL_RESULTS.md`; `FIRST_FILL1_RESULTS.md` 115 to 128; `RIPPLES2_STAKE.md` 595 to 672 (P-CLOCK, G-A1,
CLOCK-KILLED); `DL2_WASH1_STAKE.md` and `DL2_WASH1_AMEND1.md` on `origin/omega/dl2-wash1-run`, and that branch's log;
`holon-baryo/src/walk.rs` (the grid).

**Arithmetic confirmed at the stake's own point:** the root of Eq. (59) at `K = 2.8641865924810377` is `3.9612205`; the plant
`(K/2)` root `5.2341356`; `A_s = e^3.044 x 1e-10 = 2.0989e-9`; `R = 0.8129`, `ln R = -0.2072`; G-NSTAR's plant `R = 0.6603`;
G-MU's plant `R = 0.8589`; `R = 1` at `z_w = 3.7613`; `4.883e65 / 1.026e61 / 1.1100728 = 4.2873e4`.

## B: blocking a freeze

**B1. `n*` is taken from a different regime than `K` and `z_B`, and the choice decides line A's branch.**
The stake: "`n*`: the frames per Hubble time at the matter origin, `z = M/T = 1`, at the measured horizon: `n* = 4.29e4`
frames ... `N n* = 4.883e65`" and "`K = 2.8641865924810377` (DL2-WASH-1's regime: `F_susy = 2`, `g* = 228.75`; `z_B` does not
depend on either)"; in the bar, `g*` is not carried.
Evidence: (i) `N n* = 4.883e65` is the joining constant with Standard-Model content; with supersymmetric content
(`g* = 228.75`, the stake's own regime) it is `3.336e65` (`DISCOVERY_FOR_SCIENTISTS.md` line 87; `n* = M_Pl^2 / (h T*^2)`,
`h` carrying `sqrt(g*)`). (ii) The `K` the stake uses is the fixed point of CELL-WIDTH-1 on lane W at the cell, whose own
`n' = 20356.383` Planck times per Hubble time, `n* = n'/a = 1.8338e4` frames, at `M = 1.7078e16` GeV
(`FIRST_HEAT3_CELL_RESULTS.md`, "The width's row"); OBJECT's `4.29e4` sits at `1.35e16` GeV. `n_H(z) = n* z^2` is only the
frame count of the matter record's write if `n*`, `M` and `K` are the same heavy state's in the same walk. At `z_B` the three
`n*` on the record give: `4.29e4` (SM join, measured horizon) `R = 0.813`, `ln R = -0.207`, A-NEAR; `2.929e4` (SUSY join,
measured horizon) `R = 1.744`, `ln R = +0.556`, A-NEAR with the other sign; `1.8338e4` (the walk at the cell that gives `K`)
`R = 4.449`, `ln R = +1.493`, A-FAR. The met band in `z_w` moves with it (to `z_w = 5.753` at `1.8338e4`).
Fix: fix one regime for `n*`, `M`, `K`, `g*` and the width, by citation, with the reason the matter record's write frame is
counted in it; state that `n_H` depends on `g*` through the join (the bar's "`g*` ... `0`" holds for `z_B` only); print the
other two `n*` beside, deciding nothing; restate line A's seen branch at the fixed regime. If the regime is lane W at the cell,
the "measured horizon" error term leaves the bar and the walk's own `n'` error enters.

**B2. G-Z99's reference values are misread from the record; the gate cannot be met as written.**
The stake: "the per-`z` excess at `Z0` and at the last grid point equals A2's printed start and final value at the cell
(`+1.2540024e-3` at `Z0`; the final `7.0046e-6` net of `1.0424e-3`, `FIRST_HEAT3_CELL_RESULTS.md`)".
Evidence: `+1.2540024e-3` is `A(Z0)`, the *final* excess of the walk *started* at `Z0` (the thermal cell); the excess *at*
`Z0` is the start state. `7.0046e-6` is the gap between the finals of two starts (`z_s` and `Z0`), and `1.0424e-3` is the
stake's bar on that gap (`FIRST_HEAT3_CELL_RESULTS.md` lines 12 to 14, 19). Further, `+1.2540024e-3` was made at
`K = 2.864`, not at `2.8641865924810377` (`DL2_WASH1_AMEND1.md`; `FIRST_FILL1_RESULTS.md` item 1: at the cell's `K` the value
is `+1.2540075e-3`). The stake does not say at which `K` lane W is read for line B.
Fix: G-Z99 compares the last grid point's value with `+1.2540024e-3` at `K = 2.864` (and the start state at `Z0` with the
record's start, named by file and line); line B's read is at one stated `K`, with the `2.864` row as the gate row, as
DL2-WASH-1 amendment 1 does.

**B3. `z_99` is not fixed: choices remain open after the number is seen.**
The stake: "the smallest `z` after which the excess stays within `1 %` of its final value at every later grid point of the
walk".
Open: (a) *which quantity*: the net excess, the absolute net, or the order coefficient `f = n_M net` (the record's two-sector
excess is an order difference that scales with the rung, `DL2_WASH1_STAKE.md` "The read"); (b) *which rung or combination*:
rungs `32, 64, 128` exist and the record's value is a Richardson value; per-point Richardson, the top rung, or each rung's own
`z_99`; (c) *the final value*: at `Z1 = 60`, the Richardson final, or with a tail past `Z1` (DL2-WASH-1 carries one); (d)
*the grid and interpolation*: the record's grid is `geomspace(0.01, 60, 8000)`, a step of `1.09e-3` in `ln z`, so `z_99` is
quantized to `4.35e-3` in `ln R` (`0.18` sigma); grid point or interpolated crossing is unstated; (e) *the `1 %`*: it is a
threshold with no derivation, which the maximal forbids as a setting; `z_90`, `z_95`, `z_99.9` are equally available and
move `z_w` by far more than the met band (`+-1.2 %` in `z`). (f) No plant tests the extraction itself (a "first `z` within
`1 %`" fault in place of "every later point" is not convicted by G-Z99's shift plant).
Fix: name the quantity, the rung (or Richardson per point, with its error), the final's definition, the grid and the
interpolation; derive the threshold from the record (for instance the walk's own Richardson error, or the bar's `sigma(ln R)`
mapped back to `z`), or state it as the one convention with its look-elsewhere cost; add a gate on a synthetic curve with a
known `z_99` that crosses into and out of the band, with the "first crossing" plant.

**B4. Line B and DL2-WASH-1 read overlapping information; the order is unstated and each order unblinds something.**
The stake: "The per-`z` excess print is bound to lane W by an amendment to `SPEC_S1X_AMEND8`, committed alone before the read";
DL2-WASH-1 is not named in "Order of work".
Evidence: DL2-WASH-1 is frozen and mid-build (`d23a1b72`: instrument under amendment 8 amendment 4, one smoke row, "No gate run").
Its unseen read is `R2 = A_on / A_off` on the same lane W cell, with `Delta W_1` switched on from `z_B`; its size is set by how
much of the excess is made or held after `z_B`. Line B's per-`z` print of the terms-off excess on the same cell shows exactly
that. Its section 5 prints S-1F against BDP Eq. (136), which "agree only where the excess is frozen past `z_B`": DL2's read
speaks to where the excess freezes, that is to `z_99`. Either order spends one blind read.
Fix: state the order. Recommended: line B's print is made after DL2-WASH-1's read is committed, and the stake says which of
DL2's prints were seen and what they tell about `z_99`; or, line B first with its per-`z` print sealed (hashed, committed,
unread by the host) until DL2-WASH-1's read is committed. Either way, the amendment to `SPEC_S1X_AMEND8` must not collide with
DL2's amendment 4 (`wframes` modes, pages, DIGESTS rows): name its pages and modes.

**B5. The hypothesis contradicts two records it stands on, and the premise that reconciles them is unnamed.**
The stake: "The tiers' records are written at the frame the matter record is written"; spine: "witness: cone_frames"; size law
"RIPPLES-2 line A, P-CLOCK".
Evidence: (i) RIPPLES-2's frozen line A-TILT fired CLOCK-KILLED: "P-CLOCK is killed as the outcome's size", because with tier `j`
read at its own frame `f_j` the tilt is `+0.032`; FIRST_RIPPLES_NOTE's table lists P-CLOCK at `n_s = 1.0320`, `16` sigma.
The stake survives this only if every tier's `u` is the *same* `1/n_H(z_w)`, which it implies but never states. (ii)
`cone_frames`: `n` frames reach `2n` cells. The pivot block is `K1 = 1.27e27` cells; a write at frame `n_H(z_w)/2`, of order
`1e5`, reaches `1e5` to `1e6` cells. RIPPLES-2 line H needs a first-frame turn of `1.34e27` (or 91 doubling frames) to close the
pivot, and RIPPLES-2's ladder closes tier `j` at frame `j`, not at one late frame. (iii) P-SURVIVE (RIPPLES-2: owed) is needed
for any `A_s` under P-CLOCK and is not named.
Fix: state the premise as a named premise (P-WRITE: every tier up to the pivot is read out into `zeta` at one frame, `z_w`,
whatever frame it closed at), with the history under which the pivot's cone is closed by then, cite RIPPLES-2's CLOCK-KILLED
and say why one common write frame does not re-open it, and name P-SURVIVE as carried. The witness `cone_frames` then reads the
object it names.

## M: major

**M1. The bar's `n*` error is underestimated.** "`Lambda` goes as `Omega_Lambda H_0^2`, Planck 2018's `0.6847 +- 0.0073` and
`67.36 +- 0.54` give `1.93 %`". Adding the two in quadrature treats them as independent; in Planck they are strongly positively
correlated. From `Omega_Lambda h^2 = h^2 - omega_m` (`omega_m = 0.1430 +- 0.0011`): `2.37 %` uncorrelated, `2.54 %` at
`rho(h, omega_m) = -0.5`, `2.66 %` at `-0.9`. Then `sigma(ln R) = 0.0275` to `0.030` and the MET edge `0.055` to `0.060`, not
`0.0475`. Also unstated: the observed excess `6.1e-10` enters the joining constant (its error, and the power it enters with);
the period-averaged spectrum is `(y^2 + v)`, `v = 1.17` (FIRST_RIPPLES_NOTE step 6), dropped from the law (`2.9e-4` in `ln R`).
Fix: take `Lambda`'s error from Planck's own `Omega_Lambda h^2` (or the chain), add `eta`'s term, write `v` into the law, and put
the edges on the recomputed `2 sigma`. Under B1, if `n*` is lane W's, replace the horizon term by the walk's own.

**M2. The window and `j*` are a systematic larger than the met band.** `j* = 58.288` (W-SHARP centroid) against the note's own
owed size, which uses `j* = 56.809` (`M u^2 = A_s ln 3 / (q j*^2) = 2.858e-12`): the two differ by `0.0514` in `ln R`, more than
the met half-width `0.0475`. W-ROOT, "the window RIPPLES-1's line R allows" (the note), moves `ln R` by `0.0551`, yet G-MU uses
it as a planted *fault*. `window_ns` takes `y` as a hypothesis range; it does not choose W-SHARP over W-ROOT.
Fix: cite the derivation that fixes W-SHARP for the size (not only for the tilt) and that fixes `x = k b` as the convention it
pairs with, or carry the window spread in the bar; make G-MU's plant an arithmetic fault (a wrong digamma, a wrong `ln K1`),
not an allowed window.

**M3. B-MET's reachability is not stated.** The met band is `3.717 <= z_w <= 3.806`, below `z_B = 3.96`. A point after which the
excess stays within `1 %` of its final is, by its definition, at or after the epoch in which the bulk of a thermal-start excess
is made, which BDP place at `z_B`. Unless the two-sector walk's net settles earlier than the one-sector efficiency's production
epoch, B-MET cannot fire, and "only the met branch of line B, unseen, weighs" leaves the stake with no line that can weigh.
Fix: state in the stake, before the read, whether the definition admits `z_99 < z_B` and why; if it does not, say plainly that
line B is a test of the hypothesis's operational frame and expected NEAR or FAR, and what each would then mean.

**M4. The look-elsewhere count is misstated.** "thirty-one tries ... land one within `+- 0.0475` of the truth with a chance near
`0.45`": `0.446` is the expected count (`31 x 0.095 / 6.6`); the chance of at least one is `0.36`. The count omits tries the
stake lists as seen: Eq. (62)'s `z_B` (`R = 2.99`), `k = 1/b` (`0.772`), the horizon's count (`0.840`), line A itself; line B is
the 35th, and the write epoch is a continuous family (`z_B` by Eq. 59 or 62, `z_90`, `z_99`, ...), not one try. The uniform
model ignores that thirty tries all fell beyond a factor `14`.
Fix: recount, list every seen try, give both the probability and the expected count, and say in one sentence what a B-MET
means against that count; state the results record's words for B-NEAR and B-FAR in advance (see M5).

**M5. The branches lack a not-read branch, and the two lines can state contradictory things.** No branch fires on a red gate or
an unfinished read, so "exactly one fires on each line" fails there. A-NEAR states "the write frame named"; B-FAR (same text
as A-FAR) states "the matter record's frame does not write the tiers"; A-NEAR with B-FAR reads both ways.
Fix: add A-NOT-READ / B-NOT-READ first in each table; say which line is the hypothesis's frame (the stake's prose makes it B,
"the frame after which the matter excess is no longer erased"); give B-FAR its own statement ("the frame the walk keeps its
excess from does not write the tiers") and say that line A then stands as a literature proxy only.

## S: should fix

**S1.** G-NSTAR checks the arithmetic of record strings; it is green by construction once the strings are copied, and its plant
(`a = 1`) does not touch the real risk (content, `g*`, the width's walk; B1). Add a gate row that reprints `n*` from its
regime's own record (the join with the stated content, or lane W's `n'`).
**S2.** The horizon's count: "`1 / S` with `S = pi (n_H a)^2` nats, is the same law times `4 / (pi a^2) = 1.0333`". With
`u = 1/n_H`, `S = pi (n_H a)^2` gives a factor `1 / (pi a^2) = 0.2583` (the note's figure); `1.0333` needs `S = pi (n a)^2` with
`n = n_H / 2`. Fix the formula or the factor; the seen `R = 0.840` uses `1.0333`.
**S3.** Line A's instrument is a Rust example (`rates_on` in `examples/dl2_wash1.rs`); the house rule names a kernel tier. State
that `z_B` is closed-form arithmetic with its referee, or name the tier.
**S4.** The stake's `M` (DL2's `1.7078e16` GeV) and OBJECT's `1.35e16` GeV at `n* = 4.29e4` differ; `z = M/T` must be one `M`.
Folded into B1's fix; say it there.
**S5.** Line B's `z_w` error is not `0`: the grid gives `4.35e-3` in `ln R`, and the rung's Richardson error moves the `1 %`
crossing; carry both in the bar for line B.
**S6.** "The survey ... asks `n_H = 6.0e5`": the stake's own arithmetic gives `6.069e5` for `R = 1`; quote one figure.

## N: notes

**N1.** `first_heat_prefreeze/z90.log` prints `z99=2.846` and `5.787` at `K = 11.43`, `55.25` for a different quantity (the zero
start's fraction falling to `0.99`). "`z_99` has not been computed by anyone" holds for the stake's quantity; rename or say so,
so no reader takes those lines for line B.
**N2.** The misfits line is right; add M-SOLVED-THEN-PREDICTED for line A, whose branch was read by hand before the text.
**N3.** `ln(1e10 A_s) = 3.044 +- 0.014` is Planck 2018 VI TT,TE,EE+lowE+lensing; name the column.
**N4.** All arithmetic printed in "Seen when this was written" reproduces to its figures.

## How blind line B is

The exact value is unseen: no per-`z` excess print of lane W at the cell exists on the record, and the only `z99` strings
(`z90.log`) are another quantity. It is not blind in order: BDP's efficiency curves and FIRST-HEAT-1's quadrature tell any reader
that a `1 %` settle point of a thermal-start excess lies at or after `z_B`, which is above the met band (M3); and DL2-WASH-1's
read, if made first, prints whether the excess is frozen past `z_B` (B4). It is not fixed: the quantity, rung, final, grid,
interpolation and threshold are all open (B3), and the regime of `n*` alone moves `ln R` by up to `1.7` (B1).

## Verdict

Do not freeze. The arithmetic is right at the stake's point, and line A's seen A-NEAR is faithfully disclosed, but line A's
branch is decided by which `n*` is taken (NEAR at either measured-horizon join, FAR at the walk that gives `K`), G-Z99 reads the
record's numbers as quantities they are not, `z_99` has six open choices, and the read order with DL2-WASH-1 is unstated though
each order spends the other's blindness. Fix B1 to B5 in one pass (one regime for `n*`, `M`, `K`, `g*`; G-Z99 at `K = 2.864`
against the right strings; `z_99` defined to the bit with a derived threshold and an extraction plant; the order with DL2-WASH-1
written; P-WRITE and P-SURVIVE named against RIPPLES-2's CLOCK-KILLED and `cone_frames`), recompute the bar under M1 and M2,
recount M4, add the not-read branches, and freeze.
