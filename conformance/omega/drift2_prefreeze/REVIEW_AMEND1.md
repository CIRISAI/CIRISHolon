# Review of DRIFT-2 amendment 1, draft V1 (the echo, stasis, the symmetry table)

One round, 2026-12-04. Reviewer's own numpy walker (line reduction, dense builds, 2x2 symbols); scratch in `scratchpad/r-echo/`, nothing in any repository, no cargo. Every number below is an anchor from the reviewer's own points, not a result.

## Verdict

The echo and stasis theorems are true, and the margins are exactly as stated: 6 half-cells for the frozen core, `6 (n + 1)` for the echo. The draft cannot be frozen as written, for three reasons: five gate clauses go red on correct code, two prediction windows are built on the wrong quantity, and section 10 sells as "the walk's own CPT statement" an identity that holds for every two-band walk.

## The three most important fixes

1. **Five gate clauses are red on correct code** (B1 to B4, B6). The worst is "touch weight exactly `0.0`" at the boundary starts. After one out-and-back trip, rounding leaves amplitude of order `1e-17` at the cone edge, and that dust then walks into the wall. Reviewer's runs at margin exactly `6 (n + 1)`, summed over 72 lines: touch `9.4e-32` (n = 2) and `2.9e-31` (n = 5), still `4e-35` at 20 half-cells of extra margin. For `m = 0` at margin exactly 6: `4.3e-29` after 16 ticks.
2. **Section 10's CPT claim is a tautology and one sentence of it is false** (B7, B8). `V M^* V^{-1} = M` for every `SU(2)` matrix `M`, so `Theta Pi [U] = U` holds for any two-band walk; a random `SU(2)` matrix passes to `2.2e-16`. The operator does not reverse time. Line SYM is decided entirely by Part A. The review supplies the content that is real: the band has 24 symmetries, not 12, and a non-degenerate `C` satisfies an exact `C . mirror . T` identity.
3. **PE1 and PE4 would miss for reasons the draft does not name** (B5, F6). PE1's `q` fell below `1/4` at 11 of 34 reviewer points, because `nu` counts six inside sites that mostly return. PE4's layer weight is governed by how long the wall holds the packet, not only by the bound-state share. The frozen stake's P5 sentence is a transcription slip and the amendment must carry the correction (B9).

## Verdict table

| item | verdict | note |
|---|---|---|
| E1 | TRUE | dense `B` unitary to `9e-16`, coded `B^{-1}` equals `B^+` to `2e-16`, three line axes |
| E1b | TRUE, margin tight | on a 128 half-cell ring, slab `[40, 90)`: `U_0 e = e` and `U_{-1} e = W^{-1} e` on exactly sites 46 to 83; `U_2 e = W^2 e` on exactly 52 to 77 |
| E2 (a) | TRUE in exact arithmetic | "the same flops" is false near the boundary (dust, B1) |
| E2 (b) | TRUE and tight | `1 - F = -4e-16` on the inequality; `5.5e-3` (n = 2), `1.1e-3` (n = 5), `6.7e-4` (n = 6) one half-cell inside |
| E2 (c) | TRUE for `F` and `Q`; NARROWER for `omega_r` | `|omega_r - 1| <= eps_cut / w_r(psi_0)`, not `4 eps_cut` (F1) |
| E2 (d) | TRUE in exact arithmetic, misworded | the first touch is at the first slab sub-step of the first backward tick; the outgoing beat is plain everywhere (F2) |
| E2' | TRUE | PE1 quotes it with a stray factor 2 (F3) |
| E3 (a), (b), (c) | TRUE | core block to layer block of `U_0` is `1e-16`; from outside, `U_0` lands weight on the six layer sites and exactly `0` on the seventh |
| E3, more than stated | — | 12 of the 24 layer states were also fixed by `U_0` at all six reviewer momenta (N1) |
| E4 | TRUE | `N` is even; the `m = 2` opposite-band roots are not in the stake's A6 (N2) |
| E5 | TRUE per line | for the delta the closed form is not a function of the transverse means (F4) |
| E5b | TRUE | the gate's bound must be `2 B + 3 B^2` (F4) |
| S1 | TRUE | `7e-16`; `c = cos k_0 cos k_1 cos k_2` to `3e-16` |
| S2 | TRUE | `1.7e-15` |
| S3 | TRUE | `C(U) = U(-k)` is content (frames are palindromes); `Theta[U] = Pi[U]` holds for any `SU(2)` symbol |
| S4 | TRUE BUT UNDERSTATED | the band has 24 symmetries, the 12 rotations and 12 mirrors (B8) |
| S5 | TRUE | `7e-16`; `max |Delta_3| = 0.9998`; zero set in B9 |
| S6 | TRUE BUT VACUOUS; "it reverses time" FALSE | B7 |
| S7 | TRUE | `5e-16`; its last clause resolves: `omega_{--}(k) = omega(-k)` always |
| P5 identity (frozen stake) | FALSE | residual `1.98`; the true identity holds to `0.0` (B9) |

