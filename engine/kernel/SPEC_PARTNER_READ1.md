# The kernel, PARTNER-READ-1: the word's and the partner's half-gaps on the read's carrier. The contract the fragment is written against

Written and committed alone before any code of this tier exists. Stake: `conformance/unify/PARTNER_READ1_TREE_STAKE.md`
(frozen 2026-12-14, ddf70773), with its review `conformance/unify/partner_read1_tree_prefreeze/REVIEW.md`. `SPEC_L2.md`,
`SPEC_HAND5.md`, `SPEC_HAND5_ELECTRON.md` and their amendments stay in force; nothing in any certified kernel changes.
Names, offsets, plant bits and operation order here are binding: the gates compare bits.

## 0. What is computed

At a point `k` and a strength `lambda`, on HAND-7's carrier with the compounded keep (`COMPOUND_KEEP_NOTE.md`):

1. `K_b = 1 - prod_{t=0..14} r_t`, `r_t = 1 - lambda ((1 - cos(2 alpha_t k_{a_t})) / 3)`, the product taken in `t` order.
2. `U(k)`: P's walk, `$e_walk` of `f0_h5e.wat` unchanged (fifteen hops, `d = d . hop_t`, `$l1_sincos`, `$l1_mmul`).
3. `e = cos(K_b/2) - i sin(K_b/2) tau_x` (`$l1_sincos(0.5 K_b)`), `E = kron(e, 1)`, `D = bdiag(U, U^dagger)`,
   `W = (E . D) . E` with `mul4` (index `2 b + s`, `SPEC_HAND5.md` section 1).
4. `H = 0.5 (W + W^dagger)`, entry by entry: `H_ij = 0.5 (W_ij + conj W_ji)`.
5. The four eigenvalues `h_n` of `H` by the Jacobi of section 2, with the count of sweeps that rotated.
6. `cosPhi = max_n |h_n|` (in `n` order, `max` as `SPEC_L2.md` section 1).
7. `T_{b b'} = W_{2b, 2b'} + W_{2b+1, 2b'+1}` (spin index summed in order `s = 0, 1`); `K_W = 0.5 (T + T^dagger)`;
   with `a = Re K_00`, `d = Re K_11`, `b = K_01`: `m = 0.5 (a + d)`, `q = 0.5 (a - d)`,
   `r = sqrt(q q + (Re b Re b + Im b Im b))`, `kappa_1 = m + r`, `kappa_2 = m - r`.
8. `cosPhiPhi = 0.5 max(|kappa_1|, |kappa_2|)`. If `cosPhiPhi > 1 + 2^-40` the point is a refusal (counted; the
   outputs are still written).
9. `R = (1 - cosPhiPhi) / (1 - cosPhi)`.

## 1. The fork, the regime, the pages

**The fork.** `engine/kernel/kernel_pread.wasm`, built by `engine/kernel/build_pread.sh`: `build_h5e.sh`'s fragment
set at commit 1b2a7f68 on `hand1/h5-electron` (whose output is `kernel_h8e2.wasm`, digest 2e0149ed), with
`h5e/00_memory.wat` carrying the memory line `(memory (export "memory") 503 503)` and one global `$HEADPR =
0x1F60000`, plus this tier's fragment `h5e/g0_pread.wat`. The tier takes page 502 and reads and writes only page 502;
it calls `$e_walk`, `$e_hop`, `$e_v`, `$e_ax`, `$e_al` (pure on their arguments and page 501's `$E_ID`, `$E_SG`, `$E_HX`,
`$E_TA` to `$E_TC`, which `pread_init` fills by `$e_consts`), L1's `$l1_sincos`, `$l1_mmul`, `$l1_mcopy`, `$l1_mcs`,
`$l1_madd`. `pins_h5e.json` and `pins_h8e.json` stay byte-identical on the fork (gate PR-G0).

**Regime.** As `SPEC_L2.md` section 1: `f64`, `i32` core instructions, no imports, no `memory.grow`, no SIMD, no bulk
memory, no fused multiply-add. Complex arithmetic as `lorentz.rs` (`C::mul (a c - b d, a d + b c)`, each product
formed first). Transcendentals: `$l1_sincos` (`|x| < 64`); `sqrt` is `f64.sqrt`; `abs` is `f64.abs`. There is no
`hypot`: wherever `hand5::herm_eig` calls `hypot(x, y)` the tier and its referee form `sqrt(x x + y y)`.

**Page 502** (`$PR = 0x1F60000`): header `plants i32 +0`, `refusals i32 +4`, `lam f64 +8`, `last_rc i32 +16`; outputs
at `+0x100`, eight `f64`: `K_b`, `cosPhi`, `kappa_1`, `kappa_2`, `cosPhiPhi`, `R`, `sweeps`, `refused` (0 or 1); `h_n`
at `+0x140` (4 `f64`); work matrices from `+0x1000` (4 by 4 at 256 bytes: `E`, `D`, `ED`, `W`, `H`, `A`, `J`, `JA`;
2 by 2 at 64 bytes: `U`, `Ud`).

## 2. The Jacobi

