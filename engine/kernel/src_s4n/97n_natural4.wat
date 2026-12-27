;; =====================================================================================================
;; 97n_natural4.wat -- tier S4n, the empty shapes that the electrons step into.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two electrons that step aside for each other step into shapes that stood empty. The kernel counts what each one
;;   holds and turns them so that a few hold as much as they can. It keeps every one of them, or those alone that hold
;;   more than the caller asks. On these the electrons then step aside again and again, two by two and three by three,
;;   until nothing moves.
;;
;; WHY IT EXISTS.
;;   A pair of waters has 174 empty orbitals in aug-cc-pVTZ. On all of them it is solved to CCSD(T) both ways in the
;;   wider space (briefs/NATURAL.md, parts 1 and 2). Some 125 hold more than 2^-17 of an electron, and those under it
;;   carry a part of the step that the wider space is asked for. So the bar stands at 0 until d_bar lays one. The
;;   tests are N1 to N4.
;;   Declared: nothing. Computed: every number.
;;
;; LADDER AND STRAIGHT LINE. as 97b_wide4.wat.
;; LEAN. KeptSpace.lean, `bond_split` and `gain_le_debt`, for the two ways of $d_pair.
;;
;; SPEC.    engine/kernel/briefs/NATURAL.md, B2 to B5.
;; REFEREE. engine/crates/holon-kernel-ref/src/nat4.rs, `Nat`, whose head gives the operations in their order, and
;;          lim4.rs, `Lim4::whole` past reach 1 and `Lim4::deep_pair`. Bit for bit.
;;
;; MEMORY IT OWNS. The regions of 00_memory.wat whose names end in 4N, and of $H4B the bytes from @920 to @1255.
;;   Read but owned by others: $COL4L, $STEP4L (97l_squares4.wat), $ORB4B, $EPS4B (97b_wide4.wat), and of $HA4
;;   (01_amps.wat) the five readings at its front. $A4B, $PC4B, $PH4B, $PQ4B, $PM4B, $LINE4B and $GRAM4B are its
;;   scratch.
;;
;; CALLS.     $b_refuse, $b_zero, $b_copy, $b_panel, $b_product, $b_jacobi, $b_spread, $b_number and $b_solves of
;;            97b_wide4.wat; $a4_prod and $amps4b of 97c_amps4.wat.
;; CALLED BY. 97b_wide4.wat takes $n4_solve, one call a solve past reach 1.
;; EXPORTS.   d_bar, d_pair, d_part, d_kept.
;; CERTIFIED. engine/kernel/S4N_RESULTS.md; pins4n.json; gate4n.mjs, plants4n.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. A long sum is $b_product's, one sum from +0.0, or
;;   $a4_prod's, by 128 terms. How many rows of G one product forms moves no bit. What a product on and under the
;;   diagonal leaves over it is read by no one: the mirror writes it.
;;   A padding place of a stage is +0.0.
;;   A loop is tested at its bottom where its count is 1 or more by the sizes; the others are tested at the top.
;;
;; CONSTANTS.
;;   0x1p-80 = 8.3e-25, what the squares off the diagonal sum to where the rotations end. 1023 and 52, an f64's own:
;;   2^-k has the exponent 1023 - k, at bit 52. 60, the least bar's. 2.0, the two spins. 0.5, the middle of the two
;;   ways. inf, the level of a place past the last empty orbital: a step there is 0.
;;   0x2313332211: the solves of a pair, as 97b_wide4.wat has them. 256 rows of G to a product.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; Small tools

;; $n4_columns(from, st, first, many, len, to, r4): rows laid as columns of a matrix by panels.
;;   from: the first row; st: the bytes from a row to the next. first: the column that takes it. many: the rows, 1 or
;;   more. len: the numbers of a row, 1 or more. to: the matrix; r4: the rows of its panels. Other places keep what
;;   they have.
(func $n4_columns (param $from i32) (param $st i32) (param $first i32) (param $many i32) (param $len i32)
  (param $to i32) (param $r4 i32)
  (local $p i32) (local $q i32) (local $end i32)
  (local.set $len (i32.shl (local.get $len) (i32.const 3)))
  ;; one pass a row, inside it one a number
  (loop $row
    (local.set $p (local.get $from))
    (local.set $end (i32.add (local.get $p) (local.get $len)))
    (local.set $q (i32.add (local.get $to) (call $b_panel (i32.const 0) (local.get $first) (local.get $r4))))
    (loop $number
      (f64.store (local.get $q) (f64.load (local.get $p)))
      (local.set $q (i32.add (local.get $q) (i32.const 32)))
      (br_if $number (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $end))))
    (local.set $from (i32.add (local.get $from) (local.get $st)))
    (local.set $first (i32.add (local.get $first) (i32.const 1)))
    (br_if $row (local.tee $many (i32.sub (local.get $many) (i32.const 1))))))

;; $n4_panels(line, st, rows, cols, m, r4, back): rows of a matrix to the same rows of it by panels, or back.
;;   line: the first row; st: the bytes from a row to the next. rows, cols: 1 or more. m: the matrix by panels of r4
;;   rows. back: 0 to lay m, 1 to lay the rows.
(func $n4_panels (param $line i32) (param $st i32) (param $rows i32) (param $cols i32) (param $m i32) (param $r4 i32)
  (param $back i32)
  (local $p i32) (local $q i32) (local $c i32)
  ;; from here on r4 counts the bytes of a panel, less the four numbers just passed
  (local.set $r4 (i32.sub (i32.shl (local.get $r4) (i32.const 5)) (i32.const 24)))
  ;; one pass a row, inside it one a number
  (loop $row
    (local.set $p (local.get $line))
    (local.set $q (local.get $m))
    (local.set $c (i32.const 0))
    (loop $number
      (if (local.get $back)
        (then (f64.store (local.get $p) (f64.load (local.get $q))))
        (else (f64.store (local.get $q) (f64.load (local.get $p)))))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (local.set $c (i32.add (local.get $c) (i32.const 1)))
      ;; the next panel after every fourth
      (local.set $q
        (i32.add (local.get $q)
          (select (i32.const 8) (local.get $r4) (i32.and (local.get $c) (i32.const 3)))))
      (br_if $number (i32.lt_u (local.get $c) (local.get $cols))))
    (local.set $line (i32.add (local.get $line) (local.get $st)))
    (local.set $m (i32.add (local.get $m) (i32.const 32)))
    (br_if $row (local.tee $rows (i32.sub (local.get $rows) (i32.const 1))))))

