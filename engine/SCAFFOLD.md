# SCAFFOLD: the physics is the graphics

*Drafted 2026-12-01 for the lead's review; S0 to S4 are built and read (`engine/kernel/S0_RESULTS.md` to `S4_RESULTS.md`). The lead's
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
| S0 | cells and photons | the walk, one axis; built, 9 gates, 5,188 bytes (`engine/kernel/S0_RESULTS.md`) | derived |
| S1 | cells in three axes | the three-axis walk (`holon-unify`, LORENTZ1's referee); built, 9 gates, 9,707 bytes (`S1_RESULTS.md`) | derived |
| S2 | charge and the links | the gauge links on the walk (`holon_unify::links`, LINKS-1: confinement, exact singlets); built, 8 gates, 72,539 bytes (`S2_RESULTS.md`) | derived on a chain |
| S3 | hadron, nucleus | proton, neutron, the nuclei: mass, charge, spin, radius; built, 7 gates, 74,243 bytes (`S3_RESULTS.md`) | DECLARED |
| S4 | atom | exact cores and the derived force law (`holon-chem`); the atoms-to-composite transition of ACUITY-B, its numbers held to the bit (3,153,920 of 4,128,768 pairs skipped, 56 transitions); built, 8 gates, 105,253 bytes (`S4_RESULTS.md`) | slot 0 the placeholder Morse curve, DECLARED; slot 1 (STO-3G FCI) derived |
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
| Two limiting speeds on the interacting walk | `κ = −3.063` (split walk), `−4.690` (Cayley arm, no anisotropy); no zero for `ρ` in 1 to 2 (`LORENTZ1_RESULTS.md`) | the fine law in three axes: `step` | S1; LORENTZ2 read: the partners add to the slowing, `κ = −6.5584` (`LORENTZ2_RESULTS.md`); the restoring term is staked next |
| The proton decays through the colour triplet | `p → K⁺ ν̄` median `6.6e26` yr at every survivor (`TRIPLET1_RESULTS.md`); under TRIPLET-C1 the horizon wall refuses the triplet's read and the kaon channel is exactly zero (`TRIPLET_C1_RESULTS.md`) | the read rule and the ledger: whether a coloured read leaves a record | S2; TRIPLET-C1 read, seven stakes met |
| The couplings do not close across scales without more | `ΔK = 3.06` is not owed under TRIPLET-C1: a boundary leaves nothing to lift (`TRIPLET_C1_RESULTS.md`) | the table every rung reads its constants from: the running with thresholds | the first declared-to-derived swap |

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

## 14. S4 stake: the atom

Written and committed with `kernel/SPEC_S4.md` ALONE, before any S4 fragment, referee or pin exists. S3 closed on branch (a).

**What is built.** The first rung with many holons and a pair law: ACUITY-B's own scene in the kernel. Sixty-four hydrogen atoms on a 4×4×4 periodic lattice (10 bohr, box 40, the seeded velocities of `acuity_b.rs`), velocity Verlet on the complete pair sum, the composite layer that makes a bound, closed pair into one H₂ holon (`holon.rs`: three boundaries of dwell, closure defect at most `1e-2` of the well), and the observer's frame as the tier's coarsen and refine: a composite outside the 20-bohr cube moves as one object on its centre-of-mass velocity, its internal motion banked, its coarse-coarse pairs not evaluated, and every transition posted to the ledger with the energy it moved. Each atom hangs on an S3 nucleus: `a_init(curve, Z, A, scene)` is refused unless S3's table holds `(Z, A)` and the curve serves that element. The fifth rule takes its atomic form: a composite is handed up WHOLE or the request is refused; a frame whose face cuts a live molecule is counted as a refusal and the molecule stays fine.

**What the record forces.** Three things, read from the files before anything was designed.

1. *ACUITY-B's force law is not `holon-chem`'s.* `acuity_b.rs` loads `viewer/h2_potential.json`, whose provenance line reads "PLACEHOLDER - Morse potential fitted to H2 spectroscopic constants … NOT an ab initio curve". §8's S4 row names two different things. S4 carries both as two slots of one generated table, run by the same code: slot 0 is the record's curve and every mark drawn from it carries the DECLARED bit (S3's mechanism); slot 1 is the derived law, the STO-3G FCI H–H curve of `holon-chem` (the exact core of this rung: a pure-hydrogen pair scene has no triple for SEAM-1's embedding to act on), generated by the call the workbench makes (`generate_table(0.6, 12.0, 192)`).
2. *The record's floats cannot be held to the bit by a portable artifact; its integers can.* At the start 1,824 of the 2,016 pairs lie past the table's last knot (12 bohr; only the 192 nearest-neighbour pairs, at exactly 10, are inside), where `table.rs:383-390` evaluates `hi_a·exp(−hi_b·dr)` with Rust's `f64::exp`, the host libm's (and glibc may choose among compiled variants of `exp` by CPU feature). That is about 3.7 million calls per run. The kernel has no `exp`: its `exp_k` is one routine with one Rust mirror (§2), so its bits are the mirror's. What S4 holds exactly instead: every integer of the record; the kernel equal to its mirror by bits; the mirror equal to `Sim` by bits when the mirror is handed `f64::exp` (A0), which leaves the exponential as the only difference; and the floats to the digits the record prints. The full case, `Sim`'s float bits on any host, is owed by a correctly rounded `exp` on both sides and is named here, not built.
3. *The integers follow from a membership that never changed.* `974,848 = 476·2048` and `3,153,920 = 1540·2048`, with `1540 = C(56, 2)` and `476 = C(8, 2) + 8·56`: lattice coordinates are 5, 15, 25, 35, the cube `[10, 30]³` holds the `2³ = 8` atoms whose every coordinate is 15 or 25, and the 56 transitions are the 56 lone atoms outside it coarsening at the first step and none after. A lone atom's velocity relative to itself is `v − (m·v)/m`, zero to an ulp, so the kinetic record of those 56 coarsenings is below `1e-15` Ha, and `work.acuity = +8.048375e-3` Ha is, to that, minus the potential of the 1,540 pairs dropped at the first force pass: the ledger holds exactly two tier-4 rows, `(t 0, dir 1, below 1e-15 in size, price 56)` and `(t 0, dir 3, the rest, price 1540)`. That membership holds only because `Sim` REFINES its timestep: at every boundary `refresh_envelope` (`sim.rs:2600`) widens the curvature envelope to the stiffest wall the hottest pair can reach, and `hold_exactness` (`clock.rs:251`) halves `dt` until `ω_env·dt ≤ 2π/64`. On this scene the envelope starts at `k_env ≈ 2.32` against the well's `0.369` (`ω` ratio 2.51), two halvings: `dt ≈ 1.225` a.u., not the well's `4.896`, and the run lasts about 2,508 a.u. At that `dt` no seeded atom reaches the face ballistically (the inside atoms' furthest reach is 9.41 bohr from the centre against the half-width 10; the outside atoms' nearest 10.51); at the unrefined `dt`, 15 do, and a lone-atom run with a fixed `dt` gives 108 transitions. The refinement is in the SPEC, carried by the kernel itself (two bisections and a knot scan per boundary, all arithmetic), and A0 checks `dt` at every boundary. (The adversarial review found the refinement.) **Recounted under the refining `dt`** by a node mirror of the lone-atom dynamics with the envelope (scratch, JavaScript's `Math.exp`, no composite layer, not a pin): `dt` is `1.2247043` from the first boundary to the last in both runs (`e_rel_max` climbs to `0.293` Ha in the full run and `0.076` in the framed one without a further halving); the framed run gives 56 transitions, 3,153,920 skipped and 974,848 fine (its first, unframed pass excluded), `work.acuity = 8.0483746e-3`, and the two runs' temperatures `6086.18` K and `1414.4` K against the record's `6086.16` and `1415.01`. The fence's counts are in substeps and its amplitude is bounded by energy, so they stand by hand (below). `sim.rs` has 1,977 changed lines since `6a763a41`, so A0 is read first.

