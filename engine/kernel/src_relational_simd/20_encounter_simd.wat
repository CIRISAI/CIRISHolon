;; =====================================================================
;; 20_encounter_simd.wat
;; =====================================================================

(func $mask (param $pair i32) (result i32)
  (select
    (global.get $MASK_A)
    (global.get $MASK_B)
    (i32.eqz (local.get $pair))))

(func $hit (export "rs_hit")
      (param $pair i32)
      (param $h i32)
      (result i32)

  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (i32.const 0))))

  (i32.and
    (i32.shr_u
      (call $mask (local.get $pair))
      (local.get $h))
    (i32.const 1)))

(func $completed (export "rs_completed")
      (param $hop f64)
      (result i32)

  (if (i32.eqz
        (f64.gt (local.get $hop) (f64.const 0)))
    (then (return (i32.const 0))))

  (if (f64.ge (local.get $hop) (f64.const 15))
    (then (return (i32.const 15))))

  (i32.trunc_f64_u (f64.floor (local.get $hop))))

(func $prefix_pulses (export "rs_prefix_pulses")
      (param $phase i32)
      (param $pair i32)
      (param $hop f64)
      (result i32)

  (local $h i32)
  (local $prefix i32)

  (if (i32.eqz (local.get $phase))
    (then (return (i32.const 0))))

  (if (i32.ge_u (local.get $phase) (i32.const 2))
    (then (return (i32.const 6))))

  (local.set $h
    (call $completed (local.get $hop)))

  (local.set $prefix
    (i32.sub
      (i32.shl
        (i32.const 1)
        (i32.add (local.get $h) (i32.const 1)))
      (i32.const 1)))

  (i32.popcnt
    (i32.and
      (call $mask (local.get $pair))
      (local.get $prefix))))

(func $kept (export "rs_kept_turn")
      (param $n i32)
      (result f64)

  (f64.mul
    (f64.convert_i32_u (local.get $n))
    (global.get $THETA)))

;; Return axis*4 + hop length.
;; Axis is zero based here.
;;
;; frame 0: X1 Y1 Z2 Y1 X1
;; frame 1: Y1 Z1 X2 Z1 Y1
;; frame 2: Z1 X1 Y2 X1 Z1

(func $hopcode
      (param $j i32)
      (result i32)

  (local $f i32)
  (local $k i32)
  (local $w i32)

  (local.set $f
    (i32.div_u (local.get $j) (i32.const 5)))

  (local.set $k
    (i32.rem_u (local.get $j) (i32.const 5)))

  (if (i32.gt_u (local.get $k) (i32.const 2))
    (then
      (local.set $k
        (i32.sub (i32.const 4) (local.get $k)))))

  (local.set $w
    (if (result i32) (i32.eqz (local.get $f))
      (then (i32.const 0x0A0501))
      (else
        (select
          (i32.const 0x020905)
          (i32.const 0x060109)
          (i32.eq (local.get $f) (i32.const 1))))))

  (i32.and
    (i32.shr_u
      (local.get $w)
      (i32.shl (local.get $k) (i32.const 3)))
    (i32.const 255)))

(func $cube_addr
      (param $h i32)
      (result i32)

  (i32.add
    (global.get $CUBE)
    (i32.mul (local.get $h) (i32.const 12))))

