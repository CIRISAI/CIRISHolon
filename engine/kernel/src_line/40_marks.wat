;; =====================================================================================================
;; 40_marks.wat -- tier LINE (SPEC_LINE.md), forked from tier COPIES: the frame calls, the readouts and the one mark list of the picture.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   After the frames, the consolidator runs and the tier writes what the page draws: for each copy, a
;;   box over every site where its thing holds something, the layer through the centre first, then the
;;   layers above it, then the layers below; a box over every site where its mirror holds something; and
;;   a sphere at the copy's middle. Each copy is drawn at its third of a cell along the line through the
;;   three directions, in its own colour, and the mirror in the mirror's colour.
;;
;; WHY IT EXISTS.
;;   The page cuts its tiles from these records by the block table, as it now cuts three kernels'
;;   records by layer. G-C1 compares the records with the referee; G-C6 decodes them.
;;
;; LADDER AND STRAIGHT LINE.  The scene of the three copies (copies3.rs). Straight line steps 1 and 6.
;; LEAN.    none (a byte format and a hash).
;; SPEC.    engine/kernel/SPEC_COPIES.md sections 6, 7 and 8.
;; REFEREE. engine/crates/holon-kernel-ref/src/copies.rs, `Copies::put`, `boxes`, `cp_marks`,
;;          `cp_frame`, `cp_back`, `cp_digest`, `cp_cells_digest`, `cp_out`; the record is packed by
;;          holon_draw's `Instance::pack_as`. FNV-1a is Fowler, Noll and Vo's hash.
;;
;; MEMORY IT OWNS.
;;   $MARKS, 41,168 x 52 bytes: pos f32 x 3 @0, size f32 x 3 @12, aux f32 x 3 @24, angle @36, rgba @40,
;;   tag u32 @44, kind @48, detail @49, flags @50, variant @51. $BLOCKS. Header: mark_count @16.
;;   Reads $CELLS, $OUT, $STYLE, $PAINT, budget_marks @20.
;;
;; CALLS.     10_style.wat $cp_alpha; 20_walk.wat $cp_frame_fwd, $cp_frame_back; 30_consolidate.wat
;;            $cp_consolidate, $cp_rho.
;; CALLED BY. 20_walk.wat (cp_init); the host.
;; EXPORTS.   "cp_frame", "cp_back", "cp_marks", "cp_marks_ptr", "cp_mark_count", "cp_digest",
;;            "cp_cells_digest", "cp_out", "cp_t", "cp_alike".
;; CERTIFIED. engine/kernel/COPIES_RESULTS.md; gate_copies.mjs G-C1, G-C6; plants_copies.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The consolidator runs before the list. The list is written copy by copy in the order of SPEC_COPIES
;;   7. Each record is zeroed whole before its fields. f64 to f32 is one demote. An untagged record is
;;   not written once mark_count reaches budget_marks - 8. The digest runs over the records, the block
;;   table, the log and OUT, in that order.
;;
;; CONSTANTS.
;;   52, the bytes of a record. Kinds 5 Box and 7 Sphere. Tags 0 the thing's boxes, 4 the mirror's, 1 to
;;   3 the holons. 2.0 and 3.0 form the copy's offset. 255, the full alpha byte.
;;   0xcbf29ce484222325 and 0x100000001b3, FNV-1a's offset basis and prime.
;; =====================================================================================================

;; $cp_put(kind, px, py, pz, sx, sy, sz, ax, paint, alpha, tag, flags): one record at MARKS + 52
;; mark_count, then mark_count up by one; an untagged record is not written once the budget is reached
;; (SPEC_COPIES 7; referee `Copies::put`). The f64 fields are demoted to f32.
(func $cp_put (param $kind i32) (param $px f64) (param $py f64) (param $pz f64)
              (param $sx f64) (param $sy f64) (param $sz f64) (param $ax f64)
              (param $paint i32) (param $alpha i32) (param $tag i32) (param $flags i32)
  (local $mc i32) (local $r i32) (local $k i32)
  (local.set $mc (i32.load offset=16 (global.get $HEADC)))   ;; mark_count
  (if (i32.and (i32.eqz (local.get $tag))
               (i32.ge_s (local.get $mc) (i32.sub (i32.load offset=20 (global.get $HEADC)) (i32.const 8))))   ;; budget_marks
    (then (return)))
  (local.set $r (i32.add (global.get $MARKS) (i32.mul (local.get $mc) (i32.const 52))))
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $k) (i32.const 52)))
    (i32.store (i32.add (local.get $r) (local.get $k)) (i32.const 0))
    (local.set $k (i32.add (local.get $k) (i32.const 4)))
    (br $again)))
  (f32.store offset=0  (local.get $r) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4  (local.get $r) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8  (local.get $r) (f32.demote_f64 (local.get $pz)))
  (f32.store offset=12 (local.get $r) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $r) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $r) (f32.demote_f64 (local.get $sz)))
  (f32.store offset=24 (local.get $r) (f32.demote_f64 (local.get $ax)))
  ;; red, green, blue from the paint slot, the record's own alpha in the top byte
  (i32.store offset=40 (local.get $r)
    (i32.or
      (i32.and (i32.load (i32.add (global.get $PAINT) (i32.shl (local.get $paint) (i32.const 2)))) (i32.const 0x00FFFFFF))
      (i32.shl (local.get $alpha) (i32.const 24))))
  (i32.store offset=44 (local.get $r) (local.get $tag))
  (i32.store8 offset=48 (local.get $r) (local.get $kind))
  (i32.store8 offset=50 (local.get $r) (local.get $flags))
  (i32.store offset=16 (global.get $HEADC) (i32.add (local.get $mc) (i32.const 1))))   ;; mark_count

