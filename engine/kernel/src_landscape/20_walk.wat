;; =====================================================================================================
;; 20_walk.wat -- tier LANDSCAPE, the beat, the table, the gap.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The beat is fifteen sub-steps, three frames of five, each a turn by a sine and a cosine. Multiplied
;;   in order they give the beat's own turn at each wave number of the zone. The read mixes the thing
;;   with its mirror by an angle that grows with the read's strength; the carrier then turns by an angle
;;   Phi, and its gap is Phi or pi - Phi, the smaller. This file builds the table of the beat once, at
;;   every point of the zone's 60 by 60 by 60 grid, and then, for one strength, the smallest gap on the
;;   line behind each point of one face, and the gap at each of the 36 nodes.
;;
;; WHY IT EXISTS.
;;   SPEC_LANDSCAPE sections 1 to 3 and 6. The ladder's scene 17 draws this face as a land. Gates G-LS1
;;   (the referee in every bit), G-LS2 (the nodes), G-LS3 (the closings), G-LS4 (light alone at the full
;;   strength), G-LS5 (the floor) and G-LS6 (the ridge's floor) read it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Scene 17, why light keeps one speed. Straight line steps 1, 2 and 8.
;;
;; LEAN.
;;   MirrorCarrier.lean, `carrier`, `node_carrier`: the carrier W = E diag(U, V) E, and s mix m at a node.
;;   NodeGap.lean, `sep_qn`: at a node the gap is dist(m, pi Z); $ls_gap computes it there.
;;   NoLogAtOne.lean, `closings`, `massless_at_one`: where the nodes' gaps close; that at lambda = 1 only
;;   the origin is massless (ls_frame's NODEG and H carry it).
;;
;; SPEC.    engine/kernel/SPEC_LANDSCAPE.md sections 1, 2, 3, 5, 6; SPEC_HAND1 sections 3, 4.1, 4.2, 4.3.
;; REFEREE. engine/crates/holon-kernel-ref/src/landscape.rs: `step`, `walk`, `table_at`, `gap`,
;;          `Landscape::ls_table`, `ls_set_lambda`, `ls_frame`, `gap_at`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $TS, $TVV, $TG: the table, 216,000 f64 each, point t = (i 60 + j) 60 + l at 8 t.
;;   $HFACE (3,600 f64) and $DEPTH (3,600 i32), cell i 60 + j. $NODEG, 36 f64.
;;   $NODES rows +40, +48, +56 (S, VV, G at the row's k); rows +0 to +39 are the data segment's.
;;   Header (base $HEADL): regime @0, lam @8, hmin @16, imin @24, jmin @28, h0 @32, nclose @40.
;;
;; CALLS.     10_trig: $ls_sincos, $ls_atan2. 30_marks: $ls_style_reset.
;; CALLED BY. 30_marks reads what this writes.
;; EXPORTS.   ls_table, ls_set_lambda, ls_frame, ls_gap_at.
;; CERTIFIED. engine/kernel/LANDSCAPE_RESULTS.md; pins_landscape.sha256; gate_landscape.mjs;
;;            plants_landscape.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every complex product is (ar br - ai bi, ar bi + ai br), each entry of a matrix product is
;;   (a_i0 b_0j) + (a_i1 b_1j), and the sub-step is id times (cos, 0) plus sigma times (0, -sin), every
;;   product with a zero formed (SPEC_HAND1 4.1; the signs of the zeros are the referee's). The table's
;;   sums are left to right as written. The minimum over a line takes the first of equal values.
;;
;; CONSTANTS.
;;   The hops 0.5 and 1.0; 2.0, 3.0, 4.0, 60.0 and 0.5: short decimals. +inf starts each minimum.
;;   Index 30 is the grid's zero, c(30) = 0 (SPEC section 3).
;; =====================================================================================================

;; $ls_cmul(ar, ai, br, bi) -> (f64 f64): the complex product (holon_unify::lorentz C::mul; referee
;; `landscape::cmul`).
;; Result: (ar br - ai bi, ar bi + ai br). Reads nothing. Writes nothing.
;; Must not break: each product formed first, then one sum.
(func $ls_cmul (param $ar f64) (param $ai f64) (param $br f64) (param $bi f64) (result f64 f64)
  (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))
  (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))

;; $ls_xent(er, ei, sr, si, cs, nsn) -> (f64 f64): one entry of a sub-step's matrix, the identity's entry
;; (er, ei) times (cs, 0) plus sigma's entry (sr, si) times (0, nsn), nsn = -sin (SPEC_HAND1 4.1).
;; Result: the entry. Reads nothing. Writes nothing.
;; Must not break: both products formed whole, zeros included, then the complex sum.
(func $ls_xent (param $er f64) (param $ei f64) (param $sr f64) (param $si f64) (param $cs f64) (param $nsn f64)
  (result f64 f64)
  (local $ar f64) (local $ai f64) (local $br f64) (local $bi f64)
  (call $ls_cmul (local.get $er) (local.get $ei) (local.get $cs) (f64.const 0.0))
  (local.set $ai) (local.set $ar)
  (call $ls_cmul (local.get $sr) (local.get $si) (f64.const 0.0) (local.get $nsn))
  (local.set $bi) (local.set $br)
  (f64.add (local.get $ar) (local.get $br))
  (f64.add (local.get $ai) (local.get $bi)))

;; $ls_step(axis, alpha, c) -> 8 f64: the sub-step on axis 0, 1 or 2 with hop alpha at the wave number's
;; component c, row major (x00 re, im, x01, x10, x11) (SPEC_HAND1 4.1, order 0; referee `landscape::step`).
;; Result: the 2 by 2 matrix. Reads nothing. Writes nothing.
;; Must not break: sigma_1's entries are (-0, -1) and (0, 1); sigma_2's lower entry is (-1, -0).
(func $ls_step (param $axis i32) (param $alpha f64) (param $c f64)
  (result f64 f64 f64 f64 f64 f64 f64 f64)
  (local $sn f64) (local $cs f64) (local $nsn f64)
  (local $s00r f64) (local $s00i f64) (local $s01r f64) (local $s01i f64)
  (local $s10r f64) (local $s10i f64) (local $s11r f64) (local $s11i f64)
  ;; THE TURN. (sin, cos) of the hop's angle
  (call $ls_sincos (f64.mul (local.get $alpha) (local.get $c)))
  (local.set $cs) (local.set $sn)
  (local.set $nsn (f64.neg (local.get $sn)))
  ;; sigma_axis's entries; the locals start at +0.0
  (if (i32.eqz (local.get $axis))
    (then
      (local.set $s01r (f64.const 1.0))
      (local.set $s10r (f64.const 1.0))))
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then
      (local.set $s01r (f64.const -0.0))
      (local.set $s01i (f64.const -1.0))
      (local.set $s10i (f64.const 1.0))))
  (if (i32.eq (local.get $axis) (i32.const 2))
    (then
      (local.set $s00r (f64.const 1.0))
      (local.set $s11r (f64.const -1.0))
      (local.set $s11i (f64.const -0.0))))
  (call $ls_xent (f64.const 1.0) (f64.const 0.0) (local.get $s00r) (local.get $s00i) (local.get $cs) (local.get $nsn))
  (call $ls_xent (f64.const 0.0) (f64.const 0.0) (local.get $s01r) (local.get $s01i) (local.get $cs) (local.get $nsn))
  (call $ls_xent (f64.const 0.0) (f64.const 0.0) (local.get $s10r) (local.get $s10i) (local.get $cs) (local.get $nsn))
  (call $ls_xent (f64.const 1.0) (f64.const 0.0) (local.get $s11r) (local.get $s11i) (local.get $cs) (local.get $nsn)))

;; $ls_rmul(r, x) -> 8 f64: the matrix product r x, both row major as $ls_step's result (M2::mul;
;; referee `landscape::mmul`).
;; Result: r x. Reads nothing. Writes nothing.
;; Must not break: each entry (r_i0 x_0j) + (r_i1 x_1j), each complex product formed first.
(func $ls_rmul
  (param $a0 f64) (param $a1 f64) (param $a2 f64) (param $a3 f64)
  (param $a4 f64) (param $a5 f64) (param $a6 f64) (param $a7 f64)
  (param $b0 f64) (param $b1 f64) (param $b2 f64) (param $b3 f64)
  (param $b4 f64) (param $b5 f64) (param $b6 f64) (param $b7 f64)
  (result f64 f64 f64 f64 f64 f64 f64 f64)
  (local $pr f64) (local $pi f64) (local $qr f64) (local $qi f64)
  ;; entry 00: a00 b00 + a01 b10
  (call $ls_cmul (local.get $a0) (local.get $a1) (local.get $b0) (local.get $b1)) (local.set $pi) (local.set $pr)
  (call $ls_cmul (local.get $a2) (local.get $a3) (local.get $b4) (local.get $b5)) (local.set $qi) (local.set $qr)
  (f64.add (local.get $pr) (local.get $qr)) (f64.add (local.get $pi) (local.get $qi))
  ;; entry 01: a00 b01 + a01 b11
  (call $ls_cmul (local.get $a0) (local.get $a1) (local.get $b2) (local.get $b3)) (local.set $pi) (local.set $pr)
  (call $ls_cmul (local.get $a2) (local.get $a3) (local.get $b6) (local.get $b7)) (local.set $qi) (local.set $qr)
  (f64.add (local.get $pr) (local.get $qr)) (f64.add (local.get $pi) (local.get $qi))
  ;; entry 10: a10 b00 + a11 b10
  (call $ls_cmul (local.get $a4) (local.get $a5) (local.get $b0) (local.get $b1)) (local.set $pi) (local.set $pr)
  (call $ls_cmul (local.get $a6) (local.get $a7) (local.get $b4) (local.get $b5)) (local.set $qi) (local.set $qr)
  (f64.add (local.get $pr) (local.get $qr)) (f64.add (local.get $pi) (local.get $qi))
  ;; entry 11: a10 b01 + a11 b11
  (call $ls_cmul (local.get $a4) (local.get $a5) (local.get $b2) (local.get $b3)) (local.set $pi) (local.set $pr)
  (call $ls_cmul (local.get $a6) (local.get $a7) (local.get $b6) (local.get $b7)) (local.set $qi) (local.set $qr)
  (f64.add (local.get $pr) (local.get $qr)) (f64.add (local.get $pi) (local.get $qi)))

