;; =====================================================================================================
;; 97b_wide4.wat -- tier S4a's second module, S4k, waters and nitrogen solved in a wider space.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Nuclei stand at points, and their electrons spread around them as waves. More shapes are laid on each nucleus
;;   than S4e lays, some of them wide, so that the electrons can lean toward a neighbour. The kernel weighs every
;;   shape against every other, finds the shapes in which each electron feels the rest as one cloud, and hands them to
;;   the amplitudes, which let the electrons step aside for each other two by two. One molecule, two or three stand at
;;   a time, and what a molecule gains by its neighbours is one whole energy less the others.
;;
;; WHAT DIFFERS FROM S4B'S TEXT (src_s4b/97b_wide4.wat).
;;   $b_words lets the charge 7 through. The element of a nucleus is 0, 1 or 2 for the charges 1, 8 and 7, and a space
;;   has three. The declared numbers, the start's electrons, the shells and the elements stand behind the index parts of
;;   the table, and stage 0 is longer by nitrogen's numbers. Every operation on a number is S4b's.
;;
;; WHY IT EXISTS.
;;   What CCSD(T) adds to second order for two N2 is read here (briefs/NITROGEN.md). The tests are A0 to A6. Declared:
;;   the two spaces, 98b_table4k.wat. Computed: every number that follows from them.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms stick together and make
;;   molecules. From far away, you only need a few facts about each one. Those few facts are what a read keeps."
;;   Straight line steps 3 (charge comes in thirds, and thirds are never seen alone) and 7 (a thing is a pattern that
;;   closes). Nothing here is drawn.
;;
;; LEAN. none for the solve. The charges come from $c_sum, whose theorems 95c_closed3.wat names.
;;
;; SPEC.    engine/kernel/briefs/NITROGEN.md, B1 to B4; engine/kernel/briefs/WIDE.md, B1 to B5.
;; REFEREE. engine/crates/holon-kernel-ref/src/wide4.rs, `Wide4` within `S4K` and the functions beside it; each
;;   function below
;;          names its own. Bit for bit.
;;
;; MEMORY IT OWNS. 0x7000000 to 0x3CAAE080, a global of 00_memory.wat a region, where every layout stands.
;;   Read but owned by others: $TAB4B (98b_table4k.wat), S4's $EXP4 (98_table4.wat), and of $HA4 (01_amps.wat) the
;;   three energies @0 @8 @16 and the cycles @24.
;;
;; CALLS.     $c_sum of 95c_closed3.wat; $amps4b and $amps4b_stage of 97c_amps4.wat.
;; CALLED BY. no other fragment.
;; EXPORTS.   b_basis, b_reach, b_field, b_level, b_response, b_steps, b_stage; e_init, e_atom, e_solve, e_bent,
;;            e_atoms, e_electrons, e_orbitals, e_steps, e_solves, e_refusals, e_why, e_energy, e_repulsion, e_resid,
;;            e_dipole, e_trace, e_arm_x, e_arm_z, e_slope, e_charge; p_init, p_atom, p_solve, p_atoms, p_electrons,
;;            p_passes, p_refusals, p_why, p_energy, p_resid; t_init, t_atom, t_solve, t_bend, t_energy, t_third,
;;            t_alpha, t_passes, t_refusals, t_why.
;; CERTIFIED. engine/kernel/S4A_RESULTS.md; pins4a.json; gate4a.mjs, plants4a.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. A sum in two lanes adds the even places in one and
;;   the odd places in the other, from +0.0, and the two at the end; every other sum runs term by term from +0.0. The
;;   rows of $b_meet, their coefficients and the places they are written to run in the referee's order, for the last
;;   one written stands. A refused call writes no reading but the refusal.
;;   An init comes before the first solve: it lays the Boys table and the lists that a solve reads.
;;   A loop tested at its bottom has a count of 1 or more by the sizes, or a test of the count stands in front.
;;
;; CONSTANTS.
;;   The named ones, below: $b_PI_4 = 0.7853981633974483, pi / 4. $b_END = 48.0, the last knot of the Boys table and
;;   the largest exponent of a pair of Gaussians that is kept. $b_KNOTS = 16.0 knots a unit of T, $b_KNOT = 0.0625
;;   units a knot. $b_NEAR = 6755399441055744.0 = 2^52 + 2^51: added, it rounds to the nearest whole number, ties to
;;   even, and leaves that number in the low bits. $b_I3 = 0.3333333333333333, $b_I5 = 0.2, $b_I6 =
;;   0.16666666666666666: 1/3, 1/5 and 1/6 of Taylor's series. $b_CLOSE = 0.0001 bohr^2, the square of the 0.01 bohr
;;   under which two nuclei are too close. $b_FNV = 0xcbf29ce484222325, the FNV-1a 64 offset basis; its prime is
;;   0x100000001b3.
;;   The Gaussians. 0x1.45f306dc9c883p-1 = 0.6366197723675814 = 2 / pi, a Gaussian's norm.
;;   0x1.921fb54442d18p+1 = 3.141592653589793 = pi, a pair's overlap. 0x1.7a8ed2790487p+2 = 5.914967172795613 = sqrt(2
;;   pi^(5/2)), which a pair of Gaussians carries over p. 0x1.e1feb0eafec2cp-1 = 0.9413962637767148 = pi^(3/2) over it
;;   and 0x1.0fefbe1c2b6c9p+0 = 1.0622519320271968 = 2 pi over it: what the overlap and the attraction still owe.
;;   The stops. 0x1p-60 = 8.7e-19: the last term of the Boys series over its sum, and in hartree^2 the square of the
;;   mean field's residual. 0x1p-80 = 8.3e-25 hartree^2, what the squares off the diagonal sum to where the rotations
;;   end. 0x1p-44 = 5.7e-14, the least pivot of the steps' weights. 0x1.5798ee2308c3ap-27 = 1e-8, the least pivot of
;;   the overlap. 0x1p-20 = 9.5e-7 bohr, Newton's last step. 100 steps of the mean field, eight of them combined; 30
;;   rounds of rotations; 12 steps of Newton.
;;   The shape. 0.00390625 = 2^-8 = h, bohr for the points and atomic units for the fields; 0.046875 = 12 h; 0x1.8p-13
;;   = 12 h^2; 0x1p-15 = 2 h^2; 0x1p-16 = h^2; 0x1p-7 = 2 h; 8, 16 and 30 the five-point weights. 0x13222220413 and
;;   0x13204132222: the eleven points, a hex digit each from the lowest up, 2 more than the steps of h. 0.0078125 =
;;   2^-7 atomic units, t_bend's field, and 16384.0 one over its square.
;;   S4's exponential: -708 and 709 the exponents it takes, 64 the table's first row, 127 and 7 its 2^7 rows, 1023 and
;;   52 a double's bias and its fraction's bits.
;;   The solves of a call, a byte each from the lowest up: the sides that give functions in the low half, those that
;;   give electrons in the high. 0x11 one molecule; 0x2313332211 the two alone, the pair, and each one's electrons in
;;   the functions of both; 0x77665533442211 the three alone, two by two and all.
;;   Bytes. 120 = fifteen f64, a knot. 92,280 = 769 x 120. 93,400 = that and 140 x 8, stage 0. 200 = 50 i32, a block's
;;   places. 960 = 120 f64, an axis of $E4B. 2,640 = 165 x 16, one set of $R4B. 35, the Hermite places to order 4.
;; =====================================================================================================


;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal and its source.
(global $b_PI_4  f64 (f64.const 0x1.921fb54442d18p-1))
(global $b_END   f64 (f64.const 48.0))
(global $b_KNOTS f64 (f64.const 16.0))
(global $b_KNOT  f64 (f64.const 0.0625))
(global $b_NEAR  f64 (f64.const 0x1.8p+52))
(global $b_I3    f64 (f64.const 0x1.5555555555555p-2))
(global $b_I5    f64 (f64.const 0x1.999999999999ap-3))
(global $b_I6    f64 (f64.const 0x1.5555555555555p-3))
(global $b_CLOSE f64 (f64.const 0x1.a36e2eb1c432dp-14))
(global $b_FNV   i64 (i64.const 0xcbf29ce484222325))

;; A module starts in the space 1, aug-cc-pVDZ, at the reach 3, CCSD(T): $H4B @512 and @516 (referee `Wide4::new`).
(data (i32.const 0x7000200) "\01\00\00\00\03\00\00\00")

;; $b_refuse(code, ret) -> i32: count a refusal and keep its code (WIDE.md B2; referee `Wide4::refuse`).
;;   code: 1 to 13, as the head of wide4.rs lists them. ret: what the call returns.
;; Result: ret. Reads and writes refusals @16; writes why @20.
(func $b_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=16 (global.get $H4B) (i32.add (i32.load offset=16 (global.get $H4B)) (i32.const 1)))  ;; refusals
  (i32.store offset=20 (global.get $H4B) (local.get $code))  ;; why
  (local.get $ret))

;; $b_zero(p, n): n bytes from p on to 0.
;;   p: an address. n: a multiple of 16, 16 at the least.
(func $b_zero (param $p i32) (param $n i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $n)))
  ;; one pass lays sixteen bytes
  (loop $next
    (v128.store (local.get $p) (v128.const i64x2 0 0))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $next (i32.lt_u (local.get $p) (local.get $end)))))

;; $b_copy(to, from, n): n bytes from one place to another, sixteen a pass from the first on.
;;   to, from: addresses; where the two regions meet, to is the lower. n: a multiple of 16, 16 at the least.
(func $b_copy (param $to i32) (param $from i32) (param $n i32)
  (local $o i32)
  ;; one pass takes sixteen bytes
  (loop $next
    (v128.store (i32.add (local.get $to) (local.get $o)) (v128.load (i32.add (local.get $from) (local.get $o))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n)))))

;; $b_exp(x) -> f64: e^x, S4's own exponential line for line on S4's table (SPEC_S4 section 3, $a_exp of 97_atom4.wat;
;; referee `atom4::exp_k`). x = (k ln 2) / 128 + r, so e^x = 2^(k >> 7) x 2^((k & 127) / 128) x e^r.
;;   x: the exponent. x <= -708.0 gives 0.0; x > 709.0 executes unreachable. This tier hands it none over 0.
;; Result: e^x. Reads $EXP4. Writes nothing.
;; Must not break: the count of steps by nearest, ties to even; r in two parts; the polynomial nested as written; the
;; table's row, its product and its low part added in that order; one multiply by the power of two last.
(func $b_exp (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $p f64) (local $row i32) (local $t f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  ;; the count of steps of ln 2 / 128
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  ;; what the steps leave
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  ;; e^r less 1, to the fifth power
  (local.set $p
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  ;; the row of 2^(j / 128), 16 bytes from the table's byte 64 on: the number, then its low part
  (local.set $row
    (i32.add (global.get $EXP4)
      (i32.add (i32.const 64) (i32.shl (i32.and (i32.wrap_i64 (local.get $ki)) (i32.const 127)) (i32.const 4)))))
  (local.set $t (f64.load (local.get $row)))
  ;; times the power of two, built as its bits
  (f64.mul
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $p)) (f64.load offset=8 (local.get $row))))
    (f64.reinterpret_i64
      (i64.shl (i64.add (i64.shr_s (local.get $ki) (i64.const 7)) (i64.const 1023)) (i64.const 52)))))

;; ---------------------------------------------------------------------------------------------
;; Places, and the long sums

;; $b_row(i) -> i32: where row i of a padded triangle starts, in numbers: the rows before it, each rounded up to even
;; (referee `row`).
;;   i: 0 to 123.
(func $b_row (param $i i32) (result i32)
  (i32.shl
    (i32.mul
      (i32.shr_u (i32.add (local.get $i) (i32.const 1)) (i32.const 1))
      (i32.add (i32.shr_u (local.get $i) (i32.const 1)) (i32.const 1)))
    (i32.const 1)))

;; $b_place(i, j) -> i32: the place of a pair in a padded triangle (referee `place`).
;;   i, j: functions, in either order.
(func $b_place (param $i i32) (param $j i32) (result i32)
  (if (result i32) (i32.ge_u (local.get $i) (local.get $j))
    (then (i32.add (call $b_row (local.get $i)) (local.get $j)))
    (else (i32.add (call $b_row (local.get $j)) (local.get $i)))))

;; $b_panel(r, c, n4) -> i32: the bytes to number (r, c) of a matrix by panels: four columns side by side, a row after
;; a row, n4 rows a panel (referee `panel`).
(func $b_panel (param $r i32) (param $c i32) (param $n4 i32) (result i32)
  (i32.shl
    (i32.add
      (i32.add
        (i32.mul (i32.and (local.get $c) (i32.const -4)) (local.get $n4))
        (i32.shl (local.get $r) (i32.const 2)))
      (i32.and (local.get $c) (i32.const 3)))
    (i32.const 3)))

;; $b_dot(a, b, n) -> f64: the sum of the products of two vectors (referee `dot`).
;;   a, b: addresses. n: their bytes, a multiple of 16, 16 at the least.
;; Must not break: the even places in one lane, the odd in the other, each from +0.0, then the two added.
(func $b_dot (param $a i32) (param $b i32) (param $n i32) (result f64)
  (local $o i32) (local $s v128)
  ;; one pass takes two numbers of each
  (loop $next
    (local.set $s
      (f64x2.add (local.get $s)
        (f64x2.mul
          (v128.load (i32.add (local.get $a) (local.get $o)))
          (v128.load (i32.add (local.get $b) (local.get $o))))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (f64.add (f64x2.extract_lane 0 (local.get $s)) (f64x2.extract_lane 1 (local.get $s))))

;; $b_product(a, na, b, nb, inner, rows, cols, lower, out): out = a^T b, all three by panels (WIDE.md B4; referee
;; `product` and `tile`). Every long product of this fragment is one of these.
;;   a, b, out: addresses that do not meet. na, nb: the rows of a panel of a and of b. inner: the terms of a sum, 1 at
;;   the least. rows, cols: the size of out, whose panels have rows rounded up to a multiple of four. lower: 1 where
;;   only the tiles on and under the diagonal are formed, else 0; then rows is cols.
;; Must not break: each number is one sum from +0.0 over the summed letter in rising order.
(func $b_product (param $a i32) (param $na i32) (param $b i32) (param $nb i32) (param $inner i32) (param $rows i32)
  (param $cols i32) (param $lower i32) (param $out i32)
  (local $no i32) (local $c i32) (local $r i32) (local $o i32) (local $p i32) (local $q i32) (local $end i32)
  (local $b0 v128) (local $b1 v128) (local $x v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128)
  (local $s4 v128) (local $s5 v128) (local $s6 v128) (local $s7 v128)
  (local.set $no (i32.and (i32.add (local.get $rows) (i32.const 3)) (i32.const -4)))
  ;; from here on inner counts 32 bytes, and na and nb eight
  (local.set $inner (i32.shl (local.get $inner) (i32.const 5)))
  (local.set $na (i32.shl (local.get $na) (i32.const 3)))
  (local.set $nb (i32.shl (local.get $nb) (i32.const 3)))
  ;; one pass takes four columns, inside it one four rows
  (loop $column
    (local.set $r (select (local.get $c) (i32.const 0) (local.get $lower)))
    (local.set $o
      (i32.add (local.get $out)
        (i32.shl
          (i32.add (i32.mul (local.get $c) (local.get $no)) (i32.shl (local.get $r) (i32.const 2)))
          (i32.const 3))))
    (loop $row
      (local.set $p (i32.add (local.get $a) (i32.mul (local.get $r) (local.get $na))))
      (local.set $q (i32.add (local.get $b) (i32.mul (local.get $c) (local.get $nb))))
      (local.set $end (i32.add (local.get $q) (local.get $inner)))
      (local.set $s0 (v128.const i64x2 0 0))
      (local.set $s1 (v128.const i64x2 0 0))
      (local.set $s2 (v128.const i64x2 0 0))
      (local.set $s3 (v128.const i64x2 0 0))
      (local.set $s4 (v128.const i64x2 0 0))
      (local.set $s5 (v128.const i64x2 0 0))
      (local.set $s6 (v128.const i64x2 0 0))
      (local.set $s7 (v128.const i64x2 0 0))
      ;; one pass a term: four numbers of a by four of b, sixteen sums
      (loop $term
        (local.set $b0 (v128.load offset=0 (local.get $q)))
        (local.set $b1 (v128.load offset=16 (local.get $q)))
        (local.set $x (v128.load64_splat offset=0 (local.get $p)))
        (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (local.get $b0))))
        (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (local.get $b1))))
        (local.set $x (v128.load64_splat offset=8 (local.get $p)))
        (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (local.get $b0))))
        (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $x) (local.get $b1))))
        (local.set $x (v128.load64_splat offset=16 (local.get $p)))
        (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $x) (local.get $b0))))
        (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $x) (local.get $b1))))
        (local.set $x (v128.load64_splat offset=24 (local.get $p)))
        (local.set $s6 (f64x2.add (local.get $s6) (f64x2.mul (local.get $x) (local.get $b0))))
        (local.set $s7 (f64x2.add (local.get $s7) (f64x2.mul (local.get $x) (local.get $b1))))
        (local.set $p (i32.add (local.get $p) (i32.const 32)))
        (br_if $term (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 32))) (local.get $end))))
      (v128.store offset=0 (local.get $o) (local.get $s0))
      (v128.store offset=16 (local.get $o) (local.get $s1))
      (v128.store offset=32 (local.get $o) (local.get $s2))
      (v128.store offset=48 (local.get $o) (local.get $s3))
      (v128.store offset=64 (local.get $o) (local.get $s4))
      (v128.store offset=80 (local.get $o) (local.get $s5))
      (v128.store offset=96 (local.get $o) (local.get $s6))
      (v128.store offset=112 (local.get $o) (local.get $s7))
      (local.set $o (i32.add (local.get $o) (i32.const 128)))
      (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 4))) (local.get $rows))))
    (br_if $column (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 4))) (local.get $cols)))))

;; $b_mirror(t, n, st): the half over the diagonal of a square takes the half under it, in blocks of 32 by 32 (referee
;; `mirror`).
;;   t: the address. n: its rows, 1 at the least. st: the bytes of a row.
(func $b_mirror (param $t i32) (param $n i32) (param $st i32)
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

;; $b_jacobi(a, c, n, st, least): Jacobi's rotations of a symmetric matrix, the rows of c turned with it (WIDE.md B4;
;; referee `jacobi`).
;;   a, c: n rows of st bytes each, st a multiple of 16. n: 1 to 123. least: the turns end when the squares off the
;;   diagonal sum to this or less; they end after 30 in any case.
;; Reads and writes a and c.
;; Must not break: the pairs (p, q) row by row; a pair whose member is 0 is passed over; t = 2 b over d plus or minus
;; the root; the diagonal by t b, the pair's own member 0; the two columns copied from the two rows.
(func $b_jacobi (param $a i32) (param $c i32) (param $n i32) (param $st i32) (param $least f64)
  (local $turns i32) (local $p i32) (local $q i32) (local $ap i32) (local $aq i32) (local $cp i32) (local $cq i32)
  (local $k i32) (local $o i32) (local $off f64) (local $b f64) (local $app f64) (local $aqq f64) (local $d f64)
  (local $g f64) (local $r f64) (local $t f64) (local $co f64)
  (local $vc v128) (local $vs v128) (local $u v128) (local $v v128) (local $x v128) (local $y v128)
  ;; one row has nothing off its diagonal
  (if (i32.lt_u (local.get $n) (i32.const 2)) (then (return)))
  ;; from here on n, p and q count eight bytes
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  ;; one pass is a turn over every pair of rows
  (loop $turn
    ;; the squares over the diagonal
    (local.set $off (f64.const 0.0))
    (local.set $ap (local.get $a))
    (local.set $p (i32.const 0))
    (loop $row
      (local.set $q (i32.add (local.get $p) (i32.const 8)))
      (loop $member
        (local.set $b (f64.load (i32.add (local.get $ap) (local.get $q))))
        (local.set $off (f64.add (local.get $off) (f64.mul (local.get $b) (local.get $b))))
        (br_if $member (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $n))))
      (local.set $ap (i32.add (local.get $ap) (local.get $st)))
      (br_if $row
        (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (i32.sub (local.get $n) (i32.const 8)))))
    (if (f64.le (local.get $off) (local.get $least)) (then (return)))
    (local.set $ap (local.get $a))
    (local.set $cp (local.get $c))
    (local.set $p (i32.const 0))
    ;; one pass a first row p, inside it one a second row q
    (loop $first
      (local.set $aq (i32.add (local.get $ap) (local.get $st)))
      (local.set $cq (i32.add (local.get $cp) (local.get $st)))
      (local.set $q (i32.add (local.get $p) (i32.const 8)))
      (loop $second
        (local.set $b (f64.load (i32.add (local.get $ap) (local.get $q))))
        (if (f64.ne (local.get $b) (f64.const 0.0))
          (then
            (local.set $app (f64.load (i32.add (local.get $ap) (local.get $p))))
            (local.set $aqq (f64.load (i32.add (local.get $aq) (local.get $q))))
            ;; the turn's tangent, cosine and sine
            (local.set $d (f64.sub (local.get $aqq) (local.get $app)))
            (local.set $g (f64.add (local.get $b) (local.get $b)))
            (local.set $r
              (f64.sqrt
                (f64.add (f64.mul (local.get $d) (local.get $d)) (f64.mul (local.get $g) (local.get $g)))))
            (local.set $t
              (f64.div (local.get $g)
                (select
                  (f64.add (local.get $d) (local.get $r))
                  (f64.sub (local.get $d) (local.get $r))
                  (f64.ge (local.get $d) (f64.const 0.0)))))
            (local.set $co
              (f64.div (f64.const 1.0)
                (f64.sqrt (f64.add (f64.const 1.0) (f64.mul (local.get $t) (local.get $t))))))
            (local.set $vc (f64x2.splat (local.get $co)))
            (local.set $vs (f64x2.splat (f64.mul (local.get $t) (local.get $co))))
            ;; rows p and q of a and of c, one pass two columns
            (local.set $k (i32.const 0))
            (loop $wide
              (local.set $u (v128.load (i32.add (local.get $ap) (local.get $k))))
              (local.set $v (v128.load (i32.add (local.get $aq) (local.get $k))))
              (local.set $x (v128.load (i32.add (local.get $cp) (local.get $k))))
              (local.set $y (v128.load (i32.add (local.get $cq) (local.get $k))))
              (v128.store (i32.add (local.get $ap) (local.get $k))
                (f64x2.sub (f64x2.mul (local.get $vc) (local.get $u)) (f64x2.mul (local.get $vs) (local.get $v))))
              (v128.store (i32.add (local.get $aq) (local.get $k))
                (f64x2.add (f64x2.mul (local.get $vs) (local.get $u)) (f64x2.mul (local.get $vc) (local.get $v))))
              (v128.store (i32.add (local.get $cp) (local.get $k))
                (f64x2.sub (f64x2.mul (local.get $vc) (local.get $x)) (f64x2.mul (local.get $vs) (local.get $y))))
              (v128.store (i32.add (local.get $cq) (local.get $k))
                (f64x2.add (f64x2.mul (local.get $vs) (local.get $x)) (f64x2.mul (local.get $vc) (local.get $y))))
              (br_if $wide (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $st))))
            (local.set $b (f64.mul (local.get $t) (local.get $b)))
            (f64.store (i32.add (local.get $ap) (local.get $p)) (f64.sub (local.get $app) (local.get $b)))
            (f64.store (i32.add (local.get $aq) (local.get $q)) (f64.add (local.get $aqq) (local.get $b)))
            (f64.store (i32.add (local.get $ap) (local.get $q)) (f64.const 0.0))
            (f64.store (i32.add (local.get $aq) (local.get $p)) (f64.const 0.0))
            ;; the columns from the rows; the four members just laid read themselves or the 0 across the diagonal
            (local.set $k (i32.const 0))
            (local.set $o (local.get $a))
            (loop $column
              (f64.store (i32.add (local.get $o) (local.get $p))
                (f64.load (i32.add (local.get $ap) (local.get $k))))
              (f64.store (i32.add (local.get $o) (local.get $q))
                (f64.load (i32.add (local.get $aq) (local.get $k))))
              (local.set $o (i32.add (local.get $o) (local.get $st)))
              (br_if $column (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))))
        (local.set $aq (i32.add (local.get $aq) (local.get $st)))
        (local.set $cq (i32.add (local.get $cq) (local.get $st)))
        (br_if $second (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $n))))
      (local.set $ap (i32.add (local.get $ap) (local.get $st)))
      (local.set $cp (i32.add (local.get $cp) (local.get $st)))
      (br_if $first
        (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (i32.sub (local.get $n) (i32.const 8)))))
    (br_if $turn (i32.lt_u (local.tee $turns (i32.add (local.get $turns) (i32.const 1))) (i32.const 30)))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B2 and B3: what an init lays

;; $b_lay_boys(): the Boys function F_0(T) to F_14(T) at the 769 knots T = k / 16 (WIDE.md B3; referee
;; `Wide4::lay_boys`).
;; Writes $BOYS4B, fifteen f64 a knot.
;; Must not break: F_14 by its series until a term is 2^-60 of the sum or less, then each lower order from the one
;; above it, (2 T F + e^-T) over 2 m - 1.
(func $b_lay_boys
  (local $k i32) (local $m i32) (local $p i32) (local $t f64) (local $t2 f64) (local $e f64) (local $term f64)
  (local $sum f64) (local $d f64) (local $f f64)
  (local.set $p (global.get $BOYS4B))
  ;; one pass a knot
  (loop $knot
    (local.set $t (f64.mul (f64.convert_i32_u (local.get $k)) (global.get $b_KNOT)))
    (local.set $e (call $b_exp (f64.neg (local.get $t))))
    (local.set $t2 (f64.add (local.get $t) (local.get $t)))
    ;; the series of F_14 over e^-T: 1/29, then each term the one before it times 2 T over 31, 33, 35, ...
    (local.set $term (f64.div (f64.const 1.0) (f64.const 29.0)))
    (local.set $sum (local.get $term))
    (local.set $d (f64.const 31.0))
    ;; the first term is over the bar, so one pass runs at the least
    (loop $series
      (local.set $term (f64.mul (local.get $term) (f64.div (local.get $t2) (local.get $d))))
      (local.set $sum (f64.add (local.get $sum) (local.get $term)))
      (local.set $d (f64.add (local.get $d) (f64.const 2.0)))
      (br_if $series (f64.gt (local.get $term) (f64.mul (local.get $sum) (f64.const 0x1p-60)))))
    (local.set $f (f64.mul (local.get $e) (local.get $sum)))
    (f64.store offset=112 (local.get $p) (local.get $f))
    ;; down from order 14 to order 0
    (local.set $m (i32.const 14))
    (loop $down
      (local.set $f
        (f64.div
          (f64.add (f64.mul (local.get $t2) (local.get $f)) (local.get $e))
          (f64.convert_i32_u (i32.sub (i32.shl (local.get $m) (i32.const 1)) (i32.const 1)))))
      (local.set $m (i32.sub (local.get $m) (i32.const 1)))
      (f64.store (i32.add (local.get $p) (i32.shl (local.get $m) (i32.const 3))) (local.get $f))
      (br_if $down (local.get $m)))
    (local.set $p (i32.add (local.get $p) (i32.const 120)))
    (br_if $knot (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 769)))))

