# The kernel, HAND-5 (stage A): the four-band static polarisation integrand at one point. The contract the fragment is written against

Written and committed alone before any HAND-5 kernel fragment or bit referee code exists. Stake:
`conformance/unify/HAND5_STAKE.md` (frozen 2026-12-13), section 3, "Kernel tier": HAND-1's stage-A kernel forked onto
pages of its own and given the four-band step. `SPEC_HAND1.md`, its amendments and the drivers' specifications stay
in force; nothing in the certified `kernel.wasm` changes.

Names, offsets, plant bits and operation order here are binding: the gate compares bits.

Stage A evaluates the integrand of `holon_unify::hand5::pol_integrand_f` (the factored form, equal to the chain
`pol_integrand_w` within `2.0e-14` on six strengths, `conformance/unify/hand5_runs/CHECKS_MATRIX.txt`) at one
`(lam, field, plants, q, k)` on the CPU. No integral over the zone is taken and no GPU is used.

## 1. The fork, the regime and the numbers

**The fork.** A kernel of its own, `engine/kernel/kernel_h5.wasm`, built by `engine/kernel/build_h5.sh` from every
fragment of `engine/kernel/src/` except `00_memory.wat`, plus the two fragments of `engine/kernel/h5/`:
`00_memory.wat` (the same text as `src/00_memory.wat` with the memory line `(memory (export "memory") 501 501)`) and
`e0_hand5.wat`. HAND-5 takes page 500 (`$HEADH5 = 0x1F40000`). It calls HAND-1's routines of `src/d0_hand1.wat`,
which keep their scratch on page 499; it reads and writes no other page. The certified kernel and its gates are not
touched; the fork joins them later by digest.

**Regime.** As `SPEC_HAND1.md` section 1: `f64`, `i32`, `i64` core instructions, no imports, no `memory.grow`, no
SIMD, no bulk memory, no threads, no reference types, no fused multiply-add. Complex arithmetic, `inv`, `exp_i`,
the 2 by 2 matrices and the association of sums and products as there. Transcendentals: `$l1_sincos` only
(`loop1::sincos` in Rust), arguments `|x| < 64.0`; `sqrt` is `f64.sqrt`. No `atan2` is used.

**4 by 4 matrices.** Index `2 b + s` (`b` the block: 0 the thing, 1 the partner; `s` the spin), stored row major as
16 complex entries (256 bytes): entry `(i, j)` at `+ 16 (4 i + j)`, `re` then `im`.

- `ZERO4`: every `f64` `+0.0`. `ID4`: `(1.0, +0.0)` on the diagonal, `+0.0` elsewhere.
- `A.mul4(B)`: `(A B)_ij = acc` with `acc = (+0.0, +0.0)` and, for `l = 0, 1, 2, 3` in order,
  `acc = acc + (A_il * B_lj)` (each complex product formed first).
- `A.add4(B)`, `A.sub4(B)`: entry by entry. `A.sc4(c)`: each entry `A_ij * c`.
- `tr4m(A) = ((A_00 + A_11) + A_22) + A_33`. `trp(A, B, C, D) = tr4m(((A.mul4(B)).mul4(C)).mul4(D))`.
- `bdiag(X, Y)` (2 by 2 `X`, `Y`): `X` in rows and columns 0, 1, `Y` in 2, 3, every other `f64` `+0.0`.
- `kron(t, S)` (`t` 2 by 2 complex, `S` 2 by 2): entry `(2 b + i, 2 b' + j) = t_bb' * S_ij`.
- `cs4(c, s)`: `c` on the diagonal; at `(t, 2 + t)` and `(2 + t, t)` for `t = 0, 1` the value `s * (+0.0, -1.0)`;
  every other `f64` `+0.0`. (`c 1 + s (-i tau_x)`.)
- `adj(X)` for 2 by 2 `X`: `adj(X)_ij = conj(X_ji)`, `conj(r, i) = (r, -i)`.

## 2. Memory map (page 500, bytes `0x1F40000` to `0x1F4FFFF`)

**Input block (`H5_IN`, `0x1F40000 .. 0x1F4004F`, 80 bytes)**

| offset | type | name | meaning |
|---|---|---|---|
| `0x00` | `i32` | `field` | `0` scalar, `1` `A_0`, `2` `A_1`, `3` `A_2` |
| `0x04` | `i32` | `plants` | bits 0 to 3 below; bits 4 to 31 must be 0 |
| `0x08` | `f64` | `lam` | the read's strength `lambda` |
| `0x10` .. `0x20` | `f64` x 3 | `q` | external momentum |
| `0x28` .. `0x38` | `f64` x 3 | `k` | loop momentum |

