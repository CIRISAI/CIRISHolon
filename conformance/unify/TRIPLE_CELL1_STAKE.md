# TRIPLE-CELL-1: three walkers started at one cell with every spin down along the contact's axis. DRAFT 3 (mend 2), not frozen, mend not read

Draft 3 mends draft 2 (commit 2d4233ff), which mended draft 1 (commit 3451915e). Three readers attacked draft 1, each in a review of its own: `study/forward/kernel.c148.triple_cell/reviews/R1.md` (physics and derivations), `study/forward/kernel.c148.triple_cell/reviews/R2.md` (the process and the words) and `study/forward/kernel.c148.triple_cell/reviews/R3.md` (the instrument and the numbers). Section 15 maps their 29 holes to the places draft 2 fixed them. An independent reader of draft 2 said FIX-FIRST, with two must-fix and three should-fix items (`study/forward/kernel.c148.triple_cell/reviews/MEND1_READ.md`); section 16 maps each of them, and every hole of the three reviews still open, to its fix. The freeze waits on the research lead's word naming the task, on an independent read of this mend that says freeze, and on the audit. The text is frozen only when all three are on record. A commit of its own first writes the named task into the stake block's `task:` and the Campaign bullet and changes nothing else; the freeze commit then changes the title's mark, `status:` and `frozen at:` and nothing else.

- Campaign: 148 (f), "three walkers started at one cell: whether the cell holds, and the contact's sign in the mirror sector", named by the research lead on 2026-12-21 under campaign 148 ("Drive, skip, rent and echo with more than one walker"), whose deliverables (a) to (e) are GANTT G5–G9 (`PROCESS.md` section 7). Its rows in `CAMPAIGNS.md` and `GANTT.md` are proposed with this batch and written on the research lead's word. It bears on campaign 27 (the water observatory): the explorer's report asked whether three walkers on the kernel can make the object a water molecule would need. It does not serve GANTT A9b: this carrier's contact is pairwise, so no read here touches the term at occupancy three (section 0).
- Kernel tier of every staked read: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through `engine/kernel/walkers.mjs` as committed (sha256 `91c786955df064c2670d06bc8ca1afa57975af3c11fa77013d0e8fbdd60fcb4a`), which refuses any other binary at load.
- The campaign's harness, `conformance/unify/triple_cell1/triple_cell.mjs`, makes every read through `walkers.mjs`. Its hop-by-hop path loads the same binary through a digest check of its own and keeps the stage order of `walkers.mjs`. It makes the plants of G-TC1, G-TC2, G-TC4, G-TC5 and G-TC6, and no staked read.

## The stake block

```
task: campaign 148 (f), "three walkers started at one cell: whether the cell holds, and the contact's sign in the mirror sector", named by the research lead on 2026-12-21 (its CAMPAIGNS.md and GANTT.md rows proposed with this batch); bears on campaign 27
experiment: kernel.c148.triple_cell
status: DRAFT 3 (mend 2), not frozen, mend not read
frozen at: at freeze (the commit that carries the frozen text, committed alone)
rule.CELL.quantity: W3, the weight on x0 = x1 = x2 after 1 beat, contact on, sector d32, N = 3, L = 16; a declared repeat of the q32 charge curve at theta q = +pi/72 (sections 1 and 6)
rule.CELL.answers: NOT-READ | DISSOLVES | HOLDS
rule.CELL.expected: DISSOLVES
rule.CELL.chance: missing: the research lead rules no chances on this lane
rule.MIRROR.quantity: m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)] after 1 beat at L = 16; a declared repeat of the same curve (sections 1 and 6)
rule.MIRROR.answers: NOT-READ | MIRROR | MIXED | SAME
rule.MIRROR.expected: MIRROR
rule.MIRROR.chance: missing: the research lead rules no chances on this lane
runs: 2 (sector d32 with the contact on, and off), each made twice and compared byte for byte; the blind author's program makes the same two and sector q32's two
varied: the sector (d32 staked, q32 replayed as a gate), the contact (on, off)
rerun: node conformance/unify/triple_cell1/triple_cell.mjs --gates ; node conformance/unify/triple_cell1/triple_cell.mjs --plants ; node conformance/unify/triple_cell1/triple_cell.mjs --read sector=d32,L=16,beats=1
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/ContactDensity.lean`: `collective_contact` writes the contact at a site as the sum of its coincident pair generators, and `contact_phase` evaluates it on a common eigenprojector of the total spin and of the axis. For k walkers at a site the phase is `-theta [(k - J)(k + J + 2)/8 + q (M^2 - k)/2]`, with J and M doubled. On a state symmetric under every exchange of labels, J = k at every coincidence and the first term is zero: the singlet is silent, and the pulse depends on theta q alone. That is the object this stake reads: the spine's contact acting on three walkers in a fully symmetric sector, seen through their coincidence weight W3. `lean/CIRISHolon/RelationalEndToEnd.lean`: `six_pulse_geometry` (PAIR_B's index list) and `cyclic_reversible` (hypotheses `[FiniteDimensional ℂ E]` and `Function.Injective T`). `lean/CIRISHolon/StraightLine.lean`, `step2_three_frames_one_beat`: the beat of three frames of five hops.

Cited as context, with no line or gate resting on them:
- `CIRISHolon.LocalStateDraft.site_pairs_blind_triple_sees` (`lean/CIRISHolon/LocalState.lean`) compares a site reader's records at pi/12 under the global flip of `(+,+,+)` to `(-,-,-)`: each pair's record is one ray up to a sign, and the triple's records are orthogonal. The walker kernel carries no reader (the explorer's report, section 1: "the kept reader bit that `LocalState` has inside the state" needs new WAT). W3 is a position weight, blind to the records that theorem compares. By section 6 the global flip enters W3 only as the sign of the angle, with the contact off not at all, and the alike pair's coincidence obeys the same identity (M-INSTRUMENT-NOT-THE-STATEMENT).
- `CIRISHolon.ContactDensity.triple_invisible` leaves the term at occupancy three open. This carrier's contact is pairwise, so no read here touches that term; the A9b stake names it as its read A9b-2 (`conformance/unify/A9B_ENCOUNTER1_STAKE.md`).
- `CIRISHolon.WalkCPT.cpt_travel` states the walk's CPT map (DISC-08) on the travel, with the bath: it sends the travel's inverse to the travel. Section 6's map is another one.
- `CIRISHolon.LocalStateWords.sector_rank_words3` gives the sizes of typed cells.

This stake does not test what the spine proves. It reads, on the kernel, what the spine's contact does to three walkers in the fully symmetric sector with every spin down along n, which section 6 maps onto the explorer's sector at the opposite charge.

The record. `conformance/unify/reader_explore/triple-cell/REPORT.md` reads the sectors q32, w32, q12s and q12a and finds that no typed sector of three walkers holds together on the committed kernel. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's bars.

## 1. The question

The explorer's four sectors all have total spin along the contact's axis at or above +1/2. Section 6 maps the sector with all three spins down along that axis, d32, onto the explorer's own sector q32 at the opposite charge. The reflection with every spin turned over sends the angle to its negative, and in the fully symmetric sectors the singlet is silent, so the walk depends on theta and q only through theta q. Thus `W3(d32; theta, q) = W3(q32; theta, -q)`, and the staked read is the q32 charge curve at theta q = +pi/72 (q = +1/3 at theta = pi/24): a charge no run has read, between the seen q = 0 and q = +2/3 and opposite the seen q = -1/3.

The question this stake puts: run in d32, does the instrument give that curve where the record puts it? CELL asks whether the three come apart as the free walk takes them apart. MIRROR asks whether the contact's shift there is opposite in sign to q32's at q = -1/3. Both lines are declared repeats (M-CONTROL-CANNOT-FAIL). The record fixes both answers through the identity (section 7). A read outside them convicts the identity, the singlet's silence or the instrument, and no branch is credited as a finding about the sector with every spin turned over (section 11).

## 2. Carrier

