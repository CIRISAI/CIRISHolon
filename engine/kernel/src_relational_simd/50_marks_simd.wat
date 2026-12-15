;; =====================================================================
;; 50_marks_simd.wat
;; Aligned four-record staging.
;;
;; STAGE has 208 usable bytes at 0x15000.
;; STYLE begins at 0x15100.
;; =====================================================================

;; Convert four f64 inputs to the ordered four f32 fields.

(func $pack4
      (param $a f64)
      (param $b f64)
      (param $c f64)
      (param $d f64)
      (result v128)

  (local $ab v128)
  (local $cd v128)

  (local.set $ab
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $a))
        (local.get $b))))

  (local.set $cd
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $c))
        (local.get $d))))

  (i8x16.shuffle
    0 1 2 3 4 5 6 7
    16 17 18 19 20 21 22 23
    (local.get $ab)
    (local.get $cd)))

;; The record staging address may be 0,4,8,12 modulo 16.
;; Store extracted words without misdeclaring vector alignment.

(func $stage4
      (param $p i32)
      (param $v v128)

  (i32.store
    (local.get $p)
    (i32x4.extract_lane 0 (local.get $v)))

  (i32.store offset=4
    (local.get $p)
    (i32x4.extract_lane 1 (local.get $v)))

  (i32.store offset=8
    (local.get $p)
    (i32x4.extract_lane 2 (local.get $v)))

  (i32.store offset=12
    (local.get $p)
    (i32x4.extract_lane 3 (local.get $v))))

;; Flush one complete batch or a final partial batch.
;;
;; first must be a multiple of four.
;; count must be in 1..4.

(func $flush
      (param $first i32)
      (param $count i32)

  (local $dst i32)
  (local $bytes i32)
  (local $full i32)
  (local $k i32)

  (local.set $dst
    (i32.add
      (global.get $MARKS)
      (i32.mul (local.get $first) (i32.const 52))))

  (local.set $bytes
    (i32.mul (local.get $count) (i32.const 52)))

  (local.set $full
    (i32.and (local.get $bytes) (i32.const -16)))

  (block $vd
    (loop $va
      (br_if $vd
        (i32.ge_u (local.get $k) (local.get $full)))

      (v128.store align=16
        (i32.add (local.get $dst) (local.get $k))
        (v128.load align=16
          (i32.add (global.get $STAGE) (local.get $k))))

      (local.set $k
        (i32.add (local.get $k) (i32.const 16)))

      (br $va)))

  ;; Copy remaining words only; never touch the next output record.

  (block $sd
    (loop $sa
      (br_if $sd
        (i32.ge_u (local.get $k) (local.get $bytes)))

      (i32.store
        (i32.add (local.get $dst) (local.get $k))
        (i32.load
          (i32.add (global.get $STAGE) (local.get $k))))

      (local.set $k
        (i32.add (local.get $k) (i32.const 4)))

      (br $sa))))

(func $marks_begin (export "rs_marks_begin")
      (param $cap i32)

  (local.set $cap
    (select
      (local.get $cap)
      (global.get $MAXM)
      (i32.le_u (local.get $cap) (global.get $MAXM))))

  (i32.store (i32.const 16) (i32.const 0))
  (i32.store (i32.const 20) (local.get $cap)))

(func $marks_end (export "rs_marks_end")
      (result i32)

  (local $n i32)
  (local $tail i32)

  (local.set $n (i32.load (i32.const 16)))

  (local.set $tail
    (i32.and (local.get $n) (i32.const 3)))

  (if (local.get $tail)
    (then
      (call $flush
        (i32.sub (local.get $n) (local.get $tail))
        (local.get $tail))))

  (local.get $n))

;; Exact 52-byte Instance admission primitive.
;; Returns 1 when admitted, 0 on budget exhaustion.

