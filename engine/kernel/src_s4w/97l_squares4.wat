;; =====================================================================================================
;; 97l_squares4.wat -- tier S4w, the repulsion as a sum of squares.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Every two shapes push on every other two, and that is a number for each four of them: far too many to keep. But
;;   the push is a sum of squares. The kernel takes the two shapes that push hardest on themselves, forms their one
;;   column of pushes, takes its square off all the rest, and goes on until no two shapes have more than a trifle
;;   left. A thousand columns then stand for all of it. They belong to the shapes alone, so they are formed once and
;;   serve every molecule that is solved in those shapes.
;;
;; WHAT DIFFERS FROM S4L'S TEXT (src_s4l/97l_squares4.wat).
;;   One number: the bytes of a row of $FORE4L, 16,384 where S4l has 12,288, for a set of functions has up to 2,048
;;   columns. $w_third stands behind this text, in 97w_third4.wat.
;;
;; WHY IT EXISTS.
;;   Three waters have 38,226 pairs of functions in aug-cc-pVTZ, and 7,626 in aug-cc-pVDZ. Their columns are some
;;   1,550 and 740. By them a third is solved in both spaces with its seven parts in the three's own functions
;;   (briefs/DEEP.md, B2), and a pair both ways, as in S4l (briefs/LIMIT.md, B2, B4 and B5). The tests are W1 to W4.
;;   Declared: the rule's 3/4, for the correlation in the pair's functions. No measured number of water is read.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;;
;; LEAN.
;;   Squares.lean, `rest_push`: what is left when a column's square is taken off is a push again, which is a pass of
;;   $l_lay_squares; `rest_small`: what is left between any two pairs of functions is no more than the most that is
;;   left of one with itself, which is the bar that ends it.
;;
;; SPEC.    engine/kernel/briefs/LIMIT.md, B2, B4 and B5; engine/kernel/briefs/DEEP.md, B1, for the sizes.
;; REFEREE. engine/crates/holon-kernel-ref/src/lim4.rs, `Lim4` at this tier's limits; each function below names its
;;          own. Bit for bit.
;;
;; MEMORY IT OWNS. The regions of 00_memory.wat whose names end in 4L, and of $H4B l_part's twelve f64 @800, the
;;   columns kept @896 and the members looked at @900, and those two as l_squares reads them @912 @916.
;;   Read but owned by 97b_wide4.wat: $BL4B, $MAP4B, $ACC4B, $D4B, $DP4B, $CORE4B, $ORB4B, $EPS4B. Written: $FOCK4B;
;;   $A4B, $PC4B, $PH4B, $PQ4B, $LINE4B and $EN4B are its scratch.
;;
;; CALLS.     $b_refuse, $b_zero, $b_copy, $b_row, $b_panel, $b_product, $b_meet and $b_solves of 97b_wide4.wat.
;; CALLED BY. 97b_wide4.wat takes $l_lay_squares, $l_lay_fock, $l_lay_sum, $l_keep_push, $l_second and $l_adds;
;;            97w_third4.wat takes $l_adds.
;; EXPORTS.   l_pair, l_third, l_part, l_squares.
;; CERTIFIED. engine/kernel/S4W_RESULTS.md; pins4w.json, pins4l.json; gate4w.mjs, plants4w.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every sum stands in the referee's order; a loop here goes over the memory in blocks, and no number's own sum
;;   changes its order by that. Columns are taken off and added one after another in rising order. A refused call
;;   writes no reading but the refusal.
;;
;; CONSTANTS.
;;   $l_BAR = 2^-17 = 7.62939453125e-6 hartree, the most that a pair of functions keeps with itself. 0.01,
;;   0x1.47ae147ae147bp-7, the share of the largest number down to which its pair of shells gives columns. 0x1p-46 =
;;   1.4e-14, the least number that gives the density's factor a column. 0.75, the rule's share of the correlation's
;;   last step. $l_CUBE = 0x1.af286bca1af28p-2 = 0.42105263157894735 = 8/19 = 2^3 / (3^3 - 2^3), the cube rule's.
;;   Bytes. 400 = 50 f64, a row of $SIFT4L and of $BACK4L. 16,384 = 2,048 x 8, a row of $FORE4L. 2,048, the stretch of
;;   a column that $l_add takes at once. 24 columns go to one product of the exchange.
;; =====================================================================================================

(global $l_BAR  f64 (f64.const 0x1p-17))
(global $l_CUBE f64 (f64.const 0x1.af286bca1af28p-2))

;; ---------------------------------------------------------------------------------------------
;; LIMIT.md B4: the columns

;; $l_add(l, nk, w, f, y, many): rows of y, each plus a sum of the columns: y(p) += f(p, 0) L_0, then f(p, 1) L_1 and
;; so on (LIMIT.md B4; referee `take`, whose weights stand here with their sign turned, and the lines of `lay_fock`
;; that add a column).
;;   l: the first column's address, nk of them, w bytes from one to the next, w a multiple of 16. f: the weights,
;;   16,384 bytes from a row to the next. y: the first row, w bytes from one to the next; no row is a column. many:
;;   the rows, 1 at the least.
;; Must not break: a number of y takes the columns one after another in rising order.
(func $l_add (param $l i32) (param $nk i32) (param $w i32) (param $f i32) (param $y i32) (param $many i32)
  (local $o i32) (local $len i32) (local $k i32) (local $p i32) (local $fp i32) (local $yp i32) (local $end i32)
  (local $l0 i32) (local $l1 i32) (local $l2 i32) (local $l3 i32) (local $a i32) (local $b i32) (local $c i32)
  (local $d i32) (local $u i32) (local $g0 v128) (local $g1 v128) (local $g2 v128) (local $g3 v128)
  ;; one pass a stretch of the triangle
  (loop $stretch
    (local.set $len
      (select (i32.const 2048) (i32.sub (local.get $w) (local.get $o))
        (i32.gt_u (i32.sub (local.get $w) (local.get $o)) (i32.const 2048))))
    (local.set $k (i32.const 0))
    (local.set $l0 (i32.add (local.get $l) (local.get $o)))
    ;; one pass four columns, inside it one a row
    (block $few (loop $four
      (br_if $few (i32.gt_u (i32.add (local.get $k) (i32.const 4)) (local.get $nk)))
      (local.set $l1 (i32.add (local.get $l0) (local.get $w)))
      (local.set $l2 (i32.add (local.get $l1) (local.get $w)))
      (local.set $l3 (i32.add (local.get $l2) (local.get $w)))
      (local.set $fp (i32.add (local.get $f) (i32.shl (local.get $k) (i32.const 3))))
      (local.set $yp (i32.add (local.get $y) (local.get $o)))
      (local.set $p (local.get $many))
      (loop $row
        (local.set $g0 (v128.load64_splat offset=0 (local.get $fp)))
        (local.set $g1 (v128.load64_splat offset=8 (local.get $fp)))
        (local.set $g2 (v128.load64_splat offset=16 (local.get $fp)))
        (local.set $g3 (v128.load64_splat offset=24 (local.get $fp)))
        (local.set $a (local.get $l0))
        (local.set $b (local.get $l1))
        (local.set $c (local.get $l2))
        (local.set $d (local.get $l3))
        (local.set $u (local.get $yp))
        (local.set $end (i32.add (local.get $u) (local.get $len)))
        ;; one pass two numbers
        (loop $next
          (v128.store (local.get $u)
            (f64x2.add
              (f64x2.add
                (f64x2.add
                  (f64x2.add (v128.load (local.get $u)) (f64x2.mul (local.get $g0) (v128.load (local.get $a))))
                  (f64x2.mul (local.get $g1) (v128.load (local.get $b))))
                (f64x2.mul (local.get $g2) (v128.load (local.get $c))))
              (f64x2.mul (local.get $g3) (v128.load (local.get $d)))))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (local.set $b (i32.add (local.get $b) (i32.const 16)))
          (local.set $c (i32.add (local.get $c) (i32.const 16)))
          (local.set $d (i32.add (local.get $d) (i32.const 16)))
          (br_if $next (i32.lt_u (local.tee $u (i32.add (local.get $u) (i32.const 16))) (local.get $end))))
        (local.set $fp (i32.add (local.get $fp) (i32.const 16384)))
        (local.set $yp (i32.add (local.get $yp) (local.get $w)))
        (br_if $row (local.tee $p (i32.sub (local.get $p) (i32.const 1)))))
      (local.set $l0 (i32.add (local.get $l3) (local.get $w)))
      (local.set $k (i32.add (local.get $k) (i32.const 4)))
      (br $four)))
    ;; the columns that are left, one a pass
    (block $done (loop $one
      (br_if $done (i32.ge_u (local.get $k) (local.get $nk)))
      (local.set $fp (i32.add (local.get $f) (i32.shl (local.get $k) (i32.const 3))))
      (local.set $yp (i32.add (local.get $y) (local.get $o)))
      (local.set $p (local.get $many))
      (loop $row
        (local.set $g0 (v128.load64_splat (local.get $fp)))
        (local.set $a (local.get $l0))
        (local.set $u (local.get $yp))
        (local.set $end (i32.add (local.get $u) (local.get $len)))
        (loop $next
          (v128.store (local.get $u)
            (f64x2.add (v128.load (local.get $u)) (f64x2.mul (local.get $g0) (v128.load (local.get $a)))))
          (local.set $a (i32.add (local.get $a) (i32.const 16)))
          (br_if $next (i32.lt_u (local.tee $u (i32.add (local.get $u) (i32.const 16))) (local.get $end))))
        (local.set $fp (i32.add (local.get $fp) (i32.const 16384)))
        (local.set $yp (i32.add (local.get $yp) (local.get $w)))
        (br_if $row (local.tee $p (i32.sub (local.get $p) (i32.const 1)))))
      (local.set $l0 (i32.add (local.get $l0) (local.get $w)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $one)))
    (br_if $stretch (i32.lt_u (local.tee $o (i32.add (local.get $o) (local.get $len))) (local.get $w)))))

;; $l_lay_list(bl) -> i32: the functions of a pair of shells, as $b_meet takes them: where each one's coefficients and
;; places start in its kind.
;;   bl: a row of $BL4B. Result: how many, 1 to 49. Writes $LIST4L, its last field sixteen times the function alone.
(func $l_lay_list (param $bl i32) (result i32)
  (local $kind i32) (local $count i32) (local $f i32) (local $many i32) (local $n i32) (local $at i32) (local $to i32)
  (local.set $kind (i32.load offset=0 (local.get $bl)))
  (local.set $many (i32.load offset=8 (local.get $kind)))
  (local.set $count
    (i32.add (i32.add (global.get $TAB4B) (i32.const 0x5870)) (i32.load offset=16 (local.get $kind))))
  (local.set $to (global.get $LIST4L))
  ;; one pass a function
  (loop $function
    (local.set $n (i32.load8_u (i32.add (local.get $count) (local.get $f))))
    (i32.store offset=0 (local.get $to) (local.get $n))
    (i32.store offset=4 (local.get $to) (i32.shl (local.get $at) (i32.const 4)))
    (i32.store offset=8 (local.get $to) (local.get $at))
    (i32.store offset=12 (local.get $to) (i32.shl (local.get $f) (i32.const 4)))
    (local.set $at (i32.add (local.get $at) (local.get $n)))
    (local.set $to (i32.add (local.get $to) (i32.const 16)))
    (br_if $function (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $many))))
  (local.get $many))

