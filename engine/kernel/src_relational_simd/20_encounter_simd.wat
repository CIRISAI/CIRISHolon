
;; ================================================================
;; Legacy trajectory and reduction ABI.
;; ================================================================

(func $mask (param $pair i32) (result i32)
  (select (global.get $MASK_A) (global.get $MASK_B)
    (i32.eqz (local.get $pair))))

(func $hit (export "rs_hit")
  (param $pair i32) (param $h i32) (result i32)
  (if (i32.gt_u (local.get $h) (i32.const 15))
    (then (return (i32.const 0))))
  (i32.and
    (i32.shr_u (call $mask (local.get $pair)) (local.get $h))
    (i32.const 1)))

(func $completed (export "rs_completed")
  (param $hop f64) (result i32)
  (if (i32.eqz (f64.gt (local.get $hop) (f64.const 0)))
    (then (return (i32.const 0))))
  (if (f64.ge (local.get $hop) (f64.const 15))
    (then (return (i32.const 15))))
  (i32.trunc_f64_u (local.get $hop)))

(func (export "rs_prefix_pulses")
  (param $phase i32) (param $pair i32) (param $hop f64)
  (result i32)
  (local $h i32)
  (if (i32.eqz (local.get $phase))
    (then (return (i32.const 0))))
  (if (i32.ge_u (local.get $phase) (i32.const 2))
    (then (return (i32.const 6))))
  (local.set $h (call $completed (local.get $hop)))
  (i32.popcnt
    (i32.and
      (call $mask (local.get $pair))
      (i32.sub
        (i32.shl
          (i32.const 1)
          (i32.add (local.get $h) (i32.const 1)))
        (i32.const 1)))))

(func $kept (export "rs_kept_turn")
  (param $n i32) (result f64)
  (f64.mul (f64.convert_i32_u (local.get $n))
    (global.get $THETA)))

;; axis*4 + weight:
;; X1 Y1 Z2 Y1 X1
;; Y1 Z1 X2 Z1 Y1
;; Z1 X1 Y2 X1 Z1

(func $hopcode (param $j i32) (result i32)
  (local $f i32)
  (local $k i32)
  (local $w i32)
  (local.set $f (i32.div_u (local.get $j) (i32.const 5)))
  (local.set $k (i32.rem_u (local.get $j) (i32.const 5)))
  (if (i32.gt_u (local.get $k) (i32.const 2))
    (then
      (local.set $k (i32.sub (i32.const 4) (local.get $k)))))
  (local.set $w
    (if (result i32) (i32.eqz (local.get $f))
      (then (i32.const 0x0a0501))
      (else
        (select (i32.const 0x020905) (i32.const 0x060109)
          (i32.eq (local.get $f) (i32.const 1))))))
  (i32.and
    (i32.shr_u (local.get $w)
      (i32.shl (local.get $k) (i32.const 3)))
    (i32.const 255)))

(func $cube_addr (param $h i32) (result i32)
  (i32.add (global.get $CUBE)
    (i32.mul (local.get $h) (i32.const 12))))

(func $build_geometry (param $pair i32)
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

  (loop $again
    (local.set $code (call $hopcode (local.get $j)))
    (local.set $axis (i32.shr_u (local.get $code) (i32.const 2)))
    (local.set $len (i32.and (local.get $code) (i32.const 3)))

    (if (i32.eqz (local.get $axis))
      (then (local.set $x (i32.add (local.get $x) (local.get $len)))))
    (if (i32.eq (local.get $axis) (i32.const 1))
      (then (local.set $y (i32.add (local.get $y) (local.get $len)))))
    (if (i32.eq (local.get $axis) (i32.const 2))
      (then (local.set $z (i32.add (local.get $z) (local.get $len)))))

    (local.set $h (i32.add (local.get $j) (i32.const 1)))
    (local.set $p (call $cube_addr (local.get $h)))
    (i32.store (local.get $p) (local.get $x))
    (i32.store offset=4 (local.get $p) (local.get $y))
    (i32.store offset=8 (local.get $p) (local.get $z))

    (if (call $hit (local.get $pair) (local.get $h))
      (then
        (local.set $q (call $addr16 (global.get $HITS) (local.get $n)))
        (i32.store (local.get $q) (local.get $h))
        (i32.store offset=4 (local.get $q) (local.get $x))
        (i32.store offset=8 (local.get $q) (local.get $y))
        (i32.store offset=12 (local.get $q) (local.get $z))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))))

    (local.set $j (local.get $h))
    (br_if $again (i32.lt_u (local.get $j) (i32.const 15))))

  (i32.store (i32.const 48) (local.get $n)))

