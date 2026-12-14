# The kernel, HAND-8: the form selector on the mass. The contract the forks are written against

Committed alone, before any code. Stake: `conformance/unify/HAND8_STAKE.md` (frozen at 1f8173c6) with amendment 1. It
changes three functions of each certified HAND-5 instrument, the mass `m`, its first link vertex `m1_a` and its second
`m2_a`, behind a form selector `f`; nothing else in any certified kernel changes. Names, offsets, plant bits and the
operation order here are binding: the gates compare bits.

## 0. What changes, and where

| side | contract | code | referee |
|---|---|---|---|
| light | `SPEC_HAND5.md` section 3.3 (and its amendments) | `kernel_h5.wasm` (`3cb5be4c`), its mass functions; the register layout `0d99acd9` by its translator | `holon_kernel_ref::hand5`, `struct Mass` (`m`, `m1`, `m2`) |
| electron | `SPEC_HAND5_ELECTRON.md` section 2, "The mass", and section 3.4 item 3 | `kernel_h5e.wasm`, `f0_h5e.wat` (`$e_mlam` and the three mass functions) | `holon_kernel_ref::h5e` (`m`, `m1`, `m2`) |
| survey | `HAND6_STAKE.md` G-Z0, G-Z8 | none | `holon_unify::hand6` (the band structure, the strips, the ridge bounds) |

Each fork takes the latest certified kernel of its side onto pages of its own and joins by digest.

## 1. The selector and the strength

`f ∈ {0, 3, 5}`: `0` F0 (HAND-5's mass, `m = (lam / 3) G`), `3` F3 (`μ = K_b`), `5` F5 (`Γ = -ln (1 - K_b)`). Any other
value is refused (the call adds 1 to `refusals`, returns `0`, changes nothing). The strength multiplies the form:
`m = lam * F (p)`, `m1_a = lam * F1_a`, `m2_a = lam * F2_a`, with `F` the form's mass at strength one.

- **Light** (`SPEC_HAND5.md` section 2): `form` is an `i32` at input offset `0x40` of `H5_IN`. Plant bit 6 (`0x40`) is
  P-M0 (section 4); bits 7 to 31 must be `0`. The bits `0x10` and `0x20` keep the meaning HAND-6 gives them.
- **Electron** (`SPEC_HAND5_ELECTRON.md` section 5): `form` is an `i32` at `0x014` of page 501.
  `h5e_form(f i32) -> i32` sets it with the refusal above. Plant bit 8 (`0x100`) is P-M0, and `h5e_set` accepts
  `(plants & ~0x1ff) == 0`.
- `h5e_init()` and the light kernel's zeroing set `form = 0`.

## 2. The functions, at `f = 0`

They are HAND-5's exactly, `m2_a` now taking the link momentum `l` as an argument it does not read:
`m (p) = mlam * G (p)`; `m1_a (qq, p) = (-mlam) * acc`, `acc = acc + (tw * sn)`, `(sn, _) = l1_sincos (tw * (p_a + (0.5 * qq_a)))`;
`m2_a (l, p) = mlam * acc`, `acc = acc + ((tw * tw) * cs)`, `(_, cs) = l1_sincos (tw * p_a)`; `mlam = lam / 3.0`, sums from
`+0.0` over the hops `t` with `a_t = a` in list order, `tw = 2.0 * al_t`. With `f = 0` every output bit equals the
certified kernel's on its pins (gate G-M0's clause (iii)).

## 3. The functions, at `f = 3` and `f = 5`

Per hop `t` (list order, `t = 0 .. 14`), with `(sn_t, cs_t) = l1_sincos (tw_t * p_{a_t})`:
`r_t (p) = (2.0 + cs_t) / 3.0`, the hop's keep.

**Transcendentals.** No new instruction; two series, each summed by Horner from its top term in the order written:

- `atl (z) = Σ_{i=0}^{27} z^{2i} / (2i + 1)` for `|z| <= 0.5`: `y = z * z`; `acc = 1.0 / 55.0`; for `i = 26 .. 0`:
  `acc = (acc * y) + (1.0 / (2i + 1))` (the reciprocals as `f64.div 1.0 (2i+1)` constants, evaluated once). Then
  `ln_k (x) = (2.0 * z) * atl (z)` with `z = (x - 1.0) / (x + 1.0)`, for `x ∈ [1/3, 3]` (so `|z| <= 0.5`; truncation
  `0.25^28 / 57 < 1.3e-19`).
- `psi1 (u) = ln (1 + u) / u = (2.0 / (2.0 + u)) * atl (u / (2.0 + u))` for `u ∈ [-2/3, 2]`.
- `psi2 (u) = (u - ln (1 + u)) / u^2`: if `|u| < 1e-2`, `1/2 - u/3 + u^2/4 - u^3/5 + u^4/6 - u^5/7 + u^6/8` by Horner from
  `u^6`; else `(1.0 - psi1 (u)) / u`.
