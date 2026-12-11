# Shtukas and the object: a convergent finding

The research lead's statement, which stands as the claim: **the definition of a shtuka matches our
object's shape, with the Frobenius as the motion and the legs as the witness pairs.**

This note develops that statement against the primary definitions, credits Drinfeld, L. and V.
Lafforgue, Scholze and Weinstein, and Alpöge's announced candidate, and names the runs that pin
each row. Every row carries one of four labels: **identity** (the two definitions are the same
definition), **instance** (one is a special case of the other), **analogy** (the same shape, no
map between the definitions), **mismatch** (the shapes differ).

The finding in one paragraph. The shtuka with no legs is our `Held`, lifted from an equality to a
chosen isomorphism, and its classification is the same computation as our `SectionHolonomy.lean`:
our section condition `x (m i) = x i + c i` is the Lang map, and our gauge move
`c ↦ c + σ + σ ∘ m` is σ-conjugacy, an identity of definitions in the abelian case. The legs are
the located, typed places where that `Held` fails, and their relative position is "the gap is the
value" given a classification. The legs are not witness pairs in the sense of
`nonfactoring_iff_not_closed`: a leg is the other half of the failure of `Held`, a reading the
motion moves, where a witness pair is a reading the motion splits. Stated with that repair, the
convergence holds row by row as the table gives it.

## 1. The two definitions side by side

### Ours (`OBJECT.md`, `lean/CIRISHolon/Object.lean`, `Tiers.lean`)

A view is a lossy reading `v : X → C`; a motion is `T : X → X`.

```
Closed v T  :=  ∃ h : C → C, v ∘ T = h ∘ v
Held   v T  :=  v ∘ T = v
NonFactoring (fun _ => v) (v ∘ T)  :=  ∃ x y, v x = v y ∧ v (T x) ≠ v (T y)
nonfactoring_iff_not_closed :  NonFactoring (fun _ => v) (v ∘ T) ↔ ¬ Closed v T
```

`held_imp_closed` (`Tiers.lean`) gives `Held → Closed` with `h = id`. `curvature_iff_held` says zero
holonomy of a re-root loop is `Held` on the context axis. `SectionHolonomy.lean` (in Holon since
2026-08-28) proves, for a closed dynamics `T (i, b) = (m i, b + c i)` on `n` fibres of two states,
that a section (`IsSection m c x := ∀ i, x (m i) = x i + c i`) forces zero holonomy on every closed
loop (`hol_eq_zero_of_hasSection`), that the gauge move `gauge m c σ i = c i + σ i + σ (m i)` shifts
holonomy by a boundary term (`hol_gauge`), and the converse at `n = 3, 4` by exhaustion.

### Theirs

**Drinfeld's shtuka, as Scholze and Weinstein state it** (Berkeley Lectures, Definition 1.1.1,
opened): "A shtuka of rank n over an F_p-scheme S is a pair (E, ϕ_E), where E is a rank n vector
bundle over S ×_{F_p} X and ϕ_E : Frob*_S E ⇢ E is a meromorphic isomorphism which is defined on an
open subset U ⊂ S ×_{F_p} X that is fiberwise dense in X. Here, Frob_S : S ×_{F_p} X → S ×_{F_p} X
refers to the product of the pth power Frobenius map on S with the identity on X." The points where
ϕ_E is undefined are "the legs of the shtuka"; at each leg a conjugacy class of cocharacters µ_i
encodes the behaviour: by elementary divisors there is a basis e_1, …, e_n of the completed stalk
of E with t^{k_1} e_1, …, t^{k_n} e_n a basis of that of Frob*E, k_1 ≥ … ≥ k_n, and
µ(t) = diag(t^{k_1}, …, t^{k_n}). The moduli Sht_{GL_n,{µ_1,…,µ_m}} classify an m-tuple of legs and
a shtuka whose relative position at each leg is bounded by µ_i; it is a Deligne–Mumford stack with a
map f to X^m.

