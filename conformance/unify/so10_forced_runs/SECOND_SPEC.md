# SO10-FORCED-1, the second instrument: what to compute (no results on this sheet)

Written 2026-12-19 by the CIRISHolon forward study (A12, step 4, mend) for the author of
`conformance/unify/so10_forced_runs/second.mjs`. Unreviewed. This sheet holds definitions only. It
gives no count, no dimension and no expected value. The author works from this sheet alone.

## What you may not read

Do not open any of these, in any branch or worktree:

- `conformance/unify/SO10_FORCED_STAKE.md` and every other file in `conformance/unify/` except this one;
- `lean/` (every file);
- `study/forward/` (every file), including `words.so10.forced/enum/`, `SOUNDNESS.tsv` and `soundness.mjs`;
- `CLAUDE.md`, `STEELMAN.md`, `study/forward/STEELMAN_EVALUATION.md`, `CHANCE_LEDGER.md`, `papers/`;
- `conformance/omega/SIXTEEN_FORCED1_*`, `conformance/omega/FRAME_SIXTEEN1_*`, `engine/crates/holon-unify/examples/sixteen_forced.rs`;
- any scratch folder of the forward study.

The instrument writes `opened.log` beside its output: every file path its author opened while
writing it, and every file it reads when run. A path from the list above in `opened.log` makes G5 red.

## Conventions

- A word is five bits `(b0, b1, b2, b3, b4)`. `sg(true) = +1`, `sg(false) = -1`.
- Bits `b0, b1, b2` are the step (colour) bits, `b3` the first weak bit, `b4` the second weak bit.
- A word is ALLOWED when `sg(b0) sg(b1) sg(b2) sg(b3) sg(b4) = +1`. The allowed words are "the sixteen".
- `stepCount(w) = b0 + b1 + b2` (true = 1). `stepSum(w) = sg(b0) + sg(b1) + sg(b2)`.
- `isospin4(w) = sg(b3) - sg(b4)` (four times T3). `hyper12(w) = 3 sg(b3) + 3 sg(b4) + 2 stepSum(w)` (twelve times Y).
- A state is four bits `(n0, n1, n2, beat)`. State number `i`, for `i` from 0 to 15, has `n0, n1, n2, beat` equal
  to bits 0, 1, 2, 3 of `i`. The "states in order" are states 0 to 15.
- The base word of state `s` with fifth bit `x` is `(n0, n1, n2, beat, x)`.
- The parity of a state is `n0 xor n1 xor n2`. The number of pis is `n0 + n1 + n2`.

## The quantities

**Readings.** A reading gives each of the 16 states (in order) a fifth bit. There are `2^16` readings. A reading's
sixteen words are the base words with those fifth bits.

**The four sums** of a list of words: `y1 = Σ Y`, `y3 = Σ Y^3`, `yd = Σ Y` over the words with `isospin4 ≠ 0`,
`yc = Σ Y` over the words with `stepCount` equal to 1 or 2, where `Y = hyper12(w)`. ANOMALY-FREE: all four are 0.

**Census and chirality.** The census of a list of words is the multiset of pairs `(isospin4(w), hyper12(w))`.
The negated census is the multiset of `(-isospin4(w), -hyper12(w))`. CHIRAL: census differs from negated census.
AFC: anomaly-free and chiral.

**The generation table** (the comparison, used only in the outputs named "compare"): the multiset
`(2,2)x3, (-2,2)x3, (0,-8)x3, (0,4)x3, (2,-6), (-2,-6), (0,12), (0,0)`.

Outputs, over the `2^16` readings of the base words:

1. the number of AFC readings, and each AFC reading written as its 16 bits;
2. the number of anomaly-free readings;
3. the number of distinct censuses; the number of censuses carried by exactly one reading; the largest number of
   readings carrying one census;
4. compare: the readings whose census is the generation table, and whose census is its negation;
5. for each of the 16 subsets of `{y1, y3, yd, yc}`, the number of chiral readings for which the sums in the subset are 0;
6. the code plants: with `Y = a0 sg(b0) + a1 sg(b1) + a2 sg(b2) + a3 sg(b3) + a4 sg(b4)` in place of `hyper12` everywhere
   (census, sums), and `isospin4` and the two predicates unchanged, the number of AFC readings for
   `a = (1,2,3,4,5)` and for `a = (0,0,0,3,3)`; check also that `a = (2,2,2,3,3)` gives `hyper12` on every word;
7. the reachable plant: let `F` be the reading that gives each state the fifth bit making its base word allowed.
   Let `F1` be `F` with state 1's bit set true. Output the number of readings with the census of `F1`, and how many
   of those are AFC.

**Rule classes.** Class BE: rules `r` from 0 to 15; state `s` gets bit number `2 beat + parity` of `r`. Class BN:
rules `r` from 0 to 255; state `s` gets bit number `4 beat + (number of pis)` of `r`. For each class output the number
of rules whose reading has the generation census, is anomaly-free, is AFC, and the number of distinct censuses.

