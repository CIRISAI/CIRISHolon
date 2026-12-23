# holon-acuity-phase: the holon, the reader's acuity, the reader's phase

Root `R = /home/user/cirisai/cirisholon`; paths are relative to R; `file:N` is a line; quotes are verbatim. Read-only; no gate, build or run was made (one `wasm-tools print` for export names, one `node` check of two constants). Paper = `papers/one_walk/one_walk.tex`; ASTRA = `conformance/unify/ASTRA_RELATIONAL_SIMD_WAT_2026-12-15.md`; FSD = `conformance/water_observatory/WORKBENCH_FSD.md`; SCAFFOLD = `engine/SCAFFOLD.md`; DECL = `standard/HOLON-DECL.md`. ABSENT at root: `MISSION.md`, `INTEGRATION_FRAME.md` (both under `engine/`).

## 1. HOLON, DEFINED

- **view**: "A **view** is a lossy reading `v : X → C` of a state space." (`OBJECT.md:15`)
- **motion**: "A **motion** `T : X → X` is a dynamics step, a re-root, or a chart change." (`OBJECT.md:15`)
- **Closed**: `Closed v T ≔ ∃ h, v∘T = h∘v`; "`h` is the coarse dynamics the engine runs in the view's place" (`OBJECT.md:20,26`; `lean/CIRISHolon/Object.lean:59`)
- **Held**: `Held v T ≔ v∘T = v`, "the special case of invariants and paid-up maintenance" (`OBJECT.md:21,27`)
- **consumer**: "whatever reads the view: the law of the tier above, the owed answers of a node in a causal kernel, the frame in a renderer, a downstream reading in a generated scene" (`OBJECT.md:30`)
- **tier**: "A tier is a Closed view of the tier below that its consumer carries." (`OBJECT.md:29`); `Carried w s q ≔ ¬ Factors w q ∧ Factors (w × s) q` (`Object.lean:324`)
- **sector**: "a block of the dictionary closed on its own" (`OBJECT.md:32`): closed, not carried (`TIERS.md:12-18`)
- **holon**: "a certified sufficient statistic at an acuity: the smallest closed view its consumer cannot remove within its budget, with a price for what it drops" (`OBJECT.md:33`)
- **price**: "what a certificate charges (stabilizer terms `2^{M₂}`, a remainder, the held-out prediction lost when a view is removed)" (`OBJECT.md:42`); dropped sector `‖K_AB‖/‖K‖`, coarser chart `1 − α` (`OBJECT.md:204-211`)
- **rent**: "RENT is what persistence pays" (`OBJECT.md:43`); fixed point `Ginf = q/((1−lam)+q·lam)` (`Object.lean:155`)
- **witness pair**: "two states it cannot distinguish are sent by the motion to distinguishable readings"; "The gap is the value" (`OBJECT.md:36-40`; `nonfactoring_iff_not_closed`)
- **budget**: "non-expanding leak within a budget (`Budget.lean`) that belongs to an (observable, consumer) pair" (`OBJECT.md:242`); closed within budget is `D_v ≤ β`; "It is not a claim that the need is met." (DECL §1.3)
- **refusal**: "A tier outside its certified scope refuses, naming the gate that would lift the refusal." (`OBJECT.md:261`)
- Plain: "A holon is a whole thing: a view of the world that traveling never splits." (`FRAME.md:84`)
- Data object: `Holon<L: Ledger> { planes, ledger, chart, cert, children }` (`DATA_OBJECT.md:51`)
- Declared (`ciris/holon-decl/0`, not frozen): "a renderer is one more reader of a holon's view, with its budget in pixels" (DECL:53); carried when "`value − 2·se` is ABOVE the consumer's budget, and no null is above it" (DECL:280)
- Two portions: "At every tier a thing has a STATIC portion, the conserved core its consumer carries, and an ORGANISED portion, structure that is closed, priced and small" (`OBJECT.md:151`)

## 2. ACUITY

ABSENT in the Paper (0 hits for "acuity") and in Lean (the `lean/` hits are "vacuity").

