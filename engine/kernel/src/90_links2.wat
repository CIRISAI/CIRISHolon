;; 90_links2.wat -- SPEC_S2: the links chain tier (36 complex amplitudes), its closure and marks.
;; Uses $STATE2 $SCR2 $BANK2 $MARKS2 $INIT2 $OPS2 $PROP2 (00_memory), tables from 91_table2,
;; S0's $LEDGER and ledger_count i32 @60.
;; Header: t2 i64 @192, state2 i32 @200, refusals2 i32 @204, bank_t2 i64 @208, cpp2 f64 @216,
;; mark_count2 i32 @224, init_kind2 i32 @228, bank_e2 f64 @232.

;; copy 576 bytes (72 i64 words)
(func $g_copy (param $dst i32) (param $src i32)
  (local $i i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 576)))
      (i64.store (i32.add (local.get $dst) (local.get $i))
        (i64.load (i32.add (local.get $src) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $l))))

(func $g_zero (param $dst i32)
  (local $i i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 576)))
      (i64.store (i32.add (local.get $dst) (local.get $i)) (i64.const 0))
      (local.set $i (i32.add (local.get $i) (i32.const 8)))
      (br $l))))

(func $g_step
  (local $s i32) (local $j i32) (local $u i32) (local $p i32)
  (local $ur f64) (local $ui f64) (local $pr f64) (local $pi f64)
  (local $ar f64) (local $ai f64)
  (local.set $s (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $ar (f64.const 0.0))
      (local.set $ai (f64.const 0.0))
      (local.set $u (i32.add (global.get $PROP2) (i32.mul (local.get $s) (i32.const 576))))
      (local.set $p (global.get $STATE2))
      (local.set $j (i32.const 0))
      (block $jd
        (loop $jl
          (br_if $jd (i32.ge_u (local.get $j) (i32.const 36)))
          (local.set $ur (f64.load (local.get $u)))
          (local.set $ui (f64.load offset=8 (local.get $u)))
          (local.set $pr (f64.load (local.get $p)))
          (local.set $pi (f64.load offset=8 (local.get $p)))
          (local.set $ar
            (f64.add (local.get $ar)
              (f64.sub (f64.mul (local.get $ur) (local.get $pr))
                       (f64.mul (local.get $ui) (local.get $pi)))))
          (local.set $ai
            (f64.add (local.get $ai)
              (f64.add (f64.mul (local.get $ur) (local.get $pi))
                       (f64.mul (local.get $ui) (local.get $pr)))))
          (local.set $u (i32.add (local.get $u) (i32.const 16)))
          (local.set $p (i32.add (local.get $p) (i32.const 16)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $jl)))
      (f64.store (i32.add (global.get $SCR2) (i32.shl (local.get $s) (i32.const 4)))
        (local.get $ar))
      (f64.store offset=8 (i32.add (global.get $SCR2) (i32.shl (local.get $s) (i32.const 4)))
        (local.get $ai))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  (call $g_copy (global.get $STATE2) (global.get $SCR2))
  (i64.store offset=192 (i32.const 0)
    (i64.add (i64.load offset=192 (i32.const 0)) (i64.const 1))))

;; <psi| O |psi> for OPS2 slot
(func $g_expect (param $slot i32) (result f64)
  (local $base i32) (local $s i32) (local $acc f64) (local $re f64) (local $im f64)
  (local $n i32) (local $r i32) (local $pi i32) (local $pj i32)
  (local.set $base (i32.add (global.get $OPS2) (i32.shl (local.get $slot) (i32.const 12))))
  (local.set $acc (f64.const 0.0))
  (local.set $s (i32.const 0))
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $re (f64.load (i32.add (global.get $STATE2) (i32.shl (local.get $s) (i32.const 4)))))
      (local.set $im
        (f64.load offset=8 (i32.add (global.get $STATE2) (i32.shl (local.get $s) (i32.const 4)))))
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.mul
            (f64.load offset=8 (i32.add (local.get $base) (i32.shl (local.get $s) (i32.const 3))))
            (f64.add (f64.mul (local.get $re) (local.get $re))
                     (f64.mul (local.get $im) (local.get $im))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  (local.set $n (i32.load (local.get $base)))
  (local.set $r (i32.add (local.get $base) (i32.const 296)))
  (block $pd
    (loop $pl
      (br_if $pd (i32.eqz (local.get $n)))
      (local.set $pi
        (i32.add (global.get $STATE2) (i32.shl (i32.load (local.get $r)) (i32.const 4))))
      (local.set $pj
        (i32.add (global.get $STATE2) (i32.shl (i32.load offset=4 (local.get $r)) (i32.const 4))))
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.mul
            (f64.mul (f64.const 2.0) (f64.load offset=8 (local.get $r)))
            (f64.add
              (f64.mul (f64.load (local.get $pi)) (f64.load (local.get $pj)))
              (f64.mul (f64.load offset=8 (local.get $pi)) (f64.load offset=8 (local.get $pj)))))))
      (local.set $r (i32.add (local.get $r) (i32.const 16)))
      (local.set $n (i32.sub (local.get $n) (i32.const 1)))
      (br $pl)))
  (local.get $acc))

