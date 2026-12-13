;; =====================================================================================================
;; b0_loop1.wat -- tier L1, the single frame's one-loop integrand.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   An electron rides the walk. One frame is five steps along the axes 0, 1, 2, 1, 0, and each step
;;   turns the electron's two-part arrow by an amount set by its momentum along that step's axis. On
;;   its way, the electron can give off a bit of light and take it back a moment later: one loop. This
;;   fragment works out what that loop costs at one momentum of the light, and then adds the cost up
;;   over every momentum the light can have, box by box, splitting a box into eight smaller ones until
;;   the sum stops changing. What the loop costs is how much the electron is slowed: the price.
;;
;; WHY IT EXISTS.
;;   LORENTZ-1Q (conformance/unify/LORENTZ1Q_STAKE.md) asks whether the single frame's speed shift of the
;;   electron, delta_f,j = A - B_j, tends to a number as the regulator mu goes to zero. A is the shift
;;   taken from the loop's change with the energy (mode 1, A = -D / (z - 1) with z = exp(-mu)); B_j is
;;   the shift taken from its change with the momentum along axis j (mode 0, c_1 at +p and -p). The
;;   run's integrals are made by this tier (LORENTZ1Q_STAKE section 1); its record is
;;   conformance/unify/LORENTZ1Q_RESULTS.md (D_C = 0.076480, not moving with the regulator). One frame
;;   treats the three directions differently; the beat's three frames make them alike, and the beat's
;;   price, 0.0205 per unit of coupling, is tier L2's (SPEC_L2, c0_beat2 on its fork), which takes this
;;   tier's loop and contact onto the beat. Gates LG1 to LG8 of SPEC_L1 section 9 and SPEC_L1_AMEND1
;;   section 2 read it (gatel1.mjs).
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 6, "the three phase beat" (engine/crates/holon-draw-ladder/src/story.rs): "Three frames make
;;   one beat." No WAT tier draws the rung; its live scene is Rust (the 36 wells, KERNEL_PHILOLOGY
;;   section D). This tier is one of the instruments reading the same floor (with L2, HAND-1, HAND-5).
;;   Straight line step 2 (the frame of five steps; the price of an interacting particle) and step 1
;;   (the walk itself: one frame of sub-steps, as 2 by 2 complex matrices, KERNEL_PHILOLOGY section E
;;   row 10).
;;
;; LEAN.
;;   none found that this fragment computes. lean/CIRISHolon/StraightLine.lean `step2_three_frames_one_beat`
;;   proves the beat's fifteen sub-steps, of which the frame here (axes 0 1 2 1 0, sizes 1 1 2 1 1
;;   half-cells, which turn by the weights 0.5 0.5 1 0.5 0.5) is the first five; Locks.lean `price_coefficient` proves
;;   only 2^5 / 3^2 = 32/9, the coefficient of the price's closed form on the beat, not this integral.
;;
;; SPEC.    engine/kernel/SPEC_L1.md sections 1 to 5 (frozen 2026-12-03, with its table amendment), and
;;          SPEC_L1_AMEND1.md section 1 (step 4's photon phase from the product of cosines).
;; REFEREE. engine/crates/holon-kernel-ref/src/loop1.rs, `Loop1`: l1_init `Loop1::new`, l1_set
;;          `Loop1::set`, l1_grid `Loop1::grid`, l1_refusals `Loop1::refusals`, l1_sin and l1_cos
;;          `loop1::sincos`, l1_point `Loop1::point`, l1_base `Loop1::base`. Bit for bit, with
;;          `phase_product` at its default `true`.
;;
;; MEMORY IT OWNS (the base $HEADL1 = 0x1F00000 is a global of 00_memory.wat; SPEC_L1 section 4).
;;   $HEADL1 + 0x000, 512 bytes, the header: z f64 @0, p_0 p_1 p_2 f64 @8 @16 @24, images i32 @32 (1 or 4),
;;            mode i32 @36 (0 SIG, 1 DIF, 2 and 3 the test functions), t0 f64 @40, t1 f64 @48, tol f64 @56,
;;            nslab i32 @64, mind i32 @68, maxd i32 @72, refusals i32 @76, boxes i64 @80, capped i64 @88;
;;            OUT @0x100, 8 f64 (the global $LS_OUT below).
;;   WORK   $HEADL1 + 0x200 .. + 0x2000: matrix slots of 64 bytes and scalar scratch, the globals $LM_*
;;            and $LS_* below. This page map is kept in the fragment, not in 00_memory.wat (WAT_STYLE
;;            rule A2 fails here; moving it is a code change and a re-pin).
;;   STACK  $LS_STACK = $HEADL1 + 0x2000 .. + 0x10000, 448 records of 128 bytes: x 3 f64 @0, h 3 f64 @24,
;;            val 8 f64 @48, d i32 @112, then 12 bytes zero (@116 i32, @120 i64).
;;   A 2 by 2 complex matrix is 8 f64, 64 bytes: m00.re m00.im m01.re m01.im m10.re m10.im m11.re m11.im
;;   (offsets 0, 8, 16, 24, 32, 40, 48, 56). Slot t of a run of slots is base + 64 t ($l1_ma).
;;   Read but owned elsewhere: none.
;;
;; CALLS.     $a_exp of 97_atom4.wat (SPEC_S4 section 3), in $l1_map. Globals $HEADL1 (00_memory.wat)
;;            and $L1_* (b1_table_l1.wat, generated).
;; CALLED BY. d0_hand1.wat (HAND-1) calls $l1_sincos, $l1_cmul, $l1_mmul, $l1_madd, $l1_msub, $l1_mcs,
;;            $l1_mcopy and $l1_mzero. Forks of this kernel call the same numerics from their own tiers
;;            (d0_modex, d1_blockx, c0_x2, the CELL fragments, HAND-5's e0_hand5, and the b4 and b5 trig
;;            fragments). Their contract is in the comment before each of those functions.
;; EXPORTS.   l1_sin, l1_cos, l1_point, l1_set, l1_grid, l1_init, l1_refusals, l1_base.
;; CERTIFIED. engine/kernel/L1_RESULTS.md and L1_AMEND1_RESULTS.md (outcome (a), the amendment stands);
;;            pinsl1.json (shape PINSL1_SHAPE.md) and pinsl1.sha256; gatel1.mjs, plantsl1.mjs (LP1 to LP7,
;;            7 of 7 caught); scripts trig, point, special, corner, tests, base, base2, refuse (SPEC_L1
;;            section 8, AMEND1 section 2).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every f64 operation in the order SPEC_L1 sections 1 to 3 write it: a complex product forms its four
;;   real products first, then the one subtraction and the one sum; a matrix entry is (A_i0 B_0j) +
;;   (A_i1 B_1j); a sum written a + b + c is (a + b) + c and a product a b c is (a b) c. No fused
;;   multiply-add. An operation with a structural zero is left out only where every bit of the result,
;;   the sign of a zero included, is the same as with it made ($l1_bx, $l1_bxp; SPEC_L1 section 1, held
;;   by LG1). The rule's 64 points run i, j, k nested, the eight children in the order of e, the stack
;;   last in first out, err by f64.max from 0.0 so a NaN reaches it (M4). The quantities of p alone
;;   (xp, Pp, Sp, Up, phi_in) are formed again by every accepted l1_set and by l1_init.
;;
;; CONSTANTS.  (rule C) every constant of the fragment that is not a named global.
;;   $L1_* (26, in b1_table_l1.wat with their decimals and bits): INVPIO2 = 2/pi, PIO2_1 + PIO2_1T = pi/2
;;        in two parts, S1..S6 and C1..C6 the sine and cosine kernel polynomials (FreeBSD and musl forms),
;;        PI, TWO_PI, INV_TWO_PI, the four-point Gauss-Legendre nodes GX0..GX3 and weights GW0..GW3.
;;   64.0  the bound on a sine or cosine argument: |x| < 64 gives |n| <= 41, and PIO2_1 has 31
;;        significant bits, so n times PIO2_1 is exact (31 + 6 bits fit in 53) (SPEC_L1 section 1).
;;   0.5, -0.5, 0.25, 0.125, 1.0, -1.0, 2.0  exact short decimals: half weights, the photon's prefactor
;;        0.25 / sqrt(q), one eighth (the share of a child box), the identity and sigma entries.
;;   +0.0 and -0.0  the signed zeros of the structural-zero chains (SPEC_L1 section 1).
;;   1e-14  bits 0x3D06849B86A12B9B, the f64 nearest 1e-14: below it the band's axis vn is taken as zero
;;        and n = (0, 0, 1) (SPEC_L1 section 2 step 3).
;;   8.0  the bound |p_a| < 8 of l1_set.  -34.0  the floor of t0: below t = -34, s = e^t is under the
;;        last place of pi and a sample lands on a point of {0, pi}^3 (SPEC_L1 section 5).
;;   192 = 8 cubes x 6 pyramids x 4 quadrants: the base boxes per slab (SPEC_L1 section 3).
;;   128 = 3 f64 x + 3 f64 h + 8 f64 val + i32 d + 12 bytes zero: one stack record; 1024 = 8 x 128, the
;;        eight children.  64 = one matrix (8 f64 x 8 bytes); 320 = 5 x 64, slot 5.  0x200 = 512, the
;;        header's bytes zeroed by l1_init.
;; =====================================================================================================

;; ---- the WORK region, absolute addresses: $HEADL1 + 0x200 + 64 i for matrix slot i (SPEC_L1 section 4
;; leaves its layout to the fragment). Slot runs: t 0..4 is 5 x 64 = 320 bytes, t 0..5 is 384.
(global $LS_OUT  i32 (i32.const 0x1F00100))   ;; OUT, 8 f64: HEADL1 + 0x100, the header's output (SPEC_L1 4)
(global $LM_XP     i32 (i32.const 0x1F00200)) ;; xp_t, t 0..4, 5 slots: X(t, p_ax_t), kept from l1_set
(global $LM_XK     i32 (i32.const 0x1F00340)) ;; xk, 5 slots; $l1_eval writes slots 0..2, one per axis
(global $LM_PP     i32 (i32.const 0x1F00480)) ;; Pp_t, t 0..5, 6 slots, kept from l1_set; Pp_5 never formed
(global $LM_PK     i32 (i32.const 0x1F00600)) ;; Pk_t, t 0..5; Pk_0 = 1 set by $l1_consts; Pk_5 never formed
(global $LM_SP     i32 (i32.const 0x1F00780)) ;; Sp_t, t 0..5, kept from l1_set; Sp_0 = Up, Sp_5 = 1
(global $LM_SK     i32 (i32.const 0x1F00900)) ;; Sk_t, t 0..5; Sk_0 = Uk; Sk_5 = 1 set by $l1_consts
(global $LM_PHIIN  i32 (i32.const 0x1F00A80)) ;; phi_in = (0, -1) Up, kept from l1_set
(global $LM_PHIOUT i32 (i32.const 0x1F00AC0)) ;; phi_out = (0, -1) Uk, per point
(global $LM_PU     i32 (i32.const 0x1F00B00)) ;; Pu = 0.5 (1 + ns): the band's upper projector
(global $LM_PL     i32 (i32.const 0x1F00B40)) ;; Pl = 0.5 (1 - ns): the band's lower projector
(global $LM_NS     i32 (i32.const 0x1F00B80)) ;; ns = n_0 sigma_0 + n_1 sigma_1 + n_2 sigma_2
(global $LM_CUPU   i32 (i32.const 0x1F00BC0)) ;; cu Pu
(global $LM_CLPL   i32 (i32.const 0x1F00C00)) ;; cl Pl
(global $LM_MM     i32 (i32.const 0x1F00C40)) ;; M = cu Pu + cl Pl, the electron's propagator at the point
(global $LM_SO     i32 (i32.const 0x1F00C80)) ;; so_a, a 0..2, 3 slots: the outgoing vertex per axis
(global $LM_SI     i32 (i32.const 0x1F00D40)) ;; si_a, a 0..2, 3 slots: the incoming vertex per axis
(global $LM_LZ     i32 (i32.const 0x1F00E00)) ;; loop(z)
(global $LM_L1     i32 (i32.const 0x1F00E40)) ;; loop(1), mode 1 only
(global $LM_TA     i32 (i32.const 0x1F00E80)) ;; TA, TB, TC, TD: scratch matrices of $l1_eval and $l1_loop
(global $LM_TB     i32 (i32.const 0x1F00EC0))
(global $LM_TC     i32 (i32.const 0x1F00F00))
(global $LM_TD     i32 (i32.const 0x1F00F40)) ;; also $l1_vterm's scratch
(global $LM_ZERO   i32 (i32.const 0x1F00F80)) ;; the zero matrix, set by $l1_consts
(global $LM_ID     i32 (i32.const 0x1F00FC0)) ;; the identity 1, set by $l1_consts
(global $LM_XC     i32 (i32.const 0x1F01000)) ;; xc_t, 5 slots; slots 0 and 1 written (xc_4 = xc_0, xc_3 = xc_1)
(global $LM_XQ     i32 (i32.const 0x1F01140)) ;; xq_t, 5 slots; slots 1 and 2 written (xq_3 = xq_1)
(global $LM_TT     i32 (i32.const 0x1F01280)) ;; T of the contact
(global $LM_CONT   i32 (i32.const 0x1F012C0)) ;; contact = pref T
(global $LM_SIG    i32 (i32.const 0x1F01300)) ;; sigma_0, sigma_1, sigma_2, 3 slots, set by $l1_consts
(global $LM_XA     i32 (i32.const 0x1F013C0)) ;; XA, XB: scratch of $l1_Xp only
(global $LM_XB     i32 (i32.const 0x1F01400))
(global $LM_TG     i32 (i32.const 0x1F01440)) ;; scratch of $l1_vterm and of the contact's second term
(global $LM_XO     i32 (i32.const 0x1F01480)) ;; X'(axis, k_a + 0.5 l_a), a 0..2
(global $LM_XI     i32 (i32.const 0x1F01540)) ;; X'(axis, p_a - 0.5 l_a), a 0..2
(global $LS_IMG    i32 (i32.const 0x1F01B00)) ;; four image slots of 8 f64
(global $LS_G      i32 (i32.const 0x1F01C00)) ;; g of one rule point (8 f64)
(global $LS_PV     i32 (i32.const 0x1F01C40)) ;; val of the popped node
(global $LS_SUM    i32 (i32.const 0x1F01C80)) ;; sum of the children's val
(global $LS_CTX    i32 (i32.const 0x1F01CC0)) ;; axis i32 +0, sign f64 +8, c_0..c_2 +16.., LA_0..LA_2 +40.. (LA = l)
(global $LS_L      i32 (i32.const 0x1F01D00)) ;; l_0..l_2
(global $LS_K      i32 (i32.const 0x1F01D18)) ;; k_0..k_2, k = p - l
(global $LS_SC     i32 (i32.const 0x1F01D30)) ;; pref +0, ew.re +8, ew.im +16, lu.re +24, lu.im +32, ll.re +40, ll.im +48
(global $LS_STACK  i32 (i32.const 0x1F02000)) ;; the tree's stack, 448 records of 128 bytes to HEADL1 + 0x10000

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 1: the kernel's one sine and cosine. Shared numerics: other tiers call it.

;; $l1_sincos(x) -> (f64 f64): (sin x, cos x), the turn of one sub-step and the photon's half angles
;; (SPEC_L1 section 1; referee `loop1::sincos`). The FreeBSD and musl kernel sine and cosine without the
;; small-argument shortcut, after a Cody-Waite reduction by pi/2 in two parts (PIO2_1 + PIO2_1T).
;;   x: an angle in radians, |x| < 64; a larger one or a NaN traps (unreachable), the test written as
;;      not (|x| < 64) so that a NaN fails it.
;; Result: sin x, then cos x (the cosine on top of the stack). Reads: the $L1_* globals. Writes: nothing.
;; Must not break: every caller here and in d0_hand1 (and the forks' tiers named in the header) pins
;; these bits. n is rounded ties to even (f64.nearest); y0 + y1 is the reduced angle in two parts;
;; each polynomial is Horner in the order written; m = n mod 4 picks the quadrant.
(func $l1_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
  ;; reduce: n = nearest(x 2/pi); r = x - n PIO2_1 (n PIO2_1 exact); w = n PIO2_1T; y0 = r - w;
  ;; y1 = (r - y0) - w, the part of r - w that y0 lost; z = y0 y0
  (local.set $n (f64.nearest (f64.mul (local.get $x) (global.get $L1_INVPIO2))))
  (local.set $r (f64.sub (local.get $x) (f64.mul (local.get $n) (global.get $L1_PIO2_1))))
  (local.set $w (f64.mul (local.get $n) (global.get $L1_PIO2_1T)))
  (local.set $y0 (f64.sub (local.get $r) (local.get $w)))
  (local.set $y1 (f64.sub (f64.sub (local.get $r) (local.get $y0)) (local.get $w)))
  (local.set $z (f64.mul (local.get $y0) (local.get $y0)))
  ;; ks: v = z y0; q = S2 + z (S3 + z (S4 + z (S5 + z S6)))
  (local.set $v (f64.mul (local.get $z) (local.get $y0)))
  (local.set $q
    (f64.add (global.get $L1_S2)
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_S3)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_S4)
              (f64.mul (local.get $z)
                (f64.add (global.get $L1_S5) (f64.mul (local.get $z) (global.get $L1_S6))))))))))
  ;; ks = y0 - ((z (0.5 y1 - v q) - y1) - v S1)
  (local.set $ks
    (f64.sub (local.get $y0)
      (f64.sub
        (f64.sub
          (f64.mul (local.get $z)
            (f64.sub (f64.mul (f64.const 0.5) (local.get $y1)) (f64.mul (local.get $v) (local.get $q))))
          (local.get $y1))
        (f64.mul (local.get $v) (global.get $L1_S1)))))
  ;; kc: ww = z z; q = z (C1 + z (C2 + z C3)) + (ww ww) (C4 + z (C5 + z C6))
  (local.set $ww (f64.mul (local.get $z) (local.get $z)))
  (local.set $q
    (f64.add
      (f64.mul (local.get $z)
        (f64.add (global.get $L1_C1)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C2) (f64.mul (local.get $z) (global.get $L1_C3))))))
      (f64.mul (f64.mul (local.get $ww) (local.get $ww))
        (f64.add (global.get $L1_C4)
          (f64.mul (local.get $z)
            (f64.add (global.get $L1_C5) (f64.mul (local.get $z) (global.get $L1_C6))))))))
  (local.set $hz (f64.mul (f64.const 0.5) (local.get $z)))
  (local.set $w1 (f64.sub (f64.const 1.0) (local.get $hz)))
  ;; kc = w1 + (((1 - w1) - hz) + (z q - y0 y1))
  (local.set $kc
    (f64.add (local.get $w1)
      (f64.add
        (f64.sub (f64.sub (f64.const 1.0) (local.get $w1)) (local.get $hz))
        (f64.sub (f64.mul (local.get $z) (local.get $q)) (f64.mul (local.get $y0) (local.get $y1))))))
  ;; m = n and 3 on the two's complement of n, so n = -1 gives m = 3 (Rust's (n as i64) and 3 alike)
  (local.set $m (i32.wrap_i64 (i64.and (i64.trunc_f64_s (local.get $n)) (i64.const 3))))
  ;; m = 0: (ks, kc); 1: (kc, -ks); 2: (-ks, -kc); 3: (-kc, ks). The block nest jumps to quadrant m;
  ;; quadrant 3 falls through to the two values left on the stack at the end.
  (block $m3
    (block $m2
      (block $m1
        (block $m0
          (br_table $m0 $m1 $m2 $m3 (local.get $m)))
        (return (local.get $ks) (local.get $kc)))
      (return (local.get $kc) (f64.neg (local.get $ks))))
    (return (f64.neg (local.get $ks)) (f64.neg (local.get $kc))))
  (f64.neg (local.get $kc))
  (local.get $ks))

