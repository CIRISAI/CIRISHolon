# Second brief for the second instrument (written by an agent that has not seen the Lean files or the rest of the stake)

This brief replaces nothing in the first one: the same section 8 (below, verbatim), the same blindness, the same
exact arithmetic. What is new: the list of quantities to compute and report (THE BOX, part C), the turns (part B),
named entries to print (part D), and a ruling on each point your first `RETURN.md` found ambiguous (part E). No part
of this brief gives an expected value. Nothing you report is compared by you with anything.

## A. What to write, and how to run it

- One Node program, `enumerate2.mjs`, BigInt and exact arithmetic only (no floating point in any reported value).
  Write it in the folder this brief is placed in; it will be copied unchanged into the record. You can start from
  your own `enumerate.mjs`; that file stays filed as it is and is not edited.
- It runs as `node enumerate2.mjs` with no arguments, one thread, and prints one JSON object to standard output.
  Every quantity of part C sits under the key `box`, keyed by its item number (`C1` ... `C15`); every named entry of
  part D under the key `entries`, keyed `D1` ... `D12`; anything else you choose to compute under `extras`.
- Numbers: every reported number is exact, written as `{"re": [a, b, c, d], "im": [a, b, c, d]}`, each coordinate a
  rational string `"p/q"` (or `"p"`), the four coordinates over `1, sqrt 2, sqrt 3, sqrt 6`. Integers can be plain.
- A matrix is reported as the list of its nonzero entries `[row, column, number]`, rows and columns written as in
  part B. "HS^2" is the exact sum of `|entry|^2` of a matrix (a number of the field).
- Keep every use of the sign of a permutation in one function named `permSign`, so the runner can make copies of the
  program with that one function changed.
- Run it three times: as written; with `ORDER=reversed` (every loop over occupants, modes, permutations, inputs and
  pivots reversed); and under a second Node major version if one is installed (say so if none is). The three
  outputs must be byte-equal. Stop any run that passes one hour.
- Then write `RETURN2.md` beside the program: what you built, how each item of part C was computed, the three runs'
  SHA-256 and one full output, and anything still ambiguous and how you read it (report both readings where you can).

Do not read anything in the repository: not the Lean files, not the stake, not any other script, log or record. You
have section 8 (below) and this brief.

## B. Conventions (how to write the objects of section 8, so that named entries mean one thing)

- A mode of the walk's cell is `(site, spin)`, site 0, 1, 2, spin 0, 1; its index is `2 site + spin`. "One site
  forward" is site `s` to `s + 1 mod 3`; "one site back" is `s` to `s + 2 mod 3`. At the fine cell (one site) a
  mode is the spin, 0 or 1 (one word), and there is no travel.
- A labelled ket of N occupants is `|m_0, m_1, ..., m_{N-1}>`, occupant 0 first. A sector projector `P` (plus or
  minus) is the average of section 8, a matrix on these kets; `P rho P` is the projection of an operator.
- `R` is a linear map on operators of the set's modes (readers traced). It is applied to any matrix, Hermitian or
  not: for a kept beat with Kraus form `K = (beat) (readers at 0)`, `R(rho) = tr_readers (K rho K^dagger)`, and the
  entry `<f'| R(rho) |g'>` is the `(f', g')` entry of that matrix. The fresh channel is section 8's: one frame with
  readers at 0, trace, three times, as a linear map.
- A reader record is the matrix on reader bits `b, b'` with entry `sum over f' of (K rho K^dagger)((f', b), (f', b'))`.
  Bits are written `b_0 b_1 b_2`, position `i` holding the bit of walker `i` (per walker) or of site `i` (per site);
  `|100>` has `b_0 = 1`.
- The lone walker carried is section 8's, on `R` only (all readers traced).
- `n` is section 8's 2 x 2 matrix with rows `(1/sqrt 3, sqrt(2/3))` and `(sqrt(2/3), -1/sqrt 3)` on the spin.
- The four read operators on the walk's cell are section 8's: `spin`, `walkOn`, `walkAll`, `siteDegenerate`.
- The turns, each given as `(cos theta, sin theta)`:
  - `T1 = (4/5, 3/5)`: cos theta = 4/5, sin theta = 3/5 (NOT the `(3/5, 4/5)` of your first program);
  - `T2 = (12/13, 5/13)`;
  - `T0 = (1, 0)`, theta = 0;
  - `TX = (3/5, 4/5)`, kept as an extra wherever T1 is computed (report it under `extras`, same keys).

