# GAUGE-CARRY-PAID: `1 / alpha_U = 8 pi` carried from the cell to the meeting scale

witness: `CIRISHolon.GaugeCarryPaid.carry_paid` (`lean/CIRISHolon/GaugeCarryPaid.lean`: 13 declarations, 10 theorems, zero
errors, no `sorry`, no `axiom`). Spine:
`ForceWholeCarry.no_run_on`, `ForceWholeCarry.b_zero`, `ForceWholeJoin.chain_first_order`,
`ForceWholeJoin.capacity_fill`, `ForceWhole.force_whole`, `Whole.isospin_sq`. Campaign 136, the gauge-couplings row.
A derivation: no stake, no read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE, M-LOOP-BLIND. M-LOOP-BLIND: "loop" names the order
of the running and no holonomy is read. M-BARE-CHARGE: "charge" is the weak isospin `t` of `Whole.sixteenIso`.
M-PLANT-SECTOR and M-PLANT-OBS: the sector is the Lean statement; the planted false statement is refused by the
checker. M-COND-PROBE: nothing here is conditioned on a run.

## The finding

**The carry is derived. Holonomics holds at every scale (ruled 2026-12-13), and from the cell down to the meeting
scale `M* = 1.3529e16` GeV the sixteen are one multiplet of the act, because the meeting scale is where the unified
group breaks. With both, the unified coupling is `1/2` at every scale of `[M*, cell]`: `1 / alpha_U = 8 pi` at `M*`,
the cell's own value, and the one-loop coefficient on the interval is zero (`carry_paid`, `carry_meets_cell`,
`b_zero_paid`).**

**At `M*`, HALF-1 read `8 pi` on the engine and found `sin^2 theta_W = 0.231962` (`+0.32 %`) and `alpha_s =
0.117392` (`-0.43 %`), both inside the `1 %` rule, with the measured `alpha_em` fixing the partner scale at `796.62`
GeV. CARRY-WALL-1 read `8 pi` at the wall's cutoff and found no root at any of 3,851 survivors (floors `25.3554` to
`26.7191`). The whole fixes the coupling at the meeting scale.**

## The proof, smallest piece first

1. **The act at a scale** (definition, `act`). The unified group breaks at one scale `v`. At and above `v` the act
   takes every word of the sixteen with one coupling, `g(mu) t^2`: the first-order form of
   `ForceWhole.coupling`, one angle for the whole multiplet. Below `v` it is any broken act.
2. **`v` is the meeting scale.** The meeting scale is the scale at which the forces meet, which is the scale at
   which the unified group breaks. The record places it at `M* = v_u^2 / m1 = 174.10^2 / 2.2404e-12 = 1.3529e16`
   GeV, from the horizon and the Higgs value (`TABLE_ROWS1_NOTE.md`, section 1; the origin of matter where the three
   forces meet). `meeting_scale` checks `1.3528e16 < M* < 1.3530e16 < 1.0999e19`, the cell
   `E_Planck / 1.110`.
