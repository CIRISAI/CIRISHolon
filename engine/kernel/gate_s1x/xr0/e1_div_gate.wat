;; e1_div_gate.wat -- SPEC_S1X amendment 3, gate XR0r. GATE BUILD ONLY: joined to a copy of src/ by gate_s1x/xr0.mjs. k = 0:
;; f64.div of the constant 1.0 by x (the form NVVM emits as rcp.rn.f64); k = 1: f64.div x y.
(func $xr_div (param $x f64) (param $y f64) (param $k i32) (result f64)
  (if (result f64) (local.get $k)
    (then (f64.div (local.get $x) (local.get $y)))
    (else (f64.div (f64.const 1.0) (local.get $x)))))
(func (export "xr_div") (param $x f64) (param $y f64) (param $k i32) (result f64)
  (call $xr_div (local.get $x) (local.get $y) (local.get $k)))
