;; =====================================================================================================
;; 50_marks.wat -- tier LADDER, the frame call, the readouts and the marks the page draws.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   After the frames are taken, the tier writes what the page shows. The readouts: how much of the
;;   thing there is, where, in which class, what the read turned. Then the marks, one draw record each:
;;   for the walk, a comb under the read's class, a box over every cell that holds something, a flash
;;   where the read turned a cell, and a sphere for each copy's middle; for the meeting, the 16 cells,
;;   the read's line when the two meet, each thing with its arrow and what it holds across the line,
;;   and a partner that left, drifting away.
;;
;; WHY IT EXISTS.
;;   The ladder page draws these records through holon_draw's kernel path. G-L1 compares OUT, the marks
;;   and the digest with the referee after every call; G-L7 decodes the fields of one run.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rungs "what a read does", "what mass is", "the three copies", "one read shared" (docs/ladder/).
;;   Straight line steps 1, 3, 6 and 7.
;;
;; LEAN.    none (a byte format and a hash; no theorem is about them).
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md sections 3 (ld_frame), 5 (OUT), 6 (marks, digest).
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs, `Ladder::ld_frame`, `Ladder::write_out`,
;;          `Ladder::ld_out`, `Ladder::put`, `Ladder::walk_marks`, `Ladder::meet_side`,
;;          `Ladder::meet_marks`, `Ladder::ld_marks`, `Ladder::ld_marks_ptr`, `Ladder::ld_mark_count`,
;;          `Ladder::ld_digest`; the record is packed by holon_draw's `Instance::pack_as`. Bit for bit.
;;          FNV-1a is Fowler, Noll and Vo's hash.
;;
;; MEMORY IT OWNS.
;;   $OUT 32 x f64; $MARKS 2048 x 52 bytes, record k at $MARKS + 52 k. Fields, little-endian: pos f32 x 3
;;   @0, size f32 x 3 @12, aux f32 x 3 @24, angle f32 @36, rgba u8 x 4 @40, tag u32 @44, kind u8 @48,
;;   detail u8 @49, flags u8 @50 (the pin bit), variant u8 @51.
;;   Reads CELLS, FLASH, PAIR, STYLE, PAINT. Header: reads scene @4, t @8, budget_marks @20, period @28,
;;   cls @32, n @36, lanes @64, turned @152, met @72, xT @136, xP @140, meetings @144, gone_age @148;
;;   writes mark_count @16.
;;
;; CALLS.     10_style.wat: $ld_clamp01 $ld_alpha $ld_g. 20_walk.wat: $ld_walk_frame. 30_meet.wat:
;;            $ld_meet_frame. 40_totals.wat: $ld_d $ld_dl $ld_norm $ld_norm_class $ld_left
;;            $ld_left_class $ld_mean $ld_mean_class $ld_t.
;; CALLED BY. the host.
;; EXPORTS.   "ld_frame", "ld_marks", "ld_marks_ptr", "ld_mark_count", "ld_digest", "ld_out".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md; pins_ladder.sha256; gate_ladder.mjs G-L1, G-L7;
;;            plants_ladder.mjs P-L6, P-L9.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   OUT is written before the marks. The marks are written in SPEC_LADDER 6's order. Each record is
;;   zeroed whole before its fields are stored. f64 to f32 is one demote. An untagged mark is not written
;;   once mark_count reaches budget_marks - 8 (signed). A product binds before a sum and every chain runs
;;   left to right as written. The digest runs over the marks, then OUT, in address order.
;;
;; CONSTANTS.
;;   52, the bytes of one record. Kinds 4 Disc, 5 Box, 7 Sphere, 8 Rod. Variants 0x30 glow, 0x20 metal.
;;   STYLE slots by byte: 0 GAIN, 8 HMAX, 16 LANE, 24 CELLW, 32 COMBR, 40 FLASH0, 48 FLASH1, 56 HOLONR,
;;   64 HOLONZ, 72 ARROW, 80 THINGR, 88 DMIN. Paint slots 0 to 2 the classes, 3 a lone walker, 4 the
;;   cells and the comb, 5 the thing, 6 the partner, 7 the read's line. -0.02, 0.5, 0.9, 0.1, -0.5,
;;   0.06, 0.08, 0.04, 7.5, 1.5, 0.8, 0.6, 0.16, 4.0, each the f64 nearest its decimal. Alpha bytes 60,
;;   40, 255, 50, 160. 0xcbf29ce484222325 and 0x100000001b3, FNV-1a's offset basis and prime.
;; =====================================================================================================

