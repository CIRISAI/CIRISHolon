;; b9_acuity.wat -- SPEC_A1.md (FROZEN 2026-12-04): acuity on the kernel, a post-pass after a draw build.
;; Reads DRAWBUF/DRAWTAB, the camera block at ACUCAM; writes ACUBUF, ACUTAB and the certificate at ACUCERT.
;; It writes no byte of DRAWBUF, DRAWTAB or any tier region. The level tables at ACUTHR are the data segment of
;; the generated fragment ba_table_acu.wat: T[cls][L] f64 x 16 @+0x00, s[cls][L] f64 x 16 @+0x80, CB[L] f64 x 4 @+0x100
;; (index (4 cls + L) * 8). All arithmetic is f64 in the order the spec writes it: no fused operation, no f64.min or
;; f64.max, no transcendental. No import, no memory.grow, no bulk memory.
;; Exports: acuity_apply acu_cam acu_cert acu_ptr acu_tab acu_count acu_rows acuity_digest acuity_test_build.

;; Per-mark verdict (written by $acu_mark, read by $acuity_apply). OUT: 0 inside, 1 outside by the near plane
;; (BEHIND), 2 outside by another plane (OFF). NF: M0 non-finite record. LVL, ERR, REACH: M8, L4, M5. CB: c3 <= 0.
(global $AM_OUT   (mut i32) (i32.const 0))
(global $AM_NF    (mut i32) (i32.const 0))
(global $AM_LVL   (mut i32) (i32.const 0))
(global $AM_CB    (mut i32) (i32.const 0))
(global $AM_ERR   (mut f64) (f64.const 0))
(global $AM_REACH (mut f64) (f64.const 0))
;; Frame constants (F1, F2, F4); the six N_k live in memory at ACUSCR + 0x40 + 8 k.
(global $AF_WF  (mut f64) (f64.const 0))
(global $AF_GW  (mut f64) (f64.const 0))
(global $AF_MPX (mut f64) (f64.const 0))
;; The tile origin found by $acu_origin (M1).
(global $AO_X (mut f64) (f64.const 0))
(global $AO_Y (mut f64) (f64.const 0))
(global $AO_Z (mut f64) (f64.const 0))

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; 1 iff x - x != 0 (NaN or +-inf): the test of R10.
(func $acu_bad (param $x f64) (result i32)
  (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0)))

;; the f64 camera field at ACUCAM + off
(func $acu_cf (param $off i32) (result f64)
  (f64.load (i32.add (global.get $ACUCAM) (local.get $off))))

;; m[i], the camera matrix element i (row-major, ACUCAM + 8 + 8 i)
(func $acu_m (param $i i32) (result f64)
  (f64.load offset=8 (i32.add (global.get $ACUCAM) (i32.shl (local.get $i) (i32.const 3)))))

;; the record's f32 field at byte off, widened (exact)
(func $acu_ld (param $rec i32) (param $off i32) (result f64)
  (f64.promote_f32 (f32.load (i32.add (local.get $rec) (local.get $off)))))

;; the certificate: bump a u32 counter at ACUCERT + off
(func $acu_bump (param $off i32)
  (local $a i32)
  (local.set $a (i32.add (global.get $ACUCERT) (local.get $off)))
  (i32.store (local.get $a) (i32.add (i32.load (local.get $a)) (i32.const 1))))

;; T[cls][L], s[cls][L], CB[L] from ACUTHR (section 3)
(func $acu_T (param $cls i32) (param $L i32) (result f64)
  (f64.load (i32.add (global.get $ACUTHR)
    (i32.shl (i32.add (i32.shl (local.get $cls) (i32.const 2)) (local.get $L)) (i32.const 3)))))
(func $acu_s (param $cls i32) (param $L i32) (result f64)
  (f64.load offset=0x80 (i32.add (global.get $ACUTHR)
    (i32.shl (i32.add (i32.shl (local.get $cls) (i32.const 2)) (local.get $L)) (i32.const 3)))))
(func $acu_cb (param $L i32) (result f64)
  (f64.load offset=0x100 (i32.add (global.get $ACUTHR) (i32.shl (local.get $L) (i32.const 3)))))

;; ---------------------------------------------------------------------------------------------
;; F3: the plane tables (section 2). k = 0..5 = near, left, right, bottom, top, far.

;; the axis row ax of plane k: 2 0 0 1 1 2
(func $acu_ax (param $k i32) (result i32)
  (if (i32.or (i32.eqz (local.get $k)) (i32.eq (local.get $k) (i32.const 5))) (then (return (i32.const 2))))
  (if (i32.le_u (local.get $k) (i32.const 2)) (then (return (i32.const 0))))
  (i32.const 1))

;; the value s_k from the clip components: c3+c2, c3+c0, c3-c0, c3+c1, c3-c1, c3-c2
(func $acu_sk (param $k i32) (param $c0 f64) (param $c1 f64) (param $c2 f64) (param $c3 f64) (result f64)
  (if (i32.eq (local.get $k) (i32.const 0)) (then (return (f64.add (local.get $c3) (local.get $c2)))))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (return (f64.add (local.get $c3) (local.get $c0)))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (return (f64.sub (local.get $c3) (local.get $c0)))))
  (if (i32.eq (local.get $k) (i32.const 3)) (then (return (f64.add (local.get $c3) (local.get $c1)))))
  (if (i32.eq (local.get $k) (i32.const 4)) (then (return (f64.sub (local.get $c3) (local.get $c1)))))
  (f64.sub (local.get $c3) (local.get $c2)))