;; $l_lay_rest(): what each pair of functions has with itself before a square is taken off (LIMIT.md B4; referee: the
;; first loop of `Lim4::lay_squares`).
;; Writes $DIAG4L, w f64, 0 at a padding place; $LIST4L is its scratch.
;; Must not break: a block's functions from the last to the first, for where two have one place the first one stands.
(func $l_lay_rest
  (local $bl i32) (local $end i32) (local $map i32) (local $many i32) (local $lane i32) (local $f i32)
  (call $b_zero (global.get $DIAG4L) (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $bl (global.get $BL4B))
  (local.set $map (global.get $MAP4B))
  (local.set $end (i32.add (local.get $bl) (i32.shl (i32.load offset=680 (global.get $H4B)) (i32.const 5))))
  ;; one pass a block, inside it one a pair of shells, inside that one a function
  (loop $block
    (local.set $many (call $l_lay_list (local.get $bl)))
    (local.set $lane (i32.const 0))
    (loop $pair
      (if (i32.ne
            (i32.load offset=16 (i32.add (local.get $bl) (i32.shl (local.get $lane) (i32.const 2))))
            (i32.const -1))
        (then
          (call $b_meet (local.get $bl) (local.get $lane) (local.get $bl) (global.get $LIST4L) (local.get $many))
          (local.set $f (local.get $many))
          (loop $function
            (local.set $f (i32.sub (local.get $f) (i32.const 1)))
            (f64.store
              (i32.add (global.get $DIAG4L)
                (i32.shl
                  (i32.load
                    (i32.add (local.get $map)
                      (i32.add (i32.shl (local.get $f) (i32.const 3)) (i32.shl (local.get $lane) (i32.const 2)))))
                  (i32.const 3)))
              (f64.load
                (i32.add (global.get $ACC4B)
                  (i32.add
                    (i32.shl (i32.mul (local.get $f) (i32.add (local.get $many) (i32.const 1))) (i32.const 4))
                    (i32.shl (local.get $lane) (i32.const 3))))))
            (br_if $function (local.get $f)))))
      (br_if $pair (i32.lt_u (local.tee $lane (i32.add (local.get $lane) (i32.const 1))) (i32.const 2))))
    (local.set $map (i32.add (local.get $map) (i32.const 392)))
    (br_if $block (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $end)))))

;; $l_pick(nk, nc, low) -> i32: which members of a pair of shells give a column, and in which order: what is left of
;; their own block is taken off square by square, the largest first (LIMIT.md B4; referee: the lines of
;; `Lim4::lay_squares` that end in `pick`).
;;   nk: the columns that stand. nc: the members, $LIST4L. low: what a member's own number has to be over.
;; Result: how many are picked, their rows of $LIST4L in $PICK4L.
;; Reads $SIFT4L, the members' integrals; $LEFT4L, their diagonal; $BACK4L, the columns at their places. Writes the
;; three and in $FORE4L, a row a picked one, its numbers in the columns, their sign turned. $LINE4B is its scratch.
;; Must not break: the columns taken off in rising order; the first of two equal numbers is picked first.
(func $l_pick (param $nk i32) (param $nc i32) (param $low f64) (result i32)
  (local $k i32) (local $c i32) (local $e i32) (local $wide i32) (local $back i32) (local $sift i32) (local $np i32)
  (local $b i32) (local $row i32) (local $fore i32) (local $x v128) (local $most f64) (local $v f64)
  ;; from here on nc counts eight bytes; a row of the block runs to an even length
  (local.set $nc (i32.shl (local.get $nc) (i32.const 3)))
  (local.set $wide (i32.and (i32.add (local.get $nc) (i32.const 15)) (i32.const -16)))
  (local.set $back (global.get $BACK4L))
  ;; one pass a column, inside it one a member, inside that one two members
  (block $done (loop $column
    (br_if $done (i32.ge_u (local.get $k) (local.get $nk)))
    (local.set $sift (global.get $SIFT4L))
    (local.set $c (i32.const 0))
    (loop $member
      (local.set $x (v128.load64_splat (i32.add (local.get $back) (local.get $c))))
      (local.set $e (i32.const 0))
      (loop $next
        (v128.store (i32.add (local.get $sift) (local.get $e))
          (f64x2.sub (v128.load (i32.add (local.get $sift) (local.get $e)))
            (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $back) (local.get $e))))))
        (br_if $next (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 16))) (local.get $wide))))
      (local.set $sift (i32.add (local.get $sift) (i32.const 400)))
      (br_if $member (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (local.get $nc))))
    (local.set $back (i32.add (local.get $back) (i32.const 400)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $column)))
  (local.set $fore (global.get $FORE4L))
  ;; one pass a picked member
  (loop $pick
    (local.set $most (local.get $low))
    (local.set $b (i32.const -1))
    (local.set $c (i32.const 0))
    (loop $seek
      (local.set $v (f64.load (i32.add (global.get $LEFT4L) (local.get $c))))
      (if (f64.gt (local.get $v) (local.get $most))
        (then
          (local.set $most (local.get $v))
          (local.set $b (local.get $c))))
      (br_if $seek (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (local.get $nc))))
    (if (i32.eq (local.get $b) (i32.const -1)) (then (return (local.get $np))))
    ;; b counts eight bytes, a row of the lists 16
    (v128.store (i32.add (global.get $PICK4L) (i32.shl (local.get $np) (i32.const 4)))
      (v128.load (i32.add (global.get $LIST4L) (i32.shl (local.get $b) (i32.const 1)))))
    (local.set $np (i32.add (local.get $np) (i32.const 1)))
    ;; its numbers in the columns
    (local.set $back (i32.add (global.get $BACK4L) (local.get $b)))
    (local.set $k (i32.const 0))
    (block $done (loop $weight
      (br_if $done (i32.ge_u (local.get $k) (local.get $nk)))
      (f64.store (i32.add (local.get $fore) (i32.shl (local.get $k) (i32.const 3)))
        (f64.neg (f64.load (local.get $back))))
      (local.set $back (i32.add (local.get $back) (i32.const 400)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $weight)))
    (local.set $fore (i32.add (local.get $fore) (i32.const 16384)))
    ;; a picked member is marked by a number under 0
    (f64.store (i32.add (global.get $LEFT4L) (local.get $b)) (f64.const -1.0))
    ;; its row over its root
    (local.set $x (f64x2.splat (f64.div (f64.const 1.0) (f64.sqrt (local.get $most)))))
    (local.set $row (i32.add (global.get $SIFT4L) (i32.mul (local.get $b) (i32.const 50))))
    (local.set $e (i32.const 0))
    (loop $scale
      (v128.store (i32.add (global.get $LINE4B) (local.get $e))
        (f64x2.mul (v128.load (i32.add (local.get $row) (local.get $e))) (local.get $x)))
      (br_if $scale (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 16))) (local.get $wide))))
    ;; its square off the members that are left
    (local.set $c (i32.const 0))
    (loop $member
      (local.set $v (f64.load (i32.add (global.get $LEFT4L) (local.get $c))))
      (if (f64.ge (local.get $v) (f64.const 0.0))
        (then
          (local.set $most (f64.load (i32.add (global.get $LINE4B) (local.get $c))))
          (local.set $v (f64.sub (local.get $v) (f64.mul (local.get $most) (local.get $most))))
          (f64.store (i32.add (global.get $LEFT4L) (local.get $c))
            (select (local.get $v) (f64.const 0.0) (f64.gt (local.get $v) (f64.const 0.0))))
          (local.set $x (f64x2.splat (local.get $most)))
          (local.set $sift (i32.add (global.get $SIFT4L) (i32.mul (local.get $c) (i32.const 50))))
          (local.set $e (i32.const 0))
          (loop $next
            (v128.store (i32.add (local.get $sift) (local.get $e))
              (f64x2.sub (v128.load (i32.add (local.get $sift) (local.get $e)))
                (f64x2.mul (local.get $x) (v128.load (i32.add (global.get $LINE4B) (local.get $e))))))
            (br_if $next (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 16))) (local.get $wide))))))
      (br_if $member (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (local.get $nc))))
    (br $pick))
  (unreachable))