;; $ld_put(kind, px, py, pz, sx, sy, sz, ax, ay, az, paint, alpha, tag, flags, variant): one draw
;; record at MARKS + 52 mark_count, then mark_count goes up by one (SPEC_LADDER 6; referee
;; `Ladder::put`). An untagged record is not written once mark_count >= budget_marks - 8.
;;   px .. az: pos, size, aux as f64, each demoted to f32. paint: the PAINT slot for red, green, blue.
;;   alpha: the alpha byte. tag, flags, variant: as packed. Angle and detail are zero.
;; Must not break: the 52 bytes are zeroed first, then the fields; the count is stored last.
(func $ld_put (param $kind i32) (param $px f64) (param $py f64) (param $pz f64)
              (param $sx f64) (param $sy f64) (param $sz f64)
              (param $ax f64) (param $ay f64) (param $az f64)
              (param $paint i32) (param $alpha i32) (param $tag i32) (param $flags i32) (param $variant i32)
  (local $mc i32) (local $r i32) (local $k i32)
  (local.set $mc (i32.load offset=16 (global.get $HEADL)))   ;; mark_count
  (if (i32.and (i32.eqz (local.get $tag))
               (i32.ge_s (local.get $mc) (i32.sub (i32.load offset=20 (global.get $HEADL)) (i32.const 8))))   ;; budget_marks
    (then (return)))
  (local.set $r (i32.add (global.get $MARKS) (i32.mul (local.get $mc) (i32.const 52))))
  ;; zero the record, thirteen words
  (block $done
    (loop $again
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
  (f32.store offset=28 (local.get $r) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $r) (f32.demote_f64 (local.get $az)))
  ;; red, green, blue from the paint slot; the record's own alpha in the top byte
  (i32.store offset=40 (local.get $r)
    (i32.or
      (i32.and (i32.load (i32.add (global.get $PAINT) (i32.shl (local.get $paint) (i32.const 2)))) (i32.const 0x00FFFFFF))
      (i32.shl (local.get $alpha) (i32.const 24))))
  (i32.store offset=44 (local.get $r) (local.get $tag))
  (i32.store8 offset=48 (local.get $r) (local.get $kind))
  (i32.store8 offset=50 (local.get $r) (local.get $flags))
  (i32.store8 offset=51 (local.get $r) (local.get $variant))
  (i32.store offset=16 (global.get $HEADL) (i32.add (local.get $mc) (i32.const 1))))   ;; mark_count

;; $ld_st(slot) -> f64: STYLE slot `slot`.
(func $ld_st (param $slot i32) (result f64)
  (f64.load (i32.add (global.get $STYLE) (i32.shl (local.get $slot) (i32.const 3)))))

;; $ld_out_set(k, v): OUT slot k.
(func $ld_out_set (param $k i32) (param $v f64)
  (f64.store (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3))) (local.get $v)))

;; $ld_pv(k) -> f64: PAIR slot k (aT at 0, aP at 3, C at 6, GONE at 21).
(func $ld_pv (param $k i32) (result f64)
  (f64.load (i32.add (global.get $PAIR) (i32.shl (local.get $k) (i32.const 3)))))

;; $ld_sq2(k) -> f64: the first two squares of the arrow at PAIR slot k, summed: x x + y y.
(func $ld_sq2 (param $k i32) (result f64)
  (f64.add
    (f64.mul (call $ld_pv (local.get $k)) (call $ld_pv (local.get $k)))
    (f64.mul (call $ld_pv (i32.add (local.get $k) (i32.const 1))) (call $ld_pv (i32.add (local.get $k) (i32.const 1))))))

;; $ld_sq3(k) -> f64: the three squares of the arrow at PAIR slot k: (x x + y y) + z z.
(func $ld_sq3 (param $k i32) (result f64)
  (f64.add (call $ld_sq2 (local.get $k))
    (f64.mul (call $ld_pv (i32.add (local.get $k) (i32.const 2))) (call $ld_pv (i32.add (local.get $k) (i32.const 2))))))

;; $ld_write_out: the readouts (SPEC_LADDER 5; referee `Ladder::write_out`). Slots 14 to 31 and any
;; slot the scene does not name are 0.0. Reads the scene's state. Writes OUT.
(func $ld_write_out
  (local $k i32) (local $st f64) (local $sp f64) (local $sc f64)
  ;; every slot to plus zero first
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $k) (i32.const 32)))
      (call $ld_out_set (local.get $k) (f64.const 0.0))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $again)))
  (if (i32.eq (i32.load offset=4 (global.get $HEADL)) (i32.const 2))   ;; scene
    (then
      ;; WALK
      (call $ld_out_set (i32.const 0) (call $ld_norm))
      (call $ld_out_set (i32.const 1) (call $ld_left))
      (call $ld_out_set (i32.const 2) (f64.load offset=152 (global.get $HEADL)))   ;; turned
      (call $ld_out_set (i32.const 3) (call $ld_mean))
      (local.set $k (i32.const 0))
      (block $cdone
        (loop $cagain
          (br_if $cdone (i32.ge_s (local.get $k) (i32.const 3)))
          (call $ld_out_set (i32.add (i32.const 4) (local.get $k)) (call $ld_norm_class (local.get $k)))
          (call $ld_out_set (i32.add (i32.const 7) (local.get $k)) (call $ld_left_class (local.get $k)))
          (call $ld_out_set (i32.add (i32.const 10) (local.get $k)) (call $ld_mean_class (local.get $k)))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $cagain))))
    (else
      ;; MEET
      (call $ld_out_set (i32.const 0) (f64.sqrt (call $ld_sq2 (i32.const 0))))
      (call $ld_out_set (i32.const 1) (call $ld_pv (i32.const 2)))
      (call $ld_out_set (i32.const 2) (f64.sqrt (call $ld_sq2 (i32.const 3))))
      (call $ld_out_set (i32.const 3) (call $ld_pv (i32.const 5)))
      (local.set $st (call $ld_sq3 (i32.const 0)))
      (local.set $sp (call $ld_sq3 (i32.const 3)))
      ;; the nine squares from the first, left to right
      (local.set $sc (f64.mul (call $ld_pv (i32.const 6)) (call $ld_pv (i32.const 6))))
      (local.set $k (i32.const 7))
      (block $ndone
        (loop $nagain
          (br_if $ndone (i32.ge_s (local.get $k) (i32.const 15)))
          (local.set $sc (f64.add (local.get $sc) (f64.mul (call $ld_pv (local.get $k)) (call $ld_pv (local.get $k)))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $nagain)))
      (call $ld_out_set (i32.const 4) (f64.add (f64.add (local.get $st) (local.get $sp)) (local.get $sc)))
      (call $ld_out_set (i32.const 5) (f64.convert_i32_s (i32.load offset=144 (global.get $HEADL))))   ;; meetings
      (call $ld_out_set (i32.const 6) (f64.sqrt (local.get $st)))
      (call $ld_out_set (i32.const 7) (f64.sqrt (call $ld_sq2 (i32.const 21))))
      (call $ld_out_set (i32.const 8) (call $ld_pv (i32.const 23)))
      (call $ld_out_set (i32.const 9) (f64.convert_i32_s (i32.load offset=148 (global.get $HEADL))))))  ;; gone_age
  (call $ld_out_set (i32.const 13) (f64.convert_i64_s (call $ld_t))))