(func $init (export "rs_init")
  (param $n i32) (param $pair i32) (result i32)
  (local $i i32)
  (local $k i32)
  (local $c i32)

  (if (i32.or (i32.eqz (local.get $n))
        (i32.gt_u (local.get $n) (global.get $NMAX)))
    (then (return (i32.const 1))))

  (if (i32.gt_u (local.get $pair) (i32.const 1))
    (then (return (i32.const 2))))

  (call $zero16 (i32.const 0) (i32.const 0x14e00))
  (i32.store (i32.const 0) (local.get $n))
  (i32.store (i32.const 4) (local.get $pair))
  (i32.store (i32.const 20) (global.get $MAXM))
  (i32.store (i32.const 28) (call $mask (local.get $pair)))
  (i32.store (i32.const 40)
    (i32.div_u (local.get $n) (i32.const 27)))
  (call $build_geometry (local.get $pair))

  (loop $walkers
    (local.set $k
      (select (i32.const 0) (local.get $i)
        (i32.eq (local.get $n) (i32.const 2))))

    (f64.store (call $addr8 (global.get $X) (local.get $i))
      (f64.convert_i32_u
        (i32.rem_u (local.get $k) (i32.const 9))))

    (f64.store (call $addr8 (global.get $Y) (local.get $i))
      (f64.convert_i32_u
        (i32.rem_u
          (i32.div_u (local.get $k) (i32.const 9))
          (i32.const 9))))

    (f64.store (call $addr8 (global.get $Z) (local.get $i))
      (f64.convert_i32_u
        (i32.div_u (local.get $k) (i32.const 81))))

    (local.set $c (i32.const 0))
    (loop $channels
      (f64.store
        (call $addr8 (call $channel (local.get $c)) (local.get $i))
        (f64.const 1))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br_if $channels (i32.lt_u (local.get $c) (i32.const 3))))

    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $walkers (i32.lt_u (local.get $i) (local.get $n))))

  (i32.const 0))

(func (export "rs_origin")
  (param $i i32) (param $x i32) (param $y i32) (param $z i32)
  (result i32)

  (if (i32.ge_u (local.get $i) (i32.load (i32.const 0)))
    (then (return (i32.const 1))))
  (if (i32.load (i32.const 8))
    (then (return (i32.const 2))))

  (f64.store (call $addr8 (global.get $X) (local.get $i))
    (f64.convert_i32_s (local.get $x)))
  (f64.store (call $addr8 (global.get $Y) (local.get $i))
    (f64.convert_i32_s (local.get $y)))
  (f64.store (call $addr8 (global.get $Z) (local.get $i))
    (f64.convert_i32_s (local.get $z)))
  (i32.const 0))

(func (export "rs_amplitude")
  (param $i i32) (param $c i32) (param $r f64) (param $im f64)
  (result i32)
  (local $p i32)

  (if (i32.or
        (i32.ge_u (local.get $i) (i32.load (i32.const 0)))
        (i32.ge_u (local.get $c) (i32.const 3)))
    (then (return (i32.const 1))))

  (if (i32.eqz
        (i32.and (call $bounded (local.get $r))
          (call $bounded (local.get $im))))
    (then (return (i32.const 2))))

  (local.set $p
    (call $addr8 (call $channel (local.get $c)) (local.get $i)))
  (f64.store (local.get $p) (local.get $r))
  (f64.store offset=6144 (local.get $p) (local.get $im))
  (i32.const 0))

(func $travel (param $code i32)
  (local $p i32)
  (local $end i32)
  (local $d v128)

  (local.set $p
    (i32.add (global.get $X)
      (i32.mul
        (i32.shr_u (local.get $code) (i32.const 2))
        (global.get $PLANE))))

  (local.set $end
    (i32.add (local.get $p)
      (i32.shl
        (i32.and
          (i32.add (i32.load (i32.const 0)) (i32.const 1))
          (i32.const -2))
        (i32.const 3))))

  (local.set $d
    (f64x2.splat
      (f64.convert_i32_u
        (i32.and (local.get $code) (i32.const 3)))))

  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (v128.store (local.get $p)
        (f64x2.add (v128.load (local.get $p)) (local.get $d)))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br $again))))

(func $coord_hash (param $base i32) (param $i i32) (result i32)
  (local $u i64)
  (local.set $u
    (i64.load (call $addr8 (local.get $base) (local.get $i))))
  (i32.xor
    (i32.wrap_i64 (local.get $u))
    (i32.wrap_i64 (i64.shr_u (local.get $u) (i64.const 32)))))

(func $hash (param $i i32) (result i32)
  (local $h i32)
  (local.set $h
    (i32.xor
      (i32.mul (call $coord_hash (global.get $X) (local.get $i))
        (i32.const 73856093))
      (i32.xor
        (i32.mul (call $coord_hash (global.get $Y) (local.get $i))
          (i32.const 19349663))
        (i32.mul (call $coord_hash (global.get $Z) (local.get $i))
          (i32.const 83492791)))))
  (local.set $h
    (i32.xor (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 16))))
  (local.set $h
    (i32.xor (local.get $h)
      (i32.shr_u (local.get $h) (i32.const 10))))
  (i32.and (local.get $h) (i32.const 1023)))

(func $build_buckets
  (local $i i32)
  (local $p i32)
  (local $n i32)
  (local.set $n (i32.load (i32.const 0)))
  (call $zero16 (global.get $BUCKET) (i32.const 4096))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $i) (local.get $n)))
      (local.set $p
        (call $addr4 (global.get $BUCKET) (call $hash (local.get $i))))
      (i32.store
        (call $addr4 (global.get $NEXT) (local.get $i))
        (i32.load (local.get $p)))
      (i32.store (local.get $p)
        (i32.add (local.get $i) (i32.const 1)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again))))

(func $coincident (param $a i32) (param $b i32) (result i32)
  (local $x v128)
  (local $y v128)
  (local $z v128)
  (local.set $x (call $gather2 (global.get $X) (local.get $a) (local.get $b)))
  (local.set $y (call $gather2 (global.get $Y) (local.get $a) (local.get $b)))
  (local.set $z (call $gather2 (global.get $Z) (local.get $a) (local.get $b)))
  (i64x2.all_true
    (v128.and
      (f64x2.eq (local.get $x) (call $swap (local.get $x)))
      (v128.and
        (f64x2.eq (local.get $y) (call $swap (local.get $y)))
        (f64x2.eq (local.get $z) (call $swap (local.get $z)))))))

