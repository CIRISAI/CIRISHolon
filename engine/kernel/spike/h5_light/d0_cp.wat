;; d0_hand1.wat -- SPEC_HAND1 (stage A + optimized bit-exact evaluator + box64 rule) and SPEC_HAND1_READ (stage A2):
;; the static polarisation integrand pol_integrand_l at one point and over one 4x4x4 GL box.
;; Hand-written against the frozen SPEC_HAND1.md byte contract (bit-for-bit identical on all pins).
;; Lives solely on page 499 (0x1F30000 .. 0x1F3FFFF); never reads or writes any earlier lane's memory.
;; Reuses existing pure routines by call: $l1_sincos, $l1_cmul, $l1_mmul, $l1_madd, $l1_msub, $l1_mcs,
;; $l1_mcopy, $l1_mzero, $atan.
;; No fused multiply-add, no SIMD, no bulk memory, no threads, no imports.

;; ---- constants for $h1_atan2 (fdlibm e_atan2.c, matching bk_trig::atan2_k bit-for-bit)
(global $H1_PI       f64 (f64.const 3.141592653589793))
(global $H1_PIO2     f64 (f64.const 1.5707963267948966))
(global $H1_PILO     f64 (f64.const 1.2246467991473532e-16))

;; ---- page 499 memory layout ($HEADH1 = 0x1F30000)
(global $H1_IN       i32 (i32.const 0x1F30000)) ;; 64 B: list_id@0 field@4 plants@8 pad@12 q[3]@16 k[3]@40
(global $H1_OUT      i32 (i32.const 0x1F30100)) ;; 16 B: re@0 im@8
(global $H1_STATUS   i32 (i32.const 0x1F30180)) ;;  8 B: refusals@0 last_rc@4
(global $H1_META     i32 (i32.const 0x1F301C0)) ;; 32 B: n@0 nslots@4 nax@8 consts_ready@12 cached_list@16
(global $H1_LIST     i32 (i32.const 0x1F30200)) ;; 16 x 16 B: axis@0 i32, frame@4 i32, alpha@8 f64
(global $H1_SLOTS    i32 (i32.const 0x1F30300)) ;; 4 x 4 B: clock slots
(global $H1_AXSL     i32 (i32.const 0x1F34500)) ;; 3 x 16 x 4 B = 0xC0: axis-a sub-step indices at +64*a, counts at +0xC0+4*a

;; ---- constant matrices (5 x 64 B)
(global $H1_ID       i32 (i32.const 0x1F30400))
(global $H1_S0       i32 (i32.const 0x1F30440)) ;; sigma_a at H1_S0 + 64 * a
(global $H1_ZERO     i32 (i32.const 0x1F30500))

;; ---- 3-vectors (32 B each)
(global $H1_VK       i32 (i32.const 0x1F30540)) ;; k
(global $H1_VQ       i32 (i32.const 0x1F30560)) ;; q
(global $H1_VQS      i32 (i32.const 0x1F30580)) ;; qs = sg * q
(global $H1_VNQS     i32 (i32.const 0x1F305A0)) ;; nqs = -qs
(global $H1_VKQ      i32 (i32.const 0x1F305C0)) ;; kq = k + qs
(global $H1_VKQ2     i32 (i32.const 0x1F305E0)) ;; inner kq = k_arg + q_arg

;; ---- band eigenvalues (16 B each: re@0, im@8)
(global $H1_B0_LU    i32 (i32.const 0x1F30600))
(global $H1_B0_LL    i32 (i32.const 0x1F30610))
(global $H1_BQ_LU    i32 (i32.const 0x1F30620))
(global $H1_BQ_LL    i32 (i32.const 0x1F30630))

;; ---- single working matrices (64 B each)
(global $H1_B0_PU    i32 (i32.const 0x1F30700))
(global $H1_B0_PL    i32 (i32.const 0x1F30740))
(global $H1_BQ_PU    i32 (i32.const 0x1F30780))
(global $H1_BQ_PL    i32 (i32.const 0x1F307C0))
(global $H1_D2       i32 (i32.const 0x1F30800))
(global $H1_MOUT     i32 (i32.const 0x1F30840))
(global $H1_MBACK    i32 (i32.const 0x1F30880))
(global $H1_NS       i32 (i32.const 0x1F308C0))
(global $H1_TA       i32 (i32.const 0x1F30900))
(global $H1_TB       i32 (i32.const 0x1F30940))
(global $H1_TC       i32 (i32.const 0x1F30980))
(global $H1_T1       i32 (i32.const 0x1F309C0))
(global $H1_T2       i32 (i32.const 0x1F30A00))
(global $H1_R        i32 (i32.const 0x1F30A40))
(global $H1_STEP     i32 (i32.const 0x1F30A80))
(global $H1_DM05     i32 (i32.const 0x1F30AC0)) ;; cached order-1 step at alpha=0.5
(global $H1_DM10     i32 (i32.const 0x1F30B00)) ;; cached order-1 step at alpha=1.0
(global $H1_D2M05    i32 (i32.const 0x1F30B40)) ;; cached order-2 step at alpha=0.5
(global $H1_D2M10    i32 (i32.const 0x1F30B80)) ;; cached order-2 step at alpha=1.0

;; ---- matrix arrays (16 x 64 B = 0x400 each)
(global $H1_XK       i32 (i32.const 0x1F31000)) ;; X_t(k), order 0
(global $H1_PREK     i32 (i32.const 0x1F31400)) ;; PRE_t(k), t = 0..n
(global $H1_PRE      i32 (i32.const 0x1F31800)) ;; PRE_t scratch for back when kq-qs != k
(global $H1_SUF      i32 (i32.const 0x1F31C00)) ;; SUF_t scratch for link_v1
(global $H1_XKQ      i32 (i32.const 0x1F32000)) ;; X_t(kq2) scratch for back when kq-qs != k
(global $H1_XKP      i32 (i32.const 0x1F32400)) ;; X_t(k + (+1)*q), order 0
(global $H1_XKM      i32 (i32.const 0x1F32800)) ;; X_t(k + (-1)*q), order 0
(global $H1_XMP      i32 (i32.const 0x1F32C00)) ;; X'_t(k[a] + 0.5*q[a]), order 1
(global $H1_XMM      i32 (i32.const 0x1F33000)) ;; X'_t(k[a] - 0.5*q[a]), order 1
(global $H1_PRE_XKP  i32 (i32.const 0x1F33400)) ;; PRE_t(k + q), t = 0..n
(global $H1_PRE_XKM  i32 (i32.const 0x1F33800)) ;; PRE_t(k - q), t = 0..n
(global $H1_SUFK     i32 (i32.const 0x1F33C00)) ;; SUF_t(k), t = 0..n

;; ---- 6-entry step caches (3 axes x 2 alphas: slot = ax*2 + (al==1.0 ? 1 : 0), 6 x 64 B = 0x180)
(global $H1_SC_K     i32 (i32.const 0x1F34000)) ;; step cache for k
(global $H1_SC_TMP   i32 (i32.const 0x1F34200)) ;; step cache scratch

;; ---- stage A2 (SPEC_HAND1_READ.md): the read block and the read's scratch
(global $H1_RD       i32 (i32.const 0x1F30040)) ;; 24 B: delta@0 eps@8 weight@16 rplants@20
(global $H1R_A       i32 (i32.const 0x1F35000)) ;; 9 rows x 10 complex (row stride 160 B)
(global $H1R_P       i32 (i32.const 0x1F35600)) ;; 9 f64: the read on a vector
(global $H1R_N       i32 (i32.const 0x1F35650)) ;; 3 f64: the read's axis
(global $H1R_RZ      i32 (i32.const 0x1F35670)) ;; 9 f64: the turn about z
(global $H1R_M1      i32 (i32.const 0x1F356C0)) ;; 9 f64: the hole's beat
(global $H1R_M2      i32 (i32.const 0x1F35710)) ;; 9 f64: the particle's beat
(global $H1R_CS      i32 (i32.const 0x1F35760)) ;; 6 f64: cos((2 alpha) k_ax), slot = ax*2 + (alpha == 1.0)
(global $H1R_T       i32 (i32.const 0x1F35800)) ;; 4 x 4 complex
(global $H1R_MM      i32 (i32.const 0x1F35900)) ;; 4 x 4 complex

;; ---- 4-pt Gauss-Legendre nodes & weights (8 x 8 B = 64 B)
(global $H1_GX       i32 (i32.const 0x1F34400))
(global $H1_GW       i32 (i32.const 0x1F34420))

;; ---------------------------------------------------------------------------------------------
;; self-contained vector/matrix/trig helpers (no dependency on c0_beat2.wat)

(global $H1_CPRP  i32 (i32.const 0x1F37000)) ;; spike: the running prefix (64 B)
(global $H1_CPBUF i32 (i32.const 0x1F37040)) ;; spike: kept chains, 16 x 64 B
(func $h1_m (param $base i32) (param $i i32) (result i32)
  (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 6))))
(func $h1_v (param $v i32) (param $a i32) (result f64)
  (f64.load (i32.add (local.get $v) (i32.shl (local.get $a) (i32.const 3)))))
(func $h1_vset (param $v i32) (param $x0 f64) (param $x1 f64) (param $x2 f64)
  (f64.store (local.get $v) (local.get $x0))
  (f64.store offset=8 (local.get $v) (local.get $x1))
  (f64.store offset=16 (local.get $v) (local.get $x2)))
(func $h1_st2 (param $re f64) (param $im f64) (param $a i32)
  (f64.store (local.get $a) (local.get $re))
  (f64.store offset=8 (local.get $a) (local.get $im)))
(func $h1_expi (param $t f64) (result f64 f64)
  (local $s f64) (local $c f64)
  (call $l1_sincos (local.get $t))
  (local.set $c) (local.set $s)
  (local.get $c) (local.get $s))
(func $h1_inv (param $r f64) (param $i f64) (result f64 f64)
  (local $n f64)
  (local.set $n (f64.add (f64.mul (local.get $r) (local.get $r)) (f64.mul (local.get $i) (local.get $i))))
  (f64.div (local.get $r) (local.get $n))
  (f64.div (f64.neg (local.get $i)) (local.get $n)))
(func $h1_vs (param $m i32) (result f64 f64 f64 f64)
  (f64.mul (f64.const -0.5) (f64.add (f64.load offset=24 (local.get $m)) (f64.load offset=40 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=32 (local.get $m)) (f64.load offset=16 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=56 (local.get $m)) (f64.load offset=8 (local.get $m))))
  (f64.mul (f64.const 0.5) (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=48 (local.get $m)))))
(func $h1_atan2 (param $y f64) (param $x f64) (result f64)
  (local $hx i32) (local $lx i32) (local $hy i32) (local $ly i32) (local $ix i32) (local $iy i32)
  (local $m i32) (local $k i32) (local $z f64)
  (local.set $hx (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $x)) (i64.const 32))))
  (local.set $lx (i32.wrap_i64 (i64.reinterpret_f64 (local.get $x))))
  (local.set $hy (i32.wrap_i64 (i64.shr_u (i64.reinterpret_f64 (local.get $y)) (i64.const 32))))
  (local.set $ly (i32.wrap_i64 (i64.reinterpret_f64 (local.get $y))))
  (local.set $ix (i32.and (local.get $hx) (i32.const 0x7fffffff)))
  (local.set $iy (i32.and (local.get $hy) (i32.const 0x7fffffff)))
  (local.set $m (i32.or (i32.and (i32.shr_s (local.get $hy) (i32.const 31)) (i32.const 1))
                        (i32.and (i32.shr_s (local.get $hx) (i32.const 30)) (i32.const 2))))
  (if (i32.eqz (i32.or (local.get $iy) (local.get $ly)))
    (then
      (if (i32.lt_u (local.get $m) (i32.const 2)) (then (return (local.get $y))))
      (if (i32.eq (local.get $m) (i32.const 2)) (then (return (global.get $H1_PI))))
      (return (f64.neg (global.get $H1_PI)))))
  (if (i32.eqz (i32.or (local.get $ix) (local.get $lx)))
    (then
      (if (i32.lt_s (local.get $hy) (i32.const 0)) (then (return (f64.neg (global.get $H1_PIO2)))))
      (return (global.get $H1_PIO2))))
  (local.set $k (i32.shr_s (i32.sub (local.get $iy) (local.get $ix)) (i32.const 20)))
  (if (i32.gt_s (local.get $k) (i32.const 60))
    (then
      (local.set $z (f64.add (global.get $H1_PIO2) (f64.mul (f64.const 0.5) (global.get $H1_PILO))))
      (local.set $m (i32.and (local.get $m) (i32.const 1))))
    (else
      (if (i32.and (i32.lt_s (local.get $hx) (i32.const 0)) (i32.lt_s (local.get $k) (i32.const -60)))
        (then (local.set $z (f64.const 0.0)))
        (else (local.set $z (call $atan (f64.abs (f64.div (local.get $y) (local.get $x)))))))))
  (if (i32.eqz (local.get $m)) (then (return (local.get $z))))
  (if (i32.eq (local.get $m) (i32.const 1)) (then (return (f64.neg (local.get $z)))))
  (if (i32.eq (local.get $m) (i32.const 2))
    (then (return (f64.sub (global.get $H1_PI) (f64.sub (local.get $z) (global.get $H1_PILO))))))
  (f64.sub (f64.sub (local.get $z) (global.get $H1_PILO)) (global.get $H1_PI)))

