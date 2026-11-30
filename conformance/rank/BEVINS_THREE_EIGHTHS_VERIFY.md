# Referee of Bevins's three-eighths stabilizer-rank construction

## Whose result this is

The construction, the dictionary, the identities and the proof are **Samuel Bevins's**: S. Bevins,
"A three-eighths upper bound on the stabilizer-rank exponent of face-center magic states",
arXiv:2610.17500 (v1, 12 Oct 2026, CC BY 4.0). It is not a Holon result, so no
CONVERGENT-FINDING credit applies. Holon's part is an independent exact check: the witnesses
were rebuilt from the paper's own text and verified in exact arithmetic, with no floating point
anywhere in a verdict. The paper states that its results emerged from AI-assisted research, with
verification code available on request; this check did not use that code.

Claim under test: for the face-type state `|T>`, `|T>^(x(4+8j))` is a sum of exactly `3*8^j`
distinct, nonzero stabilizer states, so `chi(|T>^m) <= 3*8^ceil((m-4)/8)` and `gamma_T <= 3/8`.

## Verdict

**REFEREED: CONFIRMED at m = 4, 10 and 12** (the finite identities as printed). m = 20 and
m = 28 are queued on the box (below) and will be appended when they run. The induction for all
`j` (Eq. 18) is the paper's proof; it is checked here only at the `j` that are run.

Evidence: `cargo test -p holon --test bevins` on the box, rc 0, 13 passed, 0 failed, 1 ignored
(the m = 20 dense test); the same tests in GitHub's `verify` workflow, run 46458974263 at commit
c494004, green (PR #80).

## What was rebuilt from what

| Object | Source in the paper | Where |
|---|---|---|
| Ring | `z = (1+i sqrt3)/2`, `z^2 = z-1`, `z^3 = -1` | `holon::bevins::Q24` |
| Dictionary `L(a), L(b), L(c)` | Eq. (5) | `letter_vec` |
| `f (x) f = kappa L(v)`, `kappa = (1+sqrt3)(1-i)`, `u2 = u0+u1`, `L` injective | Eq. (6) | `check_dictionary` |
| `v^2 = (1-z)aa - bb + z cc` | Eq. (7) | `paper_eq7` |
| fifteen-word `v^5` | Eq. (8) | `paper_eq8` |
| symmetry `S = tau,tau,tau,tau,tau^2` | Eqs. (9), (10) | `tau`, `apply_s` |
| six shared words, `alpha_w = z beta_w`, the Eq. (11) table | Section III | `glue` |
| twenty-four-word `v^6` | Table 1, and Appendix B's recipe | `paper_table1`, `glue` |
| substitution `E(a)=C, E(b)=(1-z)A, E(c)=-zB` | Eq. (16) | `subst_from`, `apply_e` |
| upstream's machine form, m = 10 | stabrank `qubit_T-m10-upper-15.json` (author listed as Bevins) | `conformance/rank/bevins/upstream_qubit_T-m10-upper-15.json` |

**The ring.** All amplitudes live in `Q(zeta_24) = Q(i, sqrt2, sqrt3)`, held as integer vectors
over `1, zeta, ..., zeta^7` (`Phi_24 = x^8 - x^4 + 1`) with one denominator, in lowest terms,
checked integer arithmetic (overflow refuses, never wraps). The paper's own data (`f`, `z`,
`kappa`, the Gaussian-integer dictionary) sit in `Z[zeta_12]`; `zeta_24` is needed because
stabrank's JSON writes coefficients against NORMALISED stabilizer states, which brings in
`1/sqrt(2^k)` and so `sqrt2` and `sqrt6`. Ring tests: `Phi_24(zeta) = 0`, `zeta^24 = 1`,
`z^2 = z - 1`, `z^3 = -1`, `z(1-z) = 1`, conjugation (`conj z = 1 - z`), the field norm,
exact inverses, and the sympy-string parser round trip on all 24 powers.

**Each term is a stabilizer state, by recognition.** Every term is expanded to its dense
`Z[i]` vector and passed to the engine's own recogniser `Stab::recognize_gi` (affine support,
one common scalar times `i^e` entries, exponents `l.y + 2Q(y) mod 4`); the count of terms it
accepts is in the table. Terms are then counted as distinct by their canonical `Stab` ray, and
as nonzero.