3. **`hm` discharged** (`one_multiplet_above`). At every scale of `[M*, cell]` the act is one multiplet.
4. **`hone` discharged** (`writes_whole_iff`). Holonomics at a scale, in the form ruled at the cell
   (`chain_first_order`'s `hfill`, carried in the chain as `EndToEnd.Ruled.act_fills`): the act's count of words
   times the step's `log 16` fills `log 16`. By `capacity_fill` that is `sumOver p = 1`, the whole on the sixteen.
   On one multiplet the count is `8 (g/4)`, the cell's form exactly (`cell_form`).
5. **The carry** (`carry_paid`). `no_run_on` on `[M*, cell]` with 3 and 4: `g = 1/2` and `4 pi / g = 8 pi` at every
   scale; at `M*` the coupling equals the cell's; `oneLoopCoeff g M* cell = 0`.
6. **The cell's value** (`carry_meets_cell`). With the cell's premise the coupling at `M*` is the cell's derived
   `ForceWhole.coupling` on colour's axis, and `4 pi` over it is `8 pi`.
7. **No running** (`b_zero_paid`). Every one-loop running between two distinct scales of `[M*, cell]` has `b = 0`:
   `ForceWholeCarry.b_zero` with nothing left as a hypothesis but the ruled principle and the definitions.

Below `M*` the group is broken and the whole fixes one combination of the couplings, not each
(`ForceWholeCarry.broken_underdetermined`). The three couplings run there as RUNNING-1 and HALF-1 have them.

## The ledger

| row | theorem | hypothesis | what it says | how it stands |
|---|---|---|---|---|
| 22 | `ForceWholeCarry.no_run_on` | `hm : OneMultiplet` on `[M*, cell]` | the sixteen one multiplet at every scale of the interval | discharged in `carry_paid` by `one_multiplet_above`, from the definition of the act broken at the meeting scale; the group SO(10), GROUP-1 (4 of 132), the sixteen by SIXTEEN-FORCED-1, `M*` from `TABLE_ROWS1_NOTE.md` |
| 23 | `ForceWholeCarry.no_run_on` | `hone` at every scale | the whole at every scale | carried by holonomics (ruled 2026-12-13, `FORCE_WHOLE.md`) as `WritesWhole`, the cell's `hfill` form at every scale; turned into `hone` by `writes_whole_iff` |
| 24 | `ForceWholeCarry.b_zero` | `hrun` | a one-loop running on the interval | a definition, `oneLoopCoeff`; `carry_paid` gives it zero from `M*` to the cell, and `b_zero_paid` gives `b = 0` for every running of that form |
| | `GaugeCarryPaid.carry_paid` | `hle : M* <= cell` | the meeting below the cell | `meeting_scale`, arithmetic on `v_u = 174.10` GeV and `m1 = 2.2404` meV (measured: the Higgs value and the dark energy) and `E_Planck = 1.22089e19` GeV |
| | `GaugeCarryPaid.carry_meets_cell` | `hfill` at the cell | the act writes the step whole | carried as `Ruled.act_fills` (holonomics) |
| | `three_sixteens_off` | `6.70 < L` | the e-folds from the cell to `M*` | `L = ln (1.0999e19 / 1.3529e16) = 6.7007`, arithmetic on the record's numbers (`FORCE_WHOLE_CARRY.md`) |

No premise is a free hypothesis: rows 22 and 24 are discharged, row 23 is the ruled principle.

## Where the whole fixes the coupling

- **At the meeting scale.** HALF-1 (`HALF1_RESULTS.md`): `8 pi` at `M*` in the engine's scheme gives W-MET at
  `0.231962` and S-MET at `0.117392`.
- **Not at the wall's cutoff.** CARRY-WALL-1 (`CARRY_WALL1_RESULTS.md` on `unify/carry-wall1-run`, `93b35f23`):
  WALL-NO-ROOT at 3,851 of 3,851, the lowest floor `25.3554` above `8 pi` by `0.2227` (`wall_above_eight_pi`). In
  TRIPLET-C1's wall picture the tower between `M_c` and `M_s` is not one multiplet with `b = 0`, so the carry does not
  reach the wall's cutoff, and the read agrees.

## Against the perturbative count

The frame's statement is `b_U = 0` above `M*`. Three sixteens alone in supersymmetric SO(10) give `b = -18`
(`ForceWholeCarry.so10_three_sixteens`). HALF-1's room, `|b_U| <= 0.111` (its DR-bar gap `25.2511 - 8 pi = 0.1184`
over `6.70` e-folds), holds the frame's `0` and lies `162` times inside the count's `18` (`room_holds_zero`). Carried
down by `b = -18`, `8 pi` would land below `6.2` at `M*` (`5.94` at one loop), against the `25.2511` the record reads
there; `8 pi` lies within `0.12` of it (`three_sixteens_off`). So `b_U = 0` is what the record reads, and it fixes the
content above `M*`: index `18` beyond the three sixteens, the condition of finite unification, a convergent finding
credited to Kapetanakis, Mondragon and Zoupanos (hep-ph/9210218), Jones and Raby (1984), and Heinemeyer, Mondragon,
Tracas and Zoupanos (arXiv:1904.00410). `CARRY_CONTENT_NOTE.md` counts the record's pieces: none of their three-family
contents is one-loop finite, so the content is named by campaign 136's run.

## What the row holds

- **Derived:** `1 / alpha_U = 8 pi`, at the cell and at the meeting scale; the meeting scale `1.353e16` GeV from the
  horizon and the Higgs value; `b_U = 0` above it.
