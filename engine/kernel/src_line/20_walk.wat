;; =====================================================================================================
;; 20_walk.wat -- tier LINE (SPEC_LINE.md), forked from tier COPIES: the walk, the read by row of the lane table, start 4 and ln_*.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   A box of 38 x 38 x 38 sites. Every site holds, for each of three copies, a thing and its mirror, in
;;   the two lanes of one vector. Each frame is S1P's five steps on the cycled beat: the thing takes the
;;   frame of its turn of the beat, and the mirror takes the beat run backward, the frame two turns on with
;;   every hop reversed. The read sits at the beat's two ends on one copy: it turns part of the thing into
;;   its mirror and back, and touches nothing else. Between the ends there is the travel alone.
;;
;; WHY IT EXISTS.
;;   One module for the scene of the three copies, in 3D, with the read. The thing lanes are tier S1P in
;;   every bit while no read touches them (G-C2); a read on one copy leaves the other two (G-C3); the
;;   read copy keeps its weight and runs back to its start (G-C4).
;;
;; LADDER AND STRAIGHT LINE.
;;   The scene of the three copies (copies3.rs). Straight line steps 1 (one cell per frame), 2 (the beat),
;;   4 (the mirror), 6 (three copies, one heavy).
;;
;; LEAN.
;;   MirrorCarrier.lean, `carrier`: the four-band beat E diag(P, P dagger) E; this fragment applies it,
;;   the first read, the beat, the second read. `mix_add`, `node_carrier`. OneClass.lean,
;;   `one_class_read`: the read on one copy. ForcedThree.lean, `three_copies`.
;;
;; SPEC.    engine/kernel/SPEC_COPIES.md sections 3 and 4.
;; REFEREE. engine/crates/holon-kernel-ref/src/copies.rs, `Copies::cp_init`, `sub_step`, `read`,
;;          `frame_forward`, `frame_backward`, `cp_set_read`. Bit for bit.
;;
;; MEMORY IT OWNS.
;;   $CELLS, $SCRATCH (00_memory.wat), $LOG. Header: t @4, cls @8, start @12, mark_count @16, ru @32,
;;   cc @40, ss @48. Writes OUT slots 38 to 40 from cp_set_read.
;;
;; CALLS.     10_style.wat $cp_first_init; 40_marks.wat $cp_marks_all.
;; CALLED BY. 40_marks.wat ($cp_frame_fwd, $cp_frame_back from cp_frame and cp_back).
;; EXPORTS.   "cp_init", "cp_set_read".
;; CERTIFIED. engine/kernel/COPIES_RESULTS.md; gate_copies.mjs G-C1 to G-C4; plants_copies.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every lane is S1's scalar line: each new real is a sum or a difference of two loaded values, or a
;;   half of a sum or a difference, left operand first. The thing's result and the mirror's result are
;;   each computed on whole vectors and one lane of each is kept by the keep shuffle. The read takes its
;;   new values from the OLD real and imaginary vectors. The read log is written at the beat's start
;;   before the opening read, and the closing read and the backward frames read the log, never the
;;   pending read.
;;
;; CONSTANTS.
;;   The frames of the cycled beat as packed words, one byte per sub-step of the first three (each frame
;;   a palindrome), axis times 4 plus hop: frame 0 (1,1)(2,1)(3,2), 0x0E0905; frame 1 (2,1)(3,1)(1,2),
;;   0x060D09; frame 2 (3,1)(1,1)(2,2), 0x0A050D. 0.5, the half. 67108864.0 = 2 to the 26th, the largest read tangent taken.
;;   -1.0, which turns the sign of the sine for the backward read. Offsets 64, 128, 192: reals 1 to 3 of
;;   a site; 16 and 32: copies 1 and 2; 48 bytes, the three copies of one real.
;; =====================================================================================================

;; $cp_zero(base, bytes): zero `bytes` bytes from `base`, sixteen at a time. `bytes` is a multiple of 16.
(func $cp_zero (param $base i32) (param $bytes i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (local.get $bytes)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (v128.store (local.get $base) (v128.const i64x2 0 0))
      (local.set $base (i32.add (local.get $base) (i32.const 16)))
      (br $again))))

;; $cp_hop(r, k) -> i32: sub-step k (0 to 4) of frame r (0 to 2), axis times 4 plus hop. Each frame is a
;; palindrome, so sub-step k is sub-step 4 - k and three bytes a frame hold it, the first sub-step lowest.
(func $cp_hop (param $r i32) (param $k i32) (result i32)
  (local $w i32)
  (if (i32.gt_s (local.get $k) (i32.const 2)) (then (local.set $k (i32.sub (i32.const 4) (local.get $k)))))
  (local.set $w
    (if (result i32) (i32.eqz (local.get $r))
      (then (i32.const 0x0E0905))
      (else
        (if (result i32) (i32.eq (local.get $r) (i32.const 1))
          (then (i32.const 0x060D09))
          (else (i32.const 0x0A050D))))))
  (i32.and (i32.shr_s (local.get $w) (i32.shl (local.get $k) (i32.const 3))) (i32.const 0xFF)))

;; $cp_wrap(c) -> i32: a coordinate taken back into 0 to 37.
(func $cp_wrap (param $c i32) (result i32)
  (if (result i32) (i32.lt_s (local.get $c) (i32.const 0))
    (then (i32.add (local.get $c) (global.get $L)))
    (else
      (if (result i32) (i32.ge_s (local.get $c) (global.get $L))
        (then (i32.sub (local.get $c) (global.get $L)))
        (else (local.get $c))))))

;; $cp_nb(x, y, z, a, n) -> i32: the byte offset of the site displaced by n along axis a (1 to 3),
;; wrapped, from its region's base.
(func $cp_nb (param $x i32) (param $y i32) (param $z i32) (param $a i32) (param $n i32) (result i32)
  (if (i32.eq (local.get $a) (i32.const 1)) (then (local.set $x (call $cp_wrap (i32.add (local.get $x) (local.get $n))))))
  (if (i32.eq (local.get $a) (i32.const 2)) (then (local.set $y (call $cp_wrap (i32.add (local.get $y) (local.get $n))))))
  (if (i32.eq (local.get $a) (i32.const 3)) (then (local.set $z (call $cp_wrap (i32.add (local.get $z) (local.get $n))))))
  (i32.shl
    (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z)))))
    (i32.const 8)))

