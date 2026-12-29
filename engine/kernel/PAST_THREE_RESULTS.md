# What the final law leaves out past three waters, and its walk's own error

`FINAL_WALKS_RESULTS.md` leaves three readings open: what sets of more than three waters hold beyond the law, the
error of the walk itself on this law's own water, and the liquid's densest place. They are read here. Beside them
stand slabs with no loose water, ice toward 0 K, the critical point by slabs, and a next form of the law that is on
trial.

The law is the one that S5a lays (`engine/kernel/S5A_RESULTS.md`). Its module is `engine/kernel/kernel_s5a.wasm`,
sha256 28a8d1de…, and its record's digest is aa5b41eeeec36cc5. The logs' heads read "law 7", which names the slot and
not the law. No number of real water enters the law, a solve or a walk. The real numbers told beside them are of the
equations that `FINAL_WALKS_RESULTS.md` names. A number that a program outside the tree solves is on trial. An error
is that of the mean over the walks, or over the crowds, where nothing else is said.

`node study/forward/kernel.tiers_up/recount.mjs` forms every number of the tables again from seven files,
`past_three_*.json` in `study/forward/kernel.tiers_up/evidence`. With this file's path after it, it holds each of them
against the text. The seven keep the walks line by line, the hot slabs part by part and the crowds one by one, with
the branch, the commit and the sha256 of each source.

## The finding

**Sets of more than three waters drive the liquid apart harder than the law says.** On crowds of 17 waters at 300 K
the solves and the law part by a slope of −1.28 ± 0.38 kJ/mol a middle water in the logarithm of the volume. By hand
that makes the liquid 0.84 ± 0.25% lighter, and the law's liquid is 1.0 ± 0.2% too dense there. At 260 K the slope is
−1.07 ± 0.30. No form tried here holds the difference, and no walk has it. The solves are on trial.

**In ice the same sets push the same way.** At 240 K the slope is −2.29 ± 0.44, and by hand it makes ice 0.32 ± 0.06%
lighter. The law's ice is 0.7% too light already, so its miss grows.

**The spread walk holds its water too weakly.** Beside a ring of eight copies, with what eight copies lack added by
hand, its whole energy stands too high, by 0.35 ± 0.07 kJ/mol a molecule in the liquid at 300 K and by 0.43 ± 0.05 in
ice at 240 K. With the lack counted another way the two are 0.29 ± 0.07 and 0.31 ± 0.05. The heat of leaving the
liquid at 300 K lacks 0.49 kJ/mol, and most of that is the walk's. The ring's liquid is the denser, by 0.2 ± 0.1% at
300 K and by 0.7 ± 0.2% at 280 K. So the walk does not make the liquid too dense.

**The liquid's densest place is too cold.** Curves through slabs from 240 to 360 K have their tops between 252 and 264
K, and the middle one stands at 259 K. Real water is densest near 277 K. From 240 to 280 K the density stays between
1.017 and 1.022 g/cm³. The walks alone do not show the fall on the cold side: from 260 to 240 K it is 0.0048 ± 0.0036
g/cm³, 1.3 errors.

**The law's ice swells from 120 to 50 K, and real ice shrinks.** With no faces it reads 0.9261 ± 0.0004 g/cm³ at 120 K
and 0.9220 ± 0.0003 at 50 K. Real ice has 0.9323 and 0.9337. The cause is not shown, and the walk itself errs by more
at 50 K.

**The critical point stands over real water's.** Slabs put it at 649.6 ± 1.5 K, 24.3 ± 0.9 MPa and 0.341 ± 0.005
g/cm³. Real water has 647.096 K, 22.064 MPa and 0.322 g/cm³. The three are 1.7, 2.5 and 3.9 errors over.

**A next form of the law, on trial, mends part of the liquid and none of the ice.** Its liquid is 0.6 ± 0.1% too dense
at 300 K and 1.5 ± 0.2% at 260 K, where the final law's is 1.0 ± 0.2% and 2.5 ± 0.2% over the same stretches. Its ice
is lighter than the final law's by 0.06 to 0.15%. It is not the page's law.

## Sets of more than three waters

**The law's own words for them.** Past three waters the law has one part alone, the field's answer. Each water bends
in the field of the others, and the bent waters bend each other for two rounds (`engine/kernel/briefs/WHOLE.md`). What
the clouds of four waters do where they meet is in no part of the law.

**How a crowd is read.** A crowd is a middle water and its 16 nearest. The electrons of the whole crowd are solved,
and those of the crowd without its middle water. From the difference go the middle water alone, its 16 pairs and its
120 triples. What stays is every set of four and more that holds the middle water. Every set is solved in the whole
crowd's own functions, so no set borrows what another lacks. Each crowd is solved at two volumes, 0.06 apart in the
logarithm. Its slope is the difference of the two over 0.06, and its energy is their mean.

