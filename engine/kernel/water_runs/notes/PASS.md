# Line pass (machine 7): the pass heard again with its spectra kept, issue #546

The counted column on main carries the step's fault. Its rows were heard by the count (S5n) on law 7's classical
walks, and the spectra were not kept. The walks repeat by bits. This line walks the pass again, keeps every
spectrum, and states every counted row with the step right. The same spectra serve the next law: its free energy is
the mean of the count on the classical walk and the count on the spread walk, half each.

## What is known
The count takes the heard frequency om = pi j/(1024 gap t) as the spring's own (engine/crates/holon-kernel-ref/
src/water5/count5.rs, weigh; engine/kernel/src_s5n/9v_count5.wat, $u_weigh). A leapfrog of step t swings a spring
w at W with w = (2/t) sin(W t/2) and draws its places hotter by tan(y)/y, y = W t/2. So for bin j:
y = pi j/(2048 gap), the spring's own frequency is (2/t) sin y, and the bin's share is its heard share times
y cos y/sin y, each motion made whole again (travel 3, a turning 1).
On trial, law 7, 240 waters, places at 294.7 K, 10 ps: the count's free energy as read 2.6815 (5 fs), 2.6080
(2.5 fs), 2.5418 (1.25 fs) kJ/mol; right 2.5565, 2.5783, 2.5347. Closed form over the pass: free energy −5.3%
(250 K) to −4.7% (320 K), ice −5.0% at 240 K, each ± 0.5; energy −4.4 to −4.9%; push −8.7 to −10.0% ± 1.
The leading machine builds the count with its step right as a kernel tier (S5c). This line does not build it.

## Tasks
1. Find how the pass was walked and heard: briefs/COUNTED.md, COUNT.md, SHEET.md, FINE.md; the hosts row5s.mjs,
   press5v.mjs, count5v.mjs, hear5v.mjs; the counted sheet's block in engine/ci-gates.sh; the units in
   engine/kernel/s5s_runs/ (row/, press/, press/counted/). One module holds law 7 and the count: build_s5n.sh makes
   it from S5s's fragments (its usage line names the law's argument). Walk one unit again and show that its numbers
   equal the tree's by bits. If they do not, stop and write why.
2. Walk every heard unit of the pass again, through a list, with each hearing's spectrum kept: every bin of travel
   and of each of the three turnings, as the kernel holds them before the weight, with the gap, the step, the
   places' temperature and the box. Commit the spectra under water_runs/pass/spectra/ in a compact form.
3. A host that forms the count from a kept spectrum two ways. As main does: it gives the tree's counted readings
   within rounding, which is its test. With the step right, by the closed form above. A planted fault for each: the
   weight left out; the wrong gap. Print for every row the free energy, the energy, the heat and the push: as read,
   right, and right over read.
4. Six more boxes of the liquid in the pass's own form, at 0.97 and 1.05 g/cm3 and baths of 265, 280 and 300 K,
   heard the same way, spectra kept.
5. The counted readings with the step right for every row, as a file in the form of
   s5s_runs/press/counted/readings_counted.json, and the counted sheet laid from it by the tree's own builder
   (holon-kernel-ref's example sheet5v, count5v.mjs read and test). Every row of the table in COUNTED_RESULTS.md:
   on main, with the step right, the difference. Real water's column is copied from that table and steers nothing.
6. When the leading machine sends the spread walk's module (S5g): the same pass by it, with its own spectra kept.