;; $l_lay_columns(bl, lane, to, np, w): the picked columns as the integrals have them (LIMIT.md B4; referee: the lines
;; of `Lim4::lay_squares` that `meet` fills).
;;   bl, lane: the pair of shells. to: the first column's address, w bytes a column. np: how many, $PICK4L.
;; Must not break: the blocks and their functions in rising order, the first lane before the second: where two numbers
;; have one place, the last one written stands; the padding places are 0.
(func $l_lay_columns (param $bl i32) (param $lane i32) (param $to i32) (param $np i32) (param $w i32)
  (local $bj i32) (local $end i32) (local $map i32) (local $mend i32) (local $wide i32) (local $m i32) (local $v i32)
  (local $p i32) (local $y i32) (local $k i32) (local $i i32) (local $n i32)
  (local.set $bj (global.get $BL4B))
  (local.set $map (global.get $MAP4B))
  (local.set $end (i32.add (local.get $bj) (i32.shl (i32.load offset=680 (global.get $H4B)) (i32.const 5))))
  ;; one pass a block, inside it one a column, inside that one a function of the block
  (loop $block
    (call $b_meet (local.get $bl) (local.get $lane) (local.get $bj) (global.get $PICK4L) (local.get $np))
    (local.set $mend
      (i32.add (local.get $map) (i32.shl (i32.load offset=8 (i32.load offset=0 (local.get $bj))) (i32.const 3))))
    (local.set $v (global.get $ACC4B))
    (local.set $y (local.get $to))
    (local.set $p (local.get $np))
    (loop $column
      (local.set $m (local.get $map))
      (loop $function
        (f64.store (i32.add (local.get $y) (i32.shl (i32.load offset=0 (local.get $m)) (i32.const 3)))
          (f64.load offset=0 (local.get $v)))
        (local.set $k (i32.load offset=4 (local.get $m)))
        (if (i32.ne (local.get $k) (i32.const -1))
          (then
            (f64.store (i32.add (local.get $y) (i32.shl (local.get $k) (i32.const 3)))
              (f64.load offset=8 (local.get $v)))))
        (local.set $v (i32.add (local.get $v) (i32.const 16)))
        (br_if $function (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 8))) (local.get $mend))))
      (local.set $y (i32.add (local.get $y) (local.get $w)))
      (br_if $column (local.tee $p (i32.sub (local.get $p) (i32.const 1)))))
    (local.set $map (i32.add (local.get $map) (i32.const 392)))
    (br_if $block (i32.lt_u (local.tee $bj (i32.add (local.get $bj) (i32.const 32))) (local.get $end))))
  ;; the place after (i, i) where i is even, one pass a column, inside it one an even row
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (loop $column
    (local.set $i (i32.const 0))
    (loop $even
      (f64.store offset=8
        (i32.add (local.get $to) (i32.shl (i32.add (call $b_row (local.get $i)) (local.get $i)) (i32.const 3)))
        (f64.const 0.0))
      (br_if $even (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 2))) (local.get $n))))
    (local.set $to (i32.add (local.get $to) (local.get $w)))
    (br_if $column (local.tee $np (i32.sub (local.get $np) (i32.const 1))))))

;; $l_square(y, w, m): a column over the root of its own number, and its square off what is left (LIMIT.md B4;
;; referee: the last loop of `Lim4::lay_squares`).
;;   y: the column, less every one before it. w: its bytes. m: the bytes to its own place.
;; Writes the column and $DIAG4L, never under 0, its own place 0.
(func $l_square (param $y i32) (param $w i32) (param $m i32)
  (local $o i32) (local $s v128) (local $v v128) (local $d v128)
  (local.set $s
    (f64x2.splat
      (f64.div (f64.const 1.0) (f64.sqrt (f64.load (i32.add (global.get $DIAG4L) (local.get $m)))))))
  ;; one pass two numbers
  (loop $next
    (local.set $v (f64x2.mul (v128.load (i32.add (local.get $y) (local.get $o))) (local.get $s)))
    (v128.store (i32.add (local.get $y) (local.get $o)) (local.get $v))
    (local.set $d
      (f64x2.sub (v128.load (i32.add (global.get $DIAG4L) (local.get $o)))
        (f64x2.mul (local.get $v) (local.get $v))))
    (v128.store (i32.add (global.get $DIAG4L) (local.get $o))
      (v128.and (local.get $d) (f64x2.gt (local.get $d) (v128.const i64x2 0 0))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $w))))
  (f64.store (i32.add (global.get $DIAG4L) (local.get $m)) (f64.const 0.0)))