;; $ls_walk(k0, k1, k2) -> (v0 v1 v2 s): the beat's turn at the wave number k, U = s - i v . sigma, the
;; fifteen sub-steps of beat_list multiplied in matrix order (SPEC_HAND1 4.2 and 4.3; referee
;; `landscape::walk`).
;; Result: v0, v1, v2, s. Reads nothing. Writes nothing.
;; Must not break: r starts at the identity; r = r . step, in list order; vs_of's halves.
(func $ls_walk (param $k0 f64) (param $k1 f64) (param $k2 f64) (result f64 f64 f64 f64)
  (local $r0 f64) (local $r1 f64) (local $r2 f64) (local $r3 f64)
  (local $r4 f64) (local $r5 f64) (local $r6 f64) (local $r7 f64)
  ;; r = the identity: (1, 0) on the diagonal, (+0, +0) off it
  (local.set $r0 (f64.const 1.0))
  (local.set $r6 (f64.const 1.0))
  ;; sub-step 1 of 15: axis 2, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 2) (f64.const 0.5) (local.get $k2)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 2 of 15: axis 0, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 0) (f64.const 0.5) (local.get $k0)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 3 of 15: axis 1, hop 1.0
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 1) (f64.const 1.0) (local.get $k1)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 4 of 15: axis 0, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 0) (f64.const 0.5) (local.get $k0)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 5 of 15: axis 2, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 2) (f64.const 0.5) (local.get $k2)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 6 of 15: axis 1, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 1) (f64.const 0.5) (local.get $k1)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 7 of 15: axis 2, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 2) (f64.const 0.5) (local.get $k2)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 8 of 15: axis 0, hop 1.0
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 0) (f64.const 1.0) (local.get $k0)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 9 of 15: axis 2, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 2) (f64.const 0.5) (local.get $k2)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 10 of 15: axis 1, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 1) (f64.const 0.5) (local.get $k1)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 11 of 15: axis 0, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 0) (f64.const 0.5) (local.get $k0)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 12 of 15: axis 1, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 1) (f64.const 0.5) (local.get $k1)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 13 of 15: axis 2, hop 1.0
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 2) (f64.const 1.0) (local.get $k2)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 14 of 15: axis 1, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 1) (f64.const 0.5) (local.get $k1)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; sub-step 15 of 15: axis 0, hop 0.5
  (call $ls_rmul (local.get $r0) (local.get $r1) (local.get $r2) (local.get $r3)
                 (local.get $r4) (local.get $r5) (local.get $r6) (local.get $r7)
                 (call $ls_step (i32.const 0) (f64.const 0.5) (local.get $k0)))
  (local.set $r7) (local.set $r6) (local.set $r5) (local.set $r4)
  (local.set $r3) (local.set $r2) (local.set $r1) (local.set $r0)
  ;; vs_of: v0 = -0.5 (m01 im + m10 im); v1 = 0.5 (m10 re - m01 re); v2 = 0.5 (m11 im - m00 im);
  ;; s = 0.5 (m00 re + m11 re)
  (f64.mul (f64.const -0.5) (f64.add (local.get $r3) (local.get $r5)))
  (f64.mul (f64.const 0.5) (f64.sub (local.get $r4) (local.get $r2)))
  (f64.mul (f64.const 0.5) (f64.sub (local.get $r7) (local.get $r1)))
  (f64.mul (f64.const 0.5) (f64.add (local.get $r0) (local.get $r6))))

