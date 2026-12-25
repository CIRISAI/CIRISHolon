# Brief: the allocator's price for each composite

Build mode. Queue item 5 of `BUILD_MODE.md` §10 (was campaign 151). This file is the capability's basis, its exact
build and its tests. It is edited in place as the build learns. Nothing of it is built when it is first written.
The scratch programs and logs its numbers come from are in `engine/kernel/s5q_runs/scratch/` (its `README.md`
lists them); every scratch number below is from the flow module `kernel_s5f.wasm` driven by a host that forms
`q_alloc` as §4 states it.

## 1. What it does

Each composite the allocator can refine (an element, or a molecule in none) carries a price the kernel computes
from the composite's own state: the kinetic energy of its molecules' translation that its coarse carriage does not
carry, in whole units of 2^−20 kJ/mol. `q_alloc` puts that price where `m_alloc` has `read = 1`, runs the same
order (`Bits`: price a mark, then distance, then index) under a budget of marks, and writes the marks `m_alloc`
writes. A composite handed up moves as its carriage moves: as one object under rules 0 and 1, at rest on the ground
under rule 3. What the carriage drops is each member's motion about it; the price is the part of that motion that
moves molecules from where the fine run puts them.

- **The demo.** `worth5`: scene 1, twenty starts of one unframed run, the allocation renewed after every close.
  At the marks `read = 1` spends, the run under the price stays nearer the unframed run than the run under
  `read = 1` through frame 8 (0.16 ps). In scratch, on twenty other starts of the same run: nearer in 18 to 20 of
  20 starts at each of five pairs of a law and a budget, by 8% to 12% of the distance at the median, and
  `read = 1` needs 10 to 75 more marks to read the same.
- **Exports.** `q_alloc`; the readings `q_count`, `q_spent`, `q_heldmarks`, `q_over`, `q_read`, `q_energy`,
  `q_trans`, `q_take`, `q_digest`, `q_refusals`, `q_why`.
- **The price in the record's words.** `WORKBENCH_FSD.md` §9c: a holon de-allocates when it is not load-bearing,
  and "'load-bearing' is not a heuristic, it is the MEASURED closure defect". The energy a hand-up takes off the
  books is that defect for a composite carried as one object: the hand-over's ledger row is its sum (§2).
- **Its reach.** The price orders the first frames. At 16 frames it is nearer in 13 to 19 of 20 scratch starts, at
  32 the two orders read the same (0.97 to 1.03). M5b's horizon, the first frame at which a framed run is as far
  from the unframed as the unframed is from its own start, lies past the frames at which an order is read.

