;; =====================================================================================================
;; 97t_triple4.wat -- tier S4t, three molecules' electrons solved together.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Three molecules stand beside each other. The kernel finds the energy of each alone, of each two and of the three.
;;   From the three it takes every pair away and gives every one back. What is left is the third's: no pair alone has
;;   it, and no sum of pairs holds it. Each energy has two parts. First every electron stands in the mean of the
;;   others. Then two electrons at a time step aside for each other, all such steps at once, until nothing moves.
;;   The kernel also lays a field on one molecule and reads how far its cloud bends.
;;
;; WHY IT EXISTS.
;;   It is the fifth step up from the hadron (briefs/THIRD.md). S4p solves two molecules by every way their electrons
;;   stand, and three waters have 2,944,581,696 such ways. This tier solves three by coupled cluster with single and
;;   double excitations, all electrons in it, and hands the molecule's law the numbers its pairs have none of. Tests
;;   T0 to T4, gate4t.mjs.
;;   Declared: the basis, 98e_table4e.wat. Computed: every number that follows from it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule.
;;   Many water molecules together make a drop." The third is what a drop has over its pairs. Straight line step 7
;;   (a thing is a pattern that closes). Nothing here is drawn; holon-draw-ladder draws the rung's live scene.
;;
;; LEAN. none.
;;
;; SPEC.    engine/kernel/briefs/THIRD.md, B1 to B3.
;; REFEREE. engine/crates/holon-kernel-ref/src/triple4.rs, `Triple4`: `init`, `atom`, `solve`, `bend`, `stage` and the
;;          fields of its `Head`; its head writes the equations out. Each function below names its own. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of src_s4t/00_memory.wat, where every layout stands).
;;   $H4T 0x761C000, 512 bytes: the header. $SIDE4T 0x761C200, 960: the three molecules' counts and nuclei. $TRI4T
;;   0x761C5C0, 2,688: the places of pairs. $FSIDE4T 0x761D040 and $START4T 0x761D0C0: whose a function is, and an
;;   atom's own electrons in it. $ONE4T 0x761D180, 14,848: stage 0.
;;   $WHO4T 0x7620B80 to $SQ4T 0x7626040: the part in hand over its functions, $ORB4T 0x7622580 (stage 2) with them.
;;   $FOV4T 0x7626EC0 to $ENS4T 0x762AA40: a turn's sums, and the energies of a call.
;;   $TWO4T 0x762B000, $MEAN4T, $HALF4T, $OVER4T 0x7765100 (stage 3), 428,736 each, $WIDA4T and $WIDB4T: the
;;   repulsion on its way to the orbitals.
;;   $K4T 0x795D700 to $LA4T 0x7FEDFC0, 53,680 bytes: the integrals in the orders a turn reads, the amplitudes $T4T
;;   0x7C00CC0 (stages 4 and 5), the residuals $R4T (stage 6), $Y4T, $X4T, $Z4T, $S4T, $W4T and $LA4T (stages 7 to
;;   12), and what stands between them.
;;   Read but owned by 97e_exact4.wat: $H4E, $BASE4E, $NUC4E, $SHL4E, $PAIR4E, $ROWS4E, $ONE4E, $TWO4E (stage 1).
;;   This tier writes the nuclei, the shells and their pairs there.
;;
;; CALLS.     $e_init, $e_count, $e_lay_shells, $e_lay_pair, $e_lay_pull, $e_lay_push, $e_jacobi, $e_dot, $e_copy,
;;            $e_zero and the globals $e_CLOSE and $e_I3, of 97e_exact4.wat, and the page map.
;; CALLED BY. no other fragment.
;; EXPORTS.   t_init, t_atom, t_solve, t_bend, t_atoms, t_electrons, t_orbitals, t_sweeps, t_turns, t_refusals, t_why,
;;            t_resid, t_third, t_energy, t_mean, t_alpha, t_stage.
;; CERTIFIED. pins4t.json, PINS4T_SHAPE.md; gate4t.mjs, plants4t.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. $t_prod gives each number of a table its terms one
;;   by one, from what stands there. $t_cross runs the product of two rows in two lanes, the even places and the odd
;;   ones, from +0.0, adds the two, and adds that to the table. Every other sum adds its terms one by one in the order
;;   of its loop, but where $e_dot stands. How many rows and columns a pass takes is speed alone, and no bit hangs on
;;   it. A place past a row's last number holds 0. A refused call writes no reading but refusals and why.
;;   Every loop is tested at its bottom: its count is 1 or more by the sizes, or a test of the count stands in front.
;;   A part has a filled orbital, for each of its sides has a nucleus and every electron its pair, and the amplitudes
;;   are laid where it has an empty one.
;;
;; CONSTANTS.
;;   $t_M60 = 0x1p-60 = 8.7e-19 = (2^-30)^2 hartree^2: the squares of what is left where the mean field stops, its
;;   rotations stop and the amplitudes stop. $t_FIELD = 0.0078125 = 2^-7 atomic units, the field of t_bend; 16384.0 =
;;   2^14, one over its square. 0x1.5798ee2308c3ap-27 = 1e-8, the least pivot of the overlap. 100 sweeps and 100
;;   turns, the most a part takes. 0x7653421: the seven parts, a hex digit each from the lowest up, a bit a side: A,
;;   B, C, AB, AC, BC, ABC.
;;   Bytes. 320 = 32 + 9 x 32, a side's record; 960, three of them. 128 = 32 x 4, a row of $TRI4T. 44 = 11 x 4, the
;;   bytes of stages 2 to 12 in the header. 48 and 16, six columns and two. 96, a pair of shells, 120 = 15 f64, an
;;   element of $BASE4E, 640 to 673 the tables of $TAB4E, as S4e has them. 255, the charge's eight bits of $e_count's
;;   word.
;;   0xcbf29ce484222325 and 0x100000001b3: the FNV-1a 64 offset basis and prime.
;; =====================================================================================================


;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal and its source.
(global $t_M60   f64 (f64.const 0x1p-60))
(global $t_FIELD f64 (f64.const 0.0078125))

;; $t_refuse(code, ret) -> i32: count a refusal and keep its code (THIRD.md B2; referee `Triple4::refuse`).
;;   code: 1 to 10, as B2 lists them. ret: what the call returns.
;; Result: ret. Reads and writes refusals @20; writes why @24.
(func $t_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=20 (global.get $H4T) (i32.add (i32.load offset=20 (global.get $H4T)) (i32.const 1)))  ;; refusals
  (i32.store offset=24 (global.get $H4T) (local.get $code))  ;; why
  (local.get $ret))

;; $t_tri(i, j) -> i32: the place of the pair (i, j) in a packed triangle (referee `tri`).
;;   i, j: under 21, in either order. Reads $TRI4T.
(func $t_tri (param $i i32) (param $j i32) (result i32)
  (i32.load
    (i32.add (i32.add (global.get $TRI4T) (i32.shl (local.get $i) (i32.const 7)))
      (i32.shl (local.get $j) (i32.const 2)))))

;; $t_even(k) -> i32: k rounded up to even, in bytes of f64 (referee `Size::of`, `even`).
(func $t_even (param $k i32) (result i32)
  (i32.shl (i32.and (i32.add (local.get $k) (i32.const 1)) (i32.const -2)) (i32.const 3)))

;; $t_init() (export "t_init"): no nuclei, every reading 0 (THIRD.md B2; referee `Triple4::init`).
;; Writes what $e_init writes, $H4T, $SIDE4T and $TRI4T.
(func $t_init (export "t_init")
  (local $i i32) (local $j i32) (local $v i32)
  (call $e_init)
  (call $e_zero (global.get $H4T) (i32.const 512))
  (call $e_zero (global.get $SIDE4T) (i32.const 960))
  ;; the pairs in the order they stand in the triangle: one pass a row, inside it one a pair, laid both ways round
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (i32.store
        (i32.add (i32.add (global.get $TRI4T) (i32.shl (local.get $i) (i32.const 7)))
          (i32.shl (local.get $j) (i32.const 2)))
        (local.get $v))
      (i32.store
        (i32.add (i32.add (global.get $TRI4T) (i32.shl (local.get $j) (i32.const 7)))
          (i32.shl (local.get $i) (i32.const 2)))
        (local.get $v))
      (local.set $v (i32.add (local.get $v) (i32.const 1)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (global.get $ORBS4T)))))

;; $t_atom(side, z, a, x, y, w) -> i32 (export "t_atom"): set a nucleus of one of the three molecules at a point
;; (THIRD.md B2; referee `Triple4::atom`).
;;   side: 0, 1 or 2, the molecule. z, a: the nucleus's protons and nucleons. x, y, w: its place, bohr.
;; Result: its index in that molecule; -1 and a refusal of code 1 (no such words), 2 (no row in the basis), 3 (no such
;; side, or nine stand in the three together) or 4 (a place that is not finite, or within 0.01 bohr of a nucleus of
;; any of the three).
;; Reads and writes atoms @0 and electrons @4 of $H4T, and the side's record in $SIDE4T.
(func $t_atom (export "t_atom") (param $side i32) (param $z i32) (param $a i32) (param $x f64) (param $y f64)
  (param $w f64) (result i32)
  (local $c i32) (local $me i32) (local $m i32) (local $t i32) (local $p i32) (local $end i32) (local $dx f64)
  (local $dy f64) (local $dz f64)
  (local.set $c (call $e_count (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $c) (i32.const 0))
    (then (return (call $t_refuse (i32.sub (i32.const 0) (local.get $c)) (i32.const -1)))))
  (if (i32.or
        (i32.gt_u (local.get $side) (i32.const 2))
        (i32.eq (i32.load offset=0 (global.get $H4T)) (global.get $NUCS4T)))
    (then (return (call $t_refuse (i32.const 3) (i32.const -1)))))
  ;; a number less itself is 0 and nothing else is
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $y) (local.get $y)) (f64.const 0.0)))
        (f64.ne (f64.sub (local.get $w) (local.get $w)) (f64.const 0.0)))
    (then (return (call $t_refuse (i32.const 4) (i32.const -1)))))
  ;; one pass a side, inside it one a nucleus that stands
  (local.set $t (global.get $SIDE4T))
  (loop $molecule
    (local.set $p (i32.add (local.get $t) (i32.const 32)))
    (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (local.get $t)) (i32.const 5))))
    (if (i32.lt_u (local.get $p) (local.get $end))
      (then
        (loop $other
          (local.set $dx (f64.sub (local.get $x) (f64.load offset=0 (local.get $p))))
          (local.set $dy (f64.sub (local.get $y) (f64.load offset=8 (local.get $p))))
          (local.set $dz (f64.sub (local.get $w) (f64.load offset=16 (local.get $p))))
          (if (f64.lt
                (f64.add
                  (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                  (f64.mul (local.get $dz) (local.get $dz)))
                (global.get $e_CLOSE))
            (then (return (call $t_refuse (i32.const 4) (i32.const -1)))))
          (br_if $other (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))))
    (br_if $molecule
      (i32.lt_u
        (local.tee $t (i32.add (local.get $t) (i32.const 320)))
        (i32.add (global.get $SIDE4T) (i32.const 960)))))
  ;; its record
  (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $side) (i32.const 320))))
  (local.set $m (i32.load offset=0 (local.get $me)))
  (local.set $p (i32.add (i32.add (local.get $me) (i32.const 32)) (i32.shl (local.get $m) (i32.const 5))))
  (f64.store offset=0 (local.get $p) (local.get $x))
  (f64.store offset=8 (local.get $p) (local.get $y))
  (f64.store offset=16 (local.get $p) (local.get $w))
  (i32.store offset=24 (local.get $p) (i32.and (local.get $c) (i32.const 255)))
  (local.set $c (i32.shr_u (local.get $c) (i32.const 8)))
  (i32.store offset=0 (local.get $me) (i32.add (local.get $m) (i32.const 1)))  ;; the side's atoms
  (i32.store offset=4 (local.get $me) (i32.add (i32.load offset=4 (local.get $me)) (local.get $c)))  ;; its electrons
  (i32.store offset=0 (global.get $H4T) (i32.add (i32.load offset=0 (global.get $H4T)) (i32.const 1)))  ;; atoms
  (i32.store offset=4 (global.get $H4T) (i32.add (i32.load offset=4 (global.get $H4T)) (local.get $c)))  ;; electrons
  (local.get $m))

;; $t_check(mask) -> i32: the code that refuses the sides a mask names, or 0 (THIRD.md B2; referee
;; `Triple4::check`).
;;   mask: a bit a side.
;; Result: 5 where they have no nucleus, 6 past 21 functions, 10 where a side has an electron without its pair.
;; Reads $SIDE4T.
(func $t_check (param $mask i32) (result i32)
  (local $s i32) (local $me i32) (local $p i32) (local $end i32) (local $atoms i32) (local $n i32) (local $odd i32)
  ;; one pass a side, inside it one a nucleus
  (loop $side
    (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))
    (if (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
      (then
        (local.set $p (i32.add (local.get $me) (i32.const 32)))
        (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5))))
        (if (i32.lt_u (local.get $p) (local.get $end))
          (then
            (loop $nucleus
              (local.set $n
                (i32.add (local.get $n)
                  (select (i32.const 5) (i32.const 1) (i32.gt_u (i32.load offset=24 (local.get $p)) (i32.const 2)))))
              (br_if $nucleus
                (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))))
        (local.set $atoms (i32.add (local.get $atoms) (i32.load offset=0 (local.get $me))))
        (local.set $odd (i32.or (local.get $odd) (i32.and (i32.load offset=4 (local.get $me)) (i32.const 1))))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (if (i32.eqz (local.get $atoms)) (then (return (i32.const 5))))
  (if (i32.gt_u (local.get $n) (global.get $ORBS4T)) (then (return (i32.const 6))))
  (select (i32.const 10) (i32.const 0) (local.get $odd)))

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B3: the integrals over the functions of all sides, S4e's own

;; $t_lay_rows(): the pairs of shells, those with two sp shells first, then one, then none; the rows of each; and the
;; overlap, the kinetic energy and the moments (EXACT.md B5; referee `Exact4::lay_rows`). It is $e_lay_rows with this
;; tier's triangle, for $e_tri places functions under 16 alone.
;; Reads $SHL4E, $TAB4E (the classes and the pairs of functions). Writes $PAIR4E, $ROWS4E, $ONE4E, pairs @192 and the
;; bytes of S4e's stage 1 @132.
(func $t_lay_rows
  (local $l i32) (local $i i32) (local $j i32) (local $a i32) (local $b i32) (local $si i32) (local $sj i32)
  (local $class i32) (local $c i32) (local $nr i32) (local $wide i32) (local $pr i32) (local $row i32)
  (local $f i32) (local $nf i32) (local $fun i32) (local $end i32)
  (local.set $pr (global.get $PAIR4E))
  (local.set $row (global.get $ROWS4E))
  (local.set $l (i32.const 2))
  ;; one pass a count of sp shells, 2, 1 and 0; inside it the pairs (i, j <= i) by i, then by j
  (loop $count
    (local.set $i (i32.const 0))
    (loop $first
      (local.set $si (i32.add (global.get $SHL4E) (i32.shl (local.get $i) (i32.const 4))))
      (local.set $j (i32.const 0))
      (loop $second
        (local.set $sj (i32.add (global.get $SHL4E) (i32.shl (local.get $j) (i32.const 4))))
        (if (i32.eq (i32.add (i32.load offset=4 (local.get $si)) (i32.load offset=4 (local.get $sj))) (local.get $l))
          (then
            ;; the sp shell stands first in a mixed pair
            (local.set $a (local.get $si))
            (local.set $b (local.get $sj))
            (if (i32.lt_u (i32.load offset=4 (local.get $si)) (i32.load offset=4 (local.get $sj)))
              (then (local.set $a (local.get $sj)) (local.set $b (local.get $si))))
            ;; class 0 s with s, 1 sp with s, 2 one sp shell, 3 two; one shell with itself has 6 rows, two have 9
            (local.set $class
              (select
                (local.get $l)
                (select (i32.const 2) (i32.const 3) (i32.eq (local.get $a) (local.get $b)))
                (i32.lt_u (local.get $l) (i32.const 2))))
            (local.set $nr (select (i32.const 6) (i32.const 9) (i32.eq (local.get $a) (local.get $b))))
            (local.set $c (i32.add (global.get $TAB4E) (i32.shl (local.get $class) (i32.const 3))))
            (local.set $wide (i32.shl (i32.add (i32.const 4) (i32.load8_u offset=644 (local.get $c))) (i32.const 4)))
            (local.set $nf (i32.load8_u offset=642 (local.get $c)))
            (local.set $end
              (i32.add (local.get $row)
                (i32.mul (i32.shr_u (i32.add (local.get $nr) (i32.const 1)) (i32.const 1)) (local.get $wide))))
            (i32.store offset=0 (local.get $pr) (local.get $row))
            (i32.store offset=4 (local.get $pr) (local.get $end))
            (i32.store offset=8 (local.get $pr) (local.get $wide))
            (i32.store offset=12 (local.get $pr) (local.get $class))
            (i32.store offset=16 (local.get $pr) (local.get $nr))
            (i32.store offset=20 (local.get $pr) (local.get $a))
            (i32.store offset=24 (local.get $pr) (local.get $b))
            (i32.store offset=28 (local.get $pr) (local.get $nf))
            ;; the place of each pair of functions, eight bytes a number; one pass a pair
            (local.set $fun
              (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=643 (local.get $c)) (i32.const 1))))
            (local.set $f (i32.const 0))
            (loop $place
              (i32.store offset=32
                (i32.add (local.get $pr) (i32.shl (local.get $f) (i32.const 2)))
                (i32.shl
                  (call $t_tri
                    (i32.add (i32.load offset=8 (local.get $a)) (i32.load8_u offset=672 (local.get $fun)))
                    (i32.add (i32.load offset=8 (local.get $b)) (i32.load8_u offset=673 (local.get $fun))))
                  (i32.const 3)))
              (local.set $fun (i32.add (local.get $fun) (i32.const 2)))
              (br_if $place (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nf))))
            (local.set $row (local.get $end))
            (local.set $pr (i32.add (local.get $pr) (i32.const 96)))))
        (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
      (br_if $first
        (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.load offset=164 (global.get $H4E)))))
    (br_if $count (i32.ge_s (local.tee $l (i32.sub (local.get $l) (i32.const 1))) (i32.const 0))))
  (i32.store offset=192 (global.get $H4E)
    (i32.div_u (i32.sub (local.get $pr) (global.get $PAIR4E)) (i32.const 96)))  ;; pairs
  (i32.store offset=132 (global.get $H4E) (i32.sub (local.get $row) (global.get $ROWS4E)))  ;; the bytes of the rows
  (call $e_zero (global.get $ONE4E) (i32.mul (i32.load offset=180 (global.get $H4E)) (i32.const 6)))
  (local.set $end (local.get $pr))
  (local.set $pr (global.get $PAIR4E))
  ;; one pass a pair of shells, and there is one at the least
  (loop $pair
    (call $e_lay_pair (local.get $pr))
    (br_if $pair (i32.lt_u (local.tee $pr (i32.add (local.get $pr) (i32.const 96))) (local.get $end)))))

