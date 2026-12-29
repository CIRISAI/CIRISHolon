;; Call 8. Speeds reach two cells out of the water, into the air and the walls, for the parcels at its edge. A face without a
;; weight takes the mean of the six beside it that have one: once from the faces at the water, once more from those.

;; one round on one axis $n. In the second the weights are those that the first has left, and what carries the parcels is made
(func $reach_round (param $n i32) (param $round i32) (param $idt f32)
  (local $q i32) (local $last i32) (local $i i32) (local $j i32) (local $h i32) (local $o i32) (local $end i32) (local $nx i32) (local $sz i32) (local $again i32)
  (local $none v128) (local $go v128) (local $s v128) (local $k v128) (local $a v128) (local $b v128) (local $m v128) (local $u v128) (local $v v128) (local $d v128) (local $now v128) (local $pu v128) (local $pv v128) (local $pd v128)
  (local.set $nx (i32.shl (i32.load (i32.const 0x450)) (i32.const 2))) (local.set $sz (i32.shl (i32.load (i32.const 0x45c)) (i32.const 2)))
  (local.set $q (i32.const 0x44000)) (local.set $last (i32.add (local.get $q) (i32.shl (i32.load (i32.const 0x404)) (i32.const 3))))
  (block $done (loop $row (br_if $done (i32.ge_u (local.get $q) (local.get $last)))
    (local.set $i (i32.shl (i32.load (local.get $q)) (i32.const 2))) (local.set $h (i32.add (i32.shl (local.get $i) (i32.const 1)) (i32.mul (local.get $n) (i32.const 0x180140))))
    (local.set $i (i32.add (local.get $i) (i32.mul (local.get $n) (i32.const 0xc0140)))) (local.set $end (i32.add (i32.shl (i32.load offset=4 (local.get $q)) (i32.const 2)) (i32.mul (local.get $n) (i32.const 0xc0140))))
    ;; the weights: mb at $j in the first round, mc in the second
    (local.set $j (i32.add (local.get $i) (i32.mul (local.get $round) (i32.const 0x2403c0))))
    (loop $four
      (local.set $none (f32x4.eq (v128.load offset=0x2557700 (local.get $j)) (v128.const f32x4 0 0 0 0)))
      (if (v128.any_true (local.get $none)) (then
        (local.set $s (f32x4.add (f32x4.add (f32x4.add (f32x4.add (f32x4.add
          (v128.load offset=0x25576fc (local.get $j)) (v128.load offset=0x2557704 (local.get $j)))
          (v128.load offset=0x2557700 (i32.sub (local.get $j) (local.get $nx)))) (v128.load offset=0x2557700 (i32.add (local.get $j) (local.get $nx))))
          (v128.load offset=0x2557700 (i32.sub (local.get $j) (local.get $sz)))) (v128.load offset=0x2557700 (i32.add (local.get $j) (local.get $sz)))))
        (local.set $go (f32x4.gt (local.get $s) (v128.const f32x4 0 0 0 0)))
        (if (i32.eqz (local.get $round)) (then
          (v128.store offset=0x2797ac0 (local.get $i) (v128.bitselect (v128.load offset=0x2317340 (local.get $i)) (v128.const f32x4 1 1 1 1) (v128.andnot (local.get $none) (local.get $go))))))
        (local.set $go (v128.and (local.get $go) (local.get $none)))
        (if (v128.any_true (local.get $go)) (then
          (local.set $k (f32x4.div (v128.const f32x4 1 1 1 1) (local.get $s)))
          (loop $mean
            ;; x under
            (local.set $m (v128.load offset=0x25576fc (local.get $j))) (local.set $a (v128.load offset=0x0ed57b8 (local.get $h))) (local.set $b (v128.load offset=0x0ed57c8 (local.get $h)))
            (local.set $u (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b))))
            (local.set $v (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))))
            (local.set $d (f32x4.mul (local.get $m) (v128.load offset=0x29d7e7c (local.get $i))))
            ;; x over
            (local.set $m (v128.load offset=0x2557704 (local.get $j))) (local.set $a (v128.load offset=0x0ed57c8 (local.get $h))) (local.set $b (v128.load offset=0x0ed57d8 (local.get $h)))
            (local.set $u (f32x4.add (local.get $u) (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)))))
            (local.set $v (f32x4.add (local.get $v) (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b)))))
            (local.set $d (f32x4.add (local.get $d) (f32x4.mul (local.get $m) (v128.load offset=0x29d7e84 (local.get $i)))))
            ;; y under
            (local.set $o (i32.sub (local.get $h) (i32.shl (local.get $nx) (i32.const 1))))
            (local.set $m (v128.load offset=0x2557700 (i32.sub (local.get $j) (local.get $nx)))) (local.set $a (v128.load offset=0x0ed57c0 (local.get $o))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $o)))
            (local.set $u (f32x4.add (local.get $u) (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)))))
            (local.set $v (f32x4.add (local.get $v) (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b)))))
            (local.set $d (f32x4.add (local.get $d) (f32x4.mul (local.get $m) (v128.load offset=0x29d7e80 (i32.sub (local.get $i) (local.get $nx))))))
            ;; y over
            (local.set $o (i32.add (local.get $h) (i32.shl (local.get $nx) (i32.const 1))))
            (local.set $m (v128.load offset=0x2557700 (i32.add (local.get $j) (local.get $nx)))) (local.set $a (v128.load offset=0x0ed57c0 (local.get $o))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $o)))
            (local.set $u (f32x4.add (local.get $u) (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)))))
            (local.set $v (f32x4.add (local.get $v) (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b)))))
            (local.set $d (f32x4.add (local.get $d) (f32x4.mul (local.get $m) (v128.load offset=0x29d7e80 (i32.add (local.get $i) (local.get $nx))))))
            ;; z under
            (local.set $o (i32.sub (local.get $h) (i32.shl (local.get $sz) (i32.const 1))))
            (local.set $m (v128.load offset=0x2557700 (i32.sub (local.get $j) (local.get $sz)))) (local.set $a (v128.load offset=0x0ed57c0 (local.get $o))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $o)))
            (local.set $u (f32x4.add (local.get $u) (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)))))
            (local.set $v (f32x4.add (local.get $v) (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b)))))
            (local.set $d (f32x4.add (local.get $d) (f32x4.mul (local.get $m) (v128.load offset=0x29d7e80 (i32.sub (local.get $i) (local.get $sz))))))
            ;; z over
            (local.set $o (i32.add (local.get $h) (i32.shl (local.get $sz) (i32.const 1))))
            (local.set $m (v128.load offset=0x2557700 (i32.add (local.get $j) (local.get $sz)))) (local.set $a (v128.load offset=0x0ed57c0 (local.get $o))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $o)))
            (local.set $u (f32x4.add (local.get $u) (local.tee $pu (f32x4.mul (local.get $m) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b))))))
            (local.set $v (f32x4.add (local.get $v) (local.tee $pv (f32x4.mul (local.get $m) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b))))))
            (local.set $d (f32x4.add (local.get $d) (local.tee $pd (f32x4.mul (local.get $m) (v128.load offset=0x29d7e80 (i32.add (local.get $i) (local.get $sz)))))))
            ;; The four go together, but the referee has face after face: the one to the left was given its mean before. It has no
            ;; weight, so all that is left of it is the sign of a nothing, and that is seen only where all six are minus nothing.
            ;; Where the sum is nothing and the last has a minus that can be: there the lowest goes alone and the others are made
            ;; again.
            (local.set $now (local.get $go)) (local.set $again (i32.const 0))
            (if (i32x4.bitmask (v128.and (local.get $go) (v128.or (v128.or
              (v128.and (local.get $pu) (f32x4.eq (local.get $u) (v128.const f32x4 0 0 0 0))) (v128.and (local.get $pv) (f32x4.eq (local.get $v) (v128.const f32x4 0 0 0 0))))
              (v128.and (local.get $pd) (f32x4.eq (local.get $d) (v128.const f32x4 0 0 0 0)))))) (then
              (local.set $again (i32x4.bitmask (local.get $go)))
              (local.set $now (i32x4.ne (v128.and (i32x4.splat (i32.and (local.get $again) (i32.sub (i32.const 0) (local.get $again)))) (v128.const i32x4 1 2 4 8)) (v128.const i32x4 0 0 0 0)))
              (local.set $again (i32.and (local.get $again) (i32.sub (local.get $again) (i32.const 1))))))
            (local.set $a (v128.load offset=0x0ed57c0 (local.get $h))) (local.set $b (v128.load offset=0x0ed57d0 (local.get $h)))
            (local.set $u (v128.bitselect (f32x4.mul (local.get $u) (local.get $k)) (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (local.get $a) (local.get $b)) (local.get $now)))
            (local.set $v (v128.bitselect (f32x4.mul (local.get $v) (local.get $k)) (i8x16.shuffle 4 5 6 7 12 13 14 15 20 21 22 23 28 29 30 31 (local.get $a) (local.get $b)) (local.get $now)))
            (v128.store offset=0x0ed57c0 (local.get $h) (i8x16.shuffle 0 1 2 3 16 17 18 19 4 5 6 7 20 21 22 23 (local.get $u) (local.get $v)))
            (v128.store offset=0x0ed57d0 (local.get $h) (i8x16.shuffle 8 9 10 11 24 25 26 27 12 13 14 15 28 29 30 31 (local.get $u) (local.get $v)))
            (v128.store offset=0x29d7e80 (local.get $i) (v128.bitselect (f32x4.mul (local.get $d) (local.get $k)) (v128.load offset=0x29d7e80 (local.get $i)) (local.get $now)))
            (local.set $go (v128.andnot (local.get $go) (local.get $now))) (br_if $mean (local.get $again))))))
        (else (if (i32.eqz (local.get $round)) (then (v128.store offset=0x2797ac0 (local.get $i) (v128.const f32x4 1 1 1 1))))))
      ;; the speed that carries: the water's, and its move over the step
      (if (local.get $round) (then
        (v128.store offset=0x2c18240 (local.get $i) (f32x4.add (i8x16.shuffle 0 1 2 3 8 9 10 11 16 17 18 19 24 25 26 27 (v128.load offset=0x0ed57c0 (local.get $h)) (v128.load offset=0x0ed57d0 (local.get $h)))
          (f32x4.mul (f32x4.splat (local.get $idt)) (v128.load offset=0x29d7e80 (local.get $i)))))))
      (local.set $j (i32.add (local.get $j) (i32.const 16))) (local.set $h (i32.add (local.get $h) (i32.const 32))) (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
    (local.set $q (i32.add (local.get $q) (i32.const 8))) (br $row))))

(func $c_reach (param $dt f32) (local $n i32) (local $idt f32)
  (local.set $idt (f32.div (f32.const 1) (local.get $dt)))
  (loop $axis
    (call $reach_round (local.get $n) (i32.const 0) (local.get $idt)) (call $reach_round (local.get $n) (i32.const 1) (local.get $idt))
    (br_if $axis (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 3)))))