;; $n4_over(m, r4, n): the half over the diagonal of a square by panels takes the half under it.
;;   m: the square; r4: the rows of its panels. n: its rows, 1 or more.
(func $n4_over (param $m i32) (param $r4 i32) (param $n i32)
  (local $a i32) (local $b i32)
  (loop $row
    (local.set $b (i32.const 0))
    (block $done (loop $number
      (br_if $done (i32.ge_u (local.get $b) (local.get $a)))
      (f64.store (i32.add (local.get $m) (call $b_panel (local.get $b) (local.get $a) (local.get $r4)))
        (f64.load (i32.add (local.get $m) (call $b_panel (local.get $a) (local.get $b) (local.get $r4)))))
      (local.set $b (i32.add (local.get $b) (i32.const 1)))
      (br $number)))
    (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $n)))))

;; $n4_mirror(t, n, st): the half over the diagonal of a square of rows takes the half under it, in blocks of 32 by 32
;; for speed alone (S4b's $b_mirror; referee: the end of `Nat::lay_square`).
;;   t: the address. n: its rows, 1 or more. st: the bytes of a row.
(func $n4_mirror (param $t i32) (param $n i32) (param $st i32)
  (local $i0 i32) (local $j0 i32) (local $i i32) (local $j i32) (local $iend i32) (local $jend i32) (local $from i32)
  (local $to i32)
  ;; one pass takes 32 rows, inside it one 32 columns up to the diagonal's block
  (loop $rows
    (local.set $iend
      (select (i32.add (local.get $i0) (i32.const 32)) (local.get $n)
        (i32.lt_u (i32.add (local.get $i0) (i32.const 32)) (local.get $n))))
    (local.set $j0 (i32.const 0))
    (loop $columns
      (local.set $i (local.get $i0))
      (loop $row
        (local.set $jend
          (select (i32.add (local.get $j0) (i32.const 32)) (local.get $i)
            (i32.lt_u (i32.add (local.get $j0) (i32.const 32)) (local.get $i))))
        (local.set $j (local.get $j0))
        (local.set $from
          (i32.add (local.get $t)
            (i32.add (i32.mul (local.get $i) (local.get $st)) (i32.shl (local.get $j) (i32.const 3)))))
        (local.set $to
          (i32.add (local.get $t)
            (i32.add (i32.mul (local.get $j) (local.get $st)) (i32.shl (local.get $i) (i32.const 3)))))
        ;; one pass a number, along its row and up its column
        (block $done (loop $number
          (br_if $done (i32.ge_u (local.get $j) (local.get $jend)))
          (f64.store (local.get $to) (f64.load (local.get $from)))
          (local.set $from (i32.add (local.get $from) (i32.const 8)))
          (local.set $to (i32.add (local.get $to) (local.get $st)))
          (local.set $j (i32.add (local.get $j) (i32.const 1)))
          (br $number)))
        (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $iend))))
      (br_if $columns (i32.le_u (local.tee $j0 (i32.add (local.get $j0) (i32.const 32))) (local.get $i0))))
    (br_if $rows (i32.lt_u (local.tee $i0 (i32.add (local.get $i0) (i32.const 32))) (local.get $n)))))

