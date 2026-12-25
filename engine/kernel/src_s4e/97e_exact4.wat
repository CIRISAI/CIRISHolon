;; =====================================================================================================
;; 97e_exact4.wat -- tier S4e, a molecule's electrons solved exactly.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Nuclei stand at points, and their electrons spread around them as waves. A few shapes are laid on each nucleus,
;;   and the electrons can fill those shapes in many ways. The kernel lays out every way, weighs each against every
;;   other, and finds the one blend of all of them that has the least energy. No electron is averaged over another.
;;   Of the whole molecule a few facts are kept for the tier above: its energy, its shape, and where its charge sits.
;;
;; WHY IT EXISTS.
;;   It is the second step up from the hadron (briefs/EXACT.md, the research lead's word of 2026-12-25). S3c hands it
;;   each nucleus's charge and electrons as counts of words. It hands the molecule's law water's arm, the sine and
;;   the cosine of its half angle, and the charge of a hydrogen (briefs/LAW.md). S4 serves two pair curves that were
;;   solved off the kernel; here the solve is the kernel's own text. Tests X0 to X9, gate4e.mjs.
;;   Declared: the basis, 98e_table4e.wat. Computed: every number that follows from it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms stick together and make
;;   molecules. From far away, you only need a few facts about each one. Those few facts are what a read keeps."
;;   Straight line steps 3 (charge comes in thirds, and thirds are never seen alone) and 7 (a thing is a pattern that
;;   closes). Nothing here is drawn.
;;
;; LEAN. none for the solve. The charges and the electrons come from $c_sum and $c_q6, whose theorems 95c_closed3.wat
;;   names.
;;
;; SPEC.    engine/kernel/briefs/EXACT.md, B1 to B8.
;; REFEREE. engine/crates/holon-kernel-ref/src/exact4.rs, `Exact4`: `init`, `atom`, `solve`, `bent`, `stage` and the
;;          fields of its `Head`; each function below names its own. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat, where every layout stands).
;;   $H4E 0x7000000, 4,096 bytes: the header, $TRI4E in it. $NUC4E 0x7001000, 512: the nuclei.
;;   $BOYS4E 0x7001640, 56,592: stage 0, the Boys table, $BASE4E behind it.
;;   $SHL4E 0x700F380, 160, and $PAIR4E 0x700F440, 5,280: the shells and their pairs.
;;   $ROWS4E 0x7010900, 20,400: stage 1, the pairs of Gaussians.
;;   $ONE4E 0x70158C0, 2,688: stage 2, the one-electron integrals. $TWO4E 0x7016340, 24,640: stage 3, the repulsion.
;;   $MEAN4E 0x701C380, 24,640: the mean field's matrix.
;;   $ORB4E 0x70223C0, 800: stage 4, the orbitals. $HALF4E 0x7022700, 24,640: the pairs half turned to them.
;;   $OVER4E 0x7028740, 25,088: stage 5, the integrals over the orbitals.
;;   $MASKA4E 0x702E940 and $MASKB4E 0x702ED40, 1,008 each; $MOVEA4E 0x702F140 and $MOVEB4E 0x703B640, 50,400 each;
;;   $PQ4E 0x7047B40, 180; $SIDE4E 0x7047C00, 50,400: the strings and their moves.
;;   $FA4E 0x7054540 and $FB4E 0x706FE40, 112,896 each; $FT4E 0x708B740, 221,760: the strings' fields.
;;   $OWN4E 0x70C1980, 1,524,096: stage 6, the two one-spin matrices and the diagonal.
;;   $X4E 0x7235B00 (stage 7, the state), $HX4E, $W4E, $HW4E, $P4E, $HP4E, 508,032 each.
;;   $Z4E 0x751EA00, 282,240, and $SG4E 0x7563880, 39,608: a pair's columns of a vector, its integrals with either
;;   sign. $DENS4E 0x75A8700, 448: stage 8, the density.
;;   $R4E 0x75A88C0 to the end of $F4E, 21,968: scratch, which outlives no call.
;;   Read but owned by others: $TAB4E (98e_table4e.wat) and S4's $EXP4 (98_table4.wat).
;;
;; CALLS.     $c_sum and $c_q6 of 95c_closed3.wat.
;; CALLED BY. no other fragment.
;; EXPORTS.   e_init, e_atom, e_solve, e_bent, e_atoms, e_electrons, e_orbitals, e_dets, e_steps, e_energy,
;;            e_repulsion, e_resid, e_dipole, e_trace, e_arm_x, e_arm_z, e_slope, e_charge, e_solves, e_refusals,
;;            e_why, e_stage.
;; CERTIFIED. engine/kernel/S4E_RESULTS.md; pins4e.json, pins4e.sha256, PINS4E_SHAPE.md; gate4e.mjs, plants4e.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. A sum in two lanes adds the even places in one and
;;   the odd places in the other, from +0.0, and the two at the end. A place past a row's last number keeps what the
;;   referee leaves there, which can be -0.0. A refused solve writes no reading.
;;   Every loop is tested at its bottom: its count is 1 or more by the sizes, or a test of the count stands in front.
;;
;; CONSTANTS.
;;   The named ones, below. $e_PI_4 = 0.7853981633974483, pi / 4. $e_FAR = 36.0, the last knot of the Boys table: from
;;   there on the formula for large T is right to the last bit. $e_KNOTS = 16.0 knots a unit of T, $e_KNOT = 0.0625
;;   units a knot. $e_NEAR = 6755399441055744.0 = 2^52 + 2^51: added, it rounds to the nearest whole number, ties to
;;   even, and leaves that number in the low bits. $e_I3 = 0.3333333333333333, $e_I5 = 0.2 and $e_I6 =
;;   0.16666666666666666: 1/3, 1/5 and 1/6 of Taylor's series. $e_CLOSE = 0.0001 bohr^2, the square of the 0.01 bohr
;;   under which two nuclei are too close.
;;   The Gaussians. 0x1.45f306dc9c883p-1 = 0.6366197723675814 = 2 / pi, a Gaussian's norm. 0x1.921fb54442d18p+1 =
;;   3.141592653589793 = pi, a pair's overlap. 0x1.7a8ed2790487p+2 = 5.914967172795613 = sqrt(2 pi^(5/2)): the
;;   repulsion of two pairs owes its square, and each pair holds it once. 0x1.e1feb0eafec2cp-1 = 0.9413962637767148 =
;;   pi^(3/2) over it, and 0x1.0fefbe1c2b6c9p+0 = 1.0622519320271968 = 2 pi over it: what turns that number into an
;;   overlap's and an attraction's.
;;   The stops. 0x1p-60 = 8.7e-19, the last term of the Boys series over its sum. 0x1p-44 = 5.7e-14 and 0x1p-128 =
;;   2.9e-39 hartree^2, what the squares off the diagonal sum to where the turns of the mean field and of the 3 x 3
;;   end. 0x1p-72 = 2.1e-22 hartree^2 = (2^-36)^2, the residual's square. 0x1p-28 = 3.7e-9 bohr, Newton's last step.
;;   0x1.5798ee2308c3ap-27 = 1e-8, the least pivot of the overlap. 0x1.47ae147ae147bp-7 = 0.01 hartree, the least a
;;   direction is divided by. 200 passes, 30 rounds of turns, 3 sweeps of the mean field, 12 steps of Newton.
;;   The start. 0x1.0624dd2f1a9fcp-10 = 0.001, the pattern's part of it. 0x9e3779b97f4a7c15, 6364136223846793005 and
;;   1442695040888963407, the seed, the multiplier and the increment of its generator; the top 31 bits less 2^30,
;;   times 0x1p-30 = 9.3e-10, are its number.
;;   The shape. 0.00390625 = 2^-8 bohr = h, the step of the points; 0.046875 = 12 h; 0x1.8p-13 = 12 h^2; 0x1p-15 =
;;   2 h^2; 8, 16 and 30 the five-point weights. 0x13222220413 and 0x13204132222: the eleven points, a hex digit
;;   each from the lowest up, 2 more than the steps of h.
;;   S4's exponential: -708 and 709 the exponents it takes, 64 the table's first row, 127 and 7 its 2^7 rows, 1023 and
;;   52 a double's bias and its fraction's bits.
;;   Bytes. 48 = six exponents. 96 = twelve f64, a knot of the Boys table or a pair of shells. 120 = 15 f64, an
;;   element of $BASE4E. 480 = 10 x 48, where the contraction numbers start. 4,608 = the header's 4,096 and the
;;   nuclei's 512. 56,592 = (577 x 12 + 150) x 8, stage 0.
;;   0xcbf29ce484222325 and 0x100000001b3: the FNV-1a 64 offset basis and prime.
;; =====================================================================================================


;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal and its source.
(global $e_PI_4  f64 (f64.const 0x1.921fb54442d18p-1))
(global $e_FAR   f64 (f64.const 36.0))
(global $e_KNOTS f64 (f64.const 16.0))
(global $e_KNOT  f64 (f64.const 0.0625))
(global $e_NEAR  f64 (f64.const 0x1.8p+52))
(global $e_I3    f64 (f64.const 0x1.5555555555555p-2))
(global $e_I5    f64 (f64.const 0x1.999999999999ap-3))
(global $e_I6    f64 (f64.const 0x1.5555555555555p-3))
(global $e_CLOSE f64 (f64.const 0x1.a36e2eb1c432dp-14))

;; $e_refuse(code, ret) -> i32: count a refusal and keep its code (EXACT.md B3; referee `Exact4::refuse`).
;;   code: 1 to 9, as B3 lists them. ret: what the call returns.
;; Result: ret. Reads and writes refusals @24; writes why @28.
(func $e_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=24 (global.get $H4E) (i32.add (i32.load offset=24 (global.get $H4E)) (i32.const 1)))  ;; refusals
  (i32.store offset=28 (global.get $H4E) (local.get $code))  ;; why
  (local.get $ret))

;; $e_zero(p, n): n bytes from p on to 0.
;;   p: an address. n: a multiple of 16, 16 at the least.
(func $e_zero (param $p i32) (param $n i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $n)))
  ;; one pass lays sixteen bytes
  (loop $next
    (v128.store (local.get $p) (v128.const i64x2 0 0))
    (local.set $p (i32.add (local.get $p) (i32.const 16)))
    (br_if $next (i32.lt_u (local.get $p) (local.get $end)))))

;; $e_copy(to, from, n): n bytes from one place to another, sixteen a pass.
;;   to, from: addresses of two regions that do not meet. n: a multiple of 16, 16 at the least.
(func $e_copy (param $to i32) (param $from i32) (param $n i32)
  (local $o i32)
  ;; one pass takes sixteen bytes
  (loop $next
    (v128.store (i32.add (local.get $to) (local.get $o)) (v128.load (i32.add (local.get $from) (local.get $o))))
    (br_if $next (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n)))))

;; $e_exp(x) -> f64: e^x, S4's own exponential line for line on S4's table (SPEC_S4 section 3, $a_exp of
;; 97_atom4.wat; referee `atom4::exp_k`). x = (k ln 2) / 128 + r, so e^x = 2^(k >> 7) x 2^((k & 127) / 128) x e^r.
;;   x: the exponent. x <= -708.0 gives 0.0; x > 709.0 executes unreachable. This tier hands it none over 0.
;; Result: e^x. Reads $EXP4. Writes nothing.
;; Must not break: the count of steps by nearest, ties to even; r in two parts; the polynomial nested as written; the
;; table's row, its product and its low part added in that order; one multiply by the power of two last.
(func $e_exp (param $x f64) (result f64)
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
;; EXACT.md B3 to B5: what e_init lays

;; $e_lay_tri(): the place of every pair (i, j) under 16 in a packed triangle (referee `tri`).
;; Writes $TRI4E: 16 rows of 16 i32, the larger of the two first in the place's formula.
(func $e_lay_tri
  (local $i i32) (local $j i32) (local $v i32)
  ;; the pairs in the order they stand in the triangle: one pass a row, inside it one pass a pair, which is laid both
  ;; ways round
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (i32.store
        (i32.add (i32.add (global.get $TRI4E) (i32.shl (local.get $i) (i32.const 6)))
          (i32.shl (local.get $j) (i32.const 2)))
        (local.get $v))
      (i32.store
        (i32.add (i32.add (global.get $TRI4E) (i32.shl (local.get $j) (i32.const 6)))
          (i32.shl (local.get $i) (i32.const 2)))
        (local.get $v))
      (local.set $v (i32.add (local.get $v) (i32.const 1)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.const 16)))))

;; $e_tri(i, j) -> i32: the place of the pair (i, j) in a packed triangle.
;;   i, j: under 16, in either order. Reads $TRI4E.
(func $e_tri (param $i i32) (param $j i32) (result i32)
  (i32.load
    (i32.add (i32.add (global.get $TRI4E) (i32.shl (local.get $i) (i32.const 6)))
      (i32.shl (local.get $j) (i32.const 2)))))

;; $e_lay_boys(): the Boys function F_0(T) to F_11(T) at the 577 knots T = k / 16 (EXACT.md B4; referee
;; `Exact4::init`).
;; Writes $BOYS4E, twelve f64 a knot.
;; Must not break: F_11 by its series until a term is 2^-60 of the sum or less, then each lower order from the one
;; above it, (2 T F + e^-T) over 2 m - 1.
(func $e_lay_boys
  (local $k i32) (local $m i32) (local $p i32) (local $t f64) (local $t2 f64) (local $e f64) (local $term f64)
  (local $sum f64) (local $d f64) (local $f f64)
  (local.set $p (global.get $BOYS4E))
  ;; one pass a knot
  (loop $knot
    (local.set $t (f64.mul (f64.convert_i32_u (local.get $k)) (global.get $e_KNOT)))
    (local.set $e (call $e_exp (f64.neg (local.get $t))))
    (local.set $t2 (f64.add (local.get $t) (local.get $t)))
    ;; the series of F_11 over e^-T: 1/23, then each term the one before it times 2 T over 25, 27, 29, ...
    (local.set $term (f64.div (f64.const 1.0) (f64.const 23.0)))
    (local.set $sum (local.get $term))
    (local.set $d (f64.const 25.0))
    ;; the first term is over the bar, so one pass runs at the least
    (loop $series
      (local.set $term (f64.mul (local.get $term) (f64.div (local.get $t2) (local.get $d))))
      (local.set $sum (f64.add (local.get $sum) (local.get $term)))
      (local.set $d (f64.add (local.get $d) (f64.const 2.0)))
      (br_if $series (f64.gt (local.get $term) (f64.mul (local.get $sum) (f64.const 0x1p-60)))))
    (local.set $f (f64.mul (local.get $e) (local.get $sum)))
    (f64.store offset=88 (local.get $p) (local.get $f))
    ;; down from order 11 to order 0
    (local.set $m (i32.const 11))
    (loop $down
      (local.set $f
        (f64.div
          (f64.add (f64.mul (local.get $t2) (local.get $f)) (local.get $e))
          (f64.convert_i32_u (i32.sub (i32.shl (local.get $m) (i32.const 1)) (i32.const 1)))))
      (local.set $m (i32.sub (local.get $m) (i32.const 1)))
      (f64.store (i32.add (local.get $p) (i32.shl (local.get $m) (i32.const 3))) (local.get $f))
      (br_if $down (local.get $m)))
    (local.set $p (i32.add (local.get $p) (i32.const 96)))
    (br_if $knot (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.const 577)))))

;; $e_lay_base(): the shells of the ten elements (EXACT.md B5; referee `Exact4::init`).
;; Reads $TAB4E: the exponents and the nine contraction numbers. Writes $BASE4E, 15 f64 an element: the six exponents,
;; then the coefficients of 1s, 2s and 2p, three each; 0 where the element has no second shell.
;; Must not break: a coefficient is the contraction number times the Gaussian's norm; the shell's product with itself
;; is summed over the nine pairs, the first index outside, from +0.0; its root's inverse scales the three.
(func $e_lay_base
  (local $z i32) (local $o i32) (local $tab i32) (local $kind i32) (local $x i32) (local $c i32) (local $d i32)
  (local $i i32) (local $j i32) (local $a f64) (local $u f64) (local $v f64) (local $p f64) (local $q f64)
  (local $s f64) (local $raw f64)
  (local.set $o (global.get $BASE4E))
  (local.set $tab (global.get $TAB4E))
  (local.set $z (i32.const 1))
  ;; one pass an element
  (loop $element
    (call $e_copy (local.get $o) (local.get $tab) (i32.const 48))
    (local.set $kind (i32.const 0))
    ;; one pass a kind of function: 1s, 2s, 2p
    (loop $shape
      (local.set $d (i32.add (local.get $o) (i32.add (i32.const 48) (i32.mul (local.get $kind) (i32.const 24)))))
      (local.set $c
        (i32.add (global.get $TAB4E) (i32.add (i32.const 480) (i32.mul (local.get $kind) (i32.const 24)))))
      ;; the exponents it stands on: the first shell's three, or the second's
      (local.set $x
        (select (local.get $o) (i32.add (local.get $o) (i32.const 24)) (i32.eqz (local.get $kind))))
      (if (i32.and (i32.ne (local.get $kind) (i32.const 0)) (i32.lt_u (local.get $z) (i32.const 3)))
        (then
          ;; hydrogen and helium have no second shell
          (f64.store offset=0 (local.get $d) (f64.const 0.0))
          (f64.store offset=8 (local.get $d) (f64.const 0.0))
          (f64.store offset=16 (local.get $d) (f64.const 0.0)))
        (else
          ;; the contraction number times (2 a / pi)^(3/4), and times 2 sqrt(a) for a p function
          (local.set $i (i32.const 0))
          (loop $one
            (local.set $a (f64.load (i32.add (local.get $x) (local.get $i))))
            (local.set $u (f64.sqrt (f64.mul (local.get $a) (f64.const 0x1.45f306dc9c883p-1))))
            (local.set $v
              (f64.mul
                (f64.load (i32.add (local.get $c) (local.get $i)))
                (f64.mul (local.get $u) (f64.sqrt (local.get $u)))))
            (if (i32.eq (local.get $kind) (i32.const 2))
              (then (local.set $v (f64.mul (local.get $v) (f64.mul (f64.const 2.0) (f64.sqrt (local.get $a)))))))
            (f64.store (i32.add (local.get $d) (local.get $i)) (local.get $v))
            (br_if $one (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
          ;; the shell's product with itself, nine pairs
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
              (local.set $s (f64.mul (local.get $q) (f64.sqrt (local.get $q))))
              (if (i32.eq (local.get $kind) (i32.const 2))
                (then (local.set $s (f64.div (local.get $s) (f64.add (local.get $p) (local.get $p))))))
              (local.set $raw
                (f64.add (local.get $raw)
                  (f64.mul
                    (f64.mul
                      (f64.load (i32.add (local.get $d) (local.get $i)))
                      (f64.load (i32.add (local.get $d) (local.get $j))))
                    (local.get $s))))
              (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.const 24))))
            (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
          ;; to a product of 1
          (local.set $v (f64.div (f64.const 1.0) (f64.sqrt (local.get $raw))))
          (f64.store offset=0 (local.get $d) (f64.mul (f64.load offset=0 (local.get $d)) (local.get $v)))
          (f64.store offset=8 (local.get $d) (f64.mul (f64.load offset=8 (local.get $d)) (local.get $v)))
          (f64.store offset=16 (local.get $d) (f64.mul (f64.load offset=16 (local.get $d)) (local.get $v)))))
      (br_if $shape (i32.lt_u (local.tee $kind (i32.add (local.get $kind) (i32.const 1))) (i32.const 3))))
    (local.set $o (i32.add (local.get $o) (i32.const 120)))
    (local.set $tab (i32.add (local.get $tab) (i32.const 48)))
    (br_if $element (i32.le_u (local.tee $z (i32.add (local.get $z) (i32.const 1))) (i32.const 10)))))

;; $e_init() (export "e_init"): no nuclei, every reading 0, the Boys table and the shells built (EXACT.md B3; referee
;; `Exact4::init`). Writes $H4E, $NUC4E, $TRI4E, $BOYS4E, $BASE4E.
(func $e_init (export "e_init")
  ;; the header's 4,096 bytes and the nuclei's 512
  (call $e_zero (global.get $H4E) (i32.const 4608))
  (call $e_lay_tri)
  (call $e_lay_boys)
  (call $e_lay_base)
  (i32.store offset=128 (global.get $H4E) (i32.const 56592)))  ;; the bytes of stage 0: (577 x 12 + 150) x 8

;; $e_count(z, a) -> i32: a nucleus's charge and its electrons, both from its words (EXACT.md B3; referee
;; `Exact4::count`).
;;   z: protons. a: nucleons. S3c's $c_sum lays the closed sets and gives six times their charge.
;; Result: the electrons in the bits from 8 on and the charge in the low 8; -1 where the words refuse, -2 where the
;; charge is none of the ten the basis holds. Reads and writes nothing.
(func $e_count (param $z i32) (param $a i32) (result i32)
  (local $s i32) (local $q i32) (local $charge i32)
  (local.set $s (call $c_sum (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $s) (i32.const 0)) (then (return (i32.const -1))))
  (local.set $q (i32.shr_u (local.get $s) (i32.const 16)))
  (local.set $charge (i32.div_u (local.get $q) (i32.const 6)))
  (if (i32.or (i32.lt_u (local.get $charge) (i32.const 1)) (i32.gt_u (local.get $charge) (i32.const 10)))
    (then (return (i32.const -2))))
  ;; the electrons that bring the charge to nothing: each is word 0, six sixths under
  (i32.or
    (i32.shl (i32.div_s (local.get $q) (i32.sub (i32.const 0) (call $c_q6 (i32.const 0)))) (i32.const 8))
    (local.get $charge)))

;; $e_atom(z, a, x, y, w) -> i32 (export "e_atom"): set a nucleus at a point (EXACT.md B3; referee `Exact4::atom`).
;;   z, a: its protons and its nucleons. x, y, w: its place, bohr.
;; Result: its index; -1 and a refusal of code 1 (no such words), 2 (no row in the basis), 3 (ten stand) or 4 (a place
;; that is not finite, or within 0.01 bohr of another).
;; Reads and writes atoms @0, electrons @4 and $NUC4E.
(func $e_atom (export "e_atom") (param $z i32) (param $a i32) (param $x f64) (param $y f64) (param $w f64)
  (result i32)
  (local $c i32) (local $m i32) (local $p i32) (local $end i32) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $c (call $e_count (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $c) (i32.const 0))
    (then (return (call $e_refuse (i32.sub (i32.const 0) (local.get $c)) (i32.const -1)))))
  (local.set $m (i32.load offset=0 (global.get $H4E)))
  (if (i32.eq (local.get $m) (global.get $NUCS4E)) (then (return (call $e_refuse (i32.const 3) (i32.const -1)))))
  ;; a number less itself is 0 and nothing else is
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $y) (local.get $y)) (f64.const 0.0)))
        (f64.ne (f64.sub (local.get $w) (local.get $w)) (f64.const 0.0)))
    (then (return (call $e_refuse (i32.const 4) (i32.const -1)))))
  (local.set $p (global.get $NUC4E))
  (local.set $end (i32.add (local.get $p) (i32.shl (local.get $m) (i32.const 5))))
  ;; one pass a nucleus that stands
  (if (local.get $m)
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
          (then (return (call $e_refuse (i32.const 4) (i32.const -1)))))
        (br_if $other (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))))
  (f64.store offset=0 (local.get $end) (local.get $x))
  (f64.store offset=8 (local.get $end) (local.get $y))
  (f64.store offset=16 (local.get $end) (local.get $w))
  (i32.store offset=24 (local.get $end) (i32.and (local.get $c) (i32.const 255)))
  (i32.store offset=0 (global.get $H4E) (i32.add (local.get $m) (i32.const 1)))  ;; atoms
  (i32.store offset=4 (global.get $H4E)
    (i32.add (i32.load offset=4 (global.get $H4E)) (i32.shr_u (local.get $c) (i32.const 8))))  ;; electrons
  (local.get $m))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B4 and B5: the Boys function and the Hermite integrals of a read, two lanes

;; $e_boys(m, t): F_0 to F_m at two arguments, each lane by its own branch (EXACT.md B4; referee `boys`, `near`,
;; `far`). $e_hermite and the three reads below take it where a lane stands at 36 or over; where both stand under 36
;; they run the near branch in their own text.
;;   m: the highest order, 0 to 4. t: two arguments, 0 or over.
;; Reads $BOYS4E. Writes $F4E, order k at 16 k, five of them.
;; Must not break: far, 1/T first and each order from the one below it; near, the nearest knot, ties to even, and
;; seven terms of Taylor's series nested from the last; the lane not taken stands at 36 or at 0 meanwhile.
(func $e_boys (param $m i32) (param $t v128)
  (local $mask v128) (local $i v128) (local $h v128) (local $f v128) (local $u v128) (local $d v128)
  (local $pa i32) (local $pb i32) (local $o i32) (local $end i32)
  ;; all ones in a lane under 36
  (local.set $mask (f64x2.lt (local.get $t) (f64x2.splat (global.get $e_FAR))))
  ;; far: F_0 = sqrt(pi / T) / 2, then up by (2 m + 1) / (2 T)
  (local.set $i
    (f64x2.div (f64x2.splat (f64.const 1.0))
      (v128.bitselect (f64x2.splat (global.get $e_FAR)) (local.get $t) (local.get $mask))))
  (local.set $h (f64x2.mul (f64x2.splat (f64.const 0.5)) (local.get $i)))
  (local.set $f (f64x2.sqrt (f64x2.mul (f64x2.splat (global.get $e_PI_4)) (local.get $i))))
  (v128.store offset=0 (global.get $F4E) (local.get $f))
  (local.set $f (f64x2.mul (local.get $h) (local.get $f)))
  (v128.store offset=16 (global.get $F4E) (local.get $f))
  (local.set $f (f64x2.mul (f64x2.mul (f64x2.splat (f64.const 3.0)) (local.get $h)) (local.get $f)))
  (v128.store offset=32 (global.get $F4E) (local.get $f))
  (local.set $f (f64x2.mul (f64x2.mul (f64x2.splat (f64.const 5.0)) (local.get $h)) (local.get $f)))
  (v128.store offset=48 (global.get $F4E) (local.get $f))
  (local.set $f (f64x2.mul (f64x2.mul (f64x2.splat (f64.const 7.0)) (local.get $h)) (local.get $f)))
  (v128.store offset=64 (global.get $F4E) (local.get $f))
  (if (i32.eqz (i64x2.bitmask (local.get $mask))) (then (return)))
  ;; near: the nearest knot's row of each lane, and what the argument is short of it
  (local.set $t (v128.and (local.get $t) (local.get $mask)))
  (local.set $u
    (f64x2.add (f64x2.mul (local.get $t) (f64x2.splat (global.get $e_KNOTS))) (f64x2.splat (global.get $e_NEAR))))
  (local.set $pa (i32.add (global.get $BOYS4E) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 96))))
  (local.set $pb (i32.add (global.get $BOYS4E) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 96))))
  (local.set $d
    (f64x2.sub
      (f64x2.mul (f64x2.sub (local.get $u) (f64x2.splat (global.get $e_NEAR))) (f64x2.splat (global.get $e_KNOT)))
      (local.get $t)))
  (local.set $o (global.get $F4E))
  (local.set $end (i32.add (local.get $o) (i32.shl (local.get $m) (i32.const 4))))
  ;; one pass an order: seven terms, nested from the last
  (loop $order
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=40 1 (local.get $pb) (v128.load64_zero offset=40 (local.get $pa)))
        (f64x2.mul (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I6)))
          (v128.load64_lane offset=48 1 (local.get $pb) (v128.load64_zero offset=48 (local.get $pa))))))
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=32 1 (local.get $pb) (v128.load64_zero offset=32 (local.get $pa)))
        (f64x2.mul (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I5))) (local.get $f))))
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa)))
        (f64x2.mul (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.25))) (local.get $f))))
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa)))
        (f64x2.mul (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I3))) (local.get $f))))
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa)))
        (f64x2.mul (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.5))) (local.get $f))))
    (local.set $f
      (f64x2.add
        (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa)))
        (f64x2.mul (local.get $d) (local.get $f))))
    (v128.store (local.get $o) (v128.bitselect (local.get $f) (v128.load (local.get $o)) (local.get $mask)))
    (local.set $pa (i32.add (local.get $pa) (i32.const 8)))
    (local.set $pb (i32.add (local.get $pb) (i32.const 8)))
    (br_if $order (i32.le_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $end)))))

