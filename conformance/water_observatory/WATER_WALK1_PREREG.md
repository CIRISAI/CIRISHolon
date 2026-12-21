# WATER-WALK-1 stake: the water cube's water computed by the walk, read as a lattice Boltzmann fluid. DRAFT 1, not frozen

DRAFT 1, written 2026-12-20 on branch `water/walk-water-1` (worktree from `origin/main` at `c1ad14270`) by an agent of
the CIRISHolon session, at the research lead's choice of that day: the 1 km water cube's water computed by the walk
itself, in place of the generic Navier-Stokes solver it runs today. This text is steps 0 and 1 of `CLAUDE.md`, "How a
campaign runs": the spine read, the stake written and committed alone. What follows before any freeze, by others: one
adversarial review by a reader not anchored on this author (`Audit/PREREVIEW.md`, step 2), the mend, the prereg audit,
the freeze. No code was written into the repository for it, no instrument exists, and no run was made on any kernel.

Every number in sections 3 and 5 was derived for this draft on paper and by exact or double-precision arithmetic on
the carrier's own linear map (section 3, "How the numbers were derived"). Those programs were the author's scratch and
are not banked; gate G2 is the banked recomputation, by a different author, from the definitions of section 4 alone.
The Lean statements cited are taken as generated at `c1ad14270`; none was rebuilt for this draft. Item 7 of section 2
and the sentences that cite it in 3h and line A were added the same day at the team lead's word, before any review: a
measured fact about the solver WW-B replaces. No bar, region, rule, plant or gate changed with them.

## WHY THIS WORK

Study's meta-goal (numbered M−1 there), "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing", is served by CIRISHolon's mission, "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?". Water is the plainest case of that question: at every site of the
cube, every beat, a set of walkers meets, and what the set keeps of its meeting is what the water does. The cube
(`docs/water-cube/`) today computes its water with a generic solver, `docs/holon-draw/fluid3d.js` (MacCormack
advection, Jacobi pressure projection, a volume-of-fluid surface on a 64^3 grid), and the README calls it "an
engineering artifact, not a certified tier". **This stake serves the mission by putting the walk's own travel and read
in that solver's place, and by fixing before any code which of water's laws the walk's set keeps, which it does not,
and by how much.**

## The stake block

```
task: WATER-WALK-1 (the water cube; not on GANTT.md's route to M4)
experiment: water.walk1 (a lattice Boltzmann reading of the walk's frames on the cube's 64^3 grid)
status: DRAFT 1, not frozen; awaiting the adversarial review
carrier: WW-B, the beat-step reading (section 4): the travel of the beat's three frames, each frame's places taken
  from its five hops, then one read a beat by the site reader shared by the site's occupants, which keeps the
  site's mass and momentum and writes the rest
arms: KEPT (the site reader kept across the beat, written whole at its end: keep 0); FRESH (a fresh site reader
  each frame, a third of the quarter turn each: keep 3 sqrt 3 / 8 at the beat's end, the regularized carry)
controls: the D3Q19 lattice on the same instrument (G5, plant P-C); the coherent beat's weights (plants P-D, P-E2)
units: lattice units, the cell and the beat; the cube's mapping printed beside every read and deciding nothing
lines: A mass, B momentum at the read, C isotropy of the shear viscosity, C2 the reader's kind, D sound, E weight
rule.A.answers: A-VOID | A-KEPT | A-LEAK
rule.B.answers: B-VOID | B-SITE | B-LOST
rule.C.answers: C-VOID | C-ANISO | C-ISO | C-OTHER
rule.C2.answers: C2-VOID | C2-MATTERS | C2-NEUTRAL | C2-OTHER
rule.D.answers: D-VOID | D-MET | D-MISS
rule.E.answers: E-VOID | E-MET | E-MISS
expected: A-KEPT, B-SITE, C-ANISO, C2-MATTERS, D-MET, E-MET (each derived, section 3)
killed on paper before any run: the frame-step reading (a read after every frame: unstable, 3d); isotropy at fourth
  order with the walk's own weights (3b, 3c, 3e); a cube water with water's viscosity under the read's class (3f)
owed, named: the body force (3g); the free surface and the first sloshing mode (WATER-WALK-2); the convective term;
  an isotropic viscosity from the walk (3e, the central-limit route)
runs: per line, section 5; every run twice, the second in reversed site order, bytes compared (step 7)
rerun: owed with the instrument (section 8)
```

## 1. The question, and its edges

Read as a lattice Boltzmann fluid, with the frame's travel as the streaming and the site's read as the collision, does
the walk's set keep water's laws on the cube's grid: mass, momentum at every read, sound alike in every direction, the
weight of a column, and a viscous stress alike in every direction?

**The thing studied** is a set of walkers on the cube's 64^3 grid of cells, described by its occupation of the walk's
places: how much of a site's water travels to each place in a beat. **Its edges.** In: the laws above, at small
amplitude, in lattice units, on periodic boxes and on one walled column. Out: the free surface, sloshing, splashes,
the convective term, turbulence, ice, clouds, rain and the mW molecular level (section 13). The thing measured is the
carrier of section 4 on the instrument of section 8; the thing named is the walk's set. They agree as far as the
carrier is the walk's travel and read, and section 10 says where they part.

## 2. Seen before this was written (all of it)

1. **The cube.** `docs/water-cube/index.html` (the page; "1 km³ Water Cube"; the mW zoom), `docs/holon-draw/fluid3d.js`
   (header read: the 64^3 GPU solver, MacCormack, Jacobi projection, VOF, ice, clouds), `km_world.rs` (header and
   constants: a 256 by 256 shallow-water solver, cells of `3.90625` m, depth 500 m, the probe calibrations and their
   one-point caveats), `km_referees.rs` (R1: the standing wave's period `2 L / sqrt(g 500)`, about `28.56` s, read to
   `0.0014 %`; shallow-water theory, right for that solver), `mw_water.rs` (not opened beyond its name and the README's
   line), `README.md` and `STANCE.md`, "Engineering artifacts" (the cube is not evidence for any claim).
2. **SEAM-NS-0** (`SEAM_NS0_PREREG_DRAFT.md`, read to its section 3; `SEAM_NS0_REVIEW.md`, read whole): REDESIGN,
   because its graded quantity sat astride its own bars, its open plant failed on paper, a classifier was planted at
   one signal-to-noise and read at another, and constants were spent out of their regime (a transverse viscosity on
   a longitudinal mode). Section 11 registers each lesson.
3. **The misfit registry** (`conformance/gravity/MISFITS.md`, read whole), including the rows born of the cube's audit
   of 2026-11-29: the classifier bar within the liquid's own noise (M-SORTS-NOT-SEPARATES (vi)), the probe pinned at a
   clamp (M-PINNED-AT-A-CLAMP), the table of substances with one dynamics (M-LABEL-WITHOUT-MECHANISM), a cause read
   without its control (M-CAUSE-WITHOUT-ITS-CONTROL), a "better than" with no head-to-head (M-NO-HEAD-TO-HEAD), the
   coarse-versus-fine comparison on the project's own solver (M-LEGS-SHARE-A-FOOT).
4. **The record's lattice gas tier** (`conformance/mesh/`): `LG_PREREG.md` (lines 1 to 80; FHP-6 and FCHC-24 in
   `holon-lattice`, credited to Frisch, Hasslacher and Pomeau, to d'Humières, Lallemand and Frisch, and to Hardy,
   Pomeau and de Pazzis), `LG_RESULTS.md` (headline), `FLUID0_RESULTS.md` (headline and its two findings: no
   single-species FHP-6 law carries water's Schmidt number; the instrument as first staked failed its own first gate,
   `L = 64` not hydrodynamic for FHP-I, a 33 % gap between two wavevectors), `FLUID1_RESULTS.md` and
   `EDGE0_RESULTS.md` (headlines: the cluster carrier has two densities and no edge). That tier is a lattice gas of
   its own, not the walk's frames.
5. **The two templates** (`conformance/omega/DE_NU1_STAKE.md`, `conformance/unify/A9B_ENCOUNTER1_STAKE.md`), the
   audit tools and `Audit/PREREVIEW.md`, `CLAUDE.md` whole, the kernel's WebGPU results (`engine/kernel/WGSL_RESULTS.md`:
   binary64 emulated in u32, no float type in the shader, bit for bit with the WebAssembly kernel; the first WebGPU
   tier `1,454` times slower than WebAssembly per frame, serial).