;; l1_sin(x) -> f64 (export): the sine of $l1_sincos (SPEC_L1 section 5; referee `loop1::sincos`,
;; its first value). Used by the trig script and LG2(a).
;;   x: radians, |x| < 64, else a trap.
;; Result: sin x; the cosine is dropped. Reads: the $L1_* globals. Writes: nothing.
;; Must not break: it is $l1_sincos's value, not a second sine.
(func (export "l1_sin") (param $x f64) (result f64)
  (call $l1_sincos (local.get $x))
  (drop))

;; l1_cos(x) -> f64 (export): the cosine of $l1_sincos (SPEC_L1 section 5; referee `loop1::sincos`,
;; its second value).
;;   x: radians, |x| < 64, else a trap.
;; Result: cos x; the cosine is held in a local, the sine dropped. Reads: the $L1_* globals.
;; Writes: nothing. Must not break: it is $l1_sincos's value, not a second cosine.
(func (export "l1_cos") (param $x f64) (result f64)
  (local $s f64)
  (call $l1_sincos (local.get $x))
  (local.set $s)
  (drop)
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 1: complex numbers and 2x2 matrices on addresses. Shared numerics: d0_hand1 calls
;; $l1_cmul, $l1_mmul, $l1_madd, $l1_msub, $l1_mcs, $l1_mcopy and $l1_mzero, and relies on the operation
;; order and the aliasing stated before each.

;; $l1_cmul(ar, ai, br, bi) -> (f64 f64): the complex product (a, b)(c, d) = (a c - b d, a d + b c)
;; (SPEC_L1 section 1; referee `cmul`).
;;   ar, ai: the first factor's real and imaginary parts.  br, bi: the second factor's.
;; Result: the real part, then the imaginary part. Reads and writes no memory.
;; Must not break: each real product is rounded on its own, then the one subtraction (real part) or
;; the one sum (imaginary part); no fused multiply-add.
(func $l1_cmul (param $ar f64) (param $ai f64) (param $br f64) (param $bi f64) (result f64 f64)
  (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))
  (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))

;; $l1_ent(d, a0, b0, a1, b1): one matrix entry at address d, (a0 b0) + (a1 b1), the two complex
;; products formed first, then the one complex sum (SPEC_L1 section 1; referee `mmul`'s inner step).
;;   d: the address of the complex entry written (2 f64).  a0, b0, a1, b1: addresses of complex numbers.
;; Result: none. Reads: the four complex numbers. Writes: d (re at +0, im at +8).
;; Must not break: nothing calls it in this kernel (no call in any fragment of src/); it is kept as
;; written, and a removal is a code change and a re-pin.
(func $l1_ent (param $d i32) (param $a0 i32) (param $b0 i32) (param $a1 i32) (param $b1 i32)
  (local $r0 f64) (local $i0 f64) (local $r1 f64) (local $i1 f64)
  (call $l1_cmul
    (f64.load (local.get $a0)) (f64.load offset=8 (local.get $a0))
    (f64.load (local.get $b0)) (f64.load offset=8 (local.get $b0)))
  (local.set $i0) (local.set $r0)
  (call $l1_cmul
    (f64.load (local.get $a1)) (f64.load offset=8 (local.get $a1))
    (f64.load (local.get $b1)) (f64.load offset=8 (local.get $b1)))
  (local.set $i1) (local.set $r1)
  (f64.store (local.get $d) (f64.add (local.get $r0) (local.get $r1)))
  (f64.store offset=8 (local.get $d) (f64.add (local.get $i0) (local.get $i1))))

;; $l1_mmul(d, a, b): the matrix product d = a b, (A B)_ij = A_i0 B_0j + A_i1 B_1j, written out as a
;; straight line. Composing two sub-steps of the walk is this product (SPEC_L1 section 1; referee `mmul`).
;;   d: address of the 64-byte product.  a, b: addresses of the two 64-byte factors.
;; Result: none. Reads: a and b, all sixteen f64 loaded into locals first. Writes: d.
;; Must not break: d can be the same address as a or b because every input is held in a local before the first store;
;; each entry's real part is (a_re b_re - a_im b_im) + (a'_re b'_re - a'_im b'_im) and its imaginary
;; part (a_re b_im + a_im b_re) + (a'_re b'_im + a'_im b'_re), the two complex products and then their
;; one sum, as $l1_cmul forms them. d0_hand1 pins the same bits.
;; Locals a0..a3 and b0..b3 are the entries 00, 01, 10, 11 of a and b; t0..t3 are declared and unused.
(func $l1_mmul (param $d i32) (param $a i32) (param $b i32)
  (local $a0r f64)
  (local $a0i f64)
  (local $a1r f64)
  (local $a1i f64)
  (local $a2r f64)
  (local $a2i f64)
  (local $a3r f64)
  (local $a3i f64)
  (local $b0r f64)
  (local $b0i f64)
  (local $b1r f64)
  (local $b1i f64)
  (local $b2r f64)
  (local $b2i f64)
  (local $b3r f64)
  (local $b3i f64)
  (local $t0r f64)
  (local $t0i f64)
  (local $t1r f64)
  (local $t1i f64)
  (local $t2r f64)
  (local $t2i f64)
  (local $t3r f64)
  (local $t3i f64)
  (local.set $a0r (f64.load offset=0 (local.get $a)))
  (local.set $a0i (f64.load offset=8 (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $b0r (f64.load offset=0 (local.get $b)))
  (local.set $b0i (f64.load offset=8 (local.get $b)))
  (local.set $b1r (f64.load offset=16 (local.get $b)))
  (local.set $b1i (f64.load offset=24 (local.get $b)))
  (local.set $b2r (f64.load offset=32 (local.get $b)))
  (local.set $b2i (f64.load offset=40 (local.get $b)))
  (local.set $b3r (f64.load offset=48 (local.get $b)))
  (local.set $b3i (f64.load offset=56 (local.get $b)))
  (f64.store offset=0 (local.get $d) (f64.add (f64.sub (f64.mul (local.get $a0r) (local.get $b0r)) (f64.mul (local.get $a0i) (local.get $b0i))) (f64.sub (f64.mul (local.get $a1r) (local.get $b2r)) (f64.mul (local.get $a1i) (local.get $b2i)))))
  (f64.store offset=8 (local.get $d) (f64.add (f64.add (f64.mul (local.get $a0r) (local.get $b0i)) (f64.mul (local.get $a0i) (local.get $b0r))) (f64.add (f64.mul (local.get $a1r) (local.get $b2i)) (f64.mul (local.get $a1i) (local.get $b2r)))))
  (f64.store offset=16 (local.get $d) (f64.add (f64.sub (f64.mul (local.get $a0r) (local.get $b1r)) (f64.mul (local.get $a0i) (local.get $b1i))) (f64.sub (f64.mul (local.get $a1r) (local.get $b3r)) (f64.mul (local.get $a1i) (local.get $b3i)))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.add (f64.mul (local.get $a0r) (local.get $b1i)) (f64.mul (local.get $a0i) (local.get $b1r))) (f64.add (f64.mul (local.get $a1r) (local.get $b3i)) (f64.mul (local.get $a1i) (local.get $b3r)))))
  (f64.store offset=32 (local.get $d) (f64.add (f64.sub (f64.mul (local.get $a2r) (local.get $b0r)) (f64.mul (local.get $a2i) (local.get $b0i))) (f64.sub (f64.mul (local.get $a3r) (local.get $b2r)) (f64.mul (local.get $a3i) (local.get $b2i)))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.add (f64.mul (local.get $a2r) (local.get $b0i)) (f64.mul (local.get $a2i) (local.get $b0r))) (f64.add (f64.mul (local.get $a3r) (local.get $b2i)) (f64.mul (local.get $a3i) (local.get $b2r)))))
  (f64.store offset=48 (local.get $d) (f64.add (f64.sub (f64.mul (local.get $a2r) (local.get $b1r)) (f64.mul (local.get $a2i) (local.get $b1i))) (f64.sub (f64.mul (local.get $a3r) (local.get $b3r)) (f64.mul (local.get $a3i) (local.get $b3i)))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.add (f64.mul (local.get $a2r) (local.get $b1i)) (f64.mul (local.get $a2i) (local.get $b1r))) (f64.add (f64.mul (local.get $a3r) (local.get $b3i)) (f64.mul (local.get $a3i) (local.get $b3r)))))
)


;; $l1_madd(d, a, b): the matrix sum d = a + b, entry by entry (SPEC_L1 section 1; referee `madd`).
;;   d: address of the 64-byte sum.  a, b: addresses of the two 64-byte terms.
;; Result: none. Reads: a, b. Writes: d.
;; Must not break: each of the 8 f64 is loaded from a and b and stored before the next is loaded, so d
;; can be the same address as a or b; the sum is a + b in that order (one rounding; the order matters only for NaNs).
(func $l1_madd (param $d i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $d) (f64.add (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (f64.store offset=8 (local.get $d) (f64.add (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $d) (f64.add (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.load offset=24 (local.get $a)) (f64.load offset=24 (local.get $b))))
  (f64.store offset=32 (local.get $d) (f64.add (f64.load offset=32 (local.get $a)) (f64.load offset=32 (local.get $b))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.load offset=40 (local.get $a)) (f64.load offset=40 (local.get $b))))
  (f64.store offset=48 (local.get $d) (f64.add (f64.load offset=48 (local.get $a)) (f64.load offset=48 (local.get $b))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.load offset=56 (local.get $a)) (f64.load offset=56 (local.get $b))))
)


;; $l1_msub(d, a, b): the matrix difference d = a - b, entry by entry (SPEC_L1 section 1; referee `msub`).
;;   d: address of the 64-byte difference.  a, b: addresses of the 64-byte operands.
;; Result: none. Reads: a, b. Writes: d.
;; Must not break: entry by entry, load then store, so d can be the same address as a or b; a zero minus a matrix is
;; formed as this subtraction from $LM_ZERO (not a negation), which keeps the sign of a zero: +0 - (+0)
;; is +0 where a negation gives -0.
(func $l1_msub (param $d i32) (param $a i32) (param $b i32)
  (f64.store offset=0 (local.get $d) (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (f64.store offset=8 (local.get $d) (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.store offset=24 (local.get $d) (f64.sub (f64.load offset=24 (local.get $a)) (f64.load offset=24 (local.get $b))))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.load offset=32 (local.get $a)) (f64.load offset=32 (local.get $b))))
  (f64.store offset=40 (local.get $d) (f64.sub (f64.load offset=40 (local.get $a)) (f64.load offset=40 (local.get $b))))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.load offset=48 (local.get $a)) (f64.load offset=48 (local.get $b))))
  (f64.store offset=56 (local.get $d) (f64.sub (f64.load offset=56 (local.get $a)) (f64.load offset=56 (local.get $b))))
)


