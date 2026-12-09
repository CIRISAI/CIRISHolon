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
