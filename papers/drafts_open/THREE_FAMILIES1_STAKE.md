# THREE-FAMILIES-1 stake: whether the walk's symmetries hold a family threefold

Written 2026-12-06, before any instrument exists. Campaign 36 of `CAMPAIGNS.md`. It is the keystone under:

- campaigns 117 and 118;
- NU-GAPS-1 and NU-DERIVE-1.

Reviewed once (`open2/fam_review/THREE_FAMILIES1_REVIEW.md`, verdict "freeze after these fixes"). Every finding
is applied here in one pass and listed in "What the review changed". The research lead's side ruled on the points
that needed judgment; those rulings are applied as given. The last of them (on F0 against the screw) supersedes
the earlier ones where they differ, and is written into "Definitions" with its reason and the reviewer's objection
beside it. To be committed alone, before any code. The draft it
replaces stays beside it (`THREE_FAMILIES1_STAKE_DRAFT.md`).

The only arithmetic so far is tiny (`python3 -P`, seconds), and every number it gave is in "What was already
seen":

- `open2/fam/`: `groups.py`, `pointgroups.py`, `screw_carrier.py` and `klein.py`, with their `.out` files;
- the reviewer's `open2/fam_review/`: `recheck.py`, `screw.py` and `circulant.py`.

The instruments named below are Rust in `engine/crates/holon-unify`, beside `generations.rs`. They are described
here, not written.

## The question, in one piece

Step 6 of the straight line: matter comes in one fixed set of particles, repeated. The walk gives the set: sixteen
five-bit words under one parity (paper 5, `FRAME_SIXTEEN1_RESULTS.md`). It does not yet give the repeat.
GENERATIONS1 showed that the single frame's 8 doublers group in twos: its exact group is `Z_2^6`, of order 64,
with no element of order 3.

This stake asks two things, in this order:

1. **The count.** Does a walk object carry three copies of the sixteen? Each arm reports its count first.
2. **The relation.** If so, how are the three copies related? Only an exact relation, a symmetry of the walk, can
   deliver the keystone. The keystone needs a stated relation among the three generations' couplings, and only an
   exact relation fixes one.

**A count alone does not decide the neutrino question.** A count of three with no relating map is reported as a
count. It says nothing about the question that waits on this campaign: whether the three generations share one
Dirac mass, share one heavy mass, or neither.

Out of scope for this campaign: three copies related by no symmetry, or by an approximate, node-level or
spontaneously broken one. Such copies would posit families, not derive them; no outcome of this stake is read from
them.

## Definitions

- **The carrier.** The beat with each of its three starts `s in Z_3`: fields `psi_s(k)`, evolved by `P_s(k)`.
  `P_s` is the product `F F F` of `walk3::beat_p_s`, in its order and started at frame `s`. The dynamics `D` acts
  as `P_s(k)` on each sector `(s, k)`.
- **The record's three maps on it** (`fam/screw_carrier.py`):
  - **`K`, colour as paper 5 names it:** `(s, k) -> (s - 1, rho k)` with the constant spin rotation
    `V = (1 - i(s1 + s2 + s3))/2`. Here `rho(k0, k1, k2) = (k2, k0, k1)`. `V^3 = -1`, so `K^3 = -1` on spinors:
    `K` has order three up to sign.
  - **`L`, the screw:** `(s, k) -> (s, rho k)` with `W_s(k) = V F_first(s, k)^-1`. `F_first` is the leftmost
    factor of `walk3`'s product. `L` is the axis cycle at a fixed start.
  - **`T`, the one-frame step:** `(s, k) -> (s + 1, k)` with `F_first(s, k)^-1`.
- **A copy** is a named walk object whose timing data give all sixteen words, with the map's action on the word
  labels `(p, m, w1, w2)` stated. Examples: a species of the beat at a node, or a named sector of a named
  register. Three copies make a carrier of 48 word-states.
- **A family map** is an `F` on the carrier of three copies with:
  - **F0', compatible with the walk's other symmetries.** `F` commutes, up to sign, with every exact symmetry of
    the beat that is not colour (an element of `<K>`) or a power of `F` itself. And `F` preserves each word's
    `Q`, `T3` and `Y` on all 48 word-states. So a spatial rotation that changes a physical label fails F0'.
    - **The ruling, and the objection beside it.** By the research lead's ruling (2026-12-06), the review's F0
      ("internal: point part the identity") is not imposed anywhere in this stake, and F0' stands in its place.
      The reason: this programme reads colour, an internal symmetry in physics, as a geometric one (which frame
      the beat starts on: an axis cycle times a one-frame step). Requiring families to be internal would hold them
      to a standard that colour itself does not meet. The reviewer objected that the screw `L` "is a spatial
      rotation (it fails F0), and its eigenvalues split each band on a colour orbit of momenta
      `{k, rho k, rho^2 k}` into the three cube roots of the beat's eigenvalue. That is orbital structure, not
      copies". On that view, a threefold whose point part is a rotation is never a family. The objection is
      recorded; the ruling decides.
    - **What F0' asks, concretely.** The exact symmetries a candidate must commute with are those a finder returns
      on the three-start carrier. Among them are the even sign flips `k -> (-k1, -k2, k3)` and the like, with the
      constant `W = s3` (and `s1`, `s2`), one `W` for all three starts. `NODES.md` finding 5 has them, and
      `fam/klein.py` checks them on all three starts.
  - **F1, exact.** By default, in GENERATIONS1's class: a constant `W`, the same for all three starts. In the
    local class (arm L and plant GA-L), `W_s(k)` may be at most one frame times a constant rotation. The class is
    stated with every element reported.
  - **F2, order three.** `F^3 = +-1` and `F != +-1`. In the local class, `F^3 = +-D^(+-1)` counts as order three
    up to the dynamics, and is reported as such.
  - **F3, colour-blind.** `FK = +-KF`, and `F` is not in `<K>`.
  - **F4, same charges.** `F` acts trivially on the word labels, so every word keeps its `Q`, `T3` and `Y`.
  - **F5, no fixed copy.** `F` permutes the three copies with no fixed copy. Its eigenvalues on that carrier,
    three cube roots of one phase, have equal multiplicity.