Not in this capability: the rule for 26 levels (§3 item 14); the page, which calls none of it; scene 6, on which
`m_use_alloc` is not offered; a window the fold has placed, on which no script calls `q_alloc`; rule 2; a scene
with a lasting contrast between its parts (scratch's cooled half was back at 0.94 of the other half's kinetic
energy a molecule 64 frames on, `e6_contrast.log`); the locality run RESPONSE-2 (`RESPONSE1_PREREG.md` §7),
which stays not run; any change to an earlier module, pin or text.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| The allocator takes a price in the count's place. `Bits` puts a before b iff `read_a·work_b > read_b·work_a`, then distance, then index | "A measured price per tile (what the frame loses, in held-out description length, when the tile is coarse) replaces the count without changing this interface"; the staked reading: "at equal work the second must do better on what the frame reads, or the rule is killed there" | `engine/crates/holon-draw/src/alloc.rs`; `engine/SCAFFOLD.md` §4, §5 |
| `read = 1` is the crude count and a table swap away | §15.4 item 6; §15.5: "the held-out description length per composite is not built", and S5b does not claim "that `read = 1` is the right price" | `engine/SCAFFOLD.md` |
| The kernel's allocator and its marks: `m_alloc`, CAND5 rows of 48 bytes, ORDER5, `afine`, and a refresh that reads the marks in mode 2 | M8: `m_alloc(1, 216)` took 67 composites; one framed frame, 72 transitions, 0 refusals | `SPEC_S5.md` §10 item 4, Amendment 13 item 10; `S5B_RESULTS.md` |
| The record's criterion for carrying a composite coarse is a measured one | "a row whose defect reads ~0 is autonomous by measurement ... one layer, one defect number, the grain law saying when coarse is free"; the render's holon scores a pair's one-step change of bond energy, as a fraction of the well depth, against `CLOSURE_DEFECT_MAX = 1e-2` with `DWELL_K = 3`; "the measured closure defect is the criterion", saving 76.4%, 64.1%, 16.8% of the pairs at spacings of 10, 6, 3 bohr | `conformance/water_observatory/WORKBENCH_FSD.md` §9c; `engine/crates/holon-render/src/holon.rs`; `ACUITY_B_RESULTS.md` |
| What a hand-up drops is on the ledger. COARSEN banks each site's velocity about the element's centre in RELV5 and books the kinetic change; REFINE returns the bank | scratch, rule 0, 10 hand-over rows: the booked energy is the sum of `ke` over the composites that changed state to 5.27e-12 kJ/mol (its bound 9.68e-10); `ke = kt + kr` to 2.84e-14 over 626 candidates; `kt/ke` 0.035 to 0.756, median 0.378 | `src_s5/99_water5.wat` `$m_refresh`; `e11_ledger.log` |
| Two carriages. Rule 1: each element one object. Rule 3: the coarse set at rest on the ground, "No coarse site's velocity or place is written"; with a guard a molecule in no element is handed up as a composite of one | M5's ratio at 16 frames: 0.4499 and 0.4718 under rule 1, the frame at its two positions; 0.5444 and 0.4417 under rule 3 on the slab | `SPEC_S5.md` Amendments 18 and 21; `S5R_RESULTS.md`; `S5M_RESULTS.md` |
| One coarse composite's loss is first its own and then every molecule's | scratch, rule 1, 161 composites each alone not taken: rank correlation of `ke` with its own molecules' loss 0.92, 0.87, 0.78, 0.70, 0.61, 0.60 at frames 1, 2, 4, 8, 16, 32; the other molecules' loss over its own 0.004, 0.042, 0.27, 1.0, 3.5, 17.7; the whole loss goes as g^1.71 at frame 1 and g^0.44 at frame 32 | `e2b_rule1.log`, `e2b_rule3.log` |
| An error budget over a horizon is geometric in the growth a step | `horizonBudget ε K n = ε·Σ_{i<n} K^i` (`horizonBudget_eq_geom`), and `n·ε` only for `K ≤ 1`; scratch: a difference of 1.0e-10 Å grows by K = 1.27 to 1.38 a frame and reaches 1 Å at frames 104 to 124 | `lean/CIRISHolon/Budget.lean`; `e7_growth.log` |
| The two derived shapes of an element's error give no order at level 1 | `W(b) = 1 − max(0, b−2)²/b²` is 1 for b ≤ 2; the floor `1/√(½·f·N_cell)`, f ≈ 0.13, is at or above 1 for N_cell ≤ 15; elements hold 2 to 10 molecules | `conformance/mesh/LG_RESULTS.md`; `conformance/water_observatory/FLUID_ELEMENT_RESPONSE.md` §3 |
| The selection rule's held-out description length, `(N/2)·log₂(RSS_without/RSS_with)` | scratch: a price in that log form orders as the linear form of the same motion (frame 8: 0.907 against 0.915 of `read = 1`'s distance, 20 of 20 starts each; frame 16: 0.968 against 0.972) | `OBJECT.md`; `e4_r1_216_forms.log` |
| The reading: `fu(H) = sqrt(Σ_S abs(o_F(m, H) − o_U(m, H))² / f64(abs(S)))`, R5 not reduced, and `uu(H)` | S5b: `fu(16)/uu(16)` 0.479750 over the 18 molecules inside the frame; the first frame at 1.0: 391 and 56 under rule 1, 180 and 58 under rule 3 on the slab | `SPEC_S5.md` Amendment 13 item 8; the three results files |
| Nothing here is called new | `PRIOR_ART.md` has no row for a price a composite; its entry on adaptive resolution (Praprotnik, Delle Site and Kremer 2005; Potestio et al. 2013; Heyden and Truhlar 2008 unread) is where the search starts | `PRIOR_ART.md` |

**The constants.**

| constant | value | from |
|---|---|---|
| the price's unit | 2^−20 kJ/mol | a power of two, so `kt·2^20` is exact and the floor is the one rounding. No two candidates tied in price a mark in the protocol's 3,840 scratch calls. On 100 states of the unframed run under rule 3 a unit of 2^−10 ties in 20 calls, a unit of 2^−15 in none, and a unit of 1 kJ/mol reads 0 for 718 prices (`e13_unit.log`). The least price read is 219 units |
| the cap | 2^40 units, 1,048,576 kJ/mol | above every energy a scene holds (largest read in scratch 76,521,106 units, 73.0 kJ/mol); `read·work ≤ 2^40·4,320 < 2^53`, exact in an i64 and in a double |
| the guard under rule 3 | 1.0e-6 Å | any guard above 0.0 turns on the hand-up of a molecule in no element; this one's box holds no site (0 held in 1,920 scratch calls) |
| `ACCEL` | 100.0 | `$m_ekin`'s (`SPEC_S5.md` §3) |
| budgets | rule 1: 288, 360; rule 3: 144, 216, 288 | multiples of 72 as M8's. Rule 1 keeps every molecule in no element fine: 4 to 95 of the 144 in frames 810 to 1,602 of the unframed run (`e12_long.log`), up to 285 marks |
| starts | `w_i = 810 + 40·i`, i = 0 to 19 | past the frames scratch read (10 to 802), so the build's run is a first read; 40 apart, more than an arm's 32 frames |
| reads | frames 1, 2, 4, 8, 16, 32; the bar at 8 | the arithmetic below |
| the bar's count | 15 of 20 | a fair coin gives 15 or more of 20 with probability 21,700/2^20 = 0.0207 |

**The arithmetic that sizes it.**

- *Where an order can be read.* Under `read = 1` at 216 marks and rule 3 the framed run stands 0.080 Å from the
  unframed after one frame, and the unframed has moved 0.129 Å from its start. The ratio of the two at frames 1,
  2, 4, 8, 16, 32 is 0.62, 0.64, 0.68, 0.77, 0.90, 1.00 (`e10_rule3.log`). The growth of 1.27 to 1.38 a frame
  carries the first frame's difference to the size of the motion itself near frame 10. At frame 16 the framed
  run stands at nine tenths of the unframed run's own displacement and at 32 at all of it, so the bar stands at
  frame 8.