(func $build_geometry
      (param $pair i32)

  (local $j i32)
  (local $h i32)
  (local $code i32)
  (local $axis i32)
  (local $len i32)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $p i32)
  (local $q i32)
  (local $n i32)

  (call $zero16 (global.get $CUBE) (i32.const 192))
  (call $zero16 (global.get $HITS) (i32.const 96))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $j) (i32.const 15)))

      (local.set $code
        (call $hopcode (local.get $j)))

      (local.set $axis
        (i32.shr_u (local.get $code) (i32.const 2)))

      (local.set $len
        (i32.and (local.get $code) (i32.const 3)))

      (if (i32.eqz (local.get $axis))
        (then
          (local.set $x
            (i32.add (local.get $x) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 1))
        (then
          (local.set $y
            (i32.add (local.get $y) (local.get $len)))))

      (if (i32.eq (local.get $axis) (i32.const 2))
        (then
          (local.set $z
            (i32.add (local.get $z) (local.get $len)))))

      (local.set $h
        (i32.add (local.get $j) (i32.const 1)))

      (local.set $p
        (call $cube_addr (local.get $h)))

      (i32.store (local.get $p) (local.get $x))
      (i32.store offset=4 (local.get $p) (local.get $y))
      (i32.store offset=8 (local.get $p) (local.get $z))

      (if (call $hit (local.get $pair) (local.get $h))
        (then
          (local.set $q
            (i32.add
              (global.get $HITS)
              (i32.shl (local.get $n) (i32.const 4))))

          (i32.store (local.get $q) (local.get $h))
          (i32.store offset=4 (local.get $q) (local.get $x))
          (i32.store offset=8 (local.get $q) (local.get $y))
          (i32.store offset=12 (local.get $q) (local.get $z))

          (local.set $n
            (i32.add (local.get $n) (i32.const 1)))))

      (local.set $j (local.get $h))
      (br $again)))

  (i32.store (i32.const 48) (local.get $n)))

;; Default state:
;; - N=2: coincident pair at origin.
;; - N>2: distinct integer origins in a 9x9x9 domain.
;; - Three independent unit-amplitude copy classes.
;; - Copy amplitudes may subsequently be changed using rs_amplitude.
;;
;; Returns:
;; 0 successful
;; 1 invalid N
;; 2 invalid pair

(func $init (export "rs_init")
      (param $n i32)
      (param $pair i32)
      (result i32)

  (local $i i32)
  (local $k i32)
  (local $c i32)

  (if (i32.or
        (i32.eqz (local.get $n))
        (i32.gt_u (local.get $n) (global.get $NMAX)))
    (then (return (i32.const 1))))

  (if (i32.gt_u (local.get $pair) (i32.const 1))
    (then (return (i32.const 2))))

  (call $zero16 (i32.const 0) (i32.const 0x14E00))

  (i32.store (i32.const 0) (local.get $n))
  (i32.store (i32.const 4) (local.get $pair))
  (i32.store (i32.const 20) (global.get $MAXM))
  (i32.store (i32.const 28) (call $mask (local.get $pair)))

  (i32.store (i32.const 40)
    (i32.div_u (local.get $n) (i32.const 27)))

  (call $build_geometry (local.get $pair))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $n)))

      (local.set $k
        (select
          (i32.const 0)
          (local.get $i)
          (i32.eq (local.get $n) (i32.const 2))))

      (f64.store
        (call $addr8 (global.get $X) (local.get $i))
        (f64.convert_i32_u
          (i32.rem_u (local.get $k) (i32.const 9))))

      (f64.store
        (call $addr8 (global.get $Y) (local.get $i))
        (f64.convert_i32_u
          (i32.rem_u
            (i32.div_u (local.get $k) (i32.const 9))
            (i32.const 9))))

      (f64.store
        (call $addr8 (global.get $Z) (local.get $i))
        (f64.convert_i32_u
          (i32.div_u (local.get $k) (i32.const 81))))

      (local.set $c (i32.const 0))

      (block $cd
        (loop $ca
          (br_if $cd
            (i32.ge_u (local.get $c) (i32.const 3)))

          (f64.store
            (call $addr8
              (call $channel (local.get $c))
              (local.get $i))
            (f64.const 1))

          (local.set $c
            (i32.add (local.get $c) (i32.const 1)))

          (br $ca)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again)))

  (i32.const 0))

;; Before the first beat, set a walker's integer origin.
;; Signed coordinates restricted to keep exact integer f64 travel.

