# Line hot (machine 4): the critical point's reading, issue #552

On main the sheets put law 7's critical point at 690.8 +- 14.3 K (classical) and 680.2 +- 13.4 K (counted). Real
water's is 647.1 K. On trial most of that 44 K is the way the sheet reads it.

## On trial, outside the tree
Four slabs of law 7's liquid beside its own steam (press5v.mjs, unit W2), at the places' temperatures 413.72,
473.39, 523.39 and 563.33 K. The classical liquid stands at 942.6 +- 1.5, 880.3 +- 2.4, 816.2 +- 2.5 and
740.5 +- 4.6 kg/m3.
Reader 1: real water's own coexistence curve (iapws95.mjs), its temperature axis stretched by one factor so that
its liquid branch meets the four slabs. It gives 647.1 +- 3.1 K for the classical law 7.
Reader 2: the universal law, rho_l - rho_v = B (1 - T/Tc)^0.326 with a straight diameter. From those four
temperatures it gives 679.6 +- 3.1 K for law 7 and 676.4 +- 3.0 K for real water itself: 29 K high. From 590 to
635 K it reads real water at 646.5 +- 0.7 K.
The sheet's function has no box between 0.226 and 0.397 g/cm3 at 694 K; its critical point is its own place.

## Tasks
1. Slabs of law 7, classical, as the pass walks them, at the places' temperatures 590, 610, 625 and 635 K, and one
   of them at twice the molecules. Both densities with errors, the steam's pressure, the slab's thickness.
2. The universal law's reader as a host, run first on real water's own densities at those temperatures. Bar: within
   3 K of 647.1 K. Planted fault: the exponent 0.5.
3. Law 7's classical critical temperature, density and pressure by that reader. Foretold on the leading machine:
   between 640 and 660 K. Over 665 K counts against the walk and is reported so.
4. The sheet's builder (engine/crates/holon-kernel-ref/examples/sheet5v.rs, src/water5/fluid5v.rs,
   engine/kernel/sheetgate5v.mjs): hold its function to the slabs' critical point, with a planted fault in the gate.
   Lay the classical sheet again on trial from the tree's own units (engine/kernel/s5s_runs/) and print every row of
   the table in engine/kernel/COUNTED_RESULTS.md beside main's.
5. The vapour's conduction again: on main W3's error is 31% against a bar of 10%.
