(memory (export "memory") 48 48)

(global $NMAX i32 (i32.const 729))
(global $MAXM i32 (i32.const 2048))
(global $CUBE i32 (i32.const 0x0100))
(global $HITS i32 (i32.const 0x01c0))
(global $X i32 (i32.const 0x01000))
(global $Y i32 (i32.const 0x02800))
(global $Z i32 (i32.const 0x04000))
(global $R0 i32 (i32.const 0x05800))
(global $R1 i32 (i32.const 0x08800))
(global $R2 i32 (i32.const 0x0b800))
(global $PR i32 (i32.const 0x0e800))
(global $PLANE i32 (i32.const 0x1800))
(global $CHAN i32 (i32.const 0x3000))
(global $BUCKET i32 (i32.const 0x12000))
(global $NEXT i32 (i32.const 0x13000))
(global $NODE i32 (i32.const 0x14000))
(global $STAGE i32 (i32.const 0x15000))
(global $STYLE i32 (i32.const 0x15100))
(global $POINTS i32 (i32.const 0x15200))
(global $MARKS i32 (i32.const 0x20000))

(global $MASK_A i32 (i32.const 0x4a52))
(global $MASK_B i32 (i32.const 0x318c))

(global $THETA f64 (f64.const 0x1.0c152382d7365p-3))
(global $CENC f64 (f64.const 0.9914448613738104))
(global $SENC f64 (f64.const 0.13052619222005157))
(global $INVROOT27 f64 (f64.const 0.19245008972987526))

;; Field A: [0x040000,0x184000)
;; Field B: [0x190000,0x2d4000)
;; Selection heap: [0x2e0000,0x2e8000)
;; Twist factors: [0x2e8000,0x2e8030)
;; Rotation coefficients: [0x2e8040,0x2e8080)

(global $FA i32 (i32.const 0x040000))
(global $FB i32 (i32.const 0x190000))
(global $HEAP i32 (i32.const 0x2e0000))
(global $TW i32 (i32.const 0x2e8000))
(global $ROT i32 (i32.const 0x2e8040))

(global $L (mut i32) (i32.const 0))
(global $L2 (mut i32) (i32.const 0))
(global $V (mut i32) (i32.const 0))
(global $FSIZE (mut i32) (i32.const 0))
(global $SRC (mut i32) (i32.const 0x040000))
(global $DST (mut i32) (i32.const 0x190000))
(global $SCHEDULE (mut i32) (i32.const 0))
(global $CHARGE (mut f64) (f64.const 0))
(global $FDTHETA (mut f64) (f64.const 0))
(global $MIX (mut f64) (f64.const 0))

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

(func $zero16 (param $p i32) (param $bytes i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $bytes)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (v128.store (local.get $p) (v128.const i64x2 0 0))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br $again))))

(func $addr8 (param $base i32) (param $i i32) (result i32)
  (i32.add (local.get $base)
    (i32.shl (local.get $i) (i32.const 3))))

(func $addr4 (param $base i32) (param $i i32) (result i32)
  (i32.add (local.get $base)
    (i32.shl (local.get $i) (i32.const 2))))

(func $addr16 (param $base i32) (param $i i32) (result i32)
  (i32.add (local.get $base)
    (i32.shl (local.get $i) (i32.const 4))))

(func $node_addr (param $i i32) (result i32)
  (i32.add (global.get $NODE)
    (i32.shl (local.get $i) (i32.const 7))))

(func $channel (param $c i32) (result i32)
  (i32.add (global.get $R0)
    (i32.mul (local.get $c) (global.get $CHAN))))

(func $complex (param $r f64) (param $i f64) (result v128)
  (f64x2.replace_lane 1
    (f64x2.splat (local.get $r))
    (local.get $i)))

(func $gather2
  (param $base i32) (param $a i32) (param $b i32)
  (result v128)
  (call $complex
    (f64.load (call $addr8 (local.get $base) (local.get $a)))
    (f64.load (call $addr8 (local.get $base) (local.get $b)))))

(func $scatter2
  (param $base i32) (param $a i32) (param $b i32)
  (param $v v128)
  (f64.store
    (call $addr8 (local.get $base) (local.get $a))
    (f64x2.extract_lane 0 (local.get $v)))
  (f64.store
    (call $addr8 (local.get $base) (local.get $b))
    (f64x2.extract_lane 1 (local.get $v))))

