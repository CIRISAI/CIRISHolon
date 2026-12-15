# HAND-7 stake, adversarial review before freeze

Stake: `conformance/unify/HAND7_STAKE.md` at c6288453 (branch `hand1/h5-electron`); matrix check cdc0925c.
Read: the stake end to end; `HAND5_STAKE.md` sections 2 and 3, `HAND5_AMEND1.md`, `HAND5_ELECTRON_RESULTS.md`;
`HAND6_STAKE.md` (origin/hand1/hand6-run) sections 2, 3 and 6; `StraightLine.lean` steps 2 and 4 (`frame_turn`,
`beat_turn`, `Step4`), `Locks.antiparticle_frame`, `ReadLeak.lean`, `ReadLaw.lean`, `MirrorCarrier.lean`;
`hand5e.rs` `per_frame_w`, `per_frame_factor`; `hand5e_checks.rs` `turn7`; `lorentz3.rs` `beat_list`.

My own arithmetic: an independent node script rebuilding `per_frame_w` from the stake's section 2 (frames
`[2,0,1] [1,2,0] [0,1,2]` in matrix order, hops `exp(-i al k_a sigma_a)`, `E_f = mix(m_f / 2)`), at
`lambda = 0, 0.25, 0.3, 0.37, 0.5, 0.6, 0.83, 0.9, 0.95`. No number below was taken at `lambda = 1`.

Totals: **B 4, M 8, S 5, N 4.**

## B: blocking a freeze

