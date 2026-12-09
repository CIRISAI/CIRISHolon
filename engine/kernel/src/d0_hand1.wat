;; d0_hand1.wat -- SPEC_HAND1 (stage A): the static polarisation integrand pol_integrand_l at one point.
;; Hand-written against the frozen SPEC_HAND1.md byte contract.
;; Lives solely on page 499 (0x1F30000 .. 0x1F3FFFF); never reads or writes any earlier lane's memory.
;; Reuses existing pure routines by call: $l1_sincos, $l1_cmul, $l1_mmul, $l1_madd, $l1_msub, $l1_mcs,
;; $l1_mcopy, $l1_mzero, $b2_atan2, $b2_expi, $b2_inv, $b2_vs, $b2_st2, $b2_m, $b2_v, $b2_vset.
;; No fused multiply-add, no SIMD, no bulk memory, no threads, no imports.

;; ---- page 499 memory layout ($HEADH1 = 0x1F30000)
(global $H1_IN     i32 (i32.const 0x1F30000)) ;; 64 B: list_id@0 field@4 plants@8 pad@12 q[3]@16 k[3]@40
(global $H1_OUT    i32 (i32.const 0x1F30100)) ;; 16 B: re@0 im@8
(global $H1_STATUS i32 (i32.const 0x1F30180)) ;;  8 B: refusals@0 last_rc@4
(global $H1_META   i32 (i32.const 0x1F301C0)) ;; 16 B: n@0 nslots@4 nax@8
(global $H1_LIST   i32 (i32.const 0x1F30200)) ;; 16 x 16 B: axis@0 i32, frame@4 i32, alpha@8 f64
(global $H1_SLOTS  i32 (i32.const 0x1F30300)) ;; 4 x 4 B: clock slots
(global $H1_AXSL   i32 (i32.const 0x1F30340)) ;; 16 x 4 B: indices of sub-steps on axis a

;; ---- constant matrices (5 x 64 B)
(global $H1_ID     i32 (i32.const 0x1F30400))
(global $H1_S0     i32 (i32.const 0x1F30440)) ;; sigma_a at H1_S0 + 64 * a
(global $H1_ZERO   i32 (i32.const 0x1F30500))

;; ---- 3-vectors (32 B each)
(global $H1_VK     i32 (i32.const 0x1F30540)) ;; k
(global $H1_VQ     i32 (i32.const 0x1F30560)) ;; q
(global $H1_VQS    i32 (i32.const 0x1F30580)) ;; qs = sg * q
(global $H1_VNQS   i32 (i32.const 0x1F305A0)) ;; nqs = -qs
(global $H1_VKQ    i32 (i32.const 0x1F305C0)) ;; kq = k + qs
(global $H1_VKQ2   i32 (i32.const 0x1F305E0)) ;; inner kq = k_arg + q_arg

;; ---- band eigenvalues (16 B each: re@0, im@8)
(global $H1_B0_LU  i32 (i32.const 0x1F30600))
(global $H1_B0_LL  i32 (i32.const 0x1F30610))
(global $H1_BQ_LU  i32 (i32.const 0x1F30620))
(global $H1_BQ_LL  i32 (i32.const 0x1F30630))

;; ---- single working matrices (64 B each)
(global $H1_B0_PU  i32 (i32.const 0x1F30700))
(global $H1_B0_PL  i32 (i32.const 0x1F30740))
(global $H1_BQ_PU  i32 (i32.const 0x1F30780))
(global $H1_BQ_PL  i32 (i32.const 0x1F307C0))
(global $H1_D2     i32 (i32.const 0x1F30800))
(global $H1_MOUT   i32 (i32.const 0x1F30840))
(global $H1_MBACK  i32 (i32.const 0x1F30880))
(global $H1_NS     i32 (i32.const 0x1F308C0))
(global $H1_TA     i32 (i32.const 0x1F30900))
(global $H1_TB     i32 (i32.const 0x1F30940))
(global $H1_TC     i32 (i32.const 0x1F30980))
(global $H1_T1     i32 (i32.const 0x1F309C0))
(global $H1_T2     i32 (i32.const 0x1F30A00))
(global $H1_R      i32 (i32.const 0x1F30A40))
(global $H1_STEP   i32 (i32.const 0x1F30A80))

