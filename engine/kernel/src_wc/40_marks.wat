;; 40_marks.wat: SPEC section 7. One 52-byte Instance record per mark, then the digest and pick.
;; Record: pos f32x3 @0, size f32x3 @12, aux f32x3 @24, angle f32 @36, rgba u8x4 @40, tag u32 @44,
;; kind @48, detail @49, flags @50, variant @51.

;; Writes one record at MARKS + mark_count*52 and bumps mark_count. Every field not named is zero.
;; Params: pos.x, size.x, size.y, aux.x, aux.y (f64, demoted to f32), alpha (0..255), tag, kind, flags.
(func $write_instance (param $px f64) (param $sx f64) (param $sy f64) (param $ax f64) (param $ay f64)
                      (param $alpha i32) (param $tag i32) (param $kind i32) (param $flags i32)
  (local $p i32)
  (local.set $p
    (i32.add (global.get $MARKS) (i32.mul (i32.load (i32.const 56)) (i32.const 52))))
  ;; zero all 52 bytes: six i64 stores (48) and one i32 store (4)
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
  (f32.store offset=24 (local.get $p) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $p) (f32.demote_f64 (local.get $ay)))
  (i32.store8 offset=40 (local.get $p) (i32.const 255))
  (i32.store8 offset=41 (local.get $p) (i32.const 255))
  (i32.store8 offset=42 (local.get $p) (i32.const 255))
  (i32.store8 offset=43 (local.get $p) (local.get $alpha))
  (i32.store offset=44 (local.get $p) (local.get $tag))
  (i32.store8 offset=48 (local.get $p) (local.get $kind))
  (i32.store8 offset=50 (local.get $p) (local.get $flags))
  (i32.store (i32.const 56) (i32.add (i32.load (i32.const 56)) (i32.const 1))))

;; alpha(d) = i32.trunc_f64_u(min(d, 1.0) * 255.0)
(func $alpha (param $d f64) (result i32)
  (i32.trunc_f64_u (f64.mul (f64.min (local.get $d) (f64.const 1.0)) (f64.const 255.0))))

(func $marks_fine
  (local $i i32) (local $c i32) (local $dr f64) (local $dl f64) (local $d f64)
  (block $done
    (loop $next
      (br_if $done (i32.ge_s (local.get $i) (global.get $WIDTH)))
      ;; untagged marks stop once mark_count = budget_marks - 1
      (br_if $done
        (i32.ge_s (i32.load (i32.const 56)) (i32.sub (i32.load (i32.const 64)) (i32.const 1))))
      (local.set $c
        (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5))))
      (local.set $dr
        (f64.add
          (f64.mul (f64.load (local.get $c)) (f64.load (local.get $c)))
          (f64.mul (f64.load offset=8 (local.get $c)) (f64.load offset=8 (local.get $c)))))
      (local.set $dl
        (f64.add
          (f64.mul (f64.load offset=16 (local.get $c)) (f64.load offset=16 (local.get $c)))
          (f64.mul (f64.load offset=24 (local.get $c)) (f64.load offset=24 (local.get $c)))))
      (local.set $d (f64.add (local.get $dr) (local.get $dl)))
      (if (f64.ne (local.get $d) (f64.const 0.0))
        (then
          (call $write_instance
            (f64.convert_i32_s (i32.sub (local.get $i) (global.get $HALF)))
            (f64.const 1.0) (f64.const 1.0)
            (local.get $dr) (local.get $dl)
            (call $alpha (local.get $d))
            (i32.const 0) (i32.const 1) (i32.const 0))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $next))))

(func $marks_coarse
  (local $n i32) (local $i0 i32) (local $i1 i32) (local $j0 i32) (local $j1 i32) (local $m f64)
  (local.set $n (i32.trunc_f64_s (f64.load (i32.const 32))))
  ;; a bin of fewer than one cell would never advance
  (if (i32.lt_s (local.get $n) (i32.const 1)) (then (local.set $n (i32.const 1))))
  (block $done
    (loop $next
      (br_if $done (i32.gt_s (local.get $i0) (i32.sub (global.get $WIDTH) (i32.const 1))))
      (br_if $done
        (i32.ge_s (i32.load (i32.const 56)) (i32.sub (i32.load (i32.const 64)) (i32.const 1))))
      (local.set $i1
        (i32.add (local.get $i0) (i32.sub (local.get $n) (i32.const 1))))
      (if (i32.gt_s (local.get $i1) (i32.const 600)) (then (local.set $i1 (i32.const 600))))
      (local.set $j0 (i32.sub (local.get $i0) (global.get $HALF)))
      (local.set $j1 (i32.sub (local.get $i1) (global.get $HALF)))
      (local.set $m (call $bin_mass (local.get $j0) (local.get $j1)))
      (if (f64.ne (local.get $m) (f64.const 0.0))
        (then
          (call $write_instance
            (f64.mul (f64.convert_i32_s (i32.add (local.get $j0) (local.get $j1))) (f64.const 0.5))
            (f64.convert_i32_s
              (i32.add (i32.sub (local.get $j1) (local.get $j0)) (i32.const 1)))
            (f64.const 1.0)
            (local.get $m) (f64.const 0.0)
            (call $alpha (local.get $m))
            (i32.const 0) (i32.const 1) (i32.const 2))))
      (local.set $i0 (i32.add (local.get $i0) (local.get $n)))
      (br $next))))

(func $marks
  (i32.store (i32.const 56) (i32.const 0))
  (if (i32.eqz (i32.load (i32.const 44)))
    (then (call $marks_fine))
    (else (call $marks_coarse)))
  ;; the holon, always, last: kind 4 (Disc), tag 1, flags = pin | state << 1
  (call $write_instance
    (f64.const 0.0)
    (f64.convert_i32_s (call $reach)) (f64.const 0.0)
    (call $second_moment) (f64.const 0.0)
    (i32.const 255)
    (i32.const 1) (i32.const 4)
    (i32.or (i32.const 1) (i32.shl (i32.load (i32.const 44)) (i32.const 1)))))

;; FNV-1a 64-bit over MARKS[0, mark_count*52) then LEDGER[0, ledger_count*32)
(func $digest (export "digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS))
  (local.set $end
    (i32.add (global.get $MARKS) (i32.mul (i32.load (i32.const 56)) (i32.const 52))))
  (block $d1
    (loop $l1
      (br_if $d1 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l1)))
  (local.set $p (global.get $LEDGER))
  (local.set $end
    (i32.add (global.get $LEDGER) (i32.mul (i32.load (i32.const 60)) (i32.const 32))))
  (block $d2
    (loop $l2
      (br_if $d2 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $l2)))
  (local.get $h))

(func $pick (export "pick") (param $x f64) (result i32)
  (f64.le (f64.abs (local.get $x)) (f64.convert_i32_s (call $reach))))
