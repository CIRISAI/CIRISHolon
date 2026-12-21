# TAGGED-RETURN-1: what returns when only the tagged walker is reversed. DRAFT 1, not frozen

DRAFT 1, written 2026-12-21. Not frozen. No staked read has been made. Not reviewed. The freeze commit changes the title's FROZEN mark, `status:` and `frozen_at:` and nothing else.

- Campaign: 148 (e), "Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control." (GANTT G9.)
- Serves: bridge C10–C12 · Row 18 of `conformance/unify/RCA_KERNEL_BRIDGES.md` ("Coarse-grained stress and its response"); campaign 27 (`eta(k -> 0)`); campaign 44 (the finite-density read).
- Kernel tier of the staked reads: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through `engine/kernel/walkers.mjs`.
- Kernel tier of gate G-TR6: `engine/kernel/kernel_reader_simd.wasm` (contract `engine/kernel/SPEC_READER.md`), the binary that `engine/kernel/pins_reader_simd.sha256` pins at the instrument's commit. No staked read is taken on it.

## The stake block

```
task: G9 (campaign 148 (e)); serves bridge C10–C12 · Row 18, campaign 27, campaign 44
experiment: kernel.g9.tagged_return
status: DRAFT 1, not frozen, not reviewed
frozen_at: at freeze (the commit that carries the frozen text, committed alone)
rule.RATE.quantity: g = R V_class / T, R = 1 - E_self, at N = 2, L = 14, T = 1, q = -1/3, mode q0
rule.RATE.answers: NOT-READ | CLOSED | COUNT-RATE | AREA-RATE | HELD
rule.RATE.expected: COUNT-RATE
rule.RATE.chance: missing: the research lead rules no chances on this lane
rule.WAVE.quantity: w = R(q0) / (R(q0) + R(y1)) in the same run as RATE
rule.WAVE.answers: NOT-READ | VISCOUS | FLAT | INVERTED
rule.WAVE.expected: FLAT
rule.WAVE.chance: missing: the research lead rules no chances on this lane
rule.C0.quantity: c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.C0.answers: NOT-READ | ZERO | COUNT | BLIND
rule.C0.expected: COUNT
rule.C0.chance: missing: the research lead rules no chances on this lane
rule.CP.quantity: c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.CP.answers: NOT-READ | COUNT | BLIND
rule.CP.expected: COUNT
rule.CP.chance: missing: the research lead rules no chances on this lane
rule.C2.quantity: c = g(q = +2/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.C2.answers: NOT-READ | COUNT | BLIND | SQUARE
rule.C2.expected: COUNT
rule.C2.chance: missing: the research lead rules no chances on this lane
rule.AXIS.quantity: c = g(tagged spin and read along n) / g(tagged spin and read along x) at N = 2, L = 8, T = 1, q = -1/3, mode q0
rule.AXIS.answers: NOT-READ | KEPT | BLIND | ACROSS
rule.AXIS.expected: BLIND, on a paper argument (section 7); not computed
rule.AXIS.chance: missing: the research lead rules no chances on this lane
runs: 5 (one at L = 14, four at L = 8), each made twice and compared byte for byte; the blind author's program makes the same five
varied: the box side (14, 8), the contact's charge (-1/3, 0, +1/3, +2/3), the mode (q0, y1), the axis of the tagged spin and of the read (x, n)
rerun: node conformance/unify/tagged_return1/tagged_return.mjs --gates ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=14,q=-1/3 ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=8,q=0 ; the same with q=+1/3 and q=+2/3 ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=8,q=-1/3,axis=n
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/RelationalEndToEnd.lean` proves that a discarded state returning to view witnesses that the view is not closed (`relational_closure_witness`, `closure_iff`), that the minimal invariant hull is reversible when the step is injective (`cyclic_reversible`, hypothesis `Function.Injective T`), and that the six pulses of a beat fall on the two reflected interior pairs (`six_pulse_geometry`). `lean/CIRISHolon/ContactDensity.lean` gives the contact as the simultaneous sum of coincident pair generators (`collective_contact`, `contact_phase`). `lean/CIRISHolon/LocalState.lean` holds the labelled control at N = 2 (`walker_N2`: two different pairs of eigenvalues leave orthogonal joint records, at pi/12). `lean/CIRISHolon/StraightLine.lean` gives the beat (`step2_three_frames_one_beat`). `lean/CIRISHolon/ReadStack.lean` gives the kept reader (`kept_three_thirds`).