Statements:
- "Why the viewer's frame sets every budget: a holon is simulated as finely as its reader resolves (`conformance/water_observatory/ACUITY_B_RESULTS.md`)." (`OBJECT.md:112`)
- "the observer's frame ≡ allocation, not thinghood" (`OBJECT.md:303`)
- "THE ACUITY LAW (operator's design): the observer's resolution bounds the allocation, and the seed is ONE pinned holon."; "acuity itself is the allocator" (FSD:420-435). Page form: `acuityPopulation(viewSpanM, lengthM) = floor((viewSpanM/lengthM)³)` (`docs/workbench/app.js:1317`).
- "There is no renderer beside the simulation. A frame is a consumer with a budget. One allocator spends that budget on which holons run fine and which are carried coarse." (SCAFFOLD:10)
- "Acuity in time. A holon at human scale spans about `1e42` frames per drawn frame. What runs in real time is each tier's coarse law, jumped in closed form over any number of frames; cells are stepped only while a pixel resolves them." (SCAFFOLD:82)
- "Pixels are our acuity measure, dynamic to the size of the window and resolution" (`engine/crates/holon-draw/src/ladder.rs:9`); zoom `z` = log10 metres per device pixel.

The object at a scale (`OBJECT.md:204-211`): "THE OBJECT at scale (a, τ) (Q, M, J)": `Q` "the densities carried"; `M` "the closed sector that carries the momentum law"; `J` "the flux the conservation law selects"; the +1 is `J ∉ I(M)`, "counted once, 1 − α_{I(M)}". `τ` is "the cadence (a lag)"; the dictionary `Φ` is "DECLARED, one of the two human choices (τ is the other)" (:185).

ACUITY-B (`conformance/water_observatory/ACUITY_B_PREREG.md`, `ACUITY_B_RESULTS.md`, `acuity_b.log`):
- Question: "does the observer's frame select what IS a thing, or only what gets FINE allocation" (PREREG:4). "Any verdict computed from a thing's own atoms ... is therefore frame-invariant BY CONSTRUCTION. The tree falls whether or not anyone is there." (:22)
- Instrument: `AcuityFrame { center, half }` (`engine/crates/holon-render/src/acuity.rs:30`). Fine: inside the scene box, or a member of its composite row inside (:41). "A coarse composite moves as ONE object on its conserved totals"; internal velocities "BANKED at coarsening and RESTORED at re-entry"; all-coarse pairs "NOT EVALUATED" (:45). "Every transition is a ledgered scene event", column `work.acuity` (:54).
- Regime: 64 hydrogen atoms, periodic box 40.0 bohr, frame half 10.0 bohr (log:5), 8 atoms observed, 2,048 steps, DECLARED Morse H2 curve.
- Verdict: "BRANCH (a) ... B's missing piece is the ALLOCATION law" (RESULTS:12); "The observer's frame selects FINE ALLOCATION, not thinghood; the tree falls either way."
- Readings: observed atoms' rms deviation `0.0176` bohr (bar `0.5`); row defect difference over well depth `0.041` (bar `0.10`); pairs skipped `3,153,920 of 4,128,768 = 76.4 %`; `work.acuity = +8.048e-3` Ha; 56 transitions.
- Density series (RESULTS:41-43), spacing 10.0, 6.0, 3.0 bohr: rms 0.018, 4.012, 5.385 bohr; saving 76.4, 64.1, 16.8 %; branches (a), (b), (b): "a measured crossover" (:49).
- "Whole-only readouts under engine-side coarsening must add the bank back." (:74). "The saving has a shape: 76.4% ... is `1 − (fine fraction)²` in pairs" (:82). The certified-water reading (12 atoms) was not run (:93).

