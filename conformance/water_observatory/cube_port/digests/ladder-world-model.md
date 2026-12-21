# DIGEST ladder-world-model, 2026-12-21

Roots: R=/home/user/cirisai/cirisholon · P=R/docs/ladder · L=R/engine/crates/holon-draw-ladder · D=R/engine/crates/holon-draw · K=R/engine/kernel · S=R/standard.
RUN = run by me now (Node 22, python3). NOT RUN: cargo tests, `rungs_dump`, `P/smoke.mjs` (no built `holon_draw_ladder.wasm` here), `holonc --ladder` (`rungs.tsv` ABSENT). Rung bands = registry `draw.span_z`.

## 1. WHAT THE LADDER IS

`P/index.html` is one WebGL canvas over `holon_draw_ladder.wasm` (crate L: "One zoom from the vacuum to the universe, drawn by holon-draw: a rung per scale, each labelled with where what it shows comes from"). One coordinate `z` = log10 metres per device pixel, -38.0..24.5; 24 rungs (`impl Scene`) tile it, each with a unit, status label, source line and declaration `S/registry/ladder.*.json`. A story of 17 told scenes rides on rails (`?z=` = free flight). Eight scenes are drawn by wasm kernel tiers, the rest by Rust. `Ladder::standard` (`L/src/lib.rs:588`) = `micro::inward()` + `cosmos::outward()` + `frame::story()` + `horizon::story()`.

Told order (`TOLD`, `L/src/story.rs:571`; scenes 7, 8 `built: false`). s/w/h = sentences/words/hold seconds (RUN).

|#|scene|name|rung band (unit)|home z|drawn by|s/w/h|
|-|-|-|-|-|-|-|
|1|19|when two patterns meet|-35.65..-35.45 (-35)|-35.55|Rust diagram (illustration) + 6 samples from `kernel_collective_simd.wasm`; no slot|4/47/16.0|
|2|1|space and time come in pieces|"the walk on the mesh" -38..-37.25 (-37)|-37.95|COPIES slot 5|5/48/15.0|
|3|3|one side of a meeting|same|-37.8|LINE slot 7|4/34/11.5|
|4|18|a read looks along one line|same|-37.75|LINE slot 7|5/38/12.5|
|5|4|what mass is|same|-37.7|COPIES slot 5|5/52/16.0|
|6|17|how light and the electron slow down|-37.25..-36.9 (-35)|-36.95|LANDSCAPE slot 6|6/58/17.5|
|7|14|three copies|-36.9..-36.2 (-35)|-36.86|COPIES slot 5|6/55/16.75|
|8|15|one read, shared|-36.2..-35.65 (-35)|-36.15|LADDER slot 0|6/56/17.0|
|9|2|how small wholes make larger ones|"the counted gap" -33.5..-19.5 (-27)|-33.5 to -19.6 in 14 s|Rust; on rails `nested_wholes`|5/40/14.0|
|10|5|why there is something and not nothing|-19.5..-18.8 (-16)|-18.85|Rust `baryo.rs`|5/55/16.75|
|11|6|the three phase beat|-18.8..-18 (-16)|-18.68|Rust `beat.rs`|7/60/18.0|
|12|9|atoms and molecules|water -12..-10.5, atoms -13.3..-12 (-10)|-11.6|Rust TIP3P MD; H2 full CI|5/39/12.75|
|13|10|the tiers between|six cosmos rungs 1.5..23.3|10.0|Rust gravity|2/16/7.0|
|14|11|the record|"the horizon" 23.3..24.5 (26)|23.7|Rust `holon-closure`|5/48/15.0|
|15|12|the smallest and the biggest are tied together|same|24.0|same|3/34/11.5|
|16|13|the first frame|-35.45..-33.9 (-35)|-35.4|Rust `first.rs`|5/58/17.5|
|17|16|the first frame's shake|-33.9..-33.5 (-32)|-33.86|LADDER slots 4, 0|5/50/15.5|

