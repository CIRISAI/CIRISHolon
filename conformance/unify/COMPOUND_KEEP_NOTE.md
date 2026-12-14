# COMPOUND-KEEP note: the carrier's mass is the read's compounded leak

Campaigns 44 and 100b, the first owed edge of `STEELMAN.md` ("the hand"). Written 2026-12-14 on the research lead's
word ("Land it! You just laid out the answer!"). The derivation is proved in Lean, `lean/CIRISHolon/CompoundKeep.lean` (4a9ceaf0: 32 theorems, zero errors, no `sorry`,
the axioms `propext`, `Classical.choice`, `Quot.sound`; six planted false statements refused);
the run on the four-band matrices is `conformance/unify/hand7_prefreeze/COMPOUND_KEEP_CHECK.txt` on
`hand1/h5-electron` (949526d2, with the control at 25a22d87); the carrier is HAND-7's (`HAND7_STAKE.md` on
`hand1/h5-electron`, restated at d69e8a9b, section 2).

**The mass of the carrier is the read's compounded leak, `m = K_b = 1 - Π_s (1 - λ p_s)`, forced by the read law: a
read after each hop keeps `1 - λ p_s` of the spin, and the keeps of the beat's fifteen hops multiply. At every strength
`λ` in `(0, 1]`, `0 <= K_b < 1`, and `K_b` is zero at the origin of the zone and nowhere else, so no band of the carrier
closes off the origin: light is the only massless thing (`no_closing`). `K_b` is the same at `k` and at the turned
`T k` (`Kb_turn`), and the four-band carrier keeps the turn identity `R W(T k) R† = P W(k) P†` to `8.9e-16`.** On the
run, the smallest half-gap off the origin is `0.530`, `0.645`, `0.714` and `0.738` at `λ = 0.6`, `0.8`, `0.9457` and
`1`, on an axis at `|k| ~ 1`; at `λ = 1` the nodes off the origin have half-gap `0.7589` and up, the lowest at
`(π/3) e_a`.

misfits: M-LOOP-BLIND (the one-loop prices on this carrier are HAND-8's read, with the electron's three axes reported
beside the axis mean; this note gives no loop value on it), M-PLANT-SECTOR (this note stakes no plant; HAND-7's plants
P-V0 to P-V8 each name the sector they are nonzero in), M-PLANT-OBS (HAND-7's plants act on the observable each gate reads,
P-V0 on the turn identity, P-V5 on the half-gap; none is read here), M-VOLUME-SCALE (the zero set of `K_b` is proved at every `k`,
so no lattice or grid size enters it; the run's `40^3` grid with descent locates the smallest half-gap, and the nodes
are exact points).

## The regime

The beat's fifteen hops `subs` (`OrderBlind.subs`, the referee's `SUBS`); a hop `s` of `w_s` half-cells on axis `a_s`
leaks `p_s(k) = (2/3) sin² (w_s k_{a_s} / 2) = (1 - cos (w_s k_{a_s})) / 3` to a read of width zero on the colour axis
(`ReadLeak.colour_leak`). The strength `λ` scales every hop's leak; the walk's own strength is `λ = 1`. The carrier is
`W(k) = E(k) · diag(U(k), U(k)†) · E(k)`, `E = mix (K_b / 2)`, HAND-5's mirror, with `cos Φ = cos ω cos K_b` in each
spin sector (HAND-6 section 2). The run's zone search is a `40^3` grid shifted half a step, the 36 nodes, the named
points and coordinate descent from the five lowest grid points, with `|k| > 0.15`; the turn identity is the worst
entry over 200 points of `points_gw8`.

## The spine, read

- **One hop and one read.** A hop of half-angle `θ` followed by a read along the spin's own direction keeps
  `1 - (1 - s²) sin² θ`; on the colour axis a hop leaks `(1 - cos (w k_a)) / 3`, and the fifteen leaks sum to
  `G k / 3`, zero exactly at the origin.
  witness: hop_keep
  witness: colour_leak
  witness: beat_leak
  witness: beat_leak_zero_iff
