;; =====================================================================================================
;; 97p_pair4.wat -- tier S4p, two molecules' electrons solved together.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   Two molecules stand beside each other. The kernel finds the least energy of their electrons four times, each time
;;   with one thing more allowed. First each keeps the cloud it has alone, and one cloud only feels the other. Then no
;;   two alike electrons stand in one place, so the clouds push apart. Then each cloud bends to the other. Last, an
;;   electron crosses from one molecule to the other. The four steps are what two molecules do to each other, told
;;   apart. Nothing is averaged: every way the electrons can stand is weighed.
;;
;; WHY IT EXISTS.
;;   It is the fourth step up from the hadron (briefs/PAIR.md, the research lead's word of 2026-12-25). S4e solves one
;;   molecule; this solves a pair, and hands the molecule's law (briefs/LAW.md) the numbers of its walls, its contacts
;;   and its charge transfer, which that law took from the engine's record of 65 pairs of waters. Two waters have
;;   1,001 strings a spin and 1,002,001 determinants. Tests P0 to P9, gate4p.mjs.
;;   Declared: the basis, 98e_table4e.wat. Computed: every number that follows from it.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs): "Atoms join to make a molecule.
;;   Many water molecules together make a drop." The four steps are what holds them together. Straight line step 7
;;   (a thing is a pattern that closes). Nothing here is drawn; holon-draw-ladder draws the rung's live scene.
;;
;; LEAN. none.
;;
;; SPEC.    engine/kernel/briefs/PAIR.md, B1 to B7.
;; REFEREE. engine/crates/holon-kernel-ref/src/pair4.rs, `Pair4`: `init`, `atom`, `solve`, `stage` and the fields of
;;          its `Head`; each function below names its own. Bit for bit.
;;
;; MEMORY IT OWNS (bases are globals of src_s4p/00_memory.wat, where every layout stands).
;;   $H4P 0x75AA900, 256 bytes: the header. $SIDE4P 0x75AAA00, 128, and $NUC4P 0x75AAA80, 640: the two molecules'
;;   counts and nuclei.
;;   $PULL4P 0x75AAD00, 896; $ORB4P 0x75AB080, 1,600; $DENS4P 0x75AB6C0, 896; $STATE4P 0x75ABA40, 1,016,064: each
;;   molecule alone, its attraction, orbitals, density and state.
;;   $LOW4P 0x76A3B40, 1,568: stage 0, the triangle.
;;   $MASK4P 0x76A4180, 4,004; $AT4P 0x76A5140, 65,536; $LEFT4P 0x76B5140, 80,080: the strings, their index, and the
;;   strings of one electron more.
;;   $OWN4P 0x76C8A40, 2,490,488: stage 2, the one-spin matrix by its entries. $WHO4P 0x7928AC0, 1,245,244, and
;;   $CUT4P 0x7A58B00, 4,004: the string each stands at, and where the first two parts of a row end.
;;   $FORTH4P 0x7A59AC0, 458,496, and $BACK4P 0x7AC99C0, 412,800: the change of orbitals and its transpose, by steps.
;;   $PAN4P 0x7B2E640, 96,096: twelve columns side by side. $G4P 0x7B45DC0 and $Z4P 0x7B69180, 144,288 each, and
;;   $U4P 0x7B8C540, 211,680: a string of one more, its rows, what its blocks give back, and its integrals.
;;   $X4P 0x7BC0040 (stage 5, the lowest state), $HX4P, $W4P, $HW4P, $P4P, $HP4P and $DIAG4P, 4,016,016 each; $MX4P
;;   0x9693700, $MW4P, $MP4P, $PROD4P (stage 3, the product) and $STAY4P (stage 4, the lowest with no crossing),
;;   1,020,096 each: the packed states.
;;   $TC4P 0x9B70E40, $TX4P 0xA3239C0 and $TY4P 0xAAD6540, 8,072,064 each: the tables.
;;   $BC4P 0xB2890C0 to the end of $F4P, 18,928: scratch.
;;   Read but owned by 97e_exact4.wat: $H4E, $BASE4E, $NUC4E, $SHL4E, $ONE4E, $TWO4E, $ORB4E, $OVER4E (stage 1),
;;   $DENS4E and $X4E. This tier writes the pair's nuclei, shells and orbitals into $NUC4E, $SHL4E and $ORB4E, and
;;   takes $LINE4E and $EIG4E for its sums and its 3 x 3.
;;
;; CALLS.     $e_init, $e_count, $e_solve, $e_why, $e_energy, $e_lay_shells, $e_lay_rows, $e_lay_pull, $e_lay_push,
;;            $e_lay_over, $e_jacobi, $e_dot, $e_put, $e_tri, $e_odd, $e_copy, $e_zero and the globals $e_CLOSE,
;;            $ORBS4E and $NUCS4E, of 97e_exact4.wat and the page map.
;; CALLED BY. no other fragment.
;; EXPORTS.   p_init, p_atom, p_solve, p_atoms, p_electrons, p_strings, p_dets, p_passes, p_refusals, p_why, p_energy,
;;            p_step, p_resid, p_norm, p_stage.
;; CERTIFIED. engine/kernel/S4P_RESULTS.md; pins4p.json, pins4p.sha256, PINS4P_SHAPE.md; gate4p.mjs, plants4p.mjs.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   Every operation and every sum stands in the referee's order. A sum along a packed state adds the even places in
;;   one lane and the odd places in the other, from +0.0, and the two at the end. Every other sum adds its terms one
;;   by one, each number of a row on its own: how many columns a turn takes, the blocks and the order of the turns are
;;   speed alone, and no bit hangs on them. A place past a row's last number keeps what the referee leaves there. A
;;   refused solve writes no reading.
;;   Every loop is tested at its bottom: its count is 1 or more by the sizes, or a test of the count stands in front.
;;
;; CONSTANTS.
;;   $p_R2 = 0x1.6a09e667f3bcdp+0 = 1.4142135623730951 = sqrt(2), what a packed state holds off the diagonal over what
;;   its table holds; $p_R2I = 0x1.6a09e667f3bcdp-1 = 0.7071067811865476, its inverse.
;;   0x1.12e0be826d695p-30 = 1e-9, the most a molecule's state differs from its own mirror. 0x1.5798ee2308c3ap-27 =
;;   1e-8, the least pivot of the overlap. 0x1.47ae147ae147bp-7 = 0.01 hartree, the least a direction is divided by.
;;   0x1p-36 = 1.5e-11 hartree^2 = (2^-18)^2, the stop, on the residual's square. 0x1p-128 = 2.9e-39 hartree^2, where
;;   the turns of the 3 x 3 end. 100 passes, the most a solve takes.
;;   The turns. 12 columns, 96 bytes: six sums of two lanes, which stay in registers where eight do not. 6 columns, 48
;;   bytes, for two rows at once: a row of a block is made a multiple of six places long with places that hold 0. 32
;;   rows by 32 columns, 256 bytes a row, where a table is written across.
;;   Bytes a molecule: 64 of $SIDE4P, 320 = 10 x 32 of $NUC4P, 448 = 56 x 8 of $PULL4P and of $DENS4P, 800 = 10 x 10 x
;;   8 of $ORB4P, 508,032 = 252 x 252 x 8 of $STATE4P. 120 = 15 f64, an element of $BASE4E. 128 and 160, the second
;;   and the third state's rows in $EIG4E past the first's at 96. 80 = the ten f64 of the energies and the steps.
;;   255, the charge's eight bits of $e_count's word. 31, the highest bit of a mask.
;;   0xcbf29ce484222325 and 0x100000001b3: the FNV-1a 64 offset basis and prime.
;; =====================================================================================================


;; ---------------------------------------------------------------------------------------------
;; The constants more than one function takes; the header's CONSTANTS gives each its decimal and its source.
(global $p_R2    f64 (f64.const 0x1.6a09e667f3bcdp+0))
(global $p_R2I   f64 (f64.const 0x1.6a09e667f3bcdp-1))

;; $p_refuse(code, ret) -> i32: count a refusal and keep its code (PAIR.md B3; referee `Pair4::refuse`).
;;   code: 1 to 10, as B3 lists them. ret: what the call returns.
;; Result: ret. Reads and writes refusals @20; writes why @24.
(func $p_refuse (param $code i32) (param $ret i32) (result i32)
  (i32.store offset=20 (global.get $H4P) (i32.add (i32.load offset=20 (global.get $H4P)) (i32.const 1)))  ;; refusals
  (i32.store offset=24 (global.get $H4P) (local.get $code))  ;; why
  (local.get $ret))

;; $p_row(i) -> i32: the bytes of a packed state before its row i, 16 floor((i + 1) / 2) (floor(i / 2) + 1) (PAIR.md
;; B5; referee `row`). Row i holds i + 1 numbers, and one more where that count is odd.
(func $p_row (param $i i32) (result i32)
  (i32.shl
    (i32.mul
      (i32.shr_u (i32.add (local.get $i) (i32.const 1)) (i32.const 1))
      (i32.add (i32.shr_u (local.get $i) (i32.const 1)) (i32.const 1)))
    (i32.const 4)))

;; $p_sign(n) -> f64: 1.0 where n is even, -1.0 where it is odd (referee `sign`).
(func $p_sign (param $n i32) (result f64)
  (select (f64.const -1.0) (f64.const 1.0) (i32.and (local.get $n) (i32.const 1))))

;; $p_init() (export "p_init"): no nuclei, every reading 0 (PAIR.md B3; referee `Pair4::init`).
;; Writes what $e_init writes, $H4P and $SIDE4P.
(func $p_init (export "p_init")
  (call $e_init)
  (call $e_zero (global.get $H4P) (i32.const 256))
  (call $e_zero (global.get $SIDE4P) (i32.const 128)))

;; $p_atom(side, z, a, x, y, w) -> i32 (export "p_atom"): set a nucleus of one of the two molecules at a point
;; (PAIR.md B3; referee `Pair4::atom`).
;;   side: 0 or 1, the molecule. z, a: the nucleus's protons and nucleons. x, y, w: its place, bohr.
;; Result: its index in that molecule; -1 and a refusal of code 1 (no such words), 2 (no row in the basis), 3 (no such
;; side, or ten stand there) or 4 (a place that is not finite, or within 0.01 bohr of a nucleus of either molecule).
;; Reads and writes atoms @0 and electrons @4 of $H4P and of the side's record, and $NUC4P.
(func $p_atom (export "p_atom") (param $side i32) (param $z i32) (param $a i32) (param $x f64) (param $y f64)
  (param $w f64) (result i32)
  (local $c i32) (local $me i32) (local $m i32) (local $t i32) (local $p i32) (local $end i32) (local $dx f64)
  (local $dy f64) (local $dz f64)
  (local.set $c (call $e_count (local.get $z) (local.get $a)))
  (if (i32.lt_s (local.get $c) (i32.const 0))
    (then (return (call $p_refuse (i32.sub (i32.const 0) (local.get $c)) (i32.const -1)))))
  (if (i32.gt_u (local.get $side) (i32.const 1)) (then (return (call $p_refuse (i32.const 3) (i32.const -1)))))
  (local.set $me (i32.add (global.get $SIDE4P) (i32.shl (local.get $side) (i32.const 6))))
  (local.set $m (i32.load offset=0 (local.get $me)))
  (if (i32.eq (local.get $m) (global.get $NUCS4E)) (then (return (call $p_refuse (i32.const 3) (i32.const -1)))))
  ;; a number less itself is 0 and nothing else is
  (if (i32.or
        (i32.or
          (f64.ne (f64.sub (local.get $x) (local.get $x)) (f64.const 0.0))
          (f64.ne (f64.sub (local.get $y) (local.get $y)) (f64.const 0.0)))
        (f64.ne (f64.sub (local.get $w) (local.get $w)) (f64.const 0.0)))
    (then (return (call $p_refuse (i32.const 4) (i32.const -1)))))
  ;; one pass a molecule, inside it one a nucleus that stands; t is 0, then 64
  (loop $molecule
    (local.set $p (i32.add (global.get $NUC4P) (i32.mul (local.get $t) (i32.const 5))))
    (local.set $end
      (i32.add (local.get $p)
        (i32.shl (i32.load offset=0 (i32.add (global.get $SIDE4P) (local.get $t))) (i32.const 5))))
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
            (then (return (call $p_refuse (i32.const 4) (i32.const -1)))))
          (br_if $other (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))))
    (br_if $molecule (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 64))) (i32.const 128))))
  ;; its record: 320 bytes a molecule, 32 a nucleus
  (local.set $p
    (i32.add (global.get $NUC4P)
      (i32.add (i32.mul (local.get $side) (i32.const 320)) (i32.shl (local.get $m) (i32.const 5)))))
  (f64.store offset=0 (local.get $p) (local.get $x))
  (f64.store offset=8 (local.get $p) (local.get $y))
  (f64.store offset=16 (local.get $p) (local.get $w))
  (i32.store offset=24 (local.get $p) (i32.and (local.get $c) (i32.const 255)))
  (local.set $c (i32.shr_u (local.get $c) (i32.const 8)))
  (i32.store offset=0 (local.get $me) (i32.add (local.get $m) (i32.const 1)))  ;; the side's atoms
  (i32.store offset=4 (local.get $me) (i32.add (i32.load offset=4 (local.get $me)) (local.get $c)))  ;; its electrons
  (i32.store offset=0 (global.get $H4P) (i32.add (i32.load offset=0 (global.get $H4P)) (i32.const 1)))  ;; atoms
  (i32.store offset=4 (global.get $H4P) (i32.add (i32.load offset=4 (global.get $H4P)) (local.get $c)))  ;; electrons
  (local.get $m))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md B4: the strings of the pair, the two molecules alone, and their clouds

;; $p_lay_strings() -> i32: the strings of the pair, a bit an orbital, in three parts, each in rising order; and those
;; of one electron more, in three parts too, with the string each of their places leaves (PAIR.md B2 and B6; referee
;; `Pair4::lay_strings`).
;; Result: 1, or 0 past 1,001 strings.
;; Reads na @152, n @156, ka @160, k @164. Writes $MASK4P, $AT4P, $LEFT4P, n0 @168, n1 @172, ns @176, h0 @180, h1
;; @184, hs @188.
;; Must not break: the strings' parts are ka electrons in the first molecule's orbitals, more, fewer; the others' are
;; more than ka, ka, fewer; a string's places run from its lowest orbital up.
(func $p_lay_strings (result i32)
  (local $k i32) (local $ka i32) (local $low i32) (local $end i32) (local $m i32) (local $c i32) (local $part i32)
  (local $a i32) (local $e i32) (local $x i32)
  (local.set $ka (i32.load offset=160 (global.get $H4P)))
  (local.set $k (i32.load offset=164 (global.get $H4P)))
  (local.set $low (i32.sub (i32.shl (i32.const 1) (i32.load offset=152 (global.get $H4P))) (i32.const 1)))
  (local.set $end (i32.shl (i32.const 1) (i32.load offset=156 (global.get $H4P))))
  ;; one pass a mask: how many are strings, and no index at any of them so far
  (loop $mask
    (i32.store (i32.add (global.get $AT4P) (i32.shl (local.get $m) (i32.const 2))) (i32.const -1))
    (local.set $c (i32.add (local.get $c) (i32.eq (i32.popcnt (local.get $m)) (local.get $k))))
    (br_if $mask (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $end))))
  (if (i32.gt_u (local.get $c) (global.get $STRS4P)) (then (return (i32.const 0))))
  ;; the strings: one pass a part, inside it one a mask
  (local.set $c (i32.const 0))
  (loop $part
    (local.set $m (i32.const 0))
    (loop $mask
      (if (i32.eq (i32.popcnt (local.get $m)) (local.get $k))
        (then
          (local.set $a (i32.popcnt (i32.and (local.get $m) (local.get $low))))
          (if (i32.eq (local.get $part)
                (select
                  (i32.const 0)
                  (select (i32.const 1) (i32.const 2) (i32.gt_u (local.get $a) (local.get $ka)))
                  (i32.eq (local.get $a) (local.get $ka))))
            (then
              (i32.store (i32.add (global.get $MASK4P) (i32.shl (local.get $c) (i32.const 2))) (local.get $m))
              (i32.store (i32.add (global.get $AT4P) (i32.shl (local.get $m) (i32.const 2))) (local.get $c))
              (local.set $c (i32.add (local.get $c) (i32.const 1)))))))
      (br_if $mask (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $end))))
    ;; n0, n1, ns
    (i32.store offset=168 (i32.add (global.get $H4P) (i32.shl (local.get $part) (i32.const 2))) (local.get $c))
    (br_if $part (i32.lt_u (local.tee $part (i32.add (local.get $part) (i32.const 1))) (i32.const 3))))
  ;; the strings of k + 1 electrons, the same way
  (local.set $k (i32.add (local.get $k) (i32.const 1)))
  (local.set $c (i32.const 0))
  (local.set $e (global.get $LEFT4P))
  (local.set $part (i32.const 0))
  (loop $part
    (local.set $m (i32.const 0))
    (loop $mask
      (if (i32.eq (i32.popcnt (local.get $m)) (local.get $k))
        (then
          (local.set $a (i32.popcnt (i32.and (local.get $m) (local.get $low))))
          (if (i32.eq (local.get $part)
                (select
                  (i32.const 0)
                  (select (i32.const 1) (i32.const 2) (i32.eq (local.get $a) (local.get $ka)))
                  (i32.gt_u (local.get $a) (local.get $ka))))
            (then
              ;; one pass a place: the string without its electron, and its orbital
              (local.set $x (local.get $m))
              (loop $place
                (local.set $a (i32.ctz (local.get $x)))
                (i32.store offset=0 (local.get $e)
                  (i32.load
                    (i32.add (global.get $AT4P)
                      (i32.shl (i32.xor (local.get $m) (i32.shl (i32.const 1) (local.get $a))) (i32.const 2)))))
                (i32.store offset=4 (local.get $e) (local.get $a))
                (local.set $e (i32.add (local.get $e) (i32.const 8)))
                (br_if $place
                  (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))
              (local.set $c (i32.add (local.get $c) (i32.const 1)))))))
      (br_if $mask (i32.lt_u (local.tee $m (i32.add (local.get $m) (i32.const 1))) (local.get $end))))
    ;; h0, h1, hs
    (i32.store offset=180 (i32.add (global.get $H4P) (i32.shl (local.get $part) (i32.const 2))) (local.get $c))
    (br_if $part (i32.lt_u (local.tee $part (i32.add (local.get $part) (i32.const 1))) (i32.const 3))))
  (i32.const 1))

