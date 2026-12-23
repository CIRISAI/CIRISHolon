# TAGGED-RETURN-1: what returns when only the tagged walker is reversed. DRAFT 3 (mend 2), not frozen, mend not read

Draft 3 mends draft 2 (commit aca0c750), which mended draft 1 (commit 9a20a8a0). Three readers attacked draft 1, each in a review of its own: `study/forward/kernel.g9.tagged_return/reviews/R1.md` (physics and derivations), `study/forward/kernel.g9.tagged_return/reviews/R2.md` (the process and the words) and `study/forward/kernel.g9.tagged_return/reviews/R3.md` (the instrument and the numbers). Section 15 maps their 43 holes to the places draft 2 fixed them. An independent reader of draft 2 said FIX-FIRST, with two must-fix and three should-fix items (`study/forward/kernel.g9.tagged_return/reviews/MEND1_READ.md`); section 16 maps each of them, and every hole of the three reviews still open, to its fix. The freeze waits on an independent read of this mend that says freeze and on the audit: the text is frozen only when both are on record, by a commit that changes the title's mark, `status:` and `frozen at:` and nothing else.

- Campaign: 148 (e), "Reverse only the tagged walker on the two-walker kernel and read what returns. Reversing both is the control." (GANTT G9, "148, for 112".)
- Serves: campaign 112 (the echo, the task's own campaign in `GANTT.md`); bridge C10–C12 · Row 18 of `conformance/unify/RCA_KERNEL_BRIDGES.md` ("Coarse-grained stress and its response"); campaign 27 (`eta(k -> 0)`); campaign 44 (the finite-density read).
- Kernel tier of every staked read: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through `engine/kernel/walkers.mjs` as committed (sha256 `91c786955df064c2670d06bc8ca1afa57975af3c11fa77013d0e8fbdd60fcb4a`), which refuses any other binary at load.
- The hop-by-hop host in `conformance/unify/tagged_return1/tagged_return.mjs` loads the same binary through a digest check of its own. It makes walker 0's own inverse for G-TR3, the second path of G-TR9, PAIR_A for G-TR4's plant, and the other gates' plants. It makes no staked read.

## The stake block

```
task: G9 (campaign 148 (e), for campaign 112); serves bridge C10–C12 · Row 18, campaign 27, campaign 44
experiment: kernel.g9.tagged_return
status: DRAFT 3 (mend 2), not frozen, mend not read
frozen at: at freeze (the commit that carries the frozen text, committed alone)
rule.RATE.quantity: g = R V_class / T, R = 1 - E_self, at N = 2, L = 14, T = 1, q = -1/3, mode q0; a declared repeat of the record (sections 1 and 8)
rule.RATE.answers: NOT-READ | CLOSED | COUNT-RATE | AREA-RATE | HELD
rule.RATE.expected: COUNT-RATE
rule.RATE.chance: missing: the research lead rules no chances on this lane
rule.WAVE.quantity: w = R(q0) / (R(q0) + R(y1)) in the same run as RATE; a declared repeat of the record (sections 1 and 8)
rule.WAVE.answers: NOT-READ | VISCOUS | FLAT | INVERTED
rule.WAVE.expected: FLAT
rule.WAVE.chance: missing: the research lead rules no chances on this lane
rule.C0.quantity: c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.C0.answers: NOT-READ | ZERO | COUNT | BLIND | ABOVE
rule.C0.expected: COUNT
rule.C0.chance: missing: the research lead rules no chances on this lane
rule.CP.quantity: c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0
rule.CP.answers: NOT-READ | COUNT | BLIND | ABOVE
rule.CP.expected: COUNT
rule.CP.chance: missing: the research lead rules no chances on this lane
rule.AXIS.quantity: c = g(tagged spin and read along n) / g(tagged spin and read along x) at N = 2, L = 8, T = 1, q = -1/3, mode q0
rule.AXIS.answers: NOT-READ | KEPT | BLIND | ACROSS
rule.AXIS.expected: BLIND
rule.AXIS.chance: missing: the research lead rules no chances on this lane
printed: c2 = g(q = +2/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0, with its bar and no answer (section 5)
runs: 5 (one at L = 14, four at L = 8), each made twice and compared byte for byte; the blind author's program makes the same five
varied: the box side (14, 8), the contact's charge (-1/3, 0, +1/3, +2/3), the mode (q0, y1), the axis of the tagged spin and of the read (x, n)
rerun: node conformance/unify/tagged_return1/tagged_return.mjs --gates ; node conformance/unify/tagged_return1/tagged_return.mjs --plants ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=14,q=-1/3 ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=8,q=0 ; the same with q=+1/3 and q=+2/3 ; node conformance/unify/tagged_return1/tagged_return.mjs --read L=8,q=-1/3,axis=n
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/RelationalEndToEnd.lean` proves that a discarded state returning to view witnesses that the view is not closed (`relational_closure_witness`, on linear maps P, Q and T with P∘Q = 0 and P∘T∘Q ≠ 0; `closure_iff`, which also needs P + Q = id), that the minimal invariant hull is reversible (`cyclic_reversible`, with the hypotheses `[FiniteDimensional ℂ E]` and `Function.Injective T`), and that PAIR_B's six pulses fall at the hops [2, 3, 7, 8, 12, 13] of the beat (`six_pulse_geometry`, which states the two index lists and their lengths and nothing more). `lean/CIRISHolon/ContactDensity.lean` gives the contact as the simultaneous sum of coincident pair generators (`collective_contact`) and its phase on a common eigenspace of the total spin and of the axis (`contact_phase`). `lean/CIRISHolon/StraightLine.lean` gives the beat (`step2_three_frames_one_beat`). Two theorems name a reader with records, and neither reader is in this carrier: `lean/CIRISHolon/LocalState.lean` (namespace `CIRISHolon.LocalStateDraft`) holds a labelled control at N = 2 (`walker_N2`, on reader records at pi/12), and `lean/CIRISHolon/ReadStack.lean` the kept reader (`kept_three_thirds`). Both are context here, not witnesses.

This stake does not test what the spine proves. The spine proves that the one-walker view of a pair in contact is not closed and that the joint step returns. The stake reads the size of what that view loses in one beat, on the object the spine names: the pair in contact, never the lone walker. It constructs both hypotheses of `cyclic_reversible`: the box is finite, so the joint state space is finite-dimensional over ℂ, and the beat is unitary, so it is injective. G-TR1 checks the coded inverse, which is what the instrument owes that theorem. The stake builds no projector P for the view, so `relational_closure_witness` and `closure_iff` are context: the view is an expectation of J_0(k), and what it loses is read as a number, not as P∘T∘Q ≠ 0.

PAIR_B as the kernel runs it. A pulse follows the shift of 0-based hop h in {2, 3, 7, 8, 12, 13}, after h + 1 sub-steps: at `CubeWalk` `pos 3 = (1,1,2)`, a face middle, and `pos 4 = (1,2,2)`, an edge middle, of each frame (`engine/kernel/walkers.mjs`: `rs_hit(1, step)`, then every walker's shift, then the pulse; `conformance/unify/RCA_CAUSAL_RESULTS.md`: the PAIR_B mask 0x318c). `RelationalEndToEnd.interior_strata` puts pairB at `pos 2 = (1,1,0)` and `pos 3`, two face middles, one sub-step earlier. The carrier is the kernel's schedule, and `six_pulse_geometry` is cited for the index list it states.

The record. `conformance/unify/reader_explore/shear-exact/REPORT.md` reads this echo on seven boxes at the record's charge, by exact enumeration on L = 4, 6 and 8 and by sampling on L = 10, 12, 16 and 20. `conformance/unify/reader_explore/kinetic/REPORT.md` concludes "The uniform walker gas has number diffusion and no Navier-Stokes window at any density". `conformance/unify/reader_explore/collective-kubo/REPORT.md` concludes that a Kubo shear viscosity is not readable from the family's transverse response and names five missing pieces. `conformance/unify/reader_explore/read-walk/REPORT.md` reads how far the free beat turns a spin along colour's axis and across it. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's component and norm tolerances. `conformance/unify/RCA_KERNEL_BRIDGES.md` holds the bridge row. The stationary reference state is GANTT A11's and is not used here.

## 1. The question

A reader keeps one walker's transverse current and lets the partner go. How much of its view does that reader lose in one beat, per unit partner density, and is the loss a relaxation, a viscosity, or nothing? Five lines answer, and two of them are repeats. RATE (the loss's size at L = 14) and WAVE (its dependence on the wave number) are declared repeats of the record: L = 14 lies between the seen boxes L = 12 and L = 16, where `g` is 0.0573 and 0.0555 and `R(y1)/R(q0)` is 0.9998 and 1.0006. The two lines replay the explorer's read by exact enumeration and with a second instrument, and their answers are credited as replays, not findings. The new reads are C0 and CP (whether the loss follows the contact's single-pulse count at charges no one has read on this echo) and AXIS (whether it depends on the axis of the current the reader keeps). The read at q = +2/3 is printed with no answer: no edge separates the count from blindness there (section 5).

## 2. Carrier

Two labelled spin-1/2 walkers, N = 2, on the even class of a periodic box of side L half-cells. The class side is S = L/2 and V_class = S^3 is the number of class sites. The representation is the walker kernel's even sector (`walkers.mjs` `evenSector`): a class coordinate u stands for x = 2u + p, with one parity p per axis shared by both walkers, turned at each weight-one hop and reset each beat. Full coordinates, not relative ones. The contact angle is theta = pi/24 and the schedule is PAIR_B, placed as section 0 places it. The contact is `C = exp[-i theta (P_singlet + q A (x) A)]`, `A = n.sigma`, `n = (1,1,1)/sqrt 3`, applied as one simultaneous exponential. The beat is three frames of five hops (`step2_three_frames_one_beat`).

- Start states: walker 0 at class site 0 with `sigma_x = +1` or `-1`. Walker 1 is in one product basis state chi: a site of the class grid (the site of walker 0 included) and a spin up or down along z. Every chi is taken in turn: 2 V_class partner states. Exact enumeration, no sampling.
- Out: T beats with the contact on, `beat()` on a `walkers.mjs` instance at theta.
- Back: the state is copied into a second `walkers.mjs` instance at theta = 0 and taken back by `beat(true)`, the free inverse of both walkers. With the contact off the two walkers do not act on each other, so the free inverse of both equals walker 0's own free inverse on every read of walker 0. G-TR3 checks this on the hop-by-hop host with the contact on going out.
- Read, once, after the way back: walker 0's spin-current mode `J_0(k) = sigma_{0,x} cos(k . u_0)` on the class grid, with `u_0 = x_0 / 2` at the beat's end. The staked modes are `k = 0` (q0) and `k = (0, 2 pi / S, 0)` (y1). The gates also read y2 (`k = (0, 4 pi / S, 0)`), z1, x1 and the sine part of y1.
- `E_self(T; k) = (1 / (2 V_class)) sum over chi of (1/2) [<J_0(k)>_(+,chi) - <J_0(k)>_(-,chi)]`, `R = 1 - E_self`, `g = R V_class / T`.
- The joint reads, printed at every run (G-TR7). `E_1(k)` is walker 1's mode `J_1(k) = sigma_{1,x} cos(k . u_1)`, with the same half-difference and normalisation, after the same way back (walker 1 freely reversed, so both walkers are read at the start's time). `E_pair(k)` is the read of `J_0(k) + J_1(k)` in one pass on the joint state, and `1 - E_pair` is the part of the current the pair as a whole lost. `C_b(k)` is the mean over the 4 V_class starts of `<sigma_{0,x} cos(k . u_0) sigma_{1,b}>`, for b = x, y, z, at q0 and y1.
- On the AXIS line alone: walker 0 starts in the eigenstate of `A_0 = n.sigma_0` with eigenvalue +1 or -1, and the read is `J_0^n(0) = A_0` at `k = 0`. Everything else is as above.
- Regime of every number below: this carrier, T = 1 beat, the uniform mixture over the partner. At L = 8 the wave numbers are `pi m / 4`, so every weight-one hop turns the spin by a multiple of pi/2 and every weight-two hop by a multiple of pi. These are Clifford turns, and the free walk recurs every 4 beats. The four L = 8 lines read ratios on that box alone.

