;; =====================================================================================================
;; 9o_turn5.wat -- tier S5s, two waters' turnings on the line between them, and a finer pull.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two waters stand apart, and a line joins their heavy balls. Each water leans along that line or across it, and
;;   the two lean toward each other or away. This fragment reads five numbers of that: how much each leans, how much
;;   the two agree, and how much each lies flat. Nineteen shapes of the five, each fading with the distance in four
;;   ways, tell what the pair holds. Beside them stand three small pulls that fade as the distance's sixth, eighth and
;;   tenth powers, and that switch themselves off where the two waters touch.
;;
;; WHY IT EXISTS.
;;   The contacts' function of law 6 leaves a pair's solve 0.05 to 0.2 kJ/mol short in the first shell, for a contact
;;   reads one hydrogen at a time (briefs/FINE.md, brief 31). Law 7 adds what the line reads. Tests S1 to S4 and S6,
;;   gate5s.mjs.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Many water molecules together make
;;   a drop." Nothing here is drawn. Straight line step: none.
;;
;; LEAN.    none.
;;
;; SPEC.    engine/kernel/briefs/FINE.md, B6: the oxygens' line and the finer pull.
;; REFEREE. engine/crates/holon-kernel-ref/src/water5/fine5.rs, `Pair::turn`, `finer`,
;;          `Frame::arms` and `give`, part 5 of its head. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $STURN5  2,048 bytes, bohr and hartree but where another unit stands. What s_law lays: the rate @0, the cut 14
;;            @8, its band 2 @16, unit_e @24 (kJ/mol), 1 / unit_l @32 (one over angstrom), the finer pull's three
;;            numbers @40, @48 and @56; the shapes' numbers @64 + 160 (k - 1) + 8 i, power k from 1 to 4, shape i from
;;            0 to 18, and 0.0 at 19; the sources' words @704 to @751, which 9k_field5.wat reads. Work: 20 rows
;;            of T and D @1024, a shape's two sums each.
;;   Read but owned by others: $R5, $XWORK5 (the pass's frames), $EXP4. Written but owned by others: $SCR5 (the pair's
;;   forces), $XW5 @16 (the sum of their sizes).
;;
;; CALLS.     $u_exp2 (9g_whole5.wat).
;; CALLED BY. $m_forces (99_water5.wat): $s_turn.
;; EXPORTS.   none.
;; CERTIFIED. S5S_RESULTS.md; pins5s.json and its digest file; gate5s.mjs, plants5s.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The nineteen shapes in B6's order, their sum from the first; the two waters side by side, i in lane 0 and j in
;;   lane 1; the finer pull's terms from m = 1 up and its shares in the order 6, 8, 10; the forces' sizes in the
;;   order of $s_turn's last lines.
;;
;; CONSTANTS.
;;   10.0, 15.0, 6.0, -30.0   the switch over x from 0 to 1, 1 - 10 x^3 + 15 x^4 - 6 x^5, and its slope over x^2 (1 -
;;           x)^2. 9.0   the finer pull's length, bohr. 6.0, 8.0, 10.0   its powers.
;;   0.5, 0x1.5555555555555p-2, 0.25, 0x1.999999999999ap-3, 0x1.5555555555555p-3, 0x1.2492492492492p-3, 0.125,
;;           0x1.c71c71c71c71cp-4, 0x1.999999999999ap-4   the doubles nearest 1/2 to 1/10.
;;   72, 192   bytes of a molecule's sites and of its frame. 160 = 20 x 8, a power's shapes.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; the pass (FINE.md B6)

