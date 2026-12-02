# SCAFFOLD: the physics is the graphics

*S0, drafted 2026-12-01 for the lead's review. No code moves until this is read. The lead's
direction, the same day: "goal is to make the physics the graphics", "build and certify", an
engineering approach to the values, "target is pure WASM", written directly in the assembler
"since we have the actual dynamics".*

## 0. The one rule

There is no renderer beside the simulation. A frame is a consumer with a budget. One allocator
spends that budget on which holons run fine and which are carried coarse. Each tier advances
its carried state and writes that state out as draw records. What is on the screen is the
carried state, and every change of detail is a transition with a posted price.

## 1. What we already have

| piece | where | what it gives the scaffold |
|---|---|---|
| The rule | `OBJECT.md` ("Why the viewer's frame sets every budget") | A holon is simulated as finely as its reader's frame resolves and no finer |
| The allocation law, measured | `crates/holon-render/src/acuity.rs`; `conformance/water_observatory/ACUITY_B_RESULTS.md` | Unobserved atoms move as one composite on conserved totals. On the staked 64-atom lattice: 3,153,920 of 4,128,768 pairs skipped (76.4 %), observed atoms off by 0.0176 bohr, momentum residual 2.242e-13, 56 ledgered transitions, `work.acuity` +8.048e-3 Ha |
| The executable holon | `crates/holon-runtime` (`Operator`: `project`, `reconstruct`, `advance`, `clock`, `totals`) | The tier contract, already exercised by rigid water |
| The pixel as acuity | `crates/holon-draw/src/ladder.rs` | Zoom `z` is log10 of metres per device pixel, from -38 to 24; each rung has its own unit and origin, so precision is relative at every scale |
| The draw record | `crates/holon-draw` (`Instance`, 52 bytes; `Tile`; thirteen kinds on two browser backends) | One fixed record a tier can write directly; `Frame::digest` compares two renderers before a pixel is drawn; a tagged mark is never dropped |
| A draw allocator behind one interface | `crates/holon-draw/src/alloc.rs` (`Ring`, `Bits`) | Nearest first against most read per unit of work |
| Zoom arithmetic | `crates/holon-sandbox/src/tier.rs` | One arena spans 9.63 decades at most (6.42 for a dense 3D scene) |
| Bit identity, native against wasm | `crates/holon-render/tests/wasm_law.rs`, `docs/workbench/law_probe.json`, `tools/portability_check.mjs` | The page's value is pinned equal to the bit against the native referee |
| The reduction law | `crates/holon-chem/src/vecspace.rs` | A fixed order of summation, so host and device agree in every bit |
| Device class | `crates/holon-device` | The class is part of the artifact; mixed classes are refused |
| Step cost on the wasm target | `tools/wasm_step_cost.mjs` | Step time, and whether linear memory ever grows |
| Integer scene generation | `crates/holon-scene` | Integers only, bit-identical by construction |
| Dynamics with tests | `holon_closure::walk`, `holon_closure::frame`, `holon_render::tip3p`, `ciris_sim_core::ambient`, `ciris_sim_core::gravity` (on `sim/cosmos`), `holon-lattice`, `holon-chem` | The laws the kernel will carry |
| Tooling on this box | `wasm-tools`, `wasmtime`, `node` | Assemble, validate and run a text module with no compiler in the path |

Four mechanisms answer the acuity question today and share no code: the atom law in
`holon-render`, the mark allocator in `holon-draw`, the branch budget in `holon::acuity`, and
the ladder arithmetic in `holon-sandbox`. The Rust build of the ladder page is 1,391,182 bytes
and of the workbench 661,454 bytes.

## 2. The target: one hand-written WebAssembly kernel

The engine that ships is one module written in the WebAssembly text format and assembled by
`wasm-tools parse`. It is edited directly. The Rust crates stay as the REFEREE: they are where
each law was derived, staked and tested, and every kernel routine is pinned to its referee bit
for bit.

This works because the dynamics are known. A compiler is needed when the program is still
being discovered; a kernel whose every routine has a tested referee can be written to the
referee's own operation order and checked by equality.

**The arithmetic regime** (part of the artifact, as the device class is):

- Core `f64` and `i64` instructions and fixed-width `v128` SIMD. These are deterministic on
  every engine.
