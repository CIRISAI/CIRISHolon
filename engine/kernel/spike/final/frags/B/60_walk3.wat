;; 60_walk3.wat -- SPEC_S1 sections 1 and 4: the fine law in three axes. Referee: holon_closure::walk3::Walk3.
;; Site (x, y, z) has index x + 64 (y + 64 z); a site is 32 bytes: u_re @0, u_im @8, d_re @16, d_im @24.

;; helper: byte address in `base` of the site at (x, y, z), each coordinate wrapped with & 63.
(func $w3_addr (param $base i32) (param $x i32) (param $y i32) (param $z i32) (result i32)
  (i32.add (local.get $base)
    (i32.shl
      (i32.or
        (i32.or
          (i32.and (local.get $x) (i32.const 63))
          (i32.shl (i32.and (local.get $y) (i32.const 63)) (i32.const 6)))
        (i32.shl (i32.and (local.get $z) (i32.const 63)) (i32.const 12)))
      (i32.const 5))))

;; helper: rho = ((u_re^2 + u_im^2) + d_re^2) + d_im^2 for the site at `p` (SPEC_S1 section 1 totals).
(func $w3_rho (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; SPEC_S1 section 4: $w3_zero(base), 64^3 * 32 bytes of zero, a hand loop.
(func $w3_zero (param $base i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $base) (i32.const 8388608)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $base) (local.get $end)))
      (i64.store (local.get $base) (i64.const 0))
      (local.set $base (i32.add (local.get $base) (i32.const 8)))
      (br $again))))

;; SPEC_S1 section 4: $w3_copy(dst, src), 64^3 * 32 bytes, regions never overlap.
(func $w3_copy (param $dst i32) (param $src i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $src) (i32.const 8388608)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $src) (local.get $end)))
      (i64.store (local.get $dst) (i64.load (local.get $src)))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $dst (i32.add (local.get $dst) (i32.const 8)))
      (br $again))))

;; SPEC_S1 section 4: w3_init
(func $w3_init (export "w3_init")
  (call $w3_zero (global.get $CELLS3))
  (call $w3_zero (global.get $SCRATCH3))
  (call $w3_zero (global.get $BANK3))
  ;; centre (32, 32, 32): u = (1, 0)
  (f64.store offset=0
    (call $w3_addr (global.get $CELLS3) (i32.const 32) (i32.const 32) (i32.const 32))
    (f64.const 1))
  (i64.store offset=128 (i32.const 0) (i64.const 0))
  (i32.store offset=136 (i32.const 0) (i32.const 0))
  (i64.store offset=144 (i32.const 0) (i64.const 0))
  (f64.store offset=152 (i32.const 0) (f64.const 1))
  (i32.store offset=160 (i32.const 0) (i32.const 0))
  (i32.store offset=60 (i32.const 0) (i32.const 0))
  (i32.store offset=164 (i32.const 0) (i32.const 65536))
  (i32.store offset=168 (i32.const 0) (i32.const 262144))
  (i32.store offset=176 (i32.const 0) (i32.const 0)))

;; helper: r = min(2 * t3 + extra, 32), the half-width of the box that can be non-zero. The packet after t
;; frames lies within 2t half-cells of the centre 32 on each axis; callers take lo = 32 - r, hi = $w3_hi(r).
(func $w3_box (param $extra i32) (result i32)
  (local $r i32)
  (local.set $r
    (i32.add
      (i32.shl (i32.wrap_i64 (i64.load offset=128 (i32.const 0))) (i32.const 1))
      (local.get $extra)))
  (select (local.get $r) (i32.const 32) (i32.lt_s (local.get $r) (i32.const 32))))

;; helper: hi = min(63, 32 + r).
(func $w3_hi (param $r i32) (result i32)
  (local $h i32)
  (local.set $h (i32.add (i32.const 32) (local.get $r)))
  (select (local.get $h) (i32.const 63) (i32.lt_s (local.get $h) (i32.const 63))))