**Where the crowds are cut.** The list has 360 crowds, 120 of each of three places. Those at 260 K are cut from the
final law's own spread walk, each water at one side of its spread. Those at 300 K and those of ice at 240 K are cut
from classical walks of law 7, `frames_liq300.json` and `frames_ice240.json` in `engine/kernel/s4s_runs`. All were
drawn by chance before any was solved. They are solved by shares of the list, and 192 of the 360 are done. So none is
picked by its answer. Four more stand solved at one volume alone, and they are left out.

**The solves are on trial.** No solver of the kernel takes four waters. The crowds are solved by pyscf 2.15.1, outside
the kernel, in aug-cc-pVDZ on the oxygens and cc-pVDZ on the hydrogens. The mean field stands on all 192, and second
order beside it on 32 of them.

**The table.** A cell has the energy and, after the semicolon, the slope, in kJ/mol a middle water with each set
counted whole. Few crowds are solved to second order, so the difference between the solves and the law is formed in
three parts, and each has its own scatter. The form is the mean field less the law's two rounds, with a lone water's
dipole and bending as the same solves give them. The strength is those rounds less the law's own, over all 120. The
solves give a lone water a dipole of 0.795 atomic units, and the law has 0.727. Second order is read on its line
through the strength, where the 120 stand. The parts are a way to count, and their sum alone is the finding.

| | the liquid at 300 K | the liquid at 260 K | ice at 240 K |
|---|---|---|---|
| crowds in the list | 120 | 120 | 120 |
| crowds solved by the mean field | 82 | 74 | 36 |
| crowds solved to second order too | 10 | 10 | 12 |
| the law's own answer | +0.177 ± 0.103; −0.43 ± 0.37 | +0.082 ± 0.094; −0.13 ± 0.33 | −0.591 ± 0.144; +2.43 ± 0.50 |
| the form | +0.011 ± 0.042; −0.51 ± 0.16 | +0.026 ± 0.046; −0.46 ± 0.18 | −0.105 ± 0.075; −0.04 ± 0.30 |
| the strength | +0.083 ± 0.021; −0.34 ± 0.08 | +0.099 ± 0.018; −0.39 ± 0.06 | +0.345 ± 0.026; −1.31 ± 0.09 |
| second order | +0.031 ± 0.025; −0.43 ± 0.34 | +0.025 ± 0.035; −0.22 ± 0.23 | +0.095 ± 0.020; −0.94 ± 0.31 |
| **solved less the law** | **+0.125 ± 0.053; −1.28 ± 0.38** | **+0.150 ± 0.061; −1.07 ± 0.30** | **+0.336 ± 0.082; −2.29 ± 0.44** |
| a molecule's share, a quarter | +0.031 ± 0.013; −0.32 ± 0.10 | +0.037 ± 0.015; −0.27 ± 0.08 | +0.084 ± 0.020; −0.57 ± 0.11 |
| the density by hand | 0.84 ± 0.25% lighter | not formed | 0.32 ± 0.06% lighter |

A set of four is counted by each of its four waters, and a set of five by each of its five. So a quarter is a little
more than a molecule's share where fives matter. The density is the molecule's slope over 38 kJ/mol for the liquid and
over 176 for ice, as in `FINAL_WALKS_RESULTS.md`. No such number stands in the tree for 260 K, so no density is formed
there.

The 32 crowds solved to both orders, each beside the law with no line and no other crowd, say the same at wider
errors. Their slopes are −1.05 ± 0.62 at 300 K, −1.18 ± 0.55 at 260 K and −1.82 ± 0.83 in ice.

**In the liquid the difference comes in past nine waters.** The middle water with its 4 and with its 8 nearest is
solved to second order too, on all 360 crowds. A cell is the solves less the law.

| the crowd | the liquid at 300 K | the liquid at 260 K | ice at 240 K |
|---|---|---|---|
| 5 waters | +0.008 ± 0.010; +0.12 ± 0.04 | +0.023 ± 0.008; +0.07 ± 0.03 | +0.090 ± 0.006; −0.01 ± 0.02 |
| 9 waters | +0.018 ± 0.023; −0.06 ± 0.10 | +0.019 ± 0.021; +0.02 ± 0.09 | +0.147 ± 0.026; −0.73 ± 0.11 |
| 17 waters | +0.125 ± 0.053; −1.28 ± 0.38 | +0.150 ± 0.061; −1.07 ± 0.30 | +0.336 ± 0.082; −2.29 ± 0.44 |

In ice it grows with the crowd. What a crowd of more than 17 adds is not read, so no row is shown to be whole.

**No form tried takes the difference away.** Three forms of the field's answer stand beside the mean field. The first
is the law's two rounds. The second takes the rounds to their end. The third shares a water's bending among its three
atoms and goes to the end too, and its six numbers are formed on 260 sets of four. A cell is the slope that a form
leaves. On the crowds each form has the strength of the solves. On 840 sets of four each has the law's, and the cell
is the root mean square a set, where the slope itself has 0.794.