;; $e_hermite(m, al, x, y, z, th): the Hermite integrals R up to order m, times th (EXACT.md B5; referee `hermite`).
;;   m: 0 to 4. al: the exponents. x, y, z: the distances, bohr. th: a factor. Two reads side by side, one a lane.
;; Reads $BOYS4E, and $F4E after $e_boys. Writes $R4E: the place k of HERMITE at 16 k, 1, 4, 10, 20 or 35 of them.
;; Must not break: the argument's grouping; g_k is F_k times the running product of th with k factors of -2 al; each
;; of the 35 members as it is written.
(func $e_hermite (param $m i32) (param $al v128) (param $x v128) (param $y v128) (param $z v128) (param $th v128)
  (local $r i32) (local $pa i32) (local $pb i32) (local $t v128) (local $u v128) (local $d v128) (local $d2 v128)
  (local $d3 v128) (local $d4 v128) (local $d5 v128) (local $d6 v128)
  (local $c1 v128) (local $c2 v128) (local $c3 v128) (local $c4 v128) (local $c5 v128) (local $c6 v128)
  (local $c7 v128) (local $c8 v128) (local $c9 v128)
  (local $f0 v128) (local $f1 v128) (local $f2 v128) (local $f3 v128) (local $f4 v128)
  (local $xx v128) (local $yy v128) (local $zz v128) (local $xy v128) (local $xz v128) (local $yz v128)
  (local $w v128) (local $s v128) (local $g1 v128) (local $g2 v128) (local $g3 v128) (local $g4 v128)
  (local $ax v128) (local $ay v128) (local $az v128) (local $bx v128) (local $by v128) (local $bz v128)
  (local $ex v128) (local $ey v128) (local $ez v128) (local $k2 v128) (local $k3 v128) (local $l3 v128)
  (local.set $r (global.get $R4E))
  (local.set $xx (f64x2.mul (local.get $x) (local.get $x)))
  (local.set $yy (f64x2.mul (local.get $y) (local.get $y)))
  (local.set $zz (f64x2.mul (local.get $z) (local.get $z)))
  (local.set $t
    (f64x2.mul (local.get $al) (f64x2.add (f64x2.add (local.get $xx) (local.get $yy)) (local.get $zz))))
  (if (i32.eq (i64x2.bitmask (f64x2.lt (local.get $t) (f64x2.splat (global.get $e_FAR)))) (i32.const 3))
    (then
      ;; both lanes under 36: the nearest knots, then seven terms of Taylor's series for each order asked
      (local.set $u
        (f64x2.add (f64x2.mul (local.get $t) (f64x2.splat (global.get $e_KNOTS))) (f64x2.splat (global.get $e_NEAR))))
      (local.set $pa (i32.add (global.get $BOYS4E) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 96))))
      (local.set $pb (i32.add (global.get $BOYS4E) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 96))))
      (local.set $d
        (f64x2.sub
          (f64x2.mul (f64x2.sub (local.get $u) (f64x2.splat (global.get $e_NEAR))) (f64x2.splat (global.get $e_KNOT)))
          (local.get $t)))
      (local.set $d2 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.5))))
      (local.set $d3 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I3))))
      (local.set $d4 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.25))))
      (local.set $d5 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I5))))
      (local.set $d6 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I6))))
      (local.set $c1 (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa))))
      (local.set $c2 (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa))))
      (local.set $c3 (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa))))
      (local.set $c4 (v128.load64_lane offset=32 1 (local.get $pb) (v128.load64_zero offset=32 (local.get $pa))))
      (local.set $c5 (v128.load64_lane offset=40 1 (local.get $pb) (v128.load64_zero offset=40 (local.get $pa))))
      (local.set $c6 (v128.load64_lane offset=48 1 (local.get $pb) (v128.load64_zero offset=48 (local.get $pa))))
      (local.set $f0
        (f64x2.add (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa)))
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
      (if (i32.gt_u (local.get $m) (i32.const 0))
        (then
          (local.set $c7 (v128.load64_lane offset=56 1 (local.get $pb) (v128.load64_zero offset=56 (local.get $pa))))
          (local.set $f1
            (f64x2.add (local.get $c1)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c2)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c3)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c4)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c5)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c6) (f64x2.mul (local.get $d6) (local.get $c7))))))))))))))))
      (if (i32.gt_u (local.get $m) (i32.const 1))
        (then
          (local.set $c8 (v128.load64_lane offset=64 1 (local.get $pb) (v128.load64_zero offset=64 (local.get $pa))))
          (local.set $f2
            (f64x2.add (local.get $c2)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c3)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c4)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c5)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c6)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c7) (f64x2.mul (local.get $d6) (local.get $c8))))))))))))))))
      (if (i32.gt_u (local.get $m) (i32.const 2))
        (then
          (local.set $c9 (v128.load64_lane offset=72 1 (local.get $pb) (v128.load64_zero offset=72 (local.get $pa))))
          (local.set $f3
            (f64x2.add (local.get $c3)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c4)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c5)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c6)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c7)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c8) (f64x2.mul (local.get $d6) (local.get $c9))))))))))))))))
      (if (i32.gt_u (local.get $m) (i32.const 3))
        (then
          (local.set $f4
            (f64x2.add (local.get $c4)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c5)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c6)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c7)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c8)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c9)
                                  (f64x2.mul (local.get $d6)
                                    (v128.load64_lane offset=80 1 (local.get $pb)
                                      (v128.load64_zero offset=80 (local.get $pa)))))))))))))))))))
    (else
      (call $e_boys (local.get $m) (local.get $t))
      (local.set $f0 (v128.load offset=0 (global.get $F4E)))
      (local.set $f1 (v128.load offset=16 (global.get $F4E)))
      (local.set $f2 (v128.load offset=32 (global.get $F4E)))
      (local.set $f3 (v128.load offset=48 (global.get $F4E)))
      (local.set $f4 (v128.load offset=64 (global.get $F4E)))))
  ;; order 0
  (v128.store offset=0 (local.get $r) (f64x2.mul (local.get $f0) (local.get $th)))
  (if (i32.eqz (local.get $m)) (then (return)))
  ;; order 1: (100) (010) (001)
  (local.set $w (f64x2.mul (local.get $al) (f64x2.splat (f64.const -2.0))))
  (local.set $s (f64x2.mul (local.get $th) (local.get $w)))
  (local.set $g1 (f64x2.mul (local.get $f1) (local.get $s)))
  (v128.store offset=16 (local.get $r) (f64x2.mul (local.get $x) (local.get $g1)))
  (v128.store offset=32 (local.get $r) (f64x2.mul (local.get $y) (local.get $g1)))
  (v128.store offset=48 (local.get $r) (f64x2.mul (local.get $z) (local.get $g1)))
  (if (i32.eq (local.get $m) (i32.const 1)) (then (return)))
  ;; order 2: (200) (020) (002), then (110) (101) (011)
  (local.set $s (f64x2.mul (local.get $s) (local.get $w)))
  (local.set $g2 (f64x2.mul (local.get $f2) (local.get $s)))
  (local.set $xy (f64x2.mul (local.get $x) (local.get $y)))
  (local.set $xz (f64x2.mul (local.get $x) (local.get $z)))
  (local.set $yz (f64x2.mul (local.get $y) (local.get $z)))
  (v128.store offset=64 (local.get $r) (f64x2.add (local.get $g1) (f64x2.mul (local.get $xx) (local.get $g2))))
  (v128.store offset=80 (local.get $r) (f64x2.add (local.get $g1) (f64x2.mul (local.get $yy) (local.get $g2))))
  (v128.store offset=96 (local.get $r) (f64x2.add (local.get $g1) (f64x2.mul (local.get $zz) (local.get $g2))))
  (v128.store offset=112 (local.get $r) (f64x2.mul (local.get $xy) (local.get $g2)))
  (v128.store offset=128 (local.get $r) (f64x2.mul (local.get $xz) (local.get $g2)))
  (v128.store offset=144 (local.get $r) (f64x2.mul (local.get $yz) (local.get $g2)))
  (if (i32.eq (local.get $m) (i32.const 2)) (then (return)))
  ;; order 3: (300) (030) (003), (210) (201) (120) (021) (102) (012), (111)
  (local.set $s (f64x2.mul (local.get $s) (local.get $w)))
  (local.set $g3 (f64x2.mul (local.get $f3) (local.get $s)))
  (local.set $ax (f64x2.mul (local.get $xx) (local.get $g3)))
  (local.set $ay (f64x2.mul (local.get $yy) (local.get $g3)))
  (local.set $az (f64x2.mul (local.get $zz) (local.get $g3)))
  (local.set $bx (f64x2.add (local.get $g2) (local.get $ax)))
  (local.set $by (f64x2.add (local.get $g2) (local.get $ay)))
  (local.set $bz (f64x2.add (local.get $g2) (local.get $az)))
  (local.set $k2 (f64x2.mul (f64x2.splat (f64.const 3.0)) (local.get $g2)))
  (v128.store offset=160 (local.get $r) (f64x2.mul (local.get $x) (f64x2.add (local.get $k2) (local.get $ax))))
  (v128.store offset=176 (local.get $r) (f64x2.mul (local.get $y) (f64x2.add (local.get $k2) (local.get $ay))))
  (v128.store offset=192 (local.get $r) (f64x2.mul (local.get $z) (f64x2.add (local.get $k2) (local.get $az))))
  (v128.store offset=208 (local.get $r) (f64x2.mul (local.get $y) (local.get $bx)))
  (v128.store offset=224 (local.get $r) (f64x2.mul (local.get $z) (local.get $bx)))
  (v128.store offset=240 (local.get $r) (f64x2.mul (local.get $x) (local.get $by)))
  (v128.store offset=256 (local.get $r) (f64x2.mul (local.get $z) (local.get $by)))
  (v128.store offset=272 (local.get $r) (f64x2.mul (local.get $x) (local.get $bz)))
  (v128.store offset=288 (local.get $r) (f64x2.mul (local.get $y) (local.get $bz)))
  (v128.store offset=304 (local.get $r) (f64x2.mul (local.get $xy) (f64x2.mul (local.get $z) (local.get $g3))))
  (if (i32.eq (local.get $m) (i32.const 3)) (then (return)))
  ;; order 4: (400) (040) (004), (310) (301) (130) (031) (103) (013), (220) (202) (022), (211) (121) (112)
  (local.set $g4 (f64x2.mul (local.get $f4) (f64x2.mul (local.get $s) (local.get $w))))
  (local.set $ax (f64x2.mul (local.get $xx) (local.get $g4)))
  (local.set $ay (f64x2.mul (local.get $yy) (local.get $g4)))
  (local.set $az (f64x2.mul (local.get $zz) (local.get $g4)))
  (local.set $ex (f64x2.add (local.get $g3) (local.get $ax)))
  (local.set $ey (f64x2.add (local.get $g3) (local.get $ay)))
  (local.set $ez (f64x2.add (local.get $g3) (local.get $az)))
  (local.set $k3 (f64x2.mul (f64x2.splat (f64.const 3.0)) (local.get $g3)))
  (local.set $l3 (f64x2.add (local.get $k3) (local.get $k3)))
  (v128.store offset=320 (local.get $r)
    (f64x2.add (local.get $k2) (f64x2.mul (local.get $xx) (f64x2.add (local.get $l3) (local.get $ax)))))
  (v128.store offset=336 (local.get $r)
    (f64x2.add (local.get $k2) (f64x2.mul (local.get $yy) (f64x2.add (local.get $l3) (local.get $ay)))))
  (v128.store offset=352 (local.get $r)
    (f64x2.add (local.get $k2) (f64x2.mul (local.get $zz) (f64x2.add (local.get $l3) (local.get $az)))))
  (local.set $ax (f64x2.add (local.get $k3) (local.get $ax)))
  (local.set $ay (f64x2.add (local.get $k3) (local.get $ay)))
  (local.set $az (f64x2.add (local.get $k3) (local.get $az)))
  (v128.store offset=368 (local.get $r) (f64x2.mul (local.get $xy) (local.get $ax)))
  (v128.store offset=384 (local.get $r) (f64x2.mul (local.get $xz) (local.get $ax)))
  (v128.store offset=400 (local.get $r) (f64x2.mul (local.get $xy) (local.get $ay)))
  (v128.store offset=416 (local.get $r) (f64x2.mul (local.get $yz) (local.get $ay)))
  (v128.store offset=432 (local.get $r) (f64x2.mul (local.get $xz) (local.get $az)))
  (v128.store offset=448 (local.get $r) (f64x2.mul (local.get $yz) (local.get $az)))
  (v128.store offset=464 (local.get $r) (f64x2.add (local.get $bx) (f64x2.mul (local.get $yy) (local.get $ex))))
  (v128.store offset=480 (local.get $r) (f64x2.add (local.get $bx) (f64x2.mul (local.get $zz) (local.get $ex))))
  (v128.store offset=496 (local.get $r) (f64x2.add (local.get $by) (f64x2.mul (local.get $zz) (local.get $ey))))
  (v128.store offset=512 (local.get $r) (f64x2.mul (local.get $yz) (local.get $ex)))
  (v128.store offset=528 (local.get $r) (f64x2.mul (local.get $xz) (local.get $ey)))
  (v128.store offset=544 (local.get $r) (f64x2.mul (local.get $xy) (local.get $ez))))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B5: the shells, the pairs of Gaussians, the one-electron integrals

;; $e_lay_shells(): the shells in the order of the nuclei, 1s before the sp shell, and the sizes of the solve
;; (EXACT.md B5; referee `Exact4::lay_shells`).
;; Reads $NUC4E, atoms @0, electrons @4. Writes $SHL4E, the first ten of them, and shells @164 to the second spin's
;; electrons @188 of $H4E.
(func $e_lay_shells
  (local $p i32) (local $end i32) (local $s i32) (local $n i32) (local $l i32) (local $o i32) (local $np i32)
  (local.set $p (global.get $NUC4E))
  (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (global.get $H4E)) (i32.const 5))))
  ;; one pass a nucleus, and there is one at the least; inside it one pass a shell, two past helium
  (loop $nucleus
    (local.set $l (i32.const 0))
    (loop $shell
      (if (i32.lt_u (local.get $s) (i32.const 10))
        (then
          (local.set $o (i32.add (global.get $SHL4E) (i32.shl (local.get $s) (i32.const 4))))
          (i32.store offset=0 (local.get $o) (local.get $p))
          (i32.store offset=4 (local.get $o) (local.get $l))
          (i32.store offset=8 (local.get $o) (local.get $n))
          (i32.store offset=12 (local.get $o)
            (i32.add (global.get $BASE4E)
              (i32.mul (i32.sub (i32.load offset=24 (local.get $p)) (i32.const 1)) (i32.const 120))))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (local.set $n (i32.add (local.get $n) (i32.add (i32.const 1) (i32.mul (i32.const 3) (local.get $l)))))
      (br_if $shell
        (i32.lt_u
          (local.tee $l (i32.add (local.get $l) (i32.const 1)))
          (select (i32.const 2) (i32.const 1) (i32.gt_u (i32.load offset=24 (local.get $p)) (i32.const 2))))))
    (br_if $nucleus (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
  (local.set $np (i32.div_u (i32.mul (local.get $n) (i32.add (local.get $n) (i32.const 1))) (i32.const 2)))
  (i32.store offset=164 (global.get $H4E) (local.get $s))  ;; shells
  (i32.store offset=168 (global.get $H4E) (local.get $n))  ;; n
  (i32.store offset=172 (global.get $H4E)
    (i32.shl (i32.and (i32.add (local.get $n) (i32.const 1)) (i32.const -2)) (i32.const 3)))  ;; the bytes of st
  (i32.store offset=176 (global.get $H4E) (local.get $np))  ;; np
  (i32.store offset=180 (global.get $H4E)
    (i32.shl (i32.and (i32.add (local.get $np) (i32.const 1)) (i32.const -2)) (i32.const 3)))  ;; the bytes of sp
  (i32.store offset=184 (global.get $H4E)
    (i32.shr_u (i32.add (i32.load offset=4 (global.get $H4E)) (i32.const 1)) (i32.const 1)))  ;; first spin
  (i32.store offset=188 (global.get $H4E) (i32.shr_u (i32.load offset=4 (global.get $H4E)) (i32.const 1))))  ;; second

;; $e_lay_rows(): the pairs of shells, those with two sp shells first, then one, then none; the rows of each; and the
;; overlap, the kinetic energy and the moments (EXACT.md B5; referee `Exact4::lay_rows`).
;; Reads $SHL4E, $TAB4E (the classes and the pairs of functions). Writes $PAIR4E, $ROWS4E, $ONE4E, pairs @192 and the
;; bytes of stage 1 @132.
(func $e_lay_rows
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
                  (call $e_tri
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
  (i32.store offset=132 (global.get $H4E) (i32.sub (local.get $row) (global.get $ROWS4E)))  ;; the bytes of stage 1
  (call $e_zero (global.get $ONE4E) (i32.mul (i32.load offset=180 (global.get $H4E)) (i32.const 6)))
  (local.set $end (local.get $pr))
  (local.set $pr (global.get $PAIR4E))
  ;; one pass a pair of shells, and there is one at the least
  (loop $pair
    (call $e_lay_pair (local.get $pr))
    (br_if $pair (i32.lt_u (local.tee $pr (i32.add (local.get $pr) (i32.const 96))) (local.get $end)))))

;; $e_lay_pair(pr): the rows of one pair of shells, and its overlap, kinetic energy and moments (EXACT.md B5; referee
;; `Exact4::lay_pair`). A row is one pair of Gaussians: p = a + b, the centre, and the Hermite coefficients of every
;; pair of functions, each with sqrt(2 pi^(5/2)) / p and e^(-ab |AB|^2 / p) in it.
;;   pr: the pair's record in $PAIR4E.
;; Reads the shells' records, the nuclei, $BASE4E, $TAB4E. Writes the pair's rows, $SUM4E, and five of the six
;; triangles of $ONE4E at the pair's places.
;; Must not break: every grouping below; the rows by the first Gaussian, then the second, no later than the first
;; where the shell is one; a sum runs over the rows, and in a row over the coefficients, from +0.0.
(func $e_lay_pair (param $pr i32)
  (local $same i32) (local $class i32) (local $wide i32) (local $xa i32) (local $xb i32) (local $ba i32)
  (local $bb i32)
  (local $c i32) (local $ne i32) (local $pat i32) (local $fun i32) (local $i i32) (local $j i32) (local $jend i32)
  (local $r i32) (local $o i32) (local $q i32) (local $k i32) (local $m i32) (local $f i32) (local $g i32)
  (local $sp i32) (local $u i32) (local $v i32)
  (local $ax f64) (local $ay f64) (local $az f64) (local $abx f64) (local $aby f64) (local $abz f64) (local $r2 f64)
  (local $ea f64) (local $eb f64) (local $sa f64) (local $sb f64) (local $qa f64) (local $qb f64) (local $ip f64)
  (local $h f64) (local $ub f64) (local $va f64) (local $pax f64) (local $pay f64) (local $paz f64)
  (local $pbx f64) (local $pby f64) (local $pbz f64) (local $cx f64) (local $cy f64) (local $cz f64) (local $cc f64)
  (local $ws f64) (local $wa f64) (local $wb f64) (local $wq f64) (local $ah f64) (local $qh f64) (local $qhh f64)
  (local $s0 f64) (local $b2 f64) (local $bq f64) (local $b4 f64) (local $t0 f64) (local $e f64)
  (local.set $u (i32.load offset=20 (local.get $pr)))
  (local.set $v (i32.load offset=24 (local.get $pr)))
  (local.set $same (i32.eq (local.get $u) (local.get $v)))
  (local.set $class (i32.load offset=12 (local.get $pr)))
  (local.set $wide (i32.load offset=8 (local.get $pr)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  ;; the two nuclei and the distance between them
  (local.set $i (i32.load offset=0 (local.get $u)))
  (local.set $j (i32.load offset=0 (local.get $v)))
  (local.set $ax (f64.load offset=0 (local.get $i)))
  (local.set $ay (f64.load offset=8 (local.get $i)))
  (local.set $az (f64.load offset=16 (local.get $i)))
  (local.set $abx (f64.sub (local.get $ax) (f64.load offset=0 (local.get $j))))
  (local.set $aby (f64.sub (local.get $ay) (f64.load offset=8 (local.get $j))))
  (local.set $abz (f64.sub (local.get $az) (f64.load offset=16 (local.get $j))))
  (local.set $r2
    (f64.add
      (f64.add (f64.mul (local.get $abx) (local.get $abx)) (f64.mul (local.get $aby) (local.get $aby)))
      (f64.mul (local.get $abz) (local.get $abz))))
  ;; the elements' numbers, and the exponents and s coefficients of the two shells among them, 24 bytes on for an sp
  ;; shell; the p coefficients stand 96 bytes from the element's first number
  (local.set $ba (i32.load offset=12 (local.get $u)))
  (local.set $bb (i32.load offset=12 (local.get $v)))
  (local.set $xa (i32.add (local.get $ba) (i32.mul (i32.load offset=4 (local.get $u)) (i32.const 24))))
  (local.set $xb (i32.add (local.get $bb) (i32.mul (i32.load offset=4 (local.get $v)) (i32.const 24))))
  (local.set $c (i32.add (global.get $TAB4E) (i32.shl (local.get $class) (i32.const 3))))
  (local.set $ne (i32.load8_u offset=644 (local.get $c)))
  (local.set $pat (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=645 (local.get $c)) (i32.const 1))))
  (local.set $fun (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=643 (local.get $c)) (i32.const 1))))
  ;; the five sums of sixteen pairs of functions: overlap, kinetic energy, the moments of x, y and z
  (call $e_zero (global.get $SUM4E) (i32.const 640))
  (local.set $i (i32.const 0))
  ;; one pass a Gaussian of the first shell, inside it one a Gaussian of the second; i and j count eight bytes each
  (loop $first
    (local.set $j (i32.const 0))
    (local.set $jend (select (i32.add (local.get $i) (i32.const 8)) (i32.const 24) (local.get $same)))
    (loop $second
      (local.set $ea (f64.load (i32.add (local.get $xa) (local.get $i))))
      (local.set $eb (f64.load (i32.add (local.get $xb) (local.get $j))))
      (local.set $sa (f64.load offset=48 (i32.add (local.get $xa) (local.get $i))))
      (local.set $sb (f64.load offset=48 (i32.add (local.get $xb) (local.get $j))))
      (local.set $qa (f64.load offset=96 (i32.add (local.get $ba) (local.get $i))))
      (local.set $qb (f64.load offset=96 (i32.add (local.get $bb) (local.get $j))))
      (local.set $ip (f64.div (f64.const 1.0) (f64.add (local.get $ea) (local.get $eb))))
      (local.set $h (f64.mul (f64.const 0.5) (local.get $ip)))
      (local.set $ub (f64.mul (local.get $eb) (local.get $ip)))
      (local.set $va (f64.mul (local.get $ea) (local.get $ip)))
      ;; the centre from either nucleus, and the centre
      (local.set $pax (f64.neg (f64.mul (local.get $ub) (local.get $abx))))
      (local.set $pay (f64.neg (f64.mul (local.get $ub) (local.get $aby))))
      (local.set $paz (f64.neg (f64.mul (local.get $ub) (local.get $abz))))
      (local.set $pbx (f64.mul (local.get $va) (local.get $abx)))
      (local.set $pby (f64.mul (local.get $va) (local.get $aby)))
      (local.set $pbz (f64.mul (local.get $va) (local.get $abz)))
      (local.set $cx (f64.add (local.get $ax) (local.get $pax)))
      (local.set $cy (f64.add (local.get $ay) (local.get $pay)))
      (local.set $cz (f64.add (local.get $az) (local.get $paz)))
      ;; sqrt(2 pi^(5/2)) / p times the factor of the distance
      (local.set $cc
        (f64.mul
          (f64.mul (f64.const 0x1.7a8ed2790487p+2) (local.get $ip))
          (call $e_exp (f64.neg (f64.mul (f64.mul (local.get $ea) (local.get $ub)) (local.get $r2))))))
      ;; the row: two stand side by side, 16 bytes from one number of a row to its next
      (local.set $o
        (i32.add
          (i32.add (i32.load offset=0 (local.get $pr))
            (i32.mul (i32.shr_u (local.get $r) (i32.const 1)) (local.get $wide)))
          (i32.shl (i32.and (local.get $r) (i32.const 1)) (i32.const 3))))
      (f64.store offset=0 (local.get $o) (f64.add (local.get $ea) (local.get $eb)))
      (f64.store offset=16 (local.get $o) (local.get $cx))
      (f64.store offset=32 (local.get $o) (local.get $cy))
      (f64.store offset=48 (local.get $o) (local.get $cz))
      (local.set $ws (f64.mul (f64.mul (local.get $sa) (local.get $sb)) (local.get $cc)))
      (local.set $wa (f64.mul (f64.mul (local.get $qa) (local.get $sb)) (local.get $cc)))
      (local.set $wb (f64.mul (f64.mul (local.get $sa) (local.get $qb)) (local.get $cc)))
      (local.set $wq (f64.mul (f64.mul (local.get $qa) (local.get $qb)) (local.get $cc)))
      ;; one shell: the pair (a, b) takes (b, a) into its row
      (if (i32.and (local.get $same) (i32.ne (local.get $i) (local.get $j)))
        (then
          (local.set $ws (f64.add (local.get $ws) (local.get $ws)))
          (local.set $wa (f64.add (local.get $wa) (local.get $wb)))
          (local.set $wq (f64.add (local.get $wq) (local.get $wq)))))
      (local.set $ah (f64.mul (local.get $wa) (local.get $h)))
      (local.set $qh (f64.mul (local.get $wq) (local.get $h)))
      (local.set $qhh (f64.mul (local.get $qh) (local.get $h)))
      ;; s with s in every class
      (f64.store offset=64 (local.get $o) (local.get $ws))
      (if (i32.eq (local.get $class) (i32.const 1))
        (then
          ;; sp with s: x, y and z with s, order 0 and order 1 each
          (f64.store offset=80 (local.get $o) (f64.mul (local.get $wa) (local.get $pax)))
          (f64.store offset=96 (local.get $o) (local.get $ah))
          (f64.store offset=112 (local.get $o) (f64.mul (local.get $wa) (local.get $pay)))
          (f64.store offset=128 (local.get $o) (local.get $ah))
          (f64.store offset=144 (local.get $o) (f64.mul (local.get $wa) (local.get $paz)))
          (f64.store offset=160 (local.get $o) (local.get $ah))))
      (if (i32.eq (local.get $class) (i32.const 2))
        (then
          ;; one sp shell: xs; xx; ys; yx; yy; zs; zx; zy; zz
          (f64.store offset=80 (local.get $o) (local.get $ah))
          (f64.store offset=96 (local.get $o) (local.get $qh))
          (f64.store offset=112 (local.get $o) (local.get $qhh))
          (f64.store offset=128 (local.get $o) (local.get $ah))
          (f64.store offset=144 (local.get $o) (local.get $qhh))
          (f64.store offset=160 (local.get $o) (local.get $qh))
          (f64.store offset=176 (local.get $o) (local.get $qhh))
          (f64.store offset=192 (local.get $o) (local.get $ah))
          (f64.store offset=208 (local.get $o) (local.get $qhh))
          (f64.store offset=224 (local.get $o) (local.get $qhh))
          (f64.store offset=240 (local.get $o) (local.get $qh))
          (f64.store offset=256 (local.get $o) (local.get $qhh))))
      ;; the arms by axis, for what goes by axis below
      (f64.store offset=640 (global.get $SUM4E) (local.get $pax))
      (f64.store offset=648 (global.get $SUM4E) (local.get $pay))
      (f64.store offset=656 (global.get $SUM4E) (local.get $paz))
      (f64.store offset=664 (global.get $SUM4E) (local.get $pbx))
      (f64.store offset=672 (global.get $SUM4E) (local.get $pby))
      (f64.store offset=680 (global.get $SUM4E) (local.get $pbz))
      (if (i32.eq (local.get $class) (i32.const 3))
        (then
          ;; two sp shells: s with x, y and z, order 0 and order 1 each; m runs through the row
          (local.set $m (local.get $o))
          (local.set $k (i32.const 0))
          (loop $bare
            (local.set $e (f64.load offset=664 (i32.add (global.get $SUM4E) (local.get $k))))
            (f64.store offset=80 (local.get $m) (f64.mul (local.get $wb) (local.get $e)))
            (f64.store offset=96 (local.get $m) (f64.mul (local.get $wb) (local.get $h)))
            (local.set $m (i32.add (local.get $m) (i32.const 32)))
            (br_if $bare (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (i32.const 24))))
          ;; each axis of the first with s, then with each axis of the second: three numbers on one axis, four on two
          (local.set $f (i32.const 0))
          (loop $axis
            (local.set $e (f64.load offset=640 (i32.add (global.get $SUM4E) (local.get $f))))
            (f64.store offset=80 (local.get $m) (f64.mul (local.get $wa) (local.get $e)))
            (f64.store offset=96 (local.get $m) (f64.mul (local.get $wa) (local.get $h)))
            (local.set $m (i32.add (local.get $m) (i32.const 32)))
            (local.set $g (i32.const 0))
            (loop $other
              (local.set $s0 (f64.load offset=664 (i32.add (global.get $SUM4E) (local.get $g))))
              (if (i32.eq (local.get $f) (local.get $g))
                (then
                  (f64.store offset=80 (local.get $m)
                    (f64.mul (local.get $wq) (f64.add (f64.mul (local.get $e) (local.get $s0)) (local.get $h))))
                  (f64.store offset=96 (local.get $m)
                    (f64.mul (local.get $qh) (f64.add (local.get $e) (local.get $s0))))
                  (f64.store offset=112 (local.get $m) (local.get $qhh))
                  (local.set $m (i32.add (local.get $m) (i32.const 48))))
                (else
                  (f64.store offset=80 (local.get $m)
                    (f64.mul (local.get $wq) (f64.mul (local.get $e) (local.get $s0))))
                  (f64.store offset=96 (local.get $m) (f64.mul (local.get $qh) (local.get $s0)))
                  (f64.store offset=112 (local.get $m) (f64.mul (local.get $qh) (local.get $e)))
                  (f64.store offset=128 (local.get $m) (local.get $qhh))
                  (local.set $m (i32.add (local.get $m) (i32.const 64)))))
              (br_if $other (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 8))) (i32.const 24))))
            (br_if $axis (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 8))) (i32.const 24))))))
      ;; what the overlap still owes, and the kinetic energy's numbers of the second Gaussian: 2 b, 2 b^2, and the
      ;; part of order 0 with an s function
      (local.set $s0 (f64.mul (f64.const 0x1.e1feb0eafec2cp-1) (f64.sqrt (local.get $ip))))
      (local.set $b2 (f64.add (local.get $eb) (local.get $eb)))
      (local.set $bq (f64.mul (local.get $b2) (local.get $eb)))
      (local.set $b4 (f64.add (local.get $bq) (local.get $bq)))
      (local.set $t0
        (f64.sub
          (f64.add (local.get $b2) (local.get $eb))
          (f64.mul (local.get $bq)
            (f64.add
              (f64.mul (f64.const 3.0) (local.get $h))
              (f64.add
                (f64.add (f64.mul (local.get $pbx) (local.get $pbx)) (f64.mul (local.get $pby) (local.get $pby)))
                (f64.mul (local.get $pbz) (local.get $pbz)))))))
      ;; one pass a coefficient: order 0 to every sum; order 1 to the kinetic energy and its axis's moment; order 2 on
      ;; one axis to the kinetic energy
      (local.set $q (i32.const 0))
      (loop $coefficient
        (local.set $k (i32.add (local.get $pat) (i32.shl (local.get $q) (i32.const 1))))
        (local.set $f (i32.add (global.get $SUM4E) (i32.shl (i32.load8_u offset=736 (local.get $k)) (i32.const 3))))
        (local.set $g (i32.load8_u offset=737 (local.get $k)))
        (local.set $e
          (f64.mul (f64.load offset=64 (i32.add (local.get $o) (i32.shl (local.get $q) (i32.const 4))))
            (local.get $s0)))
        (if (i32.eqz (local.get $g))
          (then
            (f64.store offset=0 (local.get $f) (f64.add (f64.load offset=0 (local.get $f)) (local.get $e)))
            (f64.store offset=128 (local.get $f)
              (f64.add (f64.load offset=128 (local.get $f))
                (f64.mul (local.get $e)
                  (select
                    (local.get $t0)
                    (f64.add (local.get $t0) (local.get $b2))
                    (i32.eqz
                      (i32.load8_u offset=673
                        (i32.add (local.get $fun)
                          (i32.shl (i32.load8_u offset=736 (local.get $k)) (i32.const 1)))))))))
            (f64.store offset=256 (local.get $f)
              (f64.add (f64.load offset=256 (local.get $f)) (f64.mul (local.get $e) (local.get $cx))))
            (f64.store offset=384 (local.get $f)
              (f64.add (f64.load offset=384 (local.get $f)) (f64.mul (local.get $e) (local.get $cy))))
            (f64.store offset=512 (local.get $f)
              (f64.add (f64.load offset=512 (local.get $f)) (f64.mul (local.get $e) (local.get $cz)))))
          (else
            (if (i32.lt_u (local.get $g) (i32.const 4))
              (then
                (f64.store offset=128 (local.get $f)
                  (f64.sub (f64.load offset=128 (local.get $f))
                    (f64.mul (local.get $e)
                      (f64.mul (local.get $b4)
                        (f64.load offset=656 (i32.add (global.get $SUM4E) (i32.shl (local.get $g) (i32.const 3))))))))
                (local.set $f (i32.add (local.get $f) (i32.shl (local.get $g) (i32.const 7))))
                (f64.store offset=128 (local.get $f) (f64.add (f64.load offset=128 (local.get $f)) (local.get $e))))
              (else
                (if (i32.lt_u (local.get $g) (i32.const 7))
                  (then
                    (f64.store offset=128 (local.get $f)
                      (f64.sub (f64.load offset=128 (local.get $f)) (f64.mul (local.get $e) (local.get $b4))))))))))
        (br_if $coefficient (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $ne))))
      (local.set $r (i32.add (local.get $r) (i32.const 1)))
      (br_if $second (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $jend))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (i32.const 24))))
  ;; nine rows leave a tenth empty: p is 1 and the rest 0
  (if (i32.eqz (local.get $same))
    (then
      (local.set $o
        (i32.add (i32.load offset=0 (local.get $pr))
          (i32.add (i32.shl (local.get $wide) (i32.const 2)) (i32.const 8))))
      (f64.store (local.get $o) (f64.const 1.0))
      (local.set $q (i32.const 16))
      (loop $empty
        (f64.store (i32.add (local.get $o) (local.get $q)) (f64.const 0.0))
        (br_if $empty (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 16))) (local.get $wide))))))
  ;; the sums to their places: the attraction's triangle, the third, is $e_lay_pull's
  (local.set $k (i32.const 0))
  (loop $place
    (local.set $f (i32.add (global.get $SUM4E) (i32.shl (local.get $k) (i32.const 3))))
    (local.set $m
      (i32.add (global.get $ONE4E)
        (i32.load offset=32 (i32.add (local.get $pr) (i32.shl (local.get $k) (i32.const 2))))))
    (f64.store (local.get $m) (f64.load offset=0 (local.get $f)))
    (local.set $m (i32.add (local.get $m) (local.get $sp)))
    (f64.store (local.get $m) (f64.load offset=128 (local.get $f)))
    (local.set $m (i32.add (local.get $m) (i32.shl (local.get $sp) (i32.const 1))))
    (f64.store (local.get $m) (f64.load offset=256 (local.get $f)))
    (local.set $m (i32.add (local.get $m) (local.get $sp)))
    (f64.store (local.get $m) (f64.load offset=384 (local.get $f)))
    (local.set $m (i32.add (local.get $m) (local.get $sp)))
    (f64.store (local.get $m) (f64.load offset=512 (local.get $f)))
    (br_if $place
      (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (i32.load offset=28 (local.get $pr))))))