This stake does not test what the spine proves. The spine proves that the one-walker view of a pair in contact is not closed and that the joint step returns. The stake reads the size of what that view loses in one beat, on the object the spine names: the pair in contact, never the lone walker. The lone walker is a gate (G-TR6). The hypothesis `Function.Injective T` of `cyclic_reversible` marks the case the run looks at: the joint step is injective and returns (G-TR1, the control), and the tagged view of it does not.

The record. `conformance/unify/reader_explore/shear-exact/REPORT.md` reads this echo on seven boxes at the record's charge. `conformance/unify/reader_explore/kinetic/REPORT.md` concludes "The uniform walker gas has number diffusion and no Navier-Stokes window at any density". `conformance/unify/reader_explore/collective-kubo/REPORT.md` concludes that a Kubo shear viscosity is not readable from the family's transverse response and names five missing pieces. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's component and norm bars. `conformance/unify/RCA_KERNEL_BRIDGES.md` holds the bridge row. The stationary reference state is GANTT A11's and is not used here.

## 1. The question

A reader keeps one walker's transverse current and lets the partner go. What does that reader pay in one beat, per unit partner density, and is the payment a relaxation, a viscosity, or nothing? Four reads answer: RATE (its size at a box no one has read), WAVE (its dependence on the wave number), the three CHARGE lines (whether it is the pulse count of the contact at charges no one has read), and AXIS (whether it depends on the axis of the current the reader keeps).

## 2. Carrier

Two labelled spin-1/2 walkers, N = 2, on the even class of a periodic box of side L half-cells (class side S = L/2, V_class = S^3 class sites), full coordinates, the committed walker kernel, contact angle theta = pi/24, schedule PAIR_B (hops 2, 3, 7, 8, 12, 13 of the beat, 0-based), contact `C = exp[-i theta (P_singlet + q A (x) A)]`, `A = n.sigma`, `n = (1,1,1)/sqrt 3`. Regime of every number below: this carrier, T = 1 beat, the uniform mixture over the partner.

- Start states: walker 0 at class site 0 with `sigma_x = +1` or `-1`; walker 1 in one product basis state chi (a class site and a spin along z), every chi in turn: 2 V_class states. Exact enumeration, no sampling.
- Out: T beats with the contact on. Back: T beats with the contact off, taken by walker 0 alone (its hops inverted, hop by hop, walker 1 untouched). With the contact off the two walkers do not act on each other, so this equals the free inverse of both on every read of walker 0 (G-TR3).
- Read: walker 0's spin-current mode `J_0(k) = sigma_{0,x} cos(k . u_0)` on the class grid, `k = 0` (mode q0) and `k = (0, 2 pi / S, 0)` (mode y1).
- `E_self(T; k) = (1 / (2 V_class)) sum over chi of (1/2) [<J_0(k)>_(+,chi) - <J_0(k)>_(-,chi)]`, `R = 1 - E_self`, `g = R V_class / T`.
- On the AXIS line alone: walker 0 starts with `A = n.sigma = +1` or `-1` and the read is `J_0^n(0) = A_0` at `k = 0`. Everything else is as above.

## 3. The view, and the three relational rows

- One thing or the set: the set. The carrier is the pair in contact. The view is one walker's current mode. A lone walker's read is the free curve of G-TR6 and is not staked.
- Which reader: one reader, kept across the beat out and the beat back. It keeps `J_0(k)` and drops walker 1 and the pair's joint state, with their record. It is not refreshed inside the beat.
- The joint: measured. G-TR1 reverses both walkers with the contact on and reads the whole state back. G-TR7 reads where the tagged loss went: walker 1's mode and the remainder.

## 4. Gates, each with its planted fault

A gate that is red means no staked read is taken. Each plant below acts on one term, names the gate it must turn red, and is nonzero in the sector the plant acts on. A plant that leaves its gate green fails, and a failed plant voids the campaign before any read.