;; $cp_boxes(v, l, paint, tag, layer, ext): a box over every site, in index order, where lane l of copy v
;; holds weight, for the sites of one layer: layer 0 the centre layer, 1 above it, 2 below it, 3 every
;; site (SPEC_COPIES 7; referee `Copies::boxes`). Only the sites within ext of the centre are visited:
;; beyond it every real is plus zero, and a site with no bit set in the copy's vector holds no weight.
(func $cp_boxes (param $v i32) (param $l i32) (param $paint i32) (param $tag i32) (param $layer i32) (param $ext i32)
  (local $x i32) (local $y i32) (local $z i32) (local $zlo i32) (local $zhi i32) (local $lo i32) (local $hi i32)
  (local $q i32) (local $o f64) (local $gain f64) (local $bw f64) (local $rho f64)
  (local.set $o (f64.div (f64.mul (f64.const 2.0) (f64.convert_i32_s (local.get $v))) (f64.const 3.0)))
  (local.set $gain (f64.load offset=0 (global.get $STYLE)))   ;; GAIN
  (local.set $bw (f64.load offset=8 (global.get $STYLE)))     ;; BOXW
  (local.set $lo (i32.sub (global.get $C) (local.get $ext)))
  (local.set $hi (i32.add (global.get $C) (local.get $ext)))
  ;; the box's own sites only: a displacement of 19 is the site at -19, coordinate 0
  (if (i32.lt_s (local.get $lo) (i32.const 0)) (then (local.set $lo (i32.const 0))))
  (if (i32.gt_s (local.get $hi) (i32.const 37)) (then (local.set $hi (i32.const 37))))
  (local.set $zlo (local.get $lo))
  (local.set $zhi (local.get $hi))
  (if (i32.eqz (local.get $layer)) (then (local.set $zlo (global.get $C)) (local.set $zhi (global.get $C))))
  (if (i32.eq (local.get $layer) (i32.const 1)) (then (local.set $zlo (i32.add (global.get $C) (i32.const 1)))))
  (if (i32.eq (local.get $layer) (i32.const 2)) (then (local.set $zhi (i32.sub (global.get $C) (i32.const 1)))))
  (local.set $z (local.get $zlo))
  (block $zdone (loop $zagain
    (br_if $zdone (i32.gt_s (local.get $z) (local.get $zhi)))
    (local.set $y (local.get $lo))
    (block $ydone (loop $yagain
      (br_if $ydone (i32.gt_s (local.get $y) (local.get $hi)))
      (local.set $x (local.get $lo))
      (block $xdone (loop $xagain
        (br_if $xdone (i32.gt_s (local.get $x) (local.get $hi)))
        (local.set $q (i32.add (i32.add (global.get $CELLS)
          (i32.shl (i32.add (local.get $x) (i32.mul (global.get $L) (i32.add (local.get $y) (i32.mul (global.get $L) (local.get $z))))) (i32.const 8)))
          (i32.shl (local.get $v) (i32.const 4))))
        (if (v128.any_true (v128.or (v128.or (v128.load offset=0 (local.get $q)) (v128.load offset=64 (local.get $q)))
                                    (v128.or (v128.load offset=128 (local.get $q)) (v128.load offset=192 (local.get $q)))))
          (then
            (local.set $rho (call $cp_rho (i32.add (local.get $q) (i32.shl (local.get $l) (i32.const 3)))))
            (if (f64.ne (local.get $rho) (f64.const 0.0))
              (then
                (call $cp_put (i32.const 5)
                  (f64.add (f64.convert_i32_s (i32.sub (local.get $x) (global.get $C))) (local.get $o))
                  (f64.add (f64.convert_i32_s (i32.sub (local.get $y) (global.get $C))) (local.get $o))
                  (f64.add (f64.convert_i32_s (i32.sub (local.get $z) (global.get $C))) (local.get $o))
                  (local.get $bw) (local.get $bw) (local.get $bw) (local.get $rho)
                  (local.get $paint) (call $cp_alpha (f64.mul (f64.sqrt (local.get $rho)) (local.get $gain)))
                  (local.get $tag) (i32.const 0))))))
        (local.set $x (i32.add (local.get $x) (i32.const 1)))
        (br $xagain)))
      (local.set $y (i32.add (local.get $y) (i32.const 1)))
      (br $yagain)))
    (local.set $z (i32.add (local.get $z) (i32.const 1)))
    (br $zagain))))