;; $e_lay_pull(): the attraction to the nuclei, stage 2's third triangle (EXACT.md B5; referee `Exact4::lay_pull`).
;; Reads $PAIR4E, $ROWS4E, $NUC4E, $TAB4E. Writes $SX4E, $ONE4E and the bytes of stage 2 @136.
;; Must not break: for a pair of shells the nuclei outside, the rows two by two inside, then the coefficients; the two
;; lanes are added at the end.
(func $e_lay_pull
  (local $pr i32) (local $pend i32) (local $c i32) (local $l i32) (local $ne i32) (local $pat i32) (local $nf i32)
  (local $nuc i32) (local $nend i32) (local $row i32) (local $rend i32) (local $wide i32) (local $e i32)
  (local $k i32)
  (local $o i32) (local $sp i32) (local $th v128) (local $cx v128) (local $cy v128) (local $cz v128) (local $v v128)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $pr (global.get $PAIR4E))
  (local.set $pend (i32.add (local.get $pr) (i32.mul (i32.load offset=192 (global.get $H4E)) (i32.const 96))))
  (local.set $nend (i32.add (global.get $NUC4E) (i32.shl (i32.load offset=0 (global.get $H4E)) (i32.const 5))))
  ;; one pass a pair of shells
  (loop $pair
    (local.set $c (i32.add (global.get $TAB4E) (i32.shl (i32.load offset=12 (local.get $pr)) (i32.const 3))))
    (local.set $l (i32.load8_u offset=640 (local.get $c)))
    (local.set $ne (i32.load8_u offset=644 (local.get $c)))
    (local.set $pat (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=645 (local.get $c)) (i32.const 1))))
    (local.set $nf (i32.load offset=28 (local.get $pr)))
    (local.set $wide (i32.load offset=8 (local.get $pr)))
    (local.set $rend (i32.load offset=4 (local.get $pr)))
    (call $e_zero (global.get $SX4E) (i32.shl (local.get $nf) (i32.const 4)))
    (local.set $nuc (global.get $NUC4E))
    ;; one pass a nucleus: its charge with its sign and what 2 pi / p still owes
    (loop $nucleus
      (local.set $th
        (f64x2.splat
          (f64.neg
            (f64.mul (f64.convert_i32_u (i32.load offset=24 (local.get $nuc))) (f64.const 0x1.0fefbe1c2b6c9p+0)))))
      (local.set $cx (v128.load64_splat offset=0 (local.get $nuc)))
      (local.set $cy (v128.load64_splat offset=8 (local.get $nuc)))
      (local.set $cz (v128.load64_splat offset=16 (local.get $nuc)))
      (local.set $row (i32.load offset=0 (local.get $pr)))
      ;; one pass two rows
      (loop $two
        (call $e_hermite (local.get $l)
          (v128.load offset=0 (local.get $row))
          (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $cx))
          (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $cy))
          (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $cz))
          (local.get $th))
        ;; one pass a coefficient
        (local.set $e (i32.const 0))
        (loop $coefficient
          (local.set $k (i32.add (local.get $pat) (i32.shl (local.get $e) (i32.const 1))))
          (local.set $o
            (i32.add (global.get $SX4E) (i32.shl (i32.load8_u offset=736 (local.get $k)) (i32.const 4))))
          (v128.store (local.get $o)
            (f64x2.add (v128.load (local.get $o))
              (f64x2.mul
                (v128.load offset=64 (i32.add (local.get $row) (i32.shl (local.get $e) (i32.const 4))))
                (v128.load
                  (i32.add (global.get $R4E) (i32.shl (i32.load8_u offset=737 (local.get $k)) (i32.const 4)))))))
          (br_if $coefficient (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 1))) (local.get $ne))))
        (br_if $two (i32.lt_u (local.tee $row (i32.add (local.get $row) (local.get $wide))) (local.get $rend))))
      (br_if $nucleus (i32.lt_u (local.tee $nuc (i32.add (local.get $nuc) (i32.const 32))) (local.get $nend))))
    ;; the lanes added, to the third triangle; one pass a pair of functions
    (local.set $k (i32.const 0))
    (loop $place
      (local.set $v (v128.load (i32.add (global.get $SX4E) (i32.shl (local.get $k) (i32.const 4)))))
      (f64.store
        (i32.add
          (i32.add (global.get $ONE4E) (i32.shl (local.get $sp) (i32.const 1)))
          (i32.load offset=32 (i32.add (local.get $pr) (i32.shl (local.get $k) (i32.const 2)))))
        (f64.add (f64x2.extract_lane 0 (local.get $v)) (f64x2.extract_lane 1 (local.get $v))))
      (br_if $place (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $nf))))
    (br_if $pair (i32.lt_u (local.tee $pr (i32.add (local.get $pr) (i32.const 96))) (local.get $pend))))
  (i32.store offset=136 (global.get $H4E) (i32.mul (local.get $sp) (i32.const 6))))  ;; the bytes of stage 2

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B5: the repulsion over the basis. A read is one row of a first pair of shells against two rows of a
;; second. Of water's 1,806 reads 1,554 have no sp shell, or at most one with an s in either pair; the three functions
;; $e_push00, $e_push10 and $e_push11 hold those in locals, and $e_push2 takes every other.

;; $e_push00(pi, pj): two pairs of s shells, one integral (EXACT.md B5; referee `repel::<0, 0>`).
;;   pi, pj: the pairs' records in $PAIR4E, the first no later than the second.
;; Reads $ROWS4E, $BOYS4E, and $R4E after $e_hermite. Writes $ACC4E's first number.
;; Must not break: 1/(p + q) first; the read's two lanes add up along the second pair's rows and are added at the end
;; of a first row; a first row's part comes in the order of the rows, from +0.0.
(func $e_push00 (param $pi i32) (param $pj i32)
  (local $tab i32) (local $a i32) (local $nr i32) (local $o i32) (local $row i32) (local $rend i32)
  (local $pa i32) (local $pb i32) (local $acc f64)
  (local $p v128) (local $px v128) (local $py v128) (local $pz v128) (local $x v128) (local $q v128) (local $s v128)
  (local $al v128) (local $dx v128) (local $dy v128) (local $dz v128) (local $t v128) (local $u v128) (local $d v128)
  (local $near v128) (local $one v128) (local $c36 v128) (local $c16 v128) (local $k16 v128) (local $k2 v128)
  (local $k3 v128) (local $k4 v128) (local $k5 v128) (local $k6 v128)
  (local.set $tab (global.get $BOYS4E))
  (local.set $near (f64x2.splat (global.get $e_NEAR)))
  (local.set $one (f64x2.splat (f64.const 1.0)))
  (local.set $c36 (f64x2.splat (global.get $e_FAR)))
  (local.set $c16 (f64x2.splat (global.get $e_KNOTS)))
  (local.set $k16 (f64x2.splat (global.get $e_KNOT)))
  (local.set $k2 (f64x2.splat (f64.const 0.5)))
  (local.set $k3 (f64x2.splat (global.get $e_I3)))
  (local.set $k4 (f64x2.splat (f64.const 0.25)))
  (local.set $k5 (f64x2.splat (global.get $e_I5)))
  (local.set $k6 (f64x2.splat (global.get $e_I6)))
  (local.set $nr (i32.load offset=16 (local.get $pi)))
  (local.set $rend (i32.load offset=4 (local.get $pj)))
  ;; one pass a row of the first pair; two stand side by side in 80 bytes
  (loop $first
    (local.set $o
      (i32.add
        (i32.add (i32.load offset=0 (local.get $pi))
          (i32.mul (i32.shr_u (local.get $a) (i32.const 1)) (i32.const 80)))
        (i32.shl (i32.and (local.get $a) (i32.const 1)) (i32.const 3))))
    (local.set $p (v128.load64_splat offset=0 (local.get $o)))
    (local.set $px (v128.load64_splat offset=16 (local.get $o)))
    (local.set $py (v128.load64_splat offset=32 (local.get $o)))
    (local.set $pz (v128.load64_splat offset=48 (local.get $o)))
    (local.set $x (v128.const i64x2 0 0))
    (local.set $row (i32.load offset=0 (local.get $pj)))
    ;; one pass a read
    (loop $two
      (local.set $q (v128.load offset=0 (local.get $row)))
      (local.set $s (f64x2.div (local.get $one) (f64x2.add (local.get $p) (local.get $q))))
      (local.set $al (f64x2.mul (f64x2.mul (local.get $p) (local.get $q)) (local.get $s)))
      (local.set $dx (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $px)))
      (local.set $dy (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $py)))
      (local.set $dz (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $pz)))
      (local.set $t
        (f64x2.mul (local.get $al)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $dx) (local.get $dx)) (f64x2.mul (local.get $dy) (local.get $dy)))
            (f64x2.mul (local.get $dz) (local.get $dz)))))
      (if (i32.eq (i64x2.bitmask (f64x2.lt (local.get $t) (local.get $c36))) (i32.const 3))
        (then
          ;; both lanes under 36: the nearest knots, then seven terms of Taylor's series
          (local.set $u (f64x2.add (f64x2.mul (local.get $t) (local.get $c16)) (local.get $near)))
          (local.set $pa (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 96))))
          (local.set $pb (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 96))))
          (local.set $d
            (f64x2.sub (f64x2.mul (f64x2.sub (local.get $u) (local.get $near)) (local.get $k16)) (local.get $t)))
          (local.set $t
            (f64x2.add (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa)))
              (f64x2.mul (local.get $d)
                (f64x2.add (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa)))
                  (f64x2.mul (f64x2.mul (local.get $d) (local.get $k2))
                    (f64x2.add
                      (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa)))
                      (f64x2.mul (f64x2.mul (local.get $d) (local.get $k3))
                        (f64x2.add
                          (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa)))
                          (f64x2.mul (f64x2.mul (local.get $d) (local.get $k4))
                            (f64x2.add
                              (v128.load64_lane offset=32 1 (local.get $pb)
                                (v128.load64_zero offset=32 (local.get $pa)))
                              (f64x2.mul (f64x2.mul (local.get $d) (local.get $k5))
                                (f64x2.add
                                  (v128.load64_lane offset=40 1 (local.get $pb)
                                    (v128.load64_zero offset=40 (local.get $pa)))
                                  (f64x2.mul (f64x2.mul (local.get $d) (local.get $k6))
                                    (v128.load64_lane offset=48 1 (local.get $pb)
                                      (v128.load64_zero offset=48 (local.get $pa))))))))))))))))
          (local.set $x
            (f64x2.add (local.get $x)
              (f64x2.mul (v128.load offset=64 (local.get $row))
                (f64x2.mul (local.get $t) (f64x2.sqrt (local.get $s)))))))
        (else
          (call $e_boys (i32.const 0) (local.get $t))
          (local.set $x
            (f64x2.add (local.get $x)
              (f64x2.mul (v128.load offset=64 (local.get $row))
                (f64x2.mul (v128.load (global.get $F4E)) (f64x2.sqrt (local.get $s))))))))
      (br_if $two (i32.lt_u (local.tee $row (i32.add (local.get $row) (i32.const 80))) (local.get $rend))))
    (local.set $acc
      (f64.add (local.get $acc)
        (f64.mul (f64.load offset=64 (local.get $o))
          (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x))))))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $nr))))
  (f64.store (global.get $ACC4E) (local.get $acc)))

;; $e_push10(pi, pj): an sp shell and an s shell against two s shells, four integrals (EXACT.md B5; referee
;; `repel::<1, 0>`).
;;   pi, pj: the pairs' records in $PAIR4E.
;; Reads $ROWS4E, $BOYS4E, and $F4E after $e_boys. Writes $ACC4E's first four numbers: s, x, y and z of the first
;; pair.
;; Must not break: as $e_push00; the first pair's orders 1 take the sign -1; its coefficients come in the order of the
;; row.
(func $e_push10 (param $pi i32) (param $pj i32)
  (local $tab i32) (local $a i32) (local $nr i32) (local $o i32) (local $row i32) (local $rend i32)
  (local $pa i32) (local $pb i32) (local $acc0 f64) (local $acc1 f64) (local $acc2 f64) (local $acc3 f64)
  (local $sum f64)
  (local $p v128) (local $px v128) (local $py v128) (local $pz v128) (local $q v128) (local $s v128) (local $al v128)
  (local $dx v128) (local $dy v128) (local $dz v128) (local $t v128) (local $u v128) (local $d v128) (local $d2 v128)
  (local $d3 v128) (local $d4 v128) (local $d5 v128) (local $d6 v128) (local $c1 v128) (local $c2 v128)
  (local $c3 v128)
  (local $c4 v128) (local $c5 v128) (local $c6 v128) (local $f0 v128) (local $f1 v128)
  (local $x0 v128) (local $x1 v128) (local $x2 v128) (local $x3 v128)
  (local.set $tab (global.get $BOYS4E))
  (local.set $nr (i32.load offset=16 (local.get $pi)))
  (local.set $rend (i32.load offset=4 (local.get $pj)))
  ;; one pass a row of the first pair; two stand side by side in 176 bytes
  (loop $first
    (local.set $o
      (i32.add
        (i32.add (i32.load offset=0 (local.get $pi))
          (i32.mul (i32.shr_u (local.get $a) (i32.const 1)) (i32.const 176)))
        (i32.shl (i32.and (local.get $a) (i32.const 1)) (i32.const 3))))
    (local.set $p (v128.load64_splat offset=0 (local.get $o)))
    (local.set $px (v128.load64_splat offset=16 (local.get $o)))
    (local.set $py (v128.load64_splat offset=32 (local.get $o)))
    (local.set $pz (v128.load64_splat offset=48 (local.get $o)))
    (local.set $x0 (v128.const i64x2 0 0))
    (local.set $x1 (v128.const i64x2 0 0))
    (local.set $x2 (v128.const i64x2 0 0))
    (local.set $x3 (v128.const i64x2 0 0))
    (local.set $row (i32.load offset=0 (local.get $pj)))
    ;; one pass a read
    (loop $two
      (local.set $q (v128.load offset=0 (local.get $row)))
      (local.set $s (f64x2.div (f64x2.splat (f64.const 1.0)) (f64x2.add (local.get $p) (local.get $q))))
      (local.set $al (f64x2.mul (f64x2.mul (local.get $p) (local.get $q)) (local.get $s)))
      (local.set $dx (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $px)))
      (local.set $dy (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $py)))
      (local.set $dz (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $pz)))
      (local.set $t
        (f64x2.mul (local.get $al)
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $dx) (local.get $dx)) (f64x2.mul (local.get $dy) (local.get $dy)))
            (f64x2.mul (local.get $dz) (local.get $dz)))))
      (if (i32.eq (i64x2.bitmask (f64x2.lt (local.get $t) (f64x2.splat (global.get $e_FAR)))) (i32.const 3))
        (then
          ;; both lanes under 36: the nearest knots, then seven terms of Taylor's series at orders 0 and 1
          (local.set $u
            (f64x2.add (f64x2.mul (local.get $t) (f64x2.splat (global.get $e_KNOTS)))
              (f64x2.splat (global.get $e_NEAR))))
          (local.set $pa (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 96))))
          (local.set $pb (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 96))))
          (local.set $d
            (f64x2.sub
              (f64x2.mul (f64x2.sub (local.get $u) (f64x2.splat (global.get $e_NEAR)))
                (f64x2.splat (global.get $e_KNOT)))
              (local.get $t)))
          (local.set $d2 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.5))))
          (local.set $d3 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I3))))
          (local.set $d4 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.25))))
          (local.set $d5 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I5))))
          (local.set $d6 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I6))))
          (local.set $c1 (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa))))
          (local.set $c2 (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa))))
          (local.set $c3 (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa))))
          (local.set $c4 (v128.load64_lane offset=32 1 (local.get $pb) (v128.load64_zero offset=32 (local.get $pa))))
          (local.set $c5 (v128.load64_lane offset=40 1 (local.get $pb) (v128.load64_zero offset=40 (local.get $pa))))
          (local.set $c6 (v128.load64_lane offset=48 1 (local.get $pb) (v128.load64_zero offset=48 (local.get $pa))))
          (local.set $f0
            (f64x2.add (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa)))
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
          (local.set $f1
            (f64x2.add (local.get $c1)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c2)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c3)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c4)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c5)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c6)
                                  (f64x2.mul (local.get $d6)
                                    (v128.load64_lane offset=56 1 (local.get $pb)
                                      (v128.load64_zero offset=56 (local.get $pa)))))))))))))))))
        (else
          (call $e_boys (i32.const 1) (local.get $t))
          (local.set $f0 (v128.load offset=0 (global.get $F4E)))
          (local.set $f1 (v128.load offset=16 (global.get $F4E)))))
      ;; the four Hermite integrals, each times the second pair's one coefficient
      (local.set $q (v128.load offset=64 (local.get $row)))
      (local.set $s (f64x2.sqrt (local.get $s)))
      (local.set $f1
        (f64x2.mul (local.get $f1)
          (f64x2.mul (local.get $s) (f64x2.mul (local.get $al) (f64x2.splat (f64.const -2.0))))))
      (local.set $x0
        (f64x2.add (local.get $x0) (f64x2.mul (local.get $q) (f64x2.mul (local.get $f0) (local.get $s)))))
      (local.set $x1
        (f64x2.add (local.get $x1) (f64x2.mul (local.get $q) (f64x2.mul (local.get $dx) (local.get $f1)))))
      (local.set $x2
        (f64x2.add (local.get $x2) (f64x2.mul (local.get $q) (f64x2.mul (local.get $dy) (local.get $f1)))))
      (local.set $x3
        (f64x2.add (local.get $x3) (f64x2.mul (local.get $q) (f64x2.mul (local.get $dz) (local.get $f1)))))
      (br_if $two (i32.lt_u (local.tee $row (i32.add (local.get $row) (i32.const 80))) (local.get $rend))))
    ;; the first row's seven coefficients: s; x at orders 0 and 1; y; z
    (local.set $sum (f64.add (f64x2.extract_lane 0 (local.get $x0)) (f64x2.extract_lane 1 (local.get $x0))))
    (local.set $acc0 (f64.add (local.get $acc0) (f64.mul (f64.load offset=64 (local.get $o)) (local.get $sum))))
    (local.set $acc1 (f64.add (local.get $acc1) (f64.mul (f64.load offset=80 (local.get $o)) (local.get $sum))))
    (local.set $acc2 (f64.add (local.get $acc2) (f64.mul (f64.load offset=112 (local.get $o)) (local.get $sum))))
    (local.set $acc3 (f64.add (local.get $acc3) (f64.mul (f64.load offset=144 (local.get $o)) (local.get $sum))))
    (local.set $acc1
      (f64.add (local.get $acc1)
        (f64.mul (f64.neg (f64.load offset=96 (local.get $o)))
          (f64.add (f64x2.extract_lane 0 (local.get $x1)) (f64x2.extract_lane 1 (local.get $x1))))))
    (local.set $acc2
      (f64.add (local.get $acc2)
        (f64.mul (f64.neg (f64.load offset=128 (local.get $o)))
          (f64.add (f64x2.extract_lane 0 (local.get $x2)) (f64x2.extract_lane 1 (local.get $x2))))))
    (local.set $acc3
      (f64.add (local.get $acc3)
        (f64.mul (f64.neg (f64.load offset=160 (local.get $o)))
          (f64.add (f64x2.extract_lane 0 (local.get $x3)) (f64x2.extract_lane 1 (local.get $x3))))))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $nr))))
  (f64.store offset=0 (global.get $ACC4E) (local.get $acc0))
  (f64.store offset=8 (global.get $ACC4E) (local.get $acc1))
  (f64.store offset=16 (global.get $ACC4E) (local.get $acc2))
  (f64.store offset=24 (global.get $ACC4E) (local.get $acc3)))