;; ---------------------------------------------------------------------------------------------
;; list accessors & constant matrices

(func $h1_n (result i32) (i32.load offset=0 (global.get $H1_META)))
(func $h1_nslots (result i32) (i32.load offset=4 (global.get $H1_META)))
(func $h1_ax (param $t i32) (result i32)
  (i32.load (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
(func $h1_fr (param $t i32) (result i32)
  (i32.load offset=4 (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
(func $h1_al (param $t i32) (result f64)
  (f64.load offset=8 (i32.add (global.get $H1_LIST) (i32.shl (local.get $t) (i32.const 4)))))
(func $h1_slot (param $i i32) (result i32)
  (i32.load (i32.add (global.get $H1_SLOTS) (i32.shl (local.get $i) (i32.const 2)))))
(func $h1_sig (param $a i32) (result i32)
  (i32.add (global.get $H1_S0) (i32.shl (local.get $a) (i32.const 6))))

;; populate ID, sigma_0, sigma_1, sigma_2, ZERO, GL nodes/weights
(func $h1_consts
  (local $p i32)
  (call $l1_mzero (global.get $H1_ID))
  (f64.store offset=0 (global.get $H1_ID) (f64.const 1.0))
  (f64.store offset=48 (global.get $H1_ID) (f64.const 1.0))
  ;; sigma_0 = [[0, 1], [1, 0]]
  (local.set $p (call $h1_sig (i32.const 0)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=16 (local.get $p) (f64.const 1.0))
  (f64.store offset=32 (local.get $p) (f64.const 1.0))
  ;; sigma_1 = [[0, -I], [I, 0]], -I = (-0.0, -1.0)
  (local.set $p (call $h1_sig (i32.const 1)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=16 (local.get $p) (f64.const -0.0))
  (f64.store offset=24 (local.get $p) (f64.const -1.0))
  (f64.store offset=40 (local.get $p) (f64.const 1.0))
  ;; sigma_2 = [[1, 0], [0, -1]], -1 = (-1.0, -0.0)
  (local.set $p (call $h1_sig (i32.const 2)))
  (call $l1_mzero (local.get $p))
  (f64.store offset=0 (local.get $p) (f64.const 1.0))
  (f64.store offset=48 (local.get $p) (f64.const -1.0))
  (f64.store offset=56 (local.get $p) (f64.const -0.0))
  (call $l1_mzero (global.get $H1_ZERO))
  ;; 4-pt GL nodes & weights (exact SPEC_HAND1_DRIVE.md constants)
  (f64.store offset=0  (global.get $H1_GX) (f64.const -0.8611363115940526))
  (f64.store offset=8  (global.get $H1_GX) (f64.const -0.3399810435848563))
  (f64.store offset=16 (global.get $H1_GX) (f64.const  0.3399810435848563))
  (f64.store offset=24 (global.get $H1_GX) (f64.const  0.8611363115940526))
  (f64.store offset=0  (global.get $H1_GW) (f64.const  0.3478548451374538))
  (f64.store offset=8  (global.get $H1_GW) (f64.const  0.6521451548625461))
  (f64.store offset=16 (global.get $H1_GW) (f64.const  0.6521451548625461))
  (f64.store offset=24 (global.get $H1_GW) (f64.const  0.3478548451374538))
  (i32.store offset=12 (global.get $H1_META) (i32.const 1)))

;; ---------------------------------------------------------------------------------------------
;; list builder (SPEC_HAND1 section 3) + cached axis slot lists

(func $h1_put_sub (param $at i32) (param $ax i32) (param $fr i32) (param $al f64)
  (local $p i32)
  (local.set $p (i32.add (global.get $H1_LIST) (i32.shl (local.get $at) (i32.const 4))))
  (i32.store offset=0 (local.get $p) (local.get $ax))
  (i32.store offset=4 (local.get $p) (local.get $fr))
  (f64.store offset=8 (local.get $p) (local.get $al)))

(func $h1_push_frame (param $at i32) (param $o0 i32) (param $o1 i32) (param $o2 i32) (param $fr i32) (result i32)
  (call $h1_put_sub (local.get $at) (local.get $o0) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 1)) (local.get $o1) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 2)) (local.get $o2) (local.get $fr) (f64.const 1.0))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 3)) (local.get $o1) (local.get $fr) (f64.const 0.5))
  (call $h1_put_sub (i32.add (local.get $at) (i32.const 4)) (local.get $o0) (local.get $fr) (f64.const 0.5))
  (i32.add (local.get $at) (i32.const 5)))

(func $h1_load_list (param $list_id i32)
  (local $at i32) (local $t i32) (local $a i32) (local $cnt i32)
  (if (i32.eq (local.get $list_id) (i32.const 0))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 1))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))))
  (if (i32.eq (local.get $list_id) (i32.const 2))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 3))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 4))
    (then
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))))
  (i32.store offset=0 (global.get $H1_META) (local.get $at))
  (i32.store offset=16 (global.get $H1_META) (local.get $list_id))
  (if (i32.eq (local.get $at) (i32.const 15))
    (then
      (i32.store offset=4 (global.get $H1_META) (i32.const 3))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0))
      (i32.store offset=4 (global.get $H1_SLOTS) (i32.const 5))
      (i32.store offset=8 (global.get $H1_SLOTS) (i32.const 10)))
    (else
      (i32.store offset=4 (global.get $H1_META) (i32.const 1))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0))))
  ;; precompute axis slot lists for a = 0, 1, 2
  (i32.store offset=192 (global.get $H1_AXSL) (i32.const 0))
  (i32.store offset=196 (global.get $H1_AXSL) (i32.const 0))
  (i32.store offset=200 (global.get $H1_AXSL) (i32.const 0))
  (local.set $t (i32.const 0))
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $t) (local.get $at)))
    (local.set $a (call $h1_ax (local.get $t)))
    (local.set $cnt (i32.load (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))))
    (i32.store
      (i32.add (global.get $H1_AXSL)
        (i32.add (i32.shl (local.get $a) (i32.const 6)) (i32.shl (local.get $cnt) (i32.const 2))))
      (local.get $t))
    (i32.store (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))
      (i32.add (local.get $cnt) (i32.const 1)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $la))))

(func $h1_nax (param $a i32) (result i32)
  (i32.load (i32.add (global.get $H1_AXSL) (i32.add (i32.const 192) (i32.shl (local.get $a) (i32.const 2))))))
(func $h1_axslot_a (param $a i32) (param $i i32) (result i32)
  (i32.load (i32.add (global.get $H1_AXSL)
    (i32.add (i32.shl (local.get $a) (i32.const 6)) (i32.shl (local.get $i) (i32.const 2))))))

;; ---------------------------------------------------------------------------------------------
;; Fast bit-exact step constructors (SPEC_HAND1 section 4.1)

;; Order-0 step matrix directly into $d: cos(a*c)*I - i*sin(a*c)*sigma_ax
(func $h1_step0_direct (param $d i32) (param $ax i32) (param $a f64) (param $c f64)
  (local $s f64) (local $co f64) (local $ns f64)
  (call $l1_sincos (f64.mul (local.get $a) (local.get $c)))
  (local.set $co) (local.set $s)
  (local.set $ns (f64.neg (local.get $s)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; sigma_0 = [[0, 1], [1, 0]]
      (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=8  (local.get $d) (f64.const 0.0))
      (f64.store offset=16 (local.get $d) (f64.const 0.0))
      (f64.store offset=24 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=32 (local.get $d) (f64.const 0.0))
      (f64.store offset=40 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=56 (local.get $d) (f64.const 0.0))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; sigma_1 = [[0, -i], [i, 0]]
      (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=8  (local.get $d) (f64.const 0.0))
      (f64.store offset=16 (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
      (f64.store offset=24 (local.get $d) (f64.const 0.0))
      (f64.store offset=32 (local.get $d) (f64.add (f64.const 0.0) (local.get $s)))
      (f64.store offset=40 (local.get $d) (f64.const 0.0))
      (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
      (f64.store offset=56 (local.get $d) (f64.const 0.0))
      (return)))
  ;; sigma_2 = [[1, 0], [0, -1]]
  (f64.store offset=0  (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
  (f64.store offset=8  (local.get $d) (f64.add (f64.const 0.0) (local.get $ns)))
  (f64.store offset=16 (local.get $d) (f64.const 0.0))
  (f64.store offset=24 (local.get $d) (f64.const 0.0))
  (f64.store offset=32 (local.get $d) (f64.const 0.0))
  (f64.store offset=40 (local.get $d) (f64.const 0.0))
  (f64.store offset=48 (local.get $d) (f64.add (local.get $co) (f64.const 0.0)))
  (f64.store offset=56 (local.get $d) (f64.add (f64.const 0.0) (local.get $s))))

;; Order-1 / Order-2 step directly by (ax, a, c, ord)
(func $h1_step_ax (param $d i32) (param $ax i32) (param $a f64) (param $c f64) (param $ord i32)
  (call $h1_step0_direct (local.get $d) (local.get $ax) (local.get $a) (local.get $c))
  (if (i32.eq (local.get $ord) (i32.const 1))
    (then
      (call $l1_mmul (global.get $H1_TC) (call $h1_sig (local.get $ax)) (local.get $d))
      (call $l1_mcs (local.get $d) (f64.const 0.0) (f64.neg (local.get $a)) (global.get $H1_TC))))
  (if (i32.eq (local.get $ord) (i32.const 2))
    (then
      (call $l1_mcs (local.get $d) (f64.mul (f64.neg (local.get $a)) (local.get $a)) (f64.const 0.0) (local.get $d)))))

;; Populate 6-entry step cache $sc for vector $v (3 axes x {0.5, 1.0})
;; If $base_v != 0 and v[ax] is bit-equal to base_v[ax], copy from $base_sc instead of calling sincos!
(func $h1_fill_sc (param $sc i32) (param $v i32) (param $base_v i32) (param $base_sc i32)
  (local $ax i32) (local $slot i32) (local $c f64)
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $ax) (i32.const 3)))
    (local.set $slot (i32.shl (local.get $ax) (i32.const 1)))
    (if (i32.and
          (i32.ne (local.get $base_v) (i32.const 0))
          (i64.eq (i64.load (i32.add (local.get $v) (i32.shl (local.get $ax) (i32.const 3))))
                  (i64.load (i32.add (local.get $base_v) (i32.shl (local.get $ax) (i32.const 3))))))
      (then
        (call $l1_mcopy (call $h1_m (local.get $sc) (local.get $slot))
                        (call $h1_m (local.get $base_sc) (local.get $slot)))
        (call $l1_mcopy (call $h1_m (local.get $sc) (i32.add (local.get $slot) (i32.const 1)))
                        (call $h1_m (local.get $base_sc) (i32.add (local.get $slot) (i32.const 1)))))
      (else
        (local.set $c (call $h1_v (local.get $v) (local.get $ax)))
        (call $h1_step0_direct (call $h1_m (local.get $sc) (local.get $slot)) (local.get $ax) (f64.const 0.5) (local.get $c))
        (call $h1_step0_direct (call $h1_m (local.get $sc) (i32.add (local.get $slot) (i32.const 1))) (local.get $ax) (f64.const 1.0) (local.get $c))))
    (local.set $ax (i32.add (local.get $ax) (i32.const 1)))
    (br $l))))

