# LORENTZ3, amendment 2: made before any integral on the beat is read

`LORENTZ3_STAKE.md` and amendment 1 stand. No integral on the beat has been read. This amendment
records a fault found by a certificate, what replaces the faulty code, and which filling the run
uses.

## What happened

1. **G1 holds.** The sixteen single-frame pieces through the new path equal LORENTZ1's stored values:
   fifteen on all thirteen printed digits, one differing by `1e-14` (`lorentz3_runs/*_frame_*`).
2. **A fast path was built.** Each sub-step is computed once per point and the cubature runs on
   threads with a fixed order of summation. It gives `A(0.2) = 0.1585553311486` on the single frame,
   the stored value, and equals the first path to `1.1e-15` at every test point (T16, T17).
3. **A certificate failed.** Three equal frames taken as one beat (`triple_list`) is the single
   frame's walk. On it the multi-frame closed form gave an integrand with an imaginary part of
   order `10` at real fugacity, where the single frame's is real to `1e-14` (T19). The first values
   computed on the beat with that form (`A` of `2.05` at `mu = 0.2` and `4.32` at `0.1`) are
   artifacts of the same fault and are not readings.
4. **A reference was built from the time-domain definition** (`lorentz3_ref.rs`): explicit sums over
   the separation of the two vertices in frames, the particle forward and the hole backward. It
   equals the single-frame code to `7.6e-16` (R1) and satisfies the aliasing identity for three
   equal frames, `G1_beat(z^3) = (1/3) z^-2 sum_r r G1_frame(z r)` over the cube roots of unity, to
   `1.2e-14` (R2). The first closed form differs from it by order one on every three-frame list (R4).
   Its two faults: the same-beat term with the out-vertex later than the in-vertex is a particle
   line and was given to the hole; and a weight `z^-delta` was applied that the sum does not contain.

## What replaces it

The integrals are computed with a closed form that equals the reference to `1e-10` on every list
(test R5, asserted), and with no other. G1 is rerun through it. Gate added, **G9**: R1, R2 and R5
hold. The pointwise readings of amendment 1 that used the first closed form on three-frame lists
(T11 on the beat, T13, T14, T15) are rerun with the corrected form before any integral is read.

## The filling

The aliasing identity holds where the frame's eigenphase at the internal momentum is below `pi/3`,
and fails by order one above it (R2's unasserted point, `2.4`). Sampling once every three frames
folds the eigenphase by three, so above `pi/3` the beat's lower band is the frame's upper band: the
beat and the frame fill different states.

The stake's section 3 fixes the filling for this run: the lower band of the beat matrix `U_P(k)`
at every `k`. On the cycled beat the two bands meet only at its 36 nodes, so this filling is
defined everywhere else. The run proceeds on it, unchanged.

For three equal frames the beat's filling is not the single frame's vacuum. The instrument
therefore does not use `triple_list` as a certificate of the integrated `A` and `B_j`; its
certificate there is R2, pointwise and inside the unfolded region.

## Opened

**Campaign 108, the vacuum of a three-frame beat.** Deliverable: the two fillings stated and
compared on the cycled beat, the beat's lower band (this run) and a filling carried frame by frame;
the one-loop speed shift under each; and which of them the walk's own read selects. It is the same
question the chemistry tier needs answered for an electron's propagator.