- **Why the signs are `+-1` only.** If commutation were allowed up to a cube root of unity, the start-sector phase
  `Z = diag(1, w, w^2)` would pass. `Z` is exact (the three-start dynamics are block diagonal) and constant, with
  `ZK = w KZ`. It is a colour phase, not a family. F2 and F3 allow only `+-1`, and F1's default class takes one
  `W` for all starts; that excludes it.

Three copies that meet F0' and F1 to F5 are **families**. A map that meets F1, F2 and F4 but not F3 is colour. A
map that meets F2 to F4 but not F1 is a labelling. A map that meets F1 to F5 but not F0' is a spatial map: it is
exact and colour-blind, but it does not commute with the walk's other symmetries.

## The record's threefolds, stated once

- **Point maps hold one threefold, and colour has it.** Every exact symmetry has a point part among the 24 signed
  permutations that keep the beat's half-trace (`T_d`). Among those 24, the centralizer of `rho` is `<rho>`.
  Among the cube's 48 it is `<-rho>`, of order 6, whose only threefolds are `rho` and `rho^2`. No finite subgroup
  of `O(3)` contains `Z_3 x Z_3`. The proof: such a group has odd order, so it lies in `SO(3)`. Commuting
  order-3 rotations share an axis, so they lie in one `SO(2)`, whose finite subgroups are cyclic. (Klein's
  classification; Armstrong, *Groups and Symmetry*, ch. 19.)
- **With `W` allowed to depend on `k`, there is a second threefold commuting with colour: the screw `L`.**
  - `L`, `T` and `K` each commute with the dynamics and with one another.
  - `K = +-L T^-1`.
  - `L^3 = +-D^-1` and `T^3 = +-D^-1`: three screws or three frames make one beat run backward.
  - `L` fixes the start, so it acts trivially on the words. `T` fixes the momentum. `K` moves both.
  - So the record holds the group `<K, L>`, which is `Z_3 x Z_3` up to sign and the dynamics.
  - **The even sign flips are exact with one constant `W`, and `L` does not commute with them.** `T` does
    (`fam/klein.py`).
    - `L`'s point part `rho` permutes the three flips cyclically. Conjugation acts on the Klein four-group
      through the point part alone, because the group is abelian. So no map whose point part is `rho` (or
      `rho^2`) times any flip commutes with all three flips.
    - This is F0' failing for the screw, on paper, before any run.
- **The record reads colour in two ways.**
  - Paper 5 and the words read colour as the start phase. `K` and `T` move it; `L` does not.
  - Paper 3's exact thirds are summed over the three cyclic copies `{k, rho k, rho^2 k}` read with one beat, that
    is, over an `L`-orbit at a fixed start. `L` and `K` move that; `T` does not.
  - The two readings differ by the global map `K`: a third of a turn of space and spin together with a one-frame
    relabel. Modulo `K`, the start phase and the `L`-orbit position are one threefold. Whether that threefold is
    one (colour) or two (colour and a family) is arm L's question.

## What was already seen (disclosure; every item counts as zero if a later run lands on it)

**From the records.**

- **GENERATIONS1.**
  - 8 Weyl nodes, 4 of each chirality.
  - Exact group `Z_2^6`, of order 64.
  - Orbits by group: `G0` 8 of 1; `G_{chi,eps}` 4 of 2; `G_chi` 2 of 4; `G_full` 1 of 8.
  - The symmetric Cayley step has all 384 elements exact and orbits `1, 3, 3, 1`.
  - Quotient by the unitary pi-shifts: 2 nodes.
  - Anomalies hold for `k = 1..8` copies. Kobayashi and Maskawa's first phase appears at `n = 3`.
- **`NODES.md`.**
  - 36 beat nodes; `T_d` orbits `1, 6, 6, 3, 3, 1, 4, 4, 4, 4`.
  - 28 doubly soft and 8 not.
  - `sin theta = 1/phi`, `cos 2 theta = phi^-3`.
  - Finding 5: the 3-cycle acts on the beat as a conjugation by the first frame. That is `L`, already on the
    record in this form.
- **CELL1.** The single frame's cut entropies are `0.19387, 0.38874, 0.72030`, ratios `1 : 2.005 : 3.715`.
- **NU-GAPS-1.**
  - The rule's masses: `1 : 4 : 22.3923`.
  - Ratio `33.3610`.
  - Square roots `1 : 2.0005 : 4.7317`.
  - `m1 = 2.2404` meV.
- **NU-DERIVE-1.**
  - Zeno rates `1 : 2.0005 : 4.74`.
  - With one 10, `m2/m3 = 5.7e-6`.
  - Dirac Yukawa `0.601` against the `1.10` needed.
- **MASSES1.**
  - `m_s/m_d = 23.44` against `19.89`.
  - The holonomy ladder gives no ratio between generations.
- **HELD-READS-1, 1B; HELD-CHARGE-1.**
  - 108 held patterns in 36 cyclic orbits; 54 of period 3 and 54 of period 6.
  - Held at one place, two places and three places: 36, 60 and 12.
  - No single pattern holds `1/3` after one frame.
  - A one-axis read holds 504 patterns.
- **The return census on the 32-grid** (`OFFSET1_STAKE.md`, G3).
  - Periods `p = 1, 2, 3, 4, 6, 8, 16, 32`.
  - Mode counts `4, 4, 48, 5768, 48, 48, 96, 192`.
- **GROUP1.** The 27 is `16 + 10 + 1`.

**From this stake's arithmetic** (`fam/`).