;; Expand 6-entry step cache $sc into $dst_arr[0..n)
(func $h1_expand_sc (param $dst_arr i32) (param $sc i32)
  (local $t i32) (local $n i32) (local $slot i32)
  (local.set $n (call $h1_n))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (local.set $slot
      (i32.add (i32.shl (call $h1_ax (local.get $t)) (i32.const 1))
               (f64.eq (call $h1_al (local.get $t)) (f64.const 1.0))))
    (call $l1_mcopy (call $h1_m (local.get $dst_arr) (local.get $t))
                    (call $h1_m (local.get $sc) (local.get $slot)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; Fast bit-exact multiply dst = A * X, where X is an order-0 step matrix on axis $ax.
;; 16 f64 muls + 8 f64 adds instead of 32 muls + 24 adds.
(func $h1_mmul_step (param $d i32) (param $a i32) (param $x i32) (param $ax i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $co f64) (local $ns f64) (local $s f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $co (f64.load offset=0 (local.get $x)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; X = [[(co,0), (0,ns)], [(0,ns), (co,0)]]
      (local.set $ns (f64.load offset=24 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a1i) (local.get $ns))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $co)) (f64.mul (local.get $a1r) (local.get $ns))))
      (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $a1r) (local.get $co)) (f64.mul (local.get $a0i) (local.get $ns))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a1i) (local.get $co))))
      (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a3i) (local.get $ns))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $co)) (f64.mul (local.get $a3r) (local.get $ns))))
      (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $a3r) (local.get $co)) (f64.mul (local.get $a2i) (local.get $ns))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a3i) (local.get $co))))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; X = [[(co,0), (ns,0)], [(s,0), (co,0)]]
      (local.set $ns (f64.load offset=16 (local.get $x)))
      (local.set $s  (f64.load offset=32 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a1r) (local.get $s))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $co)) (f64.mul (local.get $a1i) (local.get $s))))
      (f64.store offset=16 (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a1r) (local.get $co))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a0i) (local.get $ns)) (f64.mul (local.get $a1i) (local.get $co))))
      (f64.store offset=32 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a3r) (local.get $s))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $co)) (f64.mul (local.get $a3i) (local.get $s))))
      (f64.store offset=48 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a3r) (local.get $co))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a2i) (local.get $ns)) (f64.mul (local.get $a3i) (local.get $co))))
      (return)))
  ;; ax == 2: X = [[(co,ns), 0], [0, (co,s)]]
  (local.set $ns (f64.load offset=8  (local.get $x)))
  (local.set $s  (f64.load offset=56 (local.get $x)))
  (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $a0r) (local.get $co)) (f64.mul (local.get $a0i) (local.get $ns))))
  (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $a0r) (local.get $ns)) (f64.mul (local.get $a0i) (local.get $co))))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $a1r) (local.get $co)) (f64.mul (local.get $a1i) (local.get $s))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $a1r) (local.get $s))  (f64.mul (local.get $a1i) (local.get $co))))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $a2r) (local.get $co)) (f64.mul (local.get $a2i) (local.get $ns))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $a2r) (local.get $ns)) (f64.mul (local.get $a2i) (local.get $co))))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $a3r) (local.get $co)) (f64.mul (local.get $a3i) (local.get $s))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $a3r) (local.get $s))  (f64.mul (local.get $a3i) (local.get $co)))))

;; build prefix chain $pre_arr[0..=n] from step array $x_arr[0..n)
(func $h1_prefixes (param $pre_arr i32) (param $x_arr i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (local.get $pre_arr) (global.get $H1_ID))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (call $h1_mmul_step
      (call $h1_m (local.get $pre_arr) (i32.add (local.get $t) (i32.const 1)))
      (call $h1_m (local.get $pre_arr) (local.get $t))
      (call $h1_m (local.get $x_arr) (local.get $t))
      (call $h1_ax (local.get $t)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; Fast bit-exact left-multiply dst = X * A, where X is an order-0 step matrix on axis $ax.
;; 16 f64 muls + 8 f64 adds instead of 32 muls + 24 adds.
(func $h1_step_mmul (param $d i32) (param $x i32) (param $a i32) (param $ax i32)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $co f64) (local $ns f64) (local $s f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $co (f64.load offset=0 (local.get $x)))
  (if (i32.eqz (local.get $ax))
    (then
      ;; X = [[(co,0), (0,ns)], [(0,ns), (co,0)]]
      (local.set $ns (f64.load offset=24 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a2i))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a2r))))
      (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a3i))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a3r))))
      (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a2r)) (f64.mul (local.get $ns) (local.get $a0i))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $ns) (local.get $a0r)) (f64.mul (local.get $co) (local.get $a2i))))
      (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a3r)) (f64.mul (local.get $ns) (local.get $a1i))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $ns) (local.get $a1r)) (f64.mul (local.get $co) (local.get $a3i))))
      (return)))
  (if (i32.eq (local.get $ax) (i32.const 1))
    (then
      ;; X = [[(co,0), (ns,0)], [(s,0), (co,0)]]
      (local.set $ns (f64.load offset=16 (local.get $x)))
      (local.set $s  (f64.load offset=32 (local.get $x)))
      (f64.store offset=0  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a2r))))
      (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a2i))))
      (f64.store offset=16 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a3r))))
      (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a3i))))
      (f64.store offset=32 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a0r)) (f64.mul (local.get $co) (local.get $a2r))))
      (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a0i)) (f64.mul (local.get $co) (local.get $a2i))))
      (f64.store offset=48 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a1r)) (f64.mul (local.get $co) (local.get $a3r))))
      (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $s)  (local.get $a1i)) (f64.mul (local.get $co) (local.get $a3i))))
      (return)))
  ;; ax == 2: X = [[(co,ns), 0], [0, (co,s)]]
  (local.set $ns (f64.load offset=8  (local.get $x)))
  (local.set $s  (f64.load offset=56 (local.get $x)))
  (f64.store offset=0  (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a0r)) (f64.mul (local.get $ns) (local.get $a0i))))
  (f64.store offset=8  (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a0i)) (f64.mul (local.get $ns) (local.get $a0r))))
  (f64.store offset=16 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a1r)) (f64.mul (local.get $ns) (local.get $a1i))))
  (f64.store offset=24 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a1i)) (f64.mul (local.get $ns) (local.get $a1r))))
  (f64.store offset=32 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a2r)) (f64.mul (local.get $s)  (local.get $a2i))))
  (f64.store offset=40 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a2i)) (f64.mul (local.get $s)  (local.get $a2r))))
  (f64.store offset=48 (local.get $d) (f64.sub (f64.mul (local.get $co) (local.get $a3r)) (f64.mul (local.get $s)  (local.get $a3i))))
  (f64.store offset=56 (local.get $d) (f64.add (f64.mul (local.get $co) (local.get $a3i)) (f64.mul (local.get $s)  (local.get $a3r)))))