- **G-TR0** digests: the walker kernel's sha256 equals the header's, and `walkers.mjs` refuses any other walker binary; the reader tier's sha256 equals its line in `engine/kernel/pins_reader_simd.sha256`. EXACT. Plant: one byte of a scratch copy of each flipped; the host must refuse both.
- **G-TR1** the control, both reversed: T = 1 out and back with the contact on at N = 2, L = 8, every chi: largest amplitude error at most `1e-13`, norm error at most `1e-11` (the bars of `conformance/unify/RCA_N_WALKER_CHECK.md`). Plant: the pulse of hop 13 left out of the inverse; the error must pass `1e-13`.
- **G-TR2** contact off: with theta = 0 out and back, `R` at most `1e-13` on both modes at L = 8. Plant: "off" built with theta = pi/2400; `R` must pass `1e-13`.
- **G-TR3** one walker reversed equals both reversed, contact off: the six mode reads of walker 0 after walker 0's own inverse against the same reads after the free inverse of both, L = 8, every chi: difference at most `1e-13`. Plant: walker 1 reversed in place of walker 0; the difference must pass `1e-13`.
- **G-TR4** replay of a seen point: N = 2, L = 8, T = 1, q = -1/3, mode q0 gives `R = 8.796154e-4` to the 7 digits printed, and one pulse on a coincident pair keeps `0.9894043786` of the tagged current against the hand formula of section 6 to 10 digits. Plant: PAIR_A in place of PAIR_B; `R` must differ in its first 7 digits.
- **G-TR5** the staked host against the committed host: the hop-by-hop host and `walkers.mjs` `beat()` leave the same state after 1 beat at N = 2, L = 8, contact on: 0 differing bytes. EXACT. Plant: the pulse taken before the hop it follows; the bytes must differ.
- **G-TR6** two kernels, one free curve: walker 0's mode after t = 1 to 12 free beats on the walker kernel at N = 1 against the reader tier's `rd_hop` and `rd_mode` on one walker's field, L = 8 and 12, modes q0 and y1: difference at most `1e-13`. Plant: mode number -1 in place of +1 on a sine read; the difference must pass `1e-13`.
- **G-TR7** where the loss went, L = 8, q = -1/3: the tagged loss `R`, the gain of walker 1's mode and the remainder are printed and sum to `R` within `1e-13`. Plant: walker 1's mode read with the sign of sigma_x turned; the sum must miss by more than `1e-13`.
- **G-TR8** the second instrument: the blind author's program (section 12) and the staked host give every `R` of the five runs and of G-TR4's replay within `2.75e-10` (section 6). Plant: the staked host's replay row made with PAIR_A against the second instrument's PAIR_B row; the difference must pass `2.75e-10`.

## 5. The lines, their cells and their edges

Every edge is the geometric middle of two neighbouring cells, or a tenth of the lowest nonzero cell. One region holds every possible read on each line, so exactly one branch fires per line. NOT-READ comes first on every line: a red gate, a digest that differs, a run stopped on cost, or a host that differs between the gates and the reads (both are run at one commit, which the results file names).

| line | read | cells (hypothesis: value) | regions |
|---|---|---|---|
| RATE | `g` at L = 14, q = -1/3 | the view is closed: 0; six pulses at the uniform coincidence rate: 0.063574; a loss that grows as the side: 0.098516; the pair held at coincidence: 0.34053 | CLOSED `g < 0.0064`; COUNT-RATE `0.0064 <= g < 0.0791`; AREA-RATE `0.0791 <= g < 0.1832`; HELD `g >= 0.1832` |
| WAVE | `w` at L = 14, q = -1/3 | a rate `nu k^2`: 0; a relaxation flat in k: 0.5; a loss of the uniform part alone: 1 | VISCOUS `w < 0.25`; FLAT `0.25 <= w <= 0.75`; INVERTED `w > 0.75` |
| C0 | `c` at L = 8, q = 0 | the charge layer alone: 0; the pulse count: 0.4037; blind to the charge: 1 | ZERO `c < 0.0404`; COUNT `0.0404 <= c < 0.6354`; BLIND `c >= 0.6354` |
| CP | `c` at L = 8, q = +1/3 | the pulse count: 0.2842; blind to the charge, or to its sign: 1 | COUNT `c < 0.5331`; BLIND `c >= 0.5331` |
| C2 | `c` at L = 8, q = +2/3 | the pulse count: 0.6425; blind to the charge: 1; the square of the charge: 4 | COUNT `c < 0.8016`; BLIND `0.8016 <= c < 2`; SQUARE `c >= 2` |
| AXIS | `c` at L = 8, q = -1/3, spin and read along n | the travel keeps the current on colour's axis, where a pulse takes least: 0.4037; the travel turns every axis alike before the pulses: 1; the travel turns the current across colour's axis: 1.2981 | KEPT `c < 0.6354`; BLIND `0.6354 <= c < 1.1394`; ACROSS `c >= 1.1394` |

