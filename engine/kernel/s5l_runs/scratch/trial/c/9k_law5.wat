;; =====================================================================================================
;; 9k_law5.wat -- tier S5l, the law: a bank of laws and one call that lays one into the tables.
;; =====================================================================================================
;;
;; WHAT IT IS (the frame's words).
;;   The window's molecules move by a law that stands in tables: how far apart a molecule's balls stand,
;;   how heavy they are, what charge each carries, and what two balls do to each other. This fragment
;;   keeps a bank of such laws, each a record of 320 bytes with a hash. One call (l_law) reads a record
;;   and writes the tables from it, so that the next scene moves by that law. Record 0 is the law the
;;   kernel boots with. Another call (l_dimer) lays two molecules at places written in a table and asks
;;   what the law says of them.
;;
;; WHY IT EXISTS.
;;   engine/kernel/briefs/LAW.md (brief 9): the atom's tier holds a law of the water molecule of its own,
;;   and its record of 65 pairs of molecules. Record 1 is that law's shape, charge and six pair columns.
;;
;; LADDER AND STRAIGHT LINE.
;;   Rung 9, "atoms and molecules" (engine/crates/holon-draw-ladder/src/story.rs), the rung S5 computes.
;;
;; LEAN.    none.
;;
;; SPEC.    engine/kernel/briefs/LAW.md B2 to B10.
;; REFEREE. holon-kernel-ref/src/water5/law.rs, `Mirror::l_law`, `l_dimer`, `l_exp` and the readings. Bit for
;;          bit.
;;
;; MEMORY IT OWNS (bases are globals of 00_memory.wat).
;;   $LW5     256 bytes: llaw i32 @0, loff i32 @4, lrefusals i32 @8, lwhy i32 @12; the rest zero.
;;   $LBANK5  672 bytes, generated (9l_table5l.wat), read only: count i32 @0, size i32 @4, record k at 32 +
;;            320 k: id i32 @0, cols i32 @4, (Z, A) i32 pairs of sites 0 to 2 @8, @16, @24, unit_e f64 @32,
;;            unit_l @40, dt @48, coul @56, rc @64, band @72, q0 @80, q1 @88, m0 to m2 @96 to @112, oh @120,
;;            sinh @128, cosh @136, sigma @144, eps @152, x6 @160, x12 @168, slot s (a, b, p, c) f64 at 176 +
;;            32 s, fq i32 @272, fseam i32 @276, 40 zero bytes.
;;   $LNODE5  9,424 bytes, generated (9l_table5l.wat), read only: count i32 @0, law i32 @4, unit f64 @8, dimer k
;;            at 64 + 144 k: eighteen f64, two molecules' O, H, H, each x, y, z, in the record's length.
;;   Written but owned by S5 (99_water5.wat): CONST5's first 32 bytes, SPECIES5 rows 0 and 1, TERM5 rows 0, 1, 4,
;;   5 and 6, MOLTYPE5 row 0, the four globals m_MO, m_MH, m_OH and m_DT; under l_dimer the header, the scene's
;;   regions and ledger_count. Read but owned by others: S3's $NUC3 (count i32 @0, rows of 32 bytes from @64: Z
;;   i32 @0, A i32 @4, mass_u f64 @16) and S4's $EXP4 (INV f64 @0, LN2HI @8, LN2LO @16, C2 to C5 @24 to @48,
;;   rows of 16 bytes from @64: T @0, Tlo @8).
;;
;; CALLS.     99_water5.wat: m_zero, m_zero_regions, m_fnv, m_fnv_on, m_mol, m_bond, m_nsites, m_ncons, m_term, m_ext,
;;            m_tables_bad, m_type_bad, m_refuse, m_forces, m_ekin, m_pax.
;; CALLED BY. nothing.
;; EXPORTS.   l_law, l_dimer, l_exp, l_now, l_off, l_refusals, l_why, l_digest.
;;
;; THE CONTRACT A REVIEWER MUST NOT BREAK.
;;   The refusals in the order of their codes, before anything is written. The words' grouping as LAW.md B4
;;   brackets them. A refused call moves no digest.
;;
;; CONSTANTS.
;;   7       the species pair of a row that applies to no site pair.
;;   16.0    the largest shift of a dimer's second molecule on an axis, angstrom.
;;   64.0, -32.0, 32.0, 8  a dimer's scene: its side, its floor, its ceiling, angstrom; its number.
;;   -708.0, 709.0, 127, 7, 1023, 52  S4's exponential: its two range tests, 128 rows, a double's bias and
;;           mantissa.
;;   0x100000001b3  the FNV-1a 64 prime.
;; =====================================================================================================

