# The kernel, HAND-5 electron: Route R's one-loop deficit on the four-band carrier. The contract the fragment is written against

Written and committed alone before any code of this tier exists. Stake: `conformance/unify/HAND5_STAKE.md` (frozen
2026-12-13) with `HAND5_AMEND1.md`; design: `conformance/kernel_spike/SPIKE_ROUTE_R.md` (branch `kernel/final-spike`),
sections 2 to 5 and 8. `SPEC_L2.md` with its amendments and rulings, `SPEC_HAND5.md` and its amendments stay in force;
nothing in any certified kernel changes. Names, offsets, plant bits and operation order here are binding: the gates
compare bits.

## 0. What is computed

Route R's band price on the beat `P = beat_list()`, with the electron's line on the four-band carrier
`W(k) = E(k) diag(U(k), U(k)^dagger) E(k)`, `E = cos(m/2) - i sin(m/2) tau_x`, `m = lambda G(k) / 3`:

`X_j = -[(2 pi)^-3 PV Int_F g_j(l) d^3 l + 1 / (24 pi^2)]`, `g_j = A + B_j`,
`A = Re d_Z a(Z, 0; l)` at `Z = 1`, `B_j = -Im d_{p_j} c_j(1, p; l) / 3` at `p = 0`,

with `a = (1/2) tr [Q Sigma]` and `c_j` the coefficient of `Q sigma_j Q` in `Q Sigma Q` (amendment 1 section 1),
`Sigma = Sigma^W(Z, p; l)` the loop plus contact of section 3. Light is unchanged: photon W of `P`
(`photon_w_band(beat_list(), l)`), the first band `F`, and L2's point set on `P` bit for bit (`SPEC_L2.md` section 3;
`F` is fixed by light alone). At `lambda = 0`, `m = 0`, `E = 1`, `Sigma^W = diag(Sigma_thing, Sigma_mirror)`,
`Q = diag(1, 0)`, and `g_j` is Route R's `g_all` (gate H5E-G2).

## 1. The fork, the regime and the numbers

