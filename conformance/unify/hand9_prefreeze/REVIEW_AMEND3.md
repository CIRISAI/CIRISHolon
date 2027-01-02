FREEZE AFTER FIXES

Read: `HAND9_AMEND3.md` at `f1ba19f4c`, the specifications at `065ed5a78`, the code at `3a604d923`. No integral of forms 9, 10, 11 was computed or opened.

In findings 1 to 4 the committed programs already depart from the text. Line 189 ("each restated gate keeps its plant") is true only once they are fixed.

1. **MUST FIX. Item 10 brings back P-Z5a, which convicts nothing.** `HAND6_AMEND2.md` section 1 withdrew it. On the test layout at strength 1 the unplanted `|m0|` is already `1.2e-2` (F0), `1.3e-2` (F5), `1.0e-4` (F3), above the failing number `6.7e-6`, and bit `0x02` moves none of its five printed digits. A plant not caught is outcome 1. `gate_hand9_amend3.sh` leaves P-Z5a out, without text. Replace item 10 up to "**G-Z7 restated.**":
   > 10. **On the main line:** G-Z5 with P-Z5c (`HAND6_AMEND2.md` section 2), G-Z2 (iii) with P-Z2b, outcome 2's test with P-Z9, and G-Z6 reported (`HAND6_AMEND4.md`) with P-Z6, caught when the planted `delta_plus,0` reads `1e-4` above the unplanted one and the other five values do not move. **P-Z3:** `N'` taken on uniform boxes at `pi/8`, order 3; on the cones alone one node is `0.66` off. **On the test layout of item 7 at `lambda = 1`,** read by verdicts and differences alone: G-Z5's scalar clause with P-Z5b, and G-Z7 with P-Z7.

2. **MUST FIX. P-Z6's test misfires on a correct read.** `run_hand9_read.sh` line 52 wants the spread of `delta_plus` to move by `5e-5`, a bar in no text. On HAND-8's recorded F3 lines that test prints "P-Z6: NOT CAUGHT": axis 0 is the middle one and the spread stays `3.371e-3`. On `f = 9` the order of the axes is unread: where axis 0 is again the middle one, a correct read ends NOT-READ after its value is printed. `HAND6_AMEND4.md`'s criterion, a planted spread of at least `1e-4`, passes without the plant on F0, F3 and F5. Finding 1's text cures it; the script follows it.

3. **MUST FIX. G-W1's light clause has no case on `f = 9` either, and the program dropped it without text.** At `lambda = 0` the kept point misses the massless beat at 80 of 80 values (HAND-5's 20 points, 4 fields), by up to `2.64` against `1e-12`; F3 and F5 read `0`. `hand5_checks.rs` line 154 skips the clause and P-W4 on forms 9 to 11, citing item 12, which names the electron's clause alone. The harness runs neither at `f = 0`. In item 12 "Two" becomes "Three", "**G-W1's electron clause** is taken at" becomes "**G-W1, both clauses,** is taken at", and "The clause keeps its own bar," becomes:
   > The light clause keeps `1e-12` and P-W4. The electron's clause keeps its own bar,

4. **MUST FIX. G-K3's electron clause: "as staked" in the text, another bar in the program.** The stake says `1e-13` on the point. `hand9_gates.rs` line 258 reads `1.5e-13 (SA/hz + SB_j/(3 hp))`, citing item 8: `5` to `2,750` times the staked bar on F0 at `1`, `9` to `23,652` times on `f = 9` at `0.5`. The staked bar is below rounding: the same stencil in another order of operations moves the point by `1.6e-13` on F5 and `5.4e-13` on `f = 9` at `0.5`. P-K3's red comes from the mass (`0.758`) and light (`8.2`) clauses, so no plant convicts this one. Replace item 8's last sentence:
   > **G-K3's electron clause restated:** at 100 of HAND-5's loop points the turned points differ by at most `1.5e-13 (SA/hz + SB_j/(3 hp))`, the scale of H5E-G1 (d): the stake's `1e-13` on the values the stencils take, through the five-point rule's weights, whose sizes sum to `3/2`. The staked `1e-13` on the point itself is below its rounding. P-K3 must exceed this bar in the electron's own number.

5. **SHOULD FIX. Section 1 leaves out a first rule that failed and two red gates** (scratch `octree/known/`, `octree/pg/`). Line 49's "a first laying of the same rule" and line 186's "the text says what each saw" are not so. The present rule cures it: I read F0 at `0.90`, `|Z_long|` `1.9e-8` on the worst axis, `|m0|` `3.4e-9`, and at `0.86` `|m0|` `1.9e-9`. Add to section 1:
   > - **A first rule, and why it changed.** It had no clause 2, and clause 4 stood at `0.2`. At order 5 it read the longitudinal line above `b/10` on F0 at `0.90` and `0.95` and on F5 (`3.5e-6`, `5.4e-6`, `2.3e-6`), and `|m0|` above `b/30` on F0 at `0.86`, `0.90` and `0.95` (`1.8e-6`, `7.8e-7`, `1.1e-6`). G-Z1 at `lambda = 0.5` read red twice (`1.4e-6` at one mode, `1.8e-6` with 11 modes over on the spheres) before item 3 took the box's least side.

   Line 49: "on a scratch laying of this rule, made after the first rule of section 1 failed".

6. **SHOULD FIX. G-KA never reaches this carrier's hard case.** Its least half-gaps are `0.232` (F0) and `0.244` (F5); here `3.6e-5`. F0 at `pi/4 + 4.505e-6` has `3.604e-5` at the same node. I read it on the amendment's generator at order 5 (9,634 boxes): `|Z_long|` `2.5e-7` on axis 0, `|m0|` `1.4e-9`. Add to item 5 after "on F0.":
   > Light also on F0 at `0.90` and `0.86` against the record, and at `lambda = pi/4 + 4.505e-6`, where `(pi, pi, pi)` has this carrier's half-gap: no line is on record there, and `|Z_long| <= b/10` and `|m0| <= b/30` are its clauses.

7. **SHOULD FIX. P-KA's `1.5e-2` is not the gate's number.** The trial ran `--no-ball`; `1.54e-2` sets its exterior against the record's whole line. Replace "(`1.5e-2` seen)" with "(`6.6e-3` seen; the longitudinal line `2.3e-2`)".

8. **SHOULD FIX. Nothing checks that the five lines are the five lines.** `hand6_read read` compares `lam` alone; the main line and `N'` both print `N = 30125`, with no order, layout or form. `run_hand9_read.sh` keeps any file of the right name that holds an OK line, whatever `H9_FORM` or `H9_LAY` made it. Add to item 2:
   > The record prints each line's form, layout digest, order, step scale and ball orders, and the read is taken only where they are this list's.

