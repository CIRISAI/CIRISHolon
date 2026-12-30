# Q1 results: charge on the links of the walk

Built in build mode from its brief, `engine/kernel/briefs/CHARGE.md` (brief 48, ruled 2026-12-30); no stake. The module
`engine/kernel/kernel_q1.wasm` (`build_q1.sh`; 9,000 bytes, 0 imports, 635 pages, sha256
`b26ca6361cd9ebbc55d44c53fb182f2b9846d06cddda9d9bfe4ad7b821163af2`) is S1's walk in whole numbers, unchanged, and one
fragment more, `src_q1/q1_charge.wat`. With every link at 0 a field in it is S1's walk by bits. The page
`docs/charge/` runs on it.

## The finding

**The walk carries charge in a field on its links, and the books close to the unit.** Each link between two sites holds
a whole number of quarter turns and a field of its own. What crosses a link is turned by it, by its charge in thirds,
and is taken off that link's field. After each of 288 calls of 20 scripts, on sides 6, 7, 30 and 32 and with up to
sixteen fields, the count of open sites the gate sums from memory is the kernel's; once a set is laid whole it is 0, and
it stays 0 through every sub-step. On the demo, two opposite charges on side 32, 66,734 links hold field at the end of
eight frames and 0 of 32,768 sites are open.

**It is a field and not a change of names.** Turned together, the sites and the links give the same walk by bits over 25
sub-steps, with 6,051 stored numbers unlike before the turn is taken off. A flux of a quarter turn a cell is no such
turn. In it a walker's second moment after seven frames, over the free walker's, is 0.198700 and 0.253555 on the two
axes across the flux and 2.808657 along it: held in across it, and carried further along it.

**A walker that goes once round the torus reads the twist.** On side 6, three hops of two bring every stored number back
as 8, −8, 8 and −8 times its start at 0, 1, 2 and 3 quarter turns a link, as `LinkKernel.gate_stored_none`,
`gate_stored_one`, `gate_stored_two` and `gate_stored_three` prove. 8 is the three doublings.

## The tests

G0 is `cargo test --release -p holon-kernel-ref --test kernelq1_ref`, 9 of 9. `node gateq1.mjs --no-cost` reads 9 of 9,
twice, with every line the same. `pinsq1.sha256` lists 6 files. S1's pins, written again, keep their bytes.

| test | reading |
|---|---|
| G0 the referee | a block's charge is the ledger through its faces, and with one face left out it is not; one frame on side 6 is the sum over its paths, from the step's own entries; the 25 sub-steps of `beat` run back to their start by bits, every division exact; the 176 codes of `refuse`; with every link 0 it is S1's referee |
| G1 bits | pins at 464 records of 21 scripts |
| G2 the residual | the residual formed from memory after each of 288 calls: the count of open sites is the kernel's, and 0 at every site once the set is laid; each norm is `4^W`. Links with field at the end: `beat` 648, `gauge` 648, `odd` 1,029, `plus` 486, `minus` 486, `demo` 66,734; and 0 for the sets that cancel by symmetry, which test no deposit |
| G3 the law and the deposit | over 55 sub-steps of three scripts, every density at every site moved by what crossed its links, and every link's field is the gate's to the unit; counted over sites, fields and sub-steps, a density moved 4,041, 7,037 and 6,306 times |
| G4 the transformation | the turned run is the plain one by bits after each of 26 calls, fields and ledger, once the turn is taken off; 6,051 stored numbers differ before |
| G5 no field | with every link 0 both fields are S1's walk by bits at frames 1 to 7 |
| G6 the twist | a period of the torus is a turn of the sites, by bits; a twist that is none changes the density at 0, 8, 18, 18, 18, 18, 18 sites in frames 1 to 7 on side 6; once round, 8, −8, 8, −8 |
| G7 the refusals | the 176 calls of `refuse` return the codes the brief writes; a refused call moves two words and no other byte |
| G8 the hands' charge lists | the `+` hand's four states and the `−` hand's twelve are each neutral and run with no string; the frame's own hand is not, and is refused |
| G9 the regime | no import, no instruction of floating point, 635 pages before and after |

`node plantsq1.mjs`: 41 of 41 planted faults, each by a test the brief's table names, and the module with no fault is green.

**Who read what.** The referee (`engine/crates/holon-kernel-ref/src/charge.rs`) was written by a session that had read
the brief's model, `study/forward/kernel.plasma/model/charge_model.mjs`, and its 464 records equal that model's by bits.
The kernel and the gate were written by an agent that had read the brief, the referee and the model. So the equality of
the three is a check of the arithmetic and not three readings of the brief. What stands apart from them is S1's walk,
met by bits; the referee's sum over paths and its run back; the gate's own sums; and the Lean theorems, which are about
the law and not about the module's bytes.

## The first measurements

On an Intel Xeon at 2.10 GHz with 4 processors, node v22.24.0. A cost is a frame's mean over seven frames of one process
that has run nothing before, and the median of five processes. All are on side 32.

**FQ1, a frame and the count of open sites with the demo's set laid.** The bar is 16.7 ms. The kernel as first built read
6.426, 6.182 and 6.002 ms on a quiet machine. The kernel shipped reads 5.765, 5.644 and 6.194 ms with no other job
running (load 0.93 to 1.44), and the referee 18.581, 20.049 and 19.730 ms. Three more runs with no other job (load
0.19 to 0.80) read 5.918, 6.742 and 5.994 ms, and the referee 18.951, 19.338 and 19.475 ms. **It is met.**

