;; 95_nucleus3.wat -- SPEC_S3: the nucleus, DECLARED. Reads the table at $NUC3 (count i32 @0,
;; m_n f64 @8, u_mev f64 @16, row k at 64 + 32k: Z @0, A @4, spin_2 @8, flags @12,
;; mass_u f64 @16, radius_fm f64 @24). Header (byte offsets): row3 256 i32, refusals3 260 i32,
;; mark_count3n 264 i32, cpp3n 272 f64, t3n 280 i64, binding3 288 f64.

(func $n_rowp (param $k i32) (result i32)
  (i32.add (global.get $NUC3)
    (i32.add (i32.const 64) (i32.shl (local.get $k) (i32.const 5)))))

(func (export "n_init")
  (i32.store offset=256 (i32.const 0) (i32.const -1))
  (i32.store offset=260 (i32.const 0) (i32.const 0))
  (i32.store offset=264 (i32.const 0) (i32.const 0))
  (f64.store offset=272 (i32.const 0) (f64.const 1.0))
  (i64.store offset=280 (i32.const 0) (i64.const 0))
  (f64.store offset=288 (i32.const 0) (f64.const 0.0))
  (i32.store offset=60 (i32.const 0) (i32.const 0)))

;; ledger row (t = t3n, tier = 3, dir 1, quantity, price = cpp3n); stops at 256 rows
(func $n_post (param $q f64)
  (local $c i32) (local $row i32)
  (local.set $c (i32.load offset=60 (i32.const 0)))
  (if (i32.ge_u (local.get $c) (i32.const 256)) (then (return)))
  (local.set $row (i32.add (global.get $LEDGER) (i32.shl (local.get $c) (i32.const 5))))
  (i64.store offset=0 (local.get $row) (i64.load offset=280 (i32.const 0)))
  (i32.store offset=8 (local.get $row) (i32.const 3))
  (i32.store offset=12 (local.get $row) (i32.const 1))
  (f64.store offset=16 (local.get $row) (local.get $q))
  (f64.store offset=24 (local.get $row) (f64.load offset=272 (i32.const 0)))
  (i32.store offset=60 (i32.const 0) (i32.add (local.get $c) (i32.const 1))))

(func (export "n_assemble") (param $z i32) (param $a i32) (result i32)
  (local $k i32) (local $n i32) (local $p i32) (local $b f64)
  (local.set $n (i32.load (global.get $NUC3)))
  (block $done
    (loop $l
      (br_if $done (i32.ge_u (local.get $k) (local.get $n)))
      (local.set $p (call $n_rowp (local.get $k)))
      (if (i32.and
            (i32.eq (i32.load (local.get $p)) (local.get $z))
            (i32.eq (i32.load offset=4 (local.get $p)) (local.get $a)))
        (then
          (local.set $b
            (f64.mul
              (f64.sub
                (f64.add
                  (f64.mul (f64.convert_i32_s (i32.load (local.get $p)))
                           (f64.load offset=16 (call $n_rowp (i32.const 0))))
                  (f64.mul (f64.convert_i32_s (i32.sub (i32.load offset=4 (local.get $p))
                                                       (i32.load (local.get $p))))
                           (f64.load offset=8 (global.get $NUC3))))
                (f64.load offset=16 (local.get $p)))
              (f64.load offset=16 (global.get $NUC3))))
          (i32.store offset=256 (i32.const 0) (local.get $k))
          (f64.store offset=288 (i32.const 0) (local.get $b))
          (call $n_post (local.get $b))
          (return (i32.const 1))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $l)))
  (i32.store offset=260 (i32.const 0) (i32.add (i32.load offset=260 (i32.const 0)) (i32.const 1)))
  (i32.const 0))

(func (export "n_set_view") (param $cpp f64)
  (f64.store offset=272 (i32.const 0) (local.get $cpp)))

;; rewrites the marks: none without a nucleus, else one DECLARED sphere
(func $n_marks
  (local $p i32) (local $r i32)
  (i32.store offset=264 (i32.const 0) (i32.const 0))
  (local.set $r (i32.load offset=256 (i32.const 0)))
  (if (i32.lt_s (local.get $r) (i32.const 0)) (then (return)))
  (local.set $r (call $n_rowp (local.get $r)))
  (local.set $p (global.get $MARKS3N))
  (i64.store (local.get $p) (i64.const 0))
  (i64.store offset=8 (local.get $p) (i64.const 0))
  (i64.store offset=16 (local.get $p) (i64.const 0))
  (i64.store offset=24 (local.get $p) (i64.const 0))
  (i64.store offset=32 (local.get $p) (i64.const 0))
  (i64.store offset=40 (local.get $p) (i64.const 0))
  (i32.store offset=48 (local.get $p) (i32.const 0))
  (f32.store offset=12 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  (f32.store offset=16 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  (f32.store offset=20 (local.get $p) (f32.demote_f64 (f64.load offset=24 (local.get $r))))
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (f64.load offset=16 (local.get $r))))
  (f32.store offset=28 (local.get $p)
    (f32.demote_f64 (f64.convert_i32_s (i32.load (local.get $r)))))
  (f32.store offset=32 (local.get $p)
    (f32.demote_f64 (f64.mul (f64.convert_i32_s (i32.load offset=8 (local.get $r))) (f64.const 0.5))))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (i32.const 255))
  (i32.store offset=44 (local.get $p) (i32.const 1))
  (i32.store8 offset=48 (local.get $p) (i32.const 7))
  (i32.store8 offset=50 (local.get $p) (i32.const 7))
  (i32.store offset=264 (i32.const 0) (i32.const 1)))

(func (export "n_frame") (param $n i32) (result i32)
  (local $r i32)
  (local.set $r (i32.load offset=256 (i32.const 0)))
  (if (i32.ge_s (local.get $r) (i32.const 0))
    (then
      (if (f64.le (f64.mul (f64.const 4.0) (f64.load offset=272 (i32.const 0)))
                  (f64.load offset=24 (call $n_rowp (local.get $r))))
        (then
          (i32.store offset=260 (i32.const 0)
            (i32.add (i32.load offset=260 (i32.const 0)) (i32.const 1)))))))
  (i64.store offset=280 (i32.const 0)
    (i64.add (i64.load offset=280 (i32.const 0)) (i64.extend_i32_s (local.get $n))))
  (call $n_marks)
  (i32.load offset=264 (i32.const 0)))

(func (export "n_z") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

(func (export "n_a") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load offset=4 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

(func (export "n_spin2") (result i32)
  (if (result i32) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (i32.const -1))
    (else (i32.load offset=8 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

(func (export "n_mass") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=16 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

(func (export "n_radius") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=24 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))

(func (export "n_binding") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else (f64.load offset=288 (i32.const 0)))))

(func (export "n_binding_per_nucleon") (result f64)
  (if (result f64) (i32.lt_s (i32.load offset=256 (i32.const 0)) (i32.const 0))
    (then (f64.const 0.0))
    (else
      (f64.div (f64.load offset=288 (i32.const 0))
        (f64.convert_i32_s
          (i32.load offset=4 (call $n_rowp (i32.load offset=256 (i32.const 0)))))))))

(func (export "n_refusals") (result i32)
  (i32.load offset=260 (i32.const 0)))

(func (export "n_t") (result i64)
  (i64.load offset=280 (i32.const 0)))

;; FNV-1a 64 over MARKS3N [0, mark_count3n * 52)
(func (export "n_marks_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS3N))
  (local.set $end
    (i32.add (global.get $MARKS3N) (i32.mul (i32.load offset=264 (i32.const 0)) (i32.const 52))))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l)))
  (local.get $h))