;; F3: N = sqrt((nx nx + ny ny) + nz nz) for the normal (m[12] +- m[a], m[13] +- m[a+1], m[14] +- m[a+2]);
;; plus = 1 adds, plus = 0 subtracts. Each sum m[12] +- m[a] is one f64 operation.
(func $acu_norm (param $a i32) (param $plus i32) (result f64)
  (local $nx f64) (local $ny f64) (local $nz f64)
  (if (local.get $plus)
    (then
      (local.set $nx (f64.add (call $acu_m (i32.const 12)) (call $acu_m (local.get $a))))
      (local.set $ny (f64.add (call $acu_m (i32.const 13)) (call $acu_m (i32.add (local.get $a) (i32.const 1)))))
      (local.set $nz (f64.add (call $acu_m (i32.const 14)) (call $acu_m (i32.add (local.get $a) (i32.const 2))))))
    (else
      (local.set $nx (f64.sub (call $acu_m (i32.const 12)) (call $acu_m (local.get $a))))
      (local.set $ny (f64.sub (call $acu_m (i32.const 13)) (call $acu_m (i32.add (local.get $a) (i32.const 1)))))
      (local.set $nz (f64.sub (call $acu_m (i32.const 14)) (call $acu_m (i32.add (local.get $a) (i32.const 2)))))))
  (f64.sqrt
    (f64.add
      (f64.add (f64.mul (local.get $nx) (local.get $nx)) (f64.mul (local.get $ny) (local.get $ny)))
      (f64.mul (local.get $nz) (local.get $nz)))))

;; ---------------------------------------------------------------------------------------------
;; F1..F5: the frame constants and the refusal. Returns 0 (ok) or the status of section 6:
;; 1 enable != 1; 3 bad ntile; 2 bad camera field, zero plane normal, bad margin_px or cull; 4 bad row count.
;; The checks run in the order of F5's list (enable, ntile, fields, normals, rows).
(func $acu_frame (result i32)
  (local $i i32) (local $wf f64) (local $gw f64) (local $n f64)
  (if (i32.ne (i32.load (global.get $ACUCAM)) (i32.const 1)) (then (return (i32.const 1))))
  (if (i32.gt_u (i32.load offset=4 (global.get $ACUCAM)) (i32.const 4)) (then (return (i32.const 3))))
  ;; every m element is finite
  (block $dm
    (loop $lm
      (br_if $dm (i32.ge_u (local.get $i) (i32.const 16)))
      (if (call $acu_bad (call $acu_m (local.get $i))) (then (return (i32.const 2))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lm)))
  ;; width 0x88, height 0x90, scale 0x98, focus 0xA0 0xA8 0xB0, eps 0xB8, wnear 0xC0, margin 0xD0: finite
  (local.set $i (i32.const 0x88))
  (block $df
    (loop $lf
      (br_if $df (i32.gt_u (local.get $i) (i32.const 0xB8)))
      (if (call $acu_bad (call $acu_cf (local.get $i))) (then (return (i32.const 2))))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $lf)))
  (if (call $acu_bad (call $acu_cf (i32.const 0xC0))) (then (return (i32.const 2))))
  (if (call $acu_bad (call $acu_cf (i32.const 0xD0))) (then (return (i32.const 2))))
  ;; width, height, scale, eps_px, wnear > 0; margin_px >= 0; cull 0 or 1
  (if (f64.le (call $acu_cf (i32.const 0x88)) (f64.const 0)) (then (return (i32.const 2))))
  (if (f64.le (call $acu_cf (i32.const 0x90)) (f64.const 0)) (then (return (i32.const 2))))
  (if (f64.le (call $acu_cf (i32.const 0x98)) (f64.const 0)) (then (return (i32.const 2))))
  (if (f64.le (call $acu_cf (i32.const 0xB8)) (f64.const 0)) (then (return (i32.const 2))))
  (if (f64.le (call $acu_cf (i32.const 0xC0)) (f64.const 0)) (then (return (i32.const 2))))
  (if (f64.lt (call $acu_cf (i32.const 0xD0)) (f64.const 0)) (then (return (i32.const 2))))
  (if (i32.gt_u (i32.load offset=0xC8 (global.get $ACUCAM)) (i32.const 1)) (then (return (i32.const 2))))
  ;; F1 wf = ((m[12] fx + m[13] fy) + m[14] fz) + m[15]
  (local.set $wf
    (f64.add
      (f64.add
        (f64.add
          (f64.mul (call $acu_m (i32.const 12)) (call $acu_cf (i32.const 0xA0)))
          (f64.mul (call $acu_m (i32.const 13)) (call $acu_cf (i32.const 0xA8))))
        (f64.mul (call $acu_m (i32.const 14)) (call $acu_cf (i32.const 0xB0))))
      (call $acu_m (i32.const 15))))
  (if (f64.le (local.get $wf) (f64.const 0)) (then (return (i32.const 2))))
  ;; F3 the six N_k (stored at ACUSCR + 0x40 + 8 k); a zero N_k refuses
  (local.set $i (i32.const 0))
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (i32.const 6)))
      (if (i32.eqz (local.get $i)) (then (local.set $n (call $acu_norm (i32.const 8) (i32.const 1)))))
      (if (i32.eq (local.get $i) (i32.const 1)) (then (local.set $n (call $acu_norm (i32.const 0) (i32.const 1)))))
      (if (i32.eq (local.get $i) (i32.const 2)) (then (local.set $n (call $acu_norm (i32.const 0) (i32.const 0)))))
      (if (i32.eq (local.get $i) (i32.const 3)) (then (local.set $n (call $acu_norm (i32.const 4) (i32.const 1)))))
      (if (i32.eq (local.get $i) (i32.const 4)) (then (local.set $n (call $acu_norm (i32.const 4) (i32.const 0)))))
      (if (i32.eq (local.get $i) (i32.const 5)) (then (local.set $n (call $acu_norm (i32.const 8) (i32.const 0)))))
      (if (f64.eq (local.get $n) (f64.const 0)) (then (return (i32.const 2))))
      (f64.store offset=0x40 (i32.add (global.get $ACUSCR) (i32.shl (local.get $i) (i32.const 3))) (local.get $n))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (if (i32.gt_u (global.get $DRAW_ROWS) (i32.const 64)) (then (return (i32.const 4))))
  ;; F2 gw = sqrt((m[12] m[12] + m[13] m[13]) + m[14] m[14])
  (local.set $gw
    (f64.sqrt
      (f64.add
        (f64.add
          (f64.mul (call $acu_m (i32.const 12)) (call $acu_m (i32.const 12)))
          (f64.mul (call $acu_m (i32.const 13)) (call $acu_m (i32.const 13))))
        (f64.mul (call $acu_m (i32.const 14)) (call $acu_m (i32.const 14))))))
  (global.set $AF_WF (local.get $wf))
  (global.set $AF_GW (local.get $gw))
  ;; F4 mpx = (2.0 margin_px) / mn, mn = width < height ? width : height
  (global.set $AF_MPX
    (f64.div
      (f64.mul (f64.const 2.0) (call $acu_cf (i32.const 0xD0)))
      (select (call $acu_cf (i32.const 0x88)) (call $acu_cf (i32.const 0x90))
        (f64.lt (call $acu_cf (i32.const 0x88)) (call $acu_cf (i32.const 0x90))))))
  (i32.const 0))