;; helper: copy the 32-byte sites of the box lo..=hi on each axis from SCRATCH3 to CELLS3, in index order.
(func $w3_copy_box (param $lo i32) (param $hi i32)
  (local $x i32) (local $y i32) (local $z i32) (local $o i32)
  (local.set $z (local.get $lo))
  (loop $zl
    (local.set $y (local.get $lo))
    (loop $yl
      (local.set $x (local.get $lo))
      (loop $xl
        (local.set $o
          (i32.shl
            (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                    (i32.shl (local.get $z) (i32.const 12)))
            (i32.const 5)))
        (i64.store offset=0 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=0 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=8 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=8 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=16 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=16 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (i64.store offset=24 (i32.add (global.get $CELLS3) (local.get $o))
          (i64.load offset=24 (i32.add (global.get $SCRATCH3) (local.get $o))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br_if $xl (i32.le_u (local.get $x) (local.get $hi))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zl (i32.le_u (local.get $z) (local.get $hi)))))

;; SPEC_S1 section 1: one sub-step along `axis` (1, 2 or 3) by n half-cells. Reads CELLS3, writes
;; SCRATCH3 for the sites of the box (half-width min(2 t3 + 2, 32)) in index order, then copies those sites
;; of SCRATCH3 to CELLS3. Sites outside the box are zero in CELLS3 and are never written; SCRATCH3 may hold
;; stale values outside the current box (after a coarsen or refine), but they are never copied, so this is safe.
(func $w3_sub (param $axis i32) (param $n i32)
  (local $i i32) (local $x i32) (local $y i32) (local $z i32)
  (local $dx i32) (local $dy i32) (local $dz i32)
  (local $m i32) (local $p i32) (local $o i32) (local $k i32)
  (local $t1 f64) (local $t2 f64) (local $lo i32) (local $hi i32) (local $r i32)
  (local $pre f64) (local $pim f64) (local $qre f64) (local $qim f64)
  (local.set $dx (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 1))))
  (local.set $dy (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 2))))
  (local.set $dz (select (local.get $n) (i32.const 0) (i32.eq (local.get $axis) (i32.const 3))))
  (local.set $r (call $w3_box (i32.const 2)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $site
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $m (call $w3_addr (global.get $CELLS3)
      (i32.sub (local.get $x) (local.get $dx)) (i32.sub (local.get $y) (local.get $dy)) (i32.sub (local.get $z) (local.get $dz))))
    (local.set $p (call $w3_addr (global.get $CELLS3)
      (i32.add (local.get $x) (local.get $dx)) (i32.add (local.get $y) (local.get $dy)) (i32.add (local.get $z) (local.get $dz))))
    (local.set $o (i32.add (global.get $SCRATCH3) (i32.shl (local.get $i) (i32.const 5))))
    (if (i32.eq (local.get $axis) (i32.const 1))
      (then
        ;; axis 1: k = 0 is re (u @0, d @16), k = 1 is im (u @8, d @24)
        (local.set $k (i32.const 0))
        (loop $comp
          (local.set $t1
            (f64.add
              (f64.load (i32.add (local.get $m) (local.get $k)))
              (f64.load offset=16 (i32.add (local.get $m) (local.get $k)))))
          (local.set $t2
            (f64.sub
              (f64.load (i32.add (local.get $p) (local.get $k)))
              (f64.load offset=16 (i32.add (local.get $p) (local.get $k)))))
          (f64.store (i32.add (local.get $o) (local.get $k))
            (f64.mul (f64.const 0.5) (f64.add (local.get $t1) (local.get $t2))))
          (f64.store offset=16 (i32.add (local.get $o) (local.get $k))
            (f64.mul (f64.const 0.5) (f64.sub (local.get $t1) (local.get $t2))))
          (local.set $k (i32.add (local.get $k) (i32.const 8)))
          (br_if $comp (i32.lt_u (local.get $k) (i32.const 16))))))
    (if (i32.eq (local.get $axis) (i32.const 2))
      (then
        (local.set $pre (f64.add (f64.load offset=0 (local.get $m)) (f64.load offset=24 (local.get $m))))
        (local.set $pim (f64.sub (f64.load offset=8 (local.get $m)) (f64.load offset=16 (local.get $m))))
        (local.set $qre (f64.sub (f64.load offset=0 (local.get $p)) (f64.load offset=24 (local.get $p))))
        (local.set $qim (f64.add (f64.load offset=8 (local.get $p)) (f64.load offset=16 (local.get $p))))
        (f64.store offset=0 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.add (local.get $pre) (local.get $qre))))
        (f64.store offset=8 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.add (local.get $pim) (local.get $qim))))
        (f64.store offset=16 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.sub (local.get $qim) (local.get $pim))))
        (f64.store offset=24 (local.get $o)
          (f64.mul (f64.const 0.5) (f64.sub (local.get $pre) (local.get $qre))))))
    (if (i32.eq (local.get $axis) (i32.const 3))
      (then
        ;; u' = u(m), d' = d(p)
        (i64.store offset=0 (local.get $o) (i64.load offset=0 (local.get $m)))
        (i64.store offset=8 (local.get $o) (i64.load offset=8 (local.get $m)))
        (i64.store offset=16 (local.get $o) (i64.load offset=16 (local.get $p)))
        (i64.store offset=24 (local.get $o) (i64.load offset=24 (local.get $p)))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $site (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (call $w3_copy_box (local.get $lo) (local.get $hi)))

;; SPEC_S1 section 4: one sub-step each, axis 1, 2, 3.
(func $w3_sub1 (param $n i32) (call $w3_sub (i32.const 1) (local.get $n)))
(func $w3_sub2 (param $n i32) (call $w3_sub (i32.const 2) (local.get $n)))
(func $w3_sub3 (param $n i32) (call $w3_sub (i32.const 3) (local.get $n)))

;; SPEC_S1 section 1 (cycle3 = 0): one frame S_1(1) S_2(1) S_3(2) S_2(1) S_1(1), then t3 <- t3 + 1.
;; SPEC_S1P section 1 (cycle3 = 1): the order of the axes by r = t3 mod 3, read before the frame:
;; r = 0 as above; r = 1: S_2(1) S_3(1) S_1(2) S_3(1) S_2(1); r = 2: S_3(1) S_1(1) S_2(2) S_1(1) S_3(1).
(func $w3_step
  (local $r i32)
  (local.set $r (i32.const 0))
  (if (i32.load offset=176 (i32.const 0))
    (then (local.set $r (i32.wrap_i64 (i64.rem_u (i64.load offset=128 (i32.const 0)) (i64.const 3))))))
  (if (i32.eq (local.get $r) (i32.const 0))
    (then
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub3 (i32.const 2))
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub1 (i32.const 1))))
  (if (i32.eq (local.get $r) (i32.const 1))
    (then
      (call $w3_sub2 (i32.const 1))
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub1 (i32.const 2))
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub2 (i32.const 1))))
  (if (i32.eq (local.get $r) (i32.const 2))
    (then
      (call $w3_sub3 (i32.const 1))
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub2 (i32.const 2))
      (call $w3_sub1 (i32.const 1))
      (call $w3_sub3 (i32.const 1))))
  (i64.store offset=128 (i32.const 0)
    (i64.add (i64.load offset=128 (i32.const 0)) (i64.const 1))))