## C. THE BOX (each item a quantity to compute and report; no expected value is given for any)

C1. **Index sizes and sector ranks, every row.** Cells: the fine cell (1 site) and the walk's cell (3 sites).
Occupants and words: one word with N = 1, 2, 3 at both cells; at the fine cell only, two words with N = 2 (one
occupant each), words 2 + 1 with N = 3, and three words with N = 3 (one occupant each). Reader columns: "none" (the
labelled index of modes only); "site" (the labelled index of modes, times one bit per site of the cell, the site bits
not moved by relabelling); "walker" (each occupant's mode with its own bit appended, the bit moved with the
occupant). For each row and column report: the labelled size, the rank of the plus projector, the rank of the minus
projector.

C2. **Reading (b) sizes**: for one word, both cells, N = 1, 2, 3, the number of index points of section 8's reading
(b) index (a set of N distinct modes, each with its own free bit).

C3. **The rank method, for every rank of C1**: with `G` the relabelling group of the row (part E, point 4) and
`Q = |G| P` an integer matrix, report (i) whether `Q Q = |G| Q` holds exactly entry by entry, (ii) `trace Q / |G|`,
(iii) the rank of `Q` by sparse Gaussian elimination over GF(p) for `p = 2^31 - 1` and for `p = 10^9 + 7` (these two
primes, not others), and (iv) whether (ii) and both of (iii) agree.

C4. **The antisymmetrizer on repeated modes**: for N = 2 and N = 3, one word, both cells, columns "none" and
"walker": for every labelled index point `f` with two labels on the same carried mode (mode and, for "walker", bit),
the number of nonzero entries of `P_minus |f>`; report the list and its maximum.

C5. **Commutators with relabelling that hold no label**: for N = 2 and N = 3, every permutation `pi` (swaps listed
separately), report the number of nonzero entries and the HS^2 of `[relabelling(pi), X]` for each `X` below:
  - the frame read (section 8's per-walker read on modes and walker bits; the per-site read on modes and site bits,
    the relabelling acting on the labels only), still regime at the fine cell with `A = sigma_z` and `A = sigma_x`,
    and on the walk's cell with each of the four read operators, at T1 and T2;
  - the one-body pair encounter `sum over i != j of s_i s_j` (`s_i`: one 2 x 2 matrix `s` on occupant `i`'s spin,
    identity elsewhere), fine cell, `s = sigma_z` and `s = sigma_x`;
  - the two-body pair encounter `sum over ordered i != j of W_ij` (`W_ij`: one 4 x 4 matrix `W` on the spins of
    occupants `i`, `j`, in that order, identity elsewhere), fine cell, `W = sigma_z (x) sigma_x`.

C6. **Commutators with the swap of labels 0 and 1, for operators that depend on the label**, fine cell, one word
(modes 0, 1): report the number of nonzero entries and the HS^2 of `[relabelling(swap 0 1), Y]` for
  - (label read) N = 2: the frame read with occupant `i` read by its own `A_i`, `A_0 = sigma_z`, `A_1 = sigma_x`, on
    modes and walker bits, at T1 and T2;
  - (label charge) N = 2: the diagonal operator with entry `q_0 f(0) + q_1 f(1)` at `|f(0), f(1)>` (modes valued 0,
    1), `q = (1, 2)`;
  - (label pair) N = 3: `sum over ordered i != j of W_ij` with a matrix that depends on the pair's labels:
    `W_01 = sigma_z (x) 1`, and `W_ij = 0` for every other ordered pair.

C7. **The sectors over the beat**: for both sectors, report the number of nonzero entries and the HS^2 of
`P T (1 - P)`, `T` the beat (three frames, on modes and readers), per walker and per site (the per-site `P` acting on
the labels only): still regime at the fine cell, N = 2, 3, `A = sigma_z` and `sigma_x`; walk's cell, N = 2, 3, each of
the four read operators; at T1 and T2.

