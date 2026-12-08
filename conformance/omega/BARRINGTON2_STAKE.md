# BARRINGTON-2 stake: does the walk carry its own controller?

Drafted 2026-12-08 (pre-review; not frozen). Sequel to `conformance/omega/BARRINGTON1_STAKE.md` and `BARRINGTON1_RESULTS.md`, following the research lead's question of 4 December 2026. No code, no build and no run of BARRINGTON-2 precede this draft.

## Spine witnesses and misfit contacts

witness: `CIRISHolon.StraightLine.frame_zero`
witness: `CIRISHolon.StraightLine.frame_one`
witness: `CIRISHolon.StraightLine.frame_two`
witness: `CIRISHolon.StraightLine.frame_moves_one_cell`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.hopPerm`
witness: `CIRISHolon.StraightLine.reach_onsite`
witness: `CIRISHolon.StraightLine.step4_frame_read_backward`
witness: `CIRISHolon.Locks.antiparticle_frame`
witness: `CIRISHolon.Read.read`
witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.Read.read_order_adj`

misfits: `M-SPINE-UNREAD`, `M-PLANT-OBS`, `M-PLANT-SECTOR`, `M-CONTROL-CANNOT-FAIL`, `M-BOUND-HYPOTHESIS-UNMET`, `M-HOMOG`, `M-VOLUME-SCALE`, `M-COND-PROBE`, `M-EXTRAPOLATED-HOLE`, `M-LOOP-BLIND`, `M-DEVICE-CLASS`, `M-NONBIJECTIVE-STEP`, `M-PROBE-EIGENSTATE`, `M-TAG-AS-PROPERTY`, `M-SCREEN-SCOPE-UNSTATED`, `M-SORTS-NOT-SEPARATES`, `M-GAUGE-LAUNDER`, `M-MAINTENANCE-LENS`

**What the spine proves and what this stake reads.** `StraightLine.lean` proves that the frame is five sub-steps `a b c b a` (`frame_zero`, `frame_one`, `frame_two`), that every hop is a bijection (`hopPerm`), that one frame moves a pattern at most one cell on every axis (`frame_moves_one_cell`, `cone_frames`), that any on-site operation has reach zero (`reach_onsite`), and that travel-then-read inverts to mirrored read-then-travel (`step4_frame_read_backward`, `Locks.antiparticle_frame`). `Read.lean` proves that the read `R_n(e) v = e v + (1 - e) (n . v) n` is a contraction that equals a mixture of identity and a half-turn (`read_mixture`) and reverses cleanly against any travel (`read_order_adj`). None of these theorems decides whether two things meeting on the walk implement a controlled frame, entangle, generate a universal gate set with the 32-grid frames, or run a NAND tree unaided. Those four questions are what this campaign reads.

## The question, in one piece

BARRINGTON-1 (`conformance/omega/BARRINGTON1_RESULTS.md`) proved on exact 32-grid arithmetic that one two-component thing, steered by frames chosen from outside the walk, evaluates every complete NAND tree of depth `d` in `6 * 4^d - 5` frames (NC1; credited to Barrington 1989 and Ablayev, Moore and Pollett 2002). Left alone at one mode, one thing repeats powers of one frame, and powers of one frame commute.

BARRINGTON-2 asks whether the controller lives inside the walk. Using only the walk's own operations — its single-thing frames on the 32-grid, its spin-conditioned hops, its read, and the record's on-site contact interaction between two things at one cell — with a fixed, finite, input-independent schedule and nothing outside reading or choosing step by step, does one thing's state select which frame another thing receives?

## Carrier

1. **Single-thing space and frames.** Each thing carries a two-component complex state `(u, d) in C^2` on the periodic cubic lattice of half-cells (`engine/crates/holon-closure/src/walk3.rs`, `Walk3`; `StraightLine.lean`, `frame_zero`). In momentum space on the 32-grid (`k = 2 pi m / 32`, `m in {0..31}^3`), one frame is `U(k) = A B C B A in SU(2)` with `A = exp(-i k_1 s_1 / 2)`, `B = exp(-i k_2 s_2 / 2)`, `C = exp(-i k_3 s_3)` (`frames_exact.rs`, `frame::<32>`). BARRINGTON-1's three frames and commutator on the 32-grid are:
   - `a = U(8, 0, 0) = -i s_1` (half-turn about axis 1),
   - `x = U(0, 0, 2) = exp(-i (pi/8) s_3)` (eighth-turn about axis 3),
   - `y = U(0, 4, 0) = exp(-i (pi/4) s_2)` (quarter-turn about axis 2),
   - `c = U(0, 0, 24) = i s_3 = y a y^-1` (half-turn about axis 3), with `c^-1 = U(0, 0, 8) = -i s_3`,
   - auxiliary 32-grid half-angle frames: `U(0, 0, 1) = exp(-i (pi/16) s_3)`, `U(0, 2, 0) = exp(-i (pi/8) s_2)`, `U(0, 0, 28) = exp(+i (pi/4) s_3)`, `U(0, 0, 4) = exp(-i (pi/4) s_3)`.
   All single-thing frames live in the exact cyclotomic ring `Z[zeta][1/2]`, `zeta = exp(2 pi i / 64)` (`Cyc<32>` in `frames_exact.rs`), with every frame reduced to lowest power-of-two denominator `2^e`.

2. **Two-thing and `(n+1)`-thing Hilbert space.** Two things A and B occupy `(C^2)_A (x) (C^2)_B = C^4` (basis order `|00>, |01>, |10>, |11>`, where `|0>` is the `+1` eigenstate of `s_3` and `|1>` is the `-1` eigenstate). For a depth-`d` NAND tree with `n = 2^d` inputs, the carrier is the full `2^(n+1)`-dimensional joint state space `(C^2)^(x n)_{ctrl} (x) (C^2)_B`: `n` control things `A_0 .. A_{n-1}` carrying the input bits and `1` target thing `B`. No classical branch reads any input bit during evolution; the schedule acts as a fixed sequence of 1-thing and 2-thing unitaries on the joint state vector (`M-COND-PROBE`, `M-TAG-AS-PROPERTY`).

