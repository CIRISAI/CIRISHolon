# The gauge group row in Lean: GROUP-1's 4 of 132, in the kernel

File: `lean/CIRISHolon/GaugeGroup.lean` (no imports; standard axioms only; the searches run by
`decide!`, kernel reduction, as `Forced.lean` and `Periods.lean` run theirs; no `native_decide`,
no `sorry`, no `axiom`). Checked with
`lake env lean CIRISHolon/GaugeGroup.lean`: zero errors, 429 s, peak 4.8 GB. `#print axioms` on the theorems below gives `propext`, `Quot.sound` and (for `candidates_complete`) `Classical.choice`, the standard three.

## The statement

`gauge_group_four_of_132 : ∀ c ∈ candidates, c.consistent ↔ c ∈ [so10_16, so10_16bar, e6_27, e6_27bar]`

Of the 132 candidates, a candidate is consistent (complex, anomaly-free, holding one generation)
if and only if it is SO(10)'s 16 or 16bar or E6's 27 or 27bar. With it:

| theorem | what it says |
|---|---|
| `candidates_count` | there are 132 candidates |
| `candidates_complete` | every dominant highest weight of dimension 2 to 32 of the thirty algebras is a candidate |
| `freudenthal_is_weyl` | every candidate's Freudenthal weight count is its Weyl dimension |
| `complex_count` | 52 of the 132 are complex |
| `complex_anomaly_free_count`, `complex_anomaly_free_iff` | exactly 4 are complex and anomaly-free: D5 `[0,0,0,0,1]`, `[0,0,0,1,0]`; E6 `[0,0,0,0,0,1]`, `[1,0,0,0,0,0]` |
| `four_hold_a_generation` | each of the four holds one generation, by an explicit regular embedding, hypercharge and whole content |

These are the record's numbers: `GROUP1_RESULTS.md` has 132 representations, 52 complex, 4 of
them anomaly-free, and the 4 are the hits.

## The definitions and their sources on the record

Every premise is a definition computed in the file; there is no hypothesis and no table taken as
data. The thirty algebras are also written out as literals (`algA1` to `algG2`), and
`simple_A1` to `simple_G2` prove, in the kernel, that each literal is what `simple` computes
(Cartan matrix, symmetriser, positive roots); `groups_eq` assembles them. The literals save the
kernel from recomputing the roots in every later theorem.

| Lean | the record |
|---|---|
| `cartanEntry`, `symEntry`, `simple`, `groups` | `group.rs`, `Algebra::simple` and `groups`: Bourbaki numbering, `C_ij = <alpha_i, alpha_j^vee>`, `d_j = (alpha_j, alpha_j)/2`; A1..A8, B2..B8, C3..C8, D4..D8, E6, E7, F4, G2 (stake, "The search space, exactly") |
| `rootsOf` | `Algebra::new`: the simple roots closed under the simple reflections, the positive ones kept |
| `Alg.dim` | `Algebra::weyl_dim`: `prod (lambda+rho, alpha) / (rho, alpha)` over positive roots |
| `labelBound`, `box`, `Alg.irreps`, `candidates` | `Algebra::irreps_up_to`: every dominant label vector of dimension 2 to 32. The stake grows labels from zero while the dimension stays at most 32, "a monotone function of each label"; the Lean file cuts each label at the first value whose dimension passes 32 and proves the monotonicity (`dim_mono`), so the list is complete (`candidates_complete`) |
| `Alg.weights` | `Algebra::weights`: Freudenthal's formula level by level, `k` from 1 to `level / height(alpha)`, a candidate with a nonpositive side not a weight. Weights are keyed by their depth below the highest weight, which is the same identification as by labels (the Cartan matrix is invertible) |
| `selfConj`, `Cand.complex` | stake, "Chiral": the weight multiset is not equal to its negative |
| `anomalyFreeW`, `Cand.anomalyFree` | stake, "Anomaly": `sum_w m_w f(w)^3` identically zero as a cubic form in `f`. The record tests it on the grid `{0,1,2,3}^rank`; the file tests its coefficients, the third moments `sum_w m_w w_i w_j w_k`, which vanish exactly when the form does |
| `Alg.isRegularEmb` | `Algebra::sm_embeddings`: `a`, `b` positive roots of equal length at 120 degrees with `a + b` a root, `c` a positive root orthogonal to both |
| `genWitness`, `HoldsGeneration` | `branch_sm`, `match_generation`: the hypercharge `6Y = (hy . mu) / hd` vanishes on the labels of `a`, `b`, `c` (it lives on the commutant), is whole on every weight, the branched weights equal the weights of a listed content (read from the A2 and A1 weight systems), and the content holds `Q, u^c, d^c, L, e^c` with `6Y = 1, -4, 2, -3, 6` or the conjugate five |
| `Cand.consistent` | `Row::is_hit`: complex, anomaly-free, one generation |

