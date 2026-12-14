;; 30_coarse.wat: the coarse law (SPEC S5). Twin of holon-kernel-ref/src/coarse.rs.
;; Constants are written as exact bit patterns: (f64.reinterpret_i64 (i64.const 0x...)).

;; fdlibm s_atan.c. Branches on |x| against 2^66, 2^-29, 7/16, 11/16, 19/16, 39/16.
(func $atan (param $x f64) (result f64)
  (local $ax f64) (local $xx f64) (local $z f64) (local $w f64)
  (local $s1 f64) (local $s2 f64) (local $hi f64) (local $lo f64)
  (local $id i32) (local $neg i32) (local $r f64)
  (local.set $ax (f64.abs (local.get $x)))
  (local.set $neg (f64.lt (local.get $x) (f64.const 0)))
  ;; huge: |x| >= 2^66 -> atanhi[3] + atanlo[3], signed
  (if (f64.ge (local.get $ax) (f64.const 0x1p66))
    (then
      (local.set $r (f64.add
        (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18))     ;; atanhi[3]
        (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07))))   ;; atanlo[3]
      (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
      (return (local.get $r))))
  (local.set $xx (local.get $x))
  (if (f64.lt (local.get $ax) (f64.const 0.4375))
    (then
      ;; tiny: |x| < 2^-29 -> x
      (if (f64.lt (local.get $ax) (f64.const 0x1p-29))
        (then (return (local.get $x))))
      (local.set $id (i32.const -1)))
    (else
      (if (f64.lt (local.get $ax) (f64.const 1.1875))
        (then
          (if (f64.lt (local.get $ax) (f64.const 0.6875))
            (then
              (local.set $id (i32.const 0))
              ;; (2.0*ax - 1.0) / (2.0 + ax)
              (local.set $xx (f64.div
                (f64.sub (f64.mul (f64.const 2) (local.get $ax)) (f64.const 1))
                (f64.add (f64.const 2) (local.get $ax)))))
            (else
              (local.set $id (i32.const 1))
              ;; (ax - 1.0) / (ax + 1.0)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1))
                (f64.add (local.get $ax) (f64.const 1)))))))
        (else
          (if (f64.lt (local.get $ax) (f64.const 2.4375))
            (then
              (local.set $id (i32.const 2))
              ;; (ax - 1.5) / (1.0 + 1.5*ax)
              (local.set $xx (f64.div
                (f64.sub (local.get $ax) (f64.const 1.5))
                (f64.add (f64.const 1) (f64.mul (f64.const 1.5) (local.get $ax))))))
            (else
              (local.set $id (i32.const 3))
              ;; -1.0 / ax
              (local.set $xx (f64.div (f64.const -1) (local.get $ax)))))))))
  (local.set $z (f64.mul (local.get $xx) (local.get $xx)))
  (local.set $w (f64.mul (local.get $z) (local.get $z)))
  ;; s1 = z*(aT0 + w*(aT2 + w*(aT4 + w*(aT6 + w*(aT8 + w*aT10)))))
  (local.set $s1 (f64.mul (local.get $z)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FD555555555550D))            ;; aT0
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FC24924920083FF))            ;; aT2
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB745CDC54C206E))            ;; aT4
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FB10D66A0D03D51))            ;; aT6
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0x3FA97B4B24760DEB))            ;; aT8
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0x3F90AD3AE322DA11)))))))))))))) ;; aT10
  ;; s2 = w*(aT1 + w*(aT3 + w*(aT5 + w*(aT7 + w*aT9))))
  (local.set $s2 (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFC999999998EBC4))            ;; aT1
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFBC71C6FE231671))            ;; aT3
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFB3B0F2AF749A6D))            ;; aT5
    (f64.mul (local.get $w)
    (f64.add (f64.reinterpret_i64 (i64.const 0xBFADDE2D52DEFD9A))            ;; aT7
    (f64.mul (local.get $w)
             (f64.reinterpret_i64 (i64.const 0xBFA2B4442C6A6C2F))))))))))))     ;; aT9
  ;; id < 0: x - x*(s1+s2)
  (if (i32.lt_s (local.get $id) (i32.const 0))
    (then
      (return (f64.sub (local.get $xx)
        (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2)))))))
  ;; atanhi[id], atanlo[id]
  (if (i32.eq (local.get $id) (i32.const 0))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FDDAC670561BB4F)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7A2B7F222F65E2)))))
  (if (i32.eq (local.get $id) (i32.const 1))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FE921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C81A62633145C07)))))
  (if (i32.eq (local.get $id) (i32.const 2))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FEF730BD281F69B)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C7007887AF0CBBD)))))
  (if (i32.eq (local.get $id) (i32.const 3))
    (then
      (local.set $hi (f64.reinterpret_i64 (i64.const 0x3FF921FB54442D18)))
      (local.set $lo (f64.reinterpret_i64 (i64.const 0x3C91A62633145C07)))))
  ;; r = hi - ((xx*(s1+s2) - lo) - xx)
  (local.set $r (f64.sub (local.get $hi)
    (f64.sub
      (f64.sub (f64.mul (local.get $xx) (f64.add (local.get $s1) (local.get $s2))) (local.get $lo))
      (local.get $xx))))
  (if (local.get $neg) (then (local.set $r (f64.neg (local.get $r)))))
  (local.get $r))