;; $cp_extent() -> i32: the farthest displacement from the centre, on any axis, of a site where any real of
;; any of the four vectors, in either lane, has a bit set (minus zero included); -1 when there is none.
;; Every site beyond it holds plus zero everywhere.
(func $cp_extent (result i32)
  (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $ext i32) (local $e i32) (local $m i32)
  (local.set $ext (i32.const -1))
  (local.set $p (global.get $CELLS))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_s (local.get $z) (global.get $L)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_s (local.get $y) (global.get $L)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_s (local.get $x) (global.get $L)))
        (if (v128.any_true
              (v128.or
                (v128.or
                  (v128.or (v128.or (v128.load offset=0 (local.get $p)) (v128.load offset=16 (local.get $p))) (v128.load offset=32 (local.get $p)))
                  (v128.or (v128.or (v128.load offset=64 (local.get $p)) (v128.load offset=80 (local.get $p))) (v128.load offset=96 (local.get $p))))
                (v128.or
                  (v128.or
                    (v128.or (v128.or (v128.load offset=128 (local.get $p)) (v128.load offset=144 (local.get $p))) (v128.load offset=160 (local.get $p)))
                    (v128.or (v128.or (v128.load offset=192 (local.get $p)) (v128.load offset=208 (local.get $p))) (v128.load offset=224 (local.get $p))))
                  (v128.or
                    (v128.or (v128.load offset=48 (local.get $p)) (v128.load offset=112 (local.get $p)))
                    (v128.or (v128.load offset=176 (local.get $p)) (v128.load offset=240 (local.get $p)))))))
          (then
            (local.set $m (i32.const 0))
            (local.set $e (i32.sub (local.get $x) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $e (i32.sub (local.get $y) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $e (i32.sub (local.get $z) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $ext (select (local.get $m) (local.get $ext) (i32.gt_s (local.get $m) (local.get $ext))))))
        (local.set $p (i32.add (local.get $p) (i32.const 256)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (local.get $ext))

;; $cp_survey() -> i32 x 5: one pass over the box: the extent (as $cp_extent), whether copy 1 holds
;; the same bits as copy 0, copy 2 as copy 0, copy 2 as copy 1, and which copies' mirror lanes hold no
;; bit (bit v set for copy v).
(func $cp_survey (result i32 i32 i32 i32 i32)
  (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $ext i32) (local $e i32) (local $m i32) (local $j i32)
  (local $a v128) (local $b v128) (local $c v128) (local $all v128)
  (local $d10 v128) (local $d20 v128) (local $d21 v128) (local $z0 v128) (local $z1 v128) (local $z2 v128) (local $zero v128)
  (local.set $ext (i32.const -1))
  (local.set $zero (v128.const i64x2 0 0))
  (local.set $d10 (local.get $zero)) (local.set $d20 (local.get $zero)) (local.set $d21 (local.get $zero))
  (local.set $z0 (local.get $zero)) (local.set $z1 (local.get $zero)) (local.set $z2 (local.get $zero))
  (local.set $p (global.get $CELLS))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_s (local.get $z) (global.get $L)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_s (local.get $y) (global.get $L)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_s (local.get $x) (global.get $L)))
        (local.set $all (local.get $zero))
        (local.set $j (i32.const 0))
        (block $jd (loop $ja
          (br_if $jd (i32.ge_s (local.get $j) (i32.const 256)))
          (local.set $a (v128.load offset=0 (i32.add (local.get $p) (local.get $j))))
          (local.set $b (v128.load offset=16 (i32.add (local.get $p) (local.get $j))))
          (local.set $c (v128.load offset=32 (i32.add (local.get $p) (local.get $j))))
          (local.set $all (v128.or (local.get $all) (v128.or (v128.or (local.get $a) (local.get $b))
            (v128.or (local.get $c) (v128.load offset=48 (i32.add (local.get $p) (local.get $j)))))))
          (local.set $d10 (v128.or (local.get $d10) (v128.xor (local.get $a) (local.get $b))))
          (local.set $d20 (v128.or (local.get $d20) (v128.xor (local.get $a) (local.get $c))))
          (local.set $d21 (v128.or (local.get $d21) (v128.xor (local.get $b) (local.get $c))))
          (local.set $z0 (v128.or (local.get $z0) (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $zero) (local.get $a))))
          (local.set $z1 (v128.or (local.get $z1) (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $zero) (local.get $b))))
          (local.set $z2 (v128.or (local.get $z2) (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $zero) (local.get $c))))
          (local.set $j (i32.add (local.get $j) (i32.const 64)))
          (br $ja)))
        (if (v128.any_true (local.get $all))
          (then
            (local.set $m (i32.const 0))
            (local.set $e (i32.sub (local.get $x) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $e (i32.sub (local.get $y) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $e (i32.sub (local.get $z) (global.get $C)))
            (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
            (local.set $m (select (local.get $e) (local.get $m) (i32.gt_s (local.get $e) (local.get $m))))
            (local.set $ext (select (local.get $m) (local.get $ext) (i32.gt_s (local.get $m) (local.get $ext))))))
        (local.set $p (i32.add (local.get $p) (i32.const 256)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (local.get $ext)
  (i32.eqz (v128.any_true (local.get $d10)))
  (i32.eqz (v128.any_true (local.get $d20)))
  (i32.eqz (v128.any_true (local.get $d21)))
  (i32.or (i32.or (i32.eqz (v128.any_true (local.get $z0))) (i32.shl (i32.eqz (v128.any_true (local.get $z1))) (i32.const 1)))
    (i32.shl (i32.eqz (v128.any_true (local.get $z2))) (i32.const 2))))

;; $cp_clear_shell(lo, hi): plus zero in every vector of SCRATCH at the sites within two of the span and
;; not in it, so that a sub-step reading SCRATCH at the span's edge reads the zeros CELLS holds there.
(func $cp_clear_shell (param $lo i32) (param $hi i32)
  (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $zero v128)
  (local.set $zero (v128.const i64x2 0 0))
  (local.set $z (i32.sub (local.get $lo) (i32.const 2)))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.gt_s (local.get $z) (i32.add (local.get $hi) (i32.const 2))))
    (local.set $y (i32.sub (local.get $lo) (i32.const 2)))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.gt_s (local.get $y) (i32.add (local.get $hi) (i32.const 2))))
      (local.set $x (i32.sub (local.get $lo) (i32.const 2)))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.gt_s (local.get $x) (i32.add (local.get $hi) (i32.const 2))))
        (if (i32.or (i32.or
              (i32.or (i32.lt_s (local.get $x) (local.get $lo)) (i32.gt_s (local.get $x) (local.get $hi)))
              (i32.or (i32.lt_s (local.get $y) (local.get $lo)) (i32.gt_s (local.get $y) (local.get $hi))))
              (i32.or (i32.lt_s (local.get $z) (local.get $lo)) (i32.gt_s (local.get $z) (local.get $hi))))
          (then
            (local.set $p (i32.add (global.get $SCRATCH)
              (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8))))
            (call $cp_zero (local.get $p) (i32.const 256))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain))))

