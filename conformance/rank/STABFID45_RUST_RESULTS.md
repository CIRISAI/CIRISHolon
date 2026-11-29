# STABFID-45 — Rust verification of record (addendum to `STABFID45_RESULTS.md`)

*Per `STABFID45_AMENDMENT_2.md` (`847424e`). Verifier of record: `engine/crates/holon/src/stabfid.rs` and
`engine/crates/holon/examples/stabfid45_verify.rs`, commit `3e4ac59`. Driver: `stabfid45_rust_verify.sh`; output:
`stabfid45_rust.log` (run at `3e4ac59`; the script and the two probe files were uncommitted at that moment and are
committed unchanged in the next commit). Run 1 (Python, `383cb31`) stays on the record.*

| gate | Rust result | agrees with run 1 (Python) |
|---|---|---|
| G1 witnesses, `7/7` | all CERTIFIED (`n` applied Pauli generators, independence, commutation, plus the engine's `Stab::recognize_gi`); overlaps `1/2`, `729/4096`, `81/512`, `9/64`, `625/4096`, `25/128`, **`1/4`**; every claim equal | yes, identical |
| G2 method A, `K_5^(3)` | `F = 1/2` over `2,423,520` states; sector `k = 5`: `25/64`; real only: `146,880` states, `1/2` | yes (method B stays Python-only) |
| G3-real, to `n = 6` | `|CCZ>`: `1080` / `9/16`; `K_4`: `36,720` / `9/16`; `K_5`: `1/2` all and real; `CCZ⊗CCZ`: `315,057,600` states, `81/256` (`28.9 s`) | yes |
| G3-half per task | `64/64` at `n = 9` and `64/64` at `n = 10` (probe files regenerated with seed `45`, byte-identical to run 1's) | yes |
| P2a / P3 | `6/6` corrupted-target overlaps `!=` claim; sign-flip, times-`i`, doubled all rejected on all `6`; `|CCZ>` rejected | yes |
| orbit table | `34` / `11` classes, totals `1024` / `64`, identical to the device's table | yes |
| `|S_n|` identity | `n = 1..10` EQUAL | yes |

Engine unit tests (`cargo test -p holon --lib stabfid`: `10` pass; `--release -- --ignored`: `n = 5` `2,423,520` states `F = 1/2`
and `n = 6` `81/256` pass). **No disagreement between the two verifiers on any gate; branches B9-2 and B10-3 stand, now with the
Rust as verifier of record.** Not ported, so single-method at the verifier of record: G2 method B, the quotient-sampling and
sector tests of the `.cu` programs (those are instrument runs, not verifier checks).