C8. **The still regime, whole channels**: fine cell, one word, no travel, N = 1, 2, 3; per walker and per site (one
site reader shared by all occupants); `A = sigma_z` and `A = sigma_x`; at T1, T2 and T0: the kept map and the fresh
map, each applied to every matrix unit `|f><g|` of the labelled kets, every nonzero output entry reported. Then, for
each sector in which the projector is nonzero, report whether kept equals fresh on every operator `P rho P`, and if
not, the first matrix unit (in the order of part B's indices, `f` then `g`, lexicographic) on which `P(.)P` differs,
with its HS^2.

C9. **The walk regime at N = 1, whole channels**: per walker and per site, each of the four read operators, at T1,
T2 and T0: the kept map and the fresh map applied to each of the 36 matrix units `|m><m'|`, every nonzero output entry
reported.

C10. **The walk regime at N = 2 and N = 3, on whole sectors**: for each N, sector, read operator, placement and turn
(T1, T2, T0), report whether each of these holds on every operator `rho = P rho P` of the sector: (i) kept equals
fresh; (ii) kept equals the lone walker carried (per walker: the lone walker with its own bit; per site: with three
site readers of its own); (iii) kept leaves `rho` unchanged. For each that fails, report the first input `P |f><g| P`
(lexicographic in the index tuples of `f`, then `g`) on which it fails, and the HS^2 of the difference there.

C11. **A named input at N = 2**: for each sector, `rho_2 = P |(0,0),(1,0)><(0,1),(1,1)| P`. Report whether
`P rho_2 P = rho_2`; then at T1 and T2, for each read operator, every nonzero entry of: kept per site, lone carried
per site, kept per walker, fresh per walker, fresh per site.

C12. **Parity witnesses at N = 3, walk's cell, both sectors.** A pattern `s` is a function from the three labels to
`{+1, -1}` (eight patterns; four with an even number of `-1`, four with an odd number). For a pattern, `X_s` is
built in each of three families:
  - family E (section 8 as written; for the two-valued read operators `spin`, `walkAll`, `siteDegenerate`):
    `X_s = E(s_0) (x) E(s_1) (x) E(s_2)`, `E(+-1) = (1 +- A)/2` on the 6 modes;
  - family Z (occupant `i` at site `i`): `X_s = product over i of (|site i><site i| (x) S(s_i))` on occupant `i`,
    `S(+1) = |spin 0><spin 0|`, `S(-1) = |spin 1><spin 1|`;
  - family N (occupant `i` at site `i`): the same with `S(+-1) = (1 +- n)/2`.
  The pattern state is `P X_s P` normalized to trace one; report the trace of each `P X_s P` before normalizing (if
  it is 0, say so and leave that pattern out). The even state is the average, with equal weights, of the even
  patterns' states; the odd state likewise. Build families Z and N for each of the four read operators' runs (the
  witness does not depend on the read; the beat does), family E for its three. For each family and sector report:
  (a) the trace of the even and of the odd state; (b) whether `P rho P = rho` for each; (c) for `k = 0, 1, 2`, the pair
  marginal of each state itself, before any beat (section 8: occupant `k`'s mode summed out, the other two in order),
  every nonzero entry, and whether the even state's equals the odd state's; (d) for each read operator it is run
  with, per walker and per site, at T1, T2 and T0: the full reader record (all 64 entries, zeros included) of the
  even and of the odd state after the kept beat, and the HS^2 of their difference.

C13. **The site-degenerate read on further states**: per walker and per site, N = 1, 2, 3, at T1 and T2: (i) whether
the kept beat leaves every operator `rho = P rho P` of each sector unchanged on `R` (as C10 (iii); at N = 1 from C9);
(ii) the full reader record after the kept beat for at least these trace-one states: the normalized
`P |f><f| P` for `f = ((0,0),(0,1),(1,0))` and for `f = ((0,0),(1,0),(2,0))`, both sectors (report a zero
projection as zero), and every state of C12 run with `siteDegenerate`; and whether all these records are equal.

C14. **The same at theta = 0**: every quantity of C8 to C13 that names T0 is reported at T0 (no extra work beyond
those items; listed so the control is not missed).

C15. **Per walker against the lone walker, everywhere it is defined**: for N = 2, 3, each sector, each of the four
read operators, at T1 and T2: whether the kept per-walker map equals the lone walker carried on every operator of the
sector (this is C10 (ii) per walker; listed on its own because it is reported per read operator in one place).

## D. Named entries to print (each is also inside an item of part C; print each under its own key, at T1, and
at T2 and TX under `extras`)

Write `R(rho)[f', g']` for the entry `<f'| R(rho) |g'>`, and `rec[b, b']` for a reader record's entry. Modes are
`(site, spin)`; N = 1 unless said.

| key | placement | read operator | input `rho` | entry | maps to report |
|---|---|---|---|---|---|
| D1 | walker | spin | `|(0,0)><(0,1)|` | `[(0,0), (0,1)]` | kept, fresh |
| D2 | site | siteDegenerate | `|(0,0)><(1,0)|` | `[(0,0), (1,0)]` | kept, fresh |
| D3 | walker | siteDegenerate | `|(0,0)><(1,0)|` | `[(0,0), (1,0)]` | kept, fresh |
| D4 | walker | walkOn | `|(1,0)><(2,0)|` | `[(1,0), (1,1)]` | kept, fresh |
| D5 | walker | walkAll | `|(1,0)><(2,0)|` | `[(0,0), (0,0)]` | kept, fresh |
| D6 | site | spin | `|(0,0)><(0,1)|` | `[(0,0), (0,1)]` | kept, fresh |
| D7 | site | walkOn | `|(1,0)><(2,0)|` | `[(1,0), (1,1)]` | kept, fresh |
| D8 | site | walkAll | `|(1,0)><(2,0)|` | `[(0,0), (0,0)]` | kept, fresh |
| D9 | site, N = 2, each sector | spin | `rho_2` of C11 | `[((0,0),(1,0)), ((0,1),(1,1))]` | kept, lone carried |
| D10 | site, N = 2, each sector | walkOn | `rho_2` of C11 | `[((0,0),(1,0)), ((0,0),(1,1))]` | kept, lone carried |
| D11 | site, N = 2, each sector | walkAll | `rho_2` of C11 | `[((0,0),(0,0)), ((0,0),(0,0))]` | kept, lone carried |
| D12 | walker and site, N = 3, each sector | each of the four | the even and the odd state of C12, families Z and N (and E where built) | `rec[000, 100]` and `rec[000, 111]` | the record after the kept beat |

## E. The points your first return found ambiguous, ruled

1. **The turn was not given.** Ruled by part B: T1 = `(4/5, 3/5)` and T2 = `(12/13, 5/13)` are the turns the stake
   names for this instrument, and theta = 0 (T0) is its control; your `(3/5, 4/5)` is kept as the extra TX; `pi/2`
   can stay under `extras`.
2. **Which quantities to report was not specified.** Ruled by part C (the box) and part D (the named entries). Other
   quantities you choose go under `extras`.
3. **The parity witnesses.** Section 8 says: "the uniform mixtures, in a sector, of the symmetrized patterns of three
   eigenvalues with an even number of -1, and of those with an odd number". Its index is "functions from N labels to
   carried modes", so a pattern of three eigenvalues is a function from the three labels to the eigenvalues: eight
   patterns, four of each parity, each pattern counted once (not the distinct multisets your first program used, and
   not ordered tuples weighted by how many reorderings a multiset has: each of the eight is one pattern). "Uniform
   mixture" is a mixture of states, so each symmetrized pattern is normalized to trace one and the patterns are given
   equal weights (C12). What section 8 does NOT settle: where the three occupants sit. Report the three families of
   C12 (E: no site fixed; Z and N: occupant `i` at site `i`). Your distinct-multiset states can stay under `extras`.
4. **Multi-word rows and the relabelling group.** Section 8 says: "occupants of word 1 take the first labels, word 2
   the next, and so on", and the stake's table counts the multi-word rows "with the labels assigned to the words in a
   fixed order". So the index of a multi-word row is the functions whose label `i` carries a mode of its fixed word,
   and the relabellings that act on that index are the permutations keeping each label in its word's block (the Young
   subgroup); the projectors average over those. This is the reading you took; it is settled. Dynamics are asked for
   one word only.
