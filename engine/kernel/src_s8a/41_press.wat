;; Call 6. The pull, then the pressure: the water keeps its volume, and pushes the things and the ice as it is pushed. The
;; arrays of the three axes lie 0xc0140 bytes apart, those of two numbers a face 0x180140: axis $n adds that to the index.

;; one axis: the speed out of what the parcels laid, and the pull of a step in it. A face without weight has neither
(func $press_pull (param $n i32) (param $dt f32)
  (local $q i32) (local $last i32) (local $i i32) (local $h i32) (local $end i32) (local $a v128) (local $b v128) (local $w v128) (local $m v128) (local $d v128) (local $k v128)
  (local.set $k (f32x4.splat (local.get $dt))) (local.set $q (i32.const 0x44000)) (local.set $last (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $done (loop $row (br_if $done (i32.ge_u (local.get $q) (local.get $last)))
    (local.set $i (i32.shl (i32.load (local.get $q)) (i32.const 2))) (local.set $h (i32.add (i32.shl (local.get $i) (i32.const 1)) (i32.mul (local.get $n) (i32.const 0x180140))))
    (local.set $i (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 0xc0140)))) (local.set $end (i32.add (i32.shl (i32.load offset=4 (local.get $q)) (i32.const 2)) (i32.mul (local.get $n) (i32.const 0xc0140))))
    (loop $four
      (local.set $a (v128.load offset=0x0ed57c0 (local.get $h))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $h)))
      (local.set $w (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))) (local.set $m (f32x4.gt (local.get $w) (v128.const f32x4 1e-5 1e-5 1e-5 1e-5)))
      (if (v128.any_true (local.get $m)) (then
        (local.set $d (f32x4.mul (v128.load offset=0x3158b00 (local.get $i)) (local.get $k)))
        (local.set $a (v128.and (local.get $m) (f32x4.add (f32x4.div (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)) (local.get $w)) (local.get $d))))
        (local.set $d (v128.and (local.get $m) (local.get $d)))
        (v128.store offset=0x0ed57c0 (local.get $h) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $d)))
        (v128.store offset=0x0ed57d0 (local.get $h) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $d)))
        (v128.store offset=0x2317340 (local.get $i) (v128.and (v128.const f32x4 1 1 1 1) (v128.and (local.get $m) (f32x4.gt (v128.load offset=0x1655e00 (local.get $i)) (v128.const f32x4 0 0 0 0))))))
      (else
        ;; none of the four has a weight: far from the water they hold nothing already
        (if (v128.any_true (v128.or (local.get $a) (local.get $b))) (then (v128.store offset=0x0ed57c0 (local.get $h) (v128.const i64x2 0 0)) (v128.store offset=0x0ed57d0 (local.get $h) (v128.const i64x2 0 0))))
        (v128.store offset=0x2317340 (local.get $i) (v128.const i64x2 0 0))))
      (local.set $h (i32.add (local.get $h) (i32.const 32))) (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 8))) (br $row))))

;; the right side: what flows into each cell of water over what flows out, through the open shares of its faces
(func $press_side
  (local $t i32) (local $end i32) (local $c i32) (local $i i32) (local $h i32) (local $nx i32) (local $sz i32) (local $r v128)
  (local.set $t (i32.const 0x64000)) (local.set $end (i32.add (local.get $t) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2)))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c)))
  (block $done (loop $block (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
    (local.set $c (i32.load (local.get $t))) (local.set $i (i32.shl (local.get $c) (i32.const 2))) (local.set $h (i32.shl (local.get $c) (i32.const 3)))
    (local.set $r (f32x4.sub
      (f32x4.mul (v128.load offset=0x1655e00 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0ed57c0 (local.get $h)) (v128.load offset=0x0ed57d0 (local.get $h))))
      (f32x4.mul (v128.load offset=0x1655e04 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0ed57c8 (local.get $h)) (v128.load offset=0x0ed57d8 (local.get $h))))))
    (local.set $r (f32x4.add (local.get $r) (f32x4.mul (v128.load offset=0x1715f40 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x1055900 (local.get $h)) (v128.load offset=0x1055910 (local.get $h))))))
    (local.set $i (i32.shl (i32.add (local.get $c) (local.get $nx)) (i32.const 2))) (local.set $h (i32.shl (i32.add (local.get $c) (local.get $nx)) (i32.const 3)))
    (local.set $r (f32x4.sub (local.get $r) (f32x4.mul (v128.load offset=0x1715f40 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x1055900 (local.get $h)) (v128.load offset=0x1055910 (local.get $h))))))
    (local.set $i (i32.shl (local.get $c) (i32.const 2))) (local.set $h (i32.shl (local.get $c) (i32.const 3)))
    (local.set $r (f32x4.add (local.get $r) (f32x4.mul (v128.load offset=0x17d6080 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x11d5a40 (local.get $h)) (v128.load offset=0x11d5a50 (local.get $h))))))
    (local.set $i (i32.shl (i32.add (local.get $c) (local.get $sz)) (i32.const 2))) (local.set $h (i32.shl (i32.add (local.get $c) (local.get $sz)) (i32.const 3)))
    (local.set $r (f32x4.sub (local.get $r) (f32x4.mul (v128.load offset=0x17d6080 (local.get $i)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x11d5a40 (local.get $h)) (v128.load offset=0x11d5a50 (local.get $h))))))
    ;; only where there is water
    (v128.store offset=0x2016e40 (i32.shl (local.get $c) (i32.const 2)) (v128.and (local.get $r) (i32x4.eq (i32x4.extend_low_i16x8_u (v128.load8x8_u offset=0x0ae5180 (local.get $c))) (v128.const i32x4 1 1 1 1))))
    (local.set $t (i32.add (local.get $t) (i32.const 4))) (br $block))))