;; $cp_steps(r, back): the five sub-steps of a frame on the sites a frame can change (referee
;; `Copies::frame_forward` and `frame_backward`, which step every site). Each axis takes two half-cells
;; in a frame, so before a hop of n along an axis the box is zero beyond extent + 2 - n on that axis, and
;; a site beyond extent + 2 on any axis reads plus zeros only and keeps its plus zero. Its bytes are the
;; ones a step of every site writes. When extent + 2 reaches 16 every site is stepped. The sub-steps
;; read and write the two buffers by turns, CELLS to SCRATCH first, and the fifth result lands in CELLS;
;; a copy that holds the same bits as an earlier one takes that copy's results, and a copy whose mirror
;; holds no bit takes one line a site.
;;   r: the frame of the thing's lane. back: 0 forward (thing F_r, mirror F_(2-r) reversed), 1 backward
;;   (thing F_r reversed, mirror F_(2-r)).
(func $cp_steps (param $r i32) (param $back i32)
  (local $same1 i32) (local $same2 i32) (local $mz i32) (local $s10 i32) (local $s20 i32) (local $s21 i32)
  (local $k i32) (local $h0 i32) (local $h1 i32) (local $n0 i32) (local $n1 i32) (local $lo i32) (local $hi i32) (local $e i32)
  (local $src i32) (local $dst i32) (local $full i32)
  (call $cp_survey)
  (local.set $mz) (local.set $s21) (local.set $s20) (local.set $s10)
  (local.set $e (i32.add (i32.const 2)))
  (local.set $lo (i32.sub (global.get $C) (local.get $e)))
  (local.set $hi (i32.add (global.get $C) (local.get $e)))
  (if (i32.ge_s (local.get $e) (i32.const 16))
    (then (local.set $lo (i32.const 0)) (local.set $hi (i32.const 37)) (local.set $full (i32.const 1))))
  (if (i32.eqz (local.get $full)) (then (call $cp_clear_shell (local.get $lo) (local.get $hi))))
  (local.set $same1 (local.get $s10))
  (local.set $same2 (select (i32.const 1) (select (i32.const 2) (i32.const 0) (local.get $s21)) (local.get $s20)))
  (local.set $src (global.get $CELLS))
  (local.set $dst (global.get $SCRATCH))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $k) (i32.const 5)))
    (local.set $h0 (call $cp_hop (local.get $r) (local.get $k)))
    (local.set $h1 (call $cp_hop (i32.sub (i32.const 2) (local.get $r)) (local.get $k)))
    (local.set $n0 (i32.and (local.get $h0) (i32.const 3)))
    (local.set $n1 (i32.sub (i32.const 0) (i32.and (local.get $h1) (i32.const 3))))
    (if (local.get $back)
      (then
        (local.set $n0 (i32.sub (i32.const 0) (local.get $n0)))
        (local.set $n1 (i32.sub (i32.const 0) (local.get $n1)))))
    (call $cp_sub (i32.shr_s (local.get $h0) (i32.const 2)) (local.get $n0) (i32.shr_s (local.get $h1) (i32.const 2)) (local.get $n1)
      (local.get $lo) (local.get $hi) (local.get $same1) (local.get $same2) (local.get $mz) (local.get $src) (local.get $dst))
    ;; the two buffers change places
    (local.set $e (local.get $src)) (local.set $src (local.get $dst)) (local.set $dst (local.get $e))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $again)))
  (call $cp_land (local.get $lo) (local.get $hi)))

;; $cp_stride(a) -> i32: the bytes between neighbouring sites along axis a: 256, 9,728 or 369,664.
(func $cp_stride (param $a i32) (result i32)
  (if (result i32) (i32.eq (local.get $a) (i32.const 1)) (then (i32.const 256))
    (else (if (result i32) (i32.eq (local.get $a) (i32.const 2)) (then (i32.const 9728)) (else (i32.const 369664))))))