(func (export "rs_coincident")
  (param $a i32) (param $b i32) (result i32)
  (local $n i32)
  (local.set $n (i32.load (i32.const 0)))
  (if (i32.or
        (i32.ge_u (local.get $a) (local.get $n))
        (i32.ge_u (local.get $b) (local.get $n)))
    (then (return (i32.const 0))))
  (call $coincident (local.get $a) (local.get $b)))

(func $rotate
  (param $base i32) (param $a i32) (param $b i32)
  (param $aligned i32) (param $c v128) (param $s v128)
  (local $ib i32)
  (local $p i32)
  (local $q i32)
  (local $r v128)
  (local $im v128)
  (local $nr v128)
  (local $ni v128)

  (local.set $ib (i32.add (local.get $base) (global.get $PLANE)))

  (if (local.get $aligned)
    (then
      (local.set $p (call $addr8 (local.get $base) (local.get $a)))
      (local.set $q (call $addr8 (local.get $ib) (local.get $a)))
      (local.set $r (v128.load (local.get $p)))
      (local.set $im (v128.load (local.get $q))))
    (else
      (local.set $r
        (call $gather2 (local.get $base) (local.get $a) (local.get $b)))
      (local.set $im
        (call $gather2 (local.get $ib) (local.get $a) (local.get $b)))))

  (local.set $nr
    (f64x2.add
      (f64x2.mul (local.get $c) (local.get $r))
      (f64x2.mul (local.get $s) (call $swap (local.get $im)))))

  (local.set $ni
    (f64x2.sub
      (f64x2.mul (local.get $c) (local.get $im))
      (f64x2.mul (local.get $s) (call $swap (local.get $r)))))

  (if (local.get $aligned)
    (then
      (v128.store (local.get $p) (local.get $nr))
      (v128.store (local.get $q) (local.get $ni)))
    (else
      (call $scatter2 (local.get $base) (local.get $a)
        (local.get $b) (local.get $nr))
      (call $scatter2 (local.get $ib) (local.get $a)
        (local.get $b) (local.get $ni)))))

(func $encounter_pair (param $a i32) (param $b i32)
  (local $lo i32)
  (local $hi i32)
  (local $aligned i32)
  (local $c v128)
  (local $s v128)
  (local $k i32)

  (local.set $lo
    (select (local.get $a) (local.get $b)
      (i32.lt_u (local.get $a) (local.get $b))))
  (local.set $hi
    (select (local.get $b) (local.get $a)
      (i32.lt_u (local.get $a) (local.get $b))))

  (local.set $aligned
    (i32.and
      (i32.eqz (i32.and (local.get $lo) (i32.const 1)))
      (i32.eq (local.get $hi)
        (i32.add (local.get $lo) (i32.const 1)))))

  (local.set $c (f64x2.splat (global.get $CENC)))
  (local.set $s (f64x2.splat (global.get $SENC)))

  (loop $channels
    (call $rotate
      (call $channel (local.get $k))
      (local.get $lo) (local.get $hi) (local.get $aligned)
      (local.get $c) (local.get $s))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $channels (i32.lt_u (local.get $k) (i32.const 4))))

  (i32.store (i32.const 24)
    (i32.add (i32.load (i32.const 24)) (i32.const 1))))

(func $scatter_contacts
  (local $n i32)
  (local $a i32)
  (local $b i32)
  (local $link i32)

  (local.set $n (i32.load (i32.const 0)))

  (if (i32.eq (local.get $n) (i32.const 2))
    (then
      (if (call $coincident (i32.const 0) (i32.const 1))
        (then (call $encounter_pair (i32.const 0) (i32.const 1))))
      (return)))

  (local.set $a (local.get $n))
  (block $done
    (loop $outer
      (br_if $done (i32.eqz (local.get $a)))
      (local.set $a (i32.sub (local.get $a) (i32.const 1)))
      (local.set $link
        (i32.load (call $addr4 (global.get $NEXT) (local.get $a))))
      (block $next
        (loop $inner
          (br_if $next (i32.eqz (local.get $link)))
          (local.set $b (i32.sub (local.get $link) (i32.const 1)))
          (if (call $coincident (local.get $a) (local.get $b))
            (then (call $encounter_pair (local.get $a) (local.get $b))))
          (local.set $link
            (i32.load (call $addr4 (global.get $NEXT) (local.get $b))))
          (br $inner)))
      (br $outer))))

(func $prepare_probe (param $source i32)
  (local $i i32)
  (local $end i32)

  (call $zero16 (global.get $PR) (i32.const 0x3000))

  (if (i32.ge_u (local.get $source) (i32.load (i32.const 40)))
    (then (return)))

  (local.set $i (i32.mul (local.get $source) (i32.const 27)))
  (local.set $end (i32.add (local.get $i) (i32.const 27)))
  (loop $again
    (f64.store (call $addr8 (global.get $PR) (local.get $i))
      (global.get $INVROOT27))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $again (i32.lt_u (local.get $i) (local.get $end)))))

