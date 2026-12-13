;; =====================================================================================================
;; 40_totals.wat -- tier LADDER, the totals: how much of the thing, where, in which class.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Sums over the cells of the walk. How much of the thing there is in all, how much moves left, where
;;   its middle is, and the same for each of the three classes of cells. And the share the read takes
;;   between two of the three spread forms of a thing: a third when the two are the same form.
;;
;; WHY IT EXISTS.
;;   The count is kept (G-L3); each class is a copy of the walk (G-L4); a spread form gives the read a
;;   third of it and the three thirds make the whole (G-L5). The marks' holons are drawn from these
;;   totals (50_marks.wat), and OUT carries them to the page.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rungs "the three copies" and "one read shared" (docs/ladder/). Straight line step 3 (charge in
;;   thirds) and step 6 (three copies).
;;
;; LEAN.
;;   ThirdShare.lean, `copy_holds_third`: one copy holds a third; `thirds_make_whole`: the three thirds
;;   make one. ld_share computes the share on the read's class. ForcedThree.lean, `three_copies`: the
;;   class totals here are what G-L4 reads it by.
;;
;; SPEC.    engine/kernel/SPEC_LADDER.md section 3, Totals.
;; REFEREE. engine/crates/holon-kernel-ref/src/ladder.rs, `Ladder::ld_norm`, `ld_norm_class`, `ld_left`,
;;          `ld_left_class`, `ld_mean`, `ld_mean_class`, `ld_share`, `ld_t`. Bit for bit.
;;
;; MEMORY IT OWNS.
;;   None. Reads $CELLS (20_walk.wat's layout) and header n @36, cls @32, t @8.
;;
;; CALLS.     none outside this fragment. Globals $CELLS $I0 $W $A48 $S32 $NS32.
;; CALLED BY. 50_marks.wat ($ld_write_out, the holons).
;; EXPORTS.   "ld_norm", "ld_norm_class", "ld_left", "ld_left_class", "ld_mean", "ld_mean_class",
;;            "ld_share", "ld_t".
;; CERTIFIED. engine/kernel/LADDER_RESULTS.md; gate_ladder.mjs G-L1, G-L3, G-L4, G-L5; plants_ladder.mjs
;;            P-L5.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A cell's share is its four squares summed left to right: right real, right imaginary, left real,
;;   left imaginary. Every total is one loop from cell 0 to cell n - 1 from plus zero. The mean is one
;;   loop with two sums, the weighted one first, then one divide, or plus zero when the weight is zero.
;;   A class is the cell's index mod 3; a class outside 0 to 2 holds no cell.
;;
;; CONSTANTS.
;;   3, the classes; -0.5, the cosine of a third of a turn. Selector `which`: 0 the cell's share, 1 its
;;   left-mover's share. Selector `all`: 1 every cell, 0 the cells of class k.
;; =====================================================================================================

;; $ld_d(p) -> f64: how much of the thing sits in the cell at byte address p, its four squares summed
;; (SPEC_LADDER 3, d_i; referee `Ladder::d`).
(func $ld_d (param $p i32) (result f64)
  (f64.add
    (f64.add
      (f64.add
        (f64.mul (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $p)))
        (f64.mul (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $p))))
      (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p))))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; $ld_dl(p) -> f64: how much of it moves left there, the left-mover's two squares summed
;; (referee `Ladder::left_term`).
(func $ld_dl (param $p i32) (result f64)
  (f64.add
    (f64.mul (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $p)))
    (f64.mul (f64.load offset=24 (local.get $p)) (f64.load offset=24 (local.get $p)))))

