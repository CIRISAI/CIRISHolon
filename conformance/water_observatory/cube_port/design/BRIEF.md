# BRIEF: water cube on the relational kernel, and a new world model

Written by the session lead for every agent of this job. Read it whole before anything else.

## The request (the research lead's words)

> Port the water cube to the new kernel maximally - it will require finding the right way to run the kernel to get h2o and the appropriate viscosity. Start a new world model like the ladder but purely based on the final paper's physical assumptions and the holon concept that the object scales to the acuity and phase of the reader etc...

- "the water cube" = `docs/water-cube/` (today: Rust `KmWorld` + a 64^3 shader fluid; no kernel).
- "the new kernel" = the relational SIMD family of 2026-12-15 in `engine/kernel/`: `kernel_relational_simd.wasm` (`rs_*`, `fd_*`), `kernel_contact_simd.wasm` (`pair_*`), `kernel_walkers_simd.wasm` (+ `walkers.mjs`), `kernel_collective_simd.wasm` (+ `collective.mjs`, `clusters.mjs`, `channels.mjs`, `collective_boxes.mjs`).
- "maximally" = CLAUDE.md "The maximal": nothing is an input or a setting; every number is *derived* (cite the record), *run* (a kernel read with its regime), or *a derivation owed* (name the campaign).
- "the final paper" = `papers/one_walk/one_walk.tex` ("One walk", tag `one-walk`). It has zero occurrences of water, H2O, atom, molecule, chemistry, fluid, viscosity, acuity.
- "the holon concept" = `OBJECT.md`: a holon is "a certified sufficient statistic at an acuity: the smallest closed view its consumer cannot remove within its budget, with a price for what it drops"; "a holon is simulated as finely as its reader resolves".
- "like the ladder" = `docs/ladder/` (zoom axis, rungs, told scenes, gates).

## Where things are

- Worktree (the only place repo files are written, and only by agents told to write): `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` (branch `worktree-water-cube-relational-kernel`, base `0aa4577b`). Never touch `/home/user/cirisai/cirisholon` itself. Never push. Never open a sealed record.
- Scratch: `/tmp/claude-0/s/139123152730/scratchpad/`. Tools: `export PATH=/tmp/claude-0/s/139123152730/scratchpad/bin:$PATH` gives `wasm-tools` 1.264.0. Node v22, cargo 1.95, python 3.13, Chromium + Playwright (`require('playwright')`, no install). 4 cores, 15 GB RAM, shared by up to 8 agents: run under `nice -n 19`, at most 2 threads and 3 GB per process, single runs under two minutes, one heavy run at a time per agent.
- Digests written by ten readers (each 20-50 KB, read the ones your task names): `/tmp/claude-0/s/139123152730/scratchpad/digests/{paper-define-derive, paper-identify-predict-words, water-viscosity-record, water-cube-page, kernel-relational, kernel-contact-walkers-collective, ladder-world-model, holon-acuity-phase, kernel-process-style, walk-to-atoms-bridge}.md`.
- The lead's probes (Node, runnable): `/tmp/claude-0/s/139123152730/scratchpad/explore/{fd_probe, triple_probe, triple_rel, read_diffusion, tier_closure}.mjs`.

## What the lead has run (first-hand; regime stated)

1. `kernel_relational_simd.wasm` rebuilds bit-identically from its three fragments (sha256 `9bbe340a...6cdd`).
2. `fd_*` at L=24: norm conserved to 3e-15, `fd_beat_inv` returns the state, copies mix at mix=1.
3. Three exact walkers (`walkers.mjs`, theta=pi/24, q=-1/3): on L=4 the free beat is a rigid translation (walkers never spread); with contact the three-coincidence weight falls 0.9866, 0.9474, 0.8857, 0.8066, 0.7164, 0.6216 over beats 1-6. On L=8 (relative coordinates) the free walk returns exactly every 4 beats; with contact the weight at beats 4 and 8 is 0.9878, 0.9521. Small boxes are ruled by exact recurrences: they are not hydrodynamic boxes.
4. One walker under the paper's read, exact mode channel `rho_q(k) -> sum_r K_r(k+q/2) rho_q(k) K_r(k-q/2)^dagger` (`read_diffusion.mjs 40 8`): free walk ballistic; engine's reader (kept, pi/60 a step) still super-diffusive at beat 40; a fresh reader with a whole bit every step is diffusive from the first beats, D = 0.3725 cells^2/frame at k-grid 8 (a hand chain gives 0.36265; the 2.7 % difference is unresolved).
5. Tier closure (`tier_closure.mjs`, plane-wave algebra): one fine beat at wave number r equals one frame of the grid three times coarser at 3r, with a defect proportional to r^3 (exactly zero along an axis; d/r^3 = 38.45 on (1,1,0), 44.26 on (1,1,1)). Read: the coarse reader's frame is the fine reader's beat, at a price of third order in the wave number.

## Facts of record the job must respect

