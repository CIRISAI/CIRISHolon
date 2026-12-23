# cube-port: `docs/water-cube/` on the kernel family

Architect: cube-port. Date: 2026-12-21. Product of the design phase; nothing in the worktree was
written. Repo paths below are relative to the worktree root
`/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel`.

## 0. Result, in four sentences

The cube becomes one periodic box of the walk's field, 18 sites (9 cells) a side, stepped hop by hop
by the reader tier `kernel_reader_simd.wasm` and drawn only from the kernel's own 52-byte marks
through `docs/holon-draw/kernel.js` and `docs/holon-draw/draw.js`. The reader's acuity is the tier
of the 27-to-1 reduce (1, 3, 9 sites), chosen by the kernel from a stated budget of balls; the
reader's phase is the hop of the beat (0 to 14) and the reader's own frame (3^j frames). The page
draws no water and reads no viscosity from the kernel: it shows the kicked shear mode swinging with
no loss and the run returning to its start, beside water's measured numbers, and names water's
viscosity and the molecule as runs owed (campaigns 148, 27, 131, 44). The whole path
kernel marks -> `loadKernel` -> `tile()` -> `createDrawer().draw` was run in headless Chromium on the
lead's prototype kernel in this session (refusal `null`, WebGL2, 3 draw calls for 444 marks).

### 0.1 What was run for this design (all scratch, all under `nice -n 19`, Node v22, one thread)

