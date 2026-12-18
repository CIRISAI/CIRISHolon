Findings (the staked point, programs and the 4-grid group were not evaluated).

1. **SHOULD FIX. Product order is ambiguous, and it decides A against D.** The stake says "the product of the frames picked, in order" and "the inverses of those two in the same order".
   - Read left to right (first instruction leftmost), `AND = [y^-1 P y][x y^-1 Q y x^-1][y^-1 P^-1 y][x y^-1 Q^-1 y x^-1]`. This gives `a b a^-1 b^-1 = c`, as claimed.
   - If someone codes the product right to left, the block order reverses and the conjugators flip, so the AND no longer returns `c`. The bare commutator alone would come out as `b^-1 a^-1 b a = (ba)^2 = c^-1`. I checked this at phi = 0.37 (check 2 below).
   - Change to: "The value is the matrix product written left to right, the first instruction leftmost. AND(P,Q) is the four-block product `[y^-1 P y][x y^-1 Q y x^-1][y^-1 P^-1 y][x y^-1 Q^-1 y x^-1]`, in that order."
   - Also state that a conditional instruction `(f0, f1, bit)` is inverted as `(f0^-1, f1^-1, bit)`.

2. **SHOULD FIX. NOT needs a property the triple does not give.** `NOT(P) = a P c^-1 a^-1` needs `a c a^-1 = c^-1`.
   - The triple definition and P1 never state this, and the prediction paragraph does not derive it.
   - At the staked point it holds: `a = -i s1` anticommutes with `c = i s3`, and `c^2 = -1`. Only P2 would catch a failure.
   - Add to "The prediction": "`c^2 = -1` and `a c a^-1 = -c = c^-1`, which NOT uses." Add the same equality to P1, or say it is checked in P2 only.

3. **NOTE. The hand algebra in "The prediction" is correct against `frame_matrix`.**
   - `A = exp(-i k1 s1/2)` and `B = [[cb,-sb],[sb,cb]] = exp(-i k2 s2/2)`, and `C` carries the full angle. I read these off the source.
   - Because `A` and `B` each appear twice in `U = ABCBA`, `U(k) = A^2` when `B = C = 1`. So m1 = 8 gives `k1 = pi/2` and `a = exp(-i pi/2 s1) = -i s1`. The half-angle does not spoil it.
   - m = (0,0,2) gives `C = exp(-i pi/8 s3)`, a rotation of 45 degrees about z. So `b = -i(s1+s2)/sqrt2`.
   - m = (0,4,0) gives `B^2 = exp(-i pi/4 s2)`. Then `y s1 y^-1 = -s3` and `y a y^-1 = i s3`.
   - Also `a b = -(1 + i s3)/sqrt2`, and `a^-1 b^-1 = ab`, so `c = (ab)^2 = i s3`. All consistent.
   - The plant also holds. `x` at m = (0,0,4) gives `b = -i s2` and `c = (ab)^2 = -1`. Then `c = y a y^-1` is false, so P1 fails. In the depth-1 program, input 11 gives AND = -1 and NOT gives `-c`, which is neither `c` nor `1`, so P2 fails.

4. **NOTE. The count `N(d) = 6*4^d - 5` is right.**
   - `AND = 2|P| + 2|Q| + 12` and `NAND = AND + 3`, so `N(d) = 4 N(d-1) + 15` with `N(0) = 1`. This reproduces 19, 91, 379, 1531, 6139 and the closed form.
   - Every fixed frame is a 32-grid frame, because `U(-k) = U(k)^-1` and `U` is invariant under `k1 or k2 -> +2pi` (the half-angle factors appear twice):
     - `a`: (8,0,0)
     - `a^-1`: (24,0,0)
     - `x`: (0,0,2)
     - `x^-1`: (0,0,30)
     - `y`: (0,4,0)
     - `y^-1`: (0,28,0)
     - `c`: (0,0,24), since `i s3 = exp(-i(3pi/2) s3)`
     - `c^-1`: (0,0,8)
     - `1`: (0,0,0)
   - Name these modes in the stake, in particular `c` at (0,0,24).
   - Bit-to-leaf order is unstated. Add: "leaf `i` reads bit `i` (value `(input >> i) & 1`), leaves numbered left to right. The formula is evaluated with the same mapping." Also say "standard SplitMix64 (increment `0x9E3779B97F4A7C15`), the seed used as initial state, the first 2^20 outputs, taken low 32 bits".
   - Say the all-zero and all-one inputs are additional to the 2^20 draws.

