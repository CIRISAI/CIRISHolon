;; =====================================================================================================
;; 30_marks.wat -- tier LANDSCAPE, the land, the flashes, the cone.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Each cell of the face becomes a block whose height and colour say how slow the slowest way behind it
;;   is: dark and flat where the gap is near zero, tall and lit where it is wide. A node whose gap has
;;   closed at the strength set flashes white over its cell. Light's own way, at the origin, is a small
;;   cone of light at the centre. This file writes those draw records, and the style and paint they use.
;;
;; WHY IT EXISTS.
;;   SPEC_LANDSCAPE section 8. The ladder's scene 17 draws these records as they are, when the kernel's
;;   digest and bytes equal the referee's. G-LS1 compares them; G-LS3 reads the flashes.
;;
;; LADDER AND STRAIGHT LINE.
;;   Scene 17, why light keeps one speed. Straight line steps 1 and 8.
;;
;; LEAN.    NoLogAtOne.lean, `closings`: the flashes are drawn where and when it puts the closings.
;;
;; SPEC.    engine/kernel/SPEC_LANDSCAPE.md sections 5, 8 and 9.
;; REFEREE. engine/crates/holon-kernel-ref/src/landscape.rs: `Landscape::ls_marks`, `ls_digest`,
;;          `ls_style`, `ls_paint`, `ls_style_reset`, `ls_h`, `ls_nodeg`, `ls_hmin`, `ls_h0`, `ls_nclose`,
;;          `ls_marks_ptr`, `ls_mark_count`. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $MARKS: records of 52 bytes, holon_draw's Instance::pack_as: pos @0, size @12, aux @24 (3 x f32),
;;   angle @36 (f32), rgba @40 (4 bytes), tag @44 (u32), kind @48, detail @49, flags @50, variant @51.
;;   $STYLE (16 f64), $PAINT (8 x 4 bytes). Header: mark_count @4.
;;   Reads $HFACE, $DEPTH, $NODEG, $NODES (owned by 20_walk and the data segment).
;;
;; CALLS.     20_walk: $ls_coord.
;; CALLED BY. 20_walk: $ls_style_reset from ls_table.
;; EXPORTS.   ls_marks, ls_marks_ptr, ls_mark_count, ls_digest, ls_hmin, ls_h0, ls_nclose, ls_h,
;;            ls_nodeg, ls_style, ls_paint, ls_style_reset.
;; CERTIFIED. engine/kernel/LANDSCAPE_RESULTS.md (G-LS1, G-LS3).
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Records in order: the 3,600 cells in (i, j) order, then a flash for each closed row of rows 1 to 35 in
;;   row order, then the cone. The ramp t = sqrt(clamp01(H / (PI / 2))). The digest is FNV-1a 64 over the
;;   records, then the header's first 48 bytes.
;;
;; CONSTANTS.
;;   0x00FFFFFF and 0xFF000000: a paint's red, green and blue, and an alpha of 255. 0x30: the flash's
;;   variant. The defaults of SPEC section 8: STYLE 1.0, 2.0, 2 PI / 60, 0.35, 0.25; PAINT 0xFF1E1612
;;   (18, 22, 30), 0xFF369AD4 (212, 154, 54), 0xFFFFFFFF, 0xFFDFE9ED (237, 233, 223). FNV-1a 64: offset
;;   basis 0xcbf29ce484222325, prime 0x100000001b3.
;; =====================================================================================================

;; $ls_clamp01(x) -> f64: 1 above 1, x above 0, else 0, as two comparisons (SPEC section 2).
(func $ls_clamp01 (param $x f64) (result f64)
  (if (f64.gt (local.get $x) (f64.const 1.0)) (then (return (f64.const 1.0))))
  (if (f64.gt (local.get $x) (f64.const 0.0)) (then (return (local.get $x))))
  (f64.const 0.0))

