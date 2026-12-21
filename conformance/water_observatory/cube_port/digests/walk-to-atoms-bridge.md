# walk-to-atoms-bridge: digest

Root `R = /home/user/cirisai/cirisholon`; paths are relative to `R`. Every read is of the shared checkout at `R`, not of the session worktree `R/.claude/worktrees/water-cube-relational-kernel`. Nothing in `R` was changed. "Reader's arithmetic" = computed by this reader (`/tmp/claude-0/s/139123152730/scratchpad/work/walk-to-atoms-bridge/arith.mjs`), on no record.

## 1. THE CHAIN FROM WALK TO ATOM, AS THE RECORD HAS IT

| link | what the record holds | status | record |
|---|---|---|---|
| walk | frame `F_0 = H_a^1 H_b^1 H_c^2 H_b^1 H_a^1` (5 steps); beat `B = F_0 F_1 F_2`; `cos ω = cos k1 cos k2 cos k3`; "light is one cell per frame. In one space dimension the walk gives the Dirac equation exactly" | forced | `papers/one_walk/one_walk.tex` Definitions 1.1–1.14; `OBJECT.md:54–55` |
| word, the sixteen | `(s1,s2,s3,w1,w2)`, allowed iff the product is 1; `6Q = 3w1 + (s1+s2+s3)`; `Σ Q² = 16/3` | forced; in the kernel the read tier carries the three step bits, the two beat bits are campaign 107 | `lean/CIRISHolon/Forced.lean`; `CAMPAIGNS.md:46` |
| electron | Identification 3.11 "Origin words are leptons" (open, `papers/one_walk/one_walk.tex:1003`); "The previous `q_word = -1/3` alone does not identify an electron"; "The electron is an INPUT to every tier of this ladder" | word and charge forced; pole (bridge C5), mass (131), term (44) owed | `conformance/unify/RCA_KERNEL_BRIDGES.md`; `LEPTON_LADDER.md:5–6`; `STEELMAN.md:704–705` |
| proton (three colours closed) | "Three alike members at a third of a turn each are kept as a group, and none of the three is kept alone"; mass `0.977` GeV against `0.938`: `(M_U, alpha_U) = (1.494e16 GeV, 1/25.179)` → `alpha_s(M_Z) = 0.1196` → `Lambda^(3) = 352` MeV × lattice ratio `2.776` (FLAG, credited), at `m_S = 1 TeV`, `tan beta = 50` | charge derived; mass derived; a proton state on the walk's links owed (links in 1+1D only; GF2 GATED) | `ClosedGroup.lean`; `conformance/unify/MASSES1_RESULTS.md`; `TIERS.md:71`; `engine/crates/holon-render/src/hadron.rs` ("It is not the proton.") |
| neutron | "the sixteen weigh `16/3` of the proton and the neutron weighs one proton, `5.333` against the measured `5.364`" | derived at first order in the contact; next order owed (139) | `WordCost.lean`; `conformance/unify/CLOSED_SET_MASS.md` |
| U(1) connection, Coulomb | "A walker's unread phase forces a U(1) connection on the grid's edges and whole-number charges: kinematics only." `RCA-GAUGE-CONE-1`: `NOT-READ`, "C4–C6 need charged and transverse poles on the same finite-density state". Coulomb's `1/r`: ABSENT | connection forced; photon pole, low-energy coupling, `1/r` owed | `OBJECT.md:71–72`; `CAMPAIGNS.md:1152`. `FORCES.md` (cited by `conformance/unify/GROUP1_RESULTS.md:103`) is ABSENT from the checkout |
| hydrogen-like atom | ABSENT: no record binds an electron word to a proton on the walk. Kernel S4's "atom" is 64 classical H points on a pair curve; `a_init(curve, Z, A, scene)` is refused unless S3's DECLARED table holds `(Z, A)` | owed; no campaign number (`CAMPAIGNS.md`: 0 hits for `bohr`, `rydberg`, `coulomb`, `atom`) | `engine/SCAFFOLD.md` §13–14 |
| molecule | exact-in-model STO-3G FCI from declared `Z`, nuclear masses, basis (Rust); water's closure certified, `893.8` fs against `834` fs, 0 of 111 | run in-model; from the walk ABSENT | `conformance/atomworld/SATURATION2_RESULTS.md`; `STEELMAN.md:176–178` |