The witnesses: SO(10), `a = alpha_2`, `b = alpha_3`, `c = alpha_1 + alpha_2 + alpha_3 + alpha_4`,
`hy = (3, 1, -1, -3, 0)`, `hd = 1`; E6, `a = alpha_3`, `b = alpha_4`,
`c = alpha_1 + alpha_2 + alpha_3 + alpha_4`, `hy = (3, -3, 1, -1, 0, 0)`, `hd = 1`. The 16 holds
the conjugate generation and a singlet under this embedding, the 16bar the generation and a
singlet; the 27 holds the generation, the singlet of the 16, and
`(3,1)_-2 + (3bar,1)_2 + (1,2)_3 + (1,2)_-3 + (1,1)_0`, as the record's table lists.

## How the kernel carries it

The record's search is a finite check at every step, and every step is in the kernel: the roots,
the 132 weight systems by Freudenthal's formula, the three gates, the four embeddings. The work
is split one theorem per algebra (`summary_A1` to `summary_G2`, each reading every candidate's
name, highest weight, Freudenthal-equals-Weyl, complex and anomaly-free), and the 132 readings
are joined in `candidates_summary`. The completeness of the candidate list is proved for every
label vector, not checked on a finite set: `dim_mono` (the Weyl product is monotone in the labels,
every factor nonnegative) with `groupFacts_all` (each label bound is followed by a dimension
above 32).

## The plant

A copy in the scratch space with the namespace renamed and one statement made false: in
`summary_D5` the 16's complex flag set to `false`. The kernel convicts it: "tactic 'decide!' proved that the proposition ... is false".

## Premises ledger

| premise | kind |
|---|---|
| the thirty Cartan matrices and symmetrisers | definition (`cartanEntry`, `symEntry`), from `Algebra::simple` |
| the positive roots | definition (`rootsOf`), computed |
| the candidates | definition (`candidates`), computed; complete by `candidates_complete` |
| the weights | definition (`Alg.weights`, Freudenthal), computed; checked against Weyl by `freudenthal_is_weyl` |
| complex, anomaly-free, one generation | definitions, the stake's |
| the four embeddings and hypercharges | witnesses, checked by `decide!` |
| hypotheses over free objects | none |

## Prior art and convergent findings

`PRIOR_ART.md` row C9 holds this result's credits: Georgi and Glashow, Phys. Rev. D 6, 429 (1972)
and Phys. Rev. Lett. 32, 438 (1974); Okubo, Phys. Rev. D 16, 3528 (1977); Gürsey, Ramond and
Sikivie, Phys. Lett. B 60, 177 (1976); Fritzsch and Minkowski, Ann. Phys. 93, 193 (1975); Georgi,
AIP Conf. Proc. 23, 575 (1975); and Slansky, Phys. Rep. 79, 1 (1981) for the branchings. That the
complex representations of the simple groups with no cubic anomaly are SO(4n+2)'s and E6's, and
that SO(10)'s 16 and E6's 27 each hold a generation, is theirs; the Lean theorem is a convergent
finding with them, a hit credited by name. What is added here is the finite search, closed in a
proof checker.

Opened for this note:

- H. Georgi and S. L. Glashow, "Gauge theories without anomalies", Phys. Rev. D 6, 429 (1972),
  doi:10.1103/PhysRevD.6.429. The copy opened is a scan whose text could not be extracted; its
  bibliographic data were read. The result is cited from `PRIOR_ART.md` C9.
- G. Roepstorff, "A class of anomaly-free gauge theories", arXiv:hep-th/0005079 (2000), abstract:
  anomaly coefficients of the graded representation on an exterior algebra vanish for
  `G ⊂ SU(n)`, `n ≠ 3`. A neighbouring result on SU(n), not on the selection of SO(10) and E6.
- J. Tooby-Smith, "HepLean: Digitalising high energy physics", arXiv:2405.08863 (2024), abstract
  and summary: a Lean 4 library that formalises the Standard Model's anomaly cancellation
  conditions and their solutions. The nearest formal work found; it works with the charges of
  given fermion content, not with the representations of the simple groups. No Lean or other
  proof-checker formalisation of the selection of SO(10) and E6 among the simple groups'
  representations was found in these searches (generic terms: Lean, Lie algebra representations,
  Weyl dimension, anomaly-free, grand unification).

## Proposed text (for the research lead)

STEELMAN.md fair-table row:

`| gauge group | 4 | assumed | assumed (SO(10)) | derived (selected: 4 of 132; proved in Lean, GaugeGroup.lean) |`

EndToEnd.lean header, THE FAIR TABLE:

`  gauge group               | GaugeGroup.gauge_group_four_of_132 (GROUP-1, | none`
`                            | 4 of 132, in the kernel)                       |`

CAMPAIGNS.md:

`| GROUP1-LEAN | GROUP-1's 4 of 132 in the Lean kernel: 132 candidates, complete; 52 complex; 4 complex and anomaly-free; each holds a generation (`gauge_group_four_of_132`) | `conformance/unify/GAUGE_GROUP_LEAN.md` (branch `lean/gauge-group`) |`

## Scope, as the record states it

The search space is the stake's: compact simple algebras of rank at most 8, representations of
dimension at most 32, regular embeddings. The theorem is that space's theorem, in full. The
stake's own sentence on what is derived stands with it: the smallest group the count's
requirements leave is SO(10).
