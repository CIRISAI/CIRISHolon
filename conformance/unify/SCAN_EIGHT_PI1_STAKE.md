# SCAN-8PI-1 stake: `1 / alpha_U = 8 pi` at the meeting scale over SPECTRUM-1's survivors at their own masses

witness: `CIRISHolon.ForceWholeCarry.no_run_on` (`lean/CIRISHolon/ForceWholeCarry.lean`), discharged by `GaugeCarryPaid.carry_paid` (branch `unify/gauge-carry-paid`):
the unified coupling is `1/2`, `1 / alpha_U = 8 pi`, at every scale from the cell down to the meeting scale, where the
group breaks. The object read is the record's spectra (SPECTRUM-1's 3,851 survivors) with that coupling held at the
meeting scale. Campaigns 66, 88, 136; `STEELMAN.md`: "One run is owed on what it already has: the superpartners it
shares with the smooth GUT against the colliders"; HALF-1's owed "a partner spectrum in place of one common scale".
Draft 2026-12-14, committed alone before any code; one review by a fresh agent, then freeze.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE. M-BARE-CHARGE: the word appears only inside "discharged"; no charge is read. M-LOOP-BLIND: "loop" names the order of the running; no holonomy
is read. M-PLANT-OBS and M-PLANT-SECTOR: each plant is nonzero in the sector its gate reads and moves that gate's own
observable (listed with each gate).

## Written with these numbers in view (counting zero)

HALF-1 (`half1_runs/READ.txt`): at one common scale `m_S = 796.62` GeV, tan beta `50`, `8 pi` at `1.353e16` GeV, the
three couplings are `127.951`, `0.231962`, `0.117392`; all three hold under the `1 %` rule on its grid from `833` to
`1017` GeV and fail above. SPECTRUM-1 (`SPECTRUM1_RESULTS.md`): `T_SUSY` `522` to `1722` GeV (median `721`), gluino
median `6926`, wino median `2626`, `|mu|` median `4402` GeV; `3440` of `3851` pass the coloured cut.
`PARTNER_SCALE_NOTE.md` section 5: a gluino `2.3` times the electroweak partners' scale puts `alpha_s` `4 %` high.

## Carrier and instrument

- The survivors: `holon_unify::triplet::survivors()` (SPECTRUM-1's `Grid::stake()` at tan beta `48.9`, the scan
  recomputed deterministically), each with its `Spectrum`.
- The running: HALF-1's call, `masses::solve_yu` then the top-down flow from `M_h = 1.353e16` GeV with
  `1 / alpha_U = 8 pi` (bits `0x403921FB54442D18`), two orders, MSSM down to `m_S`, DR-bar to MS-bar and tree-level
  matching there, Standard Model below; one change, the record's species thresholds (`TRIPLET1_STAKE.md`, line 27,
  `triplet::species_offsets`) subtracted from `1 / alpha_i` at `m_S`, taken at `m_S = T_SUSY` of each survivor as
  `triplet::setup_for` does, tan beta `48.9`. A new `masses::flow_off` carries the offsets; at zero offsets it is
  `masses::flow` operation for operation. The meeting scale `1.3529e16` of `GAUGE_CARRY_PAID.md` is `0.007 %` from
  HALF-1's `1.353e16`; the read uses HALF-1's, and prints the median shift at `1.3529e16` beside.
- No coupling is measured: `1 / alpha_em(M_Z) = (5/3)/alpha_1 + 1/alpha_2`, `sin^2 theta_W = (1/alpha_2)/(1/alpha_em)`
  and `alpha_s(M_Z)` are all three outputs.
- The bar: HALF-1's `in_bar` (MASSES-1's `1 %` rule): a value `v` holds when `[0.99 v, 1.01 v]` meets `[c - s, c + s]`,
  with `(c, s)` = `(127.951, 0.009)`, `(0.23122, 0.00004)`, `(0.1179, 0.0009)`.