(func (export "rs_origin")
      (param $i i32)
      (param $x i32)
      (param $y i32)
      (param $z i32)
      (result i32)

  (if (i32.ge_u
        (local.get $i)
        (i32.load (i32.const 0)))
    (then (return (i32.const 1))))

  (if (i32.ne (i32.load (i32.const 8)) (i32.const 0))
    (then (return (i32.const 2))))

  (f64.store
    (call $addr8 (global.get $X) (local.get $i))
    (f64.convert_i32_s (local.get $x)))

  (f64.store
    (call $addr8 (global.get $Y) (local.get $i))
    (f64.convert_i32_s (local.get $y)))

  (f64.store
    (call $addr8 (global.get $Z) (local.get $i))
    (f64.convert_i32_s (local.get $z)))

  (i32.const 0))

(func (export "rs_amplitude")
      (param $i i32)
      (param $c i32)
      (param $r f64)
      (param $im f64)
      (result i32)

  (local $base i32)

  (if (i32.or
        (i32.ge_u
          (local.get $i)
          (i32.load (i32.const 0)))
        (i32.ge_u (local.get $c) (i32.const 3)))
    (then (return (i32.const 1))))

  ;; Finite, bounded input contract.
  (if (i32.eqz
        (i32.and
          (f64.le (f64.abs (local.get $r)) (f64.const 1e100))
          (f64.le (f64.abs (local.get $im)) (f64.const 1e100))))
    (then (return (i32.const 2))))

  (local.set $base (call $channel (local.get $c)))

  (f64.store
    (call $addr8 (local.get $base) (local.get $i))
    (local.get $r))

  (f64.store
    (call $addr8
      (i32.add (local.get $base) (global.get $PLANE))
      (local.get $i))
    (local.get $im))

  (i32.const 0))

;; Advance the selected coordinate plane by one hop.
;; The inactive odd tail may move, but is never admitted as a walker.

(func $travel
      (param $code i32)

  (local $p i32)
  (local $end i32)
  (local $n i32)
  (local $axis i32)
  (local $d v128)

  (local.set $n (i32.load (i32.const 0)))

  (local.set $axis
    (i32.shr_u (local.get $code) (i32.const 2)))

  (local.set $p
    (i32.add
      (global.get $X)
      (i32.mul (local.get $axis) (global.get $PLANE))))

  (local.set $end
    (i32.add
      (local.get $p)
      (i32.shl
        (i32.shr_u
          (i32.add (local.get $n) (i32.const 1))
          (i32.const 1))
        (i32.const 4))))

  (local.set $d
    (f64x2.splat
      (f64.convert_i32_u
        (i32.and (local.get $code) (i32.const 3)))))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $p) (local.get $end)))

      (v128.store align=16
        (local.get $p)
        (f64x2.add
          (v128.load align=16 (local.get $p))
          (local.get $d)))

      (local.set $p
        (i32.add (local.get $p) (i32.const 16)))

      (br $again))))

;; Hash exact binary64 coordinate bits.
;; The integer-origin API ensures canonical +0 coordinates.
;; No float-to-integer truncation is needed.

(func $coord_hash
      (param $base i32)
      (param $i i32)
      (result i32)

  (local $u i64)

  (local.set $u
    (i64.load
      (call $addr8 (local.get $base) (local.get $i))))

  (i32.xor
    (i32.wrap_i64 (local.get $u))
    (i32.wrap_i64
      (i64.shr_u (local.get $u) (i64.const 32)))))

(func $hash
      (param $i i32)
      (result i32)

  (local $h i32)

  (local.set $h
    (i32.xor
      (i32.mul
        (call $coord_hash (global.get $X) (local.get $i))
        (i32.const 73856093))
      (i32.xor
        (i32.mul
          (call $coord_hash (global.get $Y) (local.get $i))
          (i32.const 19349663))
        (i32.mul
          (call $coord_hash (global.get $Z) (local.get $i))
          (i32.const 83492791)))))

  ;; Fold the exponent and high mantissa into low bucket bits.

  (local.set $h
    (i32.xor
      (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 16))))

  (local.set $h
    (i32.xor
      (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 10))))

  (i32.and (local.get $h) (i32.const 1023)))