## BLOCKING

**B1. "Touch weight exactly `0.0`" at boundary starts** (G-ECHO-TOUCH (c), G-M0 at cells 803 and 1436, the left boundary starts 812, 827, 845, the right ones at margin `6 n + 7`). Red on correct code, numbers above. The deep starts and the outside control keep true zeros: forward-only motion makes no dust.
Replacement: "On the inequality the touch weight summed over the run is at most `(60 n x 2.2e-16)^2` (for `m = 0`: `(30 t x 2.2e-16)^2`). One half-cell inside it is at least `1e-9`." The reviewer saw `6e-2` to `2e-1` per line one half-cell inside, and the `kh = 0` line alone gives `1/4096` at the cone edge. Keep "exactly `0.0`" only for G-ECHO-CONTROL and the deep starts. In E2 (a) replace "the same flops" by "equal to the rounding bar". G-ECHO-TOUCH (a) stays, because it is defined by the wall-free run's own touch.

**B2. G-M0 on the packet starts.** A packet built by `packet_support` is not compactly supported: the cut at weight `4e-18` in `k` leaves a real-space floor. Reviewer's estimate, not run: weight outside the core about `3e-19` for the centre at cell 1093, so the departure is about `2 sqrt(3e-19) = 1e-9` against the bar `5e-13`.
Replacement: "`||U_0^t psi - psi|| <= bar(t) + 2 sqrt(w_nc)`, `w_nc` the weight of `psi` outside the core, printed", or project the packet on the core first.

**B3. PE4's core-weight check.** "Core weight `<= (30 T x 2.2e-16)^2 = 2.5e-23`" fails on correct code. The packet's own floor inside the core is frozen there for good: the reviewer's packet (floor `1e-9` in amplitude) held `8.24e-09` in the core, the same to three figures at every read over 400 ticks.
Replacement: "the core weight equals its value at tick 0 to `2 x 30 T x 2.2e-16 x sqrt(core weight at tick 0)` plus `(30 T x 2.2e-16)^2`".

**B4. G-ECHO-ORDER on packets.** `omega_r` is a ratio to the start's weight in the window. For a packet wider than the window, `omega_r >= F` and "nondecreasing in `r`" are not theorems: remove the window's part of the state and `omega_r = 0` while `F = (1 - a)^2`. Restrict the gate to the delta starts, where every line's start is one site and the derivation holds. Plant 59 is convicted there.

**B5. PE1's window is on the wrong quantity.** The draft's `q = (1 - F)/(2 nu - nu^2)`, with `nu` counting the outside plus six inside sites. Reviewer's anchors (ring 512 half-cells, slab `[200, 420)`, `n = 2, 5, 6`, line axes 1 and 2, transverse grid `2 pi (j + 0.31)/12`):

