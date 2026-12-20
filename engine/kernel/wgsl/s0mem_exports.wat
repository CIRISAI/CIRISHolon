;; wgsl/s0mem_exports.wat -- SPEC_WGSL amendment 2, G-W-MEM's gate build: src/*.wat plus this file, which adds exports and
;; nothing else. Joined after src/*.wat only by gate_mem.mjs; never part of kernel.wasm.
(export "g_step_fine" (func $step_fine))
(export "g_coarsen" (func $coarsen))
(export "g_refine" (func $refine))
(export "g_allocate" (func $allocate))
(export "g_norm_fine" (func $norm_fine))
(export "g_m2_fine" (func $m2_fine))
(export "g_reach_fine" (func $reach_fine))