;; one axis: the pressure's push on every face beside water. $st: from a cell to the one below it on this axis
(func $press_push (param $n i32) (param $st i32)
  (local $q i32) (local $last i32) (local $c i32) (local $i i32) (local $k i32) (local $h i32) (local $end i32) (local $a v128) (local $b v128) (local $w v128) (local $near v128) (local $open v128) (local $e v128)
  (local.set $q (i32.const 0x44000)) (local.set $last (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $done (loop $row (br_if $done (i32.ge_u (local.get $q) (local.get $last)))
    (local.set $c (i32.load (local.get $q))) (local.set $end (i32.load offset=4 (local.get $q))) (local.set $i (i32.shl (local.get $c) (i32.const 2)))
    (local.set $k (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 0xc0140)))) (local.set $h (i32.add (i32.shl (local.get $c) (i32.const 3)) (i32.mul (local.get $n) (i32.const 0x180140))))
    (loop $four
      (local.set $near (v128.or (i32x4.eq (i32x4.extend_low_i16x8_u (v128.load8x8_u offset=0x0ae5180 (local.get $c))) (v128.const i32x4 1 1 1 1))
        (i32x4.eq (i32x4.extend_low_i16x8_u (v128.load8x8_u offset=0x0ae5180 (i32.sub (local.get $c) (local.get $st)))) (v128.const i32x4 1 1 1 1))))
      (v128.store offset=0x2557700 (local.get $k) (v128.and (local.get $near) (v128.const f32x4 1 1 1 1)))
      (if (v128.any_true (local.get $near)) (then
        (local.set $a (v128.load offset=0x0ed57c0 (local.get $h))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $h)))
        (local.set $w (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))) (local.set $a (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)))
        (local.set $b (v128.load offset=0x18961c0 (local.get $k))) (local.set $open (f32x4.gt (local.get $b) (v128.const f32x4 0 0 0 0)))
        (local.set $e (f32x4.mul (local.get $b) (f32x4.sub (v128.load offset=0x1e96bc0 (i32.sub (local.get $i) (i32.shl (local.get $st) (i32.const 2)))) (v128.load offset=0x1e96bc0 (local.get $i)))))
        ;; an open face takes the push, a shut one stands still
        (local.set $w (v128.bitselect (v128.bitselect (f32x4.add (local.get $w) (local.get $e)) (f32x4.sub (local.get $w) (local.get $a)) (local.get $open)) (local.get $w) (local.get $near)))
        (local.set $a (v128.bitselect (v128.and (f32x4.add (local.get $a) (local.get $e)) (local.get $open)) (local.get $a) (local.get $near)))
        (v128.store offset=0x0ed57c0 (local.get $h) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $a) (local.get $w)))
        (v128.store offset=0x0ed57d0 (local.get $h) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $a) (local.get $w)))))
      (local.set $i (i32.add (local.get $i) (i32.const 16))) (local.set $k (i32.add (local.get $k) (i32.const 16))) (local.set $h (i32.add (local.get $h) (i32.const 32)))
      (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 8))) (br $row))))