Kills. CLOSED kills "this reader pays a rent on this carrier". AREA-RATE kills "the rent is a rate per unit partner density". HELD kills "the pair parts between pulses". VISCOUS kills "the rent is a relaxation" and reads `nu = R(y1) / (T k^2)` at `k = 2 pi / S`; FLAT kills "a viscosity `nu k^2` is readable from the tagged mode on this carrier". BLIND on any charge line kills "the rent is the contact's pulse count"; COUNT on CP kills "the rent sees the size of the charge and not its sign"; SQUARE or ZERO kills "the singlet part of the contact pays the rent". On AXIS: KEPT kills "the travel turns the kept current off colour's axis before the first pulse" and names a current the walk nearly keeps between contacts, the one current a viscosity read on this carrier could follow; BLIND kills "the rent depends on the axis of the current the reader keeps", so the contact's exact keeping of the pair's current along n (section 6) gives no kept current on this carrier; ACROSS kills both.

Line plants, each with its paper value. On RATE: walker 1 started in the odd class, which never meets the even class: `g = 0`, CLOSED. On WAVE: no contact, and walker 0 moved 2 class sites along y before the read: `R(q0) = 0`, `w = 0`, VISCOUS. On C0, CP and C2: the numerator run made at q = -1/3: `c = 1`, BLIND. On AXIS: every hop left out and the pair held at one site, six pulses alone, on both axes: `c = 0.1464466 / 0.3405341 = 0.4300`, KEPT.

## 6. The bars, each with its derivation

- The count. A beat has six pulses (`six_pulse_geometry`). Under a uniform partner a pulse finds the pair coincident with chance 1 / V_class. One pulse on a coincident pair, averaged over the partner's spin, keeps `keep(q) = cos^2(theta/2)/3 + (2/3)[cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q)]` of the tagged current. So `g_count(q) = 6 (1 - keep(q))`: 0.063574 at q = -1/3, 0.025665 at q = 0, 0.018069 at q = +1/3, 0.040843 at q = +2/3, and the ratios to q = -1/3 are 0.4037, 0.2842, 0.6425. The formula at q = -1/3 was checked against a run (0.9894043786); at the three other charges it is this derivation and no run.
- The loss that grows as the side: `g(14) = g(8) x 14/8 = 0.098516` from the replayed `g(8) = 0.056295` of G-TR4.
- The held pair: six pulses on a pair that stays coincident lose `3.4053e-1` of the tagged current (`conformance/unify/reader_explore/shear-exact/REPORT.md`).
- The blind cell is 1 and the square cell is `(2/3)^2 / (1/3)^2 = 4` by their own definitions.
- The axis. `keep(q)` is the mean of two parts with the weights 1/3 and 2/3 that the x axis has along n and across it. Along n one pulse keeps `cos^2(theta/2) = 0.9957224307` of the tagged current at every q: the charge part `A (x) A` commutes with `A` on walker 0, and the pair's current along n is kept whole, the tagged walker's loss being the partner's gain. Across n at q = -1/3 one pulse keeps `cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q) = 0.9862453526`. The AXIS cells are the ratios of loss to the x axis's `1 - 0.9894043786`: 0.4037 along n (the number of C0's count cell, since at q = 0 every axis is kept as n is at every q), 1, and 1.2981 across n. Its edges are `sqrt(0.4037) = 0.6354` and `sqrt(1.2981) = 1.1394`. The AXIS plant: six pulses with no hop between them are one pulse of angle 6 theta, which loses `sin^2(3 theta) = 0.1464466` along n and 0.3405341 along x.
- G-TR8's bar. Each instrument bounds its own error on an amplitude by `1e-13` (G-TR1's bar). `R` is a mean of reads `psi^dagger J psi` with `|J| <= 1` on unit states of `D` amplitudes, so an instrument's error on `R` is at most `2 x 1e-13 x sqrt(D)`, and two instruments differ by at most twice that. At L = 14, `D = 686^2 = 470,596`: `4 x 1e-13 x 686 = 2.744e-10`, written `2.75e-10`. On `g` at L = 14 that is `9.4e-8`, under the lines' margin `1e-6`.
- Arithmetic bars `1e-13` and `1e-11` are the walker kernel's own, from `conformance/unify/RCA_N_WALKER_CHECK.md`. No bar is taken from the staked reads.

## 7. Forecast (it counts zero)

COUNT-RATE with `g` near 0.056; FLAT; COUNT on C0, CP and C2; BLIND on AXIS. The argument for BLIND: a hop turns the spin about the hop's axis by an angle that grows with the wave number, and a walker started at one site holds every wave number alike; after one such turn the mean squared part of any start axis along n is 1/3, the x axis's own share. The argument drops the coherence between wave numbers that a coincidence keeps, and it is not a run.

## 8. Seen when this was written

