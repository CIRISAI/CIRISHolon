;; e0_slot_gate.wat -- SPEC_S1X amendment 2, gate XR0 (the slot row's own bits). GATE BUILD ONLY: joined to a copy of src/ by
;; gate_s1x/xr0.mjs, never to the shipped kernel. One leaf exercises every load and store form lane R's fragment uses, at the
;; address $s + $e that the leaf computes: f64 at offsets 0 .. 56, i32 at 0 .. 36, and a read-modify-write (+=).
;; op: 0 f64.load; 1 f64.store; 2..8 f64.load offset=8..56; 9..15 f64.store offset=8..56; 16 i32.load; 17 i32.store;
;;     18..26 i32.load offset=4..36; 27..35 i32.store offset=4..36; 36 f64 += v. A load returns the value (i32 as f64.convert_i32_s);
;;     a store returns v (f64) or +0.
(func $x0_op (param $s i32) (param $op i32) (param $e i32) (param $v f64) (param $iv i32) (result f64)
  (local $a i32)
  (local.set $a (i32.add (local.get $s) (local.get $e)))
  (block $b36 (block $b35 (block $b34 (block $b33 (block $b32 (block $b31 (block $b30 (block $b29 (block $b28 (block $b27
  (block $b26 (block $b25 (block $b24 (block $b23 (block $b22 (block $b21 (block $b20 (block $b19 (block $b18 (block $b17
  (block $b16 (block $b15 (block $b14 (block $b13 (block $b12 (block $b11 (block $b10 (block $b9 (block $b8 (block $b7
  (block $b6 (block $b5 (block $b4 (block $b3 (block $b2 (block $b1 (block $b0
    (br_table $b0 $b1 $b2 $b3 $b4 $b5 $b6 $b7 $b8 $b9 $b10 $b11 $b12 $b13 $b14 $b15 $b16 $b17 $b18 $b19 $b20 $b21 $b22 $b23 $b24
              $b25 $b26 $b27 $b28 $b29 $b30 $b31 $b32 $b33 $b34 $b35 $b36 $b36 (local.get $op)))
    (return (f64.load (local.get $a))))
    (f64.store (local.get $a) (local.get $v)) (return (local.get $v)))
    (return (f64.load offset=8 (local.get $a))))
    (return (f64.load offset=16 (local.get $a))))
    (return (f64.load offset=24 (local.get $a))))
    (return (f64.load offset=32 (local.get $a))))
    (return (f64.load offset=40 (local.get $a))))
    (return (f64.load offset=48 (local.get $a))))
    (return (f64.load offset=56 (local.get $a))))
    (f64.store offset=8 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=16 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=24 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=32 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=40 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=48 (local.get $a) (local.get $v)) (return (local.get $v)))
    (f64.store offset=56 (local.get $a) (local.get $v)) (return (local.get $v)))
    (return (f64.convert_i32_s (i32.load (local.get $a)))))
    (i32.store (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (return (f64.convert_i32_s (i32.load offset=4 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=8 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=12 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=16 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=20 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=24 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=28 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=32 (local.get $a)))))
    (return (f64.convert_i32_s (i32.load offset=36 (local.get $a)))))
    (i32.store offset=4 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=8 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=12 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=16 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=20 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=24 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=28 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=32 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
    (i32.store offset=36 (local.get $a) (local.get $iv)) (return (f64.const 0.0)))
  ;; 36: += (as the read's contractions)
  (f64.store (local.get $a) (f64.add (f64.load (local.get $a)) (local.get $v)))
  (f64.load (local.get $a)))
(func (export "x0_op") (param $op i32) (param $e i32) (param $v f64) (param $iv i32) (result f64)
  (call $x0_op (i32.const 0x1FC0000) (local.get $op) (local.get $e) (local.get $v) (local.get $iv)))
