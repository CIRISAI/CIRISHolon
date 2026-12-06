# THREE-FAMILIES-1 stake draft: adversarial review

Reviewer: single adversarial reviewer, 2026-12-06. Scripts and outputs are in `open2/fam_review/`:
`recheck.py` (`recheck.out`), `screw.py` and `circulant.py` (`circulant.out`). They use `python3 -P`, numpy and one thread, and each takes seconds.

## Verdict

**Freeze after these fixes.** The group facts the draft quotes are correct, and I rechecked them independently (item 2 passes). The draft is not ready to freeze as written, for four reasons:

- The definition of a family is not well posed on the carrier it names.
- One exact colour-blind threefold, a local "screw" operator, is not named.
- Two of C's branches can never fire.
- The coupling section says that an unbroken cyclic Z3 gives three equal masses. That is false.

None of these changes the draft's direction. Each fix is a text change plus one added check.

## Findings, by severity

### High

**H1. The definition (F1-F4) acts on a carrier where it cannot act, and it is too loose. It stays exact, order three, charge-preserving, colour-commuting and not colour; these fixes only make it well posed and tighter.**

- **The carrier is wrong.** The sixteen words are timing labels `(p, m, w1, w2)`, not walk states. Paper 5 says so: "The walk does not produce this assignment". The draft defines no homomorphism from the walk's symmetries to permutations of the words. As a result:
  - Every element with start shift `j = 0` (translations, `W`, `eta`, `tau`) acts trivially on the words. F4 then holds vacuously.
  - "F4 checked on paper 5's words" (branch A-FAMILY) cannot be carried out.
- **Sixteen states cannot hold three families.** Three copies of the sixteen need a carrier of 48. On 16 words, the only order-3 maps that keep the charges permute within the colour triples. For example, `rho` on the `m = 1` triplets and the identity elsewhere meets F2, F3 and F4 and is not a power of `K`. It is a relabelling of colour, not a family.
- **Too loose in two more ways:**
  - H2's screw operator meets F3 and F4, and meets F2 up to the dynamics, but it is a spatial rotation.
  - Nothing requires `F` to move all three copies, so a map with fixed copies would pass.
- **Exact replacement for the definition paragraph** (the criteria F1-F4 are kept; carrier, F0, F5 and the precise sign conventions are added):

  > **What "three families" means here.** A *copy* is a named walk object (a species of the beat, or a named sector of a named register) whose timing data give all sixteen words, with `F`'s action on `(p, m, w1, w2)` stated. A *family map* is `F` on the carrier of three copies (48 word-states) with:
  >
  > - F0 internal: point part the identity. It may still carry a momentum translation, a start shift, `W`, `eta`, `tau` and a register map.
  > - F1 exact in the class of GENERATIONS1 (constant `W`, the same for all three starts).
  > - F2 `F^3 = +-1` and `F != +-1`.
  > - F3 `FK = +-KF`, and `F` is not in `<K>` (`K^3 = -1` on spinors, since `V^3 = -1`).
  > - F4 `F` acts trivially on the word labels, so every word keeps its `Q`, `T3` and `Y`.
  > - F5 `F` permutes the three copies with no fixed copy: its eigenvalues `1, w, w^2` have equal multiplicity on that carrier.
- **Out-of-scope sentence to add** (not a way to pass):

  > Out of scope for this campaign: three copies related by no symmetry, or by an approximate, node-level or spontaneously broken one. Such copies would posit families, not derive them; no outcome of this stake is read from them.

**H2. An exact, local, colour-blind threefold exists, and the draft does not name it.**

- **What it is.** `NODES.md` finding 5 already says that the axis cycle at a fixed start is a conjugation by a frame. I checked this in `screw.py` and `recheck.py`. Define `L`, at a fixed start `s`, by `(L psi)(rho k) = W_s(k) psi(k)` with `W_s(k) = V F_first(s, k)^-1`. Then:
  - `beat(rho k, s) = W_s(k) beat(k, s) W_s(k)^-1` holds exactly for `s = 0, 1, 2`, to `4e-16`.
  - `KL = LK` holds exactly, to `3.5e-16`, with phase `+1`.
  - `W(rho^2 k) W(rho k) W(k) = +-P(k)^-1`, to `8e-16`.
