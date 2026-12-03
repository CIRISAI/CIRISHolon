# LORENTZ-3B: the one-loop electron on the beat, with light on the beat's own clock

DRAFT, not frozen, HELD: its review found the integrand's period on the beat is `8 pi` with one field per
beat, a gate that cannot fail (GB4) and a symmetry the arm does not have (GB6); its comparator waits on
`LORENTZ1P_STAKE.md`. It is rewritten after that run. Campaign 108's first run. Written 2026-12-02 after `LORENTZ3_AMEND3.md` and before
any code or integral of this arm. `LORENTZ3_STAKE.md` sections 0, 1, 5 (noise floor), 7 and 8 are used
by reference where named. Records will be `conformance/unify/lorentz3b_runs/`.

## 0. The question

LORENTZ-3's arm F kept light on the frame clock while the electron's rule repeats only every three
frames. The electron at rest then trades one whole beat of quasi-energy with a photon, and the run gave
no reading (B1). On three equal frames that channel's weight cancels once the frame's own states are
filled.

The pairing staked here removes the mismatch of clocks at its source: **one photon field per beat.**
Seen once per beat the electron is a walk with one fixed step, the beat matrix `U_P(k)`, and its lower
band is its vacuum with no choice to make. The photon is the same walk's pair, as on the single frame.
Nothing in the theory resolves a frame, so quasi-energy is conserved per beat and there is no frame-aliased
channel. The question is LORENTZ-3's: the electron's speed shift `D_P` at one loop against the single
frame's `D_1 = 0.0775832`.

This is the frozen stake's arm B with two repairs, both stated before any run.

## 1. Definitions

**Electron.** `U_P(k)` is `walk_matrix(beat_list(), k)`; filling is its lower band at every `k`
(`band_l`). `U_P` is periodic over `[-pi, pi]^3`.

**Field.** One link field over the whole beat: the list is taken as a single block (every `Sub` given
frame label 0). The vertices are `vertex_spatial_l` and `vertex_phi_l` of `LORENTZ3_STAKE.md` section 1,
the scalar potential on the one time link per beat, the contact term between any two sub-steps of the
beat on the same axis, with `D(0)`.

**Photon (repair 1: the branch).** The photon walker is `W_P(l) = U_P(l/2)^2`. With
`s(l) = (1/2) tr U_P(l/2)` (real), the photon's phase per beat is

`w_B(l) = 2 asin( sqrt(1 - s(l)^2) )`, in `[0, pi]`, so `sin(w_B/2) = sqrt(1 - s^2) = sin omega_P(l/2)`,

and `D(tau, l) = e^{-i w_B |tau|} / (4 sin(w_B/2))`, `tau` in beats, Feynman gauge, signs as LORENTZ1.
This is LORENTZ1's rule `sin^2(w/2) = S` with `S = 1 - s^2`; on the single frame `1 - s^2 = S1 - S2 + S3`
and it is LORENTZ1's photon exactly. The frozen stake wrote `w_P = 2 omega_P(l/2)`, which runs to
`2 pi`; at whole beats `w` and `2 pi - w` differ only by which sign of frequency travels forward, and
the Feynman photon takes the phase in `[0, pi]`. With `w_B <= pi` and `Omega_P <= pi` the sum
`w_B(l) + Omega_P(k)` reaches `2 pi` only where both are `pi`, at isolated points: no aliased surface.
`w_B` has a kink on the surface `omega_P(l/2) = pi/2`; the integrand is continuous across it.

**Zone (repair 2).** `W_P(l)` has period `4 pi` in each `l_j`, not `2 pi` (`LORENTZ3_AMEND3.md`): the
photon lives on the half-cell lattice the walk is stepped on. The loop integral runs over
`l in [-2 pi, 2 pi]^3` with measure `d^3 l / (4 pi)^3`, `k = p - l`. On the single frame the integrand has
period `2 pi` and this equals LORENTZ1's integral.

**Loop.** `Sigma(Z, p) = e^2 int d^3l/(4 pi)^3 [ Sigma^loop + Sigma^c ]`, the LORENTZ1 closed form with
`U -> U_P`, `z -> Z`, `w -> w_B`: one block, `delta = 0`, particle `1/(4 sh (Z e^{i w_B} - lu))`, hole
`1/(4 sh (Z e^{-i w_B} - ll))` closing inside (`lorentz3.rs` with `nb = 1`).

**Readout.** As `LORENTZ3_STAKE.md` section 2: `Z = exp(-3 mu)`,
`A(mu) = -[(1/2) tr Sigma(Z,0) - (1/2) tr Sigma(1,0)]/(Z - 1)`, `B_j` from the part odd in `p` at
`Z_B = exp(-1.8 mu)`, `p = +-0.8 mu e_j`, `delta_f,j = A - B_j`, fits `{1, mu, mu ln mu, mu^2}` on
`mu in {0.025, 0.05, 0.1, 0.2}` accepted when the three-term fit on the three smallest agrees to `1e-3`
in the intercept. `D_P = (1/3) sum_j delta_f,j`, forward beat.

