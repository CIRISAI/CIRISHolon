;; c8_scene_d1.wat -- SPEC_D1.md: tier D1, everything the page draws for ladder scene 1, on the kernel.
;; A hand transcription of Grid (grid.rs) and Walk3 (walk3.rs); every f32/f64 operation is written in the order
;; of the Rust expression it cites; no fused operation. Float min/max: f64.min/f64.max only where the spec's F9
;; allows (no NaN, no signed-zero tie). Float-to-int: the trapping truncations only (never the 0xFC saturating forms).
;; Sine and cosine: $l1_sincos of b0_loop1.wat (the routine of SPEC_D1 section 6); D1 adds no trig.
;; Memory: 00_memory.wat ($D1HEAD ... $D1SHELL). Records are the 52-byte R1 layout of DRAW_ABI.md.
;; Zero imports, no memory.grow, no bulk memory, no data segment. The host calls A1's acuity_apply; the kernel
;; does not call it from here.

;; ---------------------------------------------------------------------------------------------
;; small helpers (no spec section: addressing and the R1 record writers)

;; the live walk buffer: A when cur = 0, B when cur = 1 (SPEC_D1 section 1, header +0x0C)
(func $d1_live (result i32)
  (select (global.get $D1CELLS_A) (global.get $D1CELLS_B)
    (i32.eqz (i32.load offset=0x0C (global.get $D1HEAD)))))

;; sections block 0 or 1
(func $d1_blk (param $i i32) (result i32)
  (select (global.get $D1SECT0) (global.get $D1SECT1) (i32.eqz (local.get $i))))

;; zero n bytes (a multiple of 32) at p with i64 stores
(func $d1_zero (param $p i32) (param $n i32)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $n)))
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $p) (local.get $e)))
      (i64.store (local.get $p) (i64.const 0))
      (i64.store offset=8 (local.get $p) (i64.const 0))
      (i64.store offset=16 (local.get $p) (i64.const 0))
      (i64.store offset=24 (local.get $p) (i64.const 0))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (br $l))))

;; copy one 52-byte record (six i64 and one i32), as $draw_tile's pass 3
(func $d1_copy52 (param $dst i32) (param $src i32)
  (i64.store (local.get $dst) (i64.load (local.get $src)))
  (i64.store offset=8 (local.get $dst) (i64.load offset=8 (local.get $src)))
  (i64.store offset=16 (local.get $dst) (i64.load offset=16 (local.get $src)))
  (i64.store offset=24 (local.get $dst) (i64.load offset=24 (local.get $src)))
  (i64.store offset=32 (local.get $dst) (i64.load offset=32 (local.get $src)))
  (i64.store offset=40 (local.get $dst) (i64.load offset=40 (local.get $src)))
  (i32.store offset=48 (local.get $dst) (i32.load offset=48 (local.get $src))))

;; SPEC_D1 section 4 (record layout, R1): one record at rec, zero-filled; f32 pos @0, size @12, aux @24, each the
;; f32.demote_f64 of the f64 given (RNE, Rust's `as f32`); angle @36 = +0.0; rgba @40 (byte 0 = r); tag @44;
;; kind @48; detail @49 = 0; flags @50 = 0; variant @51.
(func $d1_w64 (param $rec i32) (param $kind i32) (param $tag i32) (param $variant i32) (param $rgba i32)
              (param $px f64) (param $py f64) (param $pz f64)
              (param $sx f64) (param $sy f64) (param $sz f64)
              (param $ax f64) (param $ay f64) (param $az f64)
  (i64.store (local.get $rec) (i64.const 0))
  (i64.store offset=8 (local.get $rec) (i64.const 0))
  (i64.store offset=16 (local.get $rec) (i64.const 0))
  (i64.store offset=24 (local.get $rec) (i64.const 0))
  (i64.store offset=32 (local.get $rec) (i64.const 0))
  (i64.store offset=40 (local.get $rec) (i64.const 0))
  (f32.store (local.get $rec) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $rec) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $rec) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $rec) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $rec) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $rec) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $rec) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $rec) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $rec) (f32.demote_f64 (local.get $az)))
  (i32.store offset=40 (local.get $rec) (local.get $rgba))
  (i32.store offset=44 (local.get $rec) (local.get $tag))
  (i32.store offset=48 (local.get $rec)
    (i32.or (local.get $kind) (i32.shl (local.get $variant) (i32.const 24)))))

;; the same record from f32 values (section 5: the tiles are f32 arithmetic)
(func $d1_w32 (param $rec i32) (param $kind i32) (param $tag i32) (param $variant i32) (param $rgba i32)
              (param $px f32) (param $py f32) (param $pz f32)
              (param $sx f32) (param $sy f32) (param $sz f32)
              (param $ax f32) (param $ay f32) (param $az f32)
  (i64.store (local.get $rec) (i64.const 0))
  (i64.store offset=8 (local.get $rec) (i64.const 0))
  (i64.store offset=16 (local.get $rec) (i64.const 0))
  (i64.store offset=24 (local.get $rec) (i64.const 0))
  (i64.store offset=32 (local.get $rec) (i64.const 0))
  (i64.store offset=40 (local.get $rec) (i64.const 0))
  (f32.store (local.get $rec) (local.get $px))
  (f32.store offset=4 (local.get $rec) (local.get $py))
  (f32.store offset=8 (local.get $rec) (local.get $pz))
  (f32.store offset=12 (local.get $rec) (local.get $sx))
  (f32.store offset=16 (local.get $rec) (local.get $sy))
  (f32.store offset=20 (local.get $rec) (local.get $sz))
  (f32.store offset=24 (local.get $rec) (local.get $ax))
  (f32.store offset=28 (local.get $rec) (local.get $ay))
  (f32.store offset=32 (local.get $rec) (local.get $az))
  (i32.store offset=40 (local.get $rec) (local.get $rgba))
  (i32.store offset=44 (local.get $rec) (local.get $tag))
  (i32.store offset=48 (local.get $rec)
    (i32.or (local.get $kind) (i32.shl (local.get $variant) (i32.const 24)))))

;; beat.rs:28-35 PHASE_RGB as 0x00BBGGRR (r in byte 0): {224,122,95} {130,179,102} {106,155,204}
(func $d1_pk (param $d i32) (result i32)
  (select (i32.const 0x5F7AE0)
    (select (i32.const 0x66B382) (i32.const 0xCC9B6A) (i32.eq (local.get $d) (i32.const 1)))
    (i32.eqz (local.get $d))))