| the form | 17 waters, 300 K | 17 waters, 260 K | 17 waters, ice | 5 waters, 300 K | 5 waters, 260 K | 5 waters, ice | sets of four |
|---|---|---|---|---|---|---|---|
| the law's two rounds | −0.51 ± 0.16 | −0.46 ± 0.18 | −0.04 ± 0.30 | +0.20 ± 0.03 | +0.15 ± 0.03 | +0.17 ± 0.02 | 0.365 |
| the rounds to their end | −0.75 ± 0.17 | −0.70 ± 0.20 | −0.84 ± 0.35 | +0.25 ± 0.03 | +0.19 ± 0.03 | +0.26 ± 0.02 | 0.398 |
| three atoms bend, to the end | −0.72 ± 0.19 | −0.35 ± 0.16 | −0.11 ± 0.18 | +0.37 ± 0.03 | +0.35 ± 0.03 | +0.61 ± 0.03 | 0.283 |

The rounds to their end do worse in every column. Three atoms do better on the sets of four and worse on every crowd
of five.

A fourth form adds a term for the crowding of three contacts. It is the product of exp(−1.6 (r − 2.8)) over three
neighbours of a water, r their distances in Å, summed over every such three. Beside the law's own rounds the crowds of
17 ask for +0.0037 ± 0.0009 kJ/mol of it. It takes the liquid's slope from −0.85 ± 0.18 to −0.20 ± 0.18 at 300 K and
leaves −0.95 ± 0.41 of ice's −1.48 ± 0.41. At the solves' own strength the same crowds ask for +0.0001 ± 0.0008, which
is none. On the sets of four it takes nothing off. So it stands in for the strength, and it is not laid.

All four forms are held against the mean field alone. On the sets of four second order adds 10% to what the mean field
gives them.

## The walk's own error

The spread walk stands in for the nuclei's motion, so its own error is in every number of `FINAL_WALKS_RESULTS.md`.
That file reads it on another water. Here it is read on the final law's own, beside a ring of eight copies
(`S5I_RESULTS.md`), in slabs of 600 waters with two free faces and at a step of 5 fs.

A ring's whole energy is its potential and the energy of its copies' motion. The spread walk's is its potential, the
gap, and 3RT for the travel and the turning.

**Loose waters.** A liquid slab of the spread walk begins with 10 to 14 ps at 500 K, and a ring's with 4. Waters leave
the slab there and stand outside for most of the walk, and each of them lifts the energy (`FINAL_WALKS_RESULTS.md`).
The spread walk begins with 10 to 12 of 600 waters loose, and a ring's with 2 where they are counted. In a row that
says "laid back" every loose water is put back on the slab's face after that start.

| the walk | walks | read, ps | density, g/cm³ | whole energy, kJ/mol a molecule |
|---|---|---|---|---|
| 280 K, the ring | 4 | 40 to 100 | 1.0141 ± 0.0006 | −33.33 ± 0.05 |
| 280 K, the spread walk | 4 | 40 to 100 | 1.0062 ± 0.0009 | −32.37 ± 0.01 |
| 280 K, the spread walk, laid back | 4 | 40 to 100 | 1.0085 ± 0.0036 | −32.80 ± 0.03 |
| 300 K, the ring | 15 | 40 to 100 | 1.0067 ± 0.0009 | −31.73 ± 0.03 |
| 300 K, the spread walk | 12 | 40 to 100 | 1.0048 ± 0.0012 | −30.89 ± 0.03 |
| 300 K, the ring, laid back | 4 | 20 to 60 | 1.0099 ± 0.0030 | −31.84 ± 0.06 |
| 300 K, the spread walk, laid back | 4 | 40 to 100 | 1.0086 ± 0.0019 | −31.33 ± 0.03 |
| 360 K, the ring | 4 | 40 to 100 | 0.9696 ± 0.0013 | −27.09 ± 0.02 |
| 360 K, the ring, four more | 4 | 20 to 60 | 0.9770 ± 0.0010 | −26.93 ± 0.04 |
| 360 K, the ring, laid back | 4 | 20 to 60 | 0.9745 ± 0.0014 | −27.24 ± 0.08 |
| 360 K, the spread walk, laid back | 5 | 40 to 100 | 0.9734 ± 0.0012 | −26.84 ± 0.01 |

**What eight copies lack is formed by hand, in two ways.** Eight copies hold less motion than endless ones. The first
way is by springs, one for the travel and one for each turning, each of the spread that the walk's own width has. It
takes every water's springs to be alike. The widths stand near those of no spring at all, so it hangs on a small
difference. The second way is by the count of S5n, which gives each motion of a classical walk its own frequency. On
law 7's walks it reads that eight copies lack 0.068 of what the motion adds to the energy in ice at 240 K, and 0.046
in the liquid at 300 K (`engine/kernel/s5i_runs/rows.jsonl`). On this law's walks the motion adds twice the gap. No
error of either way is known.

