# WHOLE: a closed set holds one whole

witness: `Whole.whole_of_sixteen` (`lean/CIRISHolon/Whole.lean`: 15 theorems, zero errors, no `sorry`; three planted
false statements refused, each with its errors). Spine: `StraightLine.colours_make_a_whole` (step 3),
`ThirdShare.thirds_make_whole`, `SixSpin.read_keeps_trace`, `Locks.sixteen_balanced` and `Locks.sixteen_charge_sq`.
Campaigns 136 and 130. No stake: nothing here is a read. The reads that use it are THIRD-JOIN-1 (read) and HALF-1
(branch `unify/half1`, drafted, with its one reviewer).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE. The sector the plant acts on is the Lean statement
itself: each planted statement is false, and the checker refuses each (the isospin's sum as `3`; the force's share as
`1/3`; the weak angle as `1/4`). M-BARE-CHARGE: "squared charge" is the sum of `Q^2` over the sixteen words of
`Locks.sixteen`; no bare charge is read. M-COND-PROBE: nothing here is a read, and no number is conditioned on a run.

## The finding

**The spine says one sentence in four places: a closed set holds one whole. Written once for couplings, it gives the
three numbers from counts the spine already has: a third for the family's coupling squared, a half for a force's, and
three sixteenths for light's, with the weak angle `3/8` between the last two.**

## Smallest piece first

1. **The sentence, where the spine already has it.** Three colours read together hold one whole beat
   (`colours_make_a_whole`). Three copies share one read, a third each (`thirds_make_whole`). The read's kept and
   marked branches keep the whole between them (`read_keeps_trace`). The complete sixteen is balanced in every charge
   (`sixteen_balanced`).
2. **The same sentence for couplings.** Take the squared couplings that the members of a closed set hold of one act,
   and let them sum to one whole.
3. **Three copies under the read.** Three alike summing to one: each is `1/3` (`whole_of_three`). The coupling is
   `1 / sqrt 3 = 0.5774` (`ThirdShare.third_coupling`).
4. **The sixteen under one force.** The sixteen's squared weak isospin sums to `2` (`isospin_sq`); so do the squares of
   one colour generator (`colour_sq`) and, in the unified measure, of the hypercharge (`forces_alike`). One whole
   over a sum of two: a force's coupling squared is `1/2` (`whole_of_sixteen`).
5. **The sixteen under light.** Their squared charge sums to `16/3` (`charge_sq`, `Locks.sixteen_charge_sq`): light's
   coupling squared is `3/16`, and one over it is the sixteen's own `16/3` (`shares`).
6. **The weak angle falls out.** `3/16` is `1/2` times `3/8`, and `3/8` is the isospin's sum over the charge's
   (`weak_angle`). That every force holds the same whole on the sixteen is the meeting of the couplings; that the
   whole is one is their value.
7. **As inverse couplings**, `4 pi` over the square: `8 pi = 25.1327` for a force, `64 pi / 3` for light, `12 pi` for the
   family (`inverse_couplings`, `eight_pi_window`).

## Beside the record

Arithmetic on numbers already on the record. Each counts zero; each is stated with the regime it was read in.

| the whole's number | on the record | where | regime |
|---|---|---|---|
| the family's coupling `0.57735` | the top at `173.266` GeV against `172.57 +- 0.29` when the coupling is set there; where the top fits, `0.56735` | `THIRD_JOIN1_RESULTS.md` (T-MET), `table_rows2/top_closure.txt` | partners at 1 TeV, the masses engine's tree-level matching |
| a force's `1/alpha = 8 pi = 25.1327` | `25.2511`, the coupling that reproduces `alpha_em` from the horizon's meeting scale; `25.179`, the engine's own meeting | `table_rows2/one_coupling.txt`, `RUNNING1_RESULTS.md` | partners at 1 TeV, tan beta 50, two orders of the running |
| the weak angle `3/8` at the meeting | `3/8` | `GROUP1`, `STEELMAN.md` | derived on the record |
| the sixteen's `16/3` | dark matter over baryons, `5.364 +- 0.065` | `Forced.lean`, `Locks.lean`, `STEELMAN.md` | derived on the record |
| the family's share over the force's, `2/3` | `0.645` where the top fits | arithmetic on the two rows above | partners at 1 TeV |

## What this note states and what is owed

- **The theorem:** the counts. If a closed set holds one whole, the three couplings are a third, a half and three
  sixteenths, and the weak angle is `3/8`.
- **Owed as a derivation (campaigns 130 and 136):** that a coupling is such a share. For the family it is the question
  THIRD-JOIN-1 leaves, which word is read as one copy. For a force it is why the sixteen's squared couplings to it sum
  to one. Both are one question: what in the walk makes a thing's coupling to an act the share of the act it takes.
- **Owed as a read:** HALF-1. With the meeting scale from the horizon and a force's coupling at the half, the three
  gauge couplings at the Z with none measured.

## Prior art

`sin^2 theta_W = 3/8` where the couplings meet: Georgi, Quinn and Weinberg (1974), from the same sums over a
generation. The sixteen as one home of a generation: Georgi and Glashow; Georgi; Fritzsch and Minkowski (1975).
`PRIOR_ART.md` C9 holds both with GROUP-1, convergent findings; the meeting of the couplings at two orders is C23. A unified coupling fixed by a count and not by a measurement is
searched for in `PRIOR_ART.md` and the literature before any page calls it new.