| quantity | value and regime | standing | source |
|---|---|---|---|
| cell, frame | `4 sqrt(ln 2) / 3 = 1.110` Planck lengths = `1.794161e-35` m (measured window `1.08`–`1.24`); `1.110` Planck times = `5.984677e-44` s; 5 steps a frame, 3 frames a beat | derived | `ClosedGroup.lean`; `conformance/omega/FRAME_SUMMARY.txt`; `engine/crates/holon-closure/src/cell_length.rs:20` |
| mass | `m c² = ħ × rate`; amplitude `m / M_Planck` per Planck time | derived form | `OBJECT.md:59–60`; `engine/crates/holon-closure/src/frame.rs:129` |
| reversal | proton once in `1.2e19` frames (`1.3e19` Planck times); electron once in `2.2e22` (`2.4e22`) | measured masses, converted | `OBJECT.md:60–61` |
| mass ratio | 1,833 from the rounded anchors, "rounded inputs here, not a new computed mass-ratio result"; `1836.15` from `PROTON_GEV = 0.93827`, `ELECTRON_GEV = 0.00051100` ("They were typed from memory of those tables, not read from a file") | measured; derivation owed (131, 44) | `conformance/unify/ASTRA_LADDER_ENCOUNTER_DESIGN_2026-12-15.md:57–58`; `frame.rs:15–16, 52, 54` |
| `1/alpha_U` | `8 pi` at the cell (`g² = 1/2`), carried without running to the meeting scale | derived (Ruling 2.35; Identification 3.9 open) | `GaugeCarryPaid.lean`; `one_walk.tex:796`, `:987` |
| `1/alpha_em(M_Z)` | `127.95`, "the floor of light's running below the meeting scale" | measured | `lean/CIRISHolon/EndToEnd.lean:351–353` |
| `1/alpha` at zero momentum | `137.036` occurs only as a CODATA constant; the run from `M_Z` down is on no record (0 hits for `137.03` in `lean/`, `conformance/unify`) | measured | `conformance/sources/SOURCES1.md`; `conformance/omega/DERIVE_N_NOTE.md:46`; `OBJECT.md:104` |

## 2. FROM THOSE NUMBERS TO ATOMIC SCALES

On the record: ABSENT. No file computes a Bohr radius, a Rydberg, a bond length or a molecular timescale in cells or frames. Searched: `grep -rliE "bohr|rydberg|hydrogen atom|coulomb" conformance/unify` → 0 files; `papers/one_walk/one_walk.tex` for `atom|molecul|hydrogen|coulomb|bohr|rydberg|chemistr|water|viscos|fluid` → 0 hits; `STEELMAN.md` → the one water line (`:176–178`); `PREDICTIONS.md`, `GANTT.md` → none. The Bohr radius exists as a drawing constant only: `engine/crates/holon-draw-ladder/src/scenes/micro/nucleus.rs:7` `pub const BOHR_FM: f64 = 52_917.721_09;`.

Converters that exist: `holon_closure::frame::{cells (:118), frames (:123), reversal_period_frames (:129)}` (cell = one Planck length) and `holon_closure::cell_length::{cell_in_planck_lengths (:20), in_cells (:25), in_frames (:30)}`. The one stated human-scale count, `engine/SCAFFOLD.md` §2: "A holon at human scale spans about `1e42` frames per drawn frame."

Reader's arithmetic. Inputs: cell and frame from `FRAME_SUMMARY.txt`; `M_Pl = 1.220890e19` GeV, `m_e = 0.51099895069` MeV, `m_p = 938.27208943` MeV, `1/alpha = 137.035999177` from `SOURCES1.md`; `a0` and `c R_inf` CODATA, typed by this reader.