**Soft points.** `sin(w_B/2) = 0` where `l/2` is a node of the beat, of either gap: 36 points in the
photon's zone, `l = 2 k_n`. Each is an integrable `1/|l - 2 k_n|` peak (the photon's lattice copies).
The electron's 36 nodes sit at `l = p - k_n` and their images under `2 pi` shifts, 288 points. The
integral layer puts a ball on each of the 324 centres and on `l = 0`, `l = p` (and their `2 pi`
images), radius `0.45` times the distance to the nearest other centre, capped at `0.45 mu`, and reports
each ball's contribution and the boxes at the depth cap.

## 2. Gates

Noise floor `N_x` and `N` as `LORENTZ3_STAKE.md` section 5.

- **GB1 (the certificate).** `frame_list()` through this arm (single block, `w_B` from the frame matrix,
  the `4 pi` zone) reproduces LORENTZ1's stored `A`, `B_0`, `B_1`, `B_2` at the four `mu` to `1e-7`
  when run at tolerance `1e-5`. No beat integral is read before this passes.
- **GB2 (periodicity).** The beat integrand at `l` and at `l + 4 pi e_j` agree to `1e-12` at 20 random
  `(l, p)`; at `l + 2 pi e_j` they differ by more than `1e-3` at one or more of the 20 (the plant of
  repair 2). On the single frame they agree at `2 pi` to `1e-12`.
- **GB3 (Ward).** `ward_residual_l` on `beat_list()` `<= 1e-12` at 20 random `(k, q)` (held: T-tests).
- **GB4 (closing).** Inside and outside closings of the one-block form agree pointwise to `1e-12`.
- **GB5 (the shell).** `(1/2) tr Sigma(1,0)` is finite, and `(1/2) tr Sigma(Z,0) - (1/2) tr Sigma(1,0)`
  falls with `mu`: its value at `mu = 0.025` is at most `0.25` of its value at `mu = 0.2` (the single
  frame's ratio is `0.153`). The `1/mu` coefficient of the diagnostic fit `{1/mu, 1, mu, mu ln mu}` of
  `A` is within `N_A` of zero.
- **GB6 (axes).** The three `delta_f,j` agree within `N` (the beat's screw symmetry, `3.3e-16`).
- **GB7 (reversal).** `beat_rev_list()` gives the same `A` to `N_A`; its `delta_f,j` are reported.
- **GB8 (capped boxes).** No box at the depth cap outside the balls at tolerance `1e-5`; the sum of the
  324 lattice balls' contributions to `A` and to each `B_j` is reported at every `mu`.

## 3. Plants

- **PB1 the unfolded photon.** `w = 2 omega_P(l/2)` in `[0, 2 pi]` in place of `w_B`. Must reopen an
  aliased surface: `A` at `mu = 0.1` exceeds twice `A` at `mu = 0.2` in size, or boxes at the depth cap
  appear outside the balls. Convicts GB5.
- **PB2 the single zone.** The integral over `[-pi, pi]^3` in place of the `4 pi` zone. Must differ from
  the staked `A(0.2)` by more than `N_A`. Convicts GB2.
- **PB3 contact dropped.** Convicts GB3 through the integrated `Sigma(1,0)`, difference above `N`.
- **PB4 closing swapped.** Convicts GB4.
- **PB5 control list.** `control_list()` as one block. Convicts GB6: its three `delta_f,j` differ by
  more than `N`.

## 4. Staked outcomes: exactly one

Cell edges as `LORENTZ3_STAKE.md` section 7: `0.9 D_1 = 0.0698249`, `0.5 D_1 = 0.0387916`, and `N`.

- **C1 a gate fails, no reading.** Any of GB1 to GB8 fails or a plant is not detected.
- **C2 the cycling does not help.** `D_P >= 0.9 D_1`, a larger slowing included.
- **C3 smaller by 2 or more, resolved.** `D_P <= 0.5 D_1` and `|D_P| > N`; a negative value is reported
  with its sign.
- **C4 consistent with zero.** `|D_P| <= N`.
- **C5 between.** `0.5 D_1 < D_P < 0.9 D_1`.

No value of `D_P` is predicted. GB6 is staked: the three axes agree.

## 5. What it decides, and what it does not

It decides whether a beat with one photon field per beat has a one-loop electron with a finite speed
shift, and what that shift is against the single frame's. It does not decide whether the world's photon
keeps the beat's clock or the frame's: arm F's finding stands that a photon resolving the frames, with
the beat matrix's lower band filled, gives no reading. The photon's 36 soft points are lattice copies
of the photon and are reported, not removed. Partners, the non-abelian part and the read are not
included. Against the laboratory bounds only an exact zero matters (`LORENTZ3_STAKE.md` section 8).
