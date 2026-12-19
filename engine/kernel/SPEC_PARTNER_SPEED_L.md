# SPEC_PARTNER_SPEED_L: the contract of tier PSL (PARTNER-SPEED-1's line L, light's selectron part)

Stake `conformance/unify/PARTNER_SPEED1_STAKE.md`, frozen at `b7dc0d4c`, with amendments 1 to 4; the tier contract
`SPEC_PARTNER_SPEED.md`, section 0's line L. GANTT task B3. Committed alone, before the referee, the kernel text or a
host. It adds no gate, bar, plant or branch to the stake: it fixes the instrument's text, the order of its operations,
and the point sets its gates read. No staked read is taken under it.

## What has been seen

The stake, its amendments and reviews; the derivations' items 4, 4b and 5 and their hosts' records
(`partner_scale/PARTNER_LINK_*.txt`: G-K0 residual `0`, P-K0 `3.3`; G-CHARGE `c = 3` to `4e-15`; G-WARD `2.3e-7` at 600
checks, P-WARD `2.7`; `TIME_LINKS_40.txt`: G-SYM, G-W9); HAND8_AMEND2's survey; line E's tier PS and its read. On this
processor, the base kernel's word point (`kernel_h8.wasm`, form 3, `lambda = 1`, one thread, `nice 19`): `1.4e5` to
`2.8e5` calls a second for the scalar, `6.7e4` to `7.2e4` for a link. The base rebuilt by `wat2wasm` (section 0). No
value of the selectron point on any kernel, of `S^sel`, or of any zone integral of line L.

## 0. The base and the fork

- **The base:** HAND-8's F3 light tier, `kernel_h8.wasm`, sha256 `91e5f2a664849f599fed2a6ec768c81a0b3feb5293eb0345e138b555ce5d92db`,
  built by `build_h8.sh` at `2ecae604` (branch `hand1/hand6-run`) from `src/*.wat` without `00_memory.wat`,
  `h5/00_memory.wat` and `h8/e0_hand5f.wat`, by `wasm-tools parse`. This machine has `wat2wasm` (wabt 1.0.41) and no
  `wasm-tools`. `wasm-tools parse` writes one custom section more, `name`; every other section is the module. The build
  takes the base's sources from `2ecae604` by `git archive`, builds them with `wat2wasm`, and requires every section of
  the result other than custom sections byte-equal to `kernel_h8.wasm`'s at `2ecae604` (whose sha256 it checks).
- **The fork, tier PSL:** the same sources with `h5/00_memory.wat` replaced by `psl/00_memory.wat` (its one memory line
  `502 502` pages, every global unchanged) and one fragment added, `psl/f0_psl.wat`, on page 501
  (`0x1F50000 .. 0x1F5FFFF`), which reads pages 499 and 500 and writes page 501 and the certified routines' own scratch.
  The build requires the fork's first `n_base` function bodies byte-equal to the base's `n_base` bodies, its data
  segments byte-equal, and its type, global and export sections to extend the base's (the base's entries first,
  unchanged). Every certified function body is then the certified one; the certified point's export `h5_eval_args`
  answers in the fork as in the base.

## 1. The selectron point

