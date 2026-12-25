# Brief 6: the totals and the draw

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it
works, we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in
place as the build learns. Nothing of it is built when it is first written. It is item 4 of `BUILD_MODE.md` §10:
"The totals and the draw: a composite carried without its members, and molecules drawn for it when the window
arrives (was campaign 149)."

## 1. What it does

The fold (S5w) keeps every molecule of a stack that left the window changed: a bank of 256 records of 10,288 bytes.
Here such a stack is carried as five whole numbers under its address: its count, its three momenta and its kinetic
energy, in a table of 49,152 records of 80 bytes. When the window comes back the stack's molecules are drawn: their
places by bits from the record's column, with a fixed rule where the count differs from the column's, and their
velocities from a counter-based integer generator keyed by a seed, the address and the visit, moved and scaled so
that the drawn stack's count, momenta and kinetic energy are the five numbers again, exactly. A stack that leaves
as it was drawn keeps its record and its visit, so a second return gives the same bits. The counts of levels 2 to
27 close as the fold's do, the momenta and the kinetic energy of those levels close in whole numbers beside them,
and no placement changes the cube's five totals by one unit. A stack's kinetic energy can also be set from the
temperature of its composite in the coarse clock, so the kernel itself hands a composite's heat down to the
window's molecules.

- **The demo.** `back`: a look of 24 frames, a move 9,000 stacks away, the move back. About eight stacks leave
  as five numbers each in place of 16 molecules each, and return as molecules whose sums are those numbers. `set`: 81
  stacks given counts from 4 under to 4 over their columns' and their own momenta and energies, each drawn to its
  numbers. `heat`: nine slabs of the clock painted from 250 K to 350 K; the window placed on them reads those nine
  temperatures in its molecules. `idem`: three returns of an untouched window, one set of bits.
- **Exports.** `d_begin`, `d_place`, `d_set`, `d_heat`, `d_forget`, `d_sweep`, `d_cap`; the readings `d_n`, `d_rec`,
  `d_gen`, `d_col`, `d_draw`, `d_ext`, `d_tot`, `d_digest`, `d_refusals`, `d_why`, `d_base`.
- **The module.** `kernel_s5h.wasm`: the flow module's seven fragments unchanged, a memory fragment of 1,343 pages
  and one new hand-written fragment, `src_s5h/9g_hand5.wat`.

Not in this capability. *Potential energy*: a stack's potential energy is mostly with molecules outside it, so it
is no total of the stack; a returned stack holds the record's structure. *The stack's centre and the momentum
through its faces*, which campaign 149's list names: a drawn stack's centre is its column's in the record, moved
only by the count rule, and a stack that is not in the window is not stepped, so nothing crosses its faces (the
faces' momenta are the flow's, brief 4). *Where in the stack its heat sits*: one kinetic total a stack (§3 item 7 reads
what that costs). *The phase's structure*: the record is one liquid film, and a stack set to 250 K is that film
with slower molecules. *A stack in the window*: `d_set` and `d_heat` refuse it. *The road back*: the clock does
not read the window, and a kept stack's total does not follow the clock while the stack is away. *The page*:
which stacks it heats and when it sweeps are brief 5's to take up.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| The fold: the window on a cube of `3^26 × 3^26` stacks in `3^25` layers, the record of 81 columns, the bank of 256, the placement, the counts of 26 levels | built and read | `SPEC_S5.md` Amendment 26; `S5W_RESULTS.md`; `src_s5w/9c_walk5.wat` |
| Rule 3, the ground: a coarse molecule's full velocity is `V5 + RELV5`; no `R5` or `V5` of a coarse site is written | built and read | `SPEC_S5.md` §5, Amendments 18 and 21; `SCAFFOLD.md` §15.7 |
| The scene certificate: the section law `v (gen c s) = c` exact; the match a transport cost on the joint the consumer reads, against a reference sample frozen first; the verdict's order envelope, floor, match | proved: `aggregates`, `cost_triangle`, `stacked_le`, `verdict_certified_iff`, `outside_envelope_refused` | `OBJECT.md`, "The scene certificate"; `lean/CIRISHolon/SceneCert.lean` |
| The floor's shape at equilibrium | `1/√(½·f·N_cell)`; with 6 degrees of freedom a rigid molecule and the 34.3 fine molecules of read 4 it is 0.0986, 29.6 K at 300 K for one instant | `conformance/water_observatory/FLUID_ELEMENT_RESPONSE.md` §3 |
| M4's bands for framed water | mean temperature within 8 K of 300; first O–O peak in [2.6, 2.95) Å; 1.2 to 2.2 bonds donated | `gate5.mjs` |
| The clock: a leaf's temperature, the leaf of an address | `c_temp(L, j)`; levels `f`, then `f + p` to 26 | `briefs/CLOCK.md` B3 and B10; `src_s5t/9d_clock5.wat` |
| Campaign 149's question and its end | "Ends it: a hand-down whose closure defect stays above the stated floor at every ensemble tried, in which case a mesh level holds its members" | `CAMPAIGNS.md` |
| The fold's cost | a framed step 0.78 to 0.97 ms; a placement 0.18 to 0.79 ms | `S5W_RESULTS.md` |