**With legs as data** (Berkeley Lectures, Definition 11.1.1, opened): "A shtuka of rank n over S
with legs x_1, …, x_m ∈ X(S) is a rank n vector bundle E over S ×_{F_p} X together with an
isomorphism ϕ_E : (Frob_S × 1)* E|_{S×X \ ∪Γ_{x_i}} ≅ E|_{S×X \ ∪Γ_{x_i}}", Γ_{x_i} the graph of x_i.

**Drinfeld's original two-leg form** (Li-Huerta, "How shtukas were invented", 2021, opened): a pair
of morphisms x, y : S → X and a diagram E ↩ E′ → τE of rank-n bundles on X × S, "such that coker t
is a line bundle over the graph of x, and coker j is a line bundle over the graph of y": a zero at
one leg and a pole at the other.

**General G, several legs** (same source, after V. Lafforgue): G-bundles G_0, …, G_k on X × S,
isomorphisms ϕ_j : G_{j−1} → G_j away from the legs "whose relative position at Γ_{x_i} is bounded
by" the sum of the ω_h over legs h with x_h = x_i, and "an isomorphism θ : G_k → τG_0".

**No legs** (same source): "Suppose all the ω_i = 0. Then all the ϕ_j extend to isomorphisms … so
Sht only parametrizes (x_i) and an isomorphism G_0 → τG_0. … the latter data is parametrized by the
discrete stack Bun_G(F_q), so altogether Sht = X^I × Bun_G(F_q)", and with Lang's lemma
Bun_G(F_q) ≅ G(F)\G(A)/G(O): Weil uniformization. In mixed characteristic, a shtuka over Spa C♭
with no legs "is by definition a ϕ-module" (Berkeley Lectures, Proposition 12.3.5, opened).

**Rank one** (same source): for G = G_m the data is the legs and an isomorphism
G_0(Σ ω_i Γ_{x_i}) → τG_0, and the moduli are a Cartesian square over the Lang isogeny
L ↦ τL ⊗ L^{−1} on Pic.

**Mixed characteristic** (Berkeley Lectures, Definition 11.4.1, opened): S a perfectoid space in
characteristic p, legs x_i : S → Spd Z_p, E a rank-n bundle on S ×˙ Spa Z_p with an isomorphism
ϕ_E : Frob*_S(E) → E off the union of the Γ_{x_i}, meromorphic along it.

**Absolute.** Scholze and Weinstein, Lecture 1: Shimura varieties "are not fibered over anything
like 'Spec Z ×_{F_1} Spec Z'. In this sense the function field theory is more complete." An
absolute shtuka is the hoped-for object over Spec Z. Alpöge's announcement lists "a plausible
candidate notion of absolute shtuki" (status in section 6).

## 2. The dictionary

The natural placement, read off Definition 11.1.1: our `X` is the test scheme `S` (the factor the
motion moves), our `T` is `Frob_S`, our `C` is the category of rank-n lattices (or vector spaces),
our `v` is the bundle `E` read fibre by fibre, our `h` is the identity. The curve `X` of the
shtuka has no counterpart in `Object.lean`: it is a second direction, which the motion leaves fixed
and along which the legs sit.

