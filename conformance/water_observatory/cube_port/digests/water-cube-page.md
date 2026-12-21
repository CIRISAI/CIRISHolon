# DIGEST water-cube-page

Repo `/home/user/cirisai/cirisholon`; paths relative to it. `idx` = `docs/water-cube/index.html` (733 lines); `f3d` = `docs/holon-draw/fluid3d.js` (1332); `km`, `mw`, `lib`, `dp` = `engine/crates/holon-render/src/{km_world,mw_water,lib,draw_pack}.rs`; `file:N` = line N. Read only; nothing in the repo changed. [run] = my Node 22 run of the committed `docs/workbench/holon_render.wasm`; [calc] = a quoted formula, evaluated.

## 1. WHAT THE PAGE IS

One full-screen dark WebGL page, title `CIRISHolon · 1 km³ Water Cube (holon-draw WebGL2 · FSD-W1)` (idx:6). The HTML holds no physics. It drives: (a) Rust `KmWorld` inside `../workbench/holon_render.wasm` (idx:182–189; no imports; `holon_km_enable(300.0)`, `holon_km_slosh(2.2, 1.3)`), a CPU 256² shallow-water world with two mW molecular probes, source of every HUD number; (b) `createFluid3D(gl)` from `../holon-draw/fluid3d.js` (idx:166, 178), a 64³ fluid in WebGL2 fragment shaders, source of every cube pixel; (c) `createDrawer(gl, {})` from `../holon-draw/draw.js` (idx:165, 176), instanced 52-byte records (`STRIDE = 52`, idx:213) for the molecule view and the WebGL1 fallback. No kernel `.wasm` is loaded: the string `kernel` is ABSENT from idx and f3d.

Structure: `<canvas id="c">` idx:81; `#err` overlay :82; `#hud-top` :84–94; `#hud-dock` :96–162; one `<script type="module">` :164–730; fixed link :731. One canvas; no media queries.

HUD-top: back link `← CIRISHolon` to `../` (:85); `#s-scale`; `#phase-badge`; `#s-temp`; `#s-press` with `#s-tboil`; `#s-grav`; `#s-metric`; `#s-cert` (:92, title "3-number Holon Certificate: …"); `#s-fps`.

Controls (idx line: range; default → what it drives):

- `sl-temp` (100): 160..690 step 1; 300 K → `holon_km_set_temp` (Rust clamp 20..3500), `holon_mw_set_temp` in molecule view, shader `targetT`.
- `sl-press` (105): log10, −3..5 step 0.04; 0 → `holon_km_set_pressure(10^v)`, clamp 0.0005..100000 atm.
- `sl-speed` (110): 0.05..10 step 0.05; 1 → `holon_km_set_speed`; shader dt × clamp(speed, 0.25, 3); mW substeps × sqrt(speed).
- `sl-grav` (115): 0..3 step 0.05; 1 → `holon_km_set_gravity`; shader `gravG`.
- `sl-tx`, `sl-ty` (122, 127): −180..180° step 1; 0 → `holon_km_set_tilt` (Rust clamps ±0.7 rad, lib:3237); shader gravity vector; camera model matrix.
- `sl-zoom` (132): 0..1 step 0.005; 0.18 → camera distance `26·0.32^(zoom/0.65)`, label `1000·0.05^(zoom/0.65)` m; at `zoom ≥ 0.65` `holon_km_zoom_to_mw(molN)`, distance `22·0.42^((zoom−0.65)/0.35)`, label "3 Å–4 nm".
- `b-freeze`, `b-thaw` (136, 138): T = 0.78·tMelt; 1.08·tMelt.
- `b-seed` (137): `holon_km_seed_ice(cx, cz)` and `fluid3d.seedIce` at a random point in 0.2..0.8; T to 0.85·tMelt if warmer.
- `b-liquid`, `b-boil` (139–140): 1 atm, T = tDef; T = max(tBoil + 65, 1.25·tBoil).
- `b-triple` (141): 0.006 atm, 273.16 K, seed at (128, 128).
- `b-ice6`, `b-ice7`, `b-sc` (142–144): code sets 12000 atm / 305 K; 50000 atm / 440 K; 260 atm / 665 K (titles say 310 K and 450 K).
- `b-mode` (145): drag orbits or shakes (`holon_km_slosh`, `fluid3d.addSlosh`). `b-slosh` (146): `holon_km_slosh(9.0, 5.5)`, `addSlosh(24, 16, 6)`. `b-zerog` (147): g 0 ↔ 1.
- `b-droptest` (148): `runFrameDropTest` → `fluid3d.measureAllDropCosts`. `b-pause` (149). `b-reset` (159): controls to default, `holon_km_enable(tDef)`, `fluid3d.reset`.
- `sel-sub` (150): one option, `0` = "H₂O (Water · ¹⁶O)" → `holon_km_set_substance`; title "The cube simulates water. Other materials join this menu when the cube simulates them."
- `sel-n` (153): 512, 1000 (default), 2000, 4096 molecules in the zoom.