- Paper 3's half-trace formula agrees with the built beat to `5.6e-16`.
- The beat's 36 nodes: 14 have beat `+1` and 22 have beat `-1`.
- Colour on the 36 nodes is 6 fixed plus 10 triples.
- `T` and `T_d` orbits on the nodes: `1, 1, 3, 3, 4, 4, 4, 4, 6, 6`.
- 16 nodes lie on the axes, `1 + 3 x 5`.
- No translation by `(2 pi/3) n` or `pi t`, other than zero, keeps the half-trace.
- `O_h` has 8 order-3 elements and `D_6h` has 2. Neither contains `Z_3 x Z_3`. The plant `<rho> x <rho>` on
  `R^6` is found.
- Making the beat bit run over three beats shifts `Q` by a whole unit per beat, and changes `w1` and so `T3`.
- `K = +-L T^-1` (`3.3e-16`). `[K,L]`, `[K,T]`, `[L,T]` and the commutators with the dynamics are all below
  `5e-16`.
- `L^3 = +-D^-1` (`5.6e-16`) and `T^3 = +-D^-1` (`4.0e-16`).
- **On four node triples, at start 0** (through `(pi/3) e_1`, `(pi,0,0)`, `(pi/2)(1,-1,-1)` and
  `theta(1,1,-1)`). `L^3 = +-1` on the 6-dimensional fibre, and the eigenvalues are the three cube roots of one
  sign, each twice.
- **On four fixed nodes** (the origin, `(pi,pi,pi)`, `(pi/2)(1,1,1)` and `-theta(1,1,1)`). `W` holds two of the
  three cube roots.

- **The even sign flips** (`fam/klein.py`). `P_s(Pk) = W P_s(k) W^-1` with one constant `W` for all three
  starts, to `4.6e-16`, for the flips about each axis.
  - On a carrier of 12 momenta (all images of one generic `k`) times 3 starts, each flip commutes with the
    dynamics and with `T` (to `2.8e-16`).
  - It fails to commute with `L`, up to sign: the residual is `0.90` for each flip.
  - It fails to commute with `K`: residual `0.71`.

**From the review** (`fam_review/`).

- Exactly 24 affine maps `k -> Pk + (pi/3) n` keep the half-trace up to sign, all with `n = 0` and `eta = +1`.
- The screw `L` is exact at each start (`4.2e-16`), and `KL = LK` holds with phase `+1`.
- `P_1 = F0^-1 P_0 F0` (`1.2e-16`). (Here `F0` names the frame, not the criterion.)
- The 8 colour-commuting candidates with constant `W` all fail: vector mismatches `1.37` to `1.89`, and scalar
  mismatch `1.57` to `1.69` where `t != 0`.
- The designed beat `U(3k)` has all 27 translations by `(2 pi/3) n` exact, so it has `27 x 36 = 972` fine-zone
  nodes. Of the 27, 3 are fixed by colour; the rest form 8 colour triples.
- **Register counts** (commuting register permutations, and how many have order 3):
  - `X`: 3 commuting, 2 of order 3.
  - `1`: 6 commuting, 2 of order 3.
  - a transposition: 2 commuting, 0 of order 3.
- **A node permutation:** `rho` on one triple of the `(+-pi/3) e_a` orbit and the identity elsewhere. It is order
  3, commutes with colour, keeps the labels, and is not a power of `rho`.
- **Off-point circulants** (seed 3):
  - Dirac singular values `4.35, 3.73, 1.24`.
  - Symmetric Majorana `6.29, 4.55, 4.55`.
  - Light seesaw `3.56, 3.56, 0.24`.
  - Democratic Dirac `4.60, 4.60, 3.41`.

**Patterns noticed before any run (each counts zero).**

- (a) The beat's rotation group is the tetrahedral group `A4`, the group of Ma and Rajasekaran's and Altarelli and
  Feruglio's family models. Its 3 here is the three axes.
- (b) 16 nodes lie on the axes, and there are 16 words. The colour patterns differ: `1 + 3x5` against `4 + 3x4`.
- (c) 48 modes return after 3 frames, and three generations have 48 states.
- (d) CELL1's `2.005`, the Zeno `2.0005` and NU-GAPS's `2.0005` are all near 2.
- (e) Paper 5's `1, 3, 3, 1` and the symmetric step's `1, 3, 3, 1` are the same binomial count.
- (f) The screw `L` was found by the reviewer before this freeze (`fam_review/screw.py`). Its relations to `K` and
  `T` (`fam/screw_carrier.py`), and its failure to commute with the even sign flips (`fam/klein.py`), were found
  in this stake's two passes.

## Arms, in order: L, A, C, B; M and E defined, not run

### Arm L, the screw (the primary candidate)

- **What it acts on.**
  - `L` acts on the three-start carrier one start at a time. It carries `psi_s(k)` to `rho k` by the local
    unitary `V F_first(s, k)^-1`, of frame depth one.
  - It fixes the start, so it acts trivially on every word label.
  - It commutes with colour `K` and with the dynamics. Its cube is the beat run backward.
- **Its orbits.**
  - On momenta, its orbits are the colour orbits `{k, rho k, rho^2 k}`. Among the 36 nodes, at a fixed start,
    that is 6 fixed nodes (on the body diagonal) and 10 triples.
  - On a triple's 6-dimensional fibre, `L^3 = +-1`, and the trace argument fixes the eigenvalues. `L` permutes
    three points freely, so `tr L = tr L^2 = 0`. The eigenvalues are therefore the three cube roots of one sign,
    each with multiplicity 2: F5 holds, and the count is three. Seen on four triples.
  - At a fixed node the fibre has dimension 2, so it holds at most two of the three roots: F5 fails. Seen on four
    fixed nodes.
  - The count is therefore: three copies, labelled by the `L`-eigenvalue `l in Z_3`, on each of the 10 node
    triples; none on the 6 fixed nodes.
