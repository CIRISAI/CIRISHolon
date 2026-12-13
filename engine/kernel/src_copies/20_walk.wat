;; =====================================================================================================
;; 20_walk.wat -- tier COPIES, the walk on three copies and their mirrors, and the read at the beat's ends.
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

;; $cp_line(a, pa, pb) -> v128 x 4: S1's sub-step line on whole vectors (SPEC_COPIES 3), the minus
;; operand at byte address pa and the plus operand at pb, each the address of real 0 of one copy's vector.
;; Results: u_re, u_im, d_re, d_im.
(func $cp_line (param $a i32) (param $pa i32) (param $pb i32) (result v128 v128 v128 v128)
  (local $h v128) (local $x v128) (local $y v128) (local $z v128) (local $w v128)
  (local.set $h (f64x2.splat (f64.const 0.5)))
  (if (result v128 v128 v128 v128) (i32.eq (local.get $a) (i32.const 1))
    (then
      ;; axis 1: t1 = A_u + A_d, t2 = B_u - B_d, real parts in x and y, imaginary parts in z and w
      (local.set $x (f64x2.add (v128.load offset=0 (local.get $pa)) (v128.load offset=128 (local.get $pa))))
      (local.set $z (f64x2.add (v128.load offset=64 (local.get $pa)) (v128.load offset=192 (local.get $pa))))
      (local.set $y (f64x2.sub (v128.load offset=0 (local.get $pb)) (v128.load offset=128 (local.get $pb))))
      (local.set $w (f64x2.sub (v128.load offset=64 (local.get $pb)) (v128.load offset=192 (local.get $pb))))
      (f64x2.mul (local.get $h) (f64x2.add (local.get $x) (local.get $y)))
      (f64x2.mul (local.get $h) (f64x2.add (local.get $z) (local.get $w)))
      (f64x2.mul (local.get $h) (f64x2.sub (local.get $x) (local.get $y)))
      (f64x2.mul (local.get $h) (f64x2.sub (local.get $z) (local.get $w))))
    (else
      (if (result v128 v128 v128 v128) (i32.eq (local.get $a) (i32.const 2))
        (then
          ;; axis 2: p_re in x, p_im in z, q_re in y, q_im in w
          (local.set $x (f64x2.add (v128.load offset=0 (local.get $pa)) (v128.load offset=192 (local.get $pa))))
          (local.set $z (f64x2.sub (v128.load offset=64 (local.get $pa)) (v128.load offset=128 (local.get $pa))))
          (local.set $y (f64x2.sub (v128.load offset=0 (local.get $pb)) (v128.load offset=192 (local.get $pb))))
          (local.set $w (f64x2.add (v128.load offset=64 (local.get $pb)) (v128.load offset=128 (local.get $pb))))
          (f64x2.mul (local.get $h) (f64x2.add (local.get $x) (local.get $y)))
          (f64x2.mul (local.get $h) (f64x2.add (local.get $z) (local.get $w)))
          (f64x2.mul (local.get $h) (f64x2.sub (local.get $w) (local.get $z)))
          (f64x2.mul (local.get $h) (f64x2.sub (local.get $x) (local.get $y))))
        (else
          ;; axis 3: u from the minus site, d from the plus site
          (v128.load offset=0 (local.get $pa))
          (v128.load offset=64 (local.get $pa))
          (v128.load offset=128 (local.get $pb))
          (v128.load offset=192 (local.get $pb)))))))

