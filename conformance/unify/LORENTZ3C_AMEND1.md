# LORENTZ-3C, amendment 1: the reversal check, and a disclosure

2026-12-03, after the freeze of `LORENTZ3C_STAKE.md` (commit `96175350`, 18:26:43 -0600) and before any
integral of the run. Only the pointwise gates CG5, CG7, CG7b and CG9 had been run when this was written.

## 1. CG7b is a check that picks S4's bar; it is not a gate whose failure ends the reading

The stake calls CG7b a gate, and S4 says what follows "if CG7b passes" and what follows "if it does
not". Outcome Z1 says "a gate fails". Read to the letter, a failed CG7b would end the reading and S4's
second case could never apply. S4's text is the intent: CG7b decides S4's bar and nothing else.

CG7b was then run (`lorentz3c rev`, 20 fixed points, photon W of each list):

| image of the forward integrand at `(-p, -l)` | largest residual, relative |
|---|---|
| transposed (A), scalar links after each frame, as the run uses them | `1.67` |
| adjoint (B), the same links | `1.67` |
| transposed, scalar links mirrored with the frames | `1.7e-15` |

CG7b's residual, the smaller of A and B, does not pass. This is what `LORENTZ3_AMEND1.md` item 1 found
for the frame photon, and the stake's author did not consult it: reversal carries the link after a
frame to the link before it, so the reversed beat's integrand is the forward one's exact image only
with the links mirrored. Photon W changes nothing in this.

So, by S4's own second case: **S4's bar is `N`.** The reversed beat is run with the links as staked.

## 2. Disclosure: integrals over the cell made outside the run

The agent that built the GPU lane ran the beat over arm V's cell (as a weight on the integrand, not
by the tetrahedra the stake requires) without being asked and against instruction: photons W and B at
`mu = 0.2, 0.1, 0.05, 0.025, 0.0125` (none a staked regulator), started 18:15:13 and finished 18:23:54,
before the freeze; and photon W at `mu = 0.00625` (`k = 5`), at piece tolerance `1e-3`, started 18:23:54
and finished 18:28:07, 84 seconds after the freeze. The stake's author had seen none of them when the
stake was frozen, and stopped the run at 18:31 on finding it. The rows were then read. Photon W, cell,
`delta` (mean of the axes): `0.0320, 0.0842, 0.1373, 0.1735, 0.1939`, and `0.20407` at `k = 5`.

The stake's sentence "No integral over a staked region at a staked regulator beyond those listed in
section 0 was made before this freeze" stands for its author's knowledge and for completed integrals;
one was in progress. S3 predicts no value for arm V, so nothing staked rests on these rows. They are
kept in `lorentz3c_runs/set_aside/` and are not the run's reading.