;; $p_lay_alone(s) -> i32: one molecule solved alone by $e_solve, and what the pair needs of it copied out (PAIR.md
;; B4; referee `Pair4::lay_alone`).
;;   s: 0 or 1, the molecule.
;; Result: 0; or $e_solve's code, or 10 where its state is not its own mirror within 1e-9.
;; Reads the side's record and $NUC4P. Writes S4e's regions, st @12, the strings @16, the bytes of a row of the state
;; @20 and the energy @24 of the side's record, and the side's place in $PULL4P, $ORB4P, $DENS4P and $STATE4P.
(func $p_lay_alone (param $s i32) (result i32)
  (local $me i32) (local $sp i32) (local $st i32) (local $x i32) (local $end i32) (local $i i32) (local $j i32)
  (local $c i32)
  (local.set $me (i32.add (global.get $SIDE4P) (i32.shl (local.get $s) (i32.const 6))))
  (call $e_copy (global.get $NUC4E) (i32.add (global.get $NUC4P) (i32.mul (local.get $s) (i32.const 320)))
    (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5)))
  (i32.store offset=0 (global.get $H4E) (i32.load offset=0 (local.get $me)))  ;; atoms
  (i32.store offset=4 (global.get $H4E) (i32.load offset=4 (local.get $me)))  ;; electrons
  (if (i32.eqz (call $e_solve)) (then (return (call $e_why))))
  (f64.store offset=24 (local.get $me) (call $e_energy))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (i32.store offset=12 (local.get $me) (local.get $st))
  (i32.store offset=16 (local.get $me) (i32.load offset=208 (global.get $H4E)))
  ;; its attraction to its own nuclei is the third triangle of $ONE4E
  (call $e_copy (i32.add (global.get $PULL4P) (i32.mul (local.get $s) (i32.const 448)))
    (i32.add (global.get $ONE4E) (i32.shl (local.get $sp) (i32.const 1))) (local.get $sp))
  (call $e_copy (i32.add (global.get $DENS4P) (i32.mul (local.get $s) (i32.const 448))) (global.get $DENS4E)
    (local.get $sp))
  (call $e_copy (i32.add (global.get $ORB4P) (i32.mul (local.get $s) (i32.const 800))) (global.get $ORB4E)
    (i32.mul (i32.load offset=8 (local.get $me)) (local.get $st)))
  (local.set $st (i32.load offset=232 (global.get $H4E)))
  (i32.store offset=20 (local.get $me) (local.get $st))
  (local.set $x (i32.add (global.get $STATE4P) (i32.mul (local.get $s) (i32.const 508032))))
  (local.set $end (i32.mul (i32.load offset=16 (local.get $me)) (local.get $st)))
  (call $e_copy (local.get $x) (global.get $X4E) (local.get $end))
  ;; one pass a row under the first, inside it one a number before the diagonal and the one across from it
  (local.set $end (i32.add (local.get $x) (local.get $end)))
  (local.set $i (i32.add (local.get $x) (local.get $st)))
  (if (i32.lt_u (local.get $i) (local.get $end))
    (then
      (loop $row
        (local.set $c (i32.add (local.get $c) (i32.const 8)))
        (local.set $j (i32.const 0))
        (loop $member
          (if (i32.eqz
                (f64.le
                  (f64.abs
                    (f64.sub
                      (f64.load (i32.add (local.get $i) (local.get $j)))
                      (f64.load
                        (i32.add (i32.add (local.get $x) (local.get $c))
                          (i32.mul (i32.shr_u (local.get $j) (i32.const 3)) (local.get $st))))))
                  (f64.const 0x1.12e0be826d695p-30)))
            (then (return (i32.const 10))))
          (br_if $member (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $c))))
        (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (local.get $st))) (local.get $end))))))
  (i32.const 0))

;; $p_lay_shells(): the nuclei of both molecules in S4e's place, the first's before the second's; their shells and the
;; sizes (PAIR.md B4; referee `Pair4::solve` and `Exact4::lay_shells`).
;; Reads $SIDE4P, $NUC4P. Writes $NUC4E, $SHL4E, atoms @0, electrons @4 and shells @164 to the second spin's electrons
;; @188 of $H4E.
(func $p_lay_shells
  (local $a i32) (local $b i32) (local $p i32) (local $end i32) (local $o i32) (local $l i32) (local $n i32)
  (local.set $a (i32.shl (i32.load offset=0 (global.get $SIDE4P)) (i32.const 5)))
  (local.set $b (i32.shl (i32.load offset=64 (global.get $SIDE4P)) (i32.const 5)))
  (call $e_copy (global.get $NUC4E) (global.get $NUC4P) (local.get $a))
  (call $e_copy (i32.add (global.get $NUC4E) (local.get $a)) (i32.add (global.get $NUC4P) (i32.const 320))
    (local.get $b))
  (local.set $b (i32.add (local.get $a) (local.get $b)))
  (i32.store offset=0 (global.get $H4E) (i32.shr_u (local.get $b) (i32.const 5)))  ;; atoms
  (i32.store offset=4 (global.get $H4E)
    (i32.add (i32.load offset=4 (global.get $SIDE4P)) (i32.load offset=68 (global.get $SIDE4P))))  ;; electrons
  (call $e_lay_shells)
  ;; $e_lay_shells counts every shell and lays the first ten, and a pair has up to fourteen: here all of them, as it
  ;; lays them. One pass a nucleus, inside it one a shell, two past helium
  (local.set $p (global.get $NUC4E))
  (local.set $end (i32.add (local.get $p) (local.get $b)))
  (local.set $o (global.get $SHL4E))
  (loop $nucleus
    (local.set $l (i32.const 0))
    (loop $shell
      (i32.store offset=0 (local.get $o) (local.get $p))
      (i32.store offset=4 (local.get $o) (local.get $l))
      (i32.store offset=8 (local.get $o) (local.get $n))
      (i32.store offset=12 (local.get $o)
        (i32.add (global.get $BASE4E)
          (i32.mul (i32.sub (i32.load offset=24 (local.get $p)) (i32.const 1)) (i32.const 120))))
      (local.set $o (i32.add (local.get $o) (i32.const 16)))
      (local.set $n (i32.add (local.get $n) (i32.add (i32.const 1) (i32.mul (i32.const 3) (local.get $l)))))
      (br_if $shell
        (i32.lt_u
          (local.tee $l (i32.add (local.get $l) (i32.const 1)))
          (select (i32.const 2) (i32.const 1) (i32.gt_u (i32.load offset=24 (local.get $p)) (i32.const 2))))))
    (br_if $nucleus (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end)))))

;; $p_clouds() -> f64: the two clouds as they stand: each one's electrons in the field of the other's nuclei, the
;; electrons of one against those of the other, the nuclei against the nuclei (PAIR.md B4; referee `Pair4::clouds`).
;; Result: E_es, hartree.
;; Reads $SIDE4P, $NUC4P, $DENS4P, $PULL4P, and the pair's integrals in $ONE4E and $TWO4E.
;; Must not break: the attraction to the other's nuclei is the pair's less the molecule's own; a pair of two functions
;; counts twice; four sums from +0.0, the first two added, the last two added, then both.
(func $p_clouds (result f64)
  (local $sp i32) (local $s i32) (local $me i32) (local $n i32) (local $o i32) (local $pull i32) (local $d i32)
  (local $v i32) (local $i i32) (local $j i32) (local $k i32) (local $l i32) (local $b i32) (local $a i32)
  (local $nb i32) (local $na i32) (local $end i32) (local $last i32)
  (local $x f64) (local $f f64) (local $s0 f64) (local $s1 f64) (local $s2 f64) (local $s3 f64) (local $dx f64)
  (local $dy f64) (local $dz f64)
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  (local.set $na (i32.load offset=152 (global.get $H4P)))
  (local.set $pull (i32.add (global.get $ONE4E) (i32.shl (local.get $sp) (i32.const 1))))
  ;; one pass a molecule, inside it one a pair i >= j of its functions; o is where its functions start in the pair
  (loop $molecule
    (local.set $s1 (local.get $s0))
    (local.set $s0 (f64.const 0.0))
    (local.set $me (i32.add (global.get $SIDE4P) (i32.shl (local.get $s) (i32.const 6))))
    (local.set $n (i32.load offset=8 (local.get $me)))
    (local.set $d (i32.add (global.get $DENS4P) (i32.mul (local.get $s) (i32.const 448))))
    (local.set $v (i32.add (global.get $PULL4P) (i32.mul (local.get $s) (i32.const 448))))
    (local.set $i (i32.const 0))
    (loop $row
      (local.set $j (i32.const 0))
      (loop $pair
        (local.set $x (f64.load (local.get $d)))
        (if (i32.ne (local.get $i) (local.get $j)) (then (local.set $x (f64.add (local.get $x) (local.get $x)))))
        (local.set $s0
          (f64.add (local.get $s0)
            (f64.mul (local.get $x)
              (f64.sub
                (f64.load
                  (i32.add (local.get $pull)
                    (i32.shl
                      (call $e_tri (i32.add (local.get $o) (local.get $i)) (i32.add (local.get $o) (local.get $j)))
                      (i32.const 3))))
                (f64.load (local.get $v))))))
        (local.set $d (i32.add (local.get $d) (i32.const 8)))
        (local.set $v (i32.add (local.get $v) (i32.const 8)))
        (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
      (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n))))
    (local.set $o (local.get $na))
    (br_if $molecule (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 2))))
  ;; one pass a pair of the first's functions, a counting eight bytes, inside it one a pair k >= l of the second's:
  ;; the field f of the second's electrons there
  (local.set $nb (local.get $n))
  (local.set $i (i32.const 0))
  (loop $row
    (local.set $j (i32.const 0))
    (loop $pair
      (local.set $f (f64.const 0.0))
      (local.set $d (i32.add (global.get $DENS4P) (i32.const 448)))
      (local.set $k (i32.const 0))
      (loop $with
        (local.set $l (i32.const 0))
        (loop $member
          (local.set $x (f64.load (local.get $d)))
          (if (i32.ne (local.get $k) (local.get $l)) (then (local.set $x (f64.add (local.get $x) (local.get $x)))))
          (local.set $f
            (f64.add (local.get $f)
              (f64.mul (local.get $x)
                (f64.load
                  (i32.add (i32.add (global.get $TWO4E) (local.get $a))
                    (i32.mul (local.get $sp)
                      (call $e_tri
                        (i32.add (local.get $na) (local.get $k))
                        (i32.add (local.get $na) (local.get $l)))))))))
          (local.set $d (i32.add (local.get $d) (i32.const 8)))
          (br_if $member (i32.le_u (local.tee $l (i32.add (local.get $l) (i32.const 1))) (local.get $k))))
        (br_if $with (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 1))) (local.get $nb))))
      (local.set $x (f64.load (i32.add (global.get $DENS4P) (local.get $a))))
      (if (i32.ne (local.get $i) (local.get $j)) (then (local.set $x (f64.add (local.get $x) (local.get $x)))))
      (local.set $s2 (f64.add (local.get $s2) (f64.mul (local.get $x) (local.get $f))))
      (local.set $a (i32.add (local.get $a) (i32.const 8)))
      (br_if $pair (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $na))))
  ;; one pass a nucleus of the first, inside it one a nucleus of the second
  (local.set $i (global.get $NUC4P))
  (local.set $end (i32.add (local.get $i) (i32.shl (i32.load offset=0 (global.get $SIDE4P)) (i32.const 5))))
  (local.set $last
    (i32.add (i32.add (global.get $NUC4P) (i32.const 320))
      (i32.shl (i32.load offset=64 (global.get $SIDE4P)) (i32.const 5))))
  (loop $nucleus
    (local.set $j (i32.add (global.get $NUC4P) (i32.const 320)))
    (loop $other
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $i)) (f64.load offset=0 (local.get $j))))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $i)) (f64.load offset=8 (local.get $j))))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $i)) (f64.load offset=16 (local.get $j))))
      (local.set $s3
        (f64.add (local.get $s3)
          (f64.div
            (f64.convert_i32_s (i32.mul (i32.load offset=24 (local.get $i)) (i32.load offset=24 (local.get $j))))
            (f64.sqrt
              (f64.add
                (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                (f64.mul (local.get $dz) (local.get $dz)))))))
      (br_if $other (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $last))))
    (br_if $nucleus (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $end))))
  ;; s1 is the first molecule's sum and s0 the second's
  (f64.add (f64.add (local.get $s1) (local.get $s0)) (f64.add (local.get $s2) (local.get $s3))))

;; $p_nuclei() -> f64: the repulsion of all the pair's nuclei (PAIR.md B6; referee `Pair4::solve`).
;; Result: hartree. Reads $NUC4E as $p_lay_shells left it.
;; Must not break: a nucleus against each before it, from +0.0.
(func $p_nuclei (result f64)
  (local $i i32) (local $j i32) (local $end i32) (local $s f64) (local $dx f64) (local $dy f64) (local $dz f64)
  (local.set $i (i32.add (global.get $NUC4E) (i32.const 32)))
  (local.set $end (i32.add (global.get $NUC4E) (i32.shl (i32.load offset=0 (global.get $H4E)) (i32.const 5))))
  ;; one pass a nucleus from the second on, and there are two at the least; inside it one a nucleus before it
  (loop $nucleus
    (local.set $j (global.get $NUC4E))
    (loop $before
      (local.set $dx (f64.sub (f64.load offset=0 (local.get $i)) (f64.load offset=0 (local.get $j))))
      (local.set $dy (f64.sub (f64.load offset=8 (local.get $i)) (f64.load offset=8 (local.get $j))))
      (local.set $dz (f64.sub (f64.load offset=16 (local.get $i)) (f64.load offset=16 (local.get $j))))
      (local.set $s
        (f64.add (local.get $s)
          (f64.div
            (f64.convert_i32_s (i32.mul (i32.load offset=24 (local.get $i)) (i32.load offset=24 (local.get $j))))
            (f64.sqrt
              (f64.add
                (f64.add (f64.mul (local.get $dx) (local.get $dx)) (f64.mul (local.get $dy) (local.get $dy)))
                (f64.mul (local.get $dz) (local.get $dz)))))))
      (br_if $before (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $i))))
    (br_if $nucleus (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $end))))
  (local.get $s))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md B2 and B6: the triangle, the shears, the one-spin matrix, the diagonal and the product

;; $p_lay_triangle() -> i32: stage 0 and the pair's orbitals. The first molecule's stand as they are; an orbital of
;; the second less what it shares with each before it, over its pivot's root, is the pair's (PAIR.md B6; referee
;; `Pair4::lay_triangle`).
;; Result: 1, or 0 where a pivot stands under 1e-8.
;; Reads $ORB4P and the pair's overlap in $ONE4E. Writes $LOW4P, $ORB4E, $F4P and the bytes of stage 0 @128.
;; Must not break: the overlap with the first's functions, then with its orbitals, each sum from +0.0; a member of the
;; factor less the products of the two rows in rising order; the orbital less each before it in that order, and the
;; multiply by the pivot's inverse last.
(func $p_lay_triangle (result i32)
  (local $na i32) (local $nb i32) (local $st i32) (local $ra i32) (local $rb i32) (local $q i32) (local $lq i32)
  (local $lr i32) (local $i i32) (local $j i32) (local $p i32) (local $r i32) (local $o i32) (local $c i32)
  (local $end i32) (local $s f64) (local $v f64) (local $x v128)
  (local.set $na (i32.load offset=152 (global.get $H4P)))
  (local.set $nb (i32.load offset=72 (global.get $SIDE4P)))
  (local.set $ra (i32.load offset=12 (global.get $SIDE4P)))
  (local.set $rb (i32.load offset=76 (global.get $SIDE4P)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (call $e_zero (global.get $LOW4P) (i32.mul (local.get $nb) (local.get $st)))
  (call $e_zero (global.get $ORB4E) (i32.mul (i32.load offset=168 (global.get $H4E)) (local.get $st)))
  ;; the first's orbitals: one pass a row p, inside it one a function i
  (loop $row
    (local.set $i (i32.const 0))
    (loop $function
      (f64.store
        (i32.add
          (i32.add (global.get $ORB4E) (i32.mul (local.get $p) (local.get $st)))
          (i32.shl (local.get $i) (i32.const 3)))
        (f64.load
          (i32.add
            (i32.add (global.get $ORB4P) (i32.mul (local.get $p) (local.get $ra)))
            (i32.shl (local.get $i) (i32.const 3)))))
      (br_if $function (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $na))))
    (br_if $row (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $na))))
  ;; one pass an orbital q of the second; lq is its row of the triangle
  (local.set $lq (global.get $LOW4P))
  (loop $orbital
    (local.set $c
      (i32.add (i32.add (global.get $ORB4P) (i32.const 800)) (i32.mul (local.get $q) (local.get $rb))))
    ;; its overlap with each function of the first
    (local.set $i (i32.const 0))
    (loop $function
      (local.set $s (f64.const 0.0))
      (local.set $j (i32.const 0))
      (loop $own
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $c) (i32.shl (local.get $j) (i32.const 3))))
              (f64.load
                (i32.add (global.get $ONE4E)
                  (i32.shl (call $e_tri (i32.add (local.get $na) (local.get $j)) (local.get $i)) (i32.const 3)))))))
        (br_if $own (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $nb))))
      (f64.store (i32.add (global.get $F4P) (i32.shl (local.get $i) (i32.const 3))) (local.get $s))
      (br_if $function (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $na))))
    ;; and with each orbital of the first
    (local.set $p (i32.const 0))
    (loop $first
      (local.set $s (f64.const 0.0))
      (local.set $i (i32.const 0))
      (loop $function
        (local.set $s
          (f64.add (local.get $s)
            (f64.mul
              (f64.load
                (i32.add
                  (i32.add (global.get $ORB4P) (i32.mul (local.get $p) (local.get $ra)))
                  (i32.shl (local.get $i) (i32.const 3))))
              (f64.load (i32.add (global.get $F4P) (i32.shl (local.get $i) (i32.const 3)))))))
        (br_if $function (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $na))))
      (f64.store (i32.add (local.get $lq) (i32.shl (local.get $p) (i32.const 3))) (local.get $s))
      (br_if $first (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $na))))
    ;; the factor of what is left, whose overlap was the unit's: one pass a row r up to q, its own pivot last
    (local.set $r (i32.const 0))
    (local.set $lr (global.get $LOW4P))
    (loop $member
      (local.set $s (select (f64.const 1.0) (f64.const 0.0) (i32.eq (local.get $r) (local.get $q))))
      (local.set $end (i32.shl (i32.add (local.get $na) (local.get $r)) (i32.const 3)))
      (local.set $p (i32.const 0))
      (loop $before
        (local.set $s
          (f64.sub (local.get $s)
            (f64.mul
              (f64.load (i32.add (local.get $lq) (local.get $p)))
              (f64.load (i32.add (local.get $lr) (local.get $p))))))
        (br_if $before (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $end))))
      (if (i32.lt_u (local.get $r) (local.get $q))
        (then
          (f64.store (i32.add (local.get $lq) (local.get $end))
            (f64.div (local.get $s) (f64.load (i32.add (local.get $lr) (local.get $end)))))))
      (local.set $lr (i32.add (local.get $lr) (local.get $st)))
      (br_if $member (i32.le_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $q))))
    (if (i32.eqz (f64.ge (local.get $s) (f64.const 0x1.5798ee2308c3ap-27))) (then (return (i32.const 0))))
    (local.set $v (f64.sqrt (local.get $s)))
    (f64.store (i32.add (local.get $lq) (local.get $end)) (local.get $v))
    ;; the orbital over the pair's functions
    (local.set $o (i32.add (global.get $ORB4E) (i32.mul (i32.add (local.get $na) (local.get $q)) (local.get $st))))
    (local.set $j (i32.const 0))
    (loop $own
      (f64.store
        (i32.add (local.get $o) (i32.shl (i32.add (local.get $na) (local.get $j)) (i32.const 3)))
        (f64.load (i32.add (local.get $c) (i32.shl (local.get $j) (i32.const 3)))))
      (br_if $own (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $nb))))
    ;; less each before it, one pass an orbital p, inside it one two functions
    (local.set $c (global.get $ORB4E))
    (local.set $p (i32.const 0))
    (loop $less
      (local.set $x (v128.load64_splat (i32.add (local.get $lq) (local.get $p))))
      (local.set $i (i32.const 0))
      (loop $two
        (v128.store (i32.add (local.get $o) (local.get $i))
          (f64x2.sub (v128.load (i32.add (local.get $o) (local.get $i)))
            (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $c) (local.get $i))))))
        (br_if $two (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $st))))
      (local.set $c (i32.add (local.get $c) (local.get $st)))
      (br_if $less (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $end))))
    (local.set $x (f64x2.splat (f64.div (f64.const 1.0) (local.get $v))))
    (local.set $i (i32.const 0))
    (loop $two
      (v128.store (i32.add (local.get $o) (local.get $i))
        (f64x2.mul (v128.load (i32.add (local.get $o) (local.get $i))) (local.get $x)))
      (br_if $two (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 16))) (local.get $st))))
    (local.set $lq (i32.add (local.get $lq) (local.get $st)))
    (br_if $orbital (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $nb))))
  (i32.store offset=128 (global.get $H4P) (i32.mul (local.get $nb) (local.get $st)))  ;; the bytes of stage 0
  (i32.const 1))

