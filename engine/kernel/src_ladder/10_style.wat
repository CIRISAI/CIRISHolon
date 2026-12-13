;; =====================================================================================================
;; 10_style.wat -- tier LADDER, the settings the host turns.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The few numbers a host may set between frames: how strongly the read turns a cell (its cos and
;;   sin), which class of cells it sits on, how far apart the three classes are drawn, how many marks
;;   may be written, and the sizes and colours of the drawing. And the three small clamps every fragment
;;   uses, written as comparisons so that both languages give the same bits.
;;
;; WHY IT EXISTS.
;;   The ladder page's scenes turn these between frames. The first init of either scene sets the style
;;   once (SPEC_LADDER section 2), and the gate G-L1 compares STYLE, PAINT and the header after every
;;   setter call of its 128 scripts.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung "what mass is": a read with a larger turn (b) turns more of a thing around. Straight line step 8.
;;
;; LEAN.    none (settings and clamps; no theorem is about them).
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md sections 1 (clamp01, alpha, g), 2 (the first init), 6 (STYLE,
;;          PAINT, the budget), 7 (ld_set_lanes, ld_set_cls, ld_set_a).
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs: `clamp01`, `alpha`, `Ladder::g`,
;;          `Ladder::first_init`, `Ladder::ld_style_reset`, `Ladder::ld_style`, `Ladder::ld_paint`,
;;          `Ladder::ld_set_budget`, `Ladder::ld_set_lanes`, `Ladder::ld_set_cls`, `Ladder::ld_set_a`.
;;
;; MEMORY IT OWNS.
;;   $STYLE 16 x f64 and $PAINT 8 x 4 bytes (00_memory.wat). Header: regime @0, budget_marks @20,
;;   cls @32, a @48, b @56, lanes @64.
;;
;; CALLS.     none.
;; CALLED BY. 20_walk.wat ($ld_first_init, $ld_set_a); 30_meet.wat ($ld_first_init); 50_marks.wat
;;            ($ld_clamp01, $ld_alpha, $ld_g).
;; EXPORTS.   "ld_style_reset", "ld_style", "ld_paint", "ld_set_budget", "ld_set_lanes", "ld_set_cls",
;;            "ld_set_a".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md; gate_ladder.mjs G-L1, G-L7.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The clamp is two comparisons, never the library minimum or maximum: a NaN or a negative zero gives
;;   plus zero. b is one multiply, one subtract and one square root. Integer comparisons are signed.
;;
;; CONSTANTS.
;;   STYLE defaults, slots 0 to 11: 12.0, 2.4, 3.0, 0.82, 0.18, 0.3, 0.5, 0.9, 3.4, 2.2, 0.45, 1e-7, each
;;   the f64 nearest the decimal (the decimal literal rounds to nearest, as Rust's does); slots 12 to 15
;;   are 0.0. PAINT defaults as little-endian words, red the lowest byte, alpha 255 the highest:
;;   0xFF5F7AE0 (224, 122, 95), 0xFF66B382 (130, 179, 102), 0xFFCC9B6A (106, 155, 204), 0xFF369AD4
;;   (212, 154, 54), 0xFFDFE9ED (237, 233, 223), 0xFF369AD4, 0xFFABC38F (143, 195, 171), 0xFFFFFFFF.
;;   255.0, the full byte. 8 and 2048, the bounds of the mark budget.
;; =====================================================================================================

;; $ld_clamp01(x) -> f64: x held to 0 to 1 (SPEC_LADDER 1; referee `clamp01`).
;;   x: any f64. Result: 1.0 above one, x above zero, else plus zero.
;; Must not break: the two comparisons in this order; a NaN fails both and gives plus zero.
(func $ld_clamp01 (param $x f64) (result f64)
  (if (result f64) (f64.gt (local.get $x) (f64.const 1.0))
    (then (f64.const 1.0))
    (else
      (if (result f64) (f64.gt (local.get $x) (f64.const 0.0))
        (then (local.get $x))
        (else (f64.const 0.0))))))

;; $ld_alpha(x) -> i32: a share as a byte, the clamped share times 255, truncated (SPEC_LADDER 1;
;; referee `alpha`).
(func $ld_alpha (param $x f64) (result i32)
  (i32.trunc_f64_u (f64.mul (call $ld_clamp01 (local.get $x)) (f64.const 255.0))))

;; $ld_g(d) -> f64: how strongly a cell's share is drawn, the share times GAIN, clamped (SPEC_LADDER 1;
;; referee `Ladder::g`). Reads STYLE slot 0, GAIN.
(func $ld_g (param $d f64) (result f64)
  (call $ld_clamp01 (f64.mul (local.get $d) (f64.load offset=0 (global.get $STYLE)))))

