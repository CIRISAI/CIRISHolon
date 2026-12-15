# The light families and the mixing from the six-spin form: the closed form, its numbers, and the one statement that fails

Campaigns 131 and 135, with 88. 2026-12-14. A derivation with its arithmetic, landed as one Lean file
(`lean/CIRISHolon/LightFamilies.lean`) and this page. It reads the record's six-spin form (`SIX_SPIN_FORM.md`,
`SixSpin.lean`) and TURN-SPREAD-1's level files; it runs no kernel.

## The finding

- **The light levels in closed form.** For a turn alike on three axes, the six copies' walk phases stand on an even
  ladder with step `Delta = 6 pi eps` (read: `18.84955` against `6 pi = 18.84956`, at every box). The five light
  levels are then `gamma_k = 36 pi^2 c_k eps^2 / Gamma_h`, with `Gamma_h` the heavy copy's rate and `c_k` three pure
  numbers, the critical values of the ladder's polynomial: `2.047197` (twice), `2.483048` (twice), `2.606178`; their
  sum is `35/3`. The closed form gives every light level of the form within `0.962` to `1.067` at the 27 rung cells
  read (three turns, three strengths, three boxes; at strength `1/4` within `0.996` to `1.020`), and the sum rule
  within `0.945` to `1.035` (at strength `1/4`, `0.992` to `1.003`).
- **One light scale, forced by the ladder.** The ratios of the light levels are `0.785517` and `0.952755` of the
  largest, with the lowest over the middle pair `0.824469`, at every size of turn, read and box: TURN-SPREAD-1 read
  `r` from `0.81267` to `0.82325`. The light levels come in two equal pairs and one single, and each pair is a mirror
  pair (one even, one odd: `MirrorFamilies.lean`).
- **Against the measured ratios, the statement that fails.** The measured ratios of a first family to a second at
  the join are `u/c = 1.979e-3`, `d/s = 5.000e-2`, `e/mu = 4.745e-3`. The form's smallest ratio of two light levels is
  `0.7855`: above the measured by a factor of `15.7` (`d/s`), `166` (`e/mu`) and `397` (`u/c`), and further under a
  rate read as a squared mass. The form at its standing read and the alike turn gives the second family's scale; the
  first family's is not in it.
- **At the hand's own size** (`X = 0.0214` on each axis, HAND-5) the ladder's step, `6 pi X = 0.403` a beat, is four
  times the heavy rate (`0.098` on the box of 21), so rank one is gone: the six levels share the read, the median
  light level over the heaviest is `0.24` to `0.97` (boxes 21 and 27), against `c/t = 2.654e-3`, `s/b = 1.540e-2`,
  `mu/tau = 5.065e-2`. The measured `c/t` asks, on the box of 21 at strength `1/2`, a turn of `1.88e-4` on each axis
  for the lowest light level: `1/114` of the hand's.