- **Measured, one number:** `alpha_em(M_Z)`. With the meeting value derived it is no longer used for the unified
  coupling; it closes the running below `M*` by fixing the partner scale, `796.62` GeV (HALF-1, ME-BELOW: `4.34 %`
  under the frame's window `832.79` to `2764.39` GeV).
- **Out of it:** `sin^2 theta_W = 0.231962` and `alpha_s = 0.117392`, both inside the `1 %` rule.
- So the row is one measured number fewer than the smooth GUT (one against two), the rubric's *partly*. The one run
  that makes it *derived*: the partner scale from the walk (the heavy spectrum, 88, 131), then HALF-1's three lines
  at that scale with no coupling measured.

### Proposed row (for the research lead to rule)

| gauge couplings | 14 | 3 measured | 2 measured, the third derived | partly: 1 measured, two derived; the unified coupling `1 / alpha_U = 8 pi` derived at the cell from the act written whole and carried without running to the meeting scale `1.353e16` GeV, which comes from the horizon and the Higgs value (holonomics at every scale, ruled 2026-12-13; the sixteen one multiplet above the meeting; `GaugeCarryPaid.lean`); there the measured `alpha_em` fixes the partner scale at `796.62` GeV and HALF-1 reads `sin^2 theta_W = 0.2320` and `alpha_s = 0.1174`, both inside `1 %`; the partner scale from the walk owed (88, 131) |

### Proposed line for campaign 136 (`CAMPAIGNS.md`)

The carry paid (2026-12-14, `lean/CIRISHolon/GaugeCarryPaid.lean`, `conformance/unify/GAUGE_CARRY_PAID.md`, branch
`unify/gauge-carry-paid`): the meeting scale is where the unified group breaks, so the sixteen are one multiplet from
the cell down to `M*`; with holonomics at every scale `1 / alpha_U = 8 pi` holds at `M*`, the cell's value, and
`b_U = 0` on the interval (`carry_paid`, `b_zero_paid`; ledger rows 22 to 24 discharged or ruled). CARRY-WALL-1
(`unify/carry-wall1-run`, `93b35f23`): WALL-NO-ROOT at 3,851 of 3,851, floors `25.3554` to `26.7191` above `8 pi`, the
forecast met; the whole fixes the coupling at the meeting scale, where HALF-1 reads both couplings inside `1 %`.
HALF-1's room `|b_U| <= 0.111` holds `0` and sits `162` times inside the three sixteens' `18`. Owed: the partner scale
from the walk (88, 131); the content above `M*` with index `18`, the finite-unification condition (credited).

## Planted false statement

A copy of `GaugeCarryPaid.lean` in `/tmp`, namespace renamed, with `carry_paid`'s conclusion `g Mstar = 1 / 2` changed
to `g Mstar = 1 / 3`: refused, exit status `1`, two errors (the planted conclusion, `application type mismatch`, and
`carry_meets_cell`, which rests on it, `unsolved goals`). The file itself: exit status `0`, no errors, no warnings;
`#print axioms` for `carry_paid`, `carry_meets_cell`, `b_zero_paid` and `three_sixteens_off` gives only `propext`,
`Classical.choice`, `Quot.sound`.

## Prior art and convergent findings

`PRIOR_ART.md` on main was read line by line for each result here. It holds C9 (the 16 of SO(10), `sin^2 theta_W =
3/8`, Georgi and Glashow 1972) and C23 (two-loop supersymmetric unification, `1/alpha_G = 23.297`, Langacker and
Polonsky), and no row for a unified coupling that does not run, for the value `8 pi`, or for a coupling fixed by a
counting condition. The web was searched with generic physics terms only. Every work below was opened (arXiv
abstract, INSPIRE or OSTI record, and for Pronin and Stepanyantz and for Kapetanakis, Mondragon and Zoupanos the full
text) and is cited for what it shows.

### By result

| result here | match | what they showed | relation |
|---|---|---|---|
| `1/alpha_U = 8 pi` at the unification scale (`carry_paid`, `carry_meets_cell`) | Pronin and Stepanyantz, "On the value of coupling constant", arXiv:hep-th/9803256 (1998) | From an analogy between the Bogomol'nyi bound and the harmonic oscillator, `alpha_GUT = 1/8 pi` at the unification scale, `1/alpha_GUT = 25.13`, agreeing with the MSSM's indirect `~1/25`; they note the value is scheme-dependent beyond one loop and that above the unification scale their argument gives `1/4 pi` | **Convergent finding** on the value at the meeting scale, reached another way: a hit, credited by name. Ours holds `8 pi` above the meeting too (`b_U = 0`); theirs changes to `4 pi` there |
| `b_U = 0` on `[M*, cell]`, the unified coupling does not run above the meeting (`b_zero_paid`) | Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", arXiv:hep-ph/9210218, Z. Phys. C 60, 181 (1993) | SU(5) models "finite to all orders before the spontaneous symmetry breaking"; the one-loop condition `sum l(R_i) = 3 C_2(G)`, which ensures two-loop finiteness; three-family content with three `(5bar + 10)`, four `(5 + 5bar)` and one `24` (full text, lines quoted in `FORCE_WHOLE_CARRY.md`, confirmed) | **Convergent finding**: the same statement, no running of the unified coupling above the breaking scale, reached from finiteness. Credited |
| the same | Jones and Raby, "A Two Loop Finite Supersymmetric SU(5) Theory: Towards a Theory of Fermion Masses", Phys. Lett. B 143, 137 (1984) (INSPIRE record) | A realistic two-loop finite supersymmetric SU(5) with three families and the minimal Higgs doublets; `sin^2 theta_W = 0.21`, `m_b/m_tau = 1.8`, top `155` GeV | **Convergent finding** (the finite unified theory, earliest realistic case). Credited |
| the same | Heinemeyer, Mondragon, Tracas and Zoupanos, "Reduction of Couplings and its application in Particle Physics", arXiv:1904.00410 (2019) | Reduction of couplings builds theories with beta functions vanishing to all orders; its use in supersymmetric unified models | **Convergent finding** (the programme's review). Credited |
| the same | Babu, Enkhbat and Gogoladze, "Finite Grand Unified Theories and the Quark Mixing Matrix", arXiv:hep-ph/0204246, Phys. Lett. B 555, 238 (2003) | In N = 1 super Yang-Mills, beta functions vanish to all orders under conditions on the spectrum and Yukawas; realistic mixing in finite SU(5) | **Convergent finding** on the condition. Credited |
| the same | Frampton, "Conformality and Gauge Coupling Unification", arXiv:hep-th/9905042, Phys. Rev. D 60, 085004 (1999); Frampton, Mohapatra and Suh, arXiv:hep-ph/0104211, Phys. Lett. B 520, 331 (2001) | Couplings that stop running above a conformal scale, keeping `sin^2 theta_W ~ 0.231` (`0.227`) with three chiral families | **Close relative**: no running above a scale, on a conformal theory at TeV scales in place of a unified group at `M*` |
| the coupling fixed at the Planck end and carried down (`carry_meets_cell`) | Eichhorn, Held and Wetterich, "Quantum-gravity predictions for the fine-structure constant", arXiv:1711.02949 (2017) | Asymptotically safe gravity fluctuations give the unified gauge coupling a fixed point in the transplanckian regime, so its value at the Planck scale is uniquely predicted, and with it the fine-structure constant | **Close relative**: the unified coupling fixed at the Planck end by a condition and carried to low energy; the condition there is a gravitational fixed point, here the whole on the sixteen |
| the same | Fabbrichesi, Nieto, Tonero and Ugolotti, "An asymptotically safe SU(5) GUT", arXiv:2012.03987, Phys. Rev. D 103, 095026 (2021) | An SU(5) with an interacting ultraviolet fixed point for the gauge coupling, matched at the unification scale to the Standard Model's couplings | **Close relative**: the unified coupling held by a fixed point above the unification scale |
| a coupling fixed by a count over the multiplet (`writes_whole_iff`, `cell_form`) | Akabane and Akama, "A Scale Invariance due to Compositeness Condition in the Induced Gauge Theory", arXiv:hep-th/0312151, Prog. Theor. Phys. 112, 757 (2004) | The compositeness condition fixes the induced gauge coupling, and it is scale-invariant along the flow at leading order in `1/N`, `N` the number of fermion species | **Close relative**: a coupling fixed by a condition counted over the matter, with no running; the count there is the species number at the cutoff, here the multiplet's whole |
| the same | Hattori, "Compositeness of gauge boson and asymptotic freedom in non-abelian gauge theory", arXiv:hep-th/0010147 (2000) | The compositeness condition `Z_3 = 0` gives `g` proportional to `1/sqrt(4 N_f T(R) - 11 C_2(G))` | **Close relative**: the coupling set by the multiplet's index `T(R)`, the same quantity whose sum gives `2` on the sixteen (`Whole.isospin_sq`) |
| `sin^2 theta_W = 3/8` and the gluon coupling from a condition (`Whole.weak_angle`, the record's row) | Terazawa, Chikashige and Akama, "Unified model of the Nambu--Jona-Lasinio type for all elementary-particle forces", Phys. Rev. D 15, 480 (1977) (OSTI record 7130462) | From a Nambu-Jona-Lasinio Lagrangian with Bjorken's massless conditions on composite vector fields, `sin^2 theta_W = 3/8` and the gluon coupling `8/3` of the fine-structure constant | **Convergent finding**, already credited on the record (`FORCE_WHOLE.md`); confirmed |

Searches made (generic terms): finite unified theory with a vanishing gauge beta function above the unification scale
and its one-loop condition; composite gauge bosons with `sin^2 theta_W = 3/8`; unification at an ultraviolet fixed point
and asymptotic safety; `1/alpha_GUT = 8 pi`, `g^2 = 1/2` at the unification scale; a gauge coupling from a
compositeness condition counted over fermion species; a gauge coupling fixed by an entropy or holographic bound (weak
gravity conjecture: bounds on couplings and cutoffs, no fixed value found); conformal unification with couplings that
stop running.

**What the searches leave as ours:** the unified coupling fixed by the act written whole on the complete sixteen, and
carried unchanged from the cell to a meeting scale set by the horizon and the Higgs value. No match was found for that
mechanism. Its value converges with Pronin and Stepanyantz; its no-running converges with finite unification.

### Proposed `PRIOR_ART.md` rows (for the research lead; not entered)

| C | ours | theirs | relation |
|---|---|---|---|
| new | `1/alpha_U = 8 pi` at the meeting scale, from the whole on the sixteen at the cell carried without running (`lean/CIRISHolon/GaugeCarryPaid.lean`, `conformance/unify/GAUGE_CARRY_PAID.md`) | Pronin and Stepanyantz, arXiv:hep-th/9803256 (1998): `alpha_GUT = 1/8 pi` at the unification scale | CONVERGENT FINDING on the value |
| new | `b_U = 0` from the meeting scale to the cell (`GaugeCarryPaid.b_zero_paid`; `ForceWholeCarry.b_zero`) | Kapetanakis, Mondragon and Zoupanos, hep-ph/9210218, Z. Phys. C 60, 181 (1993); Jones and Raby, Phys. Lett. B 143, 137 (1984); Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410; Babu, Enkhbat and Gogoladze, hep-ph/0204246 | CONVERGENT FINDING: finite unification, the unified beta function zero above the breaking scale |
| new | the unified coupling fixed at the cell by a condition and carried down | Eichhorn, Held and Wetterich, arXiv:1711.02949; Fabbrichesi, Nieto, Tonero and Ugolotti, arXiv:2012.03987; Frampton, hep-th/9905042 | CLOSE RELATIVE: a coupling fixed by an ultraviolet condition (gravitational or gauge fixed point, conformality) |
| new | the coupling fixed by a count over the multiplet (`GaugeCarryPaid.writes_whole_iff`, `ForceWhole.force_whole`) | Akabane and Akama, hep-th/0312151, PTP 112, 757 (2004); Hattori, hep-th/0010147 | CLOSE RELATIVE: the compositeness condition fixes the coupling from the matter count, scale-invariant |
| new | `sin^2 theta_W = 3/8` and the couplings from the whole (`Whole.weak_angle`, `ForceWhole.lean`) | Terazawa, Chikashige and Akama, Phys. Rev. D 15, 480 (1977) | CONVERGENT FINDING (credited in `FORCE_WHOLE.md`; no row yet) |