- *Why the translation.* By König's theorem `ke`, the energy a hand-up books, is `kt + kr`: the members' centres
  moving about the carriage, and each member turning about its own centre. The reading is where the oxygens
  are. An oxygen sits 0.066 Å from its molecule's centre of mass, so a molecule's turning moves it 0.13 Å at
  most, and `kr` is 62% of `ke` at the median. Scratch at frame 8, the price as `kt` against the price as `ke`
  (median of the distance over `read = 1`'s, starts below 1 of 20): rule 1 at 288 and 360 marks 0.905 [18] and
  0.879 [19] against 0.918 [18] and 0.874 [17]; rule 3 at 144, 216, 288 marks 0.920 [19], 0.888 [20], 0.885 [20]
  against 0.931 [19], 0.901 [20], 0.888 [19]. At frame 1:
  0.868, 0.826, 0.896, 0.852, 0.796 against 0.914, 0.868, 0.928, 0.888, 0.869. `kt` reads lower at four of the
  five pairs at frame 8 and at all five at frame 1, with no fewer starts below 1 at any.
- *The worth in marks.* `worth(B) = 72·(d_O(B) − d_P(B))/(d_O(B) − d_O(B + 72))` on the medians at frame 8: the
  marks `read = 1` needs above B to read what the price reads at B, by the straight line between `read = 1`'s two
  budgets. Scratch: 27.2 and 10.2 marks (rule 1 at 288, 360); 75.3, 62.3, 38.2 (rule 3 at 144, 216, 288). The
  price spent −0.6 and 1.7, and 3.8, 8.2, 8.9 marks a call more than `read = 1` did.
- *What is not the price.* Distance alone, at the same marks, reads 0.974 to 1.036 of `read = 1`'s distance at
  frame 8 (3 to 11 of 20 starts below). A measured displacement over the last frame about the carriage, in the
  banked velocity's place, reads no better (`e5_r1_216_a.log`, rule 1 at 216 marks: 0.927 against 0.915, 20 of
  20 starts each) and needs every site's place at the last close kept. An allocation renewed every fourth close
  reads 0.949 [14] at frame 8 and one made once 0.986 [10], against 0.920 [19] renewed at every close (the whole
  energy as the price, rule 1 at 216 marks: `e4_r1_216_every4.log`, `e4_r1_216_once.log`,
  `e4_r1_216_forms.log`).
- *Memory.* 1,440 molecules is the flow module's size: 1,440 rows of 64 bytes and 1,440 i32 of order, in pages
  1180 and 1181. Page 1179, between the flow's end and them, is the bench module's (`briefs/BENCH.md`), so one
  module can hold the flow's three siblings with no address moved.

## 3. Choices made here

Each is the research lead's to overrule.

1. **The price is `kt`, the translation's part, and `ke` is carried beside it.** `ke` is what the ledger books
   and Q3 holds it to the row; `kt` is the better order on the record's reading at four of the five pairs at
   frame 8 and at all five at frame 1 (§2). The price as `ke` is one word's change in B4.
2. **The lead session's four candidates, as the record and scratch leave them.** The boundary fraction and the
   equilibrium floor give no order among elements of 2 to 10 molecules (§2). The element law's horizon is one
   number for the level: it bounds the frames the price is read at and prices no composite. The description
   length's log form orders as the linear form does. The price is the fourth candidate's quantity in the unit the
   ledger already has.
3. **Equal marks, not an equal budget.** The lead session's direction compares at the same budget. `read = 1`
   passes over what does not fit and leaves 8 to 10 marks of 288 unspent; the price leaves 1. The price's arm is
   given the marks `read = 1` spends on the same state. At the same budget in place of that, scratch reads 0.888
   [19] where it reads 0.905 [18] (rule 1, 288).
4. **`Ring` takes no price.** The lead session's direction runs both of the allocator's orders on the price.
   `Ring` orders by distance and stops at the first candidate that does not fit, so a price has no place in it:
   `q_alloc` is `Bits` under two selectors, and `m_alloc(0, ·)` stays the record's `Ring`.
5. **The bar at frame 8, and M5's frame 16 read beside it** with the same count (§6). M5b's form, the first
   frame at a ratio of 1.0, is not a bar: it lies past the frames at which an order is read.
6. **The reading over every molecule.** Mode 2 has no box; the frame is what the allocator takes.
7. **Rules 0, 1 and 3; rule 2 refused.** Under rule 2 the coarse set is one object whose velocity is a sum over
   every coarse composite, so no composite's own state gives what its carriage drops.
8. **What the law keeps fine is charged first.** Under rules 0 and 1 a molecule in no element has no hand-up. It
   is taken before any candidate with a price, and a budget under those marks is met as far as the law allows:
   `q_over` reads the excess. The call is not refused, so no script has a dead end.
9. **The allocation is renewed after every close** in the demonstration. A banked velocity is a frame or two of
   memory (§2), and a mark renewed after every close keeps every composite whole at the next refresh: 0 refusals
   in every scratch arm. Under rules 1 and 3 the hand-over stands after the next step's travel, so the state
   priced is one step of 2.5 fs before it; under rule 0 it is the hand-over's own state, and Q3 runs there.