**The densities.** The ring of eight is the denser, by 0.2 ± 0.1% at 300 K, and by 0.7 ± 0.2% at 280 K beside all
eight spread walks there. At 360 K, laid back in both, it stands 0.1 ± 0.2% over the spread walk. In ice at 240 K,
where nothing pushes, the ring reads 0.9229 ± 0.0005 g/cm³ and the spread walk 0.9214 ± 0.0006, 0.16 ± 0.08% apart.
Motion makes water lighter, so endless copies stand lower. It takes 3.5 ± 0.1% off law 7's ice at 240 K and 2.3 ± 1.0%
off its liquid at 300 K (`S5I_RESULTS.md`), and eight copies lack 0.068 and 0.046 of it. That is 0.24% and 0.10%.
Carried so, the ring stands 0.09 ± 0.15% over the spread walk in the liquid at 300 K, and 0.08 ± 0.08% under it in
ice. So the walk makes no part of the liquid's miss, and none of ice's that shows.

**The energies at 300 K.** The ring stands 0.84 kJ/mol a molecule under the spread walk where both begin hot. The
number splits in three:

| the liquid at 300 K | kJ/mol a molecule |
|---|---|
| the ring less the spread walk, both begun hot | −0.84 ± 0.04 |
| the same with loose waters laid back in both | −0.51 ± 0.07 |
| so the loose waters hold | 0.32 ± 0.08 |
| what eight copies lack beside endless ones, by springs | 0.16 |
| so the spread walk stands too high by | 0.35 ± 0.07 |
| the same with what they lack by the count, 0.22 | 0.29 ± 0.07 |

The rings with loose waters laid back are read from 20 to 60 ps, for they are walked no longer. Over that stretch in
both the difference is −0.56 ± 0.08.

**The same at four places.** Ice is compared at two sides of its box, 22.2 and 22.35 Å, by two walks each way at each
side. At 280 K no ring has its loose waters counted or laid back. They lift a ring, so the walk's error there is the
number told or more. The count's share is read at two of the places alone. The sign is that of four joined wells whose
exact states are known: the walk's potential stands 0.03 and 0.06 kJ/mol over them in two readings, on trial
(`engine/kernel/briefs/SPREAD.md`).

| | the ring less the spread walk | eight copies lack, by springs | the same by the count | the spread walk stands too high, by springs | the same by the count |
|---|---|---|---|---|---|
| ice at 240 K | −0.85 ± 0.05 | 0.42 | 0.54 | 0.43 ± 0.05 | 0.31 ± 0.05 |
| the liquid at 280 K | −0.53 ± 0.06 | 0.20 | | 0.33 ± 0.06 or more | |
| the liquid at 300 K | −0.51 ± 0.07 | 0.16 | 0.22 | 0.35 ± 0.07 | 0.29 ± 0.07 |
| the liquid at 360 K | −0.40 ± 0.08 | 0.10 | | 0.30 ± 0.08 | |

**What it does to a heat.** A heat of leaving is too low by as much as the liquid's energy is too high. With no loose
water it lacks 0.49 kJ/mol at 300 K, and the walk's part is 0.35 ± 0.07. At 360 K it lacks 0.24, and the walk's part
is 0.30 ± 0.08. Both parts are by springs. They are read in slabs of 600 waters, and they are taken to be the whole
liquid's. The heat capacity hangs on how the part changes from 280 to 360 K. A fall of 0.1 kJ/mol takes 69 J/(kg K)
from it, and the liquid's lacks 217. No ring at 280 K has its loose waters laid back, so that share is not read.

**The step is not the cause.** Eight spread walks at 300 K with half the step read 1.0053 ± 0.0022 g/cm³, where the
twelve at 5 fs read 1.0048 ± 0.0012. Their energy is deeper by 0.29 ± 0.04 kJ/mol, for they hold fewer loose waters. A
loose water has no gap, so the mean gap counts them. By it the eight hold 2.4 loose waters in the mean and the twelve
6.8. The sixteen walks at 5 fs draw a line of the energy by the gap, and the eight stand 0.04 ± 0.03 under it. The
ring's inner steps, 16 in the place of 8, move nothing either. At 360 K two walks of each read 0.9741 ± 0.0033 g/cm³
beside 0.9749 ± 0.0010, and −37.86 ± 0.02 kJ/mol of potential beside −37.88 ± 0.22.

**Two sets of rings at 360 K part.** Four walks of 100 ps read 0.9696 ± 0.0013 g/cm³ and four of 60 ps 0.9770 ±
0.0010. From 20 to 60 ps the first four read 0.9740 ± 0.0017, and past 60 ps 0.9680 ± 0.0011. So most of the
difference is of the stretch that is read, and a ring's slab at 360 K still thins at 60 ps.

The rings' logs end with their own means over the last two thirds of a walk. These are 1.0067 ± 0.0008 g/cm³ and
−41.39 ± 0.03 kJ/mol of potential at 300 K, and 1.0144 ± 0.0008 and −42.70 ± 0.05 at 280 K. At 360 K the two sets have
0.9698 ± 0.0012 and 0.9770 ± 0.0010.

## Slabs with no loose water