;; M1: the tile origin for a tile id, first match in the table of ntile entries (id u64 @+0, ox oy oz f64 @+8..);
;; an id not in the table has origin (0, 0, 0). Sets AO_X, AO_Y, AO_Z.
(func $acu_origin (param $tile i64)
  (local $i i32) (local $e i32)
  (global.set $AO_X (f64.const 0))
  (global.set $AO_Y (f64.const 0))
  (global.set $AO_Z (f64.const 0))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.load offset=4 (global.get $ACUCAM))))
      (local.set $e (i32.add (global.get $ACUCAM) (i32.add (i32.const 0x100) (i32.shl (local.get $i) (i32.const 5)))))
      (if (i64.eq (i64.load (local.get $e)) (local.get $tile))
        (then
          (global.set $AO_X (f64.load offset=8 (local.get $e)))
          (global.set $AO_Y (f64.load offset=16 (local.get $e)))
          (global.set $AO_Z (f64.load offset=24 (local.get $e)))
          (br $d)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l))))

;; ---------------------------------------------------------------------------------------------
;; M2: c_r = ((m[4r] p0 + m[4r+1] p1) + m[4r+2] p2) + m[4r+3]   (the products first, then the sum)
(func $acu_c (param $r i32) (param $p0 f64) (param $p1 f64) (param $p2 f64) (result f64)
  (local $b i32)
  (local.set $b (i32.shl (local.get $r) (i32.const 2)))
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (call $acu_m (local.get $b)) (local.get $p0))
        (f64.mul (call $acu_m (i32.add (local.get $b) (i32.const 1))) (local.get $p1)))
      (f64.mul (call $acu_m (i32.add (local.get $b) (i32.const 2))) (local.get $p2)))
    (call $acu_m (i32.add (local.get $b) (i32.const 3)))))

;; M2: u_r = ((|m[4r] p0| + |m[4r+1] p1|) + |m[4r+2] p2|) + |m[4r+3]|
(func $acu_u (param $r i32) (param $p0 f64) (param $p1 f64) (param $p2 f64) (result f64)
  (local $b i32)
  (local.set $b (i32.shl (local.get $r) (i32.const 2)))
  (f64.add
    (f64.add
      (f64.add
        (f64.abs (f64.mul (call $acu_m (local.get $b)) (local.get $p0)))
        (f64.abs (f64.mul (call $acu_m (i32.add (local.get $b) (i32.const 1))) (local.get $p1))))
      (f64.abs (f64.mul (call $acu_m (i32.add (local.get $b) (i32.const 2))) (local.get $p2))))
    (f64.abs (call $acu_m (i32.add (local.get $b) (i32.const 3))))))

;; ---------------------------------------------------------------------------------------------
;; M3: the bound B. Helpers: the reach length l of kinds 2, 3, 8 and the largest semi-axis of a sphere.

;; l = sqrt((d0 d0 + d1 d1) + d2 d2), d_i = f64(aux_i) - f64(pos_i); kind 3 (Arc) then forms
;; alt = 0.5 l + sqrt(s1 s1 + s2 s2) and takes l = alt if alt > l.
(func $acu_reach (param $rec i32) (param $kind i32) (result f64)
  (local $d0 f64) (local $d1 f64) (local $d2 f64) (local $l f64) (local $s1 f64) (local $s2 f64) (local $alt f64)
  (local.set $d0 (f64.sub (call $acu_ld (local.get $rec) (i32.const 24)) (call $acu_ld (local.get $rec) (i32.const 0))))
  (local.set $d1 (f64.sub (call $acu_ld (local.get $rec) (i32.const 28)) (call $acu_ld (local.get $rec) (i32.const 4))))
  (local.set $d2 (f64.sub (call $acu_ld (local.get $rec) (i32.const 32)) (call $acu_ld (local.get $rec) (i32.const 8))))
  (local.set $l
    (f64.sqrt
      (f64.add
        (f64.add (f64.mul (local.get $d0) (local.get $d0)) (f64.mul (local.get $d1) (local.get $d1)))
        (f64.mul (local.get $d2) (local.get $d2)))))
  (if (i32.eq (local.get $kind) (i32.const 3))
    (then
      (local.set $s1 (call $acu_ld (local.get $rec) (i32.const 16)))
      (local.set $s2 (call $acu_ld (local.get $rec) (i32.const 20)))
      (local.set $alt
        (f64.add
          (f64.mul (f64.const 0.5) (local.get $l))
          (f64.sqrt (f64.add (f64.mul (local.get $s1) (local.get $s1)) (f64.mul (local.get $s2) (local.get $s2))))))
      (if (f64.gt (local.get $alt) (local.get $l)) (then (local.set $l (local.get $alt))))))
  (local.get $l))

;; the sphere radius of M3: m = |s0|; if |s1| > m then m = |s1|; if |s2| > m then m = |s2|
(func $acu_max3 (param $rec i32) (result f64)
  (local $m f64) (local $a f64)
  (local.set $m (f64.abs (call $acu_ld (local.get $rec) (i32.const 12))))
  (local.set $a (f64.abs (call $acu_ld (local.get $rec) (i32.const 16))))
  (if (f64.gt (local.get $a) (local.get $m)) (then (local.set $m (local.get $a))))
  (local.set $a (f64.abs (call $acu_ld (local.get $rec) (i32.const 20))))
  (if (f64.gt (local.get $a) (local.get $m)) (then (local.set $m (local.get $a))))
  (local.get $m))