Untold rungs: sea -18..-17.6, baryon -17.6..-17.1, nucleus -17.1..-13.3, "a drop of water" -10.5..-5 (-6), ground -5..1.5 (-2).
Scene 2's card: "Can we tell what comes next without following every part?" / "If so, we call the whole a holon." / "Step back. That whole becomes one point." / "The same test works at each size." Scene 9 ends: "We can follow the drop without following every atom."

## 2. ARCHITECTURE

Loaded (`P/index.html:58-114`): `holon_draw_ladder.wasm` (one import `env.host_text(ptr,len,style,out)`; out = 8 f32 `w,h,u0,v0,u1,v1,page,drawn`); `D/web/{draw.js,text.js,kernel.js}` (`createDrawer`, `createTextProvider`, `loadKernel`); `P/tier.js` `tierRelay`; `P/encounter.mjs` `contactSequence`; `K/kernel_{ladder,copies,landscape,line}.wasm`, `K/kernel.wasm`, `K/kernel_collective_simd.wasm`. `L/build-web.sh` builds or copies the wasm files and `D/web/*.js` into P, git-ignored (`R/.gitignore:35-46`); P commits `tier.js`, `encounter.mjs` and `kernel_relational_simd.wasm` (10,870 B). GL: `getContext("webgl2") || getContext("webgl")`.

Slots (`P/tier.js:26-44`; `WORDS = 10`, `SLOTS = 8`):

|slot|tier|module, memory|marks layout|code=export|
|-|-|-|-|-|
|0, 4|LADDER|`kernel_ladder.wasm` 8,656 B, 4 pages|`ld_marks_ptr`, `ld_mark_count`|`1=ld_walk_init 2=ld_meet_init 3=ld_meet_set 4=ld_set_lanes 5=ld_set_cls 6=ld_set_a 7=ld_frame 8=ld_marks 9=ld_style 10=ld_paint 11=ld_style_reset 12=ld_set_budget`|
|1-3|base S1P; no scene's `Player` uses it|`kernel.wasm` x3, 32 MB each|`marksPtr 0x1900000`, `countPtr 160`|`8=w3_frame(0) 13=w3_init 14=w3_cycle 15=w3_frame 16=w3_set_budget`|
|5|COPIES|`kernel_copies.wasm` 30 MB|`cp_marks_ptr`, `cp_mark_count`|`8=cp_marks 9=cp_style 10=cp_paint 11=cp_style_reset 12=cp_set_budget 17=cp_init 18=cp_set_read 19=cp_frame 20=cp_back`|
|6|LANDSCAPE|`kernel_landscape.wasm` 5.6 MB|`ls_marks_ptr`, `ls_mark_count`|`8=ls_marks 9=ls_style 10=ls_paint 11=ls_style_reset 21=ls_table 22=ls_set_lambda 23=ls_frame`|
|7|LINE|`kernel_line.wasm` 30 MB|as COPIES|`24=cp_init(4) 25=ln_now 26=ln_clear`, else COPIES'|

Asking a tier for marks (`L/src/tier.rs`, `L/src/scenes/frame/kscene.rs`):
1. In `hl_advance(dt)` the scene's `Player` (`Script` of `Seg{at,fps,open:Vec<Call>,lanes}`) makes each `Call` on its Rust referee (`Ref::{Ladder,Walk3,Copies,Landscape,Line}`, `R/engine/crates/holon-kernel-ref/src/`) and writes 10 f64 to the bus: slot, code, 8 arguments.
2. Page `relay()` (`P/tier.js:140-225`): `hl_tier_slots()` mask instantiates or releases kernels; reads `hl_tier_calls()*10` f64 at `hl_tier_calls_ptr()`; makes the same calls on the kernel; copies its mark bytes to `hl_tier_marks_buf(len)`; `hl_tier_attach(slot, len, digest, cells)`.
3. In `hl_view`, `Run::marks()` draws the kernel's bytes only when `a.digest == r.digest() && a.bytes == own`: `Source` 1 "drawn by the kernel, bit for bit", 0 "drawn by the referee", 2 "drawn by the referee, the kernel differs". Tile: `holon_draw::kernel::tile(&bytes, id, origin, 1, 0, params)`.

