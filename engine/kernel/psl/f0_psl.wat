;; f0_psl.wat -- SPEC_PARTNER_SPEED_L: tier PSL, PARTNER-SPEED-1's line L (the selectrons' share of light's static
;; response) on HAND-8's F3 light tier (kernel_h8.wasm 91e5f2a6, built at 2ecae604). Referee: holon_kernel_ref::psl.
;; Lives on page 501 (0x1F50000 .. 0x1F5FFFF). Reads pages 499 (HAND-1) and 500 (HAND-5) and calls the certified
;; routines, which write their own scratch there; changes no certified function.
;; No fused multiply-add, no SIMD, no bulk memory, no threads, no imports.

;; ---- page 501 memory layout
(global $PSL_OUT    i32 (i32.const 0x1F50000)) ;;  56 B: I@0, (c, sn) at k@8, kq0@24, kq1@40
(global $PSL_PEN    i32 (i32.const 0x1F500C0)) ;;  40 B: theta+@0 theta-@8 c@16 sn@24 ct@32
(global $PSL_MATS   i32 (i32.const 0x1F50100)) ;; 768 B: K0@0 K2@64 K1_0@128 K1_1@192 (c, sn) x 3@256 P@512
(global $PSL_W0     i32 (i32.const 0x1F50400)) ;; 256 B: W0 = (EK DK) EK
(global $PSL_WA     i32 (i32.const 0x1F50500)) ;; 256 B: W0^dagger
(global $PSL_TS     i32 (i32.const 0x1F50600)) ;; 3 x 64 B: spin traces, 2 by 2 complex, entry (i, j) at (2 i + j) 16
(global $PSL_STATUS i32 (i32.const 0x1F50F00)) ;;   8 B: refusals@0 last_rc@4

;; ---------------------------------------------------------------------------------------------
;; the selectron's frame (section 1)

;; (c, sn) = (cos Phi, sin Phi) from the 2 by 2 walk matrix at $u and the mass $m
(func $psl_cs (param $u i32) (param $m f64) (result f64 f64)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $s f64) (local $vn f64) (local $sm f64) (local $cm f64) (local $a0 f64)
  (call $h1_vs (local.get $u))
  (local.set $s) (local.set $v2) (local.set $v1) (local.set $v0)
  (local.set $vn (f64.sqrt (f64.add (f64.add (f64.mul (local.get $v0) (local.get $v0)) (f64.mul (local.get $v1) (local.get $v1)))
                                    (f64.mul (local.get $v2) (local.get $v2)))))
  (call $l1_sincos (local.get $m))
  (local.set $cm) (local.set $sm)
  (local.set $a0 (f64.mul (local.get $s) (local.get $sm)))
  (f64.mul (local.get $cm) (local.get $s))
  (f64.sqrt (f64.add (f64.mul (local.get $a0) (local.get $a0)) (f64.mul (local.get $vn) (local.get $vn)))))

;; consts written and beat_list (list 0) loaded, as the certified point loads them
(func $psl_list0
  (if (i32.eqz (i32.load offset=12 (global.get $H1_META)))
    (then (call $h1_consts)))
  (if (i32.ne (i32.load offset=16 (global.get $H1_META)) (i32.const 0))
    (then (call $h1_load_list (i32.const 0)))))

;; the form's mass at p with list 0 loaded, as the certified point forms it ($fw the form word)
(func $psl_mass (param $fw i32) (param $plants i32) (param $lam f64) (param $p0 f64) (param $p1 f64) (param $p2 f64) (result f64)
  (if (result f64) (i32.eqz (i32.and (local.get $fw) (i32.const 0xff)))
    (then (call $h5_m (f64.div (local.get $lam) (f64.const 3.0)) (local.get $plants) (local.get $p0) (local.get $p1) (local.get $p2)))
    (else (call $h8_m (i32.and (local.get $fw) (i32.const 0xff)) (local.get $lam) (local.get $fw) (local.get $p0) (local.get $p1) (local.get $p2)))))

