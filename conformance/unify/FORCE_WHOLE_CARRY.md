# FORCE-WHOLE-CARRY: the unified coupling carried from the cell to the meeting scale

witness: `ForceWholeCarry.b_zero` (`lean/CIRISHolon/ForceWholeCarry.lean`: 8 theorems, zero errors, no `sorry`,
`#print axioms` only `propext`, `Classical.choice`, `Quot.sound`; six planted false statements refused, one error
each). Spine: `ForceWhole.force_whole`, `Whole.sumOver`, `Whole.isospin_sq` (the whole on the sixteen);
`ForceWholeJoin.chain_first_order` (the chain at the cell, with holonomics ruled 2026-12-13, `FORCE_WHOLE.md`).
Steps 3, 6 and 11 of the straight line: the closed group is the object, here the complete sixteen as one multiplet of
the act. Campaign 136, the gauge-couplings row. The survey: `conformance/kernel_spike/SURVEY_GAUGE_CARRY.md`. No
stake: nothing here is a read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE, M-LOOP-BLIND. M-LOOP-BLIND: "loop" names the order of the running (one loop, two loops), and no holonomy is read. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each. M-BARE-CHARGE: "charge" is the weak isospin
`t` of `Whole.sixteenIso`; no bare charge is read. M-COND-PROBE: nothing here is a read, and no number is conditioned
on a run.

## The finding

**The carry is the identity on one condition. If the whole holds at every scale of an interval on the same complete
multiplet, the coupling is `1/2` at every scale of it, and a one-loop running there has coefficient zero. With
holonomics at every scale and the sixteen one multiplet from the cell down to `M* = 1.3529e16` GeV,
`1/alpha_U = 8 pi` holds at `M*` and `b_U = 0` above it.**

**That is a statement about the unified theory's content above `M*`: it is finite at one loop. The record derives the
group, SO(10), and the three sixteens, whose index alone gives `b = -18`. It names none of the rest. `b_U = 0` asks
the rest for index `18`: the condition of the finite-unification programme, a convergent finding.**

**HALF-1's numbers leave room for `|b_U| <= 0.111` over the `6.70` e-folds from the cell to `M*`, if the whole of its
gap `25.2511 - 8 pi = 0.1184` is running. The scheme shift of the half, `0.133` to `0.212`, is larger than that gap
(arith).**

## Proved

Smallest piece first.

1. **One scale.** One multiplet of the act (`OneMultiplet`: every word taken with `g t^2`) and the whole give
   `g = 1/2` (`whole_at_scale`, from `ForceWhole.force_whole`).
2. **Two scales.** With one multiplet and the whole at both, the coupling is equal at both (`carry_equal`).
3. **An interval.** At every scale of an interval where both hold, `g = 1/2` and `4 pi / g = 8 pi` (`no_run_on`).
4. **No running.** If `1/alpha = 4 pi / g` runs at one loop with coefficient `b` between two distinct positive scales
   of the interval, `b = 0` (`b_zero`).
5. **Below the meeting scale.** On a split multiplet, the quark doublets at one coupling and the lepton doublets at
   another, the whole `6 gq / 4 + 2 gl / 4 = 1` holds at `(1/2, 1/2)` and at `(2/3, 0)` (`broken_underdetermined`).
   Where the group is broken, the whole fixes one combination, not each force, and the three couplings run as
   RUNNING-1 and HALF-1 have them.
6. **The content.** With `T(16) = 2` and `C_2(SO(10)) = 8`, three sixteens alone give the supersymmetric one-loop
   coefficient `-18`, and `b_U = 0` holds exactly when the rest carries index `18` (`so10_three_sixteens`). The
   finite SU(5) of Kapetanakis, Mondragon and Zoupanos has index sum `15 = 3 C_2` (`su5_finite_count`). The three
   sixteens alone move `1/alpha` by more than `19` over more than `6.70` e-folds (`minimal_runs`). The indices are
   quoted, not derived here.

### The hypotheses, and what carries each