;; $t_lay_functions(mask): stages 0 and 1 over the functions of the sides a mask names, side 0's nuclei first
;; (THIRD.md B3; referee `Triple4::lay_functions`).
;;   mask: a bit a side; the sides it names have a nucleus.
;; Reads $SIDE4T. Writes $NUC4E, $SHL4E and what $e_lay_shells, $t_lay_rows, $e_lay_pull and $e_lay_push write;
;; $FSIDE4T, $START4T, $ONE4T, the bytes of every stage @192 to @240, the functions @360 and their row @364; and the
;; counts and the residual of the call @344 to @352 at 0.
;; Must not break: the shells in the order of the nuclei; an atom alone has two electrons in 1s, two in 2s and a third
;; of the rest in each 2p, or what it has. The referee sums the attraction to one side over every nucleus, the others'
;; charges at 0, and here the sum runs over the side's alone: a sum that starts at +0.0 is the same bits without its
;; terms of 0.
(func $t_lay_functions (param $mask i32)
  (local $s i32) (local $me i32) (local $p i32) (local $end i32) (local $to i32) (local $o i32) (local $l i32)
  (local $n i32) (local $z i32) (local $k i32) (local $sp i32) (local $b i32)
  (call $e_zero (i32.add (global.get $H4T) (i32.const 192)) (i32.const 64))
  (i32.store offset=344 (global.get $H4T) (i32.const 0))  ;; all sweeps
  (i32.store offset=348 (global.get $H4T) (i32.const 0))  ;; all turns
  (f64.store offset=352 (global.get $H4T) (f64.const 0.0))  ;; the largest residual
  (local.set $to (global.get $NUC4E))
  (local.set $o (global.get $SHL4E))
  ;; one pass a side, inside it one a nucleus, inside that one a shell, two past helium
  (loop $side
    (if (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
      (then
        (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))
        (local.set $p (i32.add (local.get $me) (i32.const 32)))
        (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5))))
        (if (i32.lt_u (local.get $p) (local.get $end))
          (then
            (loop $nucleus
              (call $e_copy (local.get $to) (local.get $p) (i32.const 32))
              (local.set $z (i32.load offset=24 (local.get $p)))
              (local.set $l (i32.const 0))
              (loop $shell
                (i32.store offset=0 (local.get $o) (local.get $to))
                (i32.store offset=4 (local.get $o) (local.get $l))
                (i32.store offset=8 (local.get $o) (local.get $n))
                (i32.store offset=12 (local.get $o)
                  (i32.add (global.get $BASE4E) (i32.mul (i32.sub (local.get $z) (i32.const 1)) (i32.const 120))))
                (local.set $o (i32.add (local.get $o) (i32.const 16)))
                ;; the s function of the shell, then the three p: whose they are, and an atom's electrons in them
                (i32.store (i32.add (global.get $FSIDE4T) (i32.shl (local.get $n) (i32.const 2))) (local.get $s))
                (f64.store (i32.add (global.get $START4T) (i32.shl (local.get $n) (i32.const 3)))
                  (f64.convert_i32_s
                    (select (i32.const 2) (local.get $z) (i32.gt_s (local.get $z) (i32.const 2)))))
                (local.set $n (i32.add (local.get $n) (i32.const 1)))
                (local.set $z (i32.sub (local.get $z) (i32.const 2)))
                (if (local.get $l)
                  (then
                    (local.set $k (i32.const 0))
                    (loop $three
                      (i32.store (i32.add (global.get $FSIDE4T) (i32.shl (local.get $n) (i32.const 2)))
                        (local.get $s))
                      (f64.store (i32.add (global.get $START4T) (i32.shl (local.get $n) (i32.const 3)))
                        (select
                          (f64.mul (f64.convert_i32_s (local.get $z)) (global.get $e_I3))
                          (f64.const 0.0)
                          (i32.gt_s (local.get $z) (i32.const 0))))
                      (local.set $n (i32.add (local.get $n) (i32.const 1)))
                      (br_if $three
                        (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))))
                (br_if $shell
                  (i32.lt_u
                    (local.tee $l (i32.add (local.get $l) (i32.const 1)))
                    (select (i32.const 2) (i32.const 1)
                      (i32.gt_u (i32.load offset=24 (local.get $p)) (i32.const 2))))))
              (local.set $to (i32.add (local.get $to) (i32.const 32)))
              (br_if $nucleus
                (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (i32.store offset=0 (global.get $H4E)
    (i32.shr_u (i32.sub (local.get $to) (global.get $NUC4E)) (i32.const 5)))  ;; atoms
  (i32.store offset=4 (global.get $H4E) (i32.const 0))  ;; electrons
  ;; $e_lay_shells counts every shell and lays the first ten, the same as they stand
  (call $e_lay_shells)
  (call $t_lay_rows)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (i32.store offset=360 (global.get $H4T) (local.get $n))  ;; the functions
  (i32.store offset=364 (global.get $H4T) (local.get $sp))  ;; the bytes of a row
  (call $e_copy (global.get $ONE4T) (global.get $ONE4E) (i32.shl (local.get $sp) (i32.const 1)))
  (call $e_copy
    (i32.add (global.get $ONE4T) (i32.mul (local.get $sp) (i32.const 5)))
    (i32.add (global.get $ONE4E) (i32.mul (local.get $sp) (i32.const 3)))
    (i32.mul (local.get $sp) (i32.const 3)))
  ;; the attraction, one pass a side: its nuclei stand alone in $NUC4E while $e_lay_pull runs
  (local.set $s (i32.const 0))
  (local.set $to (i32.add (global.get $ONE4T) (i32.shl (local.get $sp) (i32.const 1))))
  (loop $side
    (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))
    (local.set $b (i32.load offset=0 (local.get $me)))
    (if (i32.and
          (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
          (i32.ne (local.get $b) (i32.const 0)))
      (then
        (call $e_copy (global.get $NUC4E) (i32.add (local.get $me) (i32.const 32))
          (i32.shl (local.get $b) (i32.const 5)))
        (i32.store offset=0 (global.get $H4E) (local.get $b))  ;; atoms
        (call $e_lay_pull)
        (call $e_copy (local.get $to) (i32.add (global.get $ONE4E) (i32.shl (local.get $sp) (i32.const 1)))
          (local.get $sp)))
      (else (call $e_zero (local.get $to) (local.get $sp))))
    (local.set $to (i32.add (local.get $to) (local.get $sp)))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (i32.store offset=192 (global.get $H4T) (i32.shl (local.get $sp) (i32.const 3)))  ;; the bytes of stage 0
  (call $e_lay_push)
  (i32.store offset=196 (global.get $H4T)
    (i32.mul (i32.load offset=176 (global.get $H4E)) (local.get $sp))))  ;; the bytes of stage 1

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B3: the two routines

;; $t_prod(c, rc, a, ra, ca, b, rb, m, count, n): c[i][j] += a[i][k] b[k][j], a number of c taking its terms one by
;; one, k rising (THIRD.md B3; referee `prod`).
;;   c, a, b: addresses of three regions, the first apart from the others. rc: bytes from a row of c to the next. ra,
;;   ca: bytes from a[i][k] to a[i + 1][k] and to a[i][k + 1]. rb: bytes from a row of b to the next. m, count: the
;;   rows of c and the terms, 1 at the least. n: the bytes of a row that are summed, a multiple of 8, 8 at the least.
;; Reads a, b and c. Writes c.
;; Must not break: s = s + (x b), s starting at what stands in c, k rising. The tiles are speed alone: six columns by
;; three rows are nine sums of two lanes, three factors, a row of b and a product, 14 registers of the 15.
(func $t_prod (param $c i32) (param $rc i32) (param $a i32) (param $ra i32) (param $ca i32) (param $b i32)
  (param $rb i32) (param $m i32) (param $count i32) (param $n i32)
  (local $bytes i32) (local $j i32) (local $i i32) (local $p i32) (local $p1 i32) (local $p2 i32) (local $q i32)
  (local $q1 i32) (local $q2 i32) (local $w i32) (local $r i32) (local $end i32) (local $s f64)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local $s6 v128) (local $s7 v128) (local $s8 v128) (local $x0 v128) (local $x1 v128) (local $x2 v128)
  (local $y v128)
  (local.set $bytes (i32.mul (local.get $count) (local.get $rb)))
  ;; one pass six columns
  (if (i32.ge_u (local.get $n) (i32.const 48))
    (then
      (loop $six
        (local.set $p (i32.add (local.get $c) (local.get $j)))
        (local.set $q (local.get $a))
        (local.set $end (i32.add (i32.add (local.get $b) (local.get $j)) (local.get $bytes)))
        (local.set $i (local.get $m))
        ;; one pass three rows, inside it one a term
        (if (i32.ge_u (local.get $i) (i32.const 3))
          (then
            (loop $three
              (local.set $p1 (i32.add (local.get $p) (local.get $rc)))
              (local.set $p2 (i32.add (local.get $p1) (local.get $rc)))
              (local.set $w (local.get $q))
              (local.set $q1 (i32.add (local.get $q) (local.get $ra)))
              (local.set $q2 (i32.add (local.get $q1) (local.get $ra)))
              (local.set $r (i32.add (local.get $b) (local.get $j)))
              (local.set $s0 (v128.load offset=0 (local.get $p)))
              (local.set $s1 (v128.load offset=16 (local.get $p)))
              (local.set $s2 (v128.load offset=32 (local.get $p)))
              (local.set $s3 (v128.load offset=0 (local.get $p1)))
              (local.set $s4 (v128.load offset=16 (local.get $p1)))
              (local.set $s5 (v128.load offset=32 (local.get $p1)))
              (local.set $s6 (v128.load offset=0 (local.get $p2)))
              (local.set $s7 (v128.load offset=16 (local.get $p2)))
              (local.set $s8 (v128.load offset=32 (local.get $p2)))
              (loop $term
                (local.set $x0 (v128.load64_splat (local.get $w)))
                (local.set $x1 (v128.load64_splat (local.get $q1)))
                (local.set $x2 (v128.load64_splat (local.get $q2)))
                (local.set $y (v128.load offset=0 (local.get $r)))
                (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x0) (local.get $y))))
                (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $x1) (local.get $y))))
                (local.set $s6 (f64x2.add (local.get $s6) (f64x2.mul (local.get $x2) (local.get $y))))
                (local.set $y (v128.load offset=16 (local.get $r)))
                (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x0) (local.get $y))))
                (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $x1) (local.get $y))))
                (local.set $s7 (f64x2.add (local.get $s7) (f64x2.mul (local.get $x2) (local.get $y))))
                (local.set $y (v128.load offset=32 (local.get $r)))
                (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x0) (local.get $y))))
                (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $x1) (local.get $y))))
                (local.set $s8 (f64x2.add (local.get $s8) (f64x2.mul (local.get $x2) (local.get $y))))
                (local.set $w (i32.add (local.get $w) (local.get $ca)))
                (local.set $q1 (i32.add (local.get $q1) (local.get $ca)))
                (local.set $q2 (i32.add (local.get $q2) (local.get $ca)))
                (br_if $term
                  (i32.lt_u (local.tee $r (i32.add (local.get $r) (local.get $rb))) (local.get $end))))
              (v128.store offset=0 (local.get $p) (local.get $s0))
              (v128.store offset=16 (local.get $p) (local.get $s1))
              (v128.store offset=32 (local.get $p) (local.get $s2))
              (v128.store offset=0 (local.get $p1) (local.get $s3))
              (v128.store offset=16 (local.get $p1) (local.get $s4))
              (v128.store offset=32 (local.get $p1) (local.get $s5))
              (v128.store offset=0 (local.get $p2) (local.get $s6))
              (v128.store offset=16 (local.get $p2) (local.get $s7))
              (v128.store offset=32 (local.get $p2) (local.get $s8))
              (local.set $p (i32.add (local.get $p2) (local.get $rc)))
              (local.set $q (i32.add (local.get $q) (i32.mul (local.get $ra) (i32.const 3))))
              (br_if $three
                (i32.ge_u (local.tee $i (i32.sub (local.get $i) (i32.const 3))) (i32.const 3))))))
        ;; the rows past the last three, one a pass
        (if (local.get $i)
          (then
            (loop $one
              (local.set $w (local.get $q))
              (local.set $r (i32.add (local.get $b) (local.get $j)))
              (local.set $s0 (v128.load offset=0 (local.get $p)))
              (local.set $s1 (v128.load offset=16 (local.get $p)))
              (local.set $s2 (v128.load offset=32 (local.get $p)))
              (loop $term
                (local.set $x0 (v128.load64_splat (local.get $w)))
                (local.set $s0
                  (f64x2.add (local.get $s0) (f64x2.mul (local.get $x0) (v128.load offset=0 (local.get $r)))))
                (local.set $s1
                  (f64x2.add (local.get $s1) (f64x2.mul (local.get $x0) (v128.load offset=16 (local.get $r)))))
                (local.set $s2
                  (f64x2.add (local.get $s2) (f64x2.mul (local.get $x0) (v128.load offset=32 (local.get $r)))))
                (local.set $w (i32.add (local.get $w) (local.get $ca)))
                (br_if $term
                  (i32.lt_u (local.tee $r (i32.add (local.get $r) (local.get $rb))) (local.get $end))))
              (v128.store offset=0 (local.get $p) (local.get $s0))
              (v128.store offset=16 (local.get $p) (local.get $s1))
              (v128.store offset=32 (local.get $p) (local.get $s2))
              (local.set $p (i32.add (local.get $p) (local.get $rc)))
              (local.set $q (i32.add (local.get $q) (local.get $ra)))
              (br_if $one (local.tee $i (i32.sub (local.get $i) (i32.const 1)))))))
        (local.set $j (i32.add (local.get $j) (i32.const 48)))
        (br_if $six (i32.le_u (i32.add (local.get $j) (i32.const 48)) (local.get $n))))))
  ;; one pass two columns
  (if (i32.le_u (i32.add (local.get $j) (i32.const 16)) (local.get $n))
    (then
      (loop $two
        (local.set $p (i32.add (local.get $c) (local.get $j)))
        (local.set $q (local.get $a))
        (local.set $end (i32.add (i32.add (local.get $b) (local.get $j)) (local.get $bytes)))
        (local.set $i (local.get $m))
        (if (i32.ge_u (local.get $i) (i32.const 3))
          (then
            (loop $three
              (local.set $p1 (i32.add (local.get $p) (local.get $rc)))
              (local.set $p2 (i32.add (local.get $p1) (local.get $rc)))
              (local.set $w (local.get $q))
              (local.set $q1 (i32.add (local.get $q) (local.get $ra)))
              (local.set $q2 (i32.add (local.get $q1) (local.get $ra)))
              (local.set $r (i32.add (local.get $b) (local.get $j)))
              (local.set $s0 (v128.load (local.get $p)))
              (local.set $s3 (v128.load (local.get $p1)))
              (local.set $s6 (v128.load (local.get $p2)))
              (loop $term
                (local.set $y (v128.load (local.get $r)))
                (local.set $s0
                  (f64x2.add (local.get $s0) (f64x2.mul (v128.load64_splat (local.get $w)) (local.get $y))))
                (local.set $s3
                  (f64x2.add (local.get $s3) (f64x2.mul (v128.load64_splat (local.get $q1)) (local.get $y))))
                (local.set $s6
                  (f64x2.add (local.get $s6) (f64x2.mul (v128.load64_splat (local.get $q2)) (local.get $y))))
                (local.set $w (i32.add (local.get $w) (local.get $ca)))
                (local.set $q1 (i32.add (local.get $q1) (local.get $ca)))
                (local.set $q2 (i32.add (local.get $q2) (local.get $ca)))
                (br_if $term
                  (i32.lt_u (local.tee $r (i32.add (local.get $r) (local.get $rb))) (local.get $end))))
              (v128.store (local.get $p) (local.get $s0))
              (v128.store (local.get $p1) (local.get $s3))
              (v128.store (local.get $p2) (local.get $s6))
              (local.set $p (i32.add (local.get $p2) (local.get $rc)))
              (local.set $q (i32.add (local.get $q) (i32.mul (local.get $ra) (i32.const 3))))
              (br_if $three
                (i32.ge_u (local.tee $i (i32.sub (local.get $i) (i32.const 3))) (i32.const 3))))))
        (if (local.get $i)
          (then
            (loop $one
              (local.set $w (local.get $q))
              (local.set $r (i32.add (local.get $b) (local.get $j)))
              (local.set $s0 (v128.load (local.get $p)))
              (loop $term
                (local.set $s0
                  (f64x2.add (local.get $s0)
                    (f64x2.mul (v128.load64_splat (local.get $w)) (v128.load (local.get $r)))))
                (local.set $w (i32.add (local.get $w) (local.get $ca)))
                (br_if $term
                  (i32.lt_u (local.tee $r (i32.add (local.get $r) (local.get $rb))) (local.get $end))))
              (v128.store (local.get $p) (local.get $s0))
              (local.set $p (i32.add (local.get $p) (local.get $rc)))
              (local.set $q (i32.add (local.get $q) (local.get $ra)))
              (br_if $one (local.tee $i (i32.sub (local.get $i) (i32.const 1)))))))
        (local.set $j (i32.add (local.get $j) (i32.const 16)))
        (br_if $two (i32.le_u (i32.add (local.get $j) (i32.const 16)) (local.get $n))))))
  ;; the last column of an odd row: one pass a row
  (if (i32.lt_u (local.get $j) (local.get $n))
    (then
      (local.set $p (i32.add (local.get $c) (local.get $j)))
      (local.set $q (local.get $a))
      (local.set $end (i32.add (i32.add (local.get $b) (local.get $j)) (local.get $bytes)))
      (local.set $i (local.get $m))
      (loop $one
        (local.set $w (local.get $q))
        (local.set $r (i32.add (local.get $b) (local.get $j)))
        (local.set $s (f64.load (local.get $p)))
        (loop $term
          (local.set $s
            (f64.add (local.get $s) (f64.mul (f64.load (local.get $w)) (f64.load (local.get $r)))))
          (local.set $w (i32.add (local.get $w) (local.get $ca)))
          (br_if $term (i32.lt_u (local.tee $r (i32.add (local.get $r) (local.get $rb))) (local.get $end))))
        (f64.store (local.get $p) (local.get $s))
        (local.set $p (i32.add (local.get $p) (local.get $rc)))
        (local.set $q (i32.add (local.get $q) (local.get $ra)))
        (br_if $one (local.tee $i (i32.sub (local.get $i) (i32.const 1))))))))