3. **How the record couples two things at one cell.** Two mechanisms exist on the record, and both yield the same two-thing spin operator at coupling `g`:
   - **Gauge contact behind the `0.0205` price (`conformance/unify/LORENTZ1_STAKE.md` §2, `LORENTZ2_RESULTS.md`, `LORENTZ3C_ROUTE_R.md`).** Minimal coupling attaches a Peierls phase `exp(-i e (+- alpha_s) A_a)` to each sub-step `s` and an on-site scalar phase `exp(-i e phi(x))` after each frame (`M = exp(-i e phi(x)) U[A]`). The `0.0205` slowing (`X_F = 0.0205139` per unit of `e^2`) is the one-loop self-energy from those vertices and their equal-time contact term (`D(0)`). Between two walkers A and B at one cell `x`, the equal-time scalar contact term applies an on-site occupancy phase `K_occ(2 g) |x_A, s_A; x_B, s_B> = exp(-i 2 g delta_{x_A, x_B}) |x_A, s_A; x_B, s_B>`. Sandwiched between the walk's own spin-conditioned axis-3 hop `S_3(1)` and its inverse `S_3(-1)` (`StraightLine.hopPerm`) on two co-located walkers, `|00>` meets at `x + e_3` and `|11>` meets at `x - e_3`, while `|01>` and `|10>` separate to opposite half-cells and receive phase `1`. Returning by `S_3(-1)` leaves both walkers at `x` with spin unitary
     `S_3(-1) K_occ(2 g) S_3(1) = exp(-i g) K(g)`, where `K(g) = exp(-i g s_3 (x) s_3)`.
     The equal-time link contact on axis 3 produces `K(g)` directly at one site.
   - **Reversible two-thing read (`lean/CIRISHolon/Read.lean`, `conformance/omega/ANTIPARTICLE_FRAME1_RUN.md`).** The bare read `R_n(e)` is a contraction (`Read.read_contracts`), not unitary (`M-NONBIJECTIVE-STEP`). Its reversible two-thing dilation (`Read.read_mixture`, `PRIOR_ART.md` row C38) is the on-site unitary `U_read(n, g) = exp(-i g (n . s_A) (x) (m . s_B))` with `cos(2 g) = e`. Taking `n = m = e_3` gives `K(g) = exp(-i g s_3 (x) s_3)` directly, and conjugating B by `y` maps `m = e_3` to `m = e_1` (`s_x`), reproducing `R_{e_3}(cos 2g)` when B starts in `|0>_B` and is traced out.

   **What is not derived on the record.** `LORENTZ1` to `LORENTZ3C` compute the single-walker one-loop slowing `X_F = 0.0205139` per unit of `e^2`, not a fixed two-walker discrete-time contact angle `g`; `Read.lean` proves its laws for all `e in [0, 1]` (`g in [0, pi/4]`) without fixing one `g`. This stake therefore runs **two arms** under the same operator `K(g) = exp(-i g s_3 (x) s_3)`:
   - **Arm E (exact ring, `g = pi/4`, corresponding to keep `e = cos(2 g) = 0`).** `K(pi/4) = diag(e^{-i pi/4}, e^{+i pi/4}, e^{+i pi/4}, e^{-i pi/4})` lies in `Z[zeta^8][1/2]`, a sub-ring of BARRINGTON-1's `Z[zeta][1/2]` (`zeta = exp(2 pi i / 64)`). Every step of C1 to C4 runs in exact checked integer arithmetic (`Cyc<32>`, narrowed to `Cyc<16>` for C1's `C(x)` and `Cyc<8>` for C4).
   - **Arm R (record-price contact, `g = X_F = 0.0205139`, from `LORENTZ3C_ROUTE_R.md`).** `exp(-i X_F)` leaves `Z[zeta]`, so Arm R runs in IEEE-754 `f64` and replaces each `K(pi/4)` block by `m = 38` consecutive contact steps `K(X_F)^38`, where `38 = round((pi/4) / X_F)` (`38 X_F = 0.7795282`, residual `delta = pi/4 - 38 X_F = 0.0058700 rad`). Its derived quantization bar is the half-step bound `B_1 = g / 2 = 0.010257`.

   **Misfit discharge for the contact term.** `M-EXTRAPOLATED-HOLE` is answered: `K(g)` is a unitary phase operator on `C^4` with bounded spectrum on the unit circle (no attractive potential hole and no fitted tail); `M-HOMOG` is answered: two walkers interact exclusively at co-location `x_A = x_B` (spatial inhomogeneity of the two-body coincidence diagonal); `M-VOLUME-SCALE` is answered: every schedule has finite reach bounded by `cone_frames` (one cell per frame, and `S_3(1)` then `S_3(-1)` stays within `+-1` half-cell of the origin on a lattice of side `L >= 4`, with zero finite-volume wrap-around).

## Fixed schedules and hand predictions (before any run)

Every schedule below is fixed, finite, and input-independent, using only 32-grid frames and positive-coupling `K(+g)`:

1. **Controlled-`c` (`c = U(0, 0, 24) = i s_3`):**
   `W(c) = (I_A (x) U_B(0, 0, 28)) K(g)` (1 contact block, 1 single-thing frame).
   At `g = pi/4`: `|00> -> 1`, `|01> -> 1`, `|10> -> +i`, `|11> -> -i`, equal to `C(c) = |0><0|_A (x) I_B + |1><1|_A (x) c_B` with zero global phase.