;; $p_lay_shears(): the change of orbitals as two lists of steps, each a row of a table made of itself and of others
;; (PAIR.md B6; referee `Pair4::forth` and `Pair4::back`).
;; A step is 16 bytes: the place of its row in $PAN4P in bytes i32 @0, the bytes of its sources i32 @4, the row's own
;; factor f64 @8; then its sources, 16 bytes each: how far the source's row stands from the step's in bytes i32 @0,
;; its factor f64 @8.
;; Reads $LOW4P, $MASK4P, $AT4P, na @152, n @156, n1 @172. Writes $FORTH4P, $BACK4P and the ends of the two lists @196
;; and @200.
;; Must not break: forth, an orbital q of the second molecule after another, rising: first every string without q
;; takes, for each orbital p < q that it holds, p rising, the row of the string with q in p's place, where that one
;; stands under n1; then the rows with q take their factor. Back is the transpose, q falling: a row with q takes its
;; factor, then for each p < q that it lacks, p rising, the row of the string with p in q's place.
(func $p_lay_shears
  (local $na i32) (local $n i32) (local $n1 i32) (local $st i32) (local $q i32) (local $bq i32) (local $l i32)
  (local $o i32) (local $e i32) (local $j i32) (local $m i32) (local $x i32) (local $p i32) (local $i i32)
  (local $v f64)
  (local.set $na (i32.load offset=152 (global.get $H4P)))
  (local.set $n (i32.load offset=156 (global.get $H4P)))
  (local.set $n1 (i32.load offset=172 (global.get $H4P)))
  (local.set $st (i32.load offset=172 (global.get $H4E)))
  (local.set $o (global.get $FORTH4P))
  (local.set $q (local.get $na))
  ;; one pass an orbital of the second molecule, rising
  (loop $orbital
    (local.set $l (i32.add (global.get $LOW4P) (i32.mul (i32.sub (local.get $q) (local.get $na)) (local.get $st))))
    (local.set $bq (i32.shl (i32.const 1) (local.get $q)))
    (local.set $v (f64.load (i32.add (local.get $l) (i32.shl (local.get $q) (i32.const 3)))))
    ;; one pass a string without q, inside it one an electron under q; a step that finds no source is not kept
    (local.set $j (i32.const 0))
    (loop $string
      (local.set $m (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $j) (i32.const 2)))))
      (local.set $x (i32.and (local.get $m) (i32.sub (local.get $bq) (i32.const 1))))
      (if (i32.and (i32.eqz (i32.and (local.get $m) (local.get $bq))) (i32.ne (local.get $x) (i32.const 0)))
        (then
          (i32.store offset=0 (local.get $o) (i32.mul (local.get $j) (i32.const 96)))
          (f64.store offset=8 (local.get $o) (f64.const 1.0))
          (local.set $e (i32.add (local.get $o) (i32.const 16)))
          (loop $electron
            (local.set $p (i32.ctz (local.get $x)))
            (local.set $i
              (i32.load
                (i32.add (global.get $AT4P)
                  (i32.shl
                    (i32.xor (local.get $m) (i32.or (local.get $bq) (i32.shl (i32.const 1) (local.get $p))))
                    (i32.const 2)))))
            (if (i32.lt_u (local.get $i) (local.get $n1))
              (then
                (i32.store offset=0 (local.get $e)
                  (i32.mul (i32.sub (local.get $i) (local.get $j)) (i32.const 96)))
                (f64.store offset=8 (local.get $e)
                  (f64.mul
                    (f64.load (i32.add (local.get $l) (i32.shl (local.get $p) (i32.const 3))))
                    (call $p_sign (call $e_odd (local.get $m) (local.get $q) (local.get $p)))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))))
            (br_if $electron (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))
          (local.set $i (i32.sub (i32.sub (local.get $e) (local.get $o)) (i32.const 16)))
          (i32.store offset=4 (local.get $o) (local.get $i))
          (if (local.get $i) (then (local.set $o (local.get $e))))))
      (br_if $string (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n1))))
    ;; one pass a string with q
    (local.set $j (i32.const 0))
    (loop $string
      (if (i32.and (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $j) (i32.const 2)))) (local.get $bq))
        (then
          (i32.store offset=0 (local.get $o) (i32.mul (local.get $j) (i32.const 96)))
          (i32.store offset=4 (local.get $o) (i32.const 0))
          (f64.store offset=8 (local.get $o) (local.get $v))
          (local.set $o (i32.add (local.get $o) (i32.const 16)))))
      (br_if $string (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n1))))
    (br_if $orbital (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $n))))
  (i32.store offset=196 (global.get $H4P) (local.get $o))  ;; the end of the steps forth
  (local.set $o (global.get $BACK4P))
  ;; one pass an orbital of the second molecule, falling, inside it one a string with q
  (loop $orbital
    (local.set $q (i32.sub (local.get $q) (i32.const 1)))
    (local.set $l (i32.add (global.get $LOW4P) (i32.mul (i32.sub (local.get $q) (local.get $na)) (local.get $st))))
    (local.set $bq (i32.shl (i32.const 1) (local.get $q)))
    (local.set $v (f64.load (i32.add (local.get $l) (i32.shl (local.get $q) (i32.const 3)))))
    (local.set $i (i32.const 0))
    (loop $string
      (local.set $m (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $i) (i32.const 2)))))
      (if (i32.and (local.get $m) (local.get $bq))
        (then
          (i32.store offset=0 (local.get $o) (i32.mul (local.get $i) (i32.const 96)))
          (f64.store offset=8 (local.get $o) (local.get $v))
          (local.set $e (i32.add (local.get $o) (i32.const 16)))
          ;; one pass an orbital under q that it lacks
          (local.set $x (i32.and (i32.xor (local.get $m) (i32.const -1)) (i32.sub (local.get $bq) (i32.const 1))))
          (if (local.get $x)
            (then
              (loop $empty
                (local.set $p (i32.ctz (local.get $x)))
                (local.set $j
                  (i32.load
                    (i32.add (global.get $AT4P)
                      (i32.shl
                        (i32.xor (local.get $m) (i32.or (local.get $bq) (i32.shl (i32.const 1) (local.get $p))))
                        (i32.const 2)))))
                (i32.store offset=0 (local.get $e)
                  (i32.mul (i32.sub (local.get $j) (local.get $i)) (i32.const 96)))
                (f64.store offset=8 (local.get $e)
                  (f64.mul
                    (f64.load (i32.add (local.get $l) (i32.shl (local.get $p) (i32.const 3))))
                    (call $p_sign (call $e_odd (local.get $m) (local.get $q) (local.get $p)))))
                (local.set $e (i32.add (local.get $e) (i32.const 16)))
                (br_if $empty (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))))
          (i32.store offset=4 (local.get $o) (i32.sub (i32.sub (local.get $e) (local.get $o)) (i32.const 16)))
          (local.set $o (local.get $e))))
      (br_if $string (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n1))))
    (br_if $orbital (i32.gt_u (local.get $q) (local.get $na))))
  (i32.store offset=200 (global.get $H4P) (local.get $o)))  ;; the end of the steps back

;; $p_two(pq, rs) -> f64: the repulsion (pq|rs) over the pair's orbitals (referee `lay_one`'s `two`).
;;   pq, rs: places in the packed triangle. Reads $OVER4E, whose first row is the one-electron numbers.
(func $p_two (param $pq i32) (param $rs i32) (result f64)
  (f64.load
    (i32.add (i32.add (global.get $OVER4E) (i32.shl (local.get $rs) (i32.const 3)))
      (i32.mul (i32.add (local.get $pq) (i32.const 1)) (i32.load offset=180 (global.get $H4E))))))

;; $p_swaps(a, b) -> f64: the sign between two strings that differ (referee `swaps`): -1.0 where the electrons under
;; each orbital that one of them alone holds, counted in that one, are odd in number together.
;;   a, b: masks. They differ in one orbital at the least.
(func $p_swaps (param $a i32) (param $b i32) (result f64)
  (local $x i32) (local $bit i32) (local $under i32)
  (local.set $x (i32.xor (local.get $a) (local.get $b)))
  ;; one pass an orbital that one of the two holds
  (loop $orbital
    (local.set $bit (i32.and (local.get $x) (i32.sub (i32.const 0) (local.get $x))))
    (local.set $under
      (i32.xor (local.get $under)
        (i32.and
          (select (local.get $a) (local.get $b) (i32.and (local.get $a) (local.get $bit)))
          (i32.sub (local.get $bit) (i32.const 1)))))
    (br_if $orbital (local.tee $x (i32.xor (local.get $x) (local.get $bit)))))
  (call $p_sign (i32.popcnt (local.get $under))))

;; $p_lay_owed(): what the one-electron numbers owe for the order of the two-spin part, which counts p = q over the
;; empty orbitals: g(pq) = sum over every orbital r of (pq|rr), h(pq) = the one-electron number and g, and the sum of
;; g over the pairs (r, r) (PAIR.md B5; referee `Pair4::lay_one`, its head).
;; Reads $OVER4E. Writes $GS4P, $HS4P, and that sum @208 of $H4P.
;; Must not break: each sum from +0.0, r rising.
(func $p_lay_owed
  (local $a i32) (local $r i32) (local $n i32) (local $np i32) (local $s f64) (local $all f64)
  (local.set $n (i32.load offset=156 (global.get $H4P)))
  (local.set $np (i32.load offset=176 (global.get $H4E)))
  ;; one pass a pair of orbitals, inside it one an orbital
  (loop $pair
    (local.set $s (f64.const 0.0))
    (local.set $r (i32.const 0))
    (loop $orbital
      (local.set $s
        (f64.add (local.get $s) (call $p_two (local.get $a) (call $e_tri (local.get $r) (local.get $r)))))
      (br_if $orbital (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $n))))
    (f64.store (i32.add (global.get $GS4P) (i32.shl (local.get $a) (i32.const 3))) (local.get $s))
    (f64.store (i32.add (global.get $HS4P) (i32.shl (local.get $a) (i32.const 3)))
      (f64.add (f64.load (i32.add (global.get $OVER4E) (i32.shl (local.get $a) (i32.const 3)))) (local.get $s)))
    (br_if $pair (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $np))))
  (local.set $r (i32.const 0))
  (loop $orbital
    (local.set $all
      (f64.add (local.get $all)
        (f64.load
          (i32.add (global.get $GS4P) (i32.shl (call $e_tri (local.get $r) (local.get $r)) (i32.const 3))))))
    (br_if $orbital (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 1))) (local.get $n))))
  (f64.store offset=208 (global.get $H4P) (local.get $all)))

;; $p_alike(i, a) -> f64: the one-spin matrix between a string and itself (PAIR.md B5; referee `Pair4::lay_one`, `far`
;; 0): each electron, each pair of them, and what the pass owes less half of its sum over every orbital.
;;   i: the string. a: its mask.
;; Reads $OVER4E, $GS4P, the sum @208. Writes the string's own part to $LONE4P.
;; Must not break: the electrons rising; an electron's number, then its pairs with those before it, each the repulsion
;; less the exchange.
(func $p_alike (param $i i32) (param $a i32) (result f64)
  (local $x i32) (local $y i32) (local $p i32) (local $q i32) (local $pp i32) (local $pq i32) (local $own f64)
  (local $d f64)
  (local.set $x (local.get $a))
  ;; one pass an electron, inside it one an electron before it
  (loop $electron
    (local.set $p (i32.ctz (local.get $x)))
    (local.set $pp (call $e_tri (local.get $p) (local.get $p)))
    (local.set $own
      (f64.add (local.get $own) (f64.load (i32.add (global.get $OVER4E) (i32.shl (local.get $pp) (i32.const 3))))))
    (local.set $d
      (f64.add (local.get $d) (f64.load (i32.add (global.get $GS4P) (i32.shl (local.get $pp) (i32.const 3))))))
    (local.set $y (i32.and (local.get $a) (i32.sub (i32.shl (i32.const 1) (local.get $p)) (i32.const 1))))
    (if (local.get $y)
      (then
        (loop $before
          (local.set $q (i32.ctz (local.get $y)))
          (local.set $pq (call $e_tri (local.get $p) (local.get $q)))
          (local.set $own
            (f64.add (local.get $own)
              (f64.sub
                (call $p_two (local.get $pp) (call $e_tri (local.get $q) (local.get $q)))
                (call $p_two (local.get $pq) (local.get $pq)))))
          (br_if $before (local.tee $y (i32.and (local.get $y) (i32.sub (local.get $y) (i32.const 1))))))))
    (br_if $electron (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))
  (f64.store (i32.add (global.get $LONE4P) (i32.shl (local.get $i) (i32.const 3))) (local.get $own))
  (f64.add (local.get $own)
    (f64.sub (local.get $d) (f64.mul (f64.const 0.5) (f64.load offset=208 (global.get $H4P))))))

;; $p_apart(a, b, x) -> f64: the one-spin matrix between two strings one or two electrons apart (PAIR.md B5; referee
;; `Pair4::lay_one`, `far` 2 and 4).
;;   a, b: masks. x: the orbitals that one of the two alone holds, two of them or four.
;; Reads $OVER4E, $HS4P.
;; Must not break: one electron's number is h(pq), then the repulsion less the exchange with each electron that both
;; hold, rising; two electrons' is the lower for the lower and the upper for the upper, less the two crossed. The sign
;; is multiplied last.
(func $p_apart (param $a i32) (param $b i32) (param $x i32) (result f64)
  (local $p i32) (local $q i32) (local $p2 i32) (local $q2 i32) (local $r i32) (local $pq i32) (local $both i32)
  (local $d f64)
  (local.set $p (i32.ctz (i32.and (local.get $x) (local.get $a))))
  (local.set $q (i32.ctz (i32.and (local.get $x) (local.get $b))))
  (if (result f64) (i32.eq (i32.popcnt (local.get $x)) (i32.const 2))
    (then
      (local.set $pq (call $e_tri (local.get $p) (local.get $q)))
      (local.set $d (f64.load (i32.add (global.get $HS4P) (i32.shl (local.get $pq) (i32.const 3)))))
      (local.set $both (i32.and (local.get $a) (local.get $b)))
      (if (local.get $both)
        (then
          (loop $electron
            (local.set $r (i32.ctz (local.get $both)))
            (local.set $d
              (f64.add (local.get $d)
                (f64.sub
                  (call $p_two (local.get $pq) (call $e_tri (local.get $r) (local.get $r)))
                  (call $p_two
                    (call $e_tri (local.get $p) (local.get $r))
                    (call $e_tri (local.get $r) (local.get $q))))))
            (br_if $electron
              (local.tee $both (i32.and (local.get $both) (i32.sub (local.get $both) (i32.const 1))))))))
      (f64.mul (local.get $d) (call $p_swaps (local.get $a) (local.get $b))))
    (else
      (local.set $p2 (i32.sub (i32.const 31) (i32.clz (i32.and (local.get $x) (local.get $a)))))
      (local.set $q2 (i32.sub (i32.const 31) (i32.clz (i32.and (local.get $x) (local.get $b)))))
      (f64.mul
        (f64.sub
          (call $p_two
            (call $e_tri (local.get $p) (local.get $q))
            (call $e_tri (local.get $p2) (local.get $q2)))
          (call $p_two
            (call $e_tri (local.get $p) (local.get $q2))
            (call $e_tri (local.get $p2) (local.get $q))))
        (call $p_swaps (local.get $a) (local.get $b))))))

;; $p_lay_entries(i): the one-spin matrix between a string and each up to it, on both of their rows (PAIR.md B5;
;; referee `Pair4::lay_one`, one turn of its loop).
;;   i: the string.
;; Reads $MASK4P. Writes $OWN4P, $WHO4P, and the two rows' next places in $ROOM4P.
;; Must not break: a row's entries stand in rising order of the other string: the row's own turn lays those up to it,
;; and each later string's turn lays its one.
(func $p_lay_entries (param $i i32)
  (local $a i32) (local $b i32) (local $x i32) (local $far i32) (local $j i32) (local $o i32) (local $v f64)
  (local.set $a (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $i) (i32.const 2)))))
  ;; one pass a string up to this one
  (loop $other
    (local.set $b (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $j) (i32.const 2)))))
    (local.set $x (i32.xor (local.get $a) (local.get $b)))
    (local.set $far (i32.popcnt (local.get $x)))
    (if (i32.le_u (local.get $far) (i32.const 4))
      (then
        (local.set $v
          (if (result f64) (local.get $far)
            (then (call $p_apart (local.get $a) (local.get $b) (local.get $x)))
            (else (call $p_alike (local.get $i) (local.get $a)))))
        (local.set $o (i32.load (i32.add (global.get $ROOM4P) (i32.shl (local.get $i) (i32.const 2)))))
        (f64.store (i32.add (global.get $OWN4P) (i32.shl (local.get $o) (i32.const 3))) (local.get $v))
        (i32.store (i32.add (global.get $WHO4P) (i32.shl (local.get $o) (i32.const 2)))
          (i32.add (global.get $PAN4P) (i32.mul (local.get $j) (i32.const 96))))
        (i32.store (i32.add (global.get $ROOM4P) (i32.shl (local.get $i) (i32.const 2)))
          (i32.add (local.get $o) (i32.const 1)))
        (if (i32.lt_u (local.get $j) (local.get $i))
          (then
            (local.set $o (i32.load (i32.add (global.get $ROOM4P) (i32.shl (local.get $j) (i32.const 2)))))
            (f64.store (i32.add (global.get $OWN4P) (i32.shl (local.get $o) (i32.const 3))) (local.get $v))
            (i32.store (i32.add (global.get $WHO4P) (i32.shl (local.get $o) (i32.const 2)))
              (i32.add (global.get $PAN4P) (i32.mul (local.get $i) (i32.const 96))))
            (i32.store (i32.add (global.get $ROOM4P) (i32.shl (local.get $j) (i32.const 2)))
              (i32.add (local.get $o) (i32.const 1)))))))
    (br_if $other (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i)))))