**B1. The carrier has massless points off the origin at every strength; G-V5 is red by algebra.**
Stake: "G-V5 ... smallest gap at least `0.05`, else NOT READ"; and (section 2) `W_f = E_f diag(F_f, F_f^dagger) E_f`.
Evidence. (a) Exact: at the 8 corners `(±pi/2)^3` every frame is a half-turn, `tr F_f = 0`, so `F_f^2 = -1` and
`D_f tau_x D_f^-1 = -tau_x`; then `E_f D_f E_f = D_f E_f^-1 E_f = D_f`. The read cancels identically inside every frame,
and `W = diag(U, U(-k))` there, with eigenvalues `{1, 1, -1, -1}`. Checked: `||W_f - D_f||_max = 0` (`5.6e-17`) at
`lambda = 0.6`; phases `0, 0, ±pi` to `3e-9` at `lambda = 0, 0.25, 0.6, 0.83, 0.95`. In HAND-5 the same corners
carried `m = 6 lambda` and were the smallest gapped node (`0.283` at `lambda = 1`). (b) Numerical: a further 8
closings near the body diagonals, `(±t, ±t, ±t)`, moving with the strength: descent to half-gap `~1e-7` at
`t = 0.660, 0.650, 0.626` for `lambda = 0.3, 0.5, 0.83`; on the line `(t, -t, -t)` the half-gap on a `1e-4` step falls
to `1.5e-4, 3.9e-5, 1.8e-4, 1.3e-4` at `lambda = 0.25, 0.6, 0.83, 0.95` (the step's own resolution). These are point
closings of the class protected by the antiunitary symmetry of M2 (`Theta^2 = -1`, phases `phi -> -phi`): in three
dimensions such points are generic and cannot be lifted by a small change of the read.
So HAND-6's precondition (one massless point, every other cone gapped) fails on this carrier, and outcome 1 is
forecastable from section 2 alone.
Fix. The stake records (a) as seen, with the identity, and the lead decides the carrier before the freeze. The
mechanism is the straddling placement: with the read on both sides of each frame, a half-turn frame passes `E_f`
through as `E_f^-1`. For any placement, the net mass at a corner is the signed sum of the `E` angles with the sign
flipped at each half-turn frame passed; the staked placement makes that sum zero. A one-sided placement
(`W = prod E_f D_f`, or the read between frames) gives `m_1 - m_2 + m_3` at the corners, nonzero. Whatever carrier is
chosen, G-V5 is first run on the referee as a pre-stake check, and the closings in (b) are located by it.

**B2. G-V0 does not make the electron's three axes alike; section 5 lets a red G-V7 be read two ways.**
Stake: "By G-V0 the axes are alike identically: G-V7 is a check of the instrument"; section 5: "a red G-V7 is the
instrument's fault".
Evidence. The conjugator `W_1(k)` is neither block-diagonal nor spin-diagonal. Under `W -> W_1 W W_1^-1`:
(i) the thing-block weight that selects `Q` is not invariant, so `Q' != W_1 Q W_1^-1` in general; (ii) even with
`Q' = W_1 Q W_1^-1`, the Gram basis is `{Q', Q' sigma_j Q'}` and `Q' sigma_j Q' != W_1 Q sigma_j Q W_1^-1`, so the
`c_j` of the Gram readout are not carried; (iii) Route R's time positions move by one frame (the `E` at the wrapped
slot `N` becomes another frame's), which changes the contact/loop split; (iv) with the field on, the conjugator is the
dressed frame `W_1[A]`, whose own vertices add terms to `V`, so the off-shell `Sigma` is not conjugated. What the
similarity carries is the dressed spectrum: pole positions and filled-band totals. HAND-5's own record is the warning:
its axes split by `7.12e-4` because of where in the beat the read sits.
Fix. Either derive, before the freeze, that `delta_f` is a functional of the dressed spectrum alone (and redefine
the readout so that it is), or keep G-V7's electron clause as HAND-5's G-W7 was: a gate whose red fires NOT READ and is
reported as the carrier's, not the instrument's. Delete "a red G-V7 is the instrument's fault" for the electron.

**B3. G-V6 is red by construction.**
Stake: "At every point the read evaluates, `Q`'s two bands have thing-block weight at least `0.55` and the other two at
most `0.45`; else NOT READ." The read evaluates `Q` at every loop point (`Phi` the phase of `Q`'s particle band at `-l`).
Evidence. On 4,000 uniform zone points the clause fails at a fraction `0.091` (`lambda = 0.5`), `0.084` (`0.83`),
`0.093` (`0.9`). The mixing angle per frame reaches `m_f / 2 = 5 lambda / 3` (`G_f <= 10`), past `pi / 4`, where the
blocks are fully mixed, so thing-block weight is not a continuation from `lambda = 0` over the zone.
Fix. Define `Q` by continuation in `lambda` (track the eigenprojectors from `lambda = 0`) at the external points only,
and define the band used for `Phi(-l)` by a rule that exists at every `l` (for example by the sign of its phase, which
the pairing of M2 makes well-defined off the closings); gate the external points only, with the derivation of why that
suffices.

**B4. The mirror is changed from HAND-5's, and the witness cited contradicts the record.**
Stake: "The frame's mirror. By the frame's own CPT (`step4`, `antiparticle_frame`): the mirror's frame in the same slot
is `F_f(k)^dagger`"; "The fields. As HAND-5 section 2".
Evidence. (a) HAND-5 section 2, frozen: the mirror `U(k)^dagger` "is not the antiparticle frame
(`Locks.antiparticle_frame`); a Dirac mass between a thing and its antiparticle would break charge." HAND-7 cites that
lemma for its mirror and keeps HAND-5's same-charge fields; both cannot stand. (b) `antiparticle_frame` states
`theta (U F)^-1 = F U`: the order of read and travel. It says nothing about `F_f^dagger` sitting in the same time slot.
(c) The per-frame adjoints in time order make the mirror block `F_3^dagger F_2^dagger F_1^dagger = U(-k)`, not HAND-5's
`U(k)^dagger = U_rev(-k)`. Its dispersion differs from the thing's at the same `k`: `omega(U(k)) = 2.597406`,
`omega(U(-k)) = 2.276417` at `k = (0.7, -1.1, 0.4)`; `1.717231` against `1.284578` at `(1.3, 0.2, -2.0)`; equal near the
origin (`0.412048` at `(0.1, 0.05, -0.08)`). HAND-5's mirror was degenerate with the thing at every `k`
(`cos Phi = cos omega cos m`). Here `m_f` couples non-degenerate bands away from the origin, so it is not a Dirac mass
there. This is a change of the carrier's physics, and it is not stated.
Fix. Name the mirror for what it is: `U(-k)`, each frame's adjoint, `F_f^dagger = F_f(-k)` (the palindrome). Drop
`antiparticle_frame` as its witness, or state the charge it carries and what G-V2 must then show. Record the
departure from HAND-5's `U^dagger`, and the non-degeneracy, in section 0.

## M

**M1. The dressed identity: it holds as an operator similarity, but the stake shows only the bare one.**
Stake: G-V0 checks `R W(Tk) R^dagger = W_1 W W_1^-1` on the bare matrices only.
Evidence. On the lattice with a static field, `R W_f[A](T.) R^dagger = W_{f+1}[TA]` holds hop by hop when four things
are true: (i) the link dresses each hop by its own axis with the same convention on every axis; (ii) the field's
momentum `q e_j` and polarisation `a` turn with `k` (`j -> j + 1`, `a -> a + 1`); (iii) the scalar phase sits at every
frame's end; (iv) each `E_f`'s vertices come from that frame's own `m_f` only. The stake's text meets (iii) and (iv);
(i) and (ii) are not written. Then the turned dressed beat is `W_1[A] W[A] W_1[A]^-1`, and the dressed spectrum, which
gives light's zone total, is alike on three axes. The pointwise integrand `S_{j,a}(k)` is not shown alike. The
conjugator couples `k` and `k + q`, so it can move weight between modes. HAND-6's principal value excises a sphere,
and a change of excision moved light's value by `21 b`. Pointwise moves near the origin therefore matter, though
`W_1(0) = 1` limits them.
Fix. Write (i) and (ii). Add G-V0(b): at the 20 points of `points_gw3.txt` (off `lambda = 1`), the first- and
second-order dressed vertices of the turned carrier against `W_1`'s similarity with its own vertices, below `1e-12`.
Add G-V0(c): `S_{j,a}(Tk)` against `S_{j+1,a+1}(k)` pointwise. If (c) fails, G-V7 on light is a real gate, not a check.

**M2. The partner gate is gone; the pairing it guarded still holds, by a different identity.**
HAND-5's G-W8 (`tau_z W tau_z = tau_x W^dagger tau_x`) "holds exactly when the mirror is `U^dagger`"; it fails here.
The vacuum ("two eigenvectors with phase in `(0, pi)`") still needs the phases to pair. They do pair. From
`W_f(-k) = tau_x W_f(k) tau_x` and `W_f^T = (sigma_y tau_x) W_f (sigma_y tau_x)` one gets
`tau_z W tau_z = sigma_y conj(W) sigma_y`, an antiunitary `Theta = sigma_y tau_z K` with `Theta^2 = -1`. Checked:
phases pair within `1.4e-13` at 200 points (`lambda = 0.37, 0.83`).
Fix. State this identity in section 2. Gate it as G-V8's replacement for G-W8, with a plant: P-V1's copied mirror, or
a sign flipped on one `E_f`.

**M3. G-V5 imports machinery from the once-a-beat carrier that does not hold on this one.**
HAND-6's G-Z0 uses `cos Phi = cos omega cos m`, the strip as complex zeros of `1 - cos^2 omega cos^2 m`, and the
ridge bound `max(dist(omega, pi Z), dist(lambda G / 3, pi Z))`. It reproduces the survey's `0.11104` and `0.0687`, and
it sizes the grid `N` from `delta_lambda`. None of these is true of `W_3 W_2 W_1`. HAND-6's plant P-Z0 sits near a
closing of the old carrier at `lambda = 0.82`.
Fix. Restate G-V5 on the 4 by 4 characteristic polynomial, with the strip from its discriminant's complex zeros, and
derive a grid rule from that strip. Give G-V5 its own plant.

**M4. P-V3 cannot convict G-V3 if the plant enters both sides.** G-V3 compares the closed form with its time-domain
reference. If both take the last `E`'s place from one definition, moving it moves both. Fix: say which side the plant
enters, and that the other is built independently.

**M5. P-V6 is ill-posed.** At a threshold of `0.4`, three bands can qualify, and `Q`'s rank is undefined. "G-V6 must
fail ... or the read must move" leaves the case where neither happens without a verdict. G-V6 has no plant at its own
number. Fix: plant at G-V6's own bar (for example, admit one band of weight in `(0.45, 0.55)`), with a single
convicting condition.

**M6. Gates without plants.** G-V4 has none. G-V9 does not name HAND-5's device plants (GP2 `-fmad=true`, GP7 trap
flag). Fix: name them.