;; $t_cross(c, rc, a, ra, b, rb, m, n, len): c[i][j] += row i of a times row j of b, two lanes along the rows
;; (THIRD.md B3; referee `cross`).
;;   c, a, b: addresses of three regions, the first apart from the others. rc, ra, rb: the bytes of a row of each. m,
;;   n: the rows of a and of b, 1 at the least. len: the bytes of a row, a multiple of 16, 16 at the least.
;; Reads a, b and c. Writes c.
;; Must not break: the even places and the odd places from +0.0, then the two added, then that sum to c. Four rows of
;; b a pass, for speed.
(func $t_cross (param $c i32) (param $rc i32) (param $a i32) (param $ra i32) (param $b i32) (param $rb i32)
  (param $m i32) (param $n i32) (param $len i32)
  (local $j i32) (local $o i32) (local $p i32) (local $q i32) (local $q1 i32) (local $q2 i32) (local $q3 i32)
  (local $x v128) (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128)
  ;; one pass a row of a
  (loop $row
    (local.set $p (local.get $c))
    (local.set $q (local.get $b))
    (local.set $j (local.get $n))
    ;; one pass four rows of b, inside it one two places
    (if (i32.ge_u (local.get $j) (i32.const 4))
      (then
        (loop $four
          (local.set $q1 (i32.add (local.get $q) (local.get $rb)))
          (local.set $q2 (i32.add (local.get $q1) (local.get $rb)))
          (local.set $q3 (i32.add (local.get $q2) (local.get $rb)))
          (local.set $s0 (v128.const i64x2 0 0))
          (local.set $s1 (local.get $s0))
          (local.set $s2 (local.get $s0))
          (local.set $s3 (local.get $s0))
          (local.set $o (i32.const 0))
          (loop $two
            (local.set $x (v128.load (i32.add (local.get $a) (local.get $o))))
            (local.set $s0
              (f64x2.add (local.get $s0)
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $q) (local.get $o))))))
            (local.set $s1
              (f64x2.add (local.get $s1)
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $q1) (local.get $o))))))
            (local.set $s2
              (f64x2.add (local.get $s2)
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $q2) (local.get $o))))))
            (local.set $s3
              (f64x2.add (local.get $s3)
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $q3) (local.get $o))))))
            (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $len))))
          ;; the lanes of the four sums added two and two
          (v128.store offset=0 (local.get $p)
            (f64x2.add (v128.load offset=0 (local.get $p))
              (f64x2.add
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s0) (local.get $s1))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s0) (local.get $s1)))))
          (v128.store offset=16 (local.get $p)
            (f64x2.add (v128.load offset=16 (local.get $p))
              (f64x2.add
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s2) (local.get $s3))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s2) (local.get $s3)))))
          (local.set $p (i32.add (local.get $p) (i32.const 32)))
          (local.set $q (i32.add (local.get $q3) (local.get $rb)))
          (br_if $four (i32.ge_u (local.tee $j (i32.sub (local.get $j) (i32.const 4))) (i32.const 4))))))
    ;; the rows of b past the last four
    (if (local.get $j)
      (then
        (loop $one
          (f64.store (local.get $p)
            (f64.add (f64.load (local.get $p)) (call $e_dot (local.get $a) (local.get $q) (local.get $len))))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $rb)))
          (br_if $one (local.tee $j (i32.sub (local.get $j) (i32.const 1)))))))
    (local.set $c (i32.add (local.get $c) (local.get $rc)))
    (local.set $a (i32.add (local.get $a) (local.get $ra)))
    (br_if $row (local.tee $m (i32.sub (local.get $m) (i32.const 1))))))

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B3: a part's own numbers, its nuclei and its mean field

;; $t_size(n, o): the sizes of a part (referee `Size::of`).
;;   n: its functions. o: its filled orbitals. Writes n @256 to the pairs of filled orbitals @304 of $H4T.
(func $t_size (param $n i32) (param $o i32)
  (local $v i32) (local $np i32)
  (local.set $v (i32.sub (local.get $n) (local.get $o)))
  (local.set $np (i32.shr_u (i32.mul (local.get $n) (i32.add (local.get $n) (i32.const 1))) (i32.const 1)))
  (i32.store offset=256 (global.get $H4T) (local.get $n))  ;; n
  (i32.store offset=260 (global.get $H4T) (call $t_even (local.get $n)))  ;; the bytes of st
  (i32.store offset=264 (global.get $H4T) (local.get $np))  ;; np
  (i32.store offset=268 (global.get $H4T) (call $t_even (local.get $np)))  ;; the bytes of sp
  (i32.store offset=272 (global.get $H4T) (local.get $o))  ;; o
  (i32.store offset=276 (global.get $H4T) (local.get $v))  ;; v
  (i32.store offset=280 (global.get $H4T) (i32.mul (local.get $o) (local.get $v)))  ;; m
  (i32.store offset=284 (global.get $H4T) (call $t_even (i32.mul (local.get $o) (local.get $v))))  ;; of ms
  (i32.store offset=288 (global.get $H4T) (i32.mul (local.get $o) (local.get $o)))  ;; oo
  (i32.store offset=292 (global.get $H4T) (call $t_even (i32.mul (local.get $o) (local.get $o))))  ;; of os
  (i32.store offset=296 (global.get $H4T) (i32.mul (local.get $v) (local.get $v)))  ;; vv
  (i32.store offset=300 (global.get $H4T) (call $t_even (i32.mul (local.get $v) (local.get $v))))  ;; of vs
  (i32.store offset=304 (global.get $H4T)
    (i32.shr_u (i32.mul (local.get $o) (i32.add (local.get $o) (i32.const 1))) (i32.const 1))))  ;; the pairs i >= j