**FQ2, a frame with sixteen fields over a frame with a pair.** The bar is under 8.

| kernel | machine | FQ2 | |
|---|---|---|---|
| as first built, the links' sums formed for each field | quiet, load 0.17 to 0.71 | 8.052, 8.512, 8.591 | **missed** |
| as shipped, the links' sums formed once a sub-step for all fields | no other job, load 0.93 to 1.44 | 7.126, 6.903, 7.840 | **met** |
| as shipped | no other job, load 0.19 to 0.80 | 7.710, 5.002, 8.313 | met, met, **missed** |
| as shipped, 25 processes a set in place of five, a pair and the sixteen in turn | no other job, load 0.51 to 0.59 | 7.071 | **met** |
| as shipped | a Lean build beside it, load 4.82 to 7.69 | 6.577, 5.369, 11.710, 5.046 | decides nothing |

A run that shares the machine moves both costs: the pair alone read 6.4 to 13.5 ms there, against 5.1 to 5.4 ms with no
other job. The margin is thinner than the read's own spread on this machine, a shared one: of the six reads of five
processes with no other job, five are under 8 and one is 8.313 (43.624 over 5.247 ms). Over 25 processes a set the
medians are 38.026 and 5.378 ms and their ratio 7.071; drawing the 25 again with replacement 20,000 times, the middle
95 % of the ratio runs from 6.111 to 7.803, and a read of five processes reaches 8 in 0.066 of the draws. **By the
brief's clock it is met.** The gate's G9 turns red about one run in fifteen on this machine for that reason; CI runs
the gate without the cost.

**What the clock holds.** The brief's clock is the mean of a process's seven frames with nothing run before them. A
pair's first frame costs 7.91 ms and its later frames 4.74 to 5.07 ms; the sixteen's first frame costs 38.60 ms and
its later frames 35.87 to 37.99 ms (medians by frame over the 25 processes). With frames 3 to 7 alone the pair reads
4.882 ms, the sixteen 39.164 ms and their ratio 8.022. So the reading under 8 is carried by the pair's first frame:
once a process is warm, sixteen fields cost what eight pairs cost, and the count's 7.3 is not reached. The bar and the
clock stand as the brief wrote them before any run.

The remedy is the one the brief named before any run. The sums stand on page 634, one byte a site, and the pins did not
move.

**FQ3, a walker's second moment in the flux over the free walker's, frame 7.** The bar is the referee's number by bits,
and under 1 on axes 0 and 1 and over 1 on axis 2. It reads 0.198700, 0.253555 and 2.808657, by bits. **It is met.** The
walk's bands give 0.12, 0.12 and 2.9 for the long run; frame 7 stands short of it. The second field, of the opposite
charge in the opposite flux, has the same density at every site of frame 7, which no theorem here gives.

## What was changed after a run

- The links' sums are formed once a sub-step, after FQ2 was missed. Four planted faults came with them.
- The brief said of one planted fault, a deposit that takes 1 more off every link of its axis, that G2 does not see it. No
  site is open under it and G2's sums stay green, but `free` ends with field on 98,304 links, where G2 asks 0. The
  brief's row and the plant's check now say so.

## What it leaves out

The links stand still: no step of theirs, no wave on them and no force between two charges. No contact between two
fields, no filled sea, no reader. A run ends at 28 halving sub-steps, seven to nine frames, where the whole numbers fill
their stores; the kernel refuses the call that would pass it. On one frame repeated a flux of a quarter turn a half-cell
plaquette is not seen, since the walk goes round a cell; the flux is laid a cell.

## Credit

Convergent findings, by name; `conformance/unify/LINK_FIELD_PAID.md`, "Credit", holds the whole list with its rows of
`PRIOR_ART.md` and says how each was read. Link phases on a walk's steps with exact gauge invariance: Arrighi, Bény and
Farrelly (2020); Cedzich, Geib, Werner and Werner (2019); Márquez-Martín, Arnault, Di Molfetta and Pérez (2018);
Sellapillay, Arrighi and Di Molfetta (2022); Eon, Di Molfetta, Magnifico and Arrighi (2023). A walk's current that is kept
on the lattice: Arnault and Debbasch (2016); Arnault and Cedzich (2022). The phase on a hop: Peierls (1933). Links as
turns: Wilson (1974); valued in a finite cyclic group: Wegner (1971); Horn, Weinstein and Yankielowicz (1979). Gauss's
law as the condition on the states, and the string of a moving charge: Kogut and Susskind (1975). A deposit that keeps
Gauss's law: Villasenor and Buneman (1992); Esirkepov (2001). The twist and its period: Byers and Yang (1961); Kohn
(1964). A ledger in whole numbers that closes to the unit: Frisch, Hasslacher and Pomeau (1986); Levesque and Verlet
(1993). The walk and its projections: Bialynicki-Birula (1994); Fillion-Gourdeau, MacLean and Laflamme (2017); Cedzich,
Joye, Werner and Werner (arXiv:2408.02108). Charges in thirds from three bits: Harari (1979); Shupe (1979).

**Not claimed.** That two charges pull on each other here: the links stand still. That a word's charge is a corner of one
field: here it is a label on a field, and campaign 90 owes which. That the sixteen's ledger at 0 is a finding about
matter: it is a symmetry of quarter-turn links and one starting site. That a hand is prepared or read: it enters as a
list of charges. Any number of a plasma: its frequency, its screening length and its damping are a later tier's.