5. **The per-site lone walker's reader record, folded by XOR.** Section 8 defines the lone walker carried as "apply
   that map to each occupant separately, each with readers of its own, and trace all readers": it lives on `R` only,
   and no reader record of the lone walker is defined. Settled: report the lone walker on `R` (C10, C11, C15); the
   folded record is not a quantity of the stake and can stay under `extras`, marked as yours.
6. **The seed state you added.** Section 8 names no seed state. Settled: it is not a quantity of the stake; the box
   names its own inputs (C8 to C13). Your seed can stay under `extras`.

Two further points from your return, for clarity: the reader record is reported in full (C12 (d), all 64 entries),
not as its diagonal and a hash; and the per-site read uses the site an occupant is at after the travel (section 8),
as you read it.

---

## 8. The second instrument, made separately: the definitions in words

Its author receives this section and nothing else of the stake: no count, no Lean.

- Labelled index: functions from N labels to carried modes. A carried mode is (site, spin, word), with a reader bit
  appended per walker. Relabelling by a permutation `π` sends `f` to `f ∘ π⁻¹`. The plus projector is the average of
  the relabelling matrices; the minus projector is the average weighted by the sign of `π`.
- Reading (b) index: a set of N distinct (site, spin, word) modes, each with its own free bit.
- Per-walker read of occupant `i`: on occupant `i`'s mode and bit, `1 − (1 − cos θ) A² ⊗ 1 − i sin θ A ⊗ σ_x`, where
  `σ_x` flips the bit; identity on the other occupants. A frame's read is the product over occupants in label order
  0, 1, ..., N−1 (the factors commute).
