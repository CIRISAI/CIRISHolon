# WATER-WALK-1 stake: the water cube's water computed by the walk, read as a lattice Boltzmann fluid. FROZEN 2026-12-20 under the research lead's standing approval (the text is draft 1 with mends 1 to 3)

DRAFT 1 with MENDS 1 to 3, 2026-12-20, branch `water/walk-water-1` (worktree from `origin/main` at `c1ad14270`). Draft 1
(`50e78a2e1`, with the seen-before fact of `7095a5031`) was written by an agent of the CIRISHolon session at the research
lead's choice of that day: the 1 km water cube's water computed by the walk itself, in place of the generic
Navier-Stokes solver it runs today. One adversarial review by a reader who did not write it
(`conformance/water_observatory/WATER_WALK1_REVIEW.md`, `65f9f7c9e`) returned FREEZE AFTER MEND: three blockers, eleven
mends, three notes. This text applies every one of them in one pass (section 16 maps each to its change) and records the
research lead's ruling of 2026-12-20 on the read's class (3f). The reviewer's read of mend 1
(`WATER_WALK1_MEND1_READ.md`, `ffc33ff19`) found every finding resolved and asked for two changes of wording and one note;
mend 2 makes them (section 17), with line D2's bar taken from the arms' long-wave law at the team lead's decision,
under the research lead's standing approval to draft and freeze. The read of mend 2 (`WATER_WALK1_MEND2_READ.md`,
`2de635917`) found those resolved and asked for one more: G3 over the `128^3` boxes line D2 reads; mend 3 makes it
(section 18). The freeze is the next step, by others. No code was written into the repository for it, no instrument
exists, and no run was made on any kernel.

Every number in sections 3 and 5 was derived for this draft: moments and shares in exact rational arithmetic; rates,
speeds and growths from the carrier's linear map in momentum, its eigenvalues by Hessenberg reduction and shifted QR,
each symmetric sector apart, with closed forms where they exist (section 3, "How the numbers were derived"). Those
programs were the author's scratch and are not banked; gate G2 is the banked recomputation, by a different author, from
section 4 alone. The Lean statements cited are taken as generated at `c1ad14270`.

## WHY THIS WORK

Study's meta-goal (numbered M−1 there), "Promote sustainable adaptive coherence enabling diverse sentient beings to
pursue flourishing", is served by CIRISHolon's mission, "when two walkers meet and separate, how much of their shared
history do we need to predict what happens next?". The cube (`docs/water-cube/`) computes its water with a generic
solver, `docs/holon-draw/fluid3d.js` (MacCormack advection, Jacobi pressure projection, a volume-of-fluid surface on a
64^3 grid). **This stake serves the mission by putting the walk's travel and the forced reader in that solver's place,
and by fixing before any code what that carrier gives for water's linear laws, which of them it gives by its own
definition, where it departs from water, and what taking each frame's places independently costs.** What a set of
walkers holds beyond one walker, which is the mission's question proper, is named in section 10 and owed to
WATER-WALK-2.

## The stake block

```
task: WATER-WALK-1 (the water cube; not on GANTT.md's route to M4)
experiment: water.walk1 (a lattice Boltzmann reading of the walk's frames on the cube's 64^3 grid)
status: FROZEN 2026-12-20 under the research lead's standing approval of 2026-12-19 (the text is draft 1 with mends 1 to 3;
  read FREEZE by the independent reader of mend 3, `WATER_WALK1_MEND3_READ.md`, commit c9f4299f8). No rule, answer, bar, region,
  plant or gate changed at the freeze.
carrier: WW-B, the beat-step reading (section 4): the travel of the beat's three frames, then one read a beat by the
  site reader shared by the site's occupants, which keeps the site's mass and momentum and writes the rest
arms: IND (the frames' places taken independently, read whole at the beat's end, keep 0); COH (the coherent beat, the
  three frames' amplitudes multiplied before squaring, with its tensor equilibrium, read whole at the beat's end,
  keep 0); CARRY (IND's travel with a stress carry of keep 3 sqrt 3/8 once a beat)
control: the D3Q19 lattice on the same instrument (G5, plants P-C, P-CH)
units: lattice units, the cell and the beat; the cube's mapping printed beside every read and deciding nothing
lines: A mass audit, B momentum audit, V the forced viscosity, C and CH isotropy of the shear viscosity (IND, COH),
  C2 the stress carry, D sound, D2 sound alike in every direction on IND and COH at two wavevectors, E weight
rule.A.answers: A-VOID | A-KEPT | A-LEAK
rule.B.answers: B-VOID | B-KEPT | B-LOST
rule.V.answers: V-VOID | V-MET | V-MISS
rule.C.answers: C-VOID | C-ANISO | C-ISO | C-OTHER
rule.CH.answers: CH-VOID | CH-ANISO | CH-ISO | CH-OTHER
rule.C2.answers: C2-VOID | C2-MATTERS | C2-NEUTRAL | C2-OTHER
rule.D.answers: D-VOID | D-MET | D-MISS
rule.D2.answers: D2-VOID | D2-COST | D2-NOCOST | D2-OTHER-C | D2-OTHER-I
rule.E.answers: E-VOID | E-MET | E-MISS
expected: A-KEPT, B-KEPT, V-MET, C-ANISO, CH-ANISO, C2-MATTERS, D-MET, D2-COST, E-MET (each derived, section 3)
killed on paper before any run: the frame-step reading (a read after every frame: unstable, 3d); isotropy at fourth
  order with the walk's own shares (3b, 3c, 3e); a cube water with water's viscosity under the read's class (3f)
ruled: reads stay in the record's class, keep 0 to 1; a read past the quarter turn is not admitted (the research lead,
  2026-12-20; 3f)
owed, named: the body force (3g); the convective term, the shared-against-private read and the three-occupant parity
  (section 10); an isotropic viscosity below the floor, reading every N beats (3e, 3f); the free surface and the first
  sloshing mode; all WATER-WALK-2's
runs: section 5, "The estimator and the runs"; every run twice, the second in reversed site order, bytes compared
rerun: owed with the instrument (section 8)
```

## 1. The question, and its edges

Read as a lattice Boltzmann fluid, with the frames' travel as the streaming and the forced reader once a beat as the
collision, what does the walk give for water's linear laws on the cube's grid: mass and momentum kept at every read,
sound alike in every direction, the weight of a column, and a viscous stress alike in every direction? And what does
taking each frame's places independently cost against keeping the frames' coherence through the beat?

**The thing studied** is the walk's travel on the cube's 64^3 grid of cells, described by the occupation of the walk's
places: how much of a site's water travels to each place in a beat. **Its edges.** In: the linear response at small
amplitude, in lattice units, on periodic boxes and on one walled column. Out: the convective term, the free surface,
sloshing, turbulence, ice, clouds, rain and the mW molecular level (section 13). The thing measured is the carrier of
section 4 on the instrument of section 8; the thing named is the walk's travel and read. The linear response is held by
one walker's linear map (section 10): -1 reads what that map gives, and what a set adds is WATER-WALK-2's.

## 2. Seen before this was written (all of it)

1. **The cube.** `docs/water-cube/index.html` (the page; "1 km³ Water Cube"; the mW zoom), `docs/holon-draw/fluid3d.js`
   (header: the 64^3 GPU solver, MacCormack, Jacobi projection, VOF, ice, clouds), `km_world.rs` (header and constants:
   a 256 by 256 shallow-water solver, cells of `3.90625` m, depth 500 m, the probe calibrations), `km_referees.rs`
   (R1: the standing wave's period `2 L / sqrt(g 500)`, about `28.56` s, read to `0.0014 %`; shallow-water theory,
   right for that solver), `mw_water.rs` (by its name and the README's line), `README.md` and `STANCE.md`,
   "Engineering artifacts" (the cube is not evidence for any claim).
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
   2.28 to 2.30 and 4.5, Proposition 2.31, read where named).
7. **The cube's water is not conserved.** Measured 2026-12-20 by the WebGPU port of the cube on branch
   `water-cube/webgpu` (its first commit `dce3a2818`, since rewritten as `ec3f15f8c`; the check
   `docs/holon-draw/checks/fluid3d_parity.mjs --stats`), read in its record at `3964d74fc`,
   conformance/water_observatory/CUBE_WEBGPU_2026-12-20.md, lines 28 to 31 (not on main): water plus ice falls 32.4 %
   in 1,000 steps, from 131,231 to 88,766 on WebGL and to 88,703 on WebGPU, the two within 0.09 % of each other. With
   the liquid-level rule switched off it falls 30.4 %; with 32-bit storage in place of 16-bit it falls 12.7 %, so the
   16-bit storage causes most of the loss. `README.md` line 283 on main calls the cube's surface "mass-conserving"; that
   branch takes the word off.
8. **The review of draft 1** (`WATER_WALK1_REVIEW.md`, read whole) and its derived numbers, recomputed off the staked
   point.
9. **The read of mend 1** (`WATER_WALK1_MEND1_READ.md`, read whole): every finding resolved and every changed number
   reproduced; its verdict asked for line D2's bar and the DOI wording, with a note on CARRY's stability sample.
10. **The read of mend 2** (`WATER_WALK1_MEND2_READ.md`, read whole): those three resolved and every number rechecked;
    its verdict asked for G3 over the `128^3` boxes and the buffer size of section 8, with a note on the `k^10` bound.

**The prior-art search, scoped** (M-SCREEN-SCOPE-UNSTATED): `PRIOR_ART.md` was searched for Frisch, Hasslacher,
Pomeau, d'Humières, Lallemand, McNamara, Zanetti, Higuera, Jiménez, Qian, Succi, Benzi, Meyer, Madelung, Yepez, lattice
Boltzmann, lattice gas, BGK, Bhatnagar, Chapman, Enskog, Latt, Chopard, Guo and Shan; the tracked tree outside
`archive/` for lattice Boltzmann, lattice gas, BGK and Madelung. Found: Meyer (1996) and Dellar, Lapitski, Palpacelli
and Succi (2011, whose reading campaign 114 owes) in `PRIOR_ART.md`; the mesh tier's credits (item 4). Nothing in the
tree reads the walk's frames as a lattice Boltzmann velocity set. The search covered this tree and the credits of
section 12; each entry that has a DOI was checked against it on Crossref on 2026-12-20, and the four without one
(Chapman and Cowling, Braginskii, Airy, Lamb) were read in the editions and at the pages section 12 gives.

## 3. Derived for this draft

### 3a. One frame: fourteen places, their shares, and a locked axis

Built from its five hops (section 4), frame `r` with axes `(a, b, c) = (r, r+1, r+2)` reaches fourteen places, whole
cells (`CubeWalk.frame_fourteen`, `frame_spread`, `frame_shares`): the two face middles `±c` with share `1/4` each, the
four edge middles `±b ± c` with `1/16` each, the eight corners `±a ± b ± c` with `1/32` each; the shares sum to one.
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
for it; the walk fixes its own weights, and they do not meet it. This is the kill line the lead named, met on paper:
**with the walk's own shares, the carrier cannot give an isotropic viscosity at leading order.**