- **What that makes it.** `L` is a finite-depth lattice unitary that commutes with colour and with the dynamics. It is not a power of `K`. It fixes the start phase, so it acts trivially on the words. Its cube is a beat in time. The start shift by one frame, `P_1 = F0^-1 P_0 F0` (to `1.2e-16`), is the same object composed with `K`. So colour is composite: (axis cycle at fixed start) times (one-frame time step), and each factor commutes with colour.
- **Why the constant-`W` class sees nothing.** It finds no second threefold only because it excludes k-dependent `W`.
- **Required text, in "The obstruction, stated once":**

  > With `W` allowed to depend on `k` (a lattice-local unitary), the beat holds a second exact threefold commuting with colour: the screw `L` (axis cycle at a fixed start, intertwined by the first frame), with `L^3 = +-P^-1`. It is order three only up to the dynamics, it is a spatial rotation (it fails F0), and its eigenvalues split each band on a colour orbit of momenta `{k, rho k, rho^2 k}` into the three cube roots of the beat's eigenvalue. That is orbital structure, not copies. This stake uses the constant-`W` class for that reason, and `L` is recorded here as seen.
- **Arm A3 should be restated as `L`.** As written, AS3 ("no exact map in the finder's class relates the three cube-root branches") is true by construction of the class, so it carries no information. Either delete AS3 or replace it with "GA-L: the finder, extended to `W(k)` of frame depth 1, returns `L`; `L^3 = +-P^-1` exactly". That turns A3 into a plant, and a useful one.
- **Outcome N must be qualified.** Change "has exactly one exact threefold, and it is colour" to "has exactly one exact threefold in the class of constant spin rotations, and it is colour; the screw `L`, which is local but not constant, is a second one up to the dynamics, and it is a spatial rotation, not a family".

**H3. Two of C's branches can never fire, and the overall table has gaps.**

- **C's table.** It is read "the first that applies". Its C-COLOUR-ONLY condition (CS1 and CS2) is true whenever C-TRIVIAL-TASTE or C-FAMILY is true, so neither of those can fire, and C's own Expected (C-TRIVIAL-TASTE) is unreachable. Fix: order the table NOT READ, C-FAMILY, C-TRIVIAL-TASTE, C-COLOUR-ONLY, and give each row a self-contained condition.
- **The overall table has no outcome for these cases:**
  - (i) A-LABEL fires on any arm;
  - (ii) D-FAMILY fires but A returns A-NONE;
  - (iii) C-COLOUR-ONLY fires with CS3 failing, together with B NOT READ;
  - (iv) B NOT READ when D, A and C give no FAMILY or TRIVIAL-TASTE. "A gate of the arm that would decide fails" does not say which arm decides.
- **Fix.** Add "**L, an exact colour-blind threefold that changes charge** (A-LABEL on some arm, no FAMILY)". Let D-FAMILY without A-FAMILY count as D-COLOUR-ONLY in the overall table (D carries no exactness of its own). Write N's condition as "no FAMILY, no TRIVIAL-TASTE, no LABEL, and B is B-EQUAL, NOT READ or not run".

**H4. The coupling section's R-EQUAL claim is wrong for a cyclic Z3.**

- **What the draft says.** "Unbroken, the symmetry makes all three equal: one Dirac mass and one heavy mass, and three equal light masses."
- **What a cyclic Z3 actually allows** (`circulant.py`, off-point random couplings):
  - Invariance under the cycle `C` forces the couplings to be circulant. A Dirac circulant `a + bC + cC^2` has three generically distinct singular values (`4.35, 3.73, 1.24`).
  - A Majorana matrix is symmetric, which forces `b = c`. Its eigenvalues are `a + 2b, a - b, a - b`: a degenerate pair (`6.29, 4.55, 4.55`).
  - The seesaw then gives light masses `(m0, m1, m1)`, a degenerate pair (`3.56, 3.56, 0.24`). Their eigenvectors are the Fourier vectors, so one column of the neutrino mixing is fixed to `(1, 1, 1)/sqrt 3`.
  - Three equal masses need `S_3` with `b = c = 0`, or `U(3)`. Even `S_3`'s democratic form gives a degenerate pair.
