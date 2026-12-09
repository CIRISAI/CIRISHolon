# The kernel, X2: the contract for the kernel extension `{E-SHIFT, E-BATH, E-COUP}`

Frozen 2026-12-09, committed alone, review applied (draft `0add359a`; blind review `SPEC_B2X_REVIEW.md`, `21d05c6a`: 8 MUST FIX, 13 SHOULD FIX, all applied in one pass,
section 14), before any fragment, referee, pin or gate exists. Earlier SPECs stay in force: nothing here changes a byte of
S0 to S4, S1P, S1R or L1, and every kernel transition this tier calls is called unchanged. Names, offsets and operation
order here are binding: the gates compare bits. All fields are little-endian.

## 0. Why, and what was already seen

B2-BRIDGE (`conformance/omega/B2_BRIDGE_RESULTS.md`, `c82466ad`) read the certified kernel against Tier B2 and the QVM and
found where the kernel stops: S1 carries every one-thing frame `U(k)` (`32,768/32,768` modes exact), S1R's own read gives
the coupling `g_S1R(T, t) = arctan(sqrt(h/2))` with `g_max = g_S1R(16, 0) = 0.297123` rad, `0.488276` rad short of `pi/4`,
and no tier carries two spinors. It named the smallest extension set `{E-SHIFT, E-BATH, E-COUP}`
(`B2_BRIDGE_CORRESPONDENCE.md`, section 2). This contract is that extension, written as tier X2, and the read that closes
the bridge: two things carried through S1's frame and the extension's transitions, with the coupling carried from
`0.297123` rad to `pi/4`.

**Two routes to `pi/4`, named.** At S1R's own widths (`h = 3/T`, `T` in `{16, 128, 512, 4096}`) the coupling reaches
`pi/4` by `m(g) = round((pi/4)/g)` repeated contacts under E-BATH and E-SHIFT, with no width beyond S1R's. At
`h` in `{1/2, 1, 3/2, 2}` it is E-COUP's widened domain: the Cayley keep `(1 - h/2)/(1 + h/2)`, S1R's formula, admitted by
E-COUP up to `h = 2`. S1R itself refuses every `h > 3/16` (`r1_init(2, 15, 0) == 0`), so there is no read of S1R in
`(3/16, 2]` for the contact to be tied to; XG3 ties it to S1R's read at S1R's four widths.

**Already seen, so not blind.** Every number below that B2-BRIDGE or BARRINGTON-2 printed is known: B2's exact Arm E
schedules (`BARRINGTON2_RESULTS.md`, `C1-EXACT`: `W(a), W(c), W(c^-1), W(y), W(x)` exact in `Z[zeta][1/2]`), B2 against
the QVM on the `108` distributions of the six Clifford+T two-thing generators (`3.331e-16`), the Arm S table at S1R's four
widths (`C_max = 0.559883, 0.213999, 0.107937, 0.038259`; `max_f ||W_S(f) - C(f)||_2 = 0.105920, 0.030564, 0.025708,
0.000892` against `g/2 = 0.148561, 0.053917, 0.027037, 0.009567`), and the exact impulse response of S1. The envelope
`||W_S(f) - C(f)||_2 <= g/2` holds by construction at every `h`, the four new widths included: `m(g)` is a rounding, so
`|m g - pi/4| <= g/2`, and BARRINGTON-2's closed forms (section 9) are then at most `g/2`. The Lean spine proves the
contact unitary, its composition law and its trace (section 1). So LX2's content is not a blind physics outcome: it is the
agreement of X2's implementation, built on S1's frame, with `b2.wasm`'s and with the closed forms, at eight widths, four of
which no run has read.

## 1. The spine

witness: `CIRISHolon.Antiparticle.readUnitary_unitary`
witness: `CIRISHolon.Antiparticle.readUnitary_add`
witness: `CIRISHolon.Antiparticle.dilatedRead_eq_kraus`
witness: `CIRISHolon.Antiparticle.dilatedRead_bloch`
witness: `CIRISHolon.Read.read_mixture`
witness: `CIRISHolon.Read.read_contracts`
witness: `CIRISHolon.Read.read_moved`
witness: `CIRISHolon.StraightLine.frame_zero`
witness: `CIRISHolon.StraightLine.cone_frames`
witness: `CIRISHolon.StraightLine.reach_onsite`
witness: `CIRISHolon.StraightLine.run_bijective`