2. **Controlled-`c^-1` (`c^-1 = U(0, 0, 8) = -i s_3`):**
   Since `a_A s_{3,A} a_A^-1 = -s_{3,A}`, `(a_A (x) I_B) K(+g) (a_A^-1 (x) I_B) = K(-g)`. Thus
   `W(c^-1) = (a_A (x) U_B(0, 0, 4)) K(g) (a_A^-1 (x) I_B)` (1 contact block, 3 single-thing frames; only `+g` is used).
   At `g = pi/4`: equals `C(c^-1)` with zero global phase.
3. **Controlled-`a` (`a = U(8, 0, 0) = -i s_1`):**
   Because `a = y^-1 c y`,
   `W(a) = (I_A (x) y^-1) W(c) (I_A (x) y)` (1 contact block, 3 single-thing frames).
   At `g = pi/4`: equals `C(a)` with zero global phase; `W(a)^-1 = (I_A (x) y^-1) W(c^-1) (I_A (x) y)`.
4. **Controlled-`y` (`y = U(0, 4, 0) = exp(-i (pi/4) s_2)`):**
   Set `V_y = U(0, 2, 0) = exp(-i (pi/8) s_2)`, which satisfies `a V_y a^-1 = V_y^-1` and `V_y^2 = y`. Then
   `W(y) = (I_A (x) V_y) W(a) (I_A (x) V_y^-1) W(a)^-1` (2 contact blocks, 8 single-thing frames).
   At `g = pi/4`: on `|0>_A`, `V_y I V_y^-1 I = I`; on `|1>_A`, `V_y a V_y^-1 a^-1 = V_y^2 = y`. Zero global phase.
5. **Controlled-`x` (`x = U(0, 0, 2) = exp(-i (pi/8) s_3)`):**
   Set `V_x = U(0, 0, 1) = exp(-i (pi/16) s_3)` (in `Z[zeta^2][1/2]`), which satisfies `a V_x a^-1 = V_x^-1` and `V_x^2 = x`. Then
   `W(x) = (I_A (x) V_x) W(a) (I_A (x) V_x^-1) W(a)^-1` (2 contact blocks, 8 single-thing frames).
   At `g = pi/4`: on `|0>_A`, `I`; on `|1>_A`, `V_x^2 = x`. Zero global phase.

**Hand predictions for Arm R (`g = X_F = 0.0205139`, `m = 38`, `delta = 0.0058700`):**
- `||W_R(a) - C(a)||_2 = ||W_R(c) - C(c)||_2 = 2 sin(delta / 2) = 0.0058700 <= B_1 = 0.010257`.
- `||W_R(y) - C(y)||_2 = 2 sin(delta) sin(pi/8) = 0.004493 <= B_1`.
- `||W_R(x) - C(x)||_2 = 2 sin(delta) sin(pi/16) = 0.002290 <= B_1`.

**Hand predictions for C2 (Makhlin invariants `(G_1, G_2)` and Kraus–Cirac maximum concurrence `C_max`):**
With Bell basis `Q = (1 / sqrt 2) [[1, 0, 0, i], [0, i, 1, 0], [0, i, -1, 0], [1, 0, 0, -i]]`, `U_B = Q^dagger W Q`, `m(W) = U_B^T U_B`, `G_1 = tr^2(m) / (16 det W)`, `G_2 = (tr^2(m) - tr(m^2)) / (4 det W)`:
- `W(a)`, `W(c)`, `K(pi/4)` (Arm E): `(G_1, G_2) = (0, 1)`, `C_max = 1` (perfect entangler).
- `W(y)` (Arm E): `(G_1, G_2) = (1/2, 2)`, `C_max = 1 / sqrt 2 = 0.7071` (partly entangling).
- `W(x)` (Arm E): `(G_1, G_2) = ((2 + sqrt 2)/4, (4 + sqrt 2)/2)`, `C_max = sin(pi/8) = 0.3827` (partly entangling).
- `K(X_F)` (Arm R, 1 contact): `G_1 = 0.998318`, `G_2 = 2.996636`, `C_max = 0.041016` (partly entangling).
- `W_R(a)` (Arm R, 38 contacts): `G_1 = 1.378e-4`, `G_2 = 1.000276`, `C_max = 0.999931` (partly entangling, near-perfect).

**Hand prediction for C4 readout (`M-PROBE-EIGENSTATE`, `M-MAINTENANCE-LENS`):**
Because `c = i s_3` acts on `|0>_B` only by global phase `i`, the fixed C4 schedule brackets BARRINGTON-1's `nand_tree(d, 0)` with `y = U(0, 4, 0)` before and `y^-1 = U(0, 28, 0)` after on thing `B`. Since `y^-1 I y = I` and `y^-1 c y = a = -i s_1`, starting `B` in `|0>_B` sends `|w>_{ctrl} (x) |0>_B` to `|w>_{ctrl} (x) |0>_B` when `NAND_d(w) = 0` and to `|w>_{ctrl} (x) (-i |1>_B)` when `NAND_d(w) = 1`. The two outcomes are orthogonal (`P(|1>_B) = 0` against `1`). Every `Instr::Fixed(f)` of `nand_tree(d, 0)` acts as `I_{ctrl} (x) U_B(m_f)`, every `Instr::Pick(i, c, id)` acts as `W_{A_i -> B}(c)`, and every `Instr::Pick(i, c^-1, id)` acts as `W_{A_i -> B}(c^-1)`. At depth `d = 2`: `4` control things + `1` target (`32` amplitudes), `16` inputs, `91` Barrington instructions (`16` controlled blocks, `75` fixed frames) plus `y` and `y^-1`. At depth `d = 3`: `8` control things + `1` target (`512` amplitudes), `256` inputs, `379` Barrington instructions (`64` controlled blocks, `315` fixed frames) plus `y` and `y^-1`. All gates of C4 in Arm E lie in `Z[zeta^4][1/2]` (`Cyc<8>`).

## Views