- `ph1 (z) = (e^z - 1) / z` and `ph2 (z) = (e^z - 1 - z) / z^2` for real `z`, evaluated from a given `e^z`: if `|z| < 1e-3`,
  `ph1 = 1 + z/2 + z^2/6 + z^3/24 + z^4/120`; else `(ez - 1.0) / z`. If `|z| < 1e-2`,
  `ph2 = 1/2 + z/6 + z^2/24 + z^3/120 + z^4/720`; else `((ez - 1.0) - z) / (z * z)`. (The thresholds and term counts are
  HAND-5's `phi1`, `phi2`.)

**F5** (`Γ`):
- `F (p) = Σ_t (-ln_k (r_t (p)))`, from `+0.0` in list order.
- `F1_a (l, p) = Σ_{t: a_t = a} (-(tw * sc) / (2.0 + cs_t)) * psi1 (u_t)` with `c = p_a + (0.5 * l_a)`,
  `(sc, _) = l1_sincos (tw * c)`, `(sh, _) = l1_sincos (tw * (0.5 * l_a))`, `D = (2.0 / tw) * sh`,
  `u_t = -((tw * D) * sc) / (2.0 + cs_t)`. This is `-[g_t (p_a + l_a) - g_t (p_a)] / Δ_t (l)`, `g_t = -ln r_t`, without
  a division by `Δ`; at `l_a = 0` it is `-g_t' (p_a)`.
- `F2_a (l, p) = Σ_{t: a_t = a} [ (tw^2 * cs_t) / (2.0 + cs_t) + (vp^2 * psi2 (up)) + (vm^2 * psi2 (um)) ]`, with
  `(sp, _) = l1_sincos (tw * (p_a + (0.5 * l_a)))`, `(sm, _) = l1_sincos (tw * (p_a - (0.5 * l_a)))`,
  `vp = -(tw * sp) / (2.0 + cs_t)`, `vm = (tw * sm) / (2.0 + cs_t)`, `up = D * vp`, `um = D * vm`. This is
  `[g_t (p + l) + g_t (p - l) - 2 g_t (p)] / Δ_t (l)^2`; at `l_a = 0` it is `g_t'' (p_a) = tw^2 (2 cs + 1) / (2 + cs)^2`.

**F3** (`K_b = 1 - exp (-Γ)`, with `P (p) = Π_t r_t (p)`, the product from `1.0` in list order, `Γ (p) = F5's F (p)`):
- `F (p) = 1.0 - P (p)`.
- `F1_a (l, p) = (P (p) * ph1 (-dG)) * F1_a^{F5} (l, p)`, with `dG = Γ (p + l) - Γ (p)` and `e^{-dG}` taken as
  `P (p + l) / P (p)`.
- `F2_a (l, p) = P (p) * F2_a^{F5} (l, p) + Σ_{sg ∈ [+1, -1]} (-(P (p) * ph2 (-dGs))) * (F1_a^{F5} (-qs, p + qs) * F1_a^{F5} (qs, p))`,
  `qs = sg l`, `dGs = Γ (p + qs) - Γ (p)`, `e^{-dGs} = P (p + qs) / P (p)`, the `sg = +1` term added first. These are
  `f' (Γ_p) m2 + Σ_± f[Γ_p, Γ_p, Γ_{p±l}] m1 m1` with `f (x) = 1 - e^{-x}`: `f[a, b] = e^{-a} ph1 (-(b - a))`,
  `f[a, a, b] = -e^{-a} ph2 (-(b - a))`.

**Where they enter.** Light: `SPEC_HAND5.md` section 3.4, `E2(p) = fder (m (p)) . sc4 ((m2_a (q_g, p), 0))`, the `l`
of `m2_a` being that pair's `qs [g]` (the two give the same value). Electron: section 3.4 item 3,
`E2 = ed2' (mp) * m2_a (l, p)`. Everything else is unchanged.

## 4. Gates and plants of this contract

- **G-M0, bit for bit.** (i) At `f = 3` and `f = 5`, `lam ∈ {0, 0.25, 1}`, at the pinned set (HAND-6's 1,400 fixed modes
  with the twelve combinations for light; 256 points of L2's set inside `F` and 1,000 loop points for the electron),
  `m`, `m1_a`, `m2_a` and the point's output from the kernel equal the referee's in every bit. (ii) The device layout
  equals the WebAssembly kernel in every bit on the same set. (iii) At `f = 0` every output equals the certified kernel's
  pins byte for byte (`pins_hand5`, `pins_h5e.json`, HAND-6's `READ_L1` pinned points), so `f = 0` reproduces HAND-5
  and HAND-6.
- **P-M0** (light bit `0x40`, electron bit `0x100`): the form's argument scaled by `1 + 1e-6`: every `l1_sincos (tw * x)`
  inside sections 3's F3 and F5 functions takes `(tw * x) * (1.0 + 1e-6)`. G-M0 (i) must fail (bits differ; the mass
  moves by about `2.4e-6` at `(2π/3) e_a` on F5).
- **G-M1 and G-M2** of the stake (the referee against the hops on a lattice; the node masses) are the referee's gates and
  run on the referee alone, with P-M1 to P-M4 as the stake gives them.

## 5. Order of work

1. This contract, alone.
2. The referees' selector (`holon_kernel_ref::hand5`, `holon_kernel_ref::h5e`, `holon_unify::hand6`), with G-M1, G-M2
   and the surveys of F3 and F5 (stake section 3), on the CPU.
3. The surveys' numbers in an amendment, alone.
4. The kernel forks and their device layouts against this contract, G-M0 and P-M0 green, by the instruments' owners.
