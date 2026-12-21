
## Amendment 2, before the first S5 run (2026-12-21)

Written before any S5 fragment, referee file, pin or gate exists in a ref reachable here. The
files of Amendment 1's two writers are in none: this clone's one bank ref
(`refs/bank/2026-12-21/worktree-water-cube-relational-kernel`, `b4e90acf`) holds no S5 file,
origin's 45 bank refs are all dated 2026-12-18 and none is `scaffold/s5`'s, origin's
`scaffold/s5` is `65e35171`, and no S5 writer file is on this machine under the repository's
parent directory. This build writes from the contract. `CAMPAIGNS.md:1833`, which puts
`scaffold/s5`'s work in progress in the bank refs, changes in the batch that changes the
campaign's state (`CLAUDE.md`, "Banking"). Read at `a1e2dd82`; `engine/`, `CLAUDE.md`,
`CAMPAIGNS.md` and `standard/` are the same at `aca0c750`, `a1e2dd82` and `d7727bf5`. Seen before
it: the fork base's digest (item 1), S0's to S4's gates and plants on the fork base (item 2), the
exporter's reprint of the record (item 3), and arithmetic on the contract's scenes (item 7).
Nothing of S5 has run. Each item is a place where the contract above is silent, contradicts
itself, or names what the tree does not hold; the reading here binds, and no base, offset,
identifier, export or operation order of §1 to §9 changes. Item 7 is owed the research lead's
ruling.