;; $ls_rec(n, kind, px, py, pz, sx, sy, sz, a0, a1, rgba, tag, flags, variant): writes record n whole
;; (holon_draw Instance::pack_as, not coarse); every f64 rounded to f32; aux 2, angle and detail zero.
;; Writes: $MARKS record n. Must not break: every byte of the record is written.
(func $ls_rec (param $n i32) (param $kind i32)
  (param $px f64) (param $py f64) (param $pz f64) (param $sx f64) (param $sy f64) (param $sz f64)
  (param $a0 f64) (param $a1 f64) (param $rgba i32) (param $tag i32) (param $flags i32) (param $variant i32)
  (local $o i32)
  (local.set $o (i32.add (global.get $MARKS) (i32.mul (local.get $n) (i32.const 52))))
  (f32.store offset=0 (local.get $o) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4 (local.get $o) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8 (local.get $o) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $o) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $o) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $o) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $o) (f32.demote_f64 (local.get $a0)))
  (f32.store offset=28 (local.get $o) (f32.demote_f64 (local.get $a1)))
  (f32.store offset=32 (local.get $o) (f32.const 0.0))
  (f32.store offset=36 (local.get $o) (f32.const 0.0))
  (i32.store offset=40 (local.get $o) (local.get $rgba))
  (i32.store offset=44 (local.get $o) (local.get $tag))
  (i32.store8 offset=48 (local.get $o) (local.get $kind))
  (i32.store8 offset=49 (local.get $o) (i32.const 0))
  (i32.store8 offset=50 (local.get $o) (local.get $flags))
  (i32.store8 offset=51 (local.get $o) (local.get $variant)))

;; $ls_ramp(c, t) -> i32: one colour byte of the land, PAINT 0's byte c to PAINT 1's by the ramp t,
;; trunc(b0 + (t (b1 - b0))) (SPEC section 8, item 1).
(func $ls_ramp (param $c i32) (param $t f64) (result i32)
  (local $b0 f64) (local $b1 f64)
  (local.set $b0 (f64.convert_i32_u (i32.load8_u (i32.add (global.get $PAINT) (local.get $c)))))
  (local.set $b1 (f64.convert_i32_u (i32.load8_u offset=4 (i32.add (global.get $PAINT) (local.get $c)))))
  (i32.trunc_f64_u (f64.add (local.get $b0) (f64.mul (local.get $t) (f64.sub (local.get $b1) (local.get $b0))))))