9. **SHOULD FIX. E and E' share the point's stencil steps, and no gate on `f = 9` reads them.** G-KA's records, G-K0 and G-RT share them too. The size I read is small: halved steps move `g` by at most `1.6e-5` of itself on `f = 9` at `0.5`, and the integral by `9e-9` on F0 at `1`. Add to item 4:
   > E' is read once more with the point's steps halved, as light's fifth line is, and `e_f` takes the larger of the two differences.

10. **SHOULD FIX. Two rules are not written as coded.** Light: clauses 1 to 4 are not read again once clause 5 starts, and `154` of A's boxes and `169` of B's end over clause 3's length, by up to `1.18` times. Rays: the first two panels are equal. Line 31: "while one of clauses 1 to 4 holds, then by clause 5 alone:". Line 74: "the first two equal, each later one twice the one before".

11. **NOTE.** P-E names no failing number (its cells read `-4.8e-3` on F3). `gz8box` skips the `3/4` ball's places, which item 11 includes. `cone_law.mjs` has no mass for item 13's `f = 10, 11`. B at order 5 reads `3.00e-8`, not `3.02e-8`. The lead's word covers light's layout (line 5); the electron's rule and findings 1 to 4 need it.

**Held**
- Layouts regenerated, digests equal: A `30,125`, B `31,191`, E `288`/`1,483`, E' `975`/`4,929`; points `19.0` and `1.89` million.
- Cones: A `5.85e-9`, `1.72e-8`; sums `3.81e-8`, `1.28e-7`, `1.94e-7`; B at order 4 `1.03e-5`; P-BALL `3.494e-3`.
- Section 2's table, from the author's stored lines against the record: `4.70e-8`, `5.11e-7`; `2.57e-7`, `6.56e-7`; order 4 `2.84e-6`; loosened `4.79e-6`.
- Section 3's table, the same way: every row; `2^-15` `6.9e-10`; `2^-21` `2.70e-7`; P-KAe `-4.81e-3`.
- The closed cone, which clause 5 and G-BALL share, against the kernel's integrand at `(pi, pi, pi)`, `f = 9` at `0.5`: `1.3e-6` of itself.
- `m_rev(k) = m(-k)`: `W_rev,-s(-k) = W_s(k)^dagger`, and the leak sums both signs; `1.6e-15` at 3,000 modes.
- The bit alone: `3.30` on `f = 9`, `2.2e-14` on F0; P-Z7's own bit `18` on F0.
- G-W0's `q*`: `3.6e-5` against `0.28`, and the read is at `q = 0`: the reason holds.
- G-Z2 (ii): the departure goes as `(m/k^2)^2`, `30` times F0's: the limit holds.
- Window: `ln cos sqrt(x)` is concave, so it holds while `omega^2 + m^2 < pi^2/4`; `m/k^2 <= 7.3335`; `7.334^2/9 = 5.976`; `1.0295`.
- Edge gaps `0.0943`, `0.190` to `0.494`; item 12's `m = 0.2529`; `1 - psi(0.18) = 1.11e-14`.
- P-Z5b on the test layout: scalar `1e-18` to `0.090` (F0).
- Outcomes, order and bars unchanged; none is easier. As written, findings 1 and 3 make NOT-READ certain.