;; ---------------------------------------------------------------------------------------------
;; small helpers

;; $l_refuse(code) -> i32: a refusal (LAW.md B10): lrefusals gains one, lwhy <- code, nothing else changes.
;;   code: 1 to 12. Result: -1, the refused l_law's own result (l_dimer's is 0, by $m_refuse).
(func $l_refuse (param $code i32) (result i32)
  (i32.store offset=8 (global.get $LW5)
    (i32.add (i32.load offset=8 (global.get $LW5)) (i32.const 1)))  ;; lrefusals
  (i32.store offset=12 (global.get $LW5) (local.get $code))  ;; lwhy
  (i32.const -1))

;; $l_nuc(z, a) -> i32: the address of the first row of NUC3, rows 0 to count - 1 ascending, that holds both
;; Z = z and A = a; 0 if there is none. Reads NUC3.
(func $l_nuc (param $z i32) (param $a i32) (result i32)
  (local $i i32) (local $row i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.load offset=0 (global.get $NUC3))))
      (local.set $row
        (i32.add (i32.add (global.get $NUC3) (i32.const 64)) (i32.shl (local.get $i) (i32.const 5))))
      (if (i32.and (i32.eq (i32.load offset=0 (local.get $row)) (local.get $z))
            (i32.eq (i32.load offset=4 (local.get $row)) (local.get $a)))
        (then (return (local.get $row))))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (i32.const 0))

;; $l_tied(c, a, b) -> i32: 1 iff type row 0's constraint c is (a, b), in that order. Reads MOLTYPE5.
(func $l_tied (param $c i32) (param $a i32) (param $b i32) (result i32)
  (local $ra i32) (local $rb i32) (local $dist f64)
  (call $m_bond (global.get $MOLTYPE5) (local.get $c))
  (local.set $dist) (local.set $rb) (local.set $ra)
  (i32.and (i32.eq (local.get $ra) (local.get $a)) (i32.eq (local.get $rb) (local.get $b))))