;; $b_lay_spaces(): the two declared spaces, each coefficient with its Gaussian's norm and its function's scale
;; (WIDE.md B3; referee `Wide4::lay_spaces`).
;; Reads the numbers and the 28 shells of $TAB4B. Writes $BASE4B, laid out as those numbers are.
;; Must not break: a coefficient times (2 a / pi)^(3/4), then times 2 sqrt(a) for a p shell or 4 a for a d; the
;; function's product with itself over all pairs, the first Gaussian outside, from +0.0; its root's inverse scales it.
(func $b_lay_spaces
  (local $s i32) (local $sh i32) (local $l i32) (local $np i32) (local $x i32) (local $c i32) (local $k i32)
  (local $i i32) (local $j i32) (local $t i32) (local $from i32) (local $a f64) (local $u f64) (local $d f64)
  (local $p f64) (local $q f64) (local $v f64) (local $raw f64)
  (local.set $sh (i32.add (global.get $TAB4B) (i32.const 0x1BB0)))
  ;; one pass a shell
  (loop $shell
    (local.set $l (i32.load offset=0 (local.get $sh)))
    ;; from here on np counts eight bytes a Gaussian
    (local.set $np (i32.shl (i32.load offset=8 (local.get $sh)) (i32.const 3)))
    (local.set $x (i32.add (global.get $BASE4B) (i32.shl (i32.load offset=12 (local.get $sh)) (i32.const 3))))
    ;; what turns an address of $BASE4B to that of the declared number
    (local.set $from (i32.sub (i32.add (global.get $TAB4B) (i32.const 0x1590)) (global.get $BASE4B)))
    (local.set $i (i32.const 0))
    (loop $exponent
      (local.set $j (i32.add (local.get $x) (local.get $i)))
      (f64.store (local.get $j) (f64.load (i32.add (local.get $j) (local.get $from))))
      (br_if $exponent (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $np))))
    (local.set $c (i32.add (local.get $x) (local.get $np)))
    (local.set $k (i32.const 0))
    ;; one pass a function along the radius
    (loop $function
      ;; the norms
      (local.set $i (i32.const 0))
      (loop $norm
        (local.set $a (f64.load (i32.add (local.get $x) (local.get $i))))
        (local.set $u (f64.sqrt (f64.mul (local.get $a) (f64.const 0x1.45f306dc9c883p-1))))
        (local.set $j (i32.add (local.get $c) (local.get $i)))
        (local.set $d
          (f64.mul
            (f64.load (i32.add (local.get $j) (local.get $from)))
            (f64.mul (local.get $u) (f64.sqrt (local.get $u)))))
        (if (i32.eq (local.get $l) (i32.const 1))
          (then (local.set $d (f64.mul (local.get $d) (f64.mul (f64.const 2.0) (f64.sqrt (local.get $a)))))))
        (if (i32.eq (local.get $l) (i32.const 2))
          (then (local.set $d (f64.mul (local.get $d) (f64.mul (f64.const 4.0) (local.get $a))))))
        (f64.store (local.get $j) (local.get $d))
        (br_if $norm (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $np))))
      ;; the function's product with itself
      (local.set $raw (f64.const 0.0))
      (local.set $i (i32.const 0))
      (loop $first
        (local.set $j (i32.const 0))
        (loop $second
          (local.set $p
            (f64.add
              (f64.load (i32.add (local.get $x) (local.get $i)))
              (f64.load (i32.add (local.get $x) (local.get $j)))))
          (local.set $q (f64.div (f64.const 0x1.921fb54442d18p+1) (local.get $p)))
          (local.set $v (f64.mul (local.get $q) (f64.sqrt (local.get $q))))
          (local.set $t (i32.const 0))
          (block $done (loop $order
            (br_if $done (i32.ge_u (local.get $t) (local.get $l)))
            (local.set $v (f64.div (local.get $v) (f64.add (local.get $p) (local.get $p))))
            (local.set $t (i32.add (local.get $t) (i32.const 1)))
            (br $order)))
          (local.set $raw
            (f64.add (local.get $raw)
              (f64.mul
                (f64.mul
                  (f64.load (i32.add (local.get $c) (local.get $i)))
                  (f64.load (i32.add (local.get $c) (local.get $j))))
                (local.get $v))))
          (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $np))))
        (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $np))))
      ;; to a product of 1
      (local.set $v (f64.div (f64.const 1.0) (f64.sqrt (local.get $raw))))
      (local.set $i (i32.const 0))
      (loop $scale
        (local.set $j (i32.add (local.get $c) (local.get $i)))
        (f64.store (local.get $j) (f64.mul (f64.load (local.get $j)) (local.get $v)))
        (br_if $scale (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $np))))
      (local.set $c (i32.add (local.get $c) (local.get $np)))
      (br_if $function
        (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.load offset=4 (local.get $sh)))))
    (local.set $sh (i32.add (local.get $sh) (i32.const 16)))
    (br_if $shell (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 28)))))

;; $b_lay_lists(): the lists that $b_hermite and $b_meet run along, from the bytes of $TAB4B. No number of the referee
;; is in them, for it reads the bytes themselves (referee `tables`).
;; Writes $PLAIN4B, $TWICE4B, $UPTO4B, $HOP4B, $HOPAT4B and $FACT4B.
(func $b_lay_lists
  (local $l i32) (local $i i32) (local $k i32) (local $t i32) (local $places i32) (local $rec i32) (local $one i32)
  (local $two i32) (local $to i32) (local $kind i32) (local $at i32) (local $n i32)
  (local.set $one (global.get $PLAIN4B))
  (local.set $two (global.get $TWICE4B))
  (local.set $i (i32.const 1))
  ;; one pass an order: its places go to one list or to the other
  (loop $order
    (local.set $places
      (i32.div_u
        (i32.mul
          (i32.mul (i32.add (local.get $l) (i32.const 1)) (i32.add (local.get $l) (i32.const 2)))
          (i32.add (local.get $l) (i32.const 3)))
        (i32.const 6)))
    (block $done (loop $place
      (br_if $done (i32.ge_u (local.get $i) (local.get $places)))
      (local.set $rec
        (i32.add (i32.add (global.get $TAB4B) (i32.const 0xA00)) (i32.shl (local.get $i) (i32.const 2))))
      (local.set $k (i32.load8_u offset=3 (local.get $rec)))
      (local.set $to (select (local.get $two) (local.get $one) (local.get $k)))
      (i32.store16 offset=0 (local.get $to) (i32.shl (local.get $i) (i32.const 4)))
      (i32.store16 offset=2 (local.get $to) (i32.shl (i32.load8_u offset=0 (local.get $rec)) (i32.const 4)))
      (i32.store16 offset=4 (local.get $to) (i32.shl (i32.load8_u offset=1 (local.get $rec)) (i32.const 4)))
      (i32.store8 offset=6 (local.get $to) (i32.shl (i32.load8_u offset=2 (local.get $rec)) (i32.const 4)))
      (i32.store8 offset=7 (local.get $to) (i32.shl (local.get $k) (i32.const 4)))
      (if (local.get $k)
        (then (local.set $two (i32.add (local.get $two) (i32.const 8))))
        (else (local.set $one (i32.add (local.get $one) (i32.const 8)))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $place)))
    (local.set $to (i32.add (global.get $UPTO4B) (i32.shl (local.get $l) (i32.const 3))))
    (i32.store offset=0 (local.get $to) (i32.sub (local.get $one) (global.get $PLAIN4B)))
    (i32.store offset=4 (local.get $to) (i32.sub (local.get $two) (global.get $TWICE4B)))
    (br_if $order (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (i32.const 9))))
  ;; the factors 0 to 7
  (local.set $k (i32.const 0))
  (loop $factor
    (v128.store (i32.add (global.get $FACT4B) (i32.shl (local.get $k) (i32.const 4)))
      (f64x2.splat (f64.convert_i32_u (local.get $k))))
    (br_if $factor (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 8))))
  ;; the sums of powers: one pass an order of the first pair, inside it one a kind of the second
  (local.set $to (global.get $HOP4B))
  (local.set $at (global.get $HOPAT4B))
  (local.set $l (i32.const 0))
  (loop $first
    (local.set $places
      (i32.div_u
        (i32.mul
          (i32.mul (i32.add (local.get $l) (i32.const 1)) (i32.add (local.get $l) (i32.const 2)))
          (i32.add (local.get $l) (i32.const 3)))
        (i32.const 6)))
    (local.set $kind (i32.add (global.get $TAB4B) (i32.const 0x640)))
    (loop $second
      (i32.store (local.get $at) (local.get $to))
      (local.set $at (i32.add (local.get $at) (i32.const 4)))
      (local.set $n (i32.load offset=12 (local.get $kind)))
      (local.set $rec
        (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1300)) (i32.load offset=20 (local.get $kind))))
      (local.set $t (i32.const 0))
      ;; one pass a Hermite place of the first, inside it one a coefficient of the second
      (loop $row
        (local.set $k (i32.const 0))
        (loop $member
          (i32.store16 (local.get $to)
            (i32.shl
              (i32.load8_u
                (i32.add (i32.add (global.get $TAB4B) (i32.const 0xD00))
                  (i32.add
                    (i32.mul (i32.load8_u (i32.add (local.get $rec) (local.get $k))) (i32.const 35))
                    (local.get $t))))
              (i32.const 4)))
          (local.set $to (i32.add (local.get $to) (i32.const 2)))
          (br_if $member (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $n))))
        (br_if $row (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (local.get $places))))
      (br_if $second
        (i32.lt_u (local.tee $kind (i32.add (local.get $kind) (i32.const 24)))
          (i32.add (global.get $TAB4B) (i32.const 0x730)))))
    (br_if $first (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (i32.const 5)))))

;; $b_init(): no nuclei, no field, every reading 0, stage 0 and the lists laid; the space and the reach stand (WIDE.md
;; B2; referee `Wide4::init`). Writes $H4B but @512 and @516, and what the three lay.
(func $b_init
  (call $b_zero (global.get $H4B) (i32.const 512))
  (call $b_zero (i32.add (global.get $H4B) (i32.const 528)) (i32.const 512))
  (call $b_lay_boys)
  (call $b_lay_spaces)
  (call $b_lay_lists)
  (i32.store offset=576 (global.get $H4B) (i32.const 93400)))  ;; the bytes of stage 0

;; e_init(), p_init(), t_init() (exports): the three tiers' own names for $b_init.
(func $e_init (export "e_init") (call $b_init))
(func $p_init (export "p_init") (call $b_init))
(func $t_init (export "t_init") (call $b_init))

;; $b_basis(k) (export "b_basis"): the space, 0 STO-3G and any other number aug-cc-pVDZ, then $b_init (WIDE.md B2;
;; referee `Wide4::space`).
(func $b_basis (export "b_basis") (param $k i32)
  (i32.store offset=512 (global.get $H4B) (i32.ne (local.get $k) (i32.const 0)))  ;; the space
  (call $b_init))

;; $b_reach(k) (export "b_reach"): how far a solve goes: 0 the mean field, 1 second order, 2 CCSD, 3 CCSD(T); under 0
;; it is 0, past 3 it is 3 (WIDE.md B2; referee `Wide4::far`).
(func $b_reach (export "b_reach") (param $k i32)
  (if (i32.lt_s (local.get $k) (i32.const 0)) (then (local.set $k (i32.const 0))))
  (if (i32.gt_s (local.get $k) (i32.const 3)) (then (local.set $k (i32.const 3))))
  (i32.store offset=516 (global.get $H4B) (local.get $k)))  ;; the reach

;; $b_field(fx, fy, fz, gx, gy, gz) (export "b_field"): every charge q at r takes the energy -q (F r) - (q / 2) sum of
;; G_k r_k^2, until the next init, e_bent or t_bend (WIDE.md B2; referee `Wide4::lay_field`). Atomic units.
(func $b_field (export "b_field") (param $fx f64) (param $fy f64) (param $fz f64) (param $gx f64) (param $gy f64)
  (param $gz f64)
  (f64.store offset=528 (global.get $H4B) (local.get $fx))
  (f64.store offset=536 (global.get $H4B) (local.get $fy))
  (f64.store offset=544 (global.get $H4B) (local.get $fz))
  (f64.store offset=552 (global.get $H4B) (local.get $gx))
  (f64.store offset=560 (global.get $H4B) (local.get $gy))
  (f64.store offset=568 (global.get $H4B) (local.get $gz)))

;; $b_still(): no field.
(func $b_still (call $b_zero (i32.add (global.get $H4B) (i32.const 528)) (i32.const 48)))

;; $b_words(z, a) -> i32: the charge of a nucleus from its words, 1, 7 or 8; its electrons are as many (WIDE.md B2;
;; referee `Wide4::words`).
;;   z, a: its protons and its nucleons. Result: the charge; -1 where the words do not close to it, -2 where it is
;;   no hydrogen, nitrogen or oxygen.
(func $b_words (param $z i32) (param $a i32) (result i32)
  (local $s i32)
  (local.set $s (call $c_sum (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $s) (i32.const 0)) (then (return (i32.const -1))))
  ;; six times the charge stands in the high half
  (local.set $s (i32.div_u (i32.shr_u (local.get $s) (i32.const 16)) (i32.const 6)))
  ;; the charges 7 and 8 are 0 and 1 past 7
  (if (i32.and (i32.ne (local.get $s) (i32.const 1)) (i32.gt_u (i32.sub (local.get $s) (i32.const 7)) (i32.const 1)))
    (then (return (i32.const -2))))
  (local.get $s))

;; $b_atom(sides, side, z, a, x, y, w) -> i32: set a nucleus of a side at a point (WIDE.md B2; referee `Wide4::atom`).
;;   sides: how many the call knows, 1 to 3. side: the molecule. z, a: the nucleus's protons and nucleons. x, y, w:
;;   its place, bohr.
;; Result: its index on its side; -1 and a refusal of code 1 (no such words), 2 (none of the three elements), 3 (no
;; such side, or ten stand there) or 4 (a place that is not finite, or within 0.01 bohr of a nucleus of any side).
;; Reads and writes atoms @0, electrons @4, the counts @612 and $NUC4B.
(func $b_atom (param $sides i32) (param $side i32) (param $z i32) (param $a i32) (param $x f64) (param $y f64)
  (param $w f64) (result i32)
  (local $c i32) (local $m i32) (local $me i32) (local $s i32) (local $p i32) (local $end i32) (local $dx f64)
  (local $dy f64) (local $dz f64)
  (local.set $c (call $b_words (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $c) (i32.const 0))
    (then (return (call $b_refuse (i32.sub (i32.const 0) (local.get $c)) (i32.const -1)))))
  ;; as an unsigned number a side under 0 is past the last
  (if (i32.ge_u (local.get $side) (local.get $sides)) (then (return (call $b_refuse (i32.const 3) (i32.const -1)))))
  (local.set $me (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2))))
  (local.set $m (i32.load offset=612 (local.get $me)))
  (if (i32.eq (local.get $m) (global.get $SIDELIM4B)) (then (return (call $b_refuse (i32.const 3) (i32.const -1)))))
  ;; a number less itself is 0 and nothing else is
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $y) (local.get $y)) (f64.const 0.0)))
        (f64.ne (f64.sub (local.get $w) (local.get $w)) (f64.const 0.0)))
    (then (return (call $b_refuse (i32.const 4) (i32.const -1)))))
  ;; one pass a side, inside it one a nucleus that stands there
  (loop $each
    (local.set $p (i32.add (global.get $NUC4B) (i32.mul (local.get $s) (i32.const 320))))
    (local.set $end
      (i32.add (local.get $p)
        (i32.shl
          (i32.load offset=612 (i32.add (global.get $H4B) (i32.shl (local.get $s) (i32.const 2))))
          (i32.const 5))))
    (block $done (loop $other
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $dx (f64.sub (local.get $x) (f64.load offset=0 (local.get $p))))
      (local.set $dy (f64.sub (local.get $y) (f64.load offset=8 (local.get $p))))
      (local.set $dz (f64.sub (local.get $w) (f64.load offset=16 (local.get $p))))
      (if (f64.lt
            (f64.add
              (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
              (f64.mul (local.get $dz) (local.get $dz)))
            (global.get $b_CLOSE))
        (then (return (call $b_refuse (i32.const 4) (i32.const -1)))))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (br $other)))
    (br_if $each (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 3))))
  (local.set $p
    (i32.add (global.get $NUC4B)
      (i32.add (i32.mul (local.get $side) (i32.const 320)) (i32.shl (local.get $m) (i32.const 5)))))
  (f64.store offset=0 (local.get $p) (local.get $x))
  (f64.store offset=8 (local.get $p) (local.get $y))
  (f64.store offset=16 (local.get $p) (local.get $w))
  (i32.store offset=24 (local.get $p) (local.get $c))
  (i32.store offset=612 (local.get $me) (i32.add (local.get $m) (i32.const 1)))  ;; the side's nuclei
  (i32.store offset=0 (global.get $H4B) (i32.add (i32.load offset=0 (global.get $H4B)) (i32.const 1)))  ;; atoms
  (i32.store offset=4 (global.get $H4B)
    (i32.add (i32.load offset=4 (global.get $H4B)) (local.get $c)))  ;; electrons
  (local.get $m))

;; e_atom(z, a, x, y, w) -> i32 (export): $b_atom on side 0.
(func $e_atom (export "e_atom") (param $z i32) (param $a i32) (param $x f64) (param $y f64) (param $w f64)
  (result i32)
  (call $b_atom (i32.const 1) (i32.const 0) (local.get $z) (local.get $a) (local.get $x) (local.get $y)
    (local.get $w)))
;; p_atom(side, z, a, x, y, w) -> i32 (export): $b_atom on side 0 or 1.
(func $p_atom (export "p_atom") (param $side i32) (param $z i32) (param $a i32) (param $x f64) (param $y f64)
  (param $w f64) (result i32)
  (call $b_atom (i32.const 2) (local.get $side) (local.get $z) (local.get $a) (local.get $x) (local.get $y)
    (local.get $w)))
;; t_atom(side, z, a, x, y, w) -> i32 (export): $b_atom on side 0 to 2.
(func $t_atom (export "t_atom") (param $side i32) (param $z i32) (param $a i32) (param $x f64) (param $y f64)
  (param $w f64) (result i32)
  (call $b_atom (i32.const 3) (local.get $side) (local.get $z) (local.get $a) (local.get $x) (local.get $y)
    (local.get $w)))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B3: the shells and the pairs of Gaussians

;; $b_lay_shells(with, on) -> i32: the nuclei, the shells and the sizes of a solve (WIDE.md B3; referee
;; `Wide4::lay_shells`).
;;   with, on: a bit a side: the sides that give their functions, and those that give their charge and their
;;   electrons.
;; Result: 0; or a refusal's code, 5 with no electron, 11 past a limit or with an odd electron.
;; Writes $IN4B, $SHL4B and the sizes @640 to @703.
(func $b_lay_shells (param $with i32) (param $on i32) (result i32)
  (local $side i32) (local $p i32) (local $pend i32) (local $in i32) (local $sh i32) (local $n i32) (local $e i32)
  (local $heavy i32) (local $before i32) (local $z i32) (local $has i32) (local $el i32) (local $k i32)
  (local $kend i32)
  (local $s i32) (local $full i32) (local $m i32) (local $np i32)
  (local.set $in (global.get $IN4B))
  (local.set $sh (global.get $SHL4B))
  ;; one pass a side
  (loop $sides
    (if (i32.and (i32.shr_u (local.get $with) (local.get $side)) (i32.const 1))
      (then
        (local.set $before (local.get $n))
        (local.set $has (i32.and (i32.shr_u (local.get $on) (local.get $side)) (i32.const 1)))
        (local.set $p (i32.add (global.get $NUC4B) (i32.mul (local.get $side) (i32.const 320))))
        (local.set $pend
          (i32.add (local.get $p)
            (i32.shl
              (i32.load offset=612 (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2))))
              (i32.const 5))))
        ;; one pass a nucleus, inside it one a shell of its element
        (block $done (loop $nucleus
          (br_if $done (i32.ge_u (local.get $p) (local.get $pend)))
          (local.set $z (i32.load offset=24 (local.get $p)))
          (v128.store offset=0 (local.get $in) (v128.load offset=0 (local.get $p)))
          (f64.store offset=16 (local.get $in) (f64.load offset=16 (local.get $p)))
          (i32.store offset=24 (local.get $in) (local.get $z))
          (i32.store offset=28 (local.get $in) (i32.mul (local.get $z) (local.get $has)))
          (local.set $e (i32.add (local.get $e) (i32.mul (local.get $z) (local.get $has))))
          (local.set $heavy
            (i32.add (local.get $heavy)
              (i32.and (i32.gt_u (local.get $z) (i32.const 1)) (local.get $has))))
          (local.set $el
            (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1D70))
              (i32.shl
                (i32.add
                  (i32.mul (i32.load offset=512 (global.get $H4B)) (i32.const 3))
                  (i32.add
                    (i32.gt_u (local.get $z) (i32.const 1))
                    (i32.eq (local.get $z) (i32.const 7))))
                (i32.const 3))))
          (local.set $k
            (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1BB0))
              (i32.shl (i32.load offset=0 (local.get $el)) (i32.const 4))))
          (local.set $kend (i32.add (local.get $k) (i32.shl (i32.load offset=4 (local.get $el)) (i32.const 4))))
          (loop $shell
            ;; a shell past the limit is counted and not laid
            (if (i32.lt_u (local.get $s) (global.get $SHLLIM4B))
              (then
                (i32.store offset=0 (local.get $sh) (local.get $in))
                (i32.store offset=4 (local.get $sh) (local.get $k))
                (i32.store offset=8 (local.get $sh) (local.get $n))
                (i32.store offset=12 (local.get $sh)
                  (i32.add (global.get $BASE4B) (i32.shl (i32.load offset=12 (local.get $k)) (i32.const 3))))
                (local.set $sh (i32.add (local.get $sh) (i32.const 16)))))
            (local.set $s (i32.add (local.get $s) (i32.const 1)))
            (local.set $n
              (i32.add (local.get $n)
                (i32.mul (i32.load offset=4 (local.get $k))
                  (i32.add (i32.shl (i32.load offset=0 (local.get $k)) (i32.const 1)) (i32.const 1)))))
            (br_if $shell (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $kend))))
          (local.set $in (i32.add (local.get $in) (i32.const 32)))
          (local.set $p (i32.add (local.get $p) (i32.const 32)))
          (br $nucleus)))
        (i32.store offset=684 (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2)))
          (i32.sub (local.get $n) (local.get $before)))))  ;; the side's functions
    (br_if $sides (i32.lt_u (local.tee $side (i32.add (local.get $side) (i32.const 1))) (i32.const 3))))
  (if (i32.eqz (local.get $e)) (then (return (i32.const 5))))
  (i32.store offset=640 (global.get $H4B)
    (i32.shr_u (i32.sub (local.get $in) (global.get $IN4B)) (i32.const 5)))  ;; nuclei
  (i32.store offset=644 (global.get $H4B) (local.get $s))  ;; shells
  (i32.store offset=648 (global.get $H4B) (local.get $n))  ;; n
  (i32.store offset=652 (global.get $H4B) (i32.and (i32.add (local.get $n) (i32.const 1)) (i32.const -2)))  ;; st
  (i32.store offset=656 (global.get $H4B) (i32.and (i32.add (local.get $n) (i32.const 3)) (i32.const -4)))  ;; n4
  (i32.store offset=660 (global.get $H4B) (call $b_row (local.get $n)))  ;; w
  ;; each nitrogen's and oxygen's 1s is frozen in the space 1
  (local.set $heavy (i32.mul (local.get $heavy) (i32.load offset=512 (global.get $H4B))))
  (i32.store offset=664 (global.get $H4B) (local.get $heavy))  ;; the frozen
  (local.set $full (i32.shr_u (local.get $e) (i32.const 1)))
  (local.set $full
    (select (i32.sub (local.get $full) (local.get $heavy)) (i32.const 0)
      (i32.gt_u (local.get $full) (local.get $heavy))))
  (if (i32.or
        (i32.or
          (i32.and (local.get $e) (i32.const 1))
          (i32.or
            (i32.gt_u (local.get $s) (global.get $SHLLIM4B))
            (i32.gt_u (local.get $n) (global.get $FUNLIM4B))))
        (i32.or
          (i32.gt_u (local.get $full) (global.get $FILLIM4B))
          (i32.or
            (i32.gt_u (local.get $n)
              (i32.add (i32.add (local.get $full) (global.get $VOIDLIM4B)) (local.get $heavy)))
            (i32.gt_u (local.get $n) (i32.add (global.get $BOTHLIM4B) (local.get $heavy))))))
    (then (return (i32.const 11))))
  (local.set $m (i32.sub (local.get $n) (local.get $heavy)))
  (local.set $np (i32.shr_u (i32.mul (local.get $m) (i32.add (local.get $m) (i32.const 1))) (i32.const 1)))
  (i32.store offset=668 (global.get $H4B) (local.get $full))  ;; o
  (i32.store offset=672 (global.get $H4B) (i32.sub (local.get $m) (local.get $full)))  ;; v
  (i32.store offset=676 (global.get $H4B) (i32.and (i32.add (local.get $np) (i32.const 1)) (i32.const -2)))  ;; sp
  (i32.store offset=696 (global.get $H4B) (local.get $m))  ;; m
  (i32.store offset=700 (global.get $H4B) (local.get $np))  ;; np
  (i32.const 0))