;; $ls_gfun(x) -> f64: one component's share of the read's mass, (4 (1 - cos x)) + (1 - cos 2x)
;; (ReadLaw.G; SPEC section 3; referee `landscape::gfun`).
;;   x: a wave number's component, |x| <= 4.
;; Result: no unit. Reads nothing. Writes nothing.
(func $ls_gfun (param $x f64) (result f64)
  (local $cx f64) (local $c2x f64)
  (call $ls_sincos (local.get $x)) (local.set $cx) (drop)
  (call $ls_sincos (f64.mul (f64.const 2.0) (local.get $x))) (local.set $c2x) (drop)
  (f64.add (f64.mul (f64.const 4.0) (f64.sub (f64.const 1.0) (local.get $cx)))
           (f64.sub (f64.const 1.0) (local.get $c2x))))

;; $ls_tabat(k0, k1, k2) -> (s vv g): the three table values at k (SPEC section 3; referee
;; `landscape::table_at`).
;; Result: S = s; VV = ((v0 v0) + (v1 v1)) + (v2 v2); G = (gfun k0 + gfun k1) + gfun k2.
;; Reads nothing. Writes nothing.
(func $ls_tabat (param $k0 f64) (param $k1 f64) (param $k2 f64) (result f64 f64 f64)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $s f64)
  (call $ls_walk (local.get $k0) (local.get $k1) (local.get $k2))
  (local.set $s) (local.set $v2) (local.set $v1) (local.set $v0)
  (local.get $s)
  (f64.add (f64.add (f64.mul (local.get $v0) (local.get $v0)) (f64.mul (local.get $v1) (local.get $v1)))
           (f64.mul (local.get $v2) (local.get $v2)))
  (f64.add (f64.add (call $ls_gfun (local.get $k0)) (call $ls_gfun (local.get $k1)))
           (call $ls_gfun (local.get $k2))))