- No relaxed SIMD. Its results depend on the hardware by design, fused multiply-add above all.
- No NaN reaches a certified value. NaN bit patterns are the one nondeterminism in the core
  instruction set; the kernel refuses (returns a sentinel) before it produces one.
- No imports. The module takes nothing from the host: no `Math.sin`, no clock, no allocator.
  A transcendental function is one kernel routine with one Rust mirror.
- Memory is a fixed layout declared in the module. It never grows.
- The reduction law holds: block partials in order, then the partials in order. A `v128` lane
  is a fixed position in that order.
- Wasm 3.0's tail calls and multiple memories are allowed. Memory64 is not used; a rung's
  state is relative to its own origin, so 32-bit offsets are enough.

**Two device classes** (`holon-device`: the class is part of the artifact):

- **The kernel, WebAssembly.** It owns every certified value, the ledger and the allocator.
  WebAssembly is chosen because its specification fixes `f64` results bit for bit on a phone,
  a browser and a native runtime. It is slower than native code, its SIMD stops at 128 bits,
  and the browser's compiler still picks the machine instructions; hand-writing controls
  layout, operation order and size, and makes the shipped artifact its own source.
- **The GPU, WebGPU compute.** Bulk stepping and drawing. Shader floats are not bit-exact
  across drivers (measured here: `3.033e-15` agreement with 91.0 % of entries differing
  bitwise), so the GPU produces a certified value only from INTEGER arithmetic, where it is
  bit-identical by construction.

**The exact rung.** The cell tier has a second carrier with no floats in it: the Hadamard
coin, amplitudes as integers `m` with the true amplitude `m / √2^(t+1)`. It is the same on
the kernel and the GPU in every bit, and its norm is a power of two checked by equality. It
covers coins whose entries lie in that ring; the float carrier covers the rest.

**Acuity in time.** A holon at human scale spans about `1e42` frames per drawn frame. What
runs in real time is each tier's coarse law, jumped in closed form over any number of frames;
cells are stepped only while a pixel resolves them. `frame(n)` takes `n` frames at once.

## 3. The kernel

**Linear memory, fixed regions:**

| region | holds |
|---|---|
| header | the regime word, the frame counter, the budget, the camera (`z`, focus, rung) |
| tier table | per tier: its unit, its origin, offsets of its state, and four function indices |
| state | per tier, structure of arrays, `f64` in the tier's own unit |
| bank | what a coarsened holon set aside (internal relative velocities, the dropped sector) |
| ledger | one row per transition: tier, holon, direction, the quantity moved, the price |
| marks | 52-byte `Instance` records, per tile and kind, ready for one upload each |
| tables | declared and derived inputs as data segments, each with its digest |

**Exports, the whole surface:**

| export | does |
|---|---|
| `frame(dt)` | allocate, step every live tier, write marks; returns the mark count |
| `set_view(z, x, y, w, h)` | the consumer declares its frame in device pixels |
| `set_budget(marks, work)` | the consumer declares what it can spend |
| `pick(x, y)` | which tagged holon is under a point: exactly one or none |
| `digest()` | folds the mark bytes and the ledger |
| `memory` | the host reads marks and ledger in place |

The host is a loop that calls `frame`, uploads the mark region and issues one instanced draw
per tile and kind. It holds no state and computes nothing.

## 4. The tier contract

Each tier is four routines reached through the function table, and a price:

| routine | does | the `Operator` method it replaces |
|---|---|---|
| `step(dt)` | advances the carried state | `advance` |
| `coarsen(h)` | hands the holon's conserved totals to the tier above, banks the rest, posts the transition | `project` |
| `refine(h)` | re-enters from above, restores the bank, posts the transition | `reconstruct` |
| `marks(h)` | writes the carried state as `Instance` records about the rung's origin | none; this is the new one |
| `price(h)` | what the frame loses if this holon is coarse, in the allocator's unit | `clock` and `Cost` |

`marks` is one pass from `f64` in the tier's unit to `f32` about the rung's origin. No tier
keeps a second copy of its state for drawing.

## 5. One allocator

The allocator is given, per holon, its price and its work, and the frame's budget. It returns
the fine set. It replaces the four mechanisms of §1. The pixel is its measure: a holon smaller
than a pixel has nothing a frame can read, so its price is zero and it is carried coarse.
Every membership change goes through `coarsen` or `refine` and lands in the ledger, so the
energy the frame cost is a column that balances.