| id | script (under `/tmp/claude-0/s/139123152730/scratchpad/work/cube-port/`) | regime | what it printed |
|---|---|---|---|
| E1 | `dry.mjs` A, B | committed bytes | `engine/kernel/kernel_relational_simd.wasm` and `docs/ladder/kernel_relational_simd.wasm`: sha256 `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`, 10,870 bytes, equal; 42 exports, 0 imports, 48 pages; `loadKernel(bytes, { marksPtrExport: 'rs_marks_ptr', countExport: 'rs_mark_count' })` works under Node |
| E2 | `dry.mjs` C | committed kernel, one-site start, L = 12, one beat | before STYLE is written `fd_scene_marks(2048, 0.055)` gives 206 marks and `refusal()` = `{"index":0,"why":"kind byte 0 is outside 1 to 12"}`; after `STYLE+0 = 8`, `+12 = 7`, `+16 = 5`, `+44 = 1` refusal is `null`; first mark bytes 40..43 = 248, 189, 56, 255; tag 0 |
| E3 | `dry.mjs` E | lead's `proto.wasm` (sha256 `2408d91f640dd6d6c9a2e851c0e88ca96fc6eb56ea3ac5f27061112618697678`, 11,150 bytes, 46 exports) against the committed kernel, free walk `fd_init(L, 1, 0, -1/3, 0)`, Gaussian start | 15 `rd_hop(1)` against `fd_beat(1)`: 0 differing bytes at L = 18 and L = 24. Times: L = 18: 0.211 ms a hop, 3.24 ms a beat, 0.157 ms per `fd_scene_marks(2048)`, 0.023 ms per `fd_norm2`; L = 24: 0.505 ms, 7.44 ms, 0.299 ms, 0.043 ms |
| E4 | `dry.mjs` F | same, 37 hops out, 37 back with `rd_hop_inv` | worst component error 1.73e-17 at L = 18 and at L = 24; phase back at 0 |
| E5 | `dry.mjs` G | free walk, L = 6, random state (LCG seed 7), 15 hops | kernel against a plain JS hop with the standard Pauli matrices: worst error 0.00e+0 (bit-equal) |
| E6 | `kick.mjs` H3 | Gaussian packet (sigma 2.5), heading +y, L = 24 | pulse, 45 hops out, 45 back, pulse undone: worst component error 2.08e-17 |
| E7 | `kick.mjs` J | Gaussian sigma 3, heading +z, L = 18, beats 0..3 | the heaviest 2048 sites hold 0.9315, 0.5921, 0.6133, 0.7055 of the norm; the first 2048 in raster order hold 0.1711, 0.1764, 0.5033, 0.2091 |
| E8 | `pulse_check.mjs` | uniform state heading +b, pulse `exp(i phi sigma_a)`, `phi = s cos(2 pi x_b / L)`, read `J_c(q)`, every hop | L = 18, s = 0.4, (a, b) = (x, y): `J_z(q)` at hop 0 = -0.368842046094; worst over 45 hops of run minus `-eps_abc J_1(2 s cos(2 pi d / L))` = 1.82e-14 (d = sites moved along b so far); other components 3.75e-16. Same form for all six axis choices (worst 1.84e-14 at L = 18; 4.47e-14 at L = 24, 60 hops). At L = 6 the difference is 8.28e-5 (the aliasing term of order L - 1) |
| E9 | `swing.mjs`, `units.mjs` | arithmetic | `J_1(2s)` = 0.049938, 0.099501, 0.196027, 0.368842 at s = 0.05, 0.1, 0.2, 0.4; the closed form reproduces the 26 frame-end values `kick.mjs` printed to 4.2e-7 (the print's rounding); unit numbers of section C |
| E10 | `scenes.mjs` | the page's three scenes, L = 18, heading +y, hops 0, 3, 5, 10, 15, 30, 45 | table in B4 |
| E11 | `proto/index.html` served by `serve.mjs`, shot by `shots.mjs` (Playwright, SwiftShader) | prototype page on `proto.wasm`, marks written host-side through `rs_put52` (emulating the tier) | `refusal null`; WebGL2 `true`; batches `7x216 2x12 7x216:add`; 3 draw calls, 444 instances, 23,088 bytes uploaded; screenshots `shot_g1.png`, `shot_site1.png`, `shot_pulse1.png`, `shot_g0.png`, `shot_g2.png` (900 x 700) and `shot_phone1.png` (390 x 844) in the same directory. The prototype's box edges came out 199, 176, 159: its colour constant was written in the other byte order, the fault W-05 plants |

Explorer reports quoted below live under `/tmp/claude-0/s/139123152730/scratchpad/explore/<name>/REPORT.md`
(`tier-reader`, `kinetic`, `shear-exact`, `triple-cell`, `read-walk`, `collective-kubo`). They are scratch
runs. None of their numbers goes on the page; they reach it only through a committed record.

### 0.2 The rule for a number on the page

A number is on the page only as one of five kinds, each marked in the markup:

1. `data-live="<read>"`: a read of the page's own kernel, with the regime line beside it.
2. `data-src="<repo path>" data-find="<verbatim string>"`: a record's number; the smoke gate finds the
   string in the file.
3. the same marking for water's measured values (their record line carries the literature source).
4. `data-calc="<name>"`: unit arithmetic from kinds 2 and 3, recomputed by the smoke gate.
5. a run owed, with its campaign number; the gate finds the campaign in `CAMPAIGNS.md`.

### 0.3 Where this design refines the lead's baseline, with the reason

| baseline | this design | reason |
|---|---|---|
| the cube loads "the kernel family" | one kernel is fetched, the reader tier; the many-walker kernels are not | `kernel_walkers_simd.wasm` and `kernel_collective_simd.wasm` import a shared memory; campaign 148's reads are staked runs and the page does not make them before the stake is read |
| carrier unstated | the free walk: `fd_init(18, 1, 0, -1/3, 0)` | tier-reader: the encounter does not scale with the tier and the reduce closes on the free walk; the shear mode has a closed form there (E8) |
| marks "ranked by weight" under the family cap 2048 | the kernel is the one allocator: the host states a budget of balls, the kernel picks the finest tier whose lit sites fit, and reports the drawn share | at L = 18 a filled box has 5,832 lit sites; 2,048 balls hold 0.35 to 0.39 of the stripes scene and 0.57 to 0.93 of the packet (E10), while 216 balls at 3 sites hold all of it |
| kinds from the STYLE block | the tier writes the kind byte itself | closes the kind-0 fault (E2) without a host step |
| copy colours | heading colours | on the free walk the copy never changes; heading shows the shear pulse as bands (`shot_pulse1.png`) |

---

## A. The page's statement of itself (the text, for the research lead's word)

Every string below is proposed text. Nothing is published without the research lead.

### A1. Title, heading, status

- `<title>`: `CIRISHolon · The water cube, on the kernel`
- `<h1>`: `The water cube, on the kernel`
- status pill `#pill`, one of:
  - `loading the kernel`
  - `kernel checked · {file} · sha256 {first 8 hex}…{last 4 hex}`
  - `kernel refused · the bytes do not match the pinned digest`
  - `kernel did not run · this browser has no WebAssembly SIMD`
- back link: `← CIRISHolon` to `../`. Corner link kept from the old page: `For scientists` to
  `../ladder/scientists.html`.

### A2. Lede (`#lede`, four short paragraphs, the walk first)

> Space is cells. Time is frames. A pattern moves at most one cell a frame. That is the speed of light.
>
> A frame is five steps. Three frames make a beat of fifteen steps. On the beat, the three directions get the same steps.
>
> This cube is a box of that walk, <span data-live="cells">9</span> cells wide. The kernel runs it in your browser, step by step. Every ball is one of the kernel's own marks.
>
> No water is drawn here. One water bond is <span data-calc="bond_cells">5.3 × 10^24</span> cells long. The table below sets water's measured numbers beside what this kernel reads.

### A3. Scene captions (`#caption`, one line, by scene)

- Stripes: `The box is filled evenly and pushed sideways in stripes. Watch the stripes swing.`
- A packet: `A soft packet, heading one way. It spreads as the walk steps.`
- One site: `All the weight starts on one site. Each frame it reaches one cell further.`

### A4. Legend (`#legend`)

> Colour shows heading: red along x, green along y, blue along z. Size shows weight.
> A pale bubble shows what a block holds. The ball inside shows what the reader keeps.

The three swatches are filled by `legendRGB(1,0,0)`, `legendRGB(0,1,0)`, `legendRGB(0,0,1)` (B5); the
page holds no mark colour as a literal.

### A5. Reader notes (`#reader-note`, shown under the controls)

> A reader with a small budget sees blocks, not sites. The kernel still steps every site.
> The budget changes the picture, never the physics.

When "Reader reads" is `at its own frame ends`:

> A reader's frame is longer than a step. Between its reads the picture holds.

When "Stripes across" is shown:

> Try the stripes across x, y or z. Within a frame the three differ. At every beat's end they agree.

### A6. Control labels (exact)

| control | id | label | options (value) |
|---|---|---|---|
| scene | `sel-scene` | `Start with` | `Stripes` (`stripes`), `A packet` (`packet`), `One site` (`site`) |
| stripes' axis | `sel-axis` | `Stripes across` | `y` (1), `z` (2), `x` (0) |
| acuity | `sel-acuity` | `Reader sees` | `what fits its budget` (-1), `every site` (0), `blocks of 3 sites` (1), `blocks of 9 sites` (2); `blocks of 27 sites` (3) only at side 54 |
| budget | `sel-budget` | `Reader's budget` | `8 balls` (8), `216 balls` (216), `2,048 balls` (2048), `5,832 balls` (5832) |
| reads | `sel-reads` | `Reader reads` | `at every step` (`hop`), `at its own frame ends` (`own`) |
| speed | `sel-speed` | `Speed` | `1 step a second` (1), `1 frame a second` (5), `1 beat a second` (15), `4 beats a second` (60) |
| side | `sel-side` | `Box` | `9 cells` (18); `27 cells` (54) only when the kernel reports that side |
| step back | `b-back1` | `◀ step` | |
| step on | `b-fwd1` | `step ▶` | |
| play | `b-play` | `Play` / `Pause` | |
| reverse | `b-reverse` | `Run it backward` | |
| kick | `b-kick` | `Push sideways` | |
| reset | `b-reset` | `Start again` | |
| phase strip | `strip` | aria-label `Step in the beat` | 15 buttons `.tick`, `data-hop` 0..14, in three groups titled `frame 1`, `frame 2`, `frame 3` |

Defaults at load: scene `stripes`, axis `y`, acuity `what fits its budget`, budget `2,048 balls`, reads
`at every step`, speed `1 frame a second`, side 18, playing.

### A7. HUD rows (`#hud`, a `<dl>`; label, template, source)

| id | label | template | source of every number |
|---|---|---|---|
| `h-kernel` | `Kernel` | `{file} · {bytes} bytes · sha256 {8}…{4} · checked` | `KERNEL` pin in `cube.mjs`, compared with `crypto.subtle.digest` of the fetched bytes |
| `h-box` | `Box` | `{L} sites a side = {L/2} cells = {m} m · edges wrap` | `fd_side()`; `m = (L/2) × 1.794161e-35` with the cell from `conformance/omega/FRAME_SUMMARY.txt` line 27 (`cell_own = 1.794161e-35 m`) |
| `h-walk` | `Walk` | `travel only · no read · one cell a frame` | the regime: `fd_init(L, 1, 0, -1/3, 0)`; the page's regime line for every live number |
| `h-step` | `Step` | `{p} of 15 · frame {f} of 3 · beat {n}` | `p = rd_phase()`, `f = floor(p/5) + 1`, `n = floor(hops/15)`; `hops` is the host's count of the steps it ordered, checked against `rd_phase()` every frame |
| `h-time` | `Time run` | `{hops} steps = {hops/5} frames = {s} s` | `s = hops/5 × 5.984677e-44` (`FRAME_SUMMARY.txt` line 28, `frame_own = 5.984677e-44 s`) |
| `h-reader` | `Reader sees` | `blocks of {3^j} sites = {3^j/2} cells · its frame is {3^j} frames` | `j = rd_tier()` after `rd_marks`; a tier's frame is 3^j frames (Ruling 2.37; tier-reader ran one fine beat as one coarse frame) |
| `h-keeps` | `Reader keeps` | `{kept} of the weight · drops {1 - kept}` | `rd_kept_share()` |
| `h-drawn` | `Drawn` | `{drawn} of {lit} lit blocks · {share} of the weight · budget {B} balls` | `rd_drawn()`, `rd_lit()`, `rd_drawn_share()`, the budget select |
| `h-push` | `Push` | stripes: `{J} now · {J0} at the push · back whole every {L/2} frames`; other scenes: `{J} now · {J0} at the push` | `rd_mode(c, b, 1)` now and at the kick; `L/2` from `fd_side()` |
| `h-lost` | `Push lost` | `{d} after {n} full swings` | `abs(rd_mode now - rd_mode at the kick)` read when `hops - kickHop` is a multiple of `5 L / 2`; stripes scene only, else `—` |
| `h-backward` | `Backward` | `back at the start · worst difference {e}` | host compare of the kernel's field bytes with the saved start bytes, after `Run it backward`; else `—` |
| `h-weight` | `Weight` | `{norm} · the walk keeps it` | `fd_norm2()` |
| `h-bytes` | `Physics bytes` | `{digest} · same at every acuity and budget` | 32-bit FNV-1a over the field's 32-bit words (B8), taken when paused or when acuity or budget changes |
| `h-ledger` | `Ledger` | `step {h}: reader moved from {a} to {b} · {lit} blocks did not fit {B} balls` | the last change of `rd_tier()` between two reads, with `rd_lit()` of the finer tier |

### A8. Refusals (`#err`, each names what refused)

- `The kernel's bytes do not match the pinned digest. Nothing is run.`
- `This browser does not run WebAssembly SIMD. The kernel did not run. The record's rows are below.`
- `This device has no WebGL. The kernel runs and its reads are in the list. No picture is drawn.`
- `The kernel wrote a mark the drawer refuses: record {i}, {why}. The picture is stopped.`
- `This kernel does not give this read: {export}.`

### A9. The lower page: three kinds of statement, kept apart

Heading `Forced by the geometry`:

> One cell a frame is the top speed. On the beat the three directions are alike.

Heading `Run on this page` (the water table of C1, then):

> The record holds one viscosity read on a water model. It is <span data-src="conformance/water_observatory/RESPONSE1_RESULTS.md" data-find="4.4 × 10⁻⁴">4.4 × 10⁻⁴</span> Pa s at wave number <span data-src="conformance/water_observatory/RESPONSE1_RESULTS.md" data-find="0.27 Å⁻¹">0.27 Å⁻¹</span>, spread <span data-src="conformance/water_observatory/RESPONSE1_RESULTS.md" data-find="[3.9, 5.0]">[3.9, 5.0]</span>, on <span data-src="conformance/water_observatory/RESPONSE1_RESULTS.md" data-find="432-molecule">432</span> model molecules. It is a read of that model, in Rust. It is no read of this kernel.

Heading `Owed`:

> Owed: water's viscosity from the walk. In the run, partners share the box and a sideways push pays rent (campaign 148). Its long-wave limit is campaign 27's.
>
> Owed: the water molecule from the walk. It waits on the electron's mass (campaign 131) and the electron's term (campaign 44).

Footer `#source`:

> Drawn by the kernel, bit for bit: every ball, edge and bubble is a <span data-src="docs/holon-draw/draw.js" data-find="INSTANCE_BYTES = 52">52</span>-byte mark the kernel wrote. The page draws nothing of its own.

---

## B. Architecture

### B1. Files

| path | role |
|---|---|
| `docs/water-cube/index.html` | markup, CSS, DOM wiring, WebGL context, camera, the frame loop. Imports `./cube.mjs`, `../holon-draw/draw.js` (`createDrawer`, `PARAMS_NEUTRAL`), `../holon-draw/kernel.js` (`loadKernel`). Nothing else. |
| `docs/water-cube/cube.mjs` | the host module: digest pin, boot, scenes, stepping, reads, batches, the one number formatter. No DOM, no GL, so the smoke gate imports it under Node. |
| `docs/water-cube/smoke.mjs` | the gate, Node only, no browser (D5). |
| `docs/water-cube/kernel_reader_simd.wasm` | committed byte copy of `engine/kernel/kernel_reader_simd.wasm` (as `docs/ladder/kernel_relational_simd.wasm` is a committed copy of the engine's). |

### B2. Which kernel is fetched, and how its digest is checked

One fetch: `./kernel_reader_simd.wasm`. Zero imports, unshared memory, so `loadKernel` instantiates it
with `{}`.

```js
// cube.mjs
export const KERNEL = { file: 'kernel_reader_simd.wasm', sha256: '<64 hex of the built tier>', size: <bytes> };
export async function sha256hex(bytes) {
  const d = await crypto.subtle.digest('SHA-256', bytes);          // browser and Node 22 alike
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}
```

Order in `boot(bytes, loadKernel, simdOk)`:
1. `bytes.byteLength === KERNEL.size` and `await sha256hex(bytes) === KERNEL.sha256`, else throw
   `refusal('digest')`. Nothing is instantiated before this passes.
2. `simdOk` (B10) is true, else throw `refusal('simd')`.
3. `k = await loadKernel(bytes, { marksPtrExport: ABI.marksPtr, countExport: ABI.markCount })`.
4. every name in `ABI` is a function on `k.exports`, else throw `refusal('export', name)`.

The smoke gate checks the same pin against both `docs/water-cube/kernel_reader_simd.wasm` and
`engine/kernel/kernel_reader_simd.wasm` with `node:crypto` (W-01). There is no fallback to
`kernel_relational_simd.wasm`: a missing reader tier is a build fault and the gate is RED.

### B3. The exports the page calls

The adapter table `ABI` in `cube.mjs` is the only place a kernel export name is written. The tier's
SPEC governs names; if a name differs, one line of `ABI` changes.

Family exports, unchanged (present in the committed relational kernel, parameter counts read from the
module in this session):

| page name | export | signature | use |
|---|---|---|---|
| `init` | `fd_init` | `(side i32, schedule i32, theta f64, q f64, mix f64) -> i32` (0 ok) | `fd_init(L, 1, 0, -1/3, 0)`; zeroes both field buffers |
| `setCell` | `fd_set_cell` | `(x, y, z, spin, copy i32, re, im f64) -> i32` (0 ok) | writes the start state |
| `fieldPtr` | `fd_field_ptr` | `() -> i32` | the live buffer; it alternates between two buffers with each shift, so the host asks again before every view |
| `fieldBytes` | `fd_field_bytes` | `() -> i32` | length of the view (96 bytes a site) |
| `side` | `fd_side` | `() -> i32` | |
| `norm2` | `fd_norm2` | `() -> f64` | |
| `beat`, `beatInv` | `fd_beat`, `fd_beat_inv` | `(n i32)` | smoke gate only (W-06) |

Field layout (from `engine/kernel/src_relational_simd/20_encounter_simd.wat`): site index
`x + L (y + L z)`, 96 bytes a site, component offset `16 (3 spin + copy)`, re at +0, im at +8; spin 0
is up, 1 is down, in the standard Pauli basis.

In the lead's prototype `proto.wasm` (verified in E3, E4):

| page name | export | signature | meaning |
|---|---|---|---|
| `hop` | `rd_hop` | `(n i32)` | n hops forward: the shift of hop `phase`, then the encounter where the schedule hits, phase + 1 mod 15 |
| `hopInv` | `rd_hop_inv` | `(n i32)` | n hops back, the exact inverse |
| `phase` | `rd_phase` | `() -> i32` | hop of the beat, 0..14 |
| `phaseReset` | `rd_phase_reset` | `()` | phase 0 |

Needed from the reader tier (proposed names; the semantics are what the page relies on):

| page name | proposed export | signature | semantics |
|---|---|---|---|
| `tiers` | `rd_tiers` | `() -> i32` | the largest tier j with `L` divisible by `3^j` and `L / 3^j >= 2`: 2 at L = 18, 3 at L = 54 |
| `marks` | `rd_marks` | `(budget i32, tier i32, paint i32) -> i32` | writes the marks of the current field at the reader's tier and returns their count; -1 for a tier above `rd_tiers()`. `tier = -1`: the kernel allocates (rule below). `paint = 0`: heading |
| `tier` | `rd_tier` | `() -> i32` | the tier the last `rd_marks` used |
| `lit` | `rd_lit` | `() -> i32` | tier sites with fine weight `W_X > 1e-8` (the threshold of `fd_scene_marks`) |
| `drawn` | `rd_drawn` | `() -> i32` | balls written |
| `keptShare` | `rd_kept_share` | `() -> f64` | `sum_X |a_X|^2 / fd_norm2()` at that tier |
| `drawnShare` | `rd_drawn_share` | `() -> f64` | fine weight of the drawn blocks over `fd_norm2()` |
| `marksPtr` | `rd_marks_ptr` (or `rs_marks_ptr`) | `() -> i32` | first record |
| `markCount` | `rd_mark_count` (or `rs_mark_count`) | `() -> i32` | records written |
| `marksMax` | `rd_marks_max` | `() -> i32` | record capacity; the budget options above `capacity - 12` are disabled |
| `kick` | `rd_kick` | `(a i32, b i32, m i32, s f64) -> i32` | every site's spinor, all three copies, times `exp(i phi sigma_a)`, `phi = s cos(2 pi m x_b / L)`, `x_b` the integer site coordinate; 0 ok, 1 for `a == b` or an axis outside 0..2, 2 for a non-finite `s`. Undo is the same call with `-s` |
| `mode` | `rd_mode` | `(c i32, b i32, m i32) -> f64` | `sum_x psi^dagger sigma_c psi cos(2 pi m x_b / L)`, c = 0, 1, 2; c = 3 is the density mode; NaN on a bad argument |
| `sideMax` | `rd_side_max` | `() -> i32` | the largest side `fd_init` accepts in this tier |

Definitions the page relies on:

- Reduce: at each level a coarse site holds, per component, the sum of its 27 fine amplitudes times
  `0.19245008972987526` (`$INVROOT27`), stacked `j` times; `W_X` is the fine norm of the block.
  `|a_X|^2 <= W_X` always, with equality for a block that is uniform.
- The allocator (`tier = -1`): the smallest `j` in `0..rd_tiers()` with `lit_j <= budget`; if none, the
  coarsest. One allocator, in the kernel; the host states the budget and reads back the tier, the
  kept share and the drawn share.
- The budget counts balls. The 12 box edges and the bubbles are extra, so a read writes at most
  `2 budget + 12` records; bubbles are written while room remains.

Until the tier's bytes exist a builder develops against `proto.wasm` with the host-side emulation of
`/tmp/claude-0/s/139123152730/scratchpad/work/cube-port/proto/index.html`. That shim never ships:
W-03 fails a page that names `rs_put52`, `rs_marks_begin` or `rs_marks_end`.

### B4. Scenes (the start states the host writes)

```
start(scene, L, b):                         // b = the stripes' axis, default 1 (y)
  init(L, 1, 0, -1/3, 0) must return 0;  phaseReset()
  A(x, y, z) = 1                                                      stripes
             = exp(-((x+0.5-L/2)^2 + (y+0.5-L/2)^2 + (z+0.5-L/2)^2) / (4 sigma^2)), sigma = L/6   packet
             = 1 at (L/2, L/2, L/2), else 0                           site
  n = sum A^2;  g = sqrt(1/2) / sqrt(n)
  spinor heading +b, copy 0:   b = 1: (u, d) = (g, i g)     b = 0: (g, g)     b = 2: (g sqrt 2, 0)
  for every site with A != 0:  setCell(x, y, z, 0, 0, Re u A, Im u A);  setCell(x, y, z, 1, 0, Re d A, Im d A)
  stripes only:  kick((b + 2) % 3, b, 1, 0.4)        // pulse about a, wave along b; read J_c with c = (b + 1) % 3
  hops = 0;  kicks = [];  startBytes = a copy of the field bytes;  mode0 = mode(c, b, 1)
```

What these scenes read at L = 18, heading +y (E10; reduce and ranking computed host-side on
`proto.wasm`, free walk):

| scene | hop | every site: lit, drawn share at 2,048 | 3 sites: lit, kept, drawn share at 8 / 216 | 9 sites: kept |
|---|---|---|---|---|
| stripes | 0 | 5832, 0.3512 | 216, 0.993719, 0.0370 / 1.0000 | 0.924237 |
| stripes | 15 | 5832, 0.3884 | 216, 0.993719, 0.0397 / 1.0000 | 0.978073 |
| stripes | 30 | 5832, 0.3884 | 216, 0.993719, 0.0411 / 1.0000 | 0.959181 |
| stripes | 45 | 5832, 0.3512 | 216, 0.993719, 0.0370 / 1.0000 | 0.924237 |
| packet | 0 | 5832, 0.9315 | 216, 0.947708, 0.3238 / 1.0000 | 0.479212 |
| packet | 15 | 5832, 0.5749 | 216, 0.948010, 0.0784 / 1.0000 | 0.725707 |
| packet | 45 | 5832, 0.6971 | 216, 0.948388, 0.0996 / 1.0000 | 0.492603 |
| site | 0 | 1, 1.0000 | 1, 0.037037, 1.0000 / 1.0000 | 0.001372 |
| site | 15 | 318, 1.0000 | 125, 0.039352, 0.6238 / 1.0000 | 0.001061 |
| site | 30 | 729, 1.0000 | 216, 0.033480, 0.3929 / 1.0000 | 0.001777 |

Read from the table: with a budget of 2,048 balls the allocator shows the stripes and the packet at
3 sites (216 balls, all the weight, kept 0.9937 and 0.948) and the one-site start at every site (729
lit at most). With 216 balls the one-site start moves from every site to 3 sites at hop 15 (318 lit
against 216): that is the ledger line. The stripes' kept share at 3 sites is the same at every beat's
end because a beat moves the two heading parts by 6 sites, a whole number of blocks; at 9 sites it
changes with the beat and returns after 45 hops.

### B5. Marks: from the kernel to `createDrawer`

The record (`engine/kernel/DRAW_ABI.md`; `docs/holon-draw/draw.js` header): 52 bytes, little-endian.
f32 pos at 0, 4, 8; f32 size at 12, 16, 20; f32 aux at 24, 28, 32; f32 angle at 36; u8 R, G, B, A at
40, 41, 42, 43 (straight alpha); u32 tag at 44 (the drawer does not read it); u8 kind at 48; detail at
49; flags at 50 (bit 0 pinned, bit 1 coarse); variant at 51 (bits 4..5 material: `0x30` GLOW, unlit,
neither casts nor receives shadow).

What `rd_marks` writes, in this order (box units: the box is the unit cube centred on the origin,
z up):

| run | kind | pos | size | aux | R, G, B, A | variant | flags |
|---|---|---|---|---|---|---|---|
| 1. balls, one per drawn block, heaviest `W_X` first, ties by lower site index | 7 SPHERE | block centre `((X + 0.5) 3^j / L - 0.5, …)` | `size[0] = sqrt(|a_X|^2) sc` | 0 | heading paint, A = 255 | `0x00` | bit 1 (coarse) on every ball when more than 512 balls are written |
| 2. the box's 12 edges | 2 LINE | one corner | `size[0] = 0.004` | the other corner | 143, 176, 199, 255 (i32 `0xFFC7B08F`) | `0x00` | 0 |
| 3. bubbles, tier >= 1 only, same blocks, same order, while room remains | 7 SPHERE | block centre | `size[0] = sqrt(W_X) sc` | 0 | 200, 225, 255, 20 (i32 `0x14FFE1C8`) | `0x30` | as run 1 |

`sc = 0.48 (3^j / L) / sqrt(max_X W_X)`: the heaviest block's bubble nearly fills its block. Heading
paint: with `S = psi^dagger sigma psi` and `rho = psi^dagger psi` of the tier's amplitude at the
block, each channel is `clamp(0, 255, trunc(128 + 127 S_c / rho + 0.5))`; grey 128 where `rho = 0`.
`tag = site index + 1`, `detail = 0`. The colour is passed to `rs_put52`-style storage as a
little-endian i32 whose low byte is R.

The path, as run in E11:

```js
const n = x.marks(budget, tierChoice, 0);                    // the kernel writes the records
const bad = k.refusal();                                     // kernel.js: kind 1..12, flags <= 3, finite floats
if (n < 0 || bad) stop(bad);                                 // A8, fourth refusal
const batches = k.tile({ params: PARAMS_NEUTRAL });          // one batch per run of one kind; views over kernel memory
let seenLine = false;
for (const b of batches) {
  if (b.kind === 2) seenLine = true;
  else if (seenLine && b.kind === 7) { b.blend = 'add'; b.castShadow = false; }   // the bubble run
}
gl.viewport(0, 0, W, H); gl.clearColor(0.045, 0.075, 0.105, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
drawer.draw(batches, vp, { viewport: [0, 0, W, H] });        // no opts.shadow
```

`tile()` splits runs by kind only, so the edges between the two sphere runs are what make the bubbles
a batch of their own; an additive batch writes no depth (`draw.js`, BLEND). `tile()` sets
`batch.coarse` when every record of a run carries flag bit 1, and `draw.js` then uses its 10 x 6
sphere mesh. The views are valid until the next `rd_marks`; stepping the field does not touch the
mark buffer, so a held picture is redrawn from the same records when the camera moves.

`live_simd.html`'s faults and how each is closed here:

1. It reads the colour at `base + 44`, which is the tag, so its marks are black. Here the host reads
   no colour at all: bytes 40..43 go to the shader inside the batch. W-05 fails a page or module that
   reads `+ 44` of a record.
2. It never writes the STYLE kinds, so every record has kind byte 0 and `refusal()` rejects record 0
   (E2). Here the tier writes the kind byte itself, the page checks `refusal() === null` on every
   read, and W-04 plants a kind 0.
3. Its legend colours are not the record's bytes (the family's constants come out with R and B
   swapped: `0xFF38BDF8` is stored as 248, 189, 56). Here the legend is `legendRGB`, the same rule as
   the heading paint, and W-05 compares it with the kernel's bytes for six one-site states heading
   ±x, ±y, ±z; no mark colour is a literal in the page.

```js
export function legendRGB(sx, sy, sz) { const c = (s) => Math.max(0, Math.min(255, Math.trunc(128 + 127 * s + 0.5))); return [c(sx), c(sy), c(sz)]; }
```

### B6. The frame loop (order of operations)

```
on requestAnimationFrame(t):
  1. due = playing ? floor(acc += (t - last) * rate / 1000) : 0;  acc -= due;  due = min(due, 60)
     // rate = hops a second from sel-speed; wall time decides only how many whole hops are ordered
  2. if due > 0:  cube.step(dir * due)          // hop(n) or hopInv(n); hops += or -= n; assert phase() === ((hops % 15) + 15) % 15
     stepping back across a kick's hop undoes it: hopInv to that hop, kick(a, b, 1, -s), pop, go on;  at hops === 0 a reverse stops
  3. readNow = (reads === 'hop') || (hops % (5 * 3 ** tierShown) === 0) || controlsChanged
     if readNow:  r = cube.read(budget, tierChoice)        // rd_marks, then rd_tier, rd_lit, rd_drawn, rd_kept_share, rd_drawn_share, refusal()
                  if r.tier !== tierShown: ledger line;  tierShown = r.tier
  4. if readNow || cameraMoved:  batches = cube.batches(PARAMS_NEUTRAL);  clear;  drawer.draw(batches, vp, { viewport })
  5. HUD: write only rows whose text changed (h-step and h-time every hop; the rest on a read)
```

Stepping and reading are separate: with `Reader reads: at its own frame ends` the kernel steps every
hop and the picture, `h-reader`, `h-keeps` and `h-drawn` hold until `hops` is a multiple of
`5 × 3^j`. On the stripes at 3 sites that reader reads once a beat and sees the push at d = 0, 6, 12
sites of travel, three values in turn; at 9 sites its frame is 45 hops, the swing's own period at
L = 18, and the push reads the same every time (closed form of E8; the page shows the live reads).

### B7. Controls and what each calls

| control | action |
|---|---|
| `sel-scene`, `sel-axis`, `sel-side`, `b-reset` | `cube.start(scene, L, b)`; hops 0; read; redraw |
| `sel-acuity` | `tierChoice` = -1, 0, 1, 2 (3); read; redraw. Physics untouched |
| `sel-budget` | `budget`; read; redraw. Physics untouched |
| `sel-reads` | `reads` = `hop` or `own` |
| `b-fwd1`, `b-back1` | pause; `cube.step(+1)` or `cube.step(-1)`; read |
| `.tick[data-hop=h]` | pause; `cube.step(h - phase)` (forward or back inside the current beat); read |
| `b-play` | toggle `playing`, `dir = +1` |
| `b-reverse` | `playing = true`, `dir = -1`; stops at `hops === 0`, then `h-backward` shows `cube.worstFromStart()` |
| `b-kick` | `cube.kick(0.4)`: `rd_kick(a, b, 1, 0.4)` at the current hop, recorded as `{hop, s}`; at most 8 on the ledger, then the button is disabled |
| `sel-speed` | `rate` |
| canvas drag | yaw, pitch (pitch clamped to ±1.4 rad); wheel and pinch: distance between 0.6 and 2.5 of the fit distance |

The stripes scene's own pulse is part of its start state and is not undone by `Run it backward`.

### B8. `cube.mjs`: exports and signatures

```js
export const KERNEL;                         // B2
export const ABI;                            // B3, page name -> export name
export const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]]; // [axis, sites], hop 0..14
export const CELL_M = 1.794161e-35, FRAME_S = 5.984677e-44;   // conformance/omega/FRAME_SUMMARY.txt lines 27, 28
export const SIMD_PROBE = new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]);
export async function sha256hex(bytes);                       // -> 64 hex
export async function boot(bytes, loadKernel, simdOk);        // -> cube; throws { refusal: 'digest' | 'simd' | 'export', detail }
// cube:
//   k                          loadKernel's object;  x  the exports under their page names
//   L, hops, scene, axis, kicks, tiersMax
//   start(scene, L = 18, b = 1)
//   step(n)                    n > 0 forward, n < 0 back
//   kick(s)                    returns false when the ledger is full
//   read(budget, tierChoice)   -> { count, tier, lit, drawn, keptShare, drawnShare, refusal }
//   batches(params)            -> k.tile({ params }) with the bubble run marked additive
//   reads()                    -> { phase, frame, beat, norm, mode, mode0, lost, seconds, metres }
//   fieldDigest()              -> 8 hex: h = 0x811c9dc5; for each u32 w of the field: h = Math.imul(h ^ w, 16777619) >>> 0
//   worstFromStart()           -> max |field - startBytes| over the f64 components
export function legendRGB(sx, sy, sz);                        // B5
export function fmt(x, digits);                               // the page's one number formatter
```

`fieldDigest` over 139,968 words took 0.184 ms in this session. `fmt` is the only place
`toPrecision` or `toExponential` appears; `index.html` holds neither (W-03).

### B9. Camera, GL state, layout

Context, as the old page: `canvas.getContext('webgl2', { antialias: true }) || canvas.getContext('webgl', { antialias: true })`,
then `createDrawer(gl, {})`. `DPR = Math.min(2, devicePixelRatio)`. No shadows (`opts.shadow` absent):
nothing stands on a floor, and it saves the second pass.

Camera, as run in E11 (column-major, z up, looking at the origin, vertical field of view 42 degrees):

```js
function viewProj(yaw, pitch, dist, aspect) {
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
const fit = (aspect) => 1.12 * 0.8660254 / Math.sin(Math.atan(Math.tan(21 * Math.PI / 180) * Math.min(1, aspect)));
```

`fit` puts the box's bounding sphere (radius `sqrt(3)/2`) inside the narrower field of view with a
margin of 1.12: 2.7066 at 900 x 700 and 5.5536 at 390 x 844 (E11; both screenshots show the whole
box). Start: yaw 0.6, pitch 0.42, `dist = fit(aspect)`.

Markup skeleton (every id the script uses):

```html
<header id="top"><a id="back" href="../">← CIRISHolon</a><h1>The water cube, on the kernel</h1><span id="pill" class="pill">loading the kernel</span></header>
<div id="stage"><canvas id="c"></canvas><div id="caption"></div><div id="strip" role="group" aria-label="Step in the beat"><!-- 15 .tick buttons --></div></div>
<details id="about" open><summary>What this is</summary><section id="lede">…A2…</section><p id="legend">…A4…</p></details>
<section id="dock"><!-- A6 controls --><p id="reader-note"></p></section>
<details id="readout" open><summary>What the kernel reads</summary><dl id="hud"><!-- A7 rows, each <dt> label <dd id="h-…"> --></dl></details>
<section id="forced"><h2>Forced by the geometry</h2>…</section>
<section id="water"><h2>Run on this page</h2><table id="water-rows">…C1…</table>…</section>
<section id="owed"><h2>Owed</h2>…</section>
<footer id="source">…</footer>
<div id="err" hidden></div>
<a id="sci" href="../ladder/scientists.html">For scientists</a>
```

CSS: keep the old page's variables (`--bg:#0b1319; --panel:rgba(11,20,28,0.84); --border:rgba(130,195,240,0.24); --ink:#e8f3fa; --muted:#8fb0c7; --accent:#4ec3f7`).
The page is a scrolling document. `#stage` is `height: 100svh` on wide screens with `#about`,
`#dock` and `#readout` as panels over it (`max-width: 360px` left, dock bottom centre
`width: min(980px, calc(100vw - 20px))`); the three lower sections follow in normal flow,
`max-width: 760px`. Under 720 px wide: `#stage` is `height: 62svh`, the panels follow it in flow at
full width, `#about` and `#readout` start closed, controls are a two-column grid
(`.ctrl { flex: 1 1 150px }`), buttons at least 44 px tall, and each row of `#water-rows` stacks as a
card (`td { display: block }`). `touch-action: none` on the canvas only. Viewport meta
`width=device-width, initial-scale=1` (zoom stays allowed). `prefers-reduced-motion: reduce` starts
paused.

### B10. Fallbacks

| missing | detection | what the page does |
|---|---|---|
| WebAssembly SIMD | `WebAssembly.validate(SIMD_PROBE)` is false (the probe validated `true` under Node in this session), or `loadKernel` rejects with a `CompileError` | second refusal of A8; no kernel run; the lede, the water table, the owed block and the legend stay; controls disabled |
| WebGL2 | `getContext('webgl2')` is null | WebGL1: `createDrawer` works with `ANGLE_instanced_arrays` (`docs/holon-draw/draw.js:1333`; the drawer reports `instancing`) |
| WebGL1 instancing, or any WebGL | `getContext` null, or `createDrawer` throws (`draw.js:1335`: "this context has no instancing") | third refusal of A8; the kernel still steps and reads; the HUD and the phase strip work; `#stage` shrinks to the strip |
| digest mismatch | B2 step 1 | first refusal; nothing instantiated |
| a refused mark | `k.refusal()` not null | fourth refusal with the record index and the reason; the loop stops |
| a missing export | B2 step 4 | fifth refusal naming the export; the gate is RED on the same condition, so this never ships |

### B11. Frame budget

The budget is stated by the host and never taken from a measured frame time: the reader's budget is
the count of balls, the play rate is hops a second.

- Kernel, measured (E3, shared container, one thread): L = 18: 0.211 ms a hop, so a frame of 5 hops
  is 1.055 ms and the fastest rate (60 hops a second) costs 12.66 ms a second; one family marks pass is
  0.157 ms; the field digest 0.184 ms. L = 24: 0.505 ms a hop.
- Side 54 is 27 times the sites of side 18: 5.70 ms a hop by that count (arithmetic, not a run), and one
  field buffer is 15,116,544 bytes (230.66 pages).
- Drawing, counted from `draw.js` (`sphereMesh(28, 14)` and the coarse `sphereMesh(10, 6)`): at 3
  sites 216 balls and 216 bubbles on the full mesh; at every site 5,832 balls on the coarse mesh by
  the flag. No phone GPU time was measured in this session; E11 ran on SwiftShader.
- Upload: 52 bytes a mark a read: 23,088 bytes for the default view (E11), 303,888 bytes for 5,844
  marks.

---

## C. The water rows

### C1. The table on the page (`#water-rows`), verbatim sources

Columns: `What` · `Water, measured` · `This box, read by the kernel` · `How far apart`.

| What | Water, measured | This box, read by the kernel | How far apart |
|---|---|---|---|
| A sideways push | Dies away. Kinematic viscosity `1.00e-2` cm²/s at `293` K: viscosity `1.00` mPa·s over density `0.998` g/cm³ (Kestin, Sokolov and Wakeham 1978). | Swings and comes back whole. Push lost after a full swing: `{h-lost}`. | Water turns the push to heat. This walk hands all of it back. |
| Spreading | Self-diffusion `2.3e-5` cm²/s at `293` K (Krynicki, Green and Sawyer 1978; Mills 1973). Viscosity over diffusion is about `430`. | The run goes backward to its start: worst difference `{h-backward}`. | Water forgets where it began. This walk returns. |
| Sound | `1,497` m/s. | Every pattern here moves at light's speed, one cell a frame. | Light is `200,262` times faster than sound in water. |
| Size | Bond `0.957` Å, angle `104.5` degrees. Neighbours sit `3.1 Å` apart. | The box is `9` cells = `1.61e-34` m. | One bond is `5.3 × 10^24` cells: `52` threefold zooms above the cell. |

Under the table, the regime line for the middle column:
`Regime of every kernel read: one walker's field, 18 sites a side, edges wrapped, travel only.`

Sources (each is a `data-src` with its `data-find`):

| number on the page | `data-src` | `data-find` |
|---|---|---|
| `1.00e-2`, `1.00`, `0.998`, `2.3e-5`, `430`, `293` | `conformance/mesh/FLUID0_PREREG.md` (lines 102 to 106: "Water's kill band, from experiment … `Sc_water ≈ 430` at 293 K — `ν = 1.00e-2 cm²/s` (`η = 1.00` mPa·s, Kestin, Sokolov and Wakeham 1978, over `ρ = 0.998` g/cm³) and `D = 2.3e-5 cm²/s` (Krynicki, Green and Sawyer 1978; Mills 1973 …") | `ν = 1.00e-2 cm²/s`, `η = 1.00`, ``0.998` g/cm³`` (the line breaks after `ρ =`), `D = 2.3e-5 cm²/s`, `Sc_water ≈ 430`, `293 K` |
| `1,497` | `conformance/water_observatory/RESPONSE1_PREREG.md` (line 79: "against water's `1,497`") | `1,497` |
| `0.957`, `104.5` | `engine/crates/holon-chem/tests/water.rs` (lines 521 to 522: "nature's water is 104.5 degrees and" / "0.957 angstrom = 1.8085 bohr"; labelled context there, never scored against) | `nature's water is 104.5 degrees` and `0.957 angstrom` (two finds: the sentence breaks across two comment lines) |
| `3.1 Å` | `standard/registry/ladder.water.json` (line 5) | `3.1 Å a molecule` |
| `1.794161e-35`, `5.984677e-44` (behind the calcs) | `conformance/omega/FRAME_SUMMARY.txt` lines 27, 28 | `cell_own = 1.794161e-35 m`, `frame_own = 5.984677e-44 s` |
| `4.4 × 10⁻⁴`, `0.27 Å⁻¹`, `[3.9, 5.0]`, `432` | `conformance/water_observatory/RESPONSE1_RESULTS.md` (lines 17, 68, 107) | as in A9 |

Every `data-find` above sits on one line of its file; the gate collapses nothing. All of them, and the
four campaign entries `- **148.`, `- **27.`, `- **131.`, `- **44.` in `CAMPAIGNS.md` (lines 1304, 1678, 567,
975), were found by `verify_src.mjs` in this session.

Calcs (each a `data-calc`, recomputed by the gate; values printed by `units.mjs` and `verify_src.mjs` in
this session):

| name | formula | printed | shown |
|---|---|---|---|
| `box_m` | `(L/2) × 1.794161e-35` | 1.6147e-34 | `1.61e-34` |
| `bond_cells` | `0.957e-10 / 1.794161e-35` | 5.3340e+24 | `5.3 × 10^24` |
| `bond_zooms` | `round(log_3(bond_cells))` | log_3 = 51.826 | `52` |
| `light_over_sound` | `round((1.794161e-35 / 5.984677e-44) / 1497)` | c = 2.997925e8 m/s; one cell in 200262 frames | `200,262` |

### C2. Which kernel reads stand beside water's numbers, and how far apart they are

Beside viscosity: the kicked shear mode. On the page's default view (uniform fill heading +y, pulse
about x of strength 0.4 with one wave along y) the mode `J_z(q)` reads -0.368842046094 at the push,
follows `-J_1(0.8 cos(2 pi d / 18))` at every hop to 1.82e-14, and is back at its first value after
9 frames, the time light takes to cross the 9-cell box (E8). The loss over a swing is rounding. A
coarse reader does not change that: at 3 sites the kept share reads 0.993719 at hops 0, 15, 30 and 45
(E10). Water's push dies; this one never does. The two are not a small factor apart: one has a
viscosity and the other has none. That is the first half of the BRIEF's N1 ("The walk has no
viscosity"), shown live; its second half ("A reader has one") is the run owed.

