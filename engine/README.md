# CIRISHolon engine (incubating in CIRISOntology)

CIRISHolon is CIRIS's AGPL-3.0-or-later dynamics engine: holons composed exactly, a separate whole-only
state, and certificate-directed refinement to the minimum viable grain for a declared macroscopic claim.

## The kernel and its referee

The scaffold is one hand-written WebAssembly kernel (`kernel/src/*.wat`, assembled to `kernel/kernel.wasm`;
core f64, f32, i32 and i64 only, no imports) in which each tier's carried state is the draw list. The Rust
crate `crates/holon-kernel-ref` is its referee and pin writer: the kernel meets the referee's pins bit for bit.
`SCAFFOLD.md` holds the plan and each step's stake; `kernel/S0_RESULTS.md` to `kernel/S4_RESULTS.md` hold the
reads.

| step | rung | gates | plants caught | kernel bytes |
|---|---|---|---|---|
| S0 | cells and photons, one axis | 9 | 10 | 5,188 |
| S1 | cells in three axes | 9 | 11 | 9,707 |
| S2 | charge and the links, with the closure rule | 8 | 9 | 72,539 |
| S3 | the nucleus, on a DECLARED table of ten rows | 7 | 8 | 74,243 |
| S4 | the atom (ACUITY-B's record; slot 0 DECLARED, slot 1 derived) | 8 | 15 | 105,253 |

## Build and run the gates

```sh
cd engine
./ci-gates.sh                      # every workspace gate, including the kernel's five
cd kernel
./build.sh                         # needs wasm-tools; prints size_bytes and imports
node gate.mjs; node gate3.mjs; node gate2.mjs; node gate3n.mjs; node gate4.mjs   # S0, S1, S2, S3, S4
bash plants.sh; node plants3.mjs; node plants2.mjs; node plants3n.mjs; node plants4.mjs   # the plants
cd ..
cargo test -q --release -p holon-kernel-ref
```

The pins are written by the referee's examples (`cargo run --release -p holon-kernel-ref --example pin`,
then `pin3`, `pin2`, `pin3n`, `pin4`); `ci-gates.sh` checks the committed pins' digests first.

## The rest of the engine

`crates/` holds the unification lane (`holon-unify`), the drawing engine (`holon-draw`), the closure and
frame crates, and the simulation cores. Core checks:

```sh
cargo test -p ciris-sim-core --features alloc
cargo check --workspace --all-targets --features alloc
```

Further reading: [`MISSION.md`](MISSION.md), [`CIRIS_HOLON_ENGINE.md`](CIRIS_HOLON_ENGINE.md),
[`SCAFFOLD.md`](SCAFFOLD.md), [`MATERIALS_AND_FRACTURE.md`](MATERIALS_AND_FRACTURE.md),
[`PRIOR_ART.md`](PRIOR_ART.md), [`H3ERE2_RESTART.md`](H3ERE2_RESTART.md).