;; ld_out(k) (export): OUT slot k, or 0.0 outside 0 to 31 (SPEC_LADDER 5; referee `Ladder::ld_out`).
(func $ld_out (export "ld_out") (param $k i32) (result f64)
  (if (result f64) (i32.and (i32.ge_s (local.get $k) (i32.const 0)) (i32.lt_s (local.get $k) (i32.const 32)))
    (then (f64.load (i32.add (global.get $OUT) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))

;; $ld_walk_marks: the walk's marks, in order: the comb, the cells, the meetings, the holons
;; (SPEC_LADDER 6, WALK steps 1 to 4; referee `Ladder::walk_marks`).
;; x of cell i is i - (n - 1) x 0.5. With period 3 its class k is i mod 3 and its y is
;; ((k - 1) x LANE) x lanes; with period 1, k is 3 and y is 0.0.
(func $ld_walk_marks
  (local $n i32) (local $period i32) (local $cls i32) (local $i i32) (local $k i32) (local $p i32)
  (local $half f64) (local $lane f64) (local $lanes f64) (local $x f64) (local $y f64)
  (local $d f64) (local $gd f64) (local $h f64) (local $al i32) (local $fl f64) (local $gf f64)
  (local $nc f64)
  (local.set $n (i32.load offset=36 (global.get $HEADL)))        ;; n
  (local.set $period (i32.load offset=28 (global.get $HEADL)))   ;; period
  (local.set $cls (i32.load offset=32 (global.get $HEADL)))      ;; cls
  (local.set $half (f64.mul (f64.convert_i32_s (i32.sub (local.get $n) (i32.const 1))) (f64.const 0.5)))
  (local.set $lane (call $ld_st (i32.const 2)))                  ;; LANE
  (local.set $lanes (f64.load offset=64 (global.get $HEADL)))    ;; lanes
  ;; 1. the comb, under every cell of the read's class
  (if (i32.eq (local.get $period) (i32.const 3))
    (then
      (local.set $i (i32.const 0))
      (block $done
        (loop $again
          (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
          (if (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $cls))
            (then
              (local.set $x (f64.sub (f64.convert_i32_s (local.get $i)) (local.get $half)))
              (local.set $y (f64.mul (f64.mul (f64.sub (f64.convert_i32_s (i32.rem_s (local.get $i) (i32.const 3))) (f64.const 1.0)) (local.get $lane)) (local.get $lanes)))
              (call $ld_put (i32.const 4)
                (local.get $x) (local.get $y) (f64.const -0.02)
                (call $ld_st (i32.const 4)) (f64.const 0.0) (f64.const 0.0)
                (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
                (i32.const 4) (i32.const 60) (i32.const 0) (i32.const 0) (i32.const 0))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $again)))))
  ;; 2. the cells: a box over every cell that holds at least DMIN, as tall as HMAX times the root of
  ;;    its drawn share
  (local.set $i (i32.const 0))
  (block $done2
    (loop $again2
      (br_if $done2 (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5))))
      (local.set $d (call $ld_d (local.get $p)))
      (if (f64.ge (local.get $d) (call $ld_st (i32.const 11)))   ;; DMIN
        (then
          (if (i32.eq (local.get $period) (i32.const 3))
            (then
              (local.set $k (i32.rem_s (local.get $i) (i32.const 3)))
              (local.set $y (f64.mul (f64.mul (f64.sub (f64.convert_i32_s (local.get $k)) (f64.const 1.0)) (local.get $lane)) (local.get $lanes))))
            (else
              (local.set $k (i32.const 3))
              (local.set $y (f64.const 0.0))))
          (local.set $x (f64.sub (f64.convert_i32_s (local.get $i)) (local.get $half)))
          (local.set $gd (call $ld_g (local.get $d)))
          (local.set $h (f64.mul (call $ld_st (i32.const 1)) (f64.sqrt (local.get $gd))))   ;; HMAX
          (local.set $al (call $ld_alpha (local.get $gd)))
          (if (i32.lt_s (local.get $al) (i32.const 40)) (then (local.set $al (i32.const 40))))
          (call $ld_put (i32.const 5)
            (local.get $x) (local.get $y) (f64.mul (local.get $h) (f64.const 0.5))
            (call $ld_st (i32.const 3)) (call $ld_st (i32.const 3)) (local.get $h)   ;; CELLW
            (f64.add
              (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
              (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
            (call $ld_dl (local.get $p))
            (f64.const 0.0)
            (local.get $k) (local.get $al) (i32.const 0) (i32.const 0) (i32.const 0x30))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again2)))
  ;; 3. the meetings: a flash over every cell the read turned by at least DMIN
  (local.set $i (i32.const 0))
  (block $done3
    (loop $again3
      (br_if $done3 (i32.ge_s (local.get $i) (local.get $n)))
      (local.set $fl (f64.load (i32.add (global.get $FLASH) (i32.shl (local.get $i) (i32.const 3)))))
      (if (f64.ge (local.get $fl) (call $ld_st (i32.const 11)))   ;; DMIN
        (then
          (if (i32.eq (local.get $period) (i32.const 3))
            (then
              (local.set $y (f64.mul (f64.mul (f64.sub (f64.convert_i32_s (i32.rem_s (local.get $i) (i32.const 3))) (f64.const 1.0)) (local.get $lane)) (local.get $lanes))))
            (else (local.set $y (f64.const 0.0))))
          (local.set $x (f64.sub (f64.convert_i32_s (local.get $i)) (local.get $half)))
          (local.set $gf (call $ld_g (local.get $fl)))
          (call $ld_put (i32.const 7)
            (local.get $x) (local.get $y) (f64.add (call $ld_st (i32.const 1)) (f64.const 0.5))   ;; HMAX
            (f64.add (call $ld_st (i32.const 5)) (f64.mul (call $ld_st (i32.const 6)) (f64.sqrt (local.get $gf))))   ;; FLASH0, FLASH1
            (f64.const 0.0) (f64.const 0.0)
            (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
            (i32.const 7) (call $ld_alpha (f64.mul (local.get $gf) (f64.const 4.0))) (i32.const 0) (i32.const 0) (i32.const 0x30))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again3)))
  ;; 4. the holons, last: one sphere at the middle of each class that holds something, or of the whole
  (if (i32.eq (local.get $period) (i32.const 3))
    (then
      (local.set $k (i32.const 0))
      (block $done4
        (loop $again4
          (br_if $done4 (i32.ge_s (local.get $k) (i32.const 3)))
          (local.set $nc (call $ld_norm_class (local.get $k)))
          (if (f64.gt (local.get $nc) (f64.const 0.0))
            (then
              (call $ld_put (i32.const 7)
                (f64.sub (call $ld_mean_class (local.get $k)) (local.get $half))
                (f64.mul (f64.mul (f64.sub (f64.convert_i32_s (local.get $k)) (f64.const 1.0)) (local.get $lane)) (local.get $lanes))
                (call $ld_st (i32.const 8))   ;; HOLONZ
                (f64.mul (call $ld_st (i32.const 7)) (f64.sqrt (call $ld_clamp01 (f64.mul (local.get $nc) (f64.const 3.0)))))   ;; HOLONR
                (f64.const 0.0) (f64.const 0.0)
                (call $ld_left_class (local.get $k)) (f64.const 0.0) (f64.const 0.0)
                (local.get $k) (i32.const 255) (i32.add (i32.const 1) (local.get $k)) (i32.const 1) (i32.const 0x20))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $again4))))
    (else
      (local.set $nc (call $ld_norm))
      (if (f64.gt (local.get $nc) (f64.const 0.0))
        (then
          (call $ld_put (i32.const 7)
            (f64.sub (call $ld_mean) (local.get $half)) (f64.const 0.0) (call $ld_st (i32.const 8))   ;; HOLONZ
            (f64.mul (call $ld_st (i32.const 7)) (f64.sqrt (call $ld_clamp01 (local.get $nc))))       ;; HOLONR
            (f64.const 0.0) (f64.const 0.0)
            (call $ld_left) (f64.const 0.0) (f64.const 0.0)
            (i32.const 3) (i32.const 255) (i32.const 1) (i32.const 1) (i32.const 0x20)))))))

;; $ld_meet_side(xc, k, paint, tag): a thing of the meeting, its sphere, its arrow, and what it holds
;; across the line (SPEC_LADDER 6, MEET steps 3 and 4; referee `Ladder::meet_side`).
;;   xc: its x. k: its arrow's PAIR slot (0 the thing, 3 the partner). paint: 5 or 6. tag: 1 or 2.
;; The arrow v drawn from the centre (X, Y, Z) has its tip at (X + ARROW v z, Y + ARROW v x,
;; Z + ARROW v y): the read's line lies along the track.
(func $ld_meet_side (param $xc f64) (param $k i32) (param $paint i32) (param $tag i32)
  (local $ar f64) (local $vx f64) (local $vy f64) (local $vz f64) (local $tx f64) (local $ty f64) (local $tz f64)
  (local.set $ar (call $ld_st (i32.const 9)))   ;; ARROW
  (local.set $vx (call $ld_pv (local.get $k)))
  (local.set $vy (call $ld_pv (i32.add (local.get $k) (i32.const 1))))
  (local.set $vz (call $ld_pv (i32.add (local.get $k) (i32.const 2))))
  (local.set $tx (f64.add (local.get $xc) (f64.mul (local.get $ar) (local.get $vz))))
  (local.set $ty (f64.add (f64.const 0.0) (f64.mul (local.get $ar) (local.get $vx))))
  (local.set $tz (f64.add (f64.const 1.0) (f64.mul (local.get $ar) (local.get $vy))))
  (call $ld_put (i32.const 7)
    (local.get $xc) (f64.const 0.0) (f64.const 1.0)
    (call $ld_st (i32.const 10)) (f64.const 0.0) (f64.const 0.0)   ;; THINGR
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (local.get $paint) (i32.const 255) (local.get $tag) (i32.const 1) (i32.const 0x20))
  (if (f64.gt (call $ld_sq3 (local.get $k)) (f64.const 0.0))
    (then
      (call $ld_put (i32.const 8)
        (local.get $xc) (f64.const 0.0) (f64.const 1.0)
        (f64.const 0.08) (f64.const 0.0) (f64.const 0.0)
        (local.get $tx) (local.get $ty) (local.get $tz)
        (local.get $paint) (i32.const 255) (i32.const 0) (i32.const 0) (i32.const 0x30))))
  (if (f64.gt (call $ld_sq2 (local.get $k)) (f64.const 0.0))
    (then
      (call $ld_put (i32.const 8)
        (f64.add (local.get $xc) (f64.mul (local.get $ar) (local.get $vz))) (f64.const 0.0) (f64.const 1.0)
        (f64.const 0.04) (f64.const 0.0) (f64.const 0.0)
        (local.get $tx) (local.get $ty) (local.get $tz)
        (i32.const 4) (i32.const 160) (i32.const 0) (i32.const 0) (i32.const 0x30)))))

;; $ld_meet_marks: the meeting's marks, in order: the 16 cells, the line, the thing, the partner, the
;; partner that left (SPEC_LADDER 6, MEET steps 1 to 5; referee `Ladder::meet_marks`). x of cell c is
;; c - 7.5.
(func $ld_meet_marks
  (local $c i32) (local $xt f64) (local $xp f64) (local $ga i32) (local $q f64)
  (local $cx f64) (local $cy f64) (local $cz f64) (local $al i32) (local $ar f64)
  ;; 1. the cells
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $c) (i32.const 16)))
      (call $ld_put (i32.const 5)
        (f64.sub (f64.convert_i32_s (local.get $c)) (f64.const 7.5)) (f64.const 0.0) (f64.const -0.5)
        (f64.const 0.9) (f64.const 0.9) (f64.const 0.1)
        (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
        (i32.const 4) (i32.const 50) (i32.const 0) (i32.const 0) (i32.const 0))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      (br $again)))
  (local.set $xt (f64.sub (f64.convert_i32_s (i32.load offset=136 (global.get $HEADL))) (f64.const 7.5)))   ;; xT
  (local.set $xp (f64.sub (f64.convert_i32_s (i32.load offset=140 (global.get $HEADL))) (f64.const 7.5)))   ;; xP
  ;; 2. the read's line, when the two met in the last frame
  (if (i32.eq (i32.load offset=72 (global.get $HEADL)) (i32.const 1))   ;; met
    (then
      (call $ld_put (i32.const 8)
        (local.get $xt) (f64.const 0.0) (f64.const 1.0)
        (f64.const 0.06) (f64.const 0.0) (f64.const 0.0)
        (local.get $xp) (f64.const 0.0) (f64.const 1.0)
        (i32.const 7) (i32.const 255) (i32.const 0) (i32.const 0) (i32.const 0x30))))
  ;; 3. the thing; 4. the partner
  (call $ld_meet_side (local.get $xt) (i32.const 0) (i32.const 5) (i32.const 1))
  (call $ld_meet_side (local.get $xp) (i32.const 3) (i32.const 6) (i32.const 2))
  ;; 5. the partner that left, drifting up and away for six frames, fading
  (local.set $ga (i32.load offset=148 (global.get $HEADL)))   ;; gone_age
  (if (i32.and (i32.ge_s (local.get $ga) (i32.const 0)) (i32.lt_s (local.get $ga) (i32.const 6)))
    (then
      (local.set $q (f64.convert_i32_s (local.get $ga)))
      (local.set $cx (f64.add (f64.add (local.get $xt) (f64.const 1.0)) (f64.mul (f64.const 1.5) (local.get $q))))
      (local.set $cy (f64.mul (f64.const 0.8) (local.get $q)))
      (local.set $cz (f64.add (f64.const 1.0) (f64.mul (f64.const 0.6) (local.get $q))))
      (local.set $al (call $ld_alpha (f64.sub (f64.const 1.0) (f64.mul (local.get $q) (f64.const 0.16)))))
      (call $ld_put (i32.const 7)
        (local.get $cx) (local.get $cy) (local.get $cz)
        (call $ld_st (i32.const 10)) (f64.const 0.0) (f64.const 0.0)   ;; THINGR
        (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
        (i32.const 6) (local.get $al) (i32.const 0) (i32.const 0) (i32.const 0x20))
      (if (f64.gt (call $ld_sq3 (i32.const 21)) (f64.const 0.0))
        (then
          (local.set $ar (call $ld_st (i32.const 9)))   ;; ARROW
          (call $ld_put (i32.const 8)
            (local.get $cx) (local.get $cy) (local.get $cz)
            (f64.const 0.08) (f64.const 0.0) (f64.const 0.0)
            (f64.add (local.get $cx) (f64.mul (local.get $ar) (call $ld_pv (i32.const 23))))
            (f64.add (local.get $cy) (f64.mul (local.get $ar) (call $ld_pv (i32.const 21))))
            (f64.add (local.get $cz) (f64.mul (local.get $ar) (call $ld_pv (i32.const 22))))
            (i32.const 6) (local.get $al) (i32.const 0) (i32.const 0) (i32.const 0x30)))))))

;; ld_marks() (export): the readouts, then the scene's marks; with no scene, the count is zero and OUT
;; is left as it is (SPEC_LADDER 6; referee `Ladder::ld_marks`). Result: mark_count.
(func $ld_marks (export "ld_marks") (result i32)
  (local $scene i32)
  (local.set $scene (i32.load offset=4 (global.get $HEADL)))   ;; scene
  (if (i32.and (i32.ne (local.get $scene) (i32.const 1)) (i32.ne (local.get $scene) (i32.const 2)))
    (then
      (i32.store offset=16 (global.get $HEADL) (i32.const 0))   ;; mark_count
      (return (i32.const 0))))
  (call $ld_write_out)
  (i32.store offset=16 (global.get $HEADL) (i32.const 0))       ;; mark_count
  (if (i32.eq (local.get $scene) (i32.const 2))
    (then (call $ld_walk_marks))
    (else (call $ld_meet_marks)))
  (i32.load offset=16 (global.get $HEADL)))                     ;; mark_count

;; ld_frame(k) (export): k frames of the scene, none if k <= 0 or no scene, then the marks
;; (SPEC_LADDER 3, ld_frame; referee `Ladder::ld_frame`). Result: mark_count.
(func $ld_frame (export "ld_frame") (param $k i32) (result i32)
  (local $scene i32) (local $j i32)
  (local.set $scene (i32.load offset=4 (global.get $HEADL)))   ;; scene
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $j) (local.get $k)))
      (if (i32.eq (local.get $scene) (i32.const 2))
        (then (call $ld_walk_frame))
        (else
          (if (i32.eq (local.get $scene) (i32.const 1))
            (then (call $ld_meet_frame)))))
      (local.set $j (i32.add (local.get $j) (i32.const 1)))
      (br $again)))
  (call $ld_marks))

;; ld_marks_ptr() (export): where the records begin.
(func $ld_marks_ptr (export "ld_marks_ptr") (result i32)
  (global.get $MARKS))

;; ld_mark_count() (export): how many records the last marks call wrote.
(func $ld_mark_count (export "ld_mark_count") (result i32)
  (i32.load offset=16 (global.get $HEADL)))   ;; mark_count

;; ld_digest() (export): FNV-1a, 64 bits, over the records then OUT (SPEC_LADDER 6; referee
;; `Ladder::ld_digest`).
(func $ld_digest (export "ld_digest") (result i64)
  (local $h i64) (local $p i32) (local $end i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (local.set $p (global.get $MARKS))
  (local.set $end (i32.add (global.get $MARKS) (i32.mul (i32.load offset=16 (global.get $HEADL)) (i32.const 52))))   ;; mark_count
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $again)))
  (local.set $p (global.get $OUT))
  (local.set $end (i32.add (global.get $OUT) (i32.const 256)))
  (block $done2
    (loop $again2
      (br_if $done2 (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $again2)))
  (local.get $h))

;; =====================================================================================================
;; Scene 14 -- relational encounter 52-byte Instance packing and mark stream.
;;
;; Separate from legacy $ld_put: supports angle, detail, explicit RGBA (no legacy $PAINT/$STYLE lookup),
;; and solid/thin stream separation ($ENC+80 = solid_count, $ENC+84 = thin_count, $HEADL+16 = total).
;; =====================================================================================================

(func $ld_eput52
      (param $index i32)
      (param $kind i32)
      (param $px f64) (param $py f64) (param $pz f64)
      (param $sx f64) (param $sy f64) (param $sz f64)
      (param $ax f64) (param $ay f64) (param $az f64)
      (param $angle f64)
      (param $rgba i32)
      (param $tag i32)
      (param $detail i32)
      (param $flags i32)
      (param $variant i32)
  (local $r i32)
  (local $k i32)

  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return)))

  (local.set $r
    (i32.add (global.get $MARKS) (i32.mul (local.get $index) (i32.const 52))))

  ;; Zero the entire 52-byte Instance before storing any fields.
  (block $done
    (loop $again
      (br_if $done (i32.ge_u (local.get $k) (i32.const 52)))
      (i32.store (i32.add (local.get $r) (local.get $k)) (i32.const 0))
      (local.set $k (i32.add (local.get $k) (i32.const 4)))
      (br $again)))

  ;; pos
  (f32.store offset=0  (local.get $r) (f32.demote_f64 (local.get $px)))
  (f32.store offset=4  (local.get $r) (f32.demote_f64 (local.get $py)))
  (f32.store offset=8  (local.get $r) (f32.demote_f64 (local.get $pz)))
  ;; size
  (f32.store offset=12 (local.get $r) (f32.demote_f64 (local.get $sx)))
  (f32.store offset=16 (local.get $r) (f32.demote_f64 (local.get $sy)))
  (f32.store offset=20 (local.get $r) (f32.demote_f64 (local.get $sz)))
  ;; aux
  (f32.store offset=24 (local.get $r) (f32.demote_f64 (local.get $ax)))
  (f32.store offset=28 (local.get $r) (f32.demote_f64 (local.get $ay)))
  (f32.store offset=32 (local.get $r) (f32.demote_f64 (local.get $az)))
  ;; angle
  (f32.store offset=36 (local.get $r) (f32.demote_f64 (local.get $angle)))
  ;; remaining 12 bytes
  (i32.store offset=40 (local.get $r) (local.get $rgba))
  (i32.store offset=44 (local.get $r) (local.get $tag))
  (i32.store8 offset=48 (local.get $r) (local.get $kind))
  (i32.store8 offset=49 (local.get $r) (local.get $detail))
  (i32.store8 offset=50 (local.get $r) (local.get $flags))
  (i32.store8 offset=51 (local.get $r) (local.get $variant)))