| # | ingredient | theirs | ours | label | the exact relation |
|---|---|---|---|---|---|
| 1 | the motion | `Frob_S × 1`, the p-th power map on `S`, identity on the curve | `T : X → X` | **instance** of a motion; **mismatch** in kind | Frobenius is canonical: it is an endomorphism of every F_p-scheme, natural in all maps, a universal homeomorphism. Our `T` is a chosen step. A shtuka is our square with `T` fixed to the one motion every object carries |
| 2 | the base | `S ×_{F_p} X`, two factors, the motion on one | `X`, one factor | **mismatch** | `Object.lean` has no product split. The legs need the second factor |
| 3 | the object | `E`, a rank-n bundle | the view `v` | **analogy** lifted to an **instance** under the groupoid lift | A bundle is a view valued in a groupoid (fibres up to isomorphism). Our `v` is valued in a set |
| 4 | the comparison | `ϕ_E : Frob*E ≅ E`, a chosen isomorphism, data | `Held v T : v ∘ T = v`, an equality, a property | **instance** under the groupoid lift | `Held` with `=` replaced by a specified `ϕ` is exactly an equivariant (descent) structure for the motion. Shtuka theory carries `ϕ` as data; `Held` forgets it |
| 5 | the update `h` | the identity: `Frob*E` is compared with `E` itself | `h` in `Closed` | **instance** of `Closed` at `h = id` only | Shtuka theory has no counterpart of the existential `∃ h`. A shtuka is a `Held`-type object, never a `Closed`-type one with `h ≠ id` |
| 6 | no legs | `Sht = X^I × Bun_G(F_q)`; over `C♭` a ϕ-module | `Held` | **instance** under the groupoid lift | A `Held` view factors through the orbit quotient of `T`; a no-leg shtuka is a bundle that comes from `F_q`, the fixed field of the motion (Lang's lemma). Same statement: held means "lives on the quotient by the motion" |
| 7 | classification of no-leg objects | σ-conjugacy classes `b ~ g^{-1} b σ(g)`; the Lang map `g ↦ σ(g) g^{-1}` | `SectionHolonomy.lean`: `IsSection m c x := ∀ i, x (m i) = x i + c i`; `gauge m c σ = c + σ + σ ∘ m` | **identity** in the abelian case | `IsSection` says `c = x ∘ m − x`: `c` is in the image of the Lang map for the action of `m`. `gauge` adds `σ ∘ m − σ` (in `ZMod 2`, `+ = −`): σ-conjugacy. `HasSection` is "the twisted class is trivial", which Lang's lemma gives for connected `G` over a finite field and which on our finite fibres fails exactly at nonzero holonomy (`hol_eq_zero_of_hasSection`) |
| 8 | the leg | a point `x_i` of the curve where `ϕ` is not an isomorphism of lattices | a witness pair `(x, y)`: `v x = v y`, `v (T x) ≠ v (T y)` | **mismatch** as stated; **analogy** after the repair below | A leg is a failure of the comparison `Frob*E ≅ E` at one place, a single state whose reading the motion moves. A witness pair is a failure of `Closed`, two states whose shared reading the motion splits. The legs belong to the failure of `Held`, which has two halves (section 3) |
| 9 | the leg's relative position | `µ_i`, a dominant cocharacter: the elementary divisors `k_1 ≥ … ≥ k_n` of one lattice against the other | "the gap is the value": the difference across a witness pair is what the next view carries | **analogy** | Both say the failure carries a quantity. Theirs is classified (Cartan decomposition, `G(O)\G(K)/G(O)` = dominant coweights); ours is a residual with a norm and an exponent (design rule 10), unclassified |
| 10 | the zero and the pole | Drinfeld's two legs: `coker t` at `x`, `coker j` at `y`; degrees balance (Σ ω_i in the coroot lattice, else `Sht` is empty) | the read: `read_contracts`, keep `e ≤ 1`; Stinespring dilation to one reversible step with a bath | **analogy** | The read is a one-signed modification (it only contracts). Matter and antimatter are not the zero and the pole: both orders of a frame contract. The candidate pole is the bath: on thing and bath together the step is reversible, so the total modification balances. Owed as run R4 |
| 11 | several legs colliding (fusion) | legs at one point: bounds add, µ_1 + µ_2 | `read_read`: two reads about one axis compose, keeps multiply | **analogy** with an exact law on each side | In valuation units (`−log keep`) relative positions add under fusion and under `read_read`. Opposite: zero and pole at one point cancel in Drinfeld's case; `read_never_undone` forbids any cancellation of reads |
| 12 | partial Frobenius | `Frob_J` on `X^I`, the partial Frobenii commute and compose to the total (Drinfeld's lemma, `π_1(X^I/∂Fr) ≅ π_1(X)^I`) | the frame's three axis steps, turned one place each frame | **mismatch** | Our axis steps do not commute (`read_moved`, the turns' braid). The commuting case on our side is the drive, whose turns add their angles (`DriveProgram.lean`) |
| 13 | excursion operators (V. Lafforgue) | create legs at a point, move some by partial Frobenius along loops `γ_i`, annihilate; the resulting operators give the Langlands parameter | `curvature_iff_held`, `holonomy_commutes_with_rate`: a loop's return, zero exactly when held | **analogy** | Both read an invariant from a loop's return. Lafforgue's loop is in `π_1` of the curve, moved by partial Frobenius; ours is a re-root loop on the context axis |
| 14 | the test scheme `S` | any F_p-scheme; Frobenius acts on it | the state space `X` the motion moves | **identity** of role | `S` is what `T` moves; Definition 11.1.1 sets `Frob_S × 1` |
| 15 | the moduli | `Sht → X^m`, a Deligne–Mumford stack over the legs | the lattice of views; the census of cuts (2,048) | **mismatch** | No moduli space of views is defined on our side |
| 16 | the per-step defect bounds the drift | Mazur's inequality: the Newton polygon (slopes of the iterated ϕ) lies above the Hodge polygon (µ), same endpoints; Kottwitz–Rapoport `B(G, µ)` | `‖T^n x − h^n x‖ ≤ n ε` for a non-expansive law (`OBJECT.md`, composition) | **analogy** | Both bound accumulated motion by the per-step defect. Archimedean form of theirs: Weyl's majorant theorem, eigenvalue log-moduli majorized by singular-value log-moduli, which is an exact theorem for the frame operator (run R3) |
| 17 | what is proved with it | Langlands for GL_2 (Drinfeld) and GL_n (L. Lafforgue) over function fields; the automorphic-to-Galois direction for every reductive G (V. Lafforgue); local Langlands geometrized in mixed characteristic (Fargues–Scholze) | tier stacking (`closed_comp`), the determined update (`rate_unique_on_range`), the failure normal form, the frame's floors | **mismatch** in subject; **analogy** in method | Both build the object first and read the theorem off its moduli or its square |
| 18 | absolute | an object over `Spec Z`, where there is no Frobenius endomorphism of `Z` and no `Spec Z ×_{F_1} Spec Z` | the walk's step: a motion with no characteristic, time counted in whole frames | **mismatch** | The walk's step is not a ring endomorphism and acts on no arithmetic. Our frame supplies a characteristic-free motion; it supplies no Frobenius on `Z` and no second factor over `F_1` |

## 3. What holds exactly, what is an analogy, what does not match

**Exact (identity or instance).**

- *The no-leg shtuka is `Held` with the equality made data* (rows 4, 6). Lift the codomain of `v` from
  a set to a groupoid and replace `v ∘ T = v` by a chosen `ϕ : v ∘ T ≅ v`. That is the definition of
  a Frobenius-equivariant bundle, and with `T = Frob_S` it is Drinfeld's shtuka with no legs. The
  statement "`Held` views are the views of the quotient by the motion" becomes Lang's lemma and
  Weil uniformization, `Sht = X^I × Bun_G(F_q)`.
- *The classification is the same computation* (row 7). `SectionHolonomy.lean` already proves the
  abelian case on our side. `IsSection m c x` is `c = x ∘ m − x`, the Lang map; `gauge m c σ` is
  σ-conjugacy; `HasSection` is triviality of the class; `hol` on a closed loop of `m` is the
  invariant that detects it. Rank-one function-field shtukas use the same map on `Pic` (the Lang
  isogeny `L ↦ τL ⊗ L^{−1}`). This identity was on our record from 2026-08-28 under another name.
- *The roles of `S` and `T`* (row 14): the test scheme is what the motion moves.

**The failure of `Held` has two halves, and the legs are the second.** From the definitions, by
hand: `Held v T` holds exactly when `Closed v T` holds and the determined update (unique on the
range, `rate_unique_on_range`) is the identity there. So `¬ Held v T` is one of two things:

1. *a witness pair*: `¬ Closed v T`, two states with one reading that the motion splits
   (`nonfactoring_iff_not_closed`); or
2. *a moved reading*: `Closed v T` holds and some state has `h (v x) ≠ v x`, one state whose
   reading the motion carries to another reading.

A leg is of the second kind. At a leg the two lattices `Frob*E` and `E` sit in one vector space and
differ; the comparison is defined everywhere generically and fails at one located place, with a
type µ. No pair of states is split. So the research lead's row "the legs are the witness pairs"
reads, with the definitions on both sides: **the legs are the located, typed failures of `Held`,
the half of the failure normal form that the witness pair does not cover; their relative position
is the gap, classified.** Lean for this two-halves statement is owed (run R1).

**Analogies** (rows 9, 10, 11, 13, 16). The relative position as the gap; the read as a one-signed
modification and the bath as its balancing pole; fusion of legs as `read_read`; excursion
operators as loop holonomy; Mazur's inequality as the drift bound. Each has an exact law on each
side and no map between them on the record.

**Mismatches** (rows 1, 2, 5, 12, 15, 18).

- Frobenius is the one motion every object carries; our `T` is chosen. This is the reason shtukas
  carry arithmetic and our square, as written, carries none.
- A shtuka needs a product `S × X` with the motion on one factor and the legs on the other.
  `Object.lean` has one factor. The candidate second factor on our side is the scale axis of
  `OBJECT.md`, frame item 1 ("the commuting square has two axes, scale and time"), with the motion
  on time; the identification is owed (run R5).
- Shtuka theory has no `∃ h`: it compares `Frob*E` with `E`. `Closed` with `h ≠ id` has no shtuka
  counterpart.
- Partial Frobenii commute (Drinfeld's lemma needs it); the frame's axis steps do not.
- Drinfeld's zero and pole cancel when they meet; reads never undo each other.
- Absolute: the walk gives a characteristic-free step, not a Frobenius on `Z`.

## 4. What each side takes from the other

These follow from the rows labelled identity or instance; the rest wait on their runs.

**From shtukas to holons.**

- The general (non-abelian) converse of `SectionHolonomy.lean`. On our side the converse is proved
  only at `n = 3, 4`. Through row 7 it is the statement that a twisted cocycle with trivial
  holonomy on every cycle of `m` is a coboundary, which holds for any group-valued cochain over a
  permutation `m` by choosing a value at one point of each cycle and transporting. Lang's lemma is
  the case where the obstruction vanishes identically (connected `G`, the Frobenius of a finite
  field). Owed as run R1.
- `Held` as structure. Shtuka theory keeps the isomorphism `ϕ`, and the automorphisms of a held
  object (for no legs, `G(F_q)`-torsors) are the object's symmetry. Our `Held` is a `Prop` and
  forgets it. The lift gives a `HeldIso` with an automorphism group, which is where "a thing is a
  pattern that closes" carries its gauge (`OBJECT.md` DRY register: "gauge ≡ the Moore quotient's
  fibre").
- A classification of the second kind of failure. Each moved reading carries a type (row 9). For
  lattice-valued views this is the Cartan decomposition; it gives our failures a discrete invariant
  beside the residual's norm.

**From holons to shtukas.**

- The first half of the failure normal form. Shtuka theory does not use witness pairs: the curve's
  fibres are all of rank n, so at the level of isomorphism classes every bundle is held and no
  pair is split. A view that is `Closed` with `h ≠ id` (a motion that moves readings by a
  determined rule) is a generalization of the shtuka comparison that the shtuka literature cited
  here does not state.
- Composition. `closed_comp` stacks squares: a held view of a held view is held. For shtukas this
  is the pullback of a shtuka along a map of test schemes commuting with Frobenius, which is how the
  moduli are a functor. Nothing new to them; it confirms the role of `S`.

## 5. The runs owed

Smallest decisive first. None is written or run in this note.

**R1. `ShtukaDict.lean`, the no-leg instance and the two halves.** Statements:
(a) for any additive group `A` and `m : ι → ι`, `IsSection m c x ↔ c = lang m x` with
`lang m x = x ∘ m − x`, and `gauge` is σ-conjugacy, `gauge m c σ = c + lang m σ`; (b) the general
converse: for a permutation `m` of a finite set and any group-valued cocycle, a section exists iff
the holonomy of every cycle is trivial; (c) `¬ Held v T ↔ ¬ Closed v T ∨ (Closed v T ∧ ∃ x, h (v x) ≠ v x)`
for the determined `h`; (d) the rank-one no-leg shtuka over a point: a Frobenius-semilinear
automorphism of a one-dimensional `F_{q^N}`-space has a fixed vector, from Mathlib's Hilbert 90
(`Mathlib/RepresentationTheory/GroupCohomology/Hilbert90.lean`). *Confirms* rows 4, 6, 7 and the
leg's place in the failure: all four close with no `sorry`. *Breaks* row 7: if (a) fails for a
non-abelian `A` in a way that σ-conjugacy does not repair, the identity is abelian only and is
relabelled instance.

**R2. A shtuka on a cycle, computed exactly.** The finite case of Definition 11.1.1 with the curve
replaced by `Z/N`: rank-n lattices `Λ_i ⊂ Q_p^n` (or `F_q[[t]]^n`) on a cycle of length `N`, maps
`ϕ_i` that are isomorphisms off a finite leg set and of given elementary divisors µ at the legs.
Reads: the isomorphism classes (σ-conjugacy of the monodromy), the degree balance (Σ µ_i against
the determinant), the Newton polygon of the monodromy against the summed Hodge polygon.
*Confirms* rows 9, 11, 16: classes match σ-conjugacy, the balance is the determinant, Newton lies
above Hodge with equal endpoints, and two legs at one point fuse to µ_1 + µ_2. *Breaks* row 11 if
fusion on the cycle does not add relative positions.

**R3. The frame operator as an archimedean ϕ-module.** On the kernel, at a set of momenta, the
beat operator `U` (three frames, one read per beat). Reads: its singular values (the Hodge side,
the read's keeps; `Read.lean` gives `R_n(e)` with keep 1 on the axis and `e` across), its
eigenvalue moduli (the Newton side, the decay per beat), and their log-majorization. *Confirms* the
walk as a concrete object of the shtuka's type, one leg per beat at the read: Weyl's majorization
holds with `Σ log|λ| = Σ log σ = 2 log e` per read. *Breaks* the "one leg per beat at the read"
reading if the Hodge side of `U` carries defects at places other than the read.

**R4. The bath as the pole.** Dilate the read to the reversible step on thing and bath
(Stinespring, as on floor 0). Reads: the modification type on the thing (a zero) and on the bath
(the complementary pole), and their balance. *Confirms* row 10 with Drinfeld's zero-and-pole form:
the two types sum to zero on the dilation. *Breaks* row 10 if the bath's type does not balance the
thing's.

**R5. The second factor.** Stake which direction of the frame plays the curve (the legs' home) and
which the test scheme (the motion's): the scale axis against time, or the position in the beat
against the beat count. Reads: whether the legs of R3 sit at fixed places of the chosen curve as
the motion runs, and whether the frame's partial steps on the chosen factors commute (Drinfeld's
lemma). *Confirms* row 2 repaired: a product with the motion on one factor and commuting partial
motions. *Breaks* it: no split of the frame's state gives commuting partial motions, and row 12
stands as a mismatch.

**R6. Against Alpöge's definition, when released.** Read the released definition of an absolute
shtuka against rows 1, 2 and 18: what plays the motion over `Z`, what the second factor is, where
the legs sit. This waits on the release.

## 6. Credits and dates

Arriving at another programme's object is a convergent finding, credited by name, and counts as a
hit.

- **V. G. Drinfeld.** Elliptic modules (1974); the Langlands correspondence for GL_2 over function
  fields with shtukas, then called F-sheaves (ICM 1978, published 1980; cited as [Dri80] in the
  Berkeley Lectures); shtukas with legs, partial Frobenius and Drinfeld's lemma. The shtuka with a
  zero and a pole is his definition.
- **L. Lafforgue.** The Langlands correspondence for GL_n over function fields, "Chtoucas de
  Drinfeld et correspondance de Langlands", Invent. Math. 147 (2002) (cited as [Laf02]).
- **V. Lafforgue.** G-shtukas with several legs and excursion operators: "Chtoucas pour les groupes
  réductifs et paramétrisation de Langlands globale", arXiv:1209.5352, first version 24 September
  2012, J. Amer. Math. Soc. 31 (2018). Abstract (opened): "we use the cohomology of G-shtukas with
  multiple modifications and the geometric Satake equivalence to prove the global Langlands
  correspondence for G … The proof does not rely at all on the Arthur-Selberg trace formula."
- **P. Scholze and J. Weinstein.** Mixed-characteristic shtukas over perfectoid spaces, Berkeley
  Lectures on p-adic Geometry (lectures Fall 2014; Annals of Mathematics Studies 207, Princeton
  2020; version of 27 March 2020 opened). With L. Fargues, the geometrization of local Langlands
  (arXiv:2102.13459, 2021, not opened).
- **Lang** (Lang's lemma), **Weil** (uniformization), **Hilbert** (Theorem 90), **Kottwitz** (σ-conjugacy
  classes `B(G)`), **Mazur** (Newton above Hodge), **Rapoport and Richartz**, **Dieudonné and Manin**
  (slopes), **H. Weyl** (the majorant theorem, 1949), **J. Borger** (λ-rings as descent to F_1, 2009),
  for the rows that use them. Expository source opened: S. D. Li-Huerta, "How shtukas were invented
  (not 'How to invent shtukas')", 11 February 2021.
- **L. Alpöge.** On 7 December 2026, on his own X account (not an Anthropic statement), with an
  unnamed colleague and with Claude, he announced eight items; item 6 is "a plausible candidate
  notion of absolute shtuki" (quoted by ForkLog from the post; the Rubinstein notes quote
  "a candidate notion of 'absolute shtuki'"). Of that item he wrote that he was certain "Scholze and
  collaborators were there first" (ForkLog's quotation). The released archive `statements_only.tar.gz`
  holds 41 Lean files, each ending in `sorry`, and none for item 6; the Rubinstein notes and the
  "Forty-one statements and a missing definition" note (Draft 0.24, 9 December 2026) both confirm
  that no file and no definition for the absolute shtuka is in the archive. The announcement, as
  quoted there, says "the key thing searched for and eventually found was the right definition".
  Status: announced, a candidate by its author's own word, unreleased, unrefereed. Two public
  reconstructions (JoseBrox; jconorgrogan) state that they do not reconstruct the unpublished
  definition.

**Our order of events,** from the record. The witness pair (`NonFactoring`) on 19 August 2026
(`CIRISOntology@b770d72`); `Closed` and `Held` on 24 August 2026 (`CIRISOntology@1c883fa`); both
carried into Holon with the first commit on 26 August 2026 (`CIRISHolon@d3993c83`,
`docs/history/LINEAGE.md` section 8); `SectionHolonomy.lean`, the Lang-map identity of row 7, in
Holon on 28 August 2026 (`4daee0ab`). Drinfeld's shtukas precede the square by four decades;
Alpöge's announcement follows it by three and a half months. The convergence runs from our square
onto Drinfeld's object, and is credited to Drinfeld.

**Prior contact on our record.** Searched `PRIOR_ART.md`, `conformance/prior_art/`, `lean/`,
`papers/`, `docs/`, and the sibling repositories `CIRISOntology` and `RATCHET` for shtuka, Drinfeld,
Frobenius, Langlands, field with one element, F_1, Fargues, Fontaine, prismatic, Witt, λ-ring,
difference equation, σ-module, Lafforgue, Scholze, Alpöge. No prior contact with shtukas or their
theory. The hits are other uses of the names: `FrobOrient.lean` (the Frobenius group `F_21`),
Frobenius norms and the Frobenius–Schur indicator in `CIRISOntology/scratchpad`, and Scholze and
Stix on abc in `CIRISOntology/Core/Confront.lean`. The row-7 identity sits on our record unnamed,
in `SectionHolonomy.lean`. This note is the first entry; `PRIOR_ART.md` takes a row on the research
lead's word.

## 7. Sources

| source | link | status |
|---|---|---|
| Scholze and Weinstein, Berkeley Lectures on p-adic Geometry (Def. 1.1.1, 11.1.1, 11.1.2, 11.4.1; Prop. 12.3.5) | https://www.math.uni-bonn.de/people/scholze/Berkeley.pdf | opened, text extracted |
| Li-Huerta, How shtukas were invented (2021) | https://math.mit.edu/~sdlh/notes/shtukas_intro.pdf | opened, text extracted |
| V. Lafforgue, arXiv:1209.5352 | https://arxiv.org/abs/1209.5352 | abstract page opened; paper not opened |
| L. Lafforgue, Invent. Math. 147 (2002) | cited in the Berkeley Lectures as [Laf02] | not opened |
| Drinfeld 1974, 1980, 1987 | cited in the Berkeley Lectures as [Dri80] | not opened |
| Fargues and Scholze, arXiv:2102.13459 | https://arxiv.org/abs/2102.13459 | not opened |
| Alpöge's post, 7 December 2026 | https://x.com/__alpoge__/status/2130080183470411888 | not opened (HTTP 402); quoted through ForkLog |
| ForkLog, 8 December 2026 | https://forklog.com/en/anthropic-mathematician-claims-new-breakthrough-with-claude/ | opened |
| Rubinstein et al., notes on the 41 statements | https://math.uwaterloo.ca/~mrubinst/alpoge_41_statements/ | opened |
| "Forty-one statements and a missing definition", Draft 0.24 | https://math.uwaterloo.ca/~mrubinst/alpoge_41_statements/forty-one-statements-detective.pdf | opened, text extracted |
| JoseBrox, Absolute-shtukas-reverse-engineering | https://github.com/JoseBrox/Absolute-shtukas-reverse-engineering | opened (README, first 100,000 characters) |
| jconorgrogan, absolute-shtuka-backtest | https://github.com/jconorgrogan/absolute-shtuka-backtest | opened (README) |
| Hacker News thread | https://news.ycombinator.com/item?id=50810028 | opened; no primary quotation |
| Alpöge's homepage | https://alpo.ge/ | opened; nothing on the announcement |
| officechai.com, 8 December 2026; goremy.ai explainer | named in the brief | not opened |
| Mathlib, Hilbert 90 | `Mathlib/RepresentationTheory/GroupCohomology/Hilbert90.lean` (local copy in the RATCHET Lean packages) | opened (theorem names) |
| Our side | `OBJECT.md`, `lean/CIRISHolon/Object.lean`, `Tiers.lean`, `SectionHolonomy.lean`, `Read.lean`, `Contact.lean`, `STEELMAN.md`, `docs/history/LINEAGE.md` | opened |