1. **The module (§1 to §9, gate M9).** S5a is built as its own module,
   `engine/kernel/kernel_s5.wasm`, from `engine/kernel/src_s5/` by `engine/kernel/build_s5.sh`,
   which calls `build.sh src_s5 kernel_s5.wasm` with both arguments (`build.sh:9` defaults the
   output to `engine/kernel/kernel.wasm`, so a call with one argument overwrites the committed
   kernel). `src_s5/` holds the sixteen files of `engine/kernel/src/` at `65e35171`, byte for
   byte (S0 to S4 on pages 0 to 485, and `(memory (export "memory") 489 489)` from the page-check
   amendment `4b735994`), with S5's globals appended at the end of `src_s5/00_memory.wat`
   (item 2), then `src_s5/99_water5.wat` and `src_s5/9a_table5.wat` (written by
   `examples/pin5.rs`). The contract's paths read so: `src/99_water5.wat` (line 4) and
   `src/9a_table5.wat` (lines 13 and 239) are `src_s5/99_water5.wat` and `src_s5/9a_table5.wat`;
   `00_memory.wat` (line 76) is `src_s5/00_memory.wat`; "the joined kernel" (line 74, and gate M9
   at `SCAFFOLD.md:521`) is `kernel_s5.wasm`; every crate path (`holon-render/src/tip3p.rs`,
   `holon-kernel-ref`'s `src/water5.rs`) stays as written. Why: `src/00_memory.wat:64` at
   `a1e2dd82` reads `(memory (export "memory") 1786 1786)`, with S1R's header at `0x1E90000`,
   directly above S5's last region (`SPEC_S1R.md:52`); the merge `b6bc48ad` kept main's page
   layout and left the 489-page `00_memory.wat`, gates, `plants4.mjs` and pins on `scaffold/s5`;
   and `a1e2dd82`'s `src/` differs from `65e35171`'s in twelve of the sixteen files, in code in
   `00_memory.wat`, `60_walk3.wat` and `70_acuity3.wat`, which reads `$V3P_BITS` from a later
   tier's `62_table3p.wat`, so those sixteen files do not assemble alone. This forks the S0 to S4
   kernel and not the latest certified lanes kernel that `CLAUDE.md` ("Kernel and referee")
   names, the S1X family (`LANDING_INVENTORY.md:36-39`): the contract forces it (M9 reads
   `489 489`, and §2 puts S5 on pages 486 to 488), and a tier rebuilt from a fork of its own as
   its own module has precedent in `kernel_h5.wasm` and `kernel_h5e.wasm`, both from
   `src_fork499/` (`LANDING_INVENTORY.md:214-215`). `kernel_s5.wasm` joins later by digest as its
   own module and needs nothing from `kernel.wasm`'s pages. `kernel.wasm` at `a1e2dd82` holds
   nothing in `[0x1E60000, 0x1E90000)`; `LANDING_INVENTORY.md`'s page map (`:32-43`) starts at
   page 497 and records neither S5's pages 486 to 488 nor S1R's from 489, so S5's pages are
   written into that map in a commit of its own. Seen: `65e35171`'s sixteen files built by
   `build.sh` with wasm-tools 1.264.0 give 105,253 bytes, sha256
   `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`, 0 imports,
   `(memory 489 489)`, valid under `build.sh`'s flags: the `kernel.wasm` committed at `65e35171`
   (the `kernel.wasm` line of its `pins2.sha256`, `pins3.sha256` and `pins4.sha256`). In it the
   highest data end is `0x1E34840`, the highest region global is `$MARKS4` at `0x1E54000`, no
   `i32.const` lies in `[0x1E60000, 0x1E90000)`, none of its 84 exports starts `m_`, and none of
   item 2's names exists.
2. **Gate M9 on `kernel_s5.wasm`.** The block appended to `src_s5/00_memory.wat`, after the
   file's last line, holds only `(global $NAME i32 (i32.const …))` lines and `;;` comments, with
   these names and values: `$HEAD0` 0 (`WAT_STYLE.md` A3); `$CONST5` `0x1E60000`, `$SPECIES5`
   `0x1E60040`, `$TERM5` `0x1E600C0`, `$SCENE0` `0x1E61000`, `$SCENE1` `0x1E66000`, `$R5`
   `0x1E70000`, `$V5` `0x1E73000`, `$F5` `0x1E76000`, `$RELV5` `0x1E79000`, `$MOL5` `0x1E7C000`,
   `$ELEM5` `0x1E7E000`, `$VB5` `0x1E7F000`, `$CAND5` `0x1E82000`, `$ORDER5` `0x1E84000`, `$ROW5`
   `0x1E85000`, `$DEG5` `0x1E86000`, `$MARKS5` `0x1E87000` (§1B and §2); and `$SCR5` `0x1E8F800`
   (Amendment 1 item 1). The kernel author and the gates author write at the same time from this
   contract, so these names bind both. The block contains no `(memory `, in code or in a comment,
   so `(memory (export "memory") 489 489)`, which `plants4.mjs:54` edits and needs exactly once
   (`plants4.mjs:63-64`), occurs once in the file. **M9 reads:** no imports; 489 pages before and
   after every script; each name above, read from the built module, equal to its value, and then
   every region of S0 to S5, `$SCR5` included, pairwise disjoint and inside `0x1E90000`, with
   §2's referee row kept as well (a base moved to another free place passes disjointness and
   fails the equality); the validator flags of `build.sh`; the fork base: the fifteen files of
   `src_s5/` other than `00_memory.wat` equal to `65e35171`'s byte for byte, and
   `src_s5/00_memory.wat` equal to `65e35171`'s over that file's length, which also holds the
   declared `489 489` (S0's to S4's page checks read `buffer.byteLength`, as `gate4.mjs:67` and
   `:369-370` at `65e35171` do, never the declared maximum); and S0's to S4's gates and plants
   green on `kernel_s5.wasm` and convicting their plants on its planted copies, each gate in its
   own process and so on a fresh module instance. Those gates and plants are as committed at
   `65e35171` (`gate.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate4.mjs`, `plants.sh`,
   `plants2.mjs`, `plants3.mjs`, `plants3n.mjs`, `plants4.mjs`, `pins2.json` to `pins4.json`),
   and are `a1e2dd82`'s but for the six page lines §2 names; the page-check amendment §2 calls
   for is `4b735994` and is not made again. `pins.json` is in no commit
   (`engine/kernel/.gitignore:2` ignores it): it is the file `examples/pin.rs:114-115` writes,
   checked against the `pins.json` line of `pins.sha256` at `65e35171`,
   `bf71fa38ee54a09e27998a794ab62bde266299f1c7e9a4c77e63c88d0909aa7c`. That file's `kernel.wasm`
   line (`e8d220ed…`) is stale (`LANDING_INVENTORY.md:24`) and is not read, and no `pins*.sha256`
   kernel line applies to `kernel_s5.wasm`. Seen, on the fork base of item 1 with those files and
   with `pins.json` written by `65e35171`'s `examples/pin.rs` (its sha256 the `pins.sha256`
   line), each gate in its own process, Node 22.23.5, wasm-tools 1.264.0: `gate.mjs` 9/9,
   `gate2.mjs` 8/8, `gate3.mjs` 9/9, `gate3n.mjs` 7/7, `gate4.mjs` 8/8; `plants.sh` 10 of 10 red
   as named, `plants2.mjs` 9/9, `plants3.mjs` 11/11, `plants3n.mjs` 8/8, `plants4.mjs` 15/15.
   `4b735994` recorded the gates and S4's plants at 489 pages; S0's to S3's plants at 489 pages
   are recorded here first, so an M9 red on `kernel_s5.wasm` is read against a green fork base.