By the explorers, on this echo, q = -1/3, PAIR_B (`conformance/unify/reader_explore/shear-exact/REPORT.md`): `g` at T = 1 on L = 4, 6, 8, 10, 12, 16, 20: 0.0673, 0.0611, 0.0563, 0.0554, 0.0573, 0.0555, 0.0547; `g` at T = 2, 4, 8, 12 on the same boxes (its tables); `R(y1)/R(q0)` at T = 1: 1.0743, 1.0149, 1.0017, 1.0028, 0.9998, 1.0006, 1.0018; N = 3 against N = 2 per partner on L = 4, 6, 8; one pulse keeps 0.9894043786; six pulses on a held pair lose 3.4053e-1; the run over the count: 1.058, 0.960, 0.886, 0.872, 0.901, 0.874, 0.860.

By the explorers, on other reads of the same carrier (`conformance/unify/reader_explore/collective-kubo/REPORT.md`): the window sum of the current response in a static link at N = 2, one beat, L = 4 to 24 in steps of 2, three orientations (its section 3a, which includes L = 14 and L = 8); the time-resolved correlator's `kappa` at L = 3, 4, 6, 8, 10, 12. Those are a different observable on a different start state (every label uniform over all eight classes); the window sum changes sign with orientation and does not give `E_self`.

By the explorers, at other charges, on a different read (`conformance/unify/reader_explore/triple-cell/REPORT.md`): three walkers' coincidence weights at q = 0 and q = 2/3, L = 16, beat 1.

By the author of this draft: the replay N = 2, L = 8, T = 1, q = -1/3: `R(q0) = 8.796154e-4`, `g = 0.056295`, `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4`, joint inverse error 1.110e-16, 3.4 s; the free curve of G-TR6 on the reader tier's prototype against the explorer's printed curve, 130 entries, largest difference 4.950e-5 against four printed decimals.

By the lead, by 4 x 4 algebra and no kernel run (`conformance/unify/reader_explore/lead/pulse_keep.mjs`, `axis_cells.mjs`): one pulse on a coincident pair with the partner's spin mixed, on the axes x, n, (1,-1,0) and (1,1,-2) at q = -1/3, 0 and +2/3: along n the tagged walker keeps 0.9957224307 at each q and hands 4.2776e-3 to the partner, and the pair loses nothing; across n at q = -1/3 it keeps 0.9862453526; the held pair's six-pulse losses 0.1464466 and 0.3405341.

Not seen by anyone: `E_self` at N = 2, L = 14; `E_self` at any charge other than -1/3; `E_self` with the tagged spin on any axis but x.

## 9. The staked parameter point

N = 2, T = 1, PAIR_B, theta = pi/24: L = 14 at q = -1/3 (modes q0 and y1), L = 8 at q = 0, +1/3 and +2/3 (mode q0), and L = 8 at q = -1/3 with the tagged spin and the read along n (mode q0). None of these was run by an explorer, by the lead or by the author of this draft on this read.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0 names the theorems; the read is on the pair, the object the spine names. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3: the set, the kept reader and what it drops, the joint measured by G-TR1 and G-TR7. |
| M-REGIME | Every number carries N, L, T, q and the mode. `g` is a price on this carrier at T = 1, not a transport coefficient. |
| M-BAR-FROM-THE-READ | Section 6: every cell is a derivation or a replayed gate value; no edge comes from a staked read. |
| M-SORTS-NOT-SEPARATES | Section 5 and the pre-review block: each line has rows under at least two hypotheses that land in different regions. |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and each line has a plant with its paper value, acting in the even class on the term it names. |
| M-CONTROL-CANNOT-FAIL | G-TR1's plant shows the control turning red. RATE at L = 14 repeats, by exact enumeration and with a blind author's program, what one host read on seven other boxes (by sampling on the four above L = 8); the lines that carry new reads are the three charge lines and AXIS. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | The label "pulse count" is tested where it differs from "blind" and "square", at three charges; G-TR2 is the contact-off control. |
| M-BARE-CHARGE | q is the contact's charge parameter, a number in `C`. No physical charge of a dressed particle is read. The singlet projector's part is the q = 0 line. |
| M-HOMOG | The partner is uniform over the class by construction; the read is a rate per unit partner density on a uniform mixture and says nothing of a partner near the tagged walker (GANTT A11). |
| M-VOLUME-SCALE | RATE's AREA-RATE cell is the test that the read is per volume; one box is staked, and seven are seen. |
| M-PARITY-PROTECT | The two classes of the box never meet; the RATE plant uses that, and the carrier keeps both walkers in the even class. |
| M-COND-PROBE | The reader is outside the pair's step: it acts once, after the way back. |
| M-ONE-MODEL-DELTA | The count is one model; the read is compared with it and with three others on each charge line. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | The header names the walker kernel's digest and the tier's pin file; the results file names the instrument's commit, at which the gates and the reads are both run; a digest proves which bytes ran and nothing about the read. |
| M-DEVICE-CLASS | CPU WebAssembly under Node, one device class; each run is made twice and the outputs compared byte for byte. |
| M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT | No clamp is used. The second instrument of section 12 shares nothing with the first: not the kernel, not the host, not the session. |
| M-MAINTENANCE-LENS | "Rent" here is the loss of one view per beat. No upkeep or repair process is modelled. |
| M-FORMAT-FLOOR | Reads are printed with 15 digits; the gates compare numbers, not printed text, except G-TR4's stated digits. |
| M-IDLE-CALIBRATED-TIMEOUT | The cost cap is one hour a run against an estimate of 524 s for the longest; a stop is NOT-READ, never a read. |