**Arithmetic before the run.** `exp_k` reduces to `|r| ≤ ln 2/256 = 2.71e-3`, where the degree-5 Taylor remainder `r⁶/720` is 0.005 ulp; dropping the `C5` term costs 11 ulp (P2). At the start 1,184 of the 2,016 pairs sit at exactly half a box on some axis (`Δ = ±20`), so the rounding rule of the minimum image decides their direction (P1). Conservation bounds are derived where `Sim` derives them: momentum `8·steps·ε·p_scale` (`sim.rs:1643-1655`; the record's `9.432e-10` at `p_scale = 259.3`, measured `2.242e-13`); energy the harmonic Verlet swing `(ω dt)²/4 = (2π/64)²/4 = 2.41e-3` of the energy scale times `DRIFT_SAFETY = 4` (`sim.rs:1509-1598`, `:194`; the record's `2.882e-3`, measured `1.792e-4`), taken from the referee's `Sim` on the same scene and curve because the kernel does not carry the curvature envelope. Memory: curves 16,384 + exp 2,112 + state and composite layer 118,400 + marks 6,656 bytes, three pages: `486 486`. Work: 2,016 pair evaluations per substep, 64 substeps per frame, plus the envelope's two bisections per boundary. Every fence4 count below is in substeps, so the refined `dt` does not move it. **fence4 by hand:** the inits `(1, 2)` (S3 has no deuterium), `(2, 4)` (S3 holds helium-4, no curve serves it) and `(92, 238)` are refused, 3; the molecule at 1.5 bohr, its atoms closing at `±1e-3` bohr/a.u. (`K ≈ 1.8e-3` Ha, vibrational energy `≈ 3.4e-3` Ha above the well, so by energy alone `r` stays in `[1.27, 1.55]`: atom 0 within `[19.23, 19.36]`, inside the half-width 0.5 about 19.25, and atom 1 beyond 20.64, outside it, whatever `dt` the envelope sets), forms its row at the third boundary (dwell 3, defect finite from the second); the straddling frame refuses once per substep, 64; the frame that excludes both coarsens the row (2 transitions, rows `(256, dir 1)` and `(256, dir 3)`), the everything-frame refines it (2 more, rows `(320, dir 2)` and `(320, dir 3)`): transitions 4, pairs fine 128 and skipped 64 over the 192 framed substeps. The pair's momentum is zero by symmetry (`v₁ = −v₀` exactly), so the coarse molecule stands still and its banked kinetic energy `K` comes back by bits: the dir-2 quantity is `K` exactly and the dir-1 quantity is `U − fl(K + U)`, minus `K` to half an ulp of the well (`|K + U| ≈ 0.17`, ulp `2⁻⁵⁵`).