;; byte k of a packed colour, as f64 (the Rust's `PHASE_RGB[a][k] as f64`)
(func $d1_comp (param $pk i32) (param $k i32) (result f64)
  (f64.convert_i32_u
    (i32.and (i32.shr_u (local.get $pk) (i32.shl (local.get $k) (i32.const 3))) (i32.const 255))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 1/3: d1_new = Grid::new() (grid.rs:652-653). started 0, owed 0.0, rate 2.0, run 0, idle 0.0,
;; built 0, t 0, cycle 1, empty sections (Sections::default). The cells are not touched. refusals is not reset.
(func (export "d1_new")
  (local $h i32)
  (local.set $h (global.get $D1HEAD))
  (i32.store offset=0x700 (local.get $h) (i32.const 0))
  (i64.store (local.get $h) (i64.const 0))
  (i32.store offset=0x08 (local.get $h) (i32.const 1))
  (i32.store offset=0x0C (local.get $h) (i32.const 0))
  (i32.store offset=0x10 (local.get $h) (i32.const 0))
  (i32.store offset=0x14 (local.get $h) (i32.const 0))
  (f64.store offset=0x18 (local.get $h) (f64.const 0.0))
  (f64.store offset=0x20 (local.get $h) (f64.const 2.0))
  (f64.store offset=0x28 (local.get $h) (f64.const 0.0))
  (i64.store offset=0x30 (local.get $h) (i64.const 0))
  (i32.store offset=0x38 (local.get $h) (i32.const 0))
  (i32.store offset=0x3C (local.get $h) (i32.const 0))
  (i32.store offset=0x40 (local.get $h) (i32.const 0))
  (i32.store offset=0x44 (local.get $h) (i32.const 0))
  (f64.store offset=0x48 (local.get $h) (f64.const 0.0))
  (f64.store offset=0x50 (local.get $h) (f64.const 0.0))
  (f64.store offset=0x58 (local.get $h) (f64.const 0.0))
  (f64.store offset=0x60 (local.get $h) (f64.const 0.0))
  (i32.store offset=0x68 (local.get $h) (i32.const 0))
  (i32.store offset=0x6C (local.get $h) (i32.const 0))
  (i32.store offset=0x74 (local.get $h) (i32.const 0)))

;; SPEC_D1 section 3.1: Scene::set_control (grid.rs:754-758): finite v -> rate = v.clamp(0.5, 12.0); else nothing.
(func (export "d1_set_rate") (param $v f64)
  (if (f64.eq (f64.sub (local.get $v) (local.get $v)) (f64.const 0.0))
    (then
      (f64.store offset=0x20 (global.get $D1HEAD)
        (f64.min (f64.max (local.get $v) (f64.const 0.5)) (f64.const 12.0))))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 2: the walk. d1_walk_init = Walk3::new (walk3.rs:36-41) with cycle set as start() sets it
;; (grid.rs:602-606): zero A and B, f64 1.0 at the centre site's u_re, t = 0, cycle = (cycle != 0), cur = 0, built = 1.
(func $d1_walk_init (export "d1_walk_init") (param $cycle i32)
  (local $h i32)
  (local.set $h (global.get $D1HEAD))
  (i32.store offset=0x700 (local.get $h) (i32.const 0))
  (call $d1_zero (global.get $D1CELLS_A) (i32.const 0x800000))
  (call $d1_zero (global.get $D1CELLS_B) (i32.const 0x800000))
  ;; c = 32 + 64 (32 + 64 32) = 133152; site c is at A + 32 c = 0x29D0400
  (i64.store (i32.add (global.get $D1CELLS_A) (i32.mul (i32.const 133152) (i32.const 32)))
    (i64.const 0x3FF0000000000000))
  (i64.store (local.get $h) (i64.const 0))
  (i32.store offset=0x08 (local.get $h) (i32.ne (local.get $cycle) (i32.const 0)))
  (i32.store offset=0x0C (local.get $h) (i32.const 0))
  (i32.store offset=0x10 (local.get $h) (i32.const 1)))

;; SPEC_D1 section 2: sub(axis, n) (walk3.rs:44-82), organised in rows. FAST_NOTES. A row is the 64 sites (z, y, 0..63), 2048 bytes.
;; $d1_rows runs sub(axis, n) for the output sites with z in zl..zh, y in yl..yh, x in xl..xh whose parity class
;; (x & 1) | (y & 1) << 1 | (z & 1) << 2 is in the mask cw: reads src, writes those sites of dst. Every output site is the spec's
;; value: the same two source sites (the per-site c, base, mi, pi of the spec are the row addresses below), the same
;; operations in the same order. Sites not visited are left as they are (see the invariants at $d1_sub). No cur flip here.
(func $d1_rows (param $axis i32) (param $n i32) (param $src i32) (param $dst i32)
               (param $zl i32) (param $zh i32) (param $yl i32) (param $yh i32) (param $xl i32) (param $xh i32) (param $cw i32)
  (local $y i32) (local $z i32) (local $g i32) (local $xs i32) (local $sb i32) (local $a i32) (local $m i32) (local $p i32)
  (local $o i32) (local $e i32) (local $x i32) (local $zy i32)
  (local $m0 f64) (local $m1 f64) (local $m2 f64) (local $m3 f64)
  (local $p0 f64) (local $p1 f64) (local $p2 f64) (local $p3 f64)
  (local $t1 f64) (local $t2 f64) (local $pr f64) (local $pm f64) (local $qr f64) (local $qm f64)
  (local.set $z (local.get $zl))
  (loop $zloop
    (local.set $y (local.get $yl))
    (loop $yloop
      ;; the x parities wanted in this row: bits of cw for the classes (0, y&1, z&1) and (1, y&1, z&1)
      (local.set $g
        (i32.and (i32.shr_u (local.get $cw)
                   (i32.or (i32.shl (i32.and (local.get $y) (i32.const 1)) (i32.const 1))
                           (i32.shl (i32.and (local.get $z) (i32.const 1)) (i32.const 2))))
                 (i32.const 3)))
      ;; first x of the row to do and the stride: both parities -> xl, 1; only x even -> first even >= xl, 2; only odd likewise
      (local.set $xs (local.get $xl))
      (local.set $sb (i32.const 32))
      (if (i32.ne (local.get $g) (i32.const 3))
        (then
          (local.set $sb (i32.const 64))
          (if (i32.eq (local.get $g) (i32.const 1))
            (then (local.set $xs (i32.add (local.get $xl) (i32.and (local.get $xl) (i32.const 1)))))
            (else (local.set $xs (i32.add (local.get $xl) (i32.xor (i32.and (local.get $xl) (i32.const 1)) (i32.const 1))))))))
      (if (i32.and (i32.ne (local.get $g) (i32.const 0)) (i32.le_s (local.get $xs) (local.get $xh)))
        (then
          (local.set $zy (i32.or (i32.shl (local.get $z) (i32.const 6)) (local.get $y)))
          (local.set $o (i32.add (i32.add (local.get $dst) (i32.shl (local.get $zy) (i32.const 11))) (i32.shl (local.get $xs) (i32.const 5))))
          (local.set $e (i32.add (i32.add (local.get $dst) (i32.shl (local.get $zy) (i32.const 11))) (i32.shl (i32.add (local.get $xh) (i32.const 1)) (i32.const 5))))
          (if (i32.eqz (local.get $axis))
            (then
              ;; axis 0: site x reads x - n and x + n of its own row (mod 64)
              (local.set $a (i32.add (local.get $src) (i32.shl (local.get $zy) (i32.const 11))))
              (local.set $x (local.get $xs))
              (loop $xl0
                (local.set $m (i32.add (local.get $a)
                  (i32.shl (i32.and (i32.sub (i32.add (local.get $x) (i32.const 64)) (local.get $n)) (i32.const 63)) (i32.const 5))))
                (local.set $p (i32.add (local.get $a)
                  (i32.shl (i32.and (i32.add (local.get $x) (local.get $n)) (i32.const 63)) (i32.const 5))))
                (local.set $m0 (f64.load (local.get $m)))
                (local.set $m1 (f64.load offset=8 (local.get $m)))
                (local.set $m2 (f64.load offset=16 (local.get $m)))
                (local.set $m3 (f64.load offset=24 (local.get $m)))
                (local.set $p0 (f64.load (local.get $p)))
                (local.set $p1 (f64.load offset=8 (local.get $p)))
                (local.set $p2 (f64.load offset=16 (local.get $p)))
                (local.set $p3 (f64.load offset=24 (local.get $p)))
                (local.set $t1 (f64.add (local.get $m0) (local.get $m2)))
                (local.set $t2 (f64.sub (local.get $p0) (local.get $p2)))
                (f64.store (local.get $o) (f64.mul (f64.const 0.5) (f64.add (local.get $t1) (local.get $t2))))
                (f64.store offset=16 (local.get $o) (f64.mul (f64.const 0.5) (f64.sub (local.get $t1) (local.get $t2))))
                (local.set $t1 (f64.add (local.get $m1) (local.get $m3)))
                (local.set $t2 (f64.sub (local.get $p1) (local.get $p3)))
                (f64.store offset=8 (local.get $o) (f64.mul (f64.const 0.5) (f64.add (local.get $t1) (local.get $t2))))
                (f64.store offset=24 (local.get $o) (f64.mul (f64.const 0.5) (f64.sub (local.get $t1) (local.get $t2))))
                (local.set $o (i32.add (local.get $o) (local.get $sb)))
                (local.set $x (i32.add (local.get $x) (i32.shr_u (local.get $sb) (i32.const 5))))
                (br_if $xl0 (i32.lt_u (local.get $o) (local.get $e)))))
            (else
              (if (i32.eq (local.get $axis) (i32.const 1))
                (then
                  ;; axis 1: the rows (z, y - n) and (z, y + n)
                  (local.set $a (i32.add (i32.add (local.get $src) (i32.shl (local.get $z) (i32.const 17))) (i32.shl (local.get $xs) (i32.const 5))))
                  (local.set $m (i32.add (local.get $a)
                    (i32.shl (i32.and (i32.sub (i32.add (local.get $y) (i32.const 64)) (local.get $n)) (i32.const 63)) (i32.const 11))))
                  (local.set $p (i32.add (local.get $a)
                    (i32.shl (i32.and (i32.add (local.get $y) (local.get $n)) (i32.const 63)) (i32.const 11))))
                  (loop $xl1
                    (local.set $m0 (f64.load (local.get $m)))
                    (local.set $m1 (f64.load offset=8 (local.get $m)))
                    (local.set $m2 (f64.load offset=16 (local.get $m)))
                    (local.set $m3 (f64.load offset=24 (local.get $m)))
                    (local.set $p0 (f64.load (local.get $p)))
                    (local.set $p1 (f64.load offset=8 (local.get $p)))
                    (local.set $p2 (f64.load offset=16 (local.get $p)))
                    (local.set $p3 (f64.load offset=24 (local.get $p)))
                    (local.set $pr (f64.add (local.get $m0) (local.get $m3)))
                    (local.set $pm (f64.sub (local.get $m1) (local.get $m2)))
                    (local.set $qr (f64.sub (local.get $p0) (local.get $p3)))
                    (local.set $qm (f64.add (local.get $p1) (local.get $p2)))
                    (f64.store (local.get $o) (f64.mul (f64.const 0.5) (f64.add (local.get $pr) (local.get $qr))))
                    (f64.store offset=8 (local.get $o) (f64.mul (f64.const 0.5) (f64.add (local.get $pm) (local.get $qm))))
                    (f64.store offset=16 (local.get $o) (f64.mul (f64.const 0.5) (f64.sub (local.get $qm) (local.get $pm))))
                    (f64.store offset=24 (local.get $o) (f64.mul (f64.const 0.5) (f64.sub (local.get $pr) (local.get $qr))))
                    (local.set $o (i32.add (local.get $o) (local.get $sb)))
                    (local.set $m (i32.add (local.get $m) (local.get $sb)))
                    (local.set $p (i32.add (local.get $p) (local.get $sb)))
                    (br_if $xl1 (i32.lt_u (local.get $o) (local.get $e)))))
                (else
                  ;; axis 2: o = [m[0], m[1], p[2], p[3]] with m in the row (z - n, y) and p in (z + n, y)
                  (local.set $a (i32.add (i32.add (local.get $src) (i32.shl (local.get $y) (i32.const 11))) (i32.shl (local.get $xs) (i32.const 5))))
                  (local.set $m (i32.add (local.get $a)
                    (i32.shl (i32.and (i32.sub (i32.add (local.get $z) (i32.const 64)) (local.get $n)) (i32.const 63)) (i32.const 17))))
                  (local.set $p (i32.add (local.get $a)
                    (i32.shl (i32.and (i32.add (local.get $z) (local.get $n)) (i32.const 63)) (i32.const 17))))
                  (loop $xl2
                    (i64.store (local.get $o) (i64.load (local.get $m)))
                    (i64.store offset=8 (local.get $o) (i64.load offset=8 (local.get $m)))
                    (i64.store offset=16 (local.get $o) (i64.load offset=16 (local.get $p)))
                    (i64.store offset=24 (local.get $o) (i64.load offset=24 (local.get $p)))
                    (local.set $o (i32.add (local.get $o) (local.get $sb)))
                    (local.set $m (i32.add (local.get $m) (local.get $sb)))
                    (local.set $p (i32.add (local.get $p) (local.get $sb)))
                    (br_if $xl2 (i32.lt_u (local.get $o) (local.get $e))))))))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yloop (i32.le_s (local.get $y) (local.get $yh))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zloop (i32.le_s (local.get $z) (local.get $zh)))))

;; parity classes: bit c of a mask is the class c = (x & 1) | (y & 1) << 1 | (z & 1) << 2. flip(mask, axis): the mask with every
;; class's bit `axis` toggled (the classes a sub of odd n sends the classes of its input to)
(func $d1_flip (param $m i32) (param $axis i32) (result i32)
  (if (i32.eqz (local.get $axis))
    (then (return (i32.or (i32.shl (i32.and (local.get $m) (i32.const 0x55)) (i32.const 1)) (i32.and (i32.shr_u (local.get $m) (i32.const 1)) (i32.const 0x55))))))
  (if (i32.eq (local.get $axis) (i32.const 1))
    (then (return (i32.or (i32.shl (i32.and (local.get $m) (i32.const 0x33)) (i32.const 2)) (i32.and (i32.shr_u (local.get $m) (i32.const 2)) (i32.const 0x33))))))
  (i32.or (i32.shl (i32.and (local.get $m) (i32.const 0x0F)) (i32.const 4)) (i32.and (i32.shr_u (local.get $m) (i32.const 4)) (i32.const 0x0F))))

;; sub(axis, n) over the step's box (the header's scratch +0x724: xl xh yl yh zl zh, set by $d1_step) and the parity classes it can
;; touch, then the cur flip (the Rust's swap, walk3.rs:81). Classes: when valid, Cin = the classes of src that may hold a nonzero byte
;; (+0x73C for buffer A, +0x740 for B); the output at a site reads only the two sites n from it along the axis, so a site of class c is
;; nonzero only if class c ^ (n & 1) << axis is in Cin: Cout = n odd ? flip(Cin, axis) : Cin. dst is written on Cw = Cout | Cdst (every
;; nonzero site of dst is in Cdst, so this covers all of them; the sites of Cw that come out as +0.0 are written as +0.0, as the spec
;; writes them); then Cdst = Cout.
(func $d1_sub (param $axis i32) (param $n i32)
  (local $src i32) (local $dst i32) (local $b i32) (local $h i32) (local $cin i32) (local $cout i32) (local $cd i32) (local $cp i32) (local $cq i32)
  (local.set $h (global.get $D1HEAD))
  (local.set $src (call $d1_live))
  (local.set $dst
    (select (global.get $D1CELLS_B) (global.get $D1CELLS_A) (i32.eqz (i32.load offset=0x0C (local.get $h)))))
  (local.set $b (i32.add (local.get $h) (i32.const 0x724)))
  (local.set $cd (i32.const 0xFF))
  (if (i32.load offset=0x700 (local.get $h))
    (then
      ;; Cin at +0x73C + 4 cur (src = A iff cur = 0), Cdst at +0x73C + 4 (1 - cur)
      (local.set $cp (i32.add (local.get $h) (i32.add (i32.const 0x73C) (i32.shl (i32.load offset=0x0C (local.get $h)) (i32.const 2)))))
      (local.set $cq (i32.add (local.get $h) (i32.add (i32.const 0x73C) (i32.shl (i32.sub (i32.const 1) (i32.load offset=0x0C (local.get $h))) (i32.const 2)))))
      (local.set $cin (i32.load (local.get $cp)))
      (local.set $cout (local.get $cin))
      (if (i32.and (local.get $n) (i32.const 1))
        (then (local.set $cout (call $d1_flip (local.get $cin) (local.get $axis)))))
      (local.set $cd (i32.or (local.get $cout) (i32.load (local.get $cq))))
      (i32.store (local.get $cq) (local.get $cout))))
  (call $d1_rows (local.get $axis) (local.get $n) (local.get $src) (local.get $dst)
    (i32.load offset=16 (local.get $b)) (i32.load offset=20 (local.get $b))
    (i32.load offset=8 (local.get $b)) (i32.load offset=12 (local.get $b))
    (i32.load (local.get $b)) (i32.load offset=4 (local.get $b)) (local.get $cd))
  (i32.store offset=0x0C (local.get $h)
    (i32.sub (i32.const 1) (i32.load offset=0x0C (local.get $h)))))

;; The box. Header scratch (above the spec's 0x400 bytes): +0x700 valid (i32), +0x704 ext = xl xh yl yh zl zh (6 x i32),
;; +0x724 the current step's box (same layout). INVARIANT when valid: in BOTH walk buffers every site outside ext is four
;; +0.0 words (all-zero bytes). d1_walk_init clears valid; $d1_measure (first read after it) sets ext to the bounding box of the
;; nonzero bytes of both buffers, scanning both whole; each step then grows ext by 2 per axis (the five sub's of every r have
;; shifts n summing to 2 on each axis; a sub's output at a site reads only that site's +-n neighbours along its axis, and from
;; +0.0 inputs every output is +0.0), to the whole axis [0, 63] once the growth would leave it (wrap). A sub run over the
;; grown box therefore writes every site where the spec's sub writes anything but +0.0, and leaves the same all-zero bytes
;; elsewhere. Not valid: the box is the whole lattice.
(func $d1_grow
  (local $e i32) (local $b i32) (local $k i32) (local $lo i32) (local $hi i32) (local $v i32)
  (local.set $v (i32.load offset=0x700 (global.get $D1HEAD)))
  (local.set $e (i32.add (global.get $D1HEAD) (i32.const 0x700)))
  (local.set $b (i32.add (global.get $D1HEAD) (i32.const 0x724)))
  (loop $l
    (if (local.get $v)
      (then
        (local.set $lo (i32.sub (i32.load offset=4 (local.get $e)) (i32.const 2)))
        (local.set $hi (i32.add (i32.load offset=8 (local.get $e)) (i32.const 2)))
        (if (i32.or (i32.lt_s (local.get $lo) (i32.const 0)) (i32.gt_s (local.get $hi) (i32.const 63)))
          (then (local.set $lo (i32.const 0)) (local.set $hi (i32.const 63))))
        (i32.store offset=4 (local.get $e) (local.get $lo))
        (i32.store offset=8 (local.get $e) (local.get $hi)))
      (else
        (local.set $lo (i32.const 0)) (local.set $hi (i32.const 63))))
    (i32.store (local.get $b) (local.get $lo))
    (i32.store offset=4 (local.get $b) (local.get $hi))
    (local.set $e (i32.add (local.get $e) (i32.const 8)))
    (local.set $b (i32.add (local.get $b) (i32.const 8)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $k) (i32.const 3)))))

;; ext := the bounding box of the nonzero bytes of both walk buffers (an all-zero lattice: the centre site), valid := 1
(func $d1_measure
  (local $buf i32) (local $i i32) (local $p i32) (local $x i32) (local $y i32) (local $z i32) (local $e i32) (local $cm i32) (local $cb i32)
  (local $x0 i32) (local $x1 i32) (local $y0 i32) (local $y1 i32) (local $z0 i32) (local $z1 i32) (local $any i32)
  (local.set $x0 (i32.const 63)) (local.set $y0 (i32.const 63)) (local.set $z0 (i32.const 63))
  (local.set $buf (global.get $D1CELLS_A))
  (loop $bl
    (local.set $p (local.get $buf))
    (local.set $i (i32.const 0))
    (loop $sl
      (if (i64.ne (i64.or (i64.or (i64.load (local.get $p)) (i64.load offset=8 (local.get $p)))
                          (i64.or (i64.load offset=16 (local.get $p)) (i64.load offset=24 (local.get $p)))) (i64.const 0))
        (then
          (local.set $any (i32.const 1))
          (local.set $x (i32.and (local.get $i) (i32.const 63)))
          (local.set $y (i32.and (i32.shr_u (local.get $i) (i32.const 6)) (i32.const 63)))
          (local.set $z (i32.shr_u (local.get $i) (i32.const 12)))
          (local.set $cm (i32.or (local.get $cm)
            (i32.shl (i32.const 1) (i32.or (i32.and (local.get $x) (i32.const 1))
              (i32.or (i32.shl (i32.and (local.get $y) (i32.const 1)) (i32.const 1)) (i32.shl (i32.and (local.get $z) (i32.const 1)) (i32.const 2)))))))
          (if (i32.lt_s (local.get $x) (local.get $x0)) (then (local.set $x0 (local.get $x))))
          (if (i32.gt_s (local.get $x) (local.get $x1)) (then (local.set $x1 (local.get $x))))
          (if (i32.lt_s (local.get $y) (local.get $y0)) (then (local.set $y0 (local.get $y))))
          (if (i32.gt_s (local.get $y) (local.get $y1)) (then (local.set $y1 (local.get $y))))
          (if (i32.lt_s (local.get $z) (local.get $z0)) (then (local.set $z0 (local.get $z))))
          (if (i32.gt_s (local.get $z) (local.get $z1)) (then (local.set $z1 (local.get $z))))))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $sl (i32.lt_u (local.get $i) (i32.const 262144))))
    (i32.store offset=0x73C (i32.add (global.get $D1HEAD) (i32.shl (local.get $cb) (i32.const 2))) (local.get $cm))
    (local.set $cm (i32.const 0))
    (local.set $cb (i32.add (local.get $cb) (i32.const 1)))
    (local.set $buf (i32.add (local.get $buf) (i32.const 0x800000)))
    (br_if $bl (i32.eq (local.get $buf) (global.get $D1CELLS_B))))
  (if (i32.eqz (local.get $any))
    (then (local.set $x0 (i32.const 32)) (local.set $x1 (i32.const 32)) (local.set $y0 (i32.const 32)) (local.set $y1 (i32.const 32))
          (local.set $z0 (i32.const 32)) (local.set $z1 (i32.const 32))))
  (local.set $e (i32.add (global.get $D1HEAD) (i32.const 0x700)))
  (i32.store offset=4 (local.get $e) (local.get $x0)) (i32.store offset=8 (local.get $e) (local.get $x1))
  (i32.store offset=12 (local.get $e) (local.get $y0)) (i32.store offset=16 (local.get $e) (local.get $y1))
  (i32.store offset=20 (local.get $e) (local.get $z0)) (i32.store offset=24 (local.get $e) (local.get $z1))
  (i32.store (local.get $e) (i32.const 1)))

;; SPEC_D1 section 2: d1_step = Walk3::step (walk3.rs:87-113), then t += 1. r = cycle ? t mod 3 : 0 (i64.rem_u).
(func $d1_step (export "d1_step")
  (local $r i32) (local $h i32)
  (local.set $h (global.get $D1HEAD))
  (call $d1_grow)
  (local.set $r
    (select (i32.wrap_i64 (i64.rem_u (i64.load (local.get $h)) (i64.const 3)))
            (i32.const 0)
            (i32.load offset=0x08 (local.get $h))))
  (if (i32.eqz (local.get $r))
    (then
      (call $d1_sub (i32.const 0) (i32.const 1)) (call $d1_sub (i32.const 1) (i32.const 1))
      (call $d1_sub (i32.const 2) (i32.const 2))
      (call $d1_sub (i32.const 1) (i32.const 1)) (call $d1_sub (i32.const 0) (i32.const 1)))
    (else
      (if (i32.eq (local.get $r) (i32.const 1))
        (then
          (call $d1_sub (i32.const 1) (i32.const 1)) (call $d1_sub (i32.const 2) (i32.const 1))
          (call $d1_sub (i32.const 0) (i32.const 2))
          (call $d1_sub (i32.const 2) (i32.const 1)) (call $d1_sub (i32.const 1) (i32.const 1)))
        (else
          (call $d1_sub (i32.const 2) (i32.const 1)) (call $d1_sub (i32.const 0) (i32.const 1))
          (call $d1_sub (i32.const 1) (i32.const 2))
          (call $d1_sub (i32.const 0) (i32.const 1)) (call $d1_sub (i32.const 2) (i32.const 1))))))
  (i64.store (local.get $h) (i64.add (i64.load (local.get $h)) (i64.const 1))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 4.3: the braid's arithmetic (grid.rs:137-143 braid_place, 169-181 braid_pt).

;; place(dir, frame) = (dir + 3 - frame mod 3) mod 3 (u64 in the Rust; 0 Outer, 1 Middle, 2 Centre)
(func $d1_place (param $dir i32) (param $f i32) (result i32)
  (i32.rem_u
    (i32.sub (i32.add (local.get $dir) (i32.const 3)) (i32.rem_u (local.get $f) (i32.const 3)))
    (i32.const 3)))

;; slot: Outer -1.0, Middle 0.0, Centre 1.0 (grid.rs:160-166); p - 1 is exact and Middle is +0.0
(func $d1_slot (param $p i32) (result f64)
  (f64.sub (f64.convert_i32_u (local.get $p)) (f64.const 1.0)))

;; braid_pt(dir, q, u) -> (x, y, z), in cells (f64); sy, cy are sincos(0.72) given by the caller.
;; In this order: a, b, w = (u u)(3 - 2u), lat = (a + (b - a) w) 8, dep = Outer ? 6 sin(PI w) : 0,
;; ax0 = (-sy) 0, ax1 = cy 0 (multiplied, not folded), x, y, z. sin(PI w) is the first result of $l1_sincos.
(func $d1_bp (param $dir i32) (param $q i32) (param $u f64) (param $sy f64) (param $cy f64)
             (result f64 f64 f64)
  (local $pd i32) (local $a f64) (local $b f64) (local $w f64) (local $lat f64) (local $dep f64)
  (local $ax0 f64) (local $ax1 f64) (local $sn f64) (local $cs f64)
  (local.set $pd (call $d1_place (local.get $dir) (local.get $q)))
  (local.set $a (call $d1_slot (local.get $pd)))
  (local.set $b (call $d1_slot (call $d1_place (local.get $dir) (i32.add (local.get $q) (i32.const 1)))))
  (local.set $w
    (f64.mul (f64.mul (local.get $u) (local.get $u))
             (f64.sub (f64.const 3.0) (f64.mul (f64.const 2.0) (local.get $u)))))
  (local.set $lat
    (f64.mul
      (f64.add (local.get $a) (f64.mul (f64.sub (local.get $b) (local.get $a)) (local.get $w)))
      (f64.const 8.0)))
  (local.set $dep (f64.const 0.0))
  (if (i32.eqz (local.get $pd))
    (then
      ;; PI = 0x400921FB54442D18
      (call $l1_sincos (f64.mul (f64.reinterpret_i64 (i64.const 0x400921FB54442D18)) (local.get $w)))
      (local.set $cs)
      (local.set $sn)
      (local.set $dep (f64.mul (f64.const 6.0) (local.get $sn)))))
  (local.set $ax0 (f64.mul (f64.neg (local.get $sy)) (f64.const 0.0)))
  (local.set $ax1 (f64.mul (local.get $cy) (f64.const 0.0)))
  (f64.add
    (f64.add (local.get $ax0) (f64.mul (f64.neg (local.get $sy)) (local.get $lat)))
    (f64.mul (local.get $cy) (local.get $dep)))
  (f64.add
    (f64.add (local.get $ax1) (f64.mul (local.get $cy) (local.get $lat)))
    (f64.mul (local.get $sy) (local.get $dep)))
  ;; z = BRAID_Z0 + ((q mod 3) + u) 16.8; BRAID_Z0 = ((-1.5) 16.8) - 1.0 = 0xC03A333333333334
  (f64.add (f64.reinterpret_i64 (i64.const 0xC03A333333333334))
    (f64.mul
      (f64.add (f64.convert_i32_u (i32.rem_u (local.get $q) (i32.const 3))) (local.get $u))
      (f64.const 16.8))))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 3.5 step 1 and 4.1: the density at one site (Densities::of, grid.rs:199-214):
;; ((u_re u_re + u_im u_im) + d_re d_re) + d_im d_im, each square one f64.mul, three adds left to right.
(func $d1_rho (param $s i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load (local.get $s)) (f64.load (local.get $s)))
        (f64.mul (f64.load offset=8 (local.get $s)) (f64.load offset=8 (local.get $s))))
      (f64.mul (f64.load offset=16 (local.get $s)) (f64.load offset=16 (local.get $s))))
    (f64.mul (f64.load offset=24 (local.get $s)) (f64.load offset=24 (local.get $s)))))

;; SPEC_D1 section 4.1: the cloud (grid.rs:271-297), into the block at blk, slots 0..; returns ncloud.
;; peak and the cull are given; sites are walked ascending, r recomputed.
(func $d1_sec_cloud (param $blk i32) (param $cell f64) (param $cull f64) (param $peak f64) (result i32)
  (local $i i32) (local $live i32) (local $half f64) (local $r f64) (local $v f64) (local $q f64)
  (local $d0 f64) (local $d1 f64) (local $d2 f64) (local $t0 f64) (local $t1 f64) (local $t2 f64)
  (local $sum f64) (local $k i32) (local $mix f64) (local $rgb i32) (local $n i32) (local $alpha i32)
  (local $radius f64) (local $pk0 i32) (local $pk1 i32) (local $pk2 i32)
  (local $bx i32) (local $by i32) (local $bz i32) (local $s i32) (local $cl i32) (local $g i32) (local $st i32)
  (if (f64.gt (local.get $peak) (f64.const 0.0))
    (then
      (local.set $live (call $d1_live))
      (local.set $half (f64.mul (f64.const 0.5) (local.get $cell)))
      (local.set $pk0 (call $d1_pk (i32.const 0)))
      (local.set $pk1 (call $d1_pk (i32.const 1)))
      (local.set $pk2 (call $d1_pk (i32.const 2)))
      ;; the sites of the box ext in ascending order (outside it the density is 0: skipped); ext is valid, $d1_read just ran
      (local.set $bx (i32.load offset=0x704 (global.get $D1HEAD)))
      (local.set $by (i32.load offset=0x70C (global.get $D1HEAD)))
      (local.set $bz (i32.load offset=0x714 (global.get $D1HEAD)))
      ;; the sites of the box T... see below
      (local.set $cl (i32.load (i32.add (i32.add (global.get $D1HEAD) (i32.const 0x73C)) (i32.shl (i32.load offset=0x0C (global.get $D1HEAD)) (i32.const 2)))))
      (block $done
        (local.set $bz (i32.load offset=0x714 (global.get $D1HEAD)))
        (loop $zl
          (local.set $by (i32.load offset=0x70C (global.get $D1HEAD)))
          (loop $yl
            (local.set $g (i32.and (i32.shr_u (local.get $cl)
                                     (i32.or (i32.shl (i32.and (local.get $by) (i32.const 1)) (i32.const 1))
                                             (i32.shl (i32.and (local.get $bz) (i32.const 1)) (i32.const 2))))
                                   (i32.const 3)))
            (local.set $bx (i32.load offset=0x704 (global.get $D1HEAD)))
            (local.set $st (i32.const 1))
            (if (i32.ne (local.get $g) (i32.const 3))
              (then
                (local.set $st (i32.const 2))
                (if (i32.eq (local.get $g) (i32.const 1))
                  (then (local.set $bx (i32.add (local.get $bx) (i32.and (local.get $bx) (i32.const 1)))))
                  (else (local.set $bx (i32.add (local.get $bx) (i32.xor (i32.and (local.get $bx) (i32.const 1)) (i32.const 1))))))))
            (if (i32.and (i32.ne (local.get $g) (i32.const 0)) (i32.le_u (local.get $bx) (i32.load offset=0x708 (global.get $D1HEAD))))
              (then
                (loop $xl
                  (local.set $i (i32.or (i32.shl (local.get $bz) (i32.const 12)) (i32.or (i32.shl (local.get $by) (i32.const 6)) (local.get $bx))))
          (local.set $s (i32.add (local.get $live) (i32.shl (local.get $i) (i32.const 5))))
          (if (i64.eqz (i64.shl (i64.or (i64.or (i64.load (local.get $s)) (i64.load offset=8 (local.get $s)))
                                        (i64.or (i64.load offset=16 (local.get $s)) (i64.load offset=24 (local.get $s)))) (i64.const 1)))
            (then (local.set $r (f64.const 0.0)))
            (else (local.set $r (call $d1_rho (local.get $s)))))
          (if (f64.gt (local.get $r) (f64.const 0.0))
            (then
              (local.set $v (f64.div (local.get $r) (local.get $peak)))
              (if (i32.eqz (f64.lt (local.get $v) (local.get $cull)))
                (then
                  (local.set $d0 (f64.convert_i32_s
                    (i32.sub (i32.and (local.get $i) (i32.const 63)) (i32.const 32))))
                  (local.set $d1 (f64.convert_i32_s
                    (i32.sub (i32.and (i32.shr_u (local.get $i) (i32.const 6)) (i32.const 63)) (i32.const 32))))
                  (local.set $d2 (f64.convert_i32_s
                    (i32.sub (i32.shr_u (local.get $i) (i32.const 12)) (i32.const 32))))
                  (local.set $q (f64.sqrt (local.get $v)))
                  (local.set $t0 (f64.add (f64.abs (local.get $d0)) (f64.const 0.35)))
                  (local.set $t1 (f64.add (f64.abs (local.get $d1)) (f64.const 0.35)))
                  (local.set $t2 (f64.add (f64.abs (local.get $d2)) (f64.const 0.35)))
                  (local.set $sum (f64.add (f64.add (local.get $t0) (local.get $t1)) (local.get $t2)))
                  (local.set $rgb (i32.const 0))
                  (local.set $k (i32.const 0))
                  (loop $kl
                    ;; mix = (((P0k t0) + (P1k t1)) + (P2k t2)) / sum
                    (local.set $mix
                      (f64.div
                        (f64.add
                          (f64.add
                            (f64.mul (call $d1_comp (local.get $pk0) (local.get $k)) (local.get $t0))
                            (f64.mul (call $d1_comp (local.get $pk1) (local.get $k)) (local.get $t1)))
                          (f64.mul (call $d1_comp (local.get $pk2) (local.get $k)) (local.get $t2)))
                        (local.get $sum)))
                    ;; rgb[k] = u8((0.72 mix) + (0.28 BONE[k])); BONE = {237,233,223} = 0xDFE9ED
                    (local.set $rgb
                      (i32.or (local.get $rgb)
                        (i32.shl
                          (i32.trunc_f64_u
                            (f64.add
                              (f64.mul (f64.const 0.72) (local.get $mix))
                              (f64.mul (f64.const 0.28) (call $d1_comp (i32.const 0xDFE9ED) (local.get $k)))))
                          (i32.shl (local.get $k) (i32.const 3)))))
                    (local.set $k (i32.add (local.get $k) (i32.const 1)))
                    (br_if $kl (i32.lt_u (local.get $k) (i32.const 3))))
                  ;; radius = cell (0.30 + 0.45 q); alpha = u8(90 + 165 q)
                  (local.set $radius
                    (f64.mul (local.get $cell)
                      (f64.add (f64.const 0.30) (f64.mul (f64.const 0.45) (local.get $q)))))
                  (local.set $alpha
                    (i32.trunc_f64_u
                      (f64.add (f64.const 90.0) (f64.mul (f64.const 165.0) (local.get $q)))))
                  (call $d1_w64
                    (i32.add (local.get $blk) (i32.mul (local.get $n) (i32.const 52)))
                    (i32.const 7) (i32.const 0) (i32.const 0x30)
                    (i32.or (local.get $rgb) (i32.shl (local.get $alpha) (i32.const 24)))
                    (f64.mul (local.get $d0) (local.get $half))
                    (f64.mul (local.get $d1) (local.get $half))
                    (f64.mul (local.get $d2) (local.get $half))
                    (local.get $radius) (f64.const 0.0) (f64.const 0.0)
                    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
                  (local.set $n (i32.add (local.get $n) (i32.const 1)))
                  ;; truncate(1400): stop when ncloud = 1400
                  (br_if $done (i32.eq (local.get $n) (i32.const 1400)))))))

                  (local.set $bx (i32.add (local.get $bx) (local.get $st)))
                  (br_if $xl (i32.le_u (local.get $bx) (i32.load offset=0x708 (global.get $D1HEAD)))))))
            (local.set $by (i32.add (local.get $by) (i32.const 1)))
            (br_if $yl (i32.le_u (local.get $by) (i32.load offset=0x710 (global.get $D1HEAD)))))
          (local.set $bz (i32.add (local.get $bz) (i32.const 1)))
          (br_if $zl (i32.le_u (local.get $bz) (i32.load offset=0x718 (global.get $D1HEAD))))))))
  (local.get $n))

;; SPEC_D1 section 4.2: the reach shell (grid.rs:298-314), slots 1400..1409 of the block at blk.
(func $d1_sec_shell (param $blk i32) (param $t i64) (param $cell f64)
  (local $reach f64) (local $rec i32) (local $corner i32) (local $reach2 f64)
  (local.set $reach (f64.mul (f64.convert_i64_u (local.get $t)) (local.get $cell)))
  (local.set $reach2 (f64.mul (f64.const 2.0) (local.get $reach)))
  (local.set $rec (i32.add (local.get $blk) (i32.const 72800)))
  ;; 1. Box: size 2 reach on all three axes, WARM + alpha 40, tag 0, variant 0
  (call $d1_w64 (local.get $rec) (i32.const 5) (i32.const 0) (i32.const 0) (i32.const 0x28BEECFF)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (local.get $reach2) (local.get $reach2) (local.get $reach2)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
  ;; 2. Line (the world line): size (0.2 cell), aux (reach), WARM + 255, tag WORLD_LINE_TAG
  (call $d1_w64 (i32.add (local.get $rec) (i32.const 52)) (i32.const 2) (i32.const 0x52000003) (i32.const 0)
    (i32.const 0xFFBEECFF)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.mul (f64.const 0.2) (local.get $cell)) (f64.const 0.0) (f64.const 0.0)
    (local.get $reach) (f64.const 0.0) (f64.const 0.0))
  ;; 3. the eight corners: sg(bit) reach, a Sphere of radius 0.9 cell, GLOW; corner 7 is WALL_TAG
  (loop $cl
    (call $d1_w64
      (i32.add (local.get $rec) (i32.mul (i32.add (local.get $corner) (i32.const 2)) (i32.const 52)))
      (i32.const 7)
      (select (i32.const 0x52000002) (i32.const 0) (i32.eq (local.get $corner) (i32.const 7)))
      (i32.const 0x30) (i32.const 0xFFBEECFF)
      (f64.mul (select (f64.const -1.0) (f64.const 1.0) (i32.eqz (i32.and (local.get $corner) (i32.const 1))))
               (local.get $reach))
      (f64.mul (select (f64.const -1.0) (f64.const 1.0) (i32.eqz (i32.and (local.get $corner) (i32.const 2))))
               (local.get $reach))
      (f64.mul (select (f64.const -1.0) (f64.const 1.0) (i32.eqz (i32.and (local.get $corner) (i32.const 4))))
               (local.get $reach))
      (f64.mul (f64.const 0.9) (local.get $cell)) (f64.const 0.0) (f64.const 0.0)
      (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
    (local.set $corner (i32.add (local.get $corner) (i32.const 1)))
    (br_if $cl (i32.lt_u (local.get $corner) (i32.const 8)))))

;; SPEC_D1 section 4.3 to 4.5: the braid's 216 rods (slots 1410..1625), the five beads (1626..1630) and the
;; holon (1631) of the block at blk (grid.rs:315-345). sy, cy are from the header (written by $d1_read).
(func $d1_sec_braid (param $blk i32) (param $t i64) (param $cell f64)
  (local $cur i32) (local $dir i32) (local $q i32) (local $k i32) (local $n i32) (local $j i32) (local $kk i32)
  (local $sy f64) (local $cy f64) (local $u0 f64) (local $u1 f64) (local $r f64)
  (local $x0 f64) (local $y0 f64) (local $z0 f64) (local $x1 f64) (local $y1 f64) (local $z1 f64)
  (local $rgb i32) (local $a i32) (local $rec i32)
  (local.set $sy (f64.load offset=0x58 (global.get $D1HEAD)))
  (local.set $cy (f64.load offset=0x60 (global.get $D1HEAD)))
  ;; cur = (t == 0 ? 0 : t - 1) mod 3 (grid.rs:252, 316)
  (local.set $cur
    (i32.wrap_i64
      (i64.rem_u (select (i64.const 0) (i64.sub (local.get $t) (i64.const 1)) (i64.eqz (local.get $t)))
                 (i64.const 3))))
  (local.set $r (f64.mul (f64.const 1.8) (local.get $cell)))
  ;; rods: dir 0..2, q 0..2, k 0..23 in that nesting, slot 1410 + 72 dir + 24 q + k
  (local.set $rec (i32.add (local.get $blk) (i32.const 73320)))
  (loop $dl
    (local.set $rgb (call $d1_pk (local.get $dir)))
    (local.set $q (i32.const 0))
    (loop $ql
      (local.set $a (select (i32.const 255) (i32.const 225) (i32.eq (local.get $q) (local.get $cur))))
      (local.set $k (i32.const 0))
      (loop $kl
        ;; u0 = k / 24; u1 = min((k + 1) / 24 + 0.01, 1.0)
        (local.set $u0 (f64.div (f64.convert_i32_u (local.get $k)) (f64.const 24.0)))
        (local.set $u1
          (f64.min
            (f64.add (f64.div (f64.convert_i32_u (i32.add (local.get $k) (i32.const 1))) (f64.const 24.0))
                     (f64.const 0.01))
            (f64.const 1.0)))
        (call $d1_bp (local.get $dir) (local.get $q) (local.get $u0) (local.get $sy) (local.get $cy))
        (local.set $z0) (local.set $y0) (local.set $x0)
        (call $d1_bp (local.get $dir) (local.get $q) (local.get $u1) (local.get $sy) (local.get $cy))
        (local.set $z1) (local.set $y1) (local.set $x1)
        ;; p32(p) = (p0 cell, p1 cell, p2 cell), each one f64.mul, then demoted (in $d1_w64)
        (call $d1_w64 (local.get $rec) (i32.const 8) (i32.const 0) (i32.const 0x20)
          (i32.or (local.get $rgb) (i32.shl (local.get $a) (i32.const 24)))
          (f64.mul (local.get $x0) (local.get $cell))
          (f64.mul (local.get $y0) (local.get $cell))
          (f64.mul (local.get $z0) (local.get $cell))
          (local.get $r) (f64.const 0.0) (f64.const 0.0)
          (f64.mul (local.get $x1) (local.get $cell))
          (f64.mul (local.get $y1) (local.get $cell))
          (f64.mul (local.get $z1) (local.get $cell)))
        (local.set $rec (i32.add (local.get $rec) (i32.const 52)))
        (local.set $k (i32.add (local.get $k) (i32.const 1)))
        (br_if $kl (i32.lt_u (local.get $k) (i32.const 24))))
      (local.set $q (i32.add (local.get $q) (i32.const 1)))
      (br_if $ql (i32.lt_u (local.get $q) (i32.const 3))))
    (local.set $dir (i32.add (local.get $dir) (i32.const 1)))
    (br_if $dl (i32.lt_u (local.get $dir) (i32.const 3))))
  ;; beads: slot 1626 + j; (dir, full) = (d0,F) (d1,F) (d2,T) (d1,F) (d0,F), d(k) = (cur + k) mod 3
  (local.set $j (i32.const 0))
  (loop $bl
    (local.set $kk (select (local.get $j) (i32.sub (i32.const 4) (local.get $j))
                           (i32.le_u (local.get $j) (i32.const 2))))
    (local.set $dir (i32.rem_u (i32.add (local.get $cur) (local.get $kk)) (i32.const 3)))
    (local.set $u0 (f64.div (f64.add (f64.convert_i32_u (local.get $j)) (f64.const 0.5)) (f64.const 5.0)))
    (call $d1_bp (local.get $dir) (local.get $cur) (local.get $u0) (local.get $sy) (local.get $cy))
    (local.set $z0) (local.set $y0) (local.set $x0)
    (call $d1_w64
      (i32.add (local.get $blk) (i32.mul (i32.add (i32.const 1626) (local.get $j)) (i32.const 52)))
      (i32.const 7) (i32.const 0) (i32.const 0x30)
      (i32.or (call $d1_pk (local.get $dir)) (i32.const 0xEB000000))
      (f64.mul (local.get $x0) (local.get $cell))
      (f64.mul (local.get $y0) (local.get $cell))
      (f64.mul (local.get $z0) (local.get $cell))
      (f64.mul (select (f64.const 3.2) (f64.const 2.4) (i32.eq (local.get $j) (i32.const 2))) (local.get $cell))
      (f64.const 0.0) (f64.const 0.0)
      (f64.const 0.0) (f64.const 0.0) (f64.const 0.0))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $bl (i32.lt_u (local.get $j) (i32.const 5))))
  ;; holon: Box, pos 0, size (cell, cell, cell), BONE + 235, CELL_TAG, GLOW
  (call $d1_w64 (i32.add (local.get $blk) (i32.const 84812)) (i32.const 5) (i32.const 0x52000001) (i32.const 0x30)
    (i32.const 0xEBDFE9ED)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (local.get $cell) (local.get $cell) (local.get $cell)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)))

;; SPEC_D1 section 3.5 step 2, route: the value of rank 1400 (from the largest, zero-based) among the n densities
;; in $D1RHO, by byte-radix selection from the top byte. The histogram (256 i32) lives at $D1HEAD + 0x800.
;; (select_nth_unstable_by(1400, b.total_cmp(a)), then scratch[1400]; grid.rs:702-710.)
(func $d1_select (param $n i32) (result f64)
  (local $k i32) (local $prefix i64) (local $b i32) (local $sh i32) (local $e i32) (local $bits i64)
  (local $byte i32) (local $sum i32) (local $c i32) (local $hist i32) (local $z i32) (local $hi i64)
  (local.set $k (i32.const 1400))
  (local.set $hist (i32.add (global.get $D1HEAD) (i32.const 0x800)))
  (local.set $b (i32.const 7))
  (loop $bl
    (local.set $z (i32.const 0))
    (loop $zl
      (i64.store (i32.add (local.get $hist) (local.get $z)) (i64.const 0))
      (local.set $z (i32.add (local.get $z) (i32.const 8)))
      (br_if $zl (i32.lt_u (local.get $z) (i32.const 1024))))
    (local.set $sh (i32.shl (local.get $b) (i32.const 3)))
    ;; bytes above b: shift by 8b + 8 (for b = 7 that is 64, which wasm would take as 0: handled by the b = 7 test)
    (local.set $hi (i64.extend_i32_u (i32.add (local.get $sh) (i32.const 8))))
    (local.set $e (i32.const 0))
    (block $hd
      (loop $hl
        (br_if $hd (i32.ge_s (local.get $e) (local.get $n)))
        (local.set $bits (i64.load (i32.add (global.get $D1RHO) (i32.shl (local.get $e) (i32.const 3)))))
        (if (i32.or (i32.eq (local.get $b) (i32.const 7))
                    (i64.eq (i64.shr_u (local.get $bits) (local.get $hi))
                            (i64.shr_u (local.get $prefix) (local.get $hi))))
          (then
            (local.set $byte
              (i32.and (i32.wrap_i64 (i64.shr_u (local.get $bits) (i64.extend_i32_u (local.get $sh))))
                       (i32.const 255)))
            (local.set $c (i32.add (local.get $hist) (i32.shl (local.get $byte) (i32.const 2))))
            (i32.store (local.get $c) (i32.add (i32.load (local.get $c)) (i32.const 1)))))
        (local.set $e (i32.add (local.get $e) (i32.const 1)))
        (br $hl)))
    ;; from bucket 255 down, accumulate until the running sum exceeds k
    (local.set $sum (i32.const 0))
    (local.set $byte (i32.const 255))
    (loop $wl
      (local.set $c (i32.load (i32.add (local.get $hist) (i32.shl (local.get $byte) (i32.const 2)))))
      (if (i32.gt_s (i32.add (local.get $sum) (local.get $c)) (local.get $k))
        (then)
        (else
          (local.set $sum (i32.add (local.get $sum) (local.get $c)))
          (local.set $byte (i32.sub (local.get $byte) (i32.const 1)))
          (if (i32.lt_s (local.get $byte) (i32.const 0)) (then (unreachable)))
          (br $wl))))
    (local.set $k (i32.sub (local.get $k) (local.get $sum)))
    (local.set $prefix
      (i64.or (local.get $prefix)
              (i64.shl (i64.extend_i32_u (local.get $byte)) (i64.extend_i32_u (local.get $sh)))))
    (local.set $b (i32.sub (local.get $b) (i32.const 1)))
    (br_if $bl (i32.ge_s (local.get $b) (i32.const 0))))
  (f64.reinterpret_i64 (local.get $prefix)))

;; SPEC_D1 section 3.5: read() (grid.rs:699-713), into the cur block (header curblk).
(func $d1_read
  (local $x i32) (local $y i32) (local $z i32) (local $xe i32) (local $s i32) (local $cl i32) (local $g i32) (local $st i32)
  (local $h i32) (local $live i32) (local $i i32) (local $n i32) (local $r f64) (local $peak f64)
  (local $cull f64) (local $t i64) (local $sy f64) (local $cy f64) (local $blk i32) (local $cell f64)
  (local.set $h (global.get $D1HEAD))
  (local.set $live (call $d1_live))
  (local.set $cell (f64.const 1.616255))
  ;; step 1: the densities > 0, compacted, in site order; peak. Only the box ext is visited (outside it every site is
  ;; four +0.0 words, density 0, not > 0: skipped by the spec too); the same sites in the same ascending order.
  (if (i32.eqz (i32.load offset=0x700 (local.get $h))) (then (call $d1_measure)))
  ;; and only the parity classes of the live buffer that may hold a nonzero byte (+0x73C + 4 cur): the sites of any other class are
  ;; four +0.0 words (see $d1_sub); a row takes every x, or every second x from the first of the wanted parity, in ascending order
  (local.set $cl (i32.load (i32.add (i32.add (local.get $h) (i32.const 0x73C)) (i32.shl (i32.load offset=0x0C (local.get $h)) (i32.const 2)))))
  (local.set $z (i32.load offset=0x714 (local.get $h)))
  (loop $zl
    (local.set $y (i32.load offset=0x70C (local.get $h)))
    (loop $yl
      (local.set $g (i32.and (i32.shr_u (local.get $cl)
                               (i32.or (i32.shl (i32.and (local.get $y) (i32.const 1)) (i32.const 1))
                                       (i32.shl (i32.and (local.get $z) (i32.const 1)) (i32.const 2))))
                             (i32.const 3)))
      (local.set $x (i32.load offset=0x704 (local.get $h)))
      (local.set $st (i32.const 1))
      (if (i32.ne (local.get $g) (i32.const 3))
        (then
          (local.set $st (i32.const 2))
          (if (i32.eq (local.get $g) (i32.const 1))
            (then (local.set $x (i32.add (local.get $x) (i32.and (local.get $x) (i32.const 1)))))
            (else (local.set $x (i32.add (local.get $x) (i32.xor (i32.and (local.get $x) (i32.const 1)) (i32.const 1))))))))
      (local.set $i (i32.or (i32.shl (local.get $z) (i32.const 12)) (i32.or (i32.shl (local.get $y) (i32.const 6)) (local.get $x))))
      (local.set $xe (i32.or (i32.shl (local.get $z) (i32.const 12)) (i32.or (i32.shl (local.get $y) (i32.const 6)) (i32.load offset=0x708 (local.get $h)))))
      (if (i32.and (i32.ne (local.get $g) (i32.const 0)) (i32.le_u (local.get $i) (local.get $xe)))
        (then
      (loop $xl
        (local.set $s (i32.add (local.get $live) (i32.shl (local.get $i) (i32.const 5))))
        ;; a site whose four words are +-0.0 has density +0.0 (each square +0.0, the sums +0.0): not > 0, skipped without the arithmetic
        (if (i64.eqz (i64.shl (i64.or (i64.or (i64.load (local.get $s)) (i64.load offset=8 (local.get $s)))
                                      (i64.or (i64.load offset=16 (local.get $s)) (i64.load offset=24 (local.get $s)))) (i64.const 1)))
          (then (local.set $r (f64.const 0.0)))
          (else (local.set $r (call $d1_rho (local.get $s)))))
        (if (f64.gt (local.get $r) (f64.const 0.0))
          (then
            (f64.store (i32.add (global.get $D1RHO) (i32.shl (local.get $n) (i32.const 3))) (local.get $r))
            (local.set $n (i32.add (local.get $n) (i32.const 1)))
            (if (f64.gt (local.get $r) (local.get $peak)) (then (local.set $peak (local.get $r))))))
        (local.set $i (i32.add (local.get $i) (local.get $st)))
        (br_if $xl (i32.le_u (local.get $i) (local.get $xe))))))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br_if $yl (i32.le_u (local.get $y) (i32.load offset=0x710 (local.get $h)))))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br_if $zl (i32.le_u (local.get $z) (i32.load offset=0x718 (local.get $h)))))
  (i32.store offset=0x44 (local.get $h) (local.get $n))
  (f64.store offset=0x48 (local.get $h) (local.get $peak))
  ;; step 2: cull = 0.02; when nsites > 1400 and peak > 0, cull = max(0.02, rank-1400 value / peak)
  (local.set $cull (f64.const 0.02))
  (if (i32.and (i32.gt_s (local.get $n) (i32.const 1400)) (f64.gt (local.get $peak) (f64.const 0.0)))
    (then
      (local.set $cull
        (f64.max (local.get $cull) (f64.div (call $d1_select (local.get $n)) (local.get $peak))))))
  (f64.store offset=0x50 (local.get $h) (local.get $cull))
  ;; step 3: (sy, cy) = sincos(0.72), once
  (call $l1_sincos (f64.const 0.72))
  (local.set $cy)
  (local.set $sy)
  (f64.store offset=0x58 (local.get $h) (local.get $sy))
  (f64.store offset=0x60 (local.get $h) (local.get $cy))
  ;; step 4: sections(d, t, cell, cull, look) into the cur block
  (local.set $blk (call $d1_blk (i32.load offset=0x38 (local.get $h))))
  (local.set $t (i64.load (local.get $h)))
  (i32.store offset=0x3C (local.get $h)
    (call $d1_sec_cloud (local.get $blk) (local.get $cell) (local.get $cull) (local.get $peak)))
  (call $d1_sec_shell (local.get $blk) (local.get $t) (local.get $cell))
  (call $d1_sec_braid (local.get $blk) (local.get $t) (local.get $cell)))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 3.4: take() (grid.rs:714-722). Restart at t >= 15 (RUN_FRAMES), then prev := cur (the blocks swap
;; roles), step, read into the new cur block.
(func $d1_take
  (local $h i32)
  (local.set $h (global.get $D1HEAD))
  (if (i64.ge_u (i64.load (local.get $h)) (i64.const 15))
    (then
      (call $d1_walk_init (i32.const 1))
      (i64.store offset=0x30 (local.get $h) (i64.add (i64.load offset=0x30 (local.get $h)) (i64.const 1)))
      (call $d1_read)))
  (i32.store offset=0x38 (local.get $h) (i32.sub (i32.const 1) (i32.load offset=0x38 (local.get $h))))
  (i32.store offset=0x40 (local.get $h) (i32.load offset=0x3C (local.get $h)))
  (i32.store offset=0x74 (local.get $h) (i32.const 1))
  (call $d1_step)
  (call $d1_read))

;; SPEC_D1 section 3.3: ensure() (grid.rs:683-694). First draw only: build the walk if it is not (walk_of,
;; grid.rs:609), read into cur, take, then `late` = min(u64(idle rate), 4) more takes; idle = 0.
(func $d1_ensure
  (local $h i32) (local $late i64)
  (local.set $h (global.get $D1HEAD))
  (if (i32.eqz (i32.load offset=0x14 (local.get $h)))
    (then
      (i32.store offset=0x14 (local.get $h) (i32.const 1))
      (if (i32.eqz (i32.load offset=0x10 (local.get $h))) (then (call $d1_walk_init (i32.const 1))))
      (call $d1_read)
      (call $d1_take)
      (local.set $late
        (i64.trunc_f64_u
          (f64.mul (f64.load offset=0x28 (local.get $h)) (f64.load offset=0x20 (local.get $h)))))
      (if (i64.gt_u (local.get $late) (i64.const 4)) (then (local.set $late (i64.const 4))))
      (f64.store offset=0x28 (local.get $h) (f64.const 0.0))
      (block $d
        (loop $l
          (br_if $d (i64.eqz (local.get $late)))
          (call $d1_take)
          (local.set $late (i64.sub (local.get $late) (i64.const 1)))
          (br $l))))))

;; SPEC_D1 section 3.2: Scene::advance (grid.rs:761-771). Returns the engine frames taken (0 or 1).
(func (export "d1_frame") (param $dt f64) (result i32)
  (local $h i32) (local $owed f64)
  (local.set $h (global.get $D1HEAD))
  ;; !(dt.is_finite() && dt > 0.0)
  (if (i32.eqz (i32.and (f64.eq (f64.sub (local.get $dt) (local.get $dt)) (f64.const 0.0))
                        (f64.gt (local.get $dt) (f64.const 0.0))))
    (then (return (i32.const 0))))
  (if (i32.eqz (i32.load offset=0x14 (local.get $h)))
    (then
      (f64.store offset=0x28 (local.get $h)
        (f64.min (f64.add (f64.load offset=0x28 (local.get $h)) (local.get $dt)) (f64.const 8.0)))
      (return (i32.const 0))))
  (local.set $owed
    (f64.add (f64.load offset=0x18 (local.get $h))
             (f64.mul (f64.load offset=0x20 (local.get $h)) (local.get $dt))))
  (f64.store offset=0x18 (local.get $h) (local.get $owed))
  (if (f64.ge (local.get $owed) (f64.const 1.0))
    (then
      (call $d1_take)
      (f64.store offset=0x18 (local.get $h)
        (f64.min (f64.sub (f64.load offset=0x18 (local.get $h)) (f64.const 1.0)) (f64.const 0.99)))
      (return (i32.const 1))))
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 5: tiles_in(weight). The two tiles are built into $D1SOLID and $D1SHELL; the header's nsolid
;; (0x68) and nshell (0x6C) are the write cursors. All of 5.1 to 5.4 are f32 arithmetic unless marked.

;; the address of the next record of the solid tile (count bumped)
(func $d1_ps (result i32)
  (local $n i32)
  (local.set $n (i32.load offset=0x68 (global.get $D1HEAD)))
  (i32.store offset=0x68 (global.get $D1HEAD) (i32.add (local.get $n) (i32.const 1)))
  (i32.add (global.get $D1SOLID) (i32.mul (local.get $n) (i32.const 52))))

;; the address of the next record of the shell tile (count bumped)
(func $d1_ph (result i32)
  (local $n i32)
  (local.set $n (i32.load offset=0x6C (global.get $D1HEAD)))
  (i32.store offset=0x6C (global.get $D1HEAD) (i32.add (local.get $n) (i32.const 1)))
  (i32.add (global.get $D1SHELL) (i32.mul (local.get $n) (i32.const 52))))

;; lerp(a, b, s) = a + ((b - a) * s)   (grid.rs:459-461, f32)
(func $d1_lerp (param $a f32) (param $b f32) (param $s f32) (result f32)
  (f32.add (local.get $a) (f32.mul (f32.sub (local.get $b) (local.get $a)) (local.get $s))))

;; the key of a record, (pos z, pos y, pos x) as f32, compared lexicographically by partial_cmp (grid.rs:474-483):
;; -1 Less, 1 Greater, 0 all equal (no NaN occurs).
(func $d1_cmp (param $pr i32) (param $cr i32) (result i32)
  (local $k i32) (local $a f32) (local $b f32)
  (local.set $k (i32.const 8))
  (loop $l
    (local.set $a (f32.load (i32.add (local.get $pr) (local.get $k))))
    (local.set $b (f32.load (i32.add (local.get $cr) (local.get $k))))
    (if (f32.lt (local.get $a) (local.get $b)) (then (return (i32.const -1))))
    (if (f32.gt (local.get $a) (local.get $b)) (then (return (i32.const 1))))
    (local.set $k (i32.sub (local.get $k) (i32.const 4)))
    (br_if $l (i32.ge_s (local.get $k) (i32.const 0))))
  (i32.const 0))

;; SPEC_D1 section 5.1: ease_cloud (grid.rs:473-505), pushes to solid. Merge of the prev and cur clouds by the key
;; (pos z, pos y, pos x), f32 partial_cmp, lexicographic.
(func $d1_ease_cloud (param $s f32)
  (local $pb i32) (local $cb i32) (local $np i32) (local $nc i32) (local $i i32) (local $j i32)
  (local $ord i32) (local $pr i32) (local $cr i32) (local $o i32) (local $a f32) (local $b f32)
  (local.set $pb (call $d1_blk (i32.sub (i32.const 1) (i32.load offset=0x38 (global.get $D1HEAD)))))
  (local.set $cb (call $d1_blk (i32.load offset=0x38 (global.get $D1HEAD))))
  (local.set $np (i32.load offset=0x40 (global.get $D1HEAD)))
  (local.set $nc (i32.load offset=0x3C (global.get $D1HEAD)))
  (block $done
    (loop $again
      (br_if $done (i32.and (i32.ge_s (local.get $i) (local.get $np)) (i32.ge_s (local.get $j) (local.get $nc))))
      (local.set $pr (i32.add (local.get $pb) (i32.mul (local.get $i) (i32.const 52))))
      (local.set $cr (i32.add (local.get $cb) (i32.mul (local.get $j) (i32.const 52))))
      ;; ord: 1 Greater (take cur), -1 Less (take prev), 0 Equal
      (if (i32.ge_s (local.get $i) (local.get $np))
        (then (local.set $ord (i32.const 1)))
        (else
          (if (i32.ge_s (local.get $j) (local.get $nc))
            (then (local.set $ord (i32.const -1)))
            (else (local.set $ord (call $d1_cmp (local.get $pr) (local.get $cr)))))))
      (local.set $o (call $d1_ps))
      (if (i32.eqz (local.get $ord))
        (then
          ;; Equal: cur[j] with size[0] = lerp, alpha = u8(lerp(f32 alpha, f32 alpha))
          (call $d1_copy52 (local.get $o) (local.get $cr))
          (f32.store offset=12 (local.get $o)
            (call $d1_lerp (f32.load offset=12 (local.get $pr)) (f32.load offset=12 (local.get $cr)) (local.get $s)))
          (i32.store8 offset=43 (local.get $o)
            (i32.trunc_f32_u
              (call $d1_lerp
                (f32.convert_i32_u (i32.load8_u offset=43 (local.get $pr)))
                (f32.convert_i32_u (i32.load8_u offset=43 (local.get $cr)))
                (local.get $s))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (local.set $j (i32.add (local.get $j) (i32.const 1))))
        (else
          (if (i32.lt_s (local.get $ord) (i32.const 0))
            (then
              ;; Less: prev[i], alpha = u8(f32 alpha * (1.0 - s))   (scaled_alpha, grid.rs:465-471)
              (call $d1_copy52 (local.get $o) (local.get $pr))
              (i32.store8 offset=43 (local.get $o)
                (i32.trunc_f32_u
                  (f32.mul (f32.convert_i32_u (i32.load8_u offset=43 (local.get $pr)))
                           (f32.sub (f32.const 1.0) (local.get $s)))))
              (local.set $i (i32.add (local.get $i) (i32.const 1))))
            (else
              ;; Greater: cur[j], alpha = u8(f32 alpha * s)
              (call $d1_copy52 (local.get $o) (local.get $cr))
              (i32.store8 offset=43 (local.get $o)
                (i32.trunc_f32_u
                  (f32.mul (f32.convert_i32_u (i32.load8_u offset=43 (local.get $cr))) (local.get $s))))
              (local.set $j (i32.add (local.get $j) (i32.const 1)))))))
      (br $again))))

;; SPEC_D1 section 5.2: ease_shell (grid.rs:507-525). For the 10 shell records, o = copy of cur, pos and aux lerped,
;; size lerped when the cur kind is Box; Box with size[0] > 0 and Line with aux[0] > pos[0] go to the shell tile,
;; a failing Box or Line is dropped, the corner spheres go to the solid tile. o is built at $D1HEAD + 0xC00.
(func $d1_ease_shell (param $s f32)
  (local $pb i32) (local $cb i32) (local $m i32) (local $a i32) (local $b i32) (local $o i32) (local $k i32)
  (local $kind i32)
  (local.set $pb (call $d1_blk (i32.sub (i32.const 1) (i32.load offset=0x38 (global.get $D1HEAD)))))
  (local.set $cb (call $d1_blk (i32.load offset=0x38 (global.get $D1HEAD))))
  (local.set $o (i32.add (global.get $D1HEAD) (i32.const 0xC00)))
  (loop $ml
    (local.set $a (i32.add (local.get $pb) (i32.mul (i32.add (i32.const 1400) (local.get $m)) (i32.const 52))))
    (local.set $b (i32.add (local.get $cb) (i32.mul (i32.add (i32.const 1400) (local.get $m)) (i32.const 52))))
    (call $d1_copy52 (local.get $o) (local.get $b))
    (local.set $kind (i32.load8_u offset=48 (local.get $b)))
    (local.set $k (i32.const 0))
    (loop $kl
      ;; pos @0, aux @24, size @12; offset 4k each
      (f32.store (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 2)))
        (call $d1_lerp
          (f32.load (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 2))))
          (f32.load (i32.add (local.get $b) (i32.shl (local.get $k) (i32.const 2))))
          (local.get $s)))
      (f32.store offset=24 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 2)))
        (call $d1_lerp
          (f32.load offset=24 (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 2))))
          (f32.load offset=24 (i32.add (local.get $b) (i32.shl (local.get $k) (i32.const 2))))
          (local.get $s)))
      (if (i32.eq (local.get $kind) (i32.const 5))
        (then
          (f32.store offset=12 (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 2)))
            (call $d1_lerp
              (f32.load offset=12 (i32.add (local.get $a) (i32.shl (local.get $k) (i32.const 2))))
              (f32.load offset=12 (i32.add (local.get $b) (i32.shl (local.get $k) (i32.const 2))))
              (local.get $s)))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br_if $kl (i32.lt_u (local.get $k) (i32.const 3))))
    (if (i32.eq (local.get $kind) (i32.const 5))
      (then
        (if (f32.gt (f32.load offset=12 (local.get $o)) (f32.const 0.0))
          (then (call $d1_copy52 (call $d1_ph) (local.get $o)))))
      (else
        (if (i32.eq (local.get $kind) (i32.const 2))
          (then
            (if (f32.gt (f32.load offset=24 (local.get $o)) (f32.load (local.get $o)))
              (then (call $d1_copy52 (call $d1_ph) (local.get $o)))))
          (else (call $d1_copy52 (call $d1_ps) (local.get $o))))))
    (local.set $m (i32.add (local.get $m) (i32.const 1)))
    (br_if $ml (i32.lt_u (local.get $m) (i32.const 10)))))