`FINAL_WALKS_RESULTS.md` tells no count of the waters that left its thick slabs, nor of those that left the thin ones
at 280 and 360 K. Here slabs of both thicknesses are walked with every loose water laid back after the hot start. A
cell is of four walks of 100 ps, read past 40, and of five for the 600 waters at 360 K. Densities are in g/cm³ and
energies in kJ/mol a molecule.

| | 280 K | 300 K | 360 K |
|---|---|---|---|
| density, a slab of 1,200 | 1.0211 ± 0.0023 | 1.0052 ± 0.0012 | 0.9731 ± 0.0023 |
| density, a slab of 600 | 1.0085 ± 0.0036 | 1.0086 ± 0.0019 | 0.9734 ± 0.0012 |
| potential, a slab of 1,200 | −43.536 ± 0.026 | −42.380 ± 0.024 | −38.812 ± 0.027 |
| potential, a slab of 600 | −42.490 ± 0.034 | −41.260 ± 0.032 | −37.644 ± 0.011 |
| the heat of leaving, no faces | 44.08 ± 0.06 | 43.42 ± 0.05 | 41.03 ± 0.05 |
| the same in `FINAL_WALKS_RESULTS.md` | 44.04 ± 0.04 | 43.38 ± 0.07 | 41.00 ± 0.09 |
| the same, real water | 44.76 | 43.91 | 41.27 |

The heats of leaving move by no more than 0.04 kJ/mol, inside their errors. The heat capacity from 280 to 360 K is
3,970 ± 50 J/(kg K), where that file has 3,970 ± 70 and real water 4,187. So loose waters are not the cause of either
miss. At 360 K waters leave these slabs again: in the mean 0.24 of 600 and 0.53 of 1,200 stand loose.

## The densest place

Slabs of 1,200 waters are walked at nine temperatures. The density is that of the middle half of a slab's height,
where no loose water stands. The colder the liquid, the longer the first stretch that is left out. It is longer than
in `FINAL_WALKS_RESULTS.md`, where the density at 260 K reads 1.0188 ± 0.0011 and at 270 K 1.0134 ± 0.0031. The climb
is what the density gains in 10 ps over the stretch that is read, on a line through each walk. An empty cell holds no
real number of this set.

| the liquid at | walks | read, ps | density, g/cm³ | climb in 10 ps | real water |
|---|---|---|---|---|---|
| 240 K | 8 | 200 to 400 | 1.0172 ± 0.0031 | +0.0006 ± 0.0003 | |
| 250 K | 8 | 150 to 300 | 1.0202 ± 0.0011 | +0.0002 ± 0.0005 | |
| 260 K | 8 | 100 to 140 | 1.0220 ± 0.0017 | −0.0002 ± 0.0012 | 0.9971 |
| 270 K | 4 | 90 to 130 | 1.0171 ± 0.0028 | +0.0006 ± 0.0014 | 0.9995 |
| 280 K | 8 | 60 to 120 | 1.0202 ± 0.0018 | −0.0003 ± 0.0011 | 0.9999 |
| 300 K | 8 | 60 to 110 | 1.0068 ± 0.0026 | −0.0010 ± 0.0008 | 0.9966 |
| 320 K | 4 | 60 to 110 | 1.0014 ± 0.0035 | +0.0015 ± 0.0012 | 0.9894 |
| 340 K | 4 | 50 to 100 | 0.9885 ± 0.0026 | −0.0018 ± 0.0011 | 0.9795 |
| 360 K | 4 | 50 to 100 | 0.9739 ± 0.0011 | +0.0009 ± 0.0010 | 0.9674 |

The next table has the top of a curve through these densities. Each curve weighs a density by its walks, and one walk
scatters by 0.0058 g/cm³. A range holds the middle two thirds of 2,000 draws of the densities within their errors.

| the densities taken | second degree | third degree | fourth degree |
|---|---|---|---|
| 240 to 300 K | 262 K (258 to 264) | 264 K (259 to 272) | 252 K (249 to 284) |
| 240 to 320 K | 259 K (252 to 263) | 259 K (256 to 261) | 264 K (258 to 269) |
| 240 to 360 K | 253 K (245 to 259) | 259 K (255 to 262) | 258 K (255 to 261) |

The tops stand at 1.020 to 1.022 g/cm³. The same curves through real water's seven densities have their tops from 275
to 279 K, where its densest place is near 277. So a curve finds the place within 2 K where the densities are sound. By
the middle curve the law's place is 18 K too cold.

**The cold side is not settled.** The density at 240 K still climbs when 400 ps end, and its last 100 ps stand 0.0055
± 0.0036 g/cm³ over the 100 before them. If it climbs on, the place moves to the cold. The walk's own error pushes the
same way: the ring stands over the spread walk by more at 280 K than at 300 K, and no ring is walked under 280 K.

## Ice toward 0 K

