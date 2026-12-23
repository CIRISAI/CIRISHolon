# B. The build and the file layout

## B.1 The files of the tier

Every path is relative to the repository root. "Builder" is the agent that writes the tier in the worktree after the lead's word; "second author" is a fresh agent that is given part A and Appendix R of this document and nothing else of it (not this part, not the fragments, not the prototype's hosts).

| # | path | what it is | written by | committed |
|---|---|---|---|---|
| 1 | `engine/kernel/SPEC_READER.md` | the contract: part A and Appendix R of this document, as one file | builder, from this document | alone, first |
| 2 | `engine/kernel/reader_ref.mjs` | the reference: every `rd_` export on plain `Float64Array`s, in the contract's operation order, with the contract's `cis`; exports of B.5 | second author | second, before any fragment |
| 3 | `engine/kernel/src_reader_simd/60_reader_simd.wat` | the walk a hop at a time, the stack, the view, the price, the mode read, the kick, the read (prototype: 1,026 lines) | builder | third, with 4 to 6 |
| 4 | `engine/kernel/src_reader_simd/70_reader_marks_simd.wat` | the marks of one tier, heaviest first (prototype: 345 lines) | builder | with 3 |
| 5 | `engine/kernel/build_reader_simd.sh` | the build (B.2; prototype: 154 lines) | builder | with 3 |
| 6 | `engine/kernel/kernel_reader_simd.wasm` | the committed binary | the build | with 3 |
| 7 | `engine/kernel/gate_reader_simd.mjs` | the gate host: G-RD0 to G-RD13 (B.4) | builder | fourth, with 8 |
| 8 | `engine/kernel/plants_reader_simd.mjs` | the plants host: the 22 replacements of A.9, each built into a scratch copy and gated (B.4) | builder | with 7 |
| 9 | `engine/kernel/pins_reader_simd.json` | the pinned numbers (B.3) | the gate host, `--write-pins`, after ALL GREEN and every plant caught | fifth, with 10 and 11 |
| 10 | `engine/kernel/pins_reader_simd.sha256` | the digest file (B.3) | builder | with 9 |
| 11 | `engine/kernel/READER_RESULTS.md` | the record: the build line, every gate line, every plant line, the machine, `wasm-tools --version`, Node's version (B.6) | builder | with 9 |
| 12 | `engine/crates/holon-kernel-ref/src/reader.rs` | the Rust referee | owed; not built in this campaign | after the tier ships |

The family's files are read where they are and are not copied or edited: `engine/kernel/src_relational_simd/00_memory_simd.wat` (sha256 `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4`), `20_encounter_simd.wat` (`a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0`), `50_marks_simd.wat` (`8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb`), `engine/kernel/kernel_relational_simd.wasm` (10,870 bytes, `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`) and `engine/kernel/build_relational_simd.sh` (`51f51f7e2f03b52e4f42cfb44fabb45499911aa913d366bc15876957552f39ff`). Digests printed by `sha256sum` in this session at worktree commit `0aa4577b`.

The lead's baseline says "a fork of the relational SIMD fragments". This design reads the three family fragments in place and pins them, and adds two fragments beside them. Reason: the first 48 pages then keep the family's ABI by construction, with one source and no drift; gate G-RD1 checks it on bytes. A change to a family fragment turns `pins_reader_simd.sha256` red before it turns a gate red, which is the order wanted.

## B.2 The build script

`engine/kernel/build_reader_simd.sh`, as run in this session (scratch copy `W/build_reader_simd.sh`, sha256 `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041`). It follows `build_relational_simd.sh`: the same `wasm-tools parse`, `validate --features=-relaxed-simd,-bulk-memory,-threads,-reference-types`, `print`, and the same greps on the printed module.

What it does, in order:

1. Takes the fragment directories and the output path from its three arguments, or the defaults beside itself. The joined text and the printed module go to `READER_BUILD_DIR` (default `engine/kernel/build/`, which git ignores).
2. Joins, inside one `(module ... )`, in this order: `00_memory_simd.wat`, `20_encounter_simd.wat`, `50_marks_simd.wat`, `60_reader_simd.wat`, `70_reader_marks_simd.wat`. Export order follows: the family's 42, then fragment 60's 16, then `rd_marks`.
3. The family's memory line `(memory (export "memory") 48 48)` must occur exactly once in the five fragments; it is replaced by `(memory (export "memory") 549 549)`. This one line is the only family text the build changes.
4. Parses, validates with the family's feature list, prints.
5. Refuses unless: 0 imports; the memory is 549 fixed pages; `f64x2.mul` and `f32x4.demote_f64x2_zero` are present; none of `memory.copy`, `memory.fill`, `memory.init`, `data.drop`, `relaxed_`, `atomic.` is present; 17 exports begin `rd_`; 59 exports in all.
6. Prints ten `key=value` lines and the `wasm-tools` version. The prototype's print:

```
kernel=reader_simd
size_bytes=18362
imports=0
exports=59
pages=549
max_side=54
max_tiers=4
mark_stride=52
max_marks=2048
sha256=7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9
wasm-tools 1.264.0 (9929c14cf 2026-12-02)
```

The script, whole:

```bash
{{BUILD_SCRIPT}}
```

Run from `engine/kernel/`: `nice -n 19 ./build_reader_simd.sh`. It writes `kernel_reader_simd.wasm` beside itself and two text files under `build/`. It starts no thread of its own.

## B.3 Pins

`engine/kernel/pins_reader_simd.sha256`, the family's form (`sha256sum -c` reads it; two spaces), with the values of the build that ships:

```
<sha256>  kernel_reader_simd.wasm
<sha256>  pins_reader_simd.json
<sha256>  reader_ref.mjs
<sha256>  src_reader_simd/60_reader_simd.wat
<sha256>  src_reader_simd/70_reader_marks_simd.wat
15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4  src_relational_simd/00_memory_simd.wat
a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0  src_relational_simd/20_encounter_simd.wat
8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb  src_relational_simd/50_marks_simd.wat
9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd  kernel_relational_simd.wasm
```

The prototype's values for the first, fourth and fifth lines are `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`, `b1d3aaaa3197ed3ca5f6858566f8bb4891bcf69f8d0ed0b8f1a7034f810bdb79` and `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1`. They are the prototype's, not the tier's: the builder's fragments carry their own head comments and their digests differ.

`engine/kernel/pins_reader_simd.json`, written by `node gate_reader_simd.mjs --write-pins` and by nothing else. One object:

| key | value |
|---|---|
| `tier` | `"reader_simd"` |
| `spec` | the sha256 of `SPEC_READER.md` at the freeze |
| `wasm` | `{ "bytes": n, "sha256": "..." }` |
| `exports` | the 59 names in order |
| `G-RD2` | for each of the 36 cases: an FNV-1a 64 hash (hex) of the tier-0 field after the fifteenth hop |
| `G-RD3` | for each of the four stacks: a hash of every compared region after every step of the script, in the script's order |
| `G-RD5` | the five `d / r^3` values at `r = 0.0125`, as the 17-digit decimal of each f64 |
| `G-RD8` | for each of the eleven marks calls: the count, `lit`, and a hash of the records |
| `G-RD10` | the clock words after hop 150 and after the hop before zero |
| `G-RD11` | the two lists of codes |
| `G-RD13` | a hash of the field after the read; the record and the three spreads as 17-digit decimals |

The hash is FNV-1a 64 over the bytes (offset basis `0xcbf29ce484222325`, prime `0x100000001b3`), as the prototype's host computes it. A pin is a replay check: it says the bytes of a later run are the bytes of the run that was gated. It proves nothing about the read.

## B.4 The gate host and the plants host

`engine/kernel/gate_reader_simd.mjs`. Node, no dependency, one thread. Usage:

```
node gate_reader_simd.mjs [kernel.wasm] [--only=G-RD2,G-RD8] [--no-cost] [--write-pins]
```