| hypothesis | what it says | what on the record carries it |
|---|---|---|
| `OneMultiplet` on `[M*, cell]` | the act takes every word of the sixteen with one coupling: the unified group unbroken | GROUP-1 (SO(10)'s 16, 4 of 132) and SIXTEEN-FORCED-1 give the sixteen as one home of a generation; that the group is unbroken from the cell down to `M*` is the record's placing of the meeting at `M*`, from the horizon (`TABLE_ROWS1_NOTE.md`, section 1) |
| `hone` at every scale | the whole | holonomics, ruled 2026-12-13 at every scale |
| `hrun` | a one-loop running on the interval | the form the record's running takes (RUNNING-1); used only to read off `b` |

## Arithmetic beside the record (counting zero)

| quantity | value | regime |
|---|---|---|
| the cell's scale | `E_Planck / 1.110 = 1.0998e19` GeV | the cell `4 sqrt (ln 2) / 3 = 1.110` Planck lengths, `E_Planck = 1.22089e19` GeV |
| e-folds from the cell to `M*` | `L = 6.7007` | `M* = 1.3529e16` GeV |
| the gap, DR-bar | `25.2511 - 25.1327 = +0.1184`, `b = +0.111` | partners at 1 TeV, tan beta 50, two loops (`table_rows2/one_coupling.txt`) |
| the gap, the half read in MS-bar SU(5) | `-0.0143`, `b = -0.013` | HALF-1's shift `0.133` |
| the gap, the half read in MS-bar SO(10) | `-0.0938`, `b = -0.088` | HALF-1's shift `0.212` |
| the meeting scale's error | `0.0076` in `1/alpha`, `b = 0.007` | HALF-1 |
| three sixteens alone, `b = -18` | `1/alpha (M*) = 5.94` | one loop over `L` |
| minimal supersymmetric SU(5), `b = -3` | `1/alpha (M*) = 21.93` | one loop over `L` |

## The row, stated for the research lead to rule

Ruling nothing.

With the carry (`b_U = 0` above `M*`), `1/alpha_U = 8 pi` at `M*` is derived, from holonomics at the cell carried
without running. `M*` itself comes from the horizon and the Higgs value through the unit Dirac coupling that campaign
130 reads. HALF-1's two lines then read:

- **(a)** With `8 pi` at `M*` derived, the measured `alpha_em` is no longer needed for the unified coupling. One number
  is still needed to close the running below `M*`: the partner scale. HALF-1's line (a) reads it from the measured
  `alpha_em` as `796.6` GeV, and there the other two couplings meet their bars (W-MET, S-MET). So the carry turns
  line (a) from "one coupling measured, two derived" into "the partner scale measured through `alpha_em`, the three
  couplings' meeting value derived".
- **(b)** With no coupling measured, five points of the window's grid, `833` to `1017` GeV, hold all three couplings
  inside the `1 %` rule. The window is ONE-CONTENT-1's, and it carries the measured `alpha_em` and
  `sin^2 theta_W` through the engine's own meeting scale (HALF-1). So line (b) becomes a derivation of all three
  couplings only when the partner scale is derived without them.

What remains, each a run or a derivation:

1. **The finite content.** A supersymmetric SO(10) content above `M*` with index `18` beyond the three sixteens,
   finite at one and two loops. Owed: the content, named from the walk, and a run of the engine's running with that
   content above `M*`, reading `b_U` at one and two loops. Campaign 136.
2. **The partner scale's value**, derived from the walk and not from a measured coupling. The heavy spectrum
   (campaigns 88, 131), and then HALF-1's three lines read at that scale with no coupling measured.
3. **The scheme.** At the room above, `0.111`, the scheme shift `0.133` to `0.212` decides whether the half and
   HALF-1's gap agree. Owed: the walk's own matching constant to the engine's DR-bar coupling (HALF-1, owed list).

## Planted false statements

Each was placed in a scratch copy of the file, after the true theorems, with the namespace renamed, and checked with
`lake env lean` (exit status `1` each).

| plant | statement | errors |
|---|---|---|
| 1 | one multiplet and the whole give `g = 1/3` | 1 (`linarith failed`) |
| 2 | on the interval `4 pi / g = 4 pi` | 1 (`unsolved goals`) |
| 3 | the split whole holds at `(2/3, 1)` | 1 (`unsolved goals`) |
| 4 | three sixteens alone give `b = 0` | 1 (`unsolved goals`) |
| 5 | three `(5 + 5bar)` and one `24` make SU(5) finite | 1 (`unsolved goals`) |
| 6 | the three sixteens alone move `1/alpha` by less than `19` | 1 (`linarith failed`) |

## Prior art

- **Convergent finding:** a unified theory whose gauge beta function vanishes above the unification scale.
  - Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218, Z. Phys. C 60, 181 (1993): SU(5)
    models "finite to all orders before the spontaneous symmetry breaking".
  - The one-loop condition `sum_i l(R_i) = 3 C_2(G)`, which "automatically ensure[s] also two-loop finiteness".
  - The content with the adjoint: "three (5bar + 10)", "four (5 + 5bar), and one 24".
- Jones and Raby, "A Two Loop Finite Supersymmetric SU(5) Theory: Towards a Theory of Fermion Masses", Phys. Lett.
  B 143, 137 (1984).
- Heinemeyer, Mondragon, Tracas and Zoupanos, "Reduction of Couplings and its application in Particle Physics",
  arXiv:1904.00410.
- `PRIOR_ART.md` C9 (the sixteen, `3/8`) and C23 (two-loop unification with a common threshold).
- A unified coupling held at `8 pi` by a whole on the complete sixteen is searched for in `PRIOR_ART.md` and the
  literature before any page calls it new.
