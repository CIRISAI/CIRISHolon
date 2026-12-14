# SPEC_HAND5_ELECTRON: the one adversarial review, and the answer to each item

The review's text, unchanged (received 2026-12-13 from the lead session, `scratch-ladder/h5e_review.txt`, 8,049 characters):

```text
AMEND. SPEC_HAND5_ELECTRON.md (acdf883a) computes what the stake and amendment 1 define. The slot assignment, the contact, the lambda = 0 reduction and the Q readout all derive correctly. Two gates are wrong as written: G6 on the scalar, and G2's tolerance. One dependency on L2's header is not bound. No gate checks the contact by gauge invariance. Nothing written; arithmetic by hand.

BLOCKERS
B1 (s7 H5E-G6, "for the scalar and each link"). The scalar fails this by construction. The mirror's scalar has the thing's sign (stake s2, "the fields"). So W_phi^dagger = A W_{-phi} A^-1, and the scalar vertex obeys V_s^dagger = -A V_s A^-1. The residual is about 2|V_s|, so G6 is red on a correct implementation, or an implementer flips a sign to make it green. Fix: write the scalar with the minus sign and the links with the plus sign. Add a plant for G6, which has none: P-W8 (scalar taken as the adjoint) turns the scalar's relation and must make G6 red.
B2 (s3.5 "(N = 3)" against L2's code). $b2_cpart and $b2_chole read N from L2's header (`$b2_N` = i32 at $H2+24). h5e_sigma and h5e_point never check the header, so their bits depend on what was last written there. Fix: refuse unless the header holds P (kind 0, mask 0, offset 0, n 15, N 3), as h5e_dir does. Or pass N = 3 to a local copy and say which.

FAULTS
F1 (s7 H5E-G2, "1e-12 (1 + |g|)"). This bar is not derived. The instrument's sum order differs from Route R's (the contract groups RU over bi; Route R multiplies inline). The rounding difference passes through st5 amplified by about 1/hz and 1/hp. With hz = 0.01 rho, a point at rho = 1e-3 gives about 1e-11 |aZ|, over the bar. Fix: G2 at 1e-12 max(1, |Sigma|) on Sigma itself, and g within 1e-12 (SA / hz + SB_j / (3 hp)), the G1(d) form.
F2 (no gate on the contact's normalization). G3 uses ward_residual_frames, which is first order only (lorentz3.rs:527). The contact's choices go unchecked except by G4, whose reference is written by the same hand "from the definition". Those choices are E2h = 0.5 E2, the plus-or-minus sum in item 3 against one sign in items 2 and 4, and the -1.5. Smallest gate: a second-order (seagull) frame Ward on CT at lambda = 1, 20 points, 1e-12. The longitudinal contraction of the second-order vertex must equal the difference of the first-order vertices. It convicts E2h without its 0.5 at O(lambda). Add NOE2 (item 3's sg loop dropped, the electron's P-W3) as its plant.
F3 (s7, "MIRORD must turn H5E-G2 or H5E-G4 red"). G2 cannot see it: at lambda = 0, Q0 projects the mirror block out. Two fixes:
- Give MIRORD to G3. Swapping the mirror's runs 1 and 2 moves hops across the scalar boundaries, so the frame residual is O(1).
- Add H5E-G2(b): at lambda = 0 the mirror block of Sigma^W(Z, p; l) equals sigma_total_band(beat_rev_list(), Z, -p, -l) within 1e-12 max(1, |value|). This holds because ML = beat_rev_list at -k entry by entry (the frames are palindromes), and both lists give photon W the same w_B. It is the only check of the mirror block, and of the mirror scalar's sign, against a certified referee (RG4, S13).
F4 (s1 "brought verbatim from hand1/kernel-lane"). That branch moves. Pin the commit (f6db6910 now) and the sha256 of c0_beat2.wat and c1_table_l2.wat. d0_hand1.wat on this branch differs from kernel-lane's (about 1,478 lines). L2 calls nothing in it (I checked: L2 calls only l1_* from b0_loop1, $a_exp and $atan, identical on both, and no names collide), so G1(c) holds. Say so in s1.
F5 (s7 H5E-G5, "the gate is green where the difference falls at least as r^-1"). There is no fit or cell edge. Fix: a slope from r = 1e-3 to 1e-4 per direction, green at slope >= -1.5, one branch.

NOTES
N1. Item 1 against the stake, all equal:
- W = E diag(U, U^dagger) E.
- The mirror on ML[u] = 14 - u: slot 2 holds F3 and F1^dagger, slot 0 holds F1 and F3^dagger, as the spike and the stake have them.
- The scalar is -i in both blocks at each run's left edge, so each frame is followed by e^{-i phi}.
- The divided differences are the stake's: e2 is f[x,x,y]; m1 carries the minus of the minimal coupling and m2 = +m''.
- The 0.5 in E2h matches Route R's convention, half the a a* coefficient with one sign after l -> -l. The pointwise mix of a symmetric E2 and one-sign pairs integrates to the same value when L2's point set is inversion-symmetric. State that the set is symmetric, or symmetrize items 2 and 4.
- CT = -1.5 W(p) is right: +1/2 per slot for three slots, and -(1/2) a2 with a2 = 6 per block. The comment in item 1 credits the -1.5 to the wrong parts.
- Fixed by the contract where the stake leaves it open: v_j = 3 at every lambda (G-W0's origin speed covers it); the Gram readout; the steps on Phi(-l).
N2. Item 2. In time, one beat is E_r(0) D_0(0) | s3 | D_1(1) | s2 | D_2(2) | s1 | E_l(3 = 0 of the next beat). Pairs at one time:
- inside run 3, the hop pairs and E_r with each hop: contact (item 2, item 4);
- inside runs 1 and 2, the hop pairs: contact;
- E_l with E_r and with run 3 of the next beat: loop, d = +-3, at J = +-1 with D(0). This is exactly Route R's kind-R wrapped precedent.
The contract matches. Nearest wrong assignment: E_l at tau = 2. The frame Ward residual is then |c_2 - c_0| |E(k+q) - E(k)| ~ |dc| lambda |dG| / 6, order 1e-2 at q = 0.05, so G3 convicts it. LEFTE0 (tau = 0) shares the wrapped gauge value and is invisible to G3, as the contract assigns: G4 only. The same holds for E_r moved into the loop, or the cross-beat pair double-counted into the contact. Route R's ward_residual_frames takes at most 3 blocks; the four-run version is new code.
N3. Item 3. At lam = 0:
- m = -0.0 or +0.0 and E = (1, 0); S reduces to bdiag; e1o, e1i and E2 vanish.
- PF = diag(pl_thing, ps_+ mirror) with lam_F = e^{+i omega}, and Q = diag(1,1,0,0) at every p, not only at 0.
- an = sqrt(vn^2) = vn exactly, so the steps are Route R's.
So g_j is Route R's g_all up to sum order, and the mirror's share is projected to zero.
N4. Item 4.
- Q matches amendment 1: K = H (1 x n.sigma), K^2 = 1, [K, H] = 0, tr(Q sigma4_i) = 0.
- The 3 by 3 Gram is exact because Q is orthogonal to the O_i.
- G = diag(2, 2b^2, 2b^2) about n, b = ⟨Π^+_+|Π^-_-⟩, so det = 8 b^4, about 8 at the readout.
- The odd part a n ~ (4 lambda / 9) p is continuous.
- PW9A's minimum-norm rule is correct: ps_- sigma_i ps_- = -n_i ps_- makes r parallel to n.
- But its conviction comes from n flipping sign across p_j = 0 inside the p stencil: B' ~ (7/72) Im a(1,0) / hp. That number is level-dependent (log in rho near the fold), not a property of the band. A stable variant fixes n = e_j over the stencil.
- PW9B gives X' - X = 2 (2pi)^-3 Int B_rev. Have the referee record the expected number at level 3 before the plant run.
N5. Item 5, bit points to bind:
- whether 3.4 item 4's PTp and STpl are recomputed by chains' recursion;
- the p = 0 test for Q0 (f64.eq on all three components; -0.0 counts as zero);
- qs = sg l formed by f64.mul with plus-or-minus 1.0 or by f64.neg (equal bits; state one);
- "ed2'" names f', so rename it.
Divided-difference branches are SPEC_HAND5's: phi1 at |z| < 1e-3, about 2e-13 relative error just above; phi2 at 1e-2, about 2e-12 relative error just above the switch. Under G3 that is fine; under G1(d) it is fine only with the derivative-amplified bound. The l1_sincos bounds hold: m 40, hop and turn arguments under 34, e1 20.
N6. Item 7. The contraction is 15 (bo, f) pairs, each with 4 bi times 2 sc4 plus 2 mul4, about 3,840 complex products a Z against Route R's 576. Adding twice the chains, 32 sandwiches (about 1,000) and the contact (about 2 times), it comes to about 3 to 5 times L2's Sigma, consistent with the spike. On the device, VO, VI, LU and LL are 62 complex 4 by 4 matrices, about 16 KB a thread: they spill. State the WORK bytes actually used (the 0x1000..0xFFFF region is 60 KB) so the port sizes per-thread memory. Otherwise resident threads times 64 KB is gigabytes.

All the other plants are convicted by their named gates (NOE and P-W2 by G3; LEFTE0, SWAPB and NOEPAIR by G4; the three kernel copies by G1(a)).
```