6. **The spine** (section 9) and the paper `papers/one_walk/one_walk.tex` (Definitions 1.1 to 1.14, Theorems 2.10,
   2.28 to 2.30 and 4.5, read where named).
7. **The cube's water is not conserved.** Measured 2026-12-20 by the WebGPU port of the cube on branch
   `water-cube/webgpu` (its first commit `dce3a2818`, since rewritten as `ec3f15f8c`; the check
   `docs/holon-draw/checks/fluid3d_parity.mjs --stats`; the record conformance/water_observatory/CUBE_WEBGPU_2026-12-20.md
   at `3964d74fc`, not on main and not in this tree, read there): water plus ice falls 32.4 % in 1,000 steps, from
   131,231 to 88,766 on WebGL and to 88,703 on WebGPU, the two within 0.09 % of each other. With the liquid-level rule
   switched off it falls 30.4 %; with 32-bit storage in place of 16-bit it falls 12.7 %, so the 16-bit storage causes
   most of the loss. `README.md` on main calls the cube's surface "mass-conserving"; that branch takes the word off.
   Relayed by the team lead; read at its source before use.

**The prior-art search, scoped** (M-SCREEN-SCOPE-UNSTATED): `PRIOR_ART.md` was searched for Frisch, Hasslacher,
Pomeau, d'Humières, Lallemand, McNamara, Zanetti, Higuera, Jiménez, Qian, Succi, Benzi, Meyer, Madelung, lattice
Boltzmann, lattice gas, BGK, Bhatnagar, Chapman, Enskog, Latt, Chopard, Guo and Shan; the tracked tree outside
`archive/` for lattice Boltzmann, lattice gas, BGK and Madelung. Found: Meyer (1996) and Dellar, Lapitski, Palpacelli
and Succi (2011, not read; owed by `CAMPAIGNS.md` 114) in `PRIOR_ART.md`; the mesh tier's credits (item 4). Nothing in
the tree reads the walk's frames as a lattice Boltzmann velocity set. Sibling repositories and outside sources beyond
the credits of section 12 were not searched.

## 3. Derived for this draft

### 3a. One frame: fourteen places, their shares, and a locked axis

Built from its five hops (`StraightLine.frame`, the spin rule of `CubeWalk.P`), frame `r` with axes `(a, b, c)`
reaches fourteen places, whole cells (`CubeWalk.frame_fourteen`, `frame_spread`, `frame_shares`): the two face middles
`±c` with share `1/4` each, the four edge middles `±b ± c` with `1/16` each, the eight corners `±a ± b ± c` with
`1/32` each (the share of a place is half the trace of its amplitude matrix times its adjoint; the shares sum to one).
Recomputed here exactly. The frame's moments:

| | `a` | `b` | `c` |
|---|---|---|---|
| second moment, `sum w q_i^2` | 1/4 | 1/2 | 1 |
| fourth, `sum w q_i^4` | 1/4 | 1/2 | 1 |
| fourth, `sum w q_i^2 q_j^2` | `ab` 1/4 | `ac` 1/4 | `bc` 1/2 |

