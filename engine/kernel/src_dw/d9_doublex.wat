;; d9_doublex.wat -- SPEC_S1X amendment 9, lane D-W: the doubling extension of the digit lane for RIPPLES-3 (the coherent recursion
;; with multipliers, W-1; the walker's law and its moments, W-2).
;; Hand-written against the contract (kernel/SPEC_S1X_AMEND9.md, frozen 71f3c7ad), with the operations, operands and order of
;; holon-unify's ripples_dw.rs (the referee). Lane D's leaves ($sd_disp, $sd_kcopy, $sd_weight) and lane C's ($sc_m2mul,
;; $sc_copy64, $sc_popc) are shared; D-W has its own cascade ($sdw_push, $sdw_end) on its own stack. No fused multiply-add, no
;; SIMD, no imports.
;;
;; Header (offsets from $HEADDW): ready 0, refusals 4, built_F 8, r0 12, t 16, pad 20; MULT 0x40 (8 i64); OUTM 0xC0 (6 f64).
;; STACK 0x100 (component c at + 0x200 c, 14 components). GATH 0x1D00 (18 matrices). OUT 0x2180. TCP 0x21C0. TBLP 0x2200.
;; BUF0 0x4000, BUF1 0x7D14000 (each up to 2,049,024 entries of 64 bytes). A_f lies in BUF[(f - 1) mod 2].

(global $HEADDW    i32 (i32.const 0x6F90000))
(global $SDW_STACK i32 (i32.const 0x6F90100))
(global $SDW_GATH  i32 (i32.const 0x6F91D00))
(global $SDW_OUT   i32 (i32.const 0x6F92180))
(global $SDW_TCP   i32 (i32.const 0x6F921C0))
(global $SDW_TBLP  i32 (i32.const 0x6F92200))
(global $SDW_BUF0  i32 (i32.const 0x6F94000))
(global $SDW_BUF1  i32 (i32.const 0xECA4000))

;; ---------------------------------------------------------------------------------------------
;; section 1: D-W's cascade (lane D's $sd_push and $sd_end on $SDW_STACK)

(func $sdw_push (param $c i32) (param $i i64) (param $x f64)
  (local $base i32) (local $d i32) (local $cnt i64) (local $a i32)
  (local.set $base (i32.add (global.get $SDW_STACK) (i32.shl (local.get $c) (i32.const 9))))
  (local.set $d (call $sc_popc (local.get $i)))
  (f64.store (i32.add (local.get $base) (i32.shl (local.get $d) (i32.const 3))) (local.get $x))
  (local.set $cnt (i64.add (local.get $i) (i64.const 1)))
  (block $done
    (loop $comb
      (br_if $done (i64.ne (i64.and (local.get $cnt) (i64.const 1)) (i64.const 0)))
      (local.set $a (i32.add (local.get $base) (i32.shl (i32.sub (local.get $d) (i32.const 1)) (i32.const 3))))
      (f64.store (local.get $a) (f64.add (f64.load (local.get $a)) (f64.load offset=8 (local.get $a))))
      (local.set $d (i32.sub (local.get $d) (i32.const 1)))
      (local.set $cnt (i64.shr_u (local.get $cnt) (i64.const 1)))
      (br $comb))))

(func $sdw_end (param $c i32) (param $n i64) (result f64)
  (local $base i32) (local $d i32) (local $a i32)
  (local.set $base (i32.add (global.get $SDW_STACK) (i32.shl (local.get $c) (i32.const 9))))
  (local.set $d (i32.sub (call $sc_popc (local.get $n)) (i32.const 1)))
  (block $done
    (loop $comb
      (br_if $done (i32.le_s (local.get $d) (i32.const 0)))
      (local.set $a (i32.add (local.get $base) (i32.shl (i32.sub (local.get $d) (i32.const 1)) (i32.const 3))))
      (f64.store (local.get $a) (f64.add (f64.load (local.get $a)) (f64.load offset=8 (local.get $a))))
      (local.set $d (i32.sub (local.get $d) (i32.const 1)))
      (br $comb)))
  (f64.load (local.get $base)))

;; ---------------------------------------------------------------------------------------------
;; section 2: W-1