;; $p_lay_one(): stage 2, the one-spin matrix by its entries, and where the first two parts of a row end (PAIR.md B5;
;; referee `Pair4::lay_one`).
;; Reads the strings and $OVER4E. Writes $OWN4P, $WHO4P, $CUT4P, $ROOM4P, ne @192 and the bytes of stage 2 @136.
;; Must not break: a string of k electrons over n orbitals has 1 + k (n - k) + C(k, 2) C(n - k, 2) entries.
(func $p_lay_one
  (local $k i32) (local $v i32) (local $ne i32) (local $ns i32) (local $n1 i32) (local $i i32) (local $j i32)
  (local.set $k (i32.load offset=164 (global.get $H4P)))
  (local.set $v (i32.sub (i32.load offset=156 (global.get $H4P)) (local.get $k)))
  (local.set $ns (i32.load offset=176 (global.get $H4P)))
  (local.set $n1 (i32.load offset=172 (global.get $H4P)))
  (local.set $ne
    (i32.add
      (i32.add (i32.const 1) (i32.mul (local.get $k) (local.get $v)))
      (i32.mul
        (i32.shr_u (i32.mul (local.get $k) (i32.sub (local.get $k) (i32.const 1))) (i32.const 1))
        (i32.shr_u (i32.mul (local.get $v) (i32.sub (local.get $v) (i32.const 1))) (i32.const 1)))))
  (i32.store offset=192 (global.get $H4P) (local.get $ne))
  (call $p_lay_owed)
  ;; a row's first place
  (loop $row
    (i32.store (i32.add (global.get $ROOM4P) (i32.shl (local.get $i) (i32.const 2)))
      (i32.mul (local.get $i) (local.get $ne)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $ns))))
  ;; one pass a string; past the last of the first two parts, what stands in each of their rows is counted
  (local.set $i (i32.const 0))
  (loop $string
    (call $p_lay_entries (local.get $i))
    (local.set $i (i32.add (local.get $i) (i32.const 1)))
    (if (i32.eq (local.get $i) (local.get $n1))
      (then
        (loop $row
          (i32.store (i32.add (global.get $CUT4P) (i32.shl (local.get $j) (i32.const 2)))
            (i32.load (i32.add (global.get $ROOM4P) (i32.shl (local.get $j) (i32.const 2)))))
          (br_if $row (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $n1))))))
    (br_if $string (i32.lt_u (local.get $i) (local.get $ns))))
  (i32.store offset=136 (global.get $H4P) (i32.shl (i32.mul (local.get $ns) (local.get $ne)) (i32.const 3))))

;; $p_lay_level(i): a row of the diagonal of the whole: the two strings' own parts, and the field of the one's
;; electrons on the other's (PAIR.md B7; referee `Pair4::lay_one`, its end).
;;   i: the row's string.
;; Reads $MASK4P, $LONE4P, $OVER4E. Writes $F4P and the row of $DIAG4P.
;; Must not break: the field at an orbital sums over the row's electrons, rising, from +0.0; it is added an electron
;; of the column's string after another, rising; the place past an odd count is +0.0.
(func $p_lay_level (param $i i32)
  (local $a i32) (local $x i32) (local $q i32) (local $qq i32) (local $n i32) (local $j i32) (local $o i32)
  (local $own f64) (local $s f64) (local $p i32)
  (local.set $a (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $i) (i32.const 2)))))
  (local.set $n (i32.load offset=156 (global.get $H4P)))
  (loop $orbital
    (local.set $qq (call $e_tri (local.get $q) (local.get $q)))
    (local.set $s (f64.const 0.0))
    (local.set $x (local.get $a))
    (loop $electron
      (local.set $p (i32.ctz (local.get $x)))
      (local.set $s
        (f64.add (local.get $s) (call $p_two (call $e_tri (local.get $p) (local.get $p)) (local.get $qq))))
      (br_if $electron (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))
    (f64.store (i32.add (global.get $F4P) (i32.shl (local.get $q) (i32.const 3))) (local.get $s))
    (br_if $orbital (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 1))) (local.get $n))))
  (local.set $o (i32.add (global.get $DIAG4P) (call $p_row (local.get $i))))
  (local.set $own (f64.load (i32.add (global.get $LONE4P) (i32.shl (local.get $i) (i32.const 3)))))
  ;; one pass a column, inside it one an electron
  (loop $column
    (local.set $s
      (f64.add (local.get $own) (f64.load (i32.add (global.get $LONE4P) (i32.shl (local.get $j) (i32.const 3))))))
    (local.set $x (i32.load (i32.add (global.get $MASK4P) (i32.shl (local.get $j) (i32.const 2)))))
    (loop $electron
      (local.set $s
        (f64.add (local.get $s)
          (f64.load (i32.add (global.get $F4P) (i32.shl (i32.ctz (local.get $x)) (i32.const 3))))))
      (br_if $electron (local.tee $x (i32.and (local.get $x) (i32.sub (local.get $x) (i32.const 1))))))
    (f64.store (local.get $o) (local.get $s))
    (local.set $o (i32.add (local.get $o) (i32.const 8)))
    (br_if $column (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
  (if (i32.eqz (i32.and (local.get $i) (i32.const 1))) (then (f64.store (local.get $o) (f64.const 0.0)))))

;; $p_lay_product(): stage 3, the product: at the members (a, b) and (a', b') the first's state at (a, a') times the
;; second's at (b, b') (PAIR.md B6; referee `Pair4::lay_product`).
;; Reads $STATE4P, the sides' strings @16 and rows @20, n0 @168. Writes $PROD4P and the bytes of stage 3 @140.
;; Must not break: a member's place is a + b times the first's strings; sqrt(2) times the product off the diagonal.
(func $p_lay_product
  (local $n0 i32) (local $i i32) (local $j i32) (local $o i32) (local $ss i32) (local $one i32) (local $two i32)
  (local $a i32) (local $b i32) (local $v f64)
  (local.set $n0 (i32.load offset=168 (global.get $H4P)))
  (local.set $ss (i32.shl (i32.load offset=16 (global.get $SIDE4P)) (i32.const 3)))
  (local.set $o (global.get $PROD4P))
  ;; one pass a member, inside it one a member up to it; a and b are the bytes to the second member's columns
  (loop $row
    (local.set $one
      (i32.add (global.get $STATE4P)
        (i32.mul (i32.rem_u (local.get $i) (i32.load offset=16 (global.get $SIDE4P)))
          (i32.load offset=20 (global.get $SIDE4P)))))
    (local.set $two
      (i32.add (i32.add (global.get $STATE4P) (i32.const 508032))
        (i32.mul (i32.div_u (local.get $i) (i32.load offset=16 (global.get $SIDE4P)))
          (i32.load offset=84 (global.get $SIDE4P)))))
    (local.set $a (i32.const 0))
    (local.set $b (i32.const 0))
    (local.set $j (i32.const 0))
    (loop $member
      (local.set $v
        (f64.mul
          (f64.load (i32.add (local.get $one) (local.get $a)))
          (f64.load (i32.add (local.get $two) (local.get $b)))))
      (if (i32.lt_u (local.get $j) (local.get $i))
        (then (local.set $v (f64.mul (global.get $p_R2) (local.get $v)))))
      (f64.store (local.get $o) (local.get $v))
      (local.set $o (i32.add (local.get $o) (i32.const 8)))
      (local.set $a (i32.add (local.get $a) (i32.const 8)))
      (if (i32.eq (local.get $a) (local.get $ss))
        (then
          (local.set $a (i32.const 0))
          (local.set $b (i32.add (local.get $b) (i32.const 8)))))
      (br_if $member (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $i))))
    (if (i32.eqz (i32.and (local.get $i) (i32.const 1)))
      (then
        (f64.store (local.get $o) (f64.const 0.0))
        (local.set $o (i32.add (local.get $o) (i32.const 8)))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $n0))))
  (i32.store offset=140 (global.get $H4P) (call $p_row (local.get $n0))))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md part 3 and B6: a packed state, its table, and the change of orbitals on the table

;; $p_turn(from, to, n, c): a block of a table written across: to[j][i] = from[i][j] (referee `cross`, a block).
;;   from, to: where the block and its place across start. n: its rows, 1 at the least. c: the bytes of a row of it,
;;   8 at the least.
(func $p_turn (param $from i32) (param $to i32) (param $n i32) (param $c i32)
  (local $st i32) (local $f i32) (local $t i32) (local $j i32) (local $i i32) (local $p v128) (local $q v128)
  (local.set $st (global.get $WIDE4P))
  ;; one pass two rows, inside it one two columns, then an odd last one
  (if (i32.ge_u (local.get $n) (i32.const 2))
    (then
      (loop $rows
        (local.set $f (local.get $from))
        (local.set $t (local.get $to))
        (local.set $j (i32.const 16))
        (if (i32.ge_u (local.get $c) (i32.const 16))
          (then
            (loop $columns
              (local.set $p (v128.load (local.get $f)))
              (local.set $q (v128.load (i32.add (local.get $f) (local.get $st))))
              (v128.store (local.get $t)
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q)))
              (v128.store (i32.add (local.get $t) (local.get $st))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))
              (local.set $f (i32.add (local.get $f) (i32.const 16)))
              (local.set $t (i32.add (local.get $t) (i32.shl (local.get $st) (i32.const 1))))
              (br_if $columns
                (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 16))) (local.get $c))))))
        (if (i32.and (local.get $c) (i32.const 8))
          (then
            (f64.store offset=0 (local.get $t) (f64.load (local.get $f)))
            (f64.store offset=8 (local.get $t) (f64.load (i32.add (local.get $f) (local.get $st))))))
        (local.set $from (i32.add (local.get $from) (i32.shl (local.get $st) (i32.const 1))))
        (local.set $to (i32.add (local.get $to) (i32.const 16)))
        (br_if $rows
          (i32.lt_u
            (i32.add (local.tee $i (i32.add (local.get $i) (i32.const 2))) (i32.const 1))
            (local.get $n))))))
  ;; an odd last row
  (if (i32.and (local.get $n) (i32.const 1))
    (then
      (local.set $j (i32.const 0))
      (loop $column
        (f64.store (local.get $to) (f64.load (i32.add (local.get $from) (local.get $j))))
        (local.set $to (i32.add (local.get $to) (local.get $st)))
        (br_if $column (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $c)))))))

;; $p_cross(from, to, rows, cols): to[j][i] = from[i][j], in blocks of 32 (referee `cross`).
;;   from, to: two tables. rows, cols: what is read of the first, each 1 at the least.
(func $p_cross (param $from i32) (param $to i32) (param $rows i32) (param $cols i32)
  (local $i i32) (local $j i32) (local $n i32) (local $c i32)
  ;; one pass 32 rows, inside it one 32 columns
  (loop $down
    (local.set $n (i32.sub (local.get $rows) (local.get $i)))
    (if (i32.gt_u (local.get $n) (i32.const 32)) (then (local.set $n (i32.const 32))))
    (local.set $j (i32.const 0))
    (loop $along
      (local.set $c (i32.sub (local.get $cols) (local.get $j)))
      (if (i32.gt_u (local.get $c) (i32.const 32)) (then (local.set $c (i32.const 32))))
      (call $p_turn
        (i32.add (i32.add (local.get $from) (i32.mul (local.get $i) (global.get $WIDE4P)))
          (i32.shl (local.get $j) (i32.const 3)))
        (i32.add (i32.add (local.get $to) (i32.mul (local.get $j) (global.get $WIDE4P)))
          (i32.shl (local.get $i) (i32.const 3)))
        (local.get $n)
        (i32.shl (local.get $c) (i32.const 3)))
      (br_if $along (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $cols))))
    (br_if $down (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $rows)))))

;; $p_mirror(t, m): the half under a table's diagonal, on both sides of it (referee `mirror`).
;;   t: the table. m: its rows and columns, 1 at the least.
(func $p_mirror (param $t i32) (param $m i32)
  (local $i i32) (local $j i32) (local $n i32) (local $d i32) (local $r i32) (local $k i32) (local $end i32)
  ;; one pass 32 rows: each whole block before the diagonal, then the one on it, a number at a time
  (loop $down
    (local.set $n (i32.sub (local.get $m) (local.get $i)))
    (if (i32.gt_u (local.get $n) (i32.const 32)) (then (local.set $n (i32.const 32))))
    (if (local.get $i)
      (then
        (local.set $j (i32.const 0))
        (loop $along
          (call $p_turn
            (i32.add (i32.add (local.get $t) (i32.mul (local.get $i) (global.get $WIDE4P)))
              (i32.shl (local.get $j) (i32.const 3)))
            (i32.add (i32.add (local.get $t) (i32.mul (local.get $j) (global.get $WIDE4P)))
              (i32.shl (local.get $i) (i32.const 3)))
            (local.get $n) (i32.const 256))
          (br_if $along (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $i))))))
    ;; d is the block's first number, r the row's start in it in bytes, k the columns before the diagonal in bytes
    (local.set $d
      (i32.add (i32.add (local.get $t) (i32.mul (local.get $i) (global.get $WIDE4P)))
        (i32.shl (local.get $i) (i32.const 3))))
    (local.set $end (i32.mul (local.get $n) (global.get $WIDE4P)))
    (local.set $r (global.get $WIDE4P))
    (local.set $k (i32.const 8))
    (if (i32.lt_u (local.get $r) (local.get $end))
      (then
        (loop $row
          (local.set $j (i32.const 0))
          (loop $number
            (f64.store
              (i32.add
                (i32.add (local.get $d) (i32.mul (i32.shr_u (local.get $j) (i32.const 3)) (global.get $WIDE4P)))
                (local.get $k))
              (f64.load (i32.add (i32.add (local.get $d) (local.get $r)) (local.get $j))))
            (br_if $number (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 8))) (local.get $k))))
          (local.set $k (i32.add (local.get $k) (i32.const 8)))
          (br_if $row
            (i32.lt_u (local.tee $r (i32.add (local.get $r) (global.get $WIDE4P))) (local.get $end))))))
    (br_if $down (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $m)))))

;; $p_open(v, t, m): a packed state as a table, both halves (PAIR.md part 3; referee `lay`).
;;   v: the state. t: the table. m: its rows, 1 at the least.
;; Must not break: the diagonal times sqrt(2), so that the table is sqrt(2) times the state.
(func $p_open (param $v i32) (param $t i32) (param $m i32)
  (local $i i32) (local $o i32) (local $n i32) (local $r i32)
  (local.set $r (local.get $t))
  ;; one pass a row, the place past an odd count with it
  (loop $row
    (local.set $n (i32.shl (i32.add (i32.shr_u (local.get $i) (i32.const 1)) (i32.const 1)) (i32.const 4)))
    (local.set $o (i32.shl (local.get $i) (i32.const 3)))
    (call $e_copy (local.get $r) (local.get $v) (local.get $n))
    (f64.store (i32.add (local.get $r) (local.get $o))
      (f64.mul (global.get $p_R2) (f64.load (i32.add (local.get $v) (local.get $o)))))
    (local.set $v (i32.add (local.get $v) (local.get $n)))
    (local.set $r (i32.add (local.get $r) (global.get $WIDE4P)))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $m))))
  (call $p_mirror (local.get $t) (local.get $m)))

;; $p_fold_block(t, v, i, end, j, c): some rows of $p_fold, up to 32 columns of them (referee `fold`, a block).
;;   t: the table. v: the packed state. i: the first row, even; end: past the last, even. j: the first column, a
;;   multiple of 32. c: the factor.
;; Must not break: c times the sum of the two numbers across the diagonal.
(func $p_fold_block (param $t i32) (param $v i32) (param $i i32) (param $end i32) (param $j i32) (param $c f64)
  (local $st i32) (local $low i32) (local $up i32) (local $o i32) (local $n i32) (local $k i32) (local $cc v128)
  (local $p v128) (local $q v128)
  (local.set $st (global.get $WIDE4P))
  (local.set $cc (f64x2.splat (local.get $c)))
  ;; one pass two rows, inside it one two columns: low and up are the two places across, o the row in the state, whose
  ;; rows i and i + 1 are both i + 2 numbers long
  (loop $rows
    (local.set $n (i32.sub (local.get $i) (local.get $j)))
    (if (i32.gt_u (local.get $n) (i32.const 32)) (then (local.set $n (i32.const 32))))
    (if (local.get $n)
      (then
        (local.set $low
          (i32.add (i32.add (local.get $t) (i32.mul (local.get $i) (local.get $st)))
            (i32.shl (local.get $j) (i32.const 3))))
        (local.set $up
          (i32.add (i32.add (local.get $t) (i32.mul (local.get $j) (local.get $st)))
            (i32.shl (local.get $i) (i32.const 3))))
        (local.set $o
          (i32.add (i32.add (local.get $v) (call $p_row (local.get $i))) (i32.shl (local.get $j) (i32.const 3))))
        (local.set $k (i32.shl (i32.add (local.get $i) (i32.const 2)) (i32.const 3)))
        (loop $columns
          (local.set $p (v128.load (local.get $up)))
          (local.set $q (v128.load (i32.add (local.get $up) (local.get $st))))
          (v128.store (local.get $o)
            (f64x2.mul (local.get $cc)
              (f64x2.add
                (v128.load (local.get $low))
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q)))))
          (v128.store (i32.add (local.get $o) (local.get $k))
            (f64x2.mul (local.get $cc)
              (f64x2.add
                (v128.load (i32.add (local.get $low) (local.get $st)))
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))))
          (local.set $low (i32.add (local.get $low) (i32.const 16)))
          (local.set $up (i32.add (local.get $up) (i32.shl (local.get $st) (i32.const 1))))
          (local.set $o (i32.add (local.get $o) (i32.const 16)))
          (br_if $columns (local.tee $n (i32.sub (local.get $n) (i32.const 2)))))))
    (br_if $rows (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 2))) (local.get $end)))))