- **V1 (exact 4x4 operator view, Arm E).** Reduced canonical entries `(e, c[0..N])` of `W(a)`, `W(x)`, `W(y)`, `W(c)` in `Z[zeta][1/2]` (`Cyc<16>` for `W(x)`, `Cyc<8>` for `W(a), W(y), W(c)`), compared entry-for-entry against target `C(f)`.
- **V2 (operator-norm view, Arm R).** Largest singular value `||W_R(f) - C(f)||_2` over `f in {a, x, y, c}` in `f64`.
- **V3 (entanglement invariant view).** Exact `(G_1, G_2)` in `Z[zeta][1/2]` and Kraus–Cirac maximum concurrence `C_max(W)` (`1` if `0` lies in the convex hull of the four eigenvalues `{e^{i phi_j}}` of `m(W)`, else `sin(Delta / 2)` where `Delta < pi` is their minimal arc span on the unit circle).
- **V4 (group-closure and algebra view).** Exact reduced denominator exponent `e` of `tr(w)` for `w = y x y^-1 x`, exact commutator `[w, c w c^-1]`, exact Pauli-conjugation check on all 15 non-identity two-qubit Paulis, and exact BFS group closure of `<a, y, x>` in `SU(2)` (cap `10,000`) and of the full two-thing set `G` in `PSU(4)` (cap `50,000`, projective canonicalization by dividing by the first nonzero entry or squaring to the adjoint `SO(15)` representation on the 15 traceless Paulis).
- **V5 (full `(n+1)`-thing state-vector view, C4).** Complete `2^(n+1)`-amplitude state vector after the fixed schedule on every computational basis input `w in {0 .. 2^n - 1}`, plus the `B`-spin probability `P(|1>_B)` and the control-register marginal fidelity `|<w|rho_{ctrl}|w>|`.

## Kernel tier and referee

Per `CLAUDE.md`, the instrument runs on the hand-written WebAssembly kernel and Rust is the bit-for-bit referee (never the sole instrument):

- **Kernel tier: Tier B2 (`engine/kernel/src/85_barrington2.wat`, host harness `engine/kernel/gate_barrington2.mjs`).** Hand-written WebAssembly text implementing exact `Cyc<N>` (`N in {8, 16, 32}`) arithmetic with checked `i64` overflow traps, 4x4 matrix products `Mx4<N>`, exact `(G_1, G_2)` in the Bell basis, exact `PSU(4)` / adjoint-Pauli BFS closure, exact `2^(n+1)` state-vector evolution for Arm E, and IEEE-754 `f64` evolution for Arm R, exporting state digests (FNV-1a 64) and result buffers. An optional WebGPU acceleration shader (`engine/kernel/gpu/barrington2.wgsl`) for the depth-3 input sweep and BFS closure is admitted only if bit-identical to the WASM kernel on all exact integer outputs (Arm E) and carries its declared device class on `f64` outputs (`M-DEVICE-CLASS`).
- **Bit-for-bit referee: `engine/crates/holon-closure`** (`src/frames_exact.rs` extended with `Mx4<N>` and `StateVec<N>`, `src/barrington2_ref.rs`, and `examples/barrington2.rs`). Built following BARRINGTON-1's exact checked-integer pattern; every kernel output is compared bit for bit against this referee before any staked read is taken (G0).

## Theorem hypotheses constructed by the instrument

To discharge `M-BOUND-HYPOTHESIS-UNMET`, every cited theorem's hypotheses that the instrument constructs and gates are listed here:

| theorem | hypotheses required | how the instrument constructs and gates each hypothesis |
|---|---|---|
| `StraightLine.frame_zero`, `cone_frames`, `hopPerm` | five-step palindrome `a b c b a`, bijective hops `S_a(n)`, reach `<= 2` half-cells per frame | G1 verifies exact unitarity (`M M^dagger = I`), G2 matches `walk3::frame_matrix`, G4 constructs `S_3(-1) K_occ(2 g) S_3(1)` on the lattice and checks zero leakage outside the initial cell |
| `Read.read_mixture`, `Locks.antiparticle_frame` | unit axis `n`, keep `e = cos(2 g) in [0, 1]`, reversible two-thing unitary `U_read(n, g)` | G2 constructs `U_read(n, g)`, traces out `|0>_B`, and checks agreement with `Read.read n (cos 2g) v` to `<= 1e-12` on all 3 axes and 3 basis vectors |
| Brylinski and Brylinski (2002), Theorem 4.1 | (1) full single-qubit group `SU(2)` (or dense subgroup); (2) one imprimitive (`C_max > 0`) two-qubit gate `V in U(4)` | (1) V4 constructs `w = y x y^-1 x` from 32-grid frames, verifies `tr(w)` has reduced denominator `e >= 1` in `Z[zeta][1/2]` (non-algebraic-integer trace => infinite order) and `[w, c w c^-1] != I_2` (two distinct 1-parameter subgroups in `SU(2)` => dense in `SU(2)`); (2) C2 constructs `V` (`W(a)` / `K(X_F)`) and verifies `C_max(V) > 0` |
| Solovay–Kitaev (Kitaev 1997; Dawson–Nielsen 2006) | finite gate set `G` closed under inverses generating a dense subgroup of `SU(d)` | Every generator's exact inverse (`a^-1, y^-1, x^-1, W(a)^-1` / `K(g)^-1`) is explicitly constructed from 32-grid frames (`U(-k)`) and `a_A K(g) a_A^-1 = K(-g)`, gated by G1 and G7 |
| Gottesman–Knill (Gottesman 1998) | every generator normalizes the `n`-qubit Pauli group (Clifford group) | V4 tests conjugation of all 15 non-identity two-qubit Paulis by every generator and verifies exact finite closure `<= 11,520` in `PSU(4)` (exercised on plant P2) |
| Barrington (1989); Ablayev, Moore and Pollett (2002) | commutator `c = a b a^-1 b^-1` conjugate to `a`, `c != +-1`, `a c a^-1 = c^-1`, controlled leaf gates acting coherently on target `B` | G7 verifies the triple on the 32-grid; C1 constructs `W(c)` and `W(c^-1)`; G5 verifies coherent superposition evolution on `|+>^(x 4) (x) |0>_B` |