(func $build_buckets
  (local $i i32)
  (local $p i32)
  (local $n i32)

  (local.set $n (i32.load (i32.const 0)))

  ;; Linked-list values use index+1. Zero is the sentinel.

  (call $zero16
    (global.get $BUCKET)
    (i32.const 4096))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $n)))

      (local.set $p
        (call $addr4
          (global.get $BUCKET)
          (call $hash (local.get $i))))

      (i32.store
        (call $addr4 (global.get $NEXT) (local.get $i))
        (i32.load (local.get $p)))

      (i32.store
        (local.get $p)
        (i32.add (local.get $i) (i32.const 1)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again))))

;; Compare x,y,z in the two walker lanes.
;; Numerical equality, not subtraction-squared with an epsilon.

(func $coincident
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $x v128)
  (local $y v128)
  (local $z v128)
  (local $m v128)

  (local.set $x
    (call $gather2
      (global.get $X) (local.get $a) (local.get $b)))

  (local.set $y
    (call $gather2
      (global.get $Y) (local.get $a) (local.get $b)))

  (local.set $z
    (call $gather2
      (global.get $Z) (local.get $a) (local.get $b)))

  (local.set $m
    (v128.and
      (f64x2.eq (local.get $x) (call $swap (local.get $x)))
      (v128.and
        (f64x2.eq (local.get $y) (call $swap (local.get $y)))
        (f64x2.eq (local.get $z) (call $swap (local.get $z))))))

  (i64x2.all_true (local.get $m)))

(func (export "rs_coincident")
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $n i32)

  (local.set $n (i32.load (i32.const 0)))

  (if (i32.or
        (i32.ge_u (local.get $a) (local.get $n))
        (i32.ge_u (local.get $b) (local.get $n)))
    (then (return (i32.const 0))))

  (call $coincident (local.get $a) (local.get $b)))

;; Apply one complex exchange rotation to two walker identities.
;; Both outputs use the OLD input vectors.

(func $rotate
      (param $base i32)
      (param $a i32)
      (param $b i32)
      (param $aligned i32)
      (param $c v128)
      (param $s v128)

  (local $ib i32)
  (local $p i32)
  (local $q i32)

  (local $r v128)
  (local $im v128)
  (local $nr v128)
  (local $ni v128)

  (local.set $ib
    (i32.add (local.get $base) (global.get $PLANE)))

  (if (local.get $aligned)
    (then
      ;; a is even; b == a+1.
      (local.set $p
        (call $addr8 (local.get $base) (local.get $a)))

      (local.set $q
        (call $addr8 (local.get $ib) (local.get $a)))

      (local.set $r
        (v128.load align=16 (local.get $p)))

      (local.set $im
        (v128.load align=16 (local.get $q))))

    (else
      (local.set $r
        (call $gather2
          (local.get $base) (local.get $a) (local.get $b)))

      (local.set $im
        (call $gather2
          (local.get $ib) (local.get $a) (local.get $b)))))

  (local.set $nr
    (f64x2.add
      (f64x2.mul (local.get $c) (local.get $r))
      (f64x2.mul
        (local.get $s)
        (call $swap (local.get $im)))))

  (local.set $ni
    (f64x2.sub
      (f64x2.mul (local.get $c) (local.get $im))
      (f64x2.mul
        (local.get $s)
        (call $swap (local.get $r)))))

  (if (local.get $aligned)
    (then
      (v128.store align=16 (local.get $p) (local.get $nr))
      (v128.store align=16 (local.get $q) (local.get $ni)))

    (else
      (call $scatter2
        (local.get $base)
        (local.get $a) (local.get $b)
        (local.get $nr))

      (call $scatter2
        (local.get $ib)
        (local.get $a) (local.get $b)
        (local.get $ni)))))