;; $cp_block(k): BLOCKS slot k takes the current count.
(func $cp_block (param $k i32)
  (i32.store (i32.add (global.get $BLOCKS) (i32.shl (local.get $k) (i32.const 2))) (i32.load offset=16 (global.get $HEADC))))

;; $cp_marks_all() -> i32: the consolidator, then the list (SPEC_COPIES 7; referee `Copies::cp_marks`).
(func $cp_marks_all (result i32)
  (local $v i32) (local $o f64) (local $m i32) (local $ext i32)
  (local.set $ext (call $cp_consolidate))
  (i32.store offset=16 (global.get $HEADC) (i32.const 0))   ;; mark_count
  (block $done (loop $again
    (br_if $done (i32.ge_s (local.get $v) (i32.const 3)))
    (local.set $m (i32.mul (local.get $v) (i32.const 5)))
    (call $cp_block (local.get $m))
    (call $cp_boxes (local.get $v) (i32.const 0) (local.get $v) (i32.const 0) (i32.const 0) (local.get $ext))
    (call $cp_block (i32.add (local.get $m) (i32.const 1)))
    (call $cp_boxes (local.get $v) (i32.const 0) (local.get $v) (i32.const 0) (i32.const 1) (local.get $ext))
    (call $cp_block (i32.add (local.get $m) (i32.const 2)))
    (call $cp_boxes (local.get $v) (i32.const 0) (local.get $v) (i32.const 0) (i32.const 2) (local.get $ext))
    (call $cp_block (i32.add (local.get $m) (i32.const 3)))
    (call $cp_boxes (local.get $v) (i32.const 1) (i32.const 3) (i32.const 4) (i32.const 3) (local.get $ext))
    (call $cp_block (i32.add (local.get $m) (i32.const 4)))
    ;; the copy's holon: its middle, as wide as the root of its thing's spread on each axis
    (local.set $o (f64.div (f64.mul (f64.const 2.0) (f64.convert_i32_s (local.get $v))) (f64.const 3.0)))
    (call $cp_put (i32.const 7)
      (local.get $o) (local.get $o) (local.get $o)
      (f64.sqrt (call $cp_out (i32.add (i32.const 14) (i32.mul (local.get $v) (i32.const 3)))))
      (f64.sqrt (call $cp_out (i32.add (i32.const 15) (i32.mul (local.get $v) (i32.const 3)))))
      (f64.sqrt (call $cp_out (i32.add (i32.const 16) (i32.mul (local.get $v) (i32.const 3)))))
      (call $cp_out (i32.add (i32.const 32) (local.get $v)))
      (local.get $v) (i32.const 255) (i32.add (i32.const 1) (local.get $v)) (i32.const 1))
    (local.set $v (i32.add (local.get $v) (i32.const 1)))
    (br $again)))
  (call $cp_block (i32.const 15))
  (i32.load offset=16 (global.get $HEADC)))   ;; mark_count

;; cp_marks() (export): the consolidator, then the list. Result: mark_count.
(func $cp_marks (export "cp_marks") (result i32)
  (call $cp_marks_all))

;; cp_frame(k) (export): k frames forward, held to the cap of nine, then the consolidator and the marks,
;; which run also when no frame is taken (SPEC_COPIES 8; referee `Copies::cp_frame`).
(func $cp_frame (export "cp_frame") (param $k i32) (result i32)
  (local $room i32)
  (local.set $room (i32.sub (i32.const 9) (i32.load offset=4 (global.get $HEADC))))   ;; 9 - t
  (if (i32.gt_s (local.get $k) (local.get $room)) (then (local.set $k (local.get $room))))
  (block $done (loop $again
    (br_if $done (i32.le_s (local.get $k) (i32.const 0)))
    (call $cp_frame_fwd)
    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (br $again)))
  (call $cp_marks_all))

