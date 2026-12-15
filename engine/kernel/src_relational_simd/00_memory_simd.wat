;; =====================================================================
;; 00_memory_simd.wat
;; Standalone relational SIMD kernel.
;; Fixed four-page memory. Zero imports.
;; =====================================================================

(memory (export "memory") 4 4)

(global $NMAX  i32 (i32.const 729))
(global $VMAX  i32 (i32.const 365))
(global $MAXM  i32 (i32.const 2048))

(global $HEAD  i32 (i32.const 0))
(global $CUBE  i32 (i32.const 0x0100))
(global $HITS  i32 (i32.const 0x01C0))

(global $X     i32 (i32.const 0x01000))
(global $Y     i32 (i32.const 0x02800))
(global $Z     i32 (i32.const 0x04000))

(global $R0    i32 (i32.const 0x05800))
(global $I0    i32 (i32.const 0x07000))
(global $R1    i32 (i32.const 0x08800))
(global $I1    i32 (i32.const 0x0A000))
(global $R2    i32 (i32.const 0x0B800))
(global $I2    i32 (i32.const 0x0D000))

(global $PR    i32 (i32.const 0x0E800))
(global $PI    i32 (i32.const 0x10000))

(global $PLANE i32 (i32.const 0x1800))
(global $CHAN  i32 (i32.const 0x3000))

(global $BUCKET i32 (i32.const 0x12000))
(global $NEXT   i32 (i32.const 0x13000))
(global $NODE   i32 (i32.const 0x14000))

(global $STAGE  i32 (i32.const 0x15000))
(global $STYLE  i32 (i32.const 0x15100))
(global $POINTS i32 (i32.const 0x15200))

(global $MARKS  i32 (i32.const 0x20000))

(global $MASK_A i32 (i32.const 0x4A52))
(global $MASK_B i32 (i32.const 0x318C))

(global $THETA f64
  (f64.const 0x1.0c152382d7365p-3))

(global $CENC f64
  (f64.const 0.9914448613738104))

(global $SENC f64
  (f64.const 0.13052619222005157))

(global $INVROOT27 f64
  (f64.const 0.19245008972987526))

(func (export "rs_marks_ptr") (result i32)
  (global.get $MARKS))

(func (export "rs_cube_ptr") (result i32)
  (global.get $CUBE))

(func (export "rs_contacts_ptr") (result i32)
  (global.get $HITS))

(func (export "rs_nodes_ptr") (result i32)
  (global.get $NODE))

(func (export "rs_style_ptr") (result i32)
  (global.get $STYLE))

(func (export "rs_points_ptr") (result i32)
  (global.get $POINTS))

(func (export "rs_mark_count") (result i32)
  (i32.load (i32.const 16)))

(func (export "rs_events") (result i32)
  (i32.load (i32.const 24)))

(func (export "rs_turn") (result f64)
  (f64.load (i32.const 32)))

(func (export "rs_pulses") (result i32)
  (i32.load (i32.const 12)))

;; Both arguments must be multiples of 16.

(func $zero16 (param $p i32) (param $bytes i32)
  (local $end i32)

  (local.set $end
    (i32.add (local.get $p) (local.get $bytes)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $p) (local.get $end)))

      (v128.store align=16
        (local.get $p)
        (v128.const i64x2 0 0))

      (local.set $p
        (i32.add (local.get $p) (i32.const 16)))

      (br $again))))

(func $addr8
      (param $base i32)
      (param $i i32)
      (result i32)

  (i32.add
    (local.get $base)
    (i32.shl (local.get $i) (i32.const 3))))

(func $addr4
      (param $base i32)
      (param $i i32)
      (result i32)

  (i32.add
    (local.get $base)
    (i32.shl (local.get $i) (i32.const 2))))

(func $node_addr
      (param $i i32)
      (result i32)

  (i32.add
    (global.get $NODE)
    (i32.shl (local.get $i) (i32.const 7))))

(func $channel
      (param $c i32)
      (result i32)

  (i32.add
    (global.get $R0)
    (i32.mul
      (local.get $c)
      (global.get $CHAN))))

;; Gather arbitrary walker identities.
;; This is not an unaligned full-width vector load.

(func $gather2
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (result v128)

  (f64x2.replace_lane 1
    (f64x2.splat
      (f64.load
        (call $addr8 (local.get $base) (local.get $a))))
    (f64.load
      (call $addr8 (local.get $base) (local.get $b)))))

(func $scatter2
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (param $v v128)

  (f64.store
    (call $addr8 (local.get $base) (local.get $a))
    (f64x2.extract_lane 0 (local.get $v)))

  (f64.store
    (call $addr8 (local.get $base) (local.get $b))
    (f64x2.extract_lane 1 (local.get $v))))

(func $swap
      (param $v v128)
      (result v128)

  (i8x16.shuffle
    8 9 10 11 12 13 14 15
    0 1 2 3 4 5 6 7
    (local.get $v)
    (local.get $v)))

(func $sum2
      (param $v v128)
      (result f64)

  (f64.add
    (f64x2.extract_lane 0 (local.get $v))
    (f64x2.extract_lane 1 (local.get $v))))