;; SPEC_S1P section 1: cycle3 may be set only before the first frame: t3 = 0, state3 = 0, on in {0, 1}.
(func $w3_cycle (export "w3_cycle") (param $on i32) (result i32)
  (if (i32.and
        (i32.and
          (i64.eqz (i64.load offset=128 (i32.const 0)))
          (i32.eqz (i32.load offset=136 (i32.const 0))))
        (i32.lt_u (local.get $on) (i32.const 2)))
    (then
      (i32.store offset=176 (i32.const 0) (local.get $on))
      (return (i32.const 1))))
  (i32.const 0))

;; SPEC_S1 section 1 totals: norm3 = sum rho, left to right over the site index from 0.0.
(func $w3_norm_fine (result f64)
;; Visits only the box (half-width min(2 t3, 32)); the skipped sites add exact +0.0.
  (local $sum f64) (local $x i32) (local $y i32) (local $z i32)
  (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $sum (f64.const 0))
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  (local.set $z (local.get $lo))
  (loop $zl
    (local.set $y (local.get $lo))
    (loop $yl
      (local.set $x (local.get $lo))
      (loop $xl
        (local.set $sum
          (f64.add (local.get $sum)
            (call $w3_rho
              (i32.add (global.get $CELLS3)
                (i32.shl
                  (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
                          (i32.shl (local.get $z) (i32.const 12)))
                  (i32.const 5))))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br_if $xl (i32.le_u (local.get $x) (local.get $hi))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $sum))

;; SPEC_S1 section 1 totals: m2_a = sum (f64(c_a - 32))^2 * rho; axis 0, 1, 2 for x, y, z.
;; (An axis outside 0..2 is read as 0.)
(func $w3_m2_fine (param $axis i32) (result f64)
  (local $sum f64) (local $p i32) (local $i i32) (local $c i32) (local $f f64)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $sum (f64.const 0))
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $again
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $p (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
    (local.set $c
      (i32.and
        (i32.shr_u (local.get $i) (i32.mul (i32.const 6) (local.get $axis)))
        (i32.const 63)))
    (local.set $f (f64.convert_i32_s (i32.sub (local.get $c) (i32.const 32))))
    (local.set $sum
      (f64.add (local.get $sum)
        (f64.mul (f64.mul (local.get $f) (local.get $f)) (call $w3_rho (local.get $p)))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $again (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $sum))

;; SPEC_S1 section 1 totals: reach3 = the largest |c_a - 32| over three axes and sites with any value != 0.0.
(func $w3_reach_fine (result i32)
  (local $far i32) (local $p i32) (local $i i32) (local $a i32) (local $d i32)
  (local $x i32) (local $y i32) (local $z i32) (local $lo i32) (local $hi i32) (local $r i32)
  (local.set $r (call $w3_box (i32.const 0)))
  (local.set $lo (i32.sub (i32.const 32) (local.get $r)))
  (local.set $hi (call $w3_hi (local.get $r)))
  (local.set $z (local.get $lo))
  (loop $zl
   (local.set $y (local.get $lo))
   (loop $yl
    (local.set $x (local.get $lo))
    (loop $again
    (local.set $i
      (i32.or (i32.or (local.get $x) (i32.shl (local.get $y) (i32.const 6)))
              (i32.shl (local.get $z) (i32.const 12))))
    (local.set $p (i32.add (global.get $CELLS3) (i32.shl (local.get $i) (i32.const 5))))
    (if (i32.or
          (i32.or
            (f64.ne (f64.load offset=0 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=8 (local.get $p)) (f64.const 0)))
          (i32.or
            (f64.ne (f64.load offset=16 (local.get $p)) (f64.const 0))
            (f64.ne (f64.load offset=24 (local.get $p)) (f64.const 0))))
      (then
        (local.set $a (i32.const 0))
        (loop $axes
          (local.set $d
            (i32.sub
              (i32.and
                (i32.shr_u (local.get $i) (i32.mul (i32.const 6) (local.get $a)))
                (i32.const 63))
              (i32.const 32)))
          (if (i32.lt_s (local.get $d) (i32.const 0))
            (then (local.set $d (i32.sub (i32.const 0) (local.get $d)))))
          (if (i32.gt_s (local.get $d) (local.get $far))
            (then (local.set $far (local.get $d))))
          (local.set $a (i32.add (local.get $a) (i32.const 1)))
          (br_if $axes (i32.lt_u (local.get $a) (i32.const 3))))))
    (local.set $x (i32.add (local.get $x) (i32.const 1)))
    (br_if $again (i32.le_u (local.get $x) (local.get $hi))))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (br_if $yl (i32.le_u (local.get $y) (local.get $hi))))
   (local.set $z (i32.add (local.get $z) (i32.const 1)))
   (br_if $zl (i32.le_u (local.get $z) (local.get $hi))))
  (local.get $far))

;; SPEC_S1 section 4: FNV-1a 64 (SPEC section 7) over the 8 388 608 bytes of CELLS3.
(func $w3_cells_digest (export "w3_cells_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $CELLS3))
  (local.set $end (i32.add (global.get $CELLS3) (i32.const 8388608)))
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul
          (i64.xor (local.get $h) (i64.load8_u (local.get $p)))
          (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $again)))
  (local.get $h))
