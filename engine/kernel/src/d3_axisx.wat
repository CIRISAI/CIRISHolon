;; d3_axisx.wat -- SPEC_S1X amendment 6: sxr_axis(n0, n1, n2), the read's axis set in place (the instrument's Block fields n_axis and
;; sn; s_n is formed from the header where it is used). Refused, before anything is written, with block_ok = 0 or a component not
;; finite ($r_fin, as sxr_block tests the axis). On acceptance it writes the header's f64 at 40, 48, 56 and out_ok <- 0, nothing else.
(func $sxr_axis_s (param $s i32) (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (if (i32.eqz (i32.load offset=28 (local.get $s))) (then (return (call $r_refuse (local.get $s)))))
  (if (i32.eqz (i32.and (i32.and (call $r_fin (local.get $n0)) (call $r_fin (local.get $n1))) (call $r_fin (local.get $n2))))
    (then (return (call $r_refuse (local.get $s)))))
  (f64.store offset=40 (local.get $s) (local.get $n0))
  (f64.store offset=48 (local.get $s) (local.get $n1))
  (f64.store offset=56 (local.get $s) (local.get $n2))
  (i32.store offset=36 (local.get $s) (i32.const 0))
  (i32.const 1))

(func (export "sxr_axis") (param $n0 f64) (param $n1 f64) (param $n2 f64) (result i32)
  (call $sxr_axis_s (global.get $HEADR) (local.get $n0) (local.get $n1) (local.get $n2)))