;; $t_gather(mask, axis, f): a part's own rows and columns: its one-electron numbers with the field in them, its
;; overlap, its repulsion and the mean field's matrix (THIRD.md B3; referee `Triple4::gather`).
;;   mask: the part's sides, a bit each. axis: 0 to 2, the field's. f: its strength, atomic units.
;; Reads $SIDE4T, $FSIDE4T, $START4T, $ONE4T, $TWO4E. Writes the part's sizes, $WHO4T, $AT4T, $HONE4T, $HALF4T's first
;; row, $TWO4T, $MEAN4T, and the electrons of each atom alone in $ORB4T's last row.
;; Must not break: the kinetic energy, then each side's attraction, then the field times the moment;
;; (ij|kl) - 1/4 ((ik|jl) + (il|jk)), and that added to itself where k and l are two.
(func $t_gather (param $mask i32) (param $axis i32) (param $f f64)
  (local $g i32) (local $n i32) (local $s i32) (local $e i32) (local $i i32) (local $j i32) (local $k i32)
  (local $l i32) (local $o i32) (local $b i32) (local $c i32) (local $p i32) (local $big i32) (local $sp i32)
  (local $nb i32) (local $from i32) (local $to i32) (local $mean i32) (local $ri i32)
  (local $h f64) (local $v f64)
  (local.set $big (i32.load offset=364 (global.get $H4T)))
  ;; the part's functions: one pass a function of all sides
  (loop $function
    (if (i32.and
          (i32.shr_u (local.get $mask)
            (i32.load (i32.add (global.get $FSIDE4T) (i32.shl (local.get $g) (i32.const 2)))))
          (i32.const 1))
      (then
        (i32.store (i32.add (global.get $WHO4T) (i32.shl (local.get $n) (i32.const 2))) (local.get $g))
        (local.set $n (i32.add (local.get $n) (i32.const 1)))))
    (br_if $function
      (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 1))) (i32.load offset=360 (global.get $H4T)))))
  ;; its electrons: one pass a side
  (loop $side
    (if (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
      (then
        (local.set $e
          (i32.add (local.get $e)
            (i32.load offset=4 (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (call $t_size (local.get $n) (i32.shr_u (local.get $e) (i32.const 1)))
  (local.set $sp (i32.load offset=268 (global.get $H4T)))
  ;; eight times the place of each pair among those of all sides
  (local.set $o (global.get $AT4T))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (i32.store (local.get $o)
        (i32.shl
          (call $t_tri
            (i32.load (i32.add (global.get $WHO4T) (i32.shl (local.get $i) (i32.const 2))))
            (i32.load (i32.add (global.get $WHO4T) (i32.shl (local.get $j) (i32.const 2)))))
          (i32.const 3)))
      (local.set $o (i32.add (local.get $o) (i32.const 4)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; one pass a pair, b counting four bytes, inside it one a pair of the repulsion's row
  (local.set $nb (i32.shl (i32.load offset=264 (global.get $H4T)) (i32.const 2)))
  (local.set $to (global.get $TWO4T))
  (loop $first
    (local.set $p (i32.load (i32.add (global.get $AT4T) (local.get $b))))
    (local.set $from (i32.add (global.get $ONE4T) (local.get $p)))
    (local.set $h (f64.load (i32.add (local.get $from) (local.get $big))))
    (local.set $s (i32.const 0))
    (loop $side
      (if (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
        (then
          (local.set $h
            (f64.add (local.get $h)
              (f64.load
                (i32.add (local.get $from)
                  (i32.mul (i32.add (local.get $s) (i32.const 2)) (local.get $big))))))))
      (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
    (f64.store (i32.add (global.get $HONE4T) (i32.shl (local.get $b) (i32.const 1)))
      (f64.add (local.get $h)
        (f64.mul (local.get $f)
          (f64.load
            (i32.add (local.get $from)
              (i32.mul (i32.add (local.get $axis) (i32.const 5)) (local.get $big)))))))
    (f64.store (i32.add (global.get $HALF4T) (i32.shl (local.get $b) (i32.const 1)))
      (f64.load (local.get $from)))
    (local.set $from
      (i32.add (global.get $TWO4E) (i32.mul (i32.shr_u (local.get $p) (i32.const 3)) (local.get $big))))
    (f64.store (i32.sub (i32.add (local.get $to) (local.get $sp)) (i32.const 8)) (f64.const 0.0))
    (local.set $c (i32.const 0))
    (loop $second
      (f64.store (i32.add (local.get $to) (i32.shl (local.get $c) (i32.const 1)))
        (f64.load
          (i32.add (local.get $from) (i32.load (i32.add (global.get $AT4T) (local.get $c))))))
      (br_if $second (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $nb))))
    (local.set $to (i32.add (local.get $to) (local.get $sp)))
    (br_if $first (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 4))) (local.get $nb))))
  ;; the mean field's matrix: one pass a pair (i, j), inside it one a pair (k, l); from is the pair's own row
  (local.set $from (global.get $TWO4T))
  (local.set $mean (global.get $MEAN4T))
  (local.set $i (i32.const 0))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (f64.store (i32.sub (i32.add (local.get $mean) (local.get $sp)) (i32.const 8)) (f64.const 0.0))
      (local.set $o (local.get $from))
      (local.set $to (local.get $mean))
      (local.set $k (i32.const 0))
      (loop $with
        ;; the row of (i, k), and the column of (j, k)
        (local.set $ri
          (i32.add (global.get $TWO4T) (i32.mul (call $t_tri (local.get $i) (local.get $k)) (local.get $sp))))
        (local.set $p
          (i32.add (global.get $TWO4T) (i32.shl (call $t_tri (local.get $j) (local.get $k)) (i32.const 3))))
        (local.set $l (i32.const 0))
        (loop $member
          (local.set $v
            (f64.sub (f64.load (local.get $o))
              (f64.mul (f64.const 0.25)
                (f64.add
                  (f64.load
                    (i32.add (local.get $ri)
                      (i32.shl (call $t_tri (local.get $j) (local.get $l)) (i32.const 3))))
                  (f64.load
                    (i32.add (local.get $p)
                      (i32.mul (call $t_tri (local.get $i) (local.get $l)) (local.get $sp))))))))
          (f64.store (local.get $to)
            (select (local.get $v) (f64.add (local.get $v) (local.get $v))
              (i32.eq (local.get $k) (local.get $l))))
          (local.set $o (i32.add (local.get $o) (i32.const 8)))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (br_if $member (i32.le_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $k))))
        (br_if $with (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $n))))
      (local.set $from (i32.add (local.get $from) (local.get $sp)))
      (local.set $mean (i32.add (local.get $mean) (local.get $sp)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; the electrons of each atom alone, a function a pass
  (local.set $o (i32.add (global.get $ORB4T) (i32.mul (local.get $n) (i32.load offset=260 (global.get $H4T)))))
  (local.set $i (i32.const 0))
  (loop $own
    (f64.store (i32.add (local.get $o) (i32.shl (local.get $i) (i32.const 3)))
      (f64.load
        (i32.add (global.get $START4T)
          (i32.shl (i32.load (i32.add (global.get $WHO4T) (i32.shl (local.get $i) (i32.const 2))))
            (i32.const 3)))))
    (br_if $own (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $t_nuclei(mask, axis, f) -> f64: the repulsion of a part's nuclei, and what the field gives them (THIRD.md B3;
;; referee `Triple4::part`, its head).
;;   mask: the part's sides. axis: 0 to 2. f: the field, atomic units.
;; Result: hartree. Reads $SIDE4T.
;; Must not break: a nucleus against each before it, side by side, from +0.0, and after those its own part of the
;; field, (Z f) x, taken off.
(func $t_nuclei (param $mask i32) (param $axis i32) (param $f f64) (result f64)
  (local $s i32) (local $t i32) (local $me i32) (local $i i32) (local $iend i32) (local $j i32) (local $jend i32)
  (local $r f64) (local $dx f64) (local $dy f64) (local $dz f64)
  ;; one pass a side, inside it one a nucleus, inside that one a side no later, inside that one a nucleus before it
  (loop $side
    (if (i32.and (i32.shr_u (local.get $mask) (local.get $s)) (i32.const 1))
      (then
        (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))
        (local.set $i (i32.add (local.get $me) (i32.const 32)))
        (local.set $iend (i32.add (local.get $i) (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5))))
        (loop $nucleus
          (local.set $t (i32.const 0))
          (loop $other
            (if (i32.and (i32.shr_u (local.get $mask) (local.get $t)) (i32.const 1))
              (then
                (local.set $me (i32.add (global.get $SIDE4T) (i32.mul (local.get $t) (i32.const 320))))
                (local.set $j (i32.add (local.get $me) (i32.const 32)))
                (local.set $jend
                  (select
                    (local.get $i)
                    (i32.add (local.get $j) (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5)))
                    (i32.eq (local.get $s) (local.get $t))))
                (if (i32.lt_u (local.get $j) (local.get $jend))
                  (then
                    (loop $before
                      (local.set $dx (f64.sub (f64.load offset=0 (local.get $i)) (f64.load offset=0 (local.get $j))))
                      (local.set $dy (f64.sub (f64.load offset=8 (local.get $i)) (f64.load offset=8 (local.get $j))))
                      (local.set $dz
                        (f64.sub (f64.load offset=16 (local.get $i)) (f64.load offset=16 (local.get $j))))
                      (local.set $r
                        (f64.add (local.get $r)
                          (f64.div
                            (f64.convert_i32_s
                              (i32.mul (i32.load offset=24 (local.get $i)) (i32.load offset=24 (local.get $j))))
                            (f64.sqrt
                              (f64.add
                                (f64.add
                                  (f64.mul (local.get $dx) (local.get $dx))
                                  (f64.mul (local.get $dy) (local.get $dy)))
                                (f64.mul (local.get $dz) (local.get $dz)))))))
                      (br_if $before
                        (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $jend))))))))
            (br_if $other (i32.le_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (local.get $s))))
          (local.set $r
            (f64.sub (local.get $r)
              (f64.mul
                (f64.mul (f64.convert_i32_s (i32.load offset=24 (local.get $i))) (local.get $f))
                (f64.load (i32.add (local.get $i) (i32.shl (local.get $axis) (i32.const 3)))))))
          (br_if $nucleus
            (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $iend))))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (local.get $r))

;; $t_lay_unit() -> i32: orbitals of unit length and none over another: the rows of the inverse of the overlap's
;; Cholesky factor (EXACT.md B6; referee `Triple4::lay_orbitals`, its head).
;; Result: 1, or 0 where a pivot stands under 1e-8.
;; Reads the overlap in $HALF4T's first row. Writes $LOW4T, whose pivots are inverted, and $ORB4T.
;; Must not break: a member less the products of the two rows in rising order, then times the pivot's inverse; a row
;; of the inverse less each before it in that order, and the multiply by its own pivot's inverse last.
(func $t_lay_unit (result i32)
  (local $n i32) (local $st i32) (local $i i32) (local $j i32) (local $k i32) (local $li i32) (local $lj i32)
  (local $ci i32) (local $ck i32) (local $o i32) (local $s f64) (local $x v128)
  (local.set $n (i32.shl (i32.load offset=256 (global.get $H4T)) (i32.const 3)))
  (local.set $st (i32.load offset=260 (global.get $H4T)))
  (local.set $o (global.get $HALF4T))
  (local.set $li (global.get $LOW4T))
  (local.set $ci (global.get $ORB4T))
  ;; one pass a row i; i, j and k count eight bytes, and o runs along the packed overlap
  (loop $row
    ;; one pass a member before the pivot
    (local.set $j (i32.const 0))
    (local.set $lj (global.get $LOW4T))
    (loop $member
      (local.set $s (f64.load (local.get $o)))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (if (local.get $j)
        (then
          (local.set $k (i32.const 0))
          (loop $before
            (local.set $s
              (f64.sub (local.get $s)
                (f64.mul
                  (f64.load (i32.add (local.get $li) (local.get $k)))
                  (f64.load (i32.add (local.get $lj) (local.get $k))))))
            (br_if $before (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $j))))))
      (if (i32.lt_u (local.get $j) (local.get $i))
        (then
          (f64.store (i32.add (local.get $li) (local.get $j))
            (f64.mul (local.get $s) (f64.load (i32.add (local.get $lj) (local.get $j)))))))
      (local.set $lj (i32.add (local.get $lj) (local.get $st)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $i))))
    ;; the last member is the pivot
    (if (i32.eqz (f64.ge (local.get $s) (f64.const 0x1.5798ee2308c3ap-27))) (then (return (i32.const 0))))
    (local.set $s (f64.div (f64.const 1.0) (f64.sqrt (local.get $s))))
    (f64.store (i32.add (local.get $li) (local.get $i)) (local.get $s))
    (f64.store (i32.add (local.get $ci) (local.get $i)) (f64.const 1.0))
    (if (local.get $i)
      (then
        ;; one pass a row before it, inside it one two numbers
        (local.set $k (i32.const 0))
        (local.set $ck (global.get $ORB4T))
        (loop $less
          (local.set $x (v128.load64_splat (i32.add (local.get $li) (local.get $k))))
          (local.set $j (i32.const 0))
          (loop $two
            (v128.store (i32.add (local.get $ci) (local.get $j))
              (f64x2.sub (v128.load (i32.add (local.get $ci) (local.get $j)))
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $ck) (local.get $j))))))
            (br_if $two (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $st))))
          (local.set $ck (i32.add (local.get $ck) (local.get $st)))
          (br_if $less (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $i))))))
    (local.set $x (f64x2.splat (local.get $s)))
    (local.set $j (i32.const 0))
    (loop $two
      (v128.store (i32.add (local.get $ci) (local.get $j))
        (f64x2.mul (v128.load (i32.add (local.get $ci) (local.get $j))) (local.get $x)))
      (br_if $two (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $st))))
    (local.set $li (i32.add (local.get $li) (local.get $st)))
    (local.set $ci (i32.add (local.get $ci) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
  (i32.const 1))

;; $t_lay_field(): the mean field of the density over the part's functions, then over the orbitals (EXACT.md B6;
;; referee `Triple4::lay_orbitals`, in a sweep).
;; Reads $DENS4T, $HONE4T, $MEAN4T, $ORB4T. Writes $F4T, $SQ4T, $TRN4T, $EIG4T.
;; Must not break: the one-electron number, then the row of the matrix times the density in two lanes; an orbital
;; times the square by $t_prod, that by the orbitals by $t_cross, both from +0.0, and the half over the diagonal
;; copied from the half under it.
(func $t_lay_field
  (local $n i32) (local $st i32) (local $sp i32) (local $i i32) (local $j i32) (local $o i32)
  (local.set $n (i32.load offset=256 (global.get $H4T)))
  (local.set $st (i32.load offset=260 (global.get $H4T)))
  (local.set $sp (i32.load offset=268 (global.get $H4T)))
  ;; the one-electron numbers, then every row of the matrix by the density, four rows a pass in $t_cross
  (call $e_copy (global.get $F4T) (global.get $HONE4T) (local.get $sp))
  (call $t_cross (global.get $F4T) (local.get $sp) (global.get $DENS4T) (local.get $sp) (global.get $MEAN4T)
    (local.get $sp) (i32.const 1) (i32.load offset=264 (global.get $H4T)) (local.get $sp))
  ;; the square: one pass a row, inside it one a member, laid both ways round
  (local.set $o (global.get $F4T))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $member
      (f64.store
        (i32.add (i32.add (global.get $SQ4T) (i32.mul (local.get $i) (local.get $st)))
          (i32.shl (local.get $j) (i32.const 3)))
        (f64.load (local.get $o)))
      (f64.store
        (i32.add (i32.add (global.get $SQ4T) (i32.mul (local.get $j) (local.get $st)))
          (i32.shl (local.get $i) (i32.const 3)))
        (f64.load (local.get $o)))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $e_zero (global.get $TRN4T) (i32.mul (local.get $n) (local.get $st)))
  (call $e_zero (global.get $EIG4T) (i32.mul (local.get $n) (local.get $st)))
  (call $t_prod (global.get $TRN4T) (local.get $st) (global.get $ORB4T) (local.get $st) (i32.const 8)
    (global.get $SQ4T) (local.get $st) (local.get $n) (local.get $n) (i32.shl (local.get $n) (i32.const 3)))
  (call $t_cross (global.get $EIG4T) (local.get $st) (global.get $TRN4T) (local.get $st) (global.get $ORB4T)
    (local.get $st) (local.get $n) (local.get $n) (local.get $st))
  ;; the half over the diagonal
  (local.set $i (i32.const 0))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $member
      (f64.store
        (i32.add (i32.add (global.get $EIG4T) (i32.mul (local.get $j) (local.get $st)))
          (i32.shl (local.get $i) (i32.const 3)))
        (f64.load
          (i32.add (i32.add (global.get $EIG4T) (i32.mul (local.get $i) (local.get $st)))
            (i32.shl (local.get $j) (i32.const 3)))))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $t_sort(): the orbitals by their levels, the lowest first (EXACT.md B6; referee `Triple4::lay_orbitals`).
;; Reads and writes the diagonal of $EIG4T and the rows of $ORB4T.
;; Must not break: the least of what is left moves up one place at a time, so that equal levels keep their order.
(func $t_sort
  (local $st i32) (local $wide i32) (local $i i32) (local $j i32) (local $best i32) (local $end i32)
  (local $o i32) (local $k i32) (local $v f64) (local $x v128)
  (local.set $st (i32.load offset=260 (global.get $H4T)))
  ;; i, j and best are addresses on the diagonal, wide bytes apart
  (local.set $wide (i32.add (local.get $st) (i32.const 8)))
  (local.set $i (global.get $EIG4T))
  (local.set $end (i32.add (local.get $i) (i32.mul (i32.load offset=256 (global.get $H4T)) (local.get $wide))))
  (loop $place
    (local.set $best (local.get $i))
    (local.set $j (i32.add (local.get $i) (local.get $wide)))
    (if (i32.lt_u (local.get $j) (local.get $end))
      (then
        (loop $other
          (if (f64.lt (f64.load (local.get $j)) (f64.load (local.get $best)))
            (then (local.set $best (local.get $j))))
          (br_if $other
            (i32.lt_u (local.tee $j (i32.add (local.get $j) (local.get $wide))) (local.get $end))))))
    (if (i32.gt_u (local.get $best) (local.get $i))
      (then
        ;; the row of the least
        (local.set $o
          (i32.add (global.get $ORB4T)
            (i32.mul
              (i32.div_u (i32.sub (local.get $best) (global.get $EIG4T)) (local.get $wide))
              (local.get $st))))
        ;; one pass a place up, inside it one two numbers of the two rows
        (loop $up
          (local.set $j (i32.sub (local.get $best) (local.get $wide)))
          (local.set $v (f64.load (local.get $best)))
          (f64.store (local.get $best) (f64.load (local.get $j)))
          (f64.store (local.get $j) (local.get $v))
          (local.set $best (local.get $j))
          (local.set $j (i32.sub (local.get $o) (local.get $st)))
          (local.set $k (i32.const 0))
          (loop $two
            (local.set $x (v128.load (i32.add (local.get $o) (local.get $k))))
            (v128.store (i32.add (local.get $o) (local.get $k))
              (v128.load (i32.add (local.get $j) (local.get $k))))
            (v128.store (i32.add (local.get $j) (local.get $k)) (local.get $x))
            (br_if $two (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $st))))
          (local.set $o (local.get $j))
          (br_if $up (i32.gt_u (local.get $best) (local.get $i))))))
    (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (local.get $wide))) (local.get $end)))))