;; $n4_turn(c, n, st, d, fullest): the square of $A4B turned to its diagonal, and the diagonal in order with the rows
;; of the turn (NATURAL.md B3; referee: `unit`, `jacobi` and `sort` as `Nat::lay_kept` calls them).
;;   c: where the turn goes, n rows of st bytes, st a multiple of 16. n: 1 or more. d: where the diagonal goes, n f64.
;;   fullest: 1 the largest number first, 0 the lowest.
;; Reads and writes $A4B, n rows of st bytes. $LINE4B is its scratch.
;; Must not break: the first of two equal numbers stays first, for the rows between move down one place.
(func $n4_turn (param $c i32) (param $n i32) (param $st i32) (param $d i32) (param $fullest i32)
  (local $i i32) (local $j i32) (local $best i32) (local $o i32) (local $v f64) (local $x f64)
  (call $b_zero (local.get $c) (i32.mul (local.get $n) (local.get $st)))
  (local.set $o (local.get $c))
  (loop $one
    (f64.store (local.get $o) (f64.const 1.0))
    (local.set $o (i32.add (local.get $o) (i32.add (local.get $st) (i32.const 8))))
    (br_if $one (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $b_jacobi (global.get $A4B) (local.get $c) (local.get $n) (local.get $st) (f64.const 0x1p-80))
  ;; the diagonal; from here on n, i, j and best count eight bytes
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  (local.set $i (i32.const 0))
  (local.set $o (global.get $A4B))
  (loop $number
    (f64.store (i32.add (local.get $d) (local.get $i)) (f64.load (i32.add (local.get $o) (local.get $i))))
    (local.set $o (i32.add (local.get $o) (local.get $st)))
    (br_if $number (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
  ;; one pass a place: the number that goes first of those left, and its row, go there
  (local.set $i (i32.const 0))
  (loop $place
    (local.set $best (local.get $i))
    (local.set $v (f64.load (i32.add (local.get $d) (local.get $i))))
    (local.set $j (i32.add (local.get $i) (i32.const 8)))
    (block $done (loop $seek
      (br_if $done (i32.ge_u (local.get $j) (local.get $n)))
      (local.set $x (f64.load (i32.add (local.get $d) (local.get $j))))
      (if (select (f64.gt (local.get $x) (local.get $v)) (f64.lt (local.get $x) (local.get $v)) (local.get $fullest))
        (then
          (local.set $best (local.get $j))
          (local.set $v (local.get $x))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $seek)))
    (if (i32.gt_u (local.get $best) (local.get $i))
      (then
        ;; the row aside, the rows between down one, and the row to its place; o is the row it left
        (local.set $o
          (i32.add (local.get $c) (i32.mul (i32.shr_u (local.get $best) (i32.const 3)) (local.get $st))))
        (call $b_copy (global.get $LINE4B) (local.get $o) (local.get $st))
        (loop $down
          (f64.store (i32.add (local.get $d) (local.get $best))
            (f64.load (i32.sub (i32.add (local.get $d) (local.get $best)) (i32.const 8))))
          (call $b_copy (local.get $o) (i32.sub (local.get $o) (local.get $st)) (local.get $st))
          (local.set $o (i32.sub (local.get $o) (local.get $st)))
          (br_if $down (i32.gt_u (local.tee $best (i32.sub (local.get $best) (i32.const 8))) (local.get $i))))
        (f64.store (i32.add (local.get $d) (local.get $i)) (local.get $v))
        (call $b_copy (local.get $o) (global.get $LINE4B) (local.get $st))))
    (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n)))))

;; ---------------------------------------------------------------------------------------------
;; NATURAL.md B3: the density of the empty orbitals

;; $n4_lay_steps(i, j): the steps of two electrons out of the filled orbitals i and j (NATURAL.md B3; referee
;; `Nat::lay_filled`, 1 to 3): t(a, c) = (ia|jc) / (((e_i + e_j) - e_a) - e_c) and u = 2 t less t with its letters
;; exchanged, each of them turned as well.
;; Reads $STEP4L, $EPS4B, and at $LINE4B the empty levels, endless past the last. Writes $T4N t(a, c), $TX4N t(c, a),
;; $U4N and $UX4N u the same two ways, squares of v4 by panels, a the row; $PQ4B is its scratch.
;; Must not break: a turned number is its own number's bits, not formed again.
(func $n4_lay_steps (param $i i32) (param $j i32)
  (local $v i32) (local $v4 i32) (local $nk i32) (local $nk4 i32) (local $size i32) (local $a i32) (local $c i32)
  (local $p i32) (local $t i32) (local $x i32) (local $end i32) (local $e v128) (local $ea v128) (local $e0 v128)
  (local $e1 v128) (local $q v128) (local $y v128) (local $two v128)
  (local.set $v (i32.load offset=672 (global.get $H4B)))
  (local.set $v4 (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
  (local.set $nk (i32.load offset=896 (global.get $H4B)))
  (local.set $nk4 (i32.and (i32.add (local.get $nk) (i32.const 3)) (i32.const -4)))
  (local.set $size (i32.shl (i32.mul (local.get $nk4) (local.get $v4)) (i32.const 3)))
  (call $b_product
    (i32.add (global.get $STEP4L) (i32.mul (local.get $i) (local.get $size))) (local.get $nk4)
    (i32.add (global.get $STEP4L) (i32.mul (local.get $j) (local.get $size))) (local.get $nk4)
    (local.get $nk) (local.get $v) (local.get $v) (i32.const 0) (global.get $PQ4B))
  (local.set $e
    (f64x2.splat
      (f64.add
        (f64.load (i32.add (global.get $EPS4B) (i32.shl (local.get $i) (i32.const 3))))
        (f64.load (i32.add (global.get $EPS4B) (i32.shl (local.get $j) (i32.const 3)))))))
  (local.set $p (global.get $PQ4B))
  (local.set $t (global.get $T4N))
  ;; one pass four orbitals c, inside it one an orbital a
  (loop $four
    (local.set $e0 (v128.load offset=0 (i32.add (global.get $LINE4B) (i32.shl (local.get $c) (i32.const 3)))))
    (local.set $e1 (v128.load offset=16 (i32.add (global.get $LINE4B) (i32.shl (local.get $c) (i32.const 3)))))
    (local.set $a (i32.const 0))
    (loop $row
      (local.set $x (i32.add (global.get $TX4N) (call $b_panel (local.get $c) (local.get $a) (local.get $v4))))
      (local.set $ea
        (f64x2.sub (local.get $e)
          (v128.load64_splat (i32.add (global.get $LINE4B) (i32.shl (local.get $a) (i32.const 3))))))
      (local.set $q (f64x2.div (v128.load offset=0 (local.get $p)) (f64x2.sub (local.get $ea) (local.get $e0))))
      (v128.store offset=0 (local.get $t) (local.get $q))
      (v128.store64_lane offset=0 0 (local.get $x) (local.get $q))
      (v128.store64_lane offset=32 1 (local.get $x) (local.get $q))
      (local.set $q (f64x2.div (v128.load offset=16 (local.get $p)) (f64x2.sub (local.get $ea) (local.get $e1))))
      (v128.store offset=16 (local.get $t) (local.get $q))
      (v128.store64_lane offset=64 0 (local.get $x) (local.get $q))
      (v128.store64_lane offset=96 1 (local.get $x) (local.get $q))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (local.set $t (i32.add (local.get $t) (i32.const 32)))
      (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v4))))
    (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $v4))))
  ;; u and u turned; one pass two places
  (local.set $two (f64x2.splat (f64.const 2.0)))
  (local.set $a (i32.const 0))
  (local.set $end (i32.shl (i32.mul (local.get $v4) (local.get $v4)) (i32.const 3)))
  (loop $next
    (local.set $q (v128.load (i32.add (global.get $T4N) (local.get $a))))
    (local.set $y (v128.load (i32.add (global.get $TX4N) (local.get $a))))
    (v128.store (i32.add (global.get $U4N) (local.get $a))
      (f64x2.sub (f64x2.mul (local.get $two) (local.get $q)) (local.get $y)))
    (v128.store (i32.add (global.get $UX4N) (local.get $a))
      (f64x2.sub (f64x2.mul (local.get $two) (local.get $y)) (local.get $q)))
    (br_if $next (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end)))))

;; $n4_gain(x, y): the density takes the sum over c of x(c, a) y(c, b), on and under its diagonal (NATURAL.md B3;
;; referee `Nat::lay_filled`, 4 and 5).
;;   x, y: squares of v4 by panels. Reads and writes $D4N; $PQ4B is its scratch.
(func $n4_gain (param $x i32) (param $y i32)
  (local $v i32) (local $v4 i32) (local $c i32) (local $o i32) (local $end i32)
  (local.set $v (i32.load offset=672 (global.get $H4B)))
  (local.set $v4 (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
  (call $b_product (local.get $x) (local.get $v4) (local.get $y) (local.get $v4) (local.get $v) (local.get $v)
    (local.get $v) (i32.const 1) (global.get $PQ4B))
  ;; one pass four columns, from their tile on the diagonal down; inside it one two places
  (loop $four
    (local.set $o (call $b_panel (local.get $c) (local.get $c) (local.get $v4)))
    (local.set $end (call $b_panel (local.get $v4) (local.get $c) (local.get $v4)))
    (loop $next
      (v128.store (i32.add (global.get $D4N) (local.get $o))
        (f64x2.add (v128.load (i32.add (global.get $D4N) (local.get $o)))
          (v128.load (i32.add (global.get $PQ4B) (local.get $o)))))
      (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $end))))
    (br_if $four (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $v4)))))