Mechanisms ("Four mechanisms answer the acuity question today and share no code", SCAFFOLD:34):
- Atom law: `Sim::set_acuity` (`holon-render/src/acuity.rs`).
- Draw allocator: `Acuity { eps_px }` (`holon-draw/src/alloc.rs:46`), called at `1.0`: fine in descending `Candidate::error_px` until the rest is within `eps_px`; `Acuity::remainder` is the largest error left coarse; "selects ALLOCATION and not what exists: a tagged mark is drawn coarse at worst, never removed" (:40); "a tolerance, not a fidelity" (DECL:632).
- QVM branch budget: `holon/src/acuity.rs`, "slow, never wrong" (:30). Ladder arithmetic: `holon-sandbox/src/tier.rs`.
- Kernel S0 (`engine/kernel/src/20_acuity.wat`; `engine/kernel/SPEC.md:123`): `set_view(cpp, w)`, `set_budget(marks, work)`, `frame(n)`; `$allocate` is fine if `cpp ≤ 1.0` and `budget_work ≥ 601`; `$coarsen` moves CELLS to BANK, `$refine` restores and replays to `t`; ledger `0x10000`, 256 rows × 32 bytes `(t, tier, dir, quantity, price = cpp)`.
- S0's transition: "The holon is carried coarse on its totals, and its density per pixel is the limit law of the walk itself (Konno)" (SCAFFOLD:163).
- Water, S5a (SCAFFOLD:486): a rigid molecule is "never coarse alone: only inside an element"; a fluid element carries "one velocity on its centre of mass" and banks each site's relative velocity.

Relational SIMD family:
- Exports `set_view`, `set_budget`, `frame`, `pick`, `digest`: ABSENT (export lists of the four `.wasm`); no bank or ledger region (`engine/kernel/src_relational_simd/00_memory_simd.wat`).
- Acuity is a mark cap: header offset 20 `i32` "Acuity cap" (ASTRA:535); `rs_marks_begin(cap)` clamps to `$MAXM = 2048` (`src_relational_simd/50_marks_simd.wat:119`); `rs_scene_marks(cap, mode)`, `fd_scene_marks(cap, scale)`.
- "The physics continues to process all walkers. The acuity budget limits only the drawing." (ASTRA:2874). Gate G-RS4c "acuity independence" requires byte-identical physics at caps `0, 1, 27, 65, 512, 1024, 2048` (ASTRA:3546).
- Coarse view: `rs_reduce()`, 27 children to one retained object, `a_c = (1/√27) Σ ψ_{i,c}`; a 128-byte node (`$NODE 0x14000`) holds the retained amplitude, "Fine norm" `W_c` and "Discarded norm" `W_c − abs(a_c)²`; tier `j` has edge `3^j` cells, `27^j` children (ASTRA:118-150, 402-440, 546-566).

## 3. PHASE OF THE READER

"Phase" has three senses (`PHILOLOGY_BACKPASS.md`, PHASE): "a phase of the beat" (one of its three frames), the wave's angle ("the hidden clock"), `OBJECT.md`'s map Phase I/II/III. The reader's phase is the first.

Paper: beat = three frames, fifteen steps (Def 1.7, :212); "A frame is a travel and a read." (Def 1.8, :222); kept reader "traced out only at its end", fresh reader "a new reader each frame" (:246); the engine's reader "kept across the beat and turned after every one of the beat's fifteen steps" by `π/60` (:257); "a read after $m$ frames sits at step $5m$ of the beat" (:271). Glossary (:2133-2135): charge "where in the beat a thing is read"; colour "which phase of the beat a quark rides"; phase "one of the three faces the beat shows in turn".

What is read depends on when the read falls:
- Within a frame: a read after 0, 1, 2, 3 axis steps leaves `0`, `0.33336`, `0.66670`, `1.00000` of the full excess; a two-step frame gives `0.50003` (`conformance/omega/FRAME_THIRDS1_RESULTS.md`; `OBJECT.md:346`).
- Within a beat: after one or two of three frames, `0.333334` and `0.666666` of a whole-beat read (`conformance/omega/DIAL2_RESULTS.md`; `FRAME.md:279`); eight read moments, `Q = b − k/3`, within `0.02 %` (`conformance/omega/FRAME_SIXTEEN1_RESULTS.md`; `OBJECT.md:360`).
- Held pattern, read mid-turn: `F_k(p) = cum_k(p) / Phi_k`, 2,450 reads, worst `6.1e-6`, lattice 32; a lone third 0 of 108, 36 of 36 groups hold exact thirds (`conformance/omega/HELD_CHARGE1_RESULTS.md`); Thm 2.7 (:385): `0, 1/3, 2/3, 1` after `0, 5, 10, 15` steps.
- Which frame precedes the read (colour): one of each colour moves `0.000032`, three of one colour `0.010960` (`conformance/omega/COLOUR1_RESULTS.md`).
- Order of read and travel: travel-then-read's adjoint is read-then-travel (`1.1e-19`, `conformance/omega/FRAME_DERIVE1_RESULTS.md`); difference exactly `0.0` where the read's strength does not change (`OBJECT.md:65`); Thm 2.9 (:411).
- Kept or fresh reader: kept, three turns of `π/12` leave overlap `0`; fresh, `3√3/8` (Thm 2.6, :369; `conformance/unify/READ_STACK.md`); kept once a frame `+1.594597e-4` a beat, fresh `−9.033519e-5` (`L = 16`, 171 beats; `conformance/unify/KEPT_READ1_RESULTS.md`).
- Turned at every hop: `+1.124974e-3` a beat, bar `2.8880e-12` (fifteen hops of `π/60`; `conformance/unify/HOP_READ1_RESULTS.md`).
- Meeting time: "Each of four other meeting times ... gives a different outcome at 17 of 17" (box `Z_3^3`; Paper C.6, :1275).
- Reader's rate: "read more slowly than it evolves a thing interferes, read faster it freezes" (`OBJECT.md:98`).
- Cut and offset of the beat: band price `0.0204696` at 5 sub-steps a frame, `0.0186185` at 6, `0.0184027` at 7, `0.0181753` at 9; "A second way to make worlds is the offset." (`conformance/unify/WORLDS_CENSUS1_STAKE.md`, frozen, unread).