Mark record: 52 bytes little-endian = `Instance::pack_as` (`D/src/lib.rs:217-230`): `pos` 3 f32 @0, `size` @12, `aux` @24, `angle` @36, `rgba` 4 u8 @40, `tag` u32 @44, `kind` @48 (1=Quad 2=Line 3=Arc 4=Disc 5=Box 6=Prism 7=Sphere 8=Rod 9=Patch 10=Glyph 11=Run 12=Image), `detail` @49, `flags` @50 (`pin | coarse << 1`), `variant` @51. `decode` (`D/src/kernel.rs:54`) refuses a length not a multiple of 52, a kind outside 1..12, a flags bit above 1, a non-finite f32.

Frame (`P/index.html:384-413`): `w.hl_advance(dt); if (relay) relay(); n = w.hl_view(view.z, view.yaw, view.pitch, W, H, DPR, Date.now()/1000)`; per pass (one per visible rung, overlay last) and batch, `new Uint8Array(w.memory.buffer, w.hl_batch_ptr(p, i), b.count * 52)` and 32 f32 of params go to `drawer.draw(batches, vp, { viewport: [0, 0, W, H] })`.

Scene 19: `contactSequence` checks the module's SHA-256 (`5c09dbb3...4bdd`), instantiates it on a shared `WebAssembly.Memory` (`initial: 1, maximum: 16384`), runs export `contract` for 6 pulses of `Math.PI / 24`, passes 6 probabilities to `hl_contact_sequence` (last 14.64 %).

Hosted: `L/web/holon-ladder.js` sets `window.HOLON_LADDER`; a host with its own band (the CEWP twin; test `P/twin-host-test.html`) calls `HOLON_LADDER.draw(gl, view, slot)` past either edge; the ladder draws on the host's GL context at `1 - view.w` (`hl_band(z_lo, z_hi, clamp)`, `hl_host_weight_override(w, far_eye)`).

Pacing: kernel scenes step at `Seg.fps` on the rail clock. `P/live_simd.html` (the only page loading `kernel_relational_simd.wasm`; Node hosts in `R/conformance/unify/rca_gauge_cone1/` and `R/study/forward/`; canvas 2D, no holon-draw) `:132`: `if (playing && (++frameTick % 45 === 0))` then `e.fd_beat(1)`; every frame `e.fd_scene_marks(2048, 0.055)` at `e.rs_marks_ptr()`.