- **Step 2, the beat's axes alike.** Turning the axes one place carries each frame to the next, and on the beat each
  axis gets four unit hops and one double hop. Hypothesis: none; the beat as the spine builds it.
  witness: step2_three_frames_one_beat
  witness: beat_axes_alike

## The derivation, in plain steps

1. **One hop leaks between none and two thirds.** `0 <= p_s <= 2/3` for every hop and every `k` (`leak_nonneg`,
   `leak_le`), so at `0 <= λ <= 1` each hop keeps between a third and all of the spin: `1/3 <= 1 - λ p_s <= 1`
   (`factor_ge`, `factor_le`).
2. **The beat keeps the product.** Fifteen keeps, each in `[1/3, 1]`, multiply to a keep in `(0, 1]` (`keep_pos`,
   `keep_le_one`). So the beat's leak `K_b` lies in `[0, 1)` (`Kb_nonneg`, `Kb_lt_one`), at every `0 <= λ <= 1`.
3. **It vanishes at the origin alone.** With `0 < λ <= 1`, the product is one exactly when every hop's keep is one,
   exactly when every leak is zero, exactly when their sum `G / 3` is zero, which is the origin
   (`Kb_zero_iff`, through `beat_leak_zero_iff`).
4. **No closing.** A band closes where `cos Φ = cos ω cos K_b = ±1`, which needs `cos² K_b = 1`, so `sin K_b = 0`,
   so `K_b ∈ π ℤ`. With `0 <= K_b < 1 < π` that is `K_b = 0`, the origin (`sin_Kb_zero_iff`, `Kb_in_piZ_iff`,
   `no_closing`). `cos K_b > 0` everywhere, so `cos K_b ≠ -1` (`cos_Kb_pos`, `cos_Kb_ne_neg_one`).
5. **The first order is the sum, and the sum is not a leak.** `K_b <= λ G / 3` at `0 <= λ <= 1`
   (`Kb_le_first_order`, from `1 - Π (1 - x_i) <= Σ x_i` on `x_i ∈ [0, 1)`). The sum is HAND-5's mass and is not
   bounded by one: `G (π, π, π) / 3 = 8` (`first_order_exceeds_one`); `G / 3` exceeds one on `98.72 %` of the zone on a
   `96^3` grid (`LAMBDA_STAR_PREDICTIONS.md`, a214afbe on `unify/lambda-star`), and HAND-5's mass passes `π` on node
   orbits from `λ = π/8` (HAND-6 section 2). The compounded leak is a weight and stays below one at every `k`.
6. **The Gamma form is the same zero set.** `Γ = -log Π_s (1 - λ p_s)` is non-negative, zero exactly at the origin,
   and `K_b = 1 - exp (-Γ)` (`Gamma_nonneg`, `Gamma_zero_iff`, `Kb_eq_one_sub_exp`).
7. **The turn.** The keep of a list of hops is the same in any order (`keepOn_perm`); turning the axes one place
   permutes the beat's fifteen hops (`subs_turn_perm`), so `K_b (λ, T k) = K_b (λ, k)` with `(T k)_a = k_{a+1}`, at
   every `λ` (`Kb_turn`). This is the scalar part of the turn identity. Its spin and frame part,
   `R U(T k) R† = F U F†` with `F` the time-first frame (`frame_turn`, `beat_turn`), and the identity on the
   four-band matrices with `P = diag (F, F)` commuting with `E`, are the run below.

## The run

`COMPOUND_KEEP_CHECK.txt` (949526d2, `hand5e_checks compound`, `engine/crates/holon-unify/examples/hand5e_checks.rs`,
one host thread, 23 s), the carrier above, `m = K_b`, HAND-5's mirror:

| `λ` | turn identity, worst entry | smallest half-gap off the origin | where |
|---|---|---|---|
| `0.6` | `8.951e-16` | `0.5295` | `(-1.0091, 0, 0)` |
| `0.8` | `8.006e-16` | `0.6445` | `(0, 0, -0.9937)` |
| `0.9457` | `7.871e-16` | `0.7144` | `(-0.9841, 0, 0)` |
| `1` | `8.252e-16` | `0.7379` | `(-0.9810, 0, 0)` |