;; $p_fold(t, m, c, v): a table as a packed state, the half of c (t + t across) (PAIR.md part 3; referee `fold`).
;;   t: the table. m: its rows, 1 at the least. c: the factor. v: the state.
;; Must not break: on the diagonal 1 / sqrt(2) times (c times the number twice); the place past an odd count is +0.0.
(func $p_fold (param $t i32) (param $m i32) (param $c f64) (param $v i32)
  (local $even i32) (local $i i32) (local $j i32) (local $end i32) (local $r i32) (local $o i32) (local $d f64)
  (local.set $even (i32.and (local.get $m) (i32.const -2)))
  ;; the rows two by two: one pass 32 of them, inside it one 32 columns
  (if (local.get $even)
    (then
      (loop $down
        (local.set $end (i32.add (local.get $i) (i32.const 32)))
        (if (i32.gt_u (local.get $end) (local.get $even)) (then (local.set $end (local.get $even))))
        (local.set $j (i32.const 0))
        (loop $along
          (call $p_fold_block (local.get $t) (local.get $v) (local.get $i) (local.get $end) (local.get $j)
            (local.get $c))
          (br_if $along (i32.le_u (local.tee $j (i32.add (local.get $j) (i32.const 32))) (local.get $i))))
        (br_if $down (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 32))) (local.get $even))))))
  ;; an odd last row, a number at a time
  (if (i32.and (i32.gt_u (local.get $m) (i32.const 1)) (i32.and (local.get $m) (i32.const 1)))
    (then
      (local.set $r (i32.add (local.get $t) (i32.mul (local.get $even) (global.get $WIDE4P))))
      (local.set $o (i32.add (local.get $v) (call $p_row (local.get $even))))
      (local.set $j (i32.const 0))
      (loop $number
        (f64.store (i32.add (local.get $o) (i32.shl (local.get $j) (i32.const 3)))
          (f64.mul (local.get $c)
            (f64.add
              (f64.load (i32.add (local.get $r) (i32.shl (local.get $j) (i32.const 3))))
              (f64.load
                (i32.add (i32.add (local.get $t) (i32.mul (local.get $j) (global.get $WIDE4P)))
                  (i32.shl (local.get $even) (i32.const 3)))))))
        (br_if $number (i32.lt_u (local.tee $j (i32.add (local.get $j) (i32.const 1))) (local.get $even))))))
  ;; the diagonal, and beside it the number a pair of rows shares; d is the row's own place in the table
  (local.set $i (i32.const 0))
  (local.set $r (local.get $t))
  (loop $row
    (local.set $o
      (i32.add (i32.add (local.get $v) (call $p_row (local.get $i))) (i32.shl (local.get $i) (i32.const 3))))
    (local.set $d (f64.load (local.get $r)))
    (f64.store offset=0 (local.get $o)
      (f64.mul (global.get $p_R2I) (f64.mul (local.get $c) (f64.add (local.get $d) (local.get $d)))))
    (if (i32.and (local.get $i) (i32.const 1))
      (then
        (f64.store (i32.sub (local.get $o) (i32.const 8))
          (f64.mul (local.get $c)
            (f64.add
              (f64.load (i32.sub (local.get $r) (i32.const 8)))
              (f64.load (i32.sub (local.get $r) (global.get $WIDE4P)))))))
      (else (f64.store offset=8 (local.get $o) (f64.const 0.0))))
    (local.set $r (i32.add (local.get $r) (i32.add (global.get $WIDE4P) (i32.const 8))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $m)))))

;; $p_blank(t, i, end, j, n): numbers of some rows of a table to 0.
;;   t: the table. i, end: the first row and past the last. j: the first column. n: the numbers of a row, 1 at the
;;   least.
(func $p_blank (param $t i32) (param $i i32) (param $end i32) (param $j i32) (param $n i32)
  (local $p i32) (local $last i32)
  (if (i32.ge_u (local.get $i) (local.get $end)) (then (return)))
  (loop $row
    (local.set $p
      (i32.add (i32.add (local.get $t) (i32.mul (local.get $i) (global.get $WIDE4P)))
        (i32.shl (local.get $j) (i32.const 3))))
    (local.set $last (i32.add (local.get $p) (i32.shl (local.get $n) (i32.const 3))))
    (loop $number
      (f64.store (local.get $p) (f64.const 0.0))
      (br_if $number (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $last))))
    (br_if $row (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $end)))))

;; $p_lift(t, m): twelve columns of a table side by side in $PAN4P, a row 96 bytes.
;;   t: the first of the twelve in the table's first row. m: the rows, 1 at the least.
(func $p_lift (param $t i32) (param $m i32)
  (local $p i32)
  (local.set $p (global.get $PAN4P))
  (loop $row
    (v128.store offset=0 (local.get $p) (v128.load offset=0 (local.get $t)))
    (v128.store offset=16 (local.get $p) (v128.load offset=16 (local.get $t)))
    (v128.store offset=32 (local.get $p) (v128.load offset=32 (local.get $t)))
    (v128.store offset=48 (local.get $p) (v128.load offset=48 (local.get $t)))
    (v128.store offset=64 (local.get $p) (v128.load offset=64 (local.get $t)))
    (v128.store offset=80 (local.get $p) (v128.load offset=80 (local.get $t)))
    (local.set $t (i32.add (local.get $t) (global.get $WIDE4P)))
    (local.set $p (i32.add (local.get $p) (i32.const 96)))
    (br_if $row (local.tee $m (i32.sub (local.get $m) (i32.const 1))))))

;; $p_lower(t, m): the twelve columns of $PAN4P back in the table.
;;   t, m: as $p_lift has them.
(func $p_lower (param $t i32) (param $m i32)
  (local $p i32)
  (local.set $p (global.get $PAN4P))
  (loop $row
    (v128.store offset=0 (local.get $t) (v128.load offset=0 (local.get $p)))
    (v128.store offset=16 (local.get $t) (v128.load offset=16 (local.get $p)))
    (v128.store offset=32 (local.get $t) (v128.load offset=32 (local.get $p)))
    (v128.store offset=48 (local.get $t) (v128.load offset=48 (local.get $p)))
    (v128.store offset=64 (local.get $t) (v128.load offset=64 (local.get $p)))
    (v128.store offset=80 (local.get $t) (v128.load offset=80 (local.get $p)))
    (local.set $t (i32.add (local.get $t) (global.get $WIDE4P)))
    (local.set $p (i32.add (local.get $p) (i32.const 96)))
    (br_if $row (local.tee $m (i32.sub (local.get $m) (i32.const 1))))))

;; $p_shear_turn(s, end): every step of a list, on the twelve columns in $PAN4P (PAIR.md B6; referee `Pair4::forth`
;; and `Pair4::back`).
;;   s, end: the first step and past the last.
;; Must not break: a row times its factor, then each source times its own added in the list's order.
(func $p_shear_turn (param $s i32) (param $end i32)
  (local $r i32) (local $e i32) (local $f i32) (local $l v128) (local $y0 v128) (local $y1 v128) (local $y2 v128)
  (local $y3 v128) (local $y4 v128) (local $y5 v128)
  ;; one pass a step, inside it one a source
  (loop $step
    (local.set $r (i32.add (global.get $PAN4P) (i32.load offset=0 (local.get $s))))
    (local.set $e (i32.add (local.get $s) (i32.load offset=4 (local.get $s))))
    (local.set $l (v128.load64_splat offset=8 (local.get $s)))
    (local.set $y0 (f64x2.mul (local.get $l) (v128.load offset=0 (local.get $r))))
    (local.set $y1 (f64x2.mul (local.get $l) (v128.load offset=16 (local.get $r))))
    (local.set $y2 (f64x2.mul (local.get $l) (v128.load offset=32 (local.get $r))))
    (local.set $y3 (f64x2.mul (local.get $l) (v128.load offset=48 (local.get $r))))
    (local.set $y4 (f64x2.mul (local.get $l) (v128.load offset=64 (local.get $r))))
    (local.set $y5 (f64x2.mul (local.get $l) (v128.load offset=80 (local.get $r))))
    (if (i32.lt_u (local.get $s) (local.get $e))
      (then
        (loop $source
          (local.set $s (i32.add (local.get $s) (i32.const 16)))
          (local.set $f (i32.add (local.get $r) (i32.load offset=0 (local.get $s))))
          (local.set $l (v128.load64_splat offset=8 (local.get $s)))
          (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (local.get $l) (v128.load offset=0 (local.get $f)))))
          (local.set $y1 (f64x2.add (local.get $y1) (f64x2.mul (local.get $l) (v128.load offset=16 (local.get $f)))))
          (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (local.get $l) (v128.load offset=32 (local.get $f)))))
          (local.set $y3 (f64x2.add (local.get $y3) (f64x2.mul (local.get $l) (v128.load offset=48 (local.get $f)))))
          (local.set $y4 (f64x2.add (local.get $y4) (f64x2.mul (local.get $l) (v128.load offset=64 (local.get $f)))))
          (local.set $y5 (f64x2.add (local.get $y5) (f64x2.mul (local.get $l) (v128.load offset=80 (local.get $f)))))
          (br_if $source (i32.lt_u (local.get $s) (local.get $e))))))
    (v128.store offset=0 (local.get $r) (local.get $y0))
    (v128.store offset=16 (local.get $r) (local.get $y1))
    (v128.store offset=32 (local.get $r) (local.get $y2))
    (v128.store offset=48 (local.get $r) (local.get $y3))
    (v128.store offset=64 (local.get $r) (local.get $y4))
    (v128.store offset=80 (local.get $r) (local.get $y5))
    (br_if $step (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 16))) (local.get $end)))))

;; $p_shear(s, end, t, cols): a list of steps on the rows of a table, twelve columns a turn (PAIR.md B6; referee
;; `Pair4::forth` and `Pair4::back`, whose tiles are free).
;;   s, end: the first step and past the last. t: the table. cols: its columns, 1 at the least.
;; Reads n1 @172, the table's rows. Writes $PAN4P.
;; Must not break: the places past the last column, up to the turn's end, are 0 first.
(func $p_shear (param $s i32) (param $end i32) (param $t i32) (param $cols i32)
  (local $n1 i32) (local $last i32) (local $past i32)
  (local.set $n1 (i32.load offset=172 (global.get $H4P)))
  (local.set $past (i32.rem_u (local.get $cols) (i32.const 12)))
  (if (local.get $past)
    (then
      (call $p_blank (local.get $t) (i32.const 0) (local.get $n1) (local.get $cols)
        (i32.sub (i32.const 12) (local.get $past)))))
  (local.set $last (i32.add (local.get $t) (i32.shl (local.get $cols) (i32.const 3))))
  (loop $turn
    (call $p_lift (local.get $t) (local.get $n1))
    (call $p_shear_turn (local.get $s) (local.get $end))
    (call $p_lower (local.get $t) (local.get $n1))
    (br_if $turn (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 96))) (local.get $last)))))

;; $p_across(v): a state on the members over the pair's strings, in $TC4P: the shears on the rows, the table written
;; across, the shears on the rows again, the mirror (PAIR.md B6; referee `Pair4::across`).
;;   v: the packed state. Reads n0 @168, n1 @172, $FORTH4P. Writes $TY4P, $TC4P.
;; Must not break: a string past the members holds 0 before the shears reach it.
(func $p_across (param $v i32)
  (local $n0 i32) (local $n1 i32) (local $end i32)
  (local.set $n0 (i32.load offset=168 (global.get $H4P)))
  (local.set $n1 (i32.load offset=172 (global.get $H4P)))
  (local.set $end (i32.load offset=196 (global.get $H4P)))
  (call $p_open (local.get $v) (global.get $TY4P) (local.get $n0))
  (call $p_blank (global.get $TY4P) (local.get $n0) (local.get $n1) (i32.const 0) (local.get $n0))
  (call $p_shear (global.get $FORTH4P) (local.get $end) (global.get $TY4P) (local.get $n0))
  (call $p_cross (global.get $TY4P) (global.get $TC4P) (local.get $n1) (local.get $n0))
  (call $p_blank (global.get $TC4P) (local.get $n0) (local.get $n1) (i32.const 0) (local.get $n1))
  (call $p_shear (global.get $FORTH4P) (local.get $end) (global.get $TC4P) (local.get $n1))
  (call $p_mirror (global.get $TC4P) (local.get $n1)))

;; $p_onto(t, c, v): a table over the pair's strings read back onto the members, a packed state: the transposed shears
;; on the rows, the table written across, the shears on the rows again, the half (PAIR.md B6; referee `Pair4::image`).
;;   t: the table, which the shears change. c: the half's factor. v: the state.
;; Reads n0 @168, n1 @172, $BACK4P. Writes the table, $TY4P and v.
(func $p_onto (param $t i32) (param $c f64) (param $v i32)
  (local $n0 i32) (local $n1 i32) (local $end i32)
  (local.set $n0 (i32.load offset=168 (global.get $H4P)))
  (local.set $n1 (i32.load offset=172 (global.get $H4P)))
  (local.set $end (i32.load offset=200 (global.get $H4P)))
  (call $p_shear (global.get $BACK4P) (local.get $end) (local.get $t) (local.get $n1))
  (call $p_cross (local.get $t) (global.get $TY4P) (local.get $n0) (local.get $n1))
  (call $p_shear (global.get $BACK4P) (local.get $end) (global.get $TY4P) (local.get $n0))
  (call $p_fold (global.get $TY4P) (local.get $n0) (local.get $c) (local.get $v)))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md B5: the pass

;; $p_one_turn(lo, m, all): one spin's electrons alone, twelve columns: x = A c (PAIR.md B5; referee
;; `Pair4::pass_one`, whose turns of eight columns are free).
;;   lo: the first column, in bytes. m: the strings of the pass. all: 0 where they are the first two parts.
;; Reads $TC4P, $OWN4P, $WHO4P, $CUT4P, ne @192. Writes $PAN4P and the columns in $TX4P.
;; Must not break: a row's entries added in their order, from +0.0.
(func $p_one_turn (param $lo i32) (param $m i32) (param $all i32)
  (local $i i32) (local $c i32) (local $x i32) (local $p i32) (local $ne i32) (local $own i32) (local $who i32)
  (local $end i32) (local $cut i32) (local $f v128) (local $y0 v128) (local $y1 v128) (local $y2 v128)
  (local $y3 v128) (local $y4 v128) (local $y5 v128)
  (local.set $ne (i32.load offset=192 (global.get $H4P)))
  (call $p_lift (i32.add (global.get $TC4P) (local.get $lo)) (local.get $m))
  ;; one pass a row, inside it one an entry
  (local.set $x (i32.add (global.get $TX4P) (local.get $lo)))
  (local.set $cut (global.get $CUT4P))
  (loop $string
    (local.set $c (i32.mul (local.get $i) (local.get $ne)))
    (local.set $own (i32.add (global.get $OWN4P) (i32.shl (local.get $c) (i32.const 3))))
    (local.set $who (i32.add (global.get $WHO4P) (i32.shl (local.get $c) (i32.const 2))))
    (local.set $end
      (i32.add (global.get $OWN4P)
        (i32.shl
          (if (result i32) (local.get $all)
            (then (i32.add (local.get $c) (local.get $ne)))
            (else (i32.load (local.get $cut))))
          (i32.const 3))))
    (local.set $y0 (v128.const i64x2 0 0))
    (local.set $y1 (v128.const i64x2 0 0))
    (local.set $y2 (v128.const i64x2 0 0))
    (local.set $y3 (v128.const i64x2 0 0))
    (local.set $y4 (v128.const i64x2 0 0))
    (local.set $y5 (v128.const i64x2 0 0))
    (loop $entry
      (local.set $p (i32.load (local.get $who)))
      (local.set $f (v128.load64_splat (local.get $own)))
      (local.set $y0 (f64x2.add (local.get $y0) (f64x2.mul (local.get $f) (v128.load offset=0 (local.get $p)))))
      (local.set $y1 (f64x2.add (local.get $y1) (f64x2.mul (local.get $f) (v128.load offset=16 (local.get $p)))))
      (local.set $y2 (f64x2.add (local.get $y2) (f64x2.mul (local.get $f) (v128.load offset=32 (local.get $p)))))
      (local.set $y3 (f64x2.add (local.get $y3) (f64x2.mul (local.get $f) (v128.load offset=48 (local.get $p)))))
      (local.set $y4 (f64x2.add (local.get $y4) (f64x2.mul (local.get $f) (v128.load offset=64 (local.get $p)))))
      (local.set $y5 (f64x2.add (local.get $y5) (f64x2.mul (local.get $f) (v128.load offset=80 (local.get $p)))))
      (local.set $who (i32.add (local.get $who) (i32.const 4)))
      (br_if $entry (i32.lt_u (local.tee $own (i32.add (local.get $own) (i32.const 8))) (local.get $end))))
    (v128.store offset=0 (local.get $x) (local.get $y0))
    (v128.store offset=16 (local.get $x) (local.get $y1))
    (v128.store offset=32 (local.get $x) (local.get $y2))
    (v128.store offset=48 (local.get $x) (local.get $y3))
    (v128.store offset=64 (local.get $x) (local.get $y4))
    (v128.store offset=80 (local.get $x) (local.get $y5))
    (local.set $x (i32.add (local.get $x) (global.get $WIDE4P)))
    (local.set $cut (i32.add (local.get $cut) (i32.const 4)))
    (br_if $string (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 1))) (local.get $m)))))