Ice is walked at two sides of its box, and at three in the thin slab at 50 K, two walks each. A slab of 600 waters
runs 60 ps with 10 left out, and one of 1,200 runs 80 with 20 left out. It is read where nothing pushes, on the lines
through the sides. No faces is twice the thick slab's number less the thin one's. An error is the scatter of two walks
at one side, pooled over the eleven pairs, with the ties between a walk's push and its other numbers, carried through
the lines.

The module forms a molecule's widths from the pushes on it, and only down to 109.4 K. So at 50 K the widths are given.
All molecules have the same four, those that the springs of this ice at 120 K give at 50 K. One row at 120 K is walked
with given widths too. Densities are in g/cm³ and energies in kJ/mol a molecule.

| | 120 K | 50 K |
|---|---|---|
| density, no faces | 0.9261 ± 0.0004 | 0.9220 ± 0.0003 |
| density, real ice | 0.9323 | 0.9337 |
| density, a slab of 1,200 | 0.9266 ± 0.0002 | 0.9228 ± 0.0001 |
| density, a slab of 600 | 0.9272 ± 0.0002 | 0.9235 ± 0.0001 |
| density, a slab of 600, widths given | 0.9264 ± 0.0002 | 0.9235 ± 0.0001 |
| potential, no faces | −54.216 ± 0.007 | −54.357 ± 0.005 |
| the gap, no faces | 6.370 ± 0.005 | 8.335 ± 0.003 |

The ice is 0.67 ± 0.04% too light at 120 K, as at 240 K, where it is 0.69 ± 0.09%. At 50 K it is 1.26 ± 0.03% too
light. From 120 to 50 K it loses 0.0041 ± 0.0005 g/cm³, and real ice gains 0.0014. The change from a molecule's own
widths to given ones does not make the swelling: with given widths at both temperatures slabs of 600 lose 0.0029 ±
0.0003 g/cm³.

**The walk is not sound at 50 K.** With no faces the whole energy is −44.85 ± 0.01 kJ/mol at 120 K and −44.77 ± 0.01
at 50 K. It rises on cooling, and no body's does. So the walk at 50 K, with its given widths, errs by more than the
one at 120 K, by 0.08 ± 0.01 kJ/mol at the least. Given widths alone lift the energy of a slab of 600 at 120 K by 0.09
kJ/mol. How much of the swelling is the walk's error is not read, for no ring is walked under 240 K.

## The critical point

The cube's sheet has this law's critical point by its function alone (`S5E_RESULTS.md`). Here it is read by hot slabs,
600 waters between two walls at 590, 610, 625 and 635 K, two walks each. A walk is read for 300 ps. Its first 60 are
left out, and four parts of 50 ps follow. The sheet's own two slabs, at 530 and 570 K, stand beside them in five parts
of 24 ps. A part whose liquid stands in two bodies is left out, three at 625 K and one at 635 K.

The liquid and its steam grow alike toward the critical point, and there they are one. The difference of their
densities falls as the power 0.326 of the distance to it, as in every fluid. The place is where that line ends. Its
density is on the line of the two densities' mean. Its push is on the line of the push's logarithm by 1/T.

| | parts | the liquid, g/cm³ | its steam, g/cm³ | the push, MPa |
|---|---|---|---|---|
| 530 K | 5 | 0.791 ± 0.004 | 0.017 ± 0.002 | 3.1 ± 0.5 |
| 570 K | 5 | 0.726 ± 0.006 | 0.054 ± 0.006 | 7.4 ± 0.5 |
| 590 K | 8 | 0.681 ± 0.004 | 0.056 ± 0.002 | 10.4 ± 0.2 |
| 610 K | 8 | 0.633 ± 0.005 | 0.094 ± 0.006 | 14.6 ± 0.3 |
| 625 K | 5 | 0.572 ± 0.022 | 0.121 ± 0.005 | 16.6 ± 0.8 |
| 635 K | 7 | 0.550 ± 0.009 | 0.163 ± 0.012 | 19.6 ± 0.5 |

| | temperature | push | density |
|---|---|---|---|
| **the law's critical point** | **649.6 ± 1.5 K** | **24.3 ± 0.9 MPa** | **0.341 ± 0.005 g/cm³** |
| real water's | 647.096 K | 22.064 MPa | 0.322 g/cm³ |

**The errors are the lines' own, and the walks part by more.** The first walks alone put the place at 653.2 ± 3.0 K
and the second at 643.3 ± 1.8 K, 2.8 joint errors apart. At 625 K the first walk has one part left, so its line goes
without it. The four hot slabs without the sheet's two put it at 647.7 ± 1.9 K, 23.4 ± 1.1 MPa and 0.351 ± 0.007
g/cm³. With any one temperature left out it stands from 648.8 to 650.4 K.

The sheet's function has 649 ± 9 K, 20.2 ± 2.1 MPa and 0.241 ± 0.045 g/cm³, with no reading near the place. The slabs
are the better reading.

## A next form of the law, on trial