(func $put52 (export "rs_put52")
      (param $kind i32)

      (param $px f64)
      (param $py f64)
      (param $pz f64)

      (param $sx f64)
      (param $sy f64)
      (param $sz f64)

      (param $ax f64)
      (param $ay f64)
      (param $az f64)

      (param $angle f64)
      (param $rgba i32)
      (param $tag i32)
      (param $detail i32)
      (param $flags i32)
      (param $variant i32)
      (result i32)

  (local $n i32)
  (local $lane i32)
  (local $p i32)
  (local $meta i32)
  (local $v v128)

  (local.set $n (i32.load (i32.const 16)))

  (if (i32.ge_u
        (local.get $n)
        (i32.load (i32.const 20)))
    (then (return (i32.const 0))))

  (local.set $lane
    (i32.and (local.get $n) (i32.const 3)))

  (local.set $p
    (i32.add
      (global.get $STAGE)
      (i32.mul (local.get $lane) (i32.const 52))))

  ;; Words 0..3: pos.xyz, size.x.

  (call $stage4
    (local.get $p)
    (call $pack4
      (local.get $px)
      (local.get $py)
      (local.get $pz)
      (local.get $sx)))

  ;; Words 4..7: size.yz, aux.xy.

  (call $stage4
    (i32.add (local.get $p) (i32.const 16))
    (call $pack4
      (local.get $sy)
      (local.get $sz)
      (local.get $ax)
      (local.get $ay)))

  ;; Words 8..11: aux.z, angle, packed RGBA, tag.

  (local.set $v
    (f32x4.demote_f64x2_zero
      (f64x2.replace_lane 1
        (f64x2.splat (local.get $az))
        (local.get $angle))))

  (local.set $v
    (i32x4.replace_lane 2
      (local.get $v)
      (local.get $rgba)))

  (local.set $v
    (i32x4.replace_lane 3
      (local.get $v)
      (local.get $tag)))

  (call $stage4
    (i32.add (local.get $p) (i32.const 32))
    (local.get $v))

  ;; Word 12: kind, detail, flags, variant.

  (local.set $meta
    (i32.or
      (i32.or
        (i32.and (local.get $kind) (i32.const 255))
        (i32.shl
          (i32.and (local.get $detail) (i32.const 255))
          (i32.const 8)))
      (i32.or
        (i32.shl
          (i32.and (local.get $flags) (i32.const 255))
          (i32.const 16))
        (i32.shl (local.get $variant) (i32.const 24)))))

  (i32.store offset=48
    (local.get $p)
    (local.get $meta))

  (if (i32.eq (local.get $lane) (i32.const 3))
    (then
      (call $flush
        (i32.sub (local.get $n) (i32.const 3))
        (i32.const 4))))

  (i32.store (i32.const 16)
    (i32.add (local.get $n) (i32.const 1)))

  (i32.const 1))

(func $sphere
      (param $x f64)
      (param $y f64)
      (param $z f64)
      (param $radius f64)
      (param $rgba i32)
      (result i32)

  (call $put52
    (i32.load offset=12 (global.get $STYLE))

    (local.get $x)
    (local.get $y)
    (local.get $z)

    (local.get $radius)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))

(func $box
      (param $x f64)
      (param $y f64)
      (param $z f64)
      (param $side f64)
      (param $rgba i32)
      (result i32)

  (call $put52
    (i32.load offset=16 (global.get $STYLE))

    (local.get $x)
    (local.get $y)
    (local.get $z)

    (local.get $side)
    (local.get $side)
    (local.get $side)

    (f64.const 0)
    (f64.const 0)
    (f64.const 0)

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))

(func $same_point32
      (param $a i32)
      (param $b i32)
      (result i32)

  (local $va v128)
  (local $vb v128)

  (local.set $va
    (call $pack4
      (f64.load (local.get $a))
      (f64.load offset=8 (local.get $a))
      (f64.load offset=16 (local.get $a))
      (f64.const 0)))

  (local.set $vb
    (call $pack4
      (f64.load (local.get $b))
      (f64.load offset=8 (local.get $b))
      (f64.load offset=16 (local.get $b))
      (f64.const 0)))

  (i32x4.all_true
    (f32x4.eq (local.get $va) (local.get $vb))))

(func $rod
      (param $a i32)
      (param $b i32)
      (param $width f64)
      (param $rgba i32)
      (result i32)

  (if (call $same_point32 (local.get $a) (local.get $b))
    (then (return (i32.const 0))))

  (call $put52
    (i32.load (global.get $STYLE))

    (f64.load (local.get $a))
    (f64.load offset=8 (local.get $a))
    (f64.load offset=16 (local.get $a))

    (local.get $width)
    (f64.const 0)
    (f64.const 0)

    (f64.load (local.get $b))
    (f64.load offset=8 (local.get $b))
    (f64.load offset=16 (local.get $b))

    (f64.const 0)
    (local.get $rgba)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)
    (i32.const 0)))

