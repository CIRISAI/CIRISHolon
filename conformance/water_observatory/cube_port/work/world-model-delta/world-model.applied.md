# The reader: a world model on One walk and the holon contract

Design document, architect "world-model". Nothing in the worktree was changed to write it.
Worktree: `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` (paths below are relative to it unless they start with `/tmp`).
Scratch checks: `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/` (`wm0` to `wm14`, `registry/`).
The sibling design `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (the water cube's port) was read whole after it appeared; D.1 says what the two pages share, one reader kit, and what each keeps.
Revised on 2026-12-21 against the frozen reader contract `engine/kernel/SPEC_READER.md` ("The kernel, tier READER", FROZEN 2026-12-21, committed at `9c0d833d`, sha256 `e1f4275235c08531016ec6f44429b3e98fc6372867ccd0b77aff098a9e1eb62a`), against `/tmp/claude-0/s/139123152730/scratchpad/design/tiers-and-water.md` with its check (STANDS-WITH-FIXES, 16 faults, every fix taken), and against the paper's lines on the tier (`papers/one_walk/one_walk.tex:787, 881-893, 1972`). The changes are listed in `/tmp/claude-0/s/139123152730/scratchpad/design/world-model-delta.md`.

How to read a number here: every number is either printed by a program run in this session (section F names the script) or quoted from a file with its path. A regime stands beside each.

Words used with one meaning throughout:

- **site**: a point of the kernel's lattice, half a cell (Definition 1.1: sites are counted in half-cells).
- **step**: one conditional shift of the walk (Appendix W "hop"); a frame is five steps, a beat fifteen. The kernel's exports say `hop`.
- **place**: a position in the beat, `0` to `14` in the kernel (a tier's `hop` word, "the tier's place in its own beat, 0 to 14: the hop it takes next", `engine/kernel/SPEC_READER.md` section 2; `rd_hop` and `rd_hop_inv` return tier 0's), `1` to `15` in a declaration's `position.at` (`at = p` for `p` from `1` to `14`, and `at = 15` for `p = 0` after a whole beat; "A place is a whole number from 1 to the cycle's `length`", `standard/HSL-DRAFT.md:270`). Place `p` means "after `p` completed steps". The faces of the beat are places `0`, `5`, `10`. A reader has two places: the place at which it began, tier 0's `hop` when `rd_sync` is called (`SPEC_READER.md` 4.4), and the place at which it looks (B.2).
- **tier `j`**: a reader whose cell is `3^j` cells and whose frame is `3^j` frames. The frame is Ruling 2.37 (d): "a frame of tier $j$ is $3^j$ frames" (`papers/one_walk/one_walk.tex:881-882`). The width is in part (e), a named hypothesis on the first frame's horizon, "A scale of $3^s$ cells fits it exactly when $s \le 1$: the cell and the three-cell step, not nine cells" (`:884-885`), and in the steps, "tier one, the three-cell step" (`:891`). RIPPLES-1 states the two together: "C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every tier keeps one tier-cell per tier-frame" (`conformance/omega/RIPPLES1_STAKE.md:47-48`). This is the paper's sense of the word, and the only one the page shows. The register's sense, and where the two meet, are in A.1a.
- **view**: the exact function of the finest field that a tier's reader is shown (the 27-to-1 reduce, stacked).
- **own walk**: the same walk run on the tier's own sites, one step for every `3^j` steps of the finest walk.
- **the paper**: `papers/one_walk/one_walk.tex` (sha256 `c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e` at this reading).

Contents: A the model and its law. B the axes and the ten stations. C the architecture. D sharing with the water cube, and what the ladder keeps. E the seventeen requirements. F the checks run and the runs owed. G the draft declarations, as checked.

---

## A. The model

### A.1 In one paragraph

The page shows one object, the walk of One walk on a box of half-cell sites, and nothing else. A reader looks at it. The reader has a width (its cell is `3^j` cells), a place in the beat at which it began to read, a place at which it looks, and a budget it states. The walk carries its own reader as well, the two-state record of Definition 1.8, which is kept or let go and which reads after the travel or before it. What the page draws is computed by the kernel from the walk's state and from the reader: every block of 27 sites is one site for the reader one tier up, with the norm the block keeps and the norm it drops. The reader's width and place change what is drawn and what is reported as dropped; they change no byte of the walk. The walk's own reader changes the walk, because a read is a meeting. Ten stations follow the ten movements of the paper's afterword; each is a kernel run, with the paper's statement, its mark, and for an identification its test and its Killed by line. Where a reader asks for what the kernel does not hold, the page refuses by name and names the run that would lift the refusal.

### A.1a Two senses of tier, and where they meet

The record uses the word "tier" in two senses. They meet at one place, and the page says which sense it shows.

**The paper's tier.** A reader whose frame is `3^j` frames: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once: by the end of tier $m$'s beat every tier below has ended its own" (Ruling 2.37 (d), `papers/one_walk/one_walk.tex:881-882`). Its width is `3^j` cells: part (e), a named hypothesis on the first frame's horizon, says "A scale of $3^s$ cells fits it exactly when $s \le 1$: the cell and the three-cell step, not nine cells" (`:884-885`), and the steps name "tier one, the three-cell step" (`:891`). RIPPLES-1 states the width and the frame together, "C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every tier keeps one tier-cell per tier-frame" (`conformance/omega/RIPPLES1_STAKE.md:47-48`), and the factor is three because an isotropic tier needs a whole number of beats, "and `3` is the smallest" (`conformance/omega/RIPPLES1_AMEND1.md:83-86`). The paper's prose has the word at three places: Ruling 2.37 (`:881-893`), and "tier by tier" of the hand-written kernel against its reference (`:787`, `:1972`), which is the kernel's sense in the table below.

**The register's tier.** "A tier is a Closed view of the tier below that its consumer carries" (`OBJECT.md:29`). Closed and carried are both measured (`TIERS.md:26-30`). The `tier` standing owes "TWO things: a closure certificate, and a `price` that reads carried for the consumer named in `carried_by`" (`standard/HOLON-DECL.md:173`), and one row of the register holds it, the fluid element (`:190-192`). "What is shared across tiers is the procedure, not the law" (`TIERS.md:57`).

**Where they meet: what the tier above inherits.** The stacking theorem: "a tier over a tier is a tier — the coarse tier's fine step must be the fine tier's coarse update, and the composite certificate is `closed_comp`" (`lean/CIRISHolon/Tier.lean:38-40`). The tier above inherits the tier below's coarse update as its own step. On the free walk that update is the walk itself at three times the cell. The 27-to-1 view of a frame driven by whole steps of three is the frame one tier up, "measured `4.4e-17` to `7.9e-17` on random states, L = 6, 12, 18" (`conformance/unify/reader_explore/tier-reader/REPORT.md:11`); on the frozen contract this is gate G-RD4, `ForcedThree.tripled_is_driven` on the kernel (`engine/kernel/SPEC_READER.md` section 8; the prototype's largest distance `4.417e-16` over 18 cases, `0.0073` of its bar). Over the beat, "the coarse reader's walk is the same walk at three times the cell, and nothing else" (`REPORT.md:12`). So the paper's tier above is **a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8).** The closure is measured and the price is not: "the discarded norm is a bound, not the price" (`REPORT.md:13`), and the price "takes both tiers run side by side to read it" (`REPORT.md:187`). The frozen contract holds the instrument, `rd_defect(j)`: `sqrt(res0 / res1)` "is the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm" (`SPEC_READER.md` 4.5). In the limit the price is one number for every tier: "`eps_j -> eps_infinity + O(3^-j)` for any massless walk: the ladder of closed views has a fixed point, and every tier pays the same closure price in the limit. **Equal price per tier is forced.**" (`RIPPLES1_STAKE.md:275-276`).

**Where they part.** With the kernel's encounter on, the tier map does not close as the encounter stands: "The fd_* encounter does not scale with the tier as it stands" (`REPORT.md:16`). The price over one fine beat, side 18 to 6, is `0.2207` with the coarse pulse at the same angle and `1.203e-2` with it tripled at mix `0.25`; at mix 0 tripled the uniform state closes (`8.167e-16`) and a plane wave pays at first order off the y axis, `d / r` `1.0906` along `(0.36, 0.48, 0.8)` and `0.2957` along x at `r = 0.0125` (`SPEC_READER.md` section 10, "It does not state", item 2: "what law a coarse tier's pulse obeys is campaign work, not this contract"). On the register's ladder of matter the law is different on every tier (`TIERS.md:57-58`). That ladder is listed beside the rail (B.1a) and not drawn on it.

**Other things the record calls a tier.** The page writes "tier" in the paper's sense only, with the width beside it ("Tier {j}: your cell is {cells} cells wide"), because the record uses the word for these as well:

| where | a tier is | source |
|---|---|---|
| the kernel's ledger | the rung's index, S0 to S8: tier 0 the walk on one axis, tier 3 the nucleus, tier 5 water | `engine/kernel/SPEC.md:62, 126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S5.md:76, 115` |
| the kernel's builds | a built extension: "the kernel's tier COPIES"; "The kernel, tier READER" | `standard/registry/ladder.one_cell.json:5`; `engine/kernel/SPEC_READER.md:1` |
| Lean | "The eight-tier ladder is `stack` applied seven times" | `lean/CIRISHolon/Tier.lean:40`; `lean/CIRISHolon/Tiers.lean:4-11` |
| `TIERS.md` | a row of six, one of them DECLARED: "The ladder is six tiers" | `TIERS.md:71-76, 94` |
| the first frame's rung | "tier j closes at frame j", a clock other than Ruling 2.37 (d)'s | `standard/registry/ladder.the_first_frame.json:5, 33` |
| the observatory | T0 to T6, "each rung = one commuting square, certified" | `conformance/water_observatory/OBSERVATORY_BRIEF.md:44-54` |
| the situation language | a standing word, with one debt added; `tier_above` is a reader kind | `standard/HSL-DRAFT.md:382-387, 414` |
| the sandbox | one of eight scales, Gauge to Cosmic; its tier 3 is "Sandbox" | `engine/crates/holon-sandbox/src/tier.rs:80-88`; `standard/HOLON-DECL.md:435-436` |
| the mesh | "Single tier": one grain floor for every shard | `engine/MESH_DESIGN.md:61-67` |
| the cube page | a render layer, counted from the top: "TIER 1+2" the Navier-Stokes cube, "TIER 3: LIVE 3D mW H₂O MOLECULES" | `docs/water-cube/index.html:614, 688` |

"Tier 3" names four things: the nucleus on the kernel's ledger, the reader 27 cells wide on this page (`4.84423e-34` m), the cube page's mW molecules, and the sandbox's "Sandbox".

### A.2 The law, exact

**The reader.** `rho = (j, p0, p, keep, order)` with a stated budget `(cap, eps, px)`.

| part | values | whose it is | what it changes |
|---|---|---|---|
| `j` tier | whole, `0` to `127` | the page's reader | allocation only: which blocks are drawn as one |
| `p` place | `0` to `14` | the page's reader | allocation in time: at which place of its own beat the reader looks |
| `p0` begin place | `0` to `14`: tier 0's place when the readers began (`rd_sync`) | the page's reader | which law the gap shows: third order begun at a face, second order begun between faces (A.2); it moves no byte and no clock of tier 0 |
| `keep` | `beat`, `frame`, `step` | the walk's reader (Definitions 1.10, 1.11) | the walk: how long one reader is kept before it is let go |
| `order` | `tr` (travel, then read), `rt` (read, then travel) | the walk's reader (Theorem 2.9) | the walk: on which side of the travel the read falls |
| `cap` | blocks, `1` to `2036`: the family's buffer holds 2,048 records (`rd_marks` clips its cap to 2,048, `engine/kernel/SPEC_READER.md` section 6, rule 1), less the box's twelve lines; the water cube's largest budget is the same `2036` (`docs/water-cube/cube.mjs:63`) | the page's reader | how many blocks are drawn; past it the reader is shown a wider tier, and what is cut is reported |
| `eps` | a share of the whole norm, `>= 0` | the page's reader | a block is split when it drops more than `eps` of the whole |
| `px` | device pixels, `>= 1` | the page's reader | nothing narrower than `px` on the screen is drawn: a block is split only when its children are at least `px` wide |

`j`, `p0`, `p` and the budget are the reader's frame in the contract's sense (`OBJECT.md:303`, "the observer's frame ≡ allocation, not thinghood"). `keep` and `order` are not: they select which walk is run. The page says so on the control itself (C.7), and a change of `keep` or `order` restarts the scene from its seed.

**The clock.** Let `n` be the count of steps of the finest walk since the seed, and `n0` the step at which the readers began (`rd_sync`, `engine/kernel/SPEC_READER.md` 4.4; `n0 = 0` unless the reader presses "Begin here", C.7). Tier 0 has completed `n` steps; its place is `n mod 15` and its whole beats `floor(n / 15)` (header word 8). Tier `t >= 1` has completed `floor((n - n0) / 3^t)` steps of its own beat, its place is `floor((n - n0) / 3^t) mod 15`, and its frame index is `floor((n - n0) / (5 * 3^t)) mod 3`. Tier `t` takes one step of its own walk exactly when `n - n0` becomes a multiple of `3^t`: "tier `j` takes one hop of its own beat for every `3^j` fine hops, on the fine hop that completes the count" (`SPEC_READER.md` 3.4). The kernel keeps these clocks in each tier's record (`hop`, `sub`, `period`), and gate G-RD10 checks them on bits with the readers begun at `n = 0`: `hop_j = floor(n / 3^j) mod 15`, `sub_j = n mod 3^j`, `beats = floor(n / 15)`. This is Ruling 2.37 (d) in steps: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once".

**The view.** For a field `psi` on a box of side `L` sites (12 real numbers a site: component `c = 3*spin + slot`, real and imaginary), the view one tier up is, for the block with origin `(3X, 3Y, 3Z)`:

```
a_c(X,Y,Z) = 0.19245008972987526 * sum over the 27 sites of the block of psi_c      (0.19245008972987526 = 1/sqrt 27, the kernel's $INVROOT27)
W_c(X,Y,Z) = sum over the 27 sites of |psi_c|^2
D_c(X,Y,Z) = W_c - |a_c|^2                                                            (the rounded difference, not clamped: D_c = W_c - sq(a_c) holds on bits, SPEC_READER 4.1; a block that drops nothing can read a rounding below 0, and the host clamps where it draws)
```

Stacked: tier `t+1`'s `a` is the same sum over tier `t`'s `a`; its `W` is the sum of tier `t`'s `W`. Block origin `(0,0,0)`, the kernel's own after `rd_init` (`rd_set_origin(j, ox, oy, oz)` moves tier `j`'s blocks by 0 to 2 sites of the tier below, and an origin is a translation, G-RD6(d); the page keeps origin 0, O4); children in raster order, x fastest. Summed over the box: `kept_t = sum |a|^2`, `whole = sum W` (`res2` of `rd_defect(j)`, or `res0` of `rd_mode(0, 0, 0, 0, 0)`, the density at wave vector zero; the family's `fd_norm2()` reads the family's own field, which is not the reader's tier 0), `dropped_t = whole - kept_t`.

**The object the reader is shown** at step count `n` is the list of marks written from the view at tiers `j` to `T` (`T` the highest tier the box holds, header word 4 less one), by this allocator. The frozen contract cut the mixed-tier allocator from the kernel ("it is the pages' own law, and it has not been run in WebAssembly", `engine/kernel/SPEC_READER.md` section 10, the table of cuts); until the amendment that brings it back as `rd_scene`, the host's `allocate()` runs it over the kernel's view records and writes each record into the kernel's mark buffer through the family's `rs_put52` (A.4, K6; C.3):

1. Start with every block of tier `T`, in raster order.
2. For `t = T` down to `j + 1`: a block of tier `t` whose `D = sum_c D_c` is above `eps * whole`, and whose children are at least `px` wide on the screen, is replaced by its 27 children. Each split is counted. (With `eps < 0` every block is split down to tier `j`: one tier across the box, which is how the water cube asks for "every site".)
3. A block with `W <= 1e-8 * whole` is under the floor: it is not drawn, it is counted in `under`, and its `W` is added to `rest`. (`1e-8` is the family's `fd_scene_marks` threshold on a field of norm 1. On the one-site seed of stations I and II no lit site is under it through 45 steps on side 18: least weight `1.467e-6`, `wm12_join.mjs`.)
4. If more than `cap` blocks remain, the reader's tier is raised by one and steps 1 to 3 are taken again, until the blocks number at most `cap` or the tier is `T`. The tier reached is the **resolved** tier, reported to the reader beside the tier it asked for. Only at tier `T`, and only if the blocks still number more than `cap`, are blocks cut: by binary order of magnitude of `W`, largest first, and inside the last order in raster order, until `cap` are drawn; the `W` of the others is summed into `rest` and they are counted in `cut`.
5. A drawn block of tier `t` is one sphere at the block's centre, radius `0.45 * (3^t / L) * clamp(1 + (E(rho) - E(rho_ref)) / 16, 0.15, 1)` in box units, with `rho = W / 27^t` the block's mean norm a site and `E(x) = floor(log2 x)`, read from the exponent bits of the f64 (no logarithm is computed). A site at `rho_ref` is drawn full size; one fourteen or more binary orders below it is drawn at 0.15 of full size (`wm12_join.mjs` part G: `0.9375` one order down, `0.6875` five down, `0.1875` thirteen down, `0.15` from fourteen down), so the front of station II, at `2^-15` of the seed, is still a visible dot. `rho_ref` is stated by the scene: `1` where one site is lit, `1 / L^3` for a wave or the uniform pattern. The block's colour is the slot colour (or the phase hue, K6) mixed toward grey by the share `D / W` the block drops. Blocks above the resolved tier carry the coarse flag.

The decision in step 2 is by the measured `D`, never by distance from a camera. Step 4 is the contract's "coarse on conserved totals": a reader whose budget does not hold the tier it asked for is shown a wider tier whole, with every block's `W` in it, and is told so; nothing is left out of the picture until the widest tier itself is over the budget.

**The price of what the view drops** is three numbers, named apart on the page:

| name on the page | what it is | how it is obtained |
|---|---|---|
| **dropped** (the price) | `dropped_j / whole`: the share of the norm the tier-`j` reader is not shown | read from the view at every draw. For a plane wave of wave number `kappa` a site it is `1 - prod_a ((1 + 2 cos kappa_a) / 3)^2` for one tier (law from `/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/REPORT.md`; `wm10_kept.mjs` printed view and law equal to six digits on four patterns). |
| **gap** (the realised cost) | `|view_j - own_j| / |view_j|`: how far the tier's own walk is from the view of the finest walk | read live while both run. At the tier's own frame ends it is third order in the wave number when the readers began at a face (places 0, 5, 10) and second order when they began between faces; at every other place it is first order (numbers below). |
| **rent** | the change of `kept_j / whole` over one beat of tier `j` | read at each completed beat. Zero for a plane wave on the free walk: `wm3_tiers.mjs` printed the kept share `0.99989584` at every one of 45 steps (free walk, `L = 18`, direction `(0.36, 0.48, 0.8)`, `r = 0.0125` a site). |

The gap law, as run this session (`wm3_tiers.mjs`; free walk; tier 0 on `L = 18`, tier 1 on `L = 6`, tier 2 on `L = 2`; one boundary twist `18 * kappa` on all three; a plane wave of wave number `r` a site with a seeded random spin and slot vector; every tier seated as the reduce of the tier below; `r` in half-cell sites of the finest lattice):

| direction, `r` | tier 1 gap at its frame ends (steps 15, 30, 45) | tier 1 gap inside a frame | tier 2 gap at its frame end (step 45) |
|---|---|---|---|
| `(0.36, 0.48, 0.8)`, `0.0125` | `30.956 r^3`, `48.768 r^3`, `35.509 r^3` (`6.0461e-5`, `9.5250e-5`, `6.9354e-5`) | `0.36 r` at step 1, `0.60 r` at step 2, `1.8227 r` at step 3 | `851.52 r^3` (`1.6631e-3`) |
| `(0.36, 0.48, 0.8)`, `0.05` | `30.724 r^3`, `53.867 r^3`, `50.989 r^3` | first order | `783.53 r^3` |
| `(1, 1, 1)/sqrt 3`, `0.0125` | `31.293 r^3`, `39.311 r^3`, `32.944 r^3` | first order | `850.98 r^3` |
| `(1, 0, 0)`, `0.0125` | `3.3e-16` to `4.0e-16` | `1.0 r` to `2.0 r` | `3.8e-16` |

So the law the page states is the free walk's (theta 0: "the encounter is the identity", `conformance/unify/reader_explore/tier-reader/REPORT.md:7`), in two parts. **Where the reader began.** A tier's readers begin at `rd_sync` ("The readers begin ... A reader's phase is tier 0's `hop` at the call", `engine/kernel/SPEC_READER.md` 4.4). **Begun at a face of the beat (place 0, 5 or 10), a tier's own walk agrees with its view at the end of its own frame to the third power of the wave number, and exactly along a direction of the grid; begun between faces, to the second power** (`SPEC_READER.md` section 10, "It states", item 3; gate G-RD5; regime: side 18 to 6, plane waves, `r` from `0.0125` to `0.4` radians a site). G-RD5's pins at `r = 0.0125`: `d / r^3` begun at place 0 is `0.0000` along `(1,0,0)`, `27.1913` along `(1,1,0)`, `31.2935` along `(1,1,1)`, `23.7702` along `(2,1,-1)` and `30.9561` along `(0.36, 0.48, 0.8)`; along `(0.36, 0.48, 0.8)`, `d / r^2` begun at places 1 to 14 is `3.7683`, `5.8666`, `5.6707`, `4.3053`, `0.3873`, `5.3620`, `4.3558`, `3.7106`, `4.7467`, `0.3858`, `5.6817`, `4.7814`, `5.3219`, `5.8464`, and the two small values at the faces 5 and 10 are `d / r^3` of `30.98` and `30.86`. Its order note, log2 of `d(2r) / d(r)` at `r = 0.0125` and `0.00625`: begun at place 0, `2.998` and `3.000`; at 5, `3.000` and `3.000`; at 10, `2.994` and `2.998`; at 1, `1.903` and `1.951`; at 2, `2.030` and `2.014`; at 7, `2.105` and `2.055`. **Where the reader looks.** Between the ends of its own frames the view is still exact as a view, and the tier's own walk does not describe it: first order, `0.72 r` to `1.31 r` (`REPORT.md:14`), and the table above shows `0.36 r` to `1.8227 r`. **In the limit, for any massless walk,** equal price per tier is forced: "`eps_j -> eps_infinity + O(3^-j)` for any massless walk" (`conformance/omega/RIPPLES1_STAKE.md:275-276`). The page states this law for the free walk and no law for the walk with its encounter (below). The values agree with the tier-reader explorer's `30.9561`, `31.2935`, `35.5`, `32.94` and `853` (its REPORT, same path as above).

The gap is defined on the free walk only. With the read on, or with an encounter, the page shows the view and the dropped share and refuses the gap by name (R5 below): the tier-reader explorer ran the present encounter under the tier map and found no choice of angle and mix that closes it off the y axis (`0.2207` at the same angle, `1.203e-2` with the angle tripled at mix `0.25`; at mix 0 tripled, `8.167e-16` on the uniform state and a first-order price off the y axis, `d / r` `1.0906` along `(0.36, 0.48, 0.8)` and `0.2957` along x at `r = 0.0125`; the frozen contract states none of it as a law: "what law a coarse tier's pulse obeys is campaign work, not this contract", `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2), and the paper's read under the tier map is run O1 (F.3).