**The fork.** `engine/kernel/kernel_h5e.wasm`, built by `engine/kernel/build_h5e.sh` from every fragment of
`engine/kernel/src/` except `00_memory.wat`, plus `engine/kernel/h5e/`: `00_memory.wat` (the text of
`src/00_memory.wat` with lane L2's `$HEADL2` global block and the memory line `(memory (export "memory") 502 502)`),
L2's two fragments `c0_beat2.wat` and `c1_table_l2.wat` brought verbatim from `hand1/kernel-lane`, and this tier's
`f0_h5e.wat`. The tier takes page 501 (`$HEADH5E = 0x1F50000`). It calls L2's point set (`$b2_consts`, `$b2_dir`,
`$b2_fold`, `$b2_gx`, `$b2_gw`, the header L2's `l2_world` and `l2_level` write), L2's `$b2_cpart`, `$b2_chole`,
`$b2_asin`, `$b2_atan2`, and L1's `$l1_sincos`; its own point reads and writes only page 501. L2's pins stay
byte-identical on the fork (gate H5E-G1(c)).

**Regime.** As `SPEC_L2.md` section 1: `f64`, `i32` core instructions, no imports, no `memory.grow`, no SIMD, no bulk
memory, no fused multiply-add. Complex arithmetic as `lorentz.rs` (`C::mul (a c - b d, a d + b c)`, each product
formed first; `C::inv`; `scale`). Transcendentals: `l1_sincos` (arguments `|x| < 64`), `$b2_asin`, `$b2_atan2`; `sqrt`
is `f64.sqrt`. `min`, `max`, `clamp` as `SPEC_L2.md` section 1 writes them.

**2 by 2 matrices** as `lorentz.rs`'s `M2` (`SPEC_L2.md` section 1). **4 by 4 matrices** as `SPEC_HAND5.md` section 1:
index `2 b + s` (`b` the block, 0 the thing, 1 the mirror; `s` the spin), `mul4`, `add4`, `sub4`, `sc4`, `bdiag`,
`kron`. `sig4(i) = kron(id2, sigma_{i-1})`, `i = 1, 2, 3`. `trQ(A, B) = sum_{i = 0..3} sum_{j = 0..3} A_ij B_ji`, the
sum from `(+0, +0)` in that order (`i` outer), each product formed first.

**The sandwich.** For complex pairs `e = (c, s)`, `e' = (c', s')` (each the matrix `c 1 + s (-i tau_x)`) and 2 by 2
`X`, `Y`: `S(e, X, Y, e') = e bdiag(X, Y) e'`, formed as `al = c c'`, `be = -(s s')`, `ga = (0, -1) (c s')`,
`de = (0, -1) (s c')`; blocks `B00 = X.sc(al) + Y.sc(be)`, `B01 = X.sc(ga) + Y.sc(de)`, `B10 = X.sc(de) + Y.sc(ga)`,
`B11 = X.sc(be) + Y.sc(al)` (block `(b, b')` in rows `2 b, 2 b + 1`, columns `2 b', 2 b' + 1`). A 2 by 2 argument
written `0` is the zero matrix, multiplied as written.

## 2. The carrier's parts at a momentum

`P`'s list in matrix order, entries `0 .. 14`: frame blocks `b = 0` (entries `0..5`, time 2), `1` (`5..10`, time 1),
`2` (`10..15`, time 0). `X_t(c) = cos(al_t c) 1 + sigma_{a_t} (0, -sin(al_t c))`, `X'_t(c) = (sigma_{a_t} X_t(c))
(0, -al_t)` (`lorentz3::step`). The mirror's list `ML` in matrix order is `P`'s entries reversed, `ML[u] = 14 - u`,
each the adjoint: `Y_u(c) = cos(al c) 1 + sigma_a (0, +sin(al c))`, `Y'_u(c) = (sigma_a Y_u(c)) (0, +al)`, `(al, a)`
of entry `14 - u`. One `l1_sincos(al c)` gives `X` and `Y` at the same argument.

**Runs and time positions.** The chain `W = E_l D_2 D_1 D_0 E_r` has four runs, in matrix order:

| run `r` | time `tau_r` | what | thing entries | mirror entries (`ML`) |
|---|---|---|---|---|
| 0 | 3 (`N`) | `E_l` | none | none |
| 1 | 2 | the phase at slot 2, `D_2` | `0..5` | `0..5` |
| 2 | 1 | the phase at slot 1, `D_1` | `5..10` | `5..10` |
| 3 | 0 | the phase at slot 0, `D_0`, `E_r` | `10..15` | `10..15` |

(Amendment 1 section 3: the right `E` in slot 0, the left `E` at the beat's edge, position `N`; run 0 carries no scalar
vertex, as Route R's wrapped kind-R worlds.) `d(bo, bi) = tau_bo - tau_bi`, in `-3 .. 3`.

**The mass.** `G(p) = sum_t (1.0 - cs_t)` from `+0.0` over `t = 0 .. 14` in list order, `(_, cs_t) =
l1_sincos((2.0 al_t) p_{a_t})` (HAND-1's `turn_g_list`). `mlam = lam / 3.0`; `m(p) = mlam * G(p)`.
`m1_a(qq, p) = (-mlam) * acc`, `acc` from `+0.0` over the `t` with `a_t = a` in list order,
`acc = acc + (tw * sn)`, `tw = 2.0 al_t`, `(sn, _) = l1_sincos(tw * (p_a + (0.5 * qq_a)))`.
`m2_a(p) = mlam * acc`, `acc = acc + ((tw * tw) * cs)`, `(_, cs) = l1_sincos(tw * p_a)`.

**`E` and its divided differences** as `SPEC_HAND5.md` section 3.4 (`phi1`, `phi2`, `e1`, `e2`), held as pairs:
`fof(dp, dm) = ((dp + dm).scale(0.5), (dp - dm) * (+0.0, -0.5))`; `ev(x) = fof(exp_i(0.5 x), exp_i((-0.5) x))`;
`ed1(x, y) = fof(e1(0.5, x, y), e1(-0.5, x, y))`; `ed2(x, y) = fof(e2(0.5, x, y), e2(-0.5, x, y))`; a pair times a real
`r` is `(c * (r, +0.0), s * (r, +0.0))`.

**The chains of one vertex set** `chains(q, k)` (transfer `q` from `k`, prefix momentum `kq`, given): for the thing,
`PT_0 = id`, `PT_{t+1} = PT_t.mul(X_t(kq_{a_t}))`; `ST_15 = id`, `ST_t = X_t(k_{a_t}).mul(ST_{t+1})`;
`TT_t = (PT_t.mul(X'_t(k_a + (0.5 * q_a)))).mul(ST_{t+1})`; the same for the mirror with `Y` on `ML` (`PM`, `SM`, `TM`).
Per run `r = 1, 2, 3` with entries `[s_r, e_r)`: `VT[r][a] = 0 - TT_u` over the `u` of the run with `a_u = a` in order,
from the zero matrix (`so = so.sub(TT_u)`); `VM[r][a]` likewise from `TM`; `WT[r] = PT_{s_r}.mul(ST_{s_r})`,
`WM[r] = PM_{s_r}.mul(SM_{s_r})`.

## 3. `Sigma^W(Z, p; l)` (the binding order)

Input `p`, `l`. `k = p - l` (entry by entry, `f64.sub`); `kl = k + l` (`f64.add`). The photon:
`w = (2.0 * asin(x)) / 3.0`, `x = min(sqrt(max(1.0 - s s, 0.0)), 1.0)` (as `photon_w_band`, with `max` and `min` in
`SPEC_L2.md`'s form), `s = (1/2) Re tr` of `P`'s walk at `0.5 l` (`vs_of`'s `s`; the walk as `walk_matrix`: from `id`,
`r = r.mul(X_t((0.5 * l)_{a_t}))`). `sh = sin(w / 2.0)` (`l1_sincos`), `d0 = 0.25 / sh`.

**3.1 The out set** (transfer `+l` from `k`, prefix momentum `kl`): `chains(l, k)`; `mk = m(k)`, `mkl = m(kl)`;
`Ek = ev(mk)`, `Ekl = ev(mkl)`; `e1o[a] = ed1(mk, mkl) * m1_a(l, k)`. `UT = ST_0`, `UM = SM_0` (the thing and the
mirror at `k`). Vertices `VO[r][f]`, `f = 0` the scalar, `f = 1 + a` the link on axis `a`:

- `VO[0][0]` is zero (not formed, not read); `VO[0][1 + a] = S(e1o[a], UT, UM, Ek)`.
- `r = 1, 2, 3`: `VO[r][0] = S(Ekl, WT[r].sc((0, -1)), WM[r].sc((0, -1)), Ek)`; `VO[r][1 + a] = S(Ekl, VT[r][a], VM[r][a], Ek)`.
- `r = 3`: then `VO[3][1 + a] = VO[3][1 + a].add4(S(Ekl, PT_15, PM_15, e1o[a]))`.

**3.2 The in set** (transfer `-l` from `p`, prefix momentum `k`): `nl = (-l_0, -l_1, -l_2)` by `f64.neg`;
`chains(nl, p)` with prefix momentum `k`; `mp = m(p)`; `Ep = ev(mp)`; `e1i[a] = ed1(mp, mk) * m1_a(nl, p)`. `UTp = ST_0`,
`UMp = SM_0` (at `p`). `VI` as `VO` with `Ek` for `Ekl`, `Ep` for `Ek`, `e1i` for `e1o`, `UTp`, `UMp` in run 0 and
`PT_15`, `PM_15` of this set in run 3.

**3.3 The band at `k`** (`SPEC_HAND5.md` section 3.6, `filled`, with `m = mk` and `U = UT` of 3.1): `PF`, `lam_F`;
`PLO = PF`, `PUP = ID4.sub4(PF)`; `ll = lam_F`, `lu = conj(lam_F)`. With plant `SWAPB` the two are exchanged in 3.5:
`PUP` takes the hole coefficients and `PLO` the particle's.

**3.4 The contact at `p`** (`Z`-independent), from the zero matrix, with `Wp = S(Ep, UTp, UMp, Ep)`:

1. `CT = Wp.sc4((-1.5, +0.0))` (the three slots' scalar `+1/2 W(p)` each, the thirty hops' `(1/2) X'' = -(1/2) al^2 X`).
2. The hop pairs: `PTs`, `PMs` from the zero matrix; for each run `r = 1, 2, 3`, for each pair `s < s'` of entries of
   the run on one axis (thing on `P`, mirror on `ML`), in `(s, s')` lexicographic order: the product from `id` over
   `t = 0 .. 14` of `X_t(c_t)` with `c_t = p_{a_t}` outside `[s, s']`, `(p + l)_{a_t}` strictly inside, order 1 at `s`
   and `s'` with argument `p_a + (0.5 * l_a)` (`lorentz3::contact_w`'s pair term); added to `PTs` (mirror: `Y`, `PMs`).
   `CT = CT.add4(S(Ep, PTs, PMs, Ep))`.
3. `E`'s own terms, for each axis `a`, unless `NOE`: `pl = p + l`; `E2 = ed2'(mp) * m2_a(p)` with `ed2'(x) = ed1(x, x)`,
   then for `sg` in `[+1, -1]` (`qs = sg l`, `pq = p + qs`): `E2 = E2 + ed2(mp, m(pq)) * (m1_a(-qs, pq) * m1_a(qs, p))`
   (pair addition entry by entry); `E2h = E2 * 0.5`. `CT = CT.add4(S(E2h, UTp, UMp, Ep)).add4(S(Ep, UTp, UMp, E2h))`.
4. The pairs of a slot-0 hop with `E_r`, for each axis `a`, unless `NOE` or `NOEPAIR`: `HT`, `HM` from the zero
   matrix; for each entry `u` of run 3 with `a_u = a`, in order: `HT = HT.add(QT_u)`, `QT_u =
   ((PTp_u.mul(X'_u(p_a + (0.5 l_a)))).mul(STpl_{u+1})).sc((-1, +0))`, with `PTp` the prefix products at `p` and
   `STpl` the suffix products at `p + l`; the mirror likewise (`HM`). `ec = ed1(mp, m(pl)) * m1_a(l, p)`.
   `CT = CT.add4(S(Ep, HT, HM, ec))`.
5. `CT = CT.sc4((d0, +0.0))`.

**3.5 The loop at `Z`** (Route R's `loop_impl_w`, closing inside, on the four runs): for `d = -3 .. 3`,
`cu[d] = $b2_cpart(w, sh, Z, lu, d)`, `cl[d] = $b2_chole(w, sh, Z, ll, d)` (`N = 3`). `LU[r][f] = VO[r][f].mul4(PUP)`,
`LL[r][f] = VO[r][f].mul4(PLO)` (`Z`-independent). From the zero matrix, for `bo = 0 .. 3`, for `f = 0 .. 3`, skipping
`f = 0` where `bo = 0`: `RU`, `RL` from the zero matrix; for `bi = 0 .. 3`, skipping `f = 0` where `bi = 0`:
`dd = d(bo, bi)`, `RU = RU.add4(VI[bi][f].sc4(cu[dd]))`, `RL = RL.add4(VI[bi][f].sc4(cl[dd]))`;
`T = (LU[bo][f].mul4(RU)).add4(LL[bo][f].mul4(RL))`; `tot = tot.sub4(T)` where `f = 0`, else `tot = tot.add4(T)`.
`Sigma = tot.add4(CT)`.

## 4. The readout and the point

**`Q(p)`** (amendment 1): `U = UTp` at `p`, `(v, s)` its `vs_of`, `vn = sqrt((v0 v0 + v1 v1) + v2 v2)`,
`n = v / vn` if `vn > 1e-14` else `(+0, +0, 1)`; `(sm, cm) = l1_sincos(m(p))`; `an = sqrt((s * sm)(s * sm) + vn vn)`;
`(a, b) = ((s * sm) / an, vn / an)` if `an > 1e-14`, else `(+0, 1)`. `NS = sum_i sigma_i.sc((n_i, +0))` from zero;
`Q = ((ID4.add4(kron(tz_b, id2))).add4(kron(tx_a, NS))).sc4((0.5, +0))`, `tz_b = [[(b, 0), 0], [0, (-b, 0)]]`,
`tx_a = [[0, (a, 0)], [(a, 0), 0]]`. At `p = 0` (the `Z` stencil) `Q = Q0 = kron([[1, 0], [0, 0]], id2)`, not formed
from the formula. Plants: `PW9A` replaces `Q` by `2 ps_- (x) Pi^-_-`, i.e. `kron(t_-, PS).sc4((2, 0))` with `PS = (id2 -
NS) / 2` and `t_- = (1/2)[[1 + b, -a], [-a, 1 - b]]` (at `p = 0`: `n = (0, 0, 1)`, `(a, b) = (0, 1)`); `PW9B` replaces
`Q` by `ID4.sub4(Q)` (the mirror's band, read with the thing's divisor `+3`); `QFROZEN` takes `Q0` at every `p`.

**`a` and `c_j`.** `a = trQ(Q, Sigma) * (0.5, +0)`. `O_i = (Q.mul4(sig4(i))).mul4(Q)`; `r_i = trQ(O_i, Sigma)`;
`G_ik = trQ(O_i, O_k).re`. `c_j = (sum_i r_i cof_ij) / det` with `det` and the cofactors of `G` by the rule of Sarrus
written out: `det = (G00 (G11 G22 - G12 G21) - G01 (G10 G22 - G12 G20)) + G02 (G10 G21 - G11 G20)`, `cof_ij =
(-1)^(i+j) M_ij` (the minor with row `i`, column `j` struck, `x y - z w` in row-major order of the remaining 2 by 2),
the sum over `i = 0, 1, 2` from `(+0, +0)`, each `r_i.scale(cof_ij)`, then `(re / det, im / det)`. With `PW9A`, `G` is
of rank one and `c_j = (r_j.re / tg, r_j.im / tg)`, `tg = (G00 + G11) + G22` (the minimum-norm solution).

**The steps** (`lorentz3c_formula::steps`, `fac = 1`, with the four-band electron): `nl` as 3.2, `mn = m(nl)`,
`U` = `P`'s walk at `nl`, `(v, s) = vs_of(U)`, `vn` as above, `(sm, cm) = l1_sincos(mn)`, `an = sqrt((s * sm)(s * sm) +
vn vn)`, `Phi = $b2_atan2(an, cm * s)`; `t = (3.0 * w) + Phi`; `rho = max(min(t, 2 pi - t), 0)`;
`hz = clamp(0.01 * rho, 1e-13, 0.02)`; `hp = clamp(0.01 * min(an, rho), 1e-12, 0.02)`. (`2 pi` is `2.0 * L2_PI`.)

**The point** `g(l)`: the `Z` set: `Sigma` at `p = (0, 0, 0)` with 3.1 to 3.4 formed once and 3.5 at
`Z = 1 + 2 hz, 1 + hz, 1 - hz, 1 - 2 hz`; `aZ` of each; `A = st5(aZ...)` real part. For `j = 0, 1, 2`: at `p = pv e_j`,
`pv = 2.0 * hp, hp, -hp, (-2.0) * hp` (the other components `+0.0`), 3.1 to 3.5 at `Z = 1.0`, `c_j` of each;
`B_j = -(st5(c...).im) / 3.0`. `g_j = A + B_j`. `st5` as `SPEC_L2.md` section 2. OUT:
`[g0, g1, g2, 1.0, q0, q1, q2, 0.0, hz, hp, SA, SB0, SB1, SB2]`, `q_j` as `SPEC_L2.md` section 2,
`SA = max |aZ|`, `SB_j = max |c_j|` over each stencil (`|z| = sqrt(re re + im im)`, `max` as section 1).

**The direction sum** `h5e_dir(d)`: `SPEC_L2.md` section 3's `l2_dir(d)` with `$b2_point` replaced by the point above
and its first 8 channels summed into PART as there (`tot`, `inn`, `shell`).

## 5. Memory map (page 501, `0x1F50000 .. 0x1F5FFFF`)

| offset | type | name |
|---|---|---|
| `0x000` | `i32` | `plants` (bits 0 to 7 below; bits 8 to 31 zero) |
| `0x004` | `i32` | `refusals` |
| `0x008` | `f64` | `lam` |
| `0x010` | `i32` | `last_rc` |
| `0x100` | 16 `f64` | OUT |
| `0x200` | 24 `f64` | PART |
| `0x300` | 32 `f64` | SIGOUT: `Sigma` (4 by 4, 256 bytes), then `a`, `r_0`, `r_1`, `r_2` (complex) |
| `0x1000 .. 0xFFFF` | | WORK, the fragment's own; written before it is read in every call |

**Plant bits:** `0x01` `PW9A`, `0x02` `PW9B`, `0x04` `QFROZEN`, `0x08` `SWAPB`, `0x10` `NOE` (every first-order and
contact vertex of `E` zero: `e1o`, `e1i` the zero pair, 3.4 items 3 and 4 skipped), `0x20` `LEFTE0` (`tau_0 = 0` in
place of `3`), `0x40` `MIRORD` (the mirror's runs 1 and 2 exchanged: `ML` runs take entries `5..10` for run 1 and
`0..5` for run 2), `0x80` `NOEPAIR` (3.4 item 4 skipped).

## 6. Exports

- `h5e_init()`: zeroes `[0x1F50000, 0x1F50400)`. `h5e_set(lam f64, plants i32) -> i32`: refuses (adds 1 to `refusals`,
  returns 0, changes nothing) unless `f64.ge lam 0.0`, `f64.le lam 4.0` and `(plants & ~0xff) == 0`.
- `h5e_sigma(z f64, p0, p1, p2, l0, l1, l2 f64) -> i32`: section 3 into SIGOUT, with `a` and `r_i` of section 4 at
  that `p` (`Q0` where `p = 0`); refuses unless `|p_a| < 1`, `|l_a| < 8`, `0.5 < z < 1.5`.
- `h5e_point(l0, l1, l2 f64) -> i32`: section 4's point into OUT; refuses unless `|l_a| < 8`.
- `h5e_dir(d i32) -> i32`: section 4's direction sum; refuses (returns `-1`) unless L2's header holds `P` (kind 0,
  mask 0, offset 0, `n = 15`) and `0 <= d < ndir`; `-2` where no fold is found.
- `h5e_refusals() -> i32`.

The bounds keep every `l1_sincos` argument below 64: `|m| <= 4 (30 / 3) = 40`, hop and turn arguments below
`2 (8 + 1 + 8) = 34`, `e1`, `e2` arguments `0.5 |y - x| <= 20`.

## 7. Referees, pins, gates and plants

- **The instrument** `holon_unify::hand5e`: the same `Sigma^W` written from the chain of factors (each factor's value,
  first-order vertex and own contact; the runs and time positions of section 2; the bands `filled_fm`), the readout and
  `g` in platform trig, and its time-domain reference `sigma_ref_w` (series in beats, `bands4`'s eigenprojectors, the
  contact from the definition), extending `lorentz3_ref.rs`.
- **The bit referee** `holon_kernel_ref::h5e` (`Trig::Kernel`, `Trig::Platform`): sections 2 to 4 in this order.
  `examples/pin_h5e.rs` writes `pins_h5e.json` and `pins_h5e.sha256`.
- **H5E-G1, bits** (`gate_h5e.mjs`): (a) every pin from the kernel equals the referee's in kernel mode: `h5e_sigma` at
  512 points (`l` uniform in `[-1.3, 1.3]^3`, `z` in `{1, 1 +- 1e-3, 1 +- 2e-3}`, `p` zero or `0.02 (2 g - 1) e_j`), each
  `lam` in `{0, 0.25, 1}` and each plant bit alone at `lam = 1`; `h5e_point` at 256 points inside `F` (L2's
  `point_points`, seed `0x4835_2028`) and the special points of `SPEC_L2.md` section 8, `lam` in `{0, 1}` and each plant
  at `lam = 1`; `h5e_dir` at level 1 at 16 directions at `lam` in `{0, 1}`; the refusals. 0 differing. (b) Regime: no
  import, no `memory.grow`, 502 pages before and after. (c) L2's pins (`pinsl2.json`) from the fork, 0 differing.
  (d) Platform mode against the instrument: each point's `g_j` within `1e-12 (SA / hz + SB_j / (3 hp))`, `Sigma` within
  `1e-12 max(1, |value|)`.
- **H5E-G2, the `lambda = 0` reduction** (the stake's G-W1 electron clause, pointwise): at `lam = 0` the instrument's
  `g_j` equals Route R's `g_all` within `1e-12 (1 + |g|)` at the 20 points of `points_gw1.txt` (as `l`) and 256 points
  inside `F`.
- **H5E-G3, the frame Ward** (the stake's G-W3 on the electron's vertices): the frame-resolved identity of
  `ward_residual_frames` on the four runs (wrapped: runs 0 and 3 one gauge value), every hop with `qhat_s`, every turn of
  `m` with `sin(al q_a) / al`, `E` by its divided difference, below `1e-12` at the 20 points of `points_gw3.txt` and
  random gauge values, `lam = 1`, on `P` and on the carrier built on `beat_rev_list()`.
- **H5E-G4, closed form against the time domain**: the instrument's `Sigma^W` against `sigma_ref_w` at 100 points
  within `1e-10 max(1, |value|)`, `lam` in `{0, 0.25, 1}`.
- **H5E-G5, the origin**: the constant `1 / (24 pi^2)` is the origin's local term, set by the integrand's singular part
  at `l -> 0`. At `lam = 1` the difference `g_j(lam = 1) - g_j(lam = 0)` at `l = r n` on the 26 directions of
  `{-1, 0, 1}^3 \ 0`, `r = 1e-2, 1e-3, 1e-4`, is reported with its power in `r`; the gate is green where the difference
  falls at least as `r^-1` (two powers below the `r^-3` quadrupole), so the singular part, and the constant, are those of
  `lam = 0`. The quadrupole channels of every production run below `1e-10` (L2G7 (iii)).
- **H5E-G6, the partner on the vertices**: with `A = tau_x tau_z`, `W^dagger = A W A^-1` (G-W8) carried to the
  vertices: `V(q; k)^dagger = A V(-q; k + q) A^-1` (`V(-q; k + q)` the vertex from `k + q` back to `k`), for the scalar
  and each link, at the 1,000 points of `points_gw8.txt` with `q = 0.05 e_j`, `lam = 1`, within `1e-12`.
- **H5E-G9, the steps**: `h` against `h / 2` at 10 points, reported (Route R's `selfcheck`).
- **Plants.** In the referee's checks: `NOE` must turn H5E-G3 red; `LEFTE0`, `SWAPB`, `NOEPAIR` must turn H5E-G4
  red; `MIRORD` must turn H5E-G2 or H5E-G4 red; P-W2 (the mass undressed, `m1 = m2 = 0`) must turn H5E-G3 red. On the
  kernel: each plant bit's pins equal the referee's with the bit, and differ from the unplanted referee's; copies of
  `f0_h5e.wat` with one change each (`st5`'s `fp1` and `fm1` exchanged; the contact's `-1.5` written `-1.0`; one
  sandwich coefficient's sign) must turn H5E-G1(a) red. P-W9a and P-W9b at `lam = 0`, level 3, must turn the stake's
  G-W1 electron clause red, each with its number (amendment 1 section 2).

## 8. The device

Every exported value the device computes carries the kernel's bits (`SPEC_L2_AMEND1.md` sections 2 and 3): the
fragment translated by L2's translator with this tier's roots, the instance's memory map extended to page 501, one
thread a point, each direction's 24 partials formed by one thread in the kernel's radial order, directions combined on
the host in index order by Neumaier's rule. Gates on the device: H5E-G1(a)'s pins bit for bit; the analogues of L2G8
(the same bits for any launch shape) and L2G7 (coverage, each direction's volume against `l2_vol_dir`, the quadrupole,
a resampled set recomputed by the WASM kernel) in every production run; plants GP2 (`-fmad=true`) and GP7 (a trap
flag) caught.
