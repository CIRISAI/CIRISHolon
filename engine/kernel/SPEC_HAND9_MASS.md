# The kernel, HAND-9: the kept reader's leak as the mass. The contract the forks are written against

Committed alone, before any code. Stake: `conformance/unify/HAND9_STAKE.md` (frozen at a8826ed8), section 2 ("The read",
"The mass", "The link in the mass") and section 3 ("Kernel tier"). It extends HAND-8's form selector
(`SPEC_HAND8_MASS.md` with amendments 1 and 2) by three forms, `f = 9`, `10`, `11`, on the same three functions of
each instrument, the mass `m`, its first link vertex `m1_a` and its second `m2_a`; nothing else in any certified kernel
changes, and at `f = 0, 3, 5` every output bit is HAND-8's. Names, plant bits and the operation order here are binding:
the gates compare bits.

## 0. What changes, and where

| side | contract | code forked | referee |
|---|---|---|---|
| light | `SPEC_HAND8_MASS.md` sections 1 to 3 | HAND-8's light fork `kernel_h8.wasm` (`h8/e0_hand5f.wat`) and its device layout (`gpu/hand8_points.cu`) | `holon_kernel_ref::hand5` (`Mass`), through `holon_kernel_ref::kept9` |
| electron | the same | HAND-8's electron fork `kernel_h8e2.wasm` (`h5e/f0_h5e.wat` at amendment 2) | `holon_kernel_ref::h5e`, through `holon_kernel_ref::kept9` |
| survey, light's host gates | `HAND6_STAKE.md` G-Z0 to G-Z8 as HAND-9 restates them | none | `holon_unify::hand6` (`Form`), `holon_unify::hand6_jet`, through `holon_unify::kept9` (the same algebra in any scalar) |

Each fork takes HAND-8's fork of its side onto pages of its own and joins by digest.

## 1. The selector

The form word gains `9`, `10`, `11`; the accepted words are `0`, `3`, `5`, `9`, `10`, `11` and each nonzero one with bit
`0x100`. Any other word is refused exactly as in `SPEC_HAND8_MASS.md` section 1 with amendment 1 (the call adds 1 to
`refusals`, returns `0`, changes nothing). The form is `word & 0xff`. Bit `0x100` is P-M0 on `3` and `5` (as before)
and **P-K0** on `9`, `10`, `11` (section 4). Light: the word at `H5_IN + 0x40`; electron: `h5e_form(word)` at `0x014`
of page 501. `lam` keeps its range `[0, 4]`.

- `9`: the staked kept form, the read's turn `pi/60` after every hop (STEP).
- `10`: the kept form with the turn shared by size, `(pi/4) w_t / 18` after hop `t` (SIZE), beside.
- `11`: `Gamma = -ln(1 - L)` of form `9`'s leak, beside.

At `9`, `10`, `11` the strength sits inside the reads: `m`, `m1_a`, `m2_a` are **not** multiplied by `lam`.

## 2. The kept beat

**The hops.** The instrument's hop list in matrix order, `t = 0 .. 14` (`beat_list()`; light: `hand1::build_list(0)`),
hop `t` on axis `a_t` with `al_t`, `tw_t = 2.0 * al_t`. Matrix order is the reverse of time order: hop `t = 14` acts
first. A list started `r` frames later (G-K3) is the same three five-hop blocks rotated; the instrument uses start 0.

**Quaternions.** `q = (q0, q1, q2, q3)`, the spin matrix `q0 1 - i (q1 sigma_x + q2 sigma_y + q3 sigma_z)`.
`qmul(p, q)` is, each component summed left to right as written,
`(((p0 q0 - p1 q1) - p2 q2) - p3 q3, ((p0 q1 + p1 q0) + p2 q3) - p3 q2, ((p0 q2 - p1 q3) + p2 q0) + p3 q1,
((p0 q3 + p1 q2) - p2 q1) + p3 q0)`, each product formed first. The general `qmul` is used for every product, zeros
included.

