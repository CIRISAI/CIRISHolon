;; Call 7. Parcels too close are moved apart and gaps closed, by a pressure of their own in e that gives no speed.

;; the right side: a share of the volume that a cell of water has over its room, or under it where no open air is beside it
(func $volume_side
  (local $t i32) (local $end i32) (local $c i32) (local $i i32) (local $nx i32) (local $sz i32) (local $a v128) (local $b v128) (local $ty v128) (local $gain v128)
  (local.set $t (i32.const 0x64000)) (local.set $end (i32.add (local.get $t) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2)))) (local.set $nx (i32.load (i32.const 0x450))) (local.set $sz (i32.load (i32.const 0x45c)))
  (local.set $gain (f32x4.splat (f32.load (i32.const 0x4d0))))
  (block $done (loop $block (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
    (local.set $c (i32.load (local.get $t))) (local.set $i (i32.shl (local.get $c) (i32.const 4)))
    ;; four middles of volume, mass, room, ice: the first numbers of each less the third
    (local.set $a (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0bd5680 (local.get $i)) (v128.load offset=0x0bd5690 (local.get $i))))
    (local.set $b (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0bd56a0 (local.get $i)) (v128.load offset=0x0bd56b0 (local.get $i))))
    (local.set $a (f32x4.sub (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))))
    ;; deep: none of the six beside it is open air (0)
    (local.set $ty (i8x16.min_u (i8x16.min_u
        (i8x16.min_u (v128.load32_zero offset=0x0ae517f (local.get $c)) (v128.load32_zero offset=0x0ae5181 (local.get $c)))
        (i8x16.min_u (v128.load32_zero offset=0x0ae5180 (i32.sub (local.get $c) (local.get $nx))) (v128.load32_zero offset=0x0ae5180 (i32.add (local.get $c) (local.get $nx)))))
      (i8x16.min_u (v128.load32_zero offset=0x0ae5180 (i32.sub (local.get $c) (local.get $sz))) (v128.load32_zero offset=0x0ae5180 (i32.add (local.get $c) (local.get $sz))))))
    (local.set $b (v128.andnot (v128.const f32x4 -0.5 -0.5 -0.5 -0.5) (i32x4.eq (i32x4.extend_low_i16x8_u (i16x8.extend_low_i8x16_u (local.get $ty))) (v128.const i32x4 0 0 0 0))))
    (v128.store offset=0x2016e40 (i32.shl (local.get $c) (i32.const 2)) (v128.and
      (f32x4.mul (local.get $gain) (f32x4.pmin (f32x4.pmax (local.get $a) (local.get $b)) (v128.const f32x4 0.5 0.5 0.5 0.5)))
      (i32x4.eq (i32x4.extend_low_i16x8_u (v128.load8x8_u offset=0x0ae5180 (local.get $c))) (v128.const i32x4 1 1 1 1))))
    (local.set $t (i32.add (local.get $t) (i32.const 4))) (br $block))))

;; one axis: how far the water goes at each face in this step, over the step. $st: from a cell to the one below it on this axis
(func $volume_move (param $n i32) (param $st i32)
  (local $q i32) (local $last i32) (local $i i32) (local $k i32) (local $end i32) (local $a v128)
  (local.set $q (i32.const 0x44000)) (local.set $last (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3)))) (local.set $st (i32.shl (local.get $st) (i32.const 2)))
  (block $done (loop $row (br_if $done (i32.ge_u (local.get $q) (local.get $last)))
    (local.set $i (i32.shl (i32.load (local.get $q)) (i32.const 2))) (local.set $end (i32.shl (i32.load offset=4 (local.get $q)) (i32.const 2))) (local.set $k (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 0xc0140))))
    (loop $four
      (local.set $a (v128.load offset=0x18961c0 (local.get $k)))
      (v128.store offset=0x29d7e80 (local.get $k) (v128.and (f32x4.gt (local.get $a) (v128.const f32x4 0 0 0 0))
        (f32x4.pmin (f32x4.pmax (f32x4.mul (local.get $a) (f32x4.sub (v128.load offset=0x1f56d00 (i32.sub (local.get $i) (local.get $st))) (v128.load offset=0x1f56d00 (local.get $i))))
          (v128.const f32x4 -0.25 -0.25 -0.25 -0.25)) (v128.const f32x4 0.25 0.25 0.25 0.25))))
      (local.set $k (i32.add (local.get $k) (i32.const 16))) (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 8))) (br $row))))

(func $c_volume (local $res f32) (local $t i32) (local $end i32)
  (call $volume_side)
  ;; what was left of the pressure's own solve is kept
  (local.set $res (f32.load (i32.const 0x438))) (i32.store (i32.const 0x434) (call $solve (i32.const 0x1f56d00) (i32.trunc_sat_f32_s (f32.load (i32.const 0x4cc))) (f32.const 0.002) (i32.const 0) (i32.const 0))) (f32.store (i32.const 0x438) (local.get $res))
  (call $volume_move (i32.const 0) (i32.const 1)) (call $volume_move (i32.const 1) (i32.load (i32.const 0x450))) (call $volume_move (i32.const 2) (i32.load (i32.const 0x45c)))
  ;; e is left at nothing
  (local.set $t (i32.const 0x64000)) (local.set $end (i32.add (local.get $t) (i32.shl (i32.load (i32.const 0x408)) (i32.const 2))))
  (block $done (loop $block (br_if $done (i32.ge_u (local.get $t) (local.get $end)))
    (v128.store offset=0x1f56d00 (i32.shl (i32.load (local.get $t)) (i32.const 2)) (v128.const i64x2 0 0)) (local.set $t (i32.add (local.get $t) (i32.const 4))) (br $block))))