;; build suffix chain $suf_arr[0..=n] from step array $x_arr[0..n)
(func $h1_suffixes (param $suf_arr i32) (param $x_arr i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (call $h1_m (local.get $suf_arr) (local.get $n)) (global.get $H1_ID))
  (local.set $t (local.get $n))
  (block $ds (loop $ls
    (br_if $ds (i32.eqz (local.get $t)))
    (local.set $t (i32.sub (local.get $t) (i32.const 1)))
    (call $h1_step_mmul
      (call $h1_m (local.get $suf_arr) (local.get $t))
      (call $h1_m (local.get $x_arr) (local.get $t))
      (call $h1_m (local.get $suf_arr) (i32.add (local.get $t) (i32.const 1)))
      (call $h1_ax (local.get $t)))
    (br $ls))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.3: band_l from walk matrix at $m -> ($pu, $pl, $lu, $ll) — direct form

(func $h1_band (param $m i32) (param $pu i32) (param $pl i32) (param $lu i32) (param $ll i32)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $s f64) (local $vn f64)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $om f64)
  (local $p00 f64) (local $p11 f64) (local $hn0 f64) (local $hn1 f64)
  (call $h1_vs (local.get $m))
  (local.set $s) (local.set $v2) (local.set $v1) (local.set $v0)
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
  (local.set $om (call $h1_atan2 (local.get $vn) (local.get $s)))
  ;; PU = 0.5 * (I + n.sigma), PL = 0.5 * (I - n.sigma)
  (local.set $p00 (f64.mul (f64.const 0.5) (f64.add (f64.const 1.0) (local.get $n2))))
  (local.set $p11 (f64.mul (f64.const 0.5) (f64.sub (f64.const 1.0) (local.get $n2))))
  (local.set $hn0 (f64.mul (f64.const 0.5) (local.get $n0)))
  (local.set $hn1 (f64.mul (f64.const 0.5) (local.get $n1)))
  ;; PU
  (f64.store offset=0  (local.get $pu) (local.get $p00))
  (f64.store offset=8  (local.get $pu) (f64.const 0.0))
  (f64.store offset=16 (local.get $pu) (f64.add (local.get $hn0) (f64.const 0.0)))
  (f64.store offset=24 (local.get $pu) (f64.add (f64.neg (local.get $hn1)) (f64.const 0.0)))
  (f64.store offset=32 (local.get $pu) (f64.add (local.get $hn0) (f64.const 0.0)))
  (f64.store offset=40 (local.get $pu) (f64.add (local.get $hn1) (f64.const 0.0)))
  (f64.store offset=48 (local.get $pu) (local.get $p11))
  (f64.store offset=56 (local.get $pu) (f64.const 0.0))
  ;; PL
  (f64.store offset=0  (local.get $pl) (local.get $p11))
  (f64.store offset=8  (local.get $pl) (f64.const 0.0))
  (f64.store offset=16 (local.get $pl) (f64.add (f64.neg (local.get $hn0)) (f64.const 0.0)))
  (f64.store offset=24 (local.get $pl) (f64.add (local.get $hn1) (f64.const 0.0)))
  (f64.store offset=32 (local.get $pl) (f64.add (f64.neg (local.get $hn0)) (f64.const 0.0)))
  (f64.store offset=40 (local.get $pl) (f64.add (f64.neg (local.get $hn1)) (f64.const 0.0)))
  (f64.store offset=48 (local.get $pl) (local.get $p00))
  (f64.store offset=56 (local.get $pl) (f64.const 0.0))
  ;; eigenvalues
  (call $h1_expi (f64.neg (local.get $om)))
  (call $h1_st2 (local.get $lu))
  (call $h1_expi (local.get $om))
  (call $h1_st2 (local.get $ll)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.4: phi_static_vertex_l using precomputed PRE(k_v+q_v) and X(k_v)

(func $h1_phi_v1_fast (param $dst i32) (param $pre_arr i32) (param $x_kv i32) (param $walk_kv i32)
  (local $n i32) (local $nslots i32) (local $idx i32) (local $slot i32) (local $t i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (block $ds (loop $ls
    (br_if $ds (i32.ge_u (local.get $idx) (local.get $nslots)))
    (local.set $slot (call $h1_slot (local.get $idx)))
    (if (i32.eqz (local.get $slot))
      (then
        ;; slot == 0: PRE[0] * X_0(kv) * ... * X_{n-1}(kv) == walk(kv) bit-for-bit!
        (call $l1_madd (local.get $dst) (local.get $dst) (local.get $walk_kv)))
      (else
        (call $l1_mcopy (global.get $H1_R) (call $h1_m (local.get $pre_arr) (local.get $slot)))
        (local.set $t (local.get $slot))
        (block $dt (loop $lt
          (br_if $dt (i32.ge_u (local.get $t) (local.get $n)))
          (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
            (call $h1_m (local.get $x_kv) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt)))
        (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))))
    (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
    (br $ls)))
  (call $l1_mcs (local.get $dst) (f64.const 0.0) (f64.const -1.0) (local.get $dst)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.5: vertex_spatial_l_opt using precomputed PRE(k_v+q_v) and SUF(k_v)

(func $h1_link_v1_fast (param $dst i32) (param $a i32) (param $pre_arr i32) (param $suf_arr i32) (param $mid f64) (param $drop7 i32)
  (local $i i32) (local $nax i32) (local $s i32) (local $dm i32)
  ;; compute only the 2 unique order-1 step matrices for axis a at mid (alpha = 0.5 and 1.0)
  (call $h1_step_ax (global.get $H1_DM05) (local.get $a) (f64.const 0.5) (local.get $mid) (i32.const 1))
  (call $h1_step_ax (global.get $H1_DM10) (local.get $a) (f64.const 1.0) (local.get $mid) (i32.const 1))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (local.set $nax (call $h1_nax (local.get $a)))
  (local.set $i (i32.const 0))
  (block $dv (loop $lv
    (br_if $dv (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (if (i32.eqz (i32.and (local.get $drop7) (i32.eq (local.get $s) (i32.const 7))))
      (then
        (local.set $dm
          (if (result i32) (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
            (then (global.get $H1_DM10))
            (else (global.get $H1_DM05))))
        (call $l1_mmul (global.get $H1_T1) (call $h1_m (local.get $pre_arr) (local.get $s)) (local.get $dm))
        (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1)
          (call $h1_m (local.get $suf_arr) (i32.add (local.get $s) (i32.const 1))))
        (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_T2))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lv)))
  (call $l1_mcs (local.get $dst) (f64.const -1.0) (f64.const 0.0) (local.get $dst)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.6: phi_static_d2_l (reuses precomputed XK, PREK, XKP, XKM)

(func $h1_phi_d2 (param $dst i32) (param $cross i32)
  ;; the same chains as the certified form, each pair's chain PREK[si] X(si..sip-1) XK(sip..n-1) built from a shared
  ;; running prefix over sip (the same products in the same order), the results kept and subtracted in (nip, sg) order
  (local $n i32) (local $nslots i32) (local $ni i32) (local $nip i32)
  (local $si i32) (local $sip i32) (local $sgi i32) (local $t i32) (local $xarr i32) (local $b i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  (call $l1_mcs (local.get $dst)
    (f64.neg (f64.convert_i32_s (local.get $nslots))) (f64.const 0.0)
    (call $h1_m (global.get $H1_PREK) (local.get $n)))
  (if (i32.eqz (local.get $cross)) (then (return)))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $ni) (local.get $nslots)))
    (local.set $si (call $h1_slot (local.get $ni)))
    (local.set $sgi (i32.const 0))
    (block $dsg (loop $lsg
      (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
      (local.set $xarr
        (if (result i32) (i32.eqz (local.get $sgi)) (then (global.get $H1_XKP)) (else (global.get $H1_XKM))))
      (call $l1_mcopy (global.get $H1_CPRP) (call $h1_m (global.get $H1_PREK) (local.get $si)))
      (local.set $t (local.get $si))
      (local.set $nip (i32.add (local.get $ni) (i32.const 1)))
      (block $dip (loop $lip
        (br_if $dip (i32.ge_u (local.get $nip) (local.get $nslots)))
        (local.set $sip (call $h1_slot (local.get $nip)))
        (block $dt1 (loop $lt1
          (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sip)))
          (call $h1_mmul_step (global.get $H1_CPRP) (global.get $H1_CPRP)
            (call $h1_m (local.get $xarr) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt1)))
        (local.set $b (call $h1_m (global.get $H1_CPBUF) (i32.add (i32.shl (local.get $nip) (i32.const 1)) (local.get $sgi))))
        (call $l1_mcopy (local.get $b) (global.get $H1_CPRP))
        (local.set $t (local.get $sip))
        (block $dt2 (loop $lt2
          (br_if $dt2 (i32.ge_u (local.get $t) (local.get $n)))
          (call $h1_mmul_step (local.get $b) (local.get $b)
            (call $h1_m (global.get $H1_XK) (local.get $t)) (call $h1_ax (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt2)))
        (local.set $t (local.get $sip))
        (local.set $nip (i32.add (local.get $nip) (i32.const 1)))
        (br $lip)))
      (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
      (br $lsg)))
    (local.set $nip (i32.add (local.get $ni) (i32.const 1)))
    (block $dap (loop $lap
      (br_if $dap (i32.ge_u (local.get $nip) (local.get $nslots)))
      (call $l1_msub (local.get $dst) (local.get $dst) (call $h1_m (global.get $H1_CPBUF) (i32.shl (local.get $nip) (i32.const 1))))
      (call $l1_msub (local.get $dst) (local.get $dst) (call $h1_m (global.get $H1_CPBUF) (i32.add (i32.shl (local.get $nip) (i32.const 1)) (i32.const 1))))
      (local.set $nip (i32.add (local.get $nip) (i32.const 1)))
      (br $lap)))
    (local.set $ni (i32.add (local.get $ni) (i32.const 1)))
    (br $li))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.7: contact_pair (reuses precomputed XK, PREK, XKP, XKM + cached ax slots)

(func $h1_contact_pair (param $dst i32) (param $a i32) (param $cross i32)
  (local $n i32) (local $nax i32) (local $i i32) (local $j i32) (local $s i32) (local $sp i32)
  (local $sgi i32) (local $t i32) (local $u i32) (local $xarr i32) (local $marr i32) (local $dm i32) (local $b i32)
  (local $ka f64) (local $qa f64) (local $cmp f64) (local $cmm f64)
  (local.set $n (call $h1_n))
  (local.set $nax (call $h1_nax (local.get $a)))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (local.set $ka (call $h1_v (global.get $H1_VK) (local.get $a)))
  (local.set $qa (call $h1_v (global.get $H1_VQ) (local.get $a)))
  (call $h1_step_ax (global.get $H1_D2M05) (local.get $a) (f64.const 0.5) (local.get $ka) (i32.const 2))
  (call $h1_step_ax (global.get $H1_D2M10) (local.get $a) (f64.const 1.0) (local.get $ka) (i32.const 2))
  (local.set $i (i32.const 0))
  (block $d1 (loop $l1
    (br_if $d1 (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (local.set $dm
      (if (result i32) (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
        (then (global.get $H1_D2M10))
        (else (global.get $H1_D2M05))))
    (call $l1_mmul (global.get $H1_R) (call $h1_m (global.get $H1_PREK) (local.get $s)) (local.get $dm))
    (local.set $t (i32.add (local.get $s) (i32.const 1)))
    (block $d1t (loop $l1t
      (br_if $d1t (i32.ge_u (local.get $t) (local.get $n)))
      (call $h1_mmul_step (global.get $H1_R) (global.get $H1_R)
        (call $h1_m (global.get $H1_XK) (local.get $t)) (call $h1_ax (local.get $t)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $l1t)))
    (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l1)))
  (local.set $cmp (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const 1.0)) (local.get $qa))))
  (local.set $cmm (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const -1.0)) (local.get $qa))))
  (call $h1_step_ax (global.get $H1_DM05) (local.get $a) (f64.const 0.5) (local.get $cmp) (i32.const 1))
  (call $h1_step_ax (global.get $H1_DM10) (local.get $a) (f64.const 1.0) (local.get $cmp) (i32.const 1))
  (call $h1_step_ax (global.get $H1_D2M05) (local.get $a) (f64.const 0.5) (local.get $cmm) (i32.const 1))
  (call $h1_step_ax (global.get $H1_D2M10) (local.get $a) (f64.const 1.0) (local.get $cmm) (i32.const 1))
  (local.set $i (i32.const 0))
  (block $dm_loop (loop $lm
    (br_if $dm_loop (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (if (f64.eq (call $h1_al (local.get $s)) (f64.const 1.0))
      (then
        (call $l1_mcopy (call $h1_m (global.get $H1_XMP) (local.get $s)) (global.get $H1_DM10))
        (call $l1_mcopy (call $h1_m (global.get $H1_XMM) (local.get $s)) (global.get $H1_D2M10)))
      (else
        (call $l1_mcopy (call $h1_m (global.get $H1_XMP) (local.get $s)) (global.get $H1_DM05))
        (call $l1_mcopy (call $h1_m (global.get $H1_XMM) (local.get $s)) (global.get $H1_D2M05))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lm)))
  ;; 2. distinct-slot pairs (s < sp): for each s and sign one running prefix PREK[s] M(s) X(s+1 ..) shared by every sp
  ;; (the certified chain's own products in its own order); each kept chain in CPBUF[2 j + sg], added in (j, sg) order
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot_a (local.get $a) (local.get $i)))
    (local.set $sgi (i32.const 0))
    (block $dsg (loop $lsg
      (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
      (if (i32.eqz (local.get $sgi))
        (then (local.set $xarr (global.get $H1_XKP)) (local.set $marr (global.get $H1_XMP)))
        (else (local.set $xarr (global.get $H1_XKM)) (local.set $marr (global.get $H1_XMM))))
      (call $l1_mmul (global.get $H1_CPRP)
        (call $h1_m (global.get $H1_PREK) (local.get $s))
        (call $h1_m (local.get $marr) (local.get $s)))
      (local.set $t (i32.add (local.get $s) (i32.const 1)))
      (local.set $j (i32.add (local.get $i) (i32.const 1)))
      (block $dj (loop $lj
        (br_if $dj (i32.ge_u (local.get $j) (local.get $nax)))
        (local.set $sp (call $h1_axslot_a (local.get $a) (local.get $j)))
        (if (i32.or (local.get $cross) (i32.eq (call $h1_fr (local.get $s)) (call $h1_fr (local.get $sp))))
          (then
            (block $dt1 (loop $lt1
              (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sp)))
              (call $h1_mmul_step (global.get $H1_CPRP) (global.get $H1_CPRP)
                (call $h1_m (local.get $xarr) (local.get $t)) (call $h1_ax (local.get $t)))
              (local.set $t (i32.add (local.get $t) (i32.const 1)))
              (br $lt1)))
            (local.set $b (call $h1_m (global.get $H1_CPBUF) (i32.add (i32.shl (local.get $j) (i32.const 1)) (local.get $sgi))))
            (call $l1_mmul (local.get $b) (global.get $H1_CPRP) (call $h1_m (local.get $marr) (local.get $sp)))
            (local.set $u (i32.add (local.get $sp) (i32.const 1)))
            (block $dt2 (loop $lt2
              (br_if $dt2 (i32.ge_u (local.get $u) (local.get $n)))
              (call $h1_mmul_step (local.get $b) (local.get $b)
                (call $h1_m (global.get $H1_XK) (local.get $u)) (call $h1_ax (local.get $u)))
              (local.set $u (i32.add (local.get $u) (i32.const 1)))
              (br $lt2)))))
        (local.set $j (i32.add (local.get $j) (i32.const 1)))
        (br $lj)))
      (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
      (br $lsg)))
    (local.set $j (i32.add (local.get $i) (i32.const 1)))
    (block $dj2 (loop $lj2
      (br_if $dj2 (i32.ge_u (local.get $j) (local.get $nax)))
      (local.set $sp (call $h1_axslot_a (local.get $a) (local.get $j)))
      (if (i32.or (local.get $cross) (i32.eq (call $h1_fr (local.get $s)) (call $h1_fr (local.get $sp))))
        (then
          (call $l1_madd (local.get $dst) (local.get $dst) (call $h1_m (global.get $H1_CPBUF) (i32.shl (local.get $j) (i32.const 1))))
          (call $l1_madd (local.get $dst) (local.get $dst) (call $h1_m (global.get $H1_CPBUF) (i32.add (i32.shl (local.get $j) (i32.const 1)) (i32.const 1))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj2)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; dispatch pol_d2(field, plants) -> $dst
(func $h1_pol_d2 (param $dst i32) (param $field i32) (param $plants i32)
  (local $cross i32)
  (local.set $cross (i32.eqz (i32.and (local.get $plants) (i32.const 8))))
  (if (i32.eqz (local.get $field))
    (then
      (call $h1_phi_d2 (local.get $dst) (local.get $cross))
      (return)))
  (if (i32.and (local.get $plants) (i32.const 1))
    (then
      (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
      (return)))
  (call $h1_contact_pair (local.get $dst) (i32.sub (local.get $field) (i32.const 1)) (local.get $cross)))

;; ---------------------------------------------------------------------------------------------
;; trace helpers: direct tr(A * B) (half the multiplies of full mmul, zero memory stores)

(func $h1_mmul_tr (param $a i32) (param $b i32) (result f64 f64)
  (local $a0r f64) (local $a0i f64) (local $a1r f64) (local $a1i f64)
  (local $a2r f64) (local $a2i f64) (local $a3r f64) (local $a3i f64)
  (local $b0r f64) (local $b0i f64) (local $b1r f64) (local $b1i f64)
  (local $b2r f64) (local $b2i f64) (local $b3r f64) (local $b3i f64)
  (local.set $a0r (f64.load offset=0  (local.get $a)))
  (local.set $a0i (f64.load offset=8  (local.get $a)))
  (local.set $a1r (f64.load offset=16 (local.get $a)))
  (local.set $a1i (f64.load offset=24 (local.get $a)))
  (local.set $a2r (f64.load offset=32 (local.get $a)))
  (local.set $a2i (f64.load offset=40 (local.get $a)))
  (local.set $a3r (f64.load offset=48 (local.get $a)))
  (local.set $a3i (f64.load offset=56 (local.get $a)))
  (local.set $b0r (f64.load offset=0  (local.get $b)))
  (local.set $b0i (f64.load offset=8  (local.get $b)))
  (local.set $b1r (f64.load offset=16 (local.get $b)))
  (local.set $b1i (f64.load offset=24 (local.get $b)))
  (local.set $b2r (f64.load offset=32 (local.get $b)))
  (local.set $b2i (f64.load offset=40 (local.get $b)))
  (local.set $b3r (f64.load offset=48 (local.get $b)))
  (local.set $b3i (f64.load offset=56 (local.get $b)))
  ;; re = c00.re + c11.re
  (f64.add
    (f64.add (f64.sub (f64.mul (local.get $a0r) (local.get $b0r)) (f64.mul (local.get $a0i) (local.get $b0i)))
             (f64.sub (f64.mul (local.get $a1r) (local.get $b2r)) (f64.mul (local.get $a1i) (local.get $b2i))))
    (f64.add (f64.sub (f64.mul (local.get $a2r) (local.get $b1r)) (f64.mul (local.get $a2i) (local.get $b1i)))
             (f64.sub (f64.mul (local.get $a3r) (local.get $b3r)) (f64.mul (local.get $a3i) (local.get $b3i)))))
  ;; im = c00.im + c11.im
  (f64.add
    (f64.add (f64.add (f64.mul (local.get $a0r) (local.get $b0i)) (f64.mul (local.get $a0i) (local.get $b0r)))
             (f64.add (f64.mul (local.get $a1r) (local.get $b2i)) (f64.mul (local.get $a1i) (local.get $b2r))))
    (f64.add (f64.add (f64.mul (local.get $a2r) (local.get $b1i)) (f64.mul (local.get $a2i) (local.get $b1r)))
             (f64.add (f64.mul (local.get $a3r) (local.get $b3i)) (f64.mul (local.get $a3i) (local.get $b3r))))))

;; tr4(a, b, c, d) = (((a b) c) d).tr()
(func $h1_tr4 (param $a i32) (param $b i32) (param $c i32) (param $d i32) (result f64 f64)
  (call $l1_mmul (global.get $H1_T1) (local.get $a) (local.get $b))
  (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1) (local.get $c))
  (call $h1_mmul_tr (global.get $H1_T2) (local.get $d)))

;; ---------------------------------------------------------------------------------------------
;; exports (SPEC_HAND1 section 5)

;; ---------------------------------------------------------------------------------------------
;; stage A2 (SPEC_HAND1_READ.md): the read inside light's loop

;; section 3: G(v) = sum over the list's sub-steps of 1 - cos((2 alpha) v[axis]), from +0.0, in list order
(func $h1_turn_g (param $v i32) (result f64)
  (local $ax i32) (local $t i32) (local $n i32) (local $g f64) (local $s f64) (local $c f64) (local $al f64)
  (local.set $ax (i32.const 0))
  (block $da (loop $la
    (br_if $da (i32.ge_u (local.get $ax) (i32.const 3)))
    (call $l1_sincos (f64.mul (f64.mul (f64.const 2.0) (f64.const 0.5)) (call $h1_v (local.get $v) (local.get $ax))))
    (local.set $c) (local.set $s)
    (f64.store (i32.add (global.get $H1R_CS) (i32.shl (local.get $ax) (i32.const 4))) (local.get $c))
    (call $l1_sincos (f64.mul (f64.mul (f64.const 2.0) (f64.const 1.0)) (call $h1_v (local.get $v) (local.get $ax))))
    (local.set $c) (local.set $s)
    (f64.store offset=8 (i32.add (global.get $H1R_CS) (i32.shl (local.get $ax) (i32.const 4))) (local.get $c))
    (local.set $ax (i32.add (local.get $ax) (i32.const 1)))
    (br $la)))
  (local.set $n (call $h1_n))
  (local.set $g (f64.const 0.0))
  (local.set $t (i32.const 0))
  (block $dt (loop $lt
    (br_if $dt (i32.ge_u (local.get $t) (local.get $n)))
    (local.set $al (call $h1_al (local.get $t)))
    (local.set $c (f64.load (i32.add (global.get $H1R_CS)
      (i32.add (i32.shl (call $h1_ax (local.get $t)) (i32.const 4))
               (i32.shl (f64.eq (local.get $al) (f64.const 1.0)) (i32.const 3))))))
    (local.set $g (f64.add (local.get $g) (f64.sub (f64.const 1.0) (local.get $c))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $lt)))
  (local.get $g))

;; address of a[row][col] in the augmented array
(func $h1r_at (param $row i32) (param $col i32) (result i32)
  (i32.add (global.get $H1R_A)
    (i32.add (i32.mul (local.get $row) (i32.const 160)) (i32.shl (local.get $col) (i32.const 4)))))
(func $h1r_f (param $base i32) (param $i i32) (result f64)
  (f64.load (i32.add (local.get $base) (i32.shl (local.get $i) (i32.const 3)))))

;; section 1 and P-R2b: the read's axis
(func $h1r_axis (param $rplants i32)
  (if (i32.and (local.get $rplants) (i32.const 8))
    (then
      (f64.store offset=0  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=8  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=16 (global.get $H1R_N) (f64.const 1.0)))
    (else
      (f64.store offset=0  (global.get $H1R_N) (f64.const 0x1.bb67ae8584caap-1))
      (f64.store offset=8  (global.get $H1R_N) (f64.const 0.0))
      (f64.store offset=16 (global.get $H1R_N) (f64.const 0x1.0000000000001p-1)))))

;; section 4.2 step 1 and P-R2: P[i][l] = (((1 - eps) * n[i]) * n[l]) + ((i == l) ? eps : +0.0)
(func $h1r_p (param $eps f64) (param $rplants i32)
  (local $i i32) (local $l i32) (local $d f64) (local $x f64)
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $l (i32.const 0))
    (block $dl (loop $ll
      (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
      (local.set $d (f64.const 0.0))
      (if (i32.eq (local.get $i) (local.get $l)) (then (local.set $d (local.get $eps))))
      (if (i32.and (local.get $rplants) (i32.const 4))
        (then (local.set $x (local.get $d)))
        (else
          (local.set $x (f64.add
            (f64.mul (f64.mul (f64.sub (f64.const 1.0) (local.get $eps)) (call $h1r_f (global.get $H1R_N) (local.get $i)))
                     (call $h1r_f (global.get $H1R_N) (local.get $l)))
            (local.get $d)))))
      (f64.store (i32.add (global.get $H1R_P) (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $l)) (i32.const 3)))
        (local.get $x))
      (local.set $l (i32.add (local.get $l) (i32.const 1)))
      (br $ll)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; section 4.2 steps 2 to 4: M[i][j] = ((+0.0 + P[i][0] rz[0][j]) + P[i][1] rz[1][j]) + P[i][2] rz[2][j]
(func $h1r_beat (param $dst i32) (param $phi f64)
  (local $s f64) (local $c f64) (local $i i32) (local $j i32) (local $pi i32)
  (call $l1_sincos (local.get $phi))
  (local.set $c) (local.set $s)
  (f64.store offset=0  (global.get $H1R_RZ) (local.get $c))
  (f64.store offset=8  (global.get $H1R_RZ) (f64.neg (local.get $s)))
  (f64.store offset=16 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=24 (global.get $H1R_RZ) (local.get $s))
  (f64.store offset=32 (global.get $H1R_RZ) (local.get $c))
  (f64.store offset=40 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=48 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=56 (global.get $H1R_RZ) (f64.const 0.0))
  (f64.store offset=64 (global.get $H1R_RZ) (f64.const 1.0))
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $pi (i32.add (global.get $H1R_P) (i32.mul (local.get $i) (i32.const 24))))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 3)))
      (f64.store (i32.add (local.get $dst) (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 3)))
        (f64.add
          (f64.add
            (f64.add (f64.const 0.0)
              (f64.mul (f64.load offset=0 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (local.get $j))))
            (f64.mul (f64.load offset=8 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (i32.add (local.get $j) (i32.const 3)))))
          (f64.mul (f64.load offset=16 (local.get $pi)) (call $h1r_f (global.get $H1R_RZ) (i32.add (local.get $j) (i32.const 6))))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; section 4.1: the pivot rule and the solve on rows 0..r-1, columns 0..r.
;; Pointers walk the rows (160 B) and the entries (16 B); each complex product is $l1_cmul's own two lines written in
;; place, and the reciprocal is $h1_inv's: the same operations in the same order.
(func $h1r_solve (param $r i32)
  (local $c i32) (local $p i32) (local $x i32) (local $row i32)
  (local $pc i32) (local $co i32) (local $a i32) (local $b i32) (local $end i32) (local $rp i32)
  (local $np f64) (local $nx f64) (local $tr f64) (local $ti f64)
  (local $dr f64) (local $di f64) (local $fr f64) (local $fi f64) (local $n f64)
  (local.set $c (i32.const 0))
  (block $dc (loop $lc
    (br_if $dc (i32.ge_u (local.get $c) (local.get $r)))
    (local.set $pc (i32.add (global.get $H1R_A) (i32.mul (local.get $c) (i32.const 160))))
    (local.set $co (i32.shl (local.get $c) (i32.const 4)))
    (local.set $end (i32.add (local.get $pc) (i32.shl (i32.add (local.get $r) (i32.const 1)) (i32.const 4))))
    ;; 1. the pivot: the later row wins unless the held one is strictly larger
    (local.set $p (local.get $c))
    (local.set $a (i32.add (local.get $pc) (local.get $co)))
    (local.set $np (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $a)))
                            (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $a)))))
    (local.set $x (i32.add (local.get $c) (i32.const 1)))
    (block $dx (loop $lx
      (br_if $dx (i32.ge_u (local.get $x) (local.get $r)))
      (local.set $a (i32.add (local.get $a) (i32.const 160)))
      (local.set $nx (f64.add (f64.mul (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $a)))
                              (f64.mul (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $a)))))
      (if (i32.eqz (f64.gt (local.get $np) (local.get $nx)))
        (then (local.set $p (local.get $x)) (local.set $np (local.get $nx))))
      (local.set $x (i32.add (local.get $x) (i32.const 1)))
      (br $lx)))
    ;; 2. rows c and p exchange
    (if (i32.ne (local.get $p) (local.get $c))
      (then
        (local.set $a (local.get $pc))
        (local.set $b (i32.add (global.get $H1R_A) (i32.mul (local.get $p) (i32.const 160))))
        (block $ds (loop $ls
          (br_if $ds (i32.ge_u (local.get $a) (local.get $end)))
          (local.set $tr (f64.load offset=0 (local.get $a)))
          (local.set $ti (f64.load offset=8 (local.get $a)))
          (f64.store offset=0 (local.get $a) (f64.load offset=0 (local.get $b)))
          (f64.store offset=8 (local.get $a) (f64.load offset=8 (local.get $b)))
          (f64.store offset=0 (local.get $b) (local.get $tr))
          (f64.store offset=8 (local.get $b) (local.get $ti))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (local.set $b (i32.add (local.get $b) (i32.const 16)))
          (br $ls)))))
    ;; 3. d = inv(a[c][c])
    (local.set $a (i32.add (local.get $pc) (local.get $co)))
    (local.set $tr (f64.load offset=0 (local.get $a)))
    (local.set $ti (f64.load offset=8 (local.get $a)))
    (local.set $n (f64.add (f64.mul (local.get $tr) (local.get $tr)) (f64.mul (local.get $ti) (local.get $ti))))
    (local.set $dr (f64.div (local.get $tr) (local.get $n)))
    (local.set $di (f64.div (f64.neg (local.get $ti)) (local.get $n)))
    ;; 4. a[c][l] = a[c][l] * d
    (block $dn (loop $ln
      (br_if $dn (i32.ge_u (local.get $a) (local.get $end)))
      (local.set $tr (f64.load offset=0 (local.get $a)))
      (local.set $ti (f64.load offset=8 (local.get $a)))
      (f64.store offset=0 (local.get $a)
        (f64.sub (f64.mul (local.get $tr) (local.get $dr)) (f64.mul (local.get $ti) (local.get $di))))
      (f64.store offset=8 (local.get $a)
        (f64.add (f64.mul (local.get $tr) (local.get $di)) (f64.mul (local.get $ti) (local.get $dr))))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (br $ln)))
    ;; 5. every other row: a[row][l] = a[row][l] - (f * a[c][l])
    (local.set $row (i32.const 0))
    (local.set $rp (global.get $H1R_A))
    (block $dr_ (loop $lr_
      (br_if $dr_ (i32.ge_u (local.get $row) (local.get $r)))
      (if (i32.ne (local.get $row) (local.get $c))
        (then
          (local.set $a (i32.add (local.get $rp) (local.get $co)))
          (local.set $fr (f64.load offset=0 (local.get $a)))
          (local.set $fi (f64.load offset=8 (local.get $a)))
          (local.set $b (i32.add (local.get $pc) (local.get $co)))
          (block $de (loop $le
            (br_if $de (i32.ge_u (local.get $b) (local.get $end)))
            (local.set $tr (f64.load offset=0 (local.get $b)))
            (local.set $ti (f64.load offset=8 (local.get $b)))
            (f64.store offset=0 (local.get $a)
              (f64.sub (f64.load offset=0 (local.get $a))
                (f64.sub (f64.mul (local.get $fr) (local.get $tr)) (f64.mul (local.get $fi) (local.get $ti)))))
            (f64.store offset=8 (local.get $a)
              (f64.sub (f64.load offset=8 (local.get $a))
                (f64.add (f64.mul (local.get $fr) (local.get $ti)) (f64.mul (local.get $fi) (local.get $tr)))))
            (local.set $a (i32.add (local.get $a) (i32.const 16)))
            (local.set $b (i32.add (local.get $b) (i32.const 16)))
            (br $le)))))
      (local.set $rp (i32.add (local.get $rp) (i32.const 160)))
      (local.set $row (i32.add (local.get $row) (i32.const 1)))
      (br $lr_)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br $lc))))

;; section 4.3: weight 0, two things read apart (the axis and P are already set)
(func $h1r_pair (param $phi1 f64) (param $phi2 f64) (param $zre f64) (param $zim f64) (result f64 f64)
  (local $i i32) (local $j i32) (local $l i32) (local $m i32) (local $a i32)
  (local $s f64) (local $vr f64) (local $vi f64) (local $w f64) (local $sr f64) (local $si f64)
  (call $h1r_beat (global.get $H1R_M1) (local.get $phi1))
  (call $h1r_beat (global.get $H1R_M2) (local.get $phi2))
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 3)))
      ;; a walks row 3 i + j from column 0 to column 8, then column 9
      (local.set $a (i32.add (global.get $H1R_A)
        (i32.mul (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 160))))
      (local.set $l (i32.const 0))
      (block $dl (loop $ll
        (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
        (local.set $w (f64.neg (f64.load (i32.add (global.get $H1R_M1)
          (i32.shl (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $l)) (i32.const 3))))))
        (local.set $m (i32.const 0))
        (block $dm (loop $lm
          (br_if $dm (i32.ge_u (local.get $m) (i32.const 3)))
          (local.set $s (f64.mul (local.get $w)
            (f64.load (i32.add (global.get $H1R_M2)
              (i32.shl (i32.add (i32.mul (local.get $j) (i32.const 3)) (local.get $m)) (i32.const 3))))))
          (local.set $vr (f64.mul (local.get $zre) (local.get $s)))
          (local.set $vi (f64.mul (local.get $zim) (local.get $s)))
          (if (i32.and (i32.eq (local.get $i) (local.get $l)) (i32.eq (local.get $j) (local.get $m)))
            (then
              (local.set $vr (f64.add (f64.const 1.0) (local.get $vr)))
              (local.set $vi (f64.add (f64.const 0.0) (local.get $vi)))))
          (f64.store offset=0 (local.get $a) (local.get $vr))
          (f64.store offset=8 (local.get $a) (local.get $vi))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (local.set $m (i32.add (local.get $m) (i32.const 1)))
          (br $lm)))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (f64.store offset=0 (local.get $a)
        (f64.mul (call $h1r_f (global.get $H1R_N) (local.get $i)) (call $h1r_f (global.get $H1R_N) (local.get $j))))
      (f64.store offset=8 (local.get $a) (f64.const 0.0))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (call $h1r_solve (i32.const 9))
  (local.set $sr (f64.const 0.0))
  (local.set $si (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $ei (loop $fi
    (br_if $ei (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (block $ej (loop $fj
      (br_if $ej (i32.ge_u (local.get $j) (i32.const 3)))
      (local.set $w (f64.mul (call $h1r_f (global.get $H1R_N) (local.get $i)) (call $h1r_f (global.get $H1R_N) (local.get $j))))
      (local.set $a (call $h1r_at (i32.add (i32.mul (local.get $i) (i32.const 3)) (local.get $j)) (i32.const 9)))
      (local.set $sr (f64.add (local.get $sr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $w))))
      (local.set $si (f64.add (local.get $si) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $w))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $fj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $fi)))
  (local.get $sr) (local.get $si))

;; section 4.4: weight 1, one line read once a beat (the axis and P are already set).
;; T and Mm are 4 x 4 complex (row 64 B, entry 16 B); the array's rows are 160 B. Addresses are formed in place.
(func $h1r_line (param $phip f64) (param $phih f64) (param $zre f64) (param $zim f64) (result f64 f64)
  (local $pb f64) (local $d f64) (local $s f64) (local $c f64) (local $sd f64) (local $cd f64)
  (local $i i32) (local $j i32) (local $l i32) (local $a i32) (local $b i32) (local $tj i32) (local $pi i32)
  (local $vr f64) (local $vi f64) (local $pe f64) (local $sr f64) (local $si f64) (local $w f64)
  (local $mr f64) (local $mi f64)
  (local.set $pb (f64.mul (f64.const 0.5) (f64.add (local.get $phip) (local.get $phih))))
  (local.set $d  (f64.mul (f64.const 0.5) (f64.sub (local.get $phip) (local.get $phih))))
  (call $l1_sincos (local.get $pb))
  (local.set $c) (local.set $s)
  (call $l1_sincos (local.get $d))
  (local.set $cd) (local.set $sd)
  ;; T, all zero but eight entries
  (local.set $i (i32.const 0))
  (block $dz (loop $lz
    (br_if $dz (i32.ge_u (local.get $i) (i32.const 256)))
    (f64.store (i32.add (global.get $H1R_T) (local.get $i)) (f64.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br $lz)))
  (f64.store offset=0   (global.get $H1R_T) (local.get $cd))           ;; T[0][0].re
  (f64.store offset=56  (global.get $H1R_T) (f64.neg (local.get $sd))) ;; T[0][3].im
  (f64.store offset=80  (global.get $H1R_T) (local.get $c))            ;; T[1][1].re
  (f64.store offset=96  (global.get $H1R_T) (f64.neg (local.get $s)))  ;; T[1][2].re
  (f64.store offset=144 (global.get $H1R_T) (local.get $s))            ;; T[2][1].re
  (f64.store offset=160 (global.get $H1R_T) (local.get $c))            ;; T[2][2].re
  (f64.store offset=200 (global.get $H1R_T) (f64.neg (local.get $sd))) ;; T[3][0].im
  (f64.store offset=240 (global.get $H1R_T) (local.get $cd))           ;; T[3][3].re
  ;; Mm: row 0 is T's; rows 1..3 are the read on T's rows 1..3
  (local.set $j (i32.const 0))
  (block $dj (loop $lj
    (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
    (local.set $tj (i32.add (global.get $H1R_T) (i32.shl (local.get $j) (i32.const 4))))   ;; T[0][j]
    (local.set $b (i32.add (global.get $H1R_MM) (i32.shl (local.get $j) (i32.const 4))))   ;; Mm[0][j]
    (f64.store offset=0 (local.get $b) (f64.load offset=0 (local.get $tj)))
    (f64.store offset=8 (local.get $b) (f64.load offset=8 (local.get $tj)))
    (local.set $i (i32.const 0))
    (local.set $pi (global.get $H1R_P))
    (block $di (loop $li
      (br_if $di (i32.ge_u (local.get $i) (i32.const 3)))
      (local.set $vr (f64.const 0.0))
      (local.set $vi (f64.const 0.0))
      (local.set $l (i32.const 0))
      (local.set $a (local.get $tj))
      (block $dl (loop $ll
        (br_if $dl (i32.ge_u (local.get $l) (i32.const 3)))
        (local.set $a (i32.add (local.get $a) (i32.const 64)))                              ;; T[1 + l][j]
        (local.set $pe (f64.load (i32.add (local.get $pi) (i32.shl (local.get $l) (i32.const 3)))))
        (local.set $vr (f64.add (local.get $vr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $pe))))
        (local.set $vi (f64.add (local.get $vi) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $pe))))
        (local.set $l (i32.add (local.get $l) (i32.const 1)))
        (br $ll)))
      (local.set $b (i32.add (local.get $b) (i32.const 64)))                                ;; Mm[1 + i][j]
      (f64.store offset=0 (local.get $b) (local.get $vr))
      (f64.store offset=8 (local.get $b) (local.get $vi))
      (local.set $pi (i32.add (local.get $pi) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $li)))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br $lj)))
  ;; a = 1 - z Mm, with the right-hand side (0, n)
  (local.set $i (i32.const 0))
  (local.set $b (global.get $H1R_MM))
  (block $ei (loop $fi
    (br_if $ei (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $a (i32.add (global.get $H1R_A) (i32.mul (local.get $i) (i32.const 160))))
    (local.set $j (i32.const 0))
    (block $ej (loop $fj
      (br_if $ej (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $mr (f64.load offset=0 (local.get $b)))
      (local.set $mi (f64.load offset=8 (local.get $b)))
      (local.set $vr (f64.sub (f64.mul (local.get $zre) (local.get $mr)) (f64.mul (local.get $zim) (local.get $mi))))
      (local.set $vi (f64.add (f64.mul (local.get $zre) (local.get $mi)) (f64.mul (local.get $zim) (local.get $mr))))
      (if (i32.eq (local.get $i) (local.get $j))
        (then (f64.store offset=0 (local.get $a) (f64.sub (f64.const 1.0) (local.get $vr))))
        (else (f64.store offset=0 (local.get $a) (f64.sub (f64.const 0.0) (local.get $vr)))))
      (f64.store offset=8 (local.get $a) (f64.sub (f64.const 0.0) (local.get $vi)))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (local.set $b (i32.add (local.get $b) (i32.const 16)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $fj)))
    (if (i32.eqz (local.get $i))
      (then (f64.store offset=0 (local.get $a) (f64.const 0.0)))
      (else (f64.store offset=0 (local.get $a)
        (f64.load (i32.add (global.get $H1R_N) (i32.shl (i32.sub (local.get $i) (i32.const 1)) (i32.const 3)))))))
    (f64.store offset=8 (local.get $a) (f64.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $fi)))
  (if (f64.eq (local.get $sd) (f64.const 0.0))
    (then
      (f64.store offset=0 (global.get $H1R_A) (f64.const 1.0))
      (f64.store offset=8 (global.get $H1R_A) (f64.const 0.0))))
  (call $h1r_solve (i32.const 4))
  (local.set $sr (f64.const 0.0))
  (local.set $si (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $gi (loop $hi
    (br_if $gi (i32.ge_u (local.get $i) (i32.const 3)))
    (local.set $w (f64.load (i32.add (global.get $H1R_N) (i32.shl (local.get $i) (i32.const 3)))))
    ;; a[1 + i][4]
    (local.set $a (i32.add (global.get $H1R_A) (i32.add (i32.mul (i32.add (local.get $i) (i32.const 1)) (i32.const 160)) (i32.const 64))))
    (local.set $sr (f64.add (local.get $sr) (f64.mul (f64.load offset=0 (local.get $a)) (local.get $w))))
    (local.set $si (f64.add (local.get $si) (f64.mul (f64.load offset=8 (local.get $a)) (local.get $w))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $hi)))
  (local.get $sr) (local.get $si))

;; the pair's sum by weight, with P-R1: phih is the hole's turn, phip the particle's
(func $h1r_sum (param $phih f64) (param $phip f64) (param $eps f64) (param $zre f64) (param $zim f64)
               (param $weight i32) (param $rplants i32) (result f64 f64)
  (local $sr f64) (local $si f64)
  (call $h1r_axis (local.get $rplants))
  (call $h1r_p (local.get $eps) (local.get $rplants))
  (if (i32.eqz (local.get $weight))
    (then
      (call $h1r_pair (local.get $phih) (local.get $phip) (local.get $zre) (local.get $zim))
      (local.set $si) (local.set $sr)
      (if (i32.and (local.get $rplants) (i32.const 1))
        (then (local.set $sr (f64.sub (local.get $sr) (f64.const 0.0199))))))
    (else
      (call $h1r_line (local.get $phip) (local.get $phih) (local.get $zre) (local.get $zim))
      (local.set $si) (local.set $sr)
      (if (i32.and (local.get $rplants) (i32.const 1))
        (then (local.set $sr (f64.sub (local.get $sr) (f64.const 0.01)))))))
  (local.get $sr) (local.get $si))

;; the end of both exports: a value that is not finite is stored as zeros with return 2
(func $h1r_finish (param $re f64) (param $im f64) (result i32)
  (if (i32.and (f64.eq (f64.sub (local.get $re) (local.get $re)) (f64.const 0.0))
               (f64.eq (f64.sub (local.get $im) (local.get $im)) (f64.const 0.0)))
    (then
      (f64.store offset=0 (global.get $H1_OUT) (local.get $re))
      (f64.store offset=8 (global.get $H1_OUT) (local.get $im))
      (i32.store offset=4 (global.get $H1_STATUS) (i32.const 1))
      (return (i32.const 1))))
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 2))
  (i32.const 2))

(func $h1_refuse (result i32)
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=0 (global.get $H1_STATUS)
    (i32.add (i32.load offset=0 (global.get $H1_STATUS)) (i32.const 1)))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 0))
  (i32.const 0))

(func (export "h1_init")
  (local $i i32)
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (i32.const 64)))
    (i64.store (i32.add (global.get $H1_IN) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br $l)))
  (f64.store offset=0 (global.get $H1_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H1_OUT) (f64.const 0.0))
  (i32.store offset=0 (global.get $H1_STATUS) (i32.const 0))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 0))
  (i32.store offset=16 (global.get $H1_META) (i32.const -1))
  (i32.store offset=20 (global.get $H1_META) (i32.const 0))
  (i64.store offset=0  (global.get $H1_RD) (i64.const 0))
  (i64.store offset=8  (global.get $H1_RD) (i64.const 0))
  (i64.store offset=16 (global.get $H1_RD) (i64.const 0))
  (call $h1_consts))

(func (export "h1_in_ptr") (result i32) (global.get $H1_IN))
(func (export "h1_out_ptr") (result i32) (global.get $H1_OUT))
(func (export "h1_refusals") (result i32) (i32.load offset=0 (global.get $H1_STATUS)))

(func $h1_eval_impl (result i32)
  (local $list_id i32) (local $field i32) (local $plants i32)
  (local $q0 f64) (local $q1 f64) (local $q2 f64)
  (local $k0 f64) (local $k1 f64) (local $k2 f64)
  (local $n i32) (local $sgi i32) (local $sg f64)
  (local $qs0 f64) (local $qs1 f64) (local $qs2 f64)
  (local $kq0 f64) (local $kq1 f64) (local $kq2 f64)
  (local $b20 f64) (local $b21 f64) (local $b22 f64)
  (local $totr f64) (local $toti f64) (local $pffr f64) (local $pffi f64)
  (local $b0llr f64) (local $b0lli f64) (local $bqlur f64) (local $bqlui f64)
  (local $bqllr f64) (local $bqlli f64)
  (local $xr f64) (local $xi f64) (local $yr f64) (local $yi f64) (local $zr f64) (local $zi f64)
  (local $t2r f64) (local $t2i f64) (local $t3r f64) (local $t3i f64)
  (local $xarr i32) (local $pre_kq i32) (local $pre_back i32)
  (local $va i32) (local $drop7 i32) (local $mid f64)
  (local $rd i32) (local $phi0 f64) (local $phiq f64) (local $ir f64) (local $ii f64)

  ;; load input block
  (local.set $list_id (i32.load offset=0 (global.get $H1_IN)))
  (local.set $field   (i32.load offset=4 (global.get $H1_IN)))
  (local.set $plants  (i32.load offset=8 (global.get $H1_IN)))
  (local.set $q0 (f64.load offset=16 (global.get $H1_IN)))
  (local.set $q1 (f64.load offset=24 (global.get $H1_IN)))
  (local.set $q2 (f64.load offset=32 (global.get $H1_IN)))
  (local.set $k0 (f64.load offset=40 (global.get $H1_IN)))
  (local.set $k1 (f64.load offset=48 (global.get $H1_IN)))
  (local.set $k2 (f64.load offset=56 (global.get $H1_IN)))

  ;; validate
  (if (i32.or (i32.or (i32.gt_u (local.get $list_id) (i32.const 4))
                      (i32.gt_u (local.get $field) (i32.const 3)))
              (i32.ne (i32.and (local.get $plants) (i32.const -16)) (i32.const 0)))
    (then (return (call $h1_refuse))))
  (if (i32.eqz
        (i32.and
          (i32.and (i32.and (f64.lt (f64.abs (local.get $q0)) (f64.const 32.0))
                            (f64.lt (f64.abs (local.get $q1)) (f64.const 32.0)))
                   (f64.lt (f64.abs (local.get $q2)) (f64.const 32.0)))
          (i32.and (i32.and (f64.lt (f64.abs (local.get $k0)) (f64.const 32.0))
                            (f64.lt (f64.abs (local.get $k1)) (f64.const 32.0)))
                   (f64.lt (f64.abs (local.get $k2)) (f64.const 32.0)))))
    (then (return (call $h1_refuse))))

  ;; lazy init constants and cached list
  (if (i32.eqz (i32.load offset=12 (global.get $H1_META)))
    (then (call $h1_consts)))
  (if (i32.ne (i32.load offset=16 (global.get $H1_META)) (local.get $list_id))
    (then (call $h1_load_list (local.get $list_id))))
  (local.set $n (call $h1_n))

  ;; store k, q
  (call $h1_vset (global.get $H1_VQ) (local.get $q0) (local.get $q1) (local.get $q2))
  (call $h1_vset (global.get $H1_VK) (local.get $k0) (local.get $k1) (local.get $k2))

  ;; precompute XK (6 sincos), PREK, XKP (2 sincos when q along 1 axis), PRE_XKP, XKM (2 sincos), PRE_XKM
  (call $h1_fill_sc (global.get $H1_SC_K) (global.get $H1_VK) (i32.const 0) (i32.const 0))
  (call $h1_expand_sc (global.get $H1_XK) (global.get $H1_SC_K))
  (call $h1_prefixes (global.get $H1_PREK) (global.get $H1_XK))

  (call $h1_vset (global.get $H1_VKQ2)
    (f64.add (local.get $k0) (f64.mul (f64.const 1.0) (local.get $q0)))
    (f64.add (local.get $k1) (f64.mul (f64.const 1.0) (local.get $q1)))
    (f64.add (local.get $k2) (f64.mul (f64.const 1.0) (local.get $q2))))
  (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
  (call $h1_expand_sc (global.get $H1_XKP) (global.get $H1_SC_TMP))
  (call $h1_prefixes (global.get $H1_PRE_XKP) (global.get $H1_XKP))

  (call $h1_vset (global.get $H1_VKQ2)
    (f64.add (local.get $k0) (f64.mul (f64.const -1.0) (local.get $q0)))
    (f64.add (local.get $k1) (f64.mul (f64.const -1.0) (local.get $q1)))
    (f64.add (local.get $k2) (f64.mul (f64.const -1.0) (local.get $q2))))
  (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
  (call $h1_expand_sc (global.get $H1_XKM) (global.get $H1_SC_TMP))
  (call $h1_prefixes (global.get $H1_PRE_XKM) (global.get $H1_XKM))

  ;; if link field, precompute SUFK once for out
  (if (i32.ne (local.get $field) (i32.const 0))
    (then
      (call $h1_suffixes (global.get $H1_SUFK) (global.get $H1_XK))
      (local.set $va (i32.sub (local.get $field) (i32.const 1)))
      (if (i32.and (local.get $plants) (i32.const 4))
        (then (local.set $va (i32.rem_u (i32.add (local.get $va) (i32.const 1)) (i32.const 3)))))
      (local.set $drop7 (i32.ne (i32.and (local.get $plants) (i32.const 2)) (i32.const 0)))))

  ;; 1. b0 = band_l(k) from PREK[n] = walk_matrix(k)
  (call $h1_band
    (call $h1_m (global.get $H1_PREK) (local.get $n))
    (global.get $H1_B0_PU) (global.get $H1_B0_PL)
    (global.get $H1_B0_LU) (global.get $H1_B0_LL))
  (local.set $b0llr (f64.load offset=0 (global.get $H1_B0_LL)))
  (local.set $b0lli (f64.load offset=8 (global.get $H1_B0_LL)))

  ;; stage A2: with the read on, phi0 = delta * G(k)
  (local.set $rd (i32.load offset=20 (global.get $H1_META)))
  (if (local.get $rd)
    (then (local.set $phi0 (f64.mul (f64.load offset=0 (global.get $H1_RD)) (call $h1_turn_g (global.get $H1_VK))))))

  ;; 2-3. d2 = pol_d2(field, q, k, plants); tot = (b0.pl * d2).tr()
  (call $h1_pol_d2 (global.get $H1_D2) (local.get $field) (local.get $plants))
  (call $h1_mmul_tr (global.get $H1_B0_PL) (global.get $H1_D2))
  (local.set $toti) (local.set $totr)
  (local.set $pffr (f64.const 0.0))
  (local.set $pffi (f64.const 0.0))

  ;; 5. loop sg in [+1.0, -1.0]
  (local.set $sgi (i32.const 0))
  (block $dsg (loop $lsg
    (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
    (if (i32.eqz (local.get $sgi))
      (then
        (local.set $sg (f64.const 1.0))
        (local.set $xarr (global.get $H1_XKP))
        (local.set $pre_kq (global.get $H1_PRE_XKP)))
      (else
        (local.set $sg (f64.const -1.0))
        (local.set $xarr (global.get $H1_XKM))
        (local.set $pre_kq (global.get $H1_PRE_XKM))))
    (local.set $qs0 (f64.mul (local.get $sg) (local.get $q0)))
    (local.set $qs1 (f64.mul (local.get $sg) (local.get $q1)))
    (local.set $qs2 (f64.mul (local.get $sg) (local.get $q2)))
    (local.set $kq0 (f64.add (local.get $k0) (local.get $qs0)))
    (local.set $kq1 (f64.add (local.get $k1) (local.get $qs1)))
    (local.set $kq2 (f64.add (local.get $k2) (local.get $qs2)))
    (call $h1_vset (global.get $H1_VQS) (local.get $qs0) (local.get $qs1) (local.get $qs2))
    (call $h1_vset (global.get $H1_VNQS) (f64.neg (local.get $qs0)) (f64.neg (local.get $qs1)) (f64.neg (local.get $qs2)))
    (call $h1_vset (global.get $H1_VKQ) (local.get $kq0) (local.get $kq1) (local.get $kq2))

    ;; bq = band_l(kq) directly from pre_kq[n] = walk_matrix(kq)
    (call $h1_band
      (call $h1_m (local.get $pre_kq) (local.get $n))
      (global.get $H1_BQ_PU) (global.get $H1_BQ_PL)
      (global.get $H1_BQ_LU) (global.get $H1_BQ_LL))
    (local.set $bqlur (f64.load offset=0 (global.get $H1_BQ_LU)))
    (local.set $bqlui (f64.load offset=8 (global.get $H1_BQ_LU)))
    (local.set $bqllr (f64.load offset=0 (global.get $H1_BQ_LL)))
    (local.set $bqlli (f64.load offset=8 (global.get $H1_BQ_LL)))

    ;; prepare pre_back for kq + (-qs): reuse PREK if bit-equal to k on all 3 axes!
    (local.set $b20 (f64.add (local.get $kq0) (f64.neg (local.get $qs0))))
    (local.set $b21 (f64.add (local.get $kq1) (f64.neg (local.get $qs1))))
    (local.set $b22 (f64.add (local.get $kq2) (f64.neg (local.get $qs2))))
    (if (i32.and
          (i32.and (i64.eq (i64.reinterpret_f64 (local.get $b20)) (i64.reinterpret_f64 (local.get $k0)))
                   (i64.eq (i64.reinterpret_f64 (local.get $b21)) (i64.reinterpret_f64 (local.get $k1))))
          (i64.eq (i64.reinterpret_f64 (local.get $b22)) (i64.reinterpret_f64 (local.get $k2))))
      (then
        (local.set $pre_back (global.get $H1_PREK)))
      (else
        (call $h1_vset (global.get $H1_VKQ2) (local.get $b20) (local.get $b21) (local.get $b22))
        (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (global.get $H1_VK) (global.get $H1_SC_K))
        (call $h1_expand_sc (global.get $H1_XKQ) (global.get $H1_SC_TMP))
        (call $h1_prefixes (global.get $H1_PRE) (global.get $H1_XKQ))
        (local.set $pre_back (global.get $H1_PRE))))

    ;; out = pol_v1(field, qs, k, plants); back = pol_v1(field, -qs, kq, plants)
    (if (i32.eqz (local.get $field))
      (then
        (call $h1_phi_v1_fast (global.get $H1_MOUT)  (local.get $pre_kq)   (global.get $H1_XK) (call $h1_m (global.get $H1_PREK) (local.get $n)))
        (call $h1_phi_v1_fast (global.get $H1_MBACK) (local.get $pre_back) (local.get $xarr)    (call $h1_m (local.get $pre_kq) (local.get $n))))
      (else
        ;; out: mid = k[va] + 0.5 * qs[va]
        (local.set $mid (f64.add (call $h1_v (global.get $H1_VK) (local.get $va))
                                 (f64.mul (f64.const 0.5) (call $h1_v (global.get $H1_VQS) (local.get $va)))))
        (call $h1_link_v1_fast (global.get $H1_MOUT) (local.get $va)
          (local.get $pre_kq) (global.get $H1_SUFK) (local.get $mid) (local.get $drop7))
        ;; back: build SUF of xarr, mid = kq[va] + 0.5 * (-qs[va])
        (call $h1_suffixes (global.get $H1_SUF) (local.get $xarr))
        (local.set $mid (f64.add (call $h1_v (global.get $H1_VKQ) (local.get $va))
                                 (f64.mul (f64.const 0.5) (call $h1_v (global.get $H1_VNQS) (local.get $va)))))
        (call $h1_link_v1_fast (global.get $H1_MBACK) (local.get $va)
          (local.get $pre_back) (global.get $H1_SUF) (local.get $mid) (local.get $drop7))))

    ;; tot = tot + tr4(b0.pl, back, bq.pu, out) * inv(b0.ll - bq.lu)
    (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PU) (global.get $H1_MOUT))
    (local.set $xi) (local.set $xr)
    (if (local.get $rd)
      (then
        ;; stage A2: tot = tot + ((tr4 * S) * inv(b0.ll)), S the pair's sum at z = bq.lu * inv(b0.ll)
        (if (i32.and (i32.load offset=20 (global.get $H1_RD)) (i32.const 2))
          (then (local.set $phiq (local.get $phi0)))
          (else (local.set $phiq (f64.mul (f64.load offset=0 (global.get $H1_RD)) (call $h1_turn_g (global.get $H1_VKQ))))))
        (call $h1_inv (local.get $b0llr) (local.get $b0lli))
        (local.set $ii) (local.set $ir)
        (call $l1_cmul (local.get $bqlur) (local.get $bqlui) (local.get $ir) (local.get $ii))
        (local.set $yi) (local.set $yr)
        (call $h1r_sum (local.get $phi0) (local.get $phiq) (f64.load offset=8 (global.get $H1_RD))
          (local.get $yr) (local.get $yi)
          (i32.load offset=16 (global.get $H1_RD)) (i32.load offset=20 (global.get $H1_RD)))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $yr) (local.get $yi) (local.get $ir) (local.get $ii))
        (local.set $zi) (local.set $zr))
      (else
        (call $h1_inv (f64.sub (local.get $b0llr) (local.get $bqlur)) (f64.sub (local.get $b0lli) (local.get $bqlui)))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $zi) (local.set $zr)))
    (local.set $totr (f64.add (local.get $totr) (local.get $zr)))
    (local.set $toti (f64.add (local.get $toti) (local.get $zi)))

    ;; if sg > 0.0: pff = tr4(b0.pl, back, bq.pl, out) * inv(b0.ll * bq.ll)
    (if (i32.eqz (local.get $sgi))
      (then
        (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PL) (global.get $H1_MOUT))
        (local.set $xi) (local.set $xr)
        (call $l1_cmul (local.get $b0llr) (local.get $b0lli) (local.get $bqllr) (local.get $bqlli))
        (local.set $yi) (local.set $yr)
        (call $h1_inv (local.get $yr) (local.get $yi))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $pffi) (local.set $pffr)))

    (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
    (br $lsg)))

  ;; 6. r = ((C::I * inv(b0.ll)) * tot) - (C::I * pff)
  (call $h1_inv (local.get $b0llr) (local.get $b0lli))
  (local.set $xi) (local.set $xr)
  (call $l1_cmul (f64.const 0.0) (f64.const 1.0) (local.get $xr) (local.get $xi))
  (local.set $yi) (local.set $yr)
  (call $l1_cmul (local.get $yr) (local.get $yi) (local.get $totr) (local.get $toti))
  (local.set $t2i) (local.set $t2r)
  (call $l1_cmul (f64.const 0.0) (f64.const 1.0) (local.get $pffr) (local.get $pffi))
  (local.set $t3i) (local.set $t3r)
  (f64.store offset=0 (global.get $H1_OUT) (f64.sub (local.get $t2r) (local.get $t3r)))
  (f64.store offset=8 (global.get $H1_OUT) (f64.sub (local.get $t2i) (local.get $t3i)))
  (i32.store offset=4 (global.get $H1_STATUS) (i32.const 1))
  (i32.const 1))

(func (export "h1_eval") (result i32)
  (call $h1_eval_impl))

(func (export "h1_eval_args")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (result i32)
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
  (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
  (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
  (call $h1_eval_impl))

(func (export "h1_pair_sum")
  (param $phi1 f64) (param $phi2 f64) (param $eps f64) (param $zre f64) (param $zim f64)
  (param $weight i32) (param $rplants i32)
  (result i32)
  (local $sr f64) (local $si f64)
  (if (i32.eqz
        (i32.and
          (i32.and (i32.and (f64.lt (f64.abs (local.get $phi1)) (f64.const 64.0))
                            (f64.lt (f64.abs (local.get $phi2)) (f64.const 64.0)))
                   (i32.and (f64.ge (local.get $eps) (f64.const 0.0))
                            (f64.le (local.get $eps) (f64.const 1.0))))
          (i32.and (i32.and (f64.lt (f64.abs (local.get $zre)) (f64.const 4.0))
                            (f64.lt (f64.abs (local.get $zim)) (f64.const 4.0)))
                   (i32.and (i32.le_u (local.get $weight) (i32.const 1))
                            (i32.eqz (i32.and (local.get $rplants) (i32.const -16)))))))
    (then (return (call $h1_refuse))))
  (call $h1r_sum (local.get $phi1) (local.get $phi2) (local.get $eps) (local.get $zre) (local.get $zim)
    (local.get $weight) (local.get $rplants))
  (local.set $si) (local.set $sr)
  (call $h1r_finish (local.get $sr) (local.get $si)))

(func (export "h1_read_eval_args")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (param $delta f64) (param $eps f64) (param $weight i32) (param $rplants i32)
  (result i32)
  (local $rc i32)
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
  (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
  (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
  (f64.store offset=0  (global.get $H1_RD) (local.get $delta))
  (f64.store offset=8  (global.get $H1_RD) (local.get $eps))
  (i32.store offset=16 (global.get $H1_RD) (local.get $weight))
  (i32.store offset=20 (global.get $H1_RD) (local.get $rplants))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (i32.and (f64.lt (f64.abs (local.get $q0)) (f64.const 16.0))
                              (f64.lt (f64.abs (local.get $q1)) (f64.const 16.0)))
                     (f64.lt (f64.abs (local.get $q2)) (f64.const 16.0)))
            (i32.and (i32.and (f64.lt (f64.abs (local.get $k0)) (f64.const 16.0))
                              (f64.lt (f64.abs (local.get $k1)) (f64.const 16.0)))
                     (f64.lt (f64.abs (local.get $k2)) (f64.const 16.0))))
          (i32.and
            (i32.and (f64.le (f64.abs (local.get $delta)) (f64.const 2.0))
                     (i32.and (f64.ge (local.get $eps) (f64.const 0.0))
                              (f64.le (local.get $eps) (f64.const 1.0))))
            (i32.and (i32.le_u (local.get $weight) (i32.const 1))
                     (i32.eqz (i32.and (local.get $rplants) (i32.const -16)))))))
    (then (return (call $h1_refuse))))
  (i32.store offset=20 (global.get $H1_META) (i32.const 1))
  (local.set $rc (call $h1_eval_impl))
  (i32.store offset=20 (global.get $H1_META) (i32.const 0))
  (if (i32.eqz (local.get $rc)) (then (return (i32.const 0))))
  (call $h1r_finish (f64.load offset=0 (global.get $H1_OUT)) (f64.load offset=8 (global.get $H1_OUT))))

;; 4x4x4 Gauss-Legendre rule over box (c0,c1,c2) +/- (h0,h1,h2) in exact SPEC_HAND1_DRIVE.md order.
;; Writes (r0, r1) to H1_OUT; returns 1 on success, 0 on refusal/non-finite.
(func (export "h1_eval_box64")
  (param $list_id i32) (param $field i32) (param $plants i32)
  (param $q0 f64) (param $q1 f64) (param $q2 f64)
  (param $c0 f64) (param $c1 f64) (param $c2 f64)
  (param $h0 f64) (param $h1 f64) (param $h2 f64)
  (result i32)
  (local $i i32) (local $j i32) (local $k i32)
  (local $gwi f64) (local $gwij f64) (local $w f64)
  (local $k0 f64) (local $k1 f64) (local $k2 f64)
  (local $r0 f64) (local $r1 f64) (local $v0 f64) (local $v1 f64)
  (if (i32.eqz (i32.load offset=12 (global.get $H1_META)))
    (then (call $h1_consts)))
  (i32.store offset=0  (global.get $H1_IN) (local.get $list_id))
  (i32.store offset=4  (global.get $H1_IN) (local.get $field))
  (i32.store offset=8  (global.get $H1_IN) (local.get $plants))
  (i32.store offset=12 (global.get $H1_IN) (i32.const 0))
  (f64.store offset=16 (global.get $H1_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H1_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H1_IN) (local.get $q2))
  (local.set $r0 (f64.const 0.0))
  (local.set $r1 (f64.const 0.0))
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $gwi (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $k0 (f64.add (local.get $c0) (f64.mul (local.get $h0) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $i) (i32.const 3)))))))
    (f64.store offset=40 (global.get $H1_IN) (local.get $k0))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $gwij (f64.mul (local.get $gwi) (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $k1 (f64.add (local.get $c1) (f64.mul (local.get $h1) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $j) (i32.const 3)))))))
      (f64.store offset=48 (global.get $H1_IN) (local.get $k1))
      (local.set $k (i32.const 0))
      (block $dk (loop $lk
        (br_if $dk (i32.ge_u (local.get $k) (i32.const 4)))
        (local.set $w (f64.mul (f64.mul (f64.mul (f64.mul (local.get $gwij)
          (f64.load (i32.add (global.get $H1_GW) (i32.shl (local.get $k) (i32.const 3)))))
          (local.get $h0)) (local.get $h1)) (local.get $h2)))
        (local.set $k2 (f64.add (local.get $c2) (f64.mul (local.get $h2) (f64.load (i32.add (global.get $H1_GX) (i32.shl (local.get $k) (i32.const 3)))))))
        (f64.store offset=56 (global.get $H1_IN) (local.get $k2))
        (if (i32.ne (call $h1_eval_impl) (i32.const 1)) (then (return (i32.const 0))))
        (local.set $v0 (f64.load offset=0 (global.get $H1_OUT)))
        (local.set $v1 (f64.load offset=8 (global.get $H1_OUT)))
        (local.set $r0 (f64.add (local.get $r0) (f64.mul (local.get $w) (local.get $v0))))
        (local.set $r1 (f64.add (local.get $r1) (f64.mul (local.get $w) (local.get $v1))))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br $lk)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  (f64.store offset=0 (global.get $H1_OUT) (local.get $r0))
  (f64.store offset=8 (global.get $H1_OUT) (local.get $r1))
  (i32.const 1))