- The coloured cut: SPECTRUM-1's `lhc_ok` (E8): gluino `>= 2300`, every first and second family squark `>= 1850`,
  lightest stop `>= 1250` GeV (ATLAS arXiv:2010.14293, arXiv:2004.14060; CMS arXiv:1908.04722).
- The Higgs: Eq. (9) of hep-ph/9504316 as HIGGS-1 implements it, at `ms = Q = sqrt(m_t1 m_t2)`, `x = |A_t(Q) - mu cot
  beta| / sqrt(Q^2 + m_t^2)`, tan beta `48.9`, `M_t` the run's own pole top (HALF-1's flow with the offsets, the
  engine's `top_mass` rule) and `alpha_s(M_Z)` the run's own. The sources state Eq. (9) for stop scales up to about
  `1.5` TeV and for `x <= sqrt 6`.
- Kernel tier: none; a running over a recorded scan, no walk. The Rust in `holon-unify` is the instrument.

## Gates (green before any line is read; each with its plant)

| gate | reads | plant, nonzero in the gate's own observable |
|---|---|---|
| G-HALF | zero offsets, `m_S = 796.62127327235203`, tan beta `50`: `1/alpha_em = 1.2795100000000008e2`, `sin^2 = 2.3196154277428394e-1`, `alpha_s = 1.1739215696134919e-1`, `y_U = 5.9969999023586040e-1`, each string equal at 17 figures (`READ.txt`) | P-HALF: an offset `1e-3` on `1/alpha_3` (the `alpha_s` string differs) |
| G-SURV | `survivors()` holds `3851`; `lhc_ok` passes `3440` (`SPECTRUM1_RESULTS.md`, S3 and S6) | P-CUT: survivor 0 with its gluino set to `2000` GeV is refused by `lhc_ok` |
| G-OFF | the species weights sum to `(5/2, 25/6, 4)` to `1e-15`; every species at `m_S` gives offsets `0` | P-OFF: the gluino's weight `(0, 0, 1)` (the sum's third entry `3`) |
| G-ERR | every survivor returns three finite couplings with no `Err` | P-ERR: `m_S = -1` returns `Err` |

## Lines (exactly one branch per line)

| line | read | branches |
|---|---|---|
| N | the count of survivors whose three couplings all hold | N-NONE `0`; N-SOME `1` to `3851` (the count printed) |
| C | of N's survivors, the count that passes the coloured cut | C-NOT-READ if N-NONE; C-NONE `0`; C-SOME `>= 1` |
| H | Eq. (9) over C's survivors | H-NOT-READ if C is not C-SOME; H-OUT if every one has `Q > 1500` GeV or `x > sqrt 6`; else, over those inside, H-MET if any has `m_h` in `[122.25, 128.25]` GeV (`125.25` and the formula's `3`), H-BELOW if all lie under `122.25`, H-ABOVE if all lie over `128.25`, H-SPLIT otherwise |

Printed, deciding nothing: for all 3,851 the count holding each coupling alone, the ranges of the three couplings,
the couplings of the five representatives of `TRIPLET1`, and Eq. (9) at every survivor with `Q <= 1500` GeV
(none, by SPECTRUM-1's stop range). Beside the H line: finite SU(5), `121` to `126` GeV with coloured partners above
`1.5` TeV (Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171).

## Forecast (arithmetic, counts zero)

N-NONE: SPECTRUM-1's gluino sits at about `2.6` times its wino, past section 5's ratio, so `alpha_s` lands above
its bar at every survivor. Then C-NOT-READ and H-NOT-READ. Stated before any code: the stop range `2259` to `13516`
GeV puts every survivor outside Eq. (9)'s range, so any C-SOME gives H-OUT.

## Records

`conformance/unify/scan_8pi1_runs/`: `GATES.txt`, the planted reads, `READ_raw.txt` (made twice in order, bytes
compared), `READ.txt`; results `SCAN_EIGHT_PI1_RESULTS.md`.