- "No viscosity has ever come from the walk or from a kernel." Transport is on no many-body record. The record's only model viscosity is `eta(k = 0.27 A^-1) = 4.4e-4 Pa s` on 432 model waters (Rust, RESPONSE-1), as "the driven mode's rent": "that holonomy IS the rent, and its rate Gamma = (4 eta/3 + zeta + ...) k^2 / 2 rho is the viscosity". `FAST_AND_SLOW.md`: "A viscosity or a diffusion constant must be measured once."
- The chain walk -> electron -> atom -> molecule is owed at several links (the electron's mass and term, the low-energy coupling, the bound state of electron and nucleus: no campaign number). An ab-initio H2O from the walk is on no record.
- `fd_*` is one linear one-body field: packets superpose and never meet; n(k) is conserved mode by mode. `rs_*` walkers translate in lockstep and never approach. The contact tier is exactly two walkers; the walkers tier is exactly N <= 6; the collective tier is one tagged walker with symmetric spectators.
- Open items that this job sits under: bridges C10-C12 ("Coarse-grained stress and its response"), A9-A11, campaign 148 ("Drive, skip, rent and echo with more than one walker", records so far: none), campaign 27 (water's open readouts, `eta(k -> 0)`), campaign 44 (owed: a finite-density read on `kernel_relational_simd.wasm`).
- Measured water, regime 20 C and 1 atm: `eta = 1.002e-3 Pa s`, `nu = 1.003e-6 m^2/s`, `D = 2.0e-9 m^2/s` (2.3e-9 at 25 C), sound 1,482 m/s (1,497 at 25 C), density 998 kg/m^3, spacing 3.1 A, O-H 0.9572 A, H-O-H 104.5 degrees, dipole 1.8546 D.
- Walk units: cell 1.794e-35 m, frame 5.98e-44 s, cell x c = 5.379e-27 m^2/s. A tier-j cell is 3^j cells and a tier-j frame is 3^j frames (Ruling 2.37): light is one cell a frame at every tier, and a diffusivity of X cells^2/frame at tier 0 is X / 3^j at tier j.

## The lead's working notes (leads to test, NOT findings)

- N1. **"The walk has no viscosity. A reader has one."** The joint walk is reversible (the inverse returns every bit). A view that keeps less than the joint state (one walker out of N, a coarse cell out of 27, a reader's record dropped) is not closed: `P T Q != 0`. The rate at which a kicked shear mode leaves the view is the rent; `nu(k) = Gamma(k) / k^2` in the reader's cells^2 per frame. Candidates for the instrument: the transverse link kick and current response already in `channels.mjs` (`current`), the exact walkers kernel with contact on and off, the exact two-body ports.
- N2. **Kubo / kinetic route.** From the exact two-body contact at fixed total momentum, the collision rate of a uniform walker gas at density n, then `nu(n)` and the sound speed, hence the viscous length `nu / c_s` in cells. Water's viscous length is `nu / c_s = 6.8 A` (2.2 molecule spacings).
- N3. **Reader similarity.** Hydrodynamics keeps only dimensionless groups. If a kernel run has a hydrodynamic regime with lattice viscosity `nu_lat` and sound speed `c_lat`, a reader with cell `a` and tick `t` reads it as water exactly when `a^2/t = nu_water/nu_lat` and `a/t = c_water/c_lat`. That fixes the reader's acuity and phase; it does not derive water's viscosity.
- N4. **H2O as a typed cell.** Prop 2.27 types cells of several words `[1,1]`, `[2,1]`, `[1,1,1]`; Thm 2.30: three see what pairs do not; DISC-04: a closed triple under one-axis weighting shifts its shares by `+z, +z, -2z`. Numerology seen and NOT to be passed as derivation: charges `(+1/3, +1/3, -2/3)` at water's measured geometry give a dipole of 1.878 D against 1.8546 D; `arccos(-1/4) = 104.4775` degrees against 104.48-104.52. Neutrality alone forces `+z, +z, -2z` for any AB2 molecule.
- N5. **The tier map is the zoom.** `reduce27` (27 -> 1, retained amplitude, fine norm, discarded norm) is the reader's acuity; the reader's phase is where in its own beat it reads (step 0..14, the three faces 0, 1/3, 2/3, 1; kept or fresh; travel then read, or read then travel). About 128 tiers run from the cell to the horizon (`3^128 = 1.2e61` against `N = 9.243e60` cells).
- N6. Dimensionless water, 20-25 C: `nu m / hbar = 285`, `D m / hbar = 0.65`, `Sc = nu / D = 435-500`, `nu / (c_s a) = 2.2`. The FHP lattice gas of the old record gave `Sc = 0.108` and was killed against 435.

## Rules for every agent of this job

- A doubt is a run: test a lead on the kernel and report the number with its regime (grid, walkers, schedule, theta, q, mix, twist, beats, state). Say exactly what was run and what was not. Never invent a number. Never present a coincidence of numbers as a derivation; say "coincidence, no derivation on record".
- Hand-written WebAssembly is the instrument; Node `.mjs` and bash are hosts and harnesses; no Python campaign scripts in the repository.
- Writing that will be committed follows CLAUDE.md "Writing" and "The maximal": no hedge words, the regime with every number, captions in middle-school English, no durations, "derived / run / a derivation owed (campaign)".
- Explorers write only under their own scratch directory `/tmp/claude-0/s/139123152730/scratchpad/explore/<name>/` and return a short structured report; the full report goes to `/tmp/claude-0/s/139123152730/scratchpad/explore/<name>/REPORT.md`.