(func $ld_ergba (param $rgb i32) (param $alpha i32) (result i32)
  (i32.or
    (i32.and (local.get $rgb) (i32.const 0x00FFFFFF))
    (i32.shl (local.get $alpha) (i32.const 24))))

(func $ld_ep32_equal (param $a i32) (param $b i32) (result i32)
  (i32.and
    (i32.and
      (f32.eq
        (f32.demote_f64 (f64.load offset=0 (local.get $a)))
        (f32.demote_f64 (f64.load offset=0 (local.get $b))))
      (f32.eq
        (f32.demote_f64 (f64.load offset=8 (local.get $a)))
        (f32.demote_f64 (f64.load offset=8 (local.get $b)))))
    (f32.eq
      (f32.demote_f64 (f64.load offset=16 (local.get $a)))
      (f32.demote_f64 (f64.load offset=16 (local.get $b))))))

(func $ld_esphere
      (param $index i32)
      (param $p i32)
      (param $radius f64)
      (param $rgb i32)
      (param $alpha i32)
      (param $variant i32)
      (result i32)
  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))
  (call $ld_eput52
    (local.get $index)
    (i32.const 7)
    (f64.load offset=0 (local.get $p))
    (f64.load offset=8 (local.get $p))
    (f64.load offset=16 (local.get $p))
    (local.get $radius) (f64.const 0.0) (f64.const 0.0)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.const 0.0)
    (call $ld_ergba (local.get $rgb) (local.get $alpha))
    (i32.const 0) (i32.const 0) (i32.const 0) (local.get $variant))
  (i32.add (local.get $index) (i32.const 1)))

