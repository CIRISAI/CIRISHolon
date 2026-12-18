;; philology test: one added comment line
;; 10_walk.wat -- SPEC section 4: the fine law. Referee: holon_closure::walk::Walk.

;; helper (section 4 steps 2-3): zero `words` i64 words from `base`.
(func $fine_zero (param $base i32) (param $words i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (i32.shl (local.get $words) (i32.const 3))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (i64.store (local.get $base) (i64.const 0))
      (local.set $base (i32.add (local.get $base) (i32.const 8)))
      (br $again))))

;; helper: copy `words` i64 words from `src` to `dst` (regions never overlap).
(func $fine_copy (param $dst i32) (param $src i32) (param $words i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $src) (i32.shl (local.get $words) (i32.const 3))))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $src) (local.get $end)))
      (i64.store (local.get $dst) (i64.load (local.get $src)))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
      (br $again))))

;; helper: ((r_re*r_re + r_im*r_im) + l_re*l_re) + l_im*l_im for the cell at `p` (section 4 totals).
(func $walk_sum4 (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; SPEC 4: init(a)
(func $init (export "init") (param $a f64)
  (local $b f64)
  ;; 1. clamp, b
  (local.set $a (f64.max (f64.const 0) (f64.min (f64.const 1) (local.get $a))))
  (local.set $b (f64.sqrt (f64.sub (f64.const 1) (f64.mul (local.get $a) (local.get $a)))))
  (f64.store offset=16 (i32.const 0) (local.get $a))
  (f64.store offset=24 (i32.const 0) (local.get $b))
  ;; 2. zero CELLS, SCRATCH, BANK (601*32/8 = 2404 words each); the start cell
  (call $fine_zero (global.get $CELLS) (i32.const 2404))
  (call $fine_zero (global.get $SCRATCH) (i32.const 2404))
  (call $fine_zero (global.get $BANK) (i32.const 2404))
  ;; cell 300: r = (H, 0), l = (0, H)
  (f64.store offset=9600 (global.get $CELLS) (global.get $H))
  (f64.store offset=9624 (global.get $CELLS) (global.get $H))
  ;; 3. header
  (i64.store offset=8 (i32.const 0) (i64.const 0))
  (i32.store offset=44 (i32.const 0) (i32.const 0))
  (i64.store offset=48 (i32.const 0) (i64.const 0))
  (i32.store offset=56 (i32.const 0) (i32.const 0))
  (i32.store offset=60 (i32.const 0) (i32.const 0))
  (f64.store offset=32 (i32.const 0) (f64.const 1))
  (i32.store offset=40 (i32.const 0) (i32.const 601))
  (i32.store offset=64 (i32.const 0) (i32.const 1024))
  (i32.store offset=68 (i32.const 0) (i32.const 601))
  (i32.store offset=0 (i32.const 0) (i32.const 1)))

;; SPEC 4: $step_fine, one frame, read then travel
(func $step_fine
  (local $a f64) (local $b f64)
  (local $rre f64) (local $rim f64) (local $lre f64) (local $lim f64)
  (local $p i32) (local $end i32) (local $i i32) (local $q i32)
  (local.set $a (f64.load offset=16 (i32.const 0)))
  (local.set $b (f64.load offset=24 (i32.const 0)))
  ;; 1. read, in place, from the OLD values held in locals
  (local.set $p (global.get $CELLS))
  (local.set $end (i32.add (global.get $CELLS) (i32.mul (global.get $WIDTH) (i32.const 32))))
  (loop $read
    (local.set $rre (f64.load offset=0 (local.get $p)))
    (local.set $rim (f64.load offset=8 (local.get $p)))
    (local.set $lre (f64.load offset=16 (local.get $p)))
    (local.set $lim (f64.load offset=24 (local.get $p)))
    (f64.store offset=0 (local.get $p)
      (f64.add (f64.mul (local.get $a) (local.get $rre)) (f64.mul (local.get $b) (local.get $lre))))
    (f64.store offset=8 (local.get $p)
      (f64.add (f64.mul (local.get $a) (local.get $rim)) (f64.mul (local.get $b) (local.get $lim))))
    (f64.store offset=16 (local.get $p)
      (f64.sub (f64.mul (local.get $b) (local.get $rre)) (f64.mul (local.get $a) (local.get $lre))))
    (f64.store offset=24 (local.get $p)
      (f64.sub (f64.mul (local.get $b) (local.get $rim)) (f64.mul (local.get $a) (local.get $lim))))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $read (i32.lt_u (local.get $p) (local.get $end))))
  ;; 2. travel
  (call $fine_zero (global.get $SCRATCH) (i32.const 2404))
  (local.set $i (i32.const 0))
  (local.set $p (global.get $CELLS))
  (local.set $q (global.get $SCRATCH))
  (loop $travel
    ;; if i + 1 < 601: SCRATCH[i+1].r <- CELLS[i].r
    (if (i32.lt_s (i32.add (local.get $i) (i32.const 1)) (global.get $WIDTH))
      (then
        (i64.store offset=32 (local.get $q) (i64.load offset=0 (local.get $p)))
        (i64.store offset=40 (local.get $q) (i64.load offset=8 (local.get $p)))))
    ;; if i > 0: SCRATCH[i-1].l <- CELLS[i].l
    (if (i32.gt_s (local.get $i) (i32.const 0))
      (then
        (i64.store offset=16 (i32.sub (local.get $q) (i32.const 32)) (i64.load offset=16 (local.get $p)))
        (i64.store offset=24 (i32.sub (local.get $q) (i32.const 32)) (i64.load offset=24 (local.get $p)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (local.set $q (i32.add (local.get $q) (i32.const 32)))
    (br_if $travel (i32.lt_s (local.get $i) (global.get $WIDTH))))
  ;; 3. copy SCRATCH to CELLS, t <- t + 1
  (call $fine_copy (global.get $CELLS) (global.get $SCRATCH) (i32.const 2404))
  (i64.store offset=8 (i32.const 0) (i64.add (i64.load offset=8 (i32.const 0)) (i64.const 1))))

;; SPEC 4: $norm_fine, left-to-right sum from 0.0
(func $norm_fine (result f64)
  (local $sum f64) (local $p i32) (local $end i32)
  (local.set $sum (f64.const 0))
  (local.set $p (global.get $CELLS))
  (local.set $end (i32.add (global.get $CELLS) (i32.mul (global.get $WIDTH) (i32.const 32))))
  (loop $again
    (local.set $sum (f64.add (local.get $sum) (call $walk_sum4 (local.get $p))))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_u (local.get $p) (local.get $end))))
  (local.get $sum))

;; SPEC 4: $m2_fine, term (j*j) * (four-square sum), j = f64(i) - 300.0
(func $m2_fine (result f64)
  (local $sum f64) (local $p i32) (local $i i32) (local $j f64)
  (local.set $sum (f64.const 0))
  (local.set $p (global.get $CELLS))
  (loop $again
    (local.set $j (f64.sub (f64.convert_i32_s (local.get $i)) (f64.const 300)))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.mul (f64.mul (local.get $j) (local.get $j)) (call $walk_sum4 (local.get $p)))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_s (local.get $i) (global.get $WIDTH))))
  (local.get $sum))

;; SPEC 4: $reach_fine, the largest |i - 300| over cells with any value != 0.0
(func $reach_fine (result i32)
  (local $far i32) (local $p i32) (local $i i32) (local $d i32)
  (local.set $p (global.get $CELLS))
  (loop $again
    (if (i32.or
          (i32.or
            (f64.ne (f64.load offset=0 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=8 (local.get $p)) (f64.const 0)))
          (i32.or
            (f64.ne (f64.load offset=16 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=24 (local.get $p)) (f64.const 0))))
      (then
        (local.set $d (i32.sub (local.get $i) (i32.const 300)))
        (if (i32.lt_s (local.get $d) (i32.const 0))
          (then (local.set $d (i32.sub (i32.const 0) (local.get $d)))))
        (if (i32.gt_s (local.get $d) (local.get $far))
          (then (local.set $far (local.get $d))))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (local.set $p (i32.add (local.get $p) (i32.const 32)))
    (br_if $again (i32.lt_s (local.get $i) (global.get $WIDTH))))
  (local.get $far))