**Prefix maps.** A prefix map sends the 16 states to the 16 four-bit prefixes, one to one; the word of state `s` with
fifth bit `x` is `(prefix(s), x)`. For (a) the 96 maps `prefix(s) = (n_{p(0)} xor c0, n_{p(1)} xor c1, n_{p(2)} xor c2, beat xor f)`
over every permutation `p` of `{0,1,2}`, every `c` in `{0,1}^3` and every `f` in `{0,1}`, and (b) 1,000 maps drawn uniformly
from all one-to-one maps with a seed you print, output for each map the number of generation readings, the number of AFC
readings, and whether every AFC reading is all-allowed or all-not-allowed.

**Affine prefix maps** (added 2026-12-19 at draft 3 of the stake; still definitions only). An affine prefix map is
`prefix(s) = A s + c` over GF(2), with `s` the state's four bits as a column `(n0, n1, n2, beat)`, `A` an invertible 4x4
matrix over GF(2) and `c` in `{0,1}^4`. A map is in the PARITY CLASS when `parity(prefix(s)) xor parity(s)` is the same
for all 16 states, where here `parity` of four bits is the xor of all four. With `charge6` and `readQ6` as in the next
paragraph (the charge of state `s` under a map is `charge6` of its prefix with any fifth bit), output: the number of affine
prefix maps; the number of them in the parity class; the number that match `readQ6` on every state, and how many of those
are in the parity class; the number that match its sum over every class (same beat, same number of pis), and how many of
those are in the parity class; and, for each map that matches on every state, its `A` and `c`.

**Charge under the 96 maps.** `charge6(w) = 3 sg(b3) + stepSum(w)`. For map (a) with parameters `(p, c, f)`, the
charge of state `s` is `charge6` of its word (fifth bit irrelevant). The reference is `readQ6(s) = 6 beat + 2 (n0+n1+n2) - 6`.
Output the number of maps that match `readQ6` on every state; that match its sum over every class (same beat, same number of
pis); and that match its sum over all 16 states.

**Whole five-bit assignments (WIDE).** Optional; if run, give the method and the wall time. (W1) Each of the five bits an
affine Boolean function of the four state bits (`2^25` assignments): the number whose sixteen words have the generation census;
of those, the number whose `charge6` matches `readQ6` on every state; the number that are AFC with sixteen distinct words; the
number that are AFC with any words. (W2) All sixteen-word subsets of the 32 words: the number whose census is the generation
table; the number that are AFC. Any exact method is allowed (a count by dynamic programming over the 32 words is enough); a
run longer than one hour is stopped and reported as not run.

## The group part

Build the Clifford algebra on 5 qubits, Jordan-Wigner: for `k = 0..4`, `G(2k) = Z⊗...⊗Z⊗X⊗I...` and `G(2k+1) =
Z⊗...⊗Z⊗Y⊗I...` with `k` factors of `Z` before. Qubit `k` in `|0>` is bit `b_k = true` (weight `+1/2`), `|1>` is
`b_k = false` (weight `-1/2`). The Cartan generator `H_k = (i/2) G(2k) G(2k+1)` must then have eigenvalue `+1/2` exactly
on basis states with `b_k = true`; check this. The chirality `Γ` is a complex multiple of the product `G(0) G(1) ... G(9)`, scaled so that `Γ^2 = 1`, with its sign
chosen so that `Γ = +1` on the basis word with all five bits true. Check, by matrix, that `Γ` is diagonal and is `+1`
exactly on the allowed basis words, and take that eigenspace. The 45 generators are `[G(a), G(b)]/4` for `a < b`, restricted to the sixteen; check that each maps the sixteen
into itself (no component on the other sixteen).

Labels on a word (functions of `b0, b1, b2, b3` only): K1 parity `b0 xor b1 xor b2`; K2 the triple `(b0, b1, b2)`;
K3 `b3`; K4 the pair `(b3, stepCount)`; K5 `b1`. Joints: K1+K3, K2+K3, K1+K5, K3+K5 (pairs of labels). For each
label and joint, output the dimension, by exact rank over the rationals (split complex entries into real and imaginary
parts), of the subspace of the span of the 45 generators whose matrix entries vanish between words of different label.

Root sets, as maps on weights (a root moves a weight by adding `±e_i ± e_j`, flipping bits `i` and `j`): SM: `e_i - e_j`
type (the two flipped bits move in opposite directions) with `i, j` both in `{0,1,2}`, or `{i, j} = {3, 4}`; SU5: all of the
`e_i - e_j` type; PS: both `i, j` in `{0,1,2}` or both in `{3,4}`, any type. For each label and joint, output whether every
root of each set keeps the label on every allowed word it moves. Also output, for K1, how many roots keep K1 and do not keep K2.

Controls: (c1) each `H_k` commutes with every label's diagonal projector, exactly; (c2) no generator leaves the sixteen;
(c3, expected nonzero) a root of SM type with `i, j` in `{0,1,2}` does not commute with K2's projectors.

Run it twice: states in order, and states in reversed order (all outputs must agree). Print every output as a line
`name<TAB>value`.
