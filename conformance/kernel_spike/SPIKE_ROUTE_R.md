# Spike: the electron's read of HAND-5 on a forked Route R kernel

2026-12-13. Engineering spike for heavy run 2 of `conformance/unify/HAND5_STAKE.md` (frozen). Read, measure, design;
no production change, no staked read. No value of `delta_f` at any `λ` was computed. One scratch check on random
matrices was run (`engine/kernel/spike/route_r/factor_check.mjs`, through grace-sched, 1 s). Nothing sealed or blind was
opened.

## 1. Summary

- The electron's line on the four-band carrier factors exactly. In each spin sector `n·σ = ±1` of `U(k)` the carrier is
  an SU(2) element in block space, so `W = cos Φ - i sin Φ (a τx⊗1 + b τz⊗n·σ)`, with `cos Φ = cos m cos ω`,
  `a = cos ω sin m / sin Φ`, `b = sin ω / sin Φ`, `a² + b² = 1`. The 4 by 4 line is two poles,
  `(Z - W)^{-1} = P_up/(Z - e^{-iΦ}) + P_low/(Z - e^{+iΦ})`, `P_up,low = (1 ± (a τx⊗1 + b τz⊗n·σ))/2`, each of rank 2.
  Route R's closed-form beat sums (`c_part`, `c_hole`, `lorentz3.rs:652-672`) carry over unchanged, with 4 by 4
  projectors in place of `pu`, `pl` and `lu = (cos m cos ω, -sin Φ)`. Checked on 2,000 random `(ω, n, m)`:
  factored form `3.3e-16`, resolvent `1.4e-15` (`factor_check.mjs`).
- Route R's point set carries over bit for bit. `F` is fixed by light alone (`LORENTZ3C_ROUTE_R.md`, "The first band
  holds only the origin"), and light's band is unchanged. So L2's directions, radial rule, fold radii and the audit's
  volumes (`SPEC_L2.md` sections 3 and 9) are reused, and only the integrand `g` is new.
- The stake needs levels 3 and 4. At `λ = 0` the record's level-3 to level-4 step is `5.5e-7`, which is `0.08` of
  `b/3 = 6.7e-6`, and level 3 sits `6.5e-7` from the anchor `0.0205139`. Level 2 misses by `4.4e-5`. The full set
  (`λ = 0, 1, 1/4, 1/16, 1/64` at levels 3 and 4, plus the plant) is `840.5M` points, or `13.4G` four-band `Σ`
  evaluations. That is about `4,200` to `8,400` GPU-seconds at the estimated fork rate.