## Gates

All gates G0 to G7 must pass green and all plants P1 to P7 must be convicted before any staked line C1 to C4 is read.

- **G0 (kernel against referee, bit for bit).** Every exported integer coefficient, reduced exponent `e`, FNV-1a 64 state digest (Arm E), and IEEE-754 `f64` bit pattern (Arm R) of the Tier B2 WebAssembly kernel equals the Rust referee with `0` differing bits (EXACT).
- **G1 (unitarity and determinant).** Every 32-grid frame satisfies `M M^dagger = I_2` and `det(M) = 1` EXACT; every two-thing schedule `W` satisfies `W W^dagger = I_4` and `det(W) = 1` EXACT in Arm E, and `||W W^dagger - I_4||_max <= 1e-12` in Arm R.
- **G2 (frame and read consistency).** At all `32,768` modes of the 32-grid, `frame::<32>(32, m).to_f64()` matches `walk3::frame_matrix(k)` to `<= 1e-12` per entry; tracing `|0>_B` from `U_read(n, g)` matches `Read.read n (cos 2g) v` to `<= 1e-12` on all 9 axis-vector pairs `(n, v)` at `g = pi/4` and `g = X_F`.
- **G3 (zero integer overflow).** Every checked `i64` arithmetic operation in the run finishes with `0` overflows (EXACT).
- **G4 (contact from spin-conditioned hop).** On the axis-3 lattice slice, `S_3(-1) K_occ(2 g) S_3(1)` on co-located A and B matches `exp(-i g) K(g)` EXACT in Arm E and to `<= 1e-12` in Arm R, with `0` (EXACT) / `<= 1e-12` amplitude outside the initial cell after `S_3(-1)`.
- **G5 (coherent superposition / input-independence).** Applying the fixed depth-2 C4 schedule to `2^-2 sum_{w=0}^{15} |w> (x) |0>_B` matches the coherent sum of the 16 individual basis outputs `2^-2 sum_{w=0}^{15} |w> (x) |psi_B(w)>` with `0` difference (EXACT in Arm E) and `<= 1e-12` in Arm R.
- **G6 (Makhlin invariant gauge invariance and SWAP calibration).** Conjugating `K(pi/4)` and `W(x)` by 10 fixed pairs of 32-grid local frames leaves `(G_1, G_2)` unchanged EXACT in Arm E and to `<= 1e-12` in Arm R (`M-GAUGE-LAUNDER`); on `SWAP`, `(G_1, G_2) = (-1, -3)` EXACT and `C_max = 0`.
- **G7 (BARRINGTON-1 triple regression).** On the 32-grid, `(a, x, y) = (U(8,0,0), U(0,0,2), U(0,4,0))` satisfies `c = a b a^-1 b^-1 = y a y^-1 = U(0,0,24)`, `a c a^-1 = c^-1`, and `U(-k) U(k) = I_2` for all program frames EXACT.

## Plants

Every plant runs on the carrier of record, names the sector it is nonzero in (`M-PLANT-SECTOR`), states its landing value computed on paper (`M-PLANT-OBS`), and names the exact outcome that counts as it FAILING (`M-CONTROL-CANNOT-FAIL`).

- **P1 (zero contact, `g = 0`).** Carrier: two-thing schedule `W(a)` with `K(0) = I_4`, evaluated on `C^4` and on depth-2 C4; nonzero in the entangled two-qubit sector `span{|00> - |11>, |01> - |10>}` where `K(g)` acts. On paper: `W(a)|_{g=0} = I_A (x) exp(+i (pi/4) s_1)`, `||W(a)|_{g=0} - C(a)||_2 = 2 sin(3 pi / 8) = 1.8478`, `(G_1, G_2) = (1, 3)`, `C_max = 0`, and C4 returns one input-independent state on all 16 inputs (`NAND_2` takes `0` on 9 inputs and `1` on 7, so `max_w |P(|1>_B) - NAND_2(w)| >= 0.5`). Must fire `C1-MISS` (and `C1-R-MISS`), `C2-PRODUCT` (and `C2-R-PRODUCT`), and `C4-MISS` (and `C4-R-MISS`). **FAILS** if `||W(a)|_{g=0} - C(a)||_2 < 1.0`, if C2 fires anything other than `C2-PRODUCT`/`C2-R-PRODUCT`, or if C4 passes.
- **P2 (quarter-turn `x_plant = U(0, 0, 4)` in place of eighth-turn `x = U(0, 0, 2)`).** Carrier: single-thing set `{a, y, x_plant}` on `SU(2)` and two-thing set `{a_A, y_A, x_{plant,A}, a_B, y_B, x_{plant,B}, W(a)}` on `SU(4)`; nonzero in the non-Clifford magic sector where the eighth-turn leaves the Pauli group. On paper: `<a, y, x_plant>` closes to the binary octahedral group `2O` of exact order `48` (all traces have `e = 0`), every two-thing generator normalizes the 15 Paulis, and exact BFS closure in `PSU(4)` terminates at order `11,520`. Must fire `C3-CLIFFORD`. **FAILS** if `<a, y, x_plant>` exceeds order `48`, if `PSU(4)` closure exceeds `11,520`, or if C3 fires `C3-UNIVERSAL`.
- **P3 (dropped single-thing frame in `W(c)`).** Carrier: `W(c)` with `U_B(0, 0, 28)` replaced by `I_2`; nonzero in the `|0>_A` control sector where `B` must stay unchanged. On paper: `W_plant(c) = K(pi/4)`, giving `||W_plant(c) - C(c)||_2 = 2 sin(pi/8) = 0.7654` (and `min_phi ||W_plant(c) - e^{i phi} C(c)||_2 = 0.7654`). Must fire `C1-MISS` and `C1-R-MISS`. **FAILS** if `||W_plant(c) - C(c)||_2 < 0.5` or if C1 fires `C1-EXACT`, `C1-PHASE`, or `C1-R-BAR`.
- **P4 (un-recombined hop on G4).** Carrier: two co-located walkers stepped by `S_3(1)` and `K_occ(2 g)` without `S_3(-1)`; nonzero in the off-origin half-cell sector `|x_A - x_0| = 1`. On paper: total weight outside `x_0` is `1.0`. Must turn G4 RED. **FAILS** if G4 reports weight `<= 1e-12` outside `x_0` or passes.
- **P5 (bare traced read `R_{e_3}(0)` in place of reversible `K(pi/4)`).** Carrier: the two-thing state `|++>` acted on by the bare contraction `R_{e_3}(0) (x) I_B` instead of `K(pi/4)`; nonzero in the off-diagonal coherence sector `|0><1|_A`. On paper: purity drops from `1` to `1/2` and non-unitarity residual is `1.0`. Must turn G1 RED. **FAILS** if G1 reports residual `<= 1e-12` or passes.
- **P6 (single-bit fault on G0).** Carrier: test-only 1-bit flip injected in the Tier B2 kernel's exported `W(a)` buffer; nonzero in the exported state-digest sector. On paper: `>= 1` differing bit against the Rust referee. Must turn G0 RED. **FAILS** if G0 passes.
- **P7 (classical-branching cheat on G5).** Carrier: a depth-2 evaluator that reads classical bits `w` instead of running `W_{A_i -> B}(c)` coherently, tested on `|+>^(x 4) (x) |0>_B` (measuring `w` in the computational basis and decohering off-diagonal terms `|w><w'|`); nonzero in the cross-input coherence sector `|w><w'|` (`w != w'`). On paper: coherent overlap drops from `1` to `1/16` (error `>= 0.93`). Must turn G5 RED. **FAILS** if G5 passes.

