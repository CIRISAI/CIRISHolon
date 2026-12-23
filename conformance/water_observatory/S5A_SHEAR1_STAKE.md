# S5A-SHEAR-1: TIP3P's shear rent on the kernel's S5a slab, read at two wave numbers from the slab's own motion with the bath off. TIP3P is a declared, fitted model; the slab is not water and not the observatory's derived model. DRAFT 1, not frozen, not reviewed

Draft 1. This is the stake, committed alone, before any code (`PROCESS.md`, a registration's life, step 1). No reviewer has read it. The freeze waits on one adversarial review by a fresh reader, its fixes applied in one pass, and on the audit; the text is frozen only by a commit that changes the title's mark and `status:`. The reviews go in `study/forward/kernel.s5a.shear_rent/reviews/`. No gate runs before S5a, the kernel tier this stake reads, stands at its branch (g) (`engine/SCAFFOLD.md` section 15.4). At this draft S5a has a contract (`engine/kernel/SPEC_S5.md`) and no code.

In plain words. Space is cells and time is frames. A pattern moves at most one cell a frame, and three frames make a beat. The kernel stacks programs on that walk, one tier on the next, each carrying what the tier below hands up. Its fifth, S5a, holds water: 144 water molecules in a thin film, stepped 2.5 femtoseconds at a time. That water is not worked out from the walk. It is TIP3P, a model of water that Jorgensen and co-workers fitted to measured water in 1983, and every mark S5a draws says so. The question is one a reader can check. Leave the film alone and its molecules jiggle. Now and then the jiggling lines up into a gentle sideways current, a wave across the film. How fast does that current fade? Divide the fading rate by the square of the wave's number and you have the film's shear rent: how strongly one layer of the film drags the next. We read it for the longest wave the film holds, 18.6 Å, and for a wave half as long, from the film's own motion, with nobody stirring it.

- Campaign: none. No campaign in `CAMPAIGNS.md` names a read on the kernel's water tier. Campaign 27's readouts are each "its own stake on the observatory's carrier" (`CAMPAIGNS.md:1681`), and this carrier is not the observatory's. The number is the research lead's to give.
- Serves: the kernel's S5a tier (`engine/SCAFFOLD.md` section 15.4, `engine/kernel/SPEC_S5.md`), which stakes no read of a rate of transport; and the water cube's port, whose fluid mixes each cell with its neighbours by a weight per step with no unit (`float visc = 0.015 + 0.42 * intactIce;`, `docs/holon-draw/fluid3d.js` line 272).
- Kernel tier of every staked read: S5a, the binary that S5a's results certify at its branch (g), named there with its sha256. It does not exist at this draft. The host refuses any other binary (G-W0).
- The host `conformance/water_observatory/s5a_shear1/shear_rent.mjs` (new) loads that binary through its own digest check, makes the walk through S5a's exports alone, writes the frame files, makes the reads and the gates, and makes every plant on a scratch instance or on a copy of the frames. The blind author's program (section 12) makes the second read.

## The stake block

```
task: none in GANTT.md; the kernel's water tier S5a (engine/SCAFFOLD.md section 15.4) and the water cube's port; the campaign number is the research lead's
experiment: kernel.s5a.shear_rent
status: DRAFT 1, not frozen, not reviewed
frozen at: at freeze (the commit that carries the frozen text, committed alone)
rule.RENT.quantity: q = log10(nu~(k1) in A^2/ps), nu~(k) = C(k,0) / (k^2 x the trapezoid integral of C(k,t) from 0 to 2.5 ps at 10 fs), C the film's transverse-current autocorrelation pooled over two polarizations and both signs of k, on the 800 bath-off segments of one walk of S5a from SCENE1, k1 = 2 pi / 18.630983 A = 0.337244 A^-1; TIP3P with S5a's 6 A shifted-force cut, 144 molecules, 300 K
rule.RENT.answers: NOT-READ | GAS | MODEL | WATER
rule.RENT.expected: MODEL
rule.RENT.chance: missing: the research lead rules no chances on this lane
rule.SLOPE.quantity: s = log2(nu~(k1) / nu~(2 k1)) on the same frames, 2 k1 = 0.674488 A^-1
rule.SLOPE.answers: NOT-READ | SWAPPED | VISCOUS | KINETIC | FLAT | STEEP
rule.SLOPE.expected: KINETIC
rule.SLOPE.chance: missing: the research lead rules no chances on this lane
printed: eta~ = rho nu~ at k1 and 2 k1 with rho read two ways (section 2) and at rho = 10^3 kg/m^3; nu~ along x and along y apart; the two polarizations' cross-correlation; S(k); R_eq; T and T_in; the film's centre-of-mass height and z momentum; the share of frames with a molecule at a wall; the centre-of-mass share of the kinetic energy; the 20 block reads of each line
runs: the staked walk W (2,319,600 steps), made twice and compared byte for byte; six walks off W for the gates and plants; two synthetic records; the blind author's program on W's frame files and on the synthetic gas record
varied: the wave number (k1, 2 k1), the polarization (x, y), the mode's phase (cos, sin)
rerun: node conformance/water_observatory/s5a_shear1/shear_rent.mjs --gates ; node conformance/water_observatory/s5a_shear1/shear_rent.mjs --plants ; node conformance/water_observatory/s5a_shear1/shear_rent.mjs --walk ; node conformance/water_observatory/s5a_shear1/shear_rent.mjs --walk --again ; node conformance/water_observatory/s5a_shear1/shear_rent.mjs --read
cost: W at 1,160 s a make at S5a's 0.5 ms a step and at 2,923 s at the scratch mirror's 1.26 ms, neither timed on W (section 13); a make that passes 3 hours stops, and both lines are NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/StraightLine.lean`, step 7, "Things last" (`step7_returns`): each frame turns a wave by a phase whose cosine is the product of the three cosines of its momenta; each of 1, 2, 3, 4, 6, 8, 16 and 32 frames is the exact return time of a named wave of the lattice of 32; and on the beat of any spin rule a pattern that returns after `P` beats is its first `P` beats and a counter. That no other return time occurs is a record (`conformance/omega/MASS_PERIOD1_RESULTS.md`), not a proof. Its comment cites, as a record and not as a proof, that "a pattern that is not the walk's own costs `7.873 %` of itself per beat to hold" (`conformance/omega/HELD_READS1_RUN.txt`, gate G3). `lean/CIRISHolon/Object.lean` names the question: a view survives a motion when some update on readings commutes with it (`Closed`, "A TIER is a Closed view of the tier below"). It prices a held reading in closed form: one step is `rentStep lam q s0 s = (1 - q) lam s + q s0`, and its orbit is the fixed point plus a geometric transient (`rent_closed_form`, with the hypothesis `(1 - q) lam ≠ 1`). `lean/CIRISHolon/Tier.lean` bundles a tier with its commuting square (`Tier`), and `Tier.stack` asks the coarse tier's fine step to be the fine tier's coarse update. `step2_three_frames_one_beat` gives the beat.

This stake does not test what the spine proves. The spine proves returns on the walk and prices a held reading. The stake reads the rent of one view that is not held, on a declared model at the kernel's tier 5: the transverse current of a film of 144 TIP3P molecules at the film's two longest wave numbers. With no deposit (`q = 0`) the rent orbit is `lam^n s0`, and the view loses `1 - lam` of itself each step. The hypothesis `(1 - q) lam ≠ 1` holds at `q = 0` for every `lam < 1`, which every cell with a fading current constructs (`lam = exp(-nu k^2 dt)`, `nu > 0`). The read does not assume a geometric fade: it takes the integral of the correlation, and the exponential is one of the four forms the cells carry (section 6). The walk's 7.873 % is a price on the walk; no cell of this stake is taken from it.

Water's place. Counted from the walk on the kernel's own ledger (tier 0 = S0), water is tier 5 (`engine/kernel/SPEC_S5.md:76, 115`), and tier 3 is the nucleus (`engine/kernel/SPEC_S3.md:48`). Counted from S2, S5 is three rungs up (`engine/SCAFFOLD.md:229-232`), and `TIERS.md` puts the molecule third above the fold (`TIERS.md:71-74`). On the drawn ladder water is 14 rungs up from the walk's rung, by each entry's one `below` link from `standard/registry/ladder.water.json` down to `ladder.one_cell`, with no `function` link among them. No record counts three from the walk, and no record derives water from it. From the tiers below, S5a inherits the kernel's pages, its ledger and its gates by digest, and none of their laws: its law is TIP3P, "a fitted model, Jorgensen et al. 1983, and not the engine's derived law", and every mark it draws carries the DECLARED bit (`engine/SCAFFOLD.md:504`; `engine/kernel/SPEC_S5.md:230`, `flags = 4`). What scales with the reader here is the read. The reader's acuity is its wave number, and SLOPE reads how the rent changes when that wave number doubles. The reader's phase inside the step is fixed in section 2.

The carrier on record. `engine/kernel/SPEC_S5.md` and `engine/SCAFFOLD.md` section 15.4 stake S5a: the engine's rigid TIP3P water (`holon_render::tip3p::WaterMd`), 144 molecules in a slab 18.630983 Å across, periodic in x and y. A soft wall acts on each molecule's centre-of-mass height below the floor and above the ceiling (`K_WALL` 40 kJ/mol/Å², `engine/crates/holon-render/src/tip3p.rs:358`; floor -10.815491 Å, ceiling 12.0 Å; the wall spring's `ω = 14.9 /ps`, `engine/SCAFFOLD.md:508`). The step is leapfrog with SHAKE at 2.5 fs. Every site pair is cut at 6 Å by the shifted force, with no Ewald sum, so "the first O-O peak and the hydrogen-bond count of M4 describe the engine's cut model and not TIP3P with PME" (`engine/SCAFFOLD.md:508`). The bath is Berendsen's at 300 K and 0.5 ps. The start SCENE1 is the shipped slab, `engine/crates/holon-render/data/water_slab.txt`, whose first line ends `T 301.4 K` (`engine/kernel/SPEC_S5.md:24-28`). S5a's scripts apply no shear drive. slab5(0) is "the record's NVE test", 2,500 steps with the bath off (`engine/kernel/SPEC_S5.md:252`), and slab5(1) is the bath test (`:255`). `engine/kernel/src/99_water5.wat` is in no commit.

The record's shear rents, every one on another carrier:
- VIEW-SEARCH-1, on the engine's derived model of water (not water), a minimal-basis liquid at imposed density, the observatory's carrier (`standard/registry/tiers.fluid_element.json:147`; `conformance/water_observatory/RESPONSE1_PREREG.md:78`). This stake calls it the observatory's derived model. The transverse current's rate `Γ_s` per seed is 2.90, 2.24, 2.38 /ps on 128 flexible waters and 2.80, 2.96, 3.08 on 128 rigid waters at `k = 0.40` Å⁻¹, and 3.55, 3.15, 4.16 on 432 rigid waters at `k = 0.27` (`conformance/water_observatory/VIEW_SEARCH_RESULTS.md:35-37`). Read as `η = ρ Γ_s / k²`, that is `1.4–1.9 × 10⁻⁴` Pa s at 128 waters and `4.4–5.8 × 10⁻⁴` at 432 (its title), from an exponential matched over lags while the correlation exceeds 0.2 (`conformance/water_observatory/view_search.py:171`). The record reads `Γ_s` barely moving while `k²` falls by 2.2, so `η(k)` rises by 2.7 (`VIEW_SEARCH_RESULTS.md:42`), and gives its numbers to 20 to 30 % (`:50`).
- RESPONSE-1's R3, the driven read on the 432-water rigid box: `Γ_s` pooled over three seeds `3.18 × 10¹²` /s, so `η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s`, spread [3.9, 5.0], equal to the equilibrium read on the same box (`conformance/water_observatory/RESPONSE1_RESULTS.md:17, 67-70`). The record's density for that model is `ρ ≈ 10³` kg/m³ (`:155`). `TIERS.md`'s fluid element row reads "driven shear rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read" (`TIERS.md:75`), and its continuum row reads "MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED" (`TIERS.md:76`). The model's sound is "about twice water's", and VIEW-SEARCH-1's "1,470 m/s" is superseded (`RESPONSE1_RESULTS.md:121-124`).
- TSCAN-HBOND, on 128 waters at 312 to 317 K: `3.9, 3.5 × 10⁻⁴` Pa s, and "the spread between campaigns is the honest uncertainty of a 5–6 ps read, a factor of two" (`conformance/water_observatory/TSCAN_HBOND_SEARCH_RESULTS.md:10, 20-21`).
- The long wave. "The hydrodynamic side needs 8,000 to 67,000 waters at water's relaxation time, and more for this model" (`conformance/water_observatory/SEAM_NS0_REVIEW.md:84-85`).
- Water. `nu = 1.003e-6 m^2/s` at 20 °C (`conformance/unify/reader_explore/kinetic/REPORT.md:109`); viscosity 1.002 mPa s at 20 °C (`standard/registry/ladder.drop.json:5`); `0.89` mPa s at 25 °C (`RESPONSE1_RESULTS.md:156`, Holmes, Parker and Povey 2011).
- TIP3P. The record holds no viscosity and no transverse-current read of TIP3P, on this slab or on any carrier (section 8). The literature's bulk TIP3P is 0.321 mPa s at 298 K and 1 bar, with Ewald sums (González and Abascal, J. Chem. Phys. 132, 096101, 2010).

## 1. The question

TIP3P is a declared model. The film S5a carries is not water, and it is not the observatory's derived model. On that film: how fast does the sideways current at the film's longest wave fade, as a kinematic shear rent `ν̃(k1)`, and how does the rent change when the reader's wave number doubles? Two lines answer. RENT places `ν̃(k1)` against three orders: a free gas of the same molecules at 300 K, the derived model's reads at 0.27 and 0.40 Å⁻¹, and water's own kinematic viscosity at 20 to 25 °C. SLOPE places `ν̃(k1) / ν̃(2k1)` against four forms of the rent's dependence on the wave number and against one host fault. Neither line reads water's viscosity, and neither reads `η(k → 0)`. On the record that needs 8,000 to 67,000 waters, 56 to 465 times this film's 144, and it stays owed on the observatory's carrier (campaign 27).

The form, and why. The read is VIEW-SEARCH-1's equilibrium form, `η = ρ Γ_s / k²`, on S5a's walk with the bath off at `k = 2π / 18.631` Å along x and along y, taken as an integral of the correlation instead of an exponential matched to it. No amendment of S5a is owed. Five reasons:
1. S5a's scripts apply no shear drive (quench5, slab5(0), slab5(1), framed5, wall5, wall5b, rows5 and fence5, `engine/kernel/SPEC_S5.md:248-272`), and a drive would amend S5a's contract, another stake's.
2. On the record the driven read equals the equilibrium read on the same box (R3, branch (a)).
3. "The cleaner rung 0: the equilibrium correlation function predicts both drives with no fit, by fluctuation and dissipation" (`SEAM_NS0_REVIEW.md:72-73`).
4. `m_advance` is S5a's plainest step: "no close, no marks" (`engine/kernel/SPEC_S5.md:216`).
5. The record's driven reads classified the mode at a signal-to-noise of 6 to 9, where the classifier errs (`SEAM_NS0_REVIEW.md:25-34`). The integral needs no classification and matches no curve.

For an exponential correlation `C(t) = C(0) exp(-ν k² t)` the integral gives `C(0) / (k² ∫C) = ν`, the hydrodynamic definition. For the free gas it gives that gas's own rent. One reader serves every cell's form.

Why a second wave number. One point gives a rent and no slope, and the slope is how the object scales with the reader's acuity. `2k1 = 0.674488` Å⁻¹ is the film's second wave number along each axis, a wavelength of 9.3 Å. Other wave numbers on this walk (`3k1`, the diagonal `(k1, k1)`, the z polarization) stay unread under the reserve (section 9).

## 2. Carrier

- The model: S5a as certified at its branch (g), unchanged. TIP3P (Jorgensen et al. 1983), DECLARED, `flags = 4` (`engine/kernel/SPEC_S5.md:230`); 144 rigid molecules; `MASS = (15.9994, 1.008, 1.008)` amu, `mt = 18.0154` amu, `K_B = 0.0083144626` kJ/mol/K and `ACCEL = 100.0` (`:81`); `DT = 0.0025` ps (`:210`). Should S5a amend its start or its tables before its branch (g), this stake reads the bytes S5a certifies, by digest, and SCENE1 as certified, by `fnv1`.
- The walk W: one walk from one declared start, through S5a's exports alone.
  - R0 = slab5(0): `m_boot`; `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; 2,500 × `m_advance(1)`. Read.
  - Then 799 cycles of: `m_set_bath(1, 300.0, 0.5)`; 400 × `m_advance(1)`, 1 ps, two of the bath's times, not read; `m_set_bath(0, 300.0, 0.5)`; 2,500 × `m_advance(1)`, 6.25 ps, read.
  - 800 read segments and 5,000 ps read; 2,319,600 steps and 5,799 ps in all.
  - The host writes nothing into W's memory. It reads R5 and V5. It calls `m_e_test` after every step; `m_e_kin`, `m_temp` and `m_e_pot` at each frame; `m_mom_bound` at each frame; `m_state_digest` every 50 steps; `m_wander` and `m_mom_peak` at each read segment's start and end. These exports write nothing a step reads.
  - W is unframed: `m_set_frame` is never called, so S5a's fluid element, its cell partition, its dwell of 3 closes and its 8 steps a frame ("this stake's declarations", `engine/SCAFFOLD.md:577`) are not exercised, and no mark is drawn.
  - The walls act on W. The film's centre of mass rises at 0.970010 Å/ps at SCENE1 (section 8), so the film meets the ceiling and the floor in turn; z momentum is printed and gated nowhere. The walls push on z alone, so the in-plane momentum is conserved (G-W2).
- The starts. SCENE1 is S5a's one declared start for a liquid; SCENE0 is the seeded start before the quench and is not used. The 800 segments are time origins along W, not new starts. Neighbouring segments are 1 ps apart, the bath stretch between them, and their correlation enters the bar through blocks of 40 consecutive segments (section 6).
- Frames. A frame in this stake is the reader's copy of R5 and V5 between two steps; it is not the walk's frame of the opening, and not S5a's `m_frame`, which W never calls. At each read segment's start and after every 4th step: 626 frames a segment, `Δt = 10` fs apart, 500,800 in all. The reader's phase: after a step R5 holds `r(t + dt)` and V5 holds `(r(t + dt) - r(t)) / dt` (`engine/crates/holon-render/src/tip3p.rs:416`), the velocity of the half step that ends at R5's time, and a frame pairs them. The phase is the same in every frame and at both wave numbers. It shifts a molecule's mode phase by `k u dt / 2`, 0.0016 rad at `k1` and 0.0031 rad at `2k1` for a molecule at the thermal speed `sqrt(kT/mt) = 3.72` Å/ps. The shift is odd in the molecule's velocity, so it cancels from the correlation at first order.
- Per molecule `m` and frame: the centre of mass `X_m` and its velocity `u_m`, from R5 and V5 in `$m_rigid`'s order (`c_d = c_d + ((MASS[k]·r[3m+k]_d)/mt)`, k ascending from 0.0, and the same for `cv`; `engine/kernel/SPEC_S5.md:141-144`). The film's in-plane velocity `U = (Σ_m u_m) / 144` in x and y, and `w_m = u_m - U`.
- Modes, at `k = k1` or `2k1`: `j_yc = Σ_m mt w_m,y cos(k X_m,x)` and `j_ys` with the sine, for k along x; `j_xc = Σ_m mt w_m,x cos(k X_m,y)` and `j_xs` with the sine, for k along y. Four real modes a wave number; cosine and sine together carry both signs of k.
- The correlation `C(k, l) = (1/4) Σ_a (1 / (800 (626 - l))) Σ_segments Σ_{f=0}^{625-l} j_a(f) j_a(f + l)`, by direct sums.
- The read `ν̃(k) = C(k,0) / (k² Δt [C(k,0)/2 + Σ_{l=1}^{249} C(k,l) + C(k,250)/2])`: the trapezoid to `t_c = 2.5` ps at both wave numbers.
- This stake's declarations, each with its reason.
  - A read segment is 2,500 steps, slab5(0)'s length and the record's NVE length, so G-W3 applies the record's edges at the length they were set for.
  - A bath stretch is 400 steps, 1 ps, two of the bath's times.
  - `Δt = 10` fs, every 4th step. The fastest cell's fade, water's rent at `2k1`, has an e-fold of 22 fs, two frames, and the trapezoid's factor for it is carried into the cell exactly (section 6).
  - `t_c = 2.5` ps. At `t_c` the slowest cell's correlation, `ν = 14` Å²/ps at `k1`, is 0.019 of its start, and the free gas's at `k1` is 0.0073.
  - 800 segments put SLOPE's worst 3σ under its margin (section 6). Their 20 blocks of 40 give the SE 19 degrees of freedom.
- Density, printed and staked on no edge. `ρ̄` is read two ways over every frame: the mass density of the molecules whose centre of mass lies within 2.5 Å of the film's centre-of-mass height, and the record's own bulk band, oxygens 4 to 9 Å below the top oxygen (`engine/crates/holon-render/tests/tip3p.rs:45`). On SCENE1 that band holds 47 molecules, 810 kg/m³ (section 8). `η̃ = ρ̄ ν̃` is printed with each density and at `ρ = 10³` kg/m³.

## 3. The view, and the three relational rows

- One thing or the set: the set. The view is the film's collective transverse current at one wave number, a sum over all 144 molecules. No molecule's read is staked by itself.
- Which reader: one reader, outside the walk, reading a frame every 4 steps, positions at the step's end and velocities over its last half step (section 2). It keeps four current modes at two wave numbers and drops the rest: the z current, the rotations, the density modes, the energy. It acts on no state of W.
- The joint: measured where the stake needs it. SLOPE is itself a joint read, two wave numbers on the same frames. The two polarizations are printed apart with their cross-correlation, and `Ŝ(k)` with them. The current's joint with the film's motion in height is printed as the centre-of-mass height, its z momentum and the share of frames with a molecule at a wall.

## 4. Gates, each with its planted fault

A gate that is red means no staked read is taken. Each plant below acts on one term, names the gate it must turn red, gives its landing value (on paper, or from a run off the staked points), and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green, and a failed plant voids the campaign before any read: both lines are then NOT-READ (section 5). Every gate runs after S5a stands at its branch (g). The gates and plants run first, at the instrument's commit, which the results document (`conformance/water_observatory/S5A_SHEAR1_RESULTS.md`) names. The staked reads are taken only after every gate is green and every plant has turned its gate red.

- **G-W0** digest: the host's loader refuses any binary whose sha256 is not the one S5a's results certify at branch (g), and every walk of this stake runs through that loader. EXACT. Plant: one byte of a scratch copy of the binary flipped, and the copy offered to the loader. It lands at a refusal.
- **G-W1** R0 against S5a's pins of slab5(0): ekin, epot, etest and elf after each of the 2,500 steps, the state digest every 50 steps, and `m_wander`, `m_mom_peak`, `m_mom_bound` and both O-H distances of every molecule at the end, equal by bits. EXACT. Plant: R0 made with `m_set_bath(1, 300.0, 0.5)`. It lands at ekin off its pin at step 1 by `λ² - 1 = (dt/τ)(300/T - 1)`, near -2e-5 relative at SCENE1's 301.177 K.
- **G-W2** in-plane momentum, on each read segment: at every frame `f`, `|P_∥(f) - P_∥(0)| ≤ ΔB + 2 · 432 · 2^-53 · Σ_s |MASS_s v_s|`, with `P_∥` the host's sum of `MASS · v` over the 432 sites of V5 in x and y, and `ΔB` the rise of `m_mom_bound` over the segment. Plant, on a scratch replay of R0: 0.01 Å/ps added to the y velocity of molecule 0's three sites after step 1,250. It lands at `ΔP_y = mt × 0.01 = 0.180154` amu Å/ps. The bound's position part over 2,500 steps at SCENE1's positions is 1.8864e-5 amu Å/ps (section 6).
- **G-W3** energy and temperature. (a) On each read segment, with `e` the `m_e_test` after each of its 2,500 steps and `ke` the `m_e_kin` at its end: the wander, the largest `|e - first|`, under `0.05 · ke`, and the drift, `|last - first|`, under `0.003 · ke`, with `first` and `last` the means over the first and the last 250 steps. That is the record's own test and edges at the record's own length (`engine/crates/holon-render/tests/tip3p.rs:9-27`), on NVE segments alone. Plant, on a scratch replay of R0: every velocity times 1.01 after step 1,250. It lands at a drift near `0.0201 · ke`, 6.7 times the edge. (b) The mean over every read frame of `T_in = 2 (E_kin - K_com) / (K_B (6 · 144 - 3))`, with `E_kin` from `m_e_kin` and `K_com = |P|² / (2 · 144 · mt · ACCEL)` from the host's `P`, within 8 K of 300 K, the record's bath edge (`tests/tip3p.rs:74`). The film's motion in height holds kinetic energy that `m_temp` counts and the film's inner motion does not: on SCENE1 `T_in = 298.811` K against `m_temp`'s 301.177 K. Plant: a walk made as W to its 40th read segment, 115,600 steps, with the bath's target 330 K. It lands at 324 to 329 K by a two-reservoir estimate, with the film's heat capacity 1 to 10 times its kinetic part's.
- **G-W4** equipartition of the read modes, at each wave number: `R_eq = Σ_frames Σ_a j_a² / Σ_frames Σ_a mt² s_d² (Σ_m φ_a(X_m)² - (Σ_m φ_a(X_m))² / 144)`, with `φ_a` the mode's cosine or sine and `s_d² = Σ_m w_m,d² / 143` the frame's own variance of the mode's velocity component. For velocities independent of positions, which classical statistics gives, its expectation is 1. Gate: `|R_eq - 1| ≤ 0.0475` (section 6). It reads the equal-time variance alone. Plant: a copy of W's frames with `1.0 · cos(k1 X_m,x)` Å/ps added to every `u_m,y`. It lands near 2.26 at k1 (a Monte Carlo of the plant on 40,000 frames of uniform molecules reads 2.254 and 2.256).
- **G-W5** the centre-of-mass extraction against the kernel's own: on a second instance making R0 again, at each of R0's 626 frames and for every molecule, `m_rigid(m)`'s row gives the nine site coordinates and `cv`, and the host's coordinates and `u_m` equal them by bits. EXACT. Plant: `u_m,y` taken from the sites' x velocities. It lands at a difference of rms 5.2622 Å/ps, `sqrt(2 kT/mt)`.
- **G-W6** the second instrument: the blind author's program (section 12) gives `ν̃(k1)`, `ν̃(2k1)`, `C(k1, 0)`, `C(2k1, 0)` and `R_eq` at both wave numbers, on W's frame files and on the synthetic gas record, each within `eps = 5.2e-8` relative of the staked host's (section 6). The program applies no gate; the harness compares the rows. Plant: the staked host's `2k1` row on the synthetic gas record made with `k1`. It lands at a relative difference of `8.818471 / 4.401713 - 1 = 1.003418`, the free gas's.
- **G-W7** the reader against exact expectations: seeded synthetic mode series of the staked size (800 segments, 626 frames, 4 modes), with exponential correlations at `ν = 14`, 30 and 58 Å²/ps, at both wave numbers. Each read must lie within 4 of its own 20-block SE of the trapezoid's exact value: 14.2660966528, 30.0030140913 and 57.9789812096 at `k1`; 13.9952710267, 29.9535195083 and 57.6658156156 at `2k1`. Plant: `Δt` passed as 20 fs. It lands at half each value, `ln 2` off, against 4 SE of at most 0.10 in the logarithm.
- **G-W8** the replay: W made twice; every frame file's digest and every pin of G-W1's list at every read segment equal. EXACT. Plant: a second make of W's first two cycles with 399 steps in the first bath stretch. It lands at frame digests that differ from the second read segment on.
- **G-W9** the reader on the free gas: the synthetic gas record of the line plants (section 5) read by the staked host gives `ν̃(k1)` and `ν̃(2k1)` within 4 of their own 20-block SE of the gas's exact values through this reader, 8.818471 and 4.401713 Å²/ps (section 6). This checks the whole chain, positions to phases to modes to correlation to integral, against a closed form. Plant: the `2k1` modes formed with `k1`'s phases. It lands at 2.204618 against 4.401713.

## 5. The lines, their cells and their edges

Every edge is the geometric middle of the facing ends of two neighbouring cells' bands: the arithmetic middle of their logarithms, since both lines read logarithms. A cell is a hypothesis's derived value or band, carried through this reader (section 6). One region holds every possible read on each line, so exactly one branch fires per line. NOT-READ comes first on both lines. It fires on a red gate, a plant that leaves its gate green, a line plant that lands outside its region, a line whose 3 block SE exceeds its margin, a digest that differs, a make stopped at its cost cap, or a host that differs between the gates and the reads (both run at the instrument's commit, which the results document names).

| line | read | cells (hypothesis: value or band) | regions |
|---|---|---|---|
| RENT | `q = log10 ν̃(k1)`, `ν̃` in Å²/ps | the forces between the molecules add no rent (a free gas of the same molecules at 300 K): 8.818471, `q = 0.945393`; the derived model's rent carries to this film (the record's 14 to 58 Å²/ps as exponentials): 14.266097 to 57.978981, `q` = 1.154305 to 1.763271; water's own rent (20 to 25 °C, 89.267803 to 100.3 Å²/ps as exponentials): 89.191203 to 100.191374, `q` = 1.950322 to 2.000830 | GAS `q < 1.0498492`; MODEL `1.0498492 <= q < 1.8567963`; WATER `q >= 1.8567963` |
| SLOPE | `s = log2(ν̃(k1) / ν̃(2k1))` | a host fault swapping the two wave numbers: -2.786711 to -1.000629; one rent at both wave numbers (viscous), `ν` from 14 to 100.3: 0.002328 to 0.027651; a rent as one over `k` (kinetic): the free gas, 1.002463, and exponentials with `ν(2k1) = ν(k1)/2`, `ν(k1)` from 14 to 100.3: 1.000629 to 1.026783; one rate at both wave numbers (flat): 2 exactly; the record's steep carry (pairings A and B as power laws): 2.438603 to 2.786711 | SWAPPED `s < -0.4991501`; VISCOUS `-0.4991501 <= s < 0.5141399`; KINETIC `0.5141399 <= s < 1.5133913`; FLAT `1.5133913 <= s < 2.2193015`; STEEP `s >= 2.2193015` |

In the reader's own units, RENT's edges are `ν̃(k1)` = 11.2163 and 71.9112 Å²/ps, and SLOPE's edges are the ratios 0.70752, 1.42814, 2.85480 and 4.65668.

Kills. Each branch kills the other cells' hypotheses on its line, worded to its region, and nothing wider.

- RENT. GAS kills "the derived model's rent carries to this film" and "water's own rent": at `k1` the film's rent is under 11.2163 Å²/ps, the free gas's order, and the forces between TIP3P molecules do not lift it out of that order. MODEL kills "the forces add no rent" and "water's own rent": at `k1` the film's rent lies from 11.2163 to 71.9112 Å²/ps, the order of the derived model's reads at 0.27 to 0.40 Å⁻¹, and TIP3P on this film does not carry water's kinematic viscosity at 20 to 25 °C at this wave number. WATER kills "the forces add no rent" and "the derived model's rent carries to this film": at `k1` the film's rent is 71.9112 Å²/ps or more, water's order. No RENT branch says anything of TIP3P in bulk, of TIP3P at `k → 0`, or of the derived model itself.
- SLOPE. VISCOUS kills the kinetic, flat and steep forms: `ν̃(k1) / ν̃(2k1)` lies from 0.70752 to 1.42814, so one `ν` holds across 9.3 to 18.6 Å on this film. That runs against the record's dependence on the wave number on the derived model (section 7), and it is credited as a surprise against the record. KINETIC kills the viscous, flat and steep forms: the rent falls by a factor 1.42814 to 2.85480 when the wave number doubles. FLAT kills the viscous, kinetic and steep forms: the rent falls by 2.85480 to 4.65668, so the fading rate `ν̃ k²` at `2k1` is 0.85898 to 1.40115 times its value at `k1`. STEEP kills the viscous, kinetic and flat forms: the rent falls by more than 4.65668, as the record's pairings A and B carry. SWAPPED is a host-fault cell: no faultless host reaches it, and a read there kills "the gates convict every host fault on this line" and grades no physics hypothesis. A swapped VISCOUS read stays in VISCOUS (-0.027651 to -0.002328); G-W6's plant is that swap.

Line plants, each with its value on paper. Both lines read one synthetic gas record: 800 segments of 626 frames, 144 molecules of mass `mt` placed uniformly in the plane, each segment with a fresh Maxwellian at 300 K, moving in straight lines, seeded, in the frame files' format.
- On RENT: `ν̃(k1) = 8.818471`, `q = 0.945393`, GAS, 0.104456 from the edge.
- On SLOPE: `s = 1.002463`, KINETIC, 0.488 from the lower edge and 0.511 from the upper.

## 6. The bars, each with its derivation

- The reader's cells. For an exponential `C(t) = C(0) exp(-ν k² t)`, the trapezoid's own sum gives `ν̃ = ν / [x coth(x) (1 - exp(-ν k² t_c))]`, `x = ν k² Δt / 2`, exactly. For the free gas, `C(t) = C(0) exp(-k² (kT/mt) t² / 2)` with `kT/mt = 13.845592` Å²/ps² at 300 K (from `K_B`, `ACCEL` and `mt`), summed at the same 251 lags: 8.818471 at `k1` and 4.401713 at `2k1` (8.803426 with no cut, `v_th / (k sqrt(π/2))`, `v_th = 3.720967` Å/ps). The gas's form holds for this reader with `U` removed and the positions uniform: pairs of different molecules average to zero at a wave number of the box, and `Σ_m w_m = 0` scales `C(0)` and leaves the form. `k1² = 0.1137334` and `(2k1)² = 0.4549338` Å⁻².
- RENT's cells. MODEL: the record's band, 1.4 to 5.8 × 10⁻⁴ Pa s (VIEW-SEARCH-1, the 128-water reads at 0.40 Å⁻¹ and the 432-water reads at 0.27), over the record's `ρ ≈ 10³` kg/m³: `ν` from 14 to 58 Å²/ps. The record's own `Γ_s / k²` gives 14.0 to 57.06, the same band within 2 %. R3's 4.4 × 10⁻⁴ and TSCAN's 3.5 to 3.9 × 10⁻⁴ at 312 to 317 K lie in it. The hypothesis carries the band to this film at `k1` unchanged, as exponentials. WATER: `1.003e-6` m²/s at 20 °C (100.3 Å²/ps), and 0.89 mPa s at 25 °C over 0.997 g/cm³ (89.267803 Å²/ps), carried the same way. GAS: the free gas, above. Edges: `(0.945393 + 1.154305)/2 = 1.0498492` and `(1.763271 + 1.950322)/2 = 1.8567963`.
- SLOPE's cells. VISCOUS: one `ν` at both wave numbers, `ν` from 14 to 100.3, as exponentials: `s` from 0.002328 (at `ν = 28.29`) to 0.027651 (at 14). The cut and the trapezoid keep `s` above 0. KINETIC: the free gas, `s = 1.002463`, and exponentials with `ν(2k1) = ν(k1)/2`, `ν(k1)` from 14 to 100.3: 1.000629 to 1.026783. FLAT: one rate `Γ = ν k²` at both wave numbers makes the two correlations one function, so the two sums are equal and `s = log2((2k1)² / k1²) = 2` exactly. STEEP: the record's means carried from 0.27 and 0.40 Å⁻¹ to `k1` and `2k1` by a power law `ν ∝ k^p`, as exponentials at each. Pairing A sets the 432-water mean, 5.07 × 10⁻⁴ Pa s, against the 128-water mean, 1.68 × 10⁻⁴: `p = -2.8035`, `s = 2.786711`. Pairing B sets R3's 4.4 against the same 1.68: `p = -2.4446`, `s = 2.438603`. SWAPPED: the `k1` and `2k1` rows exchanged by a host fault, `s → -s`: on the KINETIC, FLAT and STEEP cells, -2.786711 to -1.000629. Edges: `(-1.000629 + 0.002328)/2 = -0.4991501`, `(0.027651 + 1.000629)/2 = 0.5141399`, `(1.026783 + 2)/2 = 1.5133913` and `(2 + 2.438603)/2 = 2.2193015`, each from the unrounded cells.
- The margins: RENT 0.05 in `log10`, SLOPE 0.2 in `log2`. A Monte Carlo of synthetic walks of the staked size (800 segments, 626 frames, 4 modes; 60 walks a cell; Gaussian mode series with each cell's correlation) gives the standard deviation of `ln ν̃` from 0.0123 (the free gas at `k1`) to 0.0220 (`ν = 58` at `k1`) and 0.0250 (`ν = 58` at `2k1`). The worst 3σ is 0.029 on RENT and 0.144 on SLOPE. Each margin exceeds its line's worst 3σ and is under the line's smallest distance from a cell to an edge: 0.093526 on RENT and 0.219302 on SLOPE. A line is read only if 3 times its 20-block SE is under its margin. 400 segments would put SLOPE's worst 3σ at 0.204, over its margin; 800 is the count W carries.
- The blocks. 20 blocks of 40 consecutive segments; each block's `ν̃` is read from its own pooled correlation; the SE of a line is the standard deviation of its 20 block reads over `sqrt(20)`. A correlation between neighbouring segments, 1 ps apart, stays inside a block for 39 of each 40 neighbours and enters the SE.
- G-W2's bar. `m_mom_bound` is S5a's own worst-case bound on the momentum the step's rounding moves (`engine/kernel/SPEC_S5.md:218-220`). Its position part is `(2 · 2^-52) · bsum5`, and at SCENE1's positions one step adds `bsum_step / dt` with `bsum_step = 42,477.55` amu Å, so 2,500 steps at those positions add 1.8864e-5 amu Å/ps. Its force part is the kernel's to print. The host's two sums of 432 products add `2 · 432 · 2^-53 · Σ_s |MASS_s v_s|`.
- G-W3's edges are the record's own at the record's own length, 2,500 steps of this model with the bath off. Its 8 K is the record's bath edge, here on the mean of `T_in` over 5,000 ps.
- G-W4's bar: 4 standard deviations of `R_eq` at the read's length, 0.011885 for the free gas at `k1`, the slowest current among the cells (0.008404 at `2k1`; 0.007925 for `ν = 14` at `k1`): `4 × 0.011885 = 0.0475`.
- G-W6's eps. Two programs summing the same `n = 4 × 800 × 626 = 2,003,200` products at lag 0 differ by at most `2 n u C(0)` in each `C(l)`, with `u = 2^-53` and `n u = 2.2240e-10`. Through the trapezoid to `t_c` the relative difference of `ν̃` is at most `2 n u (1 + t_c k² ν̃)`: 5.1185e-8 at `2k1` and `ν̃ = 100.3`, the top of the WATER cell. eps = 5.2e-8.
- G-W7's and G-W9's bars: 4 of the read's own 20-block SE, around a value exact on paper.
- The forecast's numbers (section 7) place no edge, and no edge or bar comes from a read of this film.

## 7. Forecast (it counts zero)

RENT: MODEL, with `ν̃(k1)` near 26 to 43 Å²/ps. The basis is the record's dependence on the wave number on the derived model, carried from 0.27 and 0.40 Å⁻¹ to `k1` through four pairings of its means and two forms. Pairings C and D set the 0.27 reads against TSCAN's 312 to 317 K reads at 0.40; A and B are section 6's. Power laws give 25.6 (B), 27.2 (A), 39.9 (D) and 42.4 (C). Lorentzians `ν0 / (1 + α k²)` give 40.4 (D, `α = 2.58` Å²) and 43.2 (C, `α = 6.14` Å²). No Lorentzian passes through A or B: their ratios, 3.01 and 2.61, exceed a Lorentzian's largest, `(0.40/0.27)² = 2.19`. A flat `Γ_s = 3.18` /ps gives 28.0. Every one of these lies in MODEL, at `q` = 1.408 to 1.635. The convergent check is the literature's bulk TIP3P, 0.321 mPa s at 298 K with Ewald sums: `ν` near 32 Å²/ps at `ρ = 10³` kg/m³, `q = 1.5065`, in MODEL. That value is a long-wave read in bulk; this film has a 6 Å shifted-force cut and two free surfaces.

SLOPE: KINETIC, with a ratio near 1.7 to 2.2. C's and D's Lorentzians give 2.234 and 1.682, and C's power law gives 1.742. D's power law gives 1.359, `s = 0.443`, VISCOUS, 0.071 under the edge. A and B give 6.90 and 5.42, STEEP.

## 8. Seen when this was written

By this author, arithmetic on SCENE1's 144 rows of the shipped slab file and no dynamics:
- the film's momentum (90.0044, 51.5628, 2516.4172) amu Å/ps, so its centre of mass rises at 0.970010 Å/ps and its in-plane velocity is (0.034694, 0.019876) Å/ps;
- the highest molecular centre of mass at 8.000793 Å, 3.999 Å under the ceiling, which a rise at 0.970010 Å/ps closes in 4.12 ps, at step 1,649 of slab5(0)'s 2,500; the lowest at -9.571294 Å, 1.244 Å above the floor;
- the kinetic energy of the rigid velocities S5a's `m_init` builds, 1,081.782 kJ/mol, so `m_temp` reads 301.177 K; the film's centre-of-mass kinetic energy 12.2255 kJ/mol, 12.2047 of it in height; `T_in = 298.811` K;
- the record's bulk band (oxygens 4 to 9 Å below the top oxygen) holding 47 molecules, 810 kg/m³;
- `bsum_step = 42,477.55` amu Å.

By this author, synthetic numbers off every TIP3P carrier: the Monte Carlo of section 6 (Gaussian mode series, 60 walks a cell), and G-W4's plant on 40,000 frames of uniform molecules (`R_eq` 0.997 clean, 2.254 and 2.256 planted).

By this author, the record's reads listed in section 0, and the literature's TIP3P value, read in a review's table.

By S5a's author: the scratch JavaScript mirror's 19,000-step regeneration of the slab, 1.26 ms a step, ending at 293.6 K against the file's 301.4 K (`engine/SCAFFOLD.md:504, 508`). No current was read on it.

Not seen by anyone, on the record searched (`conformance/water_observatory/`, `engine/kernel/`, `engine/SCAFFOLD.md`, `TIERS.md`, `standard/registry/`, the explorers' reports under `conformance/unify/reader_explore/`, and this author's scratch work): a transverse-current or viscosity read of TIP3P, on this slab or on any carrier; any walk of S5a's kernel, which has no code at this draft.

## 9. The staked parameter point, and the reserve

The point: the walk W from SCENE1 as S5a certifies it; 800 read segments of 2,500 steps with the bath off, between bath stretches of 400 steps; `k1` and `2k1`, along x and along y, cosine and sine; `Δt = 10` fs; `t_c = 2.5` ps. No author, reviewer or explorer has read a current of TIP3P there.

The reserve. These regions stay unread until the results are committed, by anyone, on any instrument (WaterMd, the kernel or the scratch mirror):
- a time correlation of TIP3P's transverse current on this film on any walk but W;
- on W, a time correlation of the transverse current at any wave number but `k1` and `2k1` along x and along y.

The walks off W read no current in time (G-W1, G-W2, G-W3, G-W5 and G-W8's plant). G-W4 and its plant read W's frames at equal times alone. G-W7, G-W9 and the line plants read synthetic records. Every gate, plant and line plant point is declared in section 14's points blocks and lies outside the reserve blocks there, which are the regions' exact statement.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0 names step 7, the rent's closed form and the tier's square, says which hypothesis the cells construct, and reads the film's collective current, the set, never one molecule. |
| M-REGIME | Every number carries its carrier and regime: TIP3P on S5a's film (144 molecules, a 6 Å shifted-force cut, no Ewald sum, walls on the centre-of-mass height, 300 K), the wave number, `Δt` and `t_c`. The derived model's reads carry their boxes, wave numbers and temperatures, and water's carry 20 and 25 °C. |
| M-WORD-NAMES-THE-WRONG-QUANTITY | RENT reads a kinematic rent `ν̃` in Å²/ps, not a viscosity in Pa s. `η̃ = ρ̄ ν̃` is printed beside two densities and reads no line. |
| M-BAR-FROM-THE-READ | Every cell is derived through the reader from the record's reads on another carrier, from the free gas's closed form, or from water's record. The margins come from a Monte Carlo of the cells. No edge or bar rests on a read of this film. |
| M-SORTS-NOT-SEPARATES | Each line's hypotheses carry bands that land in different regions, at least the margin from every edge (section 14). |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and each line has a plant with its landing value, acting on the term it names. The line plants, G-W7 and G-W9 run at the staked read's size, 800 segments of 626 frames, so they land at the read's own noise. |
| M-CONTROL-CANNOT-FAIL | G-W1 replays slab5(0), whose pins S5a banks, and its plant turns it red; G-W8's plant shows a make that differs. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3: the set; the reader, its phase and what it drops; the joint reads printed (SLOPE itself, the two polarizations and their cross-correlation, `Ŝ(k)`, the film's motion in height). |
| M-LABEL-WITHOUT-MECHANISM | The SLOPE regions name forms of the rent's dependence on the wave number and no mechanism (section 11). |
| M-FOREIGN-DOMAIN-CORROBORATION | The derived model's reads and the literature's bulk TIP3P value are other carriers. They place a cell and the forecast, and a read here is credited to this film alone. |
| M-UNTESTED-GAP | `k1` lies between the record's 0.27 and 0.40 Å⁻¹ on another model. No cell interpolates across that gap: MODEL spans both reads, and the forecast's carries count zero. |
| M-JOINT-PASS-REGION | The two expected answers hold together on paper: an exponential current with `ν(k1)` from 14 to 58 Å²/ps and `ν(2k1) = ν(k1)/2` reads MODEL and KINETIC at once (section 6), and so do the forecast's Lorentzians. |
| M-VOLUME-SCALE | One box of 144 molecules is staked at its own wave numbers. `η(k → 0)` needs 8,000 to 67,000 waters on the record and is not read here. SCENE0, the seeded lattice start, is not used. |
| M-COND-PROBE | The reader reads frames between steps and acts on no state of W; every plant acts on a scratch instance or on a copy of the frames. |
| M-ONE-MODEL-DELTA | The cells carry four forms of the correlation and its carry in `k` (the exponential, the gas's Gaussian, the power law and the Lorentzian), not one model. |
| M-REFEREE-FIT-FORM | The record's rates come from exponentials matched over lags while the correlation exceeds 0.2 (`view_search.py:171`). This reader is an integral with no curve matched, the same form at both wave numbers and in both instruments, and the record's rates enter it as exponentials. |
| M-TRUNCATION-AS-ERRORBAR | The cut at `t_c` and the trapezoid are carried into every cell exactly; neither is an error bar. |
| M-BAR-AGAINST-A-WORKING-THERMOSTAT | G-W3 (a) reads NVE segments alone, never across a bath stretch. |
| M-BAND-FROM-A-SUPPRESSED-SCATTER | The 8 K edge is the record's edge for the mean under the bath, spent here on the mean of `T_in` over 5,000 ps. No band of scatter taken under the Berendsen bath is spent on the NVE segments' scatter. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | The binary is named by its sha256 from S5a's results. The gates, plants and reads run at the instrument's commit, which the results document names. A digest proves which bytes ran and nothing of the read. |
| M-DEVICE-CLASS | CPU WebAssembly under Node, one device class; W is made twice and the bytes compared (G-W8). |
| M-LEGS-SHARE-A-FOOT | The second instrument shares the frame files and the sheet. G-W5 checks the frame files' extraction against the kernel's own `m_rigid` by bits, and G-W7 and G-W9 check the reader against closed forms the sheet does not hold. |
| M-VALIDATED-NOT-WIRED | The staked reads run through the host whose loader G-W0 tests and whose reader G-W7 and G-W9 test, on frame files that G-W5 and G-W8 check. |
| M-VACUOUS-SUCCESS | G-W4 compares a ratio with its expectation and can miss: its plant lands near 2.26 against a bar of 0.0475. |
| M-MAINTENANCE-LENS | The rent is the fading of one view. No upkeep process is modelled, and the bath stretches are not read. |
| M-FORMAT-FLOOR | Rows are printed with 17 significant digits; every gate compares numbers, never printed text. |
| M-IDLE-CALIBRATED-TIMEOUT | The cap is 3 hours a make of W against 2,923 s at the upper anchor; a stop is NOT-READ, never a read. |
| M-BOUND-HYPOTHESIS-UNMET | The witness lines say which hypothesis each cited theorem needs and which the cells construct; `Closed` and `step7_returns` are context. |
| M-RESERVE-BREACHED | The reserve blocks of section 14 hold every current read of TIP3P on another walk of this film and every other wave number on W; every gate, plant and line plant point is declared outside them. |
| M-NAMED-POINT-SHIFTED | The wave numbers are the box's own, `2π/L` and `4π/L` from the side S5a certifies; no shift lies between a named point and the point run. |
| M-SCREEN-SCOPE-UNSTATED | Section 8's "not seen by anyone" is scoped to the records it names. |

## 11. Not claimed

- No viscosity of water. TIP3P is a declared model, and this film is not water.
- No read of the observatory's derived model. Its band places a cell; a MODEL read says the film's rent at `k1` is of that order and nothing of that model.
- No `η(k → 0)`. It needs 8,000 to 67,000 waters on the record and stays owed on the observatory's carrier (campaign 27).
- No bulk number. The film has two free surfaces, and `ν̃` is its whole current, weighted by mass. `η̃ = ρ̄ ν̃` is printed with two densities and staked on no edge.
- No statement at other wave numbers, other temperatures, or another cut: the film is TIP3P with a 6 Å shifted-force cut and no Ewald sum, at 300 K.
- No mechanism. The SLOPE regions name forms of the dependence on the wave number; a KINETIC read does not say the molecules stream freely.
- No fluid element. W is unframed, and S5a's element law, its cell partition, its dwell and its 8 steps a frame are not exercised.
- That TIP3P is derived from the walk.

## 12. The second instrument, made by a blind author

A blind author, in a session started outside the repository, writes a second program from the sheet `conformance/water_observatory/s5a_shear1/SECOND_SPEC.md` alone, and that session logs what its harness loaded. The sheet is written after the freeze, from section 2. It fixes:
- the frame files' format, and the synthetic gas record's;
- the in-plane velocity `U` and its removal;
- the four modes at each wave number, and `k` from the side in the frame files' header;
- the correlation by direct sums over segments and lags;
- the trapezoid read to `t_c`;
- `R_eq` as G-W4 defines it;
- the 20 blocks of 40 segments;
- the names and format of the output rows, at 17 significant digits;
- the second program's own cost cap, one hour.

It gives no value, no bar, no cell, no edge, no line and no expectation, and it names no gate. The program reads W's 800 frame files and the synthetic gas record, prints its rows and stops. It shares no host with the first instrument. It shares one foot, the frame files, written by the staked host from R5 and V5, and G-W5 checks their extraction against the kernel's own `m_rigid` by bits. The order is staked: the program is delivered whole and committed unchanged before the staked host computes any staked row; then the harness compares the rows (G-W6), and if G-W6 is red both lines are NOT-READ.

## 13. Runs and cost

- W: 2,319,600 steps, one thread, under `nice -n 19`, made twice. S5a's estimate is 0.5 ms a step (`engine/SCAFFOLD.md:508`), 1,160 s a make; the scratch JavaScript mirror took 1.26 ms a step, the upper anchor, 2,923 s a make. Neither is timed on W. A make that passes 3 hours stops, and both lines are NOT-READ.
- Frames: 500,800 frames of 144 × 6 f64, 3,461,529,600 bytes, written once outside git with a sha256 for each of the 800 files in the results. The second make is checked by digest as it runs and is not stored.
- The walks off W: G-W1's plant, G-W2's plant and G-W3 (a)'s plant, 2,500 steps each; G-W3 (b)'s plant, 40 read segments, 115,600 steps; G-W5's replay of R0, 2,500 steps with 90,144 calls of `m_rigid`; G-W8's plant, two cycles, 5,399 steps.
- The reader: about 8 × 10⁸ multiply-adds for the lag sums and 5.8 × 10⁸ cosines and sines for the modes, over both wave numbers. It holds one segment at a time, 4.3 MB of frames.
- The synthetic records: the gas record in the frame files' format, 3.46 GB, and G-W7's mode series, made from their seeds.

The gates and plants come first. Past W's two makes, the longest walk is G-W3 (b)'s plant, 115,600 steps, 58 s at 0.5 ms a step and 146 s at 1.26 ms. Memory stays under 1 GiB. Surprises that stop the run: a gate red. A read outside every cell's neighbourhood is recorded as its branch and is not rerun with other parameters.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "RENT", "quantity": "q = log10 nu~(k1) in A^2/ps, the trapezoid read to 2.5 ps on W's 800 bath-off segments, k1 = 0.337244 A^-1",
  "margin": 0.05, "margin_reason": "above the worst 3 sigma of the cells' synthetic reads at the staked size (0.029, from sigma of ln nu~ 0.0220 at nu = 58), and under the smallest distance from a cell to an edge, 0.093526 (section 6)",
  "regions": [{"name": "GAS", "hi": 1.0498491}, {"name": "MODEL", "lo": 1.0498492, "hi": 1.8567962}, {"name": "WATER", "lo": 1.8567963}],
  "separates": [["the forces add no rent", "the derived model's rent carries to this film"], ["the derived model's rent carries to this film", "water's own rent"]],
  "table": [{"hypothesis": "the forces add no rent", "label": "a free gas of the same molecules at 300 K through this reader", "reads": 0.945393, "expect": "GAS"},
            {"hypothesis": "the derived model's rent carries to this film", "label": "the record's 14 to 58 A^2/ps as exponentials", "reads": [1.154305, 1.763271], "expect": "MODEL"},
            {"hypothesis": "water's own rent", "label": "water at 20 to 25 C, 89.267803 to 100.3 A^2/ps, as exponentials", "reads": [1.950322, 2.000830], "expect": "WATER"}]},
 {"kind": "plant", "id": "P-RENT-GAS", "stake": "RENT", "lands": 0.945393, "must": "GAS"},
 {"kind": "stake", "id": "SLOPE", "quantity": "s = log2(nu~(k1) / nu~(2 k1)) on the same frames, 2 k1 = 0.674488 A^-1",
  "margin": 0.2, "margin_reason": "above the worst 3 sigma of the cells' synthetic reads at the staked size (0.144, from sigma of ln nu~ 0.0220 at k1 and 0.0250 at 2 k1, nu = 58), and under the smallest distance from a cell to an edge, 0.219302 (section 6)",
  "regions": [{"name": "SWAPPED", "hi": -0.4991502}, {"name": "VISCOUS", "lo": -0.4991501, "hi": 0.5141398}, {"name": "KINETIC", "lo": 0.5141399, "hi": 1.5133912}, {"name": "FLAT", "lo": 1.5133913, "hi": 2.2193014}, {"name": "STEEP", "lo": 2.2193015}],
  "separates": [["a host fault swapping the two wave numbers", "one rent at both wave numbers"], ["one rent at both wave numbers", "a rent as one over k"], ["a rent as one over k", "one rate at both wave numbers"], ["one rate at both wave numbers", "the record's steep carry"]],
  "table": [{"hypothesis": "a host fault swapping the two wave numbers", "label": "the kinetic, flat and steep cells with their sign turned", "reads": [-2.786711, -1.000629], "expect": "SWAPPED"},
            {"hypothesis": "one rent at both wave numbers", "label": "exponentials with one nu from 14 to 100.3", "reads": [0.002328, 0.027651], "expect": "VISCOUS"},
            {"hypothesis": "a rent as one over k", "label": "the free gas", "reads": 1.002463, "expect": "KINETIC"},
            {"hypothesis": "a rent as one over k", "label": "exponentials with nu(2 k1) = nu(k1)/2, nu(k1) from 14 to 100.3", "reads": [1.000629, 1.026783], "expect": "KINETIC"},
            {"hypothesis": "one rate at both wave numbers", "label": "one correlation function at both wave numbers", "reads": 2, "expect": "FLAT"},
            {"hypothesis": "the record's steep carry", "label": "pairings A and B as power laws", "reads": [2.438603, 2.786711], "expect": "STEEP"}]},
 {"kind": "plant", "id": "P-SLOPE-GAS", "stake": "SLOPE", "lands": 1.002463, "must": "KINETIC"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed", "bar-unmet"], "rent": ["gas", "model", "water"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed", "bar-unmet"]}}, {"id": "GAS", "when": {"rent": ["gas"]}}, {"id": "MODEL", "when": {"rent": ["model"]}}, {"id": "WATER", "when": {"rent": ["water"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed", "bar-unmet"], "slope": ["swapped", "viscous", "kinetic", "flat", "steep"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed", "bar-unmet"]}}, {"id": "SWAPPED", "when": {"slope": ["swapped"]}}, {"id": "VISCOUS", "when": {"slope": ["viscous"]}}, {"id": "KINETIC", "when": {"slope": ["kinetic"]}}, {"id": "FLAT", "when": {"slope": ["flat"]}}, {"id": "STEEP", "when": {"slope": ["steep"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "18.630983", "source": "engine/kernel/SPEC_S5.md"},
   {"value": "-10.815491", "source": "engine/crates/holon-render/data/water_slab.txt"},
   {"value": "301.4", "source": "engine/crates/holon-render/data/water_slab.txt", "find": "T 301.4 K"},
   {"value": "0.0025", "source": "engine/kernel/SPEC_S5.md", "find": "DT = 0.0025"},
   {"value": "0.0083144626", "source": "engine/kernel/SPEC_S5.md"},
   {"value": "15.9994", "source": "engine/kernel/SPEC_S5.md", "find": "MASS = (15.9994, 1.008, 1.008)"},
   {"value": "100.0", "source": "engine/kernel/SPEC_S5.md", "find": "ACCEL = 100.0"},
   {"value": "300.0, 0.5", "source": "engine/kernel/SPEC_S5.md", "find": "m_set_bath(0, 300.0, 0.5)"},
   {"value": "2 500", "source": "engine/kernel/SPEC_S5.md", "find": "2 500 × `m_advance(1)`"},
   {"value": "40.0", "source": "engine/crates/holon-render/src/tip3p.rs", "find": "const K_WALL: f64 = 40.0"},
   {"value": "14.9", "source": "engine/SCAFFOLD.md", "find": "ω = 14.9 /ps"},
   {"value": "0.5 ms", "source": "engine/SCAFFOLD.md"},
   {"value": "1.26 ms", "source": "engine/SCAFFOLD.md"},
   {"value": "293.6 K", "source": "engine/SCAFFOLD.md"},
   {"value": "0.05", "source": "engine/crates/holon-render/tests/tip3p.rs", "find": "0.05 * ke"},
   {"value": "0.003", "source": "engine/crates/holon-render/tests/tip3p.rs", "find": "0.003 * ke"},
   {"value": "8.0", "source": "engine/crates/holon-render/tests/tip3p.rs", "find": "< 8.0"},
   {"value": "7.873", "source": "lean/CIRISHolon/StraightLine.lean", "find": "7.873 %"},
   {"value": "2.90, 2.24, 2.38", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md"},
   {"value": "2.80, 2.96, 3.08", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md"},
   {"value": "3.55, 3.15, 4.16", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md"},
   {"value": "1.4–1.9 × 10⁻⁴", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md"},
   {"value": "4.4–5.8 × 10⁻⁴", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md"},
   {"value": "2.2", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md", "find": "falls by `2.2`"},
   {"value": "2.7", "source": "conformance/water_observatory/VIEW_SEARCH_RESULTS.md", "find": "rises by `2.7`"},
   {"value": "0.2", "source": "conformance/water_observatory/view_search.py", "find": "while acf > 0.2"},
   {"value": "3.18 × 10¹²", "source": "conformance/water_observatory/RESPONSE1_RESULTS.md"},
   {"value": "4.4 × 10⁻⁴", "source": "conformance/water_observatory/RESPONSE1_RESULTS.md", "find": "η(k = 0.27 Å⁻¹) = 4.4 × 10⁻⁴ Pa s"},
   {"value": "10³", "source": "conformance/water_observatory/RESPONSE1_RESULTS.md", "find": "ρ ≈ 10³"},
   {"value": "0.89", "source": "conformance/water_observatory/RESPONSE1_RESULTS.md", "find": "0.89` at 25 °C"},
   {"value": "3.9, 3.5 × 10⁻⁴", "source": "conformance/water_observatory/TSCAN_HBOND_SEARCH_RESULTS.md"},
   {"value": "8,000 to 67,000 waters", "source": "conformance/water_observatory/SEAM_NS0_REVIEW.md"},
   {"value": "1.003e-6", "source": "conformance/unify/reader_explore/kinetic/REPORT.md", "find": "nu = 1.003e-6 m^2/s"},
   {"value": "1.002 mPa s", "source": "standard/registry/ladder.drop.json", "find": "viscosity 1.002 mPa s"},
   {"value": "0.997", "source": "textbook: the density of water at 25 C, 0.997 g/cm^3"},
   {"value": "0.321", "source": "literature: Gonzalez and Abascal, J. Chem. Phys. 132, 096101 (2010), bulk TIP3P at 298 K and 1 bar with Ewald sums, 0.321 mPa s"},
   {"value": "0.337244", "source": "derived: 2 pi / 18.630983 A"},
   {"value": "13.845592", "source": "derived: K_B x 300 x ACCEL / mt, the centre-of-mass velocity variance per axis in A^2/ps^2"},
   {"value": "8.818471", "source": "derived: the free gas's Gaussian correlation through the trapezoid reader at k1, 251 lags of 10 fs"},
   {"value": "4.401713", "source": "derived: the same at 2 k1"},
   {"value": "14.266097", "source": "derived: an exponential at nu = 14 A^2/ps through the reader at k1"},
   {"value": "57.978981", "source": "derived: an exponential at nu = 58 A^2/ps through the reader at k1"},
   {"value": "89.267803", "source": "derived: 0.89 mPa s over 997 kg/m^3, in A^2/ps"},
   {"value": "1.0498492", "source": "derived: the arithmetic middle of log10 8.818471 and log10 14.266097"},
   {"value": "1.8567963", "source": "derived: the arithmetic middle of log10 57.978981 and log10 89.191203"},
   {"value": "0.002328", "source": "derived: the least s over exponentials with one nu from 14 to 100.3, at nu = 28.29"},
   {"value": "1.000629", "source": "derived: the least s over exponentials with nu(2 k1) = nu(k1)/2, nu(k1) from 14 to 100.3"},
   {"value": "2.786711", "source": "derived: pairing A's power law, p = -2.8035, through the reader"},
   {"value": "2.438603", "source": "derived: pairing B's power law, p = -2.4446, through the reader"},
   {"value": "2516.4172", "source": "derived: the sum of 18.0154 times cv_z over the 144 rows of water_slab.txt"},
   {"value": "298.811", "source": "derived: T_in from SCENE1's rigid velocities, 1,081.782 kJ/mol less 12.2255 over K_B x 861 / 2"},
   {"value": "0.180154", "source": "derived: 18.0154 amu x 0.01 A/ps"},
   {"value": "1.8864e-5", "source": "derived: 2 x 2^-52 x 2,500 x 42,477.55 / 0.0025"},
   {"value": "0.011885", "source": "derived: Monte Carlo of R_eq for the free gas at k1 at the staked size"},
   {"value": "5.1185e-8", "source": "derived: 2 n u (1 + t_c k^2 nu), n = 2,003,200, u = 2^-53, at 2 k1 and nu = 100.3"}
 ]},
 {"kind": "new_files", "paths": [
   "conformance/water_observatory/s5a_shear1/shear_rent.mjs",
   "conformance/water_observatory/s5a_shear1/SECOND_SPEC.md",
   "conformance/water_observatory/S5A_SHEAR1_RESULTS.md"
 ]},
 {"kind": "reserve", "id": "SR-other-walks",
  "region": {"carrier": {"lo": 0, "hi": 0}, "walk": {"lo": 1, "hi": 1000000}, "read": {"lo": 1, "hi": 1}},
  "meaning": {"carrier": "bare", "walk": "bare", "read": "bare"},
  "shifts": {}, "no_shift_reason": "the walks are the kernel's own, named by their scripts; the wave numbers are the box's own 2 pi m / L, passed as named, with no shift",
  "known_inside": "nothing of TIP3P's current: the record holds no read of it on any carrier; the derived model's reads at 0.27 and 0.40 A^-1 are another carrier"},
 {"kind": "reserve", "id": "SR-other-k",
  "region": {"carrier": {"lo": 0, "hi": 0}, "walk": {"lo": 0, "hi": 0}, "kidx": {"lo": 0, "hi": 1000, "except": [1, 2]}, "read": {"lo": 1, "hi": 1}},
  "meaning": {"carrier": "bare", "walk": "bare", "kidx": "bare", "read": "bare"},
  "shifts": {}, "no_shift_reason": "the wave numbers are the box's own 2 pi m / L, passed as named, with no shift",
  "known_inside": "the forms of section 6 carry any one cell to any wave number; no read of this film exists"},
 {"kind": "points", "of": "campaign", "label": "RENT and SLOPE on W: k1 and 2 k1",
  "points": [
   {"carrier": 0, "walk": 0, "kidx": 1, "read": 1},
   {"carrier": 0, "walk": 0, "kidx": 2, "read": 1}]},
 {"kind": "points", "of": "gates", "label": "G-W1 and G-W8 on W's pins; G-W4 on W at equal times; G-W6 on W and on the gas record; G-W7 on the mode series; G-W9 on the gas record; the walks off W of G-W1, G-W2, G-W3 (a), G-W3 (b), G-W5 and G-W8, which read no current in time",
  "points": [
   {"carrier": 0, "walk": 0, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 0, "kidx": 1, "read": 0},
   {"carrier": 0, "walk": 0, "kidx": 2, "read": 0},
   {"carrier": 1, "walk": 0, "kidx": 1, "read": 1},
   {"carrier": 1, "walk": 0, "kidx": 2, "read": 1},
   {"carrier": 2, "walk": 0, "kidx": 1, "read": 1},
   {"carrier": 2, "walk": 0, "kidx": 2, "read": 1},
   {"carrier": 0, "walk": 1, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 2, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 3, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 4, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 5, "kidx": 0, "read": 0},
   {"carrier": 0, "walk": 6, "kidx": 0, "read": 0}]},
 {"kind": "points", "of": "plants", "label": "the line plants on the synthetic gas record, and G-W4's plant on a copy of W's frames at equal times",
  "points": [
   {"carrier": 1, "walk": 0, "kidx": 1, "read": 1},
   {"carrier": 1, "walk": 0, "kidx": 2, "read": 1},
   {"carrier": 0, "walk": 0, "kidx": 1, "read": 0}]}
]
```

In the points: `carrier` 0 is TIP3P on S5a's film on any instrument, 1 the synthetic gas record, 2 G-W7's mode series; `walk` 0 is W, and 1 to 6 are the walks off W (G-W1's plant, G-W2's plant, G-W3 (a)'s plant, G-W3 (b)'s plant, G-W5's replay and G-W8's plant); `kidx` is the wave number in units of `k1`, 0 for none; `read` is 1 for a time correlation of the current and 0 for every other read.

misfits: M-SPINE-UNREAD, M-REGIME, M-WORD-NAMES-THE-WRONG-QUANTITY, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-LABEL-WITHOUT-MECHANISM, M-FOREIGN-DOMAIN-CORROBORATION, M-UNTESTED-GAP, M-JOINT-PASS-REGION, M-VOLUME-SCALE, M-COND-PROBE, M-ONE-MODEL-DELTA, M-REFEREE-FIT-FORM, M-TRUNCATION-AS-ERRORBAR, M-BAR-AGAINST-A-WORKING-THERMOSTAT, M-BAND-FROM-A-SUPPRESSED-SCATTER, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-LEGS-SHARE-A-FOOT, M-VALIDATED-NOT-WIRED, M-VACUOUS-SUCCESS, M-MAINTENANCE-LENS, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT, M-BOUND-HYPOTHESIS-UNMET, M-RESERVE-BREACHED, M-NAMED-POINT-SHIFTED, M-SCREEN-SCOPE-UNSTATED (section 10 gives each its row)

plants: G-W0's flipped byte; G-W1's bath left on; G-W2's kick to molecule 0; G-W3 (a)'s velocities times 1.01, and G-W3 (b)'s bath at 330 K; G-W4's static flow; G-W5's wrong velocity component; G-W6's `2k1` row made at `k1`; G-W7's doubled `Δt`; G-W8's short bath stretch; G-W9's `2k1` modes at `k1`'s phases; the line plants' free gas on RENT and on SLOPE. Each acts on one term and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green or lands outside its region, and the campaign then stops before any read, every line NOT-READ.

The theorems named here are used with their hypotheses stated and constructed. `rent_closed_form` needs `(1 - q) lam ≠ 1`: every cell's current fades, so at `q = 0` the factor `lam = exp(-ν k² Δt)` is under 1, and the hypothesis holds by construction for each cell with `ν > 0`; the free gas's Gaussian is not a geometric orbit, and the theorem is context for it. `step7_returns` and `step2_three_frames_one_beat` are statements about the walk, cited as the step this subject sits on; the stake tests neither. `Closed` is a definition; no update on the current's readings is claimed to commute, and the read prices what the view does not carry.

witness: `CIRISHolon.StraightLine.step7_returns` (section 0: step 7, things last, the returns and the counter on the walk; the stake reads the rent of a view that does not return, on a declared model, and tests nothing the step proves)
witness: `CIRISHolon.Object.rent_closed_form` (section 0 and the exponential cells: at q = 0 the orbit is lam^n s0; the hypothesis (1 - q) lam ≠ 1 holds for lam = exp(-nu k^2 dt) < 1, constructed by every cell with nu > 0)
witness: `CIRISHolon.Object.Closed` (section 3: the current mode is a view; no commuting update is claimed, and the read prices what it does not carry)
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (the opening in plain words: three frames make a beat)
witness: none (G-W0: a loader refuses a binary whose digest differs; a digest check has no Lean counterpart)
witness: none (G-W1 and G-W8: two makes of one deterministic walk agree by bits; no Lean counterpart)
witness: none (G-W2: pair forces and walls that push on z alone conserve the in-plane momentum to S5a's rounding bound; a property of a declared model's step, with no Lean statement)
witness: none (G-W3: the record's energy test and bath edge on a declared model; no Lean counterpart)
witness: none (G-W4: equipartition of the centre-of-mass velocities, classical statistics; no Lean counterpart)
witness: none (G-W5, G-W6, G-W7 and G-W9: two code paths or two programs agree, or a reader meets a closed-form value; no Lean counterpart)
witness: none (the lines: a rate of transport read on a declared model; the walk's spine holds no statement about TIP3P)
