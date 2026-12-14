# Survey: the last measured gauge coupling, across the record

Read only, 2026-12-13, worktree `unify/last-coupling` at `origin/main` `e6bf01b4`. No build, no run. Arithmetic on
printed numbers only, marked "(arith)".

## The answer

**The record has one candidate for the unified coupling's value from the walk, `1/alpha_U = 8 pi = 25.1327`
(`Whole.whole_of_sixteen`: a force's coupling squared is `1/2` if the sixteen hold one whole of it), and it is
already read (HALF-1: ME-BELOW, W-MET, S-MET).** No other object on the record or in `CIRISOntology` gives a gauge
coupling's amount. The missing derivation, in one sentence: *what in the walk makes the sixteen's squared couplings
to one force sum to one whole, stated at a named scale and in a named scheme* (`Whole.lean`'s hypothesis; HALF-1's
owed scheme constant). Nothing on a certified instrument reads that, so no new stake can be placed honestly today.

## What the record derives for the couplings, and from what

| piece | value | from | file |
|---|---|---|---|
| the measured coupling | `1/alpha_em(M_Z) = 127.951` | measurement | `TABLE_ROWS1_NOTE.md` section 1; `table_rows2/one_coupling.txt` |
| the meeting scale | `M* = v_u^2 / m1 = 1.3529e16` GeV | the horizon through `m1 = rho_Lambda^(1/4) = 2.2404` meV, the Higgs value `v_u = 174.10`, a unit Dirac coupling | `TABLE_ROWS1_NOTE.md` section 1; `DERIVE_N_NOTE.md` item 3 |
| `1/alpha_U` today | `25.2511` | solved so that the two-loop run reproduces `alpha_em` at `M*` (partners 1 TeV, tan beta 50) | `table_rows2/one_coupling.txt` line 4 |
| the two derived | `sin^2 theta_W = 0.23165`, `alpha_s = 0.11793` | the same run | `TABLE_ROWS2_RESULTS.md` (b) |
| weak angle at the meeting | `3/8` | the sixteen's sums `2` and `16/3` | `Whole.weak_angle`; GROUP-1 |
| the meeting scale's own band | `1/alpha_U = 25.4216` at `1.08e16`, `25.0099` at `1.86e16` | the same run | `one_coupling.txt` lines 5, 6 |

So `1/alpha_U` is carried in today by `alpha_em`: one measurement, transported by the running from `M_Z` to `M*`.

## Every candidate for the value, against the record

Record's values with regimes (`RUNNING1_RESULTS.md`, tan beta 50, two loops, DR-bar above `m_S`, engine's own
meeting from two measured couplings): `25.179` at `m_S = 1` TeV (`M_U = 1.494e16`); `26.025` at 3 TeV
(`1.0437e16`); `23.297` at `M_Z` (`3.310e16`). And `25.2511`, the value that reproduces `alpha_em` at `M*` (1 TeV).

| candidate | `1/alpha_U` | against `25.179` | against `26.025` | against `23.297` | against `25.2511` | source | what must be proved |
|---|---|---|---|---|---|---|---|
| a force's share on the sixteen, `g^2 = 1/2` | `8 pi = 25.1327` | `-0.046` (`-0.18 %`) (arith) | `-0.892` (`-3.43 %`) (arith) | `+1.836` (`+7.88 %`) (arith) | `-0.118` (`-0.47 %`) (arith) | `Whole.whole_of_sixteen`, `inverse_couplings`; `WHOLE.md` | the share sentence for a force; its scale; its scheme; that the share is `g^2` and not `alpha` |
| the same, read in MS-bar (SU(5), SO(10)) | `25.2654`, `25.3449` | `+0.086`, `+0.166` (arith) | `-0.760`, `-0.680` (arith) | | `+0.014`, `+0.094` (arith) | `HALF1_RESULTS.md`, "The scheme" | which scheme the half is a statement in |
| light's share, `e^2 = 3/16` | `1/alpha_em(M_U) = 64 pi / 3 = 67.021`, i.e. `8 pi` again through `8/3` | | | | `(8/3) 25.2511 = 67.336`, `-0.316` (arith) | `Whole.whole_of_sixteen`, `shares` | not independent of the row above |
| the family's share, `y^2 = 1/3` | `12 pi = 37.70` | a Yukawa, not a gauge coupling | | | | `Whole.whole_of_three`, `ThirdShare.third_coupling` | read for the top (THIRD-JOIN-1, T-MET); not this row |
| the price, `X_F = 0.0205139` per unit of coupling | none | | | | | step 2; `CAMPAIGNS.md` 128 | a slowing per unit of `e^2`; it fixes the hand's strength (44), not a coupling (`SURVEY_CONTACT_RATE.md`, section 6) |
| the contact's rate, `x = 1/3` or `1/sqrt 3` | none | | | | | `SURVEY_CONTACT_RATE.md` | a rate per beat over the turn; no conversion to `g^2` on the record |
| the sibling repository | none | | | | | `CIRISOntology/scratchpad/DRIFT_AUDIT_RESULTS.md` line 38 (`alpha` protected, no amount) | |

Where the half sits on the record's own scale band (arith, straight line in `ln M_U` between `one_coupling.txt`
lines 3 and 6, partners at 1 TeV): `1/alpha_U = 8 pi` reproduces `alpha_em` at `M_U = 1.58e16` GeV, inside the
epoch `[1.25e16, 1.85e16]`, `1.17` times `M*`.

## HALF-1, the read already made (`HALF1_RESULTS.md`, frozen `8ef7044b`)

At `M*` with `1/alpha_U = 8 pi` (DR-bar): `alpha_em` fixes the partners at `796.62` GeV, `4.34 %` under the window
`832.79` to `2764.39` (ME-BELOW); `sin^2 theta_W = 0.231962` (W-MET), `alpha_s = 0.117392` (S-MET). The look-elsewhere
lines `25`, `101/4`, `76/3` meet W and S too; `101/4` and `76/3` put the partners inside the window. The read does
not pick the half out; the scheme shift (`0.133` SU(5), `0.212` SO(10)) is as large as the spacing.

## What would pay the row, smallest first

1. **The share sentence for a force, derived** (`Whole.lean`'s hypothesis): an object of the walk whose one act,
   read once, is divided among the sixteen in proportion to squared charge under that force, with the whole equal to
   one and the share read as `g^2`. `ThirdShare.thirds_make_whole` is the pattern for three copies (the trace is the
   whole `Gamma`); what is owed is `Gamma = 1` in the coupling's own unit and the force's generator in place of the
   copy index. No definition on the spine carries a gauge generator on the sixteen as an act of the walk, so this is
   a new derivation, not a corollary.
2. **The scale and the scheme of the statement:** the walk's own matching constant between its coupling and the
   engine's DR-bar coupling at `M_U`. On the record the half is placed at `M*`; the walk's cell is at the Planck
   length, and nothing on the record says at which of the two the share holds.
3. Only then a read, on the masses engine (certified for HALF-1): the half at its derived scheme and scale, with the
   partner window as the bar.