;; M3: B = own + reach (kinds 2, 3, 8) or own (otherwise), per the table of section 2.
(func $acu_bound (param $rec i32) (param $kind i32) (param $variant i32) (result f64)
  (local $s0 f64) (local $s1 f64) (local $s2 f64)
  (local.set $s0 (call $acu_ld (local.get $rec) (i32.const 12)))
  (local.set $s1 (call $acu_ld (local.get $rec) (i32.const 16)))
  (local.set $s2 (call $acu_ld (local.get $rec) (i32.const 20)))
  ;; 1 Quad, 9 Patch: sqrt((s0 s0 + s1 s1) + s2 s2) * 0.5
  (if (i32.or (i32.eq (local.get $kind) (i32.const 1)) (i32.eq (local.get $kind) (i32.const 9)))
    (then (return
      (f64.mul
        (f64.sqrt
          (f64.add
            (f64.add (f64.mul (local.get $s0) (local.get $s0)) (f64.mul (local.get $s1) (local.get $s1)))
            (f64.mul (local.get $s2) (local.get $s2))))
        (f64.const 0.5)))))
  ;; 2 Line, 3 Arc: |s0| * 0.5 + reach
  (if (i32.or (i32.eq (local.get $kind) (i32.const 2)) (i32.eq (local.get $kind) (i32.const 3)))
    (then (return
      (f64.add (f64.mul (f64.abs (local.get $s0)) (f64.const 0.5)) (call $acu_reach (local.get $rec) (local.get $kind))))))
  ;; 4 Disc: |s0|
  (if (i32.eq (local.get $kind) (i32.const 4)) (then (return (f64.abs (local.get $s0)))))
  ;; 5 Box, 6 Prism: sqrt(((s0 s0) 0.25 + (s1 s1) 0.25) + s2 s2)
  (if (i32.or (i32.eq (local.get $kind) (i32.const 5)) (i32.eq (local.get $kind) (i32.const 6)))
    (then (return
      (f64.sqrt
        (f64.add
          (f64.add
            (f64.mul (f64.mul (local.get $s0) (local.get $s0)) (f64.const 0.25))
            (f64.mul (f64.mul (local.get $s1) (local.get $s1)) (f64.const 0.25)))
          (f64.mul (local.get $s2) (local.get $s2)))))))
  ;; 7 Sphere: the largest semi-axis
  (if (i32.eq (local.get $kind) (i32.const 7)) (then (return (call $acu_max3 (local.get $rec)))))
  ;; 8 Rod: |s0| + reach
  (if (i32.eq (local.get $kind) (i32.const 8))
    (then (return (f64.add (f64.abs (local.get $s0)) (call $acu_reach (local.get $rec) (local.get $kind))))))
  ;; 10 Glyph: variant & 0x0F != 0 ? |s0| SQRT2 : |s0|
  (if (i32.eq (local.get $kind) (i32.const 10))
    (then
      (if (i32.ne (i32.and (local.get $variant) (i32.const 0x0F)) (i32.const 0))
        (then (return (f64.mul (f64.abs (local.get $s0)) (f64.const 0x1.6a09e667f3bcdp+0)))))
      (return (f64.abs (local.get $s0)))))
  (f64.const 0))

;; M7: the girth radius rho of the kind: Sphere m of M3; Rod, Disc, Glyph |s0|; Line and Arc |s0| * 0.5.
(func $acu_rho (param $rec i32) (param $kind i32) (result f64)
  (if (i32.eq (local.get $kind) (i32.const 7)) (then (return (call $acu_max3 (local.get $rec)))))
  (if (i32.or (i32.eq (local.get $kind) (i32.const 2)) (i32.eq (local.get $kind) (i32.const 3)))
    (then (return (f64.mul (f64.abs (call $acu_ld (local.get $rec) (i32.const 12))) (f64.const 0.5)))))
  (f64.abs (call $acu_ld (local.get $rec) (i32.const 12))))

;; Section 3 "Class of a mark": kind 8: 0; kind 4 and Glyph shape 0: 2; kind 7: 1; kinds 2, 3: 3 if variant & 2 else 0.
(func $acu_class (param $kind i32) (param $variant i32) (result i32)
  (if (i32.eq (local.get $kind) (i32.const 7)) (then (return (i32.const 1))))
  (if (i32.or (i32.eq (local.get $kind) (i32.const 4)) (i32.eq (local.get $kind) (i32.const 10)))
    (then (return (i32.const 2))))
  (if (i32.or (i32.eq (local.get $kind) (i32.const 2)) (i32.eq (local.get $kind) (i32.const 3)))
    (then (if (i32.ne (i32.and (local.get $variant) (i32.const 2)) (i32.const 0)) (then (return (i32.const 3))))))
  (i32.const 0))

;; L4: the error of level L: not an Arc (G * 0.5) s[cls][L]; Arc e_L = ((G * 0.5) s[cls][L]) + (S / CB[L]).
(func $acu_err (param $cls i32) (param $L i32) (param $G f64) (param $arc i32) (param $S f64) (result f64)
  (if (local.get $arc)
    (then (return
      (f64.add
        (f64.mul (f64.mul (local.get $G) (f64.const 0.5)) (call $acu_s (local.get $cls) (local.get $L)))
        (f64.div (local.get $S) (call $acu_cb (local.get $L)))))))
  (f64.mul (f64.mul (local.get $G) (f64.const 0.5)) (call $acu_s (local.get $cls) (local.get $L))))