(func $ld_esegment
      (param $index i32)
      (param $kind i32)
      (param $a i32)
      (param $b i32)
      (param $width f64)
      (param $rgb i32)
      (param $alpha i32)
      (param $variant i32)
      (result i32)
  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))
  ;; Skip degenerate segments after f32 demotion.
  (if (call $ld_ep32_equal (local.get $a) (local.get $b))
    (then (return (local.get $index))))
  (call $ld_eput52
    (local.get $index)
    (local.get $kind)
    (f64.load offset=0 (local.get $a))
    (f64.load offset=8 (local.get $a))
    (f64.load offset=16 (local.get $a))
    (local.get $width) (f64.const 0.0) (f64.const 0.0)
    (f64.load offset=0 (local.get $b))
    (f64.load offset=8 (local.get $b))
    (f64.load offset=16 (local.get $b))
    (f64.const 0.0)
    (call $ld_ergba (local.get $rgb) (local.get $alpha))
    (i32.const 0) (i32.const 0) (i32.const 0) (local.get $variant))
  (i32.add (local.get $index) (i32.const 1)))

(func $ld_ebox
      (param $index i32)
      (param $p i32)
      (param $side f64)
      (param $rgb i32)
      (param $alpha i32)
      (result i32)
  (if (i32.ge_u (local.get $index) (i32.const 2048))
    (then (return (local.get $index))))
  (call $ld_eput52
    (local.get $index)
    (i32.const 5)
    (f64.load offset=0 (local.get $p))
    (f64.load offset=8 (local.get $p))
    (f64.load offset=16 (local.get $p))
    (local.get $side) (local.get $side) (local.get $side)
    (f64.const 0.0) (f64.const 0.0) (f64.const 0.0)
    (f64.const 0.0)
    (call $ld_ergba (local.get $rgb) (local.get $alpha))
    (i32.const 0) (i32.const 0) (i32.const 0) (i32.const 0))
  (i32.add (local.get $index) (i32.const 1)))