**Published methods this stands on, with thanks.** Putting a molecule into a dense liquid at a site chosen by its
energy is USHER's (Delgado-Buscalioni and Coveney, J. Chem. Phys. 119, 978, 2003), and for water with its
orientation De Fabritiis, Delgado-Buscalioni and Coveney's (J. Chem. Phys. 121, 12139, 2004): the count rule of B6
is a fixed search in their manner, over a grid and 64 poses in place of a descent. A molecular region that trades
mass, momentum and energy with a coarse description through conserved totals is Delgado-Buscalioni and De
Fabritiis's embedding of molecular dynamics in fluctuating hydrodynamics (Phys. Rev. E 76, 036709, 2007).
Changing a molecule's resolution as it crosses a region is AdResS (Praprotnik, Delle Site and Kremer, J. Chem.
Phys. 123, 224106, 2005). The generator is SplitMix64's finalizer (Steele, Lea and Flood, OOPSLA 2014) used as a
counter-based generator in Salmon, Moraes, Dror and Shaw's sense (SC 2011). `PRIOR_ART.md` holds no row on these
methods; rows C112, C113 and C116 are the clock's and the flow's ledgers this one joins. Nothing here is called
new: what the build adds is exactness (the section law in whole numbers, the levels' sums, bits equal to a referee)
and a measured match.

**The constants.** The frame's: `MASS` (15.9994, 1.008, 1.008), `MT = (MASS[0] + MASS[1]) + MASS[2]`, `OH` 0.9572,
`K_B` 0.0083144626, `ACCEL` 100.0, `COULOMB` 1389.354576, `RC` 6.0, `SIGMA` 3.15061, `EPSILON` 0.6364, the charges
(−0.834, 0.417, 0.417), and the six f64 of `$CONST5`. This brief's: the quanta `q = 2^−30` amu·Å/ps and kJ/mol;
the envelope 4; the search's shell 2.5 to 3.5 Å, its grid of eighths of `E` and its 64 poses; the table's 65,536
slots and 49,152 records; `GOLD = 0x9E3779B97F4A7C15` and the finalizer's two multipliers.

**The arithmetic that sizes it.** A window of the fold after `m_walk_begin`: `side5` 55.892949 Å, `E = side5/9` =
6.210328 Å, `floor5` −10.815491, `ceil5` 12.0, 1,296 molecules, 9 distinct columns of 13 to 19 molecules each
standing 9 times. A stack at 300 K holds 119.7 kJ/mol; half a quantum is 4.66e-10. The binary64 sum of a stack's
momenta stands 3.98e-13 from the exact sum at most and its kinetic energy 5.7e-14 (read 6), so `2^−30` leaves a
margin of 1,000 and the clock's `2^−40` would leave none. A record is 80 bytes against the bank's 10,288: 128
times less state a stack, and 192 times more stacks.

**What was read before the brief.** The scratch programs and their logs are in `engine/kernel/s5h_runs/scratch/`
(`README.md` there names each); they drive `kernel_s5w.wasm` through its exports and its memory, and the draw in
them is this brief's draw written in JavaScript (`draw.mjs`), put into the fold's bank records before the fold's
own placement installs them. A *look* is the fold's, centred at `m_walk_cz()`.

1. *What leaves* (`s1_touched.mjs`, `s8_envelope.mjs`). 40 looks of 8 to 192 frames: 7.4 to 8.0 stacks leave
   changed a look (4 to 12); the counts over a look's stacks add to 0 in all 40. Over 144 looks of 24 frames, of
   1,121 stacks 839 (74.8 %) hold a count that is not their column's: `n − g` from −5 to 4, and 3 stacks (0.27 %)
   stand 5 under. So the count rule is the main case, and an envelope of 4 keeps 3 stacks in 1,121 as members.
   A stack's momentum reaches 850 amu·Å/ps a component and its kinetic energy runs from 67.0 to 167.8 kJ/mol.
2. *The count rule* (`s2_count_rule.mjs`). A molecule of the record stands at −62.30 kJ/mol against the rest
   (sd 15.95, from −101.30 to −19.91). The direction's first reading fails on both sides. The largest cavity is the
   gap under the film at the floor wall: 8 of 9 columns put the molecule at z = −10.4 Å, at −4.2 kJ/mol. Removal by
   the seed takes a molecule at −62.0 kJ/mol on the mean. Removing the least bound molecule takes one at −29.9
   (−38.3 to −19.9), and putting one in at the least energy over the grid gives −34.8 (−44.6 to −25.0), within
   4 Å of the film's lowest or highest oxygen in 8 of the 9 columns. So a count's difference is made where it
   costs least.
3. *The return, rule against rule* (`s3_return.mjs`, 36 looks, 72 drawn returns an arm, 48 frames read). Against
   the kept return, look by look: the surface rule −0.33 K (se 2.06), bonds donated +0.005 (se 0.008), first shell
   −0.002 (se 0.014), bringing +3.4 kJ/mol a patch (sd 21.4); the largest cavity with seeded removal +18.95 K (se
   2.46), bonds −0.088, shell −0.150, bringing +230.4 kJ/mol; seeded removal with the least-energy insertion
   +18.38 K (se 2.41), +118.0 kJ/mol. The totals were met in every draw of every arm.
4. *The match at the fold's look* (`s4_match.mjs`, `s5_null.mjs`; the protocol of §6). 72 looks an ensemble. The
   reference `R` (kept): 299.83 K (sd 15.78), 1.3846 bonds, first shell 3.7828 at 2.9250 Å. A second kept ensemble
   `R2`: 299.20 K, 1.3888, 3.7810, 2.9244. The drawn `D`: 301.63 K, 1.3794, 3.7650, 2.9229 (its first 8 frames
   308.95 K, its last 8 301.37). The planted fault `P` (removal by the seed): 316.29 K, 1.3253, 3.6969. **The
   cost a member: `cost(R2, R)` 0.5964, `cost(D, R)` 0.5518, `cost(P, R)` 2.3675.** Over 400 splits of the 144 kept
   members into two halves the cost runs from 0.4694 to 1.2384, mean 0.6822, its 95th of a hundred 0.9440; `D`
   against a kept half has mean 0.6516, `P` 2.4073. `D` less `R2` on the same looks: +2.43 K (se 2.17), bonds
   −0.009 (se 0.009), shell −0.016 (se 0.018), its distance −0.0015 Å (se 0.0011).
5. *Looks off the film's middle* (`s4_match.mjs` with the frame's centre 5 Å up and 5 Å down; `probe2.mjs`).
   Up: `R` 315.28 K and 23.4 fine molecules, `D` 306.69 K and 31.4; `cost(R2, R)` 0.6882, `cost(D, R)` 1.4381,
   `cost(P, R)` 1.4171. Down: `R` 290.70 K, `D` 302.97 K; 0.6604, 1.7364, 2.9439. The kept reference itself stands
   outside M4's band of 8 K in both. The record's own kinetic temperature by cell layer is 271, 316, 324 and
   167 K (315, 576, 387 and 18 molecules; nine copies of a tile of 144, so the spread is one tile's chance). A
   kept molecule keeps its own velocity, and one total a stack spreads the stack's heat evenly over it. Down, a
   draw that keeps the record's own velocities closes the gap (−1.92 K, se 1.90; cost 0.9060). Up, it does not
   (−10.36 K, se 2.63; cost 1.4669): the kept return there holds 23.4 fine molecules and every drawn variant 28.6
   to 31.4, so what the first look did to the water under the frame at the free surface no draw from the record
   gives back. Three other draws were read there (§3 item 7).
6. *The quanta* (`s6_quanta.mjs`). 83 kept stacks: the binary64 sums stand from the exact sums by 3.98e-13
   amu·Å/ps and 5.7e-14 kJ/mol at most. 332 draws: the drawn stacks' sums stand from their totals by 3.7e-13 and
   1.1e-13 at most, against half a quantum of 4.66e-10.
7. *The search* (`s7_search.mjs`). Over the 25 columns round a column, with the shell 2.5 to 3.5 Å, the search
   gives the energies of the search over every row of the record with only the 2.5 Å bar, on all 36 insertions
   (four in each of the nine distinct columns) to the digit printed: −34.8, −29.6, −29.5 and −28.2 kJ/mol on the
   mean, none above −24.5; and it tests 4.05 million pairs of molecules a search against 25.5 million.

## 3. Choices made here

1. **One module on the flow's stack, its regions from 0x49E0000.** The lead session's fixed point: item 6's
   bench holds 0x49B0000 to 0x49C0000 and item 5's price 0x49C0000 to 0x49E0000, so one module can hold all three
   later with no address moved. No earlier module, pin or text changes.
2. **The totals are the count, three momenta and the kinetic energy, each a whole number of `2^−30`.** These are
   the stack's own sums. Potential energy is not one (§1). The quantum is read 6's: half of it is 1,000 times
   the sum's own error, and half of the clock's `2^−40` is the size of that error.
3. **Places by bits from the record's column, velocities from the generator.** Read at the fold's look: the
   record's own velocities, moved and scaled to the totals, cost 0.9973 against the generator's 0.5518 and stand
   5.78 K (se 1.82) under the kept return, where the generator's stand 2.43 K (se 2.17) over it. Why the
   record's velocities read cold at the middle was not read.
4. **The count rule is the surface rule, and this overrules the direction's first reading** (removal by the seed,
   insertion at the largest cavity): reads 2 and 3. The rule is a function of the record alone, so a column's
   removals and insertions are made once and kept (B6).