;; $e_push11(pi, pj): an sp shell and an s shell against another such pair, sixteen integrals (EXACT.md B5; referee
;; `repel::<1, 1>`).
;;   pi, pj: the pairs' records in $PAIR4E.
;; Reads $ROWS4E, $BOYS4E, and $F4E after $e_boys. Writes $SX4E and $ACC4E: four rows, the first pair's functions, of
;; four, the second pair's.
;; Must not break: as $e_push10; a Hermite place t of the first pair takes the member at the sum of t and the
;; coefficient's own place.
(func $e_push11 (param $pi i32) (param $pj i32)
  (local $tab i32) (local $acc i32) (local $x i32) (local $a i32) (local $nr i32) (local $o i32) (local $row i32)
  (local $rend i32) (local $pa i32) (local $pb i32)
  (local $p v128) (local $px v128) (local $py v128) (local $pz v128) (local $q v128) (local $s v128) (local $al v128)
  (local $dx v128) (local $dy v128) (local $dz v128) (local $xx v128) (local $yy v128) (local $zz v128)
  (local $t v128) (local $u v128) (local $d v128) (local $d2 v128) (local $d3 v128) (local $d4 v128) (local $d5 v128)
  (local $d6 v128) (local $c1 v128) (local $c2 v128) (local $c3 v128) (local $c4 v128) (local $c5 v128)
  (local $c6 v128) (local $c7 v128) (local $f0 v128) (local $f1 v128) (local $f2 v128) (local $w v128)
  (local $r0 v128) (local $r1 v128) (local $r2 v128) (local $r3 v128) (local $r4 v128) (local $r5 v128)
  (local $r6 v128) (local $r7 v128) (local $r8 v128) (local $r9 v128)
  (local $k0 v128) (local $k1 v128) (local $k2 v128) (local $k3 v128) (local $k4 v128) (local $k5 v128)
  (local $k6 v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128)
  (local $z0 v128) (local $z1 v128) (local $z2 v128) (local $z3 v128)
  (local.set $tab (global.get $BOYS4E))
  (local.set $x (global.get $SX4E))
  (local.set $acc (global.get $ACC4E))
  (call $e_zero (local.get $acc) (i32.const 128))
  (local.set $nr (i32.load offset=16 (local.get $pi)))
  (local.set $rend (i32.load offset=4 (local.get $pj)))
  ;; one pass a row of the first pair; two stand side by side in 176 bytes
  (loop $first
    (local.set $o
      (i32.add
        (i32.add (i32.load offset=0 (local.get $pi))
          (i32.mul (i32.shr_u (local.get $a) (i32.const 1)) (i32.const 176)))
        (i32.shl (i32.and (local.get $a) (i32.const 1)) (i32.const 3))))
    (local.set $p (v128.load64_splat offset=0 (local.get $o)))
    (local.set $px (v128.load64_splat offset=16 (local.get $o)))
    (local.set $py (v128.load64_splat offset=32 (local.get $o)))
    (local.set $pz (v128.load64_splat offset=48 (local.get $o)))
    (call $e_zero (local.get $x) (i32.const 256))
    (local.set $row (i32.load offset=0 (local.get $pj)))
    ;; one pass a read
    (loop $two
      (local.set $q (v128.load offset=0 (local.get $row)))
      (local.set $s (f64x2.div (f64x2.splat (f64.const 1.0)) (f64x2.add (local.get $p) (local.get $q))))
      (local.set $al (f64x2.mul (f64x2.mul (local.get $p) (local.get $q)) (local.get $s)))
      (local.set $dx (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $px)))
      (local.set $dy (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $py)))
      (local.set $dz (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $pz)))
      (local.set $xx (f64x2.mul (local.get $dx) (local.get $dx)))
      (local.set $yy (f64x2.mul (local.get $dy) (local.get $dy)))
      (local.set $zz (f64x2.mul (local.get $dz) (local.get $dz)))
      (local.set $t
        (f64x2.mul (local.get $al) (f64x2.add (f64x2.add (local.get $xx) (local.get $yy)) (local.get $zz))))
      (if (i32.eq (i64x2.bitmask (f64x2.lt (local.get $t) (f64x2.splat (global.get $e_FAR)))) (i32.const 3))
        (then
          ;; both lanes under 36: the nearest knots, then seven terms of Taylor's series at orders 0, 1 and 2
          (local.set $u
            (f64x2.add (f64x2.mul (local.get $t) (f64x2.splat (global.get $e_KNOTS)))
              (f64x2.splat (global.get $e_NEAR))))
          (local.set $pa (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 0 (local.get $u)) (i32.const 96))))
          (local.set $pb (i32.add (local.get $tab) (i32.mul (i32x4.extract_lane 2 (local.get $u)) (i32.const 96))))
          (local.set $d
            (f64x2.sub
              (f64x2.mul (f64x2.sub (local.get $u) (f64x2.splat (global.get $e_NEAR)))
                (f64x2.splat (global.get $e_KNOT)))
              (local.get $t)))
          (local.set $d2 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.5))))
          (local.set $d3 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I3))))
          (local.set $d4 (f64x2.mul (local.get $d) (f64x2.splat (f64.const 0.25))))
          (local.set $d5 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I5))))
          (local.set $d6 (f64x2.mul (local.get $d) (f64x2.splat (global.get $e_I6))))
          (local.set $c1 (v128.load64_lane offset=8 1 (local.get $pb) (v128.load64_zero offset=8 (local.get $pa))))
          (local.set $c2 (v128.load64_lane offset=16 1 (local.get $pb) (v128.load64_zero offset=16 (local.get $pa))))
          (local.set $c3 (v128.load64_lane offset=24 1 (local.get $pb) (v128.load64_zero offset=24 (local.get $pa))))
          (local.set $c4 (v128.load64_lane offset=32 1 (local.get $pb) (v128.load64_zero offset=32 (local.get $pa))))
          (local.set $c5 (v128.load64_lane offset=40 1 (local.get $pb) (v128.load64_zero offset=40 (local.get $pa))))
          (local.set $c6 (v128.load64_lane offset=48 1 (local.get $pb) (v128.load64_zero offset=48 (local.get $pa))))
          (local.set $c7 (v128.load64_lane offset=56 1 (local.get $pb) (v128.load64_zero offset=56 (local.get $pa))))
          (local.set $f0
            (f64x2.add (v128.load64_lane offset=0 1 (local.get $pb) (v128.load64_zero offset=0 (local.get $pa)))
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
          (local.set $f1
            (f64x2.add (local.get $c1)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c2)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c3)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c4)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c5)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c6) (f64x2.mul (local.get $d6) (local.get $c7))))))))))))))
          (local.set $f2
            (f64x2.add (local.get $c2)
              (f64x2.mul (local.get $d)
                (f64x2.add (local.get $c3)
                  (f64x2.mul (local.get $d2)
                    (f64x2.add (local.get $c4)
                      (f64x2.mul (local.get $d3)
                        (f64x2.add (local.get $c5)
                          (f64x2.mul (local.get $d4)
                            (f64x2.add (local.get $c6)
                              (f64x2.mul (local.get $d5)
                                (f64x2.add (local.get $c7)
                                  (f64x2.mul (local.get $d6)
                                    (v128.load64_lane offset=64 1 (local.get $pb)
                                      (v128.load64_zero offset=64 (local.get $pa)))))))))))))))))
        (else
          (call $e_boys (i32.const 2) (local.get $t))
          (local.set $f0 (v128.load offset=0 (global.get $F4E)))
          (local.set $f1 (v128.load offset=16 (global.get $F4E)))
          (local.set $f2 (v128.load offset=32 (global.get $F4E)))))
      ;; the ten Hermite integrals to order 2, as $e_hermite writes them
      (local.set $s (f64x2.sqrt (local.get $s)))
      (local.set $r0 (f64x2.mul (local.get $f0) (local.get $s)))
      (local.set $w (f64x2.mul (local.get $al) (f64x2.splat (f64.const -2.0))))
      (local.set $s (f64x2.mul (local.get $s) (local.get $w)))
      (local.set $f1 (f64x2.mul (local.get $f1) (local.get $s)))
      (local.set $f2 (f64x2.mul (local.get $f2) (f64x2.mul (local.get $s) (local.get $w))))
      (local.set $r1 (f64x2.mul (local.get $dx) (local.get $f1)))
      (local.set $r2 (f64x2.mul (local.get $dy) (local.get $f1)))
      (local.set $r3 (f64x2.mul (local.get $dz) (local.get $f1)))
      (local.set $r4 (f64x2.add (local.get $f1) (f64x2.mul (local.get $xx) (local.get $f2))))
      (local.set $r5 (f64x2.add (local.get $f1) (f64x2.mul (local.get $yy) (local.get $f2))))
      (local.set $r6 (f64x2.add (local.get $f1) (f64x2.mul (local.get $zz) (local.get $f2))))
      (local.set $r7 (f64x2.mul (f64x2.mul (local.get $dx) (local.get $dy)) (local.get $f2)))
      (local.set $r8 (f64x2.mul (f64x2.mul (local.get $dx) (local.get $dz)) (local.get $f2)))
      (local.set $r9 (f64x2.mul (f64x2.mul (local.get $dy) (local.get $dz)) (local.get $f2)))
      ;; the second pair's seven coefficients against them, at the first pair's places 1, x, y and z
      (local.set $k0 (v128.load offset=64 (local.get $row)))
      (local.set $k1 (v128.load offset=80 (local.get $row)))
      (local.set $k2 (v128.load offset=96 (local.get $row)))
      (local.set $k3 (v128.load offset=112 (local.get $row)))
      (local.set $k4 (v128.load offset=128 (local.get $row)))
      (local.set $k5 (v128.load offset=144 (local.get $row)))
      (local.set $k6 (v128.load offset=160 (local.get $row)))
      (v128.store offset=0 (local.get $x)
        (f64x2.add (v128.load offset=0 (local.get $x)) (f64x2.mul (local.get $k0) (local.get $r0))))
      (v128.store offset=16 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=16 (local.get $x)) (f64x2.mul (local.get $k1) (local.get $r0)))
          (f64x2.mul (local.get $k2) (local.get $r1))))
      (v128.store offset=32 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=32 (local.get $x)) (f64x2.mul (local.get $k3) (local.get $r0)))
          (f64x2.mul (local.get $k4) (local.get $r2))))
      (v128.store offset=48 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=48 (local.get $x)) (f64x2.mul (local.get $k5) (local.get $r0)))
          (f64x2.mul (local.get $k6) (local.get $r3))))
      (v128.store offset=64 (local.get $x)
        (f64x2.add (v128.load offset=64 (local.get $x)) (f64x2.mul (local.get $k0) (local.get $r1))))
      (v128.store offset=80 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=80 (local.get $x)) (f64x2.mul (local.get $k1) (local.get $r1)))
          (f64x2.mul (local.get $k2) (local.get $r4))))
      (v128.store offset=96 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=96 (local.get $x)) (f64x2.mul (local.get $k3) (local.get $r1)))
          (f64x2.mul (local.get $k4) (local.get $r7))))
      (v128.store offset=112 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=112 (local.get $x)) (f64x2.mul (local.get $k5) (local.get $r1)))
          (f64x2.mul (local.get $k6) (local.get $r8))))
      (v128.store offset=128 (local.get $x)
        (f64x2.add (v128.load offset=128 (local.get $x)) (f64x2.mul (local.get $k0) (local.get $r2))))
      (v128.store offset=144 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=144 (local.get $x)) (f64x2.mul (local.get $k1) (local.get $r2)))
          (f64x2.mul (local.get $k2) (local.get $r7))))
      (v128.store offset=160 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=160 (local.get $x)) (f64x2.mul (local.get $k3) (local.get $r2)))
          (f64x2.mul (local.get $k4) (local.get $r5))))
      (v128.store offset=176 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=176 (local.get $x)) (f64x2.mul (local.get $k5) (local.get $r2)))
          (f64x2.mul (local.get $k6) (local.get $r9))))
      (v128.store offset=192 (local.get $x)
        (f64x2.add (v128.load offset=192 (local.get $x)) (f64x2.mul (local.get $k0) (local.get $r3))))
      (v128.store offset=208 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=208 (local.get $x)) (f64x2.mul (local.get $k1) (local.get $r3)))
          (f64x2.mul (local.get $k2) (local.get $r8))))
      (v128.store offset=224 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=224 (local.get $x)) (f64x2.mul (local.get $k3) (local.get $r3)))
          (f64x2.mul (local.get $k4) (local.get $r9))))
      (v128.store offset=240 (local.get $x)
        (f64x2.add (f64x2.add (v128.load offset=240 (local.get $x)) (f64x2.mul (local.get $k5) (local.get $r3)))
          (f64x2.mul (local.get $k6) (local.get $r6))))
      (br_if $two (i32.lt_u (local.tee $row (i32.add (local.get $row) (i32.const 176))) (local.get $rend))))
    ;; the lanes added, two of the second pair's functions side by side: s and z of the Hermite place 1, then of x, y,
    ;; z
    (local.set $s0
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=0 (local.get $x)) (v128.load offset=16 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=0 (local.get $x)) (v128.load offset=16 (local.get $x)))))
    (local.set $z0
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=32 (local.get $x)) (v128.load offset=48 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=32 (local.get $x)) (v128.load offset=48 (local.get $x)))))
    (local.set $s1
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=64 (local.get $x)) (v128.load offset=80 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=64 (local.get $x)) (v128.load offset=80 (local.get $x)))))
    (local.set $z1
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=96 (local.get $x)) (v128.load offset=112 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=96 (local.get $x)) (v128.load offset=112 (local.get $x)))))
    (local.set $s2
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=128 (local.get $x)) (v128.load offset=144 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=128 (local.get $x)) (v128.load offset=144 (local.get $x)))))
    (local.set $z2
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=160 (local.get $x)) (v128.load offset=176 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=160 (local.get $x)) (v128.load offset=176 (local.get $x)))))
    (local.set $s3
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=192 (local.get $x)) (v128.load offset=208 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=192 (local.get $x)) (v128.load offset=208 (local.get $x)))))
    (local.set $z3
      (f64x2.add
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
          (v128.load offset=224 (local.get $x)) (v128.load offset=240 (local.get $x)))
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31
          (v128.load offset=224 (local.get $x)) (v128.load offset=240 (local.get $x)))))
    ;; the first row's seven coefficients: s; x at orders 0 and 1; y; z
    (local.set $k0 (v128.load64_splat offset=64 (local.get $o)))
    (local.set $k1 (v128.load64_splat offset=80 (local.get $o)))
    (local.set $k2 (f64x2.neg (v128.load64_splat offset=96 (local.get $o))))
    (local.set $k3 (v128.load64_splat offset=112 (local.get $o)))
    (local.set $k4 (f64x2.neg (v128.load64_splat offset=128 (local.get $o))))
    (local.set $k5 (v128.load64_splat offset=144 (local.get $o)))
    (local.set $k6 (f64x2.neg (v128.load64_splat offset=160 (local.get $o))))
    (v128.store offset=0 (local.get $acc)
      (f64x2.add (v128.load offset=0 (local.get $acc)) (f64x2.mul (local.get $k0) (local.get $s0))))
    (v128.store offset=16 (local.get $acc)
      (f64x2.add (v128.load offset=16 (local.get $acc)) (f64x2.mul (local.get $k0) (local.get $z0))))
    (v128.store offset=32 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=32 (local.get $acc)) (f64x2.mul (local.get $k1) (local.get $s0)))
        (f64x2.mul (local.get $k2) (local.get $s1))))
    (v128.store offset=48 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=48 (local.get $acc)) (f64x2.mul (local.get $k1) (local.get $z0)))
        (f64x2.mul (local.get $k2) (local.get $z1))))
    (v128.store offset=64 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=64 (local.get $acc)) (f64x2.mul (local.get $k3) (local.get $s0)))
        (f64x2.mul (local.get $k4) (local.get $s2))))
    (v128.store offset=80 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=80 (local.get $acc)) (f64x2.mul (local.get $k3) (local.get $z0)))
        (f64x2.mul (local.get $k4) (local.get $z2))))
    (v128.store offset=96 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=96 (local.get $acc)) (f64x2.mul (local.get $k5) (local.get $s0)))
        (f64x2.mul (local.get $k6) (local.get $s3))))
    (v128.store offset=112 (local.get $acc)
      (f64x2.add (f64x2.add (v128.load offset=112 (local.get $acc)) (f64x2.mul (local.get $k5) (local.get $z0)))
        (f64x2.mul (local.get $k6) (local.get $z3))))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $nr)))))

;; $e_push2(pi, pj): two sp shells, or one with itself, against any pair of shells (EXACT.md B5; referee `repel` with
;; a first pair of class 2 or 3).
;;   pi, pj: the pairs' records in $PAIR4E.
;; Reads $ROWS4E, $TAB4E, and $R4E after $e_hermite. Writes $SX4E, $XS4E and $ACC4E: a row a pair of functions of the
;; first pair, as many numbers wide as the second has pairs of functions.
;; Must not break: as $e_push11. A sum takes the second pair's coefficients in the order of the row; the ten Hermite
;; places of the first pair do not meet, so they run inside or outside of them.
(func $e_push2 (param $pi i32) (param $pj i32)
  (local $m i32) (local $cj i32) (local $nk i32) (local $nei i32) (local $nej i32) (local $pati i32) (local $patj i32)
  (local $a i32) (local $nr i32) (local $o i32) (local $row i32) (local $rend i32) (local $e i32) (local $t i32)
  (local $k i32) (local $x i32) (local $y i32) (local $g i32) (local $h f64)
  (local $p v128) (local $px v128) (local $py v128) (local $pz v128) (local $q v128) (local $s v128)
  (local $c0 v128) (local $c1 v128) (local $c2 v128) (local $c3 v128) (local $c4 v128) (local $c5 v128)
  (local $c6 v128)
  (local $r0 v128) (local $r1 v128) (local $r2 v128) (local $r3 v128)
  ;; the first pair's class, then the second's
  (local.set $k (i32.add (global.get $TAB4E) (i32.shl (i32.load offset=12 (local.get $pi)) (i32.const 3))))
  (local.set $m (i32.load8_u offset=640 (local.get $k)))
  (local.set $nei (i32.load8_u offset=644 (local.get $k)))
  (local.set $pati (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=645 (local.get $k)) (i32.const 1))))
  (local.set $cj (i32.load offset=12 (local.get $pj)))
  (local.set $k (i32.add (global.get $TAB4E) (i32.shl (local.get $cj) (i32.const 3))))
  (local.set $m (i32.add (local.get $m) (i32.load8_u offset=640 (local.get $k))))
  (local.set $nk (i32.load8_u offset=642 (local.get $k)))
  (local.set $nej (i32.load8_u offset=644 (local.get $k)))
  (local.set $patj (i32.add (global.get $TAB4E) (i32.shl (i32.load8_u offset=645 (local.get $k)) (i32.const 1))))
  (call $e_zero (global.get $ACC4E)
    (i32.shl (i32.mul (i32.load offset=28 (local.get $pi)) (local.get $nk)) (i32.const 3)))
  (local.set $nr (i32.load offset=16 (local.get $pi)))
  (local.set $rend (i32.load offset=4 (local.get $pj)))
  ;; one pass a row of the first pair
  (loop $first
    (local.set $o
      (i32.add
        (i32.add (i32.load offset=0 (local.get $pi))
          (i32.mul (i32.shr_u (local.get $a) (i32.const 1)) (i32.load offset=8 (local.get $pi))))
        (i32.shl (i32.and (local.get $a) (i32.const 1)) (i32.const 3))))
    (local.set $p (v128.load64_splat offset=0 (local.get $o)))
    (local.set $px (v128.load64_splat offset=16 (local.get $o)))
    (local.set $py (v128.load64_splat offset=32 (local.get $o)))
    (local.set $pz (v128.load64_splat offset=48 (local.get $o)))
    (call $e_zero (global.get $SX4E) (i32.mul (local.get $nk) (i32.const 160)))
    (local.set $row (i32.load offset=0 (local.get $pj)))
    ;; one pass a read
    (loop $two
      (local.set $q (v128.load offset=0 (local.get $row)))
      (local.set $s (f64x2.div (f64x2.splat (f64.const 1.0)) (f64x2.add (local.get $p) (local.get $q))))
      (call $e_hermite (local.get $m)
        (f64x2.mul (f64x2.mul (local.get $p) (local.get $q)) (local.get $s))
        (f64x2.sub (v128.load offset=16 (local.get $row)) (local.get $px))
        (f64x2.sub (v128.load offset=32 (local.get $row)) (local.get $py))
        (f64x2.sub (v128.load offset=48 (local.get $row)) (local.get $pz))
        (f64x2.sqrt (local.get $s)))
      (local.set $c0 (v128.load offset=64 (local.get $row)))
      (local.set $t (i32.const 0))
      (local.set $x (global.get $SX4E))
      (block $summed
        (if (i32.eqz (local.get $cj))
          (then
            ;; two s shells: one coefficient, one pass a Hermite place of the first pair
            (loop $bare
              (v128.store (local.get $x)
                (f64x2.add (v128.load (local.get $x))
                  (f64x2.mul (local.get $c0) (v128.load (i32.add (global.get $R4E) (local.get $t))))))
              (local.set $x (i32.add (local.get $x) (i32.const 16)))
              (br_if $bare (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (i32.const 160))))
            (br $summed)))
        (if (i32.eq (local.get $cj) (i32.const 1))
          (then
            ;; an sp shell and an s shell: seven coefficients, one pass a Hermite place of the first pair
            (local.set $c1 (v128.load offset=80 (local.get $row)))
            (local.set $c2 (v128.load offset=96 (local.get $row)))
            (local.set $c3 (v128.load offset=112 (local.get $row)))
            (local.set $c4 (v128.load offset=128 (local.get $row)))
            (local.set $c5 (v128.load offset=144 (local.get $row)))
            (local.set $c6 (v128.load offset=160 (local.get $row)))
            (loop $mixed
              (local.set $k (i32.add (global.get $TAB4E) (local.get $t)))
              (local.set $r0 (v128.load (i32.add (global.get $R4E) (i32.shl (local.get $t) (i32.const 4)))))
              (local.set $r1
                (v128.load
                  (i32.add (global.get $R4E) (i32.shl (i32.load8_u offset=882 (local.get $k)) (i32.const 4)))))
              (local.set $r2
                (v128.load
                  (i32.add (global.get $R4E) (i32.shl (i32.load8_u offset=892 (local.get $k)) (i32.const 4)))))
              (local.set $r3
                (v128.load
                  (i32.add (global.get $R4E) (i32.shl (i32.load8_u offset=902 (local.get $k)) (i32.const 4)))))
              (v128.store offset=0 (local.get $x)
                (f64x2.add (v128.load offset=0 (local.get $x)) (f64x2.mul (local.get $c0) (local.get $r0))))
              (v128.store offset=16 (local.get $x)
                (f64x2.add
                  (f64x2.add (v128.load offset=16 (local.get $x)) (f64x2.mul (local.get $c1) (local.get $r0)))
                  (f64x2.mul (local.get $c2) (local.get $r1))))
              (v128.store offset=32 (local.get $x)
                (f64x2.add
                  (f64x2.add (v128.load offset=32 (local.get $x)) (f64x2.mul (local.get $c3) (local.get $r0)))
                  (f64x2.mul (local.get $c4) (local.get $r2))))
              (v128.store offset=48 (local.get $x)
                (f64x2.add
                  (f64x2.add (v128.load offset=48 (local.get $x)) (f64x2.mul (local.get $c5) (local.get $r0)))
                  (f64x2.mul (local.get $c6) (local.get $r3))))
              (local.set $x (i32.add (local.get $x) (i32.const 64)))
              (br_if $mixed (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (i32.const 10))))
            (br $summed)))
        ;; two sp shells: one pass a coefficient, inside it one a Hermite place of the first pair
        (local.set $e (i32.const 0))
        (loop $coefficient
          (local.set $k (i32.add (local.get $patj) (i32.shl (local.get $e) (i32.const 1))))
          (local.set $x (i32.add (global.get $SX4E) (i32.shl (i32.load8_u offset=736 (local.get $k)) (i32.const 4))))
          (local.set $y
            (i32.add (global.get $TAB4E) (i32.mul (i32.load8_u offset=737 (local.get $k)) (i32.const 10))))
          (local.set $c0 (v128.load offset=64 (i32.add (local.get $row) (i32.shl (local.get $e) (i32.const 4)))))
          (local.set $t (i32.const 0))
          (loop $place
            (v128.store (local.get $x)
              (f64x2.add (v128.load (local.get $x))
                (f64x2.mul (local.get $c0)
                  (v128.load
                    (i32.add (global.get $R4E)
                      (i32.shl (i32.load8_u offset=872 (i32.add (local.get $y) (local.get $t))) (i32.const 4)))))))
            (local.set $x (i32.add (local.get $x) (i32.shl (local.get $nk) (i32.const 4))))
            (br_if $place (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 1))) (i32.const 10))))
          (br_if $coefficient (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 1))) (local.get $nej)))))
      (br_if $two
        (i32.lt_u (local.tee $row (i32.add (local.get $row) (i32.load offset=8 (local.get $pj)))) (local.get $rend))))
    ;; the lanes added, two sums a pass
    (local.set $x (global.get $SX4E))
    (local.set $y (global.get $XS4E))
    (local.set $k (i32.add (local.get $x) (i32.mul (local.get $nk) (i32.const 160))))
    (loop $lanes
      (local.set $r0 (v128.load offset=0 (local.get $x)))
      (local.set $r1 (v128.load offset=16 (local.get $x)))
      (v128.store (local.get $y)
        (f64x2.add
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $r0) (local.get $r1))
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $r0) (local.get $r1))))
      (local.set $y (i32.add (local.get $y) (i32.const 16)))
      (br_if $lanes (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 32))) (local.get $k))))
    ;; one pass a coefficient of the first row, with the sign of its Hermite place
    (local.set $e (i32.const 0))
    (loop $spread
      (local.set $k (i32.add (local.get $pati) (i32.shl (local.get $e) (i32.const 1))))
      (local.set $x
        (i32.add (global.get $ACC4E)
          (i32.shl (i32.mul (i32.load8_u offset=736 (local.get $k)) (local.get $nk)) (i32.const 3))))
      (local.set $k (i32.load8_u offset=737 (local.get $k)))
      (local.set $y (i32.add (global.get $XS4E) (i32.shl (i32.mul (local.get $k) (local.get $nk)) (i32.const 3))))
      (local.set $h
        (f64.mul
          (f64.load offset=552 (i32.add (global.get $TAB4E) (i32.shl (local.get $k) (i32.const 3))))
          (f64.load offset=64 (i32.add (local.get $o) (i32.shl (local.get $e) (i32.const 4))))))
      (if (local.get $cj)
        (then
          ;; one pass two pairs of functions of the second; their count is even
          (local.set $s (f64x2.splat (local.get $h)))
          (local.set $g (i32.shr_u (local.get $nk) (i32.const 1)))
          (loop $pair
            (v128.store (local.get $x)
              (f64x2.add (v128.load (local.get $x)) (f64x2.mul (local.get $s) (v128.load (local.get $y)))))
            (local.set $x (i32.add (local.get $x) (i32.const 16)))
            (local.set $y (i32.add (local.get $y) (i32.const 16)))
            (br_if $pair (local.tee $g (i32.sub (local.get $g) (i32.const 1))))))
        (else
          (f64.store (local.get $x)
            (f64.add (f64.load (local.get $x)) (f64.mul (local.get $h) (f64.load (local.get $y)))))))
      (br_if $spread (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 1))) (local.get $nei))))
    (br_if $first (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $nr)))))

;; $e_lay_push(): the repulsion, stage 3: each pair of pairs of shells once, the first no later than the second, its
;; integrals laid both ways round (EXACT.md B5; referee `Exact4::lay_push`, `Exact4::lay_quartet`).
;; Reads $PAIR4E, and $ACC4E after each read. Writes $TWO4E and the bytes of stage 3 @140.
;; Must not break: a pair of shells against itself lays the integrals on and under its diagonal alone.
(func $e_lay_push
  (local $pi i32) (local $pj i32) (local $end i32) (local $sp i32) (local $ci i32) (local $f i32) (local $g i32)
  (local $gend i32) (local $acc i32) (local $m1 i32) (local $m2 i32) (local $row i32) (local $v f64)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $v (f64.const 0.0))
  (local.set $g (i32.mul (i32.load offset=176 (global.get $H4E)) (local.get $sp)))
  (i32.store offset=140 (global.get $H4E) (local.get $g))  ;; the bytes of stage 3
  (call $e_zero (global.get $TWO4E) (local.get $g))
  ;; a place in $PAIR4E is eight bytes a number: times this it is a row of the matrix
  (local.set $sp (i32.shr_u (local.get $sp) (i32.const 3)))
  (local.set $pi (global.get $PAIR4E))
  (local.set $end (i32.add (local.get $pi) (i32.mul (i32.load offset=192 (global.get $H4E)) (i32.const 96))))
  ;; one pass a first pair, inside it one a second
  (loop $first
    (local.set $ci (i32.load offset=12 (local.get $pi)))
    (local.set $pj (local.get $pi))
    (loop $second
      (if (i32.ge_u (local.get $ci) (i32.const 2))
        (then (call $e_push2 (local.get $pi) (local.get $pj)))
        (else
          (if (local.get $ci)
            (then
              (if (i32.load offset=12 (local.get $pj))
                (then (call $e_push11 (local.get $pi) (local.get $pj)))
                (else (call $e_push10 (local.get $pi) (local.get $pj)))))
            (else (call $e_push00 (local.get $pi) (local.get $pj))))))
      ;; one pass a pair of functions of the first, inside it one of the second; f and g count four bytes each
      (local.set $acc (global.get $ACC4E))
      (local.set $f (i32.const 0))
      (loop $fill
        (local.set $m1 (i32.load offset=32 (i32.add (local.get $pi) (local.get $f))))
        (local.set $row (i32.add (global.get $TWO4E) (i32.mul (local.get $m1) (local.get $sp))))
        (local.set $gend
          (select
            (i32.add (local.get $f) (i32.const 4))
            (i32.shl (i32.load offset=28 (local.get $pj)) (i32.const 2))
            (i32.eq (local.get $pi) (local.get $pj))))
        (local.set $g (i32.const 0))
        (loop $place
          (local.set $v (f64.load (i32.add (local.get $acc) (i32.shl (local.get $g) (i32.const 1)))))
          (local.set $m2 (i32.load offset=32 (i32.add (local.get $pj) (local.get $g))))
          (f64.store (i32.add (local.get $row) (local.get $m2)) (local.get $v))
          (f64.store
            (i32.add (i32.add (global.get $TWO4E) (i32.mul (local.get $m2) (local.get $sp))) (local.get $m1))
            (local.get $v))
          (br_if $place (i32.lt_u (local.tee $g (i32.add (local.get $g) (i32.const 4))) (local.get $gend))))
        (local.set $acc (i32.add (local.get $acc) (i32.shl (i32.load offset=28 (local.get $pj)) (i32.const 3))))
        (br_if $fill
          (i32.lt_u
            (local.tee $f (i32.add (local.get $f) (i32.const 4)))
            (i32.shl (i32.load offset=28 (local.get $pi)) (i32.const 2)))))
      (br_if $second (i32.lt_u (local.tee $pj (i32.add (local.get $pj) (i32.const 96))) (local.get $end))))
    (br_if $first (i32.lt_u (local.tee $pi (i32.add (local.get $pi) (i32.const 96))) (local.get $end)))))

;; $e_lay_mean(): the mean field's matrix over the pairs: the repulsion less half the exchange, and twice that where
;; the second pair is of two functions (EXACT.md B6; referee `Exact4::lay_mean`).
;; Reads $TWO4E, $TRI4E. Writes $MEAN4E, np rows of sp; a place past the last pair is 0.
;; Must not break: (ij|kl) - 1/4 ((ik|jl) + (il|jk)), the sum in the bracket in that order. (il|jk) is read as
;; (jk|il), its own bits: $e_lay_push lays both.
(func $e_lay_mean
  (local $n i32) (local $sp i32) (local $i i32) (local $j i32) (local $k i32) (local $l i32) (local $ti i32)
  (local $tj i32) (local $a i32) (local $o i32) (local $ik i32) (local $jk i32) (local $v f64)
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 2)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $a (global.get $TWO4E))
  (local.set $o (global.get $MEAN4E))
  ;; one pass a first function i, a second j, a third k and a fourth l; each counts four bytes
  (loop $first
    (local.set $ti (i32.add (global.get $TRI4E) (i32.shl (local.get $i) (i32.const 4))))
    (local.set $j (i32.const 0))
    (loop $second
      (local.set $tj (i32.add (global.get $TRI4E) (i32.shl (local.get $j) (i32.const 4))))
      (local.set $k (i32.const 0))
      (loop $third
        ;; the rows ik and jk of the repulsion
        (local.set $ik
          (i32.add (global.get $TWO4E)
            (i32.mul (i32.load (i32.add (local.get $ti) (local.get $k))) (local.get $sp))))
        (local.set $jk
          (i32.add (global.get $TWO4E)
            (i32.mul (i32.load (i32.add (local.get $tj) (local.get $k))) (local.get $sp))))
        (local.set $l (i32.const 0))
        (loop $fourth
          (local.set $v
            (f64.sub
              (f64.load (local.get $a))
              (f64.mul (f64.const 0.25)
                (f64.add
                  (f64.load
                    (i32.add (local.get $ik)
                      (i32.shl (i32.load (i32.add (local.get $tj) (local.get $l))) (i32.const 3))))
                  (f64.load
                    (i32.add (local.get $jk)
                      (i32.shl (i32.load (i32.add (local.get $ti) (local.get $l))) (i32.const 3))))))))
          (f64.store (local.get $o) (f64.add (local.get $v) (local.get $v)))
          (local.set $a (i32.add (local.get $a) (i32.const 8)))
          (local.set $o (i32.add (local.get $o) (i32.const 8)))
          (br_if $fourth (i32.le_u (local.tee $l (i32.add (local.get $l) (i32.const 4))) (local.get $k))))
        ;; the last had k and l the same function: once, not twice
        (f64.store (i32.sub (local.get $o) (i32.const 8)) (local.get $v))
        (br_if $third (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (local.get $n))))
      ;; an odd count of pairs leaves a place at the row's end
      (if (i32.and (i32.load offset=176 (global.get $H4E)) (i32.const 1))
        (then
          (f64.store (local.get $o) (f64.const 0.0))
          (local.set $a (i32.add (local.get $a) (i32.const 8)))
          (local.set $o (i32.add (local.get $o) (i32.const 8)))))
      (br_if $second (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 4))) (local.get $i))))
    (br_if $first (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 4))) (local.get $n)))))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B6: the orbitals

;; $e_jacobi(a, c, n, st, least): Jacobi's rotations of a symmetric matrix, the rows of c turned with it (EXACT.md B6
;; and B7; referee `jacobi`).
;;   a, c: n rows of st bytes each, st a multiple of 16. n: 1 to 10. least: the turns end when the squares off the
;;   diagonal sum to this or less; they end after 30 in any case.
;; Reads and writes a and c.
;; Must not break: the pairs (p, q) row by row; a pair whose member is 0 is passed over; t = 2 b over d plus or minus
;; the root; the diagonal by t b, the pair's own member 0; the two columns copied from the two rows.
(func $e_jacobi (param $a i32) (param $c i32) (param $n i32) (param $st i32) (param $least f64)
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

;; $e_turn(src, c, out, upto): a packed symmetric matrix turned, out = c m c^T (EXACT.md B6; referee `turn`).
;;   src: np f64. c: n rows of st f64, what each new function is made of. out: the packed result, its first upto
;;   numbers; it does not meet src. upto: 1 to np.
;; Reads n @168 and the bytes of st @172. Writes $SQ4E, $LINE4E and out.
;; Must not break: a row of c times the square, the square's rows in rising order from +0.0; then that row's product
;; with each row of c up to its own, two lanes along it, added at the end.
(func $e_turn (param $src i32) (param $c i32) (param $out i32) (param $upto i32)
  (local $n i32) (local $st i32) (local $end i32) (local $i i32) (local $j i32) (local $o i32) (local $m i32)
  (local $b i32) (local $k i32) (local $cp i32) (local $cq i32) (local $x v128) (local $v f64)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128)
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (local.set $end (i32.add (local.get $out) (i32.shl (local.get $upto) (i32.const 3))))
  ;; the square, both ways round; a row's last place is 0 where n is odd. i and j count eight bytes
  (local.set $o (global.get $SQ4E))
  (loop $row
    (f64.store (i32.sub (i32.add (local.get $o) (local.get $st)) (i32.const 8)) (f64.const 0.0))
    (local.set $j (i32.const 0))
    (local.set $m (i32.add (global.get $SQ4E) (local.get $i)))
    (loop $member
      (local.set $v (f64.load (local.get $src)))
      (f64.store (i32.add (local.get $o) (local.get $j)) (local.get $v))
      (f64.store (local.get $m) (local.get $v))
      (local.set $src (i32.add (local.get $src) (i32.const 8)))
      (local.set $m (i32.add (local.get $m) (local.get $st)))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $i))))
    (local.set $o (i32.add (local.get $o) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
  (local.set $cp (local.get $c))
  ;; one pass a new function
  (loop $new
    (local.set $b (i32.const 0))
    (if (i32.ge_u (local.get $st) (i32.const 64))
      (then
        ;; eight columns a pass; the last eight end with the row, over some of those before them
        (loop $eight
          (local.set $o
            (select
              (local.get $b)
              (i32.sub (local.get $st) (i32.const 64))
              (i32.lt_u (local.get $b) (i32.sub (local.get $st) (i32.const 64)))))
          (local.set $m (i32.add (global.get $SQ4E) (local.get $o)))
          (local.set $s0 (v128.const i64x2 0 0))
          (local.set $s1 (v128.const i64x2 0 0))
          (local.set $s2 (v128.const i64x2 0 0))
          (local.set $s3 (v128.const i64x2 0 0))
          (local.set $k (i32.const 0))
          (loop $each
            (local.set $x (v128.load64_splat (i32.add (local.get $cp) (local.get $k))))
            (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $m)))))
            (local.set $s1
              (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $m)))))
            (local.set $s2
              (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $m)))))
            (local.set $s3
              (f64x2.add (local.get $s3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $m)))))
            (local.set $m (i32.add (local.get $m) (local.get $st)))
            (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))
          (local.set $o (i32.add (global.get $LINE4E) (local.get $o)))
          (v128.store offset=0 (local.get $o) (local.get $s0))
          (v128.store offset=16 (local.get $o) (local.get $s1))
          (v128.store offset=32 (local.get $o) (local.get $s2))
          (v128.store offset=48 (local.get $o) (local.get $s3))
          (br_if $eight (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 64))) (local.get $st)))))
      (else
        ;; two columns a pass
        (loop $two
          (local.set $m (i32.add (global.get $SQ4E) (local.get $b)))
          (local.set $s0 (v128.const i64x2 0 0))
          (local.set $k (i32.const 0))
          (loop $each
            (local.set $s0
              (f64x2.add (local.get $s0)
                (f64x2.mul (v128.load64_splat (i32.add (local.get $cp) (local.get $k))) (v128.load (local.get $m)))))
            (local.set $m (i32.add (local.get $m) (local.get $st)))
            (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))
          (v128.store (i32.add (global.get $LINE4E) (local.get $b)) (local.get $s0))
          (br_if $two (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 16))) (local.get $st))))))
    ;; one pass a function up to this one, inside it one two places of the two rows
    (local.set $cq (local.get $c))
    (loop $with
      (local.set $s0 (v128.const i64x2 0 0))
      (local.set $k (i32.const 0))
      (loop $along
        (local.set $s0
          (f64x2.add (local.get $s0)
            (f64x2.mul
              (v128.load (i32.add (global.get $LINE4E) (local.get $k)))
              (v128.load (i32.add (local.get $cq) (local.get $k))))))
        (br_if $along (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $st))))
      (f64.store (local.get $out)
        (f64.add (f64x2.extract_lane 0 (local.get $s0)) (f64x2.extract_lane 1 (local.get $s0))))
      (local.set $out (i32.add (local.get $out) (i32.const 8)))
      (br_if $with
        (i32.and
          (i32.le_u (local.tee $cq (i32.add (local.get $cq) (local.get $st))) (local.get $cp))
          (i32.lt_u (local.get $out) (local.get $end)))))
    (local.set $cp (i32.add (local.get $cp) (local.get $st)))
    (br_if $new (i32.lt_u (local.get $out) (local.get $end)))))