;; $b_kind(a, b) -> i32: the kind of a pair of shells, 0 to 9, plus 256 where the second stands first in it: the
;; higher order first, then the one of more functions along the radius (WIDE.md B3; referee `Wide4::kind`).
;;   a, b: rows of $SHL4B. Reads the kinds' bytes of $TAB4B.
(func $b_kind (param $a i32) (param $b i32) (result i32)
  (local $la i32) (local $lb i32) (local $ca i32) (local $cb i32) (local $over i32) (local $want i32) (local $k i32)
  (local.set $a (i32.load offset=4 (local.get $a)))
  (local.set $b (i32.load offset=4 (local.get $b)))
  (local.set $la (i32.load offset=0 (local.get $a)))
  (local.set $ca (i32.load offset=4 (local.get $a)))
  (local.set $lb (i32.load offset=0 (local.get $b)))
  (local.set $cb (i32.load offset=4 (local.get $b)))
  (local.set $over
    (i32.or
      (i32.gt_u (local.get $lb) (local.get $la))
      (i32.and (i32.eq (local.get $lb) (local.get $la)) (i32.gt_u (local.get $cb) (local.get $ca)))))
  ;; the four numbers as the table has them, a byte each
  (local.set $want
    (if (result i32) (local.get $over)
      (then
        (i32.or
          (i32.or (local.get $lb) (i32.shl (local.get $la) (i32.const 8)))
          (i32.or (i32.shl (local.get $cb) (i32.const 16)) (i32.shl (local.get $ca) (i32.const 24)))))
      (else
        (i32.or
          (i32.or (local.get $la) (i32.shl (local.get $lb) (i32.const 8)))
          (i32.or (i32.shl (local.get $ca) (i32.const 16)) (i32.shl (local.get $cb) (i32.const 24)))))))
  ;; every pair of the two spaces has its kind, so the search ends
  (block $found (loop $next
    (br_if $found
      (i32.eq
        (i32.load offset=0x740 (i32.add (global.get $TAB4B) (i32.shl (local.get $k) (i32.const 2))))
        (local.get $want)))
    (local.set $k (i32.add (local.get $k) (i32.const 1)))
    (br $next)))
  (i32.or (local.get $k) (i32.shl (local.get $over) (i32.const 8))))

;; $b_apart(a, b) -> f64: the square of the distance between the nuclei of two shells, bohr^2 (referee
;; `Wide4::apart`).
;;   a, b: rows of $SHL4B.
(func $b_apart (param $a i32) (param $b i32) (result f64)
  (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $a (i32.load offset=0 (local.get $a)))
  (local.set $b (i32.load offset=0 (local.get $b)))
  (local.set $dx (f64.sub (f64.load offset=0 (local.get $a)) (f64.load offset=0 (local.get $b))))
  (local.set $dy (f64.sub (f64.load offset=8 (local.get $a)) (f64.load offset=8 (local.get $b))))
  (local.set $dz (f64.sub (f64.load offset=16 (local.get $a)) (f64.load offset=16 (local.get $b))))
  (f64.add
    (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
    (f64.mul (local.get $dz) (local.get $dz))))

;; $b_near_pairs(a, b) -> i32: how many pairs of Gaussians of two shells stand under the end; of one shell with
;; itself, the pairs (i, j <= i) (WIDE.md B3; referee `Wide4::near_pairs`).
;;   a, b: rows of $SHL4B, the first of the kind first.
(func $b_near_pairs (param $a i32) (param $b i32) (result i32)
  (local $xa i32) (local $xb i32) (local $na i32) (local $nb i32) (local $i i32) (local $j i32) (local $jend i32)
  (local $k i32) (local $ea f64) (local $eb f64) (local $r2 f64)
  (local.set $r2 (call $b_apart (local.get $a) (local.get $b)))
  (local.set $xa (i32.load offset=12 (local.get $a)))
  (local.set $xb (i32.load offset=12 (local.get $b)))
  (local.set $na (i32.shl (i32.load offset=8 (i32.load offset=4 (local.get $a))) (i32.const 3)))
  (local.set $nb (i32.shl (i32.load offset=8 (i32.load offset=4 (local.get $b))) (i32.const 3)))
  ;; one pass a Gaussian of the first, inside it one a Gaussian of the second
  (loop $first
    (local.set $ea (f64.load (i32.add (local.get $xa) (local.get $i))))
    (local.set $jend
      (select (i32.add (local.get $i) (i32.const 8)) (local.get $nb) (i32.eq (local.get $a) (local.get $b))))
    (local.set $j (i32.const 0))
    (loop $second
      (local.set $eb (f64.load (i32.add (local.get $xb) (local.get $j))))
      (local.set $k
        (i32.add (local.get $k)
          (f64.le
            (f64.mul
              (f64.mul (local.get $ea)
                (f64.mul (local.get $eb) (f64.div (f64.const 1.0) (f64.add (local.get $ea) (local.get $eb)))))
              (local.get $r2))
            (global.get $b_END))))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $jend))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $na))))
  (local.get $k))

;; $b_lay_rows(): the blocks of two pairs of shells: the pairs by kind, in a kind by falling count of rows, then as
;; (i, j <= i) run; the last of an odd kind stands alone in its block. Then stage 1 and the overlap, the kinetic
;; energy and the six moments of stage 2 (WIDE.md B3; referee `Wide4::lay_rows`).
;; Writes $MANY4B, $BL4B, $MAP4B, $ROWS4B, $ONE4B, blocks @680 and the bytes of stage 1 @580.
(func $b_lay_rows
  (local $i i32) (local $j i32) (local $end i32) (local $a i32) (local $b i32) (local $k i32) (local $kind i32)
  (local $near i32) (local $p i32) (local $next i32) (local $c i32) (local $bl i32) (local $blend i32)
  (local $base i32)
  (call $b_zero (global.get $MANY4B) (i32.const 2608))
  (local.set $end
    (i32.add (global.get $SHL4B) (i32.shl (i32.load offset=644 (global.get $H4B)) (i32.const 4))))
  ;; how many pairs have each key, 65 keys a kind
  (local.set $i (global.get $SHL4B))
  (loop $row
    (local.set $j (global.get $SHL4B))
    (loop $pair
      (local.set $kind (call $b_kind (local.get $i) (local.get $j)))
      (local.set $near
        (if (result i32) (i32.gt_u (local.get $kind) (i32.const 255))
          (then (call $b_near_pairs (local.get $j) (local.get $i)))
          (else (call $b_near_pairs (local.get $i) (local.get $j)))))
      (local.set $k
        (i32.add (global.get $MANY4B)
          (i32.shl
            (i32.sub
              (i32.add (i32.mul (i32.and (local.get $kind) (i32.const 255)) (i32.const 65)) (i32.const 64))
              (local.get $near))
            (i32.const 2))))
      (i32.store (local.get $k) (i32.add (i32.load (local.get $k)) (i32.const 1)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
  ;; where the first pair of each key goes; a kind starts a block
  (local.set $k (i32.const 0))
  (loop $key
    (if (i32.eqz (i32.rem_u (local.get $k) (i32.const 65)))
      (then (local.set $next (i32.and (i32.add (local.get $next) (i32.const 1)) (i32.const -2)))))
    (local.set $p (i32.add (global.get $MANY4B) (i32.shl (local.get $k) (i32.const 2))))
    (local.set $c (i32.load (local.get $p)))
    (i32.store (local.get $p) (local.get $next))
    (local.set $next (i32.add (local.get $next) (local.get $c)))
    (br_if $key (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 650))))
  (local.set $next (i32.shr_u (i32.add (local.get $next) (i32.const 1)) (i32.const 1)))
  (i32.store offset=680 (global.get $H4B) (local.get $next))  ;; blocks
  (local.set $blend (i32.add (global.get $BL4B) (i32.shl (local.get $next) (i32.const 5))))
  (local.set $bl (global.get $BL4B))
  (loop $clear
    (i32.store offset=16 (local.get $bl) (i32.const -1))
    (i32.store offset=20 (local.get $bl) (i32.const -1))
    (br_if $clear (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $blend))))
  ;; the pairs once more, each to its place; the first of a block gives it its kind and its rows
  (local.set $i (global.get $SHL4B))
  (loop $row
    (local.set $j (global.get $SHL4B))
    (loop $pair
      (local.set $kind (call $b_kind (local.get $i) (local.get $j)))
      (local.set $a (local.get $i))
      (local.set $b (local.get $j))
      (if (i32.gt_u (local.get $kind) (i32.const 255))
        (then
          (local.set $a (local.get $j))
          (local.set $b (local.get $i))))
      (local.set $kind (i32.and (local.get $kind) (i32.const 255)))
      (local.set $near (call $b_near_pairs (local.get $a) (local.get $b)))
      (local.set $k
        (i32.add (global.get $MANY4B)
          (i32.shl
            (i32.sub (i32.add (i32.mul (local.get $kind) (i32.const 65)) (i32.const 64)) (local.get $near))
            (i32.const 2))))
      (local.set $p (i32.load (local.get $k)))
      (i32.store (local.get $k) (i32.add (local.get $p) (i32.const 1)))
      (local.set $bl
        (i32.add (global.get $BL4B) (i32.shl (i32.shr_u (local.get $p) (i32.const 1)) (i32.const 5))))
      (local.set $p (i32.and (local.get $p) (i32.const 1)))
      (i32.store offset=16 (i32.add (local.get $bl) (i32.shl (local.get $p) (i32.const 2)))
        (i32.or
          (i32.sub (local.get $a) (global.get $SHL4B))
          (i32.shl (i32.sub (local.get $b) (global.get $SHL4B)) (i32.const 16))))
      (if (i32.eqz (local.get $p))
        (then
          (i32.store offset=0 (local.get $bl)
            (i32.add (i32.add (global.get $TAB4B) (i32.const 0x640)) (i32.mul (local.get $kind) (i32.const 24))))
          (i32.store offset=4 (local.get $bl) (local.get $near))))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $end))))
  ;; where each block's rows start: four numbers and the kind's coefficients a row, two lanes each
  (local.set $base (global.get $ROWS4B))
  (local.set $bl (global.get $BL4B))
  (loop $block
    (i32.store offset=8 (local.get $bl) (local.get $base))
    (local.set $p
      (i32.shl (i32.add (i32.load offset=12 (i32.load offset=0 (local.get $bl))) (i32.const 4)) (i32.const 4)))
    (i32.store offset=12 (local.get $bl) (local.get $p))
    (local.set $base (i32.add (local.get $base) (i32.mul (i32.load offset=4 (local.get $bl)) (local.get $p))))
    (br_if $block (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $blend))))
  (call $b_zero (global.get $ROWS4B) (i32.sub (local.get $base) (global.get $ROWS4B)))
  (call $b_zero (global.get $ONE4B) (i32.mul (i32.load offset=660 (global.get $H4B)) (i32.const 72)))
  (local.set $bl (global.get $BL4B))
  (loop $lay
    (call $b_lay_pair (local.get $bl) (i32.const 0))
    (call $b_lay_pair (local.get $bl) (i32.const 1))
    (br_if $lay (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $blend))))
  (i32.store offset=580 (global.get $H4B) (i32.sub (local.get $base) (global.get $ROWS4B))))  ;; stage 1's bytes

;; $b_lay_axis(d, la, lb, pa, pb, c, eb, h): one axis of a pair of Gaussians: the Hermite numbers of x^i on the first
;; and x^j on the second to la and lb + 2, and from them the overlap, the kinetic energy and the two moments (WIDE.md
;; B3; referee `Wide4::lay_axis`).
;;   d: the axis, 0 to 2. la, lb: the two orders. pa, pb: the pair's centre less each nucleus, bohr. c: the centre.
;;   eb: the second's exponent. h: 1 / (2 p).
;; Writes 960 bytes of $E4B an axis, 320 a power i, 64 a power j, a number an order t; and in $U4B the 15 places of
;; the axis in each of its four rows of 45, at 5 i + j.
;; Must not break: E(i + 1, j; t) = h E(t - 1) + pa E(t) + (t + 1) E(t + 1) grouped as it stands, the same in j with
;; pb; a number past the order i + j is 0 and stays 0.
(func $b_lay_axis (param $d i32) (param $la i32) (param $lb i32) (param $pa f64) (param $pb f64) (param $c f64)
  (param $eb f64) (param $h f64)
  (local $o i32) (local $i i32) (local $j i32) (local $t i32) (local $from i32) (local $to i32) (local $q i32)
  (local $s f64) (local $b2 f64) (local $k f64)
  (local.set $o (i32.add (global.get $E4B) (i32.mul (local.get $d) (i32.const 960))))
  (f64.store (local.get $o) (f64.const 1.0))
  ;; one pass a power of the first, inside it one a power of the second
  (loop $first
    (local.set $j (i32.const 0))
    (loop $second
      (if (i32.or (local.get $i) (local.get $j))
        (then
          (local.set $to
            (i32.add (local.get $o)
              (i32.add (i32.mul (local.get $i) (i32.const 320)) (i32.shl (local.get $j) (i32.const 6)))))
          ;; from the power one lower: in j where there is one, else in i
          (local.set $from (i32.sub (local.get $to) (select (i32.const 64) (i32.const 320) (local.get $j))))
          (local.set $s (select (local.get $pb) (local.get $pa) (local.get $j)))
          (f64.store (local.get $to)
            (f64.add (f64.mul (local.get $s) (f64.load offset=0 (local.get $from)))
              (f64.load offset=8 (local.get $from))))
          (local.set $t (i32.const 1))
          (loop $order
            (local.set $to (i32.add (local.get $to) (i32.const 8)))
            (f64.store (local.get $to)
              (f64.add
                (f64.add
                  (f64.mul (local.get $h) (f64.load offset=0 (local.get $from)))
                  (f64.mul (local.get $s) (f64.load offset=8 (local.get $from))))
                (f64.mul
                  (f64.convert_i32_u (i32.add (local.get $t) (i32.const 1)))
                  (f64.load offset=16 (local.get $from)))))
            (local.set $from (i32.add (local.get $from) (i32.const 8)))
            (br_if $order
              (i32.le_u (local.tee $t (i32.add (local.get $t) (i32.const 1)))
                (i32.add (local.get $i) (local.get $j)))))))
      (br_if $second
        (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.add (local.get $lb) (i32.const 2)))))
    (br_if $first (i32.le_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $la))))
  (local.set $b2 (f64.add (local.get $eb) (local.get $eb)))
  ;; the four sums, one pass a pair of powers
  (local.set $i (i32.const 0))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $from
        (i32.add (local.get $o)
          (i32.add (i32.mul (local.get $i) (i32.const 320)) (i32.shl (local.get $j) (i32.const 6)))))
      (local.set $q
        (i32.add (global.get $U4B)
          (i32.shl
            (i32.add
              (i32.add (i32.mul (local.get $d) (i32.const 15)) (i32.mul (local.get $i) (i32.const 5)))
              (local.get $j))
            (i32.const 3))))
      (local.set $k (f64.load offset=0 (local.get $from)))
      ;; the kinetic energy, from the second's powers j, j + 2 and j - 2
      (local.set $s
        (f64.sub
          (f64.mul
            (f64.mul
              (f64.mul (local.get $b2)
                (f64.convert_i32_u (i32.add (i32.shl (local.get $j) (i32.const 1)) (i32.const 1))))
              (f64.const 0.5))
            (local.get $k))
          (f64.mul
            (f64.mul (f64.mul (local.get $b2) (local.get $b2)) (f64.const 0.5))
            (f64.load offset=128 (local.get $from)))))
      (if (i32.gt_u (local.get $j) (i32.const 1))
        (then (local.set $s (f64.sub (local.get $s) (f64.load (i32.sub (local.get $from) (i32.const 128)))))))
      (f64.store offset=0 (local.get $q) (local.get $k))
      (f64.store offset=360 (local.get $q) (local.get $s))
      (f64.store offset=720 (local.get $q)
        (f64.add (f64.load offset=8 (local.get $from)) (f64.mul (local.get $c) (local.get $k))))
      (f64.store offset=1080 (local.get $q)
        (f64.add
          (f64.mul (f64.const 2.0) (f64.load offset=16 (local.get $from)))
          (f64.add
            (f64.mul (f64.mul (f64.const 2.0) (local.get $c)) (f64.load offset=8 (local.get $from)))
            (f64.mul (f64.add (f64.mul (local.get $c) (local.get $c)) (local.get $h)) (local.get $k)))))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $lb))))
    (br_if $row (i32.le_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $la)))))

