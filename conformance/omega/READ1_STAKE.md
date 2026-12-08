# READ-1 stake: which rule, traced, yields the banked read

Frozen 2026-12-04, committed alone before any code. Drafted, reviewed once by a fresh reviewer, and every finding applied in one pass (the table at the end lists each finding and where it landed). The draft, its two addenda and the review are in `read1_prefreeze/`.

Values marked (arith) are the author's arithmetic on banked output files (DRIFT-1 `modes_L32.txt.gz`, `tb_L32.txt.gz`, on branch `omega/drift1`, `fafcfe74`, `d1697036`; not on `origin/main`) or on stated formulas. They are Part A: the instrument re-derives each and a gate compares. They are not predictions.

**Scope.** A model computation on the engine's walk. It says nothing about any sample of material.

**Disclosure of the review's contact with staked points.** The reviewer's scratch checks touched C4 at `a = 0.9` and C1Fs at `g = 0.002`, `N = 4` and `6`. Those points are seen. They are not staked; the run may print them as unstaked reference. The staked points of this stake are: C4 at `a = 0.8` and `a = 0.6`; C1Fs and C1Fz at `g = 0.003` and `g = 0.007`, `N` in `{3, 5}`; the matched scale of each C1 rule (solved, not chosen). The reviewer's off-point values at `a = 0.7`, `0.5` and at `g = 0.003`, `N = 5` (C1Fs `rho = 1.04e-5` in the reviewer's convention) are known to the author; where a staked point coincides in `g` with an off-point of the review, the quantity that the review gave is Part A, and the prediction rests on a quantity the review did not compute (the tilt, the place law, the envelope at `a = 0.8, 0.6`). The author's own Part A arithmetic uses `g = 0.01`, `0.02` and `N = 2, 4, 8` (section 7); those are not staked either. The engine's own coin `COIN_A = 0.9` (R0) is an inventory fact, not a staked C4 point.

## 1. The question

Which rule, traced, yields the engine's banked read operator `E` within the bar on `(rho, S, gamma, Q, R6)`?

Sub-questions that stay: (i) where does a read appear in the engine, what is its operator, is it unitary on the state it acts on, and which banked results depend on its strength (section 3); (ii) is the walk plus what reads it unitary (A1, gate G-D); (iii) what makes a read irreversible (the register that is traced, section 5, printed per rule).

## 2. Definitions

**The read channel.** On a Bloch vector `f` along a unit axis `n`:

`E(e, rho; n) = R_n(rho) [ e I + (1 - e) n n^T ]`.

`e` in `(0, 1]` is the coherence factor of one read; `rho` a rotation about `n` the read adds; `h = -ln e` the width; a history of reads has total width `H = sum h`. Banked: `rho = 0`, `e = exp(-h)`, `h = 0.02` (`HREAD`, `held_reads.rs:721`); schedule `h_t = (2/T)(1.5 - t/T)`, `delta_t = (2/T)(1 + t/T)`, `T` in `{256, 512, 1024}` (HELD-CHARGE-1, DIAL, ABSORB-1), so `sum h_t = 2 + 1/T` and `sum delta_t = 3 - 1/T` (arithmetic of the schedule). Kernel Cayley: `e = (1 - h/2)/(1 + h/2) = exp(-h)(1 - h^3/12 + O(h^5))` (`ln((1+h/2)/(1-h/2)) = h + h^3/12 + h^5/80`).

**Kraus form (A1).** For `rho = 0`: `K0 = sqrt((1 + e)/2) I`, `K1 = sqrt((1 - e)/2) sigma_n`. `E` is positive, trace preserving, unital, self-adjoint, not unitary (singular values `(1, e, e)`).

**Dilation (A1).** Add one reader qubit `R` in `|0>`. `U = P_{+n} (x) 1 + P_{-n} (x) V`, `V` a real rotation of `R` by `beta = 2 arccos e`. Tracing `R` gives `E(e, 0; n)`. This is Stinespring and holds for every `e`: it tests linear algebra, not the engine. The non-tautological content of "the whole stays unitary" is which register a rule traces (section 5).

**The five numbers of a rule X**, each on the stated set, as a function of the beat count `N` of exposure:

- `rho`: rotation per read, `rho = arg Z`. Banked `0`.
- `S`: place law. `S = max over places p in 1..14 of | ln e(p) / ln e(0) - 1 |`, with `e(p)` the factor when the read is applied at place `p` of the beat and `e(0)` at the beat edge. Banked `0` (hypothesis of the HELD-CHARGE-1 theorem).
- `gamma`: width exponent in the exposure `N_eff` (beats of branch phase, ramp counted, section 5 C1): `gamma = d ln(-ln e) / d ln N_eff`, fitted between the staked `N` values. Banked `1` (semigroup: `e(w1 + w2) = e(w1) e(w2)`).
- `Q`: mean per-beat width of the period-3 patterns over the mean of the period-6 patterns, per `eps` where the rule has an `eps`. The statistic is the mean ratio (the median is printed beside it). Banked `1`.
- `R6`: `Rec6 / Rec6_sg`, with `Rec6 = max over N in {0, 1, 2} of |e(N + 6) - e(N)|` and `Rec6_sg = max over N in {0,1,2} of e(N)(1 - e(1)^6)`, `e(1)` the rule's own one-beat factor. A semigroup has `R6 = 1` exactly (`e(N+6) = e(N) e(1)^6`). A rule whose `e` recurs at 6 beats has `R6 = 0`. A monotone, non-semigroup `e` has `R6` away from 1 without recurring (review C5-9). `Rec6` itself is printed beside it.

An undefined entry (no window, no reads, no partner, `e = 1` at every `N`) scores FAIL. A rule must produce `1 - e = 0.0198013` at some scale to be scored at all.

### 2.1 Resolution of the instrument and the bars

The bar on each number is set by two requirements: it is above what the instrument can resolve (so an honest run is not turned by rounding), and below the smallest separation of any candidate from the banked value that the stake already knows (so a rule that is not `E` cannot pass by tolerance). A gate (G-BAR) checks both inequalities on the printed values before any rule is scored; if a candidate's value on a number lies between the floor and the bar's lower bound the candidate is declared INDISTINGUISHABLE from banked on that number in advance and the number is not used to separate it.

Rounding model: a double has `1.1e-16` per operation. One beat is 15 sub-steps of quaternion products, about 8 flops each; the weighted mean over 84 partners adds terms of the same order (the error of a mean of 84 terms of equal weight is of the order of one term, review C5-10). Per read, `15 x 8 x 1.1e-16 = 1.3e-14`; over `N_eff <= 17.5` beats, `2.3e-13`.

| number | resolution floor (derivation) | values of candidates and banked (Part A, matched scale `g_m` in `[0.0345, 0.0405]` where a scale is needed) | smallest known separation from banked, `s_min` | bar | position: floor x ... bar ... s_min |
|---|---|---|---|---|---|
| `rho` | `2.3e-13` from the rounding model; rounded up to `1e-12` | banked `0` (the exact `E`: `1.1e-19`, FRAME-DERIVE-1); C3 `0` by definition; C1F `-0.031` to `-0.037` (arith); C1P `-0.03` to `-0.09`; C1Fs `1.3e-4` to `2.1e-4` at `g_m` (arith, section 7); C1Fz `0` by construction to the weight solver's `1e-12`; C5b `+-N pi/6` scale | `1.27e-4` (C1Fs, `g = 0.0345`) | `1e-9` | `1e-12` x `10^3` = bar; bar x `1.3e5` = `s_min` |
| `S` | relative error of `-ln e` is `delta e / (-ln e)` with `delta e = 3e-14`: at the smallest staked width `7.2e-5` it is `4e-10`; floor `1e-9` | banked `0`; C3 `0` by definition; C1 phase part exactly place independent (the eigenphase difference is a conjugation invariant, so the phase part has `S = 0` to the floor); C1 tilt part place dependent (PC-2 predicts `S >= 1e-3`); C2 above `1e-3` for at least one pattern (PC-4, a bound) | `1e-3` (the predicted lower bound of PC-2; if the run finds `S` below `1e-3` that number becomes `s_min`) | `1e-6` | `1e-9` x `10^3` = bar; bar x `10^3` = `s_min` |
| `gamma` | slope of `ln(-ln e)` between two `N_eff` has error `delta(-ln e)/(-ln e)` over `ln(N_eff ratio)`: `3e-14 / 7e-5 / 0.15 = 3e-9`; floor `1e-8` at the smallest staked width, `1e-10` at the matched scale | banked `1`; C1F and C1Fs and C1Fz `1` (identity, product of equal factors); C3 `1`; C1P `2.005` (g = 0.003) and `2.029` (g = 0.007) (arith, N_eff 11.5 to 13.5); C2 `-2` (banked, in its instrument scale, not N); C5b undefined | `1.005` (C1P) | `1e-6` | floor x `10^2` = bar; bar x `10^6` = `s_min` |
| `Q` | mean over modes of a ratio of widths: `1e-12` | banked `1`; C1 family `1` (the partner ensemble does not depend on the system mode: identity); C3 `2` (identity); C2 `1.2046, 1.2014, 1.1937` at `eps = 0.0125, 0.025, 0.05` (arith; mean ratio over 100 patterns); C5b the printed value | `0.1937` (C2 at `eps = 0.05`) | `1e-6` | `1e-12` x `10^6` = bar; bar x `1.9e5` = `s_min` |
| `R6` | `Rec6` and `Rec6_sg` are both differences of `e` values with error `2.3e-13`; the ratio is resolved to `1e-11` for `Rec6_sg >= 0.02` (semigroup at `-ln e(1) = 0.02`: `Rec6_sg = 0.113`, section 2 text); floor `1e-10` | banked and C1F, C1Fs, C1Fz, C3: `1` (semigroup identity); C1P: `((N_eff + 6)^2 - N_eff^2)/6 = 2 N_eff + 6`, so at least `6` (no ramp, `N = 0`) and `23` with the ramp (arith); C5b `0` (exact recurrence) | `5` (C1P at `N = 0`, no ramp) | `1e-6` | `1e-10` x `10^4` = bar; bar x `5e6` = `s_min` |

How to read the table. A rule passes a number if its value is within the bar of the banked value. The instrument's `bar` sits `10^2` to `10^4` above the floor and `10^3` to `10^6` below the smallest separation, so an honest run resolves every known candidate from banked on every number. The two numbers on which candidates are not separated by the floor are `S` for the C1 phase part (zero by identity) and `gamma`, `R6` among the semigroup rules `{banked, C1F, C1Fs, C1Fz, C3}`: those rules are identical on `gamma` and `R6` to `1e-10`, and that is stated in advance. They are separated by `rho` (C1F from the rest), by `S` and `rho` (C1Fs, C1Fz) and by `Q` (C3). The pair that is indistinguishable on `gamma`, `R6` and `Q` is `{C1F, C1Fs, C1Fz}`: they differ only on `rho` (`-0.034`, `1.6e-4`, `0`: resolvable) and on `S` through the weight set. If two of them pass all five, the branch is INDISTINGUISHABLE and the named further read is `rho` at the matched scale and the dose line.

The **effect bar** is a second, separate number that the dose line uses (section 11, DEC-DOSE): it is the shift of a banked result that a near miss produces, read against the banked result's own tolerance. It is not used by DEC-RULE. Calibration CAL-1 (section 12) measures, on the banked `E` with planted `rho` and planted place law, the sensitivities `sigma_rho = dF/drho` and `sigma_S = dF/dS` of the thirds `F(5)`, `F(10)`; the effect thresholds are `B3 / sigma` with `B3 = max(2e-6, 10 rem)` (HELD-CHARGE-1 section 8). The effect thresholds are printed before any rule is scored. For orientation only: DIAL-2 gives a single-axis strength change of `0.05` moving the shares by `0.001764` (`DIAL2_RESULTS.md`, shares move by `+z, -2z, +z`), `z/0.05 = 0.0353` per unit of relative axis strength.

**Regime of every banked number.** Lattice 32 unless stated; `delta = 0.02`, `h = 0.02` in RENT-CUT-1 and HELD-READS-1 G10; the schedule above with `T = 256, 512, 1024` in HELD-CHARGE-1, DIAL and ABSORB-1. A constant stated without its regime is not used.

## 3. Part B: the inventory (recorded whatever the branches say)