The final law's word for three near waters is a map of 748 numbers, formed on solved triples. The next form has the
748 formed again on every triple that is solved, 12,758 of the cold liquid among them. Its sums on whole slabs, of the
liquid at 300 and 260 K and of ice at 240 K, are held at what the drawn triples say. It was formed before the crowds
of 17 were in, so nothing past three waters is new in it. It is on trial and has no tier. Its module is
`engine/kernel/water_runs/crowd/law12/law12.wasm` on the branches that walk it, sha256 e82b5008….

Densities are in g/cm³. The two laws are read over the same stretch.

| | the next form, on trial | the final law | real |
|---|---|---|---|
| the liquid at 260 K, a slab of 1,200, past 100 ps | 1.0118 ± 0.0024 (8 walks) | 1.0220 ± 0.0017 (8 walks) | 0.9971 |
| the liquid at 280 K, a slab of 1,200, past 60 ps | 1.0054 ± 0.0029 (4 walks) | 1.0202 ± 0.0018 (8 walks) | 0.9999 |
| the liquid at 300 K, a slab of 1,200, past 40 ps | 1.0024 ± 0.0012 (8 walks) | 1.0070 ± 0.0022 (8 walks) | 0.9966 |
| ice at 200 K, a slab of 600 | 0.9235 ± 0.0003 | 0.9249 ± 0.0005 | 0.9261 |
| ice at 240 K, a slab of 600 | 0.9201 ± 0.0005 | 0.9214 ± 0.0004 | 0.9213 |
| ice at 260 K, a slab of 600 | 0.9179 ± 0.0004 | 0.9184 ± 0.0009 | 0.9186 |

It stays too dense in the liquid, by 0.6 ± 0.1% at 300 K, 0.5 ± 0.3% at 280 K and 1.5 ± 0.2% at 260 K. Its density
still grows from 280 to 260 K, by 0.0065 ± 0.0037 g/cm³, and it is walked no colder. So no densest place shows in it.
Its ice is the lighter at all three temperatures, and the final law's with no faces is too light already.

The new numbers take 0.45 ± 0.25% off the liquid at 300 K. `FINAL_WALKS_RESULTS.md` has 0.4 ± 0.2% for the noise of
the solved triples there, by hand on the final law's own places. The walk bears that out.

## What the misses are made of, by hand

Each part here is read beside the final law, and none is laid in it. The first row is this file's, by the crowds of
17. The last of the parts is this file's too: the ring's density, carried to endless copies, less the spread walk's.
The others are the rows of `FINAL_WALKS_RESULTS.md`. A cell is a change of the density in %, and + is denser. A part
with no error has none known, and none is counted in the sum's.

| | the liquid at 300 K | ice at 240 K |
|---|---|---|
| sets of more than three waters | −0.84 ± 0.25 | −0.32 ± 0.06 |
| the noise of the solved triples that the map is formed on | −0.41 ± 0.24 | +0.04 ± 0.10 |
| a wider space for the pair's pull on the arms | +0.20 | +0.10 |
| a water's own stretch and bend together | −0.02 ± 0.13 | +0.02 ± 0.04 |
| a wider space for the pull of three past second order | −0.09 ± 0.05 | −0.01 ± 0.01 |
| the far pull of three past 14 bohr, and four waters' own far pull | +0.13 | +0.06 |
| the walk's own error | +0.09 ± 0.15 | −0.08 ± 0.08 |
| all of them | −0.94 ± 0.40 | −0.19 ± 0.15 |
| the final law beside real water | +1.04 ± 0.22 | −0.69 ± 0.09 |
| what they leave | +0.10 ± 0.46 | −0.88 ± 0.17 |

By hand the parts take the liquid's miss at 300 K, within an error of 0.46%. In ice they add 0.19 ± 0.15% to the miss,
and its cause is not among them. All the rows of parts but the walk's are on trial. No walk holds them all. A sum is
formed before it is rounded. None is formed for the cold liquid, where the miss is twice as large.

## What is not done

- No edition of the law takes in the sets of more than three waters. A form for them, its forming and its gate are a
  tier's work.
- 168 of the 360 crowds of 17 are not solved, and 32 alone are solved to second order. No crowd has more than 17
  waters.
- The crowds at 300 K and of ice stand at law 7's places, and not at the final law's.
- No ring of copies is walked under 280 K in the liquid, nor under 240 K in ice. None at 280 K has its loose waters
  laid back. The ring's outer step of 5 fs is not halved.
- What eight copies lack is formed by hand, and the count's share of it is law 7's. No ring of 16 is walked.
- The liquid at 240 K has not settled, and none is walked colder.
- No walk with a molecule's own widths stands under 109.4 K.
- The next form of the law is read at no place but the six of its table.
- No gate of the tree reads these solves or walks.

## Where the solves and the walks stand

Each branch is named with a commit where all that is read of it here stands. The solves are in
`engine/kernel/water_runs/crowd/whole` and `engine/kernel/water_runs/fours`. The walks are in `props/ten`,
`props/ring`, `props/half`, `loose` and `law12/out` of `engine/kernel/water_runs/crowd`, and the hot slabs in
`engine/kernel/water_runs/hot`. The thick slabs of the densest place from 260 to 360 K, the thin ones begun at 500 K
and the ice at 240 K are those of `FINAL_WALKS_RESULTS.md`, but for the eight thin ones at 300 K on
`claude/water-runs-36`.