;; the table entry (r, i) of source t into dst: t 0, 1 lane D's KTAB of that rule; t 2 TBLP (kernel only)
(func $sdw_tcopy (param $t i32) (param $r i32) (param $i i32) (param $dst i32)
  (if (i32.lt_u (local.get $t) (i32.const 2))
    (then (call $sd_kcopy (i32.const 0) (local.get $t) (local.get $r) (local.get $i) (local.get $dst)))
    (else (call $sc_copy64 (i32.add (global.get $SDW_TBLP) (i32.shl (i32.add (i32.mul (local.get $r) (i32.const 18)) (local.get $i)) (i32.const 6)))
                           (local.get $dst)))))

;; the site leaf: GATH[i] = table_r(i) GATH[i] in place for i = 0 .. 17, then each of the 8 components the bound tree over i, into out
(func $sdw_site (param $t i32) (param $r i32) (param $gath i32) (param $out i32)
  (local $i i32) (local $c i32) (local $g i32)
  (loop $lp
    (local.set $g (i32.add (local.get $gath) (i32.shl (local.get $i) (i32.const 6))))
    (call $sdw_tcopy (local.get $t) (local.get $r) (local.get $i) (global.get $SDW_TCP))
    (call $sc_m2mul (global.get $SDW_TCP) (local.get $g) (local.get $g))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $lp (i32.lt_u (local.get $i) (i32.const 18))))
  (loop $lc
    (local.set $i (i32.const 0))
    (loop $li
      (call $sdw_push (local.get $c) (i64.extend_i32_u (local.get $i))
        (f64.load (i32.add (i32.add (local.get $gath) (i32.shl (local.get $i) (i32.const 6))) (i32.shl (local.get $c) (i32.const 3)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $li (i32.lt_u (local.get $i) (i32.const 18))))
    (f64.store (i32.add (local.get $out) (i32.shl (local.get $c) (i32.const 3))) (call $sdw_end (local.get $c) (i64.const 18)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br_if $lc (i32.lt_u (local.get $c) (i32.const 8)))))

;; the multiplier m_f (f in 1 .. 8)
(func $sdw_mult (param $f i32) (result i64)
  (i64.load (i32.add (i32.add (global.get $HEADDW) (i32.const 0x40)) (i32.shl (i32.sub (local.get $f) (i32.const 1)) (i32.const 3)))))
;; H_f = h_f + pad, h_f = m_1 + ... + m_f
(func $sdw_big_h (param $f i32) (result i64)
  (local $k i32) (local $h i64)
  (local.set $k (i32.const 1))
  (block $d (loop $l
    (br_if $d (i32.gt_s (local.get $k) (local.get $f)))
    (local.set $h (i64.add (local.get $h) (call $sdw_mult (local.get $k))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $l)))
  (i64.add (local.get $h) (i64.extend_i32_s (i32.load offset=20 (global.get $HEADDW)))))
(func $sdw_side (param $f i32) (result i64)
  (i64.add (i64.shl (call $sdw_big_h (local.get $f)) (i64.const 1)) (i64.const 1)))
(func $sdw_count (param $f i32) (result i64)
  (local $s i64)
  (local.set $s (call $sdw_side (local.get $f)))
  (i64.mul (i64.mul (local.get $s) (local.get $s)) (local.get $s)))
(func $sdw_buf (param $f i32) (result i32)
  (select (global.get $SDW_BUF0) (global.get $SDW_BUF1) (i32.eqz (i32.rem_u (i32.sub (local.get $f) (i32.const 1)) (i32.const 2)))))
(func $sdw_orient (param $f i32) (result i32)
  (i32.rem_u (i32.sub (i32.add (i32.load offset=12 (global.get $HEADDW)) (local.get $f)) (i32.const 1)) (i32.const 3)))
;; the address of A_f(d), or -1 outside the cube
(func $sdw_at (param $f i32) (param $d0 i64) (param $d1 i64) (param $d2 i64) (result i32)
  (local $h i64) (local $s i64)
  (local.set $h (call $sdw_big_h (local.get $f)))
  (local.set $s (i64.add (i64.shl (local.get $h) (i64.const 1)) (i64.const 1)))
  (if (i32.or (i32.or (i64.gt_u (i64.add (local.get $d0) (local.get $h)) (i64.shl (local.get $h) (i64.const 1)))
                      (i64.gt_u (i64.add (local.get $d1) (local.get $h)) (i64.shl (local.get $h) (i64.const 1))))
              (i64.gt_u (i64.add (local.get $d2) (local.get $h)) (i64.shl (local.get $h) (i64.const 1))))
    (then (return (i32.const -1))))
  (i32.add (call $sdw_buf (local.get $f))
    (i32.wrap_i64 (i64.shl (i64.add (i64.add (local.get $d0) (local.get $h))
                                    (i64.mul (local.get $s) (i64.add (i64.add (local.get $d1) (local.get $h))
                                                                     (i64.mul (local.get $s) (i64.add (local.get $d2) (local.get $h))))))
                           (i64.const 6)))))
;; the gather: the 18 sources of site d of A_f (f >= 2) from A_(f-1) into GATH, the zero matrix where outside
(func $sdw_gather (param $f i32) (param $d0 i64) (param $d1 i64) (param $d2 i64)
  (local $i i32) (local $r i32) (local $m i64) (local $a i32) (local $g i32) (local $k i32)
  (local.set $r (call $sdw_orient (local.get $f)))
  (local.set $m (call $sdw_mult (local.get $f)))
  (loop $l
    (local.set $g (i32.add (global.get $SDW_GATH) (i32.shl (local.get $i) (i32.const 6))))
    (local.set $a (call $sdw_at (i32.sub (local.get $f) (i32.const 1))
      (i64.sub (local.get $d0) (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 0))))
      (i64.sub (local.get $d1) (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 1))))
      (i64.sub (local.get $d2) (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 2))))))
    (if (i32.lt_s (local.get $a) (i32.const 0))
      (then (local.set $k (i32.const 0))
            (loop $z (f64.store (i32.add (local.get $g) (local.get $k)) (f64.const 0.0))
                     (local.set $k (i32.add (local.get $k) (i32.const 8))) (br_if $z (i32.lt_u (local.get $k) (i32.const 64)))))
      (else (call $sc_copy64 (local.get $a) (local.get $g))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 18)))))