10. **Selector 0 is `m_alloc`'s `Bits` in the same module**, so the comparison's other arm is the record's
    allocator to the bit (Q6).
11. **An arm starts from a copy of the unframed instance's memory.** The module's state is its memory: the three
    mutable globals of the flow are scratch no `m_*` or `q_*` function reads. The referee clones `Mirror`.
12. **The unit and the cap** (§2). A non-finite energy reads the cap and is kept fine first.
13. **The cost's bar is the worth.** A call's time over a frame's is held under `worth(B)/B`, the share of a
    frame's marks the price is worth. A frame's time is not one number a mark, so the bar is a first-order one.
14. **The rule for 26 levels is not in this build, and the record does not force its form.** Two things are
    fixed. König's sum is exact at every level: a composite of composites drops its children's translation about
    it, and each child's own dropped energy adds, so a price in energy needs no constant between levels. And from
    level 2 up the record's carrier is the flow, whole numbers of mass, energy and momentum on faces
    (`briefs/FLOW.md`), not velocities a molecule, so the price there is formed from the flow's own words; the boundary fraction and the
    floor begin to order composites there (b ≥ 3, N_cell ≥ 16). Which of the flow's words is the price is a
    first measurement of its own.

## 4. Build, precisely

**B1. The module.** `kernel_s5q.wasm` is `src_s5q/00_memory.wat`, the flow module's seven other fragments
unchanged (`src_s5/99_water5.wat`, `src_s5/9a_table5.wat`, `src_s5/9b_table5b.wat`, `src_s5w/9c_walk5.wat`,
`src_s5t/9d_clock5.wat`, `src_s5p/9e_phase5.wat`, `src_s5f/9f_flow5.wat`) and `src_s5q/9h_price5.wat`, built by
`build_s5q.sh` as `build_s5f.sh` builds the flow module. The memory fragment is the flow's with memory
`1182 1182` and, above the flow's pages and the page left to the bench:

| base | region | bytes |
|---|---|---|
| `$QW5` 0x49C0000 | the price's words (B2) | 4,096 |
| `$QROW5` 0x49C1000 | the candidates: up to 1,440 rows of 64 bytes (B3) | 92,160 |
| `$QORD5` 0x49D8000 | the order: up to 1,440 i32 | 5,760 |

ending at 0x49D9680; 1,182 pages end at 0x49E0000. Page 1179, 0x49B0000 to 0x49C0000, is in this module's
memory, named by no base of it, written by no function of it and all zeros. With no `q_*` call every other
export does on this module what it does on the flow's, to the bit. No `q_*` function writes a byte below
0x49C0000 but the `afine` word (offset 24) of MOL5's rows. `m_boot` and the inits do not touch the price's regions. The fragment follows
`WAT_STYLE.md`; it calls `$m_lowest`, `$m_member`, `$m_after`, `$m_centre`, `$m_image`, `$m_dot`, `$m_beyond`,
`$m_mol`, `$m_row`, `$m_nsites`, `$m_mass`, `$m_site` and `$m_fnv_on`, and no function of a later fragment.

**B2. The price's words**, at `$QW5`:

| offset | word |
|---|---|
| 0, 4 | `qrefusals`, `qwhy` i32, which nothing sets back |
| 8 | `qcalls` i64, the calls not refused |
| 16, 20 | `qn`, `qsel` i32: the candidates and the selector of the last call not refused |
| 24 | `qbudget` i64 |
| 32, 40, 48 | `qspent`, `qheld`, `qover` i64, marks |
| 56, 60 | `qtaken`, `qcap` i32 |

Every byte not named is 0.

**B3. A candidate's row**, 64 bytes at `$QROW5 + 64·i`, the candidates in the order of their lowest members:
`first` i32 at 0; `g` i32 at 4; `dist` f64 at 8; `work` i64 at 16; `read` i64 at 24; `take` i32 at 32; `held`
i32 at 36; `ke` f64 at 40; `kt` f64 at 48; `coarse` i32 at 56; 0 at 60. The first 36 bytes are `m_alloc`'s row.