;; $cp_sub(a0, n0, a1, n1, lo, hi): one sub-step on the pair (SPEC_COPIES 3), the thing's lane by axis
;; a0 and hop n0, the mirror's by axis a1 and hop n1, every copy. For each lane S1's line is taken on
;; whole vectors, the minus operand from the lane's minus site and the plus operand from its plus site:
;; axis 1, t1 = A_u + A_d and t2 = B_u - B_d, u' = half (t1 + t2), d' = half (t1 - t2); axis 2, p = A_u
;; plus or minus A_d across real and imaginary parts and q likewise from B, u' = half (p + q),
;; d' = half (q_im - p_im, p_re - q_re); axis 3, u' = A_u and d' = B_d. One lane of each result is kept.
;; It runs over the sites with every coordinate in lo
;; to hi in index order into SCRATCH, then the copies' vectors of those sites back to CELLS (referee
;; `Copies::sub_step`, which steps every site; the sites left out hold plus zero and stay so).
(func $cp_sub (param $a0 i32) (param $n0 i32) (param $a1 i32) (param $n1 i32) (param $lo i32) (param $hi i32)
              (param $same1 i32) (param $same2 i32) (param $mz i32) (param $src i32) (param $dst i32)
  (local $x i32) (local $y i32) (local $z i32) (local $s i32) (local $v i32) (local $c i32) (local $e i32)
  (local $m0 i32) (local $p0 i32) (local $m1 i32) (local $p1 i32) (local $o i32) (local $q i32)
  (local $s0 i32) (local $s1 i32)
  (local $h v128) (local $tx v128) (local $ty v128) (local $tz v128) (local $tw v128)
  (local $A0 v128) (local $A1 v128) (local $A2 v128) (local $A3 v128) (local $B0 v128) (local $B1 v128) (local $B2 v128) (local $B3 v128)
  (local $q0 v128) (local $q1 v128) (local $q2 v128) (local $q3 v128)
  (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $w3 v128)
  (local.set $h (f64x2.splat (f64.const 0.5)))
  (local.set $s0 (call $cp_stride (local.get $a0)))
  (local.set $s1 (call $cp_stride (local.get $a1)))
  ;; one pass per site of the span, z outermost, then y, then x: site index order
  (local.set $z (local.get $lo))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.gt_s (local.get $z) (local.get $hi)))
    (local.set $y (local.get $lo))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.gt_s (local.get $y) (local.get $hi)))
      (local.set $x (local.get $lo))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.gt_s (local.get $x) (local.get $hi)))
        (local.set $s (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8)))
        ;; the neighbours of the thing's lane, wrapped mod 38
        (local.set $c (select (local.get $x) (select (local.get $y) (local.get $z) (i32.eq (local.get $a0) (i32.const 2))) (i32.eq (local.get $a0) (i32.const 1))))
        (local.set $e (i32.sub (local.get $c) (local.get $n0)))
        (local.set $e (select (i32.add (local.get $e) (global.get $L)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $e (select (i32.sub (local.get $e) (global.get $L)) (local.get $e) (i32.ge_s (local.get $e) (global.get $L))))
        (local.set $m0 (i32.add (local.get $s) (i32.mul (i32.sub (local.get $e) (local.get $c)) (local.get $s0))))
        (local.set $e (i32.add (local.get $c) (local.get $n0)))
        (local.set $e (select (i32.add (local.get $e) (global.get $L)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $e (select (i32.sub (local.get $e) (global.get $L)) (local.get $e) (i32.ge_s (local.get $e) (global.get $L))))
        (local.set $p0 (i32.add (local.get $s) (i32.mul (i32.sub (local.get $e) (local.get $c)) (local.get $s0))))
        ;; the neighbours of the mirror's lane
        (local.set $c (select (local.get $x) (select (local.get $y) (local.get $z) (i32.eq (local.get $a1) (i32.const 2))) (i32.eq (local.get $a1) (i32.const 1))))
        (local.set $e (i32.sub (local.get $c) (local.get $n1)))
        (local.set $e (select (i32.add (local.get $e) (global.get $L)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $e (select (i32.sub (local.get $e) (global.get $L)) (local.get $e) (i32.ge_s (local.get $e) (global.get $L))))
        (local.set $m1 (i32.add (local.get $s) (i32.mul (i32.sub (local.get $e) (local.get $c)) (local.get $s1))))
        (local.set $e (i32.add (local.get $c) (local.get $n1)))
        (local.set $e (select (i32.add (local.get $e) (global.get $L)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $e (select (i32.sub (local.get $e) (global.get $L)) (local.get $e) (i32.ge_s (local.get $e) (global.get $L))))
        (local.set $p1 (i32.add (local.get $s) (i32.mul (i32.sub (local.get $e) (local.get $c)) (local.get $s1))))
        ;; each copy: the thing's result and the mirror's result on whole vectors, one lane of each kept
        (local.set $v (i32.const 0))
        (block $vdone (loop $vagain
          (br_if $vdone (i32.ge_s (local.get $v) (i32.const 3)))
          (local.set $o (i32.add (local.get $src) (i32.shl (local.get $v) (i32.const 4))))
          ;; copy 1 the same as copy 0, or copy 2 the same as copy 0 or 1: the results of that copy are taken
          (local.set $c (i32.const -1))
          (if (i32.and (i32.eq (local.get $v) (i32.const 1)) (local.get $same1)) (then (local.set $c (i32.const 0))))
          (if (i32.and (i32.eq (local.get $v) (i32.const 2)) (i32.ne (local.get $same2) (i32.const 0)))
            (then (local.set $c (i32.sub (local.get $same2) (i32.const 1)))))
          (local.set $q (i32.add (i32.add (local.get $dst) (local.get $s)) (i32.shl (local.get $v) (i32.const 4))))
          (if (i32.ge_s (local.get $c) (i32.const 0))
            (then
              (local.set $e (i32.add (i32.add (local.get $dst) (local.get $s)) (i32.shl (local.get $c) (i32.const 4))))
              (v128.store offset=0 (local.get $q) (v128.load offset=0 (local.get $e)))
              (v128.store offset=64 (local.get $q) (v128.load offset=64 (local.get $e)))
              (v128.store offset=128 (local.get $q) (v128.load offset=128 (local.get $e)))
              (v128.store offset=192 (local.get $q) (v128.load offset=192 (local.get $e))))
            (else
          (if (i32.and (local.get $mz) (i32.shl (i32.const 1) (local.get $v)))
            (then
          ;; the copy's mirror is plus zero at every site: the thing's line on whole vectors gives the
          ;; mirror's plus zeros too
          (local.set $A0 (v128.load offset=0 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A1 (v128.load offset=64 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A2 (v128.load offset=128 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A3 (v128.load offset=192 (i32.add (local.get $o) (local.get $m0))))
          (local.set $B0 (v128.load offset=0 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B1 (v128.load offset=64 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B2 (v128.load offset=128 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B3 (v128.load offset=192 (i32.add (local.get $o) (local.get $p0))))
          (if (i32.eq (local.get $a0) (i32.const 1))
            (then
              (local.set $tx (f64x2.add (local.get $A0) (local.get $A2)))
              (local.set $tz (f64x2.add (local.get $A1) (local.get $A3)))
              (local.set $ty (f64x2.sub (local.get $B0) (local.get $B2)))
              (local.set $tw (f64x2.sub (local.get $B1) (local.get $B3)))
              (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
              (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
              (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty))))
              (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tz) (local.get $tw)))))
            (else
              (if (i32.eq (local.get $a0) (i32.const 2))
                (then
                  (local.set $tx (f64x2.add (local.get $A0) (local.get $A3)))
                  (local.set $tz (f64x2.sub (local.get $A1) (local.get $A2)))
                  (local.set $ty (f64x2.sub (local.get $B0) (local.get $B3)))
                  (local.set $tw (f64x2.add (local.get $B1) (local.get $B2)))
                  (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
                  (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
                  (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tw) (local.get $tz))))
                  (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty)))))
                (else
                  (local.set $q0 (local.get $A0))
                  (local.set $q1 (local.get $A1))
                  (local.set $q2 (local.get $B2))
                  (local.set $q3 (local.get $B3))))))
          (v128.store offset=0 (local.get $q) (local.get $q0))
          (v128.store offset=64 (local.get $q) (local.get $q1))
          (v128.store offset=128 (local.get $q) (local.get $q2))
          (v128.store offset=192 (local.get $q) (local.get $q3))
          )
            (else
          (if (i32.eq (local.get $a0) (local.get $a1))
            (then
          ;; both lanes along one axis (the frame with r = 1): the thing's operands from its sites and the
          ;; mirror's from its own, one line for both
          (local.set $A0 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=0 (i32.add (local.get $o) (local.get $m0))) (v128.load offset=0 (i32.add (local.get $o) (local.get $m1)))))
          (local.set $A1 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=64 (i32.add (local.get $o) (local.get $m0))) (v128.load offset=64 (i32.add (local.get $o) (local.get $m1)))))
          (local.set $A2 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=128 (i32.add (local.get $o) (local.get $m0))) (v128.load offset=128 (i32.add (local.get $o) (local.get $m1)))))
          (local.set $A3 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=192 (i32.add (local.get $o) (local.get $m0))) (v128.load offset=192 (i32.add (local.get $o) (local.get $m1)))))
          (local.set $B0 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=0 (i32.add (local.get $o) (local.get $p0))) (v128.load offset=0 (i32.add (local.get $o) (local.get $p1)))))
          (local.set $B1 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=64 (i32.add (local.get $o) (local.get $p0))) (v128.load offset=64 (i32.add (local.get $o) (local.get $p1)))))
          (local.set $B2 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=128 (i32.add (local.get $o) (local.get $p0))) (v128.load offset=128 (i32.add (local.get $o) (local.get $p1)))))
          (local.set $B3 (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (v128.load offset=192 (i32.add (local.get $o) (local.get $p0))) (v128.load offset=192 (i32.add (local.get $o) (local.get $p1)))))
          (if (i32.eq (local.get $a0) (i32.const 1))
            (then
              (local.set $tx (f64x2.add (local.get $A0) (local.get $A2)))
              (local.set $tz (f64x2.add (local.get $A1) (local.get $A3)))
              (local.set $ty (f64x2.sub (local.get $B0) (local.get $B2)))
              (local.set $tw (f64x2.sub (local.get $B1) (local.get $B3)))
              (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
              (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
              (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty))))
              (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tz) (local.get $tw)))))
            (else
              (if (i32.eq (local.get $a0) (i32.const 2))
                (then
                  (local.set $tx (f64x2.add (local.get $A0) (local.get $A3)))
                  (local.set $tz (f64x2.sub (local.get $A1) (local.get $A2)))
                  (local.set $ty (f64x2.sub (local.get $B0) (local.get $B3)))
                  (local.set $tw (f64x2.add (local.get $B1) (local.get $B2)))
                  (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
                  (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
                  (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tw) (local.get $tz))))
                  (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty)))))
                (else
                  (local.set $q0 (local.get $A0))
                  (local.set $q1 (local.get $A1))
                  (local.set $q2 (local.get $B2))
                  (local.set $q3 (local.get $B3))))))
          (v128.store offset=0 (local.get $q) (local.get $q0))
          (v128.store offset=64 (local.get $q) (local.get $q1))
          (v128.store offset=128 (local.get $q) (local.get $q2))
          (v128.store offset=192 (local.get $q) (local.get $q3))
          )
            (else
          ;; the two lanes along different axes: each lane's line on whole vectors, one lane of each kept
          (local.set $A0 (v128.load offset=0 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A1 (v128.load offset=64 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A2 (v128.load offset=128 (i32.add (local.get $o) (local.get $m0))))
          (local.set $A3 (v128.load offset=192 (i32.add (local.get $o) (local.get $m0))))
          (local.set $B0 (v128.load offset=0 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B1 (v128.load offset=64 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B2 (v128.load offset=128 (i32.add (local.get $o) (local.get $p0))))
          (local.set $B3 (v128.load offset=192 (i32.add (local.get $o) (local.get $p0))))
          (if (i32.eq (local.get $a0) (i32.const 1))
            (then
              (local.set $tx (f64x2.add (local.get $A0) (local.get $A2)))
              (local.set $tz (f64x2.add (local.get $A1) (local.get $A3)))
              (local.set $ty (f64x2.sub (local.get $B0) (local.get $B2)))
              (local.set $tw (f64x2.sub (local.get $B1) (local.get $B3)))
              (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
              (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
              (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty))))
              (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tz) (local.get $tw)))))
            (else
              (if (i32.eq (local.get $a0) (i32.const 2))
                (then
                  (local.set $tx (f64x2.add (local.get $A0) (local.get $A3)))
                  (local.set $tz (f64x2.sub (local.get $A1) (local.get $A2)))
                  (local.set $ty (f64x2.sub (local.get $B0) (local.get $B3)))
                  (local.set $tw (f64x2.add (local.get $B1) (local.get $B2)))
                  (local.set $q0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
                  (local.set $q1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
                  (local.set $q2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tw) (local.get $tz))))
                  (local.set $q3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty)))))
                (else
                  (local.set $q0 (local.get $A0))
                  (local.set $q1 (local.get $A1))
                  (local.set $q2 (local.get $B2))
                  (local.set $q3 (local.get $B3))))))
          (local.set $A0 (v128.load offset=0 (i32.add (local.get $o) (local.get $m1))))
          (local.set $A1 (v128.load offset=64 (i32.add (local.get $o) (local.get $m1))))
          (local.set $A2 (v128.load offset=128 (i32.add (local.get $o) (local.get $m1))))
          (local.set $A3 (v128.load offset=192 (i32.add (local.get $o) (local.get $m1))))
          (local.set $B0 (v128.load offset=0 (i32.add (local.get $o) (local.get $p1))))
          (local.set $B1 (v128.load offset=64 (i32.add (local.get $o) (local.get $p1))))
          (local.set $B2 (v128.load offset=128 (i32.add (local.get $o) (local.get $p1))))
          (local.set $B3 (v128.load offset=192 (i32.add (local.get $o) (local.get $p1))))
          (if (i32.eq (local.get $a1) (i32.const 1))
            (then
              (local.set $tx (f64x2.add (local.get $A0) (local.get $A2)))
              (local.set $tz (f64x2.add (local.get $A1) (local.get $A3)))
              (local.set $ty (f64x2.sub (local.get $B0) (local.get $B2)))
              (local.set $tw (f64x2.sub (local.get $B1) (local.get $B3)))
              (local.set $w0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
              (local.set $w1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
              (local.set $w2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty))))
              (local.set $w3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tz) (local.get $tw)))))
            (else
              (if (i32.eq (local.get $a1) (i32.const 2))
                (then
                  (local.set $tx (f64x2.add (local.get $A0) (local.get $A3)))
                  (local.set $tz (f64x2.sub (local.get $A1) (local.get $A2)))
                  (local.set $ty (f64x2.sub (local.get $B0) (local.get $B3)))
                  (local.set $tw (f64x2.add (local.get $B1) (local.get $B2)))
                  (local.set $w0 (f64x2.mul (local.get $h) (f64x2.add (local.get $tx) (local.get $ty))))
                  (local.set $w1 (f64x2.mul (local.get $h) (f64x2.add (local.get $tz) (local.get $tw))))
                  (local.set $w2 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tw) (local.get $tz))))
                  (local.set $w3 (f64x2.mul (local.get $h) (f64x2.sub (local.get $tx) (local.get $ty)))))
                (else
                  (local.set $w0 (local.get $A0))
                  (local.set $w1 (local.get $A1))
                  (local.set $w2 (local.get $B2))
                  (local.set $w3 (local.get $B3))))))
          (v128.store offset=0 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q0) (local.get $w0)))
          (v128.store offset=64 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q1) (local.get $w1)))
          (v128.store offset=128 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q2) (local.get $w2)))
          (v128.store offset=192 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q3) (local.get $w3)))
          ))))))
          (local.set $v (i32.add (local.get $v) (i32.const 1)))
          (br $vagain)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  )