;; cp_back(k) (export): k frames backward, held to t, then the same (referee `Copies::cp_back`).
(func $cp_back (export "cp_back") (param $k i32) (result i32)
  (local $room i32)
  (local.set $room (i32.load offset=4 (global.get $HEADC)))   ;; t
  (if (i32.gt_s (local.get $k) (local.get $room)) (then (local.set $k (local.get $room))))
  (block $done (loop $again
    (br_if $done (i32.le_s (local.get $k) (i32.const 0)))
    (call $cp_frame_back)
    (local.set $k (i32.sub (local.get $k) (i32.const 1)))
    (br $again)))
  (call $cp_marks_all))

;; cp_out(k) (export): OUT slot k, or 0.0 outside 0 to 63.
(func $cp_out (export "cp_out") (param $k i32) (result f64)
  (if (result f64) (i32.and (i32.ge_s (local.get $k) (i32.const 0)) (i32.lt_s (local.get $k) (i32.const 64)))
    (then (f64.load (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))

;; cp_t(), cp_alike(), cp_marks_ptr(), cp_mark_count() (exports).
(func $cp_t (export "cp_t") (result i32) (i32.load offset=4 (global.get $HEADC)))
(func $cp_alike (export "cp_alike") (result i32) (i32.load offset=24 (global.get $HEADC)))
(func $cp_marks_ptr (export "cp_marks_ptr") (result i32) (global.get $MARKS))
(func $cp_mark_count (export "cp_mark_count") (result i32) (i32.load offset=16 (global.get $HEADC)))

;; $cp_fnv(h, p, end) -> i64: FNV-1a over the bytes from p to end.
(func $cp_fnv (param $h i64) (param $p i32) (param $end i32) (result i64)
  (block $done (loop $again
    (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
    (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $again)))
  (local.get $h))

;; cp_digest() (export): FNV-1a 64 over the records, the block table, the log, OUT (referee
;; `Copies::cp_digest`).
(func $cp_digest (export "cp_digest") (result i64)
  (local $h i64)
  (local.set $h (call $cp_fnv (i64.const 0xcbf29ce484222325) (global.get $MARKS)
    (i32.add (global.get $MARKS) (i32.mul (i32.load offset=16 (global.get $HEADC)) (i32.const 52)))))
  (local.set $h (call $cp_fnv (local.get $h) (global.get $BLOCKS) (i32.add (global.get $BLOCKS) (i32.const 64))))
  (local.set $h (call $cp_fnv (local.get $h) (global.get $LOG) (i32.add (global.get $LOG) (i32.const 72))))
  (call $cp_fnv (local.get $h) (global.get $OUT) (i32.add (global.get $OUT) (i32.const 512))))

;; cp_cells_digest(v, l) (export): FNV-1a 64 over lane l of vector v, every site in index order, reals 0
;; to 3, eight bytes each; a v or l out of range hashes no byte (referee `Copies::cp_cells_digest`).
(func $cp_cells_digest (export "cp_cells_digest") (param $v i32) (param $l i32) (result i64)
  (local $h i64) (local $p i32) (local $end i32) (local $j i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (if (i32.and (i32.and (i32.ge_s (local.get $v) (i32.const 0)) (i32.lt_s (local.get $v) (i32.const 4)))
               (i32.and (i32.ge_s (local.get $l) (i32.const 0)) (i32.lt_s (local.get $l) (i32.const 2))))
    (then
      (local.set $p (i32.add (global.get $CELLS) (i32.add (i32.shl (local.get $v) (i32.const 4)) (i32.shl (local.get $l) (i32.const 3)))))
      (local.set $end (i32.add (local.get $p) (i32.shl (global.get $NS) (i32.const 8))))
      (block $done (loop $again
        (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
        (local.set $j (i32.const 0))
        (block $jdone (loop $jagain
          (br_if $jdone (i32.ge_s (local.get $j) (i32.const 256)))
          (local.set $h (call $cp_fnv (local.get $h) (i32.add (local.get $p) (local.get $j)) (i32.add (i32.add (local.get $p) (local.get $j)) (i32.const 8))))
          (local.set $j (i32.add (local.get $j) (i32.const 64)))
          (br $jagain)))
        (local.set $p (i32.add (local.get $p) (i32.const 256)))
        (br $again)))))
  (local.get $h))