- **Replace the A bullets under "What it would deliver to the keystone" with:**

  > If A-FAMILY, the family-basis couplings commute with `C`: the Dirac matrix is circulant with three generically distinct singular values; the heavy Majorana matrix is circulant and symmetric, with masses `(M0, M1, M1)`; the light masses are `(m0, m1, m1)` with eigenvectors the Fourier vectors, so one PMNS column is `(1,1,1)/sqrt 3` in the basis where the charged leptons are diagonal. The measured two splittings refuse the degenerate pair. A-FAMILY must therefore stake, before any comparison: (i) what splits the pair; (ii) which mass state carries the trimaximal column (as `nu_2` it is the known TM2 pattern; as `nu_3` it gives `|U_e3|^2 = 1/3`, which the data refuse).
- **Other edits.**
  - Under "How each candidate answers", change "A and C, if they fire, give R-EQUAL" to "A gives (Dirac distinct, heavy pair, light pair) plus a trimaximal column; C, whose copies are exact images under the whole sublattice group, gives R-EQUAL".
  - Add a fourth column, R-BOTH (both hierarchies), since the three columns are not exhaustive.
  - Add a line saying that, because a Z3 fixes eigenvectors, each column must state its mixing consequence as well as its masses.

### Medium

**M1. CS3's count and C2's "three sublattices" are wrong.**

- A beat whose sub-steps move three half-cells is `U(3k)`. `U` is `2 pi`-periodic in the full angles (`NODES.md` finding 1), so all 27 translations by `(2 pi/3) n`, `n in Z_3^3`, are exact (checked: 27 of 27).
- The fine zone then holds `27 x 36 = 972` nodes, not `108`, and there are 27 cosets, not 3.
- Under colour the 27 translations are 3 colour-blind ones (`n = (m, m, m)`) plus 8 colour triples.
- Fix CS3 to read: "**27** exact translations; the nodes number `27 x 36 = 972`; the colour-blind subgroup is the diagonal `Z_3`". Rewrite C-TRIVIAL-TASTE and outcome T as "27 identical cosets, of which the diagonal `Z_3` is colour-blind". Otherwise, design a walk that conserves only `x1 + x2 + x3 mod 3` and stake that design instead (that is new theory).

**M2. GA3's plant cannot fail.**

- The positive case is `P (x) X`. Register permutations commuting with `X` form `<X>`, which has 2 elements of order 3.
- The plant is `P (x) 1`. Register permutations commuting with the identity form `S_3`, which also has 2 elements of order 3, namely `X` and `X^2`.
- So both cases report the same count, 6 order-3 elements outside `<K>`, and the plant cannot separate them. Three idle copies (`P (x) 1`) are in fact families by any definition, so this is not a negative case at all.
- Replace with:
  - *positive*: `P (x) X` returns `1 (x) X`;
  - *negative plant*: `P (x) T`, `T` a transposition, must return 0 order-3 elements outside `<K>` (checked: 0);
  - *in-class positive plant* (the one that tests the hard part of the search): the designed beat `U(3k)` on the three-start carrier must return the diagonal translation `(2 pi/3)(1,1,1)` as a commuting order-3 element.
- GA3 now tests only the register extension. Without the in-class plant, nothing shows that the finder can see a translation threefold.

**M3. AS1 (and AS2) are decided on paper. Say so, so that A-NONE is not later read as a search result.**

- Commutation forces the point parts to commute, so `P_F` is in the centralizer of `rho` in `O_h`, which is `<-rho>`.
- Order three forces `P_F` into `<rho>`, and modulo `K` into `P_F = 1`.
- Then the translation must be fixed by `rho` and cube to zero, so `n = t(1,1,1)` with `t` in `{0, 2 pi/3, 4 pi/3}`. Also `eta = tau = +1`.
- That leaves 8 candidates `(t, j) != (0, 0)`, each with a constant `W` to solve.
  - The half-trace is invariant under cyclic shifts, so `t != 0` fails by the draft's own translation check.
  - `t = 0`, `j = 1, 2` with a constant `W` fails: the best constant rotation leaves a vector mismatch of `1.9` and `1.8` (`recheck.out`).
