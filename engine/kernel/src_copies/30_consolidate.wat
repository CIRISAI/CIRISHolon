;; =====================================================================================================
;; 30_consolidate.wat -- tier COPIES, the consolidator: the three together, alike, and the totals.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   After the frames, one pass over the box. It adds the three copies into the fourth vector (the three
;;   together), checks whether the three copies hold the same bits everywhere (three copies, one set of
;;   bits), and sums, for each copy and for its thing and its mirror, how much there is, how far it has
;;   spread along each direction, and how far its front has reached. Then the share each copy holds.
;;
;; WHY IT EXISTS.
;;   The picture and the gates need these without the host adding anything. For a copy no read has
;;   touched, the thing's sums are tier S1P's w3_norm, w3_m2 and w3_reach in every bit (G-C2); the
;;   shares are a third each because each copy keeps its weight (G-C5).
;;
;; LADDER AND STRAIGHT LINE.  The scene of the three copies: "three copies, one digest". Steps 3 and 6.
;; LEAN.    ForcedThree.lean, `three_copies` (alike); the shares rest on each copy's unitary walk and read.
;; SPEC.    engine/kernel/SPEC_COPIES.md sections 5 and 6.
;; REFEREE. engine/crates/holon-kernel-ref/src/copies.rs, `Copies::consolidate`. Bit for bit.
;;
;; MEMORY IT OWNS.
;;   Vector 3 of every site of $CELLS (the three together); $OUT, all 64 slots. Header: alike @24.
;;   Reads the copies' vectors, the header t @4, cls @8, cc @40, ss @48, and $LOG.
;;
;; CALLS.     none outside this fragment.
;; CALLED BY. 40_marks.wat ($cp_marks_all).
;; EXPORTS.   none.
;; CERTIFIED. engine/kernel/COPIES_RESULTS.md; gate_copies.mjs G-C1, G-C2, G-C5.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   One pass in site index order. The three together is (copy 0 + copy 1) + copy 2, lane-wise. A weight
;;   is ((u_re u_re + u_im u_im) + d_re d_re) + d_im d_im. Every sum starts at plus zero and takes one
;;   term a site in index order; the spread's term is the factor (the displacement, as f64, squared)
;;   times the weight. The sums are carried lane by lane in OUT's own slots, each the scalar left-to-right
;;   sum of its lane.
;;
;; CONSTANTS.
;;   OUT slots by byte: 0, 8, 16 the things' weights; 24, 32, 40 the mirrors'; 48 to 64 the shares; 72
;;   the whole; 80 alike; 88, 96 the three together; 104 t; 112 to 176 the things' spreads; 184 to 248
;;   the mirrors'; 256 to 296 the reaches; 304 to 320 the pending read; 328 to 344 the log's copies.
;; =====================================================================================================

;; $cp_add_out(k, x): OUT slot k takes x added (the running sum of one lane).
(func $cp_add_out (param $k i32) (param $x f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3))))
  (f64.store (local.get $p) (f64.add (f64.load (local.get $p)) (local.get $x))))

;; $cp_rho(p) -> f64: the weight of one lane, its four reals at p, p + 64, p + 128, p + 192.
(func $cp_rho (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=64 (local.get $p)) (f64.load offset=64 (local.get $p))))
      (f64.mul (f64.load offset=128 (local.get $p)) (f64.load offset=128 (local.get $p))))
    (f64.mul (f64.load offset=192 (local.get $p)) (f64.load offset=192 (local.get $p)))))

;; $cp_lit(p) -> i32: 1 if any of one lane's four reals at p is not zero (minus zero counts as zero).
(func $cp_lit (param $p i32) (result i32)
  (i32.or
    (i32.or (f64.ne (f64.load offset=0 (local.get $p)) (f64.const 0.0)) (f64.ne (f64.load offset=64 (local.get $p)) (f64.const 0.0)))
    (i32.or (f64.ne (f64.load offset=128 (local.get $p)) (f64.const 0.0)) (f64.ne (f64.load offset=192 (local.get $p)) (f64.const 0.0)))))