Every odd moment is zero. **Every place moves one cell along `c`** (the frame's middle hop is two half-cells): for any
occupation of the fourteen places, `sum f q_c^2 = sum f`, so in each frame the stress along that frame's `c` is pinned
to the mass. The three frames turn the axes (`StraightLine.frame_turn`), so each axis is `a`, `b` and `c` once a beat.

### 3b. The beat, its moments to fourth order (the lead's question 3)

Summed over the beat's three frames, each frame's places taken independently:

- second moment `sum w q_i q_j = (7/4) delta_ij` per beat: **isotropic at second order**, from the beat's alike axes
  (`StraightLine.beat_axes_alike`: each axis gets four unit hops and one double hop);
- fourth moment `sum w q_x^4 = 7/4`, `sum w q_x^2 q_y^2 = 1` per beat, the same for every pair of axes: cubic, and
  **not isotropic at fourth order**. Isotropy needs `sum w q_x^4 = 3 sum w q_x^2 q_y^2`, here `7/4` against `3`.

Navier-Stokes needs the fourth-order tensor isotropic: the viscous stress comes from it (Wolfram 1986; Frisch,
Hasslacher and Pomeau 1986). Lattice Boltzmann meets it with D3Q15, D3Q19 or D3Q27 because those weights are chosen
for it; the walk fixes its own weights, and they do not meet it. This is the kill line the lead named, met on
paper: **with the walk's own shares, the carrier cannot give an isotropic viscosity at leading order.** Sections 3d and
3e give the size on each reading; section 3e names the route the record owes.

The coherent beat (three frames with no read between them, the amplitudes multiplied before squaring) reaches 336
places, has zero share at home (`CubeWalk.home_cancels`), and has second moments `327/256`, `67/32` and `5/4` on the
three axes: not isotropic even at second order. Taking each frame's places independently is what makes the second
moment alike; what that drops is named in section 10.

### 3c. The beat-step lattice

Taking the three frames' places independently, a beat carries a site's water to the 343 places `[-3, 3]^3`, the place
`p0 + p1 + p2` with the share `w(p0) w(p1) w(p2)` summed over the 2,744 triples (exact rationals, denominators at most
`2^15`). Its moments: share `7/512` at home; second `(7/4) delta_ij`; fourth `sum W c_x^4 = 7`,
`sum W c_x^2 c_y^2 = 51/16` for every pair (isotropy needs `153/16`); sixth `sum W c_x^4 c_y^2 = 27/2` against
`sum W c_x^4 c_z^2 = 213/16`. The shares are unchanged by the sign of any one axis and by the cyclic turn of the axes,
and not by the exchange of two axes: the beat's handedness (`CubeWalk.hexagon_six`) reaches the lattice at sixth order.

### 3d. The frame-step reading is unstable (the lead's proposal 1, in its literal form)

Read after every frame (the frame's fourteen places, then the site read keeping mass and momentum and building the next
frame's occupation, full or partial keep), the carrier is **linearly unstable on the cube's own grid**: the mode at
`k = 2 pi 13/64` along each axis grows by `1.026634` a beat (the zone's maximum, `1.02929` a beat, sits near `k = 1.296` a
cell). Derived from the exact linear map of each frame in momentum, its product over the beat, and the growth of the
full occupation under power iteration; the same at keep 0 and on the kept schedule `(sqrt 3/2, 1/sqrt 3, 0)`. The cause
is a parametric resonance: the stress of each axis is `1/4`, `1/2` and `1` of the mass in turn (3a), so the beat pumps
the sound whose phase turns by about half a turn a beat. The same reading, at the long waves, has sound at `0.76376`
cells a frame (`sqrt(7/12)`), shear decay rates per `k^2`, per frame, of `0.3337` and `0.3755` along an axis and
`0.0728` and `0.3545` along a face diagonal at `k = 2 pi/64` (min over max `0.1938`), and an odd viscosity about
colour's axis `(1, 1, 1)`: a shear wave along it turns its polarisation by `0.0722 k^2` a beat, with the opposite sign
on the mirror image. **Killed on paper**: a read after every frame does not make a fluid of the walk's frames. G2
recomputes the growth.

### 3e. The beat-step reading: what it keeps, and the size of its anisotropy

Read once a beat (section 4), the carrier is stable: no growing mode on a `17^3` scan of the zone at keep 0, and none
at the 160 wavevectors sampled along five directions on FRESH (the largest growth `0.975` a beat). At the staked
`k = 2 pi/64`:

| quantity | KEPT (keep 0) | FRESH (keep `3 sqrt 3/8`) | D3Q19 control (keep 0) | coherent weights |
|---|---|---|---|---|
| sound along x, cells a beat | 1.324115 | 1.381283 | 0.577428 | 1.130708 |
| shear decay per `k^2`, along x (two polarisations) | 0.911615, 0.911659 | 4.660674, 4.663966 | 0.166634, 0.166728 | 0.739108, 0.811075 |
| along the face diagonal `(1, 1, 0)` | 0.544536, 0.911492 | 2.783293, 5.152177 | 0.166786, 0.166815 | 0.602649, 0.978977 |
| along the body diagonal `(1, 1, 1)` | 0.666696, 0.666700 | 3.807232, 3.807240 | 0.166663, 0.166672 | 0.602968, 0.765058 |
| min over max of the six | **0.597302** | 0.540217 | **0.998916** | 0.615590 |
| two-wavevector gap along x (`n = 1, 2`) | 0.31 % | 40.7 % | 0.009 % | |

At long waves: sound `sqrt(7)/2 = 1.322876` cells a beat, alike in every direction; shear viscosity along an axis
`(51/16)/(7/4)/2 = 51/56 = 0.9107` cells squared a beat at keep 0; along the face diagonal the slow polarisation has
`(A - B)/(2B) = 61/102 = 0.598` of it and along the body diagonal `A/(3B) = 112/153 = 0.732`, with `A = 7` and
`B = 51/16` from 3c (Chapman-Enskog on one lattice; the table's finite-`k` values agree). No odd viscosity at leading
order: the fourth moments are fully symmetric. The FRESH arm is not hydrodynamic on the cube's grid: its longest shear
wave has a mean free path of `0.35` of its inverse wavenumber, and the rate per `k^2` moves by 40.7 % from `n = 1` to
`n = 2`.

**The central-limit route, owed.** With `N` beats between reads (the frames' places still taken independently), the
second moment is `(7N/4) delta_ij` and the fourth cumulant grows as `N`: the face-diagonal ratio is
`1 - 41/(2 (49 N + 2))`, `0.598` at `N = 1`, `0.795` at 2, `0.896` at 4, `0.948` at 8. The walk's displacement law tends
to an isotropic Gaussian, whose Hermite quadrature on the cubic grid is the D3Q27 lattice (He and Luo 1997; Shan, Yuan
and Chen 2006). What in the walk sets `N` and the cell of that coarse lattice is the derivation owed for an isotropic
viscosity (WATER-WALK-2).

### 3f. The read's class floors the viscosity

`Read.lean` holds the read for keeps `0 <= e <= 1`, and `Read.read_mixture` writes it as the mixture of doing nothing
(`cos^2 theta`) and the half-turn about its line (`sin^2 theta`). With the conserved part as the line, that is the
Bhatnagar-Gross-Krook relaxation with rate `1 - e`, so the class gives rates from 0 to 1 and never the over-relaxation
(rate above 1) that lattice Boltzmann uses for low viscosity: on WW-B the viscosity along an axis is at least `51/56`
cells squared a beat. The forced reader is at that floor: one whole bit a beat is keep 0. Mapped to the cube (cell
`1000/64 = 15.625` m; the beat `0.013966` s from the sound speed `sqrt(7)/2` cells a beat at water's `1480 m/s`; the
cube's gravity then `1.2246e-4` cells a beat squared, within `0.3 %` of the staked `2^-13`), the floor is
`1.59e4` m squared a second against water's `1.0e-6`. The cube's first sloshing mode (length 64, depth 32, `k = pi/64`)
has `omega = 2.344e-3` a beat and the viscous damping `2 nu k^2 = 4.389e-3` a beat (Lamb): whatever surface WW-B is
given, that mode dies within a period, and with the forced reader the cube's water does not slosh. `Read.read_mixture`
holds at every angle, and past the quarter turn it weights the half-turn above doing nothing (keep below zero, the
over-relaxation); whether that is a read of the record's class is the research lead's to rule.

### 3g. The force: owed

The record gives no body force on the walk. The drive changes the frame and leaves the momentum
(`Drive.driven_frame_scaled_mode`; step 10, "Nothing is pushed"); a contact turns the walk exactly when its kick is
proportional to the thing's mode (`ForcedThree.kick_proportional_is_turn`), and a weight kicks every mode by the same
amount, which is proportional to no mode. Gravity's strength on the walk is campaign 19 (`CAMPAIGNS.md`) and the
gravitational equations are GANTT E4 to E5; `conformance/gravity/` holds gauge and two-plus-one bridges, no body force.
**Line E applies the scene's weight as the impulse `-rho g` added to each site's momentum at the read**, named the
scene's and owed as the walk's; line E reads how the carrier balances an applied weight against its own pressure,
not a derivation of gravity.

### 3h. Mass

The walk's own conserved current (Theorem 4.5, `WalkCurrent.local_law`, `beat_local_law`, `normSq_total_beat`) is the
coherent walk's norm density. The carrier's mass is kept by two things of its own: the travel moves values without
changing them, and the read's equilibrium sums to the site's mass (the read keeps the count, `Read.count_kept`'s form).
Trace preserving: yes, by construction; line A reads the arithmetic. The solver WW-B replaces does not keep its water
(section 2, item 7): its losses come from its storage and its rules, and WW-B's travel and read have neither.

### How the numbers were derived

Moments: exact rational arithmetic over the frames built from their five hops. Rates and speeds: the carrier's linear
map in momentum (each population multiplied by `exp(-i k . c)` for its travel, then the read), its hydrodynamic block
taken on `(rho, j)`, eigenvalues by the characteristic polynomial; per beat, rate `-ln|lambda|/k^2`, speed
`arg(lambda)/|k|`. Checked on D3Q27 and D3Q19, where it returns `nu = (1/3)(1/(1 - e) - 1/2)` to `1e-4` at keep 0
and 1/2. Stability: the largest `|lambda|` over the zone, and power iteration on the full occupation. The column of
line E: the one-dimensional steady state iterated to rounding. Numerical uncertainty of the tabled values: below
`1e-6` (distinct eigenvalues); G2 recomputes every value at `1e-6` relative.

## 4. The carrier WW-B, exactly

- **Grid.** Sites are cells of the cube's grid, `64^3` (262,144), periodic unless a wall is named.
- **State at a beat's boundary.** Each site holds 4 numbers, its mass `rho` and momentum `j` (lattice units: cells,
  beats). On the FRESH arm it also holds the non-equilibrium stress `Pi_neq` (6 numbers more).
- **The places and shares.** `W_c` for the 343 places `c` in `[-3, 3]^3`: the product shares of 3c, read off the three
  frames' five hops each (G1). `cs2 = 7/4`.
- **The read** (at the beat's end, at every site): the site reader shared by the site's occupants keeps the site's
  `rho` and `j` and leaves the occupation `f_c = W_c (rho + (c . j)/cs2) + e g_c(Pi_neq)`, with `e = 0` on KEPT and
  `e = 3 sqrt 3/8` on FRESH, `g_c` the second-order reconstruction of the stress on the 343 places (Latt and Chopard
  2006; the Gram matrix of the six functions `c_i c_j - cs2 delta_ij` in the share-weighted inner product). The
  equilibrium is linear in `j`: the convective term `rho u u` is not in -1 (section 13).
- **The travel** (the beat): the occupation at `x` arrives at `x + c`. New `rho(x) = sum_c f_c(x - c)`,
  `j(x) = sum_c c f_c(x - c)`; on FRESH, `Pi_neq` from the arrived occupation minus `rho cs2 delta`.
- **The force** (line E only): after the travel, `j_z <- j_z - rho g` at every site, `g = 2^-13`.
- **Walls** (line E only): specular, at `z = -1/2` and `z = 63.5`, by images: a source beyond a wall is the mirror site
  with `j_z` negated. Exact for these shares, which do not change with the sign of `c_z`; mass is kept exactly.
- **Arithmetic.** Binary64, every operation rounded to nearest even and never fused; the 343 places summed in the
  lexicographic order of `(c_x, c_y, c_z)`.
- **The scene's mapping** (printed, deciding nothing): cell `15.625` m, beat `0.013966` s, `g = 2^-13`, sound `1480 m/s`.

## 5. The lines, exactly one answer each

Every line's answer is the first that applies: the line's VOID answer when any gate of section 6 is red; then its
regions. Each region is the derived cell widened by the reading's own uncertainty (the margin), and its edges are the
thresholds. The tables and regions are in the `prereview` block at the end, checked by `Audit/prereview_check.py`.

**Line A, mass.** Quantity: the largest, over the staked runs, of `|M_T - M_0| / (M_0 T)`, `M` the total mass as a
compensated sum, `T` the run's beats. The carrier's bound: the read and travel round at most `2^11` times a site a beat
(G4), so `|dM|/(M T) <= 2^11 2^-53 = 2^-42`. A-KEPT in `[0, 2^-42 + 2^-49]`; A-LEAK above. Hypotheses: KEPT (the read
keeps the count) against DROPPED (a read keeping `1 - 2^-30` of each site's count a beat, landing at `2^-30`). The
contrast: the generic solver WW-B replaces loses about a third of its water and ice in 1,000 steps (section 2, item 7),
while line A reads WW-B's total to rounding, as the walk's own conserved current keeps the coherent walk's total
exactly (Theorem 4.5, `WalkCurrent.normSq_total_beat`).

**Line B, momentum at the read** (the water is a set). Quantity: the largest, over sites, beats and components, of
`|sum_c f_c c_i - j_i| / (rho u0)` for the occupation the read leaves, `u0 = 2^-10` cells a beat the staked amplitude.
Bound: `2^11` roundings, `|c_i| <= 3`, so `3 2^-32`. B-SITE in `[0, 3 2^-32 + 2^-38]`; B-LOST above. Hypotheses: SITE
(the site reader keeps the joint's momentum) against LONE (each occupant read alone about colour's axis at keep 0, as
`Read.read` does to a flavour vector: the momentum across the axis is lost; on the staked wave, `j` along y, the defect
is `2/3`).

**Line C, isotropy of the shear viscosity** (KEPT). Quantity: `R`, the least over the largest of the six shear decay
rates per `k^2`, at `k = 2 pi/64` along `(1,0,0)`, `(1,1,0)`, `(1,1,1)`, both polarisations, each from the hydrodynamic
transfer of the plane-wave runs over beats 1 to 256. C-ANISO in `[0.59718, 0.59742]` (the walk's beat-step, 3e);
C-ISO at `0.99880` and above (water's isotropy as the D3Q19 control reads it at the same `k` on this instrument:
`0.998916`); C-OTHER between. C-ANISO is the kill of the claim that this carrier computes water's viscous stress.

**Line C2, the reader's kind.** Quantity: the polarisation-averaged shear decay rate per `k^2` at `k = 2 pi/64` along x,
FRESH over KEPT. C2-MATTERS in `[5.1110, 5.1175]` (derived `5.114230`; `4.706444` at long waves, `(1 + e)/(1 - e)`);
C2-NEUTRAL in `[0.996, 1.004]` (the two readers leave the same stress); C2-OTHER else. The FRESH arm is kinetic at this
`k` (3e), so this is a ratio of the box's longest shear wave's decay, not of two viscosities.

**Line D, sound** (KEPT). Quantity: the phase speed, cells a beat, of the density wave at `k = 2 pi/64` along x, from
the same transfer. D-MET in `[1.32400, 1.32423]` (derived `1.324115`); D-MISS else. Rivals: COHERENT `1.130708` (the
coherent beat's weights), STANDARD `0.577428` (`cs2 = 1/3`, the D3Q19 control), LIGHT `3` (the walk's front along an
axis, three cells a beat). The speeds along `(1,1,0)` and `(1,1,1)`, derived `1.325172` and `1.326068`, are printed.

**Line E, weight** (KEPT, the walled column). Quantity: the least-squares slope of `-ln rho(z)` over `z` in `[8, 55]`
at beat `2^15`, divided by `g = 2^-13`. E-MET in `[0.5714276, 0.5714297]` (derived `0.5714286349`; `4/7 = 1/cs2` at
long waves); E-MISS else. Rivals: COHERENT `0.8000002165`, STANDARD `3`. The column settles: its slowest mode decays by
`0.998645563` a beat, so `2^15` beats leave `exp(-44)` of the start.

**The runs.** Lines A to D: four plane-wave starts per direction (one in `rho`, one in each component of `j`, amplitude
`u0`, at rest otherwise), 256 beats each, on `64 x 1 x 1` (x), `64 x 64 x 1` (face diagonal) and `64^3` (body
diagonal), each box tied to `64^3` bit for bit by G6; line C2 on `64 x 1 x 1` after 64 beats of settling; line E on the
`1 x 1 x 64` column. A and B read on every run.

**The campaign's reading.** A-KEPT, B-SITE, D-MET and E-MET with C-ANISO: the walk's set keeps water's mass, momentum,
sound and weight on the cube's grid, and its viscous stress is not water's (`0.597` of the axis value on the face
diagonal). C-ISO or C2-NEUTRAL contradicts a derivation and goes to the research lead before anything else is read.

## 6. Gates, each with a planted fault it must convict

All before any staked read; a red gate gives every line its VOID answer. A gate FAILS (reads red) if its check is not
met or its plant is not convicted. Each plant is nonzero in the sector its gate reads, named in the last column.

| gate | what it checks | planted fault | the plant is nonzero in |
|---|---|---|---|
| G1 places | the referee builds each frame from its five hops and reads the fourteen places with shares `1/4`, `1/16`, `1/32`; the 343 product shares (home `7/512`, sum 1, moments of 3c) and the coherent beat's 336 (home 0); EXACT, as rationals | frame 0's middle hop of one half-cell instead of two | the `c` displacement of frame 0's places |
| G2 derivation | the referee's own momentum-space map of each arm gives every derived value of section 5 and the frame-step growth `1.026634` within `1e-6` relative; written by an author who has not read section 3 | the face share `1/4` replaced by `3/16`, the corner share raised to keep the sum 1 | the second moment, and so the sound speed |
| G3 bit for bit | the WebAssembly kernel, the Rust referee and the WGSL layout give identical bytes of `(rho, j)` on `64^3` after 16 beats from each staked start; EXACT | (a) a fused multiply-add in the sum over places; (b) one site's places summed in reverse order | (a) and (b): the lowest bits of a site's sums |
| G4 regime | every occupation `f_c` stays at or above zero in every staked run, and the read's rounding count is at most `2^11` a site a beat (printed from the instrument's operation list) | a start of amplitude `2^-1` cells a beat | the occupations' sign |
| G5 control | the D3Q19 lattice (Qian, d'Humières and Lallemand 1992), one step a beat, keep 0: shear rate per `k^2` along x at `k = 2 pi/64` equal to `0.166681` (the two polarisations' mean) within `1e-6` | D3Q19 with its edge share doubled and its rest share lowered to keep the sum 1 | the edge shares |
| G6 reduced boxes | the `64 x 1 x 1`, `64 x 64 x 1` and `1 x 1 x 64` runs equal the `64^3` runs of the same starts bit for bit for 16 beats; EXACT | one site of a `64^3` start moved by one unit in the last place | that site's value |
| G7 counts | every gate and line prints its count of site-beats computed, and a count of zero is red (M-VACUOUS-SUCCESS) | a line run for zero beats | the count |

The plants of the lines, each on the carrier of record with one change (M-PLANT-OBS): P-A, the read keeping
`1 - 2^-30` of each count a beat (lands `9.313e-10` against A-KEPT's `2.29e-13`); P-B, the lone read (lands `2/3`);
P-C, the D3Q19 control in place of the walk's shares (lands `0.998916`, in C-ISO); P-C2, the FRESH arm with keep 0
(lands `1`, in C2-NEUTRAL); P-D, the coherent beat's weights (lands `1.130708`, out of D-MET); P-E1, the weight doubled
(lands `1.1428572753`); P-E2, the coherent weights (lands `0.8000002165`). A line's plant that does not land where its
row says fails its line, and that line reads VOID.

## 7. What would kill it

On paper already: the frame-step reading (3d), fourth-order isotropy with the walk's own shares (3b, 3e), and a cube
water with water's viscosity under the read's class (3f). From the runs: A-LEAK (the carrier does not keep mass),
B-LOST (the read does not keep the joint's momentum), D-MISS (the sound is not the beat's), E-MISS (the column does not
balance its weight with `cs2 = 7/4`). C-ANISO is expected and kills the claim that WW-B computes water's viscous
stress; it does not reopen the laws the other lines keep.

## 8. The instrument, named now and built after the freeze

- **Kernel tier**: hand-written WebAssembly, a new tier forked onto pages of its own (`CLAUDE.md`, "Kernel and
  referee"), `engine/kernel/src/w0_waterwalk.wat`: the 343-place gather of `(rho, j)` and the read, binary64.
- **Referee**: Rust, 2 files: `engine/crates/holon-kernel-ref/src/water_walk.rs` (real space, bit for bit) and
  `engine/crates/holon-kernel-ref/src/water_walk_fourier.rs` (G1 and G2: places from the hops, the momentum-space map).
- **GPU layout**: WebGPU, `engine/kernel/wgsl/water_walk_main.wgsl`, binary64 emulated in u32 on the library of
  `WGSL_RESULTS.md` (no float type in the shader), one invocation per site of the `64^3` grid, two buffers of
  `(rho, j)` (8 MiB each); bit for bit with the kernel (G3). The tier's first WebGPU kernel is serial; this one is
  parallel by site.
- **Gates and reads**: Node, `conformance/water_observatory/water_walk1/gates.mjs` and `read.mjs`; outputs as TSV with
  every number at 17 significant digits (M-FORMAT-FLOOR).
- Device class: binary64 everywhere, emulated on the GPU, so the bytes do not depend on the device (M-DEVICE-CLASS).

## 9. What the Lean spine settles, and what it does not (M-SPINE-UNREAD)

| theorem | settles | what the run measures that it does not |
|---|---|---|
| `StraightLine.step1_one_cell_per_frame`, `cone_frame` | a frame's reach is one cell; the carrier's places are within one cell a frame, three a beat | nothing about a set |
| `StraightLine.frame_turn`, `beat_axes_alike` | the axes turn each frame; every axis gets the same hops on the beat | that the set's sound is alike in every direction (line D, three directions printed) |
| `CubeWalk.frame_in_cell`, `frame_fourteen`, `frame_spread`, `frame_shares` | the fourteen places and their shares | G1 rebuilds them; no line tests them |
| `CubeWalk.hexagon_six`, `home_cancels` | the beat's handedness; the coherent beat's zero at home | the plants that use the coherent weights; the sixth-order handedness is printed, not graded |
| `WalkCurrent.local_law`, `beat_local_law`, `normSq_total_beat`, `matterRun_local_law` | the coherent walk's exact local conservation, with reads that keep the inner product | line A reads the carrier's mass, which these do not cover |
| `Read.read_axis`, `read_across`, `dot_read`, `read_fixes_iff`, `read_mixture`, `count_kept`, `read_contracts` | the read's form for one line in three dimensions | the site read is that form with the conserved subspace as its line; that generalisation is not in Lean (owed, `read_subspace`) |
| `ReadWidth.one_bit_iff`, `quarter_turn`; `ReadStack.kept_three_thirds`, `fresh_three_thirds` | keep 0 is one whole bit; three thirds on one kept reader make it, on fresh readers leave `3 sqrt 3/8` | line C2 reads what that difference does to the set's stress |
| `LocalState.siteBeat_eq`, `site_N2`, `site_walk_not_lone` (Theorem 2.29) | the shared site reader reads the sum of its occupants, a joint; shared readers leave the set in a state private ones do not | line B reads the site read against the lone read on the set's momentum |
| `Meeting.meet_whole`, `meet_along`; `Contact.beat_contracts` | a meeting keeps the pair's whole and each side's part along the line; a beat never lengthens | nothing in -1 |
| `Drive.driven_frame_scaled_mode`, `walk_adds`; `ForcedThree.kick_proportional_is_turn` | the drive scales the mode; a kick is a turn exactly when proportional to the mode | used for 3g only: the force is owed |

**Hypotheses constructed.** The stake constructs the frames from their five hops and the beat in its order, which are
the whole of what `frame_fourteen`, `frame_shares` and `beat_axes_alike` assume. It does not construct the hypotheses of
`WalkCurrent` (its read keeps the inner product; the site read is a contraction), of `Read` (a unit line in three
dimensions; the site read acts on 343 occupations), or of `ReadStack` (a reader bit: the population carrier holds no
reader, only the keep its schedule gives). `kick_proportional_is_turn` holds on the walk's turns (`walk_adds`
constructs `AddsAngles`); the stake uses its "only when" for a uniform kick. So the stake tests nothing the spine has
proved: it reads the set, which no theorem of the spine states.

## 10. The three relational rows

**M-LONE-READ-FOR-A-JOINT.** DISCHARGE: the set is staked, and one thing alone cannot hold what is staked. A lone
walker's state moves by a fixed linear map (its travel and its own read), and a read of one walker about a fixed line
loses the part of its momentum across that line (`Read.read_across`); the water's momentum at a site is the occupants'
sum, which only a read shared by the occupants can keep (`LocalState.siteBeat_eq`, `site_N2`: the site reader reads the
sum, a joint; `site_walk_not_lone`). Line B measures it: the lone read leaves a defect of `2/3` of the staked wave's
momentum (its largest component) a beat, the site read none to `3 2^-32`. Every line reads the set's fields (`rho`, `j`,
`Pi` at a site, or their waves over the whole grid), never one occupation. The convective term, quadratic in the joint's
velocity, is the joint's too, and -1 does not read it (section 13). RelationalEndToEnd's no-gos
(`frame_boundary_schedule_one_class`, `rank_one_no_CP`) concern one-body read schedules and CP; this plan searches no
schedule and reads no CP.

**M-READER-LEFT-OUT.** DISCHARGE: the reader is the site reader shared by a site's occupants (Definition 1.10). On KEPT
it is kept across the beat, turned a third of the quarter turn a frame and written whole at the beat's end (keep 0);
on FRESH it is new each frame, and three thirds leave `3 sqrt 3/8` unwritten. What each drops, with its record: KEPT
drops, at the beat's end, every part of the occupants' occupation beyond the equilibrium of their joint mass and
momentum, and within the beat the coherence between frames (the carrier takes each frame's places independently: the
coherent beat's zero at home and its uneven second moments are dropped, and plants P-D and P-E2 show that dropping it
moves sound by `0.193` cells a beat and the column's slope from `4/7` to `4/5`); FRESH keeps `3 sqrt 3/8` of the stress
and drops every moment above the second. Measured by line C2: the fresh reader's water decays its longest shear wave
`5.114` times as fast and is not a fluid on the cube's grid (two-wavevector gap 40.7 % against KEPT's 0.31 %). The
record's forced reader is the kept one; the population carrier holds no reader bit, only its keep, and that is named
here as what it leaves out.

**M-JOINT-NOT-MEASURED.** DISCHARGE: what the occupants hold together is their mass, momentum and stress. On KEPT a
proof shows two are enough at each beat's boundary: the read writes the whole bit, so the occupation there is the
equilibrium of `(rho, j)` exactly, and lines A to E read those. Three reads, each with its direction or its reader
changed, are taken and read together: the shear wave along three directions, joined in one number, `R` (line C); the two
readers, joined in C2. The stress `Pi` is computed at every site and beat of the plane-wave runs and printed beside the
strain rate (the joint's stress read directly; printed, not graded in -1). Correlations among three or more sites are
measured by nobody here, and the stake says so.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET,
M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-REGIME,
M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS, M-FORMAT-FLOOR, M-VACUOUS-SUCCESS, M-BAR-FROM-THE-READ, M-LEGS-SHARE-A-FOOT,
M-FOREIGN-DOMAIN-CORROBORATION, M-INSTRUMENT-NOT-THE-STATEMENT, M-RETRODICTION-AS-PREDICTION, M-SCREEN-SCOPE-UNSTATED,
M-REDISCOVERY-UNCREDITED, M-NO-HEAD-TO-HEAD, M-LABEL-WITHOUT-MECHANISM, M-PINNED-AT-A-CLAMP, M-CAUSE-WITHOUT-ITS-CONTROL,
M-FIRST-HIT-TAKEN, M-VERDICT-DROPS-A-STAKE, M-VERDICT-IS-A-LITERAL, M-FLOOR-UNSTAKED, M-STALE-INSTRUMENT,
M-PROVENANCE-OVERREACH, M-NAMED-POINT-SHIFTED

| id | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-SORTS-NOT-SEPARATES | a graded quantity must separate the hypotheses it exists for, with no bar beside a cell (SEAM-NS-0's S1 astride `0.2` and `0.3`; the cube's classifier within the liquid's noise) | a viscosity bar typed near the walk's value | every line's table under two or more hypotheses, each region the derived cell widened by the margin; `Audit/prereview_check.py` checks the arithmetic |
| M-PLANT-OBS | a plant's landing is arithmetic owed on paper, on the carrier of record (SEAM-NS-0's P2 failed on paper) | plants on a synthetic fluid | every plant is the carrier with one change, its landing computed in section 3 and in the block |
| M-PLANT-SECTOR | a plant must be nonzero where its gate reads | a plant on a component the gate never sums | section 6's last column |
| M-IDLE-CALIBRATED-TIMEOUT | a reference taken in one regime and compared in another (SEAM-NS-0 spent a transverse viscosity on a longitudinal mode and a rate taken at 50 m/s and spent at 800) | the lead's sloshing reference, shallow-water theory, taken at the cube's `kh = pi/2`, where its period is `1/1.309` of the finite-depth one (28.56 s against 37.37 s for the 1 km cube) | shear rates read on shear modes, sound on the density mode; the sloshing read moved to -2 with the finite-depth law (Airy; Lamb) |
| M-REGIME | every number carries its regime | a viscosity quoted without its `k`, keep and box | every value carries `k`, the arm, the keep, the box, lattice units |
| M-VOLUME-SCALE | the box can decide the answer | reading a kinetic decay as a viscosity (FLUID-0: `L = 64` not hydrodynamic for FHP-I) | the two-wavevector gap printed per arm (0.31 % KEPT, 40.7 % FRESH); FRESH's line C2 is named a decay ratio, not a viscosity ratio |
| M-HOMOG | a site-local claim and a global one kept apart | — | the read is site-local; lines C, D, E read whole-grid waves and the column |
| M-FOREIGN-DOMAIN-CORROBORATION | a result in another domain is not evidence here; registered from this draft: lattice Boltzmann's stability and isotropy are theorems about a fixed lattice with chosen weights, and the walk's lattice turns each frame and fixes its own weights | taking "a frame is a travel and a read; lattice Boltzmann is streaming and collision" as enough | the zone's spectral radius computed before staking: the frame-step reading grows by `1.026634` a beat and is killed (3d); the isotropy computed, not assumed (3b) |
| M-FIRST-HIT-TAKEN | check a proposal at its source before staking it | staking each of the lead's nine proposals as written | each checked (section 14): one killed on paper, one owed, one moved to -2 with its reference corrected |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument must run the object named | calling WW-B "the walk" | section 1: WW-B is the walk's travel and read on occupations; section 10 names what it leaves out |
| M-LEGS-SHARE-A-FOOT | two legs sharing a source are one leg | the referee written from section 3's numbers | G2's author works from section 4's definitions alone; the shared foot (section 4) is named |
| M-CAUSE-WITHOUT-ITS-CONTROL | a cause needs the run that removes it | blaming the walk's shares for the anisotropy with no control | the D3Q19 control on the same instrument (G5, P-C) removes the shares and reads `0.998916` |
| M-NO-HEAD-TO-HEAD, M-LABEL-WITHOUT-MECHANISM, M-PINNED-AT-A-CLAMP | the cube's audit: no "better than" without a head-to-head, no label switched without its mechanism, every probe prints its realised state | calling WW-B better than the generic solver | no comparison with `fluid3d.js` is made or claimed; every run prints its realised `rho`, `j` and amplitude |
| M-CONTROL-CANNOT-FAIL | every control has a failing outcome, reachable | a control that passes by construction | each gate's FAILS condition (section 6); P-C and P-C2 land in the rival regions, so lines C and C2 can read either way |
| M-BAR-FROM-THE-READ | no bar from the read it grades | — | every bar is derived before any run: arithmetic bounds (A, B), the carrier's own linear map (C to E), the D3Q19 control (C-ISO) |
| M-RETRODICTION-AS-PREDICTION | a value derived before the run is not a prediction about nature | calling C-ANISO a discovery about water | the lines confirm derivations on the certified kernel; the physical findings are the derivations of section 3, named as derived |
| M-SCREEN-SCOPE-UNSTATED, M-REDISCOVERY-UNCREDITED | a search states its scope; a rediscovery is credited | "new" for lattice Boltzmann | section 2's scope; section 12 credits each convergent finding |
| M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET | read the spine; say which hypotheses are constructed | testing the frame's shares, which `frame_shares` proves | section 9 |
| M-VACUOUS-SUCCESS, M-VERDICT-DROPS-A-STAKE, M-VERDICT-IS-A-LITERAL | counts asserted; every line reported; verdicts computed | a headline on line C only | G7; the results list all six lines; each answer is a condition on a printed number |
| M-FLOOR-UNSTAKED, M-FORMAT-FLOOR | every graded quantity has a floor; full precision | margins typed | each margin's reason in the block; outputs at 17 significant digits |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | a number needs its instrument's commit; a pin names only what it measured | citing the scratch derivation as banked | the preamble says the scratch is not banked; G2 is the banked recomputation |
| M-NAMED-POINT-SHIFTED | a named point is not that point on the lattice | calling the carrier "incompressible water" | the carrier is weakly compressible, `cs2 = 7/4`; line E reads the exponential column, `4/7 g` |

Judged not to apply: M-GAUGE-LAUNDER, M-LOOP-BLIND, M-BARE-CHARGE (no gauge field, holonomy or charge); M-COND-PROBE
(the read is in the step, not applied after it); M-EMPTY-SECTOR (every start is a named nonzero wave);
M-TRUNCATION-AS-ERRORBAR (no variational truncation); M-KILL-DISSOLVED (no amendment); M-PARITY-PROTECT (the word
is the name of the cube's backend check, `fluid3d_parity.mjs`; no parity sector is read).

## 12. Credits, each a convergent finding

Arriving at lattice Boltzmann from the walk is a convergent finding, credited by name. Bibliographic details are from
memory and were not re-read for this draft; the review checks them.

- Frisch, Hasslacher and Pomeau, Phys. Rev. Lett. 56, 1505 (1986): the lattice gas and its fourth-order isotropy;
  Wolfram, J. Stat. Phys. 45, 471 (1986): the tensor conditions; Hardy, Pomeau and de Pazzis, J. Math. Phys. 14, 1746
  (1973): the square lattice's anisotropy, the position the walk's shares are in; d'Humières, Lallemand and Frisch,
  Europhys. Lett. 2, 291 (1986): three-dimensional isotropy from four. The mesh tier credits the first, third and
  fourth (`LG_PREREG.md`).
- McNamara and Zanetti, Phys. Rev. Lett. 61, 2332 (1988); Higuera and Jiménez, Europhys. Lett. 9, 663 (1989): lattice
  Boltzmann; Qian, d'Humières and Lallemand, Europhys. Lett. 17, 479 (1992): the relaxation on D3Q15 and D3Q19, the
  control of G5; Bhatnagar, Gross and Krook, Phys. Rev. 94, 511 (1954): the relaxation `Read.read_mixture` has the form
  of; Chapman and Cowling (1939): the expansion of 3e; Latt and Chopard, Math. Comput. Simul. 72, 165 (2006): the
  regularized carry of the FRESH arm.
- He and Luo, Phys. Rev. E 56, 6811 (1997); Shan, Yuan and Chen, J. Fluid Mech. 550, 413 (2006): lattice weights as a
  quadrature of the Maxwellian, the central-limit route of 3e.
- Succi and Benzi, Physica D 69, 327 (1993): the Dirac equation as streaming and a unitary collision, the walk's frame
  in their form; Meyer, J. Stat. Phys. 85, 551 (1996): quantum lattice gases (in `PRIOR_ART.md`, quantum walks);
  Bialynicki-Birula, Phys. Rev. D 49, 6920 (1994), and the walk itself, Cedzich, Joye, Werner and Werner (row C1 of
  `PRIOR_ART.md`); Dellar, Lapitski, Palpacelli and Succi, Phys. Rev. E 83, 046706 (2011), the isotropy of
  three-dimensional quantum lattice Boltzmann schemes (in `PRIOR_ART.md`, not read; owed by campaign 114).
- Madelung, Z. Phys. 40, 322 (1927): one walker's wave as a fluid, inviscid; a lone walker's fluid is Madelung's, not
  water.
- Rau, Phys. Rev. 129, 1880 (1963); Scarani, Ziman, Štelmachovič, Gisin and Bužek, Phys. Rev. Lett. 88, 097905 (2002):
  the fresh reader as a collision model (the paper's credit).
- Avron, Seiler and Zograf, Phys. Rev. Lett. 75, 697 (1995); Avron, J. Stat. Phys. 92, 543 (1998); Braginskii (1965):
  odd viscosity, the form of the frame-step reading's turn about colour's axis (3d).
- Airy (1845) and Lamb, Hydrodynamics (1932): waves at finite depth and their viscous damping, `2 nu k^2` (3f).
- Named for WATER-WALK-2, not used here: Guo, Zheng and Shi, Phys. Rev. E 65, 046308 (2002), forcing; Körner and
  co-authors, J. Stat. Phys. 121, 179 (2005), the free surface; Appert and Zaleski (1990) and Rothman and Keller (1988),
  as the mesh tier's EDGE-0 credits them; Salmon (1999) and Zhou (2004), shallow water on a lattice.

## 13. What it does not claim

That WW-B is the coherent walk (it is the walk's travel and read on occupations, section 10); that the frame's places
are taken independently by the walk itself (a reading, whose cost is measured by P-D and P-E2); that WW-B computes
water's viscous stress (derived otherwise, line C); the free surface, sloshing and its period (WATER-WALK-2, with the
finite-depth law); the convective term `rho u u` and any flow at finite amplitude; turbulence; ice, clouds, rain and
the mW molecular level; that the weight of line E is the walk's (owed, 3g); any physical unit beyond the printed mapping;
that any number here is proved in Lean (each is computed); that WW-B is better or worse than the generic solver (no
head-to-head); anything about the 256 by 256 shallow-water solver of `km_world.rs`, which stays as it is; that the
central-limit route gives isotropy at any finite `N` the cube can hold.

## 14. The lead's nine proposals, checked

1. Frame and read as streaming and collision: the read's form is the relaxation's (3f, stands); a read after every
   frame is unstable on the walk's frames (3d, killed on paper); the read once a beat stands (WW-B).
2. The collision as the site reader shared by the occupants: stands; kept or fresh and what each drops, section 10.
3. The velocity moments: isotropic at second order on the beat, not at fourth (3b); the carrier cannot give an
   isotropic viscosity with the walk's own shares; the route owed is named (3e).
4. Mass: kept by the read's construction, trace preserving (3h); line A reads it.
5. The body force: owed (3g); applied as the scene's at the read in line E.
6. The reads: (a) to (d) as lines A to D with derived bars; (e)'s hydrostatic profile as line E; the first sloshing mode
   needs a free surface WW-B does not hold, and its reference at the cube's depth is the finite-depth law, not
   shallow-water theory (`1.309` in period at `kh = pi/2`): WATER-WALK-2's, with the floor of 3f predicting it dies
   within a period under the forced reader.
7. The instrument: section 8.
8. Not claimed: section 13.
9. Credits: section 12.

## 15. Before the freeze

For the reviewer, first: (i) whether WW-B is the right reading of the forced reader for a set, against the frame-step
reading 3d kills; (ii) the independence of the frames' places (P-D, P-E2 measure its cost; the coherent alternative is
anisotropic at second order); (iii) the regularized carry on FRESH; (iv) every derived value, recomputed off the staked
`k`; (v) whether 3f's floor goes to the lead as a ruling on reads past the quarter turn. After the review: the mend,
`Audit/prereg_audit.py`, then the freeze, each committed alone.

```prereview
[
 {"kind": "stake", "id": "A", "quantity": "mass: max over staked runs of |M_T - M_0| / (M_0 T), per beat",
  "margin": 8.881784197001252e-16,
  "margin_reason": "the read's own rounding: M_0 and M_T are compensated sums, error at most 2u each (u = 2^-53), divided by T >= 1; 2^-50",
  "regions": [{"name": "MET", "hi": 2.291500322826323e-13}],
  "separates": [["KEPT", "DROPPED"]],
  "table": [{"hypothesis": "KEPT", "label": "the read keeps the count; at most 2^11 roundings a site a beat", "reads": [0.0, 2.2737367544323206e-13], "expect": "MET"},
            {"hypothesis": "DROPPED", "label": "a read keeping 1 - 2^-30 of each site's count a beat", "reads": 9.313225746154785e-10, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-A", "stake": "A", "lands": 9.313225746154785e-10, "must": {"lo": 1e-11, "hi": 1e-08}},
 {"kind": "stake", "id": "B", "quantity": "momentum at the read: max over sites, beats, components of |sum_c f_c c_i - j_i| / (rho u0), u0 = 2^-10",
  "margin": 9.094947017729282e-13,
  "margin_reason": "the defect is itself computed in binary64 from 343 terms of size at most 3 rho; its rounding relative to rho u0 is below 2^-40",
  "regions": [{"name": "MET", "hi": 7.021299097687006e-10}],
  "separates": [["SITE", "LONE"]],
  "table": [{"hypothesis": "SITE", "label": "the site reader keeps the joint's momentum; 2^11 roundings, |c_i| <= 3: 3 2^-32", "reads": [0.0, 6.984919309616089e-10], "expect": "MET"},
            {"hypothesis": "LONE", "label": "each occupant read alone about (1,1,1)/sqrt 3 at keep 0; wave with j along y", "reads": 0.6666666666666666, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-B", "stake": "B", "lands": 0.6666666666666666, "must": {"lo": 0.5, "hi": 0.9}},
 {"kind": "stake", "id": "C", "quantity": "R: least over largest of the six shear decay rates per k^2 at k = 2 pi/64 along (1,0,0), (1,1,0), (1,1,1), KEPT",
  "margin": 0.0001,
  "margin_reason": "the read's transfer from 256 beats of a linear carrier in binary64, and the referee's eigenvalues, each well below 1e-6; 1e-4 also covers a different but exact choice of window",
  "regions": [{"name": "ANISO", "lo": 0.59718, "hi": 0.59742}, {"name": "ISO", "lo": 0.9988}],
  "separates": [["WALK", "ISO"]],
  "table": [{"hypothesis": "WALK", "label": "WW-B KEPT, the walk's product shares (3e)", "reads": [0.597301, 0.597303], "expect": "ANISO"},
            {"hypothesis": "ISO", "label": "an isotropic viscous stress, as the D3Q19 control reads it at the same k", "reads": [0.998915, 0.998917], "expect": "ISO"}]},
 {"kind": "plant", "id": "P-C", "stake": "C", "lands": 0.998916, "must": "ISO"},
 {"kind": "stake", "id": "C2", "quantity": "the shear decay rate per k^2 at k = 2 pi/64 along x, averaged over polarisations, FRESH over KEPT",
  "margin": 0.002,
  "margin_reason": "FRESH's non-hydrodynamic modes decay by at least 0.65 a beat; after 64 beats of settling and 256 read, the ratio's own error is below 1e-6; 0.002 covers the window choice",
  "regions": [{"name": "MATTERS", "lo": 5.111, "hi": 5.1175}, {"name": "NEUTRAL", "lo": 0.996, "hi": 1.004}],
  "separates": [["MATTERS", "NEUTRAL"]],
  "table": [{"hypothesis": "MATTERS", "label": "fresh readers leave 3 sqrt 3/8 of the stress unwritten (3e)", "reads": [5.11413, 5.11433], "expect": "MATTERS"},
            {"hypothesis": "NEUTRAL", "label": "the reader's kind drops nothing the stress keeps", "reads": 1.0, "expect": "NEUTRAL"}]},
 {"kind": "plant", "id": "P-C2", "stake": "C2", "lands": 1.0, "must": "NEUTRAL"},
 {"kind": "stake", "id": "D", "quantity": "sound: phase speed, cells a beat, of the density wave at k = 2 pi/64 along x, KEPT",
  "margin": 0.0001,
  "margin_reason": "the phase per beat of the transfer's sound eigenvalue in binary64, below 1e-9; 1e-4 covers the window choice",
  "regions": [{"name": "MET", "lo": 1.324, "hi": 1.32423}],
  "separates": [["BEAT", "COHERENT"], ["BEAT", "STANDARD"], ["BEAT", "LIGHT"]],
  "table": [{"hypothesis": "BEAT", "label": "cs2 = 7/4 from the beat's alike axes, at k = 2 pi/64", "reads": [1.324114, 1.324116], "expect": "MET"},
            {"hypothesis": "COHERENT", "label": "the coherent beat's weights", "reads": 1.130708, "expect": "BETWEEN"},
            {"hypothesis": "STANDARD", "label": "cs2 = 1/3 (D3Q19)", "reads": 0.577428, "expect": "BETWEEN"},
            {"hypothesis": "LIGHT", "label": "the walk's front, three cells a beat", "reads": 3.0, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-D", "stake": "D", "lands": 1.130708, "must": {"lo": 1.0, "hi": 1.25}},
 {"kind": "stake", "id": "E", "quantity": "weight: least-squares slope of -ln rho(z) over z in [8, 55] at beat 2^15, over g = 2^-13, walled column",
  "margin": 1e-06,
  "margin_reason": "the column's slowest mode leaves exp(-44) of the start after 2^15 beats; the slope's rounding in binary64 is below 1e-12",
  "regions": [{"name": "MET", "lo": 0.5714276, "hi": 0.5714297}],
  "separates": [["BEAT", "COHERENT"], ["BEAT", "STANDARD"]],
  "table": [{"hypothesis": "BEAT", "label": "cs2 = 7/4: the steady column at g = 2^-13", "reads": [0.57142862, 0.57142865], "expect": "MET"},
            {"hypothesis": "COHERENT", "label": "the coherent beat's z variance, 5/4", "reads": 0.8000002165, "expect": "BETWEEN"},
            {"hypothesis": "STANDARD", "label": "cs2 = 1/3", "reads": 3.0, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-E1", "stake": "E", "lands": 1.1428572753, "must": {"lo": 1.0, "hi": 1.3}},
 {"kind": "plant", "id": "P-E2", "stake": "E", "lands": 0.8000002165, "must": {"lo": 0.7, "hi": 0.9}},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "A": ["MET", "BETWEEN"]},
  "branches": [{"id": "A-VOID", "when": {"gate": ["fail"]}},
               {"id": "A-KEPT", "when": {"gate": ["pass"], "A": ["MET"]}},
               {"id": "A-LEAK", "when": {"gate": ["pass"], "A": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "B": ["MET", "BETWEEN"]},
  "branches": [{"id": "B-VOID", "when": {"gate": ["fail"]}},
               {"id": "B-SITE", "when": {"gate": ["pass"], "B": ["MET"]}},
               {"id": "B-LOST", "when": {"gate": ["pass"], "B": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "C": ["ANISO", "ISO", "BETWEEN"]},
  "branches": [{"id": "C-VOID", "when": {"gate": ["fail"]}},
               {"id": "C-ANISO", "when": {"gate": ["pass"], "C": ["ANISO"]}},
               {"id": "C-ISO", "when": {"gate": ["pass"], "C": ["ISO"]}},
               {"id": "C-OTHER", "when": {"gate": ["pass"], "C": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "C2": ["MATTERS", "NEUTRAL", "BETWEEN"]},
  "branches": [{"id": "C2-VOID", "when": {"gate": ["fail"]}},
               {"id": "C2-MATTERS", "when": {"gate": ["pass"], "C2": ["MATTERS"]}},
               {"id": "C2-NEUTRAL", "when": {"gate": ["pass"], "C2": ["NEUTRAL"]}},
               {"id": "C2-OTHER", "when": {"gate": ["pass"], "C2": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "D": ["MET", "BETWEEN"]},
  "branches": [{"id": "D-VOID", "when": {"gate": ["fail"]}},
               {"id": "D-MET", "when": {"gate": ["pass"], "D": ["MET"]}},
               {"id": "D-MISS", "when": {"gate": ["pass"], "D": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "E": ["MET", "BETWEEN"]},
  "branches": [{"id": "E-VOID", "when": {"gate": ["fail"]}},
               {"id": "E-MET", "when": {"gate": ["pass"], "E": ["MET"]}},
               {"id": "E-MISS", "when": {"gate": ["pass"], "E": ["BETWEEN"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "28.56", "source": "engine/crates/holon-render/tests/km_referees.rs"},
   {"value": "0.0014 %", "source": "STANCE.md"},
   {"value": "3.90625", "source": "engine/crates/holon-render/src/km_world.rs"},
   {"value": "1,454", "source": "engine/kernel/WGSL_RESULTS.md"},
   {"value": "33 %", "source": "conformance/mesh/FLUID0_RESULTS.md"},
   {"value": "1480 m/s", "source": "textbook: water's speed of sound near 20 C, about 1480 m/s (Kinsler, Frey, Coppens and Sanders, Fundamentals of Acoustics)"},
   {"value": "0.31 %", "source": "derived: WW-B KEPT, shear rate per k^2 along x at n = 1 and n = 2 of 2 pi/64, section 3e"},
   {"value": "40.7 %", "source": "derived: WW-B FRESH, the same, section 3e"},
   {"value": "0.009 %", "source": "derived: D3Q19 control, the same, section 3e"},
   {"value": "0.3 %", "source": "derived: 9.81 m/s^2 times (0.013966 s)^2 over 15.625 m against 2^-13, section 3f"}]},
 {"kind": "new_files", "paths": ["engine/kernel/src/w0_waterwalk.wat", "engine/crates/holon-kernel-ref/src/water_walk.rs",
   "engine/crates/holon-kernel-ref/src/water_walk_fourier.rs", "engine/kernel/wgsl/water_walk_main.wgsl",
   "conformance/water_observatory/water_walk1/gates.mjs", "conformance/water_observatory/water_walk1/read.mjs"]}
]
```

witness: `CIRISHolon.StraightLine.step1_one_cell_per_frame` (a frame's reach is one cell).
witness: `CIRISHolon.StraightLine.cone_frame` (the reach of one frame, every spin rule).
witness: `CIRISHolon.StraightLine.frame_turn` (each frame is the last turned one place).
witness: `CIRISHolon.StraightLine.beat_axes_alike` (every axis gets the same hops on the beat: the second moment's isotropy).
witness: `CIRISHolon.CubeWalk.frame_in_cell` (the forward piece crosses its cell).
witness: `CIRISHolon.CubeWalk.frame_fourteen` (the frame in the walk's turns).
witness: `CIRISHolon.CubeWalk.frame_spread` (the fourteen places).
witness: `CIRISHolon.CubeWalk.frame_shares` (their shares, `1/8`, `1/8`, `1/4`, `1/2` by kind).
witness: `CIRISHolon.CubeWalk.hexagon_six` (the beat's handedness).
witness: `CIRISHolon.CubeWalk.home_cancels` (the coherent beat's zero at home).
witness: `CIRISHolon.WalkCurrent.local_law` (the walk's conserved current, Theorem 4.5).
witness: `CIRISHolon.WalkCurrent.beat_local_law` (the same over the beat).
witness: `CIRISHolon.WalkCurrent.normSq_total_beat` (the total kept over the beat).
witness: `CIRISHolon.Read.read_across` (a read fades what lies across its line).
witness: `CIRISHolon.Read.read_mixture` (a read is the mixture of nothing and the half-turn: the relaxation's form).
witness: `CIRISHolon.Read.count_kept` (a read keeps the count).
witness: `CIRISHolon.ReadWidth.one_bit_iff` (keep 0 is one whole bit).
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the KEPT arm's keep).
witness: `CIRISHolon.ReadStack.fresh_three_thirds` (the FRESH arm's keep).
witness: `CIRISHolon.LocalState.siteBeat_eq` (the site reader reads the occupants' sum).
witness: `CIRISHolon.LocalState.site_walk_not_lone` (shared readers leave the set in a state private ones do not).
witness: `CIRISHolon.Drive.driven_frame_scaled_mode` (the drive scales the mode and pushes nothing).
witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn` (a kick turns the walk only when proportional to the mode).