## 6. Certification

A value is certified when four things hold, and all four are checked by a gate that runs
without a browser (`wasmtime` and `node`):

1. **Bits.** The kernel routine's output equals the Rust referee's, bit for bit, on the
   staked scene at every frame. The pin is a file both sides read, as `law_probe.json` is.
2. **Ledger.** Every transition is posted and the columns balance.
3. **Marks.** The digest of the mark region equals `holon-draw`'s `Frame::digest` of the same
   scene packed by the referee.
4. **Cost.** Step time and module size are measured and recorded beside the value.

## 7. S0: the stake, cells and photons

**Scope.** The scaffold is built from the bottom rung up, and the bottom rung is the frame's
own walk: space as cells, time as frames, each frame a read half and a travel half
(`holon_closure::walk`, the referee). S0 is the kernel skeleton of §3, the contract of §4, the
allocator of §5, and this one tier with its one transition. The binding contract, to the
byte, is `engine/kernel/SPEC.md`.

- **The cell tier, fine.** Two amplitudes per cell, a right-mover and a left-mover. The read
  mixes them by the coin (`a = cos θ`, `b = sin θ`); travel moves each one cell.
- **A photon** is the walk at `a = 1`: the read changes a sign and nothing else, so no
  rounding ever occurs. Light moves one cell every frame.
- **A massive particle** is the walk at `a < 1` (the referee's `COIN_A = 0.9`): the read turns
  movers into each other, and the packet spreads slower than light.
- **The transition, cells to a packet.** When a cell is smaller than a pixel the frame cannot
  read amplitudes. The holon is carried coarse on its totals, and its density per pixel is the
  limit law of the walk itself (Konno), whose cumulative is closed:
  `1/2 + (1/π) atan(b x / sqrt(a² − x²))` in `x = j/t`, with second moment `(1 − b) t²`. A
  coarse frame costs one evaluation per pixel and advances any number of frames at once. The
  amplitudes go to the bank; `refine` replays them to the present.
- **The exact carrier** of §2, 60 frames on 121 cells, on the kernel and on the GPU.

The scenes: 601 cells, one particle at the centre, 300 frames, once as a photon and once at
`a = 0.9`; and the zoom script (100 frames at one cell per pixel, 50 at two, 50 at eight, 100
at one).

| gate | passes when |
|---|---|
| K1 bits | every amplitude equals the referee's bits at frames 1, 2, 3, 150 and 300, and the norm, second moment and reach at every frame, for both coins |
| K2 light | the photon's reach is exactly `t` at every frame and its norm keeps its frame-0 bits; at `a = 0.9` the reach never passes `t` |
| K3 the coarse law | at `a = 0.9`, frame 300, the fine walk's second moment over `t²` is within 2 % of `1 − b` (the referee test's own bound); the kernel's `atan`, cumulative and bin masses equal the Rust mirror's bits |
| K4 the ledger | the zoom script posts two rows, one coarsen and one refine; at its end the amplitudes equal the never-coarsened run's bits |
| K5 marks | the mark bytes equal the referee's (`Instance::pack_as`) after every frame of both scripts; the tagged holon mark is in every frame |
| K6 nothing from the host | `wasm-tools` reports zero imports; memory is 4 pages before and after |
| K7 the regime | the module validates with relaxed SIMD and SIMD disabled; no pinned value is a NaN |
| K8 cost, measured both ways | step time and byte size of the hand-written kernel beside the same routines compiled from the referee by `rustc` and optimised; both recorded |
| X1 the exact norm | the integer norm equals `2^(t+1)` at each of the 60 frames |
| X2 exact bits | the kernel's 484 integers equal the Rust mirror's at every frame |
| X3 the second device class | the GPU's 484 integers at frame 60 equal the kernel's |

**Plants, each must turn its gate red:**

| plant | gate |
|---|---|
| the four-square sum of the norm taken as `(r² + r²) + (l² + l²)` instead of left to right | K1 |
| the travel half moves a mover two cells | K2 |
| the coarse law given the wrong coin | K3 |
| one transition not posted; the bank not restored | K4 |
| one tagged mark skipped | K5 |
| one `Math` import added | K6 |
| one `v128` instruction added | K7 |
| the exact read written as `r' = r + l`, `l' = l − r` | X1 stays green, X2 red |
| one exact product not widened before the sum | X1 |