;; $b_lay_pair(bl, lane): one lane of a block: a pair of shells' rows, a pair of Gaussians each, and its numbers of
;; the overlap, the kinetic energy and the six moments (WIDE.md B3; referee `Wide4::lay_pair`).
;;   bl: the block's row of $BL4B. lane: 0 or 1.
;; Reads $SHL4B, $IN4B, $BASE4B and $TAB4B. Writes the lane of the block's rows in $ROWS4B and of its places in
;; $MAP4B, and eight triangles of $ONE4B.
;; Must not break: the Gaussians of the first outside and of the second inside; a pair past the end left out; every
;; coefficient times K2 / p and e^-t last; the terms of the two components in the order of their table; the eight sums
;; in the order of the Gaussians; a row past the last has p = 1 and the rest 0.
(func $b_lay_pair (param $bl i32) (param $lane i32)
  (local $kind i32) (local $nr i32) (local $o i32) (local $wide i32) (local $map i32) (local $pair i32)
  (local $a i32) (local $b i32) (local $nfun i32) (local $ne i32) (local $r i32) (local $f i32) (local $f0 i32)
  (local $la i32) (local $lb i32) (local $nca i32) (local $ncb i32) (local $na i32) (local $nb i32)
  (local $xa i32) (local $xb i32) (local $ra i32) (local $rb i32) (local $wa i32) (local $wb i32) (local $q i32)
  (local $c i32) (local $i i32) (local $j i32) (local $jend i32) (local $d i32) (local $ma i32) (local $maend i32)
  (local $mb i32) (local $mbend i32) (local $ta i32) (local $taend i32) (local $tb i32) (local $tbend i32)
  (local $pwa i32) (local $pwb i32) (local $many i32) (local $at i32) (local $geo i32) (local $k i32) (local $h3 i32)
  (local $px i32) (local $py i32) (local $pz i32) (local $qa i32) (local $qb i32) (local $ca i32) (local $cb i32)
  (local $to i32) (local $part i32) (local $w i32) (local $m i32)
  (local $abx f64) (local $aby f64) (local $abz f64) (local $r2 f64) (local $ea f64) (local $eb f64) (local $p f64)
  (local $ip f64) (local $t f64) (local $h f64) (local $cc f64) (local $ab f64) (local $u f64) (local $s0 f64)
  (local $e f64) (local $sx f64) (local $sy f64) (local $sz f64) (local $yz f64) (local $xz f64) (local $xy f64)
  (local $v0 f64) (local $v1 f64) (local $v2 f64) (local $v3 f64) (local $v4 f64) (local $v5 f64) (local $v6 f64)
  (local $v7 f64)
  (local.set $kind (i32.load offset=0 (local.get $bl)))
  (local.set $nr (i32.load offset=4 (local.get $bl)))
  (local.set $o (i32.add (i32.load offset=8 (local.get $bl)) (i32.shl (local.get $lane) (i32.const 3))))
  (local.set $wide (i32.load offset=12 (local.get $bl)))
  (local.set $nfun (i32.load offset=8 (local.get $kind)))
  (local.set $ne (i32.load offset=12 (local.get $kind)))
  (local.set $map
    (i32.add
      (i32.add (global.get $MAP4B)
        (i32.mul (i32.shr_u (i32.sub (local.get $bl) (global.get $BL4B)) (i32.const 5)) (i32.const 200)))
      (i32.shl (local.get $lane) (i32.const 2))))
  (local.set $pair (i32.load offset=16 (i32.add (local.get $bl) (i32.shl (local.get $lane) (i32.const 2)))))
  (if (i32.eq (local.get $pair) (i32.const -1))
    (then
      ;; no pair of shells in this lane
      (loop $none
        (i32.store (i32.add (local.get $map) (i32.shl (local.get $f) (i32.const 3))) (i32.const -1))
        (br_if $none (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nfun))))
      (block $done (loop $empty
        (br_if $done (i32.ge_u (local.get $r) (local.get $nr)))
        (f64.store (local.get $o) (f64.const 1.0))
        (local.set $o (i32.add (local.get $o) (local.get $wide)))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $empty)))
      (return)))
  (local.set $a (i32.add (global.get $SHL4B) (i32.and (local.get $pair) (i32.const 0xFFFF))))
  (local.set $b (i32.add (global.get $SHL4B) (i32.shr_u (local.get $pair) (i32.const 16))))
  (local.set $k (i32.load offset=4 (local.get $a)))
  (local.set $la (i32.load offset=0 (local.get $k)))
  (local.set $nca (i32.load offset=4 (local.get $k)))
  (local.set $na (i32.shl (i32.load offset=8 (local.get $k)) (i32.const 3)))
  (local.set $k (i32.load offset=4 (local.get $b)))
  (local.set $lb (i32.load offset=0 (local.get $k)))
  (local.set $ncb (i32.load offset=4 (local.get $k)))
  (local.set $nb (i32.shl (i32.load offset=8 (local.get $k)) (i32.const 3)))
  (local.set $xa (i32.load offset=12 (local.get $a)))
  (local.set $xb (i32.load offset=12 (local.get $b)))
  (local.set $wa (i32.add (i32.shl (local.get $la) (i32.const 1)) (i32.const 1)))
  (local.set $wb (i32.add (i32.shl (local.get $lb) (i32.const 1)) (i32.const 1)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  ;; a function's place: its two shells' functions along the radius, then their components
  (loop $function
    (local.set $q (i32.div_u (local.get $f) (i32.mul (local.get $wa) (local.get $wb))))
    (local.set $c (i32.rem_u (local.get $f) (i32.mul (local.get $wa) (local.get $wb))))
    (i32.store (i32.add (local.get $map) (i32.shl (local.get $f) (i32.const 3)))
      (call $b_place
        (i32.add
          (i32.add (i32.load offset=8 (local.get $a))
            (i32.mul (i32.div_u (local.get $q) (local.get $ncb)) (local.get $wa)))
          (i32.div_u (local.get $c) (local.get $wb)))
        (i32.add
          (i32.add (i32.load offset=8 (local.get $b))
            (i32.mul (i32.rem_u (local.get $q) (local.get $ncb)) (local.get $wb)))
          (i32.rem_u (local.get $c) (local.get $wb)))))
    (br_if $function (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nfun))))
  (local.set $ra (i32.load offset=0 (local.get $a)))
  (local.set $rb (i32.load offset=0 (local.get $b)))
  (local.set $abx (f64.sub (f64.load offset=0 (local.get $ra)) (f64.load offset=0 (local.get $rb))))
  (local.set $aby (f64.sub (f64.load offset=8 (local.get $ra)) (f64.load offset=8 (local.get $rb))))
  (local.set $abz (f64.sub (f64.load offset=16 (local.get $ra)) (f64.load offset=16 (local.get $rb))))
  (local.set $r2 (call $b_apart (local.get $a) (local.get $b)))
  (call $b_zero (global.get $E4B) (i32.const 2880))
  (call $b_zero (global.get $SUM4B) (i32.const 1600))
  ;; one pass a Gaussian of the first, inside it one a Gaussian of the second
  (loop $first
    (local.set $ea (f64.load (i32.add (local.get $xa) (local.get $i))))
    (local.set $jend
      (select (i32.add (local.get $i) (i32.const 8)) (local.get $nb) (i32.eq (local.get $a) (local.get $b))))
    (local.set $j (i32.const 0))
    (loop $second (block $next
      (local.set $eb (f64.load (i32.add (local.get $xb) (local.get $j))))
      (local.set $p (f64.add (local.get $ea) (local.get $eb)))
      (local.set $ip (f64.div (f64.const 1.0) (local.get $p)))
      (local.set $t (f64.mul (f64.mul (local.get $ea) (f64.mul (local.get $eb) (local.get $ip))) (local.get $r2)))
      (br_if $next (i32.eqz (f64.le (local.get $t) (global.get $b_END))))
      (local.set $h (f64.mul (f64.const 0.5) (local.get $ip)))
      (local.set $cc
        (f64.mul (f64.mul (f64.const 0x1.7a8ed2790487p+2) (local.get $ip)) (call $b_exp (f64.neg (local.get $t)))))
      (f64.store offset=0 (local.get $o) (local.get $p))
      ;; the pair's centre and the Hermite numbers, one pass an axis
      (local.set $d (i32.const 0))
      (loop $axis
        (local.set $ab
          (select (local.get $abx) (select (local.get $aby) (local.get $abz) (i32.eq (local.get $d) (i32.const 1)))
            (i32.eqz (local.get $d))))
        (local.set $t (f64.neg (f64.mul (f64.mul (local.get $eb) (local.get $ip)) (local.get $ab))))
        (local.set $u
          (f64.add (f64.load (i32.add (local.get $ra) (i32.shl (local.get $d) (i32.const 3)))) (local.get $t)))
        (f64.store offset=16 (i32.add (local.get $o) (i32.shl (local.get $d) (i32.const 4))) (local.get $u))
        (call $b_lay_axis (local.get $d) (local.get $la) (local.get $lb) (local.get $t)
          (f64.mul (f64.mul (local.get $ea) (local.get $ip)) (local.get $ab))
          (local.get $u) (local.get $eb) (local.get $h))
        (br_if $axis (i32.lt_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (i32.const 3))))
      (local.set $s0 (f64.mul (f64.const 0x1.e1feb0eafec2cp-1) (f64.sqrt (local.get $ip))))
      ;; one pass a component of the first shell, inside it one a component of the second: the coefficients without
      ;; their factors along the radius, then with each pair of those
      (local.set $at
        (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1300)) (i32.load offset=20 (local.get $kind))))
      (local.set $geo (global.get $GEO4B))
      (local.set $f0 (i32.const 0))
      (local.set $ma (i32.mul (local.get $la) (local.get $la)))
      (local.set $maend (i32.add (local.get $ma) (local.get $wa)))
      (loop $left
        (local.set $mb (i32.mul (local.get $lb) (local.get $lb)))
        (local.set $mbend (i32.add (local.get $mb) (local.get $wb)))
        (loop $right
          ;; eight bytes a coefficient of this function
          (local.set $many
            (i32.shl
              (i32.load8_u offset=0x1200
                (i32.add (i32.add (global.get $TAB4B) (i32.load offset=16 (local.get $kind))) (local.get $f0)))
              (i32.const 3)))
          (local.set $k (i32.const 0))
          (loop $clear
            (f64.store (i32.add (local.get $geo) (local.get $k)) (f64.const 0.0))
            (br_if $clear (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $many))))
          (local.set $v0 (f64.const 0.0))
          (local.set $v1 (f64.const 0.0))
          (local.set $v2 (f64.const 0.0))
          (local.set $v3 (f64.const 0.0))
          (local.set $v4 (f64.const 0.0))
          (local.set $v5 (f64.const 0.0))
          (local.set $v6 (f64.const 0.0))
          (local.set $v7 (f64.const 0.0))
          (local.set $taend (i32.load8_u offset=0x770 (i32.add (global.get $TAB4B) (local.get $ma))))
          (local.set $tbend (i32.load8_u offset=0x770 (i32.add (global.get $TAB4B) (local.get $mb))))
          (local.set $ta (i32.const 0))
          ;; one pass a term of the first component, inside it one a term of the second
          (loop $term
            (local.set $pwa
              (i32.add (global.get $TAB4B)
                (i32.add (i32.mul (local.get $ma) (i32.const 9)) (i32.mul (local.get $ta) (i32.const 3)))))
            (local.set $tb (i32.const 0))
            (loop $other
              (local.set $pwb
                (i32.add (global.get $TAB4B)
                  (i32.add (i32.mul (local.get $mb) (i32.const 9)) (i32.mul (local.get $tb) (i32.const 3)))))
              (local.set $e
                (f64.mul
                  (f64.load offset=0x400
                    (i32.add (global.get $TAB4B)
                      (i32.add (i32.mul (local.get $ma) (i32.const 24)) (i32.shl (local.get $ta) (i32.const 3)))))
                  (f64.load offset=0x400
                    (i32.add (global.get $TAB4B)
                      (i32.add (i32.mul (local.get $mb) (i32.const 24)) (i32.shl (local.get $tb) (i32.const 3)))))))
              ;; the two powers along each axis, 5 i + j
              (local.set $px
                (i32.add (i32.mul (i32.load8_u offset=0x780 (local.get $pwa)) (i32.const 5))
                  (i32.load8_u offset=0x780 (local.get $pwb))))
              (local.set $py
                (i32.add (i32.mul (i32.load8_u offset=0x781 (local.get $pwa)) (i32.const 5))
                  (i32.load8_u offset=0x781 (local.get $pwb))))
              (local.set $pz
                (i32.add (i32.mul (i32.load8_u offset=0x782 (local.get $pwa)) (i32.const 5))
                  (i32.load8_u offset=0x782 (local.get $pwb))))
              (local.set $k (i32.const 0))
              (loop $member
                (local.set $h3
                  (i32.add (global.get $TAB4B)
                    (i32.mul
                      (i32.load8_u (i32.add (local.get $at) (i32.shr_u (local.get $k) (i32.const 3))))
                      (i32.const 3))))
                (local.set $to (i32.add (local.get $geo) (local.get $k)))
                (f64.store (local.get $to)
                  (f64.add (f64.load (local.get $to))
                    (f64.mul (local.get $e)
                      (f64.mul
                        (f64.mul
                          (f64.load
                            (i32.add (global.get $E4B)
                              (i32.add (i32.shl (local.get $px) (i32.const 6))
                                (i32.shl (i32.load8_u offset=0x800 (local.get $h3)) (i32.const 3)))))
                          (f64.load offset=960
                            (i32.add (global.get $E4B)
                              (i32.add (i32.shl (local.get $py) (i32.const 6))
                                (i32.shl (i32.load8_u offset=0x801 (local.get $h3)) (i32.const 3))))))
                        (f64.load offset=1920
                          (i32.add (global.get $E4B)
                            (i32.add (i32.shl (local.get $pz) (i32.const 6))
                              (i32.shl (i32.load8_u offset=0x802 (local.get $h3)) (i32.const 3)))))))))
                (br_if $member (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $many))))
              ;; the eight sums of this term; from here on the three count bytes of $U4B
              (local.set $px (i32.add (global.get $U4B) (i32.shl (local.get $px) (i32.const 3))))
              (local.set $py (i32.add (global.get $U4B) (i32.shl (local.get $py) (i32.const 3))))
              (local.set $pz (i32.add (global.get $U4B) (i32.shl (local.get $pz) (i32.const 3))))
              (local.set $sx (f64.load offset=0 (local.get $px)))
              (local.set $sy (f64.load offset=120 (local.get $py)))
              (local.set $sz (f64.load offset=240 (local.get $pz)))
              (local.set $yz (f64.mul (local.get $sy) (local.get $sz)))
              (local.set $xz (f64.mul (local.get $sx) (local.get $sz)))
              (local.set $xy (f64.mul (local.get $sx) (local.get $sy)))
              (local.set $v0
                (f64.add (local.get $v0) (f64.mul (local.get $e) (f64.mul (local.get $sx) (local.get $yz)))))
              (local.set $v1
                (f64.add (local.get $v1)
                  (f64.mul (local.get $e)
                    (f64.add
                      (f64.add
                        (f64.mul (f64.load offset=360 (local.get $px)) (local.get $yz))
                        (f64.mul (f64.load offset=480 (local.get $py)) (local.get $xz)))
                      (f64.mul (f64.load offset=600 (local.get $pz)) (local.get $xy))))))
              (local.set $v2
                (f64.add (local.get $v2)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=720 (local.get $px)) (local.get $yz)))))
              (local.set $v3
                (f64.add (local.get $v3)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=840 (local.get $py)) (local.get $xz)))))
              (local.set $v4
                (f64.add (local.get $v4)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=960 (local.get $pz)) (local.get $xy)))))
              (local.set $v5
                (f64.add (local.get $v5)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=1080 (local.get $px)) (local.get $yz)))))
              (local.set $v6
                (f64.add (local.get $v6)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=1200 (local.get $py)) (local.get $xz)))))
              (local.set $v7
                (f64.add (local.get $v7)
                  (f64.mul (local.get $e) (f64.mul (f64.load offset=1320 (local.get $pz)) (local.get $xy)))))
              (br_if $other (i32.lt_u (local.tee $tb (i32.add (local.get $tb) (i32.const 1))) (local.get $tbend))))
            (br_if $term (i32.lt_u (local.tee $ta (i32.add (local.get $ta) (i32.const 1))) (local.get $taend))))
          ;; the factors along the radius, one pass a function of the first shell, inside it one a function of the
          ;; second; two Gaussians of one shell stand for both of their orders
          (local.set $q (i32.const 0))
          (local.set $qa (i32.const 0))
          (loop $outer
            (local.set $ca
              (i32.add (local.get $xa) (i32.mul (local.get $na) (i32.add (local.get $qa) (i32.const 1)))))
            (local.set $qb (i32.const 0))
            (loop $inner
              (local.set $cb
                (i32.add (local.get $xb) (i32.mul (local.get $nb) (i32.add (local.get $qb) (i32.const 1)))))
              (local.set $e
                (f64.mul
                  (f64.load (i32.add (local.get $ca) (local.get $i)))
                  (f64.load (i32.add (local.get $cb) (local.get $j)))))
              (if (i32.and
                    (i32.eq (local.get $a) (local.get $b))
                    (i32.ne (local.get $i) (local.get $j)))
                (then
                  (local.set $e
                    (f64.add (local.get $e)
                      (f64.mul
                        (f64.load (i32.add (local.get $ca) (local.get $j)))
                        (f64.load (i32.add (local.get $cb) (local.get $i))))))))
              (local.set $e (f64.mul (local.get $e) (local.get $cc)))
              ;; the row's coefficients of this function, 16 bytes from one to the next
              (local.set $part
                (i32.mul (local.get $q)
                  (i32.div_u (local.get $ne) (i32.mul (local.get $nca) (local.get $ncb)))))
              (local.set $to
                (i32.add (i32.add (local.get $o) (i32.const 64))
                  (i32.add (i32.shl (local.get $part) (i32.const 4))
                    (i32.shl (i32.sub (local.get $geo) (global.get $GEO4B)) (i32.const 1)))))
              (local.set $k (i32.const 0))
              (loop $member
                (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 1)))
                  (f64.mul (local.get $e) (f64.load (i32.add (local.get $geo) (local.get $k)))))
                (br_if $member (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $many))))
              ;; the eight sums over the Gaussians, 200 bytes a kind
              (local.set $e (f64.mul (local.get $e) (local.get $s0)))
              (local.set $to
                (i32.add (global.get $SUM4B)
                  (i32.shl
                    (i32.add (i32.mul (local.get $q) (i32.mul (local.get $wa) (local.get $wb))) (local.get $f0))
                    (i32.const 3))))
              (f64.store offset=0 (local.get $to)
                (f64.add (f64.load offset=0 (local.get $to)) (f64.mul (local.get $e) (local.get $v0))))
              (f64.store offset=200 (local.get $to)
                (f64.add (f64.load offset=200 (local.get $to)) (f64.mul (local.get $e) (local.get $v1))))
              (f64.store offset=400 (local.get $to)
                (f64.add (f64.load offset=400 (local.get $to)) (f64.mul (local.get $e) (local.get $v2))))
              (f64.store offset=600 (local.get $to)
                (f64.add (f64.load offset=600 (local.get $to)) (f64.mul (local.get $e) (local.get $v3))))
              (f64.store offset=800 (local.get $to)
                (f64.add (f64.load offset=800 (local.get $to)) (f64.mul (local.get $e) (local.get $v4))))
              (f64.store offset=1000 (local.get $to)
                (f64.add (f64.load offset=1000 (local.get $to)) (f64.mul (local.get $e) (local.get $v5))))
              (f64.store offset=1200 (local.get $to)
                (f64.add (f64.load offset=1200 (local.get $to)) (f64.mul (local.get $e) (local.get $v6))))
              (f64.store offset=1400 (local.get $to)
                (f64.add (f64.load offset=1400 (local.get $to)) (f64.mul (local.get $e) (local.get $v7))))
              (local.set $q (i32.add (local.get $q) (i32.const 1)))
              (br_if $inner (i32.lt_u (local.tee $qb (i32.add (local.get $qb) (i32.const 1))) (local.get $ncb))))
            (br_if $outer (i32.lt_u (local.tee $qa (i32.add (local.get $qa) (i32.const 1))) (local.get $nca))))
          (local.set $geo (i32.add (local.get $geo) (local.get $many)))
          (local.set $at (i32.add (local.get $at) (i32.shr_u (local.get $many) (i32.const 3))))
          (local.set $f0 (i32.add (local.get $f0) (i32.const 1)))
          (br_if $right (i32.lt_u (local.tee $mb (i32.add (local.get $mb) (i32.const 1))) (local.get $mbend))))
        (br_if $left (i32.lt_u (local.tee $ma (i32.add (local.get $ma) (i32.const 1))) (local.get $maend))))
      (local.set $o (i32.add (local.get $o) (local.get $wide)))
      (local.set $r (i32.add (local.get $r) (i32.const 1))))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $jend))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $na))))
  ;; the block's rows past the pair's last
  (block $done (loop $empty
    (br_if $done (i32.ge_u (local.get $r) (local.get $nr)))
    (f64.store (local.get $o) (f64.const 1.0))
    (local.set $o (i32.add (local.get $o) (local.get $wide)))
    (local.set $r (i32.add (local.get $r) (i32.const 1)))
    (br $empty)))
  ;; the sums to their places; the third triangle is the attraction's
  (local.set $f (i32.const 0))
  (loop $lay
    (local.set $m
      (i32.shl (i32.load (i32.add (local.get $map) (i32.shl (local.get $f) (i32.const 3)))) (i32.const 3)))
    (local.set $k (i32.const 0))
    (loop $matrix
      (f64.store
        (i32.add (global.get $ONE4B)
          (i32.add
            (i32.mul (i32.add (local.get $k) (i32.gt_u (local.get $k) (i32.const 1))) (local.get $w))
            (local.get $m)))
        (f64.load
          (i32.add (global.get $SUM4B)
            (i32.add (i32.mul (local.get $k) (i32.const 200)) (i32.shl (local.get $f) (i32.const 3))))))
      (br_if $matrix (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 8))))
    (br_if $lay (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nfun)))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B3: the Boys function, the Hermite integrals of a read, two lanes, and what is built on them

;; $b_boys(m, t): F_0 to F_m at two arguments, each lane by its own branch (WIDE.md B3; referee `boys`, `near`,
;; `far`).
;;   m: the highest order, 0 to 8. t: two arguments, 0 or over.
;; Reads $BOYS4B. Writes $F4B, order k at 16 k.
;; Must not break: far, 1/T first and each order from the one below it; near, the nearest knot, ties to even, and
;; seven terms of Taylor's series nested from the last; the lane not taken stands at 48 or at 0 meanwhile.
(func $b_boys (param $m i32) (param $t v128)
  (local $mask v128) (local $in i32) (local $i v128) (local $f v128) (local $u v128) (local $pa i32) (local $pb i32)
  (local $o i32) (local $end i32) (local $odd v128)
  (local $d v128) (local $d2 v128) (local $d3 v128) (local $d4 v128) (local $d5 v128) (local $d6 v128)
  (local $c0 v128) (local $c1 v128) (local $c2 v128) (local $c3 v128) (local $c4 v128) (local $c5 v128)
  (local $c6 v128)
  ;; all ones in a lane under 48
  (local.set $mask (f64x2.lt (local.get $t) (f64x2.splat (global.get $b_END))))
  (local.set $in (i64x2.bitmask (local.get $mask)))
  (local.set $o (global.get $F4B))
  (local.set $end (i32.add (local.get $o) (i32.shl (local.get $m) (i32.const 4))))
  (if (i32.ne (local.get $in) (i32.const 3))
    (then
      ;; far: F_0 = sqrt((pi / 4) / T), then up by (2 k + 1) / (2 T)
      (local.set $i
        (f64x2.div (f64x2.splat (f64.const 1.0))
          (v128.bitselect (f64x2.splat (global.get $b_END)) (local.get $t) (local.get $mask))))
      (local.set $f (f64x2.sqrt (f64x2.mul (f64x2.splat (global.get $b_PI_4)) (local.get $i))))
      (local.set $i (f64x2.mul (f64x2.splat (f64.const 0.5)) (local.get $i)))
      (v128.store (local.get $o) (local.get $f))
      (local.set $odd (f64x2.splat (f64.const 1.0)))
      ;; one pass an order over the first
      (block $done (loop $up
        (br_if $done (i32.ge_u (local.get $o) (local.get $end)))
        (local.set $f (f64x2.mul (f64x2.mul (local.get $odd) (local.get $i)) (local.get $f)))
        (local.set $o (i32.add (local.get $o) (i32.const 16)))
        (v128.store (local.get $o) (local.get $f))
        (local.set $odd (f64x2.add (local.get $odd) (f64x2.splat (f64.const 2.0))))
        (br $up)))
      (if (i32.eqz (local.get $in)) (then (return)))
      (local.set $o (global.get $F4B))
      (local.set $t (v128.and (local.get $t) (local.get $mask)))))
  ;; near: the nearest knot's row of each lane, and what the argument is short of it
  (local.set $u
    (f64x2.add (f64x2.mul (local.get $t) (f64x2.splat (global.get $b_KNOTS))) (f64x2.splat (global.get $b_NEAR))))
  (local.set $pa (i32.add (global.get $BOYS4B) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 120))))
  (local.set $pb (i32.add (global.get $BOYS4B) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 120))))
  (local.set $d
    (f64x2.sub
      (f64x2.mul (f64x2.sub (local.get $u) (f64x2.splat (global.get $b_NEAR))) (f64x2.splat (global.get $b_KNOT)))
      (local.get $t)))
  (local.set $d2 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.5))))
  (local.set $d3 (f64x2.mul (local.get $d) (f64x2.splat (global.get $b_I3))))
  (local.set $d4 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.25))))
  (local.set $d5 (f64x2.mul (local.get $d) (f64x2.splat (global.get $b_I5))))
  (local.set $d6 (f64x2.mul (local.get $d) (f64x2.splat (global.get $b_I6))))
  (local.set $c0 (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa))))
  (local.set $c1 (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa))))
  (local.set $c2 (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa))))
  (local.set $c3 (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa))))
  (local.set $c4 (v128.load64_lane offset=32 1 (local.get $pb) (v128.load64_zero offset=32 (local.get $pa))))
  (local.set $c5 (v128.load64_lane offset=40 1 (local.get $pb) (v128.load64_zero offset=40 (local.get $pa))))
  ;; one pass an order: seven neighbours of the table's row, moved on by one
  (loop $order
    (local.set $c6 (v128.load64_lane offset=48 1 (local.get $pb) (v128.load64_zero offset=48 (local.get $pa))))
    (local.set $f
      (f64x2.add (local.get $c0)
        (f64x2.mul (local.get $d)
          (f64x2.add (local.get $c1)
            (f64x2.mul (local.get $d2)
              (f64x2.add (local.get $c2)
                (f64x2.mul (local.get $d3)
                  (f64x2.add (local.get $c3)
                    (f64x2.mul (local.get $d4)
                      (f64x2.add (local.get $c4)
                        (f64x2.mul (local.get $d5)
                          (f64x2.add (local.get $c5) (f64x2.mul (local.get $d6) (local.get $c6))))))))))))))
    (if (i32.ne (local.get $in) (i32.const 3))
      (then (local.set $f (v128.bitselect (local.get $f) (v128.load (local.get $o)) (local.get $mask)))))
    (v128.store (local.get $o) (local.get $f))
    (local.set $c0 (local.get $c1))
    (local.set $c1 (local.get $c2))
    (local.set $c2 (local.get $c3))
    (local.set $c3 (local.get $c4))
    (local.set $c4 (local.get $c5))
    (local.set $c5 (local.get $c6))
    (local.set $pa (i32.add (local.get $pa) (i32.const 8)))
    (local.set $pb (i32.add (local.get $pb) (i32.const 8)))
    (br_if $order (i32.le_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $end)))))

;; $b_hermite(m, al, x, y, z, th) -> i32: the Hermite integrals R up to order m, times th (WIDE.md B3; referee
;; `hermite`).
;;   m: 0 to 8. al: the exponents. x, y, z: the distances, bohr. th: a factor. Two reads side by side, one a lane.
;; Result: the address of the first of them in $R4B, the place k of the table at 16 k, 1 to 165 of them.
;; Writes $F4B, $DIST4B and both sets of $R4B.
;; Must not break: the argument's grouping; F_k times the running product of th with k factors of -2 al; a turn reads
;; the turn before's numbers alone, for it reads one set and writes the other; a step of two terms adds the second to
;; the first.
(func $b_hermite (param $m i32) (param $al v128) (param $x v128) (param $y v128) (param $z v128) (param $th v128)
  (result i32)
  (local $w v128) (local $f i32) (local $l i32) (local $r i32) (local $old i32) (local $e i32) (local $end i32)
  (call $b_boys (local.get $m)
    (f64x2.mul (local.get $al)
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $x) (local.get $x)) (f64x2.mul (local.get $y) (local.get $y)))
        (f64x2.mul (local.get $z) (local.get $z)))))
  (local.set $r (global.get $R4B))
  (local.set $f (global.get $F4B))
  (if (i32.eqz (local.get $m))
    (then
      (v128.store (local.get $r) (f64x2.mul (v128.load (local.get $f)) (local.get $th)))
      (return (local.get $r))))
  (v128.store offset=0 (global.get $DIST4B) (local.get $x))
  (v128.store offset=16 (global.get $DIST4B) (local.get $y))
  (v128.store offset=32 (global.get $DIST4B) (local.get $z))
  ;; the orders of the Boys function, each with its factor
  (local.set $w (f64x2.mul (local.get $al) (f64x2.splat (f64.const -2.0))))
  (v128.store (local.get $f) (f64x2.mul (v128.load (local.get $f)) (local.get $th)))
  (local.set $end (i32.add (local.get $f) (i32.shl (local.get $m) (i32.const 4))))
  (loop $factor
    (local.set $f (i32.add (local.get $f) (i32.const 16)))
    (local.set $th (f64x2.mul (local.get $th) (local.get $w)))
    (v128.store (local.get $f) (f64x2.mul (v128.load (local.get $f)) (local.get $th)))
    (br_if $factor (i32.lt_u (local.get $f) (local.get $end))))
  (v128.store (local.get $r) (v128.load (local.get $f)))
  (local.set $old (i32.add (local.get $r) (i32.const 2640)))
  ;; one pass a turn: every place up to order l from the lower orders of the turn before; sixteen bytes back a turn on
  ;; the Boys function
  (loop $turn
    (local.set $e (local.get $r))
    (local.set $r (local.get $old))
    (local.set $old (local.get $e))
    (local.set $l (i32.add (local.get $l) (i32.const 8)))
    (local.set $f (i32.sub (local.get $f) (i32.const 16)))
    (v128.store (local.get $r) (v128.load (local.get $f)))
    ;; the places whose step has one term
    (local.set $e (global.get $PLAIN4B))
    (local.set $end (i32.add (local.get $e) (i32.load offset=0 (i32.add (global.get $UPTO4B) (local.get $l)))))
    (loop $plain
      (v128.store (i32.add (local.get $r) (i32.load16_u offset=0 (local.get $e)))
        (f64x2.mul
          (v128.load (i32.add (global.get $DIST4B) (i32.load8_u offset=6 (local.get $e))))
          (v128.load (i32.add (local.get $old) (i32.load16_u offset=2 (local.get $e))))))
      (br_if $plain (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 8))) (local.get $end))))
    ;; the places whose step has two
    (local.set $e (global.get $TWICE4B))
    (local.set $end (i32.add (local.get $e) (i32.load offset=4 (i32.add (global.get $UPTO4B) (local.get $l)))))
    (block $done (loop $twice
      (br_if $done (i32.ge_u (local.get $e) (local.get $end)))
      (v128.store (i32.add (local.get $r) (i32.load16_u offset=0 (local.get $e)))
        (f64x2.add
          (f64x2.mul
            (v128.load (i32.add (global.get $DIST4B) (i32.load8_u offset=6 (local.get $e))))
            (v128.load (i32.add (local.get $old) (i32.load16_u offset=2 (local.get $e)))))
          (f64x2.mul
            (v128.load (i32.add (global.get $FACT4B) (i32.load8_u offset=7 (local.get $e))))
            (v128.load (i32.add (local.get $old) (i32.load16_u offset=4 (local.get $e)))))))
      (local.set $e (i32.add (local.get $e) (i32.const 8)))
      (br $twice)))
    (br_if $turn (i32.gt_u (local.get $f) (global.get $F4B))))
  (local.get $r))

;; $b_lay_pull(): the attraction to the nuclei that have their charge, stage 2's third triangle; then the one-electron
;; numbers with the field in them, T + V + F r + (G / 2) r^2 (WIDE.md B3; referee `Wide4::lay_pull`).
;; Reads $ROWS4B, $IN4B, $ONE4B and the field @528. Writes $ONE4B, $CORE4B and the bytes of stage 2 @584.
;; Must not break: the nuclei as they stand outside, the rows inside, a function's coefficients in their order.
(func $b_lay_pull
  (local $bl i32) (local $blend i32) (local $kind i32) (local $l i32) (local $nfun i32) (local $wide i32)
  (local $in i32)
  (local $inend i32) (local $row i32) (local $rend i32) (local $first i32) (local $count i32) (local $cend i32)
  (local $at i32) (local $r i32) (local $c i32) (local $n i32) (local $x i32) (local $xend i32) (local $map i32)
  (local $w i32) (local $to i32) (local $k i32) (local $v v128) (local $th v128) (local $ax v128) (local $ay v128)
  (local $az v128)
  (local $fx v128) (local $fy v128) (local $fz v128) (local $gx v128) (local $gy v128) (local $gz v128)
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $bl (global.get $BL4B))
  (local.set $blend (i32.add (local.get $bl) (i32.shl (i32.load offset=680 (global.get $H4B)) (i32.const 5))))
  (local.set $inend
    (i32.add (global.get $IN4B) (i32.shl (i32.load offset=640 (global.get $H4B)) (i32.const 5))))
  (local.set $map (global.get $MAP4B))
  ;; one pass a block
  (loop $block
    (local.set $kind (i32.load offset=0 (local.get $bl)))
    (local.set $l (i32.load offset=0 (local.get $kind)))
    (local.set $nfun (i32.load offset=8 (local.get $kind)))
    (local.set $wide (i32.load offset=12 (local.get $bl)))
    (local.set $first (i32.load offset=8 (local.get $bl)))
    (local.set $rend
      (i32.add (local.get $first) (i32.mul (i32.load offset=4 (local.get $bl)) (local.get $wide))))
    (call $b_zero (global.get $ACC4B) (i32.shl (local.get $nfun) (i32.const 4)))
    (local.set $in (global.get $IN4B))
    ;; one pass a nucleus, inside it one a row
    (loop $nucleus
      (if (i32.load offset=28 (local.get $in))
        (then
          (local.set $th
            (f64x2.splat
              (f64.neg
                (f64.mul (f64.convert_i32_s (i32.load offset=28 (local.get $in)))
                  (f64.const 0x1.0fefbe1c2b6c9p+0)))))
          (local.set $ax (v128.load64_splat offset=0 (local.get $in)))
          (local.set $ay (v128.load64_splat offset=8 (local.get $in)))
          (local.set $az (v128.load64_splat offset=16 (local.get $in)))
          (local.set $row (local.get $first))
          (block $done (loop $rows
            (br_if $done (i32.ge_u (local.get $row) (local.get $rend)))
            (local.set $r
              (call $b_hermite (local.get $l) (v128.load offset=0 (local.get $row))
                (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $ax))
                (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $ay))
                (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $az))
                (local.get $th)))
            (local.set $c (i32.add (local.get $row) (i32.const 64)))
            (local.set $count
              (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1200)) (i32.load offset=16 (local.get $kind))))
            (local.set $cend (i32.add (local.get $count) (local.get $nfun)))
            (local.set $at
              (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1300)) (i32.load offset=20 (local.get $kind))))
            (local.set $x (global.get $ACC4B))
            ;; one pass a function, inside it one a coefficient
            (loop $function
              (local.set $v (v128.load (local.get $x)))
              (local.set $n (i32.load8_u (local.get $count)))
              (loop $member
                (local.set $v
                  (f64x2.add (local.get $v)
                    (f64x2.mul (v128.load (local.get $c))
                      (v128.load
                        (i32.add (local.get $r) (i32.shl (i32.load8_u (local.get $at)) (i32.const 4)))))))
                (local.set $c (i32.add (local.get $c) (i32.const 16)))
                (local.set $at (i32.add (local.get $at) (i32.const 1)))
                (br_if $member (local.tee $n (i32.sub (local.get $n) (i32.const 1)))))
              (v128.store (local.get $x) (local.get $v))
              (local.set $x (i32.add (local.get $x) (i32.const 16)))
              (br_if $function
                (i32.lt_u (local.tee $count (i32.add (local.get $count) (i32.const 1))) (local.get $cend))))
            (local.set $row (i32.add (local.get $row) (local.get $wide)))
            (br $rows)))))
      (br_if $nucleus (i32.lt_u (local.tee $in (i32.add (local.get $in) (i32.const 32))) (local.get $inend))))
    ;; each lane to its places
    (local.set $to (i32.add (global.get $ONE4B) (i32.shl (local.get $w) (i32.const 1))))
    (local.set $x (global.get $ACC4B))
    (local.set $xend (i32.add (local.get $x) (i32.shl (local.get $nfun) (i32.const 4))))
    (local.set $at (local.get $map))
    (loop $lay
      (local.set $k (i32.load offset=0 (local.get $at)))
      (if (i32.ne (local.get $k) (i32.const -1))
        (then
          (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 3)))
            (f64.load offset=0 (local.get $x)))))
      (local.set $k (i32.load offset=4 (local.get $at)))
      (if (i32.ne (local.get $k) (i32.const -1))
        (then
          (f64.store (i32.add (local.get $to) (i32.shl (local.get $k) (i32.const 3)))
            (f64.load offset=8 (local.get $x)))))
      (local.set $at (i32.add (local.get $at) (i32.const 8)))
      (br_if $lay (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 16))) (local.get $xend))))
    (local.set $map (i32.add (local.get $map) (i32.const 200)))
    (br_if $block (i32.lt_u (local.tee $bl (i32.add (local.get $bl) (i32.const 32))) (local.get $blend))))
  (i32.store offset=584 (global.get $H4B) (i32.mul (local.get $w) (i32.const 9)))  ;; stage 2's bytes
  ;; the one-electron numbers, two places a pass: an electron's charge is -1, so the field adds
  (local.set $fx (v128.load64_splat offset=528 (global.get $H4B)))
  (local.set $fy (v128.load64_splat offset=536 (global.get $H4B)))
  (local.set $fz (v128.load64_splat offset=544 (global.get $H4B)))
  (local.set $gx (f64x2.mul (f64x2.splat (f64.const 0.5)) (v128.load64_splat offset=552 (global.get $H4B))))
  (local.set $gy (f64x2.mul (f64x2.splat (f64.const 0.5)) (v128.load64_splat offset=560 (global.get $H4B))))
  (local.set $gz (f64x2.mul (f64x2.splat (f64.const 0.5)) (v128.load64_splat offset=568 (global.get $H4B))))
  (local.set $k (i32.const 0))
  (loop $core
    (local.set $at (i32.add (i32.add (global.get $ONE4B) (local.get $w)) (local.get $k)))
    (local.set $v
      (f64x2.add (v128.load (local.get $at))
        (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $fx) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $fy) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $fz) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $gx) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $gy) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (local.set $v
      (f64x2.add (local.get $v)
        (f64x2.mul (local.get $gz) (v128.load (local.tee $at (i32.add (local.get $at) (local.get $w)))))))
    (v128.store (i32.add (global.get $CORE4B) (local.get $k)) (local.get $v))
    (br_if $core (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $w)))))