Beside diffusion: the reverse. 37 hops out and 37 back return every component to 1.73e-17 (E4); with
a pulse in the middle and undone, 2.08e-17 (E6). Water's self-diffusion is a one-way spread.

Beside sound: every pattern in this box moves at one cell a frame; light is 200,262 times faster
than water's sound (calc).

Beside size: the box is 9 cells, 1.61e-34 m; one bond is 5.3 × 10^24 cells, 52 threefold zooms up
(calc). The picture and the molecule are 52 tiers apart, and the page says so in its lede.

### C3. Reader similarity (BRIEF N3): the verdict, and what is shown

N3 asks for a kernel run with a hydrodynamic regime, a lattice viscosity and a lattice sound speed;
then a reader's cell and tick are fixed by two ratios. The explorers' runs give no such regime, so
the page shows no similarity reader and no viscosity from the kernel:

- `kinetic` (two-body contact, named closure): the Navier–Stokes window is empty at every density
  (window ratio 1.94); no tier reads both numbers (the tier that reads water's kinematic viscosity
  reads a sound-like speed 52,004 times water's); the Schmidt-like ratio is 0.66 to 1.06 against
  water's 435 to 500.
- `shear-exact` (exact N = 2 to 4 walkers): the one-walker echo loss is the same at k = 0 and at
  k = 2 pi / L (ratio 0.9998 to 1.0028), so `Gamma / k^2` is not a viscosity; a unitary link kick on
  the uniform mixture has zero response.
- `collective-kubo`: "A Kubo shear viscosity is not readable from it"; the free transverse velocity
  correlator is `(N/2) cos(6 q t)`, "a propagating one-body mode, not a diffusive shear mode" (the
  same swing E8 measures).
- `tier-reader`: the reduce on the one-body field gives no decay; a plane wave's retained fraction
  is the same before and after every beat (60 rows).

What is shown in N3's place: the live swing with no loss, the unit arithmetic of C1, and the owed
line naming campaign 148 and campaign 27. When the staked campaign's record is committed, its row
enters the table as a `data-src` row with the RESULTS path, whichever branch fired; the gate accepts
no row without the file. If a later run does have a hydrodynamic regime, the similarity reader
becomes two HUD rows (`Reader's cell`, `Reader's tick`) from that record's two ratios; nothing else
in the design changes.

The concern, once: with these rows the page named "water cube" holds no water and no viscosity of
its own; the title is the research lead's.

### C4. Forecast for the owed rows (explorer numbers, scratch; not on the page)

| owed row | campaign | what the explorers' runs lead the stake to expect | report |
|---|---|---|---|
| rent of a sideways push with partners | 148 (d), (e); bridges C10–C12 | one-walker echo loss 0.055 to 0.057 half-cell^3 a beat at one beat for L = 8 to 20 (0.0547 ± 0.0010 at L = 20), pair-additive within 1.5 %, the same at k = 0 and k = 2 pi / L; a volume per time, not an area per time | `shear-exact` |
| the same from two-body contact | 148, 27 | pair out-scattering constant 0.05538 ± 0.00017 cells^3 a beat at one beat (L = 12 to 24), stationary 0.02144; `gamma_P / gamma_eta = 0.876`; the hydrodynamic window empty | `kinetic` |
| long-wave limit `eta(k -> 0)` | 27 | no Kubo viscosity readable from the collective family; host-side time-resolved loss 0.11 to 0.16 site^3 a beat at beat 1 | `collective-kubo` |
| the molecule as a three-walker cell | 131, 44 | no typed [2,1] sector holds together (three-coincidence weight after one beat 2.6313e-3 with contact against 2.3542e-3 free); "the cube's molecule cannot be a three-walker cell of this kernel; it is a holon declared or owed about 52 tiers up" | `triple-cell` |

`CAMPAIGNS.md` has no campaign that names Coulomb's law, the hydrogen atom or a bound state (grep in
this session: no hit), so the owed line for the molecule names 131 and 44 only (open question 3).

