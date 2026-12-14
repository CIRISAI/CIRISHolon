# SPEC_HAND5_ELECTRON, amendment 1: the review's fixes

Committed alone with `SPEC_HAND5_ELECTRON_REVIEW.md`, before any pin is written and before any gate is run. The
contract (acdf883a) stands in every line this file does not replace.

**What existed when this was written** (banked at 10bdcff7): the instrument `holon_unify::hand5e` and its checks
`examples/hand5e_checks.rs`, the bit referee `holon_kernel_ref::h5e`, the pin writer `examples/pin_h5e.rs`, the fragment
`h5e/f0_h5e.wat` (built once, `kernel_h5e.wasm` `f7c744b8...`), `gate_h5e.mjs`. None of the Rust had been compiled; no pin,
gate or integral had been run. One scratch read was taken: `h5e_point` at `lam = 0` against L2's `l2_point` at four
points (13 printed digits equal), and at `lam = 0.25, 1` at the same four points. The code stays and is brought to this
amendment.

## 1. The fork (F4, B2)

L2's fragments are those of `hand1/kernel-lane` at `f6db69109d74ef72676d3366c9d16ff2b43f63fb`: `c0_beat2.wat` sha256
`2889e6857815bf1359fa13c507942cc9fe6033177458fe49bd43bb03172954e4`, `c1_table_l2.wat`
`95eb28cd4da61436b24c97be74356ac8a5a4960dfd4d5be7ef0d82cf864dec0c`; the referee `beat2.rs` from the same commit,
`e89e29c5392c3543ff26f19f009e87c5e0ecf58ea493fe3bc6250e2079188170`. Outside itself L2 calls only `$l1_*` (`b0_loop1.wat`),
`$atan` (`30_coarse.wat`) and `$a_exp` (`97_atom4.wat`, table `98_table4.wat`); those four files are byte-identical on
the two branches, and `d0_hand1.wat` (which differs) is called by nothing of L2's. G1(c) therefore reads L2's pins on the
fork against L2's own definition.

Section 3.5's coefficients are computed by the tier's own copies `$e_cpart`, `$e_chole`: `$b2_cpart`, `$b2_chole` with
`N` bound to `3.0` (`(f64.const 3.0)` for `(call $b2_N)`, `(f64.const -3.0)` for its negation). `h5e_sigma` and
`h5e_point` read nothing of L2's header. `h5e_dir` keeps its refusal unless the header holds `P`.

## 2. H5E-G6 (B1)

With `A = tau_x tau_z`: for the scalar, `V(q; k)^dagger = -A V(-q; k + q) A^-1`; for each link, `V(q; k)^dagger =
+A V(-q; k + q) A^-1`. Each within `1e-12` at the 1,000 points of `points_gw8.txt`, `q = 0.05 e_j`, `lam = 1`.
**Plant P-W8** (the instrument's mirror phase taken as the adjoint, `e^{+i phi}`) must turn the scalar's line red
(above `1e-3`).

## 3. H5E-G2, the reduction at `lambda = 0` (F1, F3)

- **(a) the thing block.** At the 20 points of `points_gw1.txt` (as `l`) and 256 points inside `F`, each at `p = 0` and
  `Z = 1 +- 1e-3`, and at `Z = 1`, `p = 1e-3 e_j`: the thing block of the instrument's `Sigma^W(Z, p; l)` against
  `sigma_total_band(beat_list(), Z, p, l)` within `1e-12 max(1, |value|)`; and `g_j` against Route R's `g_all` within
  `1e-12 (SA / hz + SB_j / (3 hp))`.
- **(b) the mirror block.** At the same points: the mirror block of `Sigma^W(Z, p; l)` against
  `sigma_total_band(beat_rev_list(), Z, -p, -l)` within `1e-12 max(1, |value|)` (`ML` is `beat_rev_list()` at `-k`
  entry by entry, and the two lists give photon W the same `w_B`). It is the check of the mirror block and of the mirror
  scalar's sign against a certified referee (RG4, S13).

## 4. H5E-G7w, the second-order Ward identity (F2)

The full second-order vertex of `W` for photon modes `+q` and `-q`, `V2(q; k)`, built from the contact's own pieces:
each factor's own term (section 3.4's own terms before the halving: the hop's `X''`, the phase's `-1`, `E`'s
`ed1(m, m) m2 + sum_+- ed2(m, m(k +- q)) m1 m1`), and the pair term of section 3.4 applied to every pair of factors
`i < j` of the chain on one field, with both signs. Its contraction on one leg with the Ward weights of G3 (each hop
`qhat_s`, each turn `sin(al q_a) / al`, `E` by its divided difference) equals `V1(-q; k) - V1(-q; k + q)`, the
first-order vertices of the other leg, at the 20 points of `points_gw3.txt`, `lam = 1`, within `1e-12`. It checks
the own terms' normalisation and `E`'s pair sum against gauge invariance, independently of the reference.
**Plant NOE2** (item 3's sum over `sg` dropped, the electron's P-W3) must turn it red.