;; $b_meet(bi, lane, bj): one pair of shells against the two of a block, one a lane (WIDE.md B3; referee
;; `Wide4::meet`).
;;   bi, bj: rows of $BL4B. lane: the pair of bi, 0 or 1.
;; Writes $ACC4B, a function of the first pair a row, 16 bytes a function of the second; $X4B is its scratch, a
;; Hermite place of the first a row.
;; Must not break: the rows of the first outside and of the second inside; in a row of the second each sum takes that
;; row's coefficients in their order; then the first's coefficients in theirs, the odd orders with their sign turned.
(func $b_meet (param $bi i32) (param $lane i32) (param $bj i32)
  (local $ki i32) (local $kj i32) (local $li i32) (local $m i32) (local $nfj i32) (local $nfi i32) (local $nr i32)
  (local $bra i32) (local $row i32) (local $rfirst i32) (local $rend i32) (local $widei i32) (local $widej i32)
  (local $xend i32) (local $x i32) (local $r i32) (local $hop i32) (local $hops i32) (local $c i32) (local $count i32)
  (local $cfirst i32) (local $cend i32) (local $n i32) (local $acc i32) (local $at i32) (local $t i32) (local $g i32)
  (local $ci i32) (local $f i32)
  (local $p v128) (local $q v128) (local $s v128) (local $ax v128) (local $ay v128) (local $az v128) (local $v v128)
  (local.set $ki (i32.load offset=0 (local.get $bi)))
  (local.set $kj (i32.load offset=0 (local.get $bj)))
  (local.set $li (i32.load offset=0 (local.get $ki)))
  (local.set $m (i32.add (local.get $li) (i32.load offset=0 (local.get $kj))))
  (local.set $nfi (i32.load offset=8 (local.get $ki)))
  ;; sixteen bytes a function of the second
  (local.set $nfj (i32.shl (i32.load offset=8 (local.get $kj)) (i32.const 4)))
  (local.set $widei (i32.load offset=12 (local.get $bi)))
  (local.set $widej (i32.load offset=12 (local.get $bj)))
  (call $b_zero (global.get $ACC4B) (i32.mul (local.get $nfi) (local.get $nfj)))
  (local.set $rfirst (i32.load offset=8 (local.get $bj)))
  (local.set $rend
    (i32.add (local.get $rfirst) (i32.mul (i32.load offset=4 (local.get $bj)) (local.get $widej))))
  ;; the places of the sums of powers of the two pairs, and how many coefficients each function of the second has
  (local.set $hops
    (i32.load
      (i32.add (global.get $HOPAT4B)
        (i32.add (i32.mul (local.get $li) (i32.const 40))
          (i32.shl
            (i32.div_u
              (i32.sub (local.get $kj) (i32.add (global.get $TAB4B) (i32.const 0x640)))
              (i32.const 24))
            (i32.const 2))))))
  (local.set $cfirst
    (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1200)) (i32.load offset=16 (local.get $kj))))
  (local.set $cend (i32.add (local.get $cfirst) (i32.load offset=8 (local.get $kj))))
  (local.set $xend
    (i32.add (global.get $X4B) (i32.mul (i32.load offset=4 (local.get $ki)) (local.get $nfj))))
  (local.set $bra (i32.add (i32.load offset=8 (local.get $bi)) (i32.shl (local.get $lane) (i32.const 3))))
  (local.set $nr (i32.load offset=4 (local.get $bi)))
  (if (i32.eqz (local.get $nr)) (then (return)))
  ;; one pass a row of the first pair
  (loop $first
    (local.set $p (v128.load64_splat offset=0 (local.get $bra)))
    (local.set $ax (v128.load64_splat offset=16 (local.get $bra)))
    (local.set $ay (v128.load64_splat offset=32 (local.get $bra)))
    (local.set $az (v128.load64_splat offset=48 (local.get $bra)))
    (call $b_zero (global.get $X4B) (i32.sub (local.get $xend) (global.get $X4B)))
    (local.set $row (local.get $rfirst))
    ;; one pass a row of the second
    (block $done (loop $second
      (br_if $done (i32.ge_u (local.get $row) (local.get $rend)))
      (local.set $q (v128.load offset=0 (local.get $row)))
      (local.set $s
        (f64x2.div (f64x2.splat (f64.const 1.0)) (f64x2.add (local.get $p) (local.get $q))))
      (local.set $r
        (call $b_hermite (local.get $m)
          (f64x2.mul (f64x2.mul (local.get $p) (local.get $q)) (local.get $s))
          (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $ax))
          (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $ay))
          (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $az))
          (f64x2.sqrt (local.get $s))))
      (local.set $hop (local.get $hops))
      (local.set $x (global.get $X4B))
      ;; one pass a Hermite place of the first, inside it one a function of the second, inside that one a coefficient
      (loop $place
        (local.set $c (i32.add (local.get $row) (i32.const 64)))
        (local.set $count (local.get $cfirst))
        (loop $function
          (local.set $v (v128.load (local.get $x)))
          (local.set $n (i32.load8_u (local.get $count)))
          (loop $member
            (local.set $v
              (f64x2.add (local.get $v)
                (f64x2.mul (v128.load (local.get $c))
                  (v128.load (i32.add (local.get $r) (i32.load16_u (local.get $hop)))))))
            (local.set $c (i32.add (local.get $c) (i32.const 16)))
            (local.set $hop (i32.add (local.get $hop) (i32.const 2)))
            (br_if $member (local.tee $n (i32.sub (local.get $n) (i32.const 1)))))
          (v128.store (local.get $x) (local.get $v))
          (local.set $x (i32.add (local.get $x) (i32.const 16)))
          (br_if $function
            (i32.lt_u (local.tee $count (i32.add (local.get $count) (i32.const 1))) (local.get $cend))))
        (br_if $place (i32.lt_u (local.get $x) (local.get $xend))))
      (local.set $row (i32.add (local.get $row) (local.get $widej)))
      (br $second)))
    ;; by the first's coefficients, one pass a function of it
    (local.set $ci (i32.add (local.get $bra) (i32.const 64)))
    (local.set $at
      (i32.add (i32.add (global.get $TAB4B) (i32.const 0x1300)) (i32.load offset=20 (local.get $ki))))
    (local.set $acc (global.get $ACC4B))
    (local.set $f (i32.const 0))
    (loop $left
      (local.set $n
        (i32.load8_u offset=0x1200
          (i32.add (i32.add (global.get $TAB4B) (i32.load offset=16 (local.get $ki))) (local.get $f))))
      (loop $weight
        (local.set $t (i32.load8_u (local.get $at)))
        (local.set $s (v128.load64_splat (local.get $ci)))
        ;; the places of order 1 and of order 3
        (if (i32.or
              (i32.lt_u (i32.sub (local.get $t) (i32.const 1)) (i32.const 3))
              (i32.lt_u (i32.sub (local.get $t) (i32.const 10)) (i32.const 10)))
          (then (local.set $s (f64x2.neg (local.get $s)))))
        (local.set $x (i32.add (global.get $X4B) (i32.mul (local.get $t) (local.get $nfj))))
        (local.set $g (i32.const 0))
        ;; one pass a function of the second
        (loop $right
          (v128.store (i32.add (local.get $acc) (local.get $g))
            (f64x2.add (v128.load (i32.add (local.get $acc) (local.get $g)))
              (f64x2.mul (local.get $s) (v128.load (i32.add (local.get $x) (local.get $g))))))
          (br_if $right (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 16))) (local.get $nfj))))
        (local.set $ci (i32.add (local.get $ci) (i32.const 16)))
        (local.set $at (i32.add (local.get $at) (i32.const 1)))
        (br_if $weight (local.tee $n (i32.sub (local.get $n) (i32.const 1)))))
      (local.set $acc (i32.add (local.get $acc) (local.get $nfj)))
      (br_if $left (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nfi))))
    (local.set $bra (i32.add (local.get $bra) (local.get $widei)))
    (br_if $first (local.tee $nr (i32.sub (local.get $nr) (i32.const 1))))))

;; $b_put_push(m1, m2, w, v): a number of the repulsion to its place under the diagonal.
;;   m1, m2: two pairs of functions. w: the numbers of a row.
(func $b_put_push (param $m1 i32) (param $m2 i32) (param $w i32) (param $v f64)
  (f64.store
    (i32.add (global.get $TWO4B)
      (i32.shl
        (if (result i32) (i32.gt_u (local.get $m1) (local.get $m2))
          (then (i32.add (i32.mul (local.get $m1) (local.get $w)) (local.get $m2)))
          (else (i32.add (i32.mul (local.get $m2) (local.get $w)) (local.get $m1))))
        (i32.const 3)))
    (local.get $v)))

;; $b_lay_push(): stage 3, the repulsion: w rows of w, (ij|kl) at row (ij), place (kl), 0 at a padding place (WIDE.md
;; B3; referee `Wide4::lay_push`).
;; Reads $BL4B, $MAP4B and what $b_meet reads. Writes $TWO4B.
;; Must not break: the blocks, their lanes and their functions in rising order, the first lane of a result before the
;; second: where two numbers have one place, the last one written stands.
(func $b_lay_push
  (local $w i32) (local $bi i32) (local $bj i32) (local $end i32) (local $lane i32) (local $nfi i32) (local $nfj i32)
  (local $mi i32) (local $mj i32) (local $f i32) (local $g i32) (local $v i32) (local $m1 i32) (local $m2 i32)
  (local $at i32)
  (local.set $w (i32.load offset=660 (global.get $H4B)))
  (call $b_zero (global.get $TWO4B) (i32.shl (i32.mul (local.get $w) (local.get $w)) (i32.const 3)))
  (local.set $bi (global.get $BL4B))
  (local.set $mi (global.get $MAP4B))
  (local.set $end (i32.add (local.get $bi) (i32.shl (i32.load offset=680 (global.get $H4B)) (i32.const 5))))
  ;; one pass a block, inside it one a pair of it, inside that one a block from its own on
  (loop $block
    (local.set $nfi (i32.load offset=8 (i32.load offset=0 (local.get $bi))))
    (local.set $lane (i32.const 0))
    (loop $pair
      (if (i32.ne
            (i32.load offset=16 (i32.add (local.get $bi) (i32.shl (local.get $lane) (i32.const 2))))
            (i32.const -1))
        (then
          (local.set $bj (local.get $bi))
          (local.set $mj (local.get $mi))
          (loop $other
            (local.set $nfj (i32.load offset=8 (i32.load offset=0 (local.get $bj))))
            (call $b_meet (local.get $bi) (local.get $lane) (local.get $bj))
            (local.set $v (global.get $ACC4B))
            (local.set $f (i32.const 0))
            ;; one pass a function of the first pair, inside it one a function of the second
            (loop $first
              (local.set $m1
                (i32.load
                  (i32.add (i32.add (local.get $mi) (i32.shl (local.get $f) (i32.const 3)))
                    (i32.shl (local.get $lane) (i32.const 2)))))
              (local.set $at (local.get $mj))
              (local.set $g (local.get $nfj))
              (loop $second
                (call $b_put_push (local.get $m1) (i32.load offset=0 (local.get $at)) (local.get $w)
                  (f64.load offset=0 (local.get $v)))
                (local.set $m2 (i32.load offset=4 (local.get $at)))
                (if (i32.ne (local.get $m2) (i32.const -1))
                  (then
                    (call $b_put_push (local.get $m1) (local.get $m2) (local.get $w)
                      (f64.load offset=8 (local.get $v)))))
                (local.set $at (i32.add (local.get $at) (i32.const 8)))
                (local.set $v (i32.add (local.get $v) (i32.const 16)))
                (br_if $second (local.tee $g (i32.sub (local.get $g) (i32.const 1)))))
              (br_if $first (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $nfi))))
            (local.set $mj (i32.add (local.get $mj) (i32.const 200)))
            (br_if $other (i32.lt_u (local.tee $bj (i32.add (local.get $bj) (i32.const 32))) (local.get $end))))))
      (br_if $pair (i32.lt_u (local.tee $lane (i32.add (local.get $lane) (i32.const 1))) (i32.const 2))))
    (local.set $mi (i32.add (local.get $mi) (i32.const 200)))
    (br_if $block (i32.lt_u (local.tee $bi (i32.add (local.get $bi) (i32.const 32))) (local.get $end))))
  (call $b_mirror (global.get $TWO4B) (local.get $w) (i32.shl (local.get $w) (i32.const 3))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B4: the mean field

;; $b_lay_factor() -> i32: Cholesky's factor of the overlap, by panels, and the rows of its inverse, the first
;; orthonormal set (WIDE.md B4; referee `Wide4::lay_factor`).
;; Result: 1; 0 where a pivot stands under 1e-8.
;; Reads the overlap in $ONE4B. Writes $LOW4B and $ORB4B; $A4B holds the factor by rows meanwhile.
;; Must not break: each number less its products in rising order; the inverse's row less the factor's numbers times
;; the rows before it, in rising order, then over the pivot.
(func $b_lay_factor (result i32)
  (local $n i32) (local $st i32) (local $n4 i32) (local $i i32) (local $j i32) (local $ai i32) (local $aj i32)
  (local $oi i32) (local $k i32) (local $kend i32) (local $m i32) (local $from i32) (local $s f64) (local $x v128)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (call $b_zero (global.get $LOW4B) (i32.shl (i32.mul (local.get $n4) (local.get $n4)) (i32.const 3)))
  (call $b_zero (global.get $ORB4B) (i32.mul (local.get $n) (local.get $st)))
  (call $b_zero (global.get $A4B) (i32.mul (local.get $n) (local.get $st)))
  (local.set $ai (global.get $A4B))
  (local.set $oi (global.get $ORB4B))
  ;; one pass a row
  (loop $row
    (local.set $aj (global.get $A4B))
    (local.set $j (i32.const 0))
    ;; one pass a number of it, the last the pivot
    (loop $member
      (local.set $s
        (f64.load
          (i32.add (global.get $ONE4B)
            (i32.shl (i32.add (call $b_row (local.get $i)) (local.get $j)) (i32.const 3)))))
      (local.set $k (i32.const 0))
      (local.set $kend (i32.shl (local.get $j) (i32.const 3)))
      (block $done (loop $term
        (br_if $done (i32.ge_u (local.get $k) (local.get $kend)))
        (local.set $s
          (f64.sub (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $ai) (local.get $k)))
              (f64.load (i32.add (local.get $aj) (local.get $k))))))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br $term)))
      (if (i32.lt_u (local.get $j) (local.get $i))
        (then
          (f64.store (i32.add (local.get $ai) (local.get $k))
            (f64.div (local.get $s) (f64.load (i32.add (local.get $aj) (local.get $k)))))))
      (local.set $aj (i32.add (local.get $aj) (local.get $st)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (if (i32.eqz (f64.ge (local.get $s) (f64.const 0x1.5798ee2308c3ap-27))) (then (return (i32.const 0))))
    (local.set $s (f64.sqrt (local.get $s)))
    (f64.store (i32.add (local.get $ai) (local.get $k)) (local.get $s))
    (f64.store (i32.add (local.get $oi) (local.get $k)) (f64.const 1.0))
    ;; the inverse's row, one pass a row before it, two numbers at once; a place past the diagonal takes 0 times it
    (local.set $from (global.get $ORB4B))
    (local.set $k (i32.const 0))
    (block $done (loop $before
      (br_if $done (i32.ge_u (local.get $k) (local.get $i)))
      (local.set $x
        (v128.load64_splat (i32.add (local.get $ai) (i32.shl (local.get $k) (i32.const 3)))))
      (local.set $m (i32.const 0))
      (loop $wide
        (v128.store (i32.add (local.get $oi) (local.get $m))
          (f64x2.sub (v128.load (i32.add (local.get $oi) (local.get $m)))
            (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $from) (local.get $m))))))
        (br_if $wide
          (i32.le_u (local.tee $m (i32.add (local.get $m) (i32.const 16))) (i32.shl (local.get $k) (i32.const 3)))))
      (local.set $from (i32.add (local.get $from) (local.get $st)))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (br $before)))
    (local.set $x (f64x2.splat (local.get $s)))
    (local.set $m (i32.const 0))
    (loop $over
      (v128.store (i32.add (local.get $oi) (local.get $m))
        (f64x2.div (v128.load (i32.add (local.get $oi) (local.get $m))) (local.get $x)))
      (br_if $over
        (i32.le_u (local.tee $m (i32.add (local.get $m) (i32.const 16))) (i32.shl (local.get $i) (i32.const 3)))))
    ;; the factor's row by panels
    (local.set $k (i32.const 0))
    (loop $lay
      (f64.store
        (i32.add (global.get $LOW4B) (call $b_panel (local.get $i) (local.get $k) (local.get $n4)))
        (f64.load (i32.add (local.get $ai) (i32.shl (local.get $k) (i32.const 3)))))
      (br_if $lay (i32.le_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $i))))
    (local.set $ai (i32.add (local.get $ai) (local.get $st)))
    (local.set $oi (i32.add (local.get $oi) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (i32.const 1))

;; $b_put_density(i, j, s): a number of the density to its two places of the square, and to the triangle, which holds
;; a pair of two functions twice (referee `Wide4::put_density`).
;;   i, j: functions, j <= i. Writes $D4B and $DP4B.
(func $b_put_density (param $i i32) (param $j i32) (param $s f64)
  (local $st i32)
  (local.set $st (i32.load offset=652 (global.get $H4B)))
  (f64.store
    (i32.add (global.get $D4B)
      (i32.shl (i32.add (i32.mul (local.get $i) (local.get $st)) (local.get $j)) (i32.const 3)))
    (local.get $s))
  (f64.store
    (i32.add (global.get $D4B)
      (i32.shl (i32.add (i32.mul (local.get $j) (local.get $st)) (local.get $i)) (i32.const 3)))
    (local.get $s))
  (f64.store
    (i32.add (global.get $DP4B) (i32.shl (i32.add (call $b_row (local.get $i)) (local.get $j)) (i32.const 3)))
    (if (result f64) (i32.eq (local.get $i) (local.get $j))
      (then (local.get $s))
      (else (f64.add (local.get $s) (local.get $s))))))

;; $b_lay_density(): the density of the filled orbitals and the frozen, two electrons each (WIDE.md B4; referee
;; `Wide4::lay_density`).
;; Reads $ORB4B. Writes $D4B and $DP4B.
;; Must not break: a number's sum over the orbitals from the lowest, from +0.0, then doubled.
(func $b_lay_density
  (local $n i32) (local $st i32) (local $full i32) (local $i i32) (local $j i32) (local $p i32) (local $end i32)
  (local $di i32) (local $dj i32) (local $s f64)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $full (i32.add (i32.load offset=664 (global.get $H4B)) (i32.load offset=668 (global.get $H4B))))
  (local.set $end (i32.add (global.get $ORB4B) (i32.mul (local.get $full) (local.get $st))))
  ;; one pass a pair of functions, inside it one an orbital
  (loop $row
    (local.set $di (i32.shl (local.get $i) (i32.const 3)))
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $dj (i32.shl (local.get $j) (i32.const 3)))
      (local.set $s (f64.const 0.0))
      (local.set $p (global.get $ORB4B))
      (loop $orbital
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $p) (local.get $di)))
              (f64.load (i32.add (local.get $p) (local.get $dj))))))
        (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (local.get $st))) (local.get $end))))
      (call $b_put_density (local.get $i) (local.get $j) (f64.add (local.get $s) (local.get $s)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $b_lay_start(with, on): the first density. One side alone: each function takes what its space gives it. Sides
;; together: each side's own density beside the others'; a side without its electrons gives none (WIDE.md B4; referee
;; `Wide4::lay_start`).
;;   with, on: a bit a side, as $b_lay_shells takes them. $D4B and $DP4B hold zeros.
;; Reads $SHL4B, $TAB4B, $KIN4B. Writes $D4B and $DP4B.
(func $b_lay_start (param $with i32) (param $on i32)
  (local $sh i32) (local $end i32) (local $k i32) (local $wide i32) (local $f i32) (local $many i32) (local $side i32)
  (local $o i32) (local $i i32) (local $j i32) (local $first i32) (local $kin i32)
  (if (i32.eqz (i32.and (local.get $with) (i32.sub (local.get $with) (i32.const 1))))
    (then
      (local.set $sh (global.get $SHL4B))
      (local.set $end (i32.add (local.get $sh) (i32.shl (i32.load offset=644 (global.get $H4B)) (i32.const 4))))
      ;; one pass a shell, inside it one a function
      (loop $shell
        (local.set $k (i32.load offset=4 (local.get $sh)))
        (local.set $wide (i32.add (i32.shl (i32.load offset=0 (local.get $k)) (i32.const 1)) (i32.const 1)))
        (local.set $many (i32.mul (i32.load offset=4 (local.get $k)) (local.get $wide)))
        (local.set $first (i32.load offset=8 (local.get $sh)))
        ;; the electrons of the start stand in rows of sixteen bytes, as the shells' own rows do
        (local.set $k (i32.sub (local.get $k) (i32.const 0x1C0)))
        (local.set $f (i32.const 0))
        (loop $function
          (call $b_put_density
            (i32.add (local.get $first) (local.get $f))
            (i32.add (local.get $first) (local.get $f))
            (f64.load
              (i32.add (local.get $k) (i32.shl (i32.div_u (local.get $f) (local.get $wide)) (i32.const 3)))))
          (br_if $function (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 1))) (local.get $many))))
        (br_if $shell (i32.lt_u (local.tee $sh (i32.add (local.get $sh) (i32.const 16))) (local.get $end))))
      (return)))
  ;; one pass a side
  (loop $sides
    (if (i32.and (i32.shr_u (local.get $with) (local.get $side)) (i32.const 1))
      (then
        (local.set $many
          (i32.load offset=684 (i32.add (global.get $H4B) (i32.shl (local.get $side) (i32.const 2)))))
        (if (i32.and (i32.shr_u (local.get $on) (local.get $side)) (i32.const 1))
          (then
            (local.set $kin (i32.add (global.get $KIN4B) (i32.mul (local.get $side) (i32.const 61504))))
            (local.set $i (i32.const 0))
            (loop $row
              (local.set $j (i32.const 0))
              (loop $member
                (call $b_put_density
                  (i32.add (local.get $o) (local.get $i))
                  (i32.add (local.get $o) (local.get $j))
                  (f64.load
                    (i32.add (local.get $kin)
                      (i32.shl (i32.add (call $b_row (local.get $i)) (local.get $j)) (i32.const 3)))))
                (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
              (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $many))))))
        (local.set $o (i32.add (local.get $o) (local.get $many)))))
    (br_if $sides (i32.lt_u (local.tee $side (i32.add (local.get $side) (i32.const 1))) (i32.const 3)))))

