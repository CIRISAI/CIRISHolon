;; gate_s1x/step1_exports.wat -- SPEC_S1X section 10 step 1: the gate build adds exports and nothing else.
;; Joined after src/*.wat only by gate_s1x/step1.mjs; never part of kernel.wasm.
;; $atan (S0, 30_coarse.wat) is exported as it stands. l1_sin and l1_cos are already exports of b0_loop1.wat.
;; The two one-instruction leaves of step 1: f64.sqrt and f64.div.
(export "g_atan" (func $atan))
(func $g_sqrt (export "g_sqrt") (param $x f64) (result f64)
  (f64.sqrt (local.get $x)))
(func $g_div (export "g_div") (param $x f64) (param $y f64) (result f64)
  (f64.div (local.get $x) (local.get $y)))