## Kills

- **K-GATE:** Any gate G0 to G7 is red, or any plant P1 to P7 fails to be convicted -> `NOT READ`. Nothing is banked.
- **K-C1:** Both `C1-MISS` (Arm E) and `C1-R-MISS` (Arm R) fire. The walk's own frames and contact term do not build a controlled frame.
- **K-C2:** Both Arm E and Arm R fire `C2-PRODUCT` or `C2-SWAP`. Two things meeting on the walk do not entangle.
- **K-C3:** `C3-CLIFFORD`, `C3-FINITE-NONCLIFFORD`, or `C3-DEGENERATE` fires for `{a, y, x}` plus C1's gate. The walk does not reach universality and stays classically simulable or non-entangling.
- **K-C4:** `C4-MISS` fires in Arm E and `C4-R-MISS` fires in Arm R. The unaided program does not evaluate BARRINGTON-1's NAND tree.

## Staked lines and branches

Every line is graded only when all gates G0 to G7 are green and all plants P1 to P7 are convicted (otherwise every line is `NOT READ`). Within each line, branches are tested in top-to-bottom order; thresholds sit on cell edges (`M-SORTS-NOT-SEPARATES`), and **exactly one branch fires**.

### Line C1 — The controlled frame (`f in {a, x, y, c}`)

**Arm E (`g = pi/4`, exact `Z[zeta][1/2]`):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C1-EXACT** | for all `f in {a, x, y, c}`, `W(f) == C(f)` entry-by-entry in canonical `Z[zeta][1/2]` (`0` error) | the fixed walk schedule acts as the exact controlled frame for `a, x, y, c` with zero global phase |
| **C1-PHASE** | fails `C1-EXACT`, and for all `f in {a, x, y, c}`, `W(f) == exp(i phi_f) C(f)` for some unit phase `exp(i phi_f)` in `Z[zeta][1/2]` | controlled frame up to a fixed global phase |
| **C1-MISS** | at least one `f in {a, x, y, c}` differs from `C(f)` beyond global phase | the fixed schedule does not realize the controlled frame |

**Arm R (`g = X_F = 0.0205139`, `m = 38` contact steps per block, `f64`, derived bar `B_1 = g / 2 = 0.010257`):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C1-R-EXACT** | `max_{f in {a,x,y,c}} ||W_R(f) - C(f)||_2 <= 1e-12` | controlled frame to `f64` precision |
| **C1-R-BAR** | `1e-12 < max_{f in {a,x,y,c}} ||W_R(f) - C(f)||_2 <= 0.010257` | controlled frame within the derived half-step quantization bar `g / 2` |
| **C1-R-MISS** | `max_{f in {a,x,y,c}} ||W_R(f) - C(f)||_2 > 0.010257` | fails the derived contact-step bar |

### Line C2 — Entangling power (graded on `W(a)` in Arm E, and on `K(X_F)` and `W_R(a)` in Arm R; `W(y)` and `W(x)` reported beside)

**Arm E (exact `Z[zeta][1/2]`):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C2-PERFECT** | `0` lies in the convex hull of the eigenvalues of `m(W)` (`C_max = 1`; on the Ising slice `G_1 = 0` and `G_2 = 1` EXACT) | perfect entangler |
| **C2-PRODUCT** | `G_1 = 1` and `G_2 = 3` EXACT (`C_max = 0`) | product gate (no entanglement) |
| **C2-SWAP** | `G_1 = -1` and `G_2 = -3` EXACT (`C_max = 0`) | SWAP-class gate (no entanglement from product states) |
| **C2-PARTIAL** | none of the above (`0 < C_max < 1`) | partly entangling gate |