(func $encounter_pair
      (param $a i32)
      (param $b i32)

  (local $lo i32)
  (local $hi i32)
  (local $aligned i32)
  (local $c v128)
  (local $s v128)

  ;; Put lower walker identity in lane zero for the exchange.
  ;; The particular exchange generator is symmetric under this relabeling.

  (local.set $lo
    (select
      (local.get $a) (local.get $b)
      (i32.lt_u (local.get $a) (local.get $b))))

  (local.set $hi
    (select
      (local.get $b) (local.get $a)
      (i32.lt_u (local.get $a) (local.get $b))))

  (local.set $aligned
    (i32.and
      (i32.eqz (i32.and (local.get $lo) (i32.const 1)))
      (i32.eq
        (local.get $hi)
        (i32.add (local.get $lo) (i32.const 1)))))

  (local.set $c (f64x2.splat (global.get $CENC)))
  (local.set $s (f64x2.splat (global.get $SENC)))

  ;; Three classes, plus the transport probe.

  (call $rotate
    (global.get $R0)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $R1)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $R2)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (call $rotate
    (global.get $PR)
    (local.get $lo) (local.get $hi)
    (local.get $aligned)
    (local.get $c) (local.get $s))

  (i32.store (i32.const 24)
    (i32.add
      (i32.load (i32.const 24))
      (i32.const 1))))

;; Deterministic traversal.
;; Descending outer walker identity; descending prior identities
;; through the corresponding insertion chain.

(func $scatter_contacts
  (local $n i32)
  (local $a i32)
  (local $b i32)
  (local $link i32)

  (local.set $n (i32.load (i32.const 0)))

  ;; Dedicated two-walker path avoids hashing and list traversal.

  (if (i32.eq (local.get $n) (i32.const 2))
    (then
      (if (call $coincident (i32.const 0) (i32.const 1))
        (then
          (call $encounter_pair (i32.const 0) (i32.const 1))))
      (return)))

  (local.set $a (local.get $n))

  (block $done
    (loop $again
      (br_if $done (i32.eqz (local.get $a)))

      (local.set $a
        (i32.sub (local.get $a) (i32.const 1)))

      (local.set $link
        (i32.load
          (call $addr4
            (global.get $NEXT)
            (local.get $a))))

      (block $inner_done
        (loop $inner
          (br_if $inner_done (i32.eqz (local.get $link)))

          (local.set $b
            (i32.sub (local.get $link) (i32.const 1)))

          (if (call $coincident (local.get $a) (local.get $b))
            (then
              (call $encounter_pair
                (local.get $a)
                (local.get $b))))

          (local.set $link
            (i32.load
              (call $addr4
                (global.get $NEXT)
                (local.get $b))))

          (br $inner)))

      (br $again))))

(func $prepare_probe
      (param $source i32)

  (local $i i32)
  (local $end i32)

  (call $zero16
    (global.get $PR)
    (i32.const 0x3000))

  (if (i32.ge_u
        (local.get $source)
        (i32.load (i32.const 40)))
    (then (return)))

  (local.set $i
    (i32.mul (local.get $source) (i32.const 27)))

  (local.set $end
    (i32.add (local.get $i) (i32.const 27)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (local.get $end)))

      (f64.store
        (call $addr8 (global.get $PR) (local.get $i))
        (global.get $INVROOT27))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again))))

;; Begin an independently inspectable beat.
;; For fewer than 27 walkers the probe remains zero.