**Amendment, before the run (2026-12-01).** The K1 plant first written, "the two operands of
the coin's sum swapped", cannot turn any gate red: IEEE addition is commutative, so the
swapped sum has the same bits. It is replaced by a reassociation of the four-term sum, which
does change bits. No gate has been run against a pin.

**Amendment, after the first gate and plant run (2026-12-01).** First run: gates 9 of 9; plants 9 of 10 red as named. The plant "the bank not restored" left K4 green, because `coarsen` copied the cells to the bank and left them in place, so `refine` had nothing to restore: the bank was untested. The kernel is changed, not the gate: `coarsen` now zeroes the cells after banking them (a coarse holon carries no cells), so `refine` must restore them. The gates and all ten plants are rerun on the changed kernel.

**Branches, one per outcome:**

- (a) K1 to K7 green and the hand-written kernel is no slower than the compiled one: the
  kernel is the engine, and S1 builds on it.
- (b) K1 to K7 green and the compiled routine is faster: the kernel keeps the hand-written
  layout and surface, and that routine's body is taken from the compiled output, pinned the
  same way.
- (c) K1 cannot be held by hand: routine bodies are generated from the referee, and the
  hand-written part is the layout, the tier table and the frame loop.

## 8. The scaffold after S0, rung by rung upward

Each step adds one rung and certifies it by §6 before the next begins. A rung whose law the
engine has not derived enters on a DECLARED table and is drawn from it.

