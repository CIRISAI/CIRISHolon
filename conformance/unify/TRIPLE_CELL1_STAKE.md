# TRIPLE-CELL-1: three walkers started at one cell, read in the mirror sector. DRAFT 1, not frozen

DRAFT 1, written 2026-12-21. Not frozen. No staked read has been made. Not reviewed. The freeze commit changes the title's FROZEN mark, `status:` and `frozen_at:` and nothing else.

- Campaign: 148, as a sixth deliverable (f) whose text is shown to the research lead in the same batch. It serves GANTT A9b ("the term at occupancy three and above that `triple_invisible` leaves open") and campaign 27 (the water observatory's open readouts).
- Kernel tier: `engine/kernel/kernel_walkers_simd.wasm`, 15,279 bytes, sha256 `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` (recorded in `conformance/unify/RCA_CAUSAL_RESULTS.md`), through a hop-by-hop host that keeps the stage order of `engine/kernel/walkers.mjs`.

## The stake block

```
task: campaign 148 (f), proposed; serves GANTT A9b and campaign 27
experiment: kernel.c148.triple_cell
status: DRAFT 1, not frozen, not reviewed
frozen_at: at freeze (the commit that carries the frozen text, committed alone)
rule.CELL.quantity: W3, the weight on x0 = x1 = x2 after 1 beat, contact on, sector d32, N = 3, L = 16
rule.CELL.answers: NOT-READ | DISSOLVES | HOLDS
rule.CELL.expected: DISSOLVES
rule.CELL.chance: missing: the research lead rules no chances on this lane
rule.MIRROR.quantity: m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)] after 1 beat at L = 16
rule.MIRROR.answers: NOT-READ | MIRROR | NONE | SAME
rule.MIRROR.expected: MIRROR
rule.MIRROR.chance: missing: the research lead rules no chances on this lane
runs: 2 (sector d32 with the contact on, and off), each made twice and compared byte for byte; the blind author's program makes the same two and sector q32's two
varied: the sector (d32 staked, q32 replayed as a gate), the contact (on, off)
rerun: node conformance/unify/triple_cell1/triple_cell.mjs --gates ; node conformance/unify/triple_cell1/triple_cell.mjs --read sector=d32,L=16,beats=1
cost: every run under one hour by estimate, none timed at its staked point (section 13); a run that passes one hour stops and the line is NOT-READ
```

## 0. What is on record, read first

The spine. `lean/CIRISHolon/LocalState.lean`, `site_pairs_blind_triple_sees`: under the global flip of `(+,+,+)` to `(-,-,-)` each pair's own record is the same ray up to a sign, and the triple's records are orthogonal. `lean/CIRISHolon/ContactDensity.lean`, `triple_invisible`: a three-body term can agree on every zero-, one- and two-body test and differ at triple occupancy. `lean/CIRISHolon/WalkCPT.lean`, `cpt_travel` and `cpt_read`: the walk's own CPT map keeps the travel and every read. `lean/CIRISHolon/RelationalEndToEnd.lean`, `six_pulse_geometry` and `cyclic_reversible` (hypothesis `Function.Injective T`). `lean/CIRISHolon/LocalStateWords.lean`, `sector_rank_words3`: the sizes of the typed cells.

This stake does not test what the spine proves. The spine proves that the triple under the global flip carries what no pair carries. The stake reads, on the kernel, the object that theorem names: the set of three under the global flip, never a lone pair. The hypothesis `Function.Injective T` marks the case the run looks at: the joint step returns (G-TC2), and the cell's coincidence weight is a view of it.

The record. `conformance/unify/reader_explore/triple-cell/REPORT.md` reads the sectors q32, w32, q12s and q12a and finds that no typed sector of three walkers holds together on the committed kernel. `conformance/unify/RCA_N_WALKER_CHECK.md` holds the walker kernel's bars.

## 1. The question

The explorer's four sectors all have total spin along the contact's axis at or above +1/2. Is the mirror sector, all three spins down along that axis, the same cell seen through the walk's own mirror: does it dissolve alike, and does the contact's small effect on the coincidence change sign there?

## 2. Carrier

Three labelled spin-1/2 walkers, relative coordinates (total momentum zero), even class, box side L = 16 half-cells, all three started at one site, spins quantised along `n = (1,1,1)/sqrt 3`. Sector d32: all three down along n. Sector q32: all three up (the explorer's, replayed as a gate). Contact angle theta = pi/24, schedule PAIR_B, charge q = -1/3; "off" is theta = 0 in the same box from the same state. Regime of every number: this carrier, 1 beat, a box the walk has not filled (the explorer's free value is the same on L = 16, 20 and 24).

## 3. The view, and the three relational rows

- One thing or the set: the set of three. `W3` is the weight on tuples with all three at one site. No pair's own read is staked; the alike pair's coincidence is printed beside it.
- Which reader: one reader, kept across the beat, reading once at its end. It keeps where the three are relative to each other and drops the spins with their record.
- The joint: measured. G-TC2 reverses the whole state; G-TC5 reads the swap of walkers 0 and 1, which the step keeps.

## 4. Gates, each with its planted fault

A red gate means no staked read is taken. Each plant acts on one term, names the gate it must turn red, and is nonzero in the sector the plant acts on. A plant that leaves its gate green fails, and a failed plant voids the campaign before any read.

- **G-TC0** digest: the kernel's sha256 equals the header's. EXACT. Plant: one byte of a scratch copy flipped; the host must refuse it.
- **G-TC1** the staked host against the committed host: N = 3, L = 12, even class, relative coordinates, 1 beat, contact on: largest component difference at most `1e-13`, norm error at most `1e-11`. Plant: the pulse taken before the hop it follows; the difference must pass `1e-13`.
- **G-TC2** the step returns: 2 beats out and 2 back at L = 12, sector q12a: largest component error at most `1e-13`. Plant: the pulse of hop 13 left out of the inverse; the error must pass `1e-13`.
- **G-TC3** the mirror identity, off the staked point: at L = 12, 1 beat, sector q12a with angle +theta against its flipped image (every spin turned over along n) with angle -theta: `W3` and the alike pair's coincidence differ by at most `1e-13`. Plant: the image run made with +theta; the difference in `W3` must pass `1e-13` (on paper it is of the size of the contact's shift, 8.540e-6 by the explorer's two numbers for that sector).
- **G-TC4** replay of a seen point: sector q32, L = 16, 1 beat: `W3` is `2.6313e-3` with the contact on and `2.3542e-3` off, to the 5 digits printed. Plant: PAIR_A in place of PAIR_B; on paper the "on" value becomes `2.2619e-3` (the explorer's table), which differs in the first 5 digits.
- **G-TC5** the sector is kept: after the beat the swap of walkers 0 and 1 has expectation +1 within `1e-11` in d32 and in q32. Plant: the alike pair started in the spin singlet; the expectation must be -1.
- **G-TC6** the second instrument: the blind author's program (section 12) and the staked host give `W3` in sectors d32 and q32, contact on and off, within `1.2e-12` (section 6). Plant: the staked host's q32 row made with PAIR_A against the second instrument's PAIR_B row; the difference must pass `1.2e-12` (on paper it is 3.694e-4, from G-TC4's two values).

## 5. The lines, their cells and their edges

NOT-READ comes first on both lines: a red gate (G-TC6 included), a digest that differs, a run stopped on cost, or a host that differs between the gates and the reads (both are run at one commit, which the results file names). Each edge is the middle of two neighbouring cells (geometric on CELL, arithmetic on MIRROR), and one region holds every possible read, so exactly one branch fires per line.

| line | read | cells (hypothesis: value) | regions |
|---|---|---|---|
| CELL | `W3(d32, on)` | the travel takes the cell apart: 2.3542e-3; the contact holds the cell: 1 | DISSOLVES `W3 < 0.0485`; HOLDS `W3 >= 0.0485` |
| MIRROR | `m` | the contact's shift is odd in the angle: -1 at first order, -0.786 and -0.690 by the two estimates of section 6; the contact is silent in this sector: 0; the shift is even in the angle: +1 | MIRROR `m < -0.345`; NONE `-0.345 <= m < 0.5`; SAME `m >= 0.5` |

Kills. HOLDS kills "no typed sector of three walkers holds together on this kernel". DISSOLVES kills "the mirror sector is the cell that binds". SAME kills "the contact's effect on the cell is an interference term, odd in the angle". MIRROR kills "the contact acts on the cell as a rate, even in the angle". NONE kills both and says the contact is silent in d32.

Line plants, each with its paper value. On CELL: every hop left out, the six pulses alone: the three stay at one site, `W3 = 1`, HOLDS. On MIRROR: the d32 runs made with angle -theta: by the identity of section 6 they are the q32 runs, `m = +1`, SAME.

## 6. The bars, each with its derivation

- The mirror identity. Let `P` send every site x to -x and let `Theta = i sigma_y K` turn every spin over. A hop is `sum over +,- of (1 +- sigma_a)/2 (x) T_a^(+-w)`; `Theta` exchanges the two projectors and `P` exchanges the two shifts, so the hop is unchanged. The contact is `exp[-i theta H]` with `H` the sum over coincident pairs of `P_singlet + q A (x) A`; `H` is unchanged by `P Theta` and `Theta` is antilinear, so the contact goes to `exp[+i theta H]`. The start state of d32 is the image of q32's, and coincidence weights are unchanged. So `W3(d32; theta) = W3(q32; -theta)`, exactly, at every beat. G-TC3 checks it on another sector and box.
- From it: the free values of the two sectors are equal (2.3542e-3, the explorer's), and the part of the contact's shift that is odd in theta changes sign. To first order `m = -1`.
- The even part, by arithmetic on three seen numbers (q32, L = 16, beat 1: on 2.6313e-3, off 2.3542e-3, on at six times the angle 4.9063e-3), two terms kept: odd part 2.4745e-4, even part 2.9650e-5, `m = -0.786`.
- A second estimate, from the explorer's q32 values at three charges (L = 16, beat 1: 2.6313e-3 at q = -1/3, 2.3542e-3 at q = 0, 2.0581e-3 at q = 2/3). In q32 the singlet projector acts on no pair, so the contact is `exp[-i theta q A (x) A]` and the angle -theta is the charge -q. A two-term form in q through those values gives the shift -1.9107e-4 at q = +1/3 and `m = -0.690`.
- CELL's edge is `sqrt(2.3542e-3 x 1) = 0.0485`. MIRROR's edges are the middle of -0.690 and 0, and of 0 and 1.
- Arithmetic bars `1e-13` and `1e-11` are the walker kernel's own (`conformance/unify/RCA_N_WALKER_CHECK.md`). No bar is taken from the staked reads.
- G-TC6's bar. With the state of unit norm, `W3` is the squared norm of the 8 amplitudes at the one tuple where all three coincide. Each instrument bounds its own error on an amplitude by `1e-13` (G-TC1's bar), so its error on `W3` is at most `2 x 1e-13 x sqrt(8) x sqrt(W3)`, and two instruments differ by at most twice that: at most `1.14e-12` with `W3 <= 1`, written `1.2e-12`. On `m` that is under `1e-8`, below the line's margin.

## 7. Forecast (it counts zero)

DISSOLVES with `W3` between 2.14e-3 and 2.16e-3; MIRROR with `m` between -0.79 and -0.69.

## 8. Seen when this was written

By the explorer (`conformance/unify/reader_explore/triple-cell/REPORT.md`), N = 3, relative coordinates, even class, PAIR_B, q = -1/3 unless said: hop by hop at L = 16, sector q32, on and off: 5.0000e-1, 1.2500e-1, 3.1250e-2 alike after sub-steps 1 to 3, then 8.7541e-3 against 7.8125e-3 and 2.2316e-3 against 1.9531e-3; beat 1 on L = 16, 20, 24: q32 2.6313e-3 on against 2.3542e-3 off, q12a and q12s 2.0857e-5 against 1.2317e-5, w32 2.8951e-3 against 2.3542e-3; beats 2 and 3 at L = 24 (its table); PAIR_A, STEP, q = 0, q = 2/3 and four per-pair tables at L = 16, beat 1 (its table); six and twenty-four times the angle: 4.9063e-3 and 6.1982e-4 (q32); the free references on L = 240.

By the lead (the session's brief): three exact walkers on L = 4, contact on: 0.9866, 0.9474, 0.8857, 0.8066, 0.7164, 0.6216 over beats 1 to 6, where the free beat is a rigid translation; on L = 8 the weight at beats 4 and 8 is 0.9878, 0.9521, where the free walk returns every 4 beats. Those boxes are ruled by exact recurrences.

By the author of this draft: no run of three walkers.

Not seen by anyone: any read in a sector with total spin along n below +1/2; any run at a negative angle.

## 9. The staked parameter point

N = 3, sector d32, L = 16, 1 beat, PAIR_B, theta = pi/24, q = -1/3, contact on and off. The explorer lists the sectors with total spin -1/2 and -3/2 along n among the points not looked at.

## 10. Lessons registered

| misfit | what this stake does about it |
|---|---|
| M-SPINE-UNREAD | Section 0: the read is on the triple under the global flip, the object `site_pairs_blind_triple_sees` names. |
| M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT | Section 3. |
| M-REGIME | Every number carries N, L, the beat, the sector, the schedule and q. |
| M-BAR-FROM-THE-READ | Section 6: the cells are a derivation and replayed gate values. |
| M-SORTS-NOT-SEPARATES | Each line has rows under different hypotheses that land in different regions (pre-review block). |
| M-PLANT-OBS, M-PLANT-SECTOR | Each gate and line has a plant with its paper value, in the sector it names. |
| M-CONTROL-CANNOT-FAIL | CELL repeats the explorer's finding in a sector it did not read; the line that carries a new derived number is MIRROR. |
| M-BARE-CHARGE | q is the contact's parameter; no physical charge is read. The singlet projector acts on no pair of a fully symmetric spin state. |
| M-HOMOG | All three start at one site; nothing is said of walkers started apart (the explorer lists that as not looked at). |
| M-VOLUME-SCALE | One box is staked; the explorer's beat-1 value is the same on three boxes, and G-TC4 replays one. |
| M-PARITY-PROTECT | The mirror uses the spatial reflection with the spin flip; G-TC3 is its control on another sector. |
| M-LOOP-BLIND, M-COND-PROBE | No closed path is read. The reader acts once, after the beat. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS | The header names the kernel's digest; the results file names the instrument's commit, at which the gates and the reads are both run; a digest proves which bytes ran and nothing about the read; CPU WebAssembly under Node; each run made twice. |
| M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM | "Off" is the control for every "on"; the label "interference term" is tested by the sign of `m`. |
| M-ONE-MODEL-DELTA | MIRROR sets three models side by side. |
| M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT | 15 digits printed; a run stopped on cost is NOT-READ. |

## 11. Not claimed

No bound state and no water molecule: the explorer's finding stands that no kernel read supports naming a three-walker cell water. No statement for walkers started apart, for N above 3, or for a box the walk has filled.

## 12. The second instrument, made by a blind author

A blind author, in a session started outside the repository, writes a second program from the sheet `conformance/unify/triple_cell1/SECOND_SPEC.md` alone, and that session logs what its harness loaded. The sheet is written after the freeze, from section 2 and from the walk's own definitions: the box and its class, the relative coordinates and the norm of the state, the fifteen hops with their axes and weights and which part of the spin moves which way, the contact and the hops it follows, the two start states, the contact on and off, the read `W3`, and the names and format of the output rows. It gives no value, no cell, no edge, no line and no expectation. The program shares nothing with the first instrument: not the kernel, not its host. It is delivered whole and committed unchanged. Gate G-TC6 compares the two instruments' rows; red, and both lines are NOT-READ.

## 13. Runs and cost

Two runs at L = 16 (262,144 tuples, 8 spin lanes), 2 workers, under `nice -n 19`. The explorer timed 68.5 s for two sectors and three beats, on and off, at L = 24 (2,985,984 tuples); these runs are smaller. Memory under 1 GiB.

## 14. The pre-review block

```prereview
[
 {"kind": "stake", "id": "CELL", "quantity": "W3 after 1 beat, contact on, sector d32, N = 3, L = 16",
  "margin": 1e-6, "margin_reason": "the read is one exact run; G-TC2 bounds its arithmetic error by 1e-13 on a component",
  "regions": [{"name": "DISSOLVES", "hi": 0.0484999}, {"name": "HOLDS", "lo": 0.0485}],
  "separates": [["the travel takes the cell apart", "the contact holds the cell"]],
  "table": [{"hypothesis": "the travel takes the cell apart", "label": "the free value", "reads": 0.0023542, "expect": "DISSOLVES"},
            {"hypothesis": "the travel takes the cell apart", "label": "the free value with the contact's shift by the two estimates", "reads": [0.0021364, 0.0021631], "expect": "DISSOLVES"},
            {"hypothesis": "the contact holds the cell", "label": "all weight at one site", "reads": 1, "expect": "HOLDS"}]},
 {"kind": "plant", "id": "P-CELL", "stake": "CELL", "lands": 1, "must": "HOLDS"},
 {"kind": "stake", "id": "MIRROR", "quantity": "m = [W3(d32, on) - W3(d32, off)] / [W3(q32, on) - W3(q32, off)]",
  "margin": 1e-6, "margin_reason": "a ratio of differences of exact runs; the denominator is 2.771e-4 and the arithmetic error on each term is under 1e-13",
  "regions": [{"name": "MIRROR", "hi": -0.3450001}, {"name": "NONE", "lo": -0.345, "hi": 0.4999999}, {"name": "SAME", "lo": 0.5}],
  "separates": [["the shift is odd in the angle", "the contact is silent in this sector"], ["the shift is odd in the angle", "the shift is even in the angle"]],
  "table": [{"hypothesis": "the shift is odd in the angle", "label": "first order to the lower of the two estimates", "reads": [-1, -0.690], "expect": "MIRROR"},
            {"hypothesis": "the contact is silent in this sector", "label": "no shift", "reads": 0, "expect": "NONE"},
            {"hypothesis": "the shift is even in the angle", "label": "the same shift", "reads": 1, "expect": "SAME"}]},
 {"kind": "plant", "id": "P-MIRROR", "stake": "MIRROR", "lands": 1, "must": "SAME"},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "cell": ["dissolves", "holds"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "DISSOLVES", "when": {"cell": ["dissolves"]}}, {"id": "HOLDS", "when": {"cell": ["holds"]}}]},
 {"kind": "branches", "first_match": true,
  "outcomes": {"gates": ["green", "red"], "mirror": ["mirror", "none", "same"]},
  "branches": [{"id": "NOT-READ", "when": {"gates": ["red"]}}, {"id": "MIRROR", "when": {"mirror": ["mirror"]}}, {"id": "NONE", "when": {"mirror": ["none"]}}, {"id": "SAME", "when": {"mirror": ["same"]}}]},
 {"kind": "numbers", "cited": [
   {"value": "474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583", "source": "conformance/unify/RCA_CAUSAL_RESULTS.md"},
   {"value": "1e-13", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "1e-11", "source": "conformance/unify/RCA_N_WALKER_CHECK.md"},
   {"value": "2.6313e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.3542e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "4.9063e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.2619e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "2.0857e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "1.2317e-5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "68.5", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "8.540e-6", "source": "derived: 2.0857e-5 - 1.2317e-5"},
   {"value": "0.0485", "source": "derived: sqrt(2.3542e-3)"},
   {"value": "-0.786", "source": "derived: (-a + b)/(a + b) with a + b = 2.7710e-4, 6 a + 36 b = 2.5521e-3"},
   {"value": "-0.690", "source": "derived: the two-term form in q through 2.6313e-3, 2.3542e-3 and 2.0581e-3, read at q = +1/3"},
   {"value": "2.0581e-3", "source": "conformance/unify/reader_explore/triple-cell/REPORT.md"},
   {"value": "-0.345", "source": "derived: -0.690 / 2"},
   {"value": "1.2e-12", "source": "derived: 4 x 1e-13 x sqrt(8) = 1.14e-12"},
   {"value": "3.694e-4", "source": "derived: 2.6313e-3 - 2.2619e-3"}
 ]},
 {"kind": "new_files", "paths": ["conformance/unify/triple_cell1/triple_cell.mjs", "conformance/unify/triple_cell1/SECOND_SPEC.md"]}
]
```

misfits: M-SPINE-UNREAD, M-LONE-READ-FOR-A-JOINT, M-JOINT-NOT-MEASURED, M-READER-LEFT-OUT, M-REGIME, M-BAR-FROM-THE-READ, M-SORTS-NOT-SEPARATES, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BARE-CHARGE, M-HOMOG, M-VOLUME-SCALE, M-PARITY-PROTECT, M-LOOP-BLIND, M-COND-PROBE, M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH, M-DEVICE-CLASS, M-CAUSE-WITHOUT-ITS-CONTROL, M-LABEL-WITHOUT-MECHANISM, M-ONE-MODEL-DELTA, M-FORMAT-FLOOR, M-IDLE-CALIBRATED-TIMEOUT (section 10 gives each its row)

plants: G-TC0's flipped byte; G-TC1's pulse before its hop; G-TC2's missing pulse; G-TC3's image at the same angle; G-TC4's PAIR_A; G-TC5's singlet pair; G-TC6's PAIR_A row; CELL's missing hops; MIRROR's opposite angle. Each acts on one term and is nonzero in the sector the plant acts on; a plant that leaves its gate green or lands outside its region fails, and the campaign stops before any read.

The theorems named here are used with their hypotheses stated: `site_pairs_blind_triple_sees` is a statement at pi/12 on one fine site, a construction on records and not a run of this kernel; `cyclic_reversible` needs `Function.Injective T`, which the joint step meets by construction.

witness: `CIRISHolon.LocalState.site_pairs_blind_triple_sees` (the lines: the triple under the global flip)
witness: `CIRISHolon.WalkCPT.cpt_travel` (G-TC3: the walk's own mirror keeps the travel)
witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry` (G-TC1, G-TC4: the six pulses of PAIR_B)
witness: `CIRISHolon.RelationalEndToEnd.cyclic_reversible` (G-TC2: the joint step returns)
witness: `CIRISHolon.ContactDensity.triple_invisible` (section 0: what pair tests leave open at three)
witness: `CIRISHolon.LocalStateWords.sector_rank_words3` (G-TC5: the sectors of the cell)
witness: none (G-TC0: a digest)
witness: none (G-TC6: two programs from one sheet agree; the agreement of two instruments has no Lean counterpart)