## The answer, item by item

Every item is adopted. Where it is applied: `SPEC_HAND5_ELECTRON_AMEND1.md` (A1 below), by section.

| item | answer | where |
|---|---|---|
| B1 | Adopted. Derivation checked: the phase `e^{-i phi}` sits on both blocks and commutes with `A = tau_x tau_z`, so `W_phi^dagger = A W_{-phi} A^-1`; the scalar vertex obeys `V^dagger = -A V A^-1`, the links `+A V A^-1`. Plant P-W8 (the mirror's phase `e^{+i phi}`) added to the instrument; it must turn G6 red. | A1 s2 |
| B2 | Adopted in its second form, which the fragment already has: `$e_cpart`, `$e_chole` are `$b2_cpart`, `$b2_chole` with `(f64.const 3.0)` and `(f64.const -3.0)` in place of `(call $b2_N)` and its negation (the same bits where `N = 3`). Nothing else `h5e_sigma` or `h5e_point` calls reads L2's header: `$b2_expi`, `$b2_inv`, `$b2_asin`, `$b2_atan2`, `$b2_st5` are pure, `$L2_PI` a constant. | A1 s1 |
| F1 | Adopted: G2(a) on `Sigma` (thing block against `sigma_total_band(beat_list(), Z, p, l)`) within `1e-12 max(1, |value|)`, and `g_j` within `1e-12 (SA / hz + SB_j / (3 hp))`. | A1 s3 |
| F2 | Adopted, as the gate on the full second-order vertex built from the contact's own pieces (each factor's own term, the pair routine over all pairs and both signs): the contraction of one leg with the Ward weights equals `V1(-q; k) - V1(-q; k + q)`. Plant NOE2 (item 3's pair sum dropped). | A1 s4 |
| F3 | Adopted, both: MIRORD moves to G3; G2(b) added (mirror block at `lambda = 0` against `sigma_total_band(beat_rev_list(), Z, -p, -l)` within `1e-12 max(1, |value|)`). | A1 s3, s5 |
| F4 | Adopted. Commit `f6db69109d74ef72676d3366c9d16ff2b43f63fb`; sha256 `2889e685...` (`c0_beat2.wat`), `95eb28cd...` (`c1_table_l2.wat`), equal to the files on the branch. Checked here: L2 calls only `l1_*`, `$atan`, `$a_exp` outside itself; `b0_loop1.wat`, `30_coarse.wat`, `97_atom4.wat`, `98_table4.wat` are identical on both branches; the fork parses, so no name collides. | A1 s1 |
| F5 | Adopted: one slope from `r = 1e-3` to `1e-4` per direction, green at `>= -1.5`. | A1 s6 |
| N1 | Adopted: the statement that L2's point set is inversion-symmetric (each direction's `-n` is a direction of the set with the same weight and the same radial rule), and item 1's comment corrected. | A1 s7 |
| N2 | Agreed; no change. LEFTE0 stays with G4. | none |
| N3 | Agreed; no change. | none |
| N4 | Adopted: P-W9a's spin sector read with `n = e_j` over the `p_j` stencil (`n = e_2` at `p = 0`); P-W9b's expected number written before the plant runs, from channel 7 (A1 s8). | A1 s8 |
| N5 | Adopted: the four bit points bound; `ed2'` renamed `ed1(x, x)`. | A1 s9 |
| N6 | Adopted: the WORK actually used is stated for the device. | A1 s10 |