(func $g_norm_fine (result f64)
  (local $s i32) (local $acc f64) (local $p i32)
  (local.set $acc (f64.const 0.0))
  (local.set $p (global.get $STATE2))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $s) (i32.const 36)))
      (local.set $acc
        (f64.add (local.get $acc)
          (f64.add (f64.mul (f64.load (local.get $p)) (f64.load (local.get $p)))
                   (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $l)))
  (local.get $acc))

;; ledger row (t = t2, tier = 2, dir, quantity, price = cpp2); stops at 256 rows
(func $g_post (param $dir i32) (param $q f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=192 (i32.const 0)))
  (i32.store offset=8 (local.get $row) (i32.const 2))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $q))
  (f64.store offset=24 (local.get $row) (f64.load offset=216 (i32.const 0)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

(func $g_coarsen (result i32)
  (local $e f64)
  (if (i32.eqz (f64.le (f64.abs (call $g_expect (i32.const 1))) (f64.const 1e-9)))
    (then
      (i32.store offset=204 (i32.const 0) (i32.add (i32.load offset=204 (i32.const 0)) (i32.const 1)))
      (return (i32.const 0))))
  (local.set $e (call $g_expect (i32.const 0)))
  (call $g_copy (global.get $BANK2) (global.get $STATE2))
  (call $g_zero (global.get $STATE2))
  (i64.store offset=208 (i32.const 0) (i64.load offset=192 (i32.const 0)))
  (f64.store offset=232 (i32.const 0) (local.get $e))
  (i32.store offset=200 (i32.const 0) (i32.const 1))
  (call $g_post (i32.const 1) (local.get $e))
  (i32.const 1))

(func $g_refine
  (local $target i64)
  (local.set $target (i64.load offset=192 (i32.const 0)))
  (call $g_copy (global.get $STATE2) (global.get $BANK2))
  (i64.store offset=192 (i32.const 0) (i64.load offset=208 (i32.const 0)))
  (block $done
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=192 (i32.const 0)) (local.get $target)))
      (call $g_step)
      (br $again)))
  (i32.store offset=200 (i32.const 0) (i32.const 0))
  (call $g_post (i32.const 2) (call $g_expect (i32.const 0))))

(func (export "g_init") (param $kind i32)
  (call $g_copy (global.get $STATE2)
    (i32.add (global.get $INIT2) (i32.mul (local.get $kind) (i32.const 576))))
  (call $g_zero (global.get $BANK2))
  (i64.store offset=192 (i32.const 0) (i64.const 0))
  (i32.store offset=200 (i32.const 0) (i32.const 0))
  (i32.store offset=204 (i32.const 0) (i32.const 0))
  (i64.store offset=208 (i32.const 0) (i64.const 0))
  (f64.store offset=216 (i32.const 0) (f64.const 1.0))
  (i32.store offset=224 (i32.const 0) (i32.const 0))
  (i32.store offset=228 (i32.const 0) (local.get $kind))
  (f64.store offset=232 (i32.const 0) (f64.const 0.0))
  (i32.store offset=60 (i32.const 0) (i32.const 0)))

(func (export "g_set_view") (param $cpp f64)
  (f64.store offset=216 (i32.const 0) (local.get $cpp)))

(func (export "g_t") (result i64)
  (i64.load offset=192 (i32.const 0)))

(func (export "g_state") (result i32)
  (i32.load offset=200 (i32.const 0)))

(func (export "g_refusals") (result i32)
  (i32.load offset=204 (i32.const 0)))

