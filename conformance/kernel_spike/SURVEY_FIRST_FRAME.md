# SURVEY: the first frame (campaigns 117, 119 to 122), the record and the next runs

Read-only survey, 2026-12-13. No engine, build, GPU job or network was run; nothing was committed. Main is read at
`.claude/wt-pa` (`8f2bb690`, origin/main). Other worktrees: **LW** = `.claude/wt-lane-w` (`kernel/lane-w` `95270a45`),
**RR** = `.claude/wt-ripples-reads` (`omega/ripples-reads` `976ff8db`), **RL** = `.claude/wt-ripples-lanes`
(`kernel/ripples-lanes` `4978dce7`). The three branches are not on main (`git merge-base --is-ancestor`: 100, 102 and 71
commits ahead). Every `frame/first-heat*`, `stake/ripples*`, `lean/ripples` and `docs/bank-first-heat` branch is on main.

Two rows wait on the first frame (`STEELMAN.md` lines 573, 577; `GAPS_18.md`): **matter over antimatter** (partly) and **the
early universe and its ripples** (open, the one open row). Floors 10 and 13 of the tower (`STEELMAN.md` lines 45, 48).

## 1. What is proved (Lean, `lean/CIRISHolon/`)

**Step 5 and floor 6, the excess**
- `StraightLine.step5_no_change_no_matter`: with reads that do not change from frame to frame the matter and antimatter sectors hold the same count at every frame (excess exactly zero); with changing reads the two sectors are the same walk with the reads one frame apart.
- `StraightLine.no_change_no_matter_read`: the same for the along-axis part of a read on the walk.
- `Tower.matter_over_antimatter`: floor 6, `Step5` and the read form together.

**Step 4, the antiparticle (`Antiparticle.lean`, `Locks.lean`, `TravelCPT.lean`)**
- `Locks.antiparticle_frame`: for a CPT-invariant travel `F` and read `U`, `theta (U F)^-1 = F U`.
- `Antiparticle.cpt_readUnitary_iff`: the dilated read `U = cos theta - i sin theta (n.sigma) x sigma_x` is CPT-invariant exactly when `n_y = 0`.
- `Antiparticle.dilatedRead_eq_kraus`, `dilatedRead_bloch`: tracing out the fresh bath gives the read channel `read n (cos 2 theta)`.
- `Antiparticle.antiparticle_frame_dilated`, `antiparticle_frame_channel`: matter's frame traced over the bath is travel then read; antimatter's CPT frame is the same read taken before the travel.
- `TravelCPT.travel_transpose`: `F(k1, -k2, k3)^T = F(k1, k2, k3)`, the travel invariant under conjugation with the half-turn about the middle axis; `travel_zero_middle_symmetric` on the plane `k2 = 0`. Owed in that file: the lattice operator assembled as the hypothesis `hF` of `Locks.antiparticle_frame`.

**Floor 13, the ripples (`Ripples.lean`, `Tower.ripples`)**
- `mixture_split`: a mixture's variance is the weighted sum of each component's variance plus the spread of the means.
- `spread_eq`, `spread_nonneg`, `mixture_ge_within`: the spread is a weighted sum of squares, never negative, so a mixture jitters at least as much as its parts.
- `pauli_cap`, `pauli_cap_every_k`: with occupations in `[0, 1]`, the connected power of a Gaussian fermion state is at most the weight total `W` at every `k` (white noise at most).
- `delta_sq_cap`: `Delta^2(k) <= k^3 W / (2 pi^2)`, falling as `k^3` toward large scales.
- `Tower.ripples`: floor 13, the two together: the ripples are owed by the spread between the first frame's blocks.

## 2. What is read