(func $begin (export "rs_begin")
  (param $source i32) (result i32)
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

(func $step (export "rs_step") (result i32)
  (local $j i32)
  (local $h i32)
  (local $n i32)

  (if (i32.eqz (i32.load (i32.const 0)))
    (then (return (i32.const -1))))

  (local.set $j (i32.load (i32.const 8)))
  (if (i32.ge_u (local.get $j) (i32.const 15))
    (then (return (i32.const 15))))

  (call $travel (call $hopcode (local.get $j)))
  (local.set $h (i32.add (local.get $j) (i32.const 1)))
  (i32.store (i32.const 8) (local.get $h))

  (if (call $hit (i32.load (i32.const 4)) (local.get $h))
    (then
      (call $scatter_contacts)
      (local.set $n
        (i32.add (i32.load (i32.const 12)) (i32.const 1)))
      (i32.store (i32.const 12) (local.get $n))
      (f64.store (i32.const 32) (call $kept (local.get $n)))))

  (if (i32.eq (local.get $h) (i32.const 15))
    (then
      (i32.store (i32.const 44)
        (i32.add (i32.load (i32.const 44)) (i32.const 1)))))

  (local.get $h))

(func $beat (export "rs_beat")
  (param $source i32) (result i32)
  (local $status i32)
  (local.set $status (call $begin (local.get $source)))
  (if (local.get $status)
    (then (return (local.get $status))))
  (loop $again
    (br_if $again (i32.lt_u (call $step) (i32.const 15))))
  (drop (call $reduce))
  (i32.const 0))

(func $child_complex
  (param $mode i32) (param $i i32) (param $c i32)
  (result v128)
  (local $p i32)

  (if (local.get $mode)
    (then
      (return
        (v128.load
          (i32.add (call $node_addr (local.get $i))
            (i32.shl (local.get $c) (i32.const 5)))))))

  (local.set $p
    (call $addr8 (call $channel (local.get $c)) (local.get $i)))

  (call $complex (f64.load (local.get $p))
    (f64.load offset=6144 (local.get $p))))

(func $polar (param $p i32) (param $m v128)
  (local $scale f64)
  (local $w v128)
  (local $l v128)

  (v128.store offset=96 (local.get $p) (local.get $m))

  (local.set $scale
    (f64.max
      (f64.abs (f64x2.extract_lane 0 (local.get $m)))
      (f64.abs (f64x2.extract_lane 1 (local.get $m)))))

  (if (f64.gt (local.get $scale) (f64.const 0))
    (then
      (local.set $w
        (f64x2.div (local.get $m) (f64x2.splat (local.get $scale))))
      (local.set $l
        (f64x2.div (local.get $w)
          (f64x2.splat (f64.sqrt (call $sqnorm (local.get $w)))))))
    (else
      (local.set $l (v128.const i64x2 0 0))))

  (v128.store offset=112 (local.get $p) (local.get $l)))

(func $reduce27
  (param $first i32) (param $dst i32) (param $mode i32)
  (local $c i32)
  (local $j i32)
  (local $i i32)
  (local $p i32)
  (local $q i32)
  (local $v v128)
  (local $sum v128)
  (local $a v128)
  (local $total f64)

  (local.set $p (call $node_addr (local.get $dst)))

  (loop $channels
    (local.set $sum (v128.const i64x2 0 0))
    (local.set $total (f64.const 0))
    (local.set $j (i32.const 0))

    (loop $children
      (local.set $i (i32.add (local.get $first) (local.get $j)))
      (local.set $v
        (call $child_complex
          (local.get $mode) (local.get $i) (local.get $c)))
      (local.set $sum (f64x2.add (local.get $sum) (local.get $v)))

      (if (i32.lt_u (local.get $c) (i32.const 3))
        (then
          (if (local.get $mode)
            (then
              (local.set $q
                (i32.add (call $node_addr (local.get $i))
                  (i32.shl (local.get $c) (i32.const 5))))
              (local.set $total
                (f64.add (local.get $total)
                  (f64.load offset=16 (local.get $q)))))
            (else
              (local.set $total
                (f64.add (local.get $total)
                  (call $sqnorm (local.get $v))))))))

      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $children (i32.lt_u (local.get $j) (i32.const 27))))

    (local.set $a
      (f64x2.mul (local.get $sum)
        (f64x2.splat (global.get $INVROOT27))))

    (if (i32.lt_u (local.get $c) (i32.const 3))
      (then
        (local.set $q
          (i32.add (local.get $p)
            (i32.shl (local.get $c) (i32.const 5))))
        (v128.store (local.get $q) (local.get $a))
        (f64.store offset=16 (local.get $q) (local.get $total))
        (f64.store offset=24 (local.get $q)
          (f64.sub (local.get $total) (call $sqnorm (local.get $a)))))
      (else
        (call $polar (local.get $p) (local.get $a))))

    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br_if $channels (i32.lt_u (local.get $c) (i32.const 4)))))

(func $reduce (export "rs_reduce") (result i32)
  (local $b i32)
  (local $count i32)

  (local.set $count (i32.load (i32.const 40)))

  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $b) (local.get $count)))
      (call $reduce27
        (i32.mul (local.get $b) (i32.const 27))
        (local.get $b) (i32.const 0))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $again)))

  (if (i32.eq (local.get $count) (i32.const 27))
    (then
      (call $reduce27 (i32.const 0) (i32.const 27) (i32.const 1))
      (local.set $count (i32.const 28))))

  (i32.store (i32.const 52) (local.get $count))
  (local.get $count))

;; ================================================================
;; Periodic spin-copy field.
;; ================================================================

(func (export "fd_field_ptr") (result i32)
  (global.get $SRC))

(func (export "fd_side") (result i32)
  (global.get $L))

(func (export "fd_volume") (result i32)
  (global.get $V))

(func (export "fd_field_bytes") (result i32)
  (global.get $FSIZE))

