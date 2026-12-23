# S5a build plan: the architect's decisions (2026-12-21)

Worktree `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel`, branch
`worktree-water-cube-relational-kernel`, HEAD `aca0c750` when read and checked. No code written, nothing committed, no
repository file changed (`git status --short engine/` is empty). HEAD is now `74b4d690`: the two commits since
(`2d4233ff`, `74b4d690`) touch only `conformance/unify/` and `study/forward/` (`git diff --stat aca0c750 HEAD -- engine/
CLAUDE.md CAMPAIGNS.md` is empty), so every `engine/` fact below holds at `74b4d690`. Paths below are from the worktree
root unless they start with `/`.

**The contract.** `engine/kernel/SPEC_S5.md` (stake `a148983e`; Amendment 1 at `65e35171`, 2026-12-02) and
`engine/SCAFFOLD.md` §15.4 (lines 494 to 577: gate rows 514 to 523, plants 525 to 562, branches 566 to 573). Neither
changed since `65e35171` (`git diff 65e35171 HEAD` on both files is empty). Unchanged since then as well: `SPEC.md`,
`SPEC_S4.md`, `PINS4_SHAPE.md`, `holon-render/src/tip3p.rs` (since `d57e4bc1`), `examples/export_water_slab.rs`,
`tests/tip3p.rs`, `data/water_slab.txt`, `holon-kernel-ref/src/atom4.rs`, `examples/pin4.rs`, `tests/kernel4_ref.rs`.
`engine/kernel/WAT_STYLE.md` is newer (`a381ec3e`) and governs new fragments.

**No S5 code exists.** No commit holds `99_water5.wat`, `9a_table5.wat`, `water5.rs`, `kernel5_ref.rs`, `pin5.rs`,
`gate5.mjs`, `plants5.mjs` or `pins5.*`. Origin's `scaffold/s5` is `65e35171` (`git ls-remote`). The bank refs that
`CAMPAIGNS.md:1833` names for `scaffold/s5` are on neither this clone (`git for-each-ref refs/bank`: none) nor origin.

---

## 1. Decision 1: the module is option (i), `engine/kernel/kernel_s5.wasm`

### 1.1 What it is

- `engine/kernel/src_s5/` holds, in `build.sh`'s glob order (`build.sh:17`; `9` sorts before `a`):
  - the sixteen files of `engine/kernel/src/` at `65e35171`, byte for byte (`git show 65e35171:engine/kernel/src/<f>`):
    `00_memory.wat 10_walk.wat 20_acuity.wat 30_coarse.wat 40_marks.wat 50_exact.wat 60_walk3.wat 61_table3.wat
    70_acuity3.wat 80_exact3.wat 90_links2.wat 91_table2.wat 95_nucleus3.wat 96_table3n.wat 97_atom4.wat
    98_table4.wat` (S0 to S4 on pages 0 to 485; `(memory (export "memory") 489 489)` from the page-check amendment
    `4b735994`);
  - S5's globals appended at the end of `src_s5/00_memory.wat` (SPEC_S5 §2's table and Amendment 1's `$SCR5`);
  - `src_s5/99_water5.wat`, the kernel author's;
  - `src_s5/9a_table5.wat`, written by `examples/pin5.rs`.
- `engine/kernel/build_s5.sh` is `build_wc.sh:7-10` with `src_s5` and `kernel_s5.wasm`:
  `bash "$HERE/build.sh" "$HERE/src_s5" "$OUT"`, then the `sha256=` line.
- Memory 489 pages, 32,047,104 bytes (`kernel.wasm` at HEAD: 1786 pages, 117,047,296 bytes).

### 1.2 Why, with evidence

1. **The contract fixes 489 pages.** `SPEC_S5.md:3` ("the memory becomes `(memory 489 489)`"); `SCAFFOLD.md:521` (M9:
   "memory `489 489`"). HEAD's `kernel.wasm` is `(memory (export "memory") 1786 1786)` (`engine/kernel/src/00_memory.wat:64`),
   with S1R's header at `0x1E90000` (`SPEC_S1R.md:52`, "directly above S5's last region"), `$HEADL1 0x1F00000`,
   `$HEADL2 0x1F10000`, `$HEADGW 0x4360000`, X2 on page 1784 and HAND-1 on page 1785.
2. **The 489-page tree is `65e35171` and only it.** The merge `b6bc48ad` (2026-12-18) kept main's `gate*.mjs`,
   `plants4.mjs`, `pins{2,3,4}.sha256`, `00_memory.wat` and `kernel.wasm` "at main's 500-page layout; the branch's
   489-page versions are origin/scaffold/s5:<path>" (its message). At `65e35171` the page checks read 489:
   `gate.mjs:186`, `gate2.mjs:233`, `gate3.mjs:255`, `gate3n.mjs:219`, `gate4.mjs:370`, and `plants4.mjs:54`. At HEAD
   those five lines read 1786.
3. **HEAD's fragments are not a fork base.** 12 of the 16 files differ from `65e35171` (`git diff --stat 65e35171 HEAD`:
   2,224 insertions, 244 deletions); `61_table3`, `91_table2`, `96_table3n`, `98_table4` are identical. With comments
   stripped, three differ in code: `00_memory.wat` (1786 pages; eight globals added: `HEAD1R TABLE1R FLAV1R BANK1R
   MARKS1R HEADL1 HEADL2 HEADGW`), `60_walk3.wat` (S1P's: a store at offset 176, cycle-dependent sub-step orders, the
   export `w3_cycle`) and `70_acuity3.wat`, which reads `$V3P_BITS`, defined in a later tier's `62_table3p.wat`. HEAD's
   sixteen do not assemble alone. The other nine differ in comments only (the documentation pass `a381ec3e`).