## 3. The view, and the three relational rows

- One thing or the set: the set. The carrier is the pair in contact. The view is one walker's current mode. No lone walker's read is staked.
- Which reader: one read, taken once, after the way back. It keeps `J_0(k)` and drops walker 1 and the pair's joint state. The reader is the observable `J_0(k)`, not a walker's reader with a record, so the kept and fresh readers of `ReadStack.lean` do not arise.
- The joint: measured. G-TR1 reverses both walkers with the contact on and reads the whole state back. G-TR7 reads the pair's mode in one pass against the two walkers' own reads, and prints where the tagged loss went: walker 1's mode `E_1`, the part the pair as a whole lost, `1 - E_pair`, and the correlations `C_b`.

## 4. Gates, each with its planted fault

A gate that is red means no staked read is taken. Each plant below acts on one term, names the gate it must turn red, gives its landing value (on paper, or from a run off the staked points), and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green, and a failed plant voids the campaign before any read: every line is then NOT-READ (section 5). The gates and plants run first, at the instrument's commit, which the results document names. The staked reads are taken only after every gate is green and every plant has turned its gate red.

- **G-TR0** digests: `walkers.mjs` as committed and the hop-by-hop host's own loader each refuse a walker binary whose sha256 is not the header's, and the reads and plants run through those two loaders alone. EXACT. Plant: one byte of a scratch copy of the binary flipped and the copy offered to each loader. It lands at a refusal by both, 2 of 2.
- **G-TR1** the control, both reversed: T = 1 out and back with the contact on at N = 2, L = 8, every chi and both signs, by `beat()` then `beat(true)` on one `walkers.mjs` instance. The largest amplitude error must be at most `1e-13` and the norm error at most `1e-11`, the tolerances of `conformance/unify/RCA_N_WALKER_CHECK.md` for the adjoint reversal. G-TR1 checks the coded inverse: it bounds no forward error, and no bar of this stake rests on it. Plant (hop-by-hop host): the pulse of hop 13 left out of the inverse. It lands at an amplitude error of 2.92e-3 (R3's run at this point).
- **G-TR2** contact off, and the free walk against its exact recurrence. (a) theta = 0 out and back at N = 2, L = 8: `|R|` at most `1e-13` on q0 and y1. Plant: "off" built with theta = pi/2400. It lands at `R(q0) = 8.82e-8` and `R(y1) = 8.83e-8` (R3). (b) Forward only, N = 1, L = 8, contact off: walker 0's y1 cosine half-difference after beats 1, 2, 3 and 4 is -0.25, 0, -0.25 and 1, exactly by the box's Clifford turns, within `1e-13` at each beat. This checks the hops forward against an exact reference. Plant: wave number 2 in place of 1 on that read. It lands at 0.5 after beat 1, 0.75 from -0.25 (R1's run of the free walk).
- **G-TR3** one walker reversed equals both reversed on every read of walker 0. The way out has the contact on (theta = pi/24, q = -1/3). One way back is walker 0's own free inverse (the hop-by-hop host: walker 0's hops inverted hop by hop, walker 1 untouched). The other is the free inverse of both (`walkers.mjs` `beat(true)` at theta = 0). N = 2, L = 8, every chi, both signs. The six reads of walker 0 (q0, y1, y2, z1, x1 and the y1 sine) must differ by at most `1e-13`. Plant: walker 1 reversed in place of walker 0. It lands at a difference of 1.25 (R3).
- **G-TR4** replay of a seen point: N = 2, L = 8, T = 1, q = -1/3, mode q0 gives `R = 8.79615370829812e-4` within `1e-10`, compared as numbers. That value is the 15 digits read by R3 and by mend 1's replay. Plant (hop-by-hop host): PAIR_A in place of PAIR_B. It lands at `R = 9.3646003e-4`, 5.684e-5 off (R2, R3).
- **G-TR5** the hop-by-hop host against the committed host: the hop-by-hop host's forward beat and `walkers.mjs` `beat()` leave the same state after 1 beat at N = 2, L = 8, contact on, from a seeded random state with every amplitude nonzero: 0 differing bytes. EXACT. Plant: the pulse taken before the hop it follows. It lands at 214,886 of 262,144 bytes differing (R3).
- **G-TR7** the pair's read, computed two ways, at N = 2, L = 8, q = -1/3, on the six modes: `E_pair(k)`, read in one pass on the joint state, must equal `E_self(k) + E_1(k)`, each read by its own per-walker routine, within `1e-13`. Every run also prints, as reads of their own, `E_1` at every mode, `1 - E_pair`, and `C_b(k)` for b = x, y, z at q0 and y1. Plant: walker 1's spin read with its sign turned, in the per-walker routines only. It lands at `2 |E_1(q0)| = 9.0270e-5` (`E_1(q0) = 4.513524e-5` by R3, `4.51352413201951e-5` by mend 1's replay), and moves each `C_b` by twice its value.
- **G-TR8** the second instrument: the blind author's program (section 12) gives every `R`, `E_1` and `E_pair` of the five runs and of G-TR4's replay within `eps = 1e-10` of the staked host's values (section 6). The program applies no gate and is given no bar and no value. At the points of G-TR1, G-TR2 and G-TR4 it prints named rows as well: the round trip's largest amplitude error and norm error (G-TR1), `R(q0)` and `R(y1)` with the contact off (G-TR2 (a)), walker 0's free y1 cosine half-difference at N = 1 after beats 1 to 4 (G-TR2 (b)), and the replay row (G-TR4). After the program is delivered and committed, the harness applies to those rows the bars and targets of G-TR1, G-TR2 and G-TR4, by the same comparison routines, whose plants convict them; G-TR8 is red if any of them fails. The program is committed unchanged before the staked host computes any staked row (section 12). Plant: the staked host's replay row made with PAIR_A, set against the second instrument's PAIR_B row. It lands at a difference of 5.684e-5, past `1e-10`.
- **G-TR9** the charge the kernel receives: one pulse on a held pair (every hop left out, both walkers at one class site, the partner's spin mixed) at q = -1/3, 0, +1/3 and +2/3 along x, and at q = -1/3 along n, made on two paths. The first is `walkers.mjs` as committed: its `collide()` (one pulse, no hop) on an instance that the harness builds with the routine and the (theta, q) of the staked runs, so the charge checked is the one the staked reads' instances receive. The second is the hop-by-hop host. Each is checked against section 6's `keep` within `1e-13`: 0.9894043786329, 0.9957224306869, 0.9969884501202 and 0.9931928017603 along x, and 0.9957224306869 along n. Mend 2's run of the first path at L = 4 reads all five within 3.3e-16 (section 8). Plant: q = -1/3 passed where q = 0 is asked, on each path. It lands at 0.9894043786329, 6.3e-3 from 0.9957224306869.

There is no G-TR6. Draft 1's G-TR6 compared a free curve on a reader tier that is a separate deliverable under a contract of its own (`engine/kernel/SPEC_READER.md`, a draft). It guarded no staked read and is withdrawn from this stake, together with the tier's half of G-TR0 and the tier's files (section 15).

## 5. The lines, their cells and their edges

Every edge is the geometric middle of the facing ends of two neighbouring cells' bands, or a tenth of the lowest nonzero cell. A cell is a hypothesis's derived value or derived band (section 6). Where the record also puts a hypothesis in a seen band (on RATE, the run over the count seen on L = 8 to 20; on WAVE, the seen boxes), that band is printed beside the cell and places no edge, so no edge rests on a seen read. On RATE the lowest nonzero cell is the count, 0.063574, and the edge below it is a tenth of it, 0.0063574. Above the top cell, an edge is the lower edge reflected about that cell (one over the lower edge, on a ratio whose cell is 1). WAVE's edges follow the same rule: a tenth of 0.5, and the geometric middle of 0.5 and 1. One region holds every possible read on each line, so exactly one branch fires per line. NOT-READ comes first on every line. It fires on a red gate, a plant that leaves its gate green, a line plant that lands outside its region, a digest that differs, a run stopped on cost, or a host that differs between the gates and the reads (both are run at the instrument's commit, which the results document names).

The count hypothesis carries a band. A single pulse on a coincident pair keeps `keep(q)` of the tagged current (section 6). Six pulses at the uniform coincidence rate give `g_count(q) = 6 (1 - keep(q))`. The run at L = 8, q = -1/3 is 0.885513 of that count. The part that is not a sum of single pulses, the cross part, contributes -7.2783e-3 to `g` there, and section 6 does not derive its charge dependence. "The pulse count" is therefore single pulses at the count plus a cross part of one of four forms: proportional to the count, constant in q, proportional to q, or proportional to q^2. Its cells are the bands those four forms span.

| line | read | cells (hypothesis: value or band) | regions |
|---|---|---|---|
| RATE | `g` at L = 14, q = -1/3 | the view is closed: 0; six pulses at the uniform coincidence rate: 0.063574, and the run over the count seen on L = 8 to 20 puts it at 0.054673 to 0.057280; a loss that grows as the side: 0.098517, refuted on the record (it gives 0.1126 at L = 16 against the seen 0.0555); the pair held at coincidence: 0.34053 | CLOSED `g < 0.0063574`; COUNT-RATE `0.0063574 <= g < 0.07914`; AREA-RATE `0.07914 <= g < 0.18316`; HELD, the held order or more, `g >= 0.18316` |
| WAVE | `w` at L = 14, q = -1/3 | a rate `nu k^2`, the form of a conserved current: 0, which no host without a fault reaches (the singlet part hands walker 0's `sigma_x` to the partner, 4.2776e-3 per coincident pulse along n, so `R(q0) > 0`); a relaxation flat in k: 0.5, and the seen boxes put it at 0.4993 to 0.5001; a loss of the uniform part alone: 1 | VISCOUS `w < 0.05`; FLAT `0.05 <= w < 0.7071`; INVERTED `w >= 0.7071` |
| C0 | `c` at L = 8, q = 0 | the singlet part dropped by a host fault: 0; the pulse count: 0.326618 to 0.455906 (0.403711 with the cross part proportional to the count); blind to the charge: 1; the numerator and denominator runs swapped by a host fault: 2.1934 to 3.0617 | ZERO `c < 0.032662`; COUNT `0.032662 <= c < 0.675208`; BLIND `0.675208 <= c < 1.481024`; ABOVE `c >= 1.481024` |
| CP | `c` at L = 8, q = +1/3 | the pulse count: 0.191685 to 0.450261 (0.284226 with the cross part proportional to the count); blind to the charge, or to its sign: 1; the runs swapped by a host fault: 2.2209 to 5.2169 | COUNT `c < 0.671015`; BLIND `0.671015 <= c < 1.490279`; ABOVE `c >= 1.490279` |
| AXIS | `c` at L = 8, q = -1/3, spin and read along n | the travel keeps the current on colour's axis, where a pulse keeps `cos^2(theta/2)`, a hypothesis the record already disfavours for the free travel (section 8), so a KEPT read is credited as a surprise against the record and not as a replay: 0.326618 to 0.455906 (0.403711 with the cross part proportional to the count); the travel turns every axis alike before the pulses: 1 to 1.129288 (1 with the same cross part on both axes, 1.129288 with none along n); the travel turns the current across colour's axis: 1.298144 to 1.465980 | KEPT `c < 0.675208`; BLIND `0.675208 <= c < 1.210776`; ACROSS `c >= 1.210776` |

The read at q = +2/3, `c2`, is printed with its bar and carries no answer. The count's band there runs from 0.208362 to 0.984093 and comes within 0.016 of blindness's 1, so no edge separates the two.

Kills. Each branch kills the other cells' hypotheses on its line, worded to its region, and nothing wider.

- RATE. CLOSED kills "six pulses at the uniform coincidence rate", "a loss that grows as the side" and "the pair held at coincidence": this reader loses nothing on this carrier. COUNT-RATE kills "the view is closed", "a loss that grows as the side" (already refuted on the record) and "the pair held at coincidence": the pair parts between pulses. AREA-RATE kills "the view is closed", "six pulses at the uniform coincidence rate" (the loss is not a rate per unit partner density) and "the pair held at coincidence". HELD kills "the view is closed", "six pulses at the uniform coincidence rate" and "a loss that grows as the side": the loss is at the held order or more, and the pair does not part between pulses.
- WAVE. VISCOUS kills "a relaxation flat in k" and "a loss of the uniform part alone", and reads `nu = R(y1) / (T k^2)` at `k = 2 pi / S`; no faultless host reaches it, so a VISCOUS read also records a fault the gates missed. FLAT kills "a rate `nu k^2` is readable from the tagged mode on this carrier" and "a loss of the uniform part alone". INVERTED kills "a rate `nu k^2`" and "a relaxation flat in k".
- C0. COUNT kills "blind to the charge": at q = 0 the loss falls as the count does. BLIND kills "the pulse count", with every one of its four cross forms. ZERO and ABOVE are host-fault cells: section 6's own algebra has the singlet part alone losing `sin^2(theta/2)` per coincident pulse, and swapping the two runs inverts `c`. A read there kills "the gates convict every host fault on this line", and grades no physics hypothesis.
- CP. COUNT kills "blind to the charge, or to its sign". BLIND kills "the pulse count", with every one of its four cross forms. ABOVE is a host-fault cell, as on C0.
- AXIS. KEPT kills "the travel turns every axis alike" and "the travel turns the current across colour's axis". BLIND kills "the travel keeps the current on colour's axis" and "the travel turns the current across colour's axis". ACROSS kills "the travel keeps the current on colour's axis" and "the travel turns every axis alike". The record already reads the free travel. A free walker started along n is on -1 at the beat's end with chance 0.487630 (section 8), which runs against KEPT's premise for the free travel, so the line's open content is BLIND against ACROSS on the coincident pair. "The loss does not depend on the axis" would need a band around 1 that section 6 does not derive. BLIND's region is "the travel turns every axis alike" and no wider. The cross part along n is not derived (section 6), so each AXIS kill holds for the hypothesis it kills with a cross part along n inside the range that keeps that hypothesis in its own region (section 6: KEPT below +1.2346e-2, BLIND from -2.5563e-2 to +4.587e-3, ACROSS above -1.4367e-2), and no wider.

Line plants, each with its value on paper.

- On RATE: the contact off (theta = 0) at L = 14 on the staked carrier. `R` is at roundoff, so `g = 0` within `343 x 1e-13`, CLOSED.
- On WAVE: no contact (theta = 0), and walker 0 translated rigidly by 2 class sites along y after the way back and before the read (the spinor moved whole, by no hop). `R(q0) = 0`, `R(y1) = 1 - cos(4 pi / 7) = 1.2225`, `w = 0`, VISCOUS.
- On C0 and CP: the numerator run made at q = -1/3. `c = 1`, BLIND.
- On AXIS: the way out is six pulses and nothing else (every hop left out, the pair held at one site), and the way back is nothing, on both axes. `c = 0.1464466 / 0.3405341 = 0.430050`, KEPT.

## 6. The bars, each with its derivation

- The count. A beat has six pulses (`six_pulse_geometry`). Under a uniform partner a pulse finds the pair coincident with chance 1 / V_class. One pulse on a coincident pair, averaged over the partner's spin, keeps `keep(q) = cos^2(theta/2)/3 + (2/3)[cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q)]` of the tagged current. That is 0.9894043786329, 0.9957224306869, 0.9969884501202 and 0.9931928017603 at q = -1/3, 0, +1/3 and +2/3; R3's 4 x 4 algebra agrees within 2.4e-15. So `g_count(q) = 6 (1 - keep(q))` is 0.0635737, 0.0256654, 0.0180693 and 0.0408432. To second order, `1 - keep(q) = theta^2 (1/4 - 2q/3 + 4q^2/3)`. The single-pulse loss carries a term linear in q, the interference of the singlet part with the charge part.
- The cross part. At L = 8, q = -1/3 the replayed `g = 0.0562953837331079` is 0.885513 of the count. The part `X0 = g - g_count(-1/3) = -7.2783e-3` is not a sum of single pulses. It is the interference between pulses: PAIR_B's pulses come in pairs one hop apart, and later pulses meet the pair again after it has parted. Its charge dependence is not derived here; at second order in theta it is a polynomial of second order in q. With `X(q)` the cross part, `c(q) = [g_count(q) + X(q)] / [g_count(-1/3) + X0]`. The four forms give, at q = 0, +1/3 and +2/3:
  - proportional to the count: 0.403711, 0.284226, 0.642454;
  - constant: 0.326618, 0.191685, 0.596227;
  - proportional to q: 0.455906, 0.450261, 0.984093;
  - proportional to q^2: 0.455906, 0.191685, 0.208362.

  The bands are 0.326618 to 0.455906 on C0, 0.191685 to 0.450261 on CP, and 0.208362 to 0.984093 at q = +2/3. The last reaches 1 within 0.016, so that read is printed and staked on no edge. The four forms are four members of the family `X(q) = a + b q + c q^2` through `X(-1/3) = X0`, which has two free parameters; the count's band is the span of these four and no wider, and a BLIND read kills the count with these four forms only (section 5, section 11).
- The charge lines' edges. On C0, COUNT to BLIND is `sqrt(0.455906 x 1) = 0.675208`, BLIND to ABOVE is `1 / 0.675208 = 1.481024`, and ZERO to COUNT is `0.326618 / 10 = 0.032662`. On CP, `sqrt(0.450261) = 0.671015` and `1 / 0.671015 = 1.490279`. The swap-fault cells are `1 / c` on the count's band: 2.1934 to 3.0617 on C0, and 2.2209 to 5.2169 on CP.
- The loss that grows as the side: `g(14) = g(8) x 14/8 = 0.098517`, from the replayed `g(8) = 0.0562953837331079`. At L = 16 it gives 0.1126, against the seen 0.0555: refuted on the record. It stays a cell so that RATE's regions stay whole. RATE's edges are `0.063574 / 10 = 0.0063574`, a tenth of the count, the lowest nonzero cell (draft 2 printed 0.0064, which no rule gave; the record's seen band, 0.054673 to 0.057280, places no edge, section 5), `sqrt(0.063574 x 0.098517) = 0.07914` and `sqrt(0.098517 x 0.34053) = 0.18316`.
- The held pair: six pulses on a pair that stays coincident lose `3.4053e-1` of the tagged current (`conformance/unify/reader_explore/shear-exact/REPORT.md`). As a rate on the coincident share, that is `g = 0.34053`.
- The axis. Along n, one pulse keeps `cos^2(theta/2) = 0.9957224307` of the tagged current at every q: the charge part `A (x) A` commutes with `A_0`, and the pair's current along n is kept whole, the tagged walker's loss being the partner's gain. Across n at q = -1/3, one pulse keeps `cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q) = 0.9862453526`. The AXIS cells follow.
  - KEPT: the numerator's single pulses keep `cos^2(theta/2)`, with the same four cross forms, which gives 0.326618 to 0.455906. The count's own ratio, 0.403711, is C0's, since at q = 0 every axis is kept as n is at every q.
  - BLIND: the same loss on n as on x. That is 1 with the same cross part on both axes, and `0.0635737 / 0.0562954 = 1.129288` with no cross part along n.
  - ACROSS: the count across n, `6 (1 - 0.9862453526) = 0.0825279`. That gives 1.298144 with the cross part proportional to the count, 1.336691 with x's cross part, and 1.465980 with none.
  - The edges are `sqrt(0.455906 x 1) = 0.675208` and `sqrt(1.129288 x 1.298144) = 1.210776`.
  - The cross part along n at q = -1/3, `X_n`, is neither derived nor read (x's, X0, is read off the replay). KEPT and ACROSS take it from x's four forms, between X0 and 0; BLIND takes it equal to x's (the travel turns both axes alike, so the cross part is alike too), or none at the band's far end. Each region holds its hypothesis over a wider range of `X_n`. KEPT holds for `X_n < +1.2346e-2`, 1.70 times `|X0|` of the sign opposite to X0's: a cross part along n of X0's size reads KEPT with either sign (0.326618, or 0.585195 with the opposite sign). BLIND holds for `-2.5563e-2 <= X_n < +4.587e-3`, ACROSS for `X_n >= -1.4367e-2`. No cell or edge moves; section 5's AXIS kills are limited to these ranges.
  - The AXIS plant: six pulses with no hop between them are one pulse of angle 6 theta, which loses `sin^2(3 theta) = 0.1464466` along n and 0.3405341 along x. That gives `c = 0.430050`, and R3's run of the kernel's `collide()` reads 0.430050.
- The walk's symmetries make twins of the staked reads, and the reserve (section 9) holds them.
  - The mirror `P Theta` (`P: u -> -u` on the class grid at whole beats; `Theta = i sigma_y K` on both walkers) commutes with every hop and with the free inverse, and sends `C(theta)` to `C(-theta)` (`P_singlet + q A (x) A` is unchanged and `Theta` is antilinear). It maps the start `(+, chi)` to `(-, chi')`, with `chi -> chi'` a bijection of the partner states. It maps `J_0(k)` to `-J_0(k)` for the cosine modes, and `A_0` to `-A_0` on AXIS. Term by term, `E_self(theta) = E_self(-theta)` on every box, charge, mode, axis and T.
  - A half turn about a coordinate axis, made on space and spin together, commutes with every hop. It moves n to another body diagonal and sends `sigma_x` to `+-sigma_x`, so the staked reads come back with the contact (and, on AXIS, the tagged spin and the read) along any of the three other body diagonals.
  - The contact is unchanged under `theta -> theta + 2 pi` with `q -> theta q / (theta + 2 pi)`, since `P_singlet` has the eigenvalues 0 and 1 and `A (x) A` has the eigenvalues +1 and -1.
- G-TR8's bar, `eps = 1e-10` on every `R`, is derived from what it protects. Two instruments whose rows agree within eps move:
  - `g` at L = 14 by at most `343 eps = 3.43e-8`;
  - `c` at L = 8 by at most `(eps / R(-1/3)) (1 + c)`, with `R(-1/3) = 8.796e-4`: 2.27e-7 at `c = 1`, 2.82e-7 at C0's upper edge 1.481024, and 2.83e-7 at CP's 1.490279;
  - `w` by at most `eps / (R(q0) + R(y1))`, which is 3.1e-7 at the seen size of `R` at L = 14 (`g` at least 0.0547 on the seen boxes).

  Each is under the lines' margin `1e-6`. The bar rests on no bound per amplitude. The first instrument's forward accuracy is checked against exact or independent references: the free walk's exact recurrence (G-TR2 (b)), the one-pulse closed form (G-TR9), and the 15-digit replay by an independent host (G-TR4). The second instrument's printed rows meet the same recurrence and the same replay value, applied by the harness after its delivery (G-TR8); the program is given neither. The round trip of G-TR1 checks the inverse's code; it is not an error bar.
- The margins. Every line's margin is `1e-6`. Each read is an exact enumeration on one instrument, and G-TR8's bar moves every read by less, as above.
- The tolerances `1e-13` and `1e-11` are the walker kernel's own, from `conformance/unify/RCA_N_WALKER_CHECK.md`. No bar is taken from a staked read.

## 7. Forecast (it counts zero)

COUNT-RATE with `g` near 0.056; FLAT; COUNT on C0 and CP; `c2` printed near 0.64; BLIND on AXIS. The argument for BLIND: a hop turns the spin about the hop's axis by an angle that grows with the wave number, and a walker started at one site holds every wave number alike. After one such turn the mean squared part of any start axis along n is 1/3, the x axis's own share. On the record a free walker started along n is on -1 at the beat's end with chance 0.487630 (section 8): the free half of that argument, already read. At L = 8 the turns are Clifford. The x axis goes to `+-x`, `+-y` or `+-z` at every wave number, so its share along n is exactly 1/3 at every pulse, and n goes to a body diagonal, with share 1 or 1/9. The argument drops the coherence between wave numbers that a coincidence keeps, and it is not a run.

## 8. Seen when this was written

By the explorers, on this echo, q = -1/3, PAIR_B (`conformance/unify/reader_explore/shear-exact/REPORT.md`):
- `g` at T = 1 on L = 4, 6, 8, 10, 12, 16, 20: 0.0673, 0.0611, 0.0563, 0.0554, 0.0573, 0.0555, 0.0547, exact on L = 4 to 8 and sampled above;
- `g` at T = 2, 4, 8, 12 on the same boxes (its tables);
- `R(y1)/R(q0)` at T = 1: 1.0743, 1.0149, 1.0017, 1.0028, 0.9998, 1.0006, 1.0018, so `w` is 0.4993 to 0.5001 on L = 8 to 20;
- N = 3 against N = 2 per partner on L = 4, 6, 8;
- one pulse keeps 0.9894043786, and six pulses on a held pair lose 3.4053e-1;
- the run over the count: 1.058, 0.960, 0.886, 0.872, 0.901, 0.874, 0.860.

L = 14 lies between L = 12 and L = 16, so RATE and WAVE are bracketed by these reads.

By the explorers, on other reads of the same carrier (`conformance/unify/reader_explore/collective-kubo/REPORT.md`): the window sum of the current response in a static link at N = 2, one beat, L = 4 to 24 in steps of 2, in three orientations (its section 3a, which includes L = 14 and L = 8); and the time-resolved correlator's `kappa` at L = 3, 4, 6, 8, 10, 12. Those are a different observable on a different start state (every label uniform over all eight classes). The window sum changes sign with orientation and does not give `E_self`.

By the explorers, on the free walk (`conformance/unify/reader_explore/read-walk/REPORT.md`, its section 4): a free walker started on `A = +1` along n, zone mean over 4,096 modes, is on -1 at the beat's end with chance 0.487630 with no read. The free turning `R_end / k^2` is 0 along (1,1,1), 5.998200 along (1,0,0), and 8.997225 along (1,-1,0)/sqrt 2 and along (1,1,-2)/sqrt 6. Regime: one free walker, no contact, a mean over modes. It reads whether the free travel keeps a spin along colour's axis, and it runs against KEPT's premise for the free travel (section 5).

By the explorers, on the kinetic closure (`conformance/unify/reader_explore/kinetic/REPORT.md`, item 1): `gamma_out = 0.05538 +- 0.00017` cells^3 per beat. It has the same contact, charge and schedule, on two walkers on the cell sublattice with spins and momenta maximally mixed, a relative plane wave, and the total momentum twist-averaged. It is read on the contact kernel in relative coordinates, that report's regime: the chance per beat that a pair leaves its incoming plane wave, times the number of cells, in that report's units. It is a different observable on a different state. It does not give `E_self`, and no cell or edge of this stake is taken from it.

By the explorers, at other charges, on a different read (`conformance/unify/reader_explore/triple-cell/REPORT.md`): three walkers' coincidence weights at q = 0 and q = 2/3, L = 16, beat 1.

By the reviewers of draft 1, off every staked point:
- R1, the free walk at N = 1 on L = 8 and 12. The sine reads are at most 1.0e-16. On L = 8 the y1 cosine half-difference after beats 1 to 4 is -0.250000, 0, -0.250000, 1.000000, and the y2 one is 0.500000, 1.000000, 0.500000, 1.000000.
- R3, at the replay point: `R(q0)` to `R(x1)` to 15 digits; G-TR1, G-TR2, G-TR3 and G-TR5 with their plants' landings; walker 1's q0 read, -3.397689e-5 with walker 1 not reversed and 4.513524e-5 with walker 1 freely reversed; the kernel's one-pulse keeps and the held pair's six-pulse losses.
- R2: PAIR_A's `R = 9.3646003e-4` at the replay point.

By the author of draft 1: the replay N = 2, L = 8, T = 1, q = -1/3, with `R(q0) = 8.796154e-4`, `g = 0.056295`, `R(y1) = 8.810732e-4`, `R(y2) = 8.832199e-4`, `R(z1) = 8.426496e-4`, `R(x1) = 7.301048e-4`, joint inverse error 1.110e-16, in 3.4 s. Also a free curve on the reader tier's prototype (draft 1's G-TR6, withdrawn).

By the author of mend 1 (draft 2), at the replay point through `walkers.mjs` as committed (forward `beat()` at theta, the state copied to a theta = 0 instance, then `beat(true)`):
- `R(q0)`, `R(y1)`, `R(y2)`, `R(z1)`, `R(x1)` = 8.79615370829812e-4, 8.81073211922101e-4, 8.83219857374717e-4, 8.42649630925951e-4, 7.30104770037099e-4, R3's to 15 digits;
- `E_1(q0) = 4.51352413201951e-5` and `E_1(y1) = 4.73580684463407e-5`;
- `1 - E_pair` = 8.34480129508375e-4 (q0) and 8.33715143475300e-4 (y1);
- `|E_self + E_1 - E_pair|` at most 1.2e-15;
- `C_x(y1) = 1.23585717488175e-5`.

By the reader of mend 1 (`study/forward/kernel.g9.tagged_return/reviews/MEND1_READ.md`): arithmetic on section 6's closed forms and the replayed values, and no kernel run.

By the author of mend 2 (this draft), off every staked point:
- G-TR9's first path, through `walkers.mjs` as committed: `collide()` once on a held pair (both walkers at class site 0, every hop left out), N = 2, even class, L = 4, the partner's spin up and down along z, the tagged spin +- along the read's axis. The keeps are 0.9894043786329, 0.9957224306869, 0.9969884501202 and 0.9931928017603 along x at q = -1/3, 0, +1/3 and +2/3, and 0.9957224306869 along n at q = -1/3, each within 3.3e-16 of section 6's closed form;
- arithmetic only, no kernel run: the AXIS ranges of the cross part along n (section 6).

By the lead, by 4 x 4 algebra and no kernel run (`conformance/unify/reader_explore/lead/pulse_keep.mjs`, `axis_cells.mjs`): one pulse on a coincident pair with the partner's spin mixed, on the axes x, n, (1,-1,0) and (1,1,-2) at q = -1/3, 0 and +2/3. Along n the tagged walker keeps 0.9957224307 at each q and hands 4.2776e-3 to the partner, and the pair loses nothing. Across n at q = -1/3 it keeps 0.9862453526. The held pair's six-pulse losses are 0.1464466 and 0.3405341.

Not seen by anyone, on the record searched (the reports above, the three reviews, the read of mend 1, the lead's files and the runs of the authors of draft 1 and of both mends): `E_self` at N = 2, L = 14 (bracketed, section 1); `E_self` at any charge other than -1/3; `E_self` with the tagged spin on any axis but x.

## 9. The staked parameter point, and the reserve

N = 2, T = 1, PAIR_B, theta = pi/24: L = 14 at q = -1/3 (modes q0 and y1); L = 8 at q = 0, +1/3 and +2/3 (mode q0); and L = 8 at q = -1/3 with the tagged spin and the read along n (mode q0). None of these was run on this read by an explorer, by the lead, by a reviewer, by the reader of mend 1, or by the author of draft 1 or of either mend.

The reserve. These regions stay unread until the results are committed, by anyone, on any instrument. They hold the read `E_self` and every read of walker 0's loss, at every N, wherever the walk's symmetries (section 6) or the record's box-independence of `g` would give a staked number or bracket it:
- q other than -1/3 on any box but L = 8;
- at L = 8, any q other than -1/3, 0, +1/3 and +2/3;
- at L = 8 and q other than -1/3: T of 2 or more, any mode other than q0, any angle other than pi/24 (theta + 2 pi included), or a tagged axis other than x;
- the tagged spin along n on any box but L = 8, and at L = 8 with T of 2 or more, any mode other than q0, or any angle other than pi/24;
- every negative angle (the mirror's twins);
- the contact along any of the three other body diagonals (the half turns' twins).

The held pair with every hop left out lies outside the reserve: its one pulse is the closed form `keep(q)` (G-TR9). Every gate, plant and line plant point is declared in the points blocks of section 14 and lies outside the reserve, and the reserve blocks there are the regions' exact statement. Neither mend ran a point of the reserve; mend 2 ran G-TR9's held pair alone (travel 0, L = 4).

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0 names the theorems and which of their hypotheses this carrier constructs; the read is on the pair, the object the spine names. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3: the set; the reader and what it drops; the joint measured by G-TR1 (the whole state) and by G-TR7 (the pair's mode read in one pass against the two walkers' reads, with `E_1`, `1 - E_pair` and the correlations printed). |
| M-REGIME | Every number carries N, L, T, q and the mode. L = 8 is a box of Clifford turns whose free walk recurs every 4 beats (section 2), and section 11 limits the ratios to it. `g` is a loss on this carrier at T = 1, not a transport coefficient. |
| M-BAR-FROM-THE-READ | Section 6: every cell is a derivation or a replayed gate value; no edge comes from a staked read. |
| M-SORTS-NOT-SEPARATES | Section 5 and the pre-review block: each line's hypotheses carry bands that land in different regions; the read at q = +2/3, whose band reaches blindness, carries no answer. |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and each line has a plant with its landing value, acting in the even class on the term it names; a failed plant makes every line NOT-READ. |
| M-CONTROL-CANNOT-FAIL | G-TR1's plant shows the control turning red. RATE and WAVE at L = 14 are declared repeats of the record (L = 14 lies between the seen L = 12 and L = 16) and are credited as replays; the lines that carry new reads are C0, CP and AXIS. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | The label "pulse count" is tested where it differs from "blind", at two charges, with the cross part's four forms as its band; G-TR2 is the contact-off control. |
| M-BARE-CHARGE | q is the contact's charge parameter, a number in `C`. No physical charge of a dressed particle is read. The singlet projector's part alone is the q = 0 line. |
| M-HOMOG | The partner is uniform over the class by construction; the read is a rate per unit partner density on a uniform mixture and says nothing of a partner near the tagged walker (GANTT A11). |
| M-VOLUME-SCALE | RATE's AREA-RATE cell is the test that the read is per volume, and the record already refutes it (section 6); one box is staked, and seven are seen. |
| M-PARITY-PROTECT | The two classes of the box never meet. The carrier keeps both walkers in the even class, and the RATE plant is the contact off, which the even-class representation holds. |
| M-COND-PROBE | The reader is outside the pair's step: it acts once, after the way back. |
| M-ONE-MODEL-DELTA | The count is one model; its hypothesis carries four forms of the cross part, and each charge line sets it against blindness and against host-fault cells. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | The header names the walker kernel's digest and the digest of `walkers.mjs`; the results document names the instrument's commit, at which the gates and the reads are both run; a digest proves which bytes ran and nothing about the read. The reader tier is out of this stake. |
| M-DEVICE-CLASS | CPU WebAssembly under Node, one device class; each run is made twice and the outputs compared byte for byte. |
| M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT | No clamp is used. The second instrument shares no kernel, host or session with the first. It shares one foot, the sheet, written by this stake's author from section 2 and the walk's definitions; G-TR4's replay row, read by an independent host to 15 digits, checks the sheet's transcription. |
| M-MAINTENANCE-LENS | The loss here is the loss of one view per beat. No upkeep or repair process is modelled. |
| M-FORMAT-FLOOR | Rows are printed with 17 significant digits; every gate compares numbers, never printed text (G-TR4 within `1e-10`). |
| M-IDLE-CALIBRATED-TIMEOUT | The cost cap is one hour a run, against an estimate of 524 s for the longest (346 s by R3's timing of the echo on this machine); a stop is NOT-READ, never a read. |
| M-BOUND-HYPOTHESIS-UNMET | Section 0 and the witness lines say which hypotheses this carrier constructs (`cyclic_reversible`: a finite box and a unitary beat; `contact_phase`: the pair's common eigenprojectors), and cite as context the theorems whose hypotheses it does not build (`closure_iff`, `relational_closure_witness`, `walker_N2`, `kept_three_thirds`). |
| M-VACUOUS-SUCCESS | G-TR7 compares a quantity computed two ways, so it can miss; its plant lands at 9.0270e-5. |
| M-UNTESTED-GAP | RATE and WAVE at L = 14 sit in a gap the record brackets; they are named repeats, and the reserve keeps the new reads' neighbours unread. |
| M-RESERVE-BREACHED | The reserve blocks of section 14 hold every point the walk's symmetries or the record's box-independence map onto a staked read; every gate, plant and line plant point is declared and lies outside them. |
| M-NAMED-POINT-SHIFTED | The reserve's parameters are the instrument's own: no shift lies between a named point and the point run. |
| M-TRUNCATION-AS-ERRORBAR | G-TR1's round trip checks the inverse's code and is no error bar; G-TR8's bar is derived from what it protects. The first instrument's forward accuracy is checked against exact or independent references (G-TR2 (b), G-TR4, G-TR9), and the second's printed rows against the same recurrence and replay value, applied by the harness after its delivery (G-TR8). |
| M-VALIDATED-NOT-WIRED | The staked reads run through `walkers.mjs` as committed, the loader G-TR0 tests; the hop-by-hop host has its own loader, also tested by G-TR0, and makes no staked read. G-TR9 checks the contact's charge on the staked reads' own path, `walkers.mjs`'s `collide()` on an instance built as the staked runs build theirs, as well as on the hop-by-hop host. |
| M-SCREEN-SCOPE-UNSTATED | Section 8's "not seen by anyone" is scoped to the records it names: the explorers' reports, the three reviews, the read of mend 1, the lead's files, and the runs of the authors of draft 1 and of both mends. |

## 11. Not claimed

- No viscosity of water.
- No stationary state (GANTT A11).
- No statement at T above 1, at N above 2, or in a box the pair does not fill.
- No statement of the charge or axis ratios on a box whose hops are not Clifford turns: the L = 8 lines read ratios on the one box of section 2's regime.
- The charge and axis lines test the single-pulse count with a cross part of one of four forms. They neither derive nor test the cross-pulse part itself.
- RATE and WAVE replay the record, and their answers are not findings.
- No metric response: "The matter kernel alone supplies no metric evolution."

## 12. The second instrument, made by a blind author

A blind author, in a session started outside the repository, writes a second program from the sheet `conformance/unify/tagged_return1/SECOND_SPEC.md` alone, and that session logs what its harness loaded. The sheet is written after the freeze, from section 2 and from the walk's own definitions. It fixes:
- the box and its class, the fifteen hops with their axes and weights and which part of the spin moves which way, and the contact as one simultaneous exponential;
- (a) the class representation: x = 2u + p, the weight-one offsets `p_a` and `1 - p_a`, and the parity turned at each weight-one hop and reset each beat;
- (b) that a pulse follows both walkers' shifts of its hop, in PAIR_B's placement of section 0;
- (c) the partner states: every site of the class grid with spin up or down along z, the site of walker 0 included;
- the start states, the way out and the way back;
- (d) the read's coordinate at the beat's end, u = x/2;
- (e) the AXIS start spinors and the read `A_0` at `k = 0`;
- the reads, with `E_1`, `E_pair` and the correlations of G-TR7;
- the five parameter points, G-TR4's replay point, and the points of G-TR1 and G-TR2, with the rows G-TR8 names at those three points: the round trip's largest amplitude error and norm error, `R(q0)` and `R(y1)` with the contact off, walker 0's free y1 cosine half-difference at N = 1 after beats 1 to 4, and the replay row;
- (f) the names and format of the output rows, at 17 significant digits;
- (g) the second program's own cost cap, one hour a run.

It gives no value, no bar, no cell, no edge, no line and no expectation, and it names no gate. The program applies no gate: it prints its rows and stops. The program shares no kernel and no host with the first instrument. It shares one foot, the sheet, and G-TR4's replay row checks the sheet's transcription. The order is staked: the program is delivered whole and committed unchanged before the staked host computes any staked row. After that commit the harness applies G-TR1's, G-TR2's and G-TR4's bars and targets to the program's rows at those points, by the same comparison routines as on the first instrument, and gate G-TR8 compares the two instruments' rows; if either is red, every line is NOT-READ.

## 13. Runs and cost

Five runs, one thread each, under `nice -n 19`:
- L = 14: 686 partner states, 470,596 amplitudes a state. It is estimated at 524 s from one timed 3.4 s replay at L = 8 scaled by the cube of V_class, and at 346 s by R3's timing of the echo through `walkers.mjs` on L = 8 to 12 (1.05e-6 s per tuple and beat).
- Four runs at L = 8, 2.2 to 3.4 s each.

The gates take seconds each at L = 8 or on a held pair. The RATE and WAVE plants each take about one L = 14 run, with the contact off. Memory stays under 1 GiB. Surprises that stop the run: a gate red. A read outside every cell's neighbourhood is recorded as its branch and is not rerun with other parameters.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "RATE", "quantity": "g = R V_class / T at N = 2, L = 14, T = 1, q = -1/3, mode q0; a declared repeat",
  "margin": 1e-6, "margin_reason": "the read is an exact enumeration on one instrument, and G-TR8's bar eps = 1e-10 on R moves g at L = 14 by at most 343 eps = 3.43e-8 (section 6)",
  "regions": [{"name": "CLOSED", "hi": 0.0063573}, {"name": "COUNT-RATE", "lo": 0.0063574, "hi": 0.0791399}, {"name": "AREA-RATE", "lo": 0.07914, "hi": 0.1831599}, {"name": "HELD", "lo": 0.18316}],
  "separates": [["the view is closed", "six pulses at the uniform coincidence rate"], ["six pulses at the uniform coincidence rate", "a loss that grows as the side"], ["six pulses at the uniform coincidence rate", "the pair held at coincidence"]],
  "table": [{"hypothesis": "the view is closed", "label": "no loss", "reads": 0, "expect": "CLOSED"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the count 6 (1 - keep(-1/3))", "reads": 0.063574, "expect": "COUNT-RATE"},
            {"hypothesis": "six pulses at the uniform coincidence rate", "label": "the run over the count seen on L = 8 to 20, 0.860 to 0.901, printed beside the cell and placing no edge", "reads": [0.054673, 0.057280], "expect": "COUNT-RATE"},
            {"hypothesis": "a loss that grows as the side", "label": "g(8) x 14/8, refuted on the record", "reads": 0.098517, "expect": "AREA-RATE"},
            {"hypothesis": "the pair held at coincidence", "label": "six pulses on a held pair", "reads": 0.34053, "expect": "HELD"}]},
 {"kind": "plant", "id": "P-RATE", "stake": "RATE", "lands": 0, "must": "CLOSED"},
 {"kind": "stake", "id": "WAVE", "quantity": "w = R(q0) / (R(q0) + R(y1)) at N = 2, L = 14, T = 1, q = -1/3; a declared repeat",
  "margin": 1e-6, "margin_reason": "the same exact enumeration as RATE; G-TR8's bar moves w by at most eps / (R(q0) + R(y1)), 3.1e-7 at the seen size of R (section 6)",
  "regions": [{"name": "VISCOUS", "hi": 0.0499999}, {"name": "FLAT", "lo": 0.05, "hi": 0.7070999}, {"name": "INVERTED", "lo": 0.7071}],
  "separates": [["a rate nu k^2", "a relaxation flat in k"], ["a relaxation flat in k", "a loss of the uniform part alone"]],
  "table": [{"hypothesis": "a rate nu k^2", "label": "R(q0) = 0, reached only by a host fault", "reads": 0, "expect": "VISCOUS"},
            {"hypothesis": "a relaxation flat in k", "label": "R(q0) = R(y1)", "reads": 0.5, "expect": "FLAT"},
            {"hypothesis": "a relaxation flat in k", "label": "the seen boxes L = 8 to 20", "reads": [0.4993, 0.5001], "expect": "FLAT"},
            {"hypothesis": "a loss of the uniform part alone", "label": "R(y1) = 0", "reads": 1, "expect": "INVERTED"}]},
 {"kind": "plant", "id": "P-WAVE", "stake": "WAVE", "lands": 0, "must": "VISCOUS"},
 {"kind": "stake", "id": "C0", "quantity": "c = g(q = 0) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration; G-TR8's bar moves c by at most (eps / R(-1/3)) (1 + c), 2.82e-7 at the upper edge 1.481024 (section 6)",
  "regions": [{"name": "ZERO", "hi": 0.0326619}, {"name": "COUNT", "lo": 0.032662, "hi": 0.6752079}, {"name": "BLIND", "lo": 0.675208, "hi": 1.4810239}, {"name": "ABOVE", "lo": 1.481024}],
  "separates": [["the singlet part dropped by a host fault", "the pulse count"], ["the pulse count", "blind to the charge"], ["blind to the charge", "the runs swapped by a host fault"]],
  "table": [{"hypothesis": "the singlet part dropped by a host fault", "label": "no charge, no loss", "reads": 0, "expect": "ZERO"},
            {"hypothesis": "the pulse count", "label": "single pulses at the count with a cross part of one of four forms", "reads": [0.326618, 0.455906], "expect": "COUNT"},
            {"hypothesis": "the pulse count", "label": "the cross part proportional to the count", "reads": 0.403711, "expect": "COUNT"},
            {"hypothesis": "blind to the charge", "label": "the same loss", "reads": 1, "expect": "BLIND"},
            {"hypothesis": "the runs swapped by a host fault", "label": "1 / c on the count's band", "reads": [2.1934, 3.0617], "expect": "ABOVE"}]},
 {"kind": "plant", "id": "P-C0", "stake": "C0", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "CP", "quantity": "c = g(q = +1/3) / g(q = -1/3) at N = 2, L = 8, T = 1, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration; G-TR8's bar moves c by at most (eps / R(-1/3)) (1 + c), 2.83e-7 at the upper edge 1.490279 (section 6)",
  "regions": [{"name": "COUNT", "hi": 0.6710149}, {"name": "BLIND", "lo": 0.671015, "hi": 1.4902789}, {"name": "ABOVE", "lo": 1.490279}],
  "separates": [["the pulse count", "blind to the sign of the charge"], ["blind to the sign of the charge", "the runs swapped by a host fault"]],
  "table": [{"hypothesis": "the pulse count", "label": "single pulses at the count with a cross part of one of four forms", "reads": [0.191685, 0.450261], "expect": "COUNT"},
            {"hypothesis": "the pulse count", "label": "the cross part proportional to the count", "reads": 0.284226, "expect": "COUNT"},
            {"hypothesis": "blind to the sign of the charge", "label": "the same loss", "reads": 1, "expect": "BLIND"},
            {"hypothesis": "the runs swapped by a host fault", "label": "1 / c on the count's band", "reads": [2.2209, 5.2169], "expect": "ABOVE"}]},
 {"kind": "plant", "id": "P-CP", "stake": "CP", "lands": 1, "must": "BLIND"},
 {"kind": "stake", "id": "AXIS", "quantity": "c = g(tagged spin and read along n) / g(tagged spin and read along x) at N = 2, L = 8, T = 1, q = -1/3, mode q0",
  "margin": 1e-6, "margin_reason": "exact enumeration; G-TR8's bar moves c by at most (eps / R(-1/3)) (1 + c), 2.51e-7 at the upper edge 1.210776 (section 6)",
  "regions": [{"name": "KEPT", "hi": 0.6752079}, {"name": "BLIND", "lo": 0.675208, "hi": 1.2107759}, {"name": "ACROSS", "lo": 1.210776}],
  "separates": [["the travel keeps the current on colour's axis", "the travel turns every axis alike"], ["the travel turns every axis alike", "the travel turns the current across colour's axis"]],
  "table": [{"hypothesis": "the travel keeps the current on colour's axis", "label": "single pulses keeping cos^2(theta/2), cross part of one of four forms; a hypothesis the record already disfavours for the free travel, so a KEPT read is a surprise and not a replay", "reads": [0.326618, 0.455906], "expect": "KEPT"},
            {"hypothesis": "the travel keeps the current on colour's axis", "label": "the cross part proportional to the count", "reads": 0.403711, "expect": "KEPT"},
            {"hypothesis": "the travel turns every axis alike", "label": "the same loss on n as on x, with or without a cross part along n", "reads": [1, 1.129288], "expect": "BLIND"},
            {"hypothesis": "the travel turns the current across colour's axis", "label": "single pulses keeping 0.9862453526, three cross forms", "reads": [1.298144, 1.465980], "expect": "ACROSS"}]},
 {"kind": "plant", "id": "P-AXIS", "stake": "AXIS", "lands": 0.430050, "must": "KEPT"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "rate": ["closed", "count", "area", "held"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "CLOSED", "when": {"rate": ["closed"]}}, {"id": "COUNT-RATE", "when": {"rate": ["count"]}}, {"id": "AREA-RATE", "when": {"rate": ["area"]}}, {"id": "HELD", "when": {"rate": ["held"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "wave": ["viscous", "flat", "inverted"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "VISCOUS", "when": {"wave": ["viscous"]}}, {"id": "FLAT", "when": {"wave": ["flat"]}}, {"id": "INVERTED", "when": {"wave": ["inverted"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "c0": ["zero", "count", "blind", "above"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "ZERO", "when": {"c0": ["zero"]}}, {"id": "COUNT", "when": {"c0": ["count"]}}, {"id": "BLIND", "when": {"c0": ["blind"]}}, {"id": "ABOVE", "when": {"c0": ["above"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "cp": ["count", "blind", "above"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "COUNT", "when": {"cp": ["count"]}}, {"id": "BLIND", "when": {"cp": ["blind"]}}, {"id": "ABOVE", "when": {"cp": ["above"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "axis": ["kept", "blind", "across"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "KEPT", "when": {"axis": ["kept"]}}, {"id": "BLIND", "when": {"axis": ["blind"]}}, {"id": "ACROSS", "when": {"axis": ["across"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "91c786955df064c2670d06bc8ca1afa57975af3c11fa77013d0e8fbdd60fcb4a", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "0.9894043786", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.063574", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "3.4053e-1", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "8.7962e-4", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "0.9998", "source": "conformance/unify/reader_explore/shear-exact/REPORT.md"},
   {"value": "8.79615370829812e-4", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "0.9894043786329, 0.9957224306869, 0.9969884501202, 0.9931928017603", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "0.430050", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "2.92e-3", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "8.82e-8", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "1.25", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "214,886 of 262,144", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "5.684e-5", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "4.513524e-5", "source": "study/forward/kernel.g9.tagged_return/reviews/R3.md"},
   {"value": "9.3646003e-4", "source": "study/forward/kernel.g9.tagged_return/reviews/R2.md"},
   {"value": "-0.250000, 0, -0.250000, 1.000000", "source": "study/forward/kernel.g9.tagged_return/reviews/R1.md"},
   {"value": "0.500000, 1.000000, 0.500000, 1.000000", "source": "study/forward/kernel.g9.tagged_return/reviews/R1.md"},
   {"value": "0.487630", "source": "conformance/unify/reader_explore/read-walk/REPORT.md"},
   {"value": "5.998200", "source": "conformance/unify/reader_explore/read-walk/REPORT.md"},
   {"value": "8.997225", "source": "conformance/unify/reader_explore/read-walk/REPORT.md"},
   {"value": "0.05538 +- 0.00017", "source": "conformance/unify/reader_explore/kinetic/REPORT.md"},
   {"value": "0.0562953837331079", "source": "derived: 64 x 8.79615370829812e-4, the replay's R at V_class = 64"},
   {"value": "0.885513", "source": "derived: 0.0562953837331079 / (6 x (1 - 0.9894043786329))"},
   {"value": "-7.2783e-3", "source": "derived: 0.0562953837331079 - 6 x (1 - 0.9894043786329)"},
   {"value": "0.403711", "source": "derived: (1 - keep(0)) / (1 - keep(-1/3)), keep of section 6"},
   {"value": "0.284226", "source": "derived: (1 - keep(+1/3)) / (1 - keep(-1/3))"},
   {"value": "0.642454", "source": "derived: (1 - keep(+2/3)) / (1 - keep(-1/3))"},
   {"value": "0.326618", "source": "derived: (6 (1 - keep(0)) - 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.455906", "source": "derived: 6 (1 - keep(0)) / 0.0562953837331079"},
   {"value": "0.191685", "source": "derived: (6 (1 - keep(+1/3)) - 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.450261", "source": "derived: (6 (1 - keep(+1/3)) + 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.208362", "source": "derived: (6 (1 - keep(+2/3)) - 4 x 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.984093", "source": "derived: (6 (1 - keep(+2/3)) + 2 x 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.596227", "source": "derived: (6 (1 - keep(+2/3)) - 7.2783e-3) / 0.0562953837331079"},
   {"value": "0.675208", "source": "derived: sqrt(0.455906 x 1)"},
   {"value": "1.481024", "source": "derived: 1 / 0.675208"},
   {"value": "0.032662", "source": "derived: 0.326618 / 10"},
   {"value": "0.671015", "source": "derived: sqrt(0.450261 x 1)"},
   {"value": "1.490279", "source": "derived: 1 / 0.671015"},
   {"value": "2.1934", "source": "derived: 1 / 0.455906"},
   {"value": "3.0617", "source": "derived: 1 / 0.326618"},
   {"value": "2.2209", "source": "derived: 1 / 0.450261"},
   {"value": "5.2169", "source": "derived: 1 / 0.191685"},
   {"value": "0.9957224307", "source": "derived: cos^2(theta/2) at theta = pi/24"},
   {"value": "0.9862453526", "source": "derived: cos^2(theta/2) cos(2 theta q) + (1/2) sin(theta) sin(2 theta q) at theta = pi/24, q = -1/3"},
   {"value": "1.129288", "source": "derived: 6 (1 - 0.9894043786329) / 0.0562953837331079"},
   {"value": "1.298144", "source": "derived: (1 - 0.9862453526) / (1 - 0.9894043786329)"},
   {"value": "1.336691", "source": "derived: (6 (1 - 0.9862453526) - 7.2783e-3) / 0.0562953837331079"},
   {"value": "1.465980", "source": "derived: 6 (1 - 0.9862453526) / 0.0562953837331079"},
   {"value": "1.210776", "source": "derived: sqrt(1.129288 x 1.298144)"},
   {"value": "+1.2346e-2", "source": "derived: 0.675208 x 0.0562953837331079 - 6 (1 - 0.9957224306869), the cross part along n at KEPT's upper edge"},
   {"value": "-2.5563e-2", "source": "derived: 0.675208 x 0.0562953837331079 - 6 (1 - 0.9894043786329), the cross part along n at BLIND's lower edge"},
   {"value": "+4.587e-3", "source": "derived: 1.210776 x 0.0562953837331079 - 6 (1 - 0.9894043786329), the cross part along n at BLIND's upper edge"},
   {"value": "-1.4367e-2", "source": "derived: 1.210776 x 0.0562953837331079 - 6 (1 - 0.9862453526), the cross part along n at ACROSS's lower edge"},
   {"value": "0.585195", "source": "derived: (6 (1 - 0.9957224306869) + 7.2783e-3) / 0.0562953837331079"},
   {"value": "3.3e-16", "source": "derived: the largest difference between walkers.mjs collide() on the held pair at L = 4 and section 6's keep, mend 2's run (section 8)"},
   {"value": "0.098517", "source": "derived: 0.0562953837331079 x 14 / 8"},
   {"value": "0.1126", "source": "derived: 0.0562953837331079 x 16 / 8"},
   {"value": "0.0063574", "source": "derived: 0.063574 / 10, a tenth of the count, the lowest nonzero cell on RATE"},
   {"value": "0.07914", "source": "derived: sqrt(0.063574 x 0.098517)"},
   {"value": "0.18316", "source": "derived: sqrt(0.098517 x 0.34053)"},
   {"value": "0.054673", "source": "derived: 0.860 x 6 (1 - 0.9894043786329)"},
   {"value": "0.057280", "source": "derived: 0.901 x 6 (1 - 0.9894043786329)"},
   {"value": "0.7071", "source": "derived: sqrt(0.5 x 1)"},
   {"value": "1.2225", "source": "derived: 1 - cos(4 pi / 7)"},
   {"value": "9.0270e-5", "source": "derived: 2 x 4.51352413201951e-5"},
   {"value": "3.43e-8", "source": "derived: 343 x 1e-10"},
   {"value": "2.82e-7", "source": "derived: (1e-10 / 8.79615370829812e-4) x (1 + 1.481024)"},
   {"value": "3.1e-7", "source": "derived: 1e-10 / (2 x 0.0547 / 343)"}
 ]},
 {"kind": "new_files", "paths": [
   "conformance/unify/tagged_return1/tagged_return.mjs",
   "conformance/unify/tagged_return1/SECOND_SPEC.md"
 ]},
 {"kind": "reserve", "id": "TR-charge-box",
  "region": {"q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333]}, "L": {"lo": 2, "hi": 4096, "except": [8]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"q": "bare", "L": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters: L, T, q, the mode, the axis, the angle and the contact's diagonal are passed to the kernel as named, with no lattice shift",
  "known_inside": "the single-pulse count of section 6 at every q, and the box-independence of g at T = 1 on the record at q = -1/3 (0.0547 to 0.0573 on L = 8 to 20)"},
 {"kind": "reserve", "id": "TR-charge-L8",
  "region": {"L": {"lo": 8, "hi": 8}, "q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333, 0, 0.3333333333333333, 0.6666666666666666]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"L": "bare", "q": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the single-pulse count of section 6, a polynomial in cos(2 theta q) and sin(2 theta q) that interpolates between the staked charges"},
 {"kind": "reserve", "id": "TR-charge-beats",
  "region": {"L": {"lo": 8, "hi": 8}, "q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333]}, "T": {"lo": 2, "hi": 4096}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"L": "bare", "q": "bare", "T": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the record's g at T = 2 to 12 at q = -1/3, close to linear in T at L = 8"},
 {"kind": "reserve", "id": "TR-charge-modes",
  "region": {"L": {"lo": 8, "hi": 8}, "q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333]}, "mode": {"lo": 1, "hi": 1000}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"L": "bare", "q": "bare", "mode": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the record's R(y1)/R(q0) within 0.3 percent of 1 at q = -1/3 on L = 8 to 20"},
 {"kind": "reserve", "id": "TR-charge-angles",
  "region": {"L": {"lo": 8, "hi": 8}, "q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333]}, "theta24": {"lo": -1000, "hi": 1000, "except": [1]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"L": "bare", "q": "bare", "theta24": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the contact is unchanged under theta -> theta + 2 pi with q -> theta q / (theta + 2 pi), and the single-pulse loss scales as theta^2 at small theta"},
 {"kind": "reserve", "id": "TR-charge-axes",
  "region": {"L": {"lo": 8, "hi": 8}, "q": {"lo": -10, "hi": 10, "except": [-0.3333333333333333]}, "axis": {"lo": 1, "hi": 2}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"L": "bare", "q": "bare", "axis": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "along n one pulse keeps cos^2(theta/2) at every q, and the y and z axes share x's single-pulse count"},
 {"kind": "reserve", "id": "TR-n-box",
  "region": {"axis": {"lo": 1, "hi": 1}, "L": {"lo": 2, "hi": 4096, "except": [8]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"axis": "bare", "L": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "along n one pulse keeps cos^2(theta/2) at every q, and g at T = 1 is close to box-independent on the record"},
 {"kind": "reserve", "id": "TR-n-beats",
  "region": {"axis": {"lo": 1, "hi": 1}, "L": {"lo": 8, "hi": 8}, "T": {"lo": 2, "hi": 4096}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"axis": "bare", "L": "bare", "T": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the free walk at L = 8 recurs every 4 beats"},
 {"kind": "reserve", "id": "TR-n-modes",
  "region": {"axis": {"lo": 1, "hi": 1}, "L": {"lo": 8, "hi": 8}, "mode": {"lo": 1, "hi": 1000}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"axis": "bare", "L": "bare", "mode": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the record's R(y1)/R(q0) within 0.3 percent of 1 along x"},
 {"kind": "reserve", "id": "TR-n-angles",
  "region": {"axis": {"lo": 1, "hi": 1}, "L": {"lo": 8, "hi": 8}, "theta24": {"lo": -1000, "hi": 1000, "except": [1]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"axis": "bare", "L": "bare", "theta24": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the contact is unchanged under theta -> theta + 2 pi with q -> theta q / (theta + 2 pi)"},
 {"kind": "reserve", "id": "TR-mirror",
  "region": {"theta24": {"lo": -1000, "hi": 0, "hi_open": true}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"theta24": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "E_self(theta) = E_self(-theta) exactly, by the mirror P Theta of section 6"},
 {"kind": "reserve", "id": "TR-diagonals",
  "region": {"diag": {"lo": 2, "hi": 4}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"diag": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "a half turn about a coordinate axis maps the contact along n onto each other body diagonal and keeps every staked read (section 6)"},
 {"kind": "points", "of": "campaign", "label": "the five staked runs, the y1 read of the first, and the replay denominator",
  "points": [
   {"L": 14, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 14, "T": 1, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": 0, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": 0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": 0.6666666666666666, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 1, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 1}]},
 {"kind": "points", "of": "gates", "label": "G-TR1 to G-TR5, G-TR7 and G-TR8 at the replay point on its six modes, G-TR2 with its plant and its free forward read, G-TR9 on a held pair on each of its two paths",
  "points": [
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 2, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 3, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 4, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 5, "axis": 0, "theta24": 1, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 0.01, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0.01, "diag": 1, "travel": 1},
   {"L": 8, "T": 1, "q": -0.3333333333333333, "mode": 2, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 8, "T": 2, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 8, "T": 3, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 8, "T": 4, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 4, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 0},
   {"L": 4, "T": 1, "q": 0, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 0},
   {"L": 4, "T": 1, "q": 0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 0},
   {"L": 4, "T": 1, "q": 0.6666666666666666, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 0},
   {"L": 4, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 1, "theta24": 1, "diag": 1, "travel": 0}]},
 {"kind": "points", "of": "plants", "label": "the line plants of RATE, WAVE and AXIS (the C0 and CP plant is the replay denominator above)",
  "points": [
   {"L": 14, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 14, "T": 1, "q": -0.3333333333333333, "mode": 1, "axis": 0, "theta24": 0, "diag": 1, "travel": 1},
   {"L": 4, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 0, "theta24": 1, "diag": 1, "travel": 0},
   {"L": 4, "T": 1, "q": -0.3333333333333333, "mode": 0, "axis": 1, "theta24": 1, "diag": 1, "travel": 0}]}
]
```

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-COND-PROBE, M-ONE-MODEL-DELTA, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-PINNED-AT-A-CLAMP, M-LEGS-SHARE-A-FOOT, M-MAINTENANCE-LENS, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT, M-BOUND-HYPOTHESIS-UNMET, M-VACUOUS-SUCCESS, M-UNTESTED-GAP, M-RESERVE-BREACHED, M-NAMED-POINT-SHIFTED, M-TRUNCATION-AS-ERRORBAR, M-VALIDATED-NOT-WIRED, M-SCREEN-SCOPE-UNSTATED (section 10 gives each its row)

plants: G-TR0's flipped byte; G-TR1's missing pulse; G-TR2's small angle in place of zero, and its wave number 2 in place of 1; G-TR3's wrong walker; G-TR4's PAIR_A; G-TR5's pulse before its hop; G-TR7's turned sign; G-TR8's PAIR_A row; G-TR9's charge passed as -1/3 where 0 is asked, on each of its two paths; RATE's contact off; WAVE's rigid move; the charge lines' numerator at q = -1/3; AXIS's six pulses alone. Each acts on one term and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green or lands outside its region, and the campaign then stops before any read, every line NOT-READ.

The theorems named here are used with their hypotheses stated and constructed. `cyclic_reversible` needs `[FiniteDimensional ℂ E]` and `Function.Injective T`: the box is finite and the joint beat is unitary, so both hold by construction, and the stake's reads are on the view, where that theorem gives no return. `contact_phase` needs Pauli and axis squares equal to 1, which hold because n is a unit vector, and a common eigenprojector P of the total spin and of the axis: the pair's singlet, its triplet state with no component along n, and its two states aligned along n, each built in the 4 x 4 algebra from which section 6's `keep(q)` follows and which G-TR9 checks on the kernel.

witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TR1: the joint step returns; both hypotheses constructed, as above)
witness: none (G-TR0: two loaders refuse a binary whose digest differs; a digest check has no Lean counterpart)
witness: none (G-TR2: with the contact off the step is a product over the two walkers; `closure_iff` needs linear maps P and Q with P + Q = id and P∘Q = 0, which this carrier does not build)
witness: none (G-TR3: with the contact off the step is a product over the two walkers, so walker 1's step commutes with every read of walker 0; two lines of algebra, no Lean counterpart)
witness: `CIRISHolon.ContactDensity.contact_phase` (G-TR9: the pair's eigenphases q, q, -q and 1 - q under the contact, from which keep(q) follows)
witness: `CIRISHolon.ContactDensity.collective_contact` (section 2: the contact as the sum of coincident pair generators)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (G-TR5 and section 0: PAIR_B's index list [2, 3, 7, 8, 12, 13] and its length; the placement after the shift is the kernel's, stated in section 0)
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (section 2: the beat both instruments walk, three frames of five hops)
witness: none (G-TR4: a replay of a seen number; no Lean counterpart)
witness: none (G-TR7: the read is linear, so the pair's read is the sum of the walkers' reads; the gate checks two code paths against each other, with no Lean counterpart)
witness: none (G-TR8: two programs from one sheet agree; the agreement of two instruments has no Lean counterpart)
witness: none (the lines: what leaves the view is read as a number; `relational_closure_witness` needs P, Q and T with P∘Q = 0 and P∘T∘Q ≠ 0 on linear maps this carrier does not build)
witness: none (section 2: the labelled pair; `CIRISHolon.LocalStateDraft.walker_N2` is a statement about reader records at pi/12, which the walker kernel does not carry, cited as context)
witness: none (section 3: the reader is the observable J_0(k), read once; the walker's reader of `ReadStack.lean`, `kept_three_thirds`, is not in this carrier)

## 15. The mend: every hole and where it is fixed

Three reviews, 43 holes: R1 13, R2 14, R3 16. Each is checked against the text and the record. All 43 hold, all 43 are fixed, and none stands. The rows are draft 2's. Mend 2 rewrote three places they name: the second instrument's own gates (R1 H9: the program now prints rows and the harness applies the gates, section 16, M2), and the hop-by-hop host's share of G-TR9 (R3 H3 and R3 H8: G-TR9 now runs on `walkers.mjs` as committed as well, section 16, S1).

| reviewer | hole | must or should | where it is fixed |
|---|---|---|---|
| R1 | H1: the charge lines and AXIS read single-pulse ratios as if the cross part were absent; C2 and AXIS do not separate the count from blind, and the charge-line kill does not follow | must | Section 5 (the count's band from four cross forms on C0, CP and AXIS; the read at +2/3 printed with no answer; kills per line; ZERO a host-fault cell, SQUARE removed), section 6 (the cross part, derived), section 11 (scope), the pre-review rows. |
| R1 | H2: G-TR6's plant cannot fire | must | G-TR6 is withdrawn (section 4). R1's plant, wave number 2 on the y1 cosine read, now plants G-TR2 (b) and lands at 0.75. |
| R1 | H3: G-TR7 cannot fail and its plant cannot fire | must | Section 4 G-TR7 and section 2: walker 1's gain `E_1` and the correlations `C_b` are printed reads of their own. The gate is now `E_pair`, read in one pass, against the two per-walker reads: a quantity computed two ways, so it can miss. Its plant lands at 9.0270e-5. |
| R1 | H4: RATE's plant cannot be built on the carrier | must | Section 5 line plants: the contact off at L = 14 on the staked carrier, `g = 0` within `343 x 1e-13`; the M-PARITY-PROTECT row. |
| R1 | H5: AXIS's kills are wrong and BLIND's kill is wider than its region | must | Section 5 Kills: each AXIS branch kills the other two cells' hypotheses and nothing wider. |
| R1 | H6: the reserve leaves out the staked reads' exact twins | must | Section 6 (the mirror, the half turns, the 2 pi shift), section 9, and the reserve blocks TR-mirror, TR-diagonals and the angle regions of section 14. |
| R1 | H7: WAVE cannot fail, VISCOUS belongs to a conserved current, and the edges break the rule | should | Section 5: WAVE is a declared repeat (also sections 1 and 10); VISCOUS is named a cell no faultless host reaches; the edges are 0.05 and 0.7071 by the rule. |
| R1 | H8: the L = 8 lines sit on a box of Clifford turns that recurs every 4 beats, unsaid | should | Section 2's regime, section 7, and section 11's scope sentence. |
| R1 | H9: G-TR8's bar rests on a per-amplitude bound no gate gives | should | Section 6: the bar `eps = 1e-10` is derived from what it protects. The second instrument runs its own G-TR1, G-TR2 and G-TR4. Forward accuracy is checked against exact or independent references (G-TR2 (b), G-TR4, G-TR9) in place of a higher-precision run at L = 4. |
| R1 | H10: G-TR3 tests nothing the carrier needs, and its reads are not named | should | Section 4 G-TR3: the contact is on going out, and the six reads are named. |
| R1 | H11: the kernel's PAIR_B is not the spine's pair of face middles, and the placement is open for the blind author | should | Section 0 (the placement after the shift, at `pos 3` and `pos 4`, not `interior_strata`'s), section 12 (b), and the `six_pulse_geometry` witness line, which now cites the index list alone. |
| R1 | H12: `kept_three_thirds` is not the stake's reader | should | Section 3; the witness line for section 3 is now none, with its reason. |
| R1 | H13: the expected branches kill nothing | should | Section 5 Kills: every branch on every line names its kills. |
| R2 | H1: G-TR6's plant cannot fire | must | G-TR6 is withdrawn. Its plant (y2 in place of y1) now plants G-TR2 (b), landing at 0.5 against -0.25. |
| R2 | H2: five reads gated on a tier that does not exist | must | The header's reader-tier line, the tier half of G-TR0 and the three tier files in new_files are removed, and G-TR6 is withdrawn (section 4). |
| R2 | H3: G-TR7 passes by construction and its quantities are undefined | must | Sections 2 and 4: `E_self`, `E_1` and `E_pair` are defined; the gate is `|E_self + E_1 - E_pair|` at most `1e-13` with the plant on walker 1's per-walker read alone, landing at 9.0270e-5; `1 - E_pair` is named. |
| R2 | H4: the void case has no answer word | must | The section 4 preamble, NOT-READ in section 5, and the "plant-failed" outcome in every branches block. |
| R2 | H5: the read-walk and kinetic records are not listed | must | Section 8 lists both with their regimes; section 5 sets the zone mean against KEPT's premise; section 8 says how `gamma_out` relates to `g` and that no number is taken from it. |
| R2 | H6: the `walker_N2` witness names no declaration | must | Its witness line is now none, with the full name `CIRISHolon.LocalStateDraft.walker_N2` as context and the reason. |
| R2 | H7: hypotheses not constructed, and the reader's words | should | Section 0 (both hypotheses of `cyclic_reversible` constructed; `closure_iff` and `relational_closure_witness` context, their witness lines none), section 3 ("one read, taken once, after the way back"), and `kept_three_thirds` dropped as a witness. |
| R2 | H8: RATE and WAVE are fixed by interpolation, and AREA-RATE is already refuted | should | Sections 1, 5, 8 and 10: both are declared repeats credited as replays, and AREA-RATE is marked refuted on the record. |
| R2 | H9: open upper regions misname far reads | should | C0 and CP gain ABOVE (the swap-fault cell) at 1.481024 and 1.490279. HELD is named "the held order or more", and its kill says so. |
| R2 | H10: plants without landing values | should | Section 4: every gate plant carries its landing (2.92e-3; 8.82e-8 and 0.75; 1.25; 9.3646003e-4; 214,886 bytes; 9.0270e-5; 5.684e-5; 6.3e-3; both loaders refuse). |
| R2 | H11: the bar's premise, the instruments' order, and a shared foot | should | Section 6 (the bar derived), section 12 (the order staked: the second instrument is committed before any staked row), and sections 10 and 12 (the sheet named as the shared foot, checked by G-TR4's row). |
| R2 | H12: the serves line omits campaign 112 | should | The header and the stake block's task line. |
| R2 | H13: line 3 survives the freeze, and the field name | should | Line 3 is status-free, and the field is `frozen at:`. |
| R2 | H14: (a) AXIS's expected field, (b) RATE's plant layout, (c) misfits not named, (d) words | should | (a) `BLIND` alone; (b) the contact off on the staked carrier; (c) section 10's rows and the misfits line; (d) "nearly keeps" dropped, and the loss of the view per beat in place of the word R2 flags. |
| R3 | H1: G-TR6's plant fails on paper | must | G-TR6 is withdrawn, and its plant's fix serves G-TR2 (b). |
| R3 | H2: G-TR6 and half of G-TR0 rest on an unbuilt tier | must | Removed, as for R2 H2. |
| R3 | H3: two instruments are named for the reads, and G-TR0 tests the wrong loader | must | The header and section 2: the reads go through `walkers.mjs` as committed (forward `beat()`, a copy to a theta = 0 instance, `beat(true)`). The hop-by-hop host makes G-TR3's own inverse, G-TR9 and the plants. G-TR0 tests both loaders. |
| R3 | H4: G-TR7 is a sum that cannot miss, and its plant's landing is undefined | must | As for R2 H3, with `E_1` in a named frame (walker 1 freely reversed) and the landing 9.0270e-5. |
| R3 | H5: RATE's plant cannot be written on the carrier and breaks the cost cap | must | The contact off at L = 14 on the staked carrier (section 5). |
| R3 | H6: G-TR8's bar and the margins rest on a gate that bounds no error | must | Section 6: `eps = 1e-10` derived from what it protects; the margin reasons in section 14 are written from the same sentence. |
| R3 | H7: no reserve, and the charge and axis reads are open at every other box | must | Section 9, and the reserve and points blocks of section 14. |
| R3 | H8: no gate shows the kernel received the staked charge | should | The new G-TR9, with its plant. |
| R3 | H9: G-TR4 compares printed text, and its pulse half has no plant | should | G-TR4 compares 8.79615370829812e-4 within `1e-10` as numbers; the pulse half moves to G-TR9 with its plant. |
| R3 | H10: G-TR2's bar is one-sided | should | `|R|` at most `1e-13`. |
| R3 | H11: G-TR5's start and G-TR3's reads are not named | should | G-TR5 starts from a seeded random state with every amplitude nonzero; G-TR3 names its six reads and has the contact on going out. |
| R3 | H12: the gate plants carry no landing values | should | As for R2 H10. |
| R3 | H13: AXIS's and WAVE's plants leave the way back and the move open | should | Section 5 line plants: "the way out is six pulses and nothing else, and the way back is nothing"; "walker 0 translated rigidly by 2 class sites along y". |
| R3 | H14: the sheet leaves conventions open | should | Section 12, items (a) to (g). |
| R3 | H15: WAVE is fixed by the record, and only RATE is said to be | should | WAVE is named a repeat beside RATE (sections 1, 5 and 10). |
| R3 | H16: a witness name does not resolve | should | As for R2 H6. |

## 16. Mend 2: every item of the reader and where it is fixed

The reader of mend 1 (`study/forward/kernel.g9.tagged_return/reviews/MEND1_READ.md`) gave two must-fix and three should-fix items and found every other hole of the 43 fixed where section 15 says. Each item is checked against the text: all five hold, and S1's premise does not (see its row). All five are fixed and none stands. The 43 holes of R1, R2 and R3 are checked again against this draft: none is open, and the three places this mend rewrote keep their fixes (the last row).

| reviewer | hole | must or should | fixed where, or stands and why |
|---|---|---|---|
| reader of mend 1 | M1: RATE's CLOSED edge 0.0064 has no derivation and breaks section 5's rule | must | Holds: 0.0064 is a tenth of no cell (a tenth of the count is 0.0063574, of the seen band's low end 0.0054673). Section 5's rule paragraph now says what a cell is, a hypothesis's derived value or derived band, and that a seen band is printed beside its cell and places no edge, so no edge rests on a seen read. RATE's lowest nonzero cell is the count, 0.063574, and the edge is a tenth of it, 0.0063574: section 5's RATE regions, section 6's RATE edges with the derivation, the pre-review regions (0.0063573 and 0.0063574) and a numbers row. The reader's other choice, 0.0054673, would put an edge on the seen band, which M-BAR-FROM-THE-READ refuses. The same rule gives C0's 0.032662 (a tenth of the count's derived band's low end) and WAVE's 0.05 and 0.7071, all unchanged. Criterion changed: RATE's edge between CLOSED and COUNT-RATE, 0.0064 to 0.0063574. No plant, cell or forecast moves: RATE's plant lands at 0. |
| reader of mend 1 | M2: "It runs its own G-TR1, G-TR2 and G-TR4, which must be green" contradicts rule 2 | must | Holds: to be green on those gates the program would have to be handed their bars and G-TR4's value. G-TR8 (section 4): the program applies no gate and is given no bar and no value; it prints named rows at the points of G-TR1, G-TR2 and G-TR4, and after it is delivered and committed the harness applies those gates' bars and targets to its rows by the same comparison routines, whose plants convict them. Section 12: the sheet lists those rows, gives no value, no bar, no cell, no edge, no line and no expectation, and names no gate. Section 6's bar paragraph and section 10's M-TRUNCATION-AS-ERRORBAR row say the same. Criterion changed: what G-TR8 counts as caught. A second program whose rows fail G-TR1's, G-TR2's or G-TR4's bar now turns G-TR8 red, by the harness; draft 2 left those gates to the program. No bar moves. |
| reader of mend 1 | S1: G-TR9 checks the charge on the hop-by-hop host only, and nothing gates the charge `walkers.mjs` passes to the kernel | should | Holds in its point and not in its premise: a held pair is possible through `walkers.mjs`, whose `collide()` applies one pulse and no hop. G-TR9 (section 4) now runs on two paths, `walkers.mjs` as committed (`collide()` on an instance the harness builds with the staked runs' routine and their theta and q) and the hop-by-hop host, each within `1e-13` of section 6's `keep`, each with the plant q = -1/3 passed where 0 is asked (it lands 6.3e-3 off). This mend ran the first path at L = 4, off every staked point: all five keeps within 3.3e-16 of the closed form (section 8). Also the header, section 9, section 10's M-VALIDATED-NOT-WIRED row, the plants line and the gates' points label. Criterion changed: what G-TR9 counts as caught, now a charge dropped or altered on the staked reads' own path as well. |
| reader of mend 1 | S2: AXIS's cross part along n is taken from x's four forms with no derivation; the four forms are four members of a family | should | Holds. Section 6 says the cross part along n, `X_n`, is neither derived nor read, and gives the range of it over which each AXIS region holds its hypothesis: KEPT below +1.2346e-2 (X0's size with either sign reads KEPT, 0.326618 or 0.585195), BLIND from -2.5563e-2 to +4.587e-3, ACROSS above -1.4367e-2. Section 5's AXIS kills are limited to those ranges. Section 6 says the four forms are four members of the family `a + b q + c q^2` through X0, with two free parameters, and that a BLIND read kills the count with these four only (as section 11 says). Numbers rows added. No cell, edge or region moves. |
| reader of mend 1 | S3: KEPT's label does not say the record already disfavours it | should | Holds. Section 5's AXIS KEPT cell and its pre-review row now say it is a hypothesis the record already disfavours for the free travel (section 8, 0.487630), so a KEPT read is credited as a surprise against the record and not as a replay. No cell, edge or region moves. |
| R1, R2, R3 | the 43 holes of section 15 | 19 must, 24 should | None open. Each is checked against this draft. Three places this mend rewrote keep their fixes: R1 H9 (G-TR8's bar stays derived from what it protects; the second program's forward accuracy meets the same recurrence and replay, applied by the harness), R2 H11 (the order stays staked: the program is committed before any staked row), and R3 H3 and R3 H8 (the hop-by-hop host makes G-TR3's inverse, the second path of G-TR9 and the plants, and no staked read; G-TR9 keeps its plant). |
