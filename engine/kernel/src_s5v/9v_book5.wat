;; =====================================================================================================
;; 9v_book5.wat -- tier S5v, the book of the push: five sums along the height, a step at a time.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The window's molecules stand in a box that is open upward and downward but for two soft walls. After each step
;;   of the walk this fragment goes over the molecules once and adds five numbers to its page: how hard they push
;;   by moving, how hard they push on each other, and how hard they lean on the floor, on the ceiling, and on the
;;   two by height. The host turns the five into a pressure in two ways that share no force: the walls' push, and
;;   the molecules' own sum. It writes no place and no velocity, so the walk is the bench's to the bit.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/SHEET.md (brief 19): the cube's phases stand on a sheet of published water and its flow on
;;   six typed numbers, and both are read from the walk of the kernel's own molecules. The pressure of a box of
;;   them is the sheet's first reading. The gate V2 reads this fragment, and press5v.mjs runs on it.
;;
;; THE THEOREM.
;;   A molecule's centre of mass takes no part of the force that holds its shape. With the bath, the zones and the
;;   hold off, the sum of M Z (V + (100 F/M) DT) over the molecules moves in a step by DT times the sum of M V^2 +
;;   100 Z F, V and F those that the step leaves. No force crosses an edge along the height, which has no far side
;;   that is the near one, so the sum of Z F over the molecules, less the walls' part, is the whole virial: of the
;;   pairs, and of a term of three molecules alike.
;;
;; LADDER AND STRAIGHT LINE. none: the bench's column (9i_bench5.wat) with a book beside it.
;;
;; LEAN.    none.
;;
;; SPEC.    briefs/SHEET.md, B1 and B2.
;; REFEREE. holon-kernel-ref/src/water5/press.rs, `Mirror::v_steps`, `v_reset`, `v_sum`, `v_count`, `v_digest`.
;;          Bit for bit.
;;
;; MEMORY IT OWNS. One page past the last page of the law's module. Its address is the one global below, and
;;   build_s5v.sh writes there the end of the memory of the law that it stages: 0x56B0000 on S5y's 1,387 pages.
;;   $VW5, the words, 112 bytes used:
;;     handed i32 @0, 1 once f_law has handed the flow its six numbers (the fork 9f_flow5.wat writes it)
;;     count i64 @8, the steps booked
;;     s0 f64 @16, the sum of M V^2/100      kJ/mol
;;     s1 f64 @24, the sum of Z (F - w)      kJ/mol
;;     s2 f64 @32, the sum of w at the floor     kJ/mol/angstrom
;;     s3 f64 @40, the sum of -w at the ceiling  kJ/mol/angstrom
;;     s4 f64 @48, the sum of Z w            kJ/mol
;;     kIce, kLiq, kVap f64 @64, @72, @80, W/m/K; cIce, cLiq, cVap f64 @88, @96, @104, J/kg/K: the flow's six
;;   Read and not written: $HEAD0's n5, floor5 and ceil5, $R5, $V5, $F5, $MTYPE5, $MOLTYPE5, $TERM5 (99_water5.wat).
;;
;; CALLS.     $k_steps (9i_bench5.wat); $m_rowc, $m_term, $m_zero, $m_fnv and the global $m_ACCEL (99_water5.wat).
;; CALLED BY. none. The fork 9f_flow5.wat reads and writes the page's words 0 and 64 to 111 by $VW5.
;; EXPORTS.   v_reset, v_steps, v_sum, v_count, v_digest, v_base.
;; CERTIFIED. pins5v.json, gate5v.mjs, plants5v.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   A step's five sums start from +0.0 and take the molecules in their order; each is then added to the page's
;;   once. A centre of mass is formed as the walls' pass forms it, so w is that pass's own push to the bit.
;;
;; CONSTANTS. 0.5, the half of the walls' two heights; 0.0. The rate of the walls is the WALL row's.
;; =====================================================================================================

;; the page of the book and of the flow's six numbers: the one number that a next law changes, and build_s5v.sh
;; writes it
(global $VW5 i32 (i32.const 0x56B0000))