;; ---- matrix arrays (16 x 64 B = 0x400 each)
(global $H1_XK     i32 (i32.const 0x1F31000)) ;; X_t(k), order 0
(global $H1_PREK   i32 (i32.const 0x1F31400)) ;; PRE_t(k), t = 0..n
(global $H1_PRE    i32 (i32.const 0x1F31800)) ;; PRE_t for v1
(global $H1_SUF    i32 (i32.const 0x1F31C00)) ;; SUF_t for v1 (or X_t(k_arg) in phi_v1)
(global $H1_XKQ    i32 (i32.const 0x1F32000)) ;; X_t(kq) for phi_v1
(global $H1_XKP    i32 (i32.const 0x1F32400)) ;; X_t(k + (+1)*q), order 0
(global $H1_XKM    i32 (i32.const 0x1F32800)) ;; X_t(k + (-1)*q), order 0
(global $H1_XMP    i32 (i32.const 0x1F32C00)) ;; X'_t(k[a] + (0.5*(+1))*q[a]), order 1
(global $H1_XMM    i32 (i32.const 0x1F33000)) ;; X'_t(k[a] + (0.5*(-1))*q[a]), order 1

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

;; populate ID, sigma_0, sigma_1, sigma_2, ZERO (exact signed zeros matching lorentz::M2)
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
  (call $l1_mzero (global.get $H1_ZERO)))

;; ---------------------------------------------------------------------------------------------
;; list builder (SPEC_HAND1 section 3)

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
  (local $at i32)
  (if (i32.eq (local.get $list_id) (i32.const 0))
    (then
      ;; beat_list: [2,0,1]@0, [1,2,0]@1, [0,1,2]@2
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 1))
    (then
      ;; beat_rev_list: [0,1,2]@2, [1,2,0]@1, [2,0,1]@0
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 2) (i32.const 0) (i32.const 1) (i32.const 0)))))
  (if (i32.eq (local.get $list_id) (i32.const 2))
    (then
      ;; triple_list: [0,1,2]@0, [0,1,2]@1, [0,1,2]@2
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 3))
    (then
      ;; control_list: [1,2,0]@0, [0,1,2]@1, [0,1,2]@2
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0) (i32.const 0)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 1)))
      (local.set $at (call $h1_push_frame (local.get $at) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 2)))))
  (if (i32.eq (local.get $list_id) (i32.const 4))
    (then
      ;; frame_list: [0,1,2]@0
      (local.set $at (call $h1_push_frame (i32.const 0) (i32.const 0) (i32.const 1) (i32.const 2) (i32.const 0)))))
  (i32.store offset=0 (global.get $H1_META) (local.get $at))
  (if (i32.eq (local.get $at) (i32.const 15))
    (then
      (i32.store offset=4 (global.get $H1_META) (i32.const 3))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0))
      (i32.store offset=4 (global.get $H1_SLOTS) (i32.const 5))
      (i32.store offset=8 (global.get $H1_SLOTS) (i32.const 10)))
    (else
      (i32.store offset=4 (global.get $H1_META) (i32.const 1))
      (i32.store offset=0 (global.get $H1_SLOTS) (i32.const 0)))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.1: step(t, c, order)

(func $h1_step (param $d i32) (param $t i32) (param $c f64) (param $ord i32)
  (local $a f64) (local $ax i32) (local $s f64) (local $co f64)
  (local.set $a (call $h1_al (local.get $t)))
  (local.set $ax (call $h1_ax (local.get $t)))
  (call $l1_sincos (f64.mul (local.get $a) (local.get $c)))
  (local.set $co) (local.set $s)
  (call $l1_mcs (global.get $H1_TA) (local.get $co) (f64.const 0.0) (global.get $H1_ID))
  (call $l1_mcs (global.get $H1_TB) (f64.const 0.0) (f64.neg (local.get $s)) (call $h1_sig (local.get $ax)))
  (call $l1_madd (local.get $d) (global.get $H1_TA) (global.get $H1_TB))
  (if (i32.eq (local.get $ord) (i32.const 1))
    (then
      (call $l1_mmul (global.get $H1_TC) (call $h1_sig (local.get $ax)) (local.get $d))
      (call $l1_mcs (local.get $d) (f64.const 0.0) (f64.neg (local.get $a)) (global.get $H1_TC))))
  (if (i32.eq (local.get $ord) (i32.const 2))
    (then
      (call $l1_mcs (local.get $d) (f64.mul (f64.neg (local.get $a)) (local.get $a)) (f64.const 0.0) (local.get $d)))))