;; $t_lay_orbitals() -> i32: stage 2, the mean field (THIRD.md B3, EXACT.md B6; referee `Triple4::lay_orbitals`).
;; Result: 0; 7 where the overlap has a pivot under 1e-8, 8 where 100 sweeps do not settle.
;; Reads what $t_gather lays. Writes $ORB4T, $DENS4T and what the three functions above write, sweeps @308, the
;; electrons' energy @328 and the bytes of stage 2 @200.
;; Must not break: the first density is the atoms' own electrons on the diagonal; a later one is the sum over the
;; filled orbitals, rising, from +0.0, added to itself; the squares between the filled orbitals and the empty ones are
;; summed before the rotations and read after the sort, from the second sweep on; the energy is half the density over
;; the one-electron numbers and the mean field, a pair of two functions counted twice.
(func $t_lay_orbitals (result i32)
  (local $n i32) (local $st i32) (local $of i32) (local $i i32) (local $j i32) (local $p i32) (local $b i32)
  (local $c i32) (local $sweep i32) (local $s f64) (local $off f64) (local $v f64)
  (local.set $n (i32.load offset=256 (global.get $H4T)))
  (local.set $st (i32.load offset=260 (global.get $H4T)))
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (call $e_zero (global.get $DENS4T) (i32.load offset=268 (global.get $H4T)))
  (local.set $c (i32.add (global.get $ORB4T) (i32.mul (local.get $n) (local.get $st))))
  (loop $own
    (f64.store
      (i32.add (global.get $DENS4T) (i32.shl (call $t_tri (local.get $i) (local.get $i)) (i32.const 3)))
      (f64.load (i32.add (local.get $c) (i32.shl (local.get $i) (i32.const 3)))))
    (br_if $own (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $e_zero (global.get $ORB4T) (i32.mul (i32.add (local.get $n) (i32.const 1)) (local.get $st)))
  (call $e_zero (global.get $SQ4T) (i32.mul (local.get $n) (local.get $st)))
  (if (i32.eqz (call $t_lay_unit)) (then (return (i32.const 7))))
  ;; one pass a sweep
  (loop $sweeps
    (if (local.get $sweep)
      (then
        ;; two electrons in each of the lowest: one pass a pair (i, j), inside it one a filled orbital
        (local.set $b (global.get $DENS4T))
        (local.set $i (i32.const 0))
        (loop $row
          (local.set $j (i32.const 0))
          (loop $pair
            (local.set $s (f64.const 0.0))
            (local.set $c (global.get $ORB4T))
            (local.set $p (local.get $of))
            (loop $filled
              (local.set $s
                (f64.add (local.get $s)
                  (f64.mul
                    (f64.load (i32.add (local.get $c) (i32.shl (local.get $i) (i32.const 3))))
                    (f64.load (i32.add (local.get $c) (i32.shl (local.get $j) (i32.const 3)))))))
              (local.set $c (i32.add (local.get $c) (local.get $st)))
              (br_if $filled (local.tee $p (i32.sub (local.get $p) (i32.const 1)))))
            (f64.store (local.get $b) (f64.add (local.get $s) (local.get $s)))
            (local.set $b (i32.add (local.get $b) (i32.const 8)))
            (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
          (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))))
    (call $t_lay_field)
    ;; how much this density's filled orbitals mix with the empty ones: one pass a filled one, inside it an empty one
    (local.set $off (f64.const 0.0))
    (if (i32.lt_u (local.get $of) (local.get $n))
      (then
        (local.set $i (i32.const 0))
        (loop $filled
          (local.set $b (local.get $of))
          (loop $empty
            (local.set $v
              (f64.load
                (i32.add (i32.add (global.get $EIG4T) (i32.mul (local.get $b) (local.get $st)))
                  (i32.shl (local.get $i) (i32.const 3)))))
            (local.set $off (f64.add (local.get $off) (f64.mul (local.get $v) (local.get $v))))
            (br_if $empty (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $n))))
          (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))))
    (call $e_jacobi (global.get $EIG4T) (global.get $ORB4T) (local.get $n) (local.get $st) (global.get $t_M60))
    (call $t_sort)
    (if (i32.and (i32.ne (local.get $sweep) (i32.const 0)) (f64.le (local.get $off) (global.get $t_M60)))
      (then
        ;; settled: the levels, then the energy, one pass a pair
        (local.set $c (i32.add (global.get $ORB4T) (i32.mul (local.get $n) (local.get $st))))
        (local.set $i (i32.const 0))
        (loop $level
          (f64.store (i32.add (local.get $c) (i32.shl (local.get $i) (i32.const 3)))
            (f64.load
              (i32.add (global.get $EIG4T)
                (i32.mul (local.get $i) (i32.add (local.get $st) (i32.const 8))))))
          (br_if $level (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
        (i32.store offset=200 (global.get $H4T)
          (i32.mul (i32.add (local.get $n) (i32.const 1)) (local.get $st)))  ;; the bytes of stage 2
        (local.set $s (f64.const 0.0))
        (local.set $b (i32.const 0))
        (local.set $i (i32.const 0))
        (loop $row
          (local.set $j (i32.const 0))
          (loop $pair
            (local.set $v
              (f64.mul (f64.load (i32.add (global.get $DENS4T) (local.get $b)))
                (f64.add
                  (f64.load (i32.add (global.get $HONE4T) (local.get $b)))
                  (f64.load (i32.add (global.get $F4T) (local.get $b))))))
            (if (i32.eq (local.get $i) (local.get $j))
              (then (local.set $v (f64.mul (f64.const 0.5) (local.get $v)))))
            (local.set $s (f64.add (local.get $s) (local.get $v)))
            (local.set $b (i32.add (local.get $b) (i32.const 8)))
            (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
          (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
        (i32.store offset=308 (global.get $H4T) (i32.add (local.get $sweep) (i32.const 1)))  ;; sweeps
        (f64.store offset=328 (global.get $H4T) (local.get $s))  ;; the electrons' energy
        (return (i32.const 0))))
    (br_if $sweeps (i32.lt_u (local.tee $sweep (i32.add (local.get $sweep) (i32.const 1))) (i32.const 100))))
  (i32.const 8))

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B3: the repulsion over the orbitals

;; $t_quarter(from): a pair of orbitals for a pair of functions, a quarter's turn after a quarter's (THIRD.md B3;
;; referee `Triple4::lay_over`, one pass).
;;   from: np rows of sp f64, a row a pair of functions.
;; Reads $ORB4T. Writes $WIDA4T, a row for each of two functions in either order, $WIDB4T, and $OVER4T, a row a pair
;; of orbitals.
;; Must not break: the first function rising, then the second, both sums by $t_prod from +0.0.
(func $t_quarter (param $from i32)
  (local $n i32) (local $st i32) (local $sp i32) (local $i i32) (local $j i32) (local $o i32) (local $wide i32)
  (local $w i32) (local $p i32)
  (local.set $n (i32.load offset=256 (global.get $H4T)))
  (local.set $st (i32.load offset=260 (global.get $H4T)))
  (local.set $sp (i32.load offset=268 (global.get $H4T)))
  (local.set $wide (i32.mul (local.get $n) (local.get $sp)))
  (local.set $o (global.get $WIDA4T))
  ;; one pass a function, inside it one a second
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (call $e_copy (local.get $o)
        (i32.add (local.get $from) (i32.mul (call $t_tri (local.get $i) (local.get $j)) (local.get $sp)))
        (local.get $sp))
      (local.set $o (i32.add (local.get $o) (local.get $sp)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $e_zero (global.get $WIDB4T) (i32.mul (local.get $n) (local.get $wide)))
  (call $t_prod (global.get $WIDB4T) (local.get $wide) (global.get $ORB4T) (local.get $st) (i32.const 8)
    (global.get $WIDA4T) (local.get $wide) (local.get $n) (local.get $n) (local.get $wide))
  (call $e_zero (global.get $OVER4T) (i32.mul (i32.load offset=264 (global.get $H4T)) (local.get $sp)))
  ;; one pass an orbital, with each no later than it
  (local.set $o (global.get $OVER4T))
  (local.set $w (global.get $WIDB4T))
  (loop $orbital
    (local.set $p (i32.add (local.get $p) (i32.const 1)))
    (call $t_prod (local.get $o) (local.get $sp) (global.get $ORB4T) (local.get $st) (i32.const 8)
      (local.get $w) (local.get $sp) (local.get $p) (local.get $n) (local.get $sp))
    (local.set $o (i32.add (local.get $o) (i32.mul (local.get $p) (local.get $sp))))
    (local.set $w (i32.add (local.get $w) (local.get $wide)))
    (br_if $orbital (i32.lt_u (local.get $p) (local.get $n)))))

;; $t_lay_over(): stage 3, the repulsion turned to the orbitals: the first pair, the table on its side, then the
;; second pair the same way (THIRD.md B3; referee `Triple4::lay_over`).
;; Reads $TWO4T, $ORB4T. Writes $HALF4T, $OVER4T, what $t_quarter writes, and the bytes of stage 3 @204.
(func $t_lay_over
  (local $np i32) (local $sp i32) (local $a i32) (local $from i32) (local $to i32) (local $end i32)
  (local.set $np (i32.shl (i32.load offset=264 (global.get $H4T)) (i32.const 3)))
  (local.set $sp (i32.load offset=268 (global.get $H4T)))
  (call $t_quarter (global.get $TWO4T))
  ;; on its side: one pass a row a, eight bytes a row, inside it one a column
  (call $e_zero (global.get $HALF4T) (i32.mul (i32.load offset=264 (global.get $H4T)) (local.get $sp)))
  (loop $row
    (local.set $from
      (i32.add (global.get $OVER4T) (i32.mul (i32.shr_u (local.get $a) (i32.const 3)) (local.get $sp))))
    (local.set $end (i32.add (local.get $from) (local.get $np)))
    (local.set $to (i32.add (global.get $HALF4T) (local.get $a)))
    (loop $column
      (f64.store (local.get $to) (f64.load (local.get $from)))
      (local.set $to (i32.add (local.get $to) (local.get $sp)))
      (br_if $column (i32.lt_u (local.tee $from (i32.add (local.get $from) (i32.const 8))) (local.get $end))))
    (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 8))) (local.get $np))))
  (call $t_quarter (global.get $HALF4T))
  (i32.store offset=204 (global.get $H4T)
    (i32.mul (i32.load offset=264 (global.get $H4T)) (local.get $sp))))  ;; the bytes of stage 3

;; $t_pick(p, q, r, s) -> f64: (pq|rs) over the orbitals (referee `pick`).
;;   p, q, r, s: under n. Reads $OVER4T: the row of the pair (r, s), the column of the pair (p, q).
(func $t_pick (param $p i32) (param $q i32) (param $r i32) (param $s i32) (result f64)
  (f64.load
    (i32.add
      (i32.add (global.get $OVER4T)
        (i32.mul (call $t_tri (local.get $r) (local.get $s)) (i32.load offset=268 (global.get $H4T))))
      (i32.shl (call $t_tri (local.get $p) (local.get $q)) (i32.const 3)))))

;; $t_lay_pairs(): the integrals a pair (i a) by a pair (j b), and the levels' differences (THIRD.md B3; referee
;; `Triple4::lay_blocks`, its first part).
;; Reads $OVER4T and the levels in $ORB4T. Writes $DEN4T, $K4T, $KX4T, $L4T, $YL4T, $JX4T.
;; Must not break: 2 x - y is (x + x) - y; a row's last place takes 0 before the row is laid, and $DEN4T -1.
(func $t_lay_pairs
  (local $of i32) (local $v i32) (local $ms i32) (local $i i32) (local $a i32) (local $j i32) (local $b i32)
  (local $c i32) (local $level i32) (local $x f64) (local $y f64) (local $w f64)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $level
    (i32.add (global.get $ORB4T)
      (i32.mul (i32.load offset=256 (global.get $H4T)) (i32.load offset=260 (global.get $H4T)))))
  ;; one pass a pair (i a), c counting eight bytes
  (f64.store (i32.sub (i32.add (global.get $DEN4T) (local.get $ms)) (i32.const 8)) (f64.const -1.0))
  (loop $filled
    (local.set $a (i32.const 0))
    (loop $empty
      (f64.store (i32.add (global.get $DEN4T) (local.get $c))
        (f64.sub
          (f64.load (i32.add (local.get $level) (i32.shl (local.get $i) (i32.const 3))))
          (f64.load
            (i32.add (local.get $level)
              (i32.shl (i32.add (local.get $of) (local.get $a)) (i32.const 3))))))
      (local.set $c (i32.add (local.get $c) (i32.const 8)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; one pass a row (i a), inside it one a pair (j b); c is the place in each of the five tables, in bytes
  (local.set $c (i32.const 0))
  (local.set $i (i32.const 0))
  (loop $filled
    (local.set $a (i32.const 0))
    (loop $empty
      (local.set $j (i32.sub (i32.add (local.get $c) (local.get $ms)) (i32.const 8)))
      (f64.store (i32.add (global.get $K4T) (local.get $j)) (f64.const 0.0))
      (f64.store (i32.add (global.get $KX4T) (local.get $j)) (f64.const 0.0))
      (f64.store (i32.add (global.get $L4T) (local.get $j)) (f64.const 0.0))
      (f64.store (i32.add (global.get $YL4T) (local.get $j)) (f64.const 0.0))
      (f64.store (i32.add (global.get $JX4T) (local.get $j)) (f64.const 0.0))
      (local.set $j (i32.const 0))
      (loop $second
        (local.set $b (i32.const 0))
        (loop $member
          (local.set $x
            (call $t_pick (local.get $i) (i32.add (local.get $of) (local.get $a))
              (local.get $j) (i32.add (local.get $of) (local.get $b))))
          (local.set $y
            (call $t_pick (local.get $i) (i32.add (local.get $of) (local.get $b))
              (local.get $j) (i32.add (local.get $of) (local.get $a))))
          (local.set $w
            (call $t_pick (local.get $i) (local.get $j)
              (i32.add (local.get $of) (local.get $a)) (i32.add (local.get $of) (local.get $b))))
          (f64.store (i32.add (global.get $K4T) (local.get $c)) (local.get $x))
          (f64.store (i32.add (global.get $KX4T) (local.get $c)) (local.get $y))
          (f64.store (i32.add (global.get $L4T) (local.get $c))
            (f64.sub (f64.add (local.get $x) (local.get $x)) (local.get $y)))
          (f64.store (i32.add (global.get $YL4T) (local.get $c))
            (f64.sub (f64.add (local.get $x) (local.get $x)) (local.get $w)))
          (f64.store (i32.add (global.get $JX4T) (local.get $c)) (local.get $w))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
        (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $of))))
      ;; past the row's last place, where the count is odd
      (local.set $c (i32.and (i32.add (local.get $c) (i32.const 8)) (i32.const -16)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of)))))

;; $t_lay_singles(): the integrals with one or three empty orbitals (THIRD.md B3; referee `Triple4::lay_blocks`, its
;; middle).
;; Reads $OVER4T. Writes $A4T, $AL4T, $AC4T, $B4T, $BL4T, $D4T, $BK4T, $JL4T.
;; Must not break: as in $t_lay_pairs.
(func $t_lay_singles
  (local $of i32) (local $v i32) (local $i i32) (local $j i32) (local $k i32) (local $l i32) (local $c i32)
  (local $a i32) (local $b i32) (local $w i32) (local $x f64)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  ;; [ki][lc]: one pass a row (k i), inside it one a pair (l c); w is the place in bytes
  (loop $first
    (local.set $i (i32.const 0))
    (loop $second
      (local.set $l (i32.sub (i32.add (local.get $w) (i32.load offset=284 (global.get $H4T))) (i32.const 8)))
      (f64.store (i32.add (global.get $A4T) (local.get $l)) (f64.const 0.0))
      (f64.store (i32.add (global.get $AL4T) (local.get $l)) (f64.const 0.0))
      (local.set $l (i32.const 0))
      (loop $third
        (local.set $c (local.get $of))
        (loop $member
          (local.set $x (call $t_pick (local.get $k) (local.get $i) (local.get $l) (local.get $c)))
          (f64.store (i32.add (global.get $A4T) (local.get $w)) (local.get $x))
          (f64.store (i32.add (global.get $AL4T) (local.get $w))
            (f64.sub (f64.add (local.get $x) (local.get $x))
              (call $t_pick (local.get $l) (local.get $i) (local.get $k) (local.get $c))))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member
            (i32.lt_u
              (local.tee $c (i32.add (local.get $c) (i32.const 1)))
              (i32.add (local.get $of) (local.get $v)))))
        (br_if $third (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
    (br_if $first (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
  ;; [ci][kl]
  (local.set $w (global.get $AC4T))
  (local.set $c (i32.const 0))
  (loop $first
    (local.set $i (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (i32.load offset=292 (global.get $H4T))) (i32.const 8))
        (f64.const 0.0))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $l (i32.const 0))
        (loop $member
          (f64.store (local.get $w)
            (call $t_pick (local.get $l) (local.get $i) (local.get $k) (i32.add (local.get $of) (local.get $c))))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
    (br_if $first (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
  ;; [ab][kc], and [k][cdb], whose rows have no place past the last
  (local.set $w (i32.const 0))
  (local.set $a (i32.const 0))
  (loop $first
    (local.set $b (i32.const 0))
    (loop $second
      (local.set $k (i32.sub (i32.add (local.get $w) (i32.load offset=284 (global.get $H4T))) (i32.const 8)))
      (f64.store (i32.add (global.get $B4T) (local.get $k)) (f64.const 0.0))
      (f64.store (i32.add (global.get $BL4T) (local.get $k)) (f64.const 0.0))
      (f64.store (i32.add (global.get $D4T) (local.get $k)) (f64.const 0.0))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $c (i32.const 0))
        (loop $member
          (local.set $x
            (call $t_pick (i32.add (local.get $of) (local.get $a)) (i32.add (local.get $of) (local.get $b))
              (local.get $k) (i32.add (local.get $of) (local.get $c))))
          (f64.store (i32.add (global.get $B4T) (local.get $w)) (local.get $x))
          (f64.store (i32.add (global.get $BL4T) (local.get $w))
            (f64.sub (f64.add (local.get $x) (local.get $x))
              (call $t_pick (i32.add (local.get $of) (local.get $a)) (i32.add (local.get $of) (local.get $c))
                (local.get $k) (i32.add (local.get $of) (local.get $b)))))
          (f64.store (i32.add (global.get $D4T) (local.get $w))
            (call $t_pick (i32.add (local.get $of) (local.get $b)) (i32.add (local.get $of) (local.get $c))
              (local.get $k) (i32.add (local.get $of) (local.get $a))))
          (f64.store
            (i32.add (global.get $BK4T)
              (i32.shl
                (i32.add
                  (i32.mul
                    (i32.add
                      (i32.mul (i32.add (i32.mul (local.get $k) (local.get $v)) (local.get $c)) (local.get $v))
                      (local.get $a))
                    (local.get $v))
                  (local.get $b))
                (i32.const 3)))
            (local.get $x))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
  ;; [lj][ca]
  (local.set $w (global.get $JL4T))
  (local.set $l (i32.const 0))
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (i32.load offset=300 (global.get $H4T))) (i32.const 8))
        (f64.const 0.0))
      (local.set $c (i32.const 0))
      (loop $third
        (local.set $a (i32.const 0))
        (loop $member
          (f64.store (local.get $w)
            (call $t_pick (local.get $l) (local.get $j)
              (i32.add (local.get $of) (local.get $a)) (i32.add (local.get $of) (local.get $c))))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
        (br_if $third (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $of))))
    (br_if $first (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of)))))

;; $t_lay_twos(): the integrals the two ladders read (THIRD.md B3; referee `Triple4::lay_blocks`, its end).
;; Reads $OVER4T. Writes $O4T, $KK4T, $VB4T.
;; Must not break: a row's last place takes 0 before the row is laid.
(func $t_lay_twos
  (local $of i32) (local $v i32) (local $n i32) (local $os i32) (local $vs i32) (local $i i32) (local $j i32)
  (local $k i32) (local $l i32) (local $w i32)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $n (i32.load offset=256 (global.get $H4T)))
  (local.set $os (i32.load offset=292 (global.get $H4T)))
  (local.set $vs (i32.load offset=300 (global.get $H4T)))
  ;; [i>=j][kl]
  (local.set $w (global.get $O4T))
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (local.get $os)) (i32.const 8)) (f64.const 0.0))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $l (i32.const 0))
        (loop $member
          (f64.store (local.get $w)
            (call $t_pick (local.get $k) (local.get $i) (local.get $l) (local.get $j)))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; [cd][kl]: i and j are the empty orbitals c and d, counted from o
  (local.set $w (global.get $KK4T))
  (local.set $i (local.get $of))
  (loop $first
    (local.set $j (local.get $of))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (local.get $os)) (i32.const 8)) (f64.const 0.0))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $l (i32.const 0))
        (loop $member
          (f64.store (local.get $w)
            (call $t_pick (local.get $k) (local.get $i) (local.get $l) (local.get $j)))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; [cd][ab], k and l the empty orbitals a and b
  (local.set $w (global.get $VB4T))
  (local.set $i (local.get $of))
  (loop $first
    (local.set $j (local.get $of))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (local.get $vs)) (i32.const 8)) (f64.const 0.0))
      (local.set $k (local.get $of))
      (loop $third
        (local.set $l (local.get $of))
        (loop $member
          (f64.store (local.get $w)
            (call $t_pick (local.get $k) (local.get $i) (local.get $l) (local.get $j)))
          (local.set $w (i32.add (local.get $w) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $n))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $n))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B3: a turn of the amplitudes. The head of the referee writes the equations out; the nine functions below
;; are its steps 1 to 11 in their order.

;; $t_turn_orders(): step 1, the amplitudes in the other orders (referee `lay_turn`).
;; Reads $T4T. Writes $NEG4T, $Q4T, $U4T, $HT4T, $QH4T, $TAU4T.
;; Must not break: with x = t_ij^ab and y = t_ij^ba: U = (x + x) - y, H = x - y / 2, and -(y / 2); tau = t_kl^ab +
;; t_k^a t_l^b.
(func $t_turn_orders
  (local $of i32) (local $v i32) (local $v8 i32) (local $ms i32) (local $vms i32) (local $i i32) (local $a i32)
  (local $j i32) (local $b i32) (local $c i32) (local $p i32) (local $q i32) (local $w i32) (local $s i32)
  (local $x f64) (local $y f64)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $vms (i32.mul (local.get $v) (local.get $ms)))
  ;; the singles times -1, two a pass
  (loop $two
    (v128.store (i32.add (global.get $NEG4T) (local.get $c))
      (f64x2.neg (v128.load (i32.add (global.get $T4T) (local.get $c)))))
    (br_if $two (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $ms))))
  ;; one pass a row (i a), inside it one a pair (j b); c is the place in each table, in bytes; q is t_ij^ba's
  (local.set $s (i32.add (global.get $T4T) (local.get $ms)))
  (local.set $c (i32.const 0))
  (loop $filled
    (local.set $a (i32.const 0))
    (loop $empty
      (local.set $w (i32.sub (i32.add (local.get $c) (local.get $ms)) (i32.const 8)))
      (f64.store (i32.add (global.get $Q4T) (local.get $w)) (f64.const 0.0))
      (f64.store (i32.add (global.get $U4T) (local.get $w)) (f64.const 0.0))
      (f64.store (i32.add (global.get $HT4T) (local.get $w)) (f64.const 0.0))
      (f64.store (i32.add (global.get $QH4T) (local.get $w)) (f64.const 0.0))
      (local.set $p
        (i32.add
          (i32.add (local.get $s) (i32.mul (local.get $i) (local.get $vms)))
          (i32.shl (local.get $a) (i32.const 3))))
      (local.set $j (local.get $of))
      (loop $second
        (local.set $q (local.get $p))
        (local.set $b (local.get $v))
        (loop $member
          (local.set $x (f64.load (i32.add (local.get $s) (local.get $c))))
          (local.set $y (f64.load (local.get $q)))
          (f64.store (i32.add (global.get $Q4T) (local.get $c)) (local.get $y))
          (f64.store (i32.add (global.get $U4T) (local.get $c))
            (f64.sub (f64.add (local.get $x) (local.get $x)) (local.get $y)))
          (local.set $y (f64.mul (f64.const 0.5) (local.get $y)))
          (f64.store (i32.add (global.get $HT4T) (local.get $c)) (f64.sub (local.get $x) (local.get $y)))
          (f64.store (i32.add (global.get $QH4T) (local.get $c)) (f64.neg (local.get $y)))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $ms)))
          (br_if $member (local.tee $b (i32.sub (local.get $b) (i32.const 1)))))
        (local.set $p (i32.add (local.get $p) (local.get $v8)))
        (br_if $second (local.tee $j (i32.sub (local.get $j) (i32.const 1)))))
      (local.set $c (i32.and (i32.add (local.get $c) (i32.const 8)) (i32.const -16)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; tau: one pass a row (k l), inside it one a pair (a b); i is k, j is l, p the singles of k, q those of l
  (local.set $w (global.get $TAU4T))
  (local.set $p (global.get $T4T))
  (local.set $i (i32.const 0))
  (loop $filled
    (local.set $q (global.get $T4T))
    (local.set $j (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (i32.load offset=300 (global.get $H4T))) (i32.const 8))
        (f64.const 0.0))
      (local.set $c
        (i32.add
          (i32.add (local.get $s) (i32.mul (local.get $i) (local.get $vms)))
          (i32.mul (local.get $j) (local.get $v8))))
      (local.set $a (i32.const 0))
      (loop $empty
        (local.set $x (f64.load (i32.add (local.get $p) (local.get $a))))
        (local.set $b (i32.const 0))
        (loop $member
          (f64.store (i32.add (local.get $w) (local.get $b))
            (f64.add
              (f64.load (i32.add (local.get $c) (local.get $b)))
              (f64.mul (local.get $x) (f64.load (i32.add (local.get $q) (local.get $b))))))
          (br_if $member (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 8))) (local.get $v8))))
        (local.set $w (i32.add (local.get $w) (local.get $v8)))
        (local.set $c (i32.add (local.get $c) (local.get $ms)))
        (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 8))) (local.get $v8))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (local.set $q (i32.add (local.get $q) (local.get $v8)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $of))))
    (local.set $p (i32.add (local.get $p) (local.get $v8)))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of)))))