;; $v_centre(p, ns, w0, w1, w2, mt) -> f64: ((w0 x0 + w1 x1) + w2 x2) / mt over the first ns of a molecule's three
;; doubles x_k at p + 16 + 24 k, the z of its sites; the sum starts from its first product.
;;   p: the molecule's row in R5 or in V5. ns: its sites, 1 to 3. w0, w1, w2, mt: its masses and their total, amu.
;; Result: the height of the centre of mass, angstrom, or its speed, angstrom a picosecond. Reads R5 or V5.
;; Must not break: the walls' pass has this order.
(func $v_centre (param $p i32) (param $ns i32) (param $w0 f64) (param $w1 f64) (param $w2 f64) (param $mt f64)
  (result f64)
  (local $s f64)
  (local.set $s (f64.mul (local.get $w0) (f64.load offset=16 (local.get $p))))
  (if (i32.gt_u (local.get $ns) (i32.const 1))
    (then (local.set $s (f64.add (local.get $s) (f64.mul (local.get $w1) (f64.load offset=40 (local.get $p)))))))
  (if (i32.gt_u (local.get $ns) (i32.const 2))
    (then (local.set $s (f64.add (local.get $s) (f64.mul (local.get $w2) (f64.load offset=64 (local.get $p)))))))
  (f64.div (local.get $s) (local.get $mt)))

;; $v_gain(at, x): the page's double at `at` gains x.
(func $v_gain (param $at i32) (param $x f64)
  (f64.store (local.get $at) (f64.add (f64.load (local.get $at)) (local.get $x))))

;; $v_book: the book after a step (SHEET.md B2; referee `Mirror::v_book`). Over the molecules in their order, with
;; Z the height of the centre of mass over the middle between the walls, V its speed, F the sum of its sites'
;; forces along z and w the walls' part of F, five sums from +0.0:
;;   s0 + ((M V) V)/100;  s1 + Z (F - w);  s2 + w past the floor;  s3 - w past the ceiling;  s4 + Z w past either.
;; Then the page's five sums gain them and its count gains one.
;; Reads n5, floor5, ceil5, the WALL row, R5, V5, F5, MTYPE5, MOLTYPE5. Writes $VW5's words 8 to 55.
;; Must not break: the heights and forces are those the step left; the walls' two tests are the pass's own.
(func $v_book
  (local $n i32) (local $m i32) (local $at i32) (local $pf i32) (local $ty i32) (local $last i32) (local $ns i32)
  (local $w0 f64) (local $w1 f64) (local $w2 f64) (local $mt f64)
  (local $kw f64) (local $lo f64) (local $hi f64) (local $mid f64)
  (local $z f64) (local $v f64) (local $f f64) (local $w f64) (local $up f64)
  (local $s0 f64) (local $s1 f64) (local $s2 f64) (local $s3 f64) (local $s4 f64)
  (local.set $n (i32.load offset=640 (global.get $HEAD0)))  ;; n5
  (local.set $lo (f64.load offset=656 (global.get $HEAD0)))  ;; floor5
  (local.set $hi (f64.load offset=664 (global.get $HEAD0)))  ;; ceil5
  (local.set $kw (f64.load offset=16 (call $m_term (i32.const 3))))  ;; the WALL row's p0
  (local.set $mid (f64.mul (f64.const 0.5) (f64.add (local.get $lo) (local.get $hi))))
  (local.set $last (i32.const -1))
  ;; one pass a molecule. A row's sites, masses and total are read where the type changes from the molecule before
  (block $done
    (loop $mol
      (br_if $done (i32.ge_u (local.get $m) (local.get $n)))
      (local.set $ty (i32.load (i32.add (global.get $MTYPE5) (i32.shl (local.get $m) (i32.const 2)))))
      (if (i32.ne (local.get $ty) (local.get $last))
        (then
          (local.set $last (local.get $ty))
          (call $m_rowc (local.get $m))
          (local.set $mt)
          (local.set $w2)
          (local.set $w1)
          (local.set $w0)
          (local.set $ns)))
      (local.set $at (i32.mul (local.get $m) (i32.const 72)))
      ;; 1. the height and the speed of the centre of mass
      (local.set $z
        (call $v_centre (i32.add (global.get $R5) (local.get $at)) (local.get $ns)
          (local.get $w0) (local.get $w1) (local.get $w2) (local.get $mt)))
      (local.set $v
        (call $v_centre (i32.add (global.get $V5) (local.get $at)) (local.get $ns)
          (local.get $w0) (local.get $w1) (local.get $w2) (local.get $mt)))
      ;; 2. the sites' forces along z, from the first
      (local.set $pf (i32.add (global.get $F5) (local.get $at)))
      (local.set $f (f64.load offset=16 (local.get $pf)))
      (if (i32.gt_u (local.get $ns) (i32.const 1))
        (then (local.set $f (f64.add (local.get $f) (f64.load offset=40 (local.get $pf))))))
      (if (i32.gt_u (local.get $ns) (i32.const 2))
        (then (local.set $f (f64.add (local.get $f) (f64.load offset=64 (local.get $pf))))))
      ;; 3. the walls' part, as the pass forms it, with its two sums and its arm
      (local.set $up (f64.sub (local.get $z) (local.get $mid)))
      (local.set $w (f64.const 0.0))
      (if (f64.lt (local.get $z) (local.get $lo))
        (then
          (local.set $w (f64.mul (local.get $kw) (f64.sub (local.get $lo) (local.get $z))))
          (local.set $s2 (f64.add (local.get $s2) (local.get $w)))
          (local.set $s4 (f64.add (local.get $s4) (f64.mul (local.get $up) (local.get $w)))))
        (else
          (if (f64.gt (local.get $z) (local.get $hi))
            (then
              (local.set $w (f64.neg (f64.mul (local.get $kw) (f64.sub (local.get $z) (local.get $hi)))))
              (local.set $s3 (f64.sub (local.get $s3) (local.get $w)))
              (local.set $s4 (f64.add (local.get $s4) (f64.mul (local.get $up) (local.get $w))))))))
      ;; 4. what its motion pushes, and what the other molecules push on it
      (local.set $s0
        (f64.add (local.get $s0)
          (f64.div (f64.mul (f64.mul (local.get $mt) (local.get $v)) (local.get $v)) (global.get $m_ACCEL))))
      (local.set $s1
        (f64.add (local.get $s1) (f64.mul (local.get $up) (f64.sub (local.get $f) (local.get $w)))))
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $mol)))
  ;; 5. the page's sums gain the step's, and the count one
  (call $v_gain (i32.add (global.get $VW5) (i32.const 16)) (local.get $s0))
  (call $v_gain (i32.add (global.get $VW5) (i32.const 24)) (local.get $s1))
  (call $v_gain (i32.add (global.get $VW5) (i32.const 32)) (local.get $s2))
  (call $v_gain (i32.add (global.get $VW5) (i32.const 40)) (local.get $s3))
  (call $v_gain (i32.add (global.get $VW5) (i32.const 48)) (local.get $s4))
  (i64.store offset=8 (global.get $VW5)
    (i64.add (i64.load offset=8 (global.get $VW5)) (i64.const 1))))  ;; count

