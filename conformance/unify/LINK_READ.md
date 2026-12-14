# LINK-READ: the read carries the link, so a longitudinal link is pure gauge

witness: `LinkRead.spectrum_kept` (`lean/CIRISHolon/LinkRead.lean`: 25 theorems, zero errors, no `sorry`; three
planted false statements refused with three errors). Spine: `StraightLine.gturn` (the read's turn at a sub-step,
`1 - cos(m k)`), `Contact.kept_iff`. Campaign 44, the first owed edge of `STEELMAN.md` ("the hand"). No stake:
nothing here is a read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BARE-CHARGE, M-VOLUME-SCALE, M-COND-PROBE. The sector the plant acts on is the Lean statement itself: each planted
statement is false and the checker refuses it (three plants, three errors).

Further contacts, each discharged: M-LOOP-BLIND (no loop is integrated here; the loop is owed below as a stake);
M-BARE-CHARGE (the dressing is the link's phase on a matrix, not a charge read bare or dressed); M-VOLUME-SCALE (every
theorem holds on any finite set of sites, with no volume in it); M-COND-PROBE (nothing is probed inside a condition;
the statements are identities).

## The finding

**The read's turn is built of the walk's own hops, so a link on the hops is a link on the read, and with it on both
a longitudinal link changes nothing: the beat's spectrum is kept for every `z`, at every order in the link, the read
and the turn.** HAND-3's stake names two pieces as the hand: "the read's contact with a link written so that a
longitudinal link is pure gauge, and the pair's weight forced by the walk". This is the first.

## Smallest piece first

1. **A link** puts a phase on every hop. A longitudinal link puts `g x / g y` on the hop from `y` to `x`: it only
   changes each site's own phase, so nothing measured may move.
2. **The read's turn** at a sub-step of `m` half-cells is `1 - cos(m k)` on a mode `k` (`StraightLine.gturn`). On
   the lattice that is `1 - (T^m + T^-m)/2`, with `T` the hop: the read is made of hops.
3. **So the link goes inside the read** the same way it goes on the walk. With it there, the dressed beat is
   `D (W R) D^-1`, the same beat seen with each site's phase turned. Same determinant, same trace, same spectrum.
4. **Left off the read**, a longitudinal link shows: on two sites a trace moves from `3` to `1`. That is the fault
   HAND-3's stake measured on single cones, `Pi_L = +1.2695` and a shift of `Z_B` of `+0.1362`.

## The theorems (`LinkRead.lean`)

| theorem | what it says |
|---|---|
| `dress_apply` | dressing puts the phase `g x / g y` on the entry from `y` to `x` |
| `dress_mul`, `dress_add`, `dress_sub`, `dress_smul`, `dress_one`, `dress_pow`, `dress_conjTranspose` | dressing every hop of a product, sum, power or adjoint dresses the whole |
| `turnOp_on_mode`, `turn_is_gturn` | the read's turn as a function of the hop is `1 - cos(m k)` on the mode with phase `e^(i k)` |
| `turnOp_dress` | the turn built of dressed hops is the dressed turn |
| `beat_dress`, `spectrum_kept` | the kept beat with the link on walk and read is the dressed beat; `det(z - K)` is kept for every `z` |
| `dress_det`, `dress_trace` | a dressed matrix keeps its determinant and trace |
| `taken_dress`, `taken_det_kept` | what the read takes over any number of beats is dressed with it, determinant kept |
| `read_off_the_link_shows` | with the link on the walk alone, a longitudinal link moves a trace, `1` against `3` |
| `turn_vertex`, `turn_contact`, `turn_vertex_origin` | the read's first and second contact with the link at a sub-step: `m sin(m k)` and `m^2 cos(m k)`; the first is zero at the origin |

Plants refused: the spectrum claimed kept with the read left undressed; the turn claimed `1 - cos k`; the first
contact claimed `m cos(m k)`.

