# TURN-ONE-2, amendment 1: the run branch is made from TURN-ONE-1's run branch

2026-12-15. Committed alone, after the freeze (`be0fad90`) and before any instrument code, gate or read.

## What was seen

The frozen stake (section 3, "The run branch") merges `unify/turn-spread1-run` at `72bd4a86` into `unify/turn-one2`
(made from `origin/main` at `d230efc8`), alone, before any instrument code. The merge stops on conflicts in ten engine
files: `engine/crates/holon-closure/src/lib.rs`, `engine/kernel/gate.mjs`, `gate1r.mjs`, `gate2.mjs`, `gate3.mjs`,
`gate3n.mjs`, `gate3p.mjs`, `gate4.mjs`, `gatel1.mjs`, `engine/kernel/kernel.wasm`, among others in `engine/kernel/`. The
two histories diverged in `engine/` (59 files of `holon-kernel-ref` alone differ). TURN-ONE-1's referee stage depends on
`walkr` and `mr1_frozen` as they stand on its run branch. The merge was aborted. Nothing else was done.

## The amendment

The run is made on `unify/turn-one2-run`, made from `unify/turn-spread1-run` at `72bd4a86`. TURN-ONE-1 ran the same way
(stake on `unify/turn-spread1`, run on `unify/turn-spread1-run`). Its first commit copies `TURN_ONE2_STAKE.md`,
`turn_one2_prefreeze/` and this amendment byte for byte from `unify/turn-one2`, alone. The instrument, the referee stage
at `ae2e4cfc`, the form, the host, the kernel and runner digests, and every gate, plant, branch and bar stand as frozen.