- Per-site read of occupant `i`: the same, with the bit being the reader of occupant `i`'s site; site readers do not
  move under relabelling.
- Travel: a permutation of (site, spin, word) applied to every occupant; reader bits untouched. Frame = travel, then
  read. Beat = three frames.
- R: readers start at bit 0, the beat acts, readers are traced out. Fresh channel: one frame with readers at 0, trace,
  repeat three times.
- Multi-word labelled entries: occupants of word 1 take the first labels, word 2 the next, and so on.
- The walk regime: three sites in a ring and two spins (6 modes). The travel moves spin 0 one site forward and spin
  1 one site back, around the ring, every frame, before the read. Per site there are three site readers, one a site;
  an occupant reads the reader of the site it is at after the travel.
- Read operators on the walk's cell (mend 3), one matrix `A` on (site, spin) used for every occupant, spin 0 being
  the forward mover: (spin) `A` = +1 on spin 0, -1 on spin 1, diagonal; (walkOn) `A` acts only between modes at site
  0, where it is the 2 x 2 matrix with rows `(1/sqrt 3, sqrt(2/3))` and `(sqrt(2/3), -1/sqrt 3)` on the spin, and is 0
  elsewhere; (walkAll) the same 2 x 2 matrix on the spin at every site, no coupling between sites; (site-degenerate)
  diagonal, +1 at site 0 and -1 at sites 1 and 2, both spins.
- The lone walker carried (mend 3): run the beat for one occupant alone (per walker with its bit, per site with its
  three site readers), as a map from its start mode to its mode and readers; for N occupants apply that map to each
  occupant separately, each with readers of its own, and trace all readers.
- Pair marginal of a three-occupant state: sum out one occupant's mode of the state before the beat; the other two
  keep their order. Reader record: sum out every mode, keep the readers' bits (per walker the three walkers' bits;
  per site the three sites' bits).
- Parity witnesses (to be built and reported, not compared with a forecast): for a two-valued `A`, the uniform
  mixtures, in a sector, of the symmetrized patterns of three eigenvalues with an even number of `-1`, and of those
  with an odd number.

The largest matrix side is `12^3 = 1,728` (walk's cell, one word, per walker, N = 3). Every matrix is kept sparse;
ranks are read exactly from idempotence and the trace and checked by sparse elimination over two primes. A run that
passes one hour is stopped.