## Convergent finding, credited

A hop term of the form `1 - cos` carrying the link like the hops: Wilson's term for lattice fermions (Wilson 1974,
1977), which the steelman already credits for the turn's form.

## The second piece: a pair is one line (`PairLine.lean`)

witness: `PairLine.weight_is_first_power` (6 theorems, zero errors, no `sorry`; three planted false statements
refused with four errors).

A contact's hole and particle are one line, forward and back. A thing is a count and a charge carrier and the read
keeps the count (`Read.count_kept`). One beat of the line: the carrier turned by the mean turn, the count and the
carrier's `z` part mixed by half the difference of the turns, then the read.

| theorem | what it says |
|---|---|
| `mix_keeps`, `mix_zero` | the mixing by `Delta` keeps the length; at `Delta = 0` it does nothing |
| `lineBeat_zero`, `lineBeat_iter` | at `q = 0` the line keeps its count and its carrier takes `Contact.beat`, beat after beat |
| `weight_is_first_power` | the pair's weight is `c(t) = n . M^t n`, the first power of one thing's share |
| `two_apart_differs` | two things read apart weigh `c(t)^2`, not `c(t)`: `c(1) = -1` against `1` at a half turn |

HAND-3 as frozen uses `c(t)^2`; its stake says the weight moves its constant by factors of 2 to 3.5. The line's
weight is the walk's.

## What it says about HAND-4's integrand

Worked by hand on 2026-12-12, before any code. Two forms were weighed.

1. **HAND-3's form with read vertices added.** HAND-3 keeps the walk's vertices and replaces each pair's sum
   `1 / (lambda_l - lambda_u)` by a weight `S(z) / lambda_l`. The read carried through the link adds a vertex on
   the carrier, the turn's generator about `z` times `r_a(k, q) = delta sum_s 2 sin(2 alpha_s (k_a + q_a / 2))
   sin(alpha_s q_a) / q_a`, which `LinkRead.dress_apply` forces through its Ward identity
   `q_a r_a = delta (G(k + q) - G(k))`, and which goes to `LinkRead.turn_vertex` as `q_a` goes to zero. The read does
   not act on the walk's two components, so in the trace its vertex is the identity there, and at `q = 0` it meets
   `P_l(k) P_u(k) = 0`. So no read vertex reaches `M_a = E2[A_a, 0]`: HAND-3's `M_a` cannot be cancelled in this
   form. The fault is the weight itself. Perturbation theory gives `1 / (lambda_l - lambda_u)` and the gauge
   identity at `q = 0` rests on exactly that; a weight put in its place breaks the identity whatever vertices are
   added.
2. **The shift of an eigenvalue of the whole beat.** The beat is the walk on the two components and the turn and
   read on the thing's state, a count and a carrier (`Read.State`), together one matrix `B(k)` on eight components.
   `LinkRead.spectrum_kept` says the dressed `B` has the spectrum of `B`; at `q = 0` a uniform link is `k -> k + A`
   on every factor, and the zone's integral of an eigenvalue does not move. So `M_a = 0` and a longitudinal link
   is pure gauge in this form by the theorem, not by a check. The read's vertex and contact enter as `B`'s own
   derivatives, the walk's as now.

**HAND-4 takes form 2.** What the form leaves to be fixed, each to be stated in the stake from the record before any
read: which eigenvector of `B` is the vacuum (the filled band with the thing's state the read keeps), and how light's
vertex carries the charge's axis `n` on the carrier (`HAND2_NOTE.md`: light reads the carrier, the read keeps the
count). With equal turns the line's weight `c(t) = n . M^t n` (`PairLine.weight_is_first_power`) is the check that
form 2 reduces to the line at `q = 0`.

## Owed

- Light's loop with this contact and that weight, integrated over the zone and read against `X_F = 0.0205139`:
  a stake after HAND-1's stage 1, which is the same loop with the read off.