;; $ls_gap(s, vv, g, mlam) -> f64: one point's gap at the read's strength lam = 3 mlam (SPEC sections 1 and
;; 3; referee `landscape::gap`): m = mlam G; (sm, cm) = sincos m; a = S sm; sn = sqrt((a a) + VV);
;; cs = S cm; Phi = atan2(sn, cs); the gap is Phi or PI - Phi, the smaller.
;;   s, vv, g: the point's table values. mlam: lam / 3.
;; Result: the gap, radians in [0, pi/2]. Reads nothing. Writes nothing.
;; Must not break: Phi when Phi <= PI - Phi, so a tie gives Phi.
(func $ls_gap (param $s f64) (param $vv f64) (param $g f64) (param $mlam f64) (result f64)
  (local $sm f64) (local $cm f64) (local $a f64) (local $phi f64) (local $q f64)
  ;; THE READ. m = mlam G, its sine and cosine
  (call $ls_sincos (f64.mul (local.get $mlam) (local.get $g)))
  (local.set $cm) (local.set $sm)
  (local.set $a (f64.mul (local.get $s) (local.get $sm)))
  (local.set $phi (call $ls_atan2
    (f64.sqrt (f64.add (f64.mul (local.get $a) (local.get $a)) (local.get $vv)))
    (f64.mul (local.get $s) (local.get $cm))))
  (local.set $q (f64.sub (global.get $LS_PI) (local.get $phi)))
  (if (result f64) (f64.le (local.get $phi) (local.get $q))
    (then (local.get $phi))
    (else (local.get $q))))