- Three labelled spin-1/2 walkers in the box of side L = 16 half-cells, even class (8 cells a side, V = 512 sites), in relative coordinates with total momentum zero. The state is `phi(r0, r1; s)`, with `r_j = x_j - x_2` (j = 0, 1) and s the three spins (8 lanes). The sum of `|phi|^2` over the V^2 tuples and the 8 lanes is 1.
- Spins are quantised along `n = (1,1,1)/sqrt 3`. Sector d32: all three down along n. Sector q32: all three up (the explorer's, replayed as a gate). The start is `phi(0, 0; s)` = the sector's spinor product, and zero elsewhere: the coherent sum over every common translation of three walkers at one site. It is not one start at one site in full coordinates. At L = 8, q32, beat 1, R3 reads W3 = 1.279911e-3 in relative coordinates against 3.161798e-3 from one site in full coordinates with the contact on, and 9.765625e-4 against 3.173828e-3 with it off.
- The beat (`StraightLine.step2_three_frames_one_beat`): three frames of five hops. A hop along axis a with weight w is `sum over +,- of (1 +- sigma_a)/2 (x) T_a^(+-w)` on each walker. In relative coordinates walker j's hop moves `r_j` with its own spin part, and walker 2's hop moves r0 and r1 against it.
- The contact (`ContactDensity.collective_contact`): at each pulse, every site holding two or three walkers takes `exp[-i theta H]`, H the sum over its coincident pairs of `P_singlet + q A (x) A` with `A = sigma . n`. Three walkers at one site take the single exponential of the summed generators, not three pair exponentials in turn. `walkers.mjs` builds each site's block from the eigenphases of `contact_phase` (section 6).
- The schedule, PAIR_B, as the kernel places it: a pulse follows the shift of 0-based hop h in {2, 3, 7, 8, 12, 13}, after h + 1 sub-steps, at `CubeWalk` pos 3 = (1,1,2) (a face middle) and pos 4 = (1,2,2) (an edge middle) of each frame. The first pulse comes after sub-step 3 (the explorer's hop-level read, `conformance/unify/reader_explore/triple-cell/out_hop_L16.txt`; the mask 0x318c of `conformance/unify/RCA_CAUSAL_RESULTS.md`). That is one sub-step later than `RelationalEndToEnd.interior_strata`'s pair of face middles; `six_pulse_geometry` states the index list only.
- theta = pi/24, q = -1/3. Off is theta = 0 from the same state in the same box.
- The read: after the beat, `W3 = sum over s of |phi(0, 0; s)|^2`, the weight on tuples with all three at one site; one read, once. The alike pair's coincidence, the weight on r0 = r1, is printed beside it. Rows are printed at 17 significant digits.
- Regime of every number: this carrier, 1 beat, a box the first beat does not fill (beat 1 is the same on L = 16, 20 and 24 on the record).

## 3. The view, and the three relational rows

- One thing or the set: the set's coincidence weight W3, a position weight. It carries no read of the flip that a pair lacks: by section 6 the alike pair's coincidence obeys the same identity, and with the contact off neither sees the flip. No pair's own read is staked; the alike pair's coincidence is printed beside W3.
- Which reader: one read, once, after the beat. It keeps where the three are relative to each other and drops the spins with their record.
- The joint: measured. G-TC2 reverses the whole state; G-TC5 reads the swaps of walkers 0 and 1 and of walkers 1 and 2, which the step keeps.

## 4. Gates, each with its planted fault

A red gate means no staked read is taken. Each plant acts on one term, names the gate it must turn red, gives its landing value, and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green or lands outside its region, and a failed plant makes both lines NOT-READ (section 5). Every gate prints the count of what it compared. The second instrument applies no gate: it prints named rows at the points of G-TC2, G-TC4, G-TC5, G-TC7 and G-TC8, and after it is delivered and committed the harness applies those gates' bars and targets to its rows (G-TC6, section 12).

- **G-TC0** digest: `walkers.mjs` and the hop-by-hop path each check the kernel's sha256 against the header's. EXACT. Plant: one byte of a copy flipped. Both loaders must refuse it: it lands at 2 of 2 refusals.
- **G-TC1** the hop-by-hop path against `walkers.mjs` `beat()`: N = 3, L = 12, even class, relative coordinates, 1 beat, contact on, from a seeded random state with every amplitude nonzero, so that a fault shows on every tuple. The two states are equal byte for byte (EXACT; R3: 0 of 5,971,968 bytes differ), and the norm is within `1e-11` of 1. Plant: the pulse taken before the hop it follows. It lands at 4,884,213 of 5,971,968 bytes differing, largest component difference 5.95e-4 (R3).
- **G-TC2** the step returns: `walkers.mjs`, sector q12a, L = 12, 2 beats out and 2 back. Largest component error at most `1e-13` (R3: 8.3e-17). Plant: hop 13's pulse left out of both inverse beats. It lands at 1.02e-3 (R3; left out of one inverse beat it lands at 8.3e-4). A round trip bounds no forward error: an error the inverse undoes passes it (M-TRUNCATION-AS-ERRORBAR). The forward checks are G-TC4, G-TC7 and the second instrument. Seen on this box at beat 1 (`conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt`): q12a 5.5543e-5 on and 4.2402e-5 off; q32 2.4429e-3 and 2.1762e-3.
- **G-TC3** the reflection with every spin turned over, off the staked family: L = 12, 1 beat, q = -1/3, sector q12a at +theta against its image at -theta (every spin turned over along n: total spin -1/2 along n). W3 and the alike pair's coincidence differ by at most `1e-13`. The image run at -theta is made after the freeze, in order (section 9). Plant: the image run made with the charge turned, q = +1/3. By the identity it reads q12a at (+theta, +1/3), so it lands at 5.554261e-5 - 3.439304e-5 = 2.1150e-5 (R3's two runs, positive angles, L = 12). That is a difference in the charge, and its size does not depend on the parity of any shift in the angle.
- **G-TC4** replay of a seen point: sector q32, L = 16, 1 beat, through `walkers.mjs`. W3 is 2.63128894699568e-3 with the contact on and 2.35421489924192e-3 off, each within `1e-11` (G-TC6's bar, section 6), printed at 17 significant digits. R1 read these 15 digits through the explorer's host, whose pulses are a Taylor series, and R3 through `walkers.mjs`, whose pulses come from the kernel's eigenphases. The record's 2.6313e-3 and 2.3542e-3 are their five-digit roundings. The alike pair's coincidence (R3: 2.9999732e-2) is printed beside them. Plant: PAIR_A in place of PAIR_B. The on value lands at 2.26192006896689e-3, 3.6937e-4 from the replayed value (R3; the record's 2.2619e-3).
- **G-TC5** the exchange symmetry is kept: on the staked runs (d32, L = 16, beat 1, on and off) and on G-TC4's q32 runs, the swap of walkers 0 and 1 and the swap of walkers 1 and 2 each have expectation +1 within `1e-11`. The two swaps generate every exchange of labels, which section 6's silent singlet needs. Plant, in the step: walker 1's offset on hop 0 off by one, in q32 at L = 16. The swap of walkers 0 and 1 lands at 5.7e-16 against +1 (R3).
- **G-TC6** the second instrument: the blind author's program (section 12) and `walkers.mjs` give W3, the alike pair's coincidence and the expectations of G-TC5's two swaps in sectors d32 and q32, contact on and off, at L = 16, beat 1, each within `1e-11` (section 6). The program applies no gate and is given no bar and no value. At the points of G-TC2, G-TC4, G-TC5, G-TC7 and G-TC8 it prints named rows: the round trip's largest component error (G-TC2); W3 and the alike pair's coincidence in q32, on and off (G-TC4, and G-TC7 (b) on the off row); the two swaps' expectations (G-TC5); the eight amplitudes at the coincidence and W3 after the six pulses alone, on q32 and d32 (G-TC7 (a)); and the d32 start's expectation of `sigma . n` on each walker and its norm (G-TC8 (a)). After the program is delivered and committed, the harness applies to those rows the bars and targets of G-TC2, G-TC4, G-TC5, G-TC7 and G-TC8, by the same comparison routines, whose plants convict them; G-TC6 is red if any of them fails. Plant: the first instrument's q32 row made with PAIR_A against the second instrument's PAIR_B row. It lands at 3.6937e-4.
- **G-TC7** forward checks, on both instruments, against references that do not pass through the three-walker step; on the second instrument the harness applies them to its printed rows (G-TC6). (a) The contact against its closed form: the six pulses alone, every hop left out, on q32 and on d32 at L = 16 from the start. Each of the 8 amplitudes at the coincidence is the start's times `exp(i pi/4)` within `1e-13`, and W3 = 1 within `1e-13`. By `contact_phase` at J = 3 and M^2 = 9 (doubled), each pulse multiplies either start by `exp(-i theta q (9 - 3)/2) = exp(+i pi/24)` at q = -1/3 (R3: W3 = 0.999999999999998 on q32's run). (b) The free walk against a route through one walker: the q32 off read at L = 16 agrees with the explorer's three-coincidence at total momentum zero built from one free walker's amplitudes (N = 1, L = 240, 2.3542e-3 at beat 1, `conformance/unify/reader_explore/triple-cell/out_free1_L240.txt`) within 5e-8, half a unit of that reference's fifth digit; the replayed value lies 1.5e-8 from it. Plants: for (a), the charge passed with its sign turned. The largest amplitude difference lands at `sqrt 2 cos^3(beta/2)` = 0.9905, with beta the angle between n and the z axis, `cos^2(beta/2) = (1 + 1/sqrt 3)/2`. For (b), the off run made on L = 12, where the first beat wraps: it lands 1.780e-4 from the reference (2.1762e-3).
- **G-TC8** the staked start and its free read, on the staked sector and box: L = 16, 1 beat, through `walkers.mjs`. (a) The d32 start against its definition: each walker's expectation of `sigma . n`, read from the start's 8 amplitudes at the coincidence by a routine of the harness's own, is -1 within `1e-13`, and the start's norm is 1 within `1e-11`. (b) The reflection of section 6 at theta = 0: W3 of the staked run in d32 with the contact off equals W3 of G-TC4's q32 run with the contact off within `1e-11`, and the alike pair's coincidence likewise. The gate prints its count: 3 expectations, 1 norm and 2 weights compared. (a) convicts a d32 start built along +n, which is q32's start and which (b) cannot see, since the two off runs are then one run: (a) lands at 2 there and (b) at 0. Plant: the d32 start built with all three spins down along z in place of n. (a) lands at `1 - 1/sqrt 3` = 0.422650 on each walker. (b) lands at W3 = 3.18834278732538e-3 against 2.35421489924192e-3, 8.34128e-4 off, and at the alike pair's 3.00773978233337e-2 against 2.94266541798909e-2, 6.50744e-4 off (mend 2's run, off every staked point, section 8).

## 5. The lines, their cells and their edges

NOT-READ comes first on both lines: a red gate (G-TC6 included), a plant that fails, a digest that differs, a run stopped on cost, or a host that differs between the gates and the reads (both are run at one commit, which the results file names). Each edge is the middle of two neighbouring cells (geometric on CELL, arithmetic on MIRROR), and one region holds every possible read, so exactly one branch fires per line.

Both lines are declared repeats. By section 6 they read the q32 charge curve at theta q = +pi/72 through the identity, and the record brackets that point between seen ones (sections 6 and 7). A branch the record expects is credited as a replay of the q32 curve at an unread charge, never as a finding about d32. A branch the record does not expect convicts the identity, the singlet's silence or the instrument.

| line | read | cells (hypothesis: value) | regions |
|---|---|---|---|
| CELL | `W3(d32, on)` | the travel takes the cell apart, with the identity and the record's q32 curve: 2.0581e-3 to 2.3542e-3 (section 6); the contact holds the cell: 1 | DISSOLVES `W3 < 0.0485`; HOLDS `W3 >= 0.0485` |
| MIRROR | `m` | the contact's shift is odd in the angle at its two lowest orders: -1 at first order, -0.786 to -0.534 on the record's interpolants (section 6); neither part dominant: 0; the shift is even in the angle: +1 | MIRROR `m < -0.5`; MIXED `-0.5 <= m < 0.5`; SAME `m >= 0.5` |

In the even-to-odd ratio r of the shift's two lowest orders, `m = (r - 1)/(r + 1)`. MIRROR is `-1 < r < 1/3`, MIXED `1/3 <= r < 3`, SAME `r >= 3` or `r < -1`.

Kills. On CELL, DISSOLVES kills "the contact holds the three at one cell in d32". The record had killed it through the identity, so DISSOLVES is credited as a replay. HOLDS kills "the reflection, the singlet's silence and the record's q32 curve hold on the instrument": it convicts one of the three. On MIRROR, MIRROR kills "the shift is even in the angle" and "neither part dominates". The record had contradicted both through the identity: an even curve through the seen shifts, taken at theta q = +-pi/72 and +-pi/36, gives -0.1375 at theta q = -pi/12 against the seen +2.5521e-3 (R1). So MIRROR is credited as a replay. MIXED kills "the shift is odd at its two lowest orders" and "the shift is even in the angle", and with them the record's interpolation: the q32 curve would carry structure between theta q = 0 and +pi/36 that the seen points miss, or the identity would fail on the instrument. SAME kills "the shift is odd at its two lowest orders" and "neither part dominates"; against the record's slope it also convicts the identity or the instrument.

Line plants, each with its paper value; neither runs at a negative angle. On CELL: every hop left out on the d32 runs, the six pulses alone. The three stay at one site, W3 = 1 (G-TC7 (a); R3: 0.999999999999998 on q32), HOLDS. On MIRROR: the numerator's two runs made from q32's start in place of d32's. The numerator is then the denominator, m = 1, SAME.

## 6. The bars, each with its derivation

- The reflection with every spin turned over. Let P send every site x to -x and let `Theta = i sigma_y K` turn every spin over. A hop is `sum over +,- of (1 +- sigma_a)/2 (x) T_a^(+-w)`. Theta exchanges the two projectors and P exchanges the two shifts, so the hop is unchanged. The contact is `exp[-i theta H]` with H the sum over coincident pairs of `P_singlet + q A (x) A`. H is unchanged by `P Theta`, and Theta is antilinear, so the contact goes to `exp[+i theta H]`. The start of d32 is the image of q32's, and coincidence weights are unchanged. So `W3(d32; theta, q) = W3(q32; -theta, q)` exactly, at every beat and on every box, and so is the alike pair's coincidence. This is not the walk's CPT map of DISC-08 (`WalkCPT.cpt_travel`, with the bath, sends the travel's inverse to the travel), and it has no Lean counterpart. G-TC3 checks it on another sector and box, and G-TC8 (b) at theta = 0 on the staked sector and box.
- The singlet's silence. The start is symmetric under every exchange of labels (one site, one spin state for all three), and the step keeps that symmetry: every walker takes the same hops and every pair has the same charge (G-TC5 checks it). At a site holding k walkers the spin state is then symmetric, J = k, and `contact_phase` gives the phase `-theta [(k - J)(k + J + 2)/8 + q (M^2 - k)/2]` with its first term zero. In q32 and d32 every pulse is `exp[-i theta q (M^2 - k)/2]`, and the walk depends on theta and q only through theta q, with period 2 pi. The explorer saw it: in q32 at q = 0 the run with contact equals the free run in every printed digit. R1 read q32 at three products theta q = -pi/72, equal to 8.7e-19.
- Together: `W3(d32; theta, q) = W3(q32; -theta, q) = W3(q32; theta, -q)`. The staked `W3(d32, on)` is the q32 curve at theta q = +pi/72, and `W3(d32, off)` is `W3(q32, off)` = 2.3542e-3, seen. A half turn about a coordinate axis, on space and spin together, keeps every hop and carries n and the start to another body diagonal. The 2 pi period in theta q and the record's equal beat-1 values on L = 16, 20 and 24 give further twins. The reserve (section 9) holds them all.
- The q32 curve on record. Let `F(t) = W3(q32, on) - W3(q32, off)` at theta q = t pi/72, L = 16, beat 1 (R1, from the explorer's values): F(-24) = -1.7344e-3, F(-6) = +2.5521e-3, F(-1) = +2.7710e-4, F(0) = 0, F(+2) = -2.9610e-4. Then `m = F(+1)/F(-1)`, and CELL's read is 2.3542e-3 + F(+1).
- Interpolants of F(+1) (R1, R3). The chord through F(0) and F(2): -1.4805e-4 (m = -0.534, W3 = 2.2062e-3). Quadratic through t = -1, 0, 2: -1.9107e-4 (m = -0.690, W3 = 2.1631e-3: draft 1's second estimate, its form in q). Cubic through -6, -1, 0, 2: -1.9441e-4 (m = -0.702, W3 = 2.1598e-3). Quartic through all five: -1.9397e-4 (m = -0.700, W3 = 2.1602e-3). Three terms through -24, -1, 0, 2: m = -0.706 (R3). The two-term split into odd and even parts from theta and six times theta: m = -0.786, W3 = 2.1364e-3 (draft 1's first estimate, an extrapolation in the angle). If the curve runs one way between t = 0 and t = 2, W3 lies between the seen 2.0581e-3 and 2.3542e-3 (R3).
- MIRROR's edges are -0.5 and +0.5, the arithmetic middles of the cells -1, 0 and +1. No edge is taken from an interpolant. In r the edges are 1/3 and 3. MIXED needs F(+1) >= -1.3855e-4, at least 9.5e-6 above the chord, where the curvature seen across t = -1 to 2 puts it about 4.3e-5 below the chord (R1).
- CELL's edge is `sqrt(2.3542e-3 x 1) = 0.0485`, the geometric middle of the free value and of all weight at one site.
- G-TC6's bar, derived from the margin it protects (R3). Two instruments that differ by at most eps on each W3 move m by at most `2 eps (1 + |m|) / D`, with D = 2.771e-4 the denominator, which G-TC4 pins: 1.8e4 eps at |m| <= 1.5. With eps = `1e-11`, m moves at most 1.8e-7, under MIRROR's margin 1e-6, and CELL's read moves at most 1e-11. For |m| > 1.5 the bound grows with |m| while the read moves away from both edges, so no read changes region. No bound on either instrument's own error is assumed: G-TC1 compares two hosts on one binary, G-TC2 is a round trip, and neither bounds a forward error. The alike pair's coincidence and the two swaps are compared at the same eps, and no line reads them. The forward checks are G-TC7 on both instruments (on the second, applied by the harness to its printed rows), G-TC4's replay of values two hosts read, G-TC8's check of the staked start against its definition, and the second instrument itself.
- G-TC4 uses the same `1e-11`. The bars `1e-13` (G-TC2, G-TC3, G-TC7 (a), G-TC8 (a)'s expectations) and `1e-11` (G-TC1's norm, G-TC5, G-TC8's norm and weights; W3 and the alike pair's coincidence are sums of squared moduli, as the norm is) are the walker kernel's component and norm bars (`conformance/unify/RCA_N_WALKER_CHECK.md`). G-TC7 (b)'s 5e-8 is half a unit of its reference's fifth digit. Every plant's landing (section 4) lies at least 3,000 times its gate's bar from the gate's target. No bar is taken from the staked reads.

## 7. Forecast (it counts zero)

DISSOLVES with W3 between 2.1364e-3 and 2.2062e-3; MIRROR with m between -0.786 and -0.534 (section 6's interpolants and estimates; the band holds both of draft 1's estimates).

## 8. Seen when this was written

The record searched: the explorer's report and its outputs, the three reviews of draft 1, the read of mend 1, and the runs of the authors of draft 1 and of both mends.

By the explorer (`conformance/unify/reader_explore/triple-cell/REPORT.md` and its outputs), N = 3, relative coordinates, even class, PAIR_B, q = -1/3 unless said:
- beat 1 on L = 16, 20 and 24: q32 2.6313e-3 on against 2.3542e-3 off; q12a and q12s 2.0857e-5 against 1.2317e-5; w32 2.8951e-3 against 2.3542e-3;
- on L = 12 (`conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt`, eight beats), the box of G-TC1 to G-TC3: q32 2.4429e-3 on against 2.1762e-3 off, and q12a 5.5543e-5 against 4.2402e-5, at beat 1;
- eight beats on L = 16 (`conformance/unify/reader_explore/triple-cell/out_bind_L16_B.txt`) and six on L = 20 (`conformance/unify/reader_explore/triple-cell/out_bind_L20_B.txt`); beats 2 and 3 at L = 24;
- at L = 16, beat 1: PAIR_A (2.2619e-3), STEP, q = 0 (equal to the free run in every printed digit), q = 2/3 (q32 2.0581e-3, q12a 1.2348e-5) and four per-pair tables; six and twenty-four times the angle, 4.9063e-3 and 6.1982e-4 in q32;
- hop by hop at L = 16 (`conformance/unify/reader_explore/triple-cell/out_hop_L16.txt`): the first PAIR_B pulse after sub-step 3;
- the free references on L = 240 (`conformance/unify/reader_explore/triple-cell/out_free1_L240.txt`).

Through section 6 the explorer's q32 reads are d32 reads: at q = +1/3, 0 and -2/3, and at six and twenty-four times the angle with q = +1/3. d32 with the contact off equals q32 off, 2.3542e-3. No run in d32 is on the record searched.

By the reviewers of draft 1, off every staked point, at positive angles, in q32, q12a and q12s:
- R1: q32 at L = 16, beat 1, at theta q = -pi/72 three ways, 2.63128894699568e-3 each (equal to 8.7e-19), and 2.35421489924192e-3 off; the curve F of section 6 from the explorer's values.
- R3: G-TC1, G-TC2, G-TC4 and G-TC5 with their plants' landings (section 4); CELL's plant on q32, W3 = 0.999999999999998; the q12a shift at theta, 2 theta and 3 theta on L = 12 (1.31405e-5, 3.02919e-5, 5.02283e-5) and on L = 16 (8.54042e-6, 2.17263e-5, 3.85638e-5); q12a on L = 12 at (theta, +1/3), 3.439304e-5 against 5.554261e-5 at q = -1/3; the relative state against a start at one site at L = 8 (section 2); 4.8 s for G-TC4's runs and plants on one thread.
- R2: arithmetic by hand; no three-walker run.

By the author of draft 1: no run of three walkers.

By the author of mend 1 (draft 2), through `walkers.mjs` as committed, L = 16, beat 1, positive angles only:
- q12a at theta q = -pi/72 three ways, (theta, -1/3), (2 theta, -1/6) and (theta/2, -2/3): 2.08571609795857e-5, 2.08503098399358e-5 and 2.08618316237779e-5, which differ from one another by at most 1.4e-3 of the shift;
- q12a at (theta, 0) equal to off, 1.23167410492897e-5, and at (theta, +2/3) 1.23476587818897e-5; q12s equal to q12a;
- q32 at (theta, -1/3) and (2 theta, -1/6), 2.63128894699568e-3 each.

By the reader of mend 1 (`study/forward/kernel.c148.triple_cell/reviews/MEND1_READ.md`): arithmetic by hand and by script on section 6's cells, interpolants, edges and bars; no kernel run.

By the author of mend 2 (this draft), through `walkers.mjs` as committed, N = 3, relative coordinates, even class, L = 16, beat 1, one thread, off every staked point and at no negative angle:
- q32 at G-TC4's replay point, contact off and on (theta = pi/24, q = -1/3): W3 = 2.35421489924192e-3 and 2.63128894699568e-3, R1's and R3's values to the last digit, with the alike pair's coincidence at 2.94266541798909e-2 and 2.99997322672823e-2;
- G-TC8's planted start, all three spins down along z, contact off: W3 = 3.18834278732538e-3 and the alike pair's coincidence 3.00773978233337e-2; the start's expectation of `sigma . n` is -0.577350269190 on each walker;
- about 0.9 s a run.

The lead's numbers of draft 1's section 8 (three walkers on L = 4 and L = 8) are banked in no file, with no program, sector or charge on record. No number of this stake rests on them.

## 9. The staked parameter point, and the reserve

N = 3, sector d32, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, contact on and off. No run in d32 is on the record searched (section 8: the explorer, the reviewers, the reader of mend 1, and the authors of draft 1 and of both mends); the lead's unbanked numbers name no sector. Through section 6 the record holds d32 at five points of the q32 curve, and d32 off equals q32 off (2.3542e-3).

The reserve. These regions stay unread until the results are committed, by anyone, on any instrument. They hold every read that section 6's identities map onto the staked read, or that brackets it more closely than the record does; the two staked runs themselves are made once, by the campaign, after the freeze, and no one makes them before it:
- d32 on any box but L = 16; at L = 16, any beat but the first and any read within the first beat; at L = 16 and beat 1, any angle but pi/24 and 0; at pi/24, any charge but -1/3;
- q32 at every theta q > 0 but +pi/36 (seen at L = 16), on every box and at every beat;
- q32 at theta q <= -pi, the images of those points under the 2 pi period;
- every negative angle in q32 or d32 (the reflection's twins);
- q32 and d32 with the contact and the start along any of the three other body diagonals (the half turns' twins).

Before the freeze no run is made at a negative angle in any sector. After it, G-TC3's image run at -theta, in the sector with total spin -1/2 along n, is the campaign's one negative-angle run, a gate point outside the reserve. The six pulses alone (every hop left out) lie outside the reserve: they are G-TC7 (a)'s closed form and CELL's plant. Every gate, plant and line plant point is declared in the points blocks of section 14 and lies outside the reserve, and the reserve blocks there are the regions' exact statement. Neither mend ran a point of the reserve; mend 2 ran G-TC4's two q32 runs and G-TC8's planted start, each a declared point.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0: the read is the spine's contact (`contact_phase`, `collective_contact`) acting on three walkers in a fully symmetric sector. `site_pairs_blind_triple_sees` compares reader records this read does not carry, and is context. |
| M-INSTRUMENT-NOT-THE-STATEMENT | Sections 0 and 3: W3 is a position weight, blind to the flip with the contact off and seeing it only as the sign of the angle with the contact on. No line claims what a reader's records state. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3. |
| M-REGIME | Every number carries N, L, the beat, the sector, the schedule and q. |
| M-BAR-FROM-THE-READ | Section 6: MIRROR's edges are the middles of the cells -1, 0 and +1, and CELL's is the middle of the free value and 1. No edge is taken from an interpolant or from the staked reads. |
| M-SORTS-NOT-SEPARATES | Each line has rows under different hypotheses that land in different regions (pre-review block). |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and line has a plant with its landing value, in the sector it names. G-TC1 starts from a random state, so a fault shows on every tuple; G-TC3's plant does not rest on the parity question; G-TC5's plant acts in the step; G-TC8's plant acts on the start, the term it checks, and lands on both its parts. |
| M-CONTROL-CANNOT-FAIL | CELL and MIRROR are declared repeats of the q32 charge curve (sections 1 and 5). A branch the record expects is credited as a replay, never as a finding about d32. |
| M-RESERVE-BREACHED | Section 9 and the reserve blocks of section 14: the staked read's twins under the reflection, the singlet's silence, the 2 pi period, the half turns and the equal beat-1 boxes stay unread, and every declared point lies outside them. |
| M-NAMED-POINT-SHIFTED | The instrument runs at the named parameters, with no lattice shift (each reserve block's no_shift_reason). |
| M-BOUND-HYPOTHESIS-UNMET | The theorems are cited with every hypothesis and its construction (the paragraph after the plants line): `cyclic_reversible`'s two, and `contact_phase`'s. |
| M-LEGS-SHARE-A-FOOT | Section 12: the sheet is the two instruments' shared foot. G-TC1's two hosts share one binary and count as one leg. G-TC7 checks both instruments against references outside the three-walker step, and G-TC8 checks the staked start against its definition by a routine of the harness's own. |
| M-TRUNCATION-AS-ERRORBAR | G-TC2's round trip is a self-consistency read and bounds no forward error; no bar rests on it (section 6). |
| M-VALIDATED-NOT-WIRED | The gates run on `walkers.mjs` as committed, which makes the staked reads. The hop-by-hop path makes plants only, tied to `walkers.mjs` byte for byte by G-TC1. |
| M-VACUOUS-SUCCESS | Every gate prints its count: bytes compared, amplitudes compared, refusals. |
| M-SCREEN-SCOPE-UNSTATED | Section 8 names the record searched, and "no run in d32" is a statement about that record. |
| M-BARE-CHARGE | q is the contact's parameter; no physical charge is read. The singlet projector acts on no coincident pair of a fully symmetric spin state (section 6). |
| M-HOMOG | All three start at one site; nothing is said of walkers started apart (the explorer lists that as not looked at). |
| M-VOLUME-SCALE | One box is staked. The record's beat-1 value is the same on three boxes, G-TC4 replays one, and the other boxes are reserved. |
| M-PARITY-PROTECT | The reflection is the spatial one with every spin turned over; G-TC3 is its control on another sector and box, and G-TC8 (b) at theta = 0 on the staked sector and box. |
| M-LOOP-BLIND, M-COND-PROBE | No closed path is read. The read acts once, after the beat. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS | The header names the kernel's and the host's digests; the results file names the instrument's commit, at which the gates and the reads are both run; a digest proves which bytes ran and nothing about the read; CPU WebAssembly under Node; each run made twice. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | "Off" is the control for every "on"; the label "odd in the angle" is tested by the sign and size of m. |
| M-ONE-MODEL-DELTA | MIRROR sets three models side by side. |
| M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT | Rows at 17 significant digits, and G-TC4 compares values, not printed digits; a run stopped on cost is NOT-READ. |

## 11. Not claimed

No bound state and no water molecule: the explorer's finding stands that no kernel read supports naming a three-walker cell water. The d32 read says nothing beyond the q32 charge curve, onto which the reflection with every spin turned over and the singlet's silence map it: DISSOLVES and MIRROR, if they fire, are replays of that curve at an unread charge. No statement about a reader's records (`site_pairs_blind_triple_sees`), about the term at occupancy three (`triple_invisible`), for walkers started apart, for N above 3, or for a box the walk has filled.

## 12. The second instrument, made by a blind author

A blind author, in a session started outside the repository, writes a second program from the sheet `conformance/unify/triple_cell1/SECOND_SPEC.md` alone, and that session logs what its harness loaded. The sheet is written after the freeze, from section 2 and from the walk's own definitions. It fixes:
- the box and its class;
- the relative state `phi(r0, r1; s)` with `r_j = x_j - x_2`, its norm over the V^2 tuples and 8 spin lanes, and the start `phi(0, 0; s)` = the sector's spinor product;
- the spinors along n;
- the fifteen hops with their axes and weights, which part of the spin moves which way, and the relative shift (walker j moves its own `r_j`, walker 2 moves both against it);
- the contact as the single exponential of the summed pair generators at a site, three at one site taking one exponential;
- PAIR_B's hops 2, 3, 7, 8, 12 and 13, each pulse after the shift of its hop, after h + 1 sub-steps;
- the contact on and off, and every hop left out (G-TC7 (a));
- the read `W3 = sum over s of |phi(0, 0; s)|^2`, the alike pair's coincidence on r0 = r1, and the two swaps of G-TC5;
- the sectors q32, d32 and q12a, the inverse beat, and the points at which it prints rows: the two staked runs, G-TC4's two q32 runs, G-TC2's round trip (q12a, L = 12, 2 beats out and 2 back), G-TC7's six pulses alone on q32 and d32, and G-TC8's d32 start, with the rows G-TC6 names at each;
- the names and format of the output rows, at 17 significant digits.

It gives no value, no bar, no cell, no edge, no line and no expectation, and it names no gate. The program applies no gate: it prints its rows and stops. The program shares neither the kernel nor its host with the first instrument. It is delivered whole and committed unchanged before the first instrument computes any d32 row. The order is staked: the freeze, the sheet, the second instrument committed, the first instrument's gates, the first instrument's staked reads, then G-TC6, in which the harness applies G-TC2's, G-TC4's, G-TC5's, G-TC7's and G-TC8's bars and targets to the second instrument's rows and compares the two instruments' rows.

The shared foot. The sheet is one transcription of section 2 by this stake's author. An error in it reaches both programs, where G-TC6 cannot see it (M-LEGS-SHARE-A-FOOT). G-TC4's replay of values two hosts read, G-TC7's closed form and its route through one walker, and G-TC8's check of the start against its definition, can. Gate G-TC6 compares the two instruments' rows; red, and both lines are NOT-READ.

## 13. Runs and cost

Two staked runs at L = 16 (262,144 tuples, 8 spin lanes), 2 workers, under `nice -n 19`, each made twice. R3 timed G-TC4's two beats, three plant beats, six plant pulses and the reads at L = 16 at 4.8 s on one thread; mend 2 timed G-TC4's two runs and G-TC8's planted start at about 0.9 s each on one thread. The explorer timed 68.5 s for two sectors and three beats, on and off, at L = 24 (2,985,984 tuples). Memory under 1 GiB.

## 14. The pre-review block

The reserve and points blocks use these parameters: `M2`, twice the start's total spin along n (+3 q32, -3 d32, +1 q12a, -1 its image, 0 for a start with no definite total spin along n: G-TC1's seeded random state and G-TC8's planted start); `L`; `beat`, the beats walked (a read within a beat is a fraction); `theta24`, theta in units of pi/24; `q`; `tq`, the sign of M2 times theta q in units of pi/72, so that d32 at tq reads as q32 at tq; `diag`, 1 for n and 2 to 4 for the other body diagonals; `travel`, 1 with the hops and 0 with every hop left out.

```prereview
[
 {"kind": "stake", "id": "CELL", "quantity": "W3 after 1 beat, contact on, sector d32, N = 3, L = 16 (a declared repeat of the q32 curve at theta q = +pi/72)",
  "margin": 1e-6, "margin_reason": "two instruments that differ by at most 1e-11 on W3 (G-TC6, section 6) move the read by at most 1e-11",
  "regions": [{"name": "DISSOLVES", "hi": 0.0484999}, {"name": "HOLDS", "lo": 0.0485}],
  "separates": [["the travel takes the cell apart", "the contact holds the cell"]],
  "table": [{"hypothesis": "the travel takes the cell apart", "label": "the record's q32 curve between theta q = 0 and +pi/36, through the identity", "reads": [0.0020581, 0.0023542], "expect": "DISSOLVES"},
            {"hypothesis": "the travel takes the cell apart", "label": "the interpolants and estimates of section 6", "reads": [0.0021364, 0.0022062], "expect": "DISSOLVES"},
            {"hypothesis": "the contact holds the cell", "label": "all weight at one site", "reads": 1, "expect": "HOLDS"}]},
 {"kind": "plant", "id": "P-CELL", "stake": "CELL", "lands": 1, "must": "HOLDS"},
 {"kind": "stake", "id": "MIRROR", "quantity": "m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)] (a declared repeat of the same curve)",
  "margin": 1e-6, "margin_reason": "two instruments that differ by at most 1e-11 on each W3 move m by at most 2 x 1e-11 x (1 + |m|) / 2.771e-4, 1.8e-7 at |m| <= 1.5 (section 6); G-TC4 pins the denominator",
  "regions": [{"name": "MIRROR", "hi": -0.5000001}, {"name": "MIXED", "lo": -0.5, "hi": 0.4999999}, {"name": "SAME", "lo": 0.5}],
  "separates": [["the shift is odd in the angle", "neither part dominant"], ["the shift is odd in the angle", "the shift is even in the angle"], ["neither part dominant", "the shift is even in the angle"]],
  "table": [{"hypothesis": "the shift is odd in the angle", "label": "first order to the chord of section 6", "reads": [-1, -0.534], "expect": "MIRROR"},
            {"hypothesis": "neither part dominant", "label": "odd and even parts of one size, r = 1", "reads": 0, "expect": "MIXED"},
            {"hypothesis": "the shift is even in the angle", "label": "the same shift", "reads": 1, "expect": "SAME"}]},
 {"kind": "plant", "id": "P-MIRROR", "stake": "MIRROR", "lands": 1, "must": "SAME"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "cell": ["dissolves", "holds"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "DISSOLVES", "when": {"cell": ["dissolves"]}}, {"id": "HOLDS", "when": {"cell": ["holds"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red", "plant-failed"], "mirror": ["mirror", "mixed", "same"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red", "plant-failed"]}}, {"id": "MIRROR", "when": {"mirror": ["mirror"]}}, {"id": "MIXED", "when": {"mirror": ["mixed"]}}, {"id": "SAME", "when": {"mirror": ["same"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "91c786955df064c2670d06bc8ca1afa57975af3c11fa77013d0e8fbdd60fcb4a", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "2.6313e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.3542e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.0581e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "1.2348e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "4.9063e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "6.1982e-4", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.2619e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.0857e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "1.2317e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.8951e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "68.5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.4429e-3", "source": "conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt"},
   {"value": "2.1762e-3", "source": "conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt"},
   {"value": "5.5543e-5", "source": "conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt"},
   {"value": "4.2402e-5", "source": "conformance/unify/reader_explore/triple-cell/out_bind_L12_B.txt"},
   {"value": "2.3542e-3", "source": "conformance/unify/reader_explore/triple-cell/out_free1_L240.txt"},
   {"value": "2.63128894699568e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.35421489924192e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "8.7e-19", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "1.7344e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.5521e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.7710e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.9610e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "1.4805e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.2062e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "1.9107e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.1631e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "1.9441e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.1598e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "1.9397e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.1602e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.534", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.690", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.702", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.700", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.786", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "2.1364e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "0.1375", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "4.3e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R1.md"},
   {"value": "-0.706", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "2.26192006896689e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "3.6937e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "2.9999732e-2", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "5.554261e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "3.439304e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "2.1150e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "4,884,213 of 5,971,968", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "5.95e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "8.3e-17", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "1.02e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "8.3e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "5.7e-16", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "0.999999999999998", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "1.279911e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "3.161798e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "9.765625e-4", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "3.173828e-3", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "1.31405e-5, 3.02919e-5, 5.02283e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "8.54042e-6, 2.17263e-5, 3.85638e-5", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "4.8 s", "source": "study/forward/kernel.c148.triple_cell/reviews/R3.md"},
   {"value": "0.0485", "source": "derived: sqrt(2.3542e-3 x 1)"},
   {"value": "-0.5", "source": "derived: the middle of the cells -1 and 0"},
   {"value": "0.5", "source": "derived: the middle of the cells 0 and +1"},
   {"value": "2.771e-4", "source": "derived: 2.63128894699568e-3 - 2.35421489924192e-3 = 2.7707e-4"},
   {"value": "1.8e-7", "source": "derived: 2 x 1e-11 x (1 + 1.5) / 2.771e-4 = 1.804e-7"},
   {"value": "1.3855e-4", "source": "derived: 0.5 x 2.7710e-4"},
   {"value": "9.5e-6", "source": "derived: 1.4805e-4 - 1.3855e-4"},
   {"value": "5e-8", "source": "derived: half a unit of the fifth significant digit of 2.3542e-3"},
   {"value": "1.5e-8", "source": "derived: 2.35421489924192e-3 - 2.3542e-3 = 1.49e-8"},
   {"value": "1.780e-4", "source": "derived: 2.3542e-3 - 2.1762e-3"},
   {"value": "0.9905", "source": "derived: sqrt 2 x cos^3(beta/2) with cos^2(beta/2) = (1 + 1/sqrt 3)/2, 1.414214 x 0.700402"},
   {"value": "1.4e-3", "source": "derived: (2.08618316237779e-5 - 2.08503098399358e-5) / (2.08571609795857e-5 - 1.23167410492897e-5) = 1.35e-3"},
   {"value": "0.422650", "source": "derived: 1 - 1/sqrt 3, the distance from -1 of the expectation of sigma . n for a spin down along z"},
   {"value": "8.34128e-4", "source": "derived: 3.18834278732538e-3 - 2.35421489924192e-3, mend 2's run of the planted start against G-TC4's off value (section 8)"},
   {"value": "6.50744e-4", "source": "derived: 3.00773978233337e-2 - 2.94266541798909e-2, the alike pair's coincidence on the same two runs (section 8)"}
 ]},
 {"kind": "new_files", "paths": ["conformance/unify/triple_cell1/triple_cell.mjs", "conformance/unify/triple_cell1/SECOND_SPEC.md"]},
 {"kind": "reserve", "id": "TC-image-box",
  "region": {"M2": {"lo": -3, "hi": -3}, "L": {"lo": 2, "hi": 4096, "except": [16]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "L": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters: the start's sector, L, the beats, theta, q, the contact's diagonal and the travel are passed to the host as named, with no lattice shift",
  "known_inside": "W3(d32; theta, q) = W3(q32; theta, -q) on every box and at every beat (section 6), and the record's beat-1 values agree on L = 16, 20 and 24"},
 {"kind": "reserve", "id": "TC-image-beats",
  "region": {"M2": {"lo": -3, "hi": -3}, "L": {"lo": 16, "hi": 16}, "beat": {"lo": 0, "lo_open": true, "hi": 4096, "except": [1]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "L": "bare", "beat": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the same identity at every beat; a read within the first beat is a stage of the staked run"},
 {"kind": "reserve", "id": "TC-image-angles",
  "region": {"M2": {"lo": -3, "hi": -3}, "L": {"lo": 16, "hi": 16}, "beat": {"lo": 1, "hi": 1}, "theta24": {"lo": -1000, "hi": 1000, "except": [0, 1]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "L": "bare", "beat": "bare", "theta24": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "in d32 the walk depends on theta and q only through theta q, with period 2 pi (section 6), so other angles give the staked read again or points of the q32 curve beside it"},
 {"kind": "reserve", "id": "TC-image-charges",
  "region": {"M2": {"lo": -3, "hi": -3}, "L": {"lo": 16, "hi": 16}, "beat": {"lo": 1, "hi": 1}, "theta24": {"lo": 1, "hi": 1}, "q": {"lo": -1000, "hi": 1000, "except": [-0.3333333333333333]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "L": "bare", "beat": "bare", "theta24": "bare", "q": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "d32 at charge q is q32 at charge -q (section 6): points of the q32 curve beside the staked one"},
 {"kind": "reserve", "id": "TC-curve-positive",
  "region": {"M2": {"lo": 3, "hi": 3}, "tq": {"lo": 0, "lo_open": true, "hi": 1000000, "except": [2]}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "tq": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the q32 curve at theta q > 0: the staked read is its value at theta q = +pi/72 on every box with L >= 16 at beat 1, and the record's points at theta q = -pi/72, 0 and +pi/36 bracket it (section 6)"},
 {"kind": "reserve", "id": "TC-curve-wrap",
  "region": {"M2": {"lo": 3, "hi": 3}, "tq": {"lo": -1000000, "hi": -72}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "tq": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "the pulse in q32 has period 2 pi in theta q, so theta q <= -pi repeats theta q in [0, pi], which holds the staked read's twins"},
 {"kind": "reserve", "id": "TC-mirror",
  "region": {"M2": {"lo": -3, "hi": 3, "except": [-1, 0, 1]}, "theta24": {"lo": -1000, "hi": 0, "hi_open": true}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "theta24": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "W3(d32; theta) = W3(q32; -theta) exactly (section 6): a negative angle in q32 or d32 is a positive angle in the other"},
 {"kind": "reserve", "id": "TC-diagonals",
  "region": {"M2": {"lo": -3, "hi": 3, "except": [-1, 0, 1]}, "diag": {"lo": 2, "hi": 4}, "travel": {"lo": 1, "hi": 1}},
  "meaning": {"M2": "bare", "diag": "bare", "travel": "bare"},
  "shifts": {}, "no_shift_reason": "the instrument runs at the named parameters, with no lattice shift",
  "known_inside": "a half turn about a coordinate axis, on space and spin together, keeps every hop and carries the contact and the start along n onto each other body diagonal (section 6)"},
 {"kind": "points", "of": "campaign", "label": "the two staked runs and the denominator's two q32 runs (G-TC4's replay)",
  "points": [
   {"M2": -3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": 1, "diag": 1, "travel": 1},
   {"M2": -3, "L": 16, "beat": 1, "theta24": 0, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 1},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 0, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1}]},
 {"kind": "points", "of": "gates", "label": "G-TC1 on a random state, G-TC2's round trip, G-TC3's two runs and its plant, G-TC7's held triples and its plants, G-TC8's planted start (G-TC4, G-TC5, G-TC6 and G-TC8's comparison use the campaign's points)",
  "points": [
   {"M2": 0, "L": 12, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1},
   {"M2": 1, "L": 12, "beat": 4, "theta24": 1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 1},
   {"M2": 1, "L": 12, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 1},
   {"M2": -1, "L": 12, "beat": 1, "theta24": -1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 1},
   {"M2": -1, "L": 12, "beat": 1, "theta24": -1, "q": 0.3333333333333333, "tq": 1, "diag": 1, "travel": 1},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 0},
   {"M2": -3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": 1, "diag": 1, "travel": 0},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 1, "q": 0.3333333333333333, "tq": 1, "diag": 1, "travel": 0},
   {"M2": 3, "L": 12, "beat": 1, "theta24": 0, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1},
   {"M2": 0, "L": 16, "beat": 1, "theta24": 0, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1}]},
 {"kind": "points", "of": "plants", "label": "the line plants: CELL's six pulses alone on d32, and MIRROR's numerator from q32's start (the campaign's q32 points)",
  "points": [
   {"M2": -3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": 1, "diag": 1, "travel": 0},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 1, "q": -0.3333333333333333, "tq": -1, "diag": 1, "travel": 1},
   {"M2": 3, "L": 16, "beat": 1, "theta24": 0, "q": -0.3333333333333333, "tq": 0, "diag": 1, "travel": 1}]}
]
```

misfits: M-SPINE-UNREAD, M-INSTRUMENT-NOT-THE-STATEMENT, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-RESERVE-BREACHED, M-NAMED-POINT-SHIFTED, M-BOUND-HYPOTHESIS-UNMET, M-LEGS-SHARE-A-FOOT, M-TRUNCATION-AS-ERRORBAR, M-VALIDATED-NOT-WIRED, M-VACUOUS-SUCCESS, M-SCREEN-SCOPE-UNSTATED, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-LOOP-BLIND, M-COND-PROBE, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-ONE-MODEL-DELTA, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT (section 10 gives each its row)

plants: G-TC0's flipped byte; G-TC1's pulse before its hop; G-TC2's missing pulse; G-TC3's image with the charge turned; G-TC4's PAIR_A; G-TC5's offset in the step; G-TC6's PAIR_A row; G-TC7's turned charge and its free run on L = 12; G-TC8's start built along z; CELL's missing hops; MIRROR's numerator from q32's start. Each acts on one term and is nonzero in the sector the plant acts on. A plant fails if it leaves its gate green or lands outside its region, and the campaign then stops before any read, both lines NOT-READ.

The theorems named here are used with their hypotheses stated and constructed. `cyclic_reversible` needs `[FiniteDimensional ℂ E]` and `Function.Injective T`: the box is finite and the joint beat is unitary, so both hold by construction. `collective_contact` and `contact_phase` need Pauli and axis squares equal to 1, which hold because n is a unit vector. `contact_phase` also needs a common eigenprojector P of the total spin's square and of the axis's square: at a site holding k walkers of a state symmetric under every exchange, the projector onto the symmetric spin states (J = k) with a given M^2 along n, built in the 2^k-dimensional spin algebra of that site. `CIRISHolon.LocalStateDraft.site_pairs_blind_triple_sees`, `CIRISHolon.ContactDensity.triple_invisible`, `CIRISHolon.WalkCPT.cpt_travel` and `CIRISHolon.LocalStateWords.sector_rank_words3` are cited as context (section 0), and no line or gate rests on them.

witness: `CIRISHolon.ContactDensity.contact_phase` (section 6 and G-TC7: on a site's symmetric spin states the singlet's term is zero, so in q32 and d32 every pulse is exp[-i theta q (M^2 - k)/2]; its hypotheses constructed, as above)
witness: `CIRISHolon.ContactDensity.collective_contact` (section 2: the contact as the sum of the coincident pair generators, one exponential at a site)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (section 2 and G-TC4: PAIR_B's index list [2, 3, 7, 8, 12, 13] and its length only; the placement after the shift is the kernel's, stated in section 2)
witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TC2: the joint step returns; both hypotheses constructed, as above)
witness: `CIRISHolon.StraightLine.step2_three_frames_one_beat` (section 2: the beat both instruments walk, three frames of five hops)
witness: none (G-TC0: a digest check has no Lean counterpart)
witness: none (G-TC1: two hosts on one binary agree byte for byte; no Lean counterpart)
witness: none (G-TC3: the reflection with every spin turned over, section 6, two lines on paper; `CIRISHolon.WalkCPT.cpt_travel` states the walk's CPT map on the travel, with the bath, which is another map; the reflection's action on the hops and the contact's half have no Lean counterpart)
witness: none (G-TC4's replayed values: a replay of seen numbers has no Lean counterpart)
witness: none (G-TC5: the step acts alike on the three walkers and their charges are equal; two lines of algebra)
witness: none (G-TC6: two programs from one sheet agree; the agreement of two instruments has no Lean counterpart)
witness: none (G-TC8: the start against its definition, and section 6's reflection at theta = 0 on the staked sector; two lines on paper, no Lean counterpart)
witness: none (the lines: W3 is a position weight; `CIRISHolon.LocalStateDraft.site_pairs_blind_triple_sees` compares reader records, which the walker kernel does not carry, and is cited as context)

## 15. The mend: every hole and where it is fixed

Three reviews, 29 holes: R1 7, R2 12, R3 10. Each was checked against the text and the record. All 29 hold, all 29 are fixed, and none stands. The table's rows and the paragraph before the table are draft 2's, with two changes by mend 2 to the paragraph: it is reworded (section 16, S3), and its "this mend" is now mend 1. Mend 2 rewrote three places the rows name: the second instrument's own gates (R1 H6: the program now prints rows and the harness applies the gates, section 16, M2), and the task with line 3 (R2 H3 and R2 H12: the task is written in by a commit of its own before the freeze, section 16, M1).

Why the sectors with total spin -1/2 along n are not staked in place of d32 (R1 H1's first option, R3 H1's fix). In q12a and q12s the singlet acts, so theta and q do not combine by algebra, and what follows rests on a premise that holds only approximately. Mend 1 read q12a's shift at beat 1 at one product, theta q = -pi/72, three ways, and found it a function of theta q to within 1.4e-3 of itself (section 8); q12a at q = 0 equals the free run. Taking that premise as exact, the images' read at (theta, -1/3) is q12a's curve at theta q = +pi/72. Mend 1's interpolation over seen values (no run), on that premise, passed curves through q12a's seen points at L = 16 at theta q = -pi/72, 0 and +pi/36 (the last the explorer's q = 2/3, 1.2348e-5), with or without the seen points further out on the negative side (R3's 2 theta and 3 theta, the explorer's six and twenty-four times the angle), and every one put the images' m between -0.332 and -0.365. That range is the interpolation's and no bound: its premise is approximate where it was read and fails in principle where the singlet acts, so the record does not fix the images' read as the identity of section 6 fixes d32's. On the same premise, R3's run of q12a at (theta, +1/3) on L = 12 reads the images' point on the smaller box. Mend 1 kept the staked point on that approximate bracket, declared both lines repeats and reserved the twins; the choice is the research lead's to revisit. Once frozen, this stake is a replay of the q32 curve at an unread charge, and its value to the programme is the lead's to weigh: R1 and R3 called draft 1 REDRAFT for that reason, and R2 called it REDRAFT with that among its reasons (its H4 and H7).

| reviewer | hole | must or should | where it is fixed |
|---|---|---|---|
| R1 | H1: the mirror sector is the seen sector at the opposite charge; CELL and MIRROR are read before they are run | must | Sections 1, 5 and 7: both lines are declared repeats of the q32 charge curve at theta q = +pi/72, with R1's interpolation as their forecast (W3 2.1364e-3 to 2.2062e-3, m -0.786 to -0.534; the band now holds draft 1's second estimate). Section 6 states the singlet's silence and the identity together. Section 8 drops "not seen by anyone" and lists the five d32 points on record through the identity. Section 10's M-CONTROL-CANNOT-FAIL row drops "a sector it did not read". Section 11 says the d32 read says nothing beyond that curve. The J = 1/2 images are not taken (the paragraph above this table). |
| R1 | H2: the staked read has an unreserved twin at a positive angle in the seen sector | must | Section 9 and the reserve blocks of section 14: TC-curve-positive (q32 at every theta q > 0 but the seen +pi/36, on every box and at every beat), TC-curve-wrap (the 2 pi period's images), TC-diagonals (the half turns), TC-mirror and the four TC-image blocks. The points blocks declare every gate and plant point outside them. |
| R1 | H3: G-TC3's plant value is taken from the wrong box and is the wrong quantity | should | Section 4, G-TC3: the plant is now the image run with the charge turned, landing at 2.1150e-5 on L = 12 from R3's two seen q12a reads; the cited number and its source are corrected in section 14. |
| R1 | H4: `cpt_travel` is not the map section 6 uses, and no Lean statement covers the contact's half | should | Section 6 names the map "the reflection with every spin turned over" and says it is not DISC-08's CPT map and has no Lean counterpart. G-TC3's witness line is none, with R1's wording; `cpt_travel` is context (section 0). |
| R1 | H5: the read drops the records the spine theorem compares; `sector_rank_words3` does not state what G-TC5 checks | should | Sections 0 and 3 and the M-SPINE-UNREAD and M-INSTRUMENT-NOT-THE-STATEMENT rows: W3 is a position weight blind to those records, and the theorem is context. G-TC5's witness line is none (two lines of algebra). |
| R1 | H6: G-TC6's bar rests on a per-amplitude bound no gate establishes, and its size on m is misstated | should | Section 6: the bar is derived from the margin it protects, `1e-11` per W3, with m within 1.8e-7 counting the denominator's error; no per-amplitude bound is assumed. G-TC7 adds forward checks against a closed form and a route through one walker. The second instrument runs G-TC2, G-TC4, G-TC5 and G-TC7 (section 12). |
| R1 | H7: the kernel's PAIR_B is not `interior_strata`'s pair of face middles, and the sheet does not fix the placement | should | Section 2 states the placement (after the shift of hop h in {2, 3, 7, 8, 12, 13}, at pos 3 and pos 4); section 12's sheet fixes it; `six_pulse_geometry` is the witness for the index list only. |
| R2 | H1: the read is not the object the spine names, and carries nothing a pair does not | must | R2's fix (b): sections 0 and 3 say the read is a position weight the flip leaves unchanged with the contact off, and `site_pairs_blind_triple_sees` is context; its claim and its witness line are dropped. The spine object read is `contact_phase`'s contact on a fully symmetric sector. |
| R2 | H2: one witness name does not resolve, and one theorem states another map | must | The name is written `CIRISHolon.LocalStateDraft.site_pairs_blind_triple_sees`, as context. G-TC3's witness line is none. The map is named "the reflection with every spin turned over" throughout. `cyclic_reversible`'s two hypotheses are listed and constructed. |
| R2 | H3: the task does not exist, and the serves claim reads a term this carrier does not hold | must | Header and `task:`: the task is proposed and not yet named, and the freeze waits on the research lead's word (line 3). The A9b and `triple_invisible` serves claim is struck; section 0 names A9b-2 as that read. |
| R2 | H4: the reserve leaves out points equal to the staked read | must | Section 9 and the reserve blocks of section 14 (as R1 H2). Section 8 says d32 off is seen through the identity. |
| R2 | H5: G-TC3's plant has the wrong quantity and box, and fails under the answer class MIRROR tests | must | G-TC3's plant is the image with the charge turned: a seen difference on L = 12, 2.1150e-5, whose size does not depend on any parity in the angle (R3's form of R2's fix, with a landing that is arithmetic before the freeze). |
| R2 | H6: the void case has no answer word | must | Sections 4 and 5 and both branches blocks: a failed plant is NOT-READ ("plant-failed"). |
| R2 | H7: CELL cannot fail without an instrument fault | should | Sections 1 and 5: CELL is a declared repeat that replays q32 at an unread charge. DISSOLVES is credited as a replay, not as a finding about d32; HOLDS convicts the identity or the instrument. |
| R2 | H8: one MIRROR edge comes from interpolation, and NONE's name claims more than it holds | should | Section 5: edges at -0.5 and +0.5, the middles of the cells -1, 0 and +1, also stated in r (1/3 and 3). NONE is renamed MIXED, "neither part dominant". |
| R2 | H9: G-TC5's plant breaks the start state, not the keeping | should | G-TC5's plant is now in the step: walker 1's offset on hop 0 off by one, landing at 5.7e-16 against +1 (R3). It is used in place of R2's link angle on walker 0. G-TC5 also reads the swap of walkers 1 and 2. |
| R2 | H10: the bar's premise, the order of the two instruments, the shared foot, four misfits | should | Section 6: the bar from the margin, with the forward checks in G-TC7. Section 12: the order is staked (the second instrument committed before any d32 row), and the sheet is named as the shared foot. Section 10 adds M-RESERVE-BREACHED, M-INSTRUMENT-NOT-THE-STATEMENT, M-BOUND-HYPOTHESIS-UNMET and M-LEGS-SHARE-A-FOOT. |
| R2 | H11: seen numbers that bear on gates are missing, and the lead's run is not banked | should | Section 8 lists `out_bind_L12_B.txt` beside the gates on L = 12, the L = 16 eight-beat and L = 20 tables, and the record searched. The lead's L = 4 and L = 8 numbers are marked as banked in no file, and no number of this stake rests on them; this mend does not hold that run, so it cannot bank it. The "not seen by anyone" sentence is gone. |
| R2 | H12: line 3, "one reader, kept across the beat", "the walk's own mirror" | should | Line 3 carries no status word. Section 3 says "one read, once, after the beat". The map is "the reflection with every spin turned over". |
| R3 | H1: both lines are fixed by the record through the stake's own identity | must | As R1 H1: declared repeats, with the record's bracket as their forecast. R3's fix, the images with total spin -1/2 along n, is not taken because the record brackets them too (the paragraph above this table). |
| R3 | H2: no reserve, and the staked read is open at other points | must | Eight reserve blocks and three points blocks in section 14, each reserve with its known_inside: d32 at every box, beat, angle and charge but the staked runs; q32 at every theta q > 0 but the seen one; the 2 pi images; every negative angle in either sector; the other diagonals. |
| R3 | H3: G-TC6's bar and the lines' margins rest on gates that bound no error | must | Section 6: eps = `1e-11` per W3 from the margin, m within 1.8e-7 and CELL within 1e-11; the two margin_reasons say the same. G-TC2's round trip is named a self-consistency read, with no bar resting on it. |
| R3 | H4: G-TC3's plant lands at a value the draft does not give, and the value depends on the physics MIRROR asks | should | G-TC3's plant: the image with the charge turned, landing at 5.554261e-5 - 3.439304e-5 = 2.1150e-5 on L = 12. |
| R3 | H5: the sheet must fix the relative state | should | Section 2 defines `phi(r0, r1; s)`, its norm, the start, the relative shift, W3, the spinors, the single exponential at a triple, PAIR_B's placement and the 17 digits, with R3's contrast at L = 8. Section 12's sheet fixes each. |
| R3 | H6: G-TC1's start and G-TC5's box are not named, and G-TC5's plant breaks no part of the step | should | G-TC1 starts from a seeded random state with every amplitude nonzero. G-TC5 reads the staked runs at L = 16, beat 1, with its plant in the step. |
| R3 | H7: G-TC1's and G-TC2's plants carry no landing values | should | G-TC1's plant lands at 4,884,213 of 5,971,968 bytes (5.95e-4); G-TC2's at 1.02e-3. |
| R3 | H8: the hop-by-hop host is named for reads `walkers.mjs` makes as committed | should | Header and section 4: every read goes through `walkers.mjs`. The hop-by-hop path makes the plants of G-TC1, G-TC2, G-TC4, G-TC5 and G-TC6 only, and G-TC1 ties it to `walkers.mjs`. |
| R3 | H9: G-TC4 compares printed digits | should | G-TC4 compares the 15-digit values two hosts read, within `1e-11`, with rows printed at 17 significant digits: tighter than R3's 5e-8, which the five-digit record alone would allow. |
| R3 | H10: a witness name does not resolve | should | `CIRISHolon.LocalStateDraft.site_pairs_blind_triple_sees`, now cited as context (R2 H2). |

## 16. Mend 2: every item of the reader and where it is fixed

The reader of mend 1 (`study/forward/kernel.c148.triple_cell/reviews/MEND1_READ.md`) gave two must-fix and three should-fix items and found each of the 29 fixes where section 15 says. Each item is checked against the text and the record: all five hold, and S1's suggested plant does not convict its own comparison (see its row). All five are fixed in the text and none stands. M1's fix in the text leaves one act owed, the research lead's word naming the task, and the freeze waits on it (line 3). The 29 holes of R1, R2 and R3 are checked again against this draft: one is open, R2 H3, which is M1's hole, and the others keep their fixes (the last two rows).

| reviewer | hole | must or should | fixed where, or stands and why |
|---|---|---|---|
| reader of mend 1 | M1: the freeze cannot be a status-only commit, since the task is not named and the text says so in four places | must | Holds: naming the task changes `task:`, the Campaign bullet and line 3, and none of them is a status line. No deliverable of campaign 148 (GANTT G5–G9) holds this read (`GANTT.md` checked again by this mend), and adding one is the research lead's alone (`PROCESS.md` section 7). Fixed in the text as far as a mender can: the stake block's `task:` and the Campaign bullet say the task is not named and that the lead's word is written into those two lines by a commit of its own before the freeze, which changes nothing else; line 3 states that order as a rule, so it stays true once the task is named and needs no change then; the freeze commit stays status-only (title mark, `status:`, `frozen at:`). Owed: the lead's word. No criterion changes. |
| reader of mend 1 | M2: "The second instrument runs G-TC2, G-TC4, G-TC5 and G-TC7 on itself" contradicts rule 2 | must | Holds: to be green on those gates the program would have to be handed their bars and G-TC4's values. Section 4's preamble and G-TC6: the program applies no gate and is given no bar and no value; it prints named rows at the points of G-TC2, G-TC4, G-TC5, G-TC7 and G-TC8, and after it is delivered and committed the harness applies those gates' bars and targets to its rows by the same comparison routines, whose plants convict them; G-TC7 says so for both its parts. Section 12: the sheet lists the points and rows, gives no value, no bar, no cell, no edge, no line and no expectation, and names no gate; the staked order ends with G-TC6, in which the harness applies the bars. Section 6's bar paragraph says the same. Criterion changed: what G-TC6 counts as caught. A second program whose rows fail G-TC2's, G-TC4's, G-TC5's, G-TC7's or G-TC8's bar now turns G-TC6 red, by the harness; draft 2 left those gates to the program. No bar moves. |
| reader of mend 1 | S1: no gate holds the staked start and the staked sector's free read together | should | Holds: `W3(d32, off) = W3(q32, off)` is the identity at theta = 0, on which MIRROR's numerator rests, and no gate compared it. New gate G-TC8 (section 4): (a) the d32 start against its definition, each walker's expectation of `sigma . n` -1 within `1e-13` and the norm 1 within `1e-11`; (b) W3 of the staked d32 off run against G-TC4's q32 off run within `1e-11`, and the alike pair's coincidence likewise. The reader's plant, the d32 start built along +n, does not convict (b): that start is q32's, so the two off runs are one run and (b) lands at 0; (a) lands at 2. The plant of record is the start built with every spin down along z: (a) lands at 0.422650 on each walker, (b) at 8.34128e-4 on W3 and 6.50744e-4 on the alike pair's coincidence, by mend 2's run off every staked point (section 8). Also section 6, sections 8, 9, 10 and 12, the plants line, a witness line, the gates' points block (`M2` = 0 for the planted start) and three numbers rows. Criterion changed: a new gate, G-TC8, whose red makes both lines NOT-READ. No line, cell, edge or region moves. |
| reader of mend 1 | S2: G-TC6 compares W3 rows only | should | Holds. G-TC6 now compares W3, the alike pair's coincidence and the expectations of G-TC5's two swaps, in d32 and q32, on and off, each within `1e-11` (section 6: no line reads the added rows). Criterion changed: what G-TC6 compares. |
| reader of mend 1 | S3: section 15's paragraph on the images with total spin -1/2 claims a range from an approximate premise | should | Holds: the premise was read to 1.4e-3 of the shift at one product and fails in principle where the singlet acts. The paragraph above section 15's table now calls the range mend 1's interpolation on an approximate premise and no bound, says the choice to keep d32 is the research lead's to revisit, and says that once frozen the stake is a replay of the q32 curve at an unread charge, whose value to the programme is the lead's to weigh (R1 and R3 called draft 1 REDRAFT for that reason, and R2 with it among its reasons). No criterion changes. |
| R2 | H3: the task does not exist | must | Open until the research lead names the task: the same hole as M1, mended in the text with it (counted once, under M1). The serves claim on A9b stays struck. |
| R1, R2, R3 | the other 28 holes of section 15 | 10 must, 18 should | None open. Each is checked against this draft. Three places this mend rewrote keep their fixes: R1 H6 (G-TC6's bar stays derived from the margin it protects; the second instrument's forward checks are applied by the harness), R2 H10 (the order stays staked, the second instrument committed before any d32 row), and R2 H12 (line 3 carries no status word; it states the freeze's order as a rule). R2 H11 stays as mend 1 left it: no number of this stake rests on the lead's unbanked run, and banking that run is the lead's, who holds it. |
