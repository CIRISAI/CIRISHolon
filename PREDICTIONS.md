# Predictions

What the frame says experiments will find. Each line gives the number, who can measure it,
and the engine record it comes from. `FRAME.md` says what the frame is.

## In the sky

**1. Dark energy never changes.** Its equation of state is `w = −1` at every redshift, and
the cosmological constant is `3 / N²` with `N = 9.242892e60` cells (`1.026028e61` Planck lengths). DESI's third data
release and Euclid measure `w`.
Record: `conformance/omega/FRAME_SUMMARY.txt`.

**2. Dark energy's share follows one curve.** The horizon grows as `n / N = tanh(3t / 2N)`
and dark energy's share is `(n / N)²`. Today it is `0.685`. It reaches `0.81` in `3.41`
billion years and `0.98` in `17.13` billion years. The Hubble rate falls toward
`55.78` km/s/Mpc and stays there.
Record: `conformance/omega/FRAME_SUMMARY.txt`.

**3. Neutrinos are in the normal order, and light.** The three masses are `2.24`, `8.94`
and `50.18` meV. They add up to `61.36` meV. The inverted order would add up to `101.26`
meV, and the frame rules it out. JUNO measures the order. DESI, Euclid and CMB-S4 measure
the sum.
Record: `conformance/omega/FRAME_JOIN1_RESULTS.md`.

## At colliders

**4. Partner particles between 0.8 and 2.8 TeV.** The three forces meet at the epoch when
matter began only if the partners of the known particles have masses between `833` and
`2,764` GeV. The LHC and its high-luminosity run search this range. The window is computed on
one particle content throughout; the couplings alone, without the matter epoch, give `728` to
`5,804` GeV.
Records: `conformance/unify/ONE_CONTENT1_RESULTS.md`, `conformance/unify/RUNNING1_RESULTS.md`.

**5. One coupling for three forces: 1/26.** At the meeting point the three couplings agree
to `0.49%`, with a common value `1 / 26.025` at 3 TeV partners and `1 / 25.18` at 1 TeV.
Sharper measurements of the strong coupling at the Z mass test this.
Record: `conformance/unify/RUNNING1_RESULTS.md`.

**6. A large ratio of the two Higgs fields.** The read that made matter is the tau
lepton's coupling, `0.4` to `0.7` at `1e16` GeV. That is a ratio of the two Higgs fields' vacuum values
(tan β) of `45` to `55`. Searches for heavy Higgs particles decaying to tau pairs, and
the rare decay of the B-s meson to two muons, measure it.
Record: `conformance/omega/FRAME_JOIN1_RESULTS.md`.

## Deep underground

**7. The proton is stable at tree level.** One symmetry forbids its decay. A wall across one more
direction, at the horizon, keeps that symmetry: 3,649 of 3,851 versions solve.
Hyper-Kamiokande and DUNE search for the decay, and a sighting of it kills this.
Record: `conformance/unify/TRIPLET_C1_RESULTS.md`; Lean, `ProtonWall.proton_tree_level`.

**8. A right-handed neutrino exists.** The charges of matter fit the sixteen of SO(10):
fifteen known pieces and one more with no charge under the three forces. Its mass is at
the epoch when matter began, `1.25e16` to `1.85e16` GeV.
Records: `conformance/unify/CHARGES1_RESULTS.md`, `conformance/baryo/overshoot1/CONST_TAU_WALK.md`.

**16. Double-beta decay is slow.** The effective neutrino mass in neutrinoless double-beta
decay is at most `5.87` meV. It follows from prediction 3 and is not independent of it. A decay
seen above that mass at every nuclear estimate ends it; a search that sees nothing ends nothing.
LEGEND-1000, nEXO and CUPID search for the decay.
Record: `conformance/omega/DBETA1_RESULTS.md`.

## In the laboratory

**9. The law of step order.** Take the frame's two-sector walk, read in steps. Do the read first and
the travel second, then the other way round. The two results differ by the change in the
read's strength from one step to the next, times how sensitive the result is to the read's
rate. When the read's strength is constant, the two results are exactly equal. Shown for this model only (campaign 67). A quantum
processor running the model with a tunable measurement strength tests it directly.
Record: `conformance/baryo/overshoot1/CONST_TAU_WALK.md`.

