# SPLIT-SPECTRUM-1 stake (draft for review): HALF-1's three lines with the partners at the finite boundary's own masses

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`): above the meeting scale the
soft terms hold at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2`, read onto the soft terms by the research lead's ruling
of 2026-12-14 ("Dont hold, rule and proceed, split spectrum is owed"); spine `ForceWholeCarry.no_run_on`, discharged by
`GaugeCarryPaid.carry_paid` (`1 / alpha_U = 8 pi` at the meeting scale, `b = 0` above it). Campaigns 88, 136, with 73.
One adversarial review before freeze; no code before freeze.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE. M-BARE-CHARGE: the word appears only inside "discharged"; no charge is read. M-LOOP-BLIND: "loop" names the order of the running and of the
soft equations; no holonomy is read. M-PLANT-OBS and M-PLANT-SECTOR: each plant is nonzero in the sector its gate reads
and moves that gate's observable (listed with each gate).

## Written with these numbers in view (all arithmetic or other reads, counting zero)

`conformance/unify/partner_scale/SPLIT.txt` (`partner_split.mjs`, `2214ee32`): one loop, TRIPLET1's species
thresholds relative to HALF-1's common scale. At `s = 1/3`: `alpha_em` fixes `M = 652.07` GeV; gluino `M_3(Q) =
1517.75`, stops `1151.63` and `1338.01`, bino `289.19` (lightest), stau `330.27`, `m_A = 205.58` GeV; `X_t / M_SUSY =
1.0409`; `sin^2 theta_W = 0.231941` (`+0.31 %`), `alpha_s = 0.122709` (`+4.08 %`); Eq. (9) `116.78` GeV. At `s = 1/2`:
`M = 618.71`, `alpha_s +3.74 %`. At `s = 0` the stau and the CP-odd Higgs are tachyonic. SCAN-8PI-1
(`SCAN_EIGHT_PI1_RESULTS.md`): over SPECTRUM-1's survivors at `8 pi`, `alpha_s` `0.122` to `0.147`, N-NONE.

## The boundary (the object)

At `M_h = 1.353e16` GeV (HALF-1's meeting scale): `1 / alpha_U = 8 pi` (bits `0x403921FB54442D18`); `y_t = y_b = y_tau =
y_U`; soft terms on the `16 16 10` vertex, `M_1/2 = M`, `A_0 = -M` for all three, `m_16^2 = s M^2` for every sixteen,
`m_Hu^2 = m_Hd^2 = (1 - 2 s) M^2`. In `spectrum::Soft`: `m_half = M`, `m0 = sqrt(s) M`, `a0 = -M`, `mhu2 = mhd2 =
(1 - 2 s) M^2`. Staked split `s = 1/3` (each leg a third; the boundary of Kazakov, Kalmykov, Kondrashuk and
Gladyshev, hep-ph/9511419); `s = 1/2` printed beside. tan beta `49.290225931` (HIGGS-1's joint root); sign of `mu`
positive (SPECTRUM-1 S2).

## Instrument

- The spectrum: `spectrum::spectrum_from` on `Boundary::unified(M_h, 8 pi, y_U, tan beta)` with the soft terms above
  (one-loop soft equations on the engine's two-loop gauge and Yukawa running; `Q = sqrt(m_t1 m_t2)` by fixed point;
  tree-level symmetry breaking; physical masses from the mass matrices).
- The couplings at `M_Z`: SCAN-8PI-1's instrument unchanged (`masses::flow_off`, `solve_yu_off`, `top_mass_off`;
  `135d1e14`): from `M_h` with `8 pi`, `m_S = T_SUSY` of the spectrum, the record's species thresholds at the
  spectrum's own masses (`triplet::species_offsets`), tan beta as above.
- `y_U`: the tau's rule (`solve_yu_off`) at the spectrum's `T_SUSY` and offsets; the spectrum is rebuilt with that
  `y_U` and the pair iterated until `y_U` moves by less than `1e-12` (at most 20 passes); `y_U` printed beside `1/sqrt 3`.
- Line M's scale: `M` solved by bisection on `[200, 5000]` GeV so that `1/alpha_em(M_Z) = 127.951`, 60 halvings.
- Kernel tier: none; a running, no walk. The Rust in `holon-unify` is the instrument.

## Gates (green before any line is read; each with its plant)

| gate | reads | plant, nonzero in the gate's own observable |
|---|---|---|
| G-SCAN | SCAN-8PI-1's G-HALF and G-SIGN on this build, their strings and `r_i` equal to `scan_8pi1_runs/GATES.txt` | P-SCAN: an offset `1e-3` on `1/alpha_3` (G-HALF's `alpha_s` string differs) |
| G-BOUND | the spectrum flow's state at `M_h`: `A_t / M = A_b / M = A_tau / M = -1`, `M_a / M = 1`, `m_Q3^2 + m_U3^2 + m_Hu^2 = M^2` to `1e-12` | P-BOUND: `a0 = 0` |
| G-TACHYON | at the solved `M` every mass squared at `Q` positive and `mu^2 > 0` (no `Err` from `spectrum_from`) | P-TACHYON: `s = 0` (`Err`) |
| G-TWIN | at `M = 652.07` GeV, `s = 1/3`, the engine's gluino `M_3(Q)` and two stops within SPECTRUM-1's P-SPA tolerances of `partner_split.mjs` (gauginos `10 %`, physical masses `15 %`; one-loop gauge in the arithmetic, two orders in the engine) | P-TWIN: `M_1/2` set to `0.5 M` (the gluino halves) |
| G-ITER | the `y_U` iteration closes (`< 1e-12`) within 20 passes | P-ITER: the pass cap set to 1 with a start `y_U = 0.3` |

## Lines (exactly one branch per line; edges are MASSES-1's `1 %` rule, Eq. (9)'s `3` GeV and the record's cut)

| line | read | branches |
|---|---|---|
| M | `M` that `alpha_em` fixes | ROOT-IN (a root in `[200, 5000]` GeV, printed with the physical masses); ROOT-NONE otherwise |
| W | `sin^2 theta_W(M_Z)` at line M's `M`, against `0.23122 +- 0.00004` | W-MET (HALF-1's `in_bar`); W-MISS otherwise; W-NOT-READ under ROOT-NONE |
| S | `alpha_s(M_Z)` there, against `0.1179 +- 0.0009` | S-MET (`in_bar`); S-MISS otherwise; S-NOT-READ under ROOT-NONE |
| H | Eq. (9) as HIGGS-1 implements it at `ms = Q`, `x = abs(A_t(Q) - mu cot beta) / sqrt(Q^2 + m_t^2)`, `M_t` from `top_mass_off`, `alpha_s(M_Z)` the run's own | H-OUT if `Q > 1500` GeV or `x > sqrt 6` (outside the formula's stated range); else H-MET in `[122.25, 128.25]` GeV, H-BELOW under, H-ABOVE over; H-NOT-READ under ROOT-NONE |
| C | the spectrum against SPECTRUM-1's `lhc_ok` (gluino `>= 2300`, first and second family squarks `>= 1850`, lightest stop `>= 1250` GeV; ATLAS arXiv:2010.14293, arXiv:2004.14060; CMS arXiv:1908.04722) | C-PASS; C-FAIL, each failing part named; C-NOT-READ under ROOT-NONE |

Printed, deciding nothing: `M`, `Q`, `T_SUSY`, `y_U`, the physical spectrum (gluino, stops, sbottoms, staus, first
family squarks and sleptons, neutralinos, charginos, `m_A`, the lightest partner), `X_t / M_SUSY`, `1/alpha_em` at
`M`; the same at `s = 1/2`; beside H, finite SU(5), `121` to `126` GeV with coloured partners above `1.5` TeV
(Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171), and arXiv:1802.04666 (above `2.7` TeV).

## Forecast (arithmetic, counts zero)

ROOT-IN near `650` GeV, W-MET, S-MISS (`alpha_s` near `0.122`), H-BELOW (near `117` GeV, `Q` near `1240` GeV inside
the range), C-FAIL (gluino, first family squarks, lightest stop).

## Records

`conformance/unify/split_spectrum1_runs/`: `GATES.txt`, the planted reads, `READ_raw.txt` (made twice in order, bytes
compared), `READ.txt`; results `SPLIT1_SPECTRUM_RESULTS.md`.
