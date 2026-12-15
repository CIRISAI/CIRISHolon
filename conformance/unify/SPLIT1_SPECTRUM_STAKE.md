# SPLIT-SPECTRUM-1 stake (draft, not frozen, not run): HALF-1's three lines with the partners at the finite boundary's own masses

witness: `CIRISHolon.PartnerScale.finite_boundary` (`lean/CIRISHolon/PartnerScale.lean`): above the meeting scale the
soft terms hold at `A = -M` and `m_1^2 + m_2^2 + m_3^2 = M^2`; spine `GaugeCarryPaid.carry_paid` (`1 / alpha_U = 8 pi`
at `M* = 1.3529e16` GeV, `b = 0` above it). Campaigns 88, 136, with 73. Drafted 2026-12-14; one adversarial review
before freeze; no code before freeze.

misfits: M-LOOP-BLIND, M-PLANT-OBS, M-PLANT-SECTOR. M-LOOP-BLIND: "loop" names the order of the running and of the
soft equations; no holonomy is read. M-PLANT-OBS and M-PLANT-SECTOR: each plant is nonzero in the sector its gate reads and
moves that gate's observable: P-COMMON the gluino's threshold (the coupling lines), P-BOUND the trilinear at `M*`
(the boundary), P-TACHYON the slepton masses (the mass-squared signs), P-TWIN the higgsino's weight (the coupling
lines against the second implementation).

## Written with these numbers in view (all arithmetic, counting zero)

`conformance/unify/partner_scale/SPLIT.txt` (`partner_split.mjs`, `2214ee32`): one loop, TRIPLET1's species
thresholds (`TRIPLET1_STAKE.md`, line 27) relative to HALF-1's common scale. At `s = 1/3` (each leg of `16 16 10` a
third, Kazakov, Kalmykov, Kondrashuk and Gladyshev's boundary): `alpha_em` fixes `M = 652.07` GeV; gluino `1517.75`,
stops `1151.63` and `1338.01`, bino `289.19` (lightest), stau `330.27`, `m_A = 205.58` GeV; `X_t / M_SUSY = 1.0409`;
`sin^2 theta_W = 0.231941` (`+0.31 %`), `alpha_s = 0.122709` (`+4.08 %`); Eq. (9) `116.78` GeV. At `s = 1/2`: `M =
618.71`, `alpha_s +3.74 %`, `116.50` GeV. At `s = 0` the stau and the CP-odd Higgs are tachyonic.

## Carrier, instrument

HALF-1's engine example (`engine/crates/holon-unify/examples/half1.rs`) with `spectrum.rs`'s one-loop soft running
from the boundary above and TRIPLET1's species thresholds in the two-loop gauge running, tree-level matching per
species at its mass; tan beta `49.29`; `1 / alpha_U = 8 pi` at `M*`; `alpha_em(M_Z) = 1/127.951` measured; the
scale `M` solved; `s` read at `1/3` (staked) with `1/2` printed beside. CPU only; a running, no walk, so no kernel
tier: the Rust is the instrument and the arithmetic of `partner_split.mjs` its second implementation.

## Gates (each with its plant)

| gate | reads | plant it must convict |
|---|---|---|
| G-COMMON | every species set at `796.62127327` GeV reproduces HALF-1's `sin^2 theta_W = 0.23196154277` and `alpha_s = 0.11739215696` to 10 figures | P-COMMON: the gluino moved to `800` GeV |
| G-BOUND | at `M*` the run's `A_t / M_1/2 = -1` and `m_Q3^2 + m_U3^2 + m_Hu^2 = M_1/2^2` to `1e-12` | P-BOUND: `A_t = 0` |
| G-TACHYON | every mass squared at `Q` positive at the solved `M` | P-TACHYON: `s = 0` (stau negative) |
| G-TWIN | the engine's `M` within `5 %` and each coupling within `0.5 %` of `partner_split.mjs` at one loop with the second order off | P-TWIN: the higgsino weight set to zero |

## Lines and branches (exactly one per line; edges are MASSES-1's `1 %` rule and Eq. (9)'s stated `3` GeV)

| line | read | branches |
|---|---|---|
| W | `sin^2 theta_W(M_Z)` against `0.23122` | W-MET within `1 %`; W-MISS otherwise |
| S | `alpha_s(M_Z)` against `0.1179` | S-MET within `1 %`; S-MISS otherwise |
| H | Eq. (9) at `ms = sqrt(m_t1 m_t2)`, `x = |X_t| / sqrt(ms^2 + m_t^2)` | H-MET in `[122.25, 128.25]` GeV; H-BELOW under; H-ABOVE over. Eq. (9) is stated by its sources for stops up to about `1.5` TeV; an `ms` above `1.5` TeV fires H-OUT in place of the three |
| C | the spectrum against SPECTRUM-1's coloured cut (gluino `>= 2300`, first and second family squarks `>= 1850`, lightest stop `>= 1250` GeV; ATLAS arXiv:2010.14293, CMS arXiv:1908.04722, ATLAS arXiv:2004.14060) | C-PASS all three; C-FAIL otherwise, each named |

Printed, deciding nothing: `M`, the physical masses, `X_t / M_SUSY`, the finite-unification Higgs values beside
(Heinemeyer, Mondragon and Zoupanos, arXiv:1201.5171, `121` to `126` GeV with coloured partners above `1.5` TeV;
arXiv:1802.04666, above `2.7` TeV).

## Forecast (arithmetic, counts zero)

W-MET, S-MISS (`+4.1 %`), H-BELOW (`116.8` GeV), C-FAIL (gluino, squarks, lightest stop).