;; v_steps(n) -> i32 (export): n steps of the bench, each booked: k_steps(1) and then $v_book, n times (SHEET.md B2;
;; referee `Mirror::v_steps`).
;;   n: the steps; none at n <= 0.
;; Result: 0, or -1 at the first step that k_steps refuses, which leaves the book as it stood. With no molecule
;; nothing is stepped and nothing booked.
;; Must not break: the book comes after the step.
(func $v_steps (export "v_steps") (param $n i32) (result i32)
  (local $i i32)
  (block $done
    (loop $step
      (br_if $done (i32.ge_s (local.get $i) (local.get $n)))
      (if (call $k_steps (i32.const 1)) (then (return (i32.const -1))))
      (if (i32.eqz (i32.load offset=640 (global.get $HEAD0))) (then (return (i32.const 0))))  ;; n5
      (call $v_book)
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $step)))
  (i32.const 0))

;; v_reset() (export): the count and the five sums are 0. The flow's six numbers stay, and so does the bench.
(func $v_reset (export "v_reset")
  (call $m_zero (i32.add (global.get $VW5) (i32.const 8)) (i32.const 48)))

;; v_sum(i) -> f64 (export): sum i of the book, 0 to 4; 0.0 for any other i.
(func $v_sum (export "v_sum") (param $i i32) (result f64)
  (if (i32.gt_u (local.get $i) (i32.const 4)) (then (return (f64.const 0.0))))
  (f64.load offset=16 (i32.add (global.get $VW5) (i32.shl (local.get $i) (i32.const 3)))))

;; v_count() -> i64 (export): the steps booked since v_reset.
(func $v_count (export "v_count") (result i64) (i64.load offset=8 (global.get $VW5)))

;; v_digest() -> i64 (export): FNV-1a 64 over the count and the five sums, 48 bytes from $VW5 + 8.
(func $v_digest (export "v_digest") (result i64)
  (call $m_fnv (i32.add (global.get $VW5) (i32.const 8)) (i32.const 48)))

;; v_base() -> i32 (export): where the page stands. A host reads the address here and types none.
(func $v_base (export "v_base") (result i32) (global.get $VW5))