5. **The envelope is `|n − g| ≤ 4`; a stack outside it keeps its members in the fold's bank.** Read 1: 3 stacks in
   1,121. Four insertions exist in each of the nine columns (read 7).
6. **A draw is made only for totals whose draw lands.** A record is written after its draw has been made once and
   its sums read back, so no arrival can fail.
7. **One total a stack, and the certificate's envelope is the fold's look.** With the frame 5 Å off the film's
   middle the drawn return costs 2.09 and 2.63 times the kept ensembles' own cost (read 5). Three other draws were
   read 5 Å up: the stack's kinetic energy split over its four cells as the kept stack's was, 1.1534; the record's
   velocities, 1.4669 (and 0.9060 down, 0.9973 at the middle); a cell's element kept only where the kept stack
   held one, 1.3862. Each carries more of the kept stack than one total does, the first at three more words a
   stack, and none reaches the kept cost there; the members do, by construction. So the certificate is measured
   for the fold's look, where in read 4 the kept reference meets M4's bands and the drawn return costs less than
   a second kept ensemble does; a look off the middle is outside the envelope (`outside_envelope_refused`) and is
   reported, with no bar, until it has its own reference.
8. **A stack that leaves as it was drawn keeps its record and its visit.** At leaving, the record is drawn again
   and compared with the column by bits. Equal: nothing is written. So a window that is not looked at returns the
   same bits however often it leaves, and the visit counts changes, not journeys.
9. **Heat from the clock by a call, and no change of a total without one.** `d_heat` sets `K = 3·n·k_B·T`, the
   frame's own temperature formula turned round, and keeps the stack's momenta. Every placement leaves each total
   of the cube as it was; only the frame's own steps, `d_set`, `d_heat`, `d_forget` and `d_sweep` change one. A
   placement that heated its arrivals by itself would break that, and would write 81 records a move.
10. **The table: 65,536 slots, 49,152 records, rebuilt when a record is freed.** No tombstone, a probe always
    ends, and no reading depends on where a record lies.
11. **The generator's variates are sums of eight 16-bit fields.** Whole numbers, no logarithm and no cosine, so
    the referee and the kernel agree by bits with no library function but the square root.
12. **The match's distance is M4's own half-bands**: 8 K, 0.5 bonds, 0.175 Å for the first shell's distance, and
    0.5 for the first shell's count, a neighbour being counted by the same pairs as a bond. **Its bar is the 95th
    of a hundred of the kept splits**, frozen with the reference before any drawn run.

The research lead's: the envelope's width; whether a look off the film's middle is to be certified, which by read
5 means members there (the fallback of §6); whether heat is handed down at every arrival in place of by a call;
the table's size; the bar's level; who owns the seed.

## 4. The build, precisely

**The arithmetic.** Binary64, one IEEE operation at a time, no fused multiply-add, an expression evaluated as
written with its brackets. `N(x)` is `i64.trunc_f64_s(f64.nearest(x))`, ties to even. Integers are converted each on
its own. 64-bit words wrap. `sqrt` is `f64.sqrt`. `E = side5/9.0`.