| stake | read | branch that fired | numbers | record |
|---|---|---|---|---|
| FIRST-HEAT-1 FH2 | empty start at the reheating ceiling, `K = 2.864` | **DEPARTS, sign flip**, both rows | `R_A = -0.0165` (`a = 1`, `z0 = 3.91`), `-0.519` (`a = 3.53`, `z0 = 1.34`); empty start at `z0 = 0.01`: `-2.36` | `FIRST_HEAT1_RESULTS.md` |
| FIRST-HEAT-1 FH1 (amend. 1) | the bath alone | **B3**, all eight rows: does not run from a bath alone | bound `U` = `8.0e-4` to `0.186` of the measured excess, bar `0.9977` | `FIRST_HEAT1_AMEND1_RESULTS.md` |
| FIRST-HEAT-1 FH4 (amend. 1) | non-thermal injection needed | **N1** at `a = 3.53` (`1.17` equilibrium numbers at `0.0076` of the radiation, `K = 2.864`; `1.77` at `0.014`, `K = 11.43`); **N2** at `a = 1` (`4.46`, `0.085`) | met at the measured width | same |
| FIRST-HEAT-2 D0 | which ladder | **D-TAU**, frames fixed in proper time (ruled) | | `FIRST_HEAT2_D0_RULING.md` |
| FIRST-HEAT-2 D1 | empty start on comoving frames | **FLAT** at all eight cells | zero at first order | `FIRST_HEAT2_RESULTS.md` |
| FIRST-HEAT-2 C | a non-thermal source | **C-OUT** at `a = 1`; **C-UNPRICED** at `a = 3.53` (modulus, gravitational production, preheating) | | same |
| FIRST-HEAT-2 E1 | the lighter heavy states, filled | **E-SHORT** both | short by `580` (lightest), `10.8` (middle) | same |
| FIRST-HEAT-2 A1 | where the first frame is | read | `T = 1.723e18` GeV, `z = 0.010893` (`a = 1`); `9.170e17` GeV, `z = 0.007008` (`a = 3.53`); `z_first = sqrt(2a/n')` | `FIRST_HEAT2_RESULTS_PART2.md` |
| FIRST-HEAT-2 A2 | the walk started at its own first frame | item 2 **holds**; **A-BLOCKED** (B was B-BLOCKED at freeze) | `+1.15264e-3` against `+1.15266e-3`, apart `1.4e-5`; `+2.78459e-3` against `+2.78448e-3`, apart `3.8e-5`; bar `1e-3` | same |
| FIRST-HEAT-2 A3 | thermal graviton start | prediction | `Delta N_eff = 0.0194` (`g*s = 228.75`), `0.0182` (`240`); gravitons today at `0.70` K | same |
| FIRST-HEAT-2 B | the tensor bound against the bath (arithmetic) | **B-BLOCKED** as recorded at freeze; 60 of 60 numbers reproduced | `T_max = 4.78e15` GeV; the record's start needs `r_equiv = 8.5e8` (`a = 1`), `1.2e7` (`a = 3.53`); the pivot leaves the horizon `55.9` e-folds before the bath under the textbook history | same |
| FIRST-HEAT-2 F0 | one Dirac mass, textbook CP asymmetry | **holds** | largest `|eps| = 6.2e-16` over 1,000 draws; hierarchical `1, 0.5, 0.1` up to `1.07e-2` | same |
| FIRST-HEAT-3 G-A (amend. 1) | lane W reproduces the record's thermal cell | **GREEN**, both plants convict at both widths | `A = +1.1526611e-3`, `+2.7844839e-3`, kernel = referee bit for bit, `|kernel - platform| = 0`; Richardson orders `1.0011`, `1.0010` | `first_heat3_run/GA.txt` (main; LW `d4ca1edc`) |
| FRAME-JOIN-1 | `n*`, the join, the lightest neutrino | J1, J1w, J2 **MET** | `n* = 1.686e4`, `T* = 1.88e16` GeV, `N_pred / N_meas = 1.929`; lightest `2.24` meV, NO sum `61.36` meV | `FRAME_JOIN1_RESULTS.md` |
| FRAME-CHECKS-1 D | the loop closed on the lightest neutrino | inside at tan beta `48.9`, `50`, `55`; no root at `45` | `r = 1.8899`, `1.4512`, `0.6367`; `K = 2.08` to `3.59` | `FRAME_CHECKS1_RESULTS.md` |
| CELL-WIDTH-1 | the origin of matter by cell width | W1 above the bound; W2 MISS-LOW at measured widths | `T*/4.8e15 = 3.910` (`a = 1`), `1.339` (`a = 3.53`); `r = 0.2262` at `3.53` | `CELL_WIDTH1_RESULTS.md` |
| JOIN-INPUTS-1 | the join's Dirac mass | **B1** | `m_D` in `172.4` to `243.8` GeV | `JOIN_INPUTS1_RESULTS.md` |
| ONE-CONTENT-1 | both matter tables on one content | **A-B3**, **B-B4** | dilution `8.92e-3` (supersymmetric) against `9.6e-3`; partner window `833` to `3095` GeV | `ONE_CONTENT1_RESULTS.md` |
| TABLE-ROWS-2 (c), unstaked, run | the loop at the masses engine's `y_U` | | closes on the measured horizon at tan beta `51.9`, `K = 2.86`, `T* = 1.35e16` GeV, lightest `2.24` meV, sum `61.37` meV; the top at `178.5` GeV | `TABLE_ROWS2_RESULTS.md` |
| RANK-JOIN-1 | rank one's coupling against the join | **RJ-MISS-HIGH**, decided by the grid | `g > 0` at 37 of 37 points of `K` in `[0.25, 4.049]`; factor `1.731` (`104.6` to `181.0` GeV) | `RANK_JOIN1_RESULTS.md` |
| RIPPLES-1, -2, -3 gates | lanes C, D certified (a) with the device; RIPPLES-2 step 6 gates green, 14 plants caught, G-BIT-P missed (ruling 5); RIPPLES-1 gates green so far (G-BIT, G-I, G-AN, G-R, G-R6, G-C6-NEST); RIPPLES-3 host gates G-H, G-A, G-FOURIER, G-KERNEL, G-MOVER, G-TRIPLE, G-CONE green; G-TIERS, G-FIG, G-TONE (a), G-SLOPE red before their plants | no staked read taken | RIPPLES-2 raw `p_1 .. p_5`, `p^ctl` committed alone (`5768bf2f`), `p_5 = 0.548675` | RR `RIPPLES_READS_LOG.md`; `CAMPAIGNS.md` 122; RR `RIPPLES3_AMEND2.md` (untracked draft) |
| RIPPLES-1 line C4 | the turned start | **C4-OWED**, settled by the lead from the record | a carried turn needs at least `91` frames of doubling, ending near `6.4e27` cells per frame; 3 cells a frame reaches 53 cells in 91 frames against `1.34e27` | `CAMPAIGNS.md` 117, 122 |

