# Line page (machine 8): the site's water cube on the kernel's own water, issue #553

The research lead's words: "then upgrade the .io page to use the new kernel".

## What stands
The site's page is docs/water-cube/. The site publishes it from main's docs/. Its cube runs on real water's sheet
(sheet5.bin) by the kernel's flow module (kernel_s5f.wasm). Its zoom's clock is kernel_s5t.wasm. Its molecules are a
model in JavaScript (cube-atoms.js, a rigid published water). The kernel's own water is not on the page.

engine/kernel/live5h/ is in this branch from the leading machine and was never shipped. It is the live cube: one
HTML file with two waters side by side, real water and the kernel's own, on kernel_s5h.wasm, the cells' own clock
(briefs/CELLS.md). Its README says how it is built and checked.

The kernel's own sheets on main are law 7's: engine/kernel/s5s_runs/press/sheet5v.json (classical nuclei) and
press/counted/sheet5v.json (counted). The builder is holon-kernel-ref's example sheet5v. cube5.mjs --water DIR lays a
water's cube. conformance/water_observatory/cube_port/ holds the page's port and its checks. briefs/SHEET.md, RUNS.md
and COUNTED.md say how a sheet and a page folder on a water are made.

Law 8's sheet replaces law 7's when the leading machine sends it. Build everything so that a new sheet is one
command.

The supercritical zoom's change is being finished on the leading machine. It arrives as a commit on your branch, and
the leading session tells you. It touches docs/water-cube/cube-molecules.js, index.html and smoke.mjs, and the cube
port's check_runs.mjs, runs.list, runs/ and README.md. Until it arrives, do not edit those files: work in new files
and in live5h.

## Tasks
1. Build the live cube as it stands, with law 7's counted sheet as the kernel's own water (the classical one if the
   counted one cannot be laid; say which): waters.mjs, build_live.mjs, check.mjs, browser.cjs. Its numbers and its
   pictures, under water_runs/page/.
2. The design, short, in REPORT.md before the build. The aim: a visitor sees the kernel's own water run, real water
   is one switch away, and the page says which is drawn and where the two differ. The cube runs on the cells' own
   clock where that is faster. The molecules run by the kernel's own law if a module of it holds the view's
   molecules at the page's pace in a browser: law 7's module is kernel_s5s.wasm; measure its cost for the view's
   count of molecules, as the median of five processes. If it is too slow, say so with the number, and the model in
   JavaScript stays, named on the page as what it is.
3. Build it in docs/water-cube/ once the zoom's commit is in: the two waters, the switch, the texts, the smoke test
   with planted faults for the new parts, the cube port's checks. Every number on the page comes from a sheet or
   from the kernel; none is typed twice.
4. A dive in Chromium at a phone's size and wide, for each water. Pictures under water_runs/page/.
5. One command that lays a new sheet into the page and runs the smoke after it.

Nothing goes on the site from your machine. The site publishes from main, and the merge is the research lead's.
The page's texts: plain words. They state what is the kernel's, what is a model, and what is left out. No boasting.
