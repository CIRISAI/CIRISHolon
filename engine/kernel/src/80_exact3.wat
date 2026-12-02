;; 80_exact3.wat: the exact-integer arm of tier 1 (SPEC_S1 sections 1 and 4). i32 on a 32^3 lattice,
;; centre (16,16,16), site index x + 32 (y + 32 z), 16 bytes per site at XC3: u_re, u_im, d_re, d_im.
;; The 0.5 factors are dropped, so the stored integer is the amplitude times 2^(4t). x3_t is header @172.

;; one sub-step S_axis(n) (axis 0, 1, 2 = SPEC axes 1, 2, 3): read XC3, write XS3, copy XS3 to XC3
(func $x3_sub (param $axis i32) (param $n i32)
  (local $i i32) (local $end i32) (local $sh i32) (local $st i32) (local $c i32) (local $base i32)
  (local $pm i32) (local $pp i32) (local $po i32)
  (local $mur i32) (local $mui i32) (local $mdr i32) (local $mdi i32)
  (local $pur i32) (local $pui i32) (local $pdr i32) (local $pdi i32)
  (local $t1r i32) (local $t1i i32) (local $t2r i32) (local $t2i i32)
  (local $ar i32) (local $ai i32) (local $br i32) (local $bi i32)
  ;; shift of the axis coordinate and its stride: 0/1, 5/32, 10/1024
  (local.set $sh (i32.mul (local.get $axis) (i32.const 5)))
  (local.set $st (i32.shl (i32.const 1) (local.get $sh)))
  (local.set $end (global.get $XN3))
  (local.set $i (i32.const 0))
  (block $done
    (loop $next
      (br_if $done (i32.ge_u (local.get $i) (local.get $end)))
      (local.set $c (i32.and (i32.shr_u (local.get $i) (local.get $sh)) (i32.const 31)))
      (local.set $base (i32.sub (local.get $i) (i32.mul (local.get $c) (local.get $st))))
      ;; minus site m = c - n, plus site p = c + n, both wrapped & 31 (c - n + 32 >= 30, never negative)
      (local.set $pm (i32.add (global.get $XC3)
        (i32.shl (i32.add (local.get $base)
          (i32.mul (i32.and (i32.sub (i32.add (local.get $c) (i32.const 32)) (local.get $n)) (i32.const 31))
                   (local.get $st))) (i32.const 4))))
      (local.set $pp (i32.add (global.get $XC3)
        (i32.shl (i32.add (local.get $base)
          (i32.mul (i32.and (i32.add (local.get $c) (local.get $n)) (i32.const 31))
                   (local.get $st))) (i32.const 4))))
      (local.set $po (i32.add (global.get $XS3) (i32.shl (local.get $i) (i32.const 4))))
      (local.set $mur (i32.load offset=0 (local.get $pm)))
      (local.set $mui (i32.load offset=4 (local.get $pm)))
      (local.set $mdr (i32.load offset=8 (local.get $pm)))
      (local.set $mdi (i32.load offset=12 (local.get $pm)))
      (local.set $pur (i32.load offset=0 (local.get $pp)))
      (local.set $pui (i32.load offset=4 (local.get $pp)))
      (local.set $pdr (i32.load offset=8 (local.get $pp)))
      (local.set $pdi (i32.load offset=12 (local.get $pp)))
      (if (i32.eq (local.get $axis) (i32.const 0))
        (then
          ;; axis 1: t1 = u(m) + d(m); t2 = u(p) - d(p); u' = t1 + t2; d' = t1 - t2
          (local.set $t1r (i32.add (local.get $mur) (local.get $mdr)))
          (local.set $t1i (i32.add (local.get $mui) (local.get $mdi)))
          (local.set $t2r (i32.sub (local.get $pur) (local.get $pdr)))
          (local.set $t2i (i32.sub (local.get $pui) (local.get $pdi)))
          (i32.store offset=0 (local.get $po) (i32.add (local.get $t1r) (local.get $t2r)))
          (i32.store offset=4 (local.get $po) (i32.add (local.get $t1i) (local.get $t2i)))
          (i32.store offset=8 (local.get $po) (i32.sub (local.get $t1r) (local.get $t2r)))
          (i32.store offset=12 (local.get $po) (i32.sub (local.get $t1i) (local.get $t2i))))
        (else
          (if (i32.eq (local.get $axis) (i32.const 1))
            (then
              ;; axis 2: p = (u_re(m) + d_im(m), u_im(m) - d_re(m)); q = (u_re(p) - d_im(p), u_im(p) + d_re(p))
              (local.set $ar (i32.add (local.get $mur) (local.get $mdi)))
              (local.set $ai (i32.sub (local.get $mui) (local.get $mdr)))
              (local.set $br (i32.sub (local.get $pur) (local.get $pdi)))
              (local.set $bi (i32.add (local.get $pui) (local.get $pdr)))
              (i32.store offset=0 (local.get $po) (i32.add (local.get $ar) (local.get $br)))
              (i32.store offset=4 (local.get $po) (i32.add (local.get $ai) (local.get $bi)))
              (i32.store offset=8 (local.get $po) (i32.sub (local.get $bi) (local.get $ai)))
              (i32.store offset=12 (local.get $po) (i32.sub (local.get $ar) (local.get $br))))
            (else
              ;; axis 3: u' = u(m); d' = d(p)
              (i32.store offset=0 (local.get $po) (local.get $mur))
              (i32.store offset=4 (local.get $po) (local.get $mui))
              (i32.store offset=8 (local.get $po) (local.get $pdr))
              (i32.store offset=12 (local.get $po) (local.get $pdi))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next)))
  ;; copy XS3 to XC3, one i32 at a time
  (local.set $i (i32.const 0))
  (local.set $end (i32.shl (global.get $XN3) (i32.const 2)))
  (block $dc
    (loop $lc
      (br_if $dc (i32.ge_u (local.get $i) (local.get $end)))
      (i32.store
        (i32.add (global.get $XC3) (i32.shl (local.get $i) (i32.const 2)))
        (i32.load (i32.add (global.get $XS3) (i32.shl (local.get $i) (i32.const 2)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $lc))))

(func $x3_init (export "x3_init")
  (local $p i32) (local $end i32)
  (local.set $p (global.get $XC3))
  (local.set $end (i32.add (global.get $XC3) (i32.shl (global.get $XN3) (i32.const 4))))
  (block $d0
    (loop $l0
      (br_if $d0 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l0)))
  (local.set $p (global.get $XS3))
  (local.set $end (i32.add (global.get $XS3) (i32.shl (global.get $XN3) (i32.const 4))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (i32.store (local.get $p) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 4)))
      (br $l1)))
  ;; centre site 16 + 32 (16 + 32 * 16) = 16912: u_re = 1
  (i32.store offset=0
    (i32.add (global.get $XC3) (i32.shl (i32.const 16912) (i32.const 4)))
    (i32.const 1))
  (i32.store (i32.const 172) (i32.const 0)))

;; one frame: S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)
(func $x3_step (export "x3_step")
  (if (i32.ge_s (i32.load (i32.const 172)) (i32.const 7)) (then (return)))
  (call $x3_sub (i32.const 0) (i32.const 1))
  (call $x3_sub (i32.const 1) (i32.const 1))
  (call $x3_sub (i32.const 2) (i32.const 2))
  (call $x3_sub (i32.const 1) (i32.const 1))
  (call $x3_sub (i32.const 0) (i32.const 1))
  (i32.store (i32.const 172) (i32.add (i32.load (i32.const 172)) (i32.const 1))))

(func $x3_norm (export "x3_norm") (result i64)
  (local $i i32) (local $end i32) (local $s i64) (local $v i64)
  (local.set $end (i32.shl (global.get $XN3) (i32.const 2)))
  (block $dn
    (loop $ln
      (br_if $dn (i32.ge_u (local.get $i) (local.get $end)))
      (local.set $v (i64.extend_i32_s
        (i32.load (i32.add (global.get $XC3) (i32.shl (local.get $i) (i32.const 2))))))
      (local.set $s (i64.add (local.get $s) (i64.mul (local.get $v) (local.get $v))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $ln)))
  (local.get $s))

(func $x3_t (export "x3_t") (result i32)
  (i32.load (i32.const 172)))

;; FNV-1a 64 over XC3's 524288 bytes
(func $x3_digest (export "x3_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $XC3))
  (local.set $end (i32.add (global.get $XC3) (i32.shl (global.get $XN3) (i32.const 4))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l1)))
  (local.get $h))