;; $l_fnv8(h, w) -> i64: FNV-1a 64 continued from h over the eight bytes of w, the low byte first.
(func $l_fnv8 (param $h i64) (param $w i64) (result i64)
  (local $i i32)
  (block $d
    (loop $l
      (br_if $d (i32.ge_u (local.get $i) (i32.const 8)))
      (local.set $h
        (i64.mul (i64.xor (local.get $h) (i64.and (local.get $w) (i64.const 255))) (i64.const 0x100000001b3)))
      (local.set $w (i64.shr_u (local.get $w) (i64.const 8)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $l)))
  (local.get $h))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B4: the call that lays a law

;; l_law(k, off, fnv) -> i32 (export): write the tables S5's step reads, and the text's four constants, from
;; the bank's record k with the columns of off left out.
;;   k: the record. off: a bit a column left out, bits of the record's cols. fnv: the FNV-1a 64 of the
;;   record's 320 bytes.
;; Result: 0, or -1 when refused, with the first code that holds: 1 k not under the bank's count; 2 a scene is
;; live; 3 the record's digest not fnv; 4 off holds a bit that cols does not; 5 a site's (Z, A) not (0, 0) and
;; in no row of NUC3; 6 type row 0 not three sites with the three constraints (0, 1), (0, 2), (1, 2).
;; Reads LBANK5, NUC3, n5, MOLTYPE5. Writes CONST5, SPECIES5, TERM5 rows 0, 1, 4, 5, 6, MOLTYPE5 row 0, m_MO,
;; m_MH, m_OH, m_DT, llaw, loff.
;; Must not break: the refusals checked before anything is written; each product's grouping.
(func $l_law (export "l_law") (param $k i32) (param $off i32) (param $fnv i64) (result i32)
  (local $code i32) (local $rec i32) (local $cols i32) (local $on i32) (local $i i32) (local $s i32)
  (local $z i32) (local $a i32) (local $row i32) (local $w i32) (local $wall i32) (local $cont i32)
  (local $E f64) (local $L f64) (local $sn f64) (local $doh f64)
  (local $m0 f64) (local $m1 f64) (local $m2 f64) (local $mk f64)
  ;; the refusals, the first that holds
  (block $chk
    (local.set $code (i32.const 1))
    (br_if $chk (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LBANK5))))  ;; count
    (local.set $rec
      (i32.add (i32.add (global.get $LBANK5) (i32.const 32)) (i32.mul (local.get $k) (i32.const 320))))
    (local.set $code (i32.const 2))
    (br_if $chk (i32.load offset=640 (global.get $HEAD0)))  ;; n5
    (local.set $code (i32.const 3))
    (br_if $chk (i64.ne (call $m_fnv (local.get $rec) (i32.const 320)) (local.get $fnv)))
    (local.set $cols (i32.load offset=4 (local.get $rec)))
    (local.set $code (i32.const 4))
    (br_if $chk (i32.and (local.get $off) (i32.xor (local.get $cols) (i32.const -1))))
    (local.set $code (i32.const 5))
    ;; one pass: site i's (Z, A)
    (block $nd
      (loop $nl
        (br_if $nd (i32.ge_u (local.get $i) (i32.const 3)))
        (local.set $w (i32.add (local.get $rec) (i32.shl (local.get $i) (i32.const 3))))
        (local.set $z (i32.load offset=8 (local.get $w)))
        (local.set $a (i32.load offset=12 (local.get $w)))
        (if (i32.or (local.get $z) (local.get $a))
          (then (br_if $chk (i32.eqz (call $l_nuc (local.get $z) (local.get $a))))))
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (br $nl)))
    (local.set $code (i32.const 6))
    (br_if $chk (i32.ne (call $m_nsites (global.get $MOLTYPE5)) (i32.const 3)))
    (br_if $chk (i32.ne (call $m_ncons (global.get $MOLTYPE5)) (i32.const 3)))
    (br_if $chk (i32.eqz (call $l_tied (i32.const 0) (i32.const 0) (i32.const 1))))
    (br_if $chk (i32.eqz (call $l_tied (i32.const 1) (i32.const 0) (i32.const 2))))
    (br_if $chk (i32.eqz (call $l_tied (i32.const 2) (i32.const 1) (i32.const 2))))
    (local.set $code (i32.const 0)))
  (if (local.get $code) (then (return (call $l_refuse (local.get $code)))))
  (local.set $on (i32.and (local.get $cols) (i32.xor (local.get $off) (i32.const -1))))
  (local.set $E (f64.load offset=32 (local.get $rec)))
  (local.set $L (f64.load offset=40 (local.get $rec)))
  ;; 1. CONST5: sinh, cosh, x6, x12
  (local.set $sn (f64.load offset=128 (local.get $rec)))
  (f64.store offset=0 (global.get $CONST5) (local.get $sn))
  (f64.store offset=8 (global.get $CONST5) (f64.load offset=136 (local.get $rec)))
  (f64.store offset=16 (global.get $CONST5) (f64.load offset=160 (local.get $rec)))
  (f64.store offset=24 (global.get $CONST5) (f64.load offset=168 (local.get $rec)))
  ;; 2. SPECIES5: row 0's charge q0, row 1's q1; both rows' flags fq
  (f64.store offset=0 (global.get $SPECIES5) (f64.load offset=80 (local.get $rec)))
  (i32.store offset=8 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))
  (f64.store offset=16 (global.get $SPECIES5) (f64.load offset=88 (local.get $rec)))
  (i32.store offset=24 (global.get $SPECIES5) (i32.load offset=272 (local.get $rec)))
  ;; 3. TERM5 row 0, the field: kind 1; (-1, -1) with bit 0 of on, else (7, 7); p0 = coul (E L); p1 = rc L; p2
  ;; to p5 0.0; its flags are left
  (local.set $row (global.get $TERM5))
  (local.set $a (select (i32.const -1) (i32.const 7) (i32.and (local.get $on) (i32.const 1))))
  (i32.store offset=0 (local.get $row) (i32.const 1))
  (i32.store offset=4 (local.get $row) (local.get $a))
  (i32.store offset=8 (local.get $row) (local.get $a))
  (f64.store offset=16 (local.get $row)
    (f64.mul (f64.load offset=56 (local.get $rec)) (f64.mul (local.get $E) (local.get $L))))
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))
  (f64.store offset=32 (local.get $row) (f64.const 0.0))
  (f64.store offset=40 (local.get $row) (f64.const 0.0))
  (f64.store offset=48 (local.get $row) (f64.const 0.0))
  (f64.store offset=56 (local.get $row) (f64.const 0.0))
  ;; 4. TERM5 row 1, Lennard-Jones: kind 2; (0, 0) with bit 1 of on, else (7, 7); p0 = sigma L; p1 = eps E; p2 =
  ;; rc L; p3 = x6; p4 = x12; p5 0.0; its flags are left
  (local.set $row (i32.add (global.get $TERM5) (i32.const 64)))
  (local.set $a (select (i32.const 0) (i32.const 7) (i32.and (local.get $on) (i32.const 2))))
  (i32.store offset=0 (local.get $row) (i32.const 2))
  (i32.store offset=4 (local.get $row) (local.get $a))
  (i32.store offset=8 (local.get $row) (local.get $a))
  (f64.store offset=16 (local.get $row) (f64.mul (f64.load offset=144 (local.get $rec)) (local.get $L)))
  (f64.store offset=24 (local.get $row) (f64.mul (f64.load offset=152 (local.get $rec)) (local.get $E)))
  (f64.store offset=32 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))
  (f64.store offset=40 (local.get $row) (f64.load offset=160 (local.get $rec)))
  (f64.store offset=48 (local.get $row) (f64.load offset=168 (local.get $rec)))
  (f64.store offset=56 (local.get $row) (f64.const 0.0))
  ;; 5. TERM5 rows 4 + s, one pass a slot s = 0, 1, 2 (O-O, H-O, H-H): the wall's bit is 2 + s; the contact's is
  ;; 4 + s on slots 1 and 2, and slot 0 has none. With neither in on the row's 64 bytes are zero
  (block $sd
    (loop $sl
      (br_if $sd (i32.ge_u (local.get $s) (i32.const 3)))
      (local.set $row
        (i32.add (global.get $TERM5) (i32.shl (i32.add (local.get $s) (i32.const 4)) (i32.const 6))))
      (local.set $w (i32.add (i32.add (local.get $rec) (i32.const 176)) (i32.shl (local.get $s) (i32.const 5))))
      (local.set $wall
        (i32.and (i32.shr_u (local.get $on) (i32.add (local.get $s) (i32.const 2))) (i32.const 1)))
      (local.set $cont
        (i32.and (i32.ne (local.get $s) (i32.const 0))
          (i32.and (i32.shr_u (local.get $on) (i32.add (local.get $s) (i32.const 4))) (i32.const 1))))
      (if (i32.eqz (i32.or (local.get $wall) (local.get $cont)))
        (then (call $m_zero (local.get $row) (i32.const 64)))
        (else
          (i32.store offset=0 (local.get $row) (i32.const 5))
          (i32.store offset=4 (local.get $row) (i32.eq (local.get $s) (i32.const 2)))  ;; ta: 0, 0, 1
          (i32.store offset=8 (local.get $row) (i32.ne (local.get $s) (i32.const 0)))  ;; tb: 0, 1, 1
          (i32.store offset=12 (local.get $row) (i32.load offset=276 (local.get $rec)))  ;; fseam
          (f64.store offset=16 (local.get $row)
            (if (result f64) (local.get $wall)
              (then (f64.mul (f64.load offset=0 (local.get $w)) (local.get $E)))
              (else (f64.const 0.0))))
          (f64.store offset=24 (local.get $row) (f64.div (f64.load offset=8 (local.get $w)) (local.get $L)))
          (f64.store offset=32 (local.get $row)
            (if (result f64) (local.get $cont)
              (then (f64.neg (f64.mul (f64.load offset=16 (local.get $w)) (local.get $E))))
              (else (f64.const 0.0))))
          (f64.store offset=40 (local.get $row)
            (if (result f64) (local.get $cont)
              (then (f64.div (f64.load offset=24 (local.get $w)) (local.get $L)))
              (else (f64.const 0.0))))
          (f64.store offset=48 (local.get $row)
            (f64.mul (f64.sub (f64.load offset=64 (local.get $rec)) (f64.load offset=72 (local.get $rec)))
              (local.get $L)))
          (f64.store offset=56 (local.get $row) (f64.mul (f64.load offset=64 (local.get $rec)) (local.get $L)))))
      (local.set $s (i32.add (local.get $s) (i32.const 1)))
      (br $sl)))
  ;; 6. MOLTYPE5 row 0: mass[i] the mass_u of the first NUC3 row that holds site i's (Z, A), or the record's
  ;; declared m_i at (0, 0); the total from 0.0 in the sites' order; the three constraints' lengths
  (local.set $i (i32.const 0))
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $i) (i32.const 3)))
      (local.set $w (i32.add (local.get $rec) (i32.shl (local.get $i) (i32.const 3))))
      (local.set $z (i32.load offset=8 (local.get $w)))
      (local.set $a (i32.load offset=12 (local.get $w)))
      (local.set $mk
        (if (result f64) (i32.or (local.get $z) (local.get $a))
          (then (f64.load offset=16 (call $l_nuc (local.get $z) (local.get $a))))
          (else (f64.load offset=96 (local.get $w)))))
      (f64.store offset=32 (i32.add (global.get $MOLTYPE5) (i32.shl (local.get $i) (i32.const 3))) (local.get $mk))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $gl)))
  (local.set $m0 (f64.load offset=32 (global.get $MOLTYPE5)))
  (local.set $m1 (f64.load offset=40 (global.get $MOLTYPE5)))
  (local.set $m2 (f64.load offset=48 (global.get $MOLTYPE5)))
  (f64.store offset=64 (global.get $MOLTYPE5)
    (f64.add (f64.add (f64.add (f64.const 0.0) (local.get $m0)) (local.get $m1)) (local.get $m2)))
  (local.set $doh (f64.mul (f64.load offset=120 (local.get $rec)) (local.get $L)))
  (f64.store offset=80 (global.get $MOLTYPE5) (local.get $doh))
  (f64.store offset=96 (global.get $MOLTYPE5) (local.get $doh))
  (f64.store offset=112 (global.get $MOLTYPE5)
    (f64.mul (f64.mul (f64.const 2.0) (local.get $doh)) (local.get $sn)))
  ;; 7. the text's four constants
  (global.set $m_MO (local.get $m0))
  (global.set $m_MH (local.get $m1))
  (global.set $m_OH (local.get $doh))
  (global.set $m_DT (f64.load offset=48 (local.get $rec)))
  ;; 8. the law's words
  (i32.store offset=0 (global.get $LW5) (local.get $k))  ;; llaw
  (i32.store offset=4 (global.get $LW5) (local.get $off))  ;; loff
  (i32.const 0))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B7: the exponential