;; HAND-1's walk matrix of list 0 at p: the step cache with no reference vector, expanded and multiplied out
(func $psl_walk (param $p0 f64) (param $p1 f64) (param $p2 f64) (result i32)
  (call $h1_vset (global.get $H1_VKQ2) (local.get $p0) (local.get $p1) (local.get $p2))
  (call $h1_fill_sc (global.get $H1_SC_TMP) (global.get $H1_VKQ2) (i32.const 0) (i32.const 0))
  (call $h1_expand_sc (global.get $H1_XKQ) (global.get $H1_SC_TMP))
  (call $h1_prefixes (global.get $H1_PRE) (global.get $H1_XKQ))
  (call $h1_m (global.get $H1_PRE) (call $h1_n)))

;; (c, sn) at the mode p: the mass first, then the walk
(func $psl_frame (param $fw i32) (param $plants i32) (param $lam f64) (param $p0 f64) (param $p1 f64) (param $p2 f64) (result f64 f64)
  (local $m f64)
  (local.set $m (call $psl_mass (local.get $fw) (local.get $plants) (local.get $lam) (local.get $p0) (local.get $p1) (local.get $p2)))
  (call $psl_cs (call $psl_walk (local.get $p0) (local.get $p1) (local.get $p2)) (local.get $m)))

;; (c, sn) at k, kq0, kq1 from the certified point's walks (H5_B0 + 320, 384, 448) and masses (H5_MS + 0, 8, 16), into $d
(func $psl_cs3 (param $d i32)
  (local $g i32) (local $c f64) (local $sn f64)
  (block $x (loop $l
    (br_if $x (i32.ge_u (local.get $g) (i32.const 3)))
    (call $psl_cs (i32.add (i32.add (global.get $H5_B0) (i32.const 320)) (i32.shl (local.get $g) (i32.const 6)))
                  (f64.load (i32.add (global.get $H5_MS) (i32.shl (local.get $g) (i32.const 3)))))
    (local.set $sn) (local.set $c)
    (f64.store offset=0 (i32.add (local.get $d) (i32.shl (local.get $g) (i32.const 4))) (local.get $c))
    (f64.store offset=8 (i32.add (local.get $d) (i32.shl (local.get $g) (i32.const 4))) (local.get $sn))
    (local.set $g (i32.add (local.get $g) (i32.const 1)))
    (br $l))))

;; ---------------------------------------------------------------------------------------------
;; the spin trace and the 2 by 2 forms (section 1)