- I ran that last check, so it is now seen. Add it to "What was already seen" and add the reduction to arm A. Change A's Expected to "A-NONE, already decided by the reduction to 8 candidates; the run confirms it in exact arithmetic and counts as a check, not a hit". A2 reduces the same way; I did not compute A2.
- Also rewrite A2's justification sentence ("the only 'something else turned' that commutes with colour, since rho's centralizer in O_h is <-rho>"). It does not follow; the reduction above is the argument.

**M4. DS1 is either a corollary of A or false.**

- **As a pure label-preserving permutation search, it is false.** The `T_d` orbit `(+-pi/3) e_a` is two colour triples. `rho` on one of them and the identity on the other is order 3, commutes with colour, keeps `U`, the doubly-soft label and the `T_d` orbit, and is not a power of `rho` (checked).
- **With "a node map of an exact symmetry", D is A's node census** and decides nothing by itself.
- Fix: fold D into A ("Reported: the node orbits of the centralizer of `K`"). Delete D as a separate arm.

**M6. B's three classes are related by an exact one-frame time step. A split is micromotion, not three species.**

- `P_{s+1} = F_first^-1 P_s F_first` holds exactly, so the filled-band projector at start `s + 1` is the projector at start `s` moved by one frame. So `E(s+1, a)` is the same state's cut entropy one frame later, and `d = a - s` labels the frame time relative to the cut axis.
- State this in B's Mechanism before the run. Make B-THREE-UNMAPPED read "the Floquet vacuum's cut entropy varies within the beat with period three frames", and say that outcome U does not count toward families until a map is staked.
- Also:
  - "Expected. Not staked" contradicts BS1, which is a stake. Write "Expected: none stated; BS1 is staked as distinct".
  - GB2's bar of `2e-4` relative is loose for an exact symmetry on a cubic grid. Make it `1e-10` absolute and keep the plant.

### Low

**L1. Order and commutation must be defined up to sign, and `W` must be the same for all starts.**

- `V^3 = -1`, so `K` has order 6 as a matrix and order 3 only up to sign.
- If commutation is allowed up to a cube root of unity, the start-sector phase `Z = diag(1, w, w^2)` slips in. `Z` is exact, because the three-start dynamics are block diagonal; it is constant; and it has `ZK = w KZ`. It is a colour phase, not a family.
- F2 and F3 as rewritten in H1 (`+-1` only, one `W` for all starts) exclude it. Say why in a sentence.

**L2. "The beat's 24 symmetries" are symmetries of the half-trace (the spectrum), not exact symmetries.**

- Write: "the point parts of any exact symmetry lie among the 24 signed permutations that keep the half-trace".
- My recheck strengthens the claim. Over all affine maps `k -> Pk + (pi/3) n` with `eta = +-1` (48 x 216 x 2), exactly 24 keep the half-trace up to sign, all with `n = 0` and `eta = +1`, and their point parts are `T_d`. The draft checked point maps and translations only separately.

**L3. Prior art.**

- **Add:**
  - Krolikowski, hep-ph/0203107 and hep-ph/0504256 (abstracts seen through search). Three generations come from a Pauli principle on extra Dirac indices, with no family symmetry. It is the published "three without a Z3" route, the published instance of the case H1 puts out of scope.
  - Banks, Dothan and Horn 1982, with its later readings (arXiv:1005.3593; Catterall, arXiv:2101.01026). Kähler-Dirac and staggered replication gives **four**, and anomaly arguments ask for multiples of four. This is a counterpoint to doublers-as-generations.
  - Bilson-Thompson, Markopoulou and Smolin 2006, per secondary sources: higher generations as more-crossed braids, unbounded without a cutoff. The draft says only that Bilson-Thompson's abstract "does not address generations".
  - Harrison, Perkins and Scott 2002 (tri-bimaximal mixing), and Cabibbo and Wolfenstein 1978 (the Z3 Fourier mixing), for H4.
- **Check before freezing:** the draft gives arXiv:2609.10569 as Gresnigt's. A search lists 2609.10569 as "Sedenions, Clifford Algebras, and Three Fermion Generations: A Focused Review". Confirm the author and quote.
- **Search result.** Generic searches found no published route to three families from a lattice walk, a quantum cellular automaton or a cyclic-step dynamics. The quantum cellular automaton QED papers (Mlodinow and Brun, arXiv:2011.05597, 2503.05998) have no generations. Schmelzer is the only lattice-doubler claim. Nothing found needs to become a candidate. Krolikowski's mechanism is the published instance of "three without a symmetry", the case H1's out-of-scope sentence excludes.