- Two items go to the research lead before stage B, each said once in section 6:
  - **`P_ext`.** Read literally as rank 1, it does not define `c_j`. Read as rank 2 (the thing block's continuation),
    it reduces to Route R at `λ = 0`.
  - **Plant P-W9.** As literally read, its gate cannot convict it: by S13 the mirror's band pays the forward price to
    `1.3e-9`.
- Two derivations are owed in the fork's SPEC (section 6, item 3):
  - where `E`'s two insertions sit in Route R's frame time;
  - which equal-time pairs go to the contact.

## 2. Route R as it stands

**What it computes.** Route R gives the band price `X = -[(2π)^{-3} PV ∫_F g(l) d³l + 1/(24π²)]`, with
`g_j = A + B_j` (`LORENTZ3C_AMEND3.md` section 1; `lorentz3c_formula.rs:307-329`):
- `A = Re (1/2) tr ∂_Z Σ(Z, 0; l)` at `Z = 1`;
- `B_j = -Im ∂_{p_j} c_j(1, p; l) / J` at `p = 0`, with `J = 3` and `c_j = (1/2) tr (σ_j Σ)`;
- `Σ = sigma_total_band`, the frame-resolved loop plus contact under light's band
  (`lorentz3.rs:692-751, 772-800, 817-828`).

The electron line is `(Z - U)^{-1}`, expanded by bands. The photon `D(τ) = e^{-iw|τ|}/(4 sin(w/2))` runs in frames, and
the vertices sit on the beat's three runs. The constant `1/(24π²)` is the origin's local term at the readout
`(κ, ξ, p) = (3, 1.8, 0.8) μ`, where the logarithm vanishes. The integral is three-dimensional over `F = {s(l) > 0}`
(volume `4.95968318`).

**The derivatives.** The derivatives are 5-point stencils (`st5`), so a point costs 16 `Σ` evaluations: 4 in `Z` at
`p = 0` and 4 along each `p_j` at `Z = 1`. One point gives all three axes. The steps are `h_Z = clamp(0.01 ρ)` and
`h_p = clamp(0.01 min(|v|, ρ))`, where `ρ = min(t, 2π - t)` and `t = N w_B + Ω(-l)` (`lorentz3c_formula.rs:294-305`).

**The point rule.** Gauss panels on the six pyramids, log panels inside `r < 1`, and dyadic panels to the fold
(`SPEC_L2.md` section 3).

| level | points | `X` (axis mean) |
|---|---|---|
| 2 | 11,400,000 | `0.0204696` |
| 3 | 60,450,624 | `0.0205132462` |
| 4 | 95,551,488 | `0.0205137944` |
| 5 | 140,356,800 | `0.0205138453` |
| 6 | 195,706,368 | `0.0205138840` |

The six levels together are `505M` points. Levels 3 to 6 are converted from the axis means `I` in
`PRICE_FORM1_RESULTS.md` (on `unify/price-form2-run`). Level 2 is from `LORENTZ3C_ROUTE_R.md`. The value `0.0205139` is
level 6. Each step between levels:

| step | size |
|---|---|
| 2 to 3 | `4.4e-5` |
| 3 to 4 | `5.5e-7` |
| 4 to 5 | `5.1e-8` |
| 5 to 6 | `3.9e-8` |

The three axes agree to `6e-9` (RG3).

**Where it runs.**

| tier | branch | file | rate |
|---|---|---|---|
| Rust instrument | | `examples/lorentz3c_formula.rs`, 2,779 lines | level 3 in `1045 s` at 16 threads, `57,800` points/s (`routeR_L3.txt`) |
| WebAssembly kernel L2 | `unify/price-form2-run`, `hand1/kernel-lane`; not on `main`, not on this branch | `engine/kernel/src/c0_beat2.wat`, 1,504 lines; bit referee `holon-kernel-ref/src/beat2.rs`, 1,111 lines | `190 us` a point single thread, instrument `172 us` (`L2_LESSONS.md`) |
| GPU native layout | same | `gpu/native.cuh`, 495 lines | `599,497` points/s on P at level 2, 3.00 times the port (`L2GPU_NATIVE_RESULTS.md`) |

PRICE-FORM-2's runs on that lane give, for example, `550,133,760` points in `995 s` (commit `7dee8bed`).

**How it was certified.**
- **L2.** L2G1 (13,957 pinned calls bit for bit), L2G2 (a) to (d), L2G3 (record rows within `1e-10`) and L2G4 regime
  are green. Plants LP1 to LP12, LP16 and LP18 are caught; LP17 is reported (`L2_RESULTS.md`).
- **Joint rule.** Amendment 3 is certified with the GPU-native kernel: LJ1 to LJ7 (`L2J_RESULTS.md`).
- **The native layout.** L2G6 is bit-equal on 13,835 calls. L2G7 audits every production run: coverage, each
  direction's volume, quadrupole, and a resampled set. Plants GP1 to GP7, LP14 and LP15 are caught
  (`L2GPU_NATIVE_RESULTS.md`).
- **Route R's own gates** (`LORENTZ3C_ROUTE_R.md`):

  | gate | reading |
  |---|---|
  | CG5 | `F` membership |
  | CG6 | sphere residues, zero at the origin |
  | CG7 | frame Ward, `1.3e-15` |
  | CG9 | soft points |
  | RG2 | `e_R` |
  | RG3 | axes |
  | RG4 | reversed beat, `5e-9` |

- **The closed form.** It was checked against the time-domain reference `lorentz3_ref.rs`, written from the definition.

## 3. The fork's design

**The integrand.** `g^W_j(l) = A^W + B^W_j`, with:
- `A^W = Re ∂_Z (1/2) tr[Q(0) Σ^W(Z, 0; l)]`;
- `B^W_j = -Im ∂_{p_j} c^W_j(1, p; l) / 3`.

`Σ^W` is the four-band loop plus contact: the electron line is `(Z - W(k))^{-1}` with `k = p - l`, the vertices are
those of `W = E D E`, and light keeps `photon_w_band(beat_list)`. The definitions of `A`, `c_j` and `v_j` are the
stake's section 2, with `P_ext` read as rank 2 (section 6, item 1).

The divisor stays `3`. At the origin `m = λ G/3 ≈ (4λ/3)|p|²`, so `Φ = ω + O(λ² |p|³)` and the band's group velocity is
`dΦ/dp = 3` per beat. The origin's constant `1/(24π²)` stands for the same reason, as the stake says.

**What is already in `e0_hand5.wat` and reusable** (`SPEC_HAND5.md` sections 1 and 3; the fork forks it):
- the 4 by 4 algebra: `mul4`, `add4`, `sub4`, `sc4`, `tr4m`, `trp`, `bdiag`, `kron`, `cs4`, `adj2`;
- the mass and its vertices: `m(p)`, `m1`, `m2` (section 3.3);
- `E`'s value and its first- and second-order vertices: `phi1`, `phi2`, `e1`, `e2`, `fof`, `fval`, `fd1`, `fd2`
  (section 3.4);
- the mirror's hop vertices from `beat_rev_list` at negated momenta, with the scalar sign rule (sections 3.1 and 3.2);
- `filled(p)` (section 3.6). This is already the factored band: `PF = P_low`, and `lam_F = e^{+iΦ}` formed as
  `(cos m · s, sqrt(a0² + a2²))`. The square root of the sum of squares is kept, not `sqrt(1 - cos² Φ)`, which loses
  digits near the origin (the scratch check shows `6e-13` there).

All of it uses L1's `sincos`, as L2 does, so the two forks share one transcendental.

**What L2 supplies** (`c0_beat2.wat`):
- the step, the walk, `vs`, `sub_terms`, `w_chain` (prefixes and suffixes), `c_part`, `c_hole`, the photon,
  `st5`, `fold`;
- the point set, `l2_dir`, `l2_vol_dir`, the header, and the tables of pages 497 and 498.

**What is new.**
1. **The band at `k = p - l`.** `P_up = ID4 - PF`, `P_low = PF`, `lu = conj(lam_F)`, `ll = lam_F`. No eigen-solve:
   the eigenvalues are doubly degenerate, and the factored form gives the rank-2 projectors in closed form. The cost is
   one walk (needed anyway), `G(k)` and one `sincos(m)`.
2. **`M_delta` as 4 by 4.** `mdel[d] = P_up c_part(lu, d) + P_low c_hole(ll, d)`. These are Route R's formulas with no
   change.
3. **The vertices at each frame slot.** Each is `E(k') bdiag(V_thing, V_mirror) E(k)`, for the scalar and the three
   axes, out and in. The mirror's frames sit in `U†`'s time order: slot 0 holds `F1` and `F3†`, slot 1 `F2` and `F2†`,
   slot 2 `F3` and `F1†` (stake section 2, "The fields"). This needs the chains on both lists: twice L2's chain work.
4. **`E`'s vertices at their slots.** `E1(q, k) = fd1(m(k), m(k+q)) m1`, link axes only (`E` carries no scalar
   vertex). Their time positions are owed in the SPEC (section 6, item 3). The recommendation is the right `E` in slot 0
   and the left `E` as a run at time position `N`, the beat's edge where the mass is read once a beat. Route R already
   carries a run at position `N` with the delta range `-N..N`: the wrapped kind-R worlds (`lorentz3.rs:693-700`,
   certified by L2's kind-R pins and plant LP1).
5. **The contact.** `D(0)` times the equal-time second-order vertex:
   - the same-axis hop pairs in each frame on both blocks;
   - `E`'s own `E2` (spec section 3.4, with its pair sum);
   - the same-axis pairs between the right `E` and the slot-0 hops.

   Which pairs are equal-time is fixed by item 4.
6. **The readout projector** `Q(p) = (1 + a τx⊗n·σ + b τz⊗1)/2`. This is rank 2, commutes with `W`, and is the
   continuation of the thing block. Its scratch-check residuals: `Q² - Q` `6e-13`, `[Q, W]` `3e-16`, `tr Q - 2`
   `2e-16`, thing block at `m = 0` within `6e-13`.

   `Q` is evaluated at every `p`-stencil point. Its odd part `a τx⊗n·σ` gives `∂_p c_j` a real `O(λ)` term through the
   thing-mirror blocks of `Σ`; freezing `Q` at `p = 0` would drop it. `Q(0)` is the limit `(1 + τz)/2 ⊗ 1`, the same
   from every direction.

   `c_j` is the coefficient in `QΣQ = a Q + Σ_j c_j Qσ_jQ`. This is exact when the four operators span the operators on
   `Q`'s range, and is solved by a 4 by 4 Gram system. `tr(Qσ_j) = 0`, so `a = (1/2) tr(QΣ)`, which is the stake's `A`.
   At `λ = 0` the Gram matrix is `2·1` and `c_j = comp_j`.
7. **The steps.** `Ω → Φ(-l)` and `|v| → sin Φ` in `steps`. The `p`-stencil also stays inside `Q`'s own scale.

**The size of the new code** (estimated against the files it follows):

| piece | lines |
|---|---|
| Rust four-band self-energy in `holon_unify` (`sigma_total_band_w`, readout, gates) | about 600 |
| Its time-domain reference, extending `lorentz3_ref.rs` (278 lines) to the four-band carrier | about 300 |
| Bit referee in `holon-kernel-ref`, beside `beat2.rs` and `hand5.rs` | about 800 |
| WAT fragment: new loop, contact, readout | about 1,200, of which about 350 reused from `e0_hand5.wat` |
| GPU native port beside `native.cuh` | about 700 |

## 4. Cost model

**The `Σ` evaluation.** The same 16 `Σ` per point, with the same reuse L2 already takes (the `Z` stencil shares band
and vertices; light's phase is shared across all 16). Counted against L2's `Σ` (about `54,000` flops, 870k a point,
`SPEC_L2.md` section 0):

| part | four-band cost against L2's |
|---|---|
| chains | 2× (two lists) |
| `E` dressing of each frame vertex | 2 structured products, each about 16 complex products |
| contraction | 4 slots, 4 components, 4 by 4 `M_delta` of rank-2 parts; written as `Σ_bo L_bo (Σ_bi c(bi - bo) V_in[bi])` it is about 4,000 complex products, against Route R's 576 |
| contact | about 2.5× |

The total is about **3 to 4 times L2's `Σ`**, or about 2.6M to 3.5M flops a point. On the GPU, 4 by 4 temporaries raise
register pressure past `native.cuh`'s all-in-registers design. The vertex sums go to the instance's WORK words, as
`NATIVE.md` item 4 already does for the step store. The estimated rate is **100k to 200k points/s**, against P's
`599,497`. The fork's speed read measures it.

**Per run.**

| level | points | `Σ` evaluations | GPU-seconds at 100k to 200k points/s |
|---|---|---|---|
| 3 | 60,450,624 | 967,209,984 | 302 to 605 |
| 4 | 95,551,488 | 1,528,823,808 | 478 to 956 |

The CPU kernel at 4 threads is about `5k` points/s (`190 us` times 3.5, over 4 threads). Use it for the bit gates
only.

**What the stake needs.**

| read | `λ` | levels | points |
|---|---|---|---|
| G-W5 electron (`e_R = \|X_4 - X_3\| < b/3`), G-W7 axes, the staked `delta_f` | 1 | 3, 4 | 156.0M |
| G-W1 electron anchor (level 3 meets it at `6.5e-7`; level 4 gives its own error) | 0 | 3, 4 | 156.0M |
| the ladder, reported, deciding nothing | 1/4, 1/16, 1/64 | 3, 4 each | 468.0M |
| plant P-W9 (restated, section 6) | 0 | 3 | 60.5M |
| **total** | | | **840.5M points, 13.4G `Σ`; 4,200 to 8,400 GPU-seconds** |

The minimal staked set is `λ = 1` at levels 3 and 4, plus `λ = 0` and the plant at level 3: 277M points.

At `λ = 1/64` the gapped nodes on `F`'s face at `±(π/3) e_a` carry `m = 7λ/6 = 0.018`, a narrow bump where the
massless integrand has its integrable peak. Route R's polar maps there were built for that peak. The ladder's level 3
to 4 difference at that `λ` reports whether the rule resolves the bump. If the difference exceeds `b/3`, that line
takes levels 5 and 6 (336M points more). It is reported and decides nothing.

## 5. Gates and plants before any staked read

1. **Fork bits.**
   - WASM fragment against the bit referee (kernel trig), every pinned call, 0 differing.
   - Referee in platform mode against the Rust four-band instrument, within L2G2(b)'s scaled bar
     `1e-12 (S_A/h_z + S_B/(J h_p))`.
   - GPU native against the referee, bit for bit.
   - Regime: no import, no `memory.grow`, the page count.

   Run by `gate_*.mjs` and `pin_*.rs` as L2 and HAND-5 do.
2. **The `λ = 0` reduction, pointwise** (the electron clause of G-W1, before any integral). At `λ = 0`, `m = 0`,
   `E = 1`, every `m1` and `m2` vanishes, `Σ^W = bdiag(Σ_thing, Σ_mirror)` and `Q(0)` is the thing block. So `g^W`
   equals Route R's `g_all` at the 20 points of `points_gw1.txt` and at L2G2(b)'s points, within `1e-12 (1 + |g|)`.
   The integral clause `|delta_f(0) - 0.0205139| <= b/3` then follows at level 3.
3. **Frame Ward on the four-band vertices**, extending `ward_residual_frames` (CG7, `1.3e-15`) with `E`'s slots and
   `m`'s `qhat`, at `λ = 1`, below `1e-12`. It certifies the time positions of item 3.4 and the stake's G-W3 on the
   electron side.
4. **The closed form against the time domain.** The four-band `Σ^W` matches the extended `lorentz3_ref` at 100 fixed
   points within `1e-10`. This is the independent check that the two-pole `M_delta` and the slot assignment are the
   definition.
5. **The origin's sphere (CG6 on `W`).** `G_delta = 0` at the origin at `λ = 1`, and the quadrupole integral over `F`
   below `1e-10` (as L2G7 (iii)). These hold the constant `1/(24π²)`.
6. **The partner symmetry on the line.** `τz W τz = τx W† τx` (G-W8) carried to `Σ^W` at 1,000 points.
7. **G-W5** (`e_R < b/3` at `λ = 1`) and **G-W7** (the three `delta_f` within `b/3`), both read in the run; each point
   gives all three axes.
8. **L2G7's audit** in every production run: coverage, each direction's volume against `l2_vol_dir`, quadrupole, the
   resampled directions. It is unchanged, since the point set is L2's.
9. **The steps' self-check.** `h` against `h/2` at 10 points (Route R's `selfcheck`).
10. **Plants.**
    - **P-W9, restated** (section 6, item 2): it must turn G-W1's electron clause red.
    - **The fork's own plants**, each a one-line change caught by its gate:

      | plant | caught by |
      |---|---|
      | `E`'s vertices dropped | gate 3 |
      | the left `E` moved to slot 0 | gates 3 and 4 |
      | `Q` frozen at `Q(0)` | gate 1, against the instrument with the term |
      | `P_up` and `P_low` swapped (Route R's P4) | gate 4 |
      | one mirror frame out of `U†`'s order | gates 2 and 6 |
      | the contact's `E`-pair term dropped | gate 3 |

## 6. For the research lead: three items before stage B

1. **`P_ext` names a rank-1 band; the read needs rank 2.** The thing block's `pu(p)` is rank 1. For a rank-1 `P`,
   `PσjP = n_j P`, so "the coefficient of `P σ_j P` in `P Σ P`" is not unique, and `(1/2) tr[pu Σ]` is not Route R's
   `A = (1/2) tr Σ`. G-W1 could then not be met as a reduction. The rank-2 continuation of the thing block is
   `Q = ps_+⊗Π^+_+ + ps_-⊗Π^-_-`, the continuations of `pu` and of the thing's `pl`. It is `W`-invariant, continuous in
   `λ`, and gives exactly Route R's `A` and `c_j` at `λ = 0`. `v_j = 3` at the readout. A SPEC amendment can name it.
   Whether that reading needs a ruling is the research lead's call.
2. **P-W9 as literally read cannot fail its gate.** At `λ = 0` the mirror's band is the reversed beat at `-p`
   (`U† = U_rev(-k)`). `LORENTZ3C_REVERSED_RESULTS.md`, S13: the reversed beat pays the forward price to `1.3e-9` at
   level 3. With the mirror band's own velocity (`-3`), `delta` equals the anchor well inside `b/3`, the plant is not
   caught, and outcome 1 (NOT READ) fires. Two forms are caught:
   - the mirror block with the thing's velocity sign (`B` flips, `O(X)` off);
   - `Q` with the mirror's spin sector only.

   Which form is the stake's is the research lead's to rule.
3. **`E`'s frame time and the equal-time pairs.** The stake names "the vertices of `W`" but does not say where `E`'s
   two insertions sit among Route R's frames. The recommendation: the right `E` in slot 0, the left `E` at the beat's
   edge (position `N`), equal-time pairs in the contact. It goes into the fork's SPEC, gated by gates 3 and 4.

## 7. Consolidation into one final kernel

**Pages.**

| tier | pages | memory |
|---|---|---|
| L2 | 497 and 498 | `(memory 499 499)` |
| HAND-1 | 499 | `00_memory.wat` at 500 |
| HAND-5 stage A | 500 | `kernel_h5.wasm` at 501 |

The electron fork takes page 501 for its WORK: vertex sums for 4 slots × 4 components × out and in at 256 bytes, the
two lists' chains, 7 `M_delta`, the readout, under 64 KB. Memory becomes `502 502`. It reads L2's header and tables (pages
497 and 498), calls HAND-5's 4 by 4 routines and mass vertices, and HAND-1's routines on page 499. Nothing in a certified
page changes; each tier's pins stay byte-identical (L2G4 and LJ6 as written).

**Shared routines.** One `l1_sincos`, one step and walk, one `sub_terms` and `w_chain`, one `c_part` and `c_hole`, one
4 by 4 algebra, one `filled`. In the final kernel HAND-5's light read and the electron read call the same band and the
same mass vertices, so the two sides of ONE-SPEED use one carrier in bits.

**GPU layout.** The fork adds `route_r_w_native.cuh` beside `native.cuh` and `hand1_native.cuh` (on
`hand1/kernel-lane`), built by the same `nvcc` flags (`-fmad=false`, `-ffp-contract=off`). It uses the same driver,
slices and L2G7 audit, with `--kind "l2gpu hand5-electron λ L<k> slice <i>"`.

**The join by digest.** `kernel.wasm` at L2J (`f48c20f7...`) plus HAND-1 plus HAND-5 plus this fork becomes one module,
certified by every earlier gate in its recorded state. L2 is not yet on `main`: it lives on `unify/price-form2-run` and
`hand1/kernel-lane`, so the join starts from that lanes kernel.

## 8. Tasks, in order

1. The research lead's word on section 6's three items. Then a SPEC (`SPEC_HAND5_ELECTRON.md`), committed alone:
   - the integrand (section 3), with the slot assignment and the contact pairs;
   - `Q` and the Gram readout;
   - binding operation order, memory map on page 501, exports (`h5e_sigma`, `h5e_point`, `h5e_dir`, `h5e_vol_dir`);
   - pins, gates and plants (section 5).
2. The Rust four-band self-energy in `holon_unify` (`sigma_total_band_w`, `g_all_w`) and the extended time-domain
   reference. Gates 2, 3, 4, 5, 6 and 9 on the referee's matrices.
3. The bit referee (`holon-kernel-ref`, kernel and platform trig), `pin_h5e.rs`, and the pins.
4. The WAT fragment, forked from L2's lanes kernel with `e0_hand5.wat`. Gate 1 (bits, regime) and the fork's plants.
5. The GPU native port. Gate 1 on the lane (bits), L2G8 and L2G9 analogues, plants on the lane.
6. A speed read on P at level 2, reported.
7. Gate 1's integral clause: `λ = 0` at level 3 against `0.0205139`, then the restated P-W9 at level 3.
8. The staked read: `λ = 1` at levels 3 and 4, with G-W5, G-W7 and the audit. Then the ladder at levels 3 and 4,
   reported.
9. Records in `conformance/unify/hand5_runs/`, and `CAMPAIGNS.md` (44, 133) in the same batch.