**B1. The module.** `kernel_s5h.wasm` is `src_s5h/00_memory.wat`, then `src_s5/99_water5.wat`,
`src_s5/9a_table5.wat`, `src_s5/9b_table5b.wat`, `src_s5w/9c_walk5.wat`, `src_s5t/9d_clock5.wat`,
`src_s5p/9e_phase5.wat` and `src_s5f/9f_flow5.wat` as they stand, then `src_s5h/9g_hand5.wat`, hand-written.
`00_memory.wat` is the flow module's with the memory at 1,343 pages and seven bases added. `build_s5h.sh
[out.wasm] [hand_fragment_dir]` stages the nine files as `build_s5f.sh` does. Every function of the new fragment
is named `$d_…` and every export `d_…`.

| base | address | bytes | holds |
|---|---|---|---|
| `$HND5` | 0x49E0000 | 4,096 | the words (B2) |
| `$HORI5` | 0x49E1000 | 4,096 | 64 poses of 48 bytes (B6) |
| `$HEXT5` | 0x49E2000 | 32,768 | 81 columns' extensions of 352 bytes (B6) |
| `$HROW5` | 0x49EA000 | 16,384 | a drawn stack: 32 rows of 320 bytes, the fold's row (B7) |
| `$HVEL5` | 0x49EE000 | 8,192 | a drawn stack's site velocities, 32 × 72 bytes |
| `$HTAB5` | 0x49F0000 | 5,242,880 | the table: 65,536 slots of 80 bytes (B4) |
| `$HSWP5` | 0x4EF0000 | 5,242,880 | the table's copy while it is rebuilt (B4) |

The memory ends at 0x53F0000. Pages 1,179 to 1,181 (0x49B0000 to 0x49E0000) are the bench's and the price's in
their own modules: here they are named by no base, written by no `d_*` function and all zeros.

**B2. The words**, at `$HND5`; every byte not named is 0.

| offset | word |
|---|---|
| 0 | `hnd5` i32 |
| 4, 8 | `drefusals`, `dwhy` i32, which nothing sets back but `d_begin` |
| 12, 16 | `hcap`, `hused` i32 |
| 24 | `seed` i64 |
| 32, 40 | `draws`, `searches` i64: draws made, removals and insertions searched |
| 64 + 40·c, c = 0 to 80 | `g_tot[c]`: five i64, the record's column's count, `PX`, `PY`, `PZ`, `K` |
| 3,304 | `gsum`: five i64, the 81 `g_tot` added |

**B3. The generator.** On unsigned 64-bit words. `mix(z)`: `z ← (z xor (z >> 30))·0xBF58476D1CE4E5B9`;
`z ← (z xor (z >> 27))·0x94D049BB133111EB`; `z xor (z >> 31)`. `key(s, X, Y, Z, v)`: `k ← mix(s + GOLD)`, then for
`w` = `X`, `Y`, `Z`, `v` in turn `k ← mix((k xor w) + GOLD)`. `word(k, i) = mix(k + GOLD·(i + 1))`. `fields(w)` is
the sum of the four 16-bit fields of `w`. The `i`-th variate of a key is `g(k, i) = (fields(word(k, 2i)) +
fields(word(k, 2i + 1))) − 262,140`: a whole number from −262,140 to 262,140 of mean 0 and variance
`(2/3)·(2^32 − 1)`.

**B4. The table.** A slot, 80 bytes: `X`, `Y`, `Z` i64 at 0, 8, 16; `n` i32 at 24; `flags` i32 at 28 (bit 0 in use,
bit 1 from the clock); `visit` i64 at 32; `PX`, `PY`, `PZ` i64 at 40, 48, 56; `K` i64 at 64; 0 at 72. A stack's
first slot is `key(0, X, Y, Z, 0) and 65,535`. *Find*: from the first slot, slots ascending and wrapping, to a slot
in use with the address (found) or a slot not in use (none). *Put*: a new record takes the first slot not in use
from its first slot. *Free*: the slot is zeroed and the table rebuilt: copied to `$HSWP5`, zeroed, and every slot
in use of the copy put again, slots ascending. `hused` counts the slots in use and never passes `hcap`. A stack
is *in the window* when `Z` is the focus's and `X` and `Y` each stand within 4 of the focus's. The bank holds no
stack the table holds.

**B5. The totals of rows.** `tot(rows)`: from 0.0, rows in order, sites 0, 1, 2: `w_a = V5_a + RELV5_a` for the
three axes; `S_a ← S_a + (MASS[k]·w_a)`; `S_K ← S_K + (((0.5·MASS[k])·(((w_x·w_x) + (w_y·w_y)) + (w_z·w_z)))/ACCEL)`.
The totals are `n`, `P_a = N(S_a·2^30)` and `K = N(S_K·2^30)`. The map `v` of the section law is `tot`.

**B6. The poses, the energy and a column's extension.**
*The poses.* `K_o = key(0x6F7269656E74, 0, 0, 0, 0)`. Pose `o`, 0 to 63: `a, b, c, d = f64(g(K_o, 4o + j))`, `j` 0 to
3; `nq = sqrt((((a·a) + (b·b)) + (c·c)) + (d·d))`; each is divided by `nq`. The rows of its rotation:
`(((a·a + b·b) − c·c) − d·d, 2.0·((b·c) − (a·d)), 2.0·((b·d) + (a·c)))`,
`(2.0·((b·c) + (a·d)), ((a·a − b·b) + c·c) − d·d, 2.0·((c·d) − (a·b)))`,
`(2.0·((b·d) − (a·c)), 2.0·((c·d) + (a·b)), ((a·a − b·b) − c·c) + d·d)`. With `sinh` and `cosh` the f64 at
`$CONST5` + 0 and + 8, the body's two vectors are `(OH·sinh, 0.0, OH·cosh)` and `(−(OH·sinh), 0.0, OH·cosh)`; a
rotated component is `((R_r0·h_x) + (R_r1·h_y)) + (R_r2·h_z)`. `$HORI5 + 48·o` holds the two rotated vectors.
*The energy `u(A, B)` of two molecules.* `ox, oy, oz` = `A`'s oxygen less `B`'s; `sx = side5·nearest(ox/side5)`,
`sy` likewise; `px = ox − sx`, `py = oy − sy`; with `RM = RC + (2.0·OH)`, `u = 0.0` when `((px·px) + (py·py)) +
(oz·oz) ≥ RM·RM`. Otherwise from 0.0, `i` over `A`'s sites and inside it `j` over `B`'s: `dx = (A_i.x − B_j.x) − sx`,
`dy` likewise with `sy`, `dz = A_i.z − B_j.z`, `r2 = ((dx·dx) + (dy·dy)) + (dz·dz)`; a pair with `r2 ≥ RC·RC` adds
nothing; else `inv = 1.0/sqrt(r2)`, `r = r2·inv`, `e = ((COULOMB·q_i)·q_j)·((inv − (1.0/RC)) + ((r − RC)/(RC·RC)))`,
and for `i = j = 0`, with `x6`, `x12` the f64 at `$CONST5` + 16 and + 24, `vljc = (4.0·EPSILON)·(x12 − x6)` and
`fljc = ((24.0·EPSILON)·((2.0·x12) − x6))/RC`: `s2 = (SIGMA·SIGMA)/r2`, `s6 = (s2·s2)·s2`,
`e ← e + ((((4.0·EPSILON)·((s6·s6) − s6)) − vljc) + ((r − RC)·fljc))`; `u ← u + e`. It is the frame's law of
`SPEC_S5.md` §3 in this order of operations.
*A column's neighbourhood.* Column `c = 9·b + a`: the record's rows, ascending, whose column is
`9·((b + j) mod 9) + ((a + i) mod 9)` for some `i`, `j` from −2 to 2.
*Removal `t`*, 1 to 4. Over the column's rows that stand, in the record's order: `e_k`, the sum from 0.0 of
`u(row_k, row_q)` over the neighbourhood's rows `q`, leaving out `k` itself and the column's rows removed before.
The row of the greatest `e_k` goes, the first of equals. `rem[t − 1]` is its index in the column.
*Insertion `t`*, 1 to 4. The grid: `x_i = (f64(a) + ((f64(i) + 0.5)/8.0))·E`, `i` 1 to 6; `y_j` likewise from `b`;
`z_m = floor5 + ((f64(m) + 0.5)·(E/8.0))`, `m` from 0 while `z_m ≤ ceil5`. In the order `i`, then `j`, then `m`: `d2`
is the least of `((px·px) + (py·py)) + (dz·dz)` from the point to the oxygens of the neighbourhood's rows and of
the molecules put into this column before, `px`, `py` by the nearest image as in `u`; the point *passes* when
`6.25 ≤ d2 < 12.25`. For each passing point and each pose ascending, the molecule `A` is the point and the point
plus each of the pose's two vectors; `e` is the sum from 0.0 of `u(A, row_q)` over the neighbourhood's rows, then
of `u(A, B)` over the molecules put in before, in order. The least `e` is taken, the first of equals. With no
passing point the column has no insertion `t` or later. The row put in: `R5` is `A`; `grp` −1; `cell = 81·iz + c`
with `iz` the truncation of `floor((z − floor5)/E)` held to 0 to 3; dwell 1.
*The extension's bytes*, at `$HEXT5 + 352·c`: `nrem`, `nins`, `stop` i32 at 0, 4, 8 (removals made, insertions made,
1 once an insertion found no passing point); `rem[4]` i32 at 16; from 32 four rows of 80 bytes: the nine f64 of
`R5`, `cell` i32, 0. Removals and insertions are made in order and only as far as a draw first needs them. They
are functions of the record alone: making one early or late changes no bit of any draw.

**B7. The draw** of `(X, Y, Z, n, PX, PY, PZ, K, visit)`. `c = 9·(Y mod 9) + (X mod 9)`, `g` the record's count of
column `c`. The totals are *in the envelope* when `1 ≤ n ≤ 32`, `|n − g| ≤ 4` and the column's extension reaches
`n`.
1. *The rows.* The record's rows of column `c` in order, without `rem[0]` to `rem[g − n − 1]` when `n < g`; then
   the rows put in, 0 to `n − g − 1`, when `n > g`. A record's row gives `R5`, `grp`, `cell` and its dwell `d`.
2. *The variates.* `k = key(seed, X, Y, Z, visit)`. Molecule `i` in the rows' order, site `s`, axis `a`:
   `u = f64(g(k, 9i + 3s + a))/sqrt(MASS[s])`.
3. *A rigid motion a molecule*, in the arithmetic of the frame's rigid row (`$m_rigid`'s header). From 0.0, sites
   ascending, each axis: `c_a ← c_a + ((MASS[s]·r_a)/MT)`, `cv_a ← cv_a + ((MASS[s]·u_a)/MT)`. Then from 0.0 a
   site: `dd = r_s − c`, `q = u_s − cv`, `x = (dd_y·q_z − dd_z·q_y, dd_z·q_x − dd_x·q_z, dd_x·q_y − dd_y·q_x)`,
   `d2 = ((dd_x·dd_x) + (dd_y·dd_y)) + (dd_z·dd_z)`, `l_a ← l_a + (MASS[s]·x_a)`,
   `I_ab ← I_ab + (MASS[s]·((a = b ? d2 : 0.0) − (dd_a·dd_b)))`. `om` is `$m_solve3(I, l)`. The site's velocity is
   `w = cv + (om_y·dd_z − om_z·dd_y, om_z·dd_x − om_x·dd_z, om_x·dd_y − om_y·dd_x)`.
4. *The move and the scale.* `M = f64(n)·MT`; `Pt_a = f64(P_a)·2^−30`; `Kt = f64(K)·2^−30`. `Pr_a` from 0.0 over the
   rows in order, sites ascending: `Pr_a ← Pr_a + (MASS[s]·w_a)`. `V_a = Pt_a/M`. Each site, each axis:
   `w_a ← (w_a + ((Pt_a − Pr_a)/M)) − V_a`. `Kp` from 0.0 in the same order:
   `Kp ← Kp + (((0.5·MASS[s])·(((w_x·w_x) + (w_y·w_y)) + (w_z·w_z)))/ACCEL)`.
   `Kc = ((0.5·M)·(((V_x·V_x) + (V_y·V_y)) + (V_z·V_z)))/ACCEL`. The totals are *not drawable* unless
   `Kt − Kc ≥ 0.0` and `Kp > 0.0`. `lam = sqrt((Kt − Kc)/Kp)`; the site's velocity is `v_a = V_a + (lam·w_a)`.
5. *The composites*, as the hand-up leaves them. A row with `grp ≥ 0` belongs to the composite of that `grp`; a
   row with `grp` −1 is a composite alone. For each, in the order of its first row: from 0.0 over its rows in
   order, sites ascending, `Pc_a ← Pc_a + (MASS[s]·v_a)` and `mc ← mc + MASS[s]`; `vc_a = Pc_a/mc`; each of its
   sites takes `V5_a = vc_a` and `RELV5_a = v_a − vc_a`.
6. *The rest of a row.* `F5` nine 0.0. `MOL5`: `coarse` 1, `cprev` 1, `grp`, `ins` 0, `cell`, `dwell`
   `$w_adv(d, gen_closes)`, `afine` 0, `next` 0.
7. *The landing.* `tot` of the drawn rows is `(n, PX, PY, PZ, K)`; else the totals are not drawable.
The rows stand in `$HROW5`; `draws + 1`.

**B8. `d_begin(seed i64) → i32`.** Refused with code 1 unless `walk5 = 1`. The seven regions are zeroed; the seed
is stored; `hcap ← 49,152`; the poses are made; `g_tot[c]` is `tot` of the record's rows of column `c` and `gsum`
their sums; `hnd5 ← 1`; returns 0. After it placements go through `d_place`: a call of `m_walk_place` is the
caller's breach and no gate reads one. With a record in use `m_walk_count` no longer counts every stack for
levels 2 to 27: `d_tot` with `t = 0` is the count.

**B9. `d_place(X, Y, Z) → i32`** is the fold's `m_walk_place` (Amendment 26 item 7) with its (a) and (b) as below,
written in the new fragment on the fold's own helpers. Each changing column `c` with its old stack `S` is one of:
- *drawn*: `S` has a record `R` and the column is `R`'s drawn form: it holds `R.n` molecules and, for each `k`, its
  `k`-th molecule's `R5`, `V5` and `RELV5` are the `k`-th row's of `R`'s draw by bits, its `grp` and `cell` the
  row's, and its `dwell` `$w_adv(d, gen_closes)`;
- *generated*: `S` has no record and the column is its generated form (the fold's rule);
- *to the table*: neither, and with `(n, P, K)` = `tot` of the column's molecules in the window's order and
  `v` = `R.visit + 1`, or 1 with no record, the totals are in the envelope and drawable under `v`;
- *to the bank*: any other.
Refused, by the first that applies: code 1 unless `hnd5 = 1`; the fold's codes 2, 3, 4 and 6; code 5 if the
columns to the bank number more than `cap` less the bank's count; code 10 if `hused` and the columns to the table
with no record number more than `hcap`; code 7 if the new window would hold more than `N_MAX` molecules, an
arriving stack counted by its bank record's `n`, else its table record's, else `g`. Otherwise:
(a) columns ascending: a column to the bank is written as the fold writes it; a column to the table has its
record written, `n`, `P`, `K`, `visit ← v`, `flags ← 1`. Then the records of the columns that went to the bank are
freed with one rebuild.
(b) the new window is built in `$NEXT5`, columns ascending: a column that does not change gives its rows as they
stand; a changing column gives the rows of the bank's record of its new stack, which is then freed, or with none
the draw of its new stack's table record, which stays, or with none the generator's rows, as the fold's.
(c), (d) and (e) are the fold's: the install, the leg's close, the focus. Returns the number of changing columns.

**B10. The calls that set a total.** Each is refused by the first that applies.
`d_set(X, Y, Z: i64, n: i32, px, py, pz, k: i64) → i32`: code 1 unless `hnd5 = 1`; 3 unless `0 ≤ X, Y < 3^26` and
`0 ≤ Z < 3^25`; 13 if the stack is in the window; 14 if the bank holds it; 11 unless the totals are in the
envelope and `|px|, |py|, |pz| < 2^53` and `0 ≤ k < 2^53`; 12 unless they are drawable under `v`, the record's
visit + 1, or 1; 10 if the stack has no record and `hused = hcap`. Otherwise the record is written with `visit ← v`
and `flags ← 1`, and 0.
`d_heat(X, Y, Z) → i32`: code 1; 15 unless `clk5 = 1`; 3, 13 and 14 as `d_set`'s. `T = c_temp(L, j)` of the stack's
leaf. `n` and `P` are the stack's record's, or with none `g_tot[c]`'s. `k = N(((3.0·f64(n))·(K_B·T))·2^30)`. Then
codes 12 and 10 as `d_set`'s; the record is written with `visit ← v` and `flags ← 3`, and 0.
*The leaf of a stack* under the clock's focus, `f` and `p` (`CLOCK.md` B3), with `i_L` the index of the stack's
composite of level `L` and `P_L` the focus's: if `i_(f+p) = P_(f+p)`, level `f` and cell `(jz·N + jy)·N + jx`,
`N = 3^p`, `(jx, jy, jz) = i_f − N·P_(f+p)`; otherwise the lowest `L` from `f + p` to 26 with `i_(L+1) = P_(L+1)`
(level 27 is the cube), and cell `(jz·3 + jy)·3 + jx`, `(jx, jy, jz) = i_L − 3·P_(L+1)`.
`d_forget(X, Y, Z) → i32`: codes 1, 3, 13; 16 with no record; the record is freed, and 0.
`d_sweep() → i32`: code 1; every record with bit 1 whose stack is not in the window is freed, with one rebuild;
returns their number.
`d_cap(k) → i32`: code 1; code 9 unless `1 ≤ k ≤ 49,152` and `k ≥ hused`; `hcap ← k`, and 0.

**B11. The readings.** `d_n() → i32`: `hused`. `d_rec(X, Y, Z, w) → i64`: the stack's record's `n`, `PX`, `PY`, `PZ`,
`K`, `visit`, `flags` for `w` 0 to 6; 0 with no record or another `w`. `d_gen(c, t) → i64`: `g_tot[c]`'s word `t`;
0 out of range. `d_col(c, t) → i64`: word `t` of `tot` of column `c`'s molecules now; 0 out of range.
`d_draw(X, Y, Z) → i32`: codes 1 and 16; the record's draw is made in `$HROW5`; returns `n`. `d_ext(c, n) → i32`:
code 1; 17 unless `0 ≤ c < 81`; the column's extension is made toward `n`, held to `g − 4` and `g + 4`, and the
count it reaches is returned. `d_tot(L, j, t, w) → i64`: code 1; 17 unless (`2 ≤ L ≤ 26` and `0 ≤ j < 27`) or
(`L = 27` and `j = 0`), `0 ≤ t ≤ 4` and `0 ≤ w ≤ 2`. The composite is `m_walk_count`'s (Amendment 26 item 9). Its
total `t` is `gen + Σ (x − g)`: over the table's records whose stack is inside it and not in the window, `x` the
record's word; over the bank's records inside it, `x` the word of `tot` of its rows; over the window's 81 columns
whose stack is inside it, `x` the word of `tot` of the column's molecules now; `g` is `g_tot`'s word of the stack's
column; `gen` is the slab's nine columns' `g_tot` added for `L = 2` and `3·27^(L−3)·gsum` for `L ≥ 3`. The sum is a
signed whole number of 192 bits in three 64-bit words; `w` gives one, the lowest first. `d_digest() → i64`: the
sum, wrapping, over the slots in use of FNV-1a 64 over the slot's first 72 bytes. `d_refusals`, `d_why` `→ i32`.
`d_base() → i32`: `$HND5`. A refusal in a `d_*` function returns −1, adds 1 to `drefusals`, stores the code and
changes nothing else. `d_n`, `d_rec`, `d_gen`, `d_col` and `d_digest` return 0 with `hnd5 ≠ 1` and refuse
nothing. A word of `d_tot` can itself be −1: its caller reads `d_refusals`.

| code | refusal |
|---|---|
| 1 | no walk, or no `d_begin` |
| 2, 4, 5, 6, 7, 9 | the fold's: a frame part done; a changing column not coarse; the bank full; a column over 32; the window over `N_MAX`; a capacity out of range |
| 3 | an address out of the interior (`d_place`) or off the cube (the others) |
| 10 | the table full |
| 11 | totals out of the envelope |
| 12 | totals not drawable |
| 13, 14 | the stack is in the window; the bank holds it |
| 15 | no clock |
| 16 | no record |
| 17 | a reading's argument out of range |

**B12. The scripts.** Each runs on a module instantiated for it. `OPEN(A, s)` is `m_boot; m_init_m(6, fnv1);
m_set_rule(3); m_set_guard(side5/9.0); m_walk_begin(A); d_begin(s)`, then `E`, `cz` and `half` read as the fold's
scripts read them. `L(u, v)` is the fold's look, `F` a frame `m_frame(1)`, `A` `m_walk_away`, `P(B)` `d_place(B)`.
`H = (40, 40, 7)`, `FAR = (9040, 40, 7)`, `F2 = (40, 9040, 7)`, `F3 = (9040, 9040, 7)`. `S_i`, `i` 0 to 80, is
`F2 + ((i mod 9) − 4, (i div 9) − 4, 0)` and `c_i` its column.
- `back`: `OPEN(H, 1)`; `L(512, 512)`; 24 `F`; `A`; `F`; `P(FAR)`; `P(H)`; `L(512, 512)`; 8 `F`; `A`; `F`; `P(FAR)`;
  `P(H)`.
- `seed`: `back`'s first seven calls with `OPEN(H, 2)`.
- `idem`: `OPEN(H, 1)`; `L(512, 512)`; 24 `F`; `A`; `F`; `P(FAR)`; `P(H)`; `P(FAR)`; `P(H)`; `P(FAR)`; `P(H)`.
- `far`: `OPEN(H, 1)`; `L(320, 320)`; 24 `F`; `A`; `F`; `P(FAR)`; `P(H)`; `P(FAR)`. In read 1 the stack `H` leaves
  this look with 11 molecules against its column's 16, so it goes to the bank and the others to the table.
- `set`: `OPEN(H, 1)`; for each `i`, with `g`, `pg`, `kg` from `d_gen(c_i, ·)` and `n = g + (i mod 9) − 4`:
  `d_set(S_i, n, pg_x + (i − 40)·2^24, pg_y − (i − 40)·2^23, pg_z + (((7·i) mod 13) − 6)·2^22,
  ((kg·n) div g) + (i − 40)·2^26)`, then `d_draw(S_i)`; `P(F2)`; `L(512, 512)`; 8 `F`; `A`; `F`; `P(H)`; `P(F2)`.
- `heat`: `OPEN(H, 1)`; `c_law(115.0, 14.0, 6.0, 0.0375, 0.075, 273.0)`; `c_begin(F2, 2, 1, 1/12, 0.0, c_u(300.0))`;
  `c_paint(2, 9 + s, c_u(250.0 + 12.5·s))` for `s` 0 to 8, the nine slabs of the window at `F2`; `d_heat(S_i)` for
  each `i`; `d_heat(F3)`, whose leaf is cell 4 of level 9; `P(F2)`; `d_sweep`, which frees `F3`'s record alone;
  `L(512, 512)`; 8 `F`; `A`; `F`; `P(H)`; `d_sweep`.
- `thin`: `OPEN(H, 1)`; `d_set(S_i, g − 4, pg, (kg·(g − 4)) div g)` for each `i`; `P(F2)`; `L(512, 512)`; 24 `F`;
  `A`; `F`; `P(H)`; `P(F2)`. A stack of this window that loses a molecule in the look stands 5 under its column
  and goes to the bank with its record freed.
- `long`: `OPEN(H, 1)`; for `i` 0 to 11: `L((512 + 128·i) mod 1024, (512 + 384·i) mod 1024)`; 8 `F`; `A`; `F`;
  `P(B_i)`, the `B_i` being `H + (3, 0, 0)`, `H + (3, 3, 0)`, `FAR`, `H`, `H + (−3, 0, 0)`, `FAR`, `H`,
  `H + (0, 3, 0)`, `H + (9, 0, 0)`, `H`, `FAR`, `H`.
- `probe`: `OPEN(H, 1)`; `d_set(F2 + (9·m, 0, 0), g, pg, kg)` of column `c_40`'s own totals for `m` 1 to 2,000;
  `d_forget` of every third; `d_rec` of all 2,000.
- `ext`: `OPEN(H, 1)`; `d_ext(c, g − 4)` and `d_ext(c, g + 4)` for the 81 columns.
- `cap`: `OPEN(H, 1)`; `d_cap(2)`; `L(512, 512)`; 24 `F`; `A`; `F`; `P(FAR)` (−1, 10); `d_cap(49152)`; `P(FAR)`;
  `d_cap(1)` (−1, 9); `d_cap(0)` (−1, 9); `d_cap(49153)` (−1, 9).
- `refuse`: after `m_boot` alone, each of `d_begin(1)`, `d_place(H)`, `d_set(F2, 16, 0, 0, 0, 2^37)`, `d_heat(F2)`,
  `d_forget(F2)`, `d_sweep`, `d_cap(8)`, `d_draw(F2)`, `d_ext(0, 16)`, `d_tot(27, 0, 0, 0)` (−1, 1). Then `OPEN(H, 1)`
  and, with `g`, `pg`, `kg` column `c_40`'s: `d_heat(F2)` (−1, 15); `d_set((3^26, 40, 7), g, pg, kg)` (−1, 3);
  `d_set(H, g, pg, kg)` (−1, 13); `d_set(F2, g + 5, pg, kg)`, `d_set(F2, 0, pg, kg)`, `d_set(F2, g, 2^53, 0, 0, kg)`
  and `d_set(F2, g, pg, −1)` (−1, 11); `d_set(F2, g, 2^44, 0, 0, 2^30)` (−1, 12: the momentum's own kinetic energy
  is thousands of kJ/mol and the total is 1); `d_forget(F2)` and `d_draw(F2)` (−1, 16); `d_tot(1, 0, 0, 0)`,
  `d_tot(27, 1, 0, 0)`, `d_tot(27, 0, 5, 0)`, `d_tot(27, 0, 0, 3)` and `d_ext(81, 16)` (−1, 17);
  `d_place((3, 40, 7))` (−1, 3); `L(512, 512)`; 4 `F`; `P(FAR)` (−1, 4); `m_advance(1)`; `P(H)` (−1, 2), as the
  fold's own script reaches its codes 4 and 2. On modules begun again: `d_set(S_i, g + 4, pg, (kg·(g + 4)) div g)`
  for each `i` and `P(F2)` (−1, 7: the window would hold 1,620 molecules); `far`'s first six calls, then `d_set(H, g, pg, kg)` (−1, 14), the clock's two calls of `heat` and
  `d_heat(H)` (−1, 14); `thin`'s calls with `m_walk_cap(1)` before its `P(H)`, which then sends two stacks or
  more to a bank of one (−1, 5). The referee's run counts them; with fewer than two the look's offsets are
  changed here before the pins are written. Code 6 is reached by no script, as by none of the fold's: a column
  in the envelope holds 23 molecules at most.

**B13. The records** (`PINS5H_SHAPE.md`). After each call of a script: its return, `d_why`, `d_refusals`, `d_n`,
`d_digest`, `m_walk_bank`, `m_walk_bank_digest`, `m_walk_digest` and `m_walk_refusals`. After each `P`: every
record of the table in the order of `Z`, `Y`, `X` (the address, `n`, the four totals, `visit`, `flags`); the 81
`d_col` words `t` 0 to 4; the cube's five totals; and for each level 2 to 26 an FNV-1a 64 over the 27 children's
five totals of the focus's parent, three words each. `set` and `heat`: after each `d_draw` an FNV-1a 64 of the
`320·n` bytes at `$HROW5`, and for five stacks the rows' doubles as bits. `ext`: each column's `nrem`, `nins`,
`stop`, `rem` and the put-in rows' bits; the 64 poses' bits. `heat`: each `c_temp` used, as bits. `pins5h.json`
is written by `examples/pin5h.rs`; `pins5h.sha256` holds its digest.

**B14. The referee.** `Mirror` gains the draw in `src/water5/draw.rs`: the table a `BTreeMap` by address, the bank
the walk's own map, every column's extension made at `d_begin` (no bit of a draw depends on when). It shares no
text with the kernel. `tests/kernel5h_ref.rs` is H0.

**B15. The gate and the other programs.** `gate5h.mjs [kernel_s5h.wasm] [--no-cost]`: the tests of §5 against
`pins5h.json`, with the exact arithmetic of H2 and H3 in JavaScript's whole numbers of any size. `plants5h.mjs`:
§5's planted faults, in the form of `plants5w.mjs`. `match5h.mjs`: §6's first measurement; its kept ensembles run
`m_walk_place` on the same module with no `d_begin`. `step_time5h.mjs`: §6's cost.

## 5. Done when

| test | green when |
|---|---|
| H0 | `cargo test -p holon-kernel-ref --test kernel5h_ref`: the referee writes `pins5h.json` again by bits; every draw it makes lands; every refusal of `refuse` and `cap` has its code |
| H1 | every record of every script from `kernel_s5h.wasm` equals its pin by bits |
| H2 the section law | for every draw of `back`, `set`, `heat` and `long` (each `d_draw`, and each drawn column read from the window after its `P`): the gate's own binary64 `tot` of the rows is the record's five numbers; in exact arithmetic on the doubles' own values each sum `S` has `|S − c·q| ≤ q/2 + γ·Σ|terms|`, `γ = m·u/(1 − m·u)`, `u = 2^−53`, `m = 3n + 6`; every composite's sites share `V5` by bits |
| H3 the levels | after every `P`: each `d_tot` word equals the gate's own sum from `d_rec`, the bank's rows and the window's rows; for every level 2 to 26 the 27 children add to their parent, for the five totals; across every `P` of every script the cube's five totals are the same whole numbers; the cube's count is `G_27` plus `set`'s declared changes |
| H4 the second return | `idem`: the three returns' `m_walk_digest` are equal; `d_digest` is the same after each `P(FAR)`; every visit is 1. `back`: a record whose stack left changed twice holds visit 2, every other visit 1. `seed`: its return's digest differs from `back`'s |
| H5 the count rule | `ext`: each column's extension made again by the gate in its own arithmetic is the kernel's by bits; every put-in oxygen stands from 2.5 to 3.5 Å from its nearest oxygen and inside its column's box; every put-in molecule's energy lies inside the record's own range of a molecule against the rest (read 2: −101.30 to −19.91); the 81 columns give nine distinct lists of removals |
| H6 the refusals | `refuse` and `cap`: every return and code; `d_refusals` their number; the digests unchanged by a refused call |
| H7 the hand-down | `heat`: each stack's `K` is the gate's `N(3·n·K_B·T·2^30)` with `T` the `c_temp` of the gate's own leaf; after `P(F2)` each column's temperature by the frame's formula, `(2·K·2^−30)/((K_B·6)·n)` from `d_col`, stands within `2^−30/(6·n·K_B)` of its leaf's `c_temp`, and the nine slabs read nine temperatures 12.5 K apart; the first `d_sweep` frees one record and the second every record with bit 1, and no other |
| H8 the neighbours | after every script pages 1,179 to 1,181 read zero and every byte of `$HND5` that B2 does not name reads zero; the seven shared fragments in the stage are their sources byte for byte; the fold's `hop` script through `m_walk_*` on `kernel_s5h.wasm` gives the fold's pins |
| H9 the table | `probe`: every `d_rec` is right before and after the forgetting; at least 20 of the 2,000 addresses share a first slot with another, by the gate's own `key` |
| H10 the window runs | `back`, `set`, `heat`, `long`: after each drawn return the frames run with no trap and no value that is not finite, and the closest O–O pair of each frame stands over 2.2 Å |

**Planted faults.** Each is one edit of a copy of `src_s5h/9g_hand5.wat`, rebuilt; the first-named gate is red.

| plant | gate that catches it |
|---|---|
| the draw's move `(Pt − Pr)/M` dropped, and the landing's check with it | H2 |
| `lam` from `Kt/Kp`, the momentum's own energy not taken off | H1 (`set`: the landing refuses and each `d_set` returns −1) |
| `tot` reads `V5` without `RELV5` | H2, H3 |
| a composite's `RELV5` written as `v`, not `v − vc` | H1 (the landing refuses) |
| the variate divided by `MASS[s]`, not its root | H1 (`back`) |
| the key leaves out the visit | H1 (`back`'s second return) |
| the key leaves out `Y` | H1 (`set`) |
| the finalizer's second multiplier changed by one bit | H1 |
| removal takes the least energy, not the greatest | H5, H1 (`ext`) |
| the shell's outer bar 3.5 Å made 3.0 | H5, H1 (`ext`) |
| the search's neighbourhood made the 9 columns round | H5 (the gate's own sum), H1 |
| the removal by the seed (`word(k, 1000 + t) mod` the rows that stand) | the match's resolved step (§6), H5 |
| the leaving compare skipped: every leaving stack rewritten | H4 |
| a changed stack's record left as it was | H3 (the cube's totals across `P`) |
| the envelope read as `|n − g| ≤ 5` | H6, H1 (`far`) |
| a stack to the bank keeps its table record | H3 (`thin`) |
| `d_tot` leaves out the bank | H3 (`far`) |
| `d_tot` counts a record whose stack is in the window | H3 |
| the probe stops at the first slot in use | H9 |
| the rebuild after a free left out | H9 |
| `d_heat` with 2.5 for 3.0 | H7 |
| `d_heat`'s leaf taken at level `L + 1` | H7 |
| `d_sweep` frees a record in the window | H7 (the first `d_sweep`) |
| a drawn row's dwell not advanced | H1 (`back`'s frames after the return) |
| a `d_*` function writes page 1,180 | H8 |
| an idle loop of 8,000,000 turns in every draw | the cost (§6) |

## 6. First measurements

**The protocol of the match.** A *member* is a focus and a look. The foci are `(4 + a, 4 + b, 0)`, `a`, `b` 0 to
2, one for each distinct column; the looks are list A, `(512, 512)`, `(128, 896)`, `(896, 128)`, `(256, 256)`,
`(768, 768)`, `(384, 640)`, `(640, 384)`, `(64, 64)`, and list B, `(448, 576)`, `(192, 832)`, `(832, 192)`,
`(320, 320)`, `(704, 704)`, `(576, 448)`, `(960, 960)`, `(0, 512)`: 72 members a list. A member's run: the
opening at its focus; the look; 24 frames; away; a frame; the placement 9,000 stacks along x; the placement back;
the same look; 48 frames. Its reading `o` is four numbers over the molecules with `coarse = 0`: the mean over the
48 frames of their temperature by the frame's formula; and, read at every fourth frame, the hydrogen bonds donated
a molecule (M4's test), the first shell's count (oxygens under 3.3 Å) and its mean distance. The distance of two
readings is `|ΔT|/8 + |Δb|/0.5 + |Δs|/0.5 + |Δr|/0.175`. The cost of two ensembles is the least sum of distances
over the couplings of their members, a member (an assignment; `cost` of `SceneCert.lean` at its least coupling).
`R` is list A with kept members (`m_walk_place`), `R2` list B kept, `D` list B drawn (`d_place`, seed 1), `P` list
B on the planted module (removal by the seed). **Frozen before any drawn run**: `R`, `R2`, and the 400 costs
between the two halves of the 144 kept members under split `t`, the members shuffled by `r_i = word(key(0x73706C6974,
t, 0, 0, 0), i) mod (i + 1)` from `i` = 143 down to 1.

| first measurement | estimate from the scratch draw | bar, written before the run | if missed |
|---|---|---|---|
| The envelope: the kept reference meets M4's bands | `R` 299.83 K, 1.3846 bonds | `R`'s mean temperature within 8 K of 300 and its bonds from 1.2 to 2.2 | the look is not certified: `outside_envelope_refused` |
| The floor: the measure tells a wrong draw from a kept ensemble | `cost(P, R)` 2.3675 against a largest split of 1.2384 | `cost(P, R)` over the largest of the 400 split costs | more members a list, until it does |
| The match | `cost(D, R)` 0.5518; `cost(R2, R)` 0.5964; the splits' 95th of a hundred 0.9440 | `cost(D, R)` at or under the 381st of the 400 split costs in ascending order | the fallback below |
| The drawn return is framed water | `D` 301.63 K, 1.3794 bonds, first shell at 2.9229 Å | M4's three bands, over `D`'s 72 members | the fallback below |
| A placement that draws | by counted operations: 18 words of the generator and about 250 operations a molecule on the fold's 0.45 to 0.79 ms for 81 columns | `set`'s first `P(F2)`, 81 stacks drawn with their extensions made, costs less than one frame of 8 steps timed in the same process | the draw's rows of a record kept beside it while its stack is away |

**The fallback, if the match or the bands are missed at the fold's look**: campaign 149's end. A stack a look has
refined keeps its members: the bank grows from 256 records to a table of members under this brief's addressing
(the same key, a record of 10,288 bytes), and the totals and the draw stay for stacks no look has refined, those
set by `d_heat` and `d_set`. Sections 1 and 3 are then edited to say so, and `S5H_RESULTS.md` records the miss
with its numbers.

**Read with no bar, reported in `S5H_RESULTS.md`:** the cost with the frame's centre 5 Å up and 5 Å down (the
scratch draw: 1.4381 and 1.7364 against 0.6882 and 0.6604), outside the envelope by §3 item 7; `D` less `R2` on
each reading, look by look, with its standard error; the first 8 frames' temperature after a drawn return (the
scratch draw: 308.95 K, settling to 301.37 by the last 8); the fine molecules a look (the scratch draw: 44.3 drawn
against 34.3 kept); the energy the count rule
brings a patch; the time of one search of B6 and of the 81 columns' whole extensions; the stacks of `match5h.mjs`
that left outside the envelope.

## 7. Tasks

1. The referee: `src/water5/draw.rs` (the generator, `tot`, the poses, the energy, the extension, the draw, the
   table, the seven calls and the readings), its scripts, `examples/pin5h.rs`, `pins5h.json`, `pins5h.sha256`,
   `PINS5H_SHAPE.md`, `tests/kernel5h_ref.rs` (H0).
2. The scratch draw against the referee: `draw.mjs`'s rows for `back`'s eight stacks equal the referee's but for
   the ties of the nearest image, or the difference is found and written here.
3. The kernel by hand: `src_s5h/00_memory.wat`, `src_s5h/9g_hand5.wat`, `build_s5h.sh`.
4. `gate5h.mjs`, H1 to H10, with H2's and H3's exact arithmetic.
5. `plants5h.mjs`, the 26 planted faults, each with its list of gates written before its first run.
6. `match5h.mjs`: `R`, `R2` and the 400 split costs frozen in `s5h_runs/` with their digest; then `D` and `P`.
7. `step_time5h.mjs` and the cost's read.
8. Two runs of the gate, `S5H_RESULTS.md`, the CI block, the register's statement.
9. The root documents' lines (`CAMPAIGNS.md` campaign 149, `BUILD_MODE.md` §10 item 4, `PRIOR_ART.md` rows for the
   published methods of §2), the pull request and the merge.