| gate | HIT iff |
|---|---|
| A0 the record (referee, read first) | `acuity_b` at HEAD reprints the 10-bohr block of `acuity_b.log` (the G1 to G4 lines) unchanged; for both curves and both runs, `Mirror(f64::exp)` equals `Sim` by bits at every frame boundary: `dt`, every position and velocity, `e_kin`, `e_pair`, `work.acuity`, the four counts, the live rows |
| A1 bits | the kernel equals `Mirror(exp_k)`'s pins after every call of `acuity4(0)`, `acuity4(1)` and `fence4` |
| A2 the tables | CURVE4's bytes hash to the pin, every knot equals `PotentialTable`'s by bits, and the flags field is 1 in slot 0 and 0 in slot 1; EXP4 meets `SPEC_S4.md` §1's assertions; `sweep4`: the kernel's `a_exp` equals `exp_k`'s bits at all 4,097 sweep arguments and at `−708` (`0.0`), `−707.5`, `708.9` and `709`, `a_exp(709.5)` traps, and `exp_k` is within 1 ulp of the host's `exp` there and at every argument `acuity4` passes it (the count that differ is reported) |
| A3 ACUITY-B held (slot 0) | fine 974,848, skipped 3,153,920, transitions 56, refusals 0 (the record prints no refusal count: that one is the mirror's); the ledger is the two rows above, the dir-1 quantity below `1e-15` in size; the mirror's values in the log's own formats read rms `0.0176`, \|Δdefect\|/D_e `0.0414`, peaks `4.3431e-2` and `3.6198e-2`, `work.acuity` `+8.048375e-3`, drift `1.792e-4` |
| A4 conservation | at every frame of every `acuity4` run the momentum residual is at most `a_mom_bound`, and the drift peak at most the referee `Sim`'s `drift_bound()` for that run (pinned); in every script `work` equals the left-to-right sum of the tier-4 ledger quantities by bits |
| A5 fine meets coarse | slot 0: the observed atoms' rms against the full run at most 0.5 bohr and \|peak − ref_peak\|/D_e at most 0.10 (ACUITY-B's G3 budgets); slot 1: the same two readings against the same budgets |
| A6 closure, the fence | `fence4`: the counts above after every call; the four rows in that order; the dir-1 quantity below zero and the dir-2 quantity equal to minus it within `2⁻⁵⁵` |
| A7 one holon per composite | after every `a_frame` of every script: exactly `n − live` tagged marks, tags distinct, after every atom mark; one untagged mark per fine atom and none for a coarse one; the two members of every live row share one coarse flag; flags bit 2 on every mark iff slot 0 |
| A8 regime | no imports; memory `486 486`; the validator flags pass; S0's, S1's, S2's and S3's gates green on the joined kernel |
| A9 cost, reported | bytes added (code and tables apart); µs per frame of 64 substeps on scene 0, unframed and framed; the wall time of `acuity4(0)` |

**Plants** (`plants4.mjs`; each must turn its FIRST-named gate red, and no gate outside its list):