;; $l1_mrs(d, x, a): d = x a for a real x, (x c, x d) on every complex entry (SPEC_L1 section 1;
;; referee `mscale_r`).
;;   d: address of the 64-byte result.  x: the real factor.  a: address of the 64-byte matrix.
;; Result: none. Reads: a. Writes: d.
;; Must not break: x on the left of each product; entry by entry, load then store, so d can be the same address as a.
(func $l1_mrs (param $d i32) (param $x f64) (param $a i32)
  (f64.store offset=0 (local.get $d) (f64.mul (local.get $x) (f64.load offset=0 (local.get $a))))
  (f64.store offset=8 (local.get $d) (f64.mul (local.get $x) (f64.load offset=8 (local.get $a))))
  (f64.store offset=16 (local.get $d) (f64.mul (local.get $x) (f64.load offset=16 (local.get $a))))
  (f64.store offset=24 (local.get $d) (f64.mul (local.get $x) (f64.load offset=24 (local.get $a))))
  (f64.store offset=32 (local.get $d) (f64.mul (local.get $x) (f64.load offset=32 (local.get $a))))
  (f64.store offset=40 (local.get $d) (f64.mul (local.get $x) (f64.load offset=40 (local.get $a))))
  (f64.store offset=48 (local.get $d) (f64.mul (local.get $x) (f64.load offset=48 (local.get $a))))
  (f64.store offset=56 (local.get $d) (f64.mul (local.get $x) (f64.load offset=56 (local.get $a))))
)


;; $l1_mcs(d, cr, ci, a): d = c a for a complex c = (cr, ci), each entry the complex product c a_ij
;; (SPEC_L1 section 1; referee `mscale_c`).
;;   d: address of the 64-byte result.  cr, ci: the complex factor.  a: address of the 64-byte matrix.
;; Result: none. Reads: a. Writes: d.
;; Must not break: c is the left factor of each product (cr ar - ci ai, cr ai + ci ar), as $l1_cmul
;; forms it; each entry's two f64 are held in locals before its two stores, so d can be the same address as a.
(func $l1_mcs (param $d i32) (param $cr f64) (param $ci f64) (param $a i32)
  (local $ar f64) (local $ai f64)
  (local.set $ar (f64.load offset=0 (local.get $a)))
  (local.set $ai (f64.load offset=8 (local.get $a)))
  (f64.store offset=0 (local.get $d) (f64.sub (f64.mul (local.get $cr) (local.get $ar)) (f64.mul (local.get $ci) (local.get $ai))))
  (f64.store offset=8 (local.get $d) (f64.add (f64.mul (local.get $cr) (local.get $ai)) (f64.mul (local.get $ci) (local.get $ar))))
  (local.set $ar (f64.load offset=16 (local.get $a)))
  (local.set $ai (f64.load offset=24 (local.get $a)))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $cr) (local.get $ar)) (f64.mul (local.get $ci) (local.get $ai))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $cr) (local.get $ai)) (f64.mul (local.get $ci) (local.get $ar))))
  (local.set $ar (f64.load offset=32 (local.get $a)))
  (local.set $ai (f64.load offset=40 (local.get $a)))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $cr) (local.get $ar)) (f64.mul (local.get $ci) (local.get $ai))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $cr) (local.get $ai)) (f64.mul (local.get $ci) (local.get $ar))))
  (local.set $ar (f64.load offset=48 (local.get $a)))
  (local.set $ai (f64.load offset=56 (local.get $a)))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $cr) (local.get $ar)) (f64.mul (local.get $ci) (local.get $ai))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $cr) (local.get $ai)) (f64.mul (local.get $ci) (local.get $ar))))
)


