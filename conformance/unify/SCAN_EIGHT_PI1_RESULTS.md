# SCAN-8PI-1 results: with `8 pi` at the meeting scale, no survivor of SPECTRUM-1 keeps the three couplings. N-NONE, C-NOT-READ, the staked forecast

Stake `SCAN_EIGHT_PI1_STAKE.md` (frozen `d11f1a44`, one review, every item answered). Instrument `135d1e14`
(`masses::flow_off`, `solve_yu_off`, `top_mass_off`; `examples/scan_8pi1.rs`), built in
`/home/emoore/CIRISHolon/.claude/target-partner`; gates and plants `49364f7f` (`scan_8pi1_runs/GATES.txt`,
`PLANT_*.txt`); the raw read made twice in order, bytes equal (sha256 `7f75ce5b...fd43a588` both); the read
`scan_8pi1_runs/READ.txt`. Regime: `1 / alpha_U = 8 pi` at `M_h = 1.353e16` GeV, the engine's two orders, MSSM to
`m_S = T_SUSY` of each survivor, the record's species thresholds there (`TRIPLET1_STAKE.md` line 27) on the DR-bar
side, tree-level matching, Standard Model below; tan beta `48.9`; no coupling measured.

## The finding

| line | read | branch |
|---|---|---|
| N, survivors keeping all three couplings under HALF-1's `1 %` rule | **`0` of `3851`** | **N-NONE**, as forecast |
| C, of those, passing the coloured cut | not read | **C-NOT-READ** |

**Stated plainly:** with the unified coupling at `8 pi` at the meeting scale and each partner at its own mass, every
survivor of SPECTRUM-1 puts `alpha_s(M_Z)` between `0.1219` and `0.1471` (median `0.1389`, `+18 %`), against the
measured `0.1179 +- 0.0009`, and `1/alpha_em` between `124.64` and `126.62` against `127.951`. `sin^2 theta_W` holds
at `386` survivors. The 3,440 that pass the coloured cut put `alpha_s` at `0.1306` to `0.1471`. The spectra's heavy
gluino (median `6926` GeV) against their electroweak partners (wino median `2626` GeV) carries it.

## Printed beside, deciding nothing

- Each coupling alone: `1/alpha_em` `0`, `sin^2 theta_W` `386`, `alpha_s` `0` of `3851`.
- Ranges (min, median, max): `1/alpha_em` `124.639`, `125.816`, `126.624`; `sin^2 theta_W` `0.225998`, `0.227649`,
  `0.231421`; `alpha_s` `0.121944`, `0.138924`, `0.147102`.
- N at the meeting scale `1.3529e16` GeV: `0`.
- HALF-1's common point re-read at tan beta `48.9` with zero offsets: `127.981`, `0.232007`, `0.117286`.
- **The Higgs, Eq. (9), outside the formula's stated range** (every survivor's stop scale is above `1.5` TeV; the record
  holds no Higgs instrument for multi-TeV stops), over all 3,851: `x <= sqrt 6` at every survivor; `m_h` `111.62` to
  `120.60` GeV (median `113.56`); none inside `[122.25, 128.25]`. Beside it, finite SU(5): `121` to `126` GeV with
  coloured partners above `1.5` TeV (Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171).

## Gates and plants (every gate green; every plant convicts)

| gate | read | plant, its failing number |
|---|---|---|
| G-HALF | HALF-1's four strings equal at 17 figures; `top_mass_off` bit-equal to `top_mass` | P-HALF: `alpha_s` `1.1740604843124494e-1` |
| G-SIGN | `r = 0.99549, 0.99624, 1.00810` in `[0.98, 1.02]` | P-SIGN: `r = -0.9960, -0.9967, -1.0071`; P-INDEX: `r = 1.595, 0.596, 1.050` |
| G-TAU | `0` calls failing | P-TAU: `5` of `5` |
| G-SURV | `3851` survivors, `3440` pass | P-SURV: `3850`, `3439`; P-CUT: `3439` |
| G-OFF | sums `(2.5, 4.1667, 4.0)`; offsets at `m_S` zero | P-OFF: third sum `3.0`; P-OFF-REF: offsets `0.862, 1.437, 1.380` |
| G-ERR | `0` survivors with `Err` | P-ERR: `1` |

## What this states

- The record's 3,851 spectra were built on the engine's own unification boundary; held to `8 pi` at the meeting scale
  none of them gives the measured couplings. With HALF-1's one common scale the same `8 pi` gives both couplings
  inside `1 %` at `796.62` GeV; with the partners split as SPECTRUM-1 splits them, `alpha_s` lands `3` to `25 %` high.
  `PARTNER_SCALE_NOTE.md` section 5 found the same direction on the finite boundary (`+4.08 %` at `M = 652` GeV).
- The couplings ask for a spectrum whose gluino is not far heavier than its electroweak partners.
- Owed: a spectrum on the frame's boundary that keeps the three couplings (campaigns 88, 136); a Higgs instrument
  valid for multi-TeV stops (campaign 88).

## Prior art and convergent findings

`PRIOR_ART.md` read line by line: C23 (two-loop supersymmetric unification with a common threshold; Langacker and
Polonsky) is the method's row, a convergent finding; the SPECTRUM-1 row (Hall-Rattazzi-Sarid, Elor-Hall-Pinner-
Ruderman, Blazek-Dermisek-Raby, Baer-Ferrandis) holds the spectra's region. Searched with generic terms
(supersymmetric unification `alpha_s` prediction and the gluino-to-wino mass ratio; threshold corrections that reduce
`alpha_s`):

| result here | match | relation |
|---|---|---|
| a heavy gluino against light electroweak partners raises `alpha_s` at fixed unification; the gluino and wino thresholds carry the largest coefficients, `2` and `4/3` | Roszkowski and Shifman, "Reducing the prediction for alpha_s in SUSY GUTs", hep-ph/9503358 (1995) (search excerpt read, paper not opened): the standard gaugino relation predicts `alpha_s` near `0.129`; untying the gluino and wino masses, a light gluino and heavy wino, brings it to about `0.11` | **Convergent finding** on the mechanism: a hit, credited by name |
| the effective threshold of a split spectrum | Carena, Pokorski and Wagner, hep-ph/9303202, Eq. (16) (read in SPECTRUM-1) | credited (the `T_SUSY` the read takes as `m_S`) |
| the Higgs printed beside on a heavy spectrum | Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171 (abstract read) | close relative |

Proposed `PRIOR_ART.md` row (not entered): next free: `alpha_s` `0.122` to `0.147` over SPECTRUM-1's survivors at
`8 pi` (`SCAN_EIGHT_PI1_RESULTS.md`) | Roszkowski and Shifman, hep-ph/9503358 | CONVERGENT FINDING (search excerpt only;
open before a page cites it).