- Default kernel: `kernel_reader_simd.wasm` beside the host. It instantiates with no imports and refuses a module that asks for one.
- It imports `./reader_ref.mjs` (the reference) and loads `kernel_relational_simd.wasm` beside itself for G-RD1 and G-RD2.
- G-RD0's census part (59 names in order, the three build numbers) is read from the module itself with `WebAssembly.Module.exports` and from `pins_reader_simd.json`; the build's own refusals are the script's.
- One line a gate: `G-RDn <what was compared>: GREEN|RED <numbers>`. A gate that throws prints RED with the message. Last line `ALL GREEN` or `RED: <ids>`. Exit code 0 only on ALL GREEN.
- With pins present, every pinned value is compared and a difference is that gate RED. `--write-pins` writes the file and is refused unless every gate is GREEN and `--only` and `--no-cost` are absent.
- `--no-cost` leaves out G-RD12 (the CI form; the family's speed gates are left out of CI the same way, `--no-speed`).
- The random state and the plane wave are the two generators stated at the end of A.8, written in the host.

`engine/kernel/plants_reader_simd.mjs`. Usage: `node plants_reader_simd.mjs [--only=P-RD3]`. For the control and for each plant: copy the two reader fragments to a fresh directory under `build/plants_reader/`, apply the one replacement (the text must occur exactly once after white space is collapsed; else the plant is refused as stale), run `build_reader_simd.sh` with that directory and an output under `build/plants_reader/`, then run `gate_reader_simd.mjs <that wasm> --only=<the plant's gate>` (for P-RD12 without `--no-cost`). The control must print ALL GREEN. A plant is CAUGHT when the build stops (P-RD0) or its gate is RED. One line a plant; last line `every plant caught` or the list that was not; exit code 0 only when the control is GREEN and every plant is caught. Deletions in the host use the `"${VAR:?}"` form in any shell it spawns, and it writes nowhere but `build/`.

The prototype's two hosts (`W/t_reader.mjs`, 360 lines; `W/plants_reader_proto.mjs`, 126 lines) are this author's, written beside the fragments, and are provenance for the numbers in part A. They are not the tier's hosts: the builder's gate host compares against the second author's reference, which the prototype's host does not have.

## B.5 The reference

`engine/kernel/reader_ref.mjs`, written by the second author from `SPEC_READER.md` (part A and Appendix R). It allocates its own arrays and never reads kernel memory. Exports the gate host uses:

```js
export function make()                      // -> a stack object S with no tiers
export function init(S, side, tiers, encmask, schedule, theta, q, mix)   // -> code; A.3.3
export function setTwist(S, px, py, pz)     // -> code; the family's fd_set_twist: TW = cis of each
export function setOrigin(S, j, ox, oy, oz) // -> code; A.4.3
export function hop(S, n)                   // -> tier 0's place; A.3.4
export function hopInv(S, n)
export function shift(S, j, axis, w, inv)   // -> code; A.3.5
export function encounter(S, j, inv)        // -> code
export function view(S)                     // -> code; A.4.2
export function sync(S)                     // -> code; A.4.4
export function defect(S, j)                // -> code; results in S.res[0..3]; A.4.5
export function mode(S, j, mx, my, mz, axis) // -> code; A.5.2
export function kick(S, j, axis, mx, my, mz, s, chi) // -> code; A.5.3
export function read(S, j, nx, ny, nz, angle) // -> code; A.5.4
export function hopcode(p)                  // A.3.6
export function marks(S, cap, j, what, scale) // -> { count, lit, records: Uint8Array(52 * count) }; A.6
export function cis(x)                      // -> [cos, sin]; A.3.1
```

`S` holds: `tiers`, `beats`, `encmask`, `schedule`, `TW` (6 f64), `ROT` (8 f64), `res` (4 f64), `table` (the phase table, 108 f64), and for each tier `{ side, hop, sub, period, ox, oy, oz, field: Float64Array(12 * side^3), view: Float64Array(24 * side^3) }`. A view record in the reference is the 24 f64 of A.2 in the same order, so a byte comparison is one loop.

The second author also re-derives the rounding counts of A.8 and writes them, with their reasoning, at the head of the file. A count that comes out larger than the contract's is reported before any pin is taken.

This session's stand-in for the reference is the author's own twin (`W/t_twin.mjs`, 116 lines, with `W/t_cis.mjs`): it follows the contract's order, uses the contract's `cis`, takes nothing from kernel memory, and gives 0 differing bytes on the four stacks of G-RD3. It was written by the fragments' author and is not the reference.

## B.6 The record and the prototype

`engine/kernel/READER_RESULTS.md` leads with the finding (the build line and "every gate GREEN, every plant caught", with the count), then: the machine and its load; `wasm-tools --version`; `node --version`; the build's print; every gate line as printed; every plant line as printed; the digests of every file of B.1; the pins' digest; what is owed (the Rust referee; the GPU tier). Misses are not written in it: a red run is fixed and the fix is in git history.

The prototype, in scratch (cleared by a reboot; the builder copies what it uses before that):

| file under `W` | lines or bytes | sha256 |
|---|---|---|
| `kernel_reader_simd.wasm` | 18,362 bytes | `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9` |
| `src_reader_simd/60_reader_simd.wat` | 1,026 lines | `b1d3aaaa3197ed3ca5f6858566f8bb4891bcf69f8d0ed0b8f1a7034f810bdb79` |
| `src_reader_simd/70_reader_marks_simd.wat` | 345 lines | `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1` |
| `build_reader_simd.sh` | 154 lines | `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041` |
| `t_reader.mjs` (the prototype's gates) | 360 lines | `bf559ca569602092334d8d0a27ae3ff9bc34347b0e0178ca4d913ef08bd7feee` |
| `plants_reader_proto.mjs` | 126 lines | `3e985bf9792d03a111db6595dd261afc835f1dea4aa34baa9d742f8574c34586` |
| `t_twin.mjs` (the twin of every computing export) | 116 lines | `93f7cb119d5fc71449e36d10d67187b41cb4c4ca04ba8d159fabb63be60f9a53` |
| `t_cis.mjs` (the twin of `cis`, `rot` and the tables) | | `2bc397e5d4e7174785d848e2144aa3ea5d99f0e01cdbf4a437c748a540d0bb11` |
| `t_append.mjs` (a host appends through `rs_put52`) | | `2f61e12d46551e8c216c23e1fc0146c1ff75b7528bcfb781a05533e4ee782843` |
| `t_free.mjs` (one walker's free curve on two kernels) | | `bbc82821de737346edea1f2c30d7544aef59dc80f589397811480e6fec70c14d` |
| `t_read.mjs` (the read against the read-walk explorer) | | `5931036ed7bf3d99b05b635d6023957b79e79acfdaa3e1a66c852640d4635d6e` |
| `build/gates_v6.txt`, `build/plants_v6.txt` (Appendix P) | | `d608d2085c67307f873d43ede0b5810f02897a0b045885dce9914fabc49ba2a9`, `25d072015388e6ef5632d95d1dc5057d5d1f8e27f9dcb4eec0cb660d712e7711` |

The hop reference the prototype's G-RD2 also compares against is the tier-reader explorer's `/tmp/claude-0/s/139123152730/scratchpad/explore/tier-reader/fdref.mjs` (175 lines, sha256 `b192783fc401c442ff18bc596702628973bf33f8b719f5c11917817c4db2beb8`), whose `shift` and `encounter` are Appendix R.

Inside the fragments (for the builder; the contract does not bind internal names):

| fragment | internal functions | family functions it calls (count of call sites) |
|---|---|---|
| `60` | `$rd_tier(j) -> i32` (the tier record's address); `$rd_enter`, `$rd_leave` (keep and give back the family's six field globals `$L $L2 $V $FSIZE $SRC $DST`); `$rd_bind(t)`, `$rd_unbind(t)` (point those globals at a tier's field, and store its exchanged buffers back); `$rd_base(j, which) -> i32` (the fixed bases of A.2); `$rd_step(j)`, `$rd_unstep(j)`; `$rd_reduce(j)`; `$rd_views`; `$rd_wrap(m, l) -> i32`; `$rd_wave(l, chi)` | from `00`: `$zero16`(4) `$complex`(2) `$cis`(3) `$cmul`(7) `$conj`(1) `$times_i`(5) `$sqnorm`(13) `$dot`(2) `$angle_ok`(5) `$bounded`(6); from `20`: `$hopcode`(3) `$shift`(3) `$fd_hit`(2) `$fd_encounter`(3) `$fd_set_twist`(1) `$prepare_rotation`(2) |
| `70` | `$rd_entry(i) -> i32`, `$rd_after(a, b) -> i32`, `$rd_swap(a, b)`, `$rd_sift(i, n)`, `$rd_rise(i)` (a binary heap of `[weight f64, site i32]` entries of 16 bytes: the lightest of the kept at the root while sites are counted, then sorted in place); `$rd_copy(p) -> f64`, `$rd_six(p) -> f64` | from `00`: `$sqnorm`(2); from `50`: `$marks_begin`(1) `$put52`(1) `$marks_end`(2); from `60`: `$rd_tier`(3) |

The way the tier walks a field of its own with the family's `$shift` and `$fd_encounter`: those two read the family's globals `$L`, `$L2`, `$V`, `$FSIZE`, `$SRC`, `$DST`. `$rd_enter` keeps the six in six mutable globals of the reader (`$rd_keep_l` and its like), `$rd_bind` sets them to a tier's side, its square, its volume, `96 * volume` and its two buffers, the family function runs, `$rd_unbind` stores the exchanged `$SRC` and `$DST` back in the tier record, and `$rd_leave` gives the six back. Plant P-RD1 gives one back wrong and G-RD1 convicts it.

Each fragment's head comment follows `engine/kernel/WAT_STYLE.md` (what it is, why it exists, ladder and straight line, Lean, spec, referee, memory it owns, calls, called by, exports, certified, the contract a reviewer must not break, constants). The Lean names in it are those of "What it rests on" in part A.