;; ---------------------------------------------------------------------------------------------
;; M0..M8 for one record. The kind comes from its ROW. The origin is the tile's. Writes AM_*.
(func $acu_mark (param $rec i32) (param $kind i32) (param $ox f64) (param $oy f64) (param $oz f64)
  (local $variant i32) (local $k i32) (local $ax i32) (local $cls i32) (local $L i32) (local $arc i32)
  (local $p0 f64) (local $p1 f64) (local $p2 f64)
  (local $c0 f64) (local $c1 f64) (local $c2 f64) (local $c3 f64)
  (local $u0 f64) (local $u1 f64) (local $u2 f64) (local $u3 f64) (local $uax f64)
  (local $B f64) (local $wmax f64) (local $wmc f64) (local $t f64) (local $v f64) (local $g f64) (local $sk f64)
  (local $wlo f64) (local $wuse f64) (local $G f64) (local $S f64) (local $eps f64) (local $err f64)
  (local $scale f64) (local $h f64) (local $s1 f64) (local $s2 f64)
  (global.set $AM_OUT (i32.const 0))
  (global.set $AM_NF (i32.const 0))
  (global.set $AM_LVL (i32.const 0))
  (global.set $AM_CB (i32.const 0))
  (global.set $AM_ERR (f64.const 0))
  (global.set $AM_REACH (f64.const 0))
  ;; M0: any of the nine f32 fields pos, size, aux (offsets 0..32 step 4), widened, with x - x != 0
  (local.set $k (i32.const 0))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $k) (i32.const 36)))
      (if (call $acu_bad (call $acu_ld (local.get $rec) (local.get $k)))
        (then (global.set $AM_NF (i32.const 1)) (return)))
      (local.set $k (i32.add (local.get $k) (i32.const 4)))
      (br $l0)))
  (local.set $variant (i32.load8_u offset=51 (local.get $rec)))
  ;; M1: p_i = o_i + f64(pos_i)
  (local.set $p0 (f64.add (local.get $ox) (call $acu_ld (local.get $rec) (i32.const 0))))
  (local.set $p1 (f64.add (local.get $oy) (call $acu_ld (local.get $rec) (i32.const 4))))
  (local.set $p2 (f64.add (local.get $oz) (call $acu_ld (local.get $rec) (i32.const 8))))
  ;; M2: c_r and u_r, r = 0..3
  (local.set $c0 (call $acu_c (i32.const 0) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $c1 (call $acu_c (i32.const 1) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $c2 (call $acu_c (i32.const 2) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $c3 (call $acu_c (i32.const 3) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $u0 (call $acu_u (i32.const 0) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $u1 (call $acu_u (i32.const 1) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $u2 (call $acu_u (i32.const 2) (local.get $p0) (local.get $p1) (local.get $p2)))
  (local.set $u3 (call $acu_u (i32.const 3) (local.get $p0) (local.get $p1) (local.get $p2)))
  ;; M3: the bound
  (local.set $B (call $acu_bound (local.get $rec) (local.get $kind) (local.get $variant)))
  ;; M4: wmax = c3 + (B gw); wmc = wmax > 0.0 ? wmax : 0.0
  (local.set $wmax (f64.add (local.get $c3) (f64.mul (local.get $B) (global.get $AF_GW))))
  (local.set $wmc (select (local.get $wmax) (f64.const 0)
    (f64.gt (local.get $wmax) (f64.const 0))))
  ;; M4: the six planes in order; the first that culls decides the class
  (local.set $k (i32.const 0))
  (block $d4
    (loop $l4
      (br_if $d4 (i32.ge_u (local.get $k) (i32.const 6)))
      (local.set $sk (call $acu_sk (local.get $k) (local.get $c0) (local.get $c1) (local.get $c2) (local.get $c3)))
      (local.set $ax (call $acu_ax (local.get $k)))
      (if (i32.eqz (local.get $ax)) (then (local.set $uax (local.get $u0))))
      (if (i32.eq (local.get $ax) (i32.const 1)) (then (local.set $uax (local.get $u1))))
      (if (i32.eq (local.get $ax) (i32.const 2)) (then (local.set $uax (local.get $u2))))
      ;; t = B N_k; for k = 1..4: t = t + (mpx wmc)
      (local.set $t
        (f64.mul (local.get $B)
          (f64.load offset=0x40 (i32.add (global.get $ACUSCR) (i32.shl (local.get $k) (i32.const 3))))))
      (if (i32.lt_u (i32.sub (local.get $k) (i32.const 1)) (i32.const 4))
        (then (local.set $t (f64.add (local.get $t) (f64.mul (global.get $AF_MPX) (local.get $wmc))))))
      ;; v = s_k + t; g = (U ((u3 + u_ax) + t)) + (V32 (u3 + u_ax)); culls if v + g < 0.0
      (local.set $v (f64.add (local.get $sk) (local.get $t)))
      (local.set $g
        (f64.add
          (f64.mul (f64.const 0x1p-48) (f64.add (f64.add (local.get $u3) (local.get $uax)) (local.get $t)))
          (f64.mul (f64.const 0x1p-20) (f64.add (local.get $u3) (local.get $uax)))))
      (if (f64.lt (f64.add (local.get $v) (local.get $g)) (f64.const 0))
        (then
          (global.set $AM_OUT (select (i32.const 1) (i32.const 2) (i32.eqz (local.get $k))))
          (return)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l4)))
  ;; M6: wlo = c3 - B gw; w_use = wlo > wnear ? wlo : wnear
  (local.set $scale (call $acu_cf (i32.const 0x98)))
  (local.set $wlo (f64.sub (local.get $c3) (f64.mul (local.get $B) (global.get $AF_GW))))
  (local.set $wuse (select (local.get $wlo) (call $acu_cf (i32.const 0xC0))
    (f64.gt (local.get $wlo) (call $acu_cf (i32.const 0xC0)))))
  ;; M5: reach_px = ((B scale) wf) / w_use
  (global.set $AM_REACH
    (f64.div (f64.mul (f64.mul (local.get $B) (local.get $scale)) (global.get $AF_WF)) (local.get $wuse)))
  (global.set $AM_CB (f64.le (local.get $c3) (f64.const 0)))
  ;; M8: kinds 1, 5, 6, 9 and Glyph shapes 1..15 have no levels: level 0, error 0.0
  (if (i32.or
        (i32.or (i32.eq (local.get $kind) (i32.const 1)) (i32.eq (local.get $kind) (i32.const 5)))
        (i32.or (i32.eq (local.get $kind) (i32.const 6)) (i32.eq (local.get $kind) (i32.const 9))))
    (then (return)))
  (if (i32.and (i32.eq (local.get $kind) (i32.const 10))
               (i32.ne (i32.and (local.get $variant) (i32.const 0x0F)) (i32.const 0)))
    (then (return)))
  ;; M7: G = ((((2.0 rho) scale) wf) / w_use
  (local.set $G
    (f64.div
      (f64.mul (f64.mul (f64.mul (f64.const 2.0) (call $acu_rho (local.get $rec) (local.get $kind))) (local.get $scale))
        (global.get $AF_WF))
      (local.get $wuse)))
  (local.set $cls (call $acu_class (local.get $kind) (local.get $variant)))
  (local.set $eps (call $acu_cf (i32.const 0xB8)))
  (local.set $arc (i32.eq (local.get $kind) (i32.const 3)))
  (if (local.get $arc)
    (then
      ;; L2: h = sqrt(s1 s1 + s2 s2); Q = (scale wf) / w_use; S = h Q
      (local.set $s1 (call $acu_ld (local.get $rec) (i32.const 16)))
      (local.set $s2 (call $acu_ld (local.get $rec) (i32.const 20)))
      (local.set $h
        (f64.sqrt (f64.add (f64.mul (local.get $s1) (local.get $s1)) (f64.mul (local.get $s2) (local.get $s2)))))
      (local.set $S
        (f64.mul (local.get $h)
          (f64.div (f64.mul (local.get $scale) (global.get $AF_WF)) (local.get $wuse))))))
  (local.set $L (i32.const 0))
  (if (local.get $arc)
    (then
      ;; L2: the first L with e_L <= eps, or 3
      (block $da
        (loop $la
          (local.set $err (call $acu_err (local.get $cls) (local.get $L) (local.get $G) (i32.const 1) (local.get $S)))
          (br_if $da (f64.le (local.get $err) (local.get $eps)))
          (br_if $da (i32.ge_u (local.get $L) (i32.const 3)))
          (local.set $L (i32.add (local.get $L) (i32.const 1)))
          (br $la))))
    (else
      ;; L1: level = 3; for L = 0, 1, 2: if G <= (T[cls][L] eps) then level = L and stop
      (local.set $L (i32.const 3))
      (block $db
          (local.set $k (i32.const 0))
          (loop $lb
            (br_if $db (i32.ge_u (local.get $k) (i32.const 3)))
            (if (f64.le (local.get $G) (f64.mul (call $acu_T (local.get $cls) (local.get $k)) (local.get $eps)))
              (then (local.set $L (local.get $k)) (br $db)))
            (local.set $k (i32.add (local.get $k) (i32.const 1)))
            (br $lb)))))
  ;; L3: a kept mark with its centre behind the eye plane is level 3 (its error is priced at w_use = wnear)
  (if (f64.le (local.get $c3) (f64.const 0)) (then (local.set $L (i32.const 3))))
  ;; L4: the error of the chosen level
  (global.set $AM_LVL (local.get $L))
  (global.set $AM_ERR
    (call $acu_err (local.get $cls) (local.get $L) (local.get $G) (local.get $arc) (local.get $S))))

;; ---------------------------------------------------------------------------------------------
;; the pass (section 7)

;; zero the 0x50-byte certificate, set status
(func $acu_cert_reset (param $status i32)
  (local $i i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 0x50)))
      (i64.store (i32.add (global.get $ACUCERT) (local.get $i)) (i64.const 0))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $l)))
  (i32.store offset=0x18 (global.get $ACUCERT) (local.get $status)))

(func $acu_copy52 (param $dst i32) (param $src i32)
  (i64.store (local.get $dst) (i64.load (local.get $src)))
  (i64.store offset=8 (local.get $dst) (i64.load offset=8 (local.get $src)))
  (i64.store offset=16 (local.get $dst) (i64.load offset=16 (local.get $src)))
  (i64.store offset=24 (local.get $dst) (i64.load offset=24 (local.get $src)))
  (i64.store offset=32 (local.get $dst) (i64.load offset=32 (local.get $src)))
  (i64.store offset=40 (local.get $dst) (i64.load offset=40 (local.get $src)))
  (i32.store offset=48 (local.get $dst) (i32.load offset=48 (local.get $src))))

;; 1 iff the record just judged by $acu_mark is culled: outside, cull = 1 and tag == 0 (section 5)
(func $acu_culled (param $rec i32) (result i32)
  (i32.and
    (i32.and
      (i32.ne (global.get $AM_OUT) (i32.const 0))
      (i32.eq (i32.load offset=0xC8 (global.get $ACUCAM)) (i32.const 1)))
    (i32.eqz (i32.load offset=44 (local.get $rec)))))

(func $acuity_apply (result i32)
  (local $st i32) (local $r i32) (local $row i32) (local $tile i64) (local $kind i32) (local $pinned i32)
  (local $coarse i32) (local $first i32) (local $count i32) (local $i i32) (local $rec i32) (local $L i32)
  (local $pre i32) (local $outc i32) (local $n i32) (local $ro i32) (local $a i32) (local $idx i32)
  (local $em f64) (local $err f64) (local $eps f64)
  (local.set $st (call $acu_frame))
  (if (local.get $st)
    (then
      ;; refusal: status set, every counter zero, no other byte changes
      (call $acu_cert_reset (local.get $st))
      (return (i32.const -1))))
  (call $acu_cert_reset (i32.const 0))
  (i32.store offset=0x1C (global.get $ACUCERT) (global.get $DRAW_COUNT))
  (local.set $eps (call $acu_cf (i32.const 0xB8)))
  (block $drows
    (loop $lrows
      (br_if $drows (i32.ge_u (local.get $r) (global.get $DRAW_ROWS)))
      (local.set $row (i32.add (global.get $DRAWTAB) (i32.mul (local.get $r) (i32.const 24))))
      (local.set $tile (i64.load (local.get $row)))
      (local.set $first (i32.load offset=8 (local.get $row)))
      (local.set $count (i32.load offset=12 (local.get $row)))
      (local.set $kind (i32.load8_u offset=18 (local.get $row)))
      (local.set $pinned (i32.load8_u offset=19 (local.get $row)))
      (local.set $coarse (i32.load8_u offset=20 (local.get $row)))
      (call $acu_origin (local.get $tile))
      ;; Pass 1: M0..M8 per record, count the emitted by level in cnt[4] (ACUSCR + 0x10); no write, no certificate
      (local.set $L (i32.const 0))
      (block $dz (loop $lz
        (br_if $dz (i32.ge_u (local.get $L) (i32.const 4)))
        (i32.store offset=0x10 (i32.add (global.get $ACUSCR) (i32.shl (local.get $L) (i32.const 2))) (i32.const 0))
        (local.set $L (i32.add (local.get $L) (i32.const 1)))
        (br $lz)))
      (local.set $i (i32.const 0))
      (block $d1 (loop $l1
        (br_if $d1 (i32.ge_u (local.get $i) (local.get $count)))
        (local.set $rec (i32.add (global.get $DRAWBUF) (i32.mul (i32.add (local.get $first) (local.get $i)) (i32.const 52))))
        (call $acu_mark (local.get $rec) (local.get $kind) (global.get $AO_X) (global.get $AO_Y) (global.get $AO_Z))
        (if (i32.eqz (call $acu_culled (local.get $rec)))
          (then
            (local.set $a (i32.add (global.get $ACUSCR) (i32.shl (global.get $AM_LVL) (i32.const 2))))
            (i32.store offset=0x10 (local.get $a) (i32.add (i32.load offset=0x10 (local.get $a)) (i32.const 1)))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $l1)))
      ;; Pass 2: for L = 0..3 with cnt > 0 append an output row; first = out_count + prefix; dest[L] = first
      (local.set $pre (i32.const 0))
      (local.set $L (i32.const 0))
      (block $d2 (loop $l2
        (br_if $d2 (i32.ge_u (local.get $L) (i32.const 4)))
        (local.set $a (i32.add (global.get $ACUSCR) (i32.shl (local.get $L) (i32.const 2))))
        (local.set $n (i32.load offset=0x10 (local.get $a)))
        (if (i32.gt_u (local.get $n) (i32.const 0))
          (then
            (local.set $ro (i32.load offset=0x48 (global.get $ACUCERT)))
            (local.set $idx (i32.add (global.get $ACUTAB) (i32.mul (local.get $ro) (i32.const 24))))
            (i64.store (local.get $idx) (local.get $tile))
            (i32.store offset=8 (local.get $idx) (i32.add (local.get $outc) (local.get $pre)))
            (i32.store offset=12 (local.get $idx) (local.get $n))
            ;; bytes 16..23: layer 0, screen 0, kind, pinned, coarse, level, pad 0, pad 0
            (i64.store offset=16 (local.get $idx)
              (i64.or
                (i64.or
                  (i64.shl (i64.extend_i32_u (local.get $kind)) (i64.const 16))
                  (i64.shl (i64.extend_i32_u (local.get $pinned)) (i64.const 24)))
                (i64.or
                  (i64.shl (i64.extend_i32_u (local.get $coarse)) (i64.const 32))
                  (i64.shl (i64.extend_i32_u (local.get $L)) (i64.const 40)))))
            (i32.store (local.get $a) (i32.add (local.get $outc) (local.get $pre)))
            (i32.store offset=0x48 (global.get $ACUCERT) (i32.add (local.get $ro) (i32.const 1)))
            (local.set $pre (i32.add (local.get $pre) (local.get $n)))))
        (local.set $L (i32.add (local.get $L) (i32.const 1)))
        (br $l2)))
      (local.set $outc (i32.add (local.get $outc) (local.get $pre)))
      ;; Pass 3: M0..M8 again; copy each emitted record to ACUBUF + dest[level] 52; the certificate updates here
      (local.set $i (i32.const 0))
      (block $d3 (loop $l3
        (br_if $d3 (i32.ge_u (local.get $i) (local.get $count)))
        (local.set $rec (i32.add (global.get $DRAWBUF) (i32.mul (i32.add (local.get $first) (local.get $i)) (i32.const 52))))
        (call $acu_mark (local.get $rec) (local.get $kind) (global.get $AO_X) (global.get $AO_Y) (global.get $AO_Z))
        (if (call $acu_culled (local.get $rec))
          (then
            (if (i32.eq (global.get $AM_OUT) (i32.const 1))
              (then (call $acu_bump (i32.const 0x28)))
              (else (call $acu_bump (i32.const 0x24)))))
          (else
            (local.set $L (global.get $AM_LVL))
            (local.set $a (i32.add (global.get $ACUSCR) (i32.shl (local.get $L) (i32.const 2))))
            (local.set $idx (i32.load (local.get $a)))
            (i32.store (local.get $a) (i32.add (local.get $idx) (i32.const 1)))
            (call $acu_copy52
              (i32.add (global.get $ACUBUF) (i32.mul (local.get $idx) (i32.const 52)))
              (local.get $rec))
            (call $acu_bump (i32.const 0x20))
            (call $acu_bump (i32.add (i32.const 0x38) (i32.shl (local.get $L) (i32.const 2))))
            (if (global.get $AM_NF)
              (then (call $acu_bump (i32.const 0x4C)))
              (else
                (if (i32.ne (global.get $AM_OUT) (i32.const 0))
                  (then (call $acu_bump (i32.const 0x2C)))
                  (else
                    ;; a kept, inside, finite mark: err_max, reach_px_max (a > b ? a : b), behind_kept, over_eps
                    (local.set $err (global.get $AM_ERR))
                    (local.set $em (f64.load (global.get $ACUCERT)))
                    (f64.store (global.get $ACUCERT)
                      (select (local.get $err) (local.get $em) (f64.gt (local.get $err) (local.get $em))))
                    (local.set $em (f64.load offset=0x10 (global.get $ACUCERT)))
                    (f64.store offset=0x10 (global.get $ACUCERT)
                      (select (global.get $AM_REACH) (local.get $em) (f64.gt (global.get $AM_REACH) (local.get $em))))
                    (if (global.get $AM_CB) (then (call $acu_bump (i32.const 0x30))))
                    (if (f64.gt (local.get $err) (local.get $eps)) (then (call $acu_bump (i32.const 0x34))))))))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $l3)))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $lrows)))
  ;; excess = err_max > eps ? err_max - eps : 0.0
  (local.set $em (f64.load (global.get $ACUCERT)))
  (f64.store offset=8 (global.get $ACUCERT)
    (select (f64.sub (local.get $em) (local.get $eps)) (f64.const 0) (f64.gt (local.get $em) (local.get $eps))))
  (i32.load offset=0x20 (global.get $ACUCERT)))

;; ---------------------------------------------------------------------------------------------
;; the exports

(func (export "acu_cam") (result i32) (global.get $ACUCAM))
(func (export "acu_cert") (result i32) (global.get $ACUCERT))
(func (export "acu_ptr") (result i32) (global.get $ACUBUF))
(func (export "acu_tab") (result i32) (global.get $ACUTAB))
(func (export "acu_count") (result i32) (i32.load offset=0x20 (global.get $ACUCERT)))
(func (export "acu_rows") (result i32) (i32.load offset=0x48 (global.get $ACUCERT)))

;; section 8: h = 0xcbf29ce484222325; for each output row in order fold tile (8 bytes LE), kind (1 byte), level
;; (1 byte), count (4 bytes LE), then the count*52 bytes at ACUBUF + first*52 (FNV-1a 64, $draw_fnv).
(func (export "acuity_digest") (result i64)
  (local $h i64) (local $r i32) (local $row i32) (local $cnt i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $r) (i32.load offset=0x48 (global.get $ACUCERT))))
      (local.set $row (i32.add (global.get $ACUTAB) (i32.mul (local.get $r) (i32.const 24))))
      (local.set $cnt (i32.load offset=12 (local.get $row)))
      (local.set $h (call $draw_fnv (local.get $h) (local.get $row) (i32.const 8)))
      (local.set $h (call $draw_fnv (local.get $h) (i32.add (local.get $row) (i32.const 18)) (i32.const 1)))
      (local.set $h (call $draw_fnv (local.get $h) (i32.add (local.get $row) (i32.const 21)) (i32.const 1)))
      (local.set $h (call $draw_fnv (local.get $h) (i32.add (local.get $row) (i32.const 12)) (i32.const 4)))
      (local.set $h
        (call $draw_fnv (local.get $h)
          (i32.add (global.get $ACUBUF) (i32.mul (i32.load offset=8 (local.get $row)) (i32.const 52)))
          (i32.mul (local.get $cnt) (i32.const 52))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; section 7 acuity_test_build: 1 iff n records at src may not be copied: n < 0 (signed); or, for n > 0, in 64
;; bits with src UNSIGNED: src + 52 n > 0x25B0000 (past memory), or src < 0x25A2800 and src + 52 n > 0x1F10000
;; (the half-open range meets [DRAWBUF, ACUTAB + 0x1800)). An n = 0 source is always accepted.
(func $acu_srcbad (param $src i32) (param $n i32) (result i32)
  (local $e i64)
  (if (i32.lt_s (local.get $n) (i32.const 0)) (then (return (i32.const 1))))
  (if (i32.eqz (local.get $n)) (then (return (i32.const 0))))
  (local.set $e
    (i64.add (i64.extend_i32_u (local.get $src))
             (i64.mul (i64.extend_i32_s (local.get $n)) (i64.const 52))))
  (i32.or
    (i64.gt_u (local.get $e) (i64.const 0x25B0000))
    (i32.and
      (i64.lt_u (i64.extend_i32_u (local.get $src)) (i64.const 0x25A2800))
      (i64.gt_u (local.get $e) (i64.const 0x1F10000)))))

;; the checks first; on refusal count = rows = 0 and -1. Else begin(sum of tagged), a tile per source with n > 0
;; (ids id0..id3, coarse 0), end, then acuity_apply, whose result is returned.
(func (export "acuity_test_build")
  (param $s0 i32) (param $n0 i32) (param $i0 i64)
  (param $s1 i32) (param $n1 i32) (param $i1 i64)
  (param $s2 i32) (param $n2 i32) (param $i2 i64)
  (param $s3 i32) (param $n3 i32) (param $i3 i64)
  (result i32)
  (if (i32.or
        (i32.or (call $acu_srcbad (local.get $s0) (local.get $n0)) (call $acu_srcbad (local.get $s1) (local.get $n1)))
        (i32.or (call $acu_srcbad (local.get $s2) (local.get $n2)) (call $acu_srcbad (local.get $s3) (local.get $n3))))
    (then
      (global.set $DRAW_COUNT (i32.const 0))
      (global.set $DRAW_ROWS (i32.const 0))
      (return (i32.const -1))))
  (call $draw_begin
    (i32.add
      (i32.add (call $draw_tagged (local.get $s0) (local.get $n0)) (call $draw_tagged (local.get $s1) (local.get $n1)))
      (i32.add (call $draw_tagged (local.get $s2) (local.get $n2)) (call $draw_tagged (local.get $s3) (local.get $n3)))))
  (if (i32.gt_s (local.get $n0) (i32.const 0))
    (then (call $draw_tile (local.get $s0) (local.get $n0) (local.get $i0) (i32.const 0))))
  (if (i32.gt_s (local.get $n1) (i32.const 0))
    (then (call $draw_tile (local.get $s1) (local.get $n1) (local.get $i1) (i32.const 0))))
  (if (i32.gt_s (local.get $n2) (i32.const 0))
    (then (call $draw_tile (local.get $s2) (local.get $n2) (local.get $i2) (i32.const 0))))
  (if (i32.gt_s (local.get $n3) (i32.const 0))
    (then (call $draw_tile (local.get $s3) (local.get $n3) (local.get $i3) (i32.const 0))))
  (call $draw_end)
  (call $acuity_apply))

(func (export "acuity_apply") (result i32) (call $acuity_apply))
