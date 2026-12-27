;; =====================================================================================================
;; 97c_amps4.wat -- tier S4n, the electrons' corrections in the kept orbitals.
;; =====================================================================================================
;;
;; WHAT DIFFERS FROM S4B'S TEXT (src_s4b/97c_amps4.wat). No operation: the text is S4b's, on the map of 01_amps.wat,
;;   whose limits are 8 filled orbitals and 180 empty.
;;
;; WHAT IT IS (the frame's words).
;;   One, two or three molecules stand still, and each electron has a cloud that feels only the others' mean. This
;;   fragment lets them feel each other. Two electrons at a time step aside together, and each such step has a
;;   weight. The weights are found by going round: what every step does to every other gives the next weights, until
;;   nothing moves. Then the steps of three electrons at once are weighed on top. What comes out is how much lower
;;   the electrons lie than their mean.
;;
;; WHY IT EXISTS.
;;   briefs/WIDE.md: the exact solves of S4e and S4p stop at a small space, and this method holds the kernel's own
;;   exact pairs within 0.11 kJ/mol rms while its work grows slowly enough for three waters in a wide one. Tests Z0,
;;   Z1, Z2 and Z3; measurements FB1 and FB3.
;;   Declared: nothing. Computed: every number, from the levels and the integrals of the orbitals that
;;   97n_natural4.wat keeps.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule.
;;   Many water molecules together make a drop." Straight line step 7 (a thing is a pattern that closes). Nothing
;;   here is drawn.
;;
;; LEAN. none.
;;
;; SPEC.    engine/kernel/briefs/WIDE.md, B5, B6 and B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/amps4.rs, `amps` and `Work::stage`; each function below names its own.
;;          Bit for bit. tests/kernel4b_amps.rs holds the referee against exact solves.
;;
;; MEMORY IT OWNS (bases are globals of 01_amps.wat, where every layout stands).
;;   $HA4 0xAD000000, 256 bytes: the header, the last solve's readings at its front.
;;   $K1A4 to $KOA4: stage 0, the integrals with two, three and four filled orbitals. $XA4: stage 1, the amplitudes.
;;   $XRA4, $YRA4, $SA4: stage 2, the last cycle's rings. $SETSA4: stage 3, the energy of each set of the triples.
;;   $MIXA4: the eight cycles that are mixed; under the triples, their products' two sides.
;;   The rest is scratch. All of it ends before 0xDD2EC8C0.
;;   Read but owned by 97n_natural4.wat: the levels and the square G, at the addresses that the call names.
;;
;; CALLS.     none.
;; CALLED BY. 97n_natural4.wat: $amps4b, one call a solve; 97b_wide4.wat: $amps4b_stage, for the stages of a solve.
;; EXPORTS.   none; the first half has the calls.
;; CERTIFIED. engine/kernel/S4N_RESULTS.md; pins4n.json, pins4b.json.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. $a4_dot adds the even places in one lane and the odd
;;   places in the other. $a4_prod adds 128 terms of the summed letter to a sum from +0.0, one by one in rising order,
;;   and then that sum to its place. The tiles of four by four, the rows and columns packed at once and the order in
;;   which the tiles run are speed alone, and no bit hangs on them.
;;   A number 1.0 or -1.0 times x, and x plus -1.0 times y, are x, -x and x - y to the bit; the referee writes some of
;;   them the short way.
;;   The letters: i j k l filled orbitals, a b c d empty ones, p q any, filled first; ov, oo, vv, nij, nk, nv, nx, v4
;;   and vv4 as the header has them. A pair i >= j stands at i (i + 1) / 2 + j.
;;   A loop is tested at its bottom where its count is 1 or more by the sizes, for o and v are 1 or more behind
;;   $amps4b's front; the others are tested at the top.
;;
;; CONSTANTS.
;;   $a4_M24 = 2^-24 = 6.0e-8 and $a4_M34 = 2^-34 = 5.8e-11, the stops, on the length of a cycle's step; $a4_M40 =
;;   2^-40 = 9.1e-13, the least diagonal that the mixing divides by. 8 slots and 100 cycles.
;;   $a4_RUN 128 terms a sum. $a4_ROWS 32 and $a4_COLS 512 packed at once: 32 rows of 128 terms are 32,768 bytes,
;;   which a processor keeps nearest. $PAKA4 has room for the referee's 256.
;;   In bytes: 32 a term of four rows or columns; 72 a row of nine and 80 from a diagonal place to the next in the
;;   mixing's matrix; 72 from a diagonal place to the next in the eight by eight of the steps.
;;   Codes: 11 past a limit, 13 not settled.
;;   0xcbf29ce484222325 and 0x100000001b3: the FNV-1a 64 offset basis and prime.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal.
(global $a4_M24  f64 (f64.const 0x1p-24))
(global $a4_M34  f64 (f64.const 0x1p-34))
(global $a4_M40  f64 (f64.const 0x1p-40))

;; the terms of a partial sum, which fixes bits; the rows and the columns packed at once, which do not
(global $a4_RUN  i32 (i32.const 128))
(global $a4_ROWS i32 (i32.const 32))
(global $a4_COLS i32 (i32.const 512))

;; ---------------------------------------------------------------------------------------------
;; Small tools

;; $a4_tri(p, q) -> i32: the place of the pair of p and q in a triangle, the longer letter's row (referee `tri`).
(func $a4_tri (param $p i32) (param $q i32) (result i32)
  (local $x i32)
  (if (i32.lt_u (local.get $p) (local.get $q))
    (then
      (local.set $x (local.get $p))
      (local.set $p (local.get $q))
      (local.set $q (local.get $x))))
  (i32.add
    (i32.shr_u (i32.mul (local.get $p) (i32.add (local.get $p) (i32.const 1))) (i32.const 1))
    (local.get $q)))

;; $a4_row(p, q) -> i32: the address of row (pq) of the seam's square. Reads G @80 and its row's bytes @104.
(func $a4_row (param $p i32) (param $q i32) (result i32)
  (i32.add (i32.load offset=80 (global.get $HA4))
    (i32.mul (call $a4_tri (local.get $p) (local.get $q)) (i32.load offset=104 (global.get $HA4)))))

;; $a4_line(to, row, x, y, n, step): n numbers (..|x y), (..|x y+1), .. of a row of G, laid step bytes apart.
;;   to: an address. row: a row of G. x, y: the pair's letters at the first place. n: 1 or more.
;; The places are side by side as long as the second letter is not past x; from there a place is its row further on.
(func $a4_line (param $to i32) (param $row i32) (param $x i32) (param $y i32) (param $n i32) (param $step i32)
  (local $p i32)
  (local.set $p (i32.add (local.get $row) (i32.shl (call $a4_tri (local.get $x) (local.get $y)) (i32.const 3))))
  ;; one pass a place
  (loop $place
    (f64.store (local.get $to) (f64.load (local.get $p)))
    (local.set $to (i32.add (local.get $to) (local.get $step)))
    (local.set $y (i32.add (local.get $y) (i32.const 1)))
    (local.set $p
      (i32.add (local.get $p)
        (select (i32.const 8) (i32.shl (local.get $y) (i32.const 3)) (i32.le_u (local.get $y) (local.get $x)))))
    (br_if $place (local.tee $n (i32.sub (local.get $n) (i32.const 1))))))

;; $a4_zero(p, n): n bytes from p become 0, n a multiple of 8.
(func $a4_zero (param $p i32) (param $n i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (i32.and (local.get $n) (i32.const -16))))
  (block $done
    (loop $two
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (v128.store (local.get $p) (v128.const i64x2 0 0))
      (local.set $p (i32.add (local.get $p) (i32.const 16)))
      (br $two)))
  (if (i32.and (local.get $n) (i32.const 8)) (then (f64.store (local.get $p) (f64.const 0.0)))))

;; $a4_copy(to, from, n): n bytes, a multiple of 8; the two places do not overlap.
(func $a4_copy (param $to i32) (param $from i32) (param $n i32)
  (local $end i32)
  (local.set $end (i32.add (local.get $from) (i32.and (local.get $n) (i32.const -16))))
  (block $done
    (loop $two
      (br_if $done (i32.ge_u (local.get $from) (local.get $end)))
      (v128.store (local.get $to) (v128.load (local.get $from)))
      (local.set $to (i32.add (local.get $to) (i32.const 16)))
      (local.set $from (i32.add (local.get $from) (i32.const 16)))
      (br $two)))
  (if (i32.and (local.get $n) (i32.const 8)) (then (f64.store (local.get $to) (f64.load (local.get $from))))))

;; $a4_dot(a, b, n) -> f64: the product of two vectors of n numbers (referee `dot`).
;; Must not break: the even places in one lane, the odd in the other, both from +0.0, rising; an odd length's last
;; number goes to the even lane; the two lanes are added at the end.
(func $a4_dot (param $a i32) (param $b i32) (param $n i32) (result f64)
  (local $s v128) (local $end i32) (local $lo f64)
  (local.set $end (i32.add (local.get $a) (i32.shl (i32.and (local.get $n) (i32.const -2)) (i32.const 3))))
  (block $done
    (loop $two
      (br_if $done (i32.ge_u (local.get $a) (local.get $end)))
      (local.set $s
        (f64x2.add (local.get $s) (f64x2.mul (v128.load (local.get $a)) (v128.load (local.get $b)))))
      (local.set $a (i32.add (local.get $a) (i32.const 16)))
      (local.set $b (i32.add (local.get $b) (i32.const 16)))
      (br $two)))
  (local.set $lo (f64x2.extract_lane 0 (local.get $s)))
  (if (i32.and (local.get $n) (i32.const 1))
    (then
      (local.set $lo
        (f64.add (local.get $lo) (f64.mul (f64.load (local.get $a)) (f64.load (local.get $b)))))))
  (f64.add (local.get $lo) (f64x2.extract_lane 1 (local.get $s))))

;; $a4_add(y, c, x, n): y += c x over n numbers (referee `add`).
(func $a4_add (param $y i32) (param $c f64) (param $x i32) (param $n i32)
  (local $s v128) (local $end i32)
  (local.set $s (f64x2.splat (local.get $c)))
  (local.set $end (i32.add (local.get $y) (i32.shl (i32.and (local.get $n) (i32.const -2)) (i32.const 3))))
  (block $done
    (loop $two
      (br_if $done (i32.ge_u (local.get $y) (local.get $end)))
      (v128.store (local.get $y)
        (f64x2.add (v128.load (local.get $y)) (f64x2.mul (local.get $s) (v128.load (local.get $x)))))
      (local.set $y (i32.add (local.get $y) (i32.const 16)))
      (local.set $x (i32.add (local.get $x) (i32.const 16)))
      (br $two)))
  (if (i32.and (local.get $n) (i32.const 1))
    (then
      (f64.store (local.get $y)
        (f64.add (f64.load (local.get $y)) (f64.mul (local.get $c) (f64.load (local.get $x))))))))

;; $a4_blend(to, f, x, g, y, n): to = f x + g y, number by number; to can be x or y.
(func $a4_blend (param $to i32) (param $f f64) (param $x i32) (param $g f64) (param $y i32) (param $n i32)
  (local $p v128) (local $q v128) (local $end i32)
  (local.set $p (f64x2.splat (local.get $f)))
  (local.set $q (f64x2.splat (local.get $g)))
  (local.set $end (i32.add (local.get $to) (i32.shl (i32.and (local.get $n) (i32.const -2)) (i32.const 3))))
  (block $done
    (loop $two
      (br_if $done (i32.ge_u (local.get $to) (local.get $end)))
      (v128.store (local.get $to)
        (f64x2.add
          (f64x2.mul (local.get $p) (v128.load (local.get $x)))
          (f64x2.mul (local.get $q) (v128.load (local.get $y)))))
      (local.set $to (i32.add (local.get $to) (i32.const 16)))
      (local.set $x (i32.add (local.get $x) (i32.const 16)))
      (local.set $y (i32.add (local.get $y) (i32.const 16)))
      (br $two)))
  (if (i32.and (local.get $n) (i32.const 1))
    (then
      (f64.store (local.get $to)
        (f64.add
          (f64.mul (local.get $f) (f64.load (local.get $x)))
          (f64.mul (local.get $g) (f64.load (local.get $y))))))))