---

## D. What goes, what stays, the files, the gate

### D1. What the old page loaded that the new one drops

| old load | what it was | after |
|---|---|---|
| `../workbench/holon_render.wasm` (fetched at old line 182) | the Rust `KmWorld` (`holon_km_*`), the mW water probes (`holon_mw_*`), `holon_draw_pack_*`; 72 uses in the old page | not loaded by the cube. The file stays: `docs/workbench/app.js:1611`, `docs/workbench/smoke.mjs:201`, `docs/unified/app.js:251` and `docs/atoms/app.js:643` fetch it, with one page more that the record does not name (the wall gate), and `pages.yml` rebuilds it |
| `../holon-draw/fluid3d.js` (`createFluid3D`) | the 64³ WebGL2 fluid, f32, RGBA16F | not loaded. No other page imports it: `fluid3d` and `createFluid3D` occur only in `docs/holon-draw/fluid3d.js`, `docs/water-cube/index.html`, `engine/crates/holon-draw/WGSL_MIGRATION.md`, `engine/kernel/SPEC_WGSL.md` and `archive/2026-12-15e/GANTT6.md`. Deleted with the old page |
| `../holon-draw/draw.js` (`createDrawer`) | the drawer | kept, with `PARAMS_NEUTRAL` |
| — | | new: `../holon-draw/kernel.js` (`loadKernel`) and `./kernel_reader_simd.wasm` |