Relational SIMD kernel: the phase is state (ASTRA:530-544; `src_relational_simd/20_encounter_simd.wat:6-48, 480-509`). Header: `4` pair schedule, `8` completed hops, `12` scheduled pulse count, `32` f64 kept turn, `44` beat index. `rs_step()` returns the completed hop `h` (1 to 15); contacts scatter only where `rs_hit(pair, h) = 1`; `$MASK_A = 0x4a52` (hops 1, 4, 6, 9, 11, 14), `$MASK_B = 0x318c` (hops 2, 3, 7, 8, 12, 13); `rs_kept_turn(n) = n · $THETA`, `$THETA = π/24`, six pulses a beat `= π/4`. The Paper's reader turns `π/60` at each of fifteen hops; this kernel turns `π/24` at six: one quarter turn a beat either way.

## 4. THE TIER LADDER

`TIERS.md:69-76`, bottom up. Consumer, where not named: "the law of the tier above, usually a conservation law" (`TIERS.md` §0).

| tier | static portion (carried) | organised or dropped, with price | cadence, scale; certificate; window | status |
|---|---|---|---|---|
| the fold below the atom | colour-singlet closure on Gauss's law; the vacuum's conserved charges | owed upward: magic density `c(x)·N`, ten-site price `2^{M₂} ≤ 16` | 1+1D chain; `M_V/g = 0.553116` (2.0 %); window not measured | MEASURED on 1+1D only |
| nucleus | `Z`, `N`, mass, spin, charge radius | none | none | DECLARED |
| atom → chemistry | exact FCI cores; the derived force law | many-body terms at the seam; the bare ladder "does NOT terminate (24/24 over bound)" | minimal basis, 65 geometries; `2.10` mHa RMS in sample; not measured | MEASURED |
| molecule | the rigid unit, six degrees of freedom | the three vibrations, `+0.325 ± 0.099 kT` per water | 50 fs; `893.8` fs against `834`, 0/111 controls; not measured | MEASURED |
| fluid element | conserved densities, fluxes on the faces within `0.25 Å` | structural block `≤ 0.003`; order parameter `≤ 0`; hydrogen-bond count exactly `0` | momentum law at 50 fs; `D = 0.180 ± 0.058` (stake `0.2`); price `+0.0390 ± 0.0073` against `β = 0.02` (DECL:449); window `(0.0033, 0.039)` | IN THE ENGINE (`holon-lens::staggered`) |
| continuum / the cube | the hydrodynamic fields | none; "the viscosity as the driven mode's rent" | `k = 0.27 Å⁻¹`; no certificate; no window | "MEASURED once (`RESPONSE1_RESULTS.md`, R3); the cube's dynamics FENCED" |