;; $b_exchange(line, n, x1, x2, y1, y2) -> f64: a row of the repulsion, a symmetric matrix by its padded triangle,
;; times two vectors at once, y1 += M x1 and y2 += M x2; and the row's product with the density's triangle (WIDE.md
;; B4; referee `exchange` and `dot`).
;;   line: the row. n: the functions. x1, x2, y1, y2: rows of st numbers; y1 and y2 do not meet.
;; Result: the product with $DP4B.
;; Must not break: a row k of the triangle gives number k its sum up to k, in two lanes and less the number at (k, k)
;; times x[k], and gives every number up to k its own times x[k] first; the row's product runs in two lanes over all
;; of it.
(func $b_exchange (param $line i32) (param $n i32) (param $x1 i32) (param $x2 i32) (param $y1 i32) (param $y2 i32)
  (result f64)
  (local $k i32) (local $i i32) (local $len i32) (local $dp i32) (local $v v128) (local $s0 v128) (local $s1 v128)
  (local $s2 v128) (local $c1 v128) (local $c2 v128) (local $u v128) (local $z v128) (local $m f64)
  (local.set $dp (global.get $DP4B))
  ;; from here on n and k count eight bytes
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  ;; one pass a row of the triangle
  (loop $row
    (local.set $len (i32.and (i32.add (local.get $k) (i32.const 16)) (i32.const -16)))
    (local.set $c1 (v128.load64_splat (i32.add (local.get $x1) (local.get $k))))
    (local.set $c2 (v128.load64_splat (i32.add (local.get $x2) (local.get $k))))
    (local.set $s1 (v128.const i64x2 0 0))
    (local.set $s2 (v128.const i64x2 0 0))
    (local.set $i (i32.const 0))
    ;; one pass two numbers
    (loop $next
      (local.set $v (v128.load (i32.add (local.get $line) (local.get $i))))
      (local.set $s0
        (f64x2.add (local.get $s0) (f64x2.mul (local.get $v) (v128.load (i32.add (local.get $dp) (local.get $i))))))
      (local.set $s1
        (f64x2.add (local.get $s1) (f64x2.mul (local.get $v) (v128.load (i32.add (local.get $x1) (local.get $i))))))
      (local.set $s2
        (f64x2.add (local.get $s2) (f64x2.mul (local.get $v) (v128.load (i32.add (local.get $x2) (local.get $i))))))
      (local.set $u
        (f64x2.add (v128.load (i32.add (local.get $y1) (local.get $i))) (f64x2.mul (local.get $v) (local.get $c1))))
      (local.set $z
        (f64x2.add (v128.load (i32.add (local.get $y2) (local.get $i))) (f64x2.mul (local.get $v) (local.get $c2))))
      (v128.store (i32.add (local.get $y1) (local.get $i)) (local.get $u))
      (v128.store (i32.add (local.get $y2) (local.get $i)) (local.get $z))
      (br_if $next (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $len))))
    (local.set $m (f64.load (i32.add (local.get $line) (local.get $k))))
    (f64.store (i32.add (local.get $y1) (local.get $k))
      (f64.add (f64.load (i32.add (local.get $y1) (local.get $k)))
        (f64.sub
          (f64.add (f64x2.extract_lane 0 (local.get $s1)) (f64x2.extract_lane 1 (local.get $s1)))
          (f64.mul (local.get $m) (f64x2.extract_lane 0 (local.get $c1))))))
    (f64.store (i32.add (local.get $y2) (local.get $k))
      (f64.add (f64.load (i32.add (local.get $y2) (local.get $k)))
        (f64.sub
          (f64.add (f64x2.extract_lane 0 (local.get $s2)) (f64x2.extract_lane 1 (local.get $s2)))
          (f64.mul (local.get $m) (f64x2.extract_lane 0 (local.get $c2))))))
    (local.set $line (i32.add (local.get $line) (local.get $len)))
    (local.set $dp (i32.add (local.get $dp) (local.get $len)))
    (br_if $row (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))
  (f64.add (f64x2.extract_lane 0 (local.get $s0)) (f64x2.extract_lane 1 (local.get $s0))))

;; $b_lay_fock(): the mean field's matrix, a triangle: the one-electron numbers, the repulsion by the density, less
;; half the exchange (WIDE.md B4; referee `Wide4::lay_fock`).
;; Reads $TWO4B, $CORE4B, $D4B, $DP4B. Writes $FOCK4B; $CROSS4B is its scratch.
;; Must not break: the rows (ij| in rising order, each to rows i and j of the exchange; a row (ii| to row i alone.
(func $b_lay_fock
  (local $n i32) (local $st i32) (local $w i32) (local $i i32) (local $j i32) (local $line i32) (local $o i32)
  (local $ri i32) (local $rj i32) (local $s f64)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (call $b_zero (global.get $CROSS4B) (i32.mul (local.get $n) (local.get $st)))
  ;; one pass a pair of functions
  (loop $row
    (local.set $o (i32.shl (call $b_row (local.get $i)) (i32.const 3)))
    (local.set $line (i32.add (global.get $TWO4B) (i32.mul (call $b_row (local.get $i)) (local.get $w))))
    (local.set $j (i32.const 0))
    (local.set $rj (i32.const 0))
    (loop $pair
      (if (i32.lt_u (local.get $j) (local.get $i))
        (then
          (local.set $s
            (call $b_exchange (local.get $line) (local.get $n)
              (i32.add (global.get $D4B) (local.get $rj))
              (i32.add (global.get $D4B) (local.get $ri))
              (i32.add (global.get $CROSS4B) (local.get $ri))
              (i32.add (global.get $CROSS4B) (local.get $rj)))))
        (else
          (local.set $s
            (call $b_exchange (local.get $line) (local.get $n)
              (i32.add (global.get $D4B) (local.get $ri))
              (global.get $ZERO4B)
              (i32.add (global.get $CROSS4B) (local.get $ri))
              (global.get $NONE4B)))))
      (f64.store (i32.add (global.get $FOCK4B) (local.get $o))
        (f64.add (f64.load (i32.add (global.get $CORE4B) (local.get $o))) (local.get $s)))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (local.set $line (i32.add (local.get $line) (local.get $w)))
      (local.set $rj (i32.add (local.get $rj) (local.get $st)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (local.set $ri (i32.add (local.get $ri) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  ;; less half the exchange
  (local.set $ri (global.get $CROSS4B))
  (local.set $i (i32.const 0))
  (loop $less
    (local.set $o
      (i32.add (global.get $FOCK4B) (i32.shl (call $b_row (local.get $i)) (i32.const 3))))
    (local.set $j (i32.const 0))
    (loop $member
      (f64.store (i32.add (local.get $o) (i32.shl (local.get $j) (i32.const 3)))
        (f64.sub
          (f64.load (i32.add (local.get $o) (i32.shl (local.get $j) (i32.const 3))))
          (f64.mul (f64.const 0.5) (f64.load (i32.add (local.get $ri) (i32.shl (local.get $j) (i32.const 3)))))))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (local.set $ri (i32.add (local.get $ri) (local.get $st)))
    (br_if $less (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $b_spread(line, m): a row of pairs of functions laid as a square by panels (WIDE.md B4; referee `spread`).
;;   line: a padded triangle. m: the square's address. Reads n and n4 of $H4B.
(func $b_spread (param $line i32) (param $m i32)
  (local $n i32) (local $n4 i32) (local $i i32) (local $j i32) (local $row i32) (local $col i32) (local $v f64)
  (local $four i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  ;; the bytes of a panel's column of numbers over its four: 32 n4 a panel
  (local.set $n4 (i32.shl (i32.load offset=656 (global.get $H4B)) (i32.const 5)))
  ;; one pass a row, inside it one a number, which goes to (i, j) along a row of the panels and to (j, i) down a panel
  (loop $rows
    (local.set $row (i32.add (local.get $m) (i32.shl (local.get $i) (i32.const 5))))
    (local.set $col
      (i32.add (local.get $m)
        (i32.add
          (i32.mul (i32.shr_u (local.get $i) (i32.const 2)) (local.get $n4))
          (i32.shl (i32.and (local.get $i) (i32.const 3)) (i32.const 3)))))
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $v (f64.load (i32.add (local.get $line) (i32.shl (local.get $j) (i32.const 3)))))
      (local.set $four (i32.and (local.get $j) (i32.const 3)))
      (f64.store (i32.add (local.get $row) (i32.shl (local.get $four) (i32.const 3))) (local.get $v))
      (f64.store (local.get $col) (local.get $v))
      (local.set $col (i32.add (local.get $col) (i32.const 32)))
      ;; the next panel after every fourth
      (local.set $row
        (i32.add (local.get $row) (select (local.get $n4) (i32.const 0) (i32.eq (local.get $four) (i32.const 3)))))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (local.set $line
      (i32.add (local.get $line)
        (i32.shl (i32.and (i32.add (local.get $i) (i32.const 2)) (i32.const -2)) (i32.const 3))))
    (br_if $rows (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n)))))

;; $b_gather(m, line): the half under the diagonal of a square of m in $PQ4B, by panels, laid as pairs of orbitals
;; (WIDE.md B4; referee `gather`).
;;   m: the orbitals. line: where the m (m + 1) / 2 numbers go.
(func $b_gather (param $m i32) (param $line i32)
  (local $m4 i32) (local $p i32) (local $r i32) (local $from i32) (local $four i32)
  (local.set $m4 (i32.shl (i32.and (i32.add (local.get $m) (i32.const 3)) (i32.const -4)) (i32.const 5)))
  ;; one pass a row, inside it one a number
  (loop $rows
    (local.set $from (i32.add (global.get $PQ4B) (i32.shl (local.get $p) (i32.const 5))))
    (local.set $r (i32.const 0))
    (loop $member
      (local.set $four (i32.and (local.get $r) (i32.const 3)))
      (f64.store (local.get $line)
        (f64.load (i32.add (local.get $from) (i32.shl (local.get $four) (i32.const 3)))))
      (local.set $line (i32.add (local.get $line) (i32.const 8)))
      (local.set $from
        (i32.add (local.get $from) (select (local.get $m4) (i32.const 0) (i32.eq (local.get $four) (i32.const 3)))))
      (br_if $member (i32.le_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $p))))
    (br_if $rows (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $m)))))

;; $b_lay_columns(first, many): orbitals as the columns of a square by panels, $PC4B (referee: the lines of
;; `lay_turned` and of `lay_turn` that lay `pc`).
;;   first: the first orbital. many: how many. The places past them keep what they have.
(func $b_lay_columns (param $first i32) (param $many i32)
  (local $n i32) (local $st i32) (local $n4 i32) (local $p i32) (local $i i32) (local $from i32) (local $to i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $from (i32.add (global.get $ORB4B) (i32.mul (local.get $first) (local.get $st))))
  ;; one pass an orbital, inside it one a function
  (loop $orbital
    (local.set $to (i32.add (global.get $PC4B) (call $b_panel (i32.const 0) (local.get $p) (local.get $n4))))
    (local.set $i (i32.const 0))
    (loop $function
      (f64.store (local.get $to) (f64.load (i32.add (local.get $from) (i32.shl (local.get $i) (i32.const 3)))))
      (local.set $to (i32.add (local.get $to) (i32.const 32)))
      (br_if $function (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    (local.set $from (i32.add (local.get $from) (local.get $st)))
    (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $many)))))

;; $b_lay_turned(): the mean field's matrix over the orbitals, C F C^T by panels, whole (WIDE.md B4; referee
;; `Wide4::lay_turned`). Reads $FOCK4B and $ORB4B. Writes $PQ4B; $PM4B, $PC4B and $PH4B are its scratch.
(func $b_lay_turned
  (local $n i32) (local $n4 i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (call $b_spread (global.get $FOCK4B) (global.get $PM4B))
  (call $b_lay_columns (i32.const 0) (local.get $n))
  (call $b_product (global.get $PM4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n) (local.get $n)
    (local.get $n) (i32.const 0) (global.get $PH4B))
  (call $b_product (global.get $PH4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n) (local.get $n)
    (local.get $n) (i32.const 0) (global.get $PQ4B)))

;; $b_lay_levels(): the matrix over the orbitals turned to its diagonal, the orbitals with it, then the lowest first
;; (WIDE.md B4; referee `Wide4::lay_levels`).
;; Reads $PQ4B under its diagonal. Reads and writes $ORB4B; writes $EPS4B; $A4B and $LINE4B are its scratch.
;; Must not break: the first of two equal levels stays first, for the rows between move down one place.
(func $b_lay_levels
  (local $n i32) (local $st i32) (local $n4 i32) (local $i i32) (local $j i32) (local $best i32) (local $v f64)
  (local $o i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (call $b_zero (global.get $A4B) (i32.mul (local.get $n) (local.get $st)))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $v
        (f64.load (i32.add (global.get $PQ4B) (call $b_panel (local.get $i) (local.get $j) (local.get $n4)))))
      (f64.store
        (i32.add (global.get $A4B)
          (i32.add (i32.mul (local.get $i) (local.get $st)) (i32.shl (local.get $j) (i32.const 3))))
        (local.get $v))
      (f64.store
        (i32.add (global.get $A4B)
          (i32.add (i32.mul (local.get $j) (local.get $st)) (i32.shl (local.get $i) (i32.const 3))))
        (local.get $v))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (call $b_jacobi (global.get $A4B) (global.get $ORB4B) (local.get $n) (local.get $st) (f64.const 0x1p-80))
  ;; the diagonal; from here on n, i, j and best count eight bytes
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  (local.set $i (i32.const 0))
  (local.set $o (global.get $A4B))
  (loop $level
    (f64.store (i32.add (global.get $EPS4B) (local.get $i)) (f64.load (i32.add (local.get $o) (local.get $i))))
    (local.set $o (i32.add (local.get $o) (local.get $st)))
    (br_if $level (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
  ;; one pass a place: the lowest level left, and its orbital, go there
  (local.set $i (i32.const 0))
  (loop $place
    (local.set $best (local.get $i))
    (local.set $v (f64.load (i32.add (global.get $EPS4B) (local.get $i))))
    (local.set $j (i32.add (local.get $i) (i32.const 8)))
    (block $done (loop $seek
      (br_if $done (i32.ge_u (local.get $j) (local.get $n)))
      (if (f64.lt (f64.load (i32.add (global.get $EPS4B) (local.get $j))) (local.get $v))
        (then
          (local.set $best (local.get $j))
          (local.set $v (f64.load (i32.add (global.get $EPS4B) (local.get $j))))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $seek)))
    (if (i32.gt_u (local.get $best) (local.get $i))
      (then
        ;; the orbital aside, the rows between down one, and the orbital to its place; o is the row it left
        (local.set $o
          (i32.add (global.get $ORB4B) (i32.mul (i32.shr_u (local.get $best) (i32.const 3)) (local.get $st))))
        (call $b_copy (global.get $LINE4B) (local.get $o) (local.get $st))
        (loop $down
          (f64.store (i32.add (global.get $EPS4B) (local.get $best))
            (f64.load (i32.sub (i32.add (global.get $EPS4B) (local.get $best)) (i32.const 8))))
          (call $b_copy (local.get $o) (i32.sub (local.get $o) (local.get $st)) (local.get $st))
          (local.set $o (i32.sub (local.get $o) (local.get $st)))
          (br_if $down (i32.gt_u (local.tee $best (i32.sub (local.get $best) (i32.const 8))) (local.get $i))))
        (f64.store (i32.add (global.get $EPS4B) (local.get $i)) (local.get $v))
        (call $b_copy (local.get $o) (global.get $LINE4B) (local.get $st))))
    (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n)))))

;; $b_mix(at, held): the weights of the held steps, the newest first: those that make the sum of their residuals
;; shortest, adding to 1 (WIDE.md B4; referee `mix`).
;;   at: the newest step's slot, 0 to 7. held: how many stand, 1 to 8.
;; Reads $GRAM4B. Writes $C4B, eight f64; $L4B, $DV4B and $Y4B are its scratch.
;; Must not break: the products scaled to 1 on the diagonal and factored from the newest on; a step whose pivot stands
;; under 2^-44 ends the list, and it and the older ones weigh 0; the backward solution, the scales, the sum, the
;; quotient.
(func $b_mix (param $at i32) (param $held i32)
  (local $many i32) (local $i i32) (local $j i32) (local $k i32) (local $p i32) (local $li i32) (local $lj i32)
  (local $s f64) (local $di f64) (local $sum f64)
  (call $b_zero (global.get $C4B) (i32.const 64))
  ;; one pass a step; i, j and k count eight bytes
  (block $over (loop $step
    (br_if $over (i32.ge_u (local.get $many) (local.get $held)))
    (local.set $i (i32.shl (local.get $many) (i32.const 3)))
    ;; the row of the products of this step, whose slot is the newest's less i
    (local.set $p (i32.and (i32.sub (i32.add (local.get $at) (i32.const 8)) (local.get $many)) (i32.const 7)))
    (local.set $li (i32.add (global.get $L4B) (i32.shl (local.get $many) (i32.const 6))))
    (local.set $di
      (f64.div (f64.const 1.0)
        (f64.sqrt (f64.load (i32.add (global.get $GRAM4B) (i32.mul (local.get $p) (i32.const 72)))))))
    (f64.store (i32.add (global.get $DV4B) (local.get $i)) (local.get $di))
    (local.set $p (i32.add (global.get $GRAM4B) (i32.shl (local.get $p) (i32.const 6))))
    (local.set $j (i32.const 0))
    (block $done (loop $member
      (br_if $done (i32.ge_u (local.get $j) (local.get $i)))
      (local.set $lj (i32.add (global.get $L4B) (i32.shl (local.get $j) (i32.const 3))))
      (local.set $s
        (f64.mul
          (f64.mul
            (f64.load
              (i32.add (local.get $p)
                (i32.and
                  (i32.sub (i32.shl (i32.add (local.get $at) (i32.const 8)) (i32.const 3)) (local.get $j))
                  (i32.const 63))))
            (local.get $di))
          (f64.load (i32.add (global.get $DV4B) (local.get $j)))))
      (local.set $k (i32.const 0))
      (block $sum (loop $term
        (br_if $sum (i32.ge_u (local.get $k) (local.get $j)))
        (local.set $s
          (f64.sub (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $li) (local.get $k)))
              (f64.load (i32.add (local.get $lj) (local.get $k))))))
        (local.set $k (i32.add (local.get $k) (i32.const 8)))
        (br $term)))
      (f64.store (i32.add (local.get $li) (local.get $j))
        (f64.div (local.get $s) (f64.load (i32.add (local.get $lj) (local.get $j)))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $member)))
    ;; the pivot
    (local.set $s (f64.const 1.0))
    (local.set $k (i32.const 0))
    (block $sum (loop $term
      (br_if $sum (i32.ge_u (local.get $k) (local.get $i)))
      (local.set $s
        (f64.sub (local.get $s)
          (f64.mul
            (f64.load (i32.add (local.get $li) (local.get $k)))
            (f64.load (i32.add (local.get $li) (local.get $k))))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br $term)))
    (br_if $over (i32.eqz (f64.ge (local.get $s) (f64.const 0x1p-44))))
    (f64.store (i32.add (local.get $li) (local.get $i)) (f64.sqrt (local.get $s)))
    ;; the forward solution, l y = d
    (local.set $s (local.get $di))
    (local.set $k (i32.const 0))
    (block $sum (loop $term
      (br_if $sum (i32.ge_u (local.get $k) (local.get $i)))
      (local.set $s
        (f64.sub (local.get $s)
          (f64.mul
            (f64.load (i32.add (local.get $li) (local.get $k)))
            (f64.load (i32.add (global.get $Y4B) (local.get $k))))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br $term)))
    (f64.store (i32.add (global.get $Y4B) (local.get $i))
      (f64.div (local.get $s) (f64.load (i32.add (local.get $li) (local.get $i)))))
    (local.set $many (i32.add (local.get $many) (i32.const 1)))
    (br $step)))
  (if (i32.eqz (local.get $many))
    (then
      (f64.store (global.get $C4B) (f64.const 1.0))
      (return)))
  ;; backward, from the oldest step kept; from here on many counts eight bytes
  (local.set $many (i32.shl (local.get $many) (i32.const 3)))
  (local.set $i (local.get $many))
  (loop $back
    (local.set $i (i32.sub (local.get $i) (i32.const 8)))
    (local.set $s (f64.load (i32.add (global.get $Y4B) (local.get $i))))
    (local.set $k (i32.add (local.get $i) (i32.const 8)))
    (block $sum (loop $term
      (br_if $sum (i32.ge_u (local.get $k) (local.get $many)))
      (local.set $s
        (f64.sub (local.get $s)
          (f64.mul
            (f64.load (i32.add (i32.add (global.get $L4B) (i32.shl (local.get $k) (i32.const 3))) (local.get $i)))
            (f64.load (i32.add (global.get $C4B) (local.get $k))))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br $term)))
    (f64.store (i32.add (global.get $C4B) (local.get $i))
      (f64.div (local.get $s) (f64.load (i32.add (global.get $L4B) (i32.mul (local.get $i) (i32.const 9))))))
    (br_if $back (local.get $i)))
  (loop $scale
    (local.set $s
      (f64.mul (f64.load (i32.add (global.get $C4B) (local.get $i)))
        (f64.load (i32.add (global.get $DV4B) (local.get $i)))))
    (f64.store (i32.add (global.get $C4B) (local.get $i)) (local.get $s))
    (local.set $sum (f64.add (local.get $sum) (local.get $s)))
    (br_if $scale (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $many))))
  (local.set $i (i32.const 0))
  (loop $one
    (f64.store (i32.add (global.get $C4B) (local.get $i))
      (f64.div (f64.load (i32.add (global.get $C4B) (local.get $i))) (local.get $sum)))
    (br_if $one (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $many)))))

;; $b_lay_miss(to): a step's residual, U_f^T M U_e: M the matrix between the filled orbitals and the empty, U the
;; orbitals over the first orthonormal set, which is C L (WIDE.md B4; referee `Wide4::lay_miss`).
;;   to: where its n4 x n4 numbers go. Runs behind $b_lay_turned, whose $PC4B it reads.
;; Reads $PQ4B, $PC4B, $LOW4B. Writes to; $PM4B, $PH4B and $PQ4B are its scratch.
(func $b_lay_miss (param $to i32)
  (local $n i32) (local $n4 i32) (local $full i32) (local $i i32) (local $a i32) (local $o i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $full (i32.add (i32.load offset=664 (global.get $H4B)) (i32.load offset=668 (global.get $H4B))))
  ;; the block, a column a filled orbital, the filled rows 0
  (loop $column
    (local.set $a (i32.const 0))
    (loop $row
      (local.set $o (call $b_panel (local.get $a) (local.get $i) (local.get $n4)))
      (f64.store (i32.add (global.get $PM4B) (local.get $o))
        (if (result f64) (i32.lt_u (local.get $a) (local.get $full))
          (then (f64.const 0.0))
          (else (f64.load (i32.add (global.get $PQ4B) (local.get $o))))))
      (br_if $row (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $n))))
    (br_if $column (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $full))))
  (call $b_product (global.get $PC4B) (local.get $n4) (global.get $LOW4B) (local.get $n4) (local.get $n)
    (local.get $n) (local.get $n) (i32.const 0) (global.get $PQ4B))
  (call $b_product (global.get $PM4B) (local.get $n4) (global.get $PQ4B) (local.get $n4) (local.get $n)
    (local.get $full) (local.get $n) (i32.const 0) (global.get $PH4B))
  (call $b_product (global.get $PQ4B) (local.get $n4) (global.get $PH4B)
    (i32.and (i32.add (local.get $full) (i32.const 3)) (i32.const -4)) (local.get $full) (local.get $n) (local.get $n)
    (i32.const 0) (local.get $to)))

;; $b_lay_end(): the settled mean field: its energy, its density's readings, its orbitals on the last matrix, their
;; signs (WIDE.md B4; referee `Wide4::lay_end`).
;; Reads $DP4B, $CORE4B, $FOCK4B, $ONE4B, $PQ4B. Writes level @704, dipole @768 to @791, trace @792, stages 4 and 6
;; and their bytes @592 @600.
;; Must not break: the energy's sum place by place from +0.0, then halved; an orbital's largest member, the first
;; where two are equal, is positive; the levels that are not frozen stand first at the end.
(func $b_lay_end
  (local $n i32) (local $st i32) (local $w i32) (local $o i32) (local $k i32) (local $p i32) (local $end i32)
  (local $nf i32) (local $e f64) (local $v f64) (local $most f64) (local $big f64)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $st (i32.shl (i32.load offset=652 (global.get $H4B)) (i32.const 3)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (loop $place
    (local.set $e
      (f64.add (local.get $e)
        (f64.mul (f64.load (i32.add (global.get $DP4B) (local.get $o)))
          (f64.add
            (f64.load (i32.add (global.get $CORE4B) (local.get $o)))
            (f64.load (i32.add (global.get $FOCK4B) (local.get $o)))))))
    (br_if $place (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 8))) (local.get $w))))
  (f64.store offset=704 (global.get $H4B) (f64.mul (f64.const 0.5) (local.get $e)))  ;; the mean field's energy
  (f64.store offset=792 (global.get $H4B)
    (call $b_dot (global.get $DP4B) (global.get $ONE4B) (local.get $w)))  ;; trace
  ;; the electrons' part of the dipole, one pass an axis
  (loop $axis
    (f64.store offset=768 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 3)))
      (f64.neg
        (call $b_dot (global.get $DP4B)
          (i32.add (global.get $ONE4B) (i32.mul (i32.add (local.get $k) (i32.const 3)) (local.get $w)))
          (local.get $w))))
    (br_if $axis (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 3))))
  (call $b_lay_levels)
  ;; from here on n counts eight bytes; one pass an orbital
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  (local.set $p (global.get $ORB4B))
  (local.set $end (i32.add (local.get $p) (i32.mul (i32.load offset=648 (global.get $H4B)) (local.get $st))))
  (loop $orbital
    (local.set $most (f64.load (local.get $p)))
    (local.set $big (f64.abs (local.get $most)))
    (local.set $o (i32.const 0))
    (loop $member
      (local.set $v (f64.load (i32.add (local.get $p) (local.get $o))))
      (if (f64.gt (f64.abs (local.get $v)) (local.get $big))
        (then
          (local.set $most (local.get $v))
          (local.set $big (f64.abs (local.get $v)))))
      (br_if $member (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 8))) (local.get $n))))
    (if (f64.lt (local.get $most) (f64.const 0.0))
      (then
        (local.set $o (i32.const 0))
        (loop $turn
          (f64.store (i32.add (local.get $p) (local.get $o))
            (f64.neg (f64.load (i32.add (local.get $p) (local.get $o)))))
          (br_if $turn (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 8))) (local.get $n))))))
    (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (local.get $st))) (local.get $end))))
  (i32.store offset=592 (global.get $H4B) (i32.sub (local.get $end) (global.get $ORB4B)))  ;; stage 4's bytes
  ;; the levels that are not frozen, moved down over the frozen
  (local.set $nf (i32.shl (i32.load offset=664 (global.get $H4B)) (i32.const 3)))
  (local.set $o (i32.const 0))
  (loop $level
    (f64.store (i32.add (global.get $EPS4B) (local.get $o))
      (f64.load (i32.add (i32.add (global.get $EPS4B) (local.get $o)) (local.get $nf))))
    (br_if $level
      (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 8))) (i32.sub (local.get $n) (local.get $nf)))))
  (i32.store offset=600 (global.get $H4B) (local.get $o)))  ;; stage 6's bytes

