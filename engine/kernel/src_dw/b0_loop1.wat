;; b0_loop1.wat -- SPEC_L1: the single frame's one-loop integrand (the point) and its integral over a base box.
;; Hand-written against the frozen byte contract. Constants $L1_* come from b1_table_l1.wat (generated).
;; Header (byte offsets from $HEADL1) as in 00_memory.wat and SPEC_L1 section 4.
;; A 2x2 complex matrix is 8 f64 (64 bytes): m00.re m00.im m01.re m01.im m10.re m10.im m11.re m11.im.
;; No fused multiply-add, no SIMD, no bulk memory, no imports.

;; ---- addresses (absolute) of the WORK region: HEADL1 + 0x200 + 64 i for matrix slot i
(global $LS_OUT  i32 (i32.const 0x1F00100))
(global $LM_XP     i32 (i32.const 0x1F00200)) ;; xp_t, t 0..4 (cached from p)
(global $LM_XK     i32 (i32.const 0x1F00340)) ;; xk_t
(global $LM_PP     i32 (i32.const 0x1F00480)) ;; Pp_t, t 0..5 (cached; Pp_5 unused)
(global $LM_PK     i32 (i32.const 0x1F00600)) ;; Pk_t
(global $LM_SP     i32 (i32.const 0x1F00780)) ;; Sp_t, t 0..5 (cached; Sp_0 = Up)
(global $LM_SK     i32 (i32.const 0x1F00900)) ;; Sk_t (Sk_0 = Uk)
(global $LM_PHIIN  i32 (i32.const 0x1F00A80)) ;; phi_in (cached)
(global $LM_PHIOUT i32 (i32.const 0x1F00AC0))
(global $LM_PU     i32 (i32.const 0x1F00B00))
(global $LM_PL     i32 (i32.const 0x1F00B40))
(global $LM_NS     i32 (i32.const 0x1F00B80))
(global $LM_CUPU   i32 (i32.const 0x1F00BC0))
(global $LM_CLPL   i32 (i32.const 0x1F00C00))
(global $LM_MM     i32 (i32.const 0x1F00C40))
(global $LM_SO     i32 (i32.const 0x1F00C80)) ;; so_a, a 0..2
(global $LM_SI     i32 (i32.const 0x1F00D40)) ;; si_a
(global $LM_LZ     i32 (i32.const 0x1F00E00)) ;; loop(z)
(global $LM_L1     i32 (i32.const 0x1F00E40)) ;; loop(1)
(global $LM_TA     i32 (i32.const 0x1F00E80))
(global $LM_TB     i32 (i32.const 0x1F00EC0))
(global $LM_TC     i32 (i32.const 0x1F00F00))
(global $LM_TD     i32 (i32.const 0x1F00F40))
(global $LM_ZERO   i32 (i32.const 0x1F00F80))
(global $LM_ID     i32 (i32.const 0x1F00FC0))
(global $LM_XC     i32 (i32.const 0x1F01000)) ;; xc_t, t 0..4
(global $LM_XQ     i32 (i32.const 0x1F01140)) ;; xq_t
(global $LM_TT     i32 (i32.const 0x1F01280)) ;; T of the contact
(global $LM_CONT   i32 (i32.const 0x1F012C0))
(global $LM_SIG    i32 (i32.const 0x1F01300)) ;; sigma_0, sigma_1, sigma_2
(global $LM_XA     i32 (i32.const 0x1F013C0)) ;; internal to X'
(global $LM_XB     i32 (i32.const 0x1F01400))
(global $LM_TG     i32 (i32.const 0x1F01440))
(global $LM_XO     i32 (i32.const 0x1F01480)) ;; X'(axis, k_a + 0.5 l_a), a 0..2
(global $LM_XI     i32 (i32.const 0x1F01540)) ;; X'(axis, p_a - 0.5 l_a), a 0..2
(global $LS_IMG    i32 (i32.const 0x1F01B00)) ;; four image slots of 8 f64
(global $LS_G      i32 (i32.const 0x1F01C00)) ;; g of one rule point (8 f64)
(global $LS_PV     i32 (i32.const 0x1F01C40)) ;; val of the popped node
(global $LS_SUM    i32 (i32.const 0x1F01C80)) ;; sum of the children's val
(global $LS_CTX    i32 (i32.const 0x1F01CC0)) ;; axis i32 +0, sign f64 +8, c_0..c_2 +16.., LA_0..LA_2 +40..
(global $LS_L      i32 (i32.const 0x1F01D00)) ;; l_0..l_2
(global $LS_K      i32 (i32.const 0x1F01D18)) ;; k_0..k_2
(global $LS_SC     i32 (i32.const 0x1F01D30)) ;; pref, ew.re, ew.im, lu.re, lu.im, ll.re, ll.im
(global $LS_STACK  i32 (i32.const 0x1F02000))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 1: l1_sincos(x) -> (sin x, cos x); traps where !(|x| < 64)