- "The ladder is six tiers: continuum, fluid element, molecule, atom, nucleus, the fold." (:94). Sectors, not tiers: hydrogen-bond network, collective order parameter, learned slow coordinate; ""Not carried" is relative to the consumers tested" (:87).
- "The tower's measured remainders stop at hydrodynamics." (:211)
- Viscosity on record: `η = 4.4 × 10⁻⁴` Pa s, the driven shear rent equal to the equilibrium read (432 waters; `STANCE.md:114`); the carrier diffuses at `6.5 × 10⁻¹⁰` m²/s at 312–317 K. Not licensed: "anything about real water (the carrier is a derived model, sluggish, with a self-diffusion a quarter of water's)" (:281). Owed: "where the hydrodynamic view opens" (:300).
- Zoom bands (FSD:17-26): Å to ~4 nm atomistic; to ~1 µm promoted molecular; to 1 m continuum; to 1 km bulk continuum.
- "What is shared across tiers is the procedure, not the law." (:57). A window is "the range of budgets over which its carried set does not change"; "a narrow or empty one puts the observer's budget into what the tier is" (:45).

## 5. THE ALLOCATOR AND REFUSAL

- Rule 10 (`OBJECT.md:263`): "The interaction is a ledger of channels, each with a derived rate, and precision is an allocator over them": electrostatics `R⁻¹`/`R⁻³`, induction `R⁻⁴`/`R⁻⁶`, pair dispersion `R⁻⁶`, three-body `−C/R⁹`, exchange (gone by 3 Å); "at precision `ε` a scenario evaluates the channels with `C_k R^−n_k > ε`".
- Rule 9 (`OBJECT.md:261`): "Refusal is a feature." Kernel: "a transition posts only a closed record"; `coarsen` returns "either the record or a refusal" (SCAFFOLD:252). Founding: "This is not ordinary level of detail." (`engine/MISSION.md:36`); `GrainFloor`, `RefinementUnavailable` (`engine/CIRIS_HOLON_ENGINE.md:93`). The declaration cannot express rule 9 (DECL:676).
- Rule 18 (`LESSONS.md:154`): "A price is not a cost: "needed to predict it" and "read by it" are two measurements." "Rule: a carried reading states which of the two it is; where an intervention is possible (a renderer can remove a summary and look at the frame) both are taken". "No realised cost ... has been taken on the physical tower." (`TIERS.md:35`)
- Scene certificate (`OBJECT.md:162-175`): the section law `v (gen c s) = c` (PROVED) and a match "against a reference SAMPLE on the JOINT the consumer reads, the reference frozen before any generator is fitted"; verdict order envelope, floor, match. None exists end to end (`TIERS.md` §6).
- Decoration: "An observable that costs less than the floor to drop is decoration, drawn labelled." (`OBJECT.md:175`); "A mark with no row is DECORATION" (`INTERFACE.md:14`).
- Draw seam: S4 `allocate` (`INTERFACE.md:69`); L8 "level of detail, animation phase and cache may change how finely, never what" (:101); "Detail never removes a tagged instance." (:333); "the allocator's budget must not be a measured frame time" (:526).
- Kernel contract (SCAFFOLD:121-132): `step`, `coarsen`, `refine`, `marks`, `price`; "a holon smaller than a pixel has nothing a frame can read, so its price is zero and it is carried coarse".

## 6. FAST AND SLOW