;; $cp_land(lo, hi): THE TRAVEL lands. The three copies' vectors of every real of the span, SCRATCH to
;; CELLS, after the fifth sub-step of a frame.
(func $cp_land (param $lo i32) (param $hi i32)
  (local $x i32) (local $y i32) (local $z i32) (local $s i32) (local $o i32) (local $q i32)
  (local.set $z (local.get $lo))
  (block $czdone (loop $czagain
    (br_if $czdone (i32.gt_s (local.get $z) (local.get $hi)))
    (local.set $y (local.get $lo))
    (block $cydone (loop $cyagain
      (br_if $cydone (i32.gt_s (local.get $y) (local.get $hi)))
      (local.set $x (local.get $lo))
      (block $cxdone (loop $cxagain
        (br_if $cxdone (i32.gt_s (local.get $x) (local.get $hi)))
        (local.set $s (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8)))
        (local.set $o (i32.add (global.get $SCRATCH) (local.get $s)))
        (local.set $q (i32.add (global.get $CELLS) (local.get $s)))
        (v128.store offset=0 (local.get $q) (v128.load offset=0 (local.get $o)))
        (v128.store offset=16 (local.get $q) (v128.load offset=16 (local.get $o)))
        (v128.store offset=32 (local.get $q) (v128.load offset=32 (local.get $o)))
        (v128.store offset=64 (local.get $q) (v128.load offset=64 (local.get $o)))
        (v128.store offset=80 (local.get $q) (v128.load offset=80 (local.get $o)))
        (v128.store offset=96 (local.get $q) (v128.load offset=96 (local.get $o)))
        (v128.store offset=128 (local.get $q) (v128.load offset=128 (local.get $o)))
        (v128.store offset=144 (local.get $q) (v128.load offset=144 (local.get $o)))
        (v128.store offset=160 (local.get $q) (v128.load offset=160 (local.get $o)))
        (v128.store offset=192 (local.get $q) (v128.load offset=192 (local.get $o)))
        (v128.store offset=208 (local.get $q) (v128.load offset=208 (local.get $o)))
        (v128.store offset=224 (local.get $q) (v128.load offset=224 (local.get $o)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $cxagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $cyagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $czagain))))


;; $cp_read(cls, c, s, lax): THE READ, row lax of SPEC_LINE section 1's binding table at every site of
;; copy cls (referee `Line::read`). Row 0 is COPIES' read operand for operand; rows 1 to 3 put the
;; partner's half-turn sigma_x, sigma_y, sigma_z in. Every output from the OLD values; each product
;; formed first, then one add or sub. Copies other than cls and the three-together vector are untouched.
(func $cp_read (param $cls i32) (param $c f64) (param $s f64) (param $lax i32)
  (local $vc v128) (local $vs v128) (local $p i32) (local $end i32)
  (local $ru v128) (local $iu v128) (local $rd v128) (local $id v128)
  (local $wru v128) (local $wiu v128) (local $wrd v128) (local $wid v128)
  (local.set $vc (f64x2.splat (local.get $c)))
  (local.set $vs (f64x2.splat (local.get $s)))
  (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $cls) (i32.const 4))))
  (local.set $end (i32.add (local.get $p) (i32.shl (global.get $NS) (i32.const 8))))
  (block $done (loop $again
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $ru (v128.load offset=0 (local.get $p)))
    (local.set $iu (v128.load offset=64 (local.get $p)))
    (local.set $rd (v128.load offset=128 (local.get $p)))
    (local.set $id (v128.load offset=192 (local.get $p)))
    ;; the swapped lanes, s times swap(X)
    (local.set $wru (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $ru) (local.get $ru))))
    (local.set $wiu (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $iu) (local.get $iu))))
    (local.set $wrd (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $rd) (local.get $rd))))
    (local.set $wid (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $id) (local.get $id))))
    (if (i32.eqz (local.get $lax))
      (then   ;; plain: R' = cR + s swap(I), I' = cI - s swap(R), on u and on d
        (v128.store offset=0 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $ru)) (local.get $wiu)))
        (v128.store offset=64 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $iu)) (local.get $wru)))
        (v128.store offset=128 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wid)))
        (v128.store offset=192 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $id)) (local.get $wrd))))
      (else (if (i32.eq (local.get $lax) (i32.const 1))
      (then   ;; x
        (v128.store offset=0 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $ru)) (local.get $wid)))
        (v128.store offset=64 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $iu)) (local.get $wrd)))
        (v128.store offset=128 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wiu)))
        (v128.store offset=192 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $id)) (local.get $wru))))
      (else (if (i32.eq (local.get $lax) (i32.const 2))
      (then   ;; y
        (v128.store offset=0 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $ru)) (local.get $wrd)))
        (v128.store offset=64 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $iu)) (local.get $wid)))
        (v128.store offset=128 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wru)))
        (v128.store offset=192 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $id)) (local.get $wiu))))
      (else   ;; z
        (v128.store offset=0 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $ru)) (local.get $wiu)))
        (v128.store offset=64 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $iu)) (local.get $wru)))
        (v128.store offset=128 (local.get $p) (f64x2.sub (f64x2.mul (local.get $vc) (local.get $rd)) (local.get $wid)))
        (v128.store offset=192 (local.get $p) (f64x2.add (f64x2.mul (local.get $vc) (local.get $id)) (local.get $wrd)))))))))
    (local.set $p (i32.add (local.get $p) (i32.const 256)))
    (br $again))))

