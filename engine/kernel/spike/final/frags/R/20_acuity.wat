;; 20_acuity.wat -- SPEC section 6: acuity. Coarse totals from SPEC section 5.
;; Uses $fine_zero/$fine_copy/$step_fine/$norm_fine/$m2_fine/$reach_fine from 10_walk.wat
;; and $marks from 40_marks.wat.

;; SPEC 6: set_view(cpp, w)
(func $set_view (export "set_view") (param $cpp f64) (param $w i32)
  (f64.store offset=32 (i32.const 0) (local.get $cpp))
  (i32.store offset=40 (i32.const 0) (local.get $w)))

;; SPEC 6: set_budget(marks, work)
(func $set_budget (export "set_budget") (param $marks i32) (param $work i32)
  (i32.store offset=64 (i32.const 0) (local.get $marks))
  (i32.store offset=68 (i32.const 0) (local.get $work)))

;; SPEC 6: $allocate, 1 (fine) if cpp <= 1.0 and budget_work >= 601, else 0
(func $allocate (result i32)
  (i32.and
    (f64.le (f64.load offset=32 (i32.const 0)) (f64.const 1))
    (i32.ge_s (i32.load offset=68 (i32.const 0)) (i32.const 601))))

;; SPEC 6: $ledger_post(dir, quantity), row (t, tier 0, dir, quantity, price = cpp); stops at 256 rows
(func $ledger_post (param $dir i32) (param $quantity f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=8 (i32.const 0)))
  (i32.store offset=8 (local.get $row) (i32.const 0))
  (i32.store offset=12 (local.get $row) (local.get $dir))
  (f64.store offset=16 (local.get $row) (local.get $quantity))
  (f64.store offset=24 (local.get $row) (f64.load offset=32 (i32.const 0)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

;; SPEC 6: $coarsen
(func $coarsen
  (local $q f64)
  (local.set $q (call $norm_fine))
  (call $fine_copy (global.get $BANK) (global.get $CELLS) (i32.const 2404))
  ;; the fine state is released: a coarse holon carries no cells (SPEC 6, amended)
  (call $fine_zero (global.get $CELLS) (i32.const 2404))
  (i64.store offset=48 (i32.const 0) (i64.load offset=8 (i32.const 0)))
  (i32.store offset=44 (i32.const 0) (i32.const 1))
  (call $ledger_post (i32.const 1) (local.get $q)))

;; SPEC 6: $refine
(func $refine
  (local $target i64)
  (local.set $target (i64.load offset=8 (i32.const 0)))
  (call $fine_copy (global.get $CELLS) (global.get $BANK) (i32.const 2404))
  (i64.store offset=8 (i32.const 0) (i64.load offset=48 (i32.const 0)))
  (block $done
    (loop $again
      (br_if $done (i64.ge_u (i64.load offset=8 (i32.const 0)) (local.get $target)))
      (call $step_fine)
      (br $again)))
  (i32.store offset=44 (i32.const 0) (i32.const 0))
  (call $ledger_post (i32.const 2) (call $norm_fine)))

;; SPEC 6: frame(n) -> mark_count
(func $frame (export "frame") (param $n i32) (result i32)
  (local $rem i64) (local $n64 i64) (local $k i32)
  ;; 1. fine <-> coarse
  (if (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (if (i32.eqz (call $allocate)) (then (call $coarsen))))
    (else (if (call $allocate) (then (call $refine)))))
  ;; 2. n <- clamp(min(n, 300 - t), 0, ..)
  (local.set $rem (i64.sub (i64.const 300) (i64.load offset=8 (i32.const 0))))
  (local.set $n64 (i64.extend_i32_s (local.get $n)))
  (if (i64.gt_s (local.get $n64) (local.get $rem)) (then (local.set $n64 (local.get $rem))))
  (if (i64.lt_s (local.get $n64) (i64.const 0)) (then (local.set $n64 (i64.const 0))))
  (if (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then
      (local.set $k (i32.wrap_i64 (local.get $n64)))
      (block $done
        (loop $again
          (br_if $done (i32.eqz (local.get $k)))
          (call $step_fine)
          (local.set $k (i32.sub (local.get $k) (i32.const 1)))
          (br $again))))
    (else
      (i64.store offset=8 (i32.const 0) (i64.add (i64.load offset=8 (i32.const 0)) (local.get $n64)))))
  ;; 3. marks
  (call $marks)
  (i32.load offset=56 (i32.const 0)))

;; SPEC 6: t() -> frames taken
(func $t (export "t") (result i64)
  (i64.load offset=8 (i32.const 0)))

;; SPEC 6 / 5: norm(), fine total or coarse 1.0
(func $norm (export "norm") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $norm_fine))
    (else (f64.const 1))))

;; SPEC 6 / 5: second_moment(), fine total or coarse (1 - b) * (f64(t) * f64(t))
(func $second_moment (export "second_moment") (result f64)
  (if (result f64) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $m2_fine))
    (else
      (f64.mul
        (f64.sub (f64.const 1) (f64.load offset=24 (i32.const 0)))
        (f64.mul
          (f64.convert_i64_u (i64.load offset=8 (i32.const 0)))
          (f64.convert_i64_u (i64.load offset=8 (i32.const 0))))))))

;; SPEC 6 / 5: reach(), fine total or coarse t
(func $reach (export "reach") (result i32)
  (if (result i32) (i32.eqz (i32.load offset=44 (i32.const 0)))
    (then (call $reach_fine))
    (else (i32.wrap_i64 (i64.load offset=8 (i32.const 0))))))