**M7. "`Q`'s particle band" is undefined.** `Q` has two bands; the one whose phase is `Phi(-l)` needs a rule (see B3).

**M8. RUNS is defined at the origin only.** HAND-6's outcome 2 reads `mu_O` at the origin. With closings elsewhere (B1),
any logarithm comes from them. G-V5 would fire first, but the outcome list should say so.

## S

**S1.** `beat_leak` is a statement over the whole beat. The per-frame split (`sum_f G_f = G`, "a frame's own five
hops leak `G_f / 3`") is `List.sum_append` over `subs = frame 0 ++ frame 1 ++ frame 2`. Cite it that way, or add the
lemma.

**S2.** G-V1's light clause, "and its reflection", does not name the reference. Give the mirror block's `lambda = 0`
reference explicitly: `pol_integrand_l(beat_list(), field, -q, -k)`, with the field's sign under `k -> -k`.

**S3.** The outcome table has no resolution margin. HAND-6 formed a sign only where `|d| > N_gamma + e_f`. Carry that
rule over.

**S4.** "No code for this stake's read exists." `per_frame_w` and `per_frame_factor` exist (cdc0925c). Say that the
carrier's code exists and the read's does not.

**S5.** "`f = 1, 2, 3` in time (block 2 acts first)" sits beside code that names the conjugator `W2` (the block
index). Give the map between the two labellings once.

## N

**N1.** The bare turn, checked independently: `W_first W W_first^-1` holds to `9.2e-16` (`lambda = 0.37`) and
`1.4e-15` (`0.83`) at 200 points; `W_last^-1 W W_last` fails at `1.96`.

**N2.** P-V0 convicts G-V0: worst `0.92` at `lambda = 0.6`.

**N3.** Pages 502 and 503 are the next free pages after HAND-5's 500 and the electron's 501.

**N4.** The per-beat read equals HAND-5's: `sum_f m_f = lambda G / 3`.

## Verdict

Not ready to freeze. The bare turn identity is right, and on the dressed carrier it holds as an operator
similarity. That makes light's zone total alike on three axes, once the dressing conventions (i) and (ii) of M1 are
written down. It does not make the electron's readout alike (B2). The carrier itself fails the read's precondition
by algebra. With the read straddling each frame, every half-turn frame cancels its own read, and the 8 corners
`(±pi/2)^3` stay massless at every strength. Further point closings move along the body diagonals. G-V5 is
therefore red before any integral (B1). G-V6 fails on about 9 % of the zone at every strength I checked (B3). The
mirror is now `U(-k)`, not degenerate with the thing, and its cited witness contradicts HAND-5's frozen text (B4).
The placement of the read is the lead's to rule. The corner cancellation is an identity and goes into section 0 as
seen.