;; $n4_lay_filled(): stage 12, the density of the empty orbitals by second order (NATURAL.md B3; referee
;; `Nat::lay_filled`).
;; Reads what $n4_lay_steps reads. Writes $D4N, a square of v4 by panels, 0 at its padding places, and its bytes
;; @1064.
;; Must not break: i rising, and in it j from 0 to i; the sum over c of t(a, c) u(b, c), and where i is over j that of
;; t(c, a) u(c, b) after it; twice the whole at the end, then the mirror.
(func $n4_lay_filled
  (local $o i32) (local $v i32) (local $v4 i32) (local $size i32) (local $i i32) (local $j i32) (local $x v128)
  (local.set $o (i32.load offset=668 (global.get $H4B)))
  (local.set $v (i32.load offset=672 (global.get $H4B)))
  (local.set $v4 (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
  (local.set $size (i32.shl (i32.mul (local.get $v4) (local.get $v4)) (i32.const 3)))
  (call $b_zero (global.get $D4N) (local.get $size))
  ;; the empty levels
  (loop $level
    (f64.store (i32.add (global.get $LINE4B) (i32.shl (local.get $i) (i32.const 3)))
      (if (result f64) (i32.lt_u (local.get $i) (local.get $v))
        (then
          (f64.load
            (i32.add (global.get $EPS4B) (i32.shl (i32.add (local.get $o) (local.get $i)) (i32.const 3)))))
        (else (f64.const inf))))
    (br_if $level (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $v4))))
  (local.set $i (i32.const 0))
  ;; one pass a filled orbital, inside it one another up to it
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (call $n4_lay_steps (local.get $i) (local.get $j))
      (call $n4_gain (global.get $TX4N) (global.get $UX4N))
      (if (i32.gt_u (local.get $i) (local.get $j))
        (then (call $n4_gain (global.get $T4N) (global.get $U4N))))
      (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  ;; twice, and the mirror
  (local.set $i (i32.const 0))
  (local.set $x (f64x2.splat (f64.const 2.0)))
  (loop $next
    (v128.store (i32.add (global.get $D4N) (local.get $i))
      (f64x2.mul (local.get $x) (v128.load (i32.add (global.get $D4N) (local.get $i)))))
    (br_if $next (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $size))))
  (call $n4_over (global.get $D4N) (local.get $v4) (local.get $v))
  (i32.store offset=1064 (global.get $H4B) (local.get $size)))  ;; stage 12's bytes

;; ---------------------------------------------------------------------------------------------
;; NATURAL.md B3: the kept orbitals

;; $n4_lay_kept() -> i32: stages 13 to 15: the density turned to its diagonal, the orbitals over the bar, and those by
;; their levels (NATURAL.md B3; referee `Nat::lay_kept`).
;; Reads $D4N, $EPS4B, $ORB4B, the bar @520. Result: the kept orbitals; or -1 past 180 of them, and then stage 13
;; stands alone.
;; Writes $FULL4N, $KEEP4N, $EPS4N, the bytes of the three @1068 @1072 @1076, and the electrons left out @928.
;; $TURN4N, $T4N, $TX4N, $U4N, $A4B, $PC4B, $PH4B, $PQ4B, $PM4B and $LINE4B are its scratch.
;; Must not break: the front of the fullest first whose electrons are over the bar, every one where the bar is 0; the
;; others' sum in that order from 0; the field between the kept ones by the empty levels; the turn of the turn.
(func $n4_lay_kept (result i32)
  (local $h i32) (local $n i32) (local $st i32) (local $o i32) (local $v i32) (local $v4 i32) (local $sv i32)
  (local $k i32) (local $k4 i32) (local $sk i32) (local $p i32) (local $a i32) (local $from i32) (local $to i32)
  (local $lost f64) (local $bar f64) (local $e v128)
  (local.set $h (global.get $H4B))
  (local.set $bar (f64.load offset=520 (local.get $h)))  ;; the bar
  (local.set $n (i32.load offset=648 (local.get $h)))
  (local.set $st (i32.shl (i32.load offset=652 (local.get $h)) (i32.const 3)))
  (local.set $o (i32.load offset=668 (local.get $h)))
  (local.set $v (i32.load offset=672 (local.get $h)))
  (local.set $v4 (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))
  (local.set $sv (i32.shl (i32.and (i32.add (local.get $v) (i32.const 1)) (i32.const -2)) (i32.const 3)))
  ;; the density to its diagonal, the fullest first
  (call $b_zero (global.get $A4B) (i32.mul (local.get $v) (local.get $sv)))
  (call $n4_panels (global.get $A4B) (local.get $sv) (local.get $v) (local.get $v) (global.get $D4N) (local.get $v4)
    (i32.const 1))
  (call $n4_turn (global.get $TURN4N) (local.get $v) (local.get $sv) (global.get $FULL4N) (i32.const 1))
  (i32.store offset=1068 (local.get $h) (i32.shl (local.get $v) (i32.const 3)))  ;; stage 13's bytes
  ;; those over the bar, or every one
  (block $front (loop $over
    (br_if $front (i32.ge_u (local.get $k) (local.get $v)))
    (br_if $front
      (i32.eqz
        (i32.or (f64.eq (local.get $bar) (f64.const 0))
          (f64.gt (f64.load (i32.add (global.get $FULL4N) (i32.shl (local.get $k) (i32.const 3))))
            (local.get $bar)))))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $over)))
  ;; the electrons of the others
  (local.set $p (local.get $k))
  (block $done (loop $left
    (br_if $done (i32.ge_u (local.get $p) (local.get $v)))
    (local.set $lost
      (f64.add (local.get $lost) (f64.load (i32.add (global.get $FULL4N) (i32.shl (local.get $p) (i32.const 3))))))
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (br $left)))
  (f64.store offset=928 (local.get $h) (local.get $lost))  ;; the electrons left out
  (if (i32.gt_u (local.get $k) (global.get $VOIDA4)) (then (return (i32.const -1))))
  (if (i32.eqz (local.get $k)) (then (return (i32.const 0))))
  (local.set $k4 (i32.and (i32.add (local.get $k) (i32.const 3)) (i32.const -4)))
  (local.set $sk (i32.shl (i32.and (i32.add (local.get $k) (i32.const 1)) (i32.const -2)) (i32.const 3)))
  ;; W, a kept orbital a column, and W with each row times its empty level
  (call $n4_columns (global.get $TURN4N) (local.get $sv) (i32.const 0) (local.get $k) (local.get $v) (global.get $T4N)
    (local.get $v4))
  (local.set $from (global.get $T4N))
  (local.set $to (global.get $TX4N))
  (local.set $p (i32.const 0))
  (loop $four
    (local.set $a (i32.const 0))
    (loop $row
      (local.set $e
        (v128.load64_splat
          (i32.add (global.get $EPS4B)
            (i32.shl
              (i32.add (local.get $o)
                (select (local.get $a) (i32.const 0) (i32.lt_u (local.get $a) (local.get $v))))
              (i32.const 3)))))
      (v128.store offset=0 (local.get $to) (f64x2.mul (v128.load offset=0 (local.get $from)) (local.get $e)))
      (v128.store offset=16 (local.get $to) (f64x2.mul (v128.load offset=16 (local.get $from)) (local.get $e)))
      (local.set $from (i32.add (local.get $from) (i32.const 32)))
      (local.set $to (i32.add (local.get $to) (i32.const 32)))
      (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v4))))
    (br_if $four (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 4))) (local.get $k))))
  ;; the field between the kept ones, to its diagonal, the lowest first
  (call $b_product (global.get $TX4N) (local.get $v4) (global.get $T4N) (local.get $v4) (local.get $v) (local.get $k)
    (local.get $k) (i32.const 1) (global.get $PQ4B))
  (call $n4_over (global.get $PQ4B) (local.get $k4) (local.get $k))
  (call $b_zero (global.get $A4B) (i32.mul (local.get $k) (local.get $sk)))
  (call $n4_panels (global.get $A4B) (local.get $sk) (local.get $k) (local.get $k) (global.get $PQ4B) (local.get $k4)
    (i32.const 1))
  (local.set $to (i32.add (global.get $EPS4N) (i32.shl (local.get $o) (i32.const 3))))
  (call $n4_turn (global.get $U4N) (local.get $k) (local.get $sk) (local.get $to) (i32.const 0))
  ;; the filled levels in front of them
  (local.set $p (i32.const 0))
  (loop $level
    (f64.store (i32.add (global.get $EPS4N) (i32.shl (local.get $p) (i32.const 3)))
      (f64.load (i32.add (global.get $EPS4B) (i32.shl (local.get $p) (i32.const 3)))))
    (br_if $level (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $o))))
  ;; the kept orbitals over the functions: the empty ones by the first turn, then by the second
  (call $n4_panels
    (i32.add (global.get $ORB4B)
      (i32.mul (i32.add (i32.load offset=664 (local.get $h)) (local.get $o)) (local.get $st)))
    (local.get $st) (local.get $v) (local.get $n) (global.get $PC4B) (local.get $v4) (i32.const 0))
  (call $b_product (global.get $T4N) (local.get $v4) (global.get $PC4B) (local.get $v4) (local.get $v) (local.get $k)
    (local.get $n) (i32.const 0) (global.get $PH4B))
  (call $n4_columns (global.get $U4N) (local.get $sk) (i32.const 0) (local.get $k) (local.get $k) (global.get $PM4B)
    (local.get $k4))
  (call $b_product (global.get $PM4B) (local.get $k4) (global.get $PH4B) (local.get $k4) (local.get $k) (local.get $k)
    (local.get $n) (i32.const 0) (global.get $PQ4B))
  (call $b_zero (global.get $KEEP4N) (i32.mul (local.get $k) (local.get $st)))
  (call $n4_panels (global.get $KEEP4N) (local.get $st) (local.get $k) (local.get $n) (global.get $PQ4B)
    (local.get $k4) (i32.const 1))
  (i32.store offset=1072 (local.get $h) (i32.mul (local.get $k) (local.get $st)))  ;; stage 14's bytes
  (i32.store offset=1076 (local.get $h)
    (i32.shl (i32.add (local.get $o) (local.get $k)) (i32.const 3)))  ;; stage 15's bytes
  (local.get $k))