(func $fd_set_twist (export "fd_set_twist")
  (param $px f64) (param $py f64) (param $pz f64)
  (result i32)

  (if (i32.eqz
        (i32.and
          (call $angle_ok (local.get $px))
          (i32.and
            (call $angle_ok (local.get $py))
            (call $angle_ok (local.get $pz)))))
    (then (return (i32.const 1))))

  (v128.store (global.get $TW) (call $cis (local.get $px)))
  (v128.store offset=16 (global.get $TW) (call $cis (local.get $py)))
  (v128.store offset=32 (global.get $TW) (call $cis (local.get $pz)))
  (i32.const 0))

;; A rotation is encoded as [tan(alpha/2), sin(alpha)] after
;; reducing the rotation to a hemisphere. An additional sign is
;; stored at offset 16. Three shears avoid systematic c^2+s^2 drift.

(func $prepare_rotation (param $p i32) (param $alpha f64)
  (local $v v128)
  (local $c f64)
  (local $s f64)
  (local $sign f64)

  (local.set $v (call $cis (local.get $alpha)))
  (local.set $c (f64x2.extract_lane 0 (local.get $v)))
  (local.set $s (f64x2.extract_lane 1 (local.get $v)))
  (local.set $sign (f64.const 1))

  (if (f64.lt (local.get $c) (f64.const 0))
    (then
      (local.set $c (f64.neg (local.get $c)))
      (local.set $s (f64.neg (local.get $s)))
      (local.set $sign (f64.const -1))))

  (f64.store (local.get $p)
    (f64.div (local.get $s)
      (f64.add (f64.const 1) (local.get $c))))
  (f64.store offset=8 (local.get $p) (local.get $s))
  (f64.store offset=16 (local.get $p) (local.get $sign))
  (f64.store offset=24 (local.get $p) (f64.const 0)))

(func (export "fd_init")
  (param $side i32)
  (param $schedule i32)
  (param $theta f64)
  (param $q f64)
  (param $mix f64)
  (result i32)

  (local $a f64)
  (local $b f64)

  (if (i32.or
        (i32.or
          (i32.lt_u (local.get $side) (i32.const 2))
          (i32.gt_u (local.get $side) (i32.const 24)))
        (i32.and (local.get $side) (i32.const 1)))
    (then (return (i32.const 1))))

  (if (i32.gt_u (local.get $schedule) (i32.const 2))
    (then (return (i32.const 2))))

  (local.set $a (f64.mul (local.get $theta) (local.get $q)))
  (local.set $b (f64.mul (local.get $theta) (local.get $mix)))

  (if (i32.eqz
        (i32.and
          (i32.and
            (call $bounded (local.get $theta))
            (call $bounded (local.get $q)))
          (i32.and
            (call $bounded (local.get $mix))
            (i32.and
              (call $angle_ok (local.get $a))
              (call $angle_ok (local.get $b))))))
    (then (return (i32.const 3))))

  (global.set $L (local.get $side))
  (global.set $L2 (i32.mul (local.get $side) (local.get $side)))
  (global.set $V (i32.mul (global.get $L2) (local.get $side)))
  (global.set $FSIZE (i32.mul (global.get $V) (i32.const 96)))
  (global.set $SRC (global.get $FA))
  (global.set $DST (global.get $FB))
  (global.set $SCHEDULE (local.get $schedule))
  (global.set $CHARGE (local.get $q))
  (global.set $FDTHETA (local.get $theta))
  (global.set $MIX (local.get $mix))

  (call $zero16 (global.get $FA) (global.get $FSIZE))
  (call $zero16 (global.get $FB) (global.get $FSIZE))

  (drop (call $fd_set_twist
    (f64.const 0) (f64.const 0) (f64.const 0)))

  (call $prepare_rotation (global.get $ROT) (local.get $a))
  (call $prepare_rotation
    (i32.add (global.get $ROT) (i32.const 32))
    (local.get $b))

  (i32.const 0))

(func $cell_index
  (param $x i32) (param $y i32) (param $z i32)
  (result i32)
  (i32.add (local.get $x)
    (i32.mul (global.get $L)
      (i32.add (local.get $y)
        (i32.mul (global.get $L) (local.get $z))))))

(func $cell_ptr
  (param $x i32) (param $y i32) (param $z i32)
  (param $spin i32) (param $copy i32)
  (result i32)

  (if (i32.or
        (i32.or
          (i32.ge_u (local.get $x) (global.get $L))
          (i32.ge_u (local.get $y) (global.get $L)))
        (i32.or
          (i32.ge_u (local.get $z) (global.get $L))
          (i32.or
            (i32.ge_u (local.get $spin) (i32.const 2))
            (i32.ge_u (local.get $copy) (i32.const 3)))))
    (then (return (i32.const 0))))

  (call $addr16
    (call $field_addr
      (call $cell_index (local.get $x) (local.get $y) (local.get $z)))
    (i32.add
      (i32.mul (local.get $spin) (i32.const 3))
      (local.get $copy))))

(func (export "fd_set_cell")
  (param $x i32) (param $y i32) (param $z i32)
  (param $spin i32) (param $copy i32)
  (param $re f64) (param $im f64)
  (result i32)
  (local $p i32)

  (local.set $p
    (call $cell_ptr (local.get $x) (local.get $y) (local.get $z)
      (local.get $spin) (local.get $copy)))

  (if (i32.eqz (local.get $p))
    (then (return (i32.const 1))))

  (if (i32.eqz
        (i32.and (call $bounded (local.get $re))
          (call $bounded (local.get $im))))
    (then (return (i32.const 2))))

  (v128.store (local.get $p)
    (call $complex (local.get $re) (local.get $im)))
  (i32.const 0))

