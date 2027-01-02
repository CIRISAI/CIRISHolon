;; =====================================================================================================
;; 43_reach.wat -- tier S8a, call 8, speeds for two cells out of the water.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   A parcel at the edge of the water reads the speed on all sides of it, and some of those sides lie in the air or
;;   in a wall. This call gives those places a speed: the mean of the neighbours that have one, first next to the
;;   water and then one cell farther out. At the end it adds the small move that call 7 found, and that is the speed
;;   which carries the parcels.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): parcels carry the water, and those at its edge have to go with it. The
;;   gate P3 holds its bits and P4 what it changed, down to the sign of a zero.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 8.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::reach`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: fu, fv, fw (speed and change) and du0 to du2 (the move of call 7) of the faces that take a mean; mc0 to
;;   mc2, the weights that the first round leaves for the second; vu0 to vu2, the speed that carries the parcels: the
;;   speed of a face, and added to it its move over the length of the step.
;;   Reads: mb0 to mb2, the weights of the first round, 1 where water is beside a face; ma0 to ma2, 1 where parcels
;;   laid a speed on an open face; rows, nrows, nx, sz.
;;   Working room: none of 0x1d000 to 0x24000.
;;   Axis $n adds $n times 0xc0140 to the index of an array of one number a face, and $n times 0x180140 to that of a
;;   pair. mc lies 0x2403c0 bytes behind mb, and so the second round finds its weights.
;;
;; CALLS.     none.
;; CALLED BY. 99_calls.wat: $c_reach.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (reach_row_end, minus_nothing, minus_lost).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A weight is 0 or 1. A face of weight 1 keeps what it has. One of weight 0 takes the mean of the six beside it, if
;;   any of them has a weight. Each sum goes x under, x over, y under, y over, z under, z over, and is taken times one
;;   over the sum of the weights.
;;   So in the first round a face away from the water loses what parcels laid on it to the mean. One that no mean
;;   reaches keeps its own, and its weight for the second round is that of ma.
;;   No weight changes in the round that reads it. The first round is over on every row before the second begins.
;;   The referee goes face after face, row after row in the order of the list, and writes in place. Four at once give
;;   the same but for the sign of a zero. Where that can show, the lowest of the four goes alone and the others are
;;   made again.
;;   vu of a face is made in the second round, when its own mean stands. A row begins and ends at a multiple of four,
;;   so no lane stands past its end.
;;
;; CONSTANTS. 1: a weight, and what is divided by the length of the step. 1, 2, 4 and 8: a bit for each lane.
;; =====================================================================================================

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
            ;; weight, so for finite numbers all that is left of it is the sign of a nothing, and that is seen only where all six are
            ;; minus nothing.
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

;; call 8, a step of $dt seconds: both rounds on one axis and then on the next. One over $dt makes a speed of the move
;; that call 7 found
(func $c_reach (param $dt f32) (local $n i32) (local $idt f32)
  (local.set $idt (f32.div (f32.const 1) (local.get $dt)))
  (loop $axis
    (call $reach_round (local.get $n) (i32.const 0) (local.get $idt)) (call $reach_round (local.get $n) (i32.const 1) (local.get $idt))
    (br_if $axis (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (i32.const 3)))))