(func $point
      (param $side i32)
      (param $h i32)
      (result i32)

  (i32.add
    (global.get $POINTS)
    (i32.add
      (i32.mul (local.get $side) (i32.const 384))
      (i32.mul (local.get $h) (i32.const 24)))))

(func $loop_marks
      (param $side i32)

  (local $h i32)
  (local $a i32)
  (local $b i32)
  (local $colour i32)

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $h) (i32.const 15)))

      (br_if $done
        (i32.ge_u
          (i32.load (i32.const 16))
          (i32.load (i32.const 20))))

      (local.set $a
        (call $point (local.get $side) (local.get $h)))

      (local.set $b
        (call $point
          (local.get $side)
          (i32.add (local.get $h) (i32.const 1))))

      (local.set $colour
        (i32.load offset=20
          (i32.add
            (global.get $STYLE)
            (i32.shl
              (i32.div_u (local.get $h) (i32.const 5))
              (i32.const 2)))))

      (drop
        (call $rod
          (local.get $a)
          (local.get $b)
          (f64.const 0.012)
          (local.get $colour)))

      (local.set $h
        (i32.add (local.get $h) (i32.const 1)))

      (br $again))))

;; Emit the 27 equal children plus parent and preview.
;; This is the diagram, not physical walker coordinates.

(func $tier_marks
  (local $i i32)
  (local $x f64)
  (local $y f64)
  (local $z f64)
  (local $colour i32)

  (block $done
    (loop $again
      (br_if $done
        (i32.ge_u (local.get $i) (i32.const 27)))

      (br_if $done
        (i32.ge_u
          (i32.load (i32.const 16))
          (i32.load (i32.const 20))))

      (local.set $x
        (f64.convert_i32_s
          (i32.sub
            (i32.rem_u (local.get $i) (i32.const 3))
            (i32.const 1))))

      (local.set $y
        (f64.convert_i32_s
          (i32.sub
            (i32.rem_u
              (i32.div_u (local.get $i) (i32.const 3))
              (i32.const 3))
            (i32.const 1))))

      (local.set $z
        (f64.convert_i32_s
          (i32.sub
            (i32.div_u (local.get $i) (i32.const 9))
            (i32.const 1))))

      (local.set $colour
        (select
          (i32.load offset=40 (global.get $STYLE))
          (i32.or
            (i32.and
              (i32.load offset=32 (global.get $STYLE))
              (i32.const 0x00FFFFFF))
            (i32.const 0x30000000))
          (i32.eq (local.get $i) (i32.const 13))))

      (drop
        (call $box
          (local.get $x)
          (local.get $y)
          (local.get $z)
          (f64.const 1)
          (local.get $colour)))

      (local.set $i
        (i32.add (local.get $i) (i32.const 1)))

      (br $again)))

  (drop
    (call $box
      (f64.const 0)
      (f64.const 0)
      (f64.const 0)
      (f64.const 3)
      (i32.load offset=32 (global.get $STYLE))))

  (drop
    (call $box
      (f64.const 0)
      (f64.const 0)
      (f64.const 0)
      (f64.const 9)
      (i32.or
        (i32.and
          (i32.load offset=32 (global.get $STYLE))
          (i32.const 0x00FFFFFF))
        (i32.const 0x18000000)))))

;; mode bit 0: two backbone loops
;; mode bit 1: scheduled contact spheres
;; mode bit 2: nested child boxes
;;
;; Caller must supply canonical backbone points if modes 1 or 2 are used.
;; Each contact is emitted only when the actual demoted backbone points
;; coincide. This is a rendering predicate, not a physics predicate.

(func (export "rs_scene_marks")
      (param $cap i32)
      (param $mode i32)
      (result i32)

  (local $i i32)
  (local $h i32)
  (local $a i32)
  (local $b i32)

  (call $marks_begin (local.get $cap))

  (if (i32.ne
        (i32.load offset=44 (global.get $STYLE))
        (i32.const 1))
    (then (return (i32.const -1))))

  (if (i32.and (local.get $mode) (i32.const 1))
    (then
      (call $loop_marks (i32.const 0))
      (call $loop_marks (i32.const 1))))

  (if (i32.and (local.get $mode) (i32.const 2))
    (then
      (block $done
        (loop $again
          (br_if $done
            (i32.ge_u (local.get $i) (i32.const 6)))

          (local.set $h
            (i32.load
              (i32.add
                (global.get $HITS)
                (i32.shl (local.get $i) (i32.const 4)))))

          (local.set $a
            (call $point (i32.const 0) (local.get $h)))

          (local.set $b
            (call $point (i32.const 1) (local.get $h)))

          (if (call $same_point32 (local.get $a) (local.get $b))
            (then
              (drop
                (call $sphere
                  (f64.load (local.get $a))
                  (f64.load offset=8 (local.get $a))
                  (f64.load offset=16 (local.get $a))
                  (f64.const 0.026)
                  (i32.load offset=36 (global.get $STYLE))))))

          (local.set $i
            (i32.add (local.get $i) (i32.const 1)))

          (br $again)))))

  (if (i32.and (local.get $mode) (i32.const 4))
    (then (call $tier_marks)))

  (call $marks_end))