;; $cp_sub(a0, n0, a1, n1): one sub-step on the pair (SPEC_COPIES 3), the thing's lane by axis a0 and hop
;; n0, the mirror's by axis a1 and hop n1, every copy, every site in index order into SCRATCH, then the
;; copies' vectors back to CELLS (referee `Copies::sub_step`).
(func $cp_sub (param $a0 i32) (param $n0 i32) (param $a1 i32) (param $n1 i32)
  (local $x i32) (local $y i32) (local $z i32) (local $i i32) (local $v i32)
  (local $m0 i32) (local $p0 i32) (local $m1 i32) (local $p1 i32) (local $o i32)
  (local $q0 v128) (local $q1 v128) (local $q2 v128) (local $q3 v128)
  (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $w3 v128)
  (local $q i32) (local $end i32)
  ;; one pass per site, z outermost, then y, then x: site index order
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_s (local.get $z) (global.get $L)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_s (local.get $y) (global.get $L)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_s (local.get $x) (global.get $L)))
        (local.set $m0 (call $cp_nb (local.get $x) (local.get $y) (local.get $z) (local.get $a0) (i32.sub (i32.const 0) (local.get $n0))))
        (local.set $p0 (call $cp_nb (local.get $x) (local.get $y) (local.get $z) (local.get $a0) (local.get $n0)))
        (local.set $m1 (call $cp_nb (local.get $x) (local.get $y) (local.get $z) (local.get $a1) (i32.sub (i32.const 0) (local.get $n1))))
        (local.set $p1 (call $cp_nb (local.get $x) (local.get $y) (local.get $z) (local.get $a1) (local.get $n1)))
        ;; each copy: the thing's result and the mirror's result on whole vectors, one lane of each kept
        (local.set $v (i32.const 0))
        (block $vdone (loop $vagain
          (br_if $vdone (i32.ge_s (local.get $v) (i32.const 3)))
          (local.set $o (i32.add (global.get $CELLS) (i32.shl (local.get $v) (i32.const 4))))
          (call $cp_line (local.get $a0) (i32.add (local.get $o) (local.get $m0)) (i32.add (local.get $o) (local.get $p0)))
          (local.set $q3) (local.set $q2) (local.set $q1) (local.set $q0)
          (call $cp_line (local.get $a1) (i32.add (local.get $o) (local.get $m1)) (i32.add (local.get $o) (local.get $p1)))
          (local.set $w3) (local.set $w2) (local.set $w1) (local.set $w0)
          (local.set $q (i32.add (i32.add (global.get $SCRATCH) (i32.shl (local.get $i) (i32.const 8))) (i32.shl (local.get $v) (i32.const 4))))
          (v128.store offset=0 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q0) (local.get $w0)))
          (v128.store offset=64 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q1) (local.get $w1)))
          (v128.store offset=128 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q2) (local.get $w2)))
          (v128.store offset=192 (local.get $q)
            (i8x16.shuffle 0 1 2 3 4 5 6 7 24 25 26 27 28 29 30 31 (local.get $q3) (local.get $w3)))
          (local.set $v (i32.add (local.get $v) (i32.const 1)))
          (br $vagain)))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  ;; THE TRAVEL lands: the three copies' vectors of every real, SCRATCH to CELLS, 48 bytes each
  (local.set $q (i32.const 0))
  (local.set $end (i32.shl (global.get $NS) (i32.const 8)))
  (block $cdone (loop $cagain
    (br_if $cdone (i32.ge_u (local.get $q) (local.get $end)))
    (local.set $o (i32.add (global.get $SCRATCH) (local.get $q)))
    (local.set $i (i32.add (global.get $CELLS) (local.get $q)))
    (v128.store offset=0 (local.get $i) (v128.load offset=0 (local.get $o)))
    (v128.store offset=16 (local.get $i) (v128.load offset=16 (local.get $o)))
    (v128.store offset=32 (local.get $i) (v128.load offset=32 (local.get $o)))
    (local.set $q (i32.add (local.get $q) (i32.const 64)))
    (br $cagain))))

;; $cp_read(cls, c, s): THE READ, E(c, s) at every site of copy cls (SPEC_COPIES 4; referee
;; `Copies::read`): for u and for d, R' = (c R) + (s swap I) and I' = (c I) - (s swap R), from the OLD
;; R and I. Copies other than cls and the three-together vector are not touched.
(func $cp_read (param $cls i32) (param $c f64) (param $s f64)
  (local $vc v128) (local $vs v128) (local $p i32) (local $end i32) (local $r v128) (local $im v128)
  (local.set $vc (f64x2.splat (local.get $c)))
  (local.set $vs (f64x2.splat (local.get $s)))
  (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $cls) (i32.const 4))))
  (local.set $end (i32.add (local.get $p) (i32.shl (global.get $NS) (i32.const 8))))
  (block $done (loop $again
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    ;; u: real at +0, imaginary at +64
    (local.set $r (v128.load offset=0 (local.get $p)))
    (local.set $im (v128.load offset=64 (local.get $p)))
    (v128.store offset=0 (local.get $p)
      (f64x2.add (f64x2.mul (local.get $vc) (local.get $r))
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $im) (local.get $im)))))
    (v128.store offset=64 (local.get $p)
      (f64x2.sub (f64x2.mul (local.get $vc) (local.get $im))
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $r) (local.get $r)))))
    ;; d: real at +128, imaginary at +192
    (local.set $r (v128.load offset=128 (local.get $p)))
    (local.set $im (v128.load offset=192 (local.get $p)))
    (v128.store offset=128 (local.get $p)
      (f64x2.add (f64x2.mul (local.get $vc) (local.get $r))
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $im) (local.get $im)))))
    (v128.store offset=192 (local.get $p)
      (f64x2.sub (f64x2.mul (local.get $vc) (local.get $im))
        (f64x2.mul (local.get $vs) (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $r) (local.get $r)))))
    (local.set $p (i32.add (local.get $p) (i32.const 256)))
    (br $again))))