4. **The fork base is the certified S0 to S4 kernel, rebuilt exactly.** `65e35171`'s sixteen files through
   `build.sh`'s commands with wasm-tools 1.264.0 (in scratch,
   `/tmp/claude-0/s/139123152730/scratchpad/design/fork65/`) give `fork65.wasm`: 105,253 bytes, sha256
   `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`, memory 489 489, 0 imports, valid under
   `--features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types`. That is the `kernel.wasm` committed at
   `65e35171` (the digest in that commit's `pins2.sha256` and `pins4.sha256`). The same digest also shows that
   wasm-tools 1.264.0 reproduces the house's binaries.
5. **The house rule and its precedents.** "A new tier forks the latest certified lanes kernel onto pages of its own and
   joins the others later by digest" (`CLAUDE.md:182`). Tiers built as their own module from a frozen copy of
   fragments: `build_wc.sh:2-5` (`src_wc/` = `kernel/wc-build`'s `src/` at `1fb73fe3`), `build_dw.sh:2-5` (`src_dw/` at
   `976ff8db`), `build_h5.sh:2-5` (`src_fork499/` = `src/` at `3d6f7991`), `SPEC_READER.md:5`
   (`kernel_reader_simd.wasm`), `LANDING_INVENTORY.md:13-14` (`kernel_copies`, `kernel_ladder`, `kernel_read`).
6. **The join stays open and moves no base.** No fragment at HEAD addresses `0x1E60000` to `0x1E8FFFF` (grep of the
   constants: none), and S1R starts at `0x1E90000`. At HEAD the highest page-0 header byte reached by
   `offset=N (i32.const 0)` is 591 (S4's field at 584); S5's header is 640 to 927. Checking page 0's bytes 640 to 927
   against every later lane is the join's own gate, not this build's.
7. **Fewest amendments.** Option (i) changes the fragment directory and the module name only (Amendment 2 item 1);
   every base, offset, name, export, operation order, gate and plant of the contract stands. Option (ii) changes the
   memory count in `SPEC_S5.md:3` and in M9 (489 to 1786), reverses §2's page-check paragraph (`SPEC_S5.md:74`; the
   checks at HEAD read 1786), puts S5 into the module whose digest every lane pins (`pins2/3/3n/4/1r/3p/l1.sha256`,
   `engine/ci-gates.sh:507`), so every lane's gates re-run on a new digest, and forks from fragments that other lanes
   still move (`60_walk3.wat`, `70_acuity3.wat`). A fork of HEAD at 1786 pages carries option (ii)'s memory amendments
   and an uncertified base.

### 1.3 What M9 reads on `kernel_s5.wasm`

In `gate5.mjs` (the in-module rows):
- 0 imports (`WebAssembly.Module.imports(module).length`);
- `memory.buffer.byteLength = 489·65536` before and after every script;
- S5's bases as built: the module's globals `$CONST5 … $SCR5` (§3.2 names them), read by name from the module's
  name section (`wasm-tools print` keeps them: `(global $WIDTH (;0;) i32 i32.const 601)`, values in decimal), equal
  SPEC_S5 §2's table and `0x1E8F800` for `$SCR5`;
- every region of S0 to S5 pairwise disjoint and inside `0x1E90000` (the list is the referee's, in `pins5.json`);
- `wasm-tools validate --features=-simd,-relaxed-simd,-bulk-memory,-threads,-reference-types` exits 0.

In `gate5_m9.sh` (S0 to S4 on the module):
1. the fork base: each of the fifteen files other than `00_memory.wat` equals `git show 65e35171:engine/kernel/src/<f>`
   byte for byte; `src_s5/00_memory.wat` begins with `65e35171`'s `00_memory.wat` byte for byte; those sixteen files
   build to `63b2e2fd…`;
2. a staged directory `engine/kernel/build/s5_m9/` (ignored by `engine/kernel/.gitignore:1`, `build/`), recreated each
   run, holding `git show 65e35171:engine/kernel/<f>` for `gate.mjs gate2.mjs gate3.mjs gate3n.mjs gate4.mjs plants.sh
   plants2.mjs plants3.mjs plants3n.mjs plants4.mjs pins.json pins2.json pins3.json pins3n.json pins4.json build.sh`
   (`chmod +x build.sh plants.sh`) and `src/` = a copy of `src_s5/`;
3. from the staged directory: `node <gate> <absolute path of engine/kernel/kernel_s5.wasm>` for the five gates, each in
   its own process (each its own fresh instance; the gates take the module as `argv[2]` and read their pins from their
   own directory), then `bash plants.sh`, `node plants2.mjs`, `node plants3.mjs`, `node plants3n.mjs`,
   `node plants4.mjs` (they copy `src/`, call `./build.sh <dir> <dir>/kernel.wasm` and the gate:
   `plants4.mjs:58-67`, `plants.sh:78-93` at `65e35171`); exit 0 iff every gate and every plant driver exits 0.

These staged gates and pins are HEAD's files but for the page lines: the five gates differ from HEAD only at their page
line, `plants4.mjs` only at line 54; `plants.sh`, `plants2/3/3n.mjs`, `pins.json` to `pins4.json` are identical. None
reads anything else from disk (no local imports; each reads `pins<n>.json` from its own directory). None hashes all of
memory or counts exports, so S5's data segments and exports leave them unchanged. The plant `one_math_import`
(`plants4.mjs:54`) writes a Math import and `(memory … 486 486)`: on `kernel_s5` the import alone fails instantiation
with `{}`, and `gate4.mjs:47-55` reports A8 FAIL, the plant's named gate.

M9 is green when `gate5.mjs`'s M9 row passes and `gate5_m9.sh` exits 0.

---

## 2. Decision 2: SPEC_S5 needs Amendment 2 before any code

Written to `/tmp/claude-0/s/139123152730/scratchpad/design/s5-amend2.md`, headed "## Amendment 2, before the first S5
run (2026-12-21)", to be appended to `engine/kernel/SPEC_S5.md` and committed alone, on the research lead's word, before
any S5 file. Four items:

1. **The module** (§1.2 above): `src_s5/`, `build_s5.sh`, `kernel_s5.wasm`, and M9's reading (§1.3). Needed because
   the contract's `src/` paths and "the joined kernel" name a module that at HEAD has 1786 pages.
2. **M0 (a) under `--release` only**, lines 2 to 146. Needed because `cargo test` runs debug by default: a debug-only
   difference (the `powi` chain, §7 risk 3) would otherwise read as branch (a) and re-bank a record that release
   reprints exactly; branch (b) is the branch for it. Carries the M0 (a) result (§6).
3. **`WaterMd`'s force is private** (`tip3p.rs:69`). §1's "f" and M0 (d) assert a comparison holon-render's public API
   does not allow; `tip3p.rs` stays unedited (it is the record's source, and `standard/registry/ladder.water.json:14`
   names it). The force is compared through the next step's kick, and `Mirror`'s `F5` is pinned by digest.
4. **The rewritten tables are bytes in `pins5.json`**; the gate computes none of their values. `rows5` pins the state
   after every step.

Readings this plan makes without amending (each is the contract's text applied):
- "these four values" in §1 and M0 (c) are CONST5's bytes as `pin5 table` writes them into `src_s5/9a_table5.wat`
  under `--release`; M0 (c) under debug uses the same bytes, so a debug-only red is branch (b);
- `quench5`'s "after every 1 000 steps" is `m_run(dt, tau, 1000)` called 6, 5 and 8 times (each call re-sets the bath to
  the same values);
- `framed5`'s `m_set_bath(0, …)` is `m_set_bath(0, 300.0, 0.5)`; its `cz` is formed from R5 after the second `m_init`,
  from 0.0, oxygens ascending, then `/ 144.0`;
- the floor and ceiling of `quench5`'s line 2, `asum5`, `bsum5` and the ledger have no getter in §6: the gate reads
  them from memory (header bytes 656, 664, 896, 904; the ledger at `$LEDGER = 0x10000`, `ledger_count` at byte 60);
- the referee's completeness assertion "at every force pass of every script" (`SPEC_S5.md:85`) is held by a shadow
  Verlet list inside `Mirror` (relist when an oxygen has moved more than 0.8 Å, radius `R_MOL + SKIN`); on the three
  `WaterMd` runs it is also read against `WaterMd::pair_list()`.

---

## 3. Files and authors

| file | author | note |
|---|---|---|
| `engine/kernel/SPEC_S5.md` | lead, first and alone | Amendment 2 appended |
| `engine/crates/holon-kernel-ref/src/water5.rs` | referee | `Mirror`, the scripts, the table image |
| `engine/crates/holon-kernel-ref/src/lib.rs` | referee | two lines: `#[cfg(not(target_arch = "wasm32"))]` and `pub mod water5;` with a comment, as `lib.rs:7-10` |
| `engine/crates/holon-kernel-ref/tests/kernel5_ref.rs` | referee | M0 (a), (c) to (f); the M9 region row |
| `engine/crates/holon-kernel-ref/examples/pin5.rs` | referee | `pin5 table` and `pin5` |
| `engine/kernel/PINS5_SHAPE.md` | referee | §5 of this plan, as `PINS4_SHAPE.md` |
| `engine/kernel/src_s5/9a_table5.wat` | written by `pin5` | never edited by hand (WAT_STYLE G2) |
| `engine/kernel/pins5.json` | written by `pin5` | |
| `engine/kernel/src_s5/<the sixteen>` | kernel | `git show 65e35171:…` |
| `engine/kernel/src_s5/00_memory.wat` (appended block) | kernel | S5's globals |
| `engine/kernel/src_s5/99_water5.wat` | kernel | §1B to §7 |
| `engine/kernel/build_s5.sh` | kernel | as `build_wc.sh` |
| `engine/kernel/kernel_s5.wasm` | built by `build_s5.sh` | |
| `engine/kernel/gate5.mjs` | gates | M1 to M4, M6, M7, M9 (in-module), M11, M10 report |
| `engine/kernel/gate5_m9.sh` | gates | M9's fork-base and S0 to S4 rows |
| `engine/kernel/plants5.mjs` | gates | the 35 plants of `SCAFFOLD.md:525-562` |
| `engine/kernel/pins5.sha256` | gates | `pins5.json`, `src_s5/9a_table5.wat`, `kernel_s5.wasm` |

Untouched: `tip3p.rs`, `export_water_slab.rs`, `tests/tip3p.rs`, `data/water_slab.txt`, `engine/kernel/src/`,
`kernel.wasm`, every other `pins*`, `engine/ci-gates.sh`, `CAMPAIGNS.md`, `conformance/unify/`, `study/forward/`.

### 3.1 The referee author

- **Follows:** SPEC_S5 §1, §1B, §2 (regions, header fields), §3 to §7 (`Mirror`), §8 (M0), §9 (the scripts and their
  pins), Amendment 1, Amendment 2. Not §10. `SCAFFOLD.md:514` (the M0 row) and branches `:566-573`.
- **Conventions:** `holon-kernel-ref/src/atom4.rs` (`Mirror<E>`; script runners shared by the pin example and the test;
  the frame record; marks packed by `holon_draw::Instance::pack_as`, `atom4.rs:1297-1343`, with the DECLARED bit ORed
  after packing by `flags_or_declared`, `atom4.rs:1277`); `examples/pin4.rs` (paths from `CARGO_MANIFEST_DIR`,
  `pin4.rs:135, 213`; the work on a 256 MB-stack thread, `:220`; JSON written by hand); `tests/kernel4_ref.rs`
  (`big()` and `bits_eq`, `:15-19`; the header says to run `--release`); `kernel/PINS4_SHAPE.md`; `nucleus3.rs`'s
  `fnv_bytes`; `lib.rs:7-10` (tier modules under `#[cfg(not(target_arch = "wasm32"))]`); `Cargo.toml:19` (holon-render
  is already a dependency).
- **Blind:** reads no S5 kernel text (`src_s5/99_water5.wat`, the appended block of `src_s5/00_memory.wat`).
- **`Mirror`:** SPEC_S5 in Rust with `std` `sqrt` only (§8): IEEE `+ − · /`, `sqrt`, `f64::round`, `floor`, `trunc`,
  `abs`, `copysign`, `max`. It reads every constant §1B names from a 4096-byte CONST5 image (the default one or a
  rewritten one, applied as bytes exactly as the gate applies them) and water's constants from `holon_render::tip3p`'s
  `pub const`s (`MASS`, `OH`, `HOH_DEG`, `K_B`, `ACCEL`). It never calls `powi`, `sin`, `cos` or `pow`: its output does
  not depend on the build profile. It models the header fields, R5, V5, F5, RELV5, MOL5, ELEM5, VB5, ROW5, DEG5,
  `$SCR5`'s role, MARKS5 and the shared ledger rows of `SPEC.md` §6.
- **`pin5 table`** (`cargo run --release … --example pin5 -- table`) writes `src_s5/9a_table5.wat` only. Line 1:
  `;; generated by holon-kernel-ref examples/pin5.rs (pin5): CONST5, SCENE0, SCENE1 of SPEC_S5 §1 and §1B` (G1); then
  `(data (i32.const 0x1E60000) "…")` (4096 bytes), `(data (i32.const 0x1E61000) "…")` and
  `(data (i32.const 0x1E66000) "…")` (17,312 bytes each), every byte `\hh` lowercase, as `98_table4.wat`. It refuses to
  run under `debug_assertions`. CONST5's four values are formed by the record's own expressions on the
  `holon_render::tip3p` constants, never through a runtime value or `black_box`:
  `let half = (0.5 * HOH_DEG).to_radians(); half.sin(); half.cos(); (SIGMA / RC).powi(6); (SIGMA / RC).powi(12)`.
  SCENE0 repeats `lattice`'s statements (`tip3p.rs:133-160`): `spacing()`, `rotation`, `sites` are public and called;
  `Splitmix` (`tip3p.rs:483-501`) is private and copied statement for statement; rows are the sites BEFORE `from_sites`'
  SHAKE, `cv`, `om` as the gaussians gave them; `side = SIDE as f64 * a`, `floor = -(LAYERS as f64 - 1.0) * a - 1.5`,
  `ceil = 12.0`. SCENE1 is `data/water_slab.txt`'s line 2 and lines 3 to 146 through `str::parse::<f64>`. `fnv0`,
  `fnv1` are FNV-1a 64 over the 17,312 bytes. `rows5`'s `x6`, `x12` use `const S: f64 = 3.0; const RC5: f64 = 5.5;`
  and `(S / RC5).powi(6)`, `(S / RC5).powi(12)` (Amendment 2 item 4).
- **`pin5`** (no argument) writes the table again (same bytes) and `kernel/pins5.json` (§5) by running the eight
  scripts of §9 and M2's calls on `Mirror`.
- **`tests/kernel5_ref.rs`** reads CONST5, SCENE0 and SCENE1 by parsing `src_s5/9a_table5.wat` (the bytes the kernel
  reads):
  - M0 (a), `#[cfg_attr(debug_assertions, ignore)]`: the statements of `export_water_slab.rs:9-34` in process (lattice,
    the three stages, the swap, `to_text` with the header of `:32`); the token `examples/export_water_slab.rs` occurs
    once and is exchanged for `examples/export_water.rs`; lines 1 to 146 compared with `holon_render::tip3p::SLAB`
    (`tip3p.rs:58`). It never writes a file.
  - M0 (c): `Mirror` (CONST5's four values) and `WaterMd` in lockstep: the quench from `SCENE0` against
    `WaterMd::lattice(0x7761_7465_7231)`, three stages and the swap, then the NVE run from SCENE1 (bath off) against
    `WaterMd::from_text(SLAB)` with `bath = None`, 2,500 steps; after every step `r`, `v`, `epot` and `ekin` by bits.
    It prints the four values next to this profile's own evaluation of the expressions, the correctly rounded value
    (an exact evaluation) and, for `x6` and `x12`, the chain `x2·x4` and `x4·(x4·x4)` (§1's report).
  - M0 (d): `Mirror`'s init on SCENE0's rows equals `WaterMd::lattice`'s `r`, `v`, `epot`; on SCENE1's, `from_text`'s;
    `f` through M0 (c) (Amendment 2 item 3).
  - M0 (e): at every force pass of the quench, the NVE run and the 2,000-step bath run (`from_text`, default bath), every
    pair with `dot(oo, oo) < R_MOL·R_MOL` is in `WaterMd::pair_list()` (the list of the last pass: `relist` runs inside
    `forces`, `tip3p.rs:299-302`, and emits `(i, j)` with `i < j` ascending, `:249-253`), and the wall energy is 0.0.
  - M0 (f): every value of the regenerated record (line 2's three `{:.6}`, the 2,160 row values, the header's `{:.4}`
    side and `{:.1}` temperature) is not a decimal tie at its precision (exact arithmetic on the f64's bits).
  - M9's region row: every region of S0 to S5 (from `SPEC.md`, `SPEC_S1.md` to `SPEC_S4.md`, SPEC_S5 §2 and `$SCR5`)
    pairwise disjoint and inside `0x1E90000`.
  - the SPEC's own assertions, on every script `Mirror` runs: no NaN and no signed zero at any `max` (`SPEC_S5.md:10`);
    no sum started from 0.0 whose terms are all zero (`:10`); the shadow list complete at every force pass (`:85`); no
    tie in `m_swap_top` (`:147`); no ledger post at `ledger_count = 256` (`:76-77`). Reported counts: the largest SHAKE
    sweep count and the number of calls that reached 200, the number of `round` arguments with `|fraction| = 0.5`,
    the peak `ledger_count` per script.
- **M0 (b)** is `cargo test -p holon-render --test tip3p` under release and debug (a command, reported).
- **Reports**, per M0 item and profile: pass or the first differing value. The branch is read from them by
  `SCAFFOLD.md:566-573`.

### 3.2 The kernel author

- **Follows:** SPEC_S5 §1 and §1B (the table layout it reads; the refusals; `R_MOL`), §2 (header offsets, regions,
  globals, the ledger cap), §3 (the law), §4 (init; scene 2), §5 (frame, refresh, close, `m_frame`, `m_run`), §6
  (exports), §7 (marks), §9 (the call sequences; scene 3 is defined in `wall5`'s paragraph), Amendment 1, Amendment 2
  items 1 and 3. Not §8, not §10. `tip3p.rs` is read for the record's own statements.
- **Conventions:** HEAD's `engine/kernel/src/97_atom4.wat` (the header block and function comments of the
  documentation pass; `$a_post` for ledger rows; the marks; header fields), `src/98_table4.wat` (a generated
  fragment), `src/40_marks.wat` (the 52-byte record), `SPEC.md` §6 and §7 (ledger rows, `Instance` records),
  `WAT_STYLE.md` (rules H, F, C1 to C3, A1 to A3, N1 to N3, K1 to K3, M1 to M4, D2), `build_wc.sh` (the build script).
- **Blind:** reads no S5 referee text (`water5.rs`, `kernel5_ref.rs`, `pin5.rs`) and not `pins5.json` until the gates
  have run once. `src_s5/9a_table5.wat` is the contract's data and the build reads it.
- **`src_s5/`:** the sixteen files by `git show` (§4), unedited. The appended block of `src_s5/00_memory.wat` holds
  only `(global $NAME i32 (i32.const 0x…))` lines and `;;` comments, after the file's last line: `$HEAD0` = 0 (S5's
  code reaches the header as `offset=<field> (global.get $HEAD0)`, WAT_STYLE A3), `$CONST5 0x1E60000`,
  `$SPECIES5 0x1E60040`, `$TERM5 0x1E600C0`, `$SCENE0 0x1E61000`, `$SCENE1 0x1E66000`, `$R5 0x1E70000`,
  `$V5 0x1E73000`, `$F5 0x1E76000`, `$RELV5 0x1E79000`, `$MOL5 0x1E7C000`, `$ELEM5 0x1E7E000`, `$VB5 0x1E7F000`,
  `$CAND5 0x1E82000`, `$ORDER5 0x1E84000`, `$ROW5 0x1E85000`, `$DEG5 0x1E86000`, `$MARKS5 0x1E87000`,
  `$SCR5 0x1E8F800`. None of these names exists in the fork base. The block contains neither `(memory ` nor
  `(memory (export "memory") 489 489)`, in code or comment: `plants.sh:53` and `plants4.mjs:54` must match those
  exactly once (`plants4.mjs:63-64`).
- **`99_water5.wat`:** every S5 name carries the prefix `m_` (exports as §6 names them; internals `$m_round`, `$m_dot`,
  `$m_shake`, `$m_forces`, `$m_ekin`, `$m_temp`, `$m_ekmean`, `$m_step`, `$m_solve3`, `$m_rigid`, `$m_swap_top`,
  `$m_refresh`, `$m_close`, `$m_in`, `$m_marks`, a post helper). Every f64 expression in folded form, one SPEC operation
  per nesting level, in the SPEC's grouping (K1); every non-short constant as a hex float with its decimal beside it
  once (C1, C2), produced from the decimal by an exact conversion in Node, never typed by hand. Ledger rows go to the
  shared ledger at `$LEDGER` with `ledger_count` at byte 60; a post at `ledger_count = 256` executes `unreachable`.
- **The stand-in table, until `pin5 table` has run:** a file in the scratchpad, never at `src_s5/9a_table5.wat`,
  written by a Node script the kernel author keeps in the scratchpad:
  line 1 `;; STAND-IN, not generated by examples/pin5.rs: for assembly and smoke runs only`; CONST5 with `sinh`,
  `cosh`, `x6`, `x12` from `Math.sin`, `Math.cos`, `Math.pow` (V8's, not the DECLARED bits), `fnv0`, `fnv1` of the
  stand-in scenes, SPECIES5 and TERM5 as §1B lists them; SCENE0 all zero (`n = 0`); SCENE1 from
  `data/water_slab.txt` through `Number()` (correctly rounded, as Rust's `parse`). The build copies `src_s5/` to the
  scratchpad and adds the stand-in only while `src_s5/9a_table5.wat` is absent (§4). A stand-in byte never reaches a
  committed file. Smoke runs on it (scenes 1, 2 and 3; the fence's counts of `SCAFFOLD.md:564`) check for traps and the
  contract's hand counts, and compare no value with any referee output.
- **Deliverable:** `src_s5/`, `build_s5.sh`, and `kernel_s5.wasm` built from the real table: `imports=0`, 489 pages,
  valid, its sha256 reported.

### 3.3 The gates author

- **Follows:** SPEC_S5 §2, §6, §7, §9, Amendments 1 and 2; `SCAFFOLD.md` §15.4: gate rows `:514-523`, plants
  `:525-562`, the fence's hand counts `:564`, branches `:566-573`.
- **Conventions:** `engine/kernel/gate4.mjs` (the `fails` map, the `eq` helper, FNV over BigInt, one `GATE PASS/FAIL`
  line per gate, `S4 kernel gates: n/N`, the A9 cost line, instantiation with `{}` reported as the regime gate on
  failure, `gate4.mjs:47-55`); `plants4.mjs` (the edit helpers `sub`, `re`, `flipByte`, the exactly-once rule
  `:63-64`, the red-set rule `:68-69`); `plants.sh` at `65e35171`; `pins4.sha256`; `engine/ci-gates.sh:496-510`.
- Reads everything: the referee's and the kernel's files, once both have landed.
- **`gate5.mjs`:** `argv[2]` the module (default `kernel_s5.wasm` beside it), `pins5.json` beside it, the record at
  `../crates/holon-render/data/water_slab.txt`. A fresh `new WebAssembly.Instance(module, {})` before every script, and
  again after `wall5b` and `rows5`. Rows: M1 (every pinned value of the eight scripts, by bits), M2 (CONST5's four f64
  and both FNVs against the pins, SCENE1's rows against the record's parse, the refusals of `pins5.json`'s `m2`), M3
  (`quench5`'s end formatted as Rust's `{:.6}`, `{:.4}`, `{:.1}` with the gate's constant token
  `examples/export_water.rs`, equal to the record's 146 lines), M4, M6, M7, M9 (§1.3), M11, then the M10 report
  (bytes above the fork base's 105,253, code and data apart; µs per step on scene 1 unframed and framed; the wall time
  of `quench5` and `framed5`). The formatter is exact: the f64's bits scaled by `10^p` in BigInt, ties to even, the
  sign printed from the sign bit (`-0.000000` for `-0.0` and for values in `(-5e-7, 0)`); `toFixed` rounds ties up and
  drops the sign of `-0.0`. Ends `S5a kernel gates: n/8` and exits nonzero on any FAIL.
- **`gate5_m9.sh`:** §1.3, with `"${VAR:?}"` on every variable in a deletion.
- **`plants5.mjs`:** the 35 plants of `SCAFFOLD.md:525-562` (34 rows; `EPSILON` and `T0` are two), each an exactly-once
  edit of a copy of `src_s5/`, built by `build.sh` into `build/plant5_<name>/`, gated by `gate5.mjs`; the first-named
  gate red and no gate outside the row's list. The DECLARED-input plants flip a byte of `9a_table5.wat` (`x6`'s last
  bit at CONST5 +16; SCENE1's row 143 `om_z`); `one Math import` puts the import before
  `(memory (export "memory") 489 489)`, as `plants4.mjs:54` does (wasm-tools 1.264.0 refuses an import after a
  global: "import after global"); `two regions made to overlap` sets `$MOL5` over `$VB5` in the appended block.
  Written after the kernel has landed: the edit strings are the kernel's text.
- **`pins5.sha256`:** written when every gate and plant is green:
  `sha256sum pins5.json src_s5/9a_table5.wat kernel_s5.wasm > pins5.sha256`, then `sha256sum -c pins5.sha256`.
- **Report:** each gate's line, `gate5_m9.sh`'s lines, each plant's red set, the M10 numbers, and the branch of
  `SCAFFOLD.md:566-573` that fires.

### 3.4 Order of work

1. The lead commits Amendment 2 alone.
2. At the same time: the referee author writes `water5.rs`, `kernel5_ref.rs`, `pin5.rs`, `PINS5_SHAPE.md`, the `lib.rs`
   lines; the kernel author writes `src_s5/`, `99_water5.wat`, `build_s5.sh` against the stand-in. The gates author
   writes `gate5.mjs` and `gate5_m9.sh` from the contract and §5's shape.
3. Referee: M0 (b); `pin5 table`; M0 under release, then debug. Report.
4. If M0 is green, or red only under debug in M0 (c) and in M0 (d)'s `epot` (branch (b): the profile named by
   Amendment 2 is release, the profile `pin5` already writes, so no CONST5 byte changes): `pin5`. Any other red: the
   branch it selects (`SCAFFOLD.md:566-573`), before any pin.
5. Kernel: `build_s5.sh` on the real table.
6. Gates: `gate5.mjs`; `gate5_m9.sh`; `plants5.mjs` (written now); `pins5.sha256`; the branch.

One long job at a time across all three authors, each under `nice -n 19`.

---

## 4. Commands

Every cargo command runs from `/home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine`.
Every wasm-tools command needs `export PATH=/tmp/claude-0/s/139123152730/scratchpad/bin:$PATH` (wasm-tools 1.264.0).
`git status --short` before and after each author's session shows only that author's named files.

### Referee author

```
cd /home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine
# M0 (b): the record's own tests, release then debug
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo test --release -p holon-render --test tip3p
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo test -p holon-render --test tip3p
# the table only: src_s5/9a_table5.wat
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo run --release -p holon-kernel-ref --example pin5 -- table
# M0 (a), (c) to (f) and the M9 region row: release, then debug
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo test --release -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo test -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1
# the pins (after M0 is read): the table again and pins5.json
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo run --release -p holon-kernel-ref --example pin5
# no regression: S4's referee, and the wasm32 build CI makes (ci-gates.sh:506)
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo test --release -p holon-kernel-ref --test kernel4_ref
RUSTC_WRAPPER= CARGO_TARGET_DIR=/tmp/claude-0/s/139123152730/scratchpad/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19 cargo build --release -p holon-kernel-cmp --target wasm32-unknown-unknown
```

### Kernel author

```
cd /home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel
export PATH=/tmp/claude-0/s/139123152730/scratchpad/bin:$PATH
# the fork base, byte for byte
mkdir -p engine/kernel/src_s5
for f in $(git ls-tree --name-only 65e35171 engine/kernel/src/); do git show "65e35171:$f" > "engine/kernel/src_s5/${f##*/}"; done
for f in $(git ls-tree --name-only 65e35171 engine/kernel/src/); do git show "65e35171:$f" | cmp - "engine/kernel/src_s5/${f##*/}"; done
# after appending S5's globals: 00_memory.wat still begins with 65e35171's bytes
n=$(git show 65e35171:engine/kernel/src/00_memory.wat | wc -c); git show 65e35171:engine/kernel/src/00_memory.wat | cmp -n "$n" - engine/kernel/src_s5/00_memory.wat
# build against the stand-in while src_s5/9a_table5.wat is absent (the stand-in written by the author's own scratch script)
S=/tmp/claude-0/s/139123152730/scratchpad
rm -rf "${S:?}/s5_src" && cp -r engine/kernel/src_s5 "$S/s5_src"
[ -f engine/kernel/src_s5/9a_table5.wat ] || cp "$S/s5_standin/9a_table5.wat" "$S/s5_src/9a_table5.wat"
LC_ALL=C bash engine/kernel/build.sh "$S/s5_src" "$S/kernel_s5_standin.wasm"
# the module itself, once pin5 has written src_s5/9a_table5.wat
LC_ALL=C bash engine/kernel/build_s5.sh
wasm-tools print engine/kernel/kernel_s5.wasm | grep -c '(import'
wasm-tools print engine/kernel/kernel_s5.wasm | grep '(memory'
```

### Gates author

```
cd /home/user/cirisai/cirisholon/.claude/worktrees/water-cube-relational-kernel/engine/kernel
export PATH=/tmp/claude-0/s/139123152730/scratchpad/bin:$PATH
nice -n 19 node gate5.mjs kernel_s5.wasm
LC_ALL=C nice -n 19 bash gate5_m9.sh
LC_ALL=C nice -n 19 node plants5.mjs
sha256sum pins5.json src_s5/9a_table5.wat kernel_s5.wasm > pins5.sha256
sha256sum -c pins5.sha256
```

---

## 5. `pins5.json`: the shape (binding on the referee and the gates authors; `PINS5_SHAPE.md` repeats it)

One JSON object written by hand. Every f64 is `"0x"` + 16 lowercase hex digits of `f64::to_bits`; every FNV or i64
digest the same form over its u64 (the gate prints an export's i64 through `BigInt.asUintN(64, x)`); integers are JSON
numbers; `H` is such a string; `hex` is lowercase hex, no separators. Arrays keep the order given.

```
{
  "profile": "release",
  "table_fnv": H,                          // FNV-1a 64 over CONST5's 4096 bytes as written
  "const5": { "sinh": H, "cosh": H, "x6": H, "x12": H, "fnv0": H, "fnv1": H },          // CONST5 @0..@40
  "const5_report": { "sinh": {"dd": H}, "cosh": {"dd": H},
                     "x6": {"dd": H, "chain": H}, "x12": {"dd": H, "chain": H} },        // §1: reported, not asserted
  "regions": [ {"tier": "S0", "name": "LEDGER", "base": int, "end": int}, … ],           // S0 to S5 and SCR5, base ascending
  "tables": { "rows5": hex, "m2_cutoffs": hex, "m2_two_coulomb": hex, "m2_no_bath": hex }, // CONST5 [64, 704), 640 bytes each
  "m2": { "scenes": [ M x 6 ], "tables": [ M x 3 ] },
  "quench5": { "init_ret": int, "f5_init": H,
               "chunks": [ {"steps": int, "state": H, "ekin": H, "epot": H, "temp": H} x 19 ],
               "end": { "rigid": [ H x 2160 ], "temp": H, "side": H, "floor": H, "ceil": H, "state": H, "f5": H } },
  "slab5_0": S, "slab5_1": S, "rows5": S,
  "framed5": { "init_ret": [int, int], "f5_init": [H, H], "cz": H, "frames": [ R x 32 ],
               "end": { "ledger_count": int, "ledger": hex, "asum": H, "bsum": H, "f5": H } },
  "wall5": W, "wall5b": W,
  "fence5": [ F x 9 ], "fence5_end": { "ledger": hex, "f5": H },
  "report": { "shake_max_sweeps": int, "shake_cap_hits": int, "round_ties": int,
              "ledger_peak": {"quench5": int, …}, "list_misses": 0, … }                  // not compared by the gate
}
```

- `M = {"ret": int, "init_refusals": int}`. `m2.scenes`: one fresh instance, `m_boot`, then `m_init(2, 1)`,
  `m_init(3, 1)`, `m_init(0, fnv0)`, `m_init(1, fnv1)`, `m_init(2, 0)`, `m_init(3, 0)`. `m2.tables`: per table a fresh
  instance, the 640 bytes written at CONST5 +64, `m_boot`, `m_init(1, fnv1)`.
- `quench5`: `m_boot`; `m_init(0, fnv0)`; `m_run(dt, tau, 1000)` × 6, 5, 8 with `(0.0005, 0.01)`, `(0.001, 0.1)`,
  `(0.0025, 0.5)`; a chunk record after each (`m_steps`, `m_state_digest`, `m_e_kin`, `m_e_pot`, `m_temp`);
  `m_swap_top`; `end.rigid` = `m_rigid(m)`'s 15 f64 for `m = 0..143`, read before the next call; `m_temp`; `m_side`;
  floor and ceiling from header bytes 656 and 664.
- `S = {"init_ret": int, "f5_init": H, "steps": [ {"ekin": H, "epot": H, "etest": H, "elf": H} x N ], "states": [ H … ],
  "end": {"wander": H, "mom_peak": H, "mom_bound": H, "f5": H, "ledger_count": int}}`; `N` = 2500, 2000, 64;
  `states` after every 50th step for `slab5_0` (50) and `slab5_1` (40), after every step for `rows5` (64). Getters:
  `m_e_kin`, `m_e_pot`, `m_e_test`, `m_energy`, `m_state_digest`, `m_wander`, `m_mom_peak`, `m_mom_bound`.
- `R = {"ret": int, "state": H, "ekin": H, "epot": H, "work": H, "elf": H, "wander": H, "fine": int, "skip": int,
  "transitions": int, "refusals": int, "across": int, "live": int, "maxdeg": int, "marks": H, "count": int}`, after
  every `m_frame(1)`: 16 unframed, then 16 framed. `asum`, `bsum` from header bytes 896 and 904; the ledger
  `ledger_count` × 32 bytes from `0x10000`.
- `W = {"init_ret": int, "f5_init": H, "epot0": H, "steps": [ {"state": H, "epot": H, "ekin": H, "pz": H} x 8 ],
  "end": {"f5": H}}`; `epot0` = `m_e_pot` after `m_init(3, 0)`; `pz` = `Σ_s MASS[k]·v_z` from 0.0, sites ascending,
  read from V5. `wall5b` writes `tables.rows5` first.
- `F = {"ret": int, "n": int, "live": int, "init_refusals": int, "refusals": int, "across": int, "fine": int,
  "skip": int, "transitions": int, "ledger_count": int, "state": H, "marks": H, "count": int, "f5": H}`, after each
  call that returns: `m_init(4, 0)`, `m_init(1, fnv1 ^ 1)`, `m_init(2, 0)`, then the six `m_frame` calls of §9.

---

## 6. The M0 (a) check, run now: GREEN

- **What ran.** The exporter's statements at HEAD `aca0c750` (`examples/export_water_slab.rs` on `tip3p.rs`, both
  unchanged since `d57e4bc1`), from a scratch copy of the engine tree (`git archive HEAD engine`, in
  `/tmp/claude-0/s/139123152730/scratchpad/design/m0a/`), so the exporter's hard-coded path (`export_water_slab.rs:33`)
  wrote the scratch copy's data file. The repository's `data/water_slab.txt` was not written (`git status --short
  engine/` empty after).
- **Build:** `--release` (the exporter's own profile, `export_water_slab.rs:6`), rustc 1.95.0
  (`engine/rust-toolchain.toml`), x86-64 Linux, glibc 2.39, `nice -n 19`, 4 jobs, a fresh target directory: 64.0 s wall.
- **Run:** 19,000 steps (6,000 at 0.5 fs, 5,000 at 1 fs, 8,000 at 2.5 fs): 11.2 s wall, 0.59 ms a step. It printed
  `T 301.4 K`.
- **Compared with the record:** lines 2 to 146 byte for byte equal (the header line `18.630983 -10.815491 12.000000 144`
  and the 144 rows); line 1 equal byte for byte with the one token exchanged (`examples/export_water_slab.rs` against
  `examples/export_water.rs`, one occurrence; 21,180 against 21,175 bytes, the 5 bytes of `_slab`). With the token
  restored the regenerated file's sha256 is the record's, `8cc0b4686c312b3f76d78b68add9168aa70abd6f102a64ccb32c5a1b0f19376f`.
- **Reading:** branch (a) does not fire. The record's trajectory is reprinted by this host's release build, so this
  host's libm values (`sin`, `cos`, `ln`, `cbrt`, `pow` at 0.5 fs to 2.5 fs over 28 ps of dynamics) are the record's.
  Copy: `/tmp/claude-0/s/139123152730/scratchpad/design/m0a/water_slab_head.txt`; log: `…/m0a/export_stderr.log`.

---

## 7. Risks to bit-equality, and who handles each

1. **Operation order.** `a·b` is `f64.mul`, left to right unless bracketed (`SPEC_S5.md:8-9`); no FMA in either
   language (Rust does not contract; core wasm has none, the validator flags bar relaxed SIMD). The record's grouping
   is §3's, checked against `tip3p.rs` line by line in this plan: `(qq·inv)·((inv·inv) − (1.0/rc2))`;
   `e + ((((4.0·EPSILON)·((s6·s6) − s6)) − vlj_c) + ((r − RC)·flj_c))`; `c_d + ((MASS[k]·r)/mt)` (each term divided)
   against the wall's `(((m0·z0) + (m1·z1)) + (m2·z2))/mt` (summed, then divided); the kick `v + ((f·a)·dt)`;
   `-K_WALL * (z - ceil)` in Rust equals `−(K_WALL·(z − ceil))` bit for bit; the element kick's `F + (f_s + 0.0)` keeps
   its `+ 0.0`; `mt = (15.9994 + 1.008) + 1.008`. *Kernel:* folded form, one SPEC operation per level, no algebraic
   rewrite, no reciprocal hoisting. *Referee:* `Mirror` in the SPEC's grouping (`x += a * b` is `x + (a·b)`).
   *Gates:* M1 after every call; the plants `the kick written f·(a·dt)` and `$m_solve3`'s third cofactor.
2. **The DECLARED libm constants.** `sinh`, `cosh` are `sin`, `cos` of `52.26.to_radians()` (`to_radians` is one exact
   multiply); release folds them with the host's `sin` and `cos` at compile time, debug calls the same glibc at run
   time, so both profiles agree on one host. They and `x6`, `x12`, SCENE0's lattice rows (`ln`, `cos`, `sqrt`, `cbrt`)
   are this host's values, and M0 (a) green shows they are the record's. A host whose libm differs writes other bytes
   and fails `pins5.sha256`. *Referee:* forms them by the record's expressions under `--release` (§3.1), reports each
   against the correctly rounded value and the chain. *Kernel:* reads them from CONST5 and the LJ row's `p3`, `p4`,
   never recomputes. *Gates:* M2; the plant `x6`'s last bit.
3. **`powi` folding.** `tip3p.rs:308` writes `(SIGMA / RC).powi(6)` and `.powi(12)` on constants. Release: `f64::powi`
   is inlined and LLVM folds `llvm.powi` with the host's `std::pow`, glibc `pow`. Debug: `f64::powi` is out of line,
   its exponent a parameter, so it calls `__powidf2` (compiler-builtins): `x2·x4` for 6 and `x4·(x4·x4)` for 12, with
   `x2 = x·x`, `x4 = x2·x2`. Where the chain's bits differ from `pow`'s, M0 (c) under debug is red, and so is the
   `epot` of M0 (d) under debug (`from_sites` evaluates the forces, `tip3p.rs:126`); branches are read in order and
   the first match applies (`SCAFFOLD.md:566`), so branch (b) fires with release named (Amendment 2 item 2); no
   CONST5 byte changes, since `pin5` writes release's. `powi(2)` on
   a runtime value is `x·x` in both profiles (InstCombine; `__powidf2`'s `1·(x·x)`), so the walls (`tip3p.rs:363, 366`)
   and the kinetic closure (`tests/tip3p.rs:15`) carry no profile question. *Referee:* no `powi` on a runtime value
   anywhere in `Mirror`; `rows5`'s values on `const` operands; no `black_box`. *Kernel:* no power function; squares as
   `x·x`. *Gates:* nothing beyond M1 and M2.
4. **SHAKE's iteration.** Up to 200 sweeps; `worst = 0.0` at the start of each sweep; the three constraints in order
   `(0,1)`, `(0,2)`, `(1,2)`, each seeing the previous one's update (Gauss-Seidel); `worst = f64.max(worst,
   |diff/d2|)`; `g = diff / ((2.0·dot(s, r))·((1.0/MASS[a]) + (1.0/MASS[b])))`; `p_b − ((g·r)/MASS[b])`; the test
   `worst < 1e-12` after the third constraint and nowhere else; `hh = (2.0·OH)·sinh` (`tip3p.rs:444-465`). *Kernel:* an
   i32 sweep counter to exactly 200; `1e-12` as its exact hex float. *Referee:* the same loop; reports the largest
   sweep count used and the calls that reached 200 (if any did, the cap is exercised and M1 reads it). *Gates:* the
   plants `1e-9` and `MASS[a]` in the second correction.
5. **The neighbour list.** The kernel tests every pair `i < j` in order with `dot(oo, oo) >= R_MOL·R_MOL`;
   `WaterMd` walks its Verlet list, built in the same order (`tip3p.rs:249-253`), radius `R_MOL + SKIN = 9.5144`,
   rebuilt when an oxygen has moved more than 0.8 Å. The pairs and their order agree whenever the list is complete.
   `R_MOL = RC + 2.0·OH = 7.9144` from the COULOMB_SF row's `p1`. *Referee:* M0 (e) on the three `WaterMd` runs and the
   shadow list on every script (§2). *Kernel:* all pairs, the `>=` test as written. *Gates:* M1.
6. **Rust's `round` against `f64.nearest`.** `round` is half away from zero; `f64.nearest` is half to even; they differ
   only at an exact `x.5`. `$m_round` is §3's: `t = f64.trunc(x)`, `fr = x − t` (exact), `|fr| >= 0.5 ?
   t + copysign(1.0, x) : t` (so `round(-0.3) = -0.0`, `round(-0.5) = -1.0`, `round(0.49999999999999994) = 0`). Used by
   the minimum image, `$m_in` and the marks, never `f64.nearest`. *Referee:* `f64::round`; counts the arguments at an
   exact tie (`report.round_ties`). *Kernel:* `$m_round` as written. *Gates:* the plant `f64.trunc` (it differs at every
   `|fr| >= 0.5`). A `f64.nearest` plant is convicted only by a script with a tie; with `round_ties = 0` it is not
   added.
7. **Sums from -0.0.** `Iterator::sum::<f64>` starts at `-0.0` (`tip3p.rs:361`, the wall; `tests/tip3p.rs:15`, the
   kinetic closure; `mt`). `-0.0 + x = x` for every `x`, so §3's wall sum with no initial term is bit-exact for every
   input; a sum started at `+0.0` differs only when every term is `-0.0` (the kinetic terms are `+0.0` or positive).
   *Kernel:* the wall's centre of mass starts from its first product; every other sum from `(f64.const 0x0p+0)`.
   *Referee:* asserts no 0.0-started sum has all terms zero (`SPEC_S5.md:10`). *Gates:* M1.
8. **`f64.max` and NaN.** Rust's `max` ignores a NaN, `f64.max` propagates it; their results agree when no argument is
   NaN or a signed zero (`SPEC_S5.md:10`; WAT_STYLE M4). Uses: SHAKE's `worst`, the bath's `max(temp, 1.0)` and
   `max(…, 0.0)`, `wander5`, `mom_peak5`, `maxdeg5` (i32). *Referee:* asserts at every call. *Kernel:* `f64.max`.
9. **The exporter's and `pin5`'s write paths.** `export_water_slab.rs:33` writes the repository's record; M0 (a) runs
   its statements in process and never runs the example in the worktree. `pin5` writes `src_s5/9a_table5.wat` and
   `pins5.json` by design; the stand-in table lives in the scratchpad only, so `pin5` and the kernel author never
   write the same file.
10. **Rust's `{:.6}` in the gate.** Exact decimal expansion, ties to even, sign from the sign bit. `toFixed` is exact
    but rounds a tie up and prints `-0.0` as `0.000000`. *Referee:* M0 (f) asserts no tie. *Gates:* a BigInt formatter.
11. **The ledger cap.** A post at `ledger_count = 256` traps. `framed5` takes 128 steps under the frame; a correct run
    posts at most one refresh row and one dir-3 row a step, 256 at most, never a post at 256. *Referee:* reports the
    peak per script and asserts the cap. *Gates:* M4's `ledger_count ≤ 2·E`.
12. **The build's own bits.** `kernel_s5.wasm`'s digest depends on the fragment order (`LC_ALL=C`), the wasm-tools
    version (1.264.0 reproduces `65e35171`'s digest) and every function, local and label name (WAT_STYLE N3).
    *Kernel and gates:* build only through `build_s5.sh` and `build.sh` with that wasm-tools.
13. **The plants that read `00_memory.wat`.** `plants.sh:53` and `plants4.mjs:54` must match their memory strings
    exactly once in `src_s5/00_memory.wat`. *Kernel:* §3.2's rule for the appended block.
14. **Debug run cost.** M0 (c) under debug steps `WaterMd` and `Mirror` 21,500 times each with no inlining; release ran
    `WaterMd` at 0.59 ms a step on this host. *Referee:* the debug test runs alone under `nice -n 19`, M0 (a) ignored
    under debug by Amendment 2.

---

## 8. After this build (not part of it)

- `engine/ci-gates.sh` lines for S5a (`pin5`, `sha256sum -c pins5.sha256`, `node gate5.mjs kernel_s5.wasm`), and
  `CAMPAIGNS.md`, when S5a is green.
- The join into `kernel.wasm` by digest, with page 0's bytes 640 to 927 checked against every later lane.
- S5b (SPEC_S5 §10, `SCAFFOLD.md` §15.5).
- The viscosity read on S5's walks: a later campaign.