The spine proves the object this tier carries. `Antiparticle.lean` writes the read's reversible form
`readUnitary n theta = cos theta 1 - i sin theta (n . s) (x) s_x` on system and bath, the same generator as
`U_read(n, g)` (`PRIOR_ART.md` row C38), and proves it unitary (`readUnitary_unitary`), additive in its angle
(`readUnitary_add`: `m` contacts at `g` are one contact at `m g`), and that tracing a fresh bath `|0><0|` gives the Kraus
form `cos^2 theta rho + sin^2 theta (n . s) rho (n . s)` (`dilatedRead_eq_kraus`), which on Bloch states is exactly
`Read.read n (cos 2 theta)` (`dilatedRead_bloch`). `Read.read_mixture` is the same map as a mixture of keeping and flipping;
`read_contracts` proves the read never lengthens the flavour; `read_moved` proves a rotation `W` carries `read n e` to
`read (W n) e`, which is what the alignment `R_y(pi/3)` of E-BATH uses to carry `n_S1R` to `e_3`. `StraightLine` proves the
frame is the five sub-steps (`frame_zero`), that `n` frames reach `2n` half-cells (`cone_frames`), that an on-site map adds
no reach (`reach_onsite`; with `Reach.comp`, the kick of E-SHIFT composed with the frames keeps `cone_frames`' cone), and
that a run of sub-steps is a bijection (`run_bijective`).

No gate or line of this contract tests these theorems. They name the object, and the gates check that the instrument
reproduces it: XG3 is a gate on X2 whose criterion is `dilatedRead_bloch` at S1R's four widths; LX2 reads X2's
implementation of `U_read(e_3, m g)`, the object `readUnitary_add` names, against `b2.wasm`'s and against BARRINGTON-2's
closed forms.

misfits: M-SPINE-UNREAD, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-VOLUME-SCALE, M-LOOP-BLIND, M-HOMOG, M-GAUGE-LAUNDER, M-NONBIJECTIVE-STEP, M-PROBE-EIGENSTATE, M-SCREEN-SCOPE-UNSTATED, M-TAG-AS-PROPERTY, M-INSTRUMENT-NOT-THE-STATEMENT, M-VALIDATED-NOT-WIRED, M-WORD-NAMES-THE-WRONG-QUANTITY, M-LEGS-SHARE-A-FOOT, M-SOLVED-THEN-PREDICTED, M-RETRODICTION-AS-PREDICTION, M-UNTESTED-GAP, M-VACUOUS-SUCCESS

How each stands:
- **M-SPINE-UNREAD.** The spine proves the reversible read; section 1 names it, and no gate re-tests it.
- **M-PROBE-EIGENSTATE.** The six probes include `|++>` and `|+0>`, not eigenstates of `s_3 (x) s_3` or of
  `(n . s_A) (x) s_{1,B}`; LX2 compares whole operators (all four columns), so no eigenstate can hide a contact that does
  nothing.
- **M-NONBIJECTIVE-STEP.** Every X2 call on the register is unitary: the contact by `readUnitary_unitary`, the frame as an
  `SU(2)` symbol, the alignment as a rotation, the shift as a relabel. The one non-unitary map, the trace over `B`, is taken
  only inside gate XG3 and the **keep** script's read-out.
- **M-HOMOG.** No locality claim is staked. The kick of E-SHIFT is mode-diagonal by construction: it relabels a mode and
  touches no amplitude.
- **M-VOLUME-SCALE.** The carrier is S1's own periodic lattice through its Fourier symbol on the 32-grid; no read depends
  on a lattice size.
- **M-GAUGE-LAUNDER.** The alignment `R_y(pi/3)` and every `y` conjugation are calls in the programs of section 8, never
  folded into a definition.
- **M-INSTRUMENT-NOT-THE-STATEMENT, M-VALIDATED-NOT-WIRED.** The generators are built from X2's calls by the programs of
  section 8, the same programs every gate and line runs; no generator is supplied as a matrix. The rotation of output
  states into the X and Y bases and the spectral norms are host arithmetic, instrument code, written once in `gatex2.mjs`
  and once in the referee and pinned (XG1).
- **M-LOOP-BLIND.** The word occurs only as the name of the kernel tier L1 (`b0_loop1.wat`), whose `l1_sincos` this tier
  calls.
- **M-TAG-AS-PROPERTY.** "Two things" means two spinors in `(C^2) (x) (C^2)` with their own modes, carried and digested.
- **M-WORD-NAMES-THE-WRONG-QUANTITY.** The widths `3/16 < h <= 2` are E-COUP's domain, not widths S1R's read has; only the
  frame symbol comes from a kernel transition (S1's `x3_step`, run once); the contact, the alignment and the shift are the
  extension's transitions (section 0).
- **M-LEGS-SHARE-A-FOOT.** XG2 checks X2's symbol against `frames_exact::frame`, and `barrington2_ref::ExactSchedules` is
  built from the same function. The legs are independent where it matters: X2's symbol comes from S1's impulse
  (`x3_step`), `b2.wasm`'s from its closed-form `$frame32`. Once XG2 holds, LX1's exact clause tests what is left: the
  composition of frames and the contact.
- **M-SOLVED-THEN-PREDICTED, M-RETRODICTION-AS-PREDICTION.** The envelope `g/2` is known by construction and the
  B2-BRIDGE numbers are known; section 0 says so, and LX2 reads agreement with closed forms, not the envelope.
- **M-UNTESTED-GAP.** S1R has no read in `(3/16, 2]`; the contact there is tied to S1R's formula, not to S1R's read
  (section 0).
- **M-VACUOUS-SUCCESS.** Every gate and line states its work count, and a count short of it fails the gate.
- **M-SCREEN-SCOPE-UNSTATED.** Prior art is checked against `PRIOR_ART.md` rows C1, C2, C13, C29, C37, C38 and the papers
  of section 12.

## 2. What is carried

One register, REG2X, holding two things `A` and `B`, each a spinor at a mode of the 32-grid, in two arms.

- **Modes.** `mA`, `mB`, each an `i32` index `i = m_1 + 32 (m_2 + 32 m_3)`, `m_a = 0..31`, momentum `k_a = 2 pi m_a / 32`
  per cell, `q_a = pi m_a / 32` per half-cell (B2-BRIDGE's encoding `E_1`).
- **The f64 arm.** Four complex amplitudes on `|A, B>` in the order `|00>, |01>, |10>, |11>` (`A` the high bit, as B2's
  `Mx4`), eight `f64` `re, im` in turn.
- **The exact arm.** The same four amplitudes in `Z[zeta][1/2]`, `zeta = exp(i pi / 32)` (`Cyc<32>`, `zeta^32 = -1`): a
  shared exponent `e` (`i32`, amplitudes divided by `2^e`) and four `Cyc<32>`, each 32 `i64` coefficients, kept in lowest
  terms (no `e > 0` with every coefficient even), as `frames_exact::Mx<32>` keeps its entries. Coefficient arithmetic is
  checked `i64` and traps on overflow, as Tier B2's `$chk_add`, `$chk_mul`.

The arms are carried side by side. An f64-arm call that has no exact form (a contact at `h != 2`, any contact on the axis
`n_S1R`, any alignment) sets `stale2x = 1`; `x2_exact_digest` then returns `0` and the exact arm is read again only after
`x2_init`.

## 3. The three extensions

### E-SHIFT: momentum-mode switching

On S1's lattice the kick `M(Delta k): psi(x) -> exp(i Delta k . x) psi(x)` is an on-site phase (`reach_onsite`: no reach is
added). On a mode it moves the label and touches no amplitude: `M(Delta m) E_1(m; |psi>) = E_1(m + Delta m; |psi>)`. X2
carries it as `x2_shift(side, d1, d2, d3)`: `m_a <- (m_a + d_a) mod 32` on the named side.

**Why modulo 32.** On S1's 64-half-cell lattice the kick by `Delta m = 32` is the sign `(-1)^x` on the half-cells, not the
identity. The identification `m ~ m + 32` is still sound for the frame: every displacement in one frame is even
(`dx, dy, dz` in `{-2, 0, 2}`), so the sign cancels and `U(m + 32) = U(m)`.

The frame on one side, `x2_frame(side)`, applies S1's frame symbol `U(m_side)` to that side's spinor. **It reuses S1
unchanged:** the symbol is the Fourier sum of S1's own one-frame impulse response, which X2 copies from XC3 after the host
has run S1's `x3_init(); x3_step()` (`80_exact3.wat`, unchanged). XC3's site `(x, y, z)` is at index `x + 32 (y + 32 z)`,
centre `(16, 16, 16)`. With `r = (dx, dy, dz)` over the box `[-2, 2]^3` and `psi_1(r)` the stored integer (amplitude times
`16`):
- exact arm: `U(m)|0> = (1/16) sum_r zeta^(-(m_1 dx + m_2 dy + m_3 dz)) psi_1(r)` in `Cyc<32>`, the 125 terms in `dz`
  outer, `dy`, `dx` inner, each exponent reduced mod 64 (`zeta^64 = 1`), the `1/16` taken as `e <- e + 4` and the result
  reduced to lowest terms. The column `|1>` is not a kernel run: it comes from the `SU(2)` identity, if
  `U(m)|0> = (alpha, beta)` then `U(m)|1> = (-conj(beta), conj(alpha))`, with `conj` on `Cyc<32>` coefficients
  `c_0 -> c_0`, `c_j -> -c_{32-j}` (`j = 1..31`). XG2 checks both columns.
- f64 arm: each exact entry converted as `frames_exact::Cyc::to_f64`, `re = sum_j f64(c_j) COS32[j]`,
  `im = sum_j f64(c_j) SIN32[j]` in `j` order from `0.0`, then each multiplied by `2^(-e)`, formed as
  `f64.reinterpret_i64((1023 - e) << 52)` (`0 <= e <= 1022`), with `COS32[j], SIN32[j]` the table of section 5.

Applying the symbol: the side's `2 x 2` symbol acts on the side's index of the four amplitudes (side 0: the pairs
`(|0b>, |1b>)`; side 1: the pairs `(|a0>, |a1>)`); each new amplitude is the two complex products formed first, then their
sum (L1's `$l1_ent` order). The exact arm does the same in `Cyc<32>` with exponents added, then reduces.

### E-BATH: the read's bath kept as a second spinor

S1R carries one thing's flavour `f` and reads it with `Read.read n e f`, `n = n_S1R = (N0, 0, 0.5)`. Its reversible form
couples `A` to a bath spinor `B` started in `|0>`; S1R traces `B` away. E-BATH keeps `B`: it is the register's second
spinor, with a mode of its own, moved by E-SHIFT and framed by `x2_frame(1)` as `A` is. The alignment that carries `n_S1R`
to `e_3` (`read_moved`) is built from S1R's own constants: `R_y(pi/3) = [[N0, -0.5], [0.5, N0]]` (`N0` the double with
bits `0x3FEBB67AE8584CAA`, S1R section 1), applied to `A` by `x2_align(dir)` (`dir = 1`: `R_y(pi/3)`; `dir = 0`: its
transpose). f64 arm only; `stale2x <- 1` (`sqrt 3` is not in `Z[zeta][1/2]`).

### E-COUP: the coherent contact at the Cayley keep

S1R's keep is `e(h) = (1 - h/2) / (1 + h/2)`, the Cayley form; with `e = cos 2g` it is `tan^2 g = h/2`. E-COUP is the
contact `U_read(n, g(h))` applied coherently to `(A, B)`, with no transcendental:
`t2 = 0.5 * h`; `cg = 1.0 / sqrt(1.0 + t2)`; `sg = sqrt(t2) * cg`;
`U_read(n, g) = cg I (x) I - i sg (n . s_A) (x) s_{1,B}`, `n . s = [[n_2, n_0], [n_0, -n_2]]` (`n_1 = 0` on both axes).
`x2_contact(h, axis)`: `axis = 0` is `n_S1R = (N0, 0, 0.5)`, `axis = 1` is `e_3 = (0, 0, 1)`. S1R admits `h <= 3/16`;
E-COUP admits `0 < h <= 2`. At `h = 2`: `t2 = 1`, `cg = 1/sqrt 2`, `sg = cg`, `e = 0`, `g = pi/4`, and the exact arm
applies `U_read(e_3, pi/4) = (1/sqrt 2)(I (x) I - i s_3 (x) s_1)` with `1/sqrt 2 = (zeta^8 - zeta^24)/2` and
`i/sqrt 2 = (zeta^8 + zeta^24)/2`. At any other `h`, or on `axis = 0`, `stale2x <- 1`. Each amplitude:
`out_r = sum_c U[r][c] amp_c`, the products formed first, summed in `c` order from the `c = 0` product.

## 4. Number format and memory

Memory: X2 takes `0x10000` bytes at `BASE2X`, the first `0x10000`-aligned address above the last region of the kernel it
joins (section 13), and its memory line is that kernel's plus what `BASE2X + 0x10000` needs. Offsets from `BASE2X`:

| offset | size | name |
|---|---|---|
| 0x0000 | 64 | HEAD2X: `mA` i32 @0, `mB` i32 @4, `stale2x` i32 @8, `imp2x` i32 @12 (1 once the impulse is loaded), `refusals2x` i32 @16, `e2x` i32 @20 (exact arm's exponent) |
| 0x0100 | 8 × 8 | AMP2X: the f64 arm, `re, im` of `|00>, |01>, |10>, |11>` |
| 0x0200 | 64 × 8 | TRIG2X: `COS32[0..31]`, then `SIN32[0..31]` |
| 0x1000 | 4 × 256 | EXA2X: the exact arm, four `Cyc<32>` (32 `i64` each) |
| 0x1400 | 125 × 16 | IMP2X: S1's impulse, column `|0>`: per box site, `dz` outer to `dx` inner, XC3's four stored `i32` `u_re, u_im, d_re, d_im` |
| 0x2000 | 2 × 4 × 256 + 16 | SYM2X: one exact symbol (`e`, then four `Cyc<32>`) and its product |
| 0x4000 | 0xC000 | SCRATCH2X |

## 5. The referee and its transcendentals

`engine/crates/holon-kernel-ref/src/x2.rs` (`pub mod x2;`): `pub struct X2` with every export of section 6, operation for
operation, no `mul_add`, and `pub enum Trig { Platform, Kernel }` as SPEC_L2 section 6. One place takes a transcendental:
TRIG2X, `(SIN32[j], COS32[j])` for `x = (PI * f64(j)) / 32.0`, `j = 0..31`, `PI` the double with bits
`0x400921FB54442D18`. `Trig::Kernel` takes them from L1's `l1_sincos` (`b0_loop1.wat`, unchanged; mirror
`holon_kernel_ref::loop1::sincos`); `$l1_sincos` returns `(sin x, cos x)`, the first result to SIN32, the second to COS32;
the tier fills TRIG2X itself at `x2_load_impulse`. `Trig::Platform` takes Rust's `sin` and `cos`, which is
`frames_exact::Cyc::to_f64` written a second time; gate XG8 holds the two modes together. The contact needs no
transcendental (`sqrt` is IEEE-754 on both sides). `x2_g(h)` reports `g = atan(sqrt(0.5 h))` by S0's `$atan`
(`30_coarse.wat`, unchanged; mirror `coarse::atan`), for the host to hand to `b2.wasm` and for the closed forms.

`examples/pinx2.rs` writes `pinsx2.json` in kernel mode. `examples/gatex2_ref.rs` runs the referee in both modes against
`holon_closure::frames_exact`, `holon_closure::barrington2_ref`, `holon_closure::b2_bridge_ref` and the QVM
(`holon-qasm`, `holon::stabrank`, through `examples/b2_bridge.rs`'s legs, called unchanged).

## 6. Functions (`src/c0_x2.wat`, or the folder the research lead names; section 13)

- `x2_load_impulse() -> i32` (export). Returns 0 and changes nothing unless S1's exact arm has `x3_t = 1`. Else copies the
  125-site box of XC3 into IMP2X, sets `imp2x = 1`, fills TRIG2X, returns 1.
- `x2_init(mA i32, mB i32, kind i32) -> i32` (export). Returns 0 and changes nothing unless `imp2x = 1`, both modes are in
  `0..32767` and `kind` is in `0..6`. Else sets the modes, `stale2x <- 0`, `refusals2x <- 0`, and both arms to the probe
  `kind`: `0..3` the basis state `|kind>`; `4` `|++>`; `5` `|+0>`; `6` `|+i, 0>`. Exact arm (`e = 0` for `0..3`, `e = 1`
  for `4..6`): `|++>` is every amplitude `1`; `|+0>` is `zeta^8 - zeta^24` at `|00>` and `|10>`; `|+i, 0>` is
  `zeta^8 - zeta^24` at `|00>` and `zeta^8 + zeta^24` at `|10>`. f64 arm: the same values converted as in E-SHIFT. Returns 1.
- `x2_shift(side i32, d1 i32, d2 i32, d3 i32) -> i32` (export). Returns 0 and changes nothing unless `side` is 0 or 1 and
  each `d_a` is in `0..31`. Else E-SHIFT; returns 1.
- `x2_frame(side i32) -> i32` (export). Returns 0 and changes nothing unless `side` is 0 or 1 and `imp2x = 1`. Else
  E-SHIFT's frame on the side, on the f64 arm and, while `stale2x = 0`, on the exact arm; returns 1.
- `x2_align(dir i32) -> i32` (export). Returns 0 and changes nothing unless `dir` is 0 or 1. Else E-BATH's alignment on
  `A`, f64 arm; `stale2x <- 1`; returns 1.
- `x2_contact(h f64, axis i32) -> i32` (export). Returns 0, adds 1 to `refusals2x` and changes nothing else unless
  `0 < h <= 2` (a NaN fails both tests) and `axis` is 0 or 1. Else E-COUP on the f64 arm; on the exact arm when `axis = 1`
  and `h = 2.0`, else `stale2x <- 1`. Returns 1.
- `x2_g(h f64) -> f64` (export): `atan(sqrt(0.5 * h))` for `0 < h <= 2`; outside it (a NaN included) returns `-1.0`.
- `x2_amp(k i32) -> f64` (`k = 0..7`, AMP2X's words; else `0.0`), `x2_mode(side i32) -> i32` (else `-1`),
  `x2_stale() -> i32`, `x2_refusals() -> i32`.
- `x2_digest() -> i64`: FNV-1a 64 (SPEC section 7) over HEAD2X's first 12 bytes (`mA`, `mB`, `stale2x`; not
  `refusals2x`) and AMP2X's 64. `x2_exact_digest() -> i64`: the same over `e2x` and EXA2X's 1,024 bytes; `0` when
  `stale2x = 1`.

The tier posts nothing to the ledger and writes no marks: it is an instrument tier, as L1 is.

## 7. Scripts (`gatex2.mjs` and `pinx2.rs` run the same)

Every script starts with S1's `x3_init(); x3_step()` and `x2_load_impulse()`. Probes: "the six probes" are kinds `0..5`
(B2-BRIDGE's six); "the basis probes" are kinds `0..3`, whose outputs are the four columns of an operator.
- **frames32** (`2 x 2 x 32,768` runs): for every mode `m` and `kind` in `{0, 2}`: `x2_init(m, 0, kind)`; `x2_frame(0)`;
  and for `kind` in `{0, 1}`: `x2_init(0, m, kind)`; `x2_frame(1)`. Pinned: one FNV-1a 64 over the exact digests in run
  order, per side.
- **generators** (`7 x 6` runs per arm): the programs of section 8, Arm E, on the six probes. Pinned: `x2_digest`,
  `x2_exact_digest`, and the FNV-1a 64 of the expanded call list (every argument in call order as `i32` or `f64` bits).
- **carry** (`8 x 4 x 4` runs): for each `h` of `H` (section 11), each `f` in `{a, x, y, c}`, each basis probe: the Arm S
  program of section 8 with `m(g)` contacts, `g = x2_g(h)`. Pinned: `x2_digest`.
- **keep** (`8 x 6 x 2` runs, plus `6` exact): for each `h` of `H` and each of the six probes: `x2_contact(h, 1)`; and
  separately `x2_align(1); x2_contact(h, 0); x2_align(0)`. At `h = 2`, the `x2_contact(h, 1)` runs also pin
  `x2_exact_digest`. Pinned: `x2_digest` per run.
- **tomography** (`4 x 4` runs): for `T` in `{16, 128, 512, 4096}` and `h = 3/T` (S1R's beat-0 width, `h(T, 0) = 3/T`),
  for each one-thing probe `|0>, |1>, |+>, |+i>` on `A` with `B = |0>` (kinds `0, 2, 5, 6`): `x2_contact(h, 0)`. Pinned:
  AMP2X's words.
- **refuse** (`8` calls): `x2_init(0, 0, 4)`; then `x2_contact(0.0, 1)`, `x2_contact(-1.0, 1)`, `x2_contact(2.25, 1)`,
  `x2_contact(NaN, 1)`, `x2_contact(1.0, 2)`, `x2_shift(2, 0, 0, 0)`, `x2_init(32768, 0, 0)`, `x2_init(0, 0, 7)`; each
  returns 0 and leaves `x2_digest` and `x2_exact_digest` as they were.

## 8. The programs: two things through S1's frame and the extension's transitions

**Frames.** The 15 frames are `U(m)` at the modes B2 names: `id (0,0,0)`, `a (8,0,0)`, `ai (24,0,0)`, `x (0,0,2)`,
`xi (0,0,30)`, `y (0,4,0)`, `yi (0,28,0)`, `c (0,0,24)`, `ci (0,0,8)`, `vy (0,2,0)`, `vyi (0,30,0)`, `vx (0,0,1)`,
`vxi (0,0,31)`, `u28 (0,0,28)`, `u4 (0,0,4)`. A program entry `F@s` (frame `F` on side `s`) expands to exactly two calls:
`x2_shift(s, d1, d2, d3)` with `d_a = (m_F,a - m_s,a) mod 32` against the side's current mode `m_s`, then `x2_frame(s)`.
The expansion is a function of the program and the opening modes; the expanded list is pinned (section 7).

**Opening.** Every program opens with `x2_init(0, 0, kind)`: both sides at mode `0` (`id`).

**The contact block.** `C(h)` is `x2_contact(h, 1)`. Arm E: `h = 2`, one contact. Arm S: `C(h)^m` is `m` consecutive
`x2_contact(h, 1)` with `m = m(g) = round((pi/4)/g)`, `g = x2_g(h)`, inside one `y` conjugation (the stricter option of
the two the review left: it builds the object `readUnitary_add` names, `U_read(e_3, m g)`, conjugated once, with the
fewest frames and so the least rounding). `K` in time order is `y@1, C(h)^m, yi@1`.

**The seven generators, in time order** (left to right; a product `(P (x) Q)` is written `P@0, Q@1`, side 0 first):

| generator | program after the opening |
|---|---|
| `K` | `y@1, C^m, yi@1` |
| `U_read(e_3)` | `C^m` |
| `W(c)` | `y@1, C^m, yi@1, u28@1` |
| `W(c^-1)` | `ai@0, y@1, C^m, yi@1, a@0, u4@1` |
| `W(a)` | `y@1, y@1, C^m, yi@1, u28@1, yi@1` |
| `W(y)` | `y@1, ai@0, y@1, C^m, yi@1, a@0, u4@1, yi@1, vyi@1, y@1, y@1, C^m, yi@1, u28@1, yi@1, vy@1` |
| `W(x)` | `y@1, ai@0, y@1, C^m, yi@1, a@0, u4@1, yi@1, vxi@1, y@1, y@1, C^m, yi@1, u28@1, yi@1, vx@1` |

These are B2's `ExactSchedules` read right to left: `W(c) = (I (x) u28) K`; `W(c^-1) = (a (x) u4) K (ai (x) I)`;
`W(a) = (I (x) yi) W(c) (I (x) y)`; `W(a^-1) = (I (x) yi) W(c^-1) (I (x) y)`; `W(y) = (I (x) vy) W(a) (I (x) vyi) W(a^-1)`;
`W(x) = (I (x) vx) W(a) (I (x) vxi) W(a^-1)`. `W(y)` and `W(x)` hold 14 frames and two contact blocks.

**The alignment identity** (gate XG4): `x2_align(1), x2_contact(h, 0), x2_align(0)` equals `x2_contact(h, 1)`.

## 9. Tolerances, derived

From IEEE-754 `u = 2^-53 = 1.11e-16`:
- **`tol_short = 1e-12`.** The f64 symbol is `to_f64` of an exact entry: 32 terms, error at most
  `32 max_j |c_j| u 2^-e` plus TRIG2X's error (`l1_sincos`, within `4e-16` absolute, L1's LG2(a)); for the frames of
  section 8 `max_j |c_j| 2^-e <= 1`, so `< 32 u + 32 * 4e-16 = 1.6e-14`. A generator program is at most 14 frames and 2
  contacts, each new amplitude two products and a sum (`< 200` complex operations, `< 4e-14`). The tomography reconstructs
  an affine map from four probes and applies it with 9 products (`< 50` operations).
- **`tol_carry = 1e-12`** (X2 against `b2.wasm`'s Arm S at the same `g`). The two build `K(g)`'s entries differently: X2 by
  two square roots, a reciprocal and a product (within `4 u` of the true value); B2 by its Horner `b2_cos`, `b2_sin` of
  `g = x2_g(h)`, bounded at `4 u` on `[0, pi/4]` by BARRINGTON-2, plus `$atan`'s one ulp. So `8 u` per entry per contact.
  The longest program is `W(y)` or `W(x)` at `h = 3/4096`: `2 x 41 = 82` contacts and 14 frames, each step at most 4 terms:
  `(82 + 14) * 4 * 8 u = 3.4e-13 <= 1e-12`.
- **`tol_norm = 1e-10`** (a spectral norm against its closed form). `||D||_2 = sqrt(lambda_max(D^dag D))`, the eigenvalue
  by `barrington4_ref::hermitian4_eigenvalues`' Jacobi on the `8 x 8` real form (written a second time in `gatex2.mjs`,
  the referee's value pinned). `|Delta lambda| <= 16 * 8 * u * 4 = 5.7e-14` (`||D^dag D|| <= 4`), and
  `|Delta ||D||| <= |Delta lambda| / (2 ||D||)`; the smallest closed form read is `8.9e-4` (`a`, `h = 3/4096`), so
  `3.2e-11`, plus `tol_carry` carried through the norm (`4 tol_carry`): `3.6e-11 <= 1e-10`.
- **`B_1(g) = g/2`**, the envelope, and **`tol_Cmax = 1e-6`** (`sqrt(tol_short)`), inherited from `BARRINGTON2_STAKE.md`.
  The envelope covers both blocks: with `delta = m g - pi/4`, BARRINGTON-2's closed forms (its lines 91 and 134) are
  `2|sin(delta/2)|` for `a` and `c`, `2|sin delta| sin(pi/8)` for `y`, `2|sin delta| sin(pi/16)` for `x`, each `<= g/2`
  when `|delta| <= g/2`.
- **`tol_trig = 4e-16`** absolute: L1's own trig bar (`SPEC_L1.md` section 9, LG2(a)), on `|x| <= pi`.
- Exact checks (`Cyc<32>`, digests, counts) use `0`.

## 10. Gates, each with its plant

Every gate GREEN and every plant CONVICTED before any line is read; a red gate means no line is read. Each plant is a
one-line change, at the place named, to a copy (the kernel's fragment, the referee or the host), never to the file under
test.

- **XG0 regime** (`1` module). The joined kernel imports nothing, validates with the regime's flags, and every earlier gate
  of that kernel is GREEN on it (S0, S1, S1P, S1R, S2, S3, S4, L1 and whatever the joined branch carries), with S1R's
  `r1_init(2, 15, 0) == 0` still refused (`0` imports, EXACT). B2-BRIDGE's gate B0 is not in this list: it pins main's
  `kernel.wasm` and is RED on any joined kernel by construction, until the lead re-records it (section 13). *Plant (copy of
  the fragment):* a `Math.cos` import added; XG0 must turn RED, and the plant fails if XG0 stays GREEN.
- **XG1 bits** (every pin of section 7). The kernel equals the referee in kernel mode (`0` differing digests, EXACT).
  *Plant (host):* bit 0 of AMP2X's first word flipped after the **generators** script's `W(y)|+0>`, whose `|00>` amplitude
  is `1/sqrt 2`; XG1 must report that pin DIFF, and the plant fails if it reports EXACT.
- **XG2 frames through S1** (`2 x 2 x 32,768` symbols, `225` shifts). In **frames32**, side 0's exact symbol equals
  `frames_exact::frame::<32>(32, m)` and side 1's equals `I (x) frames_exact::frame::<32>(32, m)` on `32,768/32,768` modes,
  both columns (`0` differing coefficients, EXACT); for each of the 15 frames reached from each of the 15 (itself
  included) by `x2_shift`, on each side, the symbol equals the directly initialised one (`2 x 225`, EXACT).
  *Plant a (copy of the fragment):* the Fourier sum with `zeta^(+...)` (B2-BRIDGE's P-B5); on `x = U(0, 0, 2)` it gives
  `x^dag`, error `2 sin(pi/8) = 0.765367`. *Plant b (copy of the fragment):* `x2_frame(1)` applied to side 0's index; on
  `x2_init(0, 8, 0)` (`B` at `a = -iX`) the symbol lands on `A`. XG2 must turn RED under each, and a plant fails if XG2
  stays GREEN under it.
- **XG3 the instrument reproduces the dilated read** (`4 x 4,096` modes). In **tomography**, the four probes give the
  affine map of `A`'s Bloch vector after tracing `B`; applied to S1R's own unread flavours (`r1_init(T, 15, 2);
  r1_frame(1)` on the unchanged kernel) it equals S1R's read flavours (`r1_init(T, 15, 0); r1_frame(1)`) on all `4,096`
  modes for each `T`, within `tol_short`. The criterion is `dilatedRead_bloch` at `theta = g(3/T)`; the gate checks X2,
  not the theorem. *Plant (copy of the fragment):* the contact on `axis = 1` (`e_3`) in place of `n_S1R` (B2-BRIDGE's
  P-B6). It lands on the gate's own quantity: S1R's read moves every flavour with a component off `n_S1R` toward
  `n_S1R`, the `e_3` contact toward `e_3`; on the probe `|0>` the two differ by `(1 - 29/35) sqrt(3)/2 = 0.148461` at
  `T = 16`, and the maximum over the 4,096 modes exceeds `tol_short`. XG3 must turn RED, and the plant fails if it stays
  GREEN.
- **XG4 the keep law and the alignment** (`8 x 6 x 2` runs, `6` exact). In **keep**: the keep is the factor on `A`'s Bloch
  component transverse to `e_3`, read from the `|+0>` probe after `x2_contact(h, 1)` as
  `x_A = 2 Re(conj(psi_00) psi_10 + conj(psi_01) psi_11)`; it equals `(1 - h/2)/(1 + h/2)` within `tol_short` at every
  `h` of `H`. On each probe the aligned run equals the unaligned `x2_contact(h, 1)` run within `tol_short`. At `h = 2` the
  exact arm's `U_read(e_3, pi/4)` equals `(I (x) y) Mx4::<32>::k_pi4() (I (x) y^-1)` on the six probes (`0` differing
  coefficients, EXACT). *Plant (copy of the fragment):* `t2` written `h` (not halved); at `h = 3/16` the keep reads
  `(1 - 3/16)/(1 + 3/16) = 0.684211` against `0.828571`, off by `0.144360`. XG4 must turn RED, and the plant fails if it
  stays GREEN.
- **XG5 refusal** (`8` calls). After `x2_init(0, 0, 4)`, every call of **refuse** returns 0 and leaves both digests as they
  were (`8/8`, EXACT), and `x2_refusals()` counts `5`. *Plant (copy of the fragment):* the domain test written `h <= 2.5`.
  `x2_contact(2.25, 1)` is then accepted on `|++>`: `s_3 (x) s_1 |++> = |-+>` and `sg != 0`, so AMP2X changes and
  `x2_digest` differs through AMP2X (not only through `stale2x`). XG5 must turn RED, and the plant fails if it stays GREEN.
- **XG6 the QVM is itself** (`6` generators, `5` faults). B2-BRIDGE's gate B4 at its standalone entry point, the line
  `GATE B4` of `cargo run --release -p holon-closure --example b2_bridge` (`Tableau` = `Statevector` within `tol_short` on
  the six Clifford+T generators, `Magic` exact on `x, W(y), NAND_1`, `holon::stabrank` exact). *Plant:* B2-BRIDGE's P-B4 as
  amended (`B2_BRIDGE_AMEND1.md`, five active faults), on the same line; every one must be convicted, and the plant fails
  if any passes.
- **XG7 B2 is itself** (`19` digests). Isolated `b2.wasm` equals `barrington2_ref` at its standalone gate,
  `node engine/kernel/gate_barrington2.mjs <pins>` with pins from `cargo run --release -p holon-closure --example
  barrington2 -- --pins` (`19/19`, `0` differing bits, EXACT); the file unchanged since `c8f7505d`. *Plant (host):* one bit
  flipped in `b2.wasm`'s `W(a)` buffer (that gate's P-G0); XG7 must turn RED, and the plant fails if it stays GREEN.
- **XG8 the referee's two modes** (`64` values). TRIG2X in `Trig::Kernel` equals `Trig::Platform` within `tol_trig`
  entry for entry. *Plant (referee):* one COS32 entry in `[0.5, 1)` moved by `8 ulp` (`8.9e-16`); XG8 must turn RED, and
  the plant fails if it stays GREEN.
- **XG9 each arm is the other** (`7 x 6` runs). After each Arm E generator on each of the six probes, the f64 arm equals
  `to_f64` of the exact arm (TRIG2X, as section 3) within `tol_short`. *Plant (copy of the fragment):* the f64 contact
  written with `+i sg`; on `|+0>` after `U_read(e_3)` the two arms differ by `2 sg |amp| = 1` on two amplitudes. XG9 must
  turn RED, and the plant fails if it stays GREEN.

Each plant acts where its carrier is nonzero, in the sector the plant acts on: the import plant adds an import to a module
that has none; XG1's flip lands on an amplitude of magnitude `1/sqrt 2`; XG2's sign reversal acts on `x`, whose
off-identity phase is `pi/8`, and its side swap on `a`, which is off-diagonal; XG3's axis swap acts on flavours off both
axes; XG4's unhalved width acts at `h = 3/16 > 0`; XG5's widened domain acts on `|++>`, which the contact moves; XG6's and
XG7's plants are B2-BRIDGE's and BARRINGTON-2's, convicted there on nonzero carriers; XG8's moved entry is a cosine of
`|value| >= 0.5`; XG9's sign acts with `sg = 1/sqrt 2` on a probe off the contact's eigenstates.

## 11. The read that closes the bridge

`H = {3/4096, 3/512, 3/128, 3/16, 1/2, 1, 3/2, 2}`: S1R's four beat-0 widths, three widths in E-COUP's domain between them
and `pi/4`, and `pi/4`. `g(H) = 0.019134, 0.054074, 0.107833, 0.297123, 0.463648, 0.615480, 0.713724, 0.785398` rad;
`m(g) = 41, 15, 7, 3, 2, 1, 1, 1`.

**The legs, per generator.** LX1 at `pi/4`:

| generator | B2 leg (exact) | B2 leg (f64, `b2_build_w_f64` code) | QVM |
|---|---|---|---|
| `K(pi/4)` | `b2_build_w_exact(6)` (the P3 path: `W(c)` without `u28`, which is `K`) | `0` | yes |
| `U_read(e_3, pi/4)` | none in `b2.wasm`: `b2_bridge_ref::u_read_e3_pi4_exact` (Rust) | none: the Rust referee | yes |
| `W(c)` | `0` | `1` | yes |
| `W(c^-1)` | `1` | `2` | yes |
| `W(a)` | `2` | `3` | yes |
| `W(y)` | `3` | `4` | yes (`Magic`) |
| `W(x)` | `4` | `5` | no: outside `holon-qasm`'s ring (B2-BRIDGE L3) |

So `U_read(e_3, pi/4)` is compared three ways as X2, the Rust referee and the QVM, and `W(x)` as X2 and `b2.wasm`. X2's
states reach `holon::stabrank` through the exact arm narrowed to `Z[e^{i pi/4}]` (`Mx::narrow::<8>`); their rotation into
the X and Y bases is host arithmetic in `gatex2.mjs`, instrument code, pinned under XG1. LX2 is two ways at every `h`: X2
and `b2.wasm`, each against the closed form `C(f)`; the QVM does not enter LX2.

Within each line the branches are tested top to bottom; exactly one fires.

### Line LX1: the seven two-thing generators at `pi/4` (`7 x 6` probes, `108 + 18` distributions)

| branch | condition (first that applies) |
|---|---|
| **LX1-THREEWAY-EXACT** | X2's exact arm on the four basis probes equals the exact B2 leg of the table above for all seven generators (`7/7`, `0` differing coefficients); X2's f64 arm equals `b2.wasm`'s f64 leg and the QVM on all `108` distributions of the six Clifford+T generators (six probes, bases Z, X, Y) within `tol_short`; X2's `W(x)` equals `b2.wasm`'s on its `18` distributions within `tol_short`; `holon::stabrank` classifies X2's seven output states on the probe of B2-BRIDGE (`6/6` stabilizer, `1/1` non-stabilizer `W(y)|+0>`) |
| **LX1-EXACT-ONLY** | the exact clause holds (`7/7`) and any other clause of `LX1-THREEWAY-EXACT` fails |
| **LX1-MISMATCH** | none of the above |

### Line LX2: the coupling carried from `0.297123` rad to `pi/4` (`8 x 4 x 4` columns)

The clauses, at each `h` of `H`, for `f` in `{a, x, y, c}`, on X2's operator (the four basis-probe columns of the Arm S
program):
- **(L2a)** X2's `W_S(f)` equals `b2.wasm`'s `b2_build_w_f64(code(f), g, m)` entry for entry within `tol_carry`.
- **(L2b)** X2's `||W_S(f) - C(f)||_2` equals BARRINGTON-2's closed form at `delta = m g - pi/4` within `tol_norm`
  (`C(f)` the exact Arm E operator; the closed forms evaluated by the referee in `Trig::Kernel` and pinned).
- **(L2c)** X2's built `K(g)` (the program `K` with `m = 1`, four basis-probe columns) is diagonal (every off-diagonal entry
  within `tol_short` of `0`), and its measured `C_max = |Im(K_11 conj(K_00))| = sin 2g` equals `2 sqrt(t2)/(1 + t2)` within
  `tol_short` and exceeds `tol_Cmax`. (The stricter option the review left: a diagonal `K` has the Makhlin invariants of its
  one phase, so reading the phase with the off-diagonals checked is the whole invariant, and it fails if the contact is not
  `K`.)
- **(L2d)** at `h = 2` (`m = 1`): `W_S(f) = C(f)` entry for entry within `tol_short`.

| branch | condition (first that applies) |
|---|---|
| **LX2-CARRIED** | (L2a), (L2b), (L2c) at all eight `h`, and (L2d) |
| **LX2-CARRIED-AT-PI4** | (L2a) at all eight `h` and (L2d), and (L2b) or (L2c) fails at some `h < 2` |
| **LX2-MISMATCH** | anything else, including any failure of (L2a) |

An implementation disagreement with `b2.wasm` is (L2a) and can only fire `LX2-MISMATCH`; it never reads as a carry.

**Line plants.** *PLX1 (copy of the fragment's host program):* `W(c)` built without its `u28@1` (B2's plant P3,
`W(c) = K(pi/4)`); LX1 must fire `LX1-MISMATCH` (`u28` carries the phase `pi/4` on `B`, so the exact clause fails and no
f64 clause can rescue it), and the plant fails if it does not. *PLX2 (host program, X2 only; `b2.wasm` keeps `m`):*
`m(g) + 1` contacts at `h = 3/16` (`4` contacts, `|4 g - pi/4| = 0.403094`); X2's `W_S(f)` then differs from `b2.wasm`'s by
far more than `tol_carry`, so (L2a) fails and LX2 must fire `LX2-MISMATCH`; the plant fails if any other branch fires.
Both act on nonzero carriers: PLX1 drops a frame of phase `pi/4`; PLX2 adds a contact of angle `0.297123`.

**Kills.** *K-GATE:* any of XG0 to XG9 RED or any plant not CONVICTED: NOT READ. *K-STALE:* an exact-arm digest read while
`stale2x = 1` is `0` and fails every exact clause it enters. *K-COUNT:* a gate or line whose work count falls short of the
count it states is RED.

**Theorems cited and their hypotheses.** The spine theorems of section 1 name the object; XG3 constructs their
hypotheses on X2 (a unit axis `n_S1R`, a fresh bath `|0>`, the angle `theta` with `cos 2 theta = (1 - t2)/(1 + t2)`) and
its plant breaks one of them (the axis). Brylinski and Brylinski's universality theorem needs an entangling two-thing gate
and a dense one-thing set: X2 constructs the first and (L2c) measures it (`C_max > tol_Cmax` read from X2's built `K`), and
the second is S1's 32-grid frames (BARRINGTON-1). The contact-quantization envelope needs `m(g) = round((pi/4)/g)`; X2
constructs it by repeating the contact. **Complexity:** X2 sits inside BQP, as B2-BRIDGE does; Brylinski universality is a
statement about a gate set, with no bearing on P against NP.

## 12. Credit and prior art

Checked against `PRIOR_ART.md` rows C1, C2 (Cedzich, Joye, Werner and Werner; Fillion-Gourdeau, MacLean and Laflamme: the
palindromic walk), C13 (Barrington; Ablayev, Moore and Pollett), C29 (Giles and Selinger: exact `Z[e^{i pi/4}][1/2]`
arithmetic), C37 and C38 (Kraus; Stinespring; Nielsen and Chuang: the read's Kraus form and reversible dilation), and
Makhlin (2002), Kraus and Cirac (2001), Brylinski and Brylinski (2002) for the two-thing invariants and universality,
Aaronson and Gottesman (2004) and Dehaene and De Moor (2003) for the QVM's tiers. The extension builds what these name on
the walk's frame and the read's reversible form; each is credited where it is used.

## 13. What is the research lead's

**Which kernel X2 builds on, and B0's pin.** X2 is a fragment of the certified kernel: it calls `$l1_sincos` and `$atan`,
reads XC3, and drives S1R's transitions in the same module, so building it changes `kernel.wasm`. Other branches are
extending the certified kernel today. Two consequences hang on the choice: `BASE2X`, the memory line and XG0's list of
earlier gates follow from the kernel X2 joins; and B2-BRIDGE's gate B0, which pins main's `kernel.wasm` by digest and is
RED on any joined kernel, either is re-recorded on that kernel by the lead's ruling or stays out of XG0 (XG6 and XG7 run at
their standalone entry points either way). The question: which kernel branch does X2 build on, and is B0's pin re-recorded
on it?

## 14. Review applied (`SPEC_B2X_REVIEW.md`, `21d05c6a`)

- **M1** Section 1 rewritten: the spine proves the reversible read (`readUnitary_unitary`, `readUnitary_add`,
  `dilatedRead_eq_kraus`, `dilatedRead_bloch`, added as witnesses); XG3 recast as a gate on the instrument; LX2 recast as
  reading X2's `U_read(e_3, m g)`.
- **M2** Section 8 now binds the opening `x2_init(0, 0, kind)`, the shift rule, side order (side 0 first), the Arm S form
  (`y, C^m, yi`, the stricter option, reason given there), the probe kinds, and pins the expanded call list.
- **M3** New **keep** script (single contacts at all eight `h`, aligned runs, exact digest at `h = 2`); the keep's axis
  and read-out formula stated in XG4.
- **M4** **refuse** opens with `x2_init(0, 0, 4)`; `x2_init` resets `refusals2x`; XG5's plant landing through AMP2X stated.
- **M5** **frames32** and XG2 extended to side 1 (`I (x) frame`), with plant b (`x2_frame(1)` on side 0's index).
- **M6** LX2's C_max now measured from X2's built `K` (L2c); the bar clause replaced by the closed forms within `tol_norm`
  (L2b); `g/2` kept as the envelope and said to hold by construction; section 0 says what LX2's content is.
- **M7** LX2's clauses numbered (L2a) to (L2d); branches rewritten so any (L2a) failure fires `LX2-MISMATCH`.
- **M8** Sections 0 and 3 reworded (Cayley keep admitted by E-COUP; S1's frame and the extension's transitions); the route
  to `pi/4` named per part of `H`; M-WORD-NAMES-THE-WRONG-QUANTITY cited.
- **S1** Tolerances recounted: 32-term `to_f64`, 14 frames, 82 contacts, `b2_cos` at `4 u`; `tol_carry` restated
  `3.4e-13 <= 1e-12`.
- **S2** The envelope cites BARRINGTON-2's two-block closed forms for `y` and `x`.
- **S3** Leg table per generator in section 11; `U_read(e_3, pi/4)` compared against the Rust referee and the QVM; LX2
  stated two-way.
- **S4** `LX1-EXACT-ONLY` widened to "exact `7/7` and any other clause fails"; the path to `holon::stabrank`
  (`narrow::<8>`) and the host basis rotation stated.
- **S5** Witnesses `Read.read_moved`, `StraightLine.cone_frames` added (`Reach.comp` cited in text: the audit resolves a
  witness by its last name segment, which `Reach.comp` does not give); `Read.count_kept` dropped; `readUnitary_unitary`
  carries the unitarity claim.
- **S6** Cited M-WORD-NAMES-THE-WRONG-QUANTITY, M-LEGS-SHARE-A-FOOT (where the legs are independent stated),
  M-SOLVED-THEN-PREDICTED and M-RETRODICTION-AS-PREDICTION (both, the stricter option), M-UNTESTED-GAP, M-VACUOUS-SUCCESS
  (work counts on every gate and line, K-COUNT); M-HOMOG restated as no locality claim.
- **S7** Every plant names where it is planted; XG3's landing on the 4,096-mode maximum stated; PLX2 is X2-only and must
  fire `LX2-MISMATCH`.
- **S8** XG6 and XG7 at standalone entry points (`b2_bridge` example's `GATE B4`; `gate_barrington2.mjs`); B2-BRIDGE's B0
  removed from XG0 until re-recorded; the open question sharpened (section 13).
- **S9** Section 6 completed: return values and refusals of `x2_frame`, `x2_align`, `x2_g`, `x2_amp`, `x2_mode`; which
  `$l1_sincos` result fills which table; `Cyc<32>` conjugation; XC3's site index; how `2^(-e)` is formed.
- **S10** `Trig::Platform` kept and gated: XG8 (Kernel against Platform within L1's `4e-16`) with its plant (the stricter
  option over dropping it).
- **S11** XG9 added: f64 arm against `to_f64` of the exact arm after every Arm E generator, with its plant.
- **S12** One line on complexity added in section 11: inside BQP; universality is about a gate set, with no bearing on P
  against NP.
- **S13** Section 3 says why E-SHIFT wraps modulo 32 (even displacements, `U(m + 32) = U(m)`) and that the `|1>` column
  comes from the `SU(2)` identity, checked by XG2.