- **What it would mean for families, stated before any mass is computed.**
  - If `L` is not colour, then the three species of each node triple, at a fixed start, are three exact copies of
    the same words, labelled by `l`.
  - `<K, L>` acts freely on the 9 pairs (node, start) of a triple: colour on one factor, family on the other.
  - The walk would then have ten such families of three among its node species. Which triple carries light
    matter, and how the others are removed, is then the same question the doublers already pose (GENERATIONS1).
  - The three copies sit at three momenta related by a third of a turn. Under F0' that is allowed, if `L` commutes
    with the beat's other exact symmetries and keeps every word's `Q`, `T3` and `Y`. `L` keeps them, since it
    fixes the start and acts trivially on the words. It does not commute with the even sign flips (above), so on
    paper `L` fails F0'.
  - The coupling consequences are those of the circulant (see "What three families must then deliver").
- **What decides whether `L` is colour (on paper first).**
  - `K` is exact with a constant `V`, sub-step by sub-step: `beat(rho k, s - 1) = V beat(k, s) V^-1`, with each
    sub-step on axis `a` at `k` carried to axis `a + 1` at `rho k`.
  - So each member of a `K`-orbit has the same turn sequence as the single copy `(k, s)`. A `K`-orbit read
    together holds exactly the single copy's fraction.
  - Paper 3 proves that an `L`-orbit read together holds exactly `1/3` and `2/3`. HELD-READS-1 found that no
    single held pattern holds `1/3` after one frame.
  - So step 3's thirds live on `L`-orbits and not on `K`-orbits. The threefold that carries the thirds is `L`'s.
  - **Which branch that fires, under F0'.** `L` and `K` are different operators (`K = +-L T^-1`). But on what
    colour labels they generate the same threefold: the `L`-orbit that carries the thirds, and the start phase
    that `K` moves, are one threefold modulo the global map `K`. Colour, read as the threefold that carries step
    3's thirds, is then `<L>` itself. So `L` lies in colour and fails F3 ("not colour"), and F0' is not reached.
    The branch is **L-IS-COLOUR**, decided by this paper argument. LS3's sign-flip count is reported beside it
    and does not change the branch.
  - Expected: **`L` is step 3's colour seen at a fixed start**, and paper 5's start phase is the same threefold
    carried by the global map `K` (`K = +-L T^-1`). The run confirms this and counts as a check, not a hit.
- **Gates.**
  - **GL1, the maps are exact (exact arithmetic).**
    - The test points are rational, with `cos(k_a/2)` and `sin(k_a/2)` rational (Pythagorean half-angles), so
      every frame has entries in `Q(i)`. `V` has entries in `Q(i)/2`.
    - At 40 such points and their colour images, each of these holds exactly:
      - `[X, D] = 0` for `X = K, L, T`;
      - `[K, L] = [K, T] = [L, T] = 0`;
      - `K^3 = -1`, `L^3 = +-D^-1` and `T^3 = +-D^-1`;
      - `K = +-L T^-1`.
    - The signs found are reported.
    - *Plants:* `L` built with `V F_first` in place of `V F_first^-1` must fail `[L, D] = 0`. `T` built with the
      rightmost frame in place of the leftmost must fail `[T, D] = 0`.
  - **GL2, the node fibres.** On each of the 10 triples, at start 0, the eigenvalues of `L` on the fibre are the
    three cube roots of one sign, each twice, exactly (in `Q(sqrt 3, i)` for the 28 torsion nodes, and in the
    closed forms of `NODES.md` for the 8 golden-angle ones). *Plant:* the fibre of a fixed node padded to
    dimension 6 with two copies of itself must fail the equal-multiplicity test.
- **Stakes.**
  - **LS1, the count.** At a fixed start, the `L`-orbits on the 36 nodes are 6 of size 1 and 10 of size 3. F5
    holds on all 10 triples and on none of the 6 fixed nodes. Exact counts: 10 and 0.
  - **LS2, the colour.** The turn fraction after one frame (place 5), summed over orbits of the 108 held patterns
    of HELD-READS-1:
    - over `L`-orbits it equals `1/3` exactly on 36 of 36 orbits;
    - over `K`-orbits (one through each held pattern, with one member at each start) it equals `1/3` on 0 of 108,
      and equals that pattern's single-copy fraction on 108 of 108.
    - Bar: exact counts, in `Q(sqrt 2)` (paper 3).
  - **LS3, F0'.** The local-class finder returns the exact group on the three-start carrier. Of its elements
    outside `<K>` and `<L>`, those that commute with `L` up to sign are reported.
    - Staked: of the three even sign flips, 0 commute with `L` up to sign, and 3 commute with `T`.
    - Bar: exact counts, at 40 exact test points.
    - *Plant:* the flip with its spin rotation omitted (`W = 1`) must fail to be exact.