Old controls and globals that go: `sl-temp`, `sl-press`, `sl-speed`, `sl-grav`, `sl-tx`, `sl-ty`,
`sl-zoom`, `b-freeze`, `b-seed`, `b-thaw`, `b-liquid`, `b-boil`, `b-triple`, `b-ice6`, `b-ice7`,
`b-sc`, `b-mode`, `b-slosh`, `b-zerog`, `b-droptest`, `b-pause`, `sel-sub`, `sel-n`, `b-reset` (the id
is reused); `window.__holonFluid3D`, `__runFrameDropTest`, `__holonWasm`. The Rust `holon_km_*` and
`holon_mw_*` exports stay: the workbench uses them (65 uses in `docs/workbench/app.js`, 31 in
`docs/workbench/smoke.mjs`, the button `btn-km-slosh` at `docs/workbench/index.html:381`).

### D2. Files added

- `docs/water-cube/cube.mjs`
- `docs/water-cube/smoke.mjs`
- `docs/water-cube/kernel_reader_simd.wasm` (byte copy of `engine/kernel/kernel_reader_simd.wasm`)

### D3. Files changed

- `docs/water-cube/index.html`: rewritten whole (A, B).
- `docs/index.html` lines 28 to 31, the featured entry, to:

```html
<li class="featured">
  <a href="water-cube/">The water cube, on the kernel</a><span class="badge">LIVE · KERNEL</span>
  <p class="note">A box of the walk, 9 cells wide, stepped by the hand-written kernel and drawn only from the kernel's own marks. Choose the reader's acuity and budget, step through the fifteen steps of a beat, push the box sideways and run it backward. Water's measured numbers stand beside the kernel's reads, and what the walk owes for water is named as a run.</p>
</li>
```