;; $e_lay_orbitals() -> i32: the orbitals, stage 4 (EXACT.md B6; referee `Exact4::lay_orbitals`). Cholesky's factor
;; of the overlap; the nuclei's own electrons on their own functions; three sweeps of the mean field, each one turned
;; to its states by Jacobi's rotations, the lowest first; each orbital's largest member made positive.
;; Result: 1, or 0 where a pivot of the overlap is under 1e-8.
;; Reads $ONE4E, $MEAN4E, $SHL4E, $NUC4E. Writes $ORB4E, $LOW4E, $VEC4E, $FOCK4E, $TRN4E, $EIG4E and the bytes of
;; stage 4 @144.
;; Must not break: the pivots inverted in the factor; the densities pair by pair, 2 in each orbital that both spins
;; fill and 1 in each that one fills; the order of equal states kept; the first of equal members taken for the sign.
(func $e_lay_orbitals (result i32)
  (local $n i32) (local $st i32) (local $sp i32) (local $na i32) (local $nb i32) (local $i i32) (local $j i32)
  (local $k i32) (local $li i32) (local $lj i32) (local $ci i32) (local $one i32) (local $o i32) (local $p i32)
  (local $q i32) (local $end i32) (local $sweep i32) (local $best i32) (local $s f64) (local $v f64) (local $r f64)
  (local $x v128) (local $y v128)
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $na (i32.mul (i32.load offset=184 (global.get $H4E)) (local.get $st)))
  (local.set $nb (i32.mul (i32.load offset=188 (global.get $H4E)) (local.get $st)))
  (local.set $end (i32.mul (i32.load offset=168 (global.get $H4E)) (local.get $st)))
  (call $e_zero (global.get $ORB4E) (local.get $end))
  ;; the factor l of the overlap, l l^T, its pivots inverted; the rows of $ORB4E are the rows of l's inverse. One pass
  ;; a row; i, j and k count eight bytes
  (local.set $one (global.get $ONE4E))
  (local.set $li (global.get $LOW4E))
  (local.set $ci (global.get $ORB4E))
  (loop $row
    (local.set $lj (global.get $LOW4E))
    (local.set $j (i32.const 0))
    ;; one pass a member of the row, the pivot last: what the rows before it leave
    (loop $member
      (local.set $s (f64.load (local.get $one)))
      (local.set $one (i32.add (local.get $one) (i32.const 8)))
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
    (if (i32.eqz (f64.ge (local.get $s) (f64.const 0x1.5798ee2308c3ap-27))) (then (return (i32.const 0))))
    (local.set $r (f64.div (f64.const 1.0) (f64.sqrt (local.get $s))))
    (f64.store (i32.add (local.get $li) (local.get $i)) (local.get $r))
    (f64.store (i32.add (local.get $ci) (local.get $i)) (f64.const 1.0))
    ;; less each row before it times the factor's member, then times the pivot
    (if (local.get $i)
      (then
        (local.set $o (global.get $ORB4E))
        (local.set $k (i32.const 0))
        (loop $less
          (local.set $x (v128.load64_splat (i32.add (local.get $li) (local.get $k))))
          (local.set $j (i32.const 0))
          (loop $wide
            (v128.store (i32.add (local.get $ci) (local.get $j))
              (f64x2.sub (v128.load (i32.add (local.get $ci) (local.get $j)))
                (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $o) (local.get $j))))))
            (br_if $wide (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $st))))
          (local.set $o (i32.add (local.get $o) (local.get $st)))
          (br_if $less (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $i))))))
    (local.set $x (f64x2.splat (local.get $r)))
    (local.set $j (i32.const 0))
    (loop $wide
      (v128.store (i32.add (local.get $ci) (local.get $j))
        (f64x2.mul (v128.load (i32.add (local.get $ci) (local.get $j))) (local.get $x)))
      (br_if $wide (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $st))))
    (local.set $li (i32.add (local.get $li) (local.get $st)))
    (local.set $ci (i32.add (local.get $ci) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
  ;; the first density: a shell's electrons, 2 at the most in an s function, those past 2 shared by three p
  (call $e_zero (global.get $VEC4E) (i32.const 448))
  (local.set $o (global.get $SHL4E))
  (local.set $i (i32.add (local.get $o) (i32.shl (i32.load offset=164 (global.get $H4E)) (i32.const 4))))
  ;; one pass a shell
  (loop $shell
    (local.set $j
      (i32.sub (i32.load offset=24 (i32.load offset=0 (local.get $o)))
        (i32.shl (i32.load offset=4 (local.get $o)) (i32.const 1))))
    (local.set $k (i32.load offset=8 (local.get $o)))
    (f64.store
      (i32.add (global.get $VEC4E) (i32.shl (call $e_tri (local.get $k) (local.get $k)) (i32.const 3)))
      (select
        (f64.const 2.0)
        (f64.convert_i32_u (local.get $j))
        (i32.gt_u (local.get $j) (i32.const 2))))
    (if (i32.and (i32.load offset=4 (local.get $o)) (i32.gt_u (local.get $j) (i32.const 2)))
      (then
        (local.set $v (f64.mul (f64.convert_i32_u (i32.sub (local.get $j) (i32.const 2))) (global.get $e_I3)))
        (f64.store
          (i32.add (global.get $VEC4E)
            (i32.shl
              (call $e_tri (i32.add (local.get $k) (i32.const 1)) (i32.add (local.get $k) (i32.const 1)))
              (i32.const 3)))
          (local.get $v))
        (f64.store
          (i32.add (global.get $VEC4E)
            (i32.shl
              (call $e_tri (i32.add (local.get $k) (i32.const 2)) (i32.add (local.get $k) (i32.const 2)))
              (i32.const 3)))
          (local.get $v))
        (f64.store
          (i32.add (global.get $VEC4E)
            (i32.shl
              (call $e_tri (i32.add (local.get $k) (i32.const 3)) (i32.add (local.get $k) (i32.const 3)))
              (i32.const 3)))
          (local.get $v))))
    (br_if $shell (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $i))))
  ;; one pass a sweep of the mean field
  (loop $sweep
    (if (local.get $sweep)
      (then
        ;; the density of the lowest orbitals, one pass a pair of functions; p runs down the orbitals
        (local.set $o (global.get $VEC4E))
        (local.set $i (i32.const 0))
        (loop $row
          (local.set $j (i32.const 0))
          (loop $member
            (local.set $s (f64.const 0.0))
            (local.set $p (i32.const 0))
            (loop $orbital
              (local.set $k (i32.add (global.get $ORB4E) (local.get $p)))
              (local.set $v
                (f64.mul
                  (f64.load (i32.add (local.get $k) (local.get $i)))
                  (f64.load (i32.add (local.get $k) (local.get $j)))))
              (if (i32.lt_u (local.get $p) (local.get $nb))
                (then (local.set $v (f64.add (local.get $v) (local.get $v)))))
              (local.set $s (f64.add (local.get $s) (local.get $v)))
              (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (local.get $st))) (local.get $na))))
            (f64.store (local.get $o) (local.get $s))
            (local.set $o (i32.add (local.get $o) (i32.const 8)))
            (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $i))))
          (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))))
    ;; the mean field, one pass a pair: kinetic energy, attraction, then the pair's row times the density
    (local.set $one (i32.add (global.get $ONE4E) (local.get $sp)))
    (local.set $o (global.get $MEAN4E))
    (local.set $i (i32.const 0))
    (loop $pair
      (local.set $x (v128.const i64x2 0 0))
      (local.set $k (i32.const 0))
      (loop $along
        (local.set $x
          (f64x2.add (local.get $x)
            (f64x2.mul
              (v128.load (i32.add (local.get $o) (local.get $k)))
              (v128.load (i32.add (global.get $VEC4E) (local.get $k))))))
        (br_if $along (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $sp))))
      (f64.store (i32.add (global.get $FOCK4E) (i32.shl (local.get $i) (i32.const 3)))
        (f64.add
          (f64.add (f64.load (local.get $one)) (f64.load (i32.add (local.get $one) (local.get $sp))))
          (f64.add (f64x2.extract_lane 0 (local.get $x)) (f64x2.extract_lane 1 (local.get $x)))))
      (local.set $one (i32.add (local.get $one) (i32.const 8)))
      (local.set $o (i32.add (local.get $o) (local.get $sp)))
      (br_if $pair
        (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (i32.load offset=176 (global.get $H4E)))))
    ;; over the orbitals that stand, then turned to its own states
    (call $e_turn (global.get $FOCK4E) (global.get $ORB4E) (global.get $TRN4E)
      (i32.load offset=176 (global.get $H4E)))
    (local.set $o (global.get $TRN4E))
    (local.set $p (global.get $EIG4E))
    (local.set $i (i32.const 0))
    (loop $row
      (f64.store (i32.sub (i32.add (local.get $p) (local.get $st)) (i32.const 8)) (f64.const 0.0))
      (local.set $q (i32.add (global.get $EIG4E) (local.get $i)))
      (local.set $j (i32.const 0))
      (loop $member
        (local.set $v (f64.load (local.get $o)))
        (f64.store (i32.add (local.get $p) (local.get $j)) (local.get $v))
        (f64.store (local.get $q) (local.get $v))
        (local.set $o (i32.add (local.get $o) (i32.const 8)))
        (local.set $q (i32.add (local.get $q) (local.get $st)))
        (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $i))))
      (local.set $p (i32.add (local.get $p) (local.get $st)))
      (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
    (call $e_jacobi (global.get $EIG4E) (global.get $ORB4E) (i32.load offset=168 (global.get $H4E)) (local.get $st)
      (f64.const 0x1p-44))
    ;; the lowest first: one pass a place, the best of the rows from there on brought up past those between. A row's
    ;; own member stands st + 8 bytes from the one before it
    (local.set $lj (i32.add (local.get $st) (i32.const 8)))
    (local.set $i (i32.const 0))
    (local.set $ci (global.get $EIG4E))
    (loop $place
      (local.set $best (local.get $ci))
      (local.set $o (local.get $ci))
      (local.set $j (local.get $i))
      (loop $look
        (if (f64.lt (f64.load (local.get $o)) (f64.load (local.get $best))) (then (local.set $best (local.get $o))))
        (local.set $o (i32.add (local.get $o) (local.get $lj)))
        (br_if $look (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $n))))
      (if (i32.gt_u (local.get $best) (local.get $ci))
        (then
          ;; the two orbitals' rows: as many st from the first as the members are places from it
          (local.set $p
            (i32.add (global.get $ORB4E)
              (i32.mul (i32.div_u (i32.sub (local.get $best) (global.get $EIG4E)) (local.get $lj)) (local.get $st))))
          (loop $up
            (local.set $o (i32.sub (local.get $best) (local.get $lj)))
            (local.set $v (f64.load (local.get $best)))
            (f64.store (local.get $best) (f64.load (local.get $o)))
            (f64.store (local.get $o) (local.get $v))
            (local.set $q (i32.sub (local.get $p) (local.get $st)))
            (local.set $k (i32.const 0))
            (loop $wide
              (local.set $x (v128.load (i32.add (local.get $p) (local.get $k))))
              (local.set $y (v128.load (i32.add (local.get $q) (local.get $k))))
              (v128.store (i32.add (local.get $p) (local.get $k)) (local.get $y))
              (v128.store (i32.add (local.get $q) (local.get $k)) (local.get $x))
              (br_if $wide (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $st))))
            (local.set $p (local.get $q))
            (br_if $up (i32.gt_u (local.tee $best (local.get $o)) (local.get $ci))))))
      (local.set $ci (i32.add (local.get $ci) (local.get $lj)))
      (br_if $place (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 8))) (local.get $n))))
    (br_if $sweep (i32.lt_u (local.tee $sweep (i32.add (local.get $sweep) (i32.const 1))) (i32.const 3))))
  ;; one pass an orbital: its largest member, the first where two are equal, is positive
  (local.set $p (global.get $ORB4E))
  (local.set $end (i32.add (local.get $p) (local.get $end)))
  (loop $orbital
    (local.set $best (local.get $p))
    (local.set $k (i32.const 0))
    (loop $look
      (local.set $o (i32.add (local.get $p) (local.get $k)))
      (if (f64.gt (f64.abs (f64.load (local.get $o))) (f64.abs (f64.load (local.get $best))))
        (then (local.set $best (local.get $o))))
      (br_if $look (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))
    (if (f64.lt (f64.load (local.get $best)) (f64.const 0.0))
      (then
        (local.set $k (i32.const 0))
        (loop $member
          (local.set $o (i32.add (local.get $p) (local.get $k)))
          (f64.store (local.get $o) (f64.neg (f64.load (local.get $o))))
          (br_if $member (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $n))))))
    (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (local.get $st))) (local.get $end))))
  (i32.store offset=144 (global.get $H4E) (i32.sub (local.get $end) (global.get $ORB4E)))  ;; the bytes of stage 4
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B7: the integrals over the orbitals, the strings and the matrices of one spin

;; $e_blend(y, c, list, m): one row made of n others, y = the sum over k of c[k] times row list[k] of m (referee `add`
;; and `rows` inside `Exact4::lay_over`).
;;   y: a row of sp f64, written whole; it meets none of the others. c: n f64. list: n i32. m: rows of sp f64.
;; Reads n @168 and the bytes of sp @180.
;; Must not break: k rises, from +0.0.
(func $e_blend (param $y i32) (param $c i32) (param $list i32) (param $m i32)
  (local $n i32) (local $sp i32) (local $b i32) (local $o i32) (local $k i32) (local $r i32) (local $x v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local $s6 v128)
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 2)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (if (i32.ge_u (local.get $sp) (i32.const 112))
    (then
      ;; fourteen numbers a pass, the last fourteen at the row's end, over some of those before them; k counts the
      ;; four bytes of a place in the list
      (loop $fourteen
        (local.set $o
          (select
            (local.get $b)
            (i32.sub (local.get $sp) (i32.const 112))
            (i32.lt_u (local.get $b) (i32.sub (local.get $sp) (i32.const 112)))))
        (local.set $s0 (v128.const i64x2 0 0))
        (local.set $s1 (v128.const i64x2 0 0))
        (local.set $s2 (v128.const i64x2 0 0))
        (local.set $s3 (v128.const i64x2 0 0))
        (local.set $s4 (v128.const i64x2 0 0))
        (local.set $s5 (v128.const i64x2 0 0))
        (local.set $s6 (v128.const i64x2 0 0))
        (local.set $k (i32.const 0))
        (loop $each
          (local.set $r
            (i32.add (i32.add (local.get $m) (local.get $o))
              (i32.mul (i32.load (i32.add (local.get $list) (local.get $k))) (local.get $sp))))
          (local.set $x (v128.load64_splat (i32.add (local.get $c) (i32.shl (local.get $k) (i32.const 1)))))
          (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $r)))))
          (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $r)))))
          (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $r)))))
          (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $r)))))
          (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $r)))))
          (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $r)))))
          (local.set $s6 (f64x2.add (local.get $s6) (f64x2.mul (local.get $x) (v128.load offset=96 (local.get $r)))))
          (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (local.get $n))))
        (local.set $o (i32.add (local.get $y) (local.get $o)))
        (v128.store offset=0 (local.get $o) (local.get $s0))
        (v128.store offset=16 (local.get $o) (local.get $s1))
        (v128.store offset=32 (local.get $o) (local.get $s2))
        (v128.store offset=48 (local.get $o) (local.get $s3))
        (v128.store offset=64 (local.get $o) (local.get $s4))
        (v128.store offset=80 (local.get $o) (local.get $s5))
        (v128.store offset=96 (local.get $o) (local.get $s6))
        (br_if $fourteen (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 112))) (local.get $sp)))))
    (else
      ;; two numbers a pass
      (loop $two
        (local.set $s0 (v128.const i64x2 0 0))
        (local.set $k (i32.const 0))
        (loop $each
          (local.set $s0
            (f64x2.add (local.get $s0)
              (f64x2.mul
                (v128.load64_splat (i32.add (local.get $c) (i32.shl (local.get $k) (i32.const 1))))
                (v128.load
                  (i32.add (i32.add (local.get $m) (local.get $b))
                    (i32.mul (i32.load (i32.add (local.get $list) (local.get $k))) (local.get $sp)))))))
          (br_if $each (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 4))) (local.get $n))))
        (v128.store (i32.add (local.get $y) (local.get $b)) (local.get $s0))
        (br_if $two (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 16))) (local.get $sp)))))))

;; $e_lay_over(): the integrals over the orbitals, stage 5 (EXACT.md B7; referee `Exact4::lay_over`). The first pair
;; turns first, every second pair at once; then the second, no later than the first, and its mirror.
;; Reads $ONE4E, $TWO4E, $ORB4E. Writes $VEC4E, $FAR4E, $HALF4E, $OVER4E and the bytes of stage 5 @148.
;; Must not break: the one-electron number is kinetic energy plus attraction; the sums' orders of $e_blend and
;; $e_turn.
(func $e_lay_over
  (local $st i32) (local $sp i32) (local $np i32) (local $s i32) (local $y i32) (local $cp i32) (local $cq i32)
  (local $end i32) (local $a i32) (local $b i32) (local $o i32) (local $m i32)
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (local.set $np (i32.load offset=176 (global.get $H4E)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $o (i32.mul (i32.add (local.get $np) (i32.const 1)) (local.get $sp)))
  (i32.store offset=148 (global.get $H4E) (local.get $o))  ;; the bytes of stage 5
  (call $e_zero (global.get $OVER4E) (local.get $o))
  ;; the one-electron numbers, one pass two pairs
  (local.set $a (i32.add (global.get $ONE4E) (local.get $sp)))
  (loop $two
    (v128.store (i32.add (global.get $VEC4E) (local.get $b))
      (f64x2.add
        (v128.load (i32.add (local.get $a) (local.get $b)))
        (v128.load (i32.add (i32.add (local.get $a) (local.get $sp)) (local.get $b)))))
    (br_if $two (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 16))) (local.get $sp))))
  (call $e_turn (global.get $VEC4E) (global.get $ORB4E) (global.get $OVER4E) (local.get $np))
  ;; the first pair: one pass an orbital p
  (local.set $y (global.get $HALF4E))
  (local.set $cp (global.get $ORB4E))
  (local.set $end
    (i32.add (local.get $cp) (i32.mul (i32.load offset=168 (global.get $H4E)) (local.get $st))))
  (loop $orbital
    ;; one pass a function s: the rows (l s) of the repulsion, each times p's number at l
    (local.set $s (i32.const 0))
    (loop $function
      (call $e_blend
        (i32.add (global.get $FAR4E) (i32.mul (local.get $s) (local.get $sp)))
        (local.get $cp)
        (i32.add (global.get $TRI4E) (i32.shl (local.get $s) (i32.const 6)))
        (global.get $TWO4E))
      (br_if $function
        (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.load offset=168 (global.get $H4E)))))
    ;; one pass an orbital q up to p: those rows, each times q's number at s. They stand one after another, and the
    ;; sixteenth row of $TRI4E counts one after another too, from 120 on
    (local.set $cq (global.get $ORB4E))
    (loop $with
      (call $e_blend
        (local.get $y)
        (local.get $cq)
        (i32.add (global.get $TRI4E) (i32.const 960))
        (i32.sub (global.get $FAR4E) (i32.mul (local.get $sp) (i32.const 120))))
      (local.set $y (i32.add (local.get $y) (local.get $sp)))
      (br_if $with (i32.le_u (local.tee $cq (i32.add (local.get $cq) (local.get $st))) (local.get $cp))))
    (br_if $orbital (i32.lt_u (local.tee $cp (i32.add (local.get $cp) (local.get $st))) (local.get $end))))
  ;; the second pair: one pass a first pair a; then what stands before its diagonal goes to its column
  (local.set $a (i32.const 0))
  (local.set $o (i32.add (global.get $OVER4E) (local.get $sp)))
  (loop $pair
    (call $e_turn
      (i32.add (global.get $HALF4E) (i32.mul (local.get $a) (local.get $sp)))
      (global.get $ORB4E)
      (local.get $o)
      (i32.add (local.get $a) (i32.const 1)))
    (if (local.get $a)
      (then
        (local.set $b (i32.const 0))
        (local.set $m
          (i32.add (i32.add (global.get $OVER4E) (local.get $sp)) (i32.shl (local.get $a) (i32.const 3))))
        (loop $mirror
          (f64.store (local.get $m) (f64.load (i32.add (local.get $o) (i32.shl (local.get $b) (i32.const 3)))))
          (local.set $m (i32.add (local.get $m) (local.get $sp)))
          (br_if $mirror (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $a))))))
    (local.set $o (i32.add (local.get $o) (local.get $sp)))
    (br_if $pair (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $np)))))

;; $e_lay_masks(k, masks) -> i32: the strings of k electrons in n orbitals, a bit an orbital, in rising order
;; (EXACT.md B7; referee `Exact4::lay_moves`, its first half).
;;   k: 0 to n. masks: $MASKA4E or $MASKB4E.
;; Result: their count. Reads n @168. Writes masks, and in $PLACE4E each string's index at its mask.
(func $e_lay_masks (param $k i32) (param $masks i32) (result i32)
  (local $m i32) (local $end i32) (local $ns i32)
  (local.set $end (i32.shl (i32.const 1) (i32.load offset=168 (global.get $H4E))))
  ;; one pass a mask
  (loop $mask
    (if (i32.eq (i32.popcnt (local.get $m)) (local.get $k))
      (then
        (i32.store (i32.add (global.get $PLACE4E) (i32.shl (local.get $m) (i32.const 2))) (local.get $ns))
        (i32.store (i32.add (local.get $masks) (i32.shl (local.get $ns) (i32.const 2))) (local.get $m))
        (local.set $ns (i32.add (local.get $ns) (i32.const 1)))))
    (br_if $mask (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $end))))
  (local.get $ns))

;; $e_lay_moves(masks, ns, moves): every move of each string: the pairs p > q of orbitals, in rising order, of which
;; one is full and one empty (EXACT.md B7; referee `Exact4::lay_moves`, its second half).
;;   masks: ns strings. moves: $MOVEA4E or $MOVEB4E.
;; Reads n @168, np @176, nl @224, $PLACE4E. Writes moves, eight bytes each.
;; Must not break: the sign is -1 where an odd count of electrons stands between the two; the order of the pairs is
;; the order the pass adds in.
(func $e_lay_moves (param $masks i32) (param $ns i32) (param $moves i32)
  (local $n i32) (local $np i32) (local $zs i32) (local $end i32) (local $m i32) (local $p i32) (local $q i32)
  (local $pq i32) (local $to i32)
  (local.set $n (i32.load offset=168 (global.get $H4E)))
  (if (i32.lt_u (local.get $n) (i32.const 2)) (then (return)))
  (local.set $np (i32.load offset=176 (global.get $H4E)))
  (local.set $zs (i32.shl (i32.load offset=224 (global.get $H4E)) (i32.const 4)))
  (local.set $end (i32.add (local.get $masks) (i32.shl (local.get $ns) (i32.const 2))))
  ;; one pass a string, inside it one a higher orbital p and one a lower q; pq is the pair's place
  (loop $string
    (local.set $m (i32.load (local.get $masks)))
    (local.set $pq (i32.const 1))
    (local.set $p (i32.const 1))
    (loop $high
      (local.set $q (i32.const 0))
      (loop $low
        (if (i32.and
              (i32.xor (i32.shr_u (local.get $m) (local.get $p)) (i32.shr_u (local.get $m) (local.get $q)))
              (i32.const 1))
          (then
            (local.set $to
              (i32.load
                (i32.add (global.get $PLACE4E)
                  (i32.shl
                    (i32.xor (local.get $m)
                      (i32.or (i32.shl (i32.const 1) (local.get $p)) (i32.shl (i32.const 1) (local.get $q))))
                    (i32.const 2)))))
            (i32.store offset=0 (local.get $moves) (i32.mul (local.get $to) (local.get $zs)))
            (i32.store16 offset=4 (local.get $moves) (local.get $to))
            (i32.store16 offset=6 (local.get $moves)
              (i32.shl
                (i32.add (local.get $pq)
                  (i32.mul (local.get $np) (call $e_odd (local.get $m) (local.get $p) (local.get $q))))
                (i32.const 3)))
            (local.set $moves (i32.add (local.get $moves) (i32.const 8)))))
        (local.set $pq (i32.add (local.get $pq) (i32.const 1)))
        (br_if $low (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $p))))
      ;; past the pair (p, p)
      (local.set $pq (i32.add (local.get $pq) (i32.const 1)))
      (br_if $high (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $n))))
    (br_if $string (i32.lt_u (local.tee $masks (i32.add (local.get $masks) (i32.const 4))) (local.get $end)))))

;; $e_odd(m, p, q) -> i32: 1 where an odd count of the string's electrons stands between two orbitals, 0 else.
;;   m: the string's mask. p > q: the orbitals.
(func $e_odd (param $m i32) (param $p i32) (param $q i32) (result i32)
  (i32.and
    (i32.popcnt
      (i32.and (local.get $m)
        (i32.sub (i32.shl (i32.const 1) (local.get $p)) (i32.shl (i32.const 2) (local.get $q)))))
    (i32.const 1)))

;; $e_lay_strings(): the strings of both spins and their moves; then, for each pair of orbitals, the strings of the
;; second spin it joins, two by two (EXACT.md B7; referee `Exact4::lay_strings`). All are a function of three counts,
;; so a solve with the same counts keeps them.
;; Reads n @168, np @176, the electrons @184 @188. Writes @196 to @236 of $H4E, $PLACE4E, $MASKA4E, $MASKB4E,
;; $MOVEA4E, $MOVEB4E, $PQ4E, $SIDE4E.
;; Must not break: the pairs in rising order, and a pair's strings in rising order of the lower one.
(func $e_lay_strings
  (local $n i32) (local $na i32) (local $nb i32) (local $nbs i32) (local $nl i32) (local $p i32) (local $q i32)
  (local $k i32) (local $e i32) (local $i i32) (local $j i32) (local $m i32) (local $pq i32)
  (local.set $n (i32.load offset=168 (global.get $H4E)))
  (local.set $na (i32.load offset=184 (global.get $H4E)))
  (local.set $nb (i32.load offset=188 (global.get $H4E)))
  (if (i32.and
        (i32.and
          (i32.eq (i32.load offset=196 (global.get $H4E)) (local.get $n))
          (i32.eq (i32.load offset=200 (global.get $H4E)) (local.get $na)))
        (i32.eq (i32.load offset=204 (global.get $H4E)) (local.get $nb)))
    (then (return)))
  (i32.store offset=196 (global.get $H4E) (local.get $n))
  (i32.store offset=200 (global.get $H4E) (local.get $na))
  (i32.store offset=204 (global.get $H4E) (local.get $nb))
  (i32.store offset=208 (global.get $H4E) (call $e_lay_masks (local.get $na) (global.get $MASKA4E)))  ;; nas
  (local.set $nbs (call $e_lay_masks (local.get $nb) (global.get $MASKB4E)))
  (i32.store offset=216 (global.get $H4E) (local.get $nbs))  ;; nbs
  ;; a string's moves: a full orbital and an empty one
  (i32.store offset=212 (global.get $H4E) (i32.mul (local.get $na) (i32.sub (local.get $n) (local.get $na))))
  (i32.store offset=220 (global.get $H4E) (i32.mul (local.get $nb) (i32.sub (local.get $n) (local.get $nb))))
  ;; the bytes of nas and of nbs numbers, each count rounded up to even
  (i32.store offset=232 (global.get $H4E)
    (i32.shl
      (i32.and (i32.add (i32.load offset=208 (global.get $H4E)) (i32.const 1)) (i32.const -2))
      (i32.const 3)))
  (i32.store offset=236 (global.get $H4E)
    (i32.shl (i32.and (i32.add (local.get $nbs) (i32.const 1)) (i32.const -2)) (i32.const 3)))
  ;; the strings a pair joins two by two: the moves of all, over the ordered pairs of orbitals
  (if (i32.gt_u (local.get $n) (i32.const 1))
    (then
      (local.set $nl
        (i32.div_u
          (i32.mul (local.get $nbs) (i32.load offset=220 (global.get $H4E)))
          (i32.mul (local.get $n) (i32.sub (local.get $n) (i32.const 1)))))))
  (i32.store offset=224 (global.get $H4E) (local.get $nl))
  (call $e_lay_moves (global.get $MASKA4E) (i32.load offset=208 (global.get $H4E)) (global.get $MOVEA4E))
  (call $e_lay_moves (global.get $MASKB4E) (local.get $nbs) (global.get $MOVEB4E))
  (i32.store offset=228 (global.get $H4E) (i32.const 0))  ;; one orbital has no pair
  (if (i32.lt_u (local.get $n) (i32.const 2)) (then (return)))
  ;; one pass a pair p > q, inside it one a string of the second spin; k counts the pairs, and their entries follow
  ;; one another
  (local.set $e (global.get $SIDE4E))
  (local.set $pq (i32.const 1))
  (local.set $p (i32.const 1))
  (loop $high
    (local.set $q (i32.const 0))
    (loop $low
      (i32.store (i32.add (global.get $PQ4E) (i32.shl (local.get $k) (i32.const 2))) (local.get $pq))
      (local.set $i (i32.const 0))
      (loop $string
        (local.set $m (i32.load (i32.add (global.get $MASKB4E) (i32.shl (local.get $i) (i32.const 2)))))
        (if (i32.and
              (i32.xor (i32.shr_u (local.get $m) (local.get $p)) (i32.shr_u (local.get $m) (local.get $q)))
              (i32.const 1))
          (then
            (local.set $j
              (i32.load
                (i32.add (global.get $PLACE4E)
                  (i32.shl
                    (i32.xor (local.get $m)
                      (i32.or (i32.shl (i32.const 1) (local.get $p)) (i32.shl (i32.const 1) (local.get $q))))
                    (i32.const 2)))))
            (if (i32.gt_u (local.get $j) (local.get $i))
              (then
                (i32.store offset=0 (local.get $e) (i32.shl (local.get $i) (i32.const 3)))
                (i32.store offset=4 (local.get $e) (i32.shl (local.get $j) (i32.const 3)))
                (f64.store offset=8 (local.get $e)
                  (select
                    (f64.const -1.0)
                    (f64.const 1.0)
                    (call $e_odd (local.get $m) (local.get $p) (local.get $q))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))))
        (br_if $string (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $nbs))))
      (local.set $k (i32.add (local.get $k) (i32.const 1)))
      (local.set $pq (i32.add (local.get $pq) (i32.const 1)))
      (br_if $low (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $p))))
    (local.set $pq (i32.add (local.get $pq) (i32.const 1)))
    (br_if $high (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $n))))
  (i32.store offset=228 (global.get $H4E) (local.get $k)))  ;; the pairs p > q