`psl_eval_args(field, plants, selp, form, lam, q0, q1, q2, k0, k1, k2) -> rc`. `field`: `0` the scalar `phi`, `1, 2, 3`
the link `A_a`, `a = field - 1`. `plants`: `0` or `0x01` (HAND-5's P-W2, the mass undressed), nothing else. `selp`, the
selectron's plants: `0x01` P-K0, `0x02` P-CHARGE, nothing else. `form`: HAND-8's form word, `0, 3, 5, 0x103, 0x105`;
line L reads `3`. `lam` in `[0, 4]`; every component of `q` and `k` below `16` in magnitude. Otherwise refused: `rc = 0`,
the output zeros, the refusal count up one. Accepted: `rc = 1`.

**The selectron's frame at a mode `p`.** `U(p)`: HAND-1's walk matrix of `beat_list()` (list 0) at `p`.
`(v0, v1, v2, s) = vs(U)`: `v0 = (-0.5) (U01.im + U10.im)`, `v1 = 0.5 (U10.re - U01.re)`, `v2 = 0.5 (U11.im - U00.im)`,
`s = 0.5 (U00.re + U11.re)` (HAND-1's `$h1_vs`). `m(p)`: the form's mass (F0 `(lam / 3) G(p)` by `$h5_m`; F3, F5 by
`$h8_m`, the certified mass). Then `vn = sqrt((v0 v0 + v1 v1) + v2 v2)`, `(sm, cm) = l1_sincos(m)`, `a0 = s sm`,
`c = cm s`, `sn = sqrt(a0 a0 + vn vn)`. These are the four-band carrier's `cos Phi` and `sin Phi` as the certified
point's filled band forms them (`lambda_F = (cm s, an)`, SPEC_HAND5 section 3.6): the selectron's frame `kappa = 2 c`
(`PartnerTrace.partner_frame`: `kappa = 2 s cos K_b` at F3, `lambda = 1`) and its phase `omega` in `[0, pi]` with
`sin omega = sn`.

**The modes.** `k`, and `kq_g = k + (sg q)` componentwise, `sg = +1.0` (`g = 0`), `-1.0` (`g = 1`), as the certified point
forms them.

**Field 0, `I^sel_phi`** (derivations item 4: the pair form, two selectrons, the time link `V = ct phi`):
`ct = 3.0` (P-CHARGE: `1.0`), `ct2 = 2.0 (ct ct)`; `t0 = c_k / sn_k`; `t_g = (c_k + c_g) / (sn_k + sn_g)`;
`I = (-ct2) (t0 - 0.5 (t_0 + t_1))`. Here `cot omega = c / sn` and `cot((omega + omega') / 2) = (c + c') / (sn + sn')` (sum
to product, exact for `omega, omega'` in `[0, pi]`), so with `ct = 3` the value is `18 E2sym(k; q) / V0^2`, the stake's
`I^sel_phi`, with no difference of nearly equal phases formed. `U` and `m` at the three modes are computed by the
fragment with list 0 loaded: the step cache filled with no reference vector (`$h1_fill_sc`), expanded and multiplied out
(`$h1_expand_sc`, `$h1_prefixes`); no four-band matrix is formed.

**Fields 1 to 3, `I^sel_{A_a}`** (derivations item 4, the link half; `partner_link.rs`'s quantity): the certified point
`$h5_eval_impl` at `(field, plants, lam, q, k, form)`; then from page 500: `V2`, `OUT[g]`, `BACK[g]` (its section 3.5),
`U(k)`, `U(kq_g)` (`H5_B0 + 320, 384, 448`), `m(k)`, `m(kq_g)` (`H5_MS + 0, 8, 16`). The point's own output is not read.
With the spin trace `ts(M)[b][b'] = M[2b][2b'] + M[2b+1][2b'+1]` (complex sums):
- `trK2 = (V2_00.re + V2_11.re) + (V2_22.re + V2_33.re)`, the trace of `K2 = herm ts V2`;
- `K1_g[i][j] = (0.5 (ts(OUT_g)[i][j].re + ts(BACK_g)[j][i].re), 0.5 (ts(OUT_g)[i][j].im - ts(BACK_g)[j][i].im))`, the
  stake's `(1/2)(tr_spin OUT_g + (tr_spin BACK_g)^dagger)`;
- `hs_g`: from `+0.0`, over `(i, j) = (0,0), (0,1), (1,0), (1,1)`, `hs = hs + (re re + im im)` of `K1_g[i][j]`;
- `fp = (-0.5) / sn_k`, which is `f'(kappa_k)`, `f = arccos(x / 2)`;
- `dd_g = (-(c_k + c_g)) / (((4.0 sn_k) sn_g) (sn_k + sn_g))`, which is `f'[kappa_k, kappa_g] = (f'(kappa_k) - f'(kappa_g)) /
  (kappa_k - kappa_g)` written with no cancellation (`f'(x) = -1 / sqrt(4 - x^2)`);
- `I = ((fp trK2) + ((0.5 dd_0) hs_0)) + ((0.5 dd_1) hs_1)`.
The trace over the mirror index is the sum over the two selectrons (`PartnerTrace`: the frame `kappa 1` on the two
blocks).

**Outputs** at `psl_out_ptr()`: `I` at `0`, then `(c, sn)` at `k`, `kq_0`, `kq_1` at `8 .. 48`.

## 2. The gate exports

- **`psl_mats_args`** (same arguments, any field): the certified point at `(field, plants, lam, q, k, form)`; `W0 = (EK DK) EK`
  by `$h5_ede`; `K0 = herm ts W0`, `herm(t)[i][j] = 0.5 (t[i][j] + conj t[j][i])` (P-K0: `K0 = ts W0`, the Hermitian part
  dropped); `K2 = herm ts V2`; `K1_0`, `K1_1` as in section 1; `(c, sn)` at the three modes; `P = W0^dagger OUT_0` by
  `$h5_mul4` (the word's frame in a uniform scalar, read at `field = 0`, `q = 0`). Layout at `psl_mats_ptr()`: `K0 @0`,
  `K2 @64`, `K1_0 @128`, `K1_1 @192` (2 by 2 complex, entry `(i, j)` at `32 i + 16 j`, re then im), `(c, sn)` x 3 `@256`,
  `P` (4 by 4) `@512`.
- **`psl_pencil_args(selp, form, lam, phi, k0, k1, k2)`**: the instrument's time link in a uniform `phi`. `(c, sn)` at `k`
  as in section 1; `ct` as in section 1; `(sx, cx) = l1_sincos(ct phi)`; the pencil
  `L(zeta) = e^{-i ct phi} zeta + e^{i ct phi} / zeta - 2 c`, whose zeros are `zeta_+- = (cx, sx) (c, +-sn)` (`$l1_cmul`);
  `theta_+- = $h1_atan2(Im zeta_+-, Re zeta_+-)`. Layout at `psl_pen_ptr()`: `theta_+ @0`, `theta_- @8`, `c @16`, `sn @24`,
  `ct @32`. Its refusals: `selp`, `form`, `lam`, `k` as in section 1, `|phi| < 1`.

## 3. The referee

`holon_kernel_ref::psl`: `psl_point`, `psl_mats`, `psl_pencil`, bit for bit with section 1 and 2: the A part's matrices
from `hand5::vertices5f` (the certified point's operations through its section 3.5), the walk by `hand1::walk_matrix`,
the mass by `mass8::Mass8::m` (F3, F5) or `(lam / 3) hand1::turn_g_list` (F0), `loop1::sincos`, `bk_trig::atan2_k`,
`f64::sqrt`, no `mul_add`, every sum in the order above. P-BIT, in the referee alone: the mass at each mode taken one
ulp up where `(c, sn)` are formed.

## 4. Gates on the kernel, and their plants

Each gate reads the kernel through its exports, on the processor, in `psl/psl_gates.mjs`. Points by the LCG
`x = (1103515245 x + 12345) mod 2^31`, `u = x / 2^31`, a component `(2 u - 1) pi`, seeded per gate as named.

- **G-BIT.** The kernel's raw f64 outputs equal the referee's pins (`psl/pins_psl.json`, written by
  `examples/psl_pins.rs`): the point at 120 modes (100 on the zone, 20 on the ball's spheres `|k| = 1e-3` to `0.8`), each
  with the driver's 13 momenta of HAND-6's step rule (`q = 0` and `+-h`, `+-h/2` on each axis) for each of the four
  fields; 20 of those modes again under P-W2 and under P-CHARGE, and at forms 0 and 5; `psl_mats` at 40 modes on each
  field; `psl_pencil` at 40 modes. P-BIT: the referee's pins with one ulp in `K_b`; some output differs.
- **G-K0** (seed `0x4B30`): at 500 points, `psl_mats` at field 1, `q = (0.1, 0, 0)`: the residual
  `max(|K0_01|, |K0_10|, |K0_11 - K0_00|, |Im K0_00|)` and `|Re K0_00 - 2 c_k|`, each `|z|` as `|re| + |im|`, at most
  `1e-13`. P-K0 (`selp 0x01`): the residual above `1e-13`.
- **G-CHARGE** (seed `0x4348`): at 500 points, `phi = (u - 0.5) / 2` drawn after each point: `theta_+-` within `1e-12` of
  `+-omega + 3 phi` (the difference taken modulo `2 pi` into `(-pi, pi]`), `omega = atan2(sn, c)` from the host's own beat
  walk (the fifteen steps `cos(alpha k_a) - i sin(alpha k_a) sigma_a` in list order) and `K_b = 1 - prod (2 + cos(2 alpha
  k_a)) / 3` in JavaScript's arithmetic, independent of the kernel. P-CHARGE (`selp 0x02`): above `1e-12`. Beside it,
  deciding nothing, the source of the `3`: `P = W0^dagger OUT_0` at field 0, `q = 0`, at 100 points equals `-i c_w 1` with
  `|c_w - 3|` and every off-diagonal entry at most `1e-12`.
- **G-WARD** (seed `0x5741`): at 200 points and the three axes, `psl_mats` at field `a + 1`, `q = 0`:
  `K1_0 = -d_a kappa 1` and `K2 = d_a^2 kappa 1` within `1e-6` on every entry (complex, `|re| + |im|`), `kappa = 2 c` from
  `psl_pencil` at `k` and `k +- h e_a`, `h = 1e-4`, central differences. P-WARD (`plants 0x01`): above `1e-6`.

## 5. The count on HAND8_AMEND2's layout

HAND8_AMEND2 section 3, HAND-6 section 3's rule: F3's read at `N = 128` with the ball (`2 x 48` radial, `48` in
`cos theta`, `96` in `phi`: `442,368` points), the checks at `N' = 96`, `N'' = 64` and the ball at three quarters of its
orders (`72 x 36 x 72 = 186,624`), G-Z3's step-halved line on the `N'` layout with its ball; 52 calls a point.

| line | points | calls |
|---|---|---|
| the read, `N = 128` and the ball | `2,539,520` | `132,055,040` |
| the checks, `N' = 96`, `N'' = 64`, the ball at 3/4 | `1,333,504` | `69,342,208` |
| the step-halved line, `N' = 96` and the ball | `1,327,104` | `31,850,496` (24 a point, `S(h/2)` reused); `69,009,408` (52, the driver's `--hscale 0.5`) |
| in all | `5,200,128` | `233,247,744` (HAND-6's form); `270,406,656` (the driver's) |

Of each point's 52 calls, 13 are the scalar's (`I^sel_phi`, three walks and three masses) and 39 the links'
(`I^sel_A`, the certified point whole). HAND-6's layout at `N = 288` gave the derivations' `3.6e9`.

## 6. Hosts and order

This page; the referee `src/psl.rs` with `examples/psl_pins.rs`; the fork (`psl/00_memory.wat`, `psl/f0_psl.wat`,
`psl/build_psl.sh`, `kernel_psl.wasm`) and its pins; the gate host `psl/psl_gates.mjs`; G-BIT and its plant; G-K0,
G-CHARGE, G-WARD and their plants; the processor rate, `psl/psl_rate.mjs` (the point's 52 calls at modes of the read's
layout on one and two threads, the wall time of section 5's count stated). Records in
`conformance/unify/partner_speed1_runs/` (`L_*.txt`).

## 7. The card

The stake places line L on the card (stake, the gates' table and line D). This machine has no card. A read of line L
here runs on the processor path, `kernel_psl.wasm` on two threads; that path is the lead's to order by an amendment.