;; $t_turn_field(): steps 2 to 4, the mean field with the singles in it, q_kj and P_bc, and the singles' residual
;; (referee `lay_turn`).
;; Reads $T4T, $NEG4T, $U4T and the integrals. Writes $FOV4T, $QM4T, $PM4T, $PP4T, $UF4T, $UB4T, $UA4T and the first
;; row of $R4T.
;; Must not break: f_kj, then K U, then t f one by one; f_bc less U K; the residual: the first term, t P with c
;; rising, less t q with k rising, then ((U f + U b) - A U), then less the levels' part. P takes its last term and q
;; its sign after that.
(func $t_turn_field
  (local $of i32) (local $v i32) (local $v8 i32) (local $o8 i32) (local $m i32) (local $ms i32) (local $vms i32)
  (local $i i32) (local $a i32) (local $k i32) (local $c i32) (local $w i32) (local $p i32) (local $q i32)
  (local $r i32) (local $s f64)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $o8 (i32.shl (local.get $of) (i32.const 3)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $m (i32.load offset=280 (global.get $H4T)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $vms (i32.mul (local.get $v) (local.get $ms)))
  (call $e_zero (global.get $FOV4T) (local.get $ms))
  (call $e_zero (global.get $UF4T) (local.get $ms))
  (call $e_zero (global.get $UB4T) (local.get $ms))
  (call $e_zero (global.get $UA4T) (local.get $ms))
  (call $e_zero (global.get $R4T) (local.get $ms))
  (call $e_zero (global.get $QM4T) (i32.load offset=292 (global.get $H4T)))
  (call $e_zero (global.get $PM4T) (i32.load offset=300 (global.get $H4T)))
  (call $e_zero (global.get $PP4T) (i32.load offset=300 (global.get $H4T)))
  ;; 2. f_kc, f_kj, f_bc, and the first term of the residual: the singles times rows
  (call $t_cross (global.get $FOV4T) (local.get $ms) (global.get $T4T) (local.get $ms) (global.get $L4T)
    (local.get $ms) (i32.const 1) (local.get $m) (local.get $ms))
  (call $t_cross (global.get $QM4T) (local.get $ms) (global.get $T4T) (local.get $ms) (global.get $AL4T)
    (local.get $ms) (i32.const 1) (i32.load offset=288 (global.get $H4T)) (local.get $ms))
  (call $t_cross (global.get $PM4T) (local.get $ms) (global.get $T4T) (local.get $ms) (global.get $BL4T)
    (local.get $ms) (i32.const 1) (i32.load offset=296 (global.get $H4T)) (local.get $ms))
  (call $t_cross (global.get $R4T) (local.get $ms) (global.get $T4T) (local.get $ms) (global.get $YL4T)
    (local.get $ms) (i32.const 1) (local.get $m) (local.get $ms))
  ;; 3. q_kj: K U, then one pass a pair (k j), inside it one an empty orbital
  (call $t_cross (global.get $QM4T) (local.get $o8) (global.get $K4T) (local.get $vms) (global.get $U4T)
    (local.get $vms) (local.get $of) (local.get $of) (local.get $vms))
  (local.set $w (global.get $QM4T))
  (local.set $p (global.get $FOV4T))
  (loop $filled
    (local.set $q (global.get $T4T))
    (local.set $i (local.get $of))
    (loop $second
      (local.set $s (f64.load (local.get $w)))
      (local.set $c (i32.const 0))
      (loop $empty
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $p) (local.get $c)))
              (f64.load (i32.add (local.get $q) (local.get $c))))))
        (br_if $empty (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (local.get $v8))))
      (f64.store (local.get $w) (local.get $s))
      (local.set $w (i32.add (local.get $w) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (local.get $v8)))
      (br_if $second (local.tee $i (i32.sub (local.get $i) (i32.const 1)))))
    (local.set $p (i32.add (local.get $p) (local.get $v8)))
    (br_if $filled (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
  ;; P_bc: U K, a filled orbital a pass, and A U beside it, which step 4 reads
  (local.set $k (i32.const 0))
  (loop $filled
    (local.set $w (i32.mul (local.get $k) (local.get $vms)))
    (call $t_cross (global.get $PP4T) (local.get $v8) (i32.add (global.get $U4T) (local.get $w)) (local.get $ms)
      (i32.add (global.get $K4T) (local.get $w)) (local.get $ms) (local.get $v) (local.get $v) (local.get $ms))
    (call $t_cross (global.get $UA4T) (local.get $v8)
      (i32.add (global.get $A4T) (i32.mul (i32.mul (local.get $k) (local.get $of)) (local.get $ms)))
      (local.get $ms) (i32.add (global.get $U4T) (local.get $w)) (local.get $ms) (local.get $of) (local.get $v)
      (local.get $ms))
    (br_if $filled (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
  (local.set $c (i32.const 0))
  (loop $two
    (v128.store (i32.add (global.get $PM4T) (local.get $c))
      (f64x2.sub
        (v128.load (i32.add (global.get $PM4T) (local.get $c)))
        (v128.load (i32.add (global.get $PP4T) (local.get $c)))))
    (br_if $two
      (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (i32.load offset=300 (global.get $H4T)))))
  ;; 4. the singles' residual: one pass a pair (i a), w its place in bytes
  (call $t_cross (global.get $UF4T) (local.get $ms) (global.get $FOV4T) (local.get $ms) (global.get $U4T)
    (local.get $ms) (i32.const 1) (local.get $m) (local.get $ms))
  (call $t_cross (global.get $UB4T) (local.get $v8) (global.get $U4T) (local.get $vms) (global.get $B4T)
    (local.get $vms) (local.get $of) (local.get $v) (local.get $vms))
  (local.set $w (i32.const 0))
  (local.set $i (i32.const 0))
  (loop $filled
    (local.set $p (global.get $PM4T))
    (local.set $a (i32.const 0))
    (loop $empty
      (local.set $s (f64.load (i32.add (global.get $R4T) (local.get $w))))
      (local.set $r (i32.add (global.get $T4T) (i32.mul (local.get $i) (local.get $v8))))
      (local.set $c (local.get $v))
      (loop $with
        (local.set $s
          (f64.add (local.get $s) (f64.mul (f64.load (local.get $r)) (f64.load (local.get $p)))))
        (local.set $r (i32.add (local.get $r) (i32.const 8)))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (br_if $with (local.tee $c (i32.sub (local.get $c) (i32.const 1)))))
      (local.set $r (i32.add (global.get $T4T) (i32.shl (local.get $a) (i32.const 3))))
      (local.set $q (i32.add (global.get $QM4T) (i32.shl (local.get $i) (i32.const 3))))
      (local.set $c (local.get $of))
      (loop $with
        (local.set $s
          (f64.sub (local.get $s) (f64.mul (f64.load (local.get $r)) (f64.load (local.get $q)))))
        (local.set $r (i32.add (local.get $r) (local.get $v8)))
        (local.set $q (i32.add (local.get $q) (local.get $o8)))
        (br_if $with (local.tee $c (i32.sub (local.get $c) (i32.const 1)))))
      (f64.store (i32.add (global.get $R4T) (local.get $w))
        (f64.sub
          (f64.add (local.get $s)
            (f64.sub
              (f64.add
                (f64.load (i32.add (global.get $UF4T) (local.get $w)))
                (f64.load (i32.add (global.get $UB4T) (local.get $w))))
              (f64.load (i32.add (global.get $UA4T) (local.get $w)))))
          (f64.mul
            (f64.load (i32.add (global.get $DEN4T) (local.get $w)))
            (f64.load (i32.add (global.get $T4T) (local.get $w))))))
      (local.set $w (i32.add (local.get $w) (i32.const 8)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  (call $t_prod (global.get $PM4T) (local.get $v8) (global.get $NEG4T) (i32.const 8) (local.get $v8)
    (global.get $FOV4T) (local.get $v8) (local.get $v) (local.get $of) (local.get $v8))
  (local.set $c (i32.const 0))
  (loop $two
    (v128.store (i32.add (global.get $QM4T) (local.get $c))
      (f64x2.neg (v128.load (i32.add (global.get $QM4T) (local.get $c)))))
    (br_if $two
      (i32.lt_u
        (local.tee $c (i32.add (local.get $c) (i32.const 16)))
        (i32.load offset=292 (global.get $H4T))))))

;; $t_turn_dress(): steps 5 and 6, A and A on its side, E, and the starts of X, Y and S (referee `lay_turn`).
;; Reads $T4T, $NEG4T and the integrals. Writes $AD4T, $AX4T, $X4T, $Y4T, $S4T.
;; Must not break: A = (ki|lc) and t_i^c (kc|lc'); E = (ia|kc), then t_i^c (ac|..), then -t_l^a A; X0 the same way
;; from (ki|ac); then S = E - K and Y = (E + E) - X0.
(func $t_turn_dress
  (local $of i32) (local $v i32) (local $v8 i32) (local $ms i32) (local $vms i32) (local $oms i32) (local $i i32)
  (local $k i32) (local $l i32) (local $c i32) (local $w i32) (local $p i32) (local $q i32) (local $end i32)
  (local $e v128)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $vms (i32.mul (local.get $v) (local.get $ms)))
  (local.set $oms (i32.mul (local.get $of) (local.get $ms)))
  ;; 5. A, a filled orbital k a pass
  (call $e_copy (global.get $AD4T) (global.get $A4T) (i32.mul (local.get $of) (local.get $oms)))
  (loop $filled
    (call $t_prod (i32.add (global.get $AD4T) (i32.mul (local.get $k) (local.get $oms))) (local.get $ms)
      (global.get $T4T) (local.get $v8) (i32.const 8)
      (i32.add (global.get $K4T) (i32.mul (local.get $k) (local.get $vms))) (local.get $ms) (local.get $of)
      (local.get $v) (local.get $ms))
    (br_if $filled (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
  ;; A[il][kc] from A[ki][lc]: one pass a row (i l), inside it one a filled orbital k, whose empties stand in a row
  (local.set $w (global.get $AX4T))
  (loop $row
    (local.set $l (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (local.get $w) (local.get $ms)) (i32.const 8)) (f64.const 0.0))
      (local.set $p
        (i32.add
          (i32.add (global.get $AD4T) (i32.mul (local.get $i) (local.get $ms)))
          (i32.mul (local.get $l) (local.get $v8))))
      (local.set $k (local.get $of))
      (loop $third
        (local.set $c (i32.const 0))
        (loop $member
          (f64.store (i32.add (local.get $w) (local.get $c))
            (f64.load (i32.add (local.get $p) (local.get $c))))
          (br_if $member (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (local.get $v8))))
        (local.set $w (i32.add (local.get $w) (local.get $v8)))
        (local.set $p (i32.add (local.get $p) (local.get $oms)))
        (br_if $third (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
      (local.set $w (i32.and (i32.add (local.get $w) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $of))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; 6. E into Y's place, X0 into X's
  (local.set $end (i32.mul (local.get $of) (local.get $vms)))
  (call $e_copy (global.get $Y4T) (global.get $K4T) (local.get $end))
  (call $t_prod (global.get $Y4T) (local.get $vms) (global.get $T4T) (local.get $v8) (i32.const 8)
    (global.get $B4T) (local.get $vms) (local.get $of) (local.get $v) (local.get $vms))
  (call $e_copy (global.get $X4T) (global.get $JX4T) (local.get $end))
  (call $t_prod (global.get $X4T) (local.get $vms) (global.get $T4T) (local.get $v8) (i32.const 8)
    (global.get $D4T) (local.get $vms) (local.get $of) (local.get $v) (local.get $vms))
  (local.set $i (i32.const 0))
  (loop $filled
    (local.set $q (i32.mul (local.get $i) (local.get $vms)))
    (call $t_prod (i32.add (global.get $Y4T) (local.get $q)) (local.get $ms) (global.get $NEG4T) (i32.const 8)
      (local.get $v8) (i32.add (global.get $AD4T) (i32.mul (local.get $i) (local.get $ms))) (local.get $oms)
      (local.get $v) (local.get $of) (local.get $ms))
    (call $t_prod (i32.add (global.get $X4T) (local.get $q)) (local.get $ms) (global.get $NEG4T) (i32.const 8)
      (local.get $v8) (i32.add (global.get $AX4T) (i32.mul (local.get $i) (local.get $oms))) (local.get $ms)
      (local.get $v) (local.get $of) (local.get $ms))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; two numbers a pass
  (local.set $c (i32.const 0))
  (loop $two
    (local.set $e (v128.load (i32.add (global.get $Y4T) (local.get $c))))
    (v128.store (i32.add (global.get $S4T) (local.get $c))
      (f64x2.sub (local.get $e) (v128.load (i32.add (global.get $K4T) (local.get $c)))))
    (v128.store (i32.add (global.get $Y4T) (local.get $c))
      (f64x2.sub (f64x2.add (local.get $e) (local.get $e)) (v128.load (i32.add (global.get $X4T) (local.get $c)))))
    (br_if $two (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 16))) (local.get $end)))))

;; $t_square(c, a, b): c += a b, all three [ia][jb] (referee `lay_turn`, step 7).
(func $t_square (param $c i32) (param $a i32) (param $b i32)
  (local $m i32) (local $ms i32)
  (local.set $m (i32.load offset=280 (global.get $H4T)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (call $t_prod (local.get $c) (local.get $ms) (local.get $a) (local.get $ms) (i32.const 8) (local.get $b)
    (local.get $ms) (local.get $m) (local.get $m) (local.get $ms)))

;; $t_turn_rings(): steps 7 and 8, Y, X, Z and S (referee `lay_turn`).
;; Reads $Y4T, $X4T and $S4T as $t_turn_dress leaves them, $HT4T, $QH4T, $Q4T, $PM4T, $QM4T, $T4T, $NEG4T and the
;; integrals. Writes $Y4T, $X4T, $Z4T, $S4T, $NA4T.
;; Must not break: S takes Y H, then P T, then -q T, then the two singles about (lj|ac), then half of Z off, then Z
;; with i and j changed over.
(func $t_turn_rings
  (local $of i32) (local $v i32) (local $v8 i32) (local $ms i32) (local $vms i32) (local $vs i32) (local $ovs i32)
  (local $i i32) (local $a i32) (local $j i32) (local $b i32) (local $c i32) (local $p i32) (local $q i32)
  (local $t i32) (local $w i32)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $vs (i32.load offset=300 (global.get $H4T)))
  (local.set $vms (i32.mul (local.get $v) (local.get $ms)))
  (local.set $ovs (i32.mul (local.get $of) (local.get $vs)))
  (local.set $t (i32.add (global.get $T4T) (local.get $ms)))
  ;; 7. the four products over a filled and an empty orbital
  (call $t_square (global.get $Y4T) (global.get $HT4T) (global.get $L4T))
  (call $t_square (global.get $X4T) (global.get $QH4T) (global.get $KX4T))
  (call $e_zero (global.get $Z4T) (i32.mul (local.get $of) (local.get $vms)))
  (call $t_square (global.get $Z4T) (global.get $X4T) (global.get $Q4T))
  (call $t_square (global.get $S4T) (global.get $Y4T) (global.get $HT4T))
  ;; 8. P, a filled orbital a pass, and q on the doubles
  (loop $filled
    (local.set $p (i32.mul (local.get $j) (local.get $vms)))
    (call $t_prod (i32.add (global.get $S4T) (local.get $p)) (local.get $ms) (global.get $PM4T) (local.get $v8)
      (i32.const 8) (i32.add (local.get $t) (local.get $p)) (local.get $ms) (local.get $v) (local.get $v)
      (local.get $ms))
    (br_if $filled (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $of))))
  (call $t_prod (global.get $S4T) (local.get $vms) (global.get $QM4T) (i32.const 8)
    (i32.shl (local.get $of) (i32.const 3)) (local.get $t) (local.get $vms) (local.get $of) (local.get $of)
    (local.get $vms))
  ;; the two singles: one pass a row (j b) of S, its numbers by filled orbital and empty one
  (call $e_zero (global.get $NA4T) (i32.mul (local.get $v) (local.get $ovs)))
  (call $t_prod (global.get $NA4T) (local.get $ovs) (global.get $NEG4T) (i32.const 8) (local.get $v8)
    (global.get $JL4T) (local.get $ovs) (local.get $v) (local.get $of) (local.get $ovs))
  (local.set $p (global.get $S4T))
  (local.set $j (i32.const 0))
  (loop $filled
    (local.set $b (i32.const 0))
    (loop $empty
      (call $t_prod (local.get $p) (local.get $v8) (global.get $T4T) (local.get $v8) (i32.const 8)
        (i32.add (global.get $NA4T)
          (i32.add
            (i32.mul (local.get $b) (local.get $ovs))
            (i32.mul (local.get $j) (local.get $vs))))
        (local.get $v8) (local.get $of) (local.get $v) (local.get $v8))
      (local.set $p (i32.add (local.get $p) (local.get $ms)))
      (br_if $empty (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $of))))
  ;; Z off: one pass a row (i a), inside it one a pair (j b); c is the place in bytes, q that of (j a)(i b)
  (local.set $c (i32.const 0))
  (loop $row
    (local.set $a (i32.const 0))
    (loop $empty
      (local.set $q
        (i32.add
          (i32.add (global.get $Z4T) (i32.mul (local.get $a) (local.get $ms)))
          (i32.mul (local.get $i) (local.get $v8))))
      (local.set $j (local.get $of))
      (loop $second
        (local.set $b (i32.const 0))
        (loop $member
          (local.set $w (i32.add (global.get $S4T) (local.get $c)))
          (f64.store (local.get $w)
            (f64.sub
              (f64.sub (f64.load (local.get $w))
                (f64.mul (f64.const 0.5) (f64.load (i32.add (global.get $Z4T) (local.get $c)))))
              (f64.load (i32.add (local.get $q) (local.get $b)))))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (br_if $member (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 8))) (local.get $v8))))
        (local.set $q (i32.add (local.get $q) (local.get $vms)))
        (br_if $second (local.tee $j (i32.sub (local.get $j) (i32.const 1)))))
      (local.set $c (i32.and (i32.add (local.get $c) (i32.const 8)) (i32.const -16)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of)))))

;; $t_turn_ladders(): steps 9 and 10, W, V and the two ladders (referee `lay_turn`).
;; Reads $T4T, $NEG4T, $TAU4T and the integrals. Writes $NB4T, $W4T, $NC4T, $VL4T, $LA4T.
;; Must not break: W = ((ki|lj) + t_i^c (kc|lj)) + t_j^d (ki|ld), then tau (kc|ld) on it; V = ((ac|bd) - ..) - ..;
;; tau V first, for i >= j, then W tau.
(func $t_turn_ladders
  (local $of i32) (local $v i32) (local $v8 i32) (local $o8 i32) (local $os i32) (local $vs i32) (local $oos i32)
  (local $ovs i32) (local $v3 i32) (local $i i32) (local $j i32) (local $k i32) (local $l i32) (local $c i32)
  (local $w i32) (local $p i32) (local $q i32)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $o8 (i32.shl (local.get $of) (i32.const 3)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $os (i32.load offset=292 (global.get $H4T)))
  (local.set $vs (i32.load offset=300 (global.get $H4T)))
  (local.set $oos (i32.mul (local.get $of) (local.get $os)))
  (local.set $ovs (i32.mul (local.get $of) (local.get $vs)))
  (local.set $v3 (i32.mul (i32.load offset=296 (global.get $H4T)) (local.get $v8)))
  ;; 9. W: one pass a pair i >= j, inside it one a pair (k l); p is n2[ij][kl], q n2[ji][lk]
  (call $e_zero (global.get $NB4T) (i32.mul (local.get $of) (local.get $oos)))
  (call $t_prod (global.get $NB4T) (local.get $oos) (global.get $T4T) (local.get $v8) (i32.const 8)
    (global.get $AC4T) (local.get $oos) (local.get $of) (local.get $v) (local.get $oos))
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (i32.add (global.get $W4T) (local.get $c)) (local.get $os)) (i32.const 8))
        (f64.const 0.0))
      (local.set $p
        (i32.add (global.get $NB4T)
          (i32.add (i32.mul (local.get $i) (local.get $oos)) (i32.mul (local.get $j) (local.get $os)))))
      (local.set $w
        (i32.add (global.get $NB4T)
          (i32.add (i32.mul (local.get $j) (local.get $oos)) (i32.mul (local.get $i) (local.get $os)))))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $q (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3))))
        (local.set $l (local.get $of))
        (loop $member
          (f64.store (i32.add (global.get $W4T) (local.get $c))
            (f64.add
              (f64.add (f64.load (i32.add (global.get $O4T) (local.get $c))) (f64.load (local.get $p)))
              (f64.load (local.get $q))))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $o8)))
          (br_if $member (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $of))))
      (local.set $c (i32.and (i32.add (local.get $c) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of))))
  ;; V: one pass a pair (c d), here (i j), inside it one a pair (a b), here (k l); p is n3[a][cdb], q n3[b][dca]
  (call $e_zero (global.get $NC4T) (i32.mul (local.get $v) (local.get $v3)))
  (call $t_prod (global.get $NC4T) (local.get $v3) (global.get $NEG4T) (i32.const 8) (local.get $v8)
    (global.get $BK4T) (local.get $v3) (local.get $v) (local.get $of) (local.get $v3))
  (local.set $c (i32.const 0))
  (local.set $i (i32.const 0))
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (f64.store (i32.sub (i32.add (i32.add (global.get $VL4T) (local.get $c)) (local.get $vs)) (i32.const 8))
        (f64.const 0.0))
      (local.set $w
        (i32.add (global.get $NC4T)
          (i32.mul (i32.add (i32.mul (local.get $j) (local.get $v)) (local.get $i)) (local.get $v8))))
      (local.set $k (i32.const 0))
      (loop $third
        (local.set $p
          (i32.add
            (i32.add (global.get $NC4T) (i32.mul (local.get $k) (local.get $v3)))
            (i32.mul (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $j)) (local.get $v8))))
        (local.set $q (i32.add (local.get $w) (i32.shl (local.get $k) (i32.const 3))))
        (local.set $l (local.get $v))
        (loop $member
          (f64.store (i32.add (global.get $VL4T) (local.get $c))
            (f64.add
              (f64.add (f64.load (i32.add (global.get $VB4T) (local.get $c))) (f64.load (local.get $p)))
              (f64.load (local.get $q))))
          (local.set $c (i32.add (local.get $c) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $v3)))
          (br_if $member (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $v))))
      (local.set $c (i32.and (i32.add (local.get $c) (i32.const 8)) (i32.const -16)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $v))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $v))))
  ;; 10. the ladders: one pass a filled orbital i, with each j no later than it
  (call $e_zero (global.get $LA4T) (i32.mul (i32.load offset=304 (global.get $H4T)) (local.get $vs)))
  (local.set $i (i32.const 0))
  (local.set $k (i32.const 0))
  (loop $first
    (local.set $p (i32.add (global.get $TAU4T) (i32.mul (local.get $i) (local.get $ovs))))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (call $t_prod (i32.add (global.get $W4T) (i32.mul (local.get $k) (local.get $os))) (local.get $os)
      (local.get $p) (local.get $vs) (i32.const 8) (global.get $KK4T) (local.get $os) (local.get $i)
      (i32.load offset=296 (global.get $H4T)) (local.get $os))
    (call $t_prod (i32.add (global.get $LA4T) (i32.mul (local.get $k) (local.get $vs))) (local.get $vs)
      (local.get $p) (local.get $vs) (i32.const 8) (global.get $VL4T) (local.get $vs) (local.get $i)
      (i32.load offset=296 (global.get $H4T)) (local.get $vs))
    (local.set $k (i32.add (local.get $k) (local.get $i)))
    (br_if $first (i32.lt_u (local.get $i) (local.get $of))))
  (call $t_prod (global.get $LA4T) (local.get $vs) (global.get $W4T) (local.get $os) (i32.const 8)
    (global.get $TAU4T) (local.get $vs) (i32.load offset=304 (global.get $H4T))
    (i32.load offset=288 (global.get $H4T)) (local.get $vs)))