;; $ls_coord(j) -> f64: the grid's coordinate c(j) = (-PI) + (f64(j) (2 PI / 60)) (SPEC section 3;
;; referee `landscape::coord`).
;;   j: 0 to 59.
;; Result: radians. Reads $LS_PI. Writes nothing.
;; Must not break: the step is (2.0 PI) / 60.0, formed as written.
(func $ls_coord (param $j i32) (result f64)
  (f64.add (f64.neg (global.get $LS_PI))
           (f64.mul (f64.convert_i32_s (local.get $j))
                    (f64.div (f64.mul (f64.const 2.0) (global.get $LS_PI)) (f64.const 60.0)))))

;; $ls_clamp(lam) -> f64: lam if 0 <= lam <= 1, 1 if lam > 1, else 0 (a NaN gives 0) (SPEC section 3;
;; referee `landscape::clamp_lambda`).
(func $ls_clamp (param $lam f64) (result f64)
  (if (f64.gt (local.get $lam) (f64.const 1.0)) (then (return (f64.const 1.0))))
  (if (f64.ge (local.get $lam) (f64.const 0.0)) (then (return (local.get $lam))))
  (f64.const 0.0))

;; ls_table() (export): the table once, at every grid point and at every node row's own k (SPEC section 3;
;; referee `Landscape::ls_table`). At regime 0 it begins with ls_style_reset.
;; Reads: NODES rows +16 to +39. Writes: $TS, $TVV, $TG, NODES rows +40 to +63, regime @0.
;; Must not break: the points in t = (i 60 + j) 60 + l order.
(func $ls_table (export "ls_table")
  (local $i i32) (local $j i32) (local $l i32) (local $p i32) (local $r i32) (local $o i32)
  (local $ci f64) (local $cj f64) (local $ts f64) (local $tvv f64) (local $tg f64)
  (if (i32.eqz (i32.load offset=0 (global.get $HEADL))) ;; regime
    (then (call $ls_style_reset)))
  ;; each grid point: p = 8 t, t in order
  (local.set $i (i32.const 0))
  (block $di (loop $li (br_if $di (i32.ge_s (local.get $i) (global.get $N)))
    (local.set $ci (call $ls_coord (local.get $i)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj (br_if $dj (i32.ge_s (local.get $j) (global.get $N)))
      (local.set $cj (call $ls_coord (local.get $j)))
      (local.set $l (i32.const 0))
      (block $dl (loop $ll (br_if $dl (i32.ge_s (local.get $l) (global.get $N)))
        (call $ls_tabat (local.get $ci) (local.get $cj) (call $ls_coord (local.get $l)))
        (local.set $tg) (local.set $tvv) (local.set $ts)
        (f64.store (i32.add (global.get $TS) (local.get $p)) (local.get $ts))
        (f64.store (i32.add (global.get $TVV) (local.get $p)) (local.get $tvv))
        (f64.store (i32.add (global.get $TG) (local.get $p)) (local.get $tg))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  ;; each node row at its own k
  (local.set $r (i32.const 0))
  (block $dr (loop $lr (br_if $dr (i32.ge_s (local.get $r) (global.get $NROWS)))
    (local.set $o (i32.add (global.get $NODES) (i32.mul (local.get $r) (i32.const 64))))
    (call $ls_tabat (f64.load offset=16 (local.get $o)) (f64.load offset=24 (local.get $o)) (f64.load offset=32 (local.get $o)))
    (local.set $tg) (local.set $tvv) (local.set $ts)
    (f64.store offset=40 (local.get $o) (local.get $ts))
    (f64.store offset=48 (local.get $o) (local.get $tvv))
    (f64.store offset=56 (local.get $o) (local.get $tg))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $lr)))
  (i32.store offset=0 (global.get $HEADL) (i32.const 1))) ;; regime
;; ls_set_lambda(lam) (export): stores the read's strength, clamped (SPEC section 3; referee
;; `Landscape::ls_set_lambda`).
;;   lam: the strength, 0 to 1 kept, above 1 stored as 1, below 0 or a NaN stored as 0.
;; Writes: lam @8.
(func $ls_set_lambda (export "ls_set_lambda") (param $lam f64)
  (f64.store offset=8 (global.get $HEADL) (call $ls_clamp (local.get $lam)))) ;; lam

;; ls_frame() (export): at the strength set, each face cell's height H, the smallest gap on the line
;; behind it, and its depth l; each node row's own gap; then the readouts (SPEC sections 3 and 5; referee
;; `Landscape::ls_frame`). The origin's cell (30, 30) takes its minimum over l != 30.
;; Reads: lam @8, the table, NODES. Writes: $HFACE, $DEPTH, $NODEG, hmin @16, imin @24, jmin @28,
;; h0 @32, nclose @40.
;; Must not break: cells in (i, j) order, l in order; a smaller value replaces the minimum, an equal one
;; does not; hmin leaves the origin's cell out; nclose counts rows 1 to 35.
(func $ls_frame (export "ls_frame")
  (local $mlam f64) (local $i i32) (local $j i32) (local $l i32) (local $p i32) (local $c i32)
  (local $best f64) (local $depth i32) (local $x f64) (local $origin i32) (local $r i32) (local $o i32)
  (local $hmin f64) (local $imin i32) (local $jmin i32) (local $h f64) (local $n i32)
  (local.set $mlam (f64.div (f64.load offset=8 (global.get $HEADL)) (f64.const 3.0))) ;; lam
  (local.set $i (i32.const 0))
  (block $di (loop $li (br_if $di (i32.ge_s (local.get $i) (global.get $N)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj (br_if $dj (i32.ge_s (local.get $j) (global.get $N)))
      (local.set $c (i32.add (i32.mul (local.get $i) (global.get $N)) (local.get $j)))
      (local.set $origin (i32.and (i32.eq (local.get $i) (i32.const 30)) (i32.eq (local.get $j) (i32.const 30))))
      (local.set $best (f64.const inf))
      (local.set $depth (i32.const -1))
      ;; the line behind the cell: t = 60 c + l, p = 8 t
      (local.set $l (i32.const 0))
      (block $dl (loop $ll (br_if $dl (i32.ge_s (local.get $l) (global.get $N)))
        (if (i32.eqz (i32.and (local.get $origin) (i32.eq (local.get $l) (i32.const 30))))
          (then
            (local.set $p (i32.shl (i32.add (i32.mul (local.get $c) (global.get $N)) (local.get $l)) (i32.const 3)))
            (local.set $x (call $ls_gap
              (f64.load (i32.add (global.get $TS) (local.get $p)))
              (f64.load (i32.add (global.get $TVV) (local.get $p)))
              (f64.load (i32.add (global.get $TG) (local.get $p)))
              (local.get $mlam)))
            (if (f64.lt (local.get $x) (local.get $best))
              (then (local.set $best (local.get $x)) (local.set $depth (local.get $l))))))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (f64.store (i32.add (global.get $HFACE) (i32.shl (local.get $c) (i32.const 3))) (local.get $best))
      (i32.store (i32.add (global.get $DEPTH) (i32.shl (local.get $c) (i32.const 2))) (local.get $depth))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  ;; each node row's own gap
  (local.set $r (i32.const 0))
  (block $dr (loop $lr (br_if $dr (i32.ge_s (local.get $r) (global.get $NROWS)))
    (local.set $o (i32.add (global.get $NODES) (i32.mul (local.get $r) (i32.const 64))))
    (f64.store (i32.add (global.get $NODEG) (i32.shl (local.get $r) (i32.const 3)))
      (call $ls_gap (f64.load offset=40 (local.get $o)) (f64.load offset=48 (local.get $o))
                    (f64.load offset=56 (local.get $o)) (local.get $mlam)))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $lr)))
  ;; hmin over the face, the origin's cell out, the first of equal values
  (local.set $hmin (f64.const inf))
  (local.set $imin (i32.const -1))
  (local.set $jmin (i32.const -1))
  (local.set $i (i32.const 0))
  (block $ei (loop $mi (br_if $ei (i32.ge_s (local.get $i) (global.get $N)))
    (local.set $j (i32.const 0))
    (block $ej (loop $mj (br_if $ej (i32.ge_s (local.get $j) (global.get $N)))
      (if (i32.eqz (i32.and (i32.eq (local.get $i) (i32.const 30)) (i32.eq (local.get $j) (i32.const 30))))
        (then
          (local.set $h (f64.load (i32.add (global.get $HFACE)
            (i32.shl (i32.add (i32.mul (local.get $i) (global.get $N)) (local.get $j)) (i32.const 3)))))
          (if (f64.lt (local.get $h) (local.get $hmin))
            (then (local.set $hmin (local.get $h)) (local.set $imin (local.get $i)) (local.set $jmin (local.get $j))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $mj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $mi)))
  (f64.store offset=16 (global.get $HEADL) (local.get $hmin)) ;; hmin
  (i32.store offset=24 (global.get $HEADL) (local.get $imin)) ;; imin
  (i32.store offset=28 (global.get $HEADL) (local.get $jmin)) ;; jmin
  (f64.store offset=32 (global.get $HEADL) (f64.load (global.get $NODEG))) ;; h0, row 0's gap
  ;; nclose: rows 1 to 35 at or under CLOSE_EPS
  (local.set $n (i32.const 0))
  (local.set $r (i32.const 1))
  (block $dn (loop $ln (br_if $dn (i32.ge_s (local.get $r) (global.get $NROWS)))
    (if (f64.le (f64.load (i32.add (global.get $NODEG) (i32.shl (local.get $r) (i32.const 3)))) (global.get $CLOSE_EPS))
      (then (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $ln)))
  (i32.store offset=40 (global.get $HEADL) (local.get $n))) ;; nclose

;; ls_gap_at(k1, k2, k3, lam) (export) -> f64: one point's gap by section 3's operations at the strength
;; given, clamped as ls_set_lambda (SPEC section 9; referee `landscape::gap_at`).
;;   k1, k2, k3: a wave number; -1.0 is returned unless every |k_a| <= 4 (a NaN gives -1.0; amendment 1),
;;   so every sine's argument stays below 16. lam: the strength.
;; Result: the gap. Reads nothing. Writes nothing.
(func $ls_gap_at (export "ls_gap_at") (param $k1 f64) (param $k2 f64) (param $k3 f64) (param $lam f64) (result f64)
  (local $s f64) (local $vv f64) (local $g f64)
  (if (i32.eqz (i32.and (i32.and
        (f64.le (f64.abs (local.get $k1)) (f64.const 4.0))
        (f64.le (f64.abs (local.get $k2)) (f64.const 4.0)))
        (f64.le (f64.abs (local.get $k3)) (f64.const 4.0))))
    (then (return (f64.const -1.0))))
  (call $ls_tabat (local.get $k1) (local.get $k2) (local.get $k3))
  (local.set $g) (local.set $vv) (local.set $s)
  (call $ls_gap (local.get $s) (local.get $vv) (local.get $g)
    (f64.div (call $ls_clamp (local.get $lam)) (f64.const 3.0))))