**Finding printed first (reviewer's wording).** Inside `Walk::step`, `Walk3` and the kernel walks, the only non-identity operation on amplitudes is the coin. `E` is applied to a carried flavour vector (R1, R2), a density matrix (R5), or a spinor Bloch vector held outside the walk loops (R3, `held_reads.rs:434`). The statement "the whole stays unitary" is therefore a theorem about the dilation (A1), not a property any banked run computed.

Operations on amplitudes that are not reads and are listed so the grep does not count them: `Walk::step` calls `self.reset()` when `self.full()` (`walk.rs:92-94`), a non-unitary operation on the amplitudes that re-prepares the state at `t >= 300`; it traces nothing and reads nothing. `50_exact.wat:30` has the unnormalised map `r' = r + l, l' = r - l` (the exact-arithmetic walk; unnormalised, scale factor `sqrt 2` per frame). `closure.rs::LedgerRow::read`, `Ledger::read` are accessors of a stored value. The DRIFT-1 time boundary (`drift.rs::r_k`) is a unitary two-band split.

| id | file and line | operator | unitary on the state it acts on? | strength parameter and banked values | what depends on it |
|---|---|---|---|---|---|
| R0 | `holon-closure/src/walk.rs:23` (`COIN_A = 0.9`), `Walk::step` (coin, then shift; reset `walk.rs:92-94`, non-read); WASM copy `engine/kernel/src/10_walk.wat:63-88` ("read then travel"); `engine/kernel/src/50_exact.wat:29-33` (`exact_step`) | the coin `[[a, b], [b, -a]]` on the two movers, `a = cos(theta)`, `b = sin(theta)` | yes (`tests/walk.rs`, `the_walk_is_unitary_and_never_outruns_light`); `50_exact.wat` unnormalised | `COIN_A = 0.9`, `theta = 0.451027`, `b = 0.435890` | Konno spread `<x^2>/t^2 -> 1 - sqrt(1 - a^2) = 0.564110`; the Dirac walk; code order is coin then shift, as is the kernel (`10_walk.wat:63`); only the `walk.rs` header says travel then read |
| R1 | `holon-closure/src/held_reads.rs:873` `read_matrix`; `:1069` `read_vec`; `:885-886` `beat_matrix` (`e = (-h).exp()`); `:1516`, `:1567`, `:2428` | `E(e, 0; n)` on the flavour Bloch vector, `e = exp(-h_t)` | no: `(1, e, e)`. The flavour vector is not part of the spinor beat (DRIFT-1 C-F, gate G-FL) | `h_t` schedule; read axis `chi_axis() = (sin 60 deg, 0, cos 60 deg)` (view C) or `(1,1,1)/sqrt3` (view D) | thirds `F(p) = cum_k(p)/Phi_k` independent of `e` (HELD-CHARGE-1: 2,450 reads, worst `6.1e-6`) |
| R1a | `holon-closure/examples/absorb1.rs:70` (`fn read(lam, hist)`), `held_charge.rs:451` (`(-h * (1 + 0.1 pl/15)).exp()` is the WidthByPlace plant), `:486`, `:978` | R1 with the schedule scaled by `s` | no | `D(15) x 1e-2` at `s` = 0.025, 0.05, 0.1, 0.2, 0.25, 0.5, 1, 2: `-0.940, -1.812, -3.364, -5.796, -6.726, -9.272, -8.818, -3.976`; `D(15; 0.05)/D(15; 0.025) = 1.9269` | `D(15)` linear below `s = 0.05`, peak near 0.5; zero when read off or constant |
| R1b | `examples/held_charge1.rs:449`, `examples/beat_cycle1.rs:248`, `examples/colour1.rs:39`, `examples/dial1.rs:42`, `dial2.rs:42`, `dial3.rs:32`, `examples/kernel_read1.rs:17`, `kernel_read2.rs:34`, `examples/nodes_read1.rs:207,233` | R1 in the harness of each campaign | no | per campaign | the campaign's own banked rows |
| R2 | `held_reads.rs` `Held`, `rent_run` (`HREAD`, `DELTA`, `held_reads.rs:721-722`); `held_charge.rs` | R1 with constant width and a pump | no | `h = 0.02`, `delta = 0.02`, pump `a = 0.01` | rent `7.873 %`, `rho_ss = 0.113704892949`, half in 41 beats; node `Gamma = 1.25 h`, half-lives 141.8 to 142.0 beats (`RENT_CUT1`, `NODES_READ1`) |
| R3 | `held_reads.rs:434-445` `persists` (`:436` signature, `:438` `e = (-h).exp()`), `predict_persists` (`:452`), `survey_free` | the same `E` on the spinor's own Bloch vector, rotated by `beat_from(k, place)`: the walk mode's amplitude state at `k` | no: Bloch length falls by `h sin^2(theta)` per beat (HELD-READS-1 G10) | `h = 0.02`; 4 axes and 2 null reads | free sets 108 (diagonal), 504 (one axis), 0 (generic); the persistence bound `N = max(4000, ceil(2e-6/(h sin^2 theta_min)))` |
| R4 | `engine/kernel/SPEC_S1R.md` section 2; `engine/kernel/src/a0_read1r.wat`; `engine/crates/holon-kernel-ref/src/read1r.rs:152` (`e = (1 - 0.5 h)/(1 + 0.5 h)`), `:180` (`fn read`); the kernel WAT copies built from `a0_read1r.wat` | R1 with the Cayley width | no | `h` as R1, `PHI = 2.0` | gate R2 thirds within 0.2 % (`KERNEL_READ2_STAKE.md`); referee 0.061 % and 0.022 % (`BEAT_CYCLE1_RESULTS.md`) |
| R5 | `holon-baryo/src/walk.rs:230` (`walk::rop`), `holon-baryo/src/two_sector.rs:123`, `:288` (`sector_walk`), `holon-baryo/src/lib.rs:573-593` (`-kap` damping of `g[I_S][I_S]`, `g[I_X7][I_X7]` in the sector Jacobian), `holon-baryo/examples/frame_derive.rs:53` | the off-diagonal of the flavour density matrix times `exp(-kappa h_tick)`, trace kept (Lindblad `-kappa [I_tau, [I_tau, N]]`) | no on the flavour density matrix | `kappa` grid 121 points `1e-2` to `1e4`; FRAME-JOIN-1 primary `kappa = c y_tau^2 sqrt(n_M/h) = 0.0358`, `c = 4.83e-3`, `y_tau = 0.535`, `n* = 1.686e4`, `r = 1.929` | order defect `D = c/n`, `c = d ln Tr / d ln kappa` (12 of 12 cells, worst `5.3e-5`); joining of matter excess and horizon |
| R6 | `holon-baryo` ticks (`frame_thirds`, `frame_sixteen`, `frame_words`) | R5 at tick `j` of `parts`, width from `b` frames ahead | no | the word of bits picks the width | read after `j` of `n` ticks leaves `b - j/n` for any whole `n` (independent of `kappa`) |
| R7 | `FRAME_DERIVE1` (`holon-baryo/examples/frame_derive.rs`) | self-adjointness of travel and read | | read self-adjoint to `1.1e-19` (bar `1e-15`) | antimatter is matter's frame read backward, for every `e` |
| R9 | DRIFT-1 time boundary `drift.rs::r_k` (branch `omega/drift1`) | a sudden change of the drive; no read operator | yes (unitary two-band split at conserved `k`) | `R_k` largest `1.072e-3 / 4.334e-3 / 1.767e-2` at `eps = 0.0125 / 0.025 / 0.05`; median `4.848e-5 / 1.988e-4 / 8.338e-4` | not a read; the split a band trace (C2) would read |

Other hits of the word `read` in the engine crates name file or state readout (`holon/src/lib.rs` `BitPlane::read`, `holon-lens` `traj2::read`, `closure.rs` accessors) and are listed as non-reads in the tool's allowlist. The `kappa` hits in `ciris-sim-core/src/quantum_link.rs:103-105` are a hopping term of the link Hamiltonian, not a read, and are in the allowlist; `holon-unify/tests/lorentz*.rs` hits are comments or constants of the unify campaign, in the allowlist.

**Dependence matrix (what depends on the size of `h` or `kappa`).**

| result | depends on strength | file |
|---|---|---|
| thirds `1/3`, `2/3` and each pattern's `cum/Phi` | no (any schedule, any read axis), if `e` is place independent | `HELD_CHARGE1_RESULTS.md` |
| free sets, held sets, place counts | no | `HELD_READS1_RESULTS.md` |
| speeds, periods, band structure | no (no read in the beat) | `PERIOD_SPEEDS1`, `DRIFT1` |
| antimatter as the frame read backward | no | `FRAME_DERIVE1_RESULTS.md` |
| no change, no matter (`D(15) = 0` at constant width) | no | `ABSORB1_RESULTS.md` A3 |
| matter excess `D(15)`, its sign, its peak at `s` near 0.5 | yes | `ABSORB1_RESULTS.md` |
| rent `7.873 %`, decay (half at 41 beats) | yes | `RENT_CUT1_RESULTS.md` |
| node decay `1.25 h` | yes | `NODES_READ1_RESULTS.md` |
| `kappa`-dependent joining (`r = 1.929`) | yes | `FRAME_JOIN1_RESULTS.md` |
| colour (`0.0037`, `0.00003` against `0.011`) | no (set by uneven turns) | `STEELMAN.md` Layer 2 |

**G-INV (the grep gate).** `tools/read1_inventory.mjs` runs `grep -rn -E` over `engine/` for the signatures `\(-h\)\.exp\(\)`, `\(-h \* `, `\(1\.0 - 0\.5 \* h\)`, `fn read_matrix`, `fn read_vec`, `fn beat_matrix`, `fn persists`, `fn rop`, `-kap`, `exp\(-kappa`, `kappa \* h`, `COIN_A`, `read1r`, in `*.rs` and `*.wat`, drops the allowlist (the non-reads above, by file), and asserts that the set of files equals the set of files in the table's file column (R0 to R9). Equality of sets, no tolerance. The run header prints both sets. The expected file set, from the author's grep of the worktree at `ec971bce` (a spot check of the signatures, not the gate's run), is: `walk.rs`, `held_reads.rs`, `held_charge.rs`, `absorb1.rs`, `held_charge1.rs`, `beat_cycle1.rs`, `colour1.rs`, `dial1.rs`, `dial2.rs`, `dial3.rs`, `kernel_read1.rs`, `kernel_read2.rs`, `nodes_read1.rs`, `read1r.rs`, `a0_read1r.wat`, `10_walk.wat`, `50_exact.wat`, `holon-baryo` `walk.rs`, `two_sector.rs`, `lib.rs`, `frame_derive.rs`. The gate is run at the freeze commit and must be green on this table before the freeze; if the real grep finds a file not listed, the table is amended before the freeze, not after).

## 4. What the banked results require of a rule

- K1 self-adjoint: `rho = 0` (R7 antimatter-as-adjoint; banked read symmetric to `1.1e-19`).
- K2 channel: `e` in `(0, 1]`, trace preserving, unital.
- K3 place independence: `S = 0` (HELD-CHARGE-1 steps 1 and 2: `F_k(p) = cum_k(p)/Phi_k` needs a place-independent `e`).
- K4 semigroup: `gamma = 1`, `R6 = 1` (R6 ticks, R5's `c = d ln Tr / d ln kappa`, R2's constant `h`).
- K5 mode uniformity: `Q = 1`. K5 is one of the five numbers and is scored in DEC-RULE (review finding 13: it is not "reported only"). A rule with `Q != 1` that is otherwise within bar is a DEC-DOSE candidate (the dose line prints the factor on each banked result).

## 5. The candidates

Each is an operation on the walk that the engine can compute. All are unitary on system (x) partner. Each has a free scale; none fixes `h = 0.02` without that scale as input. C0 is the reference and is excluded from DEC-RULE (otherwise ONE RULE(C0) always fires). C5a and C4 are excluded from DEC-RULE with the reasons below; they are read and reported.

### C0 BANKED (reference)
`E(e, 0; n)` with `e = exp(-h_t)`: `(rho, S, gamma, Q, R6) = (0, 0, 1, 1, 1)` by construction. Gates check that the instrument reproduces it.

### C1 VERTEX: the system's n-sign drives a held partner

Operation. The system's `n`-sign `s = +-1` scales the partner's turn angles by `1 + s g` on the coupled axes (all three alike: sigma-invariant; a single-axis vertex is the plant of A3). This is DRIFT-1 T1: `q_P(S(lambda) k)` exactly, `held_reads::beat(true, k)` with `k` scaled; no new walk.

Partner. The partner is one of the 84 non-edge held patterns at its own `k` (equal weights; open choice 1 of V1 is closed: equal weights, occupation weights are READ-2). It is prepared in `u_+`, the eigenvector of the undriven beat at `k`, at the beat edge (place `p0 = 0`), and then driven. For an eigenstate the branch phase is `N Delta_k` with `Delta_k = omega(S(+g) k) - omega(S(-g) k) = 6 g k . v(k)` to second order (`v = grad omega / 3`, cells per frame; DRIFT-1 section 2). The premise "the window is a whole number of partner periods" is deleted; for an eigenstate it is vacuous, and for a non-eigenstate the law is `|c+|^2 e^{iN Delta} + |c-|^2 e^{-iN Delta}`, which is not used.

Ramp. For C1P the drive is ramped on over `tau = 16` beats (`drift.rs::ramp(eps, tau)`, `lambda_t = eps (t + 1)/tau`). The ramp's own phase counts: the summed drive is `sum_{t=0}^{15} (t+1)/16 = 8.5` beats' worth, so `N_eff = N + (tau + 1)/2 = N + 8.5`. `N` is the number of beats after the ramp; every law below is in `N_eff`. (Defining `N` as beats after the ramp with the ramp phase gauged out is not done: the ramp phase is a real part of the branch phase.) C1F and C1Fs and C1Fz have `N_r = 1` and no ramp: `N_eff = 1` per read.

Branch overlap (the tilt `a(g)`). After the drive is on, the two branches hold eigenvectors `u(+g)`, `u(-g)` of different beats; the coherence is multiplied by their overlap. The loss `a(g, k, p) = 1 - |<u_k(+g)|u_k(-g)>|` at place `p` is a property of the eigenvectors: it is independent of `N` and of the ramp, has a factor from the `+-g` separation (the separation of the two branches is `2g`, not `g`), and is not bounded by TB2. TB2 (`R(16) <= R(1)/10`) bounds `r_k`, the non-adiabatic lower-band weight after a ramp, a different quantity. The author estimates `a(g)` from the banked sudden weights (`modes_L32.txt.gz`, `BOOKS` lines: mean sudden `p_minus` at `eps = 0.05` is `2.59e-3` over 348 pairs, reviewer's arithmetic): per coupled axis the quadratic coefficient is `2.59e-3 / 0.05^2 = 1.036`; three axes `x 3.11`; the loss is `2` times the mixing weight for a branch separation of `2 theta_g` (`1 - cos 2 theta = 2 theta^2`), so `c_a = a(g)/g^2 = 6.2` (arith; the reviewer's estimate `1.6e-2` at `g = 0.0498` gives `6.45`). The run computes `a(g, k, p)` from the eigenvector overlap, prints it per pattern, and does not take it from TB2. PC-1 predicts the value.

Variants.
- C1P: persistent partner (never refreshed). Exposure `N_eff = N + 8.5`.
- C1F: fresh partner at every read (`N_r = 1`, no ramp); the total over `N` reads is the product of per-read `e`.
- C1Fs: C1F with the partner weights replaced by the least-norm change of equal weights that makes `Mean_w(k . v) = 0`: `w_i = 1/84 + c (kv_i - m)`, `c = -m/(84 Var)` (author's arithmetic: all `w_i >= 0.0077`, sum 1, mean 0 to `2e-17`). This removes the first cumulant only: `rho = O(g^3 kappa_3)` remains (Part A).
- C1Fz: C1F with the partner weights solved (Newton on the weight shift along `kv - m`) so that `Im Z(g) = 0` exactly at the working `g`. It is the one C1 variant for which `rho = 0` holds by construction to the solver's `1e-12`; weights must stay nonnegative (else the variant is recorded as not a distribution and FAILS). It is a tuned occupation and is stated as such; it is included because without it no C1 rule can pass the `rho` bar and the stake could return nothing but NONE for C1.

What the numbers are (Part A, section 7): `-ln e = 18 g^2 N_eff^2 Var_w(k.v) = 7.98968 g^2 N_eff^2` and `rho = 6 g N_eff Mean_w(k.v) = -0.9069 g N_eff` to second order; the exact character function of the six distinct `k.v` values is used by the instrument. Over the 84: mean `-0.151150`, sd `0.666237`, six values `-1.183266 (9), -0.75575 (24), -0.328233 (9), 0.025933 (9), 0.45345 (24), 0.880966 (9)`; period 3 (42): mean `-0.496636`, sd `0.320873`; period 6 (42): mean `0.194336`, sd `0.738960`; equal on every sigma-orbit. Coupling exponent 2 is the form of any second-order process and does not discriminate the baryogenesis reader `kappa = c y_tau^2 sqrt(n_M/h)` (R5): it is dropped as a convergent form from this section (review finding 20) and printed only in the dependence matrix.

Register traced and irreversibility. The partner's pattern ensemble. Recurrence: `Z(N)` is a sum of six exponentials; its first return is printed at the matched scale (not at the small-`g` staked points, where `e > 0.99` and there is no fall to return from, review finding 15). No branch uses it; it is reported.

### C2 BAND: the R_k trace (a unitary band split, carried for Q and gamma only)

Operation. A change of the drive on one axis from `0` to `eps` over `tau` beats splits a held pattern between the two bands at its own `k` (T2: `k` conserved). The weight in the unkept band is `R_k(eps, tau)` (`drift.rs::r_k`). The identification `1 - e = R_k` is an identification, not a channel (review finding 10): the system is the band label of the pattern, the reader is the complement band, and `rho` is not defined for it. C2 therefore scores FAIL on `rho` (undefined fails) and is carried for `gamma`, `Q`, `S` and as the input of the dose line.

Pattern set. The banked `gamma` and `Q` come from 100 patterns (50 per period class) of the DRIFT-1 `tb_L32` run, not from the 84 (review finding 11). The set is named: the first 50 non-edge patterns of each class in the order of `tb_L32.txt.gz`. 150 pairs each (pattern, axis).

Banked, per pattern (arith on `tb_L32.txt.gz`): `gamma = d ln R / d ln tau` over the ramp series `tau = 1, 2, 4, 8, 16`: median `-1.99, -1.98, -1.98` at `eps = 0.0125, 0.025, 0.05`; ranges `[-2.12, -1.97]`, `[-2.33, -1.95]`, `[-2.98, -1.89]`. This exponent is in the ramp length, not in the number of reads `N`; C2 can enter the `gamma` line only through a stated map from `tau` to read count, and none is staked: C2's `gamma` is reported and scored FAIL on the line (undefined in `N_eff` fails). `Q` (mean ratio of `R` over period-3 patterns to period-6, per `eps`): `1.2046, 1.2014, 1.1937` (arith); median ratio `1.005, 1.027, 1.071` (printed, not scored: finding 12). Spread at `eps = 0.05`: largest `1.766714e-2`, median `8.337947e-4`, ratio `21.19`. Coupling exponent 2 (281 of 300 ratios in `[3.6, 4.4]`). Steady-profile leakage at `eps = 0.05`: swing largest `p_minus = 6.335e-7`, ratchet `8.925e-5` (arith). Coherent-addition cap: the sum of `R` over the three axes has mean `5.328e-3` and the cap on any traced three-axis total `(sum sqrt R)^2` has mean `1.254e-2` and maximum `3.87e-2` at `eps = 0.05` (arith); the cap, not the sum, bounds what a coherent three-axis read can reach. The banked read width `0.0198013` equals the largest sudden `R` at `eps = 0.05293` and the median `R` at `eps = 0.2437`, beyond the linear range. Lock-family value: `e = 0.98233` gives `mu = 0.18716`, share `0.017618` (arith).

Unitarity and irreversibility: exact (band split of one unitary state); the register is the lower band; a time-reversed change returns the weight (TB3, largest angle `2.1e-8`).

### C3 RETURN

Operation. A pattern of beat period `P_b` receives one read of fixed `e_0` per return; width per beat `h_0 / P_b`. Modes that never return are never read. `Q = (1/3)/(1/6) = 2` is an identity of the definition (Part A, gated), `gamma = 1`, `S = 0`, `rho = 0` by definition; `R6 = 1`. On the 32-lattice under beat P, `1,552` of `32,768` modes return (`8, 8, 72, 720, 72, 96, 192, 384` at periods `1, 2, 3, 4, 6, 8, 16, 32`; `MASS_PERIOD1_RESULTS.md`), `0.047363`; the others get no read and `F_k` is unshareable. The thirds survive (A3: the returning set is sigma-closed). C3 names no register: unitarity of the whole and irreversibility are not fixed by the rule (printed as such).

### C4 COIN traced over position (excluded from DEC-RULE)

Operation. The coin of R0, general bias `a`, the 2x2 chirality state `rho_chi(t) = sum_x psi(x) psi(x)^dagger` from `Walk::amplitudes`, `t < 300`. C4 has no `(rho, S, gamma, Q, R6)` and no system/reader split (review finding 6): it is not scored by DEC-RULE. It is read for its envelope exponent only.

Initial-state dependence. `Walk::reset` (`walk.rs:68`) starts `(r, l) = (1, i)/sqrt2`. For that state the interband weight `m(k)` of `rho_chi` vanishes at the stationary points `k = 0, pi`, so the envelope is `t^{-3/2}`; for the state `(1, 0)` it is `t^{-1/2}` (reviewer's simulation, off-point `a = 0.7, 0.5`: `A(128)/A(32) = 0.126, 0.127`, `A(128)/A(64) = 0.39, 0.36` for `(1,i)/sqrt2`; `0.499, 0.509` and `0.79, 0.72` for `(1, 0)`). The run derives `m(0)` and `m(pi)` for the staked state in closed form (the 2x2 band projectors at `k = 0, pi` applied to the state) before reading the exponent; the stationary-phase exponent is `-1/2` when `m` does not vanish and `-3/2` when it vanishes to first order. `omega(0) = 0.451027` and `omega''(0) = a/sin(theta) = 2.064742` at `a = 0.9` (reviewer: right); at `a = 0.8, 0.6` the run prints them. Code order is coin then shift (open choice 3 closed: the code and the kernel agree; the `walk.rs` header is corrected by a wording-only edit outside this stake). Staked: `a = 0.8`, `0.6`.

### C5 SUPERPOSITION AND INTERFERENCE

**C5a self-interference (excluded from DEC-RULE).** A pattern meets its own earlier copy: `V(N) = |<psi(0)|psi(N)>|`. For one `k` the spinor Bloch vector has length conserved to `1e-12` (A8), so the contraction factor of the Bloch vector is `e = 1` and `h = 0`. For a band superposition the amplitude overlap `V(N) = |p_+ e^{-iN omega} + p_- e^{+iN omega}|` is below 1 but that is the coherence between bands, not a Bloch-vector contraction; the `e` of the five numbers is the Bloch-vector contraction (`e = 1`), and the two are not conflated (review C5-5). C5a is a zero-width rule: it can produce `1 - e = 0.0198013` at no scale, so it is not scored. A packet with position traced is C4.

**C5b interference with a second pattern.** The object computed is a single qubit `{A, B}` whose reader register is the ensemble label `B` plus the spinor at one read cell; the engine computes `Z_A(N) = sum_B w_B |c_AB| e^{i (phi_B + N Delta omega_AB)}` where `c_AB` is the closed-form spinor overlap of the two patterns at the read cell (`held_reads::beat`, gauge fixed by `held_reads::phase`), `phi_B` is the preparation phase of the pair, `Delta omega_AB = omega_B - omega_A` in `{0, +-pi/3}` (both partners in the `+` band; mixed bands add `+-2 pi/3, +-pi`), `w_B = 1/84`, `B` over all 84 including `A` (42 + 42). It is a classical ensemble over `B` of single-pair rotations, not interference of position-resolved amplitudes: with position in the reader the overlap of two plane waves at different `k` is `0` and `N`-independent (review C5-1), and the object here is the label-resolved one. Then `e(N) = |Z_A(N)|`, `rho(N) = arg Z_A(N)`.

Preparation. The pair phases are a preparation, not a gauge (review C5-2): `phi_B = 0` for all `B` ("aligned", the correlated preparation that maximises `e(0)`) is staked; the run also reports `e(N)` for 100 draws of uniform random `phi_B`. The size of C5b is a prepared quantity and is stated so. `z_s = sum over B in A's class of w_B |c_AB|`, `z_o` the same over the other class; then `|Z_A(N)|^2 = z_s^2 + z_o^2 + 2 z_s z_o cos(N pi/3)`, `rho(N) = arctan( z_o sin(N pi/3)/(z_s + z_o cos(N pi/3)) )` (aligned preparation). Extremes: `e(0) = e(6) = z_s + z_o`, `e(3) = |z_s - z_o|`. Phase-only bound (`|c| = 1`, equal weights, `z_s = z_o = 1/2`): `e(N) = |cos(N pi/6)| = 0.8660, 0.5, 0, 0.5, 0.8660, 1` at `N = 1..6`, `-ln e(1) = 0.143841` (`7.2` times the banked `h`). To reach `1 - e = 0.0198013` at `N = 1` with the other class at weight `w`: `|Z|^2 = 1 - w(1 - w)`, so `w = 0.0409` (arith; `w(1-w) = 0.03922`, `1 - sqrt(1 - 0.03922) = 0.01980`). The shape (period 6, phase step `pi/3`) is natural and the size (the other class's weight) is free.

Collapse into C1. `Z_A(N) = sum_B w_B <psi_+^B|psi_-^B>` is C1's form with the two imprinted states replaced by two patterns' own free evolutions. They differ in (1) phases (C1: continuous, `6 g N k.v`; C5b: multiples of `pi/3`), (2) recurrence (C5b recurs at 6 beats exactly, `R6 = 0`; C1 does not), (3) size (C5b non-perturbative; C1 at the staked `g` has `1 - e <= 1.4e-2`). The collapse is a gate (G-C5C1): with the partner shift replaced by the held set's own splitting the two give the same `Z` to `1e-12`.

Scoring. C5b is scored in DEC-RULE: `rho(N)` is `0` only at `N` a multiple of 6 (where nothing is read), `S` is above the floor, `gamma` is undefined (6-periodic): FAIL on three numbers by the stated rules. It enters the dose line with `s(t, mode, place)` given by `e(N)` at the matched scale `w = 0.0409`.

## 6. Part A: theorems (each gated numerically before any read; none is predicted)

- **A1 (Kraus and dilation).** As section 2. Gates G-K, G-D, G-E.
- **A2 (a vertex read with a polarized partner rotates).** For a partner whose reduced state is a mixture with `sigma_z^P` polarization `m` along the coupling axis and a vertex `exp(-i (theta/2) sigma_n (x) sigma_z^P)`, the coherence factor is `cos theta + i m sin theta`: `e = sqrt(cos^2 theta + m^2 sin^2 theta)`, `rho = arctan(m tan theta)`. At `m = 0`, `rho = 0`. A rule with `m != 0` is not self-adjoint and breaks K1. Gate G-A2 (closed form against the 4x4 joint evolution, `1e-14`).
- **A3 (sigma-covariance).** If the width on mode `k` is a function of the sigma-orbit invariants of `k` (`omega`, `|v|`, `k.v`, `Phi_k`, the beat period) then each orbit read together at the words leaves exactly `1/3` and `2/3`; a one-axis dependence moves the shares by `+z, -2z, +z` (DIAL-2). Gate G-A3 over the 28 orbits of the 84 (not 36: 36 orbits is the 108).
- **A4 (the vertex law, exact form).** For a fresh partner (one read) in `u_+`: `Z_k = <u_+| B(+g)^dagger B(-g) |u_+>` where `B(+-g)` is the driven beat quaternion; with `q = q_+^{-1} q_-` the unit quaternion of the product and `u_hat` the beat axis of the undriven beat at `k`, `Z_k = q_0 + i (q_vec . u_hat)` exactly. `e = |sum w_k Z_k|`, `rho = arg`. The second-order form is `-ln e = 18 g^2 N_eff^2 Var` and `rho = 6 g N_eff Mean`, with next term `(6 g N_eff)^4 |kappa_4| / 24` in `-ln e` and `-kappa_3 (6 g N_eff)^3/6` in `rho` (`kappa_j` the cumulants of `k.v`). Gate G-A4 compares the engine's state-propagated overlap to the quaternion form at `1e-14`.
- **A5 (refresh).** `C1F` with refresh `N_r`: width per beat `7.98968 g^2 N_r` at second order (exponent 1 in `N_r` per beat; the exponent 2 is per read). `gamma = 1` in the total exposure, exactly.
- **A6 (band-trace identity).** `R_k(eps) = eps^2 |k_a <u_-|d_a u_+>|^2` to lowest order (DRIFT-1 amendment 1). Gate G-TB (banked).
- **A7 (coin envelope: the stationary-phase law).** The band coherence of `rho_chi(t)` is `c(t) = (1/2 pi) int m(k) exp(2 i omega(k) t) dk`, `cos omega = a cos k`; its envelope is `t^{-1/2}` if `m(0), m(pi) != 0` and `t^{-3/2}` if they vanish. This is the theorem; which one holds for the staked state is the closed-form `m(0)`, `m(pi)` printed by the run (Part A), and the measured exponent is PC-6.
- **A8 (self-interference conserves the Bloch length).** One `k`: `|r(N)| = |r(0)|` to `1e-12` over `N = 1..64`; it is a definition of unitary on a 2x2 orbit and is gated, not predicted (review C5-4). One bar, `1e-12`: 64 beats x 15 x 8 x `1.1e-16` = `8.4e-13` worst case linear.
- **A9 (recurrence).** `e(N+6) = e(N)` and `rho(N+6) = rho(N)` to `1e-12` for every `A` because `6 Delta omega` is a multiple of `2 pi`. Gate G-REC.
- **A10 (what C5b is).** A classical ensemble over `B` of one-pair rotations about `z` (constant modulus for one pair); `e(N)` depends on `N` only through the sum over `B`. The whole (qubit, ensemble label, spinor) is unitary by construction (a controlled product of unitaries); the reduced map is `E(|Z|, arg Z; n)` of A1 only as an ensemble average (for the ensemble `sum_B sqrt(w_B)|B>|psi_B(N)>` the dilation of A1 has reader states of that form; G-DIL-C5).
- **A11 (interference alone does not give the thirds).** The cross-term phase accumulates through the beat as the non-abelian product of sub-step rotations; the share `F = cum/Phi` is the fraction of `sum_s g_s` with `g_s = 1 - cos(c_s k_a)`, a different quantity; the two differ because the quaternion product is non-abelian (off-point, on random 48-lattice modes `|omega_frame0/omega_beat - 1/3| > 0.05` for 97 % and `> 0.3` for 91 %; at `k = (0.01, 0.02, 0.03)` the ratio is `0.3333333`). It is a definition-level fact; it is stated and not predicted. The real test of the thirds under C5b's `e(N)` is the dose line (DOSE rows `F(5)`, `F(10)`).
- **A12 (the lock-family map; section 8).**
- **A13 to A16 (section 8).**

## 7. Part A values (arith; the instrument re-derives each, gate G-B2 compares)

All on the 84 non-edge patterns of the 32-lattice, equal weights, `modes_L32.txt.gz`. Exact character function (not the second-order form) unless stated.

| quantity | value |
|---|---|
| `Mean(k.v)`, `sd`, `Var`, `18 Var`, `6 Mean` | `-0.151150`, `0.666237`, `0.443872`, `7.98968`, `-0.906900` |
| `g*` phase-only, C1F, `N_eff = 1`, to `1 - e = 0.0198013` (exact character function) | `0.049917`. (The second-order value `sqrt(0.0198013/7.98968) = 0.049783` differs by `1.3e-4`; the printed `0.049783` of V1 was the second-order value.) G-B2's bar for `g*` is `1e-5` relative to the exact root. |
| C1F phase-only at `g = 0.0499`: `-ln e`, `rho` | `0.019986`, `-0.04525` |
| C1F phase-only per read: `g = 0.003`, `0.007`, `0.0345`, `0.0371`, `0.0405` | `-ln e = 7.1908e-5, 3.9153e-4, 9.5306e-3, 1.1025e-2, 1.3145e-2`; `rho = -2.7207e-3, -6.3483e-3, -3.1288e-2, -3.3646e-2, -3.6729e-2` |
| C1Fs (zero-mean weights), same `g`, `N_eff = 1` | `-ln e = 6.8207e-5, 3.7137e-4, 9.0370e-3, 1.0453e-2, 1.2462e-2`; `rho = 8.31e-8, 1.056e-6, 1.271e-4, 1.582e-4, 2.061e-4` (third-cumulant residual) |
| C1P exact `-ln e` at `N_eff = N + 8.5`: `g = 0.003`, `N = 3, 5` | `9.5306e-3`, `1.3145e-2` (quadratic form: `9.5097e-3`, `1.3105e-2`); `rho = -0.03129, -0.03673`; ratio `1.3792`; `gamma` in `N_eff` `2.005`; in `N` alone `0.629` (so `gamma` is read in `N_eff`) |
| C1P: `g = 0.007`, `N = 3, 5` | `5.2405e-2`, `7.2556e-2` (quadratic `5.1775e-2`, `7.1350e-2`); `rho = -0.0730, -0.0857`; ratio `1.3845`; `gamma` in `N_eff` `2.029` |
| C1P at `g = 0.01`: `-ln e` at `N = 2, 4, 8` (`N_eff` 10.5, 12.5, 16.5) | `0.08994, 0.12862, 0.22953`; ratios `1.430, 1.785` (quadratic in `N_eff`: `1.417, 1.742`); at `g = 0.02`: `0.38613, 0.57319, 1.16389`, ratios `1.484, 2.031` |
| C1 Rec6 raw, C1P at `g = 0.003`, `N = 3, 5` | `0.01241`, `0.01408`; `R6 = (width of 6 beats)/(6 x width of one beat) = 2 N_eff + 6`: `29`, `33` (width of one beat taken at `N_eff = 1`) |
| C1F `Rec6_sg` and `R6` | `R6 = 1` (identity); `Rec6 = e(N)(1 - e(1)^6)`: `0.0556, 0.0551, 0.0545` at `g = 0.0345` (`N = 0, 1, 2`); `0.0640, 0.0633, 0.0626` at `g = 0.0371`; `0.0758, 0.0748, 0.0739` at `g = 0.0405` |
| Banked `Rec6_sg` at `h = 0.02` | `e^{-hN}(1 - e^{-6h}) <= 0.1131` (`1 - e^{-0.12} = 0.11308`) |
| Lock-family shares (A12) | `e = exp(-0.02)`: `mu = 0.198017`, `share = 0.019735 = 0.028472 ln 2`, `share/h = 0.98677`; `e = exp(-0.005859)`: `mu = 0.107933`, `0.005836`; `e = exp(-(2 + 1/512))`: `mu = 0.99084`, `0.66390` (`0.9578 ln 2`; the banked sum is `2 + 1/T`, not `2`; `e = exp(-2)` gives `0.663802`); `e = 0.98233` (C2): `mu = 0.18716`, `0.017618` |
| One-bit record bound `2 mu^6` | `1.2057e-4` at `mu = 0.198017`; `3.2e-6` at `mu = 0.107933` (`2 x 0.107933^6 = 3.2e-6`; V1's `1.6e-6` was wrong); `1.74e-4 ln 2` at the banked `mu` |
| `T-b` share `h_b(w)` | `w = 0.0409`: `0.170794` (`0.2464 ln 2`); `w = 0.25`: `0.562335`; `w = 0.5`: `ln 2`; the `w` giving `0.019735` is `0.00288`; the ratio `0.0409/0.00288 = 14.2`; at `w = 0.00288` the C5b one-beat width is `|Z|^2 = 1 - w(1-w)`, `1 - e = 1.44e-3`, `13.8` times smaller than banked `0.0198` |
| C1Fz weights (Part A, replaces a prediction decided by arithmetic) | the weights solving `Im Z(g_m) = 0` differ from the C1Fs weights only by the shift that cancels the third-cumulant residual `1.3e-4` to `2.1e-4` rad, a relative shift of order `10^-3` of the first-order weight shift; the C1Fs minimum weight is `0.0077`, so the C1Fz weights are nonnegative with margin (gate G-WPOS); `rho(C1Fz) = 0` by construction to `1e-12` |
| C2 `gamma` per pattern median; `Q` mean; spread | as section 5 |
| C3 `Q`; returning fraction | `2`; `1552/32768 = 0.047363` |
| `omega(0)`, `omega''(0)` at `a = 0.9` | `0.451027`, `2.064742` |
| C5b phase-only | `|cos(N pi/6)|`; `-ln e(1) = 0.143841`; `w = 0.0409` |

## 8. The third (CIRISOntology, read-only; cited by name and file; no code copied)

Sources, all under `CIRISOntology (sibling repository) CIRISOntology/Core/`: `Third.lean` (`S_total`, `parity`, `parity_corr_eq_one`, `parity_pair_independent_12/13/23`, `pairwise_blind_to_parity`, `third_sees_parity = log 2`, `total_not_computable_from_corr`); `Share.lean` (`share := sSup (pairEnvelope p) - entropy p`, `share_parity`, `share_nonneg`); `ThirdCap.lean` (`share_le_log_two`, Bool triple only; `share_le_pair_third_gap`; `share_le_log_card_third`; `share_le_grouping_gaps`; `share_max_eq_log_two`); `ShareK.lean` (`shareK`, `shareK_le_log_sub_pair`, `shareK_le_of_pair_uniform`, `qShareK`); `FlavorBridge.lean` (`cp_phase_invisible_to_pairs`, `cpState_corr_eq_one`); `S_pairwise` is `-ln det C` of the centered correlation matrix (`Coordination.lean`). Pair-blindness in Lean is about the correlation matrix (pair marginals equal to the independent ones), not the raw second moment. `share_le_log_two` and `share_parity` are Bool-only: the grouped-alphabet claim of A14 is not covered by a cited theorem (it is true by the uniform-envelope argument below, which the Lean statements do not formalize). The classical share of a distribution read from a basis is what the instrument computes; `qShareK` is not computed here. In this repository: `OBJECT.md` row "Logos: whole-only content = quantities not generated by the partial views".

**The rule in the third's language (C5T).** A triple has a share `s = share p` in `[0, ln 2]` for three binary slots. The carried-vector channel `E(e, 0; n)` is what the system looks like when reader slots are traced. For a reader whose record bit agrees with the system's `n`-sign with probability `(1 + mu)/2` the two conditional reader states have amplitudes `(sqrt((1+mu)/2), sqrt((1-mu)/2))` and the swapped pair, so `e = <r_+|r_-> = sqrt(1 - mu^2)`, `mu = sqrt(1 - e^2)` (gate G-E).

**A12 (the lock family, for the parity reader in a named basis only).** The state `p_mu = (1 - mu) uniform + mu parity` on three bits has all three pair marginals uniform `1/4` for every `mu` (every pair independent, correlation matrix the identity), the maximum-entropy state with those pair marginals is the uniform state, and `share(p_mu) = 3 ln 2 - H(p_mu) = (1/2)[(1 + mu) ln(1 + mu) + (1 - mu) ln(1 - mu)]`, `= mu^2/2 + mu^4/12 + ...`. With `mu = sqrt(1 - e^2)` the share is `s(sqrt(1 - e^2))` **for the parity reader of C5T in the computational basis of slots 2 and 3, and for no other reader**. The share is not a function of `e` alone (review T1). Two readers with the same `e` differ: a one-record-bit reader of bias `mu` (bits pair-visible) has triple share at most `2 mu^6` (`1.2e-4` at the banked `e`); the parity reader has `0.0197`. These differ by a factor 164 at the banked `e` (`2.4e5` at `e = exp(-5.11e-4)`). The lock family is the reader chosen to be pair-blind; a "ratio 1" for the third and "ratio below `1e-2`" for C1 to C4 is therefore the definition of each reader and is not a finding, and is not claimed. A different measurement basis for the reader slots gives a different distribution and a different share. Values in section 7.

**A13 (sequential projective reads give no share).** Three Lueders reads of a qubit along `n` with unitary evolution between form a Markov chain `b_1 -> b_2 -> b_3`; for a chain `H(p) = H(p_12) + H(p_23) - H(p_2)` and the max-entropy state under the pair marginals of the chain is the chain itself (it carries `p_13` too), so `share = 0` exactly. The theorem needs Lueders projective reads and unitary evolution between; T-a1 is that.

**A14 (the word's parity; a theorem).** FRAME-SIXTEEN-1 section S2: five signs `w_1, w_2, s_1, s_2, s_3` with even parity give 16 words. The parity locks all five bits and no proper subset. Every one of the `S(5,3) = 25` groupings into three non-empty slots has all pair marginals uniform (every pair of slots omits at least one bit), `H = 4 ln 2` against `5 ln 2`, so `share = ln 2` exactly, at every grouping. Lean scope caution: the Lean statements are for three binary slots and a correlation-matrix-blind reader; the 5-bit word with grouped alphabets is the uniform-envelope argument above, reproduced by the instrument (G-WORD), not read off Lean. `share_le_log_card_third` caps the share at `ln card(gamma)`, larger than `ln 2` for grouped slots; it does not prove equality.

**A16 (a sum lock is pair-visible).** If three charges have orbit sum fixed, at least one pair has `|rho| >= 1/2` (proof: if all three `|rho| < 1/2`, `sum var = -2 sum_{i<j} sigma_i sigma_j rho_ij < sum_{i<j} sigma_i sigma_j <= sum var`, a contradiction; zero-variance slots handled). The charge thirds are a sum lock, pair-visible, not a parity third.

**CELL-1.** CELL-1's `ln 2 = 0.693147` (`CELL1_RESULTS.md`, plant P4 the time-reversal-broken walk, `G = 128`, against `0.19385` for the symmetric walk; P2 a singlet across the cut gives `ln 2` to `1e-10`) is not evidence for a third: it is the output of plant P4 of CELL-1 and agrees with the cap `ln card` of one binary slot because both are the entropy of one binary slot; a bipartite cut has no third slot. G-CELL (the three-part reduced states of the CELL-1 state, `qShareK` at `ln 2`) is owed and is not part of this stake.

**Removed.** A15 of C5T ("T-b is the parity state, the read of C5b is `c`") is a relabelling: for any two independent fair two-valued variables `X`, `Y` the triple `(X, Y, [X != Y])` is `parity`, so `share = ln 2` is a statement about XOR, not about the walk, and `c` is not the C5b read (the C5b read is `e(N)`, which depends on `N`; `share(T-b)` does not). It is removed as a finding about the walk. P-T8 (an interior maximum over ABSORB-1's grid) is deleted: on that grid `h = 0.02 s <= 0.04`, `mu <= 0.277`, the share rises as `mu^6 proportional to s^3` and is monotone; the fall needs `mu` near 1. T-b is kept only as an instrument check: on a parity triple the instrument returns exactly `ln 2` and on an independent triple `0` (G-PAR), `share(T-b) = h_b(w)` is an identity of the XOR construction (G-HB), and it equals the lock share at the banked `e` only at `w = 0.00288`.

**Triples.** T-a1: sign of `r . n` read after frames 1, 2, 3 (places 5, 10, 15), Lueders, on the spinor's Bloch vector; `share = 0` (A13). T-a2: three weak records. Read axis `n`: a generic unit axis `n_g = (0.3, 0.5, sqrt(0.66)) ` normalized (free set empty, HELD-READS-1 generic row), so that all 84 patterns are non-free and their record bits are not iid; for the diagonal axis all 84 are free, the records are iid and `share = 0` exactly (a gate, G-FREE, checks it). Record bit: the symmetric (Helstrom) basis, agreement with the sign with probability `(1 + mu)/2`, `E[b_i b_j] = mu^2 <sigma_n(i) sigma_n(j)>_sym`; the computational basis of the A1 dilation gives an asymmetric bit (`P(1 | -n) = mu^2`) and is not used. Pair-blindness is read from the centered correlation (`corr_ij = E[b_i b_j] - E b_i E b_j`), not the raw moment: for a free mode `E[b_i b_j] = mu^2` and the covariance is `0`. T-b: `(class_A, class_B, c)`, instrument check only. T-c: three of the word's five bits (`share = 0`); T-c5: the grouped slots (`ln 2`). T-q: the three members of a size-3 sigma-orbit, `(F_k(5), F_{sigma k}(5), F_{sigma^2 k}(5))`, charges at place 5 (the slot order within an orbit is arbitrary; the assignment is `k`, `sigma k`, `sigma^2 k`), 28 orbits of the 84 (36 is the 108): sum fixed, pair-visible by A16. The table of C5T section 3.T (a "ratio" for each rule against the lock share) is kept for C0 only; C1P, C1F, C2, C3, C4 have no qubit record bits and no ratio is defined for them (review T7).

## 9. Part C: blind predictions, each individually

Each states: the number, the window, the arithmetic that gives the window, and why the definitions do not decide it. A prediction the review showed to be decided by arithmetic is not here (section 10 says where it went).

**PC-1 (the tilt coefficient).** For C1F, `N_r = 1`, mean over the 84 and the three places 1, 8, 15 of `a(g, k, p) / g^2`, at `g` in `{0.003, 0.007}`: `c_a` lies in `[4.5, 8.5]`, and the matched scale `g_m` of C1F (the root of `-ln e = 0.02` with `-ln e = (7.98968 + c_a) g^2` at second order, solved exactly by the instrument) lies in `[0.0345, 0.0405]`.
- Arithmetic: banked mean sudden `p_minus` at `eps = 0.05` over 348 pairs `= 2.59e-3` (reviewer, on `modes_L32.txt.gz`); per axis `2.59e-3/0.05^2 = 1.036`; three axes incoherent `x 3.11`; branch loss `1 - cos(2 theta_g) = 2 theta_g^2` gives `x 2`: `c_a = 6.2`. The reviewer's `1.6e-2` at `g = 0.0498` gives `6.45`. The window `[4.5, 8.5]` contains both; the alternative convention `x 4` gives `12.4`, outside. `g_m`: `sqrt(0.02/(7.98968 + 8.5)) = 0.0348`, `sqrt(0.02/(7.98968 + 4.5)) = 0.0400`; the window `[0.0345, 0.0405]` adds the second-order to exact correction of `0.5 %`.
- Why the definitions do not decide it: the three axes add between `x 3` (incoherent) and up to `x 9` (coherent, `18.6`); the sudden `p_minus` is averaged over pairs (pattern, axis) not patterns, and the engine's eigenvector overlap at place `p` was not computed by anyone.

**PC-2 (C1F fails S at the matched scale).** `S(C1F, g_m) >= 1e-3` for at least one of the 84, and `S <= 0.52` for all.
- Arithmetic: the phase part is exactly place independent (the eigenphase difference is invariant under the conjugation that moves the place), so only the tilt `a(g, k, p)` carries place; the upper bound is `c_a/(7.98968 + c_a)` at `c_a = 8.5`: `0.52`. The lower bound `1e-3` is `10^3` above the bar.
- Why open: the size of the place variation of the overlap is not known from any banked value. The bar on `S` is `1e-6`, so a measured `S` anywhere above `1e-6` fails the bar; what the prediction states is the magnitude (`>= 1e-3`), which fixes `s_min` of section 2.1 and says how far from banked C1F is. If the measured maximum is below `1e-3`, `s_min` for `S` becomes that value and G-BAR re-checks the inequality `bar < s_min / 10^3`; the instrument reports the branch S-SMALL.

**PC-3 (C1P tilt is constant in N; gamma in N_eff).** For C1P at `g = 0.003`, `N` in `{3, 5}` (`N_eff` 11.5, 13.5): `gamma` in `N_eff` lies in `[1.95, 2.10]`, and `-ln e(5) - -ln e(3)` lies in `[3.49e-3, 3.73e-3]`.
- Arithmetic: the exact phase-only difference is `1.3145e-2 - 9.5306e-3 = 3.614e-3`; a constant tilt `a = c_a g^2` in `[4.1e-5, 7.7e-5]` cancels in the difference; the window is `3.614e-3 +- 1.2e-4` (the tilt amplitude bound `2 a`), and `gamma` with the largest constant tilt `7.7e-5` is `1.998`, the window adds `+-5 %`.
- Why open: the tilt could oscillate with `N` at the branch-beat frequency or grow after a nonadiabatic ramp; no banked value shows it either way.

**PC-4 (C2's place law).** `S(C2)`, the switch applied at place `p` of the beat instead of the beat's edge, exceeds `1e-3` for at least one of the 100 patterns at `eps = 0.05`. This is a bound, not a value (V1 open choice 5, review finding 16). Arithmetic: `R_k` is the weight of the beat eigenvector at the place of the switch on the unkept band, `|<u_-(p)|d_a u_+(p)>|^2`; `u(p)` depends on `p` by `O(1)` rotations (the partial product), so the weight varies with `p` at order one unless the pattern is symmetric. Why open: the place of the switch is new to the instrument.

**PC-5 (C5b's place law at 6 beats).** `S(C5b)` at `N = 6` exceeds `1e-3` for at least one of the 84. Bound, not a value. Arithmetic: `|c_AB(p)| = |<V_p^A u_A|V_p^B u_B>|`, `V_p` depends on `k` and `k` differs between `A` and `B` by multiples of `pi/4`.

**PC-6 (the coin envelope at the staked points).** For C4 with the initial state `(1, i)/sqrt2`: at `a = 0.8` and `a = 0.6`, `A(128)/A(32)` lies in `[0.10, 0.15]` and `A(128)/A(64)` lies in `[0.30, 0.43]`; line K reads the exponent `s = -ln(A(128)/A(32))/ln 4`.
- Arithmetic: `t^{-3/2}` gives `4^{-1.5} = 0.125` and `2^{-1.5} = 0.354`; the reviewer's off-point values `0.126, 0.127` and `0.39, 0.36` (at `a = 0.7, 0.5`) are inside; window `+-20 %` at the first and `+-20 %`, widened for the oscillation phase at `t = 64`, at the second. `A(t)` is the half range of `Re rho_chi,01` over frames `[t, 2t)`, the larger of the real and imaginary parts; the oscillation `2 omega(0)` rad per frame has period `2 pi / (2 omega(0))` frames (`6.97` at `a = 0.9`) and at `t = 32` the window sees about 4.6 periods.
- Why open: the weight `m(k)` at the stationary points depends on the initial state and has been computed by the reviewer only at `a = 0.7, 0.5` and `0.9`; `a = 0.8, 0.6` were not touched. If `m` does not vanish at them the envelope is `t^{-1/2}` (`0.5`, `0.707`) and the prediction is wrong.

**PC-7 (the weak record's share).** T-a2 at `n_g`, symmetric basis, `h = 0.02` per read, places 5, 10, 15: for every one of the 84, `share <= 2 mu^6 = 1.2057e-4`, and the maximum over the 84 of `share/(2 mu^6)` lies in `[0.05, 0.5]`.
- Arithmetic: log-linear model, `share ~ Delta^2/2` with `Delta = E[b_1 b_2 b_3] - E_pairs[b_1 b_2 b_3]`, each term at most `mu^3 = 7.76e-3`, `|Delta| <= 2 mu^3`, `share <= 2 mu^6`. The reviewer's simulation of three weak symmetric reads (random rotations, random state) gave the maximum `12 %` to `23 %` of `2 mu^6` at `mu = 0.12, 0.3, 0.5`.
- Why open: the bound is an estimate not a theorem; the ratio for the engine's own non-random rotations (the beat products) is not known. The window starts above 0 so that `TA2-ZERO` (all `< 1e-12`) is a distinct branch.

**PC-8 (C5b size is prepared).** For C5b, aligned preparation: `1 - e(3)/e(0) >= 0.667` for at least 70 of the 84; and the mean over 100 random-phase draws of `e_rand(0)/e_aligned(0)` lies in `[0.08, 0.20]` for the median pattern.
- Arithmetic: `e(3)/e(0) = |z_s - z_o|/(z_s + z_o) <= 1/3` when `z_o/z_s` lies in `[1/2, 2]`; random phases: `E|sum_B w_B |c_AB| e^{i phi_B}| = (sqrt(pi)/2) sqrt(sum w^2 |c|^2) = 0.886 x |c|_rms/sqrt 84 = 0.0967 |c|_rms`, divided by `|c|_mean` (`|c|_rms/|c|_mean` in `[1, 1.3]`): `[0.097, 0.126]`; widened to `[0.08, 0.20]`.
- Why open: `|c_AB|`, hence `z_s`, `z_o`, are engine values not computed by anyone; if the class weights are not within a factor 2 of each other the first half fails.

**PC-9 (an axis-dependent strength moves the shares).** The plant `s_k = 1 + 0.5 k_1^2` fed through `p_modes_strength` moves the shares `F(5)`, `F(10)` of at least one orbit by an amount in `[5e-3, 0.2]` away from `1/3, 2/3`, in the DIAL-2 pattern `+z, -2z, +z`.
- Arithmetic: DIAL-2: `z = 0.001764` for a relative axis difference of `0.05`, `0.0353` per unit; the plant's relative axis variation is `0.5 (k_1^2 - mean k^2)` with `k` multiples of `pi/4` up to `pi`, spread of order `1` to `3`, so `z` of order `0.035` to `0.1`.
- Why open: the shares under a mode-dependent, axis-dependent strength have not been run in the new pipeline.

The thirds, the lock map, the word, the parity triple and the orbit sum are gates (section 13), not predictions.

## 10. What became of V1's predictions (decided items moved or deleted)

| V1 / addendum item | review finding | where it is now |
|---|---|---|
| P1 (C1P `-ln e(4)`) | decided by A4 (finding 9): `-ln e` exact `1.7984e-3` vs quadratic `1.7977e-3` at `g = 0.003`, `N = 5` | Part A, section 7; replaced by PC-3's tilt-constant claim |
| P2 (8/4 and 4/2 ratios) | assertion (finding 4, 9) | Part A (ratios `1.430, 1.785` at `g = 0.01`); the open part is the tilt (PC-1, PC-3) |
| P3 (`g` doubling ratio) | A4 restated (finding 9) | gate G-A4; deleted from Part C |
| P4 (`rho(N=4, g = 0.002)`) | A4 restated | Part A, section 7 (`rho` table); gate G-A4 |
| P5 (`S` of C1P, 0.03 edge) | built on the tilt of finding 4 | PC-2 (re-derived from the eigenvector overlap, no premise of whole periods) |
| P6 (C1F `gamma`, `Q`) | identities (finding 9) | gates G-A8 (`gamma`), G-Q |
| P7 (C1Fs `rho < 1e-12`) | false (finding 5): `rho = -kappa_3 phi^3/6 != 0` | Part A (section 7: `rho` of C1Fs `8.3e-8` to `2.06e-4`); C1Fs fails `rho` and `S` |
| P8 (C2 `gamma`, `Q`, `S`) | `gamma`, `Q` windows surround banked values (finding 9); "all three parts" ambiguous (finding 14: three `eps`, three sub-claims) | `gamma`, `Q` are Part A (section 5, 7); `S` is PC-4 |
| P9 (C3 `Q = 2`, 1552/32768) | identity | gate G-C3 |
| P10 (C4 `t^{-1/2}`) | false for the coded state (finding 6) | PC-6 restated for the staked state with exponent-consistent edges |
| P11 (C0 reproduces) | identity | gate G-C0 |
| P12 (sigma-invariant strengths keep thirds) | A3 (finding 9) | gate G-A3; the axis-dependent plant becomes PC-9 |
| P-C5-1 (recurrence) | G-REC restated | gate G-REC |
| P-C5-2 (C1 `Rec6` windows) | inherited V1 errors; `Rec6` of C1 is nonzero because `e` falls monotonically (C5-9) | replaced by `R6` (section 2) and Part A (`R6 = 2 N_eff + 6`, semigroup `1`, C5b `0`) |
| P-C5-3 first half (`e(3) = |z_s - z_o|`) | G-FORM | gate G-FORM |
| P-C5-3 second half (`1 - e > 0.05`) | decided by `|c_AB|` and `e(0) < 1` (C5-8) | PC-8, normalized by `e(0)` |
| P-C5-4 (frame/beat phase ratio) | decided by non-commutativity (C5-6) | deleted; A11 states it as a definition-level fact; the thirds test is the dose line |
| P-C5-5 (`S` of C5b at 6) | kept (a bound) | PC-5 |
| P-C5-6 (A8 bar `1e-13`, wrong arithmetic) | G-A8 restated (C5-4) | gate G-A8 with the single bar `1e-12` |
| P-T1 (A13) | gated identity | gate G-A13 |
| P-T2 (weak record) | `n` and basis undefined (T6) | PC-7 with `n_g` and the symmetric basis fixed |
| P-T3 (lock map) | gated | gate G-LOCK |
| P-T4 (T-b `ln 2`) | relabelling (T2) | instrument check G-PAR |
| P-T5 (T-b `h_b(w)`) | identity | gate G-HB |
| P-T6 (word) | construction (T9) | gate G-WORD |
| P-T7 (charge pair correlation) | theorem (T8) | gate G-ORBIT |
| P-T8 | false by arithmetic (T3) | deleted |

## 11. Branches (every line a total partition: exactly one branch fires)

**Line DEC-RULE (the decision).** The question of section 1, asked of the rules `{C1P, C1F, C1Fs, C1Fz, C2, C3, C5b}` (C0, C4, C5a excluded with the reasons of section 5). Each rule is scored at its matched scale (the scale at which `1 - e = 0.0198013` is reproduced, including `a(g)`), on `(rho, S, gamma, Q, R6)` against the bars of section 2.1. An undefined entry scores FAIL. Let `P` be the set of rules that pass all five.
- **DEC-ONE:** `|P| = 1`. Result: that rule's trace yields `E` within the bar; the other rules do not.
- **DEC-TWO:** `|P| >= 2`. Result: the rules in `P` are indistinguishable on these reads; the run prints, for each pair, the read of the list `{rho at the matched scale (as a number, not a bar test), a(g) floor, the dose line, W on the orbit}` with the largest difference, and the branch names the pair and the read.
- **DEC-NONE:** `|P| = 0`. Result: the banked `E` is not the trace of any listed rule; the five numbers of each rule are the result, and each rule's numbers feed the dose line.
The prediction from Part A is DEC-NONE (C1F fails `rho`, `S`; C1Fs fails `rho`, `S`; C1P fails `gamma`, `R6`, `rho`; C2 fails `rho`, `gamma`, `Q`; C3 fails `Q`; C5b fails `rho`, `S`, `gamma`) with C1Fz the only rule that could reach DEC-ONE, through `S`. A positive finding is therefore possible only through C1Fz's `S` (PC-2) or through a rule not listed. This is stated in advance.

**Line DEC-DOSE (the dose line).** For each rule X, take the scale where `1 - e = 0.0198013` (exact root including `a(g)`); feed X's measured per-mode, per-place, per-beat width `s(t, mode, place)` (the argument `t` is needed for C5b's 6-periodic width) and `rho` as a rotation through `p_modes_strength`; read, against the banked bar of each row, the thirds `F(5)`, `F(10)` (HELD-CHARGE-1: `max(2e-6, 10 rem)`), `D(15)` (ABSORB-1 A0: `-8.818109e-2`, shares `0.333129`, `0.666519`, tolerance the printed digits), the rent `7.873 %` and decay (RENT-CUT-1), and the node `Gamma = 1.25 h` (NODES-READ-1). Where a banked file states no tolerance the row's own ladder disagreement `rem` times 10 is used (HELD-CHARGE-1 section 8).
- **DOSE-KEEPS(X):** every row holds. **DOSE-SHIFT(X: rows, factors):** at least one row fails and the failing rows and their factors are printed. **DOSE-NEAREST:** among the DOSE-SHIFT rules, the rule with the smallest normalised residual (the root-sum-square of the row deviations in units of each row's bar) is named. Exactly one of the three per rule; DOSE-NEAREST names one rule overall.
- Bars: the effect thresholds `B3/sigma_rho` and `B3/sigma_S` of CAL-1 (section 2.1) are printed before any rule is scored; DEC-DOSE uses the banked rows' own bars, not the thresholds; the thresholds say how near a miss in `rho` or `S` can be and still keep the thirds.

**Line W (C1P width).** W-QUAD: PC-3 holds (`gamma` in `[1.95, 2.10]` in `N_eff`). W-SEMI: `gamma` in `[0.9, 1.1]` in `N_eff`. W-OTHER: otherwise, the ratios are printed and open READ-2.
**Line S (the C1 place law).** S-ZERO: PC-2's measured `S(C1F, g_m) < 1e-6`. S-SMALL: `1e-6 <= S < 1e-3`. S-MET: `1e-3 <= S <= 0.52`. S-LARGE: `S > 0.52`.
**Line TILT (PC-1).** TILT-MET: `c_a` in `[4.5, 8.5]` and `g_m` in `[0.0345, 0.0405]`. TILT-LOW: `c_a < 4.5`. TILT-HIGH: `c_a > 8.5`. TILT-GM: `c_a` in range and `g_m` outside.
**Line B (C2).** B-S: PC-4 holds. B-NOS: `S <= 1e-3` for all 100. (`gamma`, `Q` are Part A: banked values reprinted; a difference from banked of more than `1e-6` relative is an instrument fault, branch B0.)
**Line R (C3).** R-ID: the gate G-C3 holds (a gate, not a branch; reported).
**Line K (C4), exponent `s = -ln(A(128)/A(32))/ln 4`.** K-FLAT: `s < 0.35`. K-ROOT: `0.35 <= s <= 0.65`. K-MID: `0.65 < s < 1.35`. K-THREEHALF: `1.35 <= s <= 1.65`. K-STEEP: `s > 1.65`. (`s = 1/2` gives ratio `0.5`; `s = 3/2` gives `0.125`; the edges `0.35, 0.65, 1.35, 1.65` are exponent-consistent: `A(128)/A(32) = 0.607, 0.406, 0.0965, 0.0655`.) PC-6 predicts K-THREEHALF.
**Line REC (C5b against C1).** REC-SEP: `R6(C5b) = 0` to `1e-10` for every `A` (aligned preparation) and `R6` of every C1 variant at its matched scale exceeds `1e-6` away from 0 (C1P) or is 1 (C1F family): the recurrence separates C5b from C1. REC-SAME: the C1P `R6` is below `1e-6` as well (the collapse is exact: the two rules are one). REC-OTHER: otherwise. (Where `R6` of C5b is nonzero for any `A`, G-REC is red: B0.)
**Line SIZE (C5b).** SIZE-PREP: PC-8 holds (the size is a prepared quantity). SIZE-OFF: otherwise (the failing half is printed).
**Line THIRD.** The third's reads of section 8:
- TH-REC: the record share (PC-7) lies in `[0.05, 0.5]` of `2 mu^6` for the maximum over the 84. TH-ZERO: all `share < 1e-12`. TH-TINY: `1e-12 <= max < 0.05 x 2 mu^6`. TH-BIG: `max > 0.5 x 2 mu^6` or `> 2 mu^6` (the bound is violated; listed; opens READ-2). Exactly one fires (partition of the range of `max`).
- TH-W: the instrument check `w` such that `h_b(w) = 0.019735` is `0.00288 +- 1e-5` (Part A); and the C5b one-beat width at that `w` is printed beside banked (`13.8` times smaller). TH-W fires one of: TH-W-MATCH (the C5b width at `w = 0.00288` within `10 %` of banked), TH-W-DIFF (otherwise, expected: `13.8`).
- DEC-THIRD: DEC-THIRD-FIX if some computable triple with no free parameter has share `0.019735 +- 1e-4`; else DEC-THIRD-DIAG (the lock map, the ceiling `ln 2`, a pair-visible record, no strength fixed). FIX is tested first; DIAG requires not FIX. (TH lines partition by the `max` and the check; DIAG is the prediction.)
**Line DIL (unitarity of the whole).** DIL-MET: A1's dilation for `e` in `{exp(-0.02), exp(-0.005859), 0.5, exp(-(2 + 1/512))}` is unitary to `5e-15` and reduces to `E` to `5e-15`; the joint walk of system and one partner (C1) is unitary to `1e-12`; the three-reader whole of T-a2 is unitary to `5e-15`. DIL-OFF: otherwise (an instrument fault: B0).
**B0.** Any gate red, or any plant not convicted by its named gate: instrument fault. Nothing is read.
**A structure not listed.** An outcome that fits no line, or a table feature the lines do not name, is recorded in the table, gets no label, and opens READ-2.

**What each branch opens.** DEC-ONE(X): READ-2 stakes the derivation of X's scale (the free scale of section 5) and runs the dose line for X on the full banked set. DEC-TWO(X, Y; read): READ-2 stakes the named further read. DEC-NONE: READ-2 takes the five numbers of each rule as inputs, stakes the next candidate class (a rule that produces `rho = 0`, `S = 0` and a semigroup at one scale), and the dose line's rows say which banked results survive in the meantime. DOSE-KEEPS(X): the rule with its tolerance is carried into the banked pipeline as a candidate reader; DOSE-SHIFT: the failing rows are the next staked quantities. TILT-LOW or TILT-HIGH: the tilt coefficient is re-derived before any C1 scale is quoted. K-THREEHALF: the coin is a dispersing reader with the weight vanishing at the stationary points; K-ROOT: the reader weight is nonzero there and the initial state is the open choice.

## 12. Instrument plan

Rust only, in the engine crates; Node `.mjs` only for the inventory tool and the harness. Every run goes through the repository's scheduler wrapper (`grace-sched`, the literal command as given in the run brief); a run that breaches its resource ceiling stops at the first breach.

**Files and functions.**
- `engine/crates/holon-closure/src/read.rs` (new; added to `lib.rs`):
  - Channel: `Read { e, rho, n }`, `channel(&Read) -> M3`, `kraus_apply(e, n, f)`, `dilate(e, n) -> M4c`, `reduce(&M4c) -> M3` (own complex 4x4 arithmetic; no dependency).
  - C1: `prepare_partner(k) -> Spinor` (the `u_+` of the undriven beat at the edge), `imprint_z(k, g, axes, n_beats, ramp_beats, place) -> C` (overlap of the two driven branches), `branch_overlap(k, g, place) -> f64` (the quaternion form of A4 and the eigenvector overlap for `a(g)`), `ensemble_z(partners, w, n_refresh) -> (e, rho)`, `weights_zero_mean(partners) -> Vec<f64>` (C1Fs), `weights_zero_rho(partners, g) -> Option<Vec<f64>>` (C1Fz, Newton along `kv - m`, `None` if a weight goes negative), `matched_scale(rule) -> f64` (exact root of `1 - e = 0.0198013`), `n_eff(n, tau) -> f64`.
  - C2: `band_read(k, a, eps, tau, place) -> f64` (calls `drift::r_k` when `omega/drift1` has merged; otherwise restated here from the exact beat product so the stake does not wait on a merge; G-TB compares to the banked values).
  - C3: `return_width(m32) -> f64`, `returning_fraction(lat)`.
  - C4: `coin_chirality(a, state, t) -> (rho_chi, A(t))` from `walk::Walk::amplitudes`; `band_weight_m(a, state, k)`.
  - C5: `pair_z(a, b_set, w, n_beats, place, prep) -> C`, `class_sums`, `overlap_closed(a, b, place)`, `omega_classes(m32)`, `r6(e_of_n)`, `rec6`.
  - Third: `share_ipf(p: &[f64; 8])`, `share_chain(p)` (closed form `H(p_12) + H(p_23) - H(p_2) - H(p)`), `data_ceiling(p)`, `s_total(p)`, `corr3(p)`, `record_triple(k, places, mu, n, basis)` (three A1 dilations on system (x) 3 qubits, 16x16 complex), `projective_triple(k, places, n)`, `class_xor_triple(m32_list, w)`, `word_states()`, `groupings(5, 3)`, `orbit_charge_cov`, `lock_family(mu)`, `lock_share_closed(mu)`, `h_b(w)`.
  - `Plant` enum (as `held_charge::Plant`) for the faults of section 14.
- `engine/crates/holon-closure/src/held_charge.rs`: new sibling `p_modes_strength(ks, places, t_n, d, n, threads, s: &dyn Fn(usize, usize, f64) -> f64)` where `s(t, mode, place)` multiplies `h_t` (the `t` argument is new: C5b's width is a function of the beat index). The default `s = 1` reproduces `p_modes` bit for bit (G-R4a). No staked file changes; `holon-baryo/src/walk.rs` is pinned by a declaration and stays byte-identical.
- `engine/crates/holon-closure/examples/read1.rs` (new): gates, Part A reprint, CAL-1, the five numbers per rule, the lines, the dose line, plants.
- `tools/read1_inventory.mjs` (new): the inventory grep tool of G-INV. It reads the file column of section 3 from this document's table (so the table and the tool cannot drift), runs the `grep -rn -E` of G-INV over `engine/`, applies the allowlist, and compares the two sets; exit 0 only on equality.
- `walk.rs` header: a wording-only edit (coin then shift) outside this stake.

**Parameter points (staked).**
- C1F, C1Fs, C1Fz: per read, `N_r = 1`, at `g` in `{0.003, 0.007}` and at the matched scale `g_m` (solved). Three places `{1, 8, 15}` and all 14 places for `S`.
- C1P: `g` in `{0.003, 0.007}`, `N` in `{3, 5}`, ramp `tau = 16`, `N_eff = N + 8.5`; the 84 non-edge patterns, equal weights, partner in `u_+` at the edge. Why these: off the reviewer's `g = 0.002`, `N = 4, 6`; `N = 3, 5` give `N_eff` 11.5 and 13.5, ratio `1.174`, in which a pure quadratic law gives `1.378` and a semigroup gives `1.174`, separated by `0.2` against a resolution of `1e-9`.
- C2: `eps` in `{0.0125, 0.025, 0.05}`, `tau` in `{1, 2, 4, 8, 16}`, the 100-pattern set of section 5.
- C3: the 32-lattice integer and half-offset 16-lattice.
- C4: `a` in `{0.8, 0.6}`, state `(1, i)/sqrt2`, `t < 300`, `A(t)` at `t` in `{32, 64, 128}`. Why: off the reviewer's `a = 0.9`, and at `0.7`, `0.5` they computed off-point; `0.8`, `0.6` are untouched.
- C5b: `A` over the 84, aligned preparation plus 100 random-phase draws, `N = 0..8`, `w = 0.0409`.
- Third: `n_g`, `h = 0.02` per read, places 5, 10, 15; the 84; the word's 16 states; the 28 orbits.
- Dose line: `T` in `{512, 1024}` (ladder), the schedule `h_t`; each rule at its matched scale.

**Cheap first run (before the full run; its result opens the full one).** (1) all gates of section 13 and all plants of section 14 (any red: B0, stop); (2) the Part A reprint of section 7; (3) CAL-1 (below); (4) the five numbers for C1F, C1Fs, C1Fz at `g` in `{0.003, 0.007}` and at `g_m`, with `a(g, k, p)` per pattern and PC-1, PC-2; (5) C2 reprint and PC-4; (6) C3; (7) C5b with PC-5, PC-8, the `Rec6` and `R6`; (8) the third's instrument checks and PC-7; (9) C4's closed-form `m(0)`, `m(pi)` and PC-6. These need no `p_modes` run and no ladder.
**Full run.** The C1P windows (PC-3), the dose line (`p_modes_strength` on the 4,096 flavour modes at the ladder of `T`), the lines W, S, TILT, B, K, REC, SIZE, THIRD, DIL, DEC-RULE and DEC-DOSE, the plants again. The full run starts only if the cheap run is green and G-BAR holds on the printed values.
**CAL-1 (calibration, before any rule is scored).** On the banked `E` (C0): plant `rho` in `{1e-6, 1e-5, 1e-4, 1e-3}` and plant a place law `S` in `{1e-4, 1e-3, 1e-2}` through `p_modes_strength`; read `F(5)`, `F(10)`; print `sigma_rho`, `sigma_S` and the effect thresholds `B3/sigma`. These numbers are printed in the run header; they enter no bar of DEC-RULE.

**What each branch opens** is stated at the end of section 11.

## 13. Gates (any red: branch B0, nothing is read). Each with its bar, the derivation of the bar, and the plants of section 14 that convict it

Rounding model of section 2.1 throughout: `1.1e-16` per flop, 8 flops per sub-step product, 15 sub-steps per beat.

| gate | statement | bar | derivation of the bar | plants |
|---|---|---|---|---|
| G-INV | the set of files the grep finds equals the table's file set | exact set equality | a file in one set and not the other is a read site the table misses or a table row with no site | 01, 02 |
| G-K | the Kraus action on a Bloch vector equals `held_reads::read_matrix(n, e)` entrywise, for `e` in `{exp(-0.02), exp(-0.005859), 0.5, exp(-(2 + 1/512))}` and `n` in `{chi_axis, (1,1,1)/sqrt3, e_1}` | `5e-15` | each entry is at most 8 multiply-adds: `8 x 1.1e-16 = 9e-16`; the bar is `5.6` times that | 03 |
| G-D | `U^dagger U - 1` below `5e-15`; the reduced map equals `E` | `5e-15` | a 4x4 complex product is 16 multiply-adds per entry: `1.8e-15`; the bar is `2.8` times that | 04, 05 |
| G-E | `<R_+|R_->` of reader states of bias `mu` equals `sqrt(1 - mu^2)`; the reduced map of the dilation equals `E(sqrt(1 - mu^2), 0; n)` | `1e-15` and `5e-15` | two-component overlap, 4 flops; as G-D | 38 |
| G-SA | the banked read matrix is symmetric (`rho = 0`) | `1e-15` | an entry of `read_matrix` is `e delta + (1 - e) n n^T`, at most 3 flops: `3.3e-16`; the bar is `3` times that; the banked record: `0` and `1.1e-19` (`FRAME_DERIVE1_RESULTS.md` A1) | 06 |
| G-R3 | `(exp(-h) - e_Cayley)/exp(-h) / (h^3/12)` lies in `[0.9994, 1.0006]` for `h` in `{0.005859, 0.02}` | `6e-4` | the next term is `0.15 h^2` of the leading: `6e-5` at `h = 0.02`; the bar is `10` times that | 07 |
| G-R4a | `p_modes_strength` with `s = 1` equals `p_modes` bit for bit (`f64::to_bits`) | bit identity | same arithmetic path; any change of `s` by `1e-7` changes the last bits of `exp(-h s)` | 09 |
| G-R4b | the instrument reproduces HELD-READS-1 G1 (`F(5) = 0.333334`, `F(10) = 0.666666`) and ABSORB-1 A0 (`D(15) = -8.818109e-2`, shares `0.333129`, `0.666519`) | `2e-6`, `5e-9`, `5e-7` | the printed half-units: `5e-7` of six figures (four times it, `2e-6`, as in HELD-CHARGE-1); `5e-9` of the seven-figure `D(15)`; `5e-7` of the six-figure shares | 08 |
| G-T1 | the partner's scaled beat equals `q_P(S_a k)` (DRIFT-1 G-T1) for the 84, `g` in `{0.003, 0.007}`, three axes | `1e-15` | a quaternion of 4 components after 15 products: `15 x 8 x 1.1e-16 = 1.3e-14`; the DRIFT-1 gate used `1e-15` on a normalised quaternion (error `2e-16` by renormalisation); this bar is that of DRIFT-1 | 11, 12 |
| G-SIGMA | `k.v`, the beat period and `omega` equal on each of the 28 sigma-orbits | `1e-12` | `k.v` is a sum of 3 products of values each good to `1e-14` | 11 |
| G-A2 | the closed form `e = sqrt(cos^2 theta + m^2 sin^2 theta)`, `rho = arctan(m tan theta)` equals the 4x4 joint evolution for `m` in `{0, 0.3}`, `theta` in `{0.2, 0.5}` | `1e-14` | 4x4 products, 16 flops per entry, `1.8e-15`, bar 5 times | 21 |
| G-A3 | with `s_k` in `{1, 1/P_k, |v_k|}` each of the 28 orbits read at the words 5 and 10 gives `1/3` and `2/3` | `max(2e-6, 10 rem)` (HELD-CHARGE-1 section 8) | the ladder disagreement `rem` is the measured error of the thirds; the bar is `10` times it and not below `2e-6`, four times the print half-unit | 10 |
| G-A4 | the engine's state-propagated overlap `Z_k` equals the quaternion form `q_0 + i (q_vec . u_hat)` of A4, for the 84, `g` in `{0.003, 0.007}`, one read (C1F), and the exact character function at `N_eff` for C1P | `1e-14` (one read), `3e-13` (`N_eff <= 17.5`) | one read: 15 sub-steps x 8 flops x `1.1e-16 = 1.3e-14`, bar equal to it; `N_eff` reads: `17.5 x 1.3e-14 = 2.3e-13`, bar `3e-13` | 13, 14, 25 |
| G-AG | the engine's `a(g, k, p) = 1 - |<u(+g)|u(-g)>|` from state propagation equals the eigenvector overlap from a 2x2 diagonalisation | `1e-12` | the eigenvector of a unit quaternion has error `eps_mach / gap`; the smallest beat gap `omega` for the 84 is `pi/3`, so `1e-15`; bar `1e-12`. This is independent of G-A4 (the gate does not include `a(g)` in its tolerance: finding 4) | 26 |
| G-GAMMA1 | C1F: `gamma = 1` in the total exposure, at `N` in `{1, 2, 3, 4}`, tested at the matched scale (width `0.02` per read) and at the staked small-`g` points | `1e-9` at the matched scale, `1e-8` at the staked small widths | the product of `N` equal factors: `ln e_tot` has error `N x 3e-14`; the slope over `ln(N ratio) >= 0.28` has error `3e-14 / (width x 0.28)`: `5e-12` at width `0.02`, `1.5e-9` at the smallest staked width `7.2e-5`; each bar is above its floor (`200` and `7` times at the two points) | 22 |
| G-RAMP | `sum_{t=0}^{tau-1} (t+1)/tau = (tau + 1)/2` exactly (`8.5` at `tau = 16`); and the engine's drive at each beat equals `eps (t+1)/tau` | `1e-15` | exact arithmetic of a sum of 16 terms | 15, 25 |
| G-PREP | the C1 partner is in `u_+` of the undriven beat at the edge before the drive: `|<u_+|psi>| >= 1 - 1e-12` | `1e-12` | the eigenvector error `1e-15` plus rounding `1e-14` | 23, 24 |
| G-PLACE | a planted place law `s(p) = 1 + 0.1 p/15` (the `WidthByPlace` plant of `held_charge.rs:451`) is measured as `S = 0.0933` (`p = 14`) by the instrument's S routine | `1e-9` | the routine's resolution (section 2.1); the planted value is a closed form | 19 |
| G-A6 | `R_k` at place `p` of the beat equals `eps^2 |k_a <u_-(p)|d_a u_+(p)>|^2` at `eps = 0.0125` | `3 x (eps)^2 = 4.7e-4` relative | the next order in `eps` is `O(eps^2)` of the leading term; the bar is `3` times the coefficient measured by DRIFT-1 G-TB (the banked gate's own bar is used where it states one) | 20 |
| G-B2 | the instrument's `Mean`, `sd`, `Var`, `18 Var`, the exact `g*` (`0.049917`), the C2 `gamma` and `Q`, the C3 fraction, `omega(0)`, `omega''(0)` equal section 7 | `1e-6` relative on the banked-derived values; `1e-5` relative on `g*` | the banked output is printed to six figures: half-unit `5e-7` relative; the `g*` bar `1e-5` exceeds the `3e-6` mismatch that a rounded `0.049783` would carry (review finding 8: print more digits or use `1e-5`) | 16 |
| G-C0 | the instrument reproduces `(rho, S, gamma, Q, R6) = (0, 0, 1, 1, 1)` for C0 at the bars of section 2.1 | `1e-9, 1e-6, 1e-6, 1e-6, 1e-6` | section 2.1 | 47 |
| G-Q | a uniform width gives `Q = 1`; a width `x 1.2` on period-6 modes gives `Q = 1.2` | `1e-12` | the mean of a ratio of 42 values good to `1e-14` | 48 |
| G-C3 | `Q = 2` exactly; `1552/32768 = 0.047363` to `1e-6`; the returning set is sigma-closed | `1e-12`; `1e-6` | identity of the definition; print half-unit | 17 |
| G-COIN | `Walk` at `a = 0.9`: the norm is `1 +- 1e-12` at `t = 255`; `<x^2>/t^2` within `2 %` of `0.564110` (the bar of `tests/walk.rs`, `the_spread_is_konnos`); the light cone holds | `1e-12`, `2 %` | the walk is unitary; the Konno bar is the test's own | 49 |
| G-COIN-ORDER | the first three frames of `rho_chi(t)` for the staked state equal their closed form for the order coin-then-shift | `1e-12` | closed form of 3 products of 2x2 matrices, rounding `1e-15`; the other order differs by the coin conjugation, `O(b) = 0.4359` | 18 |
| G-M | `m(0)`, `m(pi)` from the 2x2 band projectors equal the amplitude-weighted `rho_chi` interband element from the simulation at `t = 1` | `1e-12` | the closed form against an exact simulation of one frame | 18 |
| G-OMEGA | for each of the 84, `|omega - pi/3| < 1e-9` (period 6) or `|omega - 2 pi/3| < 1e-9` (period 3); the class counts are 42 and 42 | `1e-9` | `omega` is `atan2` of a unit quaternion's parts; the banked period test uses `1e-10` on `n omega` (`PERIOD_TOL`), so `omega` is within `1e-10/3`; the bar `1e-9` is 30 times | 27, 40 |
| G-A8 | the Bloch length of one mode over 64 beats equals its start | `1e-12` | `64 x 15 x 8 x 1.1e-16 = 8.4e-13` | 32 |
| G-REC | for every `A` and `N` in `0..8`, `|Z_A(N+6) - Z_A(N)| < 1e-12` (aligned preparation) | `1e-12` | per pair `6 x 15 x 8 x 1.1e-16 = 8e-14`; the weighted mean over 84 partners has error of the same order (not 84 times it, review C5-10); the bar is `12` times | 27, 33 |
| G-FORM | `|Z_A(N)|^2 = z_s^2 + z_o^2 + 2 z_s z_o cos(N pi/3)` AND `arg Z_A(N) = sigma arctan( z_o sin(N pi/3)/(z_s + z_o cos(N pi/3)) )` with `sigma` the sign by class, to the engine's `Z_A`, with `z_s`, `z_o` computed independently from the class sums | `1e-12` | rounding `8e-14`; the arg test is what convicts an exchange of `z_s`, `z_o` (`|Z|^2` alone is symmetric) | 29 |
| G-CAB | the engine's `c_AB` equals the independent closed-form spinor overlap at the read cell | `1e-12` | a 2-component overlap after 15 products | 30 |
| G-W84 | the weight set of C5b is 42 + 42, includes `A`, each `w_B = 1/84` | exact | counting | 31 |
| G-PREP5 | `arg Z_A(0) = 0` for the aligned preparation | `1e-15` | a sum of non-negative reals has arg exactly 0 | 28 |
| G-C5C1 | C5a with the pattern's own branch as partner equals C1 | `1e-12` | | 50 |
| G-DIL-C5 | A1's dilation with reader states `sum_B sqrt(w_B)|B>|psi_B(N)>` is unitary and reduces to the engine's `E(|Z|, arg Z)` | `5e-15` | as G-D | 34 |
| G-WPOS | the C1Fs and C1Fz weights are nonnegative and sum to 1 | `1e-15` | arithmetic of 84 terms | 46 |
| G-BAR | before any rule is scored: for each number, floor `<` bar `<` `s_min / 10^3` on the printed values of Part A and CAL-1; a candidate whose value on a number lies between floor and bar is declared INDISTINGUISHABLE from banked on that number | inequality | section 2.1 | 44 |
| G-NZ | every number of every rule is computed from at least one read; a count of reads of zero reports FAIL for the rule, never pass | exact | counting | 43 |
| G-FREE | at the diagonal read axis all 84 records are iid and `share = 0` to `1e-12`; at `n_g` the free set is empty | `1e-12`; exact | the free sets are geometry (`held_reads.rs:385-390`) | 45 |
| G-PAR | the planted parity triple gives `share_ipf = ln 2`; the planted independent triple `0` | `1e-12` | one IPF step; `H(q) = 3 ln 2`, `H(p) = 2 ln 2`; rounding `4e-16` | 35 |
| G-HB | `share_ipf` of the XOR triple with weight `w` equals `h_b(w)` for `w` in `{0.0409, 0.25, 0.5, 0.00288}` | `1e-10` | IPF convergence `1e-14` per marginal times `|ln p|_max` (`p >= 1e-3`) | 51 |
| G-LOCK | `share_ipf(p_mu)` equals `0.5 [(1 + mu) ln(1 + mu) + (1 - mu) ln(1 - mu)]` for `mu` in `{0.1, 0.198017, 0.5, 0.9}`; the pair marginals of `p_mu` are uniform | `1e-12`; `1e-15` | closed form against IPF started from the uniform fixed point (one step); marginals exact | 37 |
| G-CAP | on `10^3` random states on 8 outcomes: `share_ipf <= ln 2 + 1e-11`, `<= data_ceiling + 1e-11`, `>= 0` | `1e-11` | IPF to `1e-14` marginal error gives an entropy error `8 x 1e-14 x |ln p|_max`; at `p >= 1e-6` that is `1.1e-12`, above the draft's `1e-12` (review T9); the bar `1e-11` is `9` times; states with an entry below `1e-6` are excluded | 36, 52 |
| G-IPF | the returned `q` reproduces the three pair marginals of `p` | `1e-12` | convergence `1e-14` | 36 |
| G-A13 | for a random 3-step Markov chain `share_chain = 0` and `share_ipf` agrees with it; for a non-chain `share_chain != share_ipf` | `1e-11` | `share_chain` is a closed form (no IPF) to stay valid where a chain has zero transition probabilities; IPF agrees to its convergence | 39, 53 |
| G-REC3 | for the weak-record triple the three pair correlations equal `mu^2 <sigma_n(i) sigma_n(j)>_sym` computed independently from the 2x2 products, and `E[b_1 b_2 b_3]` differs from the pair-reconstructed value by a nonzero amount (printed) | `1e-12` | 16x16 complex arithmetic: 16 x 3 multiply-adds per entry per factor, six factors, `5e-15`; bar `1e-12` | 39 |
| G-DIL3 | the three-reader whole `U^dagger U - 1` below `5e-15` | `5e-15` | `16 x 3` multiply-adds per entry per factor, six factors | 04 |
| G-WORD | the 16 words: every pair of the five bits has `corr = 0` and zero mutual information, `H = 4 ln 2`; the 10 triples have `share < 1e-12`; the 25 groupings have `share = ln 2` to `1e-12`; the `(T3, Y)` multiset equals FRAME-SIXTEEN-1's | `1e-12`; exact | enumeration | 41 |
| G-ORBIT | over the 28 orbits, `F_k(5) + F_{sigma k}(5) + F_{sigma^2 k}(5) = 1` and at 10 likewise; the slot assignment is `(k, sigma k, sigma^2 k)`; at least one pair has `|rho| >= 1/2` (A16) | `max(2e-6, 10 rem)` | HELD-CHARGE-1's bar | 42 |
| G-CAL | CAL-1's sensitivities are finite, positive for `rho` and `S`, and the planted values are recovered by the instrument's `rho` and `S` routines | `1e-9` | section 2.1 floors | 54 |

## 14. Plants (each deliberate fault is a code path in the `Plant` enum; each must turn the named gate red; every plant is a run after the gates and the rest)

| id | planted fault | function or file in which it is planted | gate that convicts it | why an honest instrument convicts it |
|---|---|---|---|---|
| 01 | a stub file containing `(-h).exp()` placed under `engine/` outside the table | `tools/read1_inventory.mjs` input tree | G-INV | the grep set has a file the table lacks |
| 02 | the `dial3.rs` row removed from the table | the table read by the tool | G-INV | the grep finds `dial3.rs:32`, which the table lacks |
| 03 | `K1 = sqrt((1 + e)/2) sigma_n` | `read::kraus_apply` | G-K | the action differs from `read_matrix` by `O(1)` (trace not preserved) |
| 04 | the dilation's `V` rotated by `beta = arccos e` instead of `2 arccos e` | `read::dilate` | G-D (and G-DIL3 for the three-reader form) | the reduced coherence is `sqrt((1 + e)/2) = 0.995037` against `e = 0.980199`: `0.0148`, nine orders above `5e-15` |
| 05 | the dilation with a complex `V` (phase `0.1`) | `read::dilate` | G-D | the reduced map has `rho != 0` (about `0.1`); the symmetric `E` is off by `O(0.1)` |
| 06 | a rotation by `1e-3` about `n` in the matrix used for `E` | `read::channel` (plant copy of `read_matrix`) | G-SA | the matrix is asymmetric by `1e-3`, twelve orders above `1e-15` |
| 07 | the Cayley width written `(1 - h)/(1 + h)` | `read1r` reference in the instrument | G-R3 | `(1-h)/(1+h) = exp(-2h - ...)` differs from `exp(-h)` at order `h` (`0.02` relative), not `h^2`; the ratio to `h^3/12` is `3 x 10^4`, far outside `[0.9994, 1.0006]` |
| 08 | the Cayley form used in the schedule but gated as `exp` | `held_charge::p_modes_strength` call site | G-R4b | the relative width change is `h_t^2/12`, `1.3e-6` at the schedule's mean `h_t = 0.0039` (`T = 512`); `D(15)` moves by about that relative amount, 23 times the print half-unit relative to `8.8e-2` (`5e-9/8.8e-2 = 5.7e-8`) |
| 09 | `p_modes_strength` default `s = 1.0000001` | `held_charge::p_modes_strength` | G-R4a | `exp(-h s)` differs from `exp(-h)` in the low bits; the bit comparison fails (the numeric difference in `D(15)`, `6e-8` relative, is below the digits and is not the conviction) |
| 10 | strength scaled on mode index `s_k = 1 + idx/4096` while labelled sigma-invariant | the `s` closure of the A3 gate | G-A3 | orbit members differ in index by up to thousands, so their strengths differ by `O(1)`; thirds move by `O(0.1)`, above `max(2e-6, 10 rem)` |
| 11 | a single-axis vertex labelled isotropic | `read::imprint_z` (`axes = [1]`) | G-T1 and G-SIGMA | the scaled beat is not `q_P(S k)` for the isotropic `S` (`O(g) = 3e-3` apart); `k.v` is not orbit invariant |
| 12 | the vertex scaled as `(1 + g)^2` | `drift::scaled` call in `imprint_z` | G-T1 | the beat differs from `q_P(S k)` by `2g` |
| 13 | the partner's two branches given the same `g` (no sign) | `read::imprint_z` | G-A4 | `Delta = 0`: `-ln e = 0` against `9.5e-3` (C1P `g = 0.003`, `N = 3`) |
| 14 | `rho` reported from `Re Z` instead of `arg Z` | `read::ensemble_z` | G-A4 (rho) | `rho = 0` against `-0.0313` |
| 15 | the ramp made 2 beats and labelled 16 | `drift::ramp` argument | G-RAMP | `sum (t+1)/tau = 1.5` against `8.5` |
| 16 | the two edge patterns of the 108 (24 edge) left in the ensemble | ensemble construction | G-B2 | `Mean`, `sd` differ from `-0.151150`, `0.666237` |
| 17 | C3's width taken from the frame period instead of the beat period | `read::return_width` | G-C3 | `Q` and the returning count differ (`1,552` becomes the frame census) |
| 18 | the coin read after the shift instead of before | `read::coin_chirality` | G-COIN-ORDER (and G-M) | the first frames of `rho_chi` differ by the coin conjugation, `O(b) = 0.4359`, against `1e-12` |
| 19 | `p_modes_strength` ignoring the place argument (place 0 used) | `held_charge::p_modes_strength` | G-PLACE | the planted `S = 0.0933` is measured as `0` |
| 20 | C2's switch applied at the beat edge while labelled place `p` | `read::band_read` | G-A6 | `R_k(p)` differs from the closed form at place `p` by `O(1)` for non-symmetric patterns |
| 21 | the partner polarisation `m = 0.3` while labelled `0` | `read::imprint_z` | G-A2 | `rho = arctan(0.3 tan 0.5) = 0.16` against `0` |
| 22 | one read of the C1F run given `N_r = 2` | `read::ensemble_z` | G-GAMMA1 | the product of unequal factors: the slope of `ln(-ln e)` between `N = 1` and `4` is off `1` by `0.1`, against `1e-9` |
| 23 | the partner prepared in `u_-` | `read::prepare_partner` | G-PREP | the overlap with `u_+` is `0` |
| 24 | the partner prepared in an equal superposition of the bands | `read::prepare_partner` | G-PREP | the overlap with `u_+` is `0.707` |
| 25 | `N` counted without the ramp phase (`N_eff = N`) | `read::n_eff` | G-A4 and G-RAMP | `-ln e` differs by the factor `(13.5/5)^2 = 7.3`, against `3e-13` |
| 26 | `a(g)` dropped (phase-only `e` reported) | `read::ensemble_z` | G-AG | `e` differs by `a(g) >= 4e-5` at `g = 0.003`, against `1e-12` |
| 27 | C5's partner phase taken as `omega` of the frame, not of the beat | `read::pair_z` | G-OMEGA and G-REC | frame half-angles are not multiples of `pi/3`; recurrence at 6 beats fails |
| 28 | pair phases random while labelled aligned | `read::pair_z` | G-PREP5 | `arg Z_A(0) != 0` |
| 29 | `z_s` and `z_o` exchanged for the period-3 `A` | `read::class_sums` | G-FORM (the `arg` test) | `|Z|^2` is unchanged by the exchange but `arg Z` differs from the engine's, by `O(1)` for `z_s != z_o` |
| 30 | the spinor overlap `c_AB` set to `1` | `read::pair_z` | G-CAB | the engine's `c_AB` differs from the independent closed form by `1 - |c_AB| = O(0.1)` or more |
| 31 | `B` ranging over the other class only | `read::pair_z` | G-W84 | the weight set is 42 only; `A` not included |
| 32 | a single-mode state evolved with a non-unitary step (a read of `h = 0.02` inside the beat) | `read::bloch_length` plant path | G-A8 | the Bloch length falls by `0.02 sin^2(theta)` per beat |
| 33 | the window taken as 5 beats where 6 is staked | `read::rec6` | G-REC | `e(N+5) != e(N)`; the check fails to find equality |
| 34 | the C5b dilation with reader states unnormalised | `read::dilate` (C5b form) | G-DIL-C5 | `U^dagger U - 1` is `O(1)` |
| 35 | the planted parity triple built with an AND instead of XOR | `read::class_xor_triple` plant source | G-PAR | the pair marginals are not uniform; `share_ipf < ln 2` |
| 36 | `share_ipf` iterates only two of the three pair marginals | `read::share_ipf` | G-IPF and G-CAP | the returned `q` misses the third marginal; the share is overstated above `data_ceiling` on correlated states |
| 37 | the lock family built as `(1 - mu) parity + mu uniform` | `read::lock_family` | G-LOCK | `share(mu)` becomes `share(1 - mu)`: at `mu = 0.198017` it reads `s(0.801983) = 0.3705` against `0.019735` |
| 38 | `e` taken as `1 - mu` instead of `sqrt(1 - mu^2)` | `read::record_triple` reader states | G-E | `1 - mu = 0.801983` against `sqrt(1 - mu^2) = 0.980199`: `0.178` apart |
| 39 | a projective read labelled weak in the record triple (the system collapsed between reads) | `read::record_triple` | G-REC3 and G-A13 | the pair correlations are not `mu^2 <sigma sigma>` (they are `<sigma sigma>`-collapse values); the record is a Markov chain with `share = 0` against the weak-record triple; G-A13's non-chain check sees `share_chain != share_ipf` |
| 40 | the class XOR computed from the frame period instead of the beat period | `read::class_xor_triple` | G-OMEGA | the classes are the frame census, not 42 of period 3 and 42 of period 6 |
| 41 | the word's parity taken odd | `read::word_states` | G-WORD (the `(T3, Y)` multiset check) | `H = 4 ln 2` holds for odd parity too; the multiset differs from FRAME-SIXTEEN-1's |
| 42 | the member charges read at place 7 instead of the words | `read::orbit_charge_cov` | G-ORBIT | the orbit sum is not `1` at a place that is not a word |
| 43 | a rule with zero reads reported as pass | `read1.rs` scoring | G-NZ | the read count is `0`; the rule must FAIL |
| 44 | the `rho` bar set to `1e-3` (above `s_min = 1.27e-4`) | `read1.rs` bar table | G-BAR | bar `>` `s_min / 10^3`: C1Fs would pass by tolerance |
| 45 | `n_g` replaced by the diagonal axis while labelled generic | `read::record_triple` | G-FREE | the free set is 84, not 0; the records are iid |
| 46 | C1Fz with a negative weight allowed | `read::weights_zero_rho` | G-WPOS | a weight `< 0` |
| 47 | C0 with `h = 0.02 (1 + 0.01 N)` (a width that depends on exposure) | `read::channel` | G-C0 | `gamma` is off `1` by `0.01`, against `1e-6` |
| 48 | widths `x 1.2` on period-6 modes | `read::channel` | G-Q | `Q = 1.2` against `1` |
| 49 | the coin replaced by the non-unitary `[[a, b], [b, a]]` | `walk` plant copy | G-COIN | the norm drifts away from `1` by more than `1e-12` within 255 frames |
| 50 | C5a with a different pattern's branch as partner | `read::pair_z` | G-C5C1 | `Z` differs from C1's |
| 51 | `h_b` in base 2 | `read::h_b` | G-HB | the value differs by the factor `1/ln 2` |
| 52 | IPF started from a non-uniform state and not run to convergence | `read::share_ipf` | G-CAP | the share exceeds `ln 2` or `data_ceiling` on some states |
| 53 | a non-chain triple passed to `share_chain` as a chain | `read::share_chain` | G-A13 | `share_chain != share_ipf` for the non-chain (the weak-record triple) |
| 54 | `rho` not applied in CAL-1's planted series | `read1.rs` CAL-1 | G-CAL | `sigma_rho = 0` |

## 15. What is NOT claimed

- A derivation of `h = 0.02`, `kappa = 0.0358` or any banked scale. Each rule has a free scale; the banked scale is an input.
- That nature's reader is one of the listed rules. DEC-NONE is a recorded outcome; the candidates are the ones the engine can compute.
- That a vertex, a band trace, a return, a coin or an interference is a bench device; all are operations on the engine's walk.
- That the banked flavour carrier and the spinor are one object; they are two (DRIFT-1 C-F). C1 to C5 are read on the spinor's own Bloch vector (R3) for the free-set check and on the flavour vector (R1) in the dose line.
- That the third is what nature reads with, that `0.9578 ln 2` of the ceiling at the banked total width means anything (arithmetic on a schedule's design constants), that the CELL-1 `ln 2` is a third, or that the charge thirds are a parity third.
- A claim for a thermal bath or a real reader of the standard model; the `kappa ~ y^2` shape of R5 is not a premise.
- A sudden turn-on as a physical switch: `R_k` is the walk's own band split (R9).
- That the preparation of C5b is the walk's: it is a stated preparation.

## 16. Values the run prints

The inventory file list found by G-INV; the dependence matrix with, for each rule, which banked results are unchanged and the factor on each that changes; the five numbers for every rule and variant at the staked points and at the matched scale; `a(g, k, p)` per pattern; `g_m` per rule and the rotation `rho` there; `N_eff`; `Rec6`, `Rec6_sg`, `R6`; for each rule its register, its recurrence number (first `N` after the fall at which `e(N) >= 0.99`, printed only at the matched scale), and the unitarity check of the whole; the frame at which `A(t)` first returns above half its value at `t = 32` (C4); `m(0)`, `m(pi)`; `z_s`, `z_o`, `e(0)`, `e(3)` per `A` (median and range) and `w` that gives `1 - e(1) = 0.0198013`; the lock-family and IPF shares; the CAL-1 sensitivities and effect thresholds; the returning fraction of the half-offset 16-lattice under beat P; the DEC-RULE and DEC-DOSE branches and every line.

## 17. Open choices of V1, C5 and C5T, closed

V1: (1) partner set: the 84 non-edge held patterns, equal weights; occupation weights are READ-2. (2) vertex axes: all three alike. (3) coin order: coin then shift, as the code and the kernel (`10_walk.wat:63`); the `walk.rs` header is fixed by a wording-only edit. (4) `drift.rs` dependency: `r_k` restated in `read.rs`; G-TB against the banked values. (5) C2's place of the switch: stated as a bound (PC-4). (6) baryogenesis row: shapes only, in the dependence matrix.
C5: (1) preparation: aligned staked, random reported. (2) partner set: all 84 with equal weights, `A` included. (3) bands: both partners in the `+` band. (4) read place: the beat's edge; place dependence is `S`, measured. (5) C5a: a null rule, excluded from DEC-RULE.
C5T: (1) triples: T-a1, T-a2 (with `n_g` and the symmetric basis), T-c, T-c5, T-q; T-b as an instrument check. (2) T-b's sampling rule: independent uniform over the 84, instrument check only. (3) grouping of T-c5: any of the 25. (4) DEC-THIRD: DIAG by prediction; a positive branch exists (FIX).

## 18. Review findings and where each is applied

`REVIEW_V1.md` (V1 section 1 to 20 and notes; C5 addendum C5-1 to C5-11 and the closing section; C5T addendum T1 to T9 and notes). "Applied" means the text of this document carries the correction; "Moved" means the item left Part C for Part A or a gate; "Deleted" means removed.

| finding | where applied |
|---|---|
| V1 1 (headline false, inventory incomplete; `persists` is the spinor's own Bloch vector; WAT walk; `50_exact.wat:30`; the reset; missing sites) | section 3: the reviewer's headline wording quoted; every missing site added with file and line (R0 WAT copies, R1b examples, R3, R4 `read1r.rs:152,180` and `a0_read1r.wat`, R5 `lib.rs:580`); the reset and `50_exact.wat` listed as non-reads; G-INV is a grep with set equality |
| V1 2 (partner undefined; A4 only for an eigenstate; G-W, P5, plant 9 vacuous; P2's N) | section 5 C1 (partner prepared in `u_+` at the edge); premise of whole periods deleted; G-PREP and plants 23, 24; staked `N` are `3, 5` with `N_eff` |
| V1 3 (ramp phase uncounted) | section 5 C1 ramp paragraph: `N_eff = N + (tau + 1)/2 = N + 8.5`; G-RAMP; plants 15, 25; section 7 tables in `N_eff` |
| V1 4 (`a(g)` misderived and bounded by TB2) | section 5 C1 branch overlap: from the eigenvector overlap, independent of ramp and of `N`, factor from `+-g`; `c_a = 6.2` (arith); PC-1; G-AG independent of G-A4; plant 26; the 0.1 factor dropped |
| V1 5 (P7 false) | section 5 C1Fs: `rho = O(g^3 kappa_3)` remains; section 7 values `8.3e-8` to `2.06e-4`; C1Fs fails `rho` and `S` (DEC-RULE prediction); C1Fz added so that a C1 rule can pass `rho` |
| V1 6 (A7/P10/line K false for the coded state) | section 5 C4 (initial-state dependence, `m(0)`, `m(pi)` from closed form, G-M), A7, PC-6, Line K with exponent-consistent edges, "unless K-EXP" deleted, C4 excluded from DEC-RULE with the reason |
| V1 7 (DEC can only return NONE; replace by the dose line) | section 11: DEC-RULE (three total branches, positive finding possible, stated pre-prediction NONE), DEC-DOSE (matched scale, `p_modes_strength` with `s(t, mode, place)`, DOSE-KEEPS, DOSE-SHIFT, DOSE-NEAREST), C0 excluded; bars derived in section 2.1 and CAL-1 |
| V1 8 (G-B2, G-R4, G-COIN, plants 14, 16, 18, G-SA, A2/A5/A6/A7, G-A3 36 vs 28, plant 4's reason) | G-B2 bar `1e-5` on `g*` and the exact `g* = 0.049917`; G-R4a bit identity and G-R4b numeric; G-COIN-ORDER (plant 18) and G-PLACE (plant 19, 20); G-SA plant 06; G-A2 plant 21, A5 G-GAMMA1 plant 22, A6 G-A6 plant 20, A7 G-M; G-A3 28 orbits; plant 07's reason is order `h` |
| V1 9 (predictions decided by definition) | section 10 table: every V1 prediction listed with its fate |
| V1 10 (C2 is not a channel) | section 5 C2: `rho` undefined, scores FAIL; system, reader, and register stated |
| V1 11 (C2's pattern set is not the 84) | section 5 C2: the 100-pattern set named |
| V1 12 (`Q` statistic ambiguous) | section 2: mean ratio per `eps` stated; median printed, not scored; section 5 C2 values |
| V1 13 (K5 contradicts DEC) | section 4: K5 scored; `Q` is one of the five numbers |
| V1 14 (P8 "all three parts") | section 10: P8 split into Part A (`gamma`, `Q`, at three `eps`) and PC-4 (`S`) |
| V1 15 (recurrence number undefined at the staked points) | section 5 C1 and section 16: printed only at the matched scale; reported only, no branch uses it |
| V1 16 (P5's `0.03` edge rests on the tilt; open choice 5) | PC-2 rewritten on the eigenvector overlap, upper edge `c_a/(7.98968 + c_a) = 0.52`; PC-4 stated as a bound |
| V1 17 (A5 exponent) | A5: exponent 1 in `N_r` per beat, 2 per read |
| V1 18 (A2 wording) | A2: "mixture with `sigma_z^P` polarization `m`" |
| V1 19 (open choices 1 to 6) | section 17 |
| V1 20 (C1 `kappa ~ y^2` does not discriminate) | section 5 C1: dropped as a convergent form; printed only in the dependence matrix |
| V1 NOTE (A1 tautology; only the traced register is non-tautological; `18 Var` etc. reproduce; six distinct values) | section 2 (Dilation) states it; section 5 C1 uses the six values |
| C5-1 (C5b reader inconsistent: `N`-independent and zero for `A != B`) | section 5 C5b: single qubit with a classical ensemble over `B`; reader = ensemble label plus the spinor at one read cell; A10 rewritten; "reduced map is `E(|Z|, arg Z; n)`" kept only as an ensemble average with G-DIL-C5 |
| C5-2 (preparation is not a gauge) | section 5 C5b preparation paragraph; PC-8; random `phi_B` reported; plant 28 |
| C5-3 (plants without a gate; G-FORM phase) | G-FORM tests `arg Z`; G-CAB (plant 30); G-W84 (plant 31); G-DIL-C5 (plant 34); G-PREP5 (plant 28) |
| C5-4 (A8 a definition, three bars) | A8 one bar `1e-12`; P-C5-6 deleted from Part C (section 10) |
| C5-5 (C5a's `e = 1` conflates two things) | section 5 C5a states which `e`; C5a excluded from DEC-RULE |
| C5-6 (A11 decided by non-commutativity; P-C5-4) | A11 stated as a definition-level fact; P-C5-4 deleted; the thirds test is the dose line |
| C5-7 (line THIRD and line C5 gaps) | section 11 Line THIRD, Line SIZE and Line REC are total partitions (TH-REC/ZERO/TINY/BIG; TH-W-MATCH/DIFF; REC-SEP/SAME/OTHER; SIZE-PREP/OFF) |
| C5-8 (P-C5-1 and P-C5-3 first half are gated theorems; second half decided by `|c_AB|`) | section 10: P-C5-1 to G-REC, first half of P-C5-3 to G-FORM; PC-8 normalised by `e(0)`; the `Q = 1` claim is a printed value |
| C5-9 (Rec6 windows inherit V1 errors; monotone fall is not recurrence) | section 2: `R6 = Rec6/Rec6_sg`; section 7 values; Line REC keyed on `R6` at the bar `1e-6` (C1P `>= 5` away) |
| C5-10 (G-REC derivation wrong) | G-REC derivation corrected to `8e-14` per pair, same order for the mean |
| C5-11 (DEC-C5 and undefined entries) | section 2: undefined entry FAILS; a rule must reproduce `1 - e = 0.0198013` at some scale to be scored; C5a excluded |
| C5 closing (can DEC return positive; `s(t, mode, place)`) | section 11 DEC-DOSE with `s(t, mode, place)`; section 12 `p_modes_strength` signature |
| T1 (the `e -> share` map is the lock reader's) | A12: for the parity reader in the computational basis only; `2 mu^6` one-bit bound beside it; "ratio 1" deleted |
| T2 (A15 relabelling; `c` is not the C5b read) | section 8 "Removed"; T-b kept as G-PAR/G-HB; `w = 0.00288` versus `0.0409` stated; TH-W line |
| T3 (P-T8 false) | deleted (section 8 and 10) |
| T4 (plants T5, T7, T8 not convicted; reasons for T3, T4 wrong) | G-REC3 (plant 39), G-WORD multiset (plant 41), G-ORBIT (plant 42); plant 37's number `0.3705`, plant 38's `0.178` |
| T5 (DEC-THIRD only DIAG; non-exclusive) | section 11 Line THIRD: FIX tested first, DIAG requires not FIX; TH-ZERO/TINY partition; the positive comparison is TH-W |
| T6 (T-a2 read axis and record basis undefined) | section 8 triples: `n_g` generic (free set empty), G-FREE for the diagonal; record basis symmetric (Helstrom), `E[b_i b_j] = mu^2 <sigma sigma>_sym`, centered correlation named |
| T7 (the rule table applies T-a2 to rules with no record) | section 8 last sentence: the column kept for C0 only; C2 `mu = 0.18716`, `0.017618` corrected |
| T8 (P-T7 and A16 a theorem plus data) | G-ORBIT; the charge-thirds statement is "a sum lock, pair-visible, not a parity third"; slot assignment stated |
| T9 (G-CAP bar; IPF near zeros; `2 mu^6` at `mu = 0.1079`; banked sum `2 + 1/T`; `share_le_log_card_third`; A14 and P-T6 decided) | G-CAP `1e-11`; G-A13 uses `share_chain`; `3.2e-6`; section 7 `exp(-(2 + 1/512))`; section 8 A14 caution; P-T6 to G-WORD |
| T NOTE (CELL-1; charge thirds; A13 caveat; what C5T adds) | section 8 CELL-1 paragraph and A16; A13's conditions stated; G-CELL moved to an owed item |
| Disclosure (review touched staked points) | header: the dropped points and the new staked points, with the author's own Part A points named as unstaked |
| Three most important fixes (V1; C5; C5T) | all three sets applied as above |

**Finding not fully applied.** (a) The effect bars of the dose line depend on CAL-1's measured sensitivities, which are printed in the run header, not stated here: a stake cannot quote a sensitivity that has not been measured; the rule that fixes them (`B3/sigma`) and their inequality against `s_min` (G-BAR) are stated, and DEC-RULE does not use them. (b) The banked tolerances of the rent and node rows are not restated in this document (RENT-CUT-1 and NODES-READ-1 state their own); the dose line takes them from those files and, where a file states none, uses `10 rem` (HELD-CHARGE-1 section 8). (c) The C5b reader's dilation (G-DIL-C5) is specified only as an ensemble dilation; whether the ensemble label can be given a physical reader register beyond the label is not settled by the stake and is not claimed.