;; $cp_frame_fwd: one frame forward (SPEC_COPIES 3; referee `Copies::frame_forward`). At a beat's start
;; the pending read goes into the log and, on a copy, opens the beat; the five sub-steps, the thing by
;; frame r and the mirror by frame 2 - r with every hop reversed; t up by one; at the beat's end the
;; log's read closes it.
(func $cp_frame_fwd
  (local $t i32) (local $r i32) (local $lg i32)
  (local.set $t (i32.load offset=4 (global.get $HEADC)))   ;; t
  (local.set $r (i32.rem_s (local.get $t) (i32.const 3)))
  (local.set $lg (i32.add (global.get $LOG) (i32.mul (i32.div_s (local.get $t) (i32.const 3)) (i32.const 24))))
  (if (i32.eqz (local.get $r))
    (then
      (i32.store offset=0 (local.get $lg) (i32.load offset=8 (global.get $HEADC)))    ;; the log's cls from cls
      (i32.store offset=4 (local.get $lg) (i32.load offset=28 (global.get $HEADC)))   ;; the log's lax from lax
      (f64.store offset=8 (local.get $lg) (f64.load offset=40 (global.get $HEADC)))   ;; from cc
      (f64.store offset=16 (local.get $lg) (f64.load offset=48 (global.get $HEADC)))  ;; from ss
      (if (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0))
        (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg)) (f64.load offset=16 (local.get $lg)) (i32.load offset=4 (local.get $lg)))))))
  (call $cp_steps (local.get $r) (i32.const 0))
  (i32.store offset=4 (global.get $HEADC) (i32.add (local.get $t) (i32.const 1)))   ;; t
  (if (i32.eq (local.get $r) (i32.const 2))
    (then
      (if (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0))
        (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg)) (f64.load offset=16 (local.get $lg)) (i32.load offset=4 (local.get $lg))))))))

