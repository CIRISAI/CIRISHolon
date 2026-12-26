;; =====================================================================================================
;; 97w_third4.wat -- tier S4w, the third of three waters at its space's limit.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Three molecules together hold a little more, or a little less, than their pairs do. The kernel solves the three,
;;   each two and each one, all in the same shapes, so that none borrows from another. It does this twice, the second
;;   time in far more shapes, and one rule says where the two answers lead.
;;
;; WHY IT EXISTS.
;;   l_third solves a third in aug-cc-pVDZ alone. The wider space moves it by 0.13 kJ/mol where one oxygen takes two
;;   bonds, and the law's map wants that shift, a triple's own (briefs/DEEP.md, parts 1 and 2). The tests are W1 to
;;   W4. Declared: the rule's 3/4, the same that $l_pair has. No measured number of water is read.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;; LEAN. KeptSpace.lean, `bond_split` and `gain_le_debt`: parts that stand in one space borrow nothing.
;;
;; SPEC.    engine/kernel/briefs/DEEP.md, B2.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs, `Lim4::wide_third`. Bit for bit.
;;
;; MEMORY IT OWNS. none. It writes l_part's twelve f64 @800 of $H4B, third @208, and the space @512, which stands
;;   again at the end. $EN4B is its scratch, seven f64.
;;
;; CALLS.     $b_refuse, $b_zero and $b_solves of 97b_wide4.wat; $l_adds of 97l_squares4.wat.
;; CALLED BY. no other fragment.
;; EXPORTS.   w_third.
;; CERTIFIED. engine/kernel/S4W_RESULTS.md; pins4w.json; gate4w.mjs, plants4w.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   In aug-cc-pVDZ the operations are $l_third's, in their order, so parts 2, 3 and 4 are its 0, 1 and 2 by bits. The
;;   correlation's third is of the seven parts' own correlations. A refused call leaves the space as it was and writes
;;   no part.
;;
;; CONSTANTS.
;;   0.75, the rule's share of the correlation's last step. The solves of a call, a byte each from the lowest up, the
;;   sides that give functions in the low half and those that give electrons in the high: 0x442211 the three alone;
;;   0x77675737472717 A, B, C, AB, AC, BC and ABC, each in the functions of all three. 288 and 296: the first solve's
;;   field and second order in $H4B, 32 bytes from a solve to the next.
;; =====================================================================================================

;; $w_third() -> i32 (export "w_third"): the three sides by second order in aug-cc-pVDZ and then in aug-cc-pVTZ,
;; whatever the space and the reach stand at, and the rule that takes the two to the limit (DEEP.md B2; referee
;; `Lim4::wide_third`). The space stands again at the end.
;; Result: 1, and l_part's numbers written: 0 the shift, the limit less the third as solved in aug-cc-pVDZ; 1 the
;; limit; 2, 3 and 4 the third, the field's and the correlation's in aug-cc-pVDZ, and 5, 6 and 7 in aug-cc-pVTZ; 0.0
;; at 8 to 11. Or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12 or 14.
;; Must not break: the limit is the wider space's field, plus the correlation there and 3/4 of its last step.
(func $w_third (export "w_third") (result i32)
  (local $h i32) (local $stood i32) (local $s i32) (local $k i32) (local $p i32) (local $ret i32)
  (local $t f64) (local $f f64) (local $c f64) (local $t1 f64) (local $f1 f64) (local $c1 f64)
  (local.set $h (global.get $H4B))
  (if (i32.or
        (i32.or (i32.eqz (i32.load offset=612 (local.get $h))) (i32.eqz (i32.load offset=616 (local.get $h))))
        (i32.eqz (i32.load offset=620 (local.get $h))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (local.set $stood (i32.load offset=512 (local.get $h)))
  (local.set $s (i32.const 1))
  ;; one pass a space
  (loop $space
    (local.set $t1 (local.get $t))
    (local.set $f1 (local.get $f))
    (local.set $c1 (local.get $c))
    (i32.store offset=512 (local.get $h) (local.get $s))
    (local.set $ret (i32.const 0))
    (if (call $b_solves (i64.const 0x442211) (i32.const 3) (i32.const 0) (i32.const 0))
      (then
        (local.set $ret
          (call $b_solves (i64.const 0x77675737472717) (i32.const 7) (i32.const 1) (i32.const 1)))))
    (if (i32.eqz (local.get $ret))
      (then
        (i32.store offset=512 (local.get $h) (local.get $stood))
        (return (i32.const 0))))
    (local.set $t (call $l_adds (i32.add (local.get $h) (i32.const 296)) (i32.const 32)))
    (local.set $f (call $l_adds (i32.add (local.get $h) (i32.const 288)) (i32.const 32)))
    ;; the seven correlations; k counts eight bytes, a level 32
    (local.set $k (i32.const 0))
    (loop $part
      (local.set $p (i32.add (local.get $h) (i32.shl (local.get $k) (i32.const 2))))
      (f64.store (i32.add (global.get $EN4B) (local.get $k))
        (f64.sub (f64.load offset=296 (local.get $p)) (f64.load offset=288 (local.get $p))))
      (br_if $part (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 56))))
    (local.set $c (call $l_adds (global.get $EN4B) (i32.const 8)))
    (br_if $space (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (i32.store offset=512 (local.get $h) (local.get $stood))
  (call $b_zero (i32.add (local.get $h) (i32.const 800)) (i32.const 96))
  (f64.store offset=808 (local.get $h)
    (f64.add (local.get $f)
      (f64.add (local.get $c) (f64.mul (f64.const 0.75) (f64.sub (local.get $c) (local.get $c1))))))  ;; the limit
  (f64.store offset=800 (local.get $h) (f64.sub (f64.load offset=808 (local.get $h)) (local.get $t1)))  ;; the shift
  (f64.store offset=816 (local.get $h) (local.get $t1))
  (f64.store offset=824 (local.get $h) (local.get $f1))
  (f64.store offset=832 (local.get $h) (local.get $c1))
  (f64.store offset=840 (local.get $h) (local.get $t))
  (f64.store offset=848 (local.get $h) (local.get $f))
  (f64.store offset=856 (local.get $h) (local.get $c))
  (f64.store offset=208 (local.get $h) (f64.load offset=808 (local.get $h)))  ;; third
  (i32.const 1))