**B4. The candidates.** For m ascending below `n5` with `$m_lowest(m)`: `$m_centre(m)` gives `cm`, `g` and the
composite's sites; `dist` is formed as `m_alloc` forms it: with `ref` the first site of m, `dx = $m_image((ref_x
+ cm_x) − fcx)`, `dy` likewise, `dz = (ref_z + cm_z) − fcz`, `dist = f64.sqrt($m_dot(d, d))`; `work` = the
sites; `coarse` = 1 iff MOL5's `coarse` of m is not 0; `held` = 1 iff `coarse = 0` and `grp` of m is under 0 and
not (`rule5 ≥ 2` and `guard5 > 0.0` and `$m_beyond(m, wide)`), `wide = fhalf + guard5` formed once a call; `ke`
and `kt` by B5; `read` = 1 under selector 0 and `units(kt)` under selector 1; `take` = 0.

**B5. The two energies** of the candidate whose lowest member is m. `ground` is `rule5 = 3`; `object` is `coarse
= 0` and not `ground`. The members are walked as COARSEN walks them (`$m_member`, `$m_after`), each member's
sites k ascending below its row's `nsites`, the masses its row's; `v` is a site's V5 and `b` its RELV5.

1. If `object`: `P = P + (mass[k]·v)` an axis and `mt = mt + mass[k]`, from 0.0, over the members' sites; `vc =
   P/mt` an axis. This is COARSEN's own arithmetic, so `vc` has the bits a hand-up at this state forms.
2. `ke = 0.0`, `kt = 0.0`. For each member: `q = (0.0, 0.0, 0.0)`, `mq = 0.0`; for each of its sites the
   velocity the carriage does not carry, an axis: `u = v − vc` if `object`; `u = v` if `coarse = 0` and
   `ground`; `u = b` if `coarse = 1` and not `ground`; `u = v + b` if `coarse = 1` and `ground`. Then
   `ke = ke + (((0.5·mass[k])·((u_x·u_x + u_y·u_y) + u_z·u_z)) / ACCEL)`, `q = q + (mass[k]·u)` an axis and
   `mq = mq + mass[k]`. After the member's sites: `U = q/mq` an axis and
   `kt = kt + (((0.5·mq)·((U_x·U_x + U_y·U_y) + U_z·U_z)) / ACCEL)`.
3. `units(e)`: `x = e·1048576.0`; if `x < 1099511627776.0` then `i64.trunc_f64_s(x)`, else 2^40 and `qcap + 1`.
   A NaN fails the comparison and reads the cap. `x` is never under 0.0, so the truncation is the floor.

**B6. The order.** `before(a, b)` for two candidates: if `held_a ≠ held_b`, a is before b iff `held_a = 1`; else
with `l = read_a·work_b` and `r = read_b·work_a` as i64 products, if `l ≠ r`, iff `l > r`; else if `dist_a ≠
dist_b` (`f64.ne`), iff `dist_a < dist_b`; else iff `a < b`. `QORD[i] ← i`; then for each place i ascending:
`best = i`; for j from i + 1 ascending, `best = j` if `before(QORD[j], QORD[best])`; places i and `best` change
hands. This is `m_alloc`'s selection with one clause before it.

**B7. The spend.** `left = budget`, `spent = 0`, `heldm = 0`, `taken = 0`. For each place i ascending, c =
`QORD[i]`: if `held_c = 1`, the candidate is taken and `heldm ← heldm + work_c`; else if `work_c ≤ left` (signed)
it is taken; else `take_c ← 0`. A candidate taken: `take_c ← 1`, `spent ← spent + work_c`, `left ← left − work_c`,
`taken ← taken + 1`. Nothing stops the pass, and `left` goes under 0 when the held are over the budget. Then for
every candidate, every member's `afine ← take`. Then the words: `qcalls ← qcalls + 1`, `qn`, `qsel`, `qbudget`,
`qspent ← spent`, `qheld ← heldm`, `qover ← heldm − budget` if that is above 0 and else 0, `qtaken ← taken`, `qcap`
(counted from 0 a call). The result is `taken`.

**B8. `q_alloc(sel: i32, budget: i64) → i32`.** Refused, by the first that applies: code 1 unless `sel` is 0 or
1; code 2 unless `budget ≥ 0`; code 3 unless `n5 > 0`; code 4 if `framed5 ≠ 0` and `mode5 = 1` (a window frames
the scene and its refresh reads no mark); code 5 if `rule5 = 2`. A refusal returns −1, adds 1 to `qrefusals`,
stores the code in `qwhy` and changes nothing else. Otherwise B4 to B7.

**B9. The readings.** `q_count → i32` (`qn`); `q_spent`, `q_heldmarks`, `q_over` `→ i64`; `q_read(i) → i64`,
`q_energy(i) → f64` (`ke`), `q_trans(i) → f64` (`kt`), `q_take(i) → i32`: 0 or 0.0 outside `0 ≤ i < qn`, no
refusal; `q_refusals`, `q_why` `→ i32`; `q_digest → i64`: FNV-1a 64 from the offset basis over bytes 8 to 63 of
the words, then the `qn` rows, then the `qn` entries of the order.

**B10. The scripts.** Each runs on a module instantiated for it; `fnv1` is `pins5.json`'s. START(w): `m_boot`;
`m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; w times `m_frame(1)` and `m_drain`. FOCUS:
`m_set_focus(0.5·side5, 0.5·side5, cz)`, `cz` the `n5` site-0 z of R5 summed from 0.0 ascending and divided by
`f64(n5)`, read at that moment. LAW(r): `m_set_rule(r)`, and for r = 3 `m_set_guard(1.0e-6)`.

- `price5`: START(12); FOCUS; for r = 0, 1, 3: LAW(r); for B = 72, 144, 216, 288, 360, 432: `q_alloc(0, B)`;
  `m_alloc(1, B)`; `q_alloc(1, B)`.
