# Brief for a second instrument (to be written by an agent that has not seen the Lean file or the rest of the stake)

What to write: one Node program, `enumerate.mjs`, using BigInt and exact rationals only (no floating point in any
compared value). Write it in this folder (beside this brief); it will be copied unchanged to
`conformance/unify/a9a_local_state/enumerate.mjs`. It must run as `node enumerate.mjs` with no arguments, use one
thread, and print one JSON object to standard output with every quantity it computes, named in plain words. Run it
three times: as written, with every loop over occupants, modes and permutations reversed (an environment variable
`ORDER=reversed`), and under a second Node major version if one is installed; all three outputs must be the same.
Stop any run that passes one hour. Then write `RETURN.md` here: what you built, how each quantity was computed, the
three runs' outputs (or their SHA-256 and one full copy), and anything in the definitions you found ambiguous and how
you read it.

Do not read anything in the repository: not the Lean files, not the stake, not other scripts. You are given only
the section below, which is section 8 of the stake, verbatim. It holds the definitions in words and no expected
values. Build each object it names and report what you compute; nothing you report is compared by you with any
forecast.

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