Globals: `window.__holonFluid3D`, `__runFrameDropTest`, `__holonWasm` (:179, :527–528).

## 2. THE SIMULATION AS IMPLEMENTED

Two simulators run side by side. Rust → GPU each frame (idx:584–598): `rhoIce = holon_km_rho_rel()`, `meltT`, `boilT`, `solidOrder`, `supercrit = holon_km_dense_fluid()`, `liquidLevel`, `steam = min(3, 6.0·holon_km_steam_density())` (`STEAM_VIS_GAIN`, :555, "Display gain only"). Nothing is read back from the GPU into Rust. `frame()` (idx:564–727): `dt = clamp(Δt, 0.001, 0.05)` s; `holon_km_step(2·dt)` every second frame; `fluid3d.step(dt·clamp(speed, 0.25, 3))` every frame; in molecule view `holon_mw_step(sub)`, base 6/3/2/1 substeps for N ≤ 512 / ≤ 1000 / ≤ 2000 / 4096.

### 2a. GPU fluid, f3d (f32 in RGBA16F; the drawn cube)

`N = 64` (:17); 64 z-slices tiled 8×8 in 512² ping-pong textures: `vel` (xyz u, w ρ), `press`, `div`, `phase` (x φW water, y φI ice, z damage, w T in K), `air` (x vapour, y cumulus, z cirrus). Units are voxels and voxel/s. `step` (:1100–1197): `dt = clamp(dtSec, 0.002, 0.055)`; order `VEL_STEP_FS` (:126) → `DIV_FS` (:286) → 24 × `JACOBI_FS` (:304) → `PROJECT_FS` (:324) → `PHASE_STEP_FS` (:351) → `AIR_STEP_FS` (:536). Terms (f3d line):

