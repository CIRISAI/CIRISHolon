;; 70_acuity3.wat -- SPEC_S1 section 4: acuity for the 3-axis tier, and its marks.
;; Uses $L3 $N3 $C3 $CELLS3 $BANK3 $MARKS3 (00_memory), $w3_step $w3_norm_fine $w3_m2_fine
;; $w3_reach_fine $w3_copy $w3_zero (60_walk3), $V3_BITS (61_table3), $V3P_BITS (62_table3p), S0's $LEDGER and ledger_count.
;; Header: t3 i64 @128, state3 i32 @136, bank_t3 i64 @144, cpp3 f64 @152, mark_count3 i32 @160,
;; budget_marks3 i32 @164, budget_work3 i32 @168; ledger_count i32 @60.

(func $w3_set_view (export "w3_set_view") (param $cpp f64)
  (f64.store offset=152 (i32.const 0) (local.get $cpp)))

(func $w3_set_budget (export "w3_set_budget") (param $marks i32) (param $work i32)
  (i32.store offset=164 (i32.const 0) (local.get $marks))
  (i32.store offset=168 (i32.const 0) (local.get $work)))

;; 1 iff cpp3 <= 1.0 and budget_work3 >= 262144
(func $w3_allocate (result i32)
  (i32.and
    (f64.le (f64.load offset=152 (i32.const 0)) (f64.const 1))
    (i32.ge_s (i32.load offset=168 (i32.const 0)) (i32.const 262144))))

;; ledger row (t = t3, tier = 1, dir, quantity, price = cpp3); stops at 256 rows
(func $w3_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=128 (i32.const 0)))
  (i32.store offset=8 (local.get $row) (i32.const 1))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $quantity))
  (f64.store offset=24 (local.get $row) (f64.load offset=152 (i32.const 0)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

(func $w3_coarsen
  (local $q f64)
  (local.set $q (call $w3_norm_fine))
  (call $w3_copy (global.get $BANK3) (global.get $CELLS3))
  (call $w3_zero (global.get $CELLS3))
  (i64.store offset=144 (i32.const 0) (i64.load offset=128 (i32.const 0)))
  (i32.store offset=136 (i32.const 0) (i32.const 1))
  (call $w3_post (i32.const 1) (local.get $q)))

(func $w3_refine
  (local $target i64)
  (local.set $target (i64.load offset=128 (i32.const 0)))
  (call $w3_copy (global.get $CELLS3) (global.get $BANK3))
  (i64.store offset=128 (i32.const 0) (i64.load offset=144 (i32.const 0)))
  (block $done
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=128 (i32.const 0)) (local.get $target)))
      (call $w3_step)
      (br $again)))
  (i32.store offset=136 (i32.const 0) (i32.const 0))
  (call $w3_post (i32.const 2) (call $w3_norm_fine)))

(func $w3_t (export "w3_t") (result i64)
  (i64.load offset=128 (i32.const 0)))

(func $w3_norm (export "w3_norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_norm_fine))
    (else (f64.const 1))))

;; coarse m2 = (4.0 * V), or VP when cycle3 = 1 (SPEC_S1P section 2) * (f64(t3) * f64(t3)), the same for every axis
(func $w3_m2 (export "w3_m2") (param $axis i32) (result f64)
  (local $tf f64)
  (if (result f64) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_m2_fine (local.get $axis)))
    (else
      (local.set $tf (f64.convert_i64_u (i64.load offset=128 (i32.const 0))))
      (f64.mul
        (f64.mul (f64.const 4.0)
          (f64.reinterpret_i64
            (select (global.get $V3P_BITS) (global.get $V3_BITS)
              (i32.eq (i32.load offset=176 (i32.const 0)) (i32.const 1)))))
        (f64.mul (local.get $tf) (local.get $tf))))))

(func $w3_reach (export "w3_reach") (result i32)
  (if (result i32) (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (call $w3_reach_fine))
    (else (i32.shl (i32.wrap_i64 (i64.load offset=128 (i32.const 0))) (i32.const 1)))))

;; one 52-byte record at MARKS3 + mark_count3*52; bumps mark_count3. detail = variant = 0.
(func $w3_write_instance
  (param $px f64) (param $py f64) (param $pz f64)
  (param $sx f64) (param $sy f64) (param $sz f64)
  (param $ax f64)
  (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS3) (i32.mul (i32.load offset=160 (i32.const 0)) (i32.const 52))))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=0 (local.get $p) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $p) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $p) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store offset=160 (i32.const 0)
    (i32.add (i32.load offset=160 (i32.const 0)) (i32.const 1))))

