BRIEF for a fresh agent: write a search program. You are given ONLY this page. Do NOT open
conformance/unify/B16A_CONE_THEOREM_STAKE.md, lean/CIRISHolon/ConeQuant.lean, anything else under
conformance/unify/b16a_runs/, or any study/forward record of cone.b16a.quantitative: the program must be
written blind to them. Do not ask another agent for the proof or for a formula.

Write ONE file: /Users/macmini/CIRISHolon-wt/fwd-base/conformance/unify/b16a_runs/cone_within_search.mjs
(Node, no dependencies, no network; exact arithmetic with BigInt rationals where the page says "exact").
Do not commit, do not git add, do not touch any other file in that worktree. Scratch files only under
/private/tmp/claude-501/s/948155736116/scratchpad/study-fwd/cone.b16a.quantitative/second/ .
When done, reply to the agent that asked with the path and how you worked out the least refl bound.

The statement under search (Lean 4, reals):

```lean
/-- The cross residual of one species: GANTT.md:166's R_s. Dimensionless. -/
def crossResidual (x t ZE ZB : ℝ) : ℝ := (x * ZE - ZB * t) / (ZB * t)

/-- The quadratic form of D itself, all nine entries. -/
def quad (C : Matrix (Fin 3) (Fin 3) ℝ) (k : Fin 3 → ℝ) : ℝ := ∑ i, ∑ j, k i * C i j * k j

/-- f. Arguments: c2 = ZB/ZE, the cross residual's bound, and the four residual bounds of the D of one species. -/
def coneBound (c2 eps da ds dc dr : ℝ) : ℝ := max (c2 * eps + da + dc) ((dr + ds) / 2 + dc)

/-- EffectiveCone within a bound, species by species, against ONE c. -/
structure EffectiveConeWithin {S : Type*} (D : S → Fin 3 → Fin 3 → ℝ) (c : ℝ) (f : S → ℝ) : Prop where
  positive : 0 < c
  common : ∀ s i j, |D s i j - (if i = j then c^2 else 0)| ≤ f s
```
```

```lean
theorem cone_within {S : Type*} (D : S → Matrix (Fin 3) (Fin 3) ℝ)
    (t x : S → ℝ) (ZE ZB : ℝ) (eps da ds dc dr : S → ℝ)
    (he : 0 < ZE) (hb : 0 < ZB) (ht : ∀ s, 0 < t s)
    (cross : ∀ s, |crossResidual (x s) (t s) ZE ZB| ≤ eps s)
    (axis : ∀ s, |D s 0 0 - x s / t s| ≤ da s)
    (symm : ∀ s i j, |D s i j - D s j i| ≤ ds s)
    (cyc : ∀ s i j, |D s (i+1) (j+1) - D s i j| ≤ dc s)
    (refl : ∀ s (k : Fin 3 → ℝ), |quad (D s) ![-k 0, k 1, k 2] - quad (D s) k| ≤
      dr s * (k 0 ^ 2 + k 1 ^ 2 + k 2 ^ 2)) :
    EffectiveConeWithin D (Real.sqrt (ZB / ZE))
      (fun s => coneBound (ZB / ZE) (eps s) (da s) (ds s) (dc s) (dr s))
```

(`![-k 0, k 1, k 2]` is the vector k with its first component negated. Indices are Fin 3, so i+1 is mod 3.)

What the program does. It draws D (one 3 by 3 real matrix: one member s is enough), t, x, ZE, ZB with
ZE, ZB, t > 0. For what it drew it computes the LEAST value of each of the five bounds that makes the five
hypotheses true: eps (cross), da (axis), ds (symm), dc (cyc), dr (refl). For refl YOU work out the least
bound: one way is to maximise over k numerically and then confirm the value exactly; no formula is handed
over. It evaluates coneBound (ZB/ZE) eps da ds dc dr and compares with every entry of D - c^2 I, c^2 = ZB/ZE
(that is: |D i j - (if i = j then c^2 else 0)|). It reports, for each family: the count of draws, the count
of VIOLATIONS (an entry larger than coneBound) confirmed in exact rationals, and the largest ratio of an
entry of D - c^2 I to coneBound. A candidate violation is flagged in floating point at tolerance 1e-9 and
is REPORTED only when confirmed in exact rationals (if dr is irrational, confirm with an exact rational
upper bound on dr that you prove is an upper bound, and say how). Print every confirmed violation in full
(the rationals drawn, the five bounds, coneBound, the entry).

The families (u, v, w drawn uniformly and at the ends of their ranges, both signs; c^2 = ZB/ZE drawn in
[1/4, 4], including 4):
- F1 uniform: nine entries uniform in [-2c^2, 2c^2], x/t uniform in (0, 4c^2].
- F2 scalar: D = a I, with x/t = a (only cross nonzero) and with x/t = c^2 (only axis nonzero).
- F3 one diagonal entry: D = diag(c^2, c^2 + u, c^2) and its two turns.
- F4 antisymmetric: D = c^2 I + u N for every antisymmetric N with entries in {-1, 0, 1}.
- F5 symmetric off-diagonal: D = c^2 I + u M for every symmetric M with zero diagonal and entries in {-1, 0, 1}.
- F6 single entry: D = c^2 I + u E_ij for each of the nine (i, j).
- F7 sums of two members of F2 to F6 with independent sizes.
- F8 near zero: F1 scaled by 1e-6.
1,000,000 draws for each family and each seed. Draws are rationals (so the exact confirmation is possible).

Runs: 3 seeds, the seeds printed; a seeded generator of your own so a rerun gives the same bytes. Usage:
  node cone_within_search.mjs --seed <n> [--draws <n>] [--plant none|halved|nocyc|c2one]
Output: plain text to stdout, one line per family "F<k> draws=<n> violations=<n> max_ratio=<x>", then a
line "S=<total confirmed violations>" and the seed. Exit 0 whenever the search ran to its end, whatever S is.

Planted faults (--plant), each a change to the bound the program checks against, the draws unchanged. Each
must be CONVICTED (violations >= 1) by the named families, with the count printed:
- halved: coneBound halved (must be convicted by F2 and by F3);
- nocyc: the dc term removed from both branches of the max (must be convicted by F3);
- c2one: c2 replaced by 1 inside coneBound, with ZB/ZE fixed at 4 for the draws of that run (must be
  convicted by F2 with x/t = a).
With --plant the program prints the same lines plus "plant=<name>".

Machine rules: run under nice -n 19, single thread, one run at a time; keep the whole of 3 seeds x 8
families to minutes (if 1,000,000 exact draws per family is too slow, do floats first and exact only on
candidates, as the page says). Do not run anything else heavy.
