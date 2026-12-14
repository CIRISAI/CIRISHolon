;; =====================================================================================================
;; 30_consolidate.wat -- tier LINE (SPEC_LINE.md), forked from tier COPIES: the consolidator and the flavour vector.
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

;; $cp_lane_out(k0, k1, acc): an accumulator's two lanes to OUT slots k0 (the thing) and k1 (the
;; mirror), passed through the first 16 bytes of SCRATCH, the travel's buffer, which no gate reads.
(func $cp_lane_out (param $k0 i32) (param $k1 i32) (param $acc v128)
  (v128.store (global.get $SCRATCH) (local.get $acc))
  (f64.store (i32.add (global.get $OUT) (i32.shl (local.get $k0) (i32.const 3))) (f64.load offset=0 (global.get $SCRATCH)))
  (f64.store (i32.add (global.get $OUT) (i32.shl (local.get $k1) (i32.const 3))) (f64.load offset=8 (global.get $SCRATCH))))

;; $cp_rho2(p) -> v128: the weights of both lanes of one vector, its four reals at p, p + 64, p + 128,
;; p + 192: ((u_re u_re + u_im u_im) + d_re d_re) + d_im d_im, lane-wise.
(func $cp_rho2 (param $p i32) (result v128)
  (f64x2.add
    (f64x2.add
      (f64x2.add
        (f64x2.mul (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $p)))
        (f64x2.mul (v128.load offset=64 (local.get $p)) (v128.load offset=64 (local.get $p))))
      (f64x2.mul (v128.load offset=128 (local.get $p)) (v128.load offset=128 (local.get $p))))
    (f64x2.mul (v128.load offset=192 (local.get $p)) (v128.load offset=192 (local.get $p)))))

;; $cp_reach(slot, p, ext): if lane (at p) of a copy has any real not zero, OUT slot takes ext when ext
;; is larger.
(func $cp_reach (param $slot i32) (param $p i32) (param $ext i32)
  (local $k i32)
  (if (call $cp_lit (local.get $p))
    (then
      (local.set $k (i32.add (global.get $OUT) (i32.shl (local.get $slot) (i32.const 3))))
      (if (f64.gt (f64.convert_i32_s (local.get $ext)) (f64.load (local.get $k)))
        (then (f64.store (local.get $k) (f64.convert_i32_s (local.get $ext))))))))

;; $ln_sum2(acc) -> f64: an accumulator's lane 0 plus its lane 1, through SCRATCH's first 16 bytes.
(func $ln_sum2 (param $acc v128) (result f64)
  (v128.store (global.get $SCRATCH) (local.get $acc))
  (f64.add (f64.load offset=0 (global.get $SCRATCH)) (f64.load offset=8 (global.get $SCRATCH))))