(func $w3_marks
  (local $i i32) (local $c i32) (local $rho f64)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (i32.store offset=160 (i32.const 0) (i32.const 0))
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then
      ;; the fine pass visits only the box (half-width min(2 t3, 32)) in index order; the sites outside it
      ;; have rho == 0.0 and write no mark.
      (local.set $r (call $w3_box (i32.const 0)))
      (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
      (local.set $hi (call $w3_hi (local.get $r)))
      (local.set $z (local.get $lo))
      (block $done
       (loop $zl
        (local.set $y (local.get $lo))
        (loop $yl
         (local.set $x (local.get $lo))
         (loop $next
          (local.set $i
            (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                    (i32.shl (local.get $z) (i32.const 12))))
          (br_if $done (i32.ge_u (local.get $i) (global.get $N3)))
          (br_if $done
            (i32.ge_s (i32.load offset=160 (i32.const 0))
                      (i32.sub (i32.load offset=164 (i32.const 0)) (i32.const 1))))
          (local.set $c
            (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
          (local.set $rho
            (f64.add
              (f64.add
                (f64.add
                  (f64.mul (f64.load (local.get $c)) (f64.load (local.get $c)))
                  (f64.mul (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $c))))
                (f64.mul (f64.load offset=16 (local.get $c)) (f64.load offset=16 (local.get $c))))
              (f64.mul (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $c)))))
          (if (f64.ne (local.get $rho) (f64.const 0.0))
            (then
              (call $w3_write_instance
                (f64.convert_i32_s (i32.sub (i32.and (local.get $i) (i32.const 63)) (i32.const 32)))
                (f64.convert_i32_s
                  (i32.sub (i32.and (i32.shr_u (local.get $i) (i32.const 6)) (i32.const 63)) (i32.const 32)))
                (f64.convert_i32_s (i32.sub (i32.shr_u (local.get $i) (i32.const 12)) (i32.const 32)))
                (f64.const 1.0) (f64.const 1.0) (f64.const 1.0)
                (local.get $rho)
                (i32.trunc_f64_u
                  (f64.mul (f64.min (f64.sqrt (local.get $rho)) (f64.const 1.0)) (f64.const 255.0)))
                (i32.const 0) (i32.const 5) (i32.const 0))))
          (local.set $x (i32.add (local.get $x) (i32.const 1)))
          (br_if $next (i32.le_u (local.get $x) (local.get $hi))))
         (local.set $y (i32.add (local.get $y) (i32.const 1)))
         (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
        (local.set $z (i32.add (local.get $z) (i32.const 1)))
        (br_if $zl (i32.le_u (local.get $z) (local.get $hi)))))))
  ;; the holon, always, last: kind 7 (Sphere), tag 1, flags = 1 | state3 << 1
  (call $w3_write_instance
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.sqrt (call $w3_m2 (i32.const 0)))
    (f64.sqrt (call $w3_m2 (i32.const 1)))
    (f64.sqrt (call $w3_m2 (i32.const 2)))
    (f64.convert_i32_s (call $w3_reach))
    (i32.const 255)
    (i32.const 1) (i32.const 7)
    (i32.or (i32.const 1) (i32.shl (i32.load offset=136 (i32.const 0)) (i32.const 1)))))

(func $w3_frame (export "w3_frame") (param $n i32) (result i32)
  (local $rem i64) (local $n64 i64) (local $k i32)
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then (if (i32.eqz (call $w3_allocate)) (then (call $w3_coarsen))))
    (else (if (call $w3_allocate) (then (call $w3_refine)))))
  (local.set $rem (i64.sub (i64.const 13) (i64.load offset=128 (i32.const 0))))
  (local.set $n64 (i64.extend_i32_s (local.get $n)))
  (if (i64.gt_s (local.get $n64) (local.get $rem)) (then (local.set $n64 (local.get $rem))))
  (if (i64.lt_s (local.get $n64) (i64.const 0)) (then (local.set $n64 (i64.const 0))))
  (if (i32.eqz (i32.load offset=136 (i32.const 0)))
    (then
      (local.set $k (i32.wrap_i64 (local.get $n64)))
      (block $done
        (loop $again
          (br_if $done (i32.eqz (local.get $k)))
          (call $w3_step)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      (i64.store offset=128 (i32.const 0)
        (i64.add (i64.load offset=128 (i32.const 0)) (local.get $n64)))))
  (call $w3_marks)
  (i32.load offset=160 (i32.const 0)))

;; FNV-1a 64-bit over MARKS3 [0, mark_count3 * 52)
(func $w3_marks_digest (export "w3_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS3))
  (local.set $end
    (i32.add (global.get $MARKS3) (i32.mul (i32.load offset=160 (i32.const 0)) (i32.const 52))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