;; ts[b][b'] = M[2b][2b'] + M[2b+1][2b'+1] of the 4 by 4 at $m (entry (i, j) at (4 i + j) 16) into $d
(func $psl_ts (param $d i32) (param $m i32)
  (local $b i32) (local $bp i32) (local $x i32) (local $y i32) (local $o i32)
  (block $xb (loop $lb
    (br_if $xb (i32.ge_u (local.get $b) (i32.const 2)))
    (local.set $bp (i32.const 0))
    (block $xp (loop $lp
      (br_if $xp (i32.ge_u (local.get $bp) (i32.const 2)))
      (local.set $x (i32.add (local.get $m)
        (i32.shl (i32.add (i32.shl (local.get $b) (i32.const 3)) (i32.shl (local.get $bp) (i32.const 1))) (i32.const 4))))
      (local.set $y (i32.add (local.get $x) (i32.const 80)))
      (local.set $o (i32.add (local.get $d) (i32.shl (i32.add (i32.shl (local.get $b) (i32.const 1)) (local.get $bp)) (i32.const 4))))
      (f64.store offset=0 (local.get $o) (f64.add (f64.load offset=0 (local.get $x)) (f64.load offset=0 (local.get $y))))
      (f64.store offset=8 (local.get $o) (f64.add (f64.load offset=8 (local.get $x)) (f64.load offset=8 (local.get $y))))
      (local.set $bp (i32.add (local.get $bp) (i32.const 1)))
      (br $lp)))
    (local.set $b (i32.add (local.get $b) (i32.const 1)))
    (br $lb))))

;; d[i][j] = (0.5 (t[i][j].re + u[j][i].re), 0.5 (t[i][j].im - u[j][i].im)), 2 by 2; d aliases neither t nor u.
;; herm(t) is (t, t); K1 = 0.5 (ts OUT + (ts BACK)^dagger) is (ts OUT, ts BACK).
(func $psl_hpair (param $d i32) (param $t i32) (param $u i32)
  (local $i i32) (local $j i32) (local $x i32) (local $y i32) (local $o i32)
  (block $xi (loop $li
    (br_if $xi (i32.ge_u (local.get $i) (i32.const 2)))
    (local.set $j (i32.const 0))
    (block $xj (loop $lj
      (br_if $xj (i32.ge_u (local.get $j) (i32.const 2)))
      (local.set $x (i32.add (local.get $t) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 1)) (local.get $j)) (i32.const 4))))
      (local.set $y (i32.add (local.get $u) (i32.shl (i32.add (i32.shl (local.get $j) (i32.const 1)) (local.get $i)) (i32.const 4))))
      (local.set $o (i32.add (local.get $d) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 1)) (local.get $j)) (i32.const 4))))
      (f64.store offset=0 (local.get $o)
        (f64.mul (f64.const 0.5) (f64.add (f64.load offset=0 (local.get $x)) (f64.load offset=0 (local.get $y)))))
      (f64.store offset=8 (local.get $o)
        (f64.mul (f64.const 0.5) (f64.sub (f64.load offset=8 (local.get $x)) (f64.load offset=8 (local.get $y)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; K1 from OUT at $out and BACK at $back into $d (PSL_TS + 0, 64 as scratch; $d is not among them)
(func $psl_k1 (param $d i32) (param $out i32) (param $back i32)
  (call $psl_ts (global.get $PSL_TS) (local.get $out))
  (call $psl_ts (i32.add (global.get $PSL_TS) (i32.const 64)) (local.get $back))
  (call $psl_hpair (local.get $d) (global.get $PSL_TS) (i32.add (global.get $PSL_TS) (i32.const 64))))

;; tr(K K^dagger): from +0.0, entries (0,0), (0,1), (1,0), (1,1), each re re + im im
(func $psl_hs (param $t i32) (result f64)
  (local $acc f64) (local $o i32) (local $re f64) (local $im f64)
  (block $x (loop $l
    (br_if $x (i32.ge_u (local.get $o) (i32.const 64)))
    (local.set $re (f64.load offset=0 (i32.add (local.get $t) (local.get $o))))
    (local.set $im (f64.load offset=8 (i32.add (local.get $t) (local.get $o))))
    (local.set $acc (f64.add (local.get $acc) (f64.add (f64.mul (local.get $re) (local.get $re)) (f64.mul (local.get $im) (local.get $im)))))
    (local.set $o (i32.add (local.get $o) (i32.const 16)))
    (br $l)))
  (local.get $acc))

;; d = a^dagger, 4 by 4
(func $psl_adj4 (param $d i32) (param $a i32)
  (local $i i32) (local $j i32) (local $x i32) (local $o i32)
  (block $xi (loop $li
    (br_if $xi (i32.ge_u (local.get $i) (i32.const 4)))
    (local.set $j (i32.const 0))
    (block $xj (loop $lj
      (br_if $xj (i32.ge_u (local.get $j) (i32.const 4)))
      (local.set $x (i32.add (local.get $a) (i32.shl (i32.add (i32.shl (local.get $j) (i32.const 2)) (local.get $i)) (i32.const 4))))
      (local.set $o (i32.add (local.get $d) (i32.shl (i32.add (i32.shl (local.get $i) (i32.const 2)) (local.get $j)) (i32.const 4))))
      (f64.store offset=0 (local.get $o) (f64.load offset=0 (local.get $x)))
      (f64.store offset=8 (local.get $o) (f64.neg (f64.load offset=8 (local.get $x))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li))))

;; ---------------------------------------------------------------------------------------------
;; the refusal rule (section 1) and the certified point's call

(func $psl_ok (param $field i32) (param $plants i32) (param $selp i32) (param $fw i32) (param $lam f64)
  (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $k0 f64) (param $k1 f64) (param $k2 f64) (result i32)
  (if (i32.gt_u (local.get $field) (i32.const 3)) (then (return (i32.const 0))))
  (if (i32.ne (i32.and (local.get $plants) (i32.const -2)) (i32.const 0)) (then (return (i32.const 0))))
  (if (i32.ne (i32.and (local.get $selp) (i32.const -4)) (i32.const 0)) (then (return (i32.const 0))))
  (if (i32.eqz (call $h8_word_ok (local.get $fw))) (then (return (i32.const 0))))
  (if (i32.eqz (i32.and (f64.ge (local.get $lam) (f64.const 0.0)) (f64.le (local.get $lam) (f64.const 4.0))))
    (then (return (i32.const 0))))
  (i32.and
    (i32.and (i32.and (f64.lt (f64.abs (local.get $q0)) (f64.const 16.0))
                      (f64.lt (f64.abs (local.get $q1)) (f64.const 16.0)))
             (f64.lt (f64.abs (local.get $q2)) (f64.const 16.0)))
    (i32.and (i32.and (f64.lt (f64.abs (local.get $k0)) (f64.const 16.0))
                      (f64.lt (f64.abs (local.get $k1)) (f64.const 16.0)))
             (f64.lt (f64.abs (local.get $k2)) (f64.const 16.0)))))

;; zero page 501's outputs (0x1F50000 .. 0x1F50400), count the refusal
(func $psl_refuse (result i32)
  (local $o i32)
  (block $x (loop $l
    (br_if $x (i32.ge_u (local.get $o) (i32.const 0x400)))
    (i64.store (i32.add (global.get $PSL_OUT) (local.get $o)) (i64.const 0))
    (local.set $o (i32.add (local.get $o) (i32.const 8)))
    (br $l)))
  (i32.store offset=0 (global.get $PSL_STATUS) (i32.add (i32.load offset=0 (global.get $PSL_STATUS)) (i32.const 1)))
  (i32.store offset=4 (global.get $PSL_STATUS) (i32.const 0))
  (i32.const 0))

;; the certified point at (field, plants, lam, q, k, form word)
(func $psl_h5 (param $field i32) (param $plants i32) (param $fw i32) (param $lam f64)
  (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $k0 f64) (param $k1 f64) (param $k2 f64) (result i32)
  (i32.store offset=0 (global.get $H5_IN) (local.get $field))
  (i32.store offset=4 (global.get $H5_IN) (local.get $plants))
  (f64.store offset=8  (global.get $H5_IN) (local.get $lam))
  (f64.store offset=16 (global.get $H5_IN) (local.get $q0))
  (f64.store offset=24 (global.get $H5_IN) (local.get $q1))
  (f64.store offset=32 (global.get $H5_IN) (local.get $q2))
  (f64.store offset=40 (global.get $H5_IN) (local.get $k0))
  (f64.store offset=48 (global.get $H5_IN) (local.get $k1))
  (f64.store offset=56 (global.get $H5_IN) (local.get $k2))
  (i32.store offset=64 (global.get $H5_IN) (local.get $fw))
  (call $h5_eval_impl))

;; ---------------------------------------------------------------------------------------------
;; the selectron point (section 1)

;; field 0: I^sel_phi by the pair form, ct = 3 (P-CHARGE: 1)
(func $psl_point0 (param $plants i32) (param $selp i32) (param $fw i32) (param $lam f64)
  (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (local $g i32) (local $sg f64) (local $o i32) (local $c f64) (local $sn f64) (local $ck f64) (local $snk f64)
  (local $ct f64) (local $ct2 f64) (local $t0 f64) (local $tp f64) (local $tm f64)
  (call $psl_list0)
  (call $psl_frame (local.get $fw) (local.get $plants) (local.get $lam) (local.get $k0) (local.get $k1) (local.get $k2))
  (local.set $snk) (local.set $ck)
  (f64.store offset=8  (global.get $PSL_OUT) (local.get $ck))
  (f64.store offset=16 (global.get $PSL_OUT) (local.get $snk))
  (block $x (loop $l
    (br_if $x (i32.ge_u (local.get $g) (i32.const 2)))
    (local.set $sg (if (result f64) (i32.eqz (local.get $g)) (then (f64.const 1.0)) (else (f64.const -1.0))))
    (call $psl_frame (local.get $fw) (local.get $plants) (local.get $lam)
      (f64.add (local.get $k0) (f64.mul (local.get $sg) (local.get $q0)))
      (f64.add (local.get $k1) (f64.mul (local.get $sg) (local.get $q1)))
      (f64.add (local.get $k2) (f64.mul (local.get $sg) (local.get $q2))))
    (local.set $sn) (local.set $c)
    (local.set $o (i32.add (global.get $PSL_OUT) (i32.shl (local.get $g) (i32.const 4))))
    (f64.store offset=24 (local.get $o) (local.get $c))
    (f64.store offset=32 (local.get $o) (local.get $sn))
    (local.set $g (i32.add (local.get $g) (i32.const 1)))
    (br $l)))
  (local.set $ct (if (result f64) (i32.and (local.get $selp) (i32.const 2)) (then (f64.const 1.0)) (else (f64.const 3.0))))
  (local.set $ct2 (f64.mul (f64.const 2.0) (f64.mul (local.get $ct) (local.get $ct))))
  (local.set $t0 (f64.div (local.get $ck) (local.get $snk)))
  (local.set $tp (f64.div (f64.add (local.get $ck) (f64.load offset=24 (global.get $PSL_OUT)))
                          (f64.add (local.get $snk) (f64.load offset=32 (global.get $PSL_OUT)))))
  (local.set $tm (f64.div (f64.add (local.get $ck) (f64.load offset=40 (global.get $PSL_OUT)))
                          (f64.add (local.get $snk) (f64.load offset=48 (global.get $PSL_OUT)))))
  (f64.store offset=0 (global.get $PSL_OUT)
    (f64.mul (f64.neg (local.get $ct2))
             (f64.sub (local.get $t0) (f64.mul (f64.const 0.5) (f64.add (local.get $tp) (local.get $tm)))))))

;; fields 1 to 3: I^sel_A from the certified point's V2, OUT[g], BACK[g] (the point evaluated by the caller)
(func $psl_point_a
  (local $ck f64) (local $snk f64) (local $c0 f64) (local $sn0 f64) (local $c1 f64) (local $sn1 f64)
  (local $tr f64) (local $hs0 f64) (local $hs1 f64) (local $fp f64) (local $dd0 f64) (local $dd1 f64)
  (call $psl_cs3 (i32.add (global.get $PSL_OUT) (i32.const 8)))
  (local.set $ck  (f64.load offset=8  (global.get $PSL_OUT)))
  (local.set $snk (f64.load offset=16 (global.get $PSL_OUT)))
  (local.set $c0  (f64.load offset=24 (global.get $PSL_OUT)))
  (local.set $sn0 (f64.load offset=32 (global.get $PSL_OUT)))
  (local.set $c1  (f64.load offset=40 (global.get $PSL_OUT)))
  (local.set $sn1 (f64.load offset=48 (global.get $PSL_OUT)))
  (local.set $tr (f64.add (f64.add (f64.load offset=0 (global.get $H5_V2)) (f64.load offset=80 (global.get $H5_V2)))
                          (f64.add (f64.load offset=160 (global.get $H5_V2)) (f64.load offset=240 (global.get $H5_V2)))))
  (call $psl_k1 (i32.add (global.get $PSL_TS) (i32.const 128)) (global.get $H5_OUTW) (global.get $H5_BACKW))
  (local.set $hs0 (call $psl_hs (i32.add (global.get $PSL_TS) (i32.const 128))))
  (call $psl_k1 (i32.add (global.get $PSL_TS) (i32.const 128))
    (i32.add (global.get $H5_OUTW) (i32.const 256)) (i32.add (global.get $H5_BACKW) (i32.const 256)))
  (local.set $hs1 (call $psl_hs (i32.add (global.get $PSL_TS) (i32.const 128))))
  (local.set $fp (f64.div (f64.const -0.5) (local.get $snk)))
  (local.set $dd0 (f64.div (f64.neg (f64.add (local.get $ck) (local.get $c0)))
    (f64.mul (f64.mul (f64.mul (f64.const 4.0) (local.get $snk)) (local.get $sn0)) (f64.add (local.get $snk) (local.get $sn0)))))
  (local.set $dd1 (f64.div (f64.neg (f64.add (local.get $ck) (local.get $c1)))
    (f64.mul (f64.mul (f64.mul (f64.const 4.0) (local.get $snk)) (local.get $sn1)) (f64.add (local.get $snk) (local.get $sn1)))))
  (f64.store offset=0 (global.get $PSL_OUT)
    (f64.add (f64.add (f64.mul (local.get $fp) (local.get $tr))
                      (f64.mul (f64.mul (f64.const 0.5) (local.get $dd0)) (local.get $hs0)))
             (f64.mul (f64.mul (f64.const 0.5) (local.get $dd1)) (local.get $hs1)))))

;; ---------------------------------------------------------------------------------------------
;; exports (sections 1 and 2)

(func (export "psl_init")
  (local $i i32)
  ;; h5_init's state (SPEC_HAND5 section 4): its input, output and status zero; HAND-1's list uncached, the read off,
  ;; its constants written
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $i) (i32.const 80)))
    (i64.store (i32.add (global.get $H5_IN) (local.get $i)) (i64.const 0))
    (local.set $i (i32.add (local.get $i) (i32.const 8)))
    (br $l)))
  (f64.store offset=0 (global.get $H5_OUT) (f64.const 0.0))
  (f64.store offset=8 (global.get $H5_OUT) (f64.const 0.0))
  (i32.store offset=0 (global.get $H5_STATUS) (i32.const 0))
  (i32.store offset=4 (global.get $H5_STATUS) (i32.const 0))
  (i32.store offset=16 (global.get $H1_META) (i32.const -1))
  (i32.store offset=20 (global.get $H1_META) (i32.const 0))
  (call $h1_consts)
  ;; page 501
  (drop (call $psl_refuse))
  (i32.store offset=0 (global.get $PSL_STATUS) (i32.const 0))
  (i32.store offset=4 (global.get $PSL_STATUS) (i32.const 0)))
(func (export "psl_out_ptr") (result i32) (global.get $PSL_OUT))
(func (export "psl_mats_ptr") (result i32) (global.get $PSL_MATS))
(func (export "psl_pen_ptr") (result i32) (global.get $PSL_PEN))
(func (export "psl_refusals") (result i32) (i32.load offset=0 (global.get $PSL_STATUS)))

(func (export "psl_eval_args")
  (param $field i32) (param $plants i32) (param $selp i32) (param $fw i32) (param $lam f64)
  (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (result i32)
  (if (i32.eqz (call $psl_ok (local.get $field) (local.get $plants) (local.get $selp) (local.get $fw) (local.get $lam)
                 (local.get $q0) (local.get $q1) (local.get $q2) (local.get $k0) (local.get $k1) (local.get $k2)))
    (then (return (call $psl_refuse))))
  (if (i32.eqz (local.get $field))
    (then
      (call $psl_point0 (local.get $plants) (local.get $selp) (local.get $fw) (local.get $lam)
        (local.get $q0) (local.get $q1) (local.get $q2) (local.get $k0) (local.get $k1) (local.get $k2)))
    (else
      (if (i32.ne (call $psl_h5 (local.get $field) (local.get $plants) (local.get $fw) (local.get $lam)
                    (local.get $q0) (local.get $q1) (local.get $q2) (local.get $k0) (local.get $k1) (local.get $k2))
                  (i32.const 1))
        (then (return (call $psl_refuse))))
      (call $psl_point_a)))
  (i32.store offset=4 (global.get $PSL_STATUS) (i32.const 1))
  (i32.const 1))

(func (export "psl_mats_args")
  (param $field i32) (param $plants i32) (param $selp i32) (param $fw i32) (param $lam f64)
  (param $q0 f64) (param $q1 f64) (param $q2 f64) (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (result i32)
  (local $o i32)
  (if (i32.eqz (call $psl_ok (local.get $field) (local.get $plants) (local.get $selp) (local.get $fw) (local.get $lam)
                 (local.get $q0) (local.get $q1) (local.get $q2) (local.get $k0) (local.get $k1) (local.get $k2)))
    (then (return (call $psl_refuse))))
  (if (i32.ne (call $psl_h5 (local.get $field) (local.get $plants) (local.get $fw) (local.get $lam)
                (local.get $q0) (local.get $q1) (local.get $q2) (local.get $k0) (local.get $k1) (local.get $k2))
              (i32.const 1))
    (then (return (call $psl_refuse))))
  ;; W0 = (EK DK) EK; K0 = herm ts W0 (P-K0: ts W0)
  (call $h5_ede (global.get $PSL_W0) (global.get $H5_EK) (global.get $H5_DK) (global.get $H5_EK))
  (call $psl_ts (i32.add (global.get $PSL_TS) (i32.const 128)) (global.get $PSL_W0))
  (if (i32.and (local.get $selp) (i32.const 1))
    (then
      (block $x (loop $l
        (br_if $x (i32.ge_u (local.get $o) (i32.const 64)))
        (i64.store (i32.add (global.get $PSL_MATS) (local.get $o))
                   (i64.load (i32.add (i32.add (global.get $PSL_TS) (i32.const 128)) (local.get $o))))
        (local.set $o (i32.add (local.get $o) (i32.const 8)))
        (br $l))))
    (else
      (call $psl_hpair (global.get $PSL_MATS) (i32.add (global.get $PSL_TS) (i32.const 128)) (i32.add (global.get $PSL_TS) (i32.const 128)))))
  ;; K2 = herm ts V2
  (call $psl_ts (i32.add (global.get $PSL_TS) (i32.const 128)) (global.get $H5_V2))
  (call $psl_hpair (i32.add (global.get $PSL_MATS) (i32.const 64))
    (i32.add (global.get $PSL_TS) (i32.const 128)) (i32.add (global.get $PSL_TS) (i32.const 128)))
  ;; K1_0, K1_1
  (call $psl_k1 (i32.add (global.get $PSL_MATS) (i32.const 128)) (global.get $H5_OUTW) (global.get $H5_BACKW))
  (call $psl_k1 (i32.add (global.get $PSL_MATS) (i32.const 192))
    (i32.add (global.get $H5_OUTW) (i32.const 256)) (i32.add (global.get $H5_BACKW) (i32.const 256)))
  ;; (c, sn) at k, kq0, kq1
  (call $psl_cs3 (i32.add (global.get $PSL_MATS) (i32.const 256)))
  ;; P = W0^dagger OUT_0
  (call $psl_adj4 (global.get $PSL_WA) (global.get $PSL_W0))
  (call $h5_mul4 (i32.add (global.get $PSL_MATS) (i32.const 512)) (global.get $PSL_WA) (global.get $H5_OUTW))
  (i32.store offset=4 (global.get $PSL_STATUS) (i32.const 1))
  (i32.const 1))

(func (export "psl_pencil_args")
  (param $selp i32) (param $fw i32) (param $lam f64) (param $phi f64) (param $k0 f64) (param $k1 f64) (param $k2 f64)
  (result i32)
  (local $c f64) (local $sn f64) (local $ct f64) (local $sx f64) (local $cx f64)
  (local $pr f64) (local $pi f64) (local $mr f64) (local $mi f64)
  (if (i32.eqz (call $psl_ok (i32.const 0) (i32.const 0) (local.get $selp) (local.get $fw) (local.get $lam)
                 (f64.const 0.0) (f64.const 0.0) (f64.const 0.0) (local.get $k0) (local.get $k1) (local.get $k2)))
    (then (return (call $psl_refuse))))
  (if (i32.eqz (f64.lt (f64.abs (local.get $phi)) (f64.const 1.0)))
    (then (return (call $psl_refuse))))
  (call $psl_list0)
  (call $psl_frame (local.get $fw) (i32.const 0) (local.get $lam) (local.get $k0) (local.get $k1) (local.get $k2))
  (local.set $sn) (local.set $c)
  (local.set $ct (if (result f64) (i32.and (local.get $selp) (i32.const 2)) (then (f64.const 1.0)) (else (f64.const 3.0))))
  (call $l1_sincos (f64.mul (local.get $ct) (local.get $phi)))
  (local.set $cx) (local.set $sx)
  (call $l1_cmul (local.get $cx) (local.get $sx) (local.get $c) (local.get $sn))
  (local.set $pi) (local.set $pr)
  (call $l1_cmul (local.get $cx) (local.get $sx) (local.get $c) (f64.neg (local.get $sn)))
  (local.set $mi) (local.set $mr)
  (f64.store offset=0  (global.get $PSL_PEN) (call $h1_atan2 (local.get $pi) (local.get $pr)))
  (f64.store offset=8  (global.get $PSL_PEN) (call $h1_atan2 (local.get $mi) (local.get $mr)))
  (f64.store offset=16 (global.get $PSL_PEN) (local.get $c))
  (f64.store offset=24 (global.get $PSL_PEN) (local.get $sn))
  (f64.store offset=32 (global.get $PSL_PEN) (local.get $ct))
  (i32.store offset=4 (global.get $PSL_STATUS) (i32.const 1))
  (i32.const 1))