- advection (157–162): semi-Lagrangian with MacCormack correction, `uAdv = uHat + 0.5·(u0 − uErr)`, clamped to the neighbour range ± 0.5.
- density (175): `rho = phiW·1.0 + phiI·uRhoIce + phiAir·0.012`.
- gravity, tilt (1107–1112): `gMag = 22.0·gravG`; `g = (gMag·sin tx + s0, −gMag·cos tx·sin ty + s1, −gMag·cos tx·cos ty + s2)`; slosh `s` clamped ±40, decay `exp(−4.5·dt)`.
- surface tension (198–200): `force += sigma·lapC·gradC`, `sigma = mix(1.4, 9.5, zeroG)`.
- ice buoyancy (231): `(uRhoIce − 1.0)·7.5·clamp(wAround + 0.35, 0, 1)`.
- boiling plumes (238–243): `1.85·superheat·(0.35 + plume)`, `superheat = clamp((T − uBoilT)/55, 0, 2.5)`.
- moist air (255–258): `0.30·dT + 0.48·boilLift − cloudWeight`.
- "viscosity" (266–281): `uNew = mix(uNew, uLap, clamp(0.015 + 0.42·intactIce, 0, 0.55))`, `uLap` the 6-neighbour mean; then `uNew *= 1/(1 + uDt·(0.10 + 0.38·intactIce))`; clamp ±38.
- pressure (299, 319): `div = 0.5·(Δu + Δv + Δw)`; Jacobi `p = (Σ₆p − div)/6`, 24 iterations; `u −= 0.5·∇p`.
- VOF (378–399): finite-volume antisymmetric face flux, face Courant clamp ±0.15, compression `kComp = clamp(0.10·uDt·18, 0, 0.024)`.
- heat (447–449): `T += uDt·(thermRate·(lapseT − T) + 2.2·tLap)`; `thermRate` 0.55 at walls, 0.32 inside.
- freeze (471–481): `df = min(phiW, uDt·0.65·sc·aniso·surfBoost·(0.35 + maxNIce))`, `sc = (uMeltT − T)/28`; `T += 8.0·df`.
- melt (484–490): `dm = min(phiI, uDt·0.55·warm·edgeBoost)`, `warm = (T − uMeltT)/22`; `T −= 6.0·dm`.
- boil (502–509): `evap = min(0.12·phiW, uDt·0.032·sh)`, `sh = max(0.15, (T − uBoilT)/60)`; `T −= 24.0·evap`; flash freeze `1.45·evap`.
- rain (521): `uDt·0.035·(cldUp − 0.30)`. Level (527): liquid above `uLiquidLevel·34.0` voxels is removed (follows Rust).
- clouds (594): `qSat = 0.055·exp(clamp(0.028·(T − uMeltT), −2.5, 3.0))`.

Boundaries: closed box; wall-normal velocity zeroed at p < 1 or p > N − 2; zero VOF flux at the six walls. The blend 0.015 is per step and does not scale with dt. [calc] At 15.625 m per voxel, 22 voxel/s² is 343.75 m/s²: shader units are not SI.

### 2b. Rust `KmWorld`, km (f32 columns, f64 ledgers; the HUD)

`GRID_N = 256` (:24), `DX_M = 3.90625` m (:45), `EQ_DEPTH_M = 500` m (:46). `struct KmWorld` (:547): `h, hu, hv, temp_k`, `ice_layer`, `cloud_layer` (mass and damage), `vapor`, `foam_e`, probes `micro_probe` (mW, N = 128) and `micro_probe_b` (N = 96), 64 shard records. `step` (:1063–2393):

- `g_eff = 9.81·g·cos(tilt_x)·cos(tilt_z)`; `c_max = max(sqrt(650·g_eff), 15) + 25`; `dt_cfl = min(0.30·DX_M/c_max, 0.018)` (0.01118 s at 1 g [calc]); at most 4 substeps a call (:1068–1077).
- 2D shallow water, first-order Rusanov: `df_h = ½λ((hu_l + hu_r) − smax·(h_r − h_l))`, `df_hu = ½λ((h u² + ½g h²)_l + (h u² + ½g h²)_r − smax·Δhu)`, `smax = max(|u| + sqrt(g_eff·h))`, floor 0.5 (:1281–1286). Walls reflect through a hydrostatic wall pressure (:1388).
- Momentum damping, the only one: `drag = 0.035 + 0.55·cover·(0.25 + 0.75·intact)·(n_ih/(n_ih + 18))` per second, `damp = 1/(1 + dt·drag)` (:1806–1807).
- Scheme dissipation goes to a ledger: `w_f = 0.5·1000·cfl·(1 − cfl)·(g_eff·dh² + h_avg·(du² + dv²))` (:1302) → foam energy → heat at `FOAM_DECAY_RATE_S = 0.35`.
- Heat: `T += dt·(0.55·wall_boost·(T_target − T) + 3.2·t_lap)`, `wall_boost` 1.45 (:1821–1826).
- Phase change: `supercool = (t_melt − T)/30` (:1856); Stefan growth `dt·12·supercool/(n_ih + 4)` (:1867); melt `dt·6.5·warm·edge_factor`, `warm = (T − t_melt)/18` (:1880–1882); evaporation `dt·2.5·superheat`, `superheat = (T − t_boil)/65` (:1926–1927); `sat_vap = min(0.18 + max(0, 0.008·(t_sky − (t_melt − 18))), 2.2)` m (:1950); condensation `dt·0.65·seed_boost·excess` (:1958); precipitation `dt·0.16·(n_cl − 0.15)` (:1978); transfers rounded to 2⁻¹⁴ m (`exact_transfer`, :114).
- Tilt and slosh: body force `hu += dt·h·(tilt_ax + slosh_ax)`; `slosh` (:1034) kicks momentum and decertifies every shard.
- Probes: `probe_step(mean_temp_k, live_pressure_atm, 3)` a call; EOS fields are a running mean with `ALPHA = 0.08` (:1098). Reported pressure is the control (:2734).

