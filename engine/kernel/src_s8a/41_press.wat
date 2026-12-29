;; =====================================================================================================
;; 41_press.wat -- tier S8a, call 6, the pull and then the pressure.
;; =====================================================================================================
;;
;; WHAT IT IS (in plain words).
;;   First the pull acts on the water for one step. Then the pressure is found that keeps the volume of the water, and
;;   it pushes the water, the things and the ice at once. So a light thing is lifted, a heavy one falls slower than in
;;   air, and the water gives way to both. Where a thing or a piece of ice covers a side of a cell whole, the water
;;   there goes with it.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SPLASH.md (brief 47): one equation for the pressure holds the water, the things and the ice
;;   together, so a thing floats as deep as its weight says, and a splash pushes back. The gate P3 holds its bits and
;;   the rounds it took, and P4 what it changed.
;;
;; LADDER AND STRAIGHT LINE. none: the flow is a declared model inside the fence of TIERS.md.
;;
;; LEAN. none.
;;
;; SPEC.    briefs/SPLASH.md, B6, call 6 and "When a solve stops"; laws 1 and 2 of B3.
;; REFEREE. holon-splash-ref/src/flow.rs, `Splash::press`, `through`, `face_mid`. Bit for bit.
;;
;; MEMORY IT OWNS (the addresses are those of 00_memory.wat).
;;   Writes: fu, fv, fw: a face comes with the sum of speed times weight and the weight that call 3 laid, and is left
;;   with its speed and what this step changed of it; ma0 to ma2, 1 where a face has a weight and is open; mb0 to mb2,
;;   1 where water is beside it; r, the right side; it, the rounds; of all 64 movers the push (byte 256) and the
;;   turning (272), and of those that are there and do not move as they are told the speed (16) and the spin (32). The
;;   solve writes p, s, q and res.
;;   Reads: rows, nrows, blocks, nblocks; gu, gv, gw, the pull at each face; su, sv, sw, how far it is open; kx, ky,
;;   kz, its give; ty; p; ji and njv, the covered faces; laws 1 and 2; nx, ny, sz; of a mover its place, one over its
;;   mass (28) and over its inertia (112), whether it is there (224) and whether it moves as it is told (228).
;;   Working room: none of 0x1d000 to 0x24000.
;;   The arrays of the three axes lie 0xc0140 bytes apart, those of two numbers a face 0x180140. Axis $n adds $n times
;;   that to the index.
;;
;; CALLS.     $mover, $cross3, $xyz, $tab, $scale3 (10_sums.wat); $solve_give, $solve, $solve_gather, $solve_who
;;            (40_solve.wat).
;; CALLED BY. 99_calls.wat: $c_press.
;; EXPORTS.   none.
;; CERTIFIED. pins8a.json, gate8a.mjs, plants8a.mjs (beside_water).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The order of the parts: the pull; the right side, with the speeds that the movers have then; the solve, from the
;;   pressure of the last step; the push on the movers; the push on the faces; and last the faces that are covered
;;   whole, for they take the movers' new speeds.
;;   The right side of a cell goes x under, x over, y under, y over, z under, z over: what flows in is added and what
;;   flows out taken away. Then come the covered faces, in the order of their list.
;;   The pressure stands for the whole step: its difference over a face times the give is a speed, and no length of
;;   step is in it. p is 0 in every cell without water, which call 5 sees to, and in cell 0, which lies in the margin.
;;   A face's speed less its change is what it had before the step, and every part keeps that. A push goes into both.
;;   A shut face stands still, one that is covered whole goes with its mover, and both get their change from what they
;;   had. A face with no water beside it keeps what the pull gave it.
;;   A row begins and ends at a multiple of four, so no lane stands past its end.
;;
;; CONSTANTS. 1e-5: the weight over which a face has a speed; a parcel in the middle of a face lays 1. 0.5: from a
;;   cell's number to its middle, in cells. 1: the mark in ma and mb, the kind of water in ty, and the sign with which
;;   the flow through the covered faces goes into the right side.
;; =====================================================================================================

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

;; a face that a mover covers whole, a thing or a piece of ice, goes with it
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

;; call 6, a step of $dt seconds: the pull on the faces of each axis; the right side; the solve; what the pressure
;; gives the things and the ice, gathered anew and added to each that is there and moves freely; what it gives the
;; faces of each axis; and last the faces that are covered whole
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