(func (export "fd_get_re")
  (param $x i32) (param $y i32) (param $z i32)
  (param $spin i32) (param $copy i32)
  (result f64)
  (local $p i32)
  (local.set $p
    (call $cell_ptr (local.get $x) (local.get $y) (local.get $z)
      (local.get $spin) (local.get $copy)))
  (if (i32.eqz (local.get $p))
    (then (return (f64.const nan))))
  (f64.load (local.get $p)))

(func (export "fd_get_im")
  (param $x i32) (param $y i32) (param $z i32)
  (param $spin i32) (param $copy i32)
  (result f64)
  (local $p i32)
  (local.set $p
    (call $cell_ptr (local.get $x) (local.get $y) (local.get $z)
      (local.get $spin) (local.get $copy)))
  (if (i32.eqz (local.get $p))
    (then (return (f64.const nan))))
  (f64.load offset=8 (local.get $p)))

;; Project onto the plus or minus Pauli eigenspace.
;;
;; X: plus=(u+d)/2, minus=(u-d)/2.
;; Y: plus=(u-i*d)/2, minus=(u+i*d)/2.
;; Z: plus=u, minus=d.
;;
;; Returns the coefficient needed for reconstruction, rather than
;; allocating a separate eigenbasis buffer.

(func $project
  (param $p i32) (param $axis i32) (param $minus i32)
  (result v128)
  (local $u v128)
  (local $d v128)

  (if (i32.eq (local.get $axis) (i32.const 2))
    (then
      (return
        (v128.load
          (i32.add (local.get $p)
            (select (i32.const 48) (i32.const 0)
              (local.get $minus)))))))

  (local.set $u (v128.load (local.get $p)))
  (local.set $d (v128.load offset=48 (local.get $p)))

  (if (i32.eq (local.get $axis) (i32.const 1))
    (then
      (local.set $d (f64x2.neg (call $times_i (local.get $d))))))

  (if (local.get $minus)
    (then
      (return
        (call $half (f64x2.sub (local.get $u) (local.get $d))))))

  (call $half (f64x2.add (local.get $u) (local.get $d))))

;; One weighted conditional shift.
;;
;; At destination r, gather the positive eigencomponent from r-w
;; and the negative eigencomponent from r+w.
;;
;; psi(r+L)=exp(i*phi)*psi(r).
;; Thus the low-boundary gather gets exp(-i*phi), while the
;; high-boundary gather gets exp(+i*phi).
;;
;; Swapping both gather positions and their phases gives the adjoint.
;; The weight-two shift is fused algebraically into one traversal.

(func $shift
  (param $axis i32) (param $w i32) (param $inv i32)
  (local $stride i32)
  (local $delta i32)
  (local $period i32)
  (local $i i32)
  (local $coord i32)
  (local $lo i32)
  (local $hi i32)
  (local $pl i32)
  (local $ph i32)
  (local $pp i32)
  (local $pm i32)
  (local $wp i32)
  (local $wm i32)
  (local $out i32)
  (local $off i32)
  (local $t i32)
  (local $phase v128)
  (local $fp v128)
  (local $fm v128)
  (local $plus v128)
  (local $minus v128)
  (local $u v128)
  (local $d v128)

  (local.set $stride
    (if (result i32) (i32.eqz (local.get $axis))
      (then (i32.const 1))
      (else
        (select (global.get $L) (global.get $L2)
          (i32.eq (local.get $axis) (i32.const 1))))))

  (local.set $delta
    (i32.mul (local.get $stride)
      (i32.mul (local.get $w) (i32.const 96))))

  (local.set $period
    (i32.mul (local.get $stride)
      (i32.mul (global.get $L) (i32.const 96))))

  (local.set $phase
    (v128.load (call $addr16 (global.get $TW) (local.get $axis))))

  (if (local.get $inv)
    (then
      (local.set $fp (local.get $phase))
      (local.set $fm (call $conj (local.get $phase))))
    (else
      (local.set $fp (call $conj (local.get $phase)))
      (local.set $fm (local.get $phase))))

  (block $done
    (loop $cells
      (br_if $done (i32.ge_u (local.get $i) (global.get $V)))

      (local.set $coord
        (i32.rem_u
          (i32.div_u (local.get $i) (local.get $stride))
          (global.get $L)))

      (local.set $lo
        (i32.lt_u (local.get $coord) (local.get $w)))
      (local.set $hi
        (i32.ge_u
          (i32.add (local.get $coord) (local.get $w))
          (global.get $L)))

      (local.set $t (call $field_addr (local.get $i)))

      (local.set $pl
        (i32.add
          (i32.sub (local.get $t) (local.get $delta))
          (select (local.get $period) (i32.const 0) (local.get $lo))))

      (local.set $ph
        (i32.sub
          (i32.add (local.get $t) (local.get $delta))
          (select (local.get $period) (i32.const 0) (local.get $hi))))

      (local.set $pp
        (select (local.get $ph) (local.get $pl) (local.get $inv)))
      (local.set $pm
        (select (local.get $pl) (local.get $ph) (local.get $inv)))
      (local.set $wp
        (select (local.get $hi) (local.get $lo) (local.get $inv)))
      (local.set $wm
        (select (local.get $lo) (local.get $hi) (local.get $inv)))

      (local.set $out
        (i32.add (global.get $DST)
          (i32.mul (local.get $i) (i32.const 96))))

      (local.set $off (i32.const 0))
      (loop $copies
        (local.set $plus
          (call $project
            (i32.add (local.get $pp) (local.get $off))
            (local.get $axis) (i32.const 0)))

        (local.set $minus
          (call $project
            (i32.add (local.get $pm) (local.get $off))
            (local.get $axis) (i32.const 1)))

        (if (local.get $wp)
          (then
            (local.set $plus
              (call $cmul (local.get $plus) (local.get $fp)))))

        (if (local.get $wm)
          (then
            (local.set $minus
              (call $cmul (local.get $minus) (local.get $fm)))))

        (if (i32.eq (local.get $axis) (i32.const 2))
          (then
            (local.set $u (local.get $plus))
            (local.set $d (local.get $minus)))
          (else
            (local.set $u
              (f64x2.add (local.get $plus) (local.get $minus)))
            (local.set $d
              (f64x2.sub (local.get $plus) (local.get $minus)))
            (if (i32.eq (local.get $axis) (i32.const 1))
              (then
                (local.set $d (call $times_i (local.get $d)))))))

        (v128.store
          (i32.add (local.get $out) (local.get $off))
          (local.get $u))

        (v128.store offset=48
          (i32.add (local.get $out) (local.get $off))
          (local.get $d))

        (local.set $off (i32.add (local.get $off) (i32.const 16)))
        (br_if $copies (i32.lt_u (local.get $off) (i32.const 48))))

      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $cells)))

  (local.set $t (global.get $SRC))
  (global.set $SRC (global.get $DST))
  (global.set $DST (local.get $t)))