;; $a4_cross(to, from): a square [ia][jb] with its two empty letters exchanged, to[ia][jb] = from[ib][ja].
;; Reads o @36, v @40 and the bytes of v @88 and of ov @92. Writes the whole square.
(func $a4_cross (param $to i32) (param $from i32)
  (local $o i32) (local $v i32) (local $v8 i32) (local $ov8 i32) (local $i i32) (local $a i32) (local $j i32)
  (local $b i32) (local $p i32) (local $q i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  ;; one pass an i, inside it one an a, a j and a b; p is row ib's place ja and steps a row a b
  (loop $i
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $j (i32.const 0))
      (local.set $q (i32.add (local.get $from) (i32.shl (local.get $a) (i32.const 3))))
      (loop $j
        (local.set $p (local.get $q))
        (local.set $b (local.get $v))
        (loop $b
          (f64.store (local.get $to) (f64.load (local.get $p)))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (local.get $ov8)))
          (br_if $b (local.tee $b (i32.sub (local.get $b) (i32.const 1)))))
        (local.set $q (i32.add (local.get $q) (local.get $v8)))
        (br_if $j (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (local.set $from (i32.add (local.get $from) (i32.mul (local.get $v) (local.get $ov8))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_spread(to, from): a triangle of v rows laid as a square of v by v, both halves.
(func $a4_spread (param $to i32) (param $from i32)
  (local $v i32) (local $v8 i32) (local $a i32) (local $d i32) (local $p i32) (local $q i32) (local $y f64)
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  ;; one pass a row; p walks along it, q down the column
  (loop $a
    (local.set $p (i32.add (local.get $to) (i32.mul (local.get $a) (local.get $v8))))
    (local.set $q (i32.add (local.get $to) (i32.shl (local.get $a) (i32.const 3))))
    (local.set $d (i32.const 0))
    (loop $d
      (local.set $y (f64.load (local.get $from)))
      (f64.store (local.get $p) (local.get $y))
      (f64.store (local.get $q) (local.get $y))
      (local.set $from (i32.add (local.get $from) (i32.const 8)))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (local.set $q (i32.add (local.get $q) (local.get $v8)))
      (br_if $d (i32.le_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (local.get $a))))
    (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v)))))

;; ---------------------------------------------------------------------------------------------
;; The long sum: products of matrices

;; $a4_tile(a, b, k, c, cr, lay): four rows by four columns over k terms (referee `block`).
;;   a, b: 32 bytes a term, the four rows' numbers and the four columns'. k: 1 to 128. c: the first of the sixteen
;;   places. cr: the bytes from a row of c to the next. lay: 1 where c holds nothing to add to.
;; Must not break: each of the sixteen sums starts at +0.0 and takes its terms one by one in rising order; the sum is
;; then added to its place. Such a sum is never -0.0, so laying it is adding it to 0.
;; Eight sums of two lanes keep a processor's adders busy, and stay in its registers beside three more vectors.
(func $a4_tile (param $a i32) (param $b i32) (param $k i32) (param $c i32) (param $cr i32) (param $lay i32)
  (local $b0 v128) (local $b1 v128) (local $s v128)
  (local $r00 v128) (local $r01 v128) (local $r10 v128) (local $r11 v128)
  (local $r20 v128) (local $r21 v128) (local $r30 v128) (local $r31 v128)
  ;; one pass a term, 1 or more
  (loop $term
    (local.set $b0 (v128.load offset=0 (local.get $b)))
    (local.set $b1 (v128.load offset=16 (local.get $b)))
    (local.set $s (v128.load64_splat offset=0 (local.get $a)))
    (local.set $r00 (f64x2.add (local.get $r00) (f64x2.mul (local.get $s) (local.get $b0))))
    (local.set $r01 (f64x2.add (local.get $r01) (f64x2.mul (local.get $s) (local.get $b1))))
    (local.set $s (v128.load64_splat offset=8 (local.get $a)))
    (local.set $r10 (f64x2.add (local.get $r10) (f64x2.mul (local.get $s) (local.get $b0))))
    (local.set $r11 (f64x2.add (local.get $r11) (f64x2.mul (local.get $s) (local.get $b1))))
    (local.set $s (v128.load64_splat offset=16 (local.get $a)))
    (local.set $r20 (f64x2.add (local.get $r20) (f64x2.mul (local.get $s) (local.get $b0))))
    (local.set $r21 (f64x2.add (local.get $r21) (f64x2.mul (local.get $s) (local.get $b1))))
    (local.set $s (v128.load64_splat offset=24 (local.get $a)))
    (local.set $r30 (f64x2.add (local.get $r30) (f64x2.mul (local.get $s) (local.get $b0))))
    (local.set $r31 (f64x2.add (local.get $r31) (f64x2.mul (local.get $s) (local.get $b1))))
    (local.set $a (i32.add (local.get $a) (i32.const 32)))
    (local.set $b (i32.add (local.get $b) (i32.const 32)))
    (br_if $term (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
  (local.set $a (i32.add (local.get $c) (local.get $cr)))
  (local.set $b (i32.add (local.get $a) (local.get $cr)))
  (local.set $k (i32.add (local.get $b) (local.get $cr)))
  (if (local.get $lay)
    (then
      (v128.store offset=0 (local.get $c) (local.get $r00))
      (v128.store offset=16 (local.get $c) (local.get $r01))
      (v128.store offset=0 (local.get $a) (local.get $r10))
      (v128.store offset=16 (local.get $a) (local.get $r11))
      (v128.store offset=0 (local.get $b) (local.get $r20))
      (v128.store offset=16 (local.get $b) (local.get $r21))
      (v128.store offset=0 (local.get $k) (local.get $r30))
      (v128.store offset=16 (local.get $k) (local.get $r31)))
    (else
      (v128.store offset=0 (local.get $c) (f64x2.add (v128.load offset=0 (local.get $c)) (local.get $r00)))
      (v128.store offset=16 (local.get $c) (f64x2.add (v128.load offset=16 (local.get $c)) (local.get $r01)))
      (v128.store offset=0 (local.get $a) (f64x2.add (v128.load offset=0 (local.get $a)) (local.get $r10)))
      (v128.store offset=16 (local.get $a) (f64x2.add (v128.load offset=16 (local.get $a)) (local.get $r11)))
      (v128.store offset=0 (local.get $b) (f64x2.add (v128.load offset=0 (local.get $b)) (local.get $r20)))
      (v128.store offset=16 (local.get $b) (f64x2.add (v128.load offset=16 (local.get $b)) (local.get $r21)))
      (v128.store offset=0 (local.get $k) (f64x2.add (v128.load offset=0 (local.get $k)) (local.get $r30)))
      (v128.store offset=16 (local.get $k) (f64x2.add (v128.load offset=16 (local.get $k)) (local.get $r31))))))

;; $a4_edge(a, b, k, c, cr, lay, rows, cols): $a4_tile where the place holds rows by cols of the four by four
;; (referee `edge`): the sixteen sums go to $TILEA4 and the place takes its own.
;;   rows, cols: 1 or more; a number past 4 counts as 4.
(func $a4_edge (param $a i32) (param $b i32) (param $k i32) (param $c i32) (param $cr i32) (param $lay i32)
  (param $rows i32) (param $cols i32)
  (local $r i32) (local $l i32) (local $t i32) (local $p i32) (local $y f64)
  (call $a4_tile (local.get $a) (local.get $b) (local.get $k) (global.get $TILEA4) (i32.const 32) (i32.const 1))
  (if (i32.gt_u (local.get $rows) (i32.const 4)) (then (local.set $rows (i32.const 4))))
  (if (i32.gt_u (local.get $cols) (i32.const 4)) (then (local.set $cols (i32.const 4))))
  (loop $row
    (local.set $t (i32.add (global.get $TILEA4) (i32.shl (local.get $r) (i32.const 5))))
    (local.set $p (local.get $c))
    (local.set $l (local.get $cols))
    (loop $col
      (local.set $y (f64.load (local.get $t)))
      (if (i32.eqz (local.get $lay)) (then (local.set $y (f64.add (f64.load (local.get $p)) (local.get $y)))))
      (f64.store (local.get $p) (local.get $y))
      (local.set $t (i32.add (local.get $t) (i32.const 8)))
      (local.set $p (i32.add (local.get $p) (i32.const 8)))
      (br_if $col (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
    (local.set $c (i32.add (local.get $c) (local.get $cr)))
    (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $rows)))))

;; $a4_one(a, b, k, c, cr, lay, rows, cols): the tile or the edge, whichever the place holds (referee `one`).
(func $a4_one (param $a i32) (param $b i32) (param $k i32) (param $c i32) (param $cr i32) (param $lay i32)
  (param $rows i32) (param $cols i32)
  (if (i32.and (i32.ge_s (local.get $rows) (i32.const 4)) (i32.ge_s (local.get $cols) (i32.const 4)))
    (then
      (call $a4_tile (local.get $a) (local.get $b) (local.get $k) (local.get $c) (local.get $cr) (local.get $lay)))
    (else
      (call $a4_edge (local.get $a) (local.get $b) (local.get $k) (local.get $c) (local.get $cr) (local.get $lay)
        (local.get $rows) (local.get $cols)))))

;; $a4_blocks(a, na, b, nb, k, c, cr, lay): C += A B from packed sides (referee `blocks`).
;;   a, b: na rows and nb columns in fours, 32 k bytes a four. k: the terms, 1 to 128. c, cr, lay: as $a4_tile's.
;; The longer side runs outside, so that the shorter one stays near.
(func $a4_blocks (param $a i32) (param $na i32) (param $b i32) (param $nb i32) (param $k i32) (param $c i32)
  (param $cr i32) (param $lay i32)
  (local $i i32) (local $p i32) (local $to i32) (local $k32 i32)
  (local.set $k32 (i32.shl (local.get $k) (i32.const 5)))
  (if (i32.gt_u (local.get $na) (local.get $nb))
    (then
      ;; one pass four rows, inside it one four columns
      (loop $rows
        (local.set $p (local.get $b))
        (local.set $to (local.get $c))
        (local.set $i (local.get $nb))
        (loop $cols
          (call $a4_one (local.get $a) (local.get $p) (local.get $k) (local.get $to) (local.get $cr)
            (local.get $lay) (local.get $na) (local.get $i))
          (local.set $p (i32.add (local.get $p) (local.get $k32)))
          (local.set $to (i32.add (local.get $to) (i32.const 32)))
          (br_if $cols (i32.gt_s (local.tee $i (i32.sub (local.get $i) (i32.const 4))) (i32.const 0))))
        (local.set $a (i32.add (local.get $a) (local.get $k32)))
        (local.set $c (i32.add (local.get $c) (i32.shl (local.get $cr) (i32.const 2))))
        (br_if $rows (i32.gt_s (local.tee $na (i32.sub (local.get $na) (i32.const 4))) (i32.const 0)))))
    (else
      ;; one pass four columns, inside it one four rows
      (loop $cols
        (local.set $p (local.get $a))
        (local.set $to (local.get $c))
        (local.set $i (local.get $na))
        (loop $rows
          (call $a4_one (local.get $p) (local.get $b) (local.get $k) (local.get $to) (local.get $cr)
            (local.get $lay) (local.get $i) (local.get $nb))
          (local.set $p (i32.add (local.get $p) (local.get $k32)))
          (local.set $to (i32.add (local.get $to) (i32.shl (local.get $cr) (i32.const 2))))
          (br_if $rows (i32.gt_s (local.tee $i (i32.sub (local.get $i) (i32.const 4))) (i32.const 0))))
        (local.set $b (i32.add (local.get $b) (local.get $k32)))
        (local.set $c (i32.add (local.get $c) (i32.const 32)))
        (br_if $cols (i32.gt_s (local.tee $nb (i32.sub (local.get $nb) (i32.const 4))) (i32.const 0)))))))

;; $a4_fours(s, a, line, term, lines, k, out): a side of a product, times s, packed in fours: [line/4][term][4], 0
;; past the last line (referee `fours`).
;;   a: its first number. line, term: the bytes from a line to the next and from a term to the next. lines, k: 1 or
;;   more.
(func $a4_fours (param $s f64) (param $a i32) (param $line i32) (param $term i32) (param $lines i32) (param $k i32)
  (param $out i32)
  (local $w v128) (local $e i32) (local $r i32) (local $p i32) (local $q i32) (local $y f64)
  (local.set $w (f64x2.splat (local.get $s)))
  (block $done
    ;; one pass four whole lines
    (loop $four
      (br_if $done (i32.lt_s (local.get $lines) (i32.const 4)))
      (local.set $p (local.get $a))
      (local.set $e (local.get $k))
      (if (i32.eq (local.get $line) (i32.const 8))
        (then
          ;; the four lines side by side: one pass a term
          (loop $term
            (v128.store offset=0 (local.get $out) (f64x2.mul (local.get $w) (v128.load offset=0 (local.get $p))))
            (v128.store offset=16 (local.get $out)
              (f64x2.mul (local.get $w) (v128.load offset=16 (local.get $p))))
            (local.set $p (i32.add (local.get $p) (local.get $term)))
            (local.set $out (i32.add (local.get $out) (i32.const 32)))
            (br_if $term (local.tee $e (i32.sub (local.get $e) (i32.const 1))))))
        (else
          (local.set $q (i32.add (local.get $a) (i32.shl (local.get $line) (i32.const 1))))
          (loop $term
            (v128.store offset=0 (local.get $out)
              (f64x2.mul (local.get $w)
                (v128.load64_lane 1 (i32.add (local.get $p) (local.get $line))
                  (v128.load64_zero (local.get $p)))))
            (v128.store offset=16 (local.get $out)
              (f64x2.mul (local.get $w)
                (v128.load64_lane 1 (i32.add (local.get $q) (local.get $line))
                  (v128.load64_zero (local.get $q)))))
            (local.set $p (i32.add (local.get $p) (local.get $term)))
            (local.set $q (i32.add (local.get $q) (local.get $term)))
            (local.set $out (i32.add (local.get $out) (i32.const 32)))
            (br_if $term (local.tee $e (i32.sub (local.get $e) (i32.const 1)))))))
      (local.set $a (i32.add (local.get $a) (i32.shl (local.get $line) (i32.const 2))))
      (local.set $lines (i32.sub (local.get $lines) (i32.const 4)))
      (br $four)))
  ;; what is left, one to three lines: one pass a line of the four, inside it one a term
  (if (i32.gt_s (local.get $lines) (i32.const 0))
    (then
      (loop $line
        (local.set $p (local.get $a))
        (local.set $q (i32.add (local.get $out) (i32.shl (local.get $r) (i32.const 3))))
        (local.set $e (local.get $k))
        (loop $term
          (local.set $y (f64.const 0.0))
          (if (i32.lt_u (local.get $r) (local.get $lines))
            (then (local.set $y (f64.mul (local.get $s) (f64.load (local.get $p))))))
          (f64.store (local.get $q) (local.get $y))
          (local.set $p (i32.add (local.get $p) (local.get $term)))
          (local.set $q (i32.add (local.get $q) (i32.const 32)))
          (br_if $term (local.tee $e (i32.sub (local.get $e) (i32.const 1)))))
        (local.set $a (i32.add (local.get $a) (local.get $line)))
        (br_if $line (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (i32.const 4)))))))

;; $a4_prod(s, a, al, at, b, bl, bt, na, nb, n, c, cr): C += s A B (referee `prod`).
;;   s: a factor of A. a: A's first number; al, at: the bytes from a row of it to the next, and from a term of the
;;   summed letter to the next. b, bl, bt: the same of B and its columns. na, nb, n: rows, columns, terms. c: C's
;;   first number; cr: the bytes from a row of C to the next, a row's numbers side by side.
;; Must not break: the terms go by 128, each such run's sum is added to C on its own, in rising order.
(func $a4_prod (param $s f64) (param $a i32) (param $al i32) (param $at i32) (param $b i32) (param $bl i32)
  (param $bt i32) (param $na i32) (param $nb i32) (param $n i32) (param $c i32) (param $cr i32)
  (local $k i32) (local $i i32) (local $j i32) (local $rows i32) (local $cols i32)
  ;; one pass a run of terms
  (loop $run
    (local.set $k (select (local.get $n) (global.get $a4_RUN) (i32.lt_u (local.get $n) (global.get $a4_RUN))))
    (local.set $j (i32.const 0))
    ;; one pass 512 columns
    (loop $wide
      (local.set $cols (i32.sub (local.get $nb) (local.get $j)))
      (if (i32.gt_u (local.get $cols) (global.get $a4_COLS)) (then (local.set $cols (global.get $a4_COLS))))
      (call $a4_fours (f64.const 1.0) (i32.add (local.get $b) (i32.mul (local.get $j) (local.get $bl)))
        (local.get $bl) (local.get $bt) (local.get $cols) (local.get $k) (global.get $PBKA4))
      (local.set $i (i32.const 0))
      ;; one pass 32 rows
      (loop $deep
        (local.set $rows (i32.sub (local.get $na) (local.get $i)))
        (if (i32.gt_u (local.get $rows) (global.get $a4_ROWS)) (then (local.set $rows (global.get $a4_ROWS))))
        (call $a4_fours (local.get $s) (i32.add (local.get $a) (i32.mul (local.get $i) (local.get $al)))
          (local.get $al) (local.get $at) (local.get $rows) (local.get $k) (global.get $PAKA4))
        (call $a4_blocks (global.get $PAKA4) (local.get $rows) (global.get $PBKA4) (local.get $cols) (local.get $k)
          (i32.add (i32.add (local.get $c) (i32.mul (local.get $i) (local.get $cr)))
            (i32.shl (local.get $j) (i32.const 3)))
          (local.get $cr) (i32.const 0))
        (br_if $deep
          (i32.lt_u (local.tee $i (i32.add (local.get $i) (global.get $a4_ROWS))) (local.get $na))))
      (br_if $wide (i32.lt_u (local.tee $j (i32.add (local.get $j) (global.get $a4_COLS))) (local.get $nb))))
    (local.set $a (i32.add (local.get $a) (i32.mul (local.get $k) (local.get $at))))
    (local.set $b (i32.add (local.get $b) (i32.mul (local.get $k) (local.get $bt))))
    (br_if $run (local.tee $n (i32.sub (local.get $n) (local.get $k))))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B5 and B6: stage 0, second order, the energy

;; $a4_gather(): stage 0, the integrals with two, three and four filled orbitals, from the seam's square (referee
;; `gather`). Reads G and the sizes of $HA4. Writes $K1A4, $KXA4, $KLA4, $KMA4, $KNA4 and $KOA4.
(func $a4_gather
  (local $o i32) (local $v i32) (local $i i32) (local $a i32) (local $j i32) (local $row i32) (local $p i32)
  (local $q i32) (local $n i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $p (global.get $K1A4))
  (local.set $q (global.get $KMA4))
  ;; one pass an ia: its row of (ia|jb), then its row of (ki|ac)
  (loop $i
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $row (call $a4_row (i32.add (local.get $o) (local.get $a)) (local.get $i)))
      (local.set $j (i32.const 0))
      (loop $j
        (call $a4_line (local.get $p) (local.get $row) (local.get $j) (local.get $o) (local.get $v) (i32.const 8))
        (local.set $p (i32.add (local.get $p) (i32.load offset=88 (global.get $HA4))))
        (br_if $j (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
      (local.set $j (i32.const 0))
      (loop $k
        (call $a4_line (local.get $q) (call $a4_row (local.get $j) (local.get $i))
          (i32.add (local.get $o) (local.get $a)) (local.get $o) (local.get $v) (i32.const 8))
        (local.set $q (i32.add (local.get $q) (i32.load offset=88 (global.get $HA4))))
        (br_if $k (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (call $a4_cross (global.get $KXA4) (global.get $K1A4))
  (local.set $n (i32.load offset=48 (global.get $HA4)))
  (call $a4_blend (global.get $KLA4) (f64.const 2.0) (global.get $K1A4) (f64.const -1.0) (global.get $KXA4)
    (i32.mul (local.get $n) (local.get $n)))
  ;; one pass a ki, inside it one an l: (ki|lc), then (ki|lj)
  (local.set $p (global.get $KNA4))
  (local.set $q (global.get $KOA4))
  (local.set $n (i32.const 0))
  (loop $k
    (local.set $i (i32.const 0))
    (loop $i
      (local.set $row (call $a4_row (local.get $n) (local.get $i)))
      (local.set $j (i32.const 0))
      (loop $l
        (call $a4_line (local.get $p) (local.get $row) (local.get $j) (local.get $o) (local.get $v) (i32.const 8))
        (call $a4_line (local.get $q) (local.get $row) (local.get $j) (i32.const 0) (local.get $o) (i32.const 8))
        (local.set $p (i32.add (local.get $p) (i32.load offset=88 (global.get $HA4))))
        (local.set $q (i32.add (local.get $q) (i32.load offset=84 (global.get $HA4))))
        (br_if $l (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
      (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
    (br_if $k (i32.lt_u (local.tee $n (i32.add (local.get $n) (i32.const 1))) (local.get $o)))))

;; $a4_second() -> f64: second order's doubles into $XA4 behind no singles, and their energy (referee `second`).
;; Reads $K1A4 and the levels. Must not break: (ia|jb) over (e_i + e_j) - (e_a + e_b).
(func $a4_second (result f64)
  (local $o i32) (local $v i32) (local $i i32) (local $j i32) (local $a i32) (local $b i32) (local $x i32)
  (local $p i32) (local $ei i32) (local $ev i32) (local $two f64) (local $ea f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ei (i32.load offset=76 (global.get $HA4)))
  (local.set $ev (i32.add (local.get $ei) (i32.load offset=84 (global.get $HA4))))
  (call $a4_zero (global.get $XA4) (i32.load offset=92 (global.get $HA4)))
  (local.set $x (i32.add (global.get $XA4) (i32.load offset=92 (global.get $HA4))))
  ;; one pass a pair i >= j, inside it one an a and a b
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $two
        (f64.add
          (f64.load (i32.add (local.get $ei) (i32.shl (local.get $i) (i32.const 3))))
          (f64.load (i32.add (local.get $ei) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $p
          (i32.add
            (i32.add (global.get $K1A4)
              (i32.mul (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a))
                (i32.load offset=92 (global.get $HA4))))
            (i32.mul (local.get $j) (i32.load offset=88 (global.get $HA4)))))
        (local.set $ea (f64.load (i32.add (local.get $ev) (i32.shl (local.get $a) (i32.const 3)))))
        (local.set $b (i32.const 0))
        (loop $b
          (f64.store (local.get $x)
            (f64.div (f64.load (local.get $p))
              (f64.sub (local.get $two)
                (f64.add (local.get $ea)
                  (f64.load (i32.add (local.get $ev) (i32.shl (local.get $b) (i32.const 3))))))))
          (local.set $x (i32.add (local.get $x) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (br_if $b (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (call $a4_energy))

;; $a4_energy() -> f64: the correlation energy of $XA4, hartree (WIDE.md B6; referee `energy`).
;; Must not break: a sum from +0.0 a pair i >= j over the rows a, a row's doubles plus t_i^a times its singles; the
;; pair's sum once, or added to itself where i > j; the pairs in their order.
(func $a4_energy (result f64)
  (local $o i32) (local $v i32) (local $v8 i32) (local $i i32) (local $j i32) (local $a i32) (local $x i32)
  (local $l i32) (local $xi i32) (local $xj i32) (local $p f64) (local $e f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $x (i32.add (global.get $XA4) (i32.load offset=92 (global.get $HA4))))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $l
        (i32.add
          (i32.add (global.get $KLA4)
            (i32.mul (i32.mul (local.get $i) (local.get $v)) (i32.load offset=92 (global.get $HA4))))
          (i32.mul (local.get $j) (local.get $v8))))
      (local.set $xi (i32.add (global.get $XA4) (i32.mul (local.get $i) (local.get $v8))))
      (local.set $xj (i32.add (global.get $XA4) (i32.mul (local.get $j) (local.get $v8))))
      (local.set $p (f64.const 0.0))
      (local.set $a (local.get $v))
      (loop $a
        (local.set $p
          (f64.add (local.get $p)
            (f64.add
              (call $a4_dot (local.get $x) (local.get $l) (local.get $v))
              (f64.mul (f64.load (local.get $xi)) (call $a4_dot (local.get $xj) (local.get $l) (local.get $v))))))
        (local.set $x (i32.add (local.get $x) (local.get $v8)))
        (local.set $xi (i32.add (local.get $xi) (i32.const 8)))
        (local.set $l (i32.add (local.get $l) (i32.load offset=92 (global.get $HA4))))
        (br_if $a (local.tee $a (i32.sub (local.get $a) (i32.const 1)))))
      (if (i32.gt_u (local.get $i) (local.get $j))
        (then (local.set $p (f64.add (local.get $p) (local.get $p)))))
      (local.set $e (f64.add (local.get $e) (local.get $p)))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (local.get $e))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B6: the mixing of eight cycles

;; $a4_step(slot, have) -> f64: the step of a slot, its products with every step kept, and its length (referee
;; `step`).
;;   slot: 0 to 7, the slot just written. have: the slots written, 1 to 8.
;; Reads $MIXA4 and $XA4. Writes the slot's step, eight slots behind its result, and its row and column of $GRAMA4.
(func $a4_step (param $slot i32) (param $have i32) (result f64)
  (local $nx i32) (local $nx8 i32) (local $new i32) (local $old i32) (local $me i32) (local $r i32) (local $y f64)
  (local.set $nx (i32.load offset=72 (global.get $HA4)))
  (local.set $nx8 (i32.load offset=100 (global.get $HA4)))
  (local.set $new (i32.add (global.get $MIXA4) (i32.mul (local.get $slot) (local.get $nx8))))
  (local.set $old (i32.add (global.get $MIXA4) (i32.shl (local.get $nx8) (i32.const 3))))
  (local.set $me (i32.add (local.get $new) (i32.shl (local.get $nx8) (i32.const 3))))
  (call $a4_blend (local.get $me) (f64.const 1.0) (local.get $new) (f64.const -1.0) (global.get $XA4)
    (local.get $nx))
  ;; one pass a slot; 64 bytes a row of eight
  (loop $slots
    (local.set $y (call $a4_dot (local.get $me) (local.get $old) (local.get $nx)))
    (f64.store
      (i32.add (global.get $GRAMA4)
        (i32.shl (i32.add (i32.shl (local.get $slot) (i32.const 3)) (local.get $r)) (i32.const 3)))
      (local.get $y))
    (f64.store
      (i32.add (global.get $GRAMA4)
        (i32.shl (i32.add (i32.shl (local.get $r) (i32.const 3)) (local.get $slot)) (i32.const 3)))
      (local.get $y))
    (local.set $old (i32.add (local.get $old) (local.get $nx8)))
    (br_if $slots (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $have))))
  (f64.sqrt (f64.load (i32.add (global.get $GRAMA4) (i32.mul (local.get $slot) (i32.const 72))))))

;; $a4_mingle(slot, have): the next amplitudes, the slots' results by the weights that make their steps' sum shortest
;; (referee `mingle`).
;;   slot, have: as $a4_step's.
;; Reads $GRAMA4 and $MIXA4. Writes $LINEA4 and $XA4.
;; Must not break: the matrix is scaled to 1 on its diagonal and its ninth column holds the scales; the slot just
;; written is the first pivot, then the largest diagonal left over 2^-40, the first of equals; a pivot's column is
;; taken from every other row over all nine numbers; the weights' sum runs over all the slots.
(func $a4_mingle (param $slot i32) (param $have i32)
  (local $r i32) (local $c i32) (local $k i32) (local $turn i32) (local $used i32) (local $row i32) (local $piv i32)
  (local $most f64) (local $f f64) (local $y f64) (local $sum f64)
  ;; the scales at @576, 8 rows of 72 bytes on
  (loop $scale
    (f64.store offset=576 (i32.add (global.get $LINEA4) (i32.shl (local.get $k) (i32.const 3)))
      (f64.div (f64.const 1.0)
        (f64.sqrt (f64.load (i32.add (global.get $GRAMA4) (i32.mul (local.get $k) (i32.const 72)))))))
    (br_if $scale (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $have))))
  ;; the matrix: a row's scale first, then a column's
  (loop $row
    (local.set $row (i32.add (global.get $LINEA4) (i32.mul (local.get $r) (i32.const 72))))
    (local.set $f (f64.load offset=576 (i32.add (global.get $LINEA4) (i32.shl (local.get $r) (i32.const 3)))))
    (local.set $c (i32.const 0))
    (loop $col
      (f64.store (i32.add (local.get $row) (i32.shl (local.get $c) (i32.const 3)))
        (f64.mul
          (f64.mul
            (f64.load
              (i32.add (global.get $GRAMA4)
                (i32.shl (i32.add (i32.shl (local.get $r) (i32.const 3)) (local.get $c)) (i32.const 3))))
            (local.get $f))
          (f64.load offset=576 (i32.add (global.get $LINEA4) (i32.shl (local.get $c) (i32.const 3))))))
      (br_if $col (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $have))))
    (f64.store offset=64 (local.get $row) (local.get $f))
    (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $have))))
  ;; one pass a pivot; a bit of used is a slot that was one
  (block $over
    (loop $turn
      (local.set $k (i32.const 8))
      (if (i32.eqz (local.get $turn))
        (then (local.set $k (local.get $slot)))
        (else
          (local.set $most (global.get $a4_M40))
          (local.set $r (i32.const 0))
          (loop $seek
            (if (i32.eqz (i32.and (i32.shr_u (local.get $used) (local.get $r)) (i32.const 1)))
              (then
                (local.set $y (f64.load (i32.add (global.get $LINEA4) (i32.mul (local.get $r) (i32.const 80)))))
                (if (f64.gt (local.get $y) (local.get $most))
                  (then
                    (local.set $most (local.get $y))
                    (local.set $k (local.get $r))))))
            (br_if $seek (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $have))))))
      (br_if $over (i32.eq (local.get $k) (i32.const 8)))
      (local.set $used (i32.or (local.get $used) (i32.shl (i32.const 1) (local.get $k))))
      (local.set $piv (i32.add (global.get $LINEA4) (i32.mul (local.get $k) (i32.const 72))))
      (local.set $r (i32.const 0))
      (loop $clear
        (if (i32.ne (local.get $r) (local.get $k))
          (then
            (local.set $row (i32.add (global.get $LINEA4) (i32.mul (local.get $r) (i32.const 72))))
            (local.set $f
              (f64.div
                (f64.load (i32.add (local.get $row) (i32.shl (local.get $k) (i32.const 3))))
                (f64.load (i32.add (local.get $piv) (i32.shl (local.get $k) (i32.const 3))))))
            (local.set $c (i32.const 0))
            (loop $nine
              (f64.store (i32.add (local.get $row) (local.get $c))
                (f64.sub
                  (f64.load (i32.add (local.get $row) (local.get $c)))
                  (f64.mul (local.get $f) (f64.load (i32.add (local.get $piv) (local.get $c))))))
              (br_if $nine (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 8))) (i32.const 72))))))
        (br_if $clear (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $have))))
      (br_if $turn (i32.lt_u (local.tee $turn (i32.add (local.get $turn) (i32.const 1))) (local.get $have)))))
  ;; the weights at @640: the ninth column over the diagonal, times the scale; 0 for a slot that was no pivot
  (local.set $k (i32.const 0))
  (loop $weight
    (local.set $row (i32.add (global.get $LINEA4) (i32.shl (local.get $k) (i32.const 3))))
    (local.set $y (f64.const 0.0))
    (if (i32.and (i32.shr_u (local.get $used) (local.get $k)) (i32.const 1))
      (then
        (local.set $y
          (f64.mul
            (f64.div
              (f64.load offset=64 (i32.add (global.get $LINEA4) (i32.mul (local.get $k) (i32.const 72))))
              (f64.load (i32.add (global.get $LINEA4) (i32.mul (local.get $k) (i32.const 80)))))
            (f64.load offset=576 (local.get $row))))))
    (f64.store offset=640 (local.get $row) (local.get $y))
    (local.set $sum (f64.add (local.get $sum) (local.get $y)))
    (br_if $weight (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $have))))
  (call $a4_zero (global.get $XA4) (i32.load offset=100 (global.get $HA4)))
  (local.set $k (i32.const 0))
  (loop $slots
    (call $a4_add (global.get $XA4)
      (f64.div
        (f64.load offset=640 (i32.add (global.get $LINEA4) (i32.shl (local.get $k) (i32.const 3))))
        (local.get $sum))
      (i32.add (global.get $MIXA4) (i32.mul (local.get $k) (i32.load offset=100 (global.get $HA4))))
      (i32.load offset=72 (global.get $HA4)))
    (br_if $slots (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $have)))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B6: one cycle, by the nine steps of the referee's head

;; $a4_squares(): step 1, the doubles as squares: $TA4, $TXA4 and $UA4 from $XA4 (referee `cycle`, 1).
(func $a4_squares
  (local $o i32) (local $v i32) (local $v8 i32) (local $ov8 i32) (local $i i32) (local $j i32) (local $a i32)
  (local $b i32) (local $x i32) (local $p i32) (local $q i32) (local $n i32) (local $y f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $x (i32.add (global.get $XA4) (local.get $ov8)))
  ;; one pass a pair i >= j and an a: p walks along row ia from jb, q down the rows jb at place ia
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $n (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)))
        (local.set $p
          (i32.add (i32.add (global.get $TA4) (i32.mul (local.get $n) (local.get $ov8)))
            (i32.mul (local.get $j) (local.get $v8))))
        (local.set $q
          (i32.add
            (i32.add (global.get $TA4) (i32.mul (i32.mul (local.get $j) (local.get $v)) (local.get $ov8)))
            (i32.shl (local.get $n) (i32.const 3))))
        (local.set $b (local.get $v))
        (if (i32.eq (local.get $i) (local.get $j))
          (then (call $a4_copy (local.get $p) (local.get $x) (local.get $v8))
            (local.set $x (i32.add (local.get $x) (local.get $v8))))
          (else
            (loop $b
              (local.set $y (f64.load (local.get $x)))
              (f64.store (local.get $p) (local.get $y))
              (f64.store (local.get $q) (local.get $y))
              (local.set $x (i32.add (local.get $x) (i32.const 8)))
              (local.set $p (i32.add (local.get $p) (i32.const 8)))
              (local.set $q (i32.add (local.get $q) (local.get $ov8)))
              (br_if $b (local.tee $b (i32.sub (local.get $b) (i32.const 1)))))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (call $a4_cross (global.get $TXA4) (global.get $TA4))
  (local.set $n (i32.load offset=48 (global.get $HA4)))
  (call $a4_blend (global.get $UA4) (f64.const 2.0) (global.get $TA4) (f64.const -1.0) (global.get $TXA4)
    (i32.mul (local.get $n) (local.get $n))))

;; $a4_field(): step 2, the field of the singles, $JOVA4 and $JOOA4, and the singles' first terms, J_ai + u_ik^ac
;; J_kc, into $RAA4 (referee `cycle`, 2).
;; Must not break: J_ki is twice one product over all lc less the sum over l, from +0.0, of the crossed ones; J_ai is
;; twice (ia|kc) t less (ki|ac) t.
(func $a4_field
  (local $o i32) (local $v i32) (local $ov i32) (local $v8 i32) (local $ov8 i32) (local $k i32) (local $i i32)
  (local $l i32) (local $a i32) (local $p i32) (local $y f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (loop $kc
    (f64.store (i32.add (global.get $JOVA4) (i32.shl (local.get $k) (i32.const 3)))
      (call $a4_dot (i32.add (global.get $KLA4) (i32.mul (local.get $k) (local.get $ov8))) (global.get $XA4)
        (local.get $ov)))
    (br_if $kc (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $ov))))
  (local.set $k (i32.const 0))
  (loop $k
    (local.set $i (i32.const 0))
    (loop $i
      (local.set $y (f64.const 0.0))
      (local.set $l (i32.const 0))
      (loop $l
        (local.set $y
          (f64.add (local.get $y)
            (call $a4_dot
              (i32.add
                (i32.add (global.get $KNA4)
                  (i32.mul (i32.add (i32.mul (local.get $l) (local.get $o)) (local.get $i)) (local.get $ov8)))
                (i32.mul (local.get $k) (local.get $v8)))
              (i32.add (global.get $XA4) (i32.mul (local.get $l) (local.get $v8)))
              (local.get $v))))
        (br_if $l (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $o))))
      (local.set $p (i32.add (i32.mul (local.get $k) (local.get $o)) (local.get $i)))
      (f64.store (i32.add (global.get $JOOA4) (i32.shl (local.get $p) (i32.const 3)))
        (f64.sub
          (f64.mul (f64.const 2.0)
            (call $a4_dot (i32.add (global.get $KNA4) (i32.mul (local.get $p) (local.get $ov8))) (global.get $XA4)
              (local.get $ov)))
          (local.get $y)))
      (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
    (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
  ;; one pass an ia; p is the bytes before its row in a square
  (local.set $p (i32.const 0))
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $a (i32.const 0))
    (loop $a
      (f64.store
        (i32.add (global.get $RAA4)
          (i32.shl (i32.add (i32.mul (local.get $a) (local.get $o)) (local.get $i)) (i32.const 3)))
        (f64.add
          (f64.sub
            (f64.mul (f64.const 2.0)
              (call $a4_dot (i32.add (global.get $K1A4) (local.get $p)) (global.get $XA4) (local.get $ov)))
            (call $a4_dot (i32.add (global.get $KMA4) (local.get $p)) (global.get $XA4) (local.get $ov)))
          (call $a4_dot (i32.add (global.get $UA4) (local.get $p)) (global.get $JOVA4) (local.get $ov))))
      (local.set $p (i32.add (local.get $p) (local.get $ov8)))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_thirds(): step 3, the integrals with three empty orbitals, one k at a time, read from G and not kept (referee
;; `cycle`, 3).
;; Reads G, $KMA4, $UA4 and the singles. Writes $SIDEA4, $TMPA4, $KVA4, $SQA4; the first two terms of $XRA4; $EA4;
;; adds u_ki^cd (ad|kc) to $RAA4; $JVVA4.
(func $a4_thirds
  (local $o i32) (local $v i32) (local $v8 i32) (local $ov8 i32) (local $nv i32) (local $nv8 i32) (local $k i32)
  (local $d i32) (local $a i32) (local $c i32) (local $i i32) (local $p i32) (local $q i32) (local $row i32)
  (local $kc i32) (local $y f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $nv (i32.load offset=68 (global.get $HA4)))
  (local.set $nv8 (i32.shl (local.get $nv) (i32.const 3)))
  (call $a4_zero (global.get $SQA4) (local.get $nv8))
  (loop $k
    ;; the triangle (kd|ac), a >= c, a row a d; and J_ac's first part, 2 t_k^d (kd|ac)
    (local.set $p (global.get $SIDEA4))
    (local.set $d (i32.const 0))
    (loop $d
      (local.set $row (call $a4_row (i32.add (local.get $o) (local.get $d)) (local.get $k)))
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $c (i32.shl (i32.add (local.get $a) (i32.const 1)) (i32.const 3)))
        (call $a4_copy (local.get $p)
          (i32.add (local.get $row)
            (i32.shl (call $a4_tri (i32.add (local.get $o) (local.get $a)) (local.get $o)) (i32.const 3)))
          (local.get $c))
        (local.set $p (i32.add (local.get $p) (local.get $c)))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (call $a4_add (global.get $SQA4)
        (f64.mul (f64.const 2.0)
          (f64.load
            (i32.add (global.get $XA4)
              (i32.shl (i32.add (i32.mul (local.get $k) (local.get $v)) (local.get $d)) (i32.const 3)))))
        (i32.add (global.get $SIDEA4) (i32.mul (local.get $d) (local.get $nv8))) (local.get $nv))
      (br_if $d (i32.lt_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (local.get $v))))
    ;; X takes (ki|ac) + t_i^d (kd|ac)
    (call $a4_zero (global.get $TMPA4) (i32.mul (local.get $o) (local.get $nv8)))
    (call $a4_prod (f64.const 1.0)
      (global.get $XA4) (local.get $v8) (i32.const 8)
      (global.get $SIDEA4) (i32.const 8) (local.get $nv8)
      (local.get $o) (local.get $nv) (local.get $v)
      (global.get $TMPA4) (local.get $nv8))
    (local.set $i (i32.const 0))
    (loop $i
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $row
          (i32.add
            (i32.mul (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)) (local.get $ov8))
            (i32.mul (local.get $k) (local.get $v8))))
        ;; p is the place of ac in the triangle: side by side up to a, then a row further each
        (local.set $p
          (i32.add
            (i32.add (global.get $TMPA4) (i32.mul (local.get $i) (local.get $nv8)))
            (i32.shl (call $a4_tri (local.get $a) (i32.const 0)) (i32.const 3))))
        (local.set $c (i32.const 0))
        (loop $c
          (f64.store (i32.add (global.get $XRA4) (local.get $row))
            (f64.add (f64.load (i32.add (global.get $KMA4) (local.get $row))) (f64.load (local.get $p))))
          (local.set $row (i32.add (local.get $row) (i32.const 8)))
          (local.set $c (i32.add (local.get $c) (i32.const 1)))
          (local.set $p
            (i32.add (local.get $p)
              (select (i32.const 8) (i32.shl (local.get $c) (i32.const 3))
                (i32.le_u (local.get $c) (local.get $a)))))
          (br_if $c (i32.lt_u (local.get $c) (local.get $v))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
    ;; one pass a c: the square (ad|kc); its product with the singles to row kc; and u_ki^cd (ad|kc) to the singles
    (local.set $c (i32.const 0))
    (loop $c
      (local.set $kc
        (i32.mul (i32.add (i32.mul (local.get $k) (local.get $v)) (local.get $c)) (local.get $ov8)))
      (call $a4_spread (global.get $KVA4)
        (i32.add (global.get $SIDEA4) (i32.mul (local.get $c) (local.get $nv8))))
      (call $a4_zero (i32.add (global.get $EA4) (local.get $kc)) (local.get $ov8))
      (call $a4_prod (f64.const 1.0)
        (global.get $XA4) (local.get $v8) (i32.const 8)
        (global.get $KVA4) (local.get $v8) (i32.const 8)
        (local.get $o) (local.get $v) (local.get $v)
        (i32.add (global.get $EA4) (local.get $kc)) (local.get $v8))
      (call $a4_prod (f64.const 1.0)
        (global.get $KVA4) (local.get $v8) (i32.const 8)
        (i32.add (global.get $UA4) (local.get $kc)) (local.get $v8) (i32.const 8)
        (local.get $v) (local.get $o) (local.get $v)
        (global.get $RAA4) (i32.load offset=84 (global.get $HA4)))
      (br_if $c (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
    (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
  ;; J_ac = 2 t_k^d (kd|ac) - t_k^d (ad|kc), the second a sum over k from +0.0
  (local.set $row (i32.add (i32.mul (local.get $v) (local.get $ov8)) (local.get $v8)))
  (local.set $q (global.get $JVVA4))
  (local.set $a (i32.const 0))
  (loop $a
    (local.set $c (i32.const 0))
    (loop $c
      (local.set $p
        (i32.add (i32.add (global.get $EA4) (i32.mul (local.get $c) (local.get $ov8)))
          (i32.shl (local.get $a) (i32.const 3))))
      (local.set $y (f64.const 0.0))
      (local.set $k (local.get $o))
      (loop $k
        (local.set $y (f64.add (local.get $y) (f64.load (local.get $p))))
        (local.set $p (i32.add (local.get $p) (local.get $row)))
        (br_if $k (local.tee $k (i32.sub (local.get $k) (i32.const 1)))))
      (f64.store (local.get $q)
        (f64.sub
          (f64.load
            (i32.add (global.get $SQA4) (i32.shl (call $a4_tri (local.get $a) (local.get $c)) (i32.const 3))))
          (local.get $y)))
      (local.set $q (i32.add (local.get $q) (i32.const 8)))
      (br_if $c (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
    (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v)))))

;; $a4_dress(): steps 4 and 5: K_ac, P_bc and Q_kj, then what is left of the singles (referee `cycle`, 4 and 5).
;; Reads $JVVA4, $JOVA4, $JOOA4, $UA4, $K1A4, $KNA4 and the singles. Writes $KVA4, $PVA4, $QOA4; adds to $RAA4.
(func $a4_dress
  (local $o i32) (local $v i32) (local $ov i32) (local $o8 i32) (local $v8 i32) (local $ov8 i32) (local $vv8 i32)
  (local $deep i32) (local $k i32) (local $p i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $o8 (i32.load offset=84 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $vv8 (i32.load offset=96 (global.get $HA4)))
  ;; the bytes of a k in a square, v rows
  (local.set $deep (i32.mul (local.get $v) (local.get $ov8)))
  ;; K_ac = J_ac - u_kl^ad (ld|kc)
  (call $a4_copy (global.get $KVA4) (global.get $JVVA4) (local.get $vv8))
  (loop $k
    (local.set $p (i32.mul (local.get $k) (local.get $deep)))
    (call $a4_prod (f64.const -1.0)
      (i32.add (global.get $UA4) (local.get $p)) (local.get $ov8) (i32.const 8)
      (i32.add (global.get $K1A4) (local.get $p)) (local.get $ov8) (i32.const 8)
      (local.get $v) (local.get $v) (local.get $ov)
      (global.get $KVA4) (local.get $v8))
    (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
  ;; P_bc = K_bc - t_k^b J_kc
  (call $a4_copy (global.get $PVA4) (global.get $KVA4) (local.get $vv8))
  (call $a4_prod (f64.const -1.0)
    (global.get $XA4) (i32.const 8) (local.get $v8)
    (global.get $JOVA4) (i32.const 8) (local.get $v8)
    (local.get $v) (local.get $v) (local.get $o)
    (global.get $PVA4) (local.get $v8))
  ;; Q_kj = J_kj + t_j^c J_kc + u_lj^cd (kd|lc)
  (call $a4_copy (global.get $QOA4) (global.get $JOOA4) (i32.mul (local.get $o) (local.get $o8)))
  (call $a4_prod (f64.const 1.0)
    (global.get $JOVA4) (local.get $v8) (i32.const 8)
    (global.get $XA4) (local.get $v8) (i32.const 8)
    (local.get $o) (local.get $o) (local.get $v)
    (global.get $QOA4) (local.get $o8))
  (call $a4_prod (f64.const 1.0)
    (global.get $K1A4) (local.get $deep) (i32.const 8)
    (global.get $UA4) (local.get $deep) (i32.const 8)
    (local.get $o) (local.get $o) (i32.mul (local.get $v) (local.get $ov))
    (global.get $QOA4) (local.get $o8))
  ;; the singles: t_i^c K_ac, less t_k^a Q_ki, less u_kl^ac (ki|lc)
  (call $a4_prod (f64.const 1.0)
    (global.get $KVA4) (local.get $v8) (i32.const 8)
    (global.get $XA4) (local.get $v8) (i32.const 8)
    (local.get $v) (local.get $o) (local.get $v)
    (global.get $RAA4) (local.get $o8))
  (call $a4_prod (f64.const -1.0)
    (global.get $XA4) (i32.const 8) (local.get $v8)
    (global.get $QOA4) (i32.const 8) (local.get $o8)
    (local.get $v) (local.get $o) (local.get $o)
    (global.get $RAA4) (local.get $o8))
  (local.set $k (i32.const 0))
  (loop $l
    (call $a4_prod (f64.const -1.0)
      (i32.add (global.get $UA4) (i32.mul (local.get $k) (local.get $deep))) (local.get $ov8) (i32.const 8)
      (i32.add (global.get $KNA4) (i32.mul (i32.mul (local.get $k) (local.get $o)) (local.get $ov8)))
      (local.get $ov8) (i32.const 8)
      (local.get $v) (local.get $o) (local.get $ov)
      (global.get $RAA4) (local.get $o8))
    (br_if $l (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o)))))

;; $a4_ring(from, f, g): a ring's left side, $ARA4[ia][ld] = f from[ia][ld] + g (t_i^d t_l^a) (referee `cycle`, 6).
(func $a4_ring (param $from i32) (param $f f64) (param $g f64)
  (local $o i32) (local $v i32) (local $v8 i32) (local $i i32) (local $a i32) (local $l i32) (local $d i32)
  (local $to i32) (local $xi i32) (local $x i32) (local $fs v128) (local $gs v128) (local $p v128)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $fs (f64x2.splat (local.get $f)))
  (local.set $gs (f64x2.splat (local.get $g)))
  (local.set $to (global.get $ARA4))
  (loop $i
    (local.set $xi (i32.add (global.get $XA4) (i32.mul (local.get $i) (local.get $v8))))
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $l (i32.const 0))
      (loop $l
        ;; p is t_l^a, and one pass is two d; an odd last d stands alone
        (local.set $p
          (v128.load64_splat
            (i32.add (global.get $XA4)
              (i32.shl (i32.add (i32.mul (local.get $l) (local.get $v)) (local.get $a)) (i32.const 3)))))
        (local.set $x (local.get $xi))
        (local.set $d (local.get $v))
        (block $done
          (loop $two
            (br_if $done (i32.lt_u (local.get $d) (i32.const 2)))
            (v128.store (local.get $to)
              (f64x2.add
                (f64x2.mul (local.get $fs) (v128.load (local.get $from)))
                (f64x2.mul (local.get $gs) (f64x2.mul (v128.load (local.get $x)) (local.get $p)))))
            (local.set $to (i32.add (local.get $to) (i32.const 16)))
            (local.set $from (i32.add (local.get $from) (i32.const 16)))
            (local.set $x (i32.add (local.get $x) (i32.const 16)))
            (local.set $d (i32.sub (local.get $d) (i32.const 2)))
            (br $two)))
        (if (local.get $d)
          (then
            (f64.store (local.get $to)
              (f64.add
                (f64.mul (local.get $f) (f64.load (local.get $from)))
                (f64.mul (local.get $g)
                  (f64.mul (f64.load (local.get $x)) (f64x2.extract_lane 0 (local.get $p))))))
            (local.set $to (i32.add (local.get $to) (i32.const 8)))
            (local.set $from (i32.add (local.get $from) (i32.const 8)))))
        (br_if $l (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $o))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_square(s, a, b, c): c += s a b over whole squares, b taken across its rows.
(func $a4_square (param $s f64) (param $a i32) (param $b i32) (param $c i32)
  (local $ov i32) (local $ov8 i32)
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (call $a4_prod (local.get $s)
    (local.get $a) (local.get $ov8) (i32.const 8)
    (local.get $b) (i32.const 8) (local.get $ov8)
    (local.get $ov) (local.get $ov) (local.get $ov)
    (local.get $c) (local.get $ov8)))

;; $a4_rings(): step 6 and the first half of 7: X and half of Y; then s = (Y / 2) u, and Z = X t in Y's place; then
;; P and Q into s (referee `cycle`, 6 and 7).
;; Reads $KNA4, $K1A4, $KXA4, $KLA4, $EA4, $TA4, $TXA4, $UA4, $PVA4, $QOA4 and the singles. Writes $XRA4, $YRA4, $SA4,
;; $ARA4 and $SQA4.
;; Must not break: the products of two singles stand in the rings' left sides, so X at step 6's middle is without
;; them, and Y takes that X.
(func $a4_rings
  (local $o i32) (local $v i32) (local $ov i32) (local $o8 i32) (local $v8 i32) (local $ov8 i32) (local $deep i32)
  (local $i i32) (local $k i32) (local $a i32) (local $c i32) (local $p i32) (local $q i32) (local $e i32)
  (local $size i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $o8 (i32.load offset=84 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $deep (i32.mul (local.get $v) (local.get $ov8)))
  (local.set $size (i32.mul (local.get $ov) (local.get $ov8)))
  (loop $i
    ;; X less t_l^a (ki|lc), a square of v by v a k
    (local.set $k (i32.const 0))
    (loop $k
      (call $a4_zero (global.get $SQA4) (i32.load offset=96 (global.get $HA4)))
      (call $a4_prod (f64.const 1.0)
        (global.get $XA4) (i32.const 8) (local.get $v8)
        (i32.add (global.get $KNA4)
          (i32.mul (i32.add (i32.mul (local.get $k) (local.get $o)) (local.get $i)) (local.get $ov8)))
        (i32.const 8) (local.get $v8)
        (local.get $v) (local.get $v) (local.get $o)
        (global.get $SQA4) (local.get $v8))
      (local.set $p
        (i32.add (i32.add (global.get $XRA4) (i32.mul (local.get $i) (local.get $deep)))
          (i32.mul (local.get $k) (local.get $v8))))
      (local.set $q (global.get $SQA4))
      (local.set $a (local.get $v))
      (loop $a
        (call $a4_blend (local.get $p) (f64.const 1.0) (local.get $p) (f64.const -1.0) (local.get $q)
          (local.get $v))
        (local.set $p (i32.add (local.get $p) (local.get $ov8)))
        (local.set $q (i32.add (local.get $q) (local.get $v8)))
        (br_if $a (local.tee $a (i32.sub (local.get $a) (i32.const 1)))))
      (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
    ;; half of Y takes (ia|kc) + t_i^d (ad|kc), less half of X; one pass an a, inside it one a kc
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $p
        (i32.mul (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)) (local.get $ov8)))
      (local.set $e
        (i32.add (global.get $EA4)
          (i32.shl (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)) (i32.const 3))))
      (local.set $c (local.get $ov))
      (loop $kc
        (f64.store (i32.add (global.get $YRA4) (local.get $p))
          (f64.sub
            (f64.add (f64.load (i32.add (global.get $K1A4) (local.get $p))) (f64.load (local.get $e)))
            (f64.mul (f64.const 0.5) (f64.load (i32.add (global.get $XRA4) (local.get $p))))))
        (local.set $p (i32.add (local.get $p) (i32.const 8)))
        (local.set $e (i32.add (local.get $e) (local.get $ov8)))
        (br_if $kc (local.tee $c (i32.sub (local.get $c) (i32.const 1)))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    ;; less t_l^a (li|kc)
    (call $a4_prod (f64.const -1.0)
      (global.get $XA4) (i32.const 8) (local.get $v8)
      (i32.add (global.get $KNA4) (i32.mul (local.get $i) (local.get $ov8)))
      (i32.const 8) (i32.mul (local.get $o) (local.get $ov8))
      (local.get $v) (local.get $ov) (local.get $o)
      (i32.add (global.get $YRA4) (i32.mul (local.get $i) (local.get $deep))) (local.get $ov8))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  ;; X less (t_li^ad / 2 + t_i^d t_l^a) (kd|lc)
  (call $a4_ring (global.get $TXA4) (f64.const 0.5) (f64.const 1.0))
  (call $a4_square (f64.const -1.0) (global.get $ARA4) (global.get $KXA4) (global.get $XRA4))
  ;; half of Y and (u_il^ad / 4 - t_l^a t_i^d / 2) [2(ld|kc) - (lc|kd)]
  (call $a4_ring (global.get $UA4) (f64.const 0.25) (f64.const -0.5))
  (call $a4_square (f64.const 1.0) (global.get $ARA4) (global.get $KLA4) (global.get $YRA4))
  ;; s = (Y / 2) u, then Z = X t in Y's place
  (call $a4_zero (global.get $SA4) (local.get $size))
  (call $a4_square (f64.const 1.0) (global.get $YRA4) (global.get $UA4) (global.get $SA4))
  (call $a4_zero (global.get $YRA4) (local.get $size))
  (call $a4_square (f64.const 1.0) (global.get $XRA4) (global.get $TXA4) (global.get $YRA4))
  ;; t_ij^ac P_bc, less t_ik^ab Q_kj
  (call $a4_prod (f64.const 1.0)
    (global.get $TA4) (local.get $v8) (i32.const 8)
    (global.get $PVA4) (local.get $v8) (i32.const 8)
    (i32.mul (local.get $ov) (local.get $o)) (local.get $v) (local.get $v)
    (global.get $SA4) (local.get $v8))
  (call $a4_prod (f64.const -1.0)
    (global.get $QOA4) (i32.const 8) (local.get $o8)
    (global.get $TA4) (i32.const 8) (local.get $deep)
    (local.get $o) (i32.mul (local.get $v) (local.get $ov)) (local.get $o)
    (global.get $SA4) (local.get $deep)))

;; $a4_starts(): the rest of step 7: what $HKA4, $W4A4 and the slot's doubles hold before the ladder (referee
;; `cycle`, 7).
;; Reads $KNA4, $KOA4, $K1A4, $KMA4, $EA4 and the singles. Writes $HKA4, $W4A4, $TMPA4 and the slot at @108.
(func $a4_starts
  (local $o i32) (local $v i32) (local $ov i32) (local $oo i32) (local $o8 i32) (local $v8 i32) (local $ov8 i32)
  (local $oo8 i32) (local $i i32) (local $j i32) (local $k i32) (local $l i32) (local $a i32) (local $p i32)
  (local $q i32) (local $r i32) (local $to i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $oo (i32.load offset=52 (global.get $HA4)))
  (local.set $o8 (i32.load offset=84 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $oo8 (i32.shl (local.get $oo) (i32.const 3)))
  ;; hk[k][i][j][b] = (ki|jb) + t_i^c (kc|jb) + t_j^d (ki|bd)
  (call $a4_copy (global.get $HKA4) (global.get $KNA4) (i32.mul (local.get $oo) (local.get $ov8)))
  (call $a4_zero (global.get $TMPA4) (i32.mul (local.get $oo) (local.get $ov8)))
  (loop $k
    (call $a4_prod (f64.const 1.0)
      (global.get $XA4) (local.get $v8) (i32.const 8)
      (i32.add (global.get $K1A4) (i32.mul (i32.mul (local.get $k) (local.get $v)) (local.get $ov8)))
      (i32.const 8) (local.get $ov8)
      (local.get $o) (local.get $ov) (local.get $v)
      (i32.add (global.get $HKA4) (i32.mul (i32.mul (local.get $k) (local.get $o)) (local.get $ov8)))
      (local.get $ov8))
    (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
  (call $a4_prod (f64.const 1.0)
    (global.get $KMA4) (local.get $v8) (i32.const 8)
    (global.get $XA4) (local.get $v8) (i32.const 8)
    (i32.mul (local.get $ov) (local.get $o)) (local.get $o) (local.get $v)
    (global.get $TMPA4) (local.get $o8))
  ;; the last product stands at [i][b][k][j]
  (local.set $to (global.get $HKA4))
  (local.set $k (i32.const 0))
  (loop $k
    (local.set $i (i32.const 0))
    (loop $i
      (local.set $j (i32.const 0))
      (loop $j
        (local.set $p
          (i32.add
            (i32.add (global.get $TMPA4) (i32.mul (i32.mul (local.get $i) (local.get $v)) (local.get $oo8)))
            (i32.shl (i32.add (i32.mul (local.get $k) (local.get $o)) (local.get $j)) (i32.const 3))))
        (local.set $l (local.get $v))
        (loop $b
          (f64.store (local.get $to) (f64.add (f64.load (local.get $to)) (f64.load (local.get $p))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (local.get $oo8)))
          (br_if $b (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        (br_if $j (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
      (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
    (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
  ;; w4[ij][kl] = (ki|lj) + (t_j^d (ki|ld) + t_i^c (lj|kc))
  (call $a4_zero (global.get $TMPA4) (i32.mul (local.get $oo) (local.get $oo8)))
  (call $a4_prod (f64.const 1.0)
    (global.get $KNA4) (local.get $v8) (i32.const 8)
    (global.get $XA4) (local.get $v8) (i32.const 8)
    (i32.mul (local.get $oo) (local.get $o)) (local.get $o) (local.get $v)
    (global.get $TMPA4) (local.get $o8))
  (local.set $to (global.get $W4A4))
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $k (i32.const 0))
      (loop $k
        (local.set $l (i32.const 0))
        (loop $l
          (local.set $p (i32.add (i32.mul (local.get $k) (local.get $o)) (local.get $i)))
          (local.set $q (i32.add (i32.mul (local.get $l) (local.get $o)) (local.get $j)))
          (local.set $r
            (i32.shl (i32.add (i32.mul (local.get $p) (local.get $oo)) (local.get $q)) (i32.const 3)))
          (f64.store (local.get $to)
            (f64.add
              (f64.load (i32.add (global.get $KOA4) (local.get $r)))
              (f64.add
                (f64.load (i32.add (global.get $TMPA4) (local.get $r)))
                (f64.load
                  (i32.add (global.get $TMPA4)
                    (i32.shl (i32.add (i32.mul (local.get $q) (local.get $oo)) (local.get $p))
                      (i32.const 3)))))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (br_if $l (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $o))))
        (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $o))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  ;; the doubles take (ai|bj) + (t_i^c (ac|bj) + t_j^d (ai|bd)); p walks along row ia, q down the rows jb
  (local.set $to (i32.add (i32.load offset=108 (global.get $HA4)) (local.get $ov8)))
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $r (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)))
        (local.set $p
          (i32.add (i32.mul (local.get $r) (local.get $ov8)) (i32.mul (local.get $j) (local.get $v8))))
        (local.set $q
          (i32.add (i32.mul (i32.mul (local.get $j) (local.get $v)) (local.get $ov8))
            (i32.shl (local.get $r) (i32.const 3))))
        (local.set $l (local.get $v))
        (loop $b
          (f64.store (local.get $to)
            (f64.add
              (f64.load (i32.add (global.get $K1A4) (local.get $p)))
              (f64.add
                (f64.load (i32.add (global.get $EA4) (local.get $q)))
                (f64.load (i32.add (global.get $EA4) (local.get $p))))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $ov8)))
          (br_if $b (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B6: step 8, the ladder

;; $a4_rungs(): the ladder's right sides, (t_ij^cd +- t_ij^dc) / 2 with the singles' products, c >= d, halved again
;; at c = d (referee `ladder`, the right sides). Reads $XA4. Writes $PLUSA4 and $MINUSA4.
(func $a4_rungs
  (local $o i32) (local $v i32) (local $v8 i32) (local $wide i32) (local $i i32) (local $j i32) (local $c i32)
  (local $d i32) (local $ij i32) (local $ik i32) (local $t i32) (local $xi i32) (local $xj i32) (local $up i32)
  (local $dn i32) (local $p i32) (local $q i32) (local $y f64) (local $z f64) (local $xic f64) (local $xjc f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  ;; the bytes of four pairs ij
  (local.set $wide (i32.shl (i32.load offset=68 (global.get $HA4)) (i32.const 5)))
  (local.set $t (i32.add (global.get $XA4) (i32.load offset=92 (global.get $HA4))))
  (loop $i
    (local.set $xi (i32.add (global.get $XA4) (i32.mul (local.get $i) (local.get $v8))))
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $xj (i32.add (global.get $XA4) (i32.mul (local.get $j) (local.get $v8))))
      (local.set $up
        (i32.add
          (i32.add (global.get $PLUSA4) (i32.mul (i32.shr_u (local.get $ij) (i32.const 2)) (local.get $wide)))
          (i32.shl (i32.and (local.get $ij) (i32.const 3)) (i32.const 3))))
      (local.set $dn
        (i32.add
          (i32.add (global.get $MINUSA4) (i32.mul (i32.shr_u (local.get $ik) (i32.const 2)) (local.get $wide)))
          (i32.shl (i32.and (local.get $ik) (i32.const 3)) (i32.const 3))))
      (local.set $c (i32.const 0))
      (loop $c
        ;; p walks along row c, q down the column
        (local.set $p (i32.add (local.get $t) (i32.mul (local.get $c) (local.get $v8))))
        (local.set $q (i32.add (local.get $t) (i32.shl (local.get $c) (i32.const 3))))
        (local.set $xic (f64.load (i32.add (local.get $xi) (i32.shl (local.get $c) (i32.const 3)))))
        (local.set $xjc (f64.load (i32.add (local.get $xj) (i32.shl (local.get $c) (i32.const 3)))))
        (local.set $d (i32.const 0))
        (loop $d
          (local.set $y
            (f64.add (f64.load (local.get $p))
              (f64.mul (local.get $xic)
                (f64.load (i32.add (local.get $xj) (i32.shl (local.get $d) (i32.const 3)))))))
          (local.set $z
            (f64.add (f64.load (local.get $q))
              (f64.mul (f64.load (i32.add (local.get $xi) (i32.shl (local.get $d) (i32.const 3))))
                (local.get $xjc))))
          (f64.store (local.get $up)
            (f64.mul
              (select (f64.const 0.25) (f64.const 0.5) (i32.eq (local.get $c) (local.get $d)))
              (f64.add (local.get $y) (local.get $z))))
          (if (i32.gt_u (local.get $i) (local.get $j))
            (then
              (f64.store (local.get $dn)
                (f64.mul (f64.const 0.5) (f64.sub (local.get $y) (local.get $z))))))
          (local.set $up (i32.add (local.get $up) (i32.const 32)))
          (local.set $dn (i32.add (local.get $dn) (i32.const 32)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $v8)))
          (br_if $d (i32.le_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (local.get $c))))
        (br_if $c (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
      (local.set $t (i32.add (local.get $t) (i32.load offset=96 (global.get $HA4))))
      (local.set $ij (i32.add (local.get $ij) (i32.const 1)))
      (local.set $ik (i32.add (local.get $ik) (i32.gt_u (local.get $i) (local.get $j))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_rails(p): $SIDEA4[q/4][c][d][q & 3] = (pc|qd) for every four q that holds one up to p (referee `ladder`, side).
;;   p: any orbital that is not frozen, 0 to m - 1.
;; Reads row (p, o + c) of G. A place with q past p is read by no sum that is kept; past the last orbital it takes the
;; last one's number.
;; Four q stand side by side in the row as long as they are not past d; from there they are four rows of the triangle
;; and d walks along them.
(func $a4_rails (param $p i32)
  (local $o i32) (local $v i32) (local $m i32) (local $c i32) (local $q i32) (local $dd i32) (local $row i32)
  (local $to i32) (local $out i32) (local $r i32) (local $x i32) (local $p0 i32) (local $p1 i32) (local $p2 i32)
  (local $p3 i32) (local $end i32) (local $vv32 i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $m (i32.load offset=44 (global.get $HA4)))
  (local.set $vv32 (i32.shl (i32.load offset=56 (global.get $HA4)) (i32.const 5)))
  (loop $c
    (local.set $row (call $a4_row (local.get $p) (i32.add (local.get $o) (local.get $c))))
    (local.set $to
      (i32.add (global.get $SIDEA4) (i32.mul (local.get $c) (i32.shl (local.get $v) (i32.const 5)))))
    (local.set $q (i32.const 0))
    (loop $four
      (local.set $out (local.get $to))
      (local.set $dd (local.get $o))
      ;; d up to q: four rows of the triangle, one pass a d
      (if (i32.le_u (local.get $dd) (local.get $q))
        (then
          (local.set $x (i32.sub (local.get $m) (i32.const 1)))
          (local.set $p0
            (i32.add (local.get $row) (i32.shl (call $a4_tri (local.get $q) (local.get $dd)) (i32.const 3))))
          (local.set $r (i32.add (local.get $q) (i32.const 1)))
          (local.set $p1
            (i32.add (local.get $row)
              (i32.shl
                (call $a4_tri (select (local.get $x) (local.get $r) (i32.gt_u (local.get $r) (local.get $x)))
                  (local.get $dd))
                (i32.const 3))))
          (local.set $r (i32.add (local.get $q) (i32.const 2)))
          (local.set $p2
            (i32.add (local.get $row)
              (i32.shl
                (call $a4_tri (select (local.get $x) (local.get $r) (i32.gt_u (local.get $r) (local.get $x)))
                  (local.get $dd))
                (i32.const 3))))
          (local.set $r (i32.add (local.get $q) (i32.const 3)))
          (local.set $p3
            (i32.add (local.get $row)
              (i32.shl
                (call $a4_tri (select (local.get $x) (local.get $r) (i32.gt_u (local.get $r) (local.get $x)))
                  (local.get $dd))
                (i32.const 3))))
          (loop $along
            (v128.store offset=0 (local.get $out)
              (v128.load64_lane 1 (local.get $p1) (v128.load64_zero (local.get $p0))))
            (v128.store offset=16 (local.get $out)
              (v128.load64_lane 1 (local.get $p3) (v128.load64_zero (local.get $p2))))
            (local.set $p0 (i32.add (local.get $p0) (i32.const 8)))
            (local.set $p1 (i32.add (local.get $p1) (i32.const 8)))
            (local.set $p2 (i32.add (local.get $p2) (i32.const 8)))
            (local.set $p3 (i32.add (local.get $p3) (i32.const 8)))
            (local.set $out (i32.add (local.get $out) (i32.const 32)))
            (br_if $along
              (i32.le_u (local.tee $dd (i32.add (local.get $dd) (i32.const 1))) (local.get $q))))))
      ;; d between q and q + 3: one by one
      (local.set $end (i32.add (local.get $q) (i32.const 3)))
      (if (i32.gt_u (local.get $end) (local.get $m)) (then (local.set $end (local.get $m))))
      (if (i32.lt_u (local.get $dd) (local.get $end))
        (then
          (loop $between
            (local.set $r (i32.const 0))
            (loop $each
              (local.set $x (i32.add (local.get $q) (local.get $r)))
              (if (i32.ge_u (local.get $x) (local.get $m))
                (then (local.set $x (i32.sub (local.get $m) (i32.const 1)))))
              (f64.store (i32.add (local.get $out) (i32.shl (local.get $r) (i32.const 3)))
                (f64.load
                  (i32.add (local.get $row)
                    (i32.shl (call $a4_tri (local.get $x) (local.get $dd)) (i32.const 3)))))
              (br_if $each (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (i32.const 4))))
            (local.set $out (i32.add (local.get $out) (i32.const 32)))
            (br_if $between
              (i32.lt_u (local.tee $dd (i32.add (local.get $dd) (i32.const 1))) (local.get $end))))))
      ;; d from q + 3 on: four neighbours, a row further each d
      (if (i32.lt_u (local.get $dd) (local.get $m))
        (then
          (local.set $p0
            (i32.add (local.get $row) (i32.shl (call $a4_tri (local.get $dd) (local.get $q)) (i32.const 3))))
          (loop $down
            (v128.store offset=0 (local.get $out) (v128.load offset=0 (local.get $p0)))
            (v128.store offset=16 (local.get $out) (v128.load offset=16 (local.get $p0)))
            (local.set $out (i32.add (local.get $out) (i32.const 32)))
            (local.set $dd (i32.add (local.get $dd) (i32.const 1)))
            (local.set $p0 (i32.add (local.get $p0) (i32.shl (local.get $dd) (i32.const 3))))
            (br_if $down (i32.lt_u (local.get $dd) (local.get $m))))))
      (local.set $to (i32.add (local.get $to) (local.get $vv32)))
      (br_if $four (i32.le_u (local.tee $q (i32.add (local.get $q) (i32.const 4))) (local.get $p))))
    (br_if $c (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v)))))

;; $a4_climb(q): four rows of the ladder, q to q + 3, from $SIDEA4: V+ B+ into $HPA4 and V- B- into $HMA4 (referee
;; `ladder`, the left sides and the products).
;;   q: a multiple of 4. Writes $VPA4, $VMA4, $HPA4 (four rows of nij4) and $HMA4 (four rows of nk4).
;; Must not break: the terms cd go by 128, each run's sum added on its own.
(func $a4_climb (param $q i32)
  (local $v i32) (local $v32 i32) (local $nv i32) (local $nv32 i32) (local $n4 i32) (local $k4 i32) (local $c i32)
  (local $d i32) (local $k i32) (local $e i32) (local $j i32) (local $p i32) (local $z i32) (local $up i32)
  (local $dn i32) (local $part i32) (local $a v128) (local $b v128) (local $x v128) (local $y v128)
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v32 (i32.shl (local.get $v) (i32.const 5)))
  (local.set $nv (i32.load offset=68 (global.get $HA4)))
  (local.set $nv32 (i32.shl (local.get $nv) (i32.const 5)))
  ;; nij4 and nk4 in bytes, 8 times a multiple of 4
  (local.set $n4
    (i32.shl (i32.and (i32.add (i32.load offset=60 (global.get $HA4)) (i32.const 3)) (i32.const -4)) (i32.const 3)))
  (local.set $k4
    (i32.shl (i32.and (i32.add (i32.load offset=64 (global.get $HA4)) (i32.const 3)) (i32.const -4)) (i32.const 3)))
  (local.set $part
    (i32.add (global.get $SIDEA4)
      (i32.mul (i32.shr_u (local.get $q) (i32.const 2))
        (i32.shl (i32.load offset=56 (global.get $HA4)) (i32.const 5)))))
  (local.set $up (global.get $VPA4))
  (local.set $dn (global.get $VMA4))
  ;; one pass a c, inside it one a d up to c: p walks along row c, z down the column
  (loop $c
    (local.set $p (i32.add (local.get $part) (i32.mul (local.get $c) (local.get $v32))))
    (local.set $z (i32.add (local.get $part) (i32.shl (local.get $c) (i32.const 5))))
    (local.set $d (i32.const 0))
    (loop $d
      (local.set $a (v128.load offset=0 (local.get $p)))
      (local.set $b (v128.load offset=16 (local.get $p)))
      (local.set $x (v128.load offset=0 (local.get $z)))
      (local.set $y (v128.load offset=16 (local.get $z)))
      (v128.store offset=0 (local.get $up) (f64x2.add (local.get $a) (local.get $x)))
      (v128.store offset=16 (local.get $up) (f64x2.add (local.get $b) (local.get $y)))
      (v128.store offset=0 (local.get $dn) (f64x2.sub (local.get $a) (local.get $x)))
      (v128.store offset=16 (local.get $dn) (f64x2.sub (local.get $b) (local.get $y)))
      (local.set $up (i32.add (local.get $up) (i32.const 32)))
      (local.set $dn (i32.add (local.get $dn) (i32.const 32)))
      (local.set $p (i32.add (local.get $p) (i32.const 32)))
      (local.set $z (i32.add (local.get $z) (local.get $v32)))
      (br_if $d (i32.le_u (local.tee $d (i32.add (local.get $d) (i32.const 1))) (local.get $c))))
    (br_if $c (i32.lt_u (local.tee $c (i32.add (local.get $c) (i32.const 1))) (local.get $v))))
  (call $a4_zero (global.get $HPA4) (i32.shl (local.get $n4) (i32.const 2)))
  (call $a4_zero (global.get $HMA4) (i32.shl (local.get $k4) (i32.const 2)))
  ;; one pass a run of terms cd, inside it one four pairs ij; e is the bytes before the run, 32 a term
  (loop $run
    (local.set $k (select (local.get $nv) (global.get $a4_RUN) (i32.lt_u (local.get $nv) (global.get $a4_RUN))))
    (local.set $j (i32.const 0))
    (local.set $p (i32.add (global.get $PLUSA4) (local.get $e)))
    (loop $pairs
      (call $a4_tile (i32.add (global.get $VPA4) (local.get $e)) (local.get $p) (local.get $k)
        (i32.add (global.get $HPA4) (local.get $j)) (local.get $n4) (i32.const 0))
      (local.set $p (i32.add (local.get $p) (local.get $nv32)))
      (br_if $pairs (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $n4))))
    (local.set $j (i32.const 0))
    (local.set $p (i32.add (global.get $MINUSA4) (local.get $e)))
    (block $none
      (loop $more
        (br_if $none (i32.ge_u (local.get $j) (local.get $k4)))
        (call $a4_tile (i32.add (global.get $VMA4) (local.get $e)) (local.get $p) (local.get $k)
          (i32.add (global.get $HMA4) (local.get $j)) (local.get $k4) (i32.const 0))
        (local.set $p (i32.add (local.get $p) (local.get $nv32)))
        (local.set $j (i32.add (local.get $j) (i32.const 32)))
        (br $more)))
    (local.set $e (i32.add (local.get $e) (i32.shl (local.get $k) (i32.const 5))))
    (br_if $run (local.tee $nv (i32.sub (local.get $nv) (local.get $k))))))

;; $a4_give(p, q): the row (p, q) of the ladder goes where it belongs, V+ B+ and V- B- added for (i, j) and taken from
;; each other for (j, i): both empty to the slot's doubles, one filled to $HKA4, both filled to $W4A4 (referee
;; `ladder`, the last loops).
;;   p, q: orbitals, q up to p.
(func $a4_give (param $p i32) (param $q i32)
  (local $o i32) (local $v i32) (local $i i32) (local $j i32) (local $hp i32) (local $hm i32) (local $to i32)
  (local $on i32) (local $step i32) (local $same i32) (local $y f64) (local $z f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $i (i32.and (local.get $q) (i32.const 3)))
  (local.set $hp
    (i32.add (global.get $HPA4)
      (i32.mul (local.get $i)
        (i32.shl (i32.and (i32.add (i32.load offset=60 (global.get $HA4)) (i32.const 3)) (i32.const -4))
          (i32.const 3)))))
  (local.set $hm
    (i32.add (global.get $HMA4)
      (i32.mul (local.get $i)
        (i32.shl (i32.and (i32.add (i32.load offset=64 (global.get $HA4)) (i32.const 3)) (i32.const -4))
          (i32.const 3)))))
  (local.set $i (i32.const 0))
  (if (i32.and (i32.ge_u (local.get $p) (local.get $o)) (i32.lt_u (local.get $q) (local.get $o)))
    (then
      ;; one place filled: to[q][j][i][a] and, where i > j, to[q][i][j][a]
      (local.set $q (i32.mul (local.get $q) (local.get $o)))
      (local.set $p (i32.sub (local.get $p) (local.get $o)))
      (loop $i
        (local.set $j (i32.const 0))
        (loop $j
          (local.set $y (f64.load (local.get $hp)))
          (local.set $z (f64.const 0.0))
          (if (i32.gt_u (local.get $i) (local.get $j))
            (then
              (local.set $z (f64.load (local.get $hm)))
              (local.set $hm (i32.add (local.get $hm) (i32.const 8)))))
          (local.set $to
            (i32.add (global.get $HKA4)
              (i32.shl
                (i32.add
                  (i32.mul
                    (i32.add (i32.mul (i32.add (local.get $q) (local.get $j)) (local.get $o)) (local.get $i))
                    (local.get $v))
                  (local.get $p))
                (i32.const 3))))
          (f64.store (local.get $to) (f64.add (f64.load (local.get $to)) (f64.add (local.get $y) (local.get $z))))
          (if (i32.gt_u (local.get $i) (local.get $j))
            (then
              (local.set $to
                (i32.add (global.get $HKA4)
                  (i32.shl
                    (i32.add
                      (i32.mul
                        (i32.add (i32.mul (i32.add (local.get $q) (local.get $i)) (local.get $o)) (local.get $j))
                        (local.get $v))
                      (local.get $p))
                    (i32.const 3))))
              (f64.store (local.get $to)
                (f64.add (f64.load (local.get $to)) (f64.sub (local.get $y) (local.get $z))))))
          (local.set $hp (i32.add (local.get $hp) (i32.const 8)))
          (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
        (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
      (return)))
  ;; both alike: a square a pair ij, to[p][q] and to[q][p], one place where p is q
  (local.set $same (i32.eq (local.get $p) (local.get $q)))
  (if (i32.ge_u (local.get $q) (local.get $o))
    (then
      (local.set $p (i32.sub (local.get $p) (local.get $o)))
      (local.set $q (i32.sub (local.get $q) (local.get $o)))
      (local.set $step (i32.load offset=96 (global.get $HA4)))
      (local.set $to (i32.add (i32.load offset=108 (global.get $HA4)) (i32.load offset=92 (global.get $HA4)))))
    (else
      (local.set $v (local.get $o))
      (local.set $step (i32.shl (i32.load offset=52 (global.get $HA4)) (i32.const 3)))
      (local.set $to (global.get $W4A4))))
  (local.set $on
    (i32.add (local.get $to)
      (i32.shl (i32.add (i32.mul (local.get $q) (local.get $v)) (local.get $p)) (i32.const 3))))
  (local.set $to
    (i32.add (local.get $to)
      (i32.shl (i32.add (i32.mul (local.get $p) (local.get $v)) (local.get $q)) (i32.const 3))))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $y (f64.load (local.get $hp)))
      (local.set $z (f64.const 0.0))
      (if (i32.gt_u (local.get $i) (local.get $j))
        (then
          (local.set $z (f64.load (local.get $hm)))
          (local.set $hm (i32.add (local.get $hm) (i32.const 8)))))
      (f64.store (local.get $to) (f64.add (f64.load (local.get $to)) (f64.add (local.get $y) (local.get $z))))
      (if (i32.eqz (local.get $same))
        (then
          (f64.store (local.get $on)
            (f64.add (f64.load (local.get $on)) (f64.sub (local.get $y) (local.get $z))))))
      (local.set $hp (i32.add (local.get $hp) (i32.const 8)))
      (local.set $to (i32.add (local.get $to) (local.get $step)))
      (local.set $on (i32.add (local.get $on) (local.get $step)))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_ladder(): step 8, (pc|qd) (t_ij^cd + t_i^c t_j^d) for every p >= q and i >= j (referee `ladder`).
;; Reads G and $XA4. Adds to the slot's doubles, $HKA4 and $W4A4.
(func $a4_ladder
  (local $m i32) (local $p i32) (local $q i32)
  (local.set $m (i32.load offset=44 (global.get $HA4)))
  (call $a4_rungs)
  ;; one pass a p, inside it one a q up to p, and a climb a four of them
  (loop $p
    (call $a4_rails (local.get $p))
    (local.set $q (i32.const 0))
    (loop $q
      (if (i32.eqz (i32.and (local.get $q) (i32.const 3))) (then (call $a4_climb (local.get $q))))
      (call $a4_give (local.get $p) (local.get $q))
      (br_if $q (i32.le_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $p))))
    (br_if $p (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $m)))))

;; $a4_doubles(): step 9, every part of the doubles added and divided by the levels, and the singles (referee
;; `cycle`, 9).
;; Reads $HKA4, $W4A4, $XA4, $YRA4, $RAA4 and the levels. Writes $ARA4; adds to $SA4; writes the slot at @108.
;; Must not break: Z's own pair is halved and the crossed pair is not; both are taken from S and its transpose, and
;; the whole is added to the slot's number before the division.
(func $a4_doubles
  (local $o i32) (local $v i32) (local $ov i32) (local $v8 i32) (local $ov8 i32) (local $vv8 i32) (local $new i32)
  (local $ei i32) (local $ev i32) (local $i i32) (local $j i32) (local $a i32) (local $b i32) (local $p i32)
  (local $q i32) (local $r i32) (local $s i32) (local $to i32) (local $y f64) (local $z f64) (local $two f64)
  (local $ea f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $ov (i32.load offset=48 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $vv8 (i32.load offset=96 (global.get $HA4)))
  (local.set $new (i32.load offset=108 (global.get $HA4)))
  (local.set $ei (i32.load offset=76 (global.get $HA4)))
  (local.set $ev (i32.add (local.get $ei) (i32.load offset=84 (global.get $HA4))))
  ;; S less t_k^a hk[k][i][j][b]
  (loop $i
    (call $a4_prod (f64.const -1.0)
      (global.get $XA4) (i32.const 8) (local.get $v8)
      (i32.add (global.get $HKA4) (i32.mul (local.get $i) (local.get $ov8)))
      (i32.const 8) (i32.mul (local.get $o) (local.get $ov8))
      (local.get $v) (local.get $ov) (local.get $o)
      (i32.add (global.get $SA4) (i32.mul (i32.mul (local.get $i) (local.get $v)) (local.get $ov8)))
      (local.get $ov8))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  ;; ar[kl][ab] = t_kl^ab + t_k^a t_l^b: i is k, j is l; p steps a number or a row a b
  (local.set $to (global.get $ARA4))
  (local.set $i (i32.const 0))
  (loop $k
    (local.set $j (i32.const 0))
    (loop $l
      (local.set $r
        (i32.add (i32.add (global.get $XA4) (local.get $ov8))
          (i32.mul (call $a4_tri (local.get $i) (local.get $j)) (local.get $vv8))))
      (local.set $s (select (i32.const 8) (local.get $v8) (i32.ge_u (local.get $i) (local.get $j))))
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $y
          (f64.load
            (i32.add (global.get $XA4)
              (i32.shl (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)) (i32.const 3)))))
        (local.set $q (i32.add (global.get $XA4) (i32.mul (local.get $j) (local.get $v8))))
        (local.set $p
          (i32.add (local.get $r)
            (i32.mul (local.get $a)
              (select (local.get $v8) (i32.const 8) (i32.ge_u (local.get $i) (local.get $j))))))
        (local.set $b (local.get $v))
        (loop $b
          (f64.store (local.get $to)
            (f64.add (f64.load (local.get $p)) (f64.mul (local.get $y) (f64.load (local.get $q)))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (local.get $s)))
          (br_if $b (local.tee $b (i32.sub (local.get $b) (i32.const 1)))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $l (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
    (br_if $k (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (call $a4_prod (f64.const 1.0)
    (global.get $W4A4) (i32.shl (i32.load offset=52 (global.get $HA4)) (i32.const 3)) (i32.const 8)
    (global.get $ARA4) (i32.const 8) (local.get $vv8)
    (i32.load offset=60 (global.get $HA4)) (i32.load offset=56 (global.get $HA4))
    (i32.load offset=52 (global.get $HA4))
    (i32.add (local.get $new) (local.get $ov8)) (local.get $vv8))
  ;; one pass a pair i >= j and an a; in a square p is [ia][jb], q [jb][ia], r [ja][ib] and s [ib][ja], in bytes
  (local.set $to (i32.add (local.get $new) (local.get $ov8)))
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (local.set $two
        (f64.add
          (f64.load (i32.add (local.get $ei) (i32.shl (local.get $i) (i32.const 3))))
          (f64.load (i32.add (local.get $ei) (i32.shl (local.get $j) (i32.const 3))))))
      (local.set $a (i32.const 0))
      (loop $a
        (local.set $p (i32.add (i32.mul (local.get $i) (local.get $v)) (local.get $a)))
        (local.set $r (i32.add (i32.mul (local.get $j) (local.get $v)) (local.get $a)))
        (local.set $q
          (i32.add (i32.mul (i32.mul (local.get $j) (local.get $v)) (local.get $ov8))
            (i32.shl (local.get $p) (i32.const 3))))
        (local.set $s
          (i32.add (i32.mul (i32.mul (local.get $i) (local.get $v)) (local.get $ov8))
            (i32.shl (local.get $r) (i32.const 3))))
        (local.set $p
          (i32.add (i32.mul (local.get $p) (local.get $ov8)) (i32.mul (local.get $j) (local.get $v8))))
        (local.set $r
          (i32.add (i32.mul (local.get $r) (local.get $ov8)) (i32.mul (local.get $i) (local.get $v8))))
        (local.set $ea (f64.load (i32.add (local.get $ev) (i32.shl (local.get $a) (i32.const 3)))))
        (local.set $b (i32.const 0))
        (loop $b
          (local.set $y
            (f64.add
              (f64.load (i32.add (global.get $SA4) (local.get $p)))
              (f64.load (i32.add (global.get $SA4) (local.get $q)))))
          (local.set $z
            (f64.add
              (f64.mul (f64.const 0.5)
                (f64.add
                  (f64.load (i32.add (global.get $YRA4) (local.get $p)))
                  (f64.load (i32.add (global.get $YRA4) (local.get $q)))))
              (f64.add
                (f64.load (i32.add (global.get $YRA4) (local.get $r)))
                (f64.load (i32.add (global.get $YRA4) (local.get $s))))))
          (f64.store (local.get $to)
            (f64.div
              (f64.add (f64.load (local.get $to)) (f64.sub (local.get $y) (local.get $z)))
              (f64.sub (local.get $two)
                (f64.add (local.get $ea)
                  (f64.load (i32.add (local.get $ev) (i32.shl (local.get $b) (i32.const 3))))))))
          (local.set $to (i32.add (local.get $to) (i32.const 8)))
          (local.set $p (i32.add (local.get $p) (i32.const 8)))
          (local.set $r (i32.add (local.get $r) (i32.const 8)))
          (local.set $q (i32.add (local.get $q) (local.get $ov8)))
          (local.set $s (i32.add (local.get $s) (local.get $ov8)))
          (br_if $b (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
        (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
      (br_if $j (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  ;; the singles
  (local.set $to (local.get $new))
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $a (i32.const 0))
    (loop $a
      (f64.store (local.get $to)
        (f64.div
          (f64.load
            (i32.add (global.get $RAA4)
              (i32.shl (i32.add (i32.mul (local.get $a) (local.get $o)) (local.get $i)) (i32.const 3))))
          (f64.sub
            (f64.load (i32.add (local.get $ei) (i32.shl (local.get $i) (i32.const 3))))
            (f64.load (i32.add (local.get $ev) (i32.shl (local.get $a) (i32.const 3)))))))
      (local.set $to (i32.add (local.get $to) (i32.const 8)))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o)))))

;; $a4_cycle(): one cycle, from $XA4 to the next amplitudes in the slot at @108 (WIDE.md B6; referee `cycle`).
(func $a4_cycle
  (call $a4_squares)
  (call $a4_field)
  (call $a4_thirds)
  (call $a4_dress)
  (call $a4_rings)
  (call $a4_starts)
  (call $a4_ladder)
  (call $a4_doubles))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B7: the triples

;; $a4_lay_sides(): the two sides of the triples' products (referee `triples`, fx and tp).
;; Reads G, $XA4, $KNA4. Writes $MIXA4: fx[x][ab/4][d, then l][ab & 3] = (ax|bd), then t_xl^ab; behind it
;; tp[z][y][c/4][d, then l][c & 3] = t_zy^cd, then -(cz|yl).
;; Places past the last ab or c of a four are not written, and no sum that is kept reads them.
(func $a4_lay_sides
  (local $o i32) (local $v i32) (local $v8 i32) (local $m i32) (local $wide i32) (local $x i32) (local $l i32)
  (local $a i32) (local $b i32) (local $ab i32) (local $row i32) (local $to i32) (local $on i32) (local $p i32)
  (local $q i32) (local $s i32) (local $t2 i32)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $m (i32.load offset=44 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $t2 (i32.add (global.get $XA4) (i32.load offset=92 (global.get $HA4))))
  ;; fx: one pass an x, inside it one an a and a b; a four of ab is m times 32 bytes
  (loop $x
    (local.set $ab (i32.const 0))
    (local.set $wide
      (i32.add (global.get $MIXA4)
        (i32.shl
          (i32.mul (i32.mul (local.get $x) (i32.load offset=120 (global.get $HA4))) (local.get $m))
          (i32.const 3))))
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $row (call $a4_row (i32.add (local.get $o) (local.get $a)) (local.get $x)))
      (local.set $b (i32.const 0))
      (loop $b
        (local.set $to
          (i32.add (local.get $wide)
            (i32.shl
              (i32.add
                (i32.mul (i32.and (local.get $ab) (i32.const -4)) (local.get $m))
                (i32.and (local.get $ab) (i32.const 3)))
              (i32.const 3))))
        (call $a4_line (local.get $to) (local.get $row) (i32.add (local.get $o) (local.get $b)) (local.get $o)
          (local.get $v) (i32.const 32))
        (local.set $to (i32.add (local.get $to) (i32.shl (local.get $v) (i32.const 5))))
        ;; t_xl^ab, or t_lx^ba where l > x
        (local.set $l (i32.const 0))
        (loop $l
          (f64.store (local.get $to)
            (f64.load
              (i32.add
                (i32.add (local.get $t2)
                  (i32.mul (call $a4_tri (local.get $x) (local.get $l)) (i32.load offset=96 (global.get $HA4))))
                (i32.shl
                  (select
                    (local.get $ab)
                    (i32.add (i32.mul (local.get $b) (local.get $v)) (local.get $a))
                    (i32.ge_u (local.get $x) (local.get $l)))
                  (i32.const 3)))))
          (local.set $to (i32.add (local.get $to) (i32.const 32)))
          (br_if $l (i32.lt_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $o))))
        (local.set $ab (i32.add (local.get $ab) (i32.const 1)))
        (br_if $b (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
    (br_if $x (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 1))) (local.get $o))))
  ;; tp: x is z and a is y; one pass a z, a y and a c, which is b
  (local.set $on
    (i32.add (global.get $MIXA4)
      (i32.shl
        (i32.mul (i32.mul (local.get $o) (i32.load offset=120 (global.get $HA4))) (local.get $m))
        (i32.const 3))))
  (local.set $x (i32.const 0))
  (loop $z
    (local.set $a (i32.const 0))
    (loop $y
      (local.set $row
        (i32.add (local.get $t2)
          (i32.mul (call $a4_tri (local.get $x) (local.get $a)) (i32.load offset=96 (global.get $HA4)))))
      (local.set $s (select (i32.const 8) (local.get $v8) (i32.ge_u (local.get $x) (local.get $a))))
      (local.set $b (i32.const 0))
      (loop $c
        (local.set $to
          (i32.add (local.get $on)
            (i32.shl
              (i32.add
                (i32.mul (i32.and (local.get $b) (i32.const -4)) (local.get $m))
                (i32.and (local.get $b) (i32.const 3)))
              (i32.const 3))))
        (local.set $p
          (i32.add (local.get $row)
            (i32.mul (local.get $b)
              (select (local.get $v8) (i32.const 8) (i32.ge_u (local.get $x) (local.get $a))))))
        (local.set $l (local.get $v))
        (loop $d
          (f64.store (local.get $to) (f64.load (local.get $p)))
          (local.set $to (i32.add (local.get $to) (i32.const 32)))
          (local.set $p (i32.add (local.get $p) (local.get $s)))
          (br_if $d (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        ;; -(yl|zc), a row of $KNA4 an l
        (local.set $q
          (i32.add
            (i32.add (global.get $KNA4)
              (i32.mul (i32.mul (local.get $a) (local.get $o)) (i32.load offset=92 (global.get $HA4))))
            (i32.shl (i32.add (i32.mul (local.get $x) (local.get $v)) (local.get $b)) (i32.const 3))))
        (local.set $l (local.get $o))
        (loop $l
          (f64.store (local.get $to) (f64.neg (f64.load (local.get $q))))
          (local.set $to (i32.add (local.get $to) (i32.const 32)))
          (local.set $q (i32.add (local.get $q) (i32.load offset=92 (global.get $HA4))))
          (br_if $l (local.tee $l (i32.sub (local.get $l) (i32.const 1)))))
        (br_if $c (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v))))
      (local.set $on
        (i32.add (local.get $on)
          (i32.shl (i32.mul (i32.load offset=116 (global.get $HA4)) (local.get $m)) (i32.const 3))))
      (br_if $y (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $o))))
    (br_if $z (i32.lt_u (local.tee $x (i32.add (local.get $x) (i32.const 1))) (local.get $o)))))

;; $a4_fx(x) -> i32: where the left side of x stands, o past the last (WIDE.md B7).
(func $a4_fx (param $x i32) (result i32)
  (i32.add (global.get $MIXA4)
    (i32.shl
      (i32.mul
        (i32.mul (local.get $x) (i32.load offset=120 (global.get $HA4)))
        (i32.load offset=44 (global.get $HA4)))
      (i32.const 3))))

;; $a4_tp(z, y) -> i32: where the right side of (z, y) stands, behind all the left ones.
(func $a4_tp (param $z i32) (param $y i32) (result i32)
  (i32.add (call $a4_fx (i32.load offset=36 (global.get $HA4)))
    (i32.shl
      (i32.mul
        (i32.mul
          (i32.add (i32.mul (local.get $z) (i32.load offset=36 (global.get $HA4))) (local.get $y))
          (i32.load offset=116 (global.get $HA4)))
        (i32.load offset=44 (global.get $HA4)))
      (i32.const 3))))

;; $a4_cube(x, y, z, out): the three cyclic orders of (x, y, z) with their letters (a, b, c), at out[a][b][c] (WIDE.md
;; B7; referee `cube`). Writes out and $WQA4, v by vv numbers each.
;; Must not break: (x, y, z) first, then (y, z, x) added in place, then (z, x, y) by one turn of its axes.
(func $a4_cube (param $x i32) (param $y i32) (param $z i32) (param $out i32)
  (local $v i32) (local $vv i32) (local $m i32) (local $v8 i32) (local $vv8 i32) (local $a i32) (local $b i32)
  (local $c i32) (local $p i32) (local $q i32) (local $of i32) (local $slab i32) (local $s v128) (local $t v128)
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $m (i32.load offset=44 (global.get $HA4)))
  (local.set $vv (i32.load offset=56 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $vv8 (i32.load offset=96 (global.get $HA4)))
  ;; rows ab, columns c
  (call $a4_blocks (call $a4_fx (local.get $x)) (local.get $vv) (call $a4_tp (local.get $z) (local.get $y))
    (local.get $v) (local.get $m) (local.get $out) (local.get $v8) (i32.const 1))
  ;; rows a, columns bc
  (call $a4_blocks (call $a4_tp (local.get $x) (local.get $z)) (local.get $v) (call $a4_fx (local.get $y))
    (local.get $vv) (local.get $m) (local.get $out) (local.get $vv8) (i32.const 0))
  ;; rows b, columns ca
  (call $a4_blocks (call $a4_tp (local.get $y) (local.get $x)) (local.get $v) (call $a4_fx (local.get $z))
    (local.get $vv) (local.get $m) (global.get $WQA4) (local.get $vv8) (i32.const 1))
  ;; the turn: out[a][b][c] takes slab[c][a], a slab a b. One pass two a, inside it one two c
  (local.set $slab (global.get $WQA4))
  (loop $b
    (local.set $a (i32.const 0))
    (loop $a
      (local.set $p
        (i32.add (local.get $out)
          (i32.add (i32.mul (local.get $a) (local.get $vv8)) (i32.mul (local.get $b) (local.get $v8)))))
      (local.set $of (i32.add (local.get $slab) (i32.shl (local.get $a) (i32.const 3))))
      (local.set $c (local.get $v))
      (if (i32.lt_u (i32.add (local.get $a) (i32.const 1)) (local.get $v))
        (then
          (local.set $q (i32.add (local.get $p) (local.get $vv8)))
          (block $done
            (loop $two
              (br_if $done (i32.lt_u (local.get $c) (i32.const 2)))
              (local.set $s (v128.load (local.get $of)))
              (local.set $t (v128.load (i32.add (local.get $of) (local.get $v8))))
              (v128.store (local.get $p)
                (f64x2.add (v128.load (local.get $p))
                  (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $s) (local.get $t))))
              (v128.store (local.get $q)
                (f64x2.add (v128.load (local.get $q))
                  (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $s) (local.get $t))))
              (local.set $p (i32.add (local.get $p) (i32.const 16)))
              (local.set $q (i32.add (local.get $q) (i32.const 16)))
              (local.set $of (i32.add (local.get $of) (i32.shl (local.get $v8) (i32.const 1))))
              (local.set $c (i32.sub (local.get $c) (i32.const 2)))
              (br $two)))
          (if (local.get $c)
            (then
              (f64.store (local.get $p) (f64.add (f64.load (local.get $p)) (f64.load offset=0 (local.get $of))))
              (f64.store (local.get $q) (f64.add (f64.load (local.get $q)) (f64.load offset=8 (local.get $of)))))))
        (else
          ;; an odd last a
          (loop $one
            (f64.store (local.get $p) (f64.add (f64.load (local.get $p)) (f64.load (local.get $of))))
            (local.set $p (i32.add (local.get $p) (i32.const 8)))
            (local.set $of (i32.add (local.get $of) (local.get $v8)))
            (br_if $one (local.tee $c (i32.sub (local.get $c) (i32.const 1)))))))
      (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 2))) (local.get $v))))
    (local.set $slab (i32.add (local.get $slab) (local.get $vv8)))
    (br_if $b (i32.lt_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $v)))))

;; $a4_two(x, y) -> v128: the numbers at the addresses x and y, one a lane.
(func $a4_two (param $x i32) (param $y i32) (result v128)
  (v128.load64_lane 1 (local.get $y) (v128.load64_zero (local.get $x))))

;; $a4_set(i, j, k, p, q) -> f64: one set's sum, hartree (WIDE.md B7; referee `set` and `apart`).
;;   i, j, k: filled orbitals. p, q: cubes; p[a][b][c] and q[a][c][b] add to W_ijk^abc.
;; Reads $K1A4, the singles, the levels.
;; Must not break: the points run a, then b up to a, then c up to b, but a = b = c, from +0.0. Of a point's six orders
;; the first lane has the three cyclic ones of (a, b, c), the second those of (a, c, b), so each lane is one of the
;; referee's two groups, and the two are added where the referee adds them.
(func $a4_set (param $i i32) (param $j i32) (param $k i32) (param $p i32) (param $q i32) (result f64)
  (local $v i32) (local $v8 i32) (local $ov8 i32) (local $vv8 i32) (local $ev i32) (local $ti i32) (local $tj i32)
  (local $tk i32) (local $ij i32) (local $ik i32) (local $jk i32) (local $a i32) (local $b i32) (local $c i32)
  (local $a8 i32) (local $b8 i32) (local $c8 i32) (local $ao i32) (local $bo i32) (local $co i32)
  (local $abc i32) (local $acb i32) (local $bca i32) (local $bac i32) (local $cab i32) (local $cba i32)
  (local $three f64) (local $eb f64) (local $sum f64) (local $y f64)
  (local $tia v128) (local $tib v128) (local $tjab v128) (local $tkba v128) (local $jab v128)
  (local $iab f64) (local $iba f64) (local $kab f64) (local $kba f64) (local $tjc v128) (local $tkc v128)
  (local $w0 v128) (local $w1 v128) (local $w2 v128) (local $v0 v128) (local $v1 v128) (local $v2 v128)
  (local $w v128)
  (local.set $v (i32.load offset=40 (global.get $HA4)))
  (local.set $v8 (i32.load offset=88 (global.get $HA4)))
  (local.set $ov8 (i32.load offset=92 (global.get $HA4)))
  (local.set $vv8 (i32.load offset=96 (global.get $HA4)))
  (local.set $ev (i32.load offset=76 (global.get $HA4)))
  (local.set $three
    (f64.add
      (f64.add
        (f64.load (i32.add (local.get $ev) (i32.shl (local.get $i) (i32.const 3))))
        (f64.load (i32.add (local.get $ev) (i32.shl (local.get $j) (i32.const 3)))))
      (f64.load (i32.add (local.get $ev) (i32.shl (local.get $k) (i32.const 3))))))
  (local.set $ev (i32.add (local.get $ev) (i32.load offset=84 (global.get $HA4))))
  (local.set $ti (i32.add (global.get $XA4) (i32.mul (local.get $i) (local.get $v8))))
  (local.set $tj (i32.add (global.get $XA4) (i32.mul (local.get $j) (local.get $v8))))
  (local.set $tk (i32.add (global.get $XA4) (i32.mul (local.get $k) (local.get $v8))))
  ;; the places of (ai|bj), (ai|ck), (bj|ck), a row a first letter
  (local.set $ij
    (i32.add
      (i32.add (global.get $K1A4) (i32.mul (i32.mul (local.get $i) (local.get $v)) (local.get $ov8)))
      (i32.mul (local.get $j) (local.get $v8))))
  (local.set $ik
    (i32.add
      (i32.add (global.get $K1A4) (i32.mul (i32.mul (local.get $i) (local.get $v)) (local.get $ov8)))
      (i32.mul (local.get $k) (local.get $v8))))
  (local.set $jk
    (i32.add
      (i32.add (global.get $K1A4) (i32.mul (i32.mul (local.get $j) (local.get $v)) (local.get $ov8)))
      (i32.mul (local.get $k) (local.get $v8))))
  ;; q is met by its distance from p
  (local.set $q (i32.sub (local.get $q) (local.get $p)))
  (if (i32.lt_u (local.get $v) (i32.const 2)) (then (return (f64.const 0.0))))
  (local.set $a (i32.const 1))
  (loop $a
    (local.set $a8 (i32.shl (local.get $a) (i32.const 3)))
    (local.set $ao (i32.mul (local.get $a) (local.get $ov8)))
    (local.set $tia (v128.load64_splat (i32.add (local.get $ti) (local.get $a8))))
    (local.set $b (i32.const 0))
    (loop $b
      (local.set $b8 (i32.shl (local.get $b) (i32.const 3)))
      (local.set $bo (i32.mul (local.get $b) (local.get $ov8)))
      ;; what does not change with c
      (local.set $tib (v128.load64_splat (i32.add (local.get $ti) (local.get $b8))))
      (local.set $tjab
        (call $a4_two (i32.add (local.get $tj) (local.get $a8)) (i32.add (local.get $tj) (local.get $b8))))
      (local.set $tkba
        (call $a4_two (i32.add (local.get $tk) (local.get $b8)) (i32.add (local.get $tk) (local.get $a8))))
      (local.set $jab
        (call $a4_two
          (i32.add (local.get $jk) (i32.add (local.get $ao) (local.get $b8)))
          (i32.add (local.get $jk) (i32.add (local.get $bo) (local.get $a8)))))
      (local.set $iab (f64.load (i32.add (local.get $ik) (i32.add (local.get $ao) (local.get $b8)))))
      (local.set $iba (f64.load (i32.add (local.get $ik) (i32.add (local.get $bo) (local.get $a8)))))
      (local.set $kab (f64.load (i32.add (local.get $ij) (i32.add (local.get $ao) (local.get $b8)))))
      (local.set $kba (f64.load (i32.add (local.get $ij) (i32.add (local.get $bo) (local.get $a8)))))
      (local.set $eb
        (f64.add
          (f64.load (i32.add (local.get $ev) (local.get $a8)))
          (f64.load (i32.add (local.get $ev) (local.get $b8)))))
      ;; the six orders' places in p at c = 0
      (local.set $cab
        (i32.add (local.get $p) (i32.add (i32.mul (local.get $a) (local.get $v8)) (local.get $b8))))
      (local.set $cba
        (i32.add (local.get $p) (i32.add (i32.mul (local.get $b) (local.get $v8)) (local.get $a8))))
      (local.set $abc
        (i32.add (local.get $p)
          (i32.add (i32.mul (local.get $a) (local.get $vv8)) (i32.mul (local.get $b) (local.get $v8)))))
      (local.set $bac
        (i32.add (local.get $p)
          (i32.add (i32.mul (local.get $b) (local.get $vv8)) (i32.mul (local.get $a) (local.get $v8)))))
      (local.set $acb
        (i32.add (local.get $p) (i32.add (i32.mul (local.get $a) (local.get $vv8)) (local.get $b8))))
      (local.set $bca
        (i32.add (local.get $p) (i32.add (i32.mul (local.get $b) (local.get $vv8)) (local.get $a8))))
      (local.set $c8 (i32.const 0))
      (local.set $co (i32.const 0))
      ;; c runs to b, and to b - 1 where b is a
      (local.set $c
        (i32.add (local.get $b) (i32.lt_u (local.get $b) (local.get $a))))
      (loop $c
        ;; W of abc and acb, of bca and bac, of cab and cba
        (local.set $w0
          (f64x2.add
            (call $a4_two (local.get $abc) (local.get $acb))
            (call $a4_two (i32.add (local.get $acb) (local.get $q)) (i32.add (local.get $abc) (local.get $q)))))
        (local.set $w1
          (f64x2.add
            (call $a4_two (local.get $bca) (local.get $bac))
            (call $a4_two (i32.add (local.get $bac) (local.get $q)) (i32.add (local.get $bca) (local.get $q)))))
        (local.set $w2
          (f64x2.add
            (call $a4_two (local.get $cab) (local.get $cba))
            (call $a4_two (i32.add (local.get $cba) (local.get $q)) (i32.add (local.get $cab) (local.get $q)))))
        ;; V = W + ((t_i (bj|ck) + t_j (ai|ck)) + t_k (ai|bj)), the letters of each order in turn
        (local.set $tjc (v128.load64_splat (i32.add (local.get $tj) (local.get $c8))))
        (local.set $tkc (v128.load64_splat (i32.add (local.get $tk) (local.get $c8))))
        (local.set $v0
          (f64x2.add (local.get $w0)
            (f64x2.add
              (f64x2.add
                (f64x2.mul (local.get $tia)
                  (call $a4_two
                    (i32.add (local.get $jk) (i32.add (local.get $bo) (local.get $c8)))
                    (i32.add (local.get $jk) (i32.add (local.get $co) (local.get $b8)))))
                (f64x2.mul
                  (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $tjab) (local.get $tjc))
                  (f64x2.replace_lane 1
                    (v128.load64_zero (i32.add (local.get $ik) (i32.add (local.get $ao) (local.get $c8))))
                    (local.get $iab))))
              (f64x2.mul
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $tkc) (local.get $tkba))
                (v128.load64_lane 1 (i32.add (local.get $ij) (i32.add (local.get $ao) (local.get $c8)))
                  (f64x2.splat (local.get $kab)))))))
        (local.set $v1
          (f64x2.add (local.get $w1)
            (f64x2.add
              (f64x2.add
                (f64x2.mul (local.get $tib)
                  (call $a4_two
                    (i32.add (local.get $jk) (i32.add (local.get $co) (local.get $a8)))
                    (i32.add (local.get $jk) (i32.add (local.get $ao) (local.get $c8)))))
                (f64x2.mul
                  (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $tjc) (local.get $tjab))
                  (v128.load64_lane 1 (i32.add (local.get $ik) (i32.add (local.get $bo) (local.get $c8)))
                    (f64x2.splat (local.get $iba)))))
              (f64x2.mul
                (i8x16.shuffle 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 (local.get $tkba) (local.get $tkc))
                (f64x2.replace_lane 1
                  (v128.load64_zero (i32.add (local.get $ij) (i32.add (local.get $bo) (local.get $c8))))
                  (local.get $kba))))))
        (local.set $v2
          (f64x2.add (local.get $w2)
            (f64x2.add
              (f64x2.add
                (f64x2.mul (v128.load64_splat (i32.add (local.get $ti) (local.get $c8))) (local.get $jab))
                (f64x2.mul (local.get $tjab)
                  (call $a4_two
                    (i32.add (local.get $ik) (i32.add (local.get $co) (local.get $b8)))
                    (i32.add (local.get $ik) (i32.add (local.get $co) (local.get $a8))))))
              (f64x2.mul (local.get $tkba)
                (call $a4_two
                  (i32.add (local.get $ij) (i32.add (local.get $co) (local.get $a8)))
                  (i32.add (local.get $ij) (i32.add (local.get $co) (local.get $b8))))))))
        ;; w is a lane's W V summed over its three orders; then w0 is a lane's W and v0 its V
        (local.set $w
          (f64x2.add
            (f64x2.add (f64x2.mul (local.get $w0) (local.get $v0)) (f64x2.mul (local.get $w1) (local.get $v1)))
            (f64x2.mul (local.get $w2) (local.get $v2))))
        (local.set $w0 (f64x2.add (f64x2.add (local.get $w0) (local.get $w1)) (local.get $w2)))
        (local.set $v0 (f64x2.add (f64x2.add (local.get $v0) (local.get $v1)) (local.get $v2)))
        ;; a lane's W times its V less twice the other lane's
        (local.set $w0
          (f64x2.mul (local.get $w0)
            (f64x2.sub (local.get $v0)
              (f64x2.mul (f64x2.splat (f64.const 2.0))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 0 1 2 3 4 5 6 7 (local.get $v0) (local.get $v0))))))
        (local.set $y
          (f64.div
            (f64.add
              (f64.mul (f64.const 3.0)
                (f64.add (f64x2.extract_lane 0 (local.get $w)) (f64x2.extract_lane 1 (local.get $w))))
              (f64.add (f64x2.extract_lane 0 (local.get $w0)) (f64x2.extract_lane 1 (local.get $w0))))
            (f64.sub (local.get $three)
              (f64.add (local.get $eb) (f64.load (i32.add (local.get $ev) (local.get $c8)))))))
        ;; half of it where two of the three letters are one
        (if (i32.or (i32.eq (local.get $a) (local.get $b)) (i32.eq (local.get $b8) (local.get $c8)))
          (then (local.set $y (f64.mul (f64.const 0.5) (local.get $y)))))
        (local.set $sum (f64.add (local.get $sum) (local.get $y)))
        (local.set $abc (i32.add (local.get $abc) (i32.const 8)))
        (local.set $bac (i32.add (local.get $bac) (i32.const 8)))
        (local.set $acb (i32.add (local.get $acb) (local.get $v8)))
        (local.set $bca (i32.add (local.get $bca) (local.get $v8)))
        (local.set $cab (i32.add (local.get $cab) (local.get $vv8)))
        (local.set $cba (i32.add (local.get $cba) (local.get $vv8)))
        (local.set $c8 (i32.add (local.get $c8) (i32.const 8)))
        (local.set $co (i32.add (local.get $co) (local.get $ov8)))
        (br_if $c (local.tee $c (i32.sub (local.get $c) (i32.const 1)))))
      (br_if $b (i32.le_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $a))))
    (br_if $a (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $v))))
  (local.get $sum))

;; $a4_keep(e): a set's energy goes behind the last one's in $SETSA4. Reads and writes the sets @112.
(func $a4_keep (param $e f64)
  (local $n i32)
  (local.set $n (i32.load offset=112 (global.get $HA4)))
  (f64.store (i32.add (global.get $SETSA4) (i32.shl (local.get $n) (i32.const 3))) (local.get $e))
  (i32.store offset=112 (global.get $HA4) (i32.add (local.get $n) (i32.const 1))))  ;; sets

;; $a4_triples() -> f64: the triples' energy from $XA4, hartree, and stage 3 (WIDE.md B7; referee `triples`).
;; Must not break: first the sets i > j > k, i outermost, each twice its sum; then the sets (i, j, j), i outermost, j
;; over the others; the energies are added in that order from +0.0.
(func $a4_triples (result f64)
  (local $o i32) (local $i i32) (local $j i32) (local $k i32) (local $e f64) (local $sum f64)
  (local.set $o (i32.load offset=36 (global.get $HA4)))
  (call $a4_lay_sides)
  ;; three different orbitals, tested at the top: fewer than three have none
  (block $over
    (local.set $i (i32.const 2))
    (loop $i
      (br_if $over (i32.ge_u (local.get $i) (local.get $o)))
      (local.set $j (i32.const 1))
      (loop $j
        (local.set $k (i32.const 0))
        (loop $k
          (call $a4_cube (local.get $i) (local.get $j) (local.get $k) (global.get $WPA4))
          (call $a4_cube (local.get $i) (local.get $k) (local.get $j) (global.get $WOA4))
          (local.set $e
            (f64.mul (f64.const 2.0)
              (call $a4_set (local.get $i) (local.get $j) (local.get $k) (global.get $WPA4) (global.get $WOA4))))
          (call $a4_keep (local.get $e))
          (local.set $sum (f64.add (local.get $sum) (local.get $e)))
          (br_if $k (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $j))))
        (br_if $j (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $i)))
  ;; two alike
  (local.set $i (i32.const 0))
  (loop $i
    (local.set $j (i32.const 0))
    (loop $j
      (if (i32.ne (local.get $i) (local.get $j))
        (then
          (call $a4_cube (local.get $i) (local.get $j) (local.get $j) (global.get $WPA4))
          (local.set $e
            (call $a4_set (local.get $i) (local.get $j) (local.get $j) (global.get $WPA4) (global.get $WPA4)))
          (call $a4_keep (local.get $e))
          (local.set $sum (f64.add (local.get $sum) (local.get $e)))))
      (br_if $j (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $o))))
    (br_if $i (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $o))))
  (local.get $sum))

;; ---------------------------------------------------------------------------------------------
;; WIDE.md B5: the seam

;; $a4_size(o, v, eps, g, reach): the sizes of a solve into the header (referee `Work::size`). o and v are 1 or more.
(func $a4_size (param $o i32) (param $v i32) (param $eps i32) (param $g i32) (param $reach i32)
  (local $m i32) (local $n i32) (local $h i32)
  (local.set $h (global.get $HA4))
  (local.set $m (i32.add (local.get $o) (local.get $v)))
  (i32.store offset=32 (local.get $h) (local.get $reach))  ;; reach
  (i32.store offset=36 (local.get $h) (local.get $o))  ;; o
  (i32.store offset=40 (local.get $h) (local.get $v))  ;; v
  (i32.store offset=44 (local.get $h) (local.get $m))  ;; m
  (i32.store offset=52 (local.get $h) (i32.mul (local.get $o) (local.get $o)))  ;; oo
  (i32.store offset=60 (local.get $h) (call $a4_tri (local.get $o) (i32.const 0)))  ;; nij = o (o + 1) / 2
  (i32.store offset=64 (local.get $h) (call $a4_tri (i32.sub (local.get $o) (i32.const 1)) (i32.const 0)))  ;; nk
  (i32.store offset=68 (local.get $h) (call $a4_tri (local.get $v) (i32.const 0)))  ;; nv
  (i32.store offset=76 (local.get $h) (local.get $eps))  ;; the levels
  (i32.store offset=80 (local.get $h) (local.get $g))  ;; G
  (i32.store offset=84 (local.get $h) (i32.shl (local.get $o) (i32.const 3)))  ;; the bytes of o
  (i32.store offset=88 (local.get $h) (i32.shl (local.get $v) (i32.const 3)))  ;; of v
  (i32.store offset=116 (local.get $h) (i32.and (i32.add (local.get $v) (i32.const 3)) (i32.const -4)))  ;; v4
  (local.set $n (i32.mul (local.get $o) (local.get $v)))
  (i32.store offset=48 (local.get $h) (local.get $n))  ;; ov
  (i32.store offset=92 (local.get $h) (i32.shl (local.get $n) (i32.const 3)))  ;; its bytes
  (local.set $n (i32.mul (local.get $v) (local.get $v)))
  (i32.store offset=56 (local.get $h) (local.get $n))  ;; vv
  (i32.store offset=96 (local.get $h) (i32.shl (local.get $n) (i32.const 3)))  ;; its bytes
  (i32.store offset=120 (local.get $h) (i32.and (i32.add (local.get $n) (i32.const 3)) (i32.const -4)))  ;; vv4
  (local.set $n
    (i32.add (i32.load offset=48 (local.get $h)) (i32.mul (i32.load offset=60 (local.get $h)) (local.get $n))))
  (i32.store offset=72 (local.get $h) (local.get $n))  ;; nx = ov + nij vv
  (i32.store offset=100 (local.get $h) (i32.shl (local.get $n) (i32.const 3)))  ;; its bytes
  ;; a row of G is np = m (m + 1) / 2 numbers rounded up to even
  (i32.store offset=104 (local.get $h)
    (i32.shl
      (i32.and (i32.add (call $a4_tri (local.get $m) (i32.const 0)) (i32.const 1)) (i32.const -2))
      (i32.const 3))))

;; $amps4b(o, v, eps, g, reach, tight) -> i32: the second half, from the seam to its three energies (WIDE.md B5;
;; referee `amps`).
;;   o, v: the filled orbitals that are not frozen and the empty ones, any number. eps, g: the addresses of the m =
;;   o + v levels, hartree, and of the square G. reach: 1 second order, 2 CCSD, 3 CCSD(T). tight: 1 in a lone
;;   molecule, where a cycle's step ends under 2^-34 and not 2^-24.
;; Result: 0; 11 past a limit, and then the regions stay as they are; 13 where 100 cycles do not settle it.
;; Writes the header's readings: second order's energy @0, CCSD's @8, the triples' @16, the cycles @24, the code @28;
;; and every region that the reach asks for.
(func $amps4b (param $o i32) (param $v i32) (param $eps i32) (param $g i32) (param $reach i32) (param $tight i32)
  (result i32)
  (local $h i32) (local $n i32) (local $slot i32) (local $have i32) (local $stop f64)
  (local.set $h (global.get $HA4))
  (call $a4_zero (local.get $h) (i32.const 32))
  (if (i32.or
        (i32.gt_u (local.get $o) (global.get $FILLA4))
        (i32.gt_u (local.get $v) (global.get $VOIDA4)))
    (then
      (i32.store offset=28 (local.get $h) (i32.const 11))  ;; code
      (return (i32.const 11))))
  (call $a4_zero (local.get $h) (i32.const 256))
  (if (i32.or (i32.eqz (local.get $o)) (i32.eqz (local.get $v))) (then (return (i32.const 0))))
  (call $a4_size (local.get $o) (local.get $v) (local.get $eps) (local.get $g) (local.get $reach))
  (call $a4_gather)
  (f64.store offset=0 (local.get $h) (call $a4_second))  ;; second order's energy
  (if (i32.lt_u (local.get $reach) (i32.const 2)) (then (return (i32.const 0))))
  (local.set $stop (select (global.get $a4_M34) (global.get $a4_M24) (local.get $tight)))
  (block $settled
    ;; one pass a cycle, 1 or more: its result and its step take slot n mod 8
    (loop $cycle
      (local.set $slot (i32.and (local.get $n) (i32.const 7)))
      (i32.store offset=108 (local.get $h)  ;; the slot
        (i32.add (global.get $MIXA4) (i32.mul (local.get $slot) (i32.load offset=100 (local.get $h)))))
      (call $a4_cycle)
      (local.set $n (i32.add (local.get $n) (i32.const 1)))
      (i32.store offset=24 (local.get $h) (local.get $n))  ;; cycles
      (local.set $have (select (local.get $n) (i32.const 8) (i32.lt_u (local.get $n) (i32.const 8))))
      (br_if $settled
        (f64.lt (call $a4_step (local.get $slot) (local.get $have)) (local.get $stop)))
      (call $a4_mingle (local.get $slot) (local.get $have))
      (br_if $cycle (i32.lt_u (local.get $n) (i32.const 100))))
    (i32.store offset=28 (local.get $h) (i32.const 13))  ;; code
    (return (i32.const 13)))
  (call $a4_copy (global.get $XA4) (i32.load offset=108 (local.get $h)) (i32.load offset=100 (local.get $h)))
  (f64.store offset=8 (local.get $h) (call $a4_energy))  ;; CCSD's energy
  (if (i32.gt_u (local.get $reach) (i32.const 2))
    (then (f64.store offset=16 (local.get $h) (call $a4_triples))))  ;; the triples'
  (i32.const 0))

;; $a4_fnv(h, p, n) -> i64: the FNV-1a 64 h carried on over n bytes from p.
(func $a4_fnv (param $h i64) (param $p i32) (param $n i32) (result i64)
  (local $end i32)
  (local.set $end (i32.add (local.get $p) (local.get $n)))
  (block $done
    (loop $byte
      (br_if $done (i32.ge_u (local.get $p) (local.get $end)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
      (local.set $p (i32.add (local.get $p) (i32.const 1)))
      (br $byte)))
  (local.get $h))

;; $amps4b_stage(k) -> i64: the FNV-1a 64 of a stage of the second half (referee `Work::stage`).
;;   k: 0 the integrals the cycles read; 1 the amplitudes; 2 the last cycle's X, Z and s; 3 the energy of each set of
;;   the triples. The kernel's own stages 8 to 11 are these.
;; Result: the digest; a stage that the last solve did not reach has no bytes, and any other k neither.
;; Reads the sizes of $HA4, which stay from the last solve that was within the limits.
(func $amps4b_stage (param $k i32) (result i64)
  (local $h i64) (local $s i32) (local $n i32)
  (local.set $h (i64.const 0xcbf29ce484222325))
  ;; the bytes of a square of ov by ov, and of oo rows of ov
  (local.set $s (i32.mul (i32.load offset=48 (global.get $HA4)) (i32.load offset=92 (global.get $HA4))))
  (local.set $n (i32.mul (i32.load offset=52 (global.get $HA4)) (i32.load offset=92 (global.get $HA4))))
  (if (i32.eqz (local.get $k))
    (then
      (local.set $h (call $a4_fnv (local.get $h) (global.get $K1A4) (local.get $s)))
      (local.set $h (call $a4_fnv (local.get $h) (global.get $KXA4) (local.get $s)))
      (local.set $h (call $a4_fnv (local.get $h) (global.get $KLA4) (local.get $s)))
      (local.set $h (call $a4_fnv (local.get $h) (global.get $KMA4) (local.get $s)))
      (local.set $h (call $a4_fnv (local.get $h) (global.get $KNA4) (local.get $n)))
      (local.set $n (i32.load offset=52 (global.get $HA4)))
      (return
        (call $a4_fnv (local.get $h) (global.get $KOA4)
          (i32.shl (i32.mul (local.get $n) (local.get $n)) (i32.const 3))))))
  (if (i32.eq (local.get $k) (i32.const 1))
    (then (return (call $a4_fnv (local.get $h) (global.get $XA4) (i32.load offset=100 (global.get $HA4))))))
  (if (i32.and
        (i32.eq (local.get $k) (i32.const 2))
        (i32.gt_u (i32.load offset=32 (global.get $HA4)) (i32.const 1)))
    (then
      (local.set $h (call $a4_fnv (local.get $h) (global.get $XRA4) (local.get $s)))
      (local.set $h (call $a4_fnv (local.get $h) (global.get $YRA4) (local.get $s)))
      (return (call $a4_fnv (local.get $h) (global.get $SA4) (local.get $s)))))
  (if (i32.eq (local.get $k) (i32.const 3))
    (then
      (return
        (call $a4_fnv (local.get $h) (global.get $SETSA4)
          (i32.shl (i32.load offset=112 (global.get $HA4)) (i32.const 3))))))
  (local.get $h))