;; ls_marks() (export) -> i32: the records of SPEC section 8, and their count (referee
;; `Landscape::ls_marks`).
;; Reads: $STYLE, $PAINT, $HFACE, $DEPTH, $NODEG, $NODES. Writes: $MARKS, mark_count @4.
;; Must not break: the land in (i, j) order, then the flashes in row order, then the cone.
(func $ls_marks (export "ls_marks") (result i32)
  (local $scale f64) (local $hmax f64) (local $cell f64) (local $flash f64) (local $cone f64)
  (local $i i32) (local $j i32) (local $c i32) (local $n i32) (local $r i32) (local $o i32)
  (local $hh f64) (local $t f64) (local $h f64)
  (local.set $scale (f64.load offset=0 (global.get $STYLE)))
  (local.set $hmax (f64.load offset=8 (global.get $STYLE)))
  (local.set $cell (f64.load offset=16 (global.get $STYLE)))
  (local.set $flash (f64.load offset=24 (global.get $STYLE)))
  (local.set $cone (f64.load offset=32 (global.get $STYLE)))
  ;; 1. the land: one box a cell
  (local.set $i (i32.const 0))
  (block $di (loop $li (br_if $di (i32.ge_s (local.get $i) (global.get $N)))
    (local.set $j (i32.const 0))
    (block $dj (loop $lj (br_if $dj (i32.ge_s (local.get $j) (global.get $N)))
      (local.set $c (i32.add (i32.mul (local.get $i) (global.get $N)) (local.get $j)))
      (local.set $hh (f64.load (i32.add (global.get $HFACE) (i32.shl (local.get $c) (i32.const 3)))))
      (local.set $t (f64.sqrt (call $ls_clamp01 (f64.div (local.get $hh) (f64.div (global.get $LS_PI) (f64.const 2.0))))))
      (local.set $h (f64.mul (local.get $hmax) (local.get $t)))
      (call $ls_rec (local.get $n) (i32.const 5)
        (f64.mul (call $ls_coord (local.get $i)) (local.get $scale))
        (f64.mul (call $ls_coord (local.get $j)) (local.get $scale))
        (f64.div (local.get $h) (f64.const 2.0))
        (local.get $cell) (local.get $cell) (local.get $h)
        (local.get $hh)
        (f64.convert_i32_s (i32.load (i32.add (global.get $DEPTH) (i32.shl (local.get $c) (i32.const 2)))))
        (i32.or (i32.or (i32.or
          (call $ls_ramp (i32.const 0) (local.get $t))
          (i32.shl (call $ls_ramp (i32.const 1) (local.get $t)) (i32.const 8)))
          (i32.shl (call $ls_ramp (i32.const 2) (local.get $t)) (i32.const 16)))
          (i32.const 0xFF000000))
        (i32.const 0) (i32.const 0) (i32.const 0))
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $lj)))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (br $li)))
  ;; 2. the closings: a flash over each closed row of rows 1 to 35, at its face cell
  (local.set $r (i32.const 1))
  (block $dr (loop $lr (br_if $dr (i32.ge_s (local.get $r) (global.get $NROWS)))
    (if (f64.le (f64.load (i32.add (global.get $NODEG) (i32.shl (local.get $r) (i32.const 3)))) (global.get $CLOSE_EPS))
      (then
        (local.set $o (i32.add (global.get $NODES) (i32.mul (local.get $r) (i32.const 64))))
        (call $ls_rec (local.get $n) (i32.const 7)
          (f64.mul (call $ls_coord (i32.load offset=0 (local.get $o))) (local.get $scale))
          (f64.mul (call $ls_coord (i32.load offset=4 (local.get $o))) (local.get $scale))
          (f64.add (local.get $hmax) (f64.const 0.5))
          (local.get $flash) (f64.const 0.0) (f64.const 0.0)
          (f64.const 0.0) (f64.const 0.0)
          (i32.or (i32.and (i32.load offset=8 (global.get $PAINT)) (i32.const 0x00FFFFFF)) (i32.const 0xFF000000))
          (i32.const 2) (i32.const 0) (i32.const 0x30))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $lr)))
  ;; 3. light's own cone, pinned
  (call $ls_rec (local.get $n) (i32.const 7)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.5)
    (local.get $cone) (f64.const 0.0) (f64.const 0.0)
    (f64.const 0.0) (f64.const 0.0)
    (i32.or (i32.and (i32.load offset=12 (global.get $PAINT)) (i32.const 0x00FFFFFF)) (i32.const 0xFF000000))
    (i32.const 1) (i32.const 1) (i32.const 0))
  (local.set $n (i32.add (local.get $n) (i32.const 1)))
  (i32.store offset=4 (global.get $HEADL) (local.get $n)) ;; mark_count
  (local.get $n))

;; ls_marks_ptr() (export) -> i32: where the records start.
(func $ls_marks_ptr (export "ls_marks_ptr") (result i32) (global.get $MARKS))

;; ls_mark_count() (export) -> i32: how many records the last ls_marks wrote.
(func $ls_mark_count (export "ls_mark_count") (result i32) (i32.load offset=4 (global.get $HEADL))) ;; mark_count

;; $ls_fnv(h, p, len) -> i64: FNV-1a 64 over len bytes from p, from the running hash h.
(func $ls_fnv (param $h i64) (param $p i32) (param $len i32) (result i64)
  (local $e i32)
  (local.set $e (i32.add (local.get $p) (local.get $len)))
  (block $done (loop $again (br_if $done (i32.ge_u (local.get $p) (local.get $e)))
    (local.set $h (i64.mul (i64.xor (local.get $h) (i64.extend_i32_u (i32.load8_u (local.get $p))))
                           (i64.const 0x100000001b3)))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $again)))
  (local.get $h))

;; ls_digest() (export) -> i64: FNV-1a 64 over the records [0, mark_count x 52), then the header's bytes
;; [0, 48) (SPEC section 8; referee `Landscape::ls_digest`).
(func $ls_digest (export "ls_digest") (result i64)
  (call $ls_fnv
    (call $ls_fnv (i64.const 0xcbf29ce484222325) (global.get $MARKS)
      (i32.mul (i32.load offset=4 (global.get $HEADL)) (i32.const 52))) ;; mark_count
    (global.get $HEADL) (i32.const 48)))