;; $ln_flavour(lo, hi): SPEC_LINE section 2's flavour vector (referee `Line::flavour`). Per copy v, per
;; site in index order within the extent (every site beyond is plus zero, so every term there is plus
;; zero), lane by lane: bx = (u_re d_re) + (u_im d_im), by = (u_re d_im) - (u_im d_re),
;; bz = ((u_re u_re) + (u_im u_im)) - ((d_re d_re) + (d_im d_im)), each summed from plus zero. Then
;; Bx = 2.0 (lane0 + lane1), By the same, Bz = lane0 + lane1, into OUT 44 + 3 v + k; then OUT 53 and 54
;; from the LINE block (amendment 1).
(func $ln_flavour (param $lo i32) (param $hi i32)
  (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $v i32) (local $q i32)
  (local $ru v128) (local $iu v128) (local $rd v128) (local $id v128)
  (local $x0 v128) (local $y0 v128) (local $z0 v128)
  (local $x1 v128) (local $y1 v128) (local $z1 v128)
  (local $x2 v128) (local $y2 v128) (local $z2 v128)
  (local.set $z (local.get $lo))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.gt_s (local.get $z) (local.get $hi)))
    (local.set $y (local.get $lo))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.gt_s (local.get $y) (local.get $hi)))
      (local.set $x (local.get $lo))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.gt_s (local.get $x) (local.get $hi)))
        (local.set $p (i32.add (global.get $CELLS)
          (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8))))
        ;; copy 0
        (local.set $ru (v128.load offset=0 (local.get $p)))
        (local.set $iu (v128.load offset=64 (local.get $p)))
        (local.set $rd (v128.load offset=128 (local.get $p)))
        (local.set $id (v128.load offset=192 (local.get $p)))
        (local.set $x0 (f64x2.add (local.get $x0) (f64x2.add (f64x2.mul (local.get $ru) (local.get $rd)) (f64x2.mul (local.get $iu) (local.get $id)))))
        (local.set $y0 (f64x2.add (local.get $y0) (f64x2.sub (f64x2.mul (local.get $ru) (local.get $id)) (f64x2.mul (local.get $iu) (local.get $rd)))))
        (local.set $z0 (f64x2.add (local.get $z0)
          (f64x2.sub (f64x2.add (f64x2.mul (local.get $ru) (local.get $ru)) (f64x2.mul (local.get $iu) (local.get $iu)))
                     (f64x2.add (f64x2.mul (local.get $rd) (local.get $rd)) (f64x2.mul (local.get $id) (local.get $id))))))
        ;; copy 1
        (local.set $ru (v128.load offset=16 (local.get $p)))
        (local.set $iu (v128.load offset=80 (local.get $p)))
        (local.set $rd (v128.load offset=144 (local.get $p)))
        (local.set $id (v128.load offset=208 (local.get $p)))
        (local.set $x1 (f64x2.add (local.get $x1) (f64x2.add (f64x2.mul (local.get $ru) (local.get $rd)) (f64x2.mul (local.get $iu) (local.get $id)))))
        (local.set $y1 (f64x2.add (local.get $y1) (f64x2.sub (f64x2.mul (local.get $ru) (local.get $id)) (f64x2.mul (local.get $iu) (local.get $rd)))))
        (local.set $z1 (f64x2.add (local.get $z1)
          (f64x2.sub (f64x2.add (f64x2.mul (local.get $ru) (local.get $ru)) (f64x2.mul (local.get $iu) (local.get $iu)))
                     (f64x2.add (f64x2.mul (local.get $rd) (local.get $rd)) (f64x2.mul (local.get $id) (local.get $id))))))
        ;; copy 2
        (local.set $ru (v128.load offset=32 (local.get $p)))
        (local.set $iu (v128.load offset=96 (local.get $p)))
        (local.set $rd (v128.load offset=160 (local.get $p)))
        (local.set $id (v128.load offset=224 (local.get $p)))
        (local.set $x2 (f64x2.add (local.get $x2) (f64x2.add (f64x2.mul (local.get $ru) (local.get $rd)) (f64x2.mul (local.get $iu) (local.get $id)))))
        (local.set $y2 (f64x2.add (local.get $y2) (f64x2.sub (f64x2.mul (local.get $ru) (local.get $id)) (f64x2.mul (local.get $iu) (local.get $rd)))))
        (local.set $z2 (f64x2.add (local.get $z2)
          (f64x2.sub (f64x2.add (f64x2.mul (local.get $ru) (local.get $ru)) (f64x2.mul (local.get $iu) (local.get $iu)))
                     (f64x2.add (f64x2.mul (local.get $rd) (local.get $rd)) (f64x2.mul (local.get $id) (local.get $id))))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (f64.store offset=352 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $x0))))
  (f64.store offset=360 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $y0))))
  (f64.store offset=368 (global.get $OUT) (call $ln_sum2 (local.get $z0)))
  (f64.store offset=376 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $x1))))
  (f64.store offset=384 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $y1))))
  (f64.store offset=392 (global.get $OUT) (call $ln_sum2 (local.get $z1)))
  (f64.store offset=400 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $x2))))
  (f64.store offset=408 (global.get $OUT) (f64.mul (f64.const 2.0) (call $ln_sum2 (local.get $y2))))
  (f64.store offset=416 (global.get $OUT) (call $ln_sum2 (local.get $z2)))
  (f64.store offset=424 (global.get $OUT) (f64.load offset=0 (global.get $LINEB)))
  (f64.store offset=432 (global.get $OUT) (f64.load offset=8 (global.get $LINEB))))