(func $begin (export "rs_begin")
      (param $source i32)
      (result i32)

  (local $n i32)
  (local $blocks i32)

  (local.set $n (i32.load (i32.const 0)))
  (local.set $blocks (i32.load (i32.const 40)))

  (if (i32.eqz (local.get $n))
    (then (return (i32.const 1))))

  (if (i32.and
        (i32.ne (local.get $blocks) (i32.const 0))
        (i32.ge_u (local.get $source) (local.get $blocks)))
    (then (return (i32.const 2))))

  (i32.store (i32.const 8) (i32.const 0))
  (i32.store (i32.const 12) (i32.const 0))
  (i32.store (i32.const 24) (i32.const 0))
  (i32.store (i32.const 52) (i32.const 0))
  (i32.store (i32.const 56) (local.get $source))

  (f64.store (i32.const 32) (f64.const 0))

  (call $zero16 (global.get $NODE) (i32.const 3584))
  (call $prepare_probe (local.get $source))

  (if (i32.gt_u (local.get $n) (i32.const 2))
    (then (call $build_buckets)))

  (i32.const 0))

(func $step (export "rs_step")
      (result i32)

  (local $j i32)
  (local $h i32)
  (local $n i32)

  (if (i32.eqz (i32.load (i32.const 0)))
    (then (return (i32.const -1))))

  (local.set $j (i32.load (i32.const 8)))

  (if (i32.ge_u (local.get $j) (i32.const 15))
    (then (return (i32.const 15))))

  (call $travel (call $hopcode (local.get $j)))

  (local.set $h
    (i32.add (local.get $j) (i32.const 1)))

  (i32.store (i32.const 8) (local.get $h))

  (if (call $hit
        (i32.load (i32.const 4))
        (local.get $h))
    (then
      (call $scatter_contacts)

      (local.set $n
        (i32.add
          (i32.load (i32.const 12))
          (i32.const 1)))

      (i32.store (i32.const 12) (local.get $n))

      (f64.store (i32.const 32)
        (call $kept (local.get $n)))))

  (if (i32.eq (local.get $h) (i32.const 15))
    (then
      (i32.store (i32.const 44)
        (i32.add
          (i32.load (i32.const 44))
          (i32.const 1)))))

  (local.get $h))

(func $beat (export "rs_beat")
      (param $source i32)
      (result i32)

  (local $status i32)

  (local.set $status
    (call $begin (local.get $source)))

  (if (local.get $status)
    (then (return (local.get $status))))

  (loop $again
    (br_if $again
      (i32.lt_u
        (call $step)
        (i32.const 15))))

  (drop (call $reduce))

  (i32.const 0))

;; Read one complex amplitude into [real, imaginary].
;; mode 0: fine SOA.
;; mode 1: already reduced node.

(func $child_complex
      (param $mode i32)
      (param $i i32)
      (param $c i32)
      (result v128)

  (local $base i32)
  (local $p i32)

  (if (local.get $mode)
    (then
      (local.set $p
        (i32.add
          (call $node_addr (local.get $i))
          (i32.shl (local.get $c) (i32.const 5))))

      (return
        (v128.load align=16 (local.get $p)))))

  (local.set $base (call $channel (local.get $c)))

  (f64x2.replace_lane 1
    (f64x2.splat
      (f64.load
        (call $addr8 (local.get $base) (local.get $i))))
    (f64.load
      (call $addr8
        (i32.add (local.get $base) (global.get $PLANE))
        (local.get $i)))))

;; Store rank-one complex M and its polar factor.
;; Scale before computing the norm to avoid spurious overflow/underflow.

(func $polar
      (param $p i32)
      (param $m v128)

  (local $scale f64)
  (local $norm f64)
  (local $w v128)
  (local $l v128)

  (v128.store offset=96 align=16
    (local.get $p)
    (local.get $m))

  (local.set $scale
    (f64.max
      (f64.abs (f64x2.extract_lane 0 (local.get $m)))
      (f64.abs (f64x2.extract_lane 1 (local.get $m)))))

  (if (f64.gt (local.get $scale) (f64.const 0))
    (then
      (local.set $w
        (f64x2.div
          (local.get $m)
          (f64x2.splat (local.get $scale))))

      (local.set $norm
        (f64.sqrt
          (call $sum2
            (f64x2.mul (local.get $w) (local.get $w)))))

      (local.set $l
        (f64x2.div
          (local.get $w)
          (f64x2.splat (local.get $norm)))))

    (else
      ;; Singular M: no unique unitary polar phase.
      (local.set $l (v128.const i64x2 0 0))))

  (v128.store offset=112 align=16
    (local.get $p)
    (local.get $l)))

