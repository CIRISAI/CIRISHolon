# SPEC_HAND5_ELECTRON, addendum 1: the read's place in the beat and the turn of the axes (a check on the host)

Committed alone, before its code. It changes nothing in the contract or its amendments and reads nothing on the device.
The lead session's word, 2026-12-14.

## What was already seen

The staked read at `lambda = 1` (`HAND5_ELECTRON_RESULTS.md`, 98972634): the three axes `X = 0.021411882, 0.020993026,
0.021704880` at levels 3 and 4, spread `7.119e-4` (G-W7 red, NOT READ); at `lambda = 0` the axes agree within `5.72e-9`.
Nothing else about the axes at `lambda > 0` has been computed.

## The statement under check

The read is taken once a beat, at one boundary of the beat: `W = E_l D_2 D_1 D_0 E_r`, the right `E` before the first
frame and the left after the last (amendment 1 of the stake). `beat_list()` in matrix order is `F(2,0,1) F(1,2,0)
F(0,1,2)`. The beat started at its second frame is `F(0,1,2) F(2,0,1) F(1,2,0)`, and at its third `F(1,2,0) F(0,1,2)
F(2,0,1)`: each is `beat_list()` with every axis turned one place, `a -> a + 1` (second) or `a -> a + 2` (third), and the
read `m = lambda G / 3` is the same function under the turn (`G` sums `4 (1 - cos k_a) + (1 - cos 2 k_a)` over the three
axes). With `R` the spin rotation `R sigma_b R^dagger = sigma_{b+1}` (`lorentz3::cyc_rot`), the carrier on the beat started
at its second frame, with its read at that beat's boundary, is `W_2(k) = R W(T k) R^dagger`, `(T k)_a = k_{a+1}`; every
vertex dressed as the stake has it turns the same way, and the readout's `sigma_j` turns to `sigma_{j+1}`. So:

**`g^{(2)}_{j+1}(l) = g^{(1)}_j(T l)` and `g^{(3)}_{j+2}(l) = g^{(1)}_j(T^2 l)`**, the electron's point integrand (section 4,
the instrument `holon_unify::hand5e` with the beat's list as a parameter: its chain, its band, `Q`, the steps), for every
`j`, every `l`, every `lambda`.

## The check

At the 20 points of `points_gw1.txt` (as `l`), at `lambda = 0.5` (off the staked strength) and at `lambda = 0`: both
identities within `1e-12 (1 + |value|)`; the 20 residuals reported for each, and the largest. Reported beside it, deciding
nothing: at the same points, `g^{(1)}_j(l)` against `g^{(1)}_{j+1}(T^{-1} l)`, which the identity would make equal if the
first-start carrier were itself symmetric under the turn. The check is the referee's alone (`examples/hand5e_checks.rs`,
mode `cyc`), built and run through the scheduler on one thread.

witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat`