| step | rung | fine law | enters as |
|---|---|---|---|
| S0 | cells and photons | the walk, one axis | derived |
| S1 | cells in three axes | the three-axis walk (`holon-unify`, LORENTZ1's referee) | derived |
| S2 | charge and the links | the gauge links on the walk (`holon_unify::links`, LINKS-1: confinement, exact singlets) | derived on a chain |
| S3 | hadron, nucleus | proton, neutron, the nuclei: mass, charge, spin, radius | DECLARED |
| S4 | atom | exact cores and the derived force law (`holon-chem`); the atoms-to-composite transition of ACUITY-B, its numbers held to the bit (3,153,920 of 4,128,768 pairs skipped, 56 transitions) | derived |
| S5 | molecule, fluid element | `tip3p`, the measured handoff (`replace0`), the staggered chart | derived |
| S6 | ground, ocean, planet, orbit, galaxy, web, horizon | `ciris_sim_core::ambient` and `gravity`, `holon_closure::frame` | derived laws on DECLARED initial conditions |
| S7 | one zoom, cell to horizon | nested arenas, across the 9.63-decade limit of a single arena | |
| S8 | the pages | the ladder and the workbench served by the kernel; the Rust wasm builds retire | |
| then | | one declared table at a time replaced by a derived one, each swap certified against the input it replaces; the hadron and nucleus tables first | |

**Three items the scaffold closes on the way:**

- `Ring` against `Bits` on a consumer's scene at equal work (at S4, the first rung with many holons).
- The transition energy of all-coarse triples and quadruples, posted (before S5's water).
- A measured frame time on a phone at each rung (S8).

## 9. What stays in Rust

The referee crates, the stakes and their tests, the offline table generators (the exact
solves), `holonc`, and the gates of §6. The kernel is assembled by a tool, not compiled by
one.

## 10. The closure rule, and the three residuals the model owes (added 2026-12-01)

**A fifth rule of the tier contract (§4): a transition posts only a closed record.** `coarsen`
and every read that writes to the ledger return either the record or a refusal
(`holon-runtime`'s `Refusal`). A record is closed when the motion never splits it: on the
gauge rungs that is Gauss's law, a colour singlet (`TIERS.md`, the fold row; LINKS-1's exact
singlets). The kernel gains one gate and one plant at the rung that first has charge (S2): a
non-closed record offered to the ledger is refused, and a kernel that posts it turns the gate
red.

**An engine built upward from the cells inherits what the bottom of the model leaves open.**
Three residuals are open, and each is the stake of a scaffold step:

| residual | measured | the kernel part it drives | step |
|---|---|---|---|
| Two limiting speeds on the interacting walk | `κ = −3.063` (split walk), `−4.690` (Cayley arm, no anisotropy); no zero for `ρ` in 1 to 2 (`LORENTZ1_RESULTS.md`) | the fine law in three axes: `step` | S1, staked as LORENTZ2 |
| The proton decays through the colour triplet | `p → K⁺ ν̄` median `6.6e26` yr at every survivor, `1.4e5` under the bound; the charge rules allow the triplet's reads (`TRIPLET1_RESULTS.md`) | the read rule and the ledger: whether a coloured read leaves a record | S2, staked as TRIPLET-C1 |
| The couplings do not close across scales without more | `ΔK = 3.06` owed by the heavy states | the table every rung reads its constants from: the running with thresholds | the first declared-to-derived swap |

## 11. S1 stake: cells in three axes

Written and committed with `kernel/SPEC_S1.md` ALONE, before any S1 fragment, referee or pin exists. S0 closed on branch (a), so S1 is hand-written on the same kernel.

**What is built.** The bottom rung in three axes: a two-component walker on a 64-per-axis lattice of half-cells, one frame `S_1 S_2 S_3(2) S_2 S_1` (`lorentz.rs`'s `A B C B A`, the walk LORENTZ1 measured), with the same five verbs as S0: step, coarsen, refine, marks, price. The coarse law is one derived number, `V = ∫ (∂ω/∂k_a)² d³k/(2π)³`, written into the kernel as a table by the referee. This is the tier LORENTZ2 runs on.

**Arithmetic before the run.** A frame has four halving sub-steps, so after `t` frames every amplitude is an integer over `2^(4t)` and at most 1 in size: the cells are exact in f64 through frame 13 (`4·13 = 52`). The squares are not (denominators `2^(8t)`), so the float norm is a rounded sum: at most `4 · 53³ ≈ 6e5` non-zero terms, each addition off by at most `2^-53`, so `|norm − 1| ≤ 7e-11`. In integers the norm is `2^(8t)` exactly, inside i64 through frame 7. By the symmetry of `cos ω = cos k_1 cos k_2 cos k_3`, `V` is one number for all three axes; the fine second moment is `4 V t²` half-cells² plus a bounded term from the motion between the two bands, so at `t = 13` (where `4 V t²` is of order 100) the two agree to a few per cent.

| gate | HIT iff |
|---|---|
| J1 bits | `straight3`: `w3_cells_digest`, the norm, the three second moments and the reach equal the referee's pins at each of 13 frames |
| J2 conservation | the float norm is within `1e-10` of 1 at every frame, and the reach is at most `2t` |
| J3 the derived table | the referee's `V` is equal on the three axes to `1e-9` relative, two cubature orders agree to `1e-9`, and the kernel's `$V3_BITS` are the pinned bits |
| J4 fine meets coarse | at frame 13, for each axis, the kernel's own fine `w3_m2` (`straight3`) over the kernel's own coarse `w3_m2` (`coarse13`) lies in `[0.90, 1.10]`, and the coarse values equal the pins |
| J5 acuity | `zoom3`: marks digests and counts equal the pins after every call; the cells digest at the end equals `straight3`'s at frame 13; the ledger holds exactly two tier-1 rows (coarsen at frame 5, refine at frame 9) whose quantities agree to `1e-10`; while coarse there is one mark and the cells are all zero |
| J6 one holon | the tagged mark is present, last and alone in every frame, fine and coarse |
| J7 regime | no imports; the S0 validator flags pass; memory is `480 480`; S0's `gate.mjs` is still 9 of 9 on the joined kernel |
| Y1 exact | `exact3`: the integer norm is `2^(8t)` at each of 7 frames and `x3_digest` equals the pin |
| Y2 the tie | at frame 7 every float cell times `2^28` equals its integer, all 131 072 values |
| Y3 device | the WebGPU shader's 131 072 integers after 7 frames equal the kernel's |
| J8 cost, reported | bytes added to the kernel; µs per fine frame |

**Plants** (`plants3.sh`; each must turn its FIRST-named gate red, and no gate outside its list):

| plant | red |
|---|---|
| the frame's sub-steps in the order `S_1 S_2 S_3 S_1 S_2` (float walk) | J1; also J4, J5, Y2 |
| `σ_2`'s `d'_re` sign flipped (float walk) | J1; also J4, J5, Y2 |
| `S_3(1)` in place of `S_3(2)` (float walk only) | Y2; also J1, J4, J5. Y1 and Y3 stay green |
| a `0.5` dropped from axis 1 | J2; also J1, J4, J5, Y2 |
| `$V3_BITS` off by one bit | J3; also J4's pin and J5 |
| coarse `m2` without the factor 4 | J4; also J5 |
| refine without restoring the bank | J5 |
| coarsen without posting | J5 |
| the holon mark written first | J6; also J1's marks pins and J5 |
| the exact norm without widening | Y1 |
| `σ_2`'s sign flipped in the integer walk (kernel only) | Y2; also Y1 (digest pin), Y3 |

**Branches.** (a) All green: the tier stands, and LORENTZ2 is staked on it. (b) J1 to J3 and Y1 to Y3 green, J4 red: the walk is right and the coarse law is wrong at this horizon; the measured ratio is reported, and the coarse law gains the `1/t` term before S2. (c) J1 or Y2 red: a kernel fault; fix and rerun, the fix recorded as an amendment after the run.

**Amendment, before the freeze (adversarial review, an independent simulation of the walk).** J4 now compares the kernel's own coarse value, so its plant can fail; the plants carry their full red sets (three of the walk plants keep the norm and redden the pins, not J2); the fine marks' alpha is the amplitude's size, stated in `SPEC_S1.md`; `w3_init` clears the shared ledger. The review's numbers, for the record and not as pins: `V = 0.157947420952838` on all three axes, `4 V · 169 = 106.772`, fine second moments at frame 13 of `107.32, 107.94, 109.19` (ratios `1.005, 1.011, 1.023`), reach exactly `2t`, the float cells equal to the integer walk through frame 13, the i32 walk's largest value `5.6e7` at frame 7.

## 12. S2 stake: charge and the links, and the closure rule

Written and committed with `kernel/SPEC_S2.md` ALONE, before any S2 fragment, referee or pin exists. S1 closed on branch (a).

**What is built.** The first rung with charge: LINKS-1's SU(2) chain (four sites, two colours, 36 states), carried by the kernel as a state the frame draws: four sites sized by their charge, three links sized by their flux, one holon. The fine law is the exact propagator of LINKS-1's banked operator, a table the referee derives from `links.rs`. And the fifth rule of the tier contract (§10) goes in with its gate: `coarsen` posts a record only if it is closed, a colour singlet, and refuses otherwise. A refused holon stays fine, keeps stepping, and costs the frame its full work: on this rung an open colour charge cannot be handed up.

**Arithmetic before the run.** The propagator is unitary and commutes with the Casimir, so norm, energy and Casimir are each conserved to rounding: 64 products of 36 terms at `1e-16` on an operator of size about 20 is below `1e-11`. The vacuum and the string are singlets (Casimir 0). The open state is four single charges, two of each colour: `Σ Q_p² + 2 Σ_{p<q} Q_p·Q_q = 4·(3/4) + 2·(2·(1/4) − 4·(1/4)) = 2`. No integer copy is staked at this rung: the propagator's entries are not rational, so the device class is the kernel alone.

| gate | HIT iff |
|---|---|
| G1 bits | `straight2(1)`: norm, energy, Casimir, state digest, marks digest and count equal the referee's pins at each of 64 frames; `straight2(0)` and `straight2(2)` likewise |
| G2 conservation | at every frame of the three runs: `|norm − 1| ≤ 1e-11`, `|energy − energy at frame 0| ≤ 1e-10`, and the Casimir within `1e-9` of 0, 0 and 2 |
| G3 the derived tables | referee: `U†U = 1` and `[U, C] = 0` to `1e-12`; `U^8` equals `exp(−i W)` computed by a Taylor series with scaling to `1e-10`; the lowest eigenvalue of the table's `W` equals `Chain::spectrum`'s to `1e-9`; `W` rebuilt from the hop, site and flux tables equals `links.rs`'s dense `coef_w0` operator to `1e-12`; the kernel's table bytes hash to the pin |
| G4 fine meets coarse | `zoom2`: the two ledger quantities (energy at coarsen, energy at refine) agree to `1e-10`, and while coarse `g_energy` is the banked value by bits, `g_norm = 1.0`, `g_casimir = 0.0` |
| G5 acuity | `zoom2`: marks digests and counts equal the pins after every call; the state digest at the end equals `straight2(1)`'s at frame 64; exactly two tier-2 rows (coarsen at 16, refine at 48); while coarse one mark and STATE2 all zero; `g_refusals = 0` |
| G6 closure | `refuse2`: the ledger holds no row; `g_refusals = 8`; `g_state` is 0 after every call; the mark count is 8 after every call; the state and marks digests after every call equal the referee's pins, and the state digest equals `straight2(2)`'s pin at the same frame |
| G7 one holon | the tagged mark is present, last and alone after every call of every script |
| G8 regime | no imports; memory `482 482`; the validator flags pass; S0's and S1's gates still green on the joined kernel |
| G9 cost, reported | bytes added (code and tables apart); µs per fine frame |

**Plants** (`plants2.mjs`; each must turn its FIRST-named gate red, and no gate outside its list):

| plant | red |
|---|---|
| the closure test removed (`coarsen` always posts) | G6 |
| the closure test reads the energy slot in place of the Casimir (`|E| ≤ 1e-9`: never closed) | G5; also G4. G6 stays green |
| the step's row sum taken from `j = 35` down | G1; also G5, G6 |
| the pair term of the expectation without its factor 2 | G1; also G2, G4, G5, G6 (the string's Casimir reads 0.5, so `zoom2` is refused; G6 through its marks pins) |
| the last bit of propagator entry `(0, 0)`'s real part flipped | G3 (the table's hash); also G1, G5, G6 through the state-digest pins. G2 stays green |
| `coarsen` does not bank the energy | G4; also G5 |
| `refine` without restoring the bank | G5; also G4 |
| a refusal that also sets the state coarse | G6 |
| the holon mark written first | G7; also G1, G5, G6 |

Every digest in G1, G5 and G6 is compared with the referee's pin, never with another run of the same kernel.

**Branches.** (a) All green: the closure rule stands in the kernel, and TRIPLET-C1 is staked on this carrier (the triplet's read as a record the boundary refuses). (b) G1 to G3 green and G6 red: the walk is right and the rule is wrong; fix and rerun, recorded as an amendment after the run. (c) G3 red: the table is not LINKS-1's operator; nothing above it is read until it is.

**Amendment, before the freeze (adversarial review, an independent Jordan-Wigner construction of the chain).** The operator is `coef_w0` (`coef_w` carries LINKS-1's singlet penalty); the string's relative sign is the one that gives Casimir 0; the norm plant could not fail and is replaced by one that never closes; three red lists are corrected; G6 compares marks pins too. The review's numbers, for the record and not as pins: `W`'s lowest eigenvalues `−4.41164, −2.55950, −1.97430`, all singlets, spectral radius `7.8131`; Casimir `0, 0, 2` at the three starts; drift over 64 frames at most `7.6e-13` (norm), `3.5e-12` (energy), `1.5e-12` (Casimir); the string moves (site 0 from `1.00` to `1.22` to `0.94`, the middle link's flux from `0.75` to `0.40` to `0.67` at frames 0, 16, 64); off-diagonal pairs `W` 84, Casimir 24, fluxes 0, 4, 12.

## 13. S3 stake: the nucleus, DECLARED

Written and committed with `kernel/SPEC_S3.md` ALONE, before any S3 fragment, referee or pin exists. S2 closed on branch (a).

**What is built.** The first rung the engine has not derived. It enters as §8 says: on a DECLARED table, drawn from it, and marked. The table is the one the repository already declares (`holon_chem::elements`: the most abundant isotope of `Z = 1` to `10`, with its atomic mass, spin and charge radius, sources named there), with the neutron mass and the atomic mass constant from CODATA 2018. The kernel gains the general mechanism every later declared table uses: a table segment with a pinned hash, a DECLARED bit on every mark drawn from it, and two refusals. A nucleus the table does not hold is not assembled, and a frame that asks for the inside of a nucleus is refused: this rung has no fine law until the hadron and nucleus tables are swapped for derived ones. What the table does determine is posted: the binding energy `Z·M_H + N·m_n − M`, to the ledger.

**Arithmetic before the run.** Carbon-12's atomic mass is 12 exactly, so its binding energy is `(6·1.00782503207 + 6·1.00866491595 − 12)·931.49410242 = 0.09893968812 · 931.49410242 = 92.1617` MeV, `7.6801` per nucleon. Hydrogen's is `(1·M_H + 0·m_n) − M_H = 0.0` exactly. Helium-4 and oxygen-16 sit at the textbook `7.07` and `7.98` per nucleon.

| gate | HIT iff |
|---|---|
| N1 bits | `all3n`: every getter, the marks digest and the count equal the referee's pins after each call |
| N2 the declared table | referee: every row's `Z`, `A`, spin, radius and mass equal `holon_chem::elements`' own values by bits, in its order, each flagged declared; the kernel's table bytes hash to the pin |
| N3 the sum rule | hydrogen's binding energy is `0.0` by bits; carbon-12's is within `1e-3` MeV of `92.1617`; binding per nucleon lies in `[7.07, 7.08]` for helium-4, `[7.67, 7.69]` for carbon-12, `[7.97, 7.98]` for oxygen-16; every row's is in `[0, 8.1]` MeV |
| N4 the fence | `fence3n`: `(2, 3)`, `(92, 238)` and `(6, 13)` are refused (return 0, no ledger row, the carried nucleus unchanged; before any nucleus the getters return the sentinels and no mark is written); each of the six frames that ask for the inside (five, and the last one of the script) adds one refusal and the mark stays coarse; `n_refusals` ends at 9; pins equal after every call |
| N5 the ledger | `all3n`: exactly ten tier-3 rows, in order, each quantity the REFEREE's pinned binding for that row by bits (and so equal to the kernel's `n_binding`) |
| N6 declared, and one holon | every mark has tag 1 and flags 7 (pin, coarse, DECLARED), and there is exactly one while a nucleus is carried |
| N7 regime | no imports; memory `483 483`; S0's, S1's and S2's gates green on the joined kernel |
| N8 cost, reported | bytes added |

**Plants** (`plants3n.mjs`; each must turn its FIRST-named gate red, and no gate outside its list):

| plant | red |
|---|---|
| the DECLARED bit dropped from the mark's flags | N6; also N1, N4 (marks pins) |
| `n_assemble` matches on `Z` alone | N4 |
| the neutron count taken as `A` | N3; also N1, N5 |
| a frame asking for the inside is honoured silently (no refusal) | N4 |
| the inside test without the radius (`cpp3n < 1.0`) | N4 (the script's frames at `cpp = 1.0` stay unrefused either way, so this plant needs the added step below) |
| the last bit of carbon's radius flipped in the table | N2; also N1 (the getter; the f32 mark does not move) |
| `n_assemble` does not post | N5; also N1, N4 (ledger pins) |
| the binding left in u (no `u_mev`) | N3; also N1, N5 |

**Branches.** (a) All green: the declared mechanism stands and S4 (the atom, derived) is built on a nucleus the frame can draw and cannot enter. (b) N3 red with N2 green: the declared table and the constants disagree with the textbook; the row is reported and the table's source is reread before anything else is built on it.

**Amendment, before the freeze (adversarial review).** The inside of a nucleus is asked for when its radius spans four pixels (`4·cpp ≤ radius`), not at a fixed 1 fm per pixel, which is one pixel of hydrogen. `fence3n` gains one step so that this can fail: after the five inside frames, `n_set_view(0.5)` and one `n_frame(1)` on carbon (radius 2.47 fm: `4·0.5 = 2 ≤ 2.47`, refused), then `n_assemble(1, 1)` and one `n_frame(1)` (hydrogen, 0.84 fm: `2 > 0.84`, not refused), then `n_set_view(0.01)`, `n_assemble(6, 13)` (refused, hydrogen stays) and `n_frame(1)` (refused). The count is: (2,3) 1; (92,238) 2; five frames 7; the frame at 0.5 on carbon 8; hydrogen at 0.5 none; (6,13) 9; the last frame 10. `n_refusals` ends at 10, and N4 reads "ends at 10". The review's values, for the record and not as pins: binding per nucleon `0, 7.07392, 5.60644, 6.46267, 6.92772, 7.68014, 7.47561, 7.97621, 7.77902, 8.03224` MeV for `Z = 1` to `10`; carbon-12 `92.16174` MeV.