;; build X_t(v) order 0 into $dst_arr (n matrices)
(func $h1_steps0 (param $dst_arr i32) (param $v i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (call $h1_step
      (call $b2_m (local.get $dst_arr) (local.get $t))
      (local.get $t)
      (call $b2_v (local.get $v) (call $h1_ax (local.get $t)))
      (i32.const 0))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; build prefix chain $pre_arr[0..=n] from step array $x_arr[0..n)
(func $h1_prefixes (param $pre_arr i32) (param $x_arr i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (local.get $pre_arr) (global.get $H1_ID))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (call $l1_mmul
      (call $b2_m (local.get $pre_arr) (i32.add (local.get $t) (i32.const 1)))
      (call $b2_m (local.get $pre_arr) (local.get $t))
      (call $b2_m (local.get $x_arr) (local.get $t)))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.3: band_l from walk matrix at $m -> ($pu, $pl, $lu, $ll)

(func $h1_band (param $m i32) (param $pu i32) (param $pl i32) (param $lu i32) (param $ll i32)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $s f64) (local $vn f64)
  (local $n0 f64) (local $n1 f64) (local $n2 f64) (local $om f64)
  (call $b2_vs (local.get $m))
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
  (call $l1_mcopy (global.get $H1_NS) (global.get $H1_ZERO))
  (call $l1_mcs (global.get $H1_TA) (local.get $n0) (f64.const 0.0) (call $h1_sig (i32.const 0)))
  (call $l1_madd (global.get $H1_NS) (global.get $H1_NS) (global.get $H1_TA))
  (call $l1_mcs (global.get $H1_TA) (local.get $n1) (f64.const 0.0) (call $h1_sig (i32.const 1)))
  (call $l1_madd (global.get $H1_NS) (global.get $H1_NS) (global.get $H1_TA))
  (call $l1_mcs (global.get $H1_TA) (local.get $n2) (f64.const 0.0) (call $h1_sig (i32.const 2)))
  (call $l1_madd (global.get $H1_NS) (global.get $H1_NS) (global.get $H1_TA))
  (local.set $om (call $b2_atan2 (local.get $vn) (local.get $s)))
  (call $l1_madd (global.get $H1_TA) (global.get $H1_ID) (global.get $H1_NS))
  (call $l1_mcs (local.get $pu) (f64.const 0.5) (f64.const 0.0) (global.get $H1_TA))
  (call $l1_msub (global.get $H1_TA) (global.get $H1_ID) (global.get $H1_NS))
  (call $l1_mcs (local.get $pl) (f64.const 0.5) (f64.const 0.0) (global.get $H1_TA))
  (call $b2_expi (f64.neg (local.get $om)))
  (call $b2_st2 (local.get $lu))
  (call $b2_expi (local.get $om))
  (call $b2_st2 (local.get $ll)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.4: phi_static_vertex_l(q_v, k_v) -> $dst

(func $h1_phi_v1 (param $dst i32) (param $qv i32) (param $kv i32)
  (local $n i32) (local $nslots i32) (local $idx i32) (local $slot i32) (local $t i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (local.get $kv) (i32.const 0)) (call $b2_v (local.get $qv) (i32.const 0)))
    (f64.add (call $b2_v (local.get $kv) (i32.const 1)) (call $b2_v (local.get $qv) (i32.const 1)))
    (f64.add (call $b2_v (local.get $kv) (i32.const 2)) (call $b2_v (local.get $qv) (i32.const 2))))
  (call $h1_steps0 (global.get $H1_XKQ) (global.get $H1_VKQ2))
  (call $h1_prefixes (global.get $H1_PRE) (global.get $H1_XKQ))
  ;; step(t, k_v[ax], 0) stored in $H1_SUF[0..n)
  (call $h1_steps0 (global.get $H1_SUF) (local.get $kv))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (block $ds (loop $ls
    (br_if $ds (i32.ge_u (local.get $idx) (local.get $nslots)))
    (local.set $slot (call $h1_slot (local.get $idx)))
    ;; r = PRE[slot] (exact left-to-right product ID * X_0(kq) * ... * X_{slot-1}(kq))
    (call $l1_mcopy (global.get $H1_R) (call $b2_m (global.get $H1_PRE) (local.get $slot)))
    (local.set $t (local.get $slot))
    (block $dt (loop $lt
      (br_if $dt (i32.ge_u (local.get $t) (local.get $n)))
      (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (global.get $H1_SUF) (local.get $t)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $lt)))
    (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
    (local.set $idx (i32.add (local.get $idx) (i32.const 1)))
    (br $ls)))
  (call $l1_mcs (local.get $dst) (f64.const 0.0) (f64.const -1.0) (local.get $dst)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.5: vertex_spatial_l_opt(a, q_v, k_v, drop_7) -> $dst

(func $h1_link_v1 (param $dst i32) (param $a i32) (param $qv i32) (param $kv i32) (param $drop7 i32)
  (local $n i32) (local $t i32) (local $s i32) (local $mid f64)
  (local.set $n (call $h1_n))
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (local.get $kv) (i32.const 0)) (call $b2_v (local.get $qv) (i32.const 0)))
    (f64.add (call $b2_v (local.get $kv) (i32.const 1)) (call $b2_v (local.get $qv) (i32.const 1)))
    (f64.add (call $b2_v (local.get $kv) (i32.const 2)) (call $b2_v (local.get $qv) (i32.const 2))))
  ;; prefixes at k + q
  (call $l1_mcopy (global.get $H1_PRE) (global.get $H1_ID))
  (local.set $t (i32.const 0))
  (block $dp (loop $lp
    (br_if $dp (i32.ge_u (local.get $t) (local.get $n)))
    (call $h1_step (global.get $H1_STEP) (local.get $t)
      (call $b2_v (global.get $H1_VKQ2) (call $h1_ax (local.get $t))) (i32.const 0))
    (call $l1_mmul
      (call $b2_m (global.get $H1_PRE) (i32.add (local.get $t) (i32.const 1)))
      (call $b2_m (global.get $H1_PRE) (local.get $t))
      (global.get $H1_STEP))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $lp)))
  ;; suffixes at k
  (call $l1_mcopy (call $b2_m (global.get $H1_SUF) (local.get $n)) (global.get $H1_ID))
  (local.set $t (local.get $n))
  (block $ds (loop $ls
    (br_if $ds (i32.eqz (local.get $t)))
    (local.set $t (i32.sub (local.get $t) (i32.const 1)))
    (call $h1_step (global.get $H1_STEP) (local.get $t)
      (call $b2_v (local.get $kv) (call $h1_ax (local.get $t))) (i32.const 0))
    (call $l1_mmul
      (call $b2_m (global.get $H1_SUF) (local.get $t))
      (global.get $H1_STEP)
      (call $b2_m (global.get $H1_SUF) (i32.add (local.get $t) (i32.const 1))))
    (br $ls)))
  ;; sum over sub-steps on axis a (skipping s == 7 if drop7 != 0)
  (local.set $mid (f64.add (call $b2_v (local.get $kv) (local.get $a))
                           (f64.mul (f64.const 0.5) (call $b2_v (local.get $qv) (local.get $a)))))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  (local.set $s (i32.const 0))
  (block $dv (loop $lv
    (br_if $dv (i32.ge_u (local.get $s) (local.get $n)))
    (if (i32.and (i32.eq (call $h1_ax (local.get $s)) (local.get $a))
                 (i32.eqz (i32.and (local.get $drop7) (i32.eq (local.get $s) (i32.const 7)))))
      (then
        (call $h1_step (global.get $H1_STEP) (local.get $s) (local.get $mid) (i32.const 1))
        (call $l1_mmul (global.get $H1_T1) (call $b2_m (global.get $H1_PRE) (local.get $s)) (global.get $H1_STEP))
        (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1)
          (call $b2_m (global.get $H1_SUF) (i32.add (local.get $s) (i32.const 1))))
        (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_T2))))
    (local.set $s (i32.add (local.get $s) (i32.const 1)))
    (br $lv)))
  (call $l1_mcs (local.get $dst) (f64.const -1.0) (f64.const 0.0) (local.get $dst)))

