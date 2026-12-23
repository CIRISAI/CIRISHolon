# The reader: a world model on One walk and the holon contract

Design document, architect "world-model". Nothing in the worktree was changed to write it.
Worktree: `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel` (paths below are relative to it unless they start with `/tmp`).
Scratch checks: `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/` (`wm0` to `wm14`, `registry/`).
The sibling design `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md` (the water cube's port) was read whole after it appeared; D.1 lists every place where the two designs name one thing differently, with one choice for each.

How to read a number here: every number is either printed by a program run in this session (section F names the script) or quoted from a file with its path. A regime stands beside each.

Words used with one meaning throughout:

- **site**: a point of the kernel's lattice, half a cell (Definition 1.1: sites are counted in half-cells).
- **step**: one conditional shift of the walk (Appendix W "hop"); a frame is five steps, a beat fifteen. The kernel's exports say `hop`.
- **place**: a position in the beat, `0` to `14` in the kernel (`rd_phase()`), `1` to `15` in a declaration's `position.at`. Place `p` means "after `p` completed steps". The faces of the beat are places `0`, `5`, `10`.
- **tier `j`**: a reader whose cell is `3^j` cells and whose frame is `3^j` frames (Ruling 2.37 (d), `papers/one_walk/one_walk.tex:881`).
- **view**: the exact function of the finest field that a tier's reader is shown (the 27-to-1 reduce, stacked).
- **own walk**: the same walk run on the tier's own sites, one step for every `3^j` steps of the finest walk.
- **the paper**: `papers/one_walk/one_walk.tex` (sha256 `c03e506b418896c4bf87da7ba2d4011e01f2011877feaa8825eb6cd26b6a9a7e` at this reading).

Contents: A the model and its law. B the axes and the ten stations. C the architecture. D sharing with the water cube, and what the ladder keeps. E the seventeen requirements. F the checks run and the runs owed. G the draft declarations, as checked.

---

## A. The model

### A.1 In one paragraph

The page shows one object, the walk of One walk on a box of half-cell sites, and nothing else. A reader looks at it. The reader has a width (its cell is `3^j` cells), a place in the beat at which it looks, and a budget it states. The walk carries its own reader as well, the two-state record of Definition 1.8, which is kept or let go and which reads after the travel or before it. What the page draws is computed by the kernel from the walk's state and from the reader: every block of 27 sites is one site for the reader one tier up, with the norm the block keeps and the norm it drops. The reader's width and place change what is drawn and what is reported as dropped; they change no byte of the walk. The walk's own reader changes the walk, because a read is a meeting. Ten stations follow the ten movements of the paper's afterword; each is a kernel run, with the paper's statement, its mark, and for an identification its test and its Killed by line. Where a reader asks for what the kernel does not hold, the page refuses by name and names the run that would lift the refusal.

### A.2 The law, exact

**The reader.** `rho = (j, p, keep, order)` with a stated budget `(cap, eps, px)`.

| part | values | whose it is | what it changes |
|---|---|---|---|
| `j` tier | whole, `0` to `127` | the page's reader | allocation only: which blocks are drawn as one |
| `p` place | `0` to `14` | the page's reader | allocation in time: at which place of its own beat the reader looks |
| `keep` | `beat`, `frame`, `step` | the walk's reader (Definitions 1.10, 1.11) | the walk: how long one reader is kept before it is let go |
| `order` | `tr` (travel, then read), `rt` (read, then travel) | the walk's reader (Theorem 2.9) | the walk: on which side of the travel the read falls |
| `cap` | blocks, `1` to the kernel's `rd_marks_cap() - 12` (`2036` on the family's buffer of 2048 records, the box's twelve lines taken off) | the page's reader | how many blocks are drawn; past it the reader is shown a wider tier, and what is cut is reported |
| `eps` | a share of the whole norm, `>= 0` | the page's reader | a block is split when it drops more than `eps` of the whole |
| `px` | device pixels, `>= 1` | the page's reader | nothing narrower than `px` on the screen is drawn: a block is split only when its children are at least `px` wide |

`j` and `p` and the budget are the reader's frame in the contract's sense (`OBJECT.md:303`, "the observer's frame ≡ allocation, not thinghood"). `keep` and `order` are not: they select which walk is run. The page says so on the control itself (C.7), and a change of `keep` or `order` restarts the scene from its seed.

**The clock.** Let `n` be the count of steps of the finest walk since the seed. Tier `t` has completed `floor(n / 3^t)` steps of its own beat, its place is `floor(n / 3^t) mod 15`, and its frame index is `floor(n / (5 * 3^t)) mod 3`. Tier `t` takes one step of its own walk exactly when `n` becomes a multiple of `3^t`. This is Ruling 2.37 (d) in steps: "a frame of tier $j$ is $3^j$ frames, so a beat of tier $j$ is $3^{j+1}$ frames, and the tiers run at once".

**The view.** For a field `psi` on a box of side `L` sites (12 real numbers a site: component `c = 3*spin + slot`, real and imaginary), the view one tier up is, for the block with origin `(3X, 3Y, 3Z)`:

```
a_c(X,Y,Z) = 0.19245008972987526 * sum over the 27 sites of the block of psi_c      (0.19245008972987526 = 1/sqrt 27, the kernel's $INVROOT27)
W_c(X,Y,Z) = sum over the 27 sites of |psi_c|^2
D_c(X,Y,Z) = max(0, W_c - |a_c|^2)                                                    (never negative on paper; rounding can leave -1e-17, so the kernel clamps)
```

Stacked: tier `t+1`'s `a` is the same sum over tier `t`'s `a`; its `W` is the sum of tier `t`'s `W`. Block origin `(0,0,0)`; children in raster order, x fastest. Summed over the box: `kept_t = sum |a|^2`, `whole = sum W = fd_norm2()`, `dropped_t = whole - kept_t`.

**The object the reader is shown** at step count `n` is the list of marks the kernel writes from the view at tiers `j` to `T` (`T` the highest tier the box holds), by this allocator (the kernel's `rd_marks`, A.4):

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
| **gap** (the realised cost) | `|view_j - own_j| / |view_j|`: how far the tier's own walk is from the view of the finest walk | read live while both run. At the tier's own frame ends it is third order in the wave number; at every other place it is first order (numbers below). |
| **rent** | the change of `kept_j / whole` over one beat of tier `j` | read at each completed beat. Zero for a plane wave on the free walk: `wm3_tiers.mjs` printed the kept share `0.99989584` at every one of 45 steps (free walk, `L = 18`, direction `(0.36, 0.48, 0.8)`, `r = 0.0125` a site). |

The gap law, as run this session (`wm3_tiers.mjs`; free walk; tier 0 on `L = 18`, tier 1 on `L = 6`, tier 2 on `L = 2`; one boundary twist `18 * kappa` on all three; a plane wave of wave number `r` a site with a seeded random spin and slot vector; every tier seated as the reduce of the tier below; `r` in half-cell sites of the finest lattice):

| direction, `r` | tier 1 gap at its frame ends (steps 15, 30, 45) | tier 1 gap inside a frame | tier 2 gap at its frame end (step 45) |
|---|---|---|---|
| `(0.36, 0.48, 0.8)`, `0.0125` | `30.956 r^3`, `48.768 r^3`, `35.509 r^3` (`6.0461e-5`, `9.5250e-5`, `6.9354e-5`) | `0.36 r` at step 1, `0.60 r` at step 2, `1.8227 r` at step 3 | `851.52 r^3` (`1.6631e-3`) |
| `(0.36, 0.48, 0.8)`, `0.05` | `30.724 r^3`, `53.867 r^3`, `50.989 r^3` | first order | `783.53 r^3` |
| `(1, 1, 1)/sqrt 3`, `0.0125` | `31.293 r^3`, `39.311 r^3`, `32.944 r^3` | first order | `850.98 r^3` |
| `(1, 0, 0)`, `0.0125` | `3.3e-16` to `4.0e-16` | `1.0 r` to `2.0 r` | `3.8e-16` |

So the law the page states is: **a tier's own walk agrees with its view at the ends of the tier's own frames, to the third power of the wave number, and exactly along a direction of the grid; between frame ends the view is still exact as a view, and the tier's own walk does not describe it.** The values agree with the tier-reader explorer's `30.9561`, `31.2935`, `35.5`, `32.94` and `853` (its REPORT, same path as above).

The gap is defined on the free walk only. With the read on, or with an encounter, the page shows the view and the dropped share and refuses the gap by name (R5 below): the tier-reader explorer ran the present encounter under the tier map and found no choice of angle and mix that closes it off the y axis (`0.2207` at the same angle, `1.203e-2` with the angle tripled at mix `0.25`), and the paper's read under the tier map is run O1 (F.3).

**What stays the same.** The field's bytes after `n` steps from a seed are the same for every `(j, p, cap, eps, px)`. The page's gate checks this by digest (C.9, G-W7).

### A.3 Refusals

A refusal is an object `{ code, text, lifts }` returned by the host module and shown as a card over the canvas, in these words. `lifts` names the gate or run that would lift it. The canvas keeps the last kernel marks; it never shows a stand-in.

| code | when | text on the card | lifts |
|---|---|---|---|
| R1 `finer-than-the-cell` | the reader asks for a tier below `0` | "A cell is the smallest place. The grid has no site inside a half-cell, so there is nothing finer to show." | nothing: Definition 1.1 |
| R2 `past-the-horizon` | the reader asks for a tier above `127` | "The next reader's cell is wider than the sky's edge. The count of frames ends here." | nothing: `3^128 = 1.179e61` cells is above the final horizon `N = 9.243e60` cells (`OBJECT.md:73`); `3^127 = 3.930e60` is below it (`wm9_last.mjs`) |
| R3 `outside-the-window` | the reader asks for a tier the box does not hold (above `b + T`, or below the base tier `b`) | the view asked is refused and the page re-seats (B.1). Going wider: "This box holds {tiers} tiers. Re-seated: the same walk, with a cell three times as wide." Going finer: "This box holds nothing finer than its sites. Re-seated: the same walk, with a cell a third as wide." | a box of side 54 with four tiers, and the stacked gap law over three maps (run owed, F.3 O5) |
| R4 `reader-not-one-ray` | a reader is let go on a pattern the read has turned (the two branches are not one ray) | "Letting this reader go leaves a mixture, and this kernel holds one pattern. The run is owed." | the let-go on a mixture (run owed, F.3 O2) |
| R5 `no-own-walk` | the gap is asked with the read or an encounter on | "With the read on, the wider reader's own walk against this view is a run owed." | the read under the tier map (run owed, F.3 O1) |
| R6 `one-walker` | station VIII asks for two or three walkers | "This kernel holds one walker's field. Two walkers under the paper's meeting rule, and three, are a run owed." | the meeting on the kernel (run owed, F.3 O3) |
| R7 `no-export` | the kernel lacks an export a scene needs | "The kernel on this page does not have {name}. This scene is not shown." | the kernel tier's own gate for that export |
| R8 `not-this-kernel` | a station's number is the paper's and not a read of this kernel (the price, the counts of groups and bit assignments, the box-of-three joints) | shown as a line in the record panel, not a card: "From the paper. This kernel does not compute it." | the registered computation named beside it |
| R9 `digest` | the fetched kernel's size or sha256 is not the pinned one | "The kernel's bytes do not match the pinned digest. Nothing is run." | the served copy made equal to `engine/kernel/kernel_reader_simd.wasm` (G-W0) |
| R10 `no-simd` | the browser does not validate the SIMD probe, or the kernel does not compile | "This browser does not run WebAssembly SIMD. The kernel did not run. What the paper says is below." | nothing on the page: the record panel and the telling's sentences stay |
| R11 `no-webgl` | no WebGL context, or `createDrawer` throws | "This device has no WebGL. The kernel runs and its reads are below. No picture is drawn." | nothing on the page: the reads, the ring, the rail and the record stay live |
| R12 `refused-mark` | the kernel wrote a record the drawer's decode refuses (`refusal()` of `docs/holon-draw/kernel.js` is not null) | "The kernel wrote a mark the drawer refuses: record {i}, {why}. The picture is stopped." | the kernel tier's mark gate |

R7 and R9 to R12 are the five conditions the water cube's design names in its A8. R9 and R12 are its words exactly; R7, R10 and R11 name the same conditions in this page's words, because what stays on the page differs (there a table of water's rows, here the paper's record and the reads).

### A.4 What the kernel must export

One kernel tier serves this page and the ported water cube: working name `kernel_reader_simd.wasm`, prefix `rd_`, a fork of the relational SIMD fragments onto pages of its own (the lead's baseline). The page reaches every region of memory through an export that returns a pointer; it assumes no absolute address. The host module holds one table that maps the names below to the kernel's names, so a rename costs one line (C.3).

The page runs the kernel as **several instances of the one binary**: one for each tier of the window (the own walks), and two when the walk's reader is carried (the reader's two branches, below). The clock, the seating of a tier and the let-go of a reader are host plumbing over kernel bytes, written once in the shared host module and gated with plants. Reason for this choice over one instance holding everything: it asks the kernel for seven small things (K1 to K7) instead of a second stepping engine, a tier clock and a branch store, each of which would need a referee twin; the checks of this session were run exactly this way (three and two instances of the lead's prototype).

**Kept from the family, used as they are** (42 exports of `engine/kernel/kernel_relational_simd.wasm`, 10,870 bytes, sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`; signatures from `/tmp/claude-0/s/139123152730/scratchpad/digests/kernel-relational.md`): `memory`, `fd_init(side i32, schedule i32, theta f64, q f64, mix f64) -> i32` (side even, 2 to 24; zeroes the field; twist 0), `fd_set_twist(px, py, pz f64) -> i32`, `fd_set_cell(x, y, z, spin, copy i32, re, im f64) -> i32`, `fd_get_re`, `fd_get_im`, `fd_side`, `fd_volume`, `fd_field_ptr() -> i32` (it alternates between two buffers at every step), `fd_field_bytes`, `fd_norm2() -> f64`, `fd_copy_norm2(copy) -> f64`, `fd_beat(n)`, `fd_beat_inv(n)`, `rs_marks_ptr() -> i32`, `rs_mark_count() -> i32`. Field layout: site index `x + L*(y + L*z)`; within a site the f64 index is `6*spin + 2*copy` (real, then imaginary); 96 bytes a site. The page runs the free walk: `fd_init(L, 1, 0, -1/3, 0)`, the water cube's regime as well (theta `0` turns the encounter off, and the last argument is then without effect: 0 differing bytes over 45 steps against `0.25` in its place, sides 6 and 18, `wm12_join.mjs`).

**In the lead's prototype now** (`/tmp/claude-0/s/139123152730/scratchpad/proto/proto.wasm`, 11,150 bytes, sha256 `2408d91f640dd6d6c9a2e851c0e88ca96fc6eb56ea3ac5f27061112618697678`, 46 exports, 0 imports; `wm0_exports.mjs`):

| export | signature | meaning |
|---|---|---|
| `rd_hop` | `(n i32)` | `n` steps forward. Fifteen equal `fd_beat(1)` byte for byte: 48 cases, 0 differing bytes (`wm1_hop.mjs`: `L` in 6, 12, 18, 24; schedule 0, 1, 2; theta 0 and pi/24; 2 beats; twist `(0.3, -0.7, 1.1)`). |
| `rd_hop_inv` | `(n i32)` | `n` steps backward |
| `rd_phase` | `() -> i32` | the place, `0` to `14` |
| `rd_phase_reset` | `()` | place := 0 |

**Asked of the tier by this design.** K5 and K6 are the lead's baseline ("the field's 27-to-1 reduce stacked over tiers with retained amplitude, fine norm, discarded norm per coarse site"; "marks at the reader's tier ranked by weight with mark kinds written"), made exact here and joined with what the water cube's design asks of the same two (D.1). K1 to K4 and K7 are this design's. The water cube's own two exports, the sideways push `rd_kick` and the mode read `rd_mode`, are in its B3 and are not used by this page.

**K1. The read, one branch an instance.** The reader of Definition 1.8 on the field is two branch fields `psi_plus`, `psi_minus`: the read `exp(-i theta (A (x) sigma_x))` never mixes the reader's `sigma_x = eps = +1` and `-1` (read-walk explorer, `/tmp/claude-0/s/139123152730/scratchpad/explore/read-walk/REPORT.md`). An instance carries one branch.

```
rd_reader(eps i32, theta f64, every i32, order i32, nx f64, ny f64, nz f64) -> i32
```
- `eps`: `+1`, `-1`, or `0` (no read). `theta`: the angle of one read. `every`: `1` (a read with every step: the engine's reader, `pi/60`) or `5` (one read a frame: `pi/12`). `order`: `0` travel then read, `1` read then travel. `(nx, ny, nz)`: the read's axis, normalised by the kernel; `(0, 0, 0)` means colour's axis `(1, 1, 1)/sqrt 3`.
- The read at a site and slot, on the spin `psi = (u, d)`: `(A psi)_u = nz*u + (nx - i*ny)*d`, `(A psi)_d = (nx + i*ny)*u - nz*d`, then `psi <- cos(theta)*psi - i*eps*sin(theta)*(A psi)`, both components from the old values.
- Operation order inside `rd_hop(1)` at place `p` (0-based): `order 0`: shift the step; then if `every = 1` or `p mod 5 = 4`, read; then `p <- p + 1`. `order 1`: if `every = 1` or `p mod 5 = 0`, read; then shift; then `p <- p + 1`.
- Inside `rd_hop_inv(1)`: `p <- p - 1`; `order 0`: if due at `p`, read with `-theta`; then unshift. `order 1`: unshift; then if due at `p`, read with `-theta`.
- Returns `0`; `-1` for `eps` outside `{-1, 0, 1}`, `every` outside `{1, 5}`, `order` outside `{0, 1}` or a non-finite number.

**K2. The mirror.** `rd_conj() -> i32`: at every site and slot `(u, d) <- (conj d, -conj u)` (in f64 terms `u_re <- d_re, u_im <- -d_im, d_re <- -u_re, d_im <- u_im`, from the old values), and the stored twist is negated on every axis. This is `Y K` of `lean/CIRISHolon/WalkCPT.lean` on one branch; the walk's CPT map on the two branches is `rd_conj` on each and the two exchanged (the bath's `sigma_z`), done by the host (`mirror()`, C.3).

**K3. Unit moves.** `rd_half(n i32)`, `rd_half_inv(n i32)`, `rd_weight() -> i32` (`0` to `17`): the double step taken as two unit shifts, so the forward piece's body centre is a state of the kernel. A read or an encounter falls only after a completed step. Eighteen unit moves make a beat.

**K4. Whole steps of three.** `rd_drive(m i32) -> i32`: every shift's size is multiplied by `m`, `m` in `{1, 3}`; `-1` otherwise. (Lemma 2.21; the step of three of Lemma 2.4.)

**K5. The view.** `rd_tiers() -> i32`: `T`, the largest `t` with the side divisible by `3^t` and `L / 3^t >= 2` (2 at side 18; 1 at sides 24, 12 and 6; 3 at side 54). `rd_view(t i32) -> i32`: computes the view of tiers `1` to `t` from the current field as in A.2; returns the number of tier-`t` blocks; `-1` if `t` is outside `1..T`. `rd_view_ptr(t i32) -> i32`: 192 bytes a block, raster order: for component `c = 3*spin + slot` at offset `32*c`: `a_re` f64 `+0`, `a_im` f64 `+8`, `W` f64 `+16`, `D` f64 `+24` (clamped at 0). `rd_view_side(t) -> i32`: `L / 3^t`. `rd_view` writes no byte of the field. Inside the kernel the reduce is one function of a source buffer and a store, so that K6 can run it a second time on the buffer at `rd_aux_ptr()`.

**K6. Marks at the reader's tier: the one allocator, for both pages.**

```
rd_marks(cap i32, j i32, eps f64, mode i32, rho_ref f64, px_site f64, px f64) -> i32
```
- Runs the view for every tier up to `T = rd_tiers()`, then the allocator of A.2. `j` is the tier asked, `0` to `T`. `px_site` is the width of one site on the screen in device pixels, stated by the host; a block of tier `t` is `px_site * 3^t` wide and is split only when `px_site * 3^(t-1) >= px`. `px = 0` switches that test off. `eps < 0` splits every block down to the tier.
- `mode`, by bits. Any other bit, or colour value `3`, returns `-4`.

| bits | value | meaning | used by |
|---|---|---|---|
| 0-1 | `0` | slot colour: the colour of the slot with the largest `W` summed over its two spins. A later slot takes the place of an earlier one only when its `W` is above `1.0000000000009095` times the earlier one's (`1 + 2^-40`), so slots equal up to rounding go to the lower slot at every site alike. | this page |
| 0-1 | `1` | phase hue of the component with the largest `abs(a_c)^2`, with the same rule: a later `c` wins only above `1 + 2^-40` times the earlier one | this page |
| 0-1 | `2` | heading: with `S = a† sigma a` and `rho = a† a`, summed over the three slots, channel `c` is `clamp(0, 255, trunc(128 + 127 * S_c / rho + 0.5))`, and grey `128` where `rho = 0` (cube-port.md B5) | the water cube |
| 2 | `4` | write the box: twelve lines | both pages |
| 3 | `8` | a second branch: the buffer at `rd_aux_ptr()` is reduced as well, and every `W`, `abs(a)^2` and `D` the allocator and the info record use is the mean of the two branches'; colours are taken from the field | this page (stations V and VIII) |
| 4 | `16` | bubbles: each drawn block of tier 1 or above gets a second, pale sphere for what it holds, and its colour is not mixed toward grey. Taken only with bit 5; alone it returns `-4`. | the water cube |
| 5 | `32` | radius linear in amplitude: the ball's radius is `sqrt(kept) * sc` and the bubble's `sqrt(W) * sc`, with `kept = sum_c abs(a_c)^2` of the block and `sc = 0.48 * (3^t / L) / sqrt(the largest W among the drawn blocks of tier t)` (cube-port.md B5) | the water cube |

This page calls with `mode` `4` (slot colour, box), `5` (phase hue, box) or `12` (slot colour, box, second branch). The water cube calls with `54`.

- Records, 52 bytes each, little-endian, into the family's mark buffer (`rs_marks_ptr()`, count in `rs_mark_count()`), in this order:
  1. The drawn blocks, from tier `T` down to the resolved tier, raster order inside a tier (x fastest). Kind `7`; `pos` = the block's centre, `((X + 0.5) * 3^t / L - 0.5, (Y + 0.5) * 3^t / L - 0.5, (Z + 0.5) * 3^t / L - 0.5)`; `size[0]` = the radius of A.2 step 5 (or of bit 5), `size[1] = size[2] = 0`; `aux = 0`; `angle = 0`; bytes 40 to 43 = R, G, B, `0xFF`; `tag` = the block's raster index in its tier, plus one; `detail` = its tier; `flags` = `2` when its tier is above the resolved tier, and on every block when more than 512 blocks are drawn (the drawer then takes its lighter sphere; the water cube's rule), else `0`; `variant` = `0`. Every float is computed in f64 and demoted once.
  2. With bit 2, the box: twelve records of kind `2`, `pos` one corner, `aux` the other, `size[0] = 0.004`, bytes 40 to 43 = `143, 176, 199, 255`, `tag = 0`, every other byte `0`. Order: for `a` in `(-0.5, 0.5)`, for `b` in `(-0.5, 0.5)`: the edge along x at `y = a, z = b`; the edge along y at `x = a, z = b`; the edge along z at `x = a, y = b`.
  3. With bit 4, the bubbles, for the drawn blocks of tier 1 and above in the order of run 1, while the buffer has room: the block's record again with `size[0] = sqrt(W) * sc`, bytes 40 to 43 = `200, 225, 255, 20`, `variant = 0x30`.
- Colours. Slot colours, bytes R G B: slot 0 `0x38 0xBD 0xF8`, slot 1 `0xF5 0x9E 0x0B`, slot 2 `0x34 0xD3 0x99`. (The family's `fd_scene_marks` stores its colour constants with red and blue exchanged, `248, 189, 56` for the first: cube-port.md E2 and B5. K6 writes the bytes in the order given here.) Phase hue: twelve colours for twelve sectors of the angle of `(re, im)`, each sector centred on a multiple of 30 degrees, so that a phase on an axis sits in the middle of a sector and one rounding does not change its colour. With `ar = abs(re)`, `ai = abs(im)`: `q = 0` if `ai < ar * 0.2679491924311227`; else `1` if `ai < ar`; else `2` if `ai * 0.2679491924311227 < ar`; else `3`. The sector is `q` for `re >= 0, im >= 0`; `6 - q` for `re < 0, im >= 0`; `6 + q` for `re < 0, im < 0`; `(12 - q) mod 12` for `re >= 0, im < 0`. Bytes R G B, hexadecimal, for sectors 0 to 11 (printed by `wm12_join.mjs`): `E0 52 52`, `E0 99 52`, `E0 E0 52`, `99 E0 52`, `52 E0 52`, `52 E0 99`, `52 E0 E0`, `52 99 E0`, `52 52 E0`, `99 52 E0`, `E0 52 E0`, `E0 52 99`. Without bit 4 each channel `c` is then mixed toward grey by the share the block drops: `trunc(c + (128 - c) * D / W + 0.5)`; at tier 0 `D = 0`.
- Returns the count of records written, or: `-1` no field; `-2` `j` outside `0..T`; `-3` `cap < 1`, or `cap` (plus twelve with bit 2) above `rd_marks_cap()`; `-4` a `mode` outside the table; `-5` a number that is not finite, or `rho_ref <= 0`.
- `rd_marks_info() -> i32`: 64 bytes about the last `rd_marks`: f64 `kept` `+0` (sum of `abs(a)^2` over the drawn blocks; at tier 0 `abs(psi)^2`), f64 `dropped` `+8` (sum of `D` over the drawn blocks), f64 `rest` `+16` (the `W` of the blocks cut and of the blocks under the floor), f64 `whole` `+24`, i32 `count` `+32` (blocks drawn), i32 `coarse` `+36` (drawn blocks above the resolved tier), i32 `cut` `+40`, i32 `splits` `+44`, i32 `tier` `+48` (the resolved tier), i32 `top` `+52` (`T`), i32 `under` `+56`, i32 `records` `+60` (every record written: blocks, lines, bubbles). Identity the gate checks: `kept + dropped + rest = whole` within `1e-12 * whole`.
- `rd_marks_cap() -> i32`: the records the mark buffer holds (2048 in the family's). `rd_aux_ptr() -> i32`: a buffer of one field's size that the host fills with the other branch's bytes before a draw.
- `rd_marks` writes no byte of the field.
- The host makes batches from these records with `batches()` (C.3): one batch for each run of records with one kind, one coarse bit and one variant byte. So no order above is needed to keep two kinds of sphere apart (`wm12_join.mjs` part H: `7x7:coarse 7x27 2x12 7x7:coarse:v30` from 53 records; `tile()` of `kernel.js` on the same records gives `7x34 2x12 7x7:coarse`, the two solid runs merged and the lighter sphere lost).

**K7. The table and the count.** `rd_hopcode(p i32) -> i32`: `axis * 4 + size` for place `p` (`0` to `14`), the kernel's own table; `rd_beats() -> i32`: whole beats completed since `fd_init`.

**Seeds** are written through `fd_set_cell` by the host module (C.3 `seed`). Three shapes are used: one site lit; the uniform pattern; a plane wave of whole mode numbers with the box's twist. The page's pinned seeds use no rounded trigonometry: one site, the uniform pattern, and corner modes whose phases are powers of `i`. (If the kernel architect adds `rd_seed_*`, the host's `seed` calls them and the page's bytes become the same on every engine for plane waves as well.)

**Not asked.** No in-kernel tier clock, no in-kernel branch pair, no zone table. The host's reads (norms, overlaps, the echo, the front, the shares, the gap) are sums over kernel bytes and change nothing; each is listed in C.3 with its formula.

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

**The window and the base.** A kernel box holds a window of tiers: side 18 holds tiers `b`, `b+1`, `b+2` (sides 18, 6, 2); side 24 holds `b`, `b+1` (24, 8); side 12 holds `b`, `b+1` (12, 4); side 6 holds `b`, `b+1` (6, 2). `b` is the base tier, `0` to `127 - T` (`125` on side 18). Inside the window the coarser picture is a function of the finer one, and a move between tiers is a fade. A move past an end of the window **re-seats** the box. Going wider from the top (`j = b + T`): the base becomes `b + 1` and the reader's tier `j + 1`, the top of the new window. Going finer from the base (`j = b`, `b > 0`): the base becomes `b - 1` and the reader's tier `b - 1`, the bottom of the new window. On the tiers' definition the walk at tier `b` is the walk with a cell `3^b` cells wide, so the same seed run for the same count of steps at the new base is the same bytes: a re-seat changes the labels (cells, metres, seconds) and no byte of the kernel's state, `n` stays, and the picture at that end of the window is the same picture. It is shown with the card of R3 and a line of the ledger, and it is never a fade. Nothing is claimed about a pattern finer than the base tier's sites, and a view more than `T` tiers above a box's base is not shown: that is the refusal in R3, and its run owed is O5.

**From the budget to the tier.** With the box drawn `S` device pixels wide, a site of tier `t` is `S * 3^(t-b) / L` pixels. The reader's resolved tier is the larger of the tier it asked for and the smallest tier whose site is at least `px` pixels. The control shows both when they differ: "Asked: tier 0. Resolved on this screen: tier 1." The kernel then raises the tier further when the blocks number more than `cap` (A.2 step 4) and reports the tier it reached in `info.tier`; the control says which budget decided: "Asked: tier 0. Your budget of 2036 blocks holds tier 1." Station VII is the standing case: side 24 has 13,824 sites, so at the default budget its picture is the 512 blocks of tier `b + 1`.

### B.2 The phase axis: the place in the beat

Fifteen places, `0` to `14`, in three frames of five. The ring is drawn from the kernel's own table: `rd_hopcode(p)` gives the direction and the size of the step that leaves place `p`. The gate compares the table with the paper's list (Definition 1.7: "the beat's fifteen steps are $(1,1)$, $(2,1)$, $(3,2)$, $(2,1)$, $(1,1)$, $(2,1)$, $(3,1)$, $(1,2)$, $(3,1)$, $(2,1)$, $(3,1)$, $(1,1)$, $(2,2)$, $(1,1)$, $(3,1)$").

The reader's place `p` is where in its own beat it looks. In strobe play the page advances one whole beat of the reader's tier between pictures (`15 * 3^(j-b)` steps of the base walk) and always shows place `p`. In step play it advances one step of the reader's tier (`3^(j-b)` base steps) and the handle moves round the ring. For a reader above the base tier the ring is its own beat: one of its steps is three steps of the tier below.

What the place decides, station by station, is in B.3. Two things hold at every station:

- At the faces (places 0, 5, 10) a tier's own walk agrees with its view to third order; elsewhere it does not (A.2). The gap chip is green at a face and amber elsewhere, with its number.
- A read after `m` frames sits at step `5m` of the beat (Definition 1.12). The thirds of station IV hold at the faces and only there.

### B.3 The stations

One station for each movement of the afterword. The paper's own map of movements to statements (`papers/one_walk/one_walk.tex:2243`) fixes which statements a station shows; the gate parses that line and compares.

Marks, in the paper's glyphs and words (`one_walk.tex:29-36`): ✓ proved and checked in Lean 4; ◇ computed; ○ open; △ proved on paper; ‡ follows from the adopted principle. An identification carries ○ and is shown as **identified**, with "Named as", "The test that would confirm it" and "Killed by" quoted from the paper.

For every station: **story** sentences are cut from the movement's own text by leaving words out and adding none (the gate checks each is a subsequence of the movement's words); none is over fifteen words; none holds a digit. **Record** lines hold the statements, marks and numbers. **Reader lines** are the two short lines that say what the reader's tier and place do at this station; `{...}` is filled from a kernel read.

Every scene uses the free walk (`fd_init(L, 1, 0, -1/3, 0)`); the walk's reader, where a station carries one, is K1's.

---

#### I. Cells and Frames

**Paper.** Definitions 1.1 to 1.5 ✓ (Grid, Spin rule, Step, Frame; Proposition 1.4 Steps add ✓), Corollary 2.26 (The core) ✓: one checked statement of 37 conjuncts.

**Kernel scene.** A stack of three instances (tiers `b`, `b+1`, `b+2`) on side 18. Seed: one site lit at `(8, 8, 8)`, a corner of a cell (no odd coordinate), spin up, slot 0, amplitude 1. Play: unit moves (`rd_half`), six to a frame, so every place of Theorem 2.2 is a state. Marks: `mode` slot colour with the box. The cell lines of the box are drawn by the kernel's box lines only; the lattice is read from the marks.

**Reads shown.** Steps taken (`n`), the norm (`fd_norm2`, 1 to `1e-15` a step: `wm2_frame.mjs` printed `1.000000000000000` after every one of 15 steps), lit sites (count of sites with `|psi|^2 > 0`: 2, 4, 8, 12, 14 after the five steps of the first frame, 89 after two frames, 324 after the beat, on sides 18 and 24 alike; on side 18, 729 after two beats and after three, an eighth of the box's 5,832 sites; at every one of these steps the count above the floor of A.2 step 3 is the same number, `wm12_join.mjs` part B).

**Check of "two steps along one direction are one longer step"** (Proposition 1.4): the kernel's unit step taken twice against its double step. On the prototype (`wm9_last.mjs`, `L = 12`, twist `(0.3, -0.7, 1.1)`, random field with entries up to 0.5): 0 differing bytes along z; along x and y the largest difference is `1.11e-16`, one rounding of the projector.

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
Run on the prototype in whole steps (`wm2_frame.mjs`, side 24): `p(n) = (1,0,0), (1,1,0), (1,1,2), (1,2,2), (2,2,2)` in the first frame, then `(2,3,2), (2,3,3), (4,3,3), (4,3,4), (4,4,4)`, then `(4,4,5), (5,4,5), (5,6,5), (6,6,5), (6,6,6)`; the weight at the front halves at every step, `5.000000e-1` down to `3.051758e-5` (`2^-15`) at the beat's end; the lit box is 2 sites each way on every direction after one frame, 4 after two, 6 after the beat: one cell a frame. In unit moves the first frame's places are `(1,0,0), (1,1,0), (1,1,1), (1,1,2), (1,2,2), (2,2,2)`: edge, face, centre, face, edge, corner. The unit-move run needs K3 and has not been run; without K3 the page plays whole steps and the record panel says the centre is the middle of the double step.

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
3. **backward, through the mirror**: the empty box is stepped to place 5; the seed is written; the mirror's inverse is applied (`rd_conj` three times on each branch, since `rd_conj` twice is a change of overall sign; the branches exchanged, and each branch's read sign set to its new role); five steps backward with `order 0`; then the mirror (`rd_conj` once on each branch, the branches exchanged). In operators: `Theta (R T)^-1 Theta^-1`.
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

**Kernel scene, part two: a step of three cells.** A stack on side 18 with `rd_drive(3)` on the base instance and the plain walk on the tier above. Seed: one site lit at `(9, 9, 9)`, the middle site of its block of 27. The driven walk moves it three sites at a step, so it stays on one of the 27 classes of sites, and the reader one tier up is shown a walk of its own that keeps the seed's `1/27` at every step. The gap chip reads the distance between the view of the driven walk and the tier's own walk at every place. The tier-reader explorer's reference program found this map closed to `4.4e-17` to `7.9e-17` for the driven frame; the kernel has no driven step until K4, so on the kernel this is a run owed (F.3 O6) and the scene is behind R7 until then.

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
Drawn: the retained view (both branches, K6 `mode` bit 3) and the needle.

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

**Place.** By the end of a wider reader's beat every reader below it has ended its own (Ruling 2.37 (d) ‡, proved on the tiers' definition). The ring shows the reader's place and, inside it, the place of the tier below.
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
| `docs/holon-draw/reader.mjs` | the host module of the reader kernel tier, shared with `docs/water-cube/` (D.1). One import, `./kernel.js`; runs under Node and in a browser. |
| `docs/holon-draw/checks/reader_checks.mjs` | the checks of the host and the kernel that both pages' gates run (D.1). |
| `docs/holon-draw/kernel_reader_simd.wasm` | the one served copy of `engine/kernel/kernel_reader_simd.wasm`; both gates check the two have one digest. |
| `engine/ci-gates.sh` | one block added (C.10). |
| `.github/workflows/pages.yml` | one step added after "Run the ladder smoke check" (line 64 at this reading): `- name: Run the reader smoke check` / `run: node docs/reader/smoke.mjs`. `docs/**` is already under `paths:` (line 22). |
| `standard/registry/walk.*.json` (six), `conformance/reader/READER_CUTS.md` | the declarations and the text that defines the three cuts (C.11, G). |
| `docs/index.html`, `docs/sitemap.xml` | one list entry and one URL, added when the lead publishes, in the lead's words. |

Existing files used and not changed: `docs/holon-draw/kernel.js` (`loadKernel`: instantiates with no imports, finds the marks through `{ marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' }`, and gives `marks()`, `decode(i)` and `refusal()`), `docs/holon-draw/draw.js` (`createDrawer`, `PARAMS_NEUTRAL`, `PARAM`, `KIND`), `papers/one_walk/one_walk.tex`, `lean/CIRISHolon/BeatNodes.lean`, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`. The water cube's design ran `loadKernel` and the drawer on the lead's prototype in a headless browser (its E11: refusal `null`, WebGL2, 3 draw calls for 444 marks); this design ran `loadKernel`, `refusal()` and the batch split under Node on the same prototype (`wm12_join.mjs` parts D, E, H; five instances in 19 to 41 ms in all).

### C.3 The host module `docs/holon-draw/reader.mjs`

Everything the page and the water cube need from the kernel tier, and nothing drawn. Every function that changes kernel state is a kernel call, except the three pieces of plumbing marked (P), which copy kernel bytes from one instance to another.

```js
import { loadKernel } from './kernel.js';

export const NAMES = {            // the one place a kernel name is written; the water cube's `ABI` table is this one
  // the family's
  init: 'fd_init', setTwist: 'fd_set_twist', setCell: 'fd_set_cell', fieldPtr: 'fd_field_ptr', fieldBytes: 'fd_field_bytes',
  side: 'fd_side', volume: 'fd_volume', norm2: 'fd_norm2', beat: 'fd_beat', beatInv: 'fd_beat_inv',
  marksPtr: 'rs_marks_ptr', markCount: 'rs_mark_count',
  // the prototype's
  hop: 'rd_hop', hopInv: 'rd_hop_inv', phase: 'rd_phase', phaseReset: 'rd_phase_reset',
  // K1 to K7
  reader: 'rd_reader', conj: 'rd_conj', half: 'rd_half', halfInv: 'rd_half_inv', weight: 'rd_weight', drive: 'rd_drive',
  tiers: 'rd_tiers', view: 'rd_view', viewPtr: 'rd_view_ptr', viewSide: 'rd_view_side',
  marks: 'rd_marks', marksInfo: 'rd_marks_info', marksCap: 'rd_marks_cap', auxPtr: 'rd_aux_ptr',
  hopcode: 'rd_hopcode', beats: 'rd_beats',
  // the water cube's own (cube-port.md B3)
  kick: 'rd_kick', mode: 'rd_mode', sideMax: 'rd_side_max',
};
export const KERNEL = { file: 'kernel_reader_simd.wasm', sha256: '', size: 0 };   // the digest and the size are written when the tier ships
export const SITE_BYTES = 96, MARK_BYTES = 52, VIEW_BYTES = 192, INFO_BYTES = 64;
export const SIMD_PROBE = new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);
                                            // cube-port.md B8's bytes; WebAssembly.validate gives true under Node 22 (wm12_join.mjs part C)

export async function sha256hex(bytes)      // crypto.subtle.digest('SHA-256', bytes) as 64 hex digits: the browser's and Node 22's alike
export async function fetchKernel(source)   // URL | Response | bytes -> Uint8Array
export async function check(bytes, { simdOk = WebAssembly.validate(SIMD_PROBE), glOk = true } = {})
                                            // -> null, or the refusal R9 (size or digest), R10 (simdOk false), R11 (glOk false).
                                            //    R9 and R10 are decided before anything is instantiated.
export async function make(bytes)           // -> K, one instance: await loadKernel(bytes, { marksPtrExport: NAMES.marksPtr, countExport: NAMES.markCount })
export function has(K, key)                 // is NAMES[key] a function of this kernel
export function needs(K, keys)              // -> null, or R7 naming the first key this kernel lacks
```

Each instance compiles the bytes again; the kernel is about 11 KB and five instances took 19 to 41 ms in all on the lead's prototype (`wm12_join.mjs` part D, shared machine).

**An instance `K`.**

| member | does |
|---|---|
| `K.k`, `K.x` | what `loadKernel` returned (`marks()`, `decode(i)`, `refusal()`, `memory`); `K.x = K.k.exports`, the raw exports |
| `K.init(L, twist = [0,0,0])` | `fd_init(L, 1, 0, -1/3, 0)`; `fd_set_twist(...twist)`; `rd_phase_reset()`; `K.L = L`; `K.n = 0`; `K.twist = twist` |
| `K.field()` | a `Float64Array` over the current field, `12 * L^3` numbers. Fetched anew at every use: the pointer alternates at every step. |
| `K.step(n = 1)`, `K.back(n = 1)` | `rd_hop(n)`, `rd_hop_inv(n)`; `K.n` follows |
| `K.half(n = 1)`, `K.halfBack(n = 1)` | `rd_half`, `rd_half_inv` |
| `K.place()` | `rd_phase()` |
| `K.read(eps, { theta, every, order, axis = [0,0,0] })` | `rd_reader(...)` |
| `K.table()` | fifteen `{ axis, size }` from `rd_hopcode` |

**Seeds** (each after `K.init`; each writes through `fd_set_cell`):

```js
seed.site(K, x, y, z, spin = 0, slot = 0)                 // amplitude 1 at one site
seed.uniform(K, spinor, slot = 0)                         // spinor = [u_re, u_im, d_re, d_im], normalised; amplitude spinor / sqrt(L^3)
seed.corner(K, b, spinor, slot = 0)                       // b in {0,1}^3; site phase i^(b . x), written exactly; needs L divisible by 4
seed.wave(K, n, spinor, slot = 0)                         // amplitude spinor / sqrt(L^3) times exp(i sum_a (2 pi n_a + twist_a) x_a / L); Math.cos, Math.sin
export const ALONG_COLOUR = normalised [1 + 1/sqrt 3, 0, 1/sqrt 3, 1/sqrt 3]   // the spin along (1,1,1)/sqrt 3
```

**Reads** (sums over kernel bytes; they write nothing):

| function | formula |
|---|---|
| `norm2(f)` | `sum f[i]^2` |
| `inner(f, g)` | `[sum (f_re g_re + f_im g_im), sum (f_re g_im - f_im g_re)]`, that is `<f | g>` |
| `keep(K)` | a copy of the current field (`Float64Array.from`) |
| `echo(start, K)` | `inner(start, K.field()) / norm2(start)` |
| `lit(K)` | the count of sites with `|psi|^2 > 0` (on the pinned one-site seed the count above the floor of A.2 step 3 is the same through 45 steps, B.3 I) |
| `reach(K, seedSite)` | for each direction the largest forward distance in sites, least image, of a lit site from the seed site |
| `front(K, seedSite)` | `{ site: seed + reach, odd: number of odd coordinates of that site, word, rho: |psi|^2 there }`; `word` is `corner`, `edge middle`, `face middle`, `body centre` for `odd = 0, 1, 2, 3` |
| `turn(before, K, slot)` | `0.5 * sum |psi_new - psi_old|^2 / sum |psi_new|^2` over the slot's components, `before` a `keep` taken before the step |
| `kept(K, t)` | from `rd_view(t)`: `{ kept, whole, dropped }`, `kept = sum |a|^2` over the tier's blocks, `whole = fd_norm2()` |

**The stack of tiers.**

```js
export async function stack(bytes, L, twist = [0,0,0])
// -> { tiers: [K0, ..., KT], T, n, seat(), tick(m = 1), back(m = 1), place(t), gap(t), kept(t) }      T = K0.x.rd_tiers()
```
- `tiers[t]` is an instance of side `L / 3^t` with the twist of the base (the twist is a property of the box, the same angle across it at every tier).
- `seat()` (P): for `t = 1..T`: `K0.x.rd_view(t)`, then tier `t`'s field is set from the view's amplitudes (`a_re`, `a_im` of component `c = 3*spin + slot` at block `(X, Y, Z)` to `fd_set_cell(X, Y, Z, spin, slot, a_re, a_im)`), and `rd_phase_reset()` on it. `n = 0`.
- `tick(m)`: `m` times: `K0.step(1)`; `n += 1`; for `t = 1..T`: if `n % 3^t === 0` then `tiers[t].step(1)`.
- `back(m)`: `m` times: for `t = T..1`: if `n % 3^t === 0` then `tiers[t].back(1)`; `K0.back(1)`; `n -= 1`.
- `place(t)`: `Math.floor(n / 3^t) % 15`.
- `gap(t)`: `K0.x.rd_view(t)`; `sqrt(sum |a - own|^2 / sum |a|^2)` over tier `t`'s blocks and components, `own` the field of `tiers[t]`. Refusal R5 when a read or an encounter is on.

**The reader's two branches.**

```js
export async function branches(bytes, L, twist, { theta, every, order, axis, keep })
// -> { plus, minus, n, joint, step(m), back(m), record(), rayDefect(), letGo(), mirror(), retained() }
```
- `plus`, `minus`: instances with `read(+1, ...)` and `read(-1, ...)`; both are seeded alike by the scene.
- `step(m)`: `m` times: `plus.step(1)`; `minus.step(1)`; `n += 1`; then if `keep` is `step`, or `keep` is `frame` and `n % 5 === 0`: `letGo()`. With `keep` `beat` the reader is let go at `n % 15 === 0` only when the scene says so (station IV part one starts a new reader each beat; stations V and VIII do not).
- `record()`: `inner(plus.field(), minus.field())` over `sqrt(norm2(plus) * norm2(minus))`: `[re, im]`.
- `rayDefect()`: `1 - (re^2 + im^2)` of the record.
- `letGo()` (P): if `rayDefect() > 1e-12` return refusal R4 and change nothing; else `joint *= record()[0]`; copy `plus.field()` onto `minus.field()`; return the count of readers let go. (`joint` starts at 1. The page's "joint record" is `joint * record()[0]`.)
- `mirror(inverse = false)` (P for the exchange): `rd_conj()` on both, once (three times when `inverse`); exchange the two instances' roles (`[plus, minus] = [minus, plus]`); set each one's read sign to its new role with `K.read`.
- `retained()`: copies `minus.field()` to `plus.x.rd_aux_ptr()`, so `rd_marks` with `mode` bit 3 draws the mean of the two branches at the reader's tier (K6).
- `back(m)` is refused (returns R4's object with the text "A reader let go cannot be run backward") once any reader has been let go.

**Marks.**

```js
export function marks(K, { cap, j, eps, mode, rhoRef, pxSite, px })
// -> { count, info } | refusal
```
Calls `rd_marks(cap, j, eps, mode, rhoRef, pxSite, px)`. A negative return becomes a refusal: `-2` is R3, any other is R7 with the name `rd_marks` and the code. Then `K.k.refusal()`: when it is not null the result is R12 with its `index` and `why`. `info` is the 64-byte record of K6 decoded: `{ kept, dropped, rest, whole, count, coarse, cut, splits, tier, top, under, records }`.

```js
export function batches(K, params)
// -> [{ kind, count, bytes, coarse, variant, offset: [0, 0, 0], screen: false, params }]
```
One batch for each run of records with one kind (the byte at `+48`), one coarse bit (bit 1 of the byte at `+50`) and one variant byte (`+51`), in the kernel's order. `bytes` is a view over the kernel's memory from `K.k.marks()`, no copy, valid until the next `rd_marks` of that instance. It is `tile()` of `kernel.js` with a run also ending where the coarse bit or the variant changes. The page passes `PARAMS_NEUTRAL` of `draw.js` as `params`; this module does not import `draw.js`. A page that asked for bubbles (K6 bit 4) sets `blend: 'add'` and `castShadow: false` on the batches whose `variant` is `0x30`.

**The reader, the scale, the refusals.**

```js
export const CELL_M = 1.794161e-35, FRAME_S = 5.984677e-44;   // conformance/omega/FRAME_SUMMARY.txt:27-28 (B.1); the water cube's two constants, defined once here
export function scale(j)                  // -> { cells: 3**j, metres, seconds, beatSeconds }
export function window(L)                 // -> T: the largest t with L % 3**t === 0 and L / 3**t >= 2 (18 -> 2; 24, 12, 6 -> 1). The gate compares it with rd_tiers().
export function resolved(jAsked, b, L, boxPx, px)   // the larger of jAsked and the smallest tier whose site is at least px wide
export function parseState(search), formatState(state)   // C.8
export const REFUSALS = { R1: {...}, ..., R12: {...} };   // code, text, lifts: the table of A.3, word for word; the water cube adds its own codes
export function refuse(code, vars)        // -> { code, text, lifts }
```

### C.3a The station table `docs/reader/stations.mjs`

One export of data, `STATIONS`: ten records in the afterword's order. The page and the gate read the same array. Section B is its content; this is its shape.

```js
export const MARKS = { proved: '✓', computed: '◇', open: '○', paper: '△', ruled: '‡' };
                     // the paper's \mkproved, \mkcomputed, \mkopen, \mkpaper, \mkruled (one_walk.tex:32-36)
export const BASE = ['hop', 'hopInv', 'phase', 'phaseReset', 'tiers', 'view', 'viewPtr', 'viewSide',
                     'marks', 'marksInfo', 'marksCap', 'hopcode', 'beats'];     // the NAMES keys every station calls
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
  needs: BASE, wants: ['half', 'halfInv', 'weight'],
  parts: 1, picks: 1, pick: 0,                   // how many parts and picks the scene has, and the default pick (C.8)
  side: 18, place: 0, play: 'step', pace_ms: 600,     // the row of C.8
  status: 'simulated live, on the kernel',       // C.6
  scene: { mode: 4, rhoRef: 1, setup, advance, reads },
}, /* II to X */];
```

**The scene's three functions.**

- `async setup({ bytes, state, part, pick, has }) -> kit`. Builds what the row of C.8 names with `stack(bytes, ...)`, `branches(bytes, ...)` or `make(bytes)`, seeds it and seats it. `kit = { draw, n: 0, part, pick, stack?, branches?, one?, start? }`: `draw` is the instance whose marks are drawn (the base of a stack; the plus branch, after `retained()`; the one instance); `start` is a `keep` of the seed where the scene reads an echo. `has(key)` says whether the kernel has a name of `wants`.
- `advance(kit, state, count, unit = 'step') -> null | refusal`. `count` base steps, forward when positive and backward when negative; with `unit` `'half'`, `count` unit moves (K3). `kit.n` follows in whole base steps. It returns R4 when a let-go is refused, and the page then stops the play and shows the card.
- `reads(kit, state) -> { head, pairs, chips, needle, bars }`. `head` is the line of requirement 14 (section E); `pairs` is `[{ name, value, regime }]` for `#numbers`; `chips` is `[{ id, label, value, tone }]`, `tone` one of `plus`, `minus`, `off`, `face`, `between`; `needle` is `[re, im]` or `null`; `bars` is four numbers or `null`. It changes no state. Where a scene has parts or picks, `scene.mode` and `scene.rhoRef` are functions of `(part, pick)` with the values below.

**What each station calls.** A name of `needs` that the kernel lacks is R7 for the station. A name of `wants` that it lacks leaves the scene running without that part, and the record panel says which part is not shown.

| station | `needs` beyond `BASE` | `wants` | parts | picks | `mode` | `rhoRef` |
|---|---|---|---|---|---|---|
| I, II | | `half`, `halfInv`, `weight` | 1 | 1 | `4` | `1` |
| III, IX | | | 1 | 1 | `4` | `1` |
| IV | `reader`, `auxPtr` | | 2: the reader's record; the group of three | 1 | `12`; `5` | `1/216`; `1/1728` |
| V | `reader`, `conj`, `auxPtr` | | 1 | 2: `0` the run the order control names (run 1 or run 2); `1` run 3 | `12` | `1` |
| VI | | `drive` (part two) | 2: the frame's sign at its corners; a step of three cells | 8 in part one: `pick = b1 + 2*b2 + 4*b3`; default `1`, the corner `(pi, 0, 0)` | `5`; `4` | `1/1728`; `1` |
| VII | | | 1 | 37: `0` to `35` the wells in the order of `nodeCodes` (`lean/CIRISHolon/BeatNodes.lean`, the ten lists of `orbitCodes` one after another); `36` the mode `n = (1, 2, 5)` that is not a well; default `1`, the record's `(7, 5, 5)`, the well at `(pi/3, 0, 0)` | `5` | `1/13824` |
| VIII | `reader`, `auxPtr` | | 1 | 1 | `12` | `1` |
| X | `reader`, `auxPtr` | | 3: the still corner (side 12); the whole bit (side 6); what three hold together (the card of R6 over the still corner) | 1 | `5`; `12`; `5` | `1/1728`; `1/216`; `1/1728` |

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
    <div id="ring"></div><p id="placeline"></p>
    <div id="keep"></div><div id="order"></div><div id="cadence"></div><p id="ownreader"></p>
    <div id="pick"></div>
    <div id="play"></div>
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
  bytes = await fetchKernel(new URL('../holon-draw/kernel_reader_simd.wasm', import.meta.url))
  gl = canvas.getContext('webgl2', { antialias: true }) || canvas.getContext('webgl', { antialias: true })
  drawer = null; if gl: try { drawer = createDrawer(gl, { sphereSegments: 16 }) } catch { drawer = null }   // "no instancing" counts as no WebGL
  r = await check(bytes, { glOk: drawer !== null })
  if r is R9 or R10: show its card; body.dataset.kernel = 'refused'; the telling's sentences and the record panel stay; stop
  if r is R11: show its line in place of the canvas; go on without drawing
  probe = await make(bytes)                           // one instance kept only to ask which names this kernel has
  body.dataset.kernel = 'ready'; state = parseState(location.search); await enter(state.s)

enter(station):
  miss = needs(probe, station.needs)                  // station.needs: the NAMES keys this station calls (C.3a); asked before anything is built
  if miss: show R7's card for this station; keep its record panel; return
  kit = await station.scene.setup({ bytes, state, part: state.part, pick: state.pick,
                                    has: (key) => has(probe, key) })
                                                      // builds the stack or the branches with make(bytes); seeds; seats; kit.n = 0
  if state.n: station.scene.advance(kit, state, state.n)   // a link to an exact state replays from the seed: n base steps, no picture between
  dirty = true

each animation frame (time t):
  if state.play: due = floor((t - t0) / station.pace_ms)        // pace only: how often a move is taken
                 take at most 4 moves this frame: station.scene.advance(kit, state, steps(move)); dirty = true
  if dirty:
    reads = station.scene.reads(kit, state)                     // kernel reads and host reads; no state change
    m = marks(kit.draw, { cap: state.cap, j: state.j - state.b, eps: state.eps, mode: station.scene.mode,
                          rhoRef: station.scene.rhoRef, pxSite: boxPx / kit.draw.L, px: state.px })
    if m is a refusal: show its card; keep the last picture
    else if drawer:
      list = batches(kit.draw, PARAMS_NEUTRAL)
      gl.viewport(0, 0, W, H); gl.clearColor(0.045, 0.075, 0.105, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      drawer.draw(list, vp, { viewport: [0, 0, W, H] })         // no opts.shadow; the depth test is on unless opts.depthTest is false
    write reads and m.info into #numbers, #needle, #bars, #chips, #tierline, #placeline; push the URL; dirty = false
```

- A **move** is the station's play unit at the reader's tier: one step (`3^(j-b)` base steps) in step play, one frame (five of its steps) in frame play, one beat (fifteen: the strobe of B.2) in beat play. The page turns a move into a count of base steps, `steps(move)`, and calls `advance(kit, state, steps(move))`. At stations I and II, with K3 present and the reader at the base tier, a move is one unit move: `advance(kit, state, 1, 'half')`. The buttons "Step" and "Beat" take one step and one beat of the reader's tier whatever the unit. `n` in the URL counts whole base steps; a state in the middle of a double step is linked as the step before it.
- `station.pace_ms` is a constant of the station (600 in step play, 900 in frame and beat play). It sets how often a move is taken when the reader presses "Play"; in the telling the cue of the sentence on the screen decides the moves (C.7). It never changes `cap`, `eps` or `px`; a slow device tells the story more slowly and draws the same marks.
- `kit.draw` is the instance whose marks are drawn: the base of a stack, or the plus branch after `retained()`.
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

**Marks** (the canvas): only bytes the kernel wrote with `rd_marks`: spheres for sites and blocks, twelve lines for the box. Nothing else is ever handed to `createDrawer`.

**Reads** (HTML, driven by kernel reads and the host reads of C.3):

| element | what it shows | from |
|---|---|---|
| `#needle` | a disc with a needle from its centre: angle `atan2(im, re)`, length `sqrt(re^2 + im^2)` of the record; three ticks at thirds of a quarter turn; a faint needle for each reader already let go | `branches.record()` |
| `#bars` | three thin bars and one wide bar, 0 to 1, with ticks at thirds | the shares of station IV part two |
| `#chips` | coloured chips: the eight corners (station VI), the thirty-six wells in ten groups and one grey chip (station VII), the gap chip, the dropped chip | `echo`, `stack.gap`, `kept` |
| `#grid` | thirty-two words of five bits, the sixteen of even parity lit; labelled "counted from the definition, not run" | Definition 1.12 |
| `#ring` | fifteen dots in three groups of five, coloured by direction, the double steps long; the handle at the reader's place; inside it a smaller ring for the tier below | `K.table()`, `stack.place(t)` |
| `#rail` | the long rail of tiers 0 to 127 with the window lit and the paper's landmarks ticked | `scale(j)`, B.1 |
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
| `#budget` | "Blocks at most", "Split a block that drops more than", "Smallest block, in pixels" | `cap`, `eps`, `px`; a redraw, no kernel write |
| `#ledger` | each line: "Step {n}: tier {a} to tier {b}. Kept {kept}, not shown {dropped}." or "Step {n}: re-seated at tier {b}." or "Step {n}: a reader let go; its record {re}." | appended by the page at every tier move, re-seat and let-go |

**The telling's cues.** Every story sentence has one cue, a string in `stations.mjs`; the telling takes the cue when the sentence appears. A comma joins two cues, taken in order. Under `prefers-reduced-motion` a cue's steps are taken at once and the end state is shown. Entering a station, in the telling or by a tap on its dot, sets `part`, `pick`, `keep`, `order`, `cad`, `p`, `b` and `j` to the station's defaults and `n` to 0; a link's own values stand for the station it names.

| cue | does |
|---|---|
| `seed` | the scene's run from its seed, `n = 0` |
| `hold` | nothing changes |
| `move k` | `k` moves (C.5), spread over the sentence's time |
| `to n` | base steps until `n` have been taken since the seed, spread over the sentence's time, a picture after each step of the reader's tier (after each unit move at stations I and II with K3) |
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
| I | 1 `seed` · 2 `ask finer` · 3 `to 1` · 4 `to 2` · 5 `to 3` (the double step along z; two unit moves with K3) · 6 `to 5` · 7 `hold` |
| II | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `seed` · 6 `to 5` (in unit moves with K3) · 7 `panel 3.1` |
| III | 1 `seed, to 5` · 2 `to 10` · 3 `to 15` · 4 `hold` · 5 `tier +1` |
| IV | 1 `seed` · 2 `move 1` · 3 `move 1` · 4 `to 5` · 5 `to 15` · 6 `seed, to 5` · 7 `to 15` · 8 `keep frame, to 15` · 9 `part 2, to 5` · 10 `to 15` · 11 `hold` · 12 `panel 3.2` |
| V | 1 `run 1` · 2 `run 3` · 3 `run 2` · 4 `hold` · 5 `panel 3.3` · 6 `hold` · 7 `hold` |
| VI | 1 `grid all` · 2 `grid bits` · 3 `grid sixteen` · 4 `hold` · 5 `corners` · 6 `panel 2.14` · 7 `panel 3.4` · 8 `panel 4.10` · 9 `part 2, to 15` · 10 `panel 3.6` |
| VII | 1 `pick 13` · 2 `to 10` · 3 `wells` · 4 `hold` · 5 `panel C.3` · 6 `panel 2.15` · 7 `panel 2.33` |
| VIII | 1 `seed, move 1` · 2 `to 15` · 3 `cad frame, to 15` · 4 `card R6, panel 2.29` · 5 `panel C.6` · 6 `hold` · 7 `panel 2.30` · 8 `hold` · 9 `hold` · 10 `hold` · 11 `hold` · 12 `seed` |
| IX | 1 `landmark the cell that holds one unit of information` · 2 `hold` · 3 `landmark the cell, panel 5.23` · 4 `hold` · 5 `rail 127` · 6 `landmark the sky's edge, panel 5.24` · 7 `ask wider, panel 5.9` |
| X | 1 `seed` · 2 `move 1` · 3 `move 1` · 4 `move 1` · 5 `panel X` · 6 `move 1` · 7 `move 1` · 8 `part 2, to 15` · 9 `part 1, move 3` · 10 `part 3` · 11 `stop` |

At station II's sixth sentence the six places are six unit moves; without K3 the cue takes the frame's five whole steps and the record panel says the centre is the middle of the double step (B.3 II). At station VI's ninth sentence, without K4, the card of R7 stands for the sentence's time. At station VIII the card of R6 stands from the fourth sentence to the eleventh (B.3 VIII).

### C.8 The state in the URL

`?s=4&part=1&pick=0&b=0&j=1&p=5&keep=beat&order=tr&cad=step&cap=2036&eps=1e-4&px=6&n=30&play=0&tell=0&dpr=2`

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
| `cap` | `1` to the kernel's `rd_marks_cap() - 12` (`2036` on the family's buffer) | that largest value |
| `eps` | a number `>= 0` | `1e-4` |
| `px` | a number `>= 1` | `6` |
| `n` | steps of the base walk since the seed, `0` to `4500` (a link replays from the seed; at the digest's 3.1 ms a beat on side 18 that is under a second) | `0` |
| `play` | `0`, `1` | `1` in the telling, `0` when looking |
| `tell` | `0`, `1` | `1` |
| `dpr` | `1` to `3` | the device's, capped at 2 |

`formatState(parseState(q))` is a fixed point; the gate checks it. A `j` below `0` or above `127` gives R1 or R2 and the tier stays at that end of the rail. A `j` inside the rail and outside `b` to `b + T` re-seats with R3's card: `b` becomes `j - T` when `j` is above the window and `j` when it is below. Any other key outside its range takes its default. The page writes the URL with `history.replaceState` at every change.

Station defaults:

| station | instances | side | window | seed | walk's reader | place | play |
|---|---|---|---|---|---|---|---|
| I | stack | 18 | 3 tiers | one site at (8,8,8) | none | 0 | step (unit moves with K3) |
| II | stack | 18 | 3 | one site at (8,8,8) | none | 5 | step |
| III | stack | 18 | 3 | one site at (8,8,8) | none | 0 | step |
| IV | branches, then one | 6, then 12 | 2 | uniform along colour's axis; three waves | `pi/60` every step | 5 | step |
| V | branches | 18 | 3 (view only) | one site at (8,8,8) | `pi/60` every step | 5 | one frame |
| VI | one; stack | 12; 18 | 2; 3 | corner mode; one site at (9,9,9) with K4 | none | 5 | frame |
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
| G-W15f numbers | every number in a string the page shows (the members `story`, `lines`, `numbers[].text`, `numbers[].regime`, `refs[].rows` and `status` of `stations.mjs`, the text nodes of `index.html`, the refusal texts of `reader.mjs`; cues, sides, modes and paces are not shown and are not read) (the end pages' rule, `docs/ladder/end_smoke.mjs`: `/(?<![A-Za-z_\d])\d[\d,]*(?:\.\d+)?(?:e[+-]?\d+)?(?![A-Za-z_])/g`, commas removed) occurs in one of: the paper, `OBJECT.md`, `conformance/omega/FRAME_SUMMARY.txt`, `lean/CIRISHolon/BeatNodes.lean`, the kernel tier's results file. Statement numbers and station numbers are exempt by class. | a digit changed in the price |
| G-W1 the beat's list | `rd_hopcode(0..14)` equals the fifteen pairs after "the beat's fifteen steps are" (direction minus one, size) | the table shifted by one place |
| G-W13 the wells | `orbitCodes` and `orbitSign` are parsed from `lean/CIRISHolon/BeatNodes.lean`; the counts are 36, `+1` at 14, `-1` at 22, as Theorem 2.13's text says; the kernel's echo after one beat at each (side 24, with the twist of B.3 VII) equals the orbit's sign within `1e-12` | the twist left out for the eight at `theta` |

**Against the kernel** (the served `kernel_reader_simd.wasm`, instantiated by `reader.mjs`). Values are those run this session on the lead's prototype, with the read applied by the script where K1 is needed; the tier's own gates re-derive them on the shipped kernel, and a bar below is the bar of that record when it differs.

| check | what it does | expected | plant it must convict |
|---|---|---|---|
| G-W0 the kernel | size and sha256 of the served `docs/holon-draw/kernel_reader_simd.wasm` equal those of `engine/kernel/kernel_reader_simd.wasm` and `KERNEL`; every name in `NAMES` is an exported function; 0 imports; `window(L)` equals `rd_tiers()` at sides 6, 12, 18, 24 | | a name in `NAMES` misspelt |
| G-W2 steps make the beat | fifteen `rd_hop(1)` against `fd_beat(1)` | 0 differing bytes | fourteen steps |
| G-W3 the front | one site lit at a corner, side 18: `front().site` after each of 15 steps is the list of B.3 II; `rho = 2^-n` within `1e-12` of itself (printed to seven digits this session); the norm within `1e-14` of 1; the reach 2, 4, 6 after each frame | as listed | the seed at a body centre |
| G-W4 unit moves | the six places of the first frame have `odd = 1, 2, 3, 2, 1, 0`; a unit step twice equals the double step: 0 bytes along z, within `3 * 2^-53 * max|psi|` along x and y (one rounding a projector; `1.11e-16` seen at `max = 0.5`) | | the second half taken backward |
| G-W5 the view | kept shares: uniform `1`; one site `1/27` and `1/729`; a wave equal to `prod ((1 + 2 cos kappa_a)/3)^2` within `1e-12`; `kept + dropped + rest = whole` within `1e-12` | `1.000000`, `0.037037`, `0.001372`, `0.021948`, `0.111111`, `0.829345` | the sum scaled by `1/27` in place of `1/sqrt 27` |
| G-W6 the clock and the gap | free walk, sides 18, 6, 2, direction `(0.36, 0.48, 0.8)`: the gap of tier 1 at step 15 at `r = 0.05` over the gap at `r = 0.0125` lies between 32 and 128, so that its order in `r`, the logarithm to base 4, rounds to 3; along `(1, 0, 0)` the gap at steps 15, 30, 45 is under `1e-13`; inside a frame the gap is above `0.3 r` | ratio `63.5` (`30.724 r^3` and `30.956 r^3`); `3.3e-16` to `4.0e-16` along the grid; `0.36 r` at step 1 | the coarse walk stepped one step late (first order at the frame's end) |
| G-W7 the walk does not depend on the reader | sha256 of the field after 45 steps, with `rd_view` and `rd_marks` called after every step at `j` in 0, 1, 2, `cap` in 1, 64, 2036, `eps` in -1, 0, `1e-4`, 1, against the same run with no such call | equal | a draw that writes one byte of the field |
| G-W8 marks are well formed | `refusal()` of `kernel.js` is null; every record's kind is 7 or 2; `info.count <= cap`; `flags` is 2 on every block above `info.tier` (on all of them when `info.count > 512`) and 0 otherwise; `detail` is the block's tier; the blocks come from tier `T` down in raster order, then the twelve lines in the order of K6; `batches()` returns every record once, in order, split where the kind, the coarse bit or the variant changes | on the prototype, with records written by the script: `7x7:coarse 7x27 2x12 7x7:coarse:v30` (`wm12_join.mjs` part H) | a flags byte of 4 in record 0 (`refusal()` names it, part E); `cap + 1` blocks |
| G-W17 the budget raises the tier | one site lit at `(8, 8, 8)`, side 18, `eps = -1`. With `cap = 216`: `info.tier` is 0 with 14 blocks at step 5, and 1 with 124 blocks at step 15, where 324 sites are lit. With `cap = 2036`: tier 0 through step 45 (729 lit at most). With `cap = 1` at step 15: tier 2, `count` 1, `cut` 7, and `kept + dropped + rest = whole`. Side 24, a well's wave, `cap = 2036`: tier 1 with 512 blocks. | the lit counts are those of `wm12_join.mjs` part B | a writer that cuts at the asked tier (216 blocks of tier 0 at step 15) |
| G-W9 the reader's record | uniform pattern along colour's axis, side 6: kept `cos(p pi / 30)` at every place within `1e-12` (`0.866025`, `0.5`, `0` at 5, 10, 15); fresh each frame `cos^m(pi/6)`; fresh each step `cos^p(pi/30)`; spin up, fresh each frame: R4 at step 5 with defect `1/6`. One site lit, side 24, kept, `pi/60`: `0.885684 + 0.045337 i` after the beat, to six digits | as listed | the angle doubled |
| G-W10 the mirror | one frame, random states on both branches: run 3 against run 2 (B.3 V) under `1e-13`, with and without a twist | `1.3e-16`, `1.4e-16` | no exchange of the branches (`0.5176`); the twist not negated (`1.11`) |
| G-W11 thirds | the group's share `1/3`, `2/3`, `1` at steps 5, 10, 15 within `1e-12` on `(1,2,5)` side 12, `(2,3,7)` side 18, `(5,3,11)` side 24, `(1,0,0)` side 12; every lone share more than `0.05` from `1/3` at step 5; on `(1,0,0)` the group at step 3 is `0.247112` | as listed | the same mode in all three slots |
| G-W12 the corners | echo after one frame at the eight corners equals `(-1)^(b1+b2+b3)` within `1e-12` | | a mode that is not a corner (`|echo| = 0.7627` on `(1,2,5)`) |
| G-W14 refusals | each of R1 to R7 and R9 to R12 fires on its trigger with its code and its text, and changes no kernel byte (R9: one byte of the kernel flipped in memory before `check`; R10: `simdOk` false; R11: `glOk` false; R12: a flags byte of 4 written into record 0) | | the refusals switched off: the gate must then fail (the fence, inverted) |
| G-W16 the page | every id the scripts ask for is in the markup; the viewport line is the one of C.4; no `src`, `href` or `fetch` to another origin; `formatState(parseState(q)) = q` on twelve sample states; every station has one cue for each story sentence, and every cue is in the table of C.7; no `toFixed`, `toPrecision` or `toExponential` on a value that is not a kernel read or the unit scale | | an id removed from the markup |

The gate renders nothing: WebGL is not under Node. A browser run of the page is a step of the build, done by hand and shown to the lead (F.3 O7).

### C.10 The registration text for `engine/ci-gates.sh`

Placed after the block of the end pages (`engine/ci-gates.sh:1086-1093` at this reading) and before the loop over the archive. The message has no double quote and no dollar sign, so a declaration can cite it as a gate.

```sh
# The reader page (docs/reader/): the world model on One walk and the holon contract. Every scene is a
# run of the reader kernel tier. The gate replays the ten stations under Node; it reads
# papers/one_walk/one_walk.tex for every sentence, statement, mark, number and Killed by line the page
# shows, and lean/CIRISHolon/BeatNodes.lean for the thirty-six wells.
#   DEMONSTRATED FAILING CASES: each check carries a planted fault that it convicts in the same run
#   (a word added to a sentence; a mark changed; the beat's table shifted; the coarse walk a step late;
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

### D.1 What this page and the ported water cube share

The water cube's design is `/tmp/claude-0/s/139123152730/scratchpad/design/cube-port.md`. The two designs were written apart. They agree on the frame of the thing and name parts of it differently. First what is already one; then each difference, with one choice.

**Already one in both designs.**

- **The tier.** `engine/kernel/kernel_reader_simd.wasm`, prefix `rd_`, zero imports, unshared memory, a fork of the relational fragments. The lead's four prototype exports are used as they are; each design ran fifteen `rd_hop(1)` against `fd_beat(1)` and found 0 differing bytes.
- **The regime.** The free walk, `fd_init(L, 1, 0, -1/3, 0)`.
- **The reduce.** 27 to 1, factor `0.19245008972987526`, stacked; `W` is the fine norm of the block; what the reader keeps is `|a|^2 <= W`.
- **The marks.** The 52-byte record with the kind byte written by the tier itself (the family's `fd_scene_marks` leaves kind 0, which the drawer's decode refuses: cube-port.md E2), read through `loadKernel` of `docs/holon-draw/kernel.js` with `{ marksPtrExport, countExport }`, and handed to `createDrawer` untouched. Both pages give the drawer nothing else.
- **One adapter table** for kernel names in the host (`ABI` there, `NAMES` here).
- **The cell and the frame** in metres and seconds from `conformance/omega/FRAME_SUMMARY.txt:27-28`.
- **The gate's shape.** A Node gate with a plant for every check, and one block in `engine/ci-gates.sh` of the same form.
- **The reader.** The cube's "Reader sees" is the tier `j`; its "Reader's budget" is `cap`; its phase strip is the place `p`; its "Reader reads: at its own frame ends" is the tier clock of A.2. The cube carries no reader of the walk's own (no `keep`, no `order`): it runs the walk with no read.

**Where the two designs differ, and the one choice this design is written to.** The kernel tier's own SPEC governs names; each row is a choice for the lead and the tier's architect, with its reason.

| # | thing | cube-port.md | this design | the one choice | reason |
|---|---|---|---|---|---|
| 1 | the mark writer | `rd_marks(budget, tier, paint)` | `rd_marks(cap, j, eps, mode, rho_ref, px_site, px)` (K6) | the second. The cube's call becomes `rd_marks(budget, max(tier, 0), -1, 54, 1, 0, 0)`. | one allocator in the kernel; the seven arguments hold the three |
| 2 | "what fits its budget" | `tier = -1`: the smallest tier whose lit blocks fit the budget | every call: past the cap the tier is raised (A.2 step 4) | the second; the cube's `-1` is `j = 0` | the same rule, with no special value |
| 3 | an asked tier that does not fit | the heaviest `budget` blocks are drawn, heaviest first, and the drawn share is reported | the reader is shown the next tier whole and is told | the second. The cube's row `h-drawn` then reads the resolved tier; its W-04 "ball radius non-increasing" becomes "raster order inside a tier"; W-12 keeps its tier expectations. | coarse on conserved totals; no sort in hand-written WebAssembly; a block keeps its place in the list from one picture to the next |
| 4 | what shows the dropped share | a pale bubble (`sqrt W`) round a ball (`sqrt kept`), additive | the block's colour mixed toward grey by `D / W` | both, by `mode` bit 4 | two pictures of one number. If the lead picks one for both pages, the other is not built. |
| 5 | the radius | linear in amplitude against the heaviest block | by binary order of the mean norm a site against `rho_ref` | both, by `mode` bit 5 | this page must show the front at `2^-15` of the seed; linear in amplitude that dot is `2^-7.5 = 0.0055` of the largest radius |
| 6 | the colour | heading | slot colour, or phase hue | three values of `mode` bits 0-1 | on the free walk the slot never changes, so the cube paints heading; this page's stations read phase |
| 7 | the reads after a draw | five exports: `rd_tier`, `rd_lit`, `rd_drawn`, `rd_kept_share`, `rd_drawn_share` | one 64-byte record, `rd_marks_info()` | the record. `rd_tier = tier`; `rd_drawn = count`; `rd_lit = count + cut`; `rd_drawn_share = (kept + dropped) / whole`; `rd_kept_share` is the host read `kept(K, t)`. | one export, twelve numbers, one identity to gate |
| 8 | the buffer's size | `rd_marks_max()` | `rd_marks_cap()` | `rd_marks_cap` | one number. On the family's 2048 records the largest budget with the box is 2036 blocks; the cube's default of 2,048 balls needs the larger buffer its open question 4 asks for. |
| 9 | the highest tier | `rd_tiers()` | `info.top`, `rd_view_side(t)` | `rd_tiers()` (now in K5), and `top` in the record | taken from the cube's design |
| 10 | the coarse flag | on every ball when more than 512 are written | on blocks above the reader's tier | both conditions (K6 run 1) | the flag picks the drawer's lighter sphere, and both are reasons to |
| 11 | the box's lines | width `0.004`, colour `143, 176, 199`, between balls and bubbles | width `0.002`, grey, first | the cube's width and colour, after the blocks (K6 run 2) | that line was seen drawn (cube-port.md E11); this page's stage is dark as the cube's is (C.4) |
| 12 | batches | `tile()` of `kernel.js`, the lines keeping two sphere runs apart | a split in the host | `batches()` of `reader.mjs` (C.3) | `tile()` merges two sphere runs that touch (`wm12_join.mjs` part H), so with it the record order would carry meaning |
| 13 | the tag | site index plus one | block index | index plus one | `0` then means no block: the lines |
| 14 | the served kernel | `docs/water-cube/kernel_reader_simd.wasm` | `docs/holon-draw/kernel_reader_simd.wasm` | one copy under `docs/holon-draw/`; both pages fetch `../holon-draw/kernel_reader_simd.wasm` | one digest pin; the two pages cannot come to run different tiers |
| 15 | the host module | `docs/water-cube/cube.mjs` holds the pin, the boot and the names with the cube's scenes | `docs/holon-draw/reader.mjs` | `reader.mjs` holds `KERNEL`, `NAMES`, `SIMD_PROBE`, `sha256hex`, `check`, `make`, the steps, the seeds, the view, `marks`, `batches`, the scale and the refusals. `cube.mjs` keeps the cube's scenes, its `kick` and `mode`, its HUD reads, `legendRGB` and `fmt`, and imports the rest. | the brief asks for one host module; the half that is the cube's alone stays the cube's |
| 16 | the checks' names | `W-01` to `W-14` | `G-W0` to `G-W17` | each gate keeps its own. Four checks are one text in `docs/holon-draw/checks/reader_checks.mjs`, run by both: the digest and the exports (`W-01`, `W-02`; `G-W0`), fifteen steps make the beat (`W-06`; `G-W2`), the field does not depend on the reader (`W-09`; `G-W7`), the marks are well formed (`W-04`; `G-W8`). | one text for each shared check |
| 17 | the viewport | zoom allowed | zoom locked | zoom allowed (C.4) | a reader can enlarge the page; only the canvas takes `touch-action: none` |
| 18 | a missing export | a build fault: the gate is RED, and there is no fallback | R7 on the station that needs it | both: G-W0 is RED on any missing name, and R7 is what a reader is shown if such a kernel is ever served | the gate keeps it from shipping; the page still names what it lacks |

**What stays apart.** The cube's `rd_kick` and `rd_mode`, its water rows and its owed lines are its own; this page has no water, no atom and no viscosity on it. This page's K1 to K4 and K7, the stack of tiers and the reader's two branches are its own; the cube has no afterword and carries no reader of the walk. Neither links the other as part of its content. A foot link is the lead's choice.

**Where the module lives.** One copy under `docs/holon-draw/`, because the pages are served from `docs/` and a page cannot import from `engine/`. `docs/holon-draw/` is today a byte copy of `engine/crates/holon-draw/web/` for `draw.js`, `kernel.js` and `text.js`, with no gate on the copy (`engine/ci-gates.sh` names neither directory). `reader.mjs` belongs to the kernel tier and not to the drawing crate, so it has no twin under the crate; the kernel's own Node gates import it from `docs/holon-draw/`.

### D.2 What the ladder page keeps that this model does not use

| the ladder keeps | this model |
|---|---|
| the Rust engine `holon_draw_ladder.wasm`, its `hl_*` exports and its scenes in Rust | no Rust in the browser; the kernel is the only engine |
| `docs/ladder/tier.js`: the relay of the Rust ladder's calls to kernels in eight slots, with digests | no relay: the page calls the kernel through `reader.mjs` |
| the zoom axis `z = log10` of metres, 24 rungs, 24 joins, each rung's `draw.span_z` and `draw.rung`, checked by `holonc.py --ladder` against `rungs_dump` | the zoom axis is the tier `j`, a count of 27-to-1 maps; metres are a second line of labels; no `draw.rung` |
| rungs above and beside the walk: atoms, water, the drop, the sea, Earth and Moon, the solar system, the galaxy, the cosmic web; catalogue, measured, wager and illustration rungs | none of them: only what One walk states |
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
3. **One allocator: fine where the reader resolves, coarse on conserved totals elsewhere, the remainder reported.** `rd_marks` (A.2, K6): blocks split down to the reader's tier where they drop more than `eps`; elsewhere a block is drawn whole on its `W`, which sums to the walk's conserved norm; `rest` is reported; `kept + dropped + rest = whole` is gated (G-W5). Past `cap` the reader is shown a wider tier whole and is told (A.2 step 4; G-W17).
4. **The reader's frame changes allocation, never existence or physics; physics is byte-identical at every cap.** A.2 "What stays the same"; G-W7 compares digests of the field over `j`, `cap`, `eps`. `keep` and `order` are the walk's own reader and are labelled as a different walk (C.7).
5. **Every change of detail is a ledgered transition with a posted price, and the bank restores exactly.** Every tier move, re-seat and let-go is a line of `#ledger` with the kept and dropped shares at that step. The bank is the finest field, which no draw touches: G-W7 also draws tier `j`, moves to `j + 1` and back, draws tier `j` again and compares the mark bytes.
6. **Whole-only readouts add the bank back.** The norm on the page is always `whole = fd_norm2()`, the same at every tier, beside kept, dropped and rest.
7. **What stays fine is decided by a measured defect, not distance.** A block is split by its measured `D` against `eps * whole`. No distance from the camera enters: `px` is tested against the width of a block of that tier on the screen, one number a tier.
8. **A coarse holon runs its own closed law `h`, jumped over `n` frames.** The stack: tier `t` is the same walk on its own sites, one step for `3^t` steps below (`stack.tick`). The gap chip is its realised cost against the view.
9. **Each tier states carried, dropped with price, the +1, window; a closed uncarried block is a sector; the procedure repeats, the law does not.** On the tier line's record: carried, the twelve numbers a block; dropped, `D` with its share; the +1, what the finer reader adds, shown by the witness pair of the tier-reader REPORT (two sites of one block, equal views before, `|a1 - a2| = 0.136713` after one beat); window, the tier's frame ends for long waves, third order, with its regime. Owed: the `tier` standing with its price, `carried_by` and measured window in the declaration (F.3 O8); until then `walk.tier` is a `rung` with a closure certificate.
10. **Price, rent and realised cost are named apart; a renderer takes both.** A.2's table: dropped, gap, rent, three chips with three names. The page's reader states `px` and `eps`.
11. **Outside its certified scope a tier refuses by name and names the gate; a fence states its debt.** A.3, R1 to R12, each with `lifts`; G-W14 fires each and convicts the gate with the refusals switched off.
12. **A generated scene carries a section law and a match to a frozen reference; decoration is labelled; a `generated` step's motion is animation.** No scene is generated: every step is `computed` by the kernel or `static` (the word grid, the rail's landmarks). The 240 ms fade between two computed pictures is the only motion the kernel does not compute, and it runs only across a `function` join. Nothing is drawn as decoration.
13. **A cross-fade is honest only where the coarser picture is a function of the finer one.** Fades only inside the window, where `walk.view` is a `function` of `walk.field`. A change of station is a cut, and a re-seat changes labels and no picture (B.1).
14. **The reader's phase is part of every read.** The head line of `#numbers` at every station: "Step {n}, place {p}, beat {beats}, {keep}, {order}, {cadence}". The pair schedule of the family is not used: the page runs the free walk (theta 0) and says so in the foot.
15. **The budget is an input the host states, never a measured frame time.** `cap`, `eps`, `px` come from the URL and the panel. `pace_ms` sets how often a move is taken and changes none of them (C.5).
16. **Every number carries its regime.** Every number in `stations.mjs` has a `regime` string shown beside it; every kernel read is shown with its box, seed, tier and place. There is no viscosity on this page.
17. **The paper supplies the phase half only; the acuity half comes from `OBJECT.md`, SCAFFOLD and ACUITY-B.** The foot says it in one sentence: "The beat, the read and the reader are the paper's. That a wider reader is shown a view with a price is the holon contract's." The tier's clock is Ruling 2.37 (d) ‡; the view, the price and the refusals cite `OBJECT.md:34-45`, `:112`, `:261`, `:303`.

---

## F. What was run, what was not, and what is owed

### F.1 Run this session

All under `nice -n 19`, Node 22, one thread, each under two seconds. Scripts in `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/`. They read the lead's `proto.wasm` and the shipped `kernel_relational_simd.wasm` and write no file. Where a check needs the read (K1) or the mirror (K2), the script applies it to the prototype's field; the kernel tier is to do it itself.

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
- K1 to K7 do not exist in a kernel. Unit moves (K3) and the step of three (K4) were not run on a kernel in any form; the read (K1) and the mirror (K2) were run as script arithmetic on kernel fields.
- The allocator (K6) and the view (K5) were not built; the view's numbers come from a script's reduce over kernel fields.
- The page, the host module and the gate were not written.

### F.3 Runs owed

Each is a run with what it reads. The staked ones belong under the kernel tier's campaign (the lead's baseline: bridges C10 to C12, campaigns 148, 27, 44, with the next unused number 149).

- **O1. The read under the tier map.** The paper's read (K1) on the fine walk, viewed one tier up, against the wider walk with its own read: does a wider reader's own walk with a read exist, and at what angle. Lifts R5.
- **O2. A reader let go on a pattern the read turns.** The exact carriers named by the read-walk explorer: `2^t` fields for `t` let-goes, or a mode tier. Reads Computation C.6's first sentence on the kernel. Lifts R4.
- **O3. The meeting on the kernel.** Two walkers with two readers, and three with three, under the meeting rule of the registration behind C.6, on the box of three. Reads `J_1`, `J_2` and the three-walker record on a kernel tier. Lifts R6 and gives station VIII its scene.
- **O4. The block's origin.** Every view here has its blocks at origin `(0, 0, 0)`; the tier-reader explorer ran no other.
- **O5. A window of four tiers.** Side 54 (54, 18, 6, 2; about 30 MB for two buffers by the tier-reader REPORT) and the gap law over three maps; with it, a posted price for a view three tiers above a base. Widens by one tier the window R3 names.
- **O6. The step of three on the kernel.** K4, then the view of the driven walk against the wider walk at every place (the reference program's `4.4e-17` to `7.9e-17`, on a kernel).
- **O7. The page in a browser,** on a phone and on a wide screen, shown to the lead before any publication.
- **O8. The tier's price.** What a consumer loses when the wider tier's own walk stands in for the view, with a standard error and nulls, so that `walk.tier` can stand as a `tier` in the register.
- **O9. Unit moves on the kernel.** K3, then G-W4 with its derived bar.

The price `0.0205139` is not a run owed by this page: it is Computation C.3's, and its closed form is decided by the registered computation (campaign 128).

### F.4 The build, as a list of tasks

1. The lead picks the directory name and answers the open questions returned with this design.
2. The kernel tier ships with K1 to K7 (or the page ships in stages: with the prototype's four exports and K5, K6, K7, stations I, II, III, VI part one, VII and IX run; K1 and K2 add IV, V, VIII and X; K3 and K4 add the body centre and the step of three). A station whose export is missing shows R7.
3. Write `docs/holon-draw/reader.mjs` and `docs/holon-draw/checks/reader_checks.mjs`; run G-W0, G-W2, G-W7, G-W8, G-W17. The water cube's `cube.mjs` imports from it (D.1 row 15).
4. Write `docs/reader/stations.mjs` from section B; run G-W15a to G-W15f, G-W1, G-W13.
5. Write the kernel checks of `docs/reader/smoke.mjs` with a plant for each; run the gate whole.
6. Write `docs/reader/index.html` and `docs/reader/page.mjs`; run G-W16; run the page in a browser (O7).
7. Write the six declarations and `conformance/reader/READER_CUTS.md`; `holonc.py --write`, `--check --vectors`; the end pages' gate.
8. Add the block of C.10 to `engine/ci-gates.sh` and the step to `.github/workflows/pages.yml` (C.2); run the gates of every file touched.
9. Show the lead the page, the gate's output and the diff. The sitemap line and the publication are on the lead's word.

---

## G. The draft declarations, as checked

The six statements below are the files `walk.*.json` of `/tmp/claude-0/s/139123152730/scratchpad/work/world-model/registry/`, copied here by a program, byte for byte. Beside a copy of the 76 statements of `standard/registry/` they compile, from `engine/`, with `HOLONC_REGISTRY_DIR` set to that directory and nothing written (`python3 -B ../standard/tools/holonc.py`), to "registry: 82 declarations; 67 hold, 15 pending, 0 fail". The register alone gives "registry: 76 declarations; 61 hold, 15 pending, 0 fail", so the six hold; the fifteen pending are the register's own (`cosmos.first_frame_shake` and fourteen `twin.*`). Both lines were printed again after the last edit of this document.

Four members change when the build writes them into `standard/registry/`:

1. `walk.field` `step.engine`: the stand-in `engine/kernel/kernel_relational_simd.wasm` becomes `engine/kernel/kernel_reader_simd.wasm`.
2. `walk.tier` certificate `evidence`: the stand-in gate message becomes the message of C.10, `reader page runs (ten stations on the kernel, the paper's words and marks, refusals fired, plants convicted)`.
3. The three cuts' `definition`: the path `papers/one_walk/one_walk.tex` with the paper's digest becomes `conformance/reader/READER_CUTS.md` with that file's digest, so an edit of the paper does not unpin the cuts.
4. Every `stated.quote` and `basis.quote` is checked by the compiler against its file at build time; a quote under 30 characters is refused.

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