### 2c. mW molecular dynamics, mw (the zoom and the probes)

One site per molecule, Stillinger–Weber form; velocity Verlet, `DT_FS = 5.0` (:56); Berendsen thermostat, `dt/τ = 0.025` (:565); Berendsen barostat `μ = cbrt(clamp(1 + 6.5e-6·Δp, 0.94, 1.06))` (:657); periodic cube, cell list. Liquid start 30.0 Å³ per molecule (:205); ice start diamond cubic, a = 6.35 Å (:171). Order parameters: `q_i = 1 − (3/8)·Σ(cos θ + 1/3)²`, `f_ice` = fraction with `q_i > 0.75` (:627), hydrogen-bond count at r < 3.5 Å.

## 3. EVERY PHYSICAL CONSTANT AND TABLE IN THE PAGE

Format: name, value, unit (line; source as the code states it).

- mW force field (mw:42–58; header mw:1, "Molinero & Moore, J. Phys. Chem. B 2009"): `EPS` 6.189 kcal/mol; `SIGMA` 2.3925 Å; `A_CUT` 1.80; `R_CUT` 4.3065 Å; `SW_A` 7.049556277; `SW_B` 0.6022245584; `SW_GAMMA` 1.20; `SW_LAMBDA` 23.15; `COS_THETA0` −1/3; `MASS_H2O` 18.01528 amu; `KB_KCAL` 0.001987204259 kcal/(mol K).
- `SUBSTANCES` (mw:27–40; eps kcal/mol / σ Å / λ / ref_rho g/cm³): H2O 6.189/2.3925/23.15/0.997; Si 50.00/2.0951/21.00/2.570; Ar 0.238/3.4050/0/1.400; CO2 0.450/3.7600/0/1.180; Fe 52.50/2.3200/0/6.980; Au 39.00/2.6400/0/17.31. Rows 1–5 are labels: the forces use the water constants.
- `E_COH_REF_MW_300K` 10.05 kcal/mol (km:61; the in-repo referee test, mean 10.0515).
- `T_MELT_MW_K` 274.6 K (km:64; Molinero & Moore 2009, Table 1).
- `T_BOIL_WATER_1ATM_K` 373.15 K (km:67; experiment).
- `T_MELT_PER_KCAL_MOL` = 274.6/10.05 = 27.3234 K mol/kcal (km:76; "ONE-POINT CALIBRATION").
- `T_BOIL_FACTOR` = 373.15·0.001987204·12.8/10.05 = 0.944430 (km:83; one-point calibration).
- `T_CRIT_WATER_K` 647.1 K; `P_CRIT_WATER_ATM` 218.0 atm (km:90–91; "from memory, unverified").
- Liquid density 1000.0 kg/m³, a literal (km:1302, 2266, 2718).
- `CP_WATER_SI` 4184.0 J/(kg K) (km:41); `G_ACCEL` 9.81 m/s² (:47); `R_GAS_SI` 8.314462618 (:48); `P_ATM_PA` 101325 (:49).
- Melting slope 110 K/GPa per unit (ρ_rel − 1), a literal (km:1000).
- Shader: ice density default 0.917 × liquid (f3d:1114; used when the caller passes none); air density 0.012 × liquid (:175, "scaled Boussinesq"); refractive index 1.333 (:891); Fresnel F0 0.024 (:877); water absorption (0.40, 0.125, 0.058) per length unit (:921).
- `SUB_META` (idx:416–423; tMin/tMax/tDef, K): H₂O 160/690/300; Si 1200/3200/1750; Ar 40/220/90; CO₂ 140/360/225; Fe 1200/3400/1900; Au 900/3000/1450.
- Nuclear binding (`nucleus.rs`): liquid drop 15.67, 17.23, 0.714, 23.285 and pairing 11.2 MeV; B(8,8) = 132.3797 MeV [run].