;; l_exp(x) -> f64 (export): S4's exponential, $a_exp's lines on EXP4, its range tests with them: 0.0 at x at or
;; under -708.0, a trap over 709.0 and on a NaN. Reads EXP4.
(func $l_exp (export "l_exp") (param $x f64) (result f64)
  (local $kd f64) (local $ki i64) (local $r f64) (local $pl f64) (local $j i32) (local $q i64)
  (local $row i32) (local $t f64) (local $y f64)
  (if (f64.le (local.get $x) (f64.const -708.0)) (then (return (f64.const 0.0))))
  (if (f64.gt (local.get $x) (f64.const 709.0)) (then (unreachable)))
  (local.set $kd (f64.nearest (f64.mul (local.get $x) (f64.load offset=0 (global.get $EXP4)))))
  (local.set $ki (i64.trunc_f64_s (local.get $kd)))
  (local.set $r
    (f64.sub
      (f64.sub (local.get $x) (f64.mul (local.get $kd) (f64.load offset=8 (global.get $EXP4))))
      (f64.mul (local.get $kd) (f64.load offset=16 (global.get $EXP4)))))
  (local.set $j (i32.wrap_i64 (i64.and (local.get $ki) (i64.const 127))))
  (local.set $q (i64.shr_s (local.get $ki) (i64.const 7)))
  ;; pl = r + ((r r) (C2 + (r (C3 + (r (C4 + (r C5)))))))
  (local.set $pl
    (f64.add (local.get $r)
      (f64.mul (f64.mul (local.get $r) (local.get $r))
        (f64.add (f64.load offset=24 (global.get $EXP4))
          (f64.mul (local.get $r)
            (f64.add (f64.load offset=32 (global.get $EXP4))
              (f64.mul (local.get $r)
                (f64.add (f64.load offset=40 (global.get $EXP4))
                  (f64.mul (local.get $r) (f64.load offset=48 (global.get $EXP4)))))))))))
  ;; y = T + ((T pl) + Tlo), then times 2^q
  (local.set $row
    (i32.add (i32.add (global.get $EXP4) (i32.const 64)) (i32.shl (local.get $j) (i32.const 4))))
  (local.set $t (f64.load offset=0 (local.get $row)))
  (local.set $y
    (f64.add (local.get $t)
      (f64.add (f64.mul (local.get $t) (local.get $pl)) (f64.load offset=8 (local.get $row)))))
  (f64.mul (local.get $y)
    (f64.reinterpret_i64 (i64.shl (i64.add (local.get $q) (i64.const 1023)) (i64.const 52)))))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B8: a dimer