;; $p_gather(l, f, va, w, m): the rows of the table that a string of one more names, less one electron each, side by
;; side with the signs of their places (PAIR.md B5; referee `Pair4::pass_two`, `g`).
;;   l: its first place in $LEFT4P. f: the sign of that place. va: its places. w: the bytes of a row of the block. m:
;;   the columns of the table.
;; Reads $TC4P. Writes $G4P: a row a column of the table, a number a place; beside an odd last place stands 0.
(func $p_gather (param $l i32) (param $f f64) (param $va i32) (param $w i32) (param $m i32)
  (local $a i32) (local $b i32) (local $g i32) (local $g0 i32) (local $end i32) (local $s v128) (local $p v128)
  (local $q v128)
  (local.set $g0 (global.get $G4P))
  (local.set $s (f64x2.replace_lane 1 (f64x2.splat (local.get $f)) (f64.neg (local.get $f))))
  ;; one pass two places, inside it one two columns
  (loop $places
    (local.set $a
      (i32.add (global.get $TC4P) (i32.mul (i32.load offset=0 (local.get $l)) (global.get $WIDE4P))))
    (local.set $b (local.get $a))
    (if (i32.eq (local.get $va) (i32.const 1))
      (then (local.set $s (f64x2.replace_lane 1 (local.get $s) (f64.const 0.0))))
      (else
        (local.set $b
          (i32.add (global.get $TC4P) (i32.mul (i32.load offset=8 (local.get $l)) (global.get $WIDE4P))))))
    (local.set $end (i32.add (local.get $a) (i32.shl (local.get $m) (i32.const 3))))
    (local.set $g (local.get $g0))
    (loop $columns
      (local.set $p (v128.load (local.get $a)))
      (local.set $q (v128.load (local.get $b)))
      (v128.store (local.get $g)
        (f64x2.mul (local.get $s)
          (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q))))
      (v128.store (i32.add (local.get $g) (local.get $w))
        (f64x2.mul (local.get $s)
          (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q))))
      (local.set $g (i32.add (local.get $g) (i32.shl (local.get $w) (i32.const 1))))
      (local.set $b (i32.add (local.get $b) (i32.const 16)))
      (br_if $columns (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end))))
    (local.set $g0 (i32.add (local.get $g0) (i32.const 16)))
    (local.set $l (i32.add (local.get $l) (i32.const 16)))
    (br_if $places (i32.gt_s (local.tee $va (i32.sub (local.get $va) (i32.const 2))) (i32.const 0)))))

;; $p_spread(l, f, va, w, m): what the blocks of a string of one more gave back, added to the rows it names with the
;; signs of their places (PAIR.md B5; referee `Pair4::pass_two`, its end).
;;   l, f, va, w, m: as $p_gather has them. Reads $Z4P. Adds to $TX4P.
(func $p_spread (param $l i32) (param $f f64) (param $va i32) (param $w i32) (param $m i32)
  (local $a i32) (local $b i32) (local $z i32) (local $z0 i32) (local $end i32) (local $s v128) (local $t v128)
  (local $p v128) (local $q v128)
  (local.set $z0 (global.get $Z4P))
  (local.set $s (f64x2.splat (local.get $f)))
  (local.set $t (f64x2.splat (f64.neg (local.get $f))))
  ;; one pass two places, inside it one two columns
  (loop $places
    (local.set $a
      (i32.add (global.get $TX4P) (i32.mul (i32.load offset=0 (local.get $l)) (global.get $WIDE4P))))
    (local.set $end (i32.add (local.get $a) (i32.shl (local.get $m) (i32.const 3))))
    (local.set $z (local.get $z0))
    (if (i32.eq (local.get $va) (i32.const 1))
      (then
        (loop $columns
          (v128.store (local.get $a)
            (f64x2.add (v128.load (local.get $a))
              (f64x2.mul (local.get $s)
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23
                  (v128.load (local.get $z)) (v128.load (i32.add (local.get $z) (local.get $w)))))))
          (local.set $z (i32.add (local.get $z) (i32.shl (local.get $w) (i32.const 1))))
          (br_if $columns (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end)))))
      (else
        (local.set $b
          (i32.add (global.get $TX4P) (i32.mul (i32.load offset=8 (local.get $l)) (global.get $WIDE4P))))
        (loop $columns
          (local.set $p (v128.load (local.get $z)))
          (local.set $q (v128.load (i32.add (local.get $z) (local.get $w))))
          (v128.store (local.get $a)
            (f64x2.add (v128.load (local.get $a))
              (f64x2.mul (local.get $s)
                (i8x16.shuffle 0 1 2 3 4 5 6 7 16 17 18 19 20 21 22 23 (local.get $p) (local.get $q)))))
          (v128.store (local.get $b)
            (f64x2.add (v128.load (local.get $b))
              (f64x2.mul (local.get $t)
                (i8x16.shuffle 8 9 10 11 12 13 14 15 24 25 26 27 28 29 30 31 (local.get $p) (local.get $q)))))
          (local.set $z (i32.add (local.get $z) (i32.shl (local.get $w) (i32.const 1))))
          (local.set $b (i32.add (local.get $b) (i32.const 16)))
          (br_if $columns (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 16))) (local.get $end))))))
    (local.set $z0 (i32.add (local.get $z0) (i32.const 16)))
    (local.set $l (i32.add (local.get $l) (i32.const 16)))
    (br_if $places (i32.gt_s (local.tee $va (i32.sub (local.get $va) (i32.const 2))) (i32.const 0)))))

;; $p_lay_block(l, va, w): the integrals over the orbitals of a string of one more, a block of va rows of w bytes a
;; pair rs of orbitals: u[rs][q][p] = (rs|qp) (PAIR.md B5; referee `Pair4::pass_two`, `u`).
;;   l: its first place in $LEFT4P. va: its places. w: the bytes of a row.
;; Reads $OVER4E. Writes $PLACE4P and $U4P; a place past the last holds 0.
(func $p_lay_block (param $l i32) (param $va i32) (param $w i32)
  (local $q i32) (local $p i32) (local $o i32) (local $g i32) (local $u i32) (local $end i32) (local $rs i32)
  (local $sp i32) (local $va8 i32) (local $last i32)
  (local.set $va8 (i32.shl (local.get $va) (i32.const 3)))
  (local.set $sp (i32.load offset=180 (global.get $H4E)))
  ;; where the pair of each two of its orbitals stands in a row of integrals, in bytes
  (local.set $o (global.get $PLACE4P))
  (loop $row
    (local.set $p (i32.const 0))
    (loop $place
      (i32.store (local.get $o)
        (i32.shl
          (call $e_tri
            (i32.load offset=4 (i32.add (local.get $l) (local.get $q)))
            (i32.load offset=4 (i32.add (local.get $l) (local.get $p))))
          (i32.const 3)))
      (local.set $o (i32.add (local.get $o) (i32.const 4)))
      (br_if $place (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 8))) (local.get $va8))))
    (br_if $row (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $va8))))
  ;; one pass a pair rs, inside it one a row, inside that one a place, then the places past the last
  (local.set $g (i32.add (global.get $OVER4E) (local.get $sp)))
  (local.set $u (global.get $U4P))
  (local.set $last (i32.add (global.get $OVER4E)
      (i32.mul (local.get $sp) (i32.add (i32.load offset=176 (global.get $H4E)) (i32.const 1)))))
  (loop $pair
    (local.set $o (global.get $PLACE4P))
    (local.set $q (i32.const 0))
    (loop $row
      (local.set $end (i32.add (local.get $u) (local.get $va8)))
      (loop $place
        (f64.store (local.get $u) (f64.load (i32.add (local.get $g) (i32.load (local.get $o)))))
        (local.set $o (i32.add (local.get $o) (i32.const 4)))
        (br_if $place (i32.lt_u (local.tee $u (i32.add (local.get $u) (i32.const 8))) (local.get $end))))
      (local.set $end (i32.add (local.get $end) (i32.sub (local.get $w) (local.get $va8))))
      (if (i32.lt_u (local.get $u) (local.get $end))
        (then
          (loop $past
            (f64.store (local.get $u) (f64.const 0.0))
            (br_if $past (i32.lt_u (local.tee $u (i32.add (local.get $u) (i32.const 8))) (local.get $end))))))
      (br_if $row (i32.lt_u (local.tee $q (i32.add (local.get $q) (i32.const 8))) (local.get $va8))))
    (br_if $pair (i32.lt_u (local.tee $g (i32.add (local.get $g) (local.get $sp))) (local.get $last)))))

;; $p_meet(l, f, vb, va, w, half): two strings of one more against each other: the block t[r][q] of the table with the
;; signs of its places gives y[s][p] = sum over r, over q, of (rs|pq) t[r][q] (PAIR.md B5; referee
;; `Pair4::pass_two`, the turn of `b`, `pair` and `lone`).
;;   l: the second string's first place in $LEFT4P. f: the sign of that place. vb: its places. va: the first's. w: the
;;   bytes of a row of the block. half: 0.5 where the two are one string, else 1.0.
;; Reads $G4P, $U4P. Writes $BC4P, $BY4P, $F4P. Adds to $Z4P.
;; Must not break: every y[s][p] takes r rising, from +0.0, and q rising within it, so a pair r < s of rows gives both
;; before the row s takes its own; half times the sign times y is added at the end.
(func $p_meet (param $l i32) (param $f f64) (param $vb i32) (param $va i32) (param $w i32) (param $half f64)
  (local $size i32) (local $end i32) (local $r i32) (local $s i32) (local $k i32) (local $g i32) (local $c i32)
  (local $y i32) (local $u i32) (local $us i32) (local $cr i32) (local $cs i32) (local $yr i32) (local $ys i32)
  (local $z i32) (local $last i32) (local $o i32) (local $vb8 i32) (local $va8 i32)
  (local $x v128) (local $e0 v128) (local $e1 v128) (local $e2 v128)
  (local $s0 v128) (local $s1 v128) (local $s2 v128) (local $r0 v128) (local $r1 v128) (local $r2 v128)
  (local.set $size (i32.mul (local.get $va) (local.get $w)))
  (local.set $va8 (i32.shl (local.get $va) (i32.const 3)))
  (local.set $vb8 (i32.shl (local.get $vb) (i32.const 3)))
  ;; the block, one pass a row, inside it one two places; y to 0
  (local.set $c (global.get $BC4P))
  (local.set $y (global.get $BY4P))
  (local.set $x (f64x2.splat (local.get $f)))
  (loop $row
    (local.set $g
      (i32.add (global.get $G4P)
        (i32.mul (i32.load offset=0 (i32.add (local.get $l) (local.get $r))) (local.get $w))))
    (i32.store (i32.add (global.get $F4P) (i32.shr_u (local.get $r) (i32.const 1)))
      (i32.mul (i32.load offset=4 (i32.add (local.get $l) (local.get $r))) (local.get $size)))
    (local.set $k (i32.const 0))
    (loop $places
      (v128.store (i32.add (local.get $c) (local.get $k))
        (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $g) (local.get $k)))))
      (v128.store (i32.add (local.get $y) (local.get $k)) (v128.const i64x2 0 0))
      (br_if $places (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $w))))
    (local.set $x (f64x2.neg (local.get $x)))
    (local.set $c (i32.add (local.get $c) (local.get $w)))
    (local.set $y (i32.add (local.get $y) (local.get $w)))
    (br_if $row (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 8))) (local.get $vb8))))
  ;; one pass a row s: its pairs with the rows before it, six columns a turn, then its own
  (local.set $cs (global.get $BC4P))
  (local.set $ys (global.get $BY4P))
  (loop $string
    ;; the integrals of the pairs of its orbital start at us
    (local.set $o (i32.load offset=4 (i32.add (local.get $l) (local.get $s))))
    (local.set $us
      (i32.add (global.get $U4P)
        (i32.mul
          (i32.shr_u (i32.mul (local.get $o) (i32.add (local.get $o) (i32.const 1))) (i32.const 1))
          (local.get $size))))
    (local.set $last (i32.add (local.get $cs) (local.get $va8)))
    (if (local.get $s)
      (then
        (local.set $z (i32.const 0))
        (loop $six
          (local.set $s0 (v128.load offset=0 (i32.add (local.get $ys) (local.get $z))))
          (local.set $s1 (v128.load offset=16 (i32.add (local.get $ys) (local.get $z))))
          (local.set $s2 (v128.load offset=32 (i32.add (local.get $ys) (local.get $z))))
          (local.set $r (i32.const 0))
          (local.set $cr (global.get $BC4P))
          (local.set $yr (i32.add (global.get $BY4P) (local.get $z)))
          (loop $before
            (local.set $u
              (i32.add (i32.add (local.get $us) (local.get $z))
                (i32.load (i32.add (global.get $F4P) (i32.shr_u (local.get $r) (i32.const 1))))))
            (local.set $r0 (v128.load offset=0 (local.get $yr)))
            (local.set $r1 (v128.load offset=16 (local.get $yr)))
            (local.set $r2 (v128.load offset=32 (local.get $yr)))
            (local.set $c (local.get $cr))
            (local.set $k (local.get $cs))
            (loop $place
              (local.set $e0 (v128.load offset=0 (local.get $u)))
              (local.set $e1 (v128.load offset=16 (local.get $u)))
              (local.set $e2 (v128.load offset=32 (local.get $u)))
              (local.set $x (v128.load64_splat (local.get $c)))
              (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (local.get $e0))))
              (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (local.get $e1))))
              (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (local.get $e2))))
              (local.set $x (v128.load64_splat (local.get $k)))
              (local.set $r0 (f64x2.add (local.get $r0) (f64x2.mul (local.get $x) (local.get $e0))))
              (local.set $r1 (f64x2.add (local.get $r1) (f64x2.mul (local.get $x) (local.get $e1))))
              (local.set $r2 (f64x2.add (local.get $r2) (f64x2.mul (local.get $x) (local.get $e2))))
              (local.set $u (i32.add (local.get $u) (local.get $w)))
              (local.set $c (i32.add (local.get $c) (i32.const 8)))
              (br_if $place (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $last))))
            (v128.store offset=0 (local.get $yr) (local.get $r0))
            (v128.store offset=16 (local.get $yr) (local.get $r1))
            (v128.store offset=32 (local.get $yr) (local.get $r2))
            (local.set $cr (i32.add (local.get $cr) (local.get $w)))
            (local.set $yr (i32.add (local.get $yr) (local.get $w)))
            (br_if $before (i32.lt_u (local.tee $r (i32.add (local.get $r) (i32.const 8))) (local.get $s))))
          (v128.store offset=0 (i32.add (local.get $ys) (local.get $z)) (local.get $s0))
          (v128.store offset=16 (i32.add (local.get $ys) (local.get $z)) (local.get $s1))
          (v128.store offset=32 (i32.add (local.get $ys) (local.get $z)) (local.get $s2))
          (br_if $six (i32.lt_u (local.tee $z (i32.add (local.get $z) (i32.const 48))) (local.get $w))))))
    ;; the row against itself: twelve columns a turn, then the last six where they are odd in number
    (local.set $us
      (i32.add (local.get $us)
        (i32.load (i32.add (global.get $F4P) (i32.shr_u (local.get $s) (i32.const 1))))))
    (local.set $z (i32.const 0))
    (if (i32.ge_u (local.get $w) (i32.const 96))
      (then
        (local.set $u (local.get $us))
        (local.set $k (local.get $cs))
        (local.set $s0 (v128.load offset=0 (local.get $ys)))
        (local.set $s1 (v128.load offset=16 (local.get $ys)))
        (local.set $s2 (v128.load offset=32 (local.get $ys)))
        (local.set $r0 (v128.load offset=48 (local.get $ys)))
        (local.set $r1 (v128.load offset=64 (local.get $ys)))
        (local.set $r2 (v128.load offset=80 (local.get $ys)))
        (loop $place
          (local.set $x (v128.load64_splat (local.get $k)))
          (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $u)))))
          (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $u)))))
          (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $u)))))
          (local.set $r0 (f64x2.add (local.get $r0) (f64x2.mul (local.get $x) (v128.load offset=48 (local.get $u)))))
          (local.set $r1 (f64x2.add (local.get $r1) (f64x2.mul (local.get $x) (v128.load offset=64 (local.get $u)))))
          (local.set $r2 (f64x2.add (local.get $r2) (f64x2.mul (local.get $x) (v128.load offset=80 (local.get $u)))))
          (local.set $u (i32.add (local.get $u) (local.get $w)))
          (br_if $place (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $last))))
        (v128.store offset=0 (local.get $ys) (local.get $s0))
        (v128.store offset=16 (local.get $ys) (local.get $s1))
        (v128.store offset=32 (local.get $ys) (local.get $s2))
        (v128.store offset=48 (local.get $ys) (local.get $r0))
        (v128.store offset=64 (local.get $ys) (local.get $r1))
        (v128.store offset=80 (local.get $ys) (local.get $r2))
        (local.set $z (i32.const 96))))
    (if (i32.lt_u (local.get $z) (local.get $w))
      (then
        (local.set $u (i32.add (local.get $us) (local.get $z)))
        (local.set $k (local.get $cs))
        (local.set $yr (i32.add (local.get $ys) (local.get $z)))
        (local.set $s0 (v128.load offset=0 (local.get $yr)))
        (local.set $s1 (v128.load offset=16 (local.get $yr)))
        (local.set $s2 (v128.load offset=32 (local.get $yr)))
        (loop $place
          (local.set $x (v128.load64_splat (local.get $k)))
          (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $x) (v128.load offset=0 (local.get $u)))))
          (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $x) (v128.load offset=16 (local.get $u)))))
          (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $x) (v128.load offset=32 (local.get $u)))))
          (local.set $u (i32.add (local.get $u) (local.get $w)))
          (br_if $place (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 8))) (local.get $last))))
        (v128.store offset=0 (local.get $yr) (local.get $s0))
        (v128.store offset=16 (local.get $yr) (local.get $s1))
        (v128.store offset=32 (local.get $yr) (local.get $s2))))
    (local.set $cs (i32.add (local.get $cs) (local.get $w)))
    (local.set $ys (i32.add (local.get $ys) (local.get $w)))
    (br_if $string (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 8))) (local.get $vb8))))
  ;; what the block gives back, one pass a row, inside it one two places
  (local.set $x (f64x2.splat (f64.mul (local.get $half) (local.get $f))))
  (local.set $y (global.get $BY4P))
  (local.set $s (i32.const 0))
  (loop $row
    (local.set $g
      (i32.add (global.get $Z4P)
        (i32.mul (i32.load offset=0 (i32.add (local.get $l) (local.get $s))) (local.get $w))))
    (local.set $k (i32.const 0))
    (loop $places
      (v128.store (i32.add (local.get $g) (local.get $k))
        (f64x2.add
          (v128.load (i32.add (local.get $g) (local.get $k)))
          (f64x2.mul (local.get $x) (v128.load (i32.add (local.get $y) (local.get $k))))))
      (br_if $places (i32.lt_u (local.tee $k (i32.add (local.get $k) (i32.const 16))) (local.get $w))))
    (local.set $x (f64x2.neg (local.get $x)))
    (local.set $y (i32.add (local.get $y) (local.get $w)))
    (br_if $row (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 8))) (local.get $vb8)))))