- `docs/sitemap.xml`: add `<url><loc>https://cirisai.github.io/CIRISHolon/water-cube/</loc><lastmod>DATE-OF-THE-COMMIT</lastmod></url>`.
- `.github/workflows/pages.yml`: under `paths:` add `- 'engine/kernel/kernel_reader_simd.wasm'`; after
  the ladder smoke step add a step `node docs/water-cube/smoke.mjs`.
- `engine/ci-gates.sh`: the block of D6.
- `engine/crates/holon-draw/WGSL_MIGRATION.md` lines 19 and 35: the two `fluid3d.js` entries go (the
  file is deleted).

### D4. Files deleted

- `docs/holon-draw/fluid3d.js`

### D5. Mentions left as they are, and text that is the research lead's

Unchanged (records, or code that stays): `engine/crates/holon-matter/src/md.rs:87`,
`engine/crates/holon-matter/tests/frozen_mw.rs:11`, `engine/crates/holon-render/src/km_world.rs:3243`,
`docs/workbench/index.html:381`, `Audit/prereg_audit.py:184`, `conformance/gravity/MISFITS.md`,
`conformance/water_observatory/WORKBENCH_FSD.md:366`, `study/read/*`, `archive/*`.

The research lead's (proposals only; root documents are archived whole and written fresh, and
`holonc` runs after any edit):