;; $t_turn_left(): step 11, the doubles' residual, (j b) up to (i a), and its mirror (referee `lay_turn`).
;; Reads $K4T, $S4T, $LA4T, $DEN4T, $T4T. Writes the rows of $R4T past its first.
;; Must not break: K + (S + S across the diagonal), then the ladders, then less the levels times the amplitude.
(func $t_turn_left
  (local $of i32) (local $v i32) (local $v8 i32) (local $ms i32) (local $i i32) (local $a i32) (local $j i32)
  (local $x i32) (local $y i32) (local $yend i32) (local $r i32) (local $row i32) (local $col i32) (local $la i32)
  (local $end i32) (local $d f64) (local $e f64)
  (local.set $of (i32.load offset=272 (global.get $H4T)))
  (local.set $v (i32.load offset=276 (global.get $H4T)))
  (local.set $v8 (i32.shl (local.get $v) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $r (i32.add (global.get $R4T) (local.get $ms)))
  ;; one pass a pair (i a), x its place in bytes; row is its row in bytes, col the place of its column
  (loop $filled
    (local.set $a (i32.const 0))
    (loop $empty
      (f64.store (i32.sub (i32.add (i32.add (local.get $r) (local.get $row)) (local.get $ms)) (i32.const 8))
        (f64.const 0.0))
      (local.set $d (f64.load (i32.add (global.get $DEN4T) (local.get $x))))
      (local.set $col (local.get $x))
      (local.set $y (i32.const 0))
      (local.set $j (i32.const 0))
      ;; one pass a filled orbital j, inside it one an empty one, y the place of (j b) in bytes, no later than x
      (loop $second
        (local.set $la
          (i32.sub
            (i32.add
              (i32.add (global.get $LA4T)
                (i32.mul (call $t_tri (local.get $i) (local.get $j)) (i32.load offset=300 (global.get $H4T))))
              (i32.mul (local.get $a) (local.get $v8)))
            (local.get $y)))
        (local.set $yend (i32.add (local.get $y) (local.get $v8)))
        (if (i32.gt_u (local.get $yend) (i32.add (local.get $x) (i32.const 8)))
          (then (local.set $yend (i32.add (local.get $x) (i32.const 8)))))
        (loop $member
          (local.set $end (i32.add (local.get $row) (local.get $y)))
          (local.set $e
            (f64.sub
              (f64.add
                (f64.add (f64.load (i32.add (global.get $K4T) (local.get $end)))
                  (f64.add
                    (f64.load (i32.add (global.get $S4T) (local.get $end)))
                    (f64.load (i32.add (global.get $S4T) (local.get $col)))))
                (f64.load (i32.add (local.get $la) (local.get $y))))
              (f64.mul
                (f64.add (local.get $d) (f64.load (i32.add (global.get $DEN4T) (local.get $y))))
                (f64.load (i32.add (i32.add (global.get $T4T) (local.get $ms)) (local.get $end))))))
          (f64.store (i32.add (local.get $r) (local.get $end)) (local.get $e))
          (f64.store (i32.add (local.get $r) (local.get $col)) (local.get $e))
          (local.set $col (i32.add (local.get $col) (local.get $ms)))
          (br_if $member (i32.lt_u (local.tee $y (i32.add (local.get $y) (i32.const 8))) (local.get $yend))))
        (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
      (local.set $x (i32.add (local.get $x) (i32.const 8)))
      (local.set $row (i32.add (local.get $row) (local.get $ms)))
      (br_if $empty (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $of)))))

;; $t_step(): the residuals over the levels' differences go to the amplitudes (referee `Triple4::amplitudes`).
;; Reads $R4T, $DEN4T. Reads and writes $T4T.
;; Must not break: the division, then the addition; a place past a row's last divides 0 by a number under 0.
(func $t_step
  (local $m i32) (local $ms i32) (local $i i32) (local $j i32) (local $o i32) (local $x v128)
  (local.set $m (i32.shl (i32.load offset=280 (global.get $H4T)) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  ;; the singles, one a pass
  (loop $single
    (f64.store (i32.add (global.get $T4T) (local.get $i))
      (f64.add (f64.load (i32.add (global.get $T4T) (local.get $i)))
        (f64.div
          (f64.load (i32.add (global.get $R4T) (local.get $i)))
          (f64.load (i32.add (global.get $DEN4T) (local.get $i))))))
    (br_if $single (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $m))))
  ;; the doubles, a row a pass, inside it two numbers
  (local.set $i (i32.const 0))
  (local.set $o (local.get $ms))
  (loop $row
    (local.set $x (v128.load64_splat (i32.add (global.get $DEN4T) (local.get $i))))
    (local.set $j (i32.const 0))
    (loop $two
      (v128.store (i32.add (global.get $T4T) (local.get $o))
        (f64x2.add (v128.load (i32.add (global.get $T4T) (local.get $o)))
          (f64x2.div (v128.load (i32.add (global.get $R4T) (local.get $o)))
            (f64x2.add (local.get $x) (v128.load (i32.add (global.get $DEN4T) (local.get $j)))))))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (br_if $two (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $ms))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $m)))))

;; $t_added() -> f64: what the amplitudes add to the mean field's energy: tau against 2(ia|jb) - (ib|ja) (referee
;; `Triple4::amplitudes`, its end).
;; Result: hartree. Reads $T4T, $L4T. Writes $ROW4T.
;; Must not break: tau's row t_ij^ab + t_i^a t_j^b, its product with L's row in two lanes, a row at a time from +0.0.
(func $t_added (result f64)
  (local $m i32) (local $ms i32) (local $i i32) (local $j i32) (local $o i32) (local $e f64) (local $x v128)
  (local.set $m (i32.shl (i32.load offset=280 (global.get $H4T)) (i32.const 3)))
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  ;; one pass a row, inside it two numbers
  (loop $row
    (local.set $x (v128.load64_splat (i32.add (global.get $T4T) (local.get $i))))
    (local.set $j (i32.const 0))
    (loop $two
      (v128.store (i32.add (global.get $ROW4T) (local.get $j))
        (f64x2.add
          (v128.load
            (i32.add (i32.add (i32.add (global.get $T4T) (local.get $ms)) (local.get $o)) (local.get $j)))
          (f64x2.mul (local.get $x) (v128.load (i32.add (global.get $T4T) (local.get $j))))))
      (br_if $two (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $ms))))
    (local.set $e
      (f64.add (local.get $e)
        (call $e_dot (global.get $ROW4T) (i32.add (global.get $L4T) (local.get $o)) (local.get $ms))))
    (local.set $o (i32.add (local.get $o) (local.get $ms)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $m))))
  (local.get $e))