;; ---------------------------------------------------------------------------------------------
;; NATURAL.md B4 and B5: the turned columns and the square

;; $n4_lay_columns(k): stage 16: each column turned to the filled and the kept orbitals on both sides (NATURAL.md B4;
;; referee `Nat::lay_columns`).
;;   k: the kept orbitals, 1 or more.
;; Reads $COL4L, $ORB4B, $KEEP4N. Writes $COL4N, a row a pair p >= q of the m = o + k orbitals, a number a column, 0
;; from the last column to a multiple of four; its bytes @1080. $PC4B, $PH4B, $PQ4B and $PM4B are its scratch.
(func $n4_lay_columns (param $k i32)
  (local $h i32) (local $n i32) (local $n4 i32) (local $st i32) (local $w i32) (local $o i32) (local $m i32)
  (local $m4 i32) (local $nk i32) (local $row i32) (local $size i32) (local $l i32) (local $c i32) (local $p i32)
  (local $q i32) (local $from i32) (local $to i32)
  (local.set $h (global.get $H4B))
  (local.set $n (i32.load offset=648 (local.get $h)))
  (local.set $st (i32.shl (i32.load offset=652 (local.get $h)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (local.get $h)))
  (local.set $w (i32.shl (i32.load offset=660 (local.get $h)) (i32.const 3)))
  (local.set $o (i32.load offset=668 (local.get $h)))
  (local.set $nk (i32.load offset=896 (local.get $h)))
  (local.set $row (i32.shl (i32.and (i32.add (local.get $nk) (i32.const 3)) (i32.const -4)) (i32.const 3)))
  (local.set $m (i32.add (local.get $o) (local.get $k)))
  (local.set $m4 (i32.and (i32.add (local.get $m) (i32.const 3)) (i32.const -4)))
  (local.set $size
    (i32.mul (i32.shr_u (i32.mul (local.get $m) (i32.add (local.get $m) (i32.const 1))) (i32.const 1))
      (local.get $row)))
  ;; the orbitals as columns, the filled and then the kept
  (call $b_zero (global.get $PC4B) (i32.shl (i32.mul (local.get $n4) (local.get $m4)) (i32.const 3)))
  (call $n4_columns
    (i32.add (global.get $ORB4B) (i32.mul (i32.load offset=664 (local.get $h)) (local.get $st))) (local.get $st)
    (i32.const 0) (local.get $o) (local.get $n) (global.get $PC4B) (local.get $n4))
  (call $n4_columns (global.get $KEEP4N) (local.get $st) (local.get $o) (local.get $k) (local.get $n)
    (global.get $PC4B) (local.get $n4))
  (call $b_zero (global.get $COL4N) (local.get $size))
  (local.set $l (global.get $COL4L))
  ;; one pass a column, inside it one an orbital p, inside that one an orbital q up to it
  (loop $column
    (call $b_spread (local.get $l) (global.get $PM4B))
    (call $b_product (global.get $PM4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
      (local.get $n) (local.get $m) (i32.const 0) (global.get $PH4B))
    (call $b_product (global.get $PH4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
      (local.get $m) (local.get $m) (i32.const 1) (global.get $PQ4B))
    (local.set $to (i32.add (global.get $COL4N) (i32.shl (local.get $c) (i32.const 3))))
    (local.set $p (i32.const 0))
    (loop $first
      (local.set $from (i32.add (global.get $PQ4B) (i32.shl (local.get $p) (i32.const 5))))
      (local.set $q (i32.const 0))
      (loop $second
        (f64.store (local.get $to) (f64.load (local.get $from)))
        (local.set $to (i32.add (local.get $to) (local.get $row)))
        (local.set $q (i32.add (local.get $q) (i32.const 1)))
        ;; the next panel after every fourth
        (local.set $from
          (i32.add (local.get $from)
            (select (i32.const 8) (i32.sub (i32.shl (local.get $m4) (i32.const 5)) (i32.const 24))
              (i32.and (local.get $q) (i32.const 3)))))
        (br_if $second (i32.le_u (local.get $q) (local.get $p))))
      (br_if $first (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $m))))
    (local.set $l (i32.add (local.get $l) (local.get $w)))
    (br_if $column (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $nk))))
  (i32.store offset=1080 (local.get $h) (local.get $size)))  ;; stage 16's bytes

;; $n4_lay_square(k): stage 17: (pq|rs) over the filled and the kept orbitals, the sum over the columns (NATURAL.md
;; B5; referee `Nat::lay_square`).
;;   k: the kept orbitals, 1 or more.
;; Reads $COL4N. Writes $G4N, np rows of np numbers rounded up to even, 0 at the last place where np is odd; its bytes
;; @1084. $a4_prod's packed sides are its scratch.
;; Must not break: the rows go 256 to a product, each up to the block's last column, and the mirror gives the rest.
(func $n4_lay_square (param $k i32)
  (local $m i32) (local $np i32) (local $sp i32) (local $nk i32) (local $row i32) (local $r i32) (local $e i32)
  (local.set $m (i32.add (i32.load offset=668 (global.get $H4B)) (local.get $k)))
  (local.set $np (i32.shr_u (i32.mul (local.get $m) (i32.add (local.get $m) (i32.const 1))) (i32.const 1)))
  (local.set $sp (i32.shl (i32.and (i32.add (local.get $np) (i32.const 1)) (i32.const -2)) (i32.const 3)))
  (local.set $nk (i32.load offset=896 (global.get $H4B)))
  (local.set $row (i32.shl (i32.and (i32.add (local.get $nk) (i32.const 3)) (i32.const -4)) (i32.const 3)))
  (call $b_zero (global.get $G4N) (i32.mul (local.get $np) (local.get $sp)))
  ;; one pass a block of rows, from r to before e
  (loop $block
    (local.set $e
      (select (i32.add (local.get $r) (i32.const 256)) (local.get $np)
        (i32.lt_u (i32.add (local.get $r) (i32.const 256)) (local.get $np))))
    (call $a4_prod (f64.const 1.0)
      (i32.add (global.get $COL4N) (i32.mul (local.get $r) (local.get $row))) (local.get $row) (i32.const 8)
      (global.get $COL4N) (local.get $row) (i32.const 8)
      (i32.sub (local.get $e) (local.get $r)) (local.get $e) (local.get $nk)
      (i32.add (global.get $G4N) (i32.mul (local.get $r) (local.get $sp))) (local.get $sp))
    (br_if $block (i32.lt_u (local.tee $r (local.get $e)) (local.get $np))))
  (call $n4_mirror (global.get $G4N) (local.get $np) (local.get $sp))
  (i32.store offset=1084 (global.get $H4B) (i32.mul (local.get $np) (local.get $sp))))  ;; stage 17's bytes

;; ---------------------------------------------------------------------------------------------
;; NATURAL.md B2: a solve past second order, and the calls

;; $n4_solve(reach, alone) -> i32: from second order to CCSD(T) in the orbitals that second order fills (NATURAL.md
;; B2; referee `Nat::solve` and the end of `Lim4::whole`).
;;   reach: 2 CCSD, 3 CCSD(T). alone: 1 where one side gives the functions, which takes the amplitudes' tighter stop.
;; Result: 0; or a refusal's code, 11 past 180 kept orbitals or 13 where the amplitudes do not settle.
;; Reads level 1 @712 and what $l_second left. Writes the amplitudes' cycles @744, levels 2 and 3 @720 @728, the kept
;; orbitals, the electrons left out and second order in the kept ones, f64 @920 @928 @936, and @608, 1 where the
;; amplitudes have run.
;; Must not break: level 2 is second order over every empty orbital and CCSD less second order in the kept ones; with
;; no orbital kept nothing is added.
(func $n4_solve (param $reach i32) (param $alone i32) (result i32)
  (local $h i32) (local $k i32) (local $code i32)
  (local.set $h (global.get $H4B))
  (call $n4_lay_filled)
  (local.set $k (call $n4_lay_kept))
  (if (i32.lt_s (local.get $k) (i32.const 0)) (then (return (i32.const 11))))
  (f64.store offset=720 (local.get $h) (f64.load offset=712 (local.get $h)))
  (if (local.get $k)
    (then
      (call $n4_lay_columns (local.get $k))
      (call $n4_lay_square (local.get $k))
      (local.set $code
        (call $amps4b (i32.load offset=668 (local.get $h)) (local.get $k) (global.get $EPS4N) (global.get $G4N)
          (local.get $reach) (local.get $alone)))
      (i32.store offset=608 (local.get $h) (i32.const 1))  ;; the amplitudes have run
      (i32.store offset=744 (local.get $h) (i32.load offset=24 (global.get $HA4)))  ;; their cycles
      (if (local.get $code) (then (return (local.get $code))))
      (f64.store offset=920 (local.get $h) (f64.convert_i32_u (local.get $k)))  ;; the kept orbitals
      (f64.store offset=936 (local.get $h) (f64.load offset=0 (global.get $HA4)))  ;; second order in them
      (f64.store offset=720 (local.get $h)
        (f64.add (f64.load offset=712 (local.get $h))
          (f64.sub (f64.load offset=8 (global.get $HA4)) (f64.load offset=0 (global.get $HA4)))))))
  (if (i32.gt_u (local.get $reach) (i32.const 2))
    (then
      (f64.store offset=728 (local.get $h) (f64.load offset=720 (local.get $h)))
      (if (local.get $k)
        (then
          (f64.store offset=728 (local.get $h)
            (f64.add (f64.load offset=720 (local.get $h)) (f64.load offset=16 (global.get $HA4))))))))
  (i32.const 0))

;; $d_bar(k) (export "d_bar"): the bar on an orbital's electrons from here on: 0, none, and every empty orbital is
;; kept; k from 1 to 60, 2^-k, and those that hold more are kept. Under 0 it is 0, past 60 it is 60. An init keeps it
;; (NATURAL.md B2; referee `Lim4::over`).
(func $d_bar (export "d_bar") (param $k i32)
  (if (i32.lt_s (local.get $k) (i32.const 0)) (then (local.set $k (i32.const 0))))
  (if (i32.gt_s (local.get $k) (i32.const 60)) (then (local.set $k (i32.const 60))))
  (f64.store offset=520 (global.get $H4B)
    (if (result f64) (local.get $k)
      (then
        (f64.reinterpret_i64
          (i64.shl (i64.extend_i32_u (i32.sub (i32.const 1023) (local.get $k))) (i64.const 52))))
      (else (f64.const 0)))))

;; $d_ways(p, to): a pair both ways, of five numbers of A, B, AB, and A and B in the functions of both (referee: `two`
;; of `Lim4::deep_pair`).
;;   p: the five f64. to: where the pair as solved goes, and then the pair in its own functions.
(func $d_ways (param $p i32) (param $to i32)
  (f64.store offset=0 (local.get $to)
    (f64.sub (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=0 (local.get $p)))
      (f64.load offset=8 (local.get $p))))
  (f64.store offset=8 (local.get $to)
    (f64.sub (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=24 (local.get $p)))
      (f64.load offset=32 (local.get $p)))))

