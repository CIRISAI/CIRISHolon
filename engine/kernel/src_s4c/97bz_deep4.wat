;; =====================================================================================================
;; 97bz_deep4.wat -- tier S4c, three waters with every part in the three's own shapes.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Three molecules together hold a little more, or a little less, than their pairs do. The kernel solves the three,
;;   each two and each one, all in the same shapes, so that none borrows from another. Then it lets the electrons step
;;   aside for each other two by two and three by three, as far as it is asked.
;;
;; WHY IT EXISTS.
;;   t_solve leaves each part its own functions, and what the parts then borrow is as large as what CCSD(T) adds past
;;   second order, which is the far pull's third (briefs/DEEP.md, parts 1 and 2). The tests are W1 to W5.
;;   Declared: nothing.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;; LEAN. KeptSpace.lean, `bond_split` and `gain_le_debt`: parts that stand in one space borrow nothing.
;;
;; SPEC.    engine/kernel/briefs/DEEP.md, B2.
;; REFEREE. engine/crates/holon-kernel-ref/src/wide4.rs, `Wide4::deep_third`. Bit for bit.
;;
;; MEMORY IT OWNS. none. It writes third @208 of $H4B; $b_solves writes the levels @288 and the energies @216.
;;
;; CALLS.     $b_refuse and $b_solves of 97b_wide4.wat.
;; CALLED BY. no other fragment.
;; EXPORTS.   w_solve.
;; CERTIFIED. engine/kernel/S4W_RESULTS.md; pins4w.json; gate4w.mjs, plants4w.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The three alone go first, by the mean field, for a solve of the seven starts from the densities that they leave.
;;   A refused call writes no third.
;;
;; CONSTANTS.
;;   The solves of a call, a byte each from the lowest up, the sides that give functions in the low half and those
;;   that give electrons in the high: 0x442211 the three alone; 0x77675737472717 A, B, C, AB, AC, BC and ABC, each in
;;   the functions of all three.
;; =====================================================================================================

;; $w_solve() -> i32 (export "w_solve"): the three sides alone, two by two and all together, each in the functions of
;; the three, in the space that stands and as far as b_reach says, and what the third adds (DEEP.md B2; referee
;; `Wide4::deep_third`). The three's own mean fields go first and are the start.
;; Result: 1; or 0 and a refusal of code 5 (no nucleus), 7, 11, 12 or 13. Writes level @288 and third @208.
;; Must not break: the whole less the three pairs, then plus the three alone, from the left.
(func $w_solve (export "w_solve") (result i32)
  (local $h i32)
  (local.set $h (global.get $H4B))
  (if (i32.eqz (i32.load offset=4 (local.get $h))) (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (if (i32.eqz (call $b_solves (i64.const 0x442211) (i32.const 3) (i32.const 0))) (then (return (i32.const 0))))
  (if (i32.eqz (call $b_solves (i64.const 0x77675737472717) (i32.const 7) (i32.load offset=516 (local.get $h))))
    (then (return (i32.const 0))))
  (f64.store offset=208 (local.get $h)
    (f64.add
      (f64.add
        (f64.add
          (f64.sub
            (f64.sub
              (f64.sub (f64.load offset=264 (local.get $h)) (f64.load offset=240 (local.get $h)))
              (f64.load offset=248 (local.get $h)))
            (f64.load offset=256 (local.get $h)))
          (f64.load offset=216 (local.get $h)))
        (f64.load offset=224 (local.get $h)))
      (f64.load offset=232 (local.get $h))))  ;; third
  (i32.const 1))
