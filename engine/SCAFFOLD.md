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

## 15. S5 stake: mixed molecular dynamics, and its split

### 15.1 The survey: every molecular type and interaction the engine simulates

Read from the Rust and the records named ("read" = the file's verdict or numbers were read for this table; "listed" = named by the file's own header or by the code, results not read). `Sim` is `holon-render/src/sim.rs`.

| # | type or interaction | the Rust | the banked record | status |
|---|---|---|---|---|
| 1 | rigid TIP3P water: LJ on O, Coulomb between sites, shifted force at 6 Å, SHAKE, wall spring on the centre of mass, Berendsen bath | `holon-render/src/tip3p.rs` | `data/water_slab.txt` (header `T 301.4 K`), `tests/tip3p.rs` (read) | S5a |
| 2 | the pair curve of any two species: Hermite table on 192 knots, exponential tails, a bank of at most 3 species (`MAX_SPECIES`, a stack budget), the engine's H-H, O-H, O-O, H-Cl curves | `Sim::accumulate_pairs`, `table.rs`, `bank.rs`; curves from `holon-chem` (`h2.rs`, `fci.rs`, `pair.rs`, `elements.rs`: 54 species in the registry) | ACUITY-B (S4, certified); MIXTURES-1 B1 (693 lines of raw f64 bit patterns, zero diff) and C1 (drift 4.047e-5 against 4.058e-3, momentum 2.616e-13 against 1.032e-9), plants (i) to (iv) (read) | S5c |
| 3 | noble gases and non-binding pairs (Ar2, NeAr unbound) | `holon-chem` pair solver, `elements.rs` | MIXTURES-1 E1: evidence on the engine's grid, not discharged (read) | S5c, as pair rows |
| 4 | the pair switch and the long-range pair sector (power-law tail past the last knot, C² switch) | `Sim::derive_pair_cutoff`, `set_pair_cutoff`, `accumulate_far`; `longrange.rs` | B1b (non-negligible on 3 of 8 seeds, 2.496x), B2 (G14: 0 of 8 over, residual 3.1e-8 to 1.3e-7 Ha) (read) | S5c |
| 5 | boundaries: hard walls, soft walls, periodic; uniform gravity | `Sim::set_boundary`, `wall_energy_force`, `set_gravity_vec` | `b2_refusals.log` (listed) | S5c |
| 6 | molecules as composite rows: formation by closure and dwell, dissolution by rent unpaid, accounting only | `holon.rs` | ACUITY-B; CENSUS (the OH₂ quotient held 893.8 fs, seed `0x53415425`) (read) | S5c |
| 7 | three-body surfaces: H3, (O,H,H), (O,O,H), (O,O,O) ozone, (H,H,Cl), (H,Cl,Cl), (Cl,Cl,Cl) | `Sim::accumulate_three_body`, `triple_term`; `holon-chem` `trimer.rs`, `water.rs`, `ooh.rs`, `ozone.rs`, `cluster.rs`; `trimer_bank.rs` | SATURATION-1 to -3 (G0 arithmetic read), `s3_runs`, `reaper_d10b/d10b_ozone` (listed) | S5d |
| 8 | four-body (O,H,H,H) and clusters of any arity | `Sim::accumulate_many_body`; `holon-chem` `cluster.rs`, `quaternary_table.rs` | `p2_de4_seeds` (momentum breach from a double mass division, CENSUS §0) (read) | S5d |
| 9 | charged species (H₃O⁺ tabulated; OH⁻ refused under fence I-5), charge and spin in the table key | `holon-chem` `ions.rs`, `ion_table.rs` | ION TABLES (11 gates, 5 plants) (read) | S5d as keys; dynamics owed |
| 10 | point charges on certified water molecules, Coulomb between different molecules; the lattice sum for a periodic box (`erfc`) | `field.rs`, `ewald.rs`, `Sim::accumulate_field` | FIELD-1 to -9, EWALD-1 (listed) | S5e |
| 11 | the seam: unit membership, cross-unit wall `A·exp(−b·r)`, penetration, dispersion `−C₆/r⁶`, the charge-transfer cubic polyharmonic spline with its gradient on five atoms, the C² switch | `seam.rs`, `Sim::accumulate_seam` | FIELD-3 to -8, CT-1 to -3 (CT-3 read), LIQUID-1, -2 (listed) | S5e |
| 12 | flexible water in the box, rigid replacement by projection (quaternion body), the measured handoff; stochastic velocity rescaling (needs `ln`, `cos`) | `holon-runtime::rigid`, `rigid_adapter.rs`, `thermostat.rs` | `replace0` (run.log read: 128 waters, 20,001 passes, 12.76x), RESPONSE-1 (read) | S5e |
| 13 | other substances: Stillinger-Weber (mW water, silicon), Sutton-Chen embedded-atom (Ag, Au, Cu), cell list, NVE/NVT/NPT by Berendsen box scaling | `species_md.rs`, `mw_water.rs` | FREEZE-1 (listed) | S5f |
| 14 | the isotropic MTK barostat | `barostat.rs` | none read | S5f |
| 15 | quantum nuclei: ring-polymer MD on the banked H-H curve with an exact DVR referee | `holon-chem` `rpmd.rs`, `tower.rs` | `C2_TDVP_RESULTS.md` (listed) | S5f, referee-only unless a record is found |
| 16 | the observer's frame over all of it | `acuity.rs`, `Sim::set_acuity`; charge-assignment jumps in `field.rs`, unit-membership jumps in `seam.rs` | ACUITY-B (read) | every step |

### 15.2 The split, and why one step cannot certify the set