## 5. MIRORD (F3)

MIRORD is convicted by H5E-G3 (the mirror's runs 1 and 2 exchanged move hops across the scalar's boundaries), and must
also turn H5E-G2(b) red.

## 6. H5E-G5 (F5)

For each of the 26 directions, the slope `s = ln(D(1e-3) / D(1e-4)) / ln(10)` of `D(r) = max_j |g_j(lam = 1) - g_j(lam
= 0)|` at `l = r n`. **Green** where every slope is `>= -1.5`; **red** otherwise. One branch.

## 7. The contact's sign convention (N1)

L2's point set is inversion-symmetric: the direction rule has both signs of each pyramid and both signs of each of `u`,
`v`, with the same weights and the same radial rule on `n` and `-n`. So section 3.4's own terms halved with both signs
and its pairs taken with one sign integrate to the symmetric second-order vertex halved. Item 1's comment reads: the
three slots' scalar `+1/2 W(p)` each, and on each block the fifteen hops' `(1/2) X'' = -(1/2) al^2` summing to
`-(1/2) 6 = -3` on that block's part, `-3 W(p)` together: `1.5 - 3 = -1.5`.

## 8. P-W9a and P-W9b (N4; stake amendment 1 section 2, the readout's sector)

- **P-W9a** reads `ps_-` with the spin axis fixed over the stencil: `n = e_j` on the `p_j` stencil and `n = e_2` at
  `p = 0` (`ps_- = (1 - sigma_n) / 2`); `(a, b)` as section 4. `c_j` is the minimum-norm solution, as written.
- **P-W9b** as written. **OUT[7] carries `A`** (the point's `Z` part) in place of `0.0`, so the direction sums give
  `Int A` in channel 7 and `Int B_j = tot_j - tot_7`. Before P-W9b runs, the `lam = 0` level-3 run's record states the
  expected number `|X(P-W9b) - X(lam = 0)| = 2 (2 pi)^-3 |Int B|` (the mirror's `B` equals the thing's within S13's
  `1.3e-9`), and the plant's run is read against it.

## 9. Bit points (N5)

- Section 3.4 item 4's `PTp` and `STpl` are formed by their own recursions, `PTp_0 = id`, `PTp_{t+1} =
  PTp_t.mul(X_t(p_a))`, `STpl_15 = id`, `STpl_t = X_t(pl_a).mul(STpl_{t+1})`, not taken from `chains`.
- The `Q0` test at `h5e_sigma` is `f64.eq` on each of the three components (`-0.0` counts as zero); in the point the
  `Z` stencil takes `Q0` and the `p` stencils never do.
- `qs = sg l` is formed by `f64.mul` with `sg = 1.0` or `-1.0`.
- Item 3's `ed2'(x)` is `ed1(x, x)` (it names `f'`).

## 10. The device's working memory (N6)

The point reads and writes `[0x1F50000, 0x1F50440)` (header, OUT, PART, SIGOUT) and WORK `[0x1F51000, 0x1F5A000)`:
36,864 bytes a thread, of which `VO`, `VI`, `LU`, `LL` are 16,384. The device maps this WORK onto the instance's L2
WORK words (59,712 bytes, which the point does not touch; `kfold` and `kpoint` are separate launches), so a thread's
memory does not grow beyond L2's.