(func $reduce27
      (param $first i32)
      (param $dst i32)
      (param $mode i32)

  (local $c i32)
  (local $j i32)
  (local $i i32)
  (local $p i32)
  (local $q i32)

  (local $v v128)
  (local $sum v128)
  (local $a v128)
  (local $sq v128)

  (local $total f64)
  (local $kept f64)

  (local.set $p (call $node_addr (local.get $dst)))

  ;; Channels 0..2: retained physics.
  ;; Channel 3: the propagated transport probe.

  (block $cd
    (loop $ca
      (br_if $cd
        (i32.ge_u (local.get $c) (i32.const 4)))

      (local.set $sum (v128.const i64x2 0 0))
      (local.set $total (f64.const 0))
      (local.set $j (i32.const 0))

      (block $jd
        (loop $ja
          (br_if $jd
            (i32.ge_u (local.get $j) (i32.const 27)))

          (local.set $i
            (i32.add (local.get $first) (local.get $j)))

          (local.set $v
            (call $child_complex
              (local.get $mode)
              (local.get $i)
              (local.get $c)))

          (local.set $sum
            (f64x2.add (local.get $sum) (local.get $v)))

          (if (i32.lt_u (local.get $c) (i32.const 3))
            (then
              (if (local.get $mode)
                (then
                  ;; Preserve the full child fine norm, including
                  ;; residual weight discarded at the previous level.

                  (local.set $q
                    (i32.add
                      (call $node_addr (local.get $i))
                      (i32.shl (local.get $c) (i32.const 5))))

                  (local.set $total
                    (f64.add
                      (local.get $total)
                      (f64.load offset=16 (local.get $q)))))

                (else
                  (local.set $sq
                    (f64x2.mul (local.get $v) (local.get $v)))

                  (local.set $total
                    (f64.add
                      (local.get $total)
                      (call $sum2 (local.get $sq))))))))

          (local.set $j
            (i32.add (local.get $j) (i32.const 1)))

          (br $ja)))

      (local.set $a
        (f64x2.mul
          (local.get $sum)
          (f64x2.splat (global.get $INVROOT27))))

      (if (i32.lt_u (local.get $c) (i32.const 3))
        (then
          (local.set $q
            (i32.add
              (local.get $p)
              (i32.shl (local.get $c) (i32.const 5))))

          (v128.store align=16
            (local.get $q)
            (local.get $a))

          (local.set $kept
            (call $sum2
              (f64x2.mul (local.get $a) (local.get $a))))

          (f64.store offset=16
            (local.get $q)
            (local.get $total))

          ;; Preserve the raw residual. Do not clamp away roundoff.

          (f64.store offset=24
            (local.get $q)
            (f64.sub (local.get $total) (local.get $kept))))

        (else
          (call $polar (local.get $p) (local.get $a))))

      (local.set $c
        (i32.add (local.get $c) (i32.const 1)))

      (br $ca))))

(func $reduce (export "rs_reduce")
      (result i32)

  (local $b i32)
  (local $count i32)

  (local.set $count (i32.load (i32.const 40)))

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $b) (local.get $count)))

      (call $reduce27
        (i32.mul (local.get $b) (i32.const 27))
        (local.get $b)
        (i32.const 0))

      (local.set $b
        (i32.add (local.get $b) (i32.const 1)))

      (br $again)))

  ;; Only a complete tier-2 population has a root reduction.

  (if (i32.eq (local.get $count) (i32.const 27))
    (then
      (call $reduce27
        (i32.const 0)
        (i32.const 27)
        (i32.const 1))

      (local.set $count (i32.const 28))))

  (i32.store (i32.const 52) (local.get $count))

  (local.get $count))