;; Emit 52-byte holon-draw 3D marks directly from the live periodic L^3 field.
;; Maps each active cell (x,y,z) into centered cube coordinates [-0.5, 0.5]^3,
;; radius from local amplitude * scale, and color from dominant copy channel.

(func (export "fd_scene_marks")
      (param $cap i32)
      (param $scale f64)
      (result i32)

  (local $L i32)
  (local $L2 i32)
  (local $V i32)
  (local $i i32)
  (local $p i32)
  (local $c0 f64)
  (local $c1 f64)
  (local $c2 f64)
  (local $rho f64)
  (local $invL f64)
  (local $x i32)
  (local $y i32)
  (local $z i32)
  (local $rem i32)
  (local $rgba i32)
  (local $r f64)

  (call $marks_begin (local.get $cap))

  (local.set $L (global.get $L))
  (local.set $L2 (global.get $L2))
  (local.set $V (global.get $V))
  (if (i32.eqz (local.get $V))
    (then (return (call $marks_end))))

  (local.set $invL (f64.div (f64.const 1) (f64.convert_i32_u (local.get $L))))
  (local.set $p (global.get $SRC))
  (local.set $i (i32.const 0))

  (block $done
    (loop $cells
      (br_if $done (i32.ge_u (local.get $i) (local.get $V)))

      (local.set $c0
        (f64.add
          (call $sqnorm (v128.load align=16 (local.get $p)))
          (call $sqnorm (v128.load offset=48 align=16 (local.get $p)))))
      (local.set $c1
        (f64.add
          (call $sqnorm (v128.load offset=16 align=16 (local.get $p)))
          (call $sqnorm (v128.load offset=64 align=16 (local.get $p)))))
      (local.set $c2
        (f64.add
          (call $sqnorm (v128.load offset=32 align=16 (local.get $p)))
          (call $sqnorm (v128.load offset=80 align=16 (local.get $p)))))

      (local.set $rho (f64.add (local.get $c0) (f64.add (local.get $c1) (local.get $c2))))

      (if (f64.gt (local.get $rho) (f64.const 1e-8))
        (then
          (local.set $z (i32.div_u (local.get $i) (local.get $L2)))
          (local.set $rem (i32.rem_u (local.get $i) (local.get $L2)))
          (local.set $y (i32.div_u (local.get $rem) (local.get $L)))
          (local.set $x (i32.rem_u (local.get $rem) (local.get $L)))

          (local.set $rgba
            (if (result i32)
              (i32.and
                (f64.ge (local.get $c0) (local.get $c1))
                (f64.ge (local.get $c0) (local.get $c2)))
              (then (i32.const 0xFF38BDF8))
              (else
                (select (i32.const 0xFFF59E0B) (i32.const 0xFF34D399)
                  (f64.ge (local.get $c1) (local.get $c2))))))

          (local.set $r (f64.mul (f64.sqrt (local.get $rho)) (local.get $scale)))

          (drop
            (call $sphere
              (f64.sub (f64.mul (f64.add (f64.convert_i32_u (local.get $x)) (f64.const 0.5)) (local.get $invL)) (f64.const 0.5))
              (f64.sub (f64.mul (f64.add (f64.convert_i32_u (local.get $y)) (f64.const 0.5)) (local.get $invL)) (f64.const 0.5))
              (f64.sub (f64.mul (f64.add (f64.convert_i32_u (local.get $z)) (f64.const 0.5)) (local.get $invL)) (f64.const 0.5))
              (local.get $r)
              (local.get $rgba)))))

      (local.set $p (i32.add (local.get $p) (i32.const 96)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $cells)))

  (call $marks_end))