;; $p_pass(all): one pass on the symmetric table in $TC4P: x in $TX4P, so that H c = x + x across (PAIR.md B5; referee
;; `Pair4::pass`): one spin's electrons alone, then the two spins against each other over the pairs b <= a of strings
;; of one electron more.
;;   all: 1 over every string, 0 over the first two parts.
;; Reads the strings and the matrices. Writes $TX4P, $PAN4P, $G4P, $Z4P, $U4P.
;; Must not break: over the first two parts, a string of one more with as many electrons in the first molecule's
;; orbitals as the members have gives up those of the second alone, its places from ka on.
(func $p_pass (param $all i32)
  (local $m i32) (local $count i32) (local $h0 i32) (local $ka i32) (local $k1 i32) (local $a i32) (local $b i32)
  (local $la i32) (local $lb i32) (local $va i32) (local $w i32) (local $i i32) (local $l i32)
  (local.set $m (i32.load offset=172 (global.get $H4P)))
  (local.set $count (i32.load offset=184 (global.get $H4P)))
  (local.set $h0 (i32.load offset=180 (global.get $H4P)))
  (local.set $ka (i32.load offset=160 (global.get $H4P)))
  (local.set $k1 (i32.add (i32.load offset=164 (global.get $H4P)) (i32.const 1)))
  (if (local.get $all)
    (then
      (local.set $m (i32.load offset=176 (global.get $H4P)))
      (local.set $count (i32.load offset=188 (global.get $H4P)))
      (local.set $ka (i32.const 0))))
  (loop $columns
    (call $p_one_turn (i32.shl (local.get $i) (i32.const 3)) (local.get $m) (local.get $all))
    (br_if $columns (i32.lt_u (local.tee $i (i32.add (local.get $i) (i32.const 12))) (local.get $m))))
  ;; two molecules with every orbital full leave no string of one more
  (if (i32.eqz (local.get $count)) (then (return)))
  ;; one pass a string a of one more, inside it one a string b up to it; la and lb are the first places they give up
  (loop $hole
    (local.set $la (select (i32.const 0) (local.get $ka) (i32.lt_u (local.get $a) (local.get $h0))))
    (local.set $va (i32.sub (local.get $k1) (local.get $la)))
    (local.set $w (i32.mul (i32.div_u (i32.add (local.get $va) (i32.const 5)) (i32.const 6)) (i32.const 48)))
    (local.set $l
      (i32.add (global.get $LEFT4P)
        (i32.shl (i32.add (i32.mul (local.get $a) (local.get $k1)) (local.get $la)) (i32.const 3))))
    (call $p_gather (local.get $l) (call $p_sign (local.get $la)) (local.get $va) (local.get $w) (local.get $m))
    (call $e_zero (global.get $Z4P)
      (i32.mul (i32.and (i32.add (local.get $m) (i32.const 1)) (i32.const -2)) (local.get $w)))
    (call $p_lay_block (local.get $l) (local.get $va) (local.get $w))
    (local.set $b (i32.const 0))
    (loop $other
      (local.set $lb (select (i32.const 0) (local.get $ka) (i32.lt_u (local.get $b) (local.get $h0))))
      (call $p_meet
        (i32.add (global.get $LEFT4P)
          (i32.shl (i32.add (i32.mul (local.get $b) (local.get $k1)) (local.get $lb)) (i32.const 3)))
        (call $p_sign (local.get $lb))
        (i32.sub (local.get $k1) (local.get $lb)) (local.get $va) (local.get $w)
        (select (f64.const 0.5) (f64.const 1.0) (i32.eq (local.get $a) (local.get $b))))
      (br_if $other (i32.le_u (local.tee $b (i32.add (local.get $b) (i32.const 1))) (local.get $a))))
    (call $p_spread (local.get $l) (call $p_sign (local.get $la)) (local.get $va) (local.get $w) (local.get $m))
    (br_if $hole (i32.lt_u (local.tee $a (i32.add (local.get $a) (i32.const 1))) (local.get $count)))))

;; $p_image(all, v, hv, mv): what the pair's Hamiltonian makes of a state, and with no crossing what the metric makes
;; of it: there the state is carried over the pair's strings once, for both (PAIR.md B6; referee `Pair4::image`).
;;   all: 1 over every string, 0 over the members. v: the packed state. hv, mv: its two images; mv is written with no
;;   crossing alone.
;; Must not break: the half of the metric's table, whose two halves are alike.
(func $p_image (param $all i32) (param $v i32) (param $hv i32) (param $mv i32)
  (if (local.get $all)
    (then
      (call $p_open (local.get $v) (global.get $TC4P) (i32.load offset=176 (global.get $H4P)))
      (call $p_pass (i32.const 1))
      (call $p_fold (global.get $TX4P) (i32.load offset=176 (global.get $H4P)) (f64.const 1.0) (local.get $hv))
      (return)))
  (call $p_across (local.get $v))
  (call $p_pass (i32.const 0))
  (call $p_onto (global.get $TX4P) (f64.const 1.0) (local.get $hv))
  (call $p_onto (global.get $TC4P) (f64.const 0.5) (local.get $mv)))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md B7: the two lowest states. A vector here is a packed state; n is its bytes, a multiple of 16.

;; $p_residual(e, x, p, n): the residual r = H x - e x, and u = 1 / max(D - e, 0.01) (PAIR.md B7; referee
;; `exact4::residual`, as $e_residual has it for one molecule).
;;   e: the energy in hand, hartree, without the nuclei. x, p: the state and the last step, or, with no crossing, what
;;   the metric makes of them.
;; Reads $HX4P, $DIAG4P. Writes u to $W4P, and to $LINE4E six sums: r r, x u r, x u x, p u r, p u x, p r.
;; Must not break: u r and u x once each, then their products with x and with p.
(func $p_residual (param $e f64) (param $xx i32) (param $pp i32) (param $n i32)
  (local $o i32) (local $ee v128) (local $one v128) (local $least v128) (local $x v128) (local $p v128)
  (local $r v128) (local $u v128) (local $ur v128) (local $ux v128) (local $s0 v128) (local $s1 v128)
  (local $s2 v128) (local $s3 v128) (local $s4 v128) (local $s5 v128)
  (local.set $ee (f64x2.splat (local.get $e)))
  (local.set $one (f64x2.splat (f64.const 1.0)))
  (local.set $least (f64x2.splat (f64.const 0x1.47ae147ae147bp-7)))
  ;; one pass takes two places
  (loop $two
    (local.set $x (v128.load (i32.add (local.get $xx) (local.get $o))))
    (local.set $p (v128.load (i32.add (local.get $pp) (local.get $o))))
    (local.set $r
      (f64x2.sub
        (v128.load (i32.add (global.get $HX4P) (local.get $o)))
        (f64x2.mul (local.get $ee) (local.get $x))))
    (local.set $u
      (f64x2.div (local.get $one)
        (f64x2.pmax
          (f64x2.sub (v128.load (i32.add (global.get $DIAG4P) (local.get $o))) (local.get $ee))
          (local.get $least))))
    (v128.store (i32.add (global.get $W4P) (local.get $o)) (local.get $u))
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

;; $p_direction(e, eps, beta, x, n): the next direction, w = u (r - eps x) - beta p (PAIR.md B7; referee
;; `exact4::direction`).
;;   e: the energy in hand. eps: sets w at right angles to x. beta: to p. x: as $p_residual has it.
;; Reads $HX4P, $P4P, and u in $W4P. Writes w over u, and to $LINE4E two sums: w w and w r.
(func $p_direction (param $e f64) (param $eps f64) (param $beta f64) (param $xx i32) (param $n i32)
  (local $o i32) (local $w i32) (local $ee v128) (local $ep v128) (local $be v128) (local $x v128) (local $r v128)
  (local $v v128) (local $s0 v128) (local $s1 v128)
  (local.set $ee (f64x2.splat (local.get $e)))
  (local.set $ep (f64x2.splat (local.get $eps)))
  (local.set $be (f64x2.splat (local.get $beta)))
  ;; one pass takes two places
  (loop $two
    (local.set $w (i32.add (global.get $W4P) (local.get $o)))
    (local.set $x (v128.load (i32.add (local.get $xx) (local.get $o))))
    (local.set $r
      (f64x2.sub
        (v128.load (i32.add (global.get $HX4P) (local.get $o)))
        (f64x2.mul (local.get $ee) (local.get $x))))
    (local.set $v
      (f64x2.sub
        (f64x2.mul (v128.load (local.get $w)) (f64x2.sub (local.get $r) (f64x2.mul (local.get $ep) (local.get $x))))
        (f64x2.mul (local.get $be) (v128.load (i32.add (global.get $P4P) (local.get $o))))))
    (v128.store (local.get $w) (local.get $v))
    (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $v) (local.get $v))))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $v) (local.get $r))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1)))

;; $p_couplings(n): what H couples w to: w Hw and p Hw (PAIR.md B7; referee `exact4::couplings`).
;; Reads $W4P, $HW4P, $P4P. Writes the two sums to $LINE4E.
(func $p_couplings (param $n i32)
  (local $o i32) (local $h v128) (local $s0 v128) (local $s1 v128)
  ;; one pass takes two places
  (loop $two
    (local.set $h (v128.load (i32.add (global.get $HW4P) (local.get $o))))
    (local.set $s0
      (f64x2.add (local.get $s0) (f64x2.mul (v128.load (i32.add (global.get $W4P) (local.get $o))) (local.get $h))))
    (local.set $s1
      (f64x2.add (local.get $s1) (f64x2.mul (v128.load (i32.add (global.get $P4P) (local.get $o))) (local.get $h))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1)))

;; $p_update(y0, y1, y2, z1, z2, s, n): the step (PAIR.md B7; referee `exact4::update`): x becomes y0 x + y1 w + y2 p,
;; and p becomes z1 w + z2 p - s x; H x and H p go the same way.
;; Reads and writes $X4P, $P4P, $HX4P, $HP4P; reads $W4P, $HW4P. Writes to $LINE4E three sums of the new ones: x Hx,
;; x x, p Hp.
;; Must not break: each of the four is two products added, then the third.
(func $p_update (param $y0 f64) (param $y1 f64) (param $y2 f64) (param $z1 f64) (param $z2 f64) (param $s f64)
  (param $n i32)
  (local $o i32) (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $u1 v128) (local $u2 v128)
  (local $u0 v128) (local $x v128) (local $w v128) (local $p v128) (local $a v128) (local $b v128) (local $ha v128)
  (local $hb v128) (local $s0 v128) (local $s1 v128) (local $s2 v128)
  (local.set $v0 (f64x2.splat (local.get $y0)))
  (local.set $v1 (f64x2.splat (local.get $y1)))
  (local.set $v2 (f64x2.splat (local.get $y2)))
  (local.set $u1 (f64x2.splat (local.get $z1)))
  (local.set $u2 (f64x2.splat (local.get $z2)))
  (local.set $u0 (f64x2.splat (local.get $s)))
  ;; one pass takes two places
  (loop $two
    (local.set $x (v128.load (i32.add (global.get $X4P) (local.get $o))))
    (local.set $w (v128.load (i32.add (global.get $W4P) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $P4P) (local.get $o))))
    (local.set $a
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $v0) (local.get $x)) (f64x2.mul (local.get $v1) (local.get $w)))
        (f64x2.mul (local.get $v2) (local.get $p))))
    (local.set $b
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $u1) (local.get $w)) (f64x2.mul (local.get $u2) (local.get $p)))
        (f64x2.mul (local.get $u0) (local.get $x))))
    (v128.store (i32.add (global.get $X4P) (local.get $o)) (local.get $a))
    (v128.store (i32.add (global.get $P4P) (local.get $o)) (local.get $b))
    (local.set $x (v128.load (i32.add (global.get $HX4P) (local.get $o))))
    (local.set $w (v128.load (i32.add (global.get $HW4P) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $HP4P) (local.get $o))))
    (local.set $ha
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $v0) (local.get $x)) (f64x2.mul (local.get $v1) (local.get $w)))
        (f64x2.mul (local.get $v2) (local.get $p))))
    (local.set $hb
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $u1) (local.get $w)) (f64x2.mul (local.get $u2) (local.get $p)))
        (f64x2.mul (local.get $u0) (local.get $x))))
    (v128.store (i32.add (global.get $HX4P) (local.get $o)) (local.get $ha))
    (v128.store (i32.add (global.get $HP4P) (local.get $o)) (local.get $hb))
    (local.set $s0 (f64x2.add (local.get $s0) (f64x2.mul (local.get $a) (local.get $ha))))
    (local.set $s1 (f64x2.add (local.get $s1) (f64x2.mul (local.get $a) (local.get $a))))
    (local.set $s2 (f64x2.add (local.get $s2) (f64x2.mul (local.get $b) (local.get $hb))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n))))
  (call $e_put (i32.const 0) (local.get $s0))
  (call $e_put (i32.const 1) (local.get $s1))
  (call $e_put (i32.const 2) (local.get $s2)))

;; $p_follow(y0, y1, y2, z1, z2, s, n): the same step on what the metric makes of x and of p (PAIR.md B7; referee
;; `step`).
;; Reads and writes $MX4P, $MP4P; reads $MW4P.
(func $p_follow (param $y0 f64) (param $y1 f64) (param $y2 f64) (param $z1 f64) (param $z2 f64) (param $s f64)
  (param $n i32)
  (local $o i32) (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $u1 v128) (local $u2 v128)
  (local $u0 v128) (local $x v128) (local $w v128) (local $p v128)
  (local.set $v0 (f64x2.splat (local.get $y0)))
  (local.set $v1 (f64x2.splat (local.get $y1)))
  (local.set $v2 (f64x2.splat (local.get $y2)))
  (local.set $u1 (f64x2.splat (local.get $z1)))
  (local.set $u2 (f64x2.splat (local.get $z2)))
  (local.set $u0 (f64x2.splat (local.get $s)))
  ;; one pass takes two places
  (loop $two
    (local.set $x (v128.load (i32.add (global.get $MX4P) (local.get $o))))
    (local.set $w (v128.load (i32.add (global.get $MW4P) (local.get $o))))
    (local.set $p (v128.load (i32.add (global.get $MP4P) (local.get $o))))
    (v128.store (i32.add (global.get $MX4P) (local.get $o))
      (f64x2.add
        (f64x2.add (f64x2.mul (local.get $v0) (local.get $x)) (f64x2.mul (local.get $v1) (local.get $w)))
        (f64x2.mul (local.get $v2) (local.get $p))))
    (v128.store (i32.add (global.get $MP4P) (local.get $o))
      (f64x2.sub
        (f64x2.add (f64x2.mul (local.get $u1) (local.get $w)) (f64x2.mul (local.get $u2) (local.get $p)))
        (f64x2.mul (local.get $u0) (local.get $x))))
    (br_if $two (i32.lt_u (local.tee $o (i32.add (local.get $o) (i32.const 16))) (local.get $n)))))

;; $p_scale(v, k, n): a vector times a number.
(func $p_scale (param $v i32) (param $k f64) (param $n i32)
  (local $end i32) (local $x v128)
  (local.set $x (f64x2.splat (local.get $k)))
  (local.set $end (i32.add (local.get $v) (local.get $n)))
  (loop $two
    (v128.store (local.get $v) (f64x2.mul (v128.load (local.get $v)) (local.get $x)))
    (br_if $two (i32.lt_u (local.tee $v (i32.add (local.get $v) (i32.const 16))) (local.get $end)))))

;; $p_lowest(all, e) -> i32: the lowest state, from the start in $X4P with one pass spent on it, over every string or
;; over the members under the metric (PAIR.md B7; referee `Pair4::lowest`). x is the state, p the last step, w the
;; next direction, Hx, Hp and Hw what H makes of them. A step takes the residual and w; one pass, on w; the 3 x 3
;; matrix of H - e over x, k w and p, with k = 1 / |w|; its lowest state; and x, p, Hx, Hp moved by it. With no
;; crossing the residual is H x - e M x and the right angles are under the metric M, so M x and M p take the places of
;; x and p in the sums that set them, and what couples x to p is 0.
;;   all: 1 over every string, 0 over the members. e: the start's energy, hartree, without the nuclei.
;; Result: the count of passes, or 0 where 100 leave the residual at 2^-18 or over.
;; Reads $DIAG4P. Writes the vectors, $LINE4E, $EIG4E, the energy @224 and the residual @232.
;; Must not break: x couples to the other two by its residual, k (w r) and (p r); the first of equal states taken;
;; e = (x Hx) / (x x), or over (x M x), of the new x.
(func $p_lowest (param $all i32) (param $e f64) (result i32)
  (local $n i32) (local $passes i32) (local $a i32) (local $c i32) (local $mx i32) (local $mp i32)
  (local $a22 f64) (local $k f64) (local $eps f64) (local $a01 f64) (local $a02 f64) (local $a11 f64)
  (local $a12 f64) (local $y0 f64) (local $y1 f64) (local $y2 f64) (local $s f64) (local $q f64) (local $xx f64)
  (local.set $n (call $p_row (i32.load offset=168 (global.get $H4P))))
  (local.set $mx (global.get $MX4P))
  (local.set $mp (global.get $MP4P))
  (if (local.get $all)
    (then
      (local.set $n (call $p_row (i32.load offset=176 (global.get $H4P))))
      (local.set $mx (global.get $X4P))
      (local.set $mp (global.get $P4P))))
  (local.set $a (global.get $EIG4E))
  (local.set $passes (i32.const 1))
  ;; one pass a step; the two ends return from inside
  (loop $step
    (call $p_residual (local.get $e) (local.get $mx) (local.get $mp) (local.get $n))
    (local.set $s (f64.load offset=0 (global.get $LINE4E)))
    (f64.store offset=224 (global.get $H4P) (local.get $e))  ;; the energy without the nuclei
    (f64.store offset=232 (global.get $H4P) (f64.sqrt (local.get $s)))  ;; the residual
    (if (f64.lt (local.get $s) (f64.const 0x1p-36)) (then (return (local.get $passes))))
    (if (i32.ge_s (local.get $passes) (i32.const 100)) (then (return (i32.const 0))))
    (local.set $eps (f64.div (f64.load offset=8 (global.get $LINE4E)) (f64.load offset=16 (global.get $LINE4E))))
    (local.set $a02 (select (f64.load offset=40 (global.get $LINE4E)) (f64.const 0.0) (local.get $all)))
    (call $p_direction (local.get $e) (local.get $eps)
      (f64.sub
        (f64.load offset=24 (global.get $LINE4E))
        (f64.mul (local.get $eps) (f64.load offset=32 (global.get $LINE4E))))
      (local.get $mx) (local.get $n))
    (local.set $s (f64.load offset=0 (global.get $LINE4E)))
    (local.set $a01 (f64.load offset=8 (global.get $LINE4E)))
    (call $p_image (local.get $all) (global.get $W4P) (global.get $HW4P) (global.get $MW4P))
    (local.set $passes (i32.add (local.get $passes) (i32.const 1)))
    (if (i32.eqz (local.get $all))
      (then (local.set $s (call $e_dot (global.get $W4P) (global.get $MW4P) (local.get $n)))))
    (local.set $k (f64.div (f64.const 1.0) (f64.sqrt (local.get $s))))
    (local.set $a01 (f64.mul (local.get $k) (local.get $a01)))
    (call $p_couplings (local.get $n))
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
    (call $p_update (local.get $y0) (local.get $y1) (local.get $y2)
      (f64.mul (local.get $q) (local.get $y1)) (f64.mul (local.get $q) (local.get $y2)) (local.get $s)
      (local.get $n))
    (local.set $xx (f64.load offset=8 (global.get $LINE4E)))
    (if (i32.eqz (local.get $all))
      (then
        (call $p_follow (local.get $y0) (local.get $y1) (local.get $y2)
          (f64.mul (local.get $q) (local.get $y1)) (f64.mul (local.get $q) (local.get $y2)) (local.get $s)
          (local.get $n))
        (local.set $xx (call $e_dot (global.get $X4P) (global.get $MX4P) (local.get $n)))))
    (local.set $e (f64.div (f64.load offset=0 (global.get $LINE4E)) (local.get $xx)))
    (local.set $a22 (f64.load offset=16 (global.get $LINE4E)))
    (br $step))
  (unreachable))