;; $cp_frame_back: one frame backward, the exact inverse in reals (SPEC_COPIES 3; referee
;; `Copies::frame_backward`). t down by one; at a beat's end the log's read undone; the five sub-steps
;; with every hop negated on both lanes; at a beat's start the log's read undone. The pending read is
;; not read.
(func $cp_frame_back
  (local $t i32) (local $r i32) (local $lg i32)
  (local.set $t (i32.sub (i32.load offset=4 (global.get $HEADC)) (i32.const 1)))
  (i32.store offset=4 (global.get $HEADC) (local.get $t))   ;; t
  (local.set $r (i32.rem_s (local.get $t) (i32.const 3)))
  (local.set $lg (i32.add (global.get $LOG) (i32.mul (i32.div_s (local.get $t) (i32.const 3)) (i32.const 24))))
  (if (i32.and (i32.eq (local.get $r) (i32.const 2)) (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0)))
    (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg))
            (f64.mul (f64.load offset=16 (local.get $lg)) (f64.const -1.0)) (i32.load offset=4 (local.get $lg)))))
  (call $cp_steps (local.get $r) (i32.const 1))
  (if (i32.and (i32.eqz (local.get $r)) (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0)))
    (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg))
            (f64.mul (f64.load offset=16 (local.get $lg)) (f64.const -1.0)) (i32.load offset=4 (local.get $lg))))))

;; cp_init(start) (export): the box zeroed, the pending read none, the thing (bit 0) and the mirror
;; (bit 1) at the centre of every copy, then the consolidator and the marks (SPEC_COPIES 3; referee
;; `Copies::cp_init`).
(func $cp_init (export "cp_init") (param $start i32)
  (local $v i32) (local $p i32)
  (call $cp_first_init)
  (call $cp_zero (global.get $CELLS) (i32.shl (global.get $NS) (i32.const 8)))
  (call $cp_zero (global.get $SCRATCH) (i32.shl (global.get $NS) (i32.const 8)))
  (call $cp_zero (global.get $BLOCKS) (i32.const 64))
  (call $cp_zero (global.get $LOG) (i32.const 64))
  (i64.store offset=64 (global.get $LOG) (i64.const 0))
  (v128.store (global.get $LINEB) (v128.const i64x2 0 0))   ;; SPEC_LINE amendment 1: the LINE block
  (call $cp_zero (global.get $OUT) (i32.const 512))
  (call $cp_zero (global.get $MARKS) (i32.mul (global.get $MAXM) (i32.const 52)))
  (i32.store offset=4  (global.get $HEADC) (i32.const 0))     ;; t
  (i32.store offset=16 (global.get $HEADC) (i32.const 0))     ;; mark_count
  (i32.store offset=12 (global.get $HEADC) (local.get $start)) ;; start
  (i32.store offset=8  (global.get $HEADC) (i32.const -1))    ;; cls
  (f64.store offset=32 (global.get $HEADC) (f64.const 0.0))   ;; ru
  (f64.store offset=40 (global.get $HEADC) (f64.const 1.0))   ;; cc
  (f64.store offset=48 (global.get $HEADC) (f64.const 0.0))   ;; ss
  (i32.store offset=28 (global.get $HEADC) (i32.const 0))     ;; lax: the pending read none
  (i32.store offset=56 (global.get $HEADC) (i32.eq (local.get $start) (i32.const 4)))   ;; lflag
  ;; the centre site, 19 + 38 (19 + 38 x 19), its real 0 in each copy
  (local.set $p (i32.add (global.get $CELLS)
    (i32.shl (i32.add (global.get $C) (i32.mul (global.get $L) (i32.add (global.get $C) (i32.mul (global.get $L) (global.get $C))))) (i32.const 8))))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $v) (i32.const 3)))
    (if (i32.and (local.get $start) (i32.const 1))
      (then (f64.store offset=0 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 1.0))))
    (if (i32.and (local.get $start) (i32.const 2))
      (then (f64.store offset=8 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 1.0))))
    ;; start 4 (SPEC_LINE 2): lane 0 holds u = 0.75, d = 0.5 + 0.25 i; the mirror empty
    (if (i32.eq (local.get $start) (i32.const 4))
      (then
        (f64.store offset=0 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 0.75))
        (f64.store offset=128 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 0.5))
        (f64.store offset=192 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 0.25))))
    (local.set $v (i32.add (local.get $v) (i32.const 1)))
    (br $again)))
  (drop (call $cp_marks_all)))