**10. Matter and antimatter differ by step order, with no new phase.** The matter left
over in the universe needs no phase in the neutrino mixing, so the phase DUNE and Hyper-Kamiokande
measure does not test it; items 3 and 11 do. Both sectors read alike give exactly zero (`FRAME_CHECKS1_RESULTS.md`).
Record: `conformance/baryo/overshoot1/CONST_TAU_WALK.md`.

## When matter began

**11. The origin of matter is at the unification scale.** `1.25e16` to `1.85e16` GeV in the first run, `1.88e16` GeV in the staked run (`1.519e4` frames per expansion time, `1.686e4` Planck times; the first run's range is
`5.01e4` to `2.30e4` frames per expansion time, `5.56e4` to `2.55e4` Planck times). In the staked run the left-over matter fixes
the final horizon at `1.783e61` cells (`1.979e61` Planck lengths), `1.929` times the measured `9.243e60` (`1.026e61`): inside the staked band `1/2` to `2`, `3.6 %` from its upper edge, the band narrower than the propagated input uncertainty (factor `1.6` at one sigma).
Records: `conformance/baryo/overshoot1/CONST_TAU_WALK.md`, `conformance/omega/FRAME_JOIN1_RESULTS.md`.

## Staked in the engine, reading now

These are predictions written down before their runs. The runs are in progress.

**12. The order coefficient at stronger washout.** From the closed form alone:
`0.3508`, `0.3523` and `0.3536` at washout 50, 55 and 60. It passes `3/8` at washout 261
and keeps rising as the logarithm of the washout.
Measured: `0.35040`, `0.35195` and `0.35335`, each within `0.0004` of the formula. The staked
crossing at washout `55.2` reads `55.24`.
Records: `conformance/unify/ORDER_LIMIT1_RESULTS.md`, `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`.

**13. The strong force on the chain.** With SU(3) links, the lightest meson has mass
`3.7236` in units of the coupling, and the string between two colour charges pulls with
`4/3` of the unit force; with SU(2) links, `3/4`.
Measured: the string pulls with `0.749997` for SU(2) and `1.333328` for SU(3), and every state is
a colour singlet. On the coarsest lattice the SU(3) meson reads `3.782`; the matrix-product
instrument takes it to the continuum.
Records: `conformance/unify/LINKS1_STAKE.md`, `conformance/unify/LINKS1_RESULTS.md`.

**14. The size of a cell.** One natural unit of record per cell would make a cell two Planck
lengths wide; the walk's measured entropy gives `3.25` to `3.71`, central `3.53`.
Record: `conformance/unify/CELL1_STAKE.md`.

**15. Four qubits.** Every state of four qubits has a stabilizer fidelity of at least
`0.23636`. The search for one below `0.25` decides whether stabilizer fidelity multiplies
for all states.
Record: `conformance/rank/STABFID6B_PREREG.md`.

## The numbers in one table

| # | Prediction | Number | Measured by |
|---|---|---|---|
| 1 | Dark energy's equation of state | `w = −1` | DESI, Euclid |
| 2 | Final Hubble rate | `55.78` km/s/Mpc | supernova and galaxy surveys |
| 3 | Sum of neutrino masses, normal order | `61.36` meV | DESI, Euclid, CMB-S4, JUNO |
| 4 | Partner particle masses | `833` to `2,764` GeV | LHC |
| 5 | Unified coupling | `1/26.025` | precision strong-coupling data |
| 6 | Ratio of the Higgs fields | `45` to `55` | LHC, B-meson decays |
| 7 | Proton decay | none at tree level | Hyper-Kamiokande, DUNE |
| 8 | Right-handed neutrino mass | `1.25e16` to `1.85e16` GeV | the matter excess itself |
| 9 | Step order with a constant read | difference exactly `0` | quantum processors |
| 10 | Mixing phase the matter excess needs | none | DUNE, Hyper-Kamiokande |
| 11 | Final horizon from the left-over matter | `1.783e61` cells (`1.979e61` Planck lengths) | the measured `9.243e60` (`1.026e61`) |
| 12 | Order coefficient at washout 50, 55, 60 | `0.3508`, `0.3523`, `0.3536` | the engine |
| 13 | SU(3) meson on the chain | `3.7236` | the engine |
| 14 | Cell width | `3.25` to `3.71` Planck lengths | the engine |
| 15 | Lowest four-qubit stabilizer fidelity | at least `0.23636` | the engine |
| 16 | Effective mass in double-beta decay | at most `5.87` meV | LEGEND-1000, nEXO, CUPID |
