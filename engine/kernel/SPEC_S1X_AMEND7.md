# SPEC_S1X amendment 7: lane C, the correlator lane, and lane D, the digit lane, for RIPPLES-1 and RIPPLES-2

COMMITTED 2026-12-08, after its one blind review (verdict: commit after fixes; every must-fix and should-fix applied here in one
pass). On branch `kernel/ripples-lanes`, from `kernel/s1x-build` at `e8cb077c`, which has since merged `kernel/s1x-build` at
`71218c53` (amendment 6's device step) and `origin/main` at `ff2bc490`. It is committed alone by the research lead's session,
after `conformance/omega/RIPPLES_LANES_RULING1.md` and before the first build step of either lane. `SPEC_S1X.md` (`10ac1d5f`)
and amendments 1 to 6 stand in every line this file does not replace. **Nothing in it has been written, built or run. No read
of RIPPLES-1 or RIPPLES-2 has been taken.**

**Who uses it.** Two frozen stakes on `origin/main`, which name these lanes as their kernel tier:
- RIPPLES-1, `conformance/omega/RIPPLES1_STAKE.md` (frozen `0eaaf168`, blob `0f2a7a5e`), with its amendment 1
  (`RIPPLES1_AMEND1.md`, `24a51c74`, blob `787f57f3`: the pivot's tier and P-FACTOR `3`) and its amendment 2
  (`RIPPLES1_AMEND2.md`, `2a15538a`, blob `1dd0dc1e`: C-7's range `ln x` from `-10` to `10`, and C-3 as `L sum |W_R|^2 P`):
  lane C, tasks C-1 to C-7.
- RIPPLES-2, `conformance/omega/RIPPLES2_STAKE.md` (frozen `f623eba8`, blob `97713b29`): lane D, tasks D-1, D-1b, D-2 to D-4.
  D-3's long-ladder harmonics call lane C's C-7, so one implementation serves both stakes.
- `conformance/omega/RIPPLES_LANES_RULING1.md` (committed alone before this file): G-KERNEL's 18 slots, G-BIT-P as a
  re-association in both stakes, G-ISO on the continuum forms, G-C6's increment clause on W-SHARP. This contract binds each as
  ruled.

**Two faults in RIPPLES-1, found while drafting this file, corrected at source by RIPPLES-1 amendment 2:** C-7's staked lower
end `ln x = -6` left tails of `3.1e-8` (W-GAUSS), `5.1e-8` (W-POISSON) and `3.1e-8` (W-ROOT) of `A_1` against G-R's `1e-10`
(now `ln x` from `-10` to `10`, every tail at most `5.6e-13`); and C-3's written `sum F_R P / L` did not give G-SLAB's own
answer (now `L sum |W_R|^2 P`). This contract binds both corrected forms.

**Owed, not bound here.** RIPPLES-3 (`conformance/omega/RIPPLES3_STAKE.md`, frozen `3b60525e`, blob `d2f247e5`) names lane D's
doubling extension, D-W: W-1, the recursion `A_f(D) = sum_d A_(r_f)(d) A_(f-1)(D - 2^(f-1) d)` with multipliers `2^(n-1)`,
`3^(n-1)` (G-TRIPLE) and the mover's (G-MOVER), and W-2, `P_f(D)` and its moments. D-W is bound by a later amendment to
`SPEC_S1X`, committed alone after this one and before D-W's first build step. This amendment binds lanes C and D for RIPPLES-1
and RIPPLES-2 only.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-LOOP-BLIND, M-HOMOG,
M-FIRST-VIOLATION-ONLY, M-PARITY-PROTECT, M-VOLUME-SCALE, M-CONTROL-CANNOT-FAIL.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of sections 7 and 8 names the script or the staked carrier it is read on, and the
  sector where it is nonzero. The stakes' own plants keep the carriers and sectors the stakes and ruling 1 give them.
- **M-CONTROL-CANNOT-FAIL.** Each contract plant is checked on paper to change bits on its named pins (XC-P1 needs a tree of
  three or more set bits; XC-P2 a near-cone inside its threshold; G-BIT-P a re-association, never a commuted pair).
- **M-DEVICE-CLASS.** Both device lanes are held to the kernel's bits (XC6, XD6, G-BIT), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Every file and line cited names bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, not a sensor (section 10).
- **M-LOOP-BLIND, M-HOMOG.** Contacted by "loop" (program loops over indices; no holonomy is read) and by the stakes' block
  grids, whose homogeneity is each stake's own (its M-HOMOG line).
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row, not the first.
- **M-PARITY-PROTECT.** Contacted by "parity" in the cone kind (the parity of the count of `L/2`'s, an integer label that picks
  `U = +1` or `-1`). No observable is read inside a protected sector; the cones take the stakes' rule.
- **M-VOLUME-SCALE.** Contacted by "lattice" (the lattice windows and momenta). The grid sizes are the stakes' own (`L` in
  `{512, 1024, 2048}` with `e_L` read across them; `L = 729` for C-6); this contract adds no staked grid and widens none.

witness: none (a kernel contract; its gates compare bits made by the kernel, the referee and the device, and numbers against the
stakes' closed forms; it states no Lean claim. The stakes and ruling 1 carry the spine's witnesses.)

## 0. What the two lanes are, and what stays host arithmetic

**Lane C** computes two-point functions of translation-invariant Gaussian states of the walk on an `L^3` torus (C-1 to C-5), the
closure prices of the ladder of closed views with its planted ladder (C-6), and the Mellin harmonics of a window (C-7). Its unit
of work is one **summand** (one momentum `q` of one `P_O(k)`), one **alias term** (one fine momentum of one tier's coarse step),
one **transverse chain** (C-4), or one **quadrature point** (C-7). Sums over these are taken in the bound tree of section 1.

**Lane D** builds the frame's position-space kernel `A_r(d)` from the five sub-steps (D-1), the control's coherent kernels
(D-1b), the leak `p_j` as a digit sum over `18^j` strings (D-2), the ensemble spectra and their carrier readouts (D-3), and the
realised outcomes (D-4).

**Host arithmetic** (ruling 2 of `SPEC_S1X.md`: Rust, fed the lanes' outputs as bits, deterministic, with its own plants):
every slope `s_d = log2(...)`, mean over `d`, `e_L`, `e_W`; line T's forms and fits; line I (G-I); line H (G-H1); line A
(G-A1); the closed forms the gates compare against (the Gamma-function harmonics, G-C6's Fejer closed form, G-MOVER's leaks,
G-AN's ratio); the constants handed to the lanes as bits (`T`, `omega`, `sigma_j^2`, `q_j`, `N_W`, `X_TH`); every bar, count
and branch.

**No Rust instrument exists for either lane.** As for amendment 2's arms (ruling 6), the bound text is this file and its referee
is written with the fragments, in kernel mode. There is no frozen crate and no FG1 or XG2(a) for these lanes. The physics is
held by the stakes' own gates, each of which has an independent route or a closed form.

## 1. Numbers and the binding order

All arithmetic f64, no fused multiply-add, IEEE `sqrt`, no `v128`, as `SPEC_S1X.md` section 1.

**Reused leaves, unchanged** (lane M at (a), lane R at (a), `S1X_RESULTS.md`): `$sx_sc` (`l1_sincos` with the `|x| < 64`
check), `$sx_rot`, `$sx_mul`, `$sx_frame`, `$sx_frame_k`, `$sx_beat`, `$sx_omega_of` (through `$sx_atan2p`), `$sx_eig`
(`eig_plus`), `$sx_cmul`, `$sx_cnorm2`, `$sx_m2mul`, `$sx_matq`, `$a_exp` (S4: `0.0` at or below `-708`, a trap above `709`).
Every `$a_exp` argument here lies in `[-inf, 63]`: `x / T` with `|x| <= pi` and `T >= 0.05` (the pins' smallest; `22.3` at the
staked `T = 0.14112`); `(3 - s) t` with `t <= 10`; the windows' arguments are `<= 0`.

**One new transcendental, `$sx_ln(x)`** (closed-list entry (7), this amendment's choice). Lane C needs `ln` for the entropy and
the capacity of entanglement (C-4), and the kernel has none. `$sx_ln` is fdlibm's `__ieee754_log` (`e_log.c`, Sun Microsystems,
1993; version 1.3 95/01/18), transcribed operation for operation: the split `x = 2^k (1 + f)` on the high word,
`sqrt(2)/2 < 1 + f < sqrt(2)`, its small-`f` branches, `s = f / (2 + f)`, the polynomial in `z = s^2` and `w = z^2` with `Lg1`
to `Lg7`, and `k ln2_hi - ((hfsq - (s (hfsq + R) + k ln2_lo)) - f)`, its constants as literal `f64.const` with fdlibm's bits.
It is called only on `x` positive, finite and normal; anything else is refused before the call (section 6). Credit: fdlibm, Sun
Microsystems (1993). Reason: fdlibm's documented error is under 1 ulp, and S0's `$atan` and L2's `l2_atan2` are already fdlibm
transcriptions.

**Arguments reduced in integers** (closed-list entry (5), as amendment 2 reduced lane R's phase). Every phase whose argument is
`2 pi n / N` for integers `n`, `N` is formed as `r = n mod N` in `i64` (`rem_s`, plus `N` where negative), then
`x = (TWO_PI * f64(r)) / f64(N)`, `TWO_PI` the f64 `0x401921FB54442D18`. **The integer test alone decides the branch:** where
`r > N/2` (`2 r > N` in `i64`) the call is `$sx_sc(x - TWO_PI)`, else `$sx_sc(x)`; a negative phase negates the sine. Every
argument is then within `[-PI, PI]` to one rounding. This binds `cos(ell q_1)` (G0-P1), `e^(i q_a Delta)` (C-4), the slab and
block windows' `sin(pi n / L)` and `e^(-i k z)` (C-3, G-C6), and the transform's twiddles (C-6).

**Arguments reduced in floats** (C-7 and the continuum forms only, where the argument is not a rational multiple of `2 pi`):
`r = y - TWO_PI * nearest(y / TWO_PI)`, four operations in that order (`f64.div`, `f64.nearest`, `f64.mul`, `f64.sub`), then
`$sx_sc(r)`. The reduction's error is at most `|y| u` in the angle; it is bound arithmetic, the same on every side.

**Powers of three.** `b = 3^j` for `0 <= j <= 33` is exact in f64 and is formed by repeated `f64.mul` by `3.0`. The long ladder's
`3^i` for `i` in `[-40, 40]` is read from **`POW3`**, a data segment of 81 f64 in `d6_corrx.wat` (`POW3[i + 40]`): each entry is
the correctly rounded value of the rational `3^i` (round to nearest, ties to even), computed by the referee in big integers and
pinned (`pinsc.json`); the entries for `0 <= i <= 33` are exact.

**The bound tree.** Every sum this contract names (over momenta, aliases, strings, transverse momenta, eigenvalues, directions,
quadrature points) is the pairwise tree on the index order:
`S(a, n) = a[0]` for `n = 1`; `S(a, n) = S(a, h) + S(a + h, n - h)` for `n >= 2`, `h` the largest power of two below `n`.
For `n` a power of two this is the perfect binary tree. The tree splits over aligned blocks of `2^b` with no bit changed: the
sum of `n` terms equals the tree, by the same rule, of the `ceil(n / 2^b)` block sums (the last block partial), because
`h / 2^b` is the largest power of two below `ceil(n / 2^b)`. A complex or quaternion sum is one tree per real component. The
kernel evaluates it with a stack of partial sums (the cascade form): push each term; then, once per trailing zero bit of the
count of terms pushed so far, pop two and push their sum; at the end combine the stack from the top down. That is `S` above, for
every `n`. Reason for the choice: one rule for every sum in both lanes, and it splits over launches without changing a bit.

**Momenta.** On the `L^3` torus, `q_a = (TWO_PI * f64(m_a)) / f64(L)`, `m_a` in `[0, L)` (the record's `mode_k`, `[0, 2 pi)`),
and `q + k` is formed from the wrapped integer index `(m_a + Delta_a) mod L`, never by adding floats. The linear index is
`i = m_0 + L (m_1 + L m_2)`.

**The eight cones, in integers.** A momentum is a cone when every `m_a` is `0` or `L/2` (`L` even). Its kind is the parity of
the count of `L/2`'s: even, quasi-energy `0` (`U = +1`); odd, quasi-energy `pi` (`U = -1`) (`corner_phase`). The cone test never
reads a float. `$sx_eig` is never called at a cone (it divides by `|v| = 0` there).

## 2. Lane C, the correlator lane

### 2.1 The band (C-1)

For a momentum `q` and a carrier `p` (`0` the frame, `1` beat P): `Q = $sx_beat(p, q)` (lane M function 1's quaternion,
`U = Q0 - i Q_v . sigma`); `omega = $sx_omega_of(Q)` (function 1's `O4`, in `[0, pi]`); off the cones, `u = $sx_eig(Q)` and
`P+ = (cnorm2(u0), cmul(u0, conj u1), cnorm2(u1))` (function 9's `O8 .. O11` form; `P+_10 = conj P+_01`), `P- = I - P+`
entrywise (`delta_ij - P+_ij`), and the hermitian quasi-energy `h = omega (2 P+ - I)`, entry by entry
`omega * ((2.0 * P+_ij) - delta_ij)`.

**At a cone** the band is undefined and a **cone rule** (an input) fixes the state's correlation there:
- rule 0, the stakes' rule: `C = (1/2) I` for every state built on the bands;
- rule 1, `cell.rs`'s own band (G-CAP's C1 clause, "with `cell.rs`'s own band at the cones"): `nhat`'s fallback axis `e_z`
  (`cell.rs` line 77, taken where `|v|` vanishes), so `P- = diag(0, 1)` and `P+ = diag(1, 0)`.

At a cone `h = 0` (quasi-energy `0`) or `h = -pi I` (quasi-energy `pi`, `h = i log U` on the principal branch, `log(-1) = i pi`),
and fn 1 returns `O6 .. O9` as the cone rule's `P+` (rule 0: `(1/2, 0, 0, 1/2)`; rule 1: `(1, 0, 0, 0)`), with `omega` as
`$sx_omega_of` gives it and `O0` the cone kind.

**The amendment's choice: function 1's quaternion with function 9's leaf, not function 9 itself.** Function 9 is
`eig_plus(beat_driven(k, a, lambda))`. At `lambda = 0` it multiplies every angle by exactly `1.0` and its quaternion is beat P's
in bits; it has no frame. So the lane takes function 1's quaternion for both carriers and applies function 9's leaf `$sx_eig` to
it: one quaternion source per carrier, no new arithmetic.

### 2.2 The states and the summand (C-2)

A state is its `2 x 2` correlation `C(q)`, formed from the band:

| code | state | `C(q)` | at a cone |
|---|---|---|---|
| 0 | C0, product | `p I` | as off the cones |
| 1 | C0, planted (G0-P1) | `(p0 + (p1 * c)) I`, `c = cos(ell q_1)` reduced in integers | as off the cones |
| 2 | C1, the filled band | `P-` | the cone rule |
| 3 | C2, Floquet-Gibbs | `a P- + b P+`, `a = f(-omega)`, `b = f(omega)`, `f(x) = 1.0 / ($a_exp(x / T) + 1.0)` | the cone rule (rule 0) |
| 4 | the band filled to `mu` (G-FS) | `P- + [omega < mu] P+` (the test `f64.lt`) | the cone rule (rule 0) |
| 5 | G-AN-SUM's state | `diag((1 + r c1) / 2, (1 - r c1) / 2)`, `c1 = cos q_1` reduced in integers | as off the cones |
| 6 | not a state (G-PAULI-P) | `1.5 I` | as off the cones |

`T` is handed in as bits in the carrier's own quasi-energy: `T` on the frame, `3T` on the beat (the stake's "temperature `3T` in
the beat's quasi-energy"; the host forms `fl(3.0 * T)`). The two `T` are the host's `sqrt(a / (2 h))`, `h = 25.1067`, `a` in
`{1, 3.53}`.

**The summand**, for a vertex `v` (`0`: count, `V = I`; `1`: quasi-energy, `V = (h(q) + h(q + k)) / 2`, formed entrywise as
`(h_ij + h'_ij) * 0.5`):
- count: `M = I - C'` entrywise; `X = m2mul(C, M)`;
- quasi-energy: `M1 = m2mul(V, I - C')`, `M2 = m2mul(M1, V)`, `X = m2mul(C, M2)` (`V` is hermitian, so `V^dagger` is read as
  `V`);
- the summand is `(X00.re + X11.re, X00.im + X11.im)`. Its imaginary part is a rounding residue and is printed, never used.

`C' = C(q + k)` from the wrapped index. **`P_O(k) = S / f64(L^3)`**, `S` the bound tree of the real parts over `i` in
`[0, L^3)`. The two plants that drop the `q = 0` term (G-AN-SUM-P, G-SUM-P) are an input `skip0` that replaces the `i = 0`
summand by `+0` (the tree keeps its shape).

**The lattice scalar (G-AN), not a sum:** `P_phi(k) = 1.0 / (2.0 * w)`, `w = sqrt(sum_a 4.0 * s_a^2 + m2)`, `s_a = sin(k_a / 2)`
from `$sx_sc` (the argument `pi m_a / L` reduced in integers as `2 pi m_a / (2L)`), the sum over `a = 0, 1, 2` left to right,
`m2` the plant's `m^2` (`+0` for the gate).

### 2.3 Slabs (C-3, as corrected by RIPPLES-1 amendment 2)

For a slab normal to `e_z` of `R` planes, from `P(k_m e_z)` at every `m` in `[0, L)` (written by the host as the lane's bits):
**`Var(R) = f64(L) * S`**, `S` the bound tree over `m` of `F_R(m) * P(k_m e_z)`, the windows unnormalised (`w_R(0) = 1`).
**Sharp:** `F_R(m) = s1^2 / s2^2`, `s1 = sin(pi (m R mod 2L) / L)`, `s2 = sin(pi m / L)` (both reduced in integers), and
`F_R(0) = R^2` (an integer test). **Smooth (the amendment's choice of lattice form, which amendment 2 leaves to this file):**
`F_R(m) = TWO_PI_R2 * $a_exp(-(R * R) * qt2)`, `qt2 = 4.0 * s^2`, `s = sin(pi m / L)`, `TWO_PI_R2 = fl(TWO_PI * fl(R * R))`:
amendment 2's continuum `2 pi R^2 exp(-k^2 R^2)` with `k` replaced by the lattice `|q~| = 2 |sin(k/2)|`, the form RIPPLES-1 gives
C-6's smooth windows. The exponent `alpha_s` does not depend on the normalisation. `R` in `{4, 8, 16, 32, 64}` and, for
G-SLAB-P, `R + 1` on the lane against `R` on the host; `L` in `{256, 512}`. `sxc_slab` accepts any `L` in `[2, 2048]` (the slab
reads no cone) and `R` in `[1, L]`. RIPPLES-2's control slab variances (`R = 27, 81, 243`, section 3.4) use the same export.

### 2.4 The capacity of entanglement (C-4)

For a slab normal to axis `a` of `R` sites, at each transverse momentum (`L^2` of them, linear index `m_b + L m_c` over the
other two axes in rising order):
1. **The chain.** `C(q)` at the `L` momenta along `a` (C-1 and C-2, with the state's cone rule).
2. **The Toeplitz blocks.** For `Delta = 0 .. R - 1`: `T_Delta = (1/L) S_Delta`, `S_Delta` the bound tree over `m_a` of
   `C(q) e^(i q_a Delta)` (each of the four entries' real and imaginary parts its own tree; the phase reduced in integers,
   `r = (m_a Delta) mod L`); `(1/L)` as `f64.div` by `f64(L)`. `T_(-Delta) = T_Delta^dagger`, exactly (a copy and a negation).
3. **The matrix.** `n = 2R`, `A[(z, s), (z', s')] = T_(z - z')[s][s']`, row-major, `(z, s)` at index `2z + s`. The input
   `drop` (`-1` none, else a layer `z` in `[0, R)`) removes that layer from this chain's matrix (`n = 2R - 2`).
4. **Cyclic Jacobi, complex hermitian** (the amendment's text; credited to Jacobi (1846), the cyclic order and its convergence
   to Forsythe and Henrici (1960), the rotation's `t` to Rutishauser). A sweep visits `(p, q)` for `p = 0 .. n - 2`,
   `q = p + 1 .. n - 1`. At each: `a = A_pp.re`, `b = A_qq.re`, `c = A_pq`, `g = sqrt(c.re^2 + c.im^2)`. If `g == 0`, skip. Else
   `tau = (b - a) / (2.0 * g)`; `t = sgn / (|tau| + sqrt(1.0 + tau * tau))` with `sgn = +1` for `tau >= 0`, else `-1`;
   `kc = 1.0 / sqrt(1.0 + t * t)`; `ks = t * kc`; `e = (c.re / g, c.im / g)`. For every `k != p, q` in rising order:
   `x = A_kp`, `y = A_kq`; `A_kp <- kc x - cmul(y, (ks e.re, -ks e.im))`; `A_kq <- cmul(x, (ks e.re, ks e.im)) + kc y` (each
   complex sum one `f64.add` or `f64.sub` per part); `A_pk <- conj A_kp`, `A_qk <- conj A_kq`. Then `A_pp <- (a - t * g, 0)`,
   `A_qq <- (b + t * g, 0)`, `A_pq <- A_qp <- (0, 0)`. Derived in section 11: this zeroes `A_pq` and moves the diagonal by
   `-+ t g`. **Stop:** before each sweep, `off` = the bound tree of `|A_pq|^2` over `p < q` in sweep order and `dg` = the bound
   tree of `A_ii.re^2`; stop when `off <= 2^-106 * dg` or after 64 sweeps. The sweep count and the count of applied rotations
   (`g != 0`) are outputs; a record that reaches 64 sweeps is printed by every gate that reads it.
5. **The sums.** The eigenvalues are the diagonal in index order. Each `nu` is clamped to `[0, 1]` by comparisons; a `nu` below
   `2^-1022` or equal to `1` after the clamp adds nothing (cell.rs `entropy_nu`'s rule, extended to the subnormals, which
   `$sx_ln` refuses; the referee likewise). Otherwise, with `l1 = $sx_ln(nu)`, `l0 = $sx_ln(1.0 - nu)`: entropy term
   `-(nu * l1 + (1.0 - nu) * l0)`; capacity term `(nu * (1.0 - nu)) * ((l0 - l1) * (l0 - l1))`. Each summed in the bound tree
   over the index.

The transverse totals are the bound tree of the per-chain values over the transverse index. Axes `a` in `{0, 1, 2}`; `L` in
`{256, 512}` for the reads. `sxc_chain` refuses `L > 512`, `L` odd, `R > 64`, `R > L/2`, and `drop` outside `[-1, R)`.

**G-CAP-P's site (the amendment's binding of the stake's plant).** The plant's `drop = 2` is applied to the one chain at
transverse momentum `(m_b, m_c) = (0, 0)` and to no other. On C0 the state is `p I` in every basis, so the slab's reduced state
is a product of identical single-mode states in the plane-wave basis as in the site basis; removing one layer (two modes) of one
chain removes exactly one site's worth, and `C_E` changes by `1 / (R L^2)` relative: the stake's plant, at the stake's size.

**The referee's cross-check, not a bit route.** `cell.rs`'s `eig_herm` (Householder and implicit QL on the real embedding) is the
stake's named referee for the eigenvalues. It is a different algorithm, so it cannot match Jacobi in bits. It is read as an
independent route: gate XC2 (J) (section 8), with a derived bar.

### 2.5 The ladder of closed views and the planted ladder (C-6)

**R6, the price.** Tier `j` in `1 .. 6`, `b = 3^j`, direction `d` in `{(1,0,0), (1,1,0), (1,1,1)}` with `dh` the host's
`d / |d|` as bits, `kappa` in `{pi/9, pi/3}` as bits. `Q_a = (kappa * dh_a) / b`. The fine momenta `q_m`,
`m` in `{0 .. b - 1}^3`, linear index `m_0 + b (m_1 + b m_2)`: **the amendment's choice, every component lifted into
`(-pi, pi]`:** `q_(m,a) = Q_a + (TWO_PI * f64(m_a)) / b` for `m_a <= (b - 1)/2`, else `Q_a + (TWO_PI * f64(m_a - b)) / b`.
Reason: one momentum form for every carrier of R6, so that the planted dispersions (defined on the principal branch) and the
walk read the same `q`. `Q_a <= pi/(3b)` keeps every lifted `q` inside `(-pi, pi]` (section 11).

**The carriers** (an input):

| code | carrier | `X_j(q)` |
|---|---|---|
| 0 | the walk, on the beat | `Y_1 = $sx_beat(1, q)`; `Y_(i+1) = mul(mul(Y_i, Y_i), Y_i)`; `X_j = Y_j` (`3^(j-1)` beats, `3^j` frames) |
| 1 | the axis cone (G-R6), one dimension | `Y_0 = (cos q, 0, 0, sin q)` from `$sx_sc(q)`; `j` cubings; `X_j = U^(3^j)` |
| 2 | the dispersion plant (G-R6-P) | as 1 with `q` replaced by `w = q * (1.0 - (q * q) / 18.0)` |
| 3 | the mass plant (G-R6-FIX-P) | as 1 with `w = sgn(q) sqrt(q * q + m2)`, `m2 = 3^-8` as bits, `sgn(0) = +1` |

The one-dimensional carriers take `m` in `{0 .. b - 1}` and `Q = kappa / b`. The definitions of carriers 2 and 3 reproduce the
stake's printed plant landings (section 11).

**The weights.** Sharp: `prod_a sin^2(b q_a / 2) / (b sin(q_a / 2))^2`. The numerator is `sin^2(kappa dh_a / 2)`, the same at
every alias (an exact identity: `b q_(m,a) = b Q_a + 2 pi (m_a or m_a - b)`), computed once from `$sx_sc(fl(kappa * dh_a) / 2.0)`.
Where `dh_a == 0` (an integer test on `d`) the factor is `1` for `m_a = 0` and `0` for every other `m_a`. Smooth:
`|W(b |q~|)|^2`, `|q~|^2 = sum_a 4 sin^2(q_a / 2)`, `x = b * sqrt(|q~|^2)`, with `|W(x)|^2` from the window table (2.7).

**The price.** `W = S(w)`, `S_c = S(w X_c)` for `c = 0 .. 3` (bound trees over the alias index); `V_c = S_c / W`;
`eps_j = 1.0 - sqrt(((V_0^2 + V_1^2) + V_2^2) + V_3^2)`. **Derived (section 11): `sigma_min(V_j) = |V|`.** A real-weighted sum
of unit quaternions is a quaternion, and the `2 x 2` matrix of a quaternion `v` has `M^dagger M = |v|^2 I`, so both singular
values are `|v|`. The stake's "the `2 x 2` singular values" is this, exactly, with no eigen-solver.

**The planted ladder (G-C6, G-C6-NEST, G-C6-P)** on `L = 729`, tiers `j = 0 .. 5`, `sigma_j^2` written by the host as bits
(`3^(-s_pl j)`, `s_pl` in `{0, 0.5}`):
- **W-SHARP, the real-space route.** The offset-averaged two-point function of tier `j` is `sigma_j^2` times the
  autocorrelation of the block's own cells, and its transform at a lattice `k` is `sigma_j^2 prod_a F_(j,a)` with
  **`F_(j,a) = |B_(j,a)|^2 / b`**, `B_(j,a)` the complex bound tree over `z = 0 .. b - 1` (rising) of `e^(-i 2 pi (m_a z mod L) / L)`
  (the phase reduced in integers), and `|B|^2 = (B.re * B.re) + (B.im * B.im)` then `f64.div` by `f64(b)`. It is a real-space
  sum over the block, independent of the closed form, and its rounding enters squared where the closed form vanishes
  (section 11). The lane's `P(k)` is the tree over `j` of these. The host's closed form is
  `sum_j sigma_j^2 prod_a sin^2(pi n_a / L) / (b sin^2(pi m_a / L))`, `n_a = (m_a b) mod 2L` in integers, and the factor `b`
  where `m_a = 0` (platform arithmetic). Every lattice `k` of `729^3` is read (the route is separable, `3 b` terms a tier).
- **W-GAUSS, W-POISSON, W-ROOT, the transform route (the amendment's choice).** For a smooth window the block in real space is
  the lattice window `w_j(z)`, the inverse transform of `b^3 W(b |q~(k)|)`, with the amplitude `W = sqrt(|W|^2)` of the window
  table (2.7; every smooth window's amplitude is real and positive). The lane forms `w_j` by the inverse three-dimensional
  transform and then `T_j(k)`, the real-space sum `sum_z w_j(z) e^(-i k . z)`, by the forward one;
  `P(k) = sum_j sigma_j^2 |T_j(k)|^2 / b^3`; the closed form is `sum_j sigma_j^2 b^3 |W(b |q~|)|^2`. The round trip holds the
  transform, the tier bookkeeping and the normalisation. The windows' shapes are held by G-R and G-WIN, which read the same window
  table (2.7) against the Gamma closed forms, and the transform by XC2 (F)'s direct sum: no shape goes ungated.
- **The transform**, length `N = 3^n`, forward sign `e^(-2 pi i k z / N)`: the input is put in base-3 digit-reversed order; then
  for `s = 1 .. n`, `h = 3^(s-1)`, every group start `g` (multiples of `3h`), every `j` in `[0, h)`: `w1 = e^(-2 pi i j / (3h))`,
  `w2 = e^(-2 pi i 2j / (3h))` (each reduced in integers as section 1: `n = -j` and `-2j`, `N = 3h`); `u0 = a[g + j]`,
  `u1 = cmul(w1, a[g + j + h])`, `u2 = cmul(w2, a[g + j + 2h])`; `a[g + j] = u0 + (u1 + u2)`;
  `a[g + j + h] = u0 + (cmul(c1, u1) + cmul(c2, u2))`; `a[g + j + 2h] = u0 + (cmul(c2, u1) + cmul(c1, u2))`;
  `c1 = (-0.5, -S3H)`, `c2 = (-0.5, +S3H)`, `S3H` the f64 `0x3FEBB67AE8584CAA`. Three dimensions: every line along axis 0, then
  1, then 2, each line in place. The inverse: conjugate, forward, conjugate, then each entry times `INV = fl(1.0 / f64(N^3))`.
  Credit: Cooley and Tukey (1965).
- **G-C6-NEST, in integers.** The grid is nested with one offset `o` per realisation (uniform over the top block; the stake's
  homogeneity). Tier `j`'s label on axis `a` is `floor((x - o_j) / 3^j) mod (L / 3^j)`, `o_j = o` for every tier, and
  `o_3 = o + 1` under G-C6-P. A witness pair is a pair of cells with equal tier-`(j-1)` labels and different tier-`j` labels;
  the grid is a product, so the hunt is per axis over the `729` cells: for every `x`, `label_j(x) == label_(j-1)(x) div 3`, else
  `(x, x')` with `x'` the first cell of `x`'s tier-`(j-1)` block is a witness. The count of witnesses is an output. EXACT.
- **The block variances (ruling 1, item 4: W-SHARP only).** `V_j` is the ensemble variance of the tier-`j` block average, on
  the field's own nested grid, of `zeta_(>=j)` (tiers `j` and above): `V_j = sum_(i>=j) sigma_i^2 prod_a c_(ij,a)`, where
  `c_(ij,a)` is the number of pairs of cells of one tier-`j` block (on axis `a`) that share a tier-`i` interval, over `b_j^2`
  (integer counts, then one `f64.div`). On the nested grid `c = 1` and **`V_j - V_(j+1) = sigma_j^2` exactly**; under G-C6-P,
  `c_(33,a) = (26^2 + 1^2) / 27^2` and tier 3's term falls by `1 - ((26/27)^2 + (1/27)^2)^3 = 0.199`, the stake's figure.

### 2.6 The Mellin harmonics and the long ladder (C-7, and D-3's call)

**The profile.** For a window `W` and a point `x = $a_exp(t)`: an isotropic window is a function of `x` alone (no direction
enters, so the three directions give the same bits and `g_4 = 0` is exact). W-SHARP's angle-averaged profile (the continuum
cube, `prod_a sinc^2(x n_a / 2)`) is the bound tree, over the directions in index order, divided by the count. **The directions
(the amendment's choice):** the midpoint rule over the octant in `mu = cos theta` and `phi`, `n_mu x n_phi` = `100 x 200`
(`2e4`) and `200 x 400` (`8e4`), `mu_i = (i + 0.5) / n_mu`, `phi_k = (PI/2) (k + 0.5) / n_phi`,
`n = (sqrt(1 - mu^2) cos phi, sqrt(1 - mu^2) sin phi, mu)`, the direction index `i n_phi + k`. Equal weights are the solid
angle's, and the cube's symmetries make the octant the sphere. `sinc^2(y) = (sin y / y)^2` with `sin y` reduced in floats;
`y == 0` gives `1`. `prof` sums an aligned block of `2^b` directions; the blocks are combined by `sxc_pairsum` (section 1's
split). Reason: the stake asks for `2e4` and `8e4` directions and fixes no rule.

**The quadrature (RIPPLES-1 amendment 2's range).** `t_i = f64(i + i0) / f64(D)`, the staked grid `i0 = -1000`, `D = 100`,
`i = 0 .. 2000` (`ln x` from `-10` to `10`, spacing `0.01`); `i0` and `D` are inputs. `mel` computes one point's term per
record: `g_i = $a_exp((3.0 - s) * t_i) * prof(t_i)`, the term `c_i g_i e^(i n omega t_i)`, `c_i = 1/2` at the two ends and `1`
inside, the phase `fl(fl(f64(n) * omega) * t_i)` reduced in floats. For W-SHARP `prof(t_i)` is the record's input `I8`, the bits
of the directions' tree written by the host from `prof` and `pairsum`; for the isotropic windows it is computed inline. `M(n
omega)` is the bound tree of the 2001 terms (each part its own tree), by `sxc_pairsum`. `A_n = 2 |M(n omega)| / M(0)` (host).
Inputs: the window, `omega = 2 pi / ln f` as the host's bits (`f` in `{3, 9}`, and `6` where RIPPLES-1 amendment 1 prints it),
`n` in `{0, 1, 2}`, the slope `s` (`0` for RIPPLES-1; `s_*` for RIPPLES-2; `1` for G-R-P and G-WIN-P, which replace `k^3` by
`k^2`).

**The long ladder (RIPPLES-1's `g_4`; RIPPLES-2's G-WIN route, D-3's carrier and G-ISO).** For a direction `n`, a point `x`
and tiers `i` in `[i_lo, i_hi]` (`|i| <= 40`): `G(x) = sum_i (POW3[i] x)^(3 - s) |W(POW3[i] x n)|^2` on the continuum forms
(2.7), the power formed as `$a_exp((3.0 - s) * ln_y)` with `ln_y = fl(fl(f64(i) * LN3) + t)`, `LN3` the host's bits of `ln 3`
and `t = ln x` the record's input (so no `ln` is taken of a power), the bound tree over `i` rising. **G-WIN's W-SHARP ladder**
is angle-averaged on C-7's `100 x 200` rule, the same directions in the same order (2e4, index `i n_phi + k`), so the ladder and
C-7's value read one direction set. **`g_4` (the amendment's reading):** RIPPLES-1 prints W-SHARP's `g_4` at top tier
`J - j* = 1 .. 5`: a ladder with `i_hi = J - j*`, `i_lo = -40`, read over one period `x` in `[1, 3)` at 64 points uniform in
`ln x` (`t_k = (k / 64) ln 3`, `k = 0 .. 63`): `A_dir` the bound tree of `G` over the 64 points; `g_4 = (3/2) (A_100 - A_111)
/ A_mean`, `A_mean` over the `2e4`-direction rule (host). Reason: the stake's `g_4` belongs to a ladder with a top tier, and
C-7's Mellin range has none.

### 2.7 The window table (both lanes)

`|W(x)|^2` for `x >= 0`, **continuum forms**: W-SHARP, the cube, `prod_a sinc^2(x n_a / 2)` (directional); W-GAUSS
`$a_exp(-(x * x))`; W-POISSON `$a_exp(-x)`; W-ROOT `$a_exp(-sqrt(x))`; W-TOPHAT (RIPPLES-2) `1.0` where `x < X_TH`, else `+0`,
`X_TH` the host's bits of `(6 pi^2)^(1/3)`. The amplitude `W` of a smooth window is `sqrt(|W|^2)`. G-ISO-P's planted W-GAUSS
reads `x = b (|k_0| + |k_1| + |k_2|)` (the `l1` norm) in place of `b |k|`. The **lattice forms** (C-6 and lane D's carrier):
W-SHARP `prod_a sin^2(b k_a / 2) / (b^2 sin^2(k_a / 2))`, `1` where `k_a == 0`; the others `|W(b |q~|)|^2`,
`q~_a = 2 sin(k_a / 2)`.

### 2.8 Exports, records and memory of lane C

Records as lane M's: 64 f64, `I0 .. I15` in, `O0 .. O47` out, `O47 = 1.0` where refused. **`sxc_batch(fn, count)`**, `count` in
`[1, 128]` on the kernel. Integers are passed as f64 and refused unless integral and in range.

| fn | name | task | inputs | outputs |
|---|---|---|---|---|
| 1 | `band` | C-1 | `L`, `m0 .. m2`, `p`, cone rule | `O0` cone kind (`0`; `+1` quasi-energy 0; `-1` pi); `O1` omega; `O2 .. 5` `Q`; `O6 .. 9` `P+` |
| 2 | `term` | C-2 | `L`, `m`, `Delta` (3), `p`, state, vertex, cone rule, the state's parameters in `I11 .. I15` | `O0, O1` the summand |
| 3 | `bsum` | C-2 | as fn 2, `I15` packing `b` (`0 .. 20`), the block index and `skip0` | `O0, O1` the tree of the block's `2^b` summands |
| 4 | `scalar` | G-AN | `L`, `Delta`, `m2` | `O0` `P_phi` |
| 5 | `alias` | C-6 | `j`, `kappa`, `dh` (3), `dzero` (3 flags), window, carrier, `m` (3) | `O0` the weight; `O1 .. 4` weight times `X_j` |
| 6 | `absum` | C-6 | as fn 5 with a block of `2^b` alias indices | `O0 .. 4` the block's trees |
| 7 | `price` | C-6 | `W`, `S_0 .. S_3` | `O0` `eps_j` |
| 8 | `ladsharp` | G-C6 | `m` (3), `j`, `sigma_j^2` | `O0` `sigma_j^2 prod_a F_(j,a)` |
| 9 | `nest` | G-C6-NEST | `j`, `o`, `o_3`, axis | `O0` witness count |
| 10 | `bvar` | G-C6 | `i`, `j`, offsets | `O0` `prod_a c_(ij,a)` |
| 11 | `prof` | C-7 | `t`, rule (`n_mu`, `n_phi`), an aligned direction block | `O0` the block's tree |
| 12 | `mel` | C-7 | window, `omega`, `n`, `s`, `i0`, `D`, `i`, the profile (W-SHARP) | `O0, O1` the point's term |
| 13 | `ladpt` | long ladder | window, `n` (3), `t`, `s`, `i_lo`, `i_hi` | `O0` `G(x)` |
| 14 | `ln` | XC0 | `x` | `O0` `$sx_ln(x)` |
| 15 | `fermi` | C-2 | `x`, `T` | `O0` `f(x)` |

Exports beside the batch:
- `sxc_init()`; `sxc_refusals() -> i32`.
- `sxc_pairsum(n i32) -> f64`: the bound tree of `PAIR[0 .. n)`, `n` in `[1, 65536]`; larger trees are combined from aligned
  block values with the same call (section 1).
- `sxc_slab(L, R, win) -> f64`: C-3 on `PAIR[0 .. L)` holding `P(k_m e_z)`.
- `sxc_chain(L, R, axis, p, state, cone, mb, mc, drop) -> i32`: C-4 for one transverse momentum, the state's parameters in the
  header's `PAR` (8 f64); results `(entropy, capacity, sweeps, rotations)` in `OUTC`.
- `sxc_fft(n i32, inv i32) -> i32`: the transform on the cube `FFT` of side `3^n`, `n <= 3`, on the kernel; `sxc_line(N, inv)`:
  one line of length `N = 3^n`, `n <= 6`, in `LINE` (the device's leaf, and the audit's).

**Memory.** **`$HEADC = 0x38E0000`**, page 910, directly above TS's region (section 3). Lane C takes `0x200000` bytes, pages 910
to 941.

| offset from `HEADC` | size | name |
|---|---|---|
| `0x0` | `0x100` | header: i32 `ready`, `refusals_c`, `last_fn`, `last_count`; `PAR` (8 f64 at `0x40`); `OUTC` (4 f64 at `0x80`) |
| `0x100` | `0xA00` | `STACK`: the cascade's partial sums, 5 components x 64 f64 |
| `0x1000` | `0x3000` | `LINE`: `729` complex |
| `0x4000` | `0x80000` | `PAIR`: 65,536 f64 |
| `0x84000` | `0x2000` | `TOEP`: `T_Delta`, `Delta < 64` |
| `0x86000` | `0x8000` | `CHAIN`: `C(q)` at `L <= 512` momenta |
| `0x8E000` | `0x400` | `EV`: 128 f64 |
| `0x8F000` | `0x40000` | `JAC`: `128 x 128` complex |
| `0xCF000` | `0x10000` | `CIO`: 128 records of 512 bytes |
| `0xDF000` | `0x400` | `POW3`: 81 f64, a data segment (section 1) |
| `0x100000` | `0x4D000` | `FFT`: `27^3` complex |

The tier posts nothing to the ledger and writes no marks.

## 3. Lane D, the digit lane

### 3.1 The frame's kernel (D-1, with ruling 1, item 1)

**From the sub-steps.** `walk3.rs` (`516b58b1...` at `e6197675`, `Walk3::sub` and `Walk3::step`): sub-step `S_a(n)` moves the
`+1` eigencomponent of `sigma_a` by `+n` half-cells and the `-1` by `-n`, `P_a^+-` the projectors (`P_0^+- = (1/2)[[1, +-1],
[+-1, 1]]`, `P_1^+- = (1/2)[[1, -+i], [+-i, 1]]`, `P_2^+ = diag(1, 0)`, `P_2^- = diag(0, 1)`). Frame `r` is the sub-step list of
`Walk3::step` (`r = 0`: `(0,1) (1,1) (2,2) (1,1) (0,1)`; `r = 1`: `(1,1) (2,1) (0,2) (2,1) (1,1)`; `r = 2`: `(2,1) (0,1) (1,2)
(0,1) (2,1)`). Each of the `32` sign strings gives the product `P_5 P_4 P_3 P_2 P_1` (the first sub-step on the right, `m2mul`
in time order) and a displacement in half-cells, halved to cells. `A_r(d)` is the sum of the products of the strings that land
on `d`, in the strings' binary order (sign `+` as bit `0`, the first sub-step the low bit). **Every entry is a dyadic rational
with denominator at most `8`** (section 11), so `A_r(d)` is exact in f64 and its value does not depend on the order.

**The 18 slots.** `d` ranges over the `18` slots `{-1, 0, 1}^2 x {-1, +1}` of the frame's move set, the `+-1` on the double-hop
axis. In each frame the four slots `(d_a, d_b) = (+-1, 0)`, `d_c = +-1` vanish by interference (two strings each); 14 are nonzero
(section 11).

**The table order.** For frame `r` with axes `(a, b, c)` in the list's order (`c` the double hop): index
`9 e + 3 (d_a + 1) + (d_b + 1)`, `e = 0` for `d_c = -1` and `1` for `+1`. **`KTAB`**, a data segment of `d7_digitx.wat`:
rule 0 (the walk) and rule 1 (the mover: `A(1, 1, 1) = I`, every other entry `0`, for every `r`), `2 x 3 x 18` entries of 8 f64,
its bits written by `pind.rs` from the exact build (integers scaled by `8`). **`KBLD`**: the same table for the walk built at run
time by `sxd_kernel` from the sub-steps in f64 (kernel only), the carrier of G-KERNEL's plant. Every reader takes a source flag
(`0` `KTAB`, `1` `KBLD`); the device refuses `1`.

**The check against lane M (G-KERNEL).** `U_A(q) = sum_d A_r(d) phi_d(q)`, `phi_d = prod_a e^(-i q_a d_a)` with the factors in
axis order, a factor with `d_a = 0` left out (a structural one, L1's rule), each `e^(-i q_a)` from one `$sx_sc(q_a)`; the sum the
bound tree over the table index. Against it: `$sx_matq($sx_frame_k(o_r, q))`, `o_0 = (0,1,2)`, `o_1 = (1,2,0)`, `o_2 = (2,0,1)`
(the leaf function 1 composes for beat P). The 64 momenta per orientation are drawn by L1's generator, seed `0x5358_2026`,
restarted, in `[-pi, pi)^3`. The turn: `V = (1/2)(I - i (sigma_1 + sigma_2 + sigma_3))`, the quaternion `(1/2, 1/2, 1/2, 1/2)`,
which carries `sigma_a` to `sigma_(a+1)`; `turn(d)_(a+1) = d_a`. Both sides of `A_(r+1)(turn d) = V A_r(d) V^dagger` are exact.
**The slots clause (ruling 1):** `KBLD` equals `KTAB` in bits; every one of the 18 entries of every frame equals the exact build
under IEEE equality (a zero of either sign is the exact `0`); the four vanishing slots are `0`; the count of nonzero slots, 14 a
frame, is printed; no entry sits at `d_c = 0` (the table has no such slot). EXACT.

### 3.2 The digit sum (D-2)

Tier `j` in `1 .. 5`. A string `c_1 .. c_j`, `c_n` in `[0, 18)` the table index of frame `n`'s displacement, frame `n` read with
orientation `r_n = (n - 1) mod 3`; the string index `s = sum_n c_n 18^(n-1)` (frame 1 fastest), `s` in `[0, 18^j)`. For each
string:
- `M = A_(r_j)(c_j) ( ... (A_(r_2)(c_2) A_(r_1)(c_1)))`, left-multiplied in frame order;
- `w = 0.5 * ((cnorm2(M00) + cnorm2(M01)) + (cnorm2(M10) + cnorm2(M11)))`, which is `Tr[M (I/2) M^dagger]`;
- `D_a = sum_n 3^(n-1) d_(n,a)` in integers (the input `base`, `3` for the tripling turn, `1` for G-BOUND-P);
- the term `w * prod_a (1.0 - f64(|D_a|) / f64(3^j))`, the product over `a = 0, 1, 2` left to right.

Outputs per block of strings: the trees of the terms and of `w`; the largest `|D_a|` (integer); the tree of `w` over strings
with some `|D_a| > (3^j - 1)/2` (G-CONE's weight beyond the block). **`p_j = 1.0 - S`**, `S` the bound tree of the terms over
`s`. A device thread reuses a string's prefix product across its block; the product order is fixed, so no bit changes. The
weights total `1` (unitality); the tree of `w` is printed.

G-MOVER-P: the overlap factor `(f64(3^j) - f64(|D_a|) + 1.0) / f64(3^j)`: a one-line copy of the fragment.

### 3.3 The control's coherent kernels (D-1b)

Unturned frames (hops of one), orientation `r_n = (n - 1) mod 3`. `A^(1) = A_0`; `A^(n)(D) = sum_d A_(r_n)(d) A^(n-1)(D - d)`,
the sum over the table index in the bound tree, on the cube `|D_a| <= n`. Every product and sum is exact (dyadic rationals with
denominators at most `8^n` and numerators far below `2^53`), so the frame-by-frame form and the stake's "sum over strings to
each displacement" give the same values; the amendment binds the frame-by-frame form. `A^(4)` and `A^(6)`. Then
`p^ctl = 1.0 - S`, `S` the bound tree over `D` (index `(D_0 + n) + (2n + 1)((D_1 + n) + (2n + 1)(D_2 + n))`) of
`w(D) prod_a (1.0 - f64(|D_a|) / f64(l))`, `w(D) = Tr[A^(n)(D) (I/2) A^(n)(D)^dagger]` as in 3.2, `l = 3^j` the block side:
`p_1^ctl` from `A^(1)` at `l = 3`, `p_2^ctl` from `A^(4)` at `l = 9`, `p_3^ctl` from `A^(6)` at `l = 27` (G-CAUSAL-P). Every
`|D_a| <= n < l/2`: nothing clips.

### 3.4 The ensemble spectrum and the carrier's readouts (D-3)

`P(k n) = N_W sum_j q_j b_j^3 |W(b_j k n)|^2`, `q_j = p_j (1 - p_j)` (or the control's, or a planted ladder's `3^(-s_pl j)`),
handed in as the record's inputs, the tree over `j` rising; `u = 1`; `N_W` the host's bits (`1`, `8 pi^(3/2)`, `pi^2`,
`pi^2 / 120`, `1` for SHARP, GAUSS, POISSON, ROOT, TOPHAT). A flag picks the form (2.7): **lattice** on the carrier's readouts,
G-LADDER, G-CAUSAL and the control's slab variances (the amendment's choice, C-6's lattice form; G-LADDER's `2e-3` holds the
lattice block against the continuum table); **continuum** for G-ISO (ruling 1, item 3). `Delta^2 = k^3 P / (2 pi^2)` as
`((k * k) * k) * P / TWO_PI2`, `TWO_PI2` the host's bits of `2 pi^2`.

**The read period:** `k_i = (1/27) 3^(i/64)`, `i = 0 .. 64` (the end point is the next period's start, for the slope only), as
the host's bits; the angle average by the `32 x 32` midpoint rule over the octant (RIPPLES-2's own rule), the bound tree over its
`1024` directions. **The control's period:** the same `k_i`, with tiers `1` and `2` only. The harmonics over the period, the field
slope, `g_4` and every slope are host arithmetic on these bits. The long-ladder `A_1` at `s_*` is lane C's C-7 (`s` an input),
with W-TOPHAT in the window table: one implementation for both stakes. G-WIN's ladder route is lane C's `ladpt` over tiers
`-40 .. 40` at the 64 period points (2.6).

**The control's slab variances** (RIPPLES-2, "the lane prints the control's slab variances at `R = 27, 81, 243`"):
`sxc_slab` at `L = 729` (the `J = 6` box), sharp slab window, on `PAIR` holding `spec`'s `P(k_m e_z)`, `k_m = 2 pi m / 729`,
`m = 0 .. 728`, tiers 1 and 2 with the control's `q_j`, lattice forms, every window. Printed; no gate reads them.

### 3.5 The outcomes (D-4)

**The generator (the amendment's choice):** SplitMix64 (Steele, Lea and Flood, 2014), counter-based (Salmon et al., 2011):
`z = SEED + key * GAMMA` (`i64` wrapping), `SEED = 0x5249_5050_4C45_5332`, `GAMMA = 0x9E37_79B9_7F4A_7C15` (SplitMix64's
increment, odd, so distinct keys give distinct `z`); then the finaliser `z = (z ^ (z >> 30)) * 0xBF58476D1CE4E5B9`;
`z = (z ^ (z >> 27)) * 0x94D049BB133111EB`; `z = z ^ (z >> 31)` (`shr_u`); `u = f64.convert_i64_s(z >> 11) * 2^-53` (the operand
is below `2^53`, so the signed conversion is exact); `o = 1` where `u < p_j`. **The key:** `(rho << 48) | (j << 40) | B`, `rho`
the realisation (`< 2^8`), `j` the tier (`< 2^8`), `B` the block's index in its tier (`< 2^40`). G-CONE's key-uniqueness check is
on these integers; plant (b) is an input that gives two tier-1 blocks `100` cells apart one `B`. The read frame of tier `j` is an
output (`j` on the turned carrier); plant (a) reads tier 3 at frame 2 by input. G-DRAW-P draws tier 1 at `p_1 / 2` by input.
`R = 64` realisations per `J`; blocks per tier `3^(3(J - j))`.

### 3.6 Exports and memory of lane D

Records as lane C's; **`sxd_batch(fn, count)`**:

| fn | name | task | inputs | outputs |
|---|---|---|---|---|
| 1 | `ucheck` | G-KERNEL | `r`, `q` (3), source | `O0 .. 7` `U_A(q)`; `O8 .. 15` `mat_of_q(frame(o_r, q))` |
| 2 | `dsum` | D-2 | `j`, `base`, rule, source, a block of strings | `O0` terms' tree, `O1` `w`'s tree, `O2` largest `|D_a|`, `O3` beyond-block weight |
| 3 | `spec` | D-3 | window, form, `k`, `n` (3), `N_W`, tier count, first tier, `q_j` (up to 5), plant tier | `O0` `P(k n)`; `O1` `Delta^2(k n)` |
| 4 | `draw` | D-4 | `rho`, `j`, `p_j`, a block of `B`, plant flags | `O0` count of `o = 1`, `O1` key collisions (integers) |

Beside the batch: `sxd_init()`; `sxd_kernel(plant) -> i32` builds `KBLD` (plant `1` flips the hop sign of one sub-step,
G-KERNEL-P); `sxd_coh(n) -> i32` builds `A^(n)` in `COH`; `sxd_pctl(n, l) -> f64`; `sxd_refusals() -> i32`.

**Memory.** **`$HEADD = 0x3AE0000`** (page 942), `0x80000` bytes, pages 942 to 949.

| offset from `HEADD` | size | name |
|---|---|---|
| `0x0` | `0x100` | header |
| `0x100` | `0xA00` | `STACK` |
| `0x1000` | `0x10000` | `DIO`: 128 records |
| `0x11000` | `0x2000` | `KTAB`: `2 x 3 x 18 x 8` f64, a data segment |
| `0x13000` | `0x1000` | `KBLD`: `3 x 18 x 8` f64 |
| `0x14000` | `0x23000` | `COH0`: `13^3 x 8` f64 |
| `0x37000` | `0x23000` | `COH1` |

**`(memory 950 950)`.** Pages 525 to 909 are TS's (`SPEC_TS.md` section 4 and its amendment 1, on `kernel/ts-build` at
`18ab1b56`: `$HEADTS = 0x20D0000`, `(memory 910 910)`). **Pages from 950 up are reserved for the ladder trace lane
(`SPEC_TRACE`, in draft elsewhere)**, whose own amendment raises the memory line.

**The join into one `kernel.wasm`.** `kernel/s1x-build` merges into `kernel/ts-build` at TS's step boundaries (`SPEC_TS.md`
section 3). `kernel/ts-build` merges into `kernel/ripples-lanes` at one of TS's step boundaries, before this file's step 2, so
lanes C and D are written into and certified on the joined module (lanes M and R, TS, C and D); every later merge of either
branch into `kernel/ripples-lanes` comes at a step boundary of both. On each join: the memory line becomes `(memory 950 950)`;
every script that asserts the page count (`525` from S1X, `910` from TS) moves to `950`, as each earlier tier moved for the one
before; and **every certified lane's pins are re-taken on the joined kernel** (lanes M and R with amendments 5 and 6, TS's
TSG1 scripts, lanes C and D) and must be byte-identical to their certified files (XC4, XD4). A change of the memory declaration
moves `kernel.wasm`'s sha256 and no lane's bits. Joining WC (pages 499 to 508 on `kernel/wc-build`) is WC's own amendment, as
`SPEC_TS.md` section 4 says.

## 4. The referee and the host

**Where (the amendment's choice, from the stakes and the crates' rules).** The stakes put the referee in `holon-unify`, extending
`cell.rs`. `holon-unify` has zero dependencies (its `Cargo.toml`), and `holon-kernel-ref`, which holds the kernel-mode
transcendentals and lane M's leaves (`walkx`), depends on it. So:
- `holon-unify/src/ripples_c.rs` (lane C) and `holon-unify/src/ripples_d.rs` (lane D), std only, generic over a trait
  `ripples_c::Tx { sincos, atan2p, exp, ln, beat_q, frame_q, eig_plus }`. Every bound function of sections 1 to 3 is written
  there once, against `Tx`. `ripples_c::ln_fdlibm` (the transcription of section 1), `ripples_c::pow3_table` (big-integer
  rounding) and `ripples_c::exact_sum` (Shewchuk's adaptive expansion sum, credited: J. R. Shewchuk, 1997, rounded once at the
  end) live here too.
- `holon-kernel-ref/src/walkc.rs`: `impl Tx for Kernel` (`walkx::trig::l1_sincos`, `atan2p`, `atom4`'s `a_exp`, `ln_fdlibm`,
  and `walkx`'s kernel-mode `beat`, `frame`, `eig_plus`) and `impl Tx for Platform` (Rust's `sin`, `cos`, `atan2`, `exp`, `ln`,
  the same leaves in platform mode), for XC0's and XC2's comparisons.
- `holon-kernel-ref/examples/pinc.rs` and `pind.rs` write `engine/kernel/pinsc.json`, `pinsd.json` and their `.sha256`, and the
  data segments' bytes (`POW3`, `KTAB`); `examples/gatec_ref.rs` and `gated_ref.rs` run XC2 and XD2.

**Entry points** (`ripples_c`): `tree(&[f64]) -> f64`; `exact_sum(&[f64]) -> f64`; `band(tx, l, m, p, cone) -> Band`;
`corr(tx, &Band, state, &Par) -> [f64; 8]`; `term(tx, l, m, delta, p, state, vertex, cone, &Par) -> (f64, f64)`;
`power(tx, l, delta, p, state, vertex, cone, &Par, skip0) -> f64`; `scalar(tx, l, delta, m2) -> f64`;
`slab(tx, l, r, win, &[f64]) -> f64`; `chain(tx, l, r, axis, p, state, cone, &Par, mb, mc, drop) -> (f64, f64, u32, u64)`;
`jacobi_herm(&mut [f64], n) -> (Vec<f64>, u32, u64)`; `alias(tx, j, kappa, dh, win, carrier, m) -> (f64, [f64; 4])`;
`price(tx, j, kappa, dh, win, carrier) -> f64`; `lad_sharp(tx, m, j, sig2) -> f64`; `fft3_line(tx, &mut [f64], inv)`;
`fft3_cube(tx, &mut [f64], n, inv)`; `nest(j, o, o3, axis) -> u64`; `bvar(i, j, offs) -> f64`;
`profile(tx, t, rule, range) -> f64`; `mel_point(tx, win, omega, n, s, i0, d, i, prof) -> (f64, f64)`;
`ladder_point(tx, win, nv, t, s, ilo, ihi) -> f64`. (`ripples_d`): `kernel_exact() -> [[[i64; 8]; 18]; 3]` (scaled by 8);
`kernel_table(rule) -> [[[f64; 8]; 18]; 3]`; `kernel_build(plant) -> [[[f64; 8]; 18]; 3]`; `ucheck(tx, r, q, src) -> ([f64; 8],
[f64; 8])`; `dsum(j, base, rule, s0, n) -> (f64, f64, i64, f64)`; `leak(j, base) -> f64`; `coherent(n) -> Vec<[f64; 8]>`;
`p_ctl(n, l) -> f64`; `spec(tx, win, form, &[f64], nw, k, nv) -> (f64, f64)`; `key(rho, j, b) -> u64`; `draw(key, p) -> bool`.

**The host.** `holon-unify/examples/ripples1_host.rs` (RIPPLES-1: slopes, `e_L`, `e_W`, line T's form and fit, G-I and its plant,
G-R's closed forms by a complex Gamma (Lanczos, std only), G-C6's Fejer closed form, every bar and branch) and
`ripples2_host.rs` (RIPPLES-2: G-H1, G-A1 and their plants, the slopes `s_j`, the transfer, the harmonics, `g_4`, every bar and
branch). They read the lanes' outputs as hexadecimal bits from the run directories (section 10) and print `BRANCH` lines.

## 5. The device lanes

`crates/holon-gpu/s1x/sxc.cu` and `sxd.cu`, built by `build.sh` as units `sxc` and `sxd`: the leaves translated from the
fragments' text (ruling 5), only the loops over records, blocks and lines and the launches by hand. Every bit rule of section 5
and amendment 3 holds: `.rn` on every f64 operation, no `fma` or `mad` on floats, gather only, control flow per record, the flags.

**The translator.** `translate.mjs` (sha256 `fd2de602...`, unchanged by amendments 5 and 6) gains two arguments to amendment 2's
slot row: `--slot-base` (default `0x1FC0000`, lane R's `HEADR`) and `--slot-bytes` (default `0x110000`). With neither given, the
translator's output is byte for byte its output today (gate XC0t). A leaf's loads and stores between `--slot-base` and
`--slot-base + --slot-bytes` go to the thread's own slot, under amendment 2's guard. `POW3` and `KTAB` are read through
amendment 2's table row (a tagged named global plus integer arithmetic, the `__device__ const` array filled from the built
kernel's memory: both are data segments, fixed at instantiation). `--slot-base` is refused together with `--ts`
(`SPEC_TS_AMEND1`, a third mode in the same file on `kernel/ts-build`); at the join both edits stand in the one file and XC0t and
TSG0t are re-run on it.

**Slot sizes, per export** (the guard enforces them; a leaf that reaches past its slot sets the flag):

| work | thread owns | slot bytes (from the lane's base) |
|---|---|---|
| `term`, `bsum`, `scalar`, `alias`, `absum`, `price`, `ladsharp`, `nest`, `bvar`, `prof`, `mel`, `ladpt`, `ln`, `fermi`; lane D's `ucheck`, `dsum`, `spec`, `draw` | one record (a block of `2^b` terms) | `0x1000` (header and `STACK`) |
| `line` | one line of the cube, gathered into its `LINE` | `0x4000` |
| `pairsum` | one aligned group of at most `1024` block values, gathered into `PAIR[0 .. 1024)` | `0x6000` |
| `chain` | one transverse momentum | `0xCF000` (through `JAC`) |

`sxc_slab`, `sxc_fft` on the `27^3` cube, `sxd_kernel`, `sxd_coh` and `sxd_pctl` run on the kernel only.

**The cube of G-C6 on the device.** `729^3` complex is `6.2` GB, one device buffer (the card holds `16` GB), transformed in place
by three passes of independent lines (a thread a line: it gathers its line into its `LINE` slot, the translated `sxc_line` leaf
transforms it, and it writes back only its own line). It runs alone on the card.

**Sums over launches.** A thread sums an aligned block of `2^b` terms (`b <= 10` on the device) in the cascade; the block sums are
combined in the bound tree by later launches of `pairsum` over aligned groups. The tree is the same for every launch shape.

**The audit of every production run** (section 9 of `SPEC_S1X.md`, unchanged): every record (block) `r = s0 + 1009 i` is
recomputed on the WebAssembly kernel and compared in bits; for the cube, every line `l = s0 + 1009 i` of each pass is recomputed
by `sxc_line` on the kernel (the B3 form). One difference voids the run.

## 6. Scripts (pins, `pinc.rs` and `gatec.mjs` alike; `pind.rs` and `gated.mjs` alike)

L1's generator, seed `0x5358_2026`, restarted per script. **Off every staked point:** the pins use `L` in `{6, 48, 96, 144}`
(even, so the cones are on the grid; `48` and `96` exercise the tree's non-power path), `Delta` drawn, `T` drawn in
`[0.05, 0.5]`, `p` drawn; R6 at `kappa` drawn off `pi/9` and `pi/3`, `j <= 4`; the cube at `N = 27`; C-7 at `omega` drawn in
`[1, 10]`; lane D's `ucheck` at drawn `q`; `dsum` at `j <= 4` whole and the first `2^10` strings of `j = 5`; `draw` with a pin
seed. **G-BIT's own pins are the stakes'** (section 7).

- **c-band:** fn 1 on every `m` of `L = 6`, both carriers, both cone rules (every cone kind); the 48 axis neighbours of the eight
  cones at `L = 96` (`m_a = c_a +- 1` on one axis, `|v| = 0.065`); and 4096 drawn `(L, m)`.
- **c-term:** fns 2 and 3 for every state, both vertices, both carriers, both cone rules: the first `2^10` summands at `L = 48`
  and `96` and drawn `Delta`; block sums at `b = 0, 1, 5, 10`; `skip0`; and one whole `P_O` per state at `L = 48`
  (`48^3 = 2^12 x 27`, a tree with four set bits in its length).
- **c-slab, c-chain:** `sxc_slab` at `L = 48`, `R` in `{3, 4, 7}`, both windows, and at `L = 81`, `R = 27`; `sxc_chain` at
  `L = 48`, `R` in `{3, 8}`, every axis, states 0, 2, 3, both cone rules, `drop` in `{-1, 2}`, and at `L = 144`, `R = 64`
  (`n = 128`), state 2, axis 0, `(m_b, m_c) = (0, 0)` and two drawn; the sweep and rotation counts.
- **c-r6:** fns 5 to 7 for every carrier and window, `j = 1 .. 4`, the first `2^10` alias terms and the block trees; `absum` on
  carrier 1 at `j = 3` whole (27 terms, a length of four set bits).
- **c-ladder:** fns 8 to 10 at `L = 81`, every tier, `o_3` both; `sxc_fft` on a drawn `27^3` cube, forward and inverse;
  `sxc_line` at `N = 729` on 64 drawn lines.
- **c-mellin:** fns 11 to 13 for every window, `n` in `{0, 1, 2}`, `s` in `{0, 0.37}`, drawn `omega`; the first `2^10`
  directions; `POW3` in full.
- **c-ln:** fn 14 at 4096 drawn `x` in `(0, 1)` and in `[1, 1e6]`, and at `2^-1022`, `1 - 2^-53`, `1`, `1 + 2^-52`, `2`, `0.5`,
  `sqrt(2)/2` and its neighbours (fdlibm's branch edges).
- **d-kernel:** `KTAB` in full (both rules); `sxd_kernel(0)`, `KBLD` in full; fn 1 at 64 drawn `q` per orientation, both sources.
- **d-sum:** fn 2 for `j = 1 .. 4` whole and the first `2^10` strings of `j = 5`, `base` 3 and 1, both rules; `sxd_coh(4)`,
  `sxd_coh(6)`, `COH` digested; `sxd_pctl`.
- **d-spec, d-draw:** fn 3 at 64 drawn momenta per window, both forms; fn 4 over the first `2^10` keys of each tier.
- **refuse (both):** an unknown `fn`; `count` 0 and 129; a non-integral or out-of-range integer input; `L` odd or above `2048`
  (band functions); `b > 20`; `R > 64`, `R > L/2`, `L > 512` and `drop` outside `[-1, R)` (`sxc_chain`); `j > 6` (C), `j > 5`
  (D); `|i| > 40` (`ladpt`); source `1` on a device build; `$sx_ln` at `0`, `-1`, a subnormal, NaN, `+inf`; a sine argument at
  `64`. Returns, refusal counts and each `O47` pinned.

## 7. The stakes' gates, mapped to code

Every gate below is the stake's, with the stake's bar, as amended by RIPPLES-1 amendments 1 and 2 and by ruling 1. Each runs on
the lane named (kernel or certified device) with the host named. Every one prints every row and every red row.

**RIPPLES-1 (lane C; host `ripples1_host.rs`).**

| gate | lane calls | host | bar (the stake's) |
|---|---|---|---|
| G-C0 | `bsum` state 0, `p = 0.3`, every read `k`, every `L` | `s_d` in `W_R`, `W_S`; `P_n` | `1e-12`; EXACT form |
| G-PAULI | every `P_O` the lane computes for a fermion state | range check | `[0, 2 ||V||^2]`, `1e-12` |
| G-SUM | `bsum` state 2 at `L = 64`, every `k`; fn 1 for `C_00` | both sides | `1e-12` |
| G-AN | `scalar` at the read `k` | `3 + log2(w(md) / w(2md))` | `1e-12` |
| G-AN-SUM | `bsum` state 5, `r = 0.8` | `1/2 - (r^2/4) cos k_1` | `1e-12` relative |
| G-FS | `bsum` state 4, `mu = pi/4`, the frame | the referee's FFT route (below) | `1e-10` relative |
| G-SLAB | `sxc_slab` on state 0 | `2 p (1 - p) R L^2` (amendment 2) | `1e-12` relative |
| G-CAP | `sxc_chain` on state 0 (both `L`); state 2, cone rule 1, on the frame at `L = 512`, `R = 64`, three axes | `C_E` closed form; `S / (2 L^2)` against CELL1's `0.4343` | `1e-12`; `4e-5` relative |
| G-BIT | the device against the kernel on the stake's pins: the first `2^10` summands of each family (every state, both vertices, both carriers, at each read `L` and `Delta`), the first `2^10` alias terms of C-6 | none | EXACT |
| G-I | none | line I's arithmetic | to the figures printed |
| G-R | `prof`, `mel` at `s = 0` on amendment 2's grid, factors 3 and 9 | Gamma closed forms; W-SHARP at `2e4` and `8e4` printed | `1e-10` relative |
| G-C6 | `ladsharp` (W-SHARP), the cube route (smooth windows), `bvar` (W-SHARP), at `L = 729` | Fejer and Gamma-window closed forms | `1e-12` relative |
| G-C6-NEST | `nest`, every tier and axis | count | EXACT |
| G-R6 | `absum`, carrier 1, every window, both `kappa`, `j = 1 .. 6` | `eps_j` | `1e-12` |
| G-R6-FIX | `absum`, carrier 0, both `kappa`, every window, the beat | the contraction | `|eps_5 - eps_4| < |eps_4 - eps_3|` and the next |

**G-FS's referee route (the amendment's choice of size).** The referee forms `G(r) = (1/L^3) sum_q C(q) e^(i q . r)` by a
radix-2 FFT in a fixed order, `P_n(k)` as the transform of `delta_(r,0) Tr G(0) - Tr[G(r) G(-r)]`, **at `L = 256`** and the read
momenta of that `L` (`m` in `{1, 2, 4, 8, 16}` on the three directions). Reason: at `L = 512` the route holds four complex
arrays of `2^27` and a product, about `10` GB of host memory beside the machine's other work; the lane's code path does not
depend on `L` (XC1 and XC6 hold the non-power trees).

**RIPPLES-1's plants** (each on the stake's carrier and sector; each is an input of the lane unless said):

| plant | how | must turn red |
|---|---|---|
| G0-P1 | state 1, `p0 = 0.5`, `p1 = 0.4`, `ell = 32` | G-C0 |
| G0-P3 | `sxc_slab` smooth in place of sharp on C1 | the two `alpha_s` agree within `0.5`: the plant FAILS |
| G-PAULI-P | state 6 | G-PAULI |
| G-AN-P | `m2 = (pi/64)^2` | G-AN |
| G-AN-SUM-P | `skip0` | G-AN-SUM |
| G-FS-P | `mu = pi/4 + 2 pi / L` on the lane only | G-FS |
| G-SLAB-P | `R + 1` on the lane | G-SLAB |
| G-CAP-P | `drop = 2` on the chain at `(m_b, m_c) = (0, 0)` only (2.4), C0: `1 / (R L^2)` relative | G-CAP |
| G-SUM-P | `skip0` | G-SUM |
| G-BIT-P | ruling 1, item 2: the device's tree with every aligned group of four among the first `2^10` summands of each family re-associated, `(s0 + (s1 + s2)) + s3` (a one-line copy of the device text) | G-BIT |
| G-I-P | host, `A_0 = 0` | G-I |
| G-R-P | `s = 1` | G-R |
| G-C6-P | `o_3 = o + 1` | G-C6-NEST and G-C6's increment at `j = 3` (W-SHARP) |
| G-R6-P | carrier 2 | G-R6 |
| G-R6-FIX-P | carrier 3 | G-R6-FIX |

**RIPPLES-2 (lane D, with lane C's C-7 and `ladpt`; host `ripples2_host.rs`).**

| gate | lane calls | host | bar (the stake's) |
|---|---|---|---|
| G-H1 | none | line H's arithmetic and the doubling history, frame by frame | to the printed figures |
| G-A1 | none | line A's arithmetic | to the printed figures |
| G-KERNEL | `KTAB`, `sxd_kernel(0)`, `KBLD`; `ucheck` at 64 drawn `q` per `r`, source 1 | the four clauses, the slots clause as ruling 1 reads it | `1e-14`; EXACT (section 11) |
| G-MOVER | `dsum` rule 1, `j = 1 .. 5` | `1 - ((3^j + 1)/(2 3^j))^3` | `1e-12` |
| G-CONE | `dsum` (largest `|D_a|`, beyond-block weight); the read frames; `draw`'s key check | the three clauses | EXACT |
| G-BOUND | `dsum`, `j = 1 .. 5` | the bounds | `1e-12` slack |
| G-DRAW | `draw`, every tier, `J = 5, 6`, `R = 64` | frequency against `p_j` | 5 standard errors |
| G-LADDER | `spec`, lattice form, `q_j = 3^(-s_pl j)` | slopes; the referee's bits; the stake's table | `1e-12`; `1e-10`; `2e-3` |
| G-WIN | `ladpt` tiers `-40 .. 40` at 64 period points, continuum forms, W-SHARP on C-7's `100 x 200` rule; C-7 for W-SHARP | the Gamma closed forms; C-7's W-SHARP (its high-edge tail `5.4e-5` at factor 3, RIPPLES-1 amendment 2's Porod bound) | `1e-4` relative; `1e-3` (TOPHAT); `1e-4` absolute (SHARP) |
| G-ISO | `spec`, continuum form (ruling 1, item 3); `ladpt` | `g_4` | `1e-12`; `1e-10` and `0.03` (SHARP) |
| G-CAUSAL | `sxd_coh(4)`, `sxd_pctl`; `spec` tiers 1 and 2, lattice form | tiers 3 to 5 zero; the closed form; the slope edge `1.5` | EXACT; `1e-10` relative |
| G-BIT | the device against the kernel: the digit sums for `j = 1 .. 4` in full, the first `2^10` strings of `j = 5`, the spectrum at 64 momenta per window, the first `2^10` draws of each tier | none | EXACT |

**RIPPLES-2's plants:** G-H1-P (host, `sqrt(a)` in the numerator); G-A1-P (host, `H t_frame = 1/n`); G-KERNEL-P
(`sxd_kernel(1)`, read through source 1); G-MOVER-P (a one-line copy, 3.2); G-CONE-P (a) (tier 3 read at frame 2, by input) and
(b) (one key for two tier-1 blocks, by input); G-BOUND-P (`base = 1`); G-DRAW-P (`p_1 / 2`, by input); G-LADDER-P (tier 3's `b`
given `3^4`, by the plant tier input); G-WIN-P (`s = 1`); G-ISO-P (the `l1` norm, 2.7); G-CAUSAL-P (`p_3^ctl` from `sxd_coh(6)` at
`l = 27`, laid as tier 3); G-BIT-P (ruling 1, item 2: every aligned group of four among the first `2^10` strings of the `j = 3`
tree re-associated, a one-line copy). Each must turn its gate red; the plant FAILS if the gate stays green.

## 8. The contract's own gates and plants

These hold the kernel to its referee and the device to the kernel. They come before the stakes' gates.

| gate | what | bar |
|---|---|---|
| XC0 | `$sx_ln`: the kernel against the referee's `ln_fdlibm` in bits on c-ln; the referee's against Rust's `ln` | EXACT; `1` ulp (the distribution of ulps printed) |
| XC0t | the translator before and after: the translator at `fd2de602...` and the amended one, run on lane R's certified `kernel.wasm` over every root list lane M (default mode) and lane R (`--slot`) use and each existing `--plant` value; every `.cuh` sha256-equal; `--slot-base` with `--ts` refused (after the join) | EXACT |
| XC1 | every pin of section 6 from the kernel equals `pinc.rs`'s (kernel mode) | EXACT |
| XC2 | the referee's own: **(T)** the tree against `exact_sum`, `|tree - exact| <= (gamma_h + u) sum |a_i|`, `h = ceil(log2 n)`, `gamma_h = h u / (1 - h u)` (the tree's error bound plus the reference's one rounding), on drawn sets up to `n = 2^20`; **(J)** Jacobi's eigenvalues against `cell.rs` `eig_herm`'s (sorted; `eig_herm` returns each once) on the c-chain matrices up to `n = 128`, within the bar derived in section 11 item 9 from the printed rotation counts; **(F)** `fft3_cube` at `N = 27` against the direct sum within `1e-13` relative; **(W)** every window's continuum and lattice forms printed side by side | as written |
| XC4 | regime: no import, no `memory.grow`, `(memory 950 950)` before and after; every earlier pin and table byte-identical when regenerated, on the joined kernel (section 3.6) | EXACT |
| XC6 | every pin of section 6 from the device equals the kernel's, at three launch shapes (blocks of 64, 256, 1024; grids of 1, 127, the largest), with records split over 1, 2 and 5 launches, twice; the PTX build gate | EXACT |
| XD1, XD4, XD6 | as XC1, XC4, XC6 for lane D on `pind.rs`'s pins | EXACT |
| XD2 | `KTAB` (rule 0) and `KBLD` against the exact build (`kernel_exact`, integers scaled by `8`), every entry, IEEE equality; `KBLD` equals `KTAB` in bits; `sum_d A A^dagger = I` and `sum_d A^dagger A = I` exactly; the turn clause exactly; rule 1 is the mover | EXACT |

| # | plant (a one-line change to a copy) | must turn red | nonzero in |
|---|---|---|---|
| XC-P1 | the cascade combining the final stack from the bottom up | XC1 (c-term's whole `P_O` at `L = 48`; c-r6's 27-term `absum`) | every tree whose length has three or more set bits |
| XC-P2 | the cone test made on `|v| < 0.1` in place of the integers | XC1 (c-band: the 48 axis neighbours at `L = 96`, `|v| = 0.065`, take the cone rule) | the cones' axis neighbours at `L = 96` |
| XC-P3 | `$sx_ln`'s `Lg1` moved `1e-12` relative, fragment and referee alike | XC0 (against Rust's `ln`) | every `x` with `s != 0` |
| XC-P4 | Jacobi's `A_kp` update using `e` in place of its conjugate | XC2 (J) | every rotation with `c.im != 0` |
| XC-P5 | the transform's `c1` and `c2` exchanged | XC2 (F) and XC1 (c-ladder) | every butterfly with `u1 != u2` |
| XC-P6 | an import; a `memory.grow` in a dead function | XC4 | the module |
| XC-P7 | the device built with `-fmad=true` | XC6 (the PTX gate) | every `cmul` |
| XC-P8 | the device taking the launch's largest `b` for every block | XC6 (blocks of mixed `b` split over launches) | every block with smaller `b` |
| XC-P9 | a slot store past `0x1000` from `bsum` | XC6 (the guard's flag) | the store |
| XC-P10 | the translator's `--slot-base` default set to `HEADC` | XC0t (lane R's `--slot` output changes) | every lane R slot access |
| XD-P1 | the string product right-multiplied (`A_1 A_2 ...`) | XD1 (d-sum, `j >= 2`) | every string with two non-commuting factors |
| XD-P2 | `KTAB` written with `P_1^+-` conjugated | XD2 and XD1 | every axis-1 sub-step |
| XD-P3 | the device built with `-fmad=true` | XD6 | every `cmul` |
| XD-P4 | an import | XD4 | the module |

## 9. Outcomes, per lane (exactly one, in this order; bits and plants only)

- **(d) not certified.** XC0, XC0t (or XD2), XC1 (XD1), XC2 (C only) or XC4 (XD4) red, or a plant of those gates missed. No
  staked read is taken on the lane.
- **(c) the kernel certified, the device not.** Not (d), and XC6 (XD6) or G-BIT red, or XC-P7 to XC-P9 (XD-P3), or G-BIT-P
  missed. The arms of these stakes have no Rust instrument, so section 9 of `SPEC_S1X.md` lets them be read on the certified
  WebAssembly kernel; at the carriers' sizes (`L = 2048`) that is a long run, and the research lead decides whether it is made.
- **(a) certified with the device.** Every gate green and every plant caught. Speed is reported and decides no letter
  (amendment 1).

The stakes' gates (section 7) are read after the letter, on the lane at its letter; a red one stops that stake's reads.

## 10. The build, in certified steps, and the runs

Every build and run through the scheduler, low priority, one job at a time, never detached:

```
~/.local/bin/grace-sched run --owner holon --kind "RIPPLES lane <C|D> <step>" --peak <GB> --priority low --timeout <s> --wait 86400 -- \
  env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-ripples CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 \
  nice -n 19 cargo <build|test|run> --release -p <crate> ...
```

(`--peak 4` for builds and pins, `--peak 2` for Node gates, `--peak 12` for G-FS's referee route; exit `75` means resubmit.)
RIPPLES-2's D-5 writes the kind as `"ripples2 <task>"`; both name the same scheduler. Device jobs:
`engine/kernel/gate_s1x/gpu_run.sh bit "RIPPLES lane <C|D> <step>" <timeout> -- <cmd>`, which takes
`flock /home/emoore/CIRISHolon/.claude/gpu.lock`, refuses to start with another compute process on the card or above 75 C, stops
at 83 C and kills at 85 C. 30 GB of disk kept free (`df -h /home`). The first resource breach stops the work.

| step | builds | certified by (with its plants) | committed at its green boundary |
|---|---|---|---|
| 1 | `ripples_c.rs`, `ripples_d.rs`, `walkc.rs`; `pinc.rs`, `pind.rs` | XC0 (referee half), XC2, XD2; XC-P3, XC-P4, XC-P5, XD-P2 | the referee, pins, gate logs |
| 2 | merge `kernel/ts-build` at a TS step boundary (3.6); `src/d6_corrx.wat`, `src/d7_digitx.wat`; `gatec.mjs`, `gated.mjs` | every certified lane's pins re-taken; XC0, XC1, XC4, XD1, XD4; XC-P1, XC-P2, XC-P6, XD-P1, XD-P4 | the merge; the fragments, `kernel.wasm` digest |
| 3 | `sxc.cu`, `sxd.cu`, the translator's two arguments | XC0t, XC6, XD6, the PTX gate; XC-P7 to XC-P10, XD-P3. Then the lanes' letters | the device text, the letters in `S1X_RESULTS.md` |
| 4 | RIPPLES-1's gates (section 7) in the stake's order, each with its plant, G-R6-FIX excepted | the table above | `conformance/omega/ripples1_runs/gates/` |
| 5 | the walk's `eps_j` (carrier 0, every `kappa`, `d`, window, `j = 1 .. 6`) as raw bits, **committed alone**; then G-R6-FIX's host read on the committed bits, with its plant | G-R6-FIX | `ripples1_runs/r6/eps.hex` alone; then the gate log |
| 6 | RIPPLES-2's gates, each with its plant (G-WIN after lane C's step 3) | the table above | `conformance/omega/ripples2_runs/gates/` |

**The reads, each once.** For each stake: (i) every gate green and every plant caught, the gate logs committed; (ii) the lane's
raw outputs for every staked read (as hexadecimal bits, with the `kernel.wasm`, `.ptx` and audit digests and a `SHA256SUMS`)
written to `conformance/omega/ripples1_runs/reads/` or `ripples2_runs/reads/` and **committed alone, before the host reads
them**; (iii) the host run once on the committed outputs, its `BRANCH` lines committed with `RIPPLES1_RESULTS.md` or
`RIPPLES2_RESULTS.md`, every branch that fired, met or not, and `CAMPAIGNS.md` rows 58 and 122 (RIPPLES-1), 117 and 122
(RIPPLES-2) changed in the same batch. A re-run of the host on the same outputs must reproduce its lines byte for byte; it is not a
second read. The walk's `eps_j` of step 5 are also line T's read: line T reads those committed bits, never a second run.

**RIPPLES-1's read set:** C1 and C2 (both `a`) on `n` and `E`, the frame and the beat, `L` in `{512, 1024, 2048}`, `m` in
`{L/256, L/128, L/64, L/32}` and their doubles, three `d`; C-3 at `L` in `{256, 512}`, `R` in `{4 .. 64}`, both windows; C-4 on
C1 and C2, both carriers, three axes; C-6's `eps_j` (step 5); C-7 for every window at factors 3 and 9 (and 6, printed), on
amendment 2's grid; `g_4` at `J - j* = 1 .. 5`. **RIPPLES-2's:** `p_1 .. p_5`; the carrier readouts at `J = 5` and `6`; the
realised outcomes; C-7 at `s_*`; the control's slab variances (printed).

## 11. Arithmetic this draft rests on (the drafter's and the review's, in scratch, off every staked read)

1. **C-7's range.** On the frozen range `[-6, 10]` the trapezoid's `A_1` differed from the same rule on `[-30, 12]` by `3.1e-8`
   (W-GAUSS), `5.1e-8` (W-POISSON) and `3.1e-8` (W-ROOT) at `omega = 2 pi / ln 3`, the low end's tail
   `e^-18 / |3 + i omega|`. RIPPLES-1 amendment 2 moved the range to `[-10, 10]`, where every tail is at most `5.6e-13`. The
   review found the same at `omega = 4.0` and `7.5`, and `[-12, 10]` at a rounding floor of `7e-12`.
2. **The slab normalisation.** `Var = sum_(x, y in slab) G(x - y) = L sum_(k_z) |W_R(k_z)|^2 P(k_z e_z)` with
   `W_R(k) = sum_(z < R) e^(i k z)`; on C0, `P = 2 p (1 - p)` and Parseval's `sum_k |W_R|^2 = L R` give `2 p (1 - p) R L^2`. The
   review: at `L = 40`, `R = 5`, `p = 0.2`, the direct variance is `2560 = L S`.
3. **G-KERNEL's `1e-14`, derived.** `A_r(d)` is exact (item 4). Write `u = 2^-53` and take L1's sine and cosine within `1.5 u`
   of the exact (L1's measured maximum: `1.1e-16` from the platform's, which is within half an ulp). (i) `$sx_frame_k`: five
   turns, each within `sqrt 2 (1.5 u)` in quaternion norm (the halving is exact), four products of unit quaternions, each adding
   at most `gamma_4 sum |a_i b_j| <= 4u` per component, `8u` in norm; total at most `5 (2.1 u) + 4 (8 u) = 43 u`, and a matrix
   entry moves by at most that. (ii) `U_A`: a phase of up to three factors, each within `2.1 u`, and two complex products of
   `2.83 u` each: `12 u`; a product with an exact entry, `2.83 u`; the 18-term tree, depth 5, `5 sqrt 2 u = 7.1 u` times the sum
   of magnitudes. With `sum_d |A_ij(d)| <= 2` for every entry (item 4): at most `(12 + 2.83 + 7.1) 2 u = 44 u`. **The two
   together: `87 u = 9.6e-15`, under `1e-14` at the worst case, by 4 %.** At `2 u` for L1's sincos the bound is `94 u`; the
   exposure is a false red, never a false green. The expected (root-sum-square) difference is about a tenth. The unitarity sums
   and the turn clause are exact.
4. **The frame kernel's entries.** In exact rationals (scratch and the review's `kern.py`): 18 slots in every frame; 14 nonzero,
   the four at `(d_a, d_b) = (+-1, 0)`, `d_c = +-1` vanishing by interference (two strings each); every entry a dyadic rational
   with denominator in `{1, 2, 4, 8}`; `sum_d |A_ij(d)| = 2` for every entry of frames 0 and 1, and for frame 2 `1` on the
   diagonal and `2` off it, so `<= 2` for every entry; `sum_d A A^dagger = I`. No string sum, no `p_j` and no product of kernels
   was formed.
5. **R6's plants, reproduced.** Carrier 2 at `kappa = pi/9`: `eps_j = 8.62e-3, 3.47e-3, 1.70e-3, 8.69e-4, 4.29e-4, 2.12e-4`
   (`j = 1 .. 6`); at `pi/3` from `7.27e-2` to `1.75e-3`: the stake's figures. Carrier 3 with `w = sgn(q) sqrt(q^2 + m^2)`: the
   change `2.40e-3` (`3` to `4`) and `1.56e-2` (`4` to `5`), the stake's figures; the even form `sqrt(q^2 + m^2)` gives `3.40e-3`
   and `1.26e-2` and is not the stake's. So carrier 3 is the odd form. On the one-dimensional cones only.
6. **The lifted momenta.** `Q = kappa / b <= pi / (3b)`; `q_m = Q + 2 pi m / b > pi` exactly when `m >= (b + 1)/2` (`b` odd), so
   the integer test of 2.5 lifts every component into `(-pi, pi]`.
7. **Jacobi's rotation.** For the block `[[a, c], [conj c, b]]`, `c = g e`, and `R = [[kc, ks e], [-ks conj e, kc]]`: the
   off-diagonal of `R^dagger A R` is `e (g (kc^2 - ks^2) + (a - b) kc ks)`, zero for `t = ks/kc` the smaller root of
   `t^2 + 2 tau t - 1 = 0`, `tau = (b - a)/(2g)`; the diagonal becomes `a - t g` and `b + t g`. The review ran it on a drawn
   `10 x 10` matrix: trace and Frobenius norm kept to 0 ulp, the stop at `2^-106` reached in 6 sweeps.
8. **`sigma_min = |V|`.** The matrix of `v = (v0, v1, v2, v3)` is `[[v0 - i v3, -v2 - i v1], [v2 - i v1, v0 + i v3]]` and
   `M^dagger M = |v|^2 I`.
9. **XC2 (J)'s bar, derived.** Both routes are backward stable, and by Weyl's inequality each computed eigenvalue lies within
   `||E||_2 <= ||E||_F` of the exact one. Jacobi: an applied rotation changes rows and columns `p`, `q` only; each new entry is a
   sum of two complex products (`gamma_4 sqrt 2 < 6 u` relative to `kc |x| + ks |y|`), and the rotation departs from unitarity by
   `|kc^2 + ks^2 - 1| <= 2 u`: `||delta||_F <= 8 u ||A||_F` a rotation, so `||E_J||_F <= 8 N_J u ||A||_F` over the printed
   count `N_J`. `eig_herm`: the `2n` real embedding, `2n - 2` Householder reflectors of length `m <= 2n`, each
   `||delta||_F <= (4m + 8) u ||A||_F`, then implicit QL with at most `200` iterations per eigenvalue (its cap, `cell.rs`
   line 180), each at most `2n` plane rotations of `8 u ||A||_F`. With `0 <= A <= I`, `||A||_F <= sqrt(n)`. The bar is
   `(8 N_J + (2n - 2)(8n + 8) + 8 x 200 x (2n)^2) u sqrt(n)`: `1.3e-7` at `n = 128` with `N_J = 5e4`. It is guaranteed, not
   tight; the observed largest difference is printed beside it, and XC-P4's `O(1)` departure sits seven orders above it.
10. **G-C6's sharp route.** The autocorrelation sum `sum_r ((b - |r|)/b) cos(...)` leaves a residue of about `b u` where the
    closed form vanishes, multiplied by `b^2` from the other two axes at `k = 0`: off point, `5.6e-11` worst at `L = 243` and
    `5.5e-10` at `L = 2187` against `1e-12` (the review). The bound route `|B|^2 / b` enters its rounding squared there: residue
    `1e-30`, worst `4.4e-14` at `L = 243`.
11. **G-ISO on the lattice forms.** Off point, one tier, (100) against (111): W-GAUSS `3.8e-2` at `b = 9`, `k = 0.3` and `3.1e-6`
    at `b = 3`, `k = 0.05`; W-POISSON `6.8e-3` and `1.0e-5` (the review). Hence ruling 1, item 3.
12. **The re-association plant.** Off point, `0.283` of `10^5` random quadruples round differently under the two associations
    (`random.seed(7)`, three magnitude scales).
13. **XC2 (T).** Off point, `2^20` uniform terms: `|tree - naive| = 1.4e-14 sum |a|` against `gamma_20 = 2.2e-15` (the review):
    the naive sum's own error dominates, so the reference is the exactly rounded `exact_sum`.

## 12. What the review ruled on, and what stays the stakes'

The amendment's choices, each named where it is made and each found sound by the review: the bound tree (1); `$sx_ln` from
fdlibm (1); `POW3` as a data segment (1); function 1's quaternion with function 9's leaf (2.1); the cone rules (2.1: rule 1 is
`nhat`'s fallback axis; CELL1's midpoint transverse grid held no cone, the lane's `L = 512` lattice holds four cone lines, and the
stake names `cell.rs`'s band); the smooth slab window's lattice form (2.3); G-CAP-P's site as one layer of the `(0, 0)` chain
(2.4, exact on C0); the Jacobi text and its stop rule (2.4); the lifted momenta and `|V|` for the singular values (2.5); the
transform round trip for G-C6's smooth windows, their shapes held by G-R and G-WIN (2.5); the direction rules, G-WIN's shared
`100 x 200` rule and `g_4`'s ladder (2.6); the lattice forms on lane D's carrier, the continuum on G-ISO (3.4); the generator and
the key (3.5); the memory and the join (3.6); the referee's split across `holon-unify` and `holon-kernel-ref` (4); G-FS's route
at `L = 256` (7); the pins' sizes (6). **The readings that touch the stakes' text are ruling 1's**, committed alone before this
file. The stakes' bars, carriers, read sets and branches are not changed by anything here.

**Owed by later amendments:** RIPPLES-3's lane D-W (the header); the ladder trace lane's pages from 950 up (`SPEC_TRACE`).

## 13. Disclosure

Read while drafting: `CLAUDE.md` (the live one on `origin/main`); `RIPPLES1_STAKE.md`, `RIPPLES1_AMEND1.md`, `RIPPLES1_AMEND2.md`
and `RIPPLES2_STAKE.md` in full on `origin/main`; `RIPPLES3_STAKE.md`'s kernel-tier section; `SPEC_S1X.md` in full; amendments 2
and 5 in full, the heads of 1, 3, 4 and 6; `SPEC_TS.md` sections 3 and 4 and `SPEC_TS_AMEND1.md` sections 1 and 4 on
`kernel/ts-build`; `engine/kernel/src/d0_modex.wat` (the leaves reused), `00_memory.wat`'s globals, `d1_blockx.wat`'s base;
`holon-gpu/s1x/translate.mjs` (head), `sxr.cu` (structure), `build.sh`, `gate_s1x/gpu_run.sh`; `holon-unify/src/cell.rs`
(lines 1 to 256), `holon-unify/Cargo.toml` and `lib.rs`; `holon-closure/src/walk3.rs` (`sub`, `step`, `frame_matrix`, `rot`,
`frame_abc`, `beat_p_s`); the frozen `drift1` crate's `held_reads.rs` (`mul`, `rot`, `frame`, `beat`, `omega_of`) and
`drift.rs` (`mat_of_q`, `eig_plus`, `beat_driven`); `CELL1_RESULTS.md`; the blind review of this draft and its scripts.
Computed in scratch (`python3 -I`, outside the repository): items 1, 3 to 6 and 12 of section 11; the review computed items 1
(its part), 2, 4 (its part), 7, 10, 11 and 13. **No read of either stake was taken: no `P_O(k)` of any state of the walk, no
`eps_j` of the walk, no `p_j`, no capacity, no spectrum of a leak, no `g_4`.** Nothing was built or run.