| branch | commit | what is read of it |
|---|---|---|
| `claude/water-runs-23` | `bd6eeab9fb67a2f35fbc1721a6843ef110791f69` | crowds of 17 waters |
| `claude/water-runs-24` | `977af6a66072c0cabb860fa6b0acb3e990221f8d` | the liquid at 300 K, 1,200 waters laid back, four; the hot slabs |
| `claude/water-runs-31` | `741618a14469557e5e84b29cca229b797bc39316` | the liquid at 250 K, four, and at 300 K by half the step, four; ice at 50 K, ten, and at 120 K with widths given, four; the list of the crowds |
| `claude/water-runs-32` | `adcb6c476d3c0a369e965f43aaf8dfa5ebf1c297` | the liquid at 300 K, four; crowds of 17 and of 9; lists of the crowds |
| `claude/water-runs-33` | `b6048f5f9e7bd525b525ce418c9cd28770473e0d` | the liquid at 260 K, four, and at 300 K, 600 waters laid back, four; rings at 300 K, three, and at 360 K, eight |
| `claude/water-runs-34` | `d7d40372e0d4d7cfd624a6973a250f8950570529` | the liquid at 300 K, four; rings at 300 K, four; the next form's ice, twelve |
| `claude/water-runs-35` | `ea3b2aabb48a4eb692f2d4fb150da193ab1ce8f1` | the liquid at 260 K, four, at 280 K, 1,200 waters laid back, four, and at 300 K, 600 waters counted, four; rings at 360 K, four |
| `claude/water-runs-36` | `8400e268882c5319657075dca3aff0eb30f76e8a` | the liquid at 270 K, four, and at 300 K, 600 waters, eight; rings at 300 K, laid back, four, and of ice at 240 K, four |
| `claude/water-runs-37` | `79b658db001189b5691de41e6c04243f10947279` | the liquid at 360 K, laid back, five of 600 waters and four of 1,200; rings at 280 K, four, and at 300 K, four |
| `claude/water-runs-38` | `ab095a3294e57629a6241915004275e34d1f67ae` | the liquid at 280 K, four, and at 300 K by half the step, four; ice at 120 K, eight; rings at 300 K, four |
| `claude/water-runs-39` | `67a334da47f84823b543e61b4ce61919b16a4289` | the next form's liquid at 300 K, four |
| `claude/water-runs-40` | `474b3c8560b35d3a31b49eb590f8ddb845f5ca68` | the next form's liquid at 260 K, four; the walks that the crowds at 260 K are cut from, in `cold260` |
| `claude/water-runs-41` | `4cce53dfc8982a356ccf664e4b07df61f6e87a87` | the liquid at 250 K, four, and at 280 K, four; the next form's at 260 K, four |
| `claude/water-runs-42` | `bb82f0ac4b65312990c37f3baf3f55de840033ef` | crowds of 17 and of 5; sets of four |
| `claude/water-runs-43` | `0af08866c42ba4058e2380c7e0d122c042a37018` | crowds of 17 and of 9; sets of four |
| `claude/water-runs-44` | `e462b1312edd6c2446094347856a2284f89d9e36` | crowds of 17, of 9 and of 5 |
| `claude/water-runs-45` | `2ba1f332e0c17162445d3e1911e17f6291f2778a` | the next form's liquid at 280 K, four |
| `claude/water-runs-46` | `756290d8141a40922504a44894878c0b401e7e1e` | the liquid at 240 K, four, and at 360 K, four |
| `claude/water-runs-47` | `316cae77f875edd4ca1e759b2c585d874c7b8a12` | crowds of 17 |
| `claude/water-runs-48` | `313933df4d03ff2adf823479bdc11be7a7ac72ba` | ice at 240 K, 600 waters, four; crowds of 17 |
| `claude/water-runs-49` | `84a66a3f7710ffd8081df10b7decf678d99abf59` | crowds of 17 and of 9 |
| `claude/water-runs-50` | `83cfffeca84bd4dbc9dc5791ee40c32425b9fab1` | the liquid at 320 K, four; crowds of 17 and of 9 |
| `claude/water-runs-51` | `d0532c44e884581ed2948a5e3821f91ca29b653a` | the liquid at 240 K, four, and at 340 K, four |
| `claude/water-runs-52` | `5ea62560bdcedc244e8a12cdde82e431ea222152` | the liquid at 280, 300 and 360 K, 600 waters, twelve; crowds of 17 |
| `claude/water-runs-53` | `909fe5fb9f700c56db7c831d3c453609d66f0ec9` | the next form's liquid at 300 K, four |
| `claude/water-runs-55` | `04721bc2d876e658ed41a98ec846712ebc6d120f` | the liquid at 280 K, 600 waters laid back, four |