;; $e_lay_field(v, masks, ns): the field of a string's own electrons on each pair of orbitals: the sum over its
;; orbitals r of (rr|pq) (EXACT.md B7; referee `Exact4::lay_field`).
;;   v: ns rows of sp f64, $FA4E or $FB4E. masks: the strings. Reads $OVER4E.
;; Must not break: r rises, from +0.0.
(func $e_lay_field (param $v i32) (param $masks i32) (param $ns i32)
  (local $sp i32) (local $end i32) (local $m i32) (local $r i32) (local $o i32) (local $k i32)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $end (i32.add (local.get $masks) (i32.shl (local.get $ns) (i32.const 2))))
  ;; one pass a string
  (loop $string
    (call $e_zero (local.get $v) (local.get $sp))
    (local.set $m (i32.load (local.get $masks)))
    (if (local.get $m)
      (then
        ;; one pass an electron: its orbital is the lowest bit that is left
        (loop $electron
          (local.set $r (i32.ctz (local.get $m)))
          (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
          (local.set $o
            (i32.add (global.get $OVER4E)
              (i32.mul (i32.add (call $e_tri (local.get $r) (local.get $r)) (i32.const 1)) (local.get $sp))))
          (local.set $k (i32.const 0))
          (loop $wide
            (v128.store (i32.add (local.get $v) (local.get $k))
              (f64x2.add
                (v128.load (i32.add (local.get $v) (local.get $k)))
                (v128.load (i32.add (local.get $o) (local.get $k)))))
            (br_if $wide (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $sp))))
          (br_if $electron (local.get $m)))))
    (local.set $v (i32.add (local.get $v) (local.get $sp)))
    (br_if $string (i32.lt_u (local.tee $masks (i32.add (local.get $masks) (i32.const 4))) (local.get $end)))))

;; $e_lay_halves(): what the two spins' own matrices take from the integrals (EXACT.md B7; referee
;; `Exact4::lay_own`): h'_pq = h_pq - 1/2 sum_r (pr|rq), and half of every repulsion with either sign.
;; Reads $OVER4E, $TRI4E. Writes $TRN4E: h' by pair. Writes $Z4E: a row of 3 np f64 a pair rs: (rs|pq) / 2 by pq,
;; the same with the sign turned, the same as the first. A move's pair, np more where its sign is -1, is a place in
;; such a row; from np on in it the row serves a first move of sign -1.
;; Must not break: r rises, from +0.0. A half rounds the same with either sign.
(func $e_lay_halves
  (local $n i32) (local $np i32) (local $sp i32) (local $p i32) (local $q i32) (local $r i32) (local $k i32)
  (local $o i32) (local $t i32) (local $tp i32) (local $tq i32) (local $x f64)
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 2)))
  (local.set $np (i32.shl (i32.load offset=176 (global.get $H4E)) (i32.const 3)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  ;; h': one pass a pair p >= q, inside it one an orbital r; p, q and r count four bytes, k eight a pair
  (loop $first
    (local.set $tp (i32.add (global.get $TRI4E) (i32.shl (local.get $p) (i32.const 4))))
    (local.set $q (i32.const 0))
    (loop $second
      (local.set $tq (i32.add (global.get $TRI4E) (i32.shl (local.get $q) (i32.const 4))))
      (local.set $x (f64.const 0.0))
      (local.set $r (i32.const 0))
      (loop $third
        (local.set $x
          (f64.add (local.get $x)
            (f64.load
              (i32.add
                (i32.add (i32.add (global.get $OVER4E) (local.get $sp))
                  (i32.mul (i32.load (i32.add (local.get $tp) (local.get $r))) (local.get $sp)))
                (i32.shl (i32.load (i32.add (local.get $tq) (local.get $r))) (i32.const 3))))))
        (br_if $third (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 4))) (local.get $n))))
      (f64.store (i32.add (global.get $TRN4E) (local.get $k))
        (f64.sub (f64.load (i32.add (global.get $OVER4E) (local.get $k))) (f64.mul (f64.const 0.5) (local.get $x))))
      (local.set $k (i32.add (local.get $k) (i32.const 8)))
      (br_if $second (i32.le_u (local.tee $q (i32.add (local.get $q) (i32.const 4))) (local.get $p))))
    (br_if $first (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 4))) (local.get $n))))
  ;; the halves: one pass a pair rs, inside it one a pair pq
  (local.set $o (i32.add (global.get $OVER4E) (local.get $sp)))
  (local.set $t (global.get $Z4E))
  (local.set $p (i32.const 0))
  (loop $row
    (local.set $k (i32.const 0))
    (loop $pair
      (local.set $x (f64.mul (f64.const 0.5) (f64.load (i32.add (local.get $o) (local.get $k)))))
      (f64.store (local.get $t) (local.get $x))
      (local.set $q (i32.add (local.get $t) (local.get $np)))
      (f64.store (local.get $q) (f64.neg (local.get $x)))
      (f64.store (i32.add (local.get $q) (local.get $np)) (local.get $x))
      (local.set $t (i32.add (local.get $t) (i32.const 8)))
      (br_if $pair (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $np))))
    (local.set $t (i32.add (local.get $t) (i32.shl (local.get $np) (i32.const 1))))
    (local.set $o (i32.add (local.get $o) (local.get $sp)))
    (br_if $row (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $np)))))

;; $e_lay_signed(): a row a pair pq of $PQ4E: (pq|rs) by rs, then the same with the sign turned (EXACT.md B7; referee
;; `Exact4::pass_both`, where it takes the two signs). A move's pair, np more where its sign is -1, is a place in it.
;; Reads $PQ4E, $OVER4E. Writes $SG4E.
(func $e_lay_signed
  (local $np i32) (local $sp i32) (local $pq i32) (local $pqend i32) (local $o i32) (local $t i32) (local $k i32)
  (local $c v128)
  (local.set $np (i32.shl (i32.load offset=176 (global.get $H4E)) (i32.const 3)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $pq (global.get $PQ4E))
  (local.set $pqend (i32.add (local.get $pq) (i32.shl (i32.load offset=228 (global.get $H4E)) (i32.const 2))))
  (if (i32.eq (local.get $pq) (local.get $pqend)) (then (return)))
  (local.set $t (global.get $SG4E))
  ;; one pass a pair pq, inside it one two pairs rs from the last down: an odd count of pairs leaves a place past the
  ;; last, and the turned numbers lie over it
  (loop $row
    (local.set $o
      (i32.add (i32.add (global.get $OVER4E) (local.get $sp)) (i32.mul (i32.load (local.get $pq)) (local.get $sp))))
    (local.set $k (local.get $sp))
    (loop $two
      (local.set $k (i32.sub (local.get $k) (i32.const 16)))
      (local.set $c (v128.load (i32.add (local.get $o) (local.get $k))))
      (v128.store (i32.add (local.get $t) (local.get $k)) (local.get $c))
      (v128.store (i32.add (i32.add (local.get $t) (local.get $np)) (local.get $k)) (f64x2.neg (local.get $c)))
      (br_if $two (local.get $k)))
    (local.set $t (i32.add (local.get $t) (i32.shl (local.get $np) (i32.const 1))))
    (br_if $row (i32.lt_u (local.tee $pq (i32.add (local.get $pq) (i32.const 4))) (local.get $pqend)))))

;; $e_lay_own(own, v, masks, moves, ns, ks): the matrix of one spin's electrons alone: h' over one move and half the
;; repulsion over two (EXACT.md B7; referee `Exact4::lay_own`).
;;   own: ns rows of ns f64, a row rounded up to even. v: the strings' fields. masks, moves: the strings and their
;;   moves. ns: the strings. ks: the moves of a string.
;; Reads $TRN4E, $Z4E (as $e_lay_halves lays them), $TRI4E. Writes own.
;; Must not break: in a row the diagonal's sum first, the electrons in rising order; then for each first move its own
;; number and every second move after it, in the order the moves stand in.
(func $e_lay_own (param $own i32) (param $v i32) (param $masks i32) (param $moves i32) (param $ns i32) (param $ks i32)
  (local $st i32) (local $sp i32) (local $np i32) (local $j i32) (local $vj i32) (local $m i32) (local $r i32)
  (local $e i32) (local $end i32) (local $i i32) (local $rs i32) (local $neg i32) (local $t i32) (local $f i32)
  (local $fend i32) (local $w i32) (local $x f64)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $np (i32.shl (i32.load offset=176 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.shl (i32.and (i32.add (local.get $ns) (i32.const 1)) (i32.const -2)) (i32.const 3)))
  ;; from here on ks counts eight bytes a move
  (local.set $ks (i32.shl (local.get $ks) (i32.const 3)))
  (local.set $vj (local.get $v))
  (local.set $e (local.get $moves))
  ;; one pass a string: its row
  (loop $string
    (call $e_zero (local.get $own) (local.get $st))
    (local.set $x (f64.const 0.0))
    (local.set $m (i32.load (i32.add (local.get $masks) (i32.shl (local.get $j) (i32.const 2)))))
    (if (local.get $m)
      (then
        ;; one pass an electron: its orbital is the lowest bit that is left
        (loop $electron
          (local.set $r (i32.ctz (local.get $m)))
          (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
          (local.set $r (i32.shl (call $e_tri (local.get $r) (local.get $r)) (i32.const 3)))
          (local.set $x
            (f64.add (local.get $x)
              (f64.add
                (f64.load (i32.add (global.get $TRN4E) (local.get $r)))
                (f64.mul (f64.const 0.5) (f64.load (i32.add (local.get $vj) (local.get $r)))))))
          (br_if $electron (local.get $m)))))
    (f64.store (i32.add (local.get $own) (i32.shl (local.get $j) (i32.const 3))) (local.get $x))
    (if (local.get $ks)
      (then
        (local.set $end (i32.add (local.get $e) (local.get $ks)))
        ;; one pass a first move, to string i by the pair rs
        (loop $first
          (local.set $i (i32.load16_u offset=4 (local.get $e)))
          (local.set $rs (i32.load16_u offset=6 (local.get $e)))
          (local.set $neg (i32.const 0))
          (if (i32.ge_u (local.get $rs) (local.get $np))
            (then (local.set $neg (local.get $np)) (local.set $rs (i32.sub (local.get $rs) (local.get $np)))))
          (local.set $x
            (f64.add
              (f64.load (i32.add (global.get $TRN4E) (local.get $rs)))
              (f64.mul (f64.const 0.5)
                (f64.add
                  (f64.load (i32.add (local.get $vj) (local.get $rs)))
                  (f64.load
                    (i32.add (i32.add (local.get $v) (i32.mul (local.get $i) (local.get $sp))) (local.get $rs)))))))
          (if (local.get $neg) (then (local.set $x (f64.neg (local.get $x)))))
          (local.set $w (i32.add (local.get $own) (i32.shl (local.get $i) (i32.const 3))))
          (f64.store (local.get $w) (f64.add (f64.load (local.get $w)) (local.get $x)))
          ;; the halves of rs with the first move's sign: a row of three times np
          (local.set $t
            (i32.add (i32.add (global.get $Z4E) (local.get $neg))
              (i32.mul (local.get $rs) (i32.mul (i32.shr_u (local.get $np) (i32.const 3)) (i32.const 3)))))
          (local.set $f (i32.add (local.get $moves) (i32.mul (local.get $i) (local.get $ks))))
          (local.set $fend (i32.add (local.get $f) (local.get $ks)))
          ;; one pass a second move: the string it ends at in the low half of w, eight times its pair in the high
          (loop $second
            (local.set $w (i32.load offset=4 (local.get $f)))
            (local.set $m
              (i32.add (local.get $own) (i32.shl (i32.and (local.get $w) (i32.const 0xffff)) (i32.const 3))))
            (f64.store (local.get $m)
              (f64.add (f64.load (local.get $m))
                (f64.load (i32.add (local.get $t) (i32.shr_u (local.get $w) (i32.const 16))))))
            (br_if $second (i32.lt_u (local.tee $f (i32.add (local.get $f) (i32.const 8))) (local.get $fend))))
          (br_if $first (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 8))) (local.get $end))))))
    (local.set $own (i32.add (local.get $own) (local.get $st)))
    (local.set $vj (i32.add (local.get $vj) (local.get $sp)))
    (br_if $string (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $ns)))))

;; $e_lay_spins(): stage 6: the first spin's matrix, the second spin's and the diagonal of the whole; the two then
;; stand with 0 on their own diagonals. Also the second spin's fields by pair, with either sign (EXACT.md B7; referee
;; `Exact4::lay_spins`).
;; Reads $OVER4E, the strings. Writes $SG4E, $FA4E, $FB4E, $FT4E, $OWN4E, $LEVEL4E, and @152, @240, @244, @248 of
;; $H4E.
;; Must not break: equal counts of the two spins copy the first's fields and matrix; the diagonal is the two spins'
;; own numbers, then the fields of the first spin's orbitals in rising order; a place past the last string is +0.0.
(func $e_lay_spins
  (local $nas i32) (local $nbs i32) (local $sta i32) (local $stb i32) (local $sp i32) (local $np i32) (local $hb i32)
  (local $dg i32) (local $i i32) (local $j i32) (local $k i32) (local $o i32) (local $m i32) (local $end i32)
  (local $u v128) (local $v v128)
  (local.set $np (i32.load offset=176 (global.get $H4E)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $nas (i32.load offset=208 (global.get $H4E)))
  (local.set $nbs (i32.load offset=216 (global.get $H4E)))
  (local.set $sta (i32.load offset=232 (global.get $H4E)))
  (local.set $stb (i32.load offset=236 (global.get $H4E)))
  (local.set $hb (i32.add (global.get $OWN4E) (i32.mul (local.get $nas) (local.get $sta))))
  (local.set $dg (i32.add (local.get $hb) (i32.mul (local.get $nbs) (local.get $stb))))
  (local.set $end (i32.add (local.get $dg) (i32.mul (local.get $nas) (local.get $stb))))
  (i32.store offset=240 (global.get $H4E) (local.get $hb))  ;; the second spin's matrix
  (i32.store offset=244 (global.get $H4E) (local.get $dg))  ;; the diagonal of the whole
  (i32.store offset=248 (global.get $H4E) (i32.sub (local.get $end) (local.get $dg)))  ;; the bytes of a vector
  (i32.store offset=152 (global.get $H4E) (i32.sub (local.get $end) (global.get $OWN4E)))  ;; the bytes of stage 6
  (call $e_lay_signed)
  (call $e_lay_halves)
  (call $e_lay_field (global.get $FA4E) (global.get $MASKA4E) (local.get $nas))
  (call $e_lay_own (global.get $OWN4E) (global.get $FA4E) (global.get $MASKA4E) (global.get $MOVEA4E) (local.get $nas)
    (i32.load offset=212 (global.get $H4E)))
  (if (i32.eq (i32.load offset=184 (global.get $H4E)) (i32.load offset=188 (global.get $H4E)))
    (then
      (call $e_copy (global.get $FB4E) (global.get $FA4E) (i32.mul (local.get $nbs) (local.get $sp)))
      (call $e_copy (local.get $hb) (global.get $OWN4E) (i32.mul (local.get $nbs) (local.get $stb))))
    (else
      (call $e_lay_field (global.get $FB4E) (global.get $MASKB4E) (local.get $nbs))
      (call $e_lay_own (local.get $hb) (global.get $FB4E) (global.get $MASKB4E) (global.get $MOVEB4E) (local.get $nbs)
        (i32.load offset=220 (global.get $H4E)))))
  ;; the second spin's fields by pair: two strings a pass, inside it two pairs
  (local.set $i (global.get $FB4E))
  (loop $strings
    (local.set $o (i32.add (global.get $FT4E) (local.get $j)))
    (local.set $k (i32.const 0))
    (loop $pairs
      (local.set $u (v128.load (i32.add (local.get $i) (local.get $k))))
      (local.set $v (v128.load (i32.add (i32.add (local.get $i) (local.get $sp)) (local.get $k))))
      (v128.store (local.get $o)
        (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $u) (local.get $v)))
      (local.set $o (i32.add (local.get $o) (local.get $stb)))
      (v128.store (local.get $o)
        (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $u) (local.get $v)))
      (local.set $o (i32.add (local.get $o) (local.get $stb)))
      (br_if $pairs (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $sp))))
    (local.set $i (i32.add (local.get $i) (i32.shl (local.get $sp) (i32.const 1))))
    (br_if $strings (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $stb))))
  ;; the same with the sign turned; it lays over what an odd count of pairs left past the last
  (local.set $o (i32.mul (local.get $np) (local.get $stb)))
  (local.set $k (global.get $FT4E))
  (local.set $end (i32.add (local.get $k) (local.get $o)))
  (loop $turned
    (v128.store (i32.add (local.get $k) (local.get $o)) (f64x2.neg (v128.load (local.get $k))))
    (br_if $turned (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $end))))
  ;; an odd count of strings leaves a place at each row's end
  (if (i32.and (local.get $nbs) (i32.const 1))
    (then
      (local.set $k (i32.sub (i32.add (global.get $FT4E) (local.get $stb)) (i32.const 8)))
      (local.set $end (i32.add (local.get $end) (local.get $o)))
      (loop $past
        (f64.store (local.get $k) (f64.const 0.0))
        (br_if $past (i32.lt_u (local.tee $k (i32.add (local.get $k) (local.get $stb))) (local.get $end))))))
  ;; the second spin's own diagonal goes to a row and leaves 0 behind; one pass a string
  (local.set $j (i32.const 0))
  (local.set $k (local.get $hb))
  (loop $string
    (f64.store (i32.add (global.get $LEVEL4E) (local.get $j)) (f64.load (local.get $k)))
    (f64.store (local.get $k) (f64.const 0.0))
    (local.set $k (i32.add (local.get $k) (i32.add (local.get $stb) (i32.const 8))))
    (br_if $string
      (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (i32.shl (local.get $nbs) (i32.const 3)))))
  ;; the diagonal of the whole: one pass a string of the first spin
  (local.set $i (i32.const 0))
  (local.set $k (global.get $OWN4E))
  (loop $row
    (local.set $u (v128.load64_splat (local.get $k)))
    (f64.store (local.get $k) (f64.const 0.0))
    (local.set $k (i32.add (local.get $k) (i32.add (local.get $sta) (i32.const 8))))
    (local.set $j (i32.const 0))
    (loop $wide
      (v128.store (i32.add (local.get $dg) (local.get $j))
        (f64x2.add (local.get $u) (v128.load (i32.add (global.get $LEVEL4E) (local.get $j)))))
      (br_if $wide (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $stb))))
    (if (i32.and (local.get $nbs) (i32.const 1))
      (then (f64.store (i32.sub (i32.add (local.get $dg) (local.get $stb)) (i32.const 8)) (f64.const 0.0))))
    ;; one pass an electron: the second spin's fields on its orbital
    (local.set $m (i32.load (i32.add (global.get $MASKA4E) (local.get $i))))
    (loop $electron
      (local.set $o (i32.ctz (local.get $m)))
      (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
      (local.set $o
        (i32.add (global.get $FT4E) (i32.mul (call $e_tri (local.get $o) (local.get $o)) (local.get $stb))))
      (local.set $j (i32.const 0))
      (loop $wide
        (v128.store (i32.add (local.get $dg) (local.get $j))
          (f64x2.add
            (v128.load (i32.add (local.get $dg) (local.get $j)))
            (v128.load (i32.add (local.get $o) (local.get $j)))))
        (br_if $wide (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $stb))))
      (br_if $electron (local.get $m)))
    (local.set $dg (i32.add (local.get $dg) (local.get $stb)))
    (br_if $row
      (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 4))) (i32.shl (local.get $nas) (i32.const 2))))))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B7: the pass and the state

;; $e_pass_own(x, y): y = D x + x Hb + Ha x + V x, the parts of the pass that move one spin at the most (EXACT.md B7;
;; referee `Exact4::pass_own`): the diagonal; the second spin's matrix, every column of x's row in turn; the first
;; spin's matrix, every row of x in turn; and for each move of the first spin's string the row it ends at, times the
;; second spin's field on the move's pair.
;;   x, y: two vectors that do not meet. y is written whole.
;; Reads $OWN4E, $FT4E, $MOVEA4E and the sizes @208 to @248.
;; Must not break: the four parts in this order, each in rising order. The row's numbers do not meet: twelve go side
;; by side, then the row's last ten, over some of those before them where fewer are left. A row under ten goes by
;; twos.
(func $e_pass_own (param $x i32) (param $y i32)
  (local $st i32) (local $sta i32) (local $hb i32) (local $nb i32) (local $na i32) (local $ks i32) (local $vs i32)
  (local $xr i32) (local $dr i32) (local $ha i32) (local $mv i32) (local $mend i32) (local $end i32) (local $o i32)
  (local $k i32) (local $kend i32) (local $m i32) (local $p i32) (local $xo i32) (local $fo i32) (local $c v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local.set $na (i32.shl (i32.load offset=208 (global.get $H4E)) (i32.const 3)))
  (local.set $ks (i32.shl (i32.load offset=212 (global.get $H4E)) (i32.const 3)))
  (local.set $nb (i32.shl (i32.load offset=216 (global.get $H4E)) (i32.const 3)))
  (local.set $sta (i32.load offset=232 (global.get $H4E)))
  (local.set $st (i32.load offset=236 (global.get $H4E)))
  (local.set $hb (i32.load offset=240 (global.get $H4E)))
  (local.set $dr (i32.load offset=244 (global.get $H4E)))
  (local.set $end (i32.add (local.get $y) (i32.load offset=248 (global.get $H4E))))
  ;; a move holds eight times its pair: times this it is a row of $FT4E
  (local.set $vs (i32.shr_u (local.get $st) (i32.const 3)))
  (local.set $xr (local.get $x))
  (local.set $ha (global.get $OWN4E))
  (local.set $mv (global.get $MOVEA4E))
  ;; one pass a string of the first spin: a row of y
  (loop $row
    (local.set $mend (i32.add (local.get $mv) (local.get $ks)))
    (local.set $o (i32.const 0))
    (if (i32.ge_u (local.get $st) (i32.const 96))
      (then
        ;; twelve numbers a pass, while twelve are left
        (loop $twelve
          (local.set $p (i32.add (local.get $dr) (local.get $o)))
          (local.set $m (i32.add (local.get $xr) (local.get $o)))
          (local.set $s0 (f64x2.mul (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $m))))
          (local.set $s1 (f64x2.mul (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $m))))
          (local.set $s2 (f64x2.mul (v128.load offset=32 (local.get $p)) (v128.load offset=32 (local.get $m))))
          (local.set $s3 (f64x2.mul (v128.load offset=48 (local.get $p)) (v128.load offset=48 (local.get $m))))
          (local.set $s4 (f64x2.mul (v128.load offset=64 (local.get $p)) (v128.load offset=64 (local.get $m))))
          (local.set $s5 (f64x2.mul (v128.load offset=80 (local.get $p)) (v128.load offset=80 (local.get $m))))
          ;; one pass a string of the second spin: a number of x's row times a row of the matrix
          (local.set $m (i32.add (local.get $hb) (local.get $o)))
          (local.set $k (local.get $xr))
          (local.set $kend (i32.add (local.get $k) (local.get $nb)))
          (loop $second
            (local.set $c (v128.load64_splat (local.get $k)))
            (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $m)))))
            (local.set $s1
              (f64x2.add (local.get $s1) (f64x2.mul (local.get $c) (v128.load offset=16 (local.get $m)))))
            (local.set $s2
              (f64x2.add (local.get $s2) (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $m)))))
            (local.set $s3
              (f64x2.add (local.get $s3) (f64x2.mul (local.get $c) (v128.load offset=48 (local.get $m)))))
            (local.set $s4
              (f64x2.add (local.get $s4) (f64x2.mul (local.get $c) (v128.load offset=64 (local.get $m)))))
            (local.set $s5
              (f64x2.add (local.get $s5) (f64x2.mul (local.get $c) (v128.load offset=80 (local.get $m)))))
            (local.set $m (i32.add (local.get $m) (local.get $st)))
            (br_if $second (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
          ;; one pass a string of the first spin: a number of the matrix's row times a row of x
          (local.set $xo (i32.add (local.get $x) (local.get $o)))
          (local.set $m (local.get $xo))
          (local.set $k (local.get $ha))
          (local.set $kend (i32.add (local.get $k) (local.get $na)))
          (loop $first
            (local.set $c (v128.load64_splat (local.get $k)))
            (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $m)))))
            (local.set $s1
              (f64x2.add (local.get $s1) (f64x2.mul (local.get $c) (v128.load offset=16 (local.get $m)))))
            (local.set $s2
              (f64x2.add (local.get $s2) (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $m)))))
            (local.set $s3
              (f64x2.add (local.get $s3) (f64x2.mul (local.get $c) (v128.load offset=48 (local.get $m)))))
            (local.set $s4
              (f64x2.add (local.get $s4) (f64x2.mul (local.get $c) (v128.load offset=64 (local.get $m)))))
            (local.set $s5
              (f64x2.add (local.get $s5) (f64x2.mul (local.get $c) (v128.load offset=80 (local.get $m)))))
            (local.set $m (i32.add (local.get $m) (local.get $st)))
            (br_if $first (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
          (if (local.get $ks)
            (then
              ;; one pass a move, six of the numbers; then the same for the other six
              (local.set $fo (i32.add (global.get $FT4E) (local.get $o)))
              (local.set $k (local.get $mv))
              (loop $move
                (local.set $p
                  (i32.add (local.get $fo) (i32.mul (i32.load16_u offset=6 (local.get $k)) (local.get $vs))))
                (local.set $m
                  (i32.add (local.get $xo) (i32.mul (i32.load16_u offset=4 (local.get $k)) (local.get $st))))
                (local.set $s0
                  (f64x2.add (local.get $s0)
                    (f64x2.mul (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $m)))))
                (local.set $s1
                  (f64x2.add (local.get $s1)
                    (f64x2.mul (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $m)))))
                (local.set $s2
                  (f64x2.add (local.get $s2)
                    (f64x2.mul (v128.load offset=32 (local.get $p)) (v128.load offset=32 (local.get $m)))))
                (br_if $move (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))
              (local.set $k (local.get $mv))
              (loop $again
                (local.set $p
                  (i32.add (local.get $fo) (i32.mul (i32.load16_u offset=6 (local.get $k)) (local.get $vs))))
                (local.set $m
                  (i32.add (local.get $xo) (i32.mul (i32.load16_u offset=4 (local.get $k)) (local.get $st))))
                (local.set $s3
                  (f64x2.add (local.get $s3)
                    (f64x2.mul (v128.load offset=48 (local.get $p)) (v128.load offset=48 (local.get $m)))))
                (local.set $s4
                  (f64x2.add (local.get $s4)
                    (f64x2.mul (v128.load offset=64 (local.get $p)) (v128.load offset=64 (local.get $m)))))
                (local.set $s5
                  (f64x2.add (local.get $s5)
                    (f64x2.mul (v128.load offset=80 (local.get $p)) (v128.load offset=80 (local.get $m)))))
                (br_if $again (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))))
          (local.set $m (i32.add (local.get $y) (local.get $o)))
          (v128.store offset=0 (local.get $m) (local.get $s0))
          (v128.store offset=16 (local.get $m) (local.get $s1))
          (v128.store offset=32 (local.get $m) (local.get $s2))
          (v128.store offset=48 (local.get $m) (local.get $s3))
          (v128.store offset=64 (local.get $m) (local.get $s4))
          (v128.store offset=80 (local.get $m) (local.get $s5))
          (local.set $o (i32.add (local.get $o) (i32.const 96)))
          (br_if $twelve (i32.le_u (i32.add (local.get $o) (i32.const 96)) (local.get $st))))))
    (if (i32.lt_u (local.get $o) (local.get $st))
      (then
        (if (i32.ge_u (local.get $st) (i32.const 80))
          (then
            ;; the row's last ten, the same four parts
            (local.set $o (i32.sub (local.get $st) (i32.const 80)))
            (local.set $p (i32.add (local.get $dr) (local.get $o)))
            (local.set $m (i32.add (local.get $xr) (local.get $o)))
            (local.set $s0 (f64x2.mul (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $m))))
            (local.set $s1 (f64x2.mul (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $m))))
            (local.set $s2 (f64x2.mul (v128.load offset=32 (local.get $p)) (v128.load offset=32 (local.get $m))))
            (local.set $s3 (f64x2.mul (v128.load offset=48 (local.get $p)) (v128.load offset=48 (local.get $m))))
            (local.set $s4 (f64x2.mul (v128.load offset=64 (local.get $p)) (v128.load offset=64 (local.get $m))))
            (local.set $m (i32.add (local.get $hb) (local.get $o)))
            (local.set $k (local.get $xr))
            (local.set $kend (i32.add (local.get $k) (local.get $nb)))
            (loop $second_ten
              (local.set $c (v128.load64_splat (local.get $k)))
              (local.set $s0
                (f64x2.add (local.get $s0) (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $m)))))
              (local.set $s1
                (f64x2.add (local.get $s1) (f64x2.mul (local.get $c) (v128.load offset=16 (local.get $m)))))
              (local.set $s2
                (f64x2.add (local.get $s2) (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $m)))))
              (local.set $s3
                (f64x2.add (local.get $s3) (f64x2.mul (local.get $c) (v128.load offset=48 (local.get $m)))))
              (local.set $s4
                (f64x2.add (local.get $s4) (f64x2.mul (local.get $c) (v128.load offset=64 (local.get $m)))))
              (local.set $m (i32.add (local.get $m) (local.get $st)))
              (br_if $second_ten (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
            (local.set $xo (i32.add (local.get $x) (local.get $o)))
            (local.set $m (local.get $xo))
            (local.set $k (local.get $ha))
            (local.set $kend (i32.add (local.get $k) (local.get $na)))
            (loop $first_ten
              (local.set $c (v128.load64_splat (local.get $k)))
              (local.set $s0
                (f64x2.add (local.get $s0) (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $m)))))
              (local.set $s1
                (f64x2.add (local.get $s1) (f64x2.mul (local.get $c) (v128.load offset=16 (local.get $m)))))
              (local.set $s2
                (f64x2.add (local.get $s2) (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $m)))))
              (local.set $s3
                (f64x2.add (local.get $s3) (f64x2.mul (local.get $c) (v128.load offset=48 (local.get $m)))))
              (local.set $s4
                (f64x2.add (local.get $s4) (f64x2.mul (local.get $c) (v128.load offset=64 (local.get $m)))))
              (local.set $m (i32.add (local.get $m) (local.get $st)))
              (br_if $first_ten (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
            (if (local.get $ks)
              (then
                (local.set $fo (i32.add (global.get $FT4E) (local.get $o)))
                (local.set $k (local.get $mv))
                (loop $move_ten
                  (local.set $p
                    (i32.add (local.get $fo) (i32.mul (i32.load16_u offset=6 (local.get $k)) (local.get $vs))))
                  (local.set $m
                    (i32.add (local.get $xo) (i32.mul (i32.load16_u offset=4 (local.get $k)) (local.get $st))))
                  (local.set $s0
                    (f64x2.add (local.get $s0)
                      (f64x2.mul (v128.load offset=0 (local.get $p)) (v128.load offset=0 (local.get $m)))))
                  (local.set $s1
                    (f64x2.add (local.get $s1)
                      (f64x2.mul (v128.load offset=16 (local.get $p)) (v128.load offset=16 (local.get $m)))))
                  (local.set $s2
                    (f64x2.add (local.get $s2)
                      (f64x2.mul (v128.load offset=32 (local.get $p)) (v128.load offset=32 (local.get $m)))))
                  (local.set $s3
                    (f64x2.add (local.get $s3)
                      (f64x2.mul (v128.load offset=48 (local.get $p)) (v128.load offset=48 (local.get $m)))))
                  (local.set $s4
                    (f64x2.add (local.get $s4)
                      (f64x2.mul (v128.load offset=64 (local.get $p)) (v128.load offset=64 (local.get $m)))))
                  (br_if $move_ten
                    (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))))
            (local.set $m (i32.add (local.get $y) (local.get $o)))
            (v128.store offset=0 (local.get $m) (local.get $s0))
            (v128.store offset=16 (local.get $m) (local.get $s1))
            (v128.store offset=32 (local.get $m) (local.get $s2))
            (v128.store offset=48 (local.get $m) (local.get $s3))
            (v128.store offset=64 (local.get $m) (local.get $s4)))
          (else
            ;; two numbers a pass, the same four parts
            (loop $two
              (local.set $s0
                (f64x2.mul
                  (v128.load (i32.add (local.get $dr) (local.get $o)))
                  (v128.load (i32.add (local.get $xr) (local.get $o)))))
              (local.set $m (i32.add (local.get $hb) (local.get $o)))
              (local.set $k (local.get $xr))
              (local.set $kend (i32.add (local.get $k) (local.get $nb)))
              (loop $second_two
                (local.set $s0
                  (f64x2.add (local.get $s0)
                    (f64x2.mul (v128.load64_splat (local.get $k)) (v128.load (local.get $m)))))
                (local.set $m (i32.add (local.get $m) (local.get $st)))
                (br_if $second_two
                  (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
              (local.set $xo (i32.add (local.get $x) (local.get $o)))
              (local.set $m (local.get $xo))
              (local.set $k (local.get $ha))
              (local.set $kend (i32.add (local.get $k) (local.get $na)))
              (loop $first_two
                (local.set $s0
                  (f64x2.add (local.get $s0)
                    (f64x2.mul (v128.load64_splat (local.get $k)) (v128.load (local.get $m)))))
                (local.set $m (i32.add (local.get $m) (local.get $st)))
                (br_if $first_two
                  (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $kend))))
              (if (local.get $ks)
                (then
                  (local.set $fo (i32.add (global.get $FT4E) (local.get $o)))
                  (local.set $k (local.get $mv))
                  (loop $move_two
                    (local.set $s0
                      (f64x2.add (local.get $s0)
                        (f64x2.mul
                          (v128.load
                            (i32.add (local.get $fo)
                              (i32.mul (i32.load16_u offset=6 (local.get $k)) (local.get $vs))))
                          (v128.load
                            (i32.add (local.get $xo)
                              (i32.mul (i32.load16_u offset=4 (local.get $k)) (local.get $st)))))))
                    (br_if $move_two
                      (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))))
              (v128.store (i32.add (local.get $y) (local.get $o)) (local.get $s0))
              (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $st))))))))
    (local.set $mv (local.get $mend))
    (local.set $xr (i32.add (local.get $xr) (local.get $st)))
    (local.set $dr (i32.add (local.get $dr) (local.get $st)))
    (local.set $ha (i32.add (local.get $ha) (local.get $sta)))
    (br_if $row (i32.lt_u (local.tee $y (i32.add (local.get $y) (local.get $st))) (local.get $end)))))