;; $t_amplitudes() -> i32: stages 4 to 12, the amplitudes, from 0 until the squares of the residuals sum to 2^-60 or
;; less (THIRD.md B3; referee `Triple4::amplitudes`).
;; Result: 0, or 8 where 100 turns do not settle.
;; Writes the bytes of stages 4 to 12 @208 to @240, turns @312, resid @320, and the energy @336, the mean field's
;; @328 and what the amplitudes add.
;; Must not break: a turn first, then the test, then the step; the singles' squares and the doubles', each in two
;; lanes, then added.
(func $t_amplitudes (result i32)
  (local $ms i32) (local $all i32) (local $turn i32) (local $k i32) (local $left f64)
  (local.set $ms (i32.load offset=284 (global.get $H4T)))
  (local.set $all (i32.mul (i32.load offset=280 (global.get $H4T)) (local.get $ms)))
  (i32.store offset=208 (global.get $H4T) (local.get $ms))  ;; the bytes of stage 4
  (i32.store offset=212 (global.get $H4T) (local.get $all))  ;; of stage 5
  (i32.store offset=216 (global.get $H4T) (i32.add (local.get $ms) (local.get $all)))  ;; of stage 6
  ;; of stages 7 to 10, one a pass
  (loop $stage
    (i32.store offset=220 (i32.add (global.get $H4T) (local.get $k)) (local.get $all))
    (br_if $stage (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (i32.const 16))))
  (i32.store offset=236 (global.get $H4T)
    (i32.mul (i32.load offset=304 (global.get $H4T)) (i32.load offset=292 (global.get $H4T))))  ;; of stage 11
  (i32.store offset=240 (global.get $H4T)
    (i32.mul (i32.load offset=304 (global.get $H4T)) (i32.load offset=300 (global.get $H4T))))  ;; of stage 12
  (call $e_zero (global.get $T4T) (i32.add (local.get $ms) (local.get $all)))
  ;; one pass a turn
  (loop $again
    (local.set $turn (i32.add (local.get $turn) (i32.const 1)))
    (call $t_turn_orders)
    (call $t_turn_field)
    (call $t_turn_dress)
    (call $t_turn_rings)
    (call $t_turn_ladders)
    (call $t_turn_left)
    (local.set $left
      (f64.add
        (call $e_dot (global.get $R4T) (global.get $R4T) (local.get $ms))
        (call $e_dot (i32.add (global.get $R4T) (local.get $ms)) (i32.add (global.get $R4T) (local.get $ms))
          (local.get $all))))
    (if (f64.le (local.get $left) (global.get $t_M60))
      (then
        (i32.store offset=312 (global.get $H4T) (local.get $turn))  ;; turns
        (f64.store offset=320 (global.get $H4T) (f64.sqrt (local.get $left)))  ;; resid
        (f64.store offset=336 (global.get $H4T)
          (f64.add (f64.load offset=328 (global.get $H4T)) (call $t_added)))  ;; the energy
        (return (i32.const 0))))
    (call $t_step)
    (br_if $again (i32.lt_u (local.get $turn) (i32.const 100))))
  (i32.const 8))

;; ---------------------------------------------------------------------------------------------
;; THIRD.md B2: the calls

;; $t_part(mask, axis, f) -> i32: the energies of one part, a molecule, two or three, in a field (THIRD.md B3; referee
;; `Triple4::part`).
;;   mask: its sides, a bit each, each with a nucleus. axis: 0 to 2. f: the field's strength, atomic units: an
;;   electron at x has the energy f x there, a nucleus of charge Z the energy -Z f x.
;; Result: 0, or the code that refuses it, 7 or 8.
;; Reads what $t_lay_functions lays. Writes the part's regions, the bytes of stages 2 to 12, sweeps @308, turns @312,
;; resid @320, the mean field's energy @328 and the energy @336, and adds the counts to @344 and @348 and the larger
;; residual to @352.
;; Must not break: with no empty orbital the mean field's energy is all, and no stage past 2 is laid.
(func $t_part (param $mask i32) (param $axis i32) (param $f f64) (result i32)
  (local $k i32) (local $why i32) (local $rep f64)
  ;; the bytes of stages 2 to 12, one a pass
  (loop $stage
    (i32.store offset=200 (i32.add (global.get $H4T) (local.get $k)) (i32.const 0))
    (br_if $stage (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (i32.const 44))))
  (i32.store offset=312 (global.get $H4T) (i32.const 0))  ;; turns
  (f64.store offset=320 (global.get $H4T) (f64.const 0.0))  ;; resid
  (call $t_gather (local.get $mask) (local.get $axis) (local.get $f))
  (local.set $rep (call $t_nuclei (local.get $mask) (local.get $axis) (local.get $f)))
  (local.set $why (call $t_lay_orbitals))
  (if (local.get $why) (then (return (local.get $why))))
  (local.set $rep (f64.add (f64.load offset=328 (global.get $H4T)) (local.get $rep)))
  (f64.store offset=328 (global.get $H4T) (local.get $rep))  ;; the mean field's energy
  (f64.store offset=336 (global.get $H4T) (local.get $rep))  ;; the energy
  (if (i32.load offset=276 (global.get $H4T))
    (then
      (call $t_lay_over)
      (call $t_lay_pairs)
      (call $t_lay_singles)
      (call $t_lay_twos)
      (local.set $why (call $t_amplitudes))
      (if (local.get $why) (then (return (local.get $why))))))
  (i32.store offset=344 (global.get $H4T)
    (i32.add (i32.load offset=344 (global.get $H4T)) (i32.load offset=308 (global.get $H4T))))  ;; all sweeps
  (i32.store offset=348 (global.get $H4T)
    (i32.add (i32.load offset=348 (global.get $H4T)) (i32.load offset=312 (global.get $H4T))))  ;; all turns
  (if (f64.gt (f64.load offset=320 (global.get $H4T)) (f64.load offset=352 (global.get $H4T)))
    (then (f64.store offset=352 (global.get $H4T) (f64.load offset=320 (global.get $H4T)))))  ;; the largest residual
  (i32.const 0))

;; $t_counts(): the sweeps, the turns and the residual of a call that stood, to the readings (referee
;; `Triple4::solve` and `Triple4::bend`, their ends).
(func $t_counts
  (i32.store offset=12 (global.get $H4T) (i32.load offset=344 (global.get $H4T)))  ;; sweeps
  (i32.store offset=16 (global.get $H4T) (i32.load offset=348 (global.get $H4T)))  ;; turns
  (f64.store offset=32 (global.get $H4T) (f64.load offset=352 (global.get $H4T))))  ;; resid

;; $t_solve() -> i32 (export "t_solve"): the energies of each molecule, of each two and of the three, and what the
;; third adds: ABC - AB - AC - BC + A + B + C (THIRD.md B2; referee `Triple4::solve`).
;; Result: 1; or 0 and a refusal of code 5, 6, 7, 8 or 10. A refused solve moves no other reading.
;; Reads $SIDE4T. Writes every region of this tier, and the readings orbitals @8, sweeps @12, turns @16, resid @32,
;; the third @40, the mean field's energies @72 and the energies @128.
;; Must not break: the parts A, B, C, AB, AC, BC, ABC in that order, one with a side that has no nucleus being the
;; part without that side, and nothing at all being 0; the third left to right.
(func $t_solve (export "t_solve") (result i32)
  (local $why i32) (local $full i32) (local $s i32) (local $k i32) (local $part i32) (local $have i32)
  (local $at i32)
  (local.set $why (call $t_check (i32.const 7)))
  (if (local.get $why) (then (return (call $t_refuse (local.get $why) (i32.const 0)))))
  (call $t_lay_functions (i32.const 7))
  ;; the sides that have a nucleus
  (loop $side
    (if (i32.load (i32.add (global.get $SIDE4T) (i32.mul (local.get $s) (i32.const 320))))
      (then (local.set $full (i32.or (local.get $full) (i32.shl (i32.const 1) (local.get $s))))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (call $e_zero (global.get $ENS4T) (i32.const 128))
  ;; one pass a part: $ENS4T holds the mean field's energy by the part's bits, and the energy 64 bytes on
  (loop $parts
    (local.set $part
      (i32.and (i32.shr_u (i32.const 0x7653421) (i32.shl (local.get $k) (i32.const 2))) (i32.const 7)))
    (local.set $have (i32.and (local.get $part) (local.get $full)))
    (local.set $at (i32.add (global.get $ENS4T) (i32.shl (local.get $part) (i32.const 3))))
    (if (i32.eq (local.get $have) (local.get $part))
      (then
        (local.set $why (call $t_part (local.get $part) (i32.const 0) (f64.const 0.0)))
        (if (local.get $why) (then (return (call $t_refuse (local.get $why) (i32.const 0)))))
        (f64.store offset=0 (local.get $at) (f64.load offset=328 (global.get $H4T)))
        (f64.store offset=64 (local.get $at) (f64.load offset=336 (global.get $H4T))))
      (else
        (local.set $have (i32.add (global.get $ENS4T) (i32.shl (local.get $have) (i32.const 3))))
        (f64.store offset=0 (local.get $at) (f64.load offset=0 (local.get $have)))
        (f64.store offset=64 (local.get $at) (f64.load offset=64 (local.get $have)))))
    (br_if $parts (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 7))))
  ;; the readings, in the order of the parts
  (local.set $k (i32.const 0))
  (loop $parts
    (local.set $at
      (i32.add (global.get $ENS4T)
        (i32.shl
          (i32.and (i32.shr_u (i32.const 0x7653421) (i32.shl (local.get $k) (i32.const 2))) (i32.const 7))
          (i32.const 3))))
    (local.set $have (i32.add (global.get $H4T) (i32.shl (local.get $k) (i32.const 3))))
    (f64.store offset=72 (local.get $have) (f64.load offset=0 (local.get $at)))  ;; the mean field's
    (f64.store offset=128 (local.get $have) (f64.load offset=64 (local.get $at)))  ;; the energy
    (br_if $parts (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 7))))
  (f64.store offset=40 (global.get $H4T)
    (f64.add
      (f64.add
        (f64.add
          (f64.sub
            (f64.sub
              (f64.sub (f64.load offset=176 (global.get $H4T)) (f64.load offset=152 (global.get $H4T)))
              (f64.load offset=160 (global.get $H4T)))
            (f64.load offset=168 (global.get $H4T)))
          (f64.load offset=128 (global.get $H4T)))
        (f64.load offset=136 (global.get $H4T)))
      (f64.load offset=144 (global.get $H4T))))  ;; the third
  (i32.store offset=8 (global.get $H4T) (i32.load offset=360 (global.get $H4T)))  ;; orbitals
  (call $t_counts)
  (i32.const 1))

;; $t_bend() -> i32 (export "t_bend"): how far side 0 bends in a field along each axis: its energy at rest, then in a
;; field of 2^-7 and of -2^-7 along x, y and z (THIRD.md B2; referee `Triple4::bend`).
;; Result: 1; or 0 and a refusal of code 5, 6, 7, 8 or 10. A refused call moves no other reading.
;; Reads $SIDE4T. Writes every region of this tier, and the readings sweeps @12, turns @16, resid @32 and the bending
;; @48.
;; Must not break: -(((E+ + E-) - 2 E0) x 2^14).
(func $t_bend (export "t_bend") (result i32)
  (local $why i32) (local $k i32) (local $at i32)
  (local.set $why (call $t_check (i32.const 1)))
  (if (local.get $why) (then (return (call $t_refuse (local.get $why) (i32.const 0)))))
  (call $t_lay_functions (i32.const 1))
  ;; one pass a field: none, then + and - along x, y and z
  (loop $fields
    (local.set $why
      (call $t_part (i32.const 1)
        (select
          (i32.shr_u (i32.sub (local.get $k) (i32.const 1)) (i32.const 1))
          (i32.const 0)
          (local.get $k))
        (select
          (select
            (global.get $t_FIELD)
            (f64.neg (global.get $t_FIELD))
            (i32.and (local.get $k) (i32.const 1)))
          (f64.const 0.0)
          (local.get $k))))
    (if (local.get $why) (then (return (call $t_refuse (local.get $why) (i32.const 0)))))
    (f64.store (i32.add (global.get $ENS4T) (i32.shl (local.get $k) (i32.const 3)))
      (f64.load offset=336 (global.get $H4T)))
    (br_if $fields (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 7))))
  ;; one pass an axis; k counts eight bytes
  (local.set $k (i32.const 0))
  (loop $axis
    (local.set $at (i32.add (global.get $ENS4T) (i32.shl (local.get $k) (i32.const 1))))
    (f64.store offset=48 (i32.add (global.get $H4T) (local.get $k))
      (f64.neg
        (f64.mul
          (f64.sub
            (f64.add (f64.load offset=8 (local.get $at)) (f64.load offset=16 (local.get $at)))
            (f64.mul (f64.const 2.0) (f64.load offset=0 (global.get $ENS4T))))
          (f64.const 16384.0))))  ;; the bending
    (br_if $axis (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 24))))
  (call $t_counts)
  (i32.const 1))

;; t_atoms() -> i32 (export): the nuclei that stand, the three molecules' together.
(func $t_atoms (export "t_atoms") (result i32) (i32.load offset=0 (global.get $H4T)))
;; t_electrons() -> i32 (export): the electrons of their words.
(func $t_electrons (export "t_electrons") (result i32) (i32.load offset=4 (global.get $H4T)))
;; t_orbitals() -> i32 (export): the functions of the last t_solve that stood, all sides'.
(func $t_orbitals (export "t_orbitals") (result i32) (i32.load offset=8 (global.get $H4T)))
;; t_sweeps() -> i32 (export): the mean field's sweeps, every part's together.
(func $t_sweeps (export "t_sweeps") (result i32) (i32.load offset=12 (global.get $H4T)))
;; t_turns() -> i32 (export): the turns of the amplitudes, every part's together.
(func $t_turns (export "t_turns") (result i32) (i32.load offset=16 (global.get $H4T)))
;; t_refusals() -> i32 (export): the refused calls since t_init.
(func $t_refusals (export "t_refusals") (result i32) (i32.load offset=20 (global.get $H4T)))
;; t_why() -> i32 (export): the code of the last refusal, 0 for none.
(func $t_why (export "t_why") (result i32) (i32.load offset=24 (global.get $H4T)))
;; t_resid() -> f64 (export): the largest residual a part of the last call ended with, hartree.
(func $t_resid (export "t_resid") (result f64) (f64.load offset=32 (global.get $H4T)))
;; t_third() -> f64 (export): what three molecules have that no sum of pairs holds, hartree.
(func $t_third (export "t_third") (result f64) (f64.load offset=40 (global.get $H4T)))
;; t_energy(k) -> f64 (export): the energies of A, B, C, AB, AC, BC, ABC for k = 0 to 6, hartree; any other k is 0.
(func $t_energy (export "t_energy") (param $k i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $k) (i32.const 7))
    (then (f64.load offset=128 (i32.add (global.get $H4T) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))
;; t_mean(k) -> f64 (export): the mean field's energies of the same seven, hartree; any other k is 0.
(func $t_mean (export "t_mean") (param $k i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $k) (i32.const 7))
    (then (f64.load offset=72 (i32.add (global.get $H4T) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))
;; t_alpha(k) -> f64 (export): how far side 0 bends along x, y and z for k = 0 to 2, bohr^3; any other k is 0.
(func $t_alpha (export "t_alpha") (param $k i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $k) (i32.const 3))
    (then (f64.load offset=48 (i32.add (global.get $H4T) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))

;; $t_stage(k) -> i64 (export "t_stage"): FNV-1a 64 over the bytes of stage k as the last solve left them (THIRD.md
;; B2; referee `Triple4::stage`).
;;   k: 0 to 12. Any other k, and a stage the last solve did not reach, gives the offset basis.
;; Reads the bytes @192 to @240 of $H4T and the stage. Writes nothing.
(func $t_stage (export "t_stage") (param $k i32) (result i64)
  (local $p i32) (local $end i32) (local $h i64)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (if (i32.gt_u (local.get $k) (i32.const 12)) (then (return (local.get $h))))
  ;; where the stage starts
  (local.set $p (global.get $ONE4T))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $p (global.get $TWO4E))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (local.set $p (global.get $ORB4T))))
  (if (i32.eq (local.get $k) (i32.const 3)) (then (local.set $p (global.get $OVER4T))))
  (if (i32.eq (local.get $k) (i32.const 4)) (then (local.set $p (global.get $T4T))))
  (if (i32.eq (local.get $k) (i32.const 5))
    (then (local.set $p (i32.add (global.get $T4T) (i32.load offset=284 (global.get $H4T))))))
  (if (i32.eq (local.get $k) (i32.const 6)) (then (local.set $p (global.get $R4T))))
  (if (i32.eq (local.get $k) (i32.const 7)) (then (local.set $p (global.get $Y4T))))
  (if (i32.eq (local.get $k) (i32.const 8)) (then (local.set $p (global.get $X4T))))
  (if (i32.eq (local.get $k) (i32.const 9)) (then (local.set $p (global.get $Z4T))))
  (if (i32.eq (local.get $k) (i32.const 10)) (then (local.set $p (global.get $S4T))))
  (if (i32.eq (local.get $k) (i32.const 11)) (then (local.set $p (global.get $W4T))))
  (if (i32.eq (local.get $k) (i32.const 12)) (then (local.set $p (global.get $LA4T))))
  (local.set $end
    (i32.add (local.get $p)
      (i32.load offset=192 (i32.add (global.get $H4T) (i32.shl (local.get $k) (i32.const 2))))))
  (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $h))))
  ;; one pass a byte
  (loop $byte
    (local.set $h
      (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (br_if $byte (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $end))))
  (local.get $h))