;; cp_set_read(c, u) (export) -> i32: the pending read (SPEC_COPIES 4; referee `Copies::cp_set_read`).
;; Returns 2 for a copy outside -1 to 2 and 1 for a tangent outside -2^26 to 2^26 (a NaN or an infinity
;; fails both comparisons), changing nothing; else 0, with cc and ss in S1R's Cayley form and OUT slots
;; 38 to 40 written.
(func $cp_set_read (export "cp_set_read") (param $c i32) (param $u f64) (result i32)
  (local $q f64) (local $w f64) (local $cc f64) (local $ss f64)
  (if (i32.or (i32.lt_s (local.get $c) (i32.const -1)) (i32.gt_s (local.get $c) (i32.const 2)))
    (then (return (i32.const 2))))
  (if (i32.eqz (i32.and (f64.ge (local.get $u) (f64.const -67108864.0)) (f64.le (local.get $u) (f64.const 67108864.0))))
    (then (return (i32.const 1))))
  (i32.store offset=8 (global.get $HEADC) (local.get $c))    ;; cls
  (i32.store offset=28 (global.get $HEADC) (i32.const 0))    ;; lax: the plain read (SPEC_LINE 2)
  (f64.store offset=32 (global.get $HEADC) (local.get $u))   ;; ru
  (local.set $q (f64.mul (local.get $u) (local.get $u)))
  (local.set $w (f64.add (f64.const 1.0) (local.get $q)))
  (local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))
  (local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (local.get $w)))
  (f64.store offset=40 (global.get $HEADC) (local.get $cc))  ;; cc
  (f64.store offset=48 (global.get $HEADC) (local.get $ss))  ;; ss
  (f64.store offset=304 (global.get $OUT) (f64.convert_i32_s (local.get $c)))
  (f64.store offset=312 (global.get $OUT) (local.get $cc))
  (f64.store offset=320 (global.get $OUT) (local.get $ss))
  (i32.const 0))

;; ---- SPEC_LINE section 2: the three line exports ------------------------------------------------------

;; ln_set_line(c, u, a) (export) -> i32: a pending line read (referee `Line::ln_set_line`). 2 for a copy
;; outside -1 to 2, else 1 for u failing the range tests, else 3 for an axis outside 0 to 2, each changing
;; nothing; else cp_set_read(c, u), then lax <- a + 1 (0 when c = -1) and lflag <- 1, and 0.
(func $ln_set_line (export "ln_set_line") (param $c i32) (param $u f64) (param $a i32) (result i32)
  (if (i32.or (i32.lt_s (local.get $c) (i32.const -1)) (i32.gt_s (local.get $c) (i32.const 2)))
    (then (return (i32.const 2))))
  (if (i32.eqz (i32.and (f64.ge (local.get $u) (f64.const -67108864.0)) (f64.le (local.get $u) (f64.const 67108864.0))))
    (then (return (i32.const 1))))
  (if (i32.or (i32.lt_s (local.get $a) (i32.const 0)) (i32.gt_s (local.get $a) (i32.const 2)))
    (then (return (i32.const 3))))
  (drop (call $cp_set_read (local.get $c) (local.get $u)))
  (i32.store offset=28 (global.get $HEADC)
    (select (i32.const 0) (i32.add (local.get $a) (i32.const 1)) (i32.lt_s (local.get $c) (i32.const 0))))
  (i32.store offset=56 (global.get $HEADC) (i32.const 1))   ;; lflag
  (i32.const 0))

;; ln_now(c, u, a) (export) -> i32: the line read now on copy c (referee `Line::ln_now`). 2, 1, 3 as
;; ln_set_line but with c outside 0 to 2; else cc and ss in cp_set_read's form kept in the LINE block,
;; row a + 1 at every site of copy c, lflag <- 1, the consolidator and the marks; mark_count. Neither t,
;; LOG, the pending read nor any other copy is touched.
(func $ln_now (export "ln_now") (param $c i32) (param $u f64) (param $a i32) (result i32)
  (local $q f64) (local $w f64) (local $cc f64) (local $ss f64)
  (if (i32.or (i32.lt_s (local.get $c) (i32.const 0)) (i32.gt_s (local.get $c) (i32.const 2)))
    (then (return (i32.const 2))))
  (if (i32.eqz (i32.and (f64.ge (local.get $u) (f64.const -67108864.0)) (f64.le (local.get $u) (f64.const 67108864.0))))
    (then (return (i32.const 1))))
  (if (i32.or (i32.lt_s (local.get $a) (i32.const 0)) (i32.gt_s (local.get $a) (i32.const 2)))
    (then (return (i32.const 3))))
  (local.set $q (f64.mul (local.get $u) (local.get $u)))
  (local.set $w (f64.add (f64.const 1.0) (local.get $q)))
  (local.set $cc (f64.div (f64.sub (f64.const 1.0) (local.get $q)) (local.get $w)))
  (local.set $ss (f64.div (f64.add (local.get $u) (local.get $u)) (local.get $w)))
  (f64.store offset=0 (global.get $LINEB) (local.get $cc))
  (f64.store offset=8 (global.get $LINEB) (local.get $ss))
  (call $cp_read (local.get $c) (local.get $cc) (local.get $ss) (i32.add (local.get $a) (i32.const 1)))
  (i32.store offset=56 (global.get $HEADC) (i32.const 1))   ;; lflag
  (call $cp_marks_all))

;; ln_clear(c) (export) -> i32: copy c's mirror lane emptied (referee `Line::ln_clear`). 2 for c outside
;; 0 to 2, changing nothing; else plus zero in lane 1 of the copy's four reals at every site, lflag <- 1,
;; the consolidator and the marks; mark_count.
(func $ln_clear (export "ln_clear") (param $c i32) (result i32)
  (local $p i32) (local $end i32)
  (if (i32.or (i32.lt_s (local.get $c) (i32.const 0)) (i32.gt_s (local.get $c) (i32.const 2)))
    (then (return (i32.const 2))))
  (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $c) (i32.const 4))))
  (local.set $end (i32.add (local.get $p) (i32.shl (global.get $NS) (i32.const 8))))
  (block $done (loop $again
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (f64.store offset=8 (local.get $p) (f64.const 0.0))
    (f64.store offset=72 (local.get $p) (f64.const 0.0))
    (f64.store offset=136 (local.get $p) (f64.const 0.0))
    (f64.store offset=200 (local.get $p) (f64.const 0.0))
    (local.set $p (i32.add (local.get $p) (i32.const 256)))
    (br $again)))
  (i32.store offset=56 (global.get $HEADC) (i32.const 1))   ;; lflag
  (call $cp_marks_all))
