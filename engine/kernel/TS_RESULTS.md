# TS results: the two-sector walk's tier, built in SPEC_TS's steps

Contract `SPEC_TS.md` (frozen at `8b8c76ff`, committed alone before any fragment; the reviewed draft and its blind review at
`7c492d61`). Base `origin/kernel/s1x-build` at `6f8d6801`. Each step is certified before the next. In progress.

## Step 1: the frozen crates (TSG2 (0), TP11)

`engine/kernel/frozen/two_sector1/`: crate 1 `closure` (`frame`, `held_reads`, `one_read` verbatim at `8f96b5c4`), crate 2
`baryo` (`lib.rs`, `json.rs`, `walk.rs`, `two_sector.rs` and five examples verbatim at `9d2bfc20`, `one_read1_baryo.rs` at
`8f96b5c4`), crate 3 `spans` (the four bound spans verbatim, then `pub fn` wrappers). `DIGESTS` lists every file and span;
`bound/` holds the build files. Each crate has its own `[workspace]`; `kernel/frozen/two_sector1` is in the engine's `exclude`.

| gate | read |
|---|---|
| TSG2 (0) | GREEN (`gate_ts/tsg2_0.sh`): all 18 file digests equal to `git show <commit>:<path>` and to SPEC_TS section 1; all 4 spans equal to their source lines; `frame_sixteen` (23 lines), `frame_words` (32), `dilated_read` (20), `frame_derive` (16) reprint their records byte for byte, and `two_sector_walk 0` reprints TABLE 0's block (31 lines, `TWO_SECTOR_WALK.md` lines 16 to 46 at `bf1f0369`) byte for byte. glibc 2.39 (Ubuntu 2.39-0ubuntu8.12), rustc 1.95.0 |
| TP11 | caught (`gate_ts/plants_step1.sh`): one character of `one_read.rs` changed in a copy; its digest DIFFERS and TSG2 (0) is red |