**The read.** `nn = 1.0 / f64.sqrt(3.0)`. The turn after hop `t`: at `f = 9, 11`, `th = lam * C9`, `C9 = PI / 60.0`; at
`f = 10`, `th_t = lam * (C10 * tw_t)`, `C10 = PI / 72.0` (`PI` the `f64` nearest pi; each constant one `f64.div`,
evaluated once). With P-K0, `th = th * (1.0 + 1e-6)`. `(st_t, ct_t) = l1_sincos(th_t)`. On branch `sg` (`+1.0` first, then
`-1.0`): `e = (sg * st_t) * nn`, `E_t = (ct_t, -e, -e, -e)` (the read's turn `-+ th` about `n = (1, 1, 1)/sqrt 3`).

**The hop at a momentum.** For a hop `t` at momentum component `x` (the component `a_t` of the momentum the routing gives
it): `(s, c) = l1_sincos(al_t * x)`, `R_t(x) = (c, 0, 0, 0)` with `s` at component `1 + a_t`; with the link's insertion
`(1/2) e_{a_t}` on its left, `R'_t(x) = ((-0.5) * s, 0, 0, 0)` with `0.5 * c` at component `1 + a_t` (the exact
`qmul((0, (1/2) e_a), R_t)`). `F_t = qmul(E_t, R_t(x))`, `F'_t = qmul(E_t, R'_t(x))`.

**A product.** For a routing (a momentum for each hop and a set of inserted hops), the beat on branch `sg` is
`A = G_0`, then `A = qmul(A, G_t)` for `t = 1 .. 14`, with `G_t = F'_t` at an inserted hop and `F_t` otherwise, each at
its routed momentum. (Every hop's read on its left: in time order, a hop and then its read.) Its parts:
`S(A) = A0` and `N(A) = ((A1 + A2) + A3) * nn`. A product whose factors are equal in bits may be computed once and
reused; no output bit moves.

**Routings.** "Before" and "after" are in time: hops time-before hop `t` have list index above `t`.
- `W(p)`: every hop at `p`, none inserted.
- `T_t(l, p)` (one insertion at hop `t`): index `> t` at `p`; `t` at `p + 0.5 l`; index `< t` at `p + l`. Componentwise
  `p_b + (0.5 * l_b)` and `p_b + l_b`.
- `T_{t,u}(l, p)` (two insertions, `t != u`, both on axis `a`, `t` carrying `+l` and `u` carrying `-l`): let `e` be the
  time-earlier of the two (the larger index) with transfer `y_e` (`+l` if `e = t`, else `-l`) and `f` the other with
  `y_f = -y_e`. Index `> e` at `p`; `e` at `p_b + (0.5 * y_{e,b})`; `f < index < e` at `p_b + y_{e,b}`; `f` at
  `(p_b + y_{e,b}) + (0.5 * y_{f,b})`; index `< f` at `p`. (`-l` is the componentwise negation, exact.)

## 3. The functions

Sums over hops run over `t` with `a_t = a` in ascending list order, each from `+0.0`; the sum over branches takes
`sg = +1` first.

**`L(p)`, the leak (f = 9, 10).** On each branch `v = (A1, A2, A3)` of `W(p)`, `d1 = v2 - v3`, `d2 = v3 - v1`,
`d3 = v1 - v2`, `c_sg = ((d1 * d1) + (d2 * d2)) + (d3 * d3)` (`3 |n x v|^2`). `L = (c_+ + c_-) / 6.0`.
`m(p) = L(p)` at `f = 9, 10`.

**`V_X(l, p)`** on branch `sg`, `X` in `{S, N}`: `acc = +0.0`; for each hop `t` on `a`: `acc = acc + (tw_t * X(T_t(l, p)))`.

**`m1_a(l, p)`** (f = 9, 10): `acc = +0.0`; for `sg = +1, -1`, for `X = S, N`:
`acc = acc + ((X(W(p)) + X(W(p + l))) * (V_X(l, p) + V_X(-l, p + l)))`; `m1_a = 0.25 * acc`.
(`p + l` componentwise `p_b + l_b`; `V_X(-l, p + l)` takes that vector as its `p`.) At `l = 0` it is `-d_a m`.

**`m2_a(l, p)`** (f = 9, 10): on each branch and part,
- `X0 = X(W(p))`;
- `Y2 = +0.0`; for each hop `t` on `a`, for each hop `u` on `a` with `u != t`, both ascending:
  `Y2 = Y2 + ((tw_t * tw_u) * X(T_{t,u}(l, p)))`; then `w2 = +0.0`, for each hop `t` on `a`:
  `w2 = w2 + (tw_t * tw_t)`; `Y2 = Y2 + ((-0.25 * w2) * X0)` (the same hop twice);
- `P = +0.0`; for `sig = +1, -1`: `P = P + (V_X(sig l, p) * V_X(sig l, p))`, then
  `P = P + (V_X(-sig l, p + sig l) * V_X(-sig l, p + sig l))` (`sig l` and `p + sig l` componentwise);
- `acc = acc + ((X0 * Y2) + (0.25 * P))`, `acc` from `+0.0` over `sg = +1, -1` and `X = S, N`.

`m2_a = -acc`. This is the `eps^2` coefficient of `<p| m^A |p>` with each of the transfers `+-l` carrying amplitude
`eps`, which is HAND-5's normalisation: on F0 the same expansion gives HAND-5's `mlam sum tw^2 cos(tw p_a)`, the factor
is `1`, and at `l = 0`, `m2_a = d_a^2 m` (the stake's check). G-K1 reads this normalisation on the lattice.

**Form 11.** With `L` the form-9 leak at the same `lam` and P-K0 bit, and `lnq` below:
- `m = L * psi1(-L)` if `L <= 0.5`, else `m = -lnq(1.0 - L)`.
- With `a = L(p)`, `b = L(p + l)`, `g1(a, b)`: `u = (a - b) / (1.0 - a)`; if `|u| < 0.5`, `psi1(u) / (1.0 - a)`;
  else `(lnq(1.0 - a) - lnq(1.0 - b)) / (b - a)`. `g2(a, b)`: if `|u| < 0.5`, `psi2(u) / ((1.0 - a) * (1.0 - a))`; else
  `(g1(a, b) - (1.0 / (1.0 - a))) / (b - a)`.
- `m1_a^11(l, p) = g1(L(p), L(p + l)) * m1_a^9(l, p)`.
- `m2_a^11(l, p) = (1.0 / (1.0 - L(p))) * m2_a^9(l, p)`, then for `sig = +1, -1`:
  `acc = acc + (g2(L(p), L(p + sig l)) * (m1_a^9(-sig l, p + sig l) * m1_a^9(sig l, p)))`. These are
  `g'(L_p) m2 + sum_+- g[L_p, L_p, L_{p+-l}] m1 m1` for `g(x) = -ln(1 - x)`, as F3's are for `1 - e^{-x}`.
- `psi1`, `psi2` are `SPEC_HAND8_MASS.md` section 3's. `lnq(x)` for normal `x > 0`: `bits = i64.reinterpret(x)`,
  `e = ((bits >> 52) & 0x7ff) - 1023`, `y = f64.reinterpret((bits & 0x000fffffffffffff) | 0x3ff0000000000000)`
  (`y in [1, 2)`); if `y > SQ2` (`SQ2 = f64.sqrt(2.0)`): `y = 0.5 * y`, `e = e + 1`; `lnq = (f64(e) * LN2) + ln_k(y)`,
  `LN2` the `f64` nearest `ln 2` (`0x3FE62E42FEFA39EF`), `ln_k` HAND-8's.

**Plants of the instruments.** P-W2 (light plants bit `0x01`) zeroes `m1_a` and `m2_a` as on F0; P-W5 does not act on
the forms, as on F3 and F5.

**Where they enter.** Unchanged from `SPEC_HAND8_MASS.md` section 3: light's `E2(p) = fder(m(p)) . sc4((m2_a(q_g, p), 0))`
with the `l` of `m2_a` that pair's `qs[g]` (the first, `qs[0]`, as HAND-8's referee calls it), the electron's
`E2 = ed2'(mp) * m2_a(l, p)`.

## 4. Gates and plants of this contract

- **G-K0** (the stake's): at `f = 9, 10, 11`, `m`, `m1_a`, `m2_a` and the point's output from each kernel equal the
  referee's in every bit at HAND-6's 1,400 modes, G-Z1's 200 ball modes and HAND-5's 1,000 loop points; at `f = 0, 3, 5`
  every output equals HAND-8's fork in every bit. The device layout equals the WebAssembly kernel in every bit on the
  same set.
- **P-K0** (bit `0x100` on `9`, `10`, `11`, set in the kernel alone for the gate): the read's turn scaled by
  `1 + 1e-6`. G-K0 must fail (bits differ).
- The referee's own switches for the stake's other plants (never in a kernel): P-K1a (`m1_a` from the one-sided routing,
  `0.5 * sum (X(W(p)) + X(W(p + l))) V_X(l, p)`), P-K1b (the cross terms `Y2`'s pair sum dropped), P-K2 (the read's axis
  `(1, 1, 0)/sqrt 2`: `E_t = (ct, -e', -e', 0)`, `e' = (sg * st) / f64.sqrt(2.0)`, `N` and `L` on that axis), P-K3 (the
  frames in time positions 1 and 2 swapped), P-K4 (the read `pi/12` after the fifth hop of each frame in time and none
  between), P-K5 (the form set to F3).

## 5. Order of work

1. This contract, alone.
2. `holon_kernel_ref::kept9` (the bit referee) and `holon_unify::kept9` (any scalar), the selector in `hand5`, `h5e`,
   `hand6`, `hand6_jet`; G-K1, G-K2, G-K3, G-K4, G-K5 on the referee.
3. The kernel forks, light and electron, and light's device layout; G-K0 and P-K0.
4. The survey on `f = 9` in an amendment of the stake, alone, before any carrier integral.

misfits: M-PLANT-OBS (P-K0 moves the mass at every mode with `L != 0` through the read's turn), M-REFEREE-FIT-FORM (the
referee is written from section 3, not from the kernel)

witness: `CIRISHolon.ReadStack.kept_three_thirds`, `CIRISHolon.KeptLeak.leak_drops_P`, `CIRISHolon.LinkRead.turnOp_dress`