;; $e_pass_both(x, y): y gets what moves both spins at once, and the second spin's moves in the first spin's field
;; (EXACT.md B7; referee `Exact4::pass_both`, `moves`). A turn takes one pair pq of orbitals. Gather: for every row of
;; x and every two strings i < j of the second spin that the pair joins, sign x[i] in lane 0 and sign x[j] in lane 1.
;; For every row, the first spin's field on pq times the row, and (pq|rs) times the row each move rs of the first spin
;; ends at. Scatter: y[j] gets what x[i] gave and y[i] what x[j] gave.
;;   x, y: two vectors that do not meet.
;; Reads $PQ4E, $SIDE4E, $SG4E, $FA4E, $MOVEA4E and the sizes @176 to @248. Writes $Z4E, and adds to y.
;; Must not break: the pairs in order; in a sum the row itself first, then the moves in order. A pair touches a place
;; of y once, so its entries do not meet: five of them stand in locals at once, then one by one what is left.
(func $e_pass_both (param $x i32) (param $y i32)
  (local $nl i32) (local $wz i32) (local $gs i32) (local $sp i32) (local $st i32) (local $ks i32) (local $pq i32)
  (local $pqend i32) (local $side i32) (local $send i32) (local $zend i32) (local $a i32) (local $b i32)
  (local $o i32) (local $e i32) (local $z i32) (local $zr i32) (local $yr i32) (local $va i32) (local $mv i32)
  (local $mend i32) (local $k i32) (local $left i32) (local $sg i32) (local $c0 v128) (local $c v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128)
  (local.set $nl (i32.load offset=224 (global.get $H4E)))
  ;; no two strings joined, or one orbital: nothing moves
  (if (i32.eqz (i32.mul (local.get $nl) (i32.load offset=228 (global.get $H4E)))) (then (return)))
  ;; a row of $Z4E, and a pair's part of $SIDE4E: nl entries of 16 bytes
  (local.set $wz (i32.shl (local.get $nl) (i32.const 4)))
  ;; a row of $SG4E: 2 np numbers
  (local.set $gs (i32.shl (i32.load offset=176 (global.get $H4E)) (i32.const 4)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $ks (i32.shl (i32.load offset=212 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.load offset=236 (global.get $H4E)))
  (local.set $zend (i32.add (global.get $Z4E) (i32.mul (i32.load offset=208 (global.get $H4E)) (local.get $wz))))
  (local.set $sg (global.get $SG4E))
  (local.set $side (global.get $SIDE4E))
  (local.set $pq (global.get $PQ4E))
  (local.set $pqend (i32.add (local.get $pq) (i32.shl (i32.load offset=228 (global.get $H4E)) (i32.const 2))))
  ;; one pass a pair pq
  (loop $turn
    ;; gather: one pass an entry, two strings the pair joins, inside it one a row of x
    (local.set $send (i32.add (local.get $side) (local.get $wz)))
    (local.set $e (local.get $side))
    (local.set $z (global.get $Z4E))
    (loop $entry
      (local.set $a (i32.add (local.get $x) (i32.load offset=0 (local.get $e))))
      (local.set $b (i32.add (local.get $x) (i32.load offset=4 (local.get $e))))
      (local.set $c (v128.load64_splat offset=8 (local.get $e)))
      (local.set $o (local.get $z))
      (loop $column
        (v128.store (local.get $o)
          (f64x2.mul (local.get $c) (v128.load64_lane 1 (local.get $b) (v128.load64_zero (local.get $a)))))
        (local.set $a (i32.add (local.get $a) (local.get $st)))
        (local.set $b (i32.add (local.get $b) (local.get $st)))
        (br_if $column (i32.lt_u (local.tee $o (i32.add (local.get $o) (local.get $wz))) (local.get $zend))))
      (local.set $z (i32.add (local.get $z) (i32.const 16)))
      (br_if $entry (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 16))) (local.get $send))))
    ;; one pass a string of the first spin: a row of $Z4E, a row of y
    (local.set $zr (global.get $Z4E))
    (local.set $yr (local.get $y))
    (local.set $va (i32.add (global.get $FA4E) (i32.shl (i32.load (local.get $pq)) (i32.const 3))))
    (local.set $mv (global.get $MOVEA4E))
    (loop $string
      (local.set $c0 (v128.load64_splat (local.get $va)))
      (local.set $mend (i32.add (local.get $mv) (local.get $ks)))
      (local.set $z (global.get $Z4E))
      (local.set $e (local.get $side))
      (local.set $left (local.get $nl))
      (if (i32.ge_u (local.get $left) (i32.const 5))
        (then
          ;; five entries a pass; inside it one pass a move of the first spin's string
          (loop $five
            (local.set $s0 (f64x2.mul (local.get $c0) (v128.load offset=0 (local.get $zr))))
            (local.set $s1 (f64x2.mul (local.get $c0) (v128.load offset=16 (local.get $zr))))
            (local.set $s2 (f64x2.mul (local.get $c0) (v128.load offset=32 (local.get $zr))))
            (local.set $s3 (f64x2.mul (local.get $c0) (v128.load offset=48 (local.get $zr))))
            (local.set $s4 (f64x2.mul (local.get $c0) (v128.load offset=64 (local.get $zr))))
            (if (local.get $ks)
              (then
                (local.set $k (local.get $mv))
                (loop $move
                  (local.set $c (v128.load64_splat (i32.add (local.get $sg) (i32.load16_u offset=6 (local.get $k)))))
                  (local.set $o (i32.add (local.get $z) (i32.load offset=0 (local.get $k))))
                  (local.set $s0
                    (f64x2.add (local.get $s0) (f64x2.mul (local.get $c) (v128.load offset=0 (local.get $o)))))
                  (local.set $s1
                    (f64x2.add (local.get $s1) (f64x2.mul (local.get $c) (v128.load offset=16 (local.get $o)))))
                  (local.set $s2
                    (f64x2.add (local.get $s2) (f64x2.mul (local.get $c) (v128.load offset=32 (local.get $o)))))
                  (local.set $s3
                    (f64x2.add (local.get $s3) (f64x2.mul (local.get $c) (v128.load offset=48 (local.get $o)))))
                  (local.set $s4
                    (f64x2.add (local.get $s4) (f64x2.mul (local.get $c) (v128.load offset=64 (local.get $o)))))
                  (br_if $move (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))))
            ;; scatter: lane 0 goes to the higher string's place, lane 1 to the lower's
            (local.set $a (i32.add (local.get $yr) (i32.load offset=0 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=4 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s0)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s0)))
            (local.set $a (i32.add (local.get $yr) (i32.load offset=16 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=20 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s1)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s1)))
            (local.set $a (i32.add (local.get $yr) (i32.load offset=32 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=36 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s2)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s2)))
            (local.set $a (i32.add (local.get $yr) (i32.load offset=48 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=52 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s3)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s3)))
            (local.set $a (i32.add (local.get $yr) (i32.load offset=64 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=68 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s4)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s4)))
            (local.set $e (i32.add (local.get $e) (i32.const 80)))
            (local.set $z (i32.add (local.get $z) (i32.const 80)))
            (local.set $zr (i32.add (local.get $zr) (i32.const 80)))
            (br_if $five
              (i32.ge_u (local.tee $left (i32.sub (local.get $left) (i32.const 5))) (i32.const 5))))))
      (if (local.get $left)
        (then
          ;; the entries that are left, one a pass, the same way
          (loop $one
            (local.set $s0 (f64x2.mul (local.get $c0) (v128.load (local.get $zr))))
            (if (local.get $ks)
              (then
                (local.set $k (local.get $mv))
                (loop $move
                  (local.set $s0
                    (f64x2.add (local.get $s0)
                      (f64x2.mul
                        (v128.load64_splat (i32.add (local.get $sg) (i32.load16_u offset=6 (local.get $k))))
                        (v128.load (i32.add (local.get $z) (i32.load offset=0 (local.get $k)))))))
                  (br_if $move (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $mend))))))
            (local.set $a (i32.add (local.get $yr) (i32.load offset=0 (local.get $e))))
            (local.set $b (i32.add (local.get $yr) (i32.load offset=4 (local.get $e))))
            (v128.store64_lane 0 (local.get $b) (f64x2.add (v128.load64_zero (local.get $b)) (local.get $s0)))
            (v128.store64_lane 1 (local.get $a) (f64x2.add (v128.load64_splat (local.get $a)) (local.get $s0)))
            (local.set $e (i32.add (local.get $e) (i32.const 16)))
            (local.set $z (i32.add (local.get $z) (i32.const 16)))
            (local.set $zr (i32.add (local.get $zr) (i32.const 16)))
            (br_if $one (local.tee $left (i32.sub (local.get $left) (i32.const 1)))))))
      (local.set $mv (local.get $mend))
      (local.set $yr (i32.add (local.get $yr) (local.get $st)))
      (local.set $va (i32.add (local.get $va) (local.get $sp)))
      (br_if $string (i32.lt_u (local.get $zr) (local.get $zend))))
    (local.set $side (local.get $send))
    (local.set $sg (i32.add (local.get $sg) (local.get $gs)))
    (br_if $turn (i32.lt_u (local.tee $pq (i32.add (local.get $pq) (i32.const 4))) (local.get $pqend)))))

;; $e_pass(x, y): one pass, y = H x (EXACT.md B7; referee `Exact4::pass`).
;;   x, y: two of the vectors.
(func $e_pass (param $x i32) (param $y i32)
  (call $e_pass_own (local.get $x) (local.get $y))
  (call $e_pass_both (local.get $x) (local.get $y)))

;; $e_dot(a, b, n) -> f64: the sum of the products of two rows (EXACT.md B7; referee `dot`).
;;   a, b: addresses. n: the bytes of a row, a multiple of 16, 16 at the least.
;; Must not break: the even places, the odd places, then the two.
(func $e_dot (param $a i32) (param $b i32) (param $n i32) (result f64)
  (local $o i32) (local $s v128)
  ;; one pass takes two places
  (loop $two
    (local.set $s
      (f64x2.add (local.get $s)
        (f64x2.mul
          (v128.load (i32.add (local.get $a) (local.get $o)))
          (v128.load (i32.add (local.get $b) (local.get $o))))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (f64.add (f64x2.extract_lane 0 (local.get $s)) (f64x2.extract_lane 1 (local.get $s))))

;; $e_put(k, s): the two lanes of a sum added, to place k of $LINE4E, where the steps below leave their sums.
(func $e_put (param $k i32) (param $s v128)
  (f64.store (i32.add (global.get $LINE4E) (i32.shl (local.get $k) (i32.const 3)))
    (f64.add (f64x2.extract_lane 0 (local.get $s)) (f64x2.extract_lane 1 (local.get $s)))))

;; $e_residual(e): the residual r = H x - e x, and u = 1 / max(D - e, 0.01) (EXACT.md B7; referee `residual`).
;;   e: the energy in hand, hartree, without the nuclei.
;; Reads $X4E, $HX4E, $P4E, the diagonal @244. Writes u to $W4E, and to $LINE4E six sums: r r, x u r, x u x, p u r,
;; p u x, p r.
;; Must not break: u r and u x once each, then their products with x and with p.
(func $e_residual (param $e f64)
  (local $n i32) (local $o i32) (local $d i32) (local $ee v128) (local $one v128) (local $least v128)
  (local $x v128) (local $p v128) (local $r v128) (local $u v128) (local $ur v128) (local $ux v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local.set $n (i32.load offset=248 (global.get $H4E)))
  (local.set $d (i32.load offset=244 (global.get $H4E)))
  (local.set $ee (f64x2.splat (local.get $e)))
  (local.set $one (f64x2.splat (f64.const 1.0)))
  (local.set $least (f64x2.splat (f64.const 0x1.47ae147ae147bp-7)))
  ;; one pass takes two places
  (loop $two
    (local.set $x (v128.load (i32.add (global.get $X4E) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $P4E) (local.get $o))))
    (local.set $r
      (f64x2.sub
        (v128.load (i32.add (global.get $HX4E) (local.get $o)))
        (f64x2.mul (local.get $ee) (local.get $x))))
    (local.set $u
      (f64x2.div (local.get $one)
        (f64x2.pmax
          (f64x2.sub (v128.load (i32.add (local.get $d) (local.get $o))) (local.get $ee))
          (local.get $least))))
    (v128.store (i32.add (global.get $W4E) (local.get $o)) (local.get $u))
    (local.set $ur (f64x2.mul (local.get $u) (local.get $r)))
    (local.set $ux (f64x2.mul (local.get $u) (local.get $x)))
    (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $r) (local.get $r))))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (local.get $ur))))
    (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (local.get $ux))))
    (local.set $s3 (f64x2.add (local.get $s3) (f64x2.mul (local.get $p) (local.get $ur))))
    (local.set $s4 (f64x2.add (local.get $s4) (f64x2.mul (local.get $p) (local.get $ux))))
    (local.set $s5 (f64x2.add (local.get $s5) (f64x2.mul (local.get $p) (local.get $r))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1))
  (call $e_put (i32.const 2) (local.get $s2))
  (call $e_put (i32.const 3) (local.get $s3))
  (call $e_put (i32.const 4) (local.get $s4))
  (call $e_put (i32.const 5) (local.get $s5)))

;; $e_direction(e, eps, beta): the next direction, w = u (r - eps x) - beta p (EXACT.md B7; referee `direction`).
;;   e: the energy in hand. eps: sets w at right angles to x. beta: to p.
;; Reads $X4E, $HX4E, $P4E, and u in $W4E. Writes w over u, and to $LINE4E two sums: w w and w r.
(func $e_direction (param $e f64) (param $eps f64) (param $beta f64)
  (local $n i32) (local $o i32) (local $w i32) (local $ee v128) (local $ep v128) (local $be v128) (local $x v128)
  (local $r v128) (local $v v128) (local $s0 v128) (local $s1 v128)
  (local.set $n (i32.load offset=248 (global.get $H4E)))
  (local.set $ee (f64x2.splat (local.get $e)))
  (local.set $ep (f64x2.splat (local.get $eps)))
  (local.set $be (f64x2.splat (local.get $beta)))
  ;; one pass takes two places
  (loop $two
    (local.set $w (i32.add (global.get $W4E) (local.get $o)))
    (local.set $x (v128.load (i32.add (global.get $X4E) (local.get $o))))
    (local.set $r
      (f64x2.sub
        (v128.load (i32.add (global.get $HX4E) (local.get $o)))
        (f64x2.mul (local.get $ee) (local.get $x))))
    (local.set $v
      (f64x2.sub
        (f64x2.mul (v128.load (local.get $w)) (f64x2.sub (local.get $r) (f64x2.mul (local.get $ep) (local.get $x))))
        (f64x2.mul (local.get $be) (v128.load (i32.add (global.get $P4E) (local.get $o))))))
    (v128.store (local.get $w) (local.get $v))
    (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $v) (local.get $v))))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $v) (local.get $r))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1)))

;; $e_couplings(): what H couples w to: w Hw and p Hw (EXACT.md B7; referee `couplings`).
;; Reads $W4E, $HW4E, $P4E. Writes the two sums to $LINE4E.
(func $e_couplings
  (local $n i32) (local $o i32) (local $h v128) (local $s0 v128) (local $s1 v128)
  (local.set $n (i32.load offset=248 (global.get $H4E)))
  ;; one pass takes two places
  (loop $two
    (local.set $h (v128.load (i32.add (global.get $HW4E) (local.get $o))))
    (local.set $s0
      (f64x2.add (local.get $s0) (f64x2.mul (v128.load (i32.add (global.get $W4E) (local.get $o))) (local.get $h))))
    (local.set $s1
      (f64x2.add (local.get $s1) (f64x2.mul (v128.load (i32.add (global.get $P4E) (local.get $o))) (local.get $h))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1)))

;; $e_update(y0, y1, y2, z1, z2, s): the step (EXACT.md B7; referee `update`): x becomes y0 x + y1 w + y2 p, and p
;; becomes z1 w + z2 p - s x; H x and H p go the same way.
;; Reads and writes $X4E, $P4E, $HX4E, $HP4E; reads $W4E, $HW4E. Writes to $LINE4E three sums of the new ones: x Hx,
;; x x, p Hp.
;; Must not break: each of the four is two products added, then the third.
(func $e_update (param $y0 f64) (param $y1 f64) (param $y2 f64) (param $z1 f64) (param $z2 f64) (param $s f64)
  (local $n i32) (local $o i32) (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $u1 v128) (local $u2 v128)
  (local $u0 v128) (local $x v128) (local $w v128) (local $p v128) (local $a v128) (local $b v128) (local $ha v128)
  (local $hb v128) (local $s0 v128) (local $s1 v128) (local $s2 v128)
  (local.set $n (i32.load offset=248 (global.get $H4E)))
  (local.set $v0 (f64x2.splat (local.get $y0)))
  (local.set $v1 (f64x2.splat (local.get $y1)))
  (local.set $v2 (f64x2.splat (local.get $y2)))
  (local.set $u1 (f64x2.splat (local.get $z1)))
  (local.set $u2 (f64x2.splat (local.get $z2)))
  (local.set $u0 (f64x2.splat (local.get $s)))
  ;; one pass takes two places
  (loop $two
    (local.set $x (v128.load (i32.add (global.get $X4E) (local.get $o))))
    (local.set $w (v128.load (i32.add (global.get $W4E) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $P4E) (local.get $o))))
    (local.set $a
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $v0) (local.get $x)) (f64x2.mul (local.get $v1) (local.get $w)))
        (f64x2.mul (local.get $v2) (local.get $p))))
    (local.set $b
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $u1) (local.get $w)) (f64x2.mul (local.get $u2) (local.get $p)))
        (f64x2.mul (local.get $u0) (local.get $x))))
    (v128.store (i32.add (global.get $X4E) (local.get $o)) (local.get $a))
    (v128.store (i32.add (global.get $P4E) (local.get $o)) (local.get $b))
    (local.set $x (v128.load (i32.add (global.get $HX4E) (local.get $o))))
    (local.set $w (v128.load (i32.add (global.get $HW4E) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $HP4E) (local.get $o))))
    (local.set $ha
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $v0) (local.get $x)) (f64x2.mul (local.get $v1) (local.get $w)))
        (f64x2.mul (local.get $v2) (local.get $p))))
    (local.set $hb
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $u1) (local.get $w)) (f64x2.mul (local.get $u2) (local.get $p)))
        (f64x2.mul (local.get $u0) (local.get $x))))
    (v128.store (i32.add (global.get $HX4E) (local.get $o)) (local.get $ha))
    (v128.store (i32.add (global.get $HP4E) (local.get $o)) (local.get $hb))
    (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $a) (local.get $ha))))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $a) (local.get $a))))
    (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $b) (local.get $hb))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1))
  (call $e_put (i32.const 2) (local.get $s2)))

;; $e_lay_start(): the first vector: the engine's fixed pattern, a thousandth high, and 1 more at the first lowest
;; number of the diagonal (EXACT.md B7; referee `Exact4::iterate`, its start).
;; Reads the diagonal @244 and the sizes. Writes $X4E.
;; Must not break: the seed's own step, once a string pair, before its number; a place past the last string is +0.0.
(func $e_lay_start
  (local $st i32) (local $nb i32) (local $x i32) (local $d i32) (local $end i32) (local $j i32) (local $low i32)
  (local $at i32) (local $seed i64)
  (local.set $nb (i32.shl (i32.load offset=216 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.load offset=236 (global.get $H4E)))
  (local.set $d (i32.load offset=244 (global.get $H4E)))
  (local.set $x (global.get $X4E))
  (local.set $end (i32.add (local.get $x) (i32.load offset=248 (global.get $H4E))))
  (local.set $low (local.get $d))
  (local.set $at (local.get $x))
  (local.set $seed (i64.const 0x9e3779b97f4a7c15))
  ;; one pass a string of the first spin, inside it one of the second; low is the lowest number's address so far and
  ;; at its place in the vector
  (loop $row
    (f64.store (i32.sub (i32.add (local.get $x) (local.get $st)) (i32.const 8)) (f64.const 0.0))
    (local.set $j (i32.const 0))
    (loop $string
      (if (f64.lt (f64.load (i32.add (local.get $d) (local.get $j))) (f64.load (local.get $low)))
        (then
          (local.set $low (i32.add (local.get $d) (local.get $j)))
          (local.set $at (i32.add (local.get $x) (local.get $j)))))
      (local.set $seed
        (i64.add
          (i64.mul (local.get $seed) (i64.const 6364136223846793005))
          (i64.const 1442695040888963407)))
      ;; the seed's upper 31 bits as a number from -1 to 1, times 0.001
      (f64.store (i32.add (local.get $x) (local.get $j))
        (f64.mul (f64.const 0x1.0624dd2f1a9fcp-10)
          (f64.sub
            (f64.mul (f64.convert_i64_u (i64.shr_u (local.get $seed) (i64.const 33))) (f64.const 0x1p-30))
            (f64.const 1.0))))
      (br_if $string (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $nb))))
    (local.set $d (i32.add (local.get $d) (local.get $st)))
    (br_if $row (i32.lt_u (local.tee $x (i32.add (local.get $x) (local.get $st))) (local.get $end))))
  (f64.store (local.get $at) (f64.add (f64.load (local.get $at)) (f64.const 1.0))))