- **The mixing.** The up and the down word of one colour are read at the same place in the frame; they differ
  only in the frame from which the read's width is taken, one frame ahead (`frame_sixteen.rs`, `width(k + 3 b)`;
  FRAME-SIXTEEN-1, S1). At a steady read that is one operator at one place, so the two words take one form, on channel
  (a) and on every channel (KEYSTONE-1's K-T says the same for channel (b)). One form for both sets gives
  no mixing between mass states of different levels (`word_blind_mixing_diagonal`): the three angles are `0`, `0`,
  `0` and the phase `0`, against the measured `0.2250`, `0.0418`, `0.0037` and `delta = 1.14` rad. Because the light
  levels come in equal pairs, the mass states inside each pair are fixed by whatever lifts the pair; the mixing is
  that lift, read differently by the up and down words, and the words differ only through the read's change over one
  frame: a read whose width changes from frame to frame, the change the record names as the matter excess's source
  (step 5). MIXING-B-1's review (`unify/mixing-b1`) found this. `StrongCP.lean` keeps the phase it will carry.
- **The Higgs.** The record's objects give `109.83` GeV with no stop mixing and `124.36` GeV at maximal mixing
  (HIGGS-1). The stop mixing `X_t = A_t - mu cot beta` at tan beta `49.29` is `A_t` to `2 %`; the one object owed is
  the trilinear `A_t` at the partner scale from the walk. No object on the record gives it.

## The pieces, smallest first

1. **The form near the six copies** is `H = (1 - c G) Z`, `Z = diag z_J` (`SixSpin.cluster_form`). With no turn the
   six spin vectors are one, so `G = g 1 1^T`, and the six `z_J` are one (`ForcedThree`: each class of sites carries
   an exact copy of the walk). `H` has one worn level along `h = (1, .., 1) / sqrt 6` and five unworn: the keystone.
2. **A turn splits the phases.** `z_J = z exp(i theta_J)`. At first order the spin vectors' split drops out of the
   light block (`P_L 1 = 0` kills both of its rank-one parts), so the light block is `z (1 + i P_L Theta P_L)`: a
   splitting with no wear.
3. **The wear comes through the heavy vector.** At second order the light block takes `-(1 / 6cg) w w^dagger` with
   `w = P_L Theta h`, so a light eigenvector `k` of the compressed `Theta` is worn at
   `gamma_k = (4 / Gamma_h) |<k|w>|^2`. This is the repeated read's leak through the worn state: Misra and Sudarshan's
   survival under repeated reads (`PRIOR_ART.md` C65) and the adiabatic elimination of a fast-decaying level
   (Muga, Echanobe, del Campo and Lizuain 2008), credited below.
4. **The compressed eigenvectors are explicit.** For a root `mu` of `sum_J h_J^2 / (theta_J - mu) = 0`, the vector
   `k_J = h_J / (theta_J - mu)` is orthogonal to `h` (`compressed_orth`), satisfies `(theta_J - mu) k_J = h_J`, so
   `P_L Theta k = mu k` (`compressed_eigvec`), and its overlap with `Theta h` is one (`overlap_is_one`). So
   `gamma_k Gamma_h = 4 / sum_J h_J^2 (theta_J - mu_k)^-2`: every light level from the six phases alone. The
   secular equation of a diagonal matrix changed at rank one is classical numerical linear algebra; see "Prior art
   and convergent findings".
5. **The turn scales the phases**, so the roots scale, each level goes as `eps^2` (`level_scale`), and the ratio of
   any two light levels does not move (`level_ratio_scale`). The sum of the light levels is
   `4 Var_h(theta) / Gamma_h` (`var_identity`).
6. **A second scale needs a tie.** If two copies share a phase, their difference is an eigenvector of the compression
   with no overlap on `Theta h`, and that level takes nothing at this order (`tie_share_zero`).
7. **The alike turn gives the even ladder.** The turn alike on three axes is the beat at `(1 + eps) k`; the copy `J`
   sits at `k + (2 pi / 3) J (1, 1, 1)`, and the beat's phase rises by 9 for each unit of momentum along `(1, 1, 1)`:
   the front's three cells a frame along colour's axis, three frames a beat (`ForcedThree.lean`). So
   `theta_J = 6 pi eps J`, a ladder with no tie. Read on the boxes of 15, 21, 27: the step over the turn has median
   `18.84955` against `6 pi = 18.84956` on every box, the largest departure of one step from the mean step `6.2e-4` of
   it at the smallest turn, growing with the turn (a second-order effect).
8. **The ladder's levels.** With `y = mu / Delta`, `h_J^2 = 1/6`, the secular sum is `P'/P` for
   `P = (y^2 - 1/4)(y^2 - 9/4)(y^2 - 25/4)` (`ladder_poly`), so the five roots are `P`'s critical points: `y = 0` and
   `y^2 = (35/2 -+ sqrt 112) / 6` (`ladder_deriv`, `ladder_crit`), `y = 0, +-1.073700, +-2.163447`. The level at `y`
   and at `-y` is one (`ladder_pair`). `c_k = 24 / sum_J (a_J - y_k)^-2 = -24 P(y_k) / P''(y_k)`; the variance is
   `35/12` (`ladder_var`), so `sum c_k = 35/3`.

## The numbers

**The closed form against the form's levels** (`light_families/lf_closed.txt`): the closed form's level over the
form's level, medians over modes, all five levels, strength `3/4`, `1/2`, `1/4`.

| box | turn `T0` | `T1` | `T2` |
|---|---|---|---|
| 15 | `0.965` to `0.999` | `0.964` to `1.002` | `0.962` to `1.013` |
| 21 | `0.985` to `0.998` | `0.985` to `0.999` | `0.985` to `1.006` |
| 27 | `0.999` to `1.059` | `0.999` to `1.062` | `1.002` to `1.067` |

The sum of the form's light levels times `Gamma_h` over `4 Var(theta)`: medians `0.9454` to `1.0345` over the 27
cells, `0.9924` to `1.0027` at the weakest read, where the heavy rate is smallest, as the second-order elimination states.
`r` from the closed form `0.82301` to `0.82425`, from the form `0.81280` to `0.82325`.

**The ladder** (`light_families/lf_ladder.txt`): `c_k = 2.04719680, 2.48304773, 2.60617761, 2.48304773, 2.04719680`,
the same by `-24 P / P''`; sum `11.6666667 = 35/3`; lowest over highest `0.785517`, middle pair over highest
`0.952755`, lowest over the middle pair `0.824469`.

**Against the measured** (arXiv:2510.01312v2 Table 6, `M_GUT = 2e16` GeV, `M_SUSY = 3` TeV, tan beta `50`, as
`RANK_RATIO1_STAKE.md` quotes it; `light_families/lf_ratios.txt`):

| ratio | measured | squared | the form, small turn (any two light levels) | the form at the hand (boxes 21, 27) |
|---|---|---|---|---|
| `c/t` | `2.654e-3` | `7.05e-6` | `36 pi^2 c_k eps^2 / Gamma_h^2`, set by the turn | `0.24` to `0.42` (lowest light over heaviest) |
| `s/b` | `1.540e-2` | `2.37e-4` | the same | the same |
| `mu/tau` | `5.065e-2` | `2.57e-3` | the same | the same |
| `u/c` | `1.979e-3` | `3.92e-6` | `0.7855` to `0.9528` | `0.28` to `0.46` (lowest light over highest light) |
| `d/s` | `5.000e-2` | `2.50e-3` | the same | the same |
| `e/mu` | `4.745e-3` | `2.25e-5` | the same | the same |

The three heavy-to-light ratios are all three set by one number, the turn over the heavy rate, so the form gives
their order only through what tells the up, down and lepton words apart; channel (a) tells none apart.

## The premises

| premise | kind | where |
|---|---|---|
| the form near the six copies, `H = (1 - c G) Z` | theorem | `SixSpin.cluster_form`, `cluster_root_iff` |
| six exact copies with one spin vector and one level at no turn | theorem and read | `ForcedThree.lean`; KEYSTONE-1, 1,296 of 1,296 |
| the form's levels are the light rates the kernel reads | read | `SIX_SPIN_FORM.md` (median within `0.04 %`); TURN-SPREAD-1 G-FORM (`0.99661` to `1.06759`) |
| the light levels as the rates of the compressed eigenvectors, at second order | derivation, this page piece 3; checked against the form at 27 cells | `lf_closed.txt` |
| the secular algebra, scaling, tie, variance, ladder, word-blind mixing | theorems | `LightFamilies.lean` |
| the step `6 pi eps` | derivation (piece 7) and read, `18.84955` | `lf_ladder.txt` |
| the form's levels at the rungs and at the hand | read | TURN-SPREAD-1's level files, `data-tspread/L{15,21,27}/*.flev`, made by `sixspin_axes.mjs lev` (branch `unify/turn-spread1-run`) |
| the hand's size `X` | read | HAND-5, `hand5_runs/ELECTRON_staked_lam1.txt` |
| the up and down word of one colour are read at one place, the width from one frame ahead | read (definition) | FRAME-SIXTEEN-1 S1, `frame_sixteen.rs` |
| the measured Yukawa ratios, the measured mixing (`0.2250`, `0.0418`, `0.0037`; `delta = 1.14` rad, PDG 2024) | measured | arXiv:2510.01312v2 Table 6; CAMPAIGNS 135 |
| the Higgs at no and maximal stop mixing | read | HIGGS-1 |

No premise is carried free. The statement that fails is the ratio of the first family to the second: the record's
form, at every turn alike on three axes, gives it `0.7855` or more.

## What is owed, as one run each

- **The second light scale (131): TURN-ONE-1**, the hand's turn on the read's first direction at the hand's own size,
  already frozen. A turn on one direction is the record's one object with two laws (MIRROR-1: the odd pair at second
  order in the turn, the even three at fourth), and by `tie_share_zero` a second scale is a tie among the copies'
  phases. TURN-ONE-1 reads whether the hand's one-direction turn gives two light scales and their ratio.
- **The mixing (135):** the up and down forms under a read whose width changes over one frame, at the change the
  walk gives at the join; that rate is derived first (MIXING-B-1, held unfrozen at its review).
- **The stop mixing (88):** `A_t` at the partner scale from the walk.

## Proposed row text (the research lead's to rule)

"Other fermion masses, quark mixing, Higgs" — **partly**: the third family from the tau; the light families' levels
derived in closed form from the six copies (`LightFamilies.lean`: `36 pi^2 c_k eps^2 / Gamma_h`, `c_k` the ladder's
`2.0472`, `2.4830`, `2.6062`), which gives the second family's scale and one light ratio, `0.786` to `0.953`; owed:
the first family's scale, a tie among the copies' phases (TURN-ONE-1, 131), the mixing from the word's read (135),
and the stop mixing's `A_t` (88).

## Proposed lines for CAMPAIGNS.md

- **131:** "LIGHT-FAMILIES (2026-12-14, `conformance/unify/LIGHT_FAMILIES_NOTE.md`, `lean/CIRISHolon/LightFamilies.lean`,
  branch `unify/light-families-math`): the light levels derived in closed form, `gamma_k = 36 pi^2 c_k eps^2 / Gamma_h`,
  `c_k` the critical values of the six copies' even ladder, `2.047197` twice, `2.483048` twice, `2.606178`, sum `35/3`;
  within `0.962` to `1.067` of the form at 27 cells. One light scale, forced: ratios `0.7855` and `0.9528`, against the
  measured first over second family `2.0e-3` to `5.0e-2`. A second scale needs a tie among the copies' phases
  (`tie_share_zero`). Next: TURN-ONE-1."
- **135:** "At a steady read the up and down words, read at one place with the width one frame apart, take one form on
  every channel, so no mixing (`word_blind_mixing_diagonal`): angles `0` against `0.2250`, `0.0418`, `0.0037`
  (MIXING-B-1 held unfrozen at its review, `unify/mixing-b1`). Owed: the read's change over a frame at the join, and
  the up and down forms under it."

## The record

- `lean/CIRISHolon/LightFamilies.lean`: 15 theorems, zero errors, no `sorry`, no `axiom` (`lake env lean`, exit 0). The
  plant, a copy with the namespace renamed and `ladder_var`'s `35 / 12` made `35 / 11`, is refused (unsolved goal
  `False`, exit 1).
- `light_families/lf_ratios.mjs`, `lf_closed.mjs`, `lf_ladder.mjs`: the arithmetic, each committed before its run;
  `lf_ratios.txt`, `lf_closed.txt`, `lf_ladder.txt`: their output. `lf_closed.mjs`'s first run had its bisection
  keeping the wrong end; fixed at `b541f315` before its output was used.

## Prior art and convergent findings

`PRIOR_ART.md` read for every result here (rows C28b, C60, C65, and the lines on the democratic matrix and the Zeno
literature). Web searches in generic terms, standard mode, extended where thin; each source below was opened at its
arXiv page (abstract, and the HTML text where named).

| result | source opened | what they show | relation |
|---|---|---|---|
| one heavy copy and two light from a rank-one form, the same for up and down; the light families from its breaking | the record's row C28b: Harari, Haut and Weyers, Phys. Lett. B 78, 459 (1978); Fritzsch and Xing, hep-ph/9912358 (read in part, as C28b records) | the democratic matrix, one massive family, the light families and the mixing from its breaking | **convergent finding**, credited by name (already on the record) |
| small breakings of the democratic form give hierarchical masses and the mixing | Ghosh, Liao, Marfatia and Yanagida, "Breaking flavor democracy with symmetric perturbations", Phys. Lett. B 785, 268 (2018), arXiv:1805.05030 (abstract): "Flavor democracy broken in the fermion mass matrix by means of small perturbations can give rise to hierarchical fermion masses." `S_3^L x S_3^R` broken to `S_2^L x S_2^R` | perturbations chosen to fit the masses and mixing | **close relative**: the same breaking of the same form; ours is one turn of the walk with nothing chosen, and it gives one light scale at the alike turn |
| mixing angles from mass ratios in a hierarchical form | Hollik and Saldaña Salazar, "The double mass hierarchy pattern: simultaneously understanding quark and lepton mixing", Nucl. Phys. B 892, 364 (2015), arXiv:1411.3549 (abstract) | quark and lepton mixing expressed through mass ratios under minimal flavour breaking | **close relative** for the owed mixing; no match to the word-blind statement |
| the light level as the leak through the strongly read heavy state, rate (coupling)^2 over the heavy rate | Muga, Echanobe, del Campo and Lizuain, "Generalized relation between pulsed and continuous measurements in the quantum Zeno effect", J. Phys. B 41, 175501 (2008), arXiv:0805.1199 (HTML, Eq. 4): after adiabatic elimination of a fast-decaying level, `gamma = Gamma Omega^2 / (Gamma^2 + 4 Delta^2)`; with Misra and Sudarshan (C65) | the second-order effective decay of a state coupled to a strongly damped one | **convergent finding** for piece 3 (`Omega = 2 |<k|w>|`, `Delta = 0` gives `4 |<k|w>|^2 / Gamma_h`), credited |
| the secular equation `sum h_J^2 / (theta_J - mu) = 0`, the eigenvectors `h_J / (theta_J - mu)`, and for equal weights the roots as `P`'s critical points | found by search, not opened: Golub, "Some modified matrix eigenvalue problems", SIAM Rev. 15, 318 (1973), DOI 10.1137/1015032 (publisher page refused, 403); a paper by Gau and Wu on compressions of a normal matrix to a vector's complement (repository link dead, 404); Holbrook, Mudalige and Pereira, "Normal matrix compressions", arXiv:1203.3908, opened, abstract does not state it | — | **close relative by search, not credited until opened**: owed, open Golub (1973) and Gau and Wu and credit them. Terms used: "eigenvalues of compression of diagonal matrix orthogonal complement all-ones vector critical points of polynomial"; "Golub 1973 Some modified matrix eigenvalue problems secular equation rank one" |
| word-blind forms give no mixing | the record's C28b sources; Kleppe, "A democratic suggestion", arXiv:1608.08988 (abstract: democratic forms from parametrisations of the mixing matrix; the identity statement is not in the abstract) | — | the alignment of equal Hermitian forms is textbook linear algebra; the statement that a democratic form common to up and down gives no mixing is the flavour-democracy programme's (C28b), credited there |
| the even ladder `6 pi eps` and the ladder's pure numbers `2.0472`, `2.4830`, `2.6062`, ratio `0.7855` | none | — | **no match found**. Terms used: "rank-one mass matrix perturbation light generation masses second order hierarchy quark mixing misalignment up down"; "breaking flavour democracy light quark masses mixing angles S3 permutation symmetry"; not called new on these searches |

Opened and not confirmed: Kim and Cvetic, "Flavor democracy and quark mass matrices", hep-ph/9706451 (abstract does
not name Harari, Haut and Weyers); Ahmadiniaz, Kraft, Schaller and Schützhold, arXiv:2509.04057 (abstract gives no
rate).

**Proposed `PRIOR_ART.md` rows (the research lead's to add):**

- `| C(next free) | The light levels of the six-spin form as the leak through the read heavy copy, gamma_k = 4 |<k| P_L Theta h>|^2 / Gamma_h (conformance/unify/LIGHT_FAMILIES_NOTE.md piece 3; lean/CIRISHolon/LightFamilies.lean) | Muga, Echanobe, del Campo and Lizuain, J. Phys. B 41, 175501 (2008), arXiv:0805.1199, Eq. 4; Misra and Sudarshan (1977), as C65 | **Convergent finding in form, credited.** The second-order effective decay through a strongly damped level is theirs. Ours: the damped level is the read's one heavy copy, and the coupling is the turn's split of the six copies' phases. | read (0805.1199 HTML) |`
- `| C(next free) | Small breakings of the democratic (rank-one) form give the light families (LIGHT_FAMILIES_NOTE.md) | Ghosh, Liao, Marfatia and Yanagida, Phys. Lett. B 785, 268 (2018), arXiv:1805.05030; Hollik and Saldaña Salazar, Nucl. Phys. B 892, 364 (2015), arXiv:1411.3549 | **Close relative.** Their breakings are chosen to fit; ours is one turn of the walk, which at the alike turn gives one light scale, the ladder's 0.7855 to 0.9528. | abstract only |`
- `| C(next free, owed) | The secular equation and the compression's roots as critical points (LightFamilies.lean, compressed_eigvec, overlap_is_one, ladder_deriv) | Golub, SIAM Rev. 15, 318 (1973); Gau and Wu (compressions of normal matrices) | Classical; credit when opened. | not opened |`