;; $s_turn(ra, rb, shx, shy, out) -> f64: THE TURNINGS AND THE FINER PULL of a pair of the pass (FINE.md B6; referee
;; `Pair::turn` and `finer`).
;;   ra, rb: the sites of molecules i and j in R5, each of three sites. shx, shy: the pass's shift of the pair,
;;   angstrom. out: 1 for an Out pair, whose energy alone is asked.
;; Result: the pair's energy, kJ/mol; 0.0 with the oxygens 14 bohr apart or more. Reads the sites, the frames of the
;; pass ($x_frames), STURN5, EXP4. Writes STURN5's work; adds the forces into SCR5 and the sum of their sizes at @16
;; of XW5, unless out.
;; Must not break: the shapes' sum in B6's order; T and D formed together; the three pulls' order.
(func $s_turn (param $ra i32) (param $rb i32) (param $shx f64) (param $shy f64) (param $out i32) (result f64)
  (local $t i32) (local $m i32) (local $to i32) (local $qi i32) (local $qj i32) (local $dx f64) (local $dy f64)
  (local $dz f64) (local $r f64) (local $p0 f64) (local $p1 f64) (local $rb0 f64) (local $band f64) (local $x f64)
  (local $sw f64) (local $h f64) (local $dsw f64) (local $ib f64) (local $g f64) (local $ab f64) (local $s f64)
  (local $aabb f64) (local $pq f64) (local $gg f64) (local $e f64) (local $d6 f64) (local $d8 f64) (local $d10 f64)
  (local $g6 f64) (local $g8 f64) (local $g10 f64) (local $c6 f64) (local $c8 f64) (local $c10 f64) (local $a6 f64)
  (local $a8 f64) (local $a10 f64) (local $pull f64) (local $k f64) (local $fr f64) (local $vg f64) (local $fg f64)
  (local $al f64) (local $ir v128) (local $ux v128) (local $uy v128) (local $uz v128) (local $bx v128)
  (local $by v128) (local $bz v128) (local $nx v128) (local $ny v128) (local $nz v128) (local $a v128) (local $b v128)
  (local $un v128) (local $pp v128) (local $qq v128) (local $aa v128) (local $bb v128) (local $xx v128)
  (local $v v128) (local $vd v128) (local $vab v128) (local $vpq v128) (local $fab v128) (local $fpq v128)
  (local $x1 v128) (local $y1 v128) (local $z1 v128) (local $x2 v128) (local $y2 v128) (local $z2 v128)
  (local.set $t (global.get $STURN5))
  ;; the line from i's oxygen to j's, its length r, and rb0 the same in bohr
  (local.set $dx
    (f64.sub (f64.add (f64.load offset=0 (local.get $rb)) (local.get $shx)) (f64.load offset=0 (local.get $ra))))
  (local.set $dy
    (f64.sub (f64.add (f64.load offset=8 (local.get $rb)) (local.get $shy)) (f64.load offset=8 (local.get $ra))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $rb)) (f64.load offset=16 (local.get $ra))))
  (local.set $r
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
        (f64.mul (local.get $dz) (local.get $dz)))))
  (local.set $p1 (f64.load offset=32 (local.get $t)))  ;; 1 / unit_l
  (local.set $rb0 (f64.mul (local.get $r) (local.get $p1)))
  (if (i32.eqz (f64.lt (local.get $rb0) (f64.load offset=8 (local.get $t)))) (then (return (f64.const 0.0))))  ;; cut
  (local.set $p0 (f64.load offset=24 (local.get $t)))  ;; unit_e
  ;; the switch in x = (rb0 - (cut - band)) / band, from 0.0, and its slope over a bohr
  (local.set $band (f64.load offset=16 (local.get $t)))
  (local.set $x
    (f64.max (f64.const 0.0)
      (f64.div
        (f64.sub (local.get $rb0) (f64.sub (f64.load offset=8 (local.get $t)) (local.get $band)))
        (local.get $band))))
  (local.set $sw
    (f64.sub (f64.const 1.0)
      (f64.mul
        (f64.mul (f64.mul (local.get $x) (local.get $x)) (local.get $x))
        (f64.add (f64.const 10.0)
          (f64.mul (local.get $x) (f64.add (f64.const -15.0) (f64.mul (f64.const 6.0) (local.get $x))))))))
  (local.set $h (f64.mul (local.get $x) (f64.sub (f64.const 1.0) (local.get $x))))
  (local.set $dsw (f64.div (f64.mul (f64.const -30.0) (f64.mul (local.get $h) (local.get $h))) (local.get $band)))
  ;; one over the length, in the walk's unit and in bohr, and the line's own direction
  (local.set $ir
    (f64x2.div (v128.const f64x2 1.0 1.0) (f64x2.replace_lane 1 (f64x2.splat (local.get $r)) (local.get $rb0))))
  (local.set $ib (f64x2.extract_lane 1 (local.get $ir)))
  (local.set $ir (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ir) (local.get $ir)))
  (local.set $ux (f64x2.mul (f64x2.splat (local.get $dx)) (local.get $ir)))
  (local.set $uy (f64x2.mul (f64x2.splat (local.get $dy)) (local.get $ir)))
  (local.set $uz (f64x2.mul (f64x2.splat (local.get $dz)) (local.get $ir)))
  ;; the two waters' frames, i's in lane 0 and j's in lane 1. Molecule m's frame is at 192 m of XWORK5 and its sites
  ;; at 72 m of R5, so 8 / 3 of the one is the other
  (local.set $qi
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $ra) (global.get $R5)) (i32.const 3)) (i32.const 3))))
  (local.set $qj
    (i32.add (global.get $XWORK5)
      (i32.shl (i32.div_u (i32.sub (local.get $rb) (global.get $R5)) (i32.const 3)) (i32.const 3))))
  (local.set $bx (v128.load64_lane offset=64 1 (local.get $qj) (v128.load64_zero offset=64 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=72 1 (local.get $qj) (v128.load64_zero offset=72 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=80 1 (local.get $qj) (v128.load64_zero offset=80 (local.get $qi))))
  (local.set $nx (v128.load64_lane offset=96 1 (local.get $qj) (v128.load64_zero offset=96 (local.get $qi))))
  (local.set $ny (v128.load64_lane offset=104 1 (local.get $qj) (v128.load64_zero offset=104 (local.get $qi))))
  (local.set $nz (v128.load64_lane offset=112 1 (local.get $qj) (v128.load64_zero offset=112 (local.get $qi))))
  ;; THE TURNINGS. a holds (a, b) = (u.b_i, -(u.b_j)) and b the two changed round; un holds u.n_i and u.n_j, pp their
  ;; squares (p, q), qq (q, p); aa and bb the squares of a's lanes and of b's
  (local.set $a
    (f64x2.mul
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $ux) (local.get $bx)) (f64x2.mul (local.get $uy) (local.get $by)))
        (f64x2.mul (local.get $uz) (local.get $bz)))
      (v128.const f64x2 1.0 -1.0)))
  (local.set $b (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $a) (local.get $a)))
  (local.set $un
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $ux) (local.get $nx)) (f64x2.mul (local.get $uy) (local.get $ny)))
      (f64x2.mul (local.get $uz) (local.get $nz))))
  (local.set $g
    (f64x2.extract_lane 0
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $bx)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bx) (local.get $bx)))
          (f64x2.mul (local.get $by)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $by) (local.get $by))))
        (f64x2.mul (local.get $bz)
          (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bz) (local.get $bz))))))
  (local.set $pp (f64x2.mul (local.get $un) (local.get $un)))
  (local.set $qq (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $pp) (local.get $pp)))
  (local.set $aa (f64x2.mul (local.get $a) (local.get $a)))
  (local.set $bb (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $aa) (local.get $aa)))
  (local.set $ab (f64.mul (f64x2.extract_lane 0 (local.get $a)) (f64x2.extract_lane 0 (local.get $b))))
  (local.set $s (f64.add (f64x2.extract_lane 0 (local.get $a)) (f64x2.extract_lane 0 (local.get $b))))
  (local.set $aabb (f64.add (f64x2.extract_lane 0 (local.get $aa)) (f64x2.extract_lane 0 (local.get $bb))))
  (local.set $pq (f64.add (f64x2.extract_lane 0 (local.get $pp)) (f64x2.extract_lane 0 (local.get $qq))))
  (local.set $gg (f64.mul (local.get $g) (local.get $g)))
  ;; e to the -(rate R) and e to the -R, side by side
  (local.set $xx
    (call $u_exp2
      (f64x2.neg
        (f64x2.mul
          (f64x2.replace_lane 1 (f64x2.splat (f64.load offset=0 (local.get $t))) (f64.const 1.0))
          (f64x2.splat (local.get $rb0))))))
  ;; THE FINER PULL (FINE.md B6). x is the term R^m / m! of the series of e^R, h the sum so far; at 6, 8 and 10 a
  ;; pull's share d is one less e^-R times that sum, and e^-R x is its slope
  (local.set $e (f64x2.extract_lane 1 (local.get $xx)))
  (local.set $x (local.get $rb0))
  (local.set $h (f64.add (f64.const 1.0) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0.5))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.5555555555555p-2))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0.25))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.999999999999ap-3))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.5555555555555p-3))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $d6 (f64.sub (f64.const 1.0) (f64.mul (local.get $e) (local.get $h))))
  (local.set $g6 (f64.mul (local.get $e) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.2492492492492p-3))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0.125))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $d8 (f64.sub (f64.const 1.0) (f64.mul (local.get $e) (local.get $h))))
  (local.set $g8 (f64.mul (local.get $e) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.c71c71c71c71cp-4))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $x (f64.mul (local.get $x) (f64.mul (local.get $rb0) (f64.const 0x1.999999999999ap-4))))
  (local.set $h (f64.add (local.get $h) (local.get $x)))
  (local.set $d10 (f64.sub (f64.const 1.0) (f64.mul (local.get $e) (local.get $h))))
  (local.set $g10 (f64.mul (local.get $e) (local.get $x)))
  (local.set $h (f64.mul (f64.const 9.0) (local.get $ib)))
  (local.set $h (f64.mul (local.get $h) (local.get $h)))
  (local.set $c6 (f64.mul (f64.mul (local.get $h) (local.get $h)) (local.get $h)))
  (local.set $c8 (f64.mul (local.get $c6) (local.get $h)))
  (local.set $c10 (f64.mul (local.get $c8) (local.get $h)))
  (local.set $a6 (f64.load offset=40 (local.get $t)))
  (local.set $a8 (f64.load offset=48 (local.get $t)))
  (local.set $a10 (f64.load offset=56 (local.get $t)))
  (local.set $pull
    (f64.add
      (f64.add
        (f64.mul (local.get $a6) (f64.mul (local.get $d6) (local.get $c6)))
        (f64.mul (local.get $a8) (f64.mul (local.get $d8) (local.get $c8))))
      (f64.mul (local.get $a10) (f64.mul (local.get $d10) (local.get $c10)))))
  ;; THE POWERS' SUMS of each of the 19 shapes, T and D = x dT/dx, by Horner from the fourth power down, two shapes a
  ;; pass. The loop runs ten times, so its test stands last
  (local.set $xx (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $xx) (local.get $xx)))
  (local.set $to (local.get $t))
  (local.set $m (i32.add (local.get $t) (i32.const 160)))
  (loop $shapes
    (local.set $v (v128.load offset=544 (local.get $t)))
    (local.set $vd (local.get $v))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $xx)) (v128.load offset=384 (local.get $t))))
    (local.set $vd (f64x2.add (f64x2.mul (local.get $vd) (local.get $xx)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $xx)) (v128.load offset=224 (local.get $t))))
    (local.set $vd (f64x2.add (f64x2.mul (local.get $vd) (local.get $xx)) (local.get $v)))
    (local.set $v (f64x2.add (f64x2.mul (local.get $v) (local.get $xx)) (v128.load offset=64 (local.get $t))))
    (local.set $vd (f64x2.mul (f64x2.add (f64x2.mul (local.get $vd) (local.get $xx)) (local.get $v)) (local.get $xx)))
    (local.set $v (f64x2.mul (local.get $v) (local.get $xx)))
    (v128.store offset=1024 (local.get $to)
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v) (local.get $vd)))
    (v128.store offset=1040 (local.get $to)
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v) (local.get $vd)))
    (local.set $to (i32.add (local.get $to) (i32.const 32)))
    (local.set $t (i32.add (local.get $t) (i32.const 16)))
    (br_if $shapes (i32.lt_u (local.get $t) (local.get $m))))
  (local.set $t (global.get $STURN5))
  ;; the value in lane 0 and D's sum in lane 1, shape after shape in B6's order
  (local.set $v
    (f64x2.add (v128.load offset=1024 (local.get $t))
      (f64x2.mul (v128.load offset=1040 (local.get $t)) (f64x2.splat (local.get $s)))))
  (local.set $v
    (f64x2.add (local.get $v) (f64x2.mul (v128.load offset=1056 (local.get $t)) (f64x2.splat (local.get $aabb)))))
  (local.set $v
    (f64x2.add (local.get $v) (f64x2.mul (v128.load offset=1072 (local.get $t)) (f64x2.splat (local.get $ab)))))
  (local.set $v
    (f64x2.add (local.get $v) (f64x2.mul (v128.load offset=1088 (local.get $t)) (f64x2.splat (local.get $g)))))
  (local.set $v
    (f64x2.add (local.get $v) (f64x2.mul (v128.load offset=1104 (local.get $t)) (f64x2.splat (local.get $gg)))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1120 (local.get $t)) (f64x2.splat (f64.mul (local.get $g) (local.get $s))))))
  (local.set $v
    (f64x2.add (local.get $v) (f64x2.mul (v128.load offset=1136 (local.get $t)) (f64x2.splat (local.get $pq)))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1152 (local.get $t))
        (f64x2.splat
          (f64.add
            (f64.mul (f64x2.extract_lane 0 (local.get $pp)) (f64x2.extract_lane 0 (local.get $a)))
            (f64.mul (f64x2.extract_lane 0 (local.get $qq)) (f64x2.extract_lane 0 (local.get $b))))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1168 (local.get $t))
        (f64x2.splat
          (f64.add
            (f64.mul (f64x2.extract_lane 0 (local.get $pp)) (f64x2.extract_lane 0 (local.get $b)))
            (f64.mul (f64x2.extract_lane 0 (local.get $qq)) (f64x2.extract_lane 0 (local.get $a))))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1184 (local.get $t))
        (f64x2.splat (f64.mul (f64x2.extract_lane 0 (local.get $pp)) (f64x2.extract_lane 0 (local.get $qq)))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1200 (local.get $t))
        (f64x2.splat
          (f64.add
            (f64.mul (f64x2.extract_lane 0 (local.get $aa)) (f64x2.extract_lane 0 (local.get $a)))
            (f64.mul (f64x2.extract_lane 0 (local.get $bb)) (f64x2.extract_lane 0 (local.get $b))))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1216 (local.get $t)) (f64x2.splat (f64.mul (local.get $ab) (local.get $s))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1232 (local.get $t)) (f64x2.splat (f64.mul (local.get $g) (local.get $ab))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1248 (local.get $t)) (f64x2.splat (f64.mul (local.get $g) (local.get $aabb))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1264 (local.get $t)) (f64x2.splat (f64.mul (local.get $gg) (local.get $s))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1280 (local.get $t))
        (f64x2.splat
          (f64.add
            (f64.mul (f64x2.extract_lane 0 (local.get $aa)) (f64x2.extract_lane 0 (local.get $aa)))
            (f64.mul (f64x2.extract_lane 0 (local.get $bb)) (f64x2.extract_lane 0 (local.get $bb))))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1296 (local.get $t))
        (f64x2.splat (f64.mul (f64x2.extract_lane 0 (local.get $aa)) (f64x2.extract_lane 0 (local.get $bb)))))))
  (local.set $v
    (f64x2.add (local.get $v)
      (f64x2.mul (v128.load offset=1312 (local.get $t)) (f64x2.splat (f64.mul (local.get $g) (local.get $pq))))))
  (local.set $e (f64.add (f64x2.extract_lane 0 (local.get $v)) (local.get $pull)))
  (if (local.get $out)
    (then
      (return (f64.mul (local.get $p0) (f64.mul (local.get $sw) (local.get $e))))))
  ;; THE SLOPES of the turnings, k and h and vg the parts that the two waters share, then vab in (a, b) and vpq in
  ;; (p, q)
  (local.set $k
    (f64.add
      (f64.add (f64.load offset=1040 (local.get $t)) (f64.mul (local.get $g) (f64.load offset=1120 (local.get $t))))
      (f64.mul (local.get $gg) (f64.load offset=1264 (local.get $t)))))
  (local.set $h
    (f64.mul (f64.const 2.0)
      (f64.add (f64.load offset=1056 (local.get $t)) (f64.mul (local.get $g) (f64.load offset=1248 (local.get $t))))))
  (local.set $fr
    (f64.add
      (f64.add (f64.load offset=1072 (local.get $t)) (f64.mul (local.get $g) (f64.load offset=1232 (local.get $t))))
      (f64.mul (f64.const 2.0) (f64.mul (local.get $ab) (f64.load offset=1296 (local.get $t))))))
  (local.set $vab
    (f64x2.add
      (f64x2.add
        (f64x2.add (f64x2.splat (local.get $k)) (f64x2.mul (local.get $a) (f64x2.splat (local.get $h))))
        (f64x2.mul (local.get $b) (f64x2.splat (local.get $fr))))
      (f64x2.add
        (f64x2.add
          (f64x2.mul (local.get $pp) (v128.load64_splat offset=1152 (local.get $t)))
          (f64x2.mul (local.get $qq) (v128.load64_splat offset=1168 (local.get $t))))
        (f64x2.add
          (f64x2.add
            (f64x2.mul (f64x2.mul (v128.const f64x2 3.0 3.0) (local.get $aa))
              (v128.load64_splat offset=1200 (local.get $t)))
            (f64x2.mul
              (f64x2.add (f64x2.splat (f64.mul (f64.const 2.0) (local.get $ab))) (local.get $bb))
              (v128.load64_splat offset=1216 (local.get $t))))
          (f64x2.mul
            (f64x2.mul (v128.const f64x2 4.0 4.0) (f64x2.mul (local.get $aa) (local.get $a)))
            (v128.load64_splat offset=1280 (local.get $t)))))))
  (local.set $vg
    (f64.add
      (f64.add
        (f64.add (f64.load offset=1088 (local.get $t))
          (f64.mul (f64.mul (f64.const 2.0) (local.get $g)) (f64.load offset=1104 (local.get $t))))
        (f64.mul (local.get $s)
          (f64.add (f64.load offset=1120 (local.get $t))
            (f64.mul (f64.mul (f64.const 2.0) (local.get $g)) (f64.load offset=1264 (local.get $t))))))
      (f64.add
        (f64.add
          (f64.mul (local.get $ab) (f64.load offset=1232 (local.get $t)))
          (f64.mul (local.get $aabb) (f64.load offset=1248 (local.get $t))))
        (f64.mul (local.get $pq) (f64.load offset=1312 (local.get $t))))))
  (local.set $k
    (f64.add (f64.load offset=1136 (local.get $t)) (f64.mul (local.get $g) (f64.load offset=1312 (local.get $t)))))
  (local.set $vpq
    (f64x2.add
      (f64x2.add (f64x2.splat (local.get $k))
        (f64x2.add
          (f64x2.mul (local.get $a) (v128.load64_splat offset=1152 (local.get $t)))
          (f64x2.mul (local.get $b) (v128.load64_splat offset=1168 (local.get $t)))))
      (f64x2.mul (local.get $qq) (v128.load64_splat offset=1184 (local.get $t)))))
  ;; the pushes along each, less the slopes, kJ/mol: fr on the length, a bohr's made the walk's unit's
  (local.set $k (f64.neg (f64.mul (local.get $p0) (local.get $sw))))
  (local.set $h
    (f64.add
      (f64.add
        (f64.mul (local.get $a6)
          (f64.mul (local.get $c6)
            (f64.sub (local.get $g6) (f64.mul (f64.mul (f64.const 6.0) (local.get $ib)) (local.get $d6)))))
        (f64.mul (local.get $a8)
          (f64.mul (local.get $c8)
            (f64.sub (local.get $g8) (f64.mul (f64.mul (f64.const 8.0) (local.get $ib)) (local.get $d8))))))
      (f64.mul (local.get $a10)
        (f64.mul (local.get $c10)
          (f64.sub (local.get $g10) (f64.mul (f64.mul (f64.const 10.0) (local.get $ib)) (local.get $d10)))))))
  (local.set $fr
    (f64.neg
      (f64.mul (f64.mul (local.get $p0) (local.get $p1))
        (f64.add
          (f64.sub (f64.mul (local.get $dsw) (local.get $e))
            (f64.mul (f64.mul (local.get $sw) (f64.load offset=0 (local.get $t)))
              (f64x2.extract_lane 1 (local.get $v))))
          (f64.mul (local.get $sw) (local.get $h))))))
  (local.set $fab (f64x2.mul (f64x2.splat (local.get $k)) (local.get $vab)))
  (local.set $fg (f64.mul (local.get $k) (local.get $vg)))
  (local.set $fpq
    (f64x2.mul (f64x2.mul (f64x2.splat (local.get $k)) (local.get $vpq))
      (f64x2.mul (v128.const f64x2 2.0 2.0) (local.get $un))))
  ;; on the line between the oxygens, on j's and off i's: u al + (((b_i fa) - (b_j fb)) + ((n_i fp) + (n_j fq))) / r
  (local.set $v (f64x2.mul (local.get $fab) (local.get $a)))
  (local.set $vd (f64x2.mul (local.get $fpq) (local.get $un)))
  (local.set $al
    (f64.sub (local.get $fr)
      (f64.mul (f64x2.extract_lane 0 (local.get $ir))
        (f64.add
          (f64.add (f64x2.extract_lane 0 (local.get $v)) (f64x2.extract_lane 1 (local.get $v)))
          (f64.add (f64x2.extract_lane 0 (local.get $vd)) (f64x2.extract_lane 1 (local.get $vd)))))))
  (local.set $x1 (f64x2.mul (local.get $bx) (local.get $fab)))
  (local.set $y1 (f64x2.mul (local.get $by) (local.get $fab)))
  (local.set $z1 (f64x2.mul (local.get $bz) (local.get $fab)))
  (local.set $x2 (f64x2.mul (local.get $nx) (local.get $fpq)))
  (local.set $y2 (f64x2.mul (local.get $ny) (local.get $fpq)))
  (local.set $z2 (f64x2.mul (local.get $nz) (local.get $fpq)))
  (local.set $v
    (f64x2.add
      (f64x2.mul
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ux) (local.get $uy))
        (f64x2.splat (local.get $al)))
      (f64x2.mul (local.get $ir)
        (f64x2.add
          (f64x2.sub
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x1) (local.get $y1))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x1) (local.get $y1)))
          (f64x2.add
            (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x2) (local.get $y2))
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x2) (local.get $y2)))))))
  (local.set $h
    (f64.add
      (f64.mul (f64x2.extract_lane 0 (local.get $uz)) (local.get $al))
      (f64.mul (f64x2.extract_lane 0 (local.get $ir))
        (f64.add
          (f64.sub (f64x2.extract_lane 0 (local.get $z1)) (f64x2.extract_lane 1 (local.get $z1)))
          (f64.add (f64x2.extract_lane 0 (local.get $z2)) (f64x2.extract_lane 1 (local.get $z2)))))))
  (local.set $k
    (f64.add
      (f64.add (f64.abs (f64x2.extract_lane 0 (local.get $v))) (f64.abs (f64x2.extract_lane 1 (local.get $v))))
      (f64.abs (local.get $h))))
  ;; the waters: i takes u fa + b_j fg on its bisector and u fp on its normal, j takes b_i fg - u fb and u fq
  (local.set $fab (f64x2.mul (local.get $fab) (v128.const f64x2 1.0 -1.0)))
  (local.set $v
    (call $s_give (local.get $qi) (local.get $qj)
      (f64x2.add (f64x2.mul (local.get $ux) (local.get $fab))
        (f64x2.mul
          (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bx) (local.get $bx))
          (f64x2.splat (local.get $fg))))
      (f64x2.add (f64x2.mul (local.get $uy) (local.get $fab))
        (f64x2.mul
          (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $by) (local.get $by))
          (f64x2.splat (local.get $fg))))
      (f64x2.add (f64x2.mul (local.get $uz) (local.get $fab))
        (f64x2.mul
          (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $bz) (local.get $bz))
          (f64x2.splat (local.get $fg))))
      (f64x2.mul (local.get $ux) (local.get $fpq))
      (f64x2.mul (local.get $uy) (local.get $fpq))
      (f64x2.mul (local.get $uz) (local.get $fpq))
      (f64x2.mul
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v) (local.get $v))
        (v128.const f64x2 -1.0 1.0))
      (f64x2.mul
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v) (local.get $v))
        (v128.const f64x2 -1.0 1.0))
      (f64x2.mul (f64x2.splat (local.get $h)) (v128.const f64x2 -1.0 1.0))))
  ;; the sum of sizes
  (f64.store offset=16 (global.get $XW5)
    (f64.add (f64.load offset=16 (global.get $XW5))
      (f64.add (f64.add (local.get $k) (f64x2.extract_lane 0 (local.get $v))) (f64x2.extract_lane 1 (local.get $v)))))
  (f64.mul (local.get $p0) (f64.mul (local.get $sw) (local.get $e))))

