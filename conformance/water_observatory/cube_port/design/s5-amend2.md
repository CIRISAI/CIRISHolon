## Amendment 2, before the first S5 run (2026-12-21)

Written before any S5 fragment, referee file, pin or gate exists. Seen before it: only the M0 (a)
check of item 2 and the fork base's digest of item 1. Nothing of S5 has run. Each item is a place
where the contract above is silent or no longer matches the tree; the reading here binds, and no
base, offset, name, export or operation order of §1 to §9 changes.

1. **The module (§1 to §9, gate M9).** S5a is built as its own module,
   `engine/kernel/kernel_s5.wasm`, from `engine/kernel/src_s5/` by `engine/kernel/build_s5.sh`,
   which calls `build.sh`. `src_s5/` holds the sixteen files of `engine/kernel/src/` at `65e35171`,
   byte for byte (S0 to S4 on pages 0 to 485, `(memory (export "memory") 489 489)` and the page
   checks at 489 from the page-check amendment `4b735994`), with S5's globals appended at the end
   of `src_s5/00_memory.wat`, then `src_s5/99_water5.wat` and `src_s5/9a_table5.wat` (written by
   `examples/pin5.rs`). Read `src_s5/` for `src/` in the header paragraph, §1 and §2, and
   `kernel_s5.wasm` for "the joined kernel" in gate M9. Why: `kernel.wasm` at HEAD is
   `(memory 1786 1786)` (`src/00_memory.wat:64`), with S1R's header at `0x1E90000`, directly above
   S5's last region (`SPEC_S1R.md` §3); the merge `b6bc48ad` kept main's page layout and left the
   489-page `00_memory.wat`, gates, `plants4.mjs` and pins on `scaffold/s5`; HEAD's `src/` differs
   from `65e35171`'s in twelve of the sixteen files, and in code in `00_memory.wat`,
   `60_walk3.wat` and `70_acuity3.wat`, which reads `$V3P_BITS` from a later tier's
   `62_table3p.wat`, so HEAD's sixteen files do not assemble alone. Seen: `65e35171`'s sixteen
   files built by `build.sh` with wasm-tools 1.264.0 give 105,253 bytes, sha256
   `63b2e2fd0bae39730cf0bd20db5be8b672f042e4cd9e9fd15b27a6ee206baaae`, the `kernel.wasm`
   committed at `65e35171` (its `pins2.sha256` and `pins4.sha256`). Pages 486 to 488 stay unused
   in `kernel.wasm`, so the later join, by digest (`CLAUDE.md`, "Kernel and referee"), moves no
   S5 base.
   **M9 reads:** no imports; 489 pages before and after every script; every region of S0 to S5,
   `$SCR5` included, pairwise disjoint and inside `0x1E90000`, with S5's bases read from the built
   module's globals; the validator flags of `build.sh`; and S0's to S4's gates and plants as
   committed at `65e35171` (`gate.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate4.mjs`,
   `plants.sh`, `plants2.mjs`, `plants3.mjs`, `plants3n.mjs`, `plants4.mjs`, with `pins.json` to
   `pins4.json`) green on `kernel_s5.wasm` and convicting their plants on its planted copies, each
   gate in its own process and so on a fresh module instance. Those files are HEAD's but for the
   six page lines §2 names. The page-check amendment §2 calls for is `4b735994`; it is not made
   again.
2. **§8 (a), the profile.** M0 (a) is read under `--release`, the profile the exporter names
   (`examples/export_water_slab.rs:6`), and only there. A difference under debug alone, in M0 (c)
   or in the `epot` of M0 (d) (`from_sites` evaluates the forces, `tip3p.rs:126`), is branch
   (b)'s, never branch (a)'s or (d)'s; `pin5` writes CONST5 under `--release`. M0 (a) compares
   lines 2 to 146 (Amendment 1 item 4); `SCAFFOLD.md`'s M0 row and branch (a), which say "lines 2
   to 145", read the same. Seen: the exporter's statements at HEAD `aca0c750` (`tip3p.rs`, the
   exporter and the record unchanged since `d57e4bc1`), built `--release` by rustc 1.95.0
   (`engine/rust-toolchain.toml`) on x86-64 Linux with glibc 2.39, reprint lines 2 to 146 byte
   for byte, and line 1 byte for byte with the one token exchanged; with the token restored the
   file's sha256 is the record's,
   `8cc0b4686c312b3f76d78b68add9168aa70abd6f102a64ccb32c5a1b0f19376f`. Branch (a) does not fire.
3. **§1 and §8 (d), the force array.** `WaterMd`'s field `f` is private (`tip3p.rs:69`) and
   `tip3p.rs` is not edited, so the referee compares `WaterMd` after init through `r`, `v` and
   `epot`, and its force through the step that follows, whose kick reads it (M0 (c)). `Mirror`'s
   `F5` is pinned instead: `pins5.json` carries the FNV-1a 64 of `F5` `[0, 72·n)` after every
   `m_init` that returns 1 and after the last call of every script, and gate M1 compares the
   kernel's with it.
4. **§9, the rewritten tables.** The referee writes them and the gate computes none of their
   values: `pins5.json` carries, as bytes, CONST5 `[64, 704)` (SPECIES5 and TERM5) of `rows5`'s
   rewritten table, which `wall5b` also uses, and of M2's three refused tables (the COULOMB_SF
   `p1` and LJ_SF `p2` differing; two COULOMB_SF rows; no BATH row). The gate writes those 640
   bytes into a fresh instance's CONST5 before `m_init` and writes nothing else into the tables.
   `rows5`'s `x6`, `x12` (`σ = 3.0`, `RC = 5.5`) are formed as `tip3p.rs:308` forms its own,
   `powi` on constant operands, in the `--release` build that writes CONST5. `rows5` pins the
   state digest after every step, as §9's "by bits after every step" asks.
