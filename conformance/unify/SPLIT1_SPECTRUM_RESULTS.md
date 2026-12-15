# SPLIT-SPECTRUM-1 results: on the finite boundary `alpha_em` fixes `M = 690.50` GeV; ROOT-IN, W-MET, S-MISS, H-BELOW, C-FAIL, the staked forecast

Stake `SPLIT1_SPECTRUM_STAKE.md` (frozen `0276ac51`, one review, every item answered; ruling of 2026-12-14, "Dont hold,
rule and proceed, split spectrum is owed"). Instrument `4bde84ef` (`examples/split_spectrum1.rs`, on SCAN-8PI-1's
`masses::flow_off`, `top_mass_off`), built in `/home/emoore/CIRISHolon/.claude/target-partner`; gates and plants
(`split_spectrum1_runs/GATES.txt`, `PLANT_*.txt`); the raw read made twice in order, bytes equal (sha256
`383bb1d9...808e6eaf` both); the read `split_spectrum1_runs/READ.txt`. Regime: at `M_h = 1.353e16` GeV, `1/alpha_U =
8 pi`, `y_U = 1/sqrt 3`, `M_1/2 = M`, `A_0 = -M`, `m_16^2 = M^2/3`, `m_Hu^2 = m_Hd^2 = M^2/3`, `mu > 0`; one-loop soft
equations on the engine's two-loop gauge and Yukawa running; tan beta from the tau jointly with `M`; the couplings at
`M_Z` with the record's species thresholds at the spectrum's own masses, `m_S = T_SUSY`; tree-level matching.

## The finding