**Plant bits** (stake section 4; the plants that act on the integrand)

| bit | mask | plant | effect |
|---|---|---|---|
| 0 | `0x01` | P-W2 | `m1` and `m2` (section 3.3) return `+0.0`: the mass undressed |
| 1 | `0x02` | P-W3 | the pair sum of `E`'s contact term (section 3.4, step 3) left out |
| 2 | `0x04` | P-W5 | `m(p) = mlam * G(p) + mlam`, `mlam = lam / 3.0` |
| 3 | `0x08` | P-W8 | the partner's scalar vertices taken as the adjoints of the thing's (section 3.2) |

**Output** `H5_OUT` at `0x1F40100`: `re` (`f64`), `im` (`f64`). **Status** `H5_STATUS` at `0x1F40180`: `refusals`
(`i32`), `last_rc` (`i32`). **Scratch** `0x1F40200 .. 0x1F4FFFF`, the fragment's own layout.

## 3. Binding operation order

Write `h1` for `holon_kernel_ref::hand1` (stage A of `SPEC_HAND1.md`, plants `0`): `walk(L, p)`, `pv1(L, field, qq,
p)`, `pd2(L, field, qq, p)` are its `walk_matrix`, `pol_v1` and `pol_d2` on list `L` (`0` `beat_list`, `1`
`beat_rev_list`), and `G(p)` its `turn_g(0, p)`. `-x` for a vector is the sign flip of each component.

### 3.1 The two lists' parts

For `sg` in `[+1.0, -1.0]` (index `g = 0, 1`): `qs[g] = [sg * q[0], sg * q[1], sg * q[2]]`,
`kq[g] = [k[0] + qs[g][0], k[1] + qs[g][1], k[2] + qs[g][2]]`, `nqs[g] = -qs[g]`.

- The thing: `d2T = pd2(0, field, q, k)`; `outT[g] = pv1(0, field, qs[g], k)`; `backT[g] = pv1(0, field, nqs[g], kq[g])`.
- The reversed list at the negated momenta, `qr = -q`, `kr = -k`, `qsr[g] = [sg * qr[0], ...]`,
  `kqr[g] = [kr[0] + qsr[g][0], ...]`: `d2R = pd2(1, field, qr, kr)`; `outR[g] = pv1(1, field, qsr[g], kr)`;
  `backR[g] = pv1(1, field, -qsr[g], kqr[g])`.
- `Uk = walk(0, k)`; `Uq[g] = walk(0, kq[g])`.

### 3.2 The partner's vertices and `D`

- `field == 0`, P-W8 off: `outM[g] = outR[g]`, `backM[g] = backR[g]`, `d2M = d2R`.
- `field == 0`, P-W8 on: `outM[g] = adj(backT[g])`, `backM[g] = adj(outT[g])`, `d2M = adj(d2T)`.
- `field >= 1`: `outM[g] = outR[g].sc((-1.0, +0.0))`, `backM[g] = backR[g].sc((-1.0, +0.0))`, `d2M = d2R`.
- `Dk = bdiag(Uk, adj(Uk))`; `Dq[g] = bdiag(Uq[g], adj(Uq[g]))`; `D2 = bdiag(d2T, d2M)`;
  `Do[g] = bdiag(outT[g], outM[g])`; `Db[g] = bdiag(backT[g], backM[g])`.

### 3.3 The mass and its vertices

`mlam = lam / 3.0`. `m(p) = mlam * G(p)`, plus `mlam` (`(mlam * G(p)) + mlam`) with P-W5.

For the link on axis `a` (`field = a + 1`), over the sub-steps `s` of `beat_list` in list order with `axis[s] == a`
(`al = alpha[s]`, `tw = 2.0 * al`):

- `m1(qq, p)` (from `p` to `p + qq`): `c = p[a] + (0.5 * qq[a])`; `acc = +0.0`; for each `s`:
  `(sn, _) = l1_sincos(tw * c)`; `acc = acc + (tw * sn)`; return `(-mlam) * acc`. P-W2: `+0.0`.
- `m2(p)`: `acc = +0.0`; for each `s`: `(_, cs) = l1_sincos(tw * p[a])`; `acc = acc + (((tw * tw) * cs))`;
  return `mlam * acc`. P-W2: `+0.0`.

### 3.4 `E` and its vertices