;; the coordinates of site k of A_f's cube
(func $sdw_coord (param $f i32) (param $k i64) (param $a i32) (result i64)
  (local $s i64) (local $h i64) (local $q i64)
  (local.set $h (call $sdw_big_h (local.get $f)))
  (local.set $s (i64.add (i64.shl (local.get $h) (i64.const 1)) (i64.const 1)))
  (local.set $q (local.get $k))
  (if (i32.ge_u (local.get $a) (i32.const 1)) (then (local.set $q (i64.div_u (local.get $q) (local.get $s)))))
  (if (i32.ge_u (local.get $a) (i32.const 2)) (then (local.set $q (i64.div_u (local.get $q) (local.get $s)))))
  (i64.sub (i64.rem_u (local.get $q) (local.get $s)) (local.get $h)))

;; A_1 .. A_F; 1, or 0 when a cube exceeds a buffer
(func $sdw_build (param $big_f i32) (result i32)
  (local $f i32) (local $k i64) (local $n i64) (local $p i32) (local $i i32) (local $r i32) (local $m i64)
  (local $d0 i64) (local $d1 i64) (local $d2 i64)
  (local.set $f (i32.const 1))
  (block $chk (loop $c
    (br_if $chk (i32.gt_s (local.get $f) (local.get $big_f)))
    (if (i64.gt_u (call $sdw_count (local.get $f)) (i64.const 2049024)) (then (return (i32.const 0))))
    (local.set $f (i32.add (local.get $f) (i32.const 1)))
    (br $c)))
  ;; A_1: zero, then the slots of frame r_1 at m_1 d
  (local.set $n (call $sdw_count (i32.const 1)))
  (local.set $p (global.get $SDW_BUF0))
  (local.set $k (i64.const 0))
  (block $zd (loop $z
    (br_if $zd (i64.ge_u (local.get $k) (i64.mul (local.get $n) (i64.const 8))))
    (f64.store (i32.add (local.get $p) (i32.wrap_i64 (i64.shl (local.get $k) (i64.const 3)))) (f64.const 0.0))
    (local.set $k (i64.add (local.get $k) (i64.const 1)))
    (br $z)))
  (local.set $r (call $sdw_orient (i32.const 1)))
  (local.set $m (call $sdw_mult (i32.const 1)))
  (loop $l1
    (call $sdw_tcopy (i32.load offset=16 (global.get $HEADDW)) (local.get $r) (local.get $i)
      (call $sdw_at (i32.const 1)
        (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 0)))
        (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 1)))
        (i64.mul (local.get $m) (call $sd_disp (local.get $r) (local.get $i) (i32.const 2)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l1 (i32.lt_u (local.get $i) (i32.const 18))))
  ;; A_f, f >= 2, site by site in index order
  (local.set $f (i32.const 2))
  (block $done (loop $lf
    (br_if $done (i32.gt_s (local.get $f) (local.get $big_f)))
    (local.set $n (call $sdw_count (local.get $f)))
    (local.set $r (call $sdw_orient (local.get $f)))
    (local.set $p (call $sdw_buf (local.get $f)))
    (local.set $k (i64.const 0))
    (block $ds (loop $ls
      (br_if $ds (i64.ge_u (local.get $k) (local.get $n)))
      (local.set $d0 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 0)))
      (local.set $d1 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 1)))
      (local.set $d2 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 2)))
      (call $sdw_gather (local.get $f) (local.get $d0) (local.get $d1) (local.get $d2))
      (call $sdw_site (i32.load offset=16 (global.get $HEADDW)) (local.get $r) (global.get $SDW_GATH)
        (i32.add (local.get $p) (i32.wrap_i64 (i64.shl (local.get $k) (i64.const 6)))))
      (local.set $k (i64.add (local.get $k) (i64.const 1)))
      (br $ls)))
    (local.set $f (i32.add (local.get $f) (i32.const 1)))
    (br $lf)))
  (i32.store offset=8 (global.get $HEADDW) (local.get $big_f))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; section 3: W-2