| n | overshoot (cells) | draft's `q`, axis 1 | `q_mu`, axis 1 |
|---|---|---|---|
| 2 | 1, 3, 6, 9 | 0.14, 0.22, 0.17, 0.86 | 0.90, 0.93, 1.09, 1.22 |
| 5 | 1, 2, 3, 5, 7, 9, 12, 15, 18 | 0.10, 0.26, 0.40, 0.44, 0.40, 0.41, 0.25, 0.61, 0.96 | 0.98, 0.96, 0.88, 0.94, 0.94, 0.89, 0.96, 1.10, 1.25 |
| 6 | 1, 3, 6, 9, 12, 15, 18, 21 | 0.08, 0.40, 0.39, 0.49, 0.29, 0.44, 0.67, 0.99 | 0.99, 0.89, 0.87, 0.89, 0.86, 1.02, 1.12, 1.21 |

The draft's `q` is below `1/4` at 6 of these 21 points, and at 5 of the 13 points read on line axis 2 (`n = 2, 5`). At overshoot 1 it was 0.08 to 0.17 every time. With `mu` = the weight of the wall-free `psi_{n+1}` outside the slab only, `q_mu = (1 - F)/(2 mu - mu^2)` lay in 0.84 to 1.27 at all 34 points. `1 - F` was nondecreasing in the overshoot at every `n`.
Arithmetic for the replacement, from the draft's own argument: the outside part is not acted on by `B^{-2}` and never returns, so the return amplitude is `1 - mu` to leading order and `1 - F = 2 mu - mu^2`.
Replacement: "`q_mu` lies in `[1/2, 2]` at every point with `mu >= 1e-6`; `1 - F_line` nondecreasing in `o`." Disclose the anchors in the amendment's disclosure section. As written, PE1 fires FALL-SLOWER if the staked points behave as these did.

**B6. Plant 56 is not convicted by G-U2-SAME.** The G-SLAB-IN and G-SLAB-OUT starts never reach a wall. Away from a wall `W_slab W_full` and `W_full W_slab` are the same flops: the reviewer's difference on a deep start after 4 ticks is exactly `0.0`.
Replacement: name G-REV-UNI (c) (the dense one-tick matrix on the 16-cell line) as the convicting gate, or add to G-U2-SAME a delta start two cells from a wall.

**B7. S6 and line SYM.**
- `Theta Pi [U] = U` is true and says nothing about this walk (fix 2 above). The corollaries (antipodal Bloch vectors, `v_- = -v_+`, equal helicities) are the statement that an `SU(2)` matrix has eigenvalues `e^{+-i omega}`.
- "It reverses time" is false. `A U A^{-1} = U` with `A` antiunitary means `A U^t A^{-1} = U^t`. `A` anticommutes with the generator and exchanges the bands at one `k`. An operator that reversed the walk would give `U^{-1}`.
- Line SYM is labelled blind and is decided by S1, S3, S5, S6 in every branch. `TP` exact is the tautology. `PC` and `TC` exact are one fact, S1.

Replacement for S6's text: "`A = Theta Pi` is antiunitary and `A U A^{-1} = U`. It does not reverse the walk. It exchanges the two bands at one `k`. This holds for every two-component walk whose symbol has determinant one, so it is a property of the two-band form, not of the frames. Gate G-SYM-CPT is a check of the instrument's `Theta`; it adds a control: a random `SU(2)` field passes the same test."
Replacement for line SYM: label it a check. Move the blind content to the three items of B8.