- `rows5`: `m_boot`; `m_init_b(5, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; three times `m_frame(1)` and `m_drain`;
  FOCUS; LAW(1); `q_alloc(1, 216)`; LAW(3); `q_alloc(1, 216)`; `m_use_alloc`; `m_frame(1)`; `m_drain`;
  `q_alloc(1, 216)`. Scene 5 holds the diatomic and the row of masses 14, 2, 3 (`SPEC_S5.md` Amendment 13 item
  9), so every read of `nsites` and of a mass has a run that tells it from another.
- `book5`: START(12); FOCUS; rule 0 as it stands; twelve times: `q_alloc(1, 216)`; before the first frame
  `m_use_alloc`; `m_frame(1)`; the ledger's rows read; `m_drain`.
- `ends5(r)`, r = 1, 3: START(12); FOCUS; LAW(r); `q_alloc(1, 432)`; `m_use_alloc`; sixteen times `m_frame(1)`,
  `m_drain`, `q_alloc(1, 432)`, beside START(12) run sixteen frames on. On a second instance START(12), FOCUS,
  LAW(r), `q_alloc(1, 0)`.
- `cap5`: START(12); FOCUS; LAW(1); `q_alloc(1, 216)`; with j the first candidate whose `g` is 2 or more, the
  host writes a NaN (bits 0x7FF8000000000000) over the x word of V5 at the first site of molecule `first_j`;
  `q_alloc(1, 216)`. On a second instance the same with 1.0e160 in the NaN's place. The referee writes the same
  word.
- `refuse`: `m_boot`; `q_alloc(1, 216)` (−1, why 3); `m_init(1, fnv1)`; `m_set_bath(0, 300.0, 0.5)`; twelve
  times `m_frame(1)` and `m_drain`; FOCUS; `q_alloc(2, 216)` (−1, 1); `q_alloc(−1, 216)` (−1, 1);
  `q_alloc(1, −1)` (−1, 2); `q_alloc(2, −1)` (−1, 1); `m_set_rule(2)`; `q_alloc(1, 216)` (−1, 5);
  `m_set_rule(1)`; `q_alloc(1, 216)` (its count); `m_set_frame(0.5·side5, 0.5·side5, cz, 6.0)`, `cz` FOCUS's;
  `q_alloc(1, 216)` (−1, 4). `q_refusals` reads 7.
- `worth5(r)`, r = 1, 3. The instance U runs START(810) and on: start i is U's state after `w_i = 810 + 40·i`
  frames, i = 0 to 19, and `o_U(m, h)` is site 0 of molecule m after frame `w_i + h`. Each arm runs on an
  instance whose memory is U's at start i, byte for byte, copied by the host: LAW(r); FOCUS; then
  - arm O(B): `q_alloc(0, B)`; `m_use_alloc`; 32 times `m_frame(1)`, `m_drain` and, but after the last,
    `q_alloc(0, B)`;
  - arm P(B): `q_alloc(0, B)`, `s = q_spent`, `q_alloc(1, s)`; `m_use_alloc`; 32 times `m_frame(1)`, `m_drain`
    and, but after the last, `q_alloc(0, B)`, `s = q_spent`, `q_alloc(1, s)` again.

  An arm makes 32 allocations a start, 640 in all.

  Arms for r = 1: O(288), O(360), O(432), P(288), P(360). For r = 3: O(144), O(216), O(288), O(360), P(144),
  P(216), P(288). The reading after frame h = 1, 2, 4, 8, 16, 32:
  `d(h) = sqrt(Σ_m abs(o_A(m, h) − o_U(m, h))² / f64(n5))`, the sum from 0.0 over m ascending, a term
  `(dx·dx + dy·dy) + dz·dz`, R5 not reduced: M5's `fu` over every molecule.
- `arms5`: `worth5`'s calls from two starts that scratch read, so that the arms' calls are tested bit for bit
  with no read of `worth5`'s starts: U as `worth5`'s, the starts after 10 and 50 frames, eight frames an arm,
  read after frames 1, 2, 4, 8; rule 1 with O(288) and P(288), rule 3 with O(216) and P(216).

**B11. The records** (`PINS5Q_SHAPE.md`). After each `q_alloc` call of every script but `worth5`: its return,
`q_why`, `q_refusals`, `q_digest`, `q_spent`, `q_heldmarks`, `q_over`, and an FNV-1a 64 of the `n5` `afine` bytes
as `alloc5` records them; after each `m_alloc` call its CAND5, ORDER5 and `afine` hashes as `alloc5` records
them; after each `m_frame` its return and `m_state_digest`. `book5`: at each call also the first ledger row
whose `dir` is 1, 2 or 4: `dir`, the quantity's bits, the count. `worth5`: for each arm and start a chain, FNV-1a
64 continued from the offset basis over the 8 little-endian bytes of each `q_alloc` return (as i64), each
`q_digest`, each `m_frame` return (as i64) and each `m_state_digest`, in call order; at each of the six reads
the chain, `d(h)`'s bits, `q_spent`, `q_heldmarks` and `q_over` of the last call, `m_transitions`, `m_work`'s
bits and `m_refusals`; and U's `m_state_digest` at every start and read. `arms5` is recorded as `worth5` is. The
scripts' records and `arms5`'s are `pins5q.json`; `worth5`'s are `pins5q_w.json`, which `pin5q --worth` writes, so
that §6's read is one run of the referee and one of the gate. The pins hold a record after every call of a
script, the readings above among them, and beside each arm's chain the sums Q11 reads.

**B12. The referee.** `Mirror` gains the price in `src/water5/price.rs`, written from this brief and held the
other way: the rows a vector of structures, the order a library sort on B6's comparison, the spend in `i128`.
`examples/pin5q.rs` writes `kernel/pins5q.json` and, with `--worth`, `kernel/pins5q_w.json`;
`tests/kernel5q_ref.rs` is Q0.

**B13. The cost's programs.** `step_time5q.mjs`: `worth5(3)`'s start 0 and arm P(216); 8 frames not timed; then
each `q_alloc(1, s)` and each `m_frame(1)` of 24 frames timed apart. `examples/step_time5q.rs`: the same calls on
the referee, under release. Five runs each in turn, each in a process of its own, with nothing else of the
session's running; the medians are read.

## 5. Done when

`gate5q.mjs`; Q0 is `cargo test --release -p holon-kernel-ref --test kernel5q_ref`. `gate5q.mjs --no-worth`
leaves `worth5` out of Q1 and does not read Q11: every run before §6's read, and the planted faults' runs,
use it.

| test | green iff |
|---|---|
| Q0 the referee | (a) every pin file from `pins5.json` to `pins5f.json`, written again by the changed referee, is byte-unchanged, and `pins5q.json` is what this layer computes; (b) for every candidate of every call of `price5`, `rows5` and `book5`, `abs(ke − (kt + kr)) ≤ (18·work + 16)·2^−52·ke`, `kr` the energy of each site's `u` about its member's `U`, formed in the test's own text (three sums of positive terms, at most 36 roundings a site between them at 2^−53 each, and 16 for a member's divisions); (c) B6's comparison is a total order on every call's rows (every pair one way, every triple transitive, in the test's whole numbers) and the library sort's sequence is the selection's |
| Q1 bits | the module equals the referee's pins after every call of every script of B10 |
| Q2 nothing moved | the six older modules and their fragments are the committed bytes (`pins5q.sha256`); `gate5f.mjs --no-cost` on `kernel_s5q.wasm` reads F1 to F12 green (its F13 is the flow module's regime, 1,179 pages and its own exports; this module's is Q10); across each `q_alloc` call of `price5`, `rows5` and `refuse` the memory below 0x49C0000 changes in no byte but MOL5's `afine` words, and across a refused call no byte of the memory changes but `qrefusals` and `qwhy`; after every script page 1179 (0x49B0000 to 0x49C0000) and every byte from 0x49D9680 to the memory's end are 0 |
| Q3 the energy is the hand-over's | `book5`: at each call with a hand-over row, the row's quantity is `Σ ke` over the candidates coarse and taken less `Σ ke` over those fine, not taken and not held, within `(14·n5 + 16)·2^−52·max(abs(ekin5), abs(ekin5 + epot5))`. In units of 2^−53: the hand-over's two kinetic sums and the gate's sum, at most `3·n5` terms each, one rounding a term in the sum and eight in all in a sum's products (`9·n5 + 24`); the momentum a carriage's rounded velocity leaves over, six a site of the largest composite (at most `18·n5`); the two sums with the potential and the rounding of `u` (6). Scratch: 5.27e-12 against 9.68e-10; an oxygen mass of 15.999 for 15.9994 reads 4.9e-3 |
| Q4 the order and the spend | at every call of `price5`, `rows5`, `book5`, `ends5` and `cap5`, from the module's `first`, `g`, `dist`, `work`, `read`, `held`, in the gate's whole numbers and a sort of its own: the order, every `take`, `qspent`, `qheld`, `qover`, `qtaken` and the return; every molecule's `afine` is its composite's `take` |
| Q5 the rows | at every call of the same scripts, formed again by the gate from MOL5, the header, R5, V5, RELV5 and the type rows: `first`, `g`, `work`, `coarse`, `held`; `ke` and `kt` in B5's order, equal by bits; `read` |
| Q6 the record's allocator | in `price5` each `q_alloc(0, B)` and the `m_alloc(1, B)` after it agree in `first`, `g`, `dist`'s bits, `work` and the order, `read` is 1, and where `qover = 0` in every `take` and every `afine`. Nothing is coarse in `price5`, so the held are the candidates of least work, which `Bits` on `read = 1` has first too |
| Q7 the two ends | `ends5(r)`: after each of the 16 frames `m_state_digest` is the unframed run's, `qtaken = qn` and `m_transitions` is 0; `q_alloc(1, 0)` takes the held and no other: `qspent = qheld = qover`, 0 under rule 3 |
| Q8 the cap | `cap5`, on both instances: every call returns; after the write candidate j's `read` is 2^40, `qcap` is 1, j stands first of the candidates not held, and every other candidate's row but `take` is what the first call wrote |
| Q9 the refusals | `refuse`: every return, `q_why` and `q_refusals` as B10 counts them, and `q_digest` unchanged by each refused call |
| Q10 regime | no imports; the validator's flags pass; memory `1182 1182`; every base B1's; every region pairwise disjoint and inside the memory; the exports are the flow's 128 and the twelve `q_*` of B8 and B9 |
| Q11 the worth | `worth5`, read once (§6): in every arm `m_refusals` is 0 and P's `q_spent ≤ s` at every call; O(432) under rule 1 reads `d(h) = 0.0` at every read; and at each of the five pairs (r, B): (a) at frame 8 at least 15 of the 20 starts have `d_P < d_O`; (b) on the medians over the starts at frame 8, `d_O(B + 72) < d_O(B)`, and `worth(B)` (§2) is above 0 and above the mean of `q_spent` over P(B)'s 640 calls of selector 1 less its mean over O(B)'s 640 calls |
| Q12 cost | the median wall time of a `q_alloc(1, s)` call over that of a frame is under `worth(216)/216` of Q11's rule 3: a price that costs more marks than it is worth is no gain |

**Planted faults** (`plants5q.mjs`; caught when any test is red; a plant nothing catches is a missing test): the
mass left out of `ke`'s term; `kt` formed with the first site's mass for `mq`; the carriage's velocity not taken
from a fine composite's under rule 1; the bank not read for a coarse composite; under rule 3 the bank left out of a
coarse composite's velocity; `ACCEL` left out; the unit taken as 2^−10 kJ/mol; the floor replaced by the nearest;
the cap's comparison removed; `Bits` taken with `<`; the price not divided by the work; the held clause dropped
from the order; the held not counted in `qspent`; the spend stopped at the first candidate that does not fit; the
mark written on the lowest member alone; `dist` without the reduction in x; three sites read for every molecule;
`mass[1]` read for site 2; rule 2 not refused; a refused call storing the selector; selector 1 reading 1 for every
candidate. Three more, so that each part of Q2 and Q12 has a fault that turns it red: an older module with one byte
changed; the price's words placed at 0x49B0000, in the page left to the bench; an idle loop in every call,
read with the cost.

## 6. First measurements

Scratch read the starts `10 + 40·i`. The build reads `810 + 40·i`: over those frames scratch ran the unframed
run alone, for its energy and its count of elements (`e12_long.log`), and no allocation. The price's form,
unit, budgets and bars do not change after the build's read.

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| starts of 20 with `d_P < d_O` at frame 8, at each pair | 18 and 19 (rule 1 at 288, 360); 19, 20, 20 (rule 3 at 144, 216, 288) on scratch's starts | 15 at every pair (Q11a) | the count is recorded as it fell and the pair is struck from Q11 in `S5Q_RESULTS.md`; `read = 1` stays the price of record for that law and budget, and the register's statement offers the price for the pairs that held. With no pair holding, the module ships with its bits certified and the statement records no gain on this scene. No other form of the price is tried on these starts: scratch's other forms read no better (§2) |
| `worth(B)` at frame 8, and the marks a call the price spent over `read = 1`'s | 27.2 and −0.6; 10.2 and 1.7; 75.3 and 3.8; 62.3 and 8.2; 38.2 and 8.9 | the first above 0 and above the second (Q11b) | as the row above |
| the same count at frame 16, M5's frame | 16 and 14; 19, 19, 13 | 15 | that pair's reach is recorded as 8 frames; no test is red |
| the same count at frame 32 | 10 and 9; 13, 12, 6 | none: the orders read the same there | reported |
| median `d_P/d_O` at frames 1, 2, 4, 8 | 0.80 to 0.90, 0.80 to 0.90, 0.81 to 0.92, 0.88 to 0.92 | none; Q11's count is the bar | reported |
| transitions in 32 frames over `read = 1`'s | 2.1 to 2.7 times (255 to 513 against 112 to 195) | none | reported |
| the energy the ledger books in 32 frames (`m_work`) over `read = 1`'s | 0.49 to 0.86 | none | reported |
| calls of rule 1 with `q_over > 0` | 0 of 1,280 | none: such a call takes the same composites under both selectors | reported |
| a `q_alloc` call's wall time over a frame's | under 0.01, from the counts: three walks of 432 sites and 6,000 comparisons for 110 candidates, against a frame's 8 steps over the pairs of 144 molecules | Q12's, 0.29 on scratch's worth | the three walks become one pass over MOL5's `next` and the selection a merge on the same order, and it is read again; a second miss is recorded as the price not paying for itself |
| the module's bytes | 1,500 to 3,000 over the flow's 117,268 | none | reported |

## 7. Tasks

1. Referee: `src/water5/price.rs` (the rows, the two energies, the units, the order, the spend, the marks, the
   readings, the digest); the scripts and `refuse` in Rust; `tests/kernel5q_ref.rs` (Q0 a to c);
   `examples/pin5q.rs`; `kernel/pins5q.json`; `PINS5Q_SHAPE.md`.
2. Kernel text, by hand: `src_s5q/00_memory.wat`; `src_s5q/9h_price5.wat`; `build_s5q.sh`; `kernel_s5q.wasm`.
3. `gate5q.mjs`: Q1 to Q10 with its own whole numbers and its own energies; bits equal after every call.
4. `plants5q.mjs`, run once: every plant red somewhere.
5. The first read of `worth5` (Q11): the counts, the worth and the reported numbers, written into §6 as a last
   column before anything else changes.
6. The cost: `step_time5q.mjs`, `examples/step_time5q.rs`; Q12 on a quiet machine.
7. Two runs of the gate; `S5Q_RESULTS.md`.
8. Ship in one batch: the register's statement (`standard/registry/kernel.water_price.json`), the CI block,
   `CAMPAIGNS.md`, `BUILD_MODE.md`, `SCAFFOLD.md` §15.5's line, and `PRIOR_ART.md`'s row after its search; the
   checks before a merge; a pull request to main on the research lead's word.