;; $e_lay_state() -> i32: the lowest state, stage 7 (EXACT.md B7; referee `Exact4::iterate`). x is the state, p the
;; last step, at right angles to it and of length 1, w the next direction, and Hx, Hp, Hw what H makes of them. A step
;; takes the residual and w; one pass, on w; the 3 x 3 matrix of H - e over x, k w and p, with k = 1 / |w|; its lowest
;; state; and x, p, Hx, Hp moved by it. Under the stop x is brought to length 1, p to 0, and a fresh pass gives the
;; energy and the residual that are read; where that residual is over the stop the steps go on from there.
;; Result: the count of passes, or 0 where 200 leave the residual at 2^-36 or over.
;; Reads what $e_lay_spins lays. Writes the vectors, $LINE4E, $EIG4E, the bytes of stage 7 @156 where the state
;; stands, its energy without the nuclei @256 and its residual @264.
;; Must not break: x couples to the other two by its residual, k (w r) and (p r); the first of equal states taken;
;; e = (x Hx) / (x x) of the new x.
(func $e_lay_state (result i32)
  (local $n i32) (local $o i32) (local $passes i32) (local $fresh i32) (local $a i32) (local $c i32)
  (local $e f64) (local $a22 f64) (local $k f64) (local $eps f64) (local $a01 f64) (local $a02 f64) (local $a11 f64)
  (local $a12 f64) (local $y0 f64) (local $y1 f64) (local $y2 f64) (local $s f64) (local $q f64) (local $v v128)
  (call $e_lay_start)
  (local.set $n (i32.load offset=248 (global.get $H4E)))
  (local.set $a (global.get $EIG4E))
  (local.set $fresh (i32.const 1))
  ;; one pass a step; the two ends return from inside
  (loop $step
    (if (local.get $fresh)
      (then
        ;; x to length 1, p and H p to 0, a pass on x
        (local.set $v
          (f64x2.splat
            (f64.div (f64.const 1.0)
              (f64.sqrt (call $e_dot (global.get $X4E) (global.get $X4E) (local.get $n))))))
        (local.set $o (i32.const 0))
        (loop $two
          (local.set $c (i32.add (global.get $X4E) (local.get $o)))
          (v128.store (local.get $c) (f64x2.mul (v128.load (local.get $c)) (local.get $v)))
          (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
        (call $e_zero (global.get $P4E) (local.get $n))
        (call $e_zero (global.get $HP4E) (local.get $n))
        (call $e_pass (global.get $X4E) (global.get $HX4E))
        (local.set $passes (i32.add (local.get $passes) (i32.const 1)))
        (local.set $e (call $e_dot (global.get $X4E) (global.get $HX4E) (local.get $n)))
        (local.set $a22 (f64.const 0.0))))
    (call $e_residual (local.get $e))
    (local.set $s (f64.load offset=0 (global.get $LINE4E)))
    (f64.store offset=256 (global.get $H4E) (local.get $e))  ;; the energy without the nuclei
    (f64.store offset=264 (global.get $H4E) (f64.sqrt (local.get $s)))  ;; the residual
    (if (f64.lt (local.get $s) (f64.const 0x1p-72))
      (then
        (if (local.get $fresh)
          (then
            (i32.store offset=156 (global.get $H4E) (local.get $n))  ;; the bytes of stage 7
            (return (local.get $passes))))
        (local.set $fresh (i32.const 1))
        (br $step)))
    (if (i32.ge_u (local.get $passes) (i32.const 200)) (then (return (i32.const 0))))
    (local.set $eps (f64.div (f64.load offset=8 (global.get $LINE4E)) (f64.load offset=16 (global.get $LINE4E))))
    (local.set $a02 (f64.load offset=40 (global.get $LINE4E)))
    (call $e_direction (local.get $e) (local.get $eps)
      (f64.sub
        (f64.load offset=24 (global.get $LINE4E))
        (f64.mul (local.get $eps) (f64.load offset=32 (global.get $LINE4E)))))
    (local.set $k (f64.div (f64.const 1.0) (f64.sqrt (f64.load offset=0 (global.get $LINE4E)))))
    (local.set $a01 (f64.mul (local.get $k) (f64.load offset=8 (global.get $LINE4E))))
    (call $e_pass (global.get $W4E) (global.get $HW4E))
    (local.set $passes (i32.add (local.get $passes) (i32.const 1)))
    (local.set $fresh (i32.const 0))
    (call $e_couplings)
    (local.set $a11
      (f64.sub
        (f64.mul (f64.mul (local.get $k) (local.get $k)) (f64.load offset=0 (global.get $LINE4E)))
        (local.get $e)))
    (local.set $a12 (f64.mul (local.get $k) (f64.load offset=8 (global.get $LINE4E))))
    ;; the 3 x 3 matrix, rows of four numbers, and after it the three unit rows its states grow in
    (f64.store offset=0 (local.get $a) (f64.const 0.0))
    (f64.store offset=8 (local.get $a) (local.get $a01))
    (f64.store offset=16 (local.get $a) (local.get $a02))
    (f64.store offset=24 (local.get $a) (f64.const 0.0))
    (f64.store offset=32 (local.get $a) (local.get $a01))
    (f64.store offset=40 (local.get $a) (local.get $a11))
    (f64.store offset=48 (local.get $a) (local.get $a12))
    (f64.store offset=56 (local.get $a) (f64.const 0.0))
    (f64.store offset=64 (local.get $a) (local.get $a02))
    (f64.store offset=72 (local.get $a) (local.get $a12))
    (f64.store offset=80 (local.get $a) (f64.sub (local.get $a22) (local.get $e)))
    (f64.store offset=88 (local.get $a) (f64.const 0.0))
    (v128.store offset=96 (local.get $a) (v128.const f64x2 1.0 0.0))
    (v128.store offset=112 (local.get $a) (v128.const f64x2 0.0 0.0))
    (v128.store offset=128 (local.get $a) (v128.const f64x2 0.0 1.0))
    (v128.store offset=144 (local.get $a) (v128.const f64x2 0.0 0.0))
    (v128.store offset=160 (local.get $a) (v128.const f64x2 0.0 0.0))
    (v128.store offset=176 (local.get $a) (v128.const f64x2 1.0 0.0))
    (call $e_jacobi (local.get $a) (i32.add (local.get $a) (i32.const 96)) (i32.const 3) (i32.const 32)
      (f64.const 0x1p-128))
    ;; the lowest of the three, and its row
    (local.set $s (f64.load offset=0 (local.get $a)))
    (local.set $c (i32.add (local.get $a) (i32.const 96)))
    (if (f64.lt (f64.load offset=40 (local.get $a)) (local.get $s))
      (then
        (local.set $s (f64.load offset=40 (local.get $a)))
        (local.set $c (i32.add (local.get $a) (i32.const 128)))))
    (if (f64.lt (f64.load offset=80 (local.get $a)) (local.get $s))
      (then (local.set $c (i32.add (local.get $a) (i32.const 160)))))
    (local.set $y0 (f64.load offset=0 (local.get $c)))
    (local.set $y1 (f64.load offset=8 (local.get $c)))
    (local.set $y2 (f64.load offset=16 (local.get $c)))
    (local.set $s
      (f64.sqrt (f64.add (f64.mul (local.get $y1) (local.get $y1)) (f64.mul (local.get $y2) (local.get $y2)))))
    (local.set $q (f64.div (local.get $y0) (local.get $s)))
    ;; w itself, not k w, goes into the step
    (local.set $y1 (f64.mul (local.get $y1) (local.get $k)))
    (call $e_update (local.get $y0) (local.get $y1) (local.get $y2)
      (f64.mul (local.get $q) (local.get $y1)) (f64.mul (local.get $q) (local.get $y2)) (local.get $s))
    (local.set $e (f64.div (f64.load offset=0 (global.get $LINE4E)) (f64.load offset=8 (global.get $LINE4E))))
    (local.set $a22 (f64.load offset=16 (global.get $LINE4E)))
    (br $step))
  (unreachable))

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B8: the density, the dipole and the nuclei

;; $e_spread(m, s): s added to $VEC4E at the pair (p, p) of every orbital p of a string.
;;   m: the string's mask. Reads $TRI4E.
(func $e_spread (param $m i32) (param $s f64)
  (local $p i32)
  ;; one pass an electron: its orbital is the lowest bit that is left
  (if (local.get $m)
    (then
      (loop $electron
        (local.set $p (i32.ctz (local.get $m)))
        (local.set $m (i32.and (local.get $m) (i32.sub (local.get $m) (i32.const 1))))
        (local.set $p
          (i32.add (global.get $VEC4E) (i32.shl (call $e_tri (local.get $p) (local.get $p)) (i32.const 3))))
        (f64.store (local.get $p) (f64.add (f64.load (local.get $p)) (local.get $s)))
        (br_if $electron (local.get $m))))))

;; $e_lay_density(): the density over the basis, stage 8; the dipole, the count of electrons it holds, and the
;; nuclei's repulsion (EXACT.md B8; referee `Exact4::lay_density`).
;; Reads $X4E, the strings, $ORB4E, $ONE4E, $NUC4E. Writes $VEC4E (the density over the orbitals), $LEVEL4E, $LOW4E,
;; $DENS4E, the bytes of stage 8 @160, repulsion @40, dipole @56 to @72, trace @80.
;; Must not break: string by string of the first spin: its own weight, its moves to later strings, then the second
;; spin's pairs; the second spin's own weights last. A pair of two functions counts twice.
(func $e_lay_density
  (local $n i32) (local $np i32) (local $sp i32) (local $st i32) (local $ks i32) (local $nas i32) (local $nl i32)
  (local $i i32) (local $x i32) (local $e i32) (local $end i32) (local $k i32) (local $o i32) (local $q i32)
  (local $m i32) (local $pq i32) (local $pqend i32) (local $p i32) (local $j i32) (local $v f64) (local $tr f64)
  (local $mx f64) (local $my f64) (local $mz f64) (local $rep f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local $s v128)
  (local.set $np (i32.shl (i32.load offset=176 (global.get $H4E)) (i32.const 3)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $nas (i32.load offset=208 (global.get $H4E)))
  (local.set $ks (i32.shl (i32.load offset=212 (global.get $H4E)) (i32.const 3)))
  (local.set $nl (i32.shl (i32.load offset=224 (global.get $H4E)) (i32.const 4)))
  (local.set $st (i32.load offset=236 (global.get $H4E)))
  (call $e_zero (global.get $VEC4E) (i32.const 448))
  (call $e_zero (global.get $LEVEL4E) (local.get $st))
  (local.set $pqend
    (i32.add (global.get $PQ4E) (i32.shl (i32.load offset=228 (global.get $H4E)) (i32.const 2))))
  (local.set $x (global.get $X4E))
  (local.set $e (global.get $MOVEA4E))
  ;; one pass a string of the first spin
  (loop $string
    (call $e_spread
      (i32.load (i32.add (global.get $MASKA4E) (i32.shl (local.get $i) (i32.const 2))))
      (call $e_dot (local.get $x) (local.get $x) (local.get $st)))
    (if (local.get $ks)
      (then
        ;; one pass a move; those to a later string alone
        (local.set $end (i32.add (local.get $e) (local.get $ks)))
        (loop $move
          (local.set $k (i32.load16_u offset=4 (local.get $e)))
          (if (i32.gt_u (local.get $k) (local.get $i))
            (then
              (local.set $v
                (call $e_dot (local.get $x)
                  (i32.add (global.get $X4E) (i32.mul (local.get $k) (local.get $st)))
                  (local.get $st)))
              (local.set $q (i32.load16_u offset=6 (local.get $e)))
              (if (i32.ge_u (local.get $q) (local.get $np))
                (then
                  (local.set $q (i32.sub (local.get $q) (local.get $np)))
                  (local.set $v (f64.neg (local.get $v)))))
              (local.set $q (i32.add (global.get $VEC4E) (local.get $q)))
              (f64.store (local.get $q) (f64.add (f64.load (local.get $q)) (local.get $v)))))
          (br_if $move (i32.lt_u (local.tee $e (i32.add (local.get $e) (i32.const 8))) (local.get $end))))))
    ;; the second spin's own weights, two strings a pass
    (local.set $o (i32.const 0))
    (loop $wide
      (local.set $s (v128.load (i32.add (local.get $x) (local.get $o))))
      (local.set $k (i32.add (global.get $LEVEL4E) (local.get $o)))
      (v128.store (local.get $k) (f64x2.add (v128.load (local.get $k)) (f64x2.mul (local.get $s) (local.get $s))))
      (br_if $wide (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $st))))
    (if (i32.and (i32.ne (local.get $nl) (i32.const 0)) (i32.gt_u (local.get $pqend) (global.get $PQ4E)))
      (then
        ;; one pass two pairs, a lane each, inside it one an entry: the two strings of each lane's pair. A last pair
        ;; alone stands in both lanes and lane 0 counts
        (local.set $pq (global.get $PQ4E))
        (local.set $o (global.get $SIDE4E))
        (loop $turn
          (local.set $s (v128.const i64x2 0 0))
          (local.set $m (i32.add (local.get $o) (local.get $nl)))
          (local.set $j
            (select (local.get $nl) (i32.const 0)
              (i32.lt_u (i32.add (local.get $pq) (i32.const 4)) (local.get $pqend))))
          (loop $entry
            (local.set $k (i32.add (local.get $o) (local.get $j)))
            (local.set $s
              (f64x2.add (local.get $s)
                (f64x2.mul (v128.load64_lane offset=8 1 (local.get $k) (v128.load64_zero offset=8 (local.get $o)))
                  (f64x2.mul
                    (v128.load64_lane 1
                      (i32.add (local.get $x) (i32.load offset=0 (local.get $k)))
                      (v128.load64_zero (i32.add (local.get $x) (i32.load offset=0 (local.get $o)))))
                    (v128.load64_lane 1
                      (i32.add (local.get $x) (i32.load offset=4 (local.get $k)))
                      (v128.load64_zero (i32.add (local.get $x) (i32.load offset=4 (local.get $o)))))))))
            (br_if $entry (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $m))))
          (local.set $q
            (i32.add (global.get $VEC4E) (i32.shl (i32.load offset=0 (local.get $pq)) (i32.const 3))))
          (f64.store (local.get $q) (f64.add (f64.load (local.get $q)) (f64x2.extract_lane 0 (local.get $s))))
          (if (local.get $j)
            (then
              (local.set $q
                (i32.add (global.get $VEC4E) (i32.shl (i32.load offset=4 (local.get $pq)) (i32.const 3))))
              (f64.store (local.get $q)
                (f64.add (f64.load (local.get $q)) (f64x2.extract_lane 1 (local.get $s))))))
          (local.set $o (i32.add (local.get $m) (local.get $j)))
          (br_if $turn (i32.lt_u (local.tee $pq (i32.add (local.get $pq) (i32.const 8))) (local.get $pqend))))))
    (local.set $x (i32.add (local.get $x) (local.get $st)))
    (br_if $string (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $nas))))
  ;; one pass a string of the second spin
  (local.set $j (i32.const 0))
  (loop $second
    (call $e_spread
      (i32.load (i32.add (global.get $MASKB4E) (i32.shl (local.get $j) (i32.const 2))))
      (f64.load (i32.add (global.get $LEVEL4E) (i32.shl (local.get $j) (i32.const 3)))))
    (br_if $second
      (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (i32.load offset=216 (global.get $H4E)))))
  ;; the orbitals by function: a row a function of the basis; then the density turned back
  (local.set $n (i32.shl (i32.load offset=168 (global.get $H4E)) (i32.const 3)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (call $e_zero (global.get $LOW4E) (i32.mul (i32.load offset=168 (global.get $H4E)) (local.get $st)))
  (local.set $p (i32.const 0))
  (local.set $o (global.get $ORB4E))
  (loop $orbital
    (local.set $j (i32.const 0))
    (local.set $k (i32.add (global.get $LOW4E) (local.get $p)))
    (loop $function
      (f64.store (local.get $k) (f64.load (i32.add (local.get $o) (local.get $j))))
      (local.set $k (i32.add (local.get $k) (local.get $st)))
      (br_if $function (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $n))))
    (local.set $o (i32.add (local.get $o) (local.get $st)))
    (br_if $orbital (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $n))))
  (f64.store (i32.sub (i32.add (global.get $DENS4E) (local.get $sp)) (i32.const 8)) (f64.const 0.0))
  (call $e_turn (global.get $VEC4E) (global.get $LOW4E) (global.get $DENS4E) (i32.load offset=176 (global.get $H4E)))
  (i32.store offset=160 (global.get $H4E) (local.get $sp))  ;; the bytes of stage 8
  ;; the electrons' part: one pass a pair of functions, i >= j
  (local.set $o (i32.const 0))
  (local.set $p (i32.const 0))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (local.set $v (f64.load (i32.add (global.get $DENS4E) (local.get $o))))
      (if (i32.ne (local.get $p) (local.get $j)) (then (local.set $v (f64.add (local.get $v) (local.get $v)))))
      (local.set $k (i32.add (global.get $ONE4E) (local.get $o)))
      (local.set $tr (f64.add (local.get $tr) (f64.mul (local.get $v) (f64.load (local.get $k)))))
      ;; the moments of x, y and z are the last three triangles of six
      (local.set $k (i32.add (local.get $k) (i32.mul (local.get $sp) (i32.const 3))))
      (local.set $mx (f64.sub (local.get $mx) (f64.mul (local.get $v) (f64.load (local.get $k)))))
      (local.set $k (i32.add (local.get $k) (local.get $sp)))
      (local.set $my (f64.sub (local.get $my) (f64.mul (local.get $v) (f64.load (local.get $k)))))
      (local.set $k (i32.add (local.get $k) (local.get $sp)))
      (local.set $mz (f64.sub (local.get $mz) (f64.mul (local.get $v) (f64.load (local.get $k)))))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $p))))
    (br_if $row (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $n))))
  ;; the nuclei's: one pass a nucleus, inside it one a nucleus before it
  (local.set $o (global.get $NUC4E))
  (local.set $end (i32.add (local.get $o) (i32.shl (i32.load offset=0 (global.get $H4E)) (i32.const 5))))
  (loop $nucleus
    (local.set $v (f64.convert_i32_s (i32.load offset=24 (local.get $o))))
    (local.set $mx (f64.add (local.get $mx) (f64.mul (local.get $v) (f64.load offset=0 (local.get $o)))))
    (local.set $my (f64.add (local.get $my) (f64.mul (local.get $v) (f64.load offset=8 (local.get $o)))))
    (local.set $mz (f64.add (local.get $mz) (f64.mul (local.get $v) (f64.load offset=16 (local.get $o)))))
    (local.set $k (global.get $NUC4E))
    (if (i32.lt_u (local.get $k) (local.get $o))
      (then
        (loop $other
          (local.set $dx (f64.sub (f64.load offset=0 (local.get $o)) (f64.load offset=0 (local.get $k))))
          (local.set $dy (f64.sub (f64.load offset=8 (local.get $o)) (f64.load offset=8 (local.get $k))))
          (local.set $dz (f64.sub (f64.load offset=16 (local.get $o)) (f64.load offset=16 (local.get $k))))
          (local.set $rep
            (f64.add (local.get $rep)
              (f64.div
                (f64.convert_i32_s
                  (i32.mul (i32.load offset=24 (local.get $o)) (i32.load offset=24 (local.get $k))))
                (f64.sqrt
                  (f64.add
                    (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                    (f64.mul (local.get $dz) (local.get $dz)))))))
          (br_if $other (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 32))) (local.get $o))))))
    (br_if $nucleus (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 32))) (local.get $end))))
  (f64.store offset=40 (global.get $H4E) (local.get $rep))  ;; repulsion
  (f64.store offset=56 (global.get $H4E) (local.get $mx))  ;; dipole x
  (f64.store offset=64 (global.get $H4E) (local.get $my))  ;; dipole y
  (f64.store offset=72 (global.get $H4E) (local.get $mz))  ;; dipole z
  (f64.store offset=80 (global.get $H4E) (local.get $tr)))  ;; trace

;; ---------------------------------------------------------------------------------------------
;; EXACT.md B3 and B8: the solve, the shape and the readings

;; $e_solve() -> i32 (export "e_solve"): the lowest state of the electrons of the nuclei that stand (EXACT.md B3 to
;; B8; referee `Exact4::solve`).
;; Result: 1; or 0 and a refusal of code 5 (no electrons), 6 (over ten orbitals), 7 (two orbitals of the basis too
;; alike) or 8 (200 passes and no state).
;; Writes every region. The readings are written once the state stands, so a refused solve moves none; it leaves the
;; bytes of the stages it does not reach at 0, but codes 5 and 6 come before any stage.
(func $e_solve (export "e_solve") (result i32)
  (local $passes i32)
  (if (i32.eqz (i32.load offset=4 (global.get $H4E))) (then (return (call $e_refuse (i32.const 5) (i32.const 0)))))
  (call $e_lay_shells)
  (if (i32.gt_u (i32.load offset=168 (global.get $H4E)) (global.get $ORBS4E))
    (then (return (call $e_refuse (i32.const 6) (i32.const 0)))))
  ;; the bytes of stages 1 to 8
  (call $e_zero (i32.add (global.get $H4E) (i32.const 132)) (i32.const 32))
  (call $e_lay_rows)
  (call $e_lay_pull)
  (call $e_lay_push)
  (call $e_lay_mean)
  (if (i32.eqz (call $e_lay_orbitals)) (then (return (call $e_refuse (i32.const 7) (i32.const 0)))))
  (call $e_lay_over)
  (call $e_lay_strings)
  (call $e_lay_spins)
  (local.set $passes (call $e_lay_state))
  (if (i32.eqz (local.get $passes)) (then (return (call $e_refuse (i32.const 8) (i32.const 0)))))
  (call $e_lay_density)
  (f64.store offset=32 (global.get $H4E)
    (f64.add (f64.load offset=256 (global.get $H4E)) (f64.load offset=40 (global.get $H4E))))  ;; energy
  (f64.store offset=48 (global.get $H4E) (f64.load offset=264 (global.get $H4E)))  ;; resid
  (i32.store offset=16 (global.get $H4E) (local.get $passes))  ;; steps
  (i32.store offset=8 (global.get $H4E) (i32.load offset=168 (global.get $H4E)))  ;; orbitals
  (i32.store offset=12 (global.get $H4E)
    (i32.mul (i32.load offset=208 (global.get $H4E)) (i32.load offset=216 (global.get $H4E))))  ;; dets
  (i32.store offset=20 (global.get $H4E) (i32.add (i32.load offset=20 (global.get $H4E)) (i32.const 1)))  ;; solves
  (i32.const 1))

;; $e_stand(x, z) -> i32: a solve with the second nucleus at (x, 0, z) and the third at (-x, 0, z) (EXACT.md B8;
;; referee `Exact4::stand`). Result: $e_solve's. Writes the two in $NUC4E.
(func $e_stand (param $x f64) (param $z f64) (result i32)
  (f64.store offset=32 (global.get $NUC4E) (local.get $x))
  (f64.store offset=48 (global.get $NUC4E) (local.get $z))
  (f64.store offset=64 (global.get $NUC4E) (f64.neg (local.get $x)))
  (f64.store offset=80 (global.get $NUC4E) (local.get $z))
  (call $e_solve))

;; $e_bent(za, aa, zb, ab, x0, z0) -> i32 (export "e_bent"): the shape where the energy is lowest (EXACT.md B8;
;; referee `Exact4::bent`): Newton's steps on the energy over (x, z), a nucleus (za, aa) at the origin and two of
;; (zb, ab) at (x, 0, z) and (-x, 0, z), from (x0, z0) bohr. Each step takes eleven solves; one more at the end leaves
;; the readings there.
;; Result: 1; or 0 and a refusal of code 1 or 2 (the words), 4 (the start), 9 (no lowest point in twelve steps, or
;; none in reach), or the code of a solve refused inside, which is counted there once.
;; Writes the three nuclei in the place of those before them, $EN4E, arm @88 @96, slope @104 @112, charge @120.
;; Must not break: both words, then the two numbers, before any nucleus is set; the eleven points in the order of the
;; two constants; the five-point slopes and curves and the crossed curve grouped as written; the step from both.
(func $e_bent (export "e_bent") (param $za i32) (param $aa i32) (param $zb i32) (param $ab i32) (param $x f64)
  (param $z f64) (result i32)
  (local $ca i32) (local $cb i32) (local $step i32) (local $k i32) (local $o i32) (local $ex i64) (local $ez i64)
  (local $gx f64) (local $gz f64) (local $fxx f64) (local $fzz f64) (local $fxz f64) (local $det f64) (local $dx f64)
  (local $dz f64)
  (local.set $ca (call $e_count (local.get $za) (local.get $aa)))
  (if (i32.lt_s (local.get $ca) (i32.const 0))
    (then (return (call $e_refuse (i32.sub (i32.const 0) (local.get $ca)) (i32.const 0)))))
  (local.set $cb (call $e_count (local.get $zb) (local.get $ab)))
  (if (i32.lt_s (local.get $cb) (i32.const 0))
    (then (return (call $e_refuse (i32.sub (i32.const 0) (local.get $cb)) (i32.const 0)))))
  ;; finite, the arms off the centre, and off each other: 4 x^2 is the square of the distance between them
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $z) (local.get $z)) (f64.const 0.0)))
        (i32.or
          (f64.lt
            (f64.add (f64.mul (local.get $x) (local.get $x)) (f64.mul (local.get $z) (local.get $z)))
            (global.get $e_CLOSE))
          (f64.lt (f64.mul (f64.const 4.0) (f64.mul (local.get $x) (local.get $x))) (global.get $e_CLOSE))))
    (then (return (call $e_refuse (i32.const 4) (i32.const 0)))))
  (call $e_zero (global.get $NUC4E) (i32.const 96))
  (i32.store offset=24 (global.get $NUC4E) (i32.and (local.get $ca) (i32.const 255)))
  (i32.store offset=56 (global.get $NUC4E) (i32.and (local.get $cb) (i32.const 255)))
  (i32.store offset=88 (global.get $NUC4E) (i32.and (local.get $cb) (i32.const 255)))
  (i32.store offset=0 (global.get $H4E) (i32.const 3))  ;; atoms
  (i32.store offset=4 (global.get $H4E)
    (i32.add
      (i32.shr_u (local.get $ca) (i32.const 8))
      (i32.shl (i32.shr_u (local.get $cb) (i32.const 8)) (i32.const 1))))  ;; electrons
  (local.set $o (global.get $EN4E))
  ;; one pass a step
  (loop $newton
    (if (i32.eq (local.get $step) (i32.const 12)) (then (return (call $e_refuse (i32.const 9) (i32.const 0)))))
    ;; the eleven points, a digit of either constant each: 1/256 bohr times the digit less 2
    (local.set $ex (i64.const 0x13222220413))
    (local.set $ez (i64.const 0x13204132222))
    (local.set $k (i32.const 0))
    (loop $point
      (if (i32.eqz
            (call $e_stand
              (f64.add (local.get $x)
                (f64.mul (f64.const 0.00390625)
                  (f64.convert_i64_s (i64.sub (i64.and (local.get $ex) (i64.const 15)) (i64.const 2)))))
              (f64.add (local.get $z)
                (f64.mul (f64.const 0.00390625)
                  (f64.convert_i64_s (i64.sub (i64.and (local.get $ez) (i64.const 15)) (i64.const 2)))))))
        (then (return (i32.const 0))))
      (f64.store (i32.add (local.get $o) (local.get $k)) (f64.load offset=32 (global.get $H4E)))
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
      (then (return (call $e_refuse (i32.const 9) (i32.const 0)))))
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
    ;; settled where both parts of the step are under 2^-28 bohr
    (br_if $newton
      (i32.eqz
        (i32.and
          (f64.lt (f64.abs (local.get $dx)) (f64.const 0x1p-28))
          (f64.lt (f64.abs (local.get $dz)) (f64.const 0x1p-28))))))
  (if (i32.eqz (call $e_stand (local.get $x) (local.get $z))) (then (return (i32.const 0))))
  (f64.store offset=88 (global.get $H4E) (local.get $x))  ;; arm x
  (f64.store offset=96 (global.get $H4E) (local.get $z))  ;; arm z
  (f64.store offset=104 (global.get $H4E) (local.get $gx))  ;; slope x
  (f64.store offset=112 (global.get $H4E) (local.get $gz))  ;; slope z
  (f64.store offset=120 (global.get $H4E)
    (f64.div (f64.load offset=72 (global.get $H4E)) (f64.add (local.get $z) (local.get $z))))  ;; charge
  (i32.const 1))

;; The readings (EXACT.md B3; referee `Head`). Each reads its field of the header and writes nothing.
;; e_atoms() -> i32 (export): the nuclei that stand.
(func $e_atoms (export "e_atoms") (result i32) (i32.load offset=0 (global.get $H4E)))
;; e_electrons() -> i32 (export): the electrons that bring their charge to nothing.
(func $e_electrons (export "e_electrons") (result i32) (i32.load offset=4 (global.get $H4E)))
;; e_orbitals() -> i32 (export): the orbitals of the last solve.
(func $e_orbitals (export "e_orbitals") (result i32) (i32.load offset=8 (global.get $H4E)))
;; e_dets() -> i32 (export): its determinants, a string of either spin each.
(func $e_dets (export "e_dets") (result i32) (i32.load offset=12 (global.get $H4E)))
;; e_steps() -> i32 (export): the passes it took.
(func $e_steps (export "e_steps") (result i32) (i32.load offset=16 (global.get $H4E)))
;; e_energy() -> f64 (export): the energy with the nuclei's repulsion, hartree.
(func $e_energy (export "e_energy") (result f64) (f64.load offset=32 (global.get $H4E)))
;; e_repulsion() -> f64 (export): the nuclei's repulsion, hartree.
(func $e_repulsion (export "e_repulsion") (result f64) (f64.load offset=40 (global.get $H4E)))
;; e_resid() -> f64 (export): the length of H x - e x at the end, hartree.
(func $e_resid (export "e_resid") (result f64) (f64.load offset=48 (global.get $H4E)))
;; e_dipole(k) -> f64 (export): the dipole along x, y or z for k = 0, 1, 2, electron charges times bohr; 0.0 for any
;; other k.
(func $e_dipole (export "e_dipole") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 2)) (then (return (f64.const 0.0))))
  (f64.load offset=56 (i32.add (global.get $H4E) (i32.shl (local.get $k) (i32.const 3)))))
;; e_trace() -> f64 (export): the electrons the density over the basis holds.
(func $e_trace (export "e_trace") (result f64) (f64.load offset=80 (global.get $H4E)))
;; e_arm_x() -> f64 (export): the second nucleus's x where e_bent settled, bohr.
(func $e_arm_x (export "e_arm_x") (result f64) (f64.load offset=88 (global.get $H4E)))
;; e_arm_z() -> f64 (export): its z, bohr.
(func $e_arm_z (export "e_arm_z") (result f64) (f64.load offset=96 (global.get $H4E)))
;; e_slope(k) -> f64 (export): the energy's slope along x or z, k = 0, 1, at e_bent's last step, hartree a bohr; 0.0
;; for any other k.
(func $e_slope (export "e_slope") (param $k i32) (result f64)
  (if (i32.gt_u (local.get $k) (i32.const 1)) (then (return (f64.const 0.0))))
  (f64.load offset=104 (i32.add (global.get $H4E) (i32.shl (local.get $k) (i32.const 3)))))
;; e_charge() -> f64 (export): the charge on each arm that gives e_bent's dipole, electron charges.
(func $e_charge (export "e_charge") (result f64) (f64.load offset=120 (global.get $H4E)))
;; e_solves() -> i32 (export): the solves that ended in a state since e_init.
(func $e_solves (export "e_solves") (result i32) (i32.load offset=20 (global.get $H4E)))
;; e_refusals() -> i32 (export): the calls refused since e_init.
(func $e_refusals (export "e_refusals") (result i32) (i32.load offset=24 (global.get $H4E)))
;; e_why() -> i32 (export): the code of the last refusal, 0 for none.
(func $e_why (export "e_why") (result i32) (i32.load offset=28 (global.get $H4E)))

;; $e_stage(k) -> i64 (export "e_stage"): FNV-1a 64 over the bytes of stage k as the last solve left them (EXACT.md
;; B3; referee `Exact4::stage`).
;;   k: 0 to 8. Any other k, and a stage the last solve did not reach, gives the offset basis.
;; Reads the bytes @128 to @160 of $H4E and the stage. Writes nothing.
(func $e_stage (export "e_stage") (param $k i32) (result i64)
  (local $p i32) (local $end i32) (local $h i64)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (if (i32.gt_u (local.get $k) (i32.const 8)) (then (return (local.get $h))))
  ;; where the stage starts
  (local.set $p (global.get $BOYS4E))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $p (global.get $ROWS4E))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (local.set $p (global.get $ONE4E))))
  (if (i32.eq (local.get $k) (i32.const 3)) (then (local.set $p (global.get $TWO4E))))
  (if (i32.eq (local.get $k) (i32.const 4)) (then (local.set $p (global.get $ORB4E))))
  (if (i32.eq (local.get $k) (i32.const 5)) (then (local.set $p (global.get $OVER4E))))
  (if (i32.eq (local.get $k) (i32.const 6)) (then (local.set $p (global.get $OWN4E))))
  (if (i32.eq (local.get $k) (i32.const 7)) (then (local.set $p (global.get $X4E))))
  (if (i32.eq (local.get $k) (i32.const 8)) (then (local.set $p (global.get $DENS4E))))
  (local.set $end
    (i32.add (local.get $p)
      (i32.load offset=128 (i32.add (global.get $H4E) (i32.shl (local.get $k) (i32.const 2))))))
  (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $h))))
  ;; one pass a byte
  (loop $byte
    (local.set $h
      (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (br_if $byte (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $end))))
  (local.get $h))
