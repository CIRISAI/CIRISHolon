# HAND-5 note: the read's turn as a mass, and what is left of the hand

2026-12-12. A derivation note with its proof (`lean/CIRISHolon/WilsonRead.lean`, 5 theorems, three plants refused),
written before stage 1 of HAND-1 is read. No integral is taken.

## The finding

The read's turn is a mass that gaps every cone of the beat but the origin's, and it keeps the link.

- A thing and its mirror (the frame read backward, `antiparticle_frame`) make four components. A read of rate `m`
  between them gives the step `[[v . σ, m], [m, -v . σ]]`, which squares to `(|v|^2 + m^2) 1` (`dirac_sq`): at a cone
  (`v = 0`) the levels are `±m`, and they meet exactly when `m = 0` (`gap_iff`).
- The read's turn is the walk's own hop function (`LinkRead.turn_is_gturn`). Taken as the mass,
  `m(k) = h Σ_a (1 - cos k_a)` is zero exactly at the origin (`wilson_zero_iff`) and positive at every other mode
  (`wilson_pos`); carried on the link with the hops (`LinkRead.turnOp_dress`), a pure gauge leaves it unchanged.
  It is the form of Wilson's term, the walk's own.

## Why this is the route the gauge principle leaves open

The three ways tried before each met the gauge principle (`CONE_COUNT.md`, "Where the hand stands"): wear acts on
pair and vacuum alike; a cut on charged lines leaves a mass for light or a Fermi surface; the partner is gapped
where the logarithm sits. A mass is different. It is a level, not a loss: it opens a gap between the bands at each
turned cone, and a cone with a gap stops running below its mass. Built from the link-carried hops it keeps the
Ward identity, so light stays massless. Below the 35 masses only the origin's cone runs, and the origin's
logarithm is zero (`ConeCount.origin_cancels`): light's logarithm goes, gauge-invariantly.

## What is left of the hand

Light's price then depends on the masses: `delta_gamma(h)`, with the 35 cones' logarithm replaced by its value at
their masses. One speed is `delta_gamma(h*) = X_F`. The mechanism is proved; the size is owed in two parts:

1. **Light's price with the masses**, `delta_gamma(h)`, on the kernel: HAND-1's integrand on the thing and its
   mirror with the read's turn as the mass between them, at three strengths, staked after stage 1's read (stage 1
   is the massless whole zone the masses are measured against).
2. **The strength `h*` from the walk.** R-ONE (a read's rate is a Dirac mass) is used on the record, not derived
   (`KEYSTONE1_STAKE.md`, table of assumptions), and the read's strength is not fixed by the walk anywhere on the
   record. The hand is derived when `h*` is: the size `0.0205` per unit of coupling, as `STEELMAN.md` states the
   debt.

The record already names the form: NODES-READ-1 (`conformance/omega/NODES_READ1_RESULTS.md`) reads the turning law
`G(k) = Σ_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]`, zero only at the origin, and says it "has the form of Wilson's term
for lattice fermions"; its strength there is a parameter of the read model (`Γ = 1.25 h` at the 35 nodes, half-life
`142` beats). The law's form is the walk's: it is the sum over the beat's fifteen sub-steps of each hop's turn
`1 - cos (w k_a)`, four hops of one half-cell and one of two on each axis (`lean/CIRISHolon/ReadLaw.lean`,
`law_is_subs`; its one zero is the origin, `law_zero_iff`). Its strength from the walk is the rest of campaign 100b. So the hand's size and 100b are one
derivation: the turning law's strength from the walk, read through light's price against `X_F`.

## The read's strength from the walk

The record's read has two strengths, each a setting of the model where it is used: its width `e` (floor 1
`h = 0.02`, floor 2 `kappa = 0.0358`, floors 4 and 5 `h = 2/512`; `ONE_READ1_STAKE.md`, section 3) and its turn `δ`
(`δ = 3/512` on floor 5). DIAL-1 sets the history's totals (`Φ = 2`, damping `2`) as model choices
(`DIAL1_STAKE.md`). The record's theorems hold for every member of the class, so none of them fixes a strength.

**The width is derived.** The read is the walker coupled to a fresh bath bit by `exp(-i θ A ⊗ σ_x)`, width
`e = cos 2θ` (ONE-READ-1, "Dilation"). The two records it leaves in the bath overlap by exactly `cos 2θ`
(`lean/CIRISHolon/ReadWidth.lean`, `record_overlap`): the width is the overlap of the records. A cell holds one unit
of information (step 11); a read that writes its record whole into one cell leaves orthogonal records, so `e = 0`
(`one_bit_iff`), the coupling is a quarter turn, `θ = π/4` (`quarter_turn`), and the two outcomes weigh `1/2` each
(`weights_half`).