Complex helpers, `z` real:

- `phi1(z)`: if `|z| < 1e-3`: `z2 = z * z`; `(1.0 - (z2 / 6.0) + ((z2 * z2) / 120.0), (z / 2.0) - ((z * z2) / 24.0))`
  (the sums left to right); else `(exp_i(z) - C::ONE) * (+0.0, (-1.0) / z)`.
- `phi2(z)`: if `|z| < 1e-2`: `z2 = z * z`; `(1.0 - (z2 / 12.0) + ((z2 * z2) / 360.0), (z / 3.0) - ((z * z2) / 60.0))`;
  else `iz = (+0.0, z)`; `((exp_i(z) - C::ONE) - iz) * (inv(iz * iz)).scale(2.0)`.
- `e1(h, x, y) = (exp_i(h * x) * (+0.0, h)) * phi1(h * (y - x))`.
- `e2(h, x, y) = (exp_i(h * x) * ((-(h * h)) / 2.0, +0.0)) * phi2(h * (y - x))`.
- `fof(dp, dm) = cs4((dp + dm).scale(0.5), (dp - dm) * (+0.0, -0.5))`.
- `fval(x) = fof(exp_i(0.5 * x), exp_i((-0.5) * x))`; `fd1(x, y) = fof(e1(0.5, x, y), e1(-0.5, x, y))`;
  `fd2(x, y) = fof(e2(0.5, x, y), e2(-0.5, x, y))`; `fder(x) = fd1(x, x)`.

With `field == 0` every `E1` and `E2` below is `ZERO4`. With the link on axis `a`:

1. `E(p) = fval(m(p))`.
2. `E1(qq, p) = fd1(m(p), m(pq)).sc4((m1(qq, p), +0.0))`, `pq = [p[0] + qq[0], p[1] + qq[1], p[2] + qq[2]]`.
3. `E2(p) = fder(m(p)).sc4((m2(p), +0.0))`; then, unless P-W3, for `g = 0, 1`: `pq = [p[0] + qs[g][0], ...]`;
   `bk = m1(nqs[g], pq)`; `ou = m1(qs[g], p)`; `E2(p) = E2(p).add4(fd2(m(p), m(pq)).sc4((bk * ou, +0.0)))`.

`Ek = E(k)`, `Eq[g] = E(kq[g])`, `E2k = E2(k)`, `Eo[g] = E1(qs[g], k)`, `Eb[g] = E1(nqs[g], kq[g])`.

### 3.5 The vertices of `W = E D E`

1. `V2 = ((E2k.mul4(Dk)).mul4(Ek)).add4((Ek.mul4(D2)).mul4(Ek)).add4((Ek.mul4(Dk)).mul4(E2k))`.
2. For `g = 0, 1`: `V2 = V2.add4((Eb[g].mul4(Do[g])).mul4(Ek)).add4((Eb[g].mul4(Dq[g])).mul4(Eo[g]))
   .add4((Ek.mul4(Db[g])).mul4(Eo[g]))`.
3. `OUT[g] = ((Eo[g].mul4(Dk)).mul4(Ek)).add4((Eq[g].mul4(Do[g])).mul4(Ek)).add4((Eq[g].mul4(Dq[g])).mul4(Eo[g]))`.
4. `BACK[g] = ((Eb[g].mul4(Dq[g])).mul4(Eq[g])).add4((Ek.mul4(Db[g])).mul4(Eq[g])).add4((Ek.mul4(Dk)).mul4(Eb[g]))`.

(`a.add4(b).add4(c)` is `(a.add4(b)).add4(c)`.)

### 3.6 The filled band `filled(p)` (`m = m(p)`, `U = walk(0, p)`)

1. `(v0, v1, v2, s)` from `U` as `SPEC_HAND1.md` section 4.3, step 2; `vn = sqrt(((v0 * v0) + (v1 * v1)) + (v2 * v2))`;
   `n = (v0 / vn, v1 / vn, v2 / vn)` if `vn > 1e-14`, else `(+0.0, +0.0, 1.0)`.