The coherent beat (three frames with no read between them, the amplitudes multiplied before squaring; the kept reader's
travel, which keeps the frames' coherence through the beat) reaches 336 places, has zero share at home
(`CubeWalk.home_cancels`), and has second moments `327/256`, `67/32` and `5/4` on the three axes, off-diagonals zero:
not isotropic even at second order. Its sound is uneven by the square root of `67/32` over `5/4`. Taking each frame's
places independently (a read in the position basis after every frame) is what makes the second moment alike; the arm
COH stakes the coherent beat beside IND, and line D2 grades the difference.

### 3c. The beat-step lattice of IND

Taking the three frames' places independently, a beat carries a site's water to the 343 places `[-3, 3]^3`, the place
`p0 + p1 + p2` with the share `w(p0) w(p1) w(p2)` summed over the 2,744 triples (exact rationals, denominators at most
`2^15`). Its moments: share `7/512` at home; second `(7/4) delta_ij`; fourth `sum W c_x^4 = 7`,
`sum W c_x^2 c_y^2 = 51/16` for every pair (isotropy needs `153/16`); sixth `sum W c_x^4 c_y^2 = 27/2` against
`sum W c_x^4 c_z^2 = 213/16`. The shares are unchanged by the sign of any one axis and by the cyclic turn of the axes,
and not by the exchange of two axes: the beat's handedness (`CubeWalk.hexagon_six`) reaches the lattice at sixth order.
The coherent beat's 336 shares are unchanged by the sign of any one axis and not by the cyclic turn.

### 3d. The frame-step reading is unstable (the lead's proposal 1, in its literal form)

Read after every frame (section 4, "The frame-step reading"), the carrier is **linearly unstable on the cube's own
grid**: the mode at `k = (2 pi 13/64, 0, 0)` grows by `1.026634` a beat, and along the axis the growth peaks at
`1.029287` a beat at `k = 1.2959` a cell; the same at keep 0 and on the kept schedule `(sqrt 3/2, 1/sqrt 3, 0)`.
Derived from the beat's product of the three frames' linear maps in momentum, and confirmed by power iteration on the
full occupation. At long waves the same reading has sound at `0.76376` cells a frame (`sqrt(7/12)`), shear decay rates
per `k^2`, per frame, of `0.3333` and `0.3750` along an axis and `0.0729` and `0.3542` along a face diagonal, and an
odd viscosity about colour's axis `(1, 1, 1)`: a shear wave along it turns its polarisation by `0.0722 k^2` a beat,
with the opposite sign on the mirror image. **Killed on paper**: a read after every frame does not make a fluid of the
walk's frames. G2 recomputes the growth from section 4.

### 3e. The beat-step reading: what it keeps, and the size of its anisotropy

Read once a beat, the three arms are stable: over the octant grid of the 2,196 points `(pi/12)(i, j, k)`,
`0 <= i, j, k <= 12`, origin excluded, the largest `|lambda|` is `0.96221` (IND), `0.96676` (COH) and `0.89152` (CARRY),
each at the grid's smallest `k`, and it tends to one as `k -> 0`, where the conserved modes sit. Rates are per `|k|^2` a
beat; speeds are cells a beat; each row names its wavevector:

| quantity, wavevector | IND | COH | D3Q19 control |
|---|---|---|---|
| sound, `k = (2 pi/64)(1, 0, 0)` | 1.3241152366 | 1.1307080444 | 0.5774276588 |
| shear rates, `k = (2 pi/64)(1, 0, 0)` | 0.9116153699, 0.9116584993 | 0.7391080845, 0.8110751228 | 0.1666666380 (both) |
| shear rates, `k = (2 pi/64)(0, 1, 0)` | as `(1, 0, 0)` | 1.1474093271, 1.2134448407 | as `(1, 0, 0)` |
| shear rates, `k = (2 pi/64)(0, 0, 1)` | as `(1, 0, 0)` | 0.6840709125, 0.7937498682 | as `(1, 0, 0)` |
| shear rates, `k = (2 pi/64)(1, 1, 0)` | 0.5445359186, 0.9114921973 | 0.6026486312, 0.9789770344 | 0.1668007184 (both) |
| shear rates, `k = (2 pi/64)(0, 1, 1)` | as `(1, 1, 0)` | 0.5913040080, 1.0035909703 | as `(1, 1, 0)` |
| shear rates, `k = (2 pi/64)(1, 0, 1)` | as `(1, 1, 0)` | 0.5571178227, 0.7111942751 | as `(1, 1, 0)` |
| shear rates, `k = (2 pi/64)(1, 1, 1)` | 0.6666972581 (both) | 0.6029675626, 0.7650576008 | 0.1666664943 (both) |
| `R`, least over largest of the fourteen rates | **0.5973025195** | **0.4591208467** | **0.9991953023** |
| long-wave sound, max over min of seven directions | **1.0000507801** | **1.2942251545** | 1.0000042276 |
| gap of the x shear rate from `n = 1` to `n = 2` | 0.3065 % | 0.0848 % | 0.00026 % |

The long-wave sound of a direction is `(4 c(n = 1) - c(n = 2))/3` from the box wavevectors `n (2 pi/64)` times the
direction: IND `1.3228694186` on the axes, `1.3228413623` on the face diagonals, `1.3228022465` on the body diagonal;
COH from `1.1180330157` (z) to `1.4469864525` (y). CARRY at `k = (2 pi/64)(1, 0, 0)`: shear rates `4.6606742290` and
`4.6639659189`, the polarisation mean `4.6623200740`, `5.1142290282` times IND's `0.9116369346`; gap from `n = 1` to
`n = 2`, 32.8 %: CARRY is not hydrodynamic on the cube's grid.

**The law of line D2.** The direction ratio of each arm, the largest over the smallest of the seven long-wave speeds at
base wavevector `k`, departs from its long-wave limit as `k^4`. On IND the limit is `1` and the departure, taken by
least squares at long waves only (box sizes 192 to 768, away from both staked wavevectors), is
`0.525062878 k^4 + 2.15772569 k^6`; on COH the limit is `sqrt(67/40) = 1.2942179106` (its tensor's `sqrt(S_yy/S_zz)`)
and the departure is `0.0770070225 k^4 + 0.105616585 k^6`. Sound is alike in every direction at long waves on IND, with
the lattice's `k^4` term, and not on COH. The law misses the departure at box size 96, which neither fit nor stake uses,
by `2.37e-9` (IND) and `1.51e-10` (COH); carried toward `k = 2 pi/64` as `k^10` and toward `k = 2 pi/128` as `k^8`, that
miss is the truncation bound staked for the law: IND `1.365e-7` and `2.37e-10`, COH `8.73e-9` and `1.52e-11`. Carrying
it as `k^10` toward the larger wavevector and as `k^8` toward the smaller is the conservative choice both ways: the
misses scale as `k^8.4` (IND) and `k^8.2` (COH) between box sizes 96 and 64 and as `k^8.9` and `k^8.5` between 96 and
128, so the bound is 1.9 and 2.0 times the miss at `2 pi/64` and 1.3 and 1.2 times at `2 pi/128`.

At long waves IND has sound `sqrt(7)/2 = 1.322876` cells a beat, alike in every direction; shear viscosity along an axis
`(51/16)/(7/4)/2 = 51/56 = 0.9107` cells squared a beat; along the face diagonal the slower polarisation has
`61/102 = 0.598` of it (`61/112 = 0.54464`) and along the body diagonal `112/153 = 0.732` of it (`2/3`), with `A = 7`
and `B = 51/16` from 3c (Chapman-Enskog on one lattice; the finite-`k` values above tend to these). No odd viscosity at
leading order: the fourth moments are fully symmetric.

**The central-limit route, owed.** With `N` beats between reads (the frames' places still taken independently), the
second moment is `(7N/4) delta_ij` and the fourth cumulant grows as `N`: the face-diagonal ratio is
`1 - 41/(2 (49 N + 2))`, `0.598` at `N = 1`, `0.795` at 2, `0.896` at 4, `0.948` at 8. The walk's displacement law tends
to an isotropic Gaussian, whose Hermite quadrature on the cubic grid is the D3Q27 lattice (He and Luo 1997; Shan, Yuan
and Chen 2006). What in the walk sets `N`, the cell of that coarse lattice and its viscosity is WATER-WALK-2's.

### 3f. The read's class, ruled, and the forced viscosity

`Read.lean` holds the read for keeps `0 <= e <= 1` (its header, `read_contracts`, `read_never_undone`), and
`Read.read_mixture` writes it as the mixture of doing nothing (`cos^2 theta`) and the half-turn about its line
(`sin^2 theta`). With the conserved part as the line, that is the Bhatnagar-Gross-Krook relaxation with rate `1 - e`:
the class gives rates from 0 to 1, never the over-relaxation (rate above 1) that lattice Boltzmann uses for low
viscosity. **The research lead's ruling, 2026-12-20: "Reads stay in the record's class, keep 0 to 1, as Read.lean holds
them; a read past the quarter turn is not admitted. Ruled by the research lead on 2026-12-20."** The forced reader writes
one whole bit a beat (`ReadWidth.one_bit_iff`, `ReadStack.kept_three_thirds`): keep 0, the class's floor. So on IND the
forced reader's viscosity is `51/56` cells squared a beat along an axis at long waves, `0.9116369346` at
`k = (2 pi/64)(1, 0, 0)`; line V stakes it. A lower and isotropic viscosity is WATER-WALK-2's route (reading every `N`
beats; what sets `N` and the viscosity).

Mapped to the cube (cell `1000/64 = 15.625` m; the beat `0.013966` s from the sound speed `sqrt(7)/2` cells a beat at
water's `1480 m/s`; the cube's gravity then `1.2246e-4` cells a beat squared, `0.32 %` above the staked `2^-13`), the
floor is `1.592e4` m squared a second against water's `1.0e-6`. The cube's first sloshing mode (length 64, depth 32,
`k = pi/64`, `kh = pi/2`) has `omega = 2.3443e-3` a beat (Airy, at `g = 2^-13`); its damping parameter
`2 nu k^2/omega = 1.87` and its viscous layer `sqrt(2 nu/omega) = 27.9` cells in a depth of 32 put it outside Lamb's
weak-damping regime (`nu k^2` small against `omega`), and with the parameter above one the mode is overdamped. A
damping parameter of `0.1` needs a lattice `g` of `0.043`, which raises the density by `119 %` over the depth. With the
forced reader the cube's water on WW-B does not slosh.

### 3g. The force: owed

The record gives no body force on the walk. The drive changes the frame and leaves the momentum
(`Drive.driven_frame_scaled_mode`; step 10, "Nothing is pushed"); a contact turns the walk exactly when its kick is
proportional to the thing's mode (`ForcedThree.kick_proportional_is_turn`), and a weight kicks every mode by the same
amount, which is proportional to no mode. Gravity's strength on the walk is campaign 19 (`CAMPAIGNS.md`) and the
gravitational equations are GANTT E4 to E5; `conformance/gravity/` holds gauge and two-plus-one bridges, no body force.
**Line E applies the scene's weight as the impulse `-rho g` added to each site's momentum at the read**, named the
scene's and owed as the walk's; line E reads how the carrier balances an applied weight against its own pressure, not a
derivation of gravity.

### 3h. Mass

The walk's own conserved current (Theorem 4.5, `WalkCurrent.local_law`, `beat_local_law`, `normSq_total_beat`) is the
coherent walk's norm density. The carrier's mass is kept by two things of its own: the travel moves values without
changing them, and the read's equilibrium sums to the site's mass (`sum_c W_c = 1`). Trace preserving: yes, by
construction; line A audits the arithmetic.

### How the numbers were derived

Moments and shares: exact rational arithmetic over the frames built from their five hops. Rates and speeds: the
carrier's linear map in momentum (each occupation multiplied by `exp(-i k . c)` for its travel, then the read), on
`(rho, j)` for IND, COH and D3Q19 and on `(rho, j, Pi_neq)` for CARRY; its eigenvalues by Hessenberg reduction and
shifted QR, which keeps degenerate pairs together; per beat, rate `-ln|lambda|/|k|^2`, speed `arg(lambda)/|k|`. The sign
of each axis is a symmetry of every arm, so the shear sectors split off: on CARRY along x, `(j_y, Pi_xy)` and
`(j_z, Pi_xz)` are closed two-by-two sectors (their couplings to the rest are below `1e-16`). D3Q19's values meet the
closed forms `-ln((2 + cos k)/3)/k^2 = 0.1666666380` along an axis and `-ln((1 + 2 cos k)/3)/(2 k^2) = 0.1668007184`
along a face diagonal. The eigenvalues' condition numbers at the box wavevectors read (`n = 1` and `n = 2`) are at most
`1.17` (IND, COH, D3Q19), and `1.31` for CARRY's sectors at `n = 1`. Stability: the largest `|lambda|` over the samples
above, and power iteration on the full occupation for the frame-step reading. The column of line E: the one-dimensional
steady state iterated to rounding. Draft 1's eigenvalues came from a root-finder on the characteristic polynomial that
split degenerate pairs; every value is recomputed here.

## 4. The carrier WW-B, exactly

- **Grid.** Sites are cells of the cube's grid, `64^3` (262,144), periodic unless a wall is named. A site is also
  written in half-cells, `x` in `Z^3`, a cell being two half-cells.
- **The spin rule and the hop.** On `C^2`, `P(a, +) = (1 + sigma_a)/2` and `P(a, -) = (1 - sigma_a)/2` with the Pauli
  matrices `sigma_x, sigma_y, sigma_z` for the axes 0, 1, 2. The hop along axis `a` by `n` half-cells:
  `psi'(x) = P(a, +) psi(x - n e_a) + P(a, -) psi(x + n e_a)` (`StraightLine.hop`).
- **The frames and their shares.** Frame `r` is the hops along `(a, b, c, b, a) = (r, r+1, r+2, r+1, r)` (axes mod 3)
  of sizes `(1, 1, 2, 1, 1)` half-cells, in time order, each later hop acting on the result of the earlier
  (`StraightLine.frame`); the beat is frames 0, 1, 2. Applied to the field that is the two-by-two identity at the
  origin and zero elsewhere, a frame leaves an amplitude matrix `K_p` at each place `p`; its share is
  `w_p = tr(K_p^dagger K_p)/2`. The coherent beat's share of a place is the same with the three frames composed before
  squaring.
- **IND.** Places `c` in `[-3, 3]^3` with shares `W_c = sum w(p0) w(p1) w(p2)` over the frames' places with
  `p0 + p1 + p2 = c`; `S = (7/4) I`.
- **COH.** The coherent beat's 336 places and shares; `S = diag(327/256, 67/32, 5/4)`, its second moments.
- **D3Q19** (the control). Shares `1/3` at home, `1/18` on the six faces, `1/36` on the twelve edges; `S = (1/3) I`.
- **State at a beat's boundary.** Each site holds 4 numbers, its mass `rho` and momentum `j` (lattice units: cells,
  beats). On CARRY it also holds the non-equilibrium stress `Pi_neq` (6 numbers more).
- **The read** (at the beat's end, at every site): the site reader shared by the site's occupants keeps the site's
  `rho` and `j` and leaves the occupation `f_c = W_c (rho + sum_i c_i j_i/S_ii) + e W_c sum_ab C_ab h_ab(c)`, with
  `h_ab(c) = c_a c_b - S_ab` over the six pairs `a <= b`, `C = G^+ Pi_neq`, `G` the Gram matrix of the six `h_ab` in the
  share-weighted inner product and `G^+` its pseudo-inverse (Latt and Chopard 2006); `e = 0` on IND, COH and D3Q19 and
  `e = 3 sqrt 3/8` on CARRY. The equilibrium is linear in `j`: the convective term `rho u u` is not in -1.
- **The travel** (the beat): the occupation at `x` arrives at `x + c`. New `rho(x) = sum_c f_c(x - c)`,
  `j(x) = sum_c c f_c(x - c)`; on CARRY, `Pi_neq(x) = sum_c c c f_c(x - c) - rho(x) S`.
- **The force** (line E only): after the travel, `j_z <- j_z - rho g` at every site, `g = 2^-13`.
- **Walls** (line E only): specular, at `z = -1/2` and `z = 63.5`, by images: a source beyond a wall is the mirror site
  with `j_z` negated. Exact for these shares, which do not change with the sign of `c_z`; mass is kept exactly.
- **The frame-step reading** (killed in 3d; defined here for G2). Occupations on frame `r`'s fourteen places with
  shares `w_p`; the travel of frame `r`; the read after it keeps `rho` and `j` and leaves the next frame's occupation
  `f_q = w_q (rho + sum_i q_i j_i/M_ii)`, `M` the next frame's second moments (`1/4` on its axis `a`, `1/2` on `b`, `1`
  on `c`), keep 0. Its growth is the largest `|lambda|` of the product of the three frames' four-by-four maps.
- **Arithmetic.** Binary64, every operation rounded to nearest even and never fused; places summed in the lexicographic
  order of `(c_x, c_y, c_z)`. The depth of the longest chain of roundings any output of a site's beat depends on is at
  most `512` (343 accumulations and the equilibrium's operations); G4 prints it from the instrument's operation list.
  With `u = 2^-53` and `gamma_n = n u/(1 - n u)`, `gamma_512 = 5.684342e-14`.
- **The scene's mapping** (printed, deciding nothing): cell `15.625` m, beat `0.013966` s, `g = 2^-13`, sound
  `1480 m/s`.

## 5. The lines, exactly one answer each

Every line's answer is the first that applies: the line's VOID answer when any gate of section 6 is red; then its
regions. Each region is a derived cell widened by the reading's own derived uncertainty (the margin), and its edges are
the thresholds. The tables and regions are in the `prereview` block at the end, checked by `Audit/prereview_check.py`.
Lines A, B, V, C2, D and E hold by the carrier's definition given its shares and keeps (`sum W = 1`;
`sum c W (c . S^-1 j) = j`; `51/56`, `(1 + e)/(1 - e)`, `sqrt(cs2)` and `1/cs2` with their finite-`k` terms): they
read whether the instrument reproduces the derived values. Lines C, CH and D2 read across directions and arms.

**The estimator and the runs.** On IND, COH and D3Q19 the state at a beat's boundary is `(rho, j)` exactly, so one beat
from four starts (a plane wave of amplitude `a = 2^-10` in `rho`, `j_x`, `j_y` or `j_z`, the rest at rest with
`rho = 1`) gives the one-beat transfer `H(k)` column by column: the start's Fourier amplitudes after one beat, divided
by `a`, by compensated sums. Its eigenvalues (QR) give the rates and the sound. On CARRY the two starts `j_y` and
`Pi_xy` give the closed sector `(j_y, Pi_xy)` the same way, and `j_z`, `Pi_xz` the other. Each direction is read at
`n = 1` and `n = 2` (wavevector `n (2 pi/64)` times the direction) on the box `64 x 1 x 1` (x), `1 x 64 x 1` (y),
`1 x 1 x 64` (z), `64 x 64 x 1` (`(1,1,0)`), `1 x 64 x 64` (`(0,1,1)`), `64 x 1 x 64` (`(1,0,1)`) and `64^3`
(`(1,1,1)`), each tied to `64^3` bit for bit by G6. Line D2 also reads its seven directions at the base wavevector
`2 pi/128` (`n = 1, 2`) on boxes of 128 cells, from `128 x 1 x 1` to `128^3`, each tied to `128^3` by G6, and `128^3`
to the three implementations by G3. Line E runs the `1 x 1 x 64` column for `2^15` beats. Lines A and B read on every
run.

**The margins, derived.** After one beat a site's `j` carries at most `3 gamma_512 rho` of rounding (`|c_i| <= 3`,
occupations nonnegative, G4), so an entry of the measured `H` is off by at most `eps_H = 6 gamma_512/a = 3.4925e-10`
(the factor 2 from the projection); an eigenvalue moves by at most its condition number times `4 eps_H` (Bauer and Fike,
the condition numbers of section 3). Divided through: a rate per `|k|^2` by at most `1.46e-7`, `R` by at most `1.76e-7`
(IND), `1.16e-7` (COH), `7.27e-7` (D3Q19), CARRY's ratio by `9.29e-7`, the sound by `1.49e-8`, the long-wave ratio by
`2.70e-8` (IND) and `4.57e-8` (COH) at `2 pi/64` and by `5.32e-8` and `9.07e-8` at `2 pi/128`. Line E: the column's
fixed point holds rounding of at most `gamma_512` a beat against a contraction of `0.998645563` a beat, `4.2e-11` in
`ln rho`, so its least-squares slope over the window moves by at most `2.15e-8` in units of `g`. Each margin is its
bound rounded up to a power of two; each cell is the derived value with its own uncertainty (`1e-9` for the eigenvalue
values, `2.15e-8` for E, the law's truncation bound for D2).

**Line A, mass audit.** Quantity: the largest, over the runs, of `|M_T - M_0| / (M_0 T)`, `M` the total mass as a
compensated sum, `T` the run's beats. Bound: `gamma_512` a beat. A-KEPT within `gamma_512 + 2^-50`; A-LEAK above.
Hypotheses: KEPT (the read keeps the count) against DROPPED (a read keeping `1 - 2^-30` of each count a beat).

**Line B, momentum audit.** Quantity: the largest, over sites, beats and components, of
`|sum_c f_c c_i - j_i| / (rho a)` for the occupation the read leaves. Bound: `6 gamma_512/a` (the read's rounding and
the audit's own). B-KEPT within it; B-LOST above. Hypotheses: KEPT (the read's identity holds) against DROPPED (a read
that drops the momentum across `(1, 1, 1)/sqrt 3`: `2/3` on a wave with `j` along an axis). The line audits binary64;
it reads nothing about readers (section 10).

**Line V, the forced viscosity** (IND). Quantity: the shear rate per `|k|^2` at `k = (2 pi/64)(1, 0, 0)`, the
polarisation mean. V-MET at `0.9116369346` (the forced reader's floor, 3f); V-MISS else. Rivals: CARRY `4.6623200740`,
D3Q19 `0.1666666380`.

**Line C, isotropy of the shear viscosity** (IND). Quantity: `R`, the least over the largest of the fourteen shear rates
per `|k|^2` at the seven box wavevectors `(2 pi/64)` times `(1,0,0)`, `(0,1,0)`, `(0,0,1)`, `(1,1,0)`, `(0,1,1)`,
`(1,0,1)`, `(1,1,1)`. C-ANISO at `0.5973025195`; C-ISO at `0.9991953` and above, less the margin (water's isotropy as
the D3Q19 control reads it at the same wavevectors on this instrument); C-OTHER between. C-ANISO is the physical
finding: IND's viscous stress is not alike in every direction.

**Line CH, the same on COH.** CH-ANISO at `0.4591208467`; CH-ISO and CH-OTHER as in line C.

**Line C2, the stress carry.** Quantity: CARRY's polarisation-mean shear rate per `|k|^2` at `k = (2 pi/64)(1, 0, 0)`
over IND's. C2-MATTERS at `5.1142290282` (`4.706444 = (1 + e)/(1 - e)` at long waves); C2-NEUTRAL at `1`; C2-OTHER
else. CARRY is kinetic at this wavevector (3e), so this is a ratio of the box's longest shear wave's decay, not of two
viscosities.

**Line D, sound** (IND). Quantity: the phase speed, cells a beat, of the density wave at `k = (2 pi/64)(1, 0, 0)`.
D-MET at `1.3241152366`; D-MISS else. Rivals: COHERENT `1.1307080444`, STANDARD `0.5774276588` (D3Q19), LIGHT `3` (the
walk's front along an axis).

**Line D2, sound alike in every direction, and the cost of independence** (IND and COH). Quantity, on each arm at each
base wavevector `k = 2 pi/64` and `k = 2 pi/128`: the largest over the smallest of the long-wave sound speeds
`(4 c(k d) - c(2 k d))/3` of the seven directions `d` of line C. Each arm is staked on its own law (3e), not on a value
read at a staked point: IND `1 + 0.525062878 k^4 + 2.15772569 k^6`, `1.0000507085` at `2 pi/64` and `1.0000030787` at
`2 pi/128`; COH `sqrt(67/40) + 0.0770070225 k^4 + 0.105616585 k^6`, `1.2942251588` and `1.2942183591`. Each cell is
the law's value with its truncation bound (3e); the margin is the ratio's rounding bound (section 5) rounded up,
`2^-24` at `2 pi/64` and `2^-23` at `2 pi/128`; the edges are rounded outward at the twelfth decimal. The regions, as
in the block: at `2 pi/64`, ALIKE `[1.000050512347, 1.000050904609]` and UNEVEN `[1.294225090469, 1.294225227144]`;
at `2 pi/128`, ALIKE `[1.000002959273, 1.000003198167]` and UNEVEN `[1.294218239913, 1.294218478362]`. IND is ALIKE
when both its reads land in ALIKE and NOT-ALIKE otherwise: ALIKE says the sound is alike in every direction in the
long-wave limit, with the lattice's known `k^4` term. The answer is the first that applies: D2-COST, IND ALIKE and
both of COH's reads in UNEVEN; D2-NOCOST, both arms ALIKE at both wavevectors; D2-OTHER-C, IND ALIKE and COH neither;
D2-OTHER-I, IND NOT-ALIKE. D2-COST says taking each frame's places independently is what makes the sound alike.

**Line E, weight** (IND, the walled column). Quantity: the least-squares slope of `-ln rho(z)` over `z` in `[8, 55]` at
beat `2^15`, over `g = 2^-13`. E-MET at `0.5714286349`; E-MISS else. The cell is `4/7 = 1/cs2` plus the wall layer's
remnant in the window, `+6.35e-8`: the layer alternates in sign and its offset to the slope falls from `2.2e-6` at a
window start of 4 cells to `2.19e-7` at 6, `6.34e-8` at 8, `6.1e-9` at 10 and `6.2e-10` at 12 (a factor of at least
3.4 per two cells), so the window starts 8 cells from each wall. Rivals: COHERENT `0.8000002165`, STANDARD `3`. The
column's slowest mode decays by `0.998645563` a beat, so `2^15` beats leave `exp(-44)` of the start.

**The campaign's reading.** The instrument reproduces the carrier's derived values (A, B, V, D, E, C2). The physical
findings are the derivations of section 3 and the lines that read across directions and arms: C-ANISO (the forced
reader's viscosity on IND is `0.5973` of itself between the slowest and fastest directions) and D2-COST (IND's sound is
alike in every direction only because each frame's places are taken independently: kept coherent, COH's long-wave sound
differs by `1.2942` between y and z). C-ISO, CH-ISO, C2-NEUTRAL or D2-NOCOST contradicts a derivation and goes to the
research lead before anything else is read.

## 6. Gates, each with a planted fault it must convict

All before any staked read; a red gate gives every line its VOID answer. A gate FAILS (reads red) if its check is not
met or its plant is not convicted. Each plant is nonzero in the sector its gate reads, named in the last column.

| gate | what it checks | planted fault | the plant is nonzero in |
|---|---|---|---|
| G1 places | the referee builds each frame from its five hops (section 4) and reads the fourteen places with shares `1/4`, `1/16`, `1/32`; the 343 IND shares (home `7/512`, sum 1, moments of 3c) and the coherent beat's 336 (home 0, `S = diag(327/256, 67/32, 5/4)`); EXACT, as rationals | frame 0's middle hop of one half-cell instead of two | the `c` displacement of frame 0's places |
| G2 derivation | from section 4 alone, by an author who has not read section 3: the referee's momentum-space map of each arm, eigenvalues by QR, gives every derived value of section 5, the frame-step growth `1.026634` at `k = (2 pi 13/64, 0, 0)` and the condition numbers, within `1e-9` absolute | the face share `1/4` replaced by `3/16`, the corner share raised to keep the sum 1 | the second moment, and so the sound speed |
| G3 bit for bit | the WebAssembly kernel, the Rust referee and the WGSL layout give identical bytes of the state after 16 beats from each staked start: on `64^3` on every arm, and on `128^3` on IND and COH, the boxes of line D2's second wavevector; EXACT | (a) a fused multiply-add in the sum over places; (b) one site's places summed in reverse order; each on `64^3` and on `128^3`; (c) on `128^3`, the WGSL layout's site index taken modulo 64 along one axis, the `64^3` box's wrap | (a) and (b): the lowest bits of a site's sums; (c) the sites past 64 on that axis |
| G4 regime | every occupation stays at or above zero in every staked run (`f_c/W_c >= 1 - 12 a/7 > 0.998` at `a = 2^-10` on IND), and the longest rounding chain of a site's beat is at most 512 deep | a start of amplitude `2^0` in `j_x` on IND, where the smallest `f_c/W_c` is `1 - 12/7 = -5/7` | the occupations' sign |
| G5 control | D3Q19, one step a beat, keep 0: the shear rate per `k^2` at `k = (2 pi/64)(1, 0, 0)` equals `-ln((2 + cos k)/3)/k^2 = 0.1666666380`, both polarisations, within `2^-22` | D3Q19 with its edge share doubled and its rest share lowered to keep the sum 1 | the edge shares |
| G6 reduced boxes | each reduced box's runs equal the `64^3` runs (for D2's second wavevector, the `128^3` runs) of the same starts bit for bit for 16 beats; EXACT | one site of a `64^3` start moved by one unit in the last place | that site's value |
| G7 counts | every gate and line prints its count of site-beats computed, and a count of zero is red (M-VACUOUS-SUCCESS) | a line run for zero beats | the count |

The plants of the lines, each on the carrier of record with one change (M-PLANT-OBS): P-A, the read keeping `1 - 2^-30`
of each count a beat (lands `9.313e-10`); P-B, a read dropping the momentum across `(1, 1, 1)/sqrt 3` (lands `2/3`);
P-V, CARRY's keep on IND (lands `4.6623200740`); P-C and P-CH, the D3Q19 control in place of the arm (land
`0.9991953023`, in the ISO regions); P-C2, CARRY with keep 0 (lands `1`); P-D, COH's shares in IND's place (lands
`1.1307080444`); P-D2I1 and P-D2I2, COH's shares in IND's place (land `1.2942251545` and `1.2942183591`, in UNEVEN);
P-D2C1 and P-D2C2, IND's shares in COH's place (land `1.0000507801` and `1.0000030789`, in ALIKE); P-E1, the weight
doubled (lands `1.1428572753`); P-E2, COH's shares in the column (lands `0.8000002165`). A line's plant that does not
land where its row says fails its line, and that line reads VOID.

## 7. What would kill it

On paper already: the frame-step reading (3d), fourth-order isotropy with the walk's own shares (3b, 3e), and a cube
water with water's viscosity under the read's class (3f, ruled). From the runs: A-LEAK, B-LOST, V-MISS, D-MISS, E-MISS
(the instrument does not reproduce its carrier), and C-ISO, CH-ISO, C2-NEUTRAL or D2-NOCOST (a derivation contradicted).
C-ANISO and CH-ANISO are expected and kill the claim that WW-B computes water's viscous stress; they do not reopen the
laws the other lines keep.

## 8. The instrument, named now and built after the freeze

- **Kernel tier**: hand-written WebAssembly, a new tier forked onto pages of its own (`CLAUDE.md`, "Kernel and
  referee"), `engine/kernel/src/w0_waterwalk.wat`: the gather of `(rho, j)` over the arm's places and the read,
  binary64; CARRY's stress carry beside it.
- **Referee**: Rust, 2 files: `engine/crates/holon-kernel-ref/src/water_walk.rs` (real space, bit for bit) and
  `engine/crates/holon-kernel-ref/src/water_walk_fourier.rs` (G1 and G2: places from the hops, the momentum-space map,
  QR).
- **GPU layout**: WebGPU, `engine/kernel/wgsl/water_walk_main.wgsl`, binary64 emulated in u32 on the library of
  `WGSL_RESULTS.md` (no float type in the shader), one invocation per site, two buffers of the state; bit for bit with
  the kernel (G3). The tier's first WebGPU kernel is serial; this one is parallel by site.
- **Memory.** `(rho, j)` is four binary64 numbers, 32 bytes a site (two u32 each on the GPU): a buffer of the state is
  8 MiB on `64^3` and 64 MiB on `128^3`, the pair 16 MiB and 128 MiB. CARRY's ten numbers, 80 bytes a site, make 20 MiB a
  buffer on `64^3` (G3). The kernel tier keeps the record's plan (`engine/kernel/src/00_memory.wat`): fixed pages of
  65,536 bytes, no import, no growth, the size read by the gates before and after a run. The `128^3` pair takes
  2,048 pages, and the header with the arm's place table (at most 343 places) one more: 2,049 pages, within WebAssembly's
  65,536 (4 GiB) and under the 5,788 fixed pages of S1X's lane D-W, whose two buffers hold `127^3` sites each
  (`engine/kernel/SPEC_S1X_AMEND9.md`, section 5). On WebGPU a 64 MiB buffer is within the default limits every adapter
  meets (128 MiB a storage binding, 256 MiB a buffer), and the host (`engine/kernel/wgsl/host.mjs`) asks for the adapter's
  own; one invocation a site on `128^3`, in workgroups of 64, is 32,768 workgroups, under the 65,535 a dimension allows.
- **Gates and reads**: Node, `conformance/water_observatory/water_walk1/gates.mjs` and `read.mjs`; outputs as TSV with
  every number at 17 significant digits (M-FORMAT-FLOOR).
- Device class: binary64 everywhere, emulated on the GPU, so the bytes do not depend on the device (M-DEVICE-CLASS).

## 9. What the Lean spine settles, and what it does not (M-SPINE-UNREAD)

| theorem | settles | what the run measures that it does not |
|---|---|---|
| `StraightLine.step1_one_cell_per_frame`, `cone_frame` | a frame's reach is one cell; the carrier's places are within one cell a frame, three a beat | nothing about the fluid |
| `StraightLine.frame_turn`, `beat_axes_alike` | the axes turn each frame; every axis gets the same hops on the beat | that sound is alike in every direction on IND and not on COH (line D2) |
| `CubeWalk.frame_in_cell`, `frame_fourteen`, `frame_spread`, `frame_shares` | the fourteen places and their shares | G1 rebuilds them; no line tests them |
| `CubeWalk.hexagon_six`, `home_cancels` | the beat's handedness; the coherent beat's zero at home | COH's lines (CH, D2); the sixth-order handedness is printed, not graded |
| `WalkCurrent.local_law`, `beat_local_law`, `normSq_total_beat`, `matterRun_local_law` | the coherent walk's exact local conservation, with reads that keep the inner product | line A audits the carrier's mass, which these do not cover |
| `Read.read_axis`, `read_across`, `dot_read`, `read_fixes_iff`, `read_mixture`, `count_kept`, `read_contracts` | the read's form for one line in three dimensions, keep 0 to 1 | the site read is that form with the conserved subspace as its line; that generalisation is not in Lean (owed, `read_subspace`) |
| `ReadWidth.one_bit_iff`, `quarter_turn`; `ReadStack.kept_three_thirds`, `fresh_three_thirds` | keep 0 is one whole bit; three thirds on one kept reader make it, on fresh readers leave `3 sqrt 3/8` | the forced viscosity (V) and what a keep of `3 sqrt 3/8` does to the stress (C2) |
| `LocalState.walker_walk_is_lone` (Proposition 2.31) | for every travel, the per-walker beat is the lone walker's, repeated | -1's lines are that side: the linear response (section 10) |
| `LocalState.siteBeat_eq`, `site_N2`, `site_walk_not_lone` (Theorem 2.29), `site_joint_triple_sees` (Theorem 2.30) | the shared site reader reads its occupants' sum, a joint; shared readers leave the set in a state private ones do not; three occupants hold a parity every pair misses | nothing in -1: the carrier holds no reader bit and no coherence; owed to WATER-WALK-2 |
| `Meeting.meet_whole`, `meet_along`; `Contact.beat_contracts` | a meeting keeps the pair's whole and each side's part along the line; a beat never lengthens | nothing in -1 |
| `Drive.driven_frame_scaled_mode`, `walk_adds`; `ForcedThree.kick_proportional_is_turn` | the drive scales the mode; a kick is a turn exactly when proportional to the mode | used for 3g only: the force is owed |

**Hypotheses constructed.** The stake constructs the frames from their five hops and the beat in its order, which are
the whole of what `frame_fourteen`, `frame_shares` and `beat_axes_alike` assume. It does not construct the hypotheses of
`WalkCurrent` (its read keeps the inner product; the site read is a contraction), of `Read` (a unit line in three
dimensions; the site read acts on the arm's occupations), of `ReadStack` (a reader bit: the population carrier holds no
reader, only the keep its schedule gives) or of `LocalState`'s theorems (occupants with reader bits and coherence).
`kick_proportional_is_turn` holds on the walk's turns (`walk_adds` constructs `AddsAngles`); the stake uses its "only
when" for a uniform kick. So the stake tests nothing the spine has proved.

## 10. The three relational rows

**M-LONE-READ-FOR-A-JOINT.** DISCHARGE: shown, by a proof on this carrier, that one thing alone holds every quantity -1
stakes, and the set's own quantities named and owed. WW-B is linear in the occupations: the read writes
`f_c = W_c (rho + c . S^-1 j)` with `rho = sum f` and `j = sum c f`, so by superposition its mean fields are those of one
walker whose next displacement, given its last `c0`, has the weights `W_c (1 + c . S^-1 c0)` (a signed kernel, positive
where `|c . S^-1 c0| <= 1`). Every line of -1 reads the linear response, which that one walker holds. The spine says the
same of the walk: Proposition 2.31 (`LocalState.walker_walk_is_lone`), "For every travel, the per-walker beat is the
lone walker's, repeated." What a set holds beyond its walkers is named by the spine and not read here: Theorem 2.29
(`site_walk_not_lone`), "Readers shared at a site leave the set in a state private readers do not"; Theorem 2.30
(`site_joint_triple_sees`), three occupants hold a parity every pair misses. Both need a reader bit and the occupants'
coherence, which WW-B does not hold. The set's classical signature, the convective flux `rho u u` (the equilibrium
recentred on the joint's velocity), needs the quadratic equilibrium, which WW-B does not hold either. All three are
owed to WATER-WALK-2: a shear wave carried by a uniform flow (its advection and decay) on the quadratic equilibrium; the
shared-against-private read on a carrier with a reader bit per site; the three-occupant parity. Line B is the
instrument's momentum audit and reads nothing about readers. RelationalEndToEnd's no-gos
(`frame_boundary_schedule_one_class`, `rank_one_no_CP`) concern one-body read schedules and CP; this plan searches no
schedule and reads no CP.

**M-READER-LEFT-OUT.** DISCHARGE: the reader is the site reader shared by a site's occupants (Definition 1.10). On IND
and COH it is written whole at the beat's end (keep 0, the forced reader's bit whole at the beat,
`ReadStack.kept_three_thirds`); on CARRY it is a stress carry of keep `3 sqrt 3/8` once a beat, the overlap three fresh
readers leave (`fresh_three_thirds`), lumped at the beat's end. Three fresh reads interleaved with the frames are the
frame-step reading 3d kills; the lump is not them, since the reads do not commute with the travel. What each drops:
IND drops, at every frame, the coherence between the frame's places (each frame's places are taken independently, a
read in the position basis after every frame) and, at the beat's end, everything beyond the equilibrium of `(rho, j)`;
COH keeps the frames' coherence through the beat (its zero at home, its uneven second moments) and drops it at the
beat's end; CARRY keeps `3 sqrt 3/8` of the stress and drops every moment above the second. None holds the reader bit:
the population carrier holds the keep only, named here as what it leaves out. Measured: D2 (the coherence IND drops is
what makes its sound alike: COH's differs by `1.2942` between y and z) and C2 (the stress carry's shear decay `5.114`
times IND's at the box's longest wave; CARRY is not hydrodynamic on the cube's grid, a gap of 32.8 % between two
wavevectors against IND's 0.31 %).

**M-JOINT-NOT-MEASURED.** DISCHARGE: the joint the walk's occupants hold is not measured by -1, and the stake says so.
Theorem 2.30 (`LocalState.site_joint_triple_sees`) proves that three occupants hold a parity every pair misses; WW-B
holds occupations only, no reader and no coherence, so it discards that parity by its definition, and the shared
reader's record with it. What WW-B's occupants hold together at a site, their mass, momentum and stress, are its
fields; at each beat's boundary the occupation is the equilibrium of `(rho, j)` by the carrier's definition (keep 0),
not by a theorem about the walk. The lines read those fields; the directions and arms read are lines of one linear map,
not independent reads. The three-occupant parity and the shared reader's record are measured by nobody here; owed to
WATER-WALK-2 with the reader bit.

## 11. LESSONS REGISTERED

misfits: M-LONE-READ-FOR-A-JOINT, M-READER-LEFT-OUT, M-JOINT-NOT-MEASURED, M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET,
M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-REGIME,
M-VOLUME-SCALE, M-HOMOG, M-DEVICE-CLASS, M-FORMAT-FLOOR, M-VACUOUS-SUCCESS, M-BAR-FROM-THE-READ, M-LEGS-SHARE-A-FOOT,
M-FOREIGN-DOMAIN-CORROBORATION, M-INSTRUMENT-NOT-THE-STATEMENT, M-RETRODICTION-AS-PREDICTION, M-SCREEN-SCOPE-UNSTATED,
M-REDISCOVERY-UNCREDITED, M-NO-HEAD-TO-HEAD, M-LABEL-WITHOUT-MECHANISM, M-PINNED-AT-A-CLAMP, M-CAUSE-WITHOUT-ITS-CONTROL,
M-FIRST-HIT-TAKEN, M-VERDICT-DROPS-A-STAKE, M-VERDICT-IS-A-LITERAL, M-FLOOR-UNSTAKED, M-STALE-INSTRUMENT,
M-PROVENANCE-OVERREACH, M-NAMED-POINT-SHIFTED, M-SECTOR-VALUE-AS-WHOLE

| id | the lesson | how this plan would have repeated it | what stops it here |
|---|---|---|---|
| M-SORTS-NOT-SEPARATES | a graded quantity must separate the hypotheses it exists for, with no bar beside a cell (SEAM-NS-0's S1 astride `0.2` and `0.3`; the cube's classifier within the liquid's noise) | a viscosity bar typed near the walk's value | every line's table under two or more hypotheses, each region the derived cell widened by the derived margin; `Audit/prereview_check.py` checks the arithmetic |
| M-PLANT-OBS | a plant's landing is arithmetic owed on paper, on the carrier of record (SEAM-NS-0's P2 failed on paper; draft 1's G4 plant did not convict, review finding 2) | a plant whose fault never reaches the gate's sector | every plant is the carrier with one change and its landing computed; G4's plant at `2^0`, where the occupation goes to `-5/7` |
| M-PLANT-SECTOR | a plant must be nonzero where its gate reads | a plant on a component the gate never sums | section 6's last column |
| M-IDLE-CALIBRATED-TIMEOUT | a reference taken in one regime and compared in another (SEAM-NS-0 spent a transverse viscosity on a longitudinal mode and a rate taken at 50 m/s and spent at 800) | shallow-water theory at the cube's `kh = pi/2` (its period `1/1.309` of the finite-depth one: 28.56 s against 37.37 s for the 1 km cube); Lamb's weak-damping law at a damping parameter of `1.87` (review finding 13) | shear rates read on shear modes, sound on the density mode; 3f takes the damping out of Lamb's regime and reads the parameter; the sloshing read is WATER-WALK-2's, with the finite-depth law |
| M-REGIME | every number carries its regime | a ratio across three wavenumbers read as one (review finding 11) | every row names its wavevector; `R` is named a ratio across the seven box wavevectors |
| M-VOLUME-SCALE | the box can decide the answer | reading a kinetic decay as a viscosity (FLUID-0: `L = 64` not hydrodynamic for FHP-I) | the two-wavevector gap printed per arm (0.31 % IND, 32.8 % CARRY); C2 is named a decay ratio, not a viscosity ratio |
| M-HOMOG | a site-local claim and a global one kept apart | — | the read is site-local; the lines read whole-grid waves and the column |
| M-FOREIGN-DOMAIN-CORROBORATION | a result in another domain is not evidence here; registered from draft 1: lattice Boltzmann's stability and isotropy are theorems about a fixed lattice with chosen weights, and the walk's lattice turns each frame and fixes its own | taking "a frame is a travel and a read; lattice Boltzmann is streaming and collision" as enough | the zone's spectral radius computed before staking (3d kills the frame-step reading); the isotropy computed, not assumed (3b) |
| M-FIRST-HIT-TAKEN | check a proposal at its source before staking it | staking each of the lead's nine proposals as written | each checked (section 14) |
| M-INSTRUMENT-NOT-THE-STATEMENT | the instrument must run the object named | calling IND "the kept reader" (review finding 4) or WW-B "the walk's set" | IND is named for what it does (independent frames); COH is the kept reader's travel; section 10 names the one-walker side |
| M-SECTOR-VALUE-AS-WHOLE | a value from one sector is not the whole | a degenerate pair read as split by a solver that mixed sectors (review finding 1) | each symmetric sector solved apart by QR; degenerate pairs printed as one value |
| M-LEGS-SHARE-A-FOOT | two legs sharing a source are one leg | the referee written from section 3's numbers | G2's author works from section 4 alone; the shared foot (section 4) is named |
| M-CAUSE-WITHOUT-ITS-CONTROL | a cause needs the run that removes it | blaming the walk's shares for the anisotropy with no control; draft 1's cause for the frame-step instability (review note 16) | the D3Q19 control on the same instrument (G5, P-C, P-CH); 3d states the growth and not a cause |
| M-NO-HEAD-TO-HEAD, M-LABEL-WITHOUT-MECHANISM, M-PINNED-AT-A-CLAMP | no "better than" without a head-to-head; no label switched without its mechanism; every probe prints its realised state | comparing WW-B's mass audit with the cube's solver (review finding 14) | item 2.7 is a fact about the cube only; no comparison with `fluid3d.js` is made; every run prints its realised `rho`, `j` and amplitude |
| M-CONTROL-CANNOT-FAIL | every control has a failing outcome, reachable | a control that passes by construction | each gate's FAILS condition (section 6); P-C, P-CH, P-C2 and P-D2C land in the rival regions, so their lines read either way |
| M-BAR-FROM-THE-READ | no bar from the read it grades | margins typed from "the window choice" (review finding 7); D2's ALIKE edge set at IND's own value (the read of mend 1, N1) | every margin derived from the estimator's rounding and the eigenvalues' condition numbers (section 5); line D2 staked on each arm's long-wave law, found away from both staked wavevectors |
| M-RETRODICTION-AS-PREDICTION | a value derived before the run is not a prediction about nature | calling C-ANISO a discovery about water | the lines confirm derivations on the certified kernel; the physical findings are the derivations, named as derived |
| M-SCREEN-SCOPE-UNSTATED, M-REDISCOVERY-UNCREDITED | a search states its scope; a rediscovery is credited | "new" for lattice Boltzmann | section 2's scope; section 12 credits each convergent finding; each entry with a DOI checked against it, the four without one read at the edition and page given |
| M-SPINE-UNREAD, M-BOUND-HYPOTHESIS-UNMET | read the spine; say which hypotheses are constructed | testing the frame's shares, which `frame_shares` proves | section 9 |
| M-VACUOUS-SUCCESS, M-VERDICT-DROPS-A-STAKE, M-VERDICT-IS-A-LITERAL | counts asserted; every line reported; verdicts computed | a headline on line C only | G7; the results list all nine lines; each answer is a condition on a printed number |
| M-FLOOR-UNSTAKED, M-FORMAT-FLOOR | every graded quantity has a floor; full precision | a rounding count read as an operation count (review finding 9) | the depth of the longest rounding chain bounds every audit; outputs at 17 significant digits |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | a number needs its instrument's commit; a pin names only what it measured | citing the scratch derivation as banked | the preamble says the scratch is not banked; G2 is the banked recomputation |
| M-NAMED-POINT-SHIFTED | a named point is not that point on the lattice | calling the carrier "incompressible water" | the carrier is weakly compressible, `cs2 = 7/4` on IND; line E reads the exponential column, `4/7` with its wall layer |

Judged not to apply: M-GAUGE-LAUNDER, M-LOOP-BLIND, M-BARE-CHARGE (no gauge field, holonomy or charge); M-COND-PROBE
(the read is in the step, not applied after it); M-EMPTY-SECTOR (every start is a named nonzero wave);
M-TRUNCATION-AS-ERRORBAR (no variational truncation); M-KILL-DISSOLVED (no amendment); M-PARITY-PROTECT (no parity
sector is read: the three-occupant parity of Theorem 2.30 is not held by the carrier, section 10; the word also names
the cube's backend check, `fluid3d_parity.mjs`).

## 12. Credits, each a convergent finding

Arriving at lattice Boltzmann from the walk is a convergent finding, credited by name. Each entry that has a DOI was
checked against it on Crossref on 2026-12-20; the four without one were read in the edition and at the page given
(Braginskii's page also in the reference lists of two citing papers on Crossref).

- Frisch, Hasslacher and Pomeau, Phys. Rev. Lett. 56, 1505 (1986), doi:10.1103/PhysRevLett.56.1505: the lattice gas
  and its fourth-order isotropy; Wolfram, J. Stat. Phys. 45, 471 (1986), doi:10.1007/BF01021083: the tensor conditions;
  Hardy, Pomeau and de Pazzis, J. Math. Phys. 14, 1746 (1973), doi:10.1063/1.1666248: the square lattice's anisotropy,
  the position the walk's shares are in; d'Humières, Lallemand and Frisch, Europhys. Lett. 2, 291 (1986),
  doi:10.1209/0295-5075/2/4/006: three-dimensional isotropy from four. The mesh tier credits the first, third and fourth
  (`LG_PREREG.md`).
- McNamara and Zanetti, Phys. Rev. Lett. 61, 2332 (1988), doi:10.1103/PhysRevLett.61.2332; Higuera and Jiménez,
  Europhys. Lett. 9, 663 (1989), doi:10.1209/0295-5075/9/7/009: lattice Boltzmann; Qian, d'Humières and Lallemand,
  Europhys. Lett. 17, 479 (1992), doi:10.1209/0295-5075/17/6/001: the relaxation on D3Q15 and D3Q19, the control of G5;
  Bhatnagar, Gross and Krook, Phys. Rev. 94, 511 (1954), doi:10.1103/PhysRev.94.511: the relaxation `Read.read_mixture`
  has the form of; Chapman and Cowling, The Mathematical Theory of Non-uniform Gases (Cambridge University Press, 1939;
  second edition 1952, the 1939 text with notes added), chapter 7, "The non-uniform state for a simple gas", from p. 107
  (read in the 1952 printing): the expansion of 3e; Latt and Chopard, Math. Comput. Simul. 72, 165 (2006),
  doi:10.1016/j.matcom.2006.05.017: the regularized carry of CARRY.
- He and Luo, Phys. Rev. E 56, 6811 (1997), doi:10.1103/PhysRevE.56.6811; Shan, Yuan and Chen, J. Fluid Mech. 550, 413
  (2006), doi:10.1017/S0022112005008153: lattice weights as a quadrature of the Maxwellian, the central-limit route of
  3e.
- Succi and Benzi, Physica D 69, 327 (1993), doi:10.1016/0167-2789(93)90096-J: the Dirac equation as streaming and a
  unitary collision, the walk's frame in their form; Succi, Fillion-Gourdeau and Palpacelli, "Quantum lattice Boltzmann
  is a quantum walk", EPJ Quantum Technology 2, 12 (2015), doi:10.1140/epjqt/s40507-015-0025-1: the walk and the
  quantum lattice Boltzmann scheme as one (Fillion-Gourdeau is credited in `PRIOR_ART.md` row C2); Yepez, "Quantum
  lattice-gas model for computational fluid dynamics", Phys. Rev. E 63, 046702 (2001), doi:10.1103/PhysRevE.63.046702:
  a unitary stream-and-collide lattice gas for fluids; Meyer, J. Stat. Phys. 85, 551 (1996), doi:10.1007/BF02199356:
  quantum lattice gases (in `PRIOR_ART.md`, quantum walks); Bialynicki-Birula, Phys. Rev. D 49, 6920 (1994),
  doi:10.1103/PhysRevD.49.6920, and the walk itself, Cedzich, Joye, Werner and Werner (row C1 of `PRIOR_ART.md`);
  Dellar, Lapitski, Palpacelli and Succi, Phys. Rev. E 83, 046706 (2011), doi:10.1103/PhysRevE.83.046706, the isotropy
  of three-dimensional quantum lattice Boltzmann schemes (in `PRIOR_ART.md`; its reading is owed by campaign 114).
- Madelung, Z. Phys. 40, 322 (1927), doi:10.1007/BF01400372: one walker's wave as a fluid, inviscid; a lone walker's
  fluid is Madelung's, not water.
- Rau, Phys. Rev. 129, 1880 (1963), doi:10.1103/PhysRev.129.1880; Scarani, Ziman, Štelmachovič, Gisin and Bužek, Phys.
  Rev. Lett. 88, 097905 (2002), doi:10.1103/PhysRevLett.88.097905: the fresh reader as a collision model (the paper's
  credit).
- Avron, Seiler and Zograf, Phys. Rev. Lett. 75, 697 (1995), doi:10.1103/PhysRevLett.75.697; Avron, J. Stat. Phys. 92,
  543 (1998), doi:10.1023/A:1023084404080; Braginskii, "Transport processes in a plasma", in Reviews of Plasma Physics,
  vol. 1, ed. M. A. Leontovich (Consultants Bureau, New York, 1965), p. 205: odd viscosity, the form of the frame-step
  reading's turn about colour's axis (3d).
- Airy, "Tides and Waves", Encyclopaedia Metropolitana, Mixed Sciences vol. 3 (London, 1845), pp. 241-396; Lamb,
  Hydrodynamics, sixth edition (Cambridge University Press, 1932; read in the Dover printing of 1945, the same pages),
  Art. 228, p. 364 (`sigma^2 = g k tanh kh`), and Art. 348, pp. 623-624 (the decay `2 nu k^2` of waves on deep water):
  waves at finite depth and their weak viscous damping (3f).
- Named for WATER-WALK-2, not used here: Guo, Zheng and Shi, Phys. Rev. E 65, 046308 (2002),
  doi:10.1103/PhysRevE.65.046308, forcing; Körner, Thies, Hofmann, Thürey and Rüde, J. Stat. Phys. 121, 179 (2005),
  doi:10.1007/s10955-005-8879-8, the free surface; Appert and Zaleski, Phys. Rev. Lett. 64, 1 (1990),
  doi:10.1103/PhysRevLett.64.1, and Rothman and Keller, J. Stat. Phys. 52, 1119 (1988), doi:10.1007/BF01019743, as the
  mesh tier's EDGE-0 credits them; Salmon, J. Mar. Res. 57, 503 (1999), doi:10.1357/002224099764805174, and Zhou,
  Lattice Boltzmann Methods for Shallow Water Flows (Springer, Berlin, 2004), doi:10.1007/978-3-662-08276-8, chapters 2
  and 3, pp. 7-33: shallow water on a lattice.

## 13. What it does not claim

That WW-B is the coherent walk (it is the walk's travel and read on occupations, section 10); that the walk takes its
frames' places independently (IND is a reading; COH keeps the coherence, and D2 measures the difference); that WW-B
computes water's viscous stress (derived otherwise, lines C and CH); anything a set holds beyond one walker (section 10:
the convective term, the shared-against-private read, the three-occupant parity, owed to WATER-WALK-2); the free surface,
sloshing and its period (WATER-WALK-2, with the finite-depth law); turbulence; ice, clouds, rain and the mW molecular
level; that the weight of line E is the walk's (owed, 3g); any physical unit beyond the printed mapping; that any number
here is proved in Lean (each is computed); that WW-B is better or worse than the generic solver (no head-to-head);
anything about the 256 by 256 shallow-water solver of `km_world.rs`, which stays as it is; that the central-limit route
gives isotropy at any finite `N` the cube can hold.

## 14. The lead's nine proposals, checked

1. Frame and read as streaming and collision: the read's form is the relaxation's (3f, stands); a read after every
   frame is unstable on the walk's frames (3d, killed on paper); the read once a beat stands (IND, COH).
2. The collision as the site reader shared by the occupants: stands as a reading; kept or fresh and what each drops,
   section 10; what the shared reader gives a set beyond one walker is owed (section 10).
3. The velocity moments: isotropic at second order on the beat, not at fourth (3b); the carrier cannot give an
   isotropic viscosity with the walk's own shares; the route owed is named (3e).
4. Mass: kept by the read's construction, trace preserving (3h); line A audits it.
5. The body force: owed (3g); applied as the scene's at the read in line E.
6. The reads: (a) to (d) as lines A, B, C and D with derived bars, with V, CH, C2 and D2 beside them; (e)'s
   hydrostatic profile as line E; the first sloshing mode needs a free surface WW-B does not hold, and its reference at
   the cube's depth is the finite-depth law, not shallow-water theory (`1.309` in period at `kh = pi/2`): WATER-WALK-2's,
   with 3f's floor making the mode overdamped under the forced reader.
7. The instrument: section 8.
8. Not claimed: section 13.
9. Credits: section 12.

## 15. Before the freeze

(i) WW-B is the beat-step reading of the forced reader on two travels, IND and COH; the frame-step reading is killed
for the carrier section 4 defines. (ii) The independence of the frames' places is IND's reading; COH stakes the
alternative and D2 grades the cost. (iii) The stress carry on CARRY is a reconstruction of the second moments, defined
in section 4, and its keep is the lumped product of three fresh overlaps. (iv) Every derived value was recomputed by
QR with its condition number, and G2 recomputes it from section 4. (v) **Ruled by the research lead on 2026-12-20:
reads stay in the record's class, keep 0 to 1, as `Read.lean` holds them; a read past the quarter turn is not admitted.**
`51/56` is the forced reader's value and line V stakes it; the route to a lower and isotropic viscosity is
WATER-WALK-2's (reading every `N` beats; what sets `N` and the viscosity). After mend 3: `Audit/prereview_check.py`
and `Audit/prereg_audit.py`, then the freeze, committed alone.

## 16. Mend 1, finding by finding

| finding | what was wrong | what changed, and where |
|---|---|---|
| 1 (blocker) | D3Q19's degenerate pairs were split by the root-finder; its `R` and G5's value were off; the walk's body-diagonal pairs carried the same error | every eigenvalue recomputed by QR, sector by sector (3, "How the numbers were derived"); the 3e table; D3Q19 at its closed forms, `0.1666666380`, `R = 0.9991953023`; IND's body-diagonal pair `0.6666972581` (both); C and CH regions, P-C, P-CH; G5 from the closed form within `2^-22` |
| 2 (blocker) | G4's plant at `2^-1` left every occupation positive (`1/7`) | G4's plant at `2^0`, smallest `f_c/W_c = -5/7`; the staked amplitude keeps `f_c/W_c > 0.998` (section 6) |
| 3 (blocker) | the M-LONE-READ-FOR-A-JOINT discharge claimed a set-only quantity the carrier's linearity gives one walker; line B's LONE hypothesis treated `j` as a flavour vector | section 10 rewritten: the linear response is one walker's (the signed kernel), Proposition 2.31 cited, Theorems 2.29 and 2.30 cited as they read, the convective term, the shared-against-private read and the parity owed to WATER-WALK-2; line B relabelled the momentum audit with a planted drop (section 5); WHY and section 1 narrowed |
| 4 | the arm named KEPT was not the kept reader's travel | arms renamed: IND (independent frames) and COH (the coherent beat, the kept reader's travel), COH staked with its tensor equilibrium `S = diag(327/256, 67/32, 5/4)` (section 4), lines CH and D2 on it; the cost of independence graded as D2-COST |
| 5 | lines held by the carrier's definition were read as the walk's water; no line graded sound in every direction | section 5 names the lines that hold by definition; the campaign's reading narrowed to the instrument's reproduction and the cross-direction findings; line D2 grades long-wave sound from two wavevectors per direction |
| 6 | FRESH was one lumped read, not a fresh reader each frame | renamed CARRY, a stress carry of keep `3 sqrt 3/8` once a beat; section 10 says the interleaved fresh reads are the killed 3d reading |
| 7 | margins typed; no estimator; edges not at cell plus margin | the estimator defined (the one-beat transfer from one start per component; CARRY's closed sector); every margin derived from `gamma_512`, `eps_H` and the condition numbers, rounded up to a power of two; every edge at cell edge plus margin (section 5, the block) |
| 8 | G2 could not be written from section 4 | section 4 now holds the spin rule, the hops, the frames, the shares, the three arms, CARRY's carry and the frame-step reading |
| 9 | G4's "2^11 roundings" read as operations against about `5.1e3` | the depth of the longest rounding chain, at most 512, with `gamma_n = n u/(1 - n u)`; A's bound `gamma_512 = 5.684342e-14` a beat, B's `6 gamma_512/a` |
| 10 | line E's cell depended on the wall layer without saying so | the window's reason stated with the layer's measured decay; E's cell `4/7` plus `6.35e-8`; its margin derived from the column's fixed-point rounding (section 5) |
| 11 | the tables mixed wavevectors without naming them | every row of 3e names its wavevector; `R` is named a ratio across the seven box wavevectors |
| 12 | M-JOINT-NOT-MEASURED cited a proof the record does not hold | section 10: Theorem 2.30 cited; the carrier discards the three-occupant parity by its definition; measured by nobody here, owed |
| 13 | Lamb's weak-damping law out of its regime; `0.3 %` | 3f: damping parameter `1.87`, viscous layer `27.9` cells, overdamped; `0.32 %`; `g = 0.043` for a parameter of `0.1` |
| 14 | line A's contrast set unlike objects head to head | the contrast deleted from line A and from 3h; item 2.7 kept as a fact about the cube, read at `3964d74fc` |
| note 15 | two credits missing; nine not confirmed | Yepez (2001) and Succi, Fillion-Gourdeau and Palpacelli (2015) added; every credit with a DOI checked against it on Crossref (section 12; mend 2 gives the four without one by edition and page); the disclosure sentence removed |
| note 16 | an unsupported cause and an unsupported stability number | 3d states the growth without a cause; 3e states the largest `|lambda|` over the samples and its limit at `k -> 0` |
| note 17 | the floor's question to the lead | ruled 2026-12-20 and recorded in 3f and 15 (v); line V stakes the forced reader's viscosity |

## 17. Mend 2, the read of mend 1

| item | what was wrong | what changed, and where |
|---|---|---|
| N1 | line D2's ALIKE edge was IND's own derived value, so IND's ALIKE held by the edge's definition; the prose said `1` to `1.0001`, which was not the block's edge | line D2 staked on each arm's long-wave law, found by least squares at box sizes 192 to 768 away from both staked wavevectors and read at `k = 2 pi/64` and `k = 2 pi/128`: IND `1 + 0.525062878 k^4 + 2.15772569 k^6`, COH `sqrt(67/40) + 0.0770070225 k^4 + 0.105616585 k^6`; each cell the law's value with its truncation bound, each margin from rounding; the region edges written in the prose as in the block; COH's UNEVEN bar the same way (3e, 5, 6, the block) |
| N2 | sections 2, 11 and 12 said each entry was checked against its DOI, and five carried none | sections 2, 11 and 12 now say each entry that has a DOI; Chapman and Cowling, Braginskii, Airy and Lamb cited by edition and page as read; Zhou (2004) has a Springer DOI, 10.1007/978-3-662-08276-8, now cited with its pages |
| note | CARRY's stability figure came from a sample the stake did not give | 3e: CARRY's largest `|lambda|` over the same octant grid as IND and COH, 2,196 points `(pi/12)(i, j, k)` with the origin excluded, `0.89152` at `(pi/12)(1, 0, 0)`, and its limit at `k -> 0`; the random points dropped from IND's and COH's sentence, whose maxima are grid points |

## 18. Mend 3, the read of mend 2

| item | what was wrong | what changed, and where |
|---|---|---|
| M1 | line D2 reads on boxes up to `128^3`, and G3's three-way identity covered `64^3` only; section 8 gave the `64^3` buffer size | G3 now compares the three implementations on `128^3` (IND and COH) as well as `64^3`, its plants (a) and (b) on both and a plant (c), an index wrapped at 64, on `128^3` (section 6); section 5 says `128^3` is tied to the three by G3; section 8 gives 32 bytes a site, 8 MiB a buffer on `64^3` and 64 MiB on `128^3`, and checks them against the kernel tier's fixed pages (2,049 for the `128^3` pair and header, under the 5,788 of S1X's lane D-W) and WebGPU's default limits (128 MiB a storage binding) |
| N3 | the truncation bound carries the miss at box size 96 as `k^10`, where the misses scale as about `k^8.4` | kept: one sentence in 3e says the `k^10` and `k^8` carries are the conservative choice, with each arm's measured exponents and the bound's excess (1.9 and 2.0 times the miss at `2 pi/64`, 1.3 and 1.2 at `2 pi/128`); the bound is named the staked truncation bound |

```prereview
[
 {"kind": "stake", "id": "A", "quantity": "mass audit: max over runs of |M_T - M_0| / (M_0 T), a beat", "margin": 8.881784197001252e-16, "margin_reason": "the totals are compensated sums, each off by at most 2u (u = 2^-53); 4u < 2^-50", "regions": [{"name": "MET", "hi": 5.773159728051137e-14}], "separates": [["KEPT", "DROPPED"]], "table": [{"hypothesis": "KEPT", "label": "the read keeps the count; rounding chains at most 512 deep: gamma_512 a beat", "reads": [0.0, 5.684341886081125e-14], "expect": "MET"}, {"hypothesis": "DROPPED", "label": "a read keeping 1 - 2^-30 of each count a beat", "reads": 9.313225746154785e-10, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-A", "stake": "A", "lands": 9.313225746154785e-10, "must": {"lo": 1e-11, "hi": 1e-08}},
 {"kind": "stake", "id": "B", "quantity": "momentum audit: max over sites, beats, components of |sum_c f_c c_i - j_i| / (rho a), a = 2^-10", "margin": 9.094947017729282e-13, "margin_reason": "the bound 6 gamma_512/a already holds the read's rounding and the audit's own; what remains is below 2^-40", "regions": [{"name": "MET", "hi": 3.501554601825972e-10}], "separates": [["KEPT", "DROPPED"]], "table": [{"hypothesis": "KEPT", "label": "the read's identity sum c W (c . S^-1 j) = j, rounding only: 6 gamma_512/a", "reads": [0.0, 3.492459654808243e-10], "expect": "MET"}, {"hypothesis": "DROPPED", "label": "a read dropping the momentum across (1,1,1)/sqrt 3; j along an axis", "reads": 0.6666666666666666, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-B", "stake": "B", "lands": 0.6666666666666666, "must": {"lo": 0.5, "hi": 0.9}},
 {"kind": "stake", "id": "V", "quantity": "the forced viscosity: IND's shear rate per |k|^2 at k = (2 pi/64)(1,0,0), polarisation mean", "margin": 2.384185791015625e-07, "margin_reason": "a rate per |k|^2 moves by at most cond 4 eps_H/(|lambda| |k|^2) = 1.46e-7 (section 5); 2^-22 = 2.38e-7", "regions": [{"name": "MET", "lo": 0.9116366951814209, "hi": 0.911637174018579}], "separates": [["FORCED", "CARRY"], ["FORCED", "STANDARD"]], "table": [{"hypothesis": "FORCED", "label": "keep 0, the forced reader's bit whole at the beat (51/56 at long waves)", "reads": [0.9116369336, 0.9116369355999999], "expect": "MET"}, {"hypothesis": "CARRY", "label": "a stress carry of keep 3 sqrt 3/8", "reads": 4.662320074, "expect": "BETWEEN"}, {"hypothesis": "STANDARD", "label": "D3Q19 at keep 0", "reads": 0.166666638, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-V", "stake": "V", "lands": 4.662320074, "must": {"lo": 4.0, "hi": 5.0}},
 {"kind": "stake", "id": "C", "quantity": "R: least over largest of the fourteen shear rates per |k|^2 at the seven box wavevectors (2 pi/64)(direction), C", "margin": 9.5367431640625e-07, "margin_reason": "R moves by at most 1.76e-7 (IND), 1.16e-7 (COH), 7.27e-7 (the D3Q19 control) from the estimator's rounding and the condition numbers (section 5); 2^-20 = 9.54e-7", "regions": [{"name": "ANISO", "lo": 0.5973015648256836, "hi": 0.5973034741743164}, {"name": "ISO", "lo": 0.9991943476256836}], "separates": [["WALK", "ISO"]], "table": [{"hypothesis": "WALK", "label": "IND: the walk's product shares, read whole once a beat", "reads": [0.5973025185, 0.5973025205], "expect": "ANISO"}, {"hypothesis": "ISO", "label": "an isotropic viscous stress, as the D3Q19 control reads it at the same wavevectors", "reads": [0.9991953013, 0.9991953033], "expect": "ISO"}]},
 {"kind": "plant", "id": "P-C", "stake": "C", "lands": 0.9991953023, "must": "ISO"},
 {"kind": "stake", "id": "CH", "quantity": "R: least over largest of the fourteen shear rates per |k|^2 at the seven box wavevectors (2 pi/64)(direction), CH", "margin": 9.5367431640625e-07, "margin_reason": "R moves by at most 1.76e-7 (IND), 1.16e-7 (COH), 7.27e-7 (the D3Q19 control) from the estimator's rounding and the condition numbers (section 5); 2^-20 = 9.54e-7", "regions": [{"name": "ANISO", "lo": 0.45911989202568354, "hi": 0.4591218013743164}, {"name": "ISO", "lo": 0.9991943476256836}], "separates": [["WALK", "ISO"]], "table": [{"hypothesis": "WALK", "label": "COH: the coherent beat with its tensor equilibrium", "reads": [0.45912084569999995, 0.4591208477], "expect": "ANISO"}, {"hypothesis": "ISO", "label": "an isotropic viscous stress, as the D3Q19 control reads it at the same wavevectors", "reads": [0.9991953013, 0.9991953033], "expect": "ISO"}]},
 {"kind": "plant", "id": "P-CH", "stake": "CH", "lands": 0.9991953023, "must": "ISO"},
 {"kind": "stake", "id": "C2", "quantity": "CARRY's shear rate per |k|^2 at k = (2 pi/64)(1,0,0), polarisation mean, over IND's", "margin": 9.5367431640625e-07, "margin_reason": "the ratio moves by at most 9.29e-7 (CARRY's closed sectors, condition 1.31, and IND's x rates; section 5); 2^-20 = 9.54e-7", "regions": [{"name": "MATTERS", "lo": 5.114228073525683, "hi": 5.114229982874316}, {"name": "NEUTRAL", "lo": 0.9999990453256836, "hi": 1.0000009546743165}], "separates": [["MATTERS", "NEUTRAL"]], "table": [{"hypothesis": "MATTERS", "label": "a stress carry of keep 3 sqrt 3/8 (4.706444 at long waves)", "reads": [5.1142290271999995, 5.1142290292], "expect": "MATTERS"}, {"hypothesis": "NEUTRAL", "label": "the keep leaves the stress as keep 0 does", "reads": [0.999999999, 1.000000001], "expect": "NEUTRAL"}]},
 {"kind": "plant", "id": "P-C2", "stake": "C2", "lands": 1.0, "must": "NEUTRAL"},
 {"kind": "stake", "id": "D", "quantity": "sound: phase speed, cells a beat, of the density wave at k = (2 pi/64)(1,0,0), IND", "margin": 1.4901161193847656e-08, "margin_reason": "the sound eigenvalue's phase moves by at most cond 4 eps_H/|lambda|, the speed by 1.49e-8 (section 5); 2^-26 = 1.49012e-8", "regions": [{"name": "MET", "lo": 1.3241152206988387, "hi": 1.3241152525011612}], "separates": [["BEAT", "COHERENT"], ["BEAT", "STANDARD"], ["BEAT", "LIGHT"]], "table": [{"hypothesis": "BEAT", "label": "cs2 = 7/4 from the beat's alike axes, at this k", "reads": [1.3241152355999999, 1.3241152376], "expect": "MET"}, {"hypothesis": "COHERENT", "label": "the coherent beat's shares (S_xx = 327/256)", "reads": 1.1307080444, "expect": "BETWEEN"}, {"hypothesis": "STANDARD", "label": "cs2 = 1/3, D3Q19", "reads": 0.5774276588, "expect": "BETWEEN"}, {"hypothesis": "LIGHT", "label": "the walk's front, three cells a beat", "reads": 3.0, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-D", "stake": "D", "lands": 1.1307080444, "must": {"lo": 1.0, "hi": 1.25}},
 {"kind": "stake", "id": "D2I1", "quantity": "the largest over the smallest of the long-wave sound speeds (4 c(k d) - c(2 k d))/3 of the seven directions d, k = 2 pi/64, on IND", "margin": 5.960464477539063e-08, "margin_reason": "the ratio's rounding at this wavevector: 2.7e-08 (IND), 4.57e-08 (COH) from the speeds' bounds (section 5); 2^-24 = 5.96e-8", "regions": [{"name": "ALIKE", "lo": 1.000050512347, "hi": 1.000050904609}, {"name": "UNEVEN", "lo": 1.294225090469, "hi": 1.294225227144}], "separates": [["IND", "COHERENT"]], "table": [{"hypothesis": "IND", "label": "IND's law 1 + A k^4 + B k^6 at k = 2 pi/64, with its truncation bound", "reads": [1.000050571951718, 1.0000508450038186], "expect": "ALIKE"}, {"hypothesis": "COHERENT", "label": "COH's law sqrt(67/40) + A' k^4 + B' k^6 at k = 2 pi/64", "reads": [1.2942251500738384, 1.2942251675387564], "expect": "UNEVEN"}]},
 {"kind": "plant", "id": "P-D2I1", "stake": "D2I1", "lands": 1.2942251545437335, "must": "UNEVEN"},
 {"kind": "stake", "id": "D2C1", "quantity": "the largest over the smallest of the long-wave sound speeds (4 c(k d) - c(2 k d))/3 of the seven directions d, k = 2 pi/64, on COH", "margin": 5.960464477539063e-08, "margin_reason": "the ratio's rounding at this wavevector: 2.7e-08 (IND), 4.57e-08 (COH) from the speeds' bounds (section 5); 2^-24 = 5.96e-8", "regions": [{"name": "ALIKE", "lo": 1.000050512347, "hi": 1.000050904609}, {"name": "UNEVEN", "lo": 1.294225090469, "hi": 1.294225227144}], "separates": [["COH", "NOCOST"]], "table": [{"hypothesis": "COH", "label": "COH's law sqrt(67/40) + A' k^4 + B' k^6 at k = 2 pi/64, with its truncation bound", "reads": [1.2942251500738384, 1.2942251675387564], "expect": "UNEVEN"}, {"hypothesis": "NOCOST", "label": "COH alike: IND's law at k = 2 pi/64", "reads": [1.000050571951718, 1.0000508450038186], "expect": "ALIKE"}]},
 {"kind": "plant", "id": "P-D2C1", "stake": "D2C1", "lands": 1.0000507801424139, "must": "ALIKE"},
 {"kind": "stake", "id": "D2I2", "quantity": "the largest over the smallest of the long-wave sound speeds (4 c(k d) - c(2 k d))/3 of the seven directions d, k = 2 pi/128, on IND", "margin": 1.1920928955078125e-07, "margin_reason": "the ratio's rounding at this wavevector: 5.32e-08 (IND), 9.07e-08 (COH) from the speeds' bounds (section 5); 2^-23 = 1.19e-7", "regions": [{"name": "ALIKE", "lo": 1.000002959273, "hi": 1.000003198167}, {"name": "UNEVEN", "lo": 1.294218239913, "hi": 1.294218478362}], "separates": [["IND", "COHERENT"]], "table": [{"hypothesis": "IND", "label": "IND's law 1 + A k^4 + B k^6 at k = 2 pi/128, with its truncation bound", "reads": [1.0000030784827392, 1.000003078956788], "expect": "ALIKE"}, {"hypothesis": "COHERENT", "label": "COH's law sqrt(67/40) + A' k^4 + B' k^6 at k = 2 pi/128", "reads": [1.2942183591223115, 1.2942183591526326], "expect": "UNEVEN"}]},
 {"kind": "plant", "id": "P-D2I2", "stake": "D2I2", "lands": 1.2942183591245042, "must": "UNEVEN"},
 {"kind": "stake", "id": "D2C2", "quantity": "the largest over the smallest of the long-wave sound speeds (4 c(k d) - c(2 k d))/3 of the seven directions d, k = 2 pi/128, on COH", "margin": 1.1920928955078125e-07, "margin_reason": "the ratio's rounding at this wavevector: 5.32e-08 (IND), 9.07e-08 (COH) from the speeds' bounds (section 5); 2^-23 = 1.19e-7", "regions": [{"name": "ALIKE", "lo": 1.000002959273, "hi": 1.000003198167}, {"name": "UNEVEN", "lo": 1.294218239913, "hi": 1.294218478362}], "separates": [["COH", "NOCOST"]], "table": [{"hypothesis": "COH", "label": "COH's law sqrt(67/40) + A' k^4 + B' k^6 at k = 2 pi/128, with its truncation bound", "reads": [1.2942183591223115, 1.2942183591526326], "expect": "UNEVEN"}, {"hypothesis": "NOCOST", "label": "COH alike: IND's law at k = 2 pi/128", "reads": [1.0000030784827392, 1.000003078956788], "expect": "ALIKE"}]},
 {"kind": "plant", "id": "P-D2C2", "stake": "D2C2", "lands": 1.0000030789040995, "must": "ALIKE"},
 {"kind": "stake", "id": "E", "quantity": "weight: least-squares slope of -ln rho(z) over z in [8, 55] at beat 2^15, over g = 2^-13, IND's walled column", "margin": 2.9802322387695312e-08, "margin_reason": "the column's fixed point holds at most gamma_512 of rounding a beat against a contraction of 0.998645563 a beat, 4.2e-11 in ln rho, 2.15e-8 in the slope over g; 2^-25 = 2.98e-8", "regions": [{"name": "MET", "lo": 0.5714285835976776, "hi": 0.5714286862023223}], "separates": [["BEAT", "COHERENT"], ["BEAT", "STANDARD"]], "table": [{"hypothesis": "BEAT", "label": "cs2 = 7/4 with the wall layer's remnant +6.35e-8 in the window", "reads": [0.5714286134, 0.5714286564], "expect": "MET"}, {"hypothesis": "COHERENT", "label": "the coherent beat's z variance, 5/4", "reads": [0.8000001864999999, 0.8000002465], "expect": "BETWEEN"}, {"hypothesis": "STANDARD", "label": "cs2 = 1/3", "reads": 3.0, "expect": "BETWEEN"}]},
 {"kind": "plant", "id": "P-E1", "stake": "E", "lands": 1.1428572753, "must": {"lo": 1.0, "hi": 1.3}},
 {"kind": "plant", "id": "P-E2", "stake": "E", "lands": 0.8000002165, "must": {"lo": 0.7, "hi": 0.9}},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "A": ["MET", "BETWEEN"]}, "branches": [{"id": "A-VOID", "when": {"gate": ["fail"]}}, {"id": "A-KEPT", "when": {"gate": ["pass"], "A": ["MET"]}}, {"id": "A-LEAK", "when": {"gate": ["pass"], "A": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "B": ["MET", "BETWEEN"]}, "branches": [{"id": "B-VOID", "when": {"gate": ["fail"]}}, {"id": "B-KEPT", "when": {"gate": ["pass"], "B": ["MET"]}}, {"id": "B-LOST", "when": {"gate": ["pass"], "B": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "V": ["MET", "BETWEEN"]}, "branches": [{"id": "V-VOID", "when": {"gate": ["fail"]}}, {"id": "V-MET", "when": {"gate": ["pass"], "V": ["MET"]}}, {"id": "V-MISS", "when": {"gate": ["pass"], "V": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "C": ["ANISO", "ISO", "BETWEEN"]}, "branches": [{"id": "C-VOID", "when": {"gate": ["fail"]}}, {"id": "C-ANISO", "when": {"gate": ["pass"], "C": ["ANISO"]}}, {"id": "C-ISO", "when": {"gate": ["pass"], "C": ["ISO"]}}, {"id": "C-OTHER", "when": {"gate": ["pass"], "C": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "CH": ["ANISO", "ISO", "BETWEEN"]}, "branches": [{"id": "CH-VOID", "when": {"gate": ["fail"]}}, {"id": "CH-ANISO", "when": {"gate": ["pass"], "CH": ["ANISO"]}}, {"id": "CH-ISO", "when": {"gate": ["pass"], "CH": ["ISO"]}}, {"id": "CH-OTHER", "when": {"gate": ["pass"], "CH": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "C2": ["MATTERS", "NEUTRAL", "BETWEEN"]}, "branches": [{"id": "C2-VOID", "when": {"gate": ["fail"]}}, {"id": "C2-MATTERS", "when": {"gate": ["pass"], "C2": ["MATTERS"]}}, {"id": "C2-NEUTRAL", "when": {"gate": ["pass"], "C2": ["NEUTRAL"]}}, {"id": "C2-OTHER", "when": {"gate": ["pass"], "C2": ["BETWEEN"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "D": ["MET", "BETWEEN"]}, "branches": [{"id": "D-VOID", "when": {"gate": ["fail"]}}, {"id": "D-MET", "when": {"gate": ["pass"], "D": ["MET"]}}, {"id": "D-MISS", "when": {"gate": ["pass"], "D": ["BETWEEN"]}}]},
 {"kind": "branches", "first_match": true, "outcomes": {"gate": ["pass", "fail"], "D2I1": ["ALIKE", "UNEVEN", "BETWEEN"], "D2I2": ["ALIKE", "UNEVEN", "BETWEEN"], "D2C1": ["ALIKE", "UNEVEN", "BETWEEN"], "D2C2": ["ALIKE", "UNEVEN", "BETWEEN"]}, "branches": [{"id": "D2-VOID", "when": {"gate": ["fail"]}}, {"id": "D2-COST", "when": {"gate": ["pass"], "D2I1": ["ALIKE"], "D2I2": ["ALIKE"], "D2C1": ["UNEVEN"], "D2C2": ["UNEVEN"]}}, {"id": "D2-NOCOST", "when": {"gate": ["pass"], "D2I1": ["ALIKE"], "D2I2": ["ALIKE"], "D2C1": ["ALIKE"], "D2C2": ["ALIKE"]}}, {"id": "D2-OTHER-C", "when": {"gate": ["pass"], "D2I1": ["ALIKE"], "D2I2": ["ALIKE"]}}, {"id": "D2-OTHER-I", "when": {"gate": ["pass"]}}]},
 {"kind": "branches", "outcomes": {"gate": ["pass", "fail"], "E": ["MET", "BETWEEN"]}, "branches": [{"id": "E-VOID", "when": {"gate": ["fail"]}}, {"id": "E-MET", "when": {"gate": ["pass"], "E": ["MET"]}}, {"id": "E-MISS", "when": {"gate": ["pass"], "E": ["BETWEEN"]}}]},
 {"kind": "numbers", "cited": [{"value": "28.56", "source": "engine/crates/holon-render/tests/km_referees.rs"}, {"value": "0.0014 %", "source": "STANCE.md"}, {"value": "3.90625", "source": "engine/crates/holon-render/src/km_world.rs"}, {"value": "1,454", "source": "engine/kernel/WGSL_RESULTS.md"}, {"value": "33 %", "source": "conformance/mesh/FLUID0_RESULTS.md"}, {"value": "1480 m/s", "source": "textbook: water's speed of sound near 20 C, about 1480 m/s (Kinsler, Frey, Coppens and Sanders, Fundamentals of Acoustics)"}, {"value": "0.3065 %", "source": "derived: IND, the x shear rate per k^2 from n = 1 to n = 2 of 2 pi/64, section 3e"}, {"value": "0.31 %", "source": "derived: the same, rounded"}, {"value": "0.0848 %", "source": "derived: COH, the same, section 3e"}, {"value": "0.00026 %", "source": "derived: D3Q19, the same, from its closed form, section 3e"}, {"value": "32.8 %", "source": "derived: CARRY, the same, section 3e"}, {"value": "0.32 %", "source": "derived: 9.81 m/s^2 times (0.013966 s)^2 over 15.625 m against 2^-13, section 3f"}, {"value": "0.3 %", "source": "derived: draft 1's rounding of the same, corrected in mend 1"}, {"value": "119 %", "source": "derived: exp(0.043 times 32 over 7/4), the density rise over the depth at g = 0.043, section 3f"}, {"value": "5,788", "find": "(memory (export \"memory\") 5788 5788)", "source": "engine/kernel/src_dw/00_memory.wat"}, {"value": "65,536", "source": "engine/kernel/src/00_memory.wat"}, {"value": "2,049", "source": "derived: 2 x 128^3 sites x 32 bytes over 65,536 bytes a page, plus one page, section 8"}]},
 {"kind": "new_files", "paths": ["engine/kernel/src/w0_waterwalk.wat", "engine/crates/holon-kernel-ref/src/water_walk.rs", "engine/crates/holon-kernel-ref/src/water_walk_fourier.rs", "engine/kernel/wgsl/water_walk_main.wgsl", "conformance/water_observatory/water_walk1/gates.mjs", "conformance/water_observatory/water_walk1/read.mjs"]}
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
witness: `CIRISHolon.Read.read_contracts` (the class, keep 0 to 1, never lengthens).
witness: `CIRISHolon.ReadWidth.one_bit_iff` (keep 0 is one whole bit).
witness: `CIRISHolon.ReadStack.kept_three_thirds` (the forced reader's keep).
witness: `CIRISHolon.ReadStack.fresh_three_thirds` (CARRY's keep).
witness: `CIRISHolon.LocalState.walker_walk_is_lone` (Proposition 2.31: the per-walker beat is the lone walker's).
witness: `CIRISHolon.LocalState.siteBeat_eq` (the site reader reads the occupants' sum).
witness: `CIRISHolon.LocalState.site_walk_not_lone` (Theorem 2.29: shared readers leave the set in a state private ones do not).
witness: `CIRISHolon.LocalState.site_joint_triple_sees` (Theorem 2.30: three occupants hold a parity every pair misses).
witness: `CIRISHolon.Drive.driven_frame_scaled_mode` (the drive scales the mode and pushes nothing).
witness: `CIRISHolon.ForcedThree.kick_proportional_is_turn` (a kick turns the walk only when proportional to the mode).