;; $cp_consolidate() -> i32: the pass and OUT (SPEC_COPIES 5 and 6; referee `Copies::consolidate`); returns
;; the extent it measured, for the marks. The pass runs
;; over the sites within the extent in index order; every site beyond it holds plus zero in all four
;; vectors, where the three together is plus zero, no bit differs, and every term of a sum is plus zero,
;; so the bytes and the sums are those of a pass over every site.
(func $cp_consolidate (result i32)
  (local $k i32) (local $x i32) (local $y i32) (local $z i32) (local $p i32) (local $end i32)
  (local $ext i32) (local $e i32) (local $lo i32) (local $hi i32)
  (local $acc v128) (local $a v128) (local $b v128) (local $c v128) (local $r v128)
  (local $f0 v128) (local $f1 v128) (local $f2 v128)
  (local $n0 v128) (local $n1 v128) (local $n2 v128) (local $n3 v128)
  (local $m00 v128) (local $m01 v128) (local $m02 v128) (local $m10 v128) (local $m11 v128) (local $m12 v128)
  (local $m20 v128) (local $m21 v128) (local $m22 v128)
  (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $w f64) (local $s0 f64) (local $s1 f64) (local $s2 f64)
  ;; every slot to plus zero
  (block $zd (loop $za
    (br_if $zd (i32.ge_s (local.get $k) (i32.const 64)))
    (f64.store (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3))) (f64.const 0.0))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $za)))
  ;; the extent, over all four vectors: every site beyond it is plus zero in every real, so there the three
  ;; together is plus zero, no bit differs between the copies, and every term of a sum is plus zero
  (local.set $ext (call $cp_extent))
  (local.set $lo (i32.sub (global.get $C) (local.get $ext)))
  (local.set $hi (i32.add (global.get $C) (local.get $ext)))
  ;; the box's own sites only: a displacement of 19 is the site at -19, coordinate 0
  (if (i32.lt_s (local.get $lo) (i32.const 0)) (then (local.set $lo (i32.const 0))))
  (if (i32.gt_s (local.get $hi) (i32.const 37)) (then (local.set $hi (i32.const 37))))
  (local.set $acc (v128.const i64x2 0 0))
  (local.set $n0 (v128.const i64x2 0 0)) (local.set $n1 (v128.const i64x2 0 0)) (local.set $n2 (v128.const i64x2 0 0)) (local.set $n3 (v128.const i64x2 0 0))
  (local.set $m00 (v128.const i64x2 0 0)) (local.set $m01 (v128.const i64x2 0 0)) (local.set $m02 (v128.const i64x2 0 0))
  (local.set $m10 (v128.const i64x2 0 0)) (local.set $m11 (v128.const i64x2 0 0)) (local.set $m12 (v128.const i64x2 0 0))
  (local.set $m20 (v128.const i64x2 0 0)) (local.set $m21 (v128.const i64x2 0 0)) (local.set $m22 (v128.const i64x2 0 0))
  (local.set $z (local.get $lo))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.gt_s (local.get $z) (local.get $hi)))
    (local.set $y (local.get $lo))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.gt_s (local.get $y) (local.get $hi)))
      (local.set $x (local.get $lo))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.gt_s (local.get $x) (local.get $hi)))
        (local.set $p (i32.add (global.get $CELLS)
          (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8))))
        ;; the factors, each the displacement as f64 squared, and the farthest displacement
        (local.set $f0 (f64x2.splat (f64.mul (f64.convert_i32_s (i32.sub (local.get $x) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $x) (global.get $C))))))
        (local.set $f1 (f64x2.splat (f64.mul (f64.convert_i32_s (i32.sub (local.get $y) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $y) (global.get $C))))))
        (local.set $f2 (f64x2.splat (f64.mul (f64.convert_i32_s (i32.sub (local.get $z) (global.get $C))) (f64.convert_i32_s (i32.sub (local.get $z) (global.get $C))))))
        (local.set $k (i32.const 0))
        (local.set $e (i32.sub (local.get $x) (global.get $C)))
        (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $k (select (local.get $e) (local.get $k) (i32.gt_s (local.get $e) (local.get $k))))
        (local.set $e (i32.sub (local.get $y) (global.get $C)))
        (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $k (select (local.get $e) (local.get $k) (i32.gt_s (local.get $e) (local.get $k))))
        (local.set $e (i32.sub (local.get $z) (global.get $C)))
        (local.set $e (select (i32.sub (i32.const 0) (local.get $e)) (local.get $e) (i32.lt_s (local.get $e) (i32.const 0))))
        (local.set $k (select (local.get $e) (local.get $k) (i32.gt_s (local.get $e) (local.get $k))))
        ;; 1. the three together and 2. alike, real by real
        (local.set $e (i32.const 0))
        (block $jd (loop $ja
          (br_if $jd (i32.ge_s (local.get $e) (i32.const 256)))
          (local.set $a (v128.load offset=0 (i32.add (local.get $p) (local.get $e))))
          (local.set $b (v128.load offset=16 (i32.add (local.get $p) (local.get $e))))
          (local.set $c (v128.load offset=32 (i32.add (local.get $p) (local.get $e))))
          (v128.store offset=48 (i32.add (local.get $p) (local.get $e)) (f64x2.add (f64x2.add (local.get $a) (local.get $b)) (local.get $c)))
          (local.set $acc (v128.or (local.get $acc) (v128.or (v128.xor (local.get $a) (local.get $b)) (v128.xor (local.get $a) (local.get $c)))))
          (local.set $e (i32.add (local.get $e) (i32.const 64)))
          (br $ja)))
        ;; copy 0
        (local.set $r (call $cp_rho2 (local.get $p)))
        (local.set $n0 (f64x2.add (local.get $n0) (local.get $r)))
        (local.set $m00 (f64x2.add (local.get $m00) (f64x2.mul (local.get $f0) (local.get $r))))
        (local.set $m01 (f64x2.add (local.get $m01) (f64x2.mul (local.get $f1) (local.get $r))))
        (local.set $m02 (f64x2.add (local.get $m02) (f64x2.mul (local.get $f2) (local.get $r))))
        ;; copy 1
        (local.set $r (call $cp_rho2 (i32.add (local.get $p) (i32.const 16))))
        (local.set $n1 (f64x2.add (local.get $n1) (local.get $r)))
        (local.set $m10 (f64x2.add (local.get $m10) (f64x2.mul (local.get $f0) (local.get $r))))
        (local.set $m11 (f64x2.add (local.get $m11) (f64x2.mul (local.get $f1) (local.get $r))))
        (local.set $m12 (f64x2.add (local.get $m12) (f64x2.mul (local.get $f2) (local.get $r))))
        ;; copy 2
        (local.set $r (call $cp_rho2 (i32.add (local.get $p) (i32.const 32))))
        (local.set $n2 (f64x2.add (local.get $n2) (local.get $r)))
        (local.set $m20 (f64x2.add (local.get $m20) (f64x2.mul (local.get $f0) (local.get $r))))
        (local.set $m21 (f64x2.add (local.get $m21) (f64x2.mul (local.get $f1) (local.get $r))))
        (local.set $m22 (f64x2.add (local.get $m22) (f64x2.mul (local.get $f2) (local.get $r))))
        ;; the three together
        (local.set $n3 (f64x2.add (local.get $n3) (call $cp_rho2 (i32.add (local.get $p) (i32.const 48)))))
        ;; reach, lane by lane, where any bit of the site is set
        (if (v128.any_true
              (v128.or
                (v128.or (v128.or (v128.load offset=0 (local.get $p)) (v128.load offset=16 (local.get $p))) (v128.load offset=32 (local.get $p)))
                (v128.or
                  (v128.or (v128.or (v128.load offset=64 (local.get $p)) (v128.load offset=80 (local.get $p))) (v128.load offset=96 (local.get $p)))
                  (v128.or
                    (v128.or (v128.or (v128.load offset=128 (local.get $p)) (v128.load offset=144 (local.get $p))) (v128.load offset=160 (local.get $p)))
                    (v128.or (v128.or (v128.load offset=192 (local.get $p)) (v128.load offset=208 (local.get $p))) (v128.load offset=224 (local.get $p)))))))
          (then
            (call $cp_reach (i32.const 32) (local.get $p) (local.get $k))
            (call $cp_reach (i32.const 35) (i32.add (local.get $p) (i32.const 8)) (local.get $k))
            (call $cp_reach (i32.const 33) (i32.add (local.get $p) (i32.const 16)) (local.get $k))
            (call $cp_reach (i32.const 36) (i32.add (local.get $p) (i32.const 24)) (local.get $k))
            (call $cp_reach (i32.const 34) (i32.add (local.get $p) (i32.const 32)) (local.get $k))
            (call $cp_reach (i32.const 37) (i32.add (local.get $p) (i32.const 40)) (local.get $k))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain)))
  (i32.store offset=24 (global.get $HEADC) (i32.eqz (v128.any_true (local.get $acc))))   ;; alike
  ;; the sums to their slots: weights 0 to 5, spreads 14 to 31, the three together 11 and 12
  (call $cp_lane_out (i32.const 0) (i32.const 3) (local.get $n0))
  (call $cp_lane_out (i32.const 1) (i32.const 4) (local.get $n1))
  (call $cp_lane_out (i32.const 2) (i32.const 5) (local.get $n2))
  (call $cp_lane_out (i32.const 11) (i32.const 12) (local.get $n3))
  (call $cp_lane_out (i32.const 14) (i32.const 23) (local.get $m00))
  (call $cp_lane_out (i32.const 15) (i32.const 24) (local.get $m01))
  (call $cp_lane_out (i32.const 16) (i32.const 25) (local.get $m02))
  (call $cp_lane_out (i32.const 17) (i32.const 26) (local.get $m10))
  (call $cp_lane_out (i32.const 18) (i32.const 27) (local.get $m11))
  (call $cp_lane_out (i32.const 19) (i32.const 28) (local.get $m12))
  (call $cp_lane_out (i32.const 20) (i32.const 29) (local.get $m20))
  (call $cp_lane_out (i32.const 21) (i32.const 30) (local.get $m21))
  (call $cp_lane_out (i32.const 22) (i32.const 31) (local.get $m22))
  ;; the shares, in scalar
  (local.set $w0 (f64.add (f64.load offset=0 (global.get $OUT)) (f64.load offset=24 (global.get $OUT))))
  (local.set $w1 (f64.add (f64.load offset=8 (global.get $OUT)) (f64.load offset=32 (global.get $OUT))))
  (local.set $w2 (f64.add (f64.load offset=16 (global.get $OUT)) (f64.load offset=40 (global.get $OUT))))
  (local.set $w (f64.add (f64.add (local.get $w0) (local.get $w1)) (local.get $w2)))
  (if (f64.ne (local.get $w) (f64.const 0.0))
    (then
      (local.set $s0 (f64.div (local.get $w0) (local.get $w)))
      (local.set $s1 (f64.div (local.get $w1) (local.get $w)))
      (local.set $s2 (f64.div (local.get $w2) (local.get $w)))))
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
  (f64.store offset=344 (global.get $OUT) (f64.convert_i32_s (i32.load offset=48 (global.get $LOG))))
  ;; SPEC_LINE 2: under lflag, the flavour vectors into 44 to 52 and ln_now's cc, ss into 53, 54
  (if (i32.load offset=56 (global.get $HEADC))
    (then (call $ln_flavour (local.get $lo) (local.get $hi))))
  (local.get $ext))