**What stays the same.** The field's bytes after `n` steps from a seed are the same for every `(j, p0, p, cap, eps, px)`. The page's gate checks this by digest (C.9, G-W7).

### A.3 Refusals

A refusal is an object `{ code, text, lifts }` returned by the host module and shown as a card over the canvas, in these words. `lifts` names the gate or run that would lift it. The canvas keeps the last kernel marks; it never shows a stand-in.

| code | when | text on the card | lifts |
|---|---|---|---|
| R1 `finer-than-the-cell` | the reader asks for a tier below `0` | "A cell is the smallest place. The grid has no site inside a half-cell, so there is nothing finer to show." | nothing: Definition 1.1 |
| R2 `past-the-horizon` | the reader asks for a tier above `127` | "The next reader's cell is wider than the sky's edge. The count of frames ends here." | nothing: `3^128 = 1.179e61` cells is above the final horizon `N = 9.243e60` cells (`OBJECT.md:73`); `3^127 = 3.930e60` is below it (`wm9_last.mjs`) |
| R3 `outside-the-window` | the reader asks for a tier the box does not hold (above `b + T`, or below the base tier `b`) | the view asked is refused and the page re-seats (B.1). Going wider: "This box holds {tiers} tiers. Re-seated: the same walk, with a cell three times as wide." Going finer: "This box holds nothing finer than its sites. Re-seated: the same walk, with a cell a third as wide." | the stacked gap law over three maps (run owed, F.3 O5); the kernel half, side 54 with four tiers, is in the frozen contract (`rd_init` 3.3, run by G-RD3 and G-RD11). The ground of the refusal: "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:61-63`) |
| R4 `reader-not-one-ray` | a reader is let go on a pattern the read has turned (the two branches are not one ray) | "Letting this reader go leaves a mixture, and this kernel holds one pattern. The run is owed." | the let-go on a mixture (run owed, F.3 O2) |
| R5 `no-own-walk` | the gap is asked with the read or an encounter on | "With the read on, the wider reader's own walk against this view is a run owed." | the read under the tier map (run owed, F.3 O1). The measured reason for the encounter: one fine beat under the tier map leaves `0.2207` with the coarse pulse at the same angle and `1.203e-2` with it tripled at mix `0.25` (`conformance/unify/reader_explore/tier-reader/REPORT.md:16`; `engine/kernel/SPEC_READER.md` section 10, "It does not state", item 2) |
| R6 `one-walker` | station VIII asks for two or three walkers | "This kernel holds one walker's field. Two walkers under the paper's meeting rule, and three, are a run owed." | the meeting on the kernel (run owed, F.3 O3) |
| R7 `no-export` | at boot: the pinned kernel lacks a name of the kit's `ABI`, or a name there takes another count of arguments (C.3). Every station calls the one `ABI`, so R7 stops the page, not one station | "The kernel on this page does not have {name}. Nothing is run." | the kernel tier's census, G-RD0: 59 exports in the order of `engine/kernel/SPEC_READER.md` section 7 |
| R8 `not-this-kernel` | a station's number is the paper's and not a read of this kernel (the price, the counts of groups and bit assignments, the box-of-three joints) | shown as a line in the record panel, not a card: "From the paper. This kernel does not compute it." | the registered computation named beside it |
| R9 `digest` | the fetched kernel's size or sha256 is not the pinned one | "The kernel's bytes do not match the pinned digest. Nothing is run." | the served copy and the kit's one pin made equal (G-W0); when the tier ships, both are `engine/kernel/kernel_reader_simd.wasm`'s |
| R10 `no-simd` | the browser does not validate the SIMD probe, or the kernel does not compile | "This browser does not run WebAssembly SIMD. The kernel did not run. What the paper says is below." | nothing on the page: the record panel and the telling's sentences stay |
| R11 `no-webgl` | no WebGL context, or `createDrawer` throws | "This device has no WebGL. The kernel runs and its reads are below. No picture is drawn." | nothing on the page: the reads, the ring, the rail and the record stay live |
| R12 `refused-mark` | the kernel wrote a record the drawer's decode refuses (`refusal()` of `docs/holon-draw/kernel.js` is not null) | "The kernel wrote a mark the drawer refuses: record {i}, {why}. The picture is stopped." | the kernel tier's mark gate |

R7 and R9 to R12 are the five conditions the water cube's design names in its A8. R9 and R12 are its words exactly; R7, R10 and R11 name the same conditions in this page's words, because what stays on the page differs (there a table of water's rows, here the paper's record and the reads). The kit's `Refusal` carries the cube host's three names, 'digest', 'simd' and 'export' (`docs/water-cube/cube.mjs:179-181`), which this page shows as R9, R10 and R7.

### A.4 What the page asks of the kernel, on the frozen contract

The tier is frozen: `engine/kernel/SPEC_READER.md`, "The kernel, tier READER", FROZEN 2026-12-21 after one adversarial review (`engine/kernel/SPEC_READER_REVIEW.md`: FIX-THEN-FREEZE, 0 blockers, 8 faults, 13 notes), committed at `9c0d833d`. It "is committed before any fragment, reference, host or pin of the tier is in the repository" (`SPEC_READER.md:3`). It names the module `engine/kernel/kernel_reader_simd.wasm`, built by `engine/kernel/build_reader_simd.sh` from the relational SIMD family's three fragments and two of its own: 59 exports (the family's 42 and 17 of its own), 549 pages, 35,979,264 bytes, zero imports (G-RD0). It names the reference `engine/kernel/reader_ref.mjs`, "written from this text by a second author who does not read the fragments, bit for bit". Neither file is in the worktree at `a1e2dd82`; putting the tier into the repository is the build's first task (F.4). "A Rust referee (`engine/crates/holon-kernel-ref/src/reader.rs`) is owed and is not part of this contract's freeze; the tier ships after it (G-RD12)" (`SPEC_READER.md:5`). The prototype's bytes are served today, untracked, at `docs/holon-draw/kernel_reader_simd.wasm`: 18,362 bytes, sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`, G-RD0's prototype pin. The contract names this page as one of the two that draw from the tier (`SPEC_READER.md:5`). The page asks for no export beyond the 59.

**One instance holds the stack.** `rd_init(L, T + 1, 0, 1, 0, -1/3, 0)` makes the tiers of sides `L`, `L/3`, ... in one module (`T + 1 = tiersFor(L)`, C.3). No tier takes the pulse (`encmask` 0) and theta is 0, so the walk is free; this is the water cube's start (`docs/water-cube/cube.mjs:270`). The host writes the seed into tier 0's field at `rd_field_ptr(0)` (96 bytes a site, component `c = 3*spin + copy` at offset `16 c`, real then imaginary; `SPEC_READER.md` section 2) and sets the box's twist with the family's `fd_set_twist`, one twist for the module. `rd_sync()` begins the readers: every tier above 0 is set from its view and its clock to place 0, and tier 0 is left as it is (4.4). `rd_hop(n)` and `rd_hop_inv(n)` step every tier on its own clock (3.4; G-RD10). `rd_defect(j)` gives the gap, `sqrt(res0 / res1)`, and the kept share, `res1 / res2` (4.5). The first version of this section ran several instances of one binary, with the clock and the seating in the host; the kernel now holds the clock and the seat, gated, and that plan is withdrawn. The reader's two branches are two instances: "An instance is one branch; the reader's record is host arithmetic over two instances" (`SPEC_READER.md` section 10, "It does not state", item 4). Two instances hold 71,958,528 bytes.

**The seven asks, and what the frozen contract gives for each.** The names K1 to K7 stay, as the names of the asks.

| ask | on the frozen contract | the page's check |
|---|---|---|
| K1 the read, one branch an instance | `rd_read(j, nx, ny, nz, angle)` (5.4): `cos(angle) psi - i sin(angle) (n.sigma) psi` at every site; "the host passes `angle = eps * theta` after the hops it reads at. The cadence and the order of travel and read are the host's." The page passes colour's axis as `(1, 1, 1)`, which the kernel normalises; an axis shorter than `1e-150`, `(0, 0, 0)` among them, is refused with code 2 (G-RD11). Order `tr` is `rd_hop(1)` then `rd_read`; order `rt` is `rd_read` then `rd_hop(1)`; `every = 1` reads at every step, `every = 5` after the frame's last step (`tr`) or before its first (`rt`). G-RD13(d) reads `0.885684 + 0.045337 i` for spin up after fifteen `rd_hop(1)`, each followed by `rd_read(0, 1, 1, 1, eps * pi/60)` on two instances, side 28, with the spreads `1.280761`, `2.088295`, `1.253129` | G-W9 |
| K2 the mirror | cut from the kernel: "the mirror is a byte rule on the field and a negated twist, both reachable"; the host's `(u, d) <- (conj d, -conj u)` on the bytes at `rd_field_ptr(0)`, and `fd_set_twist` negated (section 10, the table of cuts) | G-W10 |
| K3 unit moves | cut: "`rd_shift` is both". `rd_shift(0, a, 1, 0)` is one unit move of tier 0 and moves no clock (3.5). The page shows a double step as two unit moves: it keeps the field's bytes, takes `rd_shift(0, a, 1, 0)` twice with a picture after each, writes the kept bytes back at `rd_field_ptr(0)`, and takes `rd_hop(1)`, so the walk is the clocked walk's bytes | G-W4 |
| K4 whole steps of three | cut, the same row. After `rd_sync`, `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)` for the steps `h` of a frame are gate G-RD4's calls; `rd_defect(1)` is the gap, within `(95 kappa + 41) u` with `kappa = sqrt(res2 / res1)` and `u = 2^-53` | G-W6, part two |
| K5 the view | `rd_view()` (4.2) takes the views of every tier; `rd_view_ptr(j)` (3.6); a view record is 192 bytes, `a_c` at `16 c`, `W_c` at `96 + 8 c`, `D_c` at `144 + 8 c` (section 2); `D_c` is not clamped (4.1); `rd_set_origin` moves a tier's blocks (4.3); the count of tiers is header word 4 | G-W5 |
| K6 marks at the reader's tier | `rd_marks(cap, j, what, scale)` (section 6) writes one tier's marks, heaviest first; a host finds the tier that fits a budget with count-only calls and appends its own records with the family's `rs_put52` before `rs_marks_end()` (rule 9). The mixed-tier allocator of A.2 was cut: "Until then a page's host allocates from the view records of section 4 and appends its marks through the family's `rs_put52`" (the table of cuts). The page's `allocate()` (C.3) does that, between `rs_marks_begin(cap)` and `rs_marks_end()`. Its way back into the kernel is "a third fragment `80_reader_scene_simd.wat` with `rd_scene` and `rd_scene_info`, by an amendment", whose second branch needs "249 pages more, 798 in all"; that amendment is the lead's choice | G-W8, G-W17 |
| K7 the table and the count | `rd_hopcode(p)` (3.6), the code `4 axis + weight` of the table of 3.2; whole beats are header word 8 | G-W1 |

**What the contract does not state, and what the page does with each** (`SPEC_READER.md` section 10, "It does not state"):

1. "A viscosity, a rent or a return." The page's rent chip (A.2) is a host read of the kept share over a beat of the free walk. It is not the stakes' rent and is not named as one.
2. "That the tier map closes under the present pulse." The page runs the free walk only (`encmask` 0, theta 0) and refuses the gap with the read on (R5).
3. "Water. No export names an atom or a molecule." The page draws no water. The register's rows of matter are listed beside the rail (B.1a) and never drawn.
4. "A kept reader inside the kernel." The reader's record is host arithmetic over two instances (C.3, the branches).
5. "Anything about more than one walker." R6.
6. "A Rust referee, a GPU tier or a native tier." The page ships after the tier, and the tier ships after its Rust referee (F.4).

**Seeds** are host writes at `rd_field_ptr(0)` ("the field is in memory at a stated layout", the table of cuts): one site lit; the uniform pattern; a plane wave of whole mode numbers with the box's twist. The page's pinned seeds use no rounded trigonometry: one site, the uniform pattern, and corner modes whose phases are powers of `i`. **The norm** the page shows is `res0` of `rd_mode(0, 0, 0, 0, 0)` (5.2), as the water cube reads it (`cube.mjs:332`); the family's `fd_norm2` and `fd_set_cell` act on the family's own field, which is not the reader's tier 0 (section 2).

**Not asked.** No in-kernel branch pair, no zone table, no export beyond the 59. The host's reads (norms, overlaps, the echo, the front, the shares) are sums over kernel bytes and change nothing; each is listed in C.3 with its formula.

---

## B. The axes and the stations

### B.1 The zoom axis: tiers

A tier-`j` cell is `3^j` cells; a tier-`j` frame is `3^j` frames; a tier-`j` beat is `3^(j+1)` frames. The kernel's site at tier `j` is half that cell. Metres and seconds are a change of units and are shown as a second line under the tier's own units: the cell is `4 sqrt(ln 2) / 3 = 1.110073` Planck lengths (Prediction 5.23, proved: `1.110`), which the record gives in metres and seconds: `cell_own = 1.794161e-35 m` and `frame_own = 5.984677e-44 s` (`conformance/omega/FRAME_SUMMARY.txt:27-28`). The same two numbers come out of the Planck length `1.616255e-35` m and `c = 2.99792458e8` m/s of `engine/crates/holon-closure/src/frame.rs:40,46` (`1.794161e-35` and `5.984677e-44`, printed this session), and `OBJECT.md:54-55` prints them as `1.79e-35` m and `5.98e-44` s. The paper prints no metre and no second. The water cube's design takes its cell and its frame from the same two lines of the record. Printed by `wm9_last.mjs`:

| tier `j` | cell, in cells | cell, m | frame, s | beat, s |
|---|---|---|---|---|
| 0 | 1 | 1.794e-35 | 5.985e-44 | 1.795e-43 |
| 1 | 3 | 5.382e-35 | 1.795e-43 | 5.386e-43 |
| 2 | 9 | 1.615e-34 | 5.386e-43 | 1.616e-42 |
| 3 | 27 | 4.844e-34 | 1.616e-42 | 4.848e-42 |
| 4 | 81 | 1.453e-33 | 4.848e-42 | 1.454e-41 |
| 8 | 6.561e3 | 1.177e-31 | 3.927e-40 | 1.178e-39 |
| 16 | 4.305e7 | 7.723e-28 | 2.576e-36 | 7.729e-36 |
| 32 | 1.853e15 | 3.325e-20 | 1.109e-28 | 3.327e-28 |
| 64 | 3.434e30 | 6.161e-5 | 2.055e-13 | 6.165e-13 |
| 96 | 6.363e45 | 1.142e11 | 3.808e2 | 1.142e3 |
| 126 | 1.310e60 | 2.350e25 | 7.840e16 | 2.352e17 |
| 127 | 3.930e60 | 7.051e25 | 2.352e17 | 7.056e17 |
| 128 (refused, R2) | 1.179e61 | 2.115e26 | 7.056e17 | 2.117e18 |

The page computes a row as `3^j` times the tier-0 row and prints three significant figures.

**Landmarks on the rail** are the scales the paper itself states, and no other. No atom, no molecule, no everyday length is marked. (Positions in tiers are `log3` of the width in cells, quoted from the tier-reader REPORT, section 4.)

| landmark | where the paper states it | width | tier |
|---|---|---|---|
| the cell | Prediction 5.23, `1.110` Planck lengths, measured `1.08` to `1.24` | 1 cell | 0 |
| the cell that holds one unit of information | Lemma 2.18, two Planck lengths | 1.8017 cells | 0.536 |
| the step of three cells | Lemma 2.4; Ruling 2.37 (e) | 3 cells | 1 |
| the frame repeats | Proposition 1.6; afterword VI, 32 cells | 32 cells | 3.155 |
| the lattice's reach | Prediction 5.12, `l_* = 5.2e7` Planck lengths | 4.684e7 cells | 16.077 |
| the frames counted today | Prediction 5.24, `(n/N)^2 = 0.685`; `n_own = 7.649854e60 cells` (`conformance/omega/FRAME_SUMMARY.txt:29`; `OBJECT.md:75` prints `7.650e60`) | 7.650e60 cells | 127.606 |
| the sky's edge | Prediction 5.24, the horizon `N` in cells; `n_final_own = 9.242892e60 cells` (`conformance/omega/FRAME_SUMMARY.txt:30`; `OBJECT.md:73` prints `9.243e60`) | 9.243e60 cells | 127.778 |

The last two positions were printed this session from the record's two counts: `127.6062` and `127.7784`, with `(n/N)^2 = 0.685000`. Both lie between the rail's last tier and the refused one.

**A size on the rail is not a tier of the register.** The rail counts the paper's tier, a width of `3^j` cells and a frame of `3^j` frames together (A.1a). A size and a time of matter fall at different places on it, so a marker of matter on a later rail carries both numbers, and no number on the rail counts a closed view of the register (B.1a). The O-H bond and its stretch, in both senses (computed from the record's numbers with the cell and the frame of `conformance/omega/FRAME_SUMMARY.txt:27-28`, by the kit's `tierOfLength` and `tierOfTime`, C.3):

| what | the record's number | the paper's sense: its tier | the register's sense |
|---|---|---|---|
| the O-H bond, by length | `0.957` Å (`engine/crates/holon-chem/tests/water.rs:15`: "labelled context and nothing is scored against them") | `51.8255`: `5.3340e24` cells; `3^52` cells is `1.15922e-10` m and `3^51` cells `3.86407e-11` m. The water cube's `52` is this, rounded (`docs/water-cube/cube.mjs:171`) | no tier: the register counts closed views carried, and no count of them gives 52, nor three (B.1a) |
| the O-H stretch, by time | `9.12` fs (`conformance/water_observatory/CENSUS_PREREG.md:111`) | `61.1646`: `1.52389e29` frames; `3^61` frames is `7.61092e-15` s and `3^62` frames `2.28328e-14` s | no tier: "a period belongs to the coupling that measured it, never to nature and never to the engine" (`conformance/water_observatory/RUNG2_RESULTS_A2.md:121-122`) |

The two do not meet in one reader. A reader one bond wide (tier `51.83`) has a frame of `3.19221e-19` s, and the stretch is `28,569.6` of its frames. A reader whose frame is one stretch (tier `61.16`) is `2.7341e-6` m wide. The two tiers are `9.3391` apart. Water's other times sit from tier `59.9866` (the 2.5 fs step of S5, `engine/SCAFFOLD.md:498`) through `61.9195` (the bend, 20.9 fs) and `64.8710` (the free rotation at 300 K, 535 fs; both `CENSUS_PREREG.md:112-113`), `65.2751` and `65.3381` (the census's 834 fs and the 893.8 fs held, `TIERS.md:74`), to `65.4403` (1 ps, `standard/registry/tiers.fluid_element.json:211`). Water's sound, `1,497` m/s (`conformance/water_observatory/RESPONSE1_PREREG.md:79`), is `2.00262e5` under one cell a frame, `11.1116` tiers; at 20 °C, `1,482` m/s (`conformance/unify/reader_explore/kinetic/REPORT.md:109`), `11.1208` tiers. The kinetic explorer says the same of its walker gas: "No tier reads both water's `nu` and water's sound" (`REPORT.md:9`). And the free walk at tier 52 is the walk (`conformance/unify/reader_explore/tier-reader/REPORT.md:12`): a reader there reads the walk at `1.16` Å, not a molecule.

**The window and the base.** A kernel box holds a window of tiers: side 18 holds tiers `b`, `b+1`, `b+2` (sides 18, 6, 2); side 24 holds `b`, `b+1` (24, 8); side 12 holds `b`, `b+1` (12, 4); side 6 holds `b`, `b+1` (6, 2); side 54 holds `b` to `b+3` (54, 18, 6, 2), in the frozen contract (`rd_init` 3.3) and used by no station (O5). `b` is the base tier, `0` to `127 - T` (`125` on side 18). Inside the window the coarser picture is a function of the finer one, and a move between tiers is a fade. A move past an end of the window **re-seats** the box. Going wider from the top (`j = b + T`): the base becomes `b + 1` and the reader's tier `j + 1`, the top of the new window. Going finer from the base (`j = b`, `b > 0`): the base becomes `b - 1` and the reader's tier `b - 1`, the bottom of the new window. On the tiers' definition the walk at tier `b` is the walk with a cell `3^b` cells wide, so the same seed run for the same count of steps at the new base is the same bytes: a re-seat changes the labels (cells, metres, seconds) and no byte of the kernel's state, `n` stays, and the picture at that end of the window is the same picture. It is shown with the card of R3 and a line of the ledger, and it is never a fade. Nothing is claimed about a pattern finer than the base tier's sites, and a view more than `T` tiers above a box's base is not shown: that is the refusal in R3, and its run owed is O5. A re-seat carries no price and no gap across it, by the mesh's rule: "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:61-63`; its Lean witness `GrainFloor.lean` is not in this worktree's `lean/CIRISHolon/`). The page reads the gap and the kept share again after every re-seat.

**From the budget to the tier.** With the box drawn `S` device pixels wide, a site of tier `t` is `S * 3^(t-b) / L` pixels. The reader's resolved tier is the larger of the tier it asked for and the smallest tier whose site is at least `px` pixels. The control shows both when they differ: "Asked: tier 0. Resolved on this screen: tier 1." The kernel then raises the tier further when the blocks number more than `cap` (A.2 step 4) and reports the tier it reached in `info.tier`; the control says which budget decided: "Asked: tier 0. Your budget of 2036 blocks holds tier 1." Station VII is the standing case: side 24 has 13,824 sites, so at the default budget its picture is the 512 blocks of tier `b + 1`.

### B.1a The second ladder: the register's tiers, beside the rail

