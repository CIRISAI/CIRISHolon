# Brief 9: the molecule's law from the atom's tier, six columns of its seven

Build mode (the research lead's word of 2026-12-23: "We can stop pre-registering stakes etc... since we know it works,
we are in build mode"). This file is the capability's basis, its exact build and its tests. It is edited in place as
the build learns. Nothing of the build stands when it is first written; three trial copies of the module's text, typed
from Part 4 by checkers, are scratch (§2). It is proposed as item 7 of `BUILD_MODE.md` §10; the queue's line is the
research lead's and is not written here. The research lead's words of 2026-12-25 open it: "We need to migrate from
waters constants to constants as remainders from the walks tier below, maximally using the kernel", and, asked whether
to write the brief that closes the cut between the atom's tier and the molecule's, "Yes, write the brief for closing
the cut".

**In short.** The kernel's water molecule becomes a record in a bank, and one call lays a record into the tables the
step reads. Record 0 is TIP3P, and the module boots on it: no number of water that the kernel, the clock, the phases,
the flow or the page runs on changes with this build. Record 1 holds the atom's tier's shape and charge for the same
molecule, and six of the seven columns in which the engine's record keeps the energy between two molecules: the field
of the charges, three walls that push two sites apart and two contacts that draw two sites together. Its masses are
the nucleus's declared rows, its cut is declared and its step is TIP3P's. The build shows that the kernel computes the
engine's own numbers for five of those six on 65 pairs of molecules. The sixth, the field, is cut off in the kernel
and not in the record, and it agrees once the gate's arithmetic takes the difference out. The build shows nothing of
water. The seventh column, charge transfer, is the next brief's. Without it record 1 is not the tier's law: it holds
no hydrogen bond, and no property of water is read under it. The cut between the two tiers closes with that column and
not with this brief.

**What is asked of the research lead**, before any code of the build:

| the question | taken here | the other choice |
|---|---|---|
| which tier "the walks tier below" names (**Where it stands**) | the atom's, the register's `tiers.chemistry`. No number of record 1 is taken from the walk, and none is a remainder that the tier's row owes upward | the tiers under the atom: the hadron's and the nucleus's tables derived first. Of record 1 they hold the two masses alone, and the path to them is gated at GF2, the hadron box (`TIERS.md`). This brief then waits for them |
| ahead of the scaffold's order, or in it (§3 item 17) | ahead: this part of S5e's swap goes before S5c and S5d | in it: S5c and S5d, then S5e whole. The kernel's molecule stays TIP3P until then |
| one brief or two (§3 item 1) | two: six columns now, and the seventh, the charge-transfer table, next | one, with all seven: the cut closes in this build, and nothing ships before the table's spline stands |
| the test of the swap (§3 item 17) | the kernel's law 1 against the engine's record of it, and the referee's against the engine itself. Nothing is read against TIP3P | the scaffold's, "certified against the input it replaces": a property of water under law 1 beside the same one under law 0. It needs the table |
| S5's water text (§3 item 10) | a fork of five edits. Two water texts stand | the five edits in S5's own file. One text stands. The eight older modules, two of them the published page's, change and are pinned and read again |
| where the solves are made (§1) | in the engine. The kernel evaluates | a solve typed into the kernel |
| what record 1 holds (§3 items 2, 6, 7, 14 and 16) | the gas-phase shape; S3's masses; the field cut off at 14 bohr; the label DECLARED on the walls' and the contacts' rows and on every mark drawn, and not on the charges' rows; a step of 2.5 fs | the liquid's mean shape, which needs a second set of dimers; the natural mix's masses; the lattice sum, which needs a new term and a ledger pass; each of the three labels the other way; the engine's own step, 0.407 fs, 6.1 times the steps a picosecond |
| the bench's unread measurements, item 6 of the queue (`S5K_RESULTS.md` says which) | the build does not wait for them. The research lead rules when they are run: on TIP3P now and again under the whole law, or once, under the whole law | the build waits until they are read on TIP3P. The research lead's word of 2026-12-24 put item 6 first: "it requires item 6 done so everything comes from the walk" (`BENCH.md`) |

The push of this brief and of its scratch programs waits on the research lead's word (§7 task 1). At the ship the
research lead rules on the queue's line, the root documents' lines and the pull request to main (§7 task 8), and on
the word `TIERS.md` keeps of the contacts (§6). How the table is served is the next brief's question (§3 item 1).

**Where it stands.** Items 4, 5 and 6 of the queue are open. Item 6's bench is built; its measurements are on law 0,
TIP3P, and this brief reads none of them. A row of that bench from the atom's tier needs the charge-transfer table and
then the bench's measurements made under the whole law. The tier below the molecule is the register's
`tiers.chemistry`, `TIERS.md`'s row atom → chemistry. What that row carries upward is "exact FCI cores; the derived
force law (charges, walls, contacts, charge transfer as a table)". Under "the remainder owed upward" the same row
names "the seam: three-body dispersion" and "charge transfer, the sixth channel". This brief carries neither: the
first of that row's remainders to come up is the table, in the next brief. Of the force law the shape and the charge
are the engine's full-CI solve of one water molecule in a minimal basis on declared nuclei. The table is the
difference of two solves of two molecules, one with the transfer and one without it. The walls are exponentials that
the record took by weighted least squares from energies the engine computed for dimers. The contacts are exponentials
taken the same way "on the map's remainder after the table" (`ct3/wall_ct3.json`): what the field, the walls and the
table leave of the dimers' energies. The H-O contact's amplitude is then held to the largest that the record's test of
a bounded law takes (`CT3_RESULTS.md`, C1). No number in the law is taken from the walk. `TIERS.md` §5 does not
license "that any tier's LAW is shared with another (each is forced by its own view)". This brief claims no shared
law: it lays the numbers of the atom's row into the molecule's tables. It reads "the walks tier below" as that row.
Whether that row is the tier those words name is the research lead's to say. `COMPARE0_RESULTS.md` reads the largest
error of this law as its Hamiltonian's and names "a larger basis" as the next step: "more work on the law buys nothing
a reader outside the programme would credit". This brief lays the law in the kernel and changes no number of it. A law
of this form from a larger basis is one more record.

## 1. What it does

The kernel's water molecule is TIP3P's. Its shape, its charges and its pair law are a fitted model's numbers and its
masses are the natural mix's, declared. All of them are written in the kernel's text and its boot tables. The atom's
tier holds a law of its own for the same molecule: the shape and the charge from the engine's full-CI solve of one
molecule, and what two molecules do to each other as seven columns of a record of 65 dimers. The first column is the
field of the charges. Three are walls, for O-O, H-O and H-H, and two are contacts, for H-O and H-H; this brief calls
these five the seam columns. The seventh is the charge-transfer table. This capability makes the molecule's law a
record in a bank, with one call that lays a record into the tables the step already reads. Record 0 is TIP3P. Record 1
holds the atom's tier's shape, its charge and the first six columns. Under record 1 the kernel reprints the engine's
record of those six, column by column, on the 65 dimers. The five seam columns reprint as they stand. The field
reprints once the gate's arithmetic takes out the cut's shift and the record's far term (E5).

**Who computes what.** The engine solves one molecule for the shape and the charge, and computes for dimers the
energies that the record's walls and contacts are taken from. The masses are S3's declared rows. The radius at which
the walls and the contacts are cut off, and its band, are LIQUID-1's declared ones. The same radius for the field is
declared here (§3 item 7). The step is law 0's word. `pin5l.rs`, the referee's program, writes the shape, the charge,
the walls, the contacts, the cut and the band into the bank from the engine's own files and functions, and beside them
the step and each site's `(Z, A)`. The kernel holds the bank, reads record 1's masses in S3's table by that `(Z, A)`,
multiplies by the unit words, forms the total mass and the H-H length, and evaluates the law at every step. The
research lead's words ask for the kernel at its most. Here the solves stay in the engine, as those of S4's derived
curve do (`pin4.rs` writes it): the scaffold keeps "the offline table generators (the exact solves)" in Rust
(`engine/SCAFFOLD.md` §9). The other choice is a solve typed into the kernel. One molecule's solve gives the shape and
the charge alone; the walls, the contacts and the table need the dimers' energies too. The choice is the research
lead's.

**The regime of record 1**, stated once and meant at every number of it below: the full-CI solve of one water molecule
in STO-3G; one fixed charge a site, the charge that reproduces that molecule's dipole; the molecule rigid at the
gas-phase pin, the shape at which the engine's own energy of one molecule is stationary, O-H 1.9435738400 bohr and an
angle of 96.7579°; two molecules at a time; six pair columns, without the table.

- **The demo.** `law5l.mjs nodes` prints the kernel's energy of each of the six pair columns for each of the 65 dimers
  of `compare0/served.json` beside the record's print, in hartree, the field's with the shift and the far term taken
  out by E5's arithmetic, with the count that agree to the print's last figure. `law5l.mjs words` prints every word of
  the molecule under both laws with its source.
- **Exports.** `l_law`, `l_dimer`, `l_exp`; the readings `l_now`, `l_off`, `l_refusals`, `l_why`, `l_digest`.
- **Law 0 is the kernel as it stands.** The module boots as law 0 with every table byte the bench module's. S5's,
  S5b's and S5r's gates, the flow's and the bench's read law 0 on the new text as on the old, but for the tests each
  holds of its own module's bytes, memory and exports (E2). No test of this brief runs the mesh's, the walk's, the
  clock's, the phases' or the price's gate on it.
- **Any law of this form.** A law is 320 bytes: a rigid molecule of three sites, one charge for the first site and one
  for the other two, Lennard-Jones on the first site, and under one switch a wall for each pair of species, with a
  contact beside it for H-O and for H-H. A third law of this form is a third record. No call changes for it.

Not in this capability: the seventh column, the charge-transfer table (channel 6; the next brief). Without it record 1
is not the tier's law; §2 says what the six columns are without it and §3 item 1 what the table needs. Also not here:
the three-body and higher terms, which the tier's row prices at its seam (the seam columns here are the walls and the
contacts); polarisation (`field.rs`: "Polarisation and the charges' geometry dependence are FIELD-2, not claimed
here."); the flexible molecule and its handoff (`replace0`); the lattice sum; a bench row under law 1 (under a law
without the table no liquid and no heat is read, and of the ice column its static energy alone, B13); a derived table
of a hadron, a nucleus or an atom; the clock's, the phases' and the flow's own numbers, which stay as they are.

## 2. Basis and justification

Scratch runs sized this brief. Their programs and logs are `s5l_runs/scratch/`. `lib.mjs` holds the bank's two
records, `l_law`'s arithmetic (B4) and a mirror of the kernel's force pass with kind 5 added (B6). `s1_law.mjs` and
`s2_column.mjs` read the law on it. `s3_step.mjs` is a stepper of the scratch's own on the mirror's forces.
`s4_kernel0.mjs` reads the bench module at law 0. `s0_charge/` and `s5_engine/` are Rust programs on the engine's own
`holon-render`. The mirror at law 0 equals `kernel_s5k.wasm`'s own `m_e_pot` by bits after `k_column` on columns of
240, 600 and 1,200 molecules. Each number below is one scratch reading, an estimate before any run of the build. In
this Part and in Parts 5 and 6 `u` is the rounding unit, `2^-53`; in B6, and where a pair's `u` is named, it is S5's
sum of that pair's energy; a mass's u is the atomic mass unit. `p4`, `p5`, `rs`, `sw`, `dsw`, `uu` and `ds` are B6's
words, and the masks' order is `nodes`' (B12). No kernel of the build stands when this is written. Three checkers of
this brief each wrote a trial copy of the module's text from Part 4, none with another's. Copies a and b are of
earlier texts of Part 4. Copy c is of this one but for corrections of its wording, and its first build gave the other
two's bits. The copies part in one place that no script reads: a and b read S3's rows to the tenth at the most, and c
to that table's own `count`, as B4 now says. `trial/` holds them: each copy's memory text, its `9k_law5.wat` and its
fork as the difference from S5's text, copy c's with the comments of B5 item 5 but for five places that the item has
named since (the entry `Read but owned by others` and the notes over `$m_mass`, `$m_mtot`, `$m_shake` and
`$m_water0`); the ten scripts of B12; `trial.mjs`, which writes the table fragment from `lib.mjs`'s records and
`served.json`, builds the copies and reads them; `cost.mjs`, which times their step; and the three logs, one of them
an earlier timing of copies a and b. The copies are scratch. They are not the build, and no number of theirs is a
first measurement of §6.