;; $cp_consolidate: the pass and OUT (SPEC_COPIES 5 and 6; referee `Copies::consolidate`).
(func $cp_consolidate
  (local $k i32) (local $x i32) (local $y i32) (local $z i32) (local $s i32) (local $j i32)
  (local $v i32) (local $l i32) (local $p i32) (local $rho f64) (local $ext i32) (local $e i32)
  (local $f0 f64) (local $f1 f64) (local $f2 f64) (local $acc v128) (local $a v128) (local $b v128) (local $c v128)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $w f64) (local $s0 f64) (local $s1 f64) (local $s2 f64)
  ;; every slot to plus zero
  (block $zd (loop $za
    (br_if $zd (i32.ge_s (local.get $k) (i32.const 64)))
    (f64.store (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3))) (f64.const 0.0))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $za)))
  (local.set $acc (v128.const i64x2 0 0))
  ;; one pass per site, z outermost: site index order
  (block $zdone (loop $zagain
    (br_if $zdone (i32.ge_s (local.get $z) (global.get $L)))
    (local.set $y (i32.const 0))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.ge_s (local.get $y) (global.get $L)))
      (local.set $x (i32.const 0))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.ge_s (local.get $x) (global.get $L)))
        (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $s) (i32.const 8))))
        ;; the factors and the farthest displacement of this site
        (local.set $f0 (f64.mul (f64.convert_i32_s (i32.sub (local.get $x) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $x) (global.get $C)))))
        (local.set $f1 (f64.mul (f64.convert_i32_s (i32.sub (local.get $y) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $y) (global.get $C)))))
        (local.set $f2 (f64.mul (f64.convert_i32_s (i32.sub (local.get $z) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $z) (global.get $C)))))
        (local.set $ext (i32.const 0))
        (local.set $e (i32.sub (local.get $x) (global.get $C)))
        (if (i32.lt_s (local.get $e) (i32.const 0)) (then (local.set $e (i32.sub (i32.const 0) (local.get $e)))))
        (if (i32.gt_s (local.get $e) (local.get $ext)) (then (local.set $ext (local.get $e))))
        (local.set $e (i32.sub (local.get $y) (global.get $C)))
        (if (i32.lt_s (local.get $e) (i32.const 0)) (then (local.set $e (i32.sub (i32.const 0) (local.get $e)))))
        (if (i32.gt_s (local.get $e) (local.get $ext)) (then (local.set $ext (local.get $e))))
        (local.set $e (i32.sub (local.get $z) (global.get $C)))
        (if (i32.lt_s (local.get $e) (i32.const 0)) (then (local.set $e (i32.sub (i32.const 0) (local.get $e)))))
        (if (i32.gt_s (local.get $e) (local.get $ext)) (then (local.set $ext (local.get $e))))
        ;; 1. the three together and 2. alike, real by real
        (local.set $j (i32.const 0))
        (block $jdone (loop $jagain
          (br_if $jdone (i32.ge_s (local.get $j) (i32.const 256)))
          (local.set $a (v128.load offset=0 (i32.add (local.get $p) (local.get $j))))
          (local.set $b (v128.load offset=16 (i32.add (local.get $p) (local.get $j))))
          (local.set $c (v128.load offset=32 (i32.add (local.get $p) (local.get $j))))
          (v128.store offset=48 (i32.add (local.get $p) (local.get $j)) (f64x2.add (f64x2.add (local.get $a) (local.get $b)) (local.get $c)))
          (local.set $acc (v128.or (local.get $acc) (v128.or (v128.xor (local.get $a) (local.get $b)) (v128.xor (local.get $a) (local.get $c)))))
          (local.set $j (i32.add (local.get $j) (i32.const 64)))
          (br $jagain)))
        ;; 3, 4, 5. weights, sums, reach, each vector and lane
        (local.set $v (i32.const 0))
        (block $vdone (loop $vagain
          (br_if $vdone (i32.ge_s (local.get $v) (i32.const 4)))
          (local.set $l (i32.const 0))
          (block $ldone (loop $lagain
            (br_if $ldone (i32.ge_s (local.get $l) (i32.const 2)))
            (local.set $rho (call $cp_rho (i32.add (local.get $p) (i32.add (i32.shl (local.get $v) (i32.const 4)) (i32.shl (local.get $l) (i32.const 3))))))
            (if (i32.lt_s (local.get $v) (i32.const 3))
              (then
                ;; weight slot 3 l + v; spread slots 14 + 9 l + 3 v + a; reach slot 32 + 3 l + v
                (call $cp_add_out (i32.add (i32.mul (local.get $l) (i32.const 3)) (local.get $v)) (local.get $rho))
                (call $cp_add_out (i32.add (i32.add (i32.const 14) (i32.mul (local.get $l) (i32.const 9))) (i32.mul (local.get $v) (i32.const 3))) (f64.mul (local.get $f0) (local.get $rho)))
                (call $cp_add_out (i32.add (i32.add (i32.const 15) (i32.mul (local.get $l) (i32.const 9))) (i32.mul (local.get $v) (i32.const 3))) (f64.mul (local.get $f1) (local.get $rho)))
                (call $cp_add_out (i32.add (i32.add (i32.const 16) (i32.mul (local.get $l) (i32.const 9))) (i32.mul (local.get $v) (i32.const 3))) (f64.mul (local.get $f2) (local.get $rho)))
                (if (call $cp_lit (i32.add (local.get $p) (i32.add (i32.shl (local.get $v) (i32.const 4)) (i32.shl (local.get $l) (i32.const 3)))))
                  (then
                    (local.set $k (i32.add (global.get $OUT) (i32.shl (i32.add (i32.add (i32.const 32) (i32.mul (local.get $l) (i32.const 3))) (local.get $v)) (i32.const 3))))
                    (if (f64.gt (f64.convert_i32_s (local.get $ext)) (f64.load (local.get $k)))
                      (then (f64.store (local.get $k) (f64.convert_i32_s (local.get $ext))))))))
              (else
                ;; the three together's weight, slots 11 and 12
                (call $cp_add_out (i32.add (i32.const 11) (local.get $l)) (local.get $rho))))
            (local.set $l (i32.add (local.get $l) (i32.const 1)))
            (br $lagain)))
          (local.set $v (i32.add (local.get $v) (i32.const 1)))
          (br $vagain)))
        (local.set $s (i32.add (local.get $s) (i32.const 1)))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  ;; alike: no bit differs anywhere
  (i32.store offset=24 (global.get $HEADC) (i32.eqz (v128.any_true (local.get $acc))))   ;; alike
  ;; the shares, in scalar
  (local.set $n0 (f64.add (f64.load offset=0 (global.get $OUT)) (f64.load offset=24 (global.get $OUT))))
  (local.set $n1 (f64.add (f64.load offset=8 (global.get $OUT)) (f64.load offset=32 (global.get $OUT))))
  (local.set $n2 (f64.add (f64.load offset=16 (global.get $OUT)) (f64.load offset=40 (global.get $OUT))))
  (local.set $w (f64.add (f64.add (local.get $n0) (local.get $n1)) (local.get $n2)))
  (if (f64.ne (local.get $w) (f64.const 0.0))
    (then
      (local.set $s0 (f64.div (local.get $n0) (local.get $w)))
      (local.set $s1 (f64.div (local.get $n1) (local.get $w)))
      (local.set $s2 (f64.div (local.get $n2) (local.get $w)))))
  (f64.store offset=48 (global.get $OUT) (local.get $s0))
  (f64.store offset=56 (global.get $OUT) (local.get $s1))
  (f64.store offset=64 (global.get $OUT) (local.get $s2))
  (f64.store offset=72 (global.get $OUT) (f64.add (f64.add (local.get $s0) (local.get $s1)) (local.get $s2)))
  (f64.store offset=80 (global.get $OUT) (f64.convert_i32_s (i32.load offset=24 (global.get $HEADC))))   ;; alike
  (f64.store offset=104 (global.get $OUT) (f64.convert_i32_s (i32.load offset=4 (global.get $HEADC))))   ;; t
  (f64.store offset=304 (global.get $OUT) (f64.convert_i32_s (i32.load offset=8 (global.get $HEADC))))   ;; cls
  (f64.store offset=312 (global.get $OUT) (f64.load offset=40 (global.get $HEADC)))                      ;; cc
  (f64.store offset=320 (global.get $OUT) (f64.load offset=48 (global.get $HEADC)))                      ;; ss
  (f64.store offset=328 (global.get $OUT) (f64.convert_i32_s (i32.load offset=0 (global.get $LOG))))
  (f64.store offset=336 (global.get $OUT) (f64.convert_i32_s (i32.load offset=24 (global.get $LOG))))
  (f64.store offset=344 (global.get $OUT) (f64.convert_i32_s (i32.load offset=48 (global.get $LOG)))))