**Arm R (`f64`, cell edges `1e-6` and `1 - 1e-12`):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C2-R-PERFECT** | `C_max(W) >= 1 - 1e-12` | perfect entangler to `f64` precision |
| **C2-R-PRODUCT** | `C_max(W) <= 1e-6` and `|G_1 - 1| <= 1e-12` and `|G_2 - 3| <= 1e-12` | product gate |
| **C2-R-SWAP** | `C_max(W) <= 1e-6` and `|G_1 + 1| <= 1e-12` and `|G_2 + 3| <= 1e-12` | SWAP-class gate |
| **C2-R-BOUNDARY** | `C_max(W) <= 1e-6` and neither product nor SWAP invariants hold within `1e-12` | near-zero boundary anomaly; reported for amendment |
| **C2-R-PARTIAL** | `1e-6 < C_max(W) < 1 - 1e-12` | partly entangling gate |

### Line C3 — Universality (`G = {a, y, x, a^-1, y^-1, x^-1}` on A and B plus C1's entangling gate `V`)

**Arm E (`V = W(a)`, exact `Z[zeta][1/2]`):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C3-DEGENERATE** | C2 fired `C2-PRODUCT` or `C2-SWAP` | no entangling gate; cannot be universal on two things |
| **C3-CLIFFORD** | C2 is entangling, every generator of `G` maps all 15 non-identity two-qubit Paulis to signed Paulis, and exact BFS closure in `PSU(4)` terminates at order `<= 11,520` | finite Clifford group, classically simulable by Gottesman–Knill |
| **C3-FINITE-NONCLIFFORD** | C2 is entangling, fails `C3-CLIFFORD`, and exact BFS closure in `PSU(4)` terminates at order `<= 50,000` (or `<a, y, x>` closes at order `<= 120`) | finite non-Clifford group; not universal |
| **C3-UNIVERSAL** | C2 is entangling, `w = y x y^-1 x` has reduced trace denominator `e >= 1` in `Z[zeta][1/2]`, `[w, c w c^-1] != I_2`, and exact BFS closure in `PSU(4)` exceeds `50,000` (with `<a, y, x>` exceeding `120` in `SU(2)`) | dense subgroup of `SU(4)`; universal in the Solovay–Kitaev sense |
| **C3-OPEN** | C2 is entangling, BFS in `PSU(4)` exceeds `50,000`, and either `w` has `e = 0` or `[w, c w c^-1] = I_2` | infinite closure reached by another word; printed for amendment |

**Arm R (`V = K(X_F)`, `f64` contact paired with exact 32-grid single-thing frames `{a, y, x, a^-1, y^-1, x^-1}`):**

No floating-point hash-set BFS is used in Arm R; universality is decided by exact single-qubit density of `<a, y, x>` in `Z[zeta][1/2]` combined with Brylinski and Brylinski (2002) Theorem 4.1 on `K(X_F)` and inverse closure `K(-X_F) = a_A K(X_F) a_A^-1`:

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C3-R-DEGENERATE** | C2 fired `C2-R-PRODUCT`, `C2-R-SWAP`, or `C2-R-BOUNDARY` | no entangling gate at `g = X_F` |
| **C3-R-FINITE** | C2 is entangling, and `<a, y, x>` closes at order `<= 120` in `SU(2)` | single-thing frames close to a finite subgroup of `SU(2)` |
| **C3-R-UNIVERSAL** | C2 fired `C2-R-PERFECT` or `C2-R-PARTIAL`, `w = y x y^-1 x` has `e >= 1` in `Z[zeta][1/2]`, `[w, c w c^-1] != I_2`, and `<a, y, x>` exceeds `120` in `SU(2)` | dense subgroup of `SU(4)` at the record's contact price `X_F`; universal in the Solovay–Kitaev sense |
| **C3-R-OPEN** | C2 is entangling, `<a, y, x>` exceeds `120` in `SU(2)`, and either `w` has `e = 0` or `[w, c w c^-1] = I_2` | infinite single-thing closure reached by another word; printed for amendment |

### Line C4 — The unaided program (BARRINGTON-1's NAND trees with control things, all inputs)

**Arm E (exact `Z[zeta^4][1/2]`, depth `d = 2` on all `16` inputs and depth `d = 3` on all `256` inputs):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C4-EXACT** | on all `16/16` inputs at `d = 2` and all `256/256` inputs at `d = 3`, the final `(n+1)`-thing state equals `|w>_{ctrl} (x) |0>_B` (`NAND_d = 0`) or `|w>_{ctrl} (x) (-i |1>_B)` (`NAND_d = 1`) in exact `Z[zeta^4][1/2]` (`0` error) | the unaided walk evaluates the complete depth-2 and depth-3 NAND trees exactly on every input |
| **C4-PARTIAL-DEPTH** | `d = 2` passes `16/16` exact and `d = 3` fails on at least one of the `256` inputs (first failing input printed) | exact at depth 2, fails at depth 3 |
| **C4-MISS** | at least one of the `16` inputs at `d = 2` fails exact equality (first failing input printed) | the unaided schedule fails depth 2 |

**Arm R (`g = X_F = 0.0205139`, `m = 38`, `f64`, depth `d = 2` on all `16` inputs; derived bar `B_4 = (8 g)^2 = 0.02693`; depth `d = 3` on all `256` inputs reported beside):**

| branch | condition (first that applies) | what it says |
|---|---|---|
| **C4-R-BAR** | on all `16/16` inputs at `d = 2`, `|P(|1>_B) - NAND_2(w)| <= 0.02693` and `|<w|rho_{ctrl}|w>| >= 1 - 1e-12` | unaided depth-2 NAND tree meets the derived contact-step bar on all 16 inputs |
| **C4-R-MAJORITY** | fails `C4-R-BAR`, and on all `16/16` inputs at `d = 2`, `|P(|1>_B) - NAND_2(w)| < 1/3` and `|<w|rho_{ctrl}|w>| >= 1 - 1e-12` | correct majority on all 16 inputs, error above the derived bar |
| **C4-R-MISS** | at least one input at `d = 2` has `|P(|1>_B) - NAND_2(w)| >= 1/3` or `|<w|rho_{ctrl}|w>| < 1 - 1e-12` | unaided depth-2 program fails |