;; a face that a thing covers whole goes with it
(func $press_whole
  (local $f i32) (local $end i32) (local $w i32) (local $a i32) (local $c i32) (local $m i32) (local $j i32) (local $nx i32) (local $ny i32) (local $at i32) (local $x v128) (local $u f32) (local $o f32)
  (local.set $f (i32.const 0x94000)) (local.set $end (i32.add (local.get $f) (i32.shl (i32.load (i32.const 0x40c)) (i32.const 4)))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $ny (i32.load (i32.const 0x454)))
  (block $done (loop $face (br_if $done (i32.ge_u (local.get $f) (local.get $end)))
    (local.set $w (i32.load offset=12 (local.get $f)))
    (if (i32.and (local.get $w) (i32.const 4)) (then
      (local.set $a (i32.and (local.get $w) (i32.const 3))) (local.set $m (call $mover (i32.load offset=8 (local.get $f)))) (local.set $c (i32.load (local.get $f)))
      ;; its cell, or the one above the cell below
      (if (i32.eqz (local.get $c)) (then (local.set $c (i32.add (i32.load offset=4 (local.get $f))
        (select (i32.const 1) (select (local.get $nx) (i32.load (i32.const 0x45c)) (i32.eq (local.get $a) (i32.const 1))) (i32.eqz (local.get $a)))))))
      ;; the cell's middle: on the two axes that a spin needs it is the face's too
      (local.set $j (i32.div_u (local.get $c) (local.get $nx))) (local.set $x (i32x4.splat (i32.sub (local.get $c) (i32.mul (local.get $j) (local.get $nx)))))
      (local.set $w (i32.div_u (local.get $j) (local.get $ny))) (local.set $x (i32x4.replace_lane 2 (i32x4.replace_lane 1 (local.get $x) (i32.sub (local.get $j) (i32.mul (local.get $w) (local.get $ny)))) (local.get $w)))
      (local.set $x (call $cross3 (v128.load offset=32 (local.get $m)) (f32x4.sub (f32x4.add (f32x4.convert_i32x4_s (local.get $x)) (v128.const f32x4 0.5 0.5 0.5 0.5)) (v128.load (local.get $m)))))
      (local.set $x (f32x4.add (v128.load offset=16 (local.get $m)) (local.get $x)))
      (local.set $u (if (result f32) (i32.eqz (local.get $a)) (then (f32x4.extract_lane 0 (local.get $x))) (else (if (result f32) (i32.eq (local.get $a) (i32.const 1)) (then (f32x4.extract_lane 1 (local.get $x))) (else (f32x4.extract_lane 2 (local.get $x)))))))
      (local.set $at (i32.add (i32.shl (local.get $c) (i32.const 3)) (i32.mul (local.get $a) (i32.const 0x180140)))) (local.set $o (f32.sub (f32.load offset=0x0ed57c0 (local.get $at)) (f32.load offset=0x0ed57c4 (local.get $at))))
      (f32.store offset=0x0ed57c0 (local.get $at) (local.get $u)) (f32.store offset=0x0ed57c4 (local.get $at) (f32.sub (local.get $u) (local.get $o)))))
    (local.set $f (i32.add (local.get $f) (i32.const 16))) (br $face))))

(func $c_press (param $dt f32) (local $m i32)
  (call $press_pull (i32.const 0) (local.get $dt)) (call $press_pull (i32.const 1) (local.get $dt)) (call $press_pull (i32.const 2) (local.get $dt))
  (call $press_side) (if (i32.load (i32.const 0x40c)) (then (call $solve_give (i32.const 0x2016e40) (i32.const 16) (f32.const 1))))
  (i32.store (i32.const 0x430) (call $solve (i32.const 0x1e96bc0) (i32.trunc_sat_f32_s (f32.load (i32.const 0x4c8))) (f32.load (i32.const 0x4c4)) (i32.const 1) (i32.const 1)))
  ;; the pressure's push on the things and the ice
  (local.set $m (i32.const 0x8000))
  (loop $mover
    (v128.store offset=256 (local.get $m) (v128.const i64x2 0 0)) (v128.store offset=272 (local.get $m) (v128.const i64x2 0 0))
    (br_if $mover (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000))))
  (call $solve_gather (i32.const 0x1e96bc0) (call $solve_who)) (local.set $m (i32.const 0x8000))
  (loop $mover
    (if (i32.and (i32.ne (i32.load offset=224 (local.get $m)) (i32.const 0)) (i32.eqz (i32.load offset=228 (local.get $m)))) (then
      (v128.store offset=32 (local.get $m) (f32x4.add (v128.load offset=32 (local.get $m)) (call $xyz (call $tab (i32.add (local.get $m) (i32.const 112)) (v128.load offset=272 (local.get $m))))))
      (v128.store offset=16 (local.get $m) (f32x4.add (v128.load offset=16 (local.get $m)) (call $xyz (call $scale3 (v128.load offset=256 (local.get $m)) (f32.load offset=28 (local.get $m))))))))
    (br_if $mover (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 384))) (i32.const 0xe000))))
  (call $press_push (i32.const 0) (i32.const 1)) (call $press_push (i32.const 1) (i32.load (i32.const 0x450))) (call $press_push (i32.const 2) (i32.load (i32.const 0x45c))) (call $press_whole))