3. **§8 (a) and M0's two runs.** M0 is read from a release and a debug run of each of its
   commands, `cargo test --release` and `cargo test`, of `-p holon-kernel-ref --test kernel5_ref`
   (M0 (a), (c) to (f)) and of `-p holon-render --test tip3p` (M0 (b)); `SCAFFOLD.md:510` names
   the debug run only. M0 (a) is read in the release run only, the profile the exporter names
   (`examples/export_water_slab.rs:6`); M0 (b) to (f) are read in both. A difference under debug
   alone in M0 (c) is branch (b)'s, never branch (a)'s. Once branch (b) fires, M0 (c) under debug
   compares `Mirror` on the release constants with a debug `WaterMd`; how M0 is then read is
   named by branch (b)'s own amendment, not here. `pin5` writes CONST5 under `--release`, §1's
   "the build that produced the record". M0 (a) compares lines 2 to 146 (Amendment 1 item 4), and
   `SCAFFOLD.md`'s M0 row and branch (a), which say "lines 2 to 145", read the same. Seen: the
   exporter's statements at `aca0c750` (`tip3p.rs`, the exporter and the record unchanged since
   `d57e4bc1`), built `--release` by rustc 1.95.0 (`engine/rust-toolchain.toml`) on x86-64 Linux
   with glibc 2.39, reprint lines 2 to 146 byte for byte, and line 1 byte for byte with the one
   token exchanged (one occurrence; 21,180 bytes against the record's 21,175); with the token
   restored the file's sha256 is the record's,
   `8cc0b4686c312b3f76d78b68add9168aa70abd6f102a64ccb32c5a1b0f19376f`. That run is the exporter's
   and not M0 (a), which `tests/kernel5_ref.rs` holds; branch (a) is read when M0 runs.
4. **§1 and §8 (d), the force array.** §1's assertion (`WaterMd::lattice`'s `r`, `v`, `f`, `epot`
   by bits) and M0 (d) stand as written. `WaterMd`'s field `f` is private (`tip3p.rs:69`) and no
   public function of `tip3p.rs` returns it; it was so when §1 was written (`tip3p.rs` last
   changed at `d57e4bc1`, an ancestor of the stake `a148983e`). The referee reads it through one
   read-only accessor, `pub fn site_forces(&self) -> &[[f64; 3]]` returning `&self.f`, in an
   `impl WaterMd` block appended after the file's last line (`tip3p.rs:501`) and committed alone
   before any S5 file. That moves no line the contract cites, and nothing pins `tip3p.rs` by
   digest (`standard/registry/ladder.water.json:14` names it, with no hash); M0 (a) and (b) run
   on the tree that holds it. `pins5.json` also carries the FNV-1a 64 of `F5` `[0, 72·n)` after
   every `m_init` that returns 1 and after the last call of every script, and gate M1 compares
   the kernel's with it. That pin adds to M1, the link between the kernel and `Mirror`; it
   replaces nothing in M0 (d), the link between `Mirror` and `WaterMd`.
5. **§9, the rewritten tables.** The referee writes them and the gate computes none of their
   values: `pins5.json` carries, as bytes, CONST5 `[64, 704)` (SPECIES5 and TERM5) of `rows5`'s
   rewritten table, which `wall5b` also uses, and of M2's three refused tables (the COULOMB_SF
   `p1` and LJ_SF `p2` differing; two COULOMB_SF rows; no BATH row). The gate writes those 640
   bytes into a fresh instance's CONST5 before `m_init` and writes nothing else into the tables.
   `rows5`'s `x6`, `x12` (`σ = 3.0`, `RC = 5.5`) are formed as `tip3p.rs:308` forms its own,
   `powi` on constant operands, in the `--release` build that writes CONST5. `rows5` pins the
   state digest after every step, as §9's "by bits after every step" asks.
6. **§9, the call sequences and the reads with no getter.** M1 compares after every call, so the
   calls bind `pin5.rs` and `gate5.mjs` alike. `quench5`'s "after every 1 000 steps" is
   `m_run(dt, tau, 1000)` called 6, 5 and 8 times with `(0.0005, 0.01)`, `(0.001, 0.1)` and
   `(0.0025, 0.5)`, pinned after each call; each call sets the bath to the same values, so the
   arithmetic is that of §9's three calls. `framed5`'s `m_set_bath(0, …)` is
   `m_set_bath(0, 300.0, 0.5)`, and its `cz` is formed from R5 after the second `m_init`: the 144
   oxygen `z` summed from 0.0 in ascending molecule order, then divided by 144.0. Values §6 gives
   no getter are read from memory: `floor5` and `ceil5` (`quench5`'s line 2) at header bytes 656
   and 664, `asum5` and `bsum5` at 896 and 904, the ledger's rows at `$LEDGER = 0x10000` (32
   bytes a row, `SPEC.md` §3) and `ledger_count` at byte 60. The referee's completeness assertion
   (line 85) is held by a shadow list inside `Mirror` kept by `WaterMd`'s own rule
   (`tip3p.rs:246-258`, `:299-302`): listed after init's SHAKE; relisted at a force pass when
   some oxygen's squared displacement since the listing exceeds `(0.5·SKIN)²`, `SKIN = 1.6`
   (`tip3p.rs:42`); holding the pairs `i < j` whose oxygens lie inside `R_MOL + SKIN` by the
   minimum image, `R_MOL` as §1B forms it. On the three `WaterMd` runs it is also read against
   `WaterMd::pair_list()` (`tip3p.rs:261`).