Laws. Boiling (km:984–990): `1/T_boil = 0.001987204·max(12.8 − ln p, 1.5)/(eps_coh·T_BOIL_FACTOR)`, `eps_coh = 10.05·(species.eps/6.189)`; it does not read the probes. [calc] 266.60 K at 0.006 atm, 316.26 at 0.1, 373.15 at 1, 455.00 at 10, 557.97 at 69.4, 644.10 at 218, 659.77 at 260, 1401.77 at 12000, 2412.01 at 50000. Melting (km:994–1001): `T_melt = eps_coh_avg·27.3234 + clamp(ρ_rel − 1, −0.15, 0.75)·min(p_atm/9869.23, 12)·110`.

ABSENT (grep of idx, f3d, km, mw for `viscos`, and all four read in full): dynamic or kinematic viscosity; surface tension in N/m; latent heats in J/kg; acoustic sound speed (the only wave speed is `sqrt(g_eff·h)`, 70.04 m/s at 500 m [calc]); thermal conductivity; compressibility; an equation-of-state table; hydrogens, charges, dipole and electrons in the dynamics.

## 4. WHAT IS CLAIMED AS CERTIFIED / HOLON-DERIVED

The five phrases below come from the title of commit `a5e1592a` (#49). HUD string: idx:686.

- Certified coarse holons, `Rem(WASM) …m (n/64 coarse)`. Code: 64 shards of 32×32 cells (`SHARD_B`, `NUM_SHARDS`, km:26–28); a shard steps as a P1 block (`P1Moments {bar, sx, sz}`, :315) when `cert = coarse_enabled && g_err_mt < 1e-4 && e_drop ≤ 3.2·scale && max_ice < 1e-6 && max_cloud < 1e-6 && max_vap_dev < 1e-3 && max_t_dev < 0.5` (:2287); `defect_m = sqrt(2·e_drop/(1000·g_eff))` (:2266); `CLOSURE_DEFECT_BUDGET_M = 0.25`. Backing: km tests `calm_world_certifies_coarse_holons_and_conserves_mass`, `calm_world_stays_certified_for_448_frames`, `disturbance_still_decertifies_after_long_calm`, `seed_ice_decertifies_target_shard_only`, `coarse_path_tracks_fine_path_on_a_standing_wave` (L∞ 0.0116 to 0.0261 m over 448 frames against 0.25 m, 64 certified).
- Gauss-law flux ledger, `Redund(WASM) Gauss … Mt`. Code: `g_err_mt = |ΔM_own − ΔM_nbr|·cell_area·1e-6` per shard (:2242); `GAUSS_FLUX_BUDGET_MT = 1e-4`. Backing: `gauss_flux_ledger_is_non_vacuous_and_catches_injected_mass_fault` (:3000).
- 2-probe EOS refusal, `EOS Δρ=…` or `EOS REFUSED`. Code: probes of 128 and 96 molecules; `eos_probes_disagree` (:673); `EOS_DISAGREE_BUDGET = 0.12`. Backing: `redundant_eos_probes_agree_in_liquid_and_refuse_on_divergence` (:3026).
- Rule 18 frame-drop cost, `Uniq(GPU) Δpx`. Code: GPU only; a 64×64 offscreen render with the ice sector, then the cloud and vapour sector, dropped (`uDropSector`, f3d:647); `rmsPx = sqrt(mean((dr² + dg² + db²)/3))`; every 90 frames (idx:622). Backing: no test; no link to the Rust ledger.
- 3-number HUD (title, idx:92): "Unique (realised frame Δpx), Redundant (two-sided Gauss flux + 2-probe EOS), Remainder (coarse closure defect & certified coarse shards)".
- "Certified EMA mW EOS" (#33): the running mean of the two-probe reading. Backing: mw referee tests, density 0.9985 against 0.997 g/cm³ (N = 128), 0.9961 (N = 96); cohesive energy 10.0515 kcal/mol.
- `n holons, ⟨b⟩` (idx:674): `update_dynamic_coarse_graining` (km:2487), `holon-closure` blocks; telemetry.
- Fine solver: `engine/crates/holon-render/tests/km_referees.rs`, standing wave T/4 7.1391 s against 7.1392 s; Stoker dam break plateau error 0.028 m (stake 0.05); lake at rest exact. Mass: `docs/workbench/smoke.mjs`, 500 Mt within 1e-3.

[run] committed build, default world after 300 calls of `holon_km_step(2/60)`: `t_melt` 274.764 K, `t_boil` 376.829 K, `rho_rel` 0.9894 ± 0.0042, mass 499.999999 Mt, Gauss 1.6e-8 Mt, closure defect 1.1645 m, 0/64 certified (the page starts the world sloshed).

## 5. THE RENDERING

- WebGL2 first, WebGL1 fallback (idx:172). WebGL2: `RAYMARCH_FS` (f3d:633–971) marches the atlas through the box (−5, −5, 0)..(5, 5, 10) with jitter; Schlick Fresnel, Snell refraction at 1/1.333, Beer–Lambert absorption, Henyey–Greenstein clouds, procedural caustics, ACES tone map, gamma 2.2. Camera: fov 42° (idx:277).
- WebGL1: `holon_draw_pack_km()` (dp) gives a 256² `Kind::Quad` surface, wall boxes, cloud spheres and a wireframe; `drawer.draw(batches, vp, drawOpts)` with a 1024² shadow map (idx:560).
- Zoom: below 0.65 the same 64³ volume is seen closer. At 0.65 the scene is swapped: `holon_km_zoom_to_mw(n)` (lib:3498) builds a new `MwSim::new_with_ice(n, mean_temp_k, mean_ice)`; `holon_draw_pack_mw()` emits one O sphere per molecule and two H spheres at fixed offsets (`ang = i·2.3999632`; 1.43 and 1.11 bohr × scale). The hydrogens are drawn, not simulated. Below the molecule: ABSENT; the HUD prints a liquid-drop binding energy as "live NUC-0" (idx:708).
- Materials menu: water only since `2fe0f7e7` (2026-11-30). `SUB_META` and the shader's `subId` branches for Si, Ar, CO₂, Fe, Au remain in the code.

## 6. ON THE RECORD ABOUT THIS PAGE

- README:283–288: "**The water cube** (`docs/water-cube/`): a 64³ GPU fluid with a mass-conserving volume-of-fluid interface, drawn by `holon-draw` on WebGL2. It is an engineering artifact, not a certified tier. Its molecular level simulates water (the mW model), refereed against the model's published values; other materials (silicon, silver, gold, copper) are in progress. The melting and boiling points it uses are calibrations to the mW model, not measurements."
- STANCE:136–150, "Engineering artifacts", "These are not evidence for any claim above.": :144 "262,144 voxels"; :145 "density `0.9985` against `0.997`; `10.05` kcal/mol"; :147 "`0.026` m against a `0.25` m budget"; :148 "period to `0.0014 %`; plateau `0.028` m"; :149 smoke check.
- `conformance/gravity/MISFITS.md`, each "water-cube audit, 2026-11-29":
  - M-IDLE-CALIBRATED-TIMEOUT (:46): melting point = 37.9 × cohesive energy, calibrated on a 24-step probe; it drifted 316 K → 375 K and the 300 K world froze; fixed in #51. "A constant is a price in a regime, and this one was priced in a transient."
  - M-CONTROL-CANNOT-FAIL (:73): "the water cube's certification check overwrote the state with its mean and verified one step from that flat state".
  - M-PINNED-AT-A-CLAMP (:79): "the water cube's probe of 64 molecules sat pinned at the code's minimum box size, 13 % under density at about -3000 atm".
  - M-LEGS-SHARE-A-FOOT (:80): "the water cube's coarse-versus-fine comparison used the project's own solver as its "fine" reference, with no outside referee until the day of the audit".
  - M-CAUSE-WITHOUT-ITS-CONTROL (:81): "a flat calm world decertified on the identical schedule, the cause being the drifting melting point".
  - M-LABEL-WITHOUT-MECHANISM (:82): "a table of substances changed names, box size and an energy multiplier while the dynamics stayed those of one substance".
  - M-NO-HEAD-TO-HEAD (:83): a refinement rule "tied on one scenario and lost on two (unmerged branch `exp/prior-art-adaptivity`)".
- `study/read/holon_misfits.csv` rows 65, 71–75; `study/read/holon_occurrences.csv` OCC-051, 072, 120, 129, 131, 132.
- `Audit/prereg_audit.py`:183–191: text checks "born of that day's audits (ACD-1, ACD-2, BARYO-0, the water cube)", `TEXT_CHECKS_AFTER = "2026-11-29"`.
- `engine/crates/holon-draw/WGSL_MIGRATION.md`: "`fluid3d.js`, an f32 visual with no certified bits."; 2026-12-18: "Holon-draw should be moved to using the new GPU kernel."
- `engine/crates/holon-matter/src/md.rs` header: `MwSim` "is a correct, refereed simulation of the mW water model, but its other "substances" (Si, Ar, CO2, Fe, Au) only rescale the box and relabel the energy". `engine/crates/holon-matter/data/props_v1.json` has zero rows; a viscosity property is ABSENT there.
- `conformance/water_observatory/WORKBENCH_FSD.md`:366–500: the cube as "the scale ladder made visible"; "no tier ever fakes"; "THE ZOOM DE-ALLOCATES"; "THE ACUITY LAW" ("acuity itself is the allocator"); "THE TWO-BOX LAW" ("ZOOM IS A RATIO, NOT A LENGTH"); "THE FLUID-ZOOM LAW".
- [run] The committed `docs/workbench/holon_render.wasm` (sha256 `ab6c1a5df163afb6f045aaadc03b4a8523c476b26aa68c8adf8f088fa21b9422`, commit `5855a8cf`, 2026-11-29) exports 46 `holon_km_*`; the source declares 51 (lib:3043–3498). The page calls five the committed bytes lack: `holon_km_dense_fluid`, `holon_km_liquid_level`, `holon_km_steam_density`, `holon_km_phase`, `holon_km_liquid_fraction` (added by `7ae21523`). With the committed bytes `frame()` throws at idx:575. The live site runs because `.github/workflows/pages.yml` rebuilds the WASM from the deployed commit.

## 7. PORT SURFACE

Literals and closures in the cube's code; values and lines are in section 3 unless given here.

- The molecule: mW, one site (eps, σ, λ, A, B, γ, a, cos θ₀, mass). H atoms and bond geometry: drawn at fixed offsets (dp); no bond length, angle, charge or dipole.
- Liquid density: reference 0.997 g/cm³; probes read 0.9985 and 0.9961; continuum literal 1000 kg/m³.
- Viscosity: ABSENT. Stand-ins: shader blend 0.015 per step and decay 0.10 per second (f3d:272–274); Rust drag 0.035 per second (km:1806); Rusanov dissipation booked as foam (km:1302).
- Surface tension: shader `sigma` 1.4, 9.5 at 0 g, voxel units (f3d:200).
- Ice against liquid density: the shader's `uRhoIce` is the probes' `rho_rel` at the world's mean T and p (idx:588; 0.989 to 1.008 [run]); "sinks" when > 1.01 (idx:644); the 0.917 default is unused by the page.
- Cohesive energy; melting point and slope; boiling curve and its constant 12.8; critical point; heat capacity: section 3.
- Latent heats: proxies 8.0, 6.0, 24.0 K per unit fraction (f3d:481–507).
- Heat transport: relaxation to the slider temperature, 0.55 (0.32) per second; Laplacian weights 2.2 (shader), 3.2 (Rust).
- Phase-change rates and saturation laws (`qSat`, `sat_vap`): section 2.
- Gravity: 9.81 m/s² (Rust); 22 voxel/s² (shader).
- Thermostat, barostat: Berendsen 0.025 per step; 6.5e-6 per atm.
- Phase classifier: `classify_phase(f_ice, n_hb)` (lib:2794): n_hb < 1.2 gas; f_ice < 0.50 liquid; < 0.75 supercooled; else ice.
- Optics (n, F0, absorption) and the nuclear liquid-drop formula.

Interface a port keeps or replaces: the page calls 57 exports and `memory`: 40 `holon_km_*`; 7 `holon_mw_*` (`active, count, disable, set_box_scale, set_temp, step, temp`); `holon_draw_pack_km`, `holon_draw_pack_mw`, `holon_draw_batch_kind/len/ptr`; `holon_phase_call`, `holon_q_tet`, `holon_f_ice`, `holon_hbond_mean`, `holon_nuc_binding_mev`; and `fluid3d.step/render/reset/seedIce/addSlosh/measureAllDropCosts` with the parameter set of section 2. Kernel loader already under `docs/`: `docs/holon-draw/kernel.js`, `loadKernel(source, layout = S0_LAYOUT)`, `RECORD_BYTES = 52`, `S0_LAYOUT = { marksPtr: 0x12000, countPtr: 56 }`.

## 8. HOUSE CONVENTIONS

- Cube page style: dark, full screen (`--bg:#0b1319; --panel:rgba(11,20,28,0.84); --border:rgba(130,195,240,0.24); --ink:#e8f3fa; --muted:#8fb0c7; --accent:#4ec3f7`, idx:8–15); system font; title `CIRISHolon · <name>`; back link `← CIRISHolon` to `../`.
- "For scientists", idx:731, exact: `<a href="../ladder/scientists.html" style="position:fixed;right:10px;bottom:8px;z-index:50;font:12px/1.2 system-ui,sans-serif;color:#cfd8dc;background:rgba(10,14,16,.72);padding:4px 8px;border-radius:6px;text-decoration:underline">For scientists</a>` (commit `2731448f`, 2026-12-02).
- Credit line: ABSENT on the cube page. `docs/index.html`:62–63: `<p><a href="ladder/scientists.html">For scientists</a>: the numbers, the records and the code.</p>` and `<p>Drafted and checked by Claude Fable 5.2, along with other models. Directed by Eric Moore.</p>`. README:46–47: "AI-assisted research directed by Eric Moore, a non-physicist. Claude Fable 5.2 and other models helped draft and check the work."
- Landing entry, `docs/index.html`:28–31: `<li class="featured">`, `<a href="water-cube/">1 km³ Water Cube (holon-draw WebGL2 · FSD-W1)</a><span class="badge">LIVE · 60 FPS</span>`, note naming "Pressure (Clausius–Clapeyron barostat)" and "1,000–4,096 live 3D mW H₂O molecules (3,000–12,288 H &amp; O atoms)". Landing style: light, `background:#ede9df`, text `#17201d`, `max-width:680px`.
- Sitemap: `docs/sitemap.xml` lists 7 URLs (root, two under `frame/`, four under `ladder/`); the water cube is ABSENT.
- Mobile: `maximum-scale=1, user-scalable=no` (idx:5); `canvas { touch-action:none }`; `#hud-dock { width:min(980px, calc(100vw - 20px)) }` with wrapping rows; `.ctrl { min-width:165px; flex:1 1 165px }`; `DPR = min(2, devicePixelRatio)` (idx:175).
- Loading: ES modules by relative import from `../holon-draw/`; WASM by relative `fetch`. The site serves `docs/` only. `pages.yml` rebuilds `docs/workbench/holon_render.wasm` and copies `engine/kernel/kernel.wasm` to `docs/holon-draw/checks/kernel.wasm`. `docs/holon-draw/draw.js` and `text.js` are byte copies of `engine/crates/holon-draw/web/`.