Derived before any run, in the frozen ripples stakes (`RIPPLES1_STAKE.md`, `RIPPLES2_STAKE.md`, `RIPPLES3_STAKE.md`; summarised
in `CAMPAIGNS.md` 122): the Pauli cap `Delta^2_zeta(k*) <= 1e-74` against `2.1e-9`; C6's ladder flat at the pivot's tier to
`2e-26`; sharp blocks excluded (`0.281`, 83 times Planck's 95 % top), W-ROOT allowed (`5.3e-4`); factor 3 from the beat,
every multiple from 6 to 534 excluded (factor 6: `0.0498` against `0.0029`); frame-delay tilt killed by arithmetic (`+0.032`
against `-0.0351`); baryon isocurvature `14` and `58` times under the limit; RIPPLES-3 under doubling, `|s*| <= 2.0e-3`, ring
at `omega = 9.065`, passes W-POISSON and W-ROOT. Convergent findings credited: Barrow's horizon condition and Albrecht and
Magueijo's 30 orders (RIPPLES-2); Lapidus and van Frankenhuijsen, Neunhäuserer (RIPPLES-3).

## 3. The chain from the first frame to `eta = 6.1e-10`

| link | state | number | record |
|---|---|---|---|
| the start: the first frame | **read** (where); the state at it **owed** (122) | `T = 1.72e18` GeV (`a = 1`), `9.17e17` GeV (`a = 3.53`); one frame of `a` Planck times; Hubble radius two cells; `rho / M_red^4 = 18.85`, `1.51`. Capacity by the record's rule: the bath fits for `a < 1.21`, overfills by `4.99` at `3.53` [arithmetic; gate G-H2 owed] | FIRST-HEAT-2 A1; `FIRST_HEAT3_STAKE.md` H0 |
| the heavy states' filling | **read** as a requirement; the mechanism **owed** (117, 119) | thermal filling at the first frame gives the record's excess (A2, `1.4e-5` and `3.8e-5` against `1e-3`); empty start gives the wrong sign (`-0.0165`, `-0.519`); a bath alone fails (B3); injection of `1.17` equilibrium numbers at `0.0076` of the radiation suffices at `3.53` (N1). The gauge rates `alpha^2 T` are slower than the expansion above about `1e15` GeV, so nothing equilibrates at the first frame. Rank one couples one copy; the other two are uncoupled (131 says what became of them) | FIRST-HEAT-1, -2; `CAMPAIGNS.md` 119; `STEELMAN.md` floor 10 text |
| which heavy state | **read** | the heaviest; the lighter two short by `580` and `10.8` | FIRST-HEAT-2 E1 |
| the read's rate of change | **derived** (Lean, step 5) and **run** | excess zero with no change; order coefficient `c = 4.83e-3`; with the read widths at the mean the net per decay is `0.0`, reversed widths flip its sign (`-4.39e-9` against `+3.60e-5`) | `step5_no_change_no_matter`; FRAME-DERIVE-1 A4, A5; FRAME-JOIN-1 |
| the asymmetry per decay | **run**: the step order, no CP phase | `A_th = +1.1526611e-3` (`a = 1`), `+2.7844839e-3` (`a = 3.53`), bit for bit on lane W; the textbook phase is zero at one Dirac mass (`6.2e-16`), so the step order is the only source | G-A; FIRST-HEAT-2 F0 |
| the washout `Delta L = 1` (inverse decays) | **run** | `K = 2.864` (record); `2.86` in the closed loop at tan beta `51.9`; the one coupled copy at rank one `K = 0.745` | `TABLE_ROWS2_RESULTS.md`; `STEELMAN.md` floor 10 |
| the washout `Delta L = 2` | **owed** (121) | at `z_B = 4`: `exp(-78)` at `6.43e15` GeV, `exp(-227)` at `1.88e16` GeV; the protected direction scales as `m_1^2 / m-bar^2 = 1.9e-3`; no term in `two_sector.rs` | `ERRATA_2026-12-07.md` row 1; `SPIKE_RIPPLES.md` section 6 |
| the coupling at the join | **read**, a gap of a factor `1.731`; owed (130, 136) | rank one `104.6` GeV, the join wants `181.0`; THIRD-JOIN-1 frozen at `1 / sqrt 3` | RANK-JOIN-1; `CAMPAIGNS.md` 130, 136 |
| the dilution | **standard arithmetic on the content** | `d = 8.92e-3`: `135 zeta(3)/(4 pi^4 g*) = 1.8207e-3` times `(8/23)(7.04)`, N and sneutrino both decaying, `g* = 228.75` | `FRAME_JOIN1_STAKE.md` line 28; ONE-CONTENT-1 |
| the conversion to baryons | **standard arithmetic**, inside `d` | the sphaleron factor `8/23` | same |
| `eta = 6.1e-10` | **measured**; in the closed loop it fixes `n*` through `n = (d / eta) |A_phys(kappa(n))|`, and the horizon, `K`, the lightest neutrino and the sum come out | the size from the first frame is **owed** (117) | `frame_checks.rs`; `join52.rs`; `STEELMAN.md` line 573 |

**The owed links by name:** the state at the first frame (122); what fills the heavy states there, frame by frame (117, 119);
the `Delta L = 2` washout on the protected direction (121); the coupling at the join (130, 136); and, closing them, the size of
the excess from the first frame in place of `eta` (117).

## 4. The early universe's row, item by item

| item | the record | owed |
|---|---|---|
| horizon and flatness | H0 has no horizon-exit epoch: every CMB scale is outside the horizon from the first frame until re-entry (`FIRST_HEAT3_STAKE.md`). A carried turn needs at least `91` frames of doubling (RIPPLES-2, convergent with Barrow). `N` follows from flatness and the counted matter, `1.024e61` against `1.026e61` (`DERIVE_N_NOTE.md`) | the first frame's state and its super-horizon correlations against the acoustic peaks and the large-angle TE signal (122); the turn's local process, step 10's campaign (133) |
| amplitude of the ripples | the Pauli cap `1e-74` against `2.1e-9` (Lean); only the spread between blocks escapes; the target from the reads: about `9.65e-5` e-folds of curvature per read outcome from `p_5 = 0.548675` | the size (117, option (c) settled by the lead); RIPPLES-1 and -2 reads |
| tilt | frame-delay tilt killed (`+0.032` against `-0.0351`); `n_s = 0.9649` owed by the initial state (FIRST-HEAT-3, B-HOT-QUIET text) | the initial state (122, 58) |
| shape: log-oscillation, flatness at the pivot | C6 flat to `2e-26`; sharp blocks excluded (`0.281`); W-ROOT allowed (`5.3e-4`); factor 3 multiples 6 to 534 excluded; RIPPLES-3 doubling ring `9.065` | RIPPLES-1, -2, -3 reads on the lanes |
| isocurvature | `14` and `58` times under the limit (RIPPLES-1, derived before the run) | the variation of the start (122) |
| tensor modes | `Q(k*)/Q_bar = 1.33e-71`, equivalent `r = 4.8e-73`, `n_crit = 1.43e97` against S-TH's `1.9e26` [arithmetic, FIRST-HEAT-3 stake; B-HOT-QUIET by construction at `a = 1`, not a hit]; under the textbook history the start needs `r_equiv = 8.5e8`; relic gravitons `Delta N_eff = 0.0194`, `0.70` K (A3, prediction) | FIRST-HEAT-3's B3 read (G-H1, G-H2, G-T1 to G-T3 on lane M by an amendment); the premise P-TW's test |
| reheating | the first frame at `1.72e18` / `9.17e17` GeV; `T*` at `3.91` and `1.34` times the instant-reheating bound `4.8e15` GeV | the history at `a = 3.53` that fits the record's capacity (a new stake, `FIRST_HEAT3_STAKE.md` line 388) |
| gravitino bound | no gravitino code in `engine/crates` or `lean/`; the bounds named: `1e5` to `1e10` GeV (Khlopov and Linde 1984; Kawasaki, Kohri and Moroi 2005) | the yield of the walk's history per surviving spectrum (120, with 73) |
| the first heat's rates | the gauge rates slower than `H` above about `1e15` GeV | the rates frame by frame (119) |

## 5. The smallest decisive runs next

### On the processor

| # | run | tier that exists | what is staked, the bar | outcomes, and the row |
|---|---|---|---|---|
| P1 | **FIRST-HEAT-3 A2 on lane W** | lane W (S1X amendment 8, certified (a); G-A green, `d4ca1edc`) | frozen; owed first: an amendment to `SPEC_S1X_AMEND8`, committed alone, adding `first_heat2_a2.rs`'s builder (`late_on`, `ext_grid`) to frozen crate 4 with an XW2 (b) row; G-A rerun on its tables with G-A2x and its step plant (LW `LANE_W_LOG.md`, last entry). Bar: `|A(z_first) - A_th|` within `1e-3` relative (FIRST-HEAT-2's bar) | holds: the first frame as the start, on the kernel, at both widths; with B, A-HOT-OWED at `a = 1`, A-OVERFULL at `3.53` (the stake's forecast). Misses: the start leaves a different excess. Row: matter over antimatter, the start link moves from read on the referee to run on the kernel |
| P2 | **FIRST-HEAT-3 B3, the tensor arm** | closed-form host plus the massless walker; the amendment binding TENSOR to lane M is owed | frozen; G-H1, G-H2 (both countings), G-T1 to G-T3; bar `Q_bar = 5.3502e-11` over `k` in `[0.001, 0.1]` Mpc^-1 | B-HOT-QUIET at `a = 1`: the frame predicts no primordial B-modes at any reachable level; B-OVERFULL at `3.53`. Row: early universe, the tensor item read |
| P3 | **119, thermalisation frame by frame** | TS (`e0_two_sector.wat`, certified) by a SPEC_TS amendment adding `N_N` evolved | to stake: carrier a per-frame rate table (gauge `alpha^2 T`, Yukawa `0.7` to `2`, inverse decays); views `Gamma/H` per frame, `N_N(z)`, the excess; gate: A2 in the fast-rate limit; plant: rates times zero gives the empty start (`-0.0165`, `-0.519`) | the walk's rates fill the heaviest state before it decays: the size of the excess comes from the first frame and the filling link is derived; they do not: the filling is the initial state's (122). Row: matter over antimatter |
| P4 | **121, the `Delta L = 2` term** | new module beside the pinned `two_sector.rs`; a SPEC_TS kind | to stake, bar written first: the excess with the term on, on the protected direction (scaling `1.9e-3`); gate: term off equals the walk in bits; plants: the term doubled, the projector dropped | the excess stands with the term on: the washout link is run; washed out: the masses against `1e14` to `1e15` GeV decide. Row: matter over antimatter |
| P5 | **THIRD-JOIN-1** | lane W (the closed loop) | frozen 2026-12-13 at `y_U = 1 / sqrt 3`: the top at the tan beta the tau fixes, and the loop at the cell's two edges | one tan beta closes the join and the top: the coupling link closes; the gap of `1.731` is restated. Row: matter over antimatter (and dark energy through the cell) |
| P6 | **120, gravitinos** | no engine code; a new kind on TS or a small tier | to stake: the yield on A1's temperature history per surviving spectrum (73); bars the published bounds; gate: the published yield at a staked `T_R` off the walk's points | a gravitino mass range passes, or none passes and the partner content is constrained. Row: early universe, the gravitino item |
| P7 | the ripples' host pieces | hosts `ripples1_host.rs`, `ripples3_host.rs` | RIPPLES-1 `eps_j` committed alone then G-R6-FIX; C-7's host evaluation on `d4a303fd`; RIPPLES-3 amendment 2 committed alone, one blind review, frozen, then G-TIERS, G-FIG, G-TONE (a), G-SLOPE with plants | gates only; they open the reads below |

### On the graphics card (held: the research lead's word of 2026-12-09; sizes from `SPIKE_RIPPLES.md`)

| # | run | size | outcome, and the row |
|---|---|---|---|
| G1 | ruling 5's reruns: G-BIT and G-BIT-P at `b = 2` on lanes C and D | four small jobs, 256 records per tree (RIPPLES-1 1,197 of 1,440 families round differently; RIPPLES-2 28 of 256) | green with the plant convicting: RIPPLES-2's reads open (its raw bits are already committed, so the read is the host) |
| G2 | lane D-W XW6 and step 4, then RIPPLES-3's moments `f = 1 .. 7` | one `f = 7` cube, at most `2,049,024` entries per buffer; light | RIPPLES-3 S2, S3, R2, R3: the doubling history's shape at the pivot. Row: early universe, shape |
| G3 | RIPPLES-1 line P at `L = 512`, `1024`, `2048` | `2.42e10`, `1.93e11`, `1.546e12` summands; `r-p2048` `17.2` h at full duty, `24.2` GB RAM and `72.5` GB disk as one phase, so split O1 (12 sub-phases, `2.0` GB each) comes first | the decided slope `W_R` at `L = 2048`: the walk's ladder at the pivot read. Row: early universe, amplitude's shape and tilt |
| G4 | RIPPLES-1 C-3 slab spectra | `8.76e11` summands (`9.2` h for `r-slab512`) | the printed spectrum along `e_z` |
| G5 | RIPPLES-1 C-4 capacity chains | `2.95e7` chains; no chain throughput on the record | the capacity read |
| G6 | the device gates G-C0, G-AN-SUM, slab-c0, slab-c1n-frame | `3.77e11` summands (`4.2` h) | open G3 to G5 |
| | total of the two-point phases | `3.02e12` summands, `33.5` h at full duty; the referee replay `279` thread-hours sets the length | |

The size of the ripples stays campaign 117's after G1 to G6; the reads give the shape and the target per outcome
(`9.65e-5` e-folds).

## 6. What the survey could not find (searches run)

- `grep -rli gravitino engine/crates lean` on main: no file.
- `ls conformance/omega` on main and RR for `RIPPLES*_RESULTS`, `FIRST_HEAT3_RESULTS`, `TENSOR`: none; no staked ripples read and no FIRST-HEAT-3 read beyond G-A.
- The amendment binding TENSOR to lane M: named in `FIRST_HEAT3_AMEND1.md` as not that file's; no file found.
- `conformance/omega` and `conformance/unify` for `TS_CLOSURE`, `REHEAT`, `GRAVITINO`, `WASHOUT` in file names: none.
- `.claude/wt-ts` (`kernel/ts-build`): ONE-READ-1's TS tier only (`git log -15`); nothing on the first frame.
- `CIRISOntology`, `grep -rli "leptogenesis\|reheat\|gravitino" --include=*.md`: four files; `scratchpad/lockdown/t5_baryo/RESULTS.md` (flavoured leptogenesis as a pure-dephasing reader, the crossover midpoint within `0.81` to `1.21`, graded convergent-credited with Blanchet, Di Bari and Raffelt; `Delta L = 2` omitted there too) and two steelman texts naming leptogenesis; nothing on reheating, gravitinos or a first frame. `"first frame\|first heat"`: two unrelated preregs (`omega/OMEGA_KILL2_PREREG.md`, `OMEGA_KILL3_PREREG.md`, frames of a simulation).
- Campaign 109 appears in none of the files read.