;; l_dimer(k, sx, sy, sz, fnv) -> i32 (export): start scene 8, the dimers' table's two molecules k with the second
;; moved by (sx, sy, sz), and take one force pass.
;;   k: the dimer. sx, sy, sz: angstrom. fnv: the FNV-1a 64 of the table's 9,424 bytes.
;; Result: 1, or 0 when refused, with the first code that holds: 7 k not under the table's count; 8 the table's
;; digest not fnv; 9 the table's law not the law laid; 10 S5's term rows or type row 0 refused; 11 a shift
;; over 16.0 in size on an axis, a NaN refused; 12 the box, 64.0, under twice the reach of a pair of molecules.
;; A refusal adds one to lrefusals and to S5's init_refusals5, stores the code in lwhy and changes nothing else.
;; Else k_column's own lines, in its order, with the table's sites for the column's: site (molecule, axis) = c
;; unit, and on the second molecule (c unit) + s. No SHAKE. V5 stays +0.0.
;; Must not break: the refusals checked before anything is written; the product before the shift.
(func $l_dimer (export "l_dimer")
  (param $k i32) (param $sx f64) (param $sy f64) (param $sz f64) (param $fnv i64) (result i32)
  (local $code i32) (local $ir i32) (local $m i32) (local $c i32) (local $p i32) (local $i i32)
  (local $mp i32) (local $brow i32) (local $U f64)
  ;; the refusals, the first that holds
  (block $chk
    (local.set $code (i32.const 7))
    (br_if $chk (i32.ge_u (local.get $k) (i32.load offset=0 (global.get $LNODE5))))  ;; count
    (local.set $code (i32.const 8))
    (br_if $chk (i64.ne (call $m_fnv (global.get $LNODE5) (i32.const 9424)) (local.get $fnv)))
    (local.set $code (i32.const 9))
    (br_if $chk (i32.ne (i32.load offset=4 (global.get $LNODE5)) (i32.load offset=0 (global.get $LW5))))  ;; law, llaw
    (local.set $code (i32.const 10))
    (br_if $chk (i32.or (call $m_tables_bad) (call $m_type_bad (global.get $MOLTYPE5))))
    (local.set $code (i32.const 11))
    (br_if $chk (i32.eqz (f64.le (f64.abs (local.get $sx)) (f64.const 16.0))))
    (br_if $chk (i32.eqz (f64.le (f64.abs (local.get $sy)) (f64.const 16.0))))
    (br_if $chk (i32.eqz (f64.le (f64.abs (local.get $sz)) (f64.const 16.0))))
    (local.set $code (i32.const 12))
    (br_if $chk
      (i32.eqz
        (f64.ge (f64.const 64.0)
          (f64.mul (f64.const 2.0)
            (f64.add (f64.load offset=24 (call $m_term (i32.const 1)))  ;; the COULOMB row's p1, the cut
              (f64.mul (f64.const 2.0) (call $m_ext (i32.const 1))))))))
    (local.set $code (i32.const 0)))
  (if (local.get $code)
    (then
      (drop (call $l_refuse (local.get $code)))
      (return (call $m_refuse))))
  ;; clear: the header but init_refusals5, every region but the tables; ledger_count 0
  (local.set $ir (i32.load offset=812 (global.get $HEAD0)))  ;; init_refusals5
  (call $m_zero (i32.add (global.get $HEAD0) (i32.const 640)) (i32.const 328))
  (i32.store offset=812 (global.get $HEAD0) (local.get $ir))  ;; init_refusals5
  (call $m_zero_regions)
  (i32.store offset=60 (global.get $HEAD0) (i32.const 0))  ;; ledger_count
  (i32.store offset=644 (global.get $HEAD0) (i32.const 8))  ;; scene5
  (f64.store offset=648 (global.get $HEAD0) (f64.const 64.0))  ;; side5
  (f64.store offset=656 (global.get $HEAD0) (f64.const -32.0))  ;; floor5
  (f64.store offset=664 (global.get $HEAD0) (f64.const 32.0))  ;; ceil5
  (i32.store offset=640 (global.get $HEAD0) (i32.const 2))  ;; n5
  ;; the types: MTYPE5 is zero after the clear, both molecules type 0; ext5 over row 0
  (f64.store offset=888 (global.get $HEAD0) (call $m_ext (i32.const 1)))  ;; ext5
  ;; the sites, 24 bytes a site from c in the table and from p in R5
  (local.set $U (f64.load offset=8 (global.get $LNODE5)))
  (local.set $c (i32.add (i32.add (global.get $LNODE5) (i32.const 64)) (i32.mul (local.get $k) (i32.const 144))))
  (local.set $p (global.get $R5))
  ;; one pass: the first molecule's site i, x = c U per axis
  (block $ad
    (loop $al
      (br_if $ad (i32.ge_u (local.get $i) (i32.const 3)))
      (f64.store offset=0 (local.get $p) (f64.mul (f64.load offset=0 (local.get $c)) (local.get $U)))
      (f64.store offset=8 (local.get $p) (f64.mul (f64.load offset=8 (local.get $c)) (local.get $U)))
      (f64.store offset=16 (local.get $p) (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)))
      (local.set $c (i32.add (local.get $c) (i32.const 24)))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $al)))
  ;; one pass: the second molecule's site i, x = (c U) + s per axis
  (local.set $i (i32.const 0))
  (block $bd
    (loop $bl
      (br_if $bd (i32.ge_u (local.get $i) (i32.const 3)))
      (f64.store offset=0 (local.get $p)
        (f64.add (f64.mul (f64.load offset=0 (local.get $c)) (local.get $U)) (local.get $sx)))
      (f64.store offset=8 (local.get $p)
        (f64.add (f64.mul (f64.load offset=8 (local.get $c)) (local.get $U)) (local.get $sy)))
      (f64.store offset=16 (local.get $p)
        (f64.add (f64.mul (f64.load offset=16 (local.get $c)) (local.get $U)) (local.get $sz)))
      (local.set $c (i32.add (local.get $c) (i32.const 24)))
      (local.set $p (i32.add (local.get $p) (i32.const 24)))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br $bl)))
  ;; the forces, unframed (framed5 is 0 after the clear)
  (drop (call $m_forces))
  ;; the bath, from the BATH row: on, T0 = p0, tau = p1
  (local.set $brow (call $m_term (i32.const 4)))
  (i32.store offset=728 (global.get $HEAD0) (i32.const 1))  ;; bath_on5
  (f64.store offset=736 (global.get $HEAD0) (f64.load offset=16 (local.get $brow)))  ;; bath_t0
  (f64.store offset=744 (global.get $HEAD0) (f64.load offset=24 (local.get $brow)))  ;; bath_tau
  ;; ekin5; kb5 <- ekin5; elf5 = epot5 + (0.5 (kb5 + ekin5)); l0_5 <- elf5; p0 <- P
  (f64.store offset=760 (global.get $HEAD0) (call $m_ekin))  ;; ekin5
  (f64.store offset=832 (global.get $HEAD0) (f64.load offset=760 (global.get $HEAD0)))  ;; kb5
  (f64.store offset=840 (global.get $HEAD0)
    (f64.add (f64.load offset=752 (global.get $HEAD0))
      (f64.mul (f64.const 0.5)
        (f64.add (f64.load offset=832 (global.get $HEAD0)) (f64.load offset=760 (global.get $HEAD0))))))  ;; elf5
  (f64.store offset=776 (global.get $HEAD0) (f64.load offset=840 (global.get $HEAD0)))  ;; l0_5
  (f64.store offset=856 (global.get $HEAD0) (call $m_pax (i32.const 0)))  ;; p0x
  (f64.store offset=864 (global.get $HEAD0) (call $m_pax (i32.const 8)))  ;; p0y
  (f64.store offset=872 (global.get $HEAD0) (call $m_pax (i32.const 16)))  ;; p0z
  ;; both molecules: cell -1, grp -1
  (block $gd
    (loop $gl
      (br_if $gd (i32.ge_u (local.get $m) (i32.const 2)))
      (local.set $mp (call $m_mol (local.get $m)))
      (i32.store offset=16 (local.get $mp) (i32.const -1))  ;; cell
      (i32.store offset=8 (local.get $mp) (i32.const -1))  ;; grp
      (local.set $m (i32.add (local.get $m) (i32.const 1)))
      (br $gl)))
  (i32.const 1))