;; $cp_frame_fwd: one frame forward (SPEC_COPIES 3; referee `Copies::frame_forward`). At a beat's start
;; the pending read goes into the log and, on a copy, opens the beat; the five sub-steps, the thing by
;; frame r and the mirror by frame 2 - r with every hop reversed; t up by one; at the beat's end the
;; log's read closes it.
(func $cp_frame_fwd
  (local $t i32) (local $r i32) (local $k i32) (local $h0 i32) (local $h1 i32) (local $lg i32)
  (local.set $t (i32.load offset=4 (global.get $HEADC)))   ;; t
  (local.set $r (i32.rem_s (local.get $t) (i32.const 3)))
  (local.set $lg (i32.add (global.get $LOG) (i32.mul (i32.div_s (local.get $t) (i32.const 3)) (i32.const 24))))
  (if (i32.eqz (local.get $r))
    (then
      (i32.store offset=0 (local.get $lg) (i32.load offset=8 (global.get $HEADC)))    ;; the log's cls from cls
      (i32.store offset=4 (local.get $lg) (i32.const 0))
      (f64.store offset=8 (local.get $lg) (f64.load offset=40 (global.get $HEADC)))   ;; from cc
      (f64.store offset=16 (local.get $lg) (f64.load offset=48 (global.get $HEADC)))  ;; from ss
      (if (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0))
        (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg)) (f64.load offset=16 (local.get $lg)))))))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $k) (i32.const 5)))
    (local.set $h0 (call $cp_hop (local.get $r) (local.get $k)))
    (local.set $h1 (call $cp_hop (i32.sub (i32.const 2) (local.get $r)) (local.get $k)))
    (call $cp_sub
      (i32.shr_s (local.get $h0) (i32.const 2)) (i32.and (local.get $h0) (i32.const 3))
      (i32.shr_s (local.get $h1) (i32.const 2)) (i32.sub (i32.const 0) (i32.and (local.get $h1) (i32.const 3))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $again)))
  (i32.store offset=4 (global.get $HEADC) (i32.add (local.get $t) (i32.const 1)))   ;; t
  (if (i32.eq (local.get $r) (i32.const 2))
    (then
      (if (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0))
        (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg)) (f64.load offset=16 (local.get $lg))))))))

;; $cp_frame_back: one frame backward, the exact inverse in reals (SPEC_COPIES 3; referee
;; `Copies::frame_backward`). t down by one; at a beat's end the log's read undone; the five sub-steps
;; with every hop negated on both lanes; at a beat's start the log's read undone. The pending read is
;; not read.
(func $cp_frame_back
  (local $t i32) (local $r i32) (local $k i32) (local $h0 i32) (local $h1 i32) (local $lg i32)
  (local.set $t (i32.sub (i32.load offset=4 (global.get $HEADC)) (i32.const 1)))
  (i32.store offset=4 (global.get $HEADC) (local.get $t))   ;; t
  (local.set $r (i32.rem_s (local.get $t) (i32.const 3)))
  (local.set $lg (i32.add (global.get $LOG) (i32.mul (i32.div_s (local.get $t) (i32.const 3)) (i32.const 24))))
  (if (i32.and (i32.eq (local.get $r) (i32.const 2)) (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0)))
    (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg))
            (f64.mul (f64.load offset=16 (local.get $lg)) (f64.const -1.0)))))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $k) (i32.const 5)))
    (local.set $h0 (call $cp_hop (local.get $r) (local.get $k)))
    (local.set $h1 (call $cp_hop (i32.sub (i32.const 2) (local.get $r)) (local.get $k)))
    (call $cp_sub
      (i32.shr_s (local.get $h0) (i32.const 2)) (i32.sub (i32.const 0) (i32.and (local.get $h0) (i32.const 3)))
      (i32.shr_s (local.get $h1) (i32.const 2)) (i32.and (local.get $h1) (i32.const 3)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $again)))
  (if (i32.and (i32.eqz (local.get $r)) (i32.ge_s (i32.load offset=0 (local.get $lg)) (i32.const 0)))
    (then (call $cp_read (i32.load offset=0 (local.get $lg)) (f64.load offset=8 (local.get $lg))
            (f64.mul (f64.load offset=16 (local.get $lg)) (f64.const -1.0))))))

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
  (call $cp_zero (global.get $OUT) (i32.const 512))
  (call $cp_zero (global.get $MARKS) (i32.mul (global.get $MAXM) (i32.const 52)))
  (i32.store offset=4  (global.get $HEADC) (i32.const 0))     ;; t
  (i32.store offset=16 (global.get $HEADC) (i32.const 0))     ;; mark_count
  (i32.store offset=12 (global.get $HEADC) (local.get $start)) ;; start
  (i32.store offset=8  (global.get $HEADC) (i32.const -1))    ;; cls
  (f64.store offset=32 (global.get $HEADC) (f64.const 0.0))   ;; ru
  (f64.store offset=40 (global.get $HEADC) (f64.const 1.0))   ;; cc
  (f64.store offset=48 (global.get $HEADC) (f64.const 0.0))   ;; ss
  ;; the centre site, 19 + 38 (19 + 38 x 19), its real 0 in each copy
  (local.set $p (i32.add (global.get $CELLS)
    (i32.shl (i32.add (global.get $C) (i32.mul (global.get $L) (i32.add (global.get $C) (i32.mul (global.get $L) (global.get $C))))) (i32.const 8))))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $v) (i32.const 3)))
    (if (i32.and (local.get $start) (i32.const 1))
      (then (f64.store offset=0 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 1.0))))
    (if (i32.and (local.get $start) (i32.const 2))
      (then (f64.store offset=8 (i32.add (local.get $p) (i32.shl (local.get $v) (i32.const 4))) (f64.const 1.0))))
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