`hand5::herm_eig` with eigenvectors not kept, op for op, `hypot` as section 1: at most 60 outer iterations; each
starts with `scale = max(1e-300, max_i |Re A_ii|)` (in `i` order) and leaves if no `|A_pq| > 1e-18 scale` for
`p < q`; otherwise for `p = 0..3`, `q = p+1..3`, skipping `r = |A_pq| <= 1e-18 scale`: `eith = A_pq / r` (each part
times `1 / r`), `tau = (Re A_qq - Re A_pp) / (2 r)`, `t = 1 / (tau + sqrt(1 + tau tau))` for `tau >= 0` else
`-1 / (-tau + sqrt(1 + tau tau))`, `c = 1 / sqrt(1 + t t)`, `s = t c`, `J` the identity with `J_pp = c`, `J_pq = s`,
`J_qp = -s conj(eith)`, `J_qq = c conj(eith)`, `A = (J^dagger . A) . J` by `mul4`. `sweeps` counts the outer
iterations that rotated at least once. Plant bit `0x02` sets the threshold factor `1e-18` to `0`.

## 3. Exports

- `pread_init()`: zero page 502's header, `$e_consts`.
- `pread_set(lam f64, plants i32) -> i32`: refuses (`0`, refusal counted) unless `0 <= lam <= 1` and
  `plants & ~0x1f == 0`.
- `pread_point(k0 f64, k1 f64, k2 f64) -> i32`: refuses unless each `|k_a| < 4`; computes section 0 into the outputs;
  returns 1.
- `pread_refusals() -> i32`.

**Plant bits** (stake section 4): `0x01` P-REC, the keep of step 1 at `lambda = 0.99` (the rest at `lam`); `0x02`
P-SWEEP, section 2; `0x04` P-FREE, step 7 with `T_{b b'} = W_{2b, 2b'}` alone; `0x08` P-UNREAD, steps 3 and 7 with
`T` formed from a second `W` built at `K_b = 0` (step 6 unchanged); `0x10` P-REF, `kappa_1` times 2 at the point
`(pi/3, 0, 0)` only (bitwise compare of the arguments with `pi/3 = 1.0471975511965976`). P-BIT (the last bit of the
referee's `R` at `(pi/3, 0, 0)`) and P-WORD (`lam = 0.8`) are the host's.

## 4. The referee

`engine/crates/holon-kernel-ref/src/pread.rs`, where the tiers' bit referees live (`h5e.rs`, `mass8.rs`): sections 0
to 3, the same operations in the same order, `l1_sincos`'s twin, the plant bits. (The stake's section 3 places the
referee "in `engine/crates/holon-unify`"; the bit referee sits beside the other tiers' in `holon-kernel-ref`, and the
record's chain for G-REC is `holon-unify`'s `hand5e::once_w`, `kb_gamma` and `half_gap4` on `hand1/h5-electron`,
platform trigonometry. No line of the stake changes.)

## 5. The hosts and the gates, in order

All on the processor, through the scheduler at `--peak 0.5`; the stake's points in its order (section 2: the grid
`i_0`-major, then `i_1`, then `i_2`, `|k| < 0.15` left out; then `hand5::nodes()` skipping index 0).

- PR-G0. The fork's pins: `gate_h5e.mjs` and `gate_h8e.mjs` on `kernel_pread.wasm`, byte for byte.
- `engine/kernel/gate_pread.mjs`: G-BIT (all 64,027 points at `lam = 1`, the eight outputs as `u64` bits against
  the referee's dump `pread_ref`), G-SWEEP, G-REF, G-WORD, G-FREE (`lam = 0`), each with its plant; writes
  `conformance/unify/partner_read1_runs/GATES.txt` ending `GATES: PASS` or `GATES: FAIL`.
- `holon-unify` example `pread_rec`: G-REC, the record's `cos(half_gap4(once_w(kb_gamma(1, k).0, k)))` at the 35
  nodes and the first 2,000 grid points against the tier's `cosPhi`, and with P-REC.
- `engine/kernel/read_pread.mjs`, only after `GATES: PASS` and G-REC: the line, `R_med` (median of the 63,992 grid
  values; even count, the mean of the two middle values), `min R`, `max R`, `max |R - 1|`, the 35 nodes each, the
  fraction outside `1e-8`, the branch by the stake's section 6 as a condition on the printed numbers; writes
  `conformance/unify/partner_read1_runs/READ.txt` ending `READ: DONE <branch>`.

No speed gate (holds lifted 2026-12-07: performance targets set aside).

## 6. What the tier needs, as a list

1. `h5e/g0_pread.wat` (sections 0, 2, 3) and the one-line memory change with `$HEADPR` in `h5e/00_memory.wat`.
2. `build_pread.sh` (the `build_h5e.sh` pattern, output `kernel_pread.wasm`, digest printed).
3. `holon-kernel-ref/src/pread.rs` and its example `pread_ref` (bit dump of the eight outputs per point).
4. `holon-unify/examples/pread_rec.rs` (G-REC).
5. `gate_pread.mjs`, `read_pread.mjs`.
6. The branch carries `hand1/h5-electron`'s kernel and referee files (the fork's base) or is cut from it; the tier
   joins the others later by digest.