;; ls_hmin, ls_h0 (export) -> f64; ls_nclose (export) -> i32: the readouts of SPEC section 5.
(func $ls_hmin (export "ls_hmin") (result f64) (f64.load offset=16 (global.get $HEADL))) ;; hmin
(func $ls_h0 (export "ls_h0") (result f64) (f64.load offset=32 (global.get $HEADL))) ;; h0
(func $ls_nclose (export "ls_nclose") (result i32) (i32.load offset=40 (global.get $HEADL))) ;; nclose

;; ls_h(i, j) (export) -> f64: a face cell's height H; -1.0 outside 0 to 59.
(func $ls_h (export "ls_h") (param $i i32) (param $j i32) (result f64)
  (if (i32.eqz (i32.and (i32.lt_u (local.get $i) (global.get $N)) (i32.lt_u (local.get $j) (global.get $N))))
    (then (return (f64.const -1.0))))
  (f64.load (i32.add (global.get $HFACE)
    (i32.shl (i32.add (i32.mul (local.get $i) (global.get $N)) (local.get $j)) (i32.const 3)))))

;; ls_nodeg(r) (export) -> f64: node row r's own gap; -1.0 outside 0 to 35.
(func $ls_nodeg (export "ls_nodeg") (param $r i32) (result f64)
  (if (i32.eqz (i32.lt_u (local.get $r) (global.get $NROWS))) (then (return (f64.const -1.0))))
  (f64.load (i32.add (global.get $NODEG) (i32.shl (local.get $r) (i32.const 3)))))

;; ls_style(slot, v) (export): one STYLE slot; a slot outside 0 to 15 is ignored.
(func $ls_style (export "ls_style") (param $slot i32) (param $v f64)
  (if (i32.lt_u (local.get $slot) (i32.const 16))
    (then (f64.store (i32.add (global.get $STYLE) (i32.shl (local.get $slot) (i32.const 3))) (local.get $v)))))

;; ls_paint(slot, rgba) (export): one PAINT slot, its four bytes little-endian, red lowest; a slot outside
;; 0 to 7 is ignored.
(func $ls_paint (export "ls_paint") (param $slot i32) (param $rgba i32)
  (if (i32.lt_u (local.get $slot) (i32.const 8))
    (then (i32.store (i32.add (global.get $PAINT) (i32.shl (local.get $slot) (i32.const 2))) (local.get $rgba)))))

;; ls_style_reset() (export): STYLE's defaults and 0.0 in slots 5 to 15, and PAINT's defaults with slots 4
;; to 7 zero (SPEC section 8; amendment 1).
(func $ls_style_reset (export "ls_style_reset")
  (local $s i32)
  (local.set $s (i32.const 5))
  (block $done (loop $again (br_if $done (i32.ge_s (local.get $s) (i32.const 16)))
    (f64.store (i32.add (global.get $STYLE) (i32.shl (local.get $s) (i32.const 3))) (f64.const 0.0))
    (local.set $s (i32.add (local.get $s) (i32.const 1)))
    (br $again)))
  (f64.store offset=0 (global.get $STYLE) (f64.const 1.0))
  (f64.store offset=8 (global.get $STYLE) (f64.const 2.0))
  (f64.store offset=16 (global.get $STYLE) (f64.div (f64.mul (f64.const 2.0) (global.get $LS_PI)) (f64.const 60.0)))
  (f64.store offset=24 (global.get $STYLE) (f64.const 0.35))
  (f64.store offset=32 (global.get $STYLE) (f64.const 0.25))
  (i32.store offset=0 (global.get $PAINT) (i32.const 0xFF1E1612))
  (i32.store offset=4 (global.get $PAINT) (i32.const 0xFF369AD4))
  (i32.store offset=8 (global.get $PAINT) (i32.const 0xFFFFFFFF))
  (i32.store offset=12 (global.get $PAINT) (i32.const 0xFFDFE9ED))
  (i32.store offset=16 (global.get $PAINT) (i32.const 0))
  (i32.store offset=20 (global.get $PAINT) (i32.const 0))
  (i32.store offset=24 (global.get $PAINT) (i32.const 0))
  (i32.store offset=28 (global.get $PAINT) (i32.const 0)))