The rail is one rule, the walk, read by wider and wider readers (A.1a). The register keeps a second ladder: rows of matter, each with its own rule, joined by declared links. The page lists it beside the rail, in a folded panel, and draws nothing of it. The rows, as the register declares them (`standard/registry/`, each file's standing at its line 7):

| row | standing | below it, by | what the link means |
|---|---|---|---|
| `tiers.fold` | `recorded` | nothing | |
| `tiers.nucleus` | `input`, "taken from outside the ladder" (`standard/HOLON-DECL.md:176`) | the fold, `context` | "nothing here is derived from the one below" (`standard/HOLON-DECL.md:215`) |
| `tiers.chemistry` | `recorded` | the nucleus, `context` | the same |
| `tiers.molecule` | `recorded` | chemistry, `function` | "this holon's reading is a function of the one below" (`standard/HOLON-DECL.md:212`) |
| `tiers.fluid_element` | `tier`, the register's only one (`standard/HOLON-DECL.md:190-192`) | the molecule, `function` | the same |
| `tiers.continuum` | `recorded` | the fluid element, `context` | as for the nucleus |
| `sectors.hbond_network` | `sector` | the molecule, `function` | the same; and the network "is a closed sector, not a level" (`TIERS.md:94-96`) |

What the tier above inherits, by these links: the molecule inherits chemistry's reading through one `function` link, and the fluid element, the one certified tier, inherits the molecule's, as the hydrogen-bond sector does. Nothing is inherited across the links from the fold to the nucleus and from the nucleus to chemistry. `TIERS.md` gives each row in its own words: the fold, "MEASURED on 1+1D only" (`TIERS.md:71`); the nucleus, "all declared inputs" and "DECLARED" (`:72`); atom to chemistry, "MEASURED; derived, not fitted" (`:73`); the molecule, "MEASURED on three all-atom walks (`MOLSEARCH1_RESULTS.md`); certified strict on the 12-atom scene (893.8 fs against 834, 0/111 controls; `CENSUS_RESULTS.md`)" (`:74`); the fluid element, "IN THE ENGINE", its driven shear rent "`η = 4.4 × 10⁻⁴` Pa s equal to the equilibrium read", its window `(0.0033, 0.039)` (`:75`), both read on "the same derived model of water (not water)" (`standard/registry/tiers.fluid_element.json:147`), "a minimal-basis liquid at imposed density" (`conformance/water_observatory/RESPONSE1_PREREG.md:78`); the continuum, "MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED" (`:76`).

**Water's place, counted each way the record counts it.**

| counted by | water is | source |
|---|---|---|
| `TIERS.md`'s rows, from the fold | the molecule 3, the fluid element 4, the continuum 5 | `TIERS.md:71-76` |
| the register's links | no count of closed views carried gives three: the fold, the nucleus and chemistry are joined by `context`, the nucleus is an `input`, taken from outside the ladder, and one row is a `tier` | the table above; `standard/HOLON-DECL.md:190-192, 212-215` |
| the kernel's ledger, from the walk at tier 0 | the nucleus 3, the atom 4, water 5 | `engine/kernel/SPEC.md:126`; `engine/kernel/SPEC_S3.md:48`; `engine/kernel/SPEC_S4.md:133`; `engine/kernel/SPEC_S5.md:76, 115` |
| the kernel's rungs, from S2 | S5 is three rungs up | `engine/SCAFFOLD.md:229-232` |
| the observatory, from T0 | "nuclear classical dynamics on T2" is T3 | `conformance/water_observatory/OBSERVATORY_BRIEF.md:44-54` |
| the workbench's bands | molecular is three above the fold | `conformance/water_observatory/WORKBENCH_FSD.md:644-653` |
| the engine's world model | the molecule three rungs above "the fold, vacuum" | `engine/FSD_WORLD_MODEL.md:98-112` |
| the committed cube page's source comments, from the top | "TIER 3: LIVE 3D mW H₂O MOLECULES", a render layer under "TIER 1+2", the Navier-Stokes cube | `docs/water-cube/index.html:614, 688` |
| the drawn ladder | `ladder.water` is 14 rungs above `ladder.one_cell`, and no link between them is a `function` | `standard/registry/ladder.*.json`, their links below |
| the paper's reader tier | the O-H bond at `51.83` by length; water's times at `59.99` to `65.44` by time | B.1, "A size on the rail is not a tier of the register" |

"Three" holds from the fold in `TIERS.md`'s rows, from S2 on the kernel, from T0 in the observatory, in the workbench's bands, in the engine's world model, and as the cube page's layer label. It does not hold by the register's links. Counted from the walk on the kernel's ledger water is 5, and that is a count of staked rungs, not a derivation: S3 is DECLARED (`engine/SCAFFOLD.md:230`), and S5's law is "DECLARED law, derived coarse law" (`:504`). No record derives water from the walk.

**On the page.** Under the rail, the folded panel `#ladders` (C.4), with four captions in this order: "The rail is one rule, the walk, seen by wider and wider readers." · "The rows below are different rules, one for each kind of matter." · "No record builds water from the walk." · "Each record counts water's place its own way." Then the two tables above, in HTML. The data is `LADDER2` in `docs/reader/stations.mjs`: each row with its file, its standing, the row below and the link; each count with its file, its line and its words. Gate G-W18 reads every row against its file (C.9). Nothing in the panel is drawn on the canvas, and no row is a station.

### B.2 The phase axis: the reader's position in the beat

Fifteen places, `0` to `14`, in three frames of five. The ring is drawn from the kernel's own table: `rd_hopcode(p)` gives the direction and the size of the step that leaves place `p`. The gate compares the table with the paper's list (Definition 1.7: "the beat's fifteen steps are $(1,1)$, $(2,1)$, $(3,2)$, $(2,1)$, $(1,1)$, $(2,1)$, $(3,1)$, $(1,2)$, $(3,1)$, $(2,1)$, $(3,1)$, $(1,1)$, $(2,2)$, $(1,1)$, $(3,1)$").

**The place is the situation language's position.** A place `p` of the kernel is a `position { cycle, at }` of `standard/HSL-DRAFT.md` on the beat: "On the walk the beat is a cycle of 15 places" (`:430-433`), with `at = p` for `p` from `1` to `14` and `at = 15` for `p = 0` after a whole beat ("A place is a whole number from 1 to the cycle's `length`", `:270`). "A position is a time in the cycle. It is not a cell" (`:433`): the place is the reader's phase, and the width is not part of it. The situation language has no tier field and no word "acuity". The width enters through the reader's budget, `{ quantity, bound, unit }` (`:419`); a renderer's budget is in `px` or `level` (`standard/HOLON-DECL.md:237`), and the tier `j` is what that budget resolves (B.1, "From the budget to the tier"). A reader has two places. It begins at one: "The readers begin ... A reader's phase is tier 0's `hop` at the call" (`engine/kernel/SPEC_READER.md` 4.4; and `:7`, "A reader has a place inside the beat (its phase) and a width it reads at (its tier)"). It looks at another: the tier's `hop` word, "the tier's place in its own beat, 0 to 14: the hop it takes next" (section 2), on the clock of G-RD10. The tier-reader explorer counts the phase on the tier map as "three numbers: the hop inside its frame (only hop 0 of 5 is closed), the frame index mod 3 (section 2b), and the block origin (27 places; one run, section 2d)" (`conformance/unify/reader_explore/tier-reader/REPORT.md:230`); the frozen contract gates an origin as a translation (G-RD6(d)), and the page keeps it at `(0, 0, 0)` (O4). The readers begin at place 0 with the seed. The button "Begin here" (C.7) calls `rd_sync` at the place shown, and the gap chip then reads the law of that begin place (A.2).

The reader's place `p` is where in its own beat it looks. In strobe play the page advances one whole beat of the reader's tier between pictures (`15 * 3^(j-b)` steps of the base walk) and always shows place `p`. In step play it advances one step of the reader's tier (`3^(j-b)` base steps) and the handle moves round the ring. For a reader above the base tier the ring is its own beat: one of its steps is three steps of the tier below.

What the place decides, station by station, is in B.3. Two things hold at every station:

- A tier's readers begun at a face (places 0, 5, 10) agree with the view at the tier's frame ends to third order, and begun between faces to second order; looked at between its frame ends, a tier's own walk is first order from the view (A.2). The gap chip says which, in words, beside its number: "third order: begun at a frame's edge", "second order: begun inside a frame", "first order: looked at inside a frame". It is green for the third and amber for the others.
- A read after `m` frames sits at step `5m` of the beat (Definition 1.12). The thirds of station IV hold at the faces and only there.

### B.3 The stations

One station for each movement of the afterword. The paper's own map of movements to statements (`papers/one_walk/one_walk.tex:2243`) fixes which statements a station shows; the gate parses that line and compares.

Marks, in the paper's glyphs and words (`one_walk.tex:29-36`): ✓ proved and checked in Lean 4; ◇ computed; ○ open; △ proved on paper; ‡ follows from the adopted principle. An identification carries ○ and is shown as **identified**, with "Named as", "The test that would confirm it" and "Killed by" quoted from the paper.

For every station: **story** sentences are cut from the movement's own text by leaving words out and adding none (the gate checks each is a subsequence of the movement's words); none is over fifteen words; none holds a digit. **Record** lines hold the statements, marks and numbers. **Reader lines** are the two short lines that say what the reader's tier and place do at this station; `{...}` is filled from a kernel read.

Every scene uses the free walk on one instance of the tier, `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)`: no tier takes the pulse and theta is 0 (A.4). The walk's reader, where a station carries one, is K1's: `rd_read` on two instances.

---

#### I. Cells and Frames

**Paper.** Definitions 1.1 to 1.5 ✓ (Grid, Spin rule, Step, Frame; Proposition 1.4 Steps add ✓), Corollary 2.26 (The core) ✓: one checked statement of 37 conjuncts.

**Kernel scene.** One instance holding three tiers (`b`, `b+1`, `b+2`) on side 18, `rd_init(18, 3, 0, 1, 0, -1/3, 0)`. Seed, written at `rd_field_ptr(0)` before `rd_sync`: one site lit at `(8, 8, 8)`, a corner of a cell (no odd coordinate), spin up, slot 0, amplitude 1. Play: unit moves (`rd_shift` with `w = 1`, K3), six to a frame, so every place of Theorem 2.2 is a state. Marks: `paint` `'copy'` with the box. The cell lines of the box are drawn by the box's twelve lines only; the lattice is read from the marks.

