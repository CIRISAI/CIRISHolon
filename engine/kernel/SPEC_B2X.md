# The kernel, X2: the contract for the kernel extension `{E-SHIFT, E-BATH, E-COUP}`

DRAFT, committed alone before review, before any fragment, referee, pin or gate exists. Earlier SPECs stay in force:
nothing here changes a byte of S0 to S4, S1P, S1R or L1, and every transition this tier calls is called unchanged.
Names, offsets and operation order here are binding: the gates compare bits. All fields are little-endian.

## 0. Why, and what was already seen

B2-BRIDGE (`conformance/omega/B2_BRIDGE_RESULTS.md`, `c82466ad`) read the certified kernel against Tier B2 and the QVM and
found where the kernel stops: S1 carries every one-thing frame `U(k)` (`32,768/32,768` modes exact), S1R's own read gives
the coupling `g_S1R(T, t) = arctan(sqrt(h/2))` with `g_max = g_S1R(16, 0) = 0.297123` rad, `0.488276` rad short of `pi/4`,
and no tier carries two spinors. It named the smallest extension set `{E-SHIFT, E-BATH, E-COUP}`
(`B2_BRIDGE_CORRESPONDENCE.md`, section 2). This contract is that extension, written as tier X2, and the read that closes
the bridge: two things carried through the kernel's own transitions, with the coupling carried from `0.297123` rad to
`pi/4`.

**Already seen, so not blind.** Every number below that B2-BRIDGE or BARRINGTON-2 printed is known: B2's exact Arm E
schedules (`BARRINGTON2_RESULTS.md`, `C1-EXACT`: `W(a), W(c), W(c^-1), W(y), W(x)` exact in `Z[zeta][1/2]`), B2 against
the QVM on the `108` distributions of the six Clifford+T two-thing generators (`3.331e-16`), the Arm S table at S1R's four
horizons (`C_max = 0.559883, 0.213999, 0.107937, 0.038259`; `max_f ||W_S(f) - C(f)||_2 = 0.105920, 0.030564, 0.025708,
0.000892` against `g/2 = 0.148561, 0.053917, 0.027037, 0.009567`), and the exact impulse response of S1. What no run has
read: the same generators built by the kernel's own transitions, and the contact at the four widths `h = 1/2, 1, 3/2, 2`
between S1R's domain and `pi/4`.

## 1. The spine

witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.Read.read_contracts`
witness: `CIRISHolon.Read.count_kept`
witness: `CIRISHolon.StraightLine.frame_zero`
witness: `CIRISHolon.StraightLine.frame_moves_one_cell`
witness: `CIRISHolon.StraightLine.reach_onsite`
witness: `CIRISHolon.StraightLine.run_bijective`

`Read.read_mixture` proves the read at keep `e = cos 2g` is `cos^2 g v + sin^2 g flip(n) v`: a mixture of keeping and
flipping. `read_contracts` proves it never lengthens the flavour vector, and `count_kept` that it leaves the count alone.
`StraightLine` proves the frame is the five sub-steps (`frame_zero`), that it moves a pattern one cell per frame
(`frame_moves_one_cell`), that an on-site map adds no reach (`reach_onsite`), and that the run of sub-steps is a bijection
(`run_bijective`). None of these says the read has a reversible form that can be kept. This contract reads that object:
the read's own reversible form `U_read(n, g) = exp(-i g (n . s_A) (x) s_{1,B})` (`PRIOR_ART.md` row C38), whose bath half
`B` is kept as a second spinor instead of traced (E-BATH), driven at the keep the read itself has (E-COUP), with the walk's
own frames moved between modes by an on-site kick (E-SHIFT). The spine theorems are the case it reads: the trace over `B`
must give back `Read.read_mixture`'s map within `tol_short` (gate XG3), and the kick is on-site so the cone of `frame_moves_one_cell`
is kept.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-VOLUME-SCALE, M-LOOP-BLIND, M-HOMOG, M-GAUGE-LAUNDER, M-NONBIJECTIVE-STEP, M-PROBE-EIGENSTATE, M-SCREEN-SCOPE-UNSTATED, M-TAG-AS-PROPERTY, M-INSTRUMENT-NOT-THE-STATEMENT, M-VALIDATED-NOT-WIRED

How each stands: **M-PROBE-EIGENSTATE**, the six probe inputs include `|++>` and `|+0>`, which are not eigenstates of
`s_3 (x) s_3` or of `(n . s_A) (x) s_{1,B}`, so a contact that did nothing would be seen (the basis inputs alone would
only pick up phases). **M-NONBIJECTIVE-STEP**, every X2 call on the register is unitary; the one non-unitary map, the
trace over `B`, is read only inside gate XG3. **M-HOMOG**, E-SHIFT is a uniform on-site kick (`reach_onsite`), the same at
every cell. **M-VOLUME-SCALE**, the carrier is S1's own periodic lattice through its Fourier symbol; no read depends on the
lattice size beyond the 32-grid the frames are defined on. **M-GAUGE-LAUNDER**, the axis alignment `R_y(pi/3)` and the
`y` conjugations are written as calls in every schedule, never folded into a definition. **M-INSTRUMENT-NOT-THE-STATEMENT**
and **M-VALIDATED-NOT-WIRED**, the generators of line LX1 are built from X2's calls by the host programs of section 6, the
same programs the gates run; no generator is supplied as a matrix. **M-LOOP-BLIND**, the word occurs only as the name of
the kernel tier L1 (`b0_loop1.wat`), whose `l1_sincos` this tier calls. **M-TAG-AS-PROPERTY**, "two things" means two
spinors in `(C^2) (x) (C^2)` with their own modes, carried and digested; nothing is labelled two things without that
register. **M-SCREEN-SCOPE-UNSTATED**, prior art is checked against `PRIOR_ART.md` rows C1, C2, C13, C29, C37, C38 and the
papers of section 10.

## 2. What is carried

One register, REG2X, holding two things `A` and `B`, each a spinor at a mode of the 32-grid, in two arms.

- **Modes.** `mA`, `mB`, each an `i32` index `i = m_1 + 32 (m_2 + 32 m_3)`, `m_a = 0..31`, momentum `k_a = 2 pi m_a / 32`
  per cell, `q_a = pi m_a / 32` per half-cell (B2-BRIDGE's encoding `E_1`).
- **The f64 arm.** Four complex amplitudes on `|A, B>` in the order `|00>, |01>, |10>, |11>` (`A` the high bit, as B2's
  `Mx4`), eight `f64` `re, im` in turn.
- **The exact arm.** The same four amplitudes in `Z[zeta][1/2]`, `zeta = exp(i pi / 32)` (`Cyc<32>`, `zeta^32 = -1`):
  a shared exponent `e` (`i32`, amplitudes divided by `2^e`) and four `Cyc<32>`, each 32 `i64` coefficients, kept in lowest
  terms (no `e > 0` with every coefficient even), as `frames_exact::Mx<32>` keeps its entries. Coefficient arithmetic is checked `i64` and
  traps on overflow, as Tier B2's `$chk_add`, `$chk_mul`.

The arms are carried side by side. An f64-arm call that has no exact form (a contact at `h != 2`, any contact on the axis
`n_S1R`) marks the exact arm stale (`stale2x = 1`); `x2_exact_digest` then returns `0` and the exact arm is read again only
after `x2_init`.

## 3. The three extensions, in the kernel's terms

### E-SHIFT: momentum-mode switching

On S1's lattice the kick `M(Delta k): psi(x) -> exp(i Delta k . x) psi(x)` is an on-site phase (`reach_onsite`: no reach is
added). On a mode it moves the mode label and touches no amplitude: `M(Delta m) E_1(m; |psi>) = E_1(m + Delta m; |psi>)`.
X2 carries it as `x2_shift(side, d1, d2, d3)`: `m_a <- (m_a + d_a) mod 32` on the named side, no arithmetic on amplitudes.

The frame on one side, `x2_frame(side)`, applies S1's frame symbol `U(m_side)` to that side's spinor. **It reuses S1
unchanged:** the symbol is the Fourier sum of S1's own one-frame impulse response, which X2 copies from XC3 after the host
has run S1's `x3_init(); x3_step()` (`80_exact3.wat`, unchanged). With `r = (dx, dy, dz)` over the box `[-2, 2]^3` around
XC3's centre `(16, 16, 16)` and `psi_1(r)` the stored integer (amplitude times 16):
- exact arm: `U(m)|0> = (1/16) sum_r zeta^(-(m_1 dx + m_2 dy + m_3 dz)) psi_1(r)` in `Cyc<32>`, the 125 terms in `dz`
  outer, `dy`, `dx` inner, each exponent reduced mod 64; the column `|1>` from `SU(2)`: if `U(m)|0> = (alpha, beta)` then
  `U(m)|1> = (-conj(beta), conj(alpha))`;
- f64 arm: the exact arm's entries converted as `frames_exact::Cyc::to_f64`, `re = sum_j c_j COS32[j]`,
  `im = sum_j c_j SIN32[j]` in `j` order from `0.0`, times `2^(-e)`, with `COS32[j], SIN32[j] = cos, sin (pi j / 32)`
  (`j = 0..31`), the table of section 5.
Applying it: the side's `2 x 2` symbol acts on the side's index of the four amplitudes; each new amplitude is the two
complex products formed first, then their sum (L1's `$l1_ent` order).

### E-BATH: the read's bath kept as a second spinor

S1R carries one thing's flavour `f` and reads it with `Read.read n e f`, `n = n_S1R = (N0, 0, 0.5)`. Its reversible form
couples `A` to a bath spinor `B` started in `|0>`; S1R traces `B` away. E-BATH keeps `B`: it is the register's second
spinor, with a mode of its own, moved by E-SHIFT and framed by `x2_frame(1)` like `A`. The axis alignment that carries
`n_S1R` to `e_3` is S1R's own constants: `R_y(pi/3) = [[N0, -0.5], [0.5, N0]]` (`N0` the double with bits
`0x3FEBB67AE8584CAA`, S1R section 1), applied to `A` by `x2_align(dir)` (`dir = 1`: `R_y(pi/3)`; `dir = 0`: its transpose).
f64 arm only; the exact arm is marked stale (`sqrt 3` is not in `Z[zeta][1/2]`).

### E-COUP: the coherent contact at the read's own keep

S1R's keep is `e(h) = (1 - h/2) / (1 + h/2)`, the Cayley form; with `e = cos 2g` it is `tan^2 g = h/2`. E-COUP is the
contact `U_read(n, g(h))` applied coherently to `(A, B)`, at the width `h` the read has, with no transcendental:
`t2 = 0.5 * h`; `cg = 1.0 / sqrt(1.0 + t2)`; `sg = sqrt(t2) * cg`;
`U_read(n, g) = cg I (x) I - i sg (n . s_A) (x) s_{1,B}`,
`n . s = [[n_2, n_0], [n_0, -n_2]]` (`n_1 = 0` on both axes used).
`x2_contact(h, axis)`: `axis = 0` is `n_S1R = (N0, 0, 0.5)`, `axis = 1` is `e_3 = (0, 0, 1)`. S1R admits `h <= 3/16`
(`T >= 16`); E-COUP admits `0 < h <= 2`. At `h = 2`: `t2 = 1`, `cg = 1 / sqrt 2`, `sg = cg`, `e = 0`, `g = pi/4`, and the
exact arm applies `U_read(e_3, pi/4) = (1/sqrt 2)(I (x) I - i s_3 (x) s_1)` with `1/sqrt 2 = (zeta^8 - zeta^24) / 2`. At any
other `h`, or on `axis = 0`, the exact arm goes stale. Each amplitude: `out_r = sum_c U[r][c] amp_c`, the products formed
first, summed in `c` order from the `c = 0` product.

`h` sweeps the read's whole width: `h = 3/16` is S1R's beat 0 at `T = 16` (`g = 0.297123` rad, S1R's largest), and `h = 2`
is `pi/4`. The contact is S1R's read made reversible at every width in between.

## 4. Number format and memory

Memory: X2 takes `0x10000` bytes at `BASE2X`, the first `0x10000`-aligned address above the last region of the kernel it
joins, and its memory line is that kernel's plus what `BASE2X + 0x10000` needs. Offsets from `BASE2X`:

| offset | size | name |
|---|---|---|
| 0x0000 | 64 | HEAD2X: `mA` i32 @0, `mB` i32 @4, `stale2x` i32 @8, `imp2x` i32 @12 (1 once the impulse is loaded), `refusals2x` i32 @16, `e2x` i32 @20 (exact arm's exponent) |
| 0x0100 | 8 × 8 | AMP2X: the f64 arm, `re, im` of `|00>, |01>, |10>, |11>` |
| 0x0200 | 64 × 8 | TRIG2X: `COS32[0..31]`, then `SIN32[0..31]` |
| 0x1000 | 4 × 256 | EXA2X: the exact arm, four `Cyc<32>` (32 `i64` each) |
| 0x1400 | 125 × 16 | IMP2X: S1's impulse, column `|0>`: per box site, `dz` outer to `dx` inner, XC3's four stored `i32` `u_re, u_im, d_re, d_im` |
| 0x2000 | 2 × 4 × 256 + 16 | SYM2X: scratch for one exact symbol (`e`, then four `Cyc<32>`) and its product |
| 0x4000 | 0xC000 | SCRATCH2X |

## 5. The referee and its transcendentals

`engine/crates/holon-kernel-ref/src/x2.rs` (`pub mod x2;`): `pub struct X2` with every export of section 6, operation for
operation, no `mul_add`, and `pub enum Trig { Platform, Kernel }` as SPEC_L2 section 6. The one place a transcendental
enters is TRIG2X: `COS32[j], SIN32[j]` for `x = PI * f64(j) / 32.0`. `Trig::Kernel` takes them from L1's `l1_sincos`
(`b0_loop1.wat`, unchanged; mirror `holon_kernel_ref::loop1::sincos`), and the tier fills TRIG2X by calling `$l1_sincos`
itself at `x2_init`. `Trig::Platform` takes Rust's `sin`, `cos`, which is `frames_exact::Cyc::to_f64` written a second
time. The contact needs none (`sqrt` is IEEE-754 on both sides). `x2_g(h)` reports `g = atan(sqrt(0.5 h))` by S0's `$atan`
(`30_coarse.wat`, unchanged; mirror `coarse::atan`) for the host to hand to `b2.wasm`.

`examples/pinx2.rs` writes `pinsx2.json` in kernel mode. `examples/gatex2_ref.rs` runs the referee in both modes against
`holon_closure::frames_exact`, `holon_closure::barrington2_ref` and the QVM (`holon-qasm`, `holon::stabrank`, through
`examples/b2_bridge.rs`'s legs, called unchanged).

## 6. Functions (`src/c0_x2.wat`, or the folder the research lead names; section 11)

- `x2_load_impulse() -> i32` (export). Returns 0 and changes nothing unless S1's exact arm has `x3_t = 1`. Else copies the
  125-site box of XC3 into IMP2X, sets `imp2x = 1`, fills TRIG2X, returns 1.
- `x2_init(mA i32, mB i32, kind i32) -> i32` (export). Returns 0 and changes nothing unless `imp2x = 1`, both modes are in
  `0..32767` and `kind` is in `0..6`. Else sets the modes, `stale2x = 0`, and both arms to the probe `kind`: `0..3` the
  basis state `|kind>`; `4` `|++>`; `5` `|+0>`; `6` `|+i, 0>`. Exact arm (`e = 1` for `4..6`): `|++>` is every
  amplitude `1`; `|+0>` is `zeta^8 - zeta^24` at `|00>` and `|10>`; `|+i, 0>` is `zeta^8 - zeta^24` at `|00>` and
  `zeta^8 + zeta^24` at `|10>`. f64 arm: the same values from the exact arm through TRIG2X.
  Returns 1.
- `x2_shift(side i32, d1 i32, d2 i32, d3 i32) -> i32` (export). `side` in `0..1`, each `d_a` in `0..31`; else 0 and
  nothing changes. Else E-SHIFT; returns 1.
- `x2_frame(side i32) -> i32` (export). E-SHIFT's frame on the side, both arms (the exact arm only while `stale2x = 0`).
- `x2_align(dir i32) -> i32` (export). E-BATH's alignment on `A`, f64 arm; `stale2x <- 1`.
- `x2_contact(h f64, axis i32) -> i32` (export). Returns 0, adds 1 to `refusals2x` and changes nothing unless `0 < h <= 2`
  (a NaN fails both tests) and `axis` is 0 or 1. Else E-COUP on the f64 arm; on the exact arm when `axis = 1` and
  `h = 2.0`, else `stale2x <- 1`. Returns 1.
- `x2_g(h f64) -> f64`, `x2_amp(k i32) -> f64` (`k = 0..7`, AMP2X's words), `x2_mode(side i32) -> i32`,
  `x2_stale() -> i32`, `x2_refusals() -> i32`.
- `x2_digest() -> i64`: FNV-1a 64 (SPEC section 7) over HEAD2X's first 12 bytes (`mA`, `mB`, `stale2x`; not `refusals2x`) and AMP2X's 64.
  `x2_exact_digest() -> i64`: the same over `e2x` and EXA2X's 1,024 bytes; `0` when `stale2x = 1`.

The tier posts nothing to the ledger and writes no marks: it is an instrument tier, as L1 and S1R's read are.

## 7. Scripts (`gatex2.mjs` and `pinx2.rs` run the same)

Every script starts with S1's `x3_init(); x3_step()` and `x2_load_impulse()`.
- **frames32**: for every mode `m` of the 32-grid: `x2_init(m, 0, 0)`; `x2_frame(0)`; the exact arm pinned by one FNV-1a 64
  over all 32,768 digests in mode order; the same with `kind = 1`.
- **generators**: the programs of section 8 for the seven generators, on each of the six probes; pinned: `x2_digest` and
  `x2_exact_digest` per (generator, probe).
- **carry**: for each `h` of the set `H` (section 9), each `f` in `{a, x, y, c}`, each probe: the Arm S program of section 8
  with `m(g) = round((pi/4) / g)` contacts, `g = x2_g(h)`; pinned: `x2_digest`.
- **tomography**: for `T` in `{16, 128, 512, 4096}` and `h = h(T, 0) = 3 / T`, for each one-thing probe `|0>, |1>, |+>,
  |+i>` on `A` with `B = |0>` (`kind` `0, 2, 5, 6`): `x2_contact(h, 0)`; pinned: AMP2X's words.
- **refuse**: `x2_contact(0.0, 1)`, `x2_contact(-1.0, 1)`, `x2_contact(2.25, 1)`, `x2_contact(NaN, 1)`, `x2_contact(1.0, 2)`,
  `x2_shift(2, 0, 0, 0)`, `x2_init(32768, 0, 0)`, `x2_init(0, 0, 7)`; each returns 0 and leaves `x2_digest` and `x2_exact_digest` as they were.

## 8. The programs: two things through the kernel's own transitions

A frame on a side is `x2_shift` to its mode, then `x2_frame(side)`. The 15 frames of B2's tables are `U(m)` at the
modes B2 names (`a = U(8,0,0)`, `ai = U(24,0,0)`, `x = U(0,0,2)`, `xi = U(0,0,30)`, `y = U(0,4,0)`, `yi = U(0,28,0)`,
`c = U(0,0,24)`, `ci = U(0,0,8)`, `vy = U(0,2,0)`, `vyi = U(0,30,0)`, `vx = U(0,0,1)`, `vxi = U(0,0,31)`, `u28 = U(0,0,28)`,
`u4 = U(0,0,4)`, `id = U(0,0,0)`), reached by E-SHIFT from the side's current mode. `K(g)` is
`(I (x) y^-1) U_read(e_3, g) (I (x) y)`, in time order: frame `y` on `B`, `x2_contact(h, 1)`, frame `yi` on `B`. The generators are B2's `ExactSchedules` in time order (rightmost factor first):
`K(pi/4)`; `U_read(e_3, pi/4)`; `W(c) = (I (x) u28) K`; `W(c^-1) = (a (x) u4) K (ai (x) I)`; `W(a) = (I (x) yi) W(c) (I (x) y)`;
`W(y) = (I (x) vy) W(a) (I (x) vyi) W(a^-1)`; `W(x) = (I (x) vx) W(a) (I (x) vxi) W(a^-1)`, with `W(a^-1) =
(I (x) yi) W(c^-1) (I (x) y)`. Arm S replaces each `K` by `m(g)` contacts at `h` (B2's `k_pow_f64` order: one contact per
step). The tomography script's contact is `x2_contact(h, 0)` on the axis S1R reads, unaligned: it is S1R's read made
reversible. The alignment carries it to `e_3`: in time order `x2_align(1)`, `x2_contact(h, 0)`, `x2_align(0)` is
`U_read(e_3, g)` (gate XG4).

## 9. Gates, each with its plant

Derived tolerances, from IEEE-754 `u = 2^-53 = 1.11e-16`:
- **`tol_short = 1e-12`** (B2-BRIDGE's): a frame symbol is 125 terms (`125 * 16 u = 2.2e-13`); a generator program is at
  most 12 frames and 2 contacts, each new amplitude two products and a sum (`< 100` complex operations, `< 2e-13`); the
  tomography reconstructs an affine map from four probes and applies it with 9 products (`< 50` operations).
- **`tol_carry = 1e-12`** (X2 against `b2.wasm`'s Arm S at the same `g`): the two build `K(g)`'s entries differently (X2 by
  two square roots, B2 by its Horner `b2_cos`, `b2_sin` of `g = x2_g(h)`); each entry sits within `4 u` of the true value on
  each side (`sqrt` half an ulp, the reciprocal and product half an ulp each, `b2_cos` within one ulp on `[0, pi/4]` where
  the truncated Taylor term is below `2e-18`, `$atan` within one ulp), so `8 u` per entry per contact; at most `m = 41`
  contacts and 12 frames, `(41 + 12) * 4 * 8 u = 1.9e-13 <= 1e-12`.
- **`B_1(g) = g / 2`** and **`tol_Cmax = 1e-6`**: inherited from `BARRINGTON2_STAKE.md` (`|m g - pi/4| <= g/2` gives
  spectral-norm error at most `2 sin(g/4) <= g/2`; `sqrt(tol_short)`).
- Exact checks (`Cyc<32>`, digests, counts) use `0`.

Every gate GREEN and every plant CONVICTED before any line is read; a red gate means no line is read.

- **XG0 regime.** The joined kernel imports nothing, validates with the regime's flags, and every earlier gate of that
  kernel is GREEN on it (S0, S1, S1P, S1R, S2, S3, S4, L1 and whatever the joined branch carries), with S1R's `r1_init(2, 15,
  0) == 0` still refused (`0` imports, EXACT). *Plant:* a `Math.cos` import in the fragment; XG0 must turn RED, and the plant
  fails if XG0 stays GREEN.
- **XG1 bits.** Every pin of section 7 from the kernel equals the referee's in kernel mode (`0` differing digests, EXACT).
  *Plant:* bit 0 of AMP2X's first word flipped after the **generators** script's `W(y)|+0>`; XG1 must report that pin DIFF,
  and the plant fails if it reports EXACT.
- **XG2 frames through S1.** In **frames32**, the exact arm's symbol equals `frames_exact::frame::<32>(32, m)` on
  `32,768/32,768` modes (`0` differing coefficients, EXACT), both columns; for each of the 15 frames of section 8 reached
  from each of the 15 (itself included) by `x2_shift`, the symbol equals the directly initialised one (`225/225`, EXACT). *Plant:* the
  Fourier sum with `zeta^(+...)` (B2-BRIDGE's P-B5): on `x = U(0, 0, 2)` it gives `x^dag`, error `2 sin(pi/8) = 0.765367`;
  XG2 must turn RED, and the plant fails if it stays GREEN.
- **XG3 the kept bath gives back the read.** In **tomography**, the four probes give the affine map of `A`'s Bloch vector
  after tracing `B`; applied to S1R's own unread flavours (`r1_init(T, 15, 2); r1_frame(1)` on the unchanged kernel) it
  matches S1R's read flavours (`r1_init(T, 15, 0); r1_frame(1)`) on all `4,096` modes, for each `T`, within `tol_short`.
  *Plant:* the contact on `axis = 1` (`e_3`) in place of `n_S1R` (B2-BRIDGE's P-B6): on the probe `|0>` S1R's read moves
  `f = (0, 0, 1)` by `(1 - 29/35) sqrt(3)/2 = 0.148461` at `T = 16` and the `e_3` contact moves it by `0`; XG3 must turn
  RED, and the plant fails if it stays GREEN.
- **XG4 the keep law.** For every `h` of `H`, the traced `|+>` probe's transverse keep equals `(1 - h/2) / (1 + h/2)` within
  `tol_short`, and `2 cg sg = sqrt(2h) / (1 + h/2)` within `tol_short`; on each probe, `x2_align(1)`, `x2_contact(h, 0)`,
  `x2_align(0)` equals `x2_contact(h, 1)` within `tol_short`; at `h = 2` the exact arm's
  `U_read(e_3, pi/4)` equals `(I (x) y) Mx4::<32>::k_pi4() (I (x) y^-1)` (`0` differing coefficients, EXACT). *Plant:* `t2`
  written `h` (not halved): at `h = 3/16` the keep reads `(1 - 3/16)/(1 + 3/16) = 0.684211` against `0.828571`, off by
  `0.144360`; XG4 must turn RED, and the plant fails if it stays GREEN.
- **XG5 refusal.** Every call of **refuse** returns 0 and leaves both digests as they were (`8/8`, EXACT), and
  `x2_refusals()` counts `5`. *Plant:* the domain test written `h <= 2.5`; `x2_contact(2.25, 1)` is accepted and changes the
  digest; XG5 must turn RED, and the plant fails if it stays GREEN.
- **XG6 the QVM is itself.** B2-BRIDGE's gate B4, run unchanged (`Tableau` = `Statevector` within `tol_short` on the six
  Clifford+T generators, `Magic` exact on `x, W(y), NAND_1`, `holon::stabrank` exact). *Plant:* B2-BRIDGE's P-B4 as amended
  (`B2_BRIDGE_AMEND1.md`, five active faults); every one must be convicted, and the plant fails if any passes.
- **XG7 B2 is itself.** Isolated `b2.wasm` equals `barrington2_ref` on its `19/19` digests (`0` differing bits, EXACT), the
  file unchanged since `c8f7505d`. *Plant:* one bit flipped in `b2.wasm`'s `W(a)` buffer (B2-BRIDGE's P-B3); XG7 must turn
  RED, and the plant fails if it stays GREEN.

Each plant acts where its carrier is nonzero, in the sector the plant acts on: the import plant adds an import to a module
that has none; XG1's flip lands on an amplitude of `W(y)|+0>`, which is nonzero; XG2's sign reversal acts on `x`, whose
off-identity phase is `pi/8`; XG3's axis swap acts on the probe `|0>`, which `n_S1R` moves and `e_3` fixes; XG4's
unhalved width acts at `h = 3/16 > 0`; XG5's widened domain is exercised at `h = 2.25`, within the widened set and outside
the true one; XG6's and XG7's plants are B2-BRIDGE's, each convicted there on a nonzero carrier.

## 10. The read that closes the bridge

`H = {3/4096, 3/512, 3/128, 3/16, 1/2, 1, 3/2, 2}`: S1R's four beat-0 widths, three widths between S1R's domain and
`pi/4`, and `pi/4`. `g(H) = 0.019134, 0.054074, 0.107833, 0.297123, 0.463648, 0.615480, 0.713724, 0.785398` rad;
`m(g) = 41, 15, 7, 3, 2, 1, 1, 1`.

Three ways, as B2-BRIDGE: (i) the kernel's X2, (ii) isolated `b2.wasm` (`b2_build_w_exact`, `b2_build_w_f64(which, g, m)`
with `g = x2_g(h)`), (iii) the QVM (`holon-qasm` with `holon::stabrank`), which carries the Clifford+T point `h = 2` only:
its parser refuses `pi/8` rotations and every non-Clifford+T angle (B2-BRIDGE line L3), so at `h < 2` the comparison is
X2 against B2, two ways.

Within each line the branches are tested top to bottom; exactly one fires.

### Line LX1: the seven two-thing generators at `pi/4`, on the kernel's transitions

| branch | condition (first that applies) |
|---|---|
| **LX1-THREEWAY-EXACT** | X2's exact arm, run through the programs of section 8 on the four basis probes, equals B2's `ExactSchedules` for `K(pi/4), U_read(e_3, pi/4), W(a), W(c), W(c^-1), W(y), W(x)` (`7/7`, `0` differing coefficients); X2's f64 arm equals `b2.wasm`'s Arm E and the QVM on all `108` distributions of the six Clifford+T generators within `tol_short`; X2's `W(x)` equals `b2.wasm`'s on its `18` distributions within `tol_short`; `holon::stabrank` classifies X2's seven output states as B2-BRIDGE did (`6/6` stabilizer, `1/1` non-stabilizer `W(y)|+0>`) |
| **LX1-EXACT-ONLY** | the exact arm equals B2's on `7/7`, and an f64 or QVM comparison exceeds `tol_short` |
| **LX1-MISMATCH** | none of the above |

### Line LX2: the coupling carried from `0.297123` rad to `pi/4`

| branch | condition (first that applies) |
|---|---|
| **LX2-CARRIED** | at all eight `h` of `H`: X2's Arm S `W_S(f)` for `f` in `{a, x, y, c}` equals `b2.wasm`'s at the same `(g, m)` within `tol_carry` on the six probes; `max_f ||W_S(f) - C(f)||_2 <= g / 2`; `C_max(K(g)) = 2 sqrt(t2) / (1 + t2) > tol_Cmax`; and at `h = 2` (`m = 1`) `W_S(f) = C(f)` within `tol_short` |
| **LX2-CARRIED-AT-PI4** | the `h = 2` clause holds and some `h < 2` clause fails |
| **LX2-MISMATCH** | none of the above |

**Line plants.** *PLX1:* `W(c)` built without its `u28` frame (B2's plant P3, `W(c) = K(pi/4)`); LX1 must fire
`LX1-MISMATCH`, and the plant fails if it does not. *PLX2:* `m(g) + 1` contacts at `h = 3/16` (`4` contacts,
`|4 g - pi/4| = 0.403094 > g/2 = 0.148561`); LX2 must leave `LX2-CARRIED`, and the plant fails if `LX2-CARRIED` fires.
Both act on nonzero carriers: PLX1 drops a frame whose phase is `pi/4`; PLX2 adds a contact of angle `0.297123`.

**Kills.** *K-GATE:* any of XG0 to XG7 RED or any plant not CONVICTED: NOT READ. *K-STALE:* an exact-arm digest read while
`stale2x = 1` is `0` and fails every exact clause it enters.

**Theorems cited and their hypotheses.** The spine theorems of section 1 are read, not tested: XG3 constructs the
hypothesis `read_mixture` needs (the keep `e = cos 2g`, here `cos 2g = (1 - t2)/(1 + t2)` with `t2 = h/2`), and its plant
breaks it. Brylinski and Brylinski's universality theorem needs an entangling two-thing gate and a dense one-thing set; X2
constructs the first (`C_max > tol_Cmax` at every `h`) and the second is S1's 32-grid frames (BARRINGTON-1). The
contact-quantization bound needs `m(g) = round((pi/4)/g)`; X2 constructs it by repeating the contact.

## 11. What is the research lead's

**Which kernel X2 builds on.** X2 is a fragment of the certified kernel (it calls `$l1_sincos`, `$atan`, and reads XC3 and
S1R's transitions in the same module), so building it changes `kernel.wasm`. Other branches are extending the certified
kernel today, and B2-BRIDGE's gate B0 pins main's `kernel.wasm` by digest. The research lead names the branch and the
kernel X2 joins; `BASE2X`, the memory line and XG0's list of earlier gates follow from that choice, and B2-BRIDGE's B0 pin
is re-recorded on it by the lead's ruling.

## 12. Credit and prior art

Checked against `PRIOR_ART.md` rows C1, C2 (Cedzich, Joye, Werner and Werner; Fillion-Gourdeau, MacLean and Laflamme: the
palindromic walk), C13 (Barrington; Ablayev, Moore and Pollett), C29 (Giles and Selinger: exact `Z[e^{i pi/4}][1/2]`
arithmetic), C37 and C38 (Kraus; Stinespring; Nielsen and Chuang: the read's Kraus form and reversible dilation), and
Makhlin (2002), Kraus and Cirac (2001), Brylinski and Brylinski (2002) for the two-thing invariants and universality,
Aaronson and Gottesman (2004) and Dehaene and De Moor (2003) for the QVM's tiers. The extension builds what these name on
the walk's own transitions; each is credited where it is used.
