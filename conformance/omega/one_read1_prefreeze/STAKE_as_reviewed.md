# ONE-READ-1 stake: one class of read on every floor of the tower (campaign 75, "What a read is")

DRAFT, not frozen, not committed, not reviewed. The next line is a placeholder that exists only so that
`Audit/prereg_audit.py` applies its dated checks; it is replaced by the real date at the freeze.
Frozen 2026-12-08 (PLACEHOLDER: draft of 2026-12-07)

No code exists for this stake and no number below was computed by the engine. The algebra checks of section 2 were
run as Node scratch scripts (`.claude/drafts/one_read/algebra_checks.mjs`, `node_rate_check2.mjs`) at random
parameters off every grid point of section 7.

**Disclosure.** Before drafting, the drafter read: `StraightLine.lean` (steps 3, 4, 5, 6, 9, 12), `Forced.lean`,
`Locks.lean`, `CLAUDE.md`, `STEELMAN.md` ("What no floor says"); `held_reads.rs` (`read_matrix`, `read_vec`,
`beat_matrix`, `Held::beat`, `persists`, `predict_persists`, `chi_axis`, `rent_run_groups`), `held_charge.rs`
(`p_one_mode`, `p_comb_one`), `two_sector.rs` (`sector_walk`), `examples/frame_sixteen.rs`, `frame_words.rs`,
`dilated_read.rs`; `moving_read.rs` on `origin/omega/moving-read1-run` (`Block::read`, `two_p`); the records
`RENT_CUT1_RESULTS.md`, `HELD_CHARGE1_STAKE.md` (sections 2 and 3) and `_RESULTS.md`, `FRAME_SIXTEEN1_RESULTS.md`,
`FRAME_DERIVE1_RESULTS.md` (A4, A5), `ANTIPARTICLE_FRAME1_RUN.md`, `KERNEL_READ1_RESULTS.md`, `KERNEL_READ2_RESULTS.md`,
`NODES_READ1_RESULTS.md` and `_STAKE.md`, `WORD_COST_RESULTS.md`, `KEYSTONE1_STAKE.md`, `KEYSTONE1_READ.md`,
`MOVING_READ1_STAKE.md` (Part 1, definitions, T1 to T5), `engine/kernel/SPEC_WC.md`, `WC_RESULTS.md`. Every banked
number in the gates was known before drafting; reproducing it is a gate and earns nothing.

## 0. The spine, read first

What the spine already proves, and so what this stake does not test:

| spine | theorem | what it proves | its hypothesis, and how the run constructs it |
|---|---|---|---|
| Step 3 | `orbitShare_five`, `orbitShare_ten` | three colours read together hold `1/3` and `2/3` of the beat's turn | `Phi k ≠ 0`: the run reads turning modes and corners only; the origin is read as an edge (G7) |
| Step 3, 9 | `no_single_third` | the record's three modes do not each hold a third | none; the run reads the closed group, never the lone member |
| Step 4 | `frame_read_backward` | the inverse of travel-then-read is the mirror of read-then-travel, for every invertible read | the read is a bijection: true of each member of the class with `e > 0` |
| Step 5 | `no_change_no_matter`, `one_frame_apart` | a constant read gives zero excess; the sectors are one frame apart | constant read: constructed in G3 (A4's equal widths) |
| Step 6 | `step6_sixteen` | sixteen words, `1, 3, 3, 1`, the charge sums zero | none |
| Step 12 | `cut_same_walk`, `offset_conjugate` | every cut is the same walk; an offset is a conjugate walk | none |
| Forced | `corner_phase`, `Phi_corner`, `origin_no_turn`, `corner_thirds`, `corner_alone` | the corners' phase (odd or even count of `pi`s) and turn; the origin does not turn; thirds at the other seven | `pis n ≠ 0` |
| Forced | `forced_iff`, `reading_forced`, `squared_charge` | the second weak bit is forced; one of 65,536; `192 : 36 : 24` | none |
| Locks | `J_even`, `J_zero_sum`, `J_sq` | the all-ones matrix on three copies is rank one | none |
| Locks | `antiparticle_frame` | `theta (U F)^-1 = F U` when `theta F^-1 = F` and `theta U^-1 = U` | `theta U^-1 = U`: constructed by a real symmetric generator (section 2, A4) |

**None of these theorems mentions the read's axis or width.** The thirds (Step 3) are sums of `gturn`, which has no
read in it; the sixteen and its charges (Step 6, `Forced`) are words; rank one (`Locks`) is a matrix. So each is
true for every member of the class by construction, and in this stake each is a gate (section 6), not a finding.

What the spine does not prove, and this stake measures:
1. that the engine's reads on the five floors are one operator, run through one function (H1);
2. the class-wide statements that live on a carrier and not in Lean: the flavour carrier's share theorem across
   axes and widths, the two-sector walk's read moments across axes and widths, the node law, and the drifting read
   on three copies (H2);
3. the sizes, as functions of the read (H3).

## 1. The question

**H1.** Every floor's read is a member of one class: a damping about an axis.
**H2.** Every forced result of the tower holds for every admissible member, so which member it is matters only
for sizes.
**H3.** The sizes (the upkeep, the excess per decay) are functions of the read's axis and width, which the first
frame has to give (campaign 117).

**What the record already says against H3, stated before the run.** The upkeep `7.873 %` is the work of the
**pump** (`Held::beat`: `f += a (n - f)` after the read), and the pump is not a member of the class: it moves every
state toward the point `n`, so it is affine, not linear (section 2, A6). Its size moves with the pump strength `a`
and the turn scale `delta` at a fixed read: at one mode with `chi = 0.77`, `h = 0.031`, the scratch check C7 gives
`rent/rho = 0.0282, 0.0306, 0.0339, 0.0404` for `a = 0.003, 0.007, 0.013, 0.029`. The excess per decay moves with
the washout `K` at a fixed read. So H3 is staked here in the form the record supports: the sizes are read as
functions of the read's `(chi, e)` at the record's `delta`, `a` and `K`, and their dependence on `delta`, `a` and `K`
is read beside them (section 8). Which number the first frame gives for each of `delta`, `a`, `K` is owed to
campaign 117 with the read.

## 2. The one operator

**Bloch form.** On a Bloch vector `f`, the read about unit axis `n` with width `e` in `(0, 1)`:

`R_n(e) = e I + (1 - e) n n^T`.

It keeps the `n` component and multiplies the perpendicular part by `e`. It is `held_reads::read_matrix(n, e)`.

**Kraus form (the shared code path).** For a Hermitian generator `A` with `A^2` a projector,

`K0 = I - (1 - sqrt((1 + e)/2)) A^2`, `K1 = sqrt((1 - e)/2) A`.

With `A = n . sigma` (`A^2 = I`) this is `{sqrt((1+e)/2) I, sqrt((1-e)/2) n . sigma}`, whose Bloch image is `R_n(e)`
(it is `moving_read.rs`'s `Channel::Global`, weights `(1 + e)/2` and `(1 - e)/2`).

**Dilation.** `U = exp(-i theta A x sigma_x)` on the system and a fresh bath in `|0>`, the bath traced, with
`cos 2 theta = e`, gives the same `K0`, `K1` (`ANTIPARTICLE_FRAME1_RUN.md`; `dilated_read.rs`).

**The class.** `C = { R_n(e) : n a unit axis, 0 < e < 1 }`, written on any carrier through `A`. Its T-even part
`C_T` has `A` real symmetric in the basis where the carrier's travel is real (`n_y = 0`).

**Algebra facts, checked off-grid before drafting** (scratch `algebra_checks.mjs`):
- **A1 (C5).** `R_n(a) R_n(b) = R_n(ab)` (to `2.2e-16`): reads on one axis compose within the class, and a
  schedule of widths on one axis is one member per read event. Two reads on different axes do not compose into a
  member (their product is not symmetric; smallest asymmetry over 100 random pairs `1.4e-4`).
- **A2 (C4).** `R_z(phi) R_n(e) R_z(-phi) = R_{R_z(phi) n}(e)` (to `2.2e-16`). On a carrier whose every turn is about
  `z`, the result depends on the axis only through its polar angle `chi`.
- **A3 (C2).** The dilation's reduced map is `R_n(cos 2 theta)` on the whole ball, `y` included (to `2.2e-16`).
- **A4 (C2).** `Theta U^-1 Theta^-1 = U` with `Theta = K` holds exactly (`0`) when `n_y = 0`, and fails when
  `n_y ≠ 0` (smallest `0.030` at `n_y = 0.3` before normalising). **A T-odd generator is still a member of `C` as a
  reduced map**: its channel is `R_{n'}(e)` with `n' = (s2, t, -c2)/norm`, to `2.2e-16`. It is outside `C_T`, not
  outside `C`.
- **A5 (C9).** `diag(e, e, e_k)` with `e_k < 1` (a damping of the kept axis) is a channel and not a member: at a mode
  that does not turn it sends `f = n` to `e_k n`.
- **A6.** The pump `f -> f + a (n - f)` is affine (it sends `0` to `a n`), so it is not a member.

## 3. Each floor's read, in code

| floor | code | carrier | axis `n` | width `e` | place schedule | member? |
|---|---|---|---|---|---|---|
| 1. thirds and charge between reads | `held_reads::read_matrix`, `read_vec` (inline in `Held::beat`), `held_charge::p_one_mode`, `p_comb_one`; WC's `c0_words.wat` | flavour vector, 4,096 or 32,768 modes, every turn about `z` | `chi_axis() = (sin 60°, 0, cos 60°)`: `chi = 60°`, `phi = 0` | `exp(-h)`: `h = 0.02` (`HREAD`, rent); `h_t = 2/T (1.5 - t/T)` (shares); a comb place weight `w` gives `exp(-w h)` | once per beat after `p` of 15 sub-steps (`p` real in `[0, 15]`); combs of `m` places; WC masks `{0}`, `{0, 5, 10}` | **yes**, `C_T` |
| 2. the sixteen's read moments | `frame_sixteen.rs` `trace` (a closure in the example), `frame_words.rs` `trace` (inline) | two-flavour density matrix `(A, B, X)` in the `(p, perp)` basis | `n = (x: s2, z: -c2)` with `p = 0.5`: `n = x` | `exp(-kappa w)`, `kappa = 0.0358`; `w` the sum of three frames' `h` starting `b` frames ahead (sixteen), or the mean of `h[k + j]` over the word's set bits (words) | once per frame, after `j` of 3 sub-steps (`j = 0..3`, `b = 0, 1`) | **yes**, `C_T`, on `y = 0` |
| 3. matter over antimatter | `two_sector::sector_walk` `readop`; `dilated_read.rs` `read_unitary` | as floor 2 | `n = (x: s2, z: -c2)`, `s2 = 2 sqrt(p(1-p))`, `c2 = 2p - 1` | `exp(-kappa h_k)` per frame | once per frame, after the travel (lepton, ER) or before it (antilepton, RE) | **yes**, `C_T`, on `y = 0` |
| 4. three families | `moving_read::Block::read`, `Channel::A`; `two_p(h) = 1 - exp(-h)` | spin `x` position, blocks `2 x 2L` | spin axis `(1,1,1)/sqrt 3` | on the plane `e = 2 exp(-h) - 1`, `h = 2/512`; off it `1`; plane-to-off coherence `x sqrt(exp(-h)) = sqrt((1+e)/2)` | once per beat at place `j` on the plane `x1+x2+x3 = c + (d/3) S(n) mod L` | **yes**, through `A = P_on (n . sigma)` (`A^2 = P_on`) |
| 5. the momentum the read leaves alone | as floor 1 (`nodes_read1.rs`; WC CORNERS state 0, AXIS32) | flavour vector at the 36 nodes of beat P, and the corners | `chi_axis()` | `exp(-h)`, `h = 2/512`, `delta = 3/512` | once per beat | **yes**, `C_T` |

**The algebra behind each row.**
- **Floor 1.** `read_vec` computes `f -> n (f.n) + e (f - n (f.n))`, which is `R_n(e) f` term by term. `read_matrix`
  is `R_n(e)`. `persists` and `predict_persists` carry the same map inline, on the spinor's Bloch vector.
- **Floors 2 and 3.** With Bloch coordinates `u = (X, 0, (A - B)/2)`, `readop` adds `(e - 1)(m . u) m` with
  `m = (x: c2, z: s2)`, unit since `s2^2 + c2^2 = 1`, and leaves `A + B` alone. That is `R_n(e)` with
  `n = (x: s2, z: -c2)`, the perpendicular of `m` in the plane, on states with no `y` part (scratch C1, 200 random
  cases, worst `1.1e-16`; the trace is kept). The travel (`evolve`) is real, so `y` stays `0` and the restriction is
  exact. At `p = 0.5`, `n = x`: the read damps the `(p, perp)` population difference and keeps the coherence.
- **Floor 4.** Channel (a)'s Kraus operators `{P_off + sqrt(1 - 2p) P_on, sqrt(2p) P_on s_n}` are `K0`, `K1` of the
  Kraus form with `A = P_on s_n` and `sqrt((1+e)/2) = sqrt(1 - 2p) = sqrt(exp(-h))`, so `e = 2 exp(-h) - 1`. On the
  plane the spin map is `R_n(2 exp(-h) - 1)` (scratch C3: `5.6e-17`; against `R_n(exp(-h))` it differs by
  `6.2e-2` at `h = 0.17`). **So A1's sentence "the record's read applied on the set" holds with width
  `2 exp(-h) - 1`, about twice the record's `1 - exp(-h)` at first order; `Channel::Global` is the record's width.**
  The rank and the directions (`KEYSTONE1_READ.md`) do not depend on it; `Gamma_1` does, linearly at first order.
- **Floor 5.** `R_n(e) n = n` for every member, so a mode that does not turn keeps `f = n` with no loss. With
  `origin_no_turn` this makes the origin's zero rate a theorem for the whole class.

**KERNEL-READ-1, branch B3, and H1.** On the bare three-axis spinor walk the sub-steps turn about different axes and
do not commute. A read about `n` placed after the partial walk `W_p` is the read about `W_p^-1 n` placed at the
start: `W_p^-1 R_n(e) W_p = R_{W_p^-1 n}(e)` for every rotation. So every placement there is still a member, and
H1 holds, but place and axis are one coordinate, not two. What B3 measured is that this changes the result at zeroth
order (`T x D` grows like `T`; beat K's placements read `0.2173, 0.4347, 0.5663, 0.7832`, not thirds). **On a walk
whose turns do not commute, which member is read matters beyond size: the axis has to be carried with the
sub-steps.** KERNEL-READ-2 is that carrier (flavour beside the spinor, a beat symmetric in the axes) and gives
`0.333338`, `0.666683`. Every floor of this stake runs on a carrier whose turns commute (floors 1 and 5: all about
`z`; floors 2 and 3: a diagonal travel; floor 4: one read per beat on a fixed class of sites). H2 is staked on those
carriers, and B3 stands beside it as the recorded case outside them.

**One carrier difference, stated.** Floors 1, 2, 3 and 5 read a flavour vector; floor 4 reads a spin with a place.
The class is the same; the carrier is not. The dilation form makes them one function (section 5).

## 4. The admissible class on each floor

Each edge below is fixed by a theorem or by the algebra of section 2 before the run, and is read as a gate:
- **Floor 1 and 5:** `chi ≠ 0`. At `chi = 0` the read commutes with every turn, nothing is damped, `D_k ≡ 0` and the
  share is `0/0` (NODES-READ-1's plant P2: "a read along `z` damps nothing"). The azimuth `phi` is free (A2).
- **Floors 2 and 3:** `0 < p < 1` and `n_y = 0`. At `p = 0` or `1` the read damps the coherence only, which the
  travel never feeds, so read and travel commute and the net is exactly `0` for every `e` (scratch C8:
  `|ER - RE| = 5.6e-17` over one frame). `n_y ≠ 0` breaks `antiparticle_frame`'s hypothesis (A4); it is plant P1.
- **Floor 4:** colour fixes the axis. Of the axes the colour turn `x1 -> x2 -> x3` leaves fixed, only `±(1,1,1)`
  are axes (MOVING-READ-1 G2). The spin axis is swept for rank one, which does not need colour (T1, T2), and the
  colour commutator is read as an edge.

## 5. The instrument

**The one shared code path.** After the freeze, one function is written in the referee crate and every floor's read
goes through it: `holon_closure::one_read::kraus(A, e)` with its Bloch image `one_read::bloch(n, e)`, which must
equal `held_reads::read_matrix(n, e)`. Floors 1 and 5 replace `read_vec`'s inline arithmetic by a call; floors 2 and
3 map `(A, B, X)` to `u` and back around `bloch`; floor 4 builds `K0`, `K1` from `kraus` with `A = P_on s_n`. The
inline copies (`read_vec`, `persists`, `predict_persists`, `readop`, the two `trace` closures, `Channel::A`) stay as
they are and are each compared with the shared path in G0.

**Kernel tiers.**
- **Floors 1 and 5:** WC (`SPEC_WC.md`, certified with the lane). It takes `delta`, `h` and `a` as parameters
  (`wc_params`). **Missing:** the read axis, which WC compiles in as `(N0, 0, cos(pi/3))`; an amendment adding
  `wc_axis(chi)` (polar angle only, by A2) is owed and must be certified bit for bit with `Held` built on the same
  axis before section 7's floor-1 reads count. Also missing: a carrier of beat P's 36 nodes for floor 5's node law
  (WC holds HALF16, CORNERS and AXIS32).
- **Floors 2 and 3:** no tier exists. Owed: a two-sector tier (TS): the frame table `(om, sv, h)`, the state
  `(A, B, X)`, the travel's exponentials, the read schedules of `frame_sixteen.rs` and `frame_words.rs`, and the
  4-by-4 complex dilated read of `dilated_read.rs`.
- **Floor 4:** no tier exists. Owed: a moving-read tier (MR): block density matrices of size `(4L)^2` complex at
  `L = 12` on V-C, channel (a) through `kraus`.
- Rust is the referee in every part. A part's reads count only on its certified tier; before that, its referee pass
  runs the gates only.

## 6. Gates (any red: branch FAULT, nothing is read)

- **G0 the shared path.** (i) `bloch(n, e)` equals `read_matrix(n, e)` within `1e-15` absolute on `10^4` random
  `(n, e)` off the grid; (ii) every inline copy of section 5 equals the shared path within `1e-15` on `10^3` random
  states each; (iii) `Channel::A` on a plane site equals `kraus(P_on s_n, 2 exp(-h) - 1)` within `1e-15`.
- **G1 floor 1 through the shared path.** RENT-CUT-1: `rho_ss = 0.113704892949` within `1e-12`,
  `|rent/rho_ss - 0.07873| < 5e-6`, half at beat `41`; the thirds `F(5) = 0.333334`, `F(10) = 0.666666`, each within
  `2e-6`; WC against `Held` bit for bit at `chi = 60°` (WCG2's bars). EXACT for the bits.
- **G2 floor 2 through the shared path.** The eight read moments within `0.2 %` of the offsets
  `0, 1/3, 2/3, 1, 1, 4/3, 5/3, 2`; the two sectors at offset 1 differ by `0`, EXACT; FRAME-WORDS-1's
  `A_phys(10|01) = +1.152116e-3` within `1e-4` relative.
- **G3 floor 3 through the shared path.** `|Theta U^-1 Theta^-1 - U| = 0`, EXACT, on all 18 cases; dilated net per
  decay against `sector_walk`'s within `1.6e-8` relative (ten times the recorded `1.6e-9`); FRAME-DERIVE-1's A4 net
  `0.0`, EXACT, with all widths equal (the constant read of `no_change_no_matter`); A5's `-4.390388e-9` and
  `+3.602721e-5` within `1e-6` relative.
- **G4 floor 4 through the shared path.** AS1 at `L = 12`, place 0, `d = +3`: class rates `(Gamma, 0, 0)` on 1296 of
  1296 modes; `Gamma_1 = 1.194707e-1` within `5e-8` absolute; the other two classes at most `3.543e-13`.
- **G5 floor 5 through the shared path.** NODES-READ-1's N1 to N5 at their staked bars (1 node with `G = 0`; smallest
  other `3.5` at 6 nodes; `Gamma = 0` at the origin; N4 ratios in `[15, 17]`; spread below `2.1e-3`); WC CORNERS
  states 0 and 1: rent below `1e-15`, `|rho_ss - 1| < 1e-14`.
- **G6 the spine on the grid** (theorems for the whole class; a red row is an instrument fault, not a result):
  (a) the corner orbit shares from `cum` in exact `Q(sqrt 2)` arithmetic, `1/3` and `2/3` at the seven turning
  corners, EXACT; (b) the `Forced` table and `forced_charge` from the carried word map, EXACT; (c) the CPT identity at
  every `C_T` grid point of floor 3, `0`, EXACT; (d) the two untouched classes of floor 4 at every grid point at most
  `3.543e-13` (T1, T2); (e) floor 1's share theorem (HELD-CHARGE-1 Part A, COR-1): `F_k(p) = cum_k(p)/Phi_k` at the
  108 held modes and 13 places at every `(chi, s)`, to G-THM's derived `bar = 10 rem`.
- **G7 the edges.** `chi = 0`: `|D_k(15)| < 1e-12` and rent below `1e-15` at every mode; `p = 0` and `p = 1`: net per
  decay `0`, EXACT; the origin at every `(chi, h)`: rent below `1e-15`, `|rho_ss - 1| < 1e-14`.
- **G8 covariance.** Every floor-1 read-out at `(chi, phi = 1 rad)` equals the one at `(chi, 0)` within `1e-13`
  relative (A2).

## 7. The class sweep (H2)

**The grid, fixed here.**
- Floors 1 and 5: `chi` in `{15°, 30°, 45°, 60°, 75°, 90°}`. Rent widths `h` in `{0.005, 0.01, 0.02, 0.04, 0.08}` at
  `delta = 0.02`, `a = 0.01` (HALF16 place 0; CORNERS masks `{0}` and `{0, 5, 10}`). Share width scale `s` in
  `{1/2, 1, 2}` on `h_t = s 2/T (1.5 - t/T)`. Node law: `delta = 1.5 h`, `h` in `{1/512, 2/512, 4/512}`.
- Floors 2 and 3: `p` in `{0.05, 0.15, 0.3, 0.5, 0.7, 0.85}`. Floor 2: `kappa` in `{0.00895, 0.0358, 0.1432}` on
  FRAME-SIXTEEN-1's ladder `(32, 64, 128)` and its `K`. Floor 3: `kappa` in `{0.5, 1, 3}` at `K` in `{10, 30, 100}`
  on the frame ladder 16 to 512.
- Floor 4: V-C, `L = 12`, place 0, `d = +3`; spin axis in `{(1,1,1)/sqrt 3, e_3, (1,1,0)/sqrt 2, (1,2,2)/3}`;
  `h` in `{1/512, 2/512, 4/512, 16/512}`.

**Each forced result: theorem (gate) or measured.**

| forced result | on the whole admissible class | where |
|---|---|---|
| thirds of the closed group (Step 3) | theorem: no read in `gturn` | G6 (a) |
| the share between reads, `cum/Phi` (Step 9) | theorem on paper (HELD-CHARGE-1 Part A) for every `chi ≠ 0` and every place-free width schedule with `J(Phi) ≠ 0` | G6 (e); **R2 measures `J ≠ 0`** |
| the forced sixteen and its charges (`Forced`) | theorem: words | G6 (b) |
| the walk's excesses at the eight read moments equal the offsets | **measured** | **R1** |
| the CPT order (`antiparticle_frame`) | theorem on `C_T`; fails off it (A4) | G6 (c), plant P1 |
| rank one on three copies (`J_sq`; T1, T2) | theorem for every spin axis and width | G6 (d) |
| zero rate at the origin (`origin_no_turn` and `R_n(e) n = n`) | theorem | G7 |
| the node law away from the origin, and `|q|^4` near it | **measured** | **R3, R4** |

**The staked reads.**
- **R1 the read moments across the class.** At every floor-2 grid point, the walk's excess over the unit at each of
  the eight read moments equals its offset within `0.2 %` (FRAME-SIXTEEN-1's staked bar), and the unit
  `X = A((0,0)|(0,3))` is nonzero (`|X| > 1e-12`).
- **R2 shareability across the class.** At every `(chi, s)`, all 108 held modes have `|D_k(15)| > 1e-6`
  (`J(Phi_k) ≠ 0`).
- **R3 the node law.** At the 35 turning nodes of beat P, the slowest decay of `|f|^2` per beat, over `h`, equals
  `min(2 sin^2 chi, 2 - sin^2 chi)` within `5 %`, at every `chi` and every node-law `h`. The bar is derived: the
  first-order average over the turn leaves a remainder set by `r = delta G / h = 1.5 G >= 5.25`, and off the grid it
  measured at most `3.05 %` at `r = 5.25` and `0.78 %` at `r = 10.5` (scratch `node_rate_check2.mjs`). At
  `chi = 60°` the formula is `1.25`, NODES-READ-1's half-lives `141.8` to `142.0` at `h = 2/512`. The two rates cross
  at `sin^2 chi = 2/3`; no grid angle is within `9°` of it.
- **R4 the approach.** NODES-READ-1's N4, `Gamma(0.1)/Gamma(0.05)` in `[15, 17]` in three directions, at every `chi`.

## 8. The read-outs of H3 (reported; no outcome staked)

- **The upkeep** `rent/rho_ss` at every `(chi, h)` on HALF16 place 0, and on CORNERS under `{0}` and `{0, 5, 10}`.
  Beside it, at `chi = 60°`, `h = 0.02`: `a` in `{0.005, 0.02}` at `delta = 0.02`, and `delta` in `{0.01, 0.04}` at
  `a = 0.01`, to show the two other dependencies.
- **The excess per decay** (floor 3) at every `(p, kappa, K)`, Richardson over the frame ladder; and floor 2's unit
  `X` at every `(p, kappa)`.
- **Campaign 139, the cost of a closed set:** `C_p`, `C_n`, `C_16`, `R1 = C_16/C_p` and `N1 = C_n/C_p` under the shared
  read `{0, 5, 10}` on CORNERS (WORD-COST-1's U1 at the record's point: `4.6192` and `1`), and the group squared
  charge `R_A` from the measured orbit shares (WORD-COST-3's A line: `16/3` wherever G6 (a) holds), at every
  `(chi, h)`.
- **Campaign 131, the rates on three copies when the read drifts:** class rates `(Gamma_1, Gamma_2, Gamma_3)` at
  `L = 12` under (i) a width ramp `h_t = h (1 + eta t/T_b)`, `eta` in `{0.1, 0.5}`; (ii) a spin axis turned off the
  diagonal by `epsilon t` per beat, `epsilon` in `{1e-3, 1e-2}`; (iii) the plane's speed `d` in `{0, +2}`. Hand
  reading, before the run: T1 and T2 need only that the Kraus operators are diagonal in position and lie on one class
  of sites, so (i) and (ii) leave `Gamma_2 = Gamma_3 = 0`; only (iii), a drift of the read's place, can move them.

## 9. Plants

plants: each must turn its named gate red. A plant **fails** if its gate stays green, and then the run is FAULT.
Each landing value below is from the record or from section 2's algebra.

| plant | gate | the failing outcome it must produce | nonzero in |
|---|---|---|---|
| P1 a T-odd generator, `t = 0.3` on `sigma_y` (`dilated_read.rs`'s plant) | G6 (c), G3 | the identity reads `0.10` to `0.41` instead of `0` | every frame of both sectors; the net moves only at `p ≠ 0.5` |
| P2 the kept axis damped, `diag(e, e, 0.97)` | G7, G1 | the origin pays `0.0305` per read instead of below `1e-15` | WC CORNERS states 0 and 1, and every HALF16 mode |
| P3 the pump substituted for the read (`f -> f + a (n - f)`) | G0 (i) | `bloch(n, e) 0 = 0` and the plant gives `a n`: off by `a = 0.01` | every state |
| P4 floor 4's plane read at the record's width (`Channel::Global` weights on the plane) | G4 | `Gamma_1` near half of `1.194707e-1` at first order, off by about `6e-2` | the read's class, all 1296 modes |
| P5 floor 1's axis at `chi = 61°` in the gate path | G1 | `rho_ss` off `0.113704892949` by far more than `1e-12` | every HALF16 mode |
| P6 the read placed one sub-step late (WORD-COST-2's plant (i)) | G1 | `F(5) = 0.3994`, not `0.333334` | every mode |
| P7 the two-sector width doubled in the shared path (`kappa -> 2 kappa`) | G2 | `A_phys(10|01)` off `+1.152116e-3` by more than `1e-4` relative | both sectors, every frame |
| P8 at `p = 1` the read damps the population, not the coherence | G7 | the edge's net moves off `0` | both sectors, every frame |

## 10. Branches (exactly one fires; first that applies)

- **FAULT.** Any of G0 to G8 red, or any plant not convicted. Nothing is read.
- **SPLIT.** All gates green except that a floor's headline (G1 to G5) is red through the shared path while that
  floor's inline code reproduces it. That floor's read is a different object from the class: it is named, with the
  operator it uses, as campaign 75's deliverable allows ("or the two named as different objects").
- **CLASS-BROKEN.** All gates green, and R1, R2, R3 or R4 fails at an admissible grid point. The report names the
  floor, the read and the grid point, and the forced result that fails there.
- **ONE.** All gates green, and R1 to R4 hold at every grid point. Every floor's read is one operator through one
  function, and every forced result holds across the admissible class; the members differ only in the sizes of
  section 8.

## 11. Prediction

**ONE.** The gates hold by the algebra of sections 2 and 3, with floor 4's plane width recorded as
`2 exp(-h) - 1`. R1 holds: the excess is first order in the read's shift for any fixed member, so it is linear in the
offset at every `(p, kappa)`. R2 holds for every `chi ≠ 0`. R3 holds within its derived bar. R4 holds: near the
origin the turn per beat goes as `|q|^2` and the rate as its square for every member. The sizes of section 8 move
with `chi`, `e`, `delta`, `a` and `K`; campaign 117 owes the values the first frame gives, all five of them.

## 12. What the record cannot supply here

- A kernel axis for WC, and tiers TS and MR (section 5). Floors 2 to 4 read on the referee until they exist.
- A Lean statement of the flavour carrier's share theorem (HELD-CHARGE-1 Part A is on paper, verified by G-THM).
- Which `(chi, e)`, `delta`, `a`, `K` the first frame gives: campaign 117.

misfits: M-SPINE-UNREAD (contacted and met: section 0 names every spine theorem for the subject, states that
none mentions the read, makes each a gate, reads the closed group and never the lone member, and reads the hypothesis
`Phi k ≠ 0` as the edge G7), M-PLANT-OBS (each plant's landing value is from the record or section 2's algebra, on the
carrier of record), M-PLANT-SECTOR (each plant's nonzero states named in its row), M-VOLUME-SCALE (contacted: the
carriers are lattices of 2, 16 and 32 per axis and V-C at `L = 12`; the modes do not couple on floors 1 and 5, and
floor 4 reads ratios at fixed `L`, T5), M-DEVICE-CLASS (contacted: WC's lane is held to the kernel's bits, WCG7; TS and
MR owe the same).

witness: orbitShare_five (Step 3: the group's third; read-free, a gate)
witness: orbitShare_ten (Step 3: the group's two thirds; a gate)
witness: no_single_third (Step 9: the lone member; the stake reads the group)
witness: frame_read_backward (Step 4: every invertible read)
witness: one_frame_apart (Step 5: the two sectors)
witness: no_change_no_matter (Step 5: G3's A4 constructs its constant read)
witness: step6_sixteen (Step 6)
witness: cut_same_walk (Step 12)
witness: offset_conjugate (Step 12)
witness: corner_phase (Forced)
witness: Phi_corner (Forced)
witness: origin_no_turn (Forced: with `R_n(e) n = n`, G7)
witness: corner_thirds (Forced: G6 (a))
witness: corner_alone (Forced)
witness: forced_iff (Forced: G6 (b))
witness: reading_forced (Forced: G6 (b))
witness: squared_charge (Forced: section 8's `R_A`)
witness: J_even (Locks)
witness: J_zero_sum (Locks)
witness: J_sq (Locks: G6 (d))
witness: antiparticle_frame (Locks: its hypothesis `theta U^-1 = U` is constructed by `n_y = 0`, G6 (c))