;; $s_give(qi, qj, h, k, o) -> v128: TWO WATERS TAKE A PUSH, i in lane 0 and j in lane 1 (referee
;; `Frame::arms` and `give`): h on a water's unit bisector, k on its unit normal and o on its oxygen, become forces on
;; its three atoms.
;;   qi, qj: the two frames, 192 bytes each ($x_frame lists them). hx to kz: kJ/mol. ox to oz: kJ/mol/angstrom.
;; Result: the sum of the sizes of the forces on each water's two hydrogens. Adds the forces into SCR5, i's at @0 and
;; j's at @72.
;; Must not break: v1 and v2 are the arms O to H 1 and to H 2, not brought to length 1.
(func $s_give (param $qi i32) (param $qj i32) (param $hx v128) (param $hy v128) (param $hz v128) (param $kx v128)
  (param $ky v128) (param $kz v128) (param $ox v128) (param $oy v128) (param $oz v128) (result v128)
  (local $bx v128) (local $by v128) (local $bz v128) (local $s v128) (local $w v128) (local $x1 v128) (local $y1 v128)
  (local $z1 v128) (local $x2 v128) (local $y2 v128) (local $z2 v128)
  ;; what acts on a direction moves it across itself alone: h and k less their share along it, over its vector's
  ;; length
  (local.set $bx (v128.load64_lane offset=64 1 (local.get $qj) (v128.load64_zero offset=64 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=72 1 (local.get $qj) (v128.load64_zero offset=72 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=80 1 (local.get $qj) (v128.load64_zero offset=80 (local.get $qi))))
  (local.set $s
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $hx) (local.get $bx)) (f64x2.mul (local.get $hy) (local.get $by)))
      (f64x2.mul (local.get $hz) (local.get $bz))))
  (local.set $w (v128.load64_lane offset=88 1 (local.get $qj) (v128.load64_zero offset=88 (local.get $qi))))
  (local.set $hx (f64x2.mul (f64x2.sub (local.get $hx) (f64x2.mul (local.get $bx) (local.get $s))) (local.get $w)))
  (local.set $hy (f64x2.mul (f64x2.sub (local.get $hy) (f64x2.mul (local.get $by) (local.get $s))) (local.get $w)))
  (local.set $hz (f64x2.mul (f64x2.sub (local.get $hz) (f64x2.mul (local.get $bz) (local.get $s))) (local.get $w)))
  (local.set $bx (v128.load64_lane offset=96 1 (local.get $qj) (v128.load64_zero offset=96 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=104 1 (local.get $qj) (v128.load64_zero offset=104 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=112 1 (local.get $qj) (v128.load64_zero offset=112 (local.get $qi))))
  (local.set $s
    (f64x2.add
      (f64x2.add (f64x2.mul (local.get $kx) (local.get $bx)) (f64x2.mul (local.get $ky) (local.get $by)))
      (f64x2.mul (local.get $kz) (local.get $bz))))
  (local.set $w (v128.load64_lane offset=120 1 (local.get $qj) (v128.load64_zero offset=120 (local.get $qi))))
  (local.set $kx (f64x2.mul (f64x2.sub (local.get $kx) (f64x2.mul (local.get $bx) (local.get $s))) (local.get $w)))
  (local.set $ky (f64x2.mul (f64x2.sub (local.get $ky) (f64x2.mul (local.get $by) (local.get $s))) (local.get $w)))
  (local.set $kz (f64x2.mul (f64x2.sub (local.get $kz) (f64x2.mul (local.get $bz) (local.get $s))) (local.get $w)))
  ;; hydrogen 1 takes h + (v2 x k), hydrogen 2 h + (k x v1), and the oxygen gives both back
  (local.set $bx (v128.load64_lane offset=160 1 (local.get $qj) (v128.load64_zero offset=160 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=168 1 (local.get $qj) (v128.load64_zero offset=168 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=176 1 (local.get $qj) (v128.load64_zero offset=176 (local.get $qi))))
  (local.set $x1
    (f64x2.add (local.get $hx)
      (f64x2.sub (f64x2.mul (local.get $by) (local.get $kz)) (f64x2.mul (local.get $bz) (local.get $ky)))))
  (local.set $y1
    (f64x2.add (local.get $hy)
      (f64x2.sub (f64x2.mul (local.get $bz) (local.get $kx)) (f64x2.mul (local.get $bx) (local.get $kz)))))
  (local.set $z1
    (f64x2.add (local.get $hz)
      (f64x2.sub (f64x2.mul (local.get $bx) (local.get $ky)) (f64x2.mul (local.get $by) (local.get $kx)))))
  (local.set $bx (v128.load64_lane offset=128 1 (local.get $qj) (v128.load64_zero offset=128 (local.get $qi))))
  (local.set $by (v128.load64_lane offset=136 1 (local.get $qj) (v128.load64_zero offset=136 (local.get $qi))))
  (local.set $bz (v128.load64_lane offset=144 1 (local.get $qj) (v128.load64_zero offset=144 (local.get $qi))))
  (local.set $x2
    (f64x2.add (local.get $hx)
      (f64x2.sub (f64x2.mul (local.get $ky) (local.get $bz)) (f64x2.mul (local.get $kz) (local.get $by)))))
  (local.set $y2
    (f64x2.add (local.get $hy)
      (f64x2.sub (f64x2.mul (local.get $kz) (local.get $bx)) (f64x2.mul (local.get $kx) (local.get $bz)))))
  (local.set $z2
    (f64x2.add (local.get $hz)
      (f64x2.sub (f64x2.mul (local.get $kx) (local.get $by)) (f64x2.mul (local.get $ky) (local.get $bx)))))
  (local.set $ox (f64x2.sub (local.get $ox) (f64x2.add (local.get $x1) (local.get $x2))))
  (local.set $oy (f64x2.sub (local.get $oy) (f64x2.add (local.get $y1) (local.get $y2))))
  (local.set $oz (f64x2.sub (local.get $oz) (f64x2.add (local.get $z1) (local.get $z2))))
  ;; into the pair's slab, x and y of an atom at once, i's atoms and then j's
  (v128.store offset=0 (global.get $SCR5)
    (f64x2.add (v128.load offset=0 (global.get $SCR5))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $ox) (local.get $oy))))
  (f64.store offset=16 (global.get $SCR5)
    (f64.add (f64.load offset=16 (global.get $SCR5)) (f64x2.extract_lane 0 (local.get $oz))))
  (v128.store offset=24 (global.get $SCR5)
    (f64x2.add (v128.load offset=24 (global.get $SCR5))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x1) (local.get $y1))))
  (f64.store offset=40 (global.get $SCR5)
    (f64.add (f64.load offset=40 (global.get $SCR5)) (f64x2.extract_lane 0 (local.get $z1))))
  (v128.store offset=48 (global.get $SCR5)
    (f64x2.add (v128.load offset=48 (global.get $SCR5))
      (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $x2) (local.get $y2))))
  (f64.store offset=64 (global.get $SCR5)
    (f64.add (f64.load offset=64 (global.get $SCR5)) (f64x2.extract_lane 0 (local.get $z2))))
  (v128.store offset=72 (global.get $SCR5)
    (f64x2.add (v128.load offset=72 (global.get $SCR5))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $ox) (local.get $oy))))
  (f64.store offset=88 (global.get $SCR5)
    (f64.add (f64.load offset=88 (global.get $SCR5)) (f64x2.extract_lane 1 (local.get $oz))))
  (v128.store offset=96 (global.get $SCR5)
    (f64x2.add (v128.load offset=96 (global.get $SCR5))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x1) (local.get $y1))))
  (f64.store offset=112 (global.get $SCR5)
    (f64.add (f64.load offset=112 (global.get $SCR5)) (f64x2.extract_lane 1 (local.get $z1))))
  (v128.store offset=120 (global.get $SCR5)
    (f64x2.add (v128.load offset=120 (global.get $SCR5))
      (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $x2) (local.get $y2))))
  (f64.store offset=136 (global.get $SCR5)
    (f64.add (f64.load offset=136 (global.get $SCR5)) (f64x2.extract_lane 1 (local.get $z2))))
  ;; the sizes of what the hydrogens took
  (f64x2.add
    (f64x2.add (f64x2.add (f64x2.abs (local.get $x1)) (f64x2.abs (local.get $y1))) (f64x2.abs (local.get $z1)))
    (f64x2.add (f64x2.add (f64x2.abs (local.get $x2)) (f64x2.abs (local.get $y2))) (f64x2.abs (local.get $z2)))))