| line | read | branch, as the stake words it |
|---|---|---|
| M | grid `70` Ok, `27` Err (the low end, tachyonic); one root, `M = 690.4957` GeV | **ROOT-IN**, as forecast |
| W | `sin^2 theta_W(M_Z) = 0.2319425` (`+0.312 %`) | **W-MET**, as forecast |
| S | `alpha_s(M_Z) = 0.1217833` (`+3.294 %`) | **S-MISS**, as forecast |
| H | Eq. (9) `m_h = 110.51` GeV at `Q = 1293.98` GeV (inside the formula's range), `x = 1.0443` | **H-BELOW**, as forecast |
| C | gluino `1587.19`, first-family squarks from `1408.08`, lightest stop `1210.99` GeV | **C-FAIL** (gluino, first and second family squarks, lightest stop), as forecast |

**Stated plainly:** with the soft terms held where nothing runs, the measured `alpha_em` fixes the overall scale at
`M = 690.50` GeV. There the spectrum is: gluino `1587`, stops `1211` and `1384`, sbottoms `1231` and `1360`, staus `354`
and `618`, first-family squarks `1408` to `1479`, sleptons `480` to `622`, neutralinos `306.6` (the lightest partner),
`574.8`, `958.4`, `965.9`, charginos `574.8` and `966.4`, `m_A = 213.0`, `mu = 955.7` GeV; tan beta `49.057`;
`X_t / M_SUSY = 1.044`. `sin^2 theta_W` meets the `1 %` rule; `alpha_s` comes out `3.29 %` above the measured value;
the Higgs formula reads `110.5` GeV against `125.25`; the spectrum fails the record's coloured cut on all three parts.

## Printed beside, deciding nothing

- At the root: `Q = 1293.98`, `T_SUSY = 133.38` GeV, the run's top `M_t = 161.13` GeV (measured `172.57`; the low top
  lowers Eq. (9)), `Delta_b = 0.204`, `B(Q) = 0.967` GeV (finiteness's `B = -M` is not used), the stop soft splitting
  `0.0598`, `y_U = 0.57735026919`.
- The same lines at `s = 1/2`: `M = 654.60`, W-MET (`+0.361 %`), S-MISS (`+2.965 %`), H-BELOW (`110.37`), C-FAIL.
- At `mu < 0`: `M = 690.50`, W-MET, S-MISS (`+3.294 %`), H-BELOW (`110.36`), C-FAIL.
- At `M_h = 1.3529e16`: `M = 690.42`, the same branches (`alpha_s +3.292 %`, `110.51` GeV).
- Under choice B (tan beta `49.290225931` held, `y_U` from the tau, `0.58467`): `M = 686.57`, W-MET, S-MISS
  (`+3.269 %`), H-BELOW (`110.72`), C-FAIL.
- Beside H: finite SU(5), `121` to `126` GeV with coloured partners above `1.5` TeV (arXiv:1201.5171), above `2.7` TeV
  (arXiv:1802.04666).
- The one-loop arithmetic the stake was written beside (`partner_split.mjs`) read `M = 652.07`, `alpha_s +4.08 %`,
  `116.78` GeV with HIGGS-1's top; the engine's two orders and its own top move these as printed.

## Gates and plants (every gate green; every plant convicts)

| gate | read | plant, its failing number |
|---|---|---|
| G-SCAN | SCAN-8PI-1's strings and `r_i` equal | P-SCAN: `alpha_s` `1.1740604843124494e-1` |
| G-BOUND | worst `1.2e-16` | P-BOUND (`a0 = +M`): `2.0` |
| G-TWIN | worst `1.3e-13` against the analytic one-loop solution | P-TWIN: `0.75` |
| G-CONS | `Q = 1885.3 > T_SUSY = 210.5`; worst `2.1e-15` | P-CONS: `2.9e-2` |
| G-TACHYON | Ok spectrum at the gate point | P-TACHYON: a negative mass squared |
| G-QFIX | `5.7e-5` | P-QFIX: `9.96e-3` |
| G-TAU | tan beta `49.130` bracketed; at the root, green | P-TAU: no root in `(30, 35)` |
| G-ITER | closed in 3 passes | P-ITER: not closed in 1 |
| G-EQ9 | `109.8255`, `124.3610` | P-EQ9: `109.8255`, `109.8255` |
| G-CUT | `3851`, `3440` | P-CUT: `3439` |
| G-ROOT | residual `2.8e-14` | P-ROOT: `1.0` |

## What this states

- The finite boundary's spectrum, with the frame's own `8 pi` at the meeting scale and `y_U = 1/sqrt 3`, gives one
  scale from `alpha_em`, `690.50` GeV; at that scale the weak angle holds and the strong coupling, the Higgs and the
  coloured cut do not. The four results stand at every variation printed (the split, the sign of `mu`, the meeting
  scale, choice B).
- The statement that fails, with its number: `alpha_s = 0.1218`, `3.29 %` over the measured `0.1179`; it carries the
  coloured spectrum's place against the electroweak one, the mechanism SCAN-8PI-1 found over SPECTRUM-1's survivors.
- Owed (campaigns 88, 136): what in the walk sets the spectrum's coloured partners against its electroweak ones; a
  Higgs instrument at the engine's precision; the top on this boundary (`161.13` against `172.57` GeV) with campaign
  130's join.

## Prior art and convergent findings

`PRIOR_ART.md` read line by line: C23 (supersymmetric two-loop unification), the SPECTRUM-1 row. Searched (generic
terms): finite unified theories' soft terms and their spectra and Higgs predictions; the gluino-to-wino ratio and
`alpha_s` in supersymmetric unification.

| result here | match | relation |
|---|---|---|
| the boundary `A = -M`, `m^2 = M^2/3` | Kazakov, Kalmykov, Kondrashuk and Gladyshev, hep-ph/9511419, NPB 471, 389 (1996) (abstract read) | **Convergent finding**, credited |
| the spectrum on a finite boundary, a coloured spectrum near `1.4` to `1.6` TeV and the light Higgs | Heinemeyer, Mondragon and Zoupanos, arXiv:0712.3630, 1201.5171; with Patellis and Tracas, 1802.04666 (abstracts read): `M_h` `121` to `126` GeV, coloured partners above `1.5` TeV (2012), above `2.7` TeV (2018) | **Close relative**: their Higgs and their colliders ask for heavier coloured partners than this boundary at the scale `alpha_em` fixes |
| `alpha_s` high when the gluino is heavy against the wino | Roszkowski and Shifman, hep-ph/9503358 (search excerpt read, paper not opened) | **Convergent finding** on the mechanism (also in `SCAN_EIGHT_PI1_RESULTS.md`) |

Proposed `PRIOR_ART.md` row (not entered): next free: SPLIT-SPECTRUM-1, the finite boundary at `8 pi` and `y_U = 1/sqrt 3`
read at `M = 690.50` GeV (`SPLIT1_SPECTRUM_RESULTS.md`) | Heinemeyer, Mondragon and Zoupanos, arXiv:0712.3630,
1201.5171, 1802.04666 | CLOSE RELATIVE.