;; $p_states(depth) -> i32: the states the depth asks for: the product, the lowest with no crossing, the lowest of
;; all, each the start of the next (PAIR.md part 3 and B7; referee `Pair4::states`).
;;   depth: under 2 the first, 2 the first two, over 2 all three.
;; Result: 1, or 0 where 100 passes do not bring a residual under the stop.
;; Reads $PROD4P. Writes the vectors, $STAY4P; the energies without the nuclei @208 @216 @224, the residual @232, the
;; product's length @240, the passes @248 @252; the bytes of stages 4 @144 and 5 @148.
;; Must not break: with no crossing the start is the product times 1 over its length under the metric, and its images
;; with it; over every string the start is that state's half times 1 over its own length, 0 past the first two parts.
(func $p_states (param $depth i32) (result i32)
  (local $n i32) (local $e f64) (local $s f64) (local $k f64) (local $passes i32) (local $o i32)
  (f64.store offset=232 (global.get $H4P) (f64.const 0.0))
  (i32.store offset=252 (global.get $H4P) (i32.const 0))
  (local.set $n (call $p_row (i32.load offset=168 (global.get $H4P))))
  (call $e_copy (global.get $X4P) (global.get $PROD4P) (local.get $n))
  (call $p_image (i32.const 0) (global.get $X4P) (global.get $HX4P) (global.get $MX4P))
  (local.set $s (call $e_dot (global.get $X4P) (global.get $MX4P) (local.get $n)))
  (local.set $e (f64.div (call $e_dot (global.get $X4P) (global.get $HX4P) (local.get $n)) (local.get $s)))
  (f64.store offset=208 (global.get $H4P) (local.get $e))  ;; the product's energy
  (f64.store offset=240 (global.get $H4P) (f64.sqrt (local.get $s)))  ;; its length
  (i32.store offset=248 (global.get $H4P) (i32.const 1))  ;; passes with no crossing
  (if (i32.lt_s (local.get $depth) (i32.const 2)) (then (return (i32.const 1))))
  (local.set $k (f64.div (f64.const 1.0) (f64.sqrt (local.get $s))))
  (call $p_scale (global.get $X4P) (local.get $k) (local.get $n))
  (call $p_scale (global.get $HX4P) (local.get $k) (local.get $n))
  (call $p_scale (global.get $MX4P) (local.get $k) (local.get $n))
  (call $e_zero (global.get $P4P) (local.get $n))
  (call $e_zero (global.get $HP4P) (local.get $n))
  (call $e_zero (global.get $MP4P) (local.get $n))
  (local.set $passes (call $p_lowest (i32.const 0) (local.get $e)))
  (if (i32.eqz (local.get $passes)) (then (return (i32.const 0))))
  (i32.store offset=248 (global.get $H4P) (local.get $passes))
  (f64.store offset=216 (global.get $H4P) (f64.load offset=224 (global.get $H4P)))  ;; the energy with no crossing
  (call $e_copy (global.get $STAY4P) (global.get $X4P) (local.get $n))
  (i32.store offset=144 (global.get $H4P) (local.get $n))  ;; the bytes of stage 4
  (if (i32.lt_s (local.get $depth) (i32.const 3)) (then (return (i32.const 1))))
  ;; that state over the pair's strings is the start of the last
  (call $p_across (global.get $STAY4P))
  (call $p_fold (global.get $TC4P) (i32.load offset=172 (global.get $H4P)) (f64.const 0.5) (global.get $X4P))
  (local.set $o (call $p_row (i32.load offset=172 (global.get $H4P))))
  (local.set $n (call $p_row (i32.load offset=176 (global.get $H4P))))
  (if (i32.lt_u (local.get $o) (local.get $n))
    (then (call $e_zero (i32.add (global.get $X4P) (local.get $o)) (i32.sub (local.get $n) (local.get $o)))))
  (call $p_scale (global.get $X4P)
    (f64.div (f64.const 1.0) (f64.sqrt (call $e_dot (global.get $X4P) (global.get $X4P) (local.get $n))))
    (local.get $n))
  (call $e_zero (global.get $P4P) (local.get $n))
  (call $e_zero (global.get $HP4P) (local.get $n))
  (call $p_image (i32.const 1) (global.get $X4P) (global.get $HX4P) (i32.const 0))
  (local.set $passes
    (call $p_lowest (i32.const 1) (call $e_dot (global.get $X4P) (global.get $HX4P) (local.get $n))))
  (if (i32.eqz (local.get $passes)) (then (return (i32.const 0))))
  (i32.store offset=252 (global.get $H4P) (local.get $passes))  ;; passes over every string
  (i32.store offset=148 (global.get $H4P) (local.get $n))  ;; the bytes of stage 5
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; PAIR.md B3: the solve and the readings

;; $p_side(s) -> i32: a molecule's orbitals counted, five past helium and one else (PAIR.md B3; referee
;; `Pair4::solve`).
;;   s: 0 or 1. Result: 0, or the code that refuses it: 5 with no electrons, 6 past ten orbitals.
;; Reads the side's record and $NUC4P. Writes the orbitals @8 of the record.
(func $p_side (param $s i32) (result i32)
  (local $me i32) (local $p i32) (local $end i32) (local $n i32)
  (local.set $me (i32.add (global.get $SIDE4P) (i32.shl (local.get $s) (i32.const 6))))
  (if (i32.eqz (i32.load offset=4 (local.get $me))) (then (return (i32.const 5))))
  (local.set $p (i32.add (global.get $NUC4P) (i32.mul (local.get $s) (i32.const 320))))
  (local.set $end (i32.add (local.get $p) (i32.shl (i32.load offset=0 (local.get $me)) (i32.const 5))))
  (loop $nucleus
    (local.set $n
      (i32.add (local.get $n)
        (select (i32.const 5) (i32.const 1) (i32.gt_u (i32.load offset=24 (local.get $p)) (i32.const 2)))))
    (br_if $nucleus (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 32))) (local.get $end))))
  (if (i32.gt_u (local.get $n) (global.get $ORBS4E)) (then (return (i32.const 6))))
  (i32.store offset=8 (local.get $me) (local.get $n))
  (i32.const 0))

;; $p_solve(depth) -> i32 (export "p_solve"): the states of the two molecules (PAIR.md B3 to B7; referee
;; `Pair4::solve`).
;;   depth: 1 the two alone, their clouds and the product; 2 and the lowest with no crossing; 3 and the lowest of all.
;;   Under 1 it is 1, past 3 it is 3.
;; Result: 1; or 0 and a refusal of code 5 (a molecule with no electron), 6 (over ten orbitals in one), 10 (an
;; electron without its pair, or a molecule whose state is not its own mirror), 9 (over 14 orbitals or 1,001 strings),
;; $e_solve's for a molecule alone, 7 (a pivot of the pair's overlap under 1e-8) or 8 (100 passes and no state).
;; Writes every region. The readings are written once every state asked for stands, so a refused solve moves none; it
;; leaves the bytes of the stages it does not reach at 0, but the codes of the counts come before any stage.
(func $p_solve (export "p_solve") (param $depth i32) (result i32)
  (local $c i32) (local $s i32) (local $clouds f64) (local $rep f64) (local $e0 f64) (local $e1 f64) (local $e2 f64)
  (local $ea f64) (local $eb f64)
  ;; the counts
  (loop $side
    (local.set $c (call $p_side (local.get $s)))
    (if (local.get $c) (then (return (call $p_refuse (local.get $c) (i32.const 0)))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 2))))
  (if (i32.and
        (i32.or (i32.load offset=4 (global.get $SIDE4P)) (i32.load offset=68 (global.get $SIDE4P)))
        (i32.const 1))
    (then (return (call $p_refuse (i32.const 10) (i32.const 0)))))
  (i32.store offset=152 (global.get $H4P) (i32.load offset=8 (global.get $SIDE4P)))  ;; na
  (i32.store offset=156 (global.get $H4P)
    (i32.add (i32.load offset=8 (global.get $SIDE4P)) (i32.load offset=72 (global.get $SIDE4P))))  ;; n
  (i32.store offset=160 (global.get $H4P) (i32.shr_u (i32.load offset=4 (global.get $SIDE4P)) (i32.const 1)))  ;; ka
  (i32.store offset=164 (global.get $H4P)
    (i32.add
      (i32.load offset=160 (global.get $H4P))
      (i32.shr_u (i32.load offset=68 (global.get $SIDE4P)) (i32.const 1))))  ;; k
  (if (i32.gt_u (i32.load offset=156 (global.get $H4P)) (global.get $ORBS4P))
    (then (return (call $p_refuse (i32.const 9) (i32.const 0)))))
  (if (i32.eqz (call $p_lay_strings)) (then (return (call $p_refuse (i32.const 9) (i32.const 0)))))
  ;; the bytes of stages 0 to 5
  (i64.store offset=128 (global.get $H4P) (i64.const 0))
  (i64.store offset=136 (global.get $H4P) (i64.const 0))
  (i64.store offset=144 (global.get $H4P) (i64.const 0))
  ;; each alone
  (local.set $s (i32.const 0))
  (loop $side
    (local.set $c (call $p_lay_alone (local.get $s)))
    (if (local.get $c) (then (return (call $p_refuse (local.get $c) (i32.const 0)))))
    (br_if $side (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.const 2))))
  ;; the integrals over both, the clouds, the pair's orbitals and the matrices over them
  (call $p_lay_shells)
  (call $e_lay_rows)
  (call $e_lay_pull)
  (call $e_lay_push)
  (local.set $clouds (call $p_clouds))
  (if (i32.eqz (call $p_lay_triangle)) (then (return (call $p_refuse (i32.const 7) (i32.const 0)))))
  (call $e_lay_over)
  (i32.store offset=132 (global.get $H4P)
    (i32.mul (i32.add (i32.load offset=176 (global.get $H4E)) (i32.const 1)) (i32.load offset=180 (global.get $H4E))))
  (call $p_lay_shears)
  (call $p_lay_one)
  (local.set $s (i32.const 0))
  (loop $row
    (call $p_lay_level (local.get $s))
    (br_if $row
      (i32.lt_u (local.tee $s (i32.add (local.get $s) (i32.const 1))) (i32.load offset=176 (global.get $H4P)))))
  (call $p_lay_product)
  (local.set $rep (call $p_nuclei))
  (if (i32.eqz (call $p_states (local.get $depth))) (then (return (call $p_refuse (i32.const 8) (i32.const 0)))))
  ;; the readings
  (local.set $c (i32.load offset=176 (global.get $H4P)))
  (i32.store offset=8 (global.get $H4P) (local.get $c))  ;; strings
  (i32.store offset=12 (global.get $H4P) (i32.mul (local.get $c) (local.get $c)))  ;; dets
  (i32.store offset=16 (global.get $H4P)
    (i32.add (i32.load offset=248 (global.get $H4P)) (i32.load offset=252 (global.get $H4P))))  ;; passes
  (f64.store offset=112 (global.get $H4P) (f64.load offset=232 (global.get $H4P)))  ;; resid
  (f64.store offset=120 (global.get $H4P) (f64.load offset=240 (global.get $H4P)))  ;; norm
  (local.set $ea (f64.load offset=24 (global.get $SIDE4P)))
  (local.set $eb (f64.load offset=88 (global.get $SIDE4P)))
  (local.set $e0 (f64.add (f64.load offset=208 (global.get $H4P)) (local.get $rep)))
  (call $e_zero (i32.add (global.get $H4P) (i32.const 32)) (i32.const 80))
  (f64.store offset=32 (global.get $H4P) (local.get $ea))  ;; the first alone
  (f64.store offset=40 (global.get $H4P) (local.get $eb))  ;; the second alone
  (f64.store offset=48 (global.get $H4P) (local.get $clouds))  ;; the clouds
  (f64.store offset=56 (global.get $H4P) (local.get $e0))  ;; the product
  (f64.store offset=80 (global.get $H4P) (local.get $clouds))  ;; the field's step
  (f64.store offset=88 (global.get $H4P)
    (f64.sub
      (f64.sub (f64.sub (local.get $e0) (local.get $ea)) (local.get $eb))
      (local.get $clouds)))  ;; the walls'
  (if (i32.ge_s (local.get $depth) (i32.const 2))
    (then
      (local.set $e1 (f64.add (f64.load offset=216 (global.get $H4P)) (local.get $rep)))
      (f64.store offset=64 (global.get $H4P) (local.get $e1))  ;; the lowest with no crossing
      (f64.store offset=96 (global.get $H4P) (f64.sub (local.get $e1) (local.get $e0)))))  ;; the contacts'
  (if (i32.ge_s (local.get $depth) (i32.const 3))
    (then
      (local.set $e2 (f64.add (f64.load offset=224 (global.get $H4P)) (local.get $rep)))
      (f64.store offset=72 (global.get $H4P) (local.get $e2))  ;; the lowest of all
      (f64.store offset=104 (global.get $H4P) (f64.sub (local.get $e2) (local.get $e1)))))  ;; the crossing's
  (i32.const 1))

;; p_atoms() -> i32 (export): the nuclei that stand, the two molecules' together.
(func $p_atoms (export "p_atoms") (result i32) (i32.load offset=0 (global.get $H4P)))
;; p_electrons() -> i32 (export): the electrons of their words.
(func $p_electrons (export "p_electrons") (result i32) (i32.load offset=4 (global.get $H4P)))
;; p_strings() -> i32 (export): the ways one spin's electrons stand in the pair's orbitals.
(func $p_strings (export "p_strings") (result i32) (i32.load offset=8 (global.get $H4P)))
;; p_dets() -> i32 (export): that number squared.
(func $p_dets (export "p_dets") (result i32) (i32.load offset=12 (global.get $H4P)))
;; p_passes() -> i32 (export): the passes over the pair's states, the product's with them.
(func $p_passes (export "p_passes") (result i32) (i32.load offset=16 (global.get $H4P)))
;; p_refusals() -> i32 (export): the refused calls since p_init.
(func $p_refusals (export "p_refusals") (result i32) (i32.load offset=20 (global.get $H4P)))
;; p_why() -> i32 (export): the code of the last refusal, 0 for none.
(func $p_why (export "p_why") (result i32) (i32.load offset=24 (global.get $H4P)))
;; p_energy(k) -> f64 (export): E_A, E_B, E_es, E_HL, E_no, E for k = 0 to 5, hartree; any other k is 0.
(func $p_energy (export "p_energy") (param $k i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $k) (i32.const 6))
    (then (f64.load offset=32 (i32.add (global.get $H4P) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))
;; p_step(k) -> f64 (export): the four steps, hartree: the field's, the walls', the contacts', the crossing's; any
;; other k is 0.
(func $p_step (export "p_step") (param $k i32) (result f64)
  (if (result f64) (i32.lt_u (local.get $k) (i32.const 4))
    (then (f64.load offset=80 (i32.add (global.get $H4P) (i32.shl (local.get $k) (i32.const 3)))))
    (else (f64.const 0.0))))
;; p_resid() -> f64 (export): the length of the residual that ended the last solve, hartree; 0 at depth 1.
(func $p_resid (export "p_resid") (result f64) (f64.load offset=112 (global.get $H4P)))
;; p_norm() -> f64 (export): the product's length under the metric.
(func $p_norm (export "p_norm") (result f64) (f64.load offset=120 (global.get $H4P)))

;; $p_stage(k) -> i64 (export "p_stage"): FNV-1a 64 over the bytes of stage k as the last solve left them (PAIR.md B3;
;; referee `Pair4::stage`).
;;   k: 0 to 5. Any other k, and a stage the last solve did not reach, gives the offset basis.
;; Reads the bytes @128 to @148 of $H4P and the stage. Writes nothing.
(func $p_stage (export "p_stage") (param $k i32) (result i64)
  (local $p i32) (local $end i32) (local $h i64)
  (local.set $h (i64.const 0xcbf29ce484222325))
  (if (i32.gt_u (local.get $k) (i32.const 5)) (then (return (local.get $h))))
  ;; where the stage starts
  (local.set $p (global.get $LOW4P))
  (if (i32.eq (local.get $k) (i32.const 1)) (then (local.set $p (global.get $OVER4E))))
  (if (i32.eq (local.get $k) (i32.const 2)) (then (local.set $p (global.get $OWN4P))))
  (if (i32.eq (local.get $k) (i32.const 3)) (then (local.set $p (global.get $PROD4P))))
  (if (i32.eq (local.get $k) (i32.const 4)) (then (local.set $p (global.get $STAY4P))))
  (if (i32.eq (local.get $k) (i32.const 5)) (then (local.set $p (global.get $X4P))))
  (local.set $end
    (i32.add (local.get $p)
      (i32.load offset=128 (i32.add (global.get $H4P) (i32.shl (local.get $k) (i32.const 2))))))
  (if (i32.eq (local.get $p) (local.get $end)) (then (return (local.get $h))))
  ;; one pass a byte
  (loop $byte
    (local.set $h
      (i64.mul (i64.xor (local.get $h) (i64.load8_u (local.get $p))) (i64.const 0x100000001b3)))
    (br_if $byte (i32.lt_u (local.tee $p (i32.add (local.get $p) (i32.const 1))) (local.get $end))))
  (local.get $h))
