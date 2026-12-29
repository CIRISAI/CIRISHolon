;; Call 11. All that moves goes on and turns; ice parcels and frozen-in things go with their piece.
;; Working room from 0x1d000, 128 bytes a mover: this step's turn as columns (0, 16, 32), the place (48) and the speed (64),
;; the spin with its lanes moved on by one and by two (80, 96), the new place (112).

(func $c_go (param $dt f32)
  (local $m i32) (local $o i32) (local $t i32) (local $i i32) (local $n i32) (local $k i32) (local $q i32) (local $l f32)
  (local $w v128) (local $e v128) (local $x v128) (local $v v128) (local $a v128) (local $b v128) (local $lo v128) (local $hi v128) (local $two v128) (local $none v128)
  ;; this step's turn of all that moves, and where its middle comes to
  (local.set $a (f32x4.splat (f32.mul (f32.const 0.5) (local.get $dt)))) (local.set $b (f32x4.splat (local.get $dt))) (local.set $m (i32.const 0x8180))
  (loop $movers
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $w (f32x4.mul (v128.load offset=32 (local.get $m)) (local.get $a)))
      (local.set $l (f32.div (f32.const 1) (f32.sqrt (f32.add (f32.const 1) (call $dot3 (local.get $w) (local.get $w))))))
      (local.set $w (f32x4.mul (local.get $w) (f32x4.splat (local.get $l))))
      (local.set $w (f32x4.replace_lane 0 (i8x16.shuffle 0 1 2 3 0 1 2 3 4 5 6 7 8 9 10 11 (local.get $w) (local.get $w)) (local.get $l)))
      (v128.store offset=368 (local.get $m) (local.get $w)) (call $rows_of (i32.add (local.get $m) (i32.const 304)) (local.get $w))
      (v128.store offset=352 (local.get $m) (call $xyz (f32x4.add (v128.load (local.get $m)) (f32x4.mul (v128.load offset=16 (local.get $m)) (local.get $b)))))))
    (br_if $movers (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000))))
  (if (i32.gt_s (i32.load (i32.const 0x420)) (i32.const 0)) (then
    ;; what a parcel of a piece asks of its mover, laid out so that three lanes go at once
    (local.set $m (i32.const 0x8000)) (local.set $t (i32.const 0x1d000))
    (loop $table
      (local.set $a (v128.load offset=304 (local.get $m))) (local.set $b (v128.load offset=320 (local.get $m))) (local.set $e (v128.load offset=336 (local.get $m)))
      (local.set $x (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $b)))
      (v128.store (local.get $t) (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 28 29 30 31 (local.get $x) (local.get $e)))
      (v128.store offset=16 (local.get $t) (i8x16.shuffle 8 9 10 11 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $x) (local.get $e)))
      (local.set $x (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $b)))
      (v128.store offset=32 (local.get $t) (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $x) (local.get $e)))
      (v128.store offset=48 (local.get $t) (v128.load (local.get $m))) (v128.store offset=64 (local.get $t) (v128.load offset=16 (local.get $m)))
      (local.set $w (v128.load offset=32 (local.get $m)))
      (v128.store offset=80 (local.get $t) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $w) (local.get $w)))
      (v128.store offset=96 (local.get $t) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $w) (local.get $w)))
      (v128.store offset=112 (local.get $t) (v128.load offset=352 (local.get $m)))
      (local.set $m (i32.add (local.get $m) (i32.const 384))) (br_if $table (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 128))) (i32.const 0x1f000))))
    (local.set $lo (v128.const f32x4 2.01 2.01 2.01 2.01)) (local.set $two (i8x16.splat (i32.const 2))) (local.set $n (i32.load (i32.const 0x400)))
    (local.set $hi (f32x4.sub (f32x4.convert_i32x4_s (v128.load (i32.const 0x450))) (local.get $lo)))
    ;; sixteen parcels at a glance: which are ice of a piece
    (block $done (loop $sixteen (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $k (i8x16.bitmask (v128.andnot (i8x16.eq (v128.load offset=0x5d4500 (local.get $i)) (local.get $two)) (i8x16.eq (v128.load offset=0x5ec640 (local.get $i)) (local.get $none)))))
      (if (i32.lt_s (i32.sub (local.get $n) (local.get $i)) (i32.const 16)) (then (local.set $k (i32.and (local.get $k) (i32.sub (i32.shl (i32.const 1) (i32.sub (local.get $n) (local.get $i))) (i32.const 1))))))
      (if (local.get $k) (then (loop $parcel
        (local.set $q (i32.add (local.get $i) (i32.ctz (local.get $k))))
        (local.set $t (i32.shl (i32.load8_u offset=0x5ec640 (local.get $q)) (i32.const 7))) (local.set $q (i32.shl (local.get $q) (i32.const 4)))
        ;; its arm after the turn; its new place, held inside the walls
        (local.set $x (v128.load offset=0x214000 (local.get $q))) (local.set $a (f32x4.sub (local.get $x) (v128.load offset=0x1d030 (local.get $t))))
        (local.set $e (f32x4.add (f32x4.add
            (f32x4.mul (v128.load offset=0x1d000 (local.get $t)) (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $a) (local.get $a)))
            (f32x4.mul (v128.load offset=0x1d010 (local.get $t)) (i8x16.shuffle 4 5 6 7 4 5 6 7 4 5 6 7 4 5 6 7 (local.get $a) (local.get $a))))
          (f32x4.mul (v128.load offset=0x1d020 (local.get $t)) (i8x16.shuffle 8 9 10 11 8 9 10 11 8 9 10 11 8 9 10 11 (local.get $a) (local.get $a)))))
        (v128.store offset=0x214000 (local.get $q) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31
          (f32x4.pmin (f32x4.pmax (f32x4.add (v128.load offset=0x1d070 (local.get $t)) (local.get $e)) (local.get $lo)) (local.get $hi)) (local.get $x)))
        ;; its speed: the piece's, and the spin times the arm
        (local.set $v (f32x4.add (v128.load offset=0x1d040 (local.get $t)) (f32x4.sub
          (f32x4.mul (v128.load offset=0x1d050 (local.get $t)) (i8x16.shuffle 8 9 10 11 0 1 2 3 4 5 6 7 12 13 14 15 (local.get $e) (local.get $e)))
          (f32x4.mul (v128.load offset=0x1d060 (local.get $t)) (i8x16.shuffle 4 5 6 7 8 9 10 11 0 1 2 3 12 13 14 15 (local.get $e) (local.get $e))))))
        (v128.store offset=0x394140 (local.get $q) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $v) (v128.load offset=0x394140 (local.get $q))))
        (br_if $parcel (local.tee $k (i32.and (local.get $k) (i32.sub (local.get $k) (i32.const 1))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (br $sixteen)))))
  ;; the things: one frozen in goes as its piece goes, and all turn
  (local.set $m (i32.const 0x8180))
  (loop $things
    (if (i32.load offset=224 (local.get $m)) (then
      (local.set $o (call $mover (i32.load offset=236 (local.get $m)))) (local.set $x (v128.load offset=352 (local.get $m)))
      (if (i32.ne (local.get $o) (local.get $m)) (then
        (local.set $e (call $out3 (i32.add (local.get $o) (i32.const 304)) (f32x4.sub (v128.load (local.get $m)) (v128.load (local.get $o)))))
        (local.set $x (f32x4.add (v128.load offset=352 (local.get $o)) (local.get $e))) (local.set $w (v128.load offset=32 (local.get $o)))
        (v128.store offset=16 (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (f32x4.add (v128.load offset=16 (local.get $o)) (call $cross3 (local.get $w) (local.get $e))) (v128.load offset=16 (local.get $m))))
        (v128.store offset=32 (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $w) (v128.load offset=32 (local.get $m))))))
      (v128.store (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (local.get $x) (v128.load (local.get $m))))
      ;; this step's turn $a times the turn it had $b, made whole again
      (local.set $a (v128.load offset=368 (local.get $o))) (local.set $b (v128.load offset=48 (local.get $m)))
      (local.set $x (f32x4.sub (f32x4.add (f32x4.add
          (f32x4.mul (i8x16.shuffle 0 1 2 3 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $a) (local.get $a)) (local.get $b))
          (v128.xor (f32x4.mul (i8x16.shuffle 4 5 6 7 4 5 6 7 8 9 10 11 12 13 14 15 (local.get $a) (local.get $a)) (i8x16.shuffle 4 5 6 7 0 1 2 3 0 1 2 3 0 1 2 3 (local.get $b) (local.get $b))) (v128.const i32x4 0x80000000 0 0 0)))
          (v128.xor (f32x4.mul (i8x16.shuffle 8 9 10 11 8 9 10 11 12 13 14 15 4 5 6 7 (local.get $a) (local.get $a)) (i8x16.shuffle 8 9 10 11 12 13 14 15 4 5 6 7 8 9 10 11 (local.get $b) (local.get $b))) (v128.const i32x4 0x80000000 0 0 0)))
        (f32x4.mul (i8x16.shuffle 12 13 14 15 12 13 14 15 4 5 6 7 8 9 10 11 (local.get $a) (local.get $a)) (i8x16.shuffle 12 13 14 15 8 9 10 11 12 13 14 15 4 5 6 7 (local.get $b) (local.get $b)))))
      (local.set $w (f32x4.mul (local.get $x) (local.get $x)))
      (v128.store offset=48 (local.get $m) (f32x4.mul (local.get $x) (f32x4.splat (f32.div (f32.const 1) (f32.sqrt
        (f32.add (f32.add (f32x4.extract_lane 0 (local.get $w)) (f32x4.extract_lane 1 (local.get $w))) (f32.add (f32x4.extract_lane 2 (local.get $w)) (f32x4.extract_lane 3 (local.get $w)))))))))
      (call $turn (local.get $m))))
    (br_if $things (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xa580))))
  ;; the pieces
  (loop $pieces
    (if (i32.load offset=224 (local.get $m)) (then (v128.store (local.get $m) (i8x16.shuffle 0 1 2 3 4 5 6 7 8 9 10 11 28 29 30 31 (v128.load offset=352 (local.get $m)) (v128.load (local.get $m))))))
    (br_if $pieces (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000)))))