## What each outcome says about complexity

BARRINGTON-1 put one two-component thing under externally chosen frames inside NC1, a subclass of P. If BARRINGTON-2 fires `C1-EXACT` (or `C1-R-BAR`), `C2-PERFECT` (or `C2-PARTIAL`), `C3-UNIVERSAL`, and `C4-EXACT` (or `C4-R-BAR`), then the walk's own frames and contact interaction between two things generate a dense subgroup of `SU(2^n)` with fixed, input-independent schedules. Universality puts **BQP** (bounded-error quantum polynomial time) within reach: every uniform polynomial-size quantum circuit compiles into a polynomial-length schedule of the walk's frames and contacts with polylogarithmic gate-approximation overhead by the Solovay–Kitaev theorem, and no external controller inspects intermediate states. **The frame claims nothing about NP.** BQP is not known to contain NP, and neither the walk's non-commuting frames nor its two-thing contact term supplies a polynomial-time solver for NP-complete problems or bears on P against NP. If instead `C3-CLIFFORD` fires, the two-thing walk stays inside the finite Clifford group, which is classically simulable in polynomial time by the Gottesman–Knill theorem and stays inside P without reaching BQP. If `C2-PRODUCT`, `C2-SWAP`, or `C1-MISS` fires, two things on the walk do not steer or entangle one another, and the unaided walk cannot carry a controller at all.

## Credit and prior art

Checked against `PRIOR_ART.md` in this worktree (`M-SCREEN-SCOPE-UNSTATED`: search scope is `PRIOR_ART.md` and `conformance/omega/BARRINGTON1_RESULTS.md` in this worktree; none of the newly added papers below was opened as a PDF here, and their status is bibliographic record until read in full and entered in `PRIOR_ART.md` with BARRINGTON-2's results).

**Convergent prior art (credited by name):**

- **Childs (2009):** A. M. Childs, "Universal computation by quantum walk", *Phys. Rev. Lett.* 102, 180501 (2009), arXiv:0806.1972. Proved that single-particle continuous-time quantum walks on sparse graphs are universal for quantum computation. Absent from `PRIOR_ART.md` (owed to `PRIOR_ART.md` with the results); bibliographic record only.
- **Childs, Gosset and Webb (2013):** A. M. Childs, D. Gosset, and Z. Webb, "Universal computation by multiparticle quantum walk", *Science* 339, 791 (2013), arXiv:1205.3782. Proved that multi-particle quantum walks with local two-particle interactions are universal for BQP on a polynomial-size graph without exponential spatial overhead. Absent from `PRIOR_ART.md` (owed to `PRIOR_ART.md` with the results); bibliographic record only.
- **Lloyd (1995):** S. Lloyd, "Almost any quantum logic gate is universal", *Phys. Rev. Lett.* 75, 346 (1995). Established generic universality of almost any two-qubit interaction plus single-qubit control. Absent from `PRIOR_ART.md` (owed to `PRIOR_ART.md` with the results); bibliographic record only.
- **Brylinski and Brylinski (2002):** J.-L. Brylinski and R. Brylinski, "Universal quantum gates", in *Mathematics of Quantum Computation*, CRC Press (2002), arXiv:quant-ph/0108062. Proved that a two-qubit gate is universal with all single-qubit gates if and only if it is imprimitive (entangling). Absent from `PRIOR_ART.md` (owed to `PRIOR_ART.md` with the results); bibliographic record only.
- **Barrington (1989):** D. A. Barrington, "Bounded-width polynomial-size branching programs recognize exactly those languages in NC1", *J. Comput. Syst. Sci.* 38, 150 (1989). Credited in `PRIOR_ART.md` row C13.
- **Ablayev, Moore and Pollett (2002):** F. Ablayev, C. Moore, and C. Pollett, "Quantum and stochastic branching programs of bounded width", arXiv:quant-ph/0201139 (2002). Credited in `PRIOR_ART.md` row C13.

**Methods and standing credits in `PRIOR_ART.md`:**

- **Makhlin (2002)**, *Quantum Inf. Process.* 1, 243 (arXiv:quant-ph/0002045) for the local invariants `(G_1, G_2)`, and **Kraus and Cirac (2001)**, *Phys. Rev. A* 63, 062309 (arXiv:quant-ph/0011050) for maximum concurrence `C_max(U)` (bibliographic records; to be added to `PRIOR_ART.md`).
- **Kitaev (1997)** and **Dawson and Nielsen (2006)** for Solovay–Kitaev; **Gottesman (1998)** for Gottesman–Knill (bibliographic records).
- **Giles and Selinger (2013)** (`PRIOR_ART.md` row C29) for exact cyclotomic ring arithmetic over `Z[omega][1/2]`.
- **Cedzich, Joye, Werner and Werner (2025)** and **Fillion-Gourdeau, MacLean and Laflamme (2017)** (`PRIOR_ART.md` rows C1 and C2) for the palindromic three-axis walk.
- **Nielsen and Chuang (2000)**, **Kraus (1983)**, and **Stinespring (1955)** (`PRIOR_ART.md` rows C37 and C38) for the phase-damping read and its reversible two-thing unitary dilation.

**What is ours to check:** that the walk's own 32-grid frames (`a, x, y, c`) and the record's on-site contact interaction (`K(pi/4)` in exact `Z[zeta][1/2]`, and `K(X_F)` at step 2's band price `0.0205139`) carry an internal controller, entangle, clear the Clifford boundary through the eighth-turn `x = U(0, 0, 2)`, and run BARRINGTON-1's NAND trees unaided on the Tier B2 WebAssembly kernel, bit for bit with the Rust referee.