- `README.md:283–288`, proposed: "- **The water cube** (`docs/water-cube/`): a box of the walk, 9
  cells wide, stepped in the browser by the hand-written kernel `kernel_reader_simd.wasm` and drawn
  only from the kernel's own marks through `holon-draw`. The reader chooses an acuity and a budget;
  the kernel steps every site at every choice. Water's measured numbers stand beside the kernel's
  reads. Water's viscosity and the water molecule are derivations owed (campaigns 148, 27, 131, 44)."
  `README.md:44` and `:246–247` name the cube among the pages and need no change.
- `STANCE.md:144` ("| the water cube: 64³ GPU fluid, drawn by `holon-draw` | 262,144 voxels |
  `docs/water-cube/` |"): the row goes with `fluid3d.js`. Rows `:145` to `:149` describe Rust code
  that stays.
- `engine/kernel/SPEC_WGSL.md:72` ("`fluid3d.js` runs a WebGL2 fluid in f32 (RGBA16F storage).") is a
  kernel SPEC and names the deleted file.
- `CAMPAIGNS.md`, when the campaign's state changes.

### D6. The smoke gate: `docs/water-cube/smoke.mjs`

Node only. It imports `./cube.mjs` and `../holon-draw/kernel.js` by file URL (E1 did the same with
`kernel.js`), reads the page as text, and prints one line a check, `W-nn: GREEN <number>` or
`W-nn: RED <number>`, then `W-nn plant: CONVICTED` or `ESCAPED`. Exit 0 only when every check is GREEN
and every plant is convicted. No pinned decimals from scratch runs: each read is compared with a
second-author reference inside the gate, to a derived bar. `u = 2^-53`.

| id | check | bar | plant (must turn it RED) |
|---|---|---|---|
| W-01 | sha256 and size of `docs/water-cube/kernel_reader_simd.wasm` equal `KERNEL` and equal `engine/kernel/kernel_reader_simd.wasm` | equality | one byte of the bytes flipped in memory: `boot` must throw the digest refusal |
| W-02 | the module has 0 imports and exports a memory; every name in `ABI` is an exported function with the listed parameter count; `boot` names a missing export | equality | one name dropped from a copy of the export list |
| W-03 | every id passed to `getElementById` in `index.html` occurs as `id="…"`; the page imports only `./cube.mjs`, `../holon-draw/draw.js`, `../holon-draw/kernel.js`; none of `holon_render.wasm`, `fluid3d`, `holon_km_`, `holon_mw_`, `rs_put52`, `rs_marks_begin`, `rs_marks_end` occurs in `index.html` or `cube.mjs`; `index.html` holds no `toFixed`, `toPrecision`, `toExponential` | text | the page text with `rs_put52(` appended |
| W-04 | for each scene × tier choice (-1, 0, 1, 2) × budget (8, 216, 2048): `refusal() === null`; kinds are 7 then twelve 2 then 7; bubbles only at tier >= 1, each with variant `0x30` and A = 20; balls A = 255; ball radius non-increasing; every radius `<= 0.48 × 3^j / L` to one f32 ulp; every centre inside the box; count `<= rd_marks_max()` | as stated | kind byte 0 written into record 0 in memory |
| W-05 | six one-site states heading ±x, ±y, ±z: bytes 40..43 of the first mark equal `legendRGB` of the heading and 255; neither file holds `38bdf8`, `f59e0b`, `34d399`, `f8bd38`, `0b9ef5`, `99d334`, nor reads `+ 44` of a record | equality | the comparison made in B, G, R order |
| W-06 | packet scene, L = 18: 15 `rd_hop(1)` leave the same field bytes as `fd_beat(1)` on a second instance (0 differing bytes in E3) | equality | 14 hops |
| W-07 | free walk, L = 6, random state (LCG `seed = seed × 1664525 + 1013904223`, seed 7, value `seed / 2^32 - 0.5`), 15 hops: the kernel equals the plain hop below, bit for bit (0.00e+0 in E5) | equality | the reference with hop 2 moving 1 site |
| W-08 | stripes, 45 hops out and 45 back: worst component difference from the start (1.73e-17 after 37 hops in E4) | `4 n u` = 2.00e-14 with n = 45: each hop rounds twice a component, the walk keeps the 2-norm of an error, and the state has norm 1 | return one hop short |
| W-09 | field bytes after the same 30 hops are identical with reads at budgets 0, 1, 27, 65, 512, 1024, 2048 and tier choices -1, 0, 1, 2 interleaved, against a run with no read | equality | one extra hop in one run |
| W-10 | stripes, s = 0.4, the three cyclic axis choices: `rd_mode(c, b, 1)` at every hop 0..45 equals `-J_1(0.8 cos(2 pi d / 18))`, d = sites moved along b by `HOPS`; equals its hop-0 value at hop 45; the other two components are 0; the three choices agree at hops 15, 30, 45 and differ at hop 1 (worst 1.82e-14 in E8) | `12 L^3 u` = 7.77e-12 at L = 18: a sum of `12 L^3` terms of total size at most 1. The aliasing term `J_17(0.8)` is below it | the closed form with a period of 10 frames |
| W-11 | `rd_kept_share()` at tier 1 and 2 equals the plain reduce below at hops 0, 5, 15, 30, 45 for the three scenes; stripes at tier 1 equal at hops 0, 15, 30, 45; one-site at hop 0 equals 1/27; always `<= 1` | `12 L^3 u` | the reference with factor `1/27` in place of `0.19245008972987526` |
| W-12 | the allocator: stripes at budget 2048 gives tier 1; one-site at budget 216 gives tier 0 at hop 0 and tier 1 at hop 15; packet at budget 8 gives tier 2; `rd_drawn_share()` equals the reference sum of the heaviest blocks | tier equality; share to `12 L^3 u` | budget 5832 claimed to give tier 1 |
| W-13 | every `data-src` file exists and holds its `data-find`; every `data-calc` equals the gate's recomputation to the digits shown; every `campaign N` in the page has an entry `- **N.` in `CAMPAIGNS.md`; every digit-bearing token in the static text of `#lede`, `#legend`, `#forced`, `#water`, `#owed` and `#source` sits in an element with `data-src`, `data-calc` or `data-live`, or is a campaign number. Control labels are the host's stated choices and are outside this check | text | a row citing `1.002e-3` at `conformance/mesh/FLUID0_PREREG.md` |
| W-14 | the page's text holds none of `may`, `might`, `could`, `perhaps`, `possibly`, `suggests`, `appears`, `toy`, `not yet`, `still to be`, `indicative`, `conditional`, `input`, `setting`, `counterterm`, `put in`, `fitted` as words; no sentence of the lede, captions, legend or reader notes is over 15 words; `lang="en"`; a viewport meta; no scratch path | text | the lede with `might` added |

The plain hop (second author; this text gave bit equality in E5):

```js
const hopRef = (src, axis, w, L) => {                       // one conditional shift of the free walk
  const V = L ** 3, dst = new Float64Array(src.length), str = [1, L, L * L][axis];
  for (let i = 0; i < V; i++) {
    const co = Math.floor(i / str) % L, from = i + ((co - w + L) % L - co) * str, to = i + ((co + w) % L - co) * str;
    for (let c = 0; c < 3; c++) {
      const U = (s) => [src[12 * s + 2 * c], src[12 * s + 2 * c + 1], src[12 * s + 6 + 2 * c], src[12 * s + 6 + 2 * c + 1]];
      const a = U(from), b = U(to); let pu, pd, mu, md;     // plus part gathered from r - w, minus part from r + w
      if (axis === 2) { pu = [a[0], a[1]]; pd = [0, 0]; mu = [0, 0]; md = [b[2], b[3]]; }
      else if (axis === 0) { const h = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2]; pu = h; pd = h; const g = [(b[0] - b[2]) / 2, (b[1] - b[3]) / 2]; mu = g; md = [-g[0], -g[1]]; }
      else { const h = [(a[0] + a[3]) / 2, (a[1] - a[2]) / 2]; pu = h; pd = [-h[1], h[0]]; const g = [(b[0] - b[3]) / 2, (b[1] + b[2]) / 2]; mu = g; md = [g[1], -g[0]]; }
      dst[12 * i + 2 * c] = pu[0] + mu[0]; dst[12 * i + 2 * c + 1] = pu[1] + mu[1];
      dst[12 * i + 6 + 2 * c] = pd[0] + md[0]; dst[12 * i + 6 + 2 * c + 1] = pd[1] + md[1];
    }
  }
  return dst;
};
```

The plain reduce (one level; stack it for tier 2), the plain mode and the Bessel series:

```js
const reduceRef = (f, W, M) => { const N = M / 3, g = new Float64Array(12 * N ** 3), w = new Float64Array(N ** 3);
  for (let Z = 0; Z < N; Z++) for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) { const o = X + N * (Y + N * Z);
    for (let dz = 0; dz < 3; dz++) for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) { const i = (3 * X + dx) + M * ((3 * Y + dy) + M * (3 * Z + dz));
      for (let c = 0; c < 12; c++) g[12 * o + c] += f[12 * i + c]; w[o] += W[i]; }
    for (let c = 0; c < 12; c++) g[12 * o + c] *= 0.19245008972987526; }
  return { f: g, W: w, M: N }; };                           // W at level 0 is the site's own norm
// S_x = 2 Re(u* d), S_y = 2 Im(u* d), S_z = |u|^2 - |d|^2, summed over the three copies; J_c = sum_x S_c cos(2 pi x_b / L)
const J1 = (x) => { let s = 0, t = x / 2; for (let k = 0; k < 40; k++) { s += t; t *= -(x * x / 4) / ((k + 1) * (k + 2)); } return s; };
```

### D7. The one block for `engine/ci-gates.sh` (run from `engine/`, helpers `ok` and `no`)

```sh
# The water cube: the page runs the pinned reader kernel and draws only its marks.
if command -v node >/dev/null 2>&1; then
  node ../docs/water-cube/smoke.mjs >/dev/null 2>&1 \
    && ok "water cube: pinned kernel, kernel marks only, fifteen hops are one beat, the run reverses, every number on the page resolves, every plant convicted" \
    || { node ../docs/water-cube/smoke.mjs 2>&1 | sed 's/^/    /'; \
         no "water cube: pinned kernel, kernel marks only, fifteen hops are one beat, the run reverses, every number on the page resolves, every plant convicted"; }
else
  no "water cube gate needs node, which is not on PATH (NOT skipped)"
fi
```

### D8. Build tasks, in order

1. The reader tier's bytes exist at `engine/kernel/kernel_reader_simd.wasm` with the exports of B3
   (the tier's own SPEC, gates and plants are its architect's).
2. Copy the bytes to `docs/water-cube/`; write `KERNEL` in `cube.mjs`.
3. Write `cube.mjs` (B2 to B5, B8).
4. Write `smoke.mjs` (D6); every check GREEN, every plant convicted.
5. Rewrite `index.html` (A, B6, B7, B9, B10).
6. Shoot the page in headless Chromium at 900 x 700 and 390 x 844 with the launch flags of
   `/tmp/claude-0/s/139123152730/scratchpad/shot.mjs`; look at the picture.
7. Delete `docs/holon-draw/fluid3d.js`; edit `WGSL_MIGRATION.md`.
8. Edit `docs/index.html`, `docs/sitemap.xml`, `.github/workflows/pages.yml`, `engine/ci-gates.sh`.
9. Put the page text (A), the landing entry and the root-document proposals (D5) in front of the
   research lead; act on the word given.
10. After any root-document edit run `python3 ../standard/tools/holonc.py --check --vectors` from
    `engine/`.

---

## E. Open questions for the lead

1. The measured-water set. The design uses the record's own kill band at 293 K
   (`conformance/mesh/FLUID0_PREREG.md:102–106`) and `1,497` m/s. The BRIEF's set (η 1.002e-3 Pa s,
   ν 1.003e-6 m²/s, D 2.0e-9 m²/s, 1,482 m/s, 998 kg/m³, dipole 1.8546 D) has four values in no
   repository file as water's (`1,482`, `1.003e-6`, `998 kg`, `1.8546`); a row for any of them needs
   a record line first.