;; $l_lay_squares() -> i32: stage 3, the repulsion's columns: (ij|kl) is the sum over them of a column's (ij) by its
;; (kl) (LIMIT.md B4; referee `Lim4::lay_squares`).
;; Result: 0; or 14 past 2,048 columns.
;; Reads $BL4B, $MAP4B and what $b_meet reads. Writes $COL4L, the columns kept @896 and the members looked at @900,
;; and every region of a name in 4L that is scratch of the columns.
;; Must not break: the pair of shells with the largest number that is left, the first where two are equal; its members
;; over the larger of the bar and a hundredth of it, each place once; the picked columns less every one that stands,
;; in rising order, and one after another over their roots.
(func $l_lay_squares (result i32)
  (local $w i32) (local $nk i32) (local $bl i32) (local $end i32) (local $map i32) (local $m i32) (local $mend i32)
  (local $lane i32) (local $at i32) (local $lane0 i32) (local $map0 i32) (local $nc i32) (local $k i32) (local $c i32)
  (local $f i32) (local $many i32) (local $np i32) (local $to i32) (local $from i32) (local $p i32) (local $q i32)
  (local $fore i32) (local $most f64) (local $low f64) (local $v f64)
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $end (i32.add (global.get $BL4B) (i32.shl (i32.load offset=680 (global.get $H4B)) (i32.const 5))))
  (i64.store offset=896 (global.get $H4B) (i64.const 0))  ;; no column, no member
  (call $l_lay_rest)
  ;; one pass a pair of shells
  (loop $take
    ;; the largest that is left
    (local.set $most (f64.const 0.0))
    (local.set $bl (global.get $BL4B))
    (local.set $map (global.get $MAP4B))
    (loop $block
      (local.set $lane (i32.const 0))
      (loop $pair
        (if (i32.ne
              (i32.load offset=16 (i32.add (local.get $bl) (i32.shl (local.get $lane) (i32.const 2))))
              (i32.const -1))
          (then
            (local.set $m (i32.add (local.get $map) (i32.shl (local.get $lane) (i32.const 2))))
            (local.set $mend
              (i32.add (local.get $m)
                (i32.shl (i32.load offset=8 (i32.load offset=0 (local.get $bl))) (i32.const 3))))
            (loop $function
              (local.set $v
                (f64.load (i32.add (global.get $DIAG4L) (i32.shl (i32.load (local.get $m)) (i32.const 3)))))
              (if (f64.gt (local.get $v) (local.get $most))
                (then
                  (local.set $most (local.get $v))
                  (local.set $at (local.get $bl))
                  (local.set $lane0 (local.get $lane))
                  (local.set $map0 (i32.add (local.get $map) (i32.shl (local.get $lane) (i32.const 2))))))
              (br_if $function (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 8))) (local.get $mend))))))
        (br_if $pair (i32.lt_u (local.tee $lane (i32.add (local.get $lane) (i32.const 1))) (i32.const 2))))
      (local.set $map (i32.add (local.get $map) (i32.const 392)))
      (br_if $block (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $end))))
    (if (i32.eqz (f64.gt (local.get $most) (global.get $l_BAR))) (then (return (i32.const 0))))
    (local.set $v (f64.mul (local.get $most) (f64.const 0x1.47ae147ae147bp-7)))
    (local.set $low (select (global.get $l_BAR) (local.get $v) (f64.gt (global.get $l_BAR) (local.get $v))))
    ;; the members over it, moved to the front of the list, each with its place and its number
    (local.set $many (call $l_lay_list (local.get $at)))
    (local.set $nc (i32.const 0))
    (local.set $f (i32.const 0))
    (loop $function
      (local.set $m
        (i32.load (i32.add (local.get $map0) (i32.shl (local.get $f) (i32.const 3)))))
      (local.set $v (f64.load (i32.add (global.get $DIAG4L) (i32.shl (local.get $m) (i32.const 3)))))
      (block $pass
        (br_if $pass (i32.eqz (f64.gt (local.get $v) (local.get $low))))
        ;; a place that stands in the list is passed over
        (local.set $to (global.get $LIST4L))
        (local.set $from (i32.add (local.get $to) (i32.shl (local.get $nc) (i32.const 4))))
        (block $new (loop $before
          (br_if $new (i32.ge_u (local.get $to) (local.get $from)))
          (br_if $pass (i32.eq (i32.load16_u offset=14 (local.get $to)) (local.get $m)))
          (local.set $to (i32.add (local.get $to) (i32.const 16)))
          (br $before)))
        (v128.store (local.get $to)
          (v128.load (i32.add (global.get $LIST4L) (i32.shl (local.get $f) (i32.const 4)))))
        (i32.store16 offset=14 (local.get $to) (local.get $m))
        (f64.store (i32.add (global.get $LEFT4L) (i32.shl (local.get $nc) (i32.const 3))) (local.get $v))
        (local.set $nc (i32.add (local.get $nc) (i32.const 1))))
      (br_if $function (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $many))))
    (i32.store offset=900 (global.get $H4B)
      (i32.add (i32.load offset=900 (global.get $H4B)) (local.get $nc)))  ;; the members looked at
    ;; the columns at the members' places, one pass a column
    (local.set $to (global.get $BACK4L))
    (local.set $from (global.get $COL4L))
    (local.set $k (i32.const 0))
    (block $done (loop $column
      (br_if $done (i32.ge_u (local.get $k) (local.get $nk)))
      (local.set $c (i32.const 0))
      (loop $member
        (f64.store (i32.add (local.get $to) (i32.shl (local.get $c) (i32.const 3)))
          (f64.load
            (i32.add (local.get $from)
              (i32.shl
                (i32.load16_u offset=14 (i32.add (global.get $LIST4L) (i32.shl (local.get $c) (i32.const 4))))
                (i32.const 3)))))
        (br_if $member (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $nc))))
      (local.set $to (i32.add (local.get $to) (i32.const 400)))
      (local.set $from (i32.add (local.get $from) (local.get $w)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $column)))
    ;; the members with each other
    (call $b_meet (local.get $at) (local.get $lane0) (local.get $at) (global.get $LIST4L) (local.get $nc))
    (local.set $from (i32.add (global.get $ACC4B) (i32.shl (local.get $lane0) (i32.const 3))))
    (local.set $to (global.get $SIFT4L))
    (local.set $c (i32.const 0))
    (loop $row
      (local.set $k (i32.const 0))
      (loop $member
        (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 3)))
          (f64.load
            (i32.add (local.get $from)
              (i32.load16_u offset=12 (i32.add (global.get $LIST4L) (i32.shl (local.get $k) (i32.const 4)))))))
        (br_if $member (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $nc))))
      (local.set $from (i32.add (local.get $from) (i32.shl (local.get $many) (i32.const 4))))
      (local.set $to (i32.add (local.get $to) (i32.const 400)))
      (br_if $row (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $nc))))
    (local.set $np (call $l_pick (local.get $nk) (local.get $nc) (local.get $low)))
    (if (i32.gt_u (i32.add (local.get $nk) (local.get $np)) (global.get $COLLIM4L)) (then (return (i32.const 14))))
    ;; the picked columns, less every one that stands
    (local.set $to (i32.add (global.get $COL4L) (i32.mul (local.get $nk) (local.get $w))))
    (call $l_lay_columns (local.get $at) (local.get $lane0) (local.get $to) (local.get $np) (local.get $w))
    (call $l_add (global.get $COL4L) (local.get $nk) (local.get $w) (global.get $FORE4L) (local.get $to)
      (local.get $np))
    ;; one after another: less the picked before it, then over its root
    (local.set $from (local.get $to))
    (local.set $p (i32.const 0))
    (loop $each
      (local.set $m
        (i32.shl
          (i32.load16_u offset=14 (i32.add (global.get $PICK4L) (i32.shl (local.get $p) (i32.const 4))))
          (i32.const 3)))
      (local.set $fore (global.get $FORE4L))
      (local.set $q (i32.const 0))
      (block $done (loop $before
        (br_if $done (i32.ge_u (local.get $q) (local.get $p)))
        (f64.store (i32.add (local.get $fore) (i32.shl (local.get $q) (i32.const 3)))
          (f64.neg
            (f64.load (i32.add (i32.add (local.get $to) (i32.mul (local.get $q) (local.get $w))) (local.get $m)))))
        (local.set $q (i32.add (local.get $q) (i32.const 1)))
        (br $before)))
      (call $l_add (local.get $to) (local.get $p) (local.get $w) (local.get $fore) (local.get $from) (i32.const 1))
      (call $l_square (local.get $from) (local.get $w) (local.get $m))
      (local.set $from (i32.add (local.get $from) (local.get $w)))
      (br_if $each (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $np))))
    (local.set $nk (i32.add (local.get $nk) (local.get $np)))
    (i32.store offset=896 (global.get $H4B) (local.get $nk))  ;; the columns kept
    (br $take))
  (unreachable))

;; ---------------------------------------------------------------------------------------------
;; LIMIT.md B5: the fields

;; $l_lay_root() -> i32: R by panels, R R^T the density: Cholesky's factor of it, the largest number first (LIMIT.md
;; B5; referee `Lim4::lay_root`).
;; Result: its columns, 0 to 32. Reads $D4B. Writes $ROOT4L, 0 past the last column; $A4B and $LINE4B are its scratch.
;; Must not break: the first of two equal numbers first; none is taken at 2^-46 or under.
(func $l_lay_root (result i32)
  (local $n i32) (local $st i32) (local $n4 i32) (local $r i32) (local $i i32) (local $j i32) (local $at i32)
  (local $p i32) (local $to i32) (local $most f64) (local $v f64) (local $x v128)
  (local.set $n (i32.shl (i32.load offset=648 (global.get $H4B)) (i32.const 3)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (call $b_copy (global.get $A4B) (global.get $D4B)
    (i32.mul (i32.load offset=648 (global.get $H4B)) (local.get $st)))
  (call $b_zero (global.get $ROOT4L) (i32.shl (local.get $n4) (i32.const 8)))
  ;; the place past the last number of an odd row
  (i64.store (i32.sub (i32.add (global.get $LINE4B) (local.get $st)) (i32.const 8)) (i64.const 0))
  ;; one pass a column; n, i, j and at count eight bytes
  (block $done (loop $column
    (br_if $done (i32.ge_u (local.get $r) (global.get $ROOTLIM4L)))
    (local.set $most (f64.const 0x1p-46))
    (local.set $at (i32.const -1))
    (local.set $p (global.get $A4B))
    (local.set $i (i32.const 0))
    (loop $seek
      (local.set $v (f64.load (i32.add (local.get $p) (local.get $i))))
      (if (f64.gt (local.get $v) (local.get $most))
        (then
          (local.set $most (local.get $v))
          (local.set $at (local.get $i))))
      (local.set $p (i32.add (local.get $p) (local.get $st)))
      (br_if $seek (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
    (br_if $done (i32.eq (local.get $at) (i32.const -1)))
    (local.set $most (f64.div (f64.const 1.0) (f64.sqrt (local.get $most))))
    (local.set $p (i32.add (global.get $A4B) (local.get $at)))
    (local.set $to (i32.add (global.get $ROOT4L) (call $b_panel (i32.const 0) (local.get $r) (local.get $n4))))
    (local.set $i (i32.const 0))
    (loop $scale
      (local.set $v (f64.mul (f64.load (local.get $p)) (local.get $most)))
      (f64.store (i32.add (global.get $LINE4B) (local.get $i)) (local.get $v))
      (f64.store (local.get $to) (local.get $v))
      (local.set $p (i32.add (local.get $p) (local.get $st)))
      (local.set $to (i32.add (local.get $to) (i32.const 32)))
      (br_if $scale (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
    ;; its square off the density, one pass a row
    (local.set $p (global.get $A4B))
    (local.set $i (i32.const 0))
    (loop $row
      (local.set $x (v128.load64_splat (i32.add (global.get $LINE4B) (local.get $i))))
      (local.set $j (i32.const 0))
      (loop $next
        (v128.store (i32.add (local.get $p) (local.get $j))
          (f64x2.sub (v128.load (i32.add (local.get $p) (local.get $j)))
            (f64x2.mul (local.get $x) (v128.load (i32.add (global.get $LINE4B) (local.get $j))))))
        (br_if $next (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $st))))
      (local.set $p (i32.add (local.get $p) (local.get $st)))
      (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $column)))
  (local.get $r))

;; $l_four(l, n, r, x): a column of pairs of functions, a symmetric matrix by its padded triangle, times four columns:
;; x = L r (LIMIT.md B5; referee: `spread` and the `product` behind it).
;;   l: the triangle. n: the functions. r: a panel of four columns, 32 bytes a row, 0 in the row past an odd n. x: a
;;   panel of the same form.
;; Must not break: a number of x is one sum from +0.0 over the summed letter in rising order: two rows of the triangle
;; give theirs up to the diagonal, and add to every number over it their own terms, which are the next in its sum.
(func $l_four (param $l i32) (param $n i32) (param $r i32) (param $x i32)
  (local $i i32) (local $rend i32) (local $l1 i32) (local $p i32) (local $u i32)
  (local $a0 v128) (local $a1 v128) (local $b0 v128) (local $b1 v128) (local $s0 v128) (local $s1 v128)
  (local $s2 v128) (local $s3 v128) (local $v0 v128) (local $v1 v128) (local $t0 v128) (local $t1 v128)
  (local.set $rend (local.get $r))
  ;; one pass two rows, i the first; rend is the address of its row of r
  (loop $rows
    ;; the second row; past the last of an odd count stand zeros
    (local.set $l1
      (select (global.get $ZERO4L)
        (i32.add (local.get $l) (i32.shl (i32.add (local.get $i) (i32.const 2)) (i32.const 3)))
        (i32.eq (i32.add (local.get $i) (i32.const 1)) (local.get $n))))
    (local.set $a0 (v128.load offset=0 (local.get $rend)))
    (local.set $a1 (v128.load offset=16 (local.get $rend)))
    (local.set $b0 (v128.load offset=32 (local.get $rend)))
    (local.set $b1 (v128.load offset=48 (local.get $rend)))
    (local.set $s0 (v128.const i64x2 0 0))
    (local.set $s1 (v128.const i64x2 0 0))
    (local.set $s2 (v128.const i64x2 0 0))
    (local.set $s3 (v128.const i64x2 0 0))
    (local.set $p (local.get $r))
    (local.set $u (local.get $x))
    ;; one pass a function before the two
    (block $done (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $rend)))
      (local.set $v0 (v128.load64_splat (local.get $l)))
      (local.set $v1 (v128.load64_splat (local.get $l1)))
      (local.set $t0 (v128.load offset=0 (local.get $p)))
      (local.set $t1 (v128.load offset=16 (local.get $p)))
      (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $v0) (local.get $t0))))
      (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $v0) (local.get $t1))))
      (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $v1) (local.get $t0))))
      (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $v1) (local.get $t1))))
      (v128.store offset=0 (local.get $u)
        (f64x2.add
          (f64x2.add (v128.load offset=0 (local.get $u)) (f64x2.mul (local.get $v0) (local.get $a0)))
          (f64x2.mul (local.get $v1) (local.get $b0))))
      (v128.store offset=16 (local.get $u)
        (f64x2.add
          (f64x2.add (v128.load offset=16 (local.get $u)) (f64x2.mul (local.get $v0) (local.get $a1)))
          (f64x2.mul (local.get $v1) (local.get $b1))))
      (local.set $l (i32.add (local.get $l) (i32.const 8)))
      (local.set $l1 (i32.add (local.get $l1) (i32.const 8)))
      (local.set $u (i32.add (local.get $u) (i32.const 32)))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (br $next)))
    ;; the two by two on the diagonal
    (local.set $v0 (v128.load64_splat (local.get $l)))
    (local.set $v1 (v128.load64_splat offset=0 (local.get $l1)))
    (v128.store offset=0 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s0) (f64x2.mul (local.get $v0) (local.get $a0)))
        (f64x2.mul (local.get $v1) (local.get $b0))))
    (v128.store offset=16 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s1) (f64x2.mul (local.get $v0) (local.get $a1)))
        (f64x2.mul (local.get $v1) (local.get $b1))))
    (local.set $v0 (v128.load64_splat offset=8 (local.get $l1)))
    (v128.store offset=32 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s2) (f64x2.mul (local.get $v1) (local.get $a0)))
        (f64x2.mul (local.get $v0) (local.get $b0))))
    (v128.store offset=48 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s3) (f64x2.mul (local.get $v1) (local.get $a1)))
        (f64x2.mul (local.get $v0) (local.get $b1))))
    ;; past the rest of this row and past the second, each i + 2 numbers long
    (local.set $l
      (i32.add (local.get $l) (i32.add (i32.const 32) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $rend (i32.add (local.get $rend) (i32.const 64)))
    (br_if $rows (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 2))) (local.get $n)))))