;; Real orthogonal Givens rotation acting on two complex components:
;;
;; [a'] = [ cos(alpha)  -sin(alpha) ] [a]
;; [b']   [ sin(alpha)   cos(alpha) ] [b]
;;
;; Implemented as three SIMD shears, with the inverse obtained
;; by negating both shear coefficients.

(func $givens
  (param $pa i32) (param $pb i32)
  (param $t v128) (param $s v128) (param $sign v128)
  (local $a v128)
  (local $b v128)

  (local.set $a (v128.load (local.get $pa)))
  (local.set $b (v128.load (local.get $pb)))

  (local.set $a
    (f64x2.sub (local.get $a)
      (f64x2.mul (local.get $t) (local.get $b))))

  (local.set $b
    (f64x2.add (local.get $b)
      (f64x2.mul (local.get $s) (local.get $a))))

  (local.set $a
    (f64x2.sub (local.get $a)
      (f64x2.mul (local.get $t) (local.get $b))))

  (v128.store (local.get $pa)
    (f64x2.mul (local.get $a) (local.get $sign)))
  (v128.store (local.get $pb)
    (f64x2.mul (local.get $b) (local.get $sign))))

;; Spin layer: rotate (up,c) against (down,c).
;; Copy layer: rotate (up,c) against (down,(c+1) mod 3).
;;
;; Each layer consists of three disjoint Givens planes.
;; Their composition is generically nonfactorizable in spin x copy.

(func $enc_layer (param $cross i32) (param $inv i32)
  (local $p i32)
  (local $end i32)
  (local $coef i32)
  (local $t v128)
  (local $s v128)
  (local $sign v128)
  (local $b0 i32)
  (local $b1 i32)
  (local $b2 i32)

  (local.set $coef
    (i32.add (global.get $ROT)
      (i32.shl (local.get $cross) (i32.const 5))))

  (local.set $t (f64x2.splat (f64.load (local.get $coef))))
  (local.set $s (f64x2.splat (f64.load offset=8 (local.get $coef))))
  (local.set $sign (f64x2.splat (f64.load offset=16 (local.get $coef))))

  (if (local.get $inv)
    (then
      (local.set $t (f64x2.neg (local.get $t)))
      (local.set $s (f64x2.neg (local.get $s)))))

  (local.set $b0
    (select (i32.const 64) (i32.const 48) (local.get $cross)))
  (local.set $b1
    (select (i32.const 80) (i32.const 64) (local.get $cross)))
  (local.set $b2
    (select (i32.const 48) (i32.const 80) (local.get $cross)))

  (local.set $p (global.get $SRC))
  (local.set $end (i32.add (local.get $p) (global.get $FSIZE)))

  (block $done
    (loop $cells
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))

      (call $givens
        (local.get $p)
        (i32.add (local.get $p) (local.get $b0))
        (local.get $t) (local.get $s) (local.get $sign))

      (call $givens
        (i32.add (local.get $p) (i32.const 16))
        (i32.add (local.get $p) (local.get $b1))
        (local.get $t) (local.get $s) (local.get $sign))

      (call $givens
        (i32.add (local.get $p) (i32.const 32))
        (i32.add (local.get $p) (local.get $b2))
        (local.get $t) (local.get $s) (local.get $sign))

      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (br $cells))))

(func $fd_encounter (param $inv i32)
  (if (local.get $inv)
    (then
      (call $enc_layer (i32.const 1) (i32.const 1))
      (call $enc_layer (i32.const 0) (i32.const 1)))
    (else
      (call $enc_layer (i32.const 0) (i32.const 0))
      (call $enc_layer (i32.const 1) (i32.const 0)))))

(func $fd_hit (param $h i32) (result i32)
  (if (result i32) (i32.eq (global.get $SCHEDULE) (i32.const 2))
    (then (i32.const 1))
    (else
      (i32.and
        (i32.shr_u
          (select (global.get $MASK_B) (global.get $MASK_A)
            (i32.eq (global.get $SCHEDULE) (i32.const 1)))
          (i32.add (local.get $h) (i32.const 1)))
        (i32.const 1)))))

