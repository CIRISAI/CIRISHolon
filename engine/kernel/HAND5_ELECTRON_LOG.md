# HAND-5 electron: the log

Branch `hand1/h5-electron`, worktree `.claude/wt-h5e`. Contract `engine/kernel/SPEC_HAND5_ELECTRON.md` (acdf883a).

## State at this commit

1. **Contract**: committed alone, acdf883a.
2. **Rust instrument** `engine/crates/holon-unify/src/hand5e.rs` (the chain of factors, four runs, closed form, readout `Q`,
   steps, frame Ward, time-domain reference `sigma_ref_w`, Route R's `g_all` re-stated as `route_r_g`) and its checks
   `examples/hand5e_checks.rs` (H5E-G2, G3, G4, G5, G6, G9, the referee's plants): **written, not yet compiled**. The
   first `cargo build` waited in the scheduler's queue and was stopped when the disk fell under 35 GB (stop rule).
3. **Bit referee** `engine/crates/holon-kernel-ref/src/h5e.rs` and pin writer `examples/pin_h5e.rs`: written, not compiled.
   L2's referee `beat2.rs` brought verbatim from `hand1/kernel-lane` (sha256 e89e29c5...), registered in `lib.rs`.
4. **WAT fragment** `engine/kernel/h5e/f0_h5e.wat` with `h5e/00_memory.wat` (502 pages, `$HEADL2`), L2's `c0_beat2.wat`
   (2889e685...) and `c1_table_l2.wat` (95eb28cd...) verbatim from `hand1/kernel-lane`; `build_h5e.sh`; gate
   `gate_h5e.mjs`. Built: `kernel_h5e.wasm` sha256 `f7c744b8...`, 170,701 bytes, 0 imports, validates under the regime.
   Smoke read (scratch, not a gate): at `lam = 0` `h5e_point` equals L2's `l2_point` (Route R) to 13 printed digits at
   4 points from `|l| = 2.4e-3` to 0.73; at `lam = 0.25, 1` the point moves smoothly and the change falls toward the
   origin. Single-thread WASM: 1.1 to 1.7 ms a point (L2: 0.19 ms).

## Next

Compile `holon-unify --example hand5e_checks` and run it (G2 to G9); compile `holon-kernel-ref --example pin_h5e`, write
the pins, run `node gate_h5e.mjs` (H5E-G1(a), (b)) and `h5e/l2_gatel2.mjs` against the fork (G1(c)); then the device port.