;; $l_two(l, n, r, x): as $l_four, for the first two columns of a panel; the other two of x keep what they have.
(func $l_two (param $l i32) (param $n i32) (param $r i32) (param $x i32)
  (local $i i32) (local $rend i32) (local $l1 i32) (local $p i32) (local $u i32)
  (local $a v128) (local $b v128) (local $s0 v128) (local $s1 v128) (local $v0 v128) (local $v1 v128) (local $t v128)
  (local.set $rend (local.get $r))
  ;; one pass two rows, as in $l_four
  (loop $rows
    (local.set $l1
      (select (global.get $ZERO4L)
        (i32.add (local.get $l) (i32.shl (i32.add (local.get $i) (i32.const 2)) (i32.const 3)))
        (i32.eq (i32.add (local.get $i) (i32.const 1)) (local.get $n))))
    (local.set $a (v128.load offset=0 (local.get $rend)))
    (local.set $b (v128.load offset=32 (local.get $rend)))
    (local.set $s0 (v128.const i64x2 0 0))
    (local.set $s1 (v128.const i64x2 0 0))
    (local.set $p (local.get $r))
    (local.set $u (local.get $x))
    ;; one pass a function before the two
    (block $done (loop $next
      (br_if $done (i32.ge_u (local.get $p) (local.get $rend)))
      (local.set $v0 (v128.load64_splat (local.get $l)))
      (local.set $v1 (v128.load64_splat (local.get $l1)))
      (local.set $t (v128.load (local.get $p)))
      (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $v0) (local.get $t))))
      (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $v1) (local.get $t))))
      (v128.store (local.get $u)
        (f64x2.add
          (f64x2.add (v128.load (local.get $u)) (f64x2.mul (local.get $v0) (local.get $a)))
          (f64x2.mul (local.get $v1) (local.get $b))))
      (local.set $l (i32.add (local.get $l) (i32.const 8)))
      (local.set $l1 (i32.add (local.get $l1) (i32.const 8)))
      (local.set $u (i32.add (local.get $u) (i32.const 32)))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (br $next)))
    ;; the two by two on the diagonal
    (local.set $v0 (v128.load64_splat (local.get $l)))
    (local.set $v1 (v128.load64_splat offset=0 (local.get $l1)))
    (v128.store offset=0 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s0) (f64x2.mul (local.get $v0) (local.get $a)))
        (f64x2.mul (local.get $v1) (local.get $b))))
    (local.set $v0 (v128.load64_splat offset=8 (local.get $l1)))
    (v128.store offset=32 (local.get $u)
      (f64x2.add (f64x2.add (local.get $s1) (f64x2.mul (local.get $v1) (local.get $a)))
        (f64x2.mul (local.get $v0) (local.get $b))))
    (local.set $l
      (i32.add (local.get $l) (i32.add (i32.const 32) (i32.shl (local.get $i) (i32.const 3)))))
    (local.set $rend (i32.add (local.get $rend) (i32.const 64)))
    (br_if $rows (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 2))) (local.get $n)))))

;; $l_half(l, n, n4, r): a column times the first r columns of $ROOT4L: $HALF4L = L R, by panels.
;;   l: the triangle. n, n4: the functions, and rounded up to a multiple of four. r: 0 to 32.
(func $l_half (param $l i32) (param $n i32) (param $n4 i32) (param $r i32)
  (local $c i32) (local $o i32)
  (local.set $n4 (i32.shl (local.get $n4) (i32.const 5)))
  ;; one pass four columns, the last one or two alone
  (block $done (loop $panel
    (br_if $done (i32.ge_u (local.get $c) (local.get $r)))
    (if (i32.gt_u (i32.sub (local.get $r) (local.get $c)) (i32.const 2))
      (then
        (call $l_four (local.get $l) (local.get $n) (i32.add (global.get $ROOT4L) (local.get $o))
          (i32.add (global.get $HALF4L) (local.get $o))))
      (else
        (call $l_two (local.get $l) (local.get $n) (i32.add (global.get $ROOT4L) (local.get $o))
          (i32.add (global.get $HALF4L) (local.get $o)))))
    (local.set $o (i32.add (local.get $o) (local.get $n4)))
    (local.set $c (i32.add (local.get $c) (i32.const 4)))
    (br $panel))))

;; $l_dots(l, w, many, to): the density on some columns, L . D for each, one sum in two lanes a column (LIMIT.md B5;
;; referee `dot`).
;;   l: the first column, w bytes each. many: 1 to 4. to: where four numbers go, the first many of them the sums.
;; Must not break: the even places in one lane, the odd in the other, each from +0.0, then the two added.
(func $l_dots (param $l i32) (param $w i32) (param $many i32) (param $to i32)
  (local $o i32) (local $d v128) (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $l1 i32)
  (local $l2 i32) (local $l3 i32)
  ;; a column that is not there is the first once more
  (local.set $l1
    (select (i32.add (local.get $l) (local.get $w)) (local.get $l) (i32.gt_u (local.get $many) (i32.const 1))))
  (local.set $l2
    (select (i32.add (local.get $l1) (local.get $w)) (local.get $l) (i32.gt_u (local.get $many) (i32.const 2))))
  (local.set $l3
    (select (i32.add (local.get $l2) (local.get $w)) (local.get $l) (i32.gt_u (local.get $many) (i32.const 3))))
  ;; one pass two numbers of each
  (loop $next
    (local.set $d (v128.load (i32.add (global.get $DP4B) (local.get $o))))
    (local.set $s0
      (f64x2.add (local.get $s0) (f64x2.mul (local.get $d) (v128.load (i32.add (local.get $l) (local.get $o))))))
    (local.set $s1
      (f64x2.add (local.get $s1) (f64x2.mul (local.get $d) (v128.load (i32.add (local.get $l1) (local.get $o))))))
    (local.set $s2
      (f64x2.add (local.get $s2) (f64x2.mul (local.get $d) (v128.load (i32.add (local.get $l2) (local.get $o))))))
    (local.set $s3
      (f64x2.add (local.get $s3) (f64x2.mul (local.get $d) (v128.load (i32.add (local.get $l3) (local.get $o))))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $w))))
  (f64.store offset=0 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $s0)) (f64x2.extract_lane 1 (local.get $s0))))
  (f64.store offset=8 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $s1)) (f64x2.extract_lane 1 (local.get $s1))))
  (f64.store offset=16 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $s2)) (f64x2.extract_lane 1 (local.get $s2))))
  (f64.store offset=24 (local.get $to)
    (f64.add (f64x2.extract_lane 0 (local.get $s3)) (f64x2.extract_lane 1 (local.get $s3)))))