| quantity | in walk units |
|---|---|
| electron reversal period `N_e = M_Pl / (1.1100728 m_e)`, also its reduced Compton length in cells | `2.1523e22` frames |
| proton reversal period `N_p` | `1.1722e19` frames; `N_e / N_p = 1836.153` |
| Bohr radius `a0 = N_e / alpha` | `2.9494e24` cells (`3.2741e24` Planck lengths), 24.47 decades above the cell |
| atomic unit of time `ħ / E_h = N_e / alpha²` | `4.0418e26` frames |
| Rydberg: `1/ω_R = 2 N_e / alpha²`; one cycle `1/(c R_inf) = 3.0397e-16` s | `8.0836e26` frames; `5.0791e27` frames |
| O–H bond: `0.9572` Å (TIP3P, the ladder scene's constant); `1.9435740105` bohr (in-model STO-3G FCI) | `5.3351e24` cells; `5.7325e24` cells |
| `3.1` Å spacing | `1.7278e25` cells |
| `1` fs; `1` ps | `1.6709e28` frames (`5.5698e27` beats, `8.3547e28` steps); `1.6709e31` frames |
| `2.5` fs TIP3P step; `1/60` s | `4.1773e28`; `2.7849e41` frames |
| volume per water at `0.0334` Å⁻³; one `a0³` | `5.1841e75` cells³; `2.57e73` cells³ |
| block tiers of `3^j` cells (the ladder design's table, `:55–56`: block edge at tier `j` is `3^j a`, `27` children per block) | `a0` at `j = 51.29`; O–H `51.83`; `3.1` Å `52.90`; 1 cm `68.63` |
| viscosity unit `ħ / cell³ = 1.8260e70` Pa s; the record's `η = 4.4e-4` Pa s | `2.41e-74` |
| kinematic unit `cell × c = 5.3788e-27` m²/s; the record's `ν_l = 1.45e-6` m²/s | `2.70e20` cells² per frame |

The scaffold's rule across this gap (§2): "What runs in real time is each tier's coarse law, jumped in closed form over any number of frames; cells are stepped only while a pixel resolves them. `frame(n)` takes `n` frames at once." The ladder design's rule (`:88`): "Do not animate the proton or electron periods as a succession of spatial block tiers."

## 3. ATOMWORLD AND THE CARRIER

Rust (`holon-md`, `holon-lens`, `holon-render`, `holon-chem`) unless marked kernel. `engine/ATOMWORLD.md` (2026-08-28, RENDER-1/ATOM-1): three clocks (physics `dt` = period/64 from `ω = sqrt(E″(R_e)/μ)`; frame rate; fs per wall-second); "A molecule IS a composite holon", "formation = closure acquisition", "dissolution = rent unpaid" (`:39–42`); capacity 2,500–5,000 micro-holons on a flagship phone.

| item | models | size | result | record |
|---|---|---|---|---|
| carrier3d | H and O atoms in 3D on pair curves + dE3 + dE4, periodic; trajectory format `b"HLNTRAJ2"` (mask 1 = forces, 2 = ledger) | `N ∈ {24, 48, 96, 201, 402}` atoms (8 to 134 waters), `0.01486` atoms/bohr³, edges `11.73`–`30.02` bohr, `r_cut 22.000` | `W_pair/step` `276.0, 1128.0, 4547.6, 17571.0, 54899.4`; slope `1.7403` (top three): "F1: NEITHER"; F2 FAIL (`Complete 1x1x1`); G8 at `N = 6400`: 123.5×. Curves: H–H `R_e 1.3887` bohr, `D_e 0.204142` Ha; O–H `1.9909`, `0.122901`; O–O `2.4421`, `0.147621` (NOT CONVERGED). Arm A (`N = 402`): `T 241001` K at frame 500. CARRIER-V2 gates G1a–G7 PASS; "No claim about water, about closure, or about any tier's admissibility is staked here" | `conformance/atomworld/carrier3d_ladder.log`, `carrier3d_produce_armA.log`, `CARRIER_V2_RESULTS.md`, `CARRIER_V2_PREREG.md:38–39`; `engine/crates/holon-md/examples/carrier3d.rs`; `engine/crates/holon-lens/src/traj2.rs` |
| ELEMENTS-1, `elements1_referee/` | s and p STO-3G integrals + determinant FCI; DECLARED: `Z`, nuclear masses, basis | atoms H–Ne; H₂, LiH, Li₂, HF, N₂, F₂, CO; controls He₂, Ne₂ | gates R1, R2 (`≤ 1e-10` Ha against the referee), E1–E3; referee: 50-digit Python, "no chemistry library" (`verify_elements.py` V1–V10) | `ELEMENTS1_PREREG.md`; `elements1_referee/README.md` |
| seed ladder | not a ladder of scale: the double-precision fallback rungs of ARPACK seeding for `solve_certified` (`F._f64_seed`) | CO at `R = 9` bohr, 14,400 determinants | "A rung is tried only when the one above it produced nothing"; rung kept in each geometry's `seed` field | `elements1_referee/test_seed_ladder.py` |
| p2_waterquench | 8 H + 4 O; pairs + complete MBE3 (H3, OH2, O2H, O3); thermostat 3000 K → 300 K | 12 atoms in `34.6 × 20.8` bohr; 20,000 boundaries × 64 substeps (`33.35` ps); 8 seeds | "seeds with the modal O-containing molecule = H2O : 0 / 8"; census `19xH2  1xOH  4xO2H  1xO3H3  1xO4H2  4xO4H4` | `p2_waterquench.log` (`holon-render --example waterquench -- mixed`) |
| p2_de4_full | the same + exact four-body `quaternary::ohhh_fci_grad` | 5 completed seeds | "Seed 0x53415422 made water under legitimate physics": `[H2 H2 OH2 O3H2]`, drift/bound `2.713e-5`; 1 of 5; "A formula census at the final frame is not a closure certification." | `p2_de4_full/README.md` |
| kernel S3, nucleus | ten DECLARED rows, H-1 to Ne-20; binding from the table's masses (C-12 `92.1617` MeV); refuses absent nuclei and frames asking for a nucleus's inside | exports `n_*`; 74,243 bytes | N1–N7 PASS; plants 8 of 8 | `engine/kernel/S3_RESULTS.md` |
| kernel S4, atom | ACUITY-B: 64 H on a 10-bohr lattice, 20-bohr frame, outside pairs carried coarse; slot 0 DECLARED Morse curve, slot 1 derived STO-3G FCI | exports `a_*`; 105,253 bytes | `974,848` pairs fine, `3,153,920` skipped (76.4 %), 56 transitions, `work.acuity +8.048375e-3` Ha, rms `0.0176` bohr | `engine/kernel/S4_RESULTS.md`; `conformance/water_observatory/ACUITY_B_RESULTS.md` |
| kernel S5, molecule and fluid element | rigid TIP3P `WaterMd`: 144 molecules, slab `18.631` Å, `2.5` fs, element = one cell of a `3 × 3 × 4` partition (edge `6.2103` Å) | `engine/kernel/SPEC_S5.md` | specified only: `src/99_water5.wat` and `S5_RESULTS.md` ABSENT; `kernel.wasm` (279,697 B, 210 exports) has no S5 export; `scaffold/s5` "work in progress, in the bank refs" | `CAMPAIGNS.md:1833` |

## 4. HOLON-CHEM

`engine/crates/holon-chem`: "H2/STO-3G/FCI potential computed in-engine from closed-form Gaussian integrals"; dependencies `q8-mps`, `holon-device`, `holon-resource` only. Nothing in it reads the walk.

- Method: declared nuclear charges and the STO-3G basis (`sto3g::H_EXPONENTS`, `sto3g::H_COEFFS`); McMurchie–Davidson integrals; determinant full CI by Davidson (`fci::solve_determinant`); double-double refinement (`tier::refine_determinant_dd`); analytic forces; a DMRG route through `q8-mps` (`examples/mps_ladder.rs`, chi `[32, 64, 128, 256, 512]`). "EXACT-IN-MODEL ... never compares them to experiment".
- Pins (`src/lib.rs`): `REFEREE_DIGEST = 0x72ad_8fa3`, `REFEREE_GRID_POINTS = 492`, `REFEREE_STAKE_E = 1e-12`; `WATER_REFEREE_DIGEST = 0x6d0ee974`, `WATER_REFEREE_GEOMETRIES = 84`, `WATER_R1_STAKE_E = 1e-10`, `WATER_R1_MEASURED_E = 1.2e-11`.
- Water (`src/water.rs`): `dE3 = E(OHH) + E(O) + 2 E(H) - E(OH; x) - E(OH; y) - E(HH; z)` on `x = min(r_OH1, r_OH2)`, `y = max`, `u = cos theta_HOH`, gridded in `c = sqrt(1 - u)`; `R_LO = 0.7`, `R_HI = 15.0`, `NR = 65`, `NU = 49`, `N_SOLVED = NR*(NR+1)/2*NU` = 105,105 solves of 441 determinants, about 50 ms each; `WaterTable::eval(r_oh1, r_oh2, r_hh) -> (f64, [f64;3])`, tensor-product Catmull–Rom; tail measured `R^-5`. The table is generated natively (`examples/s2_table.rs`) and committed.
- Solved for water, in-model (`conformance/atomworld/SATURATION2_RESULTS.md`): `E(H2O) = −75.023291531289` Ha; `r_OH = 1.9435740105` bohr; `theta_HOH = 96.75788837°`; `d2E/dr2 = +0.9238403` Ha/bohr²; `d2E/dtheta2 = +0.2849532` Ha/rad²; linear saddle `r = 1.78852205` bohr, the bend worth `0.134736` Ha. G1 HOLDS (MBE3 optimum `1.943467` bohr, `96.7738°`, `1.7e-6` Ha off). G2 HOLDS (second O–H `+0.163077` Ha; best third H `−0.004449` Ha). Its labelled context: nature's `104.5` degrees, `1.8085` bohr. Not claimed there: liquid water, hydrogen bonding, anything at scale.
- The water node referee (`examples/water_node_referee.rs`): `water_node_referee <flat index>` decodes `(i in 0..NR, j in i..NR, k in 0..NU)`, builds `pair::geometry_problem(&[OXYGEN, HYDROGEN, HYDROGEN], ...)`, prints `dE3` and the f64 Davidson energy, then `tier::refine_determinant_dd(&space, &ci, &diag, sol.e.v, &sol.vector, 1e-12, 4000)`; `HOLON_DAVIDSON_KEEP=1` reproduces the restart from before 2026-09-02. It decides which f64 answer is nearer the truth when a solver change moves a committed table.
- Read, not bridges: `engine/T2_DFT_REFERENCE.md` (α-quartz DFT); `engine/CURVATURE_BRIDGE.md` (gravity as declared chart data `(g0, Φ)`); `engine/crates/holon-baryo/src/walk.rs` (OVERSHOOT-1 washout predictor, not the lattice walk); `engine/crates/holon-zx` (ZX-calculus canonicalizer).

## 5. THE PAGES docs/atoms, atoms3d, atoms-draw

| page | shows | engine and data | reusable for H2O at atom acuity |
|---|---|---|---|
| `docs/atoms/` (`index.html` 14,746 B, `app.js` 47,927 B, `holon_render.wasm` 299,795 B) | "EXACT PAIR POTENTIAL — Push two atoms together": 2D stage `40 × 24` bohr, 2 to 16 atoms, drag spring on the ledger, gates `E − W_ext` and `P − J_ext`, curve `U(R)`, holon census, palette H…Ne | Rust `holon-render` compiled to wasm, not the hand-written kernel; 194 exports, no imports; `holon_table_generate(0.3, 10.0, 492)` solves H2 at load; `tables/{Cl2,HCl}.json`, `tables/ions/H3O_plus.json`; drawn through `../holon-draw/screen.js` `createStage` | `holon_water_loaded`, `holon_water_nodes`, `holon_water_peak`, `holon_water_r_max`, `holon_trimer_generate`, `holon_set_position_3d`, `holon_atom_{x,y,z,species_z,count}`, `holon_row_{closure_defect,e_bond,member}`, `holon_census_*`, `holon_advance_frame`, `holon_period_fs` |
| `docs/atoms3d/index.html` (573 B) | a redirect: "The Bevy 3D shell (~60 MB) has been retired in favor of our native holon-draw 3D Atom World (~1 MB)" | none | none |
| `docs/atoms-draw/index.html` (8,548 B, the only file there) | 3D atoms in a 24-bohr cube: a sphere per atom, a rod per bonded pair, a HUD | imports `./draw.js`, `./text.js` and fetches `holon_draw_atoms.wasm`: all three ABSENT from `docs/atoms-draw/` (the scripts are in `docs/holon-draw/`; the wasm is nowhere in the checkout; built by `engine/crates/holon-draw-atoms/build-web.sh`). ABI: `ha_set_dpr`, `ha_load`, `ha_click`, `ha_drag_to`, `ha_release`, `ha_advance(dt)`, `ha_view(yaw, pitch, dist, W, H)`, `ha_batch_{count,kind,offset,screen,ptr}` (52-byte instances), `ha_vp`, `ha_hud`, `ha_bounds`; one import `env.host_text`; `HUD_BASE = 0x40000000` | `engine/crates/holon-draw-atoms/src/lib.rs`: `BOX_SIDE = 24.0`, `ATOM_RADIUS = 0.6`, `PRESETS: [&str; 12] = ["H2", "Quench16", "LiH", "HF", "Li2", "N2", "F2", "CO", "He2", "Ne2", "HCl", "MixedGas"]`; an H2O preset is ABSENT |

Also reusable: `docs/holon-draw/{draw.js, fluid3d.js, kernel.js, screen.js, text.js}`; the ladder's scenes in `engine/crates/holon-draw-ladder/src/scenes/micro/`: `water.rs` (`OH = 0.9572`, `HOH_DEG = 104.52`, `DENSITY = 0.0334`, `R_O = 0.50`, `R_H = 0.30`, `R_BOND = 0.11`, `PS_PER_SECOND = 0.1`, `C_O [204,58,50,255]`, `C_H [236,236,232,255]`, `C_HBOND [140,205,255,235]`; 144 rigid TIP3P molecules), `atoms.rs` (one live H2), `nucleus.rs` (1s cloud `exp(-2r/a0)/(pi a0^3)`, `PROTON_RADIUS_FM = 0.8414`, `Status::Declared`), helpers `sphere`, `rod`, `line`, `disc`, `quad`, `block`, `tile`, `faded`, `thin`. `mod.rs`: "this repository's live simulation of atoms is of H2, not of water, and the rung says so".

## 6. THE TWO LADDERS

`LEPTON_LADDER.md`:
1. A pricing note: "the chiral wall named, and the routes through it PRICED before any freeze". No claim, no compute.
2. "The electron is an INPUT to every tier of this ladder" (`:5–6`); "the electron is a TERMINAL" (`:76`).
3. The atom tier's electron is vector-like; today it is "a constituent in the chemistry basis (`holon-chem`)"; the atom tier asks for none of the routes.
4. The wall is Nielsen–Ninomiya: `2^d` doublers, 4 in 1+1D and 16 in 3+1D.
5. Routes: R1 Wilson, R2 staggered, R3 domain wall, R4 overlap, R5 SLAC (REFUSED), R6 a 1+1D chiral rehearsal on the Schwinger instrument, taken first.

`OMEGA_LADDER.md`:
1. An evaluation ladder (adopted 2026-08-28), not a ladder of scale: one frozen Ω, tried on each larger evaluation.
2. Rungs 1–3: semantic integrity DONE; holon identity CLOSED (identity is the observable quotient; `Omega.lean`, `Identity.lean`); representational completeness settled.
3. Rungs 4–5½: CROSS-FACE-1 (rent = ceiling × (1 − retention)); the geometry sequence (PT-2T, PT-2OI; 3+1 open); CLOSURE-4.
4. Rungs 6–7: larger evaluations (SCHWINGER-3 the entry; gauge with matter listed, not started); maximality (OMEGA-CIRCUITS-1, 13 of 13).
5. The acuity axis: "Visible dynamics is relative to the acuity/scale of the observer: the view lattice is the ZOOM axis"; the ZOOM LAW: "selection is monotone along acuity — finer observers exclude more."

## 7. DECLARED VERSUS DERIVED BELOW THE MOLECULE

`TIERS.md:16`: "**DECLARED**: an input, not derived." The table's rows from the molecule down, and the continuum row, verbatim (`TIERS.md:69, 71–74, 76`):

~~~
| tier | carried (the object) | dropped sectors, at a measured price | the remainder owed upward | window | status |
| **the fold below the atom** (gauge vacuum, hadron) | colour-singlet closure on Gauss's law; the vacuum's conserved charges | none priced | the magic density `c(x)·N`, extensive at every coupling; a ten-site box's price `2^{M₂} ≤ 16` (`GF1_RESULTS.md`; a CONVERGENT FINDING on PRB 111 L081102, credited after the read) | not measured | MEASURED on 1+1D only; SCHWINGER-3 `M_V/g = 0.553116`, `2.0 %` from the continuum; GF0 SCHWINGER-4: the residual between screened static pairs decays at the banked meson mass to 0.6% (`SCHWINGER4_RESULTS.md`), Fold II's first measurement below the atom, 1+1D only; GF2 (the hadron box) GATED. MEASURED, blind (VACUUM-GAP-1, frozen then read once): with the lattice chain's hidden mass `1/(8√x)` included (Dempsey, Klebanov, Pufu and Zan) the "massless" chain's gap excess over `1/√π` is the mass-perturbation response to it, no fitted parameter: at `x = 7` the `μ = 0` chain sits above the `μ = −¼` chain by `0.084130` against `0.0845734` (bar `±0.0025`), and the `μ = −¼` chain's gap sits on `1/√π` to `0.19 %` (`x = 7`) and `0.10 %` (`x = 12.25`); four stakes met, a HIT and a convergent finding on their shift and formula (`conformance/crystal/VACUUM_GAP1_RESULTS.md`), 1+1D open chain only |
| **nucleus** | `Z`, `N` (proton and neutron number), mass, spin, charge radius, all declared inputs | none | none | none | DECLARED. The engine's nuclear binding readout (`conformance/nuclear/nuc0.py`, `engine/crates/holon-render/src/nucleus.rs`) is a semi-empirical mass formula with an ad hoc shell term: a proxy, not a measurement, and no shell structure is derived |
| **atom → chemistry** | exact FCI cores; the derived force law (charges, walls, contacts, charge transfer as a table) | the higher many-body terms, priced at the seam | the seam: three-body dispersion harvested to `10⁻¹²` (`EMBED2_RESULTS.md`); charge transfer, the sixth channel (`CT1_RESULTS.md` to `CT3_RESULTS.md`); the bare many-body ladder does NOT terminate (24/24 over bound) | not measured | MEASURED; derived, not fitted; `2.10` mHa RMS against the exact answer of its own minimal-basis Hamiltonian, in sample on the sixty-five geometries it was built from, which is not an accuracy claim; MB-pol stands `7.06` mHa from that same answer (`COMPARE0_RESULTS.md`); behind the fitted state of the art, by design |
| **molecule** | the rigid unit: six degrees of freedom (mass, momentum, orientation) | the three vibrations: MORE closed than the object (purity `1.00`, cross-block `0.009`) and dropped, `+0.325 ± 0.099 kT` per water at the handoff (`replace0/README.md`) | none the fluid needs at these cadences | not measured | MEASURED on three all-atom walks (`MOLSEARCH1_RESULTS.md`); certified strict on the 12-atom scene (893.8 fs against 834, 0/111 controls; `CENSUS_RESULTS.md`) |
| **continuum / the cube** | the hydrodynamic fields | none | textbook; the viscosity as the driven mode's rent | none | MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED |
~~~

The fluid element row (`:75`) sits above the molecule: IN THE ENGINE, "driven shear rent `η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read". `TIERS.md` §5, not licensed: "anything about real water (the carrier is a derived model, sluggish, with a self-diffusion a quarter of water's)". `engine/SCAFFOLD.md` §8: "one declared table at a time replaced by a derived one ... the hadron and nucleus tables first".

## 8. WHAT IS OWED

To derive H2O from the walk:

| owed | campaign or gate | record |
|---|---|---|
| the five-bit word carried in the kernel | 107 | `CAMPAIGNS.md:46` |
| a charged pole and a gapless transverse pole on one finite-density state; charge normalisation; the coupling at low energy (bridges C4, C5, C6) | `RCA-GAUGE-CONE-1` (`NOT-READ`); 44 | `CAMPAIGNS.md:1152`, `:975`; `conformance/unify/RCA_KERNEL_BRIDGES.md`; `conformance/unify/ASTRA_FINITE_DENSITY_END_TO_END_2026-12-15.md:5135`, `:5157`, `:5177` |
| the electron's mass (the light families' scale) and its term (one speed with light) | 131; 44, 133, 139, 117 | `CAMPAIGNS.md:567`, `:975`, `:1263`, `:898` |
| the proton as a state on the links: meson masses, light-quark thresholds, the hadron box | 37, 34, GF2 | `CAMPAIGNS.md:374`, `:365`; `TIERS.md` §6 |
| the nucleus as a derived table, S3's swap | 28; branch `nucleus/path` | `CAMPAIGNS.md:1682–1685`, `:1832` |
| the bound state of electron and nucleus on the walk, and from it a pair curve in place of the declared STO-3G model | no campaign number: ABSENT ("Water, chemistry and the nucleus", `CAMPAIGNS.md:1670–1685`, holds 16, 27, 28 only) | — |
| the fluid's open readouts: `eta(k -> 0)`, the Stokes–Einstein violation (about `5x` at `k = 0.27 A^-1`), the long-wave sound speed, cell closure at equilibrium | 27 | `CAMPAIGNS.md:1678` |

Existing statements of how a coarse reader's view of many things becomes chemistry or a fluid:

- Many walkers, as built (`conformance/unify/RCA_N_WALKER_RESULTS.md`): up to six labelled same-charge walkers in one entangled state (16,777,216 complex amplitudes), pair-additive contact; "It does not select a statistics sector or introduce charge-changing reactions or dynamical gauge links." `engine/kernel/clusters.mjs`: "No spin band is identified with a particle pole." Fluid or viscosity in `conformance/unify`: ABSENT (0 hits for `viscos|hydrodynam|navier|fluid`).
- The paper, Afterword VIII "The Meeting": "two walkers that meet write a joint that no product holds ... Three walkers hold what no two of them hold." Atom, molecule, fluid: ABSENT.
- The holon (`OBJECT.md:33–34`): "A **holon**, operationally, is a certified sufficient statistic at an acuity: the smallest closed view its consumer cannot remove within its budget, with a price for what it drops."
- Molecules to a fluid (`conformance/water_observatory/FLUID_ELEMENT_RESPONSE.md` §1–5): the fluid element lives on `{Facts, Circumstances, Process}`; Identity is OFF and goes to the Record; "The shot noise IS the Record leaking back into the chart through the faces"; `Closed v T ≔ ∃h, v∘T = h∘v`; "At equilibrium the holonomy is the whole motion" (`D_cont = 1`); a driven mode closes to within the leak; "that holonomy IS the rent, and its rate `Γ = (4η/3 + ζ + …) k²/2ρ` is the viscosity". Read on three seeds (`RESPONSE1_RESULTS.md`): R3 `η(0.27 Å⁻¹) = 4.4 × 10⁻⁴` Pa s, spread `[3.9, 5.0]`.
- Coarsening in the kernel (`engine/kernel/SPEC_S5.md`; `engine/SCAFFOLD.md` §2): a fluid element outside the observer's frame "moves as one object, its relative motion banked, its internal and element-element pairs not evaluated, every hand-over posted"; time is jumped by `frame(n)`.
- Chemistry without injected bonds (`engine/DM_GAUGE_CHEMISTRY_HANDOFF.md`, 2026-08-23): "**Atom/bond topology is not an input.**"; H2O, CO2, CH4, NH3 held as `role = withheld_validation_target` with `must_not_parameterize_dynamics = true`; its route → gauge operator derivation is the next test there, a run owed.