(func (export "g_norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_norm_fine))
    (else (f64.const 1.0))))

(func $g_energy (export "g_energy") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.const 0)))
    (else (f64.load offset=232 (i32.const 0)))))

(func $g_casimir (export "g_casimir") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.const 1)))
    (else (f64.const 0.0))))

(func $g_site (export "g_site") (param $n i32) (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.add (i32.const 2) (local.get $n))))
    (else (f64.const 0.0))))

(func $g_flux (export "g_flux") (param $n i32) (result f64)
  (if (result f64) (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then (call $g_expect (i32.add (i32.const 6) (local.get $n))))
    (else (f64.const 0.0))))

;; one 52-byte record at MARKS2 + mark_count2*52; bumps mark_count2.
;; pos = (px, 0, 0); size = (sx, sy, sz); aux = (ax, ay, 0); rgba white; angle, detail, variant 0.
(func $g_write
  (param $px f64) (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64) (param $ay f64)
  (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS2) (i32.mul (i32.load offset=224 (i32.const 0)) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (i32.const 255))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=224 (i32.const 0)
    (i32.add (i32.load offset=224 (i32.const 0)) (i32.const 1))))

(func $g_marks
  (local $n i32) (local $v f64)
  (i32.store offset=224 (i32.const 0) (i32.const 0))
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (local.set $n (i32.const 0))
      (block $sd
        (loop $sl
          (br_if $sd (i32.ge_u (local.get $n) (i32.const 4)))
          (local.set $v (call $g_site (local.get $n)))
          (call $g_write
            (f64.sub (f64.convert_i32_s (local.get $n)) (f64.const 1.5))
            (f64.mul (f64.const 0.25) (local.get $v))
            (f64.mul (f64.const 0.25) (local.get $v))
            (f64.mul (f64.const 0.25) (local.get $v))
            (local.get $v) (f64.const 0.0)
            (i32.const 0) (i32.const 7) (i32.const 0))
          (local.set $n (i32.add (local.get $n) (i32.const 1)))
          (br $sl)))
      (local.set $n (i32.const 0))
      (block $ld
        (loop $ll
          (br_if $ld (i32.ge_u (local.get $n) (i32.const 3)))
          (local.set $v (call $g_flux (local.get $n)))
          (call $g_write
            (f64.sub (f64.convert_i32_s (local.get $n)) (f64.const 1.0))
            (f64.const 1.0)
            (f64.mul (f64.const 0.125) (local.get $v))
            (f64.mul (f64.const 0.125) (local.get $v))
            (local.get $v) (f64.const 0.0)
            (i32.const 0) (i32.const 8) (i32.const 0))
          (local.set $n (i32.add (local.get $n) (i32.const 1)))
          (br $ll)))))
  ;; the holon, always, last: kind 7, tag 1, flags = 1 | state2 << 1
  (call $g_write
    (f64.const 0.0)
    (f64.const 2.0) (f64.const 2.0) (f64.const 2.0)
    (call $g_energy) (call $g_casimir)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=200 (i32.const 0)) (i32.const 1)))))

(func (export "g_frame") (param $n i32) (result i32)
  (local $k i32) (local $want_fine i32)
  (local.set $want_fine (f64.le (f64.load offset=216 (i32.const 0)) (f64.const 1.0)))
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (if (i32.eqz (local.get $want_fine))
        (then (drop (call $g_coarsen)))))
    (else
      (if (local.get $want_fine) (then (call $g_refine)))))
  (if (i32.eqz (i32.load offset=200 (i32.const 0)))
    (then
      (local.set $k (local.get $n))
      (block $done
        (loop $again
          (br_if $done (i32.le_s (local.get $k) (i32.const 0)))
          (call $g_step)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      (i64.store offset=192 (i32.const 0)
        (i64.add (i64.load offset=192 (i32.const 0)) (i64.extend_i32_s (local.get $n))))))
  (call $g_marks)
  (i32.load offset=224 (i32.const 0)))

;; FNV-1a 64 over STATE2's 576 bytes
(func (export "g_state_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $STATE2))
  (local.set $end (i32.add (global.get $STATE2) (i32.const 576)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; FNV-1a 64 over MARKS2 [0, mark_count2 * 52)
(func (export "g_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS2))
  (local.set $end
    (i32.add (global.get $MARKS2) (i32.mul (i32.load offset=224 (i32.const 0)) (i32.const 52))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