;; $l_lay_beside(first, nz, r): $HALF4L's first r columns laid as rows of $MANY4L, a function a column of it, by
;; panels (LIMIT.md B5; referee: the lines of `Lim4::lay_fock` that fill `z`).
;;   first: the row that takes the first of them. nz: the rows of a panel of $MANY4L. r: 1 to 32.
;; Reads n4 of $H4B.
(func $l_lay_beside (param $first i32) (param $nz i32) (param $r i32)
  (local $n4 i32) (local $i i32) (local $c i32) (local $from i32) (local $to i32) (local $v0 v128) (local $v1 v128)
  (local $v2 v128) (local $v3 v128)
  ;; from here on n4 and nz count the bytes of a panel, and i 32 bytes a function
  (local.set $n4 (i32.shl (i32.load offset=656 (global.get $H4B)) (i32.const 5)))
  (local.set $nz (i32.shl (local.get $nz) (i32.const 5)))
  (local.set $first (i32.add (global.get $MANY4L) (i32.shl (local.get $first) (i32.const 5))))
  ;; one pass four functions, inside it one two columns
  (loop $four
    (local.set $to (local.get $first))
    (local.set $c (i32.const 0))
    (loop $two
      (local.set $from
        (i32.add
          (i32.add (global.get $HALF4L) (i32.mul (i32.shr_u (local.get $c) (i32.const 2)) (local.get $n4)))
          (i32.add (local.get $i) (i32.shl (i32.and (local.get $c) (i32.const 3)) (i32.const 3)))))
      (local.set $v0 (v128.load offset=0 (local.get $from)))
      (local.set $v1 (v128.load offset=32 (local.get $from)))
      (local.set $v2 (v128.load offset=64 (local.get $from)))
      (local.set $v3 (v128.load offset=96 (local.get $from)))
      (v128.store offset=0 (local.get $to)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v0) (local.get $v1)))
      (v128.store offset=16 (local.get $to)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $v2) (local.get $v3)))
      ;; the last column of an odd count stands alone
      (if (i32.lt_u (i32.add (local.get $c) (i32.const 1)) (local.get $r))
        (then
          (v128.store offset=32 (local.get $to)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v0) (local.get $v1)))
          (v128.store offset=48 (local.get $to)
            (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $v2) (local.get $v3)))))
      (local.set $to (i32.add (local.get $to) (i32.const 64)))
      (br_if $two (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 2))) (local.get $r))))
    (local.set $first (i32.add (local.get $first) (local.get $nz)))
    (br_if $four (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 128))) (local.get $n4)))))

;; $l_lay_fock(): the mean field's matrix, a triangle: the one-electron numbers, each column by the density on it,
;; less half the exchange, which is the sum of (L R)(L R)^T (LIMIT.md B5; referee `Lim4::lay_fock`).
;; Reads $COL4L, $CORE4B, $D4B, $DP4B. Writes $FOCK4B; $ROOT4L, $HALF4L, $MANY4L, $SIDE4L, $PH4B and $PQ4B are its
;; scratch.
;; Must not break: the columns added in rising order; 24 of them to a product, whose sums run over a column's
;; numbers by the columns of R, column after column, and the products added in rising order.
(func $l_lay_fock
  (local $n i32) (local $n4 i32) (local $w i32) (local $size i32) (local $r i32) (local $nk i32) (local $k i32)
  (local $q i32) (local $many i32) (local $t i32) (local $e i32) (local $l i32) (local $i i32) (local $j i32)
  (local $o i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $nk (i32.load offset=896 (global.get $H4B)))
  (local.set $size (i32.shl (i32.mul (local.get $n4) (local.get $n4)) (i32.const 3)))
  (local.set $r (call $l_lay_root))
  (call $b_copy (global.get $FOCK4B) (global.get $CORE4B) (local.get $w))
  (call $b_zero (global.get $PQ4B) (local.get $size))
  (call $b_zero (global.get $HALF4L) (i32.shl (local.get $n4) (i32.const 8)))
  (local.set $l (global.get $COL4L))
  ;; one pass 24 columns
  (loop $turn
    (local.set $many
      (select (i32.const 24) (i32.sub (local.get $nk) (local.get $k))
        (i32.gt_u (i32.sub (local.get $nk) (local.get $k)) (i32.const 24))))
    (local.set $q (i32.const 0))
    ;; one pass four of them
    (loop $four
      (local.set $t
        (select (i32.const 4) (i32.sub (local.get $many) (local.get $q))
          (i32.gt_u (i32.sub (local.get $many) (local.get $q)) (i32.const 4))))
      (call $l_dots (local.get $l) (local.get $w) (local.get $t) (global.get $SIDE4L))
      (call $l_add (local.get $l) (local.get $t) (local.get $w) (global.get $SIDE4L) (global.get $FOCK4B)
        (i32.const 1))
      (local.set $e (i32.add (local.get $q) (local.get $t)))
      (loop $column
        (call $l_half (local.get $l) (local.get $n) (local.get $n4) (local.get $r))
        (call $l_lay_beside (i32.mul (local.get $q) (local.get $r)) (i32.mul (local.get $many) (local.get $r))
          (local.get $r))
        (local.set $l (i32.add (local.get $l) (local.get $w)))
        (br_if $column (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $e))))
      (br_if $four (i32.lt_u (local.get $q) (local.get $many))))
    (local.set $t (i32.mul (local.get $many) (local.get $r)))
    (call $b_product (global.get $MANY4L) (local.get $t) (global.get $MANY4L) (local.get $t) (local.get $t)
      (local.get $n) (local.get $n) (i32.const 1) (global.get $PH4B))
    (local.set $o (i32.const 0))
    (loop $sum
      (v128.store (i32.add (global.get $PQ4B) (local.get $o))
        (f64x2.add (v128.load (i32.add (global.get $PQ4B) (local.get $o)))
          (v128.load (i32.add (global.get $PH4B) (local.get $o)))))
      (br_if $sum (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $size))))
    (br_if $turn (i32.lt_u (local.tee $k (i32.add (local.get $k) (local.get $many))) (local.get $nk))))
  ;; less half the exchange, one pass a row, inside it one a number
  (loop $row
    (local.set $o (i32.add (global.get $FOCK4B) (i32.shl (call $b_row (local.get $i)) (i32.const 3))))
    (local.set $j (i32.const 0))
    (loop $member
      (f64.store (local.get $o)
        (f64.sub (f64.load (local.get $o))
          (f64.mul (f64.const 0.5)
            (f64.load
              (i32.add (global.get $PQ4B) (call $b_panel (local.get $i) (local.get $j) (local.get $n4)))))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $l_keep_push(j): what the electrons of part j of a three add to its settled matrix (LIMIT.md B5; referee: the line
;; of `Lim4::lay_mean` that fills `push`).
;;   j: 0 to 6; the three's own is not kept. Reads $FOCK4B as the mean field left it and $CORE4B. Writes $PUSH4L.
(func $l_keep_push (param $j i32)
  (local $w i32) (local $o i32) (local $to i32)
  (if (i32.gt_u (local.get $j) (i32.const 5)) (then (return)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $to (i32.add (global.get $PUSH4L) (i32.mul (local.get $j) (local.get $w))))
  ;; one pass two numbers
  (loop $next
    (v128.store (i32.add (local.get $to) (local.get $o))
      (f64x2.sub (v128.load (i32.add (global.get $FOCK4B) (local.get $o)))
        (v128.load (i32.add (global.get $CORE4B) (local.get $o)))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $w)))))

;; $l_lay_sum(): the first matrix of a pair of three, and of the three: a pair's push is the sum of its two waters',
;; the three's the sum of the three pairs' less that of the three waters (LIMIT.md B5; referee `Lim4::lay_sum`).
;; Reads which part it is, 4 to 7, @908 of $H4B, and $PUSH4L, a triangle a part in the order A, B, C, AB, AC, BC.
;; Writes $FOCK4B.
(func $l_lay_sum
  (local $w i32) (local $o i32) (local $part i32) (local $a i32) (local $b i32) (local $ab i32) (local $s v128)
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $part (i32.load offset=908 (global.get $H4B)))
  ;; a pair's two waters: A and B, A and C, B and C
  (local.set $a (i32.add (global.get $PUSH4L) (i32.mul (local.get $w) (i32.eq (local.get $part) (i32.const 6)))))
  (local.set $b
    (i32.add (global.get $PUSH4L)
      (i32.mul (local.get $w) (i32.add (i32.const 1) (i32.ne (local.get $part) (i32.const 4))))))
  (local.set $ab (i32.add (global.get $PUSH4L) (i32.mul (local.get $w) (i32.const 3))))
  ;; one pass two numbers
  (loop $next
    (if (i32.eq (local.get $part) (i32.const 7))
      (then
        (local.set $s
          (f64x2.sub
            (f64x2.add
              (f64x2.add (v128.load (local.get $ab)) (v128.load (i32.add (local.get $ab) (local.get $w))))
              (v128.load (i32.add (local.get $ab) (i32.shl (local.get $w) (i32.const 1)))))
            (f64x2.add
              (f64x2.add (v128.load (i32.add (global.get $PUSH4L) (local.get $o)))
                (v128.load (i32.add (i32.add (global.get $PUSH4L) (local.get $w)) (local.get $o))))
              (v128.load
                (i32.add (i32.add (global.get $PUSH4L) (i32.shl (local.get $w) (i32.const 1))) (local.get $o)))))))
      (else
        (local.set $s
          (f64x2.add (v128.load (i32.add (local.get $a) (local.get $o)))
            (v128.load (i32.add (local.get $b) (local.get $o)))))))
    (v128.store (i32.add (global.get $FOCK4B) (local.get $o))
      (f64x2.add (v128.load (i32.add (global.get $CORE4B) (local.get $o))) (local.get $s)))
    (local.set $ab (i32.add (local.get $ab) (i32.const 16)))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $w)))))

