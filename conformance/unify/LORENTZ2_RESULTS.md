# LORENTZ2_RESULTS: the partners double the electron's slowing; they do not cancel it

Run: 83 integral pieces (`conformance/unify/lorentz2_runs/`, one file each) and the summariser (`lorentz2_runs/SUMMARY.txt`), `tests/lorentz2.rs`. Stake: `LORENTZ2_STAKE.md`, committed before any engine run, after an adversarial review. Fast tests 17 of 17, including the exact identities on both walks.

## The finding

On the walk, one photon loop slows the electron against the photon by `kappa = -3.063` (LORENTZ1). Adding the supersymmetric partners, a selectron built from the walk's own resolvent and a photino that is the walker at half momentum taken twice, does not remove that. The photino-selectron loop adds `0.0885` to the electron's shift, `1.141` times the photon loop's `0.0776` and of the same sign. The total is

**`kappa = -6.558`**.

In the continuum with exact supersymmetry each loop is Lorentz-invariant and shifts no speed, so no cancellation between them was ever implied. What this measures is how much the walk's own breaking of the symmetry adds: the Yukawa loop breaks it as much as the gauge loop does. The Yukawa part is far more even across the three axes (spread `2.6 %`) than the gauge part (`24 %`).

Two exact statements hold on both walks. With the Yukawa vertex after the frame, the loop and its contact term cancel at the node, `0.140481 - 0.140481` on the split walk and `0.151407 - 0.151407` on the Cayley walk, to `2e-18`. And the selectron leaves the photon's speed alone on the split walk, by the shift symmetry of LORENTZ1's first theorem.

## Verdicts

| stake | verdict | reading |
|---|---|---|
| K1 (the total: `kappa` in `[-6.75, -6.38]`) | HIT | `-6.5584`; per axis the total shift is `0.1582, 0.1783, 0.1619` |
| K2 (the Yukawa part, vertex after the frame, in `[0.084, 0.093]`) | HIT | `0.0885434`, `1.141` times the gauge part |
| K2b (vertex before the frame: in `[0.090, 0.100]`, and `0.003` to `0.010` above K2) | HIT | `0.0949466`, `0.0064` above; the node is displaced by `-0.181` in this placement and not at all in the other |
| K3 (the Cayley arm's Yukawa part in `[0.081, 0.090]`) | HIT | `0.0853215`; fermion side `kappa = 8.0465` |

Gates: the infrared logarithm of the Yukawa loop is the continuum's (`0.01274` against `1/(8 pi^2) = 0.01267`, ratio `1.006`), and it cancels in the speed shift on every axis (largest coefficient `1.6e-4` against a bound of `1.3e-3`); inside and outside closings agree; the `3e-6` pieces agree with the `1e-5` ones to `1.1e-7`; LORENTZ1's gauge intercepts are reproduced exactly from its stored pieces. Plants: all eight detected (the coupling without its `sqrt 2`, the selectron's sign, the dropped regulator, the photino at unit weight, and the four pointwise ones).

## Reported, not staked

- The placement of the Yukawa vertex moves the answer by `7 %`. The quasi-energy at the node tells the two placements apart.
- `c_e - c_gamma = -1.99e-2` at `alpha = 1/105`.

## Owed

- The selectron's effect on the photon's speed on the Cayley arm (K3 grades the fermion side only).
- The selectron's own mass relation at its node.
- What restores the speed: the walk's limit, a counterterm, or a different carrier. `kappa = -6.56` is the size of what has to be restored.
