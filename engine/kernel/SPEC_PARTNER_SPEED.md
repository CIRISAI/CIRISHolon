# SPEC_PARTNER_SPEED: the contract of tier PS (PARTNER-SPEED-1's lines E and L)

Stake `conformance/unify/PARTNER_SPEED1_STAKE.md`, frozen at `b7dc0d4c`; amendment 1 (`c6cc91b5`, beside lines).
Committed alone, before any kernel text, referee or host.

## 0. What the tier computes

- **Line E (processor).** The electron's photino-selectron self-energy on HAND-8's F3 carrier at `lambda = 1`, read by
  Route R on region F: `delta_f^Y = -[(2 pi)^-3 PV int_F g^Y + C_0^Y / (16 pi^2)]`, `C_0^Y = -2/3` at the readout
  `(kappa, xi, p) = (3, 1.8, 0.8) mu`, with HAND-5's projector `Q`; the axis mean and the three axes; the beside lines of
  amendment 1 (factors `1, 3, 9` against `27`).
- **Line L (card, after HAND-8's chain and on the lead's word).** The selectrons' share of light's static response on F3,
  HAND-6's `S` form on HAND8_AMEND2's layout, `C_O^sel = +1/(40 pi^2)`.

## 1. Line E's integrand (the stake's "The partners", the electron's loop)

The external line is the word on the four-band carrier (`h5e`'s chains, `E = mix(m/2)` outside both blocks, the thing's
frames `B0 B1 B2` in list order, the mirror's in reverse). Internal lines: the photino at `l` in F (a two-component frame
walker, phase `w_B/3` a frame on the axis of `U_beat(l/2)`, `Z = cos(w_B/6)`; its band projectors under `eps`), and the two
selectrons at `p - l` (one per block, phase `Phi(p - l)` a beat with `cos Phi = s cos K_b`, counted in frames:
`1/(2 sin(Phi/3))`, phase `Phi/3` a frame). The Yukawa vertex `sqrt 2 e sum_b phi_b* lambda^T eps psi_b` acts after each
frame's step inside each block: at frame `r` the block's earlier frames are its prefix and its later frames its suffix
(`h5e::chains`' `pre`, `suf` at the line's momenta), the out-vertex carries the photino's frame step; three contacts
`-(1/2) H_Y^2` a beat. The frame-frequency sum is LORENTZ2's rule (`lorentz2::pole_coeffs`, inside closing) with the
beat's three frames as in `h5e::sigma` (the wrapped pairs of RESIDUE3 Step 2). The readout: `out0 = (1/2) tr[Sigma(Z) -
Sigma(1)]/(Z - 1)` projected by `Q`, `out_Bj` from the `p`-difference on the selectron's line, `g^Y = out0 - out_Bj`.

## 2. Kernel text and referee

- **Kernel:** a fork of the F3 electron tier, `kernel_h8e2.wasm` (`2e0149ed`, `build_h5e.sh` at `1b2a7f68`, branch
  `unify/lambda-star`), onto pages of its own; every certified function body byte-equal; a new fragment
  `f9_ps_yukawa.wat` with the photino, the selectrons' propagators counted in frames, the per-frame Yukawa vertices with
  their prefixes and suffixes, the contacts, and the Route R point `ps_point(l)`. The alternative base is `kernel_pread`
  (SPEC_PARTNER_READ1, `e90399c0`), which carries `W`, the spin trace and the partner eigenvalues; the build takes the one
  whose certified digests are on main at build time and names it.
- **Referee:** `holon_kernel_ref::ps` extending `holon_kernel_ref::h5e` (with `set_form`, `dc1599fc`), bit for bit on raw
  f64 dumps (G-BIT), the kernel's transcendentals (`loop1::sincos`, `beat2::asin_k`, `atan2_k`).
- **Split arm (G-SPLIT):** the referee's `ps::split_sigma`, the photino `U_split(l/2)^2` with `Z = cos(omega_g/2)`, the
  single frame, the whole zone, LORENTZ2's mu-ladder and four-term fit, against `0.0885434` within `2.5e-5`.

## 3. Hosts and order

`engine/kernel/ps_gates.mjs` (G-T2, G-S2, G-LOCAL with P-LOCAL and P-LOCAL9, G-IR with P3 and P5, G-RES, G-BIT),
`engine/kernel/ps_read.mjs` (Route R levels 3 and 4 on F, `60,450,624` and `95,551,488` points; the processor rate
measured first and the wall time printed before the read; two threads; through the scheduler; the read made twice and
the bytes compared). Order: this page; the referee and its tests; the fork and its pins; the hosts; gates and plants; the
read twice; the results.

## 4. Line D's inputs from HAND-8

`d_H8` and its errors from HAND-8's F3 records on `unify/lambda-star` (`conformance/unify/hand8_runs/`, the F3 light and
electron read files and the outcome line the HAND-8 results note names), and HAND-8's chain log
`/home/emoore/CIRISHolon/.claude/wt-h6run/engine/kernel/build/read/hand8_chain.log` for "the chain's last stage done".
Line L starts only after that line, under `/home/emoore/CIRISHolon/.claude/gpu.lock`, in its own process group, at or
below 75 C, stopping at 83 C, killed at 85 C, with a sleep inhibitor held.