;; $b_lay_mean(with, on) -> i32: the mean field: stages 4 and 6 and the energy without the nuclei (WIDE.md B4; referee
;; `Wide4::lay_mean`).
;;   with, on: as $b_lay_shells takes them.
;; Result: 0; or a refusal's code, 7 (a pivot of the overlap) or 12 (100 steps and no rest).
;; Writes every region of the mean field, the steps @740, resid @760 and what $b_lay_end writes.
;; Must not break: the squares between the filled and the empty, a filled orbital outside, from +0.0, end the steps
;; under 2^-60; else the residual and the matrix take the next of eight slots, and the matrix becomes the sum of those
;; held, the newest first, by $b_mix's weights.
(func $b_lay_mean (param $with i32) (param $on i32) (result i32)
  (local $n i32) (local $n4 i32) (local $w i32) (local $size i32) (local $full i32) (local $step i32)
  (local $held i32)
  (local $i i32) (local $a i32) (local $at i32) (local $k i32) (local $m i32) (local $ring i32) (local $s f64)
  (local $v f64) (local $c v128)
  (if (i32.eqz (call $b_lay_factor)) (then (return (i32.const 7))))
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $size (i32.shl (i32.mul (local.get $n4) (local.get $n4)) (i32.const 3)))
  (local.set $full (i32.add (i32.load offset=664 (global.get $H4B)) (i32.load offset=668 (global.get $H4B))))
  (call $b_zero (global.get $D4B) (local.get $size))
  (call $b_zero (global.get $DP4B) (local.get $w))
  (call $b_zero (global.get $FOCK4B) (local.get $w))
  (call $b_zero (global.get $PC4B) (local.get $size))
  (call $b_zero (global.get $PM4B) (local.get $size))
  (call $b_lay_start (local.get $with) (local.get $on))
  (local.set $step (i32.const 1))
  ;; one pass a step
  (loop $steps
    (call $b_lay_fock)
    (if (i32.gt_u (local.get $step) (i32.const 1))
      (then
        (call $b_lay_turned)
        ;; the squares between the filled and the empty
        (local.set $s (f64.const 0.0))
        (local.set $i (i32.const 0))
        (loop $filled
          (local.set $a (local.get $full))
          (block $done (loop $empty
            (br_if $done (i32.ge_u (local.get $a) (local.get $n)))
            (local.set $v
              (f64.load (i32.add (global.get $PQ4B) (call $b_panel (local.get $a) (local.get $i) (local.get $n4)))))
            (local.set $s (f64.add (local.get $s) (f64.mul (local.get $v) (local.get $v))))
            (local.set $a (i32.add (local.get $a) (i32.const 1)))
            (br $empty)))
          (br_if $filled (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $full))))
        (if (f64.lt (local.get $s) (f64.const 0x1p-60))
          (then
            (i32.store offset=740 (global.get $H4B) (local.get $step))  ;; the mean field's steps
            (f64.store offset=760 (global.get $H4B) (f64.sqrt (local.get $s)))  ;; resid
            (call $b_lay_end)
            (return (i32.const 0))))
        ;; this step's residual and its matrix to the next slot
        (local.set $at (i32.and (i32.sub (local.get $step) (i32.const 2)) (i32.const 7)))
        (call $b_lay_miss (i32.add (global.get $MISS4B) (i32.mul (local.get $at) (local.get $size))))
        (call $b_copy (i32.add (global.get $RING4B) (i32.mul (local.get $at) (local.get $w))) (global.get $FOCK4B)
          (local.get $w))
        (if (i32.lt_u (local.get $held) (i32.const 8))
          (then (local.set $held (i32.add (local.get $held) (i32.const 1)))))
        (local.set $k (i32.const 0))
        (loop $products
          (local.set $s
            (call $b_dot
              (i32.add (global.get $MISS4B) (i32.mul (local.get $at) (local.get $size)))
              (i32.add (global.get $MISS4B) (i32.mul (local.get $k) (local.get $size)))
              (local.get $size)))
          (f64.store
            (i32.add (global.get $GRAM4B)
              (i32.shl (i32.add (i32.shl (local.get $at) (i32.const 3)) (local.get $k)) (i32.const 3)))
            (local.get $s))
          (f64.store
            (i32.add (global.get $GRAM4B)
              (i32.shl (i32.add (i32.shl (local.get $k) (i32.const 3)) (local.get $at)) (i32.const 3)))
            (local.get $s))
          (br_if $products (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $held))))
        (call $b_mix (local.get $at) (local.get $held))
        ;; the sum of the held matrices, one pass a matrix from the newest, inside it one two places
        (local.set $k (i32.const 0))
        (loop $matrix
          (local.set $ring
            (i32.add (global.get $RING4B)
              (i32.mul
                (i32.and (i32.sub (i32.add (local.get $at) (i32.const 8)) (local.get $k)) (i32.const 7))
                (local.get $w))))
          (local.set $c (v128.load64_splat (i32.add (global.get $C4B) (i32.shl (local.get $k) (i32.const 3)))))
          (local.set $m (i32.const 0))
          (if (local.get $k)
            (then
              (loop $add
                (v128.store (i32.add (global.get $FOCK4B) (local.get $m))
                  (f64x2.add (v128.load (i32.add (global.get $FOCK4B) (local.get $m)))
                    (f64x2.mul (local.get $c) (v128.load (i32.add (local.get $ring) (local.get $m))))))
                (br_if $add (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 16))) (local.get $w)))))
            (else
              (loop $first
                (v128.store (i32.add (global.get $FOCK4B) (local.get $m))
                  (f64x2.mul (local.get $c) (v128.load (i32.add (local.get $ring) (local.get $m)))))
                (br_if $first (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 16))) (local.get $w))))))
          (br_if $matrix (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $held))))))
    (call $b_lay_turned)
    (call $b_lay_levels)
    (call $b_lay_density)
    (br_if $steps (i32.le_u (local.tee $step (i32.add (local.get $step) (i32.const 1))) (i32.const 100))))
  (i32.const 12))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B4 and B5: the turn to the orbitals

;; $b_lay_turn(): stages 5 and 7. First each row of stage 3, a pair of functions, turns its second pair to the
;; orbitals that are not frozen, in place. Then each pair of orbitals r >= s turns the column it has there, up to the
;; orbital r; eight columns are gathered at once; and the other half is this one's mirror (WIDE.md B4; referee
;; `Wide4::lay_turn`).
;; Reads $ORB4B. Reads and writes $TWO4B; writes $G4B and the bytes of stages 5 and 7 @596 @604; $PM4B, $PC4B, $PH4B
;; and $PQ4B are its scratch.
(func $b_lay_turn
  (local $n i32) (local $n4 i32) (local $w i32) (local $sp i32) (local $m i32) (local $np i32) (local $size i32)
  (local $i i32) (local $j i32) (local $line i32) (local $o i32) (local $first i32) (local $many i32) (local $r i32)
  (local $s i32) (local $k i32) (local $x i32) (local $y i32) (local $v f64) (local $pm i32) (local $g i32)
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  (local.set $n4 (i32.load offset=656 (global.get $H4B)))
  (local.set $w (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $sp (i32.shl (i32.load offset=676 (global.get $H4B)) (i32.const 3)))
  (local.set $m (i32.load offset=696 (global.get $H4B)))
  (local.set $np (i32.load offset=700 (global.get $H4B)))
  (local.set $size (i32.shl (i32.mul (local.get $n4) (local.get $n4)) (i32.const 3)))
  (call $b_zero (global.get $PC4B) (local.get $size))
  (call $b_lay_columns (i32.load offset=664 (global.get $H4B)) (local.get $m))
  (call $b_zero (global.get $PM4B) (i32.shl (local.get $size) (i32.const 3)))
  ;; the first half, one pass a pair of functions
  (loop $row
    (local.set $line (i32.add (global.get $TWO4B) (i32.mul (call $b_row (local.get $i)) (local.get $w))))
    (local.set $j (i32.const 0))
    (loop $pair
      (call $b_spread (local.get $line) (global.get $PM4B))
      (call $b_product (global.get $PM4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
        (local.get $n) (local.get $m) (i32.const 0) (global.get $PH4B))
      (call $b_product (global.get $PH4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
        (local.get $m) (local.get $m) (i32.const 1) (global.get $PQ4B))
      (call $b_gather (local.get $m) (local.get $line))
      ;; the places past the pairs of orbitals to 0
      (local.set $o (i32.add (local.get $line) (i32.shl (local.get $np) (i32.const 3))))
      (local.set $line (i32.add (local.get $line) (local.get $w)))
      (block $done (loop $past
        (br_if $done (i32.ge_u (local.get $o) (local.get $line)))
        (f64.store (local.get $o) (f64.const 0.0))
        (local.set $o (i32.add (local.get $o) (i32.const 8)))
        (br $past)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
  (i32.store offset=596 (global.get $H4B)
    (i32.mul (i32.shr_u (local.get $w) (i32.const 3)) (local.get $w)))  ;; stage 5's bytes
  ;; the second half, one pass eight pairs of orbitals
  (local.set $g (global.get $G4B))
  (loop $eight
    (local.set $many
      (select (i32.sub (local.get $np) (local.get $first)) (i32.const 8)
        (i32.lt_u (i32.sub (local.get $np) (local.get $first)) (i32.const 8))))
    ;; their columns, each to a square of its own by panels
    (local.set $i (i32.const 0))
    (loop $across
      (local.set $line
        (i32.add (i32.add (global.get $TWO4B) (i32.shl (local.get $first) (i32.const 3)))
          (i32.mul (call $b_row (local.get $i)) (local.get $w))))
      (local.set $j (i32.const 0))
      (loop $number
        (local.set $x (i32.add (global.get $PM4B) (call $b_panel (local.get $i) (local.get $j) (local.get $n4))))
        (local.set $y (i32.add (global.get $PM4B) (call $b_panel (local.get $j) (local.get $i) (local.get $n4))))
        (local.set $k (i32.const 0))
        (loop $one
          (local.set $v (f64.load (i32.add (local.get $line) (local.get $k))))
          (f64.store (local.get $x) (local.get $v))
          (f64.store (local.get $y) (local.get $v))
          (local.set $x (i32.add (local.get $x) (local.get $size)))
          (local.set $y (i32.add (local.get $y) (local.get $size)))
          (br_if $one
            (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8)))
              (i32.shl (local.get $many) (i32.const 3)))))
        (local.set $line (i32.add (local.get $line) (local.get $w)))
        (br_if $number (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
      (br_if $across (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    ;; one pass a pair of orbitals (r, s)
    (local.set $pm (global.get $PM4B))
    (local.set $k (i32.const 0))
    (loop $pair
      (local.set $o (i32.add (local.get $r) (i32.const 1)))
      (call $b_product (local.get $pm) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
        (local.get $n) (local.get $o) (i32.const 0) (global.get $PH4B))
      (call $b_product (global.get $PH4B) (local.get $n4) (global.get $PC4B) (local.get $n4) (local.get $n)
        (local.get $o) (local.get $o) (i32.const 1) (global.get $PQ4B))
      (call $b_gather (local.get $o) (local.get $g))
      (local.set $g (i32.add (local.get $g) (local.get $sp)))
      ;; the place that rounds the row up to even
      (f64.store (i32.sub (local.get $g) (i32.const 8))
        (select (f64.const 0.0) (f64.load (i32.sub (local.get $g) (i32.const 8)))
          (i32.and (local.get $np) (i32.const 1))))
      (local.set $pm (i32.add (local.get $pm) (local.get $size)))
      (if (i32.gt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (local.get $r))
        (then
          (local.set $r (i32.add (local.get $r) (i32.const 1)))
          (local.set $s (i32.const 0))))
      (br_if $pair (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $many))))
    (br_if $eight (i32.lt_u (local.tee $first (i32.add (local.get $first) (local.get $many))) (local.get $np))))
  (call $b_mirror (global.get $G4B) (local.get $np) (local.get $sp))
  (i32.store offset=604 (global.get $H4B) (i32.mul (local.get $np) (local.get $sp))))  ;; stage 7's bytes

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B2: a solve, the solves of a call, and the calls

;; $b_whole(with, on, reach) -> i32: one solve: the sides of with give their functions, those of on their electrons
;; and their charge (WIDE.md B2 to B7; referee `Wide4::whole`).
;;   with, on: a bit a side. reach: 0 the mean field, 1 second order, 2 CCSD, 3 CCSD(T).
;; Result: 0, or a refusal's code. What it leaves stands in $H4B from @704 to @799; the bytes of the stages that it
;; does not reach are 0.
;; Must not break: the nuclei against each other and in the field, a nucleus's earlier ones first; the four levels
;; each from the mean field's.
(func $b_whole (param $with i32) (param $on i32) (param $reach i32) (result i32)
  (local $code i32) (local $p i32) (local $q i32) (local $end i32) (local $k i32) (local $h i32) (local $rep f64)
  (local $z f64) (local $x f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $h (global.get $H4B))
  (call $b_zero (i32.add (local.get $h) (i32.const 704)) (i32.const 96))
  ;; the bytes of stages 1 to 7
  (i32.store offset=580 (local.get $h) (i32.const 0))
  (i64.store offset=584 (local.get $h) (i64.const 0))
  (v128.store offset=592 (local.get $h) (v128.const i64x2 0 0))
  (i32.store offset=608 (local.get $h) (i32.const 0))  ;; the second half has not run
  (if (local.tee $code (call $b_lay_shells (local.get $with) (local.get $on))) (then (return (local.get $code))))
  (call $b_lay_rows)
  (call $b_lay_pull)
  (call $b_lay_push)
  (if (local.tee $code (call $b_lay_mean (local.get $with) (local.get $on))) (then (return (local.get $code))))
  ;; the nuclei against each other and in the field, one pass a nucleus
  (local.set $p (global.get $IN4B))
  (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=640 (local.get $h)) (i32.const 5))))
  (loop $nucleus
    (local.set $z (f64.convert_i32_s (i32.load offset=28 (local.get $p))))
    (local.set $q (global.get $IN4B))
    (block $done (loop $other
      (br_if $done (i32.ge_u (local.get $q) (local.get $p)))
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $p)) (f64.load offset=0 (local.get $q))))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $p)) (f64.load offset=8 (local.get $q))))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $p)) (f64.load offset=16 (local.get $q))))
      (local.set $rep
        (f64.add (local.get $rep)
          (f64.div
            (f64.convert_i32_s (i32.mul (i32.load offset=28 (local.get $p)) (i32.load offset=28 (local.get $q))))
            (f64.sqrt
              (f64.add
                (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                (f64.mul (local.get $dz) (local.get $dz)))))))
      (local.set $q (i32.add (local.get $q) (i32.const 32)))
      (br $other)))
    ;; one pass an axis; k counts eight bytes
    (local.set $k (i32.const 0))
    (loop $axis
      (local.set $x (f64.load (i32.add (local.get $p) (local.get $k))))
      (local.set $q (i32.add (local.get $h) (local.get $k)))
      (local.set $rep
        (f64.sub (local.get $rep)
          (f64.mul (local.get $z)
            (f64.add
              (f64.mul (f64.load offset=528 (local.get $q)) (local.get $x))
              (f64.mul
                (f64.mul (f64.const 0.5) (f64.load offset=552 (local.get $q)))
                (f64.mul (local.get $x) (local.get $x)))))))
      (f64.store offset=768 (local.get $q)
        (f64.add (f64.load offset=768 (local.get $q)) (f64.mul (local.get $z) (local.get $x))))  ;; dipole
      (br_if $axis (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 24))))
    (br_if $nucleus (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
  (i32.store offset=736 (local.get $h) (i32.load offset=648 (local.get $h)))  ;; functions
  (f64.store offset=752 (local.get $h) (local.get $rep))  ;; repulsion
  (f64.store offset=704 (local.get $h) (f64.add (f64.load offset=704 (local.get $h)) (local.get $rep)))
  (if (i32.eqz (local.get $reach))
    (then
      (local.set $k (i32.load offset=660 (local.get $h)))
      (i32.store offset=588 (local.get $h)
        (i32.shl (i32.mul (local.get $k) (local.get $k)) (i32.const 3)))  ;; stage 3's bytes
      (return (i32.const 0))))
  (call $b_lay_turn)
  ;; the second half, a lone molecule to its tighter stop
  (local.set $code
    (call $amps4b (i32.load offset=668 (local.get $h)) (i32.load offset=672 (local.get $h)) (global.get $EPS4B)
      (global.get $G4B) (local.get $reach)
      (i32.eqz (i32.and (local.get $with) (i32.sub (local.get $with) (i32.const 1))))))
  (i32.store offset=608 (local.get $h) (i32.const 1))  ;; the second half has run
  (i32.store offset=744 (local.get $h) (i32.load offset=24 (global.get $HA4)))  ;; the amplitudes' cycles
  (if (local.get $code) (then (return (local.get $code))))
  (f64.store offset=712 (local.get $h)
    (f64.add (f64.load offset=704 (local.get $h)) (f64.load offset=0 (global.get $HA4))))
  (if (i32.gt_u (local.get $reach) (i32.const 1))
    (then
      (f64.store offset=720 (local.get $h)
        (f64.add (f64.load offset=704 (local.get $h)) (f64.load offset=8 (global.get $HA4))))))
  (if (i32.gt_u (local.get $reach) (i32.const 2))
    (then
      (f64.store offset=728 (local.get $h)
        (f64.add (f64.load offset=720 (local.get $h)) (f64.load offset=16 (global.get $HA4))))))
  (i32.const 0))

;; $b_keep_alone(side): a side's own density, by which a solve of more sides starts (referee: the end of
;; `Wide4::solves`).
;; Reads $DP4B, which holds a pair of two functions twice. Writes the side's triangle of $KIN4B, once each.
(func $b_keep_alone (param $side i32)
  (local $to i32) (local $from i32) (local $n i32) (local $i i32) (local $j i32)
  (local.set $to (i32.add (global.get $KIN4B) (i32.mul (local.get $side) (i32.const 61504))))
  (local.set $from (global.get $DP4B))
  (call $b_copy (local.get $to) (local.get $from) (i32.shl (i32.load offset=660 (global.get $H4B)) (i32.const 3)))
  (local.set $n (i32.load offset=648 (global.get $H4B)))
  ;; one pass a row; i and j count eight bytes, and a row is rounded up to sixteen
  (local.set $n (i32.shl (local.get $n) (i32.const 3)))
  (loop $row
    (local.set $j (i32.const 0))
    (block $done (loop $member
      (br_if $done (i32.ge_u (local.get $j) (local.get $i)))
      (f64.store (i32.add (local.get $to) (local.get $j))
        (f64.mul (f64.const 0.5) (f64.load (i32.add (local.get $from) (local.get $j)))))
      (local.set $j (i32.add (local.get $j) (i32.const 8)))
      (br $member)))
    (local.set $j (i32.and (i32.add (local.get $i) (i32.const 16)) (i32.const -16)))
    (local.set $to (i32.add (local.get $to) (local.get $j)))
    (local.set $from (i32.add (local.get $from) (local.get $j)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n)))))

;; $b_solves(list, count, reach) -> i32: the solves of a call, one after another (WIDE.md B2; referee
;; `Wide4::solves`).
;;   list: a byte a solve from the lowest up, the sides that give functions in its low half and those that give
;;   electrons in its high. count: how many, 1 to 7. reach: as $b_whole takes it.
;; Result: 1, and every reading written; or 0 and the refusal of the solve that ends the call.
;; A set of sides without a nucleus gives 0. A set that a solve before had, for some of its sides hold no nucleus,
;; takes that solve's numbers. Every solve's sizes stand before the first one runs.
(func $b_solves (param $list i64) (param $count i32) (param $reach i32) (result i32)
  (local $here i32) (local $j i32) (local $k i32) (local $one i32) (local $code i32) (local $same i32) (local $lv i32)
  (local $s0 i32) (local $s1 i32) (local $h i32)
  (local.set $h (global.get $H4B))
  (call $b_zero (global.get $LV4B) (i32.const 288))
  ;; the sides that hold a nucleus, in both halves of a byte
  (local.set $here
    (i32.or
      (i32.or
        (i32.ne (i32.load offset=612 (local.get $h)) (i32.const 0))
        (i32.shl (i32.ne (i32.load offset=616 (local.get $h)) (i32.const 0)) (i32.const 1)))
      (i32.shl (i32.ne (i32.load offset=620 (local.get $h)) (i32.const 0)) (i32.const 2))))
  (local.set $here (i32.mul (local.get $here) (i32.const 17)))
  ;; the sizes
  (loop $size
    (local.set $one (call $b_nth (local.get $list) (local.get $j) (local.get $here)))
    (if (i32.and (local.get $one) (i32.const 15))
      (then
        (if (local.tee $code
              (call $b_lay_shells (i32.and (local.get $one) (i32.const 15))
                (i32.shr_u (local.get $one) (i32.const 4))))
          (then (return (call $b_refuse (local.get $code) (i32.const 0)))))))
    (br_if $size (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $count))))
  ;; one pass a solve
  (local.set $j (i32.const 0))
  (loop $solve
    (local.set $one (call $b_nth (local.get $list) (local.get $j) (local.get $here)))
    (local.set $lv (i32.add (global.get $LV4B) (i32.shl (local.get $j) (i32.const 5))))
    (if (i32.and (local.get $one) (i32.const 15))
      (then
        ;; the last solve before with the same sides, or -1
        (local.set $same (i32.const -1))
        (local.set $k (i32.const 0))
        (block $done (loop $before
          (br_if $done (i32.ge_u (local.get $k) (local.get $j)))
          (if (i32.eq (call $b_nth (local.get $list) (local.get $k) (local.get $here)) (local.get $one))
            (then (local.set $same (local.get $k))))
          (local.set $k (i32.add (local.get $k) (i32.const 1)))
          (br $before)))
        (if (i32.ne (local.get $same) (i32.const -1))
          (then
            (call $b_copy (local.get $lv) (i32.add (global.get $LV4B) (i32.shl (local.get $same) (i32.const 5)))
              (i32.const 32))
            (f64.store offset=224 (i32.add (global.get $LV4B) (i32.shl (local.get $j) (i32.const 3)))
              (f64.load offset=224 (i32.add (global.get $LV4B) (i32.shl (local.get $same) (i32.const 3))))))
          (else
            (if (local.tee $code
                  (call $b_whole (i32.and (local.get $one) (i32.const 15)) (i32.shr_u (local.get $one) (i32.const 4))
                    (local.get $reach)))
              (then (return (call $b_refuse (local.get $code) (i32.const 0)))))
            (call $b_copy (local.get $lv) (i32.add (local.get $h) (i32.const 704)) (i32.const 32))
            (f64.store offset=224 (i32.add (global.get $LV4B) (i32.shl (local.get $j) (i32.const 3)))
              (f64.load (i32.add (local.get $lv) (i32.shl (local.get $reach) (i32.const 3)))))
            (local.set $s0 (i32.add (local.get $s0) (i32.load offset=740 (local.get $h))))
            (local.set $s1 (i32.add (local.get $s1) (i32.load offset=744 (local.get $h))))
            (i32.store offset=12 (local.get $h)
              (i32.add (i32.load offset=12 (local.get $h)) (i32.const 1)))  ;; solves
            ;; one side alone: its density is kept for the solves behind
            (local.set $one (i32.and (local.get $one) (i32.const 15)))
            (if (i32.eqz (i32.and (local.get $one) (i32.sub (local.get $one) (i32.const 1))))
              (then (call $b_keep_alone (i32.shr_u (local.get $one) (i32.const 1)))))))))
    (br_if $solve (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $count))))
  ;; what the last solve left becomes the readings
  (i32.store offset=8 (local.get $h) (i32.load offset=736 (local.get $h)))  ;; functions
  (i64.store offset=24 (local.get $h) (i64.load offset=740 align=4 (local.get $h)))  ;; steps
  (i32.store offset=32 (local.get $h) (local.get $s0))  ;; the call's steps of the mean field
  (i32.store offset=36 (local.get $h) (local.get $s1))  ;; and its cycles
  (v128.store offset=40 (local.get $h) (v128.load offset=752 (local.get $h)))  ;; repulsion and resid
  (v128.store offset=56 (local.get $h) (v128.load offset=768 (local.get $h)))  ;; dipole x and y
  (v128.store offset=72 (local.get $h) (v128.load offset=784 (local.get $h)))  ;; dipole z and trace
  (call $b_copy (i32.add (local.get $h) (i32.const 288)) (global.get $LV4B) (i32.const 224))  ;; level
  (call $b_copy (i32.add (local.get $h) (i32.const 216)) (i32.add (global.get $LV4B) (i32.const 224)) (i32.const 56))
  (i32.const 1))

;; $b_nth(list, j, here) -> i32: solve j of a list, of the sides that hold a nucleus.
;;   list: as $b_solves takes it. here: a bit a side, in both halves of a byte.
(func $b_nth (param $list i64) (param $j i32) (param $here i32) (result i32)
  (i32.and
    (i32.wrap_i64 (i64.shr_u (local.get $list) (i64.extend_i32_u (i32.shl (local.get $j) (i32.const 3)))))
    (local.get $here)))