**The constant is stated, not fitted.** `|T>^(x2k) = (kappa/N)^k * sum_w c_w L(w)` with
`N = 6 + 2 sqrt3 = ||f||^2`, so that the compared target is the normalised `|T>^m`. For the
upstream JSON the constant is 1 (its coefficients multiply normalised states). Comparison is
amplitude by amplitude over all `2^m` entries in `Q(zeta_24)`.

**Convention.** Qubit `c` is bit `c`; the letter at position `p` sits on qubits `(2p, 2p+1)`,
pair index `2*q_{2p} + q_{2p+1}`. The targets are permutation symmetric, so a relabelling of
qubits cannot change a verdict.

## Results (m = 4, 10, 12)

| m | route | terms | distinct | recognised stabilizer | exact-equal |
|---|---|---|---|---|---|
| 4 | Eq. (7) words | 3 | 3 | 3 | yes |
| 10 | upstream JSON | 15 | 15 | 15 | yes |
| 10 | Eq. (8) words | 15 | 15 | 15 | yes |
| 12 | Appendix B recipe (S-glue of Eq. 8) | 24 | 24 | 24 | yes |
| 12 | Table 1 as printed | 24 | 24 | 24 | yes |

Timing and peak memory per row come from the release example run (queued, below); the debug
test run for all of the above took 0.18 s and the scheduler recorded 0.34 GB peak.

Further statements of the paper that were recomputed and held:

- the supports of Eq. (8) and its `S` image overlap in exactly 6 words; `alpha_w = z beta_w` on each; Eq. (11) as printed; 9 and 9 unmatched words; 24 words after gluing;
- `tau^3 = I`, and `S` maps Eq. (8) to a second fifteen-word identity for `v^5`;
- the glued sum rebuilt from Appendix B's recipe equals the printed Table 1 coefficient by coefficient; 8 words per first letter; the 24 suffixes are distinct;
- `A + C = U`, `B + C = zU`, `E(a) + E(b) = E(c)`, `E(v) = v^5` (Eqs. 15 to 17), coordinate by coordinate in `V^5`;
- `E` applied to Eq. (7) gives 24 words and `E` applied to the m = 12 witness gives 192 words, in each case with 0 collisions and 0 zero coefficients, and both satisfy the reduced identity `sum c_w w = v^k` in `V^k`.

## Ambiguities

None found. The one place a reader has latitude is Appendix B's recipe ("append `b` with an extra factor `z`"); it was applied as printed and reproduces Table 1 exactly, so there is one reading and it passes. No coefficient needed repair.

## Plants (each must be convicted)

Plants applied to the term list before the exact comparison: one coefficient altered (+1 on
term 0); one phase altered (`Q_01` flipped in the first term with `k >= 2`); one word/state
swapped (term 0 takes term 1's state); the target replaced by the H-type state
`(1, sqrt2 - 1)^(x m)`. Result: convicted in every case at m = 4, m = 10 (words and upstream
JSON) and m = 12 (test `plants_fail_at_m4_m10_m12`, passed), and the H-type target is not even
proportional to the sum. The per-plant first-failing amplitudes are printed by the example
(queued).

## What is verified and what is not

Verified: the finite identities at m = 4, 10, 12 as printed, and the reduced identities for the
recursion's first two applications. Not verified here: the induction for all `j` (the paper's
Eq. 18), the postselection step to arbitrary `m`, and any lower bound.

## Queued on the box, not yet run

`cargo run --release -p holon --example bevins_verify -- conformance/rank/bevins` (normal,
`--wait 86400`): the dense m = 20 check (192 terms, accumulator 2^20 x 128 B = 134 MB, so it
fits), the plants at m = 20, the m = 28 route (a dense accumulator would be 2^28 x 128 B =
34 GB, over the 2 GB bar, so it is not run dense: the reduced identity in `V^14` plus 600
sampled exact amplitudes), the timing and memory table, and the witness files for m = 12 and
m = 20 in upstream's schema. A non-dense verifier for m = 28 would need the reduced identity in
`V^14` together with the paper's `L` injectivity (Eq. 6), which is what the reduced check uses.

## Witness files

Owed until the example runs: `conformance/rank/bevins/qubit_T-m12-upper-24.json` and
`qubit_T-m20-upper-192.json`, with provenance naming Bevins as author of the construction and
Holon as verifier (m above 10 exceeds the board schema's maximum; noted in each file).