;; dispatch pol_v1(field, q_v, k_v, plants) -> $dst
(func $h1_pol_v1 (param $dst i32) (param $field i32) (param $qv i32) (param $kv i32) (param $plants i32)
  (local $a i32) (local $drop7 i32)
  (if (i32.eqz (local.get $field))
    (then
      (call $h1_phi_v1 (local.get $dst) (local.get $qv) (local.get $kv))
      (return)))
  (local.set $a (i32.sub (local.get $field) (i32.const 1)))
  (if (i32.and (local.get $plants) (i32.const 4))
    (then (local.set $a (i32.rem_u (i32.add (local.get $a) (i32.const 1)) (i32.const 3)))))
  (local.set $drop7 (i32.ne (i32.and (local.get $plants) (i32.const 2)) (i32.const 0)))
  (call $h1_link_v1 (local.get $dst) (local.get $a) (local.get $qv) (local.get $kv) (local.get $drop7)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.6: phi_static_d2_l(q, k, cross) -> $dst
;; Assumes $H1_XK[0..n) and $H1_PREK[0..=n] are already computed for $H1_VK.

(func $h1_phi_d2 (param $dst i32) (param $cross i32)
  (local $n i32) (local $nslots i32) (local $ni i32) (local $nip i32)
  (local $si i32) (local $sip i32) (local $sgi i32) (local $t i32) (local $xarr i32)
  (local.set $n (call $h1_n))
  (local.set $nslots (call $h1_nslots))
  (call $l1_mcs (local.get $dst)
    (f64.neg (f64.convert_i32_s (local.get $nslots))) (f64.const 0.0)
    (call $b2_m (global.get $H1_PREK) (local.get $n)))
  (if (i32.eqz (local.get $cross)) (then (return)))
  ;; precompute X_t(k + (+1)*q) into $H1_XKP and X_t(k + (-1)*q) into $H1_XKM
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 0)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 0))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 1)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 1))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 2)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 2)))))
  (call $h1_steps0 (global.get $H1_XKP) (global.get $H1_VKQ2))
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 0)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 0))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 1)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 1))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 2)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 2)))))
  (call $h1_steps0 (global.get $H1_XKM) (global.get $H1_VKQ2))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $ni) (local.get $nslots)))
    (local.set $si (call $h1_slot (local.get $ni)))
    (local.set $nip (i32.add (local.get $ni) (i32.const 1)))
    (block $dip (loop $lip
      (br_if $dip (i32.ge_u (local.get $nip) (local.get $nslots)))
      (local.set $sip (call $h1_slot (local.get $nip)))
      (local.set $sgi (i32.const 0))
      (block $dsg (loop $lsg
        (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
        (local.set $xarr
          (if (result i32) (i32.eqz (local.get $sgi)) (then (global.get $H1_XKP)) (else (global.get $H1_XKM))))
        ;; r = PREK[si] * prod_{t=si..sip-1} xarr[t] * prod_{t=sip..n-1} XK[t]
        (call $l1_mcopy (global.get $H1_R) (call $b2_m (global.get $H1_PREK) (local.get $si)))
        (local.set $t (local.get $si))
        (block $dt1 (loop $lt1
          (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sip)))
          (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (local.get $xarr) (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt1)))
        (local.set $t (local.get $sip))
        (block $dt2 (loop $lt2
          (br_if $dt2 (i32.ge_u (local.get $t) (local.get $n)))
          (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (global.get $H1_XK) (local.get $t)))
          (local.set $t (i32.add (local.get $t) (i32.const 1)))
          (br $lt2)))
        (call $l1_msub (local.get $dst) (local.get $dst) (global.get $H1_R))
        (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
        (br $lsg)))
      (local.set $nip (i32.add (local.get $nip) (i32.const 1)))
      (br $lip)))
    (local.set $ni (i32.add (local.get $ni) (i32.const 1)))
    (br $li))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_HAND1 section 4.7: contact_pair(a, q, k, cross) -> $dst
