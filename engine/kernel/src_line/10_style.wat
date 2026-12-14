;; =====================================================================================================
;; 10_style.wat -- tier LINE (SPEC_LINE.md), forked from tier COPIES: the clamps, the style, the paint and the budget.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The numbers a host may set for the drawing: how bright a box is for its weight, how big a box is,
;;   the colour of each copy and of the mirror, and how many marks may be written. And the clamp every
;;   fragment uses, written as comparisons so that both languages give the same bits. Forked from tier
;;   LADDER's 10_style.wat.
;;
;; WHY IT EXISTS.
;;   The page sets these between frames; G-C1 compares STYLE, PAINT and the header after every call.
;;
;; LADDER AND STRAIGHT LINE.  The scene of the three copies (copies3.rs): each copy in its colour.
;; LEAN.    none (settings of the drawing; no theorem is about them).
;; SPEC.    engine/kernel/SPEC_COPIES.md sections 1 (clamp01, alpha), 2 (the first init), 7.
;; REFEREE. engine/crates/holon-kernel-ref/src/copies.rs: `clamp01`, `alpha`, `Copies::first_init`,
;;          `cp_style_reset`, `cp_style`, `cp_paint`, `cp_set_budget`.
;;
;; MEMORY IT OWNS.  $STYLE, $PAINT. Header: regime @0, budget_marks @20.
;; CALLS.     none.
;; CALLED BY. 20_walk.wat ($cp_first_init); 40_marks.wat ($cp_alpha).
;; EXPORTS.   "cp_style_reset", "cp_style", "cp_paint", "cp_set_budget".
;; CERTIFIED. engine/kernel/COPIES_RESULTS.md; gate_copies.mjs G-C1, G-C6.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The clamp is two comparisons, never a library minimum: a NaN or a negative zero gives plus zero.
;;
;; CONSTANTS.
;;   STYLE defaults: slot 0 GAIN 1.0, slot 1 BOXW 1.0, slots 2 to 15 0.0. PAINT defaults as
;;   little-endian words, alpha 255 the highest byte: 0xFF5F7AE0 (224, 122, 95), 0xFF66B382
;;   (130, 179, 102), 0xFFCC9B6A (106, 155, 204), 0xFFFFFFFF the mirror, 0xFFDFE9ED (237, 233, 223) for
;;   slots 4 to 7. 255.0, the full byte. 8 and 41,168, the bounds of the budget.
;; =====================================================================================================

;; $cp_clamp01(x) -> f64: x held to 0 to 1, by two comparisons (SPEC_COPIES 1; referee `clamp01`).
(func $cp_clamp01 (param $x f64) (result f64)
  (if (result f64) (f64.gt (local.get $x) (f64.const 1.0))
    (then (f64.const 1.0))
    (else
      (if (result f64) (f64.gt (local.get $x) (f64.const 0.0))
        (then (local.get $x))
        (else (f64.const 0.0))))))

;; $cp_alpha(x) -> i32: a share as a byte, clamped then times 255, truncated (referee `alpha`).
(func $cp_alpha (param $x f64) (result i32)
  (i32.trunc_f64_u (f64.mul (call $cp_clamp01 (local.get $x)) (f64.const 255.0))))

;; cp_style_reset() (export): the default style and paint (SPEC_COPIES 7; referee `cp_style_reset`).
(func $cp_style_reset (export "cp_style_reset")
  (local $k i32)
  (f64.store offset=0 (global.get $STYLE) (f64.const 1.0))   ;; GAIN
  (f64.store offset=8 (global.get $STYLE) (f64.const 1.0))   ;; BOXW
  ;; slots 2 to 15 to plus zero
  (local.set $k (i32.const 2))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $k) (i32.const 16)))
      (f64.store (i32.add (global.get $STYLE) (i32.shl (local.get $k) (i32.const 3))) (f64.const 0.0))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $again)))
  (i32.store offset=0  (global.get $PAINT) (i32.const 0xFF5F7AE0))   ;; copy 0
  (i32.store offset=4  (global.get $PAINT) (i32.const 0xFF66B382))   ;; copy 1
  (i32.store offset=8  (global.get $PAINT) (i32.const 0xFFCC9B6A))   ;; copy 2
  (i32.store offset=12 (global.get $PAINT) (i32.const 0xFFFFFFFF))   ;; the mirror
  (i32.store offset=16 (global.get $PAINT) (i32.const 0xFFDFE9ED))
  (i32.store offset=20 (global.get $PAINT) (i32.const 0xFFDFE9ED))
  (i32.store offset=24 (global.get $PAINT) (i32.const 0xFFDFE9ED))
  (i32.store offset=28 (global.get $PAINT) (i32.const 0xFFDFE9ED)))

;; $cp_first_init: the first init, once: the budget at its top, the default style, regime 1
;; (SPEC_COPIES 2; referee `Copies::first_init`). Must not break: regime is stored last.
(func $cp_first_init
  (if (i32.eqz (i32.load offset=0 (global.get $HEADC)))   ;; regime
    (then
      (i32.store offset=20 (global.get $HEADC) (global.get $MAXM))   ;; budget_marks
      (call $cp_style_reset)
      (i32.store offset=0 (global.get $HEADC) (i32.const 1)))))      ;; regime

;; cp_style(slot, v) (export): one style slot; a slot outside 0 to 15 is ignored.
(func $cp_style (export "cp_style") (param $slot i32) (param $v f64)
  (if (i32.and (i32.ge_s (local.get $slot) (i32.const 0)) (i32.lt_s (local.get $slot) (i32.const 16)))
    (then (f64.store (i32.add (global.get $STYLE) (i32.shl (local.get $slot) (i32.const 3))) (local.get $v)))))

;; cp_paint(slot, rgba) (export): one colour, little-endian, red lowest; a slot outside 0 to 7 is ignored.
(func $cp_paint (export "cp_paint") (param $slot i32) (param $rgba i32)
  (if (i32.and (i32.ge_s (local.get $slot) (i32.const 0)) (i32.lt_s (local.get $slot) (i32.const 8)))
    (then (i32.store (i32.add (global.get $PAINT) (i32.shl (local.get $slot) (i32.const 2))) (local.get $rgba)))))

;; cp_set_budget(m) (export): how many marks may be written, held to 8 to 41,168 (signed comparisons).
(func $cp_set_budget (export "cp_set_budget") (param $m i32)
  (i32.store offset=20 (global.get $HEADC)   ;; budget_marks
    (if (result i32) (i32.lt_s (local.get $m) (i32.const 8))
      (then (i32.const 8))
      (else
        (if (result i32) (i32.gt_s (local.get $m) (global.get $MAXM))
          (then (global.get $MAXM))
          (else (local.get $m)))))))