(func $l1_sincos (param $x f64) (result f64 f64)
  (local $n f64) (local $r f64) (local $w f64) (local $y0 f64) (local $y1 f64)
  (local $z f64) (local $v f64) (local $q f64) (local $ks f64) (local $kc f64)
  (local $ww f64) (local $hz f64) (local $w1 f64) (local $m i32)
  (if (i32.eqz (f64.lt (f64.abs (local.get $x)) (f64.const 64.0))) (then (unreachable)))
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
  (local.set $m (i32.wrap_i64 (i64.and (i64.trunc_f64_s (local.get $n)) (i64.const 3))))
  ;; m = 0: (ks, kc); 1: (kc, -ks); 2: (-ks, -kc); 3: (-kc, ks)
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

(func (export "l1_sin") (param $x f64) (result f64)
  (call $l1_sincos (local.get $x))
  (drop))

(func (export "l1_cos") (param $x f64) (result f64)
  (local $s f64)
  (call $l1_sincos (local.get $x))
  (local.set $s)
  (drop)
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 1: complex numbers and 2x2 matrices on addresses

;; (a, b)(c, d) = (a c - b d, a d + b c)
(func $l1_cmul (param $ar f64) (param $ai f64) (param $br f64) (param $bi f64) (result f64 f64)
  (f64.sub (f64.mul (local.get $ar) (local.get $br)) (f64.mul (local.get $ai) (local.get $bi)))
  (f64.add (f64.mul (local.get $ar) (local.get $bi)) (f64.mul (local.get $ai) (local.get $br))))

;; entry at d = (a0 b0) + (a1 b1), the two complex products formed first, then the one complex sum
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

;; d = a b; (A B)_ij = A_i0 B_0j + A_i1 B_1j, straight line. d may alias a or b (all loaded first)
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


;; d = a + b, entry by entry (d may alias a or b)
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


;; d = a - b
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


;; d = x a for a real x: (x c, x d) on every pair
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


;; d = c a for a complex c = (cr, ci): each entry the complex product c * a_ij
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


(func $l1_mcopy (param $d i32) (param $a i32)
  (local $i i32)
  (loop $l
    (i64.store (i32.add (local.get $d) (local.get $i)) (i64.load (i32.add (local.get $a) (local.get $i))))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

(func $l1_mzero (param $d i32)
  (local $i i32)
  (loop $l
    (i64.store (i32.add (local.get $d) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

(func $l1_ma (param $base i32) (param $t i32) (result i32)
  (i32.add (local.get $base) (i32.shl (local.get $t) (i32.const 6))))

;; the constant matrices: zero, 1 = [[(1,+0),(+0,+0)],[(+0,+0),(1,+0)]], sigma_0, sigma_1, sigma_2 (all imaginary and
;; real parts +0.0 except the stated ones: sigma_1 has (+0,-1) and (+0,+1); sigma_2 has (1,+0) and (-1,+0))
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
;; SPEC_L1 section 2: X(t, c) and X'(t, c); axes (0, 1, 2, 1, 0), weights (0.5, 0.5, 1, 0.5, 0.5)

(func $l1_ax (param $t i32) (result i32)
  (select (i32.const 2)
    (select (i32.const 1) (i32.const 0) (i32.or (i32.eq (local.get $t) (i32.const 1)) (i32.eq (local.get $t) (i32.const 3))))
    (i32.eq (local.get $t) (i32.const 2))))

(func $l1_al (param $t i32) (result f64)
  (select (f64.const 1.0) (f64.const 0.5) (i32.eq (local.get $t) (i32.const 2))))

;; X(t, c) = cos(al c) 1 - i sin(al c) sigma_ax, one l1_sincos(al c); the cos matrix entry by entry, the i sin sigma
;; as the complex product (0, sin) sigma_ij, then the entry by entry difference
(func $l1_X (param $d i32) (param $t i32) (param $c f64)
  (local $s f64) (local $co f64) (local $sp i32) (local $dp i32) (local $e i32) (local $ir f64) (local $ii f64)
  (call $l1_sincos (f64.mul (call $l1_al (local.get $t)) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $sp (call $l1_ma (global.get $LM_SIG) (call $l1_ax (local.get $t))))
  (local.set $dp (local.get $d))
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

;; X'(t, c) = (0, -al) (sigma_ax X(t, c)); d must not be $LM_XA or $LM_XB
(func $l1_Xp (param $d i32) (param $t i32) (param $c f64)
  (call $l1_X (global.get $LM_XA) (local.get $t) (local.get $c))
  (call $l1_mmul (global.get $LM_XB) (call $l1_ma (global.get $LM_SIG) (call $l1_ax (local.get $t))) (global.get $LM_XA))
  (call $l1_mcs (local.get $d) (f64.const 0.0) (f64.neg (call $l1_al (local.get $t))) (global.get $LM_XB)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 steps 1, 2, 5 and section 4: the quantities of p alone (xp, Pp, Sp, Up, phi_in), recomputed
;; by every accepted l1_set and by l1_init. Also builds the constant matrices.

(func $l1_cache
  (local $t i32)
  (call $l1_consts)
  (loop $lx
    (call $l1_X (call $l1_ma (global.get $LM_XP) (local.get $t)) (local.get $t)
      (f64.load offset=8
        (i32.add (global.get $HEADL1) (i32.shl (call $l1_ax (local.get $t)) (i32.const 3)))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br_if $lx (i32.lt_u (local.get $t) (i32.const 5))))
  ;; Pp_0 = 1, Pp_{t+1} = Pp_t xp_t
  (call $l1_mcopy (global.get $LM_PP) (global.get $LM_ID))
  (local.set $t (i32.const 0))
  (loop $lp
    (call $l1_mmul
      (call $l1_ma (global.get $LM_PP) (i32.add (local.get $t) (i32.const 1)))
      (call $l1_ma (global.get $LM_PP) (local.get $t))
      (call $l1_ma (global.get $LM_XP) (local.get $t)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br_if $lp (i32.lt_u (local.get $t) (i32.const 4))))
  ;; Sp_5 = 1, Sp_t = xp_t Sp_{t+1}
  (call $l1_mcopy (call $l1_ma (global.get $LM_SP) (i32.const 5)) (global.get $LM_ID))
  (local.set $t (i32.const 4))
  (loop $ls
    (call $l1_mmul
      (call $l1_ma (global.get $LM_SP) (local.get $t))
      (call $l1_ma (global.get $LM_XP) (local.get $t))
      (call $l1_ma (global.get $LM_SP) (i32.add (local.get $t) (i32.const 1))))
    (br_if $ls (i32.ge_s (local.tee $t (i32.sub (local.get $t) (i32.const 1))) (i32.const 0))))
  ;; phi_in = (0, -1) Up
  (call $l1_mcs (global.get $LM_PHIIN) (f64.const 0.0) (f64.const -1.0) (global.get $LM_SP)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 step 5: a vertex. d = 0 - term_t - ..., over t with ax_t = a in rising t, where
;; term_t = (pre_t X'(t, c)) suf_{t+1}.

;; Closed forms of X(t, c) and X'(t, c) for the axis (t = 2 is axis 2 with weight 1, every other t has weight 0.5; the
;; sub-steps of one axis share bits). Each entry is the literal operation chain of SPEC_L1 section 2 with the
;; known entries of sigma folded in, signed zeros included (u = 0 + s, v = 0 - u; checked against the chain over
;; signed zeros and random values). X(t, c): axis 0 [[(co,0),(0,v)],[(0,v),(co,0)]]; axis 1 [[(co,0),(v,0)],[(u,0),(co,0)]];
;; axis 2 [[(co,v),0],[0,(co - rr, 0 - w)]], rr = -0 - s 0, w = 0 + (-s).
(func $l1_bx (param $d i32) (param $ax i32) (param $c f64)
  (local $s f64) (local $co f64) (local $u f64) (local $v f64) (local $rr f64) (local $w f64)
  (call $l1_sincos (f64.mul (call $l1_al (local.get $ax)) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $u (f64.add (f64.const 0.0) (local.get $s)))
  (local.set $v (f64.sub (f64.const 0.0) (local.get $u)))
  (i64.store offset=8 (local.get $d) (i64.const 0))
  (i64.store offset=24 (local.get $d) (i64.const 0))
  (i64.store offset=40 (local.get $d) (i64.const 0))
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
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      (f64.store (local.get $d) (local.get $co))
      (f64.store offset=16 (local.get $d) (local.get $v))
      (f64.store offset=32 (local.get $d) (local.get $u))
      (f64.store offset=48 (local.get $d) (local.get $co))
      (i64.store offset=56 (local.get $d) (i64.const 0))
      (return)))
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

;; X'(t, c) = (0, -al) (sigma_ax X): Y = sigma_ax X in closed form, then the four complex products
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

;; SPEC_L1 section 2 step 5: one vertex term. d = d - (pre x) suf, or d = 0 - (pre x) suf where first
(func $l1_vterm (param $d i32) (param $pre i32) (param $x i32) (param $suf i32) (param $first i32)
  (call $l1_mmul (global.get $LM_TD) (local.get $pre) (local.get $x))
  (call $l1_mmul (global.get $LM_TG) (global.get $LM_TD) (local.get $suf))
  (if (local.get $first)
    (then (call $l1_msub (local.get $d) (global.get $LM_ZERO) (global.get $LM_TG)))
    (else (call $l1_msub (local.get $d) (local.get $d) (global.get $LM_TG)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2 step 6: loop(z) into d, from M = cu Pu + cl Pl and the photon scalars in $LS_SC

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
  (call $l1_mcs (global.get $LM_CUPU) (local.get $ur) (local.get $ui) (global.get $LM_PU))
  (call $l1_mcs (global.get $LM_CLPL) (local.get $lr) (local.get $li) (global.get $LM_PL))
  (call $l1_madd (global.get $LM_MM) (global.get $LM_CUPU) (global.get $LM_CLPL))
  ;; loop = (0 - (phi_out M) phi_in) + (so_0 M) si_0 + (so_1 M) si_1 + (so_2 M) si_2
  (call $l1_mmul (global.get $LM_TA) (global.get $LM_PHIOUT) (global.get $LM_MM))
  (call $l1_mmul (global.get $LM_TB) (global.get $LM_TA) (global.get $LM_PHIIN))
  (call $l1_msub (local.get $d) (global.get $LM_ZERO) (global.get $LM_TB))
  (loop $l
    (call $l1_mmul (global.get $LM_TA) (call $l1_ma (global.get $LM_SO) (local.get $a)) (global.get $LM_MM))
    (call $l1_mmul (global.get $LM_TB) (global.get $LM_TA) (call $l1_ma (global.get $LM_SI) (local.get $a)))
    (call $l1_madd (local.get $d) (local.get $d) (global.get $LM_TB))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $a) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 2: one point f(l) (the eight values) into dst, no wrap and no images

(func $l1_eval (param $l0 f64) (param $l1 f64) (param $l2 f64) (param $dst i32)
  (local $mode i32) (local $a i32) (local $t i32) (local $ax i32)
  (local $d f64) (local $m f64) (local $g0 f64) (local $g1 f64) (local $g2 f64) (local $h f64)
  (local $s f64) (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $vn f64)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $r f64)
  (local $s0 f64) (local $s1 f64) (local $s2 f64) (local $q f64) (local $pref f64) (local $c f64) (local $omq f64)
  (local $re f64) (local $im f64) (local $re2 f64) (local $im2 f64) (local $pa f64) (local $la f64)
  (local.set $mode (i32.load offset=36 (global.get $HEADL1)))
  ;; ---- modes 2 and 3: the integrator's own test functions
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
      (i64.store offset=8 (local.get $dst) (i64.const 0))
      (i64.store offset=16 (local.get $dst) (i64.const 0))
      (i64.store offset=24 (local.get $dst) (i64.const 0))
      (i64.store offset=32 (local.get $dst) (i64.const 0))
      (i64.store offset=40 (local.get $dst) (i64.const 0))
      (i64.store offset=48 (local.get $dst) (i64.const 0))
      (i64.store offset=56 (local.get $dst) (i64.const 0))
      (return)))
  ;; ---- steps 1, 2: k = p - l; xk (one per axis: sub-steps 0 and 4 share axis 0, 1 and 3 axis 1); Pk; Sk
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
  ;; Pu = 0.5 (1 + ns); Pl = 0.5 (1 - ns)
  (call $l1_madd (global.get $LM_PU) (global.get $LM_ID) (global.get $LM_NS))
  (call $l1_mrs (global.get $LM_PU) (f64.const 0.5) (global.get $LM_PU))
  (call $l1_msub (global.get $LM_PL) (global.get $LM_ID) (global.get $LM_NS))
  (call $l1_mrs (global.get $LM_PL) (f64.const 0.5) (global.get $LM_PL))
  ;; r = sqrt(s s + vn vn); lu = (s / r, -(vn / r)); ll = (s / r, vn / r)
  (local.set $r
    (f64.sqrt (f64.add (f64.mul (local.get $s) (local.get $s)) (f64.mul (local.get $vn) (local.get $vn)))))
  (f64.store offset=24 (global.get $LS_SC) (f64.div (local.get $s) (local.get $r)))
  (f64.store offset=32 (global.get $LS_SC) (f64.neg (f64.div (local.get $vn) (local.get $r))))
  (f64.store offset=40 (global.get $LS_SC) (f64.div (local.get $s) (local.get $r)))
  (f64.store offset=48 (global.get $LS_SC) (f64.div (local.get $vn) (local.get $r)))
  ;; ---- step 4: the photon (SPEC_L1_AMEND1); h_a = sin(l_a / 2), c_a = cos(l_a / 2) from the one l1_sincos, s_a = h_a h_a;
  ;; omq = ((1 * (c_0 c_0)) * (c_1 c_1)) * (c_2 c_2); the leading multiply by 1.0 is exact, so axis 0 is a plain set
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
  (f64.store offset=8 (global.get $LS_SC) (f64.sub (f64.mul (f64.const 2.0) (local.get $omq)) (f64.const 1.0)))
  (f64.store offset=16 (global.get $LS_SC)
    (f64.mul (f64.const 2.0) (f64.sqrt (f64.mul (local.get $q) (local.get $omq)))))
  (local.set $pref (f64.div (f64.const 0.25) (f64.sqrt (local.get $q))))
  (f64.store (global.get $LS_SC) (local.get $pref))
  ;; ---- step 5: phi_out = (0, -1) Uk; the vertices so_a and si_a (X' once per axis)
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
  ;; ---- steps 6, 7 and the outputs
  (call $l1_loop (f64.load (global.get $HEADL1)) (global.get $LM_LZ))
  (if (i32.eq (local.get $mode) (i32.const 1))
    (then
      ;; mode 1 (DIF): D = loop(z) - loop(1); (0.5 (D00 + D11)) as (re, im); six zeros; no contact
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
;; SPEC_L1 section 2, Images: wrap(x) = x - TWO_PI floor((x + PI) INV_TWO_PI); one or four images

(func $l1_wrap (param $x f64) (result f64)
  (f64.sub (local.get $x)
    (f64.mul (global.get $L1_TWO_PI)
      (f64.floor (f64.mul (f64.add (local.get $x) (global.get $L1_PI)) (global.get $L1_INV_TWO_PI))))))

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

(func (export "l1_point") (param $l0 f64) (param $l1 f64) (param $l2 f64)
  (call $l1_pt (local.get $l0) (local.get $l1) (local.get $l2) (global.get $LS_OUT)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 5: the header calls

(func $l1_refuse
  (i32.store offset=76 (global.get $HEADL1) (i32.add (i32.load offset=76 (global.get $HEADL1)) (i32.const 1))))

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

;; zeroes the header (0 .. 0x200, OUT included); z = 1, images = 1, nslab = 1, mind = 1, maxd = 1, t1 = 1, tol = 1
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

(func (export "l1_refusals") (result i32)
  (i32.load offset=76 (global.get $HEADL1)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_L1 section 3: the rule and the tree

(func $l1_gx (param $i i32) (result f64)
  (select (global.get $L1_GX0)
    (select (global.get $L1_GX1)
      (select (global.get $L1_GX2) (global.get $L1_GX3) (i32.eq (local.get $i) (i32.const 2)))
      (i32.eq (local.get $i) (i32.const 1)))
    (i32.eqz (local.get $i))))

(func $l1_gw (param $i i32) (result f64)
  (select (global.get $L1_GW0)
    (select (global.get $L1_GW1)
      (select (global.get $L1_GW2) (global.get $L1_GW3) (i32.eq (local.get $i) (i32.const 2)))
      (i32.eq (local.get $i) (i32.const 1)))
    (i32.eqz (local.get $i))))

;; the map at (t, u, v): g = l1_point(l) ((s s) s) into $LS_G, with the box's axis, sign and c in $LS_CTX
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
  (loop $l
    (f64.store (i32.add (global.get $LS_G) (local.get $i))
      (f64.mul (f64.load (i32.add (global.get $LS_G) (local.get $i))) (local.get $s3)))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 64)))))

;; the rule on the box of centre x and half-widths h into out (8 f64): i, j, k nested in that order,
;; w = ((((GW_i GW_j) GW_k) h_0) h_1) h_2; R_n <- R_n + w g_n from R = 0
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

;; l1_base(id): the base box of that id, its tree; total into OUT, boxes and capped into the header
(func (export "l1_base") (param $id i32) (result i64)
  (local $nslab i32) (local $k i32) (local $r i32) (local $qd i32) (local $f i32) (local $ci i32) (local $axis i32)
  (local $t0 f64) (local $dt f64) (local $tlo f64) (local $ulo f64) (local $vlo f64)
  (local $x0 f64) (local $x1 f64) (local $x2 f64) (local $h0 f64) (local $h1 f64) (local $h2 f64)
  (local $hh0 f64) (local $hh1 f64) (local $hh2 f64) (local $cx0 f64) (local $cx1 f64) (local $cx2 f64)
  (local $sp i32) (local $nd i32) (local $d i32) (local $c i32) (local $n i32) (local $ch i32) (local $j i32)
  (local $boxes i64) (local $capped i64) (local $err f64) (local $share f64) (local $ts f64) (local $dn i32)
  (local $acc i32) (local $mind i32) (local $maxd i32) (local $tol f64)
  (local.set $nslab (i32.load offset=64 (global.get $HEADL1)))
  (if (i32.ge_u (local.get $id) (i32.mul (i32.const 192) (local.get $nslab)))
    (then
      (call $l1_refuse)
      (call $l1_mzero (global.get $LS_OUT))
      (return (i64.const -1))))
  (local.set $mind (i32.load offset=68 (global.get $HEADL1)))
  (local.set $maxd (i32.load offset=72 (global.get $HEADL1)))
  (local.set $tol (f64.load offset=56 (global.get $HEADL1)))
  ;; id = ((ci 6 + f) 4 + qd) nslab + k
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
  ;; the base node: its rule, d = 0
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
      ;; pop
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
      ;; x + e (0.5 h) is x + (0.5 h) for e = 1 and x - (0.5 h) for e = -1, bit for bit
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
          ;; the children stay, pushed in order: the last is popped first
          (local.set $sp (i32.add (local.get $nd) (i32.const 1024)))))
      (br $main)))
  (i64.store offset=80 (global.get $HEADL1) (local.get $boxes))
  (i64.store offset=88 (global.get $HEADL1) (local.get $capped))
  (local.get $boxes))