;; ---------------------------------------------------------------------------------------------
;; LIMIT.md B5: second order

;; $l_lay_step(): stage 7: each column turned to b(i; k, a), a filled orbital by an empty (LIMIT.md B5; referee: the
;; first half of `Lim4::lay_second`).
;; Reads $COL4L and $ORB4B. Writes $STEP4L, 0 at its padding places, and the bytes of stage 7 @604; $ROOT4L, $HALF4L,
;; $PC4B and $PQ4B are its scratch.
(func $l_lay_step
  (local $n i32) (local $st i32) (local $n4 i32) (local $w i32) (local $nk i32) (local $nk4 i32) (local $o i32)
  (local $v i32) (local $size i32) (local $o4 i32) (local $k i32) (local $l i32) (local $p i32) (local $i i32)
  (local $a i32) (local $from i32) (local $to i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $o (i32.load offset=668 (global.get $H4B)))
  (local.set $v (i32.load offset=672 (global.get $H4B)))
  (local.set $nk (i32.load offset=896 (global.get $H4B)))
  (local.set $nk4 (i32.and (i32.add (local.get $nk) (i32.const 3)) (i32.const -4)))
  (local.set $size
    (i32.shl (i32.mul (local.get $nk4) (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
      (i32.const 3)))
  (call $b_zero (global.get $ROOT4L) (i32.shl (local.get $n4) (i32.const 8)))
  (call $b_zero (global.get $HALF4L) (i32.shl (local.get $n4) (i32.const 8)))
  (call $b_zero (global.get $PC4B) (i32.shl (i32.mul (local.get $n4) (local.get $n4)) (i32.const 3)))
  ;; the orbitals as columns, the filled to one place and the empty to the other, one pass an orbital
  (local.set $from (i32.add (global.get $ORB4B) (i32.mul (i32.load offset=664 (global.get $H4B)) (local.get $st))))
  (loop $orbital
    (local.set $to
      (if (result i32) (i32.lt_u (local.get $p) (local.get $o))
        (then (i32.add (global.get $ROOT4L) (call $b_panel (i32.const 0) (local.get $p) (local.get $n4))))
        (else
          (i32.add (global.get $PC4B)
            (call $b_panel (i32.const 0) (i32.sub (local.get $p) (local.get $o)) (local.get $n4))))))
    (local.set $i (i32.const 0))
    (loop $function
      (f64.store (local.get $to) (f64.load (i32.add (local.get $from) (i32.shl (local.get $i) (i32.const 3)))))
      (local.set $to (i32.add (local.get $to) (i32.const 32)))
      (br_if $function (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    (local.set $from (i32.add (local.get $from) (local.get $st)))
    (br_if $orbital
      (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (i32.add (local.get $o) (local.get $v)))))
  (call $b_zero (global.get $STEP4L) (i32.mul (local.get $o) (local.get $size)))
  (local.set $o4 (i32.shl (i32.and (i32.add (local.get $o) (i32.const 3)) (i32.const -4)) (i32.const 5)))
  (local.set $l (global.get $COL4L))
  ;; one pass a column, inside it one a filled orbital, inside that one four empty; k counts 32 bytes
  (loop $column
    (call $l_half (local.get $l) (local.get $n) (local.get $n4) (local.get $o))
    (call $b_product (global.get $HALF4L) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
      (local.get $o) (local.get $v) (i32.const 0) (global.get $PQ4B))
    (local.set $i (i32.const 0))
    (loop $filled
      (local.set $from (i32.add (global.get $PQ4B) (i32.shl (local.get $i) (i32.const 5))))
      (local.set $to
        (i32.add (i32.add (global.get $STEP4L) (i32.mul (local.get $i) (local.get $size))) (local.get $k)))
      (local.set $a (i32.const 0))
      (loop $empty
        (v128.store offset=0 (local.get $to) (v128.load offset=0 (local.get $from)))
        (v128.store offset=16 (local.get $to) (v128.load offset=16 (local.get $from)))
        (local.set $from (i32.add (local.get $from) (local.get $o4)))
        (local.set $to (i32.add (local.get $to) (i32.shl (local.get $nk4) (i32.const 5))))
        (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 4))) (local.get $v))))
      (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
    (local.set $l (i32.add (local.get $l) (local.get $w)))
    (br_if $column
      (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 32))) (i32.shl (local.get $nk) (i32.const 5)))))
  (i32.store offset=604 (global.get $H4B) (i32.mul (local.get $o) (local.get $size))))  ;; stage 7's bytes