## 11. Not claimed

No viscosity of water. No stationary state (GANTT A11). No statement at T above 1, at N above 2, or in a box the pair does not fill. No metric response: "The matter kernel alone supplies no metric evolution."

## 12. The second instrument, made by a blind author

A blind author, in a session started outside the repository, writes a second program from the sheet `conformance/unify/tagged_return1/SECOND_SPEC.md` alone, and that session logs what its harness loaded. The sheet is written after the freeze, from section 2 and from the walk's own definitions: the box and its class, the fifteen hops with their axes and weights and which part of the spin moves which way, the contact and the hops it follows, the start states, the way out and the way back, the reads, the five parameter points with G-TR4's replay point, and the names and format of the output rows. It gives no value, no cell, no edge, no line and no expectation. The program shares nothing with the first instrument: not the kernel, not its host. It is delivered whole and committed unchanged. Gate G-TR8 compares the two instruments' rows; red, and every line is NOT-READ.

## 13. Runs and cost

Five runs, one thread each, under `nice -n 19`: L = 14 (686 partner states, 470,596 amplitudes), estimated 524 s from one timed 3.4 s replay at L = 8 scaled by the cube of V_class; four runs at L = 8, 3.4 s each by the same replay. Memory under 1 GiB. Surprises that stop the run: a gate red; a read outside every cell's neighbourhood is recorded as its branch and is not rerun with other parameters.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "RATE", "quantity": "g = R V_class / T at N = 2, L = 14, T = 1, q = -1/3, mode q0",
  "margin": 1e-6, "margin_reason": "the read is an exact enumeration; G-TR1 bounds its arithmetic error by 1e-13 on an amplitude, far under 1e-6 on g at V_class = 343",
  "regions": [{"name": "CLOSED", "hi": 0.0063999}, {"name": "COUNT-RATE", "lo": 0.0064, "hi": 0.0790999}, {"name": "AREA-RATE", "lo": 0.0791, "hi": 0.1831999}, {"name": "HELD", "lo": 0.1832}],
  "separates": [["the view is closed", "six pulses at the uniform coincidence rate"], ["six pulses at the uniform coincidence rate", "a loss that grows as the side"], ["six pulses at the uniform coincidence rate", "the pair held at coincidence"]],
  "table": [{"hypothesis": "the view is closed", "label": "no rent", "reads": 0, "expect": "CLOSED"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the count 6 (1 - keep)", "reads": 0.063574, "expect": "COUNT-RATE"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the run over the count seen on L = 8 to 20, 0.860 to 0.901", "reads": [0.054674, 0.057280], "expect": "COUNT-RATE"},
            {"hypothesis": "a loss that grows as the side", "label": "g(8) x 14/8", "reads": 0.098516, "expect": "AREA-RATE"},
            {"hypothesis": "the pair held at coincidence", "label": "six pulses on a held pair", "reads": 0.34053, "expect": "HELD"}]},
 {"kind": "plant", "id": "P-RATE", "stake": "RATE", "lands": 0, "must": "CLOSED"},
 {"kind": "stake", "id": "WAVE", "quantity": "w = R(q0) / (R(q0) + R(y1)) at N = 2, L = 14, T = 1, q = -1/3",
  "margin": 1e-6, "margin_reason": "the same exact enumeration as RATE",
  "regions": [{"name": "VISCOUS", "hi": 0.2499999}, {"name": "FLAT", "lo": 0.25, "hi": 0.75}, {"name": "INVERTED", "lo": 0.7500001}],
  "separates": [["a rate nu k^2", "a relaxation flat in k"], ["a relaxation flat in k", "a loss of the uniform part alone"]],
  "table": [{"hypothesis": "a rate nu k^2", "label": "R(q0) = 0", "reads": 0, "expect": "VISCOUS"},
            {"hypothesis": "a relaxation flat in k", "label": "R(q0) = R(y1)", "reads": 0.5, "expect": "FLAT"},
            {"hypothesis": "a loss of the uniform part alone", "label": "R(y1) = 0", "reads": 1, "expect": "INVERTED"}]},
 {"kind": "plant", "id": "P-WAVE", "stake": "WAVE", "lands": 0, "must": "VISCOUS"},
 {"kind": "stake", "id": "C0", "quantity": "c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "ZERO", "hi": 0.0403999}, {"name": "COUNT", "lo": 0.0404, "hi": 0.6353999}, {"name": "BLIND", "lo": 0.6354}],
  "separates": [["the charge layer alone", "the pulse count"], ["the pulse count", "blind to the charge"]],
  "table": [{"hypothesis": "the charge layer alone", "label": "no charge, no rent", "reads": 0, "expect": "ZERO"},
            {"hypothesis": "the pulse count", "label": "(1 - keep(0)) / (1 - keep(-1/3))", "reads": 0.4037, "expect": "COUNT"},
            {"hypothesis": "blind to the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"}]},
 {"kind": "plant", "id": "P-C0", "stake": "C0", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "CP", "quantity": "c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "COUNT", "hi": 0.5330999}, {"name": "BLIND", "lo": 0.5331}],
  "separates": [["the pulse count", "blind to the sign of the charge"]],
  "table": [{"hypothesis": "the pulse count", "label": "(1 - keep(+1/3)) / (1 - keep(-1/3))", "reads": 0.2842, "expect": "COUNT"},
            {"hypothesis": "blind to the sign of the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"}]},
 {"kind": "plant", "id": "P-CP", "stake": "CP", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "C2", "quantity": "c = g(q = +2/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "COUNT", "hi": 0.8015999}, {"name": "BLIND", "lo": 0.8016, "hi": 1.9999999}, {"name": "SQUARE", "lo": 2}],
  "separates": [["the pulse count", "blind to the charge"], ["blind to the charge", "the square of the charge"]],
  "table": [{"hypothesis": "the pulse count", "label": "(1 - keep(+2/3)) / (1 - keep(-1/3))", "reads": 0.6425, "expect": "COUNT"},
            {"hypothesis": "blind to the charge", "label": "the same rent", "reads": 1, "expect": "BLIND"},
            {"hypothesis": "the square of the charge", "label": "(2/3)^2 / (1/3)^2", "reads": 4, "expect": "SQUARE"}]},
 {"kind": "plant", "id": "P-C2", "stake": "C2", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "AXIS", "quantity": "c = g(tagged spin and read along n) / g(tagged spin and read along x) at N = 2, L = 8, T = 1, q = -1/3, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration, as RATE",
  "regions": [{"name": "KEPT", "hi": 0.6353999}, {"name": "BLIND", "lo": 0.6354, "hi": 1.1393999}, {"name": "ACROSS", "lo": 1.1394}],
  "separates": [["the travel keeps the current on colour's axis", "the travel turns every axis alike"], ["the travel turns every axis alike", "the travel turns the current across colour's axis"]],
  "table": [{"hypothesis": "the travel keeps the current on colour's axis", "label": "(1 - cos^2(theta/2)) / (1 - keep(-1/3))", "reads": 0.4037, "expect": "KEPT"},
            {"hypothesis": "the travel turns every axis alike", "label": "the same rent on n as on x", "reads": 1, "expect": "BLIND"},
            {"hypothesis": "the travel turns the current across colour's axis", "label": "(1 - keep across n) / (1 - keep(-1/3))", "reads": 1.2981, "expect": "ACROSS"}]},
 {"kind": "plant", "id": "P-AXIS", "stake": "AXIS", "lands": 0.4300, "must": "KEPT"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "rate": ["closed", "count", "area", "held"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "CLOSED", "when": {"rate": ["closed"]}}, {"id": "COUNT-RATE", "when": {"rate": ["count"]}}, {"id": "AREA-RATE", "when": {"rate": ["area"]}}, {"id": "HELD", "when": {"rate": ["held"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "wave": ["viscous", "flat", "inverted"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "VISCOUS", "when": {"wave": ["viscous"]}}, {"id": "FLAT", "when": {"wave": ["flat"]}}, {"id": "INVERTED", "when": {"wave": ["inverted"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "c0": ["zero", "count", "blind"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "ZERO", "when": {"c0": ["zero"]}}, {"id": "COUNT", "when": {"c0": ["count"]}}, {"id": "BLIND", "when": {"c0": ["blind"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "cp": ["count", "blind"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "COUNT", "when": {"cp": ["count"]}}, {"id": "BLIND", "when": {"cp": ["blind"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "c2": ["count", "blind", "square"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "COUNT", "when": {"c2": ["count"]}}, {"id": "BLIND", "when": {"c2": ["blind"]}}, {"id": "SQUARE", "when": {"c2": ["square"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "axis": ["kept", "blind", "across"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "KEPT", "when": {"axis": ["kept"]}}, {"id": "BLIND", "when": {"axis": ["blind"]}}, {"id": "ACROSS", "when": {"axis": ["across"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "0.9894043786", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.063574", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "3.4053e-1", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "8.7962e-4", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.4037", "source": "derived: (1 - keep(0)) / (1 - keep(-1/3)) with keep of section 6"},
   {"value": "0.2842", "source": "derived: (1 - keep(+1/3)) / (1 - keep(-1/3))"},
   {"value": "0.6425", "source": "derived: (1 - keep(+2/3)) / (1 - keep(-1/3))"},
   {"value": "0.098516", "source": "derived: 0.056295 x 14 / 8"},
   {"value": "0.0791", "source": "derived: sqrt(0.063574 x 0.098516)"},
   {"value": "0.1832", "source": "derived: sqrt(0.098516 x 0.34053)"},
   {"value": "0.6354", "source": "derived: sqrt(0.4037)"},
   {"value": "0.5331", "source": "derived: sqrt(0.2842)"},
   {"value": "0.8016", "source": "derived: sqrt(0.6425)"},
   {"value": "0.9957224307", "source": "derived: cos^2(theta/2) at theta = pi/24"},
   {"value": "0.9862453526", "source": "derived: cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q) at theta = pi/24, q = -1/3"},
   {"value": "1.2981", "source": "derived: (1 - 0.9862453526) / (1 - 0.9894043786)"},
   {"value": "1.1394", "source": "derived: sqrt(1.2981)"},
   {"value": "0.4300", "source": "derived: sin^2(pi/8) / 0.3405341 = 0.1464466 / 0.3405341"},
   {"value": "2.75e-10", "source": "derived: 4 x 1e-13 x sqrt(470596) = 2.744e-10"}
 ]},
 {"kind": "new_files", "paths": [
   "engine/kernel/SPEC_READER.md",
   "engine/kernel/kernel_reader_simd.wasm",
   "engine/kernel/pins_reader_simd.sha256",
   "conformance/unify/tagged_return1/tagged_return.mjs",
   "conformance/unify/tagged_return1/SECOND_SPEC.md"
 ]}
]
```

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-COND-PROBE, M-ONE-MODEL-DELTA, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT, M-MAINTENANCE-LENS, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT (section 10 gives each its row)

plants: G-TR0's flipped byte; G-TR1's missing pulse; G-TR2's small angle in place of zero; G-TR3's wrong walker; G-TR4's PAIR_A; G-TR5's pulse before its hop; G-TR6's mode number; G-TR7's sign; G-TR8's PAIR_A row; RATE's odd class; WAVE's moved walker; the charge lines' numerator at q = -1/3; AXIS's held pair. Each acts on one term and is nonzero in the sector the plant acts on; a plant that leaves its gate green or lands outside its region fails, and the campaign stops before any read.

The theorems named here are used with their hypotheses stated: `cyclic_reversible` needs `Function.Injective T`, which the joint step of this carrier meets by construction (it is unitary), and the stake's reads are on the view, where that hypothesis gives no return.

witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TR1: the joint step returns)
witness: `CIRISHolon.RelationalEndToEnd.closure_iff` (G-TR2: with the contact off the view is closed)
witness: none (G-TR3: with the contact off the step is a product over the two walkers, so walker 1's step commutes with every read of walker 0; two lines of algebra, no Lean counterpart)
witness: `CIRISHolon.LocalState.walker_N2` (section 2: the labelled pair as a control, not a state of the set)
witness: `CIRISHolon.ContactDensity.collective_contact` (G-TR4: the contact of the hand formula)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (G-TR5: the six pulses of PAIR_B)
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (G-TR6: the beat both kernels walk)
witness: `CIRISHolon.RelationalEndToEnd.relational_closure_witness` (G-TR7 and the lines: what leaves the view)
witness: none (G-TR8: two programs from one sheet agree; the agreement of two instruments has no Lean counterpart)
witness: `CIRISHolon.ReadStack.kept_three_thirds` (section 3: the kept reader)