RUN on `P/kernel_relational_simd.wasm` (sha256 `9bbe340a...6cdd`, byte-equal to K's): 0 imports; 48 pages; `MARKS = 0x20000`, cap 2048, count i32 @16, `STYLE = 0x15100` = `rs_style_ptr()` (`K/src_relational_simd/00_memory_simd.wat:1-22`). After `fd_init(12, 1, Math.PI/24, -1/3, 0.28)`, two `fd_set_cell`, `fd_beat(1)`: `fd_scene_marks(2048, 0.055)` = 432 records, `pos` in [-0.5, 0.5]^3, rgba @40, bytes 44-51 zero in 432 of 432; kind 0 fails `decode`. `$sphere` reads its kind at `STYLE+12`, `$box` at `STYLE+16` (`K/src_relational_simd/50_marks_simd.wat:278, :308`); no kernel code writes STYLE; with 7 written at `STYLE+12`, 432 of 432 pass. `P/live_simd.html:164` reads colour as u32 @44, the tag (0). L = 24: `fd_beat(1)` 8.2 ms; 2048 of 13,824 cells returned; |norm2 - 1| 2.2e-15 after 20 beats. Rust referee for this family in `holon-kernel-ref/src`: ABSENT (grep `relational|fd_beat|collective`).

## 3. SCALE AND ACUITY

`D/src/ladder.rs`: "Pixels are our acuity measure, dynamic to the size of the window and resolution - that should let the engine scale seamlessly" (the lead, 2026-11-15, `:9`). `Z_MIN = -38.0`, `Z_MAX = 24.5` (`:134-135`), `FADE = 0.5` (`:80`).

```rust
pub fn weight(r: &Rung, z: f64) -> f64 {            // D/src/ladder.rs:84
    let h = 0.5 * FADE;
    let up = ((z - (r.z_lo - h)) / FADE).clamp(0.0, 1.0);
    let down = (((r.z_hi + h) - z) / FADE).clamp(0.0, 1.0);
    up.min(down)
}
let mpp = 10f64.powf(z - r.unit as f64);            // rung_camera, D/src/ladder.rs:168
// the pixel is the acuity: a tile whose detail spans under a pixel is drawn coarse
let frame = scene.frame(&camera, 1, &Acuity { eps_px: 1.0 }, u64::MAX).unwrap_or(Frame::default()); // L/src/lib.rs:814
if c.error_px <= self.eps_px { continue; }          // D/src/alloc.rs:69
```

- Bands: `Ladder::new` (`L/src/lib.rs:544-584`) sorts scenes by `span().0`; neighbours meet halfway; one camera pass per visible rung in its own unit, weighted by `weight`; `cut_below`/`cut_above` switch hard.
- Detail by scene: `tiles_in(z, clock, alpha, &View)`; "a feature of size `s` metres spans `s / 10^z` pixels, and one under about a pixel is not drawn" (`L/src/lib.rs:122`). `L/src/view.rs:11-18`: a cell is drawn where its SHORTER way is a few eye pixels (`n * dpr`); finer, "a smooth sheet of its mean colour"; `view::cells` returns `None` over its mark `limit`. Water (`L/src/scenes/micro/water.rs:223`): six tiers by a molecule's pixels, `w >= 45.0 * k`, 30, 20, 12, 8, else: sticks, balls, surface balls, squares, top oxygens, sheet.
- Detail by allocator (`D/src/alloc.rs:20-78`): tiles sorted by `Candidate.error_px` descending; `Acuity::remainder` = largest `error_px` drawn coarse, "the frame's certificate"; "this selects ALLOCATION and not what exists: a tagged mark is drawn coarse at worst, never removed".
- "Travel live through every tier between scenes", `P/index.html:262-281`: `const travel = ["6:9", "9:10", "10:11", "11:12"].includes(pair);` `const duration = travel ? Math.max(1.6, 1.5 + Math.abs(to.z - from.z) * 1.1) : 1.35;`: 25.3 s for scene 9 to 10 (21.6 decades). Other pairs cross-fade a still.
- "Holons scale up": scene 2 `travel()` = (-33.5, -19.6, 14.0 s); on rails `nested_wholes` (`L/src/scenes/frame/grid.rs:1022`) draws braids for `level in 0..=4` at `size = 0.31 * 3.0_f64.powf(level as f64 - 4.0 * progress)`. Source line: "Their sizes do not mark measured transitions."
- "Each tier's holon update": 27 comments `// #TODO Holon:`, no code. `water.rs:308`: "Follow one oxygen and its two hydrogens into a single molecular mark. Compare its motion and orientation with the atom-level step." `L/src/scenes/micro/drop.rs:147`: "Group molecules into moving parcels with mass, momentum and heat. Compare parcel fluxes with the molecular run before drawing a continuous drop."
- `L/tests/acuity_ladder.rs`: `:46` over z from `Z_MIN + 0.05` to `Z_MAX` the frame rebuilt with `Acuity { eps_px: 1.0 }` equals the ladder's, `real.remainder_px <= 1.0` (`:76`); "DRAWING NEVER WRITES" (`:10`; tests `:138`, `:159`, `:178`): state and tiles identical, all fine against all coarse.
- Phase: `Scene::phase()` (`L/src/lib.rs:94`) is the rung's `CoordinationPhase` (`lib.rs:56`, from `lean/CIRISHolon/Object.lean`), drawn in the caption, code 1..4 from `hl_rung_phase(i)` (`L/src/abi.rs:176`): `PhaseI` "conserved core" by default (water included); `PhaseII` "autonomous core" on atoms, drop, ground; `PhaseIII` "cross-system interface" on the Earth and the Moon; `Wager` from the Milky Way up. `hl_view` (`abi.rs:189`) takes no phase of the reader: ABSENT (abi.rs, `Scene`, `View`).

## 4. THE STORY LAYER

- Layers (`L/src/story.rs:1-25`): sentence (numbers as words, `plain_number`), chip (seven kinds, `Chip`, `:50`), fine print (`exact`, four figures). "Nothing here computes a physical number."
- `R/FRAME.md`: the sentences are its own, "cut where a caption must be shorter, never rephrased into a new claim" (`story.rs:156`); `END_SENTENCE` (`:623`) is its last sentence. Scenes 2, 9, 10, 13, 16, 19 have no FRAME.md section.
- Reading gate (`L/tests/story_reading.rs`): no sentence over 15 words; only letters and ` .,:;'?!-`; every word in `L/data/dale_chall_easy_words.txt` (2,941 entries), `TAUGHT` (13, `story.rs:40`) or `SUPPLEMENT` (24, each used); a taught word first appears in its teaching scene ("holon" 2, "molecule" 9).
- Hold: `(3.0 + 0.25 * words as f64).max(6.0)`, scene 19 at least 16 s (`story.rs:580`); a journey's seconds when longer. Beats (`:599`): share = `words + 4`.
- `w.hl_story_say(rail.i, rail.on && !rail.done ? rail.t : NaN)` each frame (`P/index.html:370`, `L/src/abi.rs:301`): the engine draws the sentence in the picture (tile 9989, STORY 21 px, at most `SAY_WIDE = 560.0` CSS px wide, below `SAY_TOP = 52.0`, `SAY_FADE = 0.45` s; `say_place`, `lib.rs:1151`).
- Labels: `layout_labels` (`lib.rs:354`). `rails_words` (`lib.rs:238`): "On rails no number is written on the picture" (ruled 2026-12-14); a label with a digit keeps its words before a colon when those hold no digit, else is not drawn; the numbers sit behind the page's "i".
- Page: no card; `#bar` 3 px; `#ctl` 36 px icons (pause, back, next, exit, i); end panel `END_LABELS`.

## 5. DECLARATIONS

Rung declaration (`spec: "ciris/hsl/0"`; shape `S/tools/holonc.py:203-224`, `S/vocabulary.json`):

|member|content|
|-|-|
|`id`, `name`, `plain`|`ladder.<x>`; `name` = `draw.rung`|
|`status`|simulated, measured, catalogue, declared, wager, illustration|
|`standing`, `carrier`|`rung` (20 of 24) or `input` (4); `state`, `unit_log10_m`|
|`step`|`kind` (computed, static, generated, measured, declared), `engine`|
|`below`|`[{id, relation, basis?}]`; function, shared_edge, theory_change, context|
|`views`, `reads`|`[{id, reads}]`; `[{id, readers:[{id, kind, budget{quantity,bound,unit}, reads}], joint{is}}]`|
|`certificates`|`[{kind}]`; `none` on all 24|
|`draw`|`rung`, `marks[]`, `span_z`, `join_below`, `join_above` (fade, cut, none), `label`, `fade_owed?`|
|optional|`source`, `not_claimed`, `depicts`, `parts`|

RUN tally of the 24: status 22 simulated, 1 declared, 1 illustration; `below` 12 `context`, 10 `shared_edge`, 1 `theory_change`, 0 `function`; joins `cut` from -38 through -18, `fade` from -17.6 through 23.3, `none` at 24.5.

`S/registry/ladder.water.json` in full (whitespace compacted):

```json
{"spec":"ciris/hsl/0","id":"ladder.water","name":"liquid water, molecule by molecule",
"plain":"Computed as you watch by the engine's own molecular dynamics (holon-render's tip3p module): 144 rigid TIP3P molecules (Jorgensen and others, 1983: O-H 0.9572 Å, H-O-H 104.52°, charges -0.834 and +0.417, a Lennard-Jones centre on the oxygen), stepped at 2.5 fs by leapfrog with SHAKE holding the bonds, every pair force shifted to zero at 6 Å, a Berendsen bath at 300 K, in a box 1.86 nm across, periodic across and walled below and above. It starts from the slab this same code equilibrated for 25 ps (holon-render/data/water_slab.txt, written by holon-render's examples/export_water_slab.rs) and runs 0.1 ps for every second watched. The box starts at the liquid's 33.4 molecules per nm³ across (3.1 Å a molecule) and settles in depth; it is repeated over all the view shows, so its copies move together. Pale lines are hydrogen bonds (hydrogen within 2.4 Å of an oxygen, angle over 140°), found every frame. Atoms are drawn as balls of 0.5 and 0.3 Å. Exact in that model, not a prediction of experiment.",
"status":"simulated","standing":"rung",
"carrier":{"state":"196 rigid TIP3P water molecules in a slab, stepped by molecular dynamics (leapfrog, SHAKE, shifted-force pair forces, a 300 K bath)","unit_log10_m":-10},
"step":{"kind":"computed","engine":"engine/crates/holon-render/src/tip3p.rs"},
"below":[{"id":"ladder.atoms","relation":"context"}],
"views":[{"id":"picture","reads":"the rung's marks at the zoom's metres per pixel"}],
"reads":[{"id":"picture/holon_draw","readers":[{"id":"holon_draw","kind":"renderer","budget":{"quantity":"what drawing a tile coarse may move against drawing it fine: the draw allocator's tolerance (Acuity, eps_px). It is not a bound on the picture's faithfulness to the holon.","bound":1.0,"unit":"px"},"reads":["picture"]}],"joint":{"is":"single"}}],
"certificates":[{"kind":"none"}],
"draw":{"rung":"liquid water, molecule by molecule","marks":["disc","line","quad","rod","sphere"],"span_z":[-12.0,-10.5],"join_below":"fade","join_above":"fade","label":"simulated live",
"fade_owed":"The rung below simulates H2, not water: 'the hydrogen rung is the exception it has to be' (micro/mod.rs). The water here is TIP3P molecular dynamics and the atom below is H2 on the engine's full-CI curve; nothing ties a water molecule drawn here to the hydrogen molecule simulated there."}}
```

`plain` says 144 molecules, `carrier.state` 196; the code gives 6 x 6 x 4. `ladder.drop.json`: `plain` cites "viscosity 1.002 mPa s"; `below` `ladder.water`, `shared_edge`; `span_z [-10.5, -5.0]`.

`holonc.py --ladder FILE` (`S/tools/holonc.py:1260-1281`, `:1402-1423`, token `ladder_disagrees`; FILE = `rungs_dump` TSV: name, unit, status label, z_lo, z_hi, cut_below, cut_above, mark kinds, source): `name == draw.rung`; status, `draw.label`, `carrier.unit_log10_m`, sorted `draw.marks` and `span_z` (3 decimals) equal the engine's; `join_*` is `cut` where the engine cuts, else `none` at an end, else `fade`; two declarations on one rung fail; an undeclared engine rung fails. Always (`:493`, `:574-586`): `relation_unbacked`, `illustration_undrawn`, `fade_across_theories`, `fade_unbacked`, `join_disagrees`.

A new rung touches: the `Scene` impl and `Ladder::standard`; `S/registry/ladder.<x>.json` and the neighbours' `below`, `span_z`, `join_*`; `rungs.tsv` (from example `rungs_dump`, not committed); `S/HOLONS.md` and `S/rows/claims.json` (`holonc.py --write`; `--check` fails when stale, `:1776-1795`); `L/tests/story_ladder.rs`; `P/smoke.mjs:363`. RUN: `holonc.py --check --vectors`: "registry: 76 declarations; 61 hold, 15 pending, 0 fail".

## 6. GATES A PAGE MUST PASS

Scope: `P/end_smoke.mjs` reads only `P/predictions.html` and `P/scientists.html`; `P/smoke.mjs` reads `P/index.html` and the built wasm (exit 2 with none). CI: `R/engine/ci-gates.sh:1073-1092`; `R/.github/workflows/pages.yml:21-22` deploys on `docs/**`, `:62-65` runs smoke. A gate naming `docs/water-cube/`: ABSENT (grep ci-gates.sh, workflows, `docs/sitemap.xml`).

`end_smoke.mjs` (text pages; RUN: "end_smoke: 101 checks pass, 0 fail"):

|lines|rule|
|-|-|
|52, 78-90|every number in body text outside classes `hash`, `credit` occurs in a file of `SOURCES` (`:31-43`; holds FRAME.md, PREDICTIONS.md, STEELMAN.md, OBJECT.md, conformance records, `papers/one_walk/one_walk.tex`)|
|25, 95-114|links allowed: `https://github.com/CIRISAI/CIRISHolon/blob/main/<path>` with the path in the tree; a commit-pinned blob link passing `git merge-base --is-ancestor <rev> HEAD` and `git cat-file -e <rev>:<path>`; `#...`; `/^[a-z]+\.html$/`; `../frame/`; `https://github.com/unitaryfoundation/stabrank...`; `ARCHIVE` (`:47-51`)|
|145-174|plain page outside classes `num`, `name`, `credit`: no sentence over 15 words; no digit; no symbol `/[%=\/²³×÷±°√∑π<>^]/`; no unit `/\b(GeV|TeV|MeV|meV|eV|km|Mpc|Gyr|kg|m\/s)\b/`; both pages: no `/\b(may|might|could|perhaps|possibly)\b/i`|
|187-194|`<meta name="viewport" content="width=device-width, initial-scale=1">`; `prefers-color-scheme:dark`; `!/<script|<link|@import|url\(|src=|<img|<iframe/i`; `<a class="skip"`, `<main id="main">`, `<h1>`|

`smoke.mjs` (an engine page):

|lines|rule|
|-|-|
|54-59|every `w.hl_*` called is an export; every `getElementById` id is in the markup; `!/toFixed|toPrecision|toExponential/`; `hl_band` before `hl_story_len()`|
|111-116, 363-488|a rung and the overlay at every z from -37.7 to 24.2, step 0.1; told order; readouts equal `hl_frame_cells(metres)/CELL`, `CELL = 4*sqrt(ln 2)/3`|
|119-274|`hl_overlay(0, ...)` only; `hl_story_say` each frame; on rails no pointerdown, wheel or key; per told scene at least 2 sentences, no digit, none over fifteen words (`:177`), each drawn word for word at its beat|
|276-360|relay between `hl_advance` and `hl_view`; scenes [1,3,18,4,17,14,15,16] replayed on the kernels with exact slot masks; `hl_tier_source() === 1`|

Cargo gates of L (not run): `tests/{story_reading,story_ladder,story_labels,phone_layout,story_kernel,acuity_ladder,tiling}.rs`.

## 7. FSD_WORLD_MODEL.md

`R/engine/FSD_WORLD_MODEL.md` (DRAFT, 2026-11-11). Its "ladder" is the generation tree of `lean/CIRISHolon/{SceneCert,ScenePopulation,Ladder}.lean` and crate `holon-scene`, not the zoom page.

1. §2: four parts: the ladder (a tree of holons, each generated from its parent's population, class and seed; section law `v (gen c s) = c`), the references (frozen samples kept as statistics), the generators, the certificates (per generator, observable, consumer, class); joined from below by the tiers at `meets_tier`.
2. §10.3: one call `children(id, population, class, seed, want)` returns children, edges, ports, rhythms, verdicts; row types (§10.1) population, relationship, attribute, rhythm; one verdict per name in `want`; same shape at every tier.
3. §3: population first; children sum to parents for every seed; "A certificate is owed only for what a consumer reads. Everything else is decoration and carries a label."; verdicts in order: refused, unresolved, then the match; a reference frozen before a generator is fitted.
4. §4: fluid element "measured; in the engine" against "the fine walks"; molecule "the rigid unit" against "all-atom walks"; atom "derived force law" against "full-CI cores"; nucleus declared.
5. §5 item 6: "SCENE-1 on water: the same certificate where the fine tier exists", consumer "the fluid element", "drafted, on hold".
6. §6: "Not a learned model of dynamics." "Dynamics enter only through tiers certified elsewhere in this repo." "`unresolved` is a first-class answer".
7. §7: "Closed is not carried: a sector can obey every law here and be something the tier above does not read."; "Population is the diagonal. Where coherence begins a scene is not a function of its populations (`Object.diag_not_closed_under_coherence`); below that line the ladder carries conserved charges only."; "No law is shared between rungs. What repeats is the procedure."
8. §9, per rung: `check_sums` exits 0; a certificate for every observable a consumer declares; one plant per certificate fires. "No rung is accepted on the exact half alone."
9. §11: "a scene is what is computed and what is drawn"; the same call at every scale ("a fluid cell's molecules, a lattice's charges"); "The verdict is drawn"; no renderer-only path, no figure made by hand.

## 8. WHAT A NEW WORLD MODEL "LIKE THE LADDER" WOULD REUSE VS. REPLACE

|part|reuse as is|replace, and why|
|-|-|-|
|scale axis|`z`, `Rung`, `weight`, `FADE`, `rung_camera`, `Ladder::new` tiling, cuts, host band (`hl_band`, `holon-ladder.js`)|the 24 bands and units|
|reader|`hl_view` arguments, `View`, `Acuity { eps_px: 1.0 }`, `error_px`, `remainder_px`, `view::cells`|the reader's phase has no argument; `CoordinationPhase` is the rung's|
|draw|52-byte record, `holon_draw::kernel::{decode,tile,batches}`, `draw.js`, `text.js`|nothing; the relational kernel's records need kinds written into `STYLE`, carry no tag or coarse flag, stop at 2048, sit in a unit cube|
|kernel hosting|bus protocol (`Call` words, `tier.js` relay, digest and byte equality, `Source` line); `encounter.mjs` (pinned SHA-256, shared memory); `live_simd.html` (`fd_*`, 45-frame beat)|tiers LADDER, COPIES, LANDSCAPE, LINE, base and their referees (one-body scenes); a relational referee is ABSENT and the bus draws kernel bytes only against one; `loadKernel` instantiates with no imports, `kernel_collective_simd.wasm` imports a shared memory|
|water|the pixel-tier LOD of `water.rs`|TIP3P (O-H 0.9572 Å, 104.52°, charges, Lennard-Jones, 300 K bath: an outside model's numbers); `drop.rs:10-11` `KELVIN = 293.15`, `VISCOSITY = 1.002e-3` into `stokes_einstein`; the atoms rung is H2 STO-3G full CI, tied to water by nothing (`fade_owed`)|
|other rungs|`Scene`, `kscene::Player`|nucleus (declared), hadron chain, sea, ground, six gravity rungs|
|holon between rungs|scene 2's sentences and journey|`nested_wholes` (illustration); 27 `#TODO Holon` comments; "none is a `function`" (`S/HOLON-DECL.md:478`): every join is a fade or cut over `context`, `shared_edge` or `theory_change`|
|story|`StoryScene`, `TOLD`, `reading_hold`, `hl_story_say`, label layout, `rails_words`, chips, reading gate, rail and end panel|the 19 scenes' sentences (FRAME.md's), `TAUGHT`, `SUPPLEMENT`; `end_smoke` `SOURCES` already holds `papers/one_walk/one_walk.tex`|
|declarations|`ciris/hsl/0` rung shape, `reads[].readers[].budget`, `rungs_dump`, `holonc --ladder`, `HOLONS.md`, `claims.json`|`ladder.*.json` contents; the vocabulary already has `order_step` (`after_step`, `before_step`), `order_among`, `joint`, `reach` for a reader|
|FSD contract|"The verdict is drawn"; one object computed and drawn; `children(...)`|populations are "the diagonal": §7 puts coherent rungs outside the population law|