**B8. What section 10 can stake that is real.** Reviewer's computations at random `k` (seeds 7 and 11), to offer, not proved:
- *The band has 24 symmetries, not 12.* `cos omega(g k) = cos omega(k)` to `1e-15` for exactly 24 of the 48 signed permutations: the 12 rotations of S4 and 12 mirrors, each a transposition of two axes with an even number of sign changes (for example `(k_0, k_2, k_1)` and `(k_2, k_1, k_0)`). The other 24, inversion among them, give `cos omega(-k)`. So the band is not symmetric under inversion and is symmetric under mirrors. A shape with mirrors and no inversion centre is not handed. "One-sidedness" in the draft's plain words needs this.
- *No fixed spin rotation carries the mirrors.* Over all 48 `g`, all 24 spin rotations and all 15 cyclic re-cuts of the sub-step list, `V U(g k) V^{-1} = U(k)` only for the 12 rotations of S4 (4 with no re-cut), and `= U(k)^{-1}` for none. So RV-FRAME-ONLY holds at the reviewer's points; RV's "bet" was seen by the review and must be disclosed.
- *A `C` that is not `P`.* The draft's `C` (each frame's adjoint, frames in time order) is the record's rule read faithfully: FRAME-DERIVE-1 says "the adjoint of each step, in the reverse order" and "the sequence of frames ... not reversed". On a unitary palindrome frame it gives `F(-k)`, which is why `C = P` as symbols. The straight line's wording ("run it as a read and then a travel") is an order swap. The two agree in FRAME-DERIVE-1 only because both steps there are self-adjoint; on the unitary frame they split. The swap is `C_s`: with `F_{[a,b,c]} = (X_a X_b X_c)(X_c X_b X_a)`, exchange the two halves, giving `F_{[c,b,a]}`; frames kept in time order: `[2,1,0], [0,2,1], [1,0,2]`. Then, to `1.5e-15`:
  `C_s(U)(k) = V_tau F_0(-tau k)^{-1} U(tau k)^{-1} F_0(-tau k) V_tau^{-1}`, `tau = (0 2)`, `V_tau sigma_a V_tau^{-1} = -sigma_{tau a}`.
  In words: the mirror walk is the walk run backward and seen in a mirror that exchanges two axes, up to a conjugation by one frame. That is an exact `C . mirror . T` statement, and it is a property of the frames. Also `cos omega_{C_s}(k) = cos omega(k)` to `6e-16`.

Replacement for line SYM's prediction: (i) the count of `g` with `max |cos omega(g k) - cos omega(k)| <= 1e-13` is 24, and inversion is not among them; (ii) the `C_s` identity holds to `1e-13`; (iii) `C_s . Pi . T` (inversion in place of the mirror) is off by at least `2 max |Delta_3|`. Table rows carry both `C_adj` and `C_s`. Add a plant: a frame that is not a palindrome must break `C_adj = P`. Assumption 8 and branch SYM-C-OTHER then reduce to "both are tabled".
Also: the draft's `U_{-+}` is defined in words as "each frame's axis order reversed" and listed as `[0,2,1], [1,0,2], [2,1,0]`. Those differ: reversing `[0,1,2]` gives `[2,1,0]`. Fix the list or the words. `D_spec` as defined is zero for every row, because the minimum runs over all 48 `g` and inversion is one of them; define it over the 24.

**B9. The frozen stake's P5.** Computed at 400 random `k`:
- the stake's `omega(-k_a, k_b, k_c) = omega(k_a, -k_b, -k_c)`: false, residual `1.98` in `cos omega`;
- `omega(-k_a, k_b, k_c) = omega(-k_a, -k_b, -k_c)`: true to `0.0` (the half-turn about `a`).

So evenness in `k_a` alone is evenness under full reversal, which holds exactly where `Delta_3(k) = 0`. `Delta_3` is zero whenever any one component of `k` is `0` or `pi`. Proof: if `k_c` is `0` or `pi` then `-k = s_c k` mod `2 pi`, and `omega(s_c k) = omega(k)`. The review found no other zero: `Delta_3` kept one sign on `30^3` midpoints of the open cube `(0, pi)^3`, minimum `2.4e-9` beside a face.
Text for the amendment, labelled as made before any run: "P5's sentence 'and `omega(-k_a, k_b, k_c) = omega(k_a, -k_b, -k_c)`, so evenness holds exactly when `(k_b, k_c) = (-k_b, -k_c)` mod 2 pi' is a transcription slip. It reads: 'and `omega(-k_a, k_b, k_c) = omega(-k_a, -k_b, -k_c) = omega(-k)`, so evenness in `k_a` holds exactly when `Delta_3(k) = 0`, which holds when any component of `k` is `0` or `pi` (sufficient, proved; necessary on the review's scan).'"
P5's prediction and line RT are unchanged: both compare each run's verdict with the root table, and the table is computed from the true `omega`. Section 12 item 6 of the stake already states the right question. Only the explanatory sentence moves. The draft's assumption 9 becomes this correction.