;; $e_solve() -> i32 (export "e_solve"): the molecule of side 0 (WIDE.md B2; referee `Wide4::solve_one`).
;; Result: 1; or 0 and a refusal of code 5 (no nucleus), 7, 11, 12 or 13.
(func $e_solve (export "e_solve") (result i32)
  (if (i32.eqz (i32.load offset=612 (global.get $H4B))) (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (call $b_solves (i64.const 0x11) (i32.const 1) (i32.load offset=516 (global.get $H4B))))

;; $p_solve(depth) -> i32 (export "p_solve"): sides 0 and 1 alone and together (WIDE.md B2; referee
;; `Wide4::solve_pair`).
;;   depth: from 4 on, each side's electrons in the functions of both as well.
;; Result: 1; or 0 and a refusal of code 5 (a side with no nucleus), 7, 11, 12 or 13.
(func $p_solve (export "p_solve") (param $depth i32) (result i32)
  (if (i32.or
        (i32.eqz (i32.load offset=612 (global.get $H4B)))
        (i32.eqz (i32.load offset=616 (global.get $H4B))))
    (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (call $b_solves (i64.const 0x2313332211)
    (select (i32.const 5) (i32.const 3) (i32.gt_s (local.get $depth) (i32.const 3)))
    (i32.load offset=516 (global.get $H4B))))

;; $b_no_triples() -> i32: the reach of a solve of three and of a bending, 2 at the most.
(func $b_no_triples (result i32)
  (local $r i32)
  (local.set $r (i32.load offset=516 (global.get $H4B)))
  (select (local.get $r) (i32.const 2) (i32.lt_u (local.get $r) (i32.const 2))))

;; $t_solve() -> i32 (export "t_solve"): the sides alone, two by two and all together, no further than CCSD, and what
;; the third adds (WIDE.md B2; referee `Wide4::solve_three`).
;; Result: 1; or 0 and a refusal of code 5 (no nucleus), 7, 11, 12 or 13. Writes third @208 with the readings.
;; Must not break: the whole less the three pairs, then plus the three alone, from the left.
(func $t_solve (export "t_solve") (result i32)
  (local $h i32)
  (local.set $h (global.get $H4B))
  (if (i32.eqz (i32.load offset=4 (local.get $h))) (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  (if (i32.eqz (call $b_solves (i64.const 0x77665533442211) (i32.const 7) (call $b_no_triples)))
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

;; $t_bend() -> i32 (export "t_bend"): side 0 in fields of 2^-7 along each axis and against it, then at rest, no
;; further than CCSD: its bending (WIDE.md B2; referee `Wide4::bend`).
;; Result: 1; or 0 and the refusal of a solve. Writes alpha @184 to @207, and takes b_field's field away.
;; Must not break: x, y, z, each with the field and then against it, the solve at rest last.
(func $t_bend (export "t_bend") (result i32)
  (local $h i32) (local $k i32) (local $s0 i32) (local $s1 i32) (local $e i32)
  (local.set $h (global.get $H4B))
  (local.set $e (global.get $EN4B))
  (if (i32.eqz (i32.load offset=612 (local.get $h))) (then (return (call $b_refuse (i32.const 5) (i32.const 0)))))
  ;; one pass a solve
  (loop $solve
    (call $b_still)
    (if (i32.lt_u (local.get $k) (i32.const 6))
      (then
        (f64.store offset=528
          (i32.add (local.get $h) (i32.shl (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 3)))
          (select (f64.const -0.0078125) (f64.const 0.0078125) (i32.and (local.get $k) (i32.const 1))))))
    (if (i32.eqz (call $b_solves (i64.const 0x11) (i32.const 1) (call $b_no_triples)))
      (then
        (call $b_still)
        (return (i32.const 0))))
    (local.set $s0 (i32.add (local.get $s0) (i32.load offset=32 (local.get $h))))
    (local.set $s1 (i32.add (local.get $s1) (i32.load offset=36 (local.get $h))))
    (f64.store (i32.add (local.get $e) (i32.shl (local.get $k) (i32.const 3))) (f64.load offset=216 (local.get $h)))
    (br_if $solve (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 7))))
  (i32.store offset=32 (local.get $h) (local.get $s0))  ;; the call's steps of the mean field
  (i32.store offset=36 (local.get $h) (local.get $s1))  ;; and its cycles
  (local.set $k (i32.const 0))
  ;; the curve along each axis, one pass an axis: 1 / h^2 = 16384; k counts eight bytes
  (loop $axis
    (local.set $s0 (i32.add (local.get $e) (i32.shl (local.get $k) (i32.const 1))))
    (f64.store offset=184 (i32.add (local.get $h) (local.get $k))
      (f64.neg
        (f64.mul
          (f64.sub
            (f64.add (f64.load offset=0 (local.get $s0)) (f64.load offset=8 (local.get $s0)))
            (f64.mul (f64.const 2.0) (f64.load offset=216 (local.get $h))))
          (f64.const 16384.0))))  ;; alpha
    (br_if $axis (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 24))))
  (i32.const 1))

;; $b_stand(x, z) -> i32: a solve with the second nucleus at (x, 0, z) and the third at (-x, 0, z) (referee
;; `Wide4::stand`). Result: $e_solve's. Writes the two in $NUC4B.
(func $b_stand (param $x f64) (param $z f64) (result i32)
  (f64.store offset=32 (global.get $NUC4B) (local.get $x))
  (f64.store offset=48 (global.get $NUC4B) (local.get $z))
  (f64.store offset=64 (global.get $NUC4B) (f64.neg (local.get $x)))
  (f64.store offset=80 (global.get $NUC4B) (local.get $z))
  (call $e_solve))

;; $e_bent(za, aa, zb, ab, x0, z0) -> i32 (export "e_bent"): the shape where the energy is lowest, and what the
;; molecule there answers to a field (WIDE.md B2; referee `Wide4::bent`): S4e's steps of Newton on the energy over (x,
;; z), a nucleus (za, aa) at the origin and two of (zb, ab) at (x, 0, z) and (-x, 0, z), from (x0, z0) bohr, eleven
;; solves a step; then ten solves in a field of 2^-8 and one at rest.
;; Result: 1; or 0 and a refusal of code 1 or 2 (the words), 4 (the start), 9 (no lowest point in twelve steps, or
;; none in reach), or the code of a solve refused inside, which is counted there once.
;; Writes side 0's three nuclei and takes every other away, $EN4B, arm @88, slope @104, charge @120, response @128 to
;; @183.
;; Must not break: both words, then the two numbers, before any nucleus is set; the eleven points in the order of the
;; two constants; the five-point slopes and curves and the crossed curve grouped as written; the step from both; the
;; fields along x, along y, along z and against it, then the three slopes, each both ways.
(func $e_bent (export "e_bent") (param $za i32) (param $aa i32) (param $zb i32) (param $ab i32) (param $x f64)
  (param $z f64) (result i32)
  (local $ca i32) (local $cb i32) (local $step i32) (local $k i32) (local $o i32) (local $h i32) (local $s0 i32)
  (local $s1 i32) (local $ex i64) (local $ez i64) (local $ret i32)
  (local $gx f64) (local $gz f64) (local $fxx f64) (local $fzz f64) (local $fxz f64) (local $det f64) (local $dx f64)
  (local $dz f64) (local $e0 f64)
  (local.set $h (global.get $H4B))
  (local.set $ca (call $b_words (local.get $za) (local.get $aa)))
  (if (i32.lt_s (local.get $ca) (i32.const 0))
    (then (return (call $b_refuse (i32.sub (i32.const 0) (local.get $ca)) (i32.const 0)))))
  (local.set $cb (call $b_words (local.get $zb) (local.get $ab)))
  (if (i32.lt_s (local.get $cb) (i32.const 0))
    (then (return (call $b_refuse (i32.sub (i32.const 0) (local.get $cb)) (i32.const 0)))))
  ;; finite, the arms off the centre, and off each other: 4 x^2 is the square of the distance between them
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $z) (local.get $z)) (f64.const 0.0)))
        (i32.or
          (f64.lt
            (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $z) (local.get $z)))
            (global.get $b_CLOSE))
          (f64.lt (f64.mul (f64.const 4.0) (f64.mul (local.get $x) (local.get $x))) (global.get $b_CLOSE))))
    (then (return (call $b_refuse (i32.const 4) (i32.const 0)))))
  (call $b_zero (global.get $NUC4B) (i32.const 960))
  (i32.store offset=24 (global.get $NUC4B) (local.get $ca))
  (i32.store offset=56 (global.get $NUC4B) (local.get $cb))
  (i32.store offset=88 (global.get $NUC4B) (local.get $cb))
  (i32.store offset=612 (local.get $h) (i32.const 3))
  (i32.store offset=616 (local.get $h) (i32.const 0))
  (i32.store offset=620 (local.get $h) (i32.const 0))
  (i32.store offset=0 (local.get $h) (i32.const 3))  ;; atoms
  (i32.store offset=4 (local.get $h)
    (i32.add (i32.add (local.get $ca) (local.get $cb)) (local.get $cb)))  ;; electrons
  (call $b_still)
  (local.set $o (global.get $EN4B))
  ;; one pass a step
  (loop $newton
    (if (i32.eq (local.get $step) (i32.const 12)) (then (return (call $b_refuse (i32.const 9) (i32.const 0)))))
    ;; the eleven points, a digit of either constant each: 1/256 bohr times the digit less 2
    (local.set $ex (i64.const 0x13222220413))
    (local.set $ez (i64.const 0x13204132222))
    (local.set $k (i32.const 0))
    (loop $point
      (if (i32.eqz
            (call $b_stand
              (f64.add (local.get $x)
                (f64.mul (f64.const 0.00390625)
                  (f64.convert_i64_s (i64.sub (i64.and (local.get $ex) (i64.const 15)) (i64.const 2)))))
              (f64.add (local.get $z)
                (f64.mul (f64.const 0.00390625)
                  (f64.convert_i64_s (i64.sub (i64.and (local.get $ez) (i64.const 15)) (i64.const 2)))))))
        (then (return (i32.const 0))))
      (local.set $s0 (i32.add (local.get $s0) (i32.load offset=32 (local.get $h))))
      (local.set $s1 (i32.add (local.get $s1) (i32.load offset=36 (local.get $h))))
      (f64.store (i32.add (local.get $o) (local.get $k)) (f64.load offset=216 (local.get $h)))
      (local.set $ex (i64.shr_u (local.get $ex) (i64.const 4)))
      (local.set $ez (i64.shr_u (local.get $ez) (i64.const 4)))
      (br_if $point (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 88))))
    ;; the slopes: (8 (e+1 - e-1) - (e+2 - e-2)) / 12 h, and 12 h = 0.046875
    (local.set $gx
      (f64.div
        (f64.sub
          (f64.mul (f64.const 8.0) (f64.sub (f64.load offset=0 (local.get $o)) (f64.load offset=8 (local.get $o))))
          (f64.sub (f64.load offset=16 (local.get $o)) (f64.load offset=24 (local.get $o))))
        (f64.const 0.046875)))
    (local.set $gz
      (f64.div
        (f64.sub
          (f64.mul (f64.const 8.0) (f64.sub (f64.load offset=32 (local.get $o)) (f64.load offset=40 (local.get $o))))
          (f64.sub (f64.load offset=48 (local.get $o)) (f64.load offset=56 (local.get $o))))
        (f64.const 0.046875)))
    ;; the curves: (16 (e+1 + e-1) - (e+2 + e-2) - 30 e0) / 12 h^2, and h^2 = 2^-16
    (local.set $fxx
      (f64.div
        (f64.sub
          (f64.sub
            (f64.mul (f64.const 16.0)
              (f64.add (f64.load offset=0 (local.get $o)) (f64.load offset=8 (local.get $o))))
            (f64.add (f64.load offset=16 (local.get $o)) (f64.load offset=24 (local.get $o))))
          (f64.mul (f64.const 30.0) (f64.load offset=64 (local.get $o))))
        (f64.const 0x1.8p-13)))
    (local.set $fzz
      (f64.div
        (f64.sub
          (f64.sub
            (f64.mul (f64.const 16.0)
              (f64.add (f64.load offset=32 (local.get $o)) (f64.load offset=40 (local.get $o))))
            (f64.add (f64.load offset=48 (local.get $o)) (f64.load offset=56 (local.get $o))))
          (f64.mul (f64.const 30.0) (f64.load offset=64 (local.get $o))))
        (f64.const 0x1.8p-13)))
    ;; the crossed curve, from the two points of the diagonal, over 2 h^2
    (local.set $fxz
      (f64.div
        (f64.add
          (f64.sub
            (f64.sub
              (f64.add (f64.load offset=72 (local.get $o)) (f64.load offset=80 (local.get $o)))
              (f64.add (f64.load offset=0 (local.get $o)) (f64.load offset=8 (local.get $o))))
            (f64.add (f64.load offset=32 (local.get $o)) (f64.load offset=40 (local.get $o))))
          (f64.mul (f64.const 2.0) (f64.load offset=64 (local.get $o))))
        (f64.const 0x1p-15)))
    (local.set $det
      (f64.sub (f64.mul (local.get $fxx) (local.get $fzz)) (f64.mul (local.get $fxz) (local.get $fxz))))
    (if (i32.eqz (i32.and (f64.gt (local.get $fxx) (f64.const 0.0)) (f64.gt (local.get $det) (f64.const 0.0))))
      (then (return (call $b_refuse (i32.const 9) (i32.const 0)))))
    (local.set $dx
      (f64.div
        (f64.sub (f64.mul (local.get $fxz) (local.get $gz)) (f64.mul (local.get $fzz) (local.get $gx)))
        (local.get $det)))
    (local.set $dz
      (f64.div
        (f64.sub (f64.mul (local.get $fxz) (local.get $gx)) (f64.mul (local.get $fxx) (local.get $gz)))
        (local.get $det)))
    (local.set $x (f64.add (local.get $x) (local.get $dx)))
    (local.set $z (f64.add (local.get $z) (local.get $dz)))
    (local.set $step (i32.add (local.get $step) (i32.const 1)))
    ;; settled where both parts of the step are under 2^-20 bohr
    (br_if $newton
      (i32.eqz
        (i32.and
          (f64.lt (f64.abs (local.get $dx)) (f64.const 0x1p-20))
          (f64.lt (f64.abs (local.get $dz)) (f64.const 0x1p-20))))))
  ;; the ten fields: x, y, z twice, then the three slopes twice each; the second of two against the first
  (local.set $k (i32.const 0))
  (loop $field
    (f64.store offset=528
      (i32.add (local.get $h)
        (i32.shl
          (select (local.get $k) (i32.add (i32.shr_u (local.get $k) (i32.const 1)) (i32.const 1))
            (i32.lt_u (local.get $k) (i32.const 2)))
          (i32.const 3)))
      (select (f64.const -0.00390625) (f64.const 0.00390625)
        (i32.and (i32.gt_u (local.get $k) (i32.const 1)) (local.get $k))))
    (local.set $ret (call $b_stand (local.get $x) (local.get $z)))
    (call $b_still)
    (if (i32.eqz (local.get $ret)) (then (return (i32.const 0))))
    (local.set $s0 (i32.add (local.get $s0) (i32.load offset=32 (local.get $h))))
    (local.set $s1 (i32.add (local.get $s1) (i32.load offset=36 (local.get $h))))
    (f64.store (i32.add (local.get $o) (i32.shl (local.get $k) (i32.const 3))) (f64.load offset=216 (local.get $h)))
    (br_if $field (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 10))))
  (if (i32.eqz (call $b_stand (local.get $x) (local.get $z))) (then (return (i32.const 0))))
  (i32.store offset=32 (local.get $h) (i32.add (local.get $s0) (i32.load offset=32 (local.get $h))))
  (i32.store offset=36 (local.get $h) (i32.add (local.get $s1) (i32.load offset=36 (local.get $h))))
  (local.set $e0 (f64.load offset=216 (local.get $h)))
  (f64.store offset=88 (local.get $h) (local.get $x))  ;; arm x
  (f64.store offset=96 (local.get $h) (local.get $z))  ;; arm z
  (f64.store offset=104 (local.get $h) (local.get $gx))  ;; slope x
  (f64.store offset=112 (local.get $h) (local.get $gz))  ;; slope z
  ;; the dipole along z, over 2 h
  (f64.store offset=128 (local.get $h)
    (f64.div (f64.sub (f64.load offset=24 (local.get $o)) (f64.load offset=16 (local.get $o))) (f64.const 0x1p-7)))
  ;; the bending along x, y and z, over h^2
  (f64.store offset=136 (local.get $h)
    (f64.div
      (f64.mul (f64.sub (local.get $e0) (f64.load offset=0 (local.get $o))) (f64.const 2.0))
      (f64.const 0x1p-16)))
  (f64.store offset=144 (local.get $h)
    (f64.div
      (f64.mul (f64.sub (local.get $e0) (f64.load offset=8 (local.get $o))) (f64.const 2.0))
      (f64.const 0x1p-16)))
  (f64.store offset=152 (local.get $h)
    (f64.div
      (f64.sub (f64.add (local.get $e0) (local.get $e0))
        (f64.add (f64.load offset=16 (local.get $o)) (f64.load offset=24 (local.get $o))))
      (f64.const 0x1p-16)))
  ;; the second moments of the charge along x, y and z, over h
  (f64.store offset=160 (local.get $h)
    (f64.div (f64.sub (f64.load offset=40 (local.get $o)) (f64.load offset=32 (local.get $o)))
      (f64.const 0.00390625)))
  (f64.store offset=168 (local.get $h)
    (f64.div (f64.sub (f64.load offset=56 (local.get $o)) (f64.load offset=48 (local.get $o)))
      (f64.const 0.00390625)))
  (f64.store offset=176 (local.get $h)
    (f64.div (f64.sub (f64.load offset=72 (local.get $o)) (f64.load offset=64 (local.get $o)))
      (f64.const 0.00390625)))
  (f64.store offset=120 (local.get $h)
    (f64.div (f64.load offset=128 (local.get $h)) (f64.add (local.get $z) (local.get $z))))  ;; charge
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; The readings (WIDE.md B2; referee `Head`). Each reads its field of the header and writes nothing. The three tiers
;; share one header, so a p_ or a t_ reading is the e_ reading of its name.

;; e_atoms(), p_atoms() -> i32 (exports): the nuclei that stand, every side's together.
(func $e_atoms (export "e_atoms") (result i32) (i32.load offset=0 (global.get $H4B)))
(func $p_atoms (export "p_atoms") (result i32) (i32.load offset=0 (global.get $H4B)))
;; e_electrons(), p_electrons() -> i32 (exports): the electrons that bring their charge to nothing.
(func $e_electrons (export "e_electrons") (result i32) (i32.load offset=4 (global.get $H4B)))
(func $p_electrons (export "p_electrons") (result i32) (i32.load offset=4 (global.get $H4B)))
;; e_orbitals() -> i32 (export): the functions of the last solve.
(func $e_orbitals (export "e_orbitals") (result i32) (i32.load offset=8 (global.get $H4B)))
;; e_solves() -> i32 (export): the solves that ended since the last init.
(func $e_solves (export "e_solves") (result i32) (i32.load offset=12 (global.get $H4B)))
;; e_refusals(), p_refusals(), t_refusals() -> i32 (exports): the calls refused since the last init.
(func $e_refusals (export "e_refusals") (result i32) (i32.load offset=16 (global.get $H4B)))
(func $p_refusals (export "p_refusals") (result i32) (i32.load offset=16 (global.get $H4B)))
(func $t_refusals (export "t_refusals") (result i32) (i32.load offset=16 (global.get $H4B)))
;; e_why(), p_why(), t_why() -> i32 (exports): the code of the last refusal, 0 for none.
(func $e_why (export "e_why") (result i32) (i32.load offset=20 (global.get $H4B)))
(func $p_why (export "p_why") (result i32) (i32.load offset=20 (global.get $H4B)))
(func $t_why (export "t_why") (result i32) (i32.load offset=20 (global.get $H4B)))
;; e_steps() -> i32 (export): the last solve's steps of the mean field and cycles of the amplitudes, added.
(func $e_steps (export "e_steps") (result i32)
  (i32.add (i32.load offset=24 (global.get $H4B)) (i32.load offset=28 (global.get $H4B))))
;; p_passes(), t_passes() -> i32 (exports): the same over every solve of the last call.
(func $p_passes (export "p_passes") (result i32)
  (i32.add (i32.load offset=32 (global.get $H4B)) (i32.load offset=36 (global.get $H4B))))
(func $t_passes (export "t_passes") (result i32) (call $p_passes))
;; b_steps(k) -> i32 (export): the last solve's steps, 0 the mean field's and 1 the amplitudes'; 0 for any other k.
(func $b_steps (export "b_steps") (param $k i32) (result i32)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (i32.const 0))))
  (i32.load offset=24 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 2)))))

;; $b_number(at, k, many) -> f64: number k of a row of readings; 0.0 past its end.
;;   at: the row's first byte in the header. k: 0 to many - 1.
(func $b_number (param $at i32) (param $k i32) (param $many i32) (result f64)
  (if (i32.ge_u (local.get $k) (local.get $many)) (then (return (f64.const 0.0))))
  (f64.load (i32.add (i32.add (global.get $H4B) (local.get $at)) (i32.shl (local.get $k) (i32.const 3)))))

;; e_energy() -> f64 (export): the energy of the last call's first solve, as far as it went, with the nuclei, hartree.
(func $e_energy (export "e_energy") (result f64) (f64.load offset=216 (global.get $H4B)))
;; t_energy(k) -> f64 (export): the energy of solve k of the last call: A, B, C, AB, AC, BC, ABC after t_solve.
(func $t_energy (export "t_energy") (param $k i32) (result f64)
  (call $b_number (i32.const 216) (local.get $k) (i32.const 7)))
;; p_energy(k) -> f64 (export): S4p's places after p_solve: E_A and E_B at 0 and 1, E at 5; each side in the functions
;; of both at 6 and 7; 0 for any other k.
(func $p_energy (export "p_energy") (param $k i32) (result f64)
  (if (i32.lt_u (local.get $k) (i32.const 2)) (then (return (call $t_energy (local.get $k)))))
  (if (i32.lt_u (i32.sub (local.get $k) (i32.const 5)) (i32.const 3))
    (then (return (call $t_energy (i32.sub (local.get $k) (i32.const 3))))))
  (f64.const 0.0))
;; b_level(j, k) -> f64 (export): solve j of the last call by the mean field, second order, CCSD and CCSD(T), k = 0 to
;; 3; 0 past the reach and for any other j or k.
(func $b_level (export "b_level") (param $j i32) (param $k i32) (result f64)
  (if (i32.or (i32.gt_u (local.get $j) (i32.const 6)) (i32.gt_u (local.get $k) (i32.const 3)))
    (then (return (f64.const 0.0))))
  (call $b_number (i32.const 288) (i32.add (i32.shl (local.get $j) (i32.const 2)) (local.get $k)) (i32.const 28)))
;; t_third() -> f64 (export): what the third adds to the pairs, hartree.
(func $t_third (export "t_third") (result f64) (f64.load offset=208 (global.get $H4B)))
;; t_alpha(k) -> f64 (export): t_bend's bending along x, y or z, bohr^3; 0 for any other k.
(func $t_alpha (export "t_alpha") (param $k i32) (result f64)
  (call $b_number (i32.const 184) (local.get $k) (i32.const 3)))
;; b_response(k) -> f64 (export): e_bent's dipole along z, its bending along x, y and z, its second moments of the
;; charge along x, y and z, k = 0 to 6, atomic units; 0 for any other k.
(func $b_response (export "b_response") (param $k i32) (result f64)
  (call $b_number (i32.const 128) (local.get $k) (i32.const 7)))
;; e_repulsion() -> f64 (export): the last solve's nuclei against each other and in the field, hartree.
(func $e_repulsion (export "e_repulsion") (result f64) (f64.load offset=40 (global.get $H4B)))
;; e_resid(), p_resid() -> f64 (exports): the length of the block that ended the last solve's mean field, hartree.
(func $e_resid (export "e_resid") (result f64) (f64.load offset=48 (global.get $H4B)))
(func $p_resid (export "p_resid") (result f64) (f64.load offset=48 (global.get $H4B)))
;; e_dipole(k) -> f64 (export): the mean field's dipole along x, y or z, electron charges times bohr; 0 for any other
;; k.
(func $e_dipole (export "e_dipole") (param $k i32) (result f64)
  (call $b_number (i32.const 56) (local.get $k) (i32.const 3)))
;; e_trace() -> f64 (export): the electrons that the density holds.
(func $e_trace (export "e_trace") (result f64) (f64.load offset=80 (global.get $H4B)))
;; e_arm_x(), e_arm_z() -> f64 (exports): the second nucleus's place where e_bent settled, bohr.
(func $e_arm_x (export "e_arm_x") (result f64) (f64.load offset=88 (global.get $H4B)))
(func $e_arm_z (export "e_arm_z") (result f64) (f64.load offset=96 (global.get $H4B)))
;; e_slope(k) -> f64 (export): the energy's slope along x or z, k = 0, 1, at e_bent's last step, hartree a bohr.
(func $e_slope (export "e_slope") (param $k i32) (result f64)
  (call $b_number (i32.const 104) (local.get $k) (i32.const 2)))
;; e_charge() -> f64 (export): the charge on each arm that gives e_bent's dipole, electron charges.
(func $e_charge (export "e_charge") (result f64) (f64.load offset=120 (global.get $H4B)))

;; $b_stage(k) -> i64 (export "b_stage"): FNV-1a 64 over the bytes of stage k as the last solve left them (WIDE.md B2;
;; referee `Wide4::stage`).
;;   k: 0 to 7 this half's, 8 to 11 the second half's 0 to 3. Any other k, and a stage the last solve did not reach,
;;   gives the offset basis.
;; Reads the bytes @576 to @607 of $H4B and the stage. Writes nothing.
(func $b_stage (export "b_stage") (param $k i32) (result i64)
  (local $p i32) (local $end i32) (local $h i64)
  (local.set $h (global.get $b_FNV))
  (if (i32.gt_u (local.get $k) (i32.const 11)) (then (return (local.get $h))))
  (if (i32.gt_u (local.get $k) (i32.const 7))
    (then
      (if (i32.eqz (i32.load offset=608 (global.get $H4B))) (then (return (local.get $h))))
      (return (call $amps4b_stage (i32.sub (local.get $k) (i32.const 8))))))
  ;; where the stage starts
  (local.set $p (global.get $BOYS4B))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $p (global.get $ROWS4B))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (local.set $p (global.get $ONE4B))))
  (if (i32.eq (local.get $k) (i32.const 3)) (then (local.set $p (global.get $TWO4B))))
  (if (i32.eq (local.get $k) (i32.const 4)) (then (local.set $p (global.get $ORB4B))))
  (if (i32.eq (local.get $k) (i32.const 5)) (then (local.set $p (global.get $TWO4B))))
  (if (i32.eq (local.get $k) (i32.const 6)) (then (local.set $p (global.get $EPS4B))))
  (if (i32.eq (local.get $k) (i32.const 7)) (then (local.set $p (global.get $G4B))))
  (local.set $end
    (i32.add (local.get $p)
      (i32.load offset=576 (i32.add (global.get $H4B) (i32.shl (local.get $k) (i32.const 2))))))
  (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $h))))
  ;; one pass a byte
  (loop $byte
    (local.set $h
      (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (br_if $byte (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $end))))
  (local.get $h))