**Reads shown.** Steps taken (`n`), the norm (`res0` of `rd_mode(0, 0, 0, 0, 0)`, 1 to `1e-15` a step: `wm2_frame.mjs` printed `1.000000000000000` after every one of 15 steps), lit sites (count of sites with `|psi|^2 > 0`: 2, 4, 8, 12, 14 after the five steps of the first frame, 89 after two frames, 324 after the beat, on sides 18 and 24 alike; on side 18, 729 after two beats and after three, an eighth of the box's 5,832 sites; at every one of these steps the count above the floor of A.2 step 3 is the same number, `wm12_join.mjs` part B).

**Check of "two steps along one direction are one longer step"** (Proposition 1.4): the kernel's unit step taken twice against its double step (`rd_shift(0, a, 1, 0)` twice against `rd_shift(0, a, 2, 0)`, G-W4). On the prototype (`wm9_last.mjs`, `L = 12`, twist `(0.3, -0.7, 1.1)`, random field with entries up to 0.5): 0 differing bytes along z; along x and y the largest difference is `1.11e-16`, one rounding of the projector.

**Tier.** At tier `b + 1` the lit site is one of 27 in its block: the reader keeps `0.037037` of it; at tier `b + 2`, `0.001372` (`wm10_kept.mjs`; `1/27` and `1/729`). After one frame the shares are `0.037037` and `0.001372`; after one beat `0.032498` and `0.001125` (side 18). After the beat 124 of the 216 blocks of tier `b + 1` are lit, and after two beats all 216 (`wm12_join.mjs` part B).
Reader line: "Your cell is {3^j} cells wide. You keep {kept} of this pattern and are not shown {dropped}."

**Place.** The picture after `p` steps; a step is one rule applied once along one direction.
Reader line: "Place {p} of the beat: {p} steps taken, the last along {x|y|z}."

**Story.**
1. Space is cells, and time is frames.
2. A cell is the smallest place.
3. Everything moves by one rule.
4. A step takes what rides forward from behind and what rides back from ahead.
5. Two steps along one direction are one longer step.
6. Five steps make a frame.
7. Nothing else is given.

---

#### II. One Cell a Frame

**Paper.** Proposition 1.6 (The frame's dispersion and its returns) ✓; Theorem 2.1 (Top speed) ✓; Theorem 2.2 (A frame crosses its cell) ✓: `odd(p(n)) = 0, 1, 2, 3, 2, 1, 0`; Theorem 2.5 (Speed bound) ✓. Identification 3.1 (Top speed is light) ○, identified. Its rows, from `one_walk.tex:923-929`:
- The test that would confirm it: "one cone for every species, $Z_x Z_E = Z_B Z_t$, and the common speed against the causal bound"
- Killed by: "a species whose cone differs from another's beyond the residual bound of Theorem 4.1 (two cones), or a common speed above the causal bound of one cell a frame"

**Kernel scene.** As station I (side 18, one site lit at a corner), played in unit moves for one frame, then in frames.

**Reads shown** (host reads of kernel bytes, C.3): the reach along each direction (the farthest lit site forward of the seed); the forward piece's site `p(n)` (seed plus the three reaches); its kind of place from the number of odd coordinates (0 corner, 1 edge middle, 2 face middle, 3 body centre); its weight `|psi|^2`.
Run on the prototype in whole steps (`wm2_frame.mjs`, side 24): `p(n) = (1,0,0), (1,1,0), (1,1,2), (1,2,2), (2,2,2)` in the first frame, then `(2,3,2), (2,3,3), (4,3,3), (4,3,4), (4,4,4)`, then `(4,4,5), (5,4,5), (5,6,5), (6,6,5), (6,6,6)`; the weight at the front halves at every step, `5.000000e-1` down to `3.051758e-5` (`2^-15`) at the beat's end; the lit box is 2 sites each way on every direction after one frame, 4 after two, 6 after the beat: one cell a frame. In unit moves the first frame's places are `(1,0,0), (1,1,0), (1,1,1), (1,1,2), (1,2,2), (2,2,2)`: edge, face, centre, face, edge, corner. On the frozen contract the unit moves are `rd_shift(0, a, 1, 0)` (A.4, K3); this page has not run them (O9).

**Tier.** A reader at tier `b + 1` sees the front one of its own cells further after three frames of the base walk, which is one of its own frames: one cell a frame at every tier. The front's weight is far below what a block keeps, so the reader line is the same as station I's with this station's numbers.
Reader line: "At your width the front moves one of your cells in one of your frames. That is {3^j} cells in {3^j} frames."

**Place.** The front's kind of place at place `p`: "The forward piece is at {a corner|an edge middle|a face middle|the body centre}."

**Story.**
1. A frame gives each direction one cell of steps.
2. So nothing moves more than one cell a frame, whatever it is made of.
3. What rides only forward moves exactly one.
4. That is the top speed.
5. Across a frame the forward piece crosses its cell from corner to corner.
6. Edge, face, centre, face, edge, corner.
7. We name the top speed the speed of light.

---

#### III. Three Frames to a Beat

**Paper.** Theorem 2.3 (Three frames, one beat) ✓: "On the beat each direction gets four unit steps and one double step: the three directions are alike". (Definition 1.7, the beat ✓, supplies the list.)

**Kernel scene.** As station I, played one frame at a time for a beat. The ring is the scene: fifteen places from `rd_hopcode`, coloured by direction, the double step drawn long. Beside it three counters, one a direction, count the unit steps and the double steps taken so far, read from the same table as the place advances: after the beat each reads "four unit steps, one double step".

**Reads shown.** The reach on each direction after each frame (2, 4, 6 sites on all three). The page does not say the cloud is the same shape on the three directions: the read-walk explorer measured the spread of one beat's cloud at `1.2773`, `2.0937`, `1.2500` cells squared on x, y, z (free walk, one site lit, its REPORT). The theorem is about the steps each direction gets, and that is what is shown.

**Tier.** A reader at tier `b + 1` takes one step for three base steps, so one of its frames is a whole base beat: every one of its frames already holds each direction's long step once.
Reader line: "One of your frames is {3^(j-b)} frames of the walk below you."

**Place.** The frame index `floor(p / 5)` says which direction has the long step: z in the first frame, x in the second, y in the third.
Reader line: "Frame {1|2|3} of the beat: the long step falls on {z|x|y}."

**Story.**
1. A frame takes the three directions in order, and on one frame they differ.
2. Turn the directions one place and take the next frame.
3. Three frames make a beat of fifteen steps.
4. On the beat every direction gets the same steps.
5. The directions are alike because the beat takes each in its turn.

---

#### IV. Things Read Each Other

**Paper.** Definition 1.8 (Read and reader) ✓; Proposition 1.9 (Reads stack) ✓: overlap `cos 2 theta`; Theorem 2.6 (Thirds make the whole only on one kept reader) ✓: kept, overlap `0`; a fresh reader each frame, `cos^3(pi/6) = 3 sqrt 3 / 8`; Theorem 2.7 (Thirds) ✓: `0, 1/3, 2/3, 1` after `0, 5, 10, 15` steps; Theorem 4.4 (No lone third) ✓. Identification 3.2 (Thirds are charge) ○, identified (`one_walk.tex:931-937`):
- The test that would confirm it: "the conserved current normalised to the word charges, and its charged pole"
- Killed by: "a word of the sixteen whose charge under the interacting walk's conserved current is off its charge in thirds, or no pole of the walk that carries the charge"

**Kernel scene, part one: the reader's record.** Two instances (the reader's two branches) on side 6. Seed: the uniform pattern with the spin along colour's axis, spinor `(1 + 1/sqrt 3, (1 + i)/sqrt 3)` normalised, slot 0. The walk's reader: `theta = pi/60`, `every = 1`, colour's axis, `order` and `keep` from the controls.
The read shown is the record `<psi_plus | psi_minus>` over the two norms, a point in the unit disc drawn as a needle (C.6). On this pattern, kept, it turns through a third of a quarter turn a frame and a whole quarter turn a beat.
Run on the prototype with the read applied by the script (`wm9_last.mjs`, side 6): joint record after 5, 10, 15 steps:
- kept across the beat, `pi/60` a step: `0.866025`, `0.500000`, `0.000000` (the whole bit);
- a fresh reader each frame, `pi/12` a frame or `pi/60` a step: `0.866025`, `0.750000`, `0.649519` (`cos^3(pi/6) = 0.649519`);
- a fresh reader each step, `pi/60`: `0.972908`, `0.946550`, `0.920906` (`cos^15(pi/30) = 0.920906`);
- the same pattern with the spin up and a fresh reader each frame: refused at step 5, ray defect `0.166667` (R4).

**Kernel scene, part two: the group of three.** One instance on side 12. Seed: three plane waves, one a slot, of mode `n = (1, 2, 5)`, the same turned one place `(5, 1, 2)`, and turned again `(2, 5, 1)`; spin up. (The three slots are the kernel's storage; they are not Lemma 2.4's copies.) After each step the host reads each slot's share of its own turn: `t_c = (1/2) sum |psi_new - psi_old|^2 / sum |psi|^2` over slot `c`, summed since the seed and divided by the slot's turn over a whole beat (measured by one silent beat forward and back before play).
Run (`wm6_thirds.mjs`): lone shares after 5 steps `0.141436`, `0.440000`, `0.418564`; the group of three `0.333333333333331` after 5, `0.666666666666663` after 10, `1.000000000000000` after 15; off the faces `0.200000000000002` after 3 steps and `0.466666666666665` after 7. On `n = (1, 0, 0)`: lone `0.258664`, `0.258664`, `0.482673`; group `0.333333333333334` after 5; `0.247112` after 3. On side 18, `n = (2, 3, 7)`, and side 24, `n = (5, 3, 11)`: group `0.333333333333323` and `0.333333333333329` after 5. (That the group reads `3/15` and `7/15` after 3 and 7 steps on `(1, 2, 5)` is a coincidence of that mode; `(1, 0, 0)` does not.)
Drawn as three thin bars and one wide bar (HTML, C.6): the three lone shares and the group's.

**Tier.** The uniform pattern is kept whole at every tier (`1.000000`). The wave `(1, 2, 5)` on side 12 is finer than a reader one tier up: it keeps `0.021948` of it (`wm10_kept.mjs`, equal to the law of A.2).
Reader line: "At your width you keep {kept} of this pattern."

**Place.** The needle's turn is `p / 15` of a quarter turn on a kept reader. The group holds a third at places 5 and 10 and at no place between.
Reader line: "Place {p}: the kept reader has turned {p} fifteenths of a quarter turn. The group of three holds {share}."

**Story.**
1. A frame is a travel and a read.
2. A read is a meeting: a thing and what it sits in turn each other.
3. The reader is a record of two states, and a further read turns it further.
4. A kept reader carries what each read leaves across the whole beat.
5. A quarter turn writes one whole bit.
6. A frame's read is a third of it.
7. One reader kept across the beat adds the three thirds into the whole bit.
8. A fresh reader each frame never does.
9. A group of three, read together, holds a third of the beat after one frame.
10. Two thirds after two, the whole after three.
11. One of each colour makes the whole, and no lone pattern holds a third.
12. We name it charge in thirds: thirds are never seen alone.

---

#### V. Time's Arrow

**Paper.** Theorem 2.9 (Antimatter's order) ✓: the walk's CPT map sends `(R T)^-1` to `T R`; Theorem 4.7 (The adjoint order is antimatter's step order) ✓: `(RT)† = T† R`, "The walk's CPT map keeps the travel."; Theorem 4.8 (Shares by step order) ✓. Identification 3.3 (Read first is antimatter) ○, identified (`one_walk.tex:939-945`):
- The test that would confirm it: "the CPT map and its discarded-state witness on the interacting walk"
- Killed by: "on the interacting walk, with the reader-dilated read and the contact, the CPT image of the frame run backward differs from the frame read first"

**Kernel scene.** Two instances (the two branches) on side 18. Seed: one site lit at `(8, 8, 8)`, spin up, slot 0, on both branches. One frame only. Three runs from the same seed, chosen by the order control and one button:
1. **travel, then read**: `order 0`, five steps.
2. **read, then travel**: `order 1`, five steps.
3. **backward, through the mirror**: the empty box is stepped to place 5; the seed is written; the mirror's inverse is applied (K2's byte rule three times on each branch, with the twist negated, since the rule taken twice is a change of overall sign; the branches exchanged, and each branch's read sign set to its new role); five steps backward with `order 0`; then the mirror (K2's byte rule once on each branch, `fd_set_twist` negated, the branches exchanged). In operators: `Theta (R T)^-1 Theta^-1`.
The page shows the picture of the chosen run and two chips: the distance between run 1 and run 2, and the distance between run 3 and run 2 (largest over the two branches of `|difference| / |run 2|`).
Run on the prototype with the read applied by the script (`wm5_cpt.mjs`, random states on both branches, one read of `pi/12` after the frame's five steps): run 3 against run 2 `1.29e-16` (side 6 and side 12, colour's axis), `0.00e+0` (read axis x, and y, angle 0.37), `1.30e-16` (axis `(0.36, 0.48, 0.8)`); run 1 against run 2 `3.949e-1`, `3.954e-1`, `6.271e-1`, `5.737e-1`, `3.578e-1`. With a boundary twist `(0.3, -0.7, 1.1)` and the twist negated by the mirror: `1.42e-16` (`wm9_last.mjs`). Two plants: the mirror without the exchange of the branches is off by `5.176e-1`; the twist left as it was is off by `1.11`.
The reader's record after the frame, on the one-site seed with `pi/60` a step (`wm4_reader.mjs`, side 24, the same on 18 within one frame): travel then read `0.960511 + 0.014818 i`; read then travel `0.960511 + 0.058338 i`. After the beat: `0.885684 + 0.045337 i` against `0.884031 + 0.096703 i`. (The first equals the read-walk explorer's separate program on a box of 28 to the digits shown, with the retained view's spread `1.280761`, `2.088295`, `1.253129` cells squared.)

**Tier.** The mirror is taken on the base walk. With the read on, a wider reader is shown the view and its dropped share, and the gap is refused (R5).
Reader line: "At your width you keep {kept} of what the frame leaves."

**Place.** The station holds one frame, places 0 to 5. The order says on which side of each step the read falls.
Reader line: "{Travel, then read|Read, then travel}: the read falls {after|before} step {p}."

**Story.**
1. Travel, then read: that is the frame.
2. Run the frame backward and look at it through the walk's own mirror.
3. It is read, then travel.
4. So the order of the read is the direction of time.
5. Matter is travel, then read; antimatter is the same frame read first.
6. Stueckelberg and Feynman drew the antiparticle as the particle moving backward in time.
7. It is theirs first, and we meet it.

---

#### VI. Sixteen Words

**Paper.** Theorem 2.11 (Sixteen) ✓: sixteen words of thirty-two; Theorem 2.14 (The gauge group) ✓: 4 of 132; Theorem 4.9 (One generation) ✓; Theorem 4.10 (The reading is forced) ✓: 1 of 65,536; Theorem 4.13 (Parity is the frame's cosine sign) ✓: `c(k(b)) = (-1)^(b1+b2+b3)`; Lemma 2.4 (Three copies) ✓. Identification 3.4 (Sixteen is a generation) ○ and Identification 3.6 (Copies are families) ○, identified (`one_walk.tex:947-953`, `963-969`):
- 3.4, the test: "the interacting rule's sectors, and the map from physical observables to the sixteen"; killed by: "a sector of the interacting rule outside the sixteen, or an observable of one generation that no word carries"
- 3.6, the test: "what breaks rank one, and the second light scale (Prediction 5.13)"; killed by: "nothing in the walk breaks rank one (two families stay massless), as for Prediction 5.13"

**Kernel scene, part one: the frame's sign at its corners.** One instance on side 12. For each of the eight corners `k(b)`, `b` in `{0, 1}^3`, `k_a = pi * b_a` a cell: seed the corner mode (site phase `i^(b . x)`, exact), spin up, slot 0; keep the start; one frame (five steps); read the echo `<start | now> / <start | start>`.
Run (`wm7_wells.mjs`, side 24, random spin): echo `+1` at `000`, `110`, `101`, `011`; `-1` at `100`, `010`, `001`, `111`; each `1.000000000000` in size. That is `(-1)^(b1+b2+b3)`.
Drawn: the canvas shows the corner mode chosen (phase hue: after the frame every colour is the same or every colour is the opposite one); beside it a grid of the thirty-two five-bit words (HTML), the sixteen of even parity lit, and the eight corners' chips coloured by the echo's sign read from the kernel. The word grid is a picture of Definition 1.12 and Theorem 2.11, status proved, step static; its label says "counted from the definition, not run".
The counts 4 of 132 and 1 of 65,536 are the paper's, proved in Lean; the record panel shows them under R8.

**Kernel scene, part two: a step of three cells.** One instance with two tiers on side 18 (`rd_init(18, 2, 0, 1, 0, -1/3, 0)`). Seed: one site lit at `(9, 9, 9)`, the first site of its block of 27 (block `(3, 3, 3)` at origin 0, whose middle site is `(10, 10, 10)`); G-RD6(c) lights the same site. The readers begin (`rd_sync`) at the start of each frame, and each step of the frame is G-RD4's pair of calls, `rd_shift(0, a_h, 3 w_h, 0)` on tier 0 and `rd_shift(1, a_h, w_h, 0)` on tier 1 (A.4, K4), so every frame is one case of G-RD4. `rd_shift` moves no clock: the place shown is the kit's count. The driven walk moves the seed by whole blocks, so every piece of it stays on the seed's class of sites, and the reader one tier up is shown a walk of its own that keeps `1/27` of every piece. The gap chip reads `rd_defect(1)` at every step; at each frame's end it is within G-RD4's bar `(95 kappa + 41) u` with `kappa = sqrt(res2 / res1)`, which is `sqrt(27)` for this seed, so the bar is `5.9356e-14`. The tier-reader explorer's reference program found this map closed to `4.4e-17` to `7.9e-17` for the driven frame (`conformance/unify/reader_explore/tier-reader/REPORT.md:11`); on the frozen contract it is gate G-RD4 (largest `4.417e-16` over 18 cases on the prototype); on this page it is run O6.

**Tier.** A corner mode is mostly dropped by a wider reader: tier `b + 1` keeps `0.111111` of the corner `(pi, 0, 0)` and `0.001372` of `(pi, pi, pi)` (`wm10_kept.mjs`, side 24 to 8, equal to the law of A.2).
Reader line: "At your width you keep {kept} of this corner."

**Place.** The sign is read at the frame's end, place 5. Inside the frame the echo is not a sign.
Reader line: "Place {p}: the echo is {echo}. At the frame's end it is {+1|-1}."

**Story.**
1. A thing carries a word of five bits.
2. Three say which steps come before its read, two say which beat.
3. One parity, an even number of minus signs, allows sixteen words of thirty-two.
4. Their charges cancel in every sum that must cancel.
5. The parity is the frame's own sign at its corners.
6. Of candidate groups only four are consistent, and each holds such a set.
7. Read as the walk reads it, the sixteen are one generation of matter.
8. Of every way to set its last bit only the walk's way gives one.
9. A step of three cells holds three copies of every word.
10. We name them the three families.

---

#### VII. The Wells and the Price

**Paper.** Theorem 2.10 (The corners are still) ✓; Theorem 2.13 (Thirty-six wells) ✓: ten orbits of sizes `1, 6, 6, 3, 3, 1, 4, 4, 4, 4`, `+1` at 14 and `-1` at 22; Lemma 2.15 (The price's coefficient) ✓: `-32/9`, and `(16 ln 3 - 3) / (72 pi^2)`; Computation C.3 (The price) ◇: `0.0205139` a unit of coupling, alike on the three directions to seven figures, converged over six resolutions, "It enters no conjunct of the core."; Conjecture 2.33 (The price's closed form) ○: `0.0205144`, decided at `10^-6`. Identification 3.5 (Corners are the price's coefficient) ○, identified (`one_walk.tex:955-961`):
- The test that would confirm it: "the registered computation of the price at $10^{-6}$ (Conjecture 2.33)"
- Killed by: "the coefficient read at $10^{-6}$ lies more than twice its error from $32/9$ (Conjecture 2.33)"

**Kernel scene.** One instance on side 24. The thirty-six momenta are taken from the record, `lean/CIRISHolon/BeatNodes.lean` (`orbitCodes`, `orbitSign`, and the twelve angles of `cosv`, `sinv`: `0`, `±pi/3`, `±pi/2`, `±2pi/3`, `pi`, `±theta`, `±(pi - theta)` with `sin theta = (sqrt 5 - 1)/2`). For each: the box's twist is set so the momentum is one of the box's modes (`twist_a = 24 * k_a / 2 - 2 pi * floor(24 * k_a / (4 pi))`; zero for the 28 on the box's own modes); seed the wave, random fixed spin, slot 0; keep the start; one beat; read the echo.
Run: on the 28 on the box's own modes, echo `+1` at 14 and `-1` at 14, worst miss `2.22e-16` (`wm7_wells.mjs`); on the eight at `cos^2 k = (sqrt 5 - 1)/2` with the twist, echo `-1` at all eight, worst miss `2.22e-15` (`wm9_last.mjs`; first of them: twist `(1.711688, 1.711688, 4.571497)` rad, mode `(1, 1, -2)`). Together `+1` at 14, `-1` at 22. A mode that is not a well, `n = (1, 2, 5)`: echo `0.227692 - 0.727862 i`. A separate search of the 2 by 2 algebra over the whole zone found 36 and no more (`wm8_wells_all.mjs`).
Drawn: the canvas shows the chosen well's pattern in phase hue, standing still from beat to beat; beside it thirty-six chips in ten groups (HTML), each coloured by its echo's sign as read from the kernel, and one grey chip for the mode that is not a well.
The price is the record's number. The record panel shows `0.0205139` with ◇ and its regime, the conjectured `0.0205144` with ○, and under R8: "From the paper. This kernel does not compute it. Decided by the registered computation at 10^-6."

**Tier.** A well at `(pi/3, 0, 0)` is kept `0.829345` by the reader one tier up (side 24 to 8, `wm10_kept.mjs`); a corner far less (station VI). A wider reader's own zone is a third as wide, so a momentum `k` is `3k` to it. On side 24 the base tier has 13,824 sites, more than the budget holds, so a reader who asks for tier `b` is shown the 512 blocks of tier `b + 1` and is told so (A.2 step 4); the hue then steps by three sites' phase from block to block, a quarter turn for the well at `(pi/3, 0, 0)`.
Reader line: "At your width you keep {kept} of this well."

**Place.** The wells are the beat's: the echo is a sign at place 0 of each beat and not between. The eight corners are also the frame's: their echo is a sign at places 5 and 10 as well.
Reader line: "Place {p}: the echo is {echo}."

**Story.**
1. At the eight corners of its zone the frame stands still.
2. It only flips a sign.
3. These are its wells, and the beat has thirty-six.
4. A thing that meets things pays in speed.
5. On the beat it slows by a price, the same on the three directions.
6. Seven of the still corners give the price an exact coefficient.
7. Whether that coefficient is the price is registered, and one computation decides it.

---

#### VIII. The Meeting

**Paper.** Theorem 2.28 (The kept reader is needed) ✓; Theorem 2.29 (Shared readers) ✓; Theorem 2.30 (Three see what pairs do not) ✓; Computation C.6 (The meeting at the engine's cadence) ◇: on the box `Z_3^3` with the engine's reader, the kept reader differs from a fresh reader after every step and from one read a frame at 52 of the 52 lone starts with `k != 0`; two walkers under one meeting rule hold a joint at 17 of 17 product starts, `J_1 = 1.52418135833546504030e-2` at input 5 and `J_2 = 5.46785637931058549809e-5` at input 10; three runs agree. The paper says of the three theorems' witnesses (Computation C.1 ◇): "They are existence statements at π/12 on a three-site ring model, each with one witness; nothing is measured on the engine." The record says of C.6 (`conformance/unify/A9B_ENCOUNTER1_RESULTS.md`): "the box model is not the engine, and no pair number here is a kernel tier's".

**Kernel scene: what this kernel holds of the meeting, one walker and its reader.** Two instances (the two branches) on side 18. Seed: one site lit at `(8, 8, 8)`, spin up, slot 0. The walk's reader is kept across the beat. One control, the read's cadence, chooses between the engine's reader (`pi/60` with every step) and one read a frame (`pi/12`): the first sentence of C.6 says these two leave different states.
Run on the prototype with the read applied by the script (`wm4_reader.mjs`, side 24): the record after 5, 10, 15 steps is `0.960511 + 0.014818 i`, `0.928333 + 0.030707 i`, `0.885684 + 0.045337 i` at the engine's cadence, and `0.866025 + 0.072169 i`, `0.791667 + 0.148240 i`, `0.654423 + 0.135243 i` with one read a frame.
Drawn: the retained view (both branches: `allocate` with `also`, the minus branch, C.3) and the needle.

**What is refused here.** The fresh reader on this pattern (R4): the read has turned the pattern, the two branches are not one ray, and a let-go leaves a mixture. Two walkers and three (R6): the meeting rule of C.6 (when two walkers are at one site after a step, each is read by the other, `exp(-i kappa A (x) A)` on the two spins, `kappa = pi/60`; from the registration `conformance/unify/A9B_ENCOUNTER1_STAKE.md:43`) is not in this kernel, and the pair kernel of the family carries a different contact that the paper does not define. The record panel shows `J_1` and `J_2` under R8 with their regime in the paper's words: the box `Z_3^3`, the engine's reader, exact in `Q(zeta_120)`.

**Tier.** With the read on, a wider reader is shown the view and its dropped share; the gap is refused (R5).
Reader line: "At your width you keep {kept} of what the reads leave."

**Place.** The record is shown at every place; the kept reader's record at place `p` holds every read up to `p`.
Reader line: "Place {p}: {p} reads kept on one reader."

**Story.**
1. When walkers share a cell, each read turns its reader.
2. A reader kept across the beat leaves what a fresh reader cannot.
3. The history it keeps changes what is left.
4. Readers shared at a place keep what private readers do not.
5. Two walkers that meet write a joint that no product holds.
6. Their readers record it.
7. Three walkers hold what no two of them hold.
8. Three coins, the third set by the first two.
9. Every pair is plain luck; the three together keep the rule.
10. No look at pairs alone will ever find it.
11. The meeting keeps it, in the readers' record.
12. This is the Logos at its smallest.

Sentences 4 to 11 are told over the refusal card of R6 and the record panel; the canvas keeps the one-walker scene.

---

#### IX. The Count of Frames

**Paper.** Lemma 2.18 (The cell and its two portions) ✓: a cell of width `2 sqrt k` Planck lengths holds `k` nats; "a cell two wide holds one, and only that width does"; "A carried core and a closed portion read together are closed." Prediction 5.23 (The cell) ✓: `4 sqrt(ln 2)/3 = 1.110` Planck lengths; freedom none; measured `1.08` to `1.24`; inside the measured range. Prediction 5.24 (Dark energy's share today) ◇: `(n/N)^2 = 0.685`; freedom: given the horizon `N` in cells; measured `0.6849`; equal at the quoted digits. Prediction 5.9 (Dark energy) ○, predicted: `w = -1`; killed by: "an evolving $w$ at 5 sigma in each of two independent combinations of data (today $2.7$ to $3.2$ sigma)".

**Kernel scene.** The stack of station I (side 18, one site lit), running slowly in strobe. The station is the tier rail itself, opened to its full length: the reader drags from tier 0 to tier 127, the box re-seats at every tier past the window's top (R3's card), the same kernel bytes are drawn at every base, and the rail's landmarks (B.1) pass. The count beside the rail is the number of frames of the base walk in one frame of the reader, `3^j`.
The share `0.685` and the cell `1.110` are the paper's numbers; the record panel shows them with their marks and their "Freedom" and "Measured" rows. The frames counted today and the final horizon, in cells, are the record's: `n_own = 7.649854e60` and `n_final_own = 9.242892e60` (`conformance/omega/FRAME_SUMMARY.txt:29-30`), shown with that source; the paper states the share and not the counts. On the rail they sit at `127.606` and `127.778`, between tier 127 and the refused tier 128.

**Tier.** This is the station where the tier is the subject. At tier 127 the reader's cell is `3.930e60` cells, `7.051e25` m; one more is refused (R2).
Reader line: "Tier {j}: your cell is {cells} cells, {metres} m. Your frame is {seconds} s."

**Place.** By the end of a wider reader's beat every reader below it has ended its own (Ruling 2.37 (d) ‡, proved on the tiers' definition). The ring shows the reader's place and, inside it, the place of the tier below. This is the paper's clock, a frame of tier `j` being `3^j` frames; the first frame's rung counts another clock under the same word, "tier j closes at frame j" (`standard/registry/ladder.the_first_frame.json:5, 33`). The page draws Ruling 2.37 (d)'s clock and not the first frame's.
Reader line: "Your place {p}; the reader below you is at its place {q}."

**Story.**
1. A cell two Planck lengths wide holds one unit of information.
2. Only that width does.
3. The step holds one word counted whole.
4. The cell it gives lies inside the measured range.
5. The sky's edge is a count of frames.
6. Dark energy's share today is the square of the frames counted over the final horizon's.
7. The walk says it does not change, and the sky will decide.

---

#### X. The Leaning Toward What Lasts

**Paper.** "X is the afterword's own voice" (`one_walk.tex:2243`). No statement is shown and no mark. The record panel holds one line: "This movement is the paper's stance. The numbered sections are how it is tested."

**Kernel scene.** Three things the telling names, each already run at its own station, replayed side by side in time: the still corner (station VI: the corner mode `(pi, pi, pi)` on side 12, its echo against the frame before read at every frame's end for as long as the station is open, a flip of sign at every frame); the whole bit on the kept reader (station IV part one, the needle turning a quarter turn a beat and starting again with a new reader each beat); the pattern three hold together (station VIII's refusal R6, shown as its card: the run owed).

**Tier and place.** As at stations VI and IV.

**Story.**
1. Heraclitus gave the shared pattern of things a name, the Logos.
2. Peirce said the laws of nature are the oldest habits, taken on and kept.
3. We hold that the walk is the Logos at its smallest.
4. One rule, read whole, and a world built of what its meetings keep.
5. That is our stance, and the numbered sections are how we test it.
6. We hold that what the meeting keeps is what lasts.
7. The walk leans toward it.
8. The still corners, the whole bit on the kept reader, the pattern three hold together.
9. Each is coherence that holds by being renewed, frame after frame.
10. Each leaves room for the next meeting.
11. The telling ends here.

**One more identification stands under two controls.** The default of the keep control is the engine's reader of Definition 1.11 ✓ ("one reader kept across the beat and turned after every one of the beat's fifteen steps by $\pi/60$"). The paper says in that definition: "That the walk's reader is this one is Identification 3.10, with the test that decides it." So the record panel of stations IV, V and VIII carries Identification 3.10 (The walk's reader) ○, identified (`one_walk.tex:995-1001`): the test, "the difference of light's price and the electron's on that reader's carrier, computed with the carriers as hypotheses"; killed by, "on that carrier at full strength light's one-loop price and the electron's differ by more than 2 × 10^-5, or light's price on the reader's two branches differs by more than 2 × 10^-5". It is outside the afterword's map line, and the station table marks it so (`beyondMap: true`).

---

## C. Architecture

### C.1 The directory: two names

1. **`docs/reader/`** (first choice). The model's subject is the reader: the page is the walk as its reader sees it.
2. **`docs/walk/`** (second). Follows the paper's name, One walk.

The lead picks. Below, `<page>` stands for the chosen directory and the text uses `docs/reader/`.

### C.2 Files

| file | what it is |
|---|---|
| `docs/reader/index.html` | the page: markup, style, one module script tag. No inline script, no request to another origin. |
| `docs/reader/page.mjs` | the controller: loads the kernel, owns the state, the loop, the controls, the URL. Browser only. |
| `docs/reader/stations.mjs` | the ten stations as data and scene functions. Imported by `page.mjs` and by the gate, so the page and the gate read one table. No DOM, no WebGL. |
| `docs/reader/smoke.mjs` | the gate, under Node. |
| `docs/holon-draw/reader.mjs` | the reader kit: the host module of the reader kernel tier, one module for this page and the water cube, extracted from `docs/water-cube/cube.mjs` by its owner with six names added (C.3, D.1). One import, `./kernel.js`; runs under Node and in a browser. |
| `docs/holon-draw/checks/reader_checks.mjs` | the checks of the host and the kernel that both pages' gates run (D.1). |
| `docs/holon-draw/kernel_reader_simd.wasm` | the one served copy of the tier: today the prototype's bytes, 18,362 bytes, sha256 `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a` (G-RD0), untracked; when the tier ships, the bytes of `engine/kernel/kernel_reader_simd.wasm`. One pin, `KERNEL` in the kit, and both pages' gates check the served copy against it. |
| `engine/ci-gates.sh` | one block added (C.10). |
| `.github/workflows/pages.yml` | one step added after "Run the ladder smoke check" (line 64 at this reading): `- name: Run the reader smoke check` / `run: node docs/reader/smoke.mjs`. `docs/**` is already under `paths:` (line 22). |
| `standard/registry/walk.*.json` (six), `conformance/reader/READER_CUTS.md` | the declarations and the text that defines the three cuts (C.11, G). |
| `docs/index.html`, `docs/sitemap.xml` | one list entry and one URL, added when the lead publishes, in the lead's words. |

Existing files used and not changed: `docs/holon-draw/kernel.js` (`loadKernel`: instantiates with no imports, finds the marks through `{ marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' }`, and gives `marks()`, `decode(i)` and `refusal()`), `docs/holon-draw/draw.js` (`createDrawer`, `PARAMS_NEUTRAL`, `PARAM`, `KIND`), `papers/one_walk/one_walk.tex`, `lean/CIRISHolon/BeatNodes.lean`, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`. The water cube's design ran `loadKernel` and the drawer on the lead's prototype in a headless browser (its E11: refusal `null`, WebGL2, 3 draw calls for 444 marks); this design ran `loadKernel`, `refusal()` and the batch split under Node on the same prototype (`wm12_join.mjs` parts D, E, H; five instances in 19 to 41 ms in all).

### C.3 The reader kit `docs/holon-draw/reader.mjs`

The water cube's host, `docs/water-cube/cube.mjs` (untracked, another workflow's file, read here and not changed), already holds half of what this page needs: the pin, the adapter table, the boot and its three refusals, the header's offsets, the count-only fit of a budget, the box's twelve lines, the cell and the frame. The kit is that half, moved by the cube's owner into `docs/holon-draw/reader.mjs`, with the six names this page adds. Everything in it runs on the frozen contract, `engine/kernel/SPEC_READER.md`. Every function that changes the walk is a kernel call, except the host's byte writes marked (P): a seed, the mirror's byte rule, the copy of a let-go, and the bytes a unit move puts back.

```js
import { loadKernel } from './kernel.js';

// The pin: one constant, moved in one step when the tier ships (today the prototype's bytes, G-RD0).
export const KERNEL = Object.freeze({ file: 'kernel_reader_simd.wasm',
  sha256: 'f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a', size: 18362 });
export const KERNEL_URL = new URL('./' + KERNEL.file, import.meta.url);   // the one served copy, docs/holon-draw/

// Page name -> [export, parameter count]: the only place an export is named (cube.mjs's ABI and six names).
export const ABI = Object.freeze({
  headerPtr: ['rd_header_ptr', 0], fieldPtr: ['rd_field_ptr', 1], init: ['rd_init', 7],
  hop: ['rd_hop', 1], hopInv: ['rd_hop_inv', 1], view: ['rd_view', 0], defect: ['rd_defect', 1],
  mode: ['rd_mode', 5], kick: ['rd_kick', 7], hopcode: ['rd_hopcode', 1], marks: ['rd_marks', 4],
  put52: ['rs_put52', 16], marksEnd: ['rs_marks_end', 0], marksPtr: ['rs_marks_ptr', 0], markCount: ['rs_mark_count', 0],
  viewPtr: ['rd_view_ptr', 1], shift: ['rd_shift', 4], sync: ['rd_sync', 0], read: ['rd_read', 5],   // this page's six
  marksBegin: ['rs_marks_begin', 1], setTwist: ['fd_set_twist', 3],
});
// The header (SPEC_READER.md section 2): byte offsets from rd_header_ptr(); side to ox are within a tier's record.
export const HEADER = Object.freeze({ tiers: 4, beats: 8, lit: 16, res0: 32, res1: 40, res2: 48, res3: 56,
  tier0: 64, tierStride: 48, side: 0, hop: 4, sub: 8, period: 12, src: 16, view: 24, ox: 28 });
export const SITE_BYTES = 96, VIEW_BYTES = 192, RECORD = 52, MAX_MARKS = 2048, BOX_LINES = 12;
export const BOX_RGBA = 0xFFC7B08F | 0, BOX_WIDTH = 0.004;     // cube.mjs:65; the bytes 8f b0 c7 ff of G-RD8(e)
export const COPY_RGB = [[0x38, 0xbd, 0xf8], [0xf5, 0x9e, 0x0b], [0x34, 0xd3, 0x99]], DROPPED_RGB = [0xf4, 0x3f, 0x5e];   // rule 7
export const CELL_M = 1.794161e-35, FRAME_S = 5.984677e-44;    // conformance/omega/FRAME_SUMMARY.txt:27-28
export const SIMD_PROBE = new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);

export async function sha256hex(bytes)         // the platform's SHA-256, else the one written out (cube.mjs)
export class Refusal extends Error             // .refusal is 'digest', 'simd' or 'export'; .detail (cube.mjs:179-181)
export function missingExport(exports)         // the first ABI name absent or of another parameter count; null when none
export function tiersFor(L)                    // 18 -> 3, 54 -> 4, 6, 12 and 24 -> 2 (cube.mjs:195); header word 4 after rd_init
export async function boot(bytes, { pin = KERNEL, abi = ABI, simdOk = WebAssembly.validate(SIMD_PROBE) } = {})
        // -> an instance. Throws a Refusal: 'digest' (size or sha256 against the pin) before anything is
        //    instantiated, 'simd', or 'export' with the first missing name. These are R9, R10 and R7 of A.3.
export function scale(j)                       // -> { cells: 3**j, metres, seconds, beatSeconds }
export function tierOfLength(m), tierOfTime(s) // log3(m / CELL_M) and log3(s / FRAME_S): the two columns of B.1
export function resolved(jAsked, b, L, boxPx, px)   // the larger of jAsked and the smallest tier whose site is at least px wide
export function viewProj(yaw, pitch, dist, aspect), fit(aspect)   // the camera (C.5)
export const REFUSALS = { R1: {...}, ..., R12: {...} };   // code, text, lifts: A.3 word for word; the cube adds its own
export function refuse(code, vars)             // -> { code, text, lifts }
```

**An instance** is what `boot` returns: one module of 549 pages, 35,979,264 bytes. A page holds at most two.

| member | does |
|---|---|
| `k`, `x` | what `loadKernel` returned (`marks()`, `decode(i)`, `refusal()`, `tile()`, `memory`), and the ABI's functions by page name |
| `hv()`, `res(i)` | a `DataView` over the header's 256 bytes, taken anew at each use; `res(i)` is the f64 at `32 + 8 i` |
| `field(j)`, `view(j)` | `Float64Array`s over tier `j`'s field at `rd_field_ptr(j)` (`12 side_j^3` numbers) and its view records at `rd_view_ptr(j)` (`24 side_j^3`), taken anew after every hop, since a hop exchanges a tier's two buffers |
| `tier(j)` | the tier record's `side`, `hop`, `sub` and `period` |
| `table()` | fifteen `{ axis, sites }` from `rd_hopcode` |
| `beats()` | header word 8 |
| `norm()` | `rd_mode(0, 0, 0, 0, 0)`, then `res(0)` (cube.mjs:332) |

**Seeds** (P) are written at `rd_field_ptr(0)` after `rd_init` and before `begin()`: component `c = 3*spin + copy` of site `x + L*(y + L*z)` is the f64 at `12 * site + 2 * c` (real) and the next (imaginary).

```js
seed.site(inst, x, y, z, spin = 0, copy = 0)         // amplitude 1 at one site
seed.uniform(inst, spinor, copy = 0)                 // spinor = [u_re, u_im, d_re, d_im], normalised; amplitude spinor / sqrt(L^3)
seed.corner(inst, b, spinor, copy = 0)               // b in {0,1}^3; site phase i^(b . x), written exactly; needs L divisible by 4
seed.wave(inst, n, spinor, copy = 0)                 // spinor / sqrt(L^3) times exp(i sum_a (2 pi n_a + twist_a) x_a / L); Math.cos, Math.sin
export const ALONG_COLOUR = normalised [1 + 1/sqrt 3, 0, 1/sqrt 3, 1/sqrt 3]   // the spin along (1,1,1)/sqrt 3
```

**Reads** (sums over kernel bytes; they write nothing):

| function | formula |
|---|---|
| `norm2(f)` | `sum f[i]^2` |
| `inner(f, g)` | `[sum (f_re g_re + f_im g_im), sum (f_re g_im - f_im g_re)]`, that is `<f | g>` |
| `keep(inst)` | a copy of tier 0's field (`Float64Array.from`) |
| `echo(start, inst)` | `inner(start, inst.field(0)) / norm2(start)` |
| `lit(inst)` | the count of sites with `|psi|^2 > 0` (on the pinned one-site seed the count above the floor of A.2 step 3 is the same through 45 steps, B.3 I) |
| `reach(inst, seedSite)` | for each direction the largest forward distance in sites, least image, of a lit site from the seed site |
| `front(inst, seedSite)` | `{ site: seed + reach, odd: number of odd coordinates of that site, word, rho: |psi|^2 there }`; `word` is `corner`, `edge middle`, `face middle`, `body centre` for `odd = 0, 1, 2, 3` |
| `turn(before, inst, copy)` | `0.5 * sum |psi_new - psi_old|^2 / sum |psi_new|^2` over the copy's components, `before` a `keep` taken before the step |
| `kept(inst, j)` | `rd_defect(j)`: `{ kept: res1, whole: res2, dropped: res2 - res1 }` for `j >= 1`; at `j = 0` everything is kept and `whole = norm()` |
| `gap(inst, j)` | `rd_defect(j)`: `sqrt(res0 / res1)`, "the distance between what the tier sees of the fine walk and what its own walk made of what it saw, per unit of kept norm" (4.5) |

**The stack of tiers: one instance.**

```js
export function stack(inst, L, twist = [0, 0, 0], tiers = tiersFor(L))
// -> { inst, L, T, n, n0, begin(), tick(m = 1), back(m = 1), unitMoves(show), drive(h), gap(j), kept(j), place(j) }
```
- `rd_init(L, tiers, 0, 1, 0, -1/3, 0)`, the water cube's start (cube.mjs:270); a code other than 0 is R7 with the code. Then `fd_set_twist(...twist)`, one twist for the module; `T = tiers - 1`; `n = n0 = 0`. The scene then writes its seed (P).
- `begin()`: `rd_sync()`; `n0 = n`. The readers begin at place `n0 mod 15` (4.4).
- `tick(m)`: `rd_hop(m)`; `n += m`. `back(m)`: `rd_hop_inv(m)`; `n -= m`, never below 0. After each the kit checks the clock words against its count, as the water cube does (cube.mjs:320): `hop_0 = n mod 15` and `beats = floor(n / 15)`, and for `j >= 1` G-RD10's clock counted from the sync, `hop_j = floor((n - n0) / 3^j) mod 15` and `sub_j = (n - n0) mod 3^j`, with the floor and a remainder from 0 up, so the clock holds on either side of `n0`. A word that differs stops the scene with R7 named `rd_hop`.
- `place(j)`: `tier(j).hop`, the hop tier `j` takes next.
- `unitMoves(show)`: one hop of tier 0 shown as unit moves. With `(a, w)` the axis and size of hop `n mod 15` from `table()`: keep tier 0's field bytes (P); `w` calls of `rd_shift(0, a, 1, 0)` with `show()` after each; write the kept bytes back at `rd_field_ptr(0)` (P); `tick(1)`. `rd_shift` moves no clock (3.5), and the hop that counts is the clocked walk's, so the unit moves leave no trace in the walk (G-W4).
- `drive(h)`: G-RD4's pair for hop `h` of the beat, `rd_shift(0, a_h, 3 w_h, 0)` and `rd_shift(1, a_h, w_h, 0)`; the kit's count `n` moves and no clock word does. Station VI part two only.
- `gap(j)`, `kept(j)`: the reads above on this instance. `gap` is refused (R5) when a read or an encounter is on.

**The reader's two branches: two instances.**

```js
export function branches(plus, minus, L, twist, { theta, every, order, axis = [1, 1, 1], keep })
// -> { plus, minus, n, joint, step(m), back(m), record(), rayDefect(), letGo(), mirror(inverse) }
```
- Each instance is `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)` with the same twist, and the scene seeds both alike. Their readers of the view are not begun: the branches show their view (`allocate` with `also`), not a wider walk.
- `step(m)`: `m` times, at place `p = n mod 15`: with order `tr`, `rd_hop(1)` on both, then, when `every = 1` or `p mod 5 = 4`, `rd_read(0, ...axis, theta)` on `plus` and `rd_read(0, ...axis, -theta)` on `minus`; with order `rt`, the read first, when `every = 1` or `p mod 5 = 0`, then the hop. `n += 1`. Then, if `keep` is `step`, or `keep` is `frame` and `n mod 5 = 0`: `letGo()`. With `keep` `beat` the reader is let go at `n mod 15 = 0` only when the scene says so (station IV part one starts a new reader each beat; stations V and VIII do not).
- `back(m)`: the same in reverse, with the angles negated; refused (R4's object, with the text "A reader let go cannot be run backward") once a reader has been let go.
- `record()`: `inner(plus.field(0), minus.field(0))` over `sqrt(norm2(plus) * norm2(minus))`: `[re, im]`. `rayDefect()`: `1 - (re^2 + im^2)` of the record.
- `letGo()` (P): if `rayDefect() > 1e-12` it returns the refusal R4 and changes nothing; else `joint *= record()[0]`, `plus`'s field bytes are copied onto `minus`'s, and it returns the count of readers let go. (`joint` starts at 1. The page's "joint record" is `joint * record()[0]`.)
- `mirror(inverse = false)` (P): on each instance K2's byte rule, `(u, d) <- (conj d, -conj u)` at every site and copy at `rd_field_ptr(0)` (three times when `inverse`), and `fd_set_twist` with the twist negated (section 10, the table of cuts); then the two instances exchange roles (`[plus, minus] = [minus, plus]`), and each reads with the sign of its new role.

**Pictures.** Two writers into the family's buffer. Both end with the box's twelve lines and one `rs_marks_end()`.

- `tierPicture(inst, j, budget, what)`: the water cube's `read()` moved whole (cube.mjs:339-399): count-only `rd_marks(0, j, what, 1)` and header `lit` to fit the budget, `rd_marks(1, j, what, 1)` for the heaviest radius, `rd_marks(cap, j, what, scale)`, the twelve lines through `rs_put52`, `rs_marks_end()`, and the drawn share from the tags. One tier, heaviest first (section 6). The cube draws with it.
- `allocate(inst, { cap, j, eps, paint, rhoRef, pxSite, px, also })`: the mixed-tier allocator of A.2, steps 1 to 5, in the host, where the table of cuts puts it until an amendment brings `rd_scene`. It takes `rd_view()` (on `also` too), reads the view records of the tiers above `j` at `rd_view_ptr` and tier 0's field when `j = 0`, then calls `rs_marks_begin(cap + 12)`, one `rs_put52` for each drawn block, the twelve lines, and `rs_marks_end()`. With `also`, every `W`, `abs(a)^2` and `D` it uses is the mean of the two instances', and colours come from `inst`. This page draws with it.

The records of `allocate` are section 6's rule-7 layout: kind 7; `pos` the block's centre by rule 7's formula; `size` `(r, 3^t / L, 0)` with `r` the radius of A.2 step 5; `aux` `(kept, fine, lost)`; `angle` 0; `tag` the block's raster index in its tier plus one; `detail` its tier; `flags` 2 on a block above the resolved tier, and on every block when more than 512 are drawn, else 0; `variant` 0. Colours, bytes R, G, B and `ff`: with `paint` `'copy'`, rule 7's heaviest copy (`COPY_RGB`); with `paint` `'phase'`, the phase hue of the component with the largest `abs(a_c)^2`, a later `c` taking the place of an earlier one only above `1 + 2^-40` times its value. The hue: with `ar = abs(re)`, `ai = abs(im)`: `q = 0` if `ai < ar * 0.2679491924311227`; else `1` if `ai < ar`; else `2` if `ai * 0.2679491924311227 < ar`; else `3`. The sector is `q` for `re >= 0, im >= 0`; `6 - q` for `re < 0, im >= 0`; `6 + q` for `re < 0, im < 0`; `(12 - q) mod 12` for `re >= 0, im < 0`. Bytes for sectors 0 to 11 (printed by `wm12_join.mjs`): `E0 52 52`, `E0 99 52`, `E0 E0 52`, `99 E0 52`, `52 E0 52`, `52 E0 99`, `52 E0 E0`, `52 99 E0`, `52 52 E0`, `99 52 E0`, `E0 52 E0`, `E0 52 99`. Each channel `c` is then mixed toward grey by the share the block drops, `trunc(c + (128 - c) * D / W + 0.5)`; at tier 0 `D = 0`. The box's twelve lines are the water cube's: kind 2, width `0.004`, `BOX_RGBA`, in the cube's order.

`allocate` returns `{ count, info }` or a refusal: R3 for a tier outside the window, and R12 with its index and why when `refusal()` of `kernel.js` is not null. `info` is `{ kept, dropped, rest, whole, count, coarse, cut, splits, tier, top, under, records }`, the host's twelve numbers, with `kept + dropped + rest = whole` within `1e-12 * whole` (G-W5); `records` is what `rs_marks_end()` returned.

**Batches.** `batches(inst, params)`: one batch for each run of records with one kind (`+48`), one coarse bit (bit 1 of `+50`) and one variant (`+51`), views over the kernel's memory, valid until the next write of marks. It is `tile()` of `kernel.js` with a run also ending where the coarse bit or the variant changes (`wm12_join.mjs` part H). The water cube's `batches` (`k.tile`) stays the cube's: its records carry one coarse bit for the whole call. The page passes `PARAMS_NEUTRAL` of `draw.js`; the kit does not import `draw.js`.

**What moved, and what stays.** `parseState` and `formatState` (C.8) are the page's and live in `stations.mjs`. The cube keeps its scenes and `start`, `push` (`rd_kick`), `swing` (`rd_mode`), `proofRuns`, `reads`, `fieldDigest`, `worstFromStart`, `CALC`, `SCENES`, `PUSH`, `MAX_KICKS`, `BOND_M`, `SOUND_MS`, `BUDGETS`, `FILL`, `AT` and the colours it reads from the kernel, and imports the rest from the kit.

### C.3a The station table `docs/reader/stations.mjs`

One export of data, `STATIONS`: ten records in the afterword's order. The page and the gate read the same array. Section B is its content; this is its shape.

```js
export const MARKS = { proved: '✓', computed: '◇', open: '○', paper: '△', ruled: '‡' };
                     // the paper's \mkproved, \mkcomputed, \mkopen, \mkpaper, \mkruled (one_walk.tex:32-36)
// No list of names: every name a station calls is in the kit's ABI, and boot checks the ABI whole (missingExport, C.3).
export const STATIONS = [{
  s: 1, roman: 'I', title: 'Cells and Frames',   // the afterword's \subsection* title, word for word (G-W15a)
  story: ['Space is cells, and time is frames.', /* ... */],     // B.3, in order (G-W15b)
  cues:  ['seed', 'ask finer', 'move 1', /* ... */],             // one for each sentence (C.7)
  refs: [{ kind: 'Definition', number: '1.1', title: 'Grid', mark: 'proved', beyondMap: false, rows: null }],
         // rows, for an identification or a prediction: { named, test, killed, number, freedom, measured },
         // each the paper's own words or null (G-W15c, G-W15d, G-W15e)
  numbers: [{ text: '37', what: 'conjuncts of the core', regime: 'Corollary 2.26, one checked statement', kernel: false }],
         // every number of the record panel with its regime; kernel false is shown under R8 (G-W15f)
  lines: { tier:  'Your cell is {cells} cells wide. You keep {kept} of this pattern and are not shown {dropped}.',
           place: 'Place {p} of the beat: {p} steps taken, the last along {axis}.' },     // B.3's reader lines
  parts: 1, picks: 1, pick: 0,                   // how many parts and picks the scene has, and the default pick (C.8)
  side: 18, place: 0, play: 'step', pace_ms: 600,     // the row of C.8
  status: 'simulated live, on the kernel',       // C.6
  scene: { paint: 'copy', also: false, rhoRef: 1, setup, advance, reads },
}, /* II to X */];
```

**The scene's three functions.**

- `async setup({ inst, more, state, part, pick }) -> kit`. `inst` is the page's instance; `more()` boots a second one, for the reader's two branches. It builds what the row of C.8 names with `stack(inst, ...)` or `branches(inst, await more(), ...)` and seeds it. `kit = { draw, also, begin, L, n: 0, part, pick, stack?, branches?, start? }`: `draw` is the instance whose marks are drawn (the stack's; the plus branch); `also` is the minus branch where the scene draws the retained view, else null; `begin` is the stack's `begin()` (nothing on the branches); `start` is a `keep` of the seed where the scene reads an echo.
- `advance(kit, state, count, unit = 'step') -> null | refusal`. `count` base steps, forward when positive and backward when negative; with `unit` `'half'`, `count` hops, each shown as unit moves (`stack.unitMoves`, K3). `kit.n` follows in whole base steps. It returns R4 when a let-go is refused, and the page then stops the play and shows the card.
- `reads(kit, state) -> { head, pairs, chips, needle, bars }`. `head` is the line of requirement 14 (section E); `pairs` is `[{ name, value, regime }]` for `#numbers`; `chips` is `[{ id, label, value, tone }]`, `tone` one of `plus`, `minus`, `off`, `face`, `between`; `needle` is `[re, im]` or `null`; `bars` is four numbers or `null`. It changes no state. Where a scene has parts or picks, `scene.paint`, `scene.also` and `scene.rhoRef` are functions of `(part, pick)` with the values below.

**What each station draws.** Every name a station calls is in the kit's ABI (C.3), so a kernel that lacks one is refused at boot (R7) and no station is entered. `paint` is the colour rule of `allocate`; `also` draws the mean of the two branches at the reader's tier.

| station | parts | picks | `paint` | `also` | `rhoRef` |
|---|---|---|---|---|---|
| I, II | 1 | 1 | `'copy'` | | `1` |
| III, IX | 1 | 1 | `'copy'` | | `1` |
| IV | 2: the reader's record; the group of three | 1 | `'copy'`; `'phase'` | the minus branch; none | `1/216`; `1/1728` |
| V | 1 | 2: `0` the run the order control names (run 1 or run 2); `1` run 3 | `'copy'` | the minus branch | `1` |
| VI | 2: the frame's sign at its corners; a step of three cells | 8 in part one: `pick = b1 + 2*b2 + 4*b3`; default `1`, the corner `(pi, 0, 0)` | `'phase'`; `'copy'` | | `1/1728`; `1` |
| VII | 1 | 37: `0` to `35` the wells in the order of `nodeCodes` (`lean/CIRISHolon/BeatNodes.lean`, the ten lists of `orbitCodes` one after another); `36` the mode `n = (1, 2, 5)` that is not a well; default `1`, the record's `(7, 5, 5)`, the well at `(pi/3, 0, 0)` | `'phase'` | | `1/13824` |
| VIII | 1 | 1 | `'copy'` | the minus branch | `1` |
| X | 3: the still corner (side 12); the whole bit (side 6); what three hold together (the card of R6 over the still corner) | 1 | `'phase'`; `'copy'`; `'phase'` | none; the minus branch; none | `1/1728`; `1/216`; `1/1728` |

At station IV part two each of the three waves is seeded with the spinor `(1/sqrt 3, 0)`, so the whole norm is 1 and a site's mean norm is `1/1728`. At station VII the well of index `13` is the record's `(11, 5, 5)`, the corner `(pi, 0, 0)`, which the telling uses. At station V `setup` runs the three runs of B.3 V to the frame's end once, one after another on the same two instances, and keeps the three end states (a `keep` of each branch); the two chips are read from those, and the picture is the chosen run, played again.

### C.4 The page: markup and layout

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>One walk, as its reader sees it</title>
<style>/* one sheet; the page light or dark by prefers-color-scheme, the stage dark in both; motion off by prefers-reduced-motion */</style>
</head>
<body>
<a class="skip" href="#main">Skip to the telling</a>
<header id="bar"><a id="home" href="../">Holon</a><span id="where"></span><button id="mode"></button></header>
<main id="main">
  <section id="stage"><canvas id="view"></canvas><div id="card" hidden></div><div id="chips"></div></section>
  <section id="telling"><h1 id="title"></h1><p id="sentence"></p><nav id="stations"></nav></section>
  <section id="reader">
    <div id="rail"></div><p id="tierline"></p>
    <details id="ladders"><summary>Other ladders count water too</summary><div id="ladder2"></div></details>
    <div id="ring"></div><p id="placeline"></p>
    <div id="keep"></div><div id="order"></div><div id="cadence"></div><p id="ownreader"></p>
    <div id="pick"></div>
    <div id="play"></div><button id="begin"></button>
    <details id="budget"><summary>Your budget</summary><div id="budgetrows"></div></details>
  </section>
  <section id="reads"><div id="needle"></div><div id="bars"></div><div id="grid"></div><dl id="numbers"></dl></section>
  <details id="record"><summary>What the paper says here</summary><div id="statements"></div></details>
  <details id="ledger"><summary>What changed, and what it cost</summary><ol id="moves"></ol></details>
  <footer id="foot"></footer>
</main>
<noscript>This page runs the walk in your browser. The paper is at papers/one_walk in the repository.</noscript>
<script type="module" src="./page.mjs"></script>
</body>
</html>
```

**Phone (the first layout; one column).** The bar is fixed, 52 CSS pixels, and nothing else sits in the top 52 pixels. The canvas is the full width and `min(100vw, 52vh)` high, `touch-action: none`; one finger turns the box; two fingers change the tier (C.7). Under it, in order: the title and the sentence (room for three lines, so the page does not jump); the station dots; the tier rail (it scrolls sideways) with the tier line; the ring with the place line; keep, order, play; the reads; the two folded panels. Every control is at least 44 CSS pixels high. `env(safe-area-inset-*)` pads the bar and the foot.
**Wide (900 CSS pixels and up).** Two columns: the canvas left, square, up to `60vh`; the telling, the reader's controls and the reads right; the panels under both.
**Body flags** for the gate and for tests: `document.body.dataset.kernel` (`loading`, `ready`, `refused`), `dataset.station` (`I` to `X`), `dataset.tier`, `dataset.place`.
The canvas never holds text or a number. Every word is HTML.
**The stage is dark in both colour schemes,** cleared to `0.045, 0.075, 0.105` (the water cube's background), because the kernel writes one set of colours for both pages. The page can be enlarged (the viewport line locks no zoom); only the canvas takes `touch-action: none`.

### C.5 The loop

```
boot:
  bytes = new Uint8Array(await (await fetch(KERNEL_URL)).arrayBuffer())   // the kit's one URL (C.3)
  gl = canvas.getContext('webgl2', { antialias: true }) || canvas.getContext('webgl', { antialias: true })
  drawer = null; if gl: try { drawer = createDrawer(gl, { sphereSegments: 16 }) } catch { drawer = null }   // "no instancing" counts as no WebGL
  try { inst = await boot(bytes) }                    // the pin, the engine's SIMD, the ABI whole (C.3)
  catch (e) { show the card of R9 ('digest'), R10 ('simd') or R7 ('export', naming e.detail);
              body.dataset.kernel = 'refused'; the telling's sentences and the record panel stay; stop }
  if drawer is null: show R11's line in place of the canvas; go on without drawing
  more = () => boot(bytes)                            // a second instance, for the reader's two branches
  body.dataset.kernel = 'ready'; state = parseState(location.search); await enter(state.s)

enter(station):
  kit = await station.scene.setup({ inst, more, state, part: state.part, pick: state.pick })
                                                      // builds the stack or the branches on the kit (C.3); seeds; kit.n = 0
  station.scene.advance(kit, state, state.n0); kit.begin()     // a link replays from the seed, no picture between:
  station.scene.advance(kit, state, state.n - state.n0)        // n0 base steps, the readers begun there, then the rest (back when negative)
  dirty = true

each animation frame (time t):
  if state.play: due = floor((t - t0) / station.pace_ms)        // pace only: how often a move is taken
                 take at most 4 moves this frame: station.scene.advance(kit, state, steps(move)); dirty = true
  if dirty:
    reads = station.scene.reads(kit, state)                     // kernel reads and host reads; no state change
    m = allocate(kit.draw, { cap: state.cap, j: state.j - state.b, eps: state.eps, paint: station.scene.paint,
                             rhoRef: station.scene.rhoRef, pxSite: boxPx / kit.L, px: state.px, also: kit.also })
    if m is a refusal: show its card; keep the last picture
    else if drawer:
      list = batches(kit.draw, PARAMS_NEUTRAL)
      gl.viewport(0, 0, W, H); gl.clearColor(0.045, 0.075, 0.105, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      drawer.draw(list, vp, { viewport: [0, 0, W, H] })         // no opts.shadow; the depth test is on unless opts.depthTest is false
    write reads and m.info into #numbers, #needle, #bars, #chips, #tierline, #placeline; push the URL; dirty = false
```

- A **move** is the station's play unit at the reader's tier: one step (`3^(j-b)` base steps) in step play, one frame (five of its steps) in frame play, one beat (fifteen: the strobe of B.2) in beat play. The page turns a move into a count of base steps, `steps(move)`, and calls `advance(kit, state, steps(move))`. At stations I and II, with the reader at the base tier, a move is one hop shown as unit moves (K3, A.4): `advance(kit, state, 1, 'half')`. The buttons "Step" and "Beat" take one step and one beat of the reader's tier whatever the unit. `n` in the URL counts whole base steps; a state in the middle of a double step is linked as the step before it.
- `station.pace_ms` is a constant of the station (600 in step play, 900 in frame and beat play). It sets how often a move is taken when the reader presses "Play"; in the telling the cue of the sentence on the screen decides the moves (C.7). It never changes `cap`, `eps` or `px`; a slow device tells the story more slowly and draws the same marks.
- `kit.draw` is the instance whose marks are drawn: the stack's instance, or the plus branch; `kit.also` is the minus branch where the scene draws the retained view (C.3a), else null.
- The camera is the water cube's (cube-port.md B9, run in its E11), held in the shared host module so both pages look at the box the same way: column-major, z up, looking at the origin, vertical field of view 42 degrees.

```js
export function viewProj(yaw, pitch, dist, aspect) {
  const cp = Math.cos(pitch), sp = Math.sin(pitch), ex = dist * cp * Math.cos(yaw), ey = dist * cp * Math.sin(yaw), ez = dist * sp;
  let fx = -ex, fy = -ey, fz = -ez; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
  let rx = fy, ry = -fx; const rl = Math.hypot(rx, ry) || 1; rx /= rl; ry /= rl;
  const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx;
  const f = 1 / Math.tan(21 * Math.PI / 180), near = 0.05, far = 50, nf = 1 / (near - far);
  const V = [rx, ux, -fx, 0, ry, uy, -fy, 0, 0, uz, -fz, 0, -(rx * ex + ry * ey), -(ux * ex + uy * ey + uz * ez), fx * ex + fy * ey + fz * ez, 1];
  const P = [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let t = 0; t < 4; t++) s += P[t * 4 + r] * V[c * 4 + t]; o[c * 4 + r] = s; }
  return o;
}
export const fit = (aspect) => 1.12 * 0.8660254 / Math.sin(Math.atan(Math.tan(21 * Math.PI / 180) * Math.min(1, aspect)));
```

  `vp = viewProj(yaw, pitch, fit(aspect), aspect)`; start at yaw `0.6`, pitch `0.42`; one finger changes yaw and pitch, the pitch held within 1.4 rad of level. The distance does not change with the tier. Run under Node for this page's canvas shapes (`wm13_camera.mjs`): `fit` is `2.7066` at 390 by 390, 320 by 320, 900 by 700 and 1200 by 720, and `5.5536` at 390 by 844; over every yaw and every pitch within 1.4 rad the box's eight corners stay inside the picture (largest clip coordinate `0.8796`). (The camera first written for this design, 35 degrees at distance 2.2, cut the corners off: that view needs the eye at `2.880` or farther.)
- `boxPx = H / (2 * dist * tan(21 degrees))`, the unit box's width in device pixels at the box's centre, computed at every resize: `187.7` on a canvas 390 high and `154.0` on one 320 high at a pixel ratio of 1, so a tier-0 site of side 18 is 10.4 and 8.6 pixels there, above the default `px` of 6.
- A change of `j`, `p`, `cap`, `eps` or `px` sets `dirty` and makes no kernel call that writes the field. A change of `keep`, `order` or the cadence calls `enter` again: a new run from the seed.
- A tier move inside the window fades: the old picture's batches are copied out (each batch's `bytes.slice()`), and for 240 ms both lists are drawn, each batch with a copy of `PARAMS_NEUTRAL` whose `[PARAM.FADE]` is `1 - a` for the old picture and `a` for the new. Under `prefers-reduced-motion` it is a cut. A re-seat draws nothing new: the labels change and the picture stays (B.1).

### C.6 What is a mark and what is a read

**Marks** (the canvas): only records in the family's mark buffer, written by the kernel's `rd_marks` or by the family's `rs_put52` (the kit's `allocate` and the box's twelve lines, C.3): spheres for sites and blocks, twelve lines for the box. Each sphere stands for a site of the walk or a block of the view the kernel took. Nothing else is ever handed to `createDrawer`.

**Reads** (HTML, driven by kernel reads and the host reads of C.3):

| element | what it shows | from |
|---|---|---|
| `#needle` | a disc with a needle from its centre: angle `atan2(im, re)`, length `sqrt(re^2 + im^2)` of the record; three ticks at thirds of a quarter turn; a faint needle for each reader already let go | `branches.record()` |
| `#bars` | three thin bars and one wide bar, 0 to 1, with ticks at thirds | the shares of station IV part two |
| `#chips` | coloured chips: the eight corners (station VI), the thirty-six wells in ten groups and one grey chip (station VII), the gap chip, the dropped chip | `echo`, `stack.gap`, `kept` |
| `#grid` | thirty-two words of five bits, the sixteen of even parity lit; labelled "counted from the definition, not run" | Definition 1.12 |
| `#ring` | fifteen dots in three groups of five, coloured by direction, the double steps long; the handle at the reader's place; inside it a smaller ring for the tier below | `inst.table()`, `stack.place(j)` |
| `#rail` | the long rail of tiers 0 to 127 with the window lit and the paper's landmarks ticked | `scale(j)`, B.1 |
| `#ladders` | a folded panel under the rail: four captions and the two tables of B.1a, in HTML; nothing drawn | `LADDER2` in `stations.mjs`, B.1a |
| `#numbers` | pairs of name and value: steps taken, the norm, kept, dropped, rest, the gap, the rent, the record | `info`, reads |

In the telling mode `#numbers` is folded and the picture and the sentence stand alone; the numbers are one tap away.

**The status of every shown thing** is on the screen, in the corner of the stage, from the station table: "simulated live, on the kernel" for a scene; "read from the kernel" beside chips and the needle; "proved, drawn from the definition" beside the word grid; "from the paper" beside a number under R8. These are the declaration's `status`, `step.kind` and `draw.label` (C.11).

### C.7 Controls, with their words

| control | words | does |
|---|---|---|
| `#mode` | "Tell it" / "Let me look" | the telling plays the station's sentences and their cues (below); looking leaves every control with the reader. Touching the rail or the ring during the telling switches to looking at the same state. A sentence stays `max(6, 3 + 0.25 * words)` seconds, the ladder's rule; under `prefers-reduced-motion` a tap brings the next. |
| `#stations` | ten dots, I to X, each with its title as its label | `enter` |
| `#rail`, buttons | "A wider reader" / "A finer reader" | `j + 1` / `j - 1`; past either end of the window a re-seat (R3, B.1); below 0, R1; above 127, R2. Two fingers, or the wheel: each factor of three in the gesture is one tier; the camera does not zoom between tiers. |
| `#tierline` | "Tier {j}: your cell is {cells} cells wide." and under it "{metres} m. One of your frames is {seconds} s." and, when the screen decides, "Asked: tier {a}. Resolved on this screen: tier {j}." or, when the count of blocks decides, "Asked: tier {a}. Your budget of {cap} blocks holds tier {j}." | |
| `#ring` | a tap on a dot; label "Place {p} of the beat" | sets `p`; the page replays to the nearest state at that place |
| `#keep` | "Kept across the beat" / "A fresh reader each frame" / "A fresh reader each step" | `keep`; a new run |
| `#order` | "Travel, then read" / "Read, then travel" | `order`; a new run |
| `#cadence` (station VIII) | "A read with every step" / "One read a frame" | the read's angle and placement; a new run |
| `#ownreader` | "This is the walk's own reader. Changing it runs a different walk." | fixed line under keep, order and cadence |
| `#pick` | station IV: "The reader's record" / "The group of three". Station V: "Backward, through the mirror". Station VI: "The frame's sign at its corners" / "A step of three cells". Station X: "The still corner" / "The whole bit" / "What three hold together". | `part` (at station V, `pick`); a new run from the seed |
| `#chips` | a tap on a corner's chip (station VI) or a well's chip (station VII); labels "Corner {b1}{b2}{b3}" and "Well {k} of thirty-six", and for the grey chip "Not a well" | `pick`; a new run from that seed |
| `#play` | "Step", "Beat", "Play" / "Pause", "Back", "Again" | one move; one beat of the reader's tier; run; one move backward (`back`); the seed again |
| `#begin` | "Begin here" | the wider readers begin at the place shown: `kit.begin()` (`rd_sync`), `n0 = n`; the place line reads "The wider readers start watching now, at place {p}."; one line of the ledger |
| `#budget` | "Blocks at most", "Split a block that drops more than", "Smallest block, in pixels" | `cap`, `eps`, `px`; a redraw, no kernel write |
| `#ledger` | each line: "Step {n}: tier {a} to tier {b}. Kept {kept}, not shown {dropped}." or "Step {n}: re-seated at tier {b}." or "Step {n}: a reader let go; its record {re}." or "Step {n}: the readers begin at place {p}." | appended by the page at every tier move, re-seat, let-go and begin |

**The telling's cues.** Every story sentence has one cue, a string in `stations.mjs`; the telling takes the cue when the sentence appears. A comma joins two cues, taken in order. Under `prefers-reduced-motion` a cue's steps are taken at once and the end state is shown. Entering a station, in the telling or by a tap on its dot, sets `part`, `pick`, `keep`, `order`, `cad`, `p`, `b` and `j` to the station's defaults and `n` to 0; a link's own values stand for the station it names.

| cue | does |
|---|---|
| `seed` | the scene's run from its seed, `n = 0` |
| `hold` | nothing changes |
| `move k` | `k` moves (C.5), spread over the sentence's time |
| `to n` | base steps until `n` have been taken since the seed, spread over the sentence's time, a picture after each step of the reader's tier (after each unit move at stations I and II, K3) |
| `tier +1` | the reader's tier one wider, with the fade |
| `ask finer`, `ask wider` | the rail's button pressed at the rail's end: the card of R1 or R2 stands for the sentence's time and is then put away |
| `keep frame`, `cad frame` | the walk's reader changed: a new run from the seed |
| `part k`, `pick k` | the scene's part or pick `k`: a new run from that seed |
| `run 1`, `run 2`, `run 3` | station V: the order control and the pick set for that run, then five steps |
| `corners`, `wells` | the echo read at each of the eight corners (one frame each) or each of the thirty-six wells (one beat each), one after another over the sentence's time, each chip lit as its echo is read; the pick is put back after |
| `grid all`, `grid bits`, `grid sixteen` | the word grid's three states: thirty-two words plain; the first three bits and the last two outlined apart; the sixteen of even parity lit |
| `panel x` | the record panel opened at statement `x` (`panel X`: station X's one line) |
| `card R6` | the refusal's card shown; it stays through the cues `hold` and `panel` and is put away at the next other cue |
| `landmark x` | the rail scrolled to the landmark `x` of B.1, its tick lit |
| `rail 127` | the rail's handle run to tier 127 over the sentence's time, the box re-seated as it goes: the labels count up, the card of R3 is shown at the first re-seat only, and one line of the ledger is written for the run |
| `stop` | the play ends and the mode turns to "Let me look" |

| station | cues, by sentence |
|---|---|
| I | 1 `seed` · 2 `ask finer` · 3 `to 1` · 4 `to 2` · 5 `to 3` (the double step along z, as two unit moves, K3) · 6 `to 5` · 7 `hold` |
| II | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `seed` · 6 `to 5` (in unit moves, K3) · 7 `panel 3.1` |
| III | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `tier +1` |
| IV | 1 `seed` · 2 `move 1` · 3 `move 1` · 4 `to 5` · 5 `to 15` · 6 `seed, to 5` · 7 `to 15` · 8 `keep frame, to 15` · 9 `part 2, to 5` · 10 `to 15` · 11 `hold` · 12 `panel 3.2` |
| V | 1 `run 1` · 2 `run 3` · 3 `run 2` · 4 `hold` · 5 `panel 3.3` · 6 `hold` · 7 `hold` |
| VI | 1 `grid all` · 2 `grid bits` · 3 `grid sixteen` · 4 `hold` · 5 `corners` · 6 `panel 2.14` · 7 `panel 3.4` · 8 `panel 4.10` · 9 `part 2, to 15` · 10 `panel 3.6` |
| VII | 1 `pick 13` · 2 `to 10` · 3 `wells` · 4 `hold` · 5 `panel C.3` · 6 `panel 2.15` · 7 `panel 2.33` |
| VIII | 1 `seed, move 1` · 2 `to 15` · 3 `cad frame, to 15` · 4 `card R6, panel 2.29` · 5 `panel C.6` · 6 `hold` · 7 `panel 2.30` · 8 `hold` · 9 `hold` · 10 `hold` · 11 `hold` · 12 `seed` |
| IX | 1 `landmark the cell that holds one unit of information` · 2 `hold` · 3 `landmark the cell, panel 5.23` · 4 `hold` · 5 `rail 127` · 6 `landmark the sky's edge, panel 5.24` · 7 `ask wider, panel 5.9` |
| X | 1 `seed` · 2 `move 1` · 3 `move 1` · 4 `move 1` · 5 `panel X` · 6 `move 1` · 7 `move 1` · 8 `part 2, to 15` · 9 `part 1, move 3` · 10 `part 3` · 11 `stop` |

At station II's sixth sentence the six places are six unit moves (K3). At station VI's ninth sentence the frame's steps are driven steps of three (K4), with the readers begun at each frame's start. At station VIII the card of R6 stands from the fourth sentence to the eleventh (B.3 VIII).

### C.8 The state in the URL

`?s=4&part=1&pick=0&b=0&j=1&p=5&keep=beat&order=tr&cad=step&cap=2036&eps=1e-4&px=6&n0=0&n=30&play=0&tell=0&dpr=2`

| key | values | default |
|---|---|---|
| `s` | `1` to `10` | `1` |
| `part` | `1` to the station's count of parts (C.3a) | `1` |
| `pick` | `0` to the station's count of picks less one (C.3a) | the station's (`1` at stations VI and VII, `0` elsewhere) |
| `b` | base tier, `0` to `127 - T` (`125` on side 18) | `0` |
| `j` | reader's tier, `b` to `b + T` | `b` |
| `p` | place, `0` to `14` | the station's (below) |
| `keep` | `beat`, `frame`, `step` | `beat` |
| `order` | `tr`, `rt` | `tr` |
| `cad` | `step`, `frame` | `step` |
| `cap` | `1` to `2036`: the family's buffer of 2,048 records (section 6, rule 1) less the box's twelve lines | `2036` |
| `eps` | a number `>= 0` | `1e-4` |
| `px` | a number `>= 1` | `6` |
| `n` | steps of the base walk since the seed, `0` to `4500` (a link replays from the seed; at the digest's 3.1 ms a beat on side 18 that is under a second) | `0` |
| `n0` | the step at which the readers began (`rd_sync`), `0` to `4500`; a link replays from the seed to `n0`, begins the readers, then steps to `n` | `0` |
| `play` | `0`, `1` | `1` in the telling, `0` when looking |
| `tell` | `0`, `1` | `1` |
| `dpr` | `1` to `3` | the device's, capped at 2 |

`formatState(parseState(q))` is a fixed point; the gate checks it. A `j` below `0` or above `127` gives R1 or R2 and the tier stays at that end of the rail. A `j` inside the rail and outside `b` to `b + T` re-seats with R3's card: `b` becomes `j - T` when `j` is above the window and `j` when it is below. Any other key outside its range takes its default. The page writes the URL with `history.replaceState` at every change.

Station defaults (a stack is one instance holding its tiers; the branches are two instances; C.3):

| station | instances | side | window | seed | walk's reader | place | play |
|---|---|---|---|---|---|---|---|
| I | stack | 18 | 3 tiers | one site at (8,8,8) | none | 0 | step (unit moves, K3) |
| II | stack | 18 | 3 | one site at (8,8,8) | none | 5 | step |
| III | stack | 18 | 3 | one site at (8,8,8) | none | 0 | step |
| IV | branches, then one | 6, then 12 | 2 | uniform along colour's axis; three waves | `pi/60` every step | 5 | step |
| V | branches | 18 | 3 (view only) | one site at (8,8,8) | `pi/60` every step | 5 | one frame |
| VI | one; a stack of two tiers | 12; 18 | 2; 2 | corner mode; one site at (9,9,9), driven (K4) | none | 5 | frame |
| VII | one | 24 | 2 | a well's wave, with its twist | none | 0 | beat |
| VIII | branches | 18 | 3 (view only) | one site at (8,8,8) | `pi/60` every step, kept | 0 | step |
| IX | stack | 18 | 3 | one site at (8,8,8) | none | 0 | beat |
| X | one; branches | 12; 6 | 2 | corner `(pi,pi,pi)`; uniform along colour's axis | `pi/60` every step, kept | 0 | frame |

### C.9 The gate `docs/reader/smoke.mjs`

Run as `node ../docs/reader/smoke.mjs` from `engine/`, with no argument, no network and no file written. It prints one line a check (`ok G-W3 ...` or `FAIL G-W3 ...`) and exits non-zero on any failure. For every check it also runs a planted fault and fails if the plant is not convicted; the plants are options of the check functions inside the gate, so nothing in the repository is edited to plant them.

**Against the paper's own text** (`papers/one_walk/one_walk.tex`, read as text):

| check | what it does | plant it must convict |
|---|---|---|
| G-W15a titles | the ten titles of `stations.mjs` equal the ten `\subsection*{I. ...}` to `\subsection*{X. ...}` of the afterword | a title with one word changed |
| G-W15b sentences | every story sentence: at most fifteen words; no digit; none of `may`, `might`, `could`, `perhaps`, `possibly`; its words (lower case, `[a-z]+(?:'[a-z]+)?`) are a subsequence of the words of its movement's text. Run on this design's 85 sentences: 0 faults (`wm11_story.mjs`). | a sentence with one word added |
| G-W15c the map | the line beginning "I, Definitions 1.1 to 1.5" is parsed (split at `;`; a Roman numeral; statement kinds and numbers, `1.1 to 1.5` expanded) and each station's `refs` equal that set, apart from entries marked `beyondMap` | a station with one statement dropped |
| G-W15d marks | for every statement a station shows, the heading `\begin{<kind>}[<number> (<title>)] \mk<mark>{}` exists and the page's title and mark equal it | a ✓ shown on Conjecture 2.33 |
| G-W15e rows | for every identification and prediction shown, the page's "The test that would confirm it", "Killed by", "Number", "Freedom", "Measured" rows have the same letter-words as the paper's rows (TeX commands `\[a-zA-Z]+` removed first) | a Killed by row with one word changed |
| G-W15f numbers | every number in a string the page shows (the members `story`, `lines`, `numbers[].text`, `numbers[].regime`, `refs[].rows` and `status` of `stations.mjs`, the text nodes of `index.html`, the refusal texts of `reader.mjs`; cues, sides, modes and paces are not shown and are not read) (the end pages' rule, `docs/ladder/end_smoke.mjs`: `/(?<![A-Za-z_\d])\d[\d,]*(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_])/g`, commas removed) occurs in one of: the paper, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`, `lean/CIRISHolon/BeatNodes.lean`, `engine/kernel/SPEC_READER.md`, the kernel tier's results file, `conformance/unify/reader_explore/tier-reader/REPORT.md`, and the files B.1a quotes. A tier the kit computes at run time from a record's number (`tierOfLength`, `tierOfTime`) is shown beside that number and is not looked up. Statement numbers and station numbers are exempt by class. | a digit changed in the price |
| G-W1 the beat's list | `rd_hopcode(0..14)` equals the fifteen pairs after "the beat's fifteen steps are" (direction minus one, size) | the table shifted by one place |
| G-W13 the wells | `orbitCodes` and `orbitSign` are parsed from `lean/CIRISHolon/BeatNodes.lean`; the counts are 36, `+1` at 14, `-1` at 22, as Theorem 2.13's text says; the kernel's echo after one beat at each (side 24, with the twist of B.3 VII) equals the orbit's sign within `1e-12` | the twist left out for the eight at `theta` |

**Against the kernel** (the served `kernel_reader_simd.wasm`, booted by the kit). Every check calls the frozen contract's exports through the kit (C.3). The column "expected" holds records: the first version's runs on the lead's earlier prototype, and the frozen contract's gates on the prototype it pins. Where a bar is a gate's, the row names the gate. The page's checks are not run (F.2).

| check | what it does | expected | plant it must convict |
|---|---|---|---|
| G-W0 the kernel | size and sha256 of the served `docs/holon-draw/kernel_reader_simd.wasm` equal `KERNEL` (when the tier ships, also those of `engine/kernel/kernel_reader_simd.wasm`); `missingExport` is null: every ABI name is an exported function with its parameter count; 0 imports; 59 exports, in section 7's order; header word 4 after `rd_init(L, tiersFor(L), 0, 1, 0, -1/3, 0)` equals `tiersFor(L)` at sides 6, 12, 18, 24 and 54 | 21 ABI names; 59 exports (G-RD0); `2, 2, 3, 2, 4` | the pin with one hex digit changed: the boot refuses with 'digest' |
| G-W2 steps make the beat | fifteen `rd_hop(1)` against `fd_beat(1)` | 0 differing bytes | fourteen steps |
| G-W3 the front | one site lit at a corner, side 18: `front().site` after each of 15 steps is the list of B.3 II; `rho = 2^-n` within `1e-12` of itself (printed to seven digits this session); the norm within `1e-14` of 1; the reach 2, 4, 6 after each frame | as listed | the seed at a body centre |
| G-W4 unit moves | `unitMoves` over the first frame from one site at `(8, 8, 8)`, side 18: the six places have `odd = 1, 2, 3, 2, 1, 0`; from one field, two `rd_shift(0, a, 1, 0)` against one `rd_shift(0, a, 2, 0)`: 0 differing bytes along z with no twist, and within `6 u max|psi|` along x and y (a hop on axes 0 and 1 rounds `2 u`, section 8's count, and three hops are compared); after `unitMoves` the field's bytes equal those of `tick(1)` alone | `1.11e-16` at `max = 0.5` on the lead's earlier prototype (`wm9_last.mjs`) | the second unit move taken backward |
| G-W5 the view | through `kept(j)`: uniform `1`; one site of amplitude 1 at `(9, 9, 9)`, `1/27` at tier 1 and `1/729` at tier 2, each within `2 u` (G-RD6(c)); a wave equal to `prod ((1 + 2 cos kappa_a)/3)^2` within `(13 V + 124) u`, `8.431e-12` at `V = 5832` (G-RD6(b)); `D_c` read at `144 + 8 c` is `W_c - sq(a_c)` on bits, unclamped (G-RD6(a)); `kept + dropped + rest = whole` of `allocate` within `1e-12 * whole` | `1.000000`, `0.037037`, `0.001372`, `0.021948`, `0.111111`, `0.829345` | `W_c` read at offset `144` in place of `96` |
| G-W6 the clock and the gap | Part one, the begin-phase law: G-RD5's 225 cases through the kit, with G-RD5's fixtures (`stack(inst, 18, 18 kappa, 2)`, `tick(p)` on the zero field, the plane wave written, `begin()`, `tick(15)`, `gap(1)`): `d / r^3` at begin place 0 and `d / r^2` at places 1 to 14, at `r = 0.0125`, equal G-RD5's pins to four decimals; the order in `r` on `(0.36, 0.48, 0.8)` (log2 of `d(2r) / d(r)` at `r = 0.0125` and `0.00625`) rounds to 3 at places 0, 5 and 10, and to 2 at places 1, 2 and 7. Looked at inside a frame: begun at 0, after `tick(1)` the gap is above `0.3 r`. Part two, the driven frame: station VI part two's run (side 18, two tiers, one site at `(9, 9, 9)`), `begin()` at each frame's start and the frame's five `drive` steps; `gap(1)` at each frame's end within G-RD4's `(95 kappa + 41) u`, `5.9356e-14` for this seed | G-RD5's pins (A.2); `0.36 r` at step 1 (`wm3_tiers.mjs`); G-RD4's largest `4.417e-16` | the kit begins the readers one hop late (order 2 at place 0) |
| G-W7 the walk does not depend on the reader | a hash of the walk as G-RD9 takes it (header bytes 0 to 15, 20 to 31 and 64 to 255, and both buffers of every tier) after 45 steps, with `rd_view`, `rd_defect(j)`, `allocate` and `tierPicture` called after every step at `j` in 0, 1, 2, `cap` in 1, 64, 2036, `eps` in -1, 0, `1e-4`, 1, against the same run with no such call | equal | a draw that writes one byte of tier 0's field |
| G-W8 marks are well formed | `refusal()` of `kernel.js` is null; every record's kind is 7 or 2; `info.count <= cap`; `flags` is 2 on every block above `info.tier` (on all of them when `info.count > 512`) and 0 otherwise; `detail` is the block's tier; the blocks come from tier `T` down in raster order, then the twelve lines in the water cube's order (C.3); `info.records` equals the count `rs_marks_end()` returned; `batches()` returns every record once, in order, split where the kind, the coarse bit or the variant changes | on the prototype, with records written by the script: `7x7:coarse 7x27 2x12 7x7:coarse:v30` (`wm12_join.mjs` part H) | a flags byte of 4 in record 0 (`refusal()` names it, part E); `cap + 1` blocks |
| G-W17 the budget raises the tier | one site lit at `(8, 8, 8)`, side 18, `eps = -1`. With `cap = 216`: `info.tier` is 0 with 14 blocks at step 5, and 1 with 124 blocks at step 15, where 324 sites are lit. With `cap = 2036`: tier 0 through step 45 (729 lit at most). With `cap = 1` at step 15: tier 2, `count` 1, `cut` 7, and `kept + dropped + rest = whole`. Side 24, a well's wave, `cap = 2036`: tier 1 with 512 blocks. | the lit counts are those of `wm12_join.mjs` part B | a writer that cuts at the asked tier (216 blocks of tier 0 at step 15) |
| G-W9 the reader's record | uniform pattern along colour's axis, side 6: kept `cos(p pi / 30)` at every place within `1e-12` (`0.866025`, `0.5`, `0` at 5, 10, 15); fresh each frame `cos^m(pi/6)`; fresh each step `cos^p(pi/30)`; spin up, fresh each frame: R4 at step 5 with defect `1/6`. One site lit, side 24, kept, `pi/60`: `0.885684 + 0.045337 i` after the beat, to six digits (the tier's gate G-RD13(d) reads the same number on side 28 against the read-walk explorer's program, within `5e-7`) | as listed | the angle doubled |
| G-W10 the mirror | one frame, random states on both branches: run 3 against run 2 (B.3 V) under `1e-13`, with and without a twist; the mirror is K2's byte rule at `rd_field_ptr(0)` and `fd_set_twist` negated, in the kit | `1.3e-16`, `1.4e-16` | no exchange of the branches (`0.5176`); the twist not negated (`1.11`) |
| G-W11 thirds | the group's share `1/3`, `2/3`, `1` at steps 5, 10, 15 within `1e-12` on `(1,2,5)` side 12, `(2,3,7)` side 18, `(5,3,11)` side 24, `(1,0,0)` side 12; every lone share more than `0.05` from `1/3` at step 5; on `(1,0,0)` the group at step 3 is `0.247112` | as listed | the same mode in all three slots |
| G-W12 the corners | echo after one frame at the eight corners equals `(-1)^(b1+b2+b3)` within `1e-12` | | a mode that is not a corner (`|echo| = 0.7627` on `(1,2,5)`) |
| G-W14 refusals | each of R1 to R7 and R9 to R12 fires on its trigger with its code and its text, and changes no kernel byte (R7: one ABI name taken out of the exports passed to `missingExport`; R9: one byte of the kernel flipped in memory before `boot`; R10: `simdOk` false; R11: no drawer; R12: a flags byte of 4 written into record 0) | | the refusals switched off: the gate must then fail (the fence, inverted) |
| G-W16 the page | every id the scripts ask for is in the markup; the viewport line is the one of C.4; no `src`, `href` or `fetch` to another origin; `formatState(parseState(q)) = q` on twelve sample states; every station has one cue for each story sentence, and every cue is in the table of C.7; no `toFixed`, `toPrecision` or `toExponential` on a value that is not a kernel read or the unit scale | | an id removed from the markup |
| G-W18 the second ladder | every row of `LADDER2` in `stations.mjs`: its file under `standard/registry/` exists, and its standing (line 7) and its link below (`id` and `relation`) equal the file's; every count of water's place quotes its file at its line, word for word; the panel's two tables are those rows in order | as B.1a | `tiers.molecule` given the standing `tier` |

The gate renders nothing: WebGL is not under Node. A browser run of the page is a step of the build, done by hand and shown to the lead (F.3 O7).

**The page's checks beside the tier's gates.** Several of the page's checks read what a gate of the frozen contract reads, through the kit's calls: G-W2 and G-RD2 (fifteen hops are one beat), G-W5 and G-RD6 (the view and its ledger), G-W6 and G-RD5 with G-RD4 (the gap's law and the driven frame), G-W7 and G-RD9 (a view, a price and a draw move nothing), G-W8 and G-RD8 (the marks and a host's records), G-W9 and G-RD13(d) (the reader's record); the kit's clock check is G-RD10's clock. The tier's gates stand on the reference, `engine/kernel/reader_ref.mjs`, and do not import the kit; the page's checks stand on the kit and do not replace them.

### C.10 The registration text for `engine/ci-gates.sh`

Placed after the block of the end pages (`engine/ci-gates.sh:1086-1093` at this reading) and before the loop over the archive. The message has no double quote and no dollar sign, so a declaration can cite it as a gate.

```sh
# The reader page (docs/reader/): the world model on One walk and the holon contract. Every scene is a
# run of the reader kernel tier. The gate replays the ten stations under Node; it reads
# papers/one_walk/one_walk.tex for every sentence, statement, mark, number and Killed by line the page
# shows, and lean/CIRISHolon/BeatNodes.lean for the thirty-six wells.
#   DEMONSTRATED FAILING CASES: each check carries a planted fault that it convicts in the same run
#   (a word added to a sentence; a mark changed; the beat's table shifted; the readers begun a hop late;
#   a draw that writes the field; the mirror without the exchange of branches; the refusals switched off).
if command -v node >/dev/null 2>&1; then
  node ../docs/reader/smoke.mjs >/dev/null 2>&1 \
    && ok "reader page runs (ten stations on the kernel, the paper's words and marks, refusals fired, plants convicted)" \
    || { node ../docs/reader/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "reader page runs (ten stations on the kernel, the paper's words and marks, refusals fired, plants convicted)"; }
else
  no "reader page gate needs node, which is not on PATH (NOT skipped)"
fi
```

### C.11 Declarations

**Needed, and written in the same batch as the page, after the kernel tier's gates are green.** Requirement 1 asks that every shown thing be a declared holon with its status on the screen, so the page is not published without them. They are not written earlier because two of their members point at things that do not exist until the tier ships: `step.engine` (a file of the repository) and the certificate's `evidence` (a gate's message or a digested results file).

Six statements, in the existing vocabulary of `ciris/hsl/0`, with no new kind, no new family and no `draw.rung` (so `holonc.py --ladder` does not ask the Rust ladder for them):

| file | statement | standing | what it declares |
|---|---|---|---|
| `walk.kept_beat.cut.json` | cut, `grouping` | | the fifteen places of the beat as one group: one reader kept across the beat |
| `walk.fresh_frame.cut.json` | cut, `grouping` | | three groups of five: a fresh reader each frame |
| `walk.fresh_step.cut.json` | cut, `grouping` | | fifteen groups of one: a fresh reader each step |
| `walk.field.json` | thing | `rung` | the walk on a box. One read of two readers in sequence at place 15 of the beat under the cut: the walk's own reader (kind `law`, stated by Definition 1.11, `acts: shown`) and then the page (kind `renderer`, budget 6 `px`), `order.step: after_step`, joint not measured. |
| `walk.view.json` | thing | `function` | the walk at the reader's tier; `below: walk.field`, relation `function`. None of the ladder's 24 joins is a `function` (`/tmp/claude-0/s/139123152730/scratchpad/digests/ladder-world-model.md`); here the fade between tiers is honest because of it. |
| `walk.tier.json` | thing | `rung` | the walk with a cell three times as wide; `below: walk.view`, relation `function`; a reader of kind `law` with a budget of `0.0001` relative and a `closure` certificate for it, basis `realised`, with its regime. |

Checked this session: the six drafts of section G were put beside a copy of the 76 statements of `standard/registry/` in a scratch directory and compiled with `HOLONC_REGISTRY_DIR` pointing there (`python3 -B ../standard/tools/holonc.py`, from `engine/`, nothing written): "registry: 82 declarations; 67 hold, 15 pending, 0 fail". Two members are stand-ins in that check and are replaced when the tier ships: `step.engine` (stand-in `engine/kernel/kernel_relational_simd.wasm`; final `engine/kernel/kernel_reader_simd.wasm`) and the certificate's evidence (stand-in an existing gate's message; final the message of C.10). The cuts' definition is pinned by digest; the drafts pin the paper, and the build pins `conformance/reader/READER_CUTS.md` instead (three short paragraphs that quote Definitions 1.10 and 1.11), so an edit of the paper does not unpin the cuts.

What the checker taught, which the builder should keep: a `tier` standing owes a price with its standard error and nulls, a `carried_by`, and a statement of its window (`price_missing`, `tier_uncarried`, `tier_window_unstated`); the walk's wider tier is declared a `rung` with a closure certificate until that price is measured (run owed, F.3 O8). Two readers placed in one group of a cut are refused unless one read holds both (`readers_not_read_together`). A `dependent` reader owes a pin; a `law` reader owes the file where it is stated.

In the same batch: `python3 ../standard/tools/holonc.py --write` (the table `standard/HOLONS.md` and `standard/rows/claims.json` change with the count), then `--check --vectors`, then `node ../docs/ladder/end_smoke.mjs`, the last of the four commands the repository's instructions list before a merge.

Freezing the standard, a new family or a new kind are the research lead's alone; this design asks for none. The id prefix `walk.` is new in the register and is the lead's to accept or rename.

---

## D. One host module, one kernel tier, two pages; and what the ladder keeps

### D.1 One reader kit for this page and the water cube

**Yes: the two pages share one reader kit,** `docs/holon-draw/reader.mjs` (C.3), over one served kernel, `docs/holon-draw/kernel_reader_simd.wasm`, under one pin. The frozen contract names both as the pages that draw from the tier: "Two pages draw from marks this tier writes: the water cube (`docs/water-cube/`) and the reader page (`docs/reader/`)" (`engine/kernel/SPEC_READER.md:5`). The water cube's host, `docs/water-cube/cube.mjs`, already holds half of the kit.

**Why one, and why now.** The cube's host was written to the contract. It holds the pin, the adapter table, the boot with its three refusals, the header's offsets, the count-only fit of a budget and the box's twelve lines (`cube.mjs:28-82, 176-221, 339-399`). Two copies of that half hold two pins, and the two differ today: `cube.mjs` pins `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`, which G-RD0 names as the draft's bytes before the review's N2, and the served file is the prototype's, `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`. Read from the code, and run by neither this delta nor this design: at the served file the cube's boot refuses with 'digest' (`cube.mjs:204-206`), and its gate's W-01 is RED (`docs/water-cube/smoke.mjs:115-127`). One kit holds one pin, moved in one step when the tier ships.

**How.** The cube's owner moves the shared half into `docs/holon-draw/reader.mjs` (C.3, "What moved, and what stays"). This page adds six names to its ABI (`rd_view_ptr`, `rd_shift`, `rd_sync`, `rd_read`, `rs_marks_begin`, `fd_set_twist`), and the stack, the branches, the seeds, the host reads and `allocate`. `cube.mjs` imports `KERNEL`, `KERNEL_URL`, `ABI`, `HEADER`, `RECORD`, `MAX_MARKS`, `BOX_LINES`, `BOX_RGBA`, `BOX_WIDTH`, `CELL_M`, `FRAME_S`, `SIMD_PROBE`, `sha256hex`, `Refusal`, `missingExport`, `tiersFor`, `boot` and `tierPicture`, and keeps the rest. The cube's file is another workflow's; this design changes no byte of it.

| shared, in the kit | this page's own | the water cube's own |
|---|---|---|
| the pin and `KERNEL_URL`; `ABI` with its parameter counts; `HEADER`; the record's 52 bytes and the buffer's 2,048 records; `boot` and its refusals 'digest', 'simd' and 'export'; `tiersFor`; the cell and the frame; the box's twelve lines; `tierPicture`, the picture of one tier by the kernel's `rd_marks`; the camera | the stack (`rd_sync`, `rd_hop`, `rd_defect`, `rd_shift`); the branches (`rd_read`, the mirror's byte rule, the let-go); the seeds; the host reads; `allocate`, the picture of several tiers through `rs_put52`; the stations, `parseState` and `formatState` | its scenes (`stripes`, `packet`, `site`), the push (`rd_kick`), the swing (`rd_mode`), its proof runs and HUD reads, `CALC`, and its water rows: the bond, `0.957` Å, and the sound, `1,497` m/s, both labelled context |

**What stays apart.** The cube's `rd_kick` and `rd_mode`, its water rows and its owed lines are its own; this page has no water, no atom and no viscosity on it, and the frozen contract states no water ("No export names an atom or a molecule", section 10). This page's wider readers, the reader's two branches and the begin place are its own; the cube runs the walk with no read and calls no `rd_sync`. Neither links the other as part of its content. A foot link is the lead's choice.

**What the frozen contract settled of the first version's eighteen rows.** The mark writer (rows 1 to 7, 10 and 13) is `rd_marks(cap, j, what, scale)`: one tier, heaviest first, in the manner of the cube's design, the radius `sqrt(w) * scale`, the tag a site's index plus one, the coarse flag on every mark past 512, the colour by the heaviest copy, and a dropped share drawn in its own colour (section 6). The mixed-tier allocator, its phase hue, its grey mix and its record of twelve numbers are the host's `allocate` (C.3) until an amendment brings `rd_scene`. The buffer (rows 8 and 9): there is no `rd_marks_cap` and no `rd_tiers`; the cap is 2,048 (rule 1) and the count of tiers is header word 4. The box (row 11): the cube's width and colour, written by the host through `rs_put52` (rule 9; G-RD8(e)). Batches (row 12): the kit's `batches` splits on the coarse bit and serves this page; the cube keeps `k.tile`. The served kernel, the host module and the checks (rows 14 to 16): one copy under `docs/holon-draw/`, one kit, and four checks that read one text, `docs/holon-draw/checks/reader_checks.mjs`: the pin and the ABI (`W-01`, `W-02`; G-W0), fifteen hops are one beat (`W-06`; G-W2), a read moves nothing (`W-09`; G-W7), the records are well formed (`W-04`; G-W8). The viewport (row 17): zoom allowed (C.4). A missing export (row 18): the boot refuses with 'export', which is R7 on this page and RED in both gates.

**Where the module lives.** One copy under `docs/holon-draw/`, because the pages are served from `docs/` and a page cannot import from `engine/`. `docs/holon-draw/` holds copies of three files of `engine/crates/holon-draw/web/`. `kernel.js` and `text.js` are the crate's, byte for byte. `draw.js` is the crate's as it stood at `f206a4f`, vendored by `da5bfc35` ("byte copies @ f206a4f"), and the crate's file has changed since in eight commits, the latest `f308fb0c` (`git log --no-merges f206a4f..HEAD -- engine/crates/holon-draw/web/draw.js`); the copy has not. No gate checks the copies (`engine/ci-gates.sh` names neither directory). The pages draw with the copy in `docs/holon-draw/`. The kit belongs to the pages and not to the drawing crate, so it has no twin under the crate. The tier's own gates compare the kernel with its reference, `engine/kernel/reader_ref.mjs`, and do not read the kit (`SPEC_READER.md:5`, section 8). The water of S5a is the scaffold kernel's, a fragment `src/99_water5.wat` by its contract (`engine/kernel/SPEC_S5.md:3-4`), and not the reader tier's; neither page loads it.

### D.2 What the ladder page keeps that this model does not use

| the ladder keeps | this model |
|---|---|
| the Rust engine `holon_draw_ladder.wasm`, its `hl_*` exports and its scenes in Rust | no Rust in the browser; the kernel is the only engine |
| `docs/ladder/tier.js`: the relay of the Rust ladder's calls to kernels in eight slots, with digests | no relay: the page calls the kernel through `reader.mjs` |
| the zoom axis `z = log10` of metres, 24 rungs, 24 joins, each rung's `draw.span_z` and `draw.rung`, checked by `holonc.py --ladder` against `rungs_dump` | the zoom axis is the tier `j`, a count of 27-to-1 maps; metres are a second line of labels; no `draw.rung` |
| rungs above and beside the walk: atoms, water, the drop, the sea, Earth and Moon, the solar system, the galaxy, the cosmic web; catalogue, measured, wager and illustration rungs | none of them is drawn: only what One walk states. The register's rows of matter, the six tiers and the hydrogen-bond sector, are listed beside the rail in a folded panel, each with its standing and its link below (B.1a) |
| the story on rails with its hold times and the Dale-Chall gate; "a touch never pauses the story" | the telling is the paper's own sentences, cut; a touch on the rail or the ring hands the page to the reader |
| text, glyphs and images drawn in the canvas (`text.js`, kinds 10, 11, 12), screen-space marks, shadows | the canvas holds spheres and lines from the kernel; every word is HTML |
| the end pages and `end_smoke.mjs` | not used; `smoke.mjs` borrows the end pages' number rule |
| `encounter.mjs` and the collective kernel on shared memory | not loaded: no import, no shared memory |
| `docs/ladder/live_simd.html`, a Canvas 2D page on the relational kernel that no gate names (it reads a mark's colour at offset 44, the tag, and never writes the sphere kind) | superseded by this page; whether it is removed is the lead's |

---

## E. The seventeen requirements

From `/tmp/claude-0/s/139123152730/scratchpad/digests/holon-acuity-phase.md`, section 7. For each: where this design meets it, or the run owed.

1. **Every shown thing is a declared holon with status, standing, carrier and step kind, its status on screen.** Six declarations (C.11, G): the walk on a box, its view, its wider tier, and the three keeps. The stage shows the status of each thing drawn (C.6). Owed: the declarations are written with the page, after the tier ships.
2. **Every view names its consumer; a certificate's consumer states a budget; a renderer's is in `px` or `level`.** `walk.field`'s read names the page, a `renderer` with a budget of 6 `px`; `walk.tier`'s closure certificate is for a `law` reader with a budget of `0.0001` relative. On the page the budget is the folded panel "Your budget".
3. **One allocator: fine where the reader resolves, coarse on conserved totals elsewhere, the remainder reported.** the kit's `allocate` (A.2; A.4, K6; C.3): blocks split down to the reader's tier where they drop more than `eps`; elsewhere a block is drawn whole on its `W`, which sums to the walk's conserved norm; `rest` is reported; `kept + dropped + rest = whole` is gated (G-W5). Past `cap` the reader is shown a wider tier whole and is told (A.2 step 4; G-W17).
4. **The reader's frame changes allocation, never existence or physics; physics is byte-identical at every cap.** A.2 "What stays the same"; G-W7 compares digests of the field over `j`, `cap`, `eps`. `keep` and `order` are the walk's own reader and are labelled as a different walk (C.7).
5. **Every change of detail is a ledgered transition with a posted price, and the bank restores exactly.** Every tier move, re-seat and let-go is a line of `#ledger` with the kept and dropped shares at that step. The bank is the finest field, which no draw touches: G-W7 also draws tier `j`, moves to `j + 1` and back, draws tier `j` again and compares the mark bytes.
6. **Whole-only readouts add the bank back.** The norm on the page is always `whole`, `res0` of `rd_mode(0, 0, 0, 0, 0)` or `res2` of `rd_defect(j)`, the same at every tier, beside kept, dropped and rest.
7. **What stays fine is decided by a measured defect, not distance.** A block is split by its measured `D` against `eps * whole`. No distance from the camera enters: `px` is tested against the width of a block of that tier on the screen, one number a tier.
8. **A coarse holon runs its own closed law `h`, jumped over `n` frames.** The stack: tier `t` is the same walk on its own sites, one hop of its own beat for every `3^t` fine hops, every tier on one instance (`rd_hop`, `SPEC_READER.md` 3.4; G-RD10). The gap chip is its realised cost against the view.
9. **Each tier states carried, dropped with price, the +1, window; a closed uncarried block is a sector; the procedure repeats, the law does not.** On the tier line's record: carried, the twelve numbers a block; dropped, `D` with its share; the +1, what the finer reader adds, shown by the witness pair of the tier-reader REPORT (two sites of one block, equal views before, `|a1 - a2| = 0.136713` after one beat); window, the tier's frame ends for long waves: third order when the readers began at a face and second order when they began inside a frame (G-RD5), with its regime. Owed: the `tier` standing with its price, `carried_by` and measured window in the declaration (F.3 O8); until then `walk.tier` is a `rung` with a closure certificate: **a closed view whose law is the paper's walk again; a `rung` in the register until its price is measured (O8)**. On the free walk "the coarse reader's walk is the same walk at three times the cell, and nothing else" (`conformance/unify/reader_explore/tier-reader/REPORT.md:12`), where "Free" means "the encounter is the identity" (`:7`); every tier pays the same closure price in the limit, "for any massless walk" (`conformance/omega/RIPPLES1_STAKE.md:275-276`); with the kernel's encounter on, "The fd_* encounter does not scale with the tier as it stands" (`REPORT.md:16`). "What is shared across tiers is the procedure, not the law" (`TIERS.md:57`) is said of the register's tiers, listed in B.1a.
10. **Price, rent and realised cost are named apart; a renderer takes both.** A.2's table: dropped, gap, rent, three chips with three names. The page's reader states `px` and `eps`.
11. **Outside its certified scope a tier refuses by name and names the gate; a fence states its debt.** A.3, R1 to R12, each with `lifts`; G-W14 fires each and convicts the gate with the refusals switched off.
12. **A generated scene carries a section law and a match to a frozen reference; decoration is labelled; a `generated` step's motion is animation.** No scene is generated: every step is `computed` by the kernel or `static` (the word grid, the rail's landmarks). The 240 ms fade between two computed pictures is the only motion the kernel does not compute, and it runs only across a `function` join. Nothing is drawn as decoration.
13. **A cross-fade is honest only where the coarser picture is a function of the finer one.** Fades only inside the window, where `walk.view` is a `function` of `walk.field`. A change of station is a cut, and a re-seat changes labels and no picture (B.1).
14. **The reader's phase is part of every read.** The head line of `#numbers` at every station: "Step {n}, place {p}, beat {beats}, begun at place {p0}, {keep}, {order}, {cadence}". The place is the situation language's `position { cycle, at }` on the beat of 15 places (B.2). The pair schedule of the family is not used: the page runs the free walk (theta 0) and says so in the foot.
15. **The budget is an input the host states, never a measured frame time.** `cap`, `eps`, `px` come from the URL and the panel. `pace_ms` sets how often a move is taken and changes none of them (C.5).
16. **Every number carries its regime.** Every number in `stations.mjs` has a `regime` string shown beside it; every kernel read is shown with its box, seed, tier and place. There is no viscosity on this page.
17. **The paper supplies the phase half only; the acuity half comes from `OBJECT.md`, SCAFFOLD and ACUITY-B.** The foot says it in one sentence: "The beat, the read and the reader are the paper's. That a wider reader is shown a view with a price is the holon contract's." The tier's clock is Ruling 2.37 (d) ‡; the view, the price and the refusals cite `OBJECT.md:34-45`, `:112`, `:261`, `:303`. The acuity half's one measured run is ACUITY-B's, and its numbers belong to its regime: "the staked 64-atom periodic hydrogen lattice (10 bohr spacing, seeded thermal velocities, 2,048 steps in 32 grain frames)" (`conformance/water_observatory/ACUITY_B_RESULTS.md:13-15`), where "carrying the unobserved region coarse cost the observed thing 0.018 bohr and 4% of a well depth while skipping three quarters of the pair evaluations" (`:29-31`): the observed atoms' rms deviation from the full dynamics is `0.0176` bohr (`:22`), `76.4%` of the pairs are skipped (`:24`), and the scene has 56 transitions (`:25`). "The observer's frame selects FINE ALLOCATION, not thinghood" (`:31-32`). That scene runs at `T_full = 6,086` K at 10 bohr (`:41`): hydrogen atoms, not water. At 6 and 3 bohr the lattice "releases into a hot, dense gas" (`:45`), and "The temperatures are a property of these scenes" (`:52`). S4 of the kernel holds these numbers to the bit (`engine/SCAFFOLD.md:231`). Acuity on water is the follow-up ACUITY-B names, "the certified-water reading (12 atoms, the census protocol, needs the O-O curve generated)" (`:93-94`): run owed O11. A tier's window is "the range of budgets over which its carried set does not change" (`TIERS.md:45-46`). A re-seat is a re-root, and "a certificate earned on one side of a re-root states nothing on the other" (`engine/MESH_DESIGN.md:62-63`); "a multi-tier mesh is uncertified by construction" (`:64`). That is the ground of R3. Its Lean witness, `GrainFloor.lean`, is not in this worktree's `lean/CIRISHolon/`.

---

## F. What was run, what was not, and what is owed

### F.1 Run this session

All under `nice -n 19`, Node 22, one thread, each under two seconds. Scripts in `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/`. They read the lead's `proto.wasm` and the shipped `kernel_relational_simd.wasm` and write no file. Where a check needs the read (K1) or the mirror (K2), the script applies it to the prototype's field; on the frozen contract the read is the kernel's `rd_read` (5.4) and the mirror stays the host's byte rule (section 10, the table of cuts).

| script | what it printed |
|---|---|
| `wm0_exports.mjs` | sizes, digests and export counts of the two kernels (A.4) |
| `wm1_hop.mjs` | fifteen steps against one beat: 48 cases, 0 differing bytes |
| `wm2_frame.mjs` | the front's path, its weight halving, the reach, the norm (B.3 I, II) |
| `wm3_tiers.mjs` | the stacked clock and the gap law (A.2) |
| `wm4_reader.mjs` | the kept reader's record on the uniform pattern and on one lit site; the retained view's spread. Its "fresh" rows are wrong (a let-go by copy on a spin that is not along the read's axis, and complex records multiplied) and are replaced by `wm9_last.mjs` part A. |
| `wm5_cpt.mjs` | the mirror on one frame, five cases, and the plant without the exchange (B.3 V) |
| `wm6_thirds.mjs` | the group of three and the lone shares on four modes (B.3 IV) |
| `wm7_wells.mjs` | wells on grids of 8 to 48; the eight corners' signs after one frame; the 28 wells on side 24 after one beat (B.3 VI, VII) |
| `wm8_wells_all.mjs` | a search of the zone: 36 wells, `+1` at 14, `-1` at 22 |
| `wm9_last.mjs` | the reader let go, done right; the eight wells off the grid with a twist; a unit step twice against the double step; the mirror on a twisted box; the tier rail |
| `wm10_kept.mjs` | what a wider reader keeps of each station's pattern |
| `wm11_story.mjs` | the 85 story sentences of this document against the afterword: 0 faults |
| `wm12_join.mjs` | run after the water cube's design appeared: the last argument of `fd_init` without effect at theta 0 (0 differing bytes, sides 6 and 18, 45 steps); the lit sites of the one-site seed above 0 and above the floor (the same number at every step printed); the SIMD probe; five `loadKernel` instances; `refusal()`, `tile()` and the batch split on records written in K6's order; the twelve hues; the radius factor |
| `wm13_camera.mjs` | the shared camera: `fit`, and the box's eight corners inside the picture, for five canvas shapes |
| `wm14_cues.mjs` | the telling's cues of C.7 against this document's own story sentences and landmarks: 85 cues for 85 sentences, every verb in the table, every `panel` cue a statement of its station, 0 faults |
| the checker on a scratch register | the six draft declarations: 67 hold, 15 pending, 0 fail (C.11) |

### F.2 Not run

- No build of any kernel, no browser, no GPU, no gate of the repository. (The water cube's design ran its prototype page in a headless browser, its E11; this design ran nothing in a browser.)
- On the frozen contract every ask is answered (A.4): K1, K5 and K7 by exports, K3 and K4 by `rd_shift`, K2 and the mixed-tier allocator by the host. This page's checks of them (C.9) are not run: the kit, the page and the page's gate are not written. The contract's own gates ran on its prototype (section 8, every number marked "prototype").
- The kit's `allocate` is not written. The view it reads is gated by G-RD6 on the prototype. The first version's view numbers came from a script's reduce over kernel fields; its gap at begin place 0, `30.956 r^3` on `(0.36, 0.48, 0.8)` and `31.293 r^3` on `(1, 1, 1)/sqrt 3` at `r = 0.0125`, are G-RD5's pins `30.9561` and `31.2935` to the digits printed.
- The page, the host module and the gate were not written.

### F.3 Runs owed

Each is a run with what it reads. The staked ones belong under the kernel tier's campaign (the lead's baseline: bridges C10 to C12, campaigns 148, 27, 44, with the next unused number 149).

- **O1. The read under the tier map.** The paper's read (K1) on the fine walk, viewed one tier up, against the wider walk with its own read: does a wider reader's own walk with a read exist, and at what angle. Lifts R5.
- **O2. A reader let go on a pattern the read turns.** The exact carriers named by the read-walk explorer: `2^t` fields for `t` let-goes, or a mode tier. Reads Computation C.6's first sentence on the kernel. Lifts R4.
- **O3. The meeting on the kernel.** Two walkers with two readers, and three with three, under the meeting rule of the registration behind C.6, on the box of three. Reads `J_1`, `J_2` and the three-walker record on a kernel tier. Lifts R6 and gives station VIII its scene.
- **O4. The block's origin on the page.** The frozen contract gates an origin as a translation (`rd_set_origin`, G-RD6(d)); the tier-reader explorer ran origin 0 only ("no other block origin was run", `conformance/unify/reader_explore/tier-reader/REPORT.md:119`). Every view on this page keeps its blocks at origin `(0, 0, 0)`. Owed: the page's reads at the 27 origins of a block, the third of the reader's "three numbers" (`REPORT.md:230`).
- **O5. A window of four tiers.** Side 54 with four tiers (54, 18, 6, 2) is in the frozen contract (`rd_init` 3.3; G-RD11 builds it; one instance of 549 pages holds it). Owed: the gap law over three maps, read through the kit, and with it a posted price for a view three tiers above a base. Widens by one tier the window R3 names.
- **O6. The step of three on the page.** G-RD4 gates the driven frame on the prototype (largest `4.417e-16`, 0.0073 of its bar). Owed: station VI part two's run through the kit, with G-W6 part two.
- **O7. The page in a browser,** on a phone and on a wide screen, shown to the lead before any publication.
- **O8. The tier's price.** What a consumer loses when the wider tier's own walk stands in for the view, with a standard error and nulls, so that `walk.tier` can stand as a `tier` in the register. The instrument is `rd_defect` (4.5), the price per unit of kept norm. Owed: the staked read, with a consumer named in `carried_by`, its budget, and the price with its standard error and its nulls (`standard/HOLON-DECL.md:173`).
- **O9. Unit moves on the page.** `rd_shift(0, a, 1, 0)` through `stack.unitMoves`, then G-W4 with its bar from section 8's rounding count (`6 u`).
- **O10. The begin place on the page.** G-RD5 gates the law at all fifteen begin places on the prototype. Owed: the page's run through the kit (`#begin`, G-W6 part one), and the order in `r` at the begin places G-RD5's note does not list (3, 4, 6, 8, 9, and 11 to 14).
- **O11. Acuity on water.** ACUITY-B's regime is hydrogen atoms (E.17). Its named follow-up, "the certified-water reading (12 atoms, the census protocol, needs the O-O curve generated)" (`conformance/water_observatory/ACUITY_B_RESULTS.md:93-94`), is the run that gives the acuity half on water. It is not this page's run: the page draws no water.

The price `0.0205139` is not a run owed by this page: it is Computation C.3's, and its closed form is decided by the registered computation (campaign 128).

### F.4 The build, as a list of tasks

1. The lead picks the directory name and answers the open questions returned with this design.
2. The kernel tier ships: its fragments, `engine/kernel/reader_ref.mjs`, the build and the pins go into the repository; gates G-RD0 to G-RD13 pass on the built module; the Rust referee `engine/crates/holon-kernel-ref/src/reader.rs` matches it bit for bit (`SPEC_READER.md:5`, G-RD12). Then the kit's pin moves to the built bytes in one step.
3. The kit: the owner of `cube.mjs` moves the shared half into `docs/holon-draw/reader.mjs` (C.3, D.1); this page adds its six names and its members; write `docs/holon-draw/checks/reader_checks.mjs`; run G-W0, G-W2, G-W7, G-W8 and G-W17, and the cube's W-01, W-02, W-04, W-06 and W-09, on the one kit.
4. Write `docs/reader/stations.mjs` from section B; run G-W15a to G-W15f, G-W1, G-W13.
5. Write the kernel checks of `docs/reader/smoke.mjs` with a plant for each; run the gate whole.
6. Write `docs/reader/index.html` and `docs/reader/page.mjs`; run G-W16; run the page in a browser (O7).
7. Write the six declarations and `conformance/reader/READER_CUTS.md`; `holonc.py --write`, `--check --vectors`; the end pages' gate.
8. Add the block of C.10 to `engine/ci-gates.sh` and the step to `.github/workflows/pages.yml` (C.2); run the gates of every file touched.
9. Show the lead the page, the gate's output and the diff. The sitemap line and the publication are on the lead's word.

---

## G. The draft declarations, as checked

The six statements below are the files `walk.*.json` of `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/registry/`, copied here by a program, byte for byte. Beside a copy of the 76 statements of `standard/registry/` they compile, from `engine/`, with `HOLONC_REGISTRY_DIR` set to that directory and nothing written (`python3 -B ../standard/tools/holonc.py`), to "registry: 82 declarations; 67 hold, 15 pending, 0 fail". The register alone gives "registry: 76 declarations; 61 hold, 15 pending, 0 fail", so the six hold; the fifteen pending are the register's own (`cosmos.first_frame_shake` and fourteen `twin.*`). Both lines were printed again after the last edit of this document.

Five members change when the build writes them into `standard/registry/`:

1. `step.engine` of `walk.field`, `walk.view` and `walk.tier`: the stand-in `engine/kernel/kernel_relational_simd.wasm` becomes `engine/kernel/kernel_reader_simd.wasm` in all three.
2. `walk.tier` certificate `evidence`: the stand-in gate message becomes the message of C.10, `reader page runs (ten stations on the kernel, the paper's words and marks, refusals fired, plants convicted)`.
3. The three cuts' `definition`: the path `papers/one_walk/one_walk.tex` with the paper's digest becomes `conformance/reader/READER_CUTS.md` with that file's digest, so an edit of the paper does not unpin the cuts.
4. Every `stated.quote` and `basis.quote` is checked by the compiler against its file at build time; a quote under 30 characters is refused.
5. The `regime` of `walk.tier`'s closure certificate (base line 1692) gains the place where the readers begin: "The readers begin at place 0 (`rd_sync` at tier 0's hop 0)." The law it certifies is third order only when the readers begin at a face (A.2, G-RD5).

**`conformance/reader/READER_CUTS.md`, proposed text** (the quotations are the paper's words with the TeX commands taken off; the gate of C.9 checks each against the paper as it checks the story sentences):

```markdown
# The reader's three keeps, as cuts of the beat

Defined by `papers/one_walk/one_walk.tex`. The beat is fifteen steps in three frames of five (Definition 1.7).

**walk.kept_beat.** One group of fifteen steps. Definition 1.10: "The kept reader starts in one state, is carried through the whole beat, and is traced out only at its end." Definition 1.11: "The engine's reader is one reader kept across the beat and turned after every one of the beat's fifteen steps".

**walk.fresh_frame.** Three groups of five steps. Definition 1.10: "The fresh reader is a new reader each frame, traced out after each frame."

**walk.fresh_step.** Fifteen groups of one step. Computation C.6: "the kept reader's state differs from a fresh reader after every step and from one read a frame".
```

**`standard/registry/walk.kept_beat.cut.json`** (draft; 841 bytes; sha256 `f16bb052f7dac8ca89c92eaf43493750cccfff548f028b173db791b20c90288f`)

```json
{
  "spec": "ciris/hsl/0",
  "statement": "cut",
  "id": "walk.kept_beat",
  "name": "the reader kept across the beat",
  "plain": "The fifteen places of the beat read by one reader, kept from the first step to the last (Definitions 1.10 and 1.11 of One walk).",
  "kind": "grouping",
  "cycles": [
    {
      "id": "beat",
      "length": 15,
      "unit": "step"
    }
  ],
  "groups": {
    "cycle": "beat",
    "parts": [
      [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15
      ]
    ]
  },
  "definition": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "digest": {
        "alg": "sha-256",
        "value": "c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e"
      }
    }
  ]
}
```

**`standard/registry/walk.fresh_frame.cut.json`** (draft; 879 bytes; sha256 `905778d83046ab89c22758bccdf98a7a2c3f7ab0d19fcf9ea0843bca82677fea`)

```json
{
  "spec": "ciris/hsl/0",
  "statement": "cut",
  "id": "walk.fresh_frame",
  "name": "a fresh reader each frame",
  "plain": "The fifteen places of the beat in three groups of five, one frame each; a new reader starts with each group (Definition 1.10 of One walk).",
  "kind": "grouping",
  "cycles": [
    {
      "id": "beat",
      "length": 15,
      "unit": "step"
    }
  ],
  "groups": {
    "cycle": "beat",
    "parts": [
      [
        1,
        2,
        3,
        4,
        5
      ],
      [
        6,
        7,
        8,
        9,
        10
      ],
      [
        11,
        12,
        13,
        14,
        15
      ]
    ]
  },
  "definition": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "digest": {
        "alg": "sha-256",
        "value": "c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e"
      }
    }
  ]
}
```

**`standard/registry/walk.fresh_step.cut.json`** (draft; 1047 bytes; sha256 `d73da246de1fad497dd67e587db138c1d65d875d174f41f6c935ea669d4dd4df`)

```json
{
  "spec": "ciris/hsl/0",
  "statement": "cut",
  "id": "walk.fresh_step",
  "name": "a fresh reader each step",
  "plain": "The fifteen places of the beat taken one at a time; a new reader starts at every step (Definition 1.10 of One walk).",
  "kind": "grouping",
  "cycles": [
    {
      "id": "beat",
      "length": 15,
      "unit": "step"
    }
  ],
  "groups": {
    "cycle": "beat",
    "parts": [
      [
        1
      ],
      [
        2
      ],
      [
        3
      ],
      [
        4
      ],
      [
        5
      ],
      [
        6
      ],
      [
        7
      ],
      [
        8
      ],
      [
        9
      ],
      [
        10
      ],
      [
        11
      ],
      [
        12
      ],
      [
        13
      ],
      [
        14
      ],
      [
        15
      ]
    ]
  },
  "definition": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "digest": {
        "alg": "sha-256",
        "value": "c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e"
      }
    }
  ]
}
```

**`standard/registry/walk.field.json`** (draft; 2792 bytes; sha256 `df2f8efacec2aecd9771289b6c3f908c546ae39be52a62318c6269fca37df80a`)

```json
{
  "spec": "ciris/hsl/0",
  "id": "walk.field",
  "name": "the walk on a box",
  "plain": "The walk of One walk on a box of half-cell sites: one rule, five steps to a frame, three frames to a beat, run by the hand-written kernel.",
  "status": "simulated",
  "standing": "rung",
  "carrier": {
    "state": "twelve real numbers a site: two spin states by three slots, on a box of half-cell sites with a boundary twist; a second copy of the field when the reader is carried"
  },
  "step": {
    "kind": "computed",
    "engine": "engine/kernel/kernel_relational_simd.wasm"
  },
  "below": [],
  "source": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "quote": "Five steps make a frame. Nothing else is given, and the first truths hold with no hypothesis."
    }
  ],
  "views": [
    {
      "id": "state",
      "reads": "the walk's field: what the walk's own reader turns at every site, and what the page draws as one mark a site or block of sites at its reader's tier"
    }
  ],
  "reads": [
    {
      "id": "state/reader_then_page",
      "cut": "walk.kept_beat",
      "readers": [
        {
          "id": "own_reader",
          "kind": "law",
          "acts": "shown",
          "budget": {
            "quantity": "the turn one read gives the reader: a sixtieth of a half turn with every step, a quarter turn over the beat",
            "bound": 0.7853981633974483,
            "unit": "absolute"
          },
          "reads": [
            "state"
          ],
          "position": {
            "cycle": "beat",
            "at": 15
          },
          "stated": {
            "path": "papers/one_walk/one_walk.tex",
            "quote": "The engine's reader is one reader kept across the beat and turned after"
          }
        },
        {
          "id": "page",
          "kind": "renderer",
          "budget": {
            "quantity": "the smallest block the page draws, in device pixels: a block under it is not split",
            "bound": 6.0,
            "unit": "px"
          },
          "reads": [
            "state"
          ],
          "position": {
            "cycle": "beat",
            "at": 15
          }
        }
      ],
      "order": {
        "among": "sequence",
        "sequence": [
          "own_reader",
          "page"
        ],
        "step": "after_step"
      },
      "joint": {
        "is": "not_measured"
      }
    }
  ],
  "certificates": [
    {
      "kind": "none"
    }
  ],
  "draw": {
    "marks": [
      "line",
      "rod",
      "sphere"
    ],
    "join_below": "none",
    "join_above": "fade",
    "label": "simulated live"
  },
  "regime": "A box of 6 to 24 half-cell sites a side with a boundary twist; the free walk, or the walk with the paper's read on one kept or let-go reader."
}
```

**`standard/registry/walk.view.json`** (draft; 1830 bytes; sha256 `1e19cb1ed126f6d10b232de4c6ebae1236de6eb8b76e4c84006c34524a1b71bd`)

```json
{
  "spec": "ciris/hsl/0",
  "id": "walk.view",
  "name": "the walk at the reader's tier",
  "plain": "What a reader whose cell is three, nine or twenty-seven cells sees of the walk: every block of twenty-seven sites as one site, with the norm the block keeps and the norm it drops.",
  "status": "simulated",
  "standing": "function",
  "carrier": {
    "state": "four real numbers a block and component: the kept amplitude, the block's norm and the norm the view drops"
  },
  "step": {
    "kind": "computed",
    "engine": "engine/kernel/kernel_relational_simd.wasm"
  },
  "below": [
    {
      "id": "walk.field",
      "relation": "function",
      "basis": {
        "path": "papers/one_walk/one_walk.tex",
        "quote": "a frame of tier $j$ is $3^j$ frames"
      }
    }
  ],
  "source": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "quote": "a frame of tier $j$ is $3^j$ frames"
    }
  ],
  "views": [
    {
      "id": "marks",
      "reads": "one mark a block at the reader's tier"
    }
  ],
  "reads": [
    {
      "id": "marks/page",
      "readers": [
        {
          "id": "page",
          "kind": "renderer",
          "budget": {
            "quantity": "the smallest block the page draws, in device pixels",
            "bound": 6.0,
            "unit": "px"
          },
          "reads": [
            "marks"
          ]
        }
      ],
      "joint": {
        "is": "single"
      }
    }
  ],
  "certificates": [
    {
      "kind": "none"
    }
  ],
  "draw": {
    "marks": [
      "line",
      "sphere"
    ],
    "join_below": "fade",
    "join_above": "fade",
    "label": "simulated live"
  },
  "regime": "The free walk (no encounter, no read) on a box of 18 half-cell sites a side with a boundary twist; blocks of 27 sites with the block origin at site (0,0,0)."
}
```

**`standard/registry/walk.tier.json`** (draft; 2652 bytes; sha256 `7af1981b6aa1774e20bfd8818581da77295a61e1a0dc8eabad23dea198721e36`)

```json
{
  "spec": "ciris/hsl/0",
  "id": "walk.tier",
  "name": "the walk with a cell three times as wide",
  "plain": "The same walk run on sites three times as wide, one step for every three of the finer walk. At the end of its own frame it agrees with the finer walk's view up to the third power of the wave number.",
  "status": "simulated",
  "standing": "rung",
  "carrier": {
    "state": "twelve real numbers a site on the coarser box, stepped once for every three steps of the finer walk"
  },
  "step": {
    "kind": "computed",
    "engine": "engine/kernel/kernel_relational_simd.wasm"
  },
  "below": [
    {
      "id": "walk.view",
      "relation": "function",
      "basis": {
        "path": "papers/one_walk/one_walk.tex",
        "quote": "a frame of tier $j$ is $3^j$ frames"
      }
    }
  ],
  "source": [
    {
      "path": "papers/one_walk/one_walk.tex",
      "quote": "a frame of tier $j$ is $3^j$ frames"
    }
  ],
  "views": [
    {
      "id": "own_next_state",
      "reads": "the coarser walk's own state at the end of its frame"
    }
  ],
  "reads": [
    {
      "id": "own_next_state/law",
      "readers": [
        {
          "id": "law",
          "kind": "law",
          "budget": {
            "quantity": "the distance between the finer walk's view and the coarser walk's own state at the coarser frame's end, over the view's size, for a plane wave of wave number r a site",
            "bound": 0.0001,
            "unit": "relative"
          },
          "reads": [
            "own_next_state"
          ],
          "stated": {
            "path": "papers/one_walk/one_walk.tex",
            "quote": "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames"
          }
        }
      ],
      "joint": {
        "is": "single"
      }
    }
  ],
  "certificates": [
    {
      "kind": "closure",
      "for": {
        "read": "own_next_state/law",
        "of": "reader",
        "reader": "law"
      },
      "bound": {
        "value": 0.0001,
        "unit": "relative"
      },
      "basis": "realised",
      "evidence": [
        {
          "gate": "end pages: every declaration digest, number and link on them resolves"
        }
      ]
    }
  ],
  "draw": {
    "marks": [
      "line",
      "sphere"
    ],
    "join_below": "fade",
    "join_above": "cut",
    "label": "simulated live"
  },
  "regime": "The free walk on boxes of 18, 6 and 2 half-cell sites a side with one boundary twist; a plane wave of wave number r a site, r from 0.0125 to 0.05; read at the end of the coarser walk's frame. Along a direction of the grid the distance is zero to rounding."
}
```