(func (export "fd_beat") (param $steps i32)
  (local $s i32)
  (local $h i32)
  (local $code i32)
  (if (i32.eqz (global.get $V)) (then (return)))
  (local.set $s (i32.const 0))
  (block $done
    (loop $beats
      (br_if $done (i32.ge_s (local.get $s) (local.get $steps)))
      (local.set $h (i32.const 0))
      (block $bdone
        (loop $hops
          (br_if $bdone (i32.ge_u (local.get $h) (i32.const 15)))
          (local.set $code (call $hopcode (local.get $h)))
          (call $shift
            (i32.shr_u (local.get $code) (i32.const 2))
            (i32.and (local.get $code) (i32.const 3))
            (i32.const 0))
          (if (call $fd_hit (local.get $h))
            (then (call $fd_encounter (i32.const 0))))
          (local.set $h (i32.add (local.get $h) (i32.const 1)))
          (br $hops)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $beats))))

(func (export "fd_beat_inv") (param $steps i32)
  (local $s i32)
  (local $h i32)
  (local $code i32)
  (if (i32.eqz (global.get $V)) (then (return)))
  (local.set $s (i32.const 0))
  (block $done
    (loop $beats
      (br_if $done (i32.ge_s (local.get $s) (local.get $steps)))
      (local.set $h (i32.const 14))
      (block $bdone
        (loop $hops
          (if (call $fd_hit (local.get $h))
            (then (call $fd_encounter (i32.const 1))))
          (local.set $code (call $hopcode (local.get $h)))
          (call $shift
            (i32.shr_u (local.get $code) (i32.const 2))
            (i32.and (local.get $code) (i32.const 3))
            (i32.const 1))
          (br_if $bdone (i32.eqz (local.get $h)))
          (local.set $h (i32.sub (local.get $h) (i32.const 1)))
          (br $hops)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $beats))))

(func (export "fd_norm2") (result f64)
  (local $p i32)
  (local $end i32)
  (local $acc v128)
  (local $v v128)
  (local.set $p (global.get $SRC))
  (local.set $end (i32.add (local.get $p) (global.get $FSIZE)))
  (local.set $acc (v128.const f64x2 0 0))
  (block $done
    (loop $loop
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $v (v128.load align=16 (local.get $p)))
      (local.set $acc (f64x2.add (local.get $acc) (f64x2.mul (local.get $v) (local.get $v))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br $loop)))
  (call $sum2 (local.get $acc)))

(func (export "fd_copy_norm2") (param $copy i32) (result f64)
  (local $p i32)
  (local $end i32)
  (local $off i32)
  (local $acc v128)
  (local $u v128)
  (local $d v128)
  (if (i32.ge_u (local.get $copy) (i32.const 3))
    (then (return (f64.const 0))))
  (local.set $off (i32.shl (local.get $copy) (i32.const 4)))
  (local.set $p (i32.add (global.get $SRC) (local.get $off)))
  (local.set $end (i32.add (global.get $SRC) (global.get $FSIZE)))
  (local.set $acc (v128.const f64x2 0 0))
  (block $done
    (loop $loop
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $u (v128.load align=16 (local.get $p)))
      (local.set $d (v128.load offset=48 align=16 (local.get $p)))
      (local.set $acc
        (f64x2.add (local.get $acc)
          (f64x2.add
            (f64x2.mul (local.get $u) (local.get $u))
            (f64x2.mul (local.get $d) (local.get $d)))))
      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (br $loop)))
  (call $sum2 (local.get $acc)))

(func (export "fd_charge_current") (param $axis i32) (result f64)
  (local $p i32)
  (local $end i32)
  (local $off i32)
  (local $sum f64)
  (local $u v128)
  (local $d v128)
  (if (i32.ge_u (local.get $axis) (i32.const 3))
    (then (return (f64.const 0))))
  (local.set $p (global.get $SRC))
  (local.set $end (i32.add (local.get $p) (global.get $FSIZE)))
  (local.set $sum (f64.const 0))
  (block $done
    (loop $cells
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $off (i32.const 0))
      (loop $copies
        (local.set $u (v128.load (i32.add (local.get $p) (local.get $off))))
        (local.set $d (v128.load offset=48 (i32.add (local.get $p) (local.get $off))))
        (if (i32.eqz (local.get $axis))
          (then
            ;; <psi|sigma_x|psi> = 2 Re(u^* d)
            (local.set $sum
              (f64.add (local.get $sum)
                (f64.mul (f64.const 2) (call $dot (local.get $u) (local.get $d))))))
          (else
            (if (i32.eq (local.get $axis) (i32.const 1))
              (then
                ;; <psi|sigma_y|psi> = 2 Im(u^* d) = 2 dot(i*u, d)
                (local.set $sum
                  (f64.add (local.get $sum)
                    (f64.mul (f64.const 2)
                      (call $dot (call $times_i (local.get $u)) (local.get $d))))))
              (else
                ;; <psi|sigma_z|psi> = |u|^2 - |d|^2
                (local.set $sum
                  (f64.add (local.get $sum)
                    (f64.sub (call $sqnorm (local.get $u)) (call $sqnorm (local.get $d)))))))))
        (local.set $off (i32.add (local.get $off) (i32.const 16)))
        (br_if $copies (i32.lt_u (local.get $off) (i32.const 48))))
      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (br $cells)))
  (local.get $sum))