;; the terms leaf: U, T1, T2, T3, TL, TB of one site, pushed as term i to components 8 .. 13
(func $sdw_terms (param $m i32) (param $d0 i64) (param $d1 i64) (param $d2 i64) (param $ydiv f64) (param $l f64) (param $reach i64) (param $i i64)
  (local $p f64) (local $a0 i64) (local $a1 i64) (local $a2 i64) (local $y0 f64) (local $y1 f64) (local $y2 f64)
  (local $g0 f64) (local $g1 f64) (local $g2 f64)
  (local.set $p (call $sd_weight (local.get $m)))
  (local.set $a0 (select (i64.sub (i64.const 0) (local.get $d0)) (local.get $d0) (i64.lt_s (local.get $d0) (i64.const 0))))
  (local.set $a1 (select (i64.sub (i64.const 0) (local.get $d1)) (local.get $d1) (i64.lt_s (local.get $d1) (i64.const 0))))
  (local.set $a2 (select (i64.sub (i64.const 0) (local.get $d2)) (local.get $d2) (i64.lt_s (local.get $d2) (i64.const 0))))
  (local.set $y0 (f64.div (f64.convert_i64_s (local.get $a0)) (local.get $ydiv)))
  (local.set $y1 (f64.div (f64.convert_i64_s (local.get $a1)) (local.get $ydiv)))
  (local.set $y2 (f64.div (f64.convert_i64_s (local.get $a2)) (local.get $ydiv)))
  (local.set $g0 (f64.sub (f64.const 1.0) (f64.div (f64.convert_i64_s (local.get $a0)) (local.get $l))))
  (local.set $g1 (f64.sub (f64.const 1.0) (f64.div (f64.convert_i64_s (local.get $a1)) (local.get $l))))
  (local.set $g2 (f64.sub (f64.const 1.0) (f64.div (f64.convert_i64_s (local.get $a2)) (local.get $l))))
  (call $sdw_push (i32.const 8) (local.get $i) (local.get $p))
  (call $sdw_push (i32.const 9) (local.get $i) (f64.mul (local.get $p) (f64.add (f64.add (local.get $y0) (local.get $y1)) (local.get $y2))))
  (call $sdw_push (i32.const 10) (local.get $i)
    (f64.mul (local.get $p) (f64.add (f64.add (f64.mul (local.get $y0) (local.get $y1)) (f64.mul (local.get $y0) (local.get $y2)))
                                     (f64.mul (local.get $y1) (local.get $y2)))))
  (call $sdw_push (i32.const 11) (local.get $i) (f64.mul (local.get $p) (f64.mul (f64.mul (local.get $y0) (local.get $y1)) (local.get $y2))))
  (call $sdw_push (i32.const 12) (local.get $i) (f64.mul (local.get $p) (f64.mul (f64.mul (local.get $g0) (local.get $g1)) (local.get $g2))))
  (call $sdw_push (i32.const 13) (local.get $i)
    (select (local.get $p) (f64.const 0.0)
      (i32.or (i32.or (i64.gt_s (local.get $a0) (local.get $reach)) (i64.gt_s (local.get $a1) (local.get $reach)))
              (i64.gt_s (local.get $a2) (local.get $reach))))))