;; Assumes $H1_XK[0..n) and $H1_PREK[0..=n] are already computed for $H1_VK.

(func $h1_axslot (param $i i32) (result i32)
  (i32.load (i32.add (global.get $H1_AXSL) (i32.shl (local.get $i) (i32.const 2)))))

(func $h1_contact_pair (param $dst i32) (param $a i32) (param $cross i32)
  (local $n i32) (local $nax i32) (local $i i32) (local $j i32) (local $s i32) (local $sp i32)
  (local $sgi i32) (local $t i32) (local $xarr i32) (local $marr i32)
  (local $ka f64) (local $qa f64) (local $cmp f64) (local $cmm f64)
  (local.set $n (call $h1_n))
  ;; collect indices of sub-steps on axis a
  (local.set $t (i32.const 0))
  (local.set $nax (i32.const 0))
  (block $dc (loop $lc
    (br_if $dc (i32.ge_u (local.get $t) (local.get $n)))
    (if (i32.eq (call $h1_ax (local.get $t)) (local.get $a))
      (then
        (i32.store (i32.add (global.get $H1_AXSL) (i32.shl (local.get $nax) (i32.const 2))) (local.get $t))
        (local.set $nax (i32.add (local.get $nax) (i32.const 1)))))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $lc)))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ZERO))
  ;; 1. same-slot second derivatives
  (local.set $ka (call $b2_v (global.get $H1_VK) (local.get $a)))
  (local.set $qa (call $b2_v (global.get $H1_VQ) (local.get $a)))
  (local.set $i (i32.const 0))
  (block $d1 (loop $l1
    (br_if $d1 (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot (local.get $i)))
    (call $h1_step (global.get $H1_STEP) (local.get $s) (local.get $ka) (i32.const 2))
    (call $l1_mmul (global.get $H1_R) (call $b2_m (global.get $H1_PREK) (local.get $s)) (global.get $H1_STEP))
    (local.set $t (i32.add (local.get $s) (i32.const 1)))
    (block $d1t (loop $l1t
      (br_if $d1t (i32.ge_u (local.get $t) (local.get $n)))
      (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (global.get $H1_XK) (local.get $t)))
      (local.set $t (i32.add (local.get $t) (i32.const 1)))
      (br $l1t)))
    (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $l1)))
  ;; precompute X_t(k + (+1)*q), X_t(k + (-1)*q), and X'_s(k[a] + (0.5 * sg) * q[a]) for s in ax_slots
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 0)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 0))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 1)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 1))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 2)) (f64.mul (f64.const 1.0) (call $b2_v (global.get $H1_VQ) (i32.const 2)))))
  (call $h1_steps0 (global.get $H1_XKP) (global.get $H1_VKQ2))
  (call $b2_vset (global.get $H1_VKQ2)
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 0)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 0))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 1)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 1))))
    (f64.add (call $b2_v (global.get $H1_VK) (i32.const 2)) (f64.mul (f64.const -1.0) (call $b2_v (global.get $H1_VQ) (i32.const 2)))))
  (call $h1_steps0 (global.get $H1_XKM) (global.get $H1_VKQ2))
  (local.set $cmp (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const 1.0)) (local.get $qa))))
  (local.set $cmm (f64.add (local.get $ka) (f64.mul (f64.mul (f64.const 0.5) (f64.const -1.0)) (local.get $qa))))
  (local.set $i (i32.const 0))
  (block $dm (loop $lm
    (br_if $dm (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot (local.get $i)))
    (call $h1_step (call $b2_m (global.get $H1_XMP) (local.get $s)) (local.get $s) (local.get $cmp) (i32.const 1))
    (call $h1_step (call $b2_m (global.get $H1_XMM) (local.get $s)) (local.get $s) (local.get $cmm) (i32.const 1))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $lm)))
  ;; 2. distinct-slot pairs (s < sp)
  (local.set $i (i32.const 0))
  (block $di (loop $li
    (br_if $di (i32.ge_u (local.get $i) (local.get $nax)))
    (local.set $s (call $h1_axslot (local.get $i)))
    (local.set $j (i32.add (local.get $i) (i32.const 1)))
    (block $dj (loop $lj
      (br_if $dj (i32.ge_u (local.get $j) (local.get $nax)))
      (local.set $sp (call $h1_axslot (local.get $j)))
      (if (i32.or (local.get $cross) (i32.eq (call $h1_fr (local.get $s)) (call $h1_fr (local.get $sp))))
        (then
          (local.set $sgi (i32.const 0))
          (block $dsg (loop $lsg
            (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
            (if (i32.eqz (local.get $sgi))
              (then (local.set $xarr (global.get $H1_XKP)) (local.set $marr (global.get $H1_XMP)))
              (else (local.set $xarr (global.get $H1_XKM)) (local.set $marr (global.get $H1_XMM))))
            (call $l1_mmul (global.get $H1_R)
              (call $b2_m (global.get $H1_PREK) (local.get $s))
              (call $b2_m (local.get $marr) (local.get $s)))
            (local.set $t (i32.add (local.get $s) (i32.const 1)))
            (block $dt1 (loop $lt1
              (br_if $dt1 (i32.ge_u (local.get $t) (local.get $sp)))
              (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (local.get $xarr) (local.get $t)))
              (local.set $t (i32.add (local.get $t) (i32.const 1)))
              (br $lt1)))
            (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (local.get $marr) (local.get $sp)))
            (local.set $t (i32.add (local.get $sp) (i32.const 1)))
            (block $dt2 (loop $lt2
              (br_if $dt2 (i32.ge_u (local.get $t) (local.get $n)))
              (call $l1_mmul (global.get $H1_R) (global.get $H1_R) (call $b2_m (global.get $H1_XK) (local.get $t)))
              (local.set $t (i32.add (local.get $t) (i32.const 1)))
              (br $lt2)))
            (call $l1_madd (local.get $dst) (local.get $dst) (global.get $H1_R))
            (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
            (br $lsg)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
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
;; trace helpers

(func $h1_tr (param $m i32) (result f64 f64)
  (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=48 (local.get $m)))
  (f64.add (f64.load offset=8 (local.get $m)) (f64.load offset=56 (local.get $m))))

;; tr4(a, b, c, d) = (((a b) c) d).tr()
(func $h1_tr4 (param $a i32) (param $b i32) (param $c i32) (param $d i32) (result f64 f64)
  (call $l1_mmul (global.get $H1_T1) (local.get $a) (local.get $b))
  (call $l1_mmul (global.get $H1_T2) (global.get $H1_T1) (local.get $c))
  (call $l1_mmul (global.get $H1_T1) (global.get $H1_T2) (local.get $d))
  (call $h1_tr (global.get $H1_T1)))

;; walk_matrix(v) -> $dst
(func $h1_walk (param $dst i32) (param $v i32)
  (local $t i32) (local $n i32)
  (local.set $n (call $h1_n))
  (call $l1_mcopy (local.get $dst) (global.get $H1_ID))
  (block $done (loop $l
    (br_if $done (i32.ge_u (local.get $t) (local.get $n)))
    (call $h1_step (global.get $H1_STEP) (local.get $t)
      (call $b2_v (local.get $v) (call $h1_ax (local.get $t))) (i32.const 0))
    (call $l1_mmul (local.get $dst) (local.get $dst) (global.get $H1_STEP))
    (local.set $t (i32.add (local.get $t) (i32.const 1)))
    (br $l))))

;; ---------------------------------------------------------------------------------------------
;; exports (SPEC_HAND1 section 5)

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
  (local $totr f64) (local $toti f64) (local $pffr f64) (local $pffi f64)
  (local $b0llr f64) (local $b0lli f64) (local $bqlur f64) (local $bqlui f64)
  (local $bqllr f64) (local $bqlli f64)
  (local $xr f64) (local $xi f64) (local $yr f64) (local $yi f64) (local $zr f64) (local $zi f64)
  (local $t2r f64) (local $t2i f64) (local $t3r f64) (local $t3i f64)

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

  ;; prepare constants, list, k-steps and k-prefixes
  (call $h1_consts)
  (call $h1_load_list (local.get $list_id))
  (local.set $n (call $h1_n))
  (call $b2_vset (global.get $H1_VQ) (local.get $q0) (local.get $q1) (local.get $q2))
  (call $b2_vset (global.get $H1_VK) (local.get $k0) (local.get $k1) (local.get $k2))
  (call $h1_steps0 (global.get $H1_XK) (global.get $H1_VK))
  (call $h1_prefixes (global.get $H1_PREK) (global.get $H1_XK))

  ;; 1. b0 = band_l(k) from PREK[n] = walk_matrix(k)
  (call $h1_band
    (call $b2_m (global.get $H1_PREK) (local.get $n))
    (global.get $H1_B0_PU) (global.get $H1_B0_PL)
    (global.get $H1_B0_LU) (global.get $H1_B0_LL))
  (local.set $b0llr (f64.load offset=0 (global.get $H1_B0_LL)))
  (local.set $b0lli (f64.load offset=8 (global.get $H1_B0_LL)))

  ;; 2-3. d2 = pol_d2(field, q, k, plants); tot = (b0.pl * d2).tr()
  (call $h1_pol_d2 (global.get $H1_D2) (local.get $field) (local.get $plants))
  (call $l1_mmul (global.get $H1_T1) (global.get $H1_B0_PL) (global.get $H1_D2))
  (call $h1_tr (global.get $H1_T1))
  (local.set $toti) (local.set $totr)
  (local.set $pffr (f64.const 0.0))
  (local.set $pffi (f64.const 0.0))

  ;; 5. loop sg in [+1.0, -1.0]
  (local.set $sgi (i32.const 0))
  (block $dsg (loop $lsg
    (br_if $dsg (i32.ge_u (local.get $sgi) (i32.const 2)))
    (local.set $sg (if (result f64) (i32.eqz (local.get $sgi)) (then (f64.const 1.0)) (else (f64.const -1.0))))
    (local.set $qs0 (f64.mul (local.get $sg) (local.get $q0)))
    (local.set $qs1 (f64.mul (local.get $sg) (local.get $q1)))
    (local.set $qs2 (f64.mul (local.get $sg) (local.get $q2)))
    (call $b2_vset (global.get $H1_VQS) (local.get $qs0) (local.get $qs1) (local.get $qs2))
    (call $b2_vset (global.get $H1_VNQS) (f64.neg (local.get $qs0)) (f64.neg (local.get $qs1)) (f64.neg (local.get $qs2)))
    (call $b2_vset (global.get $H1_VKQ)
      (f64.add (local.get $k0) (local.get $qs0))
      (f64.add (local.get $k1) (local.get $qs1))
      (f64.add (local.get $k2) (local.get $qs2)))
    ;; bq = band_l(kq)
    (call $h1_walk (global.get $H1_R) (global.get $H1_VKQ))
    (call $h1_band (global.get $H1_R)
      (global.get $H1_BQ_PU) (global.get $H1_BQ_PL)
      (global.get $H1_BQ_LU) (global.get $H1_BQ_LL))
    (local.set $bqlur (f64.load offset=0 (global.get $H1_BQ_LU)))
    (local.set $bqlui (f64.load offset=8 (global.get $H1_BQ_LU)))
    (local.set $bqllr (f64.load offset=0 (global.get $H1_BQ_LL)))
    (local.set $bqlli (f64.load offset=8 (global.get $H1_BQ_LL)))
    ;; out = pol_v1(field, qs, k, plants); back = pol_v1(field, -qs, kq, plants)
    (call $h1_pol_v1 (global.get $H1_MOUT)  (local.get $field) (global.get $H1_VQS)  (global.get $H1_VK)  (local.get $plants))
    (call $h1_pol_v1 (global.get $H1_MBACK) (local.get $field) (global.get $H1_VNQS) (global.get $H1_VKQ) (local.get $plants))
    ;; tot = tot + tr4(b0.pl, back, bq.pu, out) * inv(b0.ll - bq.lu)
    (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PU) (global.get $H1_MOUT))
    (local.set $xi) (local.set $xr)
    (call $b2_inv (f64.sub (local.get $b0llr) (local.get $bqlur)) (f64.sub (local.get $b0lli) (local.get $bqlui)))
    (local.set $yi) (local.set $yr)
    (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
    (local.set $zi) (local.set $zr)
    (local.set $totr (f64.add (local.get $totr) (local.get $zr)))
    (local.set $toti (f64.add (local.get $toti) (local.get $zi)))
    ;; if sg > 0.0: pff = tr4(b0.pl, back, bq.pl, out) * inv(b0.ll * bq.ll)
    (if (i32.eqz (local.get $sgi))
      (then
        (call $h1_tr4 (global.get $H1_B0_PL) (global.get $H1_MBACK) (global.get $H1_BQ_PL) (global.get $H1_MOUT))
        (local.set $xi) (local.set $xr)
        (call $l1_cmul (local.get $b0llr) (local.get $b0lli) (local.get $bqllr) (local.get $bqlli))
        (local.set $yi) (local.set $yr)
        (call $b2_inv (local.get $yr) (local.get $yi))
        (local.set $yi) (local.set $yr)
        (call $l1_cmul (local.get $xr) (local.get $xi) (local.get $yr) (local.get $yi))
        (local.set $pffi) (local.set $pffr)))
    (local.set $sgi (i32.add (local.get $sgi) (i32.const 1)))
    (br $lsg)))

  ;; 6. r = ((C::I * inv(b0.ll)) * tot) - (C::I * pff)
  (call $b2_inv (local.get $b0llr) (local.get $b0lli))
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