(func $ld_ephase_rgb (param $k i32) (result i32)
  (if (result i32) (i32.eqz (local.get $k))
    (then (i32.const 0x00488EE0))
    (else
      (if (result i32) (i32.eq (local.get $k) (i32.const 1))
        (then (i32.const 0x0078B878))
        (else (i32.const 0x00E09848))))))

;; ld_encounter_marks() (export): pack Scene 14 endpoint marks into $MARKS (solid then thin).
;; Requires pinned trig coefficients in $ETRIG ($ENC+88 == 1); returns 0 otherwise.
;; Stores solid_count at $ENC+80, thin_count at $ENC+84, and total at $HEADL+16.
(func $ld_encounter_marks (export "ld_encounter_marks") (result i32)
  (local $idx i32)
  (local $solid i32)
  (local $side i32)
  (local $phase i32)
  (local $h i32)
  (local $curve i32)
  (local $variant i32)
  (local $i i32)
  (local $a i32)
  (local $b i32)
  (local $ep i32)
  (local $scratch i32)
  (local $rgb i32)

  (if (i32.ne (i32.load offset=88 (global.get $ENC)) (i32.const 1))
    (then
      (i32.store offset=80 (global.get $ENC) (i32.const 0))
      (i32.store offset=84 (global.get $ENC) (i32.const 0))
      (i32.store offset=16 (global.get $HEADL) (i32.const 0))
      (return (i32.const 0))))

  (drop (call $ld_encounter_samples))
  (local.set $ep (i32.load offset=0 (global.get $ENC)))

  ;; Solid stream: two backbones and six strands (15 integer-hop segments each).
  (block $s_done
    (loop $s_again
      (br_if $s_done (i32.ge_u (local.get $side) (i32.const 2)))
      (local.set $variant
        (if (result i32) (i32.eqz (local.get $side))
          (then (i32.const 0x30))
          (else (i32.const 0x20))))

      ;; Backbone rods (curve = side).
      (local.set $h (i32.const 0))
      (block $hb_done
        (loop $hb_again
          (br_if $hb_done (i32.ge_u (local.get $h) (i32.const 15)))
          (local.set $idx
            (call $ld_esegment
              (local.get $idx)
              (i32.const 8)
              (call $ld_esample_addr (local.get $side) (local.get $h))
              (call $ld_esample_addr (local.get $side) (i32.add (local.get $h) (i32.const 1)))
              (f64.const 0.014)
              (call $ld_ephase_rgb (i32.div_u (local.get $h) (i32.const 5)))
              (i32.const 255)
              (local.get $variant)))
          (local.set $h (i32.add (local.get $h) (i32.const 1)))
          (br $hb_again)))

      ;; Three strand curves per side.
      (local.set $phase (i32.const 0))
      (block $p_done
        (loop $p_again
          (br_if $p_done (i32.ge_u (local.get $phase) (i32.const 3)))
          (local.set $curve
            (i32.add
              (i32.const 2)
              (i32.add (i32.mul (local.get $side) (i32.const 3)) (local.get $phase))))
          (local.set $rgb (call $ld_ephase_rgb (local.get $phase)))
          (local.set $h (i32.const 0))
          (block $hs_done
            (loop $hs_again
              (br_if $hs_done (i32.ge_u (local.get $h) (i32.const 15)))
              (local.set $idx
                (call $ld_esegment
                  (local.get $idx)
                  (i32.const 8)
                  (call $ld_esample_addr (local.get $curve) (local.get $h))
                  (call $ld_esample_addr (local.get $curve) (i32.add (local.get $h) (i32.const 1)))
                  (f64.const 0.008)
                  (local.get $rgb)
                  (i32.const 210)
                  (local.get $variant)))
              (local.set $h (i32.add (local.get $h) (i32.const 1)))
              (br $hs_again)))
          (local.set $phase (i32.add (local.get $phase) (i32.const 1)))
          (br $p_again)))

      (local.set $side (i32.add (local.get $side) (i32.const 1)))
      (br $s_again)))

  ;; Coincident scheduled contact spheres.
  (local.set $i (i32.const 0))
  (block $c_done
    (loop $c_again
      (br_if $c_done (i32.ge_u (local.get $i) (i32.const 6)))
      (local.set $h (i32.load offset=0 (call $ld_econtact_addr (local.get $i))))
      (local.set $a (call $ld_esample_addr (i32.const 0) (local.get $h)))
      (local.set $b (call $ld_esample_addr (i32.const 1) (local.get $h)))
      (if (call $ld_ep32_equal (local.get $a) (local.get $b))
        (then
          (local.set $idx
            (call $ld_esphere
              (local.get $idx)
              (local.get $a)
              (f64.const 0.026)
              (i32.const 0x00F0D090)
              (i32.const 255)
              (i32.const 0x30)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $c_again)))

  ;; Closed phase: three illustrative copy nodes.
  (if (i32.eq (local.get $ep) (i32.const 2))
    (then
      (drop (call $ld_encounter_copy_nodes))
      (local.set $i (i32.const 0))
      (block $n_done
        (loop $n_again
          (br_if $n_done (i32.ge_u (local.get $i) (i32.const 3)))
          (local.set $idx
            (call $ld_esphere
              (local.get $idx)
              (i32.add (global.get $ERETURN) (i32.mul (local.get $i) (i32.const 24)))
              (f64.const 0.032)
              (i32.const 0x00D8D4C8)
              (i32.const 255)
              (i32.const 0x20)))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $n_again)))))

  (local.set $solid (local.get $idx))

  ;; Thin stream: Scale phase nested 3x3x3 children + parent + preview boxes.
  (if (i32.and
        (i32.eq (local.get $ep) (i32.const 3))
        (f64.gt (f64.load offset=32 (global.get $ENC)) (f64.const 0.0)))
    (then
      (local.set $scratch (i32.add (global.get $ERETURN) (i32.const 96)))
      (local.set $i (i32.const 0))
      (block $b_done
        (loop $b_again
          (br_if $b_done (i32.ge_u (local.get $i) (i32.const 27)))
          (f64.store offset=0 (local.get $scratch)
            (f64.convert_i32_s (i32.sub (i32.rem_u (local.get $i) (i32.const 3)) (i32.const 1))))
          (f64.store offset=8 (local.get $scratch)
            (f64.convert_i32_s (i32.sub (i32.rem_u (i32.div_u (local.get $i) (i32.const 3)) (i32.const 3)) (i32.const 1))))
          (f64.store offset=16 (local.get $scratch)
            (f64.convert_i32_s (i32.sub (i32.div_u (local.get $i) (i32.const 9)) (i32.const 1))))
          (local.set $idx
            (call $ld_ebox
              (local.get $idx)
              (local.get $scratch)
              (f64.const 1.0)
              (if (result i32) (i32.eq (local.get $i) (i32.const 13))
                (then (i32.const 0x00F0D090))
                (else (i32.const 0x00D8D4C8)))
              (if (result i32) (i32.eq (local.get $i) (i32.const 13))
                (then (i32.const 200))
                (else (i32.const 48)))))
          (local.set $i (i32.add (local.get $i) (i32.const 1)))
          (br $b_again)))
      (f64.store offset=0 (local.get $scratch) (f64.const 0.0))
      (f64.store offset=8 (local.get $scratch) (f64.const 0.0))
      (f64.store offset=16 (local.get $scratch) (f64.const 0.0))
      (local.set $idx
        (call $ld_ebox (local.get $idx) (local.get $scratch) (f64.const 3.0) (i32.const 0x00D8D4C8) (i32.const 96)))
      (local.set $idx
        (call $ld_ebox (local.get $idx) (local.get $scratch) (f64.const 9.0) (i32.const 0x00D8D4C8) (i32.const 24)))))

  (i32.store offset=80 (global.get $ENC) (local.get $solid))
  (i32.store offset=84 (global.get $ENC) (i32.sub (local.get $idx) (local.get $solid)))
  (i32.store offset=16 (global.get $HEADL) (local.get $idx))
  (local.get $idx))