Rows 7, 8 and 11 carry shipped tables (the (Cl,Cl,Cl) surface is 9,477 determinants over 14,157 nodes; one pair table is 32,872 bytes); row 10 needs `erfc` and a reciprocal-space sum; rows 11 and 12 need a spline solve with an analytic gradient on five atoms and a stochastic thermostat with `ln` and `cos`, which a portable artifact cannot hold to the bit (S4's finding for `exp`); `Sim` is 5,656 lines at HEAD. Each is a term kind in one loop. So S5 is split into S5a and S5b (the rigid molecule and its element, in the order 15.4 and 15.5 give) and then by term-kind family, each step certified by §6 before the next and each with its SPEC written and committed alone before its code, as S1 to S4 were. Nothing is dropped; every row of 15.1 is placed.

| step | adds to the loop | species and molecules | records it reprints | referee-only |
|---|---|---|---|---|
| **S5a** (lands first; stake 15.4) | the charge, term and bath rows read from tables; kinds COULOMB_SF, LJ_SF, WALL, BATH and the distance constraint; the fluid element at the scale of the fence with the across-the-face rule | rigid TIP3P water | `data/water_slab.txt`, `tests/tip3p.rs` | the table path under a modified row (`rows5`) |
| **S5b** (lands second; stake 15.5) | the molecule-type column (masses, sites, constraints as rows), the dense-liquid reading of the element law, the allocator, the frame with wall and bath together | water and a diatomic row | none new (the S5a record is not touched) | the diatomic (no banked record) |
| **S5r** (lands third; stake 15.6) | no term kind: a rule for the pairs a frame skips (one object, one motion), chosen by `m_set_rule`, and the hand-over between the drift and the force pass | rigid TIP3P water | none new (no S5a or S5b pin moves) | every reading (the comparator is the kernel's own unframed run) |
| **S5m** (lands fourth; stake 15.7) | no term kind: the ground (rule 2 with its object at rest), a guard that hands a lone molecule up, the slab tiled 3 × 3, and the same text built on a larger memory | rigid TIP3P water, 1,296 molecules | none new (no S5a, S5b or S5r pin moves) | every reading (the comparator is the kernel's own unframed run) |
| **S5w** (lands fifth; stake 15.8) | no term kind and no change to the step: the window placed on a folded cube of `3^26 × 3^26` stacks in `3^25` layers, a generator's record, a bank of the stacks that differ from it, and the counts of 26 levels, in a third module of the same text with one new fragment | rigid TIP3P water, a window of 1,296 molecules on `8.759e37` | none new (no S5a, S5b, S5r or S5m pin moves) | every reading (the comparators are the kernel's own run at another address, its own run without the excursion, and the referee's unfolded run) |
| S5c | the pair-table kind (S4's Hermite with tails, up to 3 species), the pair switch, the far sector, boundaries, gravity, composite rows with formation and dissolution | H, O, Cl and every pair of the bank | MIXTURES-1 B1 and C1, B1b, B2, ACUITY-B at three species, CENSUS | noble-gas rows |
| S5d | the triple and quaternary kinds, ion keys | the trimers of row 7, (O,H,H,H), H₃O⁺ | SATURATION-1 to -3, ozone, `p2_de4` after its fix | OH⁻ stays refused |
| S5e | the field and `erfc`, the seam, the CT spline, the stochastic thermostat, the rigid handoff | flexible water, ions in water | FIELD, CT-3, LIQUID-2, `replace0` | the stochastic thermostat's draws |
| S5f | Stillinger-Weber, Sutton-Chen, MTK, ring polymers; the MIXED script over every species and every kind | every row of 15.1 | FREEZE-1, C1 | ring polymers unless a record is found |

The term kinds implemented, and where each is stated to the operation order: S5a's in `SPEC_S5.md` §1B and §3 (COULOMB_SF, LJ_SF, WALL, BATH, constraint), S5b's molecule-type reads in §10; the pair-table kind is `SPEC_S4.md` §3 (`$a_eval`, `$a_exp`); the rest (S5c to S5f) are written in `SPEC_S5c.md` to `SPEC_S5f.md` before their code, because their formulas live in 5,000 lines of `sim.rs` and `seam.rs` that this stake has not yet read to the operation order; the stake does not pretend otherwise. The MIXED script (every kind acting in one framed scene) is staked at S5b over the kinds S5a and S5b have (scene 4, 15.5) and at S5f over all; S5a runs its kinds one at a time and says so. Every step owes one plant per term kind it adds. A term kind that has no molecule-pair pass (bonds, angles, torsions, a reciprocal-space part) needs its own Out/In pass for the energy ledger to close; S5c to S5f state it for each. The four S5a kinds share one molecule-pair pass (COULOMB_SF and LJ_SF), the wall is always in `epot5`, and the bath is off under a frame, so the ledger identity holds for them as written. Types with no banked record are carried and certified against `Mirror` bit for bit, and are listed as owed a record: a second classical rigid molecule (none exists in the engine; S5b's diatomic row stands in), noble-gas pair curves in a dynamic box, OH⁻, ion dynamics, ring polymers, MTK.

### 15.3 Coarsening, per composite kind, and the across-the-face rule for bonds

| composite | coarse state | banked | hand-over posts | refusal |
|---|---|---|---|---|
| a rigid molecule (S5a) | never coarse alone: only inside an element (a liquid overlaps its coarse molecules within 24 steps, *scratch*) | | | a cut molecule stays fine |
| a fluid element of `g` molecules (S5a) | one velocity on its centre of mass; internal geometry frozen | every site's velocity relative to it (translation and rotation of each member) | `de`, the carried kinetic energy moved; the pair energy of the pairs that stop (Out) or resume (In) | any site inside: whole and fine, counted |
| a flexible molecule, a composite row of atoms (S5c, S4's rule) | the row's centre-of-mass velocity | each member's velocity relative to it | `de` and the pair row | one member inside: both fine, counted |
| an ion pair or charged unit (S5d, S5e) | the row's centre of mass and its charge assignment | relative velocities | `de`; the field's jump at a change of assignment, as `work.field` | as a row |
| a reacting pair, a bond that forms or breaks inside a frame | the rule below | | | the rule below |

**The rule for a bond that forms or breaks inside a frame (every step with rows).** The layer runs at the close, after the step, and the frame has not moved. *Formation.* After the births, a settle pass runs over the rows born at THIS close. Both members fine: nothing. Both coarse: unify at once (`RELV = RELV + (v − vc)`, `v = vc`, one dir-1 row with the energy moved), so the pair moves as one object from its birth and S4's separate velocities do not persist. Mixed flags (born across the face): the coarse member is refined at once (`v = v + RELV`, one dir-2 row), `refusals + 1`, `across + 1`; the row is whole and fine, and the next refresh refuses the face for it like any cut composite. No mixed flag survives a close. *Dissolution.* A row that dies while fine changes nothing (accounting only, `holon.rs`). A row that dies while coarse is refined whole at the close (dir 2) before its row is removed, so no atom is left coarse on a velocity that belonged to a pair; the pair's Out energy comes back as an In pair at the next force pass. In S5a no bond forms or breaks (a molecule is permanent); its elements follow the same rule (birth across the face is born fine and whole; a coarse element's membership is frozen, a fine one dies free). The S5c fence replays S4's `fence4` molecule with the frame set before the first frame about atom 0 only (`a_set_frame(19.25, 20, 20, 0.5)`), and stakes the counts it will read (refusals, `across`, the dir-1 and dir-2 rows and their closure) in its own SPEC before its code: no number for it is asserted here, because the pair force acts on the coarse atom between the births and the refine, and the closure is not derived until that step's SPEC derives it. S5a's across-the-face rule is the element's (born fine and whole), gated by `fence5` (15.4).

### 15.4 S5a: the rigid molecule and the fluid element on tables

Written and committed with `kernel/SPEC_S5.md` ALONE, before any S5 fragment, referee or pin exists. S4 closed on branch (a). Every count marked *scratch* comes from a JavaScript mirror of the contract kept outside the repository (`Math.sin`, `Math.log`, `Math.cbrt`, not the host libm; not a pin, and nothing here depends on it). S5a certifies the machinery bit for bit and the rule at the scale of the fence; S5b (15.5) certifies the element law's accuracy in the dense liquid and the generality of the tables. The kernel's step reads the charge, the four term rows and the bath row from tables (SPEC §1B); masses, the constraint set and the site count are water's constants in S5a, so "a new molecule is a row" is not claimed until S5b. S5a runs the wall, the bath and the element one at a time (`wall5`, `slab5`, `fence5`, `framed5`); no S5a script has the frame on with a wall pressing or with the bath on, and S5b's scene 4 is that run.

**What is built.** The engine's rigid TIP3P water in the kernel: `holon_render::tip3p::WaterMd` (`tip3p.rs`), 144 molecules of three sites in a slab 18.631 Å across, periodic across and walled above and below, leapfrog with SHAKE holding the three distances, every site-site pair cut off at 6 Å by the shifted force, a Berendsen bath at 300 K and 0.5 ps, a 2.5 fs step. On it the acuity law of S4 in the form a liquid allows: the observer's frame hands a FLUID ELEMENT up whole or the request is refused. An element is the molecules of one cell of a 3 × 3 × 4 partition (edge `L/3` = 6.2103 Å) that have held the cell together for three closes; outside the frame it moves as one object on its centre-of-mass velocity, its members' relative motion (translation and rotation both) banked, its internal pairs and its pairs with other coarse elements not evaluated; every hand-over and every pair-energy change is a ledger row.

**What the record forces.** Five things, read from the files before anything was designed.

1. *`replace0` is not S5's carrier, and the row said it was.* §8's S5 row names `tip3p`, `replace0` (the measured handoff) and the staggered chart. `replace0.rs` is 128 flexible waters on CT-3's served law: a blend of pair tables, the seam's per-unit rule, a three-body surface, a polyharmonic spline for charge transfer with its analytic gradient, a C² switch and a stochastic thermostat, 20,000 settling frames and 20,001 counted passes (7,794 s on one core, `run.log`). That law is not one a hand-written kernel can reprint at a scene that a gate can run, and its printed numbers (`+17.07 K`, `12.76x`, `1321` passes) are measurements of that law, not of anything the kernel would carry. What `replace0` measures, the flexible-to-rigid handoff, needs the flexible law first. It stays named as the swap this tier owes (below); S5 carries the rigid molecule, which is the coarse state `replace0` hands to.
2. *The banked record of `tip3p` is a file, and the kernel can regenerate it to the digit.* `tests/tip3p.rs` asserts ranges (energy wander under 5 % of the kinetic energy and drift under 0.3 % over 2,500 steps, bonds to `1e-6`, mean temperature within 8 K of 300, first O-O peak in [2.6, 2.95) Å, 1.2 to 2.2 bonds donated per molecule) and prints no number. The printed record is `data/water_slab.txt`: a header ending `T 301.4 K` and 144 lines of 15 six-decimal numbers, written by `examples/export_water_slab.rs`, which is a seeded lattice, three bath stages (`dt` 0.0005, 0.001, 0.0025 ps; `tau` 0.01, 0.1, 0.5 ps; 6,000, 5,000 and 8,000 steps) and a swap. The law of every step is `+ − × ÷`, `sqrt`, `round`: no `exp`, no `erfc`, no Ewald (the force is cut at 6 Å), no neighbour list that changes a result. So the kernel can run those 19,000 steps and print the file. Reading the slab back is not a fixed point (*scratch*: SHAKE re-projects the positions, 74 of the file's 2,160 numbers move in the sixth decimal; `T` from the file's velocities is 301.18 K against the header's 301.4), which is why the gate regenerates and does not round-trip.
3. *What cannot be derived by a portable artifact is declared, and it is four constants and one start.* `lattice` draws gaussians (`ln`, `cos`), builds the molecule by `sin` and `cos` of 52.26° and spaces it by `cbrt`; `shake` takes `sin` of the half angle; `forces` takes `powi` of `SIGMA/RC`, which LLVM folds with the host's `pow` for constants. The kernel has none of these and takes none from the host (§2). The quench is chaotic: the scratch mirror, whose libm differs from glibc in the last bit, ends at 293.6 K against the file's 301.4 K, so the start must be the host's, bit for bit. CONST5 carries `sinh`, `cosh`, `x6`, `x12`; SCENE0 carries the lattice start the exporter's `from_sites` is handed (positions before SHAKE, `cv`, `om`, 17,312 bytes); SCENE1 carries the shipped slab as parsed. All are DECLARED, digested, and every mark drawn carries the DECLARED bit (TIP3P is a fitted model, Jorgensen et al. 1983, and not the engine's derived law: §8's word "derived" for this row is amended to "DECLARED law, derived coarse law").
4. *The S4 move, applied to a lone molecule, fails in a liquid; the unit of hand-over is the element.* *Scratch*: with every molecule outside a quarter-box frame carried coarse on its own centre-of-mass velocity, two coarse molecules (which do not feel each other) overlap within 24 steps and the refine releases 9,744 kJ/mol/Å on one of them; kinetic energy goes from 686 to 3,664 kJ/mol in one step. An element's members share one velocity, so their thermal relative motion, the cause, is banked. Lone molecules outside the frame stay fine.
5. *The neighbour list is a speed device and the kernel drops it.* Pairs are taken in `i < j` order by the `R_MOL = 7.9144` Å test; the list's pairs inside that test are the same set in the same order whenever it is complete, and `forces` rebuilds it before any pass at which an oxygen is more than 0.8 Å from its listing (*scratch*: the largest move before a rebuild over the 19,000 steps is 0.79993 Å, 427 rebuilds). The referee asserts completeness at every pass.

**Arithmetic before the run.** *Stability:* the stiffest unconstrained term is the closest hydrogen-bond contact, 1.8 Å, `k ≈ 2·COULOMB·0.417·0.834/1.8³ ≈ 165 kJ/mol/Å²`, `ω = sqrt(165·100/1.008) ≈ 128 /ps`, `ω·dt = 0.32` at 2.5 fs against the leapfrog limit 2; the wall spring on the 18.015 amu centre of mass is `ω = 14.9 /ps`, `ω·dt = 0.037`; SHAKE removes the O-H and H-H modes; the element law adds no stiffness. *Long range:* every site pair is cut at 6 Å by the shifted-force form and molecules are not cut neutral, no Ewald, so the first O-O peak and the hydrogen-bond count of M4 describe the engine's cut model and not TIP3P with PME; the marks' DECLARED bit covers it. Pairs: 10,296 oxygen tests per force pass; at the slab, 3,381 inside 7.9144 Å and 13,637 of 30,429 site pairs inside 6 Å (*scratch*). The shifted-force LJ constants `vlj_c`, `flj_c` are computed by the kernel from `x6`, `x12`; the two `powi` values are the build's, so `Mirror` equal to `WaterMd` is asserted under `cargo test` and `cargo test --release`. The minimum image is `round` (half away from zero), which is not `f64.nearest`; M0 asserts that no pair of any script sits at a tie, so no plant rests on one. **Tolerances, each derived.** Unframed NVE: the record's own edges (`0.05` and `0.003` of the kinetic energy, bonds `1e-6`), read in the record's own measure (`etest`: the potential plus the kinetic energy of the mean of the two half-step velocities). Momentum: `mom_bound5 = ((6 + maxdeg)·2^-52·ACCEL)·Σ dt·Σ|k·d|₁ + (2·2^-52)·Σ (1/dt)·Σ m|p|₁`, the first term the rounding of the force sums (each site's force passes through at most `3 + (maxdeg + 1) + 2` roundings), the second the position rounding that SHAKE's `v = (p − old)/dt` turns into a velocity error; both are sums of absolute terms, so the bound is worst case and the measured residual should sit far inside. Framed energy: in the `WaterMd::energy` measure `epot + 0.5·(kb + ekin)`, a transition at a refresh moves both half-step kinetic energies by `de`, so the ledger balance is first order exact and its error is the integrator's: the bound is the unframed run's own wander plus the unframed wander as a fraction of its kinetic energy (`ρ`, *scratch* 0.029 at 16 frames) times the sum of the absolute ledger quantities (*scratch*: 31.67 + 0.029·6,704 = 226 against a measured framed wander of 37.76). It is loose by design and every term is measured in the run. Hand-over closure on the fence: `|dir2 + dir1| ≤ ((Σ m|v|₁)·(8·(2·2^-52·x_max)/dt))/ACCEL`, the eight coarse steps' SHAKE velocity noise (*scratch*: 5.6e-14 against about 3e-12). Memory: the regions of SPEC §2 hold 41,472 (`R5, V5, F5, RELV5`) + 10,368 (`VB5`) + 4,608 (`MOL5`) + 1,152 (`ELEM5`) + 6,912 (`CAND5`) + 576 (`ORDER5`) + 120 (`ROW5`) + 576 (`DEG5`) + 33,280 (`MARKS5`) = 99,064 bytes, beside CONST5 (4,096) and two scenes (17,312 used of 0x4400 each); the last region ends at 0x1E8F200 (SPEC §2 table, every base and end), inside page 488: **three pages, 486 + 3 = 489, `(memory 489 489)`**. This SPEC's first table overlapped itself (`MOL5` over `VB5` over `ELEM5`) and was re-based; gate M9 now asserts every region of S0 to S5 pairwise disjoint. S5 moves the memory from 486 to 489, so the page check in `gate.mjs:186`, `gate2.mjs:233`, `gate3.mjs:255`, `gate3n.mjs:219`, `gate4.mjs:370` and the `486 486` string in `plants4.mjs:54` (no other plants file contains it) change to 489 by one amendment committed alone before any S5 code; no other line of those files changes. (`CAND5` and `ORDER5` are zero in S5a: S5b uses them.) **Work.** Per force pass about 1.75 million `f64` operations (10,296 pair tests at about 26, 30,429 site-pair distances at 13, 13,637 interacting site pairs at about 52 with the `sqrt` and the divisions, 3,381 oxygen LJ terms at 25, the accumulations and the walls), SHAKE about 58,000 per step, 8 steps and one close per frame. **Cost, from S4's measurement and not from a duration of work.** S4: 4,128,768 pair evaluations in 0.24 s is 58 ns each; counted as about 190 operations (the binary search, the Hermite value, three axis reductions, `exp` on 91 % of them, `sqrt`), that is 0.3 ns an operation, so one S5 step is about 0.5 ms and the 19,000-step regeneration about 10 s; the scratch JavaScript mirror, which is slower than wasm, took 24.0 s for the same 19,000 steps (1.26 ms), the upper anchor. `tip3p.rs` says 0.5 ms a step for the Rust. Module size: S4's growth was 31,010 bytes, 18,496 of them tables, 12,514 code; S5 adds 34,672 of tables and, at 1.3 to 1.6 times S4's code (shake, a 144-molecule pair pass with kinds, the refresh and close, an allocator, the marks, `solve3`, about 40 exports), 16,000 to 20,000 of code: **about 150,000 to 154,000 bytes after S5a (tables 34,672, code 13,000 to 16,000: shake, the pair pass with kinds, step, init, refresh, close, marks, `solve3`) and 3,000 to 4,000 more after S5b (the allocator, the molecule-type reads), against S4's 105,253;** these are estimates scaled from S4's code, M10 reports the actual of each half, and a surprise is attributable to the half that caused it. A frame (8 steps) is about 14 million operations, about 4 ms, and a framed pass evaluates fewer pairs: *scratch*, over 16 frames about 331,000 fine and 94,000 skipped pair passes (22 % skipped, against S4's 76 %: only the elements outside a quarter-box are carried, 78 of 144 molecules).

**Gates, S5a** (`gate5.mjs`; M0 is `cargo test -p holon-kernel-ref --test kernel5_ref`, read first):

| gate | HIT iff |
|---|---|
| M0 the record (referee, read first) | (a) `export_water_slab`'s statements at HEAD reprint lines 2 to 145 of `data/water_slab.txt` byte for byte, and line 1 byte for byte except the one token `export_water.rs` (the file) against `export_water_slab.rs` (the exporter, `export_water_slab.rs:32`), the `T 301.4 K` field included; (b) both tests of `tests/tip3p.rs` pass; (c) `Mirror` equals `WaterMd` by bits (`r`, `v`, `epot`, `ekin`) after every step of the quench and of the 2,500-step NVE run, under debug and release; (d) SCENE0's rows through the kernel's init equal `WaterMd::lattice`'s state, SCENE1's equal `from_text`'s; (e) the neighbour list is complete and the wall energy is 0.0 at every force pass of the slab scripts; (f) no printed value is a decimal tie |
| M1 bits | the kernel equals `Mirror`'s pins after every call of `quench5`, `slab5(0)`, `slab5(1)`, `framed5`, `fence5`, `wall5`, `wall5b` and `rows5` |
| M2 the DECLARED inputs | SCENE0 and SCENE1 hash to the pins and CONST5's four f64 equal the referee's bits; every row of SCENE1 equals `from_text`'s parse and of SCENE0 the lattice rows; `m_init` refuses scene 4, scene 1 with a wrong digest, scenes 2 and 3 with a nonzero one, and a TERM5 table whose COULOMB_SF `p1` and LJ_SF `p2` differ, and accepts scenes 0 to 3 with their right digests |
| M3 the record regenerated | `quench5`'s 144 rows and header, formatted as Rust's `{:.6}`, `{:.4}`, `{:.1}` with line 1's file token as M0 (a) states, equal `data/water_slab.txt` line for line: 19,000 steps from a declared start, no `exp`, no host function |
| M4 conservation | `slab5(0)`: wander under `0.05·ke`, drift under `0.003·ke` (first 250 steps' mean against last 250's), both O-H distances within `1e-6` of 0.9572 at the end, momentum residual at most `mom_bound5` (the record's own edges: because `Mirror = WaterMd` by bits this gate re-runs a test whose pass is already known, and it is kept as the check that the kernel's trajectory is the record's); `slab5(1)`: mean temperature within 8 K of 300, first O-O peak in [2.6, 2.95), hydrogen bonds donated in [1.2, 2.2), each read by the record's own code; in `framed5` `work` equals the left-to-right sum of the tier-5 ledger quantities by bits, at every frame `|(elf − work) − l0|` is at most the bound above (loose by design: 226 against 37.76 measured, so it catches a layer that corrupts the energy by more than 190 kJ/mol, and the plants below are named to the gates that see smaller faults), and `ledger_count ≤ 2·E` after `framed5`, `E` the number of steps at which the pinned transition counter changed (a correct run posts at most one refresh row and one dir-3 row, and only on a step with a transition, so `2·E` is derived; a layer that posts every step reaches 256 > 2·E and fails here instead of trapping at the cap; the referee prints the correct count, which M1 equals by bits) |
| M6 closure, the fence, and the across-the-face rule | `fence5`: init refusals 2 (scene 4 and the wrong digest; M2 reads the table-shape refusals, two COULOMB_SF rows and no BATH row, outside `fence5`); refusals 8 after the cut-molecule frame, 8 after the two frames that follow, 16 after the straddled element, 16 after it is handed up whole, 24 after the face cuts it again, 24 at the end; `across5` 1 (born at the third close); live elements 1; transitions 4; fine 48 and skip 8 pair passes over 56 steps; the ledger is four rows in order, `(32, 5, dir 1, q1, price 2)`, `(33, 5, dir 3, −U, 1)`, `(40, 5, dir 2, q2, 2)`, `(41, 5, dir 3, +U′, 1)` (the dir-3 row is posted inside `$m_forces` after `steps5` is incremented, SPEC §3), `q1 < 0`, and `|q1 + q2|` at most the closure bound |
| M7 one holon per composite | after every `m_frame` of every script: exactly one tagged mark per composite, tags distinct and after every untagged mark; three untagged site marks per fine molecule and none for a coarse one; every member of an element shares one coarse flag; each molecule is in at most one element and `Σ count` equals the molecules with `grp ≥ 0`; flags bit 2 on every mark; at most 576 records |
| M9 regime | no imports; memory `489 489`; every region of S0 to S5 pairwise disjoint and inside 0x1E90000; the validator flags pass; S0's to S4's gates and plants green on the joined kernel with the page-check amendment of SPEC §2 (a fresh module instance before every script) |
| M11 the table kinds | `wall5` (the bath off, the default table): the initial wall energy is bit-equal to `0.5·K_WALL·δ²` summed over the two molecules from the kernel's own centre of mass, and within `2^-44` of the same from the declared positions (derived: `2·(4·2^-52·12.4)/0.319 = 3.4e-14`); `wall5b` (the table rewritten to `K_WALL = 30.0`, a fresh instance): the same with 30.0; the first molecule's z velocity turns negative and the second's positive, and the kernel equals `Mirror` by bits after every step; `rows5`: the kernel equals `Mirror` under the rewritten rows (charges, σ, ε, the cutoff, `T0`, `τ`; the wall row's read is `wall5b`'s) by bits after every step (referee-only, owed a banked record) |
| M10 cost, reported | bytes added by this half (code and tables apart); µs per step on scene 1, unframed and framed; the wall time of `quench5` and of `framed5` |

**Plants, S5a** (`plants5.mjs`; each must turn its FIRST-named gate red, and no gate outside its list; one per term kind: COULOMB_SF, LJ_SF, WALL, BATH, the constraint, and the charge row):

| plant | red |
|---|---|
| the minimum image's `$m_round` written `f64.trunc` | M1; also M3, M4 |
| SHAKE's stop test `worst < 1e-12` written `< 1e-9` (the constraint kind) | M1; also M3 (M4's bond edge `1e-6` stays) |
| SHAKE's second correction divided by `MASS[a]` (the constraint kind) | M1; also M3, M4 |
| `x6`'s last bit flipped (a DECLARED libm constant) | M2; also M1, M3 |
| the last bit of SCENE1's row 143 `om_z` flipped (a DECLARED input; `m_init(1, pin)` is then refused) | M2; also M1, M4 (`slab5` and `framed5` start from a refused init) |
| the shifted-force Coulomb's `1.0/RC` dropped (COULOMB_SF) | M1; also M3; M4 may |
| LJ's shifted-force constant `flj_c` computed from `x6` alone (LJ_SF) | M1; also M3 |
| the wall's spring sign reversed (WALL) | M11; also M1 |
| the bath's `lambda` with `(t0 − t)/t` (BATH) | M1; also M3 |
| the species table's H charge read from the O row (the charge row) | M11; also M1, M3 |
| `SIGMA` read from the literal `3.15061` instead of the LJ row | M11 only (the unmodified table makes it equivalent everywhere else) |
| `EPSILON`, `T0`, each read from its literal instead of its row (two plants; `rows5`) | M11 only each |
| `K_WALL` read from the literal 40.0 instead of its row | M11 (`wall5b`) only |
| the kick written `f·(a·dt)` | M1; also M3 |
| `$m_solve3`'s third cofactor term subtracted (new arithmetic: Cramer) | M1; also M3 |
| the cell's `f64.floor` of `o_x/L` written `f64.trunc` (new arithmetic: the cell) | M1; also M7 may |
| the cell edge `E = L/3.0` written `L/4.0` | M1; also M7 may |
| the element's group kick divided by the first molecule's mass | M1; also M4 may |
| the element's `dv` from the first member's `F` only | M1; also M4 may |
| the hand-over without banking (`RELV ← 0.0`) | M6; also M1, M4 |
| member `i`'s `RELV` restored to member `g − 1 − i`'s sites on the refine | M6; also M1 (A and B differ in `RELV` in the fence, so `q2 ≠ −q1`) |
| the unit of hand-over widened to a lone molecule (the `grp ≥ 0` test removed: the across-the-face rule's premise) | M6; also M1, M4, M7 |
| the refusal not counted (the `0 < ins < tot` test removed) | M6; also M1 |
| a straddled element handed up (`wantfine` written `ins_c = tot`) | M6; also M1, M4, M7 |
| an Out pair's energy not added to `pe_out` | M6; also M1; M4 may (its magnitude in `framed5` is a few hundred kJ/mol, and the bound is 226) |
| `pe_in` and `pe_out` swapped | M6; also M1; M4 may |
| an Out pair's `skip5` not counted | M6; also M1 |
| dwell of 2 instead of 3 | M6; also M1 |
| `GMIN5 = 1` (the fence's element has two members either way; only `framed5`'s pins see it) | M1; also M7 may |
| the layer posts a ledger row every step | M4 (`ledger_count ≤ 2·E`); also M1 |
| the DECLARED bit cleared on the marks | M7 |
| one tagged mark per molecule (an element gets one for each member) | M7; also M1 |
| one `Math` import | M9 |
| two regions made to overlap (`MOL5` over `VB5`, as the first draft had them) | M9; also M1 |

**The composite born across the frame's face (S4's open amendment, settled).** A row born across the face kept mixed coarse flags for one frame in S4 because its members had been coarsened one by one. Decided: only an element is ever coarse, and a molecule is fine until it is a member; an element is born at a close from fine molecules, so it is born FINE and whole; the next refresh sees its sites split by the face, counts one refusal per refresh while the face cuts it (`across5` counts the birth), and it stays fine; the same rule, at a refresh, refuses to hand up an element any of whose sites is inside, and refuses a molecule whose oxygen is inside and whose hydrogens are not. A coarse element's membership is frozen; a fine element dies when any member leaves its cell or the cell's population changes. The fence builds it by hand (Scene 2, SPEC §4): molecule A is held in a frame one cell wide while molecule B stays outside; the third close forms {A, B} with A's three sites inside and B's three outside; 8 refusals follow at once. Counted by hand: 7 frames, 56 steps; refusals `8 + 0 + 8 + 0 + 8 + 0 = 24`; transitions `2 + 2 = 4`; the only pair is within 7.9144 Å throughout, so 32 fine passes before the hand-over, 1 Out and 7 skipped, 1 In and 7 fine after, 8 more at the end: fine 48, skip 8. *Scratch* confirms all of these and gives the energies: `q1 = −1.1417063050265`, `q2 = +1.1417063050265`, `−U = −2.4456`, `+U′ = +2.4171`; the dir-1 and dir-2 quantities close to `5.6e-14` kJ/mol; the rows' `t` are 32, 33, 40, 41 (the dir-3 rows carry the incremented step).

**Branches, S5a** (one per outcome, read in this order; the first that matches applies):
(a) M0 (a) red, the exporter at HEAD no longer reprints the record (lines 2 to 145, or line 1 beyond the one token): the commit that moved it is found (the slab, `tip3p.rs`, or the host libm), the file and SCENE0's digest are re-banked at HEAD in a dated amendment committed ALONE before any kernel pin is run, and M3 is read against the re-banked file.
(b) M0 (a) green, M0 (c) red under one profile only (debug against release): the constants `x6`, `x12`, `sinh`, `cosh` are the profile that wrote the record; the amendment names it and CONST5 is regenerated from it before any pin.
(c) M0 (a) green, M0 (c) red under both profiles: `Mirror` is wrong; fixed against `WaterMd` before any pin, recorded as an amendment after.
(d) M0 (b), (d), (e) or (f) red: the record or the referee's reading of it changed; amended and re-banked before any pin.
(e) M0 green, M1 red: a kernel fault; fix and rerun, recorded as an amendment after the run.
(f) M0 and M1 green, any one of M2, M3, M4, M6, M7, M9, M11 red: a gate or kernel fault of that gate's kind; fix, rerun, amended after the run; the finding is not banked until it is green.
(g) M0 to M4, M6, M7, M9, M11 all green: the rigid TIP3P slab, its tables and its fluid element at the fence's scale stand in the kernel, the banked slab file regenerated to the digit from a declared start, no libm, the across-the-face rule gated; S5b may be staked-run.

**Decided, and where each lands.** (1) The transition energy of all-coarse triples and quadruples (§8's item): for a pair-additive law it is the sum of the group's pair energies, each posted as a dir-3 row with the count as price, which is what `$m_forces` does; the TIP3P law has no three-body term, so the item is closed for this law, and S5d (the triple kinds) states its own. (2) The swap of `replace0`'s law for TIP3P is S5e's, certified against the input it replaces. (3) The staggered chart (RESPONSE-1's face-momentum closure defect `D`: `0.180` at 200 m/s on the face chart against `0.622` on the cell chart) is a reader of recorded walks and not a kernel step; the element carries the cell chart's variables (`n̄_c` is `count`, `p̄_c` the element's momentum) and S5 claims nothing about the chart. (4) The bath under a frame: a framed run is constant energy by contract (`m_set_frame` clears the bath) and S5b's scene 4 gates that no bath term enters the ledger. (5) The element law's decay with the horizon: S5b's M5b measures it. (6) `read = 1` as the allocator's price is the crude count S4 named; the held-out description length per composite is a later table swap and S5b's M8 is stated against `read = 1`.

**What is not claimed.** That TIP3P is derived (it is a declared, fitted model; every mark says so). That the coarse law is accurate at any horizon (S5b measures the horizon). That the cell partition, the population floor of 2, the dwell of 3 closes or the 8 steps a frame are derived: they are this stake's declarations: S4's `DWELL_K = 3` is a dwell of a bound pair, a precedent for the number only, and `FSUB5 = 8` is the ladder scene's drawing cap `MAX_STEPS`, a reason of convenience and not a derivation; the readings are accuracy against a comparator at these values, not claims about them. Long-range electrostatics (the force is cut at 6 Å by the engine's own law; no Ewald). Anything about the flexible molecule.

### 15.5 S5b: the dense-liquid reading, the allocator and the molecule-type column

Lands after S5a is green; its contract is `kernel/SPEC_S5.md` §10; it changes no S5a pin. It adds code only where S5a left it zero (`CAND5`, `ORDER5`, `m_alloc`, `m_use_alloc`, mode 2) and reads from a new `MOLTYPE5` row what S5a held as water's constants (SPEC §10 item 1; the type of each molecule lives in `MTYPE5`, a new region of 144 × 4 bytes at 0x1E8F400, so no S5a base moves).

**`Ring` against `Bits` (§8's item) is separable on this carrier, and S5b says why. These are properties of any `read = 1` carrier, known before any run; M8 gates only the bit-equality.** At the first step every holon is one molecule: the same read (one tagged mark) and the same work (three site marks), so `Bits`' order falls through its equal products to the distance tie-break and selects `Ring`'s set at every budget, as at S4. Once the layer has formed elements the work differs, `3·g` marks for an element of `g` molecules against 3 for a lone one, while the read stays one, so `Bits` takes the cheap composites first and passes over one that does not fit, and `Ring` stops at the first that does not fit. With read fixed, taking the smallest first and passing over the unfit maximises the number of composites for any budget, so `Bits ≥ Ring` is a theorem of this carrier and the gate is about whether the scene separates them. *Scratch*, after three closes (80 composites: 16 elements, 64 lone molecules), budgets 72 to 432 marks: `Ring` reads 16, 26, 35, 45, 58, 80 composites and `Bits` 24, 48, 67, 73, 77, 80, differing in 10, 32, 46, 40, 25 and 0 composites. This is the crude price S4 named (a count of what is read); the held-out description length per composite is not built.


**Gates, S5b** (the S5a gates stay in force and are re-run unchanged):

| gate | HIT iff |
|---|---|
| M5 fine meets coarse (a regression reading) | `framed5` at 16 frames: the rms displacement of the molecules wholly inside the frame at the start (18 of 144, *scratch*), framed against the unframed run at step 128, is at most their rms displacement over the unframed run. The comparator is "the coarse law must beat doing nothing"; the horizon is the 16 frames of `framed5`; *scratch* reads 0.741 Å against 1.544 Å (0.19 against 0.98 at 64 steps and 1.91 against 2.49 at 256), so this gate holds before it is run and is kept to pin the numbers by bits |
| M5b the horizon | `framed5` is run to 32, 64 and 128 frames; the ratio framed-to-comparator is pinned at each and the first horizon at which it reaches 1.0, if any within 128 frames, is reported as a number of frames |
| M8 `Ring` against `Bits` | `alloc5`: the kernel's selection equals `holon_draw::alloc::Ring` and `Bits` on the same candidates by bits at all twelve budget-kind calls before and after the third close; as assertions inside the gate, before the third close the two select the same set at every budget, and after it `Bits` selects at least as many composites at every budget |
| M12 the kinds together | scene 4 (SPEC §10 item 2): the wall energy is nonzero while the element is coarse, the ledger closes, the element's momentum changes by exactly the pushed impulse, and no bath term is in the ledger under the frame; the kernel equals `Mirror` by bits |
| M13 the molecule-type column | scene 5 (`rows5` with the diatomic): every read of mass, `nsites`, `ncons` and constraint `d` has a distinguishing run, the kernel equals `Mirror` by bits, and S5a's pins re-run unchanged on water |
| M9, M10 | as S5a, with S5b's bytes added and reported separately |

**Plants, S5b**: the wall force left out of the element's kick sum (M12; also M1); the bath left on under a frame (M12; also M1); the diatomic's mass read from the water row (M13; also M1); `nsites` read as 3 for the diatomic (M13; also M1); `ncons` read as 3 (M13; also M1); the constraint `d` read from the first row of the type table (M13; also M1); `Bits` compared with `<` instead of `>` (M8); `Ring` passing over a composite that does not fit instead of stopping (M8); the cell-partition plants of S5a re-run against `framed5` (M1).

**Branches, S5b** (first match applies):
(a) M5, M5b, M8, M12, M13, M9 green and the ratio reaches 1.0 within 128 frames: the element law's horizon is banked as a number of frames, which is the tier's price for an element; S5 is certified.
(b) the same gates green and the ratio stays below 1.0 at 128 frames: banked as "no crossing within 128 frames, ratio r at 128"; S5 is certified.
(c) any of M5, M8, M12, M13, M9 red with S5a green: a fault of that gate's kind; fix, rerun, amended after the run; not banked until green.
(d) an S5a pin changed by S5b's code: the S5b change is reverted to the last green state and redone (S5b changes no S5a pin).

**Not claimed by S5b**: any accuracy beyond the horizon it reports; that `read = 1` is the right price; the diatomic as a physical molecule (it is a table row with no banked record).

### 15.6 S5r: the law between coarse elements, and the hand-over's place in the step

Written and committed with `kernel/SPEC_S5.md` Amendment 18 ALONE, before any S5r line of the referee, the pins or the kernel exists, on the research lead's word of 2026-12-22 ("go autonomous from here"). S5b's gates are green on two runs and its staked read is a halt (`kernel/S5B_RESULTS.md`); the ruling on its branch and on whether it ships is the research lead's and is not taken here. S5r changes no S5a pin and no S5b pin: rule 0 is S5a's law in S5a's order, and every script of `gate5.mjs` and `gate5b.mjs` runs under it.

**What was read before this stake.** Three reads. The last two are scratch (`kernel/s5b_runs/rescue_scratch/`: a patch to the referee kept out of the tree, and its logs), and every number marked *scratch* below is theirs; scratch's form 1 moved its coarse molecules through SHAKE, which this stake does not.

1. *S5a's element law ends.* `horizon5` halts in frame 59. S5a's force pass skips every pair of two coarse molecules while each element moves on its own velocity, so two coarse elements pass through one another, and a later hand-over opens their pairs at whatever distance they have reached (`S5B_RESULTS.md`).
2. *One rule in two forms runs 512 frames.* The rule: a pair is skipped only while its two molecules move as one object. Form 1, each element is an object: a pair of two coarse molecules of different elements is evaluated. Form 2, the coarse set is one object: S5a's skip stands and every coarse site moves on one velocity. *Scratch*, at two positions of the frame: neither form halts in 512 frames and no two oxygens come within 2.391 Å; S5a's law halts in frames 59 and 56 (`read_512.log`).
3. *The framed water's heat is the hand-over's place in the step.* *Scratch*, either form in S5a's order: the true energy (every pair evaluated, the walls, the banked velocities put back) rises by 198 to 712 kJ/mol in 512 frames; its steps that refine carry +226 to +710 and all its other steps together −28 to +9; the unframed run's changes by −10.6 (`warm_512.log`). S5a's step hands over before the kick, and that kick uses the forces of the last pass, in which the pairs about to open were skipped: a refined composite moves one step without them, and the pairs open at another energy than they closed with. The fence's pinned rows hold it for one pair: `−U = −2.4456`, `+U′ = +2.4171`. The ledger books the difference as work, so `|(elf − work) − l0|` closes while the true energy rises. With the hand-over moved to between the drift and the force pass the true energy changes by −2.9 and −0.1 kJ/mol (form 1) and by −11.8 and −7.7 (form 2) in 512 frames, and neither form halts (`read_512_reorder.log`); S5a's law with the hand-over moved halts in frame 95 at the first position.

**What is built.** One selector, `rule5`, set by `m_set_rule(k)` after `m_init` and before a frame is set: 0 is S5a's law and order; 1 and 2 are the two forms. Under rule 1 or 2 a framed step differs from S5a's in three places and nowhere else (Amendment 18 gives each to the operation):

- *The hand-over stands between the drift and the force pass.* The pass then reads the flags the next kick uses: a pair that opens is evaluated where it is first accumulated, and a pair that closes where it was last accumulated. `kb` takes the hand-over's kinetic change, so `elf − work` is first order exact across it, as in 15.4.
- *The pair test.* Rule 1: a pair is skipped while both molecules are coarse members of one element. Rule 2: while both are coarse, which is S5a's test.
- *One object, one motion.* Rule 1: a coarse element's sites hold one velocity by bits (the hand-over sets it and the element's kick adds one `dv` to each) and each site moves by `r + v·dt`, with no SHAKE and no velocity rewrite. Rule 2: the coarse set is kicked by its summed force over its summed mass, and every coarse site moves by one `V·dt`, `V` the coarse sites' mass-weighted mean velocity after the kick; each element keeps its own velocity in `V5`, which is its velocity relative to the object banked in place, and S5a's refine returns it. A coarse object translates and does not rotate, as S5a's element.

**Arithmetic before the run.**

*The identity the gate reads.* Write `E = epot + ekin` as the kernel holds them, `W = m_work`, and `H` for the true energy: every pair evaluated, the walls, and the kinetic energy of `v + RELV`. At any step `H − (E − W)` is the energy of the pairs now skipped as they stand less as they were recorded on leaving, plus the sum over returned pairs of `u_in − u_out`, plus the bank's closure residual. Under one object, one motion a skipped pair's separation changes only by the rounding of `r + d`; so with everything refined `W` is rounding and `H = E`: what the frame borrowed, it returned. Under S5a's order `W` at the end of `fence5` is `q1 + q2 + (U′ − U) = −0.0285` kJ/mol from one pair, and under S5a's law the separations of skipped pairs change by ångströms.

*The bound `B` on `|W|` with everything refined* (Amendment 18 item 6; every term is a sum of absolute values the referee forms in the same run; `u = 2^-53`). (i) *The translation.* A coordinate moved by `fl(x + d)` errs by at most `u·X` a step, `X` the largest of the side and every `|coordinate|` reached. Two sites of one object take the same `d` by bits, so after `t` steps a site-pair separation has changed by at most `2·t·u·X` a coordinate, and each of its two evaluations `fl(fl(x_a − x_b) − shift)` adds `3·u·X`: `δ_t = (t + 3)·2^-52·X`. A returned pair's energy then differs from its recorded one by at most `δ_t·G + 14·h·δ_t²`, `G = Σ|k·d|₁` over its site pairs at the return and `h` a bound on a site pair's second derivative at the pair's smallest site distance; `B` takes the first term twice, the factor covering the rounding of `k`. (ii) *The evaluations.* A site pair's energy passes at most 41 roundings measured against `a = |qq|/r + 4ε(s¹² + s⁶) + |vlj_c| + (r + rc)·|flj_c|`, a pair's sum 9 more (64 is taken), and a row's sum over `nio` pairs `nio` more. (iii) *The bank.* `ekin` over at most 432 sites errs by at most `437·u·K`; a coarsen and its refine close to within `(2n + 6)·2·u` times the kinetic energies at their two rows, `n ≤ 432` the element's sites (the subtraction `v − vc`, the sums for `vc`, the division, the return `v + RELV`); `2^12` is taken on `K_before + K_after` of each refresh row. (iv) *The sum* of `R` rows errs by at most `R·u·Σ|q|`. (v) *The cutoff.* A pair inside `R_MOL` at one of its two passes and outside at the other carries at most `9·|qq|·ε²/(r·rc²)` with `ε < 1e-9` Å, under `2^-50` kJ/mol. The rounding terms are taken with `2^-52` in place of `u`, the factor covering second-order terms and the bound's own sums. An estimate before any run: the fence's `B` is of order `1e-10` kJ/mol (`δ_8 = 11·2^-52·20 = 4.9e-14` Å on one pair, two refresh rows) against the fault's 0.0285; the liquid's is of order `1e-3` (under 5·10⁴ returned pairs a run from scratch's 410 to 1,028 hand-overs and the slab's 47 neighbours inside `R_MOL`, `G` of order 10³ kJ/mol/Å, `δ_t ≤ 2.3e-11` Å) against the fault's 198 to 712. `B` is worst case by design, and the returned pairs' own `Σ|u_in − u_out|` is pinned beside it.

*The bar of one motion.* Sites `a` and `b` of one object take the same `d` in a step: `p′ = p + d + e`, `|e| ≤ u·|p′|`. The gate's `D = fl(p′ − p)` adds at most `u·|D|`, so `|D_a − D_b| ≤ u·(|p′_a| + |p′_b| + |D_a| + |D_b|)` a coordinate and the bar is twice that, the factor covering the gate's own subtraction and sum. A velocity rewrite `(p − old)/dt` on a coarse site moves its last bits (`2^-52·20/0.0025 = 1.8e-12` Å/ps), which the bit-equality of an element's velocities reads at once.

*The fence under the new order, counted by hand.* The calls are `fence5`'s. The refusals, `across`, the live element and the transitions are S5a's: 8, 8, 16, 16, 24, 24; 1; 1; 4. The coarsen is the hand-over of step 33 and its row and the Out row both carry `t = 33`; the refine is the hand-over of step 41 and its row and the In row carry `t = 41`: 32 fine passes before, 1 Out and 7 skipped, 1 In and 7 fine, 8 more: fine 48, skip 8, as S5a. The pair is in one object through the 8 drifts of steps 34 to 41, so `t = 8`.

*Rule 2's energy.* `ekin` counts each coarse element on its own velocity. The object's motion carries `½·M·V²` of it and the rest is constant while the coarse set is unchanged, because every coarse site takes the same `dv`; the kick's work `F·V·dt` is the change `Σ m·v·dv = M·V·dv` of the counted kinetic energy, so the ledger's rows are S5a's and the momentum the kernel sums is the momentum of the motion.

*Work.* *Scratch*, with the hand-over moved: rule 1 skips 5.2 % and 4.4 % of pair passes, rule 2 23.9 % and 38.7 %; a coarse molecule under either rule costs no SHAKE. Module size: an estimate of 1,500 to 3,000 bytes over S5b's 168,912 (the step's branches, the object's kick and drift, two exports); R10 reports the actual.

**Gates, S5r** (`gate5r.mjs`; R0 is `cargo test -p holon-kernel-ref --test kernel5r_ref`, read first; the S5a and S5b gates stay in force and are re-run unchanged):

| gate | HIT iff |
|---|---|
| R0 the referee (read first) | (a) `pins5.json`, `pins5b.json` and `pins5b_h.json`, written again by the changed referee, are byte-unchanged; (b) under rule 1 and under rule 2 a frame that holds every site (`half = +∞`) gives the unframed run's `R5` and `V5` by bits over 64 steps; (c) in every S5r script the sites of each coarse element hold one velocity by bits at every force pass, every returned pair has the minimum image it left with and is within its own bar (Amendment 18 item 6), and a pair entered with no record or a record never returned carries at most `2^-50` kJ/mol beyond its evaluation's rounding; (d) `m_set_rule` under a frame returns −1 and changes nothing |
| R1 bits | the kernel equals `Mirror`'s pins after every call of `fence5r(1)`, `fence5r(2)`, `free5`, `floor5` and the four `rescue5(k, p)` |
| R2 nothing moved | `gate5.mjs` and `gate5b.mjs` are green on the new module with their pins unmoved, and `plants5.mjs` and `plants5b.mjs` run whole on the new source with every plant red on its list |
| R3 one object, one motion | after every call of `fence5r` and in each of the 64 single steps that end each `rescue5`: the sites of every coarse element hold one velocity by bits; over each of those single steps, for every object coarse before the step (rule 1 an element, rule 2 the coarse set), each site's displacement `D = p′ − p` differs from that of the object's first site by at most `2^-52·(|p′_a| + |p′_b| + |D_a| + |D_b|)` a coordinate; and each window starts with at least one coarse element |
| R4 the frame returns what it borrowed | `fence5r(k)`: refusals 8, 8, 16, 16, 24, 24; `across5` 1; live elements 1; transitions 4; fine 48 and skip 8; the ledger is four rows in order, `(33, 5, dir 1, q1, 2)`, `(33, 5, dir 3, −U, 1)`, `(41, 5, dir 2, q2, 2)`, `(41, 5, dir 3, +U′, 1)`, `q1 < 0`; and `|m_work|` after the last call is at most `B`. `rescue5(k, p)`: `m_work` equals the left-to-right sum of every drained row's quantity by bits; `ledger_count ≤ 2·E` over the 64 single steps, `E` the steps at which the transition counter changed; and after the frame is opened to `+∞` and one step taken no molecule is coarse and `|m_work| ≤ B`. `B` is the referee's, from the same run. A run that halts leaves R4 unread, which is red |
| R5 the read | each of the four `rescue5(k, p)` returns from 512 `m_frame(1)`. Pinned for each: M5's ratio after every frame and the first frame at which it reaches 1.0; the same ratio for `floor5` against `free5` over the same molecules; `m_wander` beside `free5`'s; the skipped share `skip/(skip + fine)`; the transitions. Pinned from the referee: the true energy after every frame beside `free5`'s; the smallest oxygen-oxygen distance of two coarse molecules of different elements, of a coarse and a fine molecule, and of two fine ones; the largest energy of a returned pair; the returned pairs' `Σ|u_in − u_out|` and its largest term; the fine molecules' temperature over frames 17 to 512; the temperature of the true kinetic energy; the molecules wholly inside the box |
| R9 regime | no imports; memory `489 489`; the validator flags pass; no region is added and every region of S5 stays pairwise disjoint |
| R10 cost, reported | bytes added; ms a step unframed beside S5a's shipped module on the same steps with the same bits, and beside `WaterMd`, as `S5B_RESULTS.md` reads them; ms a framed step over frames 17 to 48 at the first position under rules 0, 1 and 2 |

**Plants, S5r** (`plants5r.mjs`; each turns its first-named gate red, on `gate5r.mjs`):

| plant | red |
|---|---|
| under rules 1 and 2 the hand-over put back before the kick (S5a's order) | R4 (`fence5r`: `U′ ≠ U`); also R1 |
| the hand-over's kinetic change not carried into `kb` | R1 |
| the refresh row stamped before the step counter is incremented | R4 (the fence's rows); also R1 |
| the refine's `v + RELV` dropped | R4; also R1 |
| rule 1's pair test without the element (`grp_i = grp_j` dropped: S5a's skip, so elements pass through one another) | R4 (a run that ends has `|m_work|` above `B`; a halt leaves it unread); also R1, and R5 where the run halts (*scratch*: frame 95 at the first position) |
| rule 1's coarse sites sent through SHAKE and the velocity rewrite | R3; also R1 |
| rule 2's coarse elements moved each on its own velocity | R3; also R1, R4 |
| rule 2's `dv` from the first coarse molecule's force alone | R1 |
| rule 2's `V` the plain mean of the coarse sites' velocities | R1 |
| `m_set_rule(2)` stores 1 | R1 |
| `m_set_rule` stores 0 whatever `k` (S5a's law runs) | R5 (`rescue5(k, 1)` is then `horizon5`'s framed half, which halts in frame 59: `pins5b_h.json`); also R1, R4 |

**Branches, S5r** (first match applies):
(a) R0 red: the referee is wrong or its change moved a pin; fixed before any S5r pin is written, recorded as an amendment after.
(b) R0 green and R1, R2 or R9 red: a kernel fault, or an S5a or S5b pin moved by S5r's code (that change is reverted and redone); fix, rerun, amended after the run.
(c) R0 to R2 green and R3 or R4 red on `fence5r` under a rule: that rule's order or motion is wrong at one pair; nothing of the liquid is quoted for that rule; fix, rerun, amended after the run.
(d) the fence green under both rules, and R3, R4 or R5 red in the liquid under both: the rule does not rescue the framed liquid as staked; banked as that, with the frame of the halt or `|m_work|` beside `B`; campaign 150 keeps its need.
(e) the liquid green under one rule and red under the other: banked for the green rule with the other's fault beside it. Rule 1 alone green: the cube needs a law on totals between closed objects before level 2 (campaign 149's faces). Rule 2 alone green: the level-2 stake is written on rule 2.
(f) every gate green under both rules: the law between coarse elements is one object, one motion, with the hand-over between the drift and the force pass; the readings are banked for both forms; the level-2 stake is written on rule 2, the form in which the pairs between closed composites cost nothing, and rule 1 stays as its control.

**Decided, and where each lands.** (1) Rule 0 stays: S5a shipped on it and its pins are the record; S5a's heat on refining steps is recorded as a finding about rule 0 in S5r's results. (2) The two positions of the frame are scratch's: the box centred on the slab's axis and the box at a quarter and three quarters of the side, half-width a quarter of the side. (3) 512 frames, 4,096 steps, 10.24 ps: the length scratch read. (4) The floor is the unframed run from a start moved by `1e-10` Å in one coordinate: the ratio two unframed runs reach by chaos alone, which the framed ratio is read beside. (5) Which form the cube takes is keyed to the branches above before the run.

**Not claimed by S5r.** That the fine region of a framed run samples the unframed liquid: its temperature is reported and has no derived bar (*scratch*: 278.9 to 296.0 K against 294.4), and whether the hand-over selects is campaign 151's locality test. Any horizon beyond the read. That a rigid object is the right coarse state of a liquid at any size: it is S5a's element carried to the coarse set, and campaign 151 reads its price. A frame that moves, more than 144 molecules, or a composite carried without its members (campaign 149). Speed: R10 reports it, and whether S5r ships is the research lead's.

### 15.7 S5m: the element of elements on the ground, and the slab tiled 3 × 3

Written and committed with `kernel/SPEC_S5.md` Amendment 21 ALONE, before any S5m line of the referee, the pins or the kernel exists, on the research lead's word of 2026-12-22 ("go autonomous from here, should be viable and a short path to the water cube on the walk"). S5r is read at branch (f) (`kernel/S5R_RESULTS.md`): the level-2 stake is written on rule 2. Whether S5b or S5r ships is the research lead's and is not taken here. S5m changes no S5a, S5b or S5r pin. It takes the place of the draft `kernel/S5_LEVEL2_STAKE_DRAFT.md`, which built its parent of S5a's elements; what it keeps of the draft and what it drops is under "Decided".

**What was read before this stake.** S5r, and one scratch read (`kernel/s5r_runs/level2_scratch/`: a patch to the referee kept out of the tree, and its two logs); every number marked *scratch* below is that read's.

1. *Above the skin a level is a record.* Rule 2's object with the mass of the cube at 1 km (`3.34e37` molecules) moves at `1.1e-36` and `2.4e-36` Å/ps, and the run equals the run with the object held at rest, digest for digest, at both positions of the frame (*scratch*). With the object at rest a coarse molecule never moves and two coarse molecules never meet in the force pass.
2. *A molecule in no element needs a guard.* S5a hands up elements only. On 1,296 molecules a frame at rest then leaves 629 and 623 molecules fine at some frame after the third, to the scene's edge, 23.29 Å beyond the box; with a lone molecule handed up once no site of it is within one cell edge of the box, 180 and 166, no farther than 7.06 Å (*scratch*).
3. *The frame returns what it borrowed at that size.* 46 framed runs of 512 frames, 14 of them on 1,296 molecules: none halts, every pair that left returned, `|m_work|` with everything refined is at most `4.8e-10` kJ/mol against `8.1e-5` or more on 1,296 (*scratch*). The ratio of M5 at 16 frames reads 0.5481 and 0.4426 on 1,296 molecules with the guard, 0.5444 and 0.4417 on the slab under the same law.

**What is built.** Four things, each given to the operation by Amendment 21.

- *Rule 3, the ground.* Rule 2 with its object at rest: the coarse set is one object of the cube's mass. No coarse site's position or velocity is written; the force the fine molecules and the walls put on the coarse set is summed and its impulse kept (`jg5`). The pair kind is rule 2's. A pair of two molecules coarse now and at the last pass is not visited, so the force pass's work is the pairs with a molecule that is fine now or was at the last pass.
- *The guard.* Under rule 2 or 3 a molecule in no element is handed up alone, a composite of one, when it is not wanted fine and no site of it is inside the box widened by `guard5`. No element is born in a cell that holds a coarse molecule. The guard is one cell edge, DECLARED.
- *Scene 6.* The slab tiled 3 × 3: SCENE1's 144 rows nine times, copy `t` moved by `(t mod 3, t div 3)` slab sides in x and y; 1,296 molecules, side 55.892949 Å, 9 × 9 × 4 cells.
- *The mesh module.* The same hand-written text on a larger memory: `kernel_s5m.wasm`, built from `src_s5/99_water5.wat`, S5's two generated tables and its own memory fragment, with room for 1,296 molecules above S5's pages. `kernel_s5.wasm` keeps its 489 pages, its bases and its byte counts; every size in the text is a global of the memory fragment.

**Arithmetic before the run.**

*The ground is the cube's limit.* Rule 2's kick gives every coarse site `dv = ((ΣF)·(ACCEL/M))·dt`. With `M` the cube's `6.0e38` amu and `|ΣF|` of order `10³` kJ/mol/Å, `dv` is of order `4e-37` Å/ps and a step's `V·dt` under `1e-38` Å: both vanish in the sum with a velocity of order 1 Å/ps and a coordinate of order 10 Å, whose last bits are `1e-16` and `2e-15`. So rule 3 is rule 2 at the cube's mass whenever no coarse site holds a velocity or a coordinate under `2^52` times those. L0 reads the equality by bits and does not lean on this estimate.

*What rest gives the ledger.* Under rule 3 a pair that leaves the force pass has two molecules at rest until one of them is fine again, at which pass it returns: its two evaluations read the same coordinates, so `u_in = u_out` by bits, and Amendment 18's translation term `δ_t` is 0. `B` is formed as there and is an upper bound still; the referee asserts the equality at every returned pair.

*The fence under rule 3, counted by hand.* `fence5m` is `fence5r`'s calls. The counts and the row stamps are `fence5r(2)`'s: refusals 8, 8, 16, 16, 24, 24; `across5` 1; live 1; transitions 4; fine 48 and, by Amendment 21 item 4, skip 1, the Out pair, where rule 2 reads 8; rows `(33, 5, dir 1, q1, 2)`, `(33, 5, dir 3, −U, 1)`, `(41, 5, dir 2, q2, 2)`, `(41, 5, dir 3, +U′, 1)` with `U′ = U` by bits. Between steps 33 and 41 no site of either molecule changes, and the three `jg5` stay 0.0: scene 2 has no fine molecule then and its molecules stand between the walls.

*The lone molecule, counted by hand.* `lone5` is scene 2 with a guard of 1.0 Å. Molecule 0's sites stand at `x` = 6.443, 7.2 and 7.957 and molecule 1's at 10.843, 11.6 and 12.357, all at `y` = 9.0 and `z` under 0.6. Frame 1: the box is `x` 4.2 to 10.2, widened 3.2 to 11.2. Molecule 1 has no site in the box and one in the widened box: it stays fine, and there is no row. Frame 2: the box is `x` 5.7 to 8.7, widened 4.7 to 9.7. Molecule 1 has no site in the widened box and is handed up alone at the hand-over of step 9: row `(9, 5, dir 1, q1, 1)`, `q1 ≤ 0` (its rotation leaves the counted kinetic energy). The pair keeps one fine molecule and is evaluated at every pass; `jg5` takes the force on molecule 1 times `dt` at the kicks of steps 10 to 17, eight terms, the eighth before step 17's hand-over. Frame 3: the box is at `y` = 18.3 and molecule 0 is handed up alone at step 17: rows `(17, 5, dir 1, q2, 1)`, `(17, 5, dir 3, −U, 1)`. From step 18 both are at rest, their pair is not visited, and `jg5` takes `+0.0`: it holds its bits. The third close finds both coarse, so no element is born. Frame 4: the box is `x` 2.2 to 12.2 and both are wanted fine at step 25: rows `(25, 5, dir 2, q3, 2)`, `(25, 5, dir 3, +U, 1)`, the same `U` by bits. Five rows; transitions 4. The fourth close sees two fine molecules that have dwelt, and an element is born.

*The reach.* A fine molecule in no element has a site inside the widened box, so its oxygen is within `fhalf + g + OH` of the centre on each of x and y. A fine element has a site inside the box and its members shared a cell at the last close, so a member's oxygen is within `fhalf + E + OH + w`, `w` its travel in the 8 steps since. With `g = E` both are `4.6577 + 6.2103 + 0.9572 + w`; *scratch* reads 11.79 Å. A molecule a fine one meets is within `R_MOL` more: 19.7 Å, under half of scene 6's side (27.95 Å). So on scene 6 no evaluated pair is wrapped while the frame stands in the middle copy, and what lies beyond 19.7 Å of the centre enters no evaluation. On the slab (half side 9.32 Å) the frame meets its own images, as S5r's runs do.

*Work.* Scene 6 unframed tests 839,160 pairs a pass and evaluates about 30,456 (47 neighbours inside `R_MOL` a molecule). *Scratch*, rule 3 with the guard: 82.5 and 85.9 fine molecules in the mean (most 180), 88.7 % and 89.6 % of the pairs inside `R_MOL` skipped. The kernel's walk visits `i < j` with a fine-now-or-before molecule: about 86 × 1,296 = 111,000 distance tests a pass, 13 % of the full pass, and none between two molecules at rest. An estimate before any run: a mesh step of order 1 ms, `WaterMd` on the same 1,296 molecules of order 5 ms; L10 reads both. Module sizes: an estimate of 3,000 to 6,000 bytes over S5r's 170,118 for `kernel_s5.wasm`, and 60,000 to 80,000 bytes for the mesh module, which holds no S0 to S4 text.

*The compounding ratio.* *Scratch*: the ratio at 16 frames on 1,296 molecules over the slab's under the same law is `0.5481/0.5444 = 1.007` and `0.4426/0.4417 = 1.002`.

*The far set.* `far6` moves by 0.25 Å in x, after frame 16, every molecule farther than `fhalf + 2·E + R_MOL` = 24.99 Å from the centre in x or y: about `1,296·(1 − (49.98/55.89)²)` = 260 molecules, each at rest and 5.0 Å or more beyond the reach after the move. The move is in x so that no wall term changes: every energy the kernel holds is then the same sum, and the gate compares `m_work` and the rows by bits as well as the sites.

**Gates, S5m** (`gate5m.mjs`; L0 is `cargo test -p holon-kernel-ref --test kernel5m_ref`, read first; the S5a, S5b and S5r gates stay in force and are re-run unchanged):

| gate | HIT iff |
|---|---|
| L0 the referee (read first) | (a) `pins5.json`, `pins5b.json`, `pins5b_h.json` and `pins5r.json`, written again by the changed referee, are byte-unchanged; (b) on scene 6, unframed, `Mirror` equals `WaterMd::from_sites` of the same 1,296 molecules by bits over 64 steps: positions, velocities, forces, energy; (c) under rule 3 a frame that holds every site gives the unframed run's `R5` and `V5` by bits over 64 steps, on scene 1 and on scene 6; (d) rule 2 with the cube's far mass gives rule 3's state digest after every one of 512 frames, at both positions on the slab and at the first on scene 6 with the guard, and with a far mass of 8 slabs it does not; (e) in every S5m script every site coarse before and after a step is unmoved, every returned pair has `u_in = u_out` by bits and the minimum image it left with, and the pair records close as R0 (c) reads them; (f) at every force pass under rule 3 every pair that is evaluated has a molecule fine now or at the last pass; (g) `m_set_guard` under a frame, under rule 0 or 1, or with a guard not above 0 returns −1 and changes nothing, and `m_init_m(6, fnv1)` is refused where `N_MAX` is 144 |
| L1 bits | the mesh module equals `Mirror`'s pins after every call of `fence5m`, `lone5`, `rest5(p)`, `free6`, `floor6`, `mesh6(p)`, `walk6` and `far6(p)`; `kernel_s5.wasm` equals the same pins of `fence5m`, `lone5` and `rest5(p)`; the mesh module reprints `pins5r.json`'s `fence5r(1)`, `fence5r(2)` and the first 64 frames of `rescue5(2, 1)` |
| L2 nothing moved | `gate5.mjs`, `gate5b.mjs` and `gate5r.mjs` are green on the new `kernel_s5.wasm` with their pins unmoved, and `plants5.mjs`, `plants5b.mjs` and `plants5r.mjs` run whole on the new source with every plant red on its list |
| L3 at rest, whole or not at all | Amendment 21 item 7's first two readings at every point it names (the second also after every `m_frame` of the two fences): a molecule coarse before and after a step holds its `R5` and `V5` by bits; no element has coarse and fine members; under a guard no fine molecule in no element has every site outside the widened box. `fence5m`: between its coarsen and its refine no site of either molecule changes |
| L4 the ground's impulse | Amendment 21 item 7's third reading: the three `m_ground` after a step equal the gate's own sum of the coarse sites' forces before it, times `dt`, added to their values before, by bits, over the 64 single steps of each `rest5`, `mesh6` and `walk6`; `lone5`: `m_ground(0)` is 0.0 after frame 1 and changes in frame 2 and in frame 3, and the three hold their bits after frames 3, 4 and 5; `fence5m`: the three are 0.0 throughout. REPORTED beside it: the largest change of `Σ mass·V5 + ACCEL·jg5` in x and y over each run |
| L5 the price one level up | `mesh6(p)` at 16 frames: M5's ratio over the molecules wholly inside the box at the start, against `free6`, is under 1.0 at both positions. Pinned by bits: that ratio, `rest5(p)`'s against `free5`, and `floor6`'s against `free6`. REPORTED: `mesh6(p)`'s over `rest5(p)`'s, the first read of how the price compounds from the slab to nine slabs |
| L5b the horizon | as L5 at 32, 64, 128, 256 and 512 frames: each ratio pinned, the first frame at or above 1.0 pinned, nothing gated |
| L6 the frame returns what it borrowed | `fence5m` and `lone5`: the counts and the rows of "Arithmetic before the run", `U′ = U` by bits, and `|m_work|` after the last call at most `B`. `rest5(p)`, `mesh6(p)`, `walk6`, `far6(p)`: each returns from its 512 frames; `m_work` equals the left-to-right sum of every drained row's quantity by bits; `ledger_count ≤ 2·E` over the 64 single steps, `E` the steps at which the transition counter changed; and after the frame is opened to `+∞` and one step taken no molecule is coarse and `|m_work| ≤ B`. `B` is the referee's, from the same run. A run that halts leaves L6 unread, which is red |
| L7 beyond the reach nothing enters | `far6(p)` against `mesh6(p)`, after every frame from 17 to 512 and after each call that follows: FNV-1a over `R5` and `V5` of the molecules outside the far set, `m_work`, the drained rows' count and FNV-1a, `m_fine`, `m_transitions` and the three `m_ground` are equal by bits; the far set holds at least 100 molecules; and the referee's reach for `mesh6(p)` is under `fhalf + 2·E + R_MOL` |
| L9 regime | both modules: no imports; the validator flags pass; every region pairwise disjoint and inside its memory. `kernel_s5.wasm`: memory `489 489`, every base S5r's, no region added. `kernel_s5m.wasm`: memory `503 503` and Amendment 21 item 1's bases |
| L10 cost, staked | ms a step of `mesh6(1)` over frames 17 to 48 on the mesh module is under `WaterMd`'s ms a step on the same 1,296 molecules over as many steps. REPORTED: both, their quotient, the mesh module's unframed step on scene 6, `kernel_s5.wasm`'s unframed step on scene 1 beside S5r's module on the same steps with the same bits, and both modules' bytes |

**Plants, S5m** (`plants5m.mjs`; each turns its first-named gate red, on `gate5m.mjs`; each list is completed from the gates' own rows before the first run, as Amendments 3, 5, 8 and 19 ruled):

| plant | red |
|---|---|
| rule 3's coarse sites moved by rule 2's `V·dt` | L3; also L1 |
| rule 3's coarse sites kicked by rule 2's `dv` (positions held) | L3; also L1 |
| the impulse summed without `dt` | L4; also L1 |
| the impulse summed over every site, fine and coarse | L4; also L1 |
| `m_set_rule(3)` stores 2 | L3; also L1, L4 |
| the guard's widened box read as the box (a lone molecule handed up at the face) | L6 (`lone5`: a row at step 1); also L1 |
| no molecule handed up alone (the guard never read) | L6 (`lone5`: no row at step 9); also L1, L7 |
| the widened box without its bound in y | L7 (a fine molecule reaches the far set: the referee's reach is not the kernel's, and the digests part); also L1 |
| a birth allowed in a cell that holds a coarse molecule | L1 (`lone5`: an element at the third close); also L3 where an element then has coarse and fine members |
| the walk: a row whose first molecule is at rest visits nothing | L1; also L6 |
| the walk: "fine now or before" read as "fine now" (a pair that leaves is not visited) | L6 (`fence5m`: three rows, no Out row); also L1 |
| the walk: a row at rest visits its partners from the second on | L1 |
| scene 6's copy moved by `(t div 3, t mod 3)` | L1 (`free6`) |
| the partition of scene 6 read with 3 cells across | L1 (`mesh6`) |
| the mesh module's `SITE_BYTES` left at S5's 10,368 (the force region cleared for 144 molecules) | L1 (`free6`) |
| the mesh module's `$F5` at `$RELV5`'s base | L9; also L1 |
| the fine molecules of a rule-3 frame not moved (their travel skipped) | L5 (the ratio is then 1.0); also L1 |
| `m_init_m` not refused on S5's memory | L0-side refusal is the referee's; on the kernel: L1 (`kernel_s5.wasm`: `m_init_m(6, fnv1)` returns 1, pinned 0) |

**Branches, S5m** (first match applies):
(a) L0 red: the referee is wrong or its change moved a pin; fixed before any S5m pin is written, recorded as an amendment after.
(b) L0 green and L1, L2 or L9 red: a kernel fault, or an earlier pin moved by S5m's code (that change is reverted and redone); fix, rerun, amended after the run.
(c) L0 to L2 green and L3, L4 or L6 red on `fence5m` or `lone5`: the ground or the guard is wrong at one pair; nothing of the liquid is quoted; fix, rerun, amended after the run.
(d) the two fences green and L6 red in the liquid (a halt, or `|m_work|` above `B`): the ground does not hold the framed liquid on 1,296 molecules as staked; banked as that, with the frame of the halt or `|m_work|` beside `B`; campaign 150 keeps its need.
(e) L3, L4 and L6 green and L5 a MISS: banked as a finding. On this scene the ground is worse than doing nothing at 16 frames, and campaign 150 ends on its own clause.
(f) L7 red with the rest green: something beyond the reach enters the fine region; banked with the frame at which the digests part and the reach beside its bound; the rule for the levels above is not written on rule 3.
(g) every gate green but L10: level 2 stands by bits in the referee and in both modules; it does not ship; the pair search is restaked.
(h) every gate green: level 2 stands on the ground. Above the reach a level is a record that enters no evaluation; the readings are banked; the next stake carries the records themselves (campaign 149's totals and campaign 150's certificate across a re-root).

**Decided, and where each lands.** (1) Rule 3 is a rule of its own and rule 2 stays as S5r pinned it: the kernel holds no far mass, and L0 (d) reads in the referee that the ground is rule 2 at the cube's mass. (2) The guard is one cell edge: *scratch* reads the ratio at 16 frames within 0.03 of the unguarded law's there, and 0.04 to 0.06 higher at half an edge. Half an edge and two edges are not run in the gates. (3) Scene 6's nine copies are one record nine times. The draft gave each copy the velocities of another declared step so that nothing would lean on the copies' parting; under rule 3 the far copies are at rest, and the unframed comparator is one run for both sides of every ratio. (4) The draft's parent, with one velocity and a bank of its children's, is not built: under one object, one motion a parent has no motion of its own. A parent's totals are the next stake's. (5) The draft's cell walk is not built: the pairs of two molecules at rest are left out by their flags, in the order `i < j`, and the cells are not consulted. (6) Under rule 3 `skip5` counts the Out pairs alone; the skipped share is the referee's shadow count. (7) The two positions, the 512 frames and the floor are S5r's, each in the middle copy. (8) L10 is staked against `WaterMd` on the same molecules: the tier's product is a step that follows the fine set, and its price is L5's.

**Not claimed by S5m.** A composite carried without its members: every one of the 1,296 molecules is in memory and campaign 149 is not read. A certificate across a re-root, or anything at 1 km. A scene tiled in z: the slab is a film between two walls, periodic in x and y, and nine of them are a film. A walk longer than one slab side, or the allocator on scene 6. The locality test across boundary families (RESPONSE-2) and the allocator's price a composite: L7 reads only that nothing beyond the reach enters, and inside the reach the boundary is the liquid's own at rest. That the fine region samples the unframed liquid: its temperature is reported and has no derived bar (*scratch*: 264.62 to 312.04 K for a frame at rest against 296.72 K). That the ratio's compounding from one slab to nine holds one level higher. That TIP3P is derived.

### 15.8 S5w: the window on the folded cube, its bank, and the counts of 26 levels

Written and committed with `kernel/SPEC_S5.md` Amendment 26 ALONE, before any S5w line of the referee, the pins or the kernel exists, on the research lead's words of 2026-12-22 ("go autonomous from here, should be viable and a short path to the water cube on the walk") and 2026-12-23 ("Yes resume, then stake the coarse clock with heat and phase after the cube placement stake is done/built/read and reflecting as such in the tooling on main"). S5m is read at branch (h) (`kernel/S5M_RESULTS.md`): "the next stake carries the records themselves (campaign 149's totals and campaign 150's certificate across a re-root)". Whether S5b, S5r or S5m ships is the research lead's and is not taken here. S5w changes no S5a, S5b, S5r or S5m pin and no byte of `kernel_s5.wasm` or `kernel_s5m.wasm`.

**What was read before this stake.** S5m's record, `pins5m.json` and the kernel's own text; no run and no scratch. Four facts carry the design.

1. *The scene has no origin.* The box test and the pair test read the minimum image (`$m_image`), the cells read the coordinate folded into the side (`$m_close`), and `R5` is stored unfolded. Nothing in the step reads where the scene stands.
2. *Rest is exact.* Under rule 3 a coarse site is never written (`S5M_RESULTS.md`, L3 and L7), and a molecule at rest is tested only against molecules that are not (`$m_forces`, the hops).
3. *A composite is frozen whole.* An element is handed up and down whole (`$m_refresh`), its members keep its cell's index as `grp`, and "a coarse element's membership is frozen" (`$m_close`): a member that stepped out of the cell before the hand-up stays a member. So a molecule belongs with its element when it has one and with its own cell when it has none.
4. *The reach.* On scene 6 S5m read a molecule of an evaluated pair no farther than 19.15, 18.98 and 19.45 Å from the frame's centre in x or y, and a fine molecule's oxygen no farther than 11.81 Å.

**What is built.** Scene 6's 9 × 9 columns of cells (a *stack*: one column, four cells high, `E` = 6.2103 Å across) become a window on a cube of `3^26 × 3^26` stacks in `3^25` layers. Each part is given to the operation by Amendment 26.

- *The fold.* A stack has an address `(X, Y, Z)` of three integers. The stack at `(X, Y, Z)` stands in the window's column `(X mod 9, Y mod 9)`, at that column's coordinates. The window holds the 81 stacks within four of the focus `F` in X and in Y, in the layer `Z` of `F`. Moving the focus rewrites no coordinate: it changes which stack a column holds.
- *The generator.* Where nothing has refined it the cube's matter is one record repeated: scene 6 after three frames of its own motion and one frame with the window looking away. At the third close each cell whose molecules have all stayed three closes bears an element; the frame away hands every element up whole and every other molecule up alone. The record is that state, all of it at rest. A stack never refined holds no byte; its members are the record's rows at its column, by bits, whenever the window reaches it.
- *The bank.* A stack that leaves the window and is not its generated form by bits is kept whole under its address: every member's `R5`, `V5`, `RELV5` and `F5`, its cell, its closes in that cell and its element. It returns to the same column with the same bits, its closes advanced by the closes since.
- *The placement.* `m_walk_place(F′)` moves the focus. A column whose stack changes must be at rest (every molecule coarse now and at the last pass, with no pair term at the last pass) and the last step must have closed a frame; otherwise the placement is refused and nothing changes. The window is rebuilt column by column, a kept column's molecules in the order they had, the elements' rows are rebuilt from their members, and the ledger's leg is closed: `m_work` and the ground's impulse are added to the walk's totals and start again from 0.0. A placement happens under a frame that looks on (the walk's re-centring) or after the frame has looked away for a frame (a jump): one rule serves both.
- *The counts.* The levels are the cell (1), the slab of 3 × 3 stacks (2), and from there threefold on each axis to the cube (27, 26 levels above the cell). A composite's count is its generated count, a closed form in two 64-bit words, plus, for each stack inside it that is in the bank or in the window, that stack's members less its generated members. `m_walk_count` gives the count of each child of each ancestor of the focus, and the cube's.
- *The walk module.* `kernel_s5w.wasm`: `src_s5/99_water5.wat` and S5's two tables as they stand, a memory fragment for 1,440 molecules with the generator's record, a scratch window and the bank above them, and one new hand-written fragment, `src_s5w/9c_walk5.wat`, that holds every `m_walk_*` function. No function of `99_water5.wat` is changed, so the step is S5m's.

The referee holds the cube the other way: it keeps every stack that has left the window, generated or not, and never asks whether one is its generated form before it hands one back. The kernel's rule, keep only what differs, is read against that by bits.

**Arithmetic before the run.**

*The cube.* `3^26` = 2,541,865,828,329 stacks of 6.2103 Å are 1,578.6 m; `3^25` = 847,288,609,443 layers of 24.841 Å are 2,104.8 m. A level `L ≥ 3` is `3^(L−1)` stacks across and `3^(L−2)` layers, a whole number of the generator's periods, so its generated count is `G_L = 1296·3^(3L−8)`: `G_3` = 3,888; `G_13` = 800,504,721,583,995,312, under `2^64`; `G_14` = 21,613,627,482,767,873,424, above it (high word 1, low word 3,166,883,409,058,321,808); `G_26` = 3,244,089,534,471,241,115,304,981,293,967,260,304; and the cube `G_27 = 16·3^77` = 87,590,417,430,723,510,113,234,494,937,116,028,208 molecules, `8.759e37` (high word 4,748,286,043,365,131,261, low word 14,215,753,919,821,360,432), under `2^127`. The cube of the milestone, 1 km across and `3.34e37` molecules, fits inside it 2.6 times by count.

*Why the fold is exact.* A stack's address fixes its column and a column fixes the coordinates: a stack that returns from the bank, or is generated twice, holds the same doubles, so a pair of two molecules at rest that is opened again reads the coordinates it left with. Moving the focus by 9 stacks, or any multiple, maps every column to itself. Nothing the step computes reads the address, so the window at `F` and at `F + 9k` runs the same computation on the same bytes; W3 reads that by bits at four addresses, the farthest 1,578.6 m and 2,104.8 m from the first.

*The seam.* Across the window's edge a column's neighbour in memory is the stack nine away from its neighbour in the cube, so a pair across the edge is the wrong pair. Under rule 3 it enters no evaluation while both molecules are at rest. Let `r` be the largest distance in x or y, by the minimum image from the frame's centre, of a molecule in an evaluated pair. Two such molecules are at most `2r` apart on that axis the direct way, so at least `9E − 2r` the other way, and the kernel evaluates a pair only inside `R_MOL` by the minimum image. With `2r + R_MOL < 9E`, that is `r < 23.989 Å`, every evaluated pair is the direct pair of two molecules of the window, and, `r` being under `4E` = 24.841 Å and the frame's centre inside the focus's stack, each of them is in a stack within four of the focus. The kernel reads the same from its own side: the molecules that are fine or took a pair term, each placed by its stack's address, span at most `2r`, and a span under `9E − R_MOL` = 47.979 Å leaves no pair of them in reach across the seam. S5m's bound for `r`, `fhalf + 2E + R_MOL` = 24.993 Å, is 1.0 Å above that bar; its three readings are 4.5 Å and more under it. So the bar is not derived from the frame's size: it is read at every pass and gated (W6), and a red W6 is branch (c).

*What a placement moves.* The focus moved by one stack in x changes the stack of 9 columns; by one in x and one in y, 17; by three in x, 27; by nine or more on an axis, or by a layer, 81; by nothing, 0. A placement of 0 columns still orders the window and closes the leg. Under a frame that looks on, the 9 columns that change are four stacks from the focus, beyond `r`: no pair with a molecule that arrives is in reach at the pass that follows.

*An excursion leaves no trace: why the bits are equal.* Run P: frames at `A`; the frame away for one frame; `place(B)`; frames at `B`; away for one frame; `place(A)`; frames at `A`. Run Q: the same calls with `place(A)` for `place(B)` and the frame left away in the middle. In both, the window's molecules stand in one order, columns ascending and a column's molecules in the order they had; a banked stack returns in the order it left; a generated stack is in the record's order, which is the order the same sort gave the record. The closes a molecule has spent in its cell advance in the bank as in the window. After a frame away every molecule's `ins` is 0, as an arriving molecule's is. The first refine after a placement reads `epot5`, and a placement sets it to 0.0, so the row's energy carries no pass of another place. After `place(A)` P's window is then Q's, byte for byte of `R5`, `V5`, `RELV5`, `F5`, `MOL5` and `ELEM5`, and every later frame is one computation. W4 reads it with `B` nine stacks away; W3 carries it to a layer away, `9·2^32` stacks away and the far corner.

*The counts close by arithmetic that is not the kernel's.* The kernel forms each composite's count from its closed form and its own list of differing stacks. The gate adds the children's two words in its own integers and compares with the parent at each of 26 levels; the cube must read `16·3^77`. A molecule that crosses the plane `X = 3^25` leaves one composite of `G_26` molecules for its neighbour: each count moves by one in its last digit, every ancestor of the focus below the cube moves with it, and the cube's does not move.

*How often a molecule crosses.* The box holds about 27 molecules (0.0334 Å⁻³ in 9.3 Å cubed). Through a plane across it kinetic theory gives `¼·n·v̄·A·t` = ¼ · 0.0334 Å⁻³ · 5.94 Å/ps · 86.8 Å² · 2.56 ps = 11 crossings each way in 128 frames. An estimate before any run; W5 asks for a net crossing at one read of seventeen.

*The bank's size.* A record is 48 bytes and 32 members of 320: 10,288 bytes, 256 records. Fine molecules within 11.81 Å of the centre are members of at most 5 × 5 stacks: a jump banks at most 25, and a walk leaves at most 5 to the bank at each stack it crosses from the third on. 256 records are a walk of about 50 stacks, 31 nm. The bank is the limit of a walk in S5w; what lifts it is campaign 149's hand-down by a statistic, which S5w does not build.

*Cost.* The step is S5m's text on the same bytes: 1.15 to 1.32 ms (`S5M_RESULTS.md`, L10). A placement reads each molecule's column twice and copies at most 1,440 rows of 320 bytes twice: an estimate of 0.05 to 0.5 ms, once a stack crossed, which at `walk6`'s pace is once in 1,365 steps. Module size: an estimate of 5,000 to 12,000 bytes over the mesh module's 66,207.

**Gates, S5w** (`gate5w.mjs`; W0 is `cargo test -p holon-kernel-ref --test kernel5w_ref`, read first; the scripts, the addresses and the records are Amendment 26 items 11 to 13):

| gate | HIT iff |
|---|---|
| W0 the referee (read first) | (a) `pins5.json`, `pins5b.json`, `pins5b_h.json`, `pins5r.json` and `pins5m.json`, written again by the changed referee, are byte-unchanged; (b) *the fold is the unfolded cube within the floor*: `cross(A0)` and `hop(A0, A0 + (3, 0, 0))` against the same frames on the plain referee on scene 6, which is the cube modulo the record's period and makes no placement, and the first 64 frames of `edge(E0)` against the plain referee with the frame three stacks back (the record repeats by three stacks within rounding): at frames 16, 32, 48 and 64 the root mean square, over the molecules wholly inside the box at the last look at a new place, of the distance between a molecule's oxygen in the two runs is no more than the floor; the floor is that distance between two runs of the plain referee, the second with, for each look at a new place, the oxygen of the lowest molecule wholly inside its box moved `1e-10` Å in x before the first look; (c) with the rows of each arriving generated stack moved 0.01 Å in x, the `hop` of (b) is above the floor at frame 32; (d) for `L` = 2, 3 and 4 the generated count equals the record's rows counted over every stack of the composite; (e) in every S5w script every site coarse before and after a step is unmoved and, inside a leg, every returned pair has `u_in = u_out` by bits |
| W1 bits | the walk module equals `Mirror`'s pins after every call of every script at every address of Amendment 26 item 11; and with no walk begun it reprints `pins5m.json`'s `mesh6(1)`: the state digest, the drained rows' count and FNV, `m_work` and the three `m_ground` after each of the 512 frames |
| W2 nothing moved | `kernel_s5.wasm` and `kernel_s5m.wasm` are the committed bytes (sha256 `aa11f176…1e55` and `115ccdf0…80af`), and `src_s5/99_water5.wat`, `9a_table5.wat`, `9b_table5b.wat` and `src_s5m/00_memory.wat` are the bytes `S5M_RESULTS.md` was read on |
| W3 the same bits at any address | the kernel's records of `home` at `A0`, `A1`, `A2` and `A3` are equal; of `walk` at `A0`, `A2` and `A3w`; of `cross` at `A0` and `A2`; of `hop(A0, A1)`, `hop(A0, A0z)`, `hop(A0, A4)`, `hop(A0, A3)` and `hop(A3, A0)`; of `hop(A0, A0 + (3, 0, 0))` and `hop(A2, A2 + (3, 0, 0))`; of `stay` at `A0` and `A3`; of `edge` at `E0` and `E2`. A record here is everything Amendment 26 item 12 lists but the address, the bank's digest and the counts' words |
| W4 an excursion leaves no trace | `hop(A0, A1)` and `stay(A0)`: after the second placement the window's digest is equal, and over the 24 frames that follow every record of item 12 is equal by bits but the bank's count and digest. By W3 the same holds for the excursion to `A3`, 1,578.6 m and 2,104.8 m away |
| W5 the counts close (the re-root ledger gate) | at every read of every script, for `L` = 1 to 26: the children of the focus's ancestor at level `L + 1`, added by the gate in its own integers, are that ancestor's count, and the cube reads `16·3^77`; `edge(E0)`: at one read or more the two level-3 composites on either side of `X = 9` read `G_3 − k` and `G_3 + k` with `k ≠ 0`; `edge(E2)`: at the same reads the two level-26 composites on either side of `X = 3^25` read `G_26 − k` and `G_26 + k` with the same `k` |
| W6 the seam, and rest | at every framed pass of every script the referee's `r` has `2r + R_MOL < 9E` (pinned: `r` a script); after every frame of every script the kernel's own span, `m_walk_span` on x and on y, the extent of the molecules that are fine or took a pair term at the last pass when each is placed by its stack's address, has `span + R_MOL < 9E`; and after every frame the gate's own comparison of the window with the generator's record, read from memory, finds not generated exactly the columns `m_walk_touched` counts |
| W7 the bank, the placements and the refusals | `refuse`: every return, `m_walk_why` and `m_walk_refusals` as Amendment 26 item 11 counts them by hand, and the window's digest unchanged by each refused call; the placements' returns: 9, 9, 9 (`walk`), 9, 9 (`cross`), 81, 81 (each `hop` to a place 9 stacks or a layer or more away), 27, 27 (the `hop` by three stacks), 0, 0 (`stay`); `hop(A0, A1)`: before `place(A1)` `m_walk_touched` is above 0, after it the bank holds that many stacks, and after `place(A0)` it holds the stacks that `m_walk_touched` read before that call; `stay`: the bank holds nothing throughout |
| W9 regime | `kernel_s5w.wasm`: no imports; the validator flags pass; memory `558 558`; every base Amendment 26 item 1's; every region pairwise disjoint and inside the memory |
| W10 cost, staked | ms a step of `home(A3)` over frames 17 to 48 on the walk module is under `WaterMd`'s ms a step on scene 6's 1,296 molecules over as many steps, by L10's protocol (Amendment 24 item 1) with `home(A3)` for `mesh6(1)`. REPORTED: both, their quotient, `home(A0)`'s step beside `home(A3)`'s, ms a placement of 9 columns and of 81, and the module's bytes |

**Plants, S5w** (`plants5w.mjs`; each turns its first-named gate red, on `gate5w.mjs`; each list is completed from the gates' own rows before the first planted run, by an amendment, as Amendments 3, 5, 8, 19 and 24 ruled):

| plant | red |
|---|---|
| a banked member's `RELV5` written from its `V5` | W4; also W1 |
| a banked stack's members returned in reverse order | W4; also W1 |
| a returning member's closes not advanced | W4 (the window's digest); also W1 |
| a generated member's closes not advanced | W4 (the window's digest); also W1 |
| `m_work` not started again at a placement | W4; also W1 |
| a placement of no column leaves the window's order as it stands | W4; also W1 |
| the bank's key compared on its low 32 bits | W3 (`hop(A0, A4)`: the far stacks take the home's records); also W1 |
| the layer left out of the bank's key and of a column's stack | W3 (`hop(A0, A0z)`: no column changes); also W1, W7 |
| the carry dropped where a count is tripled | W5 (level 13 to 14); also W1 |
| a generated count stepped by 9 for 27 at one level | W5; also W1 |
| the window's columns left out of a composite's count | W5 (`edge`: the cells no longer sum to the slab); also W1 |
| a placement's test of rest left out | W7 (`refuse`: 81 for −1); also W1 |
| a placement's test of the closed frame left out | W7 (`refuse`); also W1 |
| an address outside the cube's interior not refused | W7 (`refuse`); also W1 |
| the look's centre four stacks from the focus | W6 (the span reaches across the seam); also W1 |
| the look's centre in the column after the focus's | W1 |
| a kept column's molecules ordered in reverse | W1 |
| an arriving member's `cprev` left 0 | W1 |
| the generator's record taken before the hand-up | W1 |
| an element's `first` not rebuilt at a placement | W1 (`walk`, `cross`) |
| the bank's base at the scratch window's | W9; also W1, W4 |

**Branches, S5w** (first match applies):
(a) W0 (a), (d) or (e) red: the referee is wrong or its change moved a pin; fixed before any S5w pin is written, recorded as an amendment after.
(b) W0 (b) or (c) red with (a), (d) and (e) green: the fold is not the unfolded cube within the floor, or the reading has no teeth; banked as that, with the script and the frame at which the two part; nothing at an address is quoted.
(c) W6 red: an evaluated pair reaches the seam; the window of 9 stacks is too small for this frame; banked with `r` beside its bar; restaked on a window of 12.
(d) W0 green and W1, W2, W7 or W9 red: a kernel fault; fix, rerun, amended after the run.
(e) W1 green and W3 or W4 red: the referee's own rule depends on the address or keeps a trace; a fault of this stake's contract; fixed by an amendment committed alone before the rerun.
(f) W5 red with W1 green: the counts do not close; banked with the level at which a parent is not its children; campaign 150 keeps its need.
(g) every gate green but W10: the fold stands by bits; it does not ship.
(h) every gate green: the window stands anywhere in the cube. A frame at the far corner is the frame at the origin by bits; an excursion across the cube and back leaves no bit; the counts close to the last molecule of `8.759e37` over 26 levels. The next stake is the research lead's order of 2026-12-23: the coarse composite on its own clock, with heat and phase on it (campaign 152), for which a composite's momentum and energy and the ground's impulse a composite are owed.

**Decided, and where each lands.** (1) The address has a layer. The cube is layers of the walled slab: no force crosses a wall, the window is one layer, and the frame's box is 9.3 Å of the film's height. Whether a stack of walled films is the milestone's cube is the research lead's. (2) No coordinate is rewritten, so the bits are equal at addresses nine stacks apart and at no others; an address off that period shows another part of the same record. (3) The generator is one record, period 9 × 9 × 1: every stack never refined is a copy of one of 81. It is a bit-exact draw and it is not a sample of the liquid's ensemble; a hand-down by a statistic with a floor (campaign 149) is not built, and whether S5w's exact branch reads campaign 149 is the research lead's. (4) The record is taken after the cells have borne their elements, so that the cube at rest is S5m's matter: elements handed up whole, and alone the molecules of the cells that bore none. (5) A molecule is its element's when it has one: a stack owns its composites whole, and a member that stands a step outside its element's cell leaves and returns with the element. (6) The kernel keeps what differs and the referee keeps everything. (7) The window is put in one order at every placement so that W4 is by bits; the order is the columns', and a walk therefore changes the order of pairs at each stack it crosses. (8) One rule for a placement under a frame that looks on and for a jump: a column that changes must be at rest. (9) `m_work` and the ground's impulse are a leg's: the pair energy taken in less the pair energy put out since the leg began, and the impulse since; the walk's totals are kept beside them. S5m's closure, `|m_work| ≤ B` with everything refined, is not read on the fold: the window cannot be opened whole without evaluating pairs across the seam. What crosses a placement is the bits (W4). (10) A composite carries its count. Its mass is the count times 18.0154 amu. Its momentum, centre and banked energy are not exported: they are campaign 152's. (11) The shape is the aligned one: the 36 cells of the focus's slab and 26 siblings at each of levels 2 to 26 under one cube, 686 composites. (12) W0 (b)'s second run is the cube modulo the record's period, which is the unfolded cube for a script whose refined matter and reach stay inside one period; the floor is S5r's form, two runs `1e-10` Å apart. (13) 1,440 molecules in memory, 32 members a banked stack, 256 records. (14) W10 is staked as S5m's L10, against `WaterMd` on the window's 1,296 molecules.

**Not claimed by S5w.** A walk longer than the bank holds, about 31 nm. A continuous walk across the cube: at `walk6`'s pace 1,578.6 m is `4.3e14` frames, `3.5e15` steps. An unfolded second run for an excursion of nine stacks or more: it needs a world wider than one period and is not built; what such an excursion leaves is read by bits (W4). Forces across layers, or a scene tiled in z by anything but walled films. A composite carried on totals with its members drawn from a statistic: a stack once refined is kept whole. That the generated cube is a liquid's ensemble: it is one record repeated. The cube's faces: a window within four stacks of a face is refused. `m_wander`, `m_mom_peak`, `m_mom_bound` and `m_energy` across a placement, and the allocator on the fold. A coarse step in a composite's own frame, heat or phase above the window (campaign 152), the locality test across boundary families and the allocator's price a composite (campaign 151). That TIP3P is derived.