;; SPEC_D1 section 5.3: push_edges (grid.rs:527-544): the twelve edges of the box r out each way, to solid.
(func $d1_edges (param $r f32) (param $w f32)
  (local $a i32) (local $bi i32) (local $bit i32) (local $b i32)
  (if (f32.le (local.get $r) (f32.const 0.0)) (then (return)))
  (loop $al
    (local.set $bi (i32.const 0))
    (loop $bl
      (local.set $bit (i32.shl (i32.const 1) (local.get $bi)))
      (if (i32.eqz (i32.and (local.get $a) (local.get $bit)))
        (then
          (local.set $b (i32.or (local.get $a) (local.get $bit)))
          ;; Line, pos = p(a), size = (width, 0, 0), aux = p(b), WARM + 215, tag 0, variant 0
          (call $d1_w32 (call $d1_ps) (i32.const 2) (i32.const 0) (i32.const 0) (i32.const 0xD7BEECFF)
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $a) (i32.const 1))))
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $a) (i32.const 2))))
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $a) (i32.const 4))))
            (local.get $w) (f32.const 0.0) (f32.const 0.0)
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $b) (i32.const 1))))
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $b) (i32.const 2))))
            (select (f32.neg (local.get $r)) (local.get $r) (i32.eqz (i32.and (local.get $b) (i32.const 4)))))))
      (local.set $bi (i32.add (local.get $bi) (i32.const 1)))
      (br_if $bl (i32.lt_u (local.get $bi) (i32.const 3))))
    (local.set $a (i32.add (local.get $a) (i32.const 1)))
    (br_if $al (i32.lt_u (local.get $a) (i32.const 8)))))