| plant | red |
|---|---|
| `dt` never refined (the envelope skipped) | A3 (transitions past 56); also A1, A5, A7; A4 may |
| the minimum image rounded by `f64.nearest` (ties to even) | A1; A3 may move (the 1,184 tied pairs at frame 0 feel `U′(20) ≈ 2e-9`) |
| `exp_k` without the `C5` term | A2; also A1; A3 may |
| the slope written `(g00·e0)/h + (g01·e1)/h` | A1; A3 may |
| the reaction dropped on the coarse side of a fine-coarse pair | A4; also A1; A3 may |
| a coarsening neither posted nor added to `work` | A6; also A1, A3, and A4 if slot 1 ever coarsens a row |
| an Out pair counted fine | A3 (976,388 and 3,152,380); also A1, A6 |
| the straddle rule removed (membership by the box alone) | A6; also A1, A7, A5 (slot 1) |
| `a_init` matches on `Z` alone | A6 (init refusals 2); also A1 |
| `refine` without restoring the bank | A6; also A1 |
| one tagged mark per atom (a row gets two) | A7; also A1 |
| the last bit of slot 0's `e[98]` (CURVE4 + 2176 + 8·98 = `0x1E30B90`, the knot at `r = 10` read by the 192 nearest pairs at frame 0) flipped | A2; A1, A3, A5 may (a change of `7e-21` Ha can be absorbed in `e_pair`) |
| one `Math` import | A8 |
| Skip pairs evaluated and accumulated, still counted skipped | A1; also A3, A4 (the dropped `8e-3` Ha re-enters `e_pair` unposted) |
| the DECLARED bit cleared on slot-0 marks (or set on slot-1 marks) | A7; also A1 |

**Branches.** (a) A0 to A8 green: ACUITY-B stands in the kernel, its integers to the count and its floats to its printed digits, and the derived curve's G3 reading is banked beside it; if A2's differing count is zero, the kernel's run equals `Sim`'s bits outright. (b) A0 red: the Rust no longer reprints its own record; the commit that moved it is found and its numbers are re-banked at HEAD in a dated amendment committed ALONE before any kernel pin is run, and A3 is read against those. (c) A1, A2 and A0's bit half green, A3's integers equal and a float off its printed digits: the exponential's last bits carried past the fourth digit; the measured spread is reported and the integers stand. (d) A1 red: a kernel fault; fix and rerun, recorded as an amendment after the run. (e) Every gate green but A5 on slot 1: the derived curve's frame costs the observed atoms more than ACUITY-B's budget; that is a reading about the derived law (its well is deeper and its tail different), banked with its numbers, not a kernel fault, and (a) holds for everything else.

**`Ring` against `Bits` (§8's open item) stays open, and S4 says why.** On this carrier the comparison cannot separate them: at the first step every holon is one atom, so every candidate has the same read and the same work, `Bits`' order falls through its equal products to the distance tie-break (`holon-draw/src/alloc.rs:125-130`) and selects `Ring`'s set at every budget. The two have already been read on this lattice in Rust (SELECT-1 SEL-3: box `0.3085` against bits `0.3251` mean rms) and on a heterogeneous one (SELECT-1 HETERO: bits `2.0×` lower rms at 6 of 6 budgets). The item moves to S5, whose composites (water of three atoms beside lone ions) differ in work.

**Before the freeze (2026-12-02).** Two adversarial reviews, the second of the revision. The first found that `Sim` refines its timestep and the draft did not; the contract now carries the refinement. A0's referee half was run before the freeze, because the stake's premise rests on it: `acuity_b` at HEAD reprints the 10-bohr block of `acuity_b.log` digit for digit (`work.acuity +8.048375e-3 Ha`, pairs fine 974848 skipped 3153920, transitions 56, `T` full 6086.16 K framed 1415.01 K). Branch (b) is not needed. No kernel code, mirror or pin existed when this was written.

**Amendment, after the plants' first run (2026-12-02).** What had been seen: 14 of 15 plants turned their named gate red with nothing outside their lists; `dt` never refined turned A3 red as named (fine pairs 994,578 against 974,848) and also A7, which its list did not hold. The cause is in the plant's dynamics, not in a gate: at the unrefined step a pair binds across the frame's face, and a row born at `$a_close` keeps its members' separate coarse flags until the next `$a_refresh` hands the composite up whole (frame 43, row of atoms 39 and 59, flags 1 and 0). A7 is added to that plant's list. No gate, tolerance or kernel line changed. The certified scripts never bind a pair across the face; a row born across it is S5's to stake, where molecules form.
