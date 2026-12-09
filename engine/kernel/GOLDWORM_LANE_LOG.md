# Lane GW log (SPEC_GOLDWORM.md, section 17)

One line per step: date, step, commit, result in numbers.

- 2026-12-08, step 1, `fe0e288c`: the referee; GW-SM (referee half), GW2, GW-RD EXACT (0 of 36,864 keys, 0 of 991,232
  logits, 0 of 6,656 norm inputs, 0 of 4,096 width-3 axes differ); GW0 red on its symbol clause only (0 definitions of
  `core_buf`, `init`, `reset`, `step` in each referee example). Plants GWP1r, GWP10 (GW0), GWP13 (GW2), GWP12r (GW-RD)
  caught. `S32` sha256 `3068d47c...a755`.
- 2026-12-08, `2a134f2d`: RATCHET's independent `S32` (same sha256, no shared code) and its native (`S32`, `T2`) logits
  sha256 `be3b9838...3c41`, recorded before any pin.
- 2026-12-09, ruling 1, `32329c37`: `conformance/omega/GOLDWORM_RULING1.md` committed alone (audit ADMITTED after one
  wording fix: the plant's sector line reads "Nonzero in").
- 2026-12-09, ruling 1 rerun (job `104918-476c82`, rc 0): GW0 EXACT, every digest row and the six-line diff equal, each of
  the four symbols defined 0 times (at most once) in `gategw_ref`, `gwcore`, `pingw`. Plant GW0-step (a copy of `gwcore.rs`
  with a second `#[no_mangle] fn step`) caught: the link refuses it, `rust-lld: error: duplicate symbol: step`. Step 1's
  gates are green on every row.
- 2026-12-09, step 2 (job `105244-fafef2`, rc 0): GW3 on R-N, R-W, H-R EXACT, 16 of 16 `gw-logits` pins equal by sha256
  (3,817,472 logits); RATCHET's `wasm_vs_native.mjs` `"bit_differences":0` on 20 of 20 runs; `T4` tail equals `T1` head on
  every producer and core; RATCHET's posted `S32`/`T2` digest `be3b9838...3c41` equal. GWP10 caught (16 of 16 pins differ).
  H-R's `pinsgw.json` and `pinsgw.sha256` written. Record: `gate_gw/STEP2_RECORD.md`.
- 2026-12-09, step 3, merge `5f126445`: `kernel/ripples-lanes` at `4978dce7` merged (one conflict, `holon-unify/src/lib.rs`,
  both sides' modules kept); `01_splitmix.wat` arrives from lane D.
- 2026-12-09, step 3 in progress, banked at `refs/bank/2026-12-09/kernel/goldworm` (`cc17efd2`), not gated, off the branch:
  `src/g0_goldworm.wat` (the six primitives, GW's functions, section 6's exports), `00_memory.wat` at `(memory 1206 1206)`
  with `$HEADGW = 0x4360000`, `src/00_memory_gw.wat` (126 pages, `$HEADGW = 0x10000`), `build.sh` leaving
  `00_memory_gw.wat` out of the joined build, `build_gw.sh`, `gategw.mjs` (GW1 on every pin, the kernel halves of GW4, GW5,
  GW-SM). The joined module parses and validates (233,201 bytes, 0 imports); no gate has run on it.
- 2026-12-09: disk at 29 GB free when GW1's first trial was submitted, then 28 GB (the floor is 30 GB; this lane's data is
  55 MB, other lines are writing). The scheduler held the trial on its own disk floor; it never started and was withdrawn
  (PID 2850329). Owed next on step 3, once disk is above 30 GB: GW1 on H-W and H-S, the page-count scripts to 1206, every
  certified lane's pins regenerated (GW4), `gw4.sh` (the instruction list), `plantsgw.mjs` (GWP1 to GWP4, GWP3b, GWP7, GWP9,
  GWP12), the device runs of step 4.

- 2026-12-09: the BLOCKED status above was lifted: disk back to 38 GB (the lead cleared other lines' build caches); the line
  resumed at step 3's GW1.
- 2026-12-09, step 3, `65953260` (jobs `115215-9ee831` and `121119-b708db`, rc 0): GW1 EXACT on H-W and H-S (61 rows each,
  0 red); GW3 on H-W, H-S: 16 of 16 pins equal to R-N, R-W, H-R; GW5 34 of 34 refuse rows, overflow refused at 65; GW-SM kernel
  half; GW4 EXACT (module: 0 imports, 0 `memory.grow`, 1206 and 126 pages, 1,866 instructions on the list; earlier lanes: 21
  pin files byte-identical, 0 changed in git, every earlier gate green or in its recorded state). Plants GWP1, GWP2, GWP3,
  GWP3b, GWP4, GWP7a, GWP7b, GWP9, GWP12 caught. Record: `gate_gw/STEP3_RECORD.md`.