- **Branches** (first that applies; each condition is self-contained):

  | branch | condition |
  |---|---|
  | NOT READ | GL1 or GL2 fails. Named |
  | L-FAMILY | GL1 and GL2 hold, LS1 holds, LS3 finds `L` commuting with every exact element outside `<K>` and `<L>` (F0'), and LS2's `K`-orbit count of `1/3` is above 0 or its `L`-orbit count is below 36 (the thirds do not single out `L`): three exact copies on each of the 10 triples, a family map under F0'. Its relation at the nodes is read in arm M |
  | L-IS-COLOUR | GL1 and GL2 hold, LS1 holds, and LS2 holds as staked: the screw is the colour that carries the thirds, seen at a fixed start. Paper 5's start phase is the same threefold up to the global map `K` |
  | L-SPATIAL | GL1 and GL2 hold, LS1 holds, LS2 does not hold as staked, and LS3 finds an exact element outside `<K>` and `<L>` that `L` does not commute with: an exact colour-blind threefold that is not compatible with the walk's other symmetries. The elements are named |
  | L-OTHER | GL1 and GL2 hold and LS1 fails. The failing count is reported |
- **Expected.** L-IS-COLOUR, decided on paper above: `L` fails F3. LS3 is expected to show 0 of 3 flips commuting
  with `L`. That is reported, and would decide between L-FAMILY and L-SPATIAL only if LS2 failed.

### Arm A, a second threefold with a constant `W` (reduced on paper; the run is a check)

- **Mechanism.** Colour-commuting threefolds in GENERATIONS1's class, extended to the three-start carrier. The
  arm also takes in the node census that the draft's arm D carried. D is folded in here: as a pure
  label-preserving node search it is false (the review's node permutation above), and as a node map of an exact
  symmetry it is A's own census.
- **The reduction (on paper; the review's check).**
  - Commutation with `K` forces the point part `P_F` into the centralizer of `rho` in `O_h`, which is `<-rho>`.
  - Order three forces it into `<rho>`, and modulo `K` into `P_F = 1`.
  - The translation must then be fixed by `rho` and cube to zero: `n = t(1,1,1)`, `t in {0, 2 pi/3, 4 pi/3}`.
    Also `eta = tau = +1`.
  - That leaves 8 candidates `(t, j) != (0, 0)`, each with a constant `W` to solve.
    - For `t != 0`, the candidates fail on the half-trace, which is invariant under cyclic shifts and not under
      these translations.
    - For `t = 0` and `j = 1, 2`, the best constant rotation leaves vector mismatches `1.89` and `1.84`.
  - All 8 fail.
  - **A2, the beat of beats.** For the nine-frame products in which beat `j` starts on frame `j`, the reduction
    is the same, and it leaves the same 8-candidate form. A2 was not computed.
- **Object.** The finder of `generations.rs`, extended:
  - to the carrier `(s, k)`;
  - to translations in `(pi/3) Z^3 / 2 pi`;
  - to `eta`, `tau`, the start shift `j` and a constant `W` solved exactly;
  - in `Q(sqrt 3, i)`.
  - Output: the exact group, the centralizer of `K`, its order-3 elements, and the node orbits of that
    centralizer on the 36 nodes (D's census).
- **Gates.**
  - **GA1, the record reproduced.** The single frame gives 64 elements. The symmetric Cayley step gives 384.
    *Plant:* `tau` fixed at `+1` must give 32.
  - **GA2, colour found.** `K` is found, with `W = V` and `j = -1`. *Plant:* `V^-1` in place of `V` must fail at
    every point.
  - **GA3, a register threefold is seen, and only when it is there.**
    - *Positive:* on `P (x) X`, the finder returns `1 (x) X`.
    - *Negative plant:* on `P (x) T2`, with `T2` a transposition, it returns 0 order-3 elements outside `<K>`.
    - *In-class positive plant:* on the designed beat `U(3k)` on the three-start carrier, it returns the
      diagonal translation `(2 pi/3)(1,1,1)` as a commuting order-3 element.
  - **GA-L, the local class sees the screw** (the draft's arm A3, recast as a plant). With `W(k)` allowed frame
    depth one, the finder returns `L` and `T`, with `L^3 = +-D^-1` and `K = +-L T^-1` exactly. *Plant:* depth
    zero must return neither.
  - **GA4, exactness.** Every reported element holds at 40 points exactly. *Plant:* one element with `eta`
    flipped must be rejected.
- **Stakes.**
  - **AS1.** The centralizer of `K` in the constant class has 0 order-3 elements outside `<K>`, up to sign.
  - **AS2 (A2).** The same count on the beat of beats is 0.
  - Reported: the order of the exact group, and the node orbits of the centralizer.
- **Branches** (first that applies; self-contained):

  | branch | condition |
  |---|---|
  | NOT READ | a gate fails. Named |
  | A-FAMILY | an order-3 element outside `<K>` meets F0' and F1 to F5 |
  | A-LABEL | an order-3 element outside `<K>` meets F1 to F3 and fails F4 or F5 |
  | A-NONE | AS1 and AS2 hold |
- **Expected.** A-NONE, already decided by the reduction to 8 candidates. The run confirms it in exact arithmetic
  and counts as a check, not a hit.

### Arm C, campaign 36 as written: an order-3 lattice element, and the diagonal translation

- **Mechanism.**
  - A lattice whose point group has an order-3 rotation can group doublers in threes. By the theorem above, a
    point-group threefold is colour's or is not colour-blind.
  - The one colour-blind door is a translation of the zone along `(1,1,1)` by `2 pi/3` (its point part is the identity, and it commutes with every point symmetry that fixes `(1,1,1)`).
  - On the record's beat no such translation is exact. On the designed beat `U(3k)`, whose sub-steps move three
    half-cells, every translation by `(2 pi/3) n` is exact. That gives 27 identical cosets, of which the diagonal
    `Z_3` is colour-blind.
- **Object.**
  - The theorem (C1), in the stake's text and in `fam/pointgroups.py`.
  - The record's beat and `U(3k)` in exact arithmetic, read by the finder of arm A.
- **Gates.**
  - **GC1.** `|O_h| = 48` and `|D_6h| = 24`, with 8 and 2 order-3 elements. *Plant:* `<rho> x <rho>` on `R^6` must
    be found to hold `Z_3 x Z_3`.
  - **GC2.** `U(3k)` equals the record's beat at `3k`, exactly. *Plant:* one sub-step left at its original size
    must break the 27 translations.
- **Stakes.**
  - **CS1.** No point group of a three-dimensional lattice holds `Z_3 x Z_3`. Exact: 0.
  - **CS2.** The record's beat has 0 exact translations by `(2 pi/3) n`, `n != 0`.
  - **CS3.** `U(3k)` has 27 exact translations and `27 x 36 = 972` fine-zone nodes. Its colour-blind subgroup is
    the diagonal `Z_3`, and the 27 fall into 3 fixed plus 8 colour triples.
- **Branches** (first that applies; self-contained):

  | branch | condition |
  |---|---|
  | NOT READ | GC1 or GC2 fails |
  | C-FAMILY | CS1 to CS3 hold, and an object named in an amendment committed before the run couples the 27 cosets while keeping the diagonal `Z_3` exact. Candidates: a read placed at a point (owed by NU-DERIVE-1), LINKS-1's links. With none named, this row cannot fire |
  | C-TRIVIAL-TASTE | CS1 to CS3 hold and no such object is named: 27 identical cosets, of which the diagonal `Z_3` is colour-blind. This is a relabelling of a coarser lattice, not yet families |
  | C-COLOUR-ONLY | CS1 and CS2 hold, and CS3 fails |
- **Expected.** C-TRIVIAL-TASTE.

### Arm B, the three axis cuts (one medium computation; three frame-time readings, not families)

- **Mechanism.**
  - On the carrier, `E(s, a) = E(s - 1, a + 1)` holds exactly by `K`, so the nine cut entropies fall into three
    classes by `d = a - s mod 3`.
  - And `P_{s+1} = F_first^-1 P_s F_first` holds exactly. So the filled band at start `s + 1` is the band at start
    `s`, one frame later, and `E(s + 1, a)` is the same state's cut entropy one frame later.
  - So `d` labels frame time relative to the cut axis. A split among the classes is micromotion of the Floquet
    vacuum within the beat, not three species.
- **Object.**
  - CELL1's correlation-matrix instrument (`holon-unify/src/cell.rs`) on the beat's filled band, for each
    `(s, a)`: 9 runs at `G = 64, 128, 256`, `Lfac = 16`, `Lcap = 96`.
- **Gates.**
  - **GB1.** At `s = 0`, with the frame in place of the beat, the instrument reproduces CELL1's `0.19387, 0.38874,
    0.72030` within `1e-4` relative. *Plant:* CELL1's P4 must give `ln 2` to `1e-5`.
  - **GB2.** `|E(s, a) - E(s - 1, a + 1)| <= 1e-10` absolute: the symmetry is exact on a grid that `rho` maps to
    itself. *Plant:* a swap of two axes in place of the cycle must exceed the bar at least once.
- **Stakes.**
  - **BS1.** The three classes are distinct: `min |E_d - E_d'| > 10 x` the grid error.
  - None of the values is read as a mass ratio.
- **Branches** (first that applies; self-contained):

  | branch | condition |
  |---|---|
  | NOT READ | GB1 or GB2 fails |
  | B-THREE-UNMAPPED | GB1 and GB2 hold and BS1 holds: the Floquet vacuum's cut entropy varies within the beat with period three frames. The three values are recorded |
  | B-EQUAL | GB1 and GB2 hold and BS1 fails |
- **Expected.** None stated. BS1 is staked as distinct.

### Arm M, the node-level relation (defined here; not run in this campaign)

- **What it is for.** If arm L fires L-FAMILY, `L` is already exact as a field map. The keystone then needs the
  relation that map fixes among the couplings of the three species at each node triple. Arm M reads that relation
  at the nodes. It is not a route around the out-of-scope sentence: that sentence excludes copies related only at
  the node level, and arm M reads the nodes of a relation that is exact everywhere.
- **Object.** For each of the 10 node triples at a fixed start, and for the 6 fixed nodes:
  - the beat's local form at each node: the kind of band touching, and for a linear cone its chirality and the
    invariants of its velocity tensor;
  - the intertwiner `W_s(k_i)` of `L`, and the effective Hamiltonian it carries from one node of the triple to
    the next.
- **"Exact at the nodes"** means: the three nodes of a triple carry equal invariants, and `W_s(k_i)` carries each
  node's effective Hamiltonian to the next exactly.
- **Branch.** M-OWED in this campaign. It is to be staked in its own amendment, with its gates and plants, if arm L
  fires L-FAMILY.

### Arm E, the 27 of E6 (only after new theory)

- **Mechanism.** In five bits, the 27 is `16 + 10 + 1`:
  - the 16 is the even words;
  - the 10 is the words of weight 1 and 4 (`C^5 + C^5*`);
  - the 1 is a singlet.
  So the 27 mixes parities.
- **Three copies in the literature.**
  - Triality's three 8s in the exceptional Jordan algebra (Dubois-Violette and Todorov; Boyle).
  - The trinification cycle of `SU(3)^3`. It permutes colour with the two weak groups, so it is not colour-blind.
  - The walk has no `Spin(8)` and no triality on record.
- **Branch.** E-OWED until a walk object carrying an octonion or a sixth bit is staked.

## Overall outcome (exactly one fires; first that applies)

| outcome | condition |
|---|---|
| **NOT READ** | a gate of arm L or arm A fails. Named |
| **F, three families, exactly related** | A-FAMILY or C-FAMILY. The map is named, F0' and F1 to F5 are each shown, and the coupling relation below is staked before any mass comparison |
| **S, the screw is a family map, its node relation owed** | L-FAMILY: `L` meets F0' and F1 to F5, with F1 in the local class and F2 up to the dynamics, and the thirds do not single it out. The count is three on the 10 node triples. The relation is exact as a field map; the coupling relation at the nodes is owed to arm M |
| **Q, an exact colour-blind threefold that changes charge** | A-LABEL |
| **P, an exact colour-blind threefold that is spatial** | L-SPATIAL: three copies, exactly related, by a map that does not commute with the walk's other symmetries |
| **T, 27 identical cosets** | C-TRIVIAL-TASTE: three exact copies exist only on a coarser lattice; the diagonal `Z_3` is colour-blind |
| **U, three frame-time readings (not families)** | B-THREE-UNMAPPED. It does not count toward families until a map from `d` to a state is staked |
| **N, no candidate gives three** | none of the above |

Arms C and B report NOT READ on their own rows. Such a failure blocks only their own outcome, and is printed
beside the outcome that fires.

## What three families must then deliver

A count of three is not the keystone. The keystone is a relation among the three generations' couplings, stated
before any measured mass is read. A cyclic `Z_3` fixes eigenvectors as well as eigenvalues, so each column below
states its mixing consequence as well as its masses.

- **R-EQUAL.** All three equal: one Dirac mass and one heavy mass. The light masses are degenerate, and the mixing
  is not fixed by the masses.
- **R-HEAVY.** One Dirac mass and a heavy hierarchy. Light `m_i` go as `1/M_i`.
- **R-DIRAC.** A Dirac hierarchy and one heavy mass. Light `m_i` go as `y_i^2`.
- **R-BOTH.** Both hierarchies. The three columns above are not exhaustive.

The NU-GAPS-1 targets these would be read against all count zero: `1 : 4 : 22.3923`, `M` in
`1 : 0.25 : 0.04466` under R-HEAVY, and `y` in `1 : 2 : 4.732` under R-DIRAC.

**If an exact cyclic family map fires (A-FAMILY, or L-FAMILY carried through arm M).** In the copy basis, every
coupling that respects `F` commutes with the cyclic shift `C`. Then:

- The Dirac matrix is circulant, with three generically distinct singular values.
- The heavy Majorana matrix is circulant and symmetric, so its masses are `(M0, M1, M1)`.
- The light masses are `(m0, m1, m1)`, with the Fourier vectors as eigenvectors. In the Fourier basis, the
  Majorana mass pairs `l` with `-l`, and the `l = +1, -1` pair is degenerate.

Stated before any comparison:

1. **What splits the pair.** Nothing inside an exact `F` does: any `F`-invariant Majorana matrix pairs `l` with
   `-l`. The one structure in the walk that tells `l` from `-l` is the direction of the cycle. Reversing the beat
   (`k -> -k`, `NODES.md` finding 5) takes `l` to `-l`. `F` built on the forward cycle does not split the pair. A
   splitter is therefore new theory, staked separately. A walk that holds both cycle directions alike keeps the
   pair degenerate.
2. **Which state carries the trimaximal column.**
   - The non-degenerate state `m0`, `l = 0`, has the eigenvector `(1,1,1)/sqrt 3` in the copy basis.
   - Because `F` acts trivially on every word (F4), it acts on the charged leptons in the same way. Their matrix
     is then circulant too, and the flavour basis is the Fourier basis.
   - In that basis the `l = 0` neutrino is a pure flavour state, a unit column of the mixing matrix. Mixing occurs
     only within the `l = +-1` pair, at an angle the pair's splitter sets.
   - The column `(1,1,1)/sqrt 3` appears in the mixing only if the charged leptons are diagonal in the copy basis.
     That would break `F` in that sector, which is out of scope here.
   - If it did appear, it would be carried by `m0`. As `nu_2` that is the TM2 pattern; as `nu_3` it gives
     `|U_e3|^2 = 1/3`.

**How each arm answers, before any comparison.**

- **A and L** give the cyclic structure above: Dirac masses distinct, the heavy pair, the light pair, and the
  stated mixing.
- **C**'s copies are exact images under the whole group of 27 translations and the fine-lattice shifts, which
  together act irreducibly on the copies. So C gives R-EQUAL.
- **B** gives the column its map stakes. Both named options for the map are read rates, which would be Dirac
  couplings.
- **E** gives R-EQUAL at the triality point.

## What outcome N would and would not say

It would say:

- The walk as built has exactly one exact threefold in the class of constant spin rotations, and it is colour. The
  walk as built means the frame, the beat, the start shift, translations by `pi/3`, constant spin rotations and
  the time relation.
- The screw `L` is local, not constant. It is a second threefold up to the dynamics, and it is not a family on
  two counts:
  - it is the colour of step 3 seen at a fixed start;
  - it permutes the even sign flips (F0').
- So three families are not forced by the geometry on record.
- Three doors remain:
  - a translation threefold, which needs a coarser lattice or a coupling of its cosets;
  - a map in time or of the read;
  - a new register or bit.

It would not say that the walk cannot have three families. It would not touch the sixteen (step 6), the thirds
(step 3) or colour.

## Prior art (read, and what was not opened)

**Doublers and replication.**

- Nielsen and Ninomiya, Karsten and Smit, and Kogut and Susskind are credited in GENERATIONS1.
- Schmelzer, hep-lat/0311009 (full text read): "The vector index describes the three fermion generations". It is
  the only lattice-doubler claim found.
- Banks, Dothan and Horn (1982), Kähler-Dirac species as families, and its later readings (arXiv:1005.3593;
  Catterall, arXiv:2101.01026). Not opened by the drafter. Per the reviewer's search, replication gives four, and
  anomaly arguments ask for multiples of four.
- Krolikowski, hep-ph/0203107 and hep-ph/0504256. Not opened by the drafter; the reviewer saw the abstracts
  through search. Three generations come from a Pauli principle on extra Dirac indices, with no family symmetry.
  It is the published instance of the "no symmetry" case this stake puts out of scope.
- Quantum cellular automaton QED (Mlodinow and Brun, arXiv:2011.05597, 2503.05998). No generations, per the
  reviewer.

**Discrete family groups.**

- Ma and Rajasekaran, hep-ph/0106291 (abstract read): `A4`, with irreps `1, 1', 1'', 3`.
- Altarelli and Feruglio, hep-ph/0504165 (abstract read).
- de Medeiros Varzielas, King and Ross, hep-ph/0607045 (abstract read): `Delta(27)`.
- Harrison, Perkins and Scott (2002), tri-bimaximal mixing; Cabibbo and Wolfenstein (1978), the `Z_3` Fourier
  mixing. From memory, not opened.
- The TM2 pattern: from memory, not opened.
- Circulant and democratic mass matrices (Harari, Haut and Weyers 1978): from memory, not opened.

**Triality and algebra** (abstracts read).

- Dubois-Violette and Todorov, arXiv:1808.08110.
- Boyle, arXiv:2006.16265.
- Furey, arXiv:1405.4601 ("mirrors the chromodynamic structure of exactly three generations").
- Furey and Hughes, arXiv:2409.17948.
- Gresnigt, arXiv:2609.10569. Author and title confirmed on the abstract page: "Sedenions, Clifford Algebras, and
  Three Fermion Generations: A Focused Review". It says "the order-three family action generates three linearly
  independent fermion sectors" and that the action is "distinct from standard Spin(8) triality".
- Baez's triality notes and the trinification papers: not opened.

**Braids.**

- Bilson-Thompson, hep-ph/0503213 (abstract read): it does not address generations.
- Bilson-Thompson, Markopoulou and Smolin (2006), per secondary sources: higher generations as braids with more
  crossings, unbounded without a cutoff. Not opened.

**Spinors.** Wilczek and Zee, "Families from spinors" (1982). Title only.

**The theorem.** Klein's classification of the finite rotation groups; Armstrong, *Groups and Symmetry*, ch. 19.

**Search result.** No published route to three families from a lattice walk, a quantum cellular automaton or a
cyclic-step dynamics was found.

## What the review changed

- **H1, the definition.**
  - Added the carrier (copies; 48 word-states) and F5 (no fixed copy).
  - The review's F0 (internal) is not imposed anywhere. F0' replaces it by the research lead's ruling: the map
    commutes with every exact symmetry of the beat other than colour and its own powers, and keeps `Q`, `T3` and
    `Y` on all 48 word-states. The ruling's reason and the reviewer's objection are in one paragraph beside it.
  - Under F0', the screw's branch is re-derived: `L` and `K` generate the same threefold on what colour labels, so
    `L` fails F3, and the branch is L-IS-COLOUR.
  - Signs fixed at `+-1`, with one `W` for all starts in the default class.
  - Added the out-of-scope sentence, verbatim as the review wrote it: no symmetry, approximate, node-level or
    spontaneously broken.
  - Added the order "count first, then relation", and the statement that a count alone does not decide the
    neutrino question.
- **H2, the screw.**
  - `L` is named, disclosed as found by the reviewer before the freeze, and made the primary arm.
  - The arm states what `L` acts on, its orbits (6 fixed and 10 triples; multiplicities `2, 2, 2` by the trace
    argument) and what it would mean, before any mass.
  - Added from this pass: `K = +-L T^-1` and `L^3 = T^3 = +-D^-1`.
  - The colour question (the thirds on `L`-orbits, not on `K`-orbits) is decided on paper and staked as LS2.
  - The draft's AS3 (cube roots) is deleted and recast as plant GA-L.
  - Outcome N is qualified.
- **H3, the branches.**
  - Every arm's table is ordered so that exactly one row fires, with self-contained conditions.
  - C's order is now FAMILY, TRIVIAL-TASTE, COLOUR-ONLY.
  - The overall table gained Q (an exact threefold that changes charge) and P (an exact threefold that is
    spatial).
  - D's FAMILY case is gone with D.
  - N's condition is "none of the above".
  - C or B NOT READ is printed beside the outcome.
- **H4, the couplings.**
  - "Unbroken makes all three equal" is replaced by the circulant statement: Dirac distinct; heavy
    `(M0, M1, M1)`; light `(m0, m1, m1)`.
  - Stated before comparison: what splits the pair (nothing inside an exact `F`; the cycle direction is the only
    candidate, and it is new theory).
  - Stated before comparison: which state carries the trimaximal column (`m0`, and only if the charged leptons
    break `F`; under F4 the `l = 0` column is a unit column).
  - Added R-BOTH and a mixing line per column. Every NU-GAPS-1 target counts zero.
- **M1.** CS3 now reads 27 translations, 972 nodes and the diagonal `Z_3`, and C-TRIVIAL-TASTE reads "27 identical
  cosets".
- **M2.** GA3 now has a positive case `P (x) X`, the negative plant `P (x)` transposition, and the in-class
  positive plant `U(3k)`.
- **M3.** A's reduction to 8 candidates and their failure are stated. A's Expected is "already decided; the run is
  a check". A2's justification is replaced by the reduction.
- **M4.** D is folded into A as A's node census, and the review's node permutation is disclosed.
- **M6.**
  - B's Mechanism now states the one-frame relation and reads the split as micromotion.
  - B-THREE-UNMAPPED is renamed, and outcome U is "three frame-time readings (not families)".
  - B's Expected is "none stated; BS1 is staked as distinct".
  - GB2's bar is `1e-10` absolute.
- **L1.** The `+-1` conventions are stated, and why they exclude the colour phase `Z`.
- **L2.** Symmetries of the half-trace are stated as the possible point parts of exact symmetries. The 24-map
  affine result is added.
- **L3.** Prior art added: Krolikowski, Banks, Dothan and Horn with its later readings, Bilson-Thompson,
  Markopoulou and Smolin, Harrison, Perkins and Scott, and Cabibbo and Wolfenstein. Gresnigt's authorship is
  confirmed. The search result is recorded.
- **L4.**
  - The title reads "whether the walk's symmetries hold a family threefold".
  - U is renamed.
  - "B, mapped, gives R-DIRAC" becomes "B gives the column its map stakes".
- **Arm M is kept** as the node-level relation, defined and left uncomputed.
  - It reads, at the node triples, the coupling relation that an exact screw would fix.
  - Outcome S is defined without F0: L-FAMILY under F0', with the node relation owed to arm M.
  - Outcome P (L-SPATIAL) is added for an exact screw that fails F0'.
  - The out-of-scope sentence still excludes copies related only at the nodes.
- **Tiny arithmetic in these passes:**
  - `fam/screw_carrier.py`: the `K`, `L`, `T` relations, the node fibre multiplicities and the fixed-node
    eigenvalues;
  - `fam/klein.py`: the even sign flips are exact on all three starts, commute with `T`, and do not commute with
    `L` or `K`.

## Reproduce the arithmetic

```
python3 -P open2/fam/groups.py
python3 -P open2/fam/pointgroups.py
python3 -P open2/fam/screw_carrier.py
python3 -P open2/fam/klein.py
python3 -P open2/fam_review/recheck.py
python3 -P open2/fam_review/screw.py
python3 -P open2/fam_review/circulant.py
```

Seconds each.