## FIX

**F1. E2 (c) and the packet bars.** Define `psi_in` as `psi_0` cut to a site interval `[c - rho, c + rho]` with `rho + 6 (n + 1)` inside the slab; the proof uses that, not "the union of eps-supports of every state". `1 - F <= 4 eps_cut` and `Q >= 1 - eps_cut` hold. For `omega_r`: `||Pi_r E psi_0||^2 = ||Pi_r psi_in||^2 + ||Pi_r E psi_out||^2`, so `0 <= omega_r - 1 <= eps_cut / w_r(psi_0)`; for `r = 3` cells and a packet 20 cells wide, `w_r` is about `0.12`. Put that bar in G-ECHO-EXACT. "`psi_0 = Pi psi_0`" is true for the delta and true to the floor for a packet.

**F2. Touch weight has two meanings.** Section 1 defines it on the real run; E2' and G-ECHO-TOUCH (d) need it on the wall-free state. Name them `w_t^real` and `w_t^free`, and say both are zero on the plain sub-steps of `W_full`. Reword E2 (d) as in the table.

**F3. PE1:** "E2' bounds `q` by `2 d_hat^2/(2 nu - nu^2)`" should read `d_hat^2/(...)`.

**F4. The kick on the delta.** A kick at one line site is a kick on a whole transverse plane, and `F_line` is the mean over lines. The gate must compare line by line, or compare with the mean of the per-line closed forms. E5b's gate: `|F_K - |a_0 + b|^2| <= 2 B + 3 B^2`, since `|a_0 + b| <= 1 + B`. E5b's proof needs no "inverse echo": `||chi_n - psi_n|| = ||psi_0 - psi_end|| <= d_hat`.

**F5. E3 carries two proofs.** Delete the second `*Proof.*` paragraph; its "read, not staked" contradicts (b). G-M0's "a departure that grows faster than the sub-step count is red" has no test: drop it, the bar at each `t` is the test.

