# SPEC_PARTNER_LOOP: the contract of the tier PL (PARTNER-READ-1's partner self-energy)

Stake: `conformance/unify/PARTNER_READ1_STAKE.md` (frozen `c1b25b6a`). Ordered by the lead, 2026-12-14 ("build it and make
the read"). Committed alone, before any kernel text, referee or host. Processor only.

## What the tier computes

The scalar partner's one-loop self-energy at `(z, p) = (1, 0)`, per `e^2`, integrated over the photino's zone:

`delta(lambda) = NORM * integral d^3 l  [ Pi_loop(1, 0; l) + Pi_contact(0; l) ]`, `NORM = 1 / (8 pi^3)`,

with the word's line on the four-band carrier at strength `lambda` and LORENTZ2's photino. Pieces, every one from the
record:

- The word's line at momentum `k = -l` (`p = 0`): the carrier `W(k) = E diag(U(k), U(k)^dagger) E`, `E = mix(K_b / 2)`,
  `K_b = 1 - prod_s (1 - lambda p_s(k))` over the beat's fifteen hops (`COMPOUND_KEEP_NOTE.md`, "The regime";
  `CompoundKeep.lean`). In closed form `W = cos Phi - i sin Phi N`, `cos Phi = s cos K_b`, `N = (s sin K_b tau_x + (v.sigma)
  tau_z) / sin Phi`, `N^2 = 1`; band projectors `P_pm = (1 pm N)/2` on `e^{-+ i Phi}`. The partner couples to the word's
  thing block (block 1, LORENTZ2's two-component electron): its band blocks are `[P_pm]_11 = (1 pm a.sigma)/2`,
  `a = v / sin Phi` (at `lambda = 0`, `a = v/|v|`, LORENTZ2's projectors).
- The photino: `W_l = U(l/2)^2`, eigenphase `w`, weight `Z(l) = cos(w/2)` (`lorentz2::photino_vs`, `photon_z`), its
  band projectors under the vertex's `eps` contraction `eps P^T eps^T = (1 -+ m.sigma)/2`, `m` its unit axis.
- The vertex: LORENTZ2's after-frame Yukawa vertex, strength `sqrt 2 e` (`coupling2 = 2`), and the contact of
  `-(1/2) H_Y^2`.
- LORENTZ2's frame-frequency rule at `z = 1` (the rule its T2 rests on, `lorentz2::pole_coeffs`, inside closing): a
  time-ordered pair with total phase `theta = Phi + w` enters as `w_p / (e^{i theta} - 1)` (both lines forward,
  particles) and `w_h / (e^{-i theta} - 1)` (both backward, holes); the contact enters as the equal-time term with
  weight `w_p`. Here `w_p = tr([P_+]_11 eps P_u^T eps^T)`, `w_h = tr([P_-]_11 eps P_l^T eps^T)`, times
  `-coupling2 Z(l) / (2 sin Phi)` (the scalar's normalisation from LORENTZ2's identity).

## What algebra already fixes (stated before any code)

`lean/CIRISHolon/PartnerLoop.lean` (zero errors; the planted `-2` refused): `pair_sum`
(`1/(e^{i theta} - 1) + 1/(e^{-i theta} - 1) = -1`), `weights_equal` (`w_p = w_h` for every `a`, `m`, so at every
strength of the read on the four-band carrier), `partner_loop_zero`. Under the rule above the integrand is zero
pointwise wherever `theta` is off `2 pi Z`: the tier's `delta(lambda)` is zero to rounding at every `lambda`, D-ZERO, and
G-NODE holds at every `lambda`, not only at `0`. The tier computes the integrand anyway, as ordered; the read then
measures the rounding floor of an identity.

## Kernel text (hand-written WebAssembly, page layout)

Forked onto pages of its own from the latest certified tier holding the four-band carrier (LANDSCAPE,
`engine/kernel/kernel_landscape.wasm`, its gap function's carrier algebra); every certified function body byte-equal
inside the fork. New functions:

- `pl_kb(kx, ky, kz, lambda) -> f64`: the compounded leak over the fifteen hops (the referee's `SUBS`).
- `pl_photino(lx, ly, lz) -> (w, m, Z)`.
- `pl_integrand(lx, ly, lz, lambda) -> (re, im)`: `Pi_loop + Pi_contact` at one `l`, the loop and contact parts also
  written to a scratch page.
- `pl_quad(lambda, tol) -> (re, im, boxes)`: adaptive 4-point Gauss-Legendre on boxes of `[-pi, pi]^3`, depth at most
  12, LORENTZ2's rule, at the tolerances `1e-4, 2e-5, 5e-6, 1e-6` per `e^2`.

## Referee

`holon-unify/src/partner_loop.rs`, extending `lorentz2.rs` with the same integrand and quadrature; bit for bit with the
kernel on raw f64 hex dumps at every quadrature node of the coarsest tolerance (G-BIT).

## Host

`engine/kernel/partner_loop.mjs`: loads the fork, runs the gates of the stake (G-NODE, G-CARRIER, G-BIT, G-CONV) with
their plants, then line D at `lambda = 1`, with `0.9457` and `0.6` beside; prints the dimensionless shift and, marked as
under the ruling not given, `sqrt(delta e^2) E_cell` in GeV.

## Build order (each stage committed before the next)

1. This page (alone). 2. `PartnerLoop.lean`. 3. The referee `partner_loop.rs` and its tests. 4. The fork and its pin
digests. 5. The host. 6. Gates and plants. 7. The read twice. 8. Results.