At `λ = 1` the node half-gaps reproduce `LAMBDA_STAR_PREDICTIONS.md`: `0.7589` at `(π/3) e_a` and `0.9687` at
`(2π/3) e_a`. The Gamma form `m = Γ` on the same carrier also keeps the turn (`<= 3.7e-15`) and is massive off the
origin at the four strengths, with its smallest half-gap `0.056` at `(0, 0, 2.088)`, `λ = 0.9457`. The own-adjoint
mirror and every per-hop product were read beside it and each loses one of the two properties
(`COMPOUND_KEEP_CHECK.txt`, its summary table).

**The control** (25a22d87): HAND-5's own carrier, `m = λ G / 3`, keeps the same identity (`1.7e-15`) while its electron's
three axes differ by `7.12e-4` in the one-loop read (`HAND5_AMEND3.md`: axis mean `0.0213699295377`, spread
`7.119e-4`). The identity on the matrices is the carrier's symmetry; the electron's three axes on the compounded carrier
are HAND-7's read (its G-V7).

## The read once a frame

The other cadence, five hops and then one width-zero read along colour, is a different carrier
(`HAND8_STAKE.md`, ca4a25b4 on `unify/lambda-star`, "the forms at the frame's cadence"; the working is
`FRAME_CADENCE_NOTE.md`, 7c97ecf4 on the same branch). A frame's leak is
`L_f = (1 - n · R_f n) / 2` for the frame's composed rotation `R_f`. Each frame turns every axis by `2 k_a` in total,
and turns by `π` about the coordinate axes commute, so `R_f = I` at the eight points of `{0, π}^3` and `L_f` is zero
there (`0` to `1e-16` on the referee). Seven nodes besides the origin are massless on it: `π e_a`, `(π, π, 0)` and
`(π, π, π)`. Counting their cones with the origin's, orbits 0, 3, 4 and 5, gives light the share `-35556` in units of
`1e-4`, and `ConeCount.zero_counts` allows a zero only for the counts `0`, `1`, `192` and `193`: light's logarithm
returns (`frame_read_count_log`). A frame's keep also reaches exactly zero, frame 1 at `k = (-2.13431, -π/2, π/4)`, so
the Gamma form is unbounded there. The turn `L_f(T k) = L_{f+1}(k)` holds to `2.2e-16`.

**Light is the only massless thing on the carrier whose read follows every hop, and not on the carrier whose read
follows every frame.**

## What is owed beside it

The read of light's price against the electron's on this carrier, at `λ = 1`: HAND-8, frozen at 1f8173c6 on
`unify/lambda-star`, with HAND-7's gates (G-V0 to G-V9) on the carrier above. On the first-order carrier the two prices
meet at `λ* = 0.946455` (linear interpolation between `0.90` and `0.95`) and differ by `d = +0.0127773` at `λ = 1`,
light's `N_gamma(1) = 4.1e-9`, the electron's `e_f(1) = 1.07e-14` (`HAND6_RESULTS.md`).

## Credits

The mechanism is the survival of a state under repeated measurement: a product of per-step survival weights, the
setting of Misra and Sudarshan, "The Zeno's paradox in quantum theory", J. Math. Phys. 18, 756 (1977), credited in
`BREAK_RANK_ONE1_STAKE.md`. A mass term that vanishes at the zone's origin and nowhere else in the zone is Wilson's
lattice fermion mass term, which lifts the doublers at the zone's corners: K. G. Wilson, "Confinement of quarks",
Phys. Rev. D 10, 2445 (1974), and "Quarks and strings on a lattice" (Erice, 1975), a CONVERGENT FINDING in form; here
the term is the read's own leak. The bound `1 - Π (1 - x_i) <= Σ x_i` is the Weierstrass product inequality. The
screen: these, and `PRIOR_ART.md`, which holds no row on Misra and Sudarshan, on Wilson's mass term or on the product
inequality; the rows go in with the merge.