(func $swap (param $v v128) (result v128)
  (i8x16.shuffle
    8 9 10 11 12 13 14 15
    0 1 2 3 4 5 6 7
    (local.get $v) (local.get $v)))

(func $sum2 (param $v v128) (result f64)
  (f64.add
    (f64x2.extract_lane 0 (local.get $v))
    (f64x2.extract_lane 1 (local.get $v))))

(func $sqnorm (param $v v128) (result f64)
  (call $sum2 (f64x2.mul (local.get $v) (local.get $v))))

(func $times_i (param $v v128) (result v128)
  (f64x2.mul
    (call $swap (local.get $v))
    (v128.const f64x2 -1 1)))

(func $conj (param $v v128) (result v128)
  (f64x2.mul
    (local.get $v)
    (v128.const f64x2 1 -1)))

(func $cmul (param $a v128) (param $b v128) (result v128)
  (f64x2.add
    (f64x2.mul
      (local.get $a)
      (f64x2.splat (f64x2.extract_lane 0 (local.get $b))))
    (f64x2.mul
      (call $times_i (local.get $a))
      (f64x2.splat (f64x2.extract_lane 1 (local.get $b))))))

(func $half (param $v v128) (result v128)
  (f64x2.mul (local.get $v) (v128.const f64x2 0.5 0.5)))

(func $dot (param $a v128) (param $b v128) (result f64)
  (call $sum2 (f64x2.mul (local.get $a) (local.get $b))))

(func $field_addr (param $index i32) (result i32)
  (i32.add (global.get $SRC)
    (i32.mul (local.get $index) (i32.const 96))))

(func $heap_addr (param $index i32) (result i32)
  (call $addr16 (global.get $HEAP) (local.get $index)))

;; Range-reduced sine/cosine.
;; Return [cos(x),sin(x)].
;; Small angles are not reduced through an approximate full period.
;; The supported configuration range is |x| <= 1048576 radians.

(func $cis (param $x f64) (result v128)
  (local $n f64)
  (local $q i32)
  (local $r f64)
  (local $u f64)
  (local $c f64)
  (local $s f64)
  (local $k i32)
  (local $d f64)
  (local $v v128)

  (local.set $n
    (f64.nearest
      (f64.mul (local.get $x)
        (f64.const 0.63661977236758134308))))

  (local.set $r
    (f64.sub
      (f64.sub
        (local.get $x)
        (f64.mul (local.get $n)
          (f64.const 1.57079632673412561417)))
      (f64.mul (local.get $n)
        (f64.const 6.07710050650619224932e-11))))

  (local.set $q
    (i32.and
      (i32.trunc_f64_s (local.get $n))
      (i32.const 3)))

  (local.set $u (f64.mul (local.get $r) (local.get $r)))
  (local.set $c (f64.const 1))
  (local.set $s (f64.const 1))
  (local.set $k (i32.const 12))

  (loop $series
    (local.set $d
      (f64.convert_i32_u
        (i32.shl (local.get $k) (i32.const 1))))

    (local.set $c
      (f64.sub
        (f64.const 1)
        (f64.div
          (f64.mul (local.get $u) (local.get $c))
          (f64.mul
            (local.get $d)
            (f64.sub (local.get $d) (f64.const 1))))))

    (local.set $s
      (f64.sub
        (f64.const 1)
        (f64.div
          (f64.mul (local.get $u) (local.get $s))
          (f64.mul
            (local.get $d)
            (f64.add (local.get $d) (f64.const 1))))))

    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (br_if $series (local.get $k)))

  (local.set $v
    (call $complex
      (local.get $c)
      (f64.mul (local.get $r) (local.get $s))))

  (if (i32.and (local.get $q) (i32.const 1))
    (then (local.set $v (call $times_i (local.get $v)))))

  (if (i32.and (local.get $q) (i32.const 2))
    (then (local.set $v (f64x2.neg (local.get $v)))))

  (local.get $v))

(func $angle_ok (param $x f64) (result i32)
  (f64.le (f64.abs (local.get $x)) (f64.const 1048576)))

(func $bounded (param $x f64) (result i32)
  (f64.le (f64.abs (local.get $x)) (f64.const 1e100)))
