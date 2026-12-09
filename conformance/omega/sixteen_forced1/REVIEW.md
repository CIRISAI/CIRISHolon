# SIXTEEN-FORCED-1 draft stake: blind review (2026-12-07)

<!-- Recovered 2026-12-09 from the session transcript of subagent a56ed4f2f00b951e4 (session 4066a70d), its final report at 2026-12-07T22:46:41Z; reviewed draft: conformance/omega/sixteen_forced1/draft_stake_before_review.md; scratch script review137/c.mjs lost. Text verbatim. -->

The stake is not ready to freeze. FORCED is guaranteed by arithmetic before anything is run, so the test cannot show that the walk forces the reading. I checked the bit convention by hand and enumerated every tier in a scratch script, `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review137/c.mjs`.

**Bit convention (Q1):** correct. With bit `x` standing for sign `2x-1`, `Q = w1 + |s|/3 - 1`, and even parity is XOR = 1 because five is odd. Three words worked by hand:
- `n=000, b=0` gives `(T3,Y) = (-1/2,-1/2)`, the lepton doublet.
- `n=111, b=1` gives `(0,1)`, the e^c.
- `n=100, b=0` gives `(0,-2/3)`, the u^c.

## Must-fix

**M1. P2 alone decides the result (Q2).** With `s=n` and `w1=b` fixed, every candidate `w2` gives 16 distinct words, so P1 never fails. The results by tier:
- **T-INV:** 1 of 256 passes, and P2 alone already picks it.
- **T-ORD:** 1 passes.
- **T-ALL:** 1 of 65,536 passes, and P2 alone picks it there too.

So any reading of `w2`, walk-derived or not, ends at the same single answer; FEW and NOT-FORCED cannot happen. What remains is `e = n1 XOR n2 XOR n3`, which GENERATIONS1 N1 already shows.
- Change: "FORCED says: given those, the walk's invariants admit one reading."
- To: "Given `s=n` and `w1=b`, P2 fixes `w2` uniquely among all 2^16 functions (an arithmetic fact, printed as gate G-UNIQ). The walk's part is that the unique `w2` is `NOT(b XOR e)`, with `e` the quasi-energy, and so needs no label beyond N1." Then either drop the FORCED/FEW branches or replace them with a test that can fail. For example: among named walk observables (`e`, `chi`, `n1`, `n3`, the `G_chi` and `G_{chi,eps}` orbit labels), how many make `NOT(b XOR label)` pass?

**M2. The T-ORD count is wrong, which would turn G-COUNT red.** `chi = sign cos q2` is just the bit `n2`. The labels `(b, |n|, chi)` take only 12 distinct values, so T-ORD has 2^12 = 4,096 functions, not 65,536.
- Change: "`2^16 = 65,536` functions (a function on the 16 states' label triples)."
- To: "`2^12 = 4,096` functions (12 distinct triples; `chi` is the bit `n2`)." Make the same edit in G-COUNT.

**M3. The conjugation clause cannot be applied (Q3).** In T-INV, `w1 = b` is fixed, so `w1 -> NOT w1` is not a reading in the tier. Flipping `w2` alone gives K2, which fails. Flipping all five signs turns even parity into odd and maps the 16 to its conjugate, a different `(T3, Y)` multiset. So the symmetry sends passing readings to failing ones.
- Change: "up to the symmetry that exchanges ... printed);"
- To: "(no symmetry quotient);". Remove "or that conjugation" from the T-ID clause too.

## Should-fix

**S1. The new code must not reuse the old bit convention.** In `frame_sixteen.rs`, `bits>>i&1==1` means sign `-1`, the opposite of the stake. Under the code's convention the passing rule is `w2 = b XOR e`, which is K2. Add: "`sixteen_forced.rs` encodes bit 1 as sign +1; G-TABLE prints the hypothesis's words in signs."

**S2. In T-ID, P4 does all the work (Q4).** P4 is well posed. It removes every complement pattern and `w1 = NOT b`, because a complement changes `|s|` at `n=000`, so 6 × 256 readings remain and 6 pass. Without P4, all 96 identifications (6 × 8 × 2) pass with some `w2`: P2 and P3 do not test the colour identification at all. P4 adds nothing in the other tiers, since it holds by construction there. Add: "T-ID is also reported without P4 (expected: every identification passes); the identification rests on P4, i.e. on S1."

**S3. Plants (Q5).** All three can fail and do fail P2. K1 and K2 pass P3, so "P2 or P3" is the right wording. K3 also fails P3. K3's role is consistent: since T-ALL has a unique pass, it cannot become a candidate. Change "it is a candidate, not a plant, if it passes" to "expected to fail P2 (T-ALL admits one function)".

**S4. Gates and arithmetic (Q6).** Add G-UNIQ: P2-only pass counts per tier, printed (expected 1, 1, 1). The arithmetic is exact: `6·T3 = 3(w1-w2)/2` is always an integer, and the `Y^3` sum is exact in 216ths. Change the Prediction to: "FORCED is certain by M1; the content is the identification of the parity with the quasi-energy."