2. `(sm, cm) = l1_sincos(m)`; `ns = ZERO`; for `a = 0, 1, 2`: `ns = ns.add(sigma[a].sc((n[a], +0.0)))`.
3. `PF = ZERO4`; for `sg` in `[+1.0, -1.0]`:
   - `ps = (ID.add(ns.sc((sg, +0.0)))).sc((0.5, +0.0))`.
   - `a0 = s * sm`; `a2 = sg * vn`; `an = sqrt((a0 * a0) + (a2 * a2))`.
   - `(u0, u2) = (a0 / an, a2 / an)` if `an > 1e-14`, else `(+0.0, sg)`.
   - `t = [[(0.5 * (1.0 - u2), +0.0), ((-0.5) * u0, +0.0)], [((-0.5) * u0, +0.0), (0.5 * (1.0 + u2), +0.0)]]`.
   - `PF = PF.add4(kron(t, ps))`.
4. `lam_F = (cm * s, an)` (the `an` of `sg = -1.0`).

### 3.7 The integrand

1. `(PF0, l0) = filled(k)`; `il0 = C::I * inv(l0)`; `r = il0 * tr4m(PF0.mul4(V2))`.
2. For `g = 0, 1`: `(PFq, lq) = filled(kq[g])`; `PE = ID4.sub4(PFq)`;
   `r = r + ((il0 * trp(PF0, BACK[g], PE, OUT[g])) * inv(l0 - conj(lq)))`; if `g == 0`:
   `r = r - ((C::I * trp(PF0, BACK[g], PFq, OUT[g])) * inv(l0 * lq))`.
3. Store `r.re` at `H5_OUT + 0`, `r.im` at `H5_OUT + 8`.

**Permitted reuse (bit-identical only)**, as `SPEC_HAND1.md` section 4: any value may be computed once and reused
where its operands have the same bits; `kq[g] + nqs[g]` is never replaced by `k`.

## 4. Exports

- `h5_init()`: zeroes `H5_IN`, `H5_OUT`, `H5_STATUS`. `h5_in_ptr()`, `h5_out_ptr()`, `h5_refusals()`.
- `h5_eval() -> i32`: refuses (stores `+0.0` twice, increments `refusals`, `last_rc = 0`, returns `0`) unless
  `0 <= field <= 3`, `(plants & ~0x0f) == 0`, `f64.ge lam 0.0` and `f64.le lam 4.0`, and `|q[a]| < 16.0`,
  `|k[a]| < 16.0` for `a = 0, 1, 2` (written `f64.lt (f64.abs x) 16.0`; then every `$l1_sincos` argument is below
  `64.0` in magnitude: `|m| <= 4 (30 / 3 + 1 / 3) < 41.4`, `|tw c| <= 2 (16 + 8) = 48`). Otherwise computes
  section 3, stores `last_rc = 1`, returns `1`.
- `h5_eval_args(field i32, plants i32, lam f64, q0 f64, q1 f64, q2 f64, k0 f64, k1 f64, k2 f64) -> i32`.

## 5. Referee, check, gate and plants

- **Bit referee** `engine/crates/holon-kernel-ref/src/hand5.rs`: section 3 with `h1`'s functions, `loop1::sincos`,
  `f64::sqrt`, no `mul_add`, no platform `sin`, `cos` or `atan2`.
- **Mathematics check** `examples/check_hand5_ref.rs`: 4,096 points for each field and each `lam` in
  `{0.0, 0.3, 1.0}` (`49,152`), `q` cycling through `{0.4, 0.05, 0.00625} e_a`, `k` uniform on `[-pi, pi]^3` by L1's
  LCG (`seed = 0x4835_2026`): the bit referee and `holon_unify::hand5::pol_integrand_f` within
  `1e-10 (1 + |value|)` on both parts; and the plants P-W2, P-W3, P-W5 against `pol_integrand_f` with the same plant.
- **Gate** `engine/kernel/gate_hand5.mjs`, pins `pins_hand5.json` and `pins_hand5.sha256` written by
  `examples/pin_hand5.rs`: 16,384 points spread over `4 fields x 3 lam x 3 axes x 3 q` (`seed = 0x4835_2027`), plus
  the origin `k = (0, 0, 0)` and refusals; green is `0` differing, `0` imports, `501` pages before and after.
- **Plants** `engine/kernel/plants_hand5.sh`: for each plant bit, on a fixed set covering every field, `lam` in
  `{0.3, 1.0}`, every axis of `q`: the kernel equals the bit referee with the bit, and differs from the unplanted
  referee on at least one point (P-W8 on `field = 0`, P-W2 and P-W3 on the links).

The stake's gates G-W2, G-W4 to G-W7 and G-W9 are read on integrals the drivers take on this kernel (stage B, a
specification of its own); G-W0, G-W1, G-W3 and G-W8 are read on the referee's matrices
(`examples/hand5_checks.rs`).