;; ---------------------------------------------------------------------------------------------
;; LAW.md B9: the readings

;; l_now() -> i32 (export): llaw, the record laid last, 0 at the boot.
(func $l_now (export "l_now") (result i32) (i32.load offset=0 (global.get $LW5)))  ;; llaw

;; l_off() -> i32 (export): loff, the columns that call left out.
(func $l_off (export "l_off") (result i32) (i32.load offset=4 (global.get $LW5)))  ;; loff

;; l_refusals() -> i32 (export): lrefusals, the refused calls of this fragment since the boot of the module.
(func $l_refusals (export "l_refusals") (result i32) (i32.load offset=8 (global.get $LW5)))  ;; lrefusals

;; l_why() -> i32 (export): lwhy, the code of the last refused call, 0 before any; a taken call leaves it.
(func $l_why (export "l_why") (result i32) (i32.load offset=12 (global.get $LW5)))  ;; lwhy

;; l_digest() -> i64 (export): one FNV-1a 64 over, in this order, LW5's bytes 0 to 7 (llaw, loff), CONST5's 0 to
;; 31, SPECIES5's 0 to 31, TERM5's 512, MOLTYPE5 row 0's 168, and m_MO, m_MH, m_OH, m_DT, each its eight bytes
;; with the low byte first. The two refusal words are left out, so a refused call moves no digest.
(func $l_digest (export "l_digest") (result i64)
  (local $h i64)
  (local.set $h (call $m_fnv (global.get $LW5) (i32.const 8)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $CONST5) (i32.const 32)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $SPECIES5) (i32.const 32)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $TERM5) (i32.const 512)))
  (local.set $h (call $m_fnv_on (local.get $h) (global.get $MOLTYPE5) (i32.const 168)))
  (local.set $h (call $l_fnv8 (local.get $h) (i64.reinterpret_f64 (global.get $m_MO))))
  (local.set $h (call $l_fnv8 (local.get $h) (i64.reinterpret_f64 (global.get $m_MH))))
  (local.set $h (call $l_fnv8 (local.get $h) (i64.reinterpret_f64 (global.get $m_OH))))
  (call $l_fnv8 (local.get $h) (i64.reinterpret_f64 (global.get $m_DT))))
