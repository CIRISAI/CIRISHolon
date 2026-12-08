# READ-1 stake: what performs a read, how strong is one, what makes it irreversible, and what keeps the whole unitary

DRAFT V1. Not reviewed, not frozen. To be committed alone before any code for it exists and before any number below is computed at the staked point. Follows `HELD_CHARGE1_RESULTS.md`, `HELD_READS1_RESULTS.md`, `ABSORB1_RESULTS.md`, `FRAME_DERIVE1_RESULTS.md`, `DRIFT1_STAKE.md`, `DRIFT1_AMEND1.md` and `DRIFT1_RESULTS_PART1.md`.

The author read the records and the code and ran no engine code. Every banked value carries its path. Values marked "author's arithmetic" were computed by hand-arithmetic on banked output files (named), not by an engine run; the instrument re-derives each one and a gate compares (G-B2).

**Scope.** This is a model computation on the engine's walk. It says nothing about any sample of material. No reader in it is claimed to be makeable on a bench.

**Why now.** The public page names the outside reviewer's demand as a run in progress: what in nature performs a read, how strong one is, what makes it irreversible, how the whole stays unitary. The page says the rule "is not yet written as a rule. That rule is the next thing to stake." This is that stake.

**How the stake is built.** Part B is the exact inventory of every read in the engine and which banked results depend on its strength; it is recorded whatever the branches say. Part A states theorems of the read channel and proves them; each is gated before any read and none is predicted. Part C holds the numbered blind predictions, the ones the definitions do not decide. Each candidate rule is an operation on the walk that the engine can compute. The run reads four numbers per rule and compares them with what the banked results require.

## 1. The question

1. Where does a read appear in the engine, what is its operator, is it unitary on the state it acts on, and which banked results depend on its strength?
2. Which operation on the walk produces a read: what performs it, how strong is it, what makes it irreversible, and is the walk plus what reads it unitary?
3. Do the candidate rules reproduce the banked read, and on which numbers do they part?

## 2. Definitions

**The read channel.** A read acts on a Bloch vector `f` (a unit-or-shorter 3-vector) along a unit axis `n`:

`E(e, rho; n) = R_n(rho) [ e I + (1 - e) n n^T ]`.

`e` in `(0, 1]` is the coherence factor of one read. `rho` is a rotation about `n` that the read adds. `h = -ln e` is the width of the read. A history of reads has total width `H = sum h`. The banked reads have `rho = 0`.

**Kraus form (A1).** For `rho = 0`: `K0 = sqrt((1 + e)/2) I`, `K1 = sqrt((1 - e)/2) sigma_n`. `E` is positive, trace preserving, unital and self-adjoint. It is not unitary: the singular values on the Bloch vector are `(1, e, e)`.

**Dilation (A1).** Add one reader qubit `R` in `|0>`. Let `U = P_{+n} (x) 1 + P_{-n} (x) V`, with `V` a rotation of `R` by `beta = 2 arccos e`. `U` is unitary on system (x) reader. Tracing `R` gives `E(e, 0; n)` exactly, because the coherence of the system is multiplied by `<0|V|0> = e`. So the whole is unitary for every `e`. What a rule fixes is `e`, `rho`, and what the reader `R` is.

**Irreversibility.** A trace over a register whose recurrence time is long. It is not a property of `E`. Each rule below names its register and the engine prints its recurrence number (section 14).

**The four numbers per rule.** Each is read on the 84 non-edge held patterns of HELD-READS-1 (the 108 of the diagonal read on the 32-lattice, minus the 24 edge patterns with some `m_a = 16`; DRIFT-1 section 2 sets this rule and lists them).

- `rho`, the rotation per read. Required by the banked results: `0`.
- `S`, the place law. `S = max over places p in 1..14 of | ln e(p) / ln e(0) - 1 |`. Required: `0` (the hypothesis of the HELD-CHARGE-1 theorem).
- `gamma`, the width law. `gamma = d ln(-ln e) / d ln w` for exposure `w` of the reader. Required: `1` (a semigroup: `e(w1 + w2) = e(w1) e(w2)`).
- `Q`, the class law. `Q =` mean read width per beat of the period-3 patterns over that of the period-6 patterns. Required: `1`.

**Regime of every banked number.** Lattice 32 unless stated; `delta = 0.02`, `h = 0.02` in RENT-CUT-1 and HELD-READS-1 G10; `h_t = (2/T)(1.5 - t/T)`, `delta_t = (2/T)(1 + t/T)` with `T = 256, 512, 1024` in HELD-CHARGE-1, DIAL and ABSORB-1 (so `sum h_t = 2 + 1/T`, `sum delta_t = 3 - 1/T`; both arithmetic of the schedule).

## 3. Part B: the inventory (exact; recorded whatever the branches say)

**Finding to print first.** The walk's amplitudes are updated by unitary maps only: the coin and the shift in `walk.rs`, the three-axis hops in `walk3.rs` (the beat `A B C B A` has no read in it; `held_reads::beat` and `drift.rs` the same). Every dephasing read acts on a carried Bloch vector or density matrix that is not a component of the walk's amplitude state. The statement "the whole stays unitary" is therefore a theorem about the dilation (A1), and is not a property any banked run computed.