**F6. PE4: the bound-state share is not the only blind part.**
- *Dwell.* At one reviewer point (line axis 3, `kh = (0.2, 1.31, 0.77)`, `k_0 = -2.0`) the layer weight after the packet met the wall fell as `4.5e-4, 1.2e-5, 3.3e-6, 9.6e-7, 2.9e-7` at 50-tick steps: a slow tail, above `1e-6` at 150 ticks. At another it was at the packet's floor after 100 ticks. The draft's "100 beats later" comes from no width. At small transverse momentum an eigenvector inside the band kept a layer share of 0.27 at two ring sizes.
- *Tails.* "A bound state in the band has no outside tail, overlap exactly 0" is not a theorem: complex-`k` solutions exist at every quasi-energy. The reviewer found wall-bound states in the gap near quasi-energy 0 with layer share 0.98 to 0.999 at two ring sizes.
- *Channels.* "One incoming and one outgoing channel" is wrong where the outside has several left-moving roots (the reviewer's small-momentum point had 6 roots); total reflection still holds, but the slower roots leave later.

Replacement: keep "nothing enters the core" as the check (B3's form). Stake the late read as a bet named for dwell: "`R_x >= 1 - 1e-6` at the late read; FROZEN-HOLDS splits into FROZEN-BOUND (the share is constant between the late read and a third read 100 beats on) and FROZEN-SLOW (it is still falling)."

**F7. T-1MINUSQ.** HELD-CHARGE-1's theorem is `F_k(p) = cum_k(p)/Phi_k`, with turns about one axis that commute. For the reversed list it gives `F^T_k(p) = 1 - F_k(15 - p)` for every mode and every place: a check, decided by that theorem. Consequences:
- a pattern held at a fixed place goes `q -> 1 - q`;
- the lattice-wide thirds read after the same count of frames stay thirds: `F^T(5) = 1 - F(10) = 1/3`. The draft's `q_1' = q_2` is the fixed-place reading, and its table cell and its branch state two different things;
- `0.333334` and `0.666666` are lattice-wide Richardson numbers good to `2e-6`. No single pattern is a third (0 of 108). A bar of `1e-9` on a Richardson read is red on correct code.

Replacement: "T-CHECK: `|F^T_k(p) - (1 - F_k(15 - p))| <= 1e-12` from `cum`, and `<= 4e-6` where either side is a Richardson read; every held pattern, every place." The table row should not list the lattice-wide thirds as a pattern's charge.

**F8. Plants and gates, smaller.**
- Plant 58: convicted where the first slab sub-step of the inverse beat is a transverse turn (line axes 1 and 2). On line axis 3 that sub-step is a shift, both kinds of component appear at once, and both runs use the planted counter. Add a direct check: a state supported outside the slab has touch weight equal to its norm at every slab sub-step.
- Plant 60 and G-REV-BAND pass on nothing if the packet is all reflected. Require an inside weight of at least `0.01` on at least one pair, else the gate has no read and is red.
- Plant 53: no right start has margin exactly 6 (cell 1436 has 7), so a mask one site short at the right wall is not convicted. Add half-cell site `x1 - 7 = 2873` for `m = 0`, and `x1 - 1 - 6 (n + 1)` for the echo.
- Plant 64's text: `sigma_x sigma^* sigma_x` is `(+sigma_x, +sigma_y, -sigma_z)`, not `(+, -, +)`.
- Plants 65 and 67 cite `R4` and `R3`; the labels are S7 and S2.
- Plant 52: drop G-ECHO-TOUCH from its row.
- G-ECHO-CONTROL's `F_ctl <= 1 - w_ext` is derived for the delta only; state that, and make `w_ext = 0` red.

**F9. Housekeeping.** Assumptions 8 to 12 sit after section 10.6; move them into section 9. Section 8's gate list omits `G-CORE-CLOSED` and `G-A6-REV` in its first bullet. Section 0's "exactly, to rounding" should say which.

## NOTE

- N1. At six reviewer momenta the fixed space of `U_0` in the layer block had dimension 12 (six states per wall, layer share 1.0), on rings of 160 and 256. The frozen region is the core plus half the wall layer. A read worth adding: the count per pair.
- N2. E4 (ii) for `m = 2` adds the opposite-band roots `2 omega(k') = 2 pi - omega(k)`. The frozen stake's A6 and P17 name only `2 omega(k') = omega(k)`. If inside weight sits at an opposite-band root, P17's check fails on correct code. This is the lead's to rule on.
- N3. PE2 stays a bet. Reviewer's anchors, three packets: reflected weight `0.86` and `0.13` (two channels each), `0.07` (six channels). Wide scatter; the 18 pairs share one wall and are not independent draws. The packet cannot be turned toward the slab by `k -> -k`, because the band is not even.
- N4. Rounding bars held with a factor of 10 to spare on the reviewer's walker: `2.3e-15` over 120 sub-steps, `6.3e-15` over 300, `8.9e-15` over 480. The bar arithmetic in section 3 recomputes as printed.
- N5. G-ECHO-TOUCH (d) with `d_hat` from transverse-summed weights is valid (Minkowski), looser than per line.
- N6. Section 6 against stake 12a: no staked start, `n`, slab or ring of the amendment is a point the earlier review touched or a staked start of the stake.

## Points the review touched (for the disclosure)

- Symbols: 400 random `k` (seed 7), 12 random `k` (seed 11); `k_a` in `{0.37, 1.9, -2.3}` with `(k_b, k_c)` in `{0, pi}^2`; `(0.37, 1.1, k_c)` and `(2.1, -0.6, k_c)` at `k_c = 0, pi, pi/2`; a `40^3` grid offset by `0.013`; `30^3` midpoints of `(0, pi)^3`; `(0.7, 1.3, 2.1)` with four sign patterns; `(0.3, 2.2, 1.1)`.
- Line runs, half-cell momenta `(0.411, -0.273, 0.659)`, `(1.13, 0.91, -0.52)`, `(0.2, 1.31, 0.77)`, `(0.05, 0.07, 0.03)`, `(0.9, 2.9, 1.4)`, `(-1.9, 0.33, 2.2)`; transverse grids `2 pi (j + 0.31)/12` and `/6`.
- Rings and slabs (half-cells): 128 with `[40, 90)`; 512 with `[200, 420)` and `[280, 440)`; 160 and 256 with `[60, 100)`; 192 and 320 with `[60, 120)`; 256 with `[60, 200)` at `kh = (0, 0.411, 0.659)`.
- `n = 2, 5, 6`; `m = 0` for 16 ticks and for up to 530 ticks with a packet; `m = -1`; `m = 2` one tick.
- Packets: real-space width 12 cells, amplitude floor `1e-9`, cell momenta `-0.9, 1.3, -2.0, 0.6`. One of the four `m = -1` runs (`k_0 = 1.3`) was aimed away from the slab by the reviewer's error and is not used.
- None is a staked `n` (3, 8, 14, 21), a staked start, the staked ring or slab, the `2 pi j/64` grid or a held pattern.

## What I did not check

- Any quantity at a staked point; the 108 patterns; the `H` arm's selection; the packet's hull radius at the staked box (B2's floor weight is an estimate from `packet_support`'s cut, not a run).
- `drift2/` code: `slab_s2t`, the touch counter, the front function. I read `substeps` and `packet_support` only.
- The bit-for-bit clauses against the Rust instrument; my walker is numpy.
- A proof of the 24-element band symmetry or of the `C_s` identity. Both are numerical, at random `k`.
- E4 (iv) channel counts on the 300 pairs; G-A6-REV; G-REV-BAND; the `m = 2` opposite-band weight.
- The line RV distance for antiunitary candidates separately (on `SU(2)` symbols `Theta` acts as `k -> -k`, so the unitary census covers them).
- LORENTZ-3C amendment 4 beyond reading it: its record is consistent with S2 (the reversed list's trace at `k` is the forward one's at `-k`, and the price matched with axes 1 and 2 exchanged, which is one of the 12 mirrors).
- PE3's ranking; G-CORE-CLOSED's site list beyond its count (64, last site inside the core).

## What is true, in plain words

A region of the walk can be run backward, and a state that starts deep enough inside it comes back to its start exactly. "Deep enough" is three cells for each beat it was let run, plus three more, because each backward tick first takes one step forward. One half-cell closer and a small part reaches the wall and is lost; what is lost is close to the part that got outside the region. A frozen region is stricter: everything more than three cells inside the wall stands still for ever, nothing from outside ever gets past those three cells, and half of the three-cell skin stands still too. A packet thrown at it comes back, though the skin can hold a little of it for a while. As for mirrors: running one frame backward is the same as turning it inside out through a point, because a frame reads the same forward and backward. A whole beat is three frames in a set order, and that order is what makes the walk's speeds differ between a direction and its opposite. The speeds do not change under a mirror that swaps two axes, so the walk has no left or right hand; what it lacks is a centre of inversion. The mirror walk, with each frame's two halves swapped, is exactly the walk run backward and seen in such a mirror. The statement the draft calls CPT is true of any walk with two bands and says nothing about this one.