;; $l_second() -> f64: second order's energy, hartree (LIMIT.md B5; referee `Lim4::lay_second`).
;; Reads $EPS4B and what $l_lay_step reads. Writes $STEP4L; $PQ4B holds the (ia|jb) of two filled orbitals.
;; Must not break: the pairs (i, j <= i) row by row, each one's sum from +0.0 over a and in it over b, (ia|jb) (2
;; (ia|jb) - (ib|ja)) over (e_i + e_j) - e_a - e_b; a pair of two orbitals twice.
(func $l_second (result f64)
  (local $o i32) (local $v i32) (local $nk i32) (local $nk4 i32) (local $v4 i32) (local $size i32) (local $i i32)
  (local $j i32) (local $a i32) (local $b i32) (local $p i32) (local $q i32) (local $far i32) (local $e f64)
  (local $ea f64)
  (local $s f64) (local $x f64) (local $sum f64)
  (call $l_lay_step)
  (local.set $o (i32.load offset=668 (global.get $H4B)))
  (local.set $v (i32.load offset=672 (global.get $H4B)))
  (local.set $nk (i32.load offset=896 (global.get $H4B)))
  (local.set $nk4 (i32.and (i32.add (local.get $nk) (i32.const 3)) (i32.const -4)))
  (local.set $v4 (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
  (local.set $size (i32.shl (i32.mul (local.get $nk4) (local.get $v4)) (i32.const 3)))
  ;; the bytes of a panel of the products
  (local.set $far (i32.shl (local.get $v4) (i32.const 5)))
  ;; one pass a filled orbital, inside it one another up to it
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (call $b_product
        (i32.add (global.get $STEP4L) (i32.mul (local.get $i) (local.get $size))) (local.get $nk4)
        (i32.add (global.get $STEP4L) (i32.mul (local.get $j) (local.get $size))) (local.get $nk4)
        (local.get $nk) (local.get $v) (local.get $v) (i32.const 0) (global.get $PQ4B))
      (local.set $e
        (f64.add
          (f64.load (i32.add (global.get $EPS4B) (i32.shl (local.get $i) (i32.const 3))))
          (f64.load (i32.add (global.get $EPS4B) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $s (f64.const 0.0))
      (local.set $a (i32.const 0))
      ;; one pass an empty orbital a, inside it one b
      (loop $empty
        (local.set $ea
          (f64.sub (local.get $e)
            (f64.load
              (i32.add (global.get $EPS4B) (i32.shl (i32.add (local.get $o) (local.get $a)) (i32.const 3))))))
        ;; (a, b) along its row of the panels, (b, a) down its column of one
        (local.set $p (i32.add (global.get $PQ4B) (i32.shl (local.get $a) (i32.const 5))))
        (local.set $q (i32.add (global.get $PQ4B) (call $b_panel (i32.const 0) (local.get $a) (local.get $v4))))
        (local.set $b (i32.const 0))
        (loop $other
          (local.set $x (f64.load (local.get $p)))
          (local.set $s
            (f64.add (local.get $s)
              (f64.div
                (f64.mul (local.get $x)
                  (f64.sub (f64.mul (f64.const 2.0) (local.get $x)) (f64.load (local.get $q))))
                (f64.sub (local.get $ea)
                  (f64.load
                    (i32.add (global.get $EPS4B)
                      (i32.shl (i32.add (local.get $o) (local.get $b)) (i32.const 3))))))))
          (local.set $q (i32.add (local.get $q) (i32.const 32)))
          (local.set $b (i32.add (local.get $b) (i32.const 1)))
          ;; the next panel after every fourth
          (local.set $p
            (i32.add (local.get $p)
              (select (i32.const 8) (i32.sub (local.get $far) (i32.const 24))
                (i32.and (local.get $b) (i32.const 3)))))
          (br_if $other (i32.lt_u (local.get $b) (local.get $v))))
        (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (local.set $sum
        (f64.add (local.get $sum)
          (select (local.get $s) (f64.add (local.get $s) (local.get $s)) (i32.eq (local.get $i) (local.get $j)))))
      (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (local.get $sum))

;; ---------------------------------------------------------------------------------------------
;; LIMIT.md B2: the calls

;; $l_adds(p, step) -> f64: what the three add to their pairs, of seven numbers of A, B, C, AB, AC, BC and ABC
;; (referee `third`).
;;   p: the first. step: the bytes from one to the next.
;; Must not break: the whole less the three pairs, then plus the three alone, from the left.
(func $l_adds (param $p i32) (param $step i32) (result f64)
  (local $ab i32)
  (local.set $ab (i32.add (local.get $p) (i32.mul (local.get $step) (i32.const 3))))
  (f64.add
    (f64.add
      (f64.add
        (f64.sub
          (f64.sub
            (f64.sub (f64.load (i32.add (local.get $ab) (i32.mul (local.get $step) (i32.const 3))))
              (f64.load (local.get $ab)))
            (f64.load (i32.add (local.get $ab) (local.get $step))))
          (f64.load (i32.add (local.get $ab) (i32.shl (local.get $step) (i32.const 1)))))
        (f64.load (local.get $p)))
      (f64.load (i32.add (local.get $p) (local.get $step))))
    (f64.load (i32.add (local.get $p) (i32.shl (local.get $step) (i32.const 1))))))

;; $l_ways(p, to): a pair both ways in the space just solved: the field and the correlation as solved, then in the
;; pair's functions (referee: the row `p` of `Lim4::limit_pair`).
;;   p: the levels of A, B, AB, A and B in the pair's functions, 32 bytes each, the field first and then second order.
;;   to: where the four f64 go.
(func $l_ways (param $p i32) (param $to i32)
  (local $c0 f64) (local $c1 f64) (local $c2 f64) (local $c3 f64) (local $c4 f64)
  (local.set $c0 (f64.sub (f64.load offset=8 (local.get $p)) (f64.load offset=0 (local.get $p))))
  (local.set $c1 (f64.sub (f64.load offset=40 (local.get $p)) (f64.load offset=32 (local.get $p))))
  (local.set $c2 (f64.sub (f64.load offset=72 (local.get $p)) (f64.load offset=64 (local.get $p))))
  (local.set $c3 (f64.sub (f64.load offset=104 (local.get $p)) (f64.load offset=96 (local.get $p))))
  (local.set $c4 (f64.sub (f64.load offset=136 (local.get $p)) (f64.load offset=128 (local.get $p))))
  (f64.store offset=0 (local.get $to)
    (f64.sub (f64.sub (f64.load offset=64 (local.get $p)) (f64.load offset=0 (local.get $p)))
      (f64.load offset=32 (local.get $p))))
  (f64.store offset=8 (local.get $to) (f64.sub (f64.sub (local.get $c2) (local.get $c0)) (local.get $c1)))
  (f64.store offset=16 (local.get $to)
    (f64.sub (f64.sub (f64.load offset=64 (local.get $p)) (f64.load offset=96 (local.get $p)))
      (f64.load offset=128 (local.get $p))))
  (f64.store offset=24 (local.get $to) (f64.sub (f64.sub (local.get $c2) (local.get $c3)) (local.get $c4))))

;; $l_pair() -> i32 (export "l_pair"): sides 0 and 1 as p_solve(4) takes them, by second order, in aug-cc-pVDZ and
;; then in aug-cc-pVTZ, whatever the space and the reach stand at, and the rule that takes the two to the limit
;; (LIMIT.md B2 and choice 3; referee `Lim4::limit_pair`). The space stands again at the end.
;; Result: 1, and l_part's twelve numbers written; or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12 or
;; 14.
;; Must not break: the limit is half the two fields' sum, plus the correlation in the pair's functions and 3/4 of its
;; last step; a cube way is the field, plus the correlation and 8/19 of its last step.
(func $l_pair (export "l_pair") (result i32)
  (local $h i32) (local $stood i32) (local $k i32) (local $s i32) (local $d i32)
  (local.set $h (global.get $H4B))
  (if (i32.or (i32.eqz (i32.load offset=612 (local.get $h))) (i32.eqz (i32.load offset=616 (local.get $h))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (local.set $stood (i32.load offset=512 (local.get $h)))
  ;; one pass a space, its four numbers kept aside
  (local.set $s (i32.const 1))
  (loop $space
    (i32.store offset=512 (local.get $h) (local.get $s))
    (if (i32.eqz (call $b_solves (i64.const 0x2313332211) (i32.const 5) (i32.const 1) (i32.const 0)))
      (then
        (i32.store offset=512 (local.get $h) (local.get $stood))
        (return (i32.const 0))))
    (call $l_ways (i32.add (local.get $h) (i32.const 288))
      (i32.add (global.get $EN4B) (i32.shl (i32.sub (local.get $s) (i32.const 1)) (i32.const 5))))
    (br_if $space (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (i32.store offset=512 (local.get $h) (local.get $stood))
  (call $b_copy (i32.add (local.get $h) (i32.const 832)) (global.get $EN4B) (i32.const 64))  ;; parts 4 to 11
  (local.set $d (i32.add (local.get $h) (i32.const 832)))
  (f64.store offset=808 (local.get $h)
    (f64.add
      (f64.mul (f64.add (f64.load offset=32 (local.get $d)) (f64.load offset=48 (local.get $d))) (f64.const 0.5))
      (f64.add (f64.load offset=56 (local.get $d))
        (f64.mul (f64.const 0.75)
          (f64.sub (f64.load offset=56 (local.get $d)) (f64.load offset=24 (local.get $d)))))))  ;; the limit
  (f64.store offset=800 (local.get $h)
    (f64.sub (f64.load offset=808 (local.get $h))
      (f64.add (f64.load offset=0 (local.get $d)) (f64.load offset=8 (local.get $d)))))  ;; the shift
  ;; the two cube ways, one pass a way; k counts sixteen bytes a way
  (loop $way
    (local.set $s (i32.add (local.get $d) (local.get $k)))
    (f64.store offset=816 (i32.add (local.get $h) (i32.shr_u (local.get $k) (i32.const 1)))
      (f64.add (f64.load offset=32 (local.get $s))
        (f64.add (f64.load offset=40 (local.get $s))
          (f64.mul (global.get $l_CUBE)
            (f64.sub (f64.load offset=40 (local.get $s)) (f64.load offset=8 (local.get $s)))))))
    (br_if $way (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (i32.const 32))))
  (i32.const 1))

;; $l_third() -> i32 (export "l_third"): the three sides in aug-cc-pVDZ, whatever the space and the reach stand at:
;; each alone by the mean field, for the starts; then A, B, C, AB, AC, BC and ABC in the three's functions, by second
;; order on one set of columns (LIMIT.md B2; referee `Lim4::limit_third`). The space stands again at the end.
;; Result: 1, and l_part and third @208 written; or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12 or
;; 14.
;; Must not break: the correlation's third is of the seven parts' own correlations.
(func $l_third (export "l_third") (result i32)
  (local $h i32) (local $stood i32) (local $ret i32) (local $k i32)
  (local.set $h (global.get $H4B))
  (if (i32.or
        (i32.or (i32.eqz (i32.load offset=612 (local.get $h))) (i32.eqz (i32.load offset=616 (local.get $h))))
        (i32.eqz (i32.load offset=620 (local.get $h))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (local.set $stood (i32.load offset=512 (local.get $h)))
  (i32.store offset=512 (local.get $h) (i32.const 1))
  (if (call $b_solves (i64.const 0x442211) (i32.const 3) (i32.const 0) (i32.const 0))
    (then
      (local.set $ret
        (call $b_solves (i64.const 0x77675737472717) (i32.const 7) (i32.const 1) (i32.const 1)))))
  (i32.store offset=512 (local.get $h) (local.get $stood))
  (if (i32.eqz (local.get $ret)) (then (return (i32.const 0))))
  (call $b_zero (i32.add (local.get $h) (i32.const 800)) (i32.const 96))
  (f64.store offset=208 (local.get $h)
    (call $l_adds (i32.add (local.get $h) (i32.const 296)) (i32.const 32)))  ;; third
  (f64.store offset=800 (local.get $h) (f64.load offset=208 (local.get $h)))
  (f64.store offset=808 (local.get $h) (call $l_adds (i32.add (local.get $h) (i32.const 288)) (i32.const 32)))
  ;; the seven correlations; k counts eight bytes, a level 32
  (loop $part
    (local.set $stood (i32.add (local.get $h) (i32.shl (local.get $k) (i32.const 2))))
    (f64.store (i32.add (global.get $EN4B) (local.get $k))
      (f64.sub (f64.load offset=296 (local.get $stood)) (f64.load offset=288 (local.get $stood))))
    (br_if $part (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 56))))
  (f64.store offset=816 (local.get $h) (call $l_adds (global.get $EN4B) (i32.const 8)))
  (i32.const 1))

;; $l_part(k) -> f64 (export "l_part"): what the last l_pair, l_third or w_third ended in, hartree (LIMIT.md B2,
;; DEEP.md B2; referee `Head::part`). After a pair: 0 the shift, the limit less the pair as solved in aug-cc-pVDZ; 1
;; the limit; 2 and 3 the cube ways, as solved and in the pair's functions; 4 to 7 the field and the correlation as
;; solved, then in the pair's functions, in aug-cc-pVDZ, and 8 to 11 in aug-cc-pVTZ. After l_third: 0 the third, 1 the
;; field's, 2 the correlation's; after w_third the eight numbers that 97w_third4.wat lists. 0.0 for any other k.
(func $l_part (export "l_part") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 11)) (then (return (f64.const 0.0))))
  (f64.load offset=800 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 3)))))

;; $l_squares(k) -> i32 (export "l_squares"): of the last solve's functions, the columns kept at 0 and the members
;; looked at for them at 1; 0 for any other k (LIMIT.md B2; referee `Head::squares`).
(func $l_squares (export "l_squares") (param $k i32) (result i32)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (i32.const 0))))
  (i32.load offset=912 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 2)))))