**L4. Strength of reading.**

- The title "where three families of matter come from" reads as a derivation, while the Expected outcome is N. Use "whether the walk's symmetries hold a family threefold".
- Outcome U ranks above N and contains "three". After M6 it should read "U, three frame-time readings (not families)".
- "B, mapped, gives R-DIRAC" assumes the unstaked map. Write "B gives the column its map stakes; both named options are read rates, which would be Dirac couplings".

## Item-by-item

1. Central test: the definition is the right one and stays exact. It is not posed on a carrier that can hold three copies, and it is too loose (screw, colour-Cartan phase, triplet-wise `rho`, fixed copies). Fixes are in H1 (carrier, F0, F5), H2 and L1. Copies related by no symmetry, or by an approximate or broken one, are stated out of scope by one sentence, not added as a way to pass.
2. Rechecks: **PASS** on every quoted fact (`recheck.out`):
   - The centralizer of `rho` is `<rho>` in `T_d` (order 3, as for a 3-cycle in `S_4`). In `O_h` it is order 6, with orders `1, 2, 3, 3, 6, 6`, and the only threefolds are `rho` and `rho^2`.
   - No affine `(pi/3) n` map outside `T_d` keeps the half-trace, even up to sign.
   - The 36 nodes are 6 fixed plus 10 colour triples.
   - The third beat: `Q = b + m/3 - 1`, so `b -> b + 1` adds 1. It also changes `w1`, and so `T3`.
   - The theorem: no finite subgroup of `O(3)`, crystallographic or not, contains `Z_3 x Z_3`.
     - Proof: the group has odd order, so it lies in `SO(3)`. Commuting order-3 rotations share their axis, so they lie in one `SO(2)`, whose finite subgroups are cyclic, and a cyclic group has one subgroup of order 3.
     - Source: Klein's classification; Armstrong, *Groups and Symmetry*, ch. 19; Artin, *Algebra*, finite subgroups of the rotation group.
     - It applies to the beat only through the point-part homomorphism. Its kernel (translations, start shifts, `eta`, `W` signs) and k-dependent intertwiners can hold the second factor (H2).
3. Candidate A: findings M2, M3, L1 and H2.
4. Branches: finding H3. N names what is missing; amend its wording per H2.
5. Prior art: finding L3.
6. Coupling relation: finding H4. The NU-GAPS targets are correctly counted as zero; the R-EQUAL claim and the missing mixing consequence are not.
7. Strength: findings L4, M3 and M6.

## Sources read

- The draft, and `fam/groups.py`, `pointgroups.py` with their outputs.
- On origin/main:
  - `CAMPAIGNS.md` items 36, 117, 118;
  - `GENERATIONS1_STAKE.md` (with its amendment) and `GENERATIONS1_RESULTS.md`;
  - `lorentz3c_runs/geometry/NODES.md`;
  - `CELL1_RESULTS.md`, `NU_GAPS1_STAKE.md` and `NU_DERIVE1_RESULTS.md` (the quoted lines).
- `paper5/sixteen.tex` (the word definitions, `Q = t - 1`, and "the walk does not produce this assignment"). Paper 3 was used only through the draft's and `NODES.md`'s statements of its Lemma 1; I did not reread it.
- `generations.rs` was not opened. Its class was taken from the GENERATIONS1 stake and results text.
- Web, generic technical searches only: doublers and generations; quantum cellular automata and generations; Banks-Dothan-Horn; Bilson-Thompson generations; Krolikowski. Only abstracts and search summaries were seen.

## Values used

- **Off-point:** random complex circulant couplings (`circulant.py`, seed 3).
- **On the record's beat:** `recheck.py` used the record's beat, its 36 nodes and `U(3k)`. That was needed to test the draft's own claims. Three results there are new to the record, and all three count as seen:
  - the constant-`W` start-shift check (M3);
  - the screw `L` (H2);
  - the 27 and 972 for the designed beat (M1).
- I computed none of: AS2, or B's entropies.