2. The title, and whether the directory keeps the name `water-cube`.
3. The campaign for the molecule's bound state (Coulomb's law and the atom): none is in
   `CAMPAIGNS.md`; the page names 131 and 44.
4. The reader tier's export names and semantics (B3) against the tier architect's contract; a mark
   buffer above 2,048 records for the `5,832 balls` budget; side 54.
5. A second panel that replays the campaign's run from its pinned kernel, once its record is
   committed.
6. `fluid3d.js`: deleted, or archived; and the mention at `engine/kernel/SPEC_WGSL.md:72`.
7. The README and STANCE text of D5.
8. The read (`theta = pi/24`, six pulses a beat) as a toggle on the page: off in this design.

## F. Risks

1. The tier's ABI is a proposal here; a change of semantics (mark order, what the budget counts)
   touches `batches()`, W-04 and W-12, not only the `ABI` table.
2. Under the family's 2,048-record buffer the acuity `every site` at side 18 draws 0.35 to 0.93 of
   the weight (E10); the HUD says so, and the `5,832 balls` option stays disabled.
3. No phone GPU time was measured; the coarse flag and the budget are the two levers.
4. The page pre-empts no staked read: it carries no many-walker run until the campaign's record is
   committed.
5. Deleting `fluid3d.js` removes the site's only GPU fluid; temperature, pressure, phases and the
   mW molecules leave the cube page and remain only where the workbench shows them.
6. The closed form of W-10 has an aliasing term below side 12 (8.28e-5 at side 6); the gate runs it
   at side 18.
7. README, STANCE and the declarations that quote them move together; `holonc` after the edit.