;; the next xorshift32 state and its f32 value (grid.rs:548-552): st ^= st << 13; st ^= st >> 17; st ^= st << 5;
;; f32(st) / 4294967296.0 (f32.convert_i32_u RNE, then f32.div; u32::MAX as f32 is 0x4F800000)
(func $d1_xs (param $st i32) (result i32 f32)
  (local.set $st (i32.xor (local.get $st) (i32.shl (local.get $st) (i32.const 13))))
  (local.set $st (i32.xor (local.get $st) (i32.shr_u (local.get $st) (i32.const 17))))
  (local.set $st (i32.xor (local.get $st) (i32.shl (local.get $st) (i32.const 5))))
  (local.get $st)
  (f32.div (f32.convert_i32_u (local.get $st)) (f32.const 4294967296.0)))

;; SPEC_D1 section 5.4 (iv): push_vacuum (grid.rs:546-562), 70 motes to solid; cell argument c.
;; next() is called in this textual order: px, py, pz, r, a.
(func $d1_vacuum (param $c f32)
  (local $st i32) (local $i i32) (local $n0 f32) (local $n1 f32) (local $n2 f32) (local $n3 f32) (local $n4 f32)
  (local.set $st (i32.const 0xB7A1D005))
  (loop $l
    (call $d1_xs (local.get $st)) (local.set $n0) (local.set $st)
    (call $d1_xs (local.get $st)) (local.set $n1) (local.set $st)
    (call $d1_xs (local.get $st)) (local.set $n2) (local.set $st)
    (call $d1_xs (local.get $st)) (local.set $n3) (local.set $st)
    (call $d1_xs (local.get $st)) (local.set $n4) (local.set $st)
    ;; Sphere, pos (px, py, pz), size (r, 0, 0), BONE + a, tag 0, variant GLOW
    (call $d1_w32 (call $d1_ps) (i32.const 7) (i32.const 0) (i32.const 0x30)
      (i32.or (i32.const 0x00DFE9ED)
        (i32.shl
          (i32.trunc_f32_u (f32.add (f32.const 22.0) (f32.mul (f32.const 40.0) (local.get $n4))))
          (i32.const 24)))
      (f32.mul (f32.add (f32.const -30.0) (f32.mul (f32.const 80.0) (local.get $n0))) (local.get $c))
      (f32.mul (f32.add (f32.const -32.0) (f32.mul (f32.const 64.0) (local.get $n1))) (local.get $c))
      (f32.mul (f32.add (f32.const -26.0) (f32.mul (f32.const 52.0) (local.get $n2))) (local.get $c))
      (f32.mul (f32.add (f32.reinterpret_i32 (i32.const 0x3E4CCCCD))
                        (f32.mul (f32.const 0.25) (local.get $n3))) (local.get $c))
      (f32.const 0.0) (f32.const 0.0)
      (f32.const 0.0) (f32.const 0.0) (f32.const 0.0))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 70)))))