`FAST_AND_SLOW.md` (2026-09-19). Its two kinds are of Record, not of variable; "what a reader at a cadence sees" is ABSENT from it (cadence is `OBJECT.md`'s `τ` and SCAFFOLD:82).
- Fast: "the Record is a gapped, finite fibre and is summed EXACTLY"; closure "holds exactly or fails with a finite witness".
- Slow: "the Record is thermal and can only be AVERAGED"; 2,592 rigid degrees of freedom in 432 waters; the square "closes only in expectation"; shot noise `1/√N_cell` (:27); closure is `D ≤ β`.
- "fast is a compressible Record, slow is an incompressible one." (:32)
- Negation (:39): a reading fixed by a symmetry or an arithmetic "is a NULL, not a stake".
- Omission (:51): "drop a part of the Record and MEASURE the price": vibrations, `14.6×` cheaper, `+0.325 ± 0.099 kT`; "the cube is the table of omissions with their prices".
- Composition (:62): "measure the residue ONCE on the smallest cell that holds it"; the residue is a memory kernel (shear ~100 fs, density ~2 ps); "coarse dynamics = a closed part (derived) + a memory (measured once, local) + the noise (the Record, at its floor)".
- "The residue is not a zero of anything. A viscosity or a diffusion constant must be measured once" (:85); at 432 waters it "may be a `k`-dependent kernel, not a hydrodynamic constant".
- "Derive the zeros, price the omissions, measure the residue once, compose." (:97)

## 7. REQUIREMENTS A WORLD MODEL MUST MEET TO HONOUR THE HOLON CONTRACT

1. Every shown thing is a declared holon with status, standing, carrier and step kind, its status on screen (DECL §3-§4; `Status::label`, `holon-draw/src/ladder.rs`).
2. Every view names its consumer; the consumer a certificate is for states a budget; a renderer's is in `px` or `level` (DECL §4.5).
3. One allocator: fine where the reader resolves, coarse on conserved totals elsewhere, the remainder reported (SCAFFOLD:10,132).
4. The reader's frame changes allocation, never existence or physics; physics is byte-identical at every cap (ACUITY-B; G-RS4c; `INTERFACE.md:101,333`).
5. Every change of detail is a ledgered transition with a posted price, and the bank restores exactly (`ACUITY_B_PREREG.md:54`; `engine/kernel/SPEC.md` §6).
6. Whole-only readouts add the bank back (`ACUITY_B_RESULTS.md:74`).
7. What stays fine is decided by a measured defect, not distance (`ACUITY_B_RESULTS.md:49`; FSD:391).
8. A coarse holon runs its own closed law `h`, jumped over `n` frames (`OBJECT.md:26`; SCAFFOLD:82).
9. Each tier states carried, dropped with price, the +1, window; a closed uncarried block is a sector; the procedure repeats, the law does not (`TIERS.md` §0-§1).
10. Price, rent and realised cost are named apart; a renderer takes both (`LESSONS.md:154`).
11. Outside its certified scope a tier refuses by name and names the gate; a fence states its debt (`OBJECT.md:261`; FSD:381).
12. A generated scene carries a section law and a match to a frozen reference; decoration is labelled; a `generated` step's motion "is animation" (DECL:204).
13. A cross-fade is honest only where the coarser picture is a function of the finer one (DECL §4.4).
14. The reader's phase is part of every read: the hop of the beat, the pair schedule, the kept turn, the beat index, the order of read and travel, kept or fresh reader (section 3).
15. The budget is an input the host states, never a measured frame time (`INTERFACE.md:526`).
16. Every number carries its regime; a viscosity is a residue measured once, with its wavevector, box and temperature (`STANCE.md:29`; `FAST_AND_SLOW.md:85`).
17. The Paper supplies the phase half only; the acuity half comes from `OBJECT.md`, SCAFFOLD and ACUITY-B.

## 8. THE EXACT WORDS

- "a certified sufficient statistic at an acuity" (`OBJECT.md:33`)
- "a holon is simulated as finely as its reader resolves" (`OBJECT.md:112`)
- "allocation, not thinghood" (`OBJECT.md:303`); "the tree falls either way" (`ACUITY_B_RESULTS.md`)
- "run fine"; "carried coarse" (SCAFFOLD:10)
- "acuity itself is the allocator"; "Zoom never touches the physics" (FSD:420-437); "no tier ever fakes" (FSD:381)
- "Closure is cheap; carriage is the tier."; "Every constant is a price measured in a regime." (`STANCE.md:34,29`)
- "conserved quantities, a short memory of them, and a reading rate" (`STANCE.md:186`)
- "Refusal is a feature."; "drawn labelled" (`OBJECT.md:261,175`); "how finely, never what" (`INTERFACE.md:101`)
- "The remainder owed upward, counted once, is called the "+1"." (`TIERS.md:57`)
- "the reader" for the kept bit, "the read" for the meeting (`PHILOLOGY_BACKPASS.md:104-115`)
- "where in the beat a thing is read" (Paper :2133); "a phase of the beat" (`PHILOLOGY_BACKPASS.md`)
- "What you see depends on when in the turn you look, and on which way you are looking." (`FRAME.md`)
- "Things read each other."; "The engine is a map. The world is the land." (`FRAME.md`)
- "a whole that is also a part" (Paper :2154)
- Page rules (`CLAUDE.md`): forced, derived, run; captions in middle-school English.