;; $l1_mcopy(d, a): copy one matrix, 64 bytes, from a to d as eight i64 words (bits, no arithmetic;
;; referee: a Rust assignment).
;;   d: destination address.  a: source address.
;; Result: none. Reads: a. Writes: d.
;; Must not break: copies bits by i64, so a NaN or a signed zero arrives unchanged. The loop is
;; bottom-tested: it runs at least once, and the byte offset i runs 0, 8, .., 56 from its zero start.
(func $l1_mcopy (param $d i32) (param $a i32)
  (local $i i32)
  (loop $l
    (i64.store (i32.add (local.get $d) (local.get $i)) (i64.load (i32.add (local.get $a) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

;; $l1_mzero(d): set one matrix, 64 bytes, to +0.0 in every f64 (referee: the constant `MZ`).
;;   d: the address.
;; Result: none. Reads: nothing. Writes: d.
;; Must not break: the zero is +0.0 (all bits clear). Bottom-tested loop, i from its zero start by 8 to 56.
(func $l1_mzero (param $d i32)
  (local $i i32)
  (loop $l
    (i64.store (i32.add (local.get $d) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

;; $l1_ma(base, t) -> i32: the address of matrix slot t in a run of slots, base + 64 t (t shifted left
;; by 6). No referee counterpart: the referee indexes arrays.
;;   base: the run's first slot.  t: the slot, 0 to 5.
;; Result: an address. Reads and writes no memory. Must not break: 64 bytes a slot.
(func $l1_ma (param $base i32) (param $t i32) (result i32)
  (i32.add (local.get $base) (i32.shl (local.get $t) (i32.const 6))))

;; $l1_consts: write the constant matrices: zero, 1 = [[(1,+0),(+0,+0)],[(+0,+0),(1,+0)]], sigma_0, sigma_1,
;; sigma_2 (all imaginary and real parts +0.0 except the stated ones: sigma_0 has (1,+0) at 01 and 10;
;; sigma_1 has (+0,-1) at 01 and (+0,+1) at 10; sigma_2 has (1,+0) at 00 and (-1,+0) at 11). Also Pk_0 = 1
;; and Sk_5 = 1, the ends of the point's prefixes and suffixes, which $l1_eval never overwrites
;; (SPEC_L1 section 1 and section 2 step 2; referee `ID`, `MZ`, `sigma`).
;; Result: none. Reads: nothing. Writes: $LM_ZERO, $LM_ID, $LM_PK slot 0, $LM_SK slot 5, $LM_SIG slots 0..2.
;; Must not break: the sigma are the three axes' turns: sigma_0 for axis 0, sigma_1 for axis 1, sigma_2
;; for axis 2, at byte offsets 0, 64 and 128 of $LM_SIG; the zeros are +0.0.
(func $l1_consts
  (call $l1_mzero (global.get $LM_ZERO))
  (call $l1_mzero (global.get $LM_ID))
  (f64.store (global.get $LM_ID) (f64.const 1.0))
  (f64.store offset=48 (global.get $LM_ID) (f64.const 1.0))
  (call $l1_mcopy (global.get $LM_PK) (global.get $LM_ID))
  (call $l1_mcopy (i32.add (global.get $LM_SK) (i32.const 320)) (global.get $LM_ID))
  (call $l1_mzero (global.get $LM_SIG))
  (f64.store offset=16 (global.get $LM_SIG) (f64.const 1.0))
  (f64.store offset=32 (global.get $LM_SIG) (f64.const 1.0))
  (call $l1_mzero (i32.add (global.get $LM_SIG) (i32.const 64)))
  (f64.store offset=88 (global.get $LM_SIG) (f64.const -1.0))
  (f64.store offset=104 (global.get $LM_SIG) (f64.const 1.0))
  (call $l1_mzero (i32.add (global.get $LM_SIG) (i32.const 128)))
  (f64.store offset=128 (global.get $LM_SIG) (f64.const 1.0))
  (f64.store offset=176 (global.get $LM_SIG) (f64.const -1.0)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2: X(t, c) and X'(t, c); axes (0, 1, 2, 1, 0), weights (0.5, 0.5, 1, 0.5, 0.5).
;; THE TRAVEL. One frame is these five sub-steps (KERNEL_PHILOLOGY section E, row 10): sub-step t moves
;; the electron along axis ax_t, and on a wave of momentum c along that axis it is the turn X(t, c) of
;; the electron's two-part arrow about the axis, by the angle al_t c. Sizes 1, 1, 2, 1, 1 half-cells are
;; the weights 0.5, 0.5, 1, 0.5, 0.5 (StraightLine `frame`). X' is the turn's change with c: where the
;; photon touches the electron on that sub-step.

;; $l1_ax(t) -> i32: the axis of sub-step t, (0, 1, 2, 1, 0) (SPEC_L1 section 2; referee `AX`).
;;   t: the sub-step, 0 to 4.
;; Result: 2 where t = 2; 1 where t is 1 or 3; else 0. Reads and writes no memory.
;; Must not break: the frame's order a b c b a with a = 0, b = 1, c = 2.
(func $l1_ax (param $t i32) (result i32)
  (select (i32.const 2)
    (select (i32.const 1) (i32.const 0) (i32.or (i32.eq (local.get $t) (i32.const 1)) (i32.eq (local.get $t) (i32.const 3))))
    (i32.eq (local.get $t) (i32.const 2))))

;; $l1_al(t) -> f64: the weight of sub-step t, 1.0 where t = 2, else 0.5 (SPEC_L1 section 2; referee `AL`).
;;   t: the sub-step, 0 to 4. $l1_bx and $l1_bxp call it with an axis a, 0 to 2, in place of t: axis 2
;;      has only sub-step 2 (weight 1), and axes 0 and 1 have only weight-0.5 sub-steps, so al(a) is the
;;      weight of every sub-step on axis a.
;; Result: the weight. Reads and writes no memory. Must not break: 0.5 and 1.0 exactly.
(func $l1_al (param $t i32) (result f64)
  (select (f64.const 1.0) (f64.const 0.5) (i32.eq (local.get $t) (i32.const 2))))

;; $l1_X(d, t, c): THE TRAVEL of sub-step t on a wave of momentum c along its axis, as a matrix:
;; X(t, c) = cos(al c) 1 - i sin(al c) sigma_ax, one l1_sincos(al c); the cos matrix entry by entry, the
;; i sin sigma as the complex product (0, sin) sigma_ij, then the entry by entry difference
;; (SPEC_L1 section 2; referee `xmat`).
;;   d: address of the 64-byte result.  t: the sub-step, 0 to 4.  c: the momentum along ax_t, radians.
;; Result: none. Reads: $LM_SIG (set by $l1_consts). Writes: d.
;; Must not break: the general form, every product with a structural zero made, as the referee forms
;; it. Used by $l1_cache for xp; the point uses $l1_bx, its closed form with the same bits.
(func $l1_X (param $d i32) (param $t i32) (param $c f64)
  (local $s f64) (local $co f64) (local $sp i32) (local $dp i32) (local $e i32) (local $ir f64) (local $ii f64)
  (call $l1_sincos (f64.mul (call $l1_al (local.get $t)) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $sp (call $l1_ma (global.get $LM_SIG) (call $l1_ax (local.get $t))))
  (local.set $dp (local.get $d))
  ;; one pass per entry e = 0..3 (00, 01, 10, 11), bottom-tested, so it runs four times from e = 0:
  ;; (ir, ii) = (0, s) sigma_e; re = diag - ir with diag = co on e = 0 and 3 and +0.0 off it; im = +0.0 - ii
  (loop $l
    (call $l1_cmul (f64.const 0.0) (local.get $s) (f64.load (local.get $sp)) (f64.load offset=8 (local.get $sp)))
    (local.set $ii) (local.set $ir)
    (f64.store (local.get $dp)
      (f64.sub
        (select (local.get $co) (f64.const 0.0) (i32.or (i32.eqz (local.get $e)) (i32.eq (local.get $e) (i32.const 3))))
        (local.get $ir)))
    (f64.store offset=8 (local.get $dp) (f64.sub (f64.const 0.0) (local.get $ii)))
    (local.set $sp (i32.add (local.get $sp) (i32.const 16)))
    (local.set $dp (i32.add (local.get $dp) (i32.const 16)))
    (local.set $e (i32.add (local.get $e) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $e) (i32.const 4)))))

;; $l1_Xp(d, t, c): X'(t, c) = (0, -al) (sigma_ax X(t, c)), the change of sub-step t's turn with the
;; momentum c, in the general form (SPEC_L1 section 2; referee `xprime`).
;;   d: address of the 64-byte result; it must not be $LM_XA or $LM_XB.  t: the sub-step.  c: radians.
;; Result: none. Reads: $LM_SIG. Writes: $LM_XA, $LM_XB (scratch), d.
;; Must not break: nothing calls it in this kernel (the point uses $l1_bxp, its closed form); kept as
;; written, and a removal is a code change and a re-pin.
(func $l1_Xp (param $d i32) (param $t i32) (param $c f64)
  (call $l1_X (global.get $LM_XA) (local.get $t) (local.get $c))
  (call $l1_mmul (global.get $LM_XB) (call $l1_ma (global.get $LM_SIG) (call $l1_ax (local.get $t))) (global.get $LM_XA))
  (call $l1_mcs (local.get $d) (f64.const 0.0) (f64.neg (call $l1_al (local.get $t))) (global.get $LM_XB)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 steps 1, 2, 5 and section 4: the quantities of p alone (xp, Pp, Sp, Up, phi_in), recomputed
;; by every accepted l1_set and by l1_init. Also builds the constant matrices.

;; $l1_cache: the electron's own frame at its external momentum p, kept for every point: xp_t = X(t, p_ax_t)
;; for the five sub-steps, the prefixes Pp_0 = 1, Pp_{t+1} = Pp_t xp_t (t 0..3), the suffixes Sp_5 = 1,
;; Sp_t = xp_t Sp_{t+1} (t 4 down to 0), Up = Sp_0 the whole frame, and phi_in = (0, -1) Up
;; (SPEC_L1 section 2 steps 1, 2, 5; referee `PData::new`).
;; Result: none. Reads: p_0, p_1, p_2 at header @8, @16, @24. Writes: the constants ($l1_consts),
;; $LM_XP, $LM_PP slots 0..4, $LM_SP slots 0..5, $LM_PHIIN.
;; Must not break: the bits are those the point would form itself (SPEC_L1 section 4), so the order
;; of each product is the referee's prefix_suffix: Pp_t on the left, Sp_{t+1} on the right.
(func $l1_cache
  (local $t i32)
  (call $l1_consts)
  ;; 1. THE TRAVEL at p: one pass per sub-step t = 0..4 (bottom-tested, t from its zero start), xp_t from
  ;; p at header offset 8 + 8 ax_t
  (loop $lx
    (call $l1_X (call $l1_ma (global.get $LM_XP) (local.get $t)) (local.get $t)
      (f64.load offset=8
        (i32.add (global.get $HEADL1) (i32.shl (call $l1_ax (local.get $t)) (i32.const 3)))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br_if $lx (i32.lt_u (local.get $t) (i32.const 5))))
  ;; 2. Pp_0 = 1, Pp_{t+1} = Pp_t xp_t for t = 0..3 (bottom-tested, four passes): Pp_1..Pp_4; Pp_5 is
  ;; not needed by any step
  (call $l1_mcopy (global.get $LM_PP) (global.get $LM_ID))
  (local.set $t (i32.const 0))
  (loop $lp
    (call $l1_mmul
      (call $l1_ma (global.get $LM_PP) (i32.add (local.get $t) (i32.const 1)))
      (call $l1_ma (global.get $LM_PP) (local.get $t))
      (call $l1_ma (global.get $LM_XP) (local.get $t)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br_if $lp (i32.lt_u (local.get $t) (i32.const 4))))
  ;; 2. Sp_5 = 1, Sp_t = xp_t Sp_{t+1} for t = 4 down to 0 (bottom-tested on t >= 0 after the
  ;; decrement, five passes); Sp_0 = Up, the whole frame at p
  (call $l1_mcopy (call $l1_ma (global.get $LM_SP) (i32.const 5)) (global.get $LM_ID))
  (local.set $t (i32.const 4))
  (loop $ls
    (call $l1_mmul
      (call $l1_ma (global.get $LM_SP) (local.get $t))
      (call $l1_ma (global.get $LM_XP) (local.get $t))
      (call $l1_ma (global.get $LM_SP) (i32.add (local.get $t) (i32.const 1))))
    (br_if $ls (i32.ge_s (local.tee $t (i32.sub (local.get $t) (i32.const 1))) (i32.const 0))))
  ;; 5. phi_in = (0, -1) Up: the incoming vertex of the whole frame at p, -i times the frame
  (call $l1_mcs (global.get $LM_PHIIN) (f64.const 0.0) (f64.const -1.0) (global.get $LM_SP)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 step 5: a vertex. d = 0 - term_t - ..., over t with ax_t = a in rising t, where
;; term_t = (pre_t X'(t, c)) suf_{t+1}.

;; Closed forms of X(t, c) and X'(t, c) for the axis (t = 2 is axis 2 with weight 1, every other t has weight 0.5; the
;; sub-steps of one axis share bits). Each entry is the literal operation chain of SPEC_L1 section 2 with the
;; known entries of sigma folded in, signed zeros included (u = 0 + s, v = 0 - u; checked against the chain over
;; signed zeros and random values). X(t, c): axis 0 [[(co,0),(0,v)],[(0,v),(co,0)]]; axis 1 [[(co,0),(v,0)],[(u,0),(co,0)]];
;; axis 2 [[(co,v),0],[0,(co - rr, 0 - w)]], rr = -0 - s 0, w = 0 + (-s).

;; $l1_bx(d, ax, c): THE TRAVEL of a sub-step on axis ax at momentum c, X in closed form: the same bits
;; as $l1_X for any t on that axis (SPEC_L1 section 1's structural-zero rule; referee `xmat`).
;;   d: address of the 64-byte result.  ax: the axis, 0 to 2.  c: the momentum along ax, radians.
;; Result: none. Reads: nothing in memory. Writes: d.
;; Must not break: every stored bit equals the general chain's, signed zeros included: u = +0 + s (so
;; s = -0 gives +0), v = +0 - u; the off-diagonal and imaginary zeros are stored as i64 zero, that is
;; +0.0. Held by LG1 bit for bit.
(func $l1_bx (param $d i32) (param $ax i32) (param $c f64)
  (local $s f64) (local $co f64) (local $u f64) (local $v f64) (local $rr f64) (local $w f64)
  (call $l1_sincos (f64.mul (call $l1_al (local.get $ax)) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $u (f64.add (f64.const 0.0) (local.get $s)))
  (local.set $v (f64.sub (f64.const 0.0) (local.get $u)))
  ;; the imaginary parts of m00, m01 and m10 start at +0.0; axis 0 and axis 2 overwrite some below
  (i64.store offset=8 (local.get $d) (i64.const 0))
  (i64.store offset=24 (local.get $d) (i64.const 0))
  (i64.store offset=40 (local.get $d) (i64.const 0))
  ;; axis 0, sigma_0: [[(co, +0), (+0, v)], [(+0, v), (co, +0)]]
  (if (i32.eqz (local.get $ax))
    (then
      (f64.store (local.get $d) (local.get $co))
      (i64.store offset=16 (local.get $d) (i64.const 0))
      (f64.store offset=24 (local.get $d) (local.get $v))
      (i64.store offset=32 (local.get $d) (i64.const 0))
      (f64.store offset=40 (local.get $d) (local.get $v))
      (f64.store offset=48 (local.get $d) (local.get $co))
      (i64.store offset=56 (local.get $d) (i64.const 0))
      (return)))
  ;; axis 1, sigma_1: [[(co, +0), (v, +0)], [(u, +0), (co, +0)]]
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      (f64.store (local.get $d) (local.get $co))
      (f64.store offset=16 (local.get $d) (local.get $v))
      (f64.store offset=32 (local.get $d) (local.get $u))
      (f64.store offset=48 (local.get $d) (local.get $co))
      (i64.store offset=56 (local.get $d) (i64.const 0))
      (return)))
  ;; axis 2, sigma_2: [[(co, v), +0], [+0, (co - rr, +0 - w)]]; sigma_2's -1 entry gives the chain
  ;; rr = -0 - s +0 and w = +0 + (-s), kept as the general product forms them
  (local.set $rr (f64.sub (f64.const -0.0) (f64.mul (local.get $s) (f64.const 0.0))))
  (local.set $w (f64.add (f64.const 0.0) (f64.neg (local.get $s))))
  (f64.store (local.get $d) (local.get $co))
  (f64.store offset=8 (local.get $d) (local.get $v))
  (i64.store offset=16 (local.get $d) (i64.const 0))
  (i64.store offset=24 (local.get $d) (i64.const 0))
  (i64.store offset=32 (local.get $d) (i64.const 0))
  (i64.store offset=40 (local.get $d) (i64.const 0))
  (f64.store offset=48 (local.get $d) (f64.sub (local.get $co) (local.get $rr)))
  (f64.store offset=56 (local.get $d) (f64.sub (f64.const 0.0) (local.get $w))))

;; $l1_bxp(d, ax, c): X'(t, c) = (0, -al) (sigma_ax X): Y = sigma_ax X in closed form, then the four
;; complex products. The change of a sub-step's turn with the momentum: where the photon is taken in or
;; given off on that sub-step (SPEC_L1 section 2 steps 5 and 7; referee `xprime`).
;;   d: address of the 64-byte result.  ax: the axis, 0 to 2.  c: the momentum along ax, radians.
;; Result: none. Reads: nothing in memory. Writes: d.
;; Must not break: Y's entries are the literal chain of the product sigma_ax X with sigma's known
;; entries folded in, every signed zero kept (sg x = +0 x, nco = +0 + (-co), cn = co + +0); the final
;; product (0, nal) Y forms its +0 yr and nal yi products as written. Held by LG1 bit for bit.
(func $l1_bxp (param $d i32) (param $ax i32) (param $c f64)
  (local $s f64) (local $co f64) (local $u f64) (local $v f64) (local $rr f64) (local $w f64) (local $a f64) (local $b f64)
  (local $nal f64) (local $cn f64)
  (local $y0r f64) (local $y0i f64) (local $y1r f64) (local $y1i f64)
  (local $y2r f64) (local $y2i f64) (local $y3r f64) (local $y3i f64)
  (call $l1_sincos (f64.mul (call $l1_al (local.get $ax)) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $nal (f64.neg (call $l1_al (local.get $ax))))
  (local.set $u (f64.add (f64.const 0.0) (local.get $s)))
  (local.set $v (f64.sub (f64.const 0.0) (local.get $u)))
  (local.set $cn (f64.add (local.get $co) (f64.const 0.0)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; Y = [[(0,v),(cn,0)],[(cn,0),(0,v)]]
      (local.set $y0r (f64.const 0.0)) (local.set $y0i (local.get $v))
      (local.set $y1r (local.get $cn)) (local.set $y1i (f64.const 0.0))
      (local.set $y2r (local.get $cn)) (local.set $y2i (f64.const 0.0))
      (local.set $y3r (f64.const 0.0)) (local.set $y3i (local.get $v)))
    (else
      (if (i32.eq (local.get $ax) (i32.const 1))
        (then
          ;; Y = [[(0,v),(0,nco)],[(sg co + sg u, cn),(sg v + sg co, v)]], sg x = 0 x, nco = 0 + (-co)
          (local.set $y0r (f64.const 0.0)) (local.set $y0i (local.get $v))
          (local.set $y1r (f64.const 0.0)) (local.set $y1i (f64.add (f64.const 0.0) (f64.neg (local.get $co))))
          (local.set $y2r (f64.add (f64.mul (f64.const 0.0) (local.get $co)) (f64.mul (f64.const 0.0) (local.get $u))))
          (local.set $y2i (local.get $cn))
          (local.set $y3r (f64.add (f64.mul (f64.const 0.0) (local.get $v)) (f64.mul (f64.const 0.0) (local.get $co))))
          (local.set $y3i (local.get $v)))
        (else
          ;; axis 2: X = [[(co, v), +0], [+0, (a, b)]] with a = co - rr, b = +0 - w as in $l1_bx; Y = sigma_2 X,
          ;; each entry the referee's two complex products and their sum, the zero terms kept
          (local.set $rr (f64.sub (f64.const -0.0) (f64.mul (local.get $s) (f64.const 0.0))))
          (local.set $w (f64.add (f64.const 0.0) (f64.neg (local.get $s))))
          (local.set $a (f64.sub (local.get $co) (local.get $rr)))
          (local.set $b (f64.sub (f64.const 0.0) (local.get $w)))
          (local.set $y0r (f64.add (f64.sub (local.get $co) (f64.mul (f64.const 0.0) (local.get $v))) (f64.const 0.0)))
          (local.set $y0i (f64.add (f64.add (local.get $v) (f64.mul (f64.const 0.0) (local.get $co))) (f64.const 0.0)))
          (local.set $y1r (f64.const 0.0)) (local.set $y1i (f64.const 0.0))
          (local.set $y2r
            (f64.add (f64.sub (f64.mul (f64.const 0.0) (local.get $co)) (f64.mul (f64.const 0.0) (local.get $v)))
              (f64.const -0.0)))
          (local.set $y2i
            (f64.add (f64.add (f64.mul (f64.const 0.0) (local.get $v)) (f64.mul (f64.const 0.0) (local.get $co)))
              (f64.const 0.0)))
          (local.set $y3r
            (f64.add (f64.sub (f64.neg (local.get $a)) (f64.mul (f64.const 0.0) (local.get $b))) (f64.const 0.0)))
          (local.set $y3i
            (f64.add (f64.add (f64.neg (local.get $b)) (f64.mul (f64.const 0.0) (local.get $a))) (f64.const 0.0)))))))
  ;; X' entry = (0, nal) Y: (0 yr - nal yi, 0 yi + nal yr)
  (f64.store (local.get $d)
    (f64.sub (f64.mul (f64.const 0.0) (local.get $y0r)) (f64.mul (local.get $nal) (local.get $y0i))))
  (f64.store offset=8 (local.get $d)
    (f64.add (f64.mul (f64.const 0.0) (local.get $y0i)) (f64.mul (local.get $nal) (local.get $y0r))))
  (f64.store offset=16 (local.get $d)
    (f64.sub (f64.mul (f64.const 0.0) (local.get $y1r)) (f64.mul (local.get $nal) (local.get $y1i))))
  (f64.store offset=24 (local.get $d)
    (f64.add (f64.mul (f64.const 0.0) (local.get $y1i)) (f64.mul (local.get $nal) (local.get $y1r))))
  (f64.store offset=32 (local.get $d)
    (f64.sub (f64.mul (f64.const 0.0) (local.get $y2r)) (f64.mul (local.get $nal) (local.get $y2i))))
  (f64.store offset=40 (local.get $d)
    (f64.add (f64.mul (f64.const 0.0) (local.get $y2i)) (f64.mul (local.get $nal) (local.get $y2r))))
  (f64.store offset=48 (local.get $d)
    (f64.sub (f64.mul (f64.const 0.0) (local.get $y3r)) (f64.mul (local.get $nal) (local.get $y3i))))
  (f64.store offset=56 (local.get $d)
    (f64.add (f64.mul (f64.const 0.0) (local.get $y3i)) (f64.mul (local.get $nal) (local.get $y3r)))))

;; $l1_vterm(d, pre, x, suf, first): SPEC_L1 section 2 step 5, one vertex term: d = d - (pre x) suf, or
;; d = 0 - (pre x) suf where first. The frame with sub-step t's turn replaced by its change: the steps
;; before t, then X', then the steps after (referee: the body of `f_sig`'s loop over t, `term_o`, `term_i`).
;;   d: address of the vertex so_a or si_a being summed.  pre: the prefix P_t.  x: X'(t, .).
;;   suf: the suffix S_{t+1}.  first: 1 for the first t on the axis (the sum starts from the zero matrix).
;; Result: none. Reads: pre, x, suf, $LM_ZERO. Writes: $LM_TD, $LM_TG (scratch), d.
;; Must not break: the product is (pre x) suf, left first; the sum starts from the zero matrix and
;; subtracts its terms in rising t (M2). d must not be $LM_TD or $LM_TG.
(func $l1_vterm (param $d i32) (param $pre i32) (param $x i32) (param $suf i32) (param $first i32)
  (call $l1_mmul (global.get $LM_TD) (local.get $pre) (local.get $x))
  (call $l1_mmul (global.get $LM_TG) (global.get $LM_TD) (local.get $suf))
  (if (local.get $first)
    (then (call $l1_msub (local.get $d) (global.get $LM_ZERO) (global.get $LM_TG)))
    (else (call $l1_msub (local.get $d) (local.get $d) (global.get $LM_TG)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 step 6: loop(z) into d, from M = cu Pu + cl Pl and the photon scalars in $LS_SC

;; $l1_loop(z, d): the one loop at fugacity z: the photon is given off at one vertex, the electron and
;; the photon travel together (M), and the photon is taken back at the other vertex;
;; loop(z) = (0 - (phi_out M) phi_in) + sum over the three axes of (so_a M) si_a
;; (SPEC_L1 section 2 step 6; referee the closure `lp` in `f_sig`).
;;   z: the fugacity, 0 < z <= 1, the regulator: the gates take z = exp(-mu) (mode 1) and exp(-0.6 mu)
;;      (mode 0) at the regulator mu (SPEC_L1 section 9, LG3); z = 1 is the unregulated loop.
;;   d: address of the 64-byte loop.
;; Result: none. Reads: $LS_SC (pref, ew, lu, ll), $LM_PU, $LM_PL, $LM_PHIOUT, $LM_PHIIN, $LM_SO, $LM_SI,
;; $LM_ZERO. Writes: $LM_CUPU, $LM_CLPL, $LM_MM, $LM_TA, $LM_TB (scratch), d.
;; Must not break: the reciprocal 1 / (c, d) is (c / n, (-d) / n) with n = c c + d d; each triple
;; product is (A M) B; the axis sum runs a = 0, 1, 2 from the zero-minus term. d must not be TA or TB.
(func $l1_loop (param $z f64) (param $d i32)
  (local $pref f64) (local $ewr f64) (local $ewi f64) (local $cr f64) (local $ci f64) (local $n f64)
  (local $ur f64) (local $ui f64) (local $lr f64) (local $li f64) (local $a i32)
  (local.set $pref (f64.load (global.get $LS_SC)))
  (local.set $ewr (f64.load offset=8 (global.get $LS_SC)))
  (local.set $ewi (f64.load offset=16 (global.get $LS_SC)))
  ;; an = z ew; cu = pref (1 / (an - lu))
  (local.set $cr (f64.sub (f64.mul (local.get $z) (local.get $ewr)) (f64.load offset=24 (global.get $LS_SC))))
  (local.set $ci (f64.sub (f64.mul (local.get $z) (local.get $ewi)) (f64.load offset=32 (global.get $LS_SC))))
  (local.set $n (f64.add (f64.mul (local.get $cr) (local.get $cr)) (f64.mul (local.get $ci) (local.get $ci))))
  (local.set $ur (f64.mul (local.get $pref) (f64.div (local.get $cr) (local.get $n))))
  (local.set $ui (f64.mul (local.get $pref) (f64.div (f64.neg (local.get $ci)) (local.get $n))))
  ;; bn = z conj(ew) = (z ew.re, z (-ew.im)); cl = -(pref (1 / (ll - bn)))
  (local.set $cr (f64.sub (f64.load offset=40 (global.get $LS_SC)) (f64.mul (local.get $z) (local.get $ewr))))
  (local.set $ci (f64.sub (f64.load offset=48 (global.get $LS_SC)) (f64.mul (local.get $z) (f64.neg (local.get $ewi)))))
  (local.set $n (f64.add (f64.mul (local.get $cr) (local.get $cr)) (f64.mul (local.get $ci) (local.get $ci))))
  (local.set $lr (f64.neg (f64.mul (local.get $pref) (f64.div (local.get $cr) (local.get $n)))))
  (local.set $li (f64.neg (f64.mul (local.get $pref) (f64.div (f64.neg (local.get $ci)) (local.get $n)))))
  ;; M = cu Pu + cl Pl: the upper band carried with cu, the lower with cl
  (call $l1_mcs (global.get $LM_CUPU) (local.get $ur) (local.get $ui) (global.get $LM_PU))
  (call $l1_mcs (global.get $LM_CLPL) (local.get $lr) (local.get $li) (global.get $LM_PL))
  (call $l1_madd (global.get $LM_MM) (global.get $LM_CUPU) (global.get $LM_CLPL))
  ;; loop = (0 - (phi_out M) phi_in) + (so_0 M) si_0 + (so_1 M) si_1 + (so_2 M) si_2
  (call $l1_mmul (global.get $LM_TA) (global.get $LM_PHIOUT) (global.get $LM_MM))
  (call $l1_mmul (global.get $LM_TB) (global.get $LM_TA) (global.get $LM_PHIIN))
  (call $l1_msub (local.get $d) (global.get $LM_ZERO) (global.get $LM_TB))
  ;; one pass per axis a = 0, 1, 2 (bottom-tested, a from its zero start): d <- d + (so_a M) si_a
  (loop $l
    (call $l1_mmul (global.get $LM_TA) (call $l1_ma (global.get $LM_SO) (local.get $a)) (global.get $LM_MM))
    (call $l1_mmul (global.get $LM_TB) (global.get $LM_TA) (call $l1_ma (global.get $LM_SI) (local.get $a)))
    (call $l1_madd (local.get $d) (local.get $d) (global.get $LM_TB))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $a) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2: one point f(l) (the eight values) into dst, no wrap and no images

;; $l1_eval(l0, l1, l2, dst): the integrand at one photon momentum l, the eight values of SPEC_L1
;; section 2 into dst. In mode 0 (SIG) it is the electron's one-loop self-energy on one frame, loop plus
;; contact, as its four half traces; in mode 1 (DIF) the loop's change between z and 1; modes 2 and 3 are
;; the integrator's test functions (referee `f_one`: `f_sig` and `f_test`).
;;   l0, l1, l2: the photon momentum, radians, already wrapped (and shifted by an image) by $l1_pt.
;;   dst: address of 8 f64.
;; Result: none. Reads: the header (z @0, p @8..24, mode @36), $LM_XP, $LM_PP, $LM_SP, $LM_PHIIN, the
;; constant matrices. Writes: $LS_L, $LS_K, $LS_SC, the per-point $LM_* slots, dst.
;; Must not break: the SPEC's steps 1 to 7 in order, each product's order as the referee's; the photon
;; step 4 as amended (ew from omq); in mode 1 step 7 is not evaluated.
(func $l1_eval (param $l0 f64) (param $l1 f64) (param $l2 f64) (param $dst i32)
  (local $mode i32) (local $a i32) (local $t i32) (local $ax i32)
  (local $d f64) (local $m f64) (local $g0 f64) (local $g1 f64) (local $g2 f64) (local $h f64)
  (local $s f64) (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $vn f64)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $r f64)
  (local $s0 f64) (local $s1 f64) (local $s2 f64) (local $q f64) (local $pref f64) (local $c f64) (local $omq f64)
  (local $re f64) (local $im f64) (local $re2 f64) (local $im2 f64) (local $pa f64) (local $la f64)
  (local.set $mode (i32.load offset=36 (global.get $HEADL1)))
  ;; ---- modes 2 and 3: the integrator's own test functions, with a peak of width m = p_0 at each point of
  ;; {0, pi}^3 and exact zone integrals (gate LG7); g_a = sin(l_a), the cosines dropped
  (if (i32.ge_u (local.get $mode) (i32.const 2))
    (then
      (local.set $m (f64.load offset=8 (global.get $HEADL1)))
      (call $l1_sincos (local.get $l0)) (drop) (local.set $g0)
      (call $l1_sincos (local.get $l1)) (drop) (local.set $g1)
      (call $l1_sincos (local.get $l2)) (drop) (local.set $g2)
      ;; d = g_0 g_0 + g_1 g_1 + g_2 g_2 + m m
      (local.set $d
        (f64.add
          (f64.add
            (f64.add (f64.mul (local.get $g0) (local.get $g0)) (f64.mul (local.get $g1) (local.get $g1)))
            (f64.mul (local.get $g2) (local.get $g2)))
          (f64.mul (local.get $m) (local.get $m))))
      (if (i32.eq (local.get $mode) (i32.const 2))
        (then (f64.store (local.get $dst) (f64.div (f64.const 1.0) (local.get $d))))
        (else (f64.store (local.get $dst)
                (f64.div (f64.const 1.0) (f64.mul (local.get $d) (f64.sqrt (local.get $d)))))))
      ;; the other seven values are +0.0
      (i64.store offset=8 (local.get $dst) (i64.const 0))
      (i64.store offset=16 (local.get $dst) (i64.const 0))
      (i64.store offset=24 (local.get $dst) (i64.const 0))
      (i64.store offset=32 (local.get $dst) (i64.const 0))
      (i64.store offset=40 (local.get $dst) (i64.const 0))
      (i64.store offset=48 (local.get $dst) (i64.const 0))
      (i64.store offset=56 (local.get $dst) (i64.const 0))
      (return)))
  ;; ---- steps 1, 2: k = p - l; xk (one per axis: sub-steps 0 and 4 share axis 0, 1 and 3 axis 1); Pk; Sk
  ;; THE TRAVEL at k, the electron's momentum after it gives off the photon. xk_t for t = 0..4 is slot
  ;; 0, 1, 2, 1, 0 of $LM_XK (two sub-steps on one axis with one weight are one matrix). Then
  ;; Pk_{t+1} = Pk_t xk_t for t = 0..3 (Pk_0 = 1 from $l1_consts) and Sk_t = xk_t Sk_{t+1} for t = 4
  ;; down to 0 (Sk_5 = 1), written out in that order.
  (f64.store (global.get $LS_L) (local.get $l0))
  (f64.store offset=8 (global.get $LS_L) (local.get $l1))
  (f64.store offset=16 (global.get $LS_L) (local.get $l2))
  (f64.store (global.get $LS_K) (f64.sub (f64.load offset=8 (global.get $HEADL1)) (local.get $l0)))
  (f64.store offset=8 (global.get $LS_K) (f64.sub (f64.load offset=16 (global.get $HEADL1)) (local.get $l1)))
  (f64.store offset=16 (global.get $LS_K) (f64.sub (f64.load offset=24 (global.get $HEADL1)) (local.get $l2)))
  (call $l1_bx (global.get $LM_XK) (i32.const 0) (f64.load (global.get $LS_K)))
  (call $l1_bx (i32.add (global.get $LM_XK) (i32.const 64)) (i32.const 1) (f64.load offset=8 (global.get $LS_K)))
  (call $l1_bx (i32.add (global.get $LM_XK) (i32.const 128)) (i32.const 2) (f64.load offset=16 (global.get $LS_K)))
  (call $l1_mmul (i32.add (global.get $LM_PK) (i32.const 64)) (global.get $LM_PK) (global.get $LM_XK))
  (call $l1_mmul (i32.add (global.get $LM_PK) (i32.const 128)) (i32.add (global.get $LM_PK) (i32.const 64)) (i32.add (global.get $LM_XK) (i32.const 64)))
  (call $l1_mmul (i32.add (global.get $LM_PK) (i32.const 192)) (i32.add (global.get $LM_PK) (i32.const 128)) (i32.add (global.get $LM_XK) (i32.const 128)))
  (call $l1_mmul (i32.add (global.get $LM_PK) (i32.const 256)) (i32.add (global.get $LM_PK) (i32.const 192)) (i32.add (global.get $LM_XK) (i32.const 64)))
  (call $l1_mmul (i32.add (global.get $LM_SK) (i32.const 256)) (global.get $LM_XK) (i32.add (global.get $LM_SK) (i32.const 320)))
  (call $l1_mmul (i32.add (global.get $LM_SK) (i32.const 192)) (i32.add (global.get $LM_XK) (i32.const 64)) (i32.add (global.get $LM_SK) (i32.const 256)))
  (call $l1_mmul (i32.add (global.get $LM_SK) (i32.const 128)) (i32.add (global.get $LM_XK) (i32.const 128)) (i32.add (global.get $LM_SK) (i32.const 192)))
  (call $l1_mmul (i32.add (global.get $LM_SK) (i32.const 64)) (i32.add (global.get $LM_XK) (i32.const 64)) (i32.add (global.get $LM_SK) (i32.const 128)))
  (call $l1_mmul (global.get $LM_SK) (global.get $LM_XK) (i32.add (global.get $LM_SK) (i32.const 64)))
  ;; ---- step 3: the band of Uk = Sk_0
  ;; Uk is the whole frame at k, a turn: Uk = s 1 - i (v_0 sigma_0 + v_1 sigma_1 + v_2 sigma_2), with
  ;; s the cosine of the frame's angle omega and v its sine times the turn's axis n. s, v_0, v_1, v_2
  ;; are read off the entries (Uk_00.re @0, .im @8; Uk_01 @16, @24; Uk_10 @32, @40; Uk_11 @48, @56).
  (local.set $s
    (f64.mul (f64.const 0.5)
      (f64.add (f64.load (global.get $LM_SK)) (f64.load offset=48 (global.get $LM_SK)))))
  (local.set $v0
    (f64.mul (f64.const -0.5)
      (f64.add (f64.load offset=24 (global.get $LM_SK)) (f64.load offset=40 (global.get $LM_SK)))))
  (local.set $v1
    (f64.mul (f64.const 0.5)
      (f64.sub (f64.load offset=32 (global.get $LM_SK)) (f64.load offset=16 (global.get $LM_SK)))))
  (local.set $v2
    (f64.mul (f64.const 0.5)
      (f64.sub (f64.load offset=56 (global.get $LM_SK)) (f64.load offset=8 (global.get $LM_SK)))))
  (local.set $vn
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $v0) (local.get $v0)) (f64.mul (local.get $v1) (local.get $v1)))
        (f64.mul (local.get $v2) (local.get $v2)))))
  ;; n = v / vn where vn > 1e-14 (a NaN takes the else branch), else n = (0, 0, 1)
  (if (f64.gt (local.get $vn) (f64.const 1e-14))
    (then
      (local.set $n0 (f64.div (local.get $v0) (local.get $vn)))
      (local.set $n1 (f64.div (local.get $v1) (local.get $vn)))
      (local.set $n2 (f64.div (local.get $v2) (local.get $vn))))
    (else
      (local.set $n0 (f64.const 0.0))
      (local.set $n1 (f64.const 0.0))
      (local.set $n2 (f64.const 1.0))))
  ;; ns = n_0 sigma_0 + n_1 sigma_1 + n_2 sigma_2
  (call $l1_mrs (global.get $LM_TA) (local.get $n0) (global.get $LM_SIG))
  (call $l1_mrs (global.get $LM_TB) (local.get $n1) (call $l1_ma (global.get $LM_SIG) (i32.const 1)))
  (call $l1_madd (global.get $LM_TA) (global.get $LM_TA) (global.get $LM_TB))
  (call $l1_mrs (global.get $LM_TB) (local.get $n2) (call $l1_ma (global.get $LM_SIG) (i32.const 2)))
  (call $l1_madd (global.get $LM_NS) (global.get $LM_TA) (global.get $LM_TB))
  ;; Pu = 0.5 (1 + ns); Pl = 0.5 (1 - ns): the projectors on the frame's two bands, where Uk turns by
  ;; e^{-i omega} and by e^{+i omega}
  (call $l1_madd (global.get $LM_PU) (global.get $LM_ID) (global.get $LM_NS))
  (call $l1_mrs (global.get $LM_PU) (f64.const 0.5) (global.get $LM_PU))
  (call $l1_msub (global.get $LM_PL) (global.get $LM_ID) (global.get $LM_NS))
  (call $l1_mrs (global.get $LM_PL) (f64.const 0.5) (global.get $LM_PL))
  ;; r = sqrt(s s + vn vn); lu = (s / r, -(vn / r)); ll = (s / r, vn / r): the two band phases
  ;; e^{-i omega} and e^{+i omega}, normed by r, into $LS_SC +24 .. +48
  (local.set $r
    (f64.sqrt (f64.add (f64.mul (local.get $s) (local.get $s)) (f64.mul (local.get $vn) (local.get $vn)))))
  (f64.store offset=24 (global.get $LS_SC) (f64.div (local.get $s) (local.get $r)))
  (f64.store offset=32 (global.get $LS_SC) (f64.neg (f64.div (local.get $vn) (local.get $r))))
  (f64.store offset=40 (global.get $LS_SC) (f64.div (local.get $s) (local.get $r)))
  (f64.store offset=48 (global.get $LS_SC) (f64.div (local.get $vn) (local.get $r)))
  ;; ---- step 4: the photon (SPEC_L1_AMEND1); h_a = sin(l_a / 2), c_a = cos(l_a / 2) from the one l1_sincos, s_a = h_a h_a;
  ;; omq = ((1 * (c_0 c_0)) * (c_1 c_1)) * (c_2 c_2); the leading multiply by 1.0 is exact, so axis 0 is a plain set.
  ;; The photon on the walk: q is 1 minus the product of the three cos^2(l_a / 2), so omq = 1 - q is that
  ;; product, formed without the cancellation of 1 - q near (pi, pi, pi) (SPEC_L1_AMEND1 section 0).
  ;; Each l1_sincos leaves the sine below the cosine: the cosine is set first, then the sine.
  (call $l1_sincos (f64.mul (f64.const 0.5) (local.get $l0))) (local.set $c) (local.set $h)
  (local.set $s0 (f64.mul (local.get $h) (local.get $h)))
  (local.set $omq (f64.mul (local.get $c) (local.get $c)))
  (call $l1_sincos (f64.mul (f64.const 0.5) (local.get $l1))) (local.set $c) (local.set $h)
  (local.set $s1 (f64.mul (local.get $h) (local.get $h)))
  (local.set $omq (f64.mul (local.get $omq) (f64.mul (local.get $c) (local.get $c))))
  (call $l1_sincos (f64.mul (f64.const 0.5) (local.get $l2))) (local.set $c) (local.set $h)
  (local.set $s2 (f64.mul (local.get $h) (local.get $h)))
  (local.set $omq (f64.mul (local.get $omq) (f64.mul (local.get $c) (local.get $c))))
  ;; q = s0 + s1 + s2 - (s0 s1 + s0 s2 + s1 s2) + s0 s1 s2; q <- min(q, 1)
  ;; grouping: ((((s0 + s1) + s2) - (((s0 s1) + (s0 s2)) + (s1 s2))) + ((s0 s1) s2)); the min is f64.min,
  ;; which carries a NaN (the referee's fmin alike)
  (local.set $q
    (f64.add
      (f64.sub
        (f64.add (f64.add (local.get $s0) (local.get $s1)) (local.get $s2))
        (f64.add
          (f64.add (f64.mul (local.get $s0) (local.get $s1)) (f64.mul (local.get $s0) (local.get $s2)))
          (f64.mul (local.get $s1) (local.get $s2))))
      (f64.mul (f64.mul (local.get $s0) (local.get $s1)) (local.get $s2))))
  (local.set $q (f64.min (local.get $q) (f64.const 1.0)))
  ;; ew = (2 omq - 1, 2 sqrt(q omq)); pref = 0.25 / sqrt(q)
  ;; ew is the photon's e^{i w} on one frame; ew.re into $LS_SC +8, ew.im into +16, pref into +0
  (f64.store offset=8 (global.get $LS_SC) (f64.sub (f64.mul (f64.const 2.0) (local.get $omq)) (f64.const 1.0)))
  (f64.store offset=16 (global.get $LS_SC)
    (f64.mul (f64.const 2.0) (f64.sqrt (f64.mul (local.get $q) (local.get $omq)))))
  (local.set $pref (f64.div (f64.const 0.25) (f64.sqrt (local.get $q))))
  (f64.store (global.get $LS_SC) (local.get $pref))
  ;; ---- step 5: phi_out = (0, -1) Uk; the vertices so_a and si_a (X' once per axis)
  ;; One pass per axis a = 0, 1, 2 (bottom-tested, a set to 0): XO_a = X'(a, k_a + 0.5 l_a) and
  ;; XI_a = X'(a, p_a - 0.5 l_a), the turn's change at the momentum halfway between k and p on axis a
  ;; (the two arguments are the same number in exact arithmetic, each rounded its own way, as the SPEC writes).
  ;; Then so_a = 0 - Pp_t XO_a Sk_{t+1} - .. and si_a = 0 - Pk_t XI_a Sp_{t+1} - .. over t on axis a in
  ;; rising t: axis 0 is t = 0 then 4, axis 1 is t = 1 then 3, axis 2 is t = 2 (slot offsets 64 t).
  (call $l1_mcs (global.get $LM_PHIOUT) (f64.const 0.0) (f64.const -1.0) (global.get $LM_SK))
  (local.set $a (i32.const 0))
  (loop $la
    (local.set $la (f64.load (i32.add (global.get $LS_L) (i32.shl (local.get $a) (i32.const 3)))))
    (call $l1_bxp (call $l1_ma (global.get $LM_XO) (local.get $a)) (local.get $a)
      (f64.add (f64.load (i32.add (global.get $LS_K) (i32.shl (local.get $a) (i32.const 3))))
        (f64.mul (f64.const 0.5) (local.get $la))))
    (call $l1_bxp (call $l1_ma (global.get $LM_XI) (local.get $a)) (local.get $a)
      (f64.sub (f64.load offset=8 (i32.add (global.get $HEADL1) (i32.shl (local.get $a) (i32.const 3))))
        (f64.mul (f64.const 0.5) (local.get $la))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $la (i32.lt_u (local.get $a) (i32.const 3))))
  (call $l1_vterm (global.get $LM_SO) (global.get $LM_PP) (global.get $LM_XO) (i32.add (global.get $LM_SK) (i32.const 64)) (i32.const 1))
  (call $l1_vterm (global.get $LM_SO) (i32.add (global.get $LM_PP) (i32.const 256)) (global.get $LM_XO) (i32.add (global.get $LM_SK) (i32.const 320)) (i32.const 0))
  (call $l1_vterm (i32.add (global.get $LM_SO) (i32.const 64)) (i32.add (global.get $LM_PP) (i32.const 64)) (i32.add (global.get $LM_XO) (i32.const 64)) (i32.add (global.get $LM_SK) (i32.const 128)) (i32.const 1))
  (call $l1_vterm (i32.add (global.get $LM_SO) (i32.const 64)) (i32.add (global.get $LM_PP) (i32.const 192)) (i32.add (global.get $LM_XO) (i32.const 64)) (i32.add (global.get $LM_SK) (i32.const 256)) (i32.const 0))
  (call $l1_vterm (i32.add (global.get $LM_SO) (i32.const 128)) (i32.add (global.get $LM_PP) (i32.const 128)) (i32.add (global.get $LM_XO) (i32.const 128)) (i32.add (global.get $LM_SK) (i32.const 192)) (i32.const 1))
  (call $l1_vterm (global.get $LM_SI) (global.get $LM_PK) (global.get $LM_XI) (i32.add (global.get $LM_SP) (i32.const 64)) (i32.const 1))
  (call $l1_vterm (global.get $LM_SI) (i32.add (global.get $LM_PK) (i32.const 256)) (global.get $LM_XI) (i32.add (global.get $LM_SP) (i32.const 320)) (i32.const 0))
  (call $l1_vterm (i32.add (global.get $LM_SI) (i32.const 64)) (i32.add (global.get $LM_PK) (i32.const 64)) (i32.add (global.get $LM_XI) (i32.const 64)) (i32.add (global.get $LM_SP) (i32.const 128)) (i32.const 1))
  (call $l1_vterm (i32.add (global.get $LM_SI) (i32.const 64)) (i32.add (global.get $LM_PK) (i32.const 192)) (i32.add (global.get $LM_XI) (i32.const 64)) (i32.add (global.get $LM_SP) (i32.const 256)) (i32.const 0))
  (call $l1_vterm (i32.add (global.get $LM_SI) (i32.const 128)) (i32.add (global.get $LM_PK) (i32.const 128)) (i32.add (global.get $LM_XI) (i32.const 128)) (i32.add (global.get $LM_SP) (i32.const 192)) (i32.const 1))
  ;; ---- steps 6, 7 and the outputs: loop(z) at the header's z into $LM_LZ
  (call $l1_loop (f64.load (global.get $HEADL1)) (global.get $LM_LZ))
  (if (i32.eq (local.get $mode) (i32.const 1))
    (then
      ;; mode 1 (DIF): D = loop(z) - loop(1); (0.5 (D00 + D11)) as (re, im); six zeros; no contact
      ;; (LG3 sums D over the zone and reads A = -D / (z - 1), the loop's change with the energy)
      (call $l1_loop (f64.const 1.0) (global.get $LM_L1))
      (call $l1_msub (global.get $LM_TA) (global.get $LM_LZ) (global.get $LM_L1))
      (f64.store (local.get $dst)
        (f64.mul (f64.const 0.5) (f64.add (f64.load (global.get $LM_TA)) (f64.load offset=48 (global.get $LM_TA)))))
      (f64.store offset=8 (local.get $dst)
        (f64.mul (f64.const 0.5) (f64.add (f64.load offset=8 (global.get $LM_TA)) (f64.load offset=56 (global.get $LM_TA)))))
      (i64.store offset=16 (local.get $dst) (i64.const 0))
      (i64.store offset=24 (local.get $dst) (i64.const 0))
      (i64.store offset=32 (local.get $dst) (i64.const 0))
      (i64.store offset=40 (local.get $dst) (i64.const 0))
      (i64.store offset=48 (local.get $dst) (i64.const 0))
      (i64.store offset=56 (local.get $dst) (i64.const 0))
      (return)))
  ;; mode 0 (SIG): the contact. xc_t = X'(t, p_ax + 0.5 l_ax) (axes 0, 1 only; xc_4 = xc_0, xc_3 = xc_1);
  ;; xq_t = X(t, p_ax + l_ax) (xq_1 = xq_3 on axis 1, xq_2 on axis 2)
  ;; The contact (SPEC_L1 section 2 step 7): both of the photon's touches fall in one frame, on the two
  ;; sub-steps of one axis, (0, 4) or (1, 3), with the sub-steps between taken at p + l; T adds the two
  ;; pairs to (-0.5) Up.
  (call $l1_bxp (global.get $LM_XC) (i32.const 0)
    (f64.add (f64.load offset=8 (global.get $HEADL1)) (f64.mul (f64.const 0.5) (local.get $l0))))
  (call $l1_bxp (i32.add (global.get $LM_XC) (i32.const 64)) (i32.const 1)
    (f64.add (f64.load offset=16 (global.get $HEADL1)) (f64.mul (f64.const 0.5) (local.get $l1))))
  (call $l1_bx (i32.add (global.get $LM_XQ) (i32.const 64)) (i32.const 1)
    (f64.add (f64.load offset=16 (global.get $HEADL1)) (local.get $l1)))
  (call $l1_bx (i32.add (global.get $LM_XQ) (i32.const 128)) (i32.const 2)
    (f64.add (f64.load offset=24 (global.get $HEADL1)) (local.get $l2)))
  ;; term1 = ((Pp_0 xc_0) ((xq_1 xq_2) xq_3)) (xc_4 Sp_5) -> TB
  (call $l1_mmul (global.get $LM_TA) (global.get $LM_PP) (global.get $LM_XC))
  (call $l1_mmul (global.get $LM_TB) (i32.add (global.get $LM_XQ) (i32.const 64)) (i32.add (global.get $LM_XQ) (i32.const 128)))
  (call $l1_mmul (global.get $LM_TC) (global.get $LM_TB) (i32.add (global.get $LM_XQ) (i32.const 64)))
  (call $l1_mmul (global.get $LM_TD) (global.get $LM_TA) (global.get $LM_TC))
  (call $l1_mmul (global.get $LM_TA) (global.get $LM_XC) (i32.add (global.get $LM_SP) (i32.const 320)))
  (call $l1_mmul (global.get $LM_TB) (global.get $LM_TD) (global.get $LM_TA))
  ;; term2 = ((Pp_1 xc_1) xq_2) (xc_3 Sp_4) -> TG
  (call $l1_mmul (global.get $LM_TC) (i32.add (global.get $LM_PP) (i32.const 64)) (i32.add (global.get $LM_XC) (i32.const 64)))
  (call $l1_mmul (global.get $LM_TD) (global.get $LM_TC) (i32.add (global.get $LM_XQ) (i32.const 128)))
  (call $l1_mmul (global.get $LM_TA) (i32.add (global.get $LM_XC) (i32.const 64)) (i32.add (global.get $LM_SP) (i32.const 256)))
  (call $l1_mmul (global.get $LM_TG) (global.get $LM_TD) (global.get $LM_TA))
  ;; T = (-0.5) Up + term1 + term2; contact = pref T; S = loop + contact
  (call $l1_mrs (global.get $LM_TT) (f64.const -0.5) (global.get $LM_SP))
  (call $l1_madd (global.get $LM_TT) (global.get $LM_TT) (global.get $LM_TB))
  (call $l1_madd (global.get $LM_TT) (global.get $LM_TT) (global.get $LM_TG))
  (call $l1_mrs (global.get $LM_CONT) (local.get $pref) (global.get $LM_TT))
  (call $l1_madd (global.get $LM_TA) (global.get $LM_LZ) (global.get $LM_CONT))
  ;; the outputs are the four half traces of S: c_0 = tr S / 2 and c_{j+1} = tr (sigma_j S) / 2 for
  ;; j = 0, 1, 2, each as (re, im) into dst +0 .. +56; LG3 reads B_0 from c_1, the part along axis 0
  ;; c_0 = 0.5 (S00 + S11)
  (f64.store (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.add (f64.load (global.get $LM_TA)) (f64.load offset=48 (global.get $LM_TA)))))
  (f64.store offset=8 (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.add (f64.load offset=8 (global.get $LM_TA)) (f64.load offset=56 (global.get $LM_TA)))))
  ;; c_1 = 0.5 (S10 + S01)
  (f64.store offset=16 (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.add (f64.load offset=32 (global.get $LM_TA)) (f64.load offset=16 (global.get $LM_TA)))))
  (f64.store offset=24 (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.add (f64.load offset=40 (global.get $LM_TA)) (f64.load offset=24 (global.get $LM_TA)))))
  ;; c_2 = 0.5 ((0, -1) S10 + (0, 1) S01)
  (call $l1_cmul (f64.const 0.0) (f64.const -1.0) (f64.load offset=32 (global.get $LM_TA)) (f64.load offset=40 (global.get $LM_TA)))
  (local.set $im) (local.set $re)
  (call $l1_cmul (f64.const 0.0) (f64.const 1.0) (f64.load offset=16 (global.get $LM_TA)) (f64.load offset=24 (global.get $LM_TA)))
  (local.set $im2) (local.set $re2)
  (f64.store offset=32 (local.get $dst) (f64.mul (f64.const 0.5) (f64.add (local.get $re) (local.get $re2))))
  (f64.store offset=40 (local.get $dst) (f64.mul (f64.const 0.5) (f64.add (local.get $im) (local.get $im2))))
  ;; c_3 = 0.5 (S00 - S11)
  (f64.store offset=48 (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.sub (f64.load (global.get $LM_TA)) (f64.load offset=48 (global.get $LM_TA)))))
  (f64.store offset=56 (local.get $dst)
    (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=8 (global.get $LM_TA)) (f64.load offset=56 (global.get $LM_TA))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2, Images: wrap(x) = x - TWO_PI floor((x + PI) INV_TWO_PI); one or four images.
;; Axes 0 and 1 step by half-cells (weight 0.5), so the integrand along them repeats only on 4 pi; axis 2
;; steps a whole cell and repeats on 2 pi. The periodic zone is the mean over the shifts {0, 2 pi}^2 x {0}:
;; the instrument's eight images are these four counted twice (SPEC_L1 section 0).

;; $l1_wrap(x) -> f64: x brought into [-pi, pi) by whole turns of TWO_PI (SPEC_L1 section 2, Images;
;; referee `loop1::wrap`).
;;   x: radians.
;; Result: x - TWO_PI floor((x + PI) INV_TWO_PI). Reads and writes no memory.
;; Must not break: the operation order written; INV_TWO_PI is a multiply, not a division by TWO_PI.
(func $l1_wrap (param $x f64) (result f64)
  (f64.sub (local.get $x)
    (f64.mul (global.get $L1_TWO_PI)
      (f64.floor (f64.mul (f64.add (local.get $x) (global.get $L1_PI)) (global.get $L1_INV_TWO_PI))))))

;; $l1_pt(l0, l1, l2, dst): the point with its images, SPEC_L1 section 2 into dst: each l_a wrapped;
;; one image (or modes 2 and 3) is $l1_eval at the wrapped l; four images are the mean of the four
;; shifted points (referee `Loop1::point`).
;;   l0, l1, l2: the photon momentum, radians, unwrapped.  dst: address of 8 f64.
;; Result: none. Reads: images @32, mode @36. Writes: $LS_IMG (four images), what $l1_eval writes, dst.
;; Must not break: the four images in the order 0, (2 pi, 0, 0), (0, 2 pi, 0), (2 pi, 2 pi, 0), each shift
;; added to the wrapped l with TWO_PI; value by value ((f0 + f1) + f2) + f3, then times 0.25.
;; images is 1 or 4 by l1_set, so the test images not 4 is the referee's images equal to 1.
(func $l1_pt (param $l0 f64) (param $l1 f64) (param $l2 f64) (param $dst i32)
  (local $i i32)
  (local.set $l0 (call $l1_wrap (local.get $l0)))
  (local.set $l1 (call $l1_wrap (local.get $l1)))
  (local.set $l2 (call $l1_wrap (local.get $l2)))
  (if (i32.or
        (i32.ne (i32.load offset=32 (global.get $HEADL1)) (i32.const 4))
        (i32.ge_u (i32.load offset=36 (global.get $HEADL1)) (i32.const 2)))
    (then
      (call $l1_eval (local.get $l0) (local.get $l1) (local.get $l2) (local.get $dst))
      (return)))
  ;; 0.25 (f(l) + f(l + (2 pi, 0, 0)) + f(l + (0, 2 pi, 0)) + f(l + (2 pi, 2 pi, 0)))
  (call $l1_eval (local.get $l0) (local.get $l1) (local.get $l2) (global.get $LS_IMG))
  (call $l1_eval (f64.add (local.get $l0) (global.get $L1_TWO_PI)) (local.get $l1) (local.get $l2)
    (i32.add (global.get $LS_IMG) (i32.const 64)))
  (call $l1_eval (local.get $l0) (f64.add (local.get $l1) (global.get $L1_TWO_PI)) (local.get $l2)
    (i32.add (global.get $LS_IMG) (i32.const 128)))
  (call $l1_eval (f64.add (local.get $l0) (global.get $L1_TWO_PI)) (f64.add (local.get $l1) (global.get $L1_TWO_PI))
    (local.get $l2) (i32.add (global.get $LS_IMG) (i32.const 192)))
  ;; one pass per value, byte offset i = 0, 8, .., 56 (bottom-tested, i from its zero start); the four
  ;; image slots are 64 bytes apart
  (loop $l
    (f64.store (i32.add (local.get $dst) (local.get $i))
      (f64.mul (f64.const 0.25)
        (f64.add
          (f64.add
            (f64.add
              (f64.load (i32.add (global.get $LS_IMG) (local.get $i)))
              (f64.load (i32.add (i32.add (global.get $LS_IMG) (i32.const 64)) (local.get $i))))
            (f64.load (i32.add (i32.add (global.get $LS_IMG) (i32.const 128)) (local.get $i))))
          (f64.load (i32.add (i32.add (global.get $LS_IMG) (i32.const 192)) (local.get $i))))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

;; l1_point(l0, l1, l2) (export): the integrand at the photon momentum l, with its images, into OUT
;; (SPEC_L1 section 5; referee `Loop1::point`, which returns the eight values the kernel stores).
;;   l0, l1, l2: radians. The host calls l1_init first and l1_set for z, p, images and mode.
;; Result: none. Reads: the header. Writes: OUT ($LS_OUT) and WORK.
;; Must not break: it is $l1_pt into OUT and nothing else.
(func (export "l1_point") (param $l0 f64) (param $l1 f64) (param $l2 f64)
  (call $l1_pt (local.get $l0) (local.get $l1) (local.get $l2) (global.get $LS_OUT)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 5: the header calls

;; $l1_refuse: count one refused call: refusals (header @76) plus 1 (SPEC_L1 section 5; referee
;; `refusals += 1`).
;; Result: none. Reads and writes: refusals @76. Must not break: a refused call changes nothing else.
(func $l1_refuse
  (i32.store offset=76 (global.get $HEADL1) (i32.add (i32.load offset=76 (global.get $HEADL1)) (i32.const 1))))

;; l1_set(z, p0, p1, p2, images, mode) -> i32 (export): set the electron's regulator, its external
;; momentum, the image count and the mode (SPEC_L1 section 5; referee `Loop1::set`).
;;   z: the fugacity, 0 < z <= 1.  p0, p1, p2: the electron's momentum, |p_a| < 8, radians.
;;   images: 1 or 4.  mode: 0 SIG, 1 DIF, 2 and 3 the test functions (p_0 is then their width m).
;; Result: 1 where accepted; 0 where not, with refusals plus 1 and nothing else changed.
;; Reads: nothing. Writes: z @0, p @8 @16 @24, images @32, mode @36, and $l1_cache's WORK.
;; Must not break: every test is an ordered comparison, so a NaN fails it and is refused; the
;; quantities of p alone are formed again on every accepted call.
(func (export "l1_set") (param $z f64) (param $p0 f64) (param $p1 f64) (param $p2 f64)
  (param $images i32) (param $mode i32) (result i32)
  (if (i32.and
        (i32.and
          (i32.and (f64.gt (local.get $z) (f64.const 0.0)) (f64.le (local.get $z) (f64.const 1.0)))
          (i32.and
            (f64.lt (f64.abs (local.get $p0)) (f64.const 8.0))
            (i32.and (f64.lt (f64.abs (local.get $p1)) (f64.const 8.0)) (f64.lt (f64.abs (local.get $p2)) (f64.const 8.0)))))
        (i32.and
          (i32.or (i32.eq (local.get $images) (i32.const 1)) (i32.eq (local.get $images) (i32.const 4)))
          (i32.lt_u (local.get $mode) (i32.const 4))))
    (then
      (f64.store (global.get $HEADL1) (local.get $z))
      (f64.store offset=8 (global.get $HEADL1) (local.get $p0))
      (f64.store offset=16 (global.get $HEADL1) (local.get $p1))
      (f64.store offset=24 (global.get $HEADL1) (local.get $p2))
      (i32.store offset=32 (global.get $HEADL1) (local.get $images))
      (i32.store offset=36 (global.get $HEADL1) (local.get $mode))
      (call $l1_cache)
      (return (i32.const 1))))
  (call $l1_refuse)
  (i32.const 0))

;; l1_grid(t0, t1, nslab, tol, mind, maxd) -> i32 (export): set the zone's tiling and the tree's bounds
;; (SPEC_L1 sections 3 and 5; referee `Loop1::grid`).
;;   t0, t1: the range of t = ln s, s the height along a pyramid's axis from its point of {0, pi}^3; t0 < t1,
;;      t0 >= -34, t1 <= 1.  nslab: slabs of t per pyramid, >= 1.  tol: one base box's tolerance, > 0.
;;   mind, maxd: the least and the most depth of the tree, 1 <= mind <= maxd <= 32.
;; Result: 1 where accepted; 0 where not, with refusals plus 1 and nothing else changed.
;; Reads: nothing. Writes: t0 @40, t1 @48, tol @56, nslab @64, mind @68, maxd @72.
;; Must not break: the f64 tests are ordered comparisons, so a NaN is refused.
(func (export "l1_grid") (param $t0 f64) (param $t1 f64) (param $nslab i32) (param $tol f64)
  (param $mind i32) (param $maxd i32) (result i32)
  (if (i32.and
        (i32.and
          (i32.and (f64.lt (local.get $t0) (local.get $t1)) (f64.ge (local.get $t0) (f64.const -34.0)))
          (i32.and (f64.le (local.get $t1) (f64.const 1.0)) (f64.gt (local.get $tol) (f64.const 0.0))))
        (i32.and
          (i32.and (i32.ge_s (local.get $mind) (i32.const 1)) (i32.le_s (local.get $maxd) (i32.const 32)))
          (i32.and (i32.le_s (local.get $mind) (local.get $maxd)) (i32.ge_s (local.get $nslab) (i32.const 1)))))
    (then
      (f64.store offset=40 (global.get $HEADL1) (local.get $t0))
      (f64.store offset=48 (global.get $HEADL1) (local.get $t1))
      (f64.store offset=56 (global.get $HEADL1) (local.get $tol))
      (i32.store offset=64 (global.get $HEADL1) (local.get $nslab))
      (i32.store offset=68 (global.get $HEADL1) (local.get $mind))
      (i32.store offset=72 (global.get $HEADL1) (local.get $maxd))
      (return (i32.const 1))))
  (call $l1_refuse)
  (i32.const 0))

;; l1_init (export): start the tier. It zeroes the header (0 .. 0x200, OUT included); z = 1, images = 1,
;; nslab = 1, mind = 1, maxd = 1, t1 = 1, tol = 1; then forms the quantities of p = 0 and the constant
;; matrices (SPEC_L1 section 5; referee `Loop1::new`).
;; Result: none. Reads: nothing. Writes: the header's 512 bytes and $l1_cache's WORK.
;; Must not break: the host calls it before anything else (the memory is zero at instantiation, and
;; the constant matrices exist only after it). The zeroing loop is bottom-tested, i by 8 from 0 to 0x1F8.
(func (export "l1_init")
  (local $i i32)
  (loop $l
    (i64.store (i32.add (global.get $HEADL1) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 0x200))))
  (f64.store (global.get $HEADL1) (f64.const 1.0))
  (i32.store offset=32 (global.get $HEADL1) (i32.const 1))
  (f64.store offset=48 (global.get $HEADL1) (f64.const 1.0))
  (f64.store offset=56 (global.get $HEADL1) (f64.const 1.0))
  (i32.store offset=64 (global.get $HEADL1) (i32.const 1))
  (i32.store offset=68 (global.get $HEADL1) (i32.const 1))
  (i32.store offset=72 (global.get $HEADL1) (i32.const 1))
  (call $l1_cache))

;; l1_refusals -> i32 (export): the count of refused calls since l1_init, header @76 (SPEC_L1 section 5;
;; referee `Loop1::refusals`). Reads: refusals. Writes: nothing. Must not break: a plain read.
(func (export "l1_refusals") (result i32)
  (i32.load offset=76 (global.get $HEADL1)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 3: the rule and the tree.
;; The zone of the photon's momenta is eight cubes of half-width pi/2 on the points c of {0, pi}^3, where
;; the integrand peaks; each cube is six pyramids (one per face, axis and sign); each pyramid is four
;; quadrants and nslab slabs of t = ln s. So 8 x 6 x 4 = 192 base boxes a slab. In (t, u, v) a box is a
;; cube, its points carry the weight s^3 (the map's Jacobian), and the part within e^t0 of each point is
;; dropped. The sum of every base box, over (2 pi)^3, is the loop's integral over the zone.

;; $l1_gx(i) -> f64: the four-point Gauss-Legendre node GX_i on [-1, 1] (SPEC_L1 section 7; referee
;; `K::gx`).
;;   i: 0 to 3. Result: GX0 where i = 0, GX1 where 1, GX2 where 2, else GX3. Reads and writes no memory.
;; Must not break: the nested select picks by i exactly; the nodes are symmetric, GX2 = -GX1.
(func $l1_gx (param $i i32) (result f64)
  (select (global.get $L1_GX0)
    (select (global.get $L1_GX1)
      (select (global.get $L1_GX2) (global.get $L1_GX3) (i32.eq (local.get $i) (i32.const 2)))
      (i32.eq (local.get $i) (i32.const 1)))
    (i32.eqz (local.get $i))))

;; $l1_gw(i) -> f64: the four-point Gauss-Legendre weight GW_i, paired with GX_i (SPEC_L1 section 7;
;; referee `K::gw`).
;;   i: 0 to 3. Result: GW0 where i = 0, GW1 where 1, GW2 where 2, else GW3. Reads and writes no memory.
;; Must not break: weight i goes with node i; plant LP2 exchanges GW0 and GW1 here and LG1 catches it.
(func $l1_gw (param $i i32) (result f64)
  (select (global.get $L1_GW0)
    (select (global.get $L1_GW1)
      (select (global.get $L1_GW2) (global.get $L1_GW3) (i32.eq (local.get $i) (i32.const 2)))
      (i32.eq (local.get $i) (i32.const 1)))
    (i32.eqz (local.get $i))))

;; $l1_map(t, u, v): the map at (t, u, v): g = l1_point(l) ((s s) s) into $LS_G, with the box's axis, sign
;; and c in $LS_CTX (SPEC_L1 section 3, the map; referee `Loop1::g_at`).
;;   t: ln s, s = $a_exp(t) the height along the pyramid's axis.  u, v: the across coordinates, in [-1, 1].
;; Result: none. Reads: $LS_CTX (axis +0, sign +8, c +16 .. +32). Writes: $LS_CTX +40 .. +56 (l), $LS_G,
;; and what $l1_pt writes.
;; Must not break: a1 = (axis + 1) mod 3 and a2 = (axis + 2) mod 3; sign times s on the axis, s times u
;; and s times v across, each added to c; the Jacobian (s s) s multiplies each value after the point.
(func $l1_map (param $t f64) (param $u f64) (param $v f64)
  (local $s f64) (local $axis i32) (local $a1 i32) (local $a2 i32) (local $s3 f64) (local $i i32)
  (local.set $s (call $a_exp (local.get $t)))
  (local.set $axis (i32.load (global.get $LS_CTX)))
  (local.set $a1 (i32.rem_u (i32.add (local.get $axis) (i32.const 1)) (i32.const 3)))
  (local.set $a2 (i32.rem_u (i32.add (local.get $axis) (i32.const 2)) (i32.const 3)))
  ;; l_axis = c_axis + sign s; l_a1 = c_a1 + s u; l_a2 = c_a2 + s v   (LA at CTX + 40)
  (f64.store offset=40 (i32.add (global.get $LS_CTX) (i32.shl (local.get $axis) (i32.const 3)))
    (f64.add
      (f64.load offset=16 (i32.add (global.get $LS_CTX) (i32.shl (local.get $axis) (i32.const 3))))
      (f64.mul (f64.load offset=8 (global.get $LS_CTX)) (local.get $s))))
  (f64.store offset=40 (i32.add (global.get $LS_CTX) (i32.shl (local.get $a1) (i32.const 3)))
    (f64.add
      (f64.load offset=16 (i32.add (global.get $LS_CTX) (i32.shl (local.get $a1) (i32.const 3))))
      (f64.mul (local.get $s) (local.get $u))))
  (f64.store offset=40 (i32.add (global.get $LS_CTX) (i32.shl (local.get $a2) (i32.const 3)))
    (f64.add
      (f64.load offset=16 (i32.add (global.get $LS_CTX) (i32.shl (local.get $a2) (i32.const 3))))
      (f64.mul (local.get $s) (local.get $v))))
  (call $l1_pt
    (f64.load offset=40 (global.get $LS_CTX))
    (f64.load offset=48 (global.get $LS_CTX))
    (f64.load offset=56 (global.get $LS_CTX))
    (global.get $LS_G))
  (local.set $s3 (f64.mul (f64.mul (local.get $s) (local.get $s)) (local.get $s)))
  ;; g_n <- g_n s3 for each value, byte offset i = 0, 8, .., 56 (bottom-tested, i from its zero start)
  (loop $l
    (f64.store (i32.add (global.get $LS_G) (local.get $i))
      (f64.mul (f64.load (i32.add (global.get $LS_G) (local.get $i))) (local.get $s3)))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

;; $l1_rule(x0, x1, x2, h0, h1, h2, out): the 4 x 4 x 4 Gauss-Legendre rule, 64 points, on the box of
;; centre x and half-widths h into out (8 f64): i, j, k nested in that order,
;; w = ((((GW_i GW_j) GW_k) h_0) h_1) h_2; R_n <- R_n + w g_n from R = 0 (SPEC_L1 section 3, the rule;
;; referee `Loop1::rule`).
;;   x0, x1, x2: the box's centre in (t, u, v).  h0, h1, h2: its half-widths.  out: address of 8 f64.
;; Result: none. Reads: what $l1_map reads. Writes: out, and what $l1_map writes.
;; Must not break: the sum's order: i outermost, then j, then k, each 0 to 3; each value R_n starts at
;; +0.0 and adds w g_n in that point order; the point is (x_0 + h_0 GX_i, x_1 + h_1 GX_j, x_2 + h_2 GX_k).
;; out must not be $LS_G. The four loops are bottom-tested (each counter from 0, four passes; n by 8 to 56).
(func $l1_rule (param $x0 f64) (param $x1 f64) (param $x2 f64) (param $h0 f64) (param $h1 f64) (param $h2 f64)
  (param $out i32)
  (local $i i32) (local $j i32) (local $k i32) (local $n i32) (local $w f64)
  (call $l1_mzero (local.get $out))
  (loop $li
    (local.set $j (i32.const 0))
    (loop $lj
      (local.set $k (i32.const 0))
      (loop $lk
        (local.set $w
          (f64.mul
            (f64.mul
              (f64.mul
                (f64.mul
                  (f64.mul (call $l1_gw (local.get $i)) (call $l1_gw (local.get $j)))
                  (call $l1_gw (local.get $k)))
                (local.get $h0))
              (local.get $h1))
            (local.get $h2)))
        (call $l1_map
          (f64.add (local.get $x0) (f64.mul (local.get $h0) (call $l1_gx (local.get $i))))
          (f64.add (local.get $x1) (f64.mul (local.get $h1) (call $l1_gx (local.get $j))))
          (f64.add (local.get $x2) (f64.mul (local.get $h2) (call $l1_gx (local.get $k)))))
        (local.set $n (i32.const 0))
        (loop $ln
          (f64.store (i32.add (local.get $out) (local.get $n))
            (f64.add (f64.load (i32.add (local.get $out) (local.get $n)))
              (f64.mul (local.get $w) (f64.load (i32.add (global.get $LS_G) (local.get $n))))))
          (local.set $n (i32.add (local.get $n) (i32.const 8)))
          (br_if $ln (i32.lt_u (local.get $n) (i32.const 64))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $lk (i32.lt_u (local.get $k) (i32.const 4))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br_if $lj (i32.lt_u (local.get $j) (i32.const 4))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $li (i32.lt_u (local.get $i) (i32.const 4)))))

;; l1_base(id) -> i64 (export): the base box of that id, its tree; total into OUT, boxes and capped into
;; the header. The integral of the integrand over one base box, by an adaptive tree:
;; a box whose eight children's sum differs from its own rule by more than its share of the tolerance
;; is split into the eight (SPEC_L1 section 3, the tree, and section 5; referee `Loop1::base`).
;;   id: the base box, 0 <= id < 192 nslab, id = ((ci 6 + f) 4 + qd) nslab + k. An id outside (a negative
;;      one too, read unsigned) adds 1 to refusals, zeroes OUT and returns -1.
;; Result: boxes, the count of child boxes ruled (the base box's own rule not counted; add 192 nslab to
;; compare the instrument's count). Reads: the header (nslab, mind, maxd, tol, t0, t1). Writes: OUT
;; (total), boxes @80, capped @88, $LS_CTX, $LS_PV, $LS_SUM, the STACK.
;; Must not break: the children in the order of e (first axis slowest); sum_n over the children in that
;; order from +0.0; err by f64.max from +0.0 over n = 0..7 in order (a NaN makes err NaN, so the node is
;; accepted only by depth); share = 1 / 8^d by d multiplications of 1.0 by 0.125; the stack last in
;; first out; total_n adds each accepted node's sum in pop order from +0.0.
(func (export "l1_base") (param $id i32) (result i64)
  (local $nslab i32) (local $k i32) (local $r i32) (local $qd i32) (local $f i32) (local $ci i32) (local $axis i32)
  (local $t0 f64) (local $dt f64) (local $tlo f64) (local $ulo f64) (local $vlo f64)
  (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $h0 f64) (local $h1 f64) (local $h2 f64)
  (local $hh0 f64) (local $hh1 f64) (local $hh2 f64) (local $cx0 f64) (local $cx1 f64) (local $cx2 f64)
  (local $sp i32) (local $nd i32) (local $d i32) (local $c i32) (local $n i32) (local $ch i32) (local $j i32)
  (local $boxes i64) (local $capped i64) (local $err f64) (local $share f64) (local $ts f64) (local $dn i32)
  (local $acc i32) (local $mind i32) (local $maxd i32) (local $tol f64)
  ;; boxes, capped and every other local start at zero (WebAssembly zeroes locals: rule M4)
  (local.set $nslab (i32.load offset=64 (global.get $HEADL1)))
  ;; refuse an id outside [0, 192 nslab): the unsigned compare also refuses a negative id; boxes @80 and
  ;; capped @88 keep the last base's values
  (if (i32.ge_u (local.get $id) (i32.mul (i32.const 192) (local.get $nslab)))
    (then
      (call $l1_refuse)
      (call $l1_mzero (global.get $LS_OUT))
      (return (i64.const -1))))
  (local.set $mind (i32.load offset=68 (global.get $HEADL1)))
  (local.set $maxd (i32.load offset=72 (global.get $HEADL1)))
  (local.set $tol (f64.load offset=56 (global.get $HEADL1)))
  ;; id = ((ci 6 + f) 4 + qd) nslab + k: k the slab, qd the quadrant (2 bits), f the face (axis f / 2,
  ;; sign from bit 0), ci the cube (bit a set: c_a = PI)
  (local.set $k (i32.rem_u (local.get $id) (local.get $nslab)))
  (local.set $r (i32.div_u (local.get $id) (local.get $nslab)))
  (local.set $qd (i32.and (local.get $r) (i32.const 3)))
  (local.set $r (i32.shr_u (local.get $r) (i32.const 2)))
  (local.set $f (i32.rem_u (local.get $r) (i32.const 6)))
  (local.set $ci (i32.div_u (local.get $r) (i32.const 6)))
  (local.set $axis (i32.shr_u (local.get $f) (i32.const 1)))
  ;; the box context: axis, sign (+1 where f is odd, else -1), c_a = PI where bit a of ci is set
  (i32.store (global.get $LS_CTX) (local.get $axis))
  (f64.store offset=8 (global.get $LS_CTX)
    (select (f64.const 1.0) (f64.const -1.0) (i32.and (local.get $f) (i32.const 1))))
  (f64.store offset=16 (global.get $LS_CTX)
    (select (global.get $L1_PI) (f64.const 0.0) (i32.and (local.get $ci) (i32.const 1))))
  (f64.store offset=24 (global.get $LS_CTX)
    (select (global.get $L1_PI) (f64.const 0.0) (i32.and (local.get $ci) (i32.const 2))))
  (f64.store offset=32 (global.get $LS_CTX)
    (select (global.get $L1_PI) (f64.const 0.0) (i32.and (local.get $ci) (i32.const 4))))
  ;; the box: u_lo = 0 where bit 0 of qd is set, else -1; v_lo alike from bit 1; t_lo = t0 + dt k with
  ;; dt = (t1 - t0) / nslab; centre (t_lo + 0.5 dt, u_lo + 0.5, v_lo + 0.5), half-widths (0.5 dt, 0.5, 0.5)
  (local.set $ulo (select (f64.const 0.0) (f64.const -1.0) (i32.and (local.get $qd) (i32.const 1))))
  (local.set $vlo (select (f64.const 0.0) (f64.const -1.0) (i32.and (local.get $qd) (i32.const 2))))
  (local.set $t0 (f64.load offset=40 (global.get $HEADL1)))
  (local.set $dt
    (f64.div (f64.sub (f64.load offset=48 (global.get $HEADL1)) (local.get $t0))
      (f64.convert_i32_s (local.get $nslab))))
  (local.set $tlo (f64.add (local.get $t0) (f64.mul (local.get $dt) (f64.convert_i32_s (local.get $k)))))
  (local.set $x0 (f64.add (local.get $tlo) (f64.mul (f64.const 0.5) (local.get $dt))))
  (local.set $x1 (f64.add (local.get $ulo) (f64.const 0.5)))
  (local.set $x2 (f64.add (local.get $vlo) (f64.const 0.5)))
  (local.set $h0 (f64.mul (f64.const 0.5) (local.get $dt)))
  (local.set $h1 (f64.const 0.5))
  (local.set $h2 (f64.const 0.5))
  (call $l1_mzero (global.get $LS_OUT))
  ;; the base node: its rule, d = 0. A record is x @0..16, h @24..40, val @48..104, d @112, zeros @116, @120.
  ;; The stack is depth first: at most 7 siblings wait at each depth 1 to 30 and 8 at depth 31, so it
  ;; holds at most 7 x 30 + 8 = 218 records of its 448 (maxd <= 32).
  (f64.store (global.get $LS_STACK) (local.get $x0))
  (f64.store offset=8 (global.get $LS_STACK) (local.get $x1))
  (f64.store offset=16 (global.get $LS_STACK) (local.get $x2))
  (f64.store offset=24 (global.get $LS_STACK) (local.get $h0))
  (f64.store offset=32 (global.get $LS_STACK) (local.get $h1))
  (f64.store offset=40 (global.get $LS_STACK) (local.get $h2))
  (call $l1_rule (local.get $x0) (local.get $x1) (local.get $x2) (local.get $h0) (local.get $h1) (local.get $h2)
    (i32.add (global.get $LS_STACK) (i32.const 48)))
  (i32.store offset=112 (global.get $LS_STACK) (i32.const 0))
  (i32.store offset=116 (global.get $LS_STACK) (i32.const 0))
  (i64.store offset=120 (global.get $LS_STACK) (i64.const 0))
  (local.set $sp (i32.add (global.get $LS_STACK) (i32.const 128)))
  (block $done
    (loop $main
      (br_if $done (i32.le_u (local.get $sp) (global.get $LS_STACK)))
      ;; one pass per popped node, until the stack is empty (tested at the top)
      ;; pop: the node's x, h and d into locals and its val into $LS_PV, so its record can be overwritten
      ;; by its first child (the children are written from the popped record's own address)
      (local.set $sp (i32.sub (local.get $sp) (i32.const 128)))
      (local.set $nd (local.get $sp))
      (local.set $x0 (f64.load (local.get $nd)))
      (local.set $x1 (f64.load offset=8 (local.get $nd)))
      (local.set $x2 (f64.load offset=16 (local.get $nd)))
      (local.set $h0 (f64.load offset=24 (local.get $nd)))
      (local.set $h1 (f64.load offset=32 (local.get $nd)))
      (local.set $h2 (f64.load offset=40 (local.get $nd)))
      (local.set $d (i32.load offset=112 (local.get $nd)))
      (call $l1_mcopy (global.get $LS_PV) (i32.add (local.get $nd) (i32.const 48)))
      (call $l1_mzero (global.get $LS_SUM))
      (local.set $hh0 (f64.mul (f64.const 0.5) (local.get $h0)))
      (local.set $hh1 (f64.mul (f64.const 0.5) (local.get $h1)))
      (local.set $hh2 (f64.mul (f64.const 0.5) (local.get $h2)))
      ;; the eight children, e running (-1,-1,-1), (-1,-1,1), (-1,1,-1), .. (first axis slowest);
      ;; x + e (0.5 h) is x + (0.5 h) for e = 1 and x - (0.5 h) for e = -1, bit for bit.
      ;; One pass per child c = 0..7 (bottom-tested from c = 0): bit 2 of c is e_0, bit 1 e_1, bit 0 e_2;
      ;; child c's record is at the popped address + 128 c; its rule is made and added to $LS_SUM in c order
      (local.set $c (i32.const 0))
      (loop $lc
        (local.set $cx0
          (select (f64.add (local.get $x0) (local.get $hh0)) (f64.sub (local.get $x0) (local.get $hh0))
            (i32.and (local.get $c) (i32.const 4))))
        (local.set $cx1
          (select (f64.add (local.get $x1) (local.get $hh1)) (f64.sub (local.get $x1) (local.get $hh1))
            (i32.and (local.get $c) (i32.const 2))))
        (local.set $cx2
          (select (f64.add (local.get $x2) (local.get $hh2)) (f64.sub (local.get $x2) (local.get $hh2))
            (i32.and (local.get $c) (i32.const 1))))
        (local.set $ch (i32.add (local.get $nd) (i32.shl (local.get $c) (i32.const 7))))
        (f64.store (local.get $ch) (local.get $cx0))
        (f64.store offset=8 (local.get $ch) (local.get $cx1))
        (f64.store offset=16 (local.get $ch) (local.get $cx2))
        (f64.store offset=24 (local.get $ch) (local.get $hh0))
        (f64.store offset=32 (local.get $ch) (local.get $hh1))
        (f64.store offset=40 (local.get $ch) (local.get $hh2))
        (call $l1_rule (local.get $cx0) (local.get $cx1) (local.get $cx2)
          (local.get $hh0) (local.get $hh1) (local.get $hh2) (i32.add (local.get $ch) (i32.const 48)))
        (i32.store offset=112 (local.get $ch) (i32.add (local.get $d) (i32.const 1)))
        (i32.store offset=116 (local.get $ch) (i32.const 0))
        (i64.store offset=120 (local.get $ch) (i64.const 0))
        (call $l1_madd (global.get $LS_SUM) (global.get $LS_SUM) (i32.add (local.get $ch) (i32.const 48)))
        (local.set $c (i32.add (local.get $c) (i32.const 1)))
        (br_if $lc (i32.lt_u (local.get $c) (i32.const 8))))
      (local.set $boxes (i64.add (local.get $boxes) (i64.const 8)))
      ;; err = f64.max from 0.0 over |sum_n - val_n|; share = 1 / 8^d by d multiplications by 0.125
      ;; (f64.max carries a NaN, rule M4; the referee's fmax alike). The err loop is bottom-tested over
      ;; n = 0, 8, .., 56; the share loop is tested at the top, so d = 0 leaves share = 1.0
      (local.set $err (f64.const 0.0))
      (local.set $n (i32.const 0))
      (loop $le
        (local.set $err
          (f64.max (local.get $err)
            (f64.abs (f64.sub (f64.load (i32.add (global.get $LS_SUM) (local.get $n)))
                              (f64.load (i32.add (global.get $LS_PV) (local.get $n)))))))
        (local.set $n (i32.add (local.get $n) (i32.const 8)))
        (br_if $le (i32.lt_u (local.get $n) (i32.const 64))))
      (local.set $share (f64.const 1.0))
      (local.set $j (i32.const 0))
      (block $sd
        (loop $lsh
          (br_if $sd (i32.ge_u (local.get $j) (local.get $d)))
          (local.set $share (f64.mul (local.get $share) (f64.const 0.125)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $lsh)))
      ;; accepted where (err <= tol share and d + 1 >= mind) or d + 1 >= maxd; accepted past the
      ;; tolerance counts one capped; accepted adds the children's sum to OUT
      (local.set $ts (f64.mul (local.get $tol) (local.get $share)))
      (local.set $dn (i32.add (local.get $d) (i32.const 1)))
      (local.set $acc
        (i32.or
          (i32.and (f64.le (local.get $err) (local.get $ts)) (i32.ge_s (local.get $dn) (local.get $mind)))
          (i32.ge_s (local.get $dn) (local.get $maxd))))
      (if (local.get $acc)
        (then
          (if (f64.gt (local.get $err) (local.get $ts))
            (then (local.set $capped (i64.add (local.get $capped) (i64.const 1)))))
          (call $l1_madd (global.get $LS_OUT) (global.get $LS_OUT) (global.get $LS_SUM)))
        (else
          ;; the children stay, pushed in order: the last is popped first. They already sit at the popped
          ;; address + 128 c with d + 1, so pushing them is moving the top to the popped address + 1024
          (local.set $sp (i32.add (local.get $nd) (i32.const 1024)))))
      (br $main)))
  ;; the counts into the header, boxes @80 and capped @88; boxes is also the return value
  (i64.store offset=80 (global.get $HEADL1) (local.get $boxes))
  (i64.store offset=88 (global.get $HEADL1) (local.get $capped))
  (local.get $boxes))