;; SPEC_D1 section 5.4 (v): the clock ring, push_ring_k (spec section 6 change 3; beat.rs:543-572 with the shared
;; sincos), 40 segments to the shell tile. sy, cy are sincos(0.72).
(func $d1_ring (param $c f32) (param $s f32) (param $taken i64) (param $sy f64) (param $cy f64)
  (local $cell f64) (local $c0 f32) (local $c1 f32) (local $zc f32) (local $rad f32) (local $wid f32)
  (local $step f32) (local $i i32) (local $a f32) (local $sn0 f32) (local $cs0 f32) (local $sn1 f32) (local $cs1 f32)
  (local $sn f64) (local $cs f64)
  (local.set $cell (f64.const 1.616255))
  ;; ax = braid_axis() = ((-sy) 0, cy 0); centre = (f32(ax0 cell), f32(ax1 cell), zc)
  (local.set $c0 (f32.demote_f64 (f64.mul (f64.mul (f64.neg (local.get $sy)) (f64.const 0.0)) (local.get $cell))))
  (local.set $c1 (f32.demote_f64 (f64.mul (f64.mul (local.get $cy) (f64.const 0.0)) (local.get $cell))))
  ;; zc = f32((BRAID_Z0 + ((f64(taken mod 3) + f64(s)) 16.8)) cell)
  (local.set $zc
    (f32.demote_f64
      (f64.mul
        (f64.add (f64.reinterpret_i64 (i64.const 0xC03A333333333334))
          (f64.mul
            (f64.add (f64.convert_i64_u (i64.rem_u (local.get $taken) (i64.const 3)))
                     (f64.promote_f32 (local.get $s)))
            (f64.const 16.8)))
        (local.get $cell))))
  ;; radius = f32(12.5) c; width = 0.12 c (0.12 f32 = 0x3DF5C28F); step = TAU / 40 (TAU f32 = 0x40C90FDB)
  (local.set $rad (f32.mul (f32.const 12.5) (local.get $c)))
  (local.set $wid (f32.mul (f32.reinterpret_i32 (i32.const 0x3DF5C28F)) (local.get $c)))
  (local.set $step (f32.div (f32.reinterpret_i32 (i32.const 0x40C90FDB)) (f32.const 40.0)))
  ;; a0 of step 0 = f32(0) step
  (local.set $a (f32.mul (f32.convert_i32_u (i32.const 0)) (local.get $step)))
  (call $l1_sincos (f64.promote_f32 (local.get $a)))
  (local.set $cs) (local.set $sn)
  (local.set $sn0 (f32.demote_f64 (local.get $sn)))
  (local.set $cs0 (f32.demote_f64 (local.get $cs)))
  (loop $l
    ;; a1 = f32(i + 1) step; it is the a0 of the next step, so it is computed once
    (local.set $a (f32.mul (f32.convert_i32_u (i32.add (local.get $i) (i32.const 1))) (local.get $step)))
    (call $l1_sincos (f64.promote_f32 (local.get $a)))
    (local.set $cs) (local.set $sn)
    (local.set $sn1 (f32.demote_f64 (local.get $sn)))
    (local.set $cs1 (f32.demote_f64 (local.get $cs)))
    ;; Line, pos = (c0 + radius cos a0, c1 + radius sin a0, c2), size (width, 0, 0), aux likewise at a1,
    ;; BONE + 190, tag 0, variant 0
    (call $d1_w32 (call $d1_ph) (i32.const 2) (i32.const 0) (i32.const 0) (i32.const 0xBEDFE9ED)
      (f32.add (local.get $c0) (f32.mul (local.get $rad) (local.get $cs0)))
      (f32.add (local.get $c1) (f32.mul (local.get $rad) (local.get $sn0)))
      (local.get $zc)
      (local.get $wid) (f32.const 0.0) (f32.const 0.0)
      (f32.add (local.get $c0) (f32.mul (local.get $rad) (local.get $cs1)))
      (f32.add (local.get $c1) (f32.mul (local.get $rad) (local.get $sn1)))
      (local.get $zc))
    (local.set $sn0 (local.get $sn1))
    (local.set $cs0 (local.get $cs1))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br_if $l (i32.lt_u (local.get $i) (i32.const 40)))))