;; ld_style_reset() (export): the drawing's default sizes and colours (SPEC_LADDER 6; referee
;; `Ladder::ld_style_reset`). Writes STYLE (16 slots) and PAINT (8 slots).
(func $ld_style_reset (export "ld_style_reset")
  (f64.store offset=0   (global.get $STYLE) (f64.const 12.0))   ;; GAIN
  (f64.store offset=8   (global.get $STYLE) (f64.const 2.4))    ;; HMAX
  (f64.store offset=16  (global.get $STYLE) (f64.const 3.0))    ;; LANE
  (f64.store offset=24  (global.get $STYLE) (f64.const 0.82))   ;; CELLW
  (f64.store offset=32  (global.get $STYLE) (f64.const 0.18))   ;; COMBR
  (f64.store offset=40  (global.get $STYLE) (f64.const 0.3))    ;; FLASH0
  (f64.store offset=48  (global.get $STYLE) (f64.const 0.5))    ;; FLASH1
  (f64.store offset=56  (global.get $STYLE) (f64.const 0.9))    ;; HOLONR
  (f64.store offset=64  (global.get $STYLE) (f64.const 3.4))    ;; HOLONZ
  (f64.store offset=72  (global.get $STYLE) (f64.const 2.2))    ;; ARROW
  (f64.store offset=80  (global.get $STYLE) (f64.const 0.45))   ;; THINGR
  (f64.store offset=88  (global.get $STYLE) (f64.const 1e-7))   ;; DMIN
  (f64.store offset=96  (global.get $STYLE) (f64.const 0.0))
  (f64.store offset=104 (global.get $STYLE) (f64.const 0.0))
  (f64.store offset=112 (global.get $STYLE) (f64.const 0.0))
  (f64.store offset=120 (global.get $STYLE) (f64.const 0.0))
  (i32.store offset=0  (global.get $PAINT) (i32.const 0xFF5F7AE0))   ;; class 0
  (i32.store offset=4  (global.get $PAINT) (i32.const 0xFF66B382))   ;; class 1
  (i32.store offset=8  (global.get $PAINT) (i32.const 0xFFCC9B6A))   ;; class 2
  (i32.store offset=12 (global.get $PAINT) (i32.const 0xFF369AD4))   ;; a lone walker
  (i32.store offset=16 (global.get $PAINT) (i32.const 0xFFDFE9ED))   ;; the cells and the comb
  (i32.store offset=20 (global.get $PAINT) (i32.const 0xFF369AD4))   ;; the thing
  (i32.store offset=24 (global.get $PAINT) (i32.const 0xFFABC38F))   ;; the partner
  (i32.store offset=28 (global.get $PAINT) (i32.const 0xFFFFFFFF)))  ;; the read's line

;; $ld_first_init: what the first init of either scene does once (SPEC_LADDER 2; referee
;; `Ladder::first_init`). If regime is 0: the budget at 2048, the default style, regime 1.
;; Reads and writes header regime @0; writes budget_marks @20, STYLE, PAINT.
;; Must not break: regime is stored last.
(func $ld_first_init
  (if (i32.eqz (i32.load offset=0 (global.get $HEADL)))   ;; regime
    (then
      (i32.store offset=20 (global.get $HEADL) (i32.const 2048))   ;; budget_marks
      (call $ld_style_reset)
      (i32.store offset=0 (global.get $HEADL) (i32.const 1)))))    ;; regime

;; ld_style(slot, v) (export): one style slot (SPEC_LADDER 6; referee `Ladder::ld_style`).
;;   slot: 0 to 15, any other is ignored. v: the value.
(func $ld_style (export "ld_style") (param $slot i32) (param $v f64)
  (if (i32.and (i32.ge_s (local.get $slot) (i32.const 0)) (i32.lt_s (local.get $slot) (i32.const 16)))
    (then
      (f64.store (i32.add (global.get $STYLE) (i32.shl (local.get $slot) (i32.const 3))) (local.get $v)))))

;; ld_paint(slot, rgba) (export): one colour, its four bytes little-endian, red the lowest (SPEC_LADDER
;; 6; referee `Ladder::ld_paint`). slot: 0 to 7, any other is ignored.
(func $ld_paint (export "ld_paint") (param $slot i32) (param $rgba i32)
  (if (i32.and (i32.ge_s (local.get $slot) (i32.const 0)) (i32.lt_s (local.get $slot) (i32.const 8)))
    (then
      (i32.store (i32.add (global.get $PAINT) (i32.shl (local.get $slot) (i32.const 2))) (local.get $rgba)))))

;; ld_set_budget(m) (export): how many marks may be written, held to 8 to 2048 (SPEC_LADDER 6; referee
;; `Ladder::ld_set_budget`). Writes budget_marks @20. Signed comparisons.
(func $ld_set_budget (export "ld_set_budget") (param $m i32)
  (i32.store offset=20 (global.get $HEADL)   ;; budget_marks
    (if (result i32) (i32.lt_s (local.get $m) (i32.const 8))
      (then (i32.const 8))
      (else
        (if (result i32) (i32.gt_s (local.get $m) (i32.const 2048))
          (then (i32.const 2048))
          (else (local.get $m)))))))

;; ld_set_lanes(v) (export): how far apart the three classes are drawn, 0 to 1 (SPEC_LADDER 7; referee
;; `Ladder::ld_set_lanes`). Writes lanes @64.
(func $ld_set_lanes (export "ld_set_lanes") (param $v f64)
  (f64.store offset=64 (global.get $HEADL) (local.get $v)))   ;; lanes

;; ld_set_cls(c) (export): the class of cells the read sits on; the walk goes on from where it is
;; (SPEC_LADDER 7; referee `Ladder::ld_set_cls`). Writes cls @32.
(func $ld_set_cls (export "ld_set_cls") (param $c i32)
  (i32.store offset=32 (global.get $HEADL) (local.get $c)))   ;; cls

;; ld_set_a(a) (export): the read's cos, clamped, and its sin b (SPEC_LADDER 7; referee
;; `Ladder::ld_set_a`). a: the share of a mover that goes on as it was. b: the share that turns around.
;; Writes a @48, b @56.
(func $ld_set_a (export "ld_set_a") (param $a f64)
  (local.set $a (call $ld_clamp01 (local.get $a)))
  (f64.store offset=48 (global.get $HEADL) (local.get $a))   ;; a
  (f64.store offset=56 (global.get $HEADL)                   ;; b
    (f64.sqrt (f64.sub (f64.const 1.0) (f64.mul (local.get $a) (local.get $a))))))