| what the build stands on | number | where |
|---|---|---|
| The atom's tier holds the molecule's law as a record: rigid units at the pin, a field of point charges, three walls, two contacts and a table | "MEASURED; derived, not fitted; `2.10` mHa RMS against the exact answer of its own minimal-basis Hamiltonian, in sample on the sixty-five geometries it was built from, which is not an accuracy claim; MB-pol stands `7.06` mHa from that same answer (`COMPARE0_RESULTS.md`); behind the fitted state of the art, by design" | `TIERS.md`, the row atom → chemistry; `conformance/water_observatory/ct3/wall_ct3.json`, `compare0/served.json` |
| The record's regime | "Do not read this as chemistry. STO-3G throughout."; "The truth is STO-3G. Every error above is against a full CI solve in the MINIMAL basis." | `EMBED_PREREG.md`; `COMPARE0_RESULTS.md` |
| The scaffold names this swap, its test and its order | "one declared table at a time replaced by a derived one, each swap certified against the input it replaces; the hadron and nucleus tables first"; "The swap of `replace0`'s law for TIP3P is S5e's, certified against the input it replaces." | `engine/SCAFFOLD.md`, the kernel's stages and the S5 stake's decided items |
| What the scaffold rules out, and what it leaves | of `replace0.rs`, 128 flexible waters on the served law: "That law is not one a hand-written kernel can reprint at a scene that a gate can run"; "What `replace0` measures, the flexible-to-rigid handoff, needs the flexible law first."; "S5 carries the rigid molecule, which is the coarse state `replace0` hands to." The record's 65 dimers are two rigid molecules each, and a gate lays one in one call | `engine/SCAFFOLD.md`; `compare0/served.json` |
| Law 0's record through `l_law`'s arithmetic is the boot's bytes | the 25 doubles that B4's items 1 to 4 and 6 write, 25 of 25 by bits: `sinh`, `cosh`, `x6`, `x12`, two charges, the COULOMB row's six, the LJ row's six, three masses, their total, three constraint lengths | `s1_law.mjs` (2), on `kernel_s5k.wasm` |
| The charge is the engine's solve | `q_h` = 0.23138037211511797 e (bits `0x3fcd9ddf3d95dae0`, the same bits from two builds), "One full-CI solve of 441 determinants", "derived from the engine's own density — the dipole-exact charge of the isolated monomer at EMBED-1's pin"; it prints the record's 13 figures, `2.313803721151e-1`; that print parsed back lies 647 units in the last place under the solve | `s0_charge/`, `s0_charge.txt`; `s5_engine.txt`; `holon-render/src/field.rs` |
| The molecule under law 1 | masses 15.9949146196 and 1.00782503207 u, S3's rows of oxygen-16 and hydrogen-1 ("ATOMIC mass of the isotope", every row declared), together 18.010564683739997 u; O-H 1.0284949838352335 Å and H-H 1.5377109619312077 Å, an angle of 96.758°: the pin, 1.9435738400 bohr and 1.6887434037 rad in `field.rs`, the stationary geometry of the engine's monomer (`embed/pins.json` holds it at thirteen figures, with gradients of 1.9e-7 along the length and 1.1e-7 along the angle in size, the file naming no unit); charges −0.46276 and 0.23138 e, a dipole of 1.518 D | `s1_law.mjs` (3); `SPEC_S3.md` |
| The pair law's words in the kernel's units | COULOMB 1389.3545764464154 kJ/mol Å (law 0's 1389.354576 lies 3.2e-10 of it under); the cut 7.408480952642 Å, the switch from 6.350126530836 Å; wall O-O 2,489,101.6 kJ/mol at 4.5353 an Å; wall H-O 59,299.68 at 4.1574 with contact −46,323.48 at 4.4598; wall H-H 4,004.008 at 3.3070 with contact −1,956.302 at 4.4220; the largest exponent the tables hold, a rate times the cut, 33.6 | `s1_law.mjs` (3) |
| Which program formed each print of the record | the five seam columns are the harvest's own sums on the centres' doubles, with no offset; the record's gate `g_c1` holds their sum, with the table's column added, to the engine's `e_seam` within 1e-10 hartree; `served_field` is the engine's `Sim` on centres moved by (15, 15, 10) bohr, less the same sum with the acceptor 40 bohr along x. The record's 65 rows are the 64 nodes of the map, the dimers that the table and the contacts are made from, and one dimer held out of both. `COMPARE0_RESULTS.md` says "Sixty-four of the sixty-five are the served law's own fit set", where `TIERS.md` says "the sixty-five geometries it was built from". The 64 rows of the map hold centres that are decimals of ten places; the held-out row's were formed by the harvest, the program that wrote the record, and are printed to ten places | `holon-render/examples/compare0_harvest.rs` |
| On the 64 rows of the map the five seam columns reprint to the record's last figure, and the field on 63 | each of the five seam columns lies within half a unit of the print's 13th figure on 64 of 64 rows (0.460 to 0.496 of a unit at the most), at most 0.811 of E5's bar; the field lies within E5's bar on 64 of 64 (0.370 of it at the most), within half a unit on 63 and at 1.374 units on one, where nine terms of both signs sum | `s1_law.mjs` (4) |
| The columns add up | with none of the six left out, a dimer's energy is its six columns added in the masks' order within 0.97 `u` of the 26 terms' sizes summed, on the 65. | `s1_law.mjs` (4) |
| The held-out row reprints to its centres' ten decimals | its five seam columns lie within 2.2e-11 to 4.2e-11 of each print, at most 0.103 of E5's bar; its field at 0.009 of its bar | `s1_law.mjs` (4) |
| The kernel's units and exponential change nothing a print shows | the same five columns in the record's own units with the host's exponential: within 0.499 of a unit on the 64 rows. S4's exponential against the host's on the 1,105 kind-5 arguments of the 65 dimers (21.433 at the largest): 96 differ, each by one unit in the last place | `s1_law.mjs` (4) |
| **The engine's own `Sim` gives B6's bits** | `Sim` built by `compare0_harvest.rs`'s calls with its six atoms at the table's own doubles, the seam's `r_cut` 14.0 and its table off, against B6's lines in Rust with the unit words 1.0 and the host's exponential: `e_seam` is the lines' sum by bits on 65 of 65 dimers and on 603 of 603 placements of E0 (e), `linear_R2.9` with its acceptor moved 2.00 to 14.00 bohr along z by 0.02 and two corners of the switch, for each of the five seam columns alone and for the five together. A site pair stands in the switch's band on 102 to 300 of the 603. A `Sim` takes centres under zero, and a `Sim` whose atoms are moved gives the bits of one built new, 15 of 15 a column | `s5_engine/`, `s5_engine.txt` |
| The engine's `Sim` prints the record again | with the harvest's own offset and far term and the record's law, which has no cut: the field is the print's 13 figures on 64 of the 64 rows of the map, and the five seam columns on 64, 64, 62, 64 and 64 of 64. The two that differ stand 0.504 and 0.515 of a unit off: a seam print is the harvest's own sum, and the record's gate holds a row's total, the table's column with it, to the engine's within 1e-10 hartree (9.0e-16 at the most). The held-out row stands 24 to 136 units off in every column: its centres in the record are prints of the harvest's doubles | `s5_engine.txt` (1) |
| The switch is exact past the cut and smooth through it | the largest site distance of the 65 dimers is 4.847 Å, under the switch's start, so the map reads no switch; `linear_R2.9` with its acceptor moved 2.00 to 8.00 Å along z by 0.01 Å has a site pair in the switch's band on 315 of 601 placements; its energy and eighteen forces are +0.0 by bits from 5.54 Å on; the force along z is the energy's slope within 0.077 of E6's bar. At two more placements the O-O pair stands 1.0e-6 Å over the switch's start and 3.0e-7 Å under the cut: `sw` is 1.0 by bits at the first and +0.0 by bits at the second | `s1_law.mjs` (5), (6) |
| The field's cut | the kernel's field, shifted force at the cut, against the record's open sum: at most 0.419 kJ/mol on the 65 dimers (`twist_R2.7_t180`); the record's far term, the acceptor at 40 bohr, at most 0.0067 kJ/mol | `s1_law.mjs` (4) |
| **The six pair columns alone hold no hydrogen bond** | by the record's own prints the six summed stand 12.37 mHa RMS (32.48 kJ/mol) from the exact answer on the 65 rows, where the seven stand 2.10; the largest miss is 135.77 kJ/mol, at `linear_R2.3`. The six are under zero on 8 of the 65 rows, the exact answer on 37, those 8 among them. On the 38 rows whose oxygens stand 3.0 Å apart or nearer the six are over zero on all 38, the least +3.53 kJ/mol, and the exact answer is under zero on 20. The six's lowest is −3.884 kJ/mol, at `linear_R3.7` (O-O 3.700 Å); the exact answer's lowest is −18.597, at `tilt_R2.9_t60`, where the six read +12.543. With the table's column the lowest is −21.101 kJ/mol, at `tilt_R2.7_t60` (the six 35.438, the table −56.539, the exact answer −18.244). The table's column runs from −105.2 to −0.19 kJ/mol. The record says why: the two contacts are "CT-3's C1, re-fit on the map's remainder after the table", and at the held-out dimer "E_CT as a share of the remainder `E_CT/(E_exact − E_HL)`" is "**92.1 %**", "the highest in the programme's table" | `s1_law.mjs` (6); `ct3/wall_ct3.json`; `CT3_RESULTS.md` |
| Each seam slot pushes apart at every distance | a contact over its wall, `r` in bohr: H-O 0.7812·exp(−0.16·r), H-H 0.4886·exp(−0.59·r); each is under 1 from `r` = 0 on, and so is the ratio of their slopes (0.838 and 0.653 at `r` = 0), so each slot's energy is over zero and falls with distance | `s1_law.mjs` (6) |
| The bench's ice column under the pair columns | laid at side 22.0 Å and rise 7.62 Å, 1,200 molecules, static: +60.68 kJ/mol a molecule (field −25.12; walls O-O 22.41, H-O 103.15, H-H 8.73; contacts H-O −48.17, H-H −0.32) against law 0's −44.79. Over sides 22 to 34 Å, the rise `side·√3/5`, its lowest static energy is −6.18 kJ/mol a molecule at 29.5 Å, 0.0135 molecules a cubic Å against 0.0325 at side 22.0 Å | `s2_column.mjs` |
| What a pass costs under law 1 | the column laid at side 22.0 Å: 69,270 pairs of molecules inside `R_MOL` = 9.4655 Å against 38,670 inside 7.9144 Å; 272,793 site pairs inside the cut against 151,223, 1.80 times; 517,116 exponentials. The mirror's pass in Node, scalar lines and the host's exponential under both laws: law 1 over law 0 reads 1.53 to 1.87 in five processes, the median 1.63 | `s2_column.mjs` |
| The least box | one image a pair of molecules needs a side of `2·R_MOL`: 18.931 Å under law 1, 15.829 Å under law 0 (16.8 Å with scene 5's three types). S5's scenes 0 to 5 are 18.631 Å across and scene 6 is 55.893 Å | `s1_law.mjs` (3); the scene tables of `kernel_s5k.wasm` |
| SHAKE reaches law 1's lengths from the scenes' TIP3P sites | on `kernel_s5k.wasm` with type row 0's masses and lengths written law 1's in the instance: `m_init(1, fnv1)` and `m_init_m(6, fnv1)` are taken, and the worst `abs(d·d − s·s)/(d·d)` over 432 and 3,888 constraints is 5.14e-13 and 5.21e-13 against SHAKE's bar 1e-12 | `s4_kernel0.mjs` (1) |
| The framed balance at law 0, by `frame1`'s calls | with `D = m_energy − m_work` and `D0` its value just before a half's first frame, the unframed half stands 22.7 kJ/mol off `D0` at the most over its sixteen frames and ends with an `m_e_kin` of 1,955. Under a frame of half 4.0 Å: 215 transitions, 4 ledger rows, the sizes of `q` summed 5,064 kJ/mol; `m_work` is the ledger's sum by bits at 16 of 16 frames; `D` stands 8.9 kJ/mol off `D0` at the most, and 0.199 of FM5's bound at the most. Read from `l0_5`, which `k_column` sets, the same frames read the bath and not the frame: the sixteen bathed steps leave 156.9 kJ/mol before the first of them. Under a frame of half 7.375 Å no molecule crosses: 0 transitions, 0 rows | `s4_kernel0.mjs` (2) |
| A NaN in the bath at law 0 | `m_advance(1)` four times and `k_steps(4)` do not trap; `m_e_pot` is a NaN from the second step on. `m_frame(1)` traps, in S5's own lines | `s4_kernel0.mjs` (3) |
| **Three trial copies of the module, each written from Part 4 without sight of another, hold the same bits** | 1,240 records of 23,832 words a copy over the ten scripts of B12, 0 of them unlike, and the whole memory the same at each script's end. On each copy the energy and the eighteen forces are the mirror's by bits at the 455 dimers of `nodes` and the 603 placements of `sweep`, and `refuse` answers as B12 lists it. At law 0 `gate5k.mjs --no-cost` reads every test green but K8 on each copy, and `gate5r.mjs --no-cost` reads 6 of 6 on S5's folder with each copy's fork in it | `trial/trial.txt` |
| The drift of the energy under the pair columns, by the scratch's own stepper | 240 molecules of the column, periodic across and open above and below, 8 ps with no bath from one settled state, the least-squares slope a molecule. Law 1 at 60 K, side 29.5 Å: +2.5e-6 kJ/mol a ps at 2.5 fs, −4.7e-6 at 2.0, −2.7e-7 at 1.0, +8.1e-8 at 0.5, +1.7e-7 at 0.4. Law 1 at 300 K, where the slab flies apart (oxygens from −61 to 67 Å after 4 ps): +3.8e-5 at 2.5 fs, +2.8e-5 at 2.0, +5.4e-6 at 1.0, +5.5e-7 at 0.5, +5.7e-7 at 0.4; laid at side 24.0 Å, +1.4e-5 at 2.5 fs, +6.3e-7 at 0.5 and +3.9e-7 at 0.4. Law 0 on the same stepper, side 22.0 Å: −1.7e-4 at 2.5 fs at 300 K and −1.6e-4 at 60 K; the kernel's own reading of law 0 is −0.00022 at 2.5 fs and 300 K. The stepper's SHAKE takes 38 sweeps at the most under law 1 and 50 under law 0 | `s3_step.mjs`, `s3_step_*.txt`; `BENCH.md` |
| The carriers' hydrogen is not S3's | `sim.rs` moves a hydrogen of 1837.152 electron masses, 1.0078246772 u; S3's row of hydrogen-1 holds 1.00782503207 u, 3.5e-7 of it over | `s1_law.mjs` (3) |
| The engine's rigid clock | "Steps per period of the fastest retained mode, the fine clock's own `64`."; in `replace0`'s run that mode is the rotation, `rigid_clock_omega_rotation` 5.835407914e-3 rad an atomic unit of time, a period of 26.045 fs, and the clock's step is 0.407 fs (that run's rigid arm took 0.395 fs, a whole number of steps a reading). A step of 2.5 fs is 6.1 of the clock's and 0.5 fs is 1.2 of it. That run's law is the whole law, with the table | `conformance/water_observatory/replace0/run.json`; `holon-runtime/src/clock.rs` |
| The table serves one reading a pair of units, by the argmin or by the blend | "`CtServe::Blend` is the declared replacement — the same four contacts WEIGHTED rather than ranked, with the full two-term force — and it is selected on the TABLE, so every record written under the argmin still reads the argmin, bit for bit."; in a box of 128 waters over 2,000 counted frames the drift peak is 4.984881116e-6 hartree under the blend, 1.0561 of the same box with channel 6 off, and 6.584681837e-3 under the argmin, 1395 of it (the note's table prints 1394.6); on the 64 nodes the blend stands off the argmin by "Worst `1.499839e-5` Ha at `twist_R2.7_t120`". The record's own word on the liquid is "what does not stand for a liquid is the argmin". The record's 65 prints are the argmin's | `holon-render/src/sim.rs`, the seam's own comment; `liquid2/DRIFT_NOTE.md`; `CT3_RESULTS.md` |
| The seam's cut is LIQUID-1's | "the seam terms are cut off by a smooth switch at a DECLARED radius inside the half-edge"; "LIQUID-1's `r_cut = 14.0` bohr, `r_on = 12.0`"; "it is applied to the SEAM terms only: the tables inside a unit are untouched, the field is the lattice sum and needs no cutoff". The law's file holds `r_cut` 0: the 65 dimers were printed with no cut | `LIQUID1_AMENDMENT_2.md`; `ct3/wall_ct3.json` |
| A term taken to zero over a band by a smooth step | "The switch is the ordinary truncation of a periodic force field (Allen and Tildesley, Computer Simulation of Liquids, §5.2), credited"; the polynomial `1 − 10x³ + 15x⁴ − 6x⁵` is one minus Perlin's fade | `LIQUID1_AMENDMENT_2.md`; Perlin 2002 |
| A wall `A·exp(−b·r)` between closed shells | the form is published | Born and Mayer 1932 |
| A pair law of water from computed dimer energies: point charges and exponentials | the method is published | Matsuoka, Clementi and Yoshimine 1976 |
| Law 0 | "TIP3P is a fitted model, Jorgensen et al. 1983" | `engine/SCAFFOLD.md` |

The papers named are not read in this session: their hosts are outside its network. Each credit is checked against its
paper before `PRIOR_ART.md` takes it at the ship (§7 task 8).

No theorem of the spine is used. Kind 5 enters S5's pass, S5's ledger closes over it as it stands, and the bars of the
reprint and of the forces are derived below and in E6.

**The arithmetic that sizes it.** *The units.* The kernel counts in Å, ps, u and kJ/mol; the record counts in bohr and
hartree. A record of the bank carries its two unit words and the kernel multiplies: one hartree is 2625.499639479163
kJ/mol (`compare0/references.json`, the `value` of its `hartree_kj_per_mol`) and one bohr is 0.529177210903 Å (the
engine's `BOHR_ANGSTROM`). An amplitude `a` becomes `a·E`, a rate `b` becomes `b/L`, a length `r` becomes `r·L`, and
the field's constant 1 becomes `E·L`. *The exponent.* A wall of rate `B` at a distance `r` takes `exp(−B·r)`. The
tables are refused unless every rate times the cut is 700.0 or less, and a site pair inside the cut has a distance at
or under the cut, so the argument lies from −700 to 0, where S4's routine keeps its form. Law 1's largest is 33.6.
*The amplitude.* An exponential of an argument at or under zero is 1.0 at the most. The tables are refused unless
every amplitude is 1.0e300 or less in size, so a wall's term and a contact's are each 1.0e300 at the most and their
sum is finite. The rules hold the energy finite and not the force: at the largest words they take, `dsw·uu` passes the
doubles for a band `p5 − p4` under 2.0e-8 Å, and at law 1's cut `ds/rs` does for two sites under 1.0e-6 Å apart. Two
sites at one place, which a shift of `l_dimer` can lay, read `1.0/0.0` and `0.0·inf` in S5's own COULOMB lines, and
`m_e_pot` and those sites' forces are NaNs. Law 1's own words keep both finite at 1e-101 Å and over, and no `l_dimer`
call of a script lays two sites nearer than 0.69 Å. *The reach.* A site pair inside the cut has its oxygens within
`R_MOL = RC + 2·ext`, `ext` the O-H length: 7.4085 + 2 × 1.0285 = 9.4655 Å. *The reprint's bar.* A print of 13 figures
holds the harvest's sum to half a unit of its last figure. The kernel's sum and the harvest's each stand off the exact
sum of the same decimals by their roundings. A coordinate of size `C` = 4.4074 Å or less carries `2·u·C` (its parse
and its product with the unit); a component of a displacement carries two coordinates' and its own, `6·u·C`; a
distance of 4.847 Å or less carries three components' and its own operations', under `13.2·u·C`. A wall of rate `B`
moves by that distance times `B` of itself, by `3·u·(B·r)` more for the rate's two roundings and the exponent's
product, 64.3 `u` at the largest exponent, and by 10 `u` for the amplitude, the exponential, their product, the sums
and the division by the unit. In each of the five columns that is under `((16·B·C) + 32)·u`, the form E5 takes. A
column's terms are of one sign, so it holds for the sum. With `B` 4.5353 an Å it is 352 `u` a sum, 3.9e-14 of the
number, 0.39 of a unit of the 13th figure at the most. *The field's bar.* A field term `qq/r` moves by `abs(qq)/(r·r)`
times its distance's rounding and by `16·u` of its own size for its operations. The kernel's distance is formed from
coordinates of size `C` and carries `16·u·C`, and so does the gate's own, which enters its shift. The engine's is
formed from centres moved by 15 bohr, of size `Ce = C + 15·unit_l` = 12.345 Å, and carries `16·u·Ce`; its far term's,
55 bohr out, `Cf = C + 55·unit_l` = 33.512 Å, carries `16·u·Cf`, and the gate's own far sum carries the same. *The
work.* The 65 dimers under seven masks are 455 layings of two molecules. A step of 1,200 molecules at the laid
column's density takes 517,116 exponentials.

## 3. Choices made here

Each is the research lead's to overrule.

1. **The molecule and the six pair columns now, the table next.** The record prints seven columns a dimer. Six are
   sums of terms of one distance between two sites, the field, three walls and two contacts, and enter the kernel's
   pair loop as term kinds. The seventh is channel 6 of the engine's six (`channel.rs`), the charge-transfer table:
   one reading a pair of molecules on five atoms, chosen or weighted by the pair's four H-O contacts. Its brief needs
   a term on a pair of molecules in the pass, TERM5's last free row, a spline with its gradient in the kernel's
   arithmetic, and the research lead's choice between the argmin and the blend. §2 states what the six are without it.
   The other choice is one brief that holds all seven columns. In two, the units, the exponential, the ledger and the
   reprint are tested before the spline is written, and the first module that ships does not hold the tier's law. In
   one, nothing ships before the spline stands, and the first module that ships holds it.
2. **Rigid, at the gas-phase pin.** The molecule's tier carries "the rigid unit: six degrees of freedom (mass,
   momentum, orientation)" (`TIERS.md`), and the record's 65 dimers are two rigid monomers at the pin. The liquid's
   own mean body in `replace0`'s run is 1.964216234 bohr and 1.658880900 rad, 1.0394 Å and 95.05° ("the lift's body is
   built from it, not from the gas-phase pin"). A law at that body is a third record of the bank and a second set of
   dimers, and is not made here.
3. **A bank and a call; law 0 at the boot.** The tables and four constants of the text hold one law at a time. `l_law`
   writes them from a record whose 320 bytes are hashed. No older pin, script or gate moves, and law 0 comes back by
   the same call, bit for bit.
4. **The unit words are the record's own.** `unit_e` is the `value` of `compare0/references.json`'s
   `hartree_kj_per_mol`. `unit_l` is the engine's `BOHR_ANGSTROM`, by which the engine itself lays a box in Å. The
   same file holds a bohr of 0.529177210544 Å, 6.8e-10 of it under the engine's. The hartree that keeps law 0's
   COULOMB word by bits is 2625.49963863556 kJ/mol, 3.2e-10 of it under. Each is one word of the record.
5. **The charge is the solve's double.** The referee calls `water_charge_at_pin()`. The record's print of 13 figures
   is a print of that double and is not parsed.
6. **Masses from S3's rows, by (Z, A).** The molecule is oxygen-16 with two hydrogen-1. S3's rows are atomic masses of
   the isotopes, every one declared; no mass is derived. Law 0's 15.9994 and 1.008 u are the natural mix's, declared,
   and stay law 0's own words. The engine's carriers move a hydrogen 3.5e-7 of its mass lighter (§2); the kernel takes
   the nucleus's row. The natural mix's masses are the other choice: `(0, 0)` for a site's `(Z, A)` in the record, and
   its mass in the declared word. Law 0's molecule of 18.0154 u is 2.7e-4 heavier than law 1's. The masses enter the
   motion and the push of a wall of the scene on a molecule's centre. No dimer meets such a wall (item 18), so no
   number of the reprint moves with them.
7. **One cut: LIQUID-1's 14 bohr with its switch from 12 for the seam; the field by shifted force at the same
   radius.** S5 holds one cut a site pair. The seam's cut is LIQUID-1's declared radius (its Amendment 2). The record
   of 65 dimers holds none (§2). The field's cut is declared here: shifted force, S5's form for a pair of charges. The
   engine takes the open sum on a dimer and the lattice sum in a box; the scaffold's row 10 "needs `erfc` and a
   reciprocal-space sum", a term with no pass over pairs of molecules, which owes a ledger pass of its own. The
   shifted-force field stands 0.419 kJ/mol at the most off the open sum on the 65 dimers, and the reprint takes the
   shift out by the gate's own arithmetic. The other choice is the lattice sum, the field the engine takes in a box:
   the kernel then gains a term and a ledger pass. With the cut, a later reading in a box under the whole law differs
   from the engine's by the field past 14 bohr and by the shift inside it.
8. **Kind 5: two exponentials under one switch, one row a species pair.** A wall and a contact of one pair share a
   distance, a switch and a row. Rows 4, 5 and 6 hold O-O, H-O and H-H. Row 7 is left for the table.
9. **The exponential is S4's, written into the pass.** The pair loop holds no call: "With a call in the loop, taken or
   not, the step measured slower" (the text's own note; `S5B_RESULTS.md`). S4's table stands at its own address by its
   own fragment, unchanged, and `l_exp` gives the gate the same bits. The scaffold asks for "one kernel routine with
   one Rust mirror" (`engine/SCAFFOLD.md` §2). This module holds the lines in two places: in the pass, where each
   trial copy writes them out twice, for a wall and for a contact, and in `l_exp`. One Rust mirror, `atom4::exp_k`,
   holds each to the bit.
10. **One water text, forked by five edits.** `src_s5l/99_water5.wat` is S5's text with four constants made mutable,
    the table rules for kind 5, kind 5 in the pass, one refusal, and the comments these make false put right. Every
    brief before this one takes S5's text unchanged (`BUILD_MODE.md` §3: "one fragment a capability on the unchanged
    fragments under it"). Kind 5 acts inside `$m_forces` and the two rules inside S5's own functions, where no
    fragment beside them reaches. The fork departs from that step. It keeps the same file's rule 2 (§4), "Earlier pins
    stay byte for byte, and each gate reads the older modules' digests", and departs from the reason given for it,
    "every tier shares its text with the tiers under it". The other choice is the same five edits in S5's own file.
    One text then stands, and the eight older modules, each built from that file, change their bytes and are pinned
    and read again, which departs from rule 2. Seven of them take S4's table beside it; `kernel_s5.wasm` holds it
    already. The published page holds two of them byte for byte, the flow's and the clock's, so its copies and the
    digests it names change with them. With the fork no older byte moves and two water texts stand, so a later repair
    of one is made in both. A module built from a fork of its own has precedent in `kernel_h5.wasm` (`SPEC_S5.md`
    Amendment 2 item 1). At law 0 the fork is green on S5's own gates in S5's place (E2).
11. **A dimer is laid without SHAKE.** The record's molecules lie within 4.2e-11 and 4.5e-11 Å of the type row's two
    lengths. SHAKE's bar is 1e-12 of a length's square, so SHAKE moves them. The reprint is of the record's own sites.
12. **The dimers are a table in the kernel.** 65 dimers, 144 bytes each, hashed. In a reading the host writes nothing
    into the kernel's memory, and a reading is calls from the boot. The words a gate writes in `refuse`, `dt1` and
    `words2` are its tests of the rules.
13. **A mask of columns left out.** The reprint is column by column, so `l_law` takes the columns to leave out. With
    none left out record 1 stands with its six columns, which are not the tier's whole law. The boot's zero words are
    law 0 with both of its kinds.
14. **Labels.** A table row keeps the DECLARED bit while any word of it is declared and not derived. Under law 1 the
    two charge rows are written without it: a charge row's one word is the solve's, "derived from the engine's own
    density". The three kind-5 rows keep it: their cut and band are a "DECLARED radius", `seam.rs` calls the seam's
    terms "each a DECLARED shape with TRANSFERRED coefficients", and `ct3/wall_ct3.json` calls the contacts "re-fit on
    the map's remainder after the table and clamped". The COULOMB row keeps it: its constant is two declared unit
    words and its cut is declared here. The type row keeps it: S3's masses are declared rows. A mark keeps its
    DECLARED bit under both laws, because the scene under law 1 is a cut model of six columns. That departs from S4,
    whose marks drop the bit under its derived law (gate A7: "flags bit 2 on every mark iff slot 0"). `TIERS.md` calls
    the tier's law "derived, not fitted". Whether that clears the kind-5 rows' bit or a mark's, and whether the charge
    rows' bit clears, is the research lead's; each is one word of the record (`fseam`, `fq`) or one line of the marks.
15. **Memory on a page of its own, at 0x53F0000.** A new tier takes pages of its own. It is the first address that no
    brief or module of the S5 family holds: the price's and the draw's briefs hold 0x49C0000 to 0x53F0000.
16. **The step under law 1 is law 0's word**, 0.0025 ps, until FM3 reads the drift at five steps. At that step the
    scratch's stepper reads less drift under law 1 than under law 0 (§2). The other choice is the engine's own rule,
    64 steps a period of the fastest mode: under the tier's whole law 0.407 fs (§2), 6.1 times the steps a picosecond.
    The step is one word of the record. No pin of a stepped script under law 1 is called final before FM3, FM4 and FM5
    are read.
17. **The order, against the scaffold.** The scaffold replaces "one declared table at a time", "the hadron and nucleus
    tables first", after S8, and inside S5 it builds S5c and S5d before S5e. This brief takes one part of S5e's swap
    ahead of that order: the rigid molecule's shape, its charge and its six pair columns. Its reason is the research
    lead's word of 2026-12-25, "Yes, write the brief for closing the cut". This brief reads that cut as the molecule's
    law, which stands between the atom's tier and every reading above it. Where it stands on the scaffold's rules:
    each step has "its SPEC written and committed alone before its code", and Part 4 is that SPEC, in the place of the
    scaffold's `SPEC_S5e.md`, the brief committed before any code of the build; kind 5 is a term in S5's pass over
    pairs of molecules, so the ledger closes over it with no pass of its own; "Every step owes one plant per term kind
    it adds", and §5 holds 33 on the pass, kind 5's lines; the "MIXED script over every species and every kind" is not
    run under law 1 and stays with the scaffold's stage S5f, which is not the flow's module of that letter; of S5e's
    row ("the field and `erfc`, the seam, the CT spline, the stochastic thermostat, the rigid handoff") it takes the
    field without `erfc` and the seam without the spline, on rigid water alone. The scaffold's test of the swap is
    "certified against the input it replaces", and what this swap replaces is TIP3P. This brief certifies the
    referee's five seam columns against the engine (E0 (e)), the kernel against the referee by bits (E1), and the
    kernel's six columns against the engine's record of that law (E5). It reads no property of water under law 1; a
    reading of such a property against law 0's needs the table and is the next brief's. The other choice is the
    scaffold's order: S5c and S5d, then S5e whole, with the lattice sum, the table and the flexible molecule. The
    kernel's molecule stays TIP3P until then. To derive the hadron's and the nucleus's tables first is a third choice:
    the scaffold puts them after S8, and of record 1 they hold the two masses alone. The order and the test are the
    research lead's to rule. The tier's letter is `l`; `e` is the scaffold's whole stage.
18. **The dimer's box.** A dimer's scene is 64.0 Å across with its walls at −32.0 and 32.0 Å, and the shift is held to
    16.0 Å on each axis. A centre lies within 4.41 Å of the origin on each axis, so no site passes 20.5 Å, no image is
    taken and no wall is met; the box rule of B8 holds for a cut up to 29.9 Å.
19. **`col1`'s column: 60 K at side 29.5 Å.** That side is the pair columns' lowest static energy (§2). In the
    scratch's stepper the oxygens of the slab stand from −4.4 to 29.0 Å after 4 ps at 60 K, and from −61 to 67 Å at
    300 K.
20. **Names.** Module `kernel_s5l.wasm` on the bench's fragments, exports `l_`, fragments `src_s5l/99_water5.wat`,
    `9k_law5.wat` and `9l_table5l.wat`, term kind 5, scene number 8, tests `E`.

## 4. Build, precisely

**B1. Memory.** `kernel_s5l.wasm` is the bench module's fragments (`build_s5k.sh`'s: `9a_table5.wat`,
`9b_table5b.wat`, `9c_walk5.wat`, `9d_clock5.wat`, `9e_phase5.wat`, `9f_flow5.wat`, `9i_bench5.wat`,
`9j_table5k.wat`), unchanged, with `src_s5l/00_memory.wat` (the bench's with 164 pages and six bases added), S3's
`96_table3n.wat` and S4's `98_table4.wat` as `src_s5/` holds them, unchanged, the fork `src_s5l/99_water5.wat` (B5) in
the place of S5's text, `9k_law5.wat` and `9l_table5l.wat`, assembled by `build_s5l.sh [out.wasm] [dir]`, `dir` a
planted copy of `src_s5l/`. S4's text `97_atom4.wat` is not in the module. Memory `1344 1344`. Pages 1,180 to 1,342
hold nothing in this module.

| base | size (bytes) | name | holds |
|---|---|---|---|
| 0x1E20000 | 384 | `$NUC3` | S3's nuclei, by its own fragment: `count` i32 @0, rows of 32 bytes from @64: `Z` i32 @0, `A` i32 @4, `mass_u` f64 @16 |
| 0x1E30000 | 16,384 | `$CURVE4` | S4's curve, by its own fragment; not read here |
| 0x1E34000 | 2,112 | `$EXP4` | S4's exponential table: `INV` f64 @0, `LN2HI` @8, `LN2LO` @16, `C2` to `C5` @24 to @48, rows of 16 bytes from @64: `T` f64 @0, `Tlo` f64 @8 |
| 0x53F0000 | 256 | `$LW5` | the law's words (B2) |
| 0x53F0100 | 32 + 2 × 320 | `$LBANK5` | the bank (B3) |
| 0x53F1000 | 64 + 65 × 144 | `$LNODE5` | the dimers (B8) |

**B2. The words** at `$LW5`: `llaw` i32 @0, `loff` i32 @4, `lrefusals` i32 @8, `lwhy` i32 @12. Bytes 16 to 255 are
zero and no call writes them. The four words are 0 at the boot of the module. `m_boot`, `k_reset`, `k_column` and
every S5 init leave them, as they leave the tables.

**B3. The bank** (`9l_table5l.wat`, one data segment at `$LBANK5`, written by `pin5l.rs`). `count` i32 @0 = 2, `size`
i32 @4 = 320, bytes 8 to 31 zero, then record `k` at `32 + 320·k`. Every decimal below is its nearest double. A
record, in its own units:

| at | word | law 0 | law 1 |
|---|---|---|---|
| @0, @4 | `id` i32, `cols` i32 | 0, 3 | 1, 125 |
| @8, @16, @24 | `(Z, A)` of sites 0, 1, 2, two i32 each; (0, 0) takes the declared mass word | (0, 0) three times | (8, 16), (1, 1), (1, 1) |
| @32, @40 | `unit_e` (kJ/mol), `unit_l` (Å) | 1.0, 1.0 | 2625.499639479163, 0.529177210903 |
| @48 | `dt` (ps) | 0.0025 | 0.0025 |
| @56, @64, @72 | `coul`, `rc`, `band` | 1389.354576, 6.0, 0.0 | 1.0, 14.0, 2.0 |
| @80, @88 | `q0`, `q1` (e) | −0.834, 0.417 | bits `0xbfdd9ddf3d95dae0`, `0x3fcd9ddf3d95dae0` |
| @96, @104, @112 | `m0`, `m1`, `m2` (u), the declared mass words | 15.9994, 1.008, 1.008 | 0.0 three times |
| @120 | `oh` | 0.9572 | 1.9435738400 |
| @128, @136 | `sinh`, `cosh` | bits `0x3fe94e3447de6488`, `0x3fe39627438cdd40` | bits `0x3fe7ebf63f61198e`, `0x3fe54122aa7a45ce` |
| @144, @152 | `sigma`, `eps` | 3.15061, 0.6364 | 0.0, 0.0 |
| @160, @168 | `x6`, `x12` | bits `0x3f9577699dd496be`, `0x3f3cccf07412f390` | 0.0, 0.0 |
| @176 | slot 0, O-O: `a`, `b`, `p`, `c`, four f64 | 0.0 four times | 9.480487358002e2, 2.4, 0.0, 0.0 |
| @208 | slot 1, H-O | 0.0 four times | 2.258605362549e1, 2.2, 1.764368125500e1, 2.36 |
| @240 | slot 2, H-H | 0.0 four times | 1.525046249564e0, 1.75, 7.451162320433e-1, 2.34 |
| @272, @276 | `fq` i32, `fseam` i32: the flags words of the charge rows and of the kind-5 rows | 1, 0 | 0, 1 |
| @280 | 40 bytes | 0 | 0 |

`cols` holds a bit for each column the record has: bit 0 the field (kind 1), bit 1 Lennard-Jones (kind 2), bits 2, 3
and 4 the walls of slots 0, 1 and 2, bits 5 and 6 the contacts of slots 1 and 2. Slot 0 has no contact bit, and its
`p` and `c` are not read. A slot's `a` and `b` are its wall's amplitude and rate; `p` and `c` are its contact's, and a
contact enters with a minus sign. Law 1's `q0` is `−2.0·q1`. Law 1's `sinh` and `cosh` are the correctly rounded sine
and cosine of half the pin's angle, 1.6887434037 rad; the host's are the same bits. Law 0's four table words are the
boot's own (`x6` and `x12` are `(σ/RC)⁶` and its square as the referee's pins hold them).

**B4. `l_law(k i32, off i32, fnv i64) → i32`.** Refused (B10) with the first code that holds: 1 unless `k` is under
the bank's `count` (unsigned); 2 when a scene is live (`n5 != 0`); 3 when the FNV-1a 64 of the record's 320 bytes is
not `fnv`; 4 when `off` holds a bit that the record's `cols` does not; 5 when a site's `(Z, A)` is not (0, 0) and no
row of `$NUC3` holds both its `Z` and its `A`, the rows read 0 to `count − 1` by that table's own word (10), with no
other bound, as S3 and S4 read them; 6 unless type row 0 has three sites and the three constraints (0, 1), (0, 2),
(1, 2) in that order. The rows' layouts are S5's, in the header of `src_s5/99_water5.wat`. Else, with `on = cols &
~off`, `E = unit_e`, `L = unit_l`, in this order, and result 0:

1. CONST5: `sinh` @0, `cosh` @8, `x6` @16, `x12` @24 from the record.
2. SPECIES5: row 0's charge ← `q0`, row 1's ← `q1`; both rows' flags ← `fq`.
3. TERM5 row 0: `kind` ← 1; `(ta, tb)` ← (−1, −1) with bit 0 of `on`, else (7, 7); `p0 ← coul·(E·L)`; `p1 ← rc·L`;
   `p2` to `p5` ← 0.0; its flags are left.
4. TERM5 row 1: `kind` ← 2; `(ta, tb)` ← (0, 0) with bit 1 of `on`, else (7, 7); `p0 ← sigma·L`; `p1 ← eps·E`; `p2 ←
   rc·L`; `p3 ← x6`; `p4 ← x12`; `p5` ← 0.0; its flags are left.
5. TERM5 rows `4 + s`, `s` = 0, 1, 2: with neither the wall's bit `2 + s` nor the contact's bit `4 + s` (slots 1 and 2
   only) in `on`, the row's 64 bytes ← 0. Else `kind` ← 5; `(ta, tb)` ← (0, 0), (0, 1), (1, 1); flags ← `fseam`; `p0 ←
   a·E` with the wall's bit, else 0.0; `p1 ← b/L`; `p2 ← f64.neg(p·E)` with the contact's bit, else 0.0; `p3 ← c/L`
   with the contact's bit, else 0.0; `p4 ← (rc − band)·L`; `p5 ← rc·L`.
6. MOLTYPE5 row 0: `mass[i]` ← the `mass_u` of the first `$NUC3` row that holds site `i`'s `Z` and `A`, or the
   record's `m_i` at (0, 0); `mass_total ← ((0.0 + mass[0]) + mass[1]) + mass[2]`; `d_oh = oh·L`; the three
   constraints' `d` ← `d_oh`, `d_oh`, `(2.0·d_oh)·sinh`. Its counts, flags, species and constraint sites are left.
7. The text's constants: `$m_MO ← mass[0]`; `$m_MH ← mass[1]`; `$m_OH ← d_oh`; `$m_DT ← dt`.
8. `llaw ← k`; `loff ← off`.

Rows 2, 3 and 7 of TERM5 (the wall of a scene, the bath, and the free row), rows 1 to 3 of MOLTYPE5 and the scene
tables are not written. A row whose `(ta, tb)` is (7, 7) applies to no site pair (`$m_applies`). With `sigma` and
`eps` 0.0 the pass's setup forms `vlj = 0.0` and `flj = 0.0/RC = 0.0`. A record is judged by its hash and by its
nuclei (codes 3 and 5): `l_law` does not judge `dt` or any other word of it, and it does not judge the tables it
wrote. An init judges the tables, as in S5 (B5 item 2). A zone that the bench took under one `dt` stands until
`k_reset` or the next `k_zone` taken on its index. `$m_water0`, which reads row 0 against `$m_MO`, `$m_MH`, `$m_OH`
and CONST5's `sinh` by bits, holds under every record whose sites 1 and 2 have one mass, so the two-lane travel is row
0's law under law 1 as under law 0.

**B5. The fork: five edits of `src_s5/99_water5.wat`.** Every other line is S5's.

1. The globals `$m_MO`, `$m_MH`, `$m_OH` and `$m_DT` are declared `(mut f64)` with the bits they have. `$m_KB` and
   `$m_ACCEL` are units and stay as they are. The text reads the four in `$m_travel2`, `$m_water0`, `$m_step`,
   `$m_build`, `m_advance` and `m_frame`, and the bench reads them in `k_column`, `k_zone`, `$k_zone_step` and
   `k_steps`; no reader changes. The module's state is then its memory and these four. A copy of the memory laid in
   another instance, as an arm of the price's starts (`PRICE.md`, choice 11), carries the tables and not the four:
   that instance is given the same `l_law` first, and `l_digest` reads whether it was.
2. `$m_tables_bad` also refuses a table with a kind-5 row for which any of these eleven fails, each written so that a
   NaN fails it: `ta` and `tb` are each 0 or 1 with `ta <= tb`; no other kind-5 row has its `(ta, tb)`; `abs(p0) <=
   1.0e300`; `abs(p2) <= 1.0e300`; `p1 > 0.0`; `p2 == 0.0` or `p3 > 0.0`; `p4 >= 0.0`; `p5 > p4`; `p5` equals the
   COULOMB row's `p1` (`f64.eq`: one cut a site pair, S5's own test for kind 2); `p1·p5 <= 700.0`; `p2 == 0.0` or
   `p3·p5 <= 700.0`. S5's own rules stand first and are unchanged: one row of each kind 1 to 4, and the COULOMB row's
   `p1` equal to the LJ row's `p2`.
3. `$m_forces` takes kind 5 (B6).
4. `$m_side_bad(scene i32) → i32`, new: `side` is the f64 @0 of the scene's segment (SCENE0 for scene 0, else SCENE1),
   times 3.0 in scene 6; `ext = $m_ext(3)` in scene 5, else `$m_ext(1)`; result 1 unless `side >= 2.0·(p1 +
   (2.0·ext))`, `p1` the COULOMB row's. Each of `m_init`, `m_init_b` and `m_init_m` reads it after its own tests, only
   when none of them refused, and refuses by `$m_refuse` when it is 1. It is `k_column`'s code 2 for S5's scenes. At
   law 0 no shipped scene is refused: 18.631 Å against 16.8 Å at the most.
5. Comments alone, each that items 1 to 4 make false or short, put right where it stands by `WAT_STYLE.md`. In the
   header: a first line that names the file as S5's text with these five edits; the 7.9144 Å of `WHAT IT IS` and its
   push of oxygen on oxygen alone, both law 0's; the paragraph `DECLARED here`; the entries of `$CONST5` ("read
   only"), of `$TERM5` (kind 5 and its words) and of `$MOLTYPE5`; `Read but owned by others` (S4's `$EXP4`); `CALLS`
   (it reads `$EXP4`); and `CONSTANTS` (the masses, `OH` and `DT` under "Water's own", law 0's; kind 5's 10.0, 15.0,
   6.0, 30.0 and 60.0; the rules' 1.0e300 and 700.0; the exponential's 127, 7, 1023 and 52; the side rule's 3.0). In
   the body: the two lines over the six globals; what the notes over `$m_mass`, `$m_mtot` and `$m_shake` say of water,
   law 0's; the note over `$m_water0`, whose constants `l_law` writes (`$m_MO`, `$m_MH`, `$m_OH` and CONST5's `sinh`);
   the notes over `$m_forces`, over `vecok` and over `$m_tables_bad`; and the refusals that the notes of `m_init`,
   `m_init_b` and `m_init_m` list. They say that `l_law` writes the four and the tables, that the tables hold the law
   laid last, law 0 at the boot, and that a row's label is its flags word.

**B6. Kind 5 in the pass.** Once a pass, after the rows' constants are read: for TERM5 rows 0 to 7 ascending, a row of
kind 5 is slot `ta + tb`'s row. `vecok` is also false for a site `a` whose slot with a hydrogen has a row: slot 1 for
`a = 0`, slot 2 for `a = 1` and `a = 2`. The line forms that slot from `a`, because the text sets its local `$sa`
later, in the site loop. Those site pairs take the scalar lines; a site pair with `b = 0` takes them already. The
two-lane lines are unchanged.

In the scalar lines, past the pass's one cut test, the root `rs = f64.sqrt(r2)` is named, and `inv = 1.0/rs` is the
pass's own `inv` by bits. After kind 2's lines and before `u = u + e`, when slot `sa + sb` has a row, with `p0` to
`p5` that row's:

1. One of three ways. With `rs <= p4`: `sw = 1.0`; `dsw = 0.0`. Else with `rs <= p5`: `w = p5 − p4`; `x = (rs −
   p4)/w`; `x2 = x·x`; `x3 = x2·x`; `sw = ((1.0 − (10.0·x3)) + ((15.0·x3)·x)) − ((6.0·x3)·x2)`; `dsw =
   ((((−30.0)·x2) + (60.0·x3)) − ((30.0·x3)·x))/w`. Else `e = e + rs`; `kf = kf + rs`; and the row's lines end.
2. With `sw == 0.0` the row's lines end.
3. `nb1 = f64.neg(p1)`; `t1 = p0·exp(nb1·rs)`. With `p2 == 0.0`: `uu = t1`; `du = nb1·t1`. Else `nb2 = f64.neg(p3)`;
   `t2 = p2·exp(nb2·rs)`; `uu = t1 + t2`; `du = (nb1·t1) + (nb2·t2)`.
4. `es = uu`; `ds = du`. Unless `sw == 1.0`: `es = sw·uu`; `ds = (dsw·uu) + (sw·du)`.
5. `e = e + es`; `kf = kf + (f64.neg(ds)/rs)`.

The third way of item 1 is reached by a NaN alone. A site pair that passed the cut test has `r2 < rc2`, so its root is
`p5` at the most: `p5` is the cut by the table's rule; `rc2` is the cut's square rounded to nearest, so the largest
double under `rc2` is at or under the exact square; and a root rounds in order. A NaN passes the cut test, as it does
in S5, and the third way carries it into the pair's energy and force with no exponential taken; the exponential's
lines trap on it. Within 1e-5 Å under the cut the computed `sw` is under 2e-14 in size and takes either sign; within
1.87e-6 Å over `p4` it is 1.0 by bits. Both are the polynomial's rounding, and items 2 and 4 test the computed bits.

`exp(x)` is S4's `$a_exp` without its two range tests, its lines written out in the pass, no call: `kd =
f64.nearest(x·INV)`; `ki = i64.trunc_f64_s(kd)`; `r = (x − (kd·LN2HI)) − (kd·LN2LO)`; `j = ki & 127`; `q = ki >> 7`,
arithmetic; `pl = r + ((r·r)·(C2 + (r·(C3 + (r·(C4 + (r·C5)))))))`; `y = T[j] + ((T[j]·pl) + Tlo[j])`; the result is
`y·f64.reinterpret_i64((q + 1023) << 52)`. Its argument lies from −700 to 0 by the table rules and `rs <= p5`, so `q +
1023` is 13 or more. The pass's other lines are S5's: the pair's `e` enters `u`, the ledger's two sums and `epot5` as
in S5, and the force lines take `kf`. Kind 5 is a term on pairs of molecules in the pass that S5's ledger already
closes over; it adds no pass.

**B7. `l_exp(x f64) → f64`** (in `9k_law5.wat`): `$a_exp`'s lines on `$EXP4` with its range tests, the same bits at
every argument: 0.0 at −708.0 and under, a trap over 709.0, and a trap on a NaN.

**B8. The dimers and `l_dimer`.** `9l_table5l.wat` holds a second data segment at `$LNODE5`, written by `pin5l.rs`:
`count` i32 @0 = 65, `law` i32 @4 = 1, `unit` f64 @8 = 0.529177210903, 48 zero bytes, then dimer `k` at `64 + 144·k`:
eighteen f64, the donor's O, H, H and then the acceptor's O, H, H, each x, y, z, the decimals of
`compare0/served.json`'s `donor_centers` and `acceptor_centers`, each its nearest double, in the file's row order. The
file prints one coordinate of each of 28 centres as `-0.0000000000`, and each is −0.0 in the table. Row 64 is the
held-out dimer.

`l_dimer(k i32, sx f64, sy f64, sz f64, fnv i64) → i32` is an init. Refused (B10) with the first code that holds: 7
unless `k` is under the table's `count` (unsigned); 8 when the FNV-1a 64 of the table's 9,424 bytes is not `fnv`; 9
when the table's `law` is not `llaw`; 10 when `$m_tables_bad` or `$m_type_bad` of row 0 holds; 11 unless each of
`abs(sx)`, `abs(sy)`, `abs(sz)` is 16.0 or less (a NaN refused); 12 unless `64.0 >= 2.0·(p1 + (2.0·$m_ext(1)))`, `p1`
the COULOMB row's. Else, as `k_column` (the scene's state zeroed as S5's `start` zeroes it): `scene5 ← 8`; `side5 ←
64.0`; `floor5 ← −32.0`; `ceil5 ← 32.0`; `n5 ← 2`; both molecules' type 0; `ext5 ← $m_ext(1)`; molecule 0's sites `←
c·U`, molecule 1's `← (c·U) + s`, on each axis, `c` the table's coordinate, `U` its `unit`, `s` the call's shift on
that axis; no SHAKE; `v` stays +0.0 from that zeroing. Then `k_column`'s lines after its molecules, unchanged:
`$m_forces`; the bath on at the BATH row's values; `ekin5`, `kb5`, `elf5`, `l0_5`, `p0`; each molecule's `cell ← −1`,
`grp ← −1`; result 1. `m_e_pot` is the dimer's energy and `$F5` holds its eighteen force components. A dimer's scene
is for one pass: its lengths are the record's and not the type row's, and no script steps it. A shift that lays two
sites at one place is taken, and with the field laid its energy is a NaN (§2); no script holds one. The scaffold's
rule is that the kernel refuses "before it produces one" (`engine/SCAFFOLD.md` §2). S5's text does not keep that rule
for two sites at one place or for a NaN in the bath (§2), and this build adds no refusal for either.

**B9. Readings.** `l_now()` (`llaw`), `l_off()` (`loff`), `l_refusals()` (`lrefusals`), `l_why()` (`lwhy`, the code of
the last refused `l_` call, which a taken call leaves). `l_digest() → i64`: one FNV-1a 64 over, in this order,
`$LW5`'s bytes 0 to 7; CONST5's bytes 0 to 31; SPECIES5's bytes 0 to 31; TERM5's 512 bytes; MOLTYPE5 row 0's 168
bytes; and the four constants `$m_MO`, `$m_MH`, `$m_OH`, `$m_DT` as their eight bytes each, low byte first. The two
refusal words are left out, so a refused call moves no digest.

**B10. Refusals.** A refused call adds 1 to `lrefusals`, stores its code in `lwhy`, changes nothing else and returns
−1 (`l_dimer` returns 0 and adds 1 to S5's `init_refusals5` too, as S5's inits do). Codes: 1 the record's index, 2 a
live scene, 3 the record's hash, 4 the mask, 5 a nucleus, 6 the type row, 7 the dimer's index, 8 the dimers' hash, 9
the dimers' law, 10 S5's tables, 11 the shift, 12 the box. The three S5 inits refuse by `$m_refuse` alone, as in S5.
`m_boot` zeroes `init_refusals5` with the header and leaves the two words of `$LW5`.

**B11. The referee.** `holon-kernel-ref/src/water5/law.rs`, a child of `water5`: the bank's two records and the
dimers' table as the referee computes them; `impl Mirror` with `l_law`, `l_dimer`, `l_exp` (S4's lines,
`atom4::exp_k`) and the readings, each by its export's name, in the kernel's order of arithmetic. (The Mirror has a
method `law` already, by which `forces` reads the rows.) The Mirror's `OH` and `DT5` become fields. Its masses are
MOLTYPE5's words already, so two more fields stand for `$m_MO` and `$m_MH`, read by `l_digest` alone. The four hold
law 0's bits from `Mirror::new` on; `l_law` sets them, and `m_boot` leaves them, as it leaves the tables. Its
exponential is a field `fn(f64) -> f64`: `atom4::exp_k` for the kernel's bits, the host's `f64::exp` for the
comparison with the engine. `table_refused`, `forces` and the three inits take B5's rules and B6's lines. The Mirror's
`l_dimer` calls `relist(r_mol)` before `forces()`, as its `k_column` does. Two of the Mirror's assertions stop it in
`nan1`: `fmax` holds that no argument is a NaN, and `forces` holds that the shadow list has each pair it takes. Both
are off in that script alone, and there `fmax` gives a NaN where an argument is one, as the kernel's `f64.max` does.
`$NUC3`'s bytes are `nucleus3::table_bytes()`. `src/water5l.rs` holds the scripts and the runs; `examples/pin5l.rs`
writes `pins5l.json` and `9l_table5l.wat`; `tests/kernel5l_ref.rs` is E0. `pin5l.rs` takes law 0 from the referee's
own constants and boot image. For law 1 it takes `unit_e` from the `value` of `compare0/references.json`'s
`hartree_kj_per_mol`, `unit_l` from `BOHR_ANGSTROM`, the charge from `water_charge_at_pin()`, `oh` from
`WATER_PIN_R_BOHR`, `sinh` and `cosh` from `WATER_PIN_THETA_RAD` by the referee's `dd_sin_cos` and `dd_round`, `rc`
from the `seam_switch_r_cut_bohr` of `liquid2/door.json` and `band` as that less its `seam_switch_r_on_bohr`, 14.0 and
2.0 as LIQUID-1 Amendment 2 and `seam.rs`'s `switch` hold them, the ten wall and contact words from
`ct3/wall_ct3.json`, and from `compare0/served.json` the centres and, for E0 (f), each row's six prints
`served_field`, `wall_oo`, `wall_oh`, `wall_hh`, `contact_ho` and `contact_hh` as text. A scanner of the referee's own
reads each file (the crate holds no general JSON reader). `PINS5L_SHAPE.md` names every field of the pins.
`pins5l.sha256` lists the pins, the module, the eight older modules and every fragment.

**B12. The scripts** (`scripts5l.mjs`, one file for the gate; the referee's own copy in Rust). Each runs on a new
instance of the module and begins `m_boot`, `k_reset`. A record after every call: the call's return, 0 where a call
returns nothing; `l_digest`, `m_state_digest`, `k_digest`; `m_e_pot` and `m_e_kin` by bits; `l_now`, `l_off`,
`l_refusals`, `l_why`, `m_init_refusals`, `k_refusals`, `k_why`; `m_n`, and the header's `scene5`, `side5`, `floor5`
and `ceil5`; and the FNV-1a 64 of `$F5`'s first `72·n5` bytes. `lf0`, `lf1` and `lfn` are the pins' hashes of the two
records and of the dimers; `fnv` is the bench's ice table's and `fnv1` S5's digest of its slab. A word that a script
writes is written by the gate into the instance's memory, and a hash named with it is formed by the gate over the
changed bytes.

- `law0`: `l_law(1, 1, lf1)`; `l_law(0, 0, lf0)`; then the bench's `col2` from its `k_column` on.
- `words2`: record 1's `fseam` written 0, its hash `lf1d`: `l_law(1, 0, lf1d)`; the word written back. Record 0's
  `unit_e` written 2.0 and its `unit_l` 0.5, its hash `lf0b`: `l_law(0, 0, lf0b)`; the words written back; `l_law(0,
  0, lf0)`. Then `l_law(1, 0, lf1)` and `l_law(0, 0, lf0)`, each after the gate has written 0x5A into every byte that
  B4's items 1 to 6 write: CONST5's 32; SPECIES5's two charges and two flags words; TERM5's rows 0 and 1 but their
  flags words; rows 4 to 6 whole; and in MOLTYPE5 row 0 the three masses, `mass_total` and the three `d`.
- `nodes`: for `off` = 0, 124, 121, 117, 109, 93, 61 in turn (the six together, then the field, the walls O-O, H-O,
  H-H and the contacts H-O, H-H each alone): `m_boot`; `l_law(1, off, lf1)`; `l_dimer(k, 0.0, 0.0, 0.0, lfn)` for `k`
  = 0 to 64: 455 dimers.
- `sweep`: `l_law(1, 1, lf1)`; `l_dimer(5, 0.0, 0.0, 2.0 + (f64(i)·0.01), lfn)` for `i` = 0 to 600; then `l_dimer(5,
  0.0, 0.0, sz, lfn)` with `sz` the doubles of bits `0x400b99dc768006d6` and `0x401208af26f71e54`: `linear_R2.9` drawn
  apart through the switch, the field left out, and two corners where the O-O pair stands 1.0e-6 Å over the switch's
  start and 3.0e-7 Å under the cut. 603 placements.
- `col1`: `l_law(1, 0, lf1)`; `k_column(2, 29.5, 10.22, 30.0, fnv)`; `m_set_bath(1, 60.0, 0.05)`, `k_hold(1)`,
  `k_steps(16)`; `k_steps(8)` three times: the bench's calls on law 1's molecules.
- `dt1`: record 1's `dt` written 0.002, its hash `lf1b`; `l_law(1, 0, lf1b)`; `k_column(2, 29.5, 10.22, 30.0, fnv)`;
  `k_zone(0, 1, 0.0, 6.0, 60.0, 0.0022)`, which is taken; `k_steps(4)`; `m_boot`, `k_reset`; the word written back;
  `l_law(1, 0, lf1)`; the same `k_column` and the same `k_zone`, which the bench refuses with its code 10.
- `frame1`, two halves. The first: `l_law(1, 0, lf1)`; `k_column(2, 29.5, 10.22, 30.0, fnv)`; `m_set_bath(1, 60.0,
  0.05)`; `k_hold(1)`; `k_steps(16)`; `m_set_bath(0, 60.0, 0.5)`; `m_frame(1)` sixteen times. The second: `m_boot`,
  `k_reset`; the same `k_column`, bath, hold and `k_steps(16)`; `m_set_bath(0, 60.0, 0.5)`; `m_set_frame(14.75, 14.75,
  10.22, 4.0)`; `m_frame(1)` sixteen times. Each record of a frame, and the record of the call just before each half's
  first frame, adds S5's reads at a frame: `m_energy`, `m_work`, `m_wander`, `m_transitions`, `ledger_count`, `l0_5`,
  the ledger's `q` words and `m_marks_digest`. The pins carry `N` with it: the Mirror's count of the second half's
  steps at whose refresh `m_transitions` changed, as `pins5.json` carries `m4.E`.
- `film1`: `l_law(1, 0, lf1)`; `m_init_m(6, fnv1)`; `m_advance(1)` four times: the window's own scene laid under law
  1, each molecule SHAKEn from TIP3P's shape to row 0's.
- `nan1`: `l_law(1, 1, lf1)`; `k_column(2, 29.5, 10.22, 30.0, fnv)`; `m_set_bath(1, NaN, 0.05)`; `m_advance(1)` four
  times. With the field left out a NaN reaches the energy by kind 5's third way alone. A word that is a NaN is
  recorded as a NaN. After the bath is set neither `m_state_digest` nor the hash of `$F5` is recorded: WebAssembly
  leaves a NaN's sign and payload to the engine. `l_digest` and `k_digest` hold no NaN there and are recorded.
  `m_frame` is not called: under a NaN bath it traps at law 0 already, in S5's own lines.
- `refuse`: 57 calls after the opening two, 47 of them refused. The code a refused `l_law` or `l_dimer` stores is in
  brackets; an S5 init refuses with no code. Each two codes that stand next to each other are met together in one
  call, so the calls read B4's and B8's order too.
  1. `l_law(2, 0, lf1)` [1]; `l_law(−1, 0, lf1)` [1]; `l_law(1, 2, lf1 ^ 1)` [3]; `l_law(1, 2, lf1)` [4]; `l_law(0, 4,
     lf0)` [4]. Calls 1 to 5.
  2. Record 1's first `(Z, A)` written (8, 15), its hash `lf1c`: `l_law(1, 2, lf1c)` [4]; with type row 0's `ncons` ←
     2 beside it, `l_law(1, 0, lf1c)` [5]; both written back. Calls 6 and 7.
  3. Type row 0 changed in four ways, each followed by `l_law(1, 0, lf1)` [6] and written back: `ncons` ← 2; `ncons` ←
     4; `nsites` ← 2; the second constraint's sites ← (1, 2). Calls 8 to 11.
  4. `l_law(1, 0, lf1)`, taken. Call 12.
  5. `l_dimer(65, 0.0, 0.0, 0.0, lfn ^ 1)` [7]; `l_dimer(−1, 0.0, 0.0, 0.0, lfn)` [7]; `l_dimer(0, 0.0, 0.0, 0.0, lfn
     ^ 1)` [8]. Calls 13 to 15.
  6. Thirteen words, three for the first rule of B5 item 2 and one for each of the other ten in their order, each
     followed by `l_dimer(0, 0.0, 0.0, 0.0, lfn)` [10] and written back: row 4's `ta` ← −1; row 4's `tb` ← 2; row 6's
     `tb` ← 0; row 5's `tb` ← 0; row 4's `p0` ← 1.0e301; row 5's `p2` ← −1.0e301; row 4's `p1` ← 0.0; row 5's `p3` ←
     0.0; row 4's `p4` ← −1.0; row 4's `p4` ← its `p5`; row 4's `p5` ← 7.5; row 4's `p1` ← 100.0; row 5's `p3` ←
     100.0. Calls 16 to 28.
  7. Five more, each written back. Row 4's `p1`, row 4's `p0` and row 5's `p2`, each ← NaN, here the bits
     `0x7ff8000000000000`, and each followed by the same `l_dimer` [10]; type row 0's `ncons` ← 7, followed by
     `l_dimer(0, 16.5, 0.0, 0.0, lfn)` [10]; the LJ row's `p2` ← 5.0, followed by the same `l_dimer` as before [10]. A
     NaN in `p0`, or in the `p2` of a row with a contact, fails one rule alone; in any other of a row's words that the
     pass reads it fails two or more. Calls 29 to 33.
  8. `l_dimer(0, 16.5, 0.0, 0.0, lfn)` [11]; `l_dimer(0, 0.0, −16.5, 0.0, lfn)` [11]; `l_dimer(0, 0.0, 0.0, NaN, lfn)`
     [11]; `l_dimer(0, 16.0, 16.0, 16.0, lfn)`, taken. Calls 34 to 37.
  9. The five cut words (the COULOMB row's `p1`, the LJ row's `p2` and the three kind-5 rows' `p5`) ← 30.5:
     `l_dimer(0, 0.0, 0.0, 0.0, lfn)` [12]; `l_dimer(0, 16.5, 0.0, 0.0, lfn)` [11]; `m_boot`; `m_init_m(6, fnv1)`,
     refused by the side (55.893 Å against 65.114); the five written back. Calls 38 to 41.
  10. The five cut words ← 7.0: `m_init(1, fnv1)`, taken (18.631 Å against 18.114); `m_boot`; `m_init_b(5, fnv1)`,
      refused by the side (18.8 Å, by scene 5's `$m_ext(3)`); the five written back. Calls 42 to 44.
  11. `m_init(1, fnv1)`, `m_init_b(4, 0)` and `m_init_b(5, fnv1)`, each refused by the side (18.631 Å against 18.931,
      18.931 and 19.617); `m_init_m(6, fnv1)`, taken. Calls 45 to 48.
  12. `l_law(1, 0, lf1 ^ 1)` [2]; `l_law(2, 0, lf0)` [1]; `m_advance(1)`; `l_dimer(5, 0.0, 0.0, 0.0, lfn)`, taken,
      with `m_e_kin` +0.0 by bits and `m_state_digest` the one `nodes` reads for that dimer under `off` = 0; `l_law(0,
      0, lf0)` [2]. Calls 49 to 53.
  13. `m_boot`; `l_law(0, 0, lf0)`, taken; `l_dimer(0, 0.0, 0.0, 0.0, lfn ^ 1)` [8]; type row 0's `ncons` ← 7,
      `l_dimer(0, 0.0, 0.0, 0.0, lfn)` [9], and the word written back. Calls 54 to 57.

  Refused: 14 of `l_law`, 28 of `l_dimer`, 5 of S5's inits. `m_boot` zeroes `init_refusals5`, so each record holds the
  counters as the Mirror counts them.

**B13. The measuring and the cost's programs.** `law5l.mjs <part>`, one process a part from the boot, each writing
`s5l_runs/out/<part>.json` and a line a reading to `<part>.txt`: `words` (both laws' tables after `l_law`, each word
beside its source); `nodes` (the demo); `drift` (FM3); `hold` (FM4, FM5); and two that no test reads and no bar holds,
which read on the kernel, for `S5L_RESULTS.md`, what §2 read on the mirror: `sweep` (the script's 603 placements, a
line each: the shift, `m_e_pot` and the acceptor's three forces along z summed) and `column` (`k_column(10, side,
side·√3/5, 30.0, fnv)` under law 1 at the sides 22, 24, 26, 27, 28, 28.5, 29, 29.5, 30, 30.5, 31, 32 and 34 Å,
`m_e_pot` a molecule under each of `nodes`' seven masks: the static energy of the lattice as laid, before any step,
and no property of an ice). `step_time5l.mjs`: (a) the bench's `col10` and 400 more steps at 100 K on
`kernel_s5k.wasm` and on `kernel_s5l.wasm`, then 200 steps by `m_advance` on each in turns of 50; (b) on
`kernel_s5l.wasm`, `k_column(10, 22.0, 7.62, 30.0, fnv)` under law 0 and under law 1, each with `m_set_bath(1, 1.0,
DT)` and 8 steps, then 40 steps by `m_advance` on each in turns of 10: the bath at 1 K with `tau = DT` holds the laid
column in place (on the trial copies the oxygens move 0.30 Å at the most in the 48 steps under law 1 and 0.23 Å under
law 0, and the site pairs inside the cut rise by 0.6% and by 1.1%). The seconds are the process's own processor
seconds; five quiet processes one after another, in two runs, each run's median of the ratios and their spread.

## 5. Done when

`gate5l.mjs [module] [--no-cost] [--no-older] [--first] [--older-from dir] [--text-from dir]` reads `kernel_s5l.wasm`
unless another module is named. `--no-cost` leaves E10 unread, `--no-older` leaves out E2's runs of `gate5k.mjs` and
`gate5r.mjs`, and `--first` stops at the first red test. The two folders are those the older modules and fragments,
and the fork, are read from in their place. E0 is `cargo test --release -p holon-kernel-ref --test kernel5l_ref`. `u`
is `2^-53`. A unit is one in the last of a print's 13 figures. `P` is a print parsed. `K` is the kernel's `m_e_pot`.

| test | green iff |
|---|---|
| E0 the referee | (a) `pins5l.json` and `9l_table5l.wat` are what the referee computes, and the eleven older pin files (`pins5.json`, `pins5b.json`, `pins5b_h.json`, `pins5r.json`, `pins5m.json`, `pins5w.json`, `pins5t.json`, `pins5p.json`, `pins5f.json`, `pins5q.json`, `pins5k.json`), written again by this referee, are the committed bytes, with `9a_table5.wat`, `9b_table5b.wat` and `9j_table5k.wat`, which the same runs write, and `sheet5.bin`, which two of them read; (b) law 0's record through `l_law(0, 0, lf0)` on the booted Mirror leaves every table byte and the four constants as they were; (c) law 1's record holds B11's sources: each decimal of the three files (`compare0/references.json`, `ct3/wall_ct3.json`, `liquid2/door.json`) its nearest double, `band` the difference of the door's two, the engine's three constants, the solve's double, which prints `ct3/wall_ct3.json`'s `q_h` at 13 figures, the (Z, A) of oxygen-16 and hydrogen-1, and three mass words 0.0; and after `l_law(1, 0, lf1)` type row 0 holds by bits the masses of `nucleus3::rows()` for (8, 16), (1, 1) and (1, 1), their total in B4's order, and the lengths `d_oh`, `d_oh` and `(2.0·d_oh)·sinh` formed by the test; (d) the dimers' table holds `compare0/served.json`'s centres, each decimal its nearest double and each `-0.0000000000` a −0.0, 65 rows in the file's order; (e) against the engine, in bohr and hartree: the test makes its own copy of record 1 with `unit_e` and `unit_l` 1.0 and of the dimers' table with `unit` 1.0, each under a hash the test forms, and gives the Mirror the host's `f64::exp`. It builds `Sim` by `compare0_harvest.rs`'s `engine_dimer` calls (`holon-render/tests/common/quartet.rs` included by `#[path]`, `Dims::Three`, `Boundary::Open`, the field set by `Some(q)` with the bank's charge so that the field runs no solve, `set_seam`, `refresh_pairs`, `compute_forces`), with its six atoms at the test's own doubles, the donor's `c` and the acceptor's `c + s`, and without the harvest's offset of (15, 15, 10), since `(c + 15.0) − (c' + 15.0)` is not `c − c'` by bits. The seam is `ct3/wall_ct3.json`'s ten words with `c6`, `p_ct`, `c_ct` and `lambda_ct` 0.0, `m_ct` and `k_ct` 0, `r_cut` 14.0 and `ct_table_on` false; a column alone is that seam with the other four of `a`, `a_oh`, `a_hh`, `p`, `p_hh` at 0.0. Under each of the masks 121, 117, 109, 93 and 61 (a seam column alone) and 1 (the five together) the Mirror's `m_e_pot` equals `Sim`'s `e_seam` by bits: on the 65 dimers; on `linear_R2.9` with its acceptor moved `2.0 + (f64(i)·0.02)` bohr along z, `i` = 0 to 600; and at the two corners `sz` = bits `0x401a144533f99d33` and `0x40210a2267a62fea`, where the O-O pair stands 1.0e-6 bohr over 12 and 5.0e-7 bohr under 14. On the sweep one `Sim` a mask is built and its atoms are moved by `set_position_3d`, then `refresh_pairs` and `compute_forces`; (f) E5's readings on the Mirror; (g) E6's readings on the Mirror. Beside them the referee's 14 planted faults are caught: `p0` without `L`; a rate times `L`; a contact without its minus; the H-O and H-H slots exchanged; `x` without its division by `w`; `ds` without `dsw·uu`; the third way of B6 item 1 taken for `rs > p4`; the acceptor's shift on the donor; a dimer SHAKEn; hydrogen-1's mass from oxygen's row; the third constraint's `d` with `cosh`; one decimal of a centre changed in the table with the hash made to match; the Mirror's O-H field at the boot record 1's; one wall word read with its last figure one off |
| E1 bits | the module equals the referee's pins at every record of every script; in `nan1` a word that is a NaN in the pins is a NaN in the module |
| E2 nothing moved | the eight older modules (`kernel_s5.wasm`, `kernel_s5m.wasm`, `kernel_s5w.wasm`, `kernel_s5t.wasm`, `kernel_s5p.wasm`, `kernel_s5f.wasm`, `kernel_s5q.wasm`, `kernel_s5k.wasm`) and their fragments, S3's and S4's two table fragments among them, are the committed bytes (`pins5l.sha256`); with two lists of lines taken out, from `src_s5/99_water5.wat` the lines that B5's five edits replace and from the fork the lines that they write, the two texts are the same bytes: `gate5l.mjs` holds both lists and names the edit of each line; `gate5k.mjs kernel_s5l.wasm --no-cost` reads every test green but K8, whose memory, exports and data segments above the flow's pages are the bench module's own, so its last line is `S5k kernel tests: 8/9 (K9 not read)` and it exits 1 (its K2 runs `gate5f.mjs --no-cost --no-phases` on the module); a staged copy of `src_s5/` with the fork for its `99_water5.wat`, assembled by `build.sh`, is green on `gate5r.mjs --no-cost`, which runs `gate5b.mjs` and `gate5.mjs` on the same module |
| E3 law 0 comes back | in `law0`, after `l_law(1, 1, lf1)` and `l_law(0, 0, lf0)`: CONST5's first 32 bytes, SPECIES5's first 32, TERM5's 512 and MOLTYPE5 row 0's 168 are the boot's by bits, `l_off` is 0, and `l_digest`, the one reading of the four constants, is the boot's; every later record's `m_state_digest`, `k_digest`, `m_e_pot` and `m_e_kin` is the bench's own pin for `col2` |
| E4 the law's words | after each taken `l_law` of `law0`, `words2`, `nodes` and `dt1` the gate forms B4's eight items from the bank's bytes as they stand, `$NUC3`'s rows and its own arithmetic, and every byte of CONST5's first 32, SPECIES5's first 32, TERM5 and MOLTYPE5's row 0 is the gate's; `l_digest` is the gate's own hash, in B9's order, of `$LW5`'s bytes 0 to 7, of those bytes and of the four constants as B4 item 7 forms them. For each of `nodes`' seven masks the rows a mask leaves out are (7, 7) or zero as B4 says. `words2`: the kind-5 rows' flags are 0 under `fseam` 0, and the LJ row's `p0` and `p1` are `sigma·0.5` and `eps·2.0`. `dt1`: a zone's `tau` of 0.0022 ps is taken under a `dt` word of 0.002 and refused under 0.0025, and the sites after its four steps are the referee's |
| E5 the reprint | `nodes`, 390 numbers. For each seam column alone on each of the 64 rows of the map: `abs(K/unit_e − P) <= 0.5·unit + (2·((16·B·C) + 32))·u·abs(P)`, `B` the column's rate in the kernel's row and `C` the largest size of a coordinate of the table times `unit_l` (§2's arithmetic, once for the kernel's sum and once for the harvest's own). For the field alone the gate forms in its own doubles, over the nine site pairs, `qq` = the COULOMB row's `p0` times the two charges, `shift = Σ qq·(((r − RC)/(RC·RC)) − (1.0/RC))`, `far = Σ qq/r'` with the acceptor moved `40.0·U` along x, `S = Σ abs(qq)/r`, `S2 = Σ abs(qq)/(r·r)`, and `Sf`, `S2f` the same two sums over `r'`; then `abs(((K − shift) − far)/unit_e − P) <= 0.5·unit + ((16·u)·(((((2.0·C) + Ce)·S2) + (3.0·S)) + (((2.0·Cf)·S2f) + (2.0·Sf))))/unit_e`, with `Ce = C + (15.0·unit_l)` and `Cf = C + (55.0·unit_l)`: the kernel's distances, the engine's near distances and the gate's shift through `S2`; the operations of the three sums through `S`; the engine's far sum and the gate's through `S2f` and `Sf`. For the held-out row, whose centres are ten decimals of doubles the harvest formed, so that a distance is the record's within 1.74e-10 bohr: each bar gains `(1.74e-10·b)·abs(P)` for a seam column, `b` its rate a bohr, and `((1.74e-10·unit_l)·(S2 + S2f))/unit_e` for the field. With none of the six left out, `K` is the six columns' `K` added from 0.0 in the masks' order (the field, the walls O-O, H-O, H-H, the contacts H-O, H-H) within `64·u·A`, `A` the sizes summed of the 26 terms, nine of the field, nine walls and eight contacts |
| E6 the pass again | at every dimer of `nodes` and every placement of `sweep` the six laid sites are the gate's `c·U`, and `(c·U) + s` for molecule 1, by bits. After every dimer of `nodes`, after `refuse`'s `l_dimer(5, 0.0, 0.0, 0.0, lfn)`, and after the same call made on `frame1`'s instance when that script has ended, the header's bytes 640 to 967 hold `n5` 2, `scene5` 8, `side5` 64.0, `floor5` −32.0, `ceil5` 32.0, `bath_on5` 1 with the BATH row's two words, `epot5`, `elf5` and `l0_5` each `m_e_pot`, `init_refusals5` as the script counts it, `maxdeg5` 1, `ext5` the type row's `d_oh`, and 0 in every other byte; each of MOL5's two rows holds `grp` −1 and `cell` −1 and 0 beside them; and `ledger_count` is 0. At every dimer and every placement the gate forms the energy and the eighteen forces again from the laid sites by B6's lines and S5's, in its own doubles with `l_exp` for the exponential, and `m_e_pot` and `$F5` are the gate's by bits. At every placement of `sweep` where the gate's own distances put no site pair inside the cut, the energy and all eighteen forces are +0.0 by bits. At each of `sweep`'s 603 placements the gate lays the dimer again at `sz + h` and `sz − h`, `h = 2^-17` Å, and reads `K₊` and `K₋`: the acceptor's three forces along z summed are `−(K₊ − K₋)/(2.0·h)` within `((h·h)/6)·B³·A + (512·u·A)/h`. `A` is the sum, over the site pairs that have a row and `rs < p5`, of `abs(p0)·exp(−p1·rs) + abs(p2)·exp(−p3·rs)`, before the switch. `B` is the largest rate plus `4.0/(p5 − p4)` plus one over the placement's least distance: each derivative of a term takes a rate, of the switch at most `4.0/(p5 − p4)`, and of a distance one over it. The first part is the third derivative's. The second holds the two energies' roundings, `65·u·A` each, and the laid coordinates', `u·20.5` Å each against a slope of `B·A` at the most. `h` is the power of two nearest the step at which the two parts are equal, 8.1e-6 Å at the largest `B`. At every dimer of `nodes` each axis of the six forces' sum is `16·u·asum` or less in size, `asum` the gate's own sum of the pushes' sizes: a push enters two sites, a site's three pushes round twice as they add, and the gate's six-term sum rounds five times on sizes of `2·asum` at the most, 14 in all |
| E7 the exponential | `l_exp` at each of `pins4.json`'s 4,101 arguments of `sweep4` is the pin by bits; `l_exp(−745.2)` is +0.0 by bits; `l_exp(709.5)` and `l_exp(NaN)` trap |
| E8 the refusals | `refuse`: every return, `l_why`, `l_refusals` and `m_init_refusals` as B12 lists them, 47 refused of 57; `l_digest`, `m_state_digest` and `k_digest`, read just before each refused call and after the gate's writes for it, are the same just after it |
| E9 regime | no imports; the validator's flags pass; memory `1344 1344`; every base B1's; every region pairwise disjoint and inside the memory; after each of the ten scripts `$LW5`'s bytes 16 to 255 and pages 1,180 to 1,342 are 0; S3's and S4's segments at their addresses with their committed bytes; the exports are the bench module's and §1's |
| E10 cost | `m_advance` at law 0 on this module costs at most 1.05 of the bench module's a step (B13 (a)), by the median of five processes in each of two runs |
| E11 the kinds in dynamics | `col1`, `dt1`, `frame1`, `film1` and `nan1` are the Mirror's at every record (E1). Beside the bits: every mark of every frame of `frame1` has the DECLARED bit, bit 2 of its `flags`; at each frame of `frame1` `m_work` is the ledger's `q` words summed from left to right by bits, and at its last `ledger_count <= 2·N`, `N` the pins' count of the steps at whose refresh the transition counter changed (`gate5.mjs`'s own lines for `framed5`, its `E`); in `nan1` no call traps and `m_e_pot` is a NaN after each `m_advance(1)` from the second on. Whether the constraints hold, whether the framed balance holds and whether a molecule crosses the frame are first measurements (FM4, FM5). FM5's bar, once read and met, is a line of this test |

**Planted faults** (`plants5l.mjs`; caught when any test is red; a plant nothing catches is a missing test). 161 in
the kernel's text and its files, one at a time, each run with `--no-cost --no-older` but those of an older file and of
the cost:

- *The call's words, 40.* `p0 ← coul·E`; `p1 ← rc`; a wall's `p0 ← a·L`; a wall's rate `b·L`; a contact's rate `c·L`;
  `p2` without `f64.neg`; `p4 ← rc·L`; slot 1's row written at row 6; a wall's bit read at `1 + s`; a contact's bit
  read at `5 + s`; row `4 + s` left as it was when its bits are out; a kind-5 row's `p0` not 0.0 without the wall's
  bit; its `p2` not 0.0 without the contact's bit; the kind-5 rows' flags written 1 and not `fseam`; TERM5 row 0's
  `(ta, tb)` left at (−1, −1) with bit 0 out; left at (7, 7) with bit 0 in; its `p2` to `p5` not written; TERM5 row
  1's `kind` not written; its `(ta, tb)` left at (0, 0) with bit 1 out; its `p0 ← sigma`; its `p1 ← eps·L`; its `p2 ←
  rc`; `sinh` not written; `x6` not written; the oxygen's charge not written; the hydrogen's charge from `q0`; the
  charge rows' flags not written; a site's mass from the row after its own; a declared mass from `m0`; `mass_total ←
  ((0.0 + mass[1]) + mass[2]) + mass[0]`; `d_oh ← oh`; the second `d` not written; the third with `cosh`; `$m_MO` not
  written; `$m_MH ← mass[0]`; `$m_OH` not written; `$m_DT` not written; `llaw` not written; `loff` not stored; `off`
  stored at byte 16 of `$LW5` too.
- *The refusals, 31.* the record's index not checked; a live scene not refused; the record's hash not checked; the
  mask's stray bit not refused; code 5 not checked; a nucleus matched on `Z` alone; the type row not checked; the type
  row's pairs not checked; the type row taken with more than three constraints; the dimer's index, the dimers' hash,
  the dimers' law, the shift and the box each not checked; `$m_tables_bad` not read by `l_dimer`; `$m_type_bad` not
  read by it; the box test with `2.0·(p1 + $m_ext(1))`; each two codes that stand next to each other read in the other
  order; a refused call not counted in `lrefusals`; a refused `l_dimer` not counted in `init_refusals5`; a refused
  call storing `loff`; an S5 init that the side refuses storing 12.
- *The pass, 33.* a row's slot taken from `ta` alone; a slot's row read as standing when none does; `vecok` not
  widened; kind 5's lines run for a site pair that the pass's cut test leaves out; the push on site `b` formed before
  kind 5 enters `kf`; `rs <= p4` written `rs <= p5`; the third way left out, so that a NaN takes the second; the third
  way without `e + rs`; `w ← p5`; `x` without `/w`; `x2 ← x`; `x3 ← x2`; `10.0` written `15.0` in `sw`; `15.0` written
  `10.0` in it; `60.0` written `30.0` in `dsw`; `dsw` without `/w`; `sw == 0.0` not tested and the row's lines run on;
  `sw == 1.0` not tested and the product taken; `t1` without `p0`; `t2` with `nb1`; `uu ← t1`; `du` without a contact
  written `t1`; `du` with `nb1` twice; `es ← uu`; `ds ← sw·du`; `kf + (ds/rs)`; `e` not added; kind 5's energy left
  out of the pair's `u`, so that the ledger's two sums miss it; `C5`'s term dropped from the pass's exponential;
  `LN2LO`'s term dropped from it; `Tlo[j]` dropped from it; `ki & 63`; `q + 1023` written `q + 1022`.
- *The rules, 23.* each of B5 item 2's eleven dropped, one at a time; its first without `ta <= tb`; its first without
  the range; its third written so that a NaN passes; its fourth so written; `$m_side_bad` always 0; without scene 6's
  3.0; with `$m_ext(1)` in scene 5; with `$m_ext(3)` in every scene; with `ext` for its `2.0·ext`; `m_init`,
  `m_init_b` and `m_init_m` each without the side read.
- *The dimer, 15.* the header not zeroed; `$V5` left out of the zeroing, so that the last scene's `v` stands;
  `ledger_count` not cleared; `scene5 ← 7`; `side5 ← 32.0`; `floor5` not written; SHAKE called; the shift on molecule
  0; the shift added before the product with `U`; `U` left out; the acceptor's sites from the donor's bytes;
  `$m_forces` not called; the bath left off; `l0_5` not written; `cell` and `grp` not written.
- *The readings, 7.* `l_exp` with `$a_exp`'s `C5` term dropped; without its test at −708.0; without its test over
  709.0; giving 0.0 at a NaN; `l_digest` without CONST5's bytes; without the four constants; with the refusal words.
- *The marks, 1.* bit 2 cleared on a mark when `llaw` is 1.
- *The files and the module, 10.* one decimal of a centre changed in the table's bytes, the gate handed the changed
  table's own hash; an older module with one byte changed; an older fragment with one byte changed; one line of the
  fork outside the five edits changed; memory `1345 1345`; an import added; `memory.fill` in the place of one of
  `l_dimer`'s zeroings, built with `KERNEL_SKIP_VALIDATE=1`; `$LW5` at 0x53F0200; one byte of S4's exponential table
  changed; `l_why` not exported.
- *The cost, 1.* in the scalar lines, for each site pair past the cut test, an idle loop of 64 turns, each a multiply
  and an add on an i64 kept in a global of the plant's own. It is read against a control, the unplanted module in the
  same run, and is caught when E10 is red under the fault and green in the control.

## 6. First measurements

Each is read once, FM1 and FM2 in two runs, its log kept in `s5l_runs/out/`. The estimates are §2's; FM1's is counted
from the lines the fork adds. They and their bars were written before any module held law 1, with two exceptions. The
mirror's time in FM2's row was read again after the trial copies stood, and FM2's estimate did not move. FM5's measure
was changed after the copies were read. Its first wording held `abs((m_energy − m_work) − l0_5)` to a bound with the
first half's `m_wander` for `W`. `k_column` sets `l0_5` before the sixteen bathed steps, so the bath's change stood in
both, and a copy whose ledger left kind 5's energy out passed at 0.971 of the bound, as the right copies did. By the
measure below that fault stands at 6.07 to 6.78 times the bound from the fourth frame on. What the copies have shown
(`trial/`) moves no number of the table. FM1 read 0.994 and 1.007 on copies a and b in one run, and 1.030, 1.025 and
1.009 on copies a, b and c in a second, each by the median of five processes. Two of the five stand over the table's
estimate, and all five under its bar. FM4 read 5.41e-13 at the most, in `film1`. FM5 read the whole of its bound at
the first frame, 0.735 of it at the second and 0.643 at the third, the two halves one motion in all three, and 0.064
of it at the most from the fourth frame on, with 216 transitions and 8 ledger rows. FM2 and FM3 are unread.

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FM1 law 0's step on the fork (E10), the median of five processes in each of two runs | 1.00 to 1.02 of the bench module's: one test a site pair inside the cut on the scalar lines, never taken, and one test more a site of a pair of molecules. The bench's own cost test read its five ratios from 0.965 to 1.099 in one run and from 0.957 to 1.158 in the other (`S5K_RESULTS.md`), wider than the margin under its bar, so one ratio says nothing and the medians are read | 1.05, the bench's own bar for a step | kind 5 moves into a second copy of the pair lines, chosen once a pass by whether a kind-5 row stands |
| FM2 a step under law 1 against law 0, the column of 1,200 molecules laid at side 22.0 Å and held in place (B13 (b)) | 2 to 4: 1.80 times the site pairs inside the cut and 517,116 exponentials a pass, and law 0 takes six of its nine site pairs two a lane. The mirror in Node, which takes every site pair alone under both laws, reads 1.63 (§2) | none: the bench under law 1 is not in this capability | reported as read |
| FM3 the energy's drift under law 1, `law5l.mjs drift`: `l_law(1, 0, lf1)`; `k_column(5, 29.5, 10.22, 10.0, fnv)`; `m_set_bath(1, T, 0.5)`; `m_advance(8000)`; then `m_run(dt, 1.0e30, n)` 200 times, `n` the steps of 0.1 ps, `m_energy − m_work` read after each; the least-squares slope a molecule over the 200. `T` = 60 and 300 K; `dt` = 0.0025, 0.002, 0.001, 0.0005 and 0.0004 ps. Law 0's own, by the same calls after `l_law(0, 0, lf0)` on `k_column(5, 22.0, 7.62, 10.0, fnv)` at 0.0025 ps | under the bar at 0.0025 ps at both temperatures: the scratch's stepper reads law 1's slope at 2.5 fs as 0.02 of law 0's at 60 K and 0.2 of it at 300 K, and 5.7e-7 kJ/mol a molecule a ps or less from 0.5 fs down at side 29.5 Å. The engine's own rigid clock for the whole law is 0.407 fs | at each temperature the size of law 0's slope by the same calls: the scratch's stepper reads 1.6e-4 and 1.7e-4 kJ/mol a molecule a ps, and the bench's brief reads the kernel at 2.2e-4 at 300 K | law 1's `dt` word becomes the largest of the five steps that holds the bar at both temperatures, the pins are made again, `dt1` follows the word (it writes 0.8 of it and asks its zone at 0.88 of it, and E4's three numbers with them), and the result says which step and why. With no step of the five under the bar no step is pinned and the miss goes to the research lead: the stepped scripts under law 1 leave the gate, all but `refuse`, which takes one step, `dt1` without its `k_steps(4)`, `nan1`, and `frame1`'s calls to the end of its first frame |
| FM4 the constraints under law 1, `law5l.mjs hold`: the largest `abs(d·d − s·s)/(d·d)` over every molecule's three constraints after each call of `col1`, of `film1` and of both halves of `frame1`, `d` the type row's length and `s` the sites' distance in the program's own doubles | 5.2e-13 after an init from TIP3P's sites (the bench module with row 0 written law 1's). The scratch stepper's own SHAKE to the same bar takes 38 sweeps at the most under law 1 and 50 under law 0, against the kernel's cap of 200 | 1.0e-12, SHAKE's own, and `8·u` for the program's own squares | the cap of 200 sweeps was met. The scene and the count, the Mirror's `shake_max_sweeps` for that call, go to the research lead; the cap is a line of S5's text, and until it is ruled on the stepped scripts under law 1 leave the gate, all but the four that FM3's miss keeps |
| FM5 the framed balance under law 1, `law5l.mjs hold`. With `D = m_energy − m_work` and `D0` its value just before a half's first `m_frame`: at each of the sixteen frames of `frame1`'s second half, `abs(D − D0)` against `W + (W/ke)·Σabs(q)`, `W` the first half's largest `abs(D − D0)` and `ke` its `m_e_kin` at its sixteenth frame, `q` the ledger's words at that frame (the form of `gate5.mjs`'s bound for `framed5`); and `m_transitions` at the sixteenth frame | at law 0 by the same calls: `W` 22.7 kJ/mol; the second half 8.9 kJ/mol off `D0` at the most and 0.199 of the bound at the most; 215 transitions and 4 ledger rows | the bound or less at each frame; and one transition or more | a balance over the bound goes to the research lead with the frame, the half and the counts, and `frame1` leaves the gate but for its calls to the end of its first frame. Two faults of §5 leave their list with its framed half, which alone shows them: kind 5's energy left out of the pair's `u`, and `ledger_count` not cleared. The same two leave it where FM3's or FM4's miss takes that half out. With no transition in sixteen frames the second half takes 64, and the script is pinned again. With none in 64 either the miss goes to the research lead, and E11's ledger lines are read on `frame1`'s calls under law 0 |

**What is not claimed, written before the runs.** Law 1 without the table is not the tier's law. It holds no hydrogen
bond. No liquid and no bench row is read from it, and of the ice column its static energy alone (B13). The reprint
says that the kernel computes the record's six pair columns. It says nothing of water: the record is "in sample on the
sixty-five geometries it was built from, which is not an accuracy claim" (`TIERS.md`; one of the 65 is held out of the
table and the contacts, §2), the law of a minimal-basis Hamiltonian (`EMBED_PREREG.md`: "Do not read this as
chemistry. STO-3G throughout."), and `TIERS.md` §5 does not license "anything about real water (the carrier is a
derived model, sluggish, with a self-diffusion a quarter of water's)". `TIERS.md` calls the law "derived, not fitted";
`COMPARE0_RESULTS.md` says of the same law that "C1's two contact amplitudes were fitted on their residual". This
brief writes neither word of the contacts: it reprints the record's numbers and keeps their rows DECLARED. Which word
`TIERS.md` keeps is the research lead's. The forces under law 1 are the slope of the kernel's own energy (E6) and are
held to no exact force: "No exact force exists in this tree." (`COMPARE0_PREREG.md`). The molecule is rigid at the
gas-phase pin, with one fixed charge a site. The field is cut at 14 bohr by shifted force, where the engine takes the
open sum on a dimer and the lattice sum in a box. The masses are S3's declared rows. No number here is taken from the
walk, and none is a remainder that the tier's row owes upward. The rows under the molecule's stand as `TIERS.md`
states them. FM3's drift, FM4's constraints and FM5's balance are the six columns' and are read again with the table.
The clock, the phases and the flow keep their own numbers. The page's molecules are a third model, TIP4P/2005, and
stay as they are.

## 7. Tasks

1. This brief in a commit of its own; then the scratch programs, the trial copies and their logs as
   `s5l_runs/scratch/`; both pushed to the session branch on the research lead's word.
2. The referee: `water5/law.rs` (the bank, `l_law`, kind 5 in the pass, the table rules, the side rule, `l_dimer`,
   `l_exp`, the readings, the refusals), the Mirror's four constants and its exponential as fields, `water5l.rs`
   (scripts, runs), `pin5l.rs` with the `pins5l.json` it writes, `kernel5l_ref.rs` (E0) with its planted faults; the
   eleven older pin files written again, unchanged.
3. The kernel by hand: `src_s5l/00_memory.wat`, the fork `src_s5l/99_water5.wat`, `9k_law5.wat`; the table file from
   `pin5l.rs`; `build_s5l.sh`, the module `kernel_s5l.wasm` and E2's staged build; `pins5l.sha256`; `PINS5L_SHAPE.md`;
   `scripts5l.mjs`, `gate5l.mjs`: E1 to E9 and E11.
4. `plants5l.mjs`; every fault caught, a missed one answered by a test.
5. `law5l.mjs`: `words`, `nodes`, `sweep`, `column`, `drift`, `hold`; FM3, FM4 and FM5 read before any pin of a
   stepped script under law 1 is called final.
6. `step_time5l.mjs` on a quiet machine: E10 and FM2.
7. `S5L_RESULTS.md`: the 390 numbers against their prints, both laws' words with their sources, what the six columns
   hold and what they do not, the five first measurements with their bars, what is not claimed.
8. Ship in one batch. New files: `S5L_RESULTS.md`, the register's statement `kernel.water_law` by the generator and
   `holonc`, the CI block. A line each, shown to the research lead as text before it is written: `BUILD_MODE.md` §10's
   queue, `CAMPAIGNS.md`, `engine/SCAFFOLD.md` (the order this brief took), `TIERS.md`, `PRIOR_ART.md`. Kept byte for
   byte: `SPEC_S5.md`, `src_s5/99_water5.wat`, the S5 results, the statements `kernel.water*` that stand, every older
   pin and module. Generated again: `standard/HOLONS.md`, `standard/rows/claims.json`. Untouched: the page. The
   credits `PRIOR_ART.md` owes with it, each read first: Jorgensen et al. 1983 for TIP3P; Allen and Tildesley for the
   switch; a source for shifted force; Perlin 2002; Born and Mayer 1932; Matsuoka, Clementi and Yoshimine 1976; and
   two that the tree credits elsewhere and `PRIOR_ART.md` does not hold: Stone, whose book `channel.rs` credits for
   the field, for charges from a density, and Dahlke and Truhlar 2007, in
   `conformance/water_observatory/PRIOR_ART_FARFIELD_SEAM.md`, for the many-body ladder in a field of charges. The
   file's row for the atom's tier (`MB-pol`, `MB-nrg`, `DP_MBpol`) stands. Then the checks before a merge, and the
   pull request to main on the research lead's word.
9. The next brief: the table, the seventh column, on TERM5's last row, after the research lead's choice of how it is
   served.