7. **`SCAFFOLD.md` §15.4's plant lists against its gate rows; the research lead's ruling is
   owed.** The rule (`SCAFFOLD.md:525`) is that each plant turns its first-named gate red and no
   gate outside its list. The gate rows turn gates red that the lists leave out: M1 reads every
   pinned value of the eight scripts (`:515`), `wall5b` and `rows5` among them, and the marks
   digests of `framed5` and `fence5` (§9); M11 reads `wall5b` and `rows5` by bits after every
   step (`:522`), and `rows5` pins `epot` at every step (§9). The reds outside each list:
   - M11, as `rows5` runs the planted code: `$m_round` as `f64.trunc` (`:529`), SHAKE's stop at
     `1e-9` (`:530`), SHAKE's second correction over `MASS[a]` (`:531`), SCENE1's row 143
     (`:533`: `rows5`'s `m_init(1, fnv1)` is refused), Coulomb's `1.0/RC` dropped (`:534`: `epot`
     alone changes), `flj_c` from `x6` alone (`:535`) and the kick `f·(a·dt)` (`:542`); and the
     bath's `lambda` (`:537`) when one of `rows5`'s 64 steps rounds differently, at one step in
     514 over its temperatures (f64 arithmetic in Node at `dt/τ = 0.0025/0.3` on a uniform grid
     of 2,000,000 temperatures from 280 to 305 K).
   - M1, as `rows5`, `wall5b` or the marks digests carry the plant: `SIGMA`, `EPSILON` and `T0`
     from their literals (`:539-540`), `K_WALL` from 40.0 (`:541`), the DECLARED bit cleared
     (`:559`; S4's matching plant lists its bits gate, `:432`).
   - M6: the cell edge `L/4.0` (`:545`: the fence's oxygens at x = 7.2 and 11.6 fall in `ix` 1
     and 2, so its element is never born); the layer posting every step (`:558`: `fence5`'s 56
     framed steps post more than the four rows M6 reads); the H charge read from the O row
     (`:538`), by arithmetic: the fence pair's shifted-force Coulomb on B along x is
     264.27 kJ/mol/Å against the contract's 4.55, and rigid translation at `dt = 0.0025` ps
     carries A to x = 5.580 Å and B to 13.220 Å in the 24 steps before the third close, out of
     the cell `[6.2103, 12.4207)` (7.154 and 11.646 with the contract's charges; `Math.sin`,
     rotation left out: a scale, not a pin).
   - M4 for the same plant (`:538`), by arithmetic: on `data/water_slab.txt`'s sites the pair
     energy goes from −4,463.5 to +366,945 kJ/mol, 2,579 kJ/mol a molecule against
     `3·K_B·T` = 7.48 kJ/mol at 300 K, so `slab5(1)`'s mean temperature is not within 8 K of 300
     (`Math.sqrt`, the file's sites before SHAKE: a scale).
   - M3 and M11 for `MOL5` placed over `VB5` (`:562`), and M4, M6 and M7 read its runs with a
     wrong kick: §3's step writes `VB5 ← V5` and its kick reads `coarse` in every step
     (lines 124 and 125), so from the first step every script's kick reads velocity bytes as
     coarse flags, nonzero from the start in `quench5` and `rows5`.
   - Plant `:549` (member `i`'s `RELV` on member `g − 1 − i`'s sites) leaves its first-named gate
     M6 green: the sites that trade `RELV` have equal masses and share the element's velocity, so
     `q2 = −q1` to rounding, and every count M6 reads is unchanged: by arithmetic the trade turns
     A's and B's parting, 1.906 Å/ps each, into a closing and moves each oxygen's x by at most
     0.151 Å over the 16 steps after it, against at least 0.646 Å to a face of the cell and
     1.019 Å to a face of the frame's box (shifted-force Coulomb alone, rigid translation,
     `Math.sin`: a scale). M1 sees it.

   `plants5.mjs` is written after the research lead rules, in a commit of its own, whether each
   list gains the gates above or the rule changes, and which gate `:549` names first.