;; x <= -a: 0; x >= a: 1; else 0.5 + INV_PI * atan((b*x) / sqrt(a*a - x*x)).  a at 16, b at 24.
(func $cdf (param $x f64) (result f64)
  (local $a f64) (local $b f64)
  (local.set $a (f64.load offset=16 (i32.const 0)))
  (local.set $b (f64.load offset=24 (i32.const 0)))
  (if (f64.le (local.get $x) (f64.neg (local.get $a))) (then (return (f64.const 0))))
  (if (f64.ge (local.get $x) (local.get $a)) (then (return (f64.const 1))))
  (f64.add (f64.const 0.5)
    (f64.mul (global.get $INV_PI)
      (call $atan
        (f64.div
          (f64.mul (local.get $b) (local.get $x))
          (f64.sqrt (f64.sub
            (f64.mul (local.get $a) (local.get $a))
            (f64.mul (local.get $x) (local.get $x)))))))))

;; mass in centred cells j0..=j1 at frame t (i64 at 8).
(func $bin_mass (param $j0 i32) (param $j1 i32) (result f64)
  (local $t i64) (local $lo i64) (local $hi i64) (local $ft f64) (local $m1 f64) (local $m2 f64)
  (local.set $t (i64.load offset=8 (i32.const 0)))
  (local.set $lo (i64.extend_i32_s (local.get $j0)))
  (local.set $hi (i64.extend_i32_s (local.get $j1)))
  (if (i64.eqz (local.get $t))
    (then
      (return (select (f64.const 1) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (i64.const 0))
          (i64.le_s (i64.const 0) (local.get $hi)))))))
  (if (f64.eq (f64.load offset=24 (i32.const 0)) (f64.const 0))
    (then
      (local.set $m1 (select (f64.const 0.5) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (i64.sub (i64.const 0) (local.get $t)))
          (i64.le_s (i64.sub (i64.const 0) (local.get $t)) (local.get $hi)))))
      (local.set $m2 (select (f64.const 0.5) (f64.const 0)
        (i32.and
          (i64.le_s (local.get $lo) (local.get $t))
          (i64.le_s (local.get $t) (local.get $hi)))))
      (return (f64.add (local.get $m1) (local.get $m2)))))
  (local.set $ft (f64.convert_i64_s (local.get $t)))
  (f64.sub
    (call $cdf (f64.div
      (f64.add (f64.convert_i32_s (local.get $j1)) (f64.const 0.5))
      (local.get $ft)))
    (call $cdf (f64.div
      (f64.sub (f64.convert_i32_s (local.get $j0)) (f64.const 0.5))
      (local.get $ft)))))