**At `e = 0` the mass at a turned mode is set by the turn alone.** One complete read a beat keeps the part of the
flavour vector along `n` and nothing else; a turn `φ` about `z` of a vector at polar angle `χ` leaves
`1 - sin^2 χ (1 - cos φ)` of it along `n`. The rate at mode `k` is `Γ(k) = -2 ln |1 - sin^2 χ (1 - cos (δ G(k)))|`,
zero at the origin and nowhere else on the cones (`ReadLaw.law_zero_iff`).

**Owed: the turn `δ`, and `χ`.** With the width derived, the read's strength is its turn per unit of the walk's own
hop turn, `δ`, and the read's axis angle `χ` (the record's `60°`). The hand's size is `Γ` at the 35 cones read
through light's price against `X_F`; deriving `δ` (and `χ`) from the walk is what remains of campaign 100b.

What the record holds on the turn: its scale is a setting on every floor (floor 1 `DELTA = 0.02`, equal to its
width, `holon-closure/src/held_reads.rs`; floor 5 `δ = 3/512`; HELD-CHARGE-1 `δ_t = (2/T)(...)`), and every read
result on the record is a ratio in which it cancels (the shares `cum / Phi`, the rent over the stationary state, the
class rates' pattern). The spine names the carrier's turn at a sub-step as `1 - cos (w k_a)` with no scale
(`StraightLine.gturn`), which is `δ = 1`; that reading, and the form `g = 1 - cos` itself (the drop of a transverse
Bloch vector's overlap with itself under the hop's rotation), are what a derivation of the turn has to show. The
read's axis: floor 4 fixes it by colour to `(1, 1, 1)` (`ONE_READ1_STAKE.md`, section 4), which on a carrier turning
about one axis is `sin^2 χ = 2/3`; the record's flavour floors use `60°` (`3/4`).

**A strength with nothing set: the read along the colour axis after each hop.** A hop of size `w` on axis `a`
turns the spin by the half-angle `w k_a / 2`; a spin with `<σ_a> = s` keeps `1 - (1 - s^2) sin^2 (w k_a / 2)` of
itself, so a read of width zero along its own direction after the hop finds it gone with weight
`(1 - s^2) sin^2 (w k_a / 2)` (`ReadLeak.hop_keep`). On the colour axis `(1, 1, 1) / √3`, the axis floor 4 fixes by
colour, every `s^2 = 1/3` and a hop leaks `(1 - cos (w k_a)) / 3` (`colour_leak`). Over the beat's fifteen hops the
leak is **`G(k) / 3`**, the record's turning law at the scale `1/3` (`beat_leak`), zero exactly at the origin
(`beat_leak_zero_iff`). Nothing in it is set: the width is the one-bit read's, the axis is colour's, the turn is
the hop's own. At the axis cones `(2π/3) e_a` it is `G / 3 = 2.5` a beat: the 35 cones' masses sit at the cell's
scale, and light's logarithm stops there.

Owed, as runs: that the record's read is this one, taken after each hop along the colour axis (floor 4 takes one
read a beat along that axis), staked against ONE-READ-1's floors; and HAND-5 at the rate `G(k) / 3`, light's price
with those masses on the four-band beat, against `X_F`.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE.

- M-PLANT-OBS, M-PLANT-SECTOR: the three plants (a doubled mass in the square, a zero mass at `(π, π, π)`, a zero
  level at every mass) are each nonzero in the sector the plant acts on, and each is refused.
- M-BARE-CHARGE: 'charged lines' names the electron lines of light's loop; no charge is read here.
- M-VOLUME-SCALE: 'lattice' is NODES-READ-1's quoted name for Wilson's term; nothing here scales with a volume.
- M-LOOP-BLIND: no loop is computed here; the loop is part 1, owed.

witness: `CIRISHolon.ReadLeak.beat_leak`, `CIRISHolon.ReadWidth.record_overlap`, `CIRISHolon.ReadLaw.law_is_subs`, `CIRISHolon.WilsonRead.dirac_sq`, `CIRISHolon.WilsonRead.wilson_zero_iff`, `CIRISHolon.LinkRead.turnOp_dress`.