5. **SHOULD FIX. P3's first three clauses are theorems, so outcome E cannot honestly fire.**
   - Every 4-grid frame is a product of elements of the binary octahedral group 2O, so the generated group has order dividing 48.
     - For m in 0..3, `A = exp(-i m pi/4 s1)` and `B = exp(-i m pi/4 s2)` are eighth-turn elements of 2O.
     - `C = (-i s3)^m` lies in Q8.
   - 2O is solvable (Q8 < 2T < 2O). The derived series therefore ends at the trivial group.
   - "No triple in a solvable group" is valid:
     - `c = [a,b] lies in G'`, and `a` is conjugate to `c`, so `a` lies in `G'`; then `b` does too.
     - By induction `a` lies in `G^(k)` for every `k`.
     - So `a = 1` and `c = 1`, which contradicts `c != 1`.
     - The clause `c != -1` is redundant (`-1` is central, so `c = y a y^-1 = -1` forces `a = -1`, then `c = 1`). It is harmless.
   - So the 4-grid result is a consequence of the definitions. A failure can only mean a coding fault, not "the coarse grid already closes the loop".
   - Reword E as "an instrument fault on the control: print the order, series and triple". Or move P3's order and series clauses to gates, keeping only the exhaustive search as the control.
   - Add one sentence: "P3 is forced by `2O` being solvable; it checks the instrument, and the content of the control is that coarse frames cannot close the loop."

6. **SHOULD FIX. The same triple exists on the 16-grid, so 32 is not needed.**
   - The identical algebra works with `a` at (4,0,0), `x` at (0,0,1) (`k3 = pi/8`) and `y` at (0,2,0).
   - So the "reported" 16-grid triple search will find at least one triple, and the stake already implies it.
   - Say so: "the smallest grid carrying the triple is the 16-grid". Do not present the 16-grid result as an unknown.
   - The stake says the 32-grid is "the record's lattice". Fine, but outcome A's wording should name 16.

7. **BLOCKING if the exact type does not reduce. Denominators and G3.**
   - A generic frame has denominator `2^4`. The program products have up to 6139 factors.
   - Without reducing common factors of 2 after each multiplication, numerators need about `4N` bits and overflow `i64` after roughly 15 factors. G3 would fire and the outcome would be B.
   - With reduction the denominators stay bounded by about `2^O(d)`, because prefix values are conjugates of `a`, `b` or `c` times open prefixes.
   - State: "after each product the common power of two is divided out (normal form)". Then "largest denominator exponent met" is meaningful, and G3 can only fire from a genuine fault.

8. **SHOULD FIX. Outcome precedence and F.**
   - C and F can both hold (the plant passes while P1 fails). B, C, D and E overlap in the same way if two things fail.
   - Add: "Outcomes are tested in the order B, C, D, E, F, and the first that applies is the outcome."
   - Say what "plant fails P2" means: "the depth-1 planted program returns something other than `c` or `1` on some input; predicted: input 11 returns `-c`".
   - Outcome A is otherwise exclusive and exhaustive.
   - A cannot fire while the algebra is wrong, but it can fire while the stated claim is only partly tested:
     - P2 checks complete NAND trees on distinct inputs, and d = 5 only on a sample.
     - "Every NAND tree of depth d" is the induction from items 1 and 2, not a finite run.
     - Change the A text to "every complete NAND tree of depth d on distinct inputs, d <= 4 exhaustively, d = 5 by sample".