;; $d_pair() -> i32 (export "d_pair"): sides 0 and 1 as p_solve(4) takes them, by CCSD(T) in aug-cc-pVTZ, whatever the
;; space and the reach stand at, over the bar as it stands, and what it adds to second order, both ways (NATURAL.md
;; B2; referee `Lim4::deep_pair`). The space stands again at the end.
;; Result: 1, and d_part's twelve numbers written; or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12,
;; 13 or 14.
;; Must not break: a solve's step is its level by CCSD(T) less its level by second order; the step of the pair is half
;; the sum of its two ways.
(func $d_pair (export "d_pair") (result i32)
  (local $h i32) (local $stood i32) (local $ret i32) (local $j i32) (local $l i32) (local $g i32)
  (local.set $h (global.get $H4B))
  (if (i32.or (i32.eqz (i32.load offset=612 (local.get $h))) (i32.eqz (i32.load offset=616 (local.get $h))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (local.set $stood (i32.load offset=512 (local.get $h)))
  (i32.store offset=512 (local.get $h) (i32.const 2))
  (local.set $ret (call $b_solves (i64.const 0x2313332211) (i32.const 5) (i32.const 3) (i32.const 0)))
  (i32.store offset=512 (local.get $h) (local.get $stood))
  (if (i32.eqz (local.get $ret)) (then (return (i32.const 0))))
  ;; four rows of five numbers: the step, CCSD's share of it, second order, second order in the kept orbitals. One
  ;; pass a solve; j counts eight bytes, a level 32, what a solve kept 24
  (loop $solve
    (local.set $l (i32.add (local.get $h) (i32.shl (local.get $j) (i32.const 2))))
    (local.set $g (i32.add (global.get $GRAM4B) (local.get $j)))
    (f64.store offset=0 (local.get $g)
      (f64.sub (f64.load offset=312 (local.get $l)) (f64.load offset=296 (local.get $l))))
    (f64.store offset=40 (local.get $g)
      (f64.sub (f64.load offset=304 (local.get $l)) (f64.load offset=296 (local.get $l))))
    (f64.store offset=80 (local.get $g)
      (f64.sub (f64.load offset=296 (local.get $l)) (f64.load offset=288 (local.get $l))))
    (f64.store offset=120 (local.get $g)
      (f64.load offset=1104 (i32.add (local.get $h) (i32.mul (local.get $j) (i32.const 3)))))
    (br_if $solve (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 40))))
  (call $d_ways (global.get $GRAM4B) (i32.add (local.get $h) (i32.const 976)))  ;; parts 1 and 2
  (call $d_ways (i32.add (global.get $GRAM4B) (i32.const 40)) (i32.add (local.get $h) (i32.const 992)))  ;; 3 and 4
  (call $d_ways (i32.add (global.get $GRAM4B) (i32.const 80)) (i32.add (local.get $h) (i32.const 1024)))  ;; 7 and 8
  (call $d_ways (i32.add (global.get $GRAM4B) (i32.const 120)) (i32.add (local.get $h) (i32.const 1040)))  ;; 9 and 10
  (f64.store offset=968 (local.get $h)
    (f64.mul (f64.add (f64.load offset=976 (local.get $h)) (f64.load offset=984 (local.get $h)))
      (f64.const 0.5)))  ;; the step
  (f64.store offset=1008 (local.get $h) (f64.load offset=1136 (local.get $h)))  ;; the pair's kept orbitals
  (f64.store offset=1016 (local.get $h) (f64.load offset=1144 (local.get $h)))  ;; the electrons it leaves out
  (i32.const 1))

;; $d_part(k) -> f64 (export "d_part"): what the last d_pair ended in, hartree (NATURAL.md B2; referee `Head::step`):
;; 0 the step of the pair, CCSD(T) less second order, the middle of its two ways; 1 as solved; 2 in the pair's
;; functions; 3 and 4 CCSD's share of each; 5 the pair's kept orbitals; 6 the electrons that it leaves out; 7 and
;; 8 second order over every empty orbital, as solved and in the pair's functions; 9 and 10 the same in the kept
;; ones. 0.0 for any other k.
(func $d_part (export "d_part") (param $k i32) (result f64)
  (call $b_number (i32.const 968) (local.get $k) (i32.const 12)))

;; $d_kept(k) -> f64 (export "d_kept"): of the last solve that stood: 0 its kept orbitals, 1 the electrons that it
;; left out, 2 second order in the kept ones, hartree (referee `Head::kept`); 0.0 where it did not go past second
;; order, and for any other k.
(func $d_kept (export "d_kept") (param $k i32) (result f64)
  (call $b_number (i32.const 944) (local.get $k) (i32.const 3)))
