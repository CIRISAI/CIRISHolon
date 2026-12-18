# Lane GW, step 1: the referee and its gates (SPEC_GOLDWORM section 17)

Run 2026-12-08 through the scheduler (job `143000-3bda5e`, `bash kernel/gate_gw/step1_gates.sh`, rc 1, 114 s, peak 1.88 GB).
Logs: `logs/`. RATCHET's engine is vendored byte-identical from `git archive` of `d60123e7` (`engine/vendor/trace_engine/`).

## The gates

| gate | line | reading |
|---|---|---|
| GW-SM (referee half) | `GW-SM (referee half) EXACT` | `at(0, 1) = 0xE220A8397B1DCDAF`, `at(0, 2) = 0x6E789E6AA1B965F4`; `at(key, 1)` equals lib.rs's `splitmix(key)` on all 36,864 `gw-hash` keys |
| GW2 | `GW2 EXACT: 0 of 991232 logits differ` | `Gw::step_states` (the imported leaves, composed) against `Engine::step`, 4 cores x `T1` to `T4`, every step |
| GW-RD | `GW-RD EXACT: 0 red of 10752` | (a) the norm built on `read_axis` equals lib.rs's `ln` on all 6,656 norm inputs of `S32` and `S64` on `T2`; (b) `read_axis_f64` equals `held_reads::read_vec` on 4,096 width-3 axes with computed `n . n = 1.0` (7,386 drawn, 3,290 rejected) |
| GW0 | `GW0 RED` | every digest row equal (vendored and archived `lib.rs` `ce888a5e...`, `Cargo.toml` `1bc5d4ae...`, `trace.rs`, `wasm_vs_native.mjs`, the git object); `ab9fe183..d60123e7` touches `lib.rs` only, exactly six `fn` to `pub fn` lines. **Red on the symbol clause only:** `core_buf`, `init`, `reset`, `step` are defined 0 times in `gategw_ref`, `gwcore` and `pingw` |

**GW0's symbol clause.** The four `#[no_mangle]` functions are referenced by no referee code, and the linker drops them from
an executable; `nm` shows the referenced items (`Engine::new`, `Engine::step`, `Engine::trace`, `ln`, `splitmix`, `layout`) and
none of the four. Zero definitions is no clash. The clause as frozen ("present once in each referee binary") reads a state
the link never produces. **Owed: a ruling, committed alone before the rerun,** stating the clause as "defined at most once
in each referee binary" (what it guards: no second definition of a C symbol), with a plant that links a second
`#[no_mangle] fn step` and must turn it red.

## The plants

| plant | gate | caught |
|---|---|---|
| GWP1r (`0xBF58476D1CE4E5B9` written `...E5B8` in a copy of the vendored `lib.rs`) | GW0 | yes, the `lib.rs` digest row |
| GWP10 (`sum_dot` reversed in a copy of the vendored `lib.rs`) | GW0 | yes, the `lib.rs` digest row |
| GWP13 (block 0's MLP write added before its attention write) | GW2 | yes: `GW2 RED: 991232 of 991232 logits differ` |
| GWP12r (the read normalised in the referee's `read_axis`) | GW-RD | yes: `GW-RD RED: 5971 red of 10752` (part (a); part (b)'s axes have `a . a = 1`, where the two forms agree) |

## The paper checks and the counts (printed by the referee, committed here, before the gate that reads each plant first runs)

- GWP1: 36,782 of 36,864 terms change atom or sign (section 19: 36,782). GWP4: 18,374 of 36,864 terms carry a minus sign
  (section 19: 18,374). Units `(0, 0, 0)`: `-175 -65 -142 +45`; `(0, 1, 0)`: `-184 +175 -162 -27`; `(5, 1, 767)`:
  `-114 +141 -7 -95`, as section 19 states.
- `S32`/`T1` step-0 logits changed: GWP3 250 of 256; GWP3b 248; GWP10 251; GWP12 253. GWP12 and GWP12r: 12 of 13 step-0 norm
  means change. GWP3b: 5,453 of 9,216 `S32` codes change with the term order `3, 2, 1, 0`. Every count is nonzero.
- Checks: the read's along part equals lib.rs's `m` on 13 of 13 step-0 norm inputs; `code_form` in lib.rs's order equals
  `Engine::trace` on 9,216 of 9,216 `S32` codes.

## The core for RATCHET's native run

`S32` (`q = 32`, 192 atoms, 1,209,216 floats, little-endian f32 in `layout` order): sha256
`3068d47c9243e4250246270486f2707410cb6752ab4a8868443915012ad8a755`, written by
`engine/crates/holon-kernel-ref/examples/gwcore.rs` (`gwcore <out dir>`).

## Not taken at this step

The pins (`pingw.rs`, `pinsgw.json`, `gwdraws.bin`) are built and not run: gates come before pins, and GW0 waits on its ruling.