| id | site (file) | operator | unitary on the state it acts on? | strength parameter and banked values | what depends on it |
|---|---|---|---|---|---|
| R0 | `holon-closure/src/walk.rs` `Walk::step` | the coin `[[a, b], [b, -a]]` on the two movers of each cell, `a = cos(theta)`, `b = sin(theta)` | yes (`tests/walk.rs`, `the_walk_is_unitary_and_never_outruns_light`) | `COIN_A = 0.9` (`walk.rs:23`), `theta = 0.451027` rad, `b = 0.435890` | Konno spread `<x^2>/t^2 -> 1 - sqrt(1 - a^2) = 0.564110` (`walk.rs` header, held by tests); the 1D Dirac walk, mass as reversal rate. Code order is coin then shift; the header says travel then read (see section 15) |
| R1 | `holon-closure/src/held_reads.rs` `read_matrix`, `beat_matrix`; `read_vec` (`held_reads.rs` `Held`) | `E(e, 0; n)` on the flavour Bloch vector `f`, `e = exp(-h_t)` | no: contraction `(1, e, e)`. The flavour vector is not part of the spinor beat (DRIFT-1 C-F, gate G-FL) | `h_t = (2/T)(1.5 - t/T)`; read axis `chi_axis() = (sin 60 deg, 0, cos 60 deg)` (view C) or `(1,1,1)/sqrt3` (view D); read after `p` sub-steps of every beat | thirds `F(p) = cum_k(p)/Phi_k` do not depend on `e` or its profile (HELD-CHARGE-1 theorem, 2,450 reads, worst 6.1e-6, `HELD_CHARGE1_RESULTS.md`); `D(15)` does (R1a below) |
| R1a | `engine/crates/holon-closure/examples/absorb1.rs` | R1 with the schedule scaled by `s` | no | `D(15)` x 1e-2 at `s` = 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2: `-0.940, -1.812, -3.364, -5.796, -6.726, -9.272, -8.818, -3.976` (`ABSORB1_RESULTS.md`); `D(15; 0.05)/D(15; 0.025) = 1.9269` | `D(15)` linear below `s = 0.05`, peak near 0.5, falls beyond; `D(15) = 0` when the read is off or constant (A1, A3); shares stay at `0.3331`, `0.3332` in every arm that has an excess |
| R2 | `held_reads.rs` `Held`, `rent_run`; `held_charge.rs` | R1 with a constant width and a pump | no | `h = 0.02`, `delta = 0.02`, pump `a = 0.01` (`HREAD`, `DELTA`, `held_reads.rs:721-722`) | rent `7.873 %` per beat, `rho_ss = 0.113704892949`, half in 41 beats, last rate `3.567e-3` (`RENT_CUT1_RESULTS.md`); `Gamma = 1.25 h` per beat at 35 of 36 nodes, half-lives 141.8 to 142.0 beats, `Gamma T = 2.5`, none at `k = 0` (`NODES_READ1_RESULTS.md`) |
| R3 | `held_reads.rs` `persists`, `predict_persists`, `survey_free` | the same `E` on the spinor's own Bloch vector (the beat's axis) | no: the spinor's Bloch length falls by `h sin^2(theta)` per beat (HELD-READS-1 G10) | `h = 0.02`; reads along 4 axes and 2 null reads | free sets 108 (diagonal), 504 (one axis), 0 (generic) and `12, 20, 20, 12` per frame depend on geometry only (`HELD_READS1_RESULTS.md`); the persistence bound `N = max(4000, ceil(2e-6/(h sin^2 theta_min)))` depends on `h` |
| R4 | `engine/kernel/SPEC_S1R.md` section 2; `holon-kernel-ref/src/read1r.rs` | R1 with the Cayley width `e = (1 - h/2)/(1 + h/2)` | no | `h` as R1, `PHI = 2.0`; `e_Cayley = exp(-h)(1 - h^3/12 + O(h^5))` (author's arithmetic: `ln((1+h/2)/(1-h/2)) = h + h^3/12 + h^5/80`) | gate R2 thirds within 0.2 % (`KERNEL_READ2_STAKE.md`); the referee with exact turns reads 0.061 % and 0.022 % off at `Phi = 2` (`BEAT_CYCLE1_RESULTS.md`) |
| R5 | `holon-baryo/src/walk.rs` `walk::rop`; `two_sector.rs` `sector_walk` | the off-diagonal of the flavour density matrix times `exp(-kappa h_tick)`, trace kept (Lindblad `-kappa [I_tau, [I_tau, N]]`, `two_sector.rs` header) | no on the flavour density matrix; the equation is the literature's reduced equation | `kappa` grid 121 points, `1e-2` to `1e4`; FRAME-JOIN-1 primary: `kappa = c y_tau^2 sqrt(n_M/h) = 0.0358` with `c = 4.83e-3`, `y_tau = 0.535`, `n* = 1.686e4`, `r = 1.929` (`FRAME_JOIN1_RESULTS.md`; `two_sector.rs:359`) | the order defect `D = c/n`, `c = d ln Tr / d ln kappa` (12 of 12 cells, worst 5.3e-5; `OBJECT.md` "The order of a read"); `D = 0.0` where the width does not change (`FRAME_DERIVE1_RESULTS.md` A4); the joining of matter excess and horizon |
| R6 | `holon-baryo` ticks (`frame_thirds`, `frame_sixteen`, `frame_words`) | R5 at tick `j` of `parts`, width from `b` frames ahead | no | the word `w_0 w_1 ...` of bits picks the width (`FRAME_WORDS1_STAKE.md`) | the read after `j` of `n` ticks leaves `b - j/n` for any whole `n` (`STEELMAN.md` "Ticks"): independent of `kappa` |
| R7 | `FRAME_DERIVE1` (`holon-baryo/examples/frame_derive.rs`) | self-adjointness of the travel and the read | | read self-adjoint to `1.1e-19` (bar `1e-15`) | antimatter is matter's frame read backward: adjoint of travel-then-read is read-then-travel, for every `e` |
| R8 | `holon-closure/src/closure.rs` `LedgerRow::read`, `Ledger::read` | an accessor of a stored channel value | n/a | n/a | not this operator; named so that the word is not confused |
| R9 | DRIFT-1 time boundary (`drift.rs` `r_k`, branch `omega/drift1`) | a sudden change of the drive; no read operator | yes (unitary two-band split at conserved `k`) | `R_k` largest `1.072e-3 / 4.334e-3 / 1.767e-2` at `eps = 0.0125 / 0.025 / 0.05`; median `4.848e-5 / 1.988e-4 / 8.338e-4` (`DRIFT1_RESULTS_PART1.md`) | not a read. It is the two-band split a band trace (C2) would read |

Other hits of `read` in the engine crates name file or state readout (`holon/src/lib.rs` `BitPlane::read`, `holon-lens` `traj2::read`, `closure.rs`). G-INV makes the list a gate.

**What depends on strength, and what does not (the dependence matrix).**

| result | depends on the size of `h` or `kappa` | file |
|---|---|---|
| thirds `1/3`, `2/3` and each pattern's `cum/Phi` | no (any schedule, any read axis) | `HELD_CHARGE1_RESULTS.md` |
| free sets, held sets, place counts | no | `HELD_READS1_RESULTS.md` |
| speeds, periods, band structure | no (no read in the beat) | `PERIOD_SPEEDS1`, `DRIFT1` |
| antimatter as the frame read backward | no | `FRAME_DERIVE1_RESULTS.md` |
| no change, no matter (`D(15) = 0` at constant width) | no | `ABSORB1_RESULTS.md` A3 |
| matter excess `D(15)`, its sign, its peak at `s` near 0.5 | yes | `ABSORB1_RESULTS.md` |
| rent `7.873 %`, decay (half at 41 beats) | yes | `RENT_CUT1_RESULTS.md` |
| node decay `1.25 h` | yes | `NODES_READ1_RESULTS.md` |
| `kappa`-dependent joining (`r = 1.929`) | yes | `FRAME_JOIN1_RESULTS.md` |
| colour (`0.0037`, `0.00003` against `0.011`) | no (set by uneven turns, not by `e`) | `STEELMAN.md` Layer 2 |

## 4. What the banked results require of a rule

- **K1 self-adjoint.** `rho = 0` to `1e-12`. Needed by antimatter-as-adjoint (R7). A rule whose channel rotates about `n` breaks the identity.
- **K2 channel.** `e` in `(0, 1]`, trace preserving, unital. Needed by every R-row.
- **K3 place independence.** `S = 0`. The theorem's steps 1 and 2 (HELD-CHARGE-1 section 3) need a read width that does not depend on the place within the beat.
- **K4 semigroup.** `gamma = 1`. Needed by the tick walks (R6: whole `parts`, width `k + parts b`) and by `c = d ln Tr / d ln kappa` (R5).
- **K5 mode uniformity.** `Q = 1` and equal width for every mode. Every banked `D(15)`, rent and node number uses one `h` for every mode. This is reported, not gated: a rule with a mode-dependent width that is the same on each sigma-orbit keeps the thirds (A3) and changes the values in the dependence matrix by a factor the run prints.

## 5. The candidate rules

Each is stated as an operation on the walk. Each has a free scale (a coupling or a count of beats). None fixes the banked `h = 0.02` without that scale as input. The run reads the shapes.

**C1 VERTEX: the read is the walk's own vertex summed over a held partner pattern.** Operation. The system's `n`-component sets the sign `s = +-1` of a drive on the partner: every turn angle of the partner is multiplied by `1 + s g` on the coupled axes (DRIFT-1 T1: `q_P(S(lambda) k)`, exactly, `held_reads::beat(true, k)` with `k` scaled; no new walk). The partner is one of the 84 held patterns, equal weights, at its own `k`. After `N` beats the two branches `s = +-1` hold partner states `psi_+`, `psi_-`. The system's coherence is multiplied by `Z(N) = sum_k w_k <psi_+^k | psi_-^k>`; `e = |Z|`, `rho = arg Z`. Staked form: the vertex on all three axes alike (sigma-invariant). Variants: `C1P` persistent partner (not refreshed; `N_r = infinity`); `C1F` fresh partner at every read (`N_r = 1` beat), whose total over `N_tot` beats is the product of per-read `e`; `C1Fs` as `C1F` with the ensemble weights chosen so that the mean of `k . v` is zero. A single-axis vertex is the plant of A3.

What it fixes. To second order in `g`, with `Delta_k = omega(S(+g) k) - omega(S(-g) k) = 6 g k . v(k)` (`v = grad omega / 3`, cells per frame; DRIFT-1 section 2), the phase of branch difference is `N Delta_k`:

- `-ln e(N, g) = 18 g^2 N^2 Var_w(k . v)`, `rho(N, g) = 6 g N Mean_w(k . v)`. (A4; gated.)
- Over the 84 non-edge patterns, `k . v` (author's arithmetic on `drift1_runs/modes_L32.txt.gz`, `PAIR` lines, `v_a` and `k`): mean `-0.151150`, standard deviation `0.666237`, range `[-1.183266, +0.880966]`; period 3 (42 patterns) mean `-0.496636`, sd `0.320873`; period 6 (42) mean `+0.194336`, sd `0.738960`. `k . v` is the same on all three members of every sigma-orbit (spread `0`, as T4 says).
- So `-ln e = 7.98968 g^2 N^2` and `rho = -0.90690 g N`.
- Coupling exponent: 2. This is the form of the baryogenesis reader, `kappa = c y_tau^2 sqrt(n_M/h)` (R5): the strength goes as a coupling squared. It is a convergent form, not a derivation.
- Width law: `C1P` gives `gamma = 2` (the imprint is coherent; the width grows as the square of the exposure). `C1F` gives `gamma = 1` exactly (a product of equal factors). Its width per beat is `7.98968 g^2 N_r`, set by the refresh time `N_r` of the partner (A5).
- Banked scale. `1 - exp(-0.02) = 0.0198013`. `C1F` (`N_r = 1`) reproduces it at `g* = sqrt(0.0198013/7.98968) = 0.049783` (author's arithmetic): the top of the DRIFT-1 strength range. At `g*` the rotation is `rho = -0.0451` rad per read, against the bar `1e-12`.
- Unitarity of the whole: exact. The joint walk of system (x) partner is a product of unitaries (A1 dilation with the partner as `R`).
- Irreversibility: the trace over the partner ensemble. The recurrence time is the first `N` after the fall at which `e(N) >= 0.99` (printed).

**C2 BAND: the read is the partial trace over the unread band, at a change of the walk's own parameter.** Operation. A change of the drive on one axis from `0` to `eps`, over `tau` beats, splits a held pattern between the two bands at its own `k` (T2: `k` conserved). The weight in the band the read does not keep is `R_k(eps, tau)` (`drift.rs::r_k`, DRIFT-1 amendment 1). The read has `1 - e = R_k`. A free mode (beat axis parallel to the read axis) is diagonal in the reader's basis and is left alone: this is the same free set as R3.

What it fixes (banked; `DRIFT1_RESULTS_PART1.md` and `drift1_runs/tb_L32.txt.gz`, `modes_L32.txt.gz`, on branch `omega/drift1` at `fafcfe74`, not on `origin/main` when this was written):

- `R_k(eps) = eps^2 |k_a <u_-|d_a u_+>|^2` to lowest order. Coupling exponent 2 (281 of 300 ratios in `[3.6, 4.4]`; TB-NOT for 19 outside, `3.465` to `4.883`).
- Width law: the read falls with the ramp. `R(tau = 16) <= R(tau = 1)/10` in 900 of 900 cases. From the ramp series `tau = 1, 2, 4, 8, 16`, `gamma = d ln R / d ln tau` is, per pattern (author's arithmetic on `tb_L32.txt.gz`): median `-1.99` (`eps = 0.0125`), `-1.98` (`0.025`), `-1.98` (`0.05`); range `[-2.12, -1.97]`, `[-2.33, -1.95]`, `[-2.98, -1.89]`. So `gamma = -2`: a slower change reads less. The read is the speed of the change, not its size.
- Class law: mean `R` over period-3 patterns over period-6 patterns (150 pairs each, non-edge) is `1.2046`, `1.2014`, `1.1937` at `eps = 0.0125, 0.025, 0.05`; median ratio `1.005`, `1.027`, `1.071` (author's arithmetic on `tb_L32.txt.gz`).
- Mode spread at `eps = 0.05`: largest `1.766714e-2`, median `8.337947e-4`, ratio `21.19`.
- Scale. The banked read width `0.0198013` equals the largest sudden `R` at `eps = 0.05293` (`0.05 sqrt(0.0198013/1.766714e-2)`) and the median `R` at `eps = 0.2437`, beyond the staked linear range. Against the steady-profile leakage at `eps = 0.05`: swing, 64-beat cycle, largest `p_minus = 6.335e-7` (ratio `3.1e4` to the banked width); ratchet, largest `8.925e-5` (ratio `222`) (author's arithmetic on `modes_L32.txt.gz`, `D ... p_minus`).
- Unitarity of the whole: exact (the walk with its drive is unitary; the split is between bands of one state).
- Irreversibility: the trace over the lower band. A time-reversed change returns the weight (TB3: the reflected part retraces, largest angle `2.1e-8` rad).

**C3 RETURN: the read is closure; a pattern is read when it returns.** Operation. A pattern of beat period `P_b` beats (`held_reads::beat_period`) receives one read, of fixed coherence factor `e_0`, per return. Its width per beat is `h_0 / P_b`. Modes that never return are never read.

What it fixes. Class law: `Q = (1/3)/(1/6) = 2` (identity of the definition; gated). On the 32-lattice under beat P, `1,552` of `32,768` modes return (`8, 8, 72, 720, 72, 96, 192, 384` at periods `1, 2, 3, 4, 6, 8, 16, 32`; `MASS_PERIOD1_RESULTS.md`), `4.736 %`; the other `31,216` get no read, so `J_k = 0` and their `F_k` is unshareable. The thirds survive (A3: the returning set is sigma-closed). `D(15)` changes by a factor the run prints. `gamma = 1`, `S = 0` by definition (the read at the return place of the pattern's own held places; reported). Unitarity of the whole: not fixed by the rule; the rule names no register. Irreversibility: not fixed.

**C4 COIN: the read is the walk's own unitary coin, and the dephasing read is its trace over position.** Operation. In `Walk::step` the two movers of each cell are mixed by the coin (R0). Trace the position from the amplitude state: the 2x2 chirality state `rho_chi(t) = sum_x psi(x) psi(x)^dagger` (from `Walk::amplitudes`). Its band coherence is read as the reader's coherence.

What it fixes. The whole is exactly unitary (R0, `tests/walk.rs`): this is the one candidate for which unitarity of the whole is an identity of the engine. The irreversibility is the trace over position (recurrence time beyond the light cone's reach of the 601-cell lattice, `t < 300`). The strength is not a constant per frame. The band coherence of `rho_chi` is `c(t) = (1/2 pi) int m(k) exp(2 i omega(k) t) dk` with `cos omega = a cos k`; its stationary points are `k = 0, pi`, where `omega'' = +-a/sin(theta) = +-2.064742` at `a = 0.9`, so `|c(t)|` has an envelope `t^{-1/2}` (stationary phase) with the oscillation `2 omega(0) = 0.902054` rad per frame. This is not a semigroup: `gamma` has no value; the envelope is a power law, not `exp(-h w)`. (Author's derivation; the run reads it.)

**C0 BANKED (the reference rule).** `E(e, 0; n)` with `e = exp(-h_t)` from the schedule: `(rho, S, gamma, Q) = (0, 0, 1, 1)` by construction. The gates check that the instrument reproduces it.

**What none of them fixes.** The scale. C1 has `g` and `N_r`; C2 has `eps` and `tau`; C3 has `e_0`; C4 has `theta`. The banked `h = 0.02` is an input for every rule. The run reports which shapes the banked results require and which rule has them. It does not claim to derive `h = 0.02`.

## 6. Part A: theorems of the read channel (each gated numerically before any read)

**A1 (Kraus and dilation).** `E(e, 0; n)` equals the Kraus sum of section 2; the dilation `U` of section 2 is unitary on 2 qubits and its reduced action is `E(e, 0; n)`; `rho` of the dilation is `0` when `V` is real. Proof: write `f` in Paulis; `K0` and `K1` give `e` on the two axes perpendicular to `n`; `U` imprints the `n`-eigenvalue on `R` and the reduced coherence is the overlap of the two reader states, `<0|V|0> = cos(beta/2) = e`.

**A2 (a vertex read with a polarized partner rotates).** For a partner in a pure `sigma_n` eigenstate mixture with polarization `m`, and a vertex `exp(-i (theta/2) sigma_n (x) sigma_z^P)`, the coherence factor is `cos(theta) + i m sin(theta)`: `e = sqrt(cos^2 theta + m^2 sin^2 theta)`, `rho = arctan(m tan theta)`. At `m = 0`, `rho = 0` and `e = |cos theta|`. A rule with `m != 0` is not self-adjoint and breaks R7 (K1).

**A3 (sigma-covariance).** If the width of the read on mode `k` is a function of the sigma-orbit invariants of `k` (`omega`, `|v|`, `k . v`, `Phi_k`, the beat period) then `D_k(p) = cum_k(p) J_k` with `J_k` equal on each orbit `{k, sigma k, sigma^2 k}`, and each orbit read together at a word leaves exactly `1/3` and `2/3`. If the width depends on one axis (a vertex on axis `a` alone), the shares move by `+z, -2z, +z` (DIAL-2: `z = 0.001764` at strength `0.05`, `DIAL2_RESULTS.md`). Proof: HELD-CHARGE-1 section 3 per mode, then the orbit sum of `cum_k(5)` is `Phi_k` by T4.

**A4 (the vertex law).** For the ensemble and vertex of C1P, `-ln e(N, g) = (6 g N)^2 Var_w(k . v) / 2 + O(g^4 N^4) + a(g)` and `rho = 6 g N Mean_w(k . v) + O(g^3)`. `a(g)` is the band-tilt term, bounded by the sudden-switch weight times `0.1` after a 16-beat ramp (TB2). Proof: `omega(S(g) k) = omega(k) + g k . grad omega + O(g^2)`; the characteristic function of the phase `N Delta_k`.

**A5 (refresh).** For `C1F` with refresh interval `N_r`, the width per beat is `7.98968 g^2 N_r` in the second-order form: `-ln e_total = (N_tot / N_r) 18 g^2 N_r^2 Var`. So `gamma = 1` in `N_tot` and `gamma = 2` in `N_r`.

**A6 (band-trace identity).** `R_k(eps) = eps^2 |k_a <u_-|d_a u_+>|^2` to lowest order (DRIFT-1 amendment 1, gate G-TB).

**A7 (coin envelope).** Under C4, the band coherence of `rho_chi(t)` has envelope proportional to `t^{-1/2}` with exponent `-1/2` from the two stationary points of `omega(k)`, `omega''(0) = a/sin(theta)`, in the range `t < 300` before the lattice's light cone ends.

## 7. Part B2: values the instrument reprints (derived from banked output)

| quantity | value | source |
|---|---|---|
| `Mean_w(k . v)`, `sd`, over 84 | `-0.151150`, `0.666237` | author's arithmetic on `modes_L32.txt.gz` |
| `18 Var(k . v)` | `7.98968` | same |
| `6 Mean(k . v)` | `-0.906900` | same |
| `g*` (C1F, `N_r = 1`, to `1 - e = 0.0198013`) | `0.049783` | same |
| C2 `gamma` per pattern, median | `-1.99, -1.98, -1.98` | `tb_L32.txt.gz` |
| C2 `Q` (mean ratio) | `1.2046, 1.2014, 1.1937` | `tb_L32.txt.gz` |
| C2 spread max/median at `eps = 0.05` | `21.19` | `DRIFT1_RESULTS_PART1.md` |
| C3 `Q`, fraction returning (integer 32-lattice, beat P) | `2`, `0.047363` | `MASS_PERIOD1_RESULTS.md` |
| C4 `omega(0)`, `omega''(0)` at `a = 0.9` | `0.451027`, `2.064742` | `walk.rs`, author's arithmetic |

## 8. Part C: blind predictions

Staked point: `g = 0.002` and `0.004`; ramp-on 16 beats; `N` in `{2, 4, 6, 8}`; partner ensemble the 84 non-edge held patterns, equal weights. None was computed at this point. The windows come from A4 and the banked values above.

| | prediction | arithmetic |
|---|---|---|
| P1 | C1P: `-ln e(N = 4, g = 0.002)` lies in `[4.6e-4, 5.6e-4]` | A4: `7.98968 x (0.002)^2 x 16 = 5.113e-4`; the band-tilt term after a 16-beat ramp is at most `0.1 x 9 x 1.767e-2 x (0.002/0.05)^2 = 2.5e-5` (9 for three axes in phase, `0.1` from TB2), which is `5 %`; the window is `+-10 %` |
| P2 | C1P: `-ln e(8)/-ln e(4)` at `g = 0.002` lies in `[3.8, 4.1]`; so does `-ln e(4)/-ln e(2)` | `(4 x 5.113e-4 + 2.5e-5)/(5.113e-4 + 2.5e-5) = 3.87` at the largest tilt; `4` with none |
| P3 | C1P: `-ln e(N = 6, g = 0.004) / -ln e(N = 6, g = 0.002)` lies in `[3.8, 4.1]` | coupling exponent 2; the tilt scales as `g^2` too |
| P4 | C1P: `rho(N = 4, g = 0.002)` lies in `[-8.0e-3, -6.5e-3]` rad | `-0.90690 x 0.002 x 4 = -7.255e-3`, `+-10 %` |
| P5 | C1P: `S` at `N = 6` is above `1e-9` and below `0.03` | the place enters through the partner's state at the window's start; the window is a whole number of partner periods (3 and 6) so the leading phase is place independent; the tilt term (at most `2.5e-5`) is not; `2.5e-5 / (7.98968 x 4e-6 x 36 = 1.15e-3) = 2.2 %` |
| P6 | C1F: `gamma = 1` to `1e-9` in `N_tot` (product of equal factors, identity); `Q = 1` to `1e-12` (the partner set is the same for every system mode) | A5 |
| P7 | C1Fs (weights solving `Mean_w(k . v) = 0`): `rho < 1e-12`; `S` as P5; so C1Fs meets K1, K4, K5 and fails K3 by `S > 1e-9` | A2, A4 |
| P8 | C2: `gamma` per pattern between `-3.0` and `-1.8` at all three `eps`; `Q` (mean ratio) between `1.15` and `1.25`; `S` (switch at place `p` of the beat instead of the beat's edge) above `1e-3` for at least one pattern | banked ramp series and class split; the place of the switch is new; `R_k` is a weight on a band tilt which depends on the sub-step at which the drive is applied |
| P9 | C3: `Q = 2` to `1e-12`; fraction of returning modes on the integer 32-lattice `= 0.047363` to `1e-6`; on the half-offset 16-lattice (4,096 modes) the returning fraction is reported (no prior value) | `1552/32768` |
| P10 | C4: `A(t) = (max - min of Re rho_chi,01 over frames [t, 2t)) / 2`, taking the larger of the real and imaginary parts; `A(128)/A(32)` lies in `[0.42, 0.58]` and `A(128)/A(64)` in `[0.62, 0.80]` | envelope ratios `sqrt(32/128) = 0.5` and `sqrt(64/128) = 0.707`; at `t = 32` the envelope falls by `0.9` across one oscillation period `2 pi/0.902 = 6.97` frames, so the window max reads `0.9` to `1` of the envelope at its start; `0.5 +- 0.08` and `0.71 +- 0.09` |
| P11 | The banked rule C0 gives `(rho, S, gamma, Q) = (0, 0, 1, 1)` to `(1e-15, 1e-12, 1e-9, 1e-12)` | by construction (gate) |
| P12 | Mode-dependent strength that is sigma-invariant (`s_k = 1`, `1/P_k`, `|v_k|`) leaves each orbit's thirds at `1/3`, `2/3` to the HELD-CHARGE-1 `bar`; an axis-dependent strength (`s_k = 1 + 0.5 k_1^2` as plant) moves the shares by at least `1e-3` | A3; DIAL-2 pattern `+z, -2z, +z` |

## 9. Branches (each line reads one quantity; exactly one branch fires per line)

- **Line W1 (C1P width).** W1-QUAD: P2 holds. W1-SEMI: both ratios in `[1.9, 2.1]` (the partner refreshes itself). W1-OTHER: any other; the ratios are printed and open READ-2.
- **Line W2 (C1P size).** W2-MET: P1, P3 and P4 hold. W2-OFF: any fails; the three ratios to the arithmetic are printed.
- **Line S1 (C1P place).** S1-SMALL: P5 holds. S1-ZERO: `S <= 1e-9`. S1-LARGE: `S >= 0.03`.
- **Line F (C1F and C1Fs).** F-MET: P6 and P7 hold. F-OFF: either fails; the failing number is printed.
- **Line B (C2).** B-MET: P8 holds in all three parts. B-OFF: any part fails; the part is printed.
- **Line R (C3).** R-MET: P9 holds. R-OFF: otherwise.
- **Line K (C4).** K-ROOT: P10 holds. K-EXP: the envelope falls faster than `t^{-0.7}` (`A(128)/A(32) < 0.25`). K-FLAT: it falls slower than `t^{-0.3}` (`A(128)/A(32) > 0.75`). K-OTHER: otherwise.
- **Line SIG (sigma-covariance).** SIG-MET: P12. SIG-OFF: otherwise.
- **Line DEC (the decision).** Each candidate X is scored against K1 to K5 using its measured `(rho, S, gamma, Q)` with the bars `|rho| <= 1e-12`, `S <= 1e-9`, `|gamma - 1| <= 0.01`, `|Q - 1| <= 0.01`. DEC-NONE: no candidate meets all four (the prediction: C1P fails `rho` and `gamma`; C1F fails `rho`; C1Fs fails `S`; C2 fails `gamma`, `Q`; C3 fails `Q`; C4 is scored as failing K4 unless it is K-EXP, because a power-law envelope is not a semigroup). DEC-ONE(X): exactly one candidate meets all four; X is named. DEC-SEVERAL: two or more meet; they are listed and the run's table of dependence (section 14) separates them. DEC-NONE is the branch for "none of the listed rules".
- **Line DIL (unitarity of the whole).** DIL-MET: A1's dilation, for `e = exp(-0.02)`, `0.5` and `exp(-2)` (`2.0` is the banked total width), is unitary to `5e-15` and reduces to `E` to `5e-15`; C1's joint walk of system and one partner is unitary to `1e-12`. DIL-OFF: otherwise (an instrument fault; nothing is read).
- **B0.** Any gate red, or any plant not convicted by its named check: instrument fault. Nothing is read.
- **A structure not listed.** An outcome that fits no line, or a table feature the lines do not name (for example a rule whose `rho` depends on place, or a mode-dependent width that is not sigma-invariant yet keeps the thirds), is recorded in the table, gets no label, and opens READ-2.

**Run order.** (1) Gates. (2) Part B2 table. (3) The four numbers for C0, then C1P, C1F, C1Fs. (4) C2 (the place of the switch), C3, C4. (5) Lines W1, W2, S1, F, B, R, K, SIG, DIL, then DEC. (6) Plants, each its own run after (1) to (5).

## 10. Instrument (Rust in the engine crates; Node `.mjs` and bash for harnesses)

**New in `holon-closure/src/read.rs`** (added to `lib.rs`):

- `Read { e, rho, n }`, `channel(&Read) -> M3`, `kraus_apply(e, n, f)`, `dilate(e, n) -> M4c`, `reduce(&M4c) -> M3` (own complex 4x4 arithmetic; no dependency).
- `imprint_z(k, g, axes, n_beats, ramp_beats, place) -> C`: the overlap `<psi_+|psi_->` of the partner's two branches over a window of `n_beats` beats ending at `place`, from `held_reads::beat_from` with `k` scaled by `1 +- g` on `axes` (T1; `drift::scaled` when `omega/drift1` merges, `held_reads` alone before).
- `ensemble_z(partners, w, ..., n_refresh) -> (e, rho)`.
- `weights_zero_mean(partners) -> Vec<f64>` for C1Fs (least-norm change of equal weights that makes `Mean_w(k . v) = 0`).
- `band_read(k, a, eps, tau, place) -> f64`: `R_k` for a switch at `place` of the beat (calls `drift::r_k`; place argument new).
- `return_width(m32) -> f64 = 1 / beat_period(m32)`; `returning_fraction(lat)`.
- `coin_chirality(t) -> (rho_chi, A(t))` from `walk::Walk::amplitudes` over `t < 300`.
- `Plant` enum (as `held_charge::Plant`) for the faults of section 12.

**Changed.** `held_charge::p_modes` gains a sibling `p_modes_strength(ks, places, t_n, d, n, threads, s: &dyn Fn(usize, f64) -> f64)` where `s(mode, place)` multiplies `h_t`. The default `s = 1` reproduces `p_modes` bit for bit (gate G-R4). No staked file changes. `holon-baryo/src/walk.rs` is pinned by a declaration and stays byte-identical.

**New example** `engine/crates/holon-closure/examples/read1.rs`: gates, B2 reprint, the four numbers per rule, branches, plants. **New harness** `tools/read1_inventory.mjs` (G-INV).

**Dependency to settle before the freeze.** `drift.rs` (`beat_driven`, `r_k`, `scaled`) lives on branch `omega/drift1` (`d1697036`), not on `origin/main`. C1 does not need it (T1 is gated against `held_reads::beat`). C2 needs `r_k`; it can be restated in `read.rs` from the exact beat product if the merge does not land first.

## 11. Gates (any red: branch B0, nothing is read)

- **G-INV.** `tools/read1_inventory.mjs` greps the engine crates for the read-operator signatures (`read_matrix`, `read_vec`, `fn rop`, `exp(-h`, `(1.0 - 0.5 * h)`, `kappa * h` and the coin lines of `walk.rs`) and asserts that the set of files equals the table of section 3. Any new site turns it red.
- **G-K (A1 Kraus).** For `e` in `{exp(-0.02), exp(-0.005859), 0.5, exp(-2)}` and `n` in `{chi_axis, (1,1,1)/sqrt3, e_1}`: the Kraus action on the Bloch vector equals `held_reads::read_matrix(n, e)` entrywise to `5e-15`. Derivation: each entry is at most 8 multiply-adds, `8 x 1.1e-16 = 9e-16`; the bar is five times that.
- **G-D (A1 dilation).** `U†U - 1` below `5e-15` and the reduced map equals `E` to `5e-15` for the same `e`. Derivation: a 4x4 complex product is 16 multiply-adds per entry, `1.8e-15`; the bar is about three times.
- **G-SA.** The banked read matrix is symmetric to `1e-15` (`FRAME_DERIVE1_RESULTS.md` A1: read `0` and `1.1e-19`).
- **G-R3 (Cayley against exp).** For `h` in `{0.005859, 0.02}`: `(exp(-h) - e_Cayley)/exp(-h) / (h^3/12)` lies in `[0.9994, 1.0006]`. Derivation: the next term is `0.15 h^2 = 6e-5` of the leading one at `h = 0.02`; the bar is ten times.
- **G-R4 (reference reproduction).** The instrument with `s = 1` reproduces HELD-READS-1 G1 (`F(5) = 0.333334`, `F(10) = 0.666666` to `2e-6`) and ABSORB-1 A0 (`D(15) = -8.818109e-2`, shares `0.333129`, `0.666519`) to the printed digits.
- **G-T1.** The partner's scaled beat equals `q_P(S_a k)` to `1e-15` (DRIFT-1 G-T1) for the 84 patterns, `g` in `{0.002, 0.004}`, three axes.
- **G-B2.** The instrument's `Mean`, `sd`, `Var`, `18 Var`, `g*`, the C2 `gamma` and `Q`, the C3 fraction and `omega''(0)` equal section 7 to `1e-6` relative (the printed digits of the banked output).
- **G-A4.** The exact `e(N, g)` from the product of `N` beat matrices equals A4's closed form within the printed next-order term `(6 g N)^4 |c_4| / 24 + a(g)` (`c_4` the fourth cumulant of `k . v`) at `g = 0.002`, `N` in `{2, 4, 6, 8}`. Derivation: the rounding is `N x 15 x 8 x 1.1e-16 = 1.1e-13` at `N = 8`; the bar is `1e-12` before the truncation term.
- **G-A3.** With `s_k` in `{1, 1/P_k, |v_k|}` each of the 36 orbits read at the words 5 and 10 gives `1/3` and `2/3` to HELD-CHARGE-1's `bar` (`10 rem`, `HELD_CHARGE1_STAKE.md` section 8, G-THM).
- **G-W (window).** For a window of `N` beats that is a multiple of the partner's period, the leading phase `N Delta_k` is the same at every place to `1e-12` (P5's premise).
- **G-RAMP.** The 16-beat ramp-on leaves the band tilt `a(g)` at most `0.1` of the sudden weight (TB2) for every partner; printed.
- **G-COIN.** `Walk` at `a = 0.9`: the norm is `1 +- 1e-12` at `t = 255`; `<x^2>/t^2` at `t = 255` is within `2 %` of `0.564110` (the bar of `tests/walk.rs`, `the_spread_is_konnos`); the light cone holds.
- **G-SIGMA.** `k . v`, the beat period and `omega` are equal on each sigma-orbit to `1e-12`.

## 12. Plants (each deliberate fault must turn the named check red)

| plant | fault | check that convicts it | why it is caught |
|---|---|---|---|
| 1 | the Kraus `K1` taken as `sqrt((1 + e)/2) sigma_n` | G-K | the action differs from `read_matrix` by `O(1)` |
| 2 | the dilation's `V` rotated by `beta = arccos e` instead of `2 arccos e` | G-D | the reduced coherence is `sqrt((1 + e)/2)`, not `e` |
| 3 | the dilation with a complex `V` (a phase) | G-D | the reduced map has `rho != 0`; it differs from the symmetric `E` by `O(1)` |
| 4 | the Cayley width written `(1 - h)/(1 + h)` | G-R3 | `e` then differs from `exp(-h)` at order `h^2`, not `h^3`; the ratio to `h^3/12` is far outside `[0.9994, 1.0006]` |
| 5 | the strength scaled on mode index (`s_k = 1 + k_index/4096`) while labelled sigma-invariant | G-A3 | the orbit weights part; thirds move by more than the bar |
| 6 | a single-axis vertex labelled isotropic | G-T1 and G-SIGMA | the scaled beat is not `q_P(S k)` for the isotropic `S`; `k . v` is not orbit invariant |
| 7 | the vertex scaled as `(1 + g)^2` | G-T1 | the beat differs from `q_P(S k)` |
| 8 | the partner's two branches given the same `g` (no sign) | G-A4 | `Delta = 0`; `-ln e = 0` against `5.1e-4` |
| 9 | window of 4 beats where 6 is staked, place dependence labelled gated | G-W | the leading phase differs between places by `O(Delta)` |
| 10 | the ramp-on made 2 beats and labelled 16 | G-RAMP | `a(g)` is above `0.1` of the sudden weight |
| 11 | `rho` reported from `Re Z` instead of `arg Z` | G-A4 | `rho` is `0` against `-7.255e-3` |
| 12 | edge patterns left in the ensemble | G-B2 | `Mean`, `sd` differ from section 7 |
| 13 | C3's width `P_b` used for the frame period | G-B2 | `Q` and the returning fraction differ (`1,552` becomes the frame census) |
| 14 | the coin read after the shift instead of before | G-COIN | the chirality state differs by the coin conjugation; `A(t)` differs at `t = 32` |
| 15 | the banked read replaced by the Cayley form but gated as exp | G-R4 | `D(15)` and the shares move off A0 in the 7th digit |
| 16 | `p_modes_strength` default `s = 1.0000001` | G-R4 | `D(15)` differs from A0 in the 7th digit; bit-for-bit comparison fails |
| 17 | inventory file removed from the table | G-INV | the grep finds a site the table lacks |
| 18 | C2's switch applied at the beat edge while labelled place `p` | P8's `S` and G-RAMP | `S = 0` for every pattern against above `1e-3` for at least one |

## 13. What is NOT claimed

- A derivation of `h = 0.02`, `kappa = 0.0358` or any banked scale. Each rule has a free scale; the banked scale is an input.
- That nature's reader is one of the listed rules. DEC-NONE is a recorded outcome, and the candidates are the ones the engine can compute.
- That a vertex, a band trace, a return or a coin is a bench device. All are operations on the engine's walk.
- That the banked flavour carrier and the spinor are one object. They are two (DRIFT-1 C-F). C1 to C4 are read on both, with the spinor's own Bloch vector (R3) for the free-set check and the flavour vector (R1) for the shares.
- Any claim for the engine's walk about a thermal bath or a real reader of the standard model. The `kappa ~ y^2` shape of R5 is named as a convergent form, not used as a premise.
- A sudden turn-on as a physical switch: `R_k` is the walk's own band split (R9), not a read until a rule says so.

## 14. Values this run prints

- The inventory (section 3) with the file list G-INV found.
- The dependence matrix with, for each rule, which banked results are unchanged and the factor on each that changes (`D(15)` of ABSORB-1 A0, the rent `7.873 %`, node `1.25 h`, `r = 1.929`).
- `(rho, S, gamma, Q)` for C0, C1P, C1F, C1Fs, C2, C3 and, for C4, the envelope exponent.
- For each rule: its register, its recurrence number (the first `N` after the fall at which `e(N) >= 0.99`; for C4 the frame at which `A(t)` first returns above half its value at `t = 32`), and the unitarity check of the whole.
- `g*` per rule at which `1 - e = 0.0198013` and the rotation `rho` there.
- The `returning fraction` of the half-offset 16-lattice under beat P.

## 15. Open choices for the research lead before the freeze

1. **Partner set.** The stake takes the 84 non-edge held patterns with equal weights, because they are the banked held set. "Occupation" of the partner is then one number per pattern. A weighting by the patterns' own charges `C_k` (HELD-CHARGE-1) is a second reading; it changes `Var` and `Mean`, so it changes P1 to P4 and the section 7 values.
2. **Which axes the vertex couples.** The stake takes all three alike (sigma-invariant). The single-axis form is a plant of A3, not a candidate.
3. **Coin order.** `Walk::step` applies the coin, then the shift; its header says travel then read. The two are the same walk with the frame boundary moved by a conjugation by the coin. The chirality state `rho_chi` differs by that conjugation, so P10's `A(t)` is read in the code's order and plant 14 is the other order. Confirm which order the public page means before the freeze.
4. **`drift.rs` dependency.** C2 uses `r_k` from `omega/drift1`. Confirm the merge order or restate it in `read.rs`.
5. **P8's place of the switch.** DRIFT-1's time boundary is at a beat edge. The stake adds the place; the arithmetic for `S` is a bound, not a value.
6. **Scope of the baryogenesis row.** R5 sits on the flavour density matrix, not on the walk's beat. The stake reads the shapes there only through C1's `g^2` form.