;; SPEC_D1 section 5.5: the settings of tile i at $D1HEAD + 0x100 + 0x100 i: id u64 @0, layer u8 @8, screen u8 @9 = 0,
;; origin f64 x3 @0x10 = centre_shift(cell) = [((0.5 0) sy) cell, ((-0.5 0) cy) cell, 0.0] (multiplied, not folded;
;; grid.rs:113-116), params f32 x32 @0x30 = PARAMS_NEUTRAL (draw lib.rs:383-397), then p[24] = 0.6 (thin_tile),
;; then p[3] = p3 (the caller's f32(clamp(weight)) f32(weight)).
(func $d1_settings (param $i i32) (param $id i64) (param $layer i32) (param $p3 f32) (param $sy f64) (param $cy f64)
  (local $t i32) (local $cell f64)
  (local.set $t (i32.add (global.get $D1HEAD) (i32.add (i32.const 0x100) (i32.shl (local.get $i) (i32.const 8)))))
  (local.set $cell (f64.const 1.616255))
  (call $d1_zero (local.get $t) (i32.const 0x100))
  (i64.store (local.get $t) (local.get $id))
  (i32.store8 offset=8 (local.get $t) (local.get $layer))
  (f64.store offset=0x10 (local.get $t)
    (f64.mul (f64.mul (f64.mul (f64.const 0.5) (f64.const 0.0)) (local.get $sy)) (local.get $cell)))
  (f64.store offset=0x18 (local.get $t)
    (f64.mul (f64.mul (f64.mul (f64.const -0.5) (f64.const 0.0)) (local.get $cy)) (local.get $cell)))
  (f64.store offset=0x20 (local.get $t) (f64.const 0.0))
  ;; params: p[0..3] = 1, p[12..14] = 1, p[25..28] = 1 (inclusive, as the Rust writes them)
  (f32.store offset=0x30 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x34 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x38 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x60 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x64 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x68 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x94 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x98 (local.get $t) (f32.const 1.0))
  (f32.store offset=0x9C (local.get $t) (f32.const 1.0))
  (f32.store offset=0xA0 (local.get $t) (f32.const 1.0))
  ;; p[24] = 0.6 (0x3F19999A)
  (f32.store offset=0x90 (local.get $t) (f32.reinterpret_i32 (i32.const 0x3F19999A)))
  ;; p[3] last
  (f32.store offset=0x3C (local.get $t) (local.get $p3)))

;; SPEC_D1 section 5: tiles_in(weight) (grid.rs:784-813) and 5.6, the draw buffer. A non-finite weight returns -1
;; and changes nothing. Returns the records in the draw buffer.
(func (export "d1_draw_build") (param $weight f64) (result i32)
  (local $h i32) (local $cell f64) (local $c f32) (local $s f32) (local $taken i64) (local $cb i32)
  (local $j i32) (local $active i32) (local $o i32) (local $sy f64) (local $cy f64) (local $p3 f32)
  (local $ns i32) (local $nh i32)
  (if (f64.ne (f64.sub (local.get $weight) (local.get $weight)) (f64.const 0.0))
    (then (return (i32.const -1))))
  (call $d1_ensure)
  (local.set $h (global.get $D1HEAD))
  (local.set $cell (f64.const 1.616255))
  (local.set $c (f32.demote_f64 (local.get $cell)))
  ;; s = f32(clamp(owed, 0, 1))
  (local.set $s
    (f32.demote_f64
      (f64.min (f64.max (f64.load offset=0x18 (local.get $h)) (f64.const 0.0)) (f64.const 1.0))))
  ;; taken = wall_cell() = t == 0 ? 0 : t - 1
  (local.set $taken
    (select (i64.const 0) (i64.sub (i64.load (local.get $h)) (i64.const 1)) (i64.eqz (i64.load (local.get $h)))))
  (local.set $cb (call $d1_blk (i32.load offset=0x38 (local.get $h))))
  (i32.store offset=0x68 (local.get $h) (i32.const 0))
  (i32.store offset=0x6C (local.get $h) (i32.const 0))
  ;; 5.1, 5.2
  (call $d1_ease_cloud (local.get $s))
  (call $d1_ease_shell (local.get $s))
  ;; 5.3: r = f32(f64(taken) + f64(s)) c, width = 0.14 c (0.14 f32 = 0x3E0F5C29)
  (call $d1_edges
    (f32.mul
      (f32.demote_f64 (f64.add (f64.convert_i64_u (local.get $taken)) (f64.promote_f32 (local.get $s))))
      (local.get $c))
    (f32.mul (f32.reinterpret_i32 (i32.const 0x3E0F5C29)) (local.get $c)))
  ;; 5.4 (i): the 216 rods, copied
  (local.set $j (i32.const 0))
  (loop $rl
    (call $d1_copy52 (call $d1_ps)
      (i32.add (local.get $cb) (i32.mul (i32.add (i32.const 1410) (local.get $j)) (i32.const 52))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $rl (i32.lt_u (local.get $j) (i32.const 216))))
  ;; 5.4 (ii): the five beads: active = min(usize(s 5.0), 4)
  (local.set $active (i32.trunc_f32_u (f32.mul (local.get $s) (f32.const 5.0))))
  (if (i32.gt_u (local.get $active) (i32.const 4)) (then (local.set $active (i32.const 4))))
  (local.set $j (i32.const 0))
  (loop $bl
    (local.set $o (call $d1_ps))
    (call $d1_copy52 (local.get $o)
      (i32.add (local.get $cb) (i32.mul (i32.add (i32.const 1626) (local.get $j)) (i32.const 52))))
    (i32.store8 offset=43 (local.get $o)
      (select (i32.const 235)
        (select (i32.const 255) (i32.const 120) (i32.eq (local.get $j) (local.get $active)))
        (i32.lt_u (local.get $j) (local.get $active))))
    (if (i32.eq (local.get $j) (local.get $active))
      (then
        ;; size[0] *= 1.3 (f32 0x3FA66666)
        (f32.store offset=12 (local.get $o)
          (f32.mul (f32.load offset=12 (local.get $o)) (f32.reinterpret_i32 (i32.const 0x3FA66666))))))
    (local.set $j (i32.add (local.get $j) (i32.const 1)))
    (br_if $bl (i32.lt_u (local.get $j) (i32.const 5))))
  ;; 5.4 (iii): the holon
  (call $d1_copy52 (call $d1_ps) (i32.add (local.get $cb) (i32.const 84812)))
  ;; 5.4 (iv): the vacuum
  (call $d1_vacuum (local.get $c))
  ;; 5.4 (v): the clock ring (sy, cy from the header: sincos(0.72) of the last read)
  (local.set $sy (f64.load offset=0x58 (local.get $h)))
  (local.set $cy (f64.load offset=0x60 (local.get $h)))
  (call $d1_ring (local.get $c) (local.get $s) (local.get $taken) (local.get $sy) (local.get $cy))
  ;; 5.5: the tile settings; centre_shift's sincos(0.72) once per draw
  (call $l1_sincos (f64.const 0.72))
  (local.set $cy)
  (local.set $sy)
  ;; p[3] = f32(clamp(weight, 0, 1)) * f32(weight)   (faded, then the ladder's `*= weight as f32`)
  (local.set $p3
    (f32.mul
      (f32.demote_f64 (f64.min (f64.max (local.get $weight) (f64.const 0.0)) (f64.const 1.0)))
      (f32.demote_f64 (local.get $weight))))
  (call $d1_settings (i32.const 0) (i64.const 0x52000100) (i32.const 10) (local.get $p3) (local.get $sy) (local.get $cy))
  (call $d1_settings (i32.const 1) (i64.const 0x52000101) (i32.const 11) (local.get $p3) (local.get $sy) (local.get $cy))
  ;; 5.6: the draw buffer
  (local.set $ns (i32.load offset=0x68 (local.get $h)))
  (local.set $nh (i32.load offset=0x6C (local.get $h)))
  (call $draw_begin
    (i32.add (call $draw_tagged (global.get $D1SOLID) (local.get $ns))
             (call $draw_tagged (global.get $D1SHELL) (local.get $nh))))
  (call $draw_tile (global.get $D1SOLID) (local.get $ns) (i64.const 0x52000100) (i32.const 0))
  (call $draw_tile (global.get $D1SHELL) (local.get $nh) (i64.const 0x52000101) (i32.const 0))
  (call $draw_end)
  (global.get $DRAW_COUNT))


;; ---------------------------------------------------------------------------------------------
;; SPEC_D1 section 8: the read-out exports

(func (export "d1_t") (result i64) (i64.load (global.get $D1HEAD)))
(func (export "d1_run") (result i64) (i64.load offset=0x30 (global.get $D1HEAD)))
(func (export "d1_owed") (result f64) (f64.load offset=0x18 (global.get $D1HEAD)))
(func (export "d1_idle") (result f64) (f64.load offset=0x28 (global.get $D1HEAD)))
(func (export "d1_rate") (result f64) (f64.load offset=0x20 (global.get $D1HEAD)))
(func (export "d1_started") (result i32) (i32.load offset=0x14 (global.get $D1HEAD)))
(func (export "d1_cull") (result f64) (f64.load offset=0x50 (global.get $D1HEAD)))
(func (export "d1_nsites") (result i32) (i32.load offset=0x44 (global.get $D1HEAD)))
(func (export "d1_peak") (result f64) (f64.load offset=0x48 (global.get $D1HEAD)))
(func (export "d1_ncloud") (result i32) (i32.load offset=0x3C (global.get $D1HEAD)))
(func (export "d1_head_ptr") (result i32) (global.get $D1HEAD))
;; FAST_NOTES: handing out the pointer to the live buffer is where a host may write to it, so the box and class invariants
;; (see $d1_sub) are dropped here: the next read measures both buffers again (validW = 0). Nothing else changes.
(func (export "d1_cells_ptr") (result i32)
  (i32.store offset=0x700 (global.get $D1HEAD) (i32.const 0))
  (call $d1_live))
(func (export "d1_solid_ptr") (result i32) (global.get $D1SOLID))
(func (export "d1_shell_ptr") (result i32) (global.get $D1SHELL))

;; which 0 = the prev block, 1 = the cur block; any other value returns 0 (no refusal counted: a getter)
(func (export "d1_sect_ptr") (param $which i32) (result i32)
  (if (i32.eqz (local.get $which))
    (then (return (call $d1_blk (i32.sub (i32.const 1) (i32.load offset=0x38 (global.get $D1HEAD)))))))
  (if (i32.eq (local.get $which) (i32.const 1))
    (then (return (call $d1_blk (i32.load offset=0x38 (global.get $D1HEAD))))))
  (i32.const 0))

;; FNV-1a 64 per byte over the live 8388608 bytes (as $w3_cells_digest, 60_walk3.wat:353)
(func (export "d1_cells_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (call $d1_live))
  (local.set $end (i32.add (local.get $p) (i32.const 8388608)))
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

;; SPEC_D1 section 8: braid_pt(dir, q, u) -> three f64 at out. A call is refused (refusals += 1, nothing written)
;; unless dir <= 2, q <= 2, u finite in [0, 1], out 8-aligned and [out, out + 24) lies outside the ABI region
;; [0x1F10000, 0x2260000) and the D1 region [0x25B0000, 0x3840000) and inside memory.
(func (export "d1_braid_pt") (param $dir i32) (param $q i32) (param $u f64) (param $out i32)
  (local $o i64) (local $e i64) (local $sy f64) (local $cy f64) (local $x f64) (local $y f64) (local $z f64)
  (local.set $o (i64.extend_i32_u (local.get $out)))
  (local.set $e (i64.add (local.get $o) (i64.const 24)))
  (if (i32.eqz
        (i32.and
          (i32.and
            (i32.and (i32.le_u (local.get $dir) (i32.const 2)) (i32.le_u (local.get $q) (i32.const 2)))
            (i32.and (f64.ge (local.get $u) (f64.const 0.0)) (f64.le (local.get $u) (f64.const 1.0))))
          (i32.and
            (i32.eqz (i32.and (local.get $out) (i32.const 7)))
            (i32.or
              (i64.le_u (local.get $e) (i64.const 0x1F10000))
              (i32.and (i64.ge_u (local.get $o) (i64.const 0x2260000))
                       (i64.le_u (local.get $e) (i64.const 0x25B0000)))))))
    (then
      (i32.store offset=0x70 (global.get $D1HEAD)
        (i32.add (i32.load offset=0x70 (global.get $D1HEAD)) (i32.const 1)))
      (return)))
  (call $l1_sincos (f64.const 0.72))
  (local.set $cy)
  (local.set $sy)
  (call $d1_bp (local.get $dir) (local.get $q) (local.get $u) (local.get $sy) (local.get $cy))
  (local.set $z) (local.set $y) (local.set $x)
  (f64.store (local.get $out) (local.get $x))
  (f64.store offset=8 (local.get $out) (local.get $y))
  (f64.store offset=16 (local.get $out) (local.get $z)))