;; $ld_total(which, all, k) -> f64: a share summed over the cells, every cell or class k
;; (SPEC_LADDER 3, ld_norm, ld_norm_class, ld_left, ld_left_class).
;;   which: 0 the cell's share, 1 its left-mover's. all: 1 every cell, 0 the cells whose index mod 3 is k.
;; Reads n @36, CELLS. Sum from cell 0 to n - 1, from plus zero.
(func $ld_total (param $which i32) (param $all i32) (param $k i32) (result f64)
  (local $n i32) (local $i i32) (local $p i32) (local $s f64)
  (local.set $n (i32.load offset=36 (global.get $HEADL)))   ;; n
  (local.set $s (f64.const 0.0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (if (i32.or (local.get $all) (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $k)))
        (then
          (local.set $p (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5))))
          (if (i32.eqz (local.get $which))
            (then (local.set $s (f64.add (local.get $s) (call $ld_d (local.get $p)))))
            (else (local.set $s (f64.add (local.get $s) (call $ld_dl (local.get $p))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (local.get $s))

;; ld_norm() (export): how much of the thing there is in all (referee `Ladder::ld_norm`).
(func $ld_norm (export "ld_norm") (result f64)
  (call $ld_total (i32.const 0) (i32.const 1) (i32.const 0)))

;; ld_norm_class(k) (export): how much of it sits in class k, 0.0 outside 0 to 2 (referee
;; `Ladder::ld_norm_class`).
(func $ld_norm_class (export "ld_norm_class") (param $k i32) (result f64)
  (call $ld_total (i32.const 0) (i32.const 0) (local.get $k)))

;; ld_left() (export): how much of it moves left (referee `Ladder::ld_left`).
(func $ld_left (export "ld_left") (result f64)
  (call $ld_total (i32.const 1) (i32.const 1) (i32.const 0)))

;; ld_left_class(k) (export): how much of class k moves left (referee `Ladder::ld_left_class`).
(func $ld_left_class (export "ld_left_class") (param $k i32) (result f64)
  (call $ld_total (i32.const 1) (i32.const 0) (local.get $k)))

;; $ld_mean_of(all, k) -> f64: where the thing's middle sits, in cells: the index weighted by the
;; cell's share, over the weight (SPEC_LADDER 3, ld_mean, ld_mean_class; referee `Ladder::mean_over`).
;; One loop, two sums: the weighted sum first, then the weight. Plus zero when the weight is zero.
(func $ld_mean_of (param $all i32) (param $k i32) (result f64)
  (local $n i32) (local $i i32) (local $d f64) (local $num f64) (local $den f64)
  (local.set $n (i32.load offset=36 (global.get $HEADL)))   ;; n
  (local.set $num (f64.const 0.0))
  (local.set $den (f64.const 0.0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (if (i32.or (local.get $all) (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $k)))
        (then
          (local.set $d (call $ld_d (i32.add (global.get $CELLS) (i32.shl (local.get $i) (i32.const 5)))))
          (local.set $num (f64.add (local.get $num) (f64.mul (f64.convert_i32_s (local.get $i)) (local.get $d))))
          (local.set $den (f64.add (local.get $den) (local.get $d)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (if (result f64) (f64.eq (local.get $den) (f64.const 0.0))
    (then (f64.const 0.0))
    (else (f64.div (local.get $num) (local.get $den)))))

;; ld_mean() (export): the middle of the whole thing (referee `Ladder::ld_mean`).
(func $ld_mean (export "ld_mean") (result f64)
  (call $ld_mean_of (i32.const 1) (i32.const 0)))

;; ld_mean_class(k) (export): the middle of class k (referee `Ladder::ld_mean_class`).
(func $ld_mean_class (export "ld_mean_class") (param $k i32) (result f64)
  (call $ld_mean_of (i32.const 0) (local.get $k)))

;; $ld_phase(m, i) -> i32: which third of a turn form m holds at cell i, 0 to 2 for any m
;; (SPEC_LADDER 3, ld_share's e): the product m (i - I0), mod 3, plus 3, mod 3.
(func $ld_phase (param $m i32) (param $i i32) (result i32)
  (i32.rem_s
    (i32.add (i32.rem_s (i32.mul (local.get $m) (i32.sub (local.get $i) (global.get $I0))) (i32.const 3)) (i32.const 3))
    (i32.const 3)))

;; $ld_form_re(e) -> f64, $ld_form_im(e) -> f64: the real and imaginary parts of a spread form's
;; amplitude at phase e (SPEC_LADDER 3, starts 3 to 5).
(func $ld_form_re (param $e i32) (result f64)
  (if (result f64) (i32.eqz (local.get $e))
    (then (global.get $A48))
    (else (f64.mul (global.get $A48) (f64.const -0.5)))))
(func $ld_form_im (param $e i32) (result f64)
  (if (result f64) (i32.eqz (local.get $e))
    (then (f64.const 0.0))
    (else
      (if (result f64) (i32.eq (local.get $e) (i32.const 1))
        (then (f64.mul (global.get $A48) (global.get $S32)))
        (else (f64.mul (global.get $A48) (global.get $NS32)))))))

;; ld_share(m1, m2, part) (export): the read's share between spread forms m1 and m2 on its class
;; (SPEC_LADDER 3, ld_share; referee `Ladder::ld_share`).
;;   m1, m2: forms, any i32. part: 0 the real part, any other the imaginary part.
;; Reads cls @32. Sum over the 48 cells from I0 whose index mod 3 is cls, in order, from plus zero.
(func $ld_share (export "ld_share") (param $m1 i32) (param $m2 i32) (param $part i32) (result f64)
  (local $cls i32) (local $i i32) (local $e1 i32) (local $e2 i32) (local $s f64)
  (local $p f64) (local $q f64) (local $u f64) (local $v f64)
  (local.set $cls (i32.load offset=32 (global.get $HEADL)))   ;; cls
  (local.set $s (f64.const 0.0))
  (local.set $i (global.get $I0))
  (block $done
    (loop $again
      (br_if $done (i32.ge_s (local.get $i) (i32.add (global.get $I0) (global.get $W))))
      (if (i32.eq (i32.rem_s (local.get $i) (i32.const 3)) (local.get $cls))
        (then
          (local.set $e1 (call $ld_phase (local.get $m1) (local.get $i)))
          (local.set $e2 (call $ld_phase (local.get $m2) (local.get $i)))
          (local.set $p (call $ld_form_re (local.get $e1)))
          (local.set $q (call $ld_form_im (local.get $e1)))
          (local.set $u (call $ld_form_re (local.get $e2)))
          (local.set $v (call $ld_form_im (local.get $e2)))
          (if (i32.eqz (local.get $part))
            (then
              (local.set $s (f64.add (local.get $s)
                (f64.add (f64.mul (local.get $p) (local.get $u)) (f64.mul (local.get $q) (local.get $v))))))
            (else
              (local.set $s (f64.add (local.get $s)
                (f64.sub (f64.mul (local.get $p) (local.get $v)) (f64.mul (local.get $q) (local.get $u)))))))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $again)))
  (local.get $s))

;; ld_t() (export): frames taken since the scene's init (referee `Ladder::ld_t`).
(func $ld_t (export "ld_t") (result i64)
  (i64.load offset=8 (global.get $HEADL)))   ;; t