(func $sdw_outm (param $n i64)
  (local $c i32)
  (loop $l
    (f64.store (i32.add (i32.add (global.get $HEADDW) (i32.const 0xC0)) (i32.shl (local.get $c) (i32.const 3)))
      (call $sdw_end (i32.add (local.get $c) (i32.const 8)) (local.get $n)))
    (local.set $c (i32.add (local.get $c) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $c) (i32.const 6)))))

;; ---------------------------------------------------------------------------------------------
;; the exports of lane D-W

(func $sxdw_refuse
  (i32.store offset=4 (global.get $HEADDW) (i32.add (i32.load offset=4 (global.get $HEADDW)) (i32.const 1))))

(func $sxdw_init (export "sxdw_init")
  (local $p i32)
  (local.set $p (global.get $HEADDW))
  (loop $z
    (i64.store (local.get $p) (i64.const 0))
    (local.set $p (i32.add (local.get $p) (i32.const 8)))
    (br_if $z (i32.lt_u (local.get $p) (i32.add (global.get $HEADDW) (i32.const 0x4000)))))
  (i32.store (global.get $HEADDW) (i32.const 1)))

(func $sxdw_refusals (export "sxdw_refusals") (result i32)
  (i32.load offset=4 (global.get $HEADDW)))

(func $sxdw_mult (export "sxdw_mult") (param $i i32) (param $m i32) (result i32)
  (if (i32.or (i32.or (i32.lt_s (local.get $i) (i32.const 1)) (i32.gt_s (local.get $i) (i32.const 8)))
              (i32.or (i32.lt_s (local.get $m) (i32.const 1)) (i32.gt_s (local.get $m) (i32.const 0x100000))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (i64.store (i32.add (i32.add (global.get $HEADDW) (i32.const 0x40)) (i32.shl (i32.sub (local.get $i) (i32.const 1)) (i32.const 3)))
             (i64.extend_i32_s (local.get $m)))
  (i32.const 1))

(func $sxdw_r0 (export "sxdw_r0") (param $r i32) (result i32)
  (if (i32.gt_u (local.get $r) (i32.const 2)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (i32.store offset=12 (global.get $HEADDW) (local.get $r))
  (i32.const 1))

(func $sxdw_pad (export "sxdw_pad") (param $p i32) (result i32)
  (if (i32.gt_u (local.get $p) (i32.const 1)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (i32.store offset=20 (global.get $HEADDW) (local.get $p))
  (i32.const 1))

;; t 0, 1, 2; t = 2 builds TBLP: KTAB rule 0, frame orientation 0 every f64 times 0.999, orientations 1 and 2 copied
(func $sxdw_table (export "sxdw_table") (param $t i32) (result i32)
  (local $r i32) (local $i i32) (local $k i32) (local $a i32)
  (if (i32.gt_u (local.get $t) (i32.const 2)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (i32.store offset=16 (global.get $HEADDW) (local.get $t))
  (if (i32.eq (local.get $t) (i32.const 2))
    (then
      (loop $lr
        (local.set $i (i32.const 0))
        (loop $li
          (local.set $a (i32.add (global.get $SDW_TBLP) (i32.shl (i32.add (i32.mul (local.get $r) (i32.const 18)) (local.get $i)) (i32.const 6))))
          (call $sd_kcopy (i32.const 0) (i32.const 0) (local.get $r) (local.get $i) (local.get $a))
          (if (i32.eqz (local.get $r))
            (then (local.set $k (i32.const 0))
                  (loop $lk
                    (f64.store (i32.add (local.get $a) (local.get $k)) (f64.mul (f64.load (i32.add (local.get $a) (local.get $k))) (f64.const 0.999)))
                    (local.set $k (i32.add (local.get $k) (i32.const 8)))
                    (br_if $lk (i32.lt_u (local.get $k) (i32.const 64))))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br_if $li (i32.lt_u (local.get $i) (i32.const 18))))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br_if $lr (i32.lt_u (local.get $r) (i32.const 3))))))
  (i32.const 1))

;; A_1 .. A_F, F in 1 .. 8 with every multiplier set; 1, or 0 refused
(func $sxdw_build (export "sxdw_build") (param $big_f i32) (result i32)
  (local $k i32)
  (if (i32.or (i32.lt_s (local.get $big_f) (i32.const 1)) (i32.gt_s (local.get $big_f) (i32.const 8))) (then (call $sxdw_refuse) (return (i32.const 0))))
  (local.set $k (i32.const 1))
  (loop $l
    (if (i64.lt_s (call $sdw_mult (local.get $k)) (i64.const 1)) (then (call $sxdw_refuse) (return (i32.const 0))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $l (i32.le_s (local.get $k) (local.get $big_f))))
  (i32.store offset=8 (global.get $HEADDW) (i32.const 0))
  (if (i32.eqz (call $sdw_build (local.get $big_f))) (then (call $sxdw_refuse) (return (i32.const 0))))
  (i32.const 1))

;; one site of A_f into OUT, f in {F, F + 1} (A_(f-1) resident), f >= 2, the site inside A_f's cube; 1, or 0 refused
(func $sxdw_site (export "sxdw_site") (param $f i32) (param $site i32) (result i32)
  (local $big_f i32) (local $k i64)
  (local.set $big_f (i32.load offset=8 (global.get $HEADDW)))
  (if (i32.or (i32.or (i32.lt_s (local.get $f) (i32.const 2)) (i32.eqz (local.get $big_f)))
              (i32.or (i32.lt_s (local.get $f) (local.get $big_f)) (i32.gt_s (local.get $f) (i32.add (local.get $big_f) (i32.const 1)))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (if (i32.gt_s (local.get $f) (i32.const 8)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (if (i64.lt_s (call $sdw_mult (local.get $f)) (i64.const 1)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (local.set $k (i64.extend_i32_u (local.get $site)))
  (if (i32.or (i32.lt_s (local.get $site) (i32.const 0)) (i64.ge_u (local.get $k) (call $sdw_count (local.get $f))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (call $sdw_gather (local.get $f) (call $sdw_coord (local.get $f) (local.get $k) (i32.const 0))
    (call $sdw_coord (local.get $f) (local.get $k) (i32.const 1)) (call $sdw_coord (local.get $f) (local.get $k) (i32.const 2)))
  (call $sdw_site (i32.load offset=16 (global.get $HEADDW)) (call $sdw_orient (local.get $f)) (global.get $SDW_GATH) (global.get $SDW_OUT))
  (i32.const 1))

;; the six trees over sites [lo, lo + n) of A_f (f in {F - 1, F}, f >= 1) into OUTM; 1, or 0 refused
(func $sxdw_mom (export "sxdw_mom") (param $f i32) (param $lo i32) (param $n i32) (param $ydiv f64) (param $l f64) (param $reach i32) (result i32)
  (local $big_f i32) (local $k i64) (local $e i64)
  (local.set $big_f (i32.load offset=8 (global.get $HEADDW)))
  (if (i32.or (i32.or (i32.eqz (local.get $big_f)) (i32.lt_s (local.get $f) (i32.const 1)))
              (i32.or (i32.gt_s (local.get $f) (local.get $big_f)) (i32.lt_s (local.get $f) (i32.sub (local.get $big_f) (i32.const 1)))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (if (i32.or (i32.or (i32.lt_s (local.get $lo) (i32.const 0)) (i32.lt_s (local.get $n) (i32.const 1)))
              (i32.or (i64.gt_u (i64.add (i64.extend_i32_u (local.get $lo)) (i64.extend_i32_u (local.get $n))) (call $sdw_count (local.get $f)))
                      (i32.or (i32.eqz (f64.gt (local.get $ydiv) (f64.const 0.0))) (i32.eqz (f64.ge (local.get $l) (f64.const 1.0))))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (local.set $k (i64.extend_i32_u (local.get $lo)))
  (local.set $e (i64.add (local.get $k) (i64.extend_i32_u (local.get $n))))
  (block $d (loop $ls
    (br_if $d (i64.ge_u (local.get $k) (local.get $e)))
    (call $sdw_terms (i32.add (call $sdw_buf (local.get $f)) (i32.wrap_i64 (i64.shl (local.get $k) (i64.const 6))))
      (call $sdw_coord (local.get $f) (local.get $k) (i32.const 0)) (call $sdw_coord (local.get $f) (local.get $k) (i32.const 1))
      (call $sdw_coord (local.get $f) (local.get $k) (i32.const 2))
      (local.get $ydiv) (local.get $l) (i64.extend_i32_s (local.get $reach)) (i64.sub (local.get $k) (i64.extend_i32_u (local.get $lo))))
    (local.set $k (i64.add (local.get $k) (i64.const 1)))
    (br $ls)))
  (call $sdw_outm (i64.extend_i32_u (local.get $n)))
  (i32.const 1))

;; the six trees over sites [lo, lo + n) of A_(F + 1), each site formed by the site leaf from the built A_F, not stored; 1 or 0
(func $sxdw_mom_next (export "sxdw_mom_next") (param $lo i32) (param $n i32) (param $ydiv f64) (param $l f64) (param $reach i32) (result i32)
  (local $f i32) (local $k i64) (local $e i64) (local $d0 i64) (local $d1 i64) (local $d2 i64)
  (local.set $f (i32.add (i32.load offset=8 (global.get $HEADDW)) (i32.const 1)))
  (if (i32.or (i32.lt_s (local.get $f) (i32.const 2)) (i32.gt_s (local.get $f) (i32.const 8))) (then (call $sxdw_refuse) (return (i32.const 0))))
  (if (i64.lt_s (call $sdw_mult (local.get $f)) (i64.const 1)) (then (call $sxdw_refuse) (return (i32.const 0))))
  (if (i32.or (i32.or (i32.lt_s (local.get $lo) (i32.const 0)) (i32.lt_s (local.get $n) (i32.const 1)))
              (i32.or (i64.gt_u (i64.add (i64.extend_i32_u (local.get $lo)) (i64.extend_i32_u (local.get $n))) (call $sdw_count (local.get $f)))
                      (i32.or (i32.eqz (f64.gt (local.get $ydiv) (f64.const 0.0))) (i32.eqz (f64.ge (local.get $l) (f64.const 1.0))))))
    (then (call $sxdw_refuse) (return (i32.const 0))))
  (local.set $k (i64.extend_i32_u (local.get $lo)))
  (local.set $e (i64.add (local.get $k) (i64.extend_i32_u (local.get $n))))
  (block $d (loop $ls
    (br_if $d (i64.ge_u (local.get $k) (local.get $e)))
    (local.set $d0 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 0)))
    (local.set $d1 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 1)))
    (local.set $d2 (call $sdw_coord (local.get $f) (local.get $k) (i32.const 2)))
    (call $sdw_gather (local.get $f) (local.get $d0) (local.get $d1) (local.get $d2))
    (call $sdw_site (i32.load offset=16 (global.get $HEADDW)) (call $sdw_orient (local.get $f)) (global.get $SDW_GATH) (global.get $SDW_OUT))
    (call $sdw_terms (global.get $SDW_OUT) (local.get $d0) (local.get $d1) (local.get $d2)
      (local.get $ydiv) (local.get $l) (i64.extend_i32_s (local.get $reach)) (i64.sub (local.get $k) (i64.extend_i32_u (local.get $lo))))
    (local.set $k (i64.add (local.get $k) (i64.const 1)))
    (br $ls)))
  (call $sdw_outm (i64.extend_i32_u (local.get $n)))
  (i32.const 1))

;; FNV-1a 64 over each f64's little-endian bytes, component then index order, of A_f (f in {F - 1, F}, f >= 1); refused: 0
(func $sxdw_digest (export "sxdw_digest") (param $f i32) (result i64)
  (local $big_f i32) (local $p i32) (local $end i32) (local $h i64)
  (local.set $big_f (i32.load offset=8 (global.get $HEADDW)))
  (if (i32.or (i32.or (i32.eqz (local.get $big_f)) (i32.lt_s (local.get $f) (i32.const 1)))
              (i32.or (i32.gt_s (local.get $f) (local.get $big_f)) (i32.lt_s (local.get $f) (i32.sub (local.get $big_f) (i32.const 1)))))
    (then (call $sxdw_refuse) (return (i64.const 0))))
  (local.set $p (call $sdw_buf (local.get $f)))
  (local.set $end (i32.add (local.get $p) (i32.wrap_i64 (i64.shl (call $sdw_count (local.get $f)) (i64.const 6)))))
  (local.set $h (i64.const 0xcbf29ce484222325))
  (block $d (loop $l
    (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $l)))
  (local.get $h))