9. **SHOULD FIX. Wording in "What outcome A would and would not say".**
   - **Classes.** NC1 inside P, and an iterated 2x2 product in P (indeed in L for linear groups), are both right.
   - **"Far less" for solvable groups.** This is vague. The fair statement is Barrington–Thérien 1988: programs over solvable groups give ACC0-type classes. Write "within ACC0".
   - **"Counting".** "Non-commutation lifts them from counting" should read "from modular counting".
   - **NC1.** The test uses complete NAND trees on distinct inputs only. Repeated inputs, rebalancing to logarithmic depth (Spira, Brent) and negated leaves are standard but untested. Say "by the standard reduction", not "exactly what log-depth formulas compute".
   - **Prior work.**
     - Barrington 1989 is correct.
     - Ablayev–Moore–Pollett (ICALP 2002, quant-ph/0201139) as I recall: exact width-2 quantum programs for NC1. Their group is, I believe, the binary icosahedral one, which is finite and non-solvable. That matches your "in place of" clause.
     - Add that the new fact is an infinite group generated by a 16-grid-level set of frames. Say nothing in the finding is specific to the walk beyond containing this triple, since any set of SU(2) frames with a triple does the same.
   - **The walk alone.** "Powers of one frame, and those commute" is correct.
   - **Date.** The stake says "Written 2026-12-05"; the session date is 2026-12-04.

10. **SHOULD FIX. Feasibility of P2 as written.**
    - d = 4: 65,536 inputs times 1,531 instructions is 1.0e8 frame multiplications.
    - d = 5: 2^20 inputs times 6,139 instructions is 6.4e9.
    - A dense 2x2 product over `Z[zeta64]` (degree 32, `x^32 + 1`) is 8 ring multiplications of about 1,024 multiply-adds each, so about 1e4 checked ops. That gives about 1e12 for d = 4 and about 6e13 for d = 5.
    - If the fixed frames are sparse (monomials for `a`, `x`, `c`, 2 terms for `sqrt2`) and the code exploits it, a step is about 1e2 ops. That gives about 1e10 for d = 4 and about 6e11 for d = 5.
    - Without sparse multiplication the d = 5 sample is out of proportion to the evidence it adds.
    - Recommend this change. Keep d = 1..4 exhaustive if the multiplier is monomial-aware. Otherwise cut d = 4 to all-zero, all-one and 2^12 draws. Cut d = 5 to all-zero, all-one and 2^12 to 2^14 draws.
    - Say that exact elements are stored with the fixed frames as sparse terms.
    - The result is determined by the induction in items 1 and 2, so a smaller sample loses little. A correct algebra passes at any sample size.

## Numerical checks run

All in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/review-barr/t.py` (NumPy, a few milliseconds).

- Half-turns `a = -i s1` and `b = -i(cos(phi) s1 + sin(phi) s2)` at phi = 0.37, not 45 degrees.
  - `a b a^-1 b^-1 = cos(2 phi) + i sin(2 phi) s3` to 1e-16.
  - The reversed-order product `b^-1 a^-1 b a` equals `cos(2 phi) - i sin(2 phi) s3` to 1e-16. This is the c versus c^-1 convention risk in finding 1.
- `U(-k) U(k) = 1` and invariance under `k1, k2 -> +2pi`, at one random k from seed 1 (uniform in 0..6, off the grid). Residuals 6e-16.
- Recurrence `N(d) = 4 N(d-1) + 15` with `N(0) = 1`, reproducing `6*4^d - 5` for d = 1..5.

I ran no AND/NOT construction in A5 or any other group, and no numerical evaluation at the staked triple, the staked programs or the 4-grid group. The NOT check, the plant (item 3) and the 4-grid subgroup argument were done by hand algebra.